// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

/**
 * @title SpriteMarketplace
 * @notice First-come, first-served fixed-price ETH marketplace for SpriteNFT tokens (no auctions).
 */
contract SpriteMarketplace is Ownable, ReentrancyGuard {
    struct Listing {
        address seller;
        uint256 tokenId;
        uint256 priceWei;
        bool active;
    }

    uint96 public constant MAX_FEE_BPS = 500; // 5% hard cap

    IERC721 public immutable spriteNft;
    address public feeRecipient;
    uint96 public feeBps;

    uint256 private _nextListingId = 1;
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => uint256) public activeListingForToken;
    mapping(address => uint256) public claimableProceeds;

    event SpriteListed(uint256 indexed listingId, address indexed seller, uint256 indexed tokenId, uint256 priceWei);
    event SpriteSold(
        uint256 indexed listingId,
        address indexed seller,
        address indexed buyer,
        uint256 tokenId,
        uint256 priceWei,
        uint256 feeWei
    );
    event ListingCancelled(uint256 indexed listingId, address indexed seller, uint256 indexed tokenId);
    event FeeConfigUpdated(address indexed feeRecipient, uint96 feeBps);
    event ProceedsClaimed(address indexed recipient, uint256 amount);

    error ZeroAddress();
    error FeeTooHigh();
    error InvalidPrice();
    error NotTokenOwner();
    error MarketplaceNotApproved();
    error TokenAlreadyListed();
    error ListingNotActive();
    error CannotBuyOwnListing();
    error IncorrectPayment();
    error NotSeller();
    error SellerNoLongerOwnsToken();
    error NothingToClaim();
    error TransferFailed();

    constructor(address initialOwner, address spriteNftAddress, address initialFeeRecipient, uint96 initialFeeBps)
        Ownable(initialOwner)
    {
        if (spriteNftAddress == address(0) || initialFeeRecipient == address(0)) revert ZeroAddress();
        if (initialFeeBps > MAX_FEE_BPS) revert FeeTooHigh();

        spriteNft = IERC721(spriteNftAddress);
        feeRecipient = initialFeeRecipient;
        feeBps = initialFeeBps;
    }

    function setFeeConfig(address newFeeRecipient, uint96 newFeeBps) external onlyOwner {
        if (newFeeRecipient == address(0)) revert ZeroAddress();
        if (newFeeBps > MAX_FEE_BPS) revert FeeTooHigh();

        feeRecipient = newFeeRecipient;
        feeBps = newFeeBps;
        emit FeeConfigUpdated(newFeeRecipient, newFeeBps);
    }

    /**
     * @notice Lists an owned SpriteNFT at a fixed ETH price.
     */
    function listSprite(uint256 tokenId, uint256 priceWei) external returns (uint256 listingId) {
        if (priceWei == 0) revert InvalidPrice();
        if (spriteNft.ownerOf(tokenId) != msg.sender) revert NotTokenOwner();
        if (
            spriteNft.getApproved(tokenId) != address(this) &&
            !spriteNft.isApprovedForAll(msg.sender, address(this))
        ) {
            revert MarketplaceNotApproved();
        }
        if (activeListingForToken[tokenId] != 0) revert TokenAlreadyListed();

        listingId = _nextListingId++;
        listings[listingId] = Listing({
            seller: msg.sender,
            tokenId: tokenId,
            priceWei: priceWei,
            active: true
        });
        activeListingForToken[tokenId] = listingId;

        emit SpriteListed(listingId, msg.sender, tokenId, priceWei);
    }

    /**
     * @notice Purchases a listed SpriteNFT at its fixed ETH price (first-come, first-served).
     */
    function buySprite(uint256 listingId) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        if (!listing.active) revert ListingNotActive();
        if (msg.sender == listing.seller) revert CannotBuyOwnListing();
        if (msg.value != listing.priceWei) revert IncorrectPayment();
        if (spriteNft.ownerOf(listing.tokenId) != listing.seller) revert SellerNoLongerOwnsToken();

        listing.active = false;
        delete activeListingForToken[listing.tokenId];

        uint256 feeWei = (listing.priceWei * feeBps) / 10_000;
        uint256 sellerProceeds = listing.priceWei - feeWei;

        spriteNft.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);

        _payoutOrEscrow(listing.seller, sellerProceeds);
        if (feeWei > 0) {
            _payoutOrEscrow(feeRecipient, feeWei);
        }

        emit SpriteSold(listingId, listing.seller, msg.sender, listing.tokenId, listing.priceWei, feeWei);
    }

    /**
     * @notice Cancels an active listing created by msg.sender.
     */
    function cancelListing(uint256 listingId) external {
        Listing storage listing = listings[listingId];
        if (!listing.active) revert ListingNotActive();
        if (msg.sender != listing.seller) revert NotSeller();

        listing.active = false;
        delete activeListingForToken[listing.tokenId];

        emit ListingCancelled(listingId, msg.sender, listing.tokenId);
    }

    /**
     * @notice Allows withdrawing proceeds if a direct ETH transfer previously fell back to escrow.
     */
    function claimProceeds() external nonReentrant {
        uint256 amount = claimableProceeds[msg.sender];
        if (amount == 0) revert NothingToClaim();

        claimableProceeds[msg.sender] = 0;
        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        if (!ok) revert TransferFailed();

        emit ProceedsClaimed(msg.sender, amount);
    }

    function _payoutOrEscrow(address recipient, uint256 amount) private {
        if (amount == 0) return;
        (bool ok, ) = payable(recipient).call{value: amount}("");
        if (!ok) {
            claimableProceeds[recipient] += amount;
        }
    }
}
