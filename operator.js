/* AGC Wordle — operator page. Vanilla JS, no build step.
 * Owner-only actions: commitRounds / revealRounds (1 tx each).
 * Settle is PERMISSIONLESS in v2: anyone can call settle(day, roundIndex)
 * after the 48h claim window — winners register themselves via claimWin.
 * Sweeping a never-revealed round's rollover is also permissionless
 * (sweepRollover). This page never holds keys or auto-transacts.
 * Commits are computed in-browser with ethers:
 *   commit = keccak256(abi.encodePacked(bytes word, bytes32 salt))
 * — exactly what AGCWordle.sol verifies in reveal(), and exactly what the
 * feedback worker returns from GET /commit. One canonical formula everywhere:
 * salts are 32 raw bytes, written as 0x + 64 hex chars. (For 5-letter words
 * the hash is identical to the old bytes5 formula.)
 */
"use strict";

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
const isAddr = (a) => /^0x[0-9a-fA-F]{40}$/.test((a || "").trim());
const shortAddr = (a) => (a ? a.slice(0, 6) + "…" + a.slice(-4) : "");
const fmtAgc = (wei) => {
  try { return Number(ethers.formatUnits(wei, 18)).toLocaleString("en-US", { maximumFractionDigits: 2 }); }
  catch (e) { return "—"; }
};
const utcDay = () => Math.floor(Date.now() / 86400000);
const ZERO_COMMIT = "0x0000000000000000000000000000000000000000000000000000000000000000";

