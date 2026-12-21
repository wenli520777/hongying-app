/* 红鹰联盟 个人主页 v1（1.0.0.86 任务之二：照个人主页样板做进正式版）
   样板：~/workspace/your_files/ge-ren-zhu-ye-yang-ban/ge-ren-zhu-ye-yang-ban.html（82号 haishangbaoge）
   入口：联盟动态帖子点头像(.dt-av)/名字(.dt-nm)；事件委托（capture）接线，不改 dongtai-v1.js。
   页面：全屏页，照 monicang .mc-page/.mc-back 口径（全屏、统一返回箭头‹、HY58Back 返回栈逐层退，
   边缘滑动由 social-v58 的全局手势接管 HY58Back，无需本文件另写）。
   本文件自包含：CSS+渲染+接线；index.html 只加一行 <script>（由上层统一加），不改顶栏、不加其他入口。
   数据口径：
   - 成员/头像/签名/勋章：/api/members（social-v58.js:620 同口径）；头像优先服务端记录，见 MIRROR_AVATAR。
   - 动态：/api/posts 分页拉取后按作者过滤；服务端无付费帖字段（publicPost 无 paid 标记），仍防一手 paid/isPaid/price。
   - 模拟仓：monicang 别人版管线（window.__mcData.loadFriendData → /api/sim/user，statsOf/wareView 同口径）；
     镜像号（81/82/83/88）服务端无模拟仓流水时，显示他自己的空仓状态，不拉 1 号仓顶替（用户 2026-12-07 定）。
   - 粉丝/关注：服务端无粉丝/关注列表接口（只有“我关注谁”sim_follows），数量未知显示“0”（0粉丝/0关注），列表没数显示0，不写“暂无”，不编假人。
   - 发文通知提醒：服务端无按作者订阅接口，只存本地 localStorage（hongying-profile-notify-v1），默认关。
   - 勋章：MEDAL_POOL/MEDAL_BEST_ORDER 逐字抄 social-v58.js:902/923（MEDAL_FALLBACK 与最佳顺序），并集成员真实已获勋章；
     每号按账号种子固定随机 4–8 枚，不含创世勋章（m0），每次打开一样，不编新勋章名。
   - 四个镜像号的姓名/签名：照样板 MIRROR_ACCOUNTS 原样（81 李子蘸盐/82 haishangbaoge/83 晚舟夕照/88 wufantouzi），
     加入日期按本App注册日期（2026年12月）展示，用户2026-12-07定，不用原平台加入日期。注意：服务端 88 号 display_name 为“饭式转移”，此处按用户 12-07 定版
     （与原平台同步）显示 wufantouzi；如用户改主意要回 饭式转移，改 MIRROR_ACCOUNTS 一行即可。
   - 头像本地兜底：81/82/83 号原平台头像已拷进 assets/avatars-real/（acct81-avatar-256.jpg、avatar82.jpg、
     acct83-avatar-256.jpg，与 server/ 下原图同 md5），只在服务端记录无头像时用；88 号无原图，走服务端记录/字头像。
   - 金额与仓位默认 ****（照 monicang MC_MASK/隐藏金额口径），眼睛开关切换；胜率/涨跌幅照常显示。
   - 好友详情先显缓存（2026-12-07）：成员/帖子存本地（hongying-profile-members-v1 / hongying-profile-posts-v1，
     复用本文件 lsGet/lsSet），进页先显旧数据、后台刷新成功再换新，失败留旧数据+提示；首次无缓存才显示空状态。
   - 个人主页整页先显缓存（2026-12-07）：模拟仓也一样，模拟仓存本地（hongying-profile-sim-v1），切到模拟仓栏先显
     上次的仓，刷新成功换新、失败留旧仓；头像/签名/勋章/动态数随成员/帖子缓存先显。
   - 封面：样板顶部的封面图是样板内嵌 AI 占位图，App 内无对应资产，正式版不做封面，顶栏用 .mc-head 同款返回栏。 */
