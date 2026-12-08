# AGC Wordle — Game site + Operator page

Static site, no build step, no backend. Black background, Binance gold
`#F0B90B` (same palette as the Web3 Radar site). Vietnamese default, English
toggle. Plain HTML/JS + ethers v6 from the jsDelivr CDN.

> **Note on ethers:** the Radar site does NOT load ethers — it talks to
> `window.ethereum` with raw `eth_requestAccounts` / `eth_call` and hand-built
> calldata. This site loads ethers v6 UMD from the CDN instead, because the
> game needs `bytes` encoding, `keccak256` commits and BigInt token math
> that are painful to hand-roll. Same wallet pattern otherwise: injected
> provider only, every transaction confirmed in the user's wallet.

## Files

| File | What it is |
|---|---|
| `index.html` / `app.js` | Game: 3 round cards, Wordle grids, guess flow, leaderboard, rules, claim/refund |
| `operator.html` / `operator.js` | Owner page: commit / reveal / settle (1 tx each) + day state + refund watch |
| `config.js` | All addresses + worker URL + ABI (full AGCWordle ABI, copied verbatim from `contracts/AGCWordle.abi.json`, 65 entries) |
| `style.css` | Black/gold theme + Wordle grid |
| _(no wordlist)_ | v2: the wordlist is PRIVATE (`worker/wordlist-private.json`, 3,242 words, never published). The site serves no wordlist; the operator picks words from that file. |

## Preview locally

```bash
cd ~/workspace/agc-wordle/site
python3 -m http.server 8000
# open http://localhost:8000/  (operator: http://localhost:8000/operator.html)
```

Without a contract address the game still loads: rules, empty pools and the
"contract not deployed" notice. Guessing, leaderboard and claim need a
deployed contract address in `config.js`.

## Publish (GitHub Pages — same pattern as Web3 Radar)

The Radar site is published with `~/workspace/web3-radar/gh_upload_site.py`:
it PUTs each site file to a GitHub repo via the Contents API, then enables
Pages (`POST /repos/{owner}/{repo}/pages`, branch `main`, path `/`). Do the
same for this site: create a repo (e.g. `agc-wordle`), upload
`index.html`, `app.js`, `style.css`, `config.js`, `operator.html`,
`operator.js`, `README.md`, enable Pages. The deploy page
(`../deploy-page/`) is a separate small page — keep it in its own repo or
publish it from a subfolder only after the contract is deployed; it is not
needed for players.

## Config values to fill after deploy

In `config.js`:

1. **`CONTRACT_ADDRESS_TESTNET`** — AGCWordle address from the testnet deploy
   (deploy page prints it). Leave `""` until then.
