/* AGC Wordle — game site. Vanilla JS, no build step.
 * Reads: BSC public RPC (read-only) + feedback worker (colours only).
 * Writes: only on explicit user clicks — approve AGC, guess, claim, refund.
 * The wallet always asks the user to confirm every transaction.
 * If the worker is down, guessing still works: the guess is stored locally
 * and the page says feedback comes after the end-of-day reveal.
 */
"use strict";

/* ---------- helpers ---------- */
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
const ZERO = "0x0000000000000000000000000000000000000000";

async function fetchJson(url, opts, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs || 15000);
  try {
    const res = await fetch(url, Object.assign({ signal: ctrl.signal }, opts || {}));
    const json = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, json };
  } catch (e) {
    return { ok: false, status: 0, json: null, error: String(e && e.message || e) };
  } finally { clearTimeout(t); }
}

/* ---------- language (VI default; toggle cycles VI -> EN -> ZH) ---------- */
const I18N = {
  en: {
    tagline: "Guess the word — 4 to 8 letters. 3 rounds a day. Winners split the AGC pool.",
    tabPlay: "Play", tabBoard: "Leaderboard", tabRules: "Rules", tabClaim: "Claim",
    playTitle: "Play — today (UTC)",
    dayLabel: "UTC day:", nextDayLabel: "Next rounds in:",
    netLabel: "Network",
    netMain: "BSC Mainnet (56) — real money", netTest: "BSC Testnet (97) — testing",
    connectWallet: "Connect wallet",
    notConnected: "Not connected — you can still view pools and rules.",
    notDeployedTitle: "Contract not deployed yet.",
    notDeployedText: "No contract address in config.js yet — guessing is not possible. Pools, rules and the leaderboard become available after deploy.",
    noAgentIdTitle: "Binance Agent ID (.ai) required.",
    noAgentIdText: "This wallet holds no Agent ID, so it cannot guess. Agent ID is the SPACE ID .ai NFT on BSC — get one at agent-id.space.id, then come back.",
    copyInvite: "Copy my invite link",
    myAgc: "My AGC balance", myRefs: "People I invited (guessed)",
    refresh: "Reload",
    boardTitle: "Leaderboard — referral points",
    boardIntro: "100 points for each invited friend who made their first guess (the inviter also gets 500 AGC). Points are ranking-only — not money, not redeemable.",
    pastTitle: "Rounds with revealed answers",
    rulesTitle: "Rules",
    operatorNoPlay: "Operator wallets (which hold the answers) do not play this game.",
    rule1: "<b>3 rounds a day</b> (UTC; day = days since 1970-01-01). Each round has one secret word, 4–8 letters long — the grid shows that round's length.",
    rule2: "<b>Only Binance Agent ID (.ai) holders</b> can guess.",
    rule3: "<b>10,000 AGC per guess</b> — max 6 guesses per round, per wallet. Approve AGC to the contract first (check the exact amount in your wallet before confirming).",
    rule4: "<b>Instant feedback after each guess:</b> green = right letter, right place; yellow = letter in the word, wrong place; grey = letter not in the word.",
    rule5: "<b>Pool split:</b> winners share 90% of the round pool, weighted by attempt (correct on attempt 1 = 6 points, attempt 2 = 5 … attempt 6 = 1). 5% is burned, the remaining 5% goes to operations (minus referral rewards already paid).",
    rule6: "<b>No winner:</b> the 90% winners' share rolls into the same round tomorrow (rollover).",
    rule7: "<b>Referrals:</b> when your invitee makes their first-ever guess, you get 500 AGC + 100 leaderboard points. Only the first guess of each person, once.",
    rule8: "<b>Anti-cheat:</b> the secret word is committed (hashed) before play and revealed after the day ends. If a round is still unrevealed 24h after its day ends, guessers can refund a pro-rata share of the remaining pool (up to 10,000 AGC per guess — referral rewards already paid out reduce the pool).",
    rule9: "<b>Claim:</b> after a round is revealed, winners have 48 hours to register their win in the “Claim” tab (one gas transaction, with their earliest correct attempt). After the 48h window anyone can settle the round; registered winners then press Claim. A winner who never registers gets nothing.",
    rule10: "<b>Leaderboard points are not money</b> — ranking only, not convertible to AGC or BNB.",
    feeTitle: "Fees to know",
    fee1: "Each guess: 10,000 AGC + BNB gas (first guess ~190k gas, later guesses ~85k gas — local measurements, see contracts/GAS-REPORT.md).",
    fee2: "Approve AGC: one BNB gas transaction, only when your allowance is too low.",
    fee3: "Register win / claim / refund: one BNB gas transaction each, per round.",
    riskNote: "Not financial advice. AGC put into a pool only comes back by winning the round or by refund when a round misses its reveal deadline.",
    claimTitle: "Claim / Refund",
    claimIntro: "Connect a wallet to see what you can claim: register wins from revealed rounds, winnings from settled rounds, or refunds from rounds past their reveal deadline.",
    hintLabel: "Hint",
    topicDefi: "DeFi", topicTrading: "Trading", topicBlockchain: "Blockchain", topicAi: "AI & Agents",
    topicWallet: "Wallet & Account", topicSecurity: "Security", topicMarket: "Market", topicGeneral: "General Web3",
    roundTitle: "Round {n}",
    stateSettled: "Settled", stateRevealed: "Revealed", stateLive: "Live (committed)", stateNotOpen: "Not open (no commit)",
    gridNotCommitted: "Round not committed yet — word length unknown (4–8 letters). The grid appears once the operator commits a word.",
    metaPool: "Pool: ", metaWordLength: "Word length: ", metaLetters: "letters", metaUnknown: "unknown",
    metaGuesses: "Guesses: ", metaYourGuesses: "Your guesses: ", answerLabel: "Answer: ",
    whyConnect: "Connect a wallet to guess.", whyNoContract: "Contract not deployed yet.",
    whyNoAgentId: "This wallet holds no Agent ID.", whyRpc: "Could not read this round (RPC error).",
    whyNotOpen: "Round not open — the operator has not committed a word yet.",
    whyRevealed: "Day over, answer revealed.", whyUsedUp: "You used all 6 guesses in this round.",
    guessBtn: "Guess — 10,000 AGC",
    hintSep: ": ",
    roundsLoading: "Loading today's rounds…",
    pageTitle: "AGC Wordle — Guess a 4–8 letter word, win AGC",
    loadingShort: "Loading…", checkingRounds: "Checking recent rounds…",
    scanningReferrals: "Scanning ReferralRewarded events on BSC (1,000-block chunks)…",
    boardNotLoaded: "Not loaded yet — click “Reload”.",
    pastNotLoaded: "Not loaded yet.",
    noContractData: "Contract not deployed yet — no data.",
    noReferrals: "No referrals recorded yet.",
    scanDone0: "Scan finished, 0 events.",
    thReferrer: "Referrer", thInvites: "Invites", thPoints: "Points",
    pointsNote: "Points are ranking-only, not money.",
    scannedEvents: "Scanned {n} events.",
    boardLoadError: "Could not load the leaderboard — the RPC did not answer. Press “Reload” to retry.",
    errorPrefix: "Error: ",
    pastLineHead: "Day {d} · Round {n}",
    pastLetters: "letters", pastGuessesLabel: "guesses: ",
    noRoundsRevealed: "No rounds revealed yet.",
    loadError: "Could not load — the RPC did not answer.",
    notConnectedShort: "Not connected.",
    noContractShort: "Contract not deployed yet.",
    claimWinTitle: "Win — Day {d} · Round {n}",
    claimableLabel: "Claimable: ", claimBtn: "Claim ",
    refundTitle: "Refund — Day {d} · Round {n}",
    refundDesc: "Round missed its reveal deadline. Pro-rata refund: ",
    refundUnit: "guesses", refundBtn: "Refund ",
    noClaims: "Nothing to claim in the last 3 days.",
    claimSent: "Claim sent, waiting: ", claimedOk: "Claimed ✓ — ",
    claimFailed: "Claim failed on-chain.",
    registerWinTitle: "Register win — Day {d} · Round {n}",
    registerWinDesc: "You guessed the word on attempt {a} (weight {w}). Register within 48h after the reveal — after that, unregistered winners get nothing.",
    registerBtn: "Register win",
    registerSent: "Register sent, waiting: ",
    registeredOk: "Win registered ✓ — ",
    registerFailed: "Register failed on-chain.",
    registeredNote: "Win registered ✓ — weight {w}. Wait for settlement, then claim.",
    registerClosedNote: "Claim window closed — you did not register, so no winnings for this round.",
    cancelledWallet: "Cancelled in the wallet.",
    refundSent: "Refund sent, waiting: ", refundedOk: "Refunded ✓ — ",
    refundFailed: "Refund failed on-chain.",
    ethersLoadError: "Could not load ethers from the CDN — check your connection and reload.",
    pillPerGuess: "10,000 AGC / GUESS", pillPerRound: "6 GUESSES / ROUND",
    contractLabel: "AGCWordle contract: ", contractNotDeployed: "AGCWordle contract: not deployed yet (see README.md).",
    footer: "AGC Wordle — static site, no backend. Data from BSC public RPC + the feedback worker. No keys held, no auto-transactions — every transaction needs your confirmation in the wallet. The secret word is committed first and revealed after the day ends. See <a href=\"README.md\">README.md</a> for config and deploy status.",
  },
  vi: {
    tagline: "Đoán từ 4–8 chữ cái. 3 vòng mỗi ngày. Thắng chia pool AGC.",
    tabPlay: "Chơi", tabBoard: "Bảng xếp hạng", tabRules: "Luật chơi", tabClaim: "Nhận thưởng",
    playTitle: "Chơi — hôm nay (giờ UTC)",
    dayLabel: "Ngày UTC:", nextDayLabel: "Vòng mới sau:",
    netLabel: "Mạng",
    netMain: "BSC Mainnet (56) — tiền thật", netTest: "BSC Testnet (97) — thử nghiệm",
    connectWallet: "Kết nối ví",
    notConnected: "Chưa kết nối — vẫn xem được pool và luật chơi.",
    notDeployedTitle: "Hợp đồng chưa deploy.",
    notDeployedText: "Địa chỉ hợp đồng chưa có trong config.js — chưa đoán được. Pool, luật chơi và bảng xếp hạng vẫn xem được sau khi deploy.",
    noAgentIdTitle: "Cần Binance Agent ID (.ai).",
    noAgentIdText: "Ví này chưa có Agent ID nên không đoán được. Agent ID là NFT .ai của SPACE ID trên BSC — lấy ở agent-id.space.id rồi quay lại.",
    copyInvite: "Sao chép link mời của tôi",
    myAgc: "Số dư AGC của tôi", myRefs: "Người tôi đã mời (đã đoán)",
    refresh: "Tải lại",
    boardTitle: "Bảng xếp hạng — điểm mời bạn bè",
    boardIntro: "100 điểm cho mỗi người bạn mời mà đã đoán lượt đầu tiên (có trả 500 AGC cho người mời). Điểm chỉ để xếp hạng — không phải tiền, không đổi ra tiền được.",
    pastTitle: "Các vòng đã công bố đáp án",
    rulesTitle: "Luật chơi",
    operatorNoPlay: "Ví của operator (người giữ đáp án) không chơi game này.",
    rule1: "<b>3 vòng mỗi ngày</b> (giờ UTC, ngày = số ngày từ 1970-01-01). Mỗi vòng có 1 từ bí mật dài 4–8 chữ cái — lưới hiển thị đúng độ dài của vòng đó.",
    rule2: "<b>Chỉ người có Binance Agent ID (.ai)</b> mới đoán được.",
    rule3: "<b>10.000 AGC mỗi lượt đoán</b> — tối đa 6 lượt mỗi vòng, mỗi ví. Phải approve AGC cho hợp đồng trước (xem đúng số tiền trong ví trước khi bấm).",
    rule4: "<b>Trả lời ngay sau mỗi lượt:</b> xanh = đúng chữ đúng vị trí, vàng = có chữ đó nhưng sai vị trí, xám = không có chữ đó.",
    rule5: "<b>Chia pool:</b> người thắng chia 90% pool của vòng, theo số lượt đoán (đoán đúng lượt 1 được 6 điểm, lượt 2 được 5 điểm … lượt 6 được 1 điểm). 5% bị đốt, 5% còn lại cho vận hành (đã trừ thưởng mời bạn bè).",
    rule6: "<b>Không ai thắng:</b> 90% phần thắng chuyển sang cùng vòng đó ngày hôm sau (rollover).",
    rule7: "<b>Mời bạn bè:</b> người bạn mời đoán lượt đầu tiên, bạn nhận 500 AGC + 100 điểm xếp hạng. Chỉ tính lượt đầu tiên của mỗi người, một lần duy nhất.",
    rule8: "<b>Chống gian lận:</b> từ bí mật được commit (hash) trước khi chơi, công bố sau khi hết ngày. Nếu sau 24h từ lúc hết ngày mà chưa công bố đáp án, người đã đoán được hoàn lại theo tỷ lệ phần pool còn lại (tối đa 10.000 AGC mỗi lượt — thưởng mời bạn bè đã trả sẽ trừ vào pool).",
    rule9: "<b>Nhận thưởng:</b> sau khi vòng công bố đáp án, người thắng có 48 giờ để đăng ký thắng trong tab “Nhận thưởng” (1 giao dịch gas, ghi lại lượt đoán đúng sớm nhất của bạn). Hết 48 giờ, ai cũng có thể settle vòng đó; người đã đăng ký mới bấm Claim được. Ai không đăng ký thì không được nhận gì.",
    rule10: "<b>Điểm xếp hạng không phải tiền</b> — chỉ để xếp hạng, không đổi ra AGC hay BNB được.",
    feeTitle: "Phí cần biết",
    fee1: "Mỗi lượt đoán: 10.000 AGC + phí gas BNB (lượt đầu ~190k gas, các lượt sau ~85k gas — số đo ở local, xem contracts/GAS-REPORT.md).",
    fee2: "Approve AGC: 1 giao dịch gas BNB, chỉ làm khi allowance chưa đủ.",
    fee3: "Đăng ký thắng / claim / refund: mỗi cái 1 giao dịch gas BNB, mỗi vòng.",
    riskNote: "Không phải lời khuyên tài chính. AGC đã bỏ vào pool thì chỉ lấy lại bằng cách thắng vòng hoặc refund khi vòng không được công bố đáp án đúng hạn.",
    claimTitle: "Nhận thưởng / Hoàn tiền",
    claimIntro: "Kết nối ví để xem các khoản có thể nhận: đăng ký thắng ở các vòng đã công bố đáp án, tiền thắng ở các vòng đã settle, hoặc hoàn tiền ở các vòng quá hạn chưa công bố đáp án.",
    hintLabel: "Gợi ý",
    topicDefi: "DeFi", topicTrading: "Giao dịch", topicBlockchain: "Blockchain", topicAi: "AI & Agent",
    topicWallet: "Ví & Tài khoản", topicSecurity: "Bảo mật", topicMarket: "Thị trường", topicGeneral: "Web3 chung",
    roundTitle: "Vòng {n}",
    stateSettled: "Đã settle", stateRevealed: "Đã công bố đáp án", stateLive: "Đang chơi (đã commit)", stateNotOpen: "Chưa mở (chưa commit)",
    gridNotCommitted: "Vòng chưa commit — độ dài từ chưa biết (4–8 chữ cái). Lưới sẽ hiện sau khi operator commit từ.",
    metaPool: "Pool: ", metaWordLength: "Độ dài từ: ", metaLetters: "chữ", metaUnknown: "chưa biết",
    metaGuesses: "Tổng lượt đoán: ", metaYourGuesses: "Bạn đã đoán: ", answerLabel: "Đáp án: ",
    whyConnect: "Kết nối ví để đoán.", whyNoContract: "Hợp đồng chưa deploy.",
    whyNoAgentId: "Ví này không có Agent ID.", whyRpc: "Không đọc được vòng này (RPC lỗi).",
    whyNotOpen: "Vòng chưa mở — operator chưa commit từ.",
    whyRevealed: "Đã hết ngày, đáp án đã công bố.", whyUsedUp: "Bạn đã dùng hết 6 lượt ở vòng này.",
    guessBtn: "Đoán — 10.000 AGC",
    hintSep: ": ",
    roundsLoading: "Đang tải các vòng hôm nay…",
    pageTitle: "AGC Wordle — Đoán từ 4–8 chữ cái, thắng AGC",
    loadingShort: "Đang tải…", checkingRounds: "Đang kiểm tra các vòng gần đây…",
    scanningReferrals: "Đang quét sự kiện ReferralRewarded trên BSC (từng đoạn 1.000 block)…",
    boardNotLoaded: "Chưa tải — bấm “Tải lại”.",
    pastNotLoaded: "Chưa tải.",
    noContractData: "Hợp đồng chưa deploy — chưa có dữ liệu.",
    noReferrals: "Chưa có lượt mời nào được ghi nhận.",
    scanDone0: "Đã quét xong, 0 sự kiện.",
    thReferrer: "Người mời", thInvites: "Số người đã mời", thPoints: "Điểm",
    pointsNote: "Điểm chỉ để xếp hạng, không phải tiền.",
    scannedEvents: "Đã quét {n} sự kiện.",
    boardLoadError: "Không tải được bảng xếp hạng — RPC không trả lời. Bấm “Tải lại” để thử lại.",
    errorPrefix: "Lỗi: ",
    pastLineHead: "Ngày {d} · Vòng {n}",
    pastLetters: "chữ", pastGuessesLabel: "lượt đoán: ",
    noRoundsRevealed: "Chưa có vòng nào được công bố.",
    loadError: "Không tải được — RPC không trả lời.",
    notConnectedShort: "Chưa kết nối ví.",
    noContractShort: "Hợp đồng chưa deploy.",
    claimWinTitle: "Thắng — Ngày {d} · Vòng {n}",
    claimableLabel: "Được nhận: ", claimBtn: "Claim ",
    refundTitle: "Hoàn tiền — Ngày {d} · Vòng {n}",
    refundDesc: "Vòng này quá hạn chưa công bố đáp án. Hoàn lại theo tỷ lệ: ",
    refundUnit: "lượt", refundBtn: "Refund ",
    noClaims: "Không có khoản nào để nhận trong 3 ngày gần đây.",
    claimSent: "Đã gửi claim, đang chờ: ", claimedOk: "Đã nhận xong ✓ — ",
    claimFailed: "Claim thất bại trên chain.",
    registerWinTitle: "Đăng ký thắng — Ngày {d} · Vòng {n}",
    registerWinDesc: "Bạn đoán đúng từ ở lượt {a} (điểm {w}). Đăng ký trong 48h sau khi công bố đáp án — quá hạn mà chưa đăng ký thì không được nhận gì.",
    registerBtn: "Đăng ký thắng",
    registerSent: "Đã gửi đăng ký, đang chờ: ",
    registeredOk: "Đã đăng ký thắng ✓ — ",
    registerFailed: "Đăng ký thất bại trên chain.",
    registeredNote: "Đã đăng ký thắng ✓ — điểm {w}. Chờ settle xong rồi claim.",
    registerClosedNote: "Đã hết 48h đăng ký — bạn không đăng ký nên vòng này không được nhận gì.",
    cancelledWallet: "Bạn đã hủy trong ví.",
    refundSent: "Đã gửi refund, đang chờ: ", refundedOk: "Đã hoàn tiền xong ✓ — ",
    refundFailed: "Refund thất bại trên chain.",
    ethersLoadError: "Không tải được thư viện ethers từ CDN — kiểm tra mạng rồi tải lại trang.",
    pillPerGuess: "10.000 AGC / LƯỢT ĐOÁN", pillPerRound: "6 LƯỢT / VÒNG",
    contractLabel: "Hợp đồng AGCWordle: ", contractNotDeployed: "Hợp đồng AGCWordle: chưa deploy (xem README.md).",
    footer: "AGC Wordle — trang tĩnh, không backend. Dữ liệu đọc từ BSC public RPC + worker feedback. Không giữ key, không tự giao dịch — mọi giao dịch đều cần bạn xác nhận trong ví. Từ bí mật được commit trước, công bố sau khi hết ngày. Xem <a href=\"README.md\">README.md</a> để biết cấu hình và trạng thái deploy.",
  },
  zh: {
    tagline: "猜 4–8 个字母的单词。每天 3 轮。获胜者瓜分 AGC 奖池。",
    tabPlay: "游玩", tabBoard: "排行榜", tabRules: "规则", tabClaim: "领取奖励",
    playTitle: "游玩 — 今天（UTC）",
    dayLabel: "UTC 日期：", nextDayLabel: "下一轮开始于：",
    netLabel: "网络",
    netMain: "BSC 主网 (56) — 真实资金", netTest: "BSC 测试网 (97) — 测试",
    connectWallet: "连接钱包",
    notConnected: "未连接 — 仍可查看奖池和规则。",
    notDeployedTitle: "合约尚未部署。",
    notDeployedText: "config.js 中还没有合约地址 — 无法猜测。部署后可查看奖池、规则和排行榜。",
    noAgentIdTitle: "需要币安 Agent ID（.ai）。",
    noAgentIdText: "该钱包没有 Agent ID，无法猜测。Agent ID 是 BSC 上 SPACE ID 的 .ai NFT — 请前往 agent-id.space.id 获取，然后回来。",
    copyInvite: "复制我的邀请链接",
    myAgc: "我的 AGC 余额", myRefs: "我邀请的人（已猜测）",
    refresh: "重新加载",
    boardTitle: "排行榜 — 邀请积分",
    boardIntro: "每邀请一位完成首次猜测的好友得 100 分（邀请人还可获得 500 AGC）。积分仅用于排名 — 不是钱，不能兑换。",
    pastTitle: "已公布答案的轮次",
    rulesTitle: "规则",
    operatorNoPlay: "运营方钱包（持有答案者）不参与本游戏。",
    rule1: "<b>每天 3 轮</b>（UTC 时间，日期 = 自 1970-01-01 以来的天数）。每轮有一个 4–8 个字母的秘密单词 — 网格会显示该轮的长度。",
    rule2: "<b>仅限币安 Agent ID（.ai）持有者</b>参与猜测。",
    rule3: "<b>每次猜测 10,000 AGC</b> — 每轮每个钱包最多 6 次。需先授权 AGC 给合约（确认前请在钱包中核对确切金额）。",
    rule4: "<b>每次猜测后即时反馈：</b>绿色 = 字母和位置都对；黄色 = 字母在单词中但位置不对；灰色 = 单词中没有该字母。",
    rule5: "<b>奖池分配：</b>获胜者按猜中次数瓜分该轮奖池的 90%（第 1 次猜中得 6 分，第 2 次 5 分……第 6 次 1 分）。5% 被销毁，剩余 5% 用于运营（已扣除邀请奖励）。",
    rule6: "<b>无人获胜：</b>90% 获胜者份额将滚入次日同一轮。",
    rule7: "<b>邀请：</b>当你邀请的好友完成首次猜测，你可获得 500 AGC + 100 排行榜积分。每人仅限首次猜测一次。",
    rule8: "<b>防作弊：</b>秘密单词在开始前已提交哈希（commit），当天结束后才公布。若某轮在当天结束后 24 小时内仍未公布答案，已猜测者可按剩余奖池比例退款（每次猜测最多 10,000 AGC — 已支付的邀请奖励会减少奖池）。",
    rule9: "<b>领取奖励：</b>轮次公布答案后，获胜者有 48 小时在“领取奖励”标签页中登记获胜（一次 gas 交易，记录你最早猜中的次数）。48 小时后任何人都可以结算该轮；已登记的获胜者再点击 Claim。未登记的获胜者将一无所获。",
    rule10: "<b>排行榜积分不是钱</b> — 仅用于排名，不能兑换 AGC 或 BNB。",
    feeTitle: "需要了解的费用",
    fee1: "每次猜测：10,000 AGC + BNB gas（首次猜测约 190k gas，之后约 85k gas — 本地实测数据，见 contracts/GAS-REPORT.md）。",
    fee2: "授权 AGC：一次 BNB gas 交易，仅在授权额度不足时需要。",
    fee3: "登记获胜 / 领取 / 退款：每项每轮一次 BNB gas 交易。",
    riskNote: "不是财务建议。投入奖池的 AGC 只有获胜或在轮次错过公布截止时间后退款才能拿回。",
    claimTitle: "领取奖励 / 退款",
    claimIntro: "连接钱包以查看可领取的奖励：登记已公布轮次的获胜、已结算轮次的奖金，或已过公布截止时间的轮次的退款。",
    hintLabel: "提示",
    topicDefi: "DeFi", topicTrading: "交易", topicBlockchain: "区块链", topicAi: "AI 与智能体",
    topicWallet: "钱包与账户", topicSecurity: "安全", topicMarket: "市场", topicGeneral: "Web3 通用",
    roundTitle: "第 {n} 轮",
    stateSettled: "已结算", stateRevealed: "已公布答案", stateLive: "进行中（已提交）", stateNotOpen: "未开始（未提交）",
    gridNotCommitted: "本轮尚未提交 — 单词长度未知（4–8 个字母）。运营方提交单词后将显示网格。",
    metaPool: "奖池：", metaWordLength: "单词长度：", metaLetters: "个字母", metaUnknown: "未知",
    metaGuesses: "总猜测：", metaYourGuesses: "你已猜：", answerLabel: "答案：",
    whyConnect: "请连接钱包进行猜测。", whyNoContract: "合约尚未部署。",
    whyNoAgentId: "该钱包没有 Agent ID。", whyRpc: "无法读取本轮（RPC 错误）。",
    whyNotOpen: "本轮未开始 — 运营方尚未提交单词。",
    whyRevealed: "当天已结束，答案已公布。", whyUsedUp: "你已用完本轮的 6 次机会。",
    guessBtn: "猜测 — 10,000 AGC",
    hintSep: "：",
    roundsLoading: "正在加载今日轮次…",
    pageTitle: "AGC Wordle — 猜 4–8 个字母的单词，赢取 AGC",
    loadingShort: "加载中…", checkingRounds: "正在检查最近轮次…",
    scanningReferrals: "正在扫描 BSC 上的 ReferralRewarded 事件（每段 1,000 个区块）…",
    boardNotLoaded: "尚未加载 — 点击“重新加载”。",
    pastNotLoaded: "尚未加载。",
    noContractData: "合约尚未部署 — 暂无数据。",
    noReferrals: "暂无邀请记录。",
    scanDone0: "扫描完成，0 个事件。",
    thReferrer: "邀请人", thInvites: "邀请人数", thPoints: "积分",
    pointsNote: "积分仅用于排名，不是钱。",
    scannedEvents: "已扫描 {n} 个事件。",
    boardLoadError: "无法加载排行榜 — RPC 未响应。请点击“重新加载”重试。",
    errorPrefix: "错误：",
    pastLineHead: "第 {d} 天 · 第 {n} 轮",
    pastLetters: "个字母", pastGuessesLabel: "猜测：",
    noRoundsRevealed: "暂无已公布的轮次。",
    loadError: "无法加载 — RPC 未响应。",
    notConnectedShort: "未连接钱包。",
    noContractShort: "合约尚未部署。",
    claimWinTitle: "获胜 — 第 {d} 天 · 第 {n} 轮",
    claimableLabel: "可领取：", claimBtn: "领取 ",
    refundTitle: "退款 — 第 {d} 天 · 第 {n} 轮",
    refundDesc: "本轮已过公布截止时间。按比例退款：",
    refundUnit: "次", refundBtn: "退款 ",
    noClaims: "最近 3 天内没有可领取的奖励。",
    claimSent: "领取已发送，等待确认：", claimedOk: "领取完成 ✓ — ",
    claimFailed: "链上领取失败。",
    registerWinTitle: "登记获胜 — 第 {d} 天 · 第 {n} 轮",
    registerWinDesc: "你在第 {a} 次猜中了单词（权重 {w}）。请在公布答案后 48 小时内登记 — 过期未登记的获胜者将一无所获。",
    registerBtn: "登记获胜",
    registerSent: "登记已发送，等待确认：",
    registeredOk: "获胜登记完成 ✓ — ",
    registerFailed: "链上登记失败。",
    registeredNote: "获胜已登记 ✓ — 权重 {w}。等待结算后领取。",
    registerClosedNote: "登记窗口已关闭 — 你未登记，因此本轮无法获得奖励。",
    cancelledWallet: "已在钱包中取消。",
    refundSent: "退款已发送，等待确认：", refundedOk: "退款完成 ✓ — ",
    refundFailed: "链上退款失败。",
    ethersLoadError: "无法从 CDN 加载 ethers 库 — 请检查网络后重新加载页面。",
    pillPerGuess: "10,000 AGC / 次猜测", pillPerRound: "每轮 6 次",
    contractLabel: "AGCWordle 合约：", contractNotDeployed: "AGCWordle 合约：尚未部署（见 README.md）。",
    footer: "AGC Wordle — 静态网站，无后端。数据来自 BSC 公共 RPC + 反馈 worker。不持有密钥，不自动交易 — 每笔交易都需要在钱包中确认。秘密单词先提交哈希，当天结束后公布。配置和部署状态见 <a href=\"README.md\">README.md</a>。",
  },
};