(function(){
"use strict";
if (window.__HY_PROFILE__) return; window.__HY_PROFILE__ = true;

var API = "https://api.wenzi520777.dpdns.org";
var ONL_LS = "hongying-online-v1", NOTIFY_LS = "hongying-profile-notify-v1", MEMBERS_LS = "hongying-profile-members-v1", POSTS_LS = "hongying-profile-posts-v1", SIM_LS = "hongying-profile-sim-v1", POSTCNT_LS = "hongying-profile-postcounts-v1"; /* 动态真实总数单独小缓存(2026-12-21),帖子大缓存写失败也不丢总数 */
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function lsGet(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
/* 缓存瘦身(2026-12-21):成员头像dataURL/帖子全文整包存localStorage超限静默失败,
   动态数每次重进回落旧缓存19条再拉到90。缓存只存骨架+首屏20条,总数另存小键。 */
function slimMemberForCache(u){
  if (!u || typeof u !== "object") return u;
  var o = {};
  Object.keys(u).forEach(function(k){
    var v = u[k];
    if (typeof v === "string" && (v.indexOf("data:") === 0 || v.length > 2048)) return;
    if (k === "raw" || k === "sync_data" || k === "syncData") return;
    o[k] = v;
  });
  return o;
}
function saveMembersCache(list){
  if (lsSet(MEMBERS_LS, { at: membersLoadedAt, list: (list || []).map(slimMemberForCache) })) return true;
  var mini = (list || []).map(function(u){ var o = {}; ["acct","name","display_name","signature","postCount","post_count"].forEach(function(k){ if (u[k] !== undefined) o[k] = u[k]; }); return o; });
  return lsSet(MEMBERS_LS, { at: membersLoadedAt, list: mini });
}
function cachedPostTotal(acct){
  var m = lsGet(POSTCNT_LS, {});
  return (m && typeof m[String(acct)] === "number") ? m[String(acct)] : null;
}
function savePostTotal(acct, total){
  if (typeof total !== "number") return;
  var m = lsGet(POSTCNT_LS, {}); m[String(acct)] = total; lsSet(POSTCNT_LS, m);
}
function myToken(){ var o = lsGet(ONL_LS, {}); return o.token || ""; }
function myAcct(){ var o = lsGet(ONL_LS, {}); if (o.acct != null) return String(o.acct); if (o.user && o.user.acct != null) return String(o.user.acct); return ""; }
function api(path, opt){
  opt = opt || {};
  var headers = { "Content-Type": "application/json" };
  var tk = myToken();
  if (tk) headers["Authorization"] = "Bearer " + tk;
  var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var timer = ctl ? setTimeout(function(){ ctl.abort(); }, 30000) : null;
  return fetch(API + path, { method: opt.method || "GET", headers: headers,
    body: opt.body ? JSON.stringify(opt.body) : undefined, signal: ctl ? ctl.signal : undefined })
    .then(function(r){ if (timer) clearTimeout(timer); return r.json(); })
    .catch(function(){ if (timer) clearTimeout(timer); return { ok: false, error: "网络不通，请检查网络后再试" }; });
}

/* 操作栏图标(104修复):样板为SVG同线宽同高,103误留unicode字形(↗细长/💬大/♥小,安卓渲染不一致) */
function pfActIco(kind, liked){
  var c = 'width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  if (kind === "share") return '<svg ' + c + '><path d="M7 22c0-6.5 4.8-10 13-10"/><path d="M15 7l5 5-5 5"/></svg>';
  if (kind === "cmt") return '<svg ' + c + '><path d="M8 6h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H13l-6 5v-5H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>';
  if (kind === "eye") return '<svg ' + c + '><path d="M4 16s4-7 12-7 12 7 12 7-4 7-12 7S4 16 4 16z"/><circle cx="16" cy="16" r="3.2"/></svg>';
  return '<svg ' + c + '><path d="M16 25S6 19.3 6 12.8C6 9.3 8.4 7 11.2 7c1.9 0 3.7 1 4.8 2.6C17.1 8 18.9 7 20.8 7 23.6 7 26 9.3 26 12.8 26 19.3 16 25 16 25z"' + (liked ? ' fill="currentColor"' : '') + '/></svg>';
}
function toast(msg){
  var t = $("hy58-toast");
  if (!t){ t = document.createElement("div"); t.id = "pf-toast"; t.className = "pf-toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._tm); t._tm = setTimeout(function(){ t.classList.remove("show"); }, 2000);
}
/* 刷新失败提示（2026-12-07 好友页先显缓存）：同一页只提示一次；有旧数据就说显示上次的数据，没旧数据就说稍后再试 */
function failToast(st, hasCache){
  if (!st || st.staleToastShown) return;
  st.staleToastShown = true;
  toast(hasCache ? "刷新失败，显示的是上次的数据" : "刷新失败，请稍后再试");
}
function backPush(fn){ if (window.HY58Back) window.HY58Back.push(fn); }
function backRemove(fn){ if (window.HY58Back) window.HY58Back.remove(fn); }
function backPop(){ if (window.HY58Back) return window.HY58Back.pop(); return false; }
function fmtInt(n){ n = Number(n) || 0; return (n < 0 ? "-" : "") + Math.abs(Math.round(n)).toLocaleString("en-US"); }
function fmtMoney(n){ n = Number(n) || 0; return (n < 0 ? "-" : "") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function sgnMoney(n){ n = Number(n) || 0; return (n >= 0 ? "+" : "-") + fmtMoney(Math.abs(n)); }
function fmtPrice(v){ v = Number(v); if (!isFinite(v) || v <= 0) return "暂缺"; if (v >= 10000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 }); return v.toFixed(2); }
function fmtTime(ts){ var d = new Date(Number(ts) || 0); function p2(n){ return (n < 10 ? "0" : "") + n; } var y = d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + "-" : ""; return y + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()); } /* 非今年加年份 */
function fmtDate(ts){ var d = new Date(Number(ts) || 0); function p2(n){ return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }

/* ---- 四个镜像账号（样板 MIRROR_ACCOUNTS；姓名/签名与原平台同步，加入日期按本App注册日期 2026年12月展示，用户2026-12-07定） ---- */
var MIRROR_ACCOUNTS = {
  "81": { name: "李子蘸盐", bio: "截断众流，随波逐浪", joined: "2026年12月" },
  "82": { name: "haishangbaoge", bio: "房产，btc，美股投资者， 摩根士丹利分析师", joined: "2026年12月" },
  "83": { name: "晚舟夕照", bio: "青泓基金清源一号", joined: "2026年12月" },
  "88": { name: "wufantouzi", bio: "微博、微信公众号： 午饭投资 世间数百年旧家无非积德，天下第一件好事还是读书 。“2025-2027 最重要的事定投crcl", joined: "2026年12月" }
};
/* ---- 原平台头像本地兜底（服务端记录无头像时用；88 号无原图） ---- */
var MIRROR_AVATAR = { "81": "avatars-real/acct81-avatar-256.jpg", "82": "avatars-real/avatar82.jpg", "83": "avatars-real/acct83-avatar-256.jpg" };

/* ---- 勋章池：逐字抄 social-v58.js:902 MEDAL_FALLBACK（m0 创世勋章挑选时排除） ---- */
var MEDAL_POOL = [
  { id: "m0", name: "创世勋章", img: "assets/medal-genesis-v30c.webp" }, { id: "m1", name: "初露锋芒", img: "assets/medal-sword-v30c.webp" }, { id: "m2", name: "防骗达人", img: "assets/medal-shield-v30c.webp" },
  { id: "m3", name: "火眼金睛", img: "assets/medal-eye-v30c.webp" }, { id: "m4", name: "七日不辍", img: "assets/medal-flame-v30c.webp" }, { id: "q5", name: "百题斩", img: "assets/medal-book-v30c.webp" },
  { id: "q6", name: "千题王", img: "assets/medal-crown-v30c.webp" }, { id: "m5", name: "初学乍练", img: "assets/medal-sprout-v30c.webp" }, { id: "m6", name: "日积月累", img: "assets/medal-hourglass-v30c.webp" },
  { id: "m7", name: "百炼成钢", img: "assets/medal-anvil-v30c.webp" }, { id: "m8", name: "常来常往", img: "assets/medal-steps-v30c.webp" }, { id: "t5", name: "老朋友", img: "assets/medal-heart-v30c.webp" },
  { id: "qq1", name: "时尚达人", img: "assets/medal-hanger-v30c.webp" }, { id: "qq2", name: "衣橱满满", img: "assets/medal-wardrobe-v30c.webp" }, { id: "qq3", name: "百变星君", img: "assets/medal-mask-v30c.webp" },
  { id: "tool1", name: "慧眼识珠", img: "assets/medal-pearl-v30c.webp" }, { id: "tool2", name: "定投小能手", img: "assets/medal-chart-v30c.webp" }, { id: "tool3", name: "周期观察者", img: "assets/medal-cycle-v30c.webp" },
  { id: "tool4", name: "精打细算", img: "assets/medal-abacus-v30c.webp" }, { id: "tool5", name: "红鹰守望者", img: "assets/medal-eagle-v30c.webp" }, { id: "tool6", name: "复利先行者", img: "assets/medal-tree-v30c.webp" },
  { id: "medalGold", name: "金鹰勋章", img: "assets/medal-goldeagle-v30c.webp" }
];
/* ---- 勋章最佳顺序：逐字抄 social-v58.js:923 MEDAL_BEST_ORDER ---- */
var MEDAL_BEST_ORDER = ["m0",
  "q6","q5","m3","m2","m4","m1",
  "t5","m8","m7","m6","m5",
  "qq3","qq2","qq1",
  "tool5","tool1","tool3","tool4","tool6","tool2",
  "medalGold"];
function medalRank(m){
  var id = m && m.id;
  if (!id && m && m.name){ for (var i = 0; i < MEDAL_POOL.length; i++){ if (MEDAL_POOL[i].name === m.name){ id = MEDAL_POOL[i].id; break; } } }
  var r = MEDAL_BEST_ORDER.indexOf(id);
  return r < 0 ? 999 : r;
}
function seededRandom(seed){
  var s = seed;
  return function(){ s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function hashSeed(acct){
  var s = String(acct || "0"), h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h || 1;
}
function pickMedals(acct, earned){
  /* 池 =  canonical 勋章（除创世）∪ 该号服务端真实已获勋章（除创世）；按账号种子固定随机 4–8 枚，最佳顺序在前；
     2026-12-07 创始号全满：服务端实获已覆盖全部（除创世外）时全显，不再随机抽；创世在最前 */
  var pool = [], seen = {}, hasGenesis = false;
  MEDAL_POOL.forEach(function(m){ if (m.id === "m0" || m.name === "创世勋章") return; pool.push({ id: m.id, name: m.name, img: m.img }); if (m.id) seen[m.id] = true; if (m.name) seen[m.name] = true; });
  (earned || []).forEach(function(m){
    if (!m || !m.name) return;
    if (m.id === "m0" || m.name === "创世勋章"){ hasGenesis = true; return; }
    if ((m.id && seen[m.id]) || (m.name && seen[m.name])) return;
    seen[k] = true;
    var img = m.img || "";
    if (!img){ for (var i = 0; i < MEDAL_POOL.length; i++){ if ((m.id && MEDAL_POOL[i].id === m.id) || MEDAL_POOL[i].name === m.name){ img = MEDAL_POOL[i].img; break; } } }
    if (m.id) seen[m.id] = true; if (m.name) seen[m.name] = true;
    pool.push({ id: m.id || "", name: m.name, img: img });
  });
  var poolSize = MEDAL_POOL.filter(function(m){ return m.id !== "m0" && m.name !== "创世勋章"; }).length;
  var earnedSize = (earned || []).filter(function(m){ return m && m.name && m.id !== "m0" && m.name !== "创世勋章"; }).length;
  if (earnedSize >= poolSize){
    var all = pool.slice().sort(function(a, b){ return medalRank(a) - medalRank(b); });
    if (hasGenesis) all.unshift({ id: "m0", name: "创世勋章", img: "assets/medal-genesis-v30c.webp" });
    return all;
  }
  var rnd = seededRandom(hashSeed(acct));
  var count = 4 + Math.floor(rnd() * 5);
  var idx = pool.map(function(_, i){ return i; });
  for (var i = idx.length - 1; i > 0; i--){ var j = Math.floor(rnd() * (i + 1)); var t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
  return idx.slice(0, Math.min(count, pool.length)).map(function(i){ return pool[i]; })
    .sort(function(a, b){ return medalRank(a) - medalRank(b); });
}

/* ---- 头像统一口径（照 dongtai-v1.js avPickOf/avBgOf、社会-v58 同规则抄）：自定义照片 > QQ秀 > 名字字；
   有图底色统一 #22345c，字头像底色=个人页预设色，没给预设按账号哈希色兜底 ---- */
var AV_BG = "#22345c";
var AV_PRESETS = ["#c93324", "#2f6fd0", "#d99a26", "#3d4b63"];
var AVCOLORS = ["#1f6fd0","#2fa05a","#d0831f","#c23a6e","#3a8ea5","#8a6d2f","#5b7fd0","#6e9c4f","#9c6ee0","#7a2fd0"];
function avColor(acct){ var s = String(acct || "0"), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return AVCOLORS[h % AVCOLORS.length]; }
function avPickOf(f){
  if (!f) return { src: "", qq: false };
  var mode = f.avatarMode || "", img = f.avatarImg || "", qq = f.qqImg || f.charImg || f.qq_img || "";
  if (String(f.acct) === String(myAcct())){
    var m = lsGet("hongying-member-v1", null);
    if (m && m.avatarMode){ mode = m.avatarMode; img = m.avatarImg || img; if (m.avatarChar) qq = m.avatarChar; }
    if (!qq){ var q = lsGet("wo-de-yang-ban-v4", null); if (q && q.equipped && q.equipped.charImg) qq = q.equipped.charImg; }
  }
  if (f.avatarImgAdmin) return { src: f.avatarImgAdmin, qq: false };
  if (f.avatar && /^avatar-\d{3}\.webp$/.test(f.avatar)) return { src: "avatars-real/" + f.avatar, qq: false };
  if (mode === "photo" && img) return { src: img, qq: false };
  if (mode === "qq" && qq) return { src: qq, qq: true };
  if (mode === "preset") return { src: "", qq: false };
  if (img) return { src: img, qq: false };
  if (f.avatar) return { src: /^(data:|https?:|assets\/|avatars-real\/)/.test(f.avatar) ? f.avatar : "avatars-real/" + f.avatar, qq: false };
  if (qq) return { src: qq, qq: true };
  /* 服务端无头像：镜像号用原平台头像原图兜底（已拷进 assets/avatars-real/） */
  var fb = MIRROR_AVATAR[String(f.acct) || ""];
  if (fb) return { src: fb, qq: false };
  return { src: "", qq: false };
}
function avBgOf(f, pick){
  if (pick && pick.src) return AV_BG;
  var p = -1;
  if (f){
    if (typeof f.avatarPreset === "number") p = f.avatarPreset;
    else if (typeof f.avatar === "number") p = f.avatar;
    if (String(f.acct) === String(myAcct())){
      var m = lsGet("hongying-member-v1", null);
      if (m && typeof m.avatarPreset === "number") p = m.avatarPreset;
    }
  }
  if (p >= 0 && p < AV_PRESETS.length) return AV_PRESETS[p];
  return avColor(f && f.acct);
}
function avHTML(f, size){
  var pick = avPickOf(f);
  var bg = avBgOf(f, pick);
  var ch = esc(String((f && f.name) || "鹰").slice(0, 1));
  var img = pick.src ? '<img class="' + (pick.qq ? "qq" : "ph") + '" src="' + esc(pick.src) + '" alt="" onerror="this.style.display=\'none\'">' : "";
  return '<span class="pf-av"' + (f && String(f.acct) === myAcct() ? ' data-self="1"' : '') + ' style="width:' + size + 'px;height:' + size + 'px;background:' + bg + ';font-size:' + Math.round(size * 0.42) + 'px">' + ch + img + "</span>";
}
function medalImgHTML(m, size){
  if (m.img) return '<img src="' + esc(m.img) + '" alt="' + esc(m.name) + '" style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;object-fit:cover;display:block" onerror="this.outerHTML=\'<span style=&quot;font-size:15px;color:#d9a441&quot;>◆</span>\'">';
  return '<span style="font-size:15px;color:#d9a441">◆</span>';
}

/* ---------- 样式（照样板逐项搬，颜色走 App 主题变量 --bg/--panel/--ink/--line/--muted） ---------- */
var PF_CSS = ""
+ ".pf-page{position:fixed;inset:0;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;z-index:9400}\n"
+ ".pf-page[hidden]{display:none!important}\n"
+ ".pf-layer[hidden]{display:none!important}\n"
+ ".pf-pagewrap{max-width:480px;margin:0 auto;padding:10px 12px 34px}\n"
+ ".pf-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:10px 0;background:var(--bg)}\n"
+ ".pf-back{flex:none;width:44px;height:44px;margin-left:-8px;display:flex;align-items:center;justify-content:center;color:var(--ink);font-size:26px;line-height:1;background:none;border:none;cursor:pointer}\n"
+ ".pf-title{font-size:19px;font-weight:800}\n"
+ ".pf-sub{font-size:12px;color:var(--muted)}\n"
+ ".pf-profile{padding:2px 4px 0}\n"
+ ".pf-avatar-row{display:flex;align-items:flex-end;position:relative;z-index:4}\n"
+ ".pf-av{border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex:none;position:relative;overflow:hidden}\n"
+ ".pf-av img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}\n"
+ ".pf-av img.qq{object-position:50% 0}\n"
+ ".pf-av img.ph{object-position:50% 50%}\n"
+ ".pf-avatar-big{border:3px solid var(--bg);background:var(--panel2)}\n"
+ ".pf-head-row{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}\n"
+ ".pf-actions-col{display:flex;flex-direction:column;align-items:flex-end;gap:10px;margin:0;padding-top:8px}\n" /* 2026-12-07 用户定:关注+推送放右上角,右对齐 */
+ ".pf-follow-btn{min-height:38px;padding:0 22px;border-radius:999px;font-size:15px;font-weight:600;background:#e5322d;color:#fff;border:0;cursor:pointer}\n"
+ ".pf-follow-btn.following{background:var(--panel2);color:var(--ink);border:1px solid var(--line);font-weight:500}\n"
+ ".pf-self-tag{min-height:38px;display:inline-flex;align-items:center;padding:0 16px;font-size:13px;color:var(--muted)}\n"
+ ".pf-notify-toggle{display:inline-flex;align-items:center;gap:8px;min-height:30px;cursor:pointer;background:transparent;border:0;padding:0;margin:0;box-shadow:none;-webkit-appearance:none;appearance:none}\n" /* 2026-12-20 用户令:去掉开关外层灰框(button默认底),只留开关本身 */
+ ".pf-notify-label{font-size:13px;font-weight:600;color:#fff;white-space:nowrap;background:#5b6470;border-radius:999px;padding:7px 13px}\n"
+ ".pf-notify-toggle[aria-checked=\"true\"] .pf-notify-label{background:#2563eb}\n"
+ ".pf-notify-switch{width:60px;height:30px;border-radius:999px;flex:none;position:relative;background:#5b6470;transition:background .2s}\n"
+ ".pf-notify-switch::before{content:\"关\";position:absolute;top:50%;right:11px;transform:translateY(-50%);font-size:13px;font-weight:600;color:#fff}\n"
+ ".pf-notify-toggle[aria-checked=\"true\"] .pf-notify-switch::before{content:\"开\";right:auto;left:11px}\n"
+ ".pf-notify-switch::after{content:\"✕\";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;color:#5b6470;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;transition:transform .2s,color .2s}\n"
+ ".pf-notify-toggle[aria-checked=\"true\"] .pf-notify-switch{background:#2563eb}\n"
+ ".pf-notify-toggle[aria-checked=\"true\"] .pf-notify-switch::after{content:\"✓\";transform:translateX(30px);color:#2563eb}\n"
+ "html[data-theme=\"dark\"] .pf-notify-label{background:#2e3746}\n" /* 2026-12-07 黑夜底色:关态灰太亮,改深灰 */
+ "html[data-theme=\"dark\"] .pf-notify-switch{background:#2e3746}\n"
+ ".pf-name-row{display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap}\n"
+ ".pf-name{font-size:23px;font-weight:700;letter-spacing:.2px}\n"
+ ".pf-bio{margin-top:9px;font-size:15px;line-height:1.55;color:var(--ink)}\n"
+ ".pf-joined{margin-top:10px;font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px}\n"
+ ".pf-medal-row{display:flex;align-items:center;gap:9px;margin-top:12px;min-height:48px;flex-wrap:wrap;cursor:pointer} /* 2026-12-07 Q1:6枚以上换行,不裁共N枚 */\n"
+ ".pf-medal-chip{width:42px;height:42px;min-height:42px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid rgba(217,164,65,.45);background:radial-gradient(circle at 32% 28%,#2e3542,#171b22 72%);overflow:hidden}\n"
+ ".pf-medal-chip img{width:42px;height:42px;border-radius:50%;object-fit:cover;display:block}\n"
+ ".pf-medal-more{font-size:13px;color:var(--muted);margin-left:2px;white-space:nowrap}\n"
+ ".pf-medal-best{border-color:#d9a441;box-shadow:0 0 0 1px rgba(217,164,65,.35),0 0 14px rgba(217,164,65,.18)}\n"
+ ".pf-medal-best-tag{font-size:10.5px;color:#d9a441;border:1px solid rgba(217,164,65,.55);border-radius:999px;padding:1px 7px;line-height:1.5}\n"
+ ".pf-stats{display:flex;gap:28px;margin-top:14px;padding-bottom:4px}\n"
+ ".pf-stat{display:flex;align-items:baseline;gap:6px;min-height:36px;text-align:left;background:none;border:none;padding:0}\n" /* 2026-12-07 黑夜底色:button默认灰底在黑夜格格不入,改透明,与动态一致 */
+ ".pf-stat b{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums}\n"
+ ".pf-stat span{font-size:13px;color:var(--muted)}\n"
+ "button.pf-stat:active{opacity:.55}\n"
+ ".pf-tabs{display:flex;margin-top:10px;border-bottom:1px solid var(--line)}\n"
+ ".pf-tab{flex:1;min-height:46px;font-size:16px;color:var(--muted);position:relative;font-weight:500;background:none;border:0;cursor:pointer}\n"
+ ".pf-tab.active{color:var(--ink);font-weight:700}\n"
+ ".pf-tab.active::after{content:\"\";position:absolute;left:50%;transform:translateX(-50%);bottom:-1px;width:34px;height:3px;border-radius:2px;background:#e5322d}\n"
+ ".pf-feed-head{display:flex;justify-content:space-between;align-items:center;padding:12px 4px 2px;font-size:13px;color:var(--muted)}\n"
+ ".pf-post{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px}\n"
+ ".pf-post-head{display:flex;align-items:center;gap:10px}\n"
+ ".pf-post-who{flex:1;min-width:0}\n"
+ ".pf-post-name{font-size:15.5px;font-weight:600}\n"
+ ".pf-post-time{font-size:12.5px;color:var(--muted);margin-top:2px}\n"
+ ".pf-post-text{font-size:15.5px;line-height:1.65;margin-top:10px;white-space:pre-line;word-break:break-word}\n"
+ ".pf-post-text.clamped{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}\n"
+ ".pf-expand-btn{color:#f06423;font-size:15px;min-height:36px;padding:2px 6px 2px 0;background:none;border:0;cursor:pointer}\n"
+ ".pf-imgs{display:grid;gap:5px;margin-top:12px;grid-template-columns:repeat(3,1fr)}\n"
+ ".pf-imgs.n1{grid-template-columns:1fr}\n"
+ ".pf-imgs.n2{grid-template-columns:repeat(2,1fr)}\n"
+ ".pf-tile{border-radius:8px;overflow:hidden;position:relative;aspect-ratio:1/1;background:var(--panel2);border:0;padding:0;cursor:pointer}\n"
+ ".pf-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}\n"
+ ".pf-stock{display:block;width:100%;text-align:left;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7;margin-top:12px;color:var(--ink)}\n"
+ ".pf-stock .r1{display:flex;gap:6px;align-items:center;flex-wrap:wrap}\n"
+ ".pf-stock .sn{font-weight:800}\n"
+ ".pf-stock .cd{color:var(--muted)}\n"
+ ".pf-stock .chg{font-weight:800}\n"
+ ".pf-post-actions{display:flex;align-items:center;margin-top:8px;gap:8px}\n"
+ ".pf-act{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;color:var(--muted);font-size:15px;min-height:56px;font-variant-numeric:tabular-nums;background:var(--chip,#182540);border:0;border-radius:999px;cursor:pointer;padding:8px 0}\n"
+ ".pf-act.liked{color:#e5322d}\n"
+ ".pf-act .pf-act-ico{width:32px;height:32px;flex:none;display:inline-flex;align-items:center;justify-content:center}.pf-act .pf-act-ico svg{display:block}\n" /* 2026-12-20晚 用户选D档特大+胶囊底:图标32px整格胶囊,三格等宽居中 */
+ ".pf-feed-end{text-align:center;color:var(--muted);font-size:12.5px;padding:20px 0 34px}\n"
+ ".pf-morebtn{width:100%;min-height:48px;background:var(--panel);border:1px solid var(--line);border-radius:14px;color:var(--ink);font-size:15px;font-weight:800;cursor:pointer;margin:4px 0 12px}\n"
+ ".pf-pfwrap{padding:14px 4px 34px}\n"
+ ".pf-pfcard{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px}\n"
+ ".pf-pfstats{display:flex;gap:12px}\n"
+ ".pf-pfstat{flex:1}\n"
+ ".pf-pfstat .k{font-size:12.5px;color:var(--muted)}\n"
+ ".pf-pfstat .v{font-size:24px;font-weight:800;margin-top:5px;font-variant-numeric:tabular-nums;letter-spacing:.2px}\n"
+ ".pf-pfstat .v.red{color:var(--up-t,#e5322d)}\n"
+ ".pf-pfstat .v.grn{color:var(--down-t,#0a9e63)}\n"
+ ".pf-pfnote{margin-top:12px;font-size:12px;color:var(--muted)}\n"
+ ".pf-rate3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-top:4px}\n"
+ ".pf-rcell{border:1px solid var(--line);border-radius:13px;padding:11px 4px;text-align:center;min-width:0}\n"
+ ".pf-rcell .k{font-size:11.5px;color:var(--muted)}\n"
+ ".pf-rcell .v{font-size:19px;font-weight:800;margin:5px 0 2px;font-variant-numeric:tabular-nums;white-space:nowrap}\n"
+ ".pf-rcell .v.red{color:var(--up-t,#e5322d)}\n"
+ ".pf-rcell .v.grn{color:var(--down-t,#0a9e63)}\n"
+ ".pf-rcell .a{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}\n"
+ ".pf-winrow{display:flex;justify-content:space-between;font-size:14px;padding:9px 2px 0}\n"
+ ".pf-bar{height:5px;border-radius:3px;background:var(--panel2);margin-top:7px;width:140px;max-width:42vw}\n"
+ ".pf-bar i{display:block;height:100%;border-radius:3px;background:#d4af37}\n"
+ ".pf-hold-sub{font-size:11.5px;color:var(--muted);margin-top:3px;font-variant-numeric:tabular-nums}\n"
+ ".pf-pftitle{font-size:16px;font-weight:700;margin:22px 0 10px;display:flex;align-items:center;justify-content:space-between;gap:10px}\n"
+ ".pf-pftitle .pf-sub2{font-size:12px;color:var(--muted);font-weight:400}\n"
+ ".pf-pftitle-right{display:inline-flex;align-items:center;gap:8px}\n"
+ ".pf-eye{width:36px;height:36px;min-height:36px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;background:var(--panel2);border:1px solid var(--line);color:var(--muted);font-size:17px;cursor:pointer}\n"
+ ".pf-secret{font-variant-numeric:tabular-nums;letter-spacing:1px}\n"
+ ".pf-hold{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:13px 14px;margin-bottom:9px}\n"
+ ".pf-hold-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}\n"
+ ".pf-hold-name{font-size:15.5px;font-weight:600}\n"
+ ".pf-hold-name small{color:var(--muted);font-weight:400;font-size:12px;margin-left:6px}\n"
+ ".pf-hold-pct{font-size:16.5px;font-weight:800;font-variant-numeric:tabular-nums}\n"
+ ".pf-hold-pct.up{color:var(--up-t,#e5322d)}\n"
+ ".pf-hold-pct.dn{color:var(--down-t,#0a9e63)}\n"
+ ".pf-hold-grid{display:flex;gap:8px;margin-top:9px}\n"
+ ".pf-hcell{flex:1;min-width:0}\n"
+ ".pf-hcell .k{font-size:11.5px;color:var(--muted);white-space:nowrap}\n"
+ ".pf-hcell .v{font-size:14px;margin-top:2px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n"
+ ".pf-hcell .v.up{color:var(--up-t,#e5322d)}\n"
+ ".pf-hcell .v.dn{color:var(--down-t,#0a9e63)}\n"
+ ".pf-trade{display:flex;align-items:center;gap:10px;padding:11px 2px;border-bottom:1px solid var(--line)}\n"
+ ".pf-trade:last-child{border-bottom:0}\n"
+ ".pf-tbadge{flex:none;font-size:12px;font-weight:700;width:40px;height:24px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center}\n"
+ ".pf-tbadge.buy{color:var(--up-t,#e5322d);background:rgba(229,50,45,.14)}\n"
+ ".pf-tbadge.sell{color:var(--down-t,#0a9e63);background:rgba(10,158,99,.13)}\n"
+ ".pf-tbadge.div{color:#d9a441;background:rgba(217,164,65,.13)}\n"
+ ".pf-pfempty{font-size:14px;color:var(--muted);padding:2px 0}\n"
+ ".pf-tmain{flex:1;min-width:0}\n"
+ ".pf-tmain .t1{font-size:14.5px;font-weight:600}\n"
+ ".pf-tmain .t2{font-size:12px;color:var(--muted);margin-top:1px;font-variant-numeric:tabular-nums}\n"
+ ".pf-tprice{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}\n"
+ ".pf-mkt{display:inline-block;min-width:15px;text-align:center;vertical-align:1px;font-size:11px;font-weight:700;border:1px solid var(--line);border-radius:4px;padding:0 3px;margin-right:4px;color:var(--muted)}\n"
+ ".pf-person-row{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid var(--line);cursor:pointer}\n"
+ ".pf-row-main{flex:1;min-width:0}\n"
+ ".pf-row-name{font-size:15.5px;font-weight:600}\n"
+ ".pf-row-bio{font-size:13px;color:var(--muted);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n"
+ ".pf-mini-follow{flex:none;min-height:32px;padding:0 16px;border-radius:999px;font-size:13.5px;font-weight:600;background:#e5322d;color:#fff;border:0;cursor:pointer}\n"
+ ".pf-mini-follow.on{background:var(--panel2);color:var(--ink);border:1px solid var(--line);font-weight:500}\n"
+ ".pf-layer{position:fixed;inset:0;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch;z-index:9410}\n"
+ ".pf-bar{position:sticky;top:0;z-index:6;background:var(--bg);display:flex;align-items:center;gap:6px;padding:10px 12px;border-bottom:1px solid var(--line)}\n"
+ ".pf-bar-title{font-size:16.5px;font-weight:700}\n"
+ ".pf-medal-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:16px 16px 8px}\n"
+ ".pf-medal-cell{display:flex;flex-direction:column;align-items:center;gap:7px;padding:6px 0 4px}\n"
+ ".pf-medal-cell .pf-medal-chip{width:54px;height:54px;min-height:54px;cursor:default}\n"
+ ".pf-medal-cell .pf-medal-chip img{width:54px;height:54px}\n"
+ ".pf-medal-cell .pf-m-name{font-size:12px;color:var(--muted);text-align:center;line-height:1.35}\n"
+ ".pf-cmt-title{font-size:15px;font-weight:700;padding:16px 16px 4px}\n"
+ ".pf-cmt{display:flex;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line)}\n"
+ ".pf-cmt-main{flex:1;min-width:0}\n"
+ ".pf-cmt-name{font-size:13.5px;color:var(--muted);font-weight:600}\n"
+ ".pf-cmt-text{font-size:14.5px;line-height:1.6;margin-top:3px;word-break:break-word}\n"
+ ".pf-cmt-meta{font-size:12px;color:var(--muted);margin-top:5px}\n"
+ ".pf-cmtrow{display:flex;gap:8px;padding:14px 16px 30px;align-items:center}\n"
+ ".pf-cmtrow input{flex:1;min-width:0;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--ink);font-size:15px;min-height:44px}\n"
+ ".pf-cmtrow button{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:#0e7fd6;color:#fff;font-size:14px;font-weight:800;cursor:pointer}\n"
+ ".pf-imgview{display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.92)}\n"
+ ".pf-imgview img{max-width:100%;max-height:100%;object-fit:contain;display:block}\n"
+ ".pf-imgx{position:fixed;top:calc(10px + env(safe-area-inset-top));right:12px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:20px;border:0;cursor:pointer;z-index:2}\n"
+ ".pf-toast{position:fixed;left:50%;bottom:34px;transform:translateX(-50%) translateY(20px);background:var(--ink);color:var(--bg);font-size:14px;padding:10px 18px;border-radius:999px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:9500;border:1px solid var(--line);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}\n"
+ ".pf-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}\n";
function injectCSS(){
  if ($("pf-style")) return;
  var st = document.createElement("style"); st.id = "pf-style"; st.textContent = PF_CSS;
  (document.head || document.documentElement).appendChild(st);
}

/* ---------- 页面骨架 ---------- */
var profileStack = []; /* 嵌套打开：每层一个 state，返回逐层退 */
var membersCache = [], membersLoadedAt = 0, membersLastOk = true;
/* 好友详情先显缓存（2026-12-07）：members 上次成功拉取后存本地，冷启动也能立刻显示旧数据 */
try{ var _pm = lsGet(MEMBERS_LS, null); if (_pm && Array.isArray(_pm.list) && _pm.list.length){ membersCache = _pm.list; membersLoadedAt = _pm.at || 0; } }catch(e){}
var quoteCache = {}, imgCache = {};
function ensurePage(){
  var p = $("hy-profile-page");
  if (p) return p;
  injectCSS();
  p = document.createElement("div");
  p.className = "pf-page"; p.id = "hy-profile-page"; p.hidden = true;
  p.innerHTML = '<div class="pf-pagewrap">'
    + '<div class="pf-head"><button class="pf-back" id="pf-back" aria-label="返回">‹</button>'
    + '<div><div class="pf-title" id="pf-title">个人主页</div></div></div>'
    + '<div id="pf-body"></div></div>'
    + '<div class="pf-layer" id="pf-layer-list" hidden></div>'
    + '<div class="pf-layer" id="pf-layer-medals" hidden></div>'
    + '<div class="pf-layer" id="pf-layer-detail" hidden></div>'
    + '<div class="pf-layer pf-imgview" id="pf-layer-img" hidden></div>';
  document.body.appendChild(p);
  $("pf-back").addEventListener("click", function(){ backPop(); });
  return p;
}
var membersInflight = null;
function loadMembers(force){
  /* 缓存优先后台刷新(2026-12-21):进页先显缓存,每进必后台拉新(旧5分钟口径会把旧动态数留住),并发只发一轮 */
  if (membersInflight) return membersInflight;
  membersInflight = api("/api/members").then(function(d){
    membersInflight = null;
    var list = (d && (d.members || d.list || d.users)) || null;
    if (Array.isArray(list)){
      membersCache = list; membersLoadedAt = Date.now(); membersLastOk = true;
      saveMembersCache(list);
      list.forEach(function(u){ var pc = (typeof u.postCount === "number" ? u.postCount : u.post_count); if (typeof pc === "number") savePostTotal(u.acct, pc); });
    } else {
      membersLastOk = false; /* 刷新失败：留着旧缓存，不清空 */
    }
    return membersCache;
  }).catch(function(){ membersInflight = null; membersLastOk = false; return membersCache; });
  return membersInflight;
}
function memberOf(acct){
  for (var i = 0; i < membersCache.length; i++) if (String(membersCache[i].acct) === String(acct)) return membersCache[i];
  return null;
}
function normMemberLite(u){
  if (!u) return null;
  return {
    acct: String(u.acct != null ? u.acct : (u.account || "")),
    name: u.name || u.display_name || "",
    signature: (typeof u.signature === "string" ? u.signature.trim().slice(0, 30) : ""),
    avatar: u.avatar || "", avatarMode: u.avatarMode || "", avatarImg: u.avatarImg || "",
    avatarImgAdmin: u.avatarImgAdmin || "", qqImg: u.qqImg || u.charImg || u.qq_img || "",
    avatarPreset: (typeof u.avatarPreset === "number" ? u.avatarPreset : (typeof u.avatar === "number" ? u.avatar : -1)),
    gender: u.gender || "",
    postCount: (typeof u.postCount === "number" ? u.postCount : (typeof u.post_count === "number" ? u.post_count : null)),
    medals: Array.isArray(u.medals) ? u.medals.map(function(m){ if (typeof m === "string") return { id: "", name: m }; return { id: m.id || "", name: m.name || m.id || "", img: m.img || "" }; }).filter(function(m){ return m.name; }) : []
  };
}
/* 会员记录 + 帖子作者提示 + 镜像号样板表合并：镜像号姓名/签名以样板表为准（与原平台同步），加入日期按本App注册日期展示（用户2026-12-07定） */
function resolveMember(acct, authorHint){
  var m = normMemberLite(memberOf(acct));
  var a = authorHint || {};
  var base = m || {
    acct: String(acct), name: a.name || ("账号" + acct), signature: "",
    avatar: a.avatar || "", avatarMode: a.avatarMode || "", avatarImg: a.avatarImg || "",
    avatarImgAdmin: a.avatarImgAdmin || "", qqImg: a.qqImg || "", avatarPreset: (typeof a.avatarPreset === "number" ? a.avatarPreset : -1),
    gender: a.gender || "", medals: []
  };
  if (!m){
    if (a.name) base.name = a.name;
  }
  var mir = MIRROR_ACCOUNTS[String(acct)];
  if (mir){
    base.name = mir.name;
    base.signature = mir.bio;
    base.joined = mir.joined;
    base.isMirror = true;
  } else {
    base.joined = null;
  }
  return base;
}
function myFollows(){
  var mc = window.__mcData;
  if (mc && mc.getFollows) { try{ return mc.getFollows().map(String); }catch(e){} }
  return (curState() && curState().myFollows) || [];
}
function curState(){ return profileStack.length ? profileStack[profileStack.length - 1] : null; }
function isSelf(acct){ var me = myAcct(); return !!me && String(acct) === String(me); }
function isFollowed(acct){ return myFollows().indexOf(String(acct)) >= 0; }
function refreshMyFollows(){
  var mc = window.__mcData;
  if (mc && mc.loadSummary) return mc.loadSummary().then(function(){ return myFollows(); }).catch(function(){ return myFollows(); });
  return api("/api/sim/members-summary").then(function(d){
    if (d && d.ok && Array.isArray(d.follows)){ var st = curState(); if (st) st.myFollows = d.follows.map(String); }
    return myFollows();
  }).catch(function(){ return myFollows(); });
}
function setFollow(acct, on){
  acct = String(acct);
  if (isSelf(acct)) return Promise.resolve(false);
  return api("/api/sim/follow", { method: "POST", body: { acct: Number(acct), on: !!on } }).then(function(d){
    if (d && d.ok && Array.isArray(d.follows)){ var st = curState(); if (st) st.myFollows = d.follows.map(String); }
    else {
      var st2 = curState(); if (st2){ st2.myFollows = st2.myFollows || []; var i = st2.myFollows.indexOf(acct); if (on && i < 0) st2.myFollows.push(acct); if (!on && i >= 0) st2.myFollows.splice(i, 1); }
    }
    // 先等关注关系刷新完成再返回，否则外层 renderProfile 会读到 monicang 旧的 FOLLOWS
    return refreshMyFollows().then(function(){ return on; });
  });
}
function notifyOn(acct){ var m = lsGet(NOTIFY_LS, {}); return !!m[String(acct)]; }
function setNotify(acct, on){
  var m = lsGet(NOTIFY_LS, {}); m[String(acct)] = !!on; lsSet(NOTIFY_LS, m); /* 本地先写,离线也能看开关态 */
  /* 2026-12-07 服务端推送:开关同步到服务端,服务端只推给开关ON的人(关注本身不推);服务端没写上就本地回滚 */
  return api("/api/notify-sub", { method: "POST", body: { author: Number(acct), on: !!on } }).then(function(d){
    if (d && d.ok) return true;
    var m2 = lsGet(NOTIFY_LS, {}); m2[String(acct)] = !on; lsSet(NOTIFY_LS, m2); return false;
  }).catch(function(){ var m2 = lsGet(NOTIFY_LS, {}); m2[String(acct)] = !on; lsSet(NOTIFY_LS, m2); return false; });
}
/* 打开个人页时以服务端开关为准同步一次(本地只作离线缓存);失败留本地态,不挡页面 */
function syncNotifyFromServer(acct){
  if (!acct || isSelf(acct)) return;
  api("/api/notify-subs").then(function(d){
    if (!d || !d.ok || !d.subs) return;
    var on = d.subs.map(String).indexOf(String(acct)) >= 0;
    var m = lsGet(NOTIFY_LS, {}); m[String(acct)] = on; lsSet(NOTIFY_LS, m);
    var nt = $("pf-notify");
    if (nt && nt.getAttribute("aria-checked") !== String(on)){
      nt.setAttribute("aria-checked", on ? "true" : "false");
      var lb = nt.querySelector(".pf-notify-label"); if (lb) lb.textContent = on ? "已开启" : "未开启";
    }
  }).catch(function(){});
}

/* ---------- 打开 / 关闭（返回栈逐层退） ---------- */
function openProfile(acct, authorHint, initTab){ /* initTab="pf" 时直接落在模拟仓栏（好友弹窗入口用） */
  acct = String(acct == null ? "" : acct);
  if (!acct) return;
  var pg = ensurePage();
  var hadMemberCache = membersCache.length > 0; /* 刷新失败时判断有没有旧数据可留 */
  var st = {
    acct: acct, member: resolveMember(acct, authorHint),
    posts: [], postsBefore: 0, postsDone: false, postsShown: 0, postsCapped: false, postsTotal: null,
    postsFromCache: false, postsFailed: false, staleToastShown: false,
    medals: pickMedals(acct, (resolveMember(acct, authorHint).medals || [])),
    tab: (initTab === "pf" ? "pf" : "feed"), mask: true, simLoaded: false, simPerson: null, simAcct: null, simLabel: "",
    myFollows: myFollows(), detailPost: null, listType: null
  };
  /* 好友详情先显缓存（2026-12-07）：上次的帖子先顶上，刷新成功后再无缝换新，失败就留着旧帖子 */
  try{
    var _cp = lsGet(POSTS_LS, {}), _cached = _cp && _cp[acct];
    if (_cached && Array.isArray(_cached.posts) && _cached.posts.length){ st.posts = _cached.posts.slice(); st.postsFromCache = true; if (typeof _cached.total === "number") st.postsTotal = _cached.total; }
    /* 动态数秒显真实总数(2026-12-21):成员postCount/总数小缓存优先,不再先显缓存条数19再跳90 */
    var _ct = cachedPostTotal(acct);
    if (typeof _ct === "number") st.postsTotal = _ct;
    if (st.member && typeof st.member.postCount === "number") st.postsTotal = st.member.postCount;
  }catch(e){}
  st.closeFn = function(){ closeProfile(st); };
  profileStack.push(st);
  pg.hidden = false;
  pg.scrollTop = 0;
  backPush(st.closeFn);
  renderProfile(st);
  syncNotifyFromServer(acct); /* 2026-12-07 服务端推送:进个人页以服务端开关为准同步一次 */
  loadMembers().then(function(){
    var m2 = resolveMember(acct, authorHint);
    if (curState() === st){ st.member = m2; st.medals = pickMedals(acct, m2.medals || []); if (typeof m2.postCount === "number") st.postsTotal = m2.postCount; renderProfile(st); }
    if (!membersLastOk && curState() === st) failToast(st, hadMemberCache || st.postsFromCache);
  });
  loadAuthorPosts(st);
  refreshMyFollows().then(function(){ if (curState() === st) renderProfile(st); });
}
function closeProfile(st){
  var i = profileStack.indexOf(st);
  if (i < 0) return;
  profileStack.splice(i, 1);
  backRemove(st.closeFn);
  closeAllLayers();
  var pg = $("hy-profile-page");
  if (!profileStack.length){ if (pg) pg.hidden = true; return; }
  var top = curState();
  if (pg){ pg.hidden = false; pg.scrollTop = 0; }
  renderProfile(top);
}
function closeTopProfile(){
  var st = curState();
  if (st) closeProfile(st);
}
function closeAllLayers(){
  ["pf-layer-list", "pf-layer-medals", "pf-layer-detail", "pf-layer-img"].forEach(function(id){
    var el = $(id); if (el){ el.hidden = true; el.innerHTML = ""; }
  });
  backRemove(closeList); backRemove(closeMedals); backRemove(closeDetail); backRemove(closeImg);
}

/* ---------- 入口：动态帖子点头像/名字（事件委托 capture，不改 dongtai-v1.js） ---------- */
document.addEventListener("click", function(e){
  if (!e.target || !e.target.closest) return;
  var t = e.target.closest(".dt-av, .dt-nm");
  if (!t) return;
  var pg = $("hy-profile-page");
  if (pg && !pg.hidden && pg.contains(t)) return;
  var post = t.closest(".dt-post");
  if (!post) return;
  var acct = null;
  var mcdt = post.getAttribute("data-mcdt");
  if (mcdt) acct = mcdt;
  else {
    var pid = post.getAttribute("data-dtpost") || post.getAttribute("data-dtpostd");
    if (pid && window.__dongtai && window.__dongtai.posts){
      try{
        var list = window.__dongtai.posts() || [];
        for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(pid)){ acct = list[i].acct; break; }
      }catch(err){}
    }
  }
  if (!acct) return;
  e.stopPropagation();
  e.preventDefault();
  openProfile(String(acct));
}, true);

window.__hyProfile = { open: openProfile, close: closeTopProfile };
window.__hyPickMedals = pickMedals; /* 2026-12-07 好友弹窗勋章与个人主页同步用 */

function postsCountTxt(st){ /* 服务端真实total优先(/api/posts acct首屏+/api/members postCount,缓存小键秒显);无total才显已加载数并标注,不冒充总数 */
  if (typeof st.postsTotal === "number") return String(st.postsTotal);
  if (st.postsDone && !st.postsCapped) return String(st.posts.length);
  return st.posts.length ? st.posts.length + "+（已加载）" : "…";
}
/* ---------- 主渲染 ---------- */
function renderProfile(st){
  var pg = ensurePage();
  var m = st.member;
  $("pf-title").textContent = m.name || ("账号" + st.acct);
  var fans = "0", fol = "0";
  if (isSelf(st.acct) && st.myFollows) fol = String(st.myFollows.length);
  var postsCount = postsCountTxt(st);
  var followBtn;
  if (isSelf(st.acct)) followBtn = '<span class="pf-self-tag">这是你自己</span>';
  else followBtn = '<button type="button" class="pf-follow-btn' + (isFollowed(st.acct) ? " following" : "") + '" data-pffollow="' + esc(st.acct) + '" aria-pressed="' + (isFollowed(st.acct) ? "true" : "false") + '">' + (isFollowed(st.acct) ? "已关注" : "关注") + "</button>";
  var notif = notifyOn(st.acct);
  var medals = st.medals || [];
  var medalChips = medals.slice(0, 6).map(function(md, i){ /* 2026-12-07 用户定:行内最多展示6枚,多的进勋章墙 */
    return '<span class="pf-medal-chip' + (i === 0 ? " pf-medal-best" : "") + '" title="' + esc(md.name) + '">' + medalImgHTML(md, 42) + "</span>";
  }).join("");
  var h = '<div class="pf-profile">'
    + '<div class="pf-head-row"><div class="pf-avatar-row">' + avHTML(m, 86).replace('class="pf-av"', 'class="pf-av pf-avatar-big"') + '</div>'
    + '<div class="pf-actions-col">' + followBtn
    + (isSelf(st.acct) ? "" : '<button type="button" class="pf-notify-toggle" id="pf-notify" role="switch" aria-checked="' + (notif ? "true" : "false") + '" aria-label="发文通知提醒"><span class="pf-notify-label">' + (notif ? "已开启" : "未开启") + '</span><span class="pf-notify-switch" aria-hidden="true"></span></button>')
    + "</div></div>"
    + '<div class="pf-name-row"><span class="pf-name">' + esc(m.name || ("账号" + st.acct)) + "</span></div>"
    + (m.signature ? '<div class="pf-bio">' + esc(m.signature) + "</div>" : "")
    + (m.joined ? '<div class="pf-joined">' + esc(m.joined) + " 加入</div>" : "")
    + '<div class="pf-medal-row" id="pf-medal-row" role="button" tabindex="0" aria-label="查看全部勋章">' + medalChips
    + '<span class="pf-medal-more">共' + medals.length + "枚 ›</span></div>"
    + '<div class="pf-stats">'
    + '<button type="button" class="pf-stat" id="pf-stat-fans"><b>' + fans + "</b><span>粉丝</span></button>"
    + '<button type="button" class="pf-stat" id="pf-stat-fol"><b>' + fol + "</b><span>关注</span></button>"
    + '<div class="pf-stat"><b id="pf-stat-posts-n">' + postsCount + "</b><span>动态</span></div>"
    + "</div>"
    + '<div class="pf-tabs" role="tablist">'
    + '<button type="button" class="pf-tab' + (st.tab === "feed" ? " active" : "") + '" id="pf-tab-feed" role="tab" aria-selected="' + (st.tab === "feed" ? "true" : "false") + '">动态</button>'
    + '<button type="button" class="pf-tab' + (st.tab === "pf" ? " active" : "") + '" id="pf-tab-pf" role="tab" aria-selected="' + (st.tab === "pf" ? "true" : "false") + '">模拟仓</button>'
    + "</div>"
    + '<div id="pf-panel-feed"' + (st.tab === "feed" ? "" : " hidden") + "></div>"
    + '<div id="pf-panel-pf"' + (st.tab === "pf" ? "" : " hidden") + "></div>"
    + "</div>";
  $("pf-body").innerHTML = h;
  bindProfileHead(st);
  renderFeedPanel(st);
  if (st.tab === "pf") renderPfPanel(st);
}
function bindProfileHead(st){
  var fb = document.querySelector('[data-pffollow="' + st.acct + '"]');
  if (fb) fb.addEventListener("click", function(){
    if (!myToken()){ toast("登录后才能关注"); return; }
    var on = !isFollowed(st.acct);
    fb.disabled = true;
    setFollow(st.acct, on).then(function(){
      fb.disabled = false;
      renderProfile(st);
      toast(on ? ("已关注 " + st.member.name) : ("已取消关注 " + st.member.name));
    });
  });
  var nt = $("pf-notify");
  if (nt) nt.addEventListener("click", function(){
    var on = nt.getAttribute("aria-checked") !== "true";
    setNotify(st.acct, on).then(function(ok){
      if (!ok){
        nt.setAttribute("aria-checked", on ? "false" : "true");
        var lb2 = nt.querySelector(".pf-notify-label"); if (lb2) lb2.textContent = on ? "未开启" : "已开启";
        toast("同步失败，请稍后再试");
        return;
      }
      toast(on ? "已开启发文通知提醒，他发新帖会通知你" : "已关闭发文通知提醒");
    });
    nt.setAttribute("aria-checked", on ? "true" : "false");
    var lb = nt.querySelector(".pf-notify-label"); if (lb) lb.textContent = on ? "已开启" : "未开启";
  });
  var mr = $("pf-medal-row");
  if (mr){
    mr.addEventListener("click", function(){ openMedals(st); });
    mr.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); openMedals(st); } });
  }
  var sf = $("pf-stat-fans"); if (sf) sf.addEventListener("click", function(){ openList(st, "fans"); });
  var so = $("pf-stat-fol"); if (so) so.addEventListener("click", function(){ openList(st, "following"); });
  var tf = $("pf-tab-feed"); if (tf) tf.addEventListener("click", function(){ if (st.tab !== "feed"){ st.tab = "feed"; renderProfile(st); } });
  var tp = $("pf-tab-pf"); if (tp) tp.addEventListener("click", function(){ if (st.tab !== "pf"){ st.tab = "pf"; renderProfile(st); } });
}

/* ---------- 勋章墙 ---------- */
function openMedals(st){
  var layer = $("pf-layer-medals");
  var medals = st.medals || [];
  var cells = medals.map(function(md, i){
    return '<div class="pf-medal-cell"><span class="pf-medal-chip' + (i === 0 ? " pf-medal-best" : "") + '">' + medalImgHTML(md, 54) + "</span>"
      + '<div class="pf-m-name">' + esc(md.name) + "</div>"
      + (i === 0 ? '<span class="pf-medal-best-tag">最佳</span>' : "") + "</div>";
  }).join("");
  layer.innerHTML = '<div class="pf-bar"><button class="pf-back" id="pf-medals-back" aria-label="返回个人主页">‹</button><span class="pf-bar-title">勋章墙</span></div>'
    + '<div class="pf-medal-grid">' + cells + '</div>'
    + '<div class="pf-feed-end">— 勋章按等级从高到低排列 —</div>';
  layer.hidden = false;
  backPush(closeMedals);
  $("pf-medals-back").addEventListener("click", function(){ backPop(); });
}
function closeMedals(){ var l = $("pf-layer-medals"); if (l){ l.hidden = true; l.innerHTML = ""; } backRemove(closeMedals); }

/* ---------- 粉丝 / 关注列表（只用真实数据；没数显示0，不写暂无、不编假人） ---------- */
function openList(st, type){
  st.listType = type;
  var layer = $("pf-layer-list");
  var title = type === "fans" ? "粉丝" : "关注";
  var body = "";
  if (type === "fans"){
    body = '<div class="pf-feed-end">0粉丝</div>';
  } else if (isSelf(st.acct)){
    var ids = st.myFollows || [];
    if (!ids.length) body = '<div class="pf-feed-end">0关注</div>';
    else {
      body = ids.map(function(a){
        var m = memberOf(a) || { acct: String(a), name: "账号" + a, signature: "" };
        return personRowHTML(m);
      }).join("");
    }
  } else {
    body = '<div class="pf-feed-end">0关注</div>';
  }
  layer.innerHTML = '<div class="pf-bar"><button class="pf-back" id="pf-list-back" aria-label="返回个人主页">‹</button><span class="pf-bar-title">' + title + "</span></div>"
    + '<div id="pf-list-body">' + body + "</div>";
  layer.hidden = false;
  backPush(closeList);
  $("pf-list-back").addEventListener("click", function(){ backPop(); });
  bindPersonRows(layer, st);
}
function closeList(){ var l = $("pf-layer-list"); if (l){ l.hidden = true; l.innerHTML = ""; } backRemove(closeList); }
function personRowHTML(m){
  var nm = normMemberLite(m) || m;
  var on = isFollowed(nm.acct);
  return '<div class="pf-person-row" data-pfperson="' + esc(nm.acct) + '">'
    + avHTML(nm, 46)
    + '<div class="pf-row-main"><div class="pf-row-name">' + esc(nm.name || ("账号" + nm.acct)) + "</div>"
    + (nm.signature ? '<div class="pf-row-bio">' + esc(nm.signature) + "</div>" : '<div class="pf-row-bio">账号 ' + esc(nm.acct) + "</div>")
    + "</div>"
    + (isSelf(nm.acct) ? "" : '<button type="button" class="pf-mini-follow' + (on ? " on" : "") + '" data-pfminifollow="' + esc(nm.acct) + '">' + (on ? "已关注" : "关注") + "</button>")
    + "</div>";
}
function bindPersonRows(root, st){
  root.querySelectorAll("[data-pfminifollow]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      if (!myToken()){ toast("登录后才能关注"); return; }
      var a = b.getAttribute("data-pfminifollow");
      var on = !isFollowed(a);
      setFollow(a, on).then(function(){
        b.classList.toggle("on", on);
        b.textContent = on ? "已关注" : "关注";
        toast(on ? "已关注" : "已取消关注");
        if (curState() === st) renderProfile(st);
      });
    });
  });
  root.querySelectorAll("[data-pfperson]").forEach(function(row){
    row.addEventListener("click", function(){
      var a = row.getAttribute("data-pfperson");
      closeList();
      openProfile(a);
    });
  });
}