/* ---------- i18n (VI default) ---------- */
const I18N = {
  en: {
    tagline: "Only the contract owner can commit / reveal. Settle is permissionless — anyone can settle a round after its 48h claim window. Every transaction needs your wallet confirmation.",
    connTitle: "Connect", netLabel: "Network",
    netMain: "BSC Mainnet (56) — real money", netTest: "BSC Testnet (97) — testing",
    dayLabel: "UTC day (default: today)",
    connectWallet: "Connect wallet", notConnected: "Not connected.",
    ownerLabel: "Contract owner", contractLabel: "Contract",
    notOwnerTitle: "This wallet is not the owner.",
    notOwnerText: "This page is read-only for you — commit / reveal buttons are locked. Settle is permissionless, anyone can send it.",
    notDeployedTitle: "Contract not deployed yet.",
    notDeployedText: "No contract address in config.js — fill it after deploy, then reload.",
    stateTitle: "Round state for the day", refresh: "Reload",
    refundTitle: "Rounds past the reveal deadline (refundable)",
    commitTitle: "Morning — Commit 3 words (1 transaction)",
    commitIntro: "Pick 3 words, 4–8 letters each (from your private list file worker/wordlist-private.json — never published) + 3 random salts. The page computes commit = keccak256(bytes word + bytes32 salt) in the browser, then sends one commitRounds transaction for all 3 rounds.",
    saltWarnTitle: "Keep the salts safe.",
    saltWarnText: "The end-of-day reveal needs the exact word + salt. Save all 3 word/salt pairs into the worker secrets (WORDS_JSON / SALTS_JSON) right after committing — lose a salt and that round can never be revealed, and players will refund.",
    computeCommits: "Compute the 3 commits",
    sendCommit: "Send commitRounds (1 transaction)",
    revealTitle: "End of day — Reveal 3 words (1 transaction)",
    revealIntro: "Revealing is only possible after the day ends (UTC). Re-enter the exact word + salt per round — the page recomputes the commit and checks it against the on-chain commit before sending.",
    verifyCommits: "Check commits match the chain",
    sendReveal: "Send revealRounds (1 transaction)",
    settleTitle: "Settle — after the 48h claim window (permissionless)",
    settleIntro: "Pick a day + an already-revealed round. Winners register themselves on-chain (claimWin) within 48h of the reveal — this page shows who registered and their weight. After the 48h window, ANYONE can send settle (no winner list): registered winners split 90% by weight, and a round with no registered winners rolls 90% to the next day automatically.",
    settleRoundLabel: "Round to settle",
    loadGuesses: "Load the round's guesses",
    sendSettle: "Send settle (1 transaction / round, anyone)",
    footer: "AGC Wordle — operator page. No keys held, no auto-transactions. Commit = keccak256(bytes word + bytes32 salt), computed in the browser (ethers). See <a href=\"README.md\">README.md</a> for the full operating routine.",
    pageTitle: "AGC Wordle — Operator page",
  },
  vi: {
    tagline: "Chỉ owner của hợp đồng mới commit / reveal được. Settle thì ai cũng gọi được sau 48h kể từ lúc reveal. Mọi giao dịch đều cần xác nhận trong ví.",
    connTitle: "Kết nối", netLabel: "Mạng",
    netMain: "BSC Mainnet (56) — tiền thật", netTest: "BSC Testnet (97) — thử nghiệm",
    dayLabel: "Ngày UTC (mặc định: hôm nay)",
    connectWallet: "Kết nối ví", notConnected: "Chưa kết nối.",
    ownerLabel: "Owner hợp đồng", contractLabel: "Hợp đồng",
    notOwnerTitle: "Ví này không phải owner.",
    notOwnerText: "Trang này chỉ xem được trạng thái ngày — các nút commit / reveal đã bị khóa. Nút settle thì ai cũng bấm được.",
    notDeployedTitle: "Hợp đồng chưa deploy.",
    notDeployedText: "Chưa có địa chỉ hợp đồng trong config.js — điền địa chỉ sau khi deploy rồi tải lại trang.",
    stateTitle: "Trạng thái các vòng trong ngày", refresh: "Tải lại",
    refundTitle: "Vòng quá hạn chưa reveal (có thể refund)",
    commitTitle: "Buổi sáng — Commit 3 từ (1 giao dịch)",
    commitIntro: "Chọn 3 từ 4–8 chữ cái (trong file wordlist RIÊNG của bạn worker/wordlist-private.json — không public) + 3 salt ngẫu nhiên. Trang tính commit = keccak256(bytes word + bytes32 salt) ngay trong trình duyệt, rồi gửi 1 giao dịch commitRounds cho cả 3 vòng.",
    saltWarnTitle: "Giữ salt cẩn thận.",
    saltWarnText: "Reveal cuối ngày cần đúng word + đúng salt. Lưu cả 3 cặp word/salt vào worker secrets (WORDS_JSON / SALTS_JSON) ngay sau khi commit — mất salt là vòng đó không reveal được, người chơi sẽ refund.",
    computeCommits: "Tính 3 commit",
    sendCommit: "Gửi commitRounds (1 giao dịch)",
    revealTitle: "Cuối ngày — Reveal 3 từ (1 giao dịch)",
    revealIntro: "Chỉ reveal được sau khi hết ngày (giờ UTC). Nhập lại đúng word + salt từng vòng — trang tính lại commit và đối chiếu với commit đã lưu trên chain trước khi gửi.",
    verifyCommits: "Kiểm tra commit khớp chain",
    sendReveal: "Gửi revealRounds (1 giao dịch)",
    settleTitle: "Settle — sau 48h đăng ký thắng (ai cũng gọi được)",
    settleIntro: "Chọn ngày + vòng đã reveal. Người thắng tự đăng ký trên chain (claimWin) trong 48h sau reveal — trang này cho thấy ai đã đăng ký và điểm của họ. Hết 48h, AI CŨNG gửi được settle (không cần danh sách thắng): người đã đăng ký chia 90% theo điểm, vòng không ai đăng ký thì 90% tự rollover sang ngày sau.",
    settleRoundLabel: "Vòng cần settle",
    loadGuesses: "Tải lượt đoán của vòng",
    sendSettle: "Gửi settle (1 giao dịch / vòng, ai cũng gửi được)",
    footer: "AGC Wordle — trang operator. Không giữ key, không tự giao dịch. Commit = keccak256(bytes word + bytes32 salt) tính trong trình duyệt (ethers). Xem <a href=\"README.md\">README.md</a> để biết quy trình vận hành đầy đủ.",
    pageTitle: "AGC Wordle — Trang operator",
  },
  zh: {
    tagline: "只有合约所有者才能 commit / reveal。Settle 无需权限 — 公布后 48 小时，任何人都可以结算轮次。每笔交易都需要在钱包中确认。",
    connTitle: "连接", netLabel: "网络",
    netMain: "BSC 主网 (56) — 真实资金", netTest: "BSC 测试网 (97) — 测试",
    dayLabel: "UTC 日期（默认：今天）",
    connectWallet: "连接钱包", notConnected: "未连接。",
    ownerLabel: "合约所有者", contractLabel: "合约",
    notOwnerTitle: "该钱包不是所有者。",
    notOwnerText: "此页面对你仅为只读 — commit / reveal 按钮已锁定。Settle 无需权限，任何人都可以发送。",
    notDeployedTitle: "合约尚未部署。",
    notDeployedText: "config.js 中还没有合约地址 — 部署后填写，然后重新加载。",
    stateTitle: "当日轮次状态", refresh: "重新加载",
    refundTitle: "已过公布截止时间的轮次（可退款）",
    commitTitle: "早上 — 提交 3 个单词（1 笔交易）",
    commitIntro: "选择 3 个 4–8 个字母的单词（来自你的私人词表文件 worker/wordlist-private.json — 永不公开）+ 3 个随机 salt。页面在浏览器中计算 commit = keccak256（bytes word + bytes32 salt），然后发送一笔 commitRounds 交易，包含全部 3 轮。",
    saltWarnTitle: "请妥善保管 salt。",
    saltWarnText: "当天结束后的 reveal 需要准确的 word + salt。提交后请立即将 3 组 word/salt 保存到 worker secrets（WORDS_JSON / SALTS_JSON）中 — 丢失 salt 将导致该轮永远无法公布，玩家会申请退款。",
    computeCommits: "计算 3 个 commit",
    sendCommit: "发送 commitRounds（1 笔交易）",
    revealTitle: "当天结束 — 公布 3 个单词（1 笔交易）",
    revealIntro: "只有在当天结束后（UTC）才能 reveal。请重新输入每轮准确的 word + salt — 页面会重新计算 commit 并与链上 commit 对照，然后再发送。",
    verifyCommits: "检查 commit 是否与链上一致",
    sendReveal: "发送 revealRounds（1 笔交易）",
    settleTitle: "Settle — 48 小时登记窗口结束后（无需权限）",
    settleIntro: "选择日期 + 已公布的轮次。获胜者需在公布后 48 小时内自行在链上登记（claimWin）— 本页显示谁已登记及其权重。48 小时后，任何人都可以发送 settle（无需获胜者名单）：已登记的获胜者按权重瓜分 90%，无人登记的轮次 90% 自动滚入次日。",
    settleRoundLabel: "需要结算的轮次",
    loadGuesses: "加载该轮的猜测",
    sendSettle: "发送 settle（每轮 1 笔交易，任何人）",
    footer: "AGC Wordle — operator 页面。不持有密钥，不自动交易。Commit = keccak256（bytes word + bytes32 salt），在浏览器中计算（ethers）。完整操作流程见 <a href=\"README.md\">README.md</a>。",
    pageTitle: "AGC Wordle — 运营页面",
  },
};
let currentLang = "vi";
function tr(key) {
  const d = I18N[currentLang] || I18N.vi;
  return d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
}
function applyLang(lang) {
  if (!I18N[lang]) lang = "en";
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = tr("pageTitle");
  const dict = I18N[lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k] != null) el.textContent = dict[k];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const k = el.getAttribute("data-i18n-html");
    if (dict[k] != null) el.innerHTML = dict[k];
  });
  const nextLabel = { vi: "English", en: "中文", zh: "Tiếng Việt" };
  $("lang-toggle").textContent = nextLabel[lang] || "English";
  try { localStorage.setItem("aw-lang", lang); } catch (e) {}
  if (langReady) {
    // Re-render the read-only displays (owner/day state, refund list,
    // length labels, contract line) so the whole page switches language,
    // not just the static labels. The commit/reveal input rows are NOT
    // rebuilt here — rebuilding them would wipe the typed words/salts.
    renderContractLine();
    refreshLenLabels();
    refreshOwnerAndState();
  }
}
// Set to true once the page is fully initialised (`state` exists).
// applyLang re-renders dynamic content only after that point — calling
// refreshOwnerAndState during init would touch `state` before its `const`
// declaration runs (temporal dead zone).
let langReady = false;
(function initLang() {
  let saved = null;
  try { saved = localStorage.getItem("aw-lang"); } catch (e) {}
  applyLang(saved || "vi");
  const order = ["vi", "en", "zh"];
  $("lang-toggle").addEventListener("click", () => applyLang(order[(order.indexOf(currentLang) + 1) % order.length]));
})();
// Keep open tabs in sync: switching language in one tab updates the others.
// (The `storage` event only fires in tabs other than the one that changed it.)
window.addEventListener("storage", (e) => {
  if (e.key === "aw-lang" && e.newValue && I18N[e.newValue] && e.newValue !== currentLang) applyLang(e.newValue);
});

