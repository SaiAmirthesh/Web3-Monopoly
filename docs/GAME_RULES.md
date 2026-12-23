# Game Rules Specification

This document defines the complete gameplay rules for **Web3 Monopoly Arena**, combining **zero-wallet-popup real-time play** in in-game currency with **on-chain Sepolia ETH entry pools and cosmetic piece sprites**.

---

## 1. Match Setup & Stakes

- **Players per Match:** **2 to 6 players**.
- **Joining:** Host creates a room and shares a **room code** or **invite link** (`/room/[code]`).
- **On-Chain Entry Fee:** Every player stakes **`0.005 Sepolia ETH`** into `MatchEscrow.sol` before the match starts.
- **Prize Pool Distribution:**
  - **3–6 Players:** **1st Place = 60%**, **2nd Place = 30%**, **3rd Place = 10%**.
  - **2 Players:** **1st Place = 70%**, **2nd Place = 30%** (since there is no 3rd place).
- **Zero Wallet Usage During Gameplay:** Once the match starts, **all** cards, properties, rents, houses, mortgages, in-game auctions, and trades use **in-game currency** (`$M`, starting at **`$1,500`** per player). No MetaMask signatures are needed mid-game.

---

## 2. Turn Timer & Match Clock

- **1-Minute Turn Timer:** Every player has **60 seconds** per turn to roll dice, resolve landing actions, manage properties (build, mortgage, auction, trade), and end their turn.
  - **Timeout Handling:** If time expires before rolling, the server auto-rolls and ends the turn. **3 consecutive missed turns** auto-forfeit/bankrupt the AFK player.
- **60-Minute Start Salary Window:**
  - **Minutes 0–60:** Passing or landing on **Start (GO)** awards **`$200`** in-game currency.
  - **After 60 Minutes (Sudden Death):**
    1. **Start (GO) salary drops to `$0`.**
    2. **Escalating Rent Tax** activates on **every rent payment**: the tenant pays 100% of rent, the **Rent Tax %** is removed from circulation by the Bank, and the landlord receives `rent × (100% - taxRate)`.
    3. **Escalation Schedule (every 5 minutes):**
       - `60:00 – 64:59` → **50% tax**
       - `65:00 – 69:59` → **60% tax**
       - `70:00 – 74:59` → **75% tax**
       - `75:00 – 79:59` → **90% tax**
       - `80:00+` → **99% tax** (remains active until only 1 solvent player remains)

---

## 3. Board & Tile Types

Standard 40-tile continuous loop:
1. **Start (GO):** Awards `$200` on pass/land during the first 60 minutes; `$0` after 60 minutes.
2. **Street Properties:** Grouped by color sets (**2 properties** in Brown and Dark Blue; **3 properties** in all other color groups).
3. **Railroads / Transit (4 tiles):** Rent scales by number owned (`$25 / $50 / $100 / $200`).
4. **Utilities (2 tiles):** Rent scales by dice sum (`4×` if 1 owned, `10×` if both owned).
5. **Tax Tiles:** Deduct fixed in-game cash to the Bank.
6. **Chance / Community Chest:** Apply random card effects (cash gain/loss, movement, Jail, Get Out of Jail Free).
7. **Jail / Just Visiting & Go To Jail:** Holds player until bail (`$50`), rolling doubles (within 3 turns), or using a Get Out of Jail Free card.
8. **Free Parking:** Safe neutral tile.

---

## 4. Building Houses, Mortgages & In-Turn Auctions

### 4.1 Even House Building
- You may build houses **only when you own every property in that color group** (all 2 for Brown/Dark Blue; all 3 for 3-tile sets) and **none** in the set are mortgaged.
- Houses must be built **evenly**: the house count between any two properties in the same color group cannot differ by more than `1`.
- Maximum **4 houses** per property, upgradeable to **1 Hotel** (tier 5).
- Selling houses back to the Bank (at 50% build cost) must also remain even across the color set.

### 4.2 Mortgaging Owned Properties
- During your turn, you may **mortgage** any unimproved owned property (no houses exist anywhere in that color group) to receive **50% of its purchase price** in in-game cash.
- Mortgaged properties collect **`$0` rent**.
- You may **unmortgage** during your turn by paying **55%** (`50% + 10%` interest).

### 4.3 Auctions (In-Game Currency)
- **Unowned Property:** If you land on an unowned property and choose not to buy it (or run out of time), it immediately enters a fast in-game currency auction (`15s` timer, reset to `10s` on new bids).
- **Owned Property:** During your turn, you may voluntarily put an unimproved owned property up for an in-game currency auction to raise cash from other players.

---

## 5. Player Trading

- Players may negotiate trades (any combination of unimproved properties and in-game cash) via the live trade UI.
- Trades execute immediately inside the authoritative Render Game Engine when both players confirm.

---

## 6. Bankruptcy & Rankings

- **Liquidation Grace Window:** If you owe more rent or tax than your liquid cash, you receive a short grace window (e.g., `45s`) to sell houses, mortgage properties, or auction/trade assets.
- **Bankruptcy:** If still unable to cover the debt:
  - **Owed to a Player:** Your remaining cash and unimproved properties transfer to the creditor.
  - **Owed to the Bank/Tax:** Your properties reset to unowned on the board.
- **Placement Tracking:**
  - Eliminated players are ranked in reverse order of elimination (`6th → 5th → 4th → 3rd → 2nd`).
  - The **last remaining solvent player** is **1st Place**, triggering match completion and the on-chain `60% / 30% / 10%` (or `70% / 30%` for 2 players) prize pool payout.

---

## 7. Piece Sprites & Marketplace

- New players have access to **free default board tokens**.
- Players can spend earned **Sepolia ETH** from their wallet to mint or buy **on-chain Piece Sprite NFTs** (`SpriteNFT.sol`) on `SpriteMarketplace.sol`.
- All sprite sales are **fixed-price, first-come, first-served** (**no auctions** on the sprite marketplace).
