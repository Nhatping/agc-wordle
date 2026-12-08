# AGC Wordle — Deploy page

One-click deploy for the user, from their own MetaMask (phone in-app browser
works — same proven pattern as the Web3 Radar Remix deploy: no keys handled
by anyone but the user, no auto-deploy).

## Files

| File | What it is |
|---|---|
| `index.html` | Network select, mainnet warning, gas preview, deploy button, result + BscScan verify steps |
| `deploy.js` | Deploy logic + the real compiled **bytecode + ABI copied verbatim** from `contracts/build/AGCWordle.json` |
| `style.css` | Same black/gold theme as the game site |

## Exact steps (user)

### Testnet first (free)

1. Open this page in MetaMask's in-app browser (phone) or a desktop browser
   with MetaMask. Default network is **BSC Testnet (97)**.
2. Get free tBNB from the official faucet:
   `https://testnet.bnbchain.org/faucet-smart` — deploy costs roughly 2.5M
   gas (v2 measured 2,461,725 gas on Hardhat), well under 0.01 tBNB (the
   exact figure comes from the gas preview on the page).
3. Click **Connect wallet**. Check the address shown is your deploy wallet.
   The wallet will ask to switch/add BSC Testnet if needed.
4. Check the two fixed addresses on the page against the source:
   AGC `0x63dea5aCdbE1F27c968907D08610A5f0A0284bA6`,
   Agent ID registry `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`.
   If either differs, stop and tell Muse.
5. Click **Preview gas fee**. The page calls `estimateGas` on the real
   deploy transaction and shows gas, gas price, cost in tBNB + USDT
   equivalent (CoinGecko; "—" if CoinGecko fails). Reference from local
   measurement on the v2 build: 2,461,725 gas — the live preview on the page
   is authoritative.
6. Click **Deploy AGCWordle** and confirm in MetaMask. Wait for the
   confirmation.
7. The page shows the deployed address + tx + block, and a ready-to-paste
   config snippet. Click **Copy the config line** and paste it into
   `site/config.js` (`CONTRACT_ADDRESS_TESTNET` + `DEPLOY_BLOCK_TESTNET`).
8. Verify on BscScan Testnet: open the contract → Contract tab → Verify and
   Publish → Solidity (Single file) → v0.8.20+commit.a1b79de6 → MIT →
   Optimization Yes, 200 runs → paste the full contents of
   `contracts/AGCWordle.flattened.sol`. Success = "Successfully verified".
   Bytecode mismatch almost always means wrong compiler version or runs.

### Mainnet — only after testnet + explicit Ok

1. Play a full round on testnet first (operator commits → guess → reveal →
   winner registers via claimWin within 48h → anyone settles → winner
   claims) and confirm the game site works end to end. Also test a refund
   round (commit, never reveal, wait past the 24h deadline, refund).
2. Switch the page to **BSC Mainnet (56)**. The page shows a prominent
   warning and the Deploy button stays disabled until you tick the confirm
   checkbox.
3. Muse reports the exact gas fee preview; you say Ok; then you press
   Deploy yourself. Same steps as testnet, except the explorer is
   `bscscan.com` and the config slot is `CONTRACT_ADDRESS_MAINNET` +
   `DEPLOY_BLOCK_MAINNET`.

## Important facts (verified against the contract)

- **The constructor takes NO arguments.** `AGCWordle()` only sets
  `owner = deployer`. AGC and the Agent ID registry are hardcoded constants
  in `AGCWordle.sol` — the page sends no constructor args and the two
  addresses are shown read-only for a visual check. (An earlier draft of
  this task assumed constructor args; that is wrong for this contract.)
- Bytecode in `deploy.js` matches `contracts/build/AGCWordle.json`
  byte-for-byte (21,966 chars incl. `0x`, verified by script after
  injection). ABI in `deploy.js` and `site/config.js` is identical to
  `contracts/AGCWordle.abi.json` (78 entries).
- Words are variable-length (4–8 letters) since the 2026-12-04 contract
  revision: `commitRounds` now takes a `wordLengths` array, `guess` /
  `reveal` take `bytes` words, and `getRound` returns `wordLength` at
  index 3 (pool/rollover/weights/settled/guessCount shift to 4–8).
  Commit formula is now `keccak256(abi.encodePacked(bytes word, bytes32
  salt))` — identical hash to the old `bytes5` formula for 5-letter words.
- Compiler: solc `0.8.20+commit.a1b79de6`, optimizer enabled, 200 runs —
  the same settings for BscScan verification.
- The deployer becomes `owner` — only that wallet can commit / reveal
  from `site/operator.html`. **v2: settle is permissionless** (anyone can
  call it after the 48h claim window) and winners register themselves via
  `claimWin` from the game page. Deploy from the right wallet — there is NO
  `transferOwnership`, so the deployer wallet owns the game forever.

## Preview locally

```bash
cd ~/workspace/agc-wordle/deploy-page
python3 -m http.server 8001
# open http://localhost:8001/
```

The page loads without a wallet (shows the bytecode info and the fixed
addresses); Connect + gas preview + Deploy need MetaMask.

## What was verified

- `node --check` passes on `deploy.js`.
- Bytecode byte-for-byte identical to the build artifact (see above).
- No live contract address exists yet — nothing to fill until you deploy.
- Live wallet-connect / deploy flow was NOT verified here — it needs a real
  browser with MetaMask. Testnet first.
