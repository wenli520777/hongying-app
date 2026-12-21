/* 红鹰联盟 App 1.0.0.62 社交/顶栏/后台补强（独立文件，运行时注入，不改 index.html）
   版式来源：samples/topbar-sample2.html / friends-sample.html / chat-sample5.html
   清单：pending-fixes-v10044.md 第62-72、76、77、81项
   接入：在 index.html 末尾加 <script src="assets/social-v58.js"></script> 即可（样式由本文件注入）。
   全局：window.HY58Back {push,pop,remove,size}；window.HY58Social {openFriends,openChat,refreshUnread}
*/
(function(){
"use strict";
if (window.__HY58_SOCIAL__) return; window.__HY58_SOCIAL__ = true;

var API = "https://api.wenzi520777.dpdns.org";
var APP_VERSION = "1.0.0.108";
var ONL_LS = "hongying-online-v1", ADM_LS = "hongying-admin-v1", MEM_LS = "hongying-member-v1", MEMBERS_LS = "hongying-profile-members-v1"; /* MEMBERS_LS 与 profile-v1.js 同一个 key：上次成功拉取的成员名单 */
var QQ_LS = "wo-de-yang-ban-v4";
var PENDING_LS = "hy58-msg-pending", ANN_LS = "hy58-ann-seen";

function lsGet(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }catch(e){ return d; } }
function lsSet(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
/* 好友缓存瘦身(2026-12-21):成员含头像dataURL(单张可达300KB)整表存localStorage必超限静默失败,
   缓存永远停在旧名单/空白。缓存只存渲染必需字段,大图字段(data:/超长)不进缓存,刷新回来再补真图。 */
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
  var slim = (list || []).map(slimMemberForCache);
  if (lsSet(MEMBERS_LS, { at: membersLoadedAt, list: slim })) return true;
  /* 还超限:再剥勋章图/头像字段,只留名单骨架也比空白强 */
  var mini = slim.map(function(u){ var o = {}; ["acct","name","display_name","signature","points","growth","vipUntil","vip_until","online","status","lastSeen","activeDays","todayOnlineSecs","onlineSecs","founder","postCount","post_count","isBot"].forEach(function(k){ if (u[k] !== undefined) o[k] = u[k]; }); return o; });
  return lsSet(MEMBERS_LS, { at: membersLoadedAt, list: mini });
}
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function fmt(n){ n = Number(n) || 0; return n.toLocaleString("en-US"); }
function pad2(n){ return (n < 10 ? "0" : "") + n; }
function myToken(){ var o = lsGet(ONL_LS, {}); return o.token || ""; }
function myAcct(){ var o = lsGet(ONL_LS, {}); if (o.acct != null) return String(o.acct); if (o.user && o.user.acct != null) return String(o.user.acct); return ""; }
function myName(){ var m = lsGet(MEM_LS, {}); return m.nickname || "我"; }
function admToken(){ var a = lsGet(ADM_LS, {}); return a.token || ""; }

function api(path, opt){
  opt = opt || {};
  var headers = { "Content-Type": "application/json" };
  var tk = opt.admin ? admToken() : myToken();
  if (tk) headers["Authorization"] = "Bearer " + tk;
  var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var timer = ctl ? setTimeout(function(){ ctl.abort(); }, 12000) : null;
  return fetch(API + path, { method: opt.method || "GET", headers: headers, keepalive: !!opt.keepalive,
    body: opt.body ? JSON.stringify(opt.body) : undefined, signal: ctl ? ctl.signal : undefined })
    .then(function(r){ if (timer) clearTimeout(timer); return r.json(); });
}
function toast(msg){
  var t = $("hy58-toast");
  if (!t){ t = document.createElement("div"); t.id = "hy58-toast"; t.className = "hy58-toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._tm); t._tm = setTimeout(function(){ t.classList.remove("show"); }, 2000);
}
/* VIP 等级（8级，2026-12-02定）：按成长值门槛 */
var VIP_NEED = [100, 800, 3000, 10000, 25000, 50000, 80000, 120000];
function vipLevel(u){
  if (!u) return 0;
  var until = u.vipUntil || u.vip_until || 0;
  if (until && until <= Date.now()) return 0; /* 先判到期:过期不信服务端旧等级 */
  if (typeof u.vipLevel === "number") return u.vipLevel;
  if (typeof u.vip_level === "number") return u.vip_level;
  if (typeof u.vip === "number") return u.vip;
  var g = Number(u.growth) || 0, lv = 0;
  for (var i = 0; i < VIP_NEED.length; i++){ if (g >= VIP_NEED[i]) lv = i + 1; }
  return lv;
}
function vipHTML(u){
  var lv = vipLevel(u);
  return lv > 0 ? '<span class="hy58-vip">VIP' + lv + '</span>' : '<span class="hy58-vip off">未开通</span>';
}
/* 在线等级(用户2026-12-04定一皇冠320天;同日改:新的旧的全部从1颗星开始):最低1级(1星,0活跃天也显示),之后每5活跃天升1级,4星=1月亮、4月亮=1太阳、4太阳=1皇冠;图标与个人页同款SVG */
var LVL_SVGS = {
  crown: '<svg class="lvl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.7-9.6L14.2 13 12 6.2 9.8 13l-5.1-4.6L3 18z" fill="#f2b33d" stroke="#b97e14" stroke-width="1.1" stroke-linejoin="round"/><rect x="3" y="19" width="18" height="2.2" rx="1.1" fill="#d99a26"/></svg>',
  sun: '<svg class="lvl-ico" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#f2b33d" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5 5l1.8 1.8M17.2 17.2L19 19M19 5l-1.8 1.8M6.8 17.2L5 19"/></g><circle cx="12" cy="12" r="4.6" fill="#ffd97a" stroke="#d99a26" stroke-width="1.2"/></svg>',
  moon: '<svg class="lvl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 14.6A8.6 8.6 0 1 1 9.4 3.8a7 7 0 0 0 10.8 10.8z" fill="#f2b33d" stroke="#b97e14" stroke-width="1.1" stroke-linejoin="round"/></svg>',
  star: '<svg class="lvl-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 6 6.6.7-4.9 4.4 1.4 6.5L12 16.9l-5.9 3.3 1.4-6.5L2.6 9.3l6.6-.7z" fill="#ffd97a" stroke="#d99a26" stroke-width="1.1" stroke-linejoin="round"/></svg>'
};
function lvPartsOf(activeDays){
  /* 口径统一:首级1星占0–<10活跃天(最低1级),之后每5天升1级,10天=2级、320天=64级1皇冠;弹窗进度同此算 */
  var L = Math.max(1, Math.floor(Math.max(0, Number(activeDays) || 0) / 5));
  var crown = Math.floor(L / 64), rem = L % 64;
  var sun = Math.floor(rem / 16); rem = rem % 16;
  var moon = Math.floor(rem / 4), star = rem % 4;
  return { level: L, crown: crown, sun: sun, moon: moon, star: star };
}
function lvIconsPlain(f){
  var p = lvPartsOf(f.activeDays), s = "";
  for (var i = 0; i < p.crown; i++) s += LVL_SVGS.crown;
  for (i = 0; i < p.sun; i++) s += LVL_SVGS.sun;
  for (i = 0; i < p.moon; i++) s += LVL_SVGS.moon;
  for (i = 0; i < p.star; i++) s += LVL_SVGS.star;
  return s;
}
function lvIconsHTML(f){
  var p = lvPartsOf(f.activeDays), s = "";
  for (var i = 0; i < p.crown; i++) s += LVL_SVGS.crown;
  for (i = 0; i < p.sun; i++) s += LVL_SVGS.sun;
  for (i = 0; i < p.moon; i++) s += LVL_SVGS.moon;
  for (i = 0; i < p.star; i++) s += LVL_SVGS.star;
  return '<button type="button" class="hy58-lvl-icons" data-lv-acct="' + esc(f.acct) + '" aria-label="在线等级' + p.level + '级，点我查看">' + s + '</button>';
}
function fmtActiveDays(d){ d = Math.max(0, Number(d) || 0); return String(Math.round(d * 2) / 2).replace(/\.0$/, ""); }
function fmtDurSecs(secs){ secs = Math.max(0, Math.floor(Number(secs) || 0)); var h = Math.floor(secs / 3600), m = Math.floor((secs % 3600) / 60); if (h > 0) return h + "小时" + (m ? m + "分钟" : ""); if (m > 0) return m + "分钟"; return "不到1分钟"; }
/* 累计在线时长口径:服务端 online_secs 累计秒数,满24小时「X天Y小时」,不满「X小时Y分钟」/「X分钟」 */
function fmtOnlineTotal(secs){ secs = Math.max(0, Math.floor(Number(secs) || 0)); var d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600); if (d > 0) return d + "天" + (h ? h + "小时" : ""); return fmtDurSecs(secs); }
function closeLvPop(){ var p = $("hy58-lvl-pop"); if (p) p.classList.remove("show"); window.HY58Back.remove(closeLvPop); }
function openLvPop(f){
  var pop = $("hy58-lvl-pop");
  if (!pop){
    pop = document.createElement("div"); pop.className = "hy58-lvl-pop"; pop.id = "hy58-lvl-pop";
    document.body.appendChild(pop);
    pop.addEventListener("click", function(e){ if (e.target === pop) closeLvPop(); });
  }
  var ad = Math.max(0, Number(f.activeDays) || 0);
  var p = lvPartsOf(ad);
  var isMe = String(f.acct) === myAcct();
  var html = '<div class="hy58-lvl-card"><div>' + lvIconsHTML(f) + '</div>'
    + '<h3 style="margin:8px 0 4px;font-size:16px">' + esc(f.name) + ' · 在线等级 ' + p.level + ' 级</h3>'
    + '<p>累计活跃 <b>' + fmtActiveDays(ad) + '</b> 天</p>';
  if (isMe){
    var lvStart = p.level <= 1 ? 0 : p.level * 5, lvNext = (p.level + 1) * 5;
    var into = ad - lvStart, pct = Math.round(into / (lvNext - lvStart) * 100), need = lvNext - ad;
    html += '<p>今天已在线 <b>' + fmtDurSecs(f.todayOnlineSecs) + '</b></p>'
      + '<div class="bar"><i style="width:' + pct + '%"></i></div>'
      + '<p>再活跃 <b>' + fmtActiveDays(need) + '</b> 天升到 ' + (p.level + 1) + ' 级</p>';
  }
  html += '<p class="mut">满2小时=1天，半小时起=半天 · 首级10天，之后每5天升1星</p>'
    + '<div style="margin-top:10px"><button class="hy58-bmsg" id="hy58-lvl-ok" style="width:100%">知道了</button></div></div>';
  pop.innerHTML = html;
  pop.classList.add("show");
  window.HY58Back.push(closeLvPop);
  $("hy58-lvl-ok").addEventListener("click", closeLvPop);
}
var AVCOLORS = ["#1f6fd0","#2fa05a","#d0831f","#c23a6e","#3a8ea5","#8a6d2f","#5b7fd0","#6e9c4f","#9c6ee0","#7a2fd0"];
function avColor(acct){
  var s = String(acct || "0"), h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVCOLORS[h % AVCOLORS.length];
}
/* 头像统一口径(2026-12-04用户定:不管在哪里头像必须一致):有图底色统一#22345c(QQ秀透明底透出此色);
   字头像底色=个人页预设色(红/蓝/金/墨,与个人页AVATARS同序),服务端没给预设时按账号哈希色兜底 */
var AV_BG = "#22345c";
var AV_PRESETS = ["#c93324", "#2f6fd0", "#d99a26", "#3d4b63"];
function avBgOf(f, pick){
  if (pick && pick.src) return AV_BG;
  var p = -1;
  if (f){
    if (typeof f.avatarPreset === "number") p = f.avatarPreset;
    else if (typeof f.avatar === "number") p = f.avatar;
    if (String(f.acct) === String(myAcct())){
      var m = lsGet(MEM_LS, null);
      if (m && typeof m.avatarPreset === "number") p = m.avatarPreset;
    }
  }
  if (p >= 0 && p < AV_PRESETS.length) return AV_PRESETS[p];
  return avColor(f && f.acct);
}
function pickName(u){ return u.displayName || u.display_name || u.name || u.nickname || ("账号" + (u.acct || "")); }
function lastSeenOf(u){ return u.lastSeen || u.last_seen || u.lastLogin || u.last_login || u.lastActive || u.last_active || 0; }
function agoText(ts){
  if (!ts) return "离线";
  var diff = Date.now() - Number(ts);
  if (diff < 60000) return "刚刚在线";
  var m = Math.floor(diff / 60000);
  if (m < 60) return m + "分钟前在线";
  var h = Math.floor(m / 60);
  if (h < 24) return h + "小时前在线";
  var d = Math.floor(h / 24);
  if (d > 7) return "离线"; /* 2026-12-21用户定:超过7天只显离线,7天内显几天前 */
  return d + "天前在线";
}
function isOnline(u){
  if (typeof u.online === "boolean") return u.online;
  var ls = lastSeenOf(u);
  return ls ? (Date.now() - Number(ls) < 90000) : false;
}
/* 在线状态(2026-12-03用户定,2026-12-04删游戏状态):在线/后台挂机/离线,随心跳上报,好友列表显示 */
var STATUS_LIST = ["online", "background", "offline"];
function statusOf(u){
  var st = u && (u.status || u.presence);
  var ls = lastSeenOf(u || {});
  var fresh = ls ? (Date.now() - Number(ls) < 150000) : (typeof (u || {}).online === "boolean" ? u.online : false);
  if (!fresh) return "offline";
  if (st === "gaming") return "online"; /* 旧状态兼容:游戏已删,按在线 */
  if (STATUS_LIST.indexOf(st) >= 0 && st !== "offline") return st;
  return "online";
}
/* C-M07：members 缓存只存原始数据，render 时按 lastSeen 重算新鲜度，状态现算（不固化拉取时刻的 online/status） */
function freshStatusOf(f){
  if (!f) return "offline";
  var raw = f.raw || f;
  var rawSt = raw.status || raw.presence || f.rawStatus || f.status;
  var rawOn = (typeof raw.online === "boolean" ? raw.online : (typeof f.rawOnline === "boolean" ? f.rawOnline : f.online));
  return statusOf({ status: rawSt, online: rawOn, lastSeen: f.lastSeen || lastSeenOf(raw) });
}
function statusText(f){
  var st = freshStatusOf(f);
  if (st === "background") return "后台挂机";
  if (st === "online") return "在线";
  return agoText(f.lastSeen);
}
function statusCls(f){
  var st = freshStatusOf(f);
  return st === "background" ? "bg" : (st === "online" ? "" : "off");
}
function myStatus(){
  if (document.hidden) return "background";
  return "online";
}
function myQQImg(){
  var st = lsGet(QQ_LS, null);
  if (st && st.equipped && st.equipped.charImg) return st.equipped.charImg;
  var g = st && st.gender;
  return g === "female" ? "assets/slim-girl-base-v20c.webp" : "assets/slim-boy-base-v20c.webp";
}
function qqImgOf(u){
  if (!u) return "assets/slim-boy-base-v20c.webp";
  if (u.qqImg) return u.qqImg;
  if (u.charImg) return u.charImg;
  if (u.qq_img) return u.qq_img;
  return u.gender === "female" ? "assets/slim-girl-base-v20c.webp" : "assets/slim-boy-base-v20c.webp";
}
/* 头像优先级(2026-12-03定版,2026-12-04修好友页):自定义头像 > QQ秀 > 名字字;本人与顶栏/个人页同源(hongying-member-v1) */
function avPickOf(f){
  if (!f) return { src: "", qq: false };
  var mode = f.avatarMode || "", img = f.avatarImg || "", qq = f.qqImg || f.charImg || f.qq_img || "";
  if (String(f.acct) === String(myAcct())){
    var m = lsGet(MEM_LS, null);
    if (m && m.avatarMode){ mode = m.avatarMode; img = m.avatarImg || img; if (m.avatarChar) qq = m.avatarChar; }
    if (!qq){ var q = lsGet(QQ_LS, null); if (q && q.equipped && q.equipped.charImg) qq = q.equipped.charImg; }
  }
  /* 后台自定义头像(81)优先级最高: 管理员上传图先用它, 清除后才走下面 */
  if (f.avatarImgAdmin) return { src: f.avatarImgAdmin, qq: false };
  /* 头像池头像(后台指定/模拟人)优先级最高(1.0.0.80): 有池头像先用它, 清除后才走下面 */
  if (f.avatar && /^avatar-\d{3}\.webp$/.test(f.avatar)) return { src: "avatars-real/" + f.avatar, qq: false };
  if (mode === "photo" && img) return { src: img, qq: false };
  if (mode === "qq" && qq) return { src: qq, qq: true };
  if (mode === "preset") return { src: "", qq: false };
  if (img) return { src: img, qq: false };
  if (f.avatar) return { src: /^(data:|https?:|assets\/|avatars-real\/)/.test(f.avatar) ? f.avatar : "avatars-real/" + f.avatar, qq: false };
  if (qq) return { src: qq, qq: true };
  return { src: "", qq: false };
}

/* ================= 样式（注入） ================= */
var css = ""
+ ".hy58-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);background:#1b2a47;color:#fff;border:1px solid var(--line);border-radius:12px;padding:9px 18px;font-size:13px;opacity:0;pointer-events:none;transition:.25s;z-index:9900;white-space:nowrap;max-width:92vw}"
+ ".hy58-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}"
/* 顶栏（topbar-sample2） */
+ "#user-name,#icon-vip,#icon-red{display:none!important}"
+ ".medalicon{width:32px!important;height:44px!important;padding:4px 0!important;box-sizing:border-box!important;background-clip:content-box!important}" /* 2026-12-07 红图标内容28px改32px */ /* 2026-12-07:红色个股折线图内容放大到28px(原勋章图22px,折线太细);槽位34x44不变,顶栏布局不动 */
+ ".quizbtn{font-size:20px!important;width:29px!important;height:44px!important;min-height:44px!important;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;flex:none;position:relative}"
+ ".topiconbtn{position:relative;border:none;background:none;font-size:20px;padding:0;height:44px;min-height:44px;line-height:1;width:29px;display:inline-flex;align-items:center;justify-content:center;flex:none;color:var(--ink)}"
+ ".topiconbtn .reddot{position:absolute;top:9px;right:8px;width:8px;height:8px;border-radius:50%;background:#ff3b30;border:1px solid #fff}"
+ ".quizbtn .reddot{top:9px;right:8px}"
+ ".topiconbtn.active{outline:2px solid var(--accent);outline-offset:-2px;border-radius:8px}" /* 2026-12-07 点亮放大:offset-7改-2 */
+ ".topicons{gap:1px!important;display:flex!important;flex:0 1 auto!important;justify-content:flex-end!important;margin-left:auto!important;min-width:0!important}"
+ ".topicons>*{flex:none!important;min-width:0!important}"
+ ".topicons .userchip{justify-content:center!important;padding:0!important;width:36px!important}"
+ ".topicons .medalwrap{display:flex;align-items:center;justify-content:center;width:32px;height:44px;flex:none}"
+ ".topicons .medalwrap .medalicon{width:100%!important;height:100%!important}"
+ "@media (max-width:400px){.topicons .uavatar{width:32px!important;height:32px!important}}"
+ ".appbar .spacer{min-width:0!important}"
+ ".quizbtn.active{outline:2px solid var(--accent);outline-offset:-2px;border-radius:8px}" /* 2026-12-07 点亮放大:offset-7改-2 */
+ ".medalicon.active{outline:2px solid var(--accent);outline-offset:-2px;border-radius:8px}" /* 2026-12-07 点亮放大:offset-8改-2 */
/* 全屏页通用 */
+ ".hy58-page{position:fixed;inset:0;background:var(--bg);color:var(--ink);z-index:9000;overflow-y:auto;-webkit-overflow-scrolling:touch}"
+ ".hy58-page[hidden]{display:none!important}"
+ ".hy58-wrap{max-width:460px;margin:0 auto;padding:0 14px 96px}"
+ ".hy58-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:6px;padding:12px 0 10px;background:var(--bg)}"
+ ".hy58-back{flex:none;width:36px;height:36px;margin-left:-6px;display:flex;align-items:center;justify-content:center;color:var(--ink);font-size:26px;line-height:1;background:none;border:none;cursor:pointer}"
+ ".hy58-title{font-size:17px;font-weight:700;letter-spacing:.5px}"

+ ".hy58-vip{background:#ffaa00;color:#3a2400;border-radius:6px;padding:0 5px;font-weight:800;font-size:11px;line-height:1.6;display:inline-block;flex:none;white-space:nowrap}"
+ ".hy58-vip.off{background:#5b6a84;color:#fff}"
+ ".hy58-lvl-icons{display:inline-flex;align-items:center;gap:1px;margin-left:4px;vertical-align:middle;cursor:pointer;background:none;border:none;padding:0;font:inherit;color:inherit}"
+ ".hy58-lvl-icons .lvl-ico{width:14px;height:14px;flex:none;display:block}"
+ ".hy58-lvl-pop{position:fixed;inset:0;background:rgba(3,6,14,.72);display:none;align-items:center;justify-content:center;z-index:9600;padding:18px}"
+ ".hy58-lvl-pop.show{display:flex}"
+ ".hy58-lvl-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px 16px;max-width:320px;width:100%;text-align:center;color:var(--ink)}"
+ ".hy58-lvl-card .lvl-ico{width:26px;height:26px}"
+ ".hy58-lvl-card .bar{height:7px;border-radius:4px;background:var(--line);margin:10px 0 6px;overflow:hidden}"
+ ".hy58-lvl-card .bar i{display:block;height:100%;background:linear-gradient(90deg,#f2b33d,#ffd97a);border-radius:4px}"
+ ".hy58-lvl-card p{font-size:13px;margin:6px 0;color:var(--ink)}"
+ ".hy58-lvl-card .mut{color:var(--muted);font-size:12px}"
+ ".hy58-empty{color:var(--muted);font-size:13px;text-align:center;padding:14px 0}"
/* 好友（friends-sample 逐项） */
+ ".hy58-fwrap{max-width:420px;margin:0 auto;padding:10px 12px 28px}"
+ ".hy58-search{display:flex;gap:8px;margin-bottom:14px}"
+ ".hy58-search input{flex:1;background:var(--panel);border:1.5px solid var(--line);border-radius:12px;color:var(--ink);padding:10px 12px;font-size:14px;outline:none;min-width:0}"
+ ".hy58-search input:focus{border-color:var(--accent)}"
+ ".hy58-sec{font-size:13px;font-weight:800;color:var(--muted);margin:16px 2px 8px;display:flex;align-items:center;gap:6px}"
+ ".hy58-fav{width:44px;height:44px;flex:none;border-radius:50%;background:#22345c;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;position:relative}"
+ ".hy58-fav .dot{position:absolute;right:0;bottom:0;width:11px;height:11px;border-radius:50%;border:2px solid var(--panel)}"
+ ".hy58-fav img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}"
+ ".hy58-fav img.qq{object-position:50% 0}"
+ ".hy58-fav.hasimg .hy58-fav-ch{visibility:hidden}"
+ ".hy58-mavw.hasimg .hy58-mav-ch{visibility:hidden}"
+ ".hy58-fav .dot.on{background:var(--good)}.hy58-fav .dot.off{background:#5b6a84}.hy58-fav .dot.bg{background:#f5b93f}"
+ ".hy58-friend{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;margin-bottom:8px;width:100%;text-align:left;color:var(--ink);cursor:pointer}"
+ ".hy58-friend .meta{flex:1;min-width:0}"
+ ".hy58-friend:focus-visible{outline:2px solid var(--accent);outline-offset:2px}"
+ ".hy58-fname{font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px;min-width:0}"
+ ".hy58-fname-t{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+ ".hy58-fname .hy58-lvl-icons{flex:none;margin-left:0}"
+ ".hy58-fsub{font-size:12px;color:var(--muted);margin-top:2px}"
+ ".hy58-onl{font-size:11px;color:var(--good);flex:none}"
+ ".hy58-onl.off{color:var(--muted)}.hy58-onl.bg{color:#d99a16}"
+ "html[data-theme=\"light\"] .hy58-onl{color:#077a4a}html[data-theme=\"light\"] .hy58-onl.off{color:var(--muted)}html[data-theme=\"light\"] .hy58-onl.bg{color:#8a5f00}"
+ "html[data-theme=\"light\"] .hy58-chatbar .st{color:#077a4a}html[data-theme=\"light\"] .hy58-chatbar .st.off{color:var(--muted)}"
+ ".hy58-unreadn{flex:none;background:#ff3b30;color:#fff;border-radius:999px;font-size:11px;font-weight:800;padding:1px 7px;line-height:1.5}"
+ ".hy58-sw{width:88px;height:44px;min-height:44px;border-radius:999px;background:var(--panel2);border:1.5px solid var(--line);position:relative;flex:none;border:0;cursor:pointer;padding:0}"
+ ".hy58-sw::after{content:'✕';position:absolute;left:3px;top:2.5px;width:36px;height:36px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900;color:#8a97ad;line-height:1;transition:left .18s,color .18s}"
+ ".hy58-sw.on{background:#2563eb}.hy58-sw.on::after{content:'✓';left:47px;color:#2563eb}"
+ ".hy58-overlay{position:fixed;inset:0;background:rgba(3,6,14,.72);display:none;align-items:flex-end;justify-content:center;z-index:9200}"
+ ".hy58-overlay.show{display:flex}"
+ ".hy58-sheet{background:var(--panel);border-radius:20px 20px 0 0;width:100%;max-width:420px;padding:18px 16px 24px;border-top:1px solid var(--line);color:var(--ink);max-height:88dvh;overflow-y:auto}"
+ ".hy58-sheet .head{display:flex;align-items:center;gap:12px}"
+ ".hy58-sheet .hy58-fav{width:56px;height:56px;font-size:22px}"
+ ".hy58-sheet h2{margin:0;font-size:18px;display:flex;align-items:center;gap:7px;flex-wrap:wrap;min-width:0}"
+ ".hy58-cname{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+ ".hy58-sheet h2 .hy58-lvl-icons{flex:0 1 auto;flex-wrap:wrap;min-width:0;margin-left:0}"
+ ".hy58-sheet .acct{color:var(--muted);font-size:12px;margin-top:3px}"
+ ".hy58-sheet .sig{color:var(--ink);font-size:13px;margin-top:5px;text-align:left;line-height:1.5;white-space:normal;word-break:break-word;overflow-wrap:anywhere}"
+ ".hy58-sheet .head>div{min-width:0;flex:1}"
+ ".hy58-close{margin-left:auto;background:var(--chip);color:var(--ink);width:32px;height:32px;border-radius:50%;font-size:15px;flex:none;border:none;cursor:pointer}"
+ ".hy58-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:16px 0}"
+ ".hy58-stat{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 4px;text-align:center;min-width:0;display:flex;flex-direction:column}"
+ ".hy58-stat b{display:flex;align-items:center;justify-content:center;flex:1;font-size:15px;white-space:nowrap;min-width:0}"
+ ".hy58-stat span{font-size:11px;color:var(--muted);white-space:nowrap}"
+ ".hy58-stat b.hy58-lv-cell{flex-direction:column;gap:1px}"
+ ".hy58-lv-icons{display:flex;flex-wrap:wrap;justify-content:center;gap:1px;max-width:100%}"
+ ".hy58-lv-icons .lvl-ico{width:13px;height:13px;flex:none;display:block}"
+ ".hy58-lv-num{white-space:nowrap}"
+ ".hy58-medals{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 12px}"
+ ".hy58-medal{background:var(--chip);border:1px solid var(--line);border-radius:999px;padding:3px 10px;font-size:12px;display:inline-flex;align-items:center;gap:5px}"
+ ".hy58-medal-ico{width:18px;height:18px;object-fit:contain;flex:none}"
+ ".hy58-medal.founder{border-color:#ffaa00;color:#ffaa00}"
+ ".hy58-medals-row{display:flex;gap:5px;flex-wrap:nowrap;overflow:hidden;margin:4px 0 12px;align-items:center}"
+ ".hy58-medal-more{font-size:13px;color:var(--muted);white-space:nowrap;margin-left:2px}"
+ ".hy58-medals-row .hy58-medal-ico{width:24px;height:24px}"
+ ".hy58-medals-row .founder{border-radius:50%;outline:1.5px solid #ffaa00;outline-offset:-1.5px}"
+ ".hy58-medalpop{position:fixed;inset:0;background:rgba(3,6,14,.72);display:none;align-items:center;justify-content:center;z-index:9600;padding:18px}"
+ ".hy58-medalpop.show{display:flex}"
+ ".hy58-medalcard{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;max-width:340px;width:100%;color:var(--ink)}"
+ ".hy58-medalcard h3{margin:0 0 10px;font-size:16px;display:flex;align-items:center}"
+ ".hy58-medalcard .hy58-medals{max-height:46vh;overflow-y:auto;margin:0}"
+ ".hy58-srow{display:flex;align-items:center;gap:8px;padding:11px 2px;border-top:1px solid var(--line);font-size:14px}"
+ ".hy58-srow .lab{flex:1}"
+ ".hy58-pill{font-size:11px;border-radius:999px;padding:2px 9px;font-weight:700}"
+ ".hy58-pill.open{background:rgba(47,206,143,.15);color:var(--good)}"
+ ".hy58-pill.shut{background:rgba(147,165,192,.15);color:var(--muted)}"
+ ".hy58-wl{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}"
+ ".hy58-wl span{background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:3px 9px;font-size:12px}"
+ ".hy58-acts{display:flex;gap:8px;margin-top:16px}"
+ ".hy58-acts button{flex:1;border-radius:12px;padding:11px 0;font-weight:800;font-size:14px;border:none;cursor:pointer}"
+ ".hy58-bmsg{background:var(--accent);color:#03222e}"
/* 聊天（chat-sample5 逐项） */
+ ".hy58-chatpage{position:fixed;inset:0;background:var(--bg);color:var(--ink);z-index:9100;display:flex;flex-direction:column}"
+ ".hy58-chatpage[hidden]{display:none!important}"
+ ".hy58-chatwrap{max-width:420px;margin:0 auto;width:100%;height:100dvh;display:flex;flex-direction:column}"
+ ".hy58-chatbar{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line);background:var(--panel2);flex:none}"
+ ".hy58-chatbar .who{min-width:0}"
+ ".hy58-chatbar h1{font-size:17px;margin:0;font-weight:800;display:flex;align-items:center;gap:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+ ".hy58-chatbar .st{font-size:12px;color:var(--good);margin-top:2px;display:flex;align-items:center;gap:5px}"
+ ".hy58-chatbar .st.off{color:var(--muted)}"
+ ".hy58-chatbar .st .dot{width:8px;height:8px;border-radius:50%;background:var(--good);flex:none}"
+ ".hy58-chatbar .st.off .dot{background:#5b6a84}.hy58-chatbar .st.bg .dot{background:#f5b93f}"
+ ".hy58-msgs{flex:1;min-height:0;overflow-y:auto;padding:14px 12px 10px}"
+ ".hy58-day{text-align:center;color:var(--muted);font-size:11px;margin:2px 0 12px}"
+ ".hy58-unreaddiv{display:flex;align-items:center;gap:8px;color:var(--red);font-size:11px;font-weight:700;margin:14px 0}"
+ ".hy58-unreaddiv::before,.hy58-unreaddiv::after{content:'';flex:1;height:1px;background:var(--red);opacity:.5}"
+ ".hy58-mrow{display:flex;gap:8px;margin-bottom:14px;align-items:flex-end}"
+ ".hy58-mrow.me{flex-direction:row-reverse}"
+ ".hy58-mav{width:48px;height:72px;flex:none;border-radius:8px;background:#22345c;object-fit:contain;object-position:center bottom;display:block}"
+ ".hy58-mavw{width:48px;height:72px;flex:none;border-radius:8px;position:relative;display:flex;align-items:center;justify-content:center;color:#fff;font-size:22px;font-weight:800;overflow:hidden}"
+ ".hy58-mavw img.hy58-mav{position:absolute;inset:0;width:100%;height:100%}"
+ ".hy58-mavsp{width:48px;height:72px;flex:none}"
+ ".hy58-mav.ph{object-fit:cover;object-position:50% 50%}"
+ ".hy58-mavch{width:48px;height:72px;flex:none;border-radius:8px;background:#22345c;color:#fff;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800}"
+ ".hy58-mavch.me{background:#22345c}"
+ ".hy58-bub{max-width:72%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.5;word-break:break-word}"
+ ".hy58-mrow.other .hy58-bub{background:var(--chip);color:var(--ink);border-bottom-left-radius:4px}"
+ ".hy58-mrow.me .hy58-bub{background:#d92d20;color:#fff;border-bottom-right-radius:4px}"
+ ".hy58-bub.pending{opacity:.6}"
+ ".hy58-tm{font-size:10px;color:var(--muted);flex:none;padding-bottom:2px}"
+ ".hy58-composer{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--panel2);flex:none}"
+ ".hy58-composer input{flex:1;background:var(--panel);border:1.5px solid var(--line);border-radius:12px;color:var(--ink);padding:10px 12px;font-size:14px;outline:none;min-width:0}"
+ ".hy58-composer input:focus{border-color:var(--accent)}"
+ ".hy58-send{background:#d92d20;color:#fff;border-radius:12px;padding:0 18px;font-weight:800;font-size:14px;flex:none;border:none;cursor:pointer}"
+ ".hy58-send:disabled{opacity:.45}"
+ "html[data-theme=\"light\"] .hy58-send:disabled{opacity:1;background:#c3cede;color:#33465e}"
/* 可关闭弹窗（公告/更新提示） */
+ ".hy58-pop{position:fixed;inset:0;background:rgba(3,6,14,.72);display:none;align-items:center;justify-content:center;z-index:9500;padding:20px}"
+ ".hy58-pop.show{display:flex}"
+ ".hy58-popcard{background:var(--panel);border:1px solid var(--line);border-radius:16px;width:100%;max-width:380px;padding:18px 16px 16px;color:var(--ink)}"
+ ".hy58-popcard h3{margin:0 0 10px;font-size:17px;display:flex;align-items:center;gap:8px}"
+ ".hy58-popcard .body{font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word;max-height:50dvh;overflow-y:auto}"
+ ".hy58-popcard .acts{margin-top:16px}"
+ ".hy58-popcard .acts button{width:100%;border-radius:12px;padding:11px 0;font-weight:800;font-size:14px;border:none;cursor:pointer;background:#d92d20;color:#fff}"
/* 后台补强卡 */
+ ".hy58-adm-log{font-size:12px;color:var(--muted);line-height:1.7;max-height:220px;overflow-y:auto}"
+ ".hy58-adm-log b{color:var(--ink)}"
+ ".hy58-adm-ta{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:14px;outline:none;min-height:64px;resize:vertical}"
+ ".adm-inv-row .hy58-inv-ops{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}"
+ ".adm-inv-row .hy58-inv-ops button{margin-left:0}";
var st = document.createElement("style"); st.id = "hy58-style"; st.textContent = css;
(document.head || document.documentElement).appendChild(st);

/* ================= 返回栈 + 边缘滑动（第70/71项） ================= */
var backStack = [];
window.HY58Back = {
  push: function(fn){ if (typeof fn === "function" && backStack.indexOf(fn) < 0) backStack.push(fn); },
  pop: function(){ var fn = backStack.pop(); if (fn){ try{ fn(); }catch(e){} return true; } return false; },
  remove: function(fn){ var i = backStack.indexOf(fn); if (i >= 0) backStack.splice(i, 1); },
  size: function(){ return backStack.length; }
};
(function(){
  var sx = 0, sy = 0, edge = 0; /* edge: 1=左边缘 2=右边缘 */
  document.addEventListener("touchstart", function(e){
    edge = 0;
    if (!e.touches || !e.touches[0]) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    if (sx <= 24) edge = 1;
    else if (sx >= window.innerWidth - 24) edge = 2;
  }, { passive: true });
  document.addEventListener("touchend", function(e){
    if (!edge || !backStack.length) return; /* 栈空不拦截，让系统回桌面 */
    if (!e.changedTouches || !e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dy) > Math.abs(dx)) return;
    if ((edge === 1 && dx > 60) || (edge === 2 && dx < -60)) window.HY58Back.pop();
    edge = 0;
  }, { passive: true });
})();
/* v1.0.0.59 滑动返回补注册：改密码页/兑换二选一/兑换二次确认/注册页/注册成功页
   观察 hidden 变化，开时入栈、关时出栈，边缘滑动与返回键都只退一层 */