/* ---------- state ---------- */
const CFG = AGC_WORDLE_CONFIG;
const state = {
  chainId: 56,
  provider: null,
  browserProvider: null,
  signer: null,
  address: null,
  owner: null,
  contractAddr: "",
  roundsPerDay: CFG.ROUNDS_PER_DAY_DEFAULT,
  wordlist: [],
};
function readProvider() {
  if (state.provider) return state.provider;
  const urls = state.chainId === 97 ? CFG.BSC_TESTNET_RPC_URLS : CFG.BSC_RPC_URLS;
  state.provider = new ethers.JsonRpcProvider(urls[0]);
  return state.provider;
}
function contractAddressFor(chainId) {
  return chainId === 97 ? CFG.CONTRACT_ADDRESS_TESTNET : CFG.CONTRACT_ADDRESS_MAINNET;
}
function getDay() {
  const v = parseInt($("day-input").value, 10);
  return Number.isFinite(v) && v >= 0 ? v : utcDay();
}
async function getContractRead() {
  if (!state.contractAddr) return null;
  return new ethers.Contract(state.contractAddr, CFG.ABI, readProvider());
}
function isOwner() {
  return !!state.address && !!state.owner &&
    state.address.toLowerCase() === state.owner.toLowerCase();
}

/* ---------- commit math ---------- */
// Contract-exact: keccak256(abi.encodePacked(bytes word, bytes32 salt)).
// This is the ONE canonical formula: the contract, this page, and the
// feedback worker's GET /commit all compute the same hash. Salts are 32 raw
// bytes (0x + 64 hex chars). For 5-letter words the hash is identical to
// the old bytes5 formula.
function commitOnChain(word, saltHex) {
  const wordBytes = ethers.toUtf8Bytes(word); // 4–8 bytes
  return ethers.solidityPackedKeccak256(["bytes", "bytes32"], [wordBytes, saltHex]);
}
function randomSalt() {
  return ethers.hexlify(ethers.randomBytes(32));
}

/* ---------- wordlist ---------- */
// v2: the full wordlist is PRIVATE (worker/wordlist-private.json, never
// published) so the site cannot fetch it. The operator picks words from
// that file and pastes them here; the random button below just suggests
// from a small built-in pool of common words.
function loadWordlist() {
  state.wordlist = ["NODE", "AGENT", "TOKEN", "BLOCK", "CHAIN", "STAKE", "WALLET", "ORACLE", "NETWORK", "CONTRACT"];
}
function pickWord() {
  return state.wordlist[Math.floor(Math.random() * state.wordlist.length)];
}