let currentLang = "vi";
function tr(key) {
  const d = I18N[currentLang] || I18N.vi;
  return d[key] != null ? d[key] : (I18N.en[key] != null ? I18N.en[key] : key);
}
// Shorten a raw RPC/ethers error for display: the full message can be a huge
// one-line JSON dump (request payload included). Keep the first 200 chars —
// that still holds the code and reason (e.g. -32005 rate limit) without
// flooding the page with the payload.
function shortErr(e) {
  const m = String((e && e.message) || e || "");
  const first = m.split("\n")[0];
  return first.length > 200 ? first.slice(0, 200) + "…" : first;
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
  const toggle = $("lang-toggle");
  const nextLabel = { vi: "English", en: "中文", zh: "Tiếng Việt" };
  if (toggle) toggle.textContent = nextLabel[lang] || "English";
  try { localStorage.setItem("aw-lang", lang); } catch (e) {}
  if (langReady) {
    // Re-render everything the page builds dynamically (round cards,
    // contract line, wallet status) so the WHOLE page switches language,
    // not just the static labels. The cards re-render instantly from the
    // last fetched data, then refreshRounds() re-fetches fresh on-chain
    // data in the background — so the language never lags ~10s behind
    // the toggle.
    renderContractLine();
    rerenderRoundsFromCache();
    refreshRounds();
    if (state.address) refreshWalletInfo();
  }
}
// Set to true once the page is fully initialised (`state` exists).
// applyLang re-renders dynamic content only after that point — calling
// refreshRounds during init would touch `state` before its `const`
// declaration runs (temporal dead zone).
let langReady = false;
function initLang() {
  let saved = null;
  try { saved = localStorage.getItem("aw-lang"); } catch (e) {}
  applyLang(saved || "vi");
  const order = ["vi", "en", "zh"];
  $("lang-toggle").addEventListener("click", () => applyLang(order[(order.indexOf(currentLang) + 1) % order.length]));
}
initLang();
// Keep open tabs in sync: switching language in one tab updates the others.
// (The `storage` event only fires in tabs other than the one that changed it.)
window.addEventListener("storage", (e) => {
  if (e.key === "aw-lang" && e.newValue && I18N[e.newValue] && e.newValue !== currentLang) applyLang(e.newValue);
});

