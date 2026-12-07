/* 周期走势复刻 · App 正式版入口与弹窗（1.0.0.86 任务之三，2026-12-07）
 *
 * 只做这一样：入口卡片 + 全屏弹窗（iframe 载入周期图）。不改 index.html、不改顶栏、
 * 不碰版本号、不跑打包。脚本引入由上层统一加（与 social-v58.js 等模块同列引用即可）。
 *
 * 入口位置：登山图「过 1,000 亿记录」卡片（section#ds-cross，aria-label="过一千亿记录"）
 * 与「山脚仪表盘」标题（h2.ds-dash-head）之间，运行时插入，不改 index.html 静态结构。
 * 锚点核对：#ds-cross 是 index.html 第 1406 行的静态 section，其内容由 App 拉数后填；
 * 本模块只认元素本身，不依赖其内容是否已填。
 *
 * iframe 地址：cycle-replica.html（与 index.html 同级；打包后为
 * file:///android_asset/cycle-replica.html，与 social-v58.js 等模块的引用口径一致。
 * 任务所写 assets/cycle-replica.html 是工作区路径，此处不用 assets/ 前缀，否则真机 404）。
 */
(function () {
  "use strict";

  var ENTRY_ID = "cycle-entry";
  var POPUP_ID = "cycle-popup";
  var FRAME_ID = "cycle-frame";
  var FRAME_SRC = "cycle-replica.html";

  /* ---------- 注入样式（只管本模块的入口卡片与弹窗，不动 App 现有样式） ---------- */
  function injectStyle() {
    if (document.getElementById("cycle-v1-style")) return;
    var st = document.createElement("style");
    st.id = "cycle-v1-style";
    st.textContent = [
      /* 入口卡片：复用 App 的 .ds-card 卡片样式，只补内部排版与点击态 */
      "#cycle-entry{cursor:pointer;text-align:left;width:100%;font:inherit;color:inherit}",
      "#cycle-entry .cy-entry-row{display:flex;align-items:center;gap:10px}",
      "#cycle-entry .cy-entry-main{flex:1;min-width:0}",
      "#cycle-entry .cy-entry-sub{font-size:12px;color:var(--ds-dim);margin-top:2px}",
      "#cycle-entry .cy-entry-chev{flex:none;font-size:22px;line-height:1;color:var(--ds-dim)}",
      "#cycle-entry:active{opacity:.75}",
      /* 全屏弹窗：与 App 新闻详情弹窗（.news-popup，z-index:70）同形，层级略高一级 */
      ".cy-popup{position:fixed;inset:0;z-index:90;display:none;background:var(--bg,#0f0f10);flex-direction:column}",
      ".cy-popup.open{display:flex}",
      ".cy-pop-head{display:flex;align-items:center;gap:6px;padding:6px 12px 6px;border-bottom:1px solid var(--line);flex:0 0 auto}" /* 2026-12-07 Q2:头省6px,iframe多6px */,
      ".cy-pop-head .cy-pop-title{flex:1;min-width:0;text-align:center;font-size:16px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".cy-close{width:40px;height:40px;min-height:40px;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;color:var(--ink);border-radius:10px;background:none;border:none;cursor:pointer;flex:none}",
      ".cy-pop-body{flex:1 1 auto;min-height:0;overflow:hidden;background:#000}",
      ".cy-pop-body iframe{display:block;width:100%;height:100%;border:0;background:#000}"
    ].join("\n");
    document.head.appendChild(st);
  }

  /* ---------- 入口卡片 ---------- */
  function buildEntry() {
    var el = document.createElement("section");
    el.className = "ds-card";
    el.id = ENTRY_ID;
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", "周期走势复刻，点开弹窗看大图");
    el.innerHTML =
      '<div class="cy-entry-row">' +
        '<div class="cy-entry-main">' +
          '<h2>周期走势复刻</h2>' +
          '<div class="cy-entry-sub">CRCL 对 COIN 的周期复刻图，点开弹窗看大图（可平移、缩放）</div>' +
        '</div>' +
        '<span class="cy-entry-chev" aria-hidden="true">›</span>' +
      '</div>';
    el.addEventListener("click", openPopup);
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPopup(); }
    });
    return el;
  }

  /* 插入到 #ds-cross（过 1,000 亿记录卡片）与 h2.ds-dash-head（山脚仪表盘）之间。
   * 两锚点都是 index.html 的静态元素：ds-cross 在第 1406 行，ds-dash-head 在第 1407 行，
   * 插入点取 dashHead 之前；若 dashHead 缺失则退到 ds-cross 之后；任一锚点缺失都不猜别处。 */
  function tryInsert() {
    if (document.getElementById(ENTRY_ID)) return true;
    var cross = document.getElementById("ds-cross");
    var dashHead = document.querySelector("#page-crcl .ds-dash-head");
    if (!cross || !dashHead || !dashHead.parentNode) return false;
    if (cross.parentNode !== dashHead.parentNode) return false;
    /* 再核一道顺序：ds-cross 必须在 ds-dash-head 之前，否则不插（防结构被改后错位） */
    if (!(cross.compareDocumentPosition(dashHead) & Node.DOCUMENT_POSITION_FOLLOWING)) return false;
    dashHead.parentNode.insertBefore(buildEntry(), dashHead);
    return true;
  }

  /* ---------- 全屏弹窗 ---------- */
  var popupEl = null, frameEl = null, frameLoaded = false, prevOverflow = "", lastFocus = null;

  function buildPopup() {
    var root = document.createElement("div");
    root.className = "cy-popup";
    root.id = POPUP_ID;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "周期走势复刻");
    root.innerHTML =
      '<div class="cy-pop-head" id="cycle-pop-head">' +
        '<button type="button" class="news-detail-back" id="cycle-back" aria-label="返回">‹</button>' +
        '<b class="cy-pop-title">周期走势复刻</b>' +
        '<button type="button" class="cy-close" id="cycle-close" aria-label="关闭">✕</button>' +
      '</div>' +
      '<div class="cy-pop-body"><iframe id="' + FRAME_ID + '" title="CRCL COIN BTC 周期走势复刻图"></iframe></div>';
    document.body.appendChild(root);
    popupEl = root;
    frameEl = root.querySelector("#" + FRAME_ID);
    root.querySelector("#cycle-back").addEventListener("click", closePopup);
    root.querySelector("#cycle-close").addEventListener("click", closePopup);
    /* 点空白关：点弹窗头部标题/空白处（非按钮）关闭；点遮罩根节点本身也关闭 */
    root.querySelector("#cycle-pop-head").addEventListener("click", function (e) {
      if (e.target.id === "cycle-pop-head" || e.target.classList.contains("cy-pop-title")) closePopup();
    });
    root.addEventListener("click", function (e) { if (e.target === root) closePopup(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && popupEl && popupEl.classList.contains("open")) closePopup();
    });
  }

  /* Esc 关闭：焦点落在 iframe 内时按键事件只到 iframe 的 document，
   * 同源（App 内 file:///android_asset/、测试时同域 http）可直接向其挂监听；
   * 父文档监听保留，覆盖焦点在外层时的 Esc。 */
  var frameEscBound = false;
  function bindFrameEsc() {
    if (frameEscBound || !frameEl) return;
    try {
      var doc = frameEl.contentDocument;
      if (!doc) return;
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePopup();
      });
      frameEscBound = true;
    } catch (e) { /* 跨源时取不到 contentDocument，Esc 只在外层生效 */ }
  }

  function openPopup() {
    if (!popupEl) buildPopup();
    if (!frameLoaded) {
      frameEl.src = FRAME_SRC; frameLoaded = true;
      frameEl.addEventListener("load", bindFrameEsc);
    } else bindFrameEsc();
    lastFocus = document.activeElement;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    popupEl.classList.add("open");
    var back = popupEl.querySelector("#cycle-back");
    if (back) back.focus();
  }

  function closePopup() {
    if (!popupEl) return;
    popupEl.classList.remove("open");
    document.body.style.overflow = prevOverflow;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function init() {
    injectStyle();
    if (!tryInsert()) {
      /* 静态锚点在解析末尾的脚本执行时本应已在；留一次延后重试，仍失败就只记日志、不猜位置硬插 */
      setTimeout(function () {
        if (!tryInsert() && window.console) console.warn("[cycle-v1] 入口锚点未找到，未插入（需 #ds-cross 与 .ds-dash-head 同父级且顺序正确）");
      }, 800);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__cycleReplica = {
    open: openPopup, close: closePopup,
    isOpen: function () { return !!(popupEl && popupEl.classList.contains("open")); }
  };
})();
