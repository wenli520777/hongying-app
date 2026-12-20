/* 红鹰联盟 比率图 v1（2026-12-04 用户令，参考 QQQ/CRCL 月K+楔形线）
   A÷B 比率K线：任意两标的互比（美股/ETF/指数/加密/A股，从名单或搜索选），默认 QQQ/CRCL。
   口径：日线同日对齐（只取两边同日都有K线的日子，缺日跳过不补）；开/开、高/高、低/低、收/收
   对应项相除，高低再包住开收；周/月K由日线比率聚合（复用 wlAggOhlc）。
   TradingView 用1分钟线同步算，高低会有小差，收盘口径一致。跨币种按各自价格直接相除不换汇，
   比率含汇率波动影响（页面注明）。成交量对比率无意义，不显示。
   实现：比率日线注册进 wlKlineMem["A/B"]，经 window.__wl 复用观察名单全套
   （fetchDailyBars/drawKline/setKPeriod/openDrawFull/openInd）；本文件自包含，
   index.html 只加一行 <script> + 一行 __wl 导出，与其它改动合并时勿冲突。 */
(function(){
"use strict";
var RATIO_LS = "hongying-ratio-v1";
var state = { A: "QQQ", B: "CRCL", period: "month", names: {}, units: {}, busy: false, lastKey: null, common: 0, span: "", srcA: "", srcB: "" };
try{
  var _sv = JSON.parse(localStorage.getItem(RATIO_LS) || "null");
  if (_sv && typeof _sv === "object"){
    if (_sv.A) state.A = String(_sv.A);
    if (_sv.B) state.B = String(_sv.B);
    if (_sv.period === "day" || _sv.period === "week" || _sv.period === "month") state.period = _sv.period;
    if (_sv.names) state.names = _sv.names;
    if (_sv.units) state.units = _sv.units;
  }
}catch(e){}
function saveState(){ try{ localStorage.setItem(RATIO_LS, JSON.stringify({ A: state.A, B: state.B, period: state.period, names: state.names, units: state.units })); }catch(e){} }
function W(){ return window.__wl || null; }
function rKey(){ return state.A + "/" + state.B; }
function el(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function r6(v){ return Math.round(v * 1e6) / 1e6; }
function disp(sym){
  var w = W();
  if (w && typeof w.symDisplay === "function"){ try{ return w.symDisplay(sym); }catch(e){} }
  return sym;
}
function findItem(sym){
  var w = W();
  if (w && typeof w.find === "function"){ try{ var f = w.find(sym); return f ? f.item : null; }catch(e){} }
  return null;
}
function nameOf(sym){
  if (state.names[sym]) return state.names[sym];
  var it = findItem(sym);
  if (it && it.name) return it.name;
  return "";
}
function unitOf(sym){
  if (state.units[sym]) return state.units[sym];
  var it = findItem(sym);
  if (it && it.unit) return it.unit;
  var w = W();
  if (w && w.indexKey && sym === w.indexKey) return "元";
  if (/\.SS$|\.SZ$/.test(sym)) return "元";
  if (/\.HK$/.test(sym) || /^\^HS/.test(sym)) return "港元";
  if (/^\^N225/.test(sym) || /\.T$/.test(sym)) return "日元";
  return "美元";
}

/* ---------- 样式（跟随主题变量） ---------- */
var CSS = "" +
".ratio-head{display:flex;align-items:stretch;gap:8px;padding:10px;margin:10px 0}" +
".ratio-pick{flex:1 1 0;min-width:0;background:var(--panel2,var(--panel));border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:8px 10px;text-align:left;cursor:pointer}" +
".ratio-pick .lab{display:block;font-size:11px;color:var(--muted)}" +
".ratio-pick b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
".ratio-pick small{display:block;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
".ratio-div{align-self:center;font-size:20px;color:var(--muted);font-weight:700}" +
".ratio-swap{align-self:center;width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--ink);font-size:17px;cursor:pointer}" +
".ratio-status{min-height:18px;font-size:12px;color:var(--muted);margin:2px 2px 6px}" +
".ratio-now{font-size:13px;font-weight:600;color:var(--ink);margin:0 2px 6px}" +
".ratio-now .up{color:var(--up,#e5484d)}" +
".ratio-now .dn{color:var(--down,#2ea86b)}" +
".ratio-picker{position:fixed;inset:0;z-index:96;background:var(--bg);display:none;flex-direction:column}" +
".ratio-picker.open{display:flex}" +
".ratio-picker-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}" +
".ratio-picker-body{flex:1 1 auto;overflow:auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}" +
".ratio-search{display:flex;gap:8px;margin-bottom:10px}" +
".ratio-search input{flex:1 1 auto;min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:9px 10px;font-size:14px}" +
".ratio-sec{font-size:12px;color:var(--muted);margin:12px 2px 6px}" +
".ratio-row{display:flex;align-items:center;gap:8px;width:100%;background:var(--panel);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:9px 10px;margin-bottom:6px;text-align:left;cursor:pointer}" +
".ratio-row b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
".ratio-row small{color:var(--muted);font-size:11px;margin-left:auto;white-space:nowrap}" +
".ratio-row .cur{color:var(--accent,#2ea6d6);font-size:11px;margin-left:auto;white-space:nowrap}";
function injectCSS(){
  if (el("ratio-v1-css")) return;
  var st = document.createElement("style");
  st.id = "ratio-v1-css";
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* ---------- 页面 ---------- */
var PENCIL = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z'/><path d='M14.5 6.5l3 3'/></svg>";
var GEAR = "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='3.2'/><path d='M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06A1.7 1.7 0 0015 19.4a1.7 1.7 0 00-1 1.55V21a2 2 0 11-4 0v-.09A1.7 1.7 0 009 19.4a1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.7 1.7 0 004.6 15a1.7 1.7 0 00-1.55-1H3a2 2 0 110-4h.09A1.7 1.7 0 009 8.6a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06A1.7 1.7 0 0015 4.6a1.7 1.7 0 001-1.55V3a2 2 0 114 0v.09a1.7 1.7 0 001 1.51 1.7 1.7 0 001.55 1H23a2 2 0 110 4h-.09a1.7 1.7 0 00-1.51 1z' transform='scale(0.92) translate(1,1)'/></svg>";
var DIVICON = "<svg viewBox='0 0 24 24'><text x='12' y='16.2' font-size='9.6' font-weight='700' fill='currentColor' text-anchor='middle' font-family='PingFang SC,Microsoft YaHei,sans-serif'>比率</text></svg>"; /* 候选3「比率」两字（2026-12-06用户选定，照ratio-icon-candidates.html 3号，与「更多」同为文字钮） */
var BACK = "<svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round'><path d='M15 5l-7 7 7 7'/></svg>";

function pageHTML(){
  return "<div class='ratio-head card'>" +
    "<button class='ratio-pick' id='ratio-pick-a' type='button'><span class='lab'>分子 A（点这里换）</span><b id='ratio-a-name'></b><small id='ratio-a-code'></small></button>" +
    "<span class='ratio-div'>÷</span>" +
    "<button class='ratio-pick' id='ratio-pick-b' type='button'><span class='lab'>分母 B（点这里换）</span><b id='ratio-b-name'></b><small id='ratio-b-code'></small></button>" +
    "<button class='ratio-swap' id='ratio-swap' type='button' aria-label='互换分子分母'>⇄</button>" +
    "</div>" +
    "<div class='ratio-now' id='ratio-now'></div>" +
    "<div class='wl-kbar-one'><div class='wl-ptabs'>" +
    "<button class='wl-ptab' type='button' data-ratio-period='day'>日K</button>" +
    "<button class='wl-ptab' type='button' data-ratio-period='week'>周K</button>" +
    "<button class='wl-ptab' type='button' data-ratio-period='month'>月K</button>" +
    "</div><div class='wl-ptools'>" +
    "<button class='wl-iconbtn' type='button' id='ratio-draw' aria-label='画线'>" + PENCIL + "</button>" +
    "<button class='wl-iconbtn' type='button' id='ratio-ind' aria-label='指标设置'>" + GEAR + "</button>" +
    "</div></div>" +
    "<div class='ratio-status' id='ratio-status'></div>" +
    "<div id='ratio-wl-kline-box'></div>" +
    "<div class='wl-note' id='ratio-koujing' style='margin-top:8px'></div>";
}

function setStatus(t){ var s = el("ratio-status"); if (s) s.textContent = t || ""; }
/* 本周期分组键，与 wlAggOhlc 同口径（月=YYYY-MM，周=ISO周） */
function periodKeyOf(dateStr, period){
  if (period === "month") return dateStr.slice(0, 7);
  if (period === "week"){
    var d = new Date(dateStr + "T00:00:00Z");
    var day = (d.getUTCDay() + 6) % 7;
    var th = new Date(d.getTime() + (3 - day) * 86400000);
    var ys = Date.UTC(th.getUTCFullYear(), 0, 1);
    var wk = Math.ceil(((th.getTime() - ys) / 86400000 + 1) / 7);
    return th.getUTCFullYear() + "-W" + wk;
  }
  return dateStr;
}
/* 目前谁走强：本周期首根收盘→最新收盘（日K为今日开盘→最新收盘） */
function renderNow(){
  var t = el("ratio-now");
  if (!t) return;
  var m = mem();
  var d = m ? m[rKey()] : null;
  var bars = d ? d.bars : null;
  if (!bars || bars.length < 1){ t.textContent = ""; return; }
  var last = bars[bars.length - 1];
  var lastClose = last[4];
  var firstClose, caliber, label;
  if (state.period === "day"){
    firstClose = last[1];
    caliber = last[0] + " 开盘→最新收盘"; /* 标签带实际日期,不冒充今日(最新K线可能非今天) */
    label = last[0];
  } else {
    var key = periodKeyOf(last[0], state.period);
    var first = last;
    for (var i = bars.length - 1; i >= 0; i--){
      if (periodKeyOf(bars[i][0], state.period) !== key) break;
      first = bars[i];
    }
    firstClose = first[4];
    caliber = first[0] + " 收盘→" + last[0] + " 收盘";
    label = state.period === "month" ? (last[0].slice(0, 7) + "月") : ("本周（" + first[0] + "起）");
  }
  if (!(firstClose > 0) || !(lastClose > 0)){ t.textContent = ""; return; }
  var pct = (lastClose / firstClose - 1) * 100;
  var pctTxt = (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%";
  var a = disp(state.A), b = disp(state.B);
  var who, cls;
  if (pct > 0){ who = a + " 比 " + b + " 强"; cls = "up"; }
  else if (pct < 0){ who = b + " 比 " + a + " 强"; cls = "dn"; }
  else { who = a + " 与 " + b + " 打平"; cls = ""; }
  t.innerHTML = "目前：" + esc(who) + "（" + label + "比率 <span class='" + cls + "'>" + pctTxt + "</span>，按" + caliber + "算）";
}
function renderPair(){
  renderNow();
  renderKoujing();
  var an = el("ratio-a-name"), ac = el("ratio-a-code"), bn = el("ratio-b-name"), bc = el("ratio-b-code");
  if (an) an.textContent = nameOf(state.A) || state.A;
  if (ac) ac.textContent = state.A + " · " + unitOf(state.A);
  if (bn) bn.textContent = nameOf(state.B) || state.B;
  if (bc) bc.textContent = state.B + " · " + unitOf(state.B);
  syncPeriodTabs();
}
function syncPeriodTabs(){
  document.querySelectorAll("[data-ratio-period]").forEach(function(b){
    b.classList.toggle("on", b.getAttribute("data-ratio-period") === state.period);
  });
}
function renderKoujing(){
  var k = el("ratio-koujing");
  if (!k) return;
  var ua = unitOf(state.A), ub = unitOf(state.B);
  var srcs = [];
  if (state.srcA) srcs.push(state.srcA);
  if (state.srcB && state.srcB !== state.srcA) srcs.push(state.srcB);
  var txt = disp(state.A) + "÷" + disp(state.B) + " · 日线同日对齐";
  if (srcs.length) txt += " · 数据" + srcs.join("/");
  if (ua !== ub) txt += " · 不换汇";
  k.textContent = txt;
}

/* ---------- 数据 ---------- */
function mem(){ var w = W(); return (w && typeof w.klineMem === "function") ? w.klineMem() : null; }
async function fetchLeg(sym){
  var w = W();
  var data = null;
  try{ if (w && typeof w.fetchDailyBars === "function") data = await w.fetchDailyBars(sym); }catch(e){}
  var m = mem();
  if (data && data.bars && data.bars.length >= 2){
    try{ if (m) m[sym] = data; if (w && typeof w.klineSaveCache === "function") w.klineSaveCache(); }catch(e){}
    return data;
  }
  var cached = m ? m[sym] : null;
  return (cached && cached.bars && cached.bars.length >= 2) ? cached : null;
}
function buildRatio(aBars, bBars){
  var bmap = {};
  bBars.forEach(function(b){ bmap[b[0]] = b; });
  var out = [];
  aBars.forEach(function(a){
    var b = bmap[a[0]];
    if (!b) return;
    if (!(a[1] > 0) || !(a[2] > 0) || !(a[3] > 0) || !(a[4] > 0)) return;
    if (!(b[1] > 0) || !(b[2] > 0) || !(b[3] > 0) || !(b[4] > 0)) return;
    var o = a[1] / b[1], c = a[4] / b[4];
    var rh = a[2] / b[2], rl = a[3] / b[3];
    out.push([a[0], r6(o), r6(Math.max(o, c, rh)), r6(Math.min(o, c, rl)), r6(c), null, null, null]);
  });
  return out;
}
async function loadRatio(){
  if (state.busy) return;
  var w = W();
  if (!w || typeof w.fetchDailyBars !== "function"){ setStatus("暂缺（行情模块未就绪）"); return; }
  state.busy = true;
  setStatus("正在拉两边日线…");
  var legs = await Promise.all([fetchLeg(state.A), fetchLeg(state.B)]); /* 省流量/提速:两腿并行拉,不再串行等两轮 */
  var da = legs[0], db = legs[1];
  state.busy = false;
  if (!da || !db){ setStatus("暂缺（" + (!da ? state.A : state.B) + " 没拉到日线，不编数）"); return; }
  var bars = buildRatio(da.bars, db.bars);
  if (bars.length < 2){ setStatus("暂缺（两边同日K线不足2根，算不了比率）"); return; }
  var m = mem();
  if (m) m[rKey()] = { src: "比率计算", ts: Date.now(), bars: bars, enrichTs: Date.now() };
  state.common = bars.length;
  state.span = bars[0][0] + " ~ " + bars[bars.length - 1][0];
  state.srcA = da.src || ""; state.srcB = db.src || "";
  state.lastKey = rKey();
  setStatus("");
  renderKoujing();
  drawRatio();
}
function drawRatio(){
  var w = W();
  var box = el("ratio-wl-kline-box");
  if (!w || !box || typeof w.drawKline !== "function") return;
  if (typeof w.setKPeriod === "function"){ try{ w.setKPeriod(state.period, rKey(), "ratio-"); }catch(e){} }
  var h = Math.max(320, (window.innerHeight || 640) - 330);
  w.drawKline(rKey(), "ratio-", { boxEl: box, canvasId: "ratio-wl-kline-canvas", height: h, showAll: true });
  syncPeriodTabs();
  renderNow();
}
function setPeriod(p){
  if (p !== "day" && p !== "week" && p !== "month") return;
  state.period = p;
  saveState();
  var m = mem();
  if (m && m[rKey()]) drawRatio(); else { syncPeriodTabs(); renderNow(); }
}
function ratioVisible(){
  var pg = el("page-ratio");
  return !!(pg && !pg.classList.contains("hidden"));
}
function ratioOnShow(){
  try{ if (window.__wlBoot) window.__wlBoot(); }catch(e){}
  renderPair();
  var m = mem();
  if (state.lastKey !== rKey() || !m || !m[rKey()]) loadRatio();
  else drawRatio();
}

/* ---------- 选标的 ---------- */
var pickSide = "A";
function pickerEl(){
  var p = el("ratio-picker");
  if (p) return p;
  p = document.createElement("div");
  p.className = "ratio-picker"; p.id = "ratio-picker";
  p.innerHTML = "<div class='ratio-picker-head'>" +
    "<button class='wl-namebar-back wl-modal-x' type='button' id='ratio-picker-close' aria-label='返回'>" + BACK + "</button>" +
    "<b id='ratio-picker-title'>选标的</b></div>" +
    "<div class='ratio-picker-body'>" +
    "<div class='ratio-search'><input id='ratio-search-inp' type='text' placeholder='输代码搜索：美股/ETF/指数/加密/A股，如 NVDA、600519、BTC' />" +
    "<button class='btn primary' type='button' id='ratio-search-btn'>查</button></div>" +
    "<div id='ratio-search-res'></div>" +
    "<div id='ratio-pick-list'></div></div>";
  document.body.appendChild(p);
  /* 返回箭头走返回栈（与边缘滑动/返回键同一层），无栈时直关（同新闻详情口径） */
  el("ratio-picker-close").addEventListener("click", function(){
    if (window.HY58Back && window.HY58Back.size() > 0) window.HY58Back.pop(); else closePicker();
  });
  el("ratio-search-btn").addEventListener("click", doSearch);
  el("ratio-search-inp").addEventListener("keydown", function(e){ if (e.key === "Enter") doSearch(); });
  return p;
}
function openPicker(side){
  pickSide = side;
  try{ if (window.__wlBoot) window.__wlBoot(); }catch(e){}
  var p = pickerEl();
  el("ratio-picker-title").textContent = side === "A" ? "选分子 A" : "选分母 B";
  el("ratio-search-res").innerHTML = "";
  renderPickList();
  p.classList.add("open");
  /* 入返回栈：边缘右滑/返回键只退这一层回比率图页，不回桌面（全App规则） */
  if (window.HY58Back) window.HY58Back.push(closePicker);
}
function closePicker(){
  var p = el("ratio-picker"); if (p) p.classList.remove("open");
  if (window.HY58Back) window.HY58Back.remove(closePicker);
}
function rowHTML(sym, name, unit){
  var cur = (pickSide === "A" ? state.A : state.B) === sym;
  return "<button class='ratio-row' type='button' data-ratio-pick='" + esc(sym) + "' data-ratio-name='" + esc(name || "") + "' data-ratio-unit='" + esc(unit || "") + "'>" +
    "<b>" + esc(name || sym) + "</b><span style='color:var(--muted);font-size:12px'>" + esc(sym) + "</span>" +
    (cur ? "<span class='cur'>当前</span>" : "<small>" + esc(unit || "") + "</small>") + "</button>";
}
function renderPickList(){
  var box = el("ratio-pick-list");
  if (!box) return;
  var w = W();
  var html = "";
  if (w && w.indexKey) html += "<div class='ratio-sec'>大盘</div>" + rowHTML(w.indexKey, "A股平均股价", "元");
  var secs = [];
  try{ secs = (w && typeof w.sections === "function") ? w.sections() : []; }catch(e){}
  (secs || []).forEach(function(s){
    var items = (s && s.items) || [];
    if (!items.length) return;
    html += "<div class='ratio-sec'>" + esc(s.name || s.id) + "（名单）</div>";
    items.forEach(function(it){ if (it && it.sym) html += rowHTML(it.sym, it.name, it.unit); });
  });
  if (!html) html = "<div class='wl-muted'>名单还没加载好，先用上面搜索选。</div>";
  box.innerHTML = html;
  box.querySelectorAll("[data-ratio-pick]").forEach(function(b){
    b.addEventListener("click", function(){ chooseSym(b.getAttribute("data-ratio-pick"), b.getAttribute("data-ratio-name"), b.getAttribute("data-ratio-unit")); });
  });
}
async function doSearch(){
  var inp = el("ratio-search-inp");
  var res = el("ratio-search-res");
  var raw = inp ? inp.value.trim() : "";
  if (!raw || !res) return;
  res.innerHTML = "<div class='wl-muted'>正在查…</div>";
  var w = W();
  var found = null;
  try{ if (w && typeof w.resolveSymbol === "function") found = await w.resolveSymbol(raw); }catch(e){}
  if (!found || !found.symbol){ res.innerHTML = "<div class='wl-muted'>没找到（拉不到数据不编数），换个代码试试。</div>"; return; }
  res.innerHTML = "<div class='ratio-sec'>搜索结果</div>" + rowHTML(found.symbol, found.name, found.unit);
  var b = res.querySelector("[data-ratio-pick]");
  if (b) b.addEventListener("click", function(){ chooseSym(found.symbol, found.name, found.unit); });
}
function chooseSym(sym, name, unit){
  if (!sym) return;
  if (pickSide === "A") state.A = sym; else state.B = sym;
  if (name) state.names[sym] = name;
  if (unit) state.units[sym] = unit;
  saveState();
  closePicker();
  renderPair();
  loadRatio();
}

/* ---------- 接线 ---------- */
function wirePage(){
  var pa = el("ratio-pick-a"), pb = el("ratio-pick-b"), sw = el("ratio-swap");
  if (pa) pa.addEventListener("click", function(){ openPicker("A"); });
  if (pb) pb.addEventListener("click", function(){ openPicker("B"); });
  if (sw) sw.addEventListener("click", function(){
    var t = state.A; state.A = state.B; state.B = t;
    saveState(); renderPair(); loadRatio();
  });
  document.querySelectorAll("[data-ratio-period]").forEach(function(b){
    b.addEventListener("click", function(){ setPeriod(b.getAttribute("data-ratio-period")); });
  });
  var dr = el("ratio-draw");
  if (dr) dr.addEventListener("click", function(){ var w = W(); if (w && typeof w.openDrawFull === "function") w.openDrawFull(rKey(), "ratio-"); });
  var ind = el("ratio-ind");
  if (ind) ind.addEventListener("click", function(){ var w = W(); if (w && typeof w.openInd === "function") w.openInd(rKey(), "ratio-"); });
  renderPair();
}
function registerModule(){
  if (typeof MODULES === "undefined") return false;
  if (el("page-ratio")) return true;
  injectCSS();
  var sec = document.createElement("section");
  sec.id = "page-ratio"; sec.className = "hidden";
  sec.innerHTML = pageHTML();
  var anchor = el("page-watch");
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  else document.body.appendChild(sec);
  /* 栏目08「比率图」入口已删（2026-12-06用户更正令：不进栏目列表/排序页，只留个股详情
     K线工具栏入口）：不再push MODULES，功能页保留，openRatioPage手动开关 */
  wirePage();
  return true;
}
/* 手动打开比率页（照showTab同款收起其它板块+顶栏标题，不经栏目列表） */
function openRatioPage(){
  if (typeof MODULES !== "undefined") MODULES.forEach(function(m){
    var btn = el("tab-" + m.id); if (btn) btn.setAttribute("aria-selected", "false");
    var pg = el(m.page); if (pg) pg.classList.add("hidden");
  });
  var pn = el("page-news"); if (pn) pn.classList.add("hidden");
  var bn = el("btn-news"); if (bn) bn.classList.remove("active");
  var sec = el("page-ratio"); if (sec) sec.classList.remove("hidden");
  try{ curModule = "ratio"; }catch(e){}
  var bc = el("brand-cur"); if (bc) bc.textContent = "比率图";
  if (typeof window.__hySyncTopActive === "function") window.__hySyncTopActive();
  document.querySelectorAll(".modframe.frame-full").forEach(function(f){ f.classList.remove("frame-full"); });
  document.body.classList.remove("frame-full-open");
  window.scrollTo(0, 0);
  ratioOnShow();
}

/* ---------- 个股详情入口：K线工具栏比率钮（双折线图标，照工具栏其它钮风格） ---------- */
var _injBusy = false;
function injectDetailBtn(){
  if (_injBusy) return;
  _injBusy = true;
  try{
    var tools = document.querySelector("#wl-modal-body .wl-ptools");
    if (!tools || tools.querySelector("[data-ratio-open]")) return;
    var btn = document.createElement("button");
    btn.className = "wl-iconbtn";
    btn.type = "button";
    btn.setAttribute("data-ratio-open", "1");
    btn.setAttribute("aria-label", "比率图");
    btn.title = "比率图";
    btn.innerHTML = DIVICON;
    btn.addEventListener("click", function(){
      var w = W();
      var sym = (w && typeof w.modalSym === "function") ? w.modalSym() : null;
      if (sym){
        if (sym === state.B) state.B = (state.A !== sym ? state.A : "QQQ"); /* 避免 A/B 同一只画出平线 */
        state.A = sym; saveState();
      }
      if (w && typeof w.closeModal === "function") w.closeModal();
      openRatioPage();
      renderPair();
      loadRatio();
    });
    tools.insertBefore(btn, tools.firstChild);
  }catch(e){}
  finally{ _injBusy = false; }
}

/* ---------- 启动 ---------- */
var _tries = 0;
var _iv = setInterval(function(){ if (registerModule() || ++_tries > 60) clearInterval(_iv); }, 250);
try{
  var _mo = new MutationObserver(function(){ injectDetailBtn(); });
  _mo.observe(document.body, { childList: true, subtree: true });
}catch(e){}
if (typeof window.__hyWlRedrawKline === "function"){
  var _oldRedraw = window.__hyWlRedrawKline;
  window.__hyWlRedrawKline = function(){
    _oldRedraw();
    var m = mem();
    if (ratioVisible() && m && m[rKey()]) drawRatio();
  };
}
window.__ratio = {
  state: function(){ return state; },
  key: rKey,
  load: loadRatio,
  draw: drawRatio,
  bars: function(){ var m = mem(); var d = m ? m[rKey()] : null; return d ? d.bars : null; },
  setPair: function(a, b){ state.A = a; state.B = b; saveState(); renderPair(); return loadRatio(); },
  setPeriod: setPeriod,
  open: function(){ openRatioPage(); }
};
})();