/* ---------- tabs ---------- */
document.querySelectorAll("nav.tabs button").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("nav.tabs button").forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    document.querySelectorAll("section.tab").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    $("tab-" + btn.dataset.tab).classList.add("active");
    if (btn.dataset.tab === "board") { loadBoard(); loadPastRounds(); }
    if (btn.dataset.tab === "claim") loadClaimList();
  });
});

/* ---------- state ---------- */
const CFG = AGC_WORDLE_CONFIG;
const state = {
  chainId: 56,
  provider: null,        // read-only JsonRpcProvider (works without wallet)
  signer: null,          // BrowserProvider signer (after connect)
  browserProvider: null,
  address: null,
  isAgentIdHolder: null,
  contract: null,        // read-only Contract
  contractAddr: "",
  roundsPerDay: CFG.ROUNDS_PER_DAY_DEFAULT,
  day: utcDay(),
  referrer: ZERO,
  localGuesses: {},      // {day: {roundIndex: [{word, colors|null, tx}]}}
  roundWordLength: {},  // {roundIndex: N} — N from getRound (0/unknown = not committed yet)
  lastRounds: [],      // last fetched per-round data, for instant re-render on language switch
  agcBalance: null,
  referralCount: null,
};
try { state.localGuesses = JSON.parse(localStorage.getItem("aw-local-guesses") || "{}"); } catch (e) { state.localGuesses = {}; }
function saveLocalGuesses() {
  try { localStorage.setItem("aw-local-guesses", JSON.stringify(state.localGuesses)); } catch (e) {}
}

