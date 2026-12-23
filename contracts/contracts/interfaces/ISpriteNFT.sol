// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

interface ISpriteNFT is IERC721 {
    event SpriteTypeCreated(uint256 indexed spriteTypeId, uint256 priceWei, uint32 maxSupply, string metadataURI);
    event SpriteTypeUpdated(uint256 indexed spriteTypeId, uint256 priceWei, bool active);
    event OfficialSpriteMinted(
        address indexed buyer,
        uint256 indexed tokenId,
        uint256 indexed spriteTypeId,
        uint256 priceWei
    );
    event TreasuryWithdrawn(address indexed to, uint256 amount);

    function buyOfficialSprite(uint256 spriteTypeId) external payable returns (uint256 tokenId);
}
