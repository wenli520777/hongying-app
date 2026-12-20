/* 红鹰联盟 联盟动态 v1（2026-12-04 用户令，照定版稿 lianmeng-dongtai-sample4 逐项照搬）
   顶栏💬入口（蓝圈高亮同其他图标）；帖子流：头像全App统一+名字+VIP等级+时间+阅读数、
   正文、九宫格图片（最多9张，点开放大）、股票卡（发帖时价格→目前价格+发帖以来涨跌%，
   点卡进个股详情全屏页）、点赞/评论/分享、发帖（选股带卡+选图压缩上传）。
   服务端：/api/posts 等接口（posts/post_images/post_likes/post_comments，图片存D1），登录才能发帖。
   发帖价=发帖时现拉的真实价（拉不到不发带卡帖，不编数）；目前价同源现拉，拉不到显示暂缺。
   本文件自包含，index.html 只加一行 <script>，与其它改动合并时勿冲突。 */
(function(){
"use strict";
if (window.__HY_DONGTAI__) return; window.__HY_DONGTAI__ = true;

var API = "https://api.wenzi520777.dpdns.org";
var ONL_LS = "hongying-online-v1", MEM_LS = "hongying-member-v1", QQ_LS = "wo-de-yang-ban-v4";
function lsGet(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }catch(e){ return d; } }
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function myToken(){ var o = lsGet(ONL_LS, {}); return o.token || ""; }
function myAcct(){ var o = lsGet(ONL_LS, {}); if (o.acct != null) return String(o.acct); if (o.user && o.user.acct != null) return String(o.user.acct); return ""; }
function W(){ return window.__wl || null; }
function ensureWL(){ var w = W(); if (w && w.boot){ try{ w.boot(); }catch(e){} } }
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
/* 敏感词过滤(2026-12-20用户定,只限真人号,81/82/83/88发帖号不受影响,与服务端同步):真人发帖/评论提交前先查 */
var BAD_WORDS = ["傻逼", "傻b", "操你", "草你", "干你娘", "操他妈", "他妈的", "你妈的", "尼玛", "尼妹", "草泥马", "我操", "卧槽", "窝草", "狗日的", "王八蛋", "混蛋", "畜生", "贱人", "婊子", "去死", "滚蛋", "白痴", "脑残", "智障", "蠢货", "傻帽", "装逼", "妈蛋", "屁话", "放屁", "闭嘴滚", "法轮功", "六四事件", "天安门事件", "台独", "港独", "疆独", "藏独", "反共", "推翻政府", "习近平", "共产党", "约炮", "裸聊", "博彩", "网络赌博", "赌博平台", "刷单兼职", "洗钱", "贩毒", "fuck", "shit", "bitch", "asshole", "bastard", "shabi", "nmsl", "cnm", "tmd"];
function badWordHit(text){
  var t = String(text || "").toLowerCase().replace(/[\s\u3000*._\-·,，。!！?？~～|/\\]+/g, "");
  if (!t) return null;
  for (var i = 0; i < BAD_WORDS.length; i++){ if (t.indexOf(BAD_WORDS[i]) >= 0) return BAD_WORDS[i]; }
  return null;
}

/* 操作栏图标(104修复):样板为SVG同线宽同高,103误留unicode字形(↗细长/💬大/♥小,安卓渲染不一致) */
function actIco(kind, liked){
  var c = 'width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  if (kind === "share") return '<svg ' + c + '><path d="M7 22c0-6.5 4.8-10 13-10"/><path d="M15 7l5 5-5 5"/></svg>';
  if (kind === "cmt") return '<svg ' + c + '><path d="M8 6h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H13l-6 5v-5H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>';
  return '<svg ' + c + '><path d="M16 25S6 19.3 6 12.8C6 9.3 8.4 7 11.2 7c1.9 0 3.7 1 4.8 2.6C17.1 8 18.9 7 20.8 7 23.6 7 26 9.3 26 12.8 26 19.3 16 25 16 25z"' + (liked ? ' fill="currentColor"' : '') + '/></svg>';
}
function toast(msg){
  var t = $("hy58-toast");
  if (!t){ t = document.createElement("div"); t.id = "hy58-toast"; t.className = "hy58-toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._tm); t._tm = setTimeout(function(){ t.classList.remove("show"); }, 2000);
}
function backPush(fn){ if (window.HY58Back) window.HY58Back.push(fn); }
function backRemove(fn){ if (window.HY58Back) window.HY58Back.remove(fn); }
function backPop(){ if (window.HY58Back) return window.HY58Back.pop(); return false; }
/* 网页版浏览器返回接管(W-1,2026-12-04评审必须修):无原生桥时用history逐层返回——
   开页pushState占一条,浏览器后退触发popstate弹返回栈一层,页还开着就续pushState;
   页内按钮关页时history.back()消费掉这条(抑制标记防重复弹)。App内(有AndroidHttp桥)不启用 */
var dtHistOn = false, dtHistSuppress = false, dtFromPop = false;
function dtWeb(){ return !window.AndroidHttp; }
function dtHistPush(){ if (!dtWeb()) return; try{ history.pushState({ dt: 1 }, ""); dtHistOn = true; }catch(e){} }
window.addEventListener("popstate", function(){
  if (dtHistSuppress){ dtHistSuppress = false; return; }
  var p = $("hy-dt-page");
  if (!p || p.hidden) return;
  dtFromPop = true;
  var handled = backPop();
  dtFromPop = false;
  if (handled){
    var p2 = $("hy-dt-page");
    if (p2 && !p2.hidden) dtHistPush(); /* 还有层开着,续上历史条目让下一次后退继续逐层退 */
    else dtHistOn = false;
  } else { closePage(); dtHistOn = false; } /* 栈空但页还开着:直接关页,不让浏览器退走 */
});
/* 二次确认弹窗（用户2026-12-04令）：删帖/删评论先确认「删了就没了」，✕/点空白/取消都关不删，点删除才执行；
   不用原生 confirm()（WebView 未接 onJsConfirm 时不弹），弹窗入返回栈，返回/边缘滑先关弹窗 */
var cfmOk = null, cfmNo = null;
function closeConfirm(){ var m = $("dt-cfm"); if (m) m.hidden = true; cfmOk = null; cfmNo = null; backRemove(closeConfirm); }
/* opts 可选: {goText, noText, onNo, goCls}——编辑页退出确认用「存草稿/不保存」,默认仍是删除确认 */
function dtConfirm(msg, onOk, opts){
opts = opts || {};
var m = $("dt-cfm");
if (!m){
m = document.createElement("div"); m.id = "dt-cfm"; m.className = "dt-cfm"; m.hidden = true;
m.innerHTML = '<div class="dt-cfm-box"><button class="dt-cfm-x" id="dt-cfm-x">✕</button>'
+ '<div class="dt-cfm-msg" id="dt-cfm-msg"></div>'
+ '<div class="dt-cfm-btns"><button id="dt-cfm-no">取消</button><button class="go" id="dt-cfm-go">删除</button></div></div>';
document.body.appendChild(m);
m.addEventListener("click", function(e){ if (e.target === m) closeConfirm(); });
$("dt-cfm-x").addEventListener("click", closeConfirm);
$("dt-cfm-no").addEventListener("click", function(){ var f = cfmNo; closeConfirm(); if (f) f(); });
$("dt-cfm-go").addEventListener("click", function(){ var f = cfmOk; closeConfirm(); if (f) f(); });
}
$("dt-cfm-msg").textContent = msg;
$("dt-cfm-go").textContent = opts.goText || "删除";
$("dt-cfm-go").className = opts.goCls || "go";
$("dt-cfm-no").textContent = opts.noText || "取消";
cfmOk = onOk;
cfmNo = opts.onNo || null;
m.hidden = false;
backPush(closeConfirm);
}
function syncTop(){ if (typeof window.__hySyncTopActive === "function") window.__hySyncTopActive(); }

/* 字数上限照微信朋友圈（2026-12-04用户令）：发帖1500字（腾讯云/36氪等公开资料：朋友圈发纯文字/带描述最多1500个汉字左右）；
   评论微信未公开硬上限（公开资料只有超100字折叠），照同一1500字封顶防滥用。计数照微信：汉字/标点/表情1个算1字，英文/数字/空格2个算1字 */
var POST_MAX = 1500, CMT_MAX = 1500;
function wxUnits(s){
  s = String(s || ""); var u = 0;
  for (var i = 0; i < s.length; i++){
    var c = s.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length){
      var c2 = s.charCodeAt(i + 1);
      if (c2 >= 0xDC00 && c2 <= 0xDFFF){ u += 2; i++; continue; }
    }
    u += ((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32) ? 1 : 2;
  }
  return u;
}
function wxCount(s){ return Math.ceil(wxUnits(s) / 2); }
function wxTrim(s, max){
  s = String(s || ""); var u = 0, out = "";
  for (var i = 0; i < s.length; i++){
    var c = s.charCodeAt(i), w, ch = s.charAt(i);
    if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length){
      var c2 = s.charCodeAt(i + 1);
      if (c2 >= 0xDC00 && c2 <= 0xDFFF){ w = 2; ch = s.slice(i, i + 2); i++; } else w = 2;
    } else w = ((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 32) ? 1 : 2;
    if (u + w > max * 2) break;
    u += w; out += ch;
  }
  return out;
}
/* 输入计数+超字截断（照微信超过无法输入）：cntEl 显示 x/1500，到顶变红 */
function bindWxLimit(inp, cntEl, max, label){
  if (!inp) return;
  function upd(){
    var n = wxCount(inp.value || "");
    if (cntEl){
      cntEl.hidden = !(n > 0);
      cntEl.textContent = n + " / " + max + " 字";
      cntEl.className = "dt-cntrow" + (n >= max ? " over" : "");
    }
  }
  inp.addEventListener("input", function(){
    if (wxUnits(inp.value || "") > max * 2){
      var s = inp.selectionStart;
      inp.value = wxTrim(inp.value || "", max);
      try{ inp.setSelectionRange(Math.min(s, inp.value.length), Math.min(s, inp.value.length)); }catch(e){}
      toast(label + "最多" + max + "字");
    }
    upd();
  });
  upd();
  inp.__wxUpd = upd;
}

/* VIP 等级（8级，按成长值门槛，与好友页同口径） */
var VIP_NEED = [100, 800, 3000, 10000, 25000, 50000, 80000, 120000];
function vipLevelOf(a){
  if (!a) return 0;
  var until = a.vipUntil || a.vip_until || 0;
  if (until && until <= Date.now()) return 0; /* 与social统一:先判到期,再信服务端等级/成长值 */
  if (typeof a.vipLevel === "number") return a.vipLevel;
  if (typeof a.vip_level === "number") return a.vip_level;
  if (typeof a.vip === "number") return a.vip;
  var g = Number(a.growth) || 0, lv = 0;
  for (var i = 0; i < VIP_NEED.length; i++){ if (g >= VIP_NEED[i]) lv = i + 1; }
  return lv;
}
function vipBadgeHTML(a){
  var lv = vipLevelOf(a);
  return lv > 0 ? '<span class="dt-vip">Lv' + lv + '</span>' : '<span class="dt-vip off">未开通</span>';
}
/* 头像统一口径（与好友页 avPickOf/avBgOf 同规则）：自定义照片 > QQ秀 > 名字字；
   有图底色统一 #22345c，字头像底色=个人页预设色，没给预设按账号哈希色兜底 */
var AV_BG = "#22345c";
var AV_PRESETS = ["#c93324", "#2f6fd0", "#d99a26", "#3d4b63"];
var AVCOLORS = ["#1f6fd0","#2fa05a","#d0831f","#c23a6e","#3a8ea5","#8a6d2f","#5b7fd0","#6e9c4f","#9c6ee0","#7a2fd0"]; /* 与social-v58同表同序(2026-12-06头像同步扫描修:原8色表与好友页不一致) */
function avColor(acct){
  var s = String(acct || "0"), h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return AVCOLORS[h % AVCOLORS.length];
}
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
function avHTML(a){
  var pick = avPickOf(a);
  var bg = avBgOf(a, pick);
  var ch = esc(String((a && a.name) || "鹰").slice(0, 1));
  var img = pick.src ? '<img class="' + (pick.qq ? "qq" : "ph") + '" src="' + esc(pick.src) + '" alt="" onerror="this.style.display=\'none\'">' : "";
  return '<div class="dt-av"' + (a && String(a.acct) === myAcct() ? ' data-self="1"' : '') + ' style="background:' + bg + '">' + ch + img + '</div>';
}
function fmtTime(ts){
  var d = new Date(Number(ts) || 0);
  function p2(n){ return (n < 10 ? "0" : "") + n; }
  var y = d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + "-" : ""; /* 非今年加年份 */
  return y + p2(d.getMonth() + 1) + "-" + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes());
}
function fmtPrice(v){
  v = Number(v);
  if (!isFinite(v) || v <= 0) return "暂缺";
  if (v >= 10000) return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return v.toFixed(2);
}
function fmtPct(v){
  if (v == null || !isFinite(v)) return "";
  return (v >= 0 ? "+" : "") + v.toFixed(1) + "%";
}
function mktOf(sym){
  sym = String(sym || "");
  if (/\.SS$/.test(sym)) return "SH";
  if (/\.SZ$/.test(sym)) return "SZ";
  if (/\.HK$/.test(sym) || /^\^HS/.test(sym)) return "HK";
  if (/-USD$/.test(sym)) return "币";
  if (/^\^/.test(sym)) return "指";
  return "US";
}
function codeOf(sym, code){
  if (code) return code;
  return String(sym || "").replace(/\.(SS|SZ|HK)$/, "").replace(/-USD$/, "");
}

/* ---------- 样式（照定版稿4，颜色走主题变量） ----------
   层级（2026-12-04真机修）：动态页必须压在个股详情弹窗之下——wl-modal z70、
   全屏K线95、指标设置96、画线97。原先照好友页抄的9000把详情整套盖在底下，
   点卡开了详情也看不见（沙箱只查class没查可见性，假通过）。动态页65、
   发帖栏/浮钮66、选股67、看图68，全部低于70；价格预警弹窗4000仍在最上。 */
var CSS = ""
+ ".dt-page{position:fixed;inset:0;background:var(--bg);color:var(--ink);z-index:65;overflow-y:auto;-webkit-overflow-scrolling:touch}"
+ ".dt-wrap{max-width:480px;margin:0 auto;padding:12px 12px 130px}"
+ ".dt-top{display:flex;align-items:center;gap:8px;padding:6px 2px 12px;position:sticky;top:0;background:var(--bg);z-index:5}"
+ ".dt-top>div{min-width:0}"
+ ".dt-back{flex:none;width:44px;height:44px;margin-left:-8px;display:flex;align-items:center;justify-content:center;color:var(--ink);font-size:26px;line-height:1;background:none;border:none;cursor:pointer}"
+ ".dt-title{font-size:19px;font-weight:700}"
+ ".dt-sub{color:var(--muted);font-size:12px}"
+ ".dt-post{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px;margin-bottom:12px}"
+ ".dt-ph{display:flex;align-items:center;gap:9px}"
+ ".dt-av{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:800;color:#fff;flex:none;position:relative;overflow:hidden}"
+ ".dt-av img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}"
+ ".dt-av img.qq{object-position:50% 0}"
+ ".dt-av img.ph{object-position:50% 50%}"
+ ".dt-ph>div{min-width:0}"
+ ".dt-nm{font-weight:700;font-size:15px;display:inline-block;max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}"
+ ".dt-vip{background:#f3d9a4;color:#6b4e12;font-size:11px;border-radius:9px;padding:1px 7px;margin-left:5px;font-weight:700}"
+ ".dt-vip.off{background:var(--chip,#22345c);color:var(--muted)}"
+ ".dt-tm{color:var(--muted);font-size:12px;margin-top:2px}"
+ ".dt-rd{margin-left:auto;color:var(--muted);font-size:12px;flex:none}"
+ ".dt-del{margin-left:8px;background:none;border:none;color:var(--muted);font-size:12px;cursor:pointer;flex:none;padding:6px 2px}"
+ ".dt-pin{white-space:nowrap;margin-left:8px;background:none;border:none;color:#f2b33d;font-size:12px;font-weight:700;cursor:pointer;flex:none;padding:6px 2px}" /* App内管理员置顶(2026-12-20):只1号可见 */
+ ".dt-pinsheet{position:fixed;inset:0;z-index:69;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}"
+ ".dt-pinsheet[hidden]{display:none}"
+ ".dt-pinsheet-box{width:100%;max-width:480px;background:var(--panel);border-top:1px solid var(--line);border-radius:16px 16px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom));color:var(--ink)}"
+ ".dt-pinsheet-t{font-size:15px;font-weight:700;text-align:center;margin-bottom:12px}"
+ ".dt-pinsheet-box button.opt{display:block;width:100%;padding:13px 0;margin-bottom:8px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font-size:15px;cursor:pointer;font:inherit}"
+ ".dt-pinsheet-box button.cancel{color:var(--muted)}"
+ ".dt-tx{line-height:1.55;margin:9px 0 10px;white-space:pre-wrap;word-break:break-word}"
+ ".dt-imgs{display:grid;gap:4px;margin:0 0 10px;max-width:270px}"
+ ".dt-imgs.n1{grid-template-columns:1fr;max-width:200px}"
+ ".dt-imgs.n2,.dt-imgs.n3,.dt-imgs.n4{grid-template-columns:1fr 1fr}"
+ ".dt-imgs.n5,.dt-imgs.n6,.dt-imgs.n7,.dt-imgs.n8,.dt-imgs.n9{grid-template-columns:1fr 1fr 1fr}"
+ ".dt-imgs button{border:none;padding:0;background:var(--panel2,var(--panel));border-radius:6px;overflow:hidden;cursor:pointer;display:block;aspect-ratio:1/1}"
+ ".dt-imgs.n1 button{aspect-ratio:4/3}"
+ ".dt-imgs img{width:100%;height:100%;object-fit:cover;display:block}"
+ ".dt-card{display:block;width:100%;text-align:left;background:var(--panel2,var(--panel));border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;color:var(--ink);font:inherit}"
+ ".dt-card:active{border-color:#5aa2ff}"
+ ".dt-card .r1{display:flex;align-items:baseline;gap:8px}"
+ ".dt-mkt{color:#5aa2ff;font-weight:700;font-size:13px}"
+ '[data-theme="light"] .dt-mkt{color:#1a5fb4}'
+ ".dt-sn{font-weight:700;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
+ ".dt-code{color:var(--muted);font-size:12px}"
+ ".dt-chg{margin-left:auto;font-weight:700;font-size:16px}"
+ ".dt-up{color:var(--up,#f2495c)}.dt-dn{color:var(--down,#22b573)}"
+ 'html[data-theme="light"]:not([data-colormode="us"]) .dt-dn{color:#078051}'
+ ".dt-pr{display:flex;gap:14px;margin-top:7px;font-size:13px;color:var(--muted);flex-wrap:wrap}"
+ ".dt-pr b{color:var(--ink);font-size:14px}"
+ ".dt-act{display:flex;gap:8px;margin-top:10px;border-top:1px solid var(--line);padding-top:6px}"
+ ".dt-act button{flex:1 1 0;min-width:0;background:var(--chip,#182540);border:none;border-radius:999px;color:var(--muted);font-size:15px;padding:8px 0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:56px;font-variant-numeric:tabular-nums}"
+ ".dt-act .dt-act-ico{width:32px;height:32px;flex:none;display:inline-flex;align-items:center;justify-content:center}.dt-act .dt-act-ico svg{display:block}" /* 2026-12-20晚 用户选D档特大+胶囊底:图标32px整格胶囊,三格等宽居中 */
+ ".dt-act button.on{color:var(--up,#f2495c)}"
+ ".dt-cmts{margin-top:10px;border-top:1px solid var(--line);padding-top:9px}"
+ ".dt-cmt{font-size:13px;line-height:1.5;margin-bottom:6px;word-break:break-word;display:flex;gap:8px;align-items:flex-start}.dt-cmt .dt-av{width:32px;height:32px;font-size:14px}.dt-cmt-main{flex:1;min-width:0}"
+ ".dt-cmtdel{background:none;border:none;color:var(--muted);font-size:12px;cursor:pointer;padding:6px 2px;margin-left:8px}"
+ ".dt-cmt-retry{background:none;border:none;color:#2563eb;font-size:13px;cursor:pointer;text-decoration:underline;padding:0}" /* 2026-12-07 缓存补齐:评论拉失败重试 */
+ ".dt-cmt b{font-weight:700}"
+ ".dt-cmt .ct{color:var(--muted);font-size:11px;margin-left:6px}"
+ ".dt-cmtrow{display:flex;gap:8px;margin-top:8px;align-items:center}"
+ ".dt-cmtrow input{flex:1;min-width:0;background:var(--panel2,var(--panel));border:1px solid var(--line);border-radius:18px;padding:8px 12px;color:var(--ink);font-size:16px}"
+ ".dt-cmtrow button{background:#2563eb;color:#fff;border:none;border-radius:18px;padding:8px 14px;font-size:14px;cursor:pointer;flex:none}"
+ ".dt-cmtrow button.tool{background:var(--chip,#22345c);color:var(--ink);border-radius:50%;width:44px;height:44px;padding:0;font-size:16px;display:flex;align-items:center;justify-content:center}"
+ ".dt-cntrow{text-align:right;color:var(--muted);font-size:11px;margin-top:4px}"
+ ".dt-cntrow[hidden]{display:none}"
+ ".dt-cntrow.over{color:#f2495c;font-weight:700}"
+ ".dt-cmtimg{width:140px;height:140px;object-fit:cover;border-radius:8px;display:block;margin-top:5px;cursor:pointer;background:var(--panel2,var(--panel))}"
+ ".dt-cmtpre{display:flex;align-items:center;gap:8px;margin-top:8px}"
+ ".dt-cmtpre[hidden]{display:none}"
+ ".dt-cmtpre .pw{position:relative;width:52px;height:52px;border-radius:8px;overflow:hidden;flex:none}"
+ ".dt-cmtpre .pw img{width:100%;height:100%;object-fit:cover;display:block}"
+ ".dt-cmtpre .x{position:absolute;top:2px;right:2px;width:22px;height:22px;border-radius:50%;border:none;background:rgba(0,0,0,.65);color:#fff;font-size:12px;line-height:1;cursor:pointer}"
+ ".dt-cmtpre .pt{color:var(--muted);font-size:12px}"
+ ".dt-emojis{display:flex;flex-wrap:wrap;gap:2px;margin-top:8px;background:var(--panel2,var(--panel));border:1px solid var(--line);border-radius:10px;padding:6px}"
+ ".dt-emojis[hidden]{display:none}"
+ ".dt-emojis button{background:none;border:none;font-size:22px;padding:4px;cursor:pointer;line-height:1.2}"
+ ".dt-empty{color:var(--muted);font-size:14px;text-align:center;padding:36px 0}"
+ ".dt-more{display:block;width:100%;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);padding:11px;font-size:14px;cursor:pointer;margin-bottom:12px}"
+ ".dt-fab{position:fixed;right:16px;bottom:106px;width:52px;height:52px;border-radius:50%;background:#2563eb;color:#fff;border:none;font-size:24px;box-shadow:0 4px 14px rgba(0,0,0,.5);cursor:pointer;z-index:66;opacity:.92;transition:opacity .25s,transform .25s}"
+ ".dt-fab.hide{opacity:0;transform:translateY(18px);pointer-events:none}"
+ ".dt-pubbar{position:fixed;left:0;right:0;bottom:0;background:var(--panel);border-top:1px solid var(--line);padding:8px 12px calc(10px + env(safe-area-inset-bottom));z-index:66}"
+ ".dt-pubbar .in{max-width:480px;margin:0 auto}"
+ ".dt-pubbar .row{display:flex;gap:8px;align-items:center}"
+ ".dt-pubbar input[type=text]{flex:1;background:var(--panel2,var(--panel));border:1px solid var(--line);border-radius:20px;padding:9px 14px;color:var(--ink);font-size:16px;min-width:0}"
+ ".dt-pubbar .stk{background:var(--chip,#22345c);color:var(--ink);border:none;border-radius:20px;padding:9px 13px;font-size:13px;cursor:pointer;white-space:nowrap}"
+ ".dt-pubbar .stk.has{background:#2563eb;color:#fff}"
+ ".dt-pubbar .pic{background:var(--chip,#22345c);color:var(--ink);border:none;border-radius:50%;width:38px;height:38px;font-size:17px;cursor:pointer;flex:none}"
+ ".dt-pubbar .go2{background:#2563eb;color:#fff;border:none;border-radius:20px;padding:9px 16px;font-size:14px;cursor:pointer;white-space:nowrap;flex:none}"
+ ".dt-pubbar .go2:disabled{opacity:.55}"
+ ".dt-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 8px}"
+ ".dt-thumbs[hidden]{display:none}"
+ ".dt-thumb{position:relative;width:58px;height:58px;border-radius:10px;overflow:hidden;flex:none;background:var(--panel2,var(--panel))}"
+ ".dt-thumb img{width:100%;height:100%;object-fit:cover;display:block}"
+ ".dt-thumb .x{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:none;background:rgba(0,0,0,.65);color:#fff;font-size:14px;line-height:1;cursor:pointer}"
+ ".dt-thumb.add{display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:24px;border:1px dashed var(--line);cursor:pointer;background:none}"
+ ".dt-tcnt{color:var(--muted);font-size:12px;align-self:center}"
+ ".dt-picker{position:fixed;inset:0;z-index:67;background:var(--bg);color:var(--ink);display:none;flex-direction:column}"
+ ".dt-picker.open{display:flex}"
+ ".dt-picker-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}"
+ ".dt-picker-body{flex:1 1 auto;overflow:auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}"
+ ".dt-search{display:flex;gap:8px;margin-bottom:10px}"
+ ".dt-search input{flex:1 1 auto;min-width:0;background:var(--panel);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:9px 10px;font-size:14px}"
+ ".dt-search button{background:#2563eb;color:#fff;border:none;border-radius:10px;padding:9px 14px;font-size:14px;cursor:pointer;flex:none}"
+ ".dt-srch-inwrap{position:relative;flex:1 1 auto;min-width:0}"
+ ".dt-srch input{width:100%;box-sizing:border-box;padding-right:36px}"
+ ".dt-srch .dt-srch-x{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:28px;height:28px;border:none;background:transparent;color:var(--muted);font-size:18px;line-height:28px;text-align:center;cursor:pointer;display:none;padding:0;border-radius:50%}"
+ ".dt-srch .dt-srch-x.show{display:block}"
+ ".dt-srch-count{color:var(--muted);font-size:12px;margin:0 2px 10px;display:none}"
+ ".dt-srch-count.show{display:block}"
+ ".dt-sec{font-size:12px;color:var(--muted);margin:12px 2px 6px}"
+ ".dt-row{display:flex;align-items:center;gap:8px;width:100%;background:var(--panel);border:1px solid var(--line);border-radius:10px;color:var(--ink);padding:9px 10px;margin-bottom:6px;text-align:left;cursor:pointer}"
+ ".dt-row b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+ ".dt-row small{color:var(--muted);font-size:11px;margin-left:auto;white-space:nowrap}"
+ ".dt-viewer{position:fixed;inset:0;background:rgba(0,0,0,.94);z-index:68;display:flex;align-items:center;justify-content:center;touch-action:none;-webkit-user-select:none;user-select:none}"
+ ".dt-viewer[hidden]{display:none}"
+ ".dt-viewer img{width:100%;height:100%;object-fit:contain;-webkit-user-drag:none}"
+ ".dt-viewer .vx{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:50%;border:none;background:rgba(255,255,255,.14);color:#fff;font-size:20px;cursor:pointer}"
+ ".dt-viewer .vcnt{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);color:#cfe0f7;font-size:13px}"
/* 红点+「与我相关」(2026-12-04):顶栏💬红点、页内入口徽章、消息列表、跳帖高亮 */
+ "#btn-dongtai .reddot{position:absolute;top:9px;right:8px;width:8px;height:8px;border-radius:50%;background:#ff3b30;border:1px solid #fff}"
+ ".dt-nbtn{margin-left:auto;background:var(--chip,#22345c);color:var(--ink);border:none;border-radius:16px;padding:7px 12px;font-size:13px;cursor:pointer;position:relative;flex:none}"
+ ".dt-nbadge{position:absolute;top:-5px;right:-5px;background:#e02e24;color:#fff;border-radius:999px;font-size:10px;font-weight:800;padding:0 5px;line-height:1.6}"
+ ".dt-nbadge[hidden]{display:none}"
+ ".dt-notifs{position:fixed;inset:0;z-index:67;background:var(--bg);color:var(--ink);display:none;flex-direction:column}"
+ ".dt-notifs.open{display:flex}"
+ ".dt-notifs-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}"
+ ".dt-notifs-body{flex:1 1 auto;overflow:auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}"
+ ".dt-nitem{display:flex;gap:10px;width:100%;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);padding:10px 12px;margin-bottom:8px;cursor:pointer;font:inherit}"
+ ".dt-nitem .nm{font-weight:700;font-size:14px}"
+ ".dt-nitem .act{font-size:13px;color:var(--muted)}"
+ ".dt-nitem .snip{font-size:13px;margin-top:3px;word-break:break-word}"
+ ".dt-nitem .pref{font-size:12px;color:var(--muted);margin-top:3px;word-break:break-word}"
+ ".dt-nitem .tm{color:var(--muted);font-size:11px;margin-top:2px}"
+ ".dt-nitem .new{flex:none;width:8px;height:8px;border-radius:50%;background:#ff3b30;margin-top:6px}"
+ ".dt-nitem .new.off{background:transparent}"
+ ".dt-flash{outline:2px solid #5aa2ff;outline-offset:2px}"
/* 二次确认弹窗(2026-12-04):删帖/删评论先确认,✕或点空白关(=取消) */
+ ".dt-cfm{position:fixed;inset:0;z-index:69;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:24px}"
+ ".dt-cfm[hidden]{display:none}"
+ ".dt-cfm-box{width:100%;max-width:320px;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:18px 16px 14px;position:relative;color:var(--ink)}"
+ ".dt-cfm-msg{font-size:15px;line-height:1.6;text-align:center;margin:6px 10px 16px}"
+ ".dt-cfm-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:none;background:transparent;color:var(--muted);font-size:18px;cursor:pointer}"
+ ".dt-cfm-btns{display:flex;gap:10px}"
+ ".dt-cfm-btns button{flex:1;padding:11px 0;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font-size:15px;cursor:pointer;font:inherit}"
+ ".dt-cfm-btns .go{background:#d92d20;border-color:#d92d20;color:#fff;font-weight:700}"
+ ".dt-cfm-btns .gob{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:700}"
/* 全屏编辑页(2026-12-04用户令,照微信):点发帖栏/＋浮钮进,大文本框+九宫格+选股,顶部取消/发表;z66低于选股67/看图68 */
+ ".dt-editor{position:fixed;inset:0;z-index:66;background:var(--bg);color:var(--ink);display:none;flex-direction:column}"
+ ".dt-editor.open{display:flex}"
+ ".dt-ed-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}"
+ ".dt-ed-cancel{background:none;border:none;color:var(--ink);font-size:15px;cursor:pointer;padding:6px 4px;flex:none}"
+ ".dt-ed-title{font-weight:700;font-size:16px}"
+ ".dt-ed-drafts{margin-left:auto;background:var(--chip,#22345c);color:var(--ink);border:none;border-radius:16px;padding:7px 12px;font-size:13px;cursor:pointer;flex:none}"
+ ".dt-ed-go{background:#2563eb;color:#fff;border:none;border-radius:18px;padding:8px 18px;font-size:14px;cursor:pointer;flex:none;font-weight:700}"
+ ".dt-ed-go:disabled{opacity:.55}"
+ ".dt-ed-body{flex:1 1 auto;overflow:auto;padding:12px 12px calc(16px + env(safe-area-inset-bottom))}"
+ ".dt-ed-in{width:100%;box-sizing:border-box;min-height:180px;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);font-size:16px;line-height:1.6;padding:12px;resize:vertical;font:inherit}"
+ ".dt-ed-row{display:flex;gap:8px;align-items:center;margin-top:12px}"
+ ".dt-ed-row .stk{background:var(--chip,#22345c);color:var(--ink);border:none;border-radius:20px;padding:9px 13px;font-size:13px;cursor:pointer;white-space:nowrap}"
+ ".dt-ed-row .stk.has{background:#2563eb;color:#fff}"
+ ".dt-ed-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px;max-width:320px}"
+ ".dt-ed-grid .cell{position:relative;aspect-ratio:1/1;border-radius:8px;overflow:hidden;background:var(--panel2,var(--panel))}"
+ ".dt-ed-grid .cell img{width:100%;height:100%;object-fit:cover;display:block}"
+ ".dt-ed-grid .cell .x{position:absolute;top:3px;right:3px;width:24px;height:24px;border-radius:50%;border:none;background:rgba(0,0,0,.65);color:#fff;font-size:14px;line-height:1;cursor:pointer}"
+ ".dt-ed-grid .add{display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:28px;border:1px dashed var(--line);cursor:pointer;background:none;border-radius:8px;aspect-ratio:1/1}"
/* 草稿箱(2026-12-04用户令):存本机,列表点开继续编辑/删除,发表后自动清该草稿;z67同选股层 */
+ ".dt-drafts{position:fixed;inset:0;z-index:67;background:var(--bg);color:var(--ink);display:none;flex-direction:column}"
+ ".dt-drafts.open{display:flex}"
+ ".dt-drafts-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}"
+ ".dt-drafts-body{flex:1 1 auto;overflow:auto;padding:10px 12px calc(12px + env(safe-area-inset-bottom))}"
+ ".dt-ditem{display:flex;gap:10px;width:100%;text-align:left;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);padding:10px 12px;margin-bottom:8px;cursor:pointer;font:inherit;align-items:flex-start}"
+ ".dt-ditem .tx{flex:1;min-width:0;font-size:14px;line-height:1.5;word-break:break-word}"
+ ".dt-ditem .meta{color:var(--muted);font-size:12px;margin-top:4px}"
+ ".dt-ditem .th{width:52px;height:52px;border-radius:8px;object-fit:cover;flex:none;background:var(--panel2,var(--panel))}"
+ ".dt-ddel{background:none;border:none;color:var(--muted);font-size:13px;cursor:pointer;flex:none;padding:8px}"
/* 长帖收起+帖子详情页(2026-12-06用户令,照参考图):列表只预览——长帖显前4行+「… 全部」(强调色),
   短帖全文;点帖子/评论数进全屏详情页看全文,评论与评论输入只在详情页;详情z66(同编辑页层,
   高于动态页65、低于选股67/看图68/个股详情70) */
+ ".dt-tx.clamp{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}"
+ ".dt-tx.long{cursor:pointer}"
+ ".dt-all{display:block;background:none;border:none;color:var(--accent);font-size:14px;font-weight:700;cursor:pointer;padding:2px 0 6px;margin:-4px 0 4px;font:inherit}"
+ ".dt-all[hidden]{display:none}"
+ ".dt-detail{position:fixed;inset:0;z-index:66;background:var(--bg);color:var(--ink);display:none;flex-direction:column}"
+ ".dt-detail.open{display:flex}"
+ ".dt-detail-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}"
+ ".dt-detail-body{flex:1 1 auto;overflow:auto;padding:12px 12px calc(16px + env(safe-area-inset-bottom))}";
function injectCSS(){
  if ($("dt-v1-css")) return;
  var st = document.createElement("style");
  st.id = "dt-v1-css";
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* ---------- 状态 ---------- */
var posts = []; /* 当前列表（服务端顺序，最新在前） */
var quoteCache = {}; /* sym -> {price} | null（null=拉不到） */
var imgCache = {}; /* imageId -> data URL */
var viewedSet = {}; /* 本次打开已上报阅读数的帖子 id */
var pickStock = null; /* {sym,name,code,price} 发帖带卡 */
var pickImgs = []; /* 压缩后的 data URL 数组（最多9） */
var cmtImg = {}; /* postId -> 待发评论图 data URL（一帖评论一次一张） */
var cmtImgCache = {}; /* commentId -> 评论图 data URL（按需拉，省流量） */
var CMT_EMOJIS = ["😀","😂","🤣","😊","😍","😘","😎","🤔","😅","😭","😱","🥳","👍","👎","👏","🙏","💪","🔥","❤️","💔","🎉","🚀","📈","📉","💰","💎","🦅","🐂","🐻","🍺","☕","🌙","⭐","✅","❌","❓","💯","🙌","😴","🤝"];
var publishing = false;
var editingDraftId = null; /* 正在编辑的草稿 id（发表成功后自动清该草稿） */
var DRAFT_LS = "hongying-dt-drafts-v1"; /* 草稿箱存本机: [{id,ts,body,stock,imgs}] */
var lastId = ""; /* 加载更多游标:复合格式createdAt_id,空串=无更多 */
var feedLoaded = false; /* 首拉完成才按游标判定有没有更多,缓存先显时不误判到底 */
var FEED_CAP = 300; /* 列表封顶防深滚DOM堆积卡死WebView:到300条停加载,底部提示用搜索/个人页看更早 */
function cursorOf(list){ if (!list || !list.length) return ""; var p = list[list.length - 1]; return (p.createdAt || 0) + "_" + p.id; }
var dtUnread = 0; /* 与我相关未读数(红点) */
var dtNotifsCache = null; /* 「与我相关」列表缓存(进页时拉,带未读标记) */
/* 搜帖子(2026-12-15用户批准,照样板):srchQ非空=搜索模式,结果走服务端搜全部历史帖;
   搜索框在#dt-feed外,重渲列表不丢输入焦点;后台刷新只更新posts/缓存,不冲搜索视图 */
var srchQ = ""; /* 当前搜索词(空=动态列表模式) */
var srchPosts = []; /* 搜索结果(服务端顺序,最新在前) */
var srchTotal = 0; /* 服务端total,给「找到 N 条」 */
var srchLastId = ""; /* 搜索结果加载更多游标(复合格式同lastId) */
var srchLoading = false;
var srchErr = false;
var srchTimer = null; /* 输入防抖 */
var srchSeq = 0; /* 请求序号,迟到响应丢弃防串话 */
function displayPosts(){ return srchQ ? srchPosts : posts; }

function authorOf(p){
var a = p.author || {};
return {
acct: a.acct!= null? a.acct: p.acct,
name: a.name || ("账号" + p.acct),
growth: a.growth || 0, vipUntil: a.vipUntil || a.vip_until || 0, vipLevel: a.vipLevel, vip_level: a.vip_level, vip: a.vip,
avatar: a.avatar || "", avatarMode: a.avatarMode || "", avatarImg: a.avatarImg || "", avatarImgAdmin: a.avatarImgAdmin || "",
qqImg: a.qqImg || "", gender: a.gender || "", avatarPreset: a.avatarPreset
};
}
function quoteOf(sym){
if (!sym) return null;
if (sym in quoteCache) return quoteCache[sym];
var w = W();
if (w && w.snap){ var s = w.snap()[sym]; if (s && s.ok && s.price > 0){ quoteCache[sym] = { price: s.price}; return quoteCache[sym];}}
return undefined; /* 未拉 */
}
function fetchQuotes(){
var w = W();
if (!w ||!w.fetchQuote) return;
var syms = {};
displayPosts().forEach(function(p){ if (p.sym &&!(p.sym in quoteCache)) syms[p.sym] = true;});
Object.keys(syms).forEach(function(sym){
quoteCache[sym] = undefined;
w.fetchQuote(sym).then(function(q){
quoteCache[sym] = (q && q.price > 0)? { price: q.price}: null;
renderFeed();
}).catch(function(){ quoteCache[sym] = null; renderFeed();});
});
}
function loadImages(){
var need = [];
displayPosts().forEach(function(p){ (p.imageIds || []).forEach(function(id){ if (!(id in imgCache)) need.push(id);});});
need.slice(0, 27).forEach(function(id){
imgCache[id] = "";
api("/api/post-image?id=" + id).then(function(r){
imgCache[id] = (r && r.ok && r.data)? r.data: "";
var els = document.querySelectorAll('img[data-dtimg="' + id + '"]');
els.forEach(function(el){ if (imgCache[id]) el.src = imgCache[id];});
});
});
}
function reportViews(){
var ids = [];
posts.forEach(function(p){ if (!viewedSet[p.id]){ viewedSet[p.id] = true; ids.push(p.id);}});
if (ids.length) api("/api/posts/view", { method: "POST", body: { ids: ids}});
}
/* 阅读+1(1.0.0.80): 帖子进入可见区才+1, 同一次进入只加1次(viewedSet去重,
   退出重进在 openPage 重置); 本地即时+1显示, 批量上报一次请求, 服务端返回新数对账 */
var viewQueue = [];
var viewFlushTimer = null;
var viewObserver = null;
function flushViews(){
if (viewFlushTimer){ clearTimeout(viewFlushTimer); viewFlushTimer = null; }
if (!viewQueue.length) return;
var ids = viewQueue.slice();
viewQueue = [];
api("/api/posts/view", { method: "POST", body: { ids: ids}}).then(function(r){
if (r && r.ok && r.views){
ids.forEach(function(id){
var nv = r.views[id];
if (typeof nv !== "number") return;
var p = findPost(id);
if (p && p.views !== nv){
p.views = nv;
var el = document.querySelector('[data-dtpost="' + id + '"] .dt-rd');
if (el) el.textContent = "阅读 " + nv;
var eld = document.querySelector('[data-dtpostd="' + id + '"] .dt-rd');
if (eld) eld.textContent = "阅读 " + nv;
}
});
}
}).catch(function(){});
}
function markViewed(p, el){
if (!p || viewedSet[p.id]) return;
viewedSet[p.id] = true;
p.views = (p.views || 0) + 1;
if (el){
var rd = el.querySelector(".dt-rd");
if (rd) rd.textContent = "阅读 " + p.views;
}
viewQueue.push(p.id);
if (viewFlushTimer) clearTimeout(viewFlushTimer);
viewFlushTimer = setTimeout(flushViews, 800);
}
function observePosts(){
var box = $("dt-feed");
if (!box) return;
if (!("IntersectionObserver" in window)){ reportViews(); return; }
if (!viewObserver){
viewObserver = new IntersectionObserver(function(entries){
entries.forEach(function(en){
if (!en.isIntersecting) return;
var id = en.target.getAttribute("data-dtpost");
var p = findPost(Number(id));
if (p) markViewed(p, en.target);
viewObserver.unobserve(en.target);
});
}, { root: $("hy-dt-page"), threshold: 0.1 });
}
box.querySelectorAll(".dt-post").forEach(function(el){ viewObserver.observe(el); });
}

/* ---------- 帖子渲染（照定版稿4） ---------- */
function cardHTML(p){
if (!p.sym) return "";
var q = quoteOf(p.sym);
var cur = (q && q.price > 0)? q.price: null;
var chg = (cur!= null && p.postPrice > 0)? (cur / p.postPrice - 1) * 100: null;
var chgCls = chg == null? "": (chg >= 0? "dt-up": "dt-dn");
var chgTxt = chg == null? (q === undefined? "…": ""): fmtPct(chg);
return '<button class="dt-card" data-dtcard="' + esc(p.sym) + '">'
+ '<div class="r1"><span class="dt-mkt">' + esc(mktOf(p.sym)) + '</span>'
+ '<span class="dt-sn">' + esc(p.symName || p.sym) + '</span>'
+ '<span class="dt-code">' + esc(codeOf(p.sym, p.symCode)) + '</span>'
+ '<span class="dt-chg ' + chgCls + '">' + chgTxt + '</span></div>'
+ '<div class="dt-pr"><span>发帖时 <b>' + fmtPrice(p.postPrice) + '</b></span>'
+ '<span>目前 <b>' + (cur!= null? fmtPrice(cur): (q === undefined? "…": "暂缺")) + '</b></span>'
+ '<span>发帖以来 <b class="' + chgCls + '">' + (chg == null? "—": fmtPct(chg)) + '</b></span></div>'
+ '</button>';
}
function imgsHTML(p){
var ids = p.imageIds || [];
if (!ids.length) return "";
var n = Math.min(ids.length, 9);
var btns = ids.slice(0, 9).map(function(id, i){
var src = imgCache[id] || "";
return '<button data-dtview="' + p.id + '" data-dtidx="' + i + '"><img data-dtimg="' + id + '"' + (src? ' src="' + src + '"': "") + ' alt=""></button>';
}).join("");
return '<div class="dt-imgs n' + n + '">' + btns + '</div>';
}
/* detail=true 为详情页版:全文不收起、带评论区;列表版只预览(长帖4行+…全部,短帖全文),
   评论与评论输入只在详情页(2026-12-06用户令) */
function postHTML(p, detail){
var a = authorOf(p);
var mine = String(p.acct) === String(myAcct());
var canDel = mine || !!p.canDelete; /* 创世勋章可删任何帖（服务端 canDelete 标记） */
var tx = "";
if (p.body){
tx = detail
? '<div class="dt-tx">' + esc(p.body) + '</div>'
: '<div class="dt-tx" data-dttx="' + p.id + '">' + esc(p.body) + '</div><button class="dt-all" data-dtall="' + p.id + '" hidden>… 全部</button>';
}
return '<div class="dt-post" ' + (detail? 'data-dtpostd="' + p.id + '"': 'data-dtpost="' + p.id + '"') + '>'
+ '<div class="dt-ph">' + avHTML(a)
+ '<div><span class="dt-nm">' + esc(a.name) + '</span>' + vipBadgeHTML(a)
+ '<div class="dt-tm">' + fmtTime(p.createdAt) + (p.adminPinned? ' <span style="color:#f2b33d;font-weight:700;white-space:nowrap">📌管理员置顶</span>': (p.pinned? ' <span style="color:#f2b33d;font-weight:700;white-space:nowrap">📌置顶</span>': "")) + '</div></div>'
+ '<span class="dt-rd">阅读 ' + (p.views || 0) + '</span>'
+ (myAcct() === "1"? '<button class="dt-pin" data-dtpin="' + p.id + '">' + (p.adminPinned? "取消置顶": "📌置顶") + '</button>': "") /* 管理员1号专属,服务端再鉴权 */
+ (canDel? '<button class="dt-del" data-dtdel="' + p.id + '">删除</button>': "")
+ '</div>'
+ tx
+ imgsHTML(p)
+ cardHTML(p)
+ '<div class="dt-act">'
+ '<button data-dtshare="' + p.id + '"><span class="dt-act-ico">' + actIco("share") + '</span>分享</button>'
+ '<button data-dtcmt="' + p.id + '"><span class="dt-act-ico">' + actIco("cmt") + '</span>' + (p.commentCount || 0) + '</button>'
+ '<button data-dtlike="' + p.id + '"' + (p.liked? ' class="on"': "") + '><span class="dt-act-ico">' + actIco("like", p.liked) + "</span>" + (p.likes || 0) + '</button>'
+ '</div>'
+ (detail? '<div class="dt-cmts" id="dt-cmts-' + p.id + '"></div>': "")
+ '</div>';
}
function renderFeed(){
var box = $("dt-feed");
if (!box) return;
var cnt = $("dt-srch-count");
if (srchQ){
/* 搜索模式:框下计数行(搜索中/失败可重试/找到N条),卡片同套渲染,分页走search游标 */
if (cnt){
cnt.classList.add("show");
cnt.textContent = srchLoading ? "搜索中…" : (srchErr ? "搜索失败，点这里重试" : "找到 " + srchTotal + " 条");
}
if (!srchPosts.length){
box.innerHTML = '<div class="dt-empty">' + (srchLoading ? "搜索中…" : (srchErr ? "搜索失败" : "没找到相关帖子")) + '</div>';
return;
}
box.innerHTML = srchPosts.map(function(p){ return postHTML(p); }).join("")
+ (srchPosts.length < srchTotal && srchPosts.length < FEED_CAP ? '<button class="dt-more" id="dt-more">加载更多</button>'
   : (srchPosts.length < srchTotal ? '<div class="dt-empty">已显示前' + FEED_CAP + '条，更早的请缩小搜索词</div>' : ""));
bindFeed();
observePosts();
return;
}
if (cnt) cnt.classList.remove("show");
if (!posts.length){
box.innerHTML = '<div class="dt-empty">暂无动态，发第一条吧</div>';
return;
}
box.innerHTML = posts.map(function(p){ return postHTML(p); }).join("") /* 不能直接 map(postHTML):下标会被当 detail 参数 */
+ (posts.length >= FEED_CAP ? '<div class="dt-empty">已显示' + FEED_CAP + '条，更早内容请用搜索或进作者主页看</div>'
   : (feedLoaded && !lastId ? '<div class="dt-empty">— 已经到底了 —</div>' : '<button class="dt-more" id="dt-more">加载更多</button>')); /* 按游标判定:游标空=无更多 */
bindFeed();
observePosts();
}
/* 长帖收起(2026-12-06):渲染后实测——先挂4行钳位,内容真超4行才留钳位+显「… 全部」,
   没超的撤钳位全文显示(短帖不变);页面隐藏时量不到高度,开页重渲染会再测 */
function clampLongPosts(){
var box = $("dt-feed");
if (!box) return;
box.querySelectorAll(".dt-tx[data-dttx]").forEach(function(el){
var id = el.getAttribute("data-dttx");
var btn = box.querySelector('[data-dtall="' + id + '"]');
el.classList.add("clamp");
var over = el.scrollHeight > el.clientHeight + 2;
if (over){
el.classList.add("long");
if (btn) btn.hidden = false;
}else{
el.classList.remove("clamp");
el.classList.remove("long");
if (btn) btn.hidden = true;
}
});
}
function bindFeed(){
var box = $("dt-feed");
if (!box) return;
clampLongPosts();
box.querySelectorAll("[data-dtcard]").forEach(function(b){
b.addEventListener("click", function(){ openStock(b.getAttribute("data-dtcard"));});
});
box.querySelectorAll("[data-dtlike]").forEach(function(b){
b.addEventListener("click", function(){ toggleLike(Number(b.getAttribute("data-dtlike")), b);});
});
/* 列表只预览:评论数/「… 全部」/点帖子(非按钮区)都进详情页,评论只在详情页 */
box.querySelectorAll("[data-dtcmt]").forEach(function(b){
b.addEventListener("click", function(){ openPostDetail(Number(b.getAttribute("data-dtcmt")));});
});
box.querySelectorAll("[data-dtall]").forEach(function(b){
b.addEventListener("click", function(){ openPostDetail(Number(b.getAttribute("data-dtall")));});
});
box.querySelectorAll(".dt-post").forEach(function(el){
el.addEventListener("click", function(e){
if (e.target.closest("button, .dt-card, .dt-imgs")) return; /* 按钮/股票卡/图片各走各的 */
openPostDetail(Number(el.getAttribute("data-dtpost")));
});
});
box.querySelectorAll("[data-dtshare]").forEach(function(b){
b.addEventListener("click", function(){ sharePost(Number(b.getAttribute("data-dtshare")));});
});
box.querySelectorAll("[data-dtdel]").forEach(function(b){
b.addEventListener("click", function(){ deletePost(Number(b.getAttribute("data-dtdel")));});
});
box.querySelectorAll("[data-dtpin]").forEach(function(b){
b.addEventListener("click", function(){ adminPinMenu(Number(b.getAttribute("data-dtpin")));});
});
box.querySelectorAll("[data-dtview]").forEach(function(b){
b.addEventListener("click", function(){ openViewer(Number(b.getAttribute("data-dtview")), Number(b.getAttribute("data-dtidx")) || 0);});
});
var more = $("dt-more");
if (more) more.addEventListener("click", function(){ if (srchQ) loadMoreSearch(); else loadMore(); });
}
function findPost(id){
var list = displayPosts();
for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
var other = srchQ ? posts : srchPosts;
for (var j = 0; j < other.length; j++) if (other[j].id === id) return other[j];
return null;
}

/* ---------- 点卡进个股详情全屏页 ---------- */
function safeFind(w, sym){
if (!w ||!w.find ||!sym) return null;
try{ return w.find(sym)? sym: null;}catch(e){ return null;}
}
/* 帖子里的代码可能缺后缀/大小写不一（600993 vs 600993.SS、BTC vs BTC-USD）：
   先原样查名单，查不到按名单搜索的候选规则逐个试，命中哪个开哪个 */
function findInList(w, sym){
var hit = safeFind(w, sym);
if (hit) return hit;
if (w && w.candidateSymbols){
var cands = [];
try{ cands = w.candidateSymbols(sym) || [];}catch(e){}
for (var i = 0; i < cands.length; i++){
hit = safeFind(w, cands[i]);
if (hit) return hit;
}
}
return null;
}
/* 打开详情期间把动态页从返回栈摘掉：统一返回（__hongyingBack）先弹返回栈，
   不摘的话按返回会先关动态页、详情还开着；摘掉后返回按详情自己的层序逐层关
   （全屏K线→指标设置→画线→详情），详情关了再把动态页放回栈里 */
var stockObs = null;
var prevModule = null;
function unwatchStockModal(){ if (stockObs){ stockObs.disconnect(); stockObs = null;}}
function restoreModule(){
if (prevModule && prevModule !== "watch" && typeof window.showTab === "function"){
try{ window.showTab(prevModule);}catch(e){}
}
prevModule = null;
}
function watchStockModal(){
var m = $("wl-modal");
if (!m) return;
unwatchStockModal();
stockObs = new MutationObserver(function(){
if (!m.classList.contains("open")){
unwatchStockModal();
restoreModule();
var pg = $("hy-dt-page");
if (pg &&!pg.hidden) backPush(closePage);
if (postDetailOpen()) backPush(closePostDetail); /* 详情页里开的股票卡,关详情后把详情页放回栈 */
}
});
stockObs.observe(m, { attributes: true, attributeFilter: ["class"]});
}
function openDetail(w, sym){
/* 详情弹窗在观察名单分区里，停在别的栏目时分区是隐藏的（display:none），
   弹窗开在隐藏分区里永远看不见（2026-12-04真机根因之二）：先切到名单页再开，
   照悬浮窗点股票 __hyOpenStock 的同款做法；动态页是全屏盖层，切栏目看不见，
   关详情后切回原栏目 */
prevModule = (typeof window.curModule === "string" && window.curModule)? window.curModule: null;
if (prevModule !== "watch" && typeof window.showTab === "function"){
try{ window.showTab("watch");}catch(e){}
}
w.openModal(sym);
var m = $("wl-modal");
if (m && m.classList.contains("open")){
backRemove(closePage);
backRemove(closePostDetail); /* 同理:详情页也摘掉,先按个股详情自己的层序关 */
watchStockModal();
}else{
restoreModule();
}
}
function openStock(sym){
var w = W();
if (!w ||!sym) return;
ensureWL();
var hit = findInList(w, sym);
if (hit){ openDetail(w, hit); return;}
/* 不在名单里：先按名单搜索的同款流程验证并加到自选区，再打开详情 */
toast("正在打开…");
w.resolveSymbol(sym).then(function(res){
if (!res){ toast("拉不到这个股票的数据"); return;}
var hit2 = findInList(w, res.symbol);
if (!hit2){
var st = null;
try{ st = w.state();}catch(e){}
if (st && Array.isArray(st.watch)){
st.watch.push({ sym: res.symbol, code: codeOf(res.symbol), name: res.name, unit: res.unit, low: null, high: null});
if (w.saveState) w.saveState();
if (w.render) w.render();
hit2 = res.symbol;
}
}
if (hit2) openDetail(w, hit2);
else toast("拉不到这个股票的数据");
}).catch(function(){ toast("拉不到这个股票的数据");});
}

/* ---------- 点赞/评论/分享/删除 ---------- */
/* 列表与详情页同一帖的赞/评论数按钮同步(两处都有按钮,改一处另一处跟着变) */
function syncPostBtns(p){
if (!p) return;
document.querySelectorAll('[data-dtlike="' + p.id + '"]').forEach(function(b){
b.className = p.liked? "on": "";
b.innerHTML = '<span class="dt-act-ico">' + actIco("like", p.liked) + '</span>' + (p.likes || 0);
});
document.querySelectorAll('[data-dtcmt="' + p.id + '"]').forEach(function(b){
b.innerHTML = '<span class="dt-act-ico">' + actIco("cmt") + '</span>' + (p.commentCount || 0);
});
}
function toggleLike(id, btn){
var p = findPost(id); if (!p) return;
api("/api/posts/like", { method: "POST", body: { id: id}}).then(function(r){
if (!r ||!r.ok){ toast((r && r.error) || "点赞失败"); return;}
p.liked =!!r.liked; p.likes = r.likes;
/* 同一帖可能同时在动态列表和搜索结果里,两份都同步,退出搜索不回旧态 */
posts.concat(srchPosts).forEach(function(x){ if (x.id === id){ x.liked = p.liked; x.likes = p.likes; }});
syncPostBtns(p);
});
}
/* 详情页内点💬:滚到评论输入框并聚焦(评论区在详情页常显,不再折叠) */
function toggleComments(id){
var inp = $("dt-cmtin-" + id);
if (!inp){ loadComments(id); return;}
try{ inp.scrollIntoView({ block: "center" }); inp.focus(); }catch(e){}
}
var DT_CMT_LS = "hongying-dt-comments-v1"; /* 2026-12-07 缓存补齐:评论按帖存,最多留20条帖 */
var DT_FEED_LS = "hongying-dt-feed-v1"; /* 2026-12-08 缓存优先③-1: 动态列表缓存, 先显旧帖 */
function dtCmtCacheGet(id){
try{
var o = JSON.parse(localStorage.getItem(DT_CMT_LS) || "null");
var c = o && o[String(id)];
return (c && Array.isArray(c.list)) ? c.list : null;
}catch(e){ return null; }
}
function dtCmtCacheSet(id, list){
try{
var o = JSON.parse(localStorage.getItem(DT_CMT_LS) || "{}") || {};
o[String(id)] = { list: list || [], ts: Date.now() };
var keys = Object.keys(o).sort(function(a, b){ return (o[b].ts || 0) - (o[a].ts || 0); });
keys.slice(20).forEach(function(k){ delete o[k]; });
localStorage.setItem(DT_CMT_LS, JSON.stringify(o));
}catch(e){}
}
function loadComments(id){
var el = $("dt-cmts-" + id);
var cached = dtCmtCacheGet(id);
if (cached){ renderComments(id, cached); loadCommentImages(cached); } /* 2026-12-07:进详情先显旧评论 */
else if (el) el.innerHTML = '<div class="dt-cmt">加载中…</div>';
api("/api/posts/comments?postId=" + id).then(function(r){
if (!r ||!r.ok){
if (cached){ toast("评论刷新失败，显示的是上次的评论"); return; } /* 失败留旧+提示 */
if (el) el.innerHTML = '<div class="dt-cmt">评论没拉到 <button class="dt-cmt-retry" data-dtcmt-retry="1">重试</button></div>';
var rb = el && el.querySelector("[data-dtcmt-retry]");
if (rb) rb.addEventListener("click", function(){ loadComments(id); });
return;}
dtCmtCacheSet(id, r.list || []);
renderComments(id, r.list || []);
loadCommentImages(r.list || []);
});
}
/* 评论图按需拉（列表只带 imageId，不整包下发，省流量） */
function loadCommentImages(list){
(list || []).forEach(function(c){
if (!c.imageId || (c.imageId in cmtImgCache)) return;
cmtImgCache[c.imageId] = "";
api("/api/posts/comment-image?id=" + c.imageId).then(function(r){
cmtImgCache[c.imageId] = (r && r.ok && r.data)? r.data: "";
var els = document.querySelectorAll('img[data-dtcmtimg="' + c.imageId + '"]');
els.forEach(function(el){ if (cmtImgCache[c.imageId]) el.src = cmtImgCache[c.imageId];});
});
});
}
function openCommentImage(cid){
var src = cmtImgCache[cid];
if (src){ openViewerList([src], 0); return;}
api("/api/posts/comment-image?id=" + cid).then(function(r){
if (r && r.ok && r.data){ cmtImgCache[cid] = r.data; openViewerList([r.data], 0);}
else toast("图片没拉到");
});
}
function renderComments(id, list){
var el = $("dt-cmts-" + id);
if (!el) return;
/* 选图/删图会重渲染评论区，先留住已打的字，别清掉 */
var oldInp = $("dt-cmtin-" + id);
var keepVal = oldInp? oldInp.value: "";
var rows = (list || []).map(function(c){
var img = c.imageId? '<img class="dt-cmtimg" data-dtcmtimg="' + c.imageId + '" data-dtcmtview="' + c.imageId + '"' + (cmtImgCache[c.imageId]? ' src="' + cmtImgCache[c.imageId] + '"': "") + ' alt="">': "";
return '<div class="dt-cmt">' + avHTML(c.author || { acct: c.acct, name: c.name }) + '<div class="dt-cmt-main"><b>' + esc(c.name) + '</b><span class="ct">' + fmtTime(c.createdAt) + '</span>' + (c.canDelete? '<button class="dt-cmtdel" data-dtcmtdel="' + c.id + '">删除</button>': "") + (c.body? '<div>' + esc(c.body) + '</div>': "") + img + '</div></div>';
}).join("");
var pre = cmtImg[id]? '<div class="dt-cmtpre" id="dt-cmtpre-' + id + '"><span class="pw"><img src="' + cmtImg[id] + '" alt=""><button class="x" data-dtcmtimgx="' + id + '" aria-label="删图">✕</button></span><span class="pt">评论带这张图</span></div>'
: '<div class="dt-cmtpre" id="dt-cmtpre-' + id + '" hidden></div>';
el.innerHTML = (rows || '<div class="dt-cmt">暂无评论</div>')
+ '<div class="dt-cmtrow"><button class="tool" data-dtcmtpic="' + id + '" aria-label="评论加图">🖼</button><button class="tool" data-dtcmtmoji="' + id + '" aria-label="表情">😊</button><input type="text" placeholder="写评论…" id="dt-cmtin-' + id + '"><button data-dtcmtsend="' + id + '">发送</button></div>'
+ '<div class="dt-cntrow" id="dt-cmtcnt-' + id + '" hidden></div>'
+ pre
+ '<div class="dt-emojis" id="dt-cmojis-' + id + '" hidden>' + CMT_EMOJIS.map(function(e){ return '<button data-dtmoji="' + e + '">' + e + '</button>';}).join("") + '</div>'
+ '<input type="file" id="dt-cmtfile-' + id + '" accept="image/*" hidden>';
var btn = el.querySelector("[data-dtcmtsend]");
var inp = $("dt-cmtin-" + id);
if (inp && keepVal) inp.value = keepVal;
bindWxLimit(inp, $("dt-cmtcnt-" + id), CMT_MAX, "评论");
function send(){
var body = (inp.value || "").trim();
var image = cmtImg[id] || "";
if (!body && !image){ toast("评论不能为空"); return;}
if (wxCount(body) > CMT_MAX){ toast("评论最多" + CMT_MAX + "字"); return;}
var badC = ["81","82","83","88"].indexOf(myAcct())>=0 ? null : badWordHit(body); if (badC){ toast("含不好的词汇「" + badC + "」，改一下再发"); return;}
api("/api/posts/comment", { method: "POST", body: { postId: id, body: body, image: image}}).then(function(r){
if (!r ||!r.ok){ toast((r && r.error) || "评论失败"); return;}
if (r.comment && r.comment.imageId && image) cmtImgCache[r.comment.imageId] = image;
delete cmtImg[id];
var p = findPost(id); if (p) p.commentCount = r.commentCount;
posts.concat(srchPosts).forEach(function(x){ if (x.id === id) x.commentCount = r.commentCount; });
renderFeed(); syncPostBtns(p);
loadComments(id);
});
}
if (btn) btn.addEventListener("click", send);
if (inp) inp.addEventListener("keydown", function(e){ if (e.key === "Enter") send();});
var picBtn = el.querySelector("[data-dtcmtpic]");
if (picBtn) picBtn.addEventListener("click", function(){ var fi = $("dt-cmtfile-" + id); if (fi) fi.click();});
var cfi = $("dt-cmtfile-" + id);
if (cfi) cfi.addEventListener("change", function(e){
var f = (e.target.files || [])[0];
e.target.value = "";
if (!f) return;
compressImage(f).then(function(data){
if (!data){ toast("图太大了，没加上"); return;}
cmtImg[id] = data;
renderComments(id, list);
});
});
var xBtn = el.querySelector("[data-dtcmtimgx]");
if (xBtn) xBtn.addEventListener("click", function(){ delete cmtImg[id]; renderComments(id, list);});
var mojiBtn = el.querySelector("[data-dtcmtmoji]");
var panel = $("dt-cmojis-" + id);
if (mojiBtn && panel) mojiBtn.addEventListener("click", function(){ panel.hidden = !panel.hidden;});
el.querySelectorAll("[data-dtmoji]").forEach(function(b){
b.addEventListener("click", function(){
if (!inp) return;
var e2 = b.getAttribute("data-dtmoji");
var s = (typeof inp.selectionStart === "number")? inp.selectionStart: inp.value.length;
var en = (typeof inp.selectionEnd === "number")? inp.selectionEnd: s;
inp.value = inp.value.slice(0, s) + e2 + inp.value.slice(en);
if (wxUnits(inp.value || "") > CMT_MAX * 2){ inp.value = wxTrim(inp.value || "", CMT_MAX); toast("评论最多" + CMT_MAX + "字"); }
if (inp.__wxUpd) inp.__wxUpd();
var pos = Math.min(s + e2.length, inp.value.length);
inp.focus();
try{ inp.setSelectionRange(pos, pos);}catch(err){}
});
});
el.querySelectorAll("[data-dtcmtview]").forEach(function(im){
im.addEventListener("click", function(){ openCommentImage(Number(im.getAttribute("data-dtcmtview")));});
});
el.querySelectorAll("[data-dtcmtdel]").forEach(function(b){
b.addEventListener("click", function(){ deleteComment(id, Number(b.getAttribute("data-dtcmtdel")));});
});
}
function deleteComment(postId, cid){
dtConfirm("删除这条评论？删了就没了。", function(){
api("/api/posts/comment-delete", { method: "POST", body: { id: cid}}).then(function(r){
if (!r ||!r.ok){ toast((r && r.error) || "删除失败"); return;}
var p = findPost(postId); if (p) p.commentCount = r.commentCount;
posts.concat(srchPosts).forEach(function(x){ if (x.id === postId) x.commentCount = r.commentCount; });
renderFeed(); syncPostBtns(p);
loadComments(postId);
});
});
}
/* ---------- 图片版分享(1.0.0.85):帖子渲染成卡图走原生 shareImage 桥,文字分享兜底 ---------- */
function dtLoadImg(src){
  return new Promise(function(res){
    if (!src){ res(null); return; }
    var im = new Image(), done = false;
    im.onload = function(){ if (!done){ done = true; res(im); } };
    im.onerror = function(){ if (!done){ done = true; res(null); } };
    setTimeout(function(){ if (!done){ done = true; res(null); } }, 2500);
    im.src = src;
  });
}
function dtWrapLines(x, text, maxW, maxLines){
  var out = [], paras = String(text || "").split("\n");
  for (var pi = 0; pi < paras.length; pi++){
    var s = paras[pi], line = "";
    if (!s){ out.push(""); continue; }
    for (var i = 0; i < s.length; i++){
      var ch = s.charAt(i);
      if (x.measureText(line + ch).width > maxW && line){ out.push(line); line = ch; }
      else line += ch;
    }
    if (line) out.push(line);
  }
  if (out.length > maxLines){
    out = out.slice(0, maxLines);
    var last = out[maxLines - 1] || "";
    while (last && x.measureText(last + "…").width > maxW) last = last.slice(0, -1);
    out[maxLines - 1] = last + "…";
  }
  return out;
}
function dtShareCardCanvas(p){
  var a = authorOf(p);
  var pick = avPickOf(a);
  var firstImgSrc = (p.imageIds && p.imageIds.length && imgCache[p.imageIds[0]]) ? imgCache[p.imageIds[0]] : "";
  var q = p.sym ? quoteOf(p.sym) : null;
  var cur = (q && q.price > 0) ? q.price : null;
  var chg = (cur != null && p.postPrice > 0) ? (cur / p.postPrice - 1) * 100 : null;
  return Promise.all([dtLoadImg("eagle-logo-v50.webp"), dtLoadImg(pick.src), dtLoadImg(firstImgSrc)]).then(function(imgs){
    var logo = imgs[0], av = imgs[1], pic = imgs[2];
    var W = 720;
    var F = function(w, px){ return w + " " + px + "px \"PingFang SC\",\"Microsoft YaHei\",sans-serif"; };
    var meas = document.createElement("canvas").getContext("2d");
    meas.font = F(400, 30);
    var lines = dtWrapLines(meas, p.body || "", W - 64, 10);
    var bodyH = lines.length * 44;
    var cardH = p.sym ? 118 : 0;
    var picH = pic ? 380 : 0;
    var H = 150 + 110 + bodyH + (cardH ? cardH + 20 : 0) + (picH ? picH + 20 : 0) + 90;
    var cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");
    function rr(rx, ry, rw, rh, r){ x.beginPath(); x.moveTo(rx + r, ry); x.arcTo(rx + rw, ry, rx + rw, ry + rh, r); x.arcTo(rx + rw, ry + rh, rx, ry + rh, r); x.arcTo(rx, ry + rh, rx, ry, r); x.arcTo(rx, ry, rx + rw, ry, r); x.closePath(); }
    var g = x.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, "#16233d"); g.addColorStop(1, "#101a2e");
    rr(1, 1, W - 2, H - 2, 36); x.fillStyle = g; x.fill(); x.strokeStyle = "#26365a"; x.lineWidth = 2; x.stroke();
    x.textBaseline = "middle";
    /* 头部:logo+红鹰联盟+联盟动态签 */
    if (logo) x.drawImage(logo, 32, 34, 88, 68);
    x.fillStyle = "#eef2f8"; x.font = F(900, 34);
    x.fillText("红鹰联盟", 132, 70);
    x.font = F(400, 22);
    var tag = "联盟动态", tw = x.measureText(tag).width + 36;
    rr(W - 32 - tw, 48, tw, 44, 22); x.strokeStyle = "rgba(229,50,45,.5)"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#ffb3ad"; x.textAlign = "center"; x.fillText(tag, W - 32 - tw / 2, 71); x.textAlign = "left";
    /* 作者行 */
    var acx = 74, acy = 196, ar = 42;
    x.save(); x.beginPath(); x.arc(acx, acy, ar, 0, Math.PI * 2); x.clip();
    x.fillStyle = avBgOf(a, pick); x.fillRect(acx - ar, acy - ar, ar * 2, ar * 2);
    if (av){
      var sc = Math.max(ar * 2 / av.width, ar * 2 / av.height);
      x.drawImage(av, acx - av.width * sc / 2, acy - av.height * sc / 2, av.width * sc, av.height * sc);
    } else {
      x.fillStyle = "#fff"; x.font = F(800, 36); x.textAlign = "center";
      x.fillText(String(a.name || "鹰").charAt(0), acx, acy + 2); x.textAlign = "left";
    }
    x.restore();
    x.fillStyle = "#eef2f8"; x.font = F(800, 30); x.fillText(a.name || "", 136, 184);
    x.fillStyle = "#9fb0c9"; x.font = F(400, 24);
    x.fillText(fmtTime(p.createdAt), 136, 222);
    /* 正文 */
    var y = 272;
    x.fillStyle = "#eef2f8"; x.font = F(400, 30);
    lines.forEach(function(ln){ x.fillText(ln, 32, y + 22); y += 44; });
    /* 股票卡 */
    if (p.sym){
      y += 20;
      rr(32, y, W - 64, cardH, 20); x.fillStyle = "#0d1628"; x.fill(); x.strokeStyle = "#22345c"; x.lineWidth = 2; x.stroke();
      x.fillStyle = "#eef2f8"; x.font = F(800, 30);
      x.fillText((p.symName || p.sym) + "  " + codeOf(p.sym, p.symCode), 54, y + 36);
      x.font = F(400, 25); x.fillStyle = "#c7d2e4";
      var pr = "发帖时 " + fmtPrice(p.postPrice) + " · 目前 " + (cur != null ? fmtPrice(cur) : "暂缺") + (chg != null ? " · 发帖以来 " + fmtPct(chg) : "");
      x.fillText(pr, 54, y + 82);
      y += cardH;
    }
    /* 首图 */
    if (pic){
      y += 20;
      x.save(); rr(32, y, W - 64, picH, 20); x.clip();
      var sc2 = Math.max((W - 64) / pic.width, picH / pic.height);
      x.drawImage(pic, 32 + (W - 64 - pic.width * sc2) / 2, y + (picH - pic.height * sc2) / 2, pic.width * sc2, pic.height * sc2);
      x.restore();
      y += picH;
    }
    /* 页脚 */
    x.strokeStyle = "#22345c"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(32, H - 62); x.lineTo(W - 32, H - 62); x.stroke();
    x.fillStyle = "#7d8dab"; x.font = F(400, 22); x.textAlign = "center";
    x.fillText("来自红鹰联盟", W / 2, H - 32);
    x.textAlign = "left";
    return cv;
  });
}
function sharePost(id){
var p = findPost(id); if (!p) return;
/* 优先图片分享:渲染卡图走原生桥;桥不在/失败再走文字分享兜底 */
dtShareCardCanvas(p).then(function(cv){
  var dataUrl = cv.toDataURL("image/png");
  if (window.AndroidHttp && typeof AndroidHttp.shareImage === "function"){
    try{ if (AndroidHttp.shareImage(dataUrl.split(",")[1], "hongying-dongtai-share.png")) return; }catch(e){}
  }
  if (navigator.share && navigator.canShare){
    try{
      var bin = atob(dataUrl.split(",")[1]), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var file = new File([arr], "hongying-dongtai-share.png", { type: "image/png" });
      if (navigator.canShare({ files: [file] })){ navigator.share({ files: [file], title: "联盟动态" }).catch(function(){}); return; }
    }catch(e){}
  }
  sharePostText(p);
}).catch(function(){ sharePostText(p); });
}
function sharePostText(p){
var a = authorOf(p);
var chgTxt = "";
if (p.sym && p.postPrice > 0){
var q = quoteOf(p.sym);
if (q && q.price > 0) chgTxt = "，发帖以来 " + fmtPct((q.price / p.postPrice - 1) * 100);
}
var text = "" + a.name + "：" + (p.body || "")
+ (p.sym? "（" + (p.symName || p.sym) + " " + codeOf(p.sym, p.symCode) + "，发帖时 " + fmtPrice(p.postPrice) + chgTxt + "）": "")
+ " 来自红鹰联盟";
/* 优先安卓系统分享面板（微信/QQ等），复制只作兜底 */
if (window.AndroidHttp && typeof AndroidHttp.shareText === "function"){
try{ if (AndroidHttp.shareText(text)) return;}catch(e){}
}
if (navigator.share){ navigator.share({ text: text}).catch(function(){}); return;}
if (navigator.clipboard && navigator.clipboard.writeText){
navigator.clipboard.writeText(text).then(function(){ toast("已复制，去粘贴分享吧");}).catch(function(){ toast("复制失败");});
return;
}
toast("这个环境不支持分享");
}
/* App内管理员置顶(2026-12-20用户令):1号在动态帖子头点置顶选时长/取消置顶,服务端鉴权 */
function closePinSheet(){ var m = $("dt-pinsheet"); if (m) m.hidden = true; backRemove(closePinSheet); }
function adminPinMenu(id){
var p = findPost(id);
if (p && p.adminPinned){
dtConfirm("取消这条帖子的管理员置顶？", function(){
api("/api/posts/admin-unpin", { method: "POST", body: { id: id}}).then(function(r){
if (!r || !r.ok){ toast((r && r.error) || "取消置顶失败"); return; }
p.adminPinned = false; p.adminPinUntil = 0; p.pinned = (p.pinUntil || 0) > Date.now();
toast("已取消置顶"); renderFeed(); renderPostDetail();
});
}, { goText: "取消置顶", goCls: "gob" });
return;
}
var m = $("dt-pinsheet");
if (!m){
m = document.createElement("div"); m.id = "dt-pinsheet"; m.className = "dt-pinsheet"; m.hidden = true;
m.innerHTML = '<div class="dt-pinsheet-box"><div class="dt-pinsheet-t">📌 管理员置顶多久</div>'
+ '<button class="opt" data-pindays="0">不限时</button>'
+ '<button class="opt" data-pindays="1">1天</button>'
+ '<button class="opt" data-pindays="7">7天</button>'
+ '<button class="opt" data-pindays="30">30天</button>'
+ '<button class="opt cancel" id="dt-pinsheet-cancel">取消</button></div>';
document.body.appendChild(m);
m.addEventListener("click", function(e){ if (e.target === m) closePinSheet(); });
$("dt-pinsheet-cancel").addEventListener("click", closePinSheet);
m.querySelectorAll("[data-pindays]").forEach(function(b){
b.addEventListener("click", function(){
var days = Number(b.getAttribute("data-pindays")) || 0;
var pid = Number(m.getAttribute("data-pinid")) || 0;
closePinSheet();
api("/api/posts/admin-pin", { method: "POST", body: { id: pid, days: days}}).then(function(r){
if (!r || !r.ok){ toast((r && r.error) || "置顶失败"); return; }
var pp = findPost(pid);
if (pp){ pp.adminPinned = true; pp.adminPinUntil = r.adminPinUntil || 0; pp.pinned = true; }
toast(days? "已置顶" + days + "天": "已置顶（不限时）"); renderFeed(); renderPostDetail();
});
});
});
}
m.setAttribute("data-pinid", id);
m.hidden = false;
backPush(closePinSheet);
}
function deletePost(id){
dtConfirm("删除这条帖子？删了就没了。", function(){
api("/api/posts/delete", { method: "POST", body: { id: id}}).then(function(r){
if (!r ||!r.ok){ toast((r && r.error) || "删除失败"); return;}
posts = posts.filter(function(p){ return p.id!== id;});
if (srchPosts.some(function(p){ return p.id === id; })){
srchPosts = srchPosts.filter(function(p){ return p.id!== id;});
if (srchTotal > 0) srchTotal--;
}
if (detailPostId === id) closePostDetail();
renderFeed();
toast("已删除");
});
});
}

/* ---------- 图片放大（左右滑动切换，无箭头按钮） ---------- */
var viewerState = null;
var viewerTouch = null; /* {x,y} 滑动起点 */
var viewerSuppressClick = 0; /* 滑动切换后抑制紧随的click（防误关） */
function viewerSwipeStart(x, y){ viewerTouch = { x: x, y: y }; }
function viewerSwipeEnd(x, y){
if (!viewerTouch || !viewerState){ viewerTouch = null; return; }
var dx = x - viewerTouch.x, dy = y - viewerTouch.y;
viewerTouch = null;
if (viewerState.srcs.length < 2) return;
if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
viewerStep(dx < 0 ? 1 : -1); /* 左滑下一张，右滑上一张 */
viewerSuppressClick = Date.now();
}
function bindViewerSwipe(v){
v.addEventListener("touchstart", function(e){ var t = e.touches && e.touches[0]; if (t) viewerSwipeStart(t.clientX, t.clientY); }, { passive: true });
v.addEventListener("touchend", function(e){ var t = e.changedTouches && e.changedTouches[0]; if (t) viewerSwipeEnd(t.clientX, t.clientY); }, { passive: true });
v.addEventListener("touchcancel", function(){ viewerTouch = null; }, { passive: true });
v.addEventListener("mousedown", function(e){ viewerSwipeStart(e.clientX, e.clientY); });
v.addEventListener("mouseup", function(e){ viewerSwipeEnd(e.clientX, e.clientY); });
}
function openViewer(postId, idx){
var p = findPost(postId); if (!p) return;
var srcs = (p.imageIds || []).map(function(id){ return imgCache[id] || "";}).filter(Boolean);
if (!srcs.length){ toast("图片还在加载"); return;}
openViewerList(srcs, idx);
}
function openViewerList(srcs, idx){
if (!srcs || !srcs.length) return;
viewerState = { srcs: srcs, idx: Math.min(idx || 0, srcs.length - 1)};
var v = $("dt-viewer");
if (!v){
v = document.createElement("div"); v.className = "dt-viewer"; v.id = "dt-viewer";
v.innerHTML = '<img id="dt-viewer-img" alt="">'
+ '<button class="vx" id="dt-viewer-x" aria-label="关闭">✕</button>'
+ '<div class="vcnt" id="dt-viewer-cnt"></div>';
document.body.appendChild(v);
$("dt-viewer-x").addEventListener("click", function(){ if (!backPop()) closeViewer();});
$("dt-viewer-img").addEventListener("click", function(){ if (Date.now() - viewerSuppressClick < 350) return; if (!backPop()) closeViewer();});
$("dt-viewer-img").addEventListener("dragstart", function(e){ e.preventDefault(); });
bindViewerSwipe(v);
v._swipeBound = true;
} else if (!v._swipeBound){ bindViewerSwipe(v); v._swipeBound = true; }
v.hidden = false;
viewerShow();
backPush(closeViewer);
}
function viewerShow(){
if (!viewerState) return;
$("dt-viewer-img").src = viewerState.srcs[viewerState.idx];
$("dt-viewer-cnt").textContent = (viewerState.idx + 1) + " / " + viewerState.srcs.length;
}
function viewerStep(d){
if (!viewerState) return;
viewerState.idx = (viewerState.idx + d + viewerState.srcs.length) % viewerState.srcs.length;
viewerShow();
}
function closeViewer(){
var v = $("dt-viewer");
if (v) v.hidden = true;
viewerState = null;
viewerTouch = null;
backRemove(closeViewer);
}

/* ---------- 选股（发帖带卡，照比率图选股页做法） ---------- */
function openPicker(){
  var pk = $("dt-picker");
  if (!pk){
    pk = document.createElement("div");
    pk.className = "dt-picker"; pk.id = "dt-picker";
    pk.innerHTML = '<div class="dt-picker-head"><button class="dt-back" id="dt-picker-back" aria-label="返回">‹</button><b>选一只股票带上</b></div>'
      + '<div class="dt-picker-body">'
      + '<div class="dt-search"><input id="dt-picker-q" type="text" placeholder="搜代码 / 名字（美股·A股·港股·加密）" autocomplete="off"><button id="dt-picker-go">搜索</button></div>'
      + '<div id="dt-picker-result"></div><div id="dt-picker-list"></div></div>';
    document.body.appendChild(pk);
    $("dt-picker-back").addEventListener("click", function(){ if (!backPop()) closePicker(); });
    $("dt-picker-go").addEventListener("click", pickerSearch);
    $("dt-picker-q").addEventListener("keydown", function(e){ if (e.key === "Enter") pickerSearch(); });
  }
  renderPickerList();
  pk.classList.add("open");
  backPush(closePicker);
}
function closePicker(){
  var pk = $("dt-picker");
  if (pk) pk.classList.remove("open");
  backRemove(closePicker);
}
function pickerRow(it, extra){
  return '<button class="dt-row" data-dtpick="' + esc(it.sym) + '" data-dtname="' + esc(it.name || it.sym) + '"><b>'
    + esc(mktOf(it.sym)) + " " + esc(it.name || it.sym) + '</b><small>' + esc(codeOf(it.sym, it.code)) + (extra ? " · " + esc(extra) : "") + '</small></button>';
}
function renderPickerList(){
  var box = $("dt-picker-list");
  if (!box) return;
  ensureWL();
  var w = W();
  var html = "";
  if (w && w.sections){
    w.sections().forEach(function(sec){
      if (!sec.items || !sec.items.length) return;
      html += '<div class="dt-sec">' + esc(sec.name) + '</div>';
      html += sec.items.map(function(it){ return pickerRow(it); }).join("");
    });
  }
  box.innerHTML = html || '<div class="dt-sec">名单里还没有股票，上面搜代码选</div>';
  bindPickerRows(box);
}
function pickerSearch(){
  var q = ($("dt-picker-q").value || "").trim();
  var box = $("dt-picker-result");
  if (!q) return;
  var w = W();
  if (!w || !w.resolveSymbol){ box.innerHTML = '<div class="dt-sec">现在拉不到数据</div>'; return; }
  box.innerHTML = '<div class="dt-sec">正在验证 ' + esc(q) + ' …</div>';
  w.resolveSymbol(q).then(function(res){
    if (!res){ box.innerHTML = '<div class="dt-sec">拉不到这个代码的数据，检查一下再试</div>'; return; }
    box.innerHTML = '<div class="dt-sec">搜索结果</div>' + pickerRow({ sym: res.symbol, name: res.name, code: codeOf(res.symbol) });
    bindPickerRows(box);
  }).catch(function(){ box.innerHTML = '<div class="dt-sec">拉不到这个代码的数据，检查一下再试</div>'; });
}
function bindPickerRows(box){
  box.querySelectorAll("[data-dtpick]").forEach(function(b){
    b.addEventListener("click", function(){
      chooseStock(b.getAttribute("data-dtpick"), b.getAttribute("data-dtname"));
    });
  });
}
function chooseStock(sym, name){
  var w = W();
  toast("正在拉现价…");
  var done = function(price){
    if (!(price > 0)){ toast("拉不到现价，换个时间再带卡发"); return; }
    pickStock = { sym: sym, name: name || sym, code: codeOf(sym), price: price };
    quoteCache[sym] = { price: price };
    updatePubbar();
    closePicker();
  };
  var snap = (w && w.snap) ? w.snap()[sym] : null;
  if (snap && snap.ok && snap.price > 0){ done(snap.price); return; }
  if (!w || !w.fetchQuote){ toast("拉不到现价，换个时间再带卡发"); return; }
  w.fetchQuote(sym).then(function(q){ done(q && q.price); }).catch(function(){ done(0); });
}

/* ---------- 选图压缩（最多9张，压到1080px JPEG，单张控制在约190KB内） ---------- */
var IMG_MAX_CHARS = 260000;
function compressImage(file){
  return new Promise(function(resolve){
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function(){
      URL.revokeObjectURL(url);
      var maxSide = 1080;
      var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      var cw = Math.max(1, Math.round(img.width * scale)), ch = Math.max(1, Math.round(img.height * scale));
      var canvas = document.createElement("canvas");
      canvas.width = cw; canvas.height = ch;
      canvas.getContext("2d").drawImage(img, 0, 0, cw, ch);
      var q = 0.72, out = canvas.toDataURL("image/jpeg", q);
      while (out.length > IMG_MAX_CHARS && q > 0.35){ q -= 0.12; out = canvas.toDataURL("image/jpeg", q); }
      if (out.length > IMG_MAX_CHARS){
        canvas.width = Math.round(cw / 2); canvas.height = Math.round(ch / 2);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        out = canvas.toDataURL("image/jpeg", 0.6);
      }
      resolve(out.length <= IMG_MAX_CHARS ? out : null);
    };
    img.onerror = function(){ URL.revokeObjectURL(url); resolve(null); };
    img.src = url;
  });
}
function onPickFiles(input){
  var files = Array.prototype.slice.call(input.files || []);
  input.value = "";
  if (!files.length) return;
  var room = 9 - pickImgs.length;
  if (room <= 0){ toast("一帖最多9张图"); return; }
  /* 按选择顺序依次压缩，预览顺序与相册里选的顺序一致 */
  var chain = Promise.resolve();
  files.slice(0, room).forEach(function(f){
    chain = chain.then(function(){
      return compressImage(f).then(function(data){
        if (!data){ toast("有张图太大了，没加上"); return; }
        if (pickImgs.length >= 9){ toast("一帖最多9张图"); return; }
        pickImgs.push(data);
        updatePubbar();
      });
    });
  });
  if (files.length > room) toast("一帖最多9张图");
}
function updatePubbar(){
  var th = $("dt-thumbs"), stk = $("dt-pub-stk");
  if (stk){
    stk.textContent = pickStock ? ("＋ " + (pickStock.name || pickStock.sym)) : "＋ 股票";
    stk.classList.toggle("has", !!pickStock);
  }
  syncEditor(); /* 全屏编辑页开着时同步股票钮+九宫格 */
  if (!th) return;
  th.hidden = !pickImgs.length;
  th.innerHTML = pickImgs.map(function(src, i){
    return '<div class="dt-thumb"><img src="' + src + '" alt=""><button class="x" data-dtrm="' + i + '" aria-label="删图">✕</button></div>';
  }).join("") + (pickImgs.length < 9 ? '<button class="dt-thumb add" id="dt-thumb-add" aria-label="再加图">＋</button>' : "")
    + '<span class="dt-tcnt">' + pickImgs.length + " / 9</span>";
  th.querySelectorAll("[data-dtrm]").forEach(function(b){
    b.addEventListener("click", function(){ pickImgs.splice(Number(b.getAttribute("data-dtrm")), 1); updatePubbar(); });
  });
  var add = $("dt-thumb-add");
  if (add) add.addEventListener("click", function(){ var fi = $("dt-file"); if (fi) fi.click(); });
}

/* ---------- 全屏编辑页（2026-12-04用户令，照微信） ----------
   点底部发帖栏/＋浮钮进：大文本框（多行看全，1500字计数照微信）、图片九宫格
   （多选9张可删可加）、选股票带卡、顶部取消/发表；边缘滑动返回走返回栈，
   有内容时二次确认（存草稿/不保存）防误丢。底部发帖栏保留作入口（点输入框进编辑页）。 */
function editorOpen(){ var e = $("dt-editor"); return !!(e && e.classList.contains("open")); }
function edText(){ var t = $("dt-ed-in"); return t ? (t.value || "") : ""; }
function editorHasContent(){ return !!(edText().trim() || pickStock || pickImgs.length); }
function ensureEditor(){
  var e = $("dt-editor");
  if (e) return e;
  e = document.createElement("div");
  e.className = "dt-editor"; e.id = "dt-editor";
  e.innerHTML = '<div class="dt-ed-head"><button class="dt-ed-cancel" id="dt-ed-cancel">取消</button>'
    + '<span class="dt-ed-title">发动态</span>'
    + '<button class="dt-ed-drafts" id="dt-ed-drafts">草稿箱</button>'
    + '<button class="dt-ed-go" id="dt-ed-go">发表</button></div>'
    + '<div class="dt-ed-body">'
    + '<textarea class="dt-ed-in" id="dt-ed-in" placeholder="说说你的看法…"></textarea>'
    + '<div class="dt-cntrow" id="dt-ed-cnt" hidden></div>'
    + '<div class="dt-ed-row"><button class="stk" id="dt-ed-stk">＋ 股票</button><span class="dt-tcnt" id="dt-ed-tcnt"></span></div>'
    + '<div class="dt-ed-grid" id="dt-ed-grid"></div>'
    + '</div>';
  document.body.appendChild(e);
  $("dt-ed-cancel").addEventListener("click", function(){ if (!backPop()) editorBack(); });
  $("dt-ed-go").addEventListener("click", publish);
  $("dt-ed-drafts").addEventListener("click", openDrafts);
  $("dt-ed-stk").addEventListener("click", function(){
    if (pickStock){ pickStock = null; updatePubbar(); toast("已去掉股票卡"); return; }
    openPicker();
  });
  bindWxLimit($("dt-ed-in"), $("dt-ed-cnt"), POST_MAX, "帖子");
  return e;
}
function syncEditor(){
  var e = $("dt-editor");
  if (!e) return;
  var stk = $("dt-ed-stk");
  if (stk){
    stk.textContent = pickStock ? ("＋ " + (pickStock.name || pickStock.sym)) : "＋ 股票";
    stk.classList.toggle("has", !!pickStock);
  }
  var tc = $("dt-ed-tcnt");
  if (tc) tc.textContent = pickImgs.length ? (pickImgs.length + " / 9 张图") : "";
  var g = $("dt-ed-grid");
  if (!g) return;
  g.innerHTML = pickImgs.map(function(src, i){
    return '<div class="cell"><img src="' + src + '" alt=""><button class="x" data-dtedrm="' + i + '" aria-label="删图">✕</button></div>';
  }).join("") + (pickImgs.length < 9 ? '<button class="add" id="dt-ed-add" aria-label="加图">＋</button>' : "");
  g.querySelectorAll("[data-dtedrm]").forEach(function(b){
    b.addEventListener("click", function(){ pickImgs.splice(Number(b.getAttribute("data-dtedrm")), 1); updatePubbar(); });
  });
  var add = $("dt-ed-add");
  if (add) add.addEventListener("click", function(){ var fi = $("dt-file"); if (fi) fi.click(); });
  var db = $("dt-ed-drafts");
  if (db){ var n = loadDrafts().length; db.textContent = "草稿箱" + (n ? "（" + n + "）" : ""); }
}
function openEditor(){
  var e = ensureEditor();
  var bar = $("dt-pub-in"), ta = $("dt-ed-in");
  if (ta && bar && !editorOpen()){ ta.value = bar.value || ""; if (ta.__wxUpd) ta.__wxUpd(); }
  e.classList.add("open");
  syncEditor();
  backPush(editorBack);
  if (ta) setTimeout(function(){ try{ ta.focus(); }catch(err){} }, 60);
}
function closeEditor(){
  var e = $("dt-editor");
  if (e) e.classList.remove("open");
  backRemove(editorBack);
  /* 文本写回底部栏（栏保留作入口，栏上的发帖钮仍能发同一份内容） */
  var bar = $("dt-pub-in"), ta = $("dt-ed-in");
  if (bar && ta){ bar.value = ta.value || ""; if (bar.__wxUpd) bar.__wxUpd(); }
}
function editorBack(){
  if (!editorHasContent()){ closeEditor(); return; }
  backPush(editorBack); /* 确认期间留在栈里，取消确认=继续编辑 */
  dtConfirm("内容还没发表，要存草稿吗？", function(){
    if (saveCurrentDraft()){ closeEditor(); toast("已存草稿"); }
    else toast("草稿存不下，删几张图再存");
  }, { goText: "存草稿", goCls: "gob", noText: "不保存", onNo: function(){
    var ta = $("dt-ed-in"); if (ta){ ta.value = ""; if (ta.__wxUpd) ta.__wxUpd(); }
    pickStock = null; pickImgs = []; editingDraftId = null;
    updatePubbar(); closeEditor();
  } });
}

/* ---------- 草稿箱（2026-12-04用户令）：文字+股票+图片存本机 ----------
   退出编辑页时可存草稿；列表点开继续编辑/删除（删除二次确认）；发表后自动清该草稿 */
function loadDrafts(){
  var a = lsGet(DRAFT_LS, []);
  return Array.isArray(a) ? a : [];
}
function storeDrafts(a){
  try{ localStorage.setItem(DRAFT_LS, JSON.stringify(a)); return true; }
  catch(e){ return false; } /* 图片太多超本机容量 */
}
function saveCurrentDraft(){
  var body = edText().trim();
  if (!body && !pickStock && !pickImgs.length) return false;
  var a = loadDrafts();
  var d = { id: editingDraftId || ("d" + Date.now()), ts: Date.now(), body: edText(),
    stock: pickStock ? { sym: pickStock.sym, name: pickStock.name, code: pickStock.code, price: pickStock.price } : null,
    imgs: pickImgs.slice() };
  var i = a.findIndex(function(x){ return x.id === d.id; });
  if (i >= 0) a[i] = d; else a.unshift(d);
  if (!storeDrafts(a)) return false;
  editingDraftId = d.id;
  return true;
}
function deleteDraft(id){
  storeDrafts(loadDrafts().filter(function(x){ return x.id !== id; }));
  if (editingDraftId === id) editingDraftId = null;
}
function ensureDrafts(){
  var d = $("dt-drafts");
  if (d) return d;
  d = document.createElement("div");
  d.className = "dt-drafts"; d.id = "dt-drafts";
  d.innerHTML = '<div class="dt-drafts-head"><button class="dt-back" id="dt-drafts-back" aria-label="返回">‹</button><b>草稿箱</b></div>'
    + '<div class="dt-drafts-body" id="dt-drafts-body"></div>';
  document.body.appendChild(d);
  $("dt-drafts-back").addEventListener("click", function(){ if (!backPop()) closeDrafts(); });
  return d;
}
function openDrafts(){
  var d = ensureDrafts();
  renderDrafts();
  d.classList.add("open");
  backPush(closeDrafts);
}
function closeDrafts(){
  var d = $("dt-drafts");
  if (d) d.classList.remove("open");
  backRemove(closeDrafts);
}
function renderDrafts(){
  var box = $("dt-drafts-body");
  if (!box) return;
  var a = loadDrafts();
  if (!a.length){ box.innerHTML = '<div class="dt-empty">暂无草稿</div>'; return; }
  box.innerHTML = a.map(function(d){
    var meta = fmtTime(d.ts) + (d.stock ? " · " + esc(d.stock.name || d.stock.sym) : "") + (d.imgs && d.imgs.length ? " · " + d.imgs.length + "张图" : "");
    return '<div class="dt-ditem" data-dtdraft="' + esc(d.id) + '">'
      + (d.imgs && d.imgs[0] ? '<img class="th" src="' + d.imgs[0] + '" alt="">' : "")
      + '<div class="tx">' + esc((d.body || "").trim() || "（无文字）") + '<div class="meta">' + meta + '</div></div>'
      + '<button class="dt-ddel" data-dtdel="' + esc(d.id) + '">删除</button></div>';
  }).join("");
  box.querySelectorAll("[data-dtdraft]").forEach(function(el){
    el.addEventListener("click", function(e){
      if (e.target.closest("[data-dtdel]")) return;
      openDraft(el.getAttribute("data-dtdraft"));
    });
  });
  box.querySelectorAll("[data-dtdel]").forEach(function(b){
    b.addEventListener("click", function(){
      var id = b.getAttribute("data-dtdel");
      dtConfirm("删除这条草稿？删了就没了。", function(){ deleteDraft(id); renderDrafts(); syncEditor(); });
    });
  });
}
function openDraft(id){
  var d = loadDrafts().find(function(x){ return x.id === id; });
  if (!d) return;
  editingDraftId = d.id;
  pickStock = d.stock ? { sym: d.stock.sym, name: d.stock.name, code: d.stock.code, price: d.stock.price } : null;
  pickImgs = (d.imgs || []).slice(0, 9);
  closeDrafts();
  if (!editorOpen()) openEditor();
  var ta = $("dt-ed-in");
  if (ta){ ta.value = d.body || ""; if (ta.__wxUpd) ta.__wxUpd(); }
  updatePubbar();
}

/* ---------- 发帖 ---------- */
function publish(){
  if (publishing) return;
  if (!myToken()){ toast("登录后才能发帖"); return; }
  var inp = editorOpen() ? $("dt-ed-in") : $("dt-pub-in");
  var body = (inp.value || "").trim();
  if (!body && !pickStock && !pickImgs.length){ toast("写点什么或带只股票再发"); return; }
  if (wxCount(body) > POST_MAX){ toast("帖子最多" + POST_MAX + "字"); return; }
  var badP = ["81","82","83","88"].indexOf(myAcct())>=0 ? null : badWordHit(body); if (badP){ toast("含不好的词汇「" + badP + "」，改一下再发"); return; }
  publishing = true;
  var go = $("dt-pub-go"), ego = $("dt-ed-go");
  if (go){ go.disabled = true; go.textContent = "发布中…"; }
  if (ego){ ego.disabled = true; ego.textContent = "发表中…"; }
  var payload = { body: body, images: pickImgs.slice() };
  if (pickStock){
    payload.sym = pickStock.sym; payload.symName = pickStock.name;
    payload.symCode = pickStock.code; payload.postPrice = pickStock.price;
  }
  api("/api/posts", { method: "POST", body: payload }).then(function(r){
    publishing = false;
    if (go){ go.disabled = false; go.textContent = "发帖"; }
    if (ego){ ego.disabled = false; ego.textContent = "发表"; }
    if (!r || !r.ok){ toast((r && r.error) || "发帖失败"); return; }
    if (r.post){
      posts.unshift(r.post);
      (r.post.imageIds || []).forEach(function(id, i){ if (pickImgs[i]) imgCache[id] = pickImgs[i]; });
      viewedSet[r.post.id] = true;
    }
    inp.value = "";
    if (inp.__wxUpd) inp.__wxUpd();
    var bar = $("dt-pub-in"); if (bar && bar !== inp){ bar.value = ""; if (bar.__wxUpd) bar.__wxUpd(); }
    pickStock = null; pickImgs = [];
    if (editingDraftId){ deleteDraft(editingDraftId); editingDraftId = null; } /* 发表后自动清该草稿 */
    updatePubbar();
    if (editorOpen()) closeEditor();
    if (srchQ) exitSearch(); /* 搜索模式下发帖:退出搜索回动态列表,新帖在最上面看得见 */
    else renderFeed();
    var pg = $("hy-dt-page"); if (pg) pg.scrollTop = 0;
    toast("已发布");
  });
}

/* ---------- 红点+「与我相关」(2026-12-04) ----------
   服务端已读水位派生:别人赞/评论我的帖、回复我参与的帖算未读;
   客户端每60秒轻查一次未读数(响应几十字节,后台不查,省流量),
   点进动态页先拉消息列表(留住未读标记)再标已读消红点,点一条跳到对应帖 */
function setDot(on){
  var d = $("dt-dot");
  if (d) d.hidden = !on;
  var b = $("dt-nbadge");
  if (b){
    b.hidden = !(dtUnread > 0);
    b.textContent = dtUnread > 99 ? "99+" : String(dtUnread);
  }
}
function checkUnread(){
  if (!myToken()){ dtUnread = 0; setDot(false); return Promise.resolve(0); }
  return api("/api/posts/unread").then(function(r){
    dtUnread = (r && r.ok && typeof r.unread === "number") ? r.unread : 0;
    setDot(dtUnread > 0);
    return dtUnread;
  });
}
function markRead(){
  if (!myToken()) return Promise.resolve();
  return api("/api/posts/notifs-read", { method: "POST", body: {} }).then(function(){
    dtUnread = 0; setDot(false);
  });
}
function loadNotifs(){
  return api("/api/posts/notifs?limit=30").then(function(r){
    if (r && r.ok){
      dtNotifsCache = r.list || [];
      dtUnread = (typeof r.unread === "number") ? r.unread : dtUnread;
      renderNotifs();
    }
    return dtNotifsCache;
  });
}
var DT_ACT = { like: "赞了你的帖子", comment: "评论了你的帖子", reply: "回复了你参与的帖子" };
function notifHTML(n){
  var a = authorOf({ author: n.author, acct: n.acct });
  var snip = n.kind === "like" ? "" : (n.body ? esc(n.body) : "评论了一张图");
  var pref = "帖：" + (n.symName ? esc(n.symName) + " " : "") + esc(n.postBody || "");
  return '<button class="dt-nitem" data-dtnotif="' + n.postId + '" data-dtnkind="' + esc(n.kind) + '">'
    + avHTML(a)
    + '<span style="flex:1;min-width:0"><span class="nm">' + esc(n.name) + '</span> <span class="act">' + (DT_ACT[n.kind] || "") + '</span>'
    + (snip ? '<div class="snip">' + snip + '</div>' : "")
    + '<div class="pref">' + pref + '</div>'
    + '<div class="tm">' + fmtTime(n.createdAt) + '</div></span>'
    + '<span class="new' + (n.unread ? "" : " off") + '"></span></button>';
}
function renderNotifs(){
  var box = $("dt-notifs-body");
  if (!box) return;
  var list = dtNotifsCache || [];
  box.innerHTML = list.length ? list.map(notifHTML).join("") : '<div class="dt-empty">暂无与你相关的消息</div>';
  box.querySelectorAll("[data-dtnotif]").forEach(function(b){
    b.addEventListener("click", function(){
      jumpToPost(Number(b.getAttribute("data-dtnotif")), b.getAttribute("data-dtnkind"));
    });
  });
}
function ensureNotifs(){
  var p = ensurePage();
  var v = $("dt-notifs");
  if (v) return v;
  v = document.createElement("div");
  v.className = "dt-notifs"; v.id = "dt-notifs";
  v.innerHTML = '<div class="dt-notifs-head"><button class="dt-back" id="dt-notifs-back" aria-label="返回">‹</button>'
    + '<div class="dt-title" style="font-size:17px">与我相关</div></div>'
    + '<div class="dt-notifs-body" id="dt-notifs-body"><div class="dt-empty">加载中…</div></div>';
  p.appendChild(v);
  $("dt-notifs-back").addEventListener("click", function(){ if (!backPop()) closeNotifs(); });
  return v;
}
function openNotifs(){
  var v = ensureNotifs();
  v.classList.add("open");
  backPush(closeNotifs);
  if (dtNotifsCache) renderNotifs();
  loadNotifs();
}
function closeNotifs(){
  var v = $("dt-notifs");
  if (v) v.classList.remove("open");
  backRemove(closeNotifs);
}
/* 点一条消息跳到对应帖:不在当前列表就逐页往后拉(最多6页),找到直接进详情页
   (评论只在详情页,2026-12-06改;原来是列表滚动定位+展开评论) */
function jumpToPost(postId, kind){
  closeNotifs();
  var tries = 0;
  function seek(){
    if (findPost(postId)){ openPostDetail(postId); return; }
    if (lastId && tries < 6){ tries++; loadFeed(lastId).then(seek); return; }
    toast("这条帖子不在了");
  }
  if (!posts.length) loadFeed(0).then(seek); else seek();
}

/* ---------- 帖子详情页（2026-12-06用户令,照参考图） ----------
   全屏页:返回箭头+「详情」标题,全文+图片+股票卡+赞/分享,评论区与评论输入只在这里;
   入返回栈,边缘滑动/返回键逐层退回列表 */
var detailPostId = null;
function postDetailOpen(){ var d = $("dt-detail"); return !!(d && d.classList.contains("open")); }
function ensurePostDetail(){
  var d = $("dt-detail");
  if (d) return d;
  d = document.createElement("div");
  d.className = "dt-detail"; d.id = "dt-detail";
  d.innerHTML = '<div class="dt-detail-head"><button class="dt-back" id="dt-detail-back" aria-label="返回">‹</button>'
    + '<div class="dt-title" style="font-size:17px">详情</div></div>'
    + '<div class="dt-detail-body" id="dt-detail-body"></div>';
  document.body.appendChild(d);
  $("dt-detail-back").addEventListener("click", function(){ if (!backPop()) closePostDetail(); });
  return d;
}
function openPostDetail(id){
  var p = findPost(id);
  if (!p) return;
  var d = ensurePostDetail();
  detailPostId = id;
  renderPostDetail();
  d.classList.add("open");
  var body = $("dt-detail-body");
  if (body) body.scrollTop = 0;
  backPush(closePostDetail);
  loadComments(id);
  /* 从「与我相关」等入口进来时帖子可能还没在列表里露过面,详情打开算看过一次 */
  var el = document.querySelector('[data-dtpostd="' + id + '"]');
  markViewed(p, el);
}
function closePostDetail(){
  var d = $("dt-detail");
  if (d) d.classList.remove("open");
  detailPostId = null;
  backRemove(closePostDetail);
}
function renderPostDetail(){
  var box = $("dt-detail-body");
  if (!box || detailPostId == null) return;
  var p = findPost(detailPostId);
  if (!p){ box.innerHTML = '<div class="dt-empty">这条帖子不在了</div>'; return; }
  box.innerHTML = postHTML(p, true);
  box.querySelectorAll("[data-dtcard]").forEach(function(b){
    b.addEventListener("click", function(){ openStock(b.getAttribute("data-dtcard")); });
  });
  box.querySelectorAll("[data-dtlike]").forEach(function(b){
    b.addEventListener("click", function(){ toggleLike(Number(b.getAttribute("data-dtlike")), b); });
  });
  box.querySelectorAll("[data-dtcmt]").forEach(function(b){
    b.addEventListener("click", function(){ toggleComments(Number(b.getAttribute("data-dtcmt"))); });
  });
  box.querySelectorAll("[data-dtshare]").forEach(function(b){
    b.addEventListener("click", function(){ sharePost(Number(b.getAttribute("data-dtshare"))); });
  });
  box.querySelectorAll("[data-dtdel]").forEach(function(b){
    b.addEventListener("click", function(){ deletePost(Number(b.getAttribute("data-dtdel"))); });
  });
  box.querySelectorAll("[data-dtpin]").forEach(function(b){
    b.addEventListener("click", function(){ adminPinMenu(Number(b.getAttribute("data-dtpin"))); });
  });
  box.querySelectorAll("[data-dtview]").forEach(function(b){
    b.addEventListener("click", function(){ openViewer(Number(b.getAttribute("data-dtview")), Number(b.getAttribute("data-dtidx")) || 0); });
  });
}

/* ---------- 列表加载 ---------- */
function loadFeed(before){
  var url = "/api/posts?limit=20" + (before ? "&before=" + before : "");
  return api(url).then(function(r){
    if (!r || !r.ok){
      /* 搜索模式下后台刷新失败不打扰搜索视图 */
      if (!srchQ){
        var box = $("dt-feed");
        if (box && !posts.length) box.innerHTML = '<div class="dt-empty">' + esc((r && r.error) || "没拉到动态") + '</div>';
        else if (posts.length) toast("刷新失败，显示的是上次的动态"); /* 2026-12-07 缓存补齐:列表刷新失败提示 */
        var m = $("dt-more"); if (m && m.textContent === "加载中…") m.textContent = "加载更多"; /* 分页失败恢复按钮,可再点重试 */
      }
      return;
    }
    var list = r.list || [];
    if (before) posts = posts.concat(list).slice(0, FEED_CAP); else posts = list;
    /* 2026-12-08 缓存优先③-1: 首页拉到新帖就落盘, 下次打开先显旧帖 */
    if (!before && list.length){ try{ localStorage.setItem(DT_FEED_LS, JSON.stringify({ at: Date.now(), posts: list.slice(0, 20) })); }catch(e){} }
    feedLoaded = true;
    lastId = (posts.length >= FEED_CAP || list.length < 20) ? "" : cursorOf(list); /* 本页不满20=已到底,游标清空 */
    /* 搜索模式:只更新动态数据/缓存,不冲搜索结果视图;退出搜索后列表即最新动态 */
    if (!srchQ){
      renderFeed();
      fetchQuotes();
      loadImages();
    }
  });
}
function loadMore(){
  if (!lastId){ toast("没有更多了"); return; }
  var more = $("dt-more");
  if (more) more.textContent = "加载中…";
  loadFeed(lastId).then(function(){
    if (srchQ) return; /* 期间进了搜索模式,dt-more已是搜索的按钮,不动 */
    var m2 = $("dt-more");
    if (m2 && !lastId) m2.remove();
  });
}

/* ---------- 搜帖子(2026-12-15用户批准,照样板;正式版接服务端搜全部历史帖) ---------- */
function runSearch(q){
  srchQ = q;
  srchLoading = true;
  srchErr = false;
  var seq = ++srchSeq;
  renderFeed(); /* 先显搜索中,上次结果保留不清空 */
  api("/api/posts/search?q=" + encodeURIComponent(q) + "&limit=20").then(function(r){
    if (seq !== srchSeq) return; /* 已换词/已退出,迟到响应丢弃 */
    srchLoading = false;
    if (!r || !r.ok){
      srchErr = true; /* 保留上次结果,计数行变「搜索失败，点这里重试」 */
      renderFeed();
      return;
    }
    srchPosts = r.list || [];
    srchTotal = (typeof r.total === "number") ? r.total : srchPosts.length;
    srchLastId = srchPosts.length < 20 ? "" : cursorOf(srchPosts);
    renderFeed();
    fetchQuotes();
    loadImages();
  }).catch(function(){
    if (seq !== srchSeq) return;
    srchLoading = false;
    srchErr = true;
    renderFeed();
  });
}
function loadMoreSearch(){
  if (!srchQ || !srchLastId || srchLoading) return;
  var more = $("dt-more");
  if (more) more.textContent = "加载中…";
  var seq = srchSeq;
  api("/api/posts/search?q=" + encodeURIComponent(srchQ) + "&limit=20&before=" + srchLastId).then(function(r){
    if (seq !== srchSeq || !srchQ) return;
    if (!r || !r.ok){
      toast("搜索失败，请重试");
      var m = $("dt-more"); if (m) m.textContent = "加载更多";
      return;
    }
    var list = r.list || [];
    srchPosts = srchPosts.concat(list).slice(0, FEED_CAP);
    if (typeof r.total === "number") srchTotal = r.total;
    srchLastId = (srchPosts.length >= FEED_CAP || list.length < 20) ? "" : cursorOf(list);
    renderFeed();
    fetchQuotes();
    loadImages();
  }).catch(function(){
    if (seq !== srchSeq || !srchQ) return;
    toast("搜索失败，请重试");
    var m = $("dt-more"); if (m) m.textContent = "加载更多";
  });
}
function exitSearch(){
  if (srchTimer){ clearTimeout(srchTimer); srchTimer = null; }
  srchSeq++; /* 在途搜索响应作废 */
  srchQ = "";
  srchPosts = [];
  srchTotal = 0;
  srchLastId = "";
  srchLoading = false;
  srchErr = false;
  var inp = $("dt-srch-q");
  if (inp) inp.value = "";
  var x = $("dt-srch-x");
  if (x) x.classList.remove("show");
  renderFeed(); /* 用内存里已有帖子恢复动态列表,不必重新拉 */
  fetchQuotes();
  loadImages();
}
function bindSearch(){
  var inp = $("dt-srch-q"), x = $("dt-srch-x"), cnt = $("dt-srch-count");
  if (!inp || inp.__srchBound) return;
  inp.__srchBound = true;
  inp.addEventListener("input", function(){
    if (x) x.classList.toggle("show", inp.value.length > 0);
    var q = inp.value.trim();
    if (srchTimer){ clearTimeout(srchTimer); srchTimer = null; }
    if (!q){ if (srchQ) exitSearch(); return; } /* 清空输入即恢复动态列表(照样板手感) */
    srchTimer = setTimeout(function(){
      srchTimer = null;
      var q2 = inp.value.trim();
      if (q2) runSearch(q2);
    }, 400);
  });
  inp.addEventListener("keydown", function(e){
    if (e.key !== "Enter") return;
    if (srchTimer){ clearTimeout(srchTimer); srchTimer = null; }
    var q = inp.value.trim();
    if (q) runSearch(q);
  });
  if (x) x.addEventListener("click", function(){ exitSearch(); inp.focus(); });
  if (cnt) cnt.addEventListener("click", function(){ if (srchQ && srchErr && !srchLoading) runSearch(srchQ); });
}

/* ---------- 页面 ---------- */
function ensurePage(){
  var p = $("hy-dt-page");
  if (p) return p;
  injectCSS();
  p = document.createElement("div");
  p.className = "dt-page"; p.id = "hy-dt-page"; p.hidden = true;
  p.innerHTML = '<div class="dt-wrap">'
    + '<div class="dt-top"><button class="dt-back" id="dt-back" aria-label="返回">‹</button>'
    + '<div><div class="dt-title">联盟动态</div><div class="dt-sub">发帖带股票，发帖以来涨跌一眼看清</div></div>'
    + '<button class="dt-nbtn" id="dt-nbtn">与我相关<span class="dt-nbadge" id="dt-nbadge" hidden></span></button><button class="dt-nbtn" id="dt-myhome">个人主页</button></div>'
    + '<div class="dt-search dt-srch" id="dt-srch"><div class="dt-srch-inwrap"><input id="dt-srch-q" type="text" placeholder="搜帖子内容 / 作者" autocomplete="off"><button class="dt-srch-x" id="dt-srch-x" aria-label="清除搜索">×</button></div></div>'
    + '<div class="dt-srch-count" id="dt-srch-count"></div>'
    + '<div id="dt-feed"><div class="dt-empty">加载中…</div></div>'
    + '</div>'
    + '<button class="dt-fab" id="dt-fab" aria-label="发帖">＋</button>'
    + '<div class="dt-pubbar"><div class="in">'
    + '<div class="dt-thumbs" id="dt-thumbs" hidden></div>'
    + '<div class="row">'
    + '<button class="stk" id="dt-pub-stk">＋ 股票</button>'
    + '<button class="pic" id="dt-pub-pic" aria-label="选图">🖼</button>'
    + '<input type="text" id="dt-pub-in" placeholder="说说你的看法…" readonly>'
    + '<button class="go2" id="dt-pub-go">发帖</button>'
    + '</div>'
    + '<div class="dt-cntrow" id="dt-pub-cnt" hidden></div>'
    + '</div></div>'
    + '<input type="file" id="dt-file" accept="image/*" multiple hidden>';
  document.body.appendChild(p);
  bindSearch();
  $("dt-back").addEventListener("click", function(){ if (!backPop()) closePage(); });
  $("dt-nbtn").addEventListener("click", openNotifs);
  $("dt-myhome").addEventListener("click", function(){ /* 2026-12-07:动态页进自己的个人主页(与点头像进的个人页一样,默认动态栏) */
    var me = (typeof myAcct === "function") ? myAcct() : "";
    if (!me){ toast("请先登录"); return; }
    if (window.__hyProfile && typeof window.__hyProfile.open === "function") window.__hyProfile.open(me);
  });
  setDot(dtUnread > 0);
  $("dt-fab").addEventListener("click", openEditor);
  /* FAB防遮内容(A-1):下滑时淡出下沉不挡帖子,上滑/回顶部恢复;静止时半透明 */
  (function(){
    var lastY = 0, fab = $("dt-fab");
    p.addEventListener("scroll", function(){
      var y = p.scrollTop;
      if (y > 120 && y > lastY + 6) fab.classList.add("hide");
      else if (y < lastY - 6 || y <= 120) fab.classList.remove("hide");
      lastY = y;
    }, { passive: true });
  })();
  $("dt-pub-in").addEventListener("click", openEditor); /* 底部发帖栏保留作入口:点输入框进全屏编辑页 */
  $("dt-pub-stk").addEventListener("click", function(){
    if (pickStock){ pickStock = null; updatePubbar(); toast("已去掉股票卡"); return; }
    openPicker();
  });
  $("dt-pub-pic").addEventListener("click", function(){ var fi = $("dt-file"); if (fi) fi.click(); });
  $("dt-file").addEventListener("change", function(e){ onPickFiles(e.target); });
  $("dt-pub-go").addEventListener("click", publish);
  bindWxLimit($("dt-pub-in"), $("dt-pub-cnt"), POST_MAX, "帖子");
  $("dt-pub-in").addEventListener("keydown", function(e){ if (e.key === "Enter") publish(); });
  return p;
}
function openPage(){
  var p = ensurePage();
  var wasHidden = p.hidden;
  if (wasHidden) viewedSet = {}; /* 退出重进算新一次进入, 阅读可再+1 */
  p.hidden = false;
  syncTop();
  backPush(closePage);
  if (wasHidden) dtHistPush();
  if (!myToken()){
    var box = $("dt-feed");
    if (box) box.innerHTML = '<div class="dt-empty">登录后才能看动态和发帖</div>';
    return;
  }
  /* 2026-12-08 缓存优先③-1: 有旧帖先顶上(行情/图片也随旧帖先刷), 再后台拉新帖 */
  try{
    var __fc = JSON.parse(localStorage.getItem(DT_FEED_LS) || "null");
    if (__fc && Array.isArray(__fc.posts) && __fc.posts.length){
      posts = __fc.posts;
      renderFeed();
      fetchQuotes();
      loadImages();
    }
  }catch(e){}
  loadFeed(0);
  /* 进页消红点:有未读先拉「与我相关」列表(留住未读标记)再标已读 */
  checkUnread().then(function(n){
    if (n > 0) loadNotifs().then(markRead);
  });
}
function closePage(){
  flushViews();
  closeDrafts();
  if (editorOpen()) closeEditor();
  closePostDetail();
  closeNotifs();
  var p = $("hy-dt-page");
  if (p) p.hidden = true;
  backRemove(closePage);
  syncTop();
  /* 网页版:页内按钮关页时消费掉开页pushState那条历史,免得下次浏览器后退空转一次 */
  if (dtHistOn && !dtFromPop){ dtHistOn = false; dtHistSuppress = true; try{ history.back(); }catch(e){ dtHistSuppress = false; } }
}

/* ---------- 顶栏💬入口（蓝圈高亮同其他图标） ---------- */
function injectTopBtn(){
  if ($("btn-dongtai")) return true;
  var icons = document.querySelector(".topicons");
  var quiz = $("btn-quiz");
  if (!icons || !quiz) return false;
  var b = document.createElement("button");
  b.className = "topiconbtn";
  b.id = "btn-dongtai";
  b.setAttribute("aria-label", "联盟动态");
  b.textContent = "💬";
  var dot = document.createElement("span");
  dot.className = "reddot"; dot.id = "dt-dot"; dot.hidden = true;
  b.appendChild(dot);
  icons.insertBefore(b, quiz);
  b.addEventListener("click", openPage);
  syncTop();
  checkUnread();
  return true;
}
function init(){
  injectCSS();
  if (!injectTopBtn()){
    var n = 0;
    var tm = setInterval(function(){ if (injectTopBtn() || ++n > 40) clearInterval(tm); }, 250);
  }
  /* 红点低频轻查:每60秒查一次未读数(后台不查,省流量) */
  setInterval(function(){ if (myToken() && !document.hidden) checkUnread(); }, 60000);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

/* 改头像后即时同步(2026-12-06):动态页开着就重渲帖子头像(数据在posts里,现算口径) */
window.__dtRefreshAvatars = function(){
  try{
    var pg = $("hy-dt-page");
    if (pg && !pg.hidden && displayPosts().length) renderFeed();
  }catch(e){}
};
window.__dongtai = { open: openPage, close: closePage, load: function(){ return loadFeed(0); }, posts: function(){ return posts; },
  search: function(){ return { q: srchQ, total: srchTotal, n: srchPosts.length, loading: srchLoading, err: srchErr }; },
  shareCard: function(id){ var p = findPost(id); return p ? dtShareCardCanvas(p).then(function(cv){ return cv.toDataURL("image/png"); }) : Promise.resolve(null); }, sharePost: sharePost,
  openEditor: openEditor, editorOpen: editorOpen, drafts: loadDrafts, openDrafts: openDrafts,
  checkUnread: checkUnread, openNotifs: openNotifs, unread: function(){ return dtUnread; }, notifs: function(){ return dtNotifsCache; } };
})();