function contractAddressFor(chainId) {
  return chainId === 97 ? CFG.CONTRACT_ADDRESS_TESTNET : CFG.CONTRACT_ADDRESS_MAINNET;
}
function rpcUrlsFor(chainId) {
  return chainId === 97 ? CFG.BSC_TESTNET_RPC_URLS : CFG.BSC_RPC_URLS;
}
function readProvider() {
  if (state.provider) return state.provider;
  const urls = rpcUrlsFor(state.chainId);
  state.provider = new ethers.JsonRpcProvider(urls[0]);
  return state.provider;
}

/* ---------- referrer (?ref=) ---------- */
(function initReferrer() {
  const p = new URLSearchParams(location.search);
  const ref = (p.get("ref") || "").trim();
  if (isAddr(ref)) state.referrer = ref;
})();

/* ---------- countdown ---------- */
function tickCountdown() {
  const now = Date.now();
  const nextUtc = (state.day + 1) * 86400000;
  let ms = Math.max(0, nextUtc - now);
  const h = Math.floor(ms / 3600000); ms -= h * 3600000;
  const m = Math.floor(ms / 60000); ms -= m * 60000;
  const s = Math.floor(ms / 1000);
  const el = $("countdown");
  if (el) el.textContent = String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  $("today-day").textContent = String(state.day);
}
setInterval(tickCountdown, 1000);

/* ---------- network ---------- */
const CHAIN_PARAMS = {
  56: {
    chainId: "0x38",
    chainName: "BNB Smart Chain",
    nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
    rpcUrls: CFG.BSC_RPC_URLS,
    blockExplorerUrls: ["https://bscscan.com"]
  },
  97: {
    chainId: "0x61",
    chainName: "BNB Smart Chain Testnet",
    nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
    rpcUrls: CFG.BSC_TESTNET_RPC_URLS,
    blockExplorerUrls: ["https://testnet.bscscan.com"]
  }
};

async function switchNetwork(chainId) {
  state.chainId = chainId;
  state.provider = null; // re-create read provider on the new chain
  state.contract = null;
  state.contractAddr = contractAddressFor(chainId);
  $("deploy-note").hidden = !!state.contractAddr;
  renderContractLine();
  await refreshRounds();
  if (state.address) await refreshWalletInfo();
}

$("net-select").addEventListener("change", async (e) => {
  const chainId = parseInt(e.target.value, 10);
  // If a wallet is connected, ask it to switch too.
  if (state.browserProvider) {
    try {
      await state.browserProvider.send("wallet_switchEthereumChain", [{ chainId: "0x" + chainId.toString(16) }]);
    } catch (err) {
      if (err && err.code === 4902) {
        try { await state.browserProvider.send("wallet_addEthereumChain", [CHAIN_PARAMS[chainId]]); }
        catch (e2) { $("wallet-status").textContent = currentLang === "vi"
          ? "Không thêm được mạng vào ví: " + (e2.message || e2) : "Could not add the network: " + (e2.message || e2); return; }
      } else if (err && err.code === 4001) {
        $("wallet-status").textContent = currentLang === "vi" ? "Bạn đã từ chối đổi mạng trong ví." : "Network switch rejected in the wallet.";
        e.target.value = String(state.chainId); return;
      } else {
        $("wallet-status").textContent = currentLang === "vi" ? "Không đổi được mạng: " + (err.message || err) : "Could not switch network: " + (err.message || err);
        e.target.value = String(state.chainId); return;
      }
    }
  }
  // The signer was created on the previous chain: drop it, or the next
  // send throws "network changed". The user reconnects on the new chain.
  state.browserProvider = null;
  state.signer = null;
  state.address = null;
  state.isAgentIdHolder = null;
  await switchNetwork(chainId);
  setWalletStatus(currentLang === "vi" ? "Đã đổi mạng — bấm Kết nối lại." : "Network changed — please reconnect.");
});

