import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture, time } from "@nomicfoundation/hardhat-network-helpers";

describe("MatchEscrow", function () {
  const ENTRY_FEE = ethers.parseEther("0.005");

  async function deployFixture() {
    const [owner, serverSigner, host, p2, p3, p4, outsider] = await ethers.getSigners();
    const MatchEscrow = await ethers.getContractFactory("MatchEscrow");
    const escrow = await MatchEscrow.deploy(owner.address, serverSigner.address);
    await escrow.waitForDeployment();
    return { escrow, owner, serverSigner, host, p2, p3, p4, outsider };
  }

  async function signSettlement(
    escrowAddress: string,
    signer: any,
    matchId: string,
    winners: [string, string, string]
  ) {
    const network = await ethers.provider.getNetwork();
    const domain = {
      name: "Web3MonopolyMatchEscrow",
      version: "1",
      chainId: network.chainId,
      verifyingContract: escrowAddress,
    };
    const types = {
      MatchSettlement: [
        { name: "matchId", type: "bytes32" },
        { name: "first", type: "address" },
        { name: "second", type: "address" },
        { name: "third", type: "address" },
      ],
    };
    return signer.signTypedData(domain, types, {
      matchId,
      first: winners[0],
      second: winners[1],
      third: winners[2],
    });
  }

  it("creates a match, accepts 2-6 players staking 0.005 ETH, and starts", async function () {
    const { escrow, host, p2, p3 } = await loadFixture(deployFixture);
    const matchId = ethers.id("room-101");

    await expect(escrow.connect(host).createMatch(matchId, 1, { value: ENTRY_FEE }))
      .to.be.revertedWithCustomError(escrow, "InvalidMaxPlayers");

    await expect(escrow.connect(host).createMatch(matchId, 3, { value: ethers.parseEther("0.001") }))
      .to.be.revertedWithCustomError(escrow, "IncorrectEntryFee");

    await escrow.connect(host).createMatch(matchId, 3, { value: ENTRY_FEE });
    await escrow.connect(p2).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(p3).joinMatch(matchId, { value: ENTRY_FEE });

    await expect(escrow.connect(host).joinMatch(matchId, { value: ENTRY_FEE }))
      .to.be.revertedWithCustomError(escrow, "AlreadyStaked");

    const info = await escrow.getMatchInfo(matchId);
    expect(info.totalPool).to.equal(ENTRY_FEE * 3n);
    expect(info.playerCount).to.equal(3n);

    await escrow.connect(host).startMatch(matchId);
    const updated = await escrow.getMatchInfo(matchId);
    expect(updated.status).to.equal(2n); // Active
  });

  it("allows non-host to leave before start and supports stale lobby cancellation refunds", async function () {
    const { escrow, host, p2, p3 } = await loadFixture(deployFixture);
    const matchId = ethers.id("room-cancel");

    await escrow.connect(host).createMatch(matchId, 4, { value: ENTRY_FEE });
    await escrow.connect(p2).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(p3).joinMatch(matchId, { value: ENTRY_FEE });

    await expect(escrow.connect(host).leaveBeforeStart(matchId))
      .to.be.revertedWithCustomError(escrow, "HostCannotLeave");

    await expect(escrow.connect(p2).leaveBeforeStart(matchId))
      .to.changeEtherBalance(p2, ENTRY_FEE);

    // Non-host cannot cancel immediately
    await expect(escrow.connect(p3).cancelWaitingMatch(matchId))
      .to.be.revertedWithCustomError(escrow, "NotAuthorized");

    // After 30 minutes stale timeout, staked player can cancel and claim refund
    await time.increase(30 * 60 + 1);
    await escrow.connect(p3).cancelWaitingMatch(matchId);

    await expect(escrow.connect(p3).claimRefund(matchId))
      .to.changeEtherBalance(p3, ENTRY_FEE);
    await expect(escrow.connect(host).claimRefund(matchId))
      .to.changeEtherBalance(host, ENTRY_FEE);

    await expect(escrow.connect(host).claimRefund(matchId))
      .to.be.revertedWithCustomError(escrow, "RefundAlreadyClaimed");
  });

  it("settles a 4-player match with 60/30/10 split using EIP-712 server signature", async function () {
    const { escrow, serverSigner, host, p2, p3, p4, outsider } = await loadFixture(deployFixture);
    const matchId = ethers.id("room-4p");

    await escrow.connect(host).createMatch(matchId, 4, { value: ENTRY_FEE });
    await escrow.connect(p2).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(p3).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(p4).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(serverSigner).startMatch(matchId);

    const winners: [string, string, string] = [p3.address, host.address, p2.address];
    const escrowAddress = await escrow.getAddress();

    // Forged signature must fail
    const badSig = await signSettlement(escrowAddress, outsider, matchId, winners);
    await expect(escrow.settleMatch(matchId, winners, badSig))
      .to.be.revertedWithCustomError(escrow, "InvalidSignature");

    const sig = await signSettlement(escrowAddress, serverSigner, matchId, winners);
    await escrow.connect(outsider).settleMatch(matchId, winners, sig);

    const totalPool = ENTRY_FEE * 4n; // 0.02 ETH
    const firstExpected = (totalPool * 60n) / 100n;
    const secondExpected = (totalPool * 30n) / 100n;
    const thirdExpected = (totalPool * 10n) / 100n;

    await expect(escrow.connect(p3).claimPrize()).to.changeEtherBalance(p3, firstExpected);
    await expect(escrow.connect(host).claimPrize()).to.changeEtherBalance(host, secondExpected);
    await expect(escrow.connect(p2).claimPrize()).to.changeEtherBalance(p2, thirdExpected);

    await expect(escrow.connect(p4).claimPrize())
      .to.be.revertedWithCustomError(escrow, "NothingToClaim");
  });

  it("settles a 2-player match with 70/30 split", async function () {
    const { escrow, serverSigner, host, p2 } = await loadFixture(deployFixture);
    const matchId = ethers.id("room-2p");

    await escrow.connect(host).createMatch(matchId, 2, { value: ENTRY_FEE });
    await escrow.connect(p2).joinMatch(matchId, { value: ENTRY_FEE });
    await escrow.connect(host).startMatch(matchId);

    const winners: [string, string, string] = [p2.address, host.address, ethers.ZeroAddress];
    const sig = await signSettlement(await escrow.getAddress(), serverSigner, matchId, winners);
    await escrow.settleMatch(matchId, winners, sig);

    const totalPool = ENTRY_FEE * 2n; // 0.01 ETH
    await expect(escrow.connect(p2).claimPrize()).to.changeEtherBalance(p2, (totalPool * 70n) / 100n);
    await expect(escrow.connect(host).claimPrize()).to.changeEtherBalance(host, (totalPool * 30n) / 100n);
  });
});
