import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const gameServerSigner = process.env.GAME_SERVER_SIGNER || deployer.address;
  const feeRecipient = process.env.MARKETPLACE_FEE_RECIPIENT || deployer.address;
  const feeBps = Number(process.env.MARKETPLACE_FEE_BPS || "250");

  const MatchEscrow = await ethers.getContractFactory("MatchEscrow");
  const matchEscrow = await MatchEscrow.deploy(deployer.address, gameServerSigner);
  await matchEscrow.waitForDeployment();
  const matchEscrowAddress = await matchEscrow.getAddress();
  console.log("MatchEscrow deployed to:", matchEscrowAddress);

  const SpriteNFT = await ethers.getContractFactory("SpriteNFT");
  const spriteNft = await SpriteNFT.deploy(deployer.address);
  await spriteNft.waitForDeployment();
  const spriteNftAddress = await spriteNft.getAddress();
  console.log("SpriteNFT deployed to:", spriteNftAddress);

  const SpriteMarketplace = await ethers.getContractFactory("SpriteMarketplace");
  const spriteMarketplace = await SpriteMarketplace.deploy(
    deployer.address,
    spriteNftAddress,
    feeRecipient,
    feeBps
  );
  await spriteMarketplace.waitForDeployment();
  const spriteMarketplaceAddress = await spriteMarketplace.getAddress();
  console.log("SpriteMarketplace deployed to:", spriteMarketplaceAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