function renderContractLine() {
  const el = $("contract-line");
  if (!state.contractAddr) {
    el.textContent = tr("contractNotDeployed");
    return;
  }
  const scan = state.chainId === 97 ? "https://testnet.bscscan.com/address/" : "https://bscscan.com/address/";
  el.innerHTML = tr("contractLabel") +
    '<a class="addr" href="' + scan + esc(state.contractAddr) + '" target="_blank" rel="noopener">' + esc(state.contractAddr) + "</a>";
}

/* ---------- wallet ---------- */
function setWalletStatus(msg) { $("wallet-status").textContent = msg; }

async function connectWallet() {
  if (typeof ethers === "undefined") {
    setWalletStatus(tr("ethersLoadError"));
    return;
  }
  if (!window.ethereum) {
    setWalletStatus(currentLang === "vi"
      ? "Không thấy ví trong trình duyệt này. Nếu Agent ID của bạn ở MetaMask, mở trang này trong trình duyệt của MetaMask (điện thoại) hoặc cài MetaMask (máy tính)."
      : "No wallet found in this browser. If your Agent ID is in MetaMask, open this page in MetaMask's in-app browser (phone) or install MetaMask (desktop).");
    return;
  }
  const btn = $("wallet-connect");
  btn.disabled = true;
  try {
    state.browserProvider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await state.browserProvider.send("eth_requestAccounts", []);
    if (!accounts || !accounts.length) { setWalletStatus(currentLang === "vi" ? "Ví không trả về tài khoản nào." : "No account returned by the wallet."); return; }
    state.address = accounts[0];
    const net = await state.browserProvider.getNetwork();
    const walletChain = Number(net.chainId);
    if (walletChain !== state.chainId) {
      // Offer the switch; the user confirms it in the wallet.
      try {
        await state.browserProvider.send("wallet_switchEthereumChain", [{ chainId: "0x" + state.chainId.toString(16) }]);
      } catch (err) {
        if (err && err.code === 4902) {
          await state.browserProvider.send("wallet_addEthereumChain", [CHAIN_PARAMS[state.chainId]]);
        } else if (err && err.code === 4001) {
          setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối đổi mạng trong ví — kết nối dừng ở đây." : "Network switch rejected — connection stopped here.");
          return;
        } else { throw err; }
      }
      // Ethers v6 caches the network in the provider created before the
      // switch; a stale provider throws "network changed" on later sends.
      // Recreate it so the signer below talks to the new chain.
      state.browserProvider = new ethers.BrowserProvider(window.ethereum);
      const net2 = await state.browserProvider.getNetwork();
      if (Number(net2.chainId) !== state.chainId) {
        setWalletStatus(currentLang === "vi" ? "Ví vẫn chưa ở đúng mạng. Hãy đổi mạng trong ví rồi bấm Kết nối lại." : "Wallet is still on the wrong network. Switch it in the wallet, then reconnect.");
        return;
      }
    }
    state.signer = await state.browserProvider.getSigner();
    await refreshWalletInfo();
  } catch (e) {
    if (e && e.code === 4001) setWalletStatus(currentLang === "vi" ? "Bạn đã từ chối kết nối trong ví — không có gì thay đổi." : "Connection rejected in the wallet — nothing changed.");
    else setWalletStatus((currentLang === "vi" ? "Không kết nối được: " : "Could not connect: ") + (e && e.message ? e.message : e));
  } finally { btn.disabled = false; }
}

async function refreshWalletInfo() {
  const addr = state.address;
  if (!addr) return;
  try {
    const provider = readProvider();
    const registry = new ethers.Contract(CFG.AGENT_ID_REGISTRY, AGENT_ID_ABI, provider);
    const bal = await registry.balanceOf(addr);
    state.isAgentIdHolder = bal > 0n;
    $("agentid-note").hidden = state.isAgentIdHolder;
    const agc = new ethers.Contract(CFG.AGC_TOKEN, AGC_ERC20_ABI, provider);
    state.agcBalance = await agc.balanceOf(addr);
    $("my-agc").textContent = fmtAgc(state.agcBalance) + " AGC";
    if (state.contractAddr) {
      const c = new ethers.Contract(state.contractAddr, CFG.ABI, provider);
      state.referralCount = await c.referralCount(addr);
      $("my-refs").textContent = String(state.referralCount);
    } else {
      $("my-refs").textContent = "—";
    }
    setWalletStatus((currentLang === "vi" ? "Đã kết nối " : "Connected ") + shortAddr(addr) +
      (state.isAgentIdHolder ? " · Agent ID ✓" : " · " + (currentLang === "vi" ? "không có Agent ID" : "no Agent ID")));
    // Referrer: ignore ?ref= when it is the player's own address.
    if (state.referrer && state.referrer.toLowerCase() === addr.toLowerCase()) state.referrer = ZERO;
    if (state.referrer !== ZERO) {
      const note = $("ref-note");
      note.hidden = false;
      note.innerHTML = "<strong>" + (currentLang === "vi" ? "Link mời: " : "Invite link: ") + "</strong>" +
        esc(currentLang === "vi"
          ? "Lượt đoán đầu tiên của bạn sẽ trả 500 AGC cho người mời " + shortAddr(state.referrer) + "."
          : "Your first-ever guess will pay 500 AGC to inviter " + shortAddr(state.referrer) + ".");
    }
    await refreshRounds();
  } catch (e) {
    setWalletStatus((currentLang === "vi" ? "Đã kết nối " : "Connected ") + shortAddr(addr) +
      " — " + (currentLang === "vi" ? "không đọc được Agent ID / số dư AGC (RPC lỗi): " : "could not read Agent ID / AGC balance (RPC error): ") + shortErr(e));
  }
}

$("wallet-connect").addEventListener("click", connectWallet);
if (window.ethereum && window.ethereum.on) {
  window.ethereum.on("accountsChanged", (accs) => {
    state.address = (accs && accs[0]) || null;
    state.signer = null; state.isAgentIdHolder = null;
    if (state.address) connectWallet();
    else { setWalletStatus(currentLang === "vi" ? "Ví đã ngắt kết nối." : "Wallet disconnected."); refreshRounds(); }
  });
  window.ethereum.on("chainChanged", () => {
    state.browserProvider = null;
    state.signer = null; state.isAgentIdHolder = null;
    setWalletStatus(currentLang === "vi" ? "Mạng đã đổi — bấm Kết nối lại." : "Network changed — please reconnect.");
  });
}

/* ---------- invite link ---------- */
$("invite-copy").addEventListener("click", async () => {
  const base = location.origin + location.pathname;
  const me = state.address;
  const link = me ? base + "?ref=" + me : base;
  const done = () => { $("invite-status").textContent = currentLang === "vi" ? "Đã sao chép." : "Copied."; };
  try { await navigator.clipboard.writeText(link); done(); }
  catch (e) {
    // Fallback for in-app browsers without clipboard permission.
    const ta = document.createElement("textarea");
    ta.value = link; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); }
    catch (e2) { $("invite-status").textContent = link; }
    document.body.removeChild(ta);
  }
  if (!me) $("invite-status").textContent = (currentLang === "vi" ? "Chưa kết nối ví — đây là link chung, chưa có địa chỉ của bạn: " : "Not connected — generic link without your address: ") + link;
});

/* ---------- rounds ---------- */
function roundStateLabel(r) {
  if (!r) return "—";
  if (r.settled) return tr("stateSettled");
  if (r.revealed) return tr("stateRevealed");
  if (r.commit !== "0x0000000000000000000000000000000000000000000000000000000000000000")
    return tr("stateLive");
  return tr("stateNotOpen");
}

function tileClass(color) {
  return color === "green" ? "green" : color === "yellow" ? "yellow" : color === "grey" ? "grey" : "";
}

function renderGrid(roundIndex, guesses, wordLength) {
  // guesses: [{word, colors|null}] in attempt order; up to 6 rows.
  // wordLength comes from getRound. Before a round is committed the length
  // is genuinely unknown (getRound returns 0) — show a placeholder, never
  // a guessed 5-column grid.
  if (!wordLength || wordLength < 4 || wordLength > 8) {
    return '<div class="wordle-placeholder"><p>' + esc(tr("gridNotCommitted")) + "</p></div>";
  }
  let html = '<div class="wordle-grid" style="--cols:' + wordLength + '">';
  for (let row = 0; row < 6; row++) {
    const g = guesses[row];
    html += '<div class="wordle-row">';
    for (let col = 0; col < wordLength; col++) {
      const letter = g ? (g.word[col] || "") : "";
      const color = g && g.colors ? g.colors[col] : null;
      const cls = g ? (color ? tileClass(color) : "pending") : "";
      const filled = letter ? " filled" : "";
      html += '<div class="wordle-tile' + filled + (cls ? " " + cls : "") + '">' + esc(letter) + "</div>";
    }
    html += "</div>";
  }
  html += "</div>";
  return html;
}