/* ---------- 动态栏：只列他一个人的帖子（2026-12-18改服务端acct过滤分页,历史帖2.8万条后客户端过滤拉不到;付费帖不显示） ---------- */
function isPaidPost(p){
  return !!(p && (p.paid || p.isPaid || p.paywall || p.locked || (Number(p.price) || 0) > 0 || (Number(p.priceCents) || 0) > 0));
}
function loadAuthorPosts(st){
  /* 先显缓存、后台刷新（2026-12-07）：新数据攒进 fresh，整轮成功才替换旧帖子；失败就留着缓存、不清空 */
  var pages = 0, fresh = [], before = "", anyOk = false, capped = false;
  function finish(ok){
    st.postsDone = true;
    if (anyOk && ok){
      st.posts = fresh; st.postsCapped = capped; st.postsFailed = false;
      savePostTotal(st.acct, st.postsTotal);
      /* 只缓存首屏20条骨架(正文截1000字,作者大图剥掉):90条全文必超localStorage限额静默失败,旧19条缓存永远顶着 */
      var slimPosts = fresh.slice(0, 20).map(function(x){
        var o = {}; Object.keys(x).forEach(function(k){ if (k !== "author") o[k] = x[k]; });
        if (typeof o.body === "string" && o.body.length > 1000) o.body = o.body.slice(0, 1000);
        if (x.author) o.author = slimMemberForCache(x.author);
        return o;
      });
      var all = lsGet(POSTS_LS, {}); all[st.acct] = { at: Date.now(), posts: slimPosts, total: (typeof st.postsTotal === "number" ? st.postsTotal : null) };
      if (!lsSet(POSTS_LS, all)){ var only = {}; only[st.acct] = all[st.acct]; lsSet(POSTS_LS, only); } /* 超限只留当前号,下次进页至少秒显 */
    } else if (anyOk && !st.postsFromCache){
      st.posts = fresh; st.postsFailed = false; /* 没缓存时：有几页新数据先显示几页，不留空白 */
    } else {
      st.postsFailed = !st.postsFromCache;
      if (curState() === st) failToast(st, st.postsFromCache);
    }
    if (curState() === st) renderFeedPanel(st);
  }
  function next(){
    if (st.postsDone){ if (curState() === st) renderFeedPanel(st); return; }
    if (pages >= 3){ capped = true; finish(true); return; } /* 初始最多3页90条即停(服务端已按作者过滤) */
    pages++;
    var url = "/api/posts?limit=30&acct=" + encodeURIComponent(st.acct) + (before ? "&before=" + before : "");
    api(url).then(function(r){
      if (!r || !r.ok){ finish(false); return; }
      anyOk = true;
      if (typeof r.total === "number") st.postsTotal = r.total;
      else if (typeof r.totalCount === "number") st.postsTotal = r.totalCount;
      if (typeof st.postsTotal === "number"){ savePostTotal(st.acct, st.postsTotal); var _pn = $("pf-stat-posts-n"); if (_pn && curState() === st) _pn.textContent = postsCountTxt(st); }
      var list = r.list || [];
      list.forEach(function(p){ if (!isPaidPost(p)) fresh.push(p); });
      if (!list.length){ finish(true); return; }
      var last = list[list.length - 1];
      before = (last.createdAt || 0) + "_" + last.id; /* 复合游标:createdAt_id */
      if (list.length < 30){ finish(true); return; }
      /* 没缓存时分页逐步显示（与旧口径一致）；有缓存时等整轮成功再换，避免新旧来回闪 */
      if (!st.postsFromCache && curState() === st){ st.posts = fresh.slice(); renderFeedPanel(st); }
      next();
    }).catch(function(){ finish(false); });
  }
  next();
}
function mktBadge(sym){
  var s = String(sym || "");
  var txt = "US";
  if (/^(5\d{5})\.SS$/.test(s) || /^(15\d{4}|16\d{4})\.SZ$/.test(s)){ txt = "基"; }
  else if (/\.SS$/.test(s)){ txt = "沪"; } else if (/\.SZ$/.test(s)){ txt = "深"; }
  else if (/\.HK$/.test(s)){ txt = "港"; }
  else if (/^\^/.test(s)){ txt = "指"; } else if (/-USD$/.test(s)){ txt = "币"; } else if (/=F$/.test(s)){ txt = "期"; }
  return '<span class="pf-mkt">' + txt + "</span>";
}
function codeOf(sym, code){
  if (code) return code;
  return String(sym || "").replace(/\.(SS|SZ|HK)$/, "").replace(/-USD$/, "");
}
function fetchQuote(sym){
  if (quoteCache[sym] !== undefined) return Promise.resolve(quoteCache[sym]);
  var w = window.__wl;
  if (!w || !w.fetchQuote) return Promise.resolve(null);
  quoteCache[sym] = null;
  return w.fetchQuote(sym).then(function(q){
    quoteCache[sym] = (q && q.price > 0) ? { price: q.price, prev: q.prevClose || 0, chg: q.changePct } : null;
    return quoteCache[sym];
  }).catch(function(){ quoteCache[sym] = null; return null; });
}
function postCardHTML(st, p, detail){
  var a = p.author || {};
  var au = { acct: p.acct, name: a.name || st.member.name, avatar: a.avatar || "", avatarMode: a.avatarMode || "", avatarImg: a.avatarImg || "", avatarImgAdmin: a.avatarImgAdmin || "", qqImg: a.qqImg || "", avatarPreset: a.avatarPreset };
  var tx = "";
  if (p.body){
    tx = detail
      ? '<div class="pf-post-text">' + esc(p.body) + "</div>"
      : '<div class="pf-post-text clamped" data-pftx="' + p.id + '">' + esc(p.body) + '</div><button type="button" class="pf-expand-btn" data-pfexpand="' + p.id + '" hidden>… 全部</button>';
  }
  var imgs = "";
  var ids = p.imageIds || [];
  if (ids.length){
    var n = Math.min(ids.length, 9);
    var tiles = ids.slice(0, 9).map(function(id, i){
      var src = imgCache[id] || "";
      return '<button type="button" class="pf-tile" data-pfview="' + p.id + '" data-pfidx="' + i + '"><img data-pfimg="' + id + '"' + (src ? ' src="' + src + '"' : "") + ' alt=""></button>';
    }).join("");
    imgs = '<div class="pf-imgs n' + n + '">' + tiles + "</div>";
  }
  var card = "";
  if (p.sym){
    card = '<div class="pf-stock" data-pfstock="' + esc(p.sym) + '"><div class="r1">' + mktBadge(p.sym)
      + '<span class="sn">' + esc(p.symName || p.sym) + '</span><span class="cd">' + esc(codeOf(p.sym, p.symCode)) + "</span>"
      + '<span class="chg" data-pfchg="' + esc(p.sym) + '"></span></div>'
      + '<div data-pfpr="' + esc(p.sym) + '">发帖时 <b>' + fmtPrice(p.postPrice) + "</b> · 目前 <b>拉取中…</b></div></div>";
  }
  return '<div class="pf-post" data-pfpost="' + p.id + '">'
    + '<div class="pf-post-head">' + avHTML(au, 40)
    + '<div class="pf-post-who"><div class="pf-post-name">' + esc(au.name || ("账号" + p.acct)) + '</div><div class="pf-post-time">' + fmtTime(p.createdAt) + "</div></div>"
    + "</div>"
    + tx + imgs + card
    + '<div class="pf-post-actions">'
    + '<button type="button" class="pf-act' + (p.liked ? " liked" : "") + '" data-pflike="' + p.id + '"><span class="pf-act-ico">' + pfActIco("like", p.liked) + "</span>" + (p.likes || 0) + "</button>"
    + '<button type="button" class="pf-act" data-pfcmt="' + p.id + '"><span class="pf-act-ico">' + pfActIco("cmt") + '</span>' + (p.commentCount || 0) + "</button>"
    + "</div></div>";
}
function renderFeedPanel(st){
  var box = $("pf-panel-feed");
  if (!box) return;
  // 分页加载完成后动态数也要同步（头部三数由 renderProfile 只在打开/切换时渲染）
  var pn = $("pf-stat-posts-n");
  if (pn) pn.textContent = postsCountTxt(st);
  if (st.tab !== "feed") return;
  var head = '<div class="pf-feed-head"><span>全部动态（' + postsCountTxt(st) + "）</span><span>" + (st.postsDone ? "" : "加载中…") + "</span></div>";
  if (!st.posts.length){
    box.innerHTML = head + (st.postsDone ? (st.postsFailed ? '<div class="pf-feed-end">— 加载失败，稍后再试 —</div>' : '<div class="pf-feed-end">— 暂无动态 —</div>') : '<div class="pf-feed-end">加载中…</div>');
    return;
  }
  var shown = st.posts.slice(0, st.postsShown || 20);
  var h = head + shown.map(function(p){ return postCardHTML(st, p, false); }).join("");
  if (st.posts.length > shown.length) h += '<button type="button" class="pf-morebtn" id="pf-feed-more">加载更多</button>';
  else h += '<div class="pf-feed-end">— 已经到底了 —</div>';
  box.innerHTML = h;
  bindFeedPanel(st, box);
  clampLongPosts(st, box);
  loadPostImages(st, box);
  refreshStockCards(st, box);
}
function bindFeedPanel(st, box){
  var more = $("pf-feed-more");
  if (more) more.addEventListener("click", function(){ st.postsShown = (st.postsShown || 20) + 20; renderFeedPanel(st); });
  box.querySelectorAll("[data-pfexpand]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var tx = box.querySelector('[data-pftx="' + b.getAttribute("data-pfexpand") + '"]');
      if (!tx) return;
      var open = tx.classList.toggle("clamped");
      b.textContent = open ? "… 全部" : "收起";
    });
  });
  box.querySelectorAll("[data-pflike]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var id = Number(b.getAttribute("data-pflike"));
      var p = null;
      st.posts.forEach(function(x){ if (x.id === id) p = x; });
      if (!p) return;
      api("/api/posts/like", { method: "POST", body: { id: id } }).then(function(r){
        if (!r || !r.ok){ toast((r && r.error) || "点赞失败"); return; }
        p.liked = !!r.liked; p.likes = r.likes;
        b.classList.toggle("liked", p.liked);
        b.innerHTML = '<span class="pf-act-ico">' + pfActIco("like", p.liked) + '</span>' + (p.likes || 0);
      });
    });
  });
  box.querySelectorAll("[data-pfcmt]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var id = Number(b.getAttribute("data-pfcmt"));
      var p = null;
      st.posts.forEach(function(x){ if (x.id === id) p = x; });
      if (p) openDetail(st, p);
    });
  });
  box.querySelectorAll("[data-pfview]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var id = Number(b.getAttribute("data-pfview"));
      var idx = Number(b.getAttribute("data-pfidx")) || 0;
      var p = null;
      st.posts.forEach(function(x){ if (x.id === id) p = x; });
      if (!p || !(p.imageIds || [])[idx]) return;
      var imgId = p.imageIds[idx];
      var src = imgCache[imgId] || "";
      if (src) openImg(src);
      else api("/api/post-image?id=" + imgId).then(function(r){
        if (r && r.ok && r.data){ imgCache[imgId] = r.data; openImg(r.data); }
      });
    });
  });
}
function clampLongPosts(st, box){
  box.querySelectorAll(".pf-post-text[data-pftx]").forEach(function(el){
    var id = el.getAttribute("data-pftx");
    var btn = box.querySelector('[data-pfexpand="' + id + '"]');
    var over = el.scrollHeight > el.clientHeight + 2;
    if (btn) btn.hidden = !over;
    if (!over) el.classList.remove("clamped");
  });
}
function loadPostImages(st, box){
  var need = [];
  st.posts.forEach(function(p){ (p.imageIds || []).forEach(function(id){ if (!(id in imgCache)) need.push(id); }); });
  need.slice(0, 27).forEach(function(id){
    imgCache[id] = "";
    api("/api/post-image?id=" + id).then(function(r){
      imgCache[id] = (r && r.ok && r.data) ? r.data : "";
      if (!imgCache[id]) return;
      document.querySelectorAll('img[data-pfimg="' + id + '"]').forEach(function(el){ el.src = imgCache[id]; });
    });
  });
}
function refreshStockCards(st, box){
  var syms = {};
  box.querySelectorAll("[data-pfstock]").forEach(function(el){ syms[el.getAttribute("data-pfstock")] = true; });
  Object.keys(syms).forEach(function(sym){
    fetchQuote(sym).then(function(q){
      document.querySelectorAll('[data-pfpr="' + sym + '"]').forEach(function(el){
        var p = null;
        st.posts.forEach(function(x){ if (x.sym === sym) p = x; });
        var post = p ? fmtPrice(p.postPrice) : "暂缺";
        el.innerHTML = "发帖时 <b>" + post + "</b> · 目前 <b>" + (q ? fmtPrice(q.price) : "暂缺") + "</b>";
      });
      document.querySelectorAll('[data-pfchg="' + sym + '"]').forEach(function(el){
        var p = null;
        st.posts.forEach(function(x){ if (x.sym === sym) p = x; });
        if (!q || !p || !(p.postPrice > 0)){ el.textContent = ""; return; }
        var chg = (q.price / p.postPrice - 1) * 100;
        el.textContent = (chg >= 0 ? "+" : "") + chg.toFixed(1) + "%";
        el.style.color = chg >= 0 ? "var(--up-t,#e5322d)" : "var(--down-t,#0a9e63)";
      });
    });
  });
}