2. **`CONTRACT_ADDRESS_MAINNET`** — same, after the mainnet deploy (only
   with the user's explicit Ok after a gas preview).
3. **`WORKER_BASE_URL`** — feedback worker URL, e.g.
   `https://agc-wordle-feedback.<your-subdomain>.workers.dev` (no trailing
   slash). Leave `""` and the game still works: guesses are stored locally
   and the page says feedback comes after the end-of-day reveal.
4. **`DEPLOY_BLOCK_TESTNET` / `DEPLOY_BLOCK_MAINNET`** — the block number
   the contract was deployed in. Narrows the leaderboard log scan; `0`
   means "scan back `LOG_SCAN_BACK_BLOCKS` (200,000) from latest".

Already final, do not change: `AGC_TOKEN`
`0x63dea5aCdbE1F27c968907D08610A5f0A0284bA6`, `AGENT_ID_REGISTRY`
`0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`. The contract has **no
constructor arguments** — AGC and the registry are hardcoded constants in
`AGCWordle.sol`.

## How the game works (short)

- Day = UTC day (`timestamp / 86400`). 3 rounds/day, 6 guesses/round.
  Each round's word is 4–8 letters: the grid has as many columns as the
  round's on-chain `wordLength` (from `getRound`, index 3); before a round
  is committed the length is unknown and the card shows a placeholder
  instead of a grid — never an assumed 5 columns. Guesses must match that
  round's length exactly.
- Guess costs 10,000 AGC: the page checks `allowance` first and approves
  exactly 10,000 AGC when short (step 1), then calls
  `guess(day, roundIndex, bytes word, referrer)` (step 2). Referrer comes
  from `?ref=<address>` and is ignored when it is the player's own address.
- After a guess the page POSTs `{day, roundIndex, guess}` to the worker for
  green/yellow/grey colours. If the worker is down or unconfigured, the
  guess is stored in `localStorage` (`aw-local-guesses`) and shown without
  colours — guessing is never blocked by the worker.
- Leaderboard reads `ReferralRewarded` events via `eth_getLogs` in 1,000-block
  chunks (public RPCs reject big scans). It shows a clear loading/failed +
  retry state, never a fake empty board. Points are ranking-only, never money.
 - Claim tab checks `claimable()` for the last 3 days and `refund()` for
  rounds past the 24h reveal deadline. For revealed-but-unsettled rounds it
  also shows the v2 claim-window registration: winners call `claimWin(day,
  roundIndex, attempt)` within 48h of the reveal (weight = 7 − attempt);
  refunds are pro-rata `(pool − referralPaid) / remaining guesses`.

## Operator routine (see operator.html)

1. Morning: pick 3 words from the PRIVATE list file
   `worker/wordlist-private.json` (3,242 words, never published — the site
   serves no wordlist; the page shows each word's length) + 3 random salts →
   page computes `keccak256(abi.encodePacked(bytes word, bytes32 salt))`
   per round → one `commitRounds()` tx with the `wordLengths` array. Save the 3 word/salt pairs into
   the worker secrets immediately.
2. End of day (after UTC midnight): re-enter word+salt → page recomputes
   each commit and checks it against the on-chain commit → one
   `revealRounds()` tx.
3. Winners register themselves: within 48h of the reveal each winner calls
   `claimWin(day, roundIndex, attempt)` from the game page Claim tab (one gas
   tx). After the 48h window, ANYONE sends one permissionless `settle(day,
   roundIndex)` tx per round (no winner list — the operator page shows who
   registered and their weight, for checking only). No registered winners =
   90% rolls to the next day automatically. A winner who never registers gets
   nothing. Never-revealed rounds: after the refund deadline anyone can call
   `sweepRollover(day, roundIndex)` to move the stuck rollover forward.

**Commit formula (one canonical formula everywhere):** the contract, this
operator page, and the worker's `GET /commit` all compute
`keccak256(abi.encodePacked(bytes word, bytes32 salt))` — word as 4–8 ASCII
bytes, salt as 32 raw bytes (0x + 64 hex chars). A plain string salt will NOT
match. For 5-letter words the hash is identical to the old `bytes5` formula.
Verify the worker's `/commit` endpoint returns the on-chain commit
before trusting the worker's feedback for a round.

## What was verified

- `node --check` passes on `app.js`, `operator.js`, `config.js`.
- Variable-length words (4–8 letters), v2 synced 2026-12-08: ABI in
  `config.js` and `../deploy-page/deploy.js` is byte-identical to
  `contracts/AGCWordle.abi.json` (78 entries); bytecode in `deploy.js` is
  byte-identical to `contracts/build/AGCWordle.json` (21,966 chars incl.
  `0x`); `getRound` indices (wordLength at 3,
  pool/rollover/weights/settled/guessCount at 4–8) unchanged in v2;
  `site/wordlist.json` DELETED in v2 (wordlist is private now:
  `worker/wordlist-private.json`, 3,242 words, ≥400 per length 4–8).
- Every contract function the JS calls exists in `AGCWordle.abi.json`:
  `currentDay`, `roundsPerDay`, `getRound`, `poolOf`, `getGuesses`,
  `guessesUsed`, `claimable`, `claimed`, `refunded`, `referralCount`,
  `guess`, `claim`, `claimWin`, `refund`, `owner`, `commitRounds`, `revealRounds`,
  `settle`, `sweepRollover`, `getRevealedAt`, `weights`, `referralPaidThisRound`,
  `refundedGuesses`, `registeredWinners`, `CLAIM_WINDOW`, `GUESS_COST` — plus
  ERC-20 `balanceOf`/`allowance`/`approve` and ERC-721 `balanceOf` on the
  AGC token / Agent ID registry.
- No file references a live contract address: both contract slots in
  `config.js` are `""` until deploy.
- Live wallet-connect flow was NOT verified here — it needs a real browser
  with MetaMask. Test it on testnet first (see `../deploy-page/README.md`).