async function getContractRead() {
  if (!state.contractAddr) return null;
  if (!state.contract) state.contract = new ethers.Contract(state.contractAddr, CFG.ABI, readProvider());
  return state.contract;
}

async function loadMyGuessesFor(day, roundIndex) {
  const out = [];
  // 1. On-chain guesses (source of truth) when connected.
  if (state.address && state.contractAddr) {
    try {
      const c = await getContractRead();
      const gs = await c.getGuesses(day, roundIndex, state.address);
      gs.forEach((b) => {
        let word = "";
        try { word = ethers.toUtf8String(b); } catch (e) { word = ""; }
        out.push({ word, colors: null, onchain: true });
      });
    } catch (e) { /* RPC failed — fall through to local copy */ }
  }
  // 2. Local copy (fills colours; also the only copy when the worker was down).
  const local = (((state.localGuesses[day] || {})[roundIndex]) || []);
  local.forEach((lg, i) => {
    if (out[i]) out[i].colors = lg.colors || out[i].colors;
    else out.push({ word: lg.word, colors: lg.colors || null, onchain: false });
  });
  return out;
}

// Build one round card's HTML from already-fetched data `d`. Pure render:
// it reads the CURRENT language, so the same data re-renders in any
// language with no RPC round-trip.
function renderRoundCard(i, d) {
  const { r, guesses, hintTopic, wordLength, used, canPlay, poolText, rollText } = d;
  const wordHtml = r && r.revealed
    ? '<p>' + tr("answerLabel") + '<span class="word-chip">' + esc(ethers.toUtf8String(r.word)) + "</span></p>" : "";
  const hintHtml = hintTopic
    ? '<p class="meta">' + esc(tr("hintLabel")) + esc(tr("hintSep")) + "<b>" + esc(tr("topic" + hintTopic.charAt(0).toUpperCase() + hintTopic.slice(1))) + "</b></p>"
    : "";
  const whyNot = !state.address ? tr("whyConnect")
    : !state.contractAddr ? tr("whyNoContract")
    : state.isAgentIdHolder === false ? tr("whyNoAgentId")
    : !r ? tr("whyRpc")
    : r.commit === "0x0000000000000000000000000000000000000000000000000000000000000000" ? tr("whyNotOpen")
    : r.revealed ? tr("whyRevealed")
    : used >= CFG.MAX_GUESSES_PER_ROUND ? tr("whyUsedUp")
    : "";
  return '<div class="panel"><div class="round-head"><h3>' + esc(tr("roundTitle").replace("{n}", String(i + 1))) + '</h3>' +
    '<span class="round-state">' + esc(roundStateLabel(r)) + '</span></div>' +
    '<p class="meta">' + tr("metaPool") + "<b>" + esc(poolText) + "</b>" + esc(rollText) +
    " · " + tr("metaWordLength") + (wordLength ? wordLength + " " + tr("metaLetters") : tr("metaUnknown")) +
    " · " + tr("metaGuesses") + (r ? String(r.guessCount) : "—") +
    " · " + tr("metaYourGuesses") + used + "/6</p>" +
    hintHtml +
    wordHtml +
    renderGrid(i, guesses, wordLength) +
    '<div class="guess-row">' +
    '<input type="text" id="guess-input-' + i + '" maxlength="' + (wordLength || 8) + '" data-len="' + (wordLength || 0) + '" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + (wordLength ? "?".repeat(wordLength) : "????") + '" style="max-width:' + (wordLength ? Math.max(180, wordLength * 30) : 200) + 'px" ' + (canPlay ? "" : "disabled") + '>' +
    '<button type="button" class="guess-btn" data-round="' + i + '" ' + (canPlay ? "" : "disabled") + '>' +
    tr("guessBtn") + "</button></div>" +
    (canPlay ? "" : '<p class="small muted">' + esc(whyNot) + "</p>") +
    '<p class="small" id="guess-status-' + i + '" role="status"></p></div>';
}

// Put the cards into the page and wire their buttons/inputs.
function paintRounds(html) {
  const box = $("rounds");
  box.innerHTML = html;
  box.querySelectorAll(".guess-btn").forEach((b) => b.addEventListener("click", () => submitGuess(parseInt(b.dataset.round, 10))));
  box.querySelectorAll("input[id^='guess-input-']").forEach((inp) => {
    inp.addEventListener("input", () => {
      const n = parseInt(inp.dataset.len, 10) || 8;
      inp.value = inp.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, n);
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const ri = parseInt(inp.id.replace("guess-input-", ""), 10);
        submitGuess(ri);
      }
    });
  });
  tickCountdown();
}

// Re-render the round cards synchronously from the last fetched data, in the
// CURRENT language. Returns false when nothing was fetched yet.
function rerenderRoundsFromCache() {
  if (!state.lastRounds || !state.lastRounds.length) return false;
  let html = "";
  for (let i = 0; i < state.lastRounds.length; i++) html += renderRoundCard(i, state.lastRounds[i]);
  paintRounds(html);
  return true;
}

async function refreshRounds() {
  const day = state.day;
  const c = await getContractRead();
  let roundsPerDay = CFG.ROUNDS_PER_DAY_DEFAULT;
  if (c) {
    try { roundsPerDay = Number(await c.roundsPerDay()); } catch (e) { /* keep default */ }
  }
  state.roundsPerDay = roundsPerDay;
  let html = "";
  for (let i = 0; i < roundsPerDay; i++) {
    let r = null;
    if (c) {
      try {
        const raw = await c.getRound(day, i);
        const pool = await c.poolOf(day, i);
        // getRound: 0 commit, 1 revealed, 2 word, 3 wordLength, 4 pool,
        // 5 rolloverIn, 6 totalWeights, 7 settled, 8 guessCount.
        r = {
          commit: raw[0], revealed: raw[1], word: raw[2],
          wordLength: Number(raw[3]), pool: raw[4], rolloverIn: raw[5],
          totalWeights: raw[6], settled: raw[7], guessCount: raw[8], poolTotal: pool
        };
      } catch (e) { r = null; }
    }
    const guesses = await loadMyGuessesFor(day, i);
    const hintTopic = await fetchHint(day, i);
    const used = guesses.length;
    // Length fallback when the round could not be read (RPC error): a stored
    // guess's own length; 0 = still unknown (placeholder grid).
    const wordLength = r && r.wordLength ? r.wordLength
      : (guesses.length && guesses[0].word ? guesses[0].word.length : 0);
    if (r) state.roundWordLength[i] = r.wordLength;
    else if (wordLength) state.roundWordLength[i] = wordLength;
    const canPlay = !!state.address && state.isAgentIdHolder && !!state.contractAddr &&
      r && r.commit !== "0x0000000000000000000000000000000000000000000000000000000000000000" &&
      !r.revealed && used < CFG.MAX_GUESSES_PER_ROUND;
    const poolText = r ? fmtAgc(r.poolTotal) + " AGC" : "—";
    const rollText = r && r.rolloverIn > 0n ? " (rollover " + fmtAgc(r.rolloverIn) + " AGC)" : "";
    const d = { r, guesses, hintTopic, wordLength, used, canPlay, poolText, rollText };
    state.lastRounds[i] = d;
    html += renderRoundCard(i, d);
  }
  paintRounds(html);
}

function setGuessStatus(roundIndex, msg, isError) {
  const el = $("guess-status-" + roundIndex);
  if (el) {
    el.textContent = msg;
    el.className = "small " + (isError ? "status-bad" : "status-ok");
  }
}

/* ---------- feedback worker ---------- */
// Topic hint: GET /hint?day=&roundIndex= -> { topic }.
// Returns only the topic key (never the word); null when the round has no
// hint yet (not committed) or the worker is unreachable.
async function fetchHint(day, roundIndex) {
  if (!CFG.WORKER_BASE_URL) return null;
  const r = await fetchJson(CFG.WORKER_BASE_URL.replace(/\/$/, "") + "/hint?day=" + day + "&roundIndex=" + roundIndex, null, 10000);
  if (r.ok && r.json && typeof r.json.topic === "string") return r.json.topic;
  return null;
}
// The worker only returns colours for a guess that exists on-chain: the
// player signs `AGC Wordle feedback: day=<day> round=<roundIndex>
// guess=<guess> txHash=<txHash>` (EIP-191 personal_sign) and the worker
// checks the tx receipt for a matching GuessMade log from the signer.
// Signing is free (no gas); if the player rejects it, feedback is skipped
// and the guess stays recorded on-chain.
async function fetchFeedback(day, roundIndex, word, wordLength, txHash) {
  if (!CFG.WORKER_BASE_URL) return { ok: false, down: true, reason: "no-worker" };
  if (!state.signer || !txHash) return { ok: false, down: true, reason: "no-signer" };
  let signature;
  try {
    signature = await state.signer.signMessage(
      "AGC Wordle feedback: day=" + day + " round=" + roundIndex + " guess=" + word + " txHash=" + txHash);
  } catch (e) {
    return { ok: false, down: true, reason: "sign-rejected" };
  }
  const r = await fetchJson(CFG.WORKER_BASE_URL.replace(/\/$/, "") + "/feedback",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day, roundIndex, guess: word, txHash, signature }) }, 15000);
  if (r.ok && r.json && Array.isArray(r.json.colors) && r.json.colors.length === wordLength) return { ok: true, colors: r.json.colors };
  return { ok: false, down: true, reason: "worker-" + (r.status || "network") };
}