/* ---------- 图片查看 ---------- */
function openImg(src){
  var layer = $("pf-layer-img");
  layer.innerHTML = '<button type="button" class="pf-imgx" id="pf-img-x" aria-label="关闭">✕</button><img src="' + esc(src) + '" alt="">';
  layer.hidden = false;
  backPush(closeImg);
  $("pf-img-x").addEventListener("click", function(){ backPop(); });
  layer.addEventListener("click", function(e){ if (e.target === layer) backPop(); });
}
function closeImg(){ var l = $("pf-layer-img"); if (l){ l.hidden = true; l.innerHTML = ""; } backRemove(closeImg); }

/* ---------- 动态详情（全文 + 评论） ---------- */
function openDetail(st, p){
  st.detailPost = p;
  var layer = $("pf-layer-detail");
  layer.innerHTML = '<div class="pf-bar"><button class="pf-back" id="pf-detail-back" aria-label="返回个人主页">‹</button><span class="pf-bar-title">动态详情</span></div>'
    + '<div id="pf-detail-body">' + postCardHTML(st, p, true) + '<div class="pf-cmt-title">评论</div><div id="pf-detail-cmts"><div class="pf-cmt">加载中…</div></div>'
    + '<div class="pf-cmtrow"><input type="text" placeholder="写评论…" id="pf-cmt-in"><button type="button" id="pf-cmt-send">发送</button></div></div>';
  layer.hidden = false;
  backPush(closeDetail);
  $("pf-detail-back").addEventListener("click", function(){ backPop(); });
  bindFeedPanel(st, layer);
  loadPostImages(st, layer);
  refreshStockCards(st, layer);
  loadDetailComments(st, p);
  var send = $("pf-cmt-send"), inp = $("pf-cmt-in");
  function doSend(){
    var body = (inp.value || "").trim();
    if (!body){ toast("评论不能为空"); return; }
    if (!myToken()){ toast("登录后才能评论"); return; }
    send.disabled = true;
    api("/api/posts/comment", { method: "POST", body: { postId: p.id, body: body } }).then(function(r){
      send.disabled = false;
      if (!r || !r.ok){ toast((r && r.error) || "评论失败"); return; }
      inp.value = "";
      loadDetailComments(st, p);
    });
  }
  send.addEventListener("click", doSend);
  inp.addEventListener("keydown", function(e){ if (e.key === "Enter") doSend(); });
}
function closeDetail(){ var l = $("pf-layer-detail"); if (l){ l.hidden = true; l.innerHTML = ""; } backRemove(closeDetail); }
function loadDetailComments(st, p){
  var el = $("pf-detail-cmts");
  if (!el) return;
  api("/api/posts/comments?postId=" + p.id).then(function(r){
    if (!r || !r.ok){ el.innerHTML = '<div class="pf-cmt">评论没拉到</div>'; return; }
    var list = r.list || [];
    if (!list.length){ el.innerHTML = '<div class="pf-cmt">暂无评论</div>'; return; }
    el.innerHTML = list.map(function(c){
      return '<div class="pf-cmt"><span class="pf-av" style="width:34px;height:34px;background:' + avColor(c.acct || c.from) + ';font-size:14px">' + esc(String(c.name || "鹰").slice(0, 1)) + '</span>'
        + '<div class="pf-cmt-main"><div class="pf-cmt-name">' + esc(c.name || "") + '</div><div class="pf-cmt-text">' + esc(c.body || "") + "</div>"
        + '<div class="pf-cmt-meta">' + fmtTime(c.createdAt) + "</div></div></div>";
    }).join("");
  }).catch(function(){ el.innerHTML = '<div class="pf-cmt">评论没拉到</div>'; });
}

