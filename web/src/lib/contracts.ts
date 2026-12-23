import { ethers } from "ethers";

export const SEPOLIA_CHAIN_ID = 11155111;
export const ENTRY_FEE_ETH = "0.005";

export const CONTRACT_ADDRESSES = {
  matchEscrow: process.env.NEXT_PUBLIC_MATCH_ESCROW_ADDRESS || "",
  spriteNft: process.env.NEXT_PUBLIC_SPRITE_NFT_ADDRESS || "",
  spriteMarketplace: process.env.NEXT_PUBLIC_SPRITE_MARKETPLACE_ADDRESS || "",
} as const;

export const MATCH_ESCROW_ABI = [
  "function ENTRY_FEE() view returns (uint256)",
  "function createMatch(bytes32 matchId, uint8 maxPlayers) payable",
  "function joinMatch(bytes32 matchId) payable",
  "function startMatch(bytes32 matchId)",
  "function leaveBeforeStart(bytes32 matchId)",
  "function cancelWaitingMatch(bytes32 matchId)",
  "function claimRefund(bytes32 matchId)",
  "function settleMatch(bytes32 matchId, address[3] winners, bytes signature)",
  "function claimPrize()",
  "function claimablePrizes(address player) view returns (uint256)",
  "function getMatchInfo(bytes32 matchId) view returns (address host, uint8 maxPlayers, uint8 status, uint256 totalPool, uint256 playerCount, uint64 createdAt)",
  "function getMatchPlayers(bytes32 matchId) view returns (address[])",
  "function hasStaked(bytes32 matchId, address player) view returns (bool)",
] as const;

export const SPRITE_NFT_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function tokenURI(uint256 tokenId) view returns (string)",
  "function totalSpriteTypes() view returns (uint256)",
  "function totalMinted() view returns (uint256)",
  "function spriteTypes(uint256 spriteTypeId) view returns (uint256 priceWei, uint32 maxSupply, uint32 minted, bool active, string metadataURI)",
  "function tokenSpriteType(uint256 tokenId) view returns (uint256)",
  "function buyOfficialSprite(uint256 spriteTypeId) payable returns (uint256 tokenId)",
  "function setApprovalForAll(address operator, bool approved)",
  "function isApprovedForAll(address owner, address operator) view returns (bool)",
  "function approve(address to, uint256 tokenId)",
] as const;

export const SPRITE_MARKETPLACE_ABI = [
  "function listSprite(uint256 tokenId, uint256 priceWei) returns (uint256 listingId)",
  "function buySprite(uint256 listingId) payable",
  "function cancelListing(uint256 listingId)",
  "function claimProceeds()",
  "function claimableProceeds(address recipient) view returns (uint256)",
  "function nextListingId() view returns (uint256)",
  "function listings(uint256 listingId) view returns (address seller, uint256 tokenId, uint256 priceWei, bool active)",
  "event SpriteListed(uint256 indexed listingId, address indexed seller, uint256 indexed tokenId, uint256 priceWei)",
  "event SpriteSold(uint256 indexed listingId, address indexed seller, address indexed buyer, uint256 tokenId, uint256 priceWei, uint256 feeWei)",
  "event ListingCancelled(uint256 indexed listingId, address indexed seller, uint256 indexed tokenId)",
] as const;

export const STARTER_SPRITES = [
  {
    id: 0,
    name: "Silver Car",
    rarity: "Standard Silver",
    modelUrl: "/models/monopoly-car.glb",
    thumbUrl: "/models/car-iso.png",
    description:
      "Brushed-silver roadster built for fast openings and aggressive early-game property grabs.",
  },
  {
    id: 1,
    name: "Silver Ship",
    rarity: "Standard Silver",
    modelUrl: "/models/monopoly-ship.glb",
    thumbUrl: "/models/ship-iso.png",
    description:
      "Standard silver naval cruiser engineered for steady territory control and long-haul rent dominance.",
  },
  {
    id: 2,
    name: "Silver Train",
    rarity: "Standard Silver",
    modelUrl: "/models/monopoly-train.glb",
    thumbUrl: "/models/train-iso.png",
    description:
      "Classic silver locomotive that commands the four railroads and keeps momentum rolling every turn.",
  },
  {
    id: 3,
    name: "Silver Bus",
    rarity: "Standard Silver",
    modelUrl: "/models/monopoly-bus.glb",
    thumbUrl: "/models/bus-iso.png",
    description:
      "Compact silver metro coach designed for reliable city-block transit and balanced portfolio play.",
  },
] as const;

export const RARE_GOLD_SPRITE = {
  name: "Gold Cruiser",
  rarity: "Rare Gold Edition",
  modelUrl: "/models/monopoly-gold.glb",
  thumbUrl: "/models/gold-iso.png",
  description:
    "Limited 24k brushed-gold collector piece minted on Ethereum Sepolia—unlocked via marketplace drops or seasonal victories.",
} as const;

export function getSepoliaProvider(): ethers.JsonRpcProvider | null {
  const rpcUrl =
    process.env.SEPOLIA_RPC_URL || process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL;
  if (!rpcUrl) return null;
  return new ethers.JsonRpcProvider(rpcUrl);
}
