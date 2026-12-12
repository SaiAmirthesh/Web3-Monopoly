# Game Rules Specification

This document defines the gameplay rules for **Web3 Monopoly**, a Monopoly-inspired online multiplayer property trading game enforced by Ethereum Sepolia smart contracts.

---

## 1. Match Setup & Player Count

- **Recommended v1 Player Count:** **2 to 4 players** per match (pending final confirmation before Phase 1 contract implementation; expandable in future versions).
- **Turn Order:** Established deterministically at match start (e.g., join order or VRF-shuffled order at game start).
- **Game Currency:** Internal contract-managed **game credits** (no real-money or mainnet ETH wagering).
- **Starting Balance:** Each player receives an equal starting allocation of internal game credits (e.g., `1500` credits) when the match transitions to `Active`.

---

## 2. Board & Tile Taxonomy

The board consists of ordered tiles arranged in a continuous loop (standard 40-tile layout or compact v1 variant finalized in Phase 1). Tile types include:

1. **GO (Start Tile):** Passing or landing on GO awards a fixed credit salary.
2. **Street Properties:** Grouped by color set; purchasable as game-scoped ERC-721 NFTs (`PropertyNFT`).
3. **Railroads / Transit Tiles:** Purchasable as NFTs; rent scales with the number of transit properties owned by the same player in that match.
4. **Utilities:** Purchasable as NFTs; rent scales with the dice roll and utility count owned in that match.
5. **Tax Tiles:** Deduct fixed credits into the game sink/bank.
6. **Action / Event Tiles (Chance / Community Chest equivalents):** Apply deterministic or VRF-driven game effects (credit gain/loss, movement, jail).
7. **Jail / Just Visiting & Go To Jail:** Restricts movement until bail, doubles, or turn limit is satisfied.
8. **Free Parking:** Safe resting tile (no forced payment).

> [!NOTE]
> Property names, purchase prices, base rents, and IPFS deed artwork URIs are configured at the board registry level so frontend cards and smart contract rent calculations always match.

---

## 3. Turn Lifecycle

Each turn follows a strict on-chain state machine to prevent out-of-order actions or double-rolls:

```mermaid
stateDiagram-v2
    [*] --> AwaitingRoll
    AwaitingRoll --> WaitingForVRF: requestDiceRoll()
    WaitingForVRF --> ResolveLanding: VRF fulfillRandomWords()
    ResolveLanding --> AwaitingPurchaseOrAuction: Landed on unowned property
    ResolveLanding --> PayRentOrTax: Landed on owned/tax tile
    ResolveLanding --> TurnComplete: Landed on neutral tile
    AwaitingPurchaseOrAuction --> TurnComplete: buyProperty() or startAuction()
    PayRentOrTax --> TurnComplete: Rent paid
    PayRentOrTax --> BankruptcyCheck: Insufficient credits
    BankruptcyCheck --> TurnComplete: Solvency restored or liquidated
    TurnComplete --> AwaitingRoll: Advance to next active player
```

1. **Roll Dice:** Only the active turn player can call `requestDiceRoll(gameId)`. Chainlink VRF returns two dice values (`1..6` each).
2. **Movement:** The player's board index advances by `(die1 + die2) mod BOARD_SIZE`. Crossing tile `0` awards the GO bonus.
3. **Doubles Rule (Optional v1 toggle):** Rolling doubles grants an extra turn unless three consecutive doubles send the player to Jail.
4. **Tile Resolution:**
   - **Unowned Property:** The player may **buy** the property at list price (minting its `PropertyNFT` for that `gameId`), or decline/pass, which triggers an **auction**.
   - **Owned Property (by another active player):** The landing player pays **rent** in internal game credits directly to the current `PropertyNFT` owner recorded in that match.
   - **Owned Property (by self):** No rent owed.
5. **End Turn:** Once mandatory landing actions settle, the turn passes to the next non-bankrupt player.

---

## 4. Property Ownership & NFT Rules

- **One NFT Per Property Per Game:** Every property tile (`propertyId`) in a given `gameId` maps to at most one ERC-721 token in `PropertyNFT.sol`.
- **Match Isolation:** Owning Boardwalk in Game #104 grants zero rights or rent in Game #105.
- **Minting:** Unowned properties have no minted token until purchased or won at auction.
- **Active-Match Transfer Lock:** While a match is `Active`, players **cannot** transfer their property NFTs directly via wallet-to-wallet ERC-721 transfers. All transfers must go through `MonopolyGame.sol` (trades, liquidation) or `AuctionManager.sol` (auctions) so on-chain rent routing and NFT ownership remain identical.
- **Post-Match Collectible:** When the match reaches `Finished`, the transfer lock lifts and the NFTs remain in players' Sepolia wallets as match collectibles.

---

## 5. Auctions (`AuctionManager.sol` — Phase 2)

- **Trigger:** When a player lands on an unowned property and declines to buy (or when a bankrupt player's properties are auctioned to the bank/pool).
- **Bidding:** Any active, non-bankrupt player in that `gameId` with sufficient internal credits may place ascending bids before the auction deadline.
- **Settlement:** Once the deadline expires, any participant (or keeper) can finalize the auction. The highest bidder's credits are deducted and the `PropertyNFT` is minted/transferred to the winner. If no bids are placed, the property remains unowned.

---

## 6. Player Trading

- Players may negotiate multi-asset property + credit trades off-chain via the Socket.IO trade UI.
- Execution happens **atomically on-chain** through `MonopolyGame.sol`:
  - Proposer creates or signs a trade offer specifying offered properties/credits and requested properties/credits.
  - Counterparty accepts on-chain.
  - `MonopolyGame.sol` verifies both parties are active in the same `gameId`, own the respective `PropertyNFT` tokens, and hold sufficient credits, then executes the swap atomically.

---

## 7. Bankruptcy & Winning Conditions

- **Insolvency:** If a player owes rent or tax exceeding their internal credit balance:
  - In v1, the player is declared **bankrupt** if they cannot cover the obligation (or after optional property/mortgage liquidation).
  - If owed to another player, the bankrupt player's remaining credits (and optionally their `PropertyNFT` deeds, or auctioned deeds) transfer according to the finalized v1 liquidation rule.
  - If owed to the bank/system, all properties owned by the bankrupt player are returned to unowned / auctionable state (or burned/reassigned inside the game contract).
- **Winning Condition:**
  - **Last Player Standing:** When only one non-bankrupt player remains, `MonopolyGame.sol` marks that player as the winner and transitions the game to `Finished`.
  - **Optional Turn/Time Cap:** If a turn limit or mutual end condition is enabled, the player with the highest total net worth (credits + property values) wins.