/* ---------- commit / reveal row builders ---------- */
// Length label under each word input: shows the picked/typed word's length
// (4–8) so the operator always sees what will be committed.
function wordLenText(word) {
  const n = (word || "").length;
  if (!n) return "";
  const ok = n >= 4 && n <= 8;
  return (currentLang === "vi" ? "Độ dài: " + n + " chữ" : "Length: " + n + " letters") +
    (ok ? "" : (currentLang === "vi" ? " — phải 4–8 chữ" : " — must be 4–8 letters"));
}
function refreshLenLabels() {
  for (let i = 0; i < 3; i++) {
    const ce = $("commit-len-" + i);
    if (ce) ce.textContent = wordLenText($("commit-word-" + i).value || "");
    const re = $("reveal-len-" + i);
    if (re) re.textContent = wordLenText($("reveal-word-" + i).value || "");
  }
}
function buildRows() {
  const commitBox = $("commit-rows");
  const revealBox = $("reveal-rows");
  let ch = "", rh = "";
  for (let i = 0; i < 3; i++) {
    ch += '<div class="card"><h3>' + (currentLang === "vi" ? "Vòng " : "Round ") + (i + 1) + '</h3>' +
      '<label for="commit-word-' + i + '">' + (currentLang === "vi" ? "Từ (4–8 chữ cái)" : "Word (4–8 letters)") + "</label>" +
      '<div class="guess-row"><input type="text" id="commit-word-' + i + '" maxlength="8" autocomplete="off" spellcheck="false" placeholder="AGENT">' +
      '<button type="button" class="secondary pick-word" data-round="' + i + '">' + (currentLang === "vi" ? "Chọn ngẫu nhiên" : "Pick random") + "</button></div>" +
      '<p class="small" id="commit-len-' + i + '"></p>' +
      '<label for="commit-salt-' + i + '">' + (currentLang === "vi" ? "Salt (32 byte, hex 0x…)" : "Salt (32 bytes, 0x hex)") + "</label>" +
      '<div class="guess-row"><input type="text" id="commit-salt-' + i + '" autocomplete="off" spellcheck="false" placeholder="0x…">' +
      '<button type="button" class="secondary gen-salt" data-round="' + i + '">' + (currentLang === "vi" ? "Tạo salt ngẫu nhiên" : "Generate random salt") + "</button></div>" +
      '<p class="small mono" id="commit-out-' + i + '"></p></div>';
    rh += '<div class="card"><h3>' + (currentLang === "vi" ? "Vòng " : "Round ") + (i + 1) + '</h3>' +
      '<label for="reveal-word-' + i + '">' + (currentLang === "vi" ? "Từ đã commit (4–8 chữ cái)" : "Committed word (4–8 letters)") + "</label>" +
      '<input type="text" id="reveal-word-' + i + '" maxlength="8" autocomplete="off" spellcheck="false" placeholder="AGENT">' +
      '<p class="small" id="reveal-len-' + i + '"></p>' +
      '<label for="reveal-salt-' + i + '">' + (currentLang === "vi" ? "Salt đã dùng (0x…)" : "Salt used (0x…)") + "</label>" +
      '<input type="text" id="reveal-salt-' + i + '" autocomplete="off" spellcheck="false" placeholder="0x…">' +
      '<p class="small mono" id="reveal-out-' + i + '"></p></div>';
  }
  commitBox.innerHTML = ch;
  revealBox.innerHTML = rh;
  commitBox.querySelectorAll(".pick-word").forEach((b) => b.addEventListener("click", () => {
    $("commit-word-" + b.dataset.round).value = pickWord();
    refreshLenLabels();
  }));
  commitBox.querySelectorAll(".gen-salt").forEach((b) => b.addEventListener("click", () => {
    $("commit-salt-" + b.dataset.round).value = randomSalt();
  }));
  commitBox.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", () => {
    inp.value = inp.id.indexOf("word") >= 0 ? inp.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8) : inp.value.trim();
    refreshLenLabels();
  }));
  revealBox.querySelectorAll("input[id^='reveal-word-']").forEach((inp) => inp.addEventListener("input", () => {
    inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8);
    refreshLenLabels();
  }));
}

/* ---------- wallet ---------- */
const CHAIN_PARAMS = {
  56: { chainId: "0x38", chainName: "BNB Smart Chain", nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 }, rpcUrls: CFG.BSC_RPC_URLS, blockExplorerUrls: ["https://bscscan.com"] },
  97: { chainId: "0x61", chainName: "BNB Smart Chain Testnet", nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 }, rpcUrls: CFG.BSC_TESTNET_RPC_URLS, blockExplorerUrls: ["https://testnet.bscscan.com"] }
};
function setWalletStatus(msg) { $("wallet-status").textContent = msg; }

