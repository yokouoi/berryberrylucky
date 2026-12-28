const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "berry-berry-lucky-history-v1";
let currentResults = null;
let toastTimer;

function showToast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function getNames() {
  return $("participants").value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
}
function updateCount() {
  $("participantCount").textContent = `${getNames().length} 位參加者`;
}
function addPrize(name = "", count = 1) {
  const card = document.createElement("div");
  card.className = "prize-card";
  card.innerHTML = `
    <div><label>PRIZE NAME / 獎項名稱</label><input class="prize-name" maxlength="70" placeholder="例如：草莓小禮物" value="${escapeHTML(name)}"></div>
    <div><label>WINNERS / 名額</label><input class="prize-count" type="number" min="1" max="500" value="${count}" inputmode="numeric"></div>
    <button class="remove-prize" type="button" aria-label="刪除獎項">×</button>`;
  card.querySelector(".remove-prize").addEventListener("click", () => {
    if ($("prizeList").children.length === 1) return showToast("至少保留一個獎項喔 ♡");
    card.remove();
  });
  $("prizeList").appendChild(card);
}
function getPrizes() {
  return [...document.querySelectorAll(".prize-card")].map((card, i) => ({
    name: card.querySelector(".prize-name").value.trim() || `神祕獎項 ${i + 1}`,
    count: Math.floor(Number(card.querySelector(".prize-count").value))
  }));
}
function dedupeNames() {
  const names = getNames();
  const seen = new Set();
  const unique = names.filter(name => {
    const key = name.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  $("participants").value = unique.join("\n");
  updateCount();
  showToast(`已整理名單，移除 ${names.length - unique.length} 筆重複資料 ♡`);
}
function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function confetti() {
  const layer = $("confettiLayer");
  const symbols = ["♡", "✦", "✧", "୨୧", "🍓"];
  for (let i = 0; i < 34; i++) {
    const bit = document.createElement("span");
    bit.className = "confetti";
    bit.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.animationDelay = `${Math.random() * .7}s`;
    bit.style.setProperty("--drift", `${(Math.random() - .5) * 180}px`);
    layer.appendChild(bit);
    setTimeout(() => bit.remove(), 3600);
  }
}
function renderResults(results) {
  $("resultsList").innerHTML = results.map((r, i) => `
    <article class="result-card">
      <div class="result-title">${String(i + 1).padStart(2, "0")} / ${escapeHTML(r.name)}</div>
      <div class="winner-list">${r.winners.map(w => `<span class="winner-chip">♡ ${escapeHTML(w)}</span>`).join("") || '<span class="winner-chip">本獎項無中獎名額</span>'}</div>
    </article>`).join("");
  $("resultsPanel").classList.remove("hidden");
}
function getHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveHistory(record) {
  const history = getHistory();
  history.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 30)));
  renderHistory();
}
function renderHistory() {
  const history = getHistory();
  if (!history.length) {
    $("historyList").innerHTML = '<p class="empty-state">這裡會收藏每一次抽獎的小小紀念。</p>';
    return;
  }
  $("historyList").innerHTML = history.map(item => {
    const summary = item.results.map(r => `${escapeHTML(r.name)}：${r.winners.map(escapeHTML).join("、") || "—"}`).join("<br>");
    return `<div class="history-item"><div class="history-date">${new Date(item.date).toLocaleString("zh-TW")}</div><div class="history-summary">${summary}</div></div>`;
  }).join("");
}
function exportResults() {
  if (!currentResults) return showToast("目前還沒有抽獎結果喔 ♡");
  const rows = [["獎項", "中獎者"]];
  currentResults.forEach(r => r.winners.forEach(w => rows.push([r.name, w])));
  const csv = "\uFEFF" + rows.map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Berry-Berry-Lucky-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  showToast("中獎結果已準備下載 ♡");
}
async function runDraw() {
  const names = getNames();
  const prizes = getPrizes();
  if (!names.length) return showToast("請先輸入參加者名單 ♡");
  if (prizes.some(p => !Number.isInteger(p.count) || p.count < 1)) return showToast("請確認每個獎項的中獎名額至少為 1。");
  const total = prizes.reduce((sum, p) => sum + p.count, 0);
  if (total > names.length) return showToast(`總中獎名額 ${total} 位，已超過 ${names.length} 位參加者。`);
  const uniqueNames = [...new Set(names.map(n => n.toLocaleLowerCase()))];
  if (uniqueNames.length !== names.length) {
    return showToast("名單有重複姓名，請先使用「名單去重」或手動整理。");
  }

  $("drawBtn").disabled = true;
  $("drawBtn").textContent = "幸運正在路上…";
  $("envelopeWrap").querySelector(".envelope").classList.add("open");
  $("resultsPanel").classList.add("hidden");

  // All prize slots are allocated from one shuffled pool: no duplicate winners across prizes.
  const pool = shuffle(names);
  let cursor = 0;
  const results = prizes.map(prize => {
    const winners = pool.slice(cursor, cursor + prize.count);
    cursor += prize.count;
    return {name: prize.name, winners};
  });
  await new Promise(resolve => setTimeout(resolve, 1450));
  currentResults = results;
  renderResults(results);
  saveHistory({date:new Date().toISOString(), results});
  $("resultsPanel").scrollIntoView({behavior:"smooth", block:"start"});
  confetti();
  $("drawBtn").disabled = false;
  $("drawBtn").textContent = "再抽一次　♡";
}
$("participants").addEventListener("input", updateCount);
$("dedupeBtn").addEventListener("click", dedupeNames);
$("clearNamesBtn").addEventListener("click", () => { $("participants").value = ""; updateCount(); showToast("名單已清空。"); });
$("addPrizeBtn").addEventListener("click", () => addPrize());
$("drawBtn").addEventListener("click", runDraw);
$("redrawBtn").addEventListener("click", () => {
  $("envelopeWrap").querySelector(".envelope").classList.remove("open");
  $("resultsPanel").classList.add("hidden");
  $("drawStage").scrollIntoView({behavior:"smooth",block:"center"});
  setTimeout(runDraw, 450);
});
$("exportBtn").addEventListener("click", exportResults);
$("clearHistoryBtn").addEventListener("click", () => {
  if (!getHistory().length) return showToast("目前沒有抽獎紀錄。");
  if (confirm("確定要清除所有抽獎紀錄嗎？")) {
    localStorage.removeItem(STORAGE_KEY); renderHistory(); showToast("抽獎紀錄已清除。");
  }
});
addPrize("頭獎・莓果禮盒", 1);
addPrize("二獎・甜甜小禮", 2);
updateCount();
renderHistory();