/* ---------- guess flow ---------- */
async function submitGuess(roundIndex) {
  const input = $("guess-input-" + roundIndex);
  const word = (input.value || "").toUpperCase().trim();
  // Length is validated per round against the on-chain wordLength — never a
  // hardcoded 5. If the length is unknown the round is not committed, so
  // there is nothing to guess yet.
  const wordLength = state.roundWordLength[roundIndex] || 0;
  if (!wordLength) {
    setGuessStatus(roundIndex, currentLang === "vi" ? "Vòng chưa commit nên chưa biết độ dài từ — chờ operator commit rồi đoán." : "This round is not committed yet, so the word length is unknown — wait for the operator to commit, then guess.", true);
    return;
  }
  if (word.length !== wordLength || !/^[A-Z]+$/.test(word)) {
    setGuessStatus(roundIndex, (currentLang === "vi" ? "Nhập đúng " + wordLength + " chữ cái A–Z — vòng này " + wordLength + " chữ." : "Enter exactly " + wordLength + " letters A–Z — this round is " + wordLength + " letters."), true);
    return;
  }
  if (!state.signer || !state.contractAddr) {
    setGuessStatus(roundIndex, currentLang === "vi" ? "Kết nối ví trước đã." : "Connect a wallet first.", true);
    return;
  }
  const btn = document.querySelector('.guess-btn[data-round="' + roundIndex + '"]');
  btn.disabled = true;
  input.disabled = true;
  const day = state.day;
  try {
    const signerContract = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const agc = new ethers.Contract(CFG.AGC_TOKEN, AGC_ERC20_ABI, state.signer);
    const guessCost = await signerContract.GUESS_COST();
    // Step 1 — allowance. Approve exactly one guess cost when short.
    setGuessStatus(roundIndex, currentLang === "vi"
      ? "Bước 1/2: kiểm tra approve AGC (10.000 AGC/lượt)…"
      : "Step 1/2: checking AGC approval (10,000 AGC/guess)…");
    const allowance = await agc.allowance(state.address, state.contractAddr);
    if (allowance < guessCost) {
      const txA = await agc.approve(state.contractAddr, guessCost);
      setGuessStatus(roundIndex, (currentLang === "vi" ? "Đã gửi approve 10.000 AGC, đang chờ xác nhận: " : "Approve 10,000 AGC sent, waiting: ") + txA.hash);
      const recA = await txA.wait();
      if (recA.status !== 1n && recA.status !== 1) throw new Error(currentLang === "vi" ? "Approve thất bại trên chain." : "Approve failed on-chain.");
    }
    // Step 2 — guess. Referrer only matters on the very first guess ever.
    setGuessStatus(roundIndex, currentLang === "vi" ? "Bước 2/2: gửi lượt đoán — xác nhận trong ví…" : "Step 2/2: sending the guess — confirm in your wallet…");
    const wordBytes = ethers.toUtf8Bytes(word); // N bytes -> bytes
    const tx = await signerContract.guess(day, roundIndex, wordBytes, state.referrer);
    setGuessStatus(roundIndex, (currentLang === "vi" ? "Đã gửi lượt đoán, đang chờ xác nhận: " : "Guess sent, waiting: ") + tx.hash);
    const rec = await tx.wait();
    if (rec.status !== 1n && rec.status !== 1) throw new Error(currentLang === "vi" ? "Lượt đoán thất bại trên chain." : "Guess failed on-chain.");
    // Feedback (never blocks the guess result).
    const fb = await fetchFeedback(day, roundIndex, word, wordLength, tx.hash);
    const entry = { word, colors: fb.ok ? fb.colors : null, tx: tx.hash };
    if (!state.localGuesses[day]) state.localGuesses[day] = {};
    if (!state.localGuesses[day][roundIndex]) state.localGuesses[day][roundIndex] = [];
    state.localGuesses[day][roundIndex].push(entry);
    saveLocalGuesses();
    if (fb.ok) {
      const won = fb.colors.every((c) => c === "green");
      setGuessStatus(roundIndex, won
        ? (currentLang === "vi" ? "Đúng rồi! Bạn thắng vòng này — sau khi công bố đáp án, vào tab Nhận thưởng đăng ký thắng trong 48h, rồi chờ settle và claim." : "Correct! You won this round — after the reveal, register your win in the Claim tab within 48h, then wait for settlement and claim.")
        : (currentLang === "vi" ? "Đã ghi nhận lượt đoán. Màu: " : "Guess recorded. Colours: ") + fb.colors.join(", "));
    } else {
      setGuessStatus(roundIndex, currentLang === "vi"
        ? "Đã ghi nhận lượt đoán trên chain. Worker feedback đang lỗi nên chưa có màu — màu sẽ có sau khi công bố đáp án cuối ngày."
        : "Guess recorded on-chain. The feedback worker is down, so no colours yet — feedback comes after the end-of-day reveal.");
    }
    input.value = "";
    await refreshRounds();
    await refreshWalletInfo();
  } catch (e) {
    if (e && e.code === 4001) setGuessStatus(roundIndex, currentLang === "vi" ? "Bạn đã hủy trong ví — không tốn gì." : "Cancelled in the wallet — nothing spent.", true);
    else setGuessStatus(roundIndex, (currentLang === "vi" ? "Lỗi: " : "Error: ") + (e && e.message ? e.message.slice(0, 300) : e), true);
  } finally {
    btn.disabled = false;
    input.disabled = false;
  }
}

/* ---------- leaderboard (event scan, chunked) ---------- */
const TOPIC_GUESS = ethers.id("GuessMade(address,uint256,uint256,bytes,uint256,address)");
const TOPIC_REFERRAL = ethers.id("ReferralRewarded(address,address,uint256,uint256)");

async function scanLogsChunked(filter) {
  const provider = readProvider();
  const latest = await provider.getBlockNumber();
  const deployBlock = state.chainId === 97 ? CFG.DEPLOY_BLOCK_TESTNET : CFG.DEPLOY_BLOCK_MAINNET;
  const from = deployBlock > 0 ? deployBlock : Math.max(0, latest - CFG.LOG_SCAN_BACK_BLOCKS);
  const out = [];
  for (let start = from; start <= latest; start += CFG.LOG_CHUNK_BLOCKS) {
    const end = Math.min(latest, start + CFG.LOG_CHUNK_BLOCKS - 1);
    const logs = await provider.getLogs(Object.assign({}, filter, { fromBlock: start, toBlock: end }));
    out.push(...logs);
  }
  return out;
}

async function loadBoard() {
  const list = $("board-list");
  const status = $("board-status");
  if (!state.contractAddr) {
    list.innerHTML = '<p class="empty">' + esc(tr("noContractData")) + "</p>";
    return;
  }
  list.innerHTML = '<p class="spinner">' + esc(tr("scanningReferrals")) + "</p>";
  status.textContent = "";
  try {
    const logs = await scanLogsChunked({ address: state.contractAddr, topics: [TOPIC_REFERRAL] });
    // ReferralRewarded(referrer indexed, invitee indexed, day indexed, roundIndex)
    const counts = new Map();
    logs.forEach((l) => {
      const referrer = ("0x" + l.topics[1].slice(26)).toLowerCase();
      counts.set(referrer, (counts.get(referrer) || 0) + 1);
    });
    if (!counts.size) {
      list.innerHTML = '<p class="empty">' + esc(tr("noReferrals")) + "</p>";
      status.textContent = tr("scanDone0");
      return;
    }
    const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50);
    list.innerHTML = "<table><thead><tr><th>#</th><th>" + esc(tr("thReferrer")) + "</th><th>" +
      esc(tr("thInvites")) + "</th><th>" +
      esc(tr("thPoints")) + "</th></tr></thead><tbody>" +
      rows.map(([addr, n], i) =>
        "<tr><td>" + (i + 1) + "</td><td class=\"mono\">" + esc(shortAddr(addr)) + "</td><td>" + n +
        "</td><td>" + (n * CFG.REFERRAL_POINTS) + "</td></tr>").join("") + "</tbody></table>" +
      '<p class="small muted">' + esc(tr("pointsNote")) + "</p>";
    status.textContent = tr("scannedEvents").replace("{n}", String(logs.length));
  } catch (e) {
    list.innerHTML = '<p class="empty">' + esc(tr("boardLoadError")) + "</p>";
    status.textContent = tr("errorPrefix") + shortErr(e);
  }
}