async function connectWallet() {
  if (!window.ethereum) {
    setWalletStatus(currentLang === "vi" ? "Không thấy ví trong trình duyệt này — mở trang trong trình duyệt của MetaMask." : "No wallet found in this browser — open this page in MetaMask's in-app browser.");
    return;
  }
  const btn = $("wallet-connect");
  btn.disabled = true;
  try {
    state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await state.browserProvider.send("eth_requestAccounts", []);
    if (!accounts || !accounts.length) { setWalletStatus(currentLang === "vi" ? "Ví không trả về tài khoản nào." : "No account returned."); return; }
    state.address = accounts[0];
    const net = await state.browserProvider.getNetwork();
    if (Number(net.chainId) !== state.chainId) {
      try {
        await state.browserProvider.send("wallet_switchEthereumChain", [{ chainId: "0x" + state.chainId.toString(16) }]);
      } catch (err) {
        if (err && err.code === 4902) await state.browserProvider.send("wallet_addEthereumChain", [CHAIN_PARAMS[state.chainId]]);
        else if (err && err.code === 4001) { setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối đổi mạng trong ví." : "Network switch rejected."); return; }
        else throw err;
      }
      // Ethers v6 caches the network in the provider created before the
      // switch; a stale provider throws "network changed" on later sends.
      // Recreate it so the signer below talks to the new chain.
      state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    }
    state.signer = await state.browserProvider.getSigner();
    await refreshOwnerAndState();
  } catch (e) {
    if (e && e.code === 4001) setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối kết nối trong ví." : "Connection rejected in the wallet.");
    else setWalletStatus((currentLang === "vi" ? "Không kết nối được: " : "Could not connect: ") + (e.message || e));
  } finally { btn.disabled = false; }
}
$("wallet-connect").addEventListener("click", connectWallet);
$("net-select").addEventListener("change", async (e) => {
  state.chainId = parseInt(e.target.value, 10);
  state.provider = null;
  state.contractAddr = contractAddressFor(state.chainId);
  $("deploy-note").hidden = !!state.contractAddr;
  renderContractLine();
  // The wallet connection was made on the previous chain: its provider is
  // stale and any send would throw "network changed". Drop it so the user
  // reconnects cleanly on the new chain.
  state.browserProvider = null;
  state.signer = null;
  state.address = null;
  setWalletStatus(currentLang === "vi" ? "Đã đổi mạng — bấm Kết nối lại." : "Network changed — please reconnect.");
  await refreshOwnerAndState();
});
if (window.ethereum && window.ethereum.on) {
  window.ethereum.on("accountsChanged", (accs) => {
    state.address = (accs && accs[0]) || null;
    state.signer = null;
    if (state.address) connectWallet(); else { setWalletStatus(currentLang === "vi" ? "Ví đã ngắt kết nối." : "Wallet disconnected."); refreshOwnerAndState(); }
  });
  window.ethereum.on("chainChanged", () => {
    // Drop the stale connection: the cached provider still points at the
    // old chain and any send would throw "network changed".
    state.browserProvider = null;
    state.signer = null;
    state.address = null;
    setWalletStatus(currentLang === "vi" ? "Mạng đã đổi — bấm Kết nối lại." : "Network changed — please reconnect.");
    refreshOwnerAndState();
  });
}

function renderContractLine() {
  if (!state.contractAddr) { $("contract-addr").textContent = "—"; return; }
  const scan = state.chainId === 97 ? "https://testnet.bscscan.com/address/" : "https://bscscan.com/address/";
  $("contract-addr").innerHTML = '<a class="addr" href="' + scan + esc(state.contractAddr) + '" target="_blank" rel="noopener">' + esc(state.contractAddr) + "</a>";
}

async function refreshOwnerAndState() {
  if (!state.contractAddr) {
    $("owner-addr").textContent = "—";
    $("not-owner-note").hidden = true;
    await refreshDayState();
    await refreshRefundList();
    return;
  }
  try {
    const c = await getContractRead();
    state.owner = await c.owner();
    $("owner-addr").textContent = state.owner;
    try { state.roundsPerDay = Number(await c.roundsPerDay()); } catch (e) {}
    const owner = isOwner();
    $("not-owner-note").hidden = owner || !state.address;
    setWalletStatus(state.address
      ? (currentLang === "vi" ? "Đã kết nối " : "Connected ") + shortAddr(state.address) + (owner ? " · owner ✓" : " · " + (currentLang === "vi" ? "không phải owner (chỉ xem)" : "not owner (read-only)"))
      : $("wallet-status").textContent);
    $("commit-send").disabled = !owner;
    $("reveal-send").disabled = !owner;
    $("settle-send").disabled = !state.address; // settle is permissionless: any connected wallet can send it
  } catch (e) {
    $("owner-addr").textContent = currentLang === "vi" ? "Không đọc được (RPC lỗi)." : "Could not read (RPC error).";
  }
  await refreshDayState();
  await refreshRefundList();
}

/* ---------- day state ---------- */
function stateLabel(r) {
  if (!r) return "—";
  if (r.settled) return currentLang === "vi" ? "Đã settle" : "Settled";
  if (r.revealed) return currentLang === "vi" ? "Đã reveal" : "Revealed";
  if (r.commit !== ZERO_COMMIT) return currentLang === "vi" ? "Đã commit" : "Committed";
  return currentLang === "vi" ? "Chưa commit" : "Not committed";
}

async function refreshDayState() {
  const box = $("day-state");
  const day = getDay();
  if (!state.contractAddr) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Hợp đồng chưa deploy." : "Contract not deployed yet.") + "</p>";
    return;
  }
  box.innerHTML = '<p class="spinner">' + esc(currentLang === "vi" ? "Đang tải…" : "Loading…") + "</p>";
  try {
    const c = await getContractRead();
    let html = "<table><thead><tr><th>" + esc(currentLang === "vi" ? "Vòng" : "Round") + "</th><th>" +
      esc(currentLang === "vi" ? "Trạng thái" : "State") + "</th><th>Pool</th><th>" +
      esc(currentLang === "vi" ? "Đáp án" : "Word") + "</th><th>" +
      esc(currentLang === "vi" ? "Độ dài" : "Length") + "</th><th>" +
      esc(currentLang === "vi" ? "Lượt đoán" : "Guesses") + "</th><th>Commit</th></tr></thead><tbody>";
    for (let i = 0; i < state.roundsPerDay; i++) {
      const raw = await c.getRound(day, i);
      const pool = await c.poolOf(day, i);
      html += "<tr><td>" + (i + 1) + "</td><td>" + esc(stateLabel({ commit: raw[0], revealed: raw[1], settled: raw[7] })) +
        '</td><td>' + esc(fmtAgc(pool)) + ' AGC</td><td>' + (raw[1] ? esc(ethers.toUtf8String(raw[2])) : "—") +
        "</td><td>" + (Number(raw[3]) > 0 ? String(raw[3]) : "—") +
        "</td><td>" + String(raw[8]) + '</td><td class="mono small">' + esc(raw[0] === ZERO_COMMIT ? "—" : raw[0].slice(0, 18) + "…") + "</td></tr>";
    }
    box.innerHTML = html + "</tbody></table>";
  } catch (e) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Không tải được — RPC không trả lời." : "Could not load — the RPC did not answer.") + "</p>";
  }
}
$("state-refresh").addEventListener("click", async () => { await refreshDayState(); await refreshRefundList(); });
$("day-input").addEventListener("change", async () => { await refreshDayState(); await refreshRefundList(); });

async function refreshRefundList() {
  const box = $("refund-list");
  if (!state.contractAddr) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Hợp đồng chưa deploy." : "Contract not deployed yet.") + "</p>";
    return;
  }
  try {
    const c = await getContractRead();
    const now = Math.floor(Date.now() / 1000);
    let html = "";
    for (let d = getDay() - 2; d <= getDay(); d++) {
      for (let i = 0; i < state.roundsPerDay; i++) {
        const raw = await c.getRound(d, i);
        const deadline = (d + 1) * 86400 + 86400;
        if (!raw[1] && raw[0] !== ZERO_COMMIT && now > deadline) {
          html += "<p><b>" + (currentLang === "vi" ? "Ngày " : "Day ") + d + " · " + (currentLang === "vi" ? "Vòng " : "Round ") + (i + 1) +
            "</b> — " + esc(currentLang === "vi" ? "quá hạn reveal, người chơi có thể refund." : "past the reveal deadline; players can refund.") + "</p>";
        }
      }
    }
    box.innerHTML = html || '<p class="empty">' + esc(currentLang === "vi" ? "Không có vòng nào quá hạn chưa reveal." : "No rounds past the reveal deadline.") + "</p>";
  } catch (e) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Không tải được — RPC không trả lời." : "Could not load — the RPC did not answer.") + "</p>";
  }
}

