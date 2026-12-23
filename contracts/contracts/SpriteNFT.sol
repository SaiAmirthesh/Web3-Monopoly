// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/ISpriteNFT.sol";

/**
 * @title SpriteNFT
 * @notice ERC-721 board piece sprites minted on a first-come, first-served fixed-price ETH basis.
 */
contract SpriteNFT is ISpriteNFT, ERC721URIStorage, Ownable, ReentrancyGuard {
    struct SpriteType {
        uint256 priceWei;
        uint32 maxSupply;
        uint32 mintedCount;
        string metadataURI;
        bool active;
    }

    uint256 private _nextSpriteTypeId = 1;
    uint256 private _nextTokenId = 1;

    mapping(uint256 => SpriteType) public spriteTypes;
    mapping(uint256 => uint256) public tokenSpriteType;

    error InvalidSupply();
    error InvalidURI();
    error UnknownSpriteType();
    error SpriteNotActive();
    error SoldOut();
    error IncorrectPayment();
    error ZeroAddress();
    error NothingToWithdraw();
    error TransferFailed();

    constructor(address initialOwner) ERC721("Web3 Monopoly Piece Sprite", "WMSPRITE") Ownable(initialOwner) {}

    /**
     * @notice Registers a new official board piece sprite edition.
     */
    function createSpriteType(uint256 priceWei, uint32 maxSupply, string calldata metadataURI)
        external
        onlyOwner
        returns (uint256 spriteTypeId)
    {
        if (maxSupply == 0) revert InvalidSupply();
        if (bytes(metadataURI).length == 0) revert InvalidURI();

        spriteTypeId = _nextSpriteTypeId++;
        spriteTypes[spriteTypeId] = SpriteType({
            priceWei: priceWei,
            maxSupply: maxSupply,
            mintedCount: 0,
            metadataURI: metadataURI,
            active: true
        });

        emit SpriteTypeCreated(spriteTypeId, priceWei, maxSupply, metadataURI);
    }

    /**
     * @notice Updates price or sale status for an official sprite edition.
     */
    function setSpriteTypeConfig(uint256 spriteTypeId, uint256 priceWei, bool active) external onlyOwner {
        SpriteType storage st = spriteTypes[spriteTypeId];
        if (st.maxSupply == 0) revert UnknownSpriteType();

        st.priceWei = priceWei;
        st.active = active;

        emit SpriteTypeUpdated(spriteTypeId, priceWei, active);
    }

    /**
     * @notice Mints an official board piece sprite at its fixed ETH price (first-come, first-served).
     */
    function buyOfficialSprite(uint256 spriteTypeId) external payable nonReentrant returns (uint256 tokenId) {
        SpriteType storage st = spriteTypes[spriteTypeId];
        if (st.maxSupply == 0) revert UnknownSpriteType();
        if (!st.active) revert SpriteNotActive();
        if (st.mintedCount >= st.maxSupply) revert SoldOut();
        if (msg.value != st.priceWei) revert IncorrectPayment();

        st.mintedCount += 1;
        tokenId = _nextTokenId++;
        tokenSpriteType[tokenId] = spriteTypeId;

        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, st.metadataURI);

        emit OfficialSpriteMinted(msg.sender, tokenId, spriteTypeId, msg.value);
    }

    /**
     * @notice Withdraws official mint ETH revenue to the treasury address.
     */
    function withdrawTreasury(address payable to) external onlyOwner nonReentrant {
        if (to == address(0)) revert ZeroAddress();
        uint256 balance = address(this).balance;
        if (balance == 0) revert NothingToWithdraw();

        (bool ok, ) = to.call{value: balance}("");
        if (!ok) revert TransferFailed();

        emit TreasuryWithdrawn(to, balance);
    }

    function totalSpriteTypes() external view returns (uint256) {
        return _nextSpriteTypeId - 1;
    }

    function totalMinted() external view returns (uint256) {
        return _nextTokenId - 1;
    }
}