async function loadPastRounds() {
  const box = $("past-rounds");
  if (!state.contractAddr) {
    box.innerHTML = '<p class="empty">' + esc(tr("noContractData")) + "</p>";
    return;
  }
  box.innerHTML = '<p class="spinner">' + esc(tr("loadingShort")) + "</p>";
  try {
    const c = await getContractRead();
    const roundsPerDay = state.roundsPerDay;
    let html = "";
    for (let d = state.day - 2; d <= state.day; d++) {
      for (let i = 0; i < roundsPerDay; i++) {
        const raw = await c.getRound(d, i);
        if (!raw[1] && raw[0] === "0x0000000000000000000000000000000000000000000000000000000000000000") continue;
        const pool = await c.poolOf(d, i);
        html += "<p><b>" + esc(tr("pastLineHead").replace("{d}", String(d)).replace("{n}", String(i + 1))) + "</b> — " +
          esc(roundStateLabel({ commit: raw[0], revealed: raw[1], settled: raw[7] })) +
          (Number(raw[3]) > 0 ? " · " + String(raw[3]) + " " + tr("pastLetters") : "") +
          (raw[1] ? ' · <span class="word-chip">' + esc(ethers.toUtf8String(raw[2])) + "</span>" : "") +
          " · pool " + esc(fmtAgc(pool)) + " AGC · " + tr("pastGuessesLabel") + String(raw[8]) + "</p>";
      }
    }
    box.innerHTML = html || '<p class="empty">' + esc(tr("noRoundsRevealed")) + "</p>";
  } catch (e) {
    box.innerHTML = '<p class="empty">' + esc(tr("loadError")) + "</p>";
  }
}

$("board-refresh").addEventListener("click", () => { loadBoard(); loadPastRounds(); });

/* ---------- claim / refund ---------- */
async function loadClaimList() {
  const box = $("claim-list");
  const status = $("claim-status");
  if (!state.address) { box.innerHTML = '<p class="empty">' + esc(tr("notConnectedShort")) + "</p>"; return; }
  if (!state.contractAddr) { box.innerHTML = '<p class="empty">' + esc(tr("noContractShort")) + "</p>"; return; }
  box.innerHTML = '<p class="spinner">' + esc(tr("checkingRounds")) + "</p>";
  status.textContent = "";
  try {
    const c = await getContractRead();
    const now = Math.floor(Date.now() / 1000);
    let html = "";
    for (let d = state.day - 2; d <= state.day; d++) {
      for (let i = 0; i < state.roundsPerDay; i++) {
        const raw = await c.getRound(d, i);
        const commit = raw[0], revealed = raw[1], settled = raw[7];
        const claimable = await c.claimable(d, i, state.address);
        const claimed = await c.claimed(d, i, state.address);
        const used = await c.guessesUsed(d, i, state.address);
        const refunded = await c.refunded(d, i, state.address);
        const refundDeadline = (d + 1) * 86400 + 86400;
        const refundable = !revealed && used > 0n && !refunded && now > refundDeadline;
        // v2 claim window: revealed but not settled — winners must register
        // their earliest correct attempt within 48h of the reveal, or they
        // get nothing. Registration is read from on-chain state only.
        if (revealed && !settled && used > 0n) {
          const revealedAt = Number(await c.getRevealedAt(d, i));
          const claimWindow = Number(await c.CLAIM_WINDOW());
          const myGuesses = await c.getGuesses(d, i, state.address);
          const answer = ethers.toUtf8String(raw[2]);
          let firstCorrect = -1;
          for (let gi = 0; gi < myGuesses.length; gi++) {
            if (ethers.toUtf8String(myGuesses[gi]) === answer) { firstCorrect = gi; break; }
          }
          if (firstCorrect >= 0) {
            const attempt = firstCorrect + 1;
            const weight = Number(await c.weights(d, i, state.address));
            if (weight > 0n) {
              html += '<div class="card"><h3>' + esc(tr("registerWinTitle").replace("{d}", String(d)).replace("{n}", String(i + 1))) +
                '</h3><p>' + esc(tr("registeredNote").replace("{w}", String(weight))) + "</p></div>";
            } else if (now < revealedAt + claimWindow) {
              html += '<div class="card"><h3>' + esc(tr("registerWinTitle").replace("{d}", String(d)).replace("{n}", String(i + 1))) +
                '</h3><p>' + esc(tr("registerWinDesc").replace("{a}", String(attempt)).replace("{w}", String(7 - attempt))) + "</p>" +
                '<button type="button" data-register="' + d + ":" + i + ":" + attempt + '">' + esc(tr("registerBtn")) + "</button></div>";
            } else {
              html += '<div class="card"><h3>' + esc(tr("registerWinTitle").replace("{d}", String(d)).replace("{n}", String(i + 1))) +
                '</h3><p>' + esc(tr("registerClosedNote")) + "</p></div>";
            }
          }
        }
        if (claimable > 0n && !claimed) {
          html += '<div class="card"><h3>' + esc(tr("claimWinTitle").replace("{d}", String(d)).replace("{n}", String(i + 1))) +
            '</h3><p>' + esc(tr("claimableLabel")) + "<b>" + esc(fmtAgc(claimable)) + " AGC</b></p>" +
            '<button type="button" data-claim="' + d + ":" + i + '">' + esc(tr("claimBtn")) + esc(fmtAgc(claimable)) + ' AGC</button></div>';
        }
        if (refundable) {
          // v2 refund is pro-rata from the actually-solvent pool: referrals
          // (500 AGC each) were already paid out of the contract balance.
          const pool = raw[4];
          const guessCount = raw[8];
          const referralPaid = await c.referralPaidThisRound(d, i);
          const refundedCount = await c.refundedGuesses(d, i);
          const remaining = guessCount - refundedCount;
          const available = pool > referralPaid ? pool - referralPaid : 0n;
          const perGuess = remaining === 0n ? 0n : available / remaining;
          const amount = used * perGuess;
          html += '<div class="card"><h3>' + esc(tr("refundTitle").replace("{d}", String(d)).replace("{n}", String(i + 1))) +
            '</h3><p>' + esc(tr("refundDesc")) + "<b>" + esc(fmtAgc(amount)) + " AGC</b> (" + String(used) + " " + esc(tr("refundUnit")) + ")</p>" +
            '<button type="button" class="secondary" data-refund="' + d + ":" + i + '">' + esc(tr("refundBtn")) + esc(fmtAgc(amount)) + ' AGC</button></div>';
        }
        if (settled && claimable === 0n && used > 0n) {
          // Settled round the player played but did not win — silent row, no button.
        }
        void commit;
      }
    }
    box.innerHTML = html || '<p class="empty">' + esc(tr("noClaims")) + "</p>";
    box.querySelectorAll("[data-claim]").forEach((b) => b.addEventListener("click", () => doClaim(b.dataset.claim)));
    box.querySelectorAll("[data-register]").forEach((b) => b.addEventListener("click", () => doRegister(b.dataset.register)));
    box.querySelectorAll("[data-refund]").forEach((b) => b.addEventListener("click", () => doRefund(b.dataset.refund)));
  } catch (e) {
    box.innerHTML = '<p class="empty">' + esc(tr("loadError")) + "</p>";
    status.textContent = tr("errorPrefix") + shortErr(e);
  }
}

async function doClaim(key) {
  const [d, i] = key.split(":").map(Number);
  try {
    const signerContract = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const tx = await signerContract.claim(d, i);
    $("claim-status").textContent = tr("claimSent") + tx.hash;
    const rec = await tx.wait();
    $("claim-status").textContent = rec.status === 1n || rec.status === 1
      ? tr("claimedOk") + tx.hash
      : tr("claimFailed");
    loadClaimList();
  } catch (e) {
    $("claim-status").textContent = (e && e.code === 4001)
      ? tr("cancelledWallet")
      : tr("errorPrefix") + shortErr(e);
  }
}

async function doRegister(key) {
  const [d, i, attempt] = key.split(":").map(Number);
  try {
    const signerContract = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const tx = await signerContract.claimWin(d, i, attempt);
    $("claim-status").textContent = tr("registerSent") + tx.hash;
    const rec = await tx.wait();
    $("claim-status").textContent = rec.status === 1n || rec.status === 1
      ? tr("registeredOk") + tx.hash
      : tr("registerFailed");
    loadClaimList();
  } catch (e) {
    $("claim-status").textContent = (e && e.code === 4001)
      ? tr("cancelledWallet")
      : tr("errorPrefix") + shortErr(e);
  }
}

async function doRefund(key) {
  const [d, i] = key.split(":").map(Number);
  try {
    const signerContract = new ethers.Contract(state.contractAddr, CFG.ABI, state.signer);
    const tx = await signerContract.refund(d, i);
    $("claim-status").textContent = tr("refundSent") + tx.hash;
    const rec = await tx.wait();
    $("claim-status").textContent = rec.status === 1n || rec.status === 1
      ? tr("refundedOk") + tx.hash
      : tr("refundFailed");
    loadClaimList();
  } catch (e) {
    $("claim-status").textContent = (e && e.code === 4001)
      ? tr("cancelledWallet")
      : tr("errorPrefix") + shortErr(e);
  }
}

$("claim-refresh").addEventListener("click", loadClaimList);

/* ---------- init ---------- */
(async function init() {
  state.contractAddr = contractAddressFor(state.chainId);
  $("deploy-note").hidden = !!state.contractAddr;
  renderContractLine();
  langReady = true;
  tickCountdown();
  await refreshRounds();
})();