/* ---------- commit flow ---------- */
let pendingCommits = null;
$("commit-compute").addEventListener("click", () => {
  const commits = [];
  let ok = true;
  let html = "";
  for (let i = 0; i < 3; i++) {
    const word = ($("commit-word-" + i).value || "").toUpperCase().trim();
    const salt = ($("commit-salt-" + i).value || "").trim();
    if (!/^[A-Z]{4,8}$/.test(word)) { ok = false; $("commit-out-" + i).textContent = currentLang === "vi" ? "Từ phải 4–8 chữ cái A–Z." : "Word must be 4–8 letters A–Z."; continue; }
    if (!/^0x[0-9a-fA-F]{64}$/.test(salt)) { ok = false; $("commit-out-" + i).textContent = currentLang === "vi" ? "Salt phải là 0x + 64 ký tự hex (32 byte)." : "Salt must be 0x + 64 hex chars (32 bytes)."; continue; }
    const chainCommit = commitOnChain(word, salt);
    commits.push({ word, salt, commit: chainCommit, wordLength: word.length });
    $("commit-out-" + i).innerHTML = "commit: <span class=\"mono\">" + esc(chainCommit) + "</span><br>" +
      '<span class="status-ok">' + esc(currentLang === "vi" ? "Đã tính xong — khớp với chain và worker (cùng 1 công thức)." : "Computed — matches chain and worker (one formula).") + "</span>";
  }
  pendingCommits = ok ? commits : null;
  $("commit-send").disabled = !ok || !isOwner();
  $("commit-preview").innerHTML = ok
    ? "<p>" + esc(currentLang === "vi" ? "Sẵn sàng gửi commitRounds cho ngày " : "Ready to send commitRounds for day ") + getDay() + " — 3 commits (" +
      esc(commits.map((c) => c.word + " · " + c.word.length + (currentLang === "vi" ? " chữ" : " letters")).join(", ")) + ").</p>"
    : "";
  $("commit-status").textContent = ok
    ? (currentLang === "vi" ? "Đã tính xong 3 commit. Kiểm tra lại từ + salt, lưu vào worker secrets, rồi bấm gửi." : "3 commits computed. Double-check the words + salts, save them to the worker secrets, then send.")
    : (currentLang === "vi" ? "Sửa lại các ô báo lỗi rồi tính lại." : "Fix the flagged fields, then recompute.");
});

$("commit-send").addEventListener("click", async () => {
  if (!pendingCommits || !isOwner()) return;
  const day = getDay();
  const btn = $("commit-send");
  btn.disabled = true;
  try {
    const c = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const tx = await c.commitRounds(
      [day, day, day], [0, 1, 2],
      pendingCommits.map((x) => x.commit),
      pendingCommits.map((x) => x.wordLength)
    );
    $("commit-status").textContent = (currentLang === "vi" ? "Đã gửi commitRounds, đang chờ xác nhận: " : "commitRounds sent, waiting: ") + tx.hash;
    const rec = await tx.wait();
    $("commit-status").textContent = rec.status === 1n || rec.status === 1
      ? (currentLang === "vi" ? "Commit xong ✓ — " : "Committed ✓ — ") + tx.hash + (currentLang === "vi" ? ". Lưu ngay 3 cặp word/salt vào worker secrets." : ". Save the 3 word/salt pairs to the worker secrets now.")
      : (currentLang === "vi" ? "Giao dịch thất bại trên chain." : "Transaction failed on-chain.");
    await refreshDayState();
  } catch (e) {
    $("commit-status").textContent = (e && e.code === 4001)
      ? (currentLang === "vi" ? "Bạn đã hủy trong ví — chưa commit gì." : "Cancelled in the wallet — nothing committed.")
      : (currentLang === "vi" ? "Lỗi: " : "Error: ") + (e.message || e).slice(0, 300);
  } finally { btn.disabled = false; }
});

/* ---------- reveal flow ---------- */
let pendingReveals = null;
$("reveal-verify").addEventListener("click", async () => {
  if (!state.contractAddr) {
    $("reveal-status").textContent = currentLang === "vi" ? "Hợp đồng chưa deploy." : "Contract not deployed yet.";
    return;
  }
  const day = getDay();
  const reveals = [];
  let ok = true;
  try {
    const c = await getContractRead();
    for (let i = 0; i < 3; i++) {
      const word = ($("reveal-word-" + i).value || "").toUpperCase().trim();
      const salt = ($("reveal-salt-" + i).value || "").trim();
      if (!/^[A-Z]{4,8}$/.test(word) || !/^0x[0-9a-fA-F]{64}$/.test(salt)) {
        ok = false;
        $("reveal-out-" + i).textContent = currentLang === "vi" ? "Nhập đủ 4–8 chữ cái + salt 0x 64 ký tự hex." : "Enter 4–8 letters + a 0x 64-hex-char salt.";
        continue;
      }
      const computed = commitOnChain(word, salt);
      const raw = await c.getRound(day, i);
      const onchain = raw[0];
      const match = computed.toLowerCase() === onchain.toLowerCase();
      reveals.push({ word, salt, commit: computed, match });
      $("reveal-out-" + i).innerHTML =
        "commit tính lại: <span class=\"mono\">" + esc(computed) + "</span><br>" +
        "commit trên chain: <span class=\"mono\">" + esc(onchain) + "</span><br>" +
        (match
          ? '<span class="status-ok">' + esc(currentLang === "vi" ? "KHỚP — gửi được." : "MATCH — safe to send.") + "</span>"
          : '<span class="status-bad">' + esc(currentLang === "vi" ? "KHÔNG KHỚP — sai word hoặc salt, đừng gửi." : "MISMATCH — wrong word or salt, do not send.") + "</span>") +
        (raw[1] ? "<br>" + esc(currentLang === "vi" ? "Vòng này đã reveal rồi." : "This round is already revealed.") : "");
      if (!match) ok = false;
    }
  } catch (e) {
    $("reveal-status").textContent = (currentLang === "vi" ? "Không đọc được commit trên chain (RPC lỗi): " : "Could not read on-chain commits (RPC error): ") + (e.message || e);
    return;
  }
  pendingReveals = ok ? reveals : null;
  $("reveal-send").disabled = !ok || !isOwner();
  $("reveal-status").textContent = ok
    ? (currentLang === "vi" ? "Cả 3 commit đều khớp chain. Sẵn sàng gửi revealRounds." : "All 3 commits match the chain. Ready to send revealRounds.")
    : (currentLang === "vi" ? "Có commit không khớp — sửa lại word/salt rồi kiểm tra lại. Không gửi khi chưa khớp." : "A commit does not match — fix the word/salt and re-check. Never send before they match.");
});