/* ---------- 模拟仓栏：他的模拟仓战绩（别人版只读；数据走 monicang /api/sim/* 管线） ---------- */
function mc(){
  return window.__mcData || null;
}
function loadSimFor(acct){
  var m = mc();
  if (m && m.loadFriendData) return m.loadFriendData(acct);
  return api("/api/sim/user?acct=" + encodeURIComponent(acct)).then(function(d){
    if (!d || !d.ok) return null;
    if (!d.public) return { acct: String(acct), name: d.name, pub: false };
    return { acct: String(d.acct), name: d.name, pub: true, A: d.A, U: d.U, author: d.author };
  });
}
function viewOf(p, ware){
  var m = mc();
  if (m && m.wareView) return m.wareView(p, ware);
  var v = (ware === "U" ? p.U : p.A) || {};
  return { acct: p.acct, name: p.name, pub: p.pub, cash: v.cash || 0, holds: v.holds || [], closed: v.closed || [], recs: v.recs || [], divs: v.divs || [], start: v.principal || (ware === "U" ? 100000 : 1000000), ccy: ware === "U" ? "美元" : "元", ware: ware };
}
function statsOfView(v){
  var m = mc();
  if (m && m.statsOf) return m.statsOf(v);
  var prices = (m && m.PRICES) || {};
  var hv = 0, pxMissing = 0;
  v.holds.forEach(function(h){ var pr = prices[h.sym]; if (pr && pr.px > 0) hv += h.qty * pr.px; else pxMissing++; });
  var total = pxMissing ? null : v.cash + hv, pnl = pxMissing ? null : total - v.start;
  var wins = v.closed.filter(function(c){ return c.pnl > 0; }).length;
  return { total: total, pnl: pnl, rate: pxMissing ? null : pnl / v.start * 100, hv: pxMissing ? null : hv, pxMissing: pxMissing, wins: wins, n: v.closed.length, winRate: v.closed.length ? wins / v.closed.length * 100 : null };
}
function priceOfSym(sym){
  var m = mc();
  if (m && m.PRICES && m.PRICES[sym]) return m.PRICES[sym].px || 0;
  return 0;
}
function nameOfSym(sym){
  var m = mc();
  if (m && m.PRICES && m.PRICES[sym] && m.PRICES[sym].name) return m.PRICES[sym].name;
  return sym;
}
function hasSimActivity(p){
  if (!p || !p.pub) return false;
  function act(v){ return v && ((v.holds && v.holds.length) || (v.recs && v.recs.length) || (v.closed && v.closed.length) || (v.divs && v.divs.length) || (Number(v.cash) !== Number(v.principal))); }
  return !!(act(p.A) || act(p.U));
}
function simLabelOf(st){ return isSelf(st.acct) ? "本人仓 · 只读展示" : "只读展示"; } /* 本人也标只读,免得以为能在此买卖 */
function loadSim(st){
  if (!mc()){
    st.simLoaded = true; st.simPerson = null; st.simError = "模拟仓模块未加载，稍后再试";
    if (curState() === st) renderPfPanel(st);
    return;
  }
  loadSimFor(st.acct).then(function(p){
    if (curState() !== st) return;
    if (!p){
      /* 刷新失败：有模拟仓缓存就留着旧数据+提示一次，没缓存才显示连不上 */
      if (st.simFromCache && st.simPerson){ if (curState() === st){ failToast(st, true); renderPfPanel(st); } return; }
      st.simLoaded = true; st.simPerson = null; st.simError = "连不上服务器，稍后再试"; renderPfPanel(st); return;
    }
    /* 刷新成功：写回模拟仓缓存，下次打开先显这次的数据（持仓现价/名字快照一起存，首屏不闪 0.00） */
    try{
      var _sc = lsGet(SIM_LS, {}), _prs = {};
      [p.A, p.U].forEach(function(_v){ ((_v && _v.holds) || []).forEach(function(_h){ var _px = priceOfSym(_h.sym); if (_px > 0) _prs[_h.sym] = { px: _px, name: nameOfSym(_h.sym) }; }); });
      _sc[st.acct] = { at: Date.now(), person: p, prices: _prs }; lsSet(SIM_LS, _sc);
    }catch(e){}
    if (!p.pub && !isSelf(st.acct)){ st.simLoaded = true; st.simPerson = p; st.simAcct = st.acct; st.simLabel = simLabelOf(st); renderPfPanel(st); return; }
    if (hasSimActivity(p)){ st.simPerson = p; st.simAcct = st.acct; st.simLabel = simLabelOf(st); st.simLoaded = true; renderPfPanel(st); return; }
    /* 本人无模拟仓流水：显示他自己的空仓状态，不拉 1 号仓顶替（用户 2026-12-07 定） */
    st.simLoaded = true; st.simPerson = p; st.simAcct = st.acct; st.simLabel = simLabelOf(st);
    renderPfPanel(st);
  }).catch(function(){
    if (curState() !== st) return;
    if (st.simFromCache && st.simPerson){ failToast(st, true); renderPfPanel(st); return; }
    st.simLoaded = true; st.simPerson = null; st.simError = "连不上服务器，稍后再试";
    renderPfPanel(st);
  });
}
function secretHTML(st, realText){
  if (st.mask) return '<span class="pf-secret">****</span>';
  return '<span class="pf-secret">' + esc(realText) + "</span>";
}
function renderPfPanel(st){
  var box = $("pf-panel-pf");
  if (!box) return;
  if (st.tab !== "pf") return;
  if (!st.simLoaded){
    /* 模拟仓先显缓存（2026-12-07）：上次的模拟仓先顶上，后台刷新成功再换新，失败留旧数据 */
    try{
      var _sc = lsGet(SIM_LS, {}), _cp2 = _sc && _sc[st.acct];
      if (_cp2 && _cp2.person){
        st.simPerson = _cp2.person; st.simAcct = st.acct; st.simLabel = simLabelOf(st); st.simLoaded = true; st.simFromCache = true;
        /* 缓存的价格快照先顶上，首屏现价/名字不闪 0.00 与代码；后台刷新到 live 价后再覆盖 */
        if (_cp2.prices){ var _m = mc(); if (_m && _m.PRICES){ for (var _s in _cp2.prices){ var _old = _m.PRICES[_s]; if (!_old || !_old.px) _m.PRICES[_s] = { name: _cp2.prices[_s].name || _s, mkt: (/^\d{6}$/.test(_s) ? "A股" : "美股"), px: _cp2.prices[_s].px, ind: "未分类", dchg: 0, prev: 0 }; } } }
      }
    }catch(e){}
    if (st.simLoaded){ loadSim(st); /* 后台刷新，成功换新、失败留缓存 */ }
    else { box.innerHTML = '<div class="pf-pfwrap"><div class="pf-pfcard"><div class="pf-pfempty">加载中…</div></div></div>'; loadSim(st); return; }
  }
  if (!st.simPerson){
    box.innerHTML = '<div class="pf-pfwrap"><div class="pf-pfcard"><div class="pf-pfempty">' + esc(st.simError || "暂无模拟仓战绩") + "</div></div></div>";
    return;
  }
  var p = st.simPerson;
  if (!p.pub && !isSelf(p.acct)){
    box.innerHTML = '<div class="pf-pfwrap"><div class="pf-pfcard"><div class="pf-pfempty">对方未公开战绩</div></div></div>';
    return;
  }
  var eye = st.mask ? "🙈" : "👁";
  var self = isSelf(st.acct);
  function pctTxt(v, dec){ return (v == null || !isFinite(v)) ? "—" : (v >= 0 ? "+" : "") + v.toFixed(dec == null ? 2 : dec) + "%"; }
  function pctCls(v){ return v == null || !isFinite(v) || v === 0 ? "" : (v > 0 ? "red" : "grn"); }
  function wareRates(v){
    var sv = statsOfView(v), m = mc(), monRate = null, monPnl = null, dayRate = null, dayPnl = null;
    if (m && m.monthlyNavOf){ try{ var nav = m.monthlyNavOf(v), now = new Date(), ym = now.getFullYear() + "-" + (now.getMonth() + 1 < 10 ? "0" : "") + (now.getMonth() + 1), cell = nav[ym]; if (cell){ monRate = cell.rate; monPnl = cell.pnl; } }catch(e){} }
    if (m && m.dayPnlOf){ try{ dayPnl = m.dayPnlOf(v); }catch(e){} }
    if (dayPnl != null && sv.total != null && (sv.total - dayPnl)) dayRate = dayPnl / (sv.total - dayPnl) * 100;
    /* 月收益净值序列没拉到先显—,后台拉到重渲染(每号每仓只拉一次,失败不循环) */
    if (monRate == null && m && m.loadSeries && (v.recs || []).length){
      st._pfSer = st._pfSer || {};
      var k = st.acct + v.ware;
      if (!st._pfSer[k]){ st._pfSer[k] = 1; m.loadSeries(v).then(function(){ if (curState() === st && st.tab === "pf") renderPfPanel(st); }).catch(function(){}); }
    }
    var pos = (sv.total != null && sv.total && sv.hv != null) ? sv.hv / sv.total * 100 : (v.holds.length ? null : 0);
    return { s: sv, monRate: monRate, monPnl: monPnl, dayRate: dayRate, dayPnl: dayPnl, pos: pos };
  }
  function wareCard(v, label){
    var r = wareRates(v), sv = r.s;
    function cell(k, rate, pnl){
      return '<div class="pf-rcell"><div class="k">' + k + '</div><div class="v ' + pctCls(rate) + '">' + pctTxt(rate) + '</div><div class="a">' + secretHTML(st, pnl == null ? "暂缺" : sgnMoney(pnl)) + " " + esc(v.ccy) + "</div></div>";
    }
    return '<div class="pf-pfcard"><div class="pf-rate3">'
      + cell("总收益率", sv.rate, sv.pnl)
      + cell("月收益率", r.monRate, r.monPnl)
      + cell("日收益率", r.dayRate, r.dayPnl)
      + '</div>'
      + '<div class="pf-winrow"><span>胜率（已平仓）</span><b>' + (sv.winRate == null ? "—" : sv.winRate.toFixed(1) + "%") + "</b></div>"
      + '<div class="pf-winrow"><span>仓位</span><b>' + (r.pos == null ? "暂缺" : r.pos.toFixed(1) + "%") + "</b></div>"
      + '<div class="pf-pfnote">' + label + '战绩只计' + label + '，与另一仓分开统计；百分比公开，金额' + (self ? "点眼睛显示" : "一律 ****") + "。</div></div>";
  }
  function holdRows(v, mkt){
    var sv = statsOfView(v);
    return v.holds.map(function(hd){
      var px = priceOfSym(hd.sym), nm = nameOfSym(hd.sym);
      var pc = (hd.cost > 0 && px > 0) ? (px / hd.cost - 1) * 100 : null;
      var fl = px > 0 ? (px - hd.cost) * hd.qty : null;
      var share = (px > 0 && sv.total) ? hd.qty * px / sv.total * 100 : null;
      var head = '<div class="pf-hold"><div class="pf-hold-top"><span class="pf-hold-name">' + esc(nm) + "<small>" + esc(hd.sym) + " · " + mkt + "</small>"
        + '<div class="pf-bar"><i style="width:' + (share == null ? 0 : Math.min(100, share).toFixed(1)) + '%"></i></div>'
        + '<div class="pf-hold-sub">浮盈 ' + pctTxt(pc) + "</div></span>"
        + '<span style="text-align:right"><span class="pf-hold-pct">' + (share == null ? "暂缺" : share.toFixed(1) + "%") + '</span>'
        + '<div class="pf-hold-sub">市值 ' + secretHTML(st, px > 0 ? fmtMoney(hd.qty * px) : "暂缺") + "</div></span></div>";
      if (!self) return head + "</div>"; /* 别人版:股名/仓位%/浮盈%全露,市值金额藏,不显股数成本现价 */
      return head + '<div class="pf-hold-grid">'
        + '<div class="pf-hcell"><span class="k">持仓</span><span class="v">' + secretHTML(st, fmtInt(hd.qty)) + "股</span></div>"
        + '<div class="pf-hcell"><span class="k">成本</span><span class="v">' + secretHTML(st, fmtMoney(hd.cost)) + "</span></div>"
        + '<div class="pf-hcell"><span class="k">现价</span><span class="v">' + secretHTML(st, px > 0 ? fmtMoney(px) : "暂缺") + "</span></div>"
        + '<div class="pf-hcell"><span class="k">浮盈</span><span class="v ' + (fl >= 0 ? "up" : "dn") + '">' + secretHTML(st, fl == null ? "暂缺" : sgnMoney(fl)) + "</span></div>"
        + "</div></div>";
    }).join("");
  }
  var h = '<div class="pf-pfwrap">';
  /* A股仓:2026-12-20按样板,别人版收益率/胜率/仓位全露金额藏,与自己版同口径 */
  var vA = viewOf(p, "A");
  h += '<div class="pf-pftitle" style="margin-top:0">A股仓<span class="pf-pftitle-right"><span class="pf-sub2">' + esc(st.simLabel) + (self ? "" : " · 收益率公开，金额隐藏") + "</span>"
    + (self ? '<button type="button" class="pf-eye" id="pf-eye" aria-pressed="' + (!st.mask) + '" aria-label="' + (st.mask ? "显示金额和仓位" : "隐藏金额和仓位") + '">' + eye + "</button>" : "") + "</span></div>"
    + wareCard(vA, "A股仓");
  h += '<div class="pf-pftitle">当前持仓（A股仓）<span class="pf-sub2">点行不展开，只看摘要</span></div>';
  if (!vA.holds.length) h += '<div class="pf-pfcard"><div class="pf-pfempty">暂无持仓</div></div>';
  else h += holdRows(vA, "A股");
  /* 美股仓同口径 */
  var vU = viewOf(p, "U");
  h += '<div class="pf-pftitle">美股仓</div>';
  if (!vU.holds.length && !vU.recs.length && !vU.closed.length && !(vU.divs || []).length) h += '<div class="pf-pfcard"><div class="pf-pfempty">美股仓暂无持仓，也没有交易记录。</div></div>';
  else {
    h += wareCard(vU, "美股仓");
    if (!vU.holds.length) h += '<div class="pf-pfcard" style="margin-top:9px"><div class="pf-pfempty">美股仓已清空，暂无持仓。</div></div>';
    else h += '<div style="margin-top:9px">' + holdRows(vU, "美股") + "</div>";
  }
  /* 调仓记录（A股仓最近4笔:别人版只显方向+仓位变化,不显价格数量金额） */
  var items = [];
  (vA.recs || []).forEach(function(r){ items.push({ r: r, date: r.date, time: r.time || "" }); });
  (vA.divs || []).forEach(function(dv){ items.push({ div: dv, date: dv.date, time: "" }); });
  items.sort(function(a, b){ var ka = a.date + " " + a.time, kb = b.date + " " + b.time; return ka < kb ? 1 : (ka > kb ? -1 : 0); });
  var recent = items.slice(0, 4);
  var totA = statsOfView(vA).total;
  h += '<div class="pf-pftitle">调仓记录<span class="pf-sub2">A股仓' + (recent.length ? " · 最近" + recent.length + "笔" : "") + '</span></div><div class="pf-pfcard" style="padding:4px 16px">';
  if (!recent.length) h += '<div class="pf-pfempty">暂无调仓记录</div>';
  else {
    h += recent.map(function(d){
      if (d.div){
        var dv = d.div;
        var dchg = totA ? dv.net / totA * 100 : null;
        return '<div class="pf-trade"><span class="pf-tbadge div">分红</span><div class="pf-tmain"><div class="t1">' + esc(nameOfSym(dv.sym)) + '</div><div class="t2">' + esc(dv.date) + (self ? " · 毛额" + secretHTML(st, fmtMoney(dv.gross)) + " · 税" + secretHTML(st, fmtMoney(dv.tax)) : "") + '</div></div><span class="pf-tprice">' + (self ? secretHTML(st, sgnMoney(dv.net)) : "仓位 " + pctTxt(dchg, 1)) + "</span></div>";
      }
      var r = d.r, tm = (r.time || "").slice(0, 5);
      var chg = totA ? (r.side === "买入" ? 1 : -1) * r.px * r.qty / totA * 100 : null;
      return '<div class="pf-trade"><span class="pf-tbadge ' + (r.side === "买入" ? "buy" : "sell") + '">' + esc(r.side) + '</span><div class="pf-tmain"><div class="t1">' + esc(nameOfSym(r.sym)) + '</div><div class="t2">' + esc(r.date) + (tm ? " " + tm : "") + (self ? " · " + secretHTML(st, fmtInt(r.qty)) + "股" : "") + '</div></div>'
        + '<span class="pf-tprice">' + (self ? secretHTML(st, fmtMoney(r.px * r.qty)) : "仓位 " + pctTxt(chg, 1)) + "</span></div>";
    }).join("");
  }
  h += "</div></div>";
  box.innerHTML = h;
  var eyeBtn = $("pf-eye");
  if (eyeBtn) eyeBtn.addEventListener("click", function(){
    if (!isSelf(st.acct)) return; /* 2026-12-07 别人版锁死,不许调展示 */
    st.mask = !st.mask;
    renderPfPanel(st);
  });
}

/* ---------- 启动 ---------- */
function init(){ injectCSS(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