(function(){
  function watchHidden(id, closeFn){
    function watch(){
      var v = $(id); if (!v) return;
      var mo = new MutationObserver(function(){
        if (!v.hidden) window.HY58Back.push(closeFn);
        else window.HY58Back.remove(closeFn);
      });
      mo.observe(v, { attributes: true, attributeFilter: ["hidden"] });
      if (!v.hidden) window.HY58Back.push(closeFn);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  }
  function hideById(id){ var v = $(id); if (v) v.hidden = true; }
  function backToLogin(){
    hideById("view-reg"); hideById("view-success");
    var l = $("view-login"); if (l) l.hidden = false;
  }
  watchHidden("pwdView", function(){ hideById("pwdView"); });
  watchHidden("redeemChoice", function(){ hideById("redeemChoice"); });
  watchHidden("redeemConfirm", function(){ hideById("redeemConfirm"); });
  watchHidden("view-reg", backToLogin);
  watchHidden("view-success", backToLogin);
})();
/* v1.0.0.59 iframe 板块（股息测算参数等子页弹窗）边缘滑动：
   子页内的触摸不冒泡到父页，给每个 iframe 文档补边缘手势，转交父页 __hongyingBack 逐层关 */
(function(){
  function attachOne(f){
    try{
      var doc = f.contentDocument; if (!doc || doc._hyEdge) return;
      doc._hyEdge = true;
      var sx = 0, sy = 0, edge = 0;
      doc.addEventListener("touchstart", function(e){
        edge = 0;
        if (!e.touches || !e.touches[0]) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
        var w = f.clientWidth || 360;
        if (sx <= 24) edge = 1;
        else if (sx >= w - 24) edge = 2;
      }, { passive: true });
      doc.addEventListener("touchend", function(e){
        if (!edge) return;
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - sx;
        var dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dy) > Math.abs(dx)) return;
        if ((edge === 1 && dx > 60) || (edge === 2 && dx < -60)){
          if (typeof window.__hongyingBack === "function") window.__hongyingBack();
        }
        edge = 0;
      }, { passive: true });
    }catch(err){}
  }
  function attachAll(){
    var frs = document.querySelectorAll(".modframe");
    for (var i = 0; i < frs.length; i++) attachOne(frs[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attachAll); else attachAll();
  setInterval(attachAll, 2000);
})();
/* 后台页（#adminView）注册返回栈，修边缘滑动回桌面（第71项） */
(function(){
  function closeAdmin(){ var v = $("adminView"); if (v) v.hidden = true; }
  function watch(){
    var v = $("adminView"); if (!v) return;
    var mo = new MutationObserver(function(){
      if (!v.hidden){ window.HY58Back.push(closeAdmin); injectAdminCards(); }
      else window.HY58Back.remove(closeAdmin);
    });
    mo.observe(v, { attributes: true, attributeFilter: ["hidden"] });
    if (!v.hidden){ window.HY58Back.push(closeAdmin); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
})();

/* 顶栏蓝圈统一（2026-12-04 用户定）：四图标在对应页面时亮、离开去掉、同时只亮一个 */
function syncTopActive(){
  var fr = $("hy58-fr-page"), ch = $("hy58-chat-page");
  var mine = $("page-mine"), lesson = $("page-lesson"), news = $("page-news");
  var dt = $("hy-dt-page");
  var watch = $("page-watch");
  var id = null;
  if (dt && !dt.hidden) id = "btn-dongtai";
  else if ((fr && !fr.hidden) || (ch && !ch.hidden)) id = "btn-friends";
  else if (lesson && !lesson.classList.contains("hidden")) id = "btn-quiz";
  else if (watch && !watch.classList.contains("hidden")) id = "icon-medal"; /* 2026-12-07:顶栏图标换成红色个股折线图,在观察名单页亮;我的页不再亮它(勋章入口已回个人主页勋章墙) */
  ["icon-medal", "btn-friends", "btn-dongtai", "btn-quiz"].forEach(function(x){ var el = $(x); if (el) el.classList.toggle("active", x === id); });
}
window.__hySyncTopActive = syncTopActive;
/* ================= 顶栏改造（topbar-sample2 / 第67/69项） ================= */
var friendsDot = null;
function buildTopbar(){
  var icons = document.querySelector(".topicons");
  if (!icons) return;
  /* 头像并入图标容器，与勋章/新闻/好友/动态/答题同槽等距（2026-12-04 用户截图反馈） */
  var chip = $("user-chip");
  if (chip && chip.parentNode !== icons) icons.insertBefore(chip, icons.firstChild);
  /* 勋章图包一层等分槽（img 本身缩不下 44px，包层后与其它图标同宽） */
  var medal = $("icon-medal");
  if (medal && medal.parentNode === icons){
    var mw = document.createElement("span");
    mw.className = "medalwrap";
    icons.insertBefore(mw, medal);
    mw.appendChild(medal);
  }
  if ($("btn-friends")) return; /* 2026-12-07:报纸图标已去掉,重入守卫改查好友钮 */
  var quiz = $("btn-quiz");
  function mkBtn(id, label, title){
    var b = document.createElement("button");
    b.className = "topiconbtn"; b.id = id; b.type = "button";
    b.setAttribute("aria-label", title); b.title = title; b.textContent = label;
    return b;
  }
  var bFriends = mkBtn("btn-friends", "👥", "好友");
  friendsDot = document.createElement("span");
  friendsDot.className = "reddot"; friendsDot.hidden = true;
  bFriends.appendChild(friendsDot);
  bFriends.addEventListener("click", function(){ openFriends(); });
  if (quiz){ icons.insertBefore(bFriends, quiz); }
  else { icons.appendChild(bFriends); }
  /* 按钮后建，按当前页面统一补蓝圈 */
  syncTopActive();
}

/* ================= 好友（friends-sample + 第81项全员好友） ================= */
var membersCache = [], unreadByAcct = {}, unreadTotal = 0, frOffline = false; /* 2026-12-04:连不上显示真实空状态,不编造名单 */
var membersLoading = false; /* 2026-12-08 缓存优先②: /api/members 拉取中, 此时空名单显"加载中…"而非"暂无成员"(防 refreshUnread 先回盖掉占位) */
var frStatusTimer = null; /* 2026-12-08 缓存优先②: 好友页打开期间每30秒就地更新状态位, 关页即停 */
function normMember(u){
  /* C-M07: 缓存只存原始数据（rawStatus/rawOnline/lastSeen + raw），online/status 仅为拉取时刻快照，render 时由 freshStatusOf 现算 */
  var _st = statusOf(u);
  return {
    acct: String(u.acct != null ? u.acct : (u.account || "")),
    name: pickName(u), points: Number(u.points) || 0, growth: Number(u.growth) || 0,
    signature: (typeof u.signature === "string" ? u.signature.trim().slice(0, 30) : ""),
    vipLevel: (typeof u.vipLevel === "number" ? u.vipLevel : (typeof u.vip_level === "number" ? u.vip_level : (typeof u.vip === "number" ? u.vip : undefined))),
    vipUntil: u.vipUntil || u.vip_until || 0, online: _st !== "offline", status: _st, lastSeen: lastSeenOf(u),
    rawStatus: u.status || u.presence || "", rawOnline: (typeof u.online === "boolean" ? u.online : undefined),
    medals: (function(){ var earned = Array.isArray(u.medals) ? u.medals.map(function(m){ if (typeof m === "string") return { id: "", name: m }; return { id: m.id || "", name: m.name || m.id || "", img: m.img || "" }; }).filter(function(m){ return m.name; }) : []; if (typeof window.__hyPickMedals === "function"){ try{ return window.__hyPickMedals(String(u.acct != null ? u.acct : (u.account || "")), earned); }catch(e){} } return sortMedalsBest(earned); })(), /* 2026-12-07 好友弹窗勋章与个人主页同步:同用pickMedals(账号种子固定随机4-8枚),不用服务端实获(镜像号实获为0) */
    seeWl: (u.seeWl != null ? !!u.seeWl : (u.watchVisible != null ? !!u.watchVisible : (u.watch_visible != null ? !!u.watch_visible : false))),
    wl: Array.isArray(u.wl) ? u.wl : (Array.isArray(u.watchlist) ? u.watchlist : []),
    gender: u.gender, qqImg: u.qqImg || u.charImg || u.qq_img || "", founder: !!u.founder,
    avatar: u.avatar || "", avatarMode: u.avatarMode || "", avatarImg: u.avatarImg || "", avatarImgAdmin: u.avatarImgAdmin || "", avatarPreset: (typeof u.avatarPreset === "number" ? u.avatarPreset : (typeof u.avatar === "number" ? u.avatar : -1)),
    activeDays: Number(u.activeDays) || 0, todayOnlineSecs: Number(u.todayOnlineSecs) || 0, onlineSecs: Number(u.onlineSecs) || 0,
    postCount: (typeof u.postCount === "number" ? u.postCount : (typeof u.post_count === "number" ? u.post_count : null)),
    raw: u
  };
}
function frAvHTML(f){
  var _fs = freshStatusOf(f);
  var dot = '<span class="dot ' + (_fs === "background" ? "bg" : (_fs !== "offline" ? "on" : "off")) + '"></span>';
  var pick = avPickOf(f);
  var img = pick.src ? '<img' + (pick.qq ? ' class="qq"' : '') + ' src="' + esc(pick.src) + '" alt="" onload="this.parentNode.classList.add(\'hasimg\')" onerror="this.style.display=\'none\'" />' : "";
  return '<span class="hy58-fav"' + (f && String(f.acct) === myAcct() ? ' data-self="1"' : '') + ' style="background:' + esc(avBgOf(f, pick)) + '"><span class="hy58-fav-ch">' + esc(String(f.name).charAt(0)) + '</span>' + img + dot + '</span>';
}
function renderFriends(filter){
  var box = $("hy58-friend-list"); if (!box) return;
  filter = (filter || "").trim();
  var list = membersCache.filter(function(f){ return !filter || f.acct.indexOf(filter) >= 0 || f.name.indexOf(filter) >= 0; });
  /* 2026-12-07 用户定排序：在线在前，后台居中，离线在后；同状态按账号数字先短后长，同长度按数字从小到大（只改顺序，不改卡片内容与状态判定） */
  list.sort(function(a, b){
    var rank = function(s){ return s === "online" ? 0 : (s === "background" ? 1 : 2); };
    var ao = rank(freshStatusOf(a)), bo = rank(freshStatusOf(b));
    if (ao !== bo) return ao - bo;
    var an = String(a.acct || ""), bn = String(b.acct || "");
    if (an.length !== bn.length) return an.length - bn.length;
    return (parseInt(an, 10) || 0) - (parseInt(bn, 10) || 0);
  });
  var cnt = $("hy58-friend-cnt");
  /* 2026-12-08 缓存优先②: 冷启动拉取中且无缓存时不写"0人", 等名单回来再写数 */
  if (cnt && !(membersLoading && !membersCache.length)) cnt.textContent = "（" + membersCache.length + "人 · 在线" + membersCache.filter(function(f){ return freshStatusOf(f) !== "offline"; }).length + "）";
  box.innerHTML = list.length ? list.map(function(f){
    var un = unreadByAcct[f.acct] || 0;
    return '<div class="hy58-friend" role="button" tabindex="0" data-acct="' + esc(f.acct) + '">' + frAvHTML(f) +
      '<span class="meta"><span class="hy58-fname"><span class="hy58-fname-t">' + esc(f.name) + '</span>' + vipHTML(f) + lvIconsHTML(f) + '</span>' +
      '<span class="hy58-fsub" style="display:block">账号 ' + esc(f.acct) + '</span></span>' +
      (un ? '<span class="hy58-unreadn">' + un + '</span>' : "") +
      '<span class="hy58-onl ' + statusCls(f) + '">' + statusText(f) + '</span></div>';
  }).join("") : '<div class="hy58-empty">' + (filter ? "没找到这个成员" : (frOffline ? "连不上服务器，稍后再试" : (membersLoading ? "加载中…" : "暂无成员"))) + '</div>';
  box.querySelectorAll(".hy58-friend").forEach(function(b){
    b.addEventListener("click", function(){ openFriendCard(b.dataset.acct); });
    b.addEventListener("keydown", function(e){ if (e.key === "Enter" || e.key === " "){ e.preventDefault(); openFriendCard(b.dataset.acct); } });
  });
  box.querySelectorAll("[data-lv-acct]").forEach(function(s){
    s.addEventListener("click", function(e){
      e.stopPropagation();
      var f2 = membersCache.filter(function(x){ return x.acct === s.dataset.lvAcct; })[0];
      if (f2) openLvPop(f2);
    });
  });
}
var membersLoadedAt = 0, membersLastOk = true;
/* 好友列表先显缓存（2026-12-07）：members 上次成功拉取后存本地，冷启动进列表先显旧名单 */
try{ var _sm = lsGet(MEMBERS_LS, null); if (_sm && Array.isArray(_sm.list) && _sm.list.length){ membersCache = _sm.list.map(normMember); membersLoadedAt = _sm.at || 0; } }catch(e){}
var membersInflight = null;
function loadMembers(force){
  /* 好友页缓存优先(2026-12-21用户定):秒显上次列表,后台刷新换新,不空白;
     不再5分钟内直接返回不刷新(旧口径重进看到的还是旧数),并发只发一轮。 */
  if (membersInflight) return membersInflight;
  membersLoading = true; /* 拉取中标记,期间 renderFriends 空名单显"加载中…"而非"暂无成员" */
  membersInflight = api("/api/members").then(function(d){
    membersLoading = false; membersInflight = null;
    var list = (d && (d.members || d.list || d.users)) || null;
    if (Array.isArray(list)){
      frOffline = false;
      membersLoadedAt = Date.now();
      membersLastOk = true;
      membersCache = list.map(normMember);
      saveMembersCache(list);
    } else {
      /* 刷新失败：留着旧名单，不清空（frOffline 只在完全没缓存时才影响空状态文案） */
      membersLastOk = false;
      if (!membersCache.length) frOffline = true;
    }
    renderFriends(($("hy58-fr-q") || {}).value || "");
    return membersLastOk;
  }).catch(function(){
    membersLoading = false; membersInflight = null;
    membersLastOk = false;
    if (!membersCache.length) frOffline = true;
    renderFriends(($("hy58-fr-q") || {}).value || "");
    return false;
  });
  return membersInflight;
}
var lastCardAcct = "";
function openFriendCard(acct){
  var f = membersCache.filter(function(x){ return x.acct === String(acct); })[0];
  if (!f){
    /* 缓存里没有：强制拉一次再开（冷启动/新成员），拉不到也不静默无反应 */
    loadMembers(true).then(function(){
      var f2 = membersCache.filter(function(x){ return x.acct === String(acct); })[0];
      if (f2) openFriendCard(acct); else toast("没找到这个好友，稍后再试");
    });
    return;
  }
  lastCardAcct = String(acct);
  var sheet = $("hy58-fr-sheet"), ov = $("hy58-fr-overlay");
  var _isMe = String(f.acct) === myAcct();
  var _vlv = vipLevel(f);
  sheet.innerHTML =
    '<div class="head">' + frAvHTML(f) +
    '<div><h2><span class="hy58-cname">' + esc(f.name) + '</span>' + vipHTML(f) + lvIconsHTML(f) + '</h2><div class="acct">账号 ' + esc(f.acct) + ' · ' + statusText(f) + '</div>' + (f.signature ? '<div class="sig">' + esc(f.signature) + '</div>' : '') + '</div>' +
    '<button class="hy58-close" id="hy58-fr-close" aria-label="关闭">✕</button></div>' +
    '<div class="hy58-grid">' +
    '<div class="hy58-stat" data-lv-acct="' + esc(f.acct) + '" role="button" aria-label="在线等级' + lvPartsOf(f.activeDays).level + '级，点我查看" style="cursor:pointer"><b class="hy58-lv-cell"><span class="hy58-lv-icons">' + lvIconsPlain(f) + '</span><span class="hy58-lv-num">' + lvPartsOf(f.activeDays).level + '级</span></b><span>在线等级</span></div>' +
    '<div class="hy58-stat"><b>' + fmtOnlineTotal(f.onlineSecs) + '</b><span>累计在线时长</span></div>' +
    '<div class="hy58-stat"><b>' + (_vlv > 0 ? _vlv : "未开通") + '</b><span>VIP等级</span></div></div>' +
    '<div class="hy58-sec" style="margin-top:0">勋章（' + f.medals.length + '）</div>' +
    (f.medals.length ?
      '<div class="hy58-medals-row" id="hy58-fr-medals" role="button" aria-label="勋章共' + f.medals.length + '枚，点我查看全部" style="cursor:pointer">' + f.medals.slice(0, 6).map(function(m){ /* 2026-12-07 用户定:行内最多展示6枚,多的点进勋章弹窗看 */
        var isFounderMedal = (m.id === "m0" || m.name === "创世勋章");
        var img = medalImgOf(m);
        return img ? '<img class="hy58-medal-ico' + (isFounderMedal ? " founder" : "") + '" src="' + esc(img) + '" alt="' + esc(m.name) + '" />' : '<span class="hy58-medal-ico" style="font-size:15px;text-align:center;line-height:24px">' + (isFounderMedal ? "★" : "◆") + '</span>';
      }).join("") + (f.medals.length > 6 ? '<span class="hy58-medal-more">更多 ›</span>' : "") + '</div>' /* 2026-12-07 用户问:超6枚无更多提示,补"更多 ›"(个人页是"共N枚 ›",弹窗头已显总数故只补更多) */
      : '<div class="hy58-medals"><span class="hy58-fsub">暂无</span></div>') +
    '<div class="hy58-acts"><button class="hy58-bmsg" id="hy58-fr-msg">' + (_isMe ? "去个人页" : "发消息") + '</button></div>';
  ov.classList.add("show");
  window.HY58Back.push(closeFriendCard);
  $("hy58-fr-close").addEventListener("click", function(){ window.HY58Back.pop(); });
  var medRow = $("hy58-fr-medals"); if (medRow) medRow.addEventListener("click", function(){ openMedalPop(f); });
  sheet.querySelectorAll("[data-lv-acct]").forEach(function(s){ s.addEventListener("click", function(){ openLvPop(f); }); });
  $("hy58-fr-msg").addEventListener("click", function(){
    if (_isMe){ closeFriendCard(); closeFriends(); var _uc = $("user-chip"); if (_uc) _uc.click(); return; }
    closeFriendCard(); openChat(f);
  });
}
function closeFriendCard(){ var ov = $("hy58-fr-overlay"); if (ov) ov.classList.remove("show"); window.HY58Back.remove(closeFriendCard); }
function closeFriends(){ var p = $("hy58-fr-page"); if (p) p.hidden = true; if (frStatusTimer){ clearInterval(frStatusTimer); frStatusTimer = null; } window.HY58Back.remove(closeFriends); syncTopActive(); }
function openFriends(){
  var p = $("hy58-fr-page");
  if (!p){
    p = document.createElement("div"); p.className = "hy58-page"; p.id = "hy58-fr-page";
    p.innerHTML = '<div class="hy58-fwrap">' +
      '<div class="hy58-head" style="padding:4px 0 12px"><button class="hy58-back" id="hy58-fr-back" aria-label="返回">‹</button>' +
      '<div class="hy58-title" style="font-size:19px;font-weight:800">好友</div></div>' +
      '<div class="hy58-search"><input id="hy58-fr-q" type="text" placeholder="按账号 / 名字搜索" /></div>' +
      '<div class="hy58-sec">全部成员 <span id="hy58-friend-cnt" style="color:var(--muted);font-weight:600"></span></div>' +
      '<div id="hy58-friend-list"></div></div>' +
      '<div class="hy58-overlay" id="hy58-fr-overlay"><div class="hy58-sheet" id="hy58-fr-sheet"></div></div>';
    document.body.appendChild(p);
    $("hy58-fr-back").addEventListener("click", function(){ window.HY58Back.pop(); });
    $("hy58-fr-q").addEventListener("input", function(e){ renderFriends(e.target.value); });
    $("hy58-fr-overlay").addEventListener("click", function(e){ if (e.target.id === "hy58-fr-overlay") window.HY58Back.pop(); });

  }
  p.hidden = false;
  syncTopActive();
  window.HY58Back.push(closeFriends);
  /* 好友列表先显缓存（2026-12-07）：有旧名单立刻显示，后台刷新成功再换新；首次无缓存显示“加载中…”占位，不是一片空白 */
  if (membersCache.length) renderFriends(($("hy58-fr-q") || {}).value || "");
  else { var _lb = $("hy58-friend-list"); if (_lb) _lb.innerHTML = '<div class="hy58-empty">加载中…</div>'; }
  loadMembers().then(function(ok){
    renderFriends(($("hy58-fr-q") || {}).value || "");
    if (ok === false) toast(membersCache.length ? "刷新失败，显示的是上次的数据" : "刷新失败，请稍后再试");
  });
  /* 2026-12-08 缓存优先②: 好友页打开期间每30秒就地更新状态位(头像点/状态文字/头上在线数),
     不重建列表、不动排序; 关页即停, 不留后台定时器。 */
  if (frStatusTimer) clearInterval(frStatusTimer);
  frStatusTimer = setInterval(function(){
    var fr = $("hy58-fr-page");
    if (!fr || fr.hidden || document.hidden) return;
    if (!membersCache.length) return;
    var online = 0;
    membersCache.forEach(function(m){ if (freshStatusOf(m) !== "offline") online++; });
    var cnt = $("hy58-friend-cnt");
    if (cnt) cnt.textContent = "（" + membersCache.length + "人 · 在线" + online + "）";
    document.querySelectorAll("#hy58-friend-list .hy58-friend").forEach(function(row){
      var m = null;
      for (var i = 0; i < membersCache.length; i++){ if (String(membersCache[i].acct) === row.dataset.acct){ m = membersCache[i]; break; } }
      if (!m) return;
      var st = freshStatusOf(m);
      var dot = row.querySelector(".hy58-fav .dot");
      if (dot) dot.className = "dot " + (st === "background" ? "bg" : (st === "online" ? "on" : "off"));
      var onl = row.querySelector(".hy58-onl");
      if (onl){ onl.textContent = statusText(m); onl.className = "hy58-onl " + statusCls(m); }
    });
  }, 30000);
  refreshUnread();
}
/* 未读红点 */
function refreshUnread(){
  if (!myToken()) return Promise.resolve();
  return api("/api/messages/unread").then(function(d){
    unreadByAcct = {}; unreadTotal = 0;
    if (d){
      if (d.byAcct && typeof d.byAcct === "object") unreadByAcct = d.byAcct;
      else if (d.by_acct && typeof d.by_acct === "object") unreadByAcct = d.by_acct;
      else if (Array.isArray(d.list)) d.list.forEach(function(x){ unreadByAcct[String(x.acct)] = Number(x.count || x.unread) || 0; });
      else if (Array.isArray(d.unread)) d.unread.forEach(function(x){ var a = String(x.from || x.acct || ""); if (a) unreadByAcct[a] = (unreadByAcct[a] || 0) + 1; });
      unreadTotal = Number(d.total != null ? d.total : (d.count != null ? d.count : 0)) || 0;
      if (!unreadTotal) Object.keys(unreadByAcct).forEach(function(k){ unreadTotal += Number(unreadByAcct[k]) || 0; });
    }
    if (friendsDot) friendsDot.hidden = !(unreadTotal > 0);
    var fr = $("hy58-fr-page");
    if (fr && !fr.hidden) renderFriends(($("hy58-fr-q") || {}).value || "");
  }).catch(function(){});
}

/* ================= 聊天（chat-sample5） ================= */
var chatPeer = null, chatPollTimer = null;
function msgTs(m){ return Number(m.ts || m.created_at || m.createdAt || m.time || 0) || 0; }
function msgText(m){ return m.text != null ? m.text : (m.body != null ? m.body : (m.content || "")); }
function msgFrom(m){ return String(m.from != null ? m.from : (m.from_acct != null ? m.from_acct : (m.sender || ""))); }
function dayLabel(ts){
  var d = new Date(ts), now = new Date();
  var t = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  var same = function(a, b){ return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
  var y = new Date(now.getTime() - 86400000);
  if (same(d, now)) return "今天 " + t;
  if (same(d, y)) return "昨天 " + t;
  return d.getFullYear() + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日 " + t;
}
function timeLabel(ts){ var d = new Date(ts); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
function pendingList(){ return lsGet(PENDING_LS, []); }
function pendingSave(l){ lsSet(PENDING_LS, l); }
function renderChat(list){
  var box = $("hy58-msgs"); if (!box || !chatPeer) return;
  if (Array.isArray(list)) window.__hy58ChatList = list;
  var me = myAcct();
  var pend = pendingList().filter(function(x){ return String(x.to) === String(chatPeer.acct); })
    .map(function(x){ return { from: me, text: x.text, ts: x.ts, pending: true }; });
  var all = (list || []).concat(pend);
  all.sort(function(a, b){ return msgTs(a) - msgTs(b); });
  var html = "", lastDay = "", lastFrom = null, unreadShown = false;
  all.forEach(function(m){
    var ts = msgTs(m) || Date.now();
    var dl = dayLabel(ts).replace(/ \d\d:\d\d$/, "");
    if (dl !== lastDay){ html += '<div class="hy58-day">' + esc(dayLabel(ts)) + '</div>'; lastDay = dl; lastFrom = null; }
    var from = msgFrom(m), isMe = from === me;
    var isUnread = !isMe && (m.read === false || m.is_read === 0 || m.read === 0);
    if (isUnread && !unreadShown){ html += '<div class="hy58-unreaddiv">以下为未读</div>'; unreadShown = true; lastFrom = null; }
    var showAv = lastFrom !== from;
    var pick = avPickOf(isMe ? { acct: me } : chatPeer);
    var myCh = "";
    if (isMe){ var _mm = lsGet(MEM_LS, null); myCh = String((_mm && (_mm.displayName || _mm.nickname)) || "我").charAt(0); }
    var _letter = esc(isMe ? myCh : String(chatPeer.name).charAt(0));
    var _bg = avBgOf(isMe ? { acct: me } : chatPeer, pick);
    var avHTML = pick.src
      ? '<span class="hy58-mavw" style="background:' + esc(_bg) + '"><span class="hy58-mav-ch">' + _letter + '</span><img class="hy58-mav' + (pick.qq ? "" : " ph") + '" src="' + esc(pick.src) + '" alt="" onload="this.parentNode.classList.add(\'hasimg\')" onerror="this.style.display=\'none\'" /></span>'
      : '<span class="hy58-mavch" style="background:' + esc(_bg) + '">' + _letter + '</span>';
    html += '<div class="hy58-mrow ' + (isMe ? "me" : "other") + '">' +
      (showAv ? avHTML : '<span class="hy58-mavsp"></span>') +
      '<div class="hy58-bub' + (m.pending ? " pending" : "") + '">' + esc(msgText(m)) + (m.pending ? "（待发送）" : "") + '</div>' +
      '<span class="hy58-tm">' + timeLabel(ts) + '</span></div>';
    lastFrom = from;
  });
  box.innerHTML = html || '<div class="hy58-empty">暂无消息，发一句打个招呼吧</div>';
  box.scrollTop = box.scrollHeight;
}
var chatLastMsgId = {};
function loadChat(){
  if (!chatPeer) return;
  api("/api/messages?with=" + encodeURIComponent(chatPeer.acct)).then(function(d){
    var list = (d && (d.messages || d.list)) || [];
    list = Array.isArray(list) ? list : [];
    renderChat(list);
    /* 省流量:服务端GET已顺带标已读,不再发不存在的/messages/read;只有新消息才刷未读红点 */
    var lastId = list.length ? (list[list.length - 1].id || list.length) : 0;
    var key = String(chatPeer.acct);
    if (chatLastMsgId[key] !== lastId){ chatLastMsgId[key] = lastId; refreshUnread(); }
  }).catch(function(){ renderChat([]); });
}
function flushPending(){
  var l = pendingList(); if (!l.length || !myToken()) return;
  var item = l[0];
  api("/api/message", { method: "POST", body: { to: item.to, text: item.text } }).then(function(d){
    if (d && d.ok === false) return;
    var cur = pendingList(); cur.shift(); pendingSave(cur);
    if (chatPeer && String(chatPeer.acct) === String(item.to)) loadChat();
    flushPending();
  }).catch(function(){});
}
function sendChat(){
  var inp = $("hy58-chat-inp"); if (!inp || !chatPeer) return;
  var t = inp.value.trim(); if (!t) return;
  inp.value = ""; $("hy58-chat-send").disabled = true;
  var l = pendingList(); l.push({ to: String(chatPeer.acct), text: t, ts: Date.now() }); pendingSave(l);
  renderChat(window.__hy58ChatList || []);
  api("/api/message", { method: "POST", body: { to: chatPeer.acct, text: t } }).then(function(d){
    if (d && d.ok === false){ toast((d && d.error) || "发送失败，已存待发送"); return; }
    var cur = pendingList();
    var i = cur.findIndex(function(x){ return String(x.to) === String(chatPeer.acct) && x.text === t; });
    if (i >= 0){ cur.splice(i, 1); pendingSave(cur); }
    loadChat();
  }).catch(function(){ toast("网络不通，已存待发送，联网自动补发"); });
}
function closeChat(){
  var p = $("hy58-chat-page"); if (p) p.hidden = true;
  if (chatPollTimer){ clearInterval(chatPollTimer); chatPollTimer = null; }
  chatPeer = null; refreshUnread(); window.HY58Back.remove(closeChat); syncTopActive();
}
function openChat(peer){
  if (typeof peer === "string") peer = membersCache.filter(function(x){ return x.acct === String(peer); })[0] || { acct: String(peer), name: "账号" + peer };
  chatPeer = normMember(peer.raw || peer);
  var p = $("hy58-chat-page");
  if (!p){
    p = document.createElement("div"); p.className = "hy58-chatpage"; p.id = "hy58-chat-page";
    p.innerHTML = '<div class="hy58-chatwrap">' +
      '<div class="hy58-chatbar"><button class="hy58-back" id="hy58-chat-back" aria-label="返回">‹</button>' +
      '<div class="who"><h1 id="hy58-chat-name"></h1><div class="st" id="hy58-chat-st"></div></div></div>' +
      '<div class="hy58-msgs" id="hy58-msgs"></div>' +
      '<div class="hy58-composer"><input id="hy58-chat-inp" type="text" placeholder="发消息…" autocomplete="off" />' +
      '<button class="hy58-send" id="hy58-chat-send" disabled>发送</button></div></div>';
    document.body.appendChild(p);
    $("hy58-chat-back").addEventListener("click", function(){ window.HY58Back.pop(); });
    var inp = $("hy58-chat-inp"), btn = $("hy58-chat-send");
    inp.addEventListener("input", function(){ btn.disabled = !inp.value.trim(); });
    inp.addEventListener("keydown", function(e){ if (e.key === "Enter") sendChat(); });
    btn.addEventListener("click", sendChat);
  }
  $("hy58-chat-name").innerHTML = esc(chatPeer.name) + ' ' + vipHTML(chatPeer);
  var st = $("hy58-chat-st");
  st.className = "st" + (statusCls(chatPeer) ? " " + statusCls(chatPeer) : "");
  st.innerHTML = '<span class="dot"></span>' + statusText(chatPeer) + ' · 账号 ' + esc(chatPeer.acct);
  p.hidden = false;
  syncTopActive();
  window.HY58Back.push(closeChat);
  loadChat(); flushPending();
  if (chatPollTimer) clearInterval(chatPollTimer);
  chatPollTimer = setInterval(function(){ if (!document.hidden && chatPeer) loadChat(); }, 15000);
}

/* ================= 心跳（第72项在线时长） ================= */
/* 省流量(2026-12-03):心跳 30s→60s（服务端按 secs 累计在线时长） */
/* C-M11: 额外触发（切前后台）时 secs 按距上次心跳真实秒数报，不恒报60；hidden 报0。首跳无上次记录报0。 */
/* 在线状态(2026-12-03用户定):随心跳上报 online/background;切后台立即报 background(keepalive),回前台立即报新状态 */
var lastMyStatus = "";
var lastHbAt = 0;
function heartbeat(){
  if (!myToken()) return;
  var st = myStatus(); lastMyStatus = st;
  var now = Date.now();
  var secs = 0;
  if (!document.hidden && lastHbAt) secs = Math.max(0, Math.min(300, Math.round((now - lastHbAt) / 1000)));
  lastHbAt = now;
  api("/api/heartbeat", { method: "POST", keepalive: document.hidden, body: { secs: secs, status: st } }).catch(function(){});
}
setInterval(heartbeat, 60000);
document.addEventListener("visibilitychange", function(){ heartbeat(); });
setInterval(function(){ if (myToken() && myStatus() !== lastMyStatus) heartbeat(); }, 5000);

/* ================= 公告（第65项）+ 旧版更新提示（第66项，登录后才查） ================= */
function showPop(title, body){
  var pop = $("hy58-pop");
  if (!pop){
    pop = document.createElement("div"); pop.className = "hy58-pop"; pop.id = "hy58-pop";
    pop.innerHTML = '<div class="hy58-popcard"><h3><span id="hy58-pop-title"></span>' +
      '<button class="hy58-close" id="hy58-pop-x" style="margin-left:auto">✕</button></h3>' +
      '<div class="body" id="hy58-pop-body"></div>' +
      '<div class="acts"><button id="hy58-pop-ok">知道了</button></div></div>';
    document.body.appendChild(pop);
    var close = function(){ pop.classList.remove("show"); window.HY58Back.remove(closePopFn); };
    pop._close = close;
    $("hy58-pop-x").addEventListener("click", close);
    $("hy58-pop-ok").addEventListener("click", close);
    pop.addEventListener("click", function(e){ if (e.target === pop) close(); });
  }
  $("hy58-pop-title").textContent = title;
  $("hy58-pop-body").textContent = body;
  pop.classList.add("show");
  window.HY58Back.push(closePopFn);
}
function closePopFn(){ var pop = $("hy58-pop"); if (pop) pop.classList.remove("show"); }
function checkAnnouncement(){
  api("/api/announcement").then(function(d){
    if (!d) return;
    var a = d.announcement || (Array.isArray(d.announcements) ? d.announcements[0] : null) || (d.id != null || d.body ? d : null);
    if (!a || (!a.body && !a.text && !a.content)) return;
    var id = String(a.id != null ? a.id : (a.title || "") + "|" + (a.body || a.text || a.content || ""));
    var seen = lsGet(ANN_LS, []);
    if (seen.indexOf(id) >= 0) return;
    seen.push(id); if (seen.length > 50) seen = seen.slice(-50); lsSet(ANN_LS, seen);
    showPop(a.title || "公告", a.body || a.text || a.content || "");
  }).catch(function(){});
}
function checkVersion(){
  api("/api/version-check?version=" + encodeURIComponent(APP_VERSION)).then(function(d){
    if (!d || !d.forceUpdate) return;
    var latest = d.latestVersion || d.latest || "";
    var msg = d.message || ("当前版本 " + APP_VERSION + " 已过旧" + (latest ? "，最新版本 " + latest : "") + "，请更新到最新版再继续使用。");
    showPop("请更新新版本", msg);
  }).catch(function(){});
}

/* ================= 后台补强（第62/64/65项） ================= */
var admInjected = false;
var MEDAL_FALLBACK = [
  { id: "m0", name: "创世勋章", img: "assets/medal-genesis-v30c.webp" }, { id: "m1", name: "初露锋芒", img: "assets/medal-sword-v30c.webp" }, { id: "m2", name: "防骗达人", img: "assets/medal-shield-v30c.webp" },
  { id: "m3", name: "火眼金睛", img: "assets/medal-eye-v30c.webp" }, { id: "m4", name: "七日不辍", img: "assets/medal-flame-v30c.webp" }, { id: "q5", name: "百题斩", img: "assets/medal-book-v30c.webp" },
  { id: "q6", name: "千题王", img: "assets/medal-crown-v30c.webp" }, { id: "m5", name: "初学乍练", img: "assets/medal-sprout-v30c.webp" }, { id: "m6", name: "日积月累", img: "assets/medal-hourglass-v30c.webp" },
  { id: "m7", name: "百炼成钢", img: "assets/medal-anvil-v30c.webp" }, { id: "m8", name: "常来常往", img: "assets/medal-steps-v30c.webp" }, { id: "t5", name: "老朋友", img: "assets/medal-heart-v30c.webp" },
  { id: "qq1", name: "时尚达人", img: "assets/medal-hanger-v30c.webp" }, { id: "qq2", name: "衣橱满满", img: "assets/medal-wardrobe-v30c.webp" }, { id: "qq3", name: "百变星君", img: "assets/medal-mask-v30c.webp" },
  { id: "tool1", name: "慧眼识珠", img: "assets/medal-pearl-v30c.webp" }, { id: "tool2", name: "定投小能手", img: "assets/medal-chart-v30c.webp" }, { id: "tool3", name: "周期观察者", img: "assets/medal-cycle-v30c.webp" },
  { id: "tool4", name: "精打细算", img: "assets/medal-abacus-v30c.webp" }, { id: "tool5", name: "红鹰守望者", img: "assets/medal-eagle-v30c.webp" }, { id: "tool6", name: "复利先行者", img: "assets/medal-tree-v30c.webp" },
  { id: "medalGold", name: "金鹰勋章", img: "assets/medal-goldeagle-v30c.webp" }
];
function medalImgOf(m){
  if (m && m.img) return m.img;
  var id = m && m.id, name = m && m.name;
  for (var i = 0; i < MEDAL_FALLBACK.length; i++){ if ((id && MEDAL_FALLBACK[i].id === id) || (name && MEDAL_FALLBACK[i].name === name)) return MEDAL_FALLBACK[i].img; }
  return "";
}
/* 勋章最好优先顺序(2026-12-04用户定):创世勋章第一,其后按勋章墙组序、组内高阶在前
   (答题:千题王>百题斩>火眼金睛满分>防骗达人90分>七日不辍>初露锋芒;时长:老朋友>常来常往>百炼成钢>日积月累>初学乍练;
    QQ秀:百变星君>衣橱满满>时尚达人;工具按门槛数值高→低同值按墙序;商城金鹰最后)。未知勋章排最后保持原序 */
var MEDAL_BEST_ORDER = ["m0",
  "q6","q5","m3","m2","m4","m1",
  "t5","m8","m7","m6","m5",
  "qq3","qq2","qq1",
  "tool5","tool1","tool3","tool4","tool6","tool2",
  "medalGold"];
function medalRank(m){
  var id = m && m.id;
  if (!id && m && m.name){ for (var i = 0; i < MEDAL_FALLBACK.length; i++){ if (MEDAL_FALLBACK[i].name === m.name){ id = MEDAL_FALLBACK[i].id; break; } } }
  var r = MEDAL_BEST_ORDER.indexOf(id);
  return r < 0 ? 999 : r;
}
function sortMedalsBest(list){
  return (list || []).map(function(m, i){ return { m: m, i: i, r: medalRank(m) }; })
    .sort(function(a, b){ return (a.r - b.r) || (a.i - b.i); })
    .map(function(x){ return x.m; });
}
function closeMedalPop(){ var p = $("hy58-medal-pop"); if (p) p.classList.remove("show"); window.HY58Back.remove(closeMedalPop); }
function openMedalPop(f){
  var pop = $("hy58-medal-pop");
  if (!pop){
    pop = document.createElement("div"); pop.className = "hy58-medalpop"; pop.id = "hy58-medal-pop";
    document.body.appendChild(pop);
    pop.addEventListener("click", function(e){ if (e.target === pop) closeMedalPop(); });
  }
  var chips = f.medals.map(function(m){
    var isFounderMedal = (m.id === "m0" || m.name === "创世勋章");
    var img = medalImgOf(m);
    return '<span class="hy58-medal ' + (isFounderMedal ? "founder" : "") + '">' + (img ? '<img class="hy58-medal-ico" src="' + esc(img) + '" alt="" />' : (isFounderMedal ? "★ " : "")) + esc(m.name) + '</span>';
  }).join("");
  pop.innerHTML = '<div class="hy58-medalcard"><h3>' + esc(f.name) + ' 的勋章（' + f.medals.length + '）' +
    '<button class="hy58-close" id="hy58-medal-x" aria-label="关闭">✕</button></h3>' +
    '<div class="hy58-medals">' + chips + '</div>' +
    '<div style="margin-top:12px"><button class="hy58-bmsg" id="hy58-medal-ok" style="width:100%">知道了</button></div></div>';
  pop.classList.add("show");
  window.HY58Back.push(closeMedalPop);
  $("hy58-medal-x").addEventListener("click", closeMedalPop);
  $("hy58-medal-ok").addEventListener("click", closeMedalPop);
}
function admMsg(id, txt){ var e = $(id); if (e) e.textContent = txt; }
function renderInvitesOwn(d){
  var tb = $("admInvites"); if (!tb) return;
  tb.innerHTML = "";
  ((d && d.invites) || []).forEach(function(v){
    var row = document.createElement("div");
    row.className = "adm-inv-row"; row.setAttribute("data-hy58", "1");
    var st = v.active ? (v.used >= v.max_uses ? "已用完" : "可用") : "停用";
    row.innerHTML = "<b>" + esc(v.code) + "</b><span>" + esc(v.kind || "") + "</span><span>" + v.used + "/" + v.max_uses + "</span><span>" + st + "</span>";
    var ops = document.createElement("span"); ops.className = "hy58-inv-ops";
    function mk(txt, fn){
      var b = document.createElement("button");
      b.className = "adm-btn-ghost adm-btn-sm"; b.type = "button"; b.textContent = txt;
      b.addEventListener("click", fn); ops.appendChild(b);
    }
    mk("重新激活+10次", function(){
      api("/admin/invite-reactivate", { admin: true, method: "POST", body: { code: v.code, addUses: 10 } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? "已重新激活" : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){});
    });
    mk(v.active ? "停用" : "开启", function(){
      api("/admin/invite-update", { admin: true, method: "POST", body: { code: v.code, active: !v.active } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? (v.active ? "已停用" : "已开启") : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    mk("设次数", function(){
      var n = prompt("邀请码 " + v.code + " 的可用次数（当前 " + v.max_uses + "）", String(v.max_uses));
      if (n == null || n === "") return;
      api("/admin/invite-update", { admin: true, method: "POST", body: { code: v.code, maxUses: parseInt(n, 10) || 0 } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? "次数已设置" : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    mk("删除", function(){
      if (!confirm("删除邀请码 " + v.code + "？删了不能恢复。")) return;
      api("/admin/invite-delete", { admin: true, method: "POST", body: { code: v.code } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? "已删除" : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    row.appendChild(ops); tb.appendChild(row);
  });
}
function loadInvitesOwn(){
  api("/admin/invites", { admin: true }).then(function(d){ if (d && d.ok) renderInvitesOwn(d); }).catch(function(){});
}
/* 现有后台代码重渲染邀请码后，自动补上新按钮（防被覆盖） */
function enhanceInvites(){
  var tb = $("admInvites"); if (!tb) return;
  tb.querySelectorAll(".adm-inv-row:not([data-hy58])").forEach(function(row){
    row.setAttribute("data-hy58", "1");
    var b = row.querySelector("b"); if (!b) return;
    var code = b.textContent.trim();
    var spans = row.querySelectorAll("span");
    var usedMax = spans[1] ? spans[1].textContent : "0/0";
    var maxUses = parseInt((usedMax.split("/")[1] || "0"), 10) || 0;
    var active = !(spans[2] && spans[2].textContent === "停用");
    var ops = document.createElement("span"); ops.className = "hy58-inv-ops";
    function mk(txt, fn){
      var btn = document.createElement("button");
      btn.className = "adm-btn-ghost adm-btn-sm"; btn.type = "button"; btn.textContent = txt;
      btn.addEventListener("click", fn); ops.appendChild(btn);
    }
    mk(active ? "停用" : "开启", function(){
      api("/admin/invite-update", { admin: true, method: "POST", body: { code: code, active: !active } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? (active ? "已停用" : "已开启") : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    mk("设次数", function(){
      var n = prompt("邀请码 " + code + " 的可用次数（当前 " + maxUses + "）", String(maxUses));
      if (n == null || n === "") return;
      api("/admin/invite-update", { admin: true, method: "POST", body: { code: code, maxUses: parseInt(n, 10) || 0 } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? "次数已设置" : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    mk("删除", function(){
      if (!confirm("删除邀请码 " + code + "？删了不能恢复。")) return;
      api("/admin/invite-delete", { admin: true, method: "POST", body: { code: code } }).then(function(r){
        admMsg("admInvMsg", (r && r.ok) ? "已删除" : ("失败:" + ((r && r.error) || ""))); loadInvitesOwn();
      }).catch(function(){ admMsg("admInvMsg", "网络不通"); });
    });
    row.appendChild(ops);
  });
}
function fmtTime(ts){
  if (!ts) return "-";
  var d = new Date(Number(ts) || ts);
  if (isNaN(d.getTime())) return String(ts);
  return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate() + " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
}
function injectAdminCards(){
  var wrap = document.querySelector("#adminView .adm-wrap");
  if (!wrap) return;
  var stash = document.getElementById("admStash") || wrap;
  if (!admInjected){
    admInjected = true;
    var html = ""
    + '<div class="adm-card" data-admpop="medal" data-admtitle="赠送勋章"><div class="adm-sec">赠送勋章</div>'
    + '<div class="adm-row"><input class="adm-in" id="hy58-medal-acct" type="tel" inputmode="numeric" placeholder="账号号" style="width:96px" />'
    + '<select class="adm-in" id="hy58-medal-sel" style="flex:1;min-width:120px"></select>'
    + '<button class="adm-btn" id="hy58-medal-go" type="button">赠送</button></div>'
    + '<div class="adm-msg" id="hy58-medal-msg"></div></div>'
    + '<div class="adm-card" data-admpop="announce" data-admtitle="公告发布"><div class="adm-sec">公告发布</div>'
    + '<div class="adm-row"><input class="adm-in" id="hy58-ann-title" type="text" placeholder="公告标题" style="flex:1" /></div>'
    + '<textarea class="hy58-adm-ta" id="hy58-ann-body" placeholder="公告内容（App 登录后弹出，每人只弹一次）"></textarea>'
    + '<div class="adm-row"><button class="adm-btn" id="hy58-ann-go" type="button">发布公告</button></div>'
    + '<div class="adm-msg" id="hy58-ann-msg"></div></div>'
    + '';
    var div = document.createElement("div"); div.innerHTML = html;
    while (div.firstChild) stash.appendChild(div.firstChild);
    if (typeof window.__admMenuRefresh === "function") window.__admMenuRefresh();

    /* 勋章下拉 */
    var sel = $("hy58-medal-sel");
    function fillMedals(list){
      sel.innerHTML = list.map(function(m){ return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join("");
    }
    fillMedals(MEDAL_FALLBACK);
    api("/admin/medals", { admin: true }).then(function(d){
      var list = (d && (d.medals || d.list)) || null;
      if (Array.isArray(list) && list.length) fillMedals(list.map(function(m){ return typeof m === "string" ? { id: m, name: m } : m; }));
    }).catch(function(){});
    $("hy58-medal-go").addEventListener("click", function(){
      var acct = $("hy58-medal-acct").value.trim();
      if (!acct){ admMsg("hy58-medal-msg", "先填账号号"); return; }
      api("/admin/grant-medal", { admin: true, method: "POST", body: { acct: acct, medalId: sel.value } }).then(function(r){
        admMsg("hy58-medal-msg", (r && r.ok) ? "勋章已赠送" : ("失败:" + ((r && r.error) || "")));
      }).catch(function(){ admMsg("hy58-medal-msg", "网络不通"); });
    });
    $("hy58-ann-go").addEventListener("click", function(){
      var title = $("hy58-ann-title").value.trim(), body = $("hy58-ann-body").value.trim();
      if (!body){ admMsg("hy58-ann-msg", "先写公告内容"); return; }
      api("/admin/announcement", { admin: true, method: "POST", body: { title: title || "公告", body: body } }).then(function(r){
        admMsg("hy58-ann-msg", (r && r.ok) ? "公告已发布" : ("失败:" + ((r && r.error) || "")));
      }).catch(function(){ admMsg("hy58-ann-msg", "网络不通"); });
    });
    /* 旧版手填强制更新/旧备份计数/旧操作日志三卡已于82去掉(新版下拉/大白话在index.html) */
    /* 邀请码增强观察 */
    var inv = $("admInvites");
    if (inv){
      var mo2 = new MutationObserver(function(){ enhanceInvites(); });
      mo2.observe(inv, { childList: true });
    }
  }
  loadInvitesOwn();
}

/* ================= 登录后触发（公告/版本/心跳/未读） ================= */
var wasLoggedIn = false;
function onLogin(){
  heartbeat(); checkAnnouncement(); checkVersion(); refreshUnread(); flushPending();
}
setInterval(function(){
  var logged = !!myToken();
  if (logged && !wasLoggedIn){ wasLoggedIn = true; onLogin(); }
  if (!logged) wasLoggedIn = false;
}, 2000);
setInterval(function(){ if (myToken() && !document.hidden) refreshUnread(); }, 60000);
window.addEventListener("online", flushPending);

/* ================= 启动 ================= */
function init(){
  buildTopbar();
  if (myToken()){ wasLoggedIn = true; onLogin(); }
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

/* 改头像后各处同步刷新(2026-12-04):好友页开着重渲列表,卡片开着重渲卡片,聊天开着重渲消息头像 */
window.__hyRefreshAvatars = function(){
  try{
    var fr = $("hy58-fr-page");
    if (fr && !fr.hidden) renderFriends(($("hy58-fr-q") || {}).value || "");
    var ov = $("hy58-fr-overlay");
    if (ov && ov.classList.contains("show") && lastCardAcct) openFriendCard(lastCardAcct);
    var cp = $("hy58-chat-page");
    if (cp && !cp.hidden && chatPeer) renderChat(window.__hy58ChatList || []);
    /* 联盟动态/模拟仓已打开的页面也即时换新头像(2026-12-06全App头像同步扫描补) */
    if (typeof window.__dtRefreshAvatars === "function") window.__dtRefreshAvatars();
    if (typeof window.__mcRefreshAvatars === "function") window.__mcRefreshAvatars();
  }catch(e){}
};
/* 头像统一口径全局导出(2026-12-06):顶栏/登山图/模拟仓共用同一套优先级与底色,禁止各写一份 */
window.__hyAvPickOf = avPickOf;
window.__hyAvBgOf = avBgOf;
window.__hySelfMember = function(){
  var me = myAcct();
  for (var i = 0; i < membersCache.length; i++) if (String(membersCache[i].acct) === String(me)) return membersCache[i];
  return null;
};
window.HY58Social = {
  openFriends: openFriends, openChat: openChat, closeFriends: closeFriends, closeChat: closeChat,
  openNews: function(){ if (typeof window.__hyNewsOpen === "function") window.__hyNewsOpen(); },
  refreshUnread: refreshUnread, version: APP_VERSION
};
})();