$("reveal-send").addEventListener("click", async () => {
  if (!pendingReveals || !isOwner()) return;
  const day = getDay();
  const btn = $("reveal-send");
  btn.disabled = true;
  try {
    const c = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const tx = await c.revealRounds(
      [day, day, day], [0, 1, 2],
      pendingReveals.map((x) => ethers.toUtf8Bytes(x.word)),
      pendingReveals.map((x) => x.salt)
    );
    $("reveal-status").textContent = (currentLang === "vi" ? "Đã gửi revealRounds, đang chờ xác nhận: " : "revealRounds sent, waiting: ") + tx.hash;
    const rec = await tx.wait();
    $("reveal-status").textContent = rec.status === 1n || rec.status === 1
      ? (currentLang === "vi" ? "Reveal xong ✓ — " : "Revealed ✓ — ") + tx.hash + (currentLang === "vi" ? ". Giờ settle từng vòng bên dưới." : ". Now settle each round below.")
      : (currentLang === "vi" ? "Giao dịch thất bại trên chain." : "Transaction failed on-chain.");
    await refreshDayState();
    await refreshRefundList();
  } catch (e) {
    $("reveal-status").textContent = (e && e.code === 4001)
      ? (currentLang === "vi" ? "Bạn đã hủy trong ví — chưa reveal gì." : "Cancelled in the wallet — nothing revealed.")
      : (currentLang === "vi" ? "Lỗi: " : "Error: ") + (e.message || e).slice(0, 300);
  } finally { btn.disabled = false; }
});

/* ---------- settle flow ---------- */
const TOPIC_GUESS = ethers.id("GuessMade(address,uint256,uint256,bytes,uint256,address)");
let settleData = null; // {day, roundIndex, word, suggestions: [{player, attempt, guesses}]}

async function scanGuessLogs(day, roundIndex) {
  const provider = readProvider();
  const latest = await provider.getBlockNumber();
  const deployBlock = state.chainId === 97 ? CFG.DEPLOY_BLOCK_TESTNET : CFG.DEPLOY_BLOCK_MAINNET;
  const from = deployBlock > 0 ? deployBlock : Math.max(0, latest - CFG.LOG_SCAN_BACK_BLOCKS);
  const out = [];
  for (let start = from; start <= latest; start += CFG.LOG_CHUNK_BLOCKS) {
    const end = Math.min(latest, start + CFG.LOG_CHUNK_BLOCKS - 1);
    const logs = await provider.getLogs({
      address: state.contractAddr,
      topics: [TOPIC_GUESS],
      fromBlock: start, toBlock: end
    });
    out.push(...logs);
  }
  return out;
}

