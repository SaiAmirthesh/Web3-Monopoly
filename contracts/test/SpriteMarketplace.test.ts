import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";

describe("SpriteNFT & SpriteMarketplace", function () {
  const SPRITE_MINT_PRICE = ethers.parseEther("0.002");
  const RESALE_PRICE = ethers.parseEther("0.01");

  async function deployFixture() {
    const [owner, feeRecipient, alice, bob, carol] = await ethers.getSigners();

    const SpriteNFT = await ethers.getContractFactory("SpriteNFT");
    const spriteNft = await SpriteNFT.deploy(owner.address);
    await spriteNft.waitForDeployment();

    const SpriteMarketplace = await ethers.getContractFactory("SpriteMarketplace");
    const marketplace = await SpriteMarketplace.deploy(
      owner.address,
      await spriteNft.getAddress(),
      feeRecipient.address,
      250 // 2.5%
    );
    await marketplace.waitForDeployment();

    return { spriteNft, marketplace, owner, feeRecipient, alice, bob, carol };
  }

  it("mints official sprites on fixed-price first-come-first-served basis and enforces supply", async function () {
    const { spriteNft, owner, alice, bob } = await loadFixture(deployFixture);

    await spriteNft
      .connect(owner)
      .createSpriteType(SPRITE_MINT_PRICE, 1, "ipfs://bafybeigoldenhat/metadata.json");

    await expect(spriteNft.connect(alice).buyOfficialSprite(1, { value: ethers.parseEther("0.001") }))
      .to.be.revertedWithCustomError(spriteNft, "IncorrectPayment");

    await spriteNft.connect(alice).buyOfficialSprite(1, { value: SPRITE_MINT_PRICE });
    expect(await spriteNft.ownerOf(1)).to.equal(alice.address);

    await expect(spriteNft.connect(bob).buyOfficialSprite(1, { value: SPRITE_MINT_PRICE }))
      .to.be.revertedWithCustomError(spriteNft, "SoldOut");

    await expect(spriteNft.connect(owner).withdrawTreasury(owner.address))
      .to.changeEtherBalance(owner, SPRITE_MINT_PRICE);
  });

  it("lists and sells sprites fixed-price first-come-first-served with no auctions", async function () {
    const { spriteNft, marketplace, owner, feeRecipient, alice, bob, carol } = await loadFixture(deployFixture);

    await spriteNft
      .connect(owner)
      .createSpriteType(SPRITE_MINT_PRICE, 5, "ipfs://bafybeicyberdog/metadata.json");
    await spriteNft.connect(alice).buyOfficialSprite(1, { value: SPRITE_MINT_PRICE });

    await spriteNft.connect(alice).approve(await marketplace.getAddress(), 1);
    await marketplace.connect(alice).listSprite(1, RESALE_PRICE);

    await expect(marketplace.connect(alice).buySprite(1, { value: RESALE_PRICE }))
      .to.be.revertedWithCustomError(marketplace, "CannotBuyOwnListing");

    const feeExpected = (RESALE_PRICE * 250n) / 10_000n;
    const sellerExpected = RESALE_PRICE - feeExpected;

    await expect(marketplace.connect(bob).buySprite(1, { value: RESALE_PRICE }))
      .to.changeEtherBalances([bob, alice, feeRecipient], [-RESALE_PRICE, sellerExpected, feeExpected]);

    expect(await spriteNft.ownerOf(1)).to.equal(bob.address);

    // First-come, first-served: second buyer is rejected
    await expect(marketplace.connect(carol).buySprite(1, { value: RESALE_PRICE }))
      .to.be.revertedWithCustomError(marketplace, "ListingNotActive");
  });

  it("allows seller to cancel an active fixed-price listing", async function () {
    const { spriteNft, marketplace, owner, alice, bob } = await loadFixture(deployFixture);

    await spriteNft
      .connect(owner)
      .createSpriteType(SPRITE_MINT_PRICE, 5, "ipfs://bafybeineoncar/metadata.json");
    await spriteNft.connect(alice).buyOfficialSprite(1, { value: SPRITE_MINT_PRICE });

    await spriteNft.connect(alice).approve(await marketplace.getAddress(), 1);
    await marketplace.connect(alice).listSprite(1, RESALE_PRICE);

    await expect(marketplace.connect(bob).cancelListing(1))
      .to.be.revertedWithCustomError(marketplace, "NotSeller");

    await marketplace.connect(alice).cancelListing(1);

    await expect(marketplace.connect(bob).buySprite(1, { value: RESALE_PRICE }))
      .to.be.revertedWithCustomError(marketplace, "ListingNotActive");
  });
});
