/* AGC Wordle — configuration.
 *
 * Fill in after deploy (see README.md):
 *   CONTRACT_ADDRESS_TESTNET / CONTRACT_ADDRESS_MAINNET — deployed AGCWordle
 *   WORKER_BASE_URL — Cloudflare feedback worker URL, e.g.
 *     https://agc-wordle-feedback.<subdomain>.workers.dev (no trailing slash)
 *   DEPLOY_BLOCK_TESTNET / DEPLOY_BLOCK_MAINNET — block the contract was
 *     deployed in (narrows the leaderboard log scan; 0 = scan recent blocks)
 *
 * Everything else is already final: AGC + Agent ID registry are the verified
 * BSC mainnet addresses (also hardcoded as constants in AGCWordle.sol).
 * The contract has NO constructor arguments — do not add any here.
 */
"use strict";

const AGC_WORDLE_CONFIG = {
  // AGCWordle contract — TESTNET deployed 2026-12-04 08:19 +07 by 0x2a95…1F43e
  // (tx 0x189df2c95cee551de0fc744221958a30347a6b874ba54413d26ecfdf18b7f549,
  // block 146423150, gas 2,236,426 @ 1 gwei = 0.002236426 tBNB; bytecode
  // verified exact match vs contracts/build/AGCWordle.json).
  CONTRACT_ADDRESS_TESTNET: "0x2a7Aeb7f99fE33C2c2Fe08A40cB61DF1F41ee1e1",
  // AGCWordle contract — MAINNET deployed 2026-12-05 ~08:21 +07 by 0x2a95…1F43e
  // (tx 0xd2182dd67d44787e5a9611188158bb18178a33e8ab259113a3506d5b471586d7,
  // block 137482049, gas 2,236,426; SAME address as testnet — same deployer +
  // same nonce, like Web3 Radar; runtime code 9,889 bytes exact match).
  CONTRACT_ADDRESS_MAINNET: "0x2a7Aeb7f99fE33C2c2Fe08A40cB61DF1F41ee1e1",

  // AGC token (BSC) — verified on-chain: "Agentic Coin" / AGC / 18 decimals.
  AGC_TOKEN: "0x63dea5aCdbE1F27c968907D08610A5f0A0284bA6",
  // SPACE ID Agent ID registry (ERC-721, non-transferable) — verified.
  AGENT_ID_REGISTRY: "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F",

  // Feedback worker — deployed 2026-12-04 ~15:33 +07 on the user's Cloudflare
  // account (script agc-wordle-feedback, subdomain agc-wordle).
  // /health -> {"ok":true}; /commit round 0 matches the on-chain commit exactly.
  WORKER_BASE_URL: "https://agc-wordle-feedback.agc-wordle.workers.dev",

  // Public BSC RPCs (keyless). First working one wins.
  BSC_RPC_URLS: [
    "https://bsc-dataseed2.bnbchain.org",
    "https://bsc-dataseed1.bnbchain.org"
  ],
  BSC_TESTNET_RPC_URLS: [
    "https://data-seed-prebsc-1-s1.binance.org:8545",
    "https://data-seed-prebsc-2-s1.binance.org:8545"
  ],

  // Chains: 56 = BSC mainnet, 97 = BSC Testnet.
  CHAIN_MAINNET: 56,
  CHAIN_TESTNET: 97,

  // Game constants (must match AGCWordle.sol; read from the contract too
  // when available — these are only the fallback before a contract exists).
  GUESS_COST_AGC: "10000", // 10,000 AGC per guess (18 decimals on-chain)
  REFERRAL_REWARD_AGC: "500",
  MAX_GUESSES_PER_ROUND: 6,
  ROUNDS_PER_DAY_DEFAULT: 3,
  REFERRAL_POINTS: 100, // points are ranking-only, never money

  // Leaderboard log scan: chunk size (public RPCs reject big scans).
  LOG_CHUNK_BLOCKS: 1000,
  // Deploy block per chain — set after deploy to bound the scan.
  // 0 = no bound (scan back LOG_SCAN_BACK_BLOCKS from latest).
  DEPLOY_BLOCK_TESTNET: 146423150,
  DEPLOY_BLOCK_MAINNET: 137482049,
  LOG_SCAN_BACK_BLOCKS: 200000,

  // Full AGCWordle ABI — copied verbatim from
  // contracts/AGCWordle.abi.json (78 entries). Do not edit by hand.
  ABI: [
    {
      "inputs": [],
      "stateMutability": "nonpayable",
      "type": "constructor"
    },
    {
      "inputs": [],
      "name": "AlreadyClaimed",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "AlreadyRefunded",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "player",
          "type": "address"
        }
      ],
      "name": "AlreadyRegistered",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "ClaimWindowClosed",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "ClaimWindowNotEnded",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "CommitMismatch",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "InvalidAttempt",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "InvalidRoundIndex",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "winner",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "attempt",
          "type": "uint256"
        }
      ],
      "name": "InvalidWinner",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "InvalidWord",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "LengthMismatch",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NoGuesses",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NoRollover",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotAgentIdHolder",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotOwner",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotWinner",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "ReentrantCall",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RefundTooEarly",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RevealTooEarly",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundAlreadyCommitted",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundAlreadyRevealed",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundAlreadySettled",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundNotCommitted",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundNotRevealed",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "RoundNotSettled",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "SweepTooEarly",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "TooManyGuesses",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "TransferFailed",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "Claimed",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "bytes",
          "name": "guess",
          "type": "bytes"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "attempt",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "address",
          "name": "referrer",
          "type": "address"
        }
      ],
      "name": "GuessMade",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "referrer",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "invitee",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "ReferralRewarded",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "Refunded",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        }
      ],
      "name": "RolloverSwept",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "bytes32",
          "name": "commit",
          "type": "bytes32"
        }
      ],
      "name": "RoundCommitted",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "bytes",
          "name": "word",
          "type": "bytes"
        }
      ],
      "name": "RoundRevealed",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "winnersShare",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "burnAmount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "opsAmount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "rolloverAmount",
          "type": "uint256"
        }
      ],
      "name": "RoundSettled",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "roundsPerDay",
          "type": "uint256"
        }
      ],
      "name": "RoundsPerDayUpdated",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "player",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "attempt",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "weight",
          "type": "uint256"
        }
      ],
      "name": "WinRegistered",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "AGC_TOKEN",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "AGENT_ID_REGISTRY",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "BURN_ADDRESS",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "CLAIM_WINDOW",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "DAY_SECONDS",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "GUESS_COST",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "MAX_GUESSES_PER_ROUND",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "REFERRAL_REWARD",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "REFUND_DELAY",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "claim",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "attempt",
          "type": "uint256"
        }
      ],
      "name": "claimWin",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "claimable",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "claimed",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "internalType": "bytes32",
          "name": "commit",
          "type": "bytes32"
        },
        {
          "internalType": "uint256",
          "name": "wordLength",
          "type": "uint256"
        }
      ],
      "name": "commitRound",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256[]",
          "name": "dayList",
          "type": "uint256[]"
        },
        {
          "internalType": "uint256[]",
          "name": "roundIndices",
          "type": "uint256[]"
        },
        {
          "internalType": "bytes32[]",
          "name": "commits",
          "type": "bytes32[]"
        },
        {
          "internalType": "uint256[]",
          "name": "wordLengths",
          "type": "uint256[]"
        }
      ],
      "name": "commitRounds",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "currentDay",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "player",
          "type": "address"
        }
      ],
      "name": "getGuesses",
      "outputs": [
        {
          "internalType": "bytes[]",
          "name": "",
          "type": "bytes[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "getRevealedAt",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "getRound",
      "outputs": [
        {
          "internalType": "bytes32",
          "name": "commit",
          "type": "bytes32"
        },
        {
          "internalType": "bool",
          "name": "revealed",
          "type": "bool"
        },
        {
          "internalType": "bytes",
          "name": "word",
          "type": "bytes"
        },
        {
          "internalType": "uint256",
          "name": "wordLength",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "pool",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "rolloverIn",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "totalWeights",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "settled",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "guessCount",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "internalType": "bytes",
          "name": "word",
          "type": "bytes"
        },
        {
          "internalType": "address",
          "name": "referrer",
          "type": "address"
        }
      ],
      "name": "guess",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "guessesUsed",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "hasBeenReferred",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "hasGuessedEver",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "owner",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "poolOf",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "referralCount",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "referralPaidThisRound",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "referredBy",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "refund",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "refunded",
      "outputs": [
        {
          "internalType": "bool",
          "name": "",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "refundedGuesses",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "registeredWinners",
      "outputs": [
        {
          "internalType": "address[]",
          "name": "",
          "type": "address[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        },
        {
          "internalType": "bytes",
          "name": "word",
          "type": "bytes"
        },
        {
          "internalType": "bytes32",
          "name": "salt",
          "type": "bytes32"
        }
      ],
      "name": "reveal",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256[]",
          "name": "dayList",
          "type": "uint256[]"
        },
        {
          "internalType": "uint256[]",
          "name": "roundIndices",
          "type": "uint256[]"
        },
        {
          "internalType": "bytes[]",
          "name": "words",
          "type": "bytes[]"
        },
        {
          "internalType": "bytes32[]",
          "name": "salts",
          "type": "bytes32[]"
        }
      ],
      "name": "revealRounds",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "roundsPerDay",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "n",
          "type": "uint256"
        }
      ],
      "name": "setRoundsPerDay",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "settle",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "day",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "roundIndex",
          "type": "uint256"
        }
      ],
      "name": "sweepRollover",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        },
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "weights",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }

  ]
};

// Minimal ERC-20 (only what the game needs: balance, allowance, approve).
const AGC_ERC20_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)"
];

// Minimal ERC-721 (only the Agent ID gate).
const AGENT_ID_ABI = [
  "function balanceOf(address owner) view returns (uint256)"
];