$("settle-load").addEventListener("click", async () => {
  const box = $("settle-list");
  const day = getDay();
  const roundIndex = parseInt($("settle-round").value, 10);
  if (!state.contractAddr) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Hợp đồng chưa deploy." : "Contract not deployed yet.") + "</p>";
    return;
  }
  box.innerHTML = '<p class="spinner">' + esc(currentLang === "vi" ? "Đang quét GuessMade…" : "Scanning GuessMade…") + "</p>";
  $("settle-status").textContent = "";
  try {
    const c = await getContractRead();
    const raw = await c.getRound(day, roundIndex);
    if (!raw[1]) {
      box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Vòng này chưa reveal — không settle được." : "This round is not revealed yet — cannot settle.") + "</p>";
      return;
    }
    if (raw[7]) {
      box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Vòng này đã settle rồi." : "This round is already settled.") + "</p>";
      return;
    }
    const word = ethers.toUtf8String(raw[2]);
    const logs = await scanGuessLogs(day, roundIndex);
    // Decode GuessMade: player/day/roundIndex indexed; guess bytes, attempt, referrer in data.
    const iface = new ethers.Interface(CFG.ABI);
    const byPlayer = new Map();
    logs.forEach((l) => {
      try {
        const parsed = iface.parseLog(l);
        if (Number(parsed.args.day) !== day || Number(parsed.args.roundIndex) !== roundIndex) return;
        const player = parsed.args.player.toLowerCase();
        if (!byPlayer.has(player)) byPlayer.set(player, []);
        byPlayer.get(player).push({ word: ethers.toUtf8String(parsed.args.guess), attempt: Number(parsed.args.attempt) });
      } catch (e) { /* skip undecodable log */ }
    });
    // Cross-check with getGuesses (source of truth) for players found.
    const suggestions = [];
    for (const [player, guesses] of byPlayer.entries()) {
      guesses.sort((a, b) => a.attempt - b.attempt);
      let onchain = null;
      try { onchain = (await c.getGuesses(day, roundIndex, player)).map((b) => ethers.toUtf8String(b)); } catch (e) { onchain = null; }
      const list = onchain || guesses.map((g) => g.word);
      const firstCorrect = list.findIndex((w) => w === word);
      if (firstCorrect >= 0) suggestions.push({ player, attempt: firstCorrect + 1, guesses: list });
      else if (onchain) { /* played but never correct — keep for display only */ }
    }
    // v2: who actually gets paid is decided by on-chain registration
    // (claimWin within 48h of reveal). Read each suggested winner's
    // recorded weight — 0 means they never registered and get nothing.
    const registered = [];
    for (const sg of suggestions) {
      let w = 0n;
      try { w = await c.weights(day, roundIndex, sg.player); } catch (e) { w = 0n; }
      registered.push({ ...sg, weight: w });
    }
    settleData = { day, roundIndex, word, suggestions, registered, players: [...byPlayer.entries()] };
    let html = "<p>" + esc(currentLang === "vi" ? "Đáp án: " : "Answer: ") + '<span class="word-chip">' + esc(word) + "</span> · " +
      esc(currentLang === "vi" ? "người đã đoán: " : "players: ") + byPlayer.size + " · " +
      esc(currentLang === "vi" ? "gợi ý thắng: " : "suggested winners: ") + suggestions.length + " · " +
      esc(currentLang === "vi" ? "đã đăng ký: " : "registered: ") + registered.filter((r) => r.weight > 0n).length + "</p>";
    if (!byPlayer.size) {
      html += '<p class="empty">' + esc(currentLang === "vi" ? "Không ai đoán vòng này — bấm “Gửi settle”, 90% pool tự rollover sang ngày sau." : "Nobody guessed this round — press “Send settle”, 90% of the pool rolls over automatically.") + "</p>";
    } else {
      html += "<table><thead><tr><th>" + esc(currentLang === "vi" ? "Người chơi" : "Player") + "</th><th>" +
        esc(currentLang === "vi" ? "Các lượt đoán" : "Guesses") + "</th><th>" +
        esc(currentLang === "vi" ? "Lượt đúng sớm nhất" : "Earliest correct") + "</th><th>" +
        esc(currentLang === "vi" ? "Đã đăng ký (điểm)" : "Registered (weight)") + "</th></tr></thead><tbody>";
      for (const [player, guesses] of byPlayer.entries()) {
        const s = suggestions.find((x) => x.player === player);
        const reg = registered.find((x) => x.player === player);
        const list = s ? s.guesses : guesses.map((g) => g.word);
        html += '<tr><td class="mono">' + esc(shortAddr(player)) + "</td><td>" + esc(list.join(", ")) + "</td><td>" +
          (s ? String(s.attempt) : "—") + "</td><td>" + (reg && reg.weight > 0n ? String(reg.weight) : (currentLang === "vi" ? "chưa — không được chia" : "no — gets nothing")) + "</td></tr>";
      }
      html += "</tbody></table>";
      html += '<p class="small muted">' + esc(currentLang === "vi" ? "Chỉ những người đã đăng ký (claimWin trong 48h sau reveal) mới được chia 90% pool theo điểm. Ai đoán đúng mà không đăng ký thì không được gì — settle vẫn chạy bình thường." : "Only players who registered (claimWin within 48h of the reveal) split 90% of the pool by weight. A correct guesser who never registered gets nothing — settle still completes.") + "</p>";
    }
    box.innerHTML = html;
    $("settle-send").disabled = !state.address; // permissionless settle
    $("settle-status").textContent = currentLang === "vi"
      ? "Đã tải xong. Hết 48h đăng ký thì bấm gửi settle (ai cũng gửi được)."
      : "Loaded. After the 48h claim window, press send settle (anyone can send it).";
  } catch (e) {
    box.innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Không tải được — RPC không trả lời. Thử lại." : "Could not load — the RPC did not answer. Retry.") + "</p>";
    $("settle-status").textContent = "Error: " + (e.message || e);
  }
});

$("settle-send").addEventListener("click", async () => {
  if (!settleData || !state.address) return;
  const btn = $("settle-send");
  btn.disabled = true;
  try {
    const c = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    // v2: permissionless settle(day, roundIndex) — no winner list. Only
    // players who registered via claimWin within 48h of the reveal are paid.
    const tx = await c.settle(settleData.day, settleData.roundIndex);
    $("settle-status").textContent = (currentLang === "vi" ? "Đã gửi settle, đang chờ: " : "Settle sent, waiting: ") + tx.hash;
    const rec = await tx.wait();
    $("settle-status").textContent = rec.status === 1n || rec.status === 1
      ? (currentLang === "vi" ? "Settle xong ✓ — " : "Settled ✓ — ") + tx.hash
      : (currentLang === "vi" ? "Giao dịch thất bại trên chain." : "Transaction failed on-chain.");
    settleData = null;
    $("settle-list").innerHTML = '<p class="empty">' + esc(currentLang === "vi" ? "Đã settle xong — tải lại để xem vòng khác." : "Settled — reload to view another round.") + "</p>";
    await refreshDayState();
  } catch (e) {
    $("settle-status").textContent = (e && e.code === 4001)
      ? (currentLang === "vi" ? "Bạn đã hủy trong ví — chưa settle gì." : "Cancelled in the wallet — nothing settled.")
      : (currentLang === "vi" ? "Lỗi: " : "Error: ") + (e.message || e).slice(0, 300);
  } finally { btn.disabled = false; }
});

/* ---------- init ---------- */
(async function init() {
  $("day-input").value = String(utcDay());
  state.contractAddr = contractAddressFor(state.chainId);
  $("deploy-note").hidden = !!state.contractAddr;
  renderContractLine();
  buildRows();
  langReady = true;
  await loadWordlist();
  await refreshOwnerAndState();
})();
