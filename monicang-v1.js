/* 红鹰联盟 模拟仓正式版(2026-12-06,照样板12定版):双仓A股100万/美股10万,实时买卖服务端成交,
   A股费万3/万0.2/千1,美股暂不计费;好友战绩/关注/调仓通知(照新闻提醒管线)。数据:/api/sim/* */
(function(){
"use strict";
if (window.__HY_MONICANG__) return; window.__HY_MONICANG__ = true;
var MC_CSS = ".mc-page{position:fixed;inset:0;background:var(--bg);color:var(--ink);overflow-y:auto;-webkit-overflow-scrolling:touch}\n.mc-page[hidden]{display:none!important}\n#mc-mine-page{z-index:9150}\n#mc-friend-page{z-index:9300}\n.mc-wrap{max-width:480px;margin:0 auto;padding:10px 12px 34px}\n.mc-head{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:10px 0;background:var(--bg)}\n.mc-back{flex:none;width:44px;height:44px;margin-left:-8px;display:flex;align-items:center;justify-content:center;color:var(--ink);font-size:26px;line-height:1;background:none;border:none;cursor:pointer}\n.mc-title{font-size:19px;font-weight:800}\n.mc-sub{font-size:12px;color:var(--muted)}\n.mc-card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:12px}\n.mc-big{font-size:30px;font-weight:900;letter-spacing:.3px}\n.mc-lbl{font-size:12.5px;color:var(--muted);margin-bottom:4px}\n.mc-row{display:flex;gap:10px}.mc-row>div{flex:1}\n.mc-up{color:var(--up-t,#e5322d)} .mc-dn{color:var(--down-t,#0a9e63)}\n.mc-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.mc-cell{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px}\n.mc-cell .v{font-size:19px;font-weight:800;margin-top:2px}\n.mc-sec{font-size:15px;font-weight:800;margin:14px 2px 8px}\n.mc-mkt{display:flex;justify-content:space-between;padding:9px 2px;border-bottom:1px solid var(--line);font-size:14px}\n.mc-mkt:last-child{border-bottom:0}\n.mc-page canvas{width:100%;height:150px;display:block}\n.mc-hold{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid var(--line)}\n.mc-hold:last-child{border-bottom:0}\n.mc-hold .nm{font-weight:700;font-size:14.5px}\n.mc-hold .cd{font-size:12px;color:var(--muted)}\n.mc-hold .rt{margin-left:auto;text-align:right;font-size:13px}\n.mc-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:700}\n.mc-pill.up{background:var(--up-bg,rgba(229,50,45,.14))} .mc-pill.dn{background:var(--down-bg,rgba(10,158,99,.14))}\n.mc-rec{display:flex;gap:8px;padding:9px 2px;border-bottom:1px solid var(--line);font-size:13.5px;align-items:center}\n.mc-rec:last-child{border-bottom:0}\n.mc-tag{font-size:11.5px;padding:2px 7px;border-radius:6px;background:var(--chip)}\n.mc-form label{display:block;font-size:13px;color:var(--muted);margin:10px 0 4px}\n.mc-form select,.mc-form input{width:100%;padding:10px;border:1.5px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--ink);font-size:15px;min-height:44px}\n.mc-go{width:100%;margin-top:14px;background:var(--accent-btn,#0e7fd6);color:#fff;border:0;border-radius:12px;padding:13px;font-size:16px;font-weight:800;min-height:48px;cursor:pointer}\n.mc-sw{display:flex;align-items:center;gap:10px}\n.mc-sw .vix-sw-wrap{margin-left:auto}\n.mc-av{width:44px;height:44px;border-radius:50%;background:#22345c;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;flex:none}\n.mc-fhead{display:flex;align-items:center;gap:10px}\n.mc-follow{margin-left:auto;flex:none;border:1.5px solid var(--accent-btn,#0e7fd6);color:var(--accent-btn,#0e7fd6);background:none;border-radius:999px;padding:8px 16px;font-size:14px;font-weight:800;min-height:40px;cursor:pointer}\n.mc-follow.on{background:var(--accent-btn,#0e7fd6);color:#fff}\n.mc-frline{display:block;margin-top:3px;font-size:12.5px;color:var(--ink);cursor:pointer}\n.mc-frline .mc-rate{font-weight:700}\n.mc-recent{display:inline-flex;align-items:center;gap:4px;margin-left:6px;font-size:11px;font-weight:700;color:#d92d20;background:rgba(217,45,32,.10);border:1px solid rgba(217,45,32,.35);border-radius:999px;padding:1px 7px;vertical-align:1px;white-space:nowrap;cursor:pointer}\n.mc-recent i{width:6px;height:6px;border-radius:50%;background:#ff3b30;display:inline-block}\n.mc-cardrow{display:flex;align-items:center;gap:8px;margin-top:10px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;width:100%;text-align:left;color:var(--ink);font:inherit}\n.mc-cardrow .t{font-size:13px;color:var(--muted)}\n.mc-cardrow .go{margin-left:auto;color:var(--accent,#0e7fd6);font-weight:800;font-size:13px;flex:none}\n.mc-entry{margin-left:auto;flex:none;border:1.5px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:7px 14px;font-size:13px;font-weight:700;min-height:40px;cursor:pointer}\n.mc-notif{position:fixed;left:8px;right:8px;top:8px;z-index:9900;background:var(--panel);border:1px solid var(--line);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.35);padding:12px 14px;display:flex;gap:10px;align-items:flex-start;cursor:pointer}\n.mc-notif[hidden]{display:none!important}\n.mc-notif .ic{width:36px;height:36px;border-radius:9px;background:#d92d20;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;flex:none}\n.mc-notif .tt{font-weight:800;font-size:14px}\n.mc-notif .bd{font-size:13px;color:var(--muted);margin-top:2px;line-height:1.45}\n.mc-notif .tm{margin-left:auto;font-size:11px;color:var(--muted);flex:none}\n.mc-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:999px;font-size:14px;display:none;z-index:9950}\n.mc-rate3{display:flex;gap:8px;margin-top:10px}\n.mc-rate3>div{flex:1;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:9px 8px;text-align:center}\n.mc-rate3 .rv{font-size:17px;font-weight:900;margin-top:2px}\n.mc-rate3 .ra{font-size:11.5px;color:var(--muted)}\n.mc-smalline{font-size:12px;color:var(--muted);margin-top:10px;line-height:1.7}\n.mc-th,.mc-tr{display:grid;grid-template-columns:minmax(74px,1.25fr) .8fr .9fr minmax(84px,1.65fr) .62fr;gap:6px;align-items:center;font-size:12.5px;padding:8px 2px;border-bottom:1px solid var(--line);font-variant-numeric:tabular-nums}\n.mc-th{color:var(--muted);font-weight:700}\n.mc-tr:last-child{border-bottom:0}\n.mc-th span,.mc-tr span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mc-tr .wl-mkt,.mc-h3t .wl-mkt,.mc-rec .wl-mkt,.mc-feedtx .wl-mkt,.mc-feedstock .wl-mkt{display:inline-block;min-width:15px;text-align:center;vertical-align:1px}\n.mc-th span.r,.mc-tr span.r{text-align:right}\n.mc-tabs{display:flex;gap:6px;margin:4px 0 8px;flex-wrap:wrap}\n.mc-tab{border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:999px;padding:6px 13px;font-size:13px;font-weight:700;min-height:36px;cursor:pointer}\n.mc-tab.on{background:var(--accent-btn,#0e7fd6);color:#fff;border-color:transparent}\n.mc-legend{display:flex;gap:14px;font-size:12px;color:var(--muted);margin-top:6px;flex-wrap:wrap}\n.mc-legend i{display:inline-block;width:14px;height:3px;border-radius:2px;vertical-align:middle;margin-right:4px}\n.mc-legend .lg-mine{color:#e5322d}.mc-legend .lg-mine i{background:#e5322d}\n.mc-legend .lg-bench{color:#7a6fb5}.mc-legend .lg-bench i{background:#7a6fb5}\nhtml[data-theme='light'] .mc-legend .lg-bench{color:#7c3aed}\nhtml[data-theme='light'] .mc-legend .lg-bench i{background:#7c3aed}\n.mc-beat{font-size:13px;font-weight:800;margin-top:6px}\n.mc-benchrow{display:flex;gap:6px;align-items:flex-start;margin-top:8px}\n.mc-benchlbl{font-size:12px;color:var(--muted);font-weight:700;padding-top:8px;flex:none}\n.mc-benchs{display:flex;flex-wrap:wrap;gap:6px;flex:1;min-width:0}\n.mc-bench{border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:999px;padding:6px 11px;font-size:12.5px;font-weight:700;min-height:36px;cursor:pointer}\n.mc-bench.on{background:var(--accent-btn,#0e7fd6);color:#fff;border-color:transparent}\n.mc-score{display:flex;align-items:center;gap:12px}\n.mc-score .num{font-size:38px;font-weight:900;line-height:1}\n.mc-radar-wrap{display:flex;justify-content:center}\n.mc-page canvas.mc-radar{width:230px;height:210px}\n.mc-page canvas.mc-pie{width:150px;height:150px;flex:none}\n.mc-pierow{display:flex;gap:12px;align-items:center}\n.mc-pielist{flex:1;font-size:12.5px;line-height:1.9;min-width:0}\n.mc-pielist i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px}\n.mc-months{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}\n.mc-month{border-radius:10px;padding:8px 4px;text-align:center;font-size:12px;border:1px solid var(--line)}\n.mc-month .mv{font-weight:800;font-size:13.5px;margin-top:2px}\n.mc-note{font-size:11.5px;color:var(--muted);line-height:1.6;margin-top:8px}\n.mc-sellbtn{flex:none;border:1.5px solid var(--down-t,#0a9e63);color:var(--down-t,#0a9e63);background:none;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:800;min-height:36px;cursor:pointer}\n.mc-tbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 4px}\n.mc-buy,.mc-sell{flex:1;min-height:48px;border:0;border-radius:12px;color:#fff;font-size:17px;font-weight:900;cursor:pointer}\n.mc-buy{background:#e5322d}.mc-sell{background:#0a9e63}\n.mc-buy:disabled,.mc-sell:disabled{background:#9aa3ad;cursor:not-allowed}\n.mc-tbar-info{flex-basis:100%;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--muted)}\n.mc-mktdemo{border:1.5px solid var(--line);background:var(--panel2);color:var(--muted);border-radius:999px;padding:4px 10px;font-size:11.5px;cursor:pointer;min-height:32px}\n#mc-order{position:fixed;inset:0;z-index:9600}\n#mc-order[hidden]{display:none!important}\n.mc-od-scrim{position:absolute;inset:0;background:rgba(4,8,16,.55)}\n.mc-od-box{position:absolute;left:0;right:0;bottom:0;background:var(--panel);color:var(--ink);border-radius:18px 18px 0 0;padding:16px 16px 22px;max-width:480px;margin:0 auto;box-shadow:0 -8px 40px rgba(0,0,0,.4)}\n.mc-od-head{display:flex;align-items:center;justify-content:space-between;font-size:17px;font-weight:900}\n.mc-od-x{width:40px;height:40px;border:0;background:none;color:var(--muted);font-size:20px;cursor:pointer}\n.mc-od-name{font-size:14px;color:var(--muted);margin:2px 0 8px}\n.mc-od-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;font-size:14px;border-bottom:1px solid var(--line)}\n.mc-od-row b{font-size:16px}\n.mc-od-box label{display:block;font-size:13px;color:var(--muted);margin:12px 0 4px}\n.mc-od-box input{width:100%;padding:10px;border:1.5px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--ink);font-size:16px;min-height:46px;box-sizing:border-box}\n.mc-od-quick{display:flex;gap:8px;margin-top:10px}\n.mc-od-quick button{flex:1;border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:999px;padding:8px 0;font-size:13.5px;font-weight:700;min-height:40px;cursor:pointer}\n.mc-od-err{color:#d92d20;font-size:13px;min-height:18px;margin-top:8px}\n.mc-od-go{width:100%;margin-top:8px;border:0;border-radius:12px;padding:13px;font-size:16px;font-weight:900;color:#fff;min-height:50px;cursor:pointer}\n.mc-od-go.buy{background:#e5322d}.mc-od-go.sell{background:#0a9e63}\n.mc-od-go:disabled{background:#9aa3ad;cursor:not-allowed}\n.mc-od-note{font-size:11.5px;color:var(--muted);line-height:1.6;margin-top:8px}\n.mc-bbar{flex:0 0 auto;display:flex;gap:8px;align-items:center;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:var(--panel);border-top:1px solid var(--line)}\n.mc-bbar .mc-buy,.mc-bbar .mc-sell{flex:1;min-height:46px}\n.mc-bbar-st{flex:none;font-size:10.5px;color:var(--muted);width:70px;text-align:center;line-height:1.35}\n.mc-notifybtn{background:var(--accent-btn,#0e7fd6);color:#fff;border:0;border-radius:999px;padding:11px 26px;font-size:15px;font-weight:800;min-height:44px;cursor:pointer}\n.mc-notifybtn.on{background:var(--panel2);color:var(--accent-btn,#0e7fd6);border:1.5px solid var(--accent-btn,#0e7fd6)}\n.mc-stylegrid{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:4px;align-items:stretch;margin-top:6px}\n.mc-stylecell{background:var(--panel2);border:1px solid var(--line);border-radius:8px;text-align:center;padding:10px 0;font-size:13px;color:var(--muted)}\n.mc-stylecell.hot{background:var(--accent-btn,#0e7fd6);color:#fff;font-weight:800;border-color:transparent}\n.mc-stylerow{display:flex;align-items:center;font-size:12px;color:var(--muted);padding:0 2px}\n.mc-stylecols{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:4px;font-size:12px;color:var(--muted);text-align:center;margin-top:4px}\n.mc-feedcard{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:12px}\n.mc-feedtx{font-size:14px;line-height:1.6;margin:8px 0}\n.mc-feedstock{background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.7}\n.mc-feedacts{display:flex;gap:18px;margin-top:6px}\n.mc-feedacts button{background:none;border:0;color:var(--muted);font-size:13px;cursor:pointer;min-height:36px;padding:4px 2px}\n/* ===== \u6837\u677f6 \u4e13\u4e1a\u6392\u7248\u91cd\u6574(\u8986\u76d6\u5c42) ===== */\n.mc-page{font-variant-numeric:tabular-nums}\n.mc-wrap{padding:12px 12px 40px}\n.mc-title{font-size:20px}\n.mc-sub{font-size:12px;margin-top:1px}\n.mc-sec{font-size:16px;font-weight:800;margin:20px 2px 10px;letter-spacing:.2px}\n.mc-card{padding:16px;margin-bottom:12px}\n.mc-lbl{font-size:12px;margin-bottom:2px}\n.mc-rate3{margin-top:0;gap:8px}\n.mc-rate3>div{padding:12px 6px 10px}\n.mc-rate3 .rv{font-size:17px}\n.mc-rate3 .mc-hero .rv{font-size:25px;line-height:1.15}\n.mc-smalline{font-size:12px;line-height:1.6;margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}\n.mc-grid{gap:8px}\n.mc-cell{padding:12px}\n.mc-cell .v{font-size:20px}\n.mc-mkt{padding:10px 2px}\n.mc-th,.mc-tr{display:grid;grid-template-columns:1.55fr .85fr .75fr 1.05fr .75fr;gap:8px;align-items:center;padding:10px 0}\n.mc-th{font-size:12px;padding:8px 0}\n.mc-tr{font-size:12px}\n.mc-th span,.mc-tr span{flex:none;min-width:0}\n.mc-t6{grid-template-columns:1.4fr .8fr .7fr 1fr .7fr auto}\n.mc-nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mc-code{display:block;color:var(--muted);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}\n.mc-tabs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}\n.mc-tabs::-webkit-scrollbar{display:none}\n.mc-tab{flex:none;min-height:44px;padding:8px 16px}\n.mc-sellbtn{min-height:44px;padding:8px 14px}\n.mc-follow{min-height:44px}\n.mc-entry{min-height:44px}\n.mc-feedacts button{min-height:44px}\n.mc-morebtn{width:100%;min-height:48px;background:var(--panel);border:1px solid var(--line);border-radius:14px;color:var(--ink);font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;margin:4px 0 12px}\n.mc-morearr{display:inline-block;transition:.15s;font-size:17px;line-height:1}\n.mc-morebtn.on .mc-morearr{transform:rotate(90deg)}\n.mc-morebody[hidden]{display:none!important}\n.mc-note{font-size:11px;line-height:1.55;margin-top:8px}\n.mc-score .num{font-size:40px}\n.mc-page canvas.mc-radar{max-width:100%}\n.mc-month{padding:10px 4px}\n.mc-pierow{gap:16px}\n.mc-pielist{line-height:2}\n.mc-rate3>div{display:flex;flex-direction:column}\n.mc-rate3 .mc-lbl{flex:1;display:flex;align-items:flex-end;justify-content:center}\n.mc-t6{grid-template-columns:1.75fr .75fr .65fr 1fr .65fr auto}\n.mc-code{font-size:10.5px}\n.mc-tab{padding:8px 12px;font-size:12.5px}\n.mc-radar-wrap{margin-left:4px}\n.mc-page canvas.mc-radar{width:220px}\n.mc-t6{gap:6px;grid-template-columns:2fr .68fr .58fr .92fr .58fr auto}\n.mc-code{font-size:10px}\n.mc-sellbtn{padding:8px 10px;font-size:12px}\n.mc-beat{font-size:13.5px}\n/* ===== \u6837\u677f7 \u6570\u5b57\u9519\u4f4d\u4fee\u590d(\u8986\u76d6\u5c42) ===== */\n.mc-hold2{padding:12px 0;border-bottom:1px solid var(--line)}\n.mc-hold2:last-child{border-bottom:0}\n.mc-hold2-top{display:flex;align-items:center;gap:10px}\n.mc-hold2-top .mc-nm{flex:1;min-width:0}\n.mc-hold2-grid{display:grid;grid-template-columns:1fr 1fr 1.35fr 1fr;gap:10px;margin-top:10px;align-items:start}\n.mc-hc{min-width:0;text-align:right;font-variant-numeric:tabular-nums}\n.mc-hl{display:block;font-size:11px;color:var(--muted);line-height:1.3;margin-bottom:3px;white-space:nowrap}\n.mc-hv{display:block;font-size:14px;font-weight:700;line-height:1.25;white-space:nowrap}\n.mc-hv b{font-weight:800}\n.mc-hpct{display:block;font-size:11px;font-weight:700;line-height:1.3;margin-top:1px;white-space:nowrap}\n.mc-sellbtn2{flex:none;margin-left:auto;min-height:44px;padding:8px 16px;border-radius:999px;font-size:13px;white-space:nowrap}\n.mc-th,.mc-tr{grid-template-columns:minmax(70px,1.25fr) .75fr .85fr minmax(74px,1.4fr) 40px;gap:4px}\n.mc-th span,.mc-tr span{font-variant-numeric:tabular-nums}\n.mc-rate3 .rv{height:32px;display:flex;align-items:flex-end;justify-content:center;line-height:1.15}\n.mc-mkt{display:grid;grid-template-columns:52px 1fr auto;gap:10px;align-items:center}\n.mc-mkt span:nth-child(2){text-align:right}\n.mc-mkt span:last-child{text-align:right;font-variant-numeric:tabular-nums;min-width:64px}\n/* ===== \u6837\u677f8:\u8d44\u4ea7\u5361+\u56db\u5217\u4e24\u884c\u6301\u4ed3 ===== */\n.mc-assetcard{background:linear-gradient(135deg,#2b5fc7,#1c469e);color:#fff;border-radius:16px;padding:16px;margin-bottom:12px}\n.mc-ac-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}\n.mc-ac-lbl{font-size:12px;opacity:.85;white-space:nowrap}\n.mc-ac-big{font-size:26px;font-weight:900;line-height:1.2;margin-top:4px;font-variant-numeric:tabular-nums;white-space:nowrap}\n.mc-ac-right{text-align:right;flex:none}\n.mc-ac-right .v{font-size:17px;font-weight:800;margin-top:4px;font-variant-numeric:tabular-nums;white-space:nowrap}\n.mc-ac-row3{display:grid;grid-template-columns:1.2fr 1.1fr .8fr;gap:10px;margin-top:14px}\n.mc-ac-row3 .v{font-size:15px;font-weight:800;margin-top:3px;white-space:nowrap;font-variant-numeric:tabular-nums}\n.mc-ac-row3>div:nth-child(2){text-align:center}\n.mc-ac-row3>div:last-child{text-align:right}\n.mc-ac-note{font-size:11px;opacity:.85;margin-top:10px;line-height:1.5}\n.mc-hold3-head,.mc-hold3-row{display:grid;grid-template-columns:1.25fr .95fr .95fr 1.15fr;gap:10px;align-items:start}\n.mc-hold3-head{font-size:12px;color:var(--muted);padding:8px 0;border-bottom:1px solid var(--line)}\n.mc-hold3-head span{text-align:right;white-space:nowrap}\n.mc-hold3-head span:first-child{text-align:left}\n.mc-hold3{padding:12px 0;border-bottom:1px solid var(--line)}\n.mc-hold3:last-child{border-bottom:0}\n.mc-h3c{text-align:right;min-width:0;font-variant-numeric:tabular-nums}\n.mc-h3name{text-align:left}\n.mc-h3t{display:block;font-size:14.5px;font-weight:700;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mc-h3b{display:block;font-size:12px;color:var(--muted);line-height:1.3;margin-top:2px;white-space:nowrap}\n.mc-h3c.mc-up .mc-h3b{color:var(--up-t,#e5322d)}\n.mc-h3c.mc-dn .mc-h3b{color:var(--down-t,#0a9e63)}\n.mc-hold3-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}\n.mc-hold3-acts button{min-height:44px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}\n.mc-hold3-acts [data-mcsell]{color:var(--down-t,#0a9e63)}\n.mc-hold3-acts [data-mcbuy]{color:var(--up-t,#e5322d)}\n/* ===== \u6837\u677f9:\u8c03\u4ed3\u6807\u8bb0\u540c\u884c+\u4ea4\u6613\u8be6\u60c5+\u53cc\u4ed3\u5207\u6362 ===== */\n.hy58-friend .hy58-fsub{display:flex!important;align-items:center;gap:6px;min-height:20px;flex-wrap:wrap}\n.mc-recent{margin-left:0}\n#mc-trade-page{z-index:9450}\n.mc-td-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:6px 2px 12px}\n.mc-td-name{font-size:19px;font-weight:900}\n.mc-td-code{font-size:13px;color:var(--muted);margin-top:3px}\n.mc-td-side{font-size:16px;font-weight:900;flex:none;padding-top:2px}\n.mc-td-row{display:flex;justify-content:space-between;align-items:center;padding:13px 2px;border-bottom:1px solid var(--line);font-size:14.5px}\n.mc-td-row span{color:var(--muted)}\n.mc-td-row b{font-variant-numeric:tabular-nums}\n.mc-td-nav{position:sticky;bottom:0;display:grid;grid-template-columns:1fr 1fr;background:var(--panel);border-top:1px solid var(--line);margin:18px -12px -40px}\n.mc-td-nav button{min-height:52px;background:none;border:0;color:var(--ink);font-size:15px;font-weight:700;cursor:pointer}\n.mc-td-nav button:disabled{color:var(--muted);opacity:.45;cursor:not-allowed}\n.mc-tr[data-mctidx],.mc-rec[data-mctidx],.mc-feedstock[data-mctidx]{cursor:pointer}\n#mc-trade-body .mc-note{padding-bottom:16px}\n/* ===== \u6837\u677f10:\u6301\u4ed3\u56db\u94ae\u6536\u8d77\u5c55\u5f00+\u8bc4\u5ba1\u56db\u4fee ===== */\n.mc-hold3-acts[hidden]{display:none!important}\n.mc-hold3-tog .mc-hold3-row{cursor:pointer;min-height:44px}\n.mc-holdarr{display:inline-block;margin-left:5px;color:var(--muted);font-size:13px;font-weight:800;transition:.15s;vertical-align:1px}\n.mc-hold3.open .mc-holdarr{transform:rotate(90deg)}\n.mc-hold3-tog .mc-hold3-acts{margin-top:10px}\n#mc-trade-page .mc-wrap{padding-bottom:84px}\n#mc-trade-body{padding-bottom:8px}\n/* ===== \u6837\u677f11:\u522b\u4eba\u7248\u53ea\u8bfb+\u5934\u50cf\u7edf\u4e00+\u4e5d\u683c\u91cd\u505a+\u6708\u6807\u7b7e\u5355\u884c ===== */\n.mc-hold3-ro .mc-hold3-row{cursor:default}\n.mc-rate3 .mc-lbl{white-space:nowrap;font-size:11.5px}\n.mc-stylecell.zero{opacity:.45}\n.mc-styleone{font-size:14px;font-weight:700;padding:8px 2px 2px}\n.mc-av img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}\n.mc-td-nav{margin:16px -12px -84px;padding-bottom:env(safe-area-inset-bottom)}\n.mc-td-row{padding:11px 2px}\n.mc-td-head{padding:2px 2px 8px}\n.mc-nav{touch-action:none;cursor:crosshair}.mc-navread{display:none;font-size:12.5px;font-weight:700;margin-top:6px;color:var(--ink)}.mc-navread.on{display:block}.mc-legend b{font-weight:800}.mc-pierow{overflow:hidden}.mc-pielist{overflow:hidden}.mc-pielist>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mc-feedmore{width:100%;min-height:44px;background:var(--panel);border:1px solid var(--line);border-radius:12px;color:var(--ink);font-size:14px;font-weight:800;cursor:pointer;margin-bottom:12px}.mc-feeddel{margin-left:auto;flex:none;border:1.5px solid var(--line);background:none;color:var(--muted);border-radius:999px;padding:5px 12px;font-size:12px;font-weight:700;min-height:36px;cursor:pointer}#mc-cfm{position:fixed;inset:0;z-index:9850;display:flex;align-items:center;justify-content:center}#mc-cfm[hidden]{display:none!important}.mc-cfm-scrim{position:absolute;inset:0;background:rgba(4,8,16,.55)}.mc-cfm-box{position:relative;background:var(--panel);color:var(--ink);border-radius:16px;padding:18px 16px 14px;width:min(320px,86vw);box-shadow:0 10px 40px rgba(0,0,0,.4)}.mc-cfm-tx{font-size:15px;font-weight:700;line-height:1.6;text-align:center}.mc-cfm-row{display:flex;gap:10px;margin-top:16px}.mc-cfm-row button{flex:1;min-height:46px;border-radius:12px;font-size:15px;font-weight:800;cursor:pointer}.mc-cfm-no{border:1.5px solid var(--line);background:var(--panel2);color:var(--ink)}.mc-cfm-yes{border:0;background:#d92d20;color:#fff}\n/* ===== fix80f 排版:按钮组等宽网格(对比指数3×2/时间tab/A美切换/选股分布) ===== */\n.mc-benchrow{display:block;margin-top:10px}.mc-benchlbl{display:block;padding-top:0;margin-bottom:6px}.mc-benchs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.mc-bench{width:100%;padding:8px 2px;white-space:nowrap;text-align:center;min-height:44px}\n.mc-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;overflow:visible}.mc-tab{width:100%;padding:8px 2px;white-space:nowrap;text-align:center}\n/* ===== 隐藏金额(82) ===== */\n.mc-eye{background:none;border:0;color:inherit;font-size:16px;cursor:pointer;padding:2px 4px;vertical-align:-2px;line-height:1}\n/* ===== 分享战绩(82) ===== */\n.mc-sharebtn{width:100%;margin-top:12px;background:var(--accent-btn,#0e7fd6);color:#fff;border:0;border-radius:12px;padding:12px;font-size:15px;font-weight:800;min-height:48px;cursor:pointer}\n#mc-share{position:fixed;inset:0;z-index:9700}\n#mc-share[hidden]{display:none!important}\n.mc-sh-scrim{position:absolute;inset:0;background:rgba(4,8,16,.6)}\n.mc-sh-box{position:absolute;left:0;right:0;bottom:0;background:var(--panel);color:var(--ink);border-radius:18px 18px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom));max-width:480px;margin:0 auto;max-height:92vh;overflow-y:auto;box-shadow:0 -8px 40px rgba(0,0,0,.4)}\n.mc-sh-head{display:flex;align-items:center;justify-content:space-between;font-size:17px;font-weight:900;margin-bottom:10px}\n.mc-sh-seg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}\n.mc-sh-seg button{border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:12px;padding:11px 4px;font-size:14px;font-weight:800;min-height:46px;cursor:pointer}\n.mc-sh-seg button.on{background:var(--accent-btn,#0e7fd6);color:#fff;border-color:transparent}\n.mc-sh-acts{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}\n.mc-sh-acts button{border:0;border-radius:12px;padding:13px 2px;font-size:14px;font-weight:900;min-height:50px;cursor:pointer;white-space:nowrap}\n.mc-sh-dt{background:#e5322d;color:#fff}\n.mc-sh-img{background:#d99a26;color:#fff}\n.mc-sh-sys{background:var(--accent-btn,#0e7fd6);color:#fff}\n.mc-sh-note{font-size:11.5px;color:var(--muted);line-height:1.6;margin-top:10px;text-align:center}\n.mc-scard{background:linear-gradient(160deg,#16233d,#101a2e);border:1px solid #26365a;border-radius:18px;padding:16px;color:#eef2f8}\n.mc-sc-head{display:flex;align-items:center;gap:8px}\n.mc-sc-logo{width:44px;height:34px;object-fit:contain}\n.mc-sc-name{font-size:17px;font-weight:900;letter-spacing:1px}\n.mc-sc-tag{margin-left:auto;font-size:11px;color:#ffb3ad;border:1px solid rgba(229,50,45,.5);border-radius:999px;padding:3px 9px;white-space:nowrap}\n.mc-sc-who{display:flex;align-items:center;gap:10px;margin-top:14px}\n.mc-sc-uname{font-weight:800;font-size:15px}\n.mc-sc-usub{font-size:12px;color:#9fb0c9;margin-top:2px}\n.mc-sc-hero{text-align:center;margin:16px 0 8px}\n.mc-sc-lbl{font-size:12px;color:#9fb0c9}\n.mc-sc-big{font-size:40px;font-weight:900;line-height:1.15}\n.mc-sc-up{color:#ff5a52}.mc-sc-dn{color:#2ecc8f}\n.mc-sc-sub{font-size:13px;color:#c7d2e4;margin-top:4px}\n.mc-sc-curve{width:100%;height:90px;display:block;margin-top:10px}\n.mc-sc-legend{display:flex;gap:12px;font-size:11.5px;color:#9fb0c9;margin-top:4px}\n.mc-sc-legend .r{color:#e5322d}\n.mc-sc-legend .b{color:#7a6fb5}\n.mc-sc-beat{margin-left:auto;color:#ffb3ad;font-weight:700;white-space:nowrap}\n.mc-sc-grid{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-top:14px;text-align:center}\n.mc-sc-grid>div{display:flex;flex-direction:column;align-items:center;justify-content:flex-start}\n.mc-sc-grid .mc-sc-lbl{white-space:nowrap}\n.mc-sc-val{font-size:16px;font-weight:800;margin-top:3px;white-space:nowrap}\n.mc-sc-hold{margin-top:14px;background:#0d1628;border:1px solid #22345c;border-radius:10px;padding:9px 11px;font-size:13px;line-height:1.5}\n.mc-sc-cta{margin-top:12px;text-align:center;background:#0e7fd6;color:#fff;border-radius:999px;padding:10px;font-weight:800;font-size:14px}\n.mc-sc-foot{margin-top:14px;padding-top:10px;border-top:1px solid #22345c;font-size:11px;color:#7d8dab;text-align:center}\n.mc-sc-miss{margin-top:10px;text-align:center;font-size:12.5px;color:#9fb0c9;padding:18px 0}\n.mc-shcard-btn{display:block;width:100%;margin-top:8px;text-align:center;background:#0e7fd6;color:#fff;border:0;border-radius:999px;padding:10px;font-weight:800;font-size:14px;min-height:44px;cursor:pointer}\n/* ===== 分享周期+日期刻度(86) ===== */\n.mc-sc-dates{position:relative;height:16px;margin-top:2px;font-size:10.5px;color:#7d8dab}\n.mc-sc-dates span{position:absolute;transform:translateX(-50%);white-space:nowrap}\n.mc-sc-dates span:first-child{transform:none}\n.mc-sc-dates span:last-child{transform:translateX(-100%)}\n.mc-sh-periods{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px 0 8px}\n.mc-sh-periods button{border:1.5px solid var(--line);background:var(--panel2);color:var(--ink);border-radius:10px;padding:9px 2px;font-size:13px;font-weight:800;min-height:42px;cursor:pointer;white-space:nowrap}\n.mc-sh-periods button.on{background:var(--accent-btn,#0e7fd6);color:#fff;border-color:transparent}\n.mc-tradeline{display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;text-align:left;color:var(--ink);font:inherit}\n.mc-tradeline .mc-recent{flex:none;white-space:nowrap}\n.mc-tradeline-hint{margin-left:auto;font-size:12px;color:var(--muted);flex:none}\n\n";
function injectCSS(){ if ($("mc-v1-css")) return; var st = document.createElement("style"); st.id = "mc-v1-css"; st.textContent = MC_CSS; document.head.appendChild(st); }
var API = "https://api.wenzi520777.dpdns.org";
var ONL_LS = "hongying-online-v1";
function lsGet(k, d){ try{ var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; }catch(e){ return d; } }
function myToken(){ var o = lsGet(ONL_LS, {}); return o.token || ""; }
function myAcct(){ var o = lsGet(ONL_LS, {}); if (o.acct != null) return String(o.acct); if (o.user && o.user.acct != null) return String(o.user.acct); return ""; }
function api(path, opt){
  opt = opt || {};
  var headers = { "Content-Type": "application/json" };
  var tk = myToken(); if (tk) headers["Authorization"] = "Bearer " + tk;
  var ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
  var timer = ctl ? setTimeout(function(){ ctl.abort(); }, 30000) : null;
  return fetch(API + path, { method: opt.method || "GET", headers: headers, body: opt.body ? JSON.stringify(opt.body) : undefined, signal: ctl ? ctl.signal : undefined })
    .then(function(r){ if (timer) clearTimeout(timer); return r.json(); })
    .catch(function(){ if (timer) clearTimeout(timer); return { ok: false, error: "网络不通，请检查网络后再试" }; });
}
function W(){ return window.__wl || null; }
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
var MC_HIDEAMT = false; try{ MC_HIDEAMT = localStorage.getItem("hongying-mc-hideamt") === "1"; }catch(e){} /* 隐藏金额开关(82): 本地记住 */
var MC_MASK = false; /* 渲染期遮罩: 仅自己版渲染时开, 别人版恒关 */
function fmt(n){ if (MC_MASK) return "****"; return (n < 0 ? "-" : "") + Math.abs(Math.round(n)).toLocaleString("en-US"); }
function fmtWan(v){ if (MC_MASK) return "****"; return Math.abs(v) >= 10000 ? (v / 10000).toFixed(2) + "万" : fmt(v); }
function fmtPx(v){ return Math.abs(v) >= 10000 ? Math.round(v) : (Math.round(v * 100) / 100); }
function sgn(n){ if (MC_MASK) return "****"; return (n >= 0 ? "+" : "") + fmt(n); }
function qtyTxt(q){ return MC_MASK ? "****" : q; } /* fix83:隐藏态数量也藏(价格×数量能推出金额) */
function pctOrDash(v,d){ return v == null || !isFinite(v) ? "—" : v.toFixed(d == null ? 1 : d) + "%"; }
function sgnOrDash(v){ return v == null || !isFinite(v) ? "—" : sgn(v); }
function fmtOrMiss(v){ return v == null || !isFinite(v) ? "暂缺" : fmt(v); }
function startTxt(p){ if (MC_MASK) return "****"; var U = p && p.ware === "U"; var st = (p && p.start > 0) ? p.start : (U ? 100000 : 1000000); var ccy = U ? "美元" : "人民币"; return st % 10000 === 0 ? (st / 10000) + " 万" + ccy : fmt(st) + " " + ccy; } /* 本金用服务端principal(p.start),无才回落默认;隐藏态也藏 */
function fmt2(n){ if (MC_MASK) return "****"; return (n < 0 ? "-" : "") + Math.abs(n).toLocaleString("en-US", {minimumFractionDigits:2, maximumFractionDigits:2}); }
function sgn2(n){ if (MC_MASK) return "****"; return (n >= 0 ? "+" : "-") + fmt2(Math.abs(n)); }
function toast(t){ var e = $("mc-toast"); if (!e) return; e.textContent = t; e.style.display = "block"; setTimeout(function(){ e.style.display = "none"; }, 1800); }

/* ---------- 示例数据（样板固定现价，数字可手算核对） ---------- */
var PRICES = {
  "CRCL":{name:"Circle",mkt:"美股",px:0,ind:"金融科技",dchg:0,prev:0},
  "NVDA":{name:"英伟达",mkt:"美股",px:0,ind:"科技",dchg:0,prev:0},
  "600519":{name:"贵州茅台",mkt:"A股",px:0,ind:"消费",dchg:0,prev:0},
  "000651":{name:"格力电器",mkt:"A股",px:0,ind:"家电",dchg:0,prev:0},
  "002242":{name:"九阳股份",mkt:"A股",px:0,ind:"家电",dchg:0,prev:0},
  "600993":{name:"马应龙",mkt:"A股",px:0,ind:"医药",dchg:0,prev:0},
  "600580":{name:"卧龙电驱",mkt:"A股",px:0,ind:"电气设备",dchg:0,prev:0},
  "600744":{name:"华银电力",mkt:"A股",px:0,ind:"电力",dchg:0,prev:0},
  "600754":{name:"锦江酒店",mkt:"A股",px:0,ind:"酒店餐饮",dchg:0,prev:0},
  "600196":{name:"复星医药",mkt:"A股",px:0,ind:"医药",dchg:0,prev:0}
};
function fullSym(base){ base = String(base || ""); if (/^\d{6}$/.test(base)) return base + (/^[69]/.test(base) ? ".SS" : ".SZ"); return base; }
function mcMktBadge(sym){ var f = fullSym(mcKey(sym)), cls, txt; if (/^(5\d{5})\.SS$/.test(f) || /^(15\d{4}|16\d{4})\.SZ$/.test(f)){ cls = "ji"; txt = "基"; } else if (/\.SS$/.test(f)){ cls = "sh"; txt = "沪"; } else if (/\.SZ$/.test(f)){ cls = "sz"; txt = "深"; } else if (/\.HK$/.test(f)){ cls = "hk"; txt = "港"; } else if (/^\^/.test(f)){ cls = "zhi"; txt = "指"; } else if (/=F$/.test(f)){ cls = "qi"; txt = "期"; } else if (/-USD$/.test(f)){ cls = "bi"; txt = "币"; } else { cls = "us"; txt = "US"; } return "<span class='wl-mkt wl-mkt-" + cls + "'>" + txt + "</span>"; } /* 照名单页 wlMktBadge 口径,样式复用 wl-mkt */
function regSym(base, name, mkt){
  base = String(base || "").toUpperCase();
  if (!PRICES[base]) PRICES[base] = { name: name || base, mkt: mkt || (/^\d{6}$/.test(base) ? "A股" : "美股"), px: 0, ind: "未分类", dchg: 0, prev: 0 };
  if (name) PRICES[base].name = name;
  return PRICES[base];
}
function applyQuote(base, q){
  if (!q || !(q.price > 0)) return;
  var pr = regSym(base);
  var px = q.price;
  if (q.ext && q.ext.price > 0) px = q.ext.price;
  pr.px = px;
  if (q.prevClose > 0) pr.prev = q.prevClose;
  pr.dchg = (q.changePct != null) ? q.changePct : (pr.prev > 0 ? (px / pr.prev - 1) * 100 : 0);
}
/* 现价刷新:走 App 现有行情管线(__wl.fetchQuote:Yahoo/东财),拉不到保留上次价/0=暂缺,不编数 */
function refreshPrices(syms){
  var w = W(); if (!w || !w.fetchQuote) return Promise.resolve();
  var uniq = {};
  (syms || []).forEach(function(s){ uniq[mcKey(s)] = 1; });
  return Promise.all(Object.keys(uniq).map(function(k){
    return w.fetchQuote(fullSym(k)).then(function(q){ applyQuote(k, q); }).catch(function(){});
  }));
}
function symsOfView(v){
  var set = {};
  (v.holds || []).forEach(function(h){ set[h.sym] = 1; });
  (v.recs || []).forEach(function(r){ set[r.sym] = 1; });
  return Object.keys(set);
}
var START = 1000000; /* A股仓默认本金100万人民币 */
var START_A = 1000000, START_U = 100000, FX = 0, FX_FRESH = false, FX_AT = 0; /* FX=1美元兑人民币;FX_FRESH=本次拉到,缓存来的标上次不写实时 */
function loadFx(){ var c = lsGet("hongying-fx-v1", null); if (c && c.rate > 3 && c.rate < 15){ FX = c.rate; FX_AT = Number(c.time) || 0; FX_FRESH = false; } return FX; }
function fetchFx(){
  loadFx();
  return fetch("https://query1.finance.yahoo.com/v8/finance/chart/CNY=X?range=5d&interval=1d")
    .then(function(r){ return r.json(); }).then(function(j){
      var res = j && j.chart && j.chart.result && j.chart.result[0];
      var closes = res && res.indicators && res.indicators.quote && res.indicators.quote[0] && res.indicators.quote[0].close;
      if (closes) for (var i = closes.length - 1; i >= 0; i--) if (closes[i] > 3 && closes[i] < 15){ FX = closes[i]; FX_FRESH = true; FX_AT = Date.now(); break; }
      return FX;
    }).catch(function(){ return FX; });
}
function r2(n){ return Math.round(n * 100) / 100; }
/* 手续费口径:A股佣金万3(最低5元)/过户费万0.2/印花税卖出千1(买入不收);美股样板零佣金(正式版再定,不编费率) */
function feeOf(amt, side, mkt){ amt = Math.abs(Number(amt) || 0); if (mkt === "美股" || !(amt > 0)) return { comm:0, trans:0, stamp:0, total:0 }; var comm = Math.max(5, r2(amt * 0.0003)); var trans = r2(amt * 0.00002); var stamp = side === "sell" ? r2(amt * 0.001) : 0; return { comm:comm, trans:trans, stamp:stamp, total:r2(comm + trans + stamp) }; }
function isCryptoSym(sym){ var s = String(sym || "").toUpperCase(); var base = s.replace(/\.(SS|SZ|HK)$/, "").replace(/-USD$/, ""); return /-USD$/.test(s) || ["BTC","ETH","SOL","DOGE","XRP","BNB","ADA","LTC","BCH","LINK","AVAX","DOT","MATIC","UNI","ATOM"].indexOf(base) >= 0; }
function mktOf(sym){ var pr = PRICES[mcKey(sym)]; return pr ? pr.mkt : (/^\d{6}$/.test(String(sym || "")) ? "A股" : "美股"); }
function wareOf(sym){ return mktOf(sym) === "美股" ? "U" : "A"; }
function nowTimeStr(){ var d = new Date(); function p(n){ return (n < 10 ? "0" : "") + n; } return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds()); }
/* ---------- 实时买卖（样板4）：盘中按现价成交、成交价锁定、停盘拦截 ---------- */
var MC4 = { order:null };
function marketOpenFor(sym){ var w = W(); try { return !!(w && w.symMarketOpen && w.symMarketOpen(fullSym(mcKey(sym)))); } catch(e){ return false; } }
function isUnsupportedSym(sym){ var s = String(sym || "").toUpperCase(); return isCryptoSym(s) || /\.HK$/.test(s) || /=F$/.test(s); }
function todayStr(){ var d = new Date(); function p(n){ return (n < 10 ? "0" : "") + n; } return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
function wlSnap(){ try { return (window.__wl && window.__wl.snap) ? window.__wl.snap() : {}; } catch(e){ return {}; } }
/* 详情页代码 -> 样板价格表键（000651.SZ->000651、BTC-USD->BTC）；表外股用页面现价动态登记 */
function mcKey(sym){
  var s = String(sym || "").toUpperCase();
  if (PRICES[s]) return s;
  var base = s.replace(/\.(SS|SZ|HK)$/, "").replace(/-USD$/, "");
  if (PRICES[base]) return base;
  var snap = wlSnap()[sym] || wlSnap()[s] || wlSnap()[fullSym(base)];
  var px = snap && snap.price > 0 ? snap.price : 0;
  var name = base;
  try { var f = (window.__wl && window.__wl.find) ? window.__wl.find(sym) : null; if (f && f.item && f.item.name) name = f.item.name; } catch(e){}
  var mkt = /^\d{6}$/.test(base) ? "A股" : "美股";
  PRICES[base] = { name:name, mkt:mkt, px:px, ind:"未分类", dchg:0, prev:0 };
  if (snap && snap.prevClose > 0) PRICES[base].prev = snap.prevClose;
  return base;
}
/* 现价：优先页面现价（WL_SNAP），没有则用样板模拟跳动价 */
function priceOf(sym){
  var k = mcKey(sym);
  if (!PRICES[k]) regSym(k); /* 详情里对未登记标的下单时防PRICES[k]未定义抛错(2026-12-06导航扫描) */
  var snap = wlSnap()[sym] || wlSnap()[k] || wlSnap()[fullSym(k)];
  if (snap && snap.price > 0){ PRICES[k].px = snap.price; if (snap.prevClose > 0) PRICES[k].prev = snap.prevClose; }
  return PRICES[k].px;
}
function subOf(sym){ var s = wareOf(sym) === "U" ? ME.U : ME.A; return s || { cash:0, holds:[], closed:[], recs:[] }; }
function holdOf(sym){ var k = mcKey(sym); var sub = subOf(sym); for (var i = 0; i < sub.holds.length; i++) if (sub.holds[i].sym === k) return sub.holds[i]; return null; }
function maxBuyQty(sym){ var px = priceOf(sym); if (!(px > 0)) return 0; var sub = subOf(sym), mkt = mktOf(sym); var q = Math.floor(sub.cash / px); while (q > 0 && px * q + feeOf(px * q, "buy", mkt).total > sub.cash + 1e-9) q--; while (px * (q + 1) + feeOf(px * (q + 1), "buy", mkt).total <= sub.cash + 1e-9) q++; if (mkt === "A股") q = Math.floor(q / 100) * 100; /* A股买入须100股整数倍(1手) */ return q; }
function execTrade(sym, side, qty){
  if (isUnsupportedSym(sym)) return Promise.resolve({ ok:false, err:"模拟仓只支持A股和美股" });
  var k = mcKey(sym);
  qty = Math.floor(Number(qty) * 10000) / 10000;
  if (!marketOpenFor(k)) return Promise.resolve({ ok:false, err:"非交易时间（停盘），不能交易" });
  if (!(qty > 0)) return Promise.resolve({ ok:false, err:"数量要大于 0" });
  if (side === "buy" && mktOf(sym) === "A股" && qty % 100 !== 0) return Promise.resolve({ ok:false, err:"买入须100股整数倍" });
  var px = priceOf(sym);
  if (!(px > 0)) return Promise.resolve({ ok:false, err:"暂无现价，不能交易" });
  var sub = subOf(sym), mkt = mktOf(sym), amt = r2(px * qty), fee = feeOf(amt, side, mkt);
  if (side === "buy"){
    var need = r2(amt + fee.total);
    if (need > sub.cash + 1e-9) return Promise.resolve({ ok:false, err:"现金不足：需 " + fmt(need) + " 元（含费用 " + fmt(fee.total) + " 元），现金 " + fmt(sub.cash) + " 元" });
  } else {
    var h2 = holdOf(k);
    if (!h2 || h2.qty < qty - 1e-9) return Promise.resolve({ ok:false, err:"持仓不够卖（持有 " + (h2 ? h2.qty : 0) + "）" });
  }
  /* 成交以服务端现拉价为准(服务端验时段/验价/算费/验现金持仓),成交价锁定不可改 */
  return api("/api/sim/trade", { method: "POST", body: { symbol: fullSym(k), name: PRICES[k].name, side: side, qty: qty, price: px } }).then(function(d){
    if (!d || !d.ok) return { ok:false, err: (d && d.error) || "成交失败，请稍后再试" };
    var t = d.trade;
    return loadMe().then(function(){
      afterTrade();
      return { ok:true, sym:k, side:side, px:t.price, qty:t.qty, amt:t.amount, fee:t.feeTotal, comm:t.comm, trans:t.trans, stamp:t.stamp, pnl:t.pnl, cash:d.cash };
    });
  });
}
function afterTrade(){
  var mp = $("mc-mine-page"); if (mp && !mp.hidden) renderMine();
  patchFriends(); patchDetail(true);
}
function setMarket(){ patchDetail(true); if (MC4.order) renderOrder(); } /* 正式版按真实时段判,无演示开关 */
/* ---------- 下单框 ---------- */
function buildOrder(){
  if ($("mc-order")) return;
  var o = document.createElement("div"); o.id = "mc-order"; o.hidden = true;
  o.innerHTML = '<div class="mc-od-scrim" id="mc-od-scrim"></div><div class="mc-od-box">'
    + '<div class="mc-od-head"><span id="mc-od-title">买入</span><button type="button" class="mc-od-x" id="mc-od-x" aria-label="关闭">✕</button></div>'
    + '<div class="mc-od-name" id="mc-od-name"></div>'
    + '<div class="mc-od-row"><span>现价</span><b id="mc-od-px">—</b></div>'
    + '<div class="mc-od-row"><span id="mc-od-maxlbl">可买数量</span><b id="mc-od-max">—</b></div>'
    + '<label>数量</label><input id="mc-od-qty" type="number" inputmode="decimal" placeholder="输入数量"/>'
    + '<div class="mc-od-quick"><button type="button" data-frac="0.25">1/4仓</button><button type="button" data-frac="0.5">半仓</button><button type="button" data-frac="1">全仓</button></div>'
    + '<div class="mc-od-row" style="margin-top:6px"><span>预估金额</span><b id="mc-od-amt">—</b></div>'
    + '<div class="mc-od-row"><span>佣金</span><b id="mc-od-comm">—</b></div>'
    + '<div class="mc-od-row"><span>过户费</span><b id="mc-od-trans">—</b></div>'
    + '<div class="mc-od-row"><span>印花税</span><b id="mc-od-stamp">—</b></div>'
    + '<div class="mc-od-row"><span>费用合计</span><b id="mc-od-fee">—</b></div>'
    + '<div class="mc-od-row"><span id="mc-od-netlbl">实际扣款</span><b id="mc-od-net">—</b></div>'
    + '<div class="mc-od-row"><span id="mc-od-ballbl">现金</span><b id="mc-od-bal">—</b></div>'
    + '<div class="mc-od-err" id="mc-od-err"></div>'
    + '<button type="button" class="mc-od-go buy" id="mc-od-go">确认买入</button>'
    + '<div class="mc-od-note" id="mc-od-note">按确认那一刻的现价成交，成交价锁定不能改；停盘不能交易。</div>'
    + '</div>';
  document.body.appendChild(o);
  $("mc-od-x").addEventListener("click", function(){ backPop(closeOrder); });
  $("mc-od-scrim").addEventListener("click", function(){ backPop(closeOrder); });
  $("mc-od-qty").addEventListener("input", renderOrderPx);
  o.querySelectorAll("[data-frac]").forEach(function(b){
    b.addEventListener("click", function(){
      if (!MC4.order) return;
      var f = parseFloat(b.getAttribute("data-frac")), q = 0;
      if (MC4.order.side === "buy"){ q = Math.floor(maxBuyQty(MC4.order.sym) * f); if (mktOf(MC4.order.sym) === "A股") q = Math.floor(q / 100) * 100; }
      else { var h = holdOf(MC4.order.sym); q = h ? Math.floor(h.qty * f * 10000) / 10000 : 0; }
      $("mc-od-qty").value = q > 0 ? q : "";
      renderOrderPx();
    });
  });
  $("mc-od-go").addEventListener("click", function(){
    if (!MC4.order) return;
    var qty = parseFloat($("mc-od-qty").value);
    var go = $("mc-od-go"); go.disabled = true; go.textContent = "成交中…";
    execTrade(MC4.order.sym, MC4.order.side, qty).then(function(r){
      if (!r.ok){ $("mc-od-err").textContent = r.err; renderOrder(); return; }
      var nm = PRICES[r.sym].name;
      toast("成交：" + (r.side === "buy" ? "买入 " : "卖出 ") + nm + " " + r.qty + " @ " + r.px + (r.pnl != null ? "，盈亏 " + sgn(r.pnl) : ""));
      backPop(closeOrder);
    });
  });
}
function openOrder(sym, side){
  buildOrder();
  MC4.order = { sym:mcKey(sym), rawSym:sym, side:side };
  $("mc-od-qty").value = "";
  $("mc-od-err").textContent = "";
  renderOrder();
  $("mc-order").hidden = false;
  backPush(closeOrder);
  refreshPrices([MC4.order.sym]).then(function(){ if (MC4.order) renderOrderPx(); });
}
function closeOrder(){ var o = $("mc-order"); if (o) o.hidden = true; MC4.order = null; backRemove(closeOrder); }
function renderOrder(){
  if (!MC4.order) return;
  var o = MC4.order, pr = PRICES[o.sym] || regSym(o.sym), buy = o.side === "buy";
  $("mc-od-title").textContent = buy ? "买入" : "卖出";
  $("mc-od-name").textContent = pr.name + " " + o.sym + " · " + pr.mkt;
  $("mc-od-maxlbl").textContent = buy ? "可买数量（按现金算）" : "可卖数量（持仓）";
  $("mc-od-ballbl").textContent = buy ? "现金" : "持仓成本";
  var go = $("mc-od-go");
  go.textContent = buy ? "确认买入" : "确认卖出";
  go.className = "mc-od-go " + (buy ? "buy" : "sell");
  go.disabled = !marketOpenFor(o.sym);
  if (!marketOpenFor(o.sym)) $("mc-od-err").textContent = "非交易时间（停盘），不能交易";
  renderOrderPx();
}
function renderOrderPx(){
  if (!MC4.order) return;
  var o = MC4.order, px = priceOf(o.rawSym || o.sym);
  $("mc-od-px").textContent = px > 0 ? px : "暂缺";
  var h = holdOf(o.sym), sub = subOf(o.sym), mkt = mktOf(o.sym);
  $("mc-od-max").textContent = o.side === "buy" ? maxBuyQty(o.sym) : (h ? h.qty : 0);
  $("mc-od-bal").textContent = o.side === "buy" ? fmt(sub.cash) + " 元" : (h ? (Math.round(h.cost * 100) / 100) : "—");
  $("mc-od-netlbl").textContent = o.side === "buy" ? "实际扣款" : "实际到账";
  var qty = parseFloat($("mc-od-qty").value);
  var has = px > 0 && qty > 0, amt = has ? r2(px * qty) : 0, fee = feeOf(amt, o.side, mkt);
  $("mc-od-amt").textContent = has ? fmt(amt) + " 元" : "—";
  $("mc-od-comm").textContent = has ? fee.comm.toFixed(2) : "—";
  $("mc-od-trans").textContent = has ? fee.trans.toFixed(2) : "—";
  $("mc-od-stamp").textContent = has ? fee.stamp.toFixed(2) : "—";
  $("mc-od-fee").textContent = has ? fee.total.toFixed(2) : "—";
  $("mc-od-net").textContent = has ? fmt(o.side === "buy" ? amt + fee.total : amt - fee.total) + " 元" : "—";
  var note = $("mc-od-note");
  if (note) note.textContent = "按确认那一刻的现价成交，成交价锁定不能改；停盘不能交易。" + (mkt === "美股" ? "美股暂不计费。" : "A股费用：佣金万3（最低5元）、过户费万0.2、印花税卖出千1（买入不收），买入成本含费摊入。");
  /* 样板10:钱不够/超买/超卖确认钮置灰并提示 */
  var go = $("mc-od-go"), errEl = $("mc-od-err"), maxQ = o.side === "buy" ? maxBuyQty(o.sym) : (h ? h.qty : 0), err = "";
  if (!marketOpenFor(o.sym)) err = "非交易时间（停盘），不能交易";
  else if (!(px > 0)) err = "暂无现价，不能交易";
  else if (qty > 0 && o.side === "buy" && mkt === "A股" && qty % 100 !== 0) err = "买入须100股整数倍";
  else if (o.side === "buy" && mkt === "A股" && maxQ === 0) err = "现金不足买1手";
  else if (qty > 0 && o.side === "buy" && qty > maxQ) err = "超过可买数量：最多可买 " + maxQ + "（现金 " + fmt(sub.cash) + " 元，含费用）";
  else if (qty > 0 && o.side === "buy" && amt + fee.total > sub.cash + 1e-9) err = "现金不足：需 " + fmt(amt + fee.total) + " 元（含费用 " + fmt(fee.total) + " 元），现金 " + fmt(sub.cash) + " 元";
  else if (qty > 0 && o.side === "sell" && qty > maxQ) err = "超过可卖数量：持仓 " + maxQ;
  else if (qty > 0 && !(qty > 0)) err = "数量要大于 0";
  if (errEl) errEl.textContent = err;
  if (go) go.disabled = !!err || !(qty > 0);
}
/* ---------- 个股详情页底部买卖栏（贴底固定，弹窗盒末尾弹性项，K线区自动让位不遮挡） ---------- */
function refreshDetailBar(bar){
  if (!bar) return;
  var open = marketOpenFor(bar.getAttribute("data-sym"));
  var buy = bar.querySelector(".mc-buy"), sell = bar.querySelector(".mc-sell");
  if (buy) buy.disabled = !open;
  if (sell) sell.disabled = !open;
  var st = bar.querySelector(".mc-bbar-st");
  if (st) st.textContent = open ? "盘中·可交易" : "非交易时间";
}
function patchDetail(force){
  var modal = $("wl-modal");
  if (!modal) return;
  var box = modal.querySelector(".wl-modal-box");
  var bar = box ? box.querySelector("#mc-tbar") : null;
  if (!modal.classList.contains("open")){ if (bar) bar.remove(); return; }
  var sym = (window.__wl && window.__wl.modalSym) ? window.__wl.modalSym() : null; if (!sym || !box) return;
  if (isUnsupportedSym(sym)){ if (bar) bar.remove(); return; } /* 模拟仓只支持A股美股,加密/港股/期货不出买卖栏 */
  if (bar){
    if (bar.getAttribute("data-sym") !== String(sym)) bar.setAttribute("data-sym", String(sym));
    if (force) refreshDetailBar(bar);
    return;
  }
  bar = document.createElement("div");
  bar.className = "mc-bbar"; bar.id = "mc-tbar"; bar.setAttribute("data-sym", String(sym));
  bar.innerHTML = '<span class="mc-bbar-st"></span><button type="button" class="mc-buy">买入</button><button type="button" class="mc-sell">卖出</button>';
  bar.querySelector(".mc-buy").addEventListener("click", function(){ openOrder(bar.getAttribute("data-sym"), "buy"); });
  bar.querySelector(".mc-sell").addEventListener("click", function(){ openOrder(bar.getAttribute("data-sym"), "sell"); });
  box.appendChild(bar);
  refreshDetailBar(bar);
}
/* 下单框开着时跟随 App 实时价(snap 3秒刷新)重算;详情栏状态随真实时段变 */
setInterval(function(){
  if (MC4.order) renderOrderPx();
  var bar = $("mc-tbar"); if (bar) refreshDetailBar(bar);
}, 3000);
/* ---------- 数据层(服务端 /api/sim/*):ME=自己双仓,FULL=已拉好友全量,SUMMARY=好友摘要(调仓标记) ---------- */
var ME = { acct:"", name:"", pub:true, A:null, U:null };
var FULL = {}, SUMMARY = {}, FOLLOWS = [];
function personOf(acct, name, author, vA, vU){
  var p = { acct:String(acct), name:name || ("账号" + acct), pub:true };
  if (author){ p.avatar = author.avatar || ""; p.avatarMode = author.avatarMode || ""; p.avatarImg = author.avatarImg || ""; p.avatarImgAdmin = author.avatarImgAdmin || ""; p.qqImg = author.qqImg || ""; p.avatarPreset = (typeof author.avatarPreset === "number" ? author.avatarPreset : -1); }
  p.A = vA; p.U = vU;
  p.pub = !!(vA && vA.public && vU && vU.public);
  var s = SUMMARY[String(acct)];
  if (s && s.last) p.last = { daysAgo: s.daysAgo, sym: s.last.sym, side: s.last.side, px: s.last.px, qty: s.last.qty, date: s.last.date };
  return p;
}
function regViewSyms(v){
  if (!v) return;
  var names = {};
  (v.recs || []).forEach(function(r){ names[r.sym] = names[r.sym] || r.sym; });
  symsOfView(v).forEach(function(s){ regSym(s); });
}
function loadMe(){
  return api("/api/sim/me").then(function(d){
    if (!d || !d.ok) return d;
    ME = personOf(d.acct, d.name, d.author, d.A, d.U);
    FOLLOWS = (d.follows || []).map(String);
    saveMeCache(); /* 2026-12-07 缓存补齐:自己双仓落盘,重启后首次打开先显旧数据 */
    regViewSyms(d.A); regViewSyms(d.U);
    return refreshPrices(symsOfView(d.A).concat(symsOfView(d.U))).then(function(){ return d; });
  });
}
var ME_LS = "hongying-sim-me-v1"; /* 2026-12-07 缓存补齐:自己双仓落盘 */
function saveMeCache(){
  try{
    if (!ME.acct || !ME.A || !ME.U) return;
    localStorage.setItem(ME_LS, JSON.stringify({ acct: ME.acct, name: ME.name, author: { avatar: ME.avatar, avatarMode: ME.avatarMode, avatarImg: ME.avatarImg, avatarImgAdmin: ME.avatarImgAdmin, qqImg: ME.qqImg, avatarPreset: ME.avatarPreset }, A: ME.A, U: ME.U, follows: FOLLOWS, ts: Date.now() }));
  }catch(e){}
}
function loadMeCache(){
  try{
    var c = JSON.parse(localStorage.getItem(ME_LS) || "null");
    if (!c || !c.acct || !c.A || !c.U) return false;
    var _me = myAcct();
    if (_me && String(c.acct) !== String(_me)) return false; /* 2026-12-07 口径:模拟仓只同步对应账号,换号登录后上个号的缓存不许顶上 */
    ME = personOf(c.acct, c.name, c.author, c.A, c.U);
    if (Array.isArray(c.follows)) FOLLOWS = c.follows.map(String);
    return true;
  }catch(e){ return false; }
}
function loadFriendData(acct){
  acct = String(acct);
  if (FULL[acct]) return Promise.resolve(FULL[acct]);
  return api("/api/sim/user?acct=" + encodeURIComponent(acct)).then(function(d){
    if (!d || !d.ok) return null;
    if (!d.public) { FULL[acct] = { acct:acct, name:d.name, pub:false }; return FULL[acct]; }
    var p = personOf(d.acct, d.name, d.author, d.A, d.U);
    FULL[acct] = p;
    regViewSyms(d.A); regViewSyms(d.U);
    return refreshPrices(symsOfView(d.A).concat(symsOfView(d.U))).then(function(){ return p; });
  });
}
function loadSummary(){
  return api("/api/sim/members-summary").then(function(d){
    if (!d || !d.ok) return d;
    SUMMARY = {};
    (d.list || []).forEach(function(x){ SUMMARY[String(x.acct)] = x; });
    if (Array.isArray(d.follows)) FOLLOWS = d.follows.map(String);
    return d;
  });
}
function byAcct(a){
  a = String(a);
  if (ME.acct && a === ME.acct) return ME;
  if (FULL[a]) return FULL[a];
  var s = SUMMARY[a];
  if (s){
    var p = { acct:a, name:s.name || ("账号" + a), pub:!!s.public, last: s.last ? { daysAgo:s.daysAgo, sym:s.last.sym, side:s.last.side, px:s.last.px, qty:s.last.qty, date:s.last.date } : null };
    /* 头像名称统一(2026-12-15):summary带author时展开头像字段(照personOf),换仓提醒卡等处走统一头像口径 */
    var au = s.author;
    if (au){ p.avatar = au.avatar || ""; p.avatarMode = au.avatarMode || ""; p.avatarImg = au.avatarImg || ""; p.avatarImgAdmin = au.avatarImgAdmin || ""; p.qqImg = au.qqImg || ""; p.avatarPreset = (typeof au.avatarPreset === "number" ? au.avatarPreset : -1); }
    return p;
  }
  return null;
}
function wareView(p, ware){
  var U = ware === "U";
  var s0 = (U ? p.U : p.A) || { cash: U ? START_U : START_A, holds: [], closed: [], recs: [], divs: [], principal: U ? START_U : START_A };
  return { acct:p.acct, name:p.name, pub:p.pub, cash:s0.cash, holds:s0.holds || [], closed:s0.closed || [], recs:s0.recs || [], divs:s0.divs || [], start: s0.principal || (U ? START_U : START_A), ccy: U ? "美元" : "元", ware: U ? "U" : "A" };
}

function statsOf(p, st){
  var S = st || p.start || START;
  var hv = 0, pxMissing = 0; p.holds.forEach(function(h){ var px = priceOf(h.sym); if (px > 0) hv += h.qty * px; else pxMissing++; }); /* 现价缺失不按0估值:total/pnl/rate置null显暂缺 */
  var total = pxMissing ? null : p.cash + hv, pnl = pxMissing ? null : total - S;
  var wins = p.closed.filter(function(c){ return c.pnl > 0; }).length;
  var sum = p.closed.reduce(function(a,c){ return a + c.pnl; }, 0);
  var days = p.closed.reduce(function(a,c){ return a + c.days; }, 0);
  var mk = {}; p.closed.forEach(function(c){ mk[c.mkt] = mk[c.mkt] || {n:0,w:0,p:0}; mk[c.mkt].n++; if (c.pnl > 0) mk[c.mkt].w++; mk[c.mkt].p += c.pnl; });
  return { total:total, pnl:pnl, rate: pxMissing ? null : pnl / S * 100, hv: pxMissing ? null : hv, pxMissing:pxMissing, wins:wins, n:p.closed.length,
    winRate: p.closed.length ? wins / p.closed.length * 100 : null, sum:sum,
    avg: p.closed.length ? sum / p.closed.length : null,
    maxWin: p.closed.length ? Math.max.apply(null, p.closed.map(function(c){return c.pnl;})) : null,
    maxLoss: p.closed.length ? Math.min.apply(null, p.closed.map(function(c){return c.pnl;})) : null,
    avgDays: p.closed.length ? days / p.closed.length : null, mk:mk }; /* 无平仓胜率/均值/极值/天数=null显—,不编0;maxWin/maxLoss按真实极值不钳0 */
}
/* ---------- 好友状态栏最近调仓（2026-12-07；2026-12-21用户定超过7天不显）：最新一次7天内才显，点进个人主页模拟仓栏看完整记录 ----------
   数据口径：服务端 members-summary 的 last（各号自己的真实流水）。看谁的显示谁自己的，没流水不显示，
   不许拿 1 号仓顶替（2026-12-07 用户定：两处都删，状态栏这处 1 号仓兜底已删，和模拟仓栏空仓一致）。 */
var MC_MIRROR_ACCTS = ["81", "82", "83", "88"];
function mirrorAccts(){ var m = (window.MIRROR_ACCOUNTS && Object.keys(window.MIRROR_ACCOUNTS)) || MC_MIRROR_ACCTS; return m.map(String); }
function daysAgoOf(dateStr, fallback){
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr || ""));
  if (!m) return fallback != null ? fallback : null;
  var d = new Date(+m[1], +m[2] - 1, +m[3]), now = new Date();
  var t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((t - d) / 86400000)); /* 按日期现算,不用服务端旧daysAgo(缓存会过期成0天前) */
}
function lastTradeOf(p){
  if (!p) return null;
  if (p.last) return { last: p.last, daysAgo: daysAgoOf(p.last.date, p.last.daysAgo != null ? p.last.daysAgo : p.daysAgo) };
  return null;
}
function tradeTimeWord(daysAgo){
  if (daysAgo == null || daysAgo > 7) return ""; /* 2026-12-21用户定:调仓红点超过7天不显,7天内显 */
  if (daysAgo <= 0) return "今天调仓";
  if (daysAgo === 1) return "昨天调仓";
  return daysAgo + "天前调仓";
}
function tradeStatusText(p){
  /* 2026-12-07 好友卡/状态栏只显“最近有调仓”时间词，不带买卖股数；完整记录点进个人主页模拟仓栏看 */
  var t = lastTradeOf(p); if (!t || !t.last) return "";
  return tradeTimeWord(t.daysAgo);
}
function openProfilePf(acct){
  acct = String(acct);
  var ov = $("hy58-fr-overlay"); if (ov) ov.classList.remove("show");
  if (window.HY58Back) window.HY58Back.pop(); /* 关卡片（出栈），再开个人页入栈，返回逐层退 */
  if (window.__hyProfile && typeof window.__hyProfile.open === "function") window.__hyProfile.open(acct, null, "pf");
  else openFriend(acct); /* 个人主页模块未加载时退回旧战绩页 */
}
function recentHTML(p){
  var t = lastTradeOf(p); if (!t || !t.last) return "";
  var tx = tradeStatusText(p); if (!tx) return ""; /* 超过7天不显红点 */
  return '<span class="mc-recent" data-mcrecent="' + esc(p.acct) + '" role="button" tabindex="0"><i></i>' + esc(tx) + '</span>';
}
/* 关注(服务端 sim_follows;关注的人换仓走通知栏,没关注的只显示标记不推送) */
function followed(){ return FOLLOWS.slice(); }
function isFollowed(a){ return FOLLOWS.indexOf(String(a)) >= 0; }
function isSelfAcct(a){ a = String(a == null ? "" : a); if (!a) return false; var me = String(ME.acct || ""); if (me) return a === me; var m = myAcct(); return !!m && a === m; } /* fix81:不能关注自己(ME已加载以ME为准,未加载用本地账号兜底) */
function setFollow(a, on){
  a = String(a);
  if (isSelfAcct(a)) return Promise.resolve(false); /* fix81:自关注不发请求 */
  return api("/api/sim/follow", { method: "POST", body: { acct: Number(a), on: !!on } }).then(function(d){
    if (d && d.ok && Array.isArray(d.follows)) FOLLOWS = d.follows.map(String);
    else if (on && FOLLOWS.indexOf(a) < 0) FOLLOWS.push(a);
    else if (!on) FOLLOWS = FOLLOWS.filter(function(x){ return x !== a; });
    return on;
  });
}
function folNoteText(acct){ return isFollowed(acct) ? "已关注，他的调仓会进通知栏提醒" : "关注后，他的调仓会进通知栏提醒"; }
function syncFolNotes(acct){ document.querySelectorAll('[data-mcfolnote="' + acct + '"]').forEach(function(el){ el.textContent = folNoteText(acct); }); }
function followBtnHTML(p){
  if (isSelfAcct(p.acct)) return '<span class="mc-follow" style="cursor:default;opacity:.65">这是你自己</span>'; /* fix81:看自己不显示关注钮 */
  var on = isFollowed(p.acct);
  return '<button type="button" class="mc-follow' + (on ? " on" : "") + '" data-mcfollow="' + esc(p.acct) + '">' + (on ? "已关注" : "+ 关注") + '</button>';
}
function bindFollow(root){
  root.querySelectorAll("[data-mcfollow]").forEach(function(b){
    b.addEventListener("click", function(e){
      e.stopPropagation();
      var acct = b.getAttribute("data-mcfollow");
      var p = byAcct(acct); if (!p) return;
      var on = !isFollowed(acct);
      setFollow(acct, on).then(function(){
        document.querySelectorAll('[data-mcfollow="' + acct + '"]').forEach(function(x){ x.classList.toggle("on", on); x.textContent = on ? "已关注" : "+ 关注"; });
        syncFolNotes(acct);
        toast(on ? ("已关注 " + p.name) : ("已取消关注 " + p.name));
      });
    });
  });
}
/* 调仓提醒(照新闻提醒管线):后台进通知栏(AndroidHttp.simNotify,点开直达战绩页),前台只出横幅;同笔只提醒一次(服务端水位) */
function showNotif(p){
  var n = $("mc-notif"); if (!n || !p || !p.last) return;
  var pr = PRICES[p.last.sym] || { name: p.last.sym };
  $("mc-notif-tt").textContent = "模拟仓 · " + p.name + " 调仓了";
  $("mc-notif-bd").textContent = p.name + " " + p.last.side + "了 " + pr.name + "（" + p.last.px + " × " + p.last.qty + "）· 点开看他的战绩";
  n.hidden = false; n.dataset.acct = p.acct;
  clearTimeout(n._tm); n._tm = setTimeout(function(){ n.hidden = true; }, 6000);
}
/* 调仓提醒(2026-12-07 服务端推送):服务端跟踪关注的人的新调仓,有更新才推一条,没更新零请求。
   轮询已停(10分钟那版不用了)。前台时原生层把推送转给这里出横幅;后台/锁屏原生层直接发系统通知。
   入口由原生广播经 MainActivity 调 window.__mcData.onTradePush(t) 触发。 */
function onTradePush(t){
  if (!t || !t.acct) return;
  var p = { acct: String(t.acct), name: t.name, last: { sym: t.symbol, side: t.side === "buy" ? "买入" : "卖出", px: t.price, qty: t.qty } };
  regSym(t.symbol, t.symName);
  showNotif(p);
}
/* ---------- 返回栈 ---------- */
function backPush(fn){ if (window.HY58Back) window.HY58Back.push(fn); }
function backRemove(fn){ if (window.HY58Back) window.HY58Back.remove(fn); }
function backPop(fn){ if (window.HY58Back && window.HY58Back.size()) window.HY58Back.pop(); else fn(); }
/* ---------- 净值/基准/仓位序列(真实数据现算,拉不到显暂缺不编) ----------
   fix84 估值口径:历史序列一律按不复权真实收盘价估值。A股走新浪日线(不复权,已与成交价逐笔核对);
   Yahoo 的 close 带拆股/转增复权调整(如卧龙电驱2025年10转2后6月段被压低1.2倍),只作兜底且必须按成交价锚定校正,
   锚定不了就整段暂缺,不许拿复权价直接估值(此前-61%假回撤即此类失真叠加代码写错002931所致,代码已改600580)。 */
var BENCH_A = [
  { id:"sse", name:"上证指数", yahoo:"000001.SS", sina:"sh000001" },
  { id:"szse", name:"深证成指", yahoo:"399001.SZ", sina:"sz399001" },
  { id:"chinext", name:"创业板指", yahoo:"399006.SZ", sina:"sz399006" },
  { id:"csi300", name:"沪深300", yahoo:"000300.SS", sina:"sh000300" },
  { id:"sse50", name:"上证50", yahoo:"000016.SS", sina:"sh000016" },
  { id:"csi500", name:"中证500", yahoo:"000905.SS", sina:"sh000905" }
];
var BENCH_U = [
  { id:"spx", name:"标普500", yahoo:"^GSPC" },
  { id:"ndx", name:"纳斯达克100", yahoo:"^NDX" },
  { id:"dji", name:"道琼斯", yahoo:"^DJI" }
];
function seedOf(p){ var s = 0; String(p.acct).split("").forEach(function(c){ s = (s * 31 + c.charCodeAt(0)) >>> 0; }); return s; }
function benchListOf(p){ return p.ware === "U" ? BENCH_U : BENCH_A; }
function benchDefOf(p, id){ var L = benchListOf(p); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return L[0]; }
var HIST_CACHE = {}; /* yahooSym -> {ts, dates:[], closes:[]} 4小时 */
/* fix83: 股票历史与基准指数同源——A股走新浪日线(fetchText原生桥,国内可达),Yahoo兜底也走fetchTextAny(原生桥不受CORS);
   原裸fetch拉Yahoo在真机国内基本拉不到,是仓位分析/净值序列真机失效的根源 */
function fetchHistYahoo(yahooSym){
  var c = HIST_CACHE[yahooSym];
  if (c && Date.now() - c.ts < 4 * 3600000) return Promise.resolve(c);
  return fetchTextAny("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(yahooSym) + "?range=2y&interval=1d")
    .then(function(t){
      var j = JSON.parse(t);
      var res = j && j.chart && j.chart.result && j.chart.result[0];
      if (!res) return null;
      var ts = res.timestamp || [], q = (res.indicators && res.indicators.quote && res.indicators.quote[0]) || {};
      var dates = [], closes = [];
      for (var i = 0; i < ts.length; i++){
        var cl = q.close && q.close[i];
        if (ts[i] == null || cl == null || !isFinite(cl) || !(cl > 0)) continue;
        dates.push(new Date(ts[i] * 1000).toISOString().slice(0, 10)); closes.push(cl);
      }
      if (dates.length < 2) return null;
      var out = { ts: Date.now(), dates: dates, closes: closes, raw: false }; /* Yahoo close 带复权调整,估值须锚定校正(fix84) */
      HIST_CACHE[yahooSym] = out;
      return out;
    }).catch(function(){ return null; });
}
function sinaSymOf(yahooSym){
  var m = String(yahooSym || "").match(/^(\d{6})\.(SS|SZ)$/);
  if (!m) return null;
  return (m[2] === "SS" ? "sh" : "sz") + m[1];
}
function fetchHist(yahooSym){
  var ss = sinaSymOf(yahooSym);
  if (ss) return fetchHistSina(ss).then(function(h){ return h || fetchHistYahoo(yahooSym); });
  return fetchHistYahoo(yahooSym);
}
function fetchTextAny(url){
  if (typeof window.fetchText === "function") return window.fetchText(url, 20000);
  return fetch(url).then(function(r){ return r.text(); });
}
/* A股指数走新浪日线(Yahoo对创业板/沪深300/上证50/中证500只有现价无历史序列,2026-12-06沙箱实测);
   新浪接口无CORS头,真机经主App fetchText 原生桥拉取;失败回退Yahoo,都拉不到显暂缺不合成 */
function fetchHistSina(sinaSym){
  var key = "sina:" + sinaSym;
  var c = HIST_CACHE[key];
  if (c && Date.now() - c.ts < 4 * 3600000) return Promise.resolve(c);
  var url = "https://money.finance.sina.com.cn/quotes_service/api/json_v2.php/CN_MarketData.getKLineData?symbol=" + sinaSym + "&scale=240&ma=no&datalen=500";
  return fetchTextAny(url).then(function(t){
    var arr = JSON.parse(t); if (!Array.isArray(arr)) return null;
    var dates = [], closes = [];
    arr.forEach(function(d){ var cl = parseFloat(d.close); if (d.day && isFinite(cl) && cl > 0){ dates.push(d.day); closes.push(cl); } });
    if (dates.length < 2) return null;
    var out = { ts: Date.now(), dates: dates, closes: closes, raw: true }; /* 新浪日线=不复权真实价(fix84已核) */
    HIST_CACHE[key] = out;
    return out;
  }).catch(function(){ return null; });
}
function fetchBenchHist(bd){
  if (bd.sina) return fetchHistSina(bd.sina).then(function(h){ return h || fetchHist(bd.yahoo); });
  return fetchHist(bd.yahoo);
}
function closeAt(hist, date){
  if (!hist) return 0;
  var lo = 0, hi = hist.dates.length - 1, ans = 0;
  while (lo <= hi){ var mid = (lo + hi) >> 1; if (hist.dates[mid] <= date){ ans = hist.closes[mid]; lo = mid + 1; } else hi = mid - 1; }
  return ans;
}
var SERIES_CACHE = {}; /* acct|ware|benchId -> series */
function seriesKey(p, benchId){ return p.acct + "|" + (p.ware || "A") + "|" + benchId; }
function loadSeries(p, benchId){
  var bd = benchDefOf(p, benchId);
  var key = seriesKey(p, bd.id);
  var syms = symsOfView(p);
  return Promise.all([fetchBenchHist(bd)].concat(syms.map(function(s){ return fetchHist(fullSym(s)); }))).then(function(all){
    var bench = all[0];
    if (!bench) return null;
    var hists = {};
    syms.forEach(function(s, i){ hists[s] = all[i + 1]; });
    for (var i = 0; i < syms.length; i++) if (!hists[syms[i]]) return null;
    var trades = (p.recs || []).slice().sort(function(a, b){ return (a.date + (a.time || "")) < (b.date + (b.time || "")) ? -1 : 1; });
    var dates = bench.dates;
    var nav = [], posArr = [], benchArr = [];
    /* fix84 Yahoo兜底锚定校正:非不复权序列按"最近一笔成交价÷该日序列收盘"逐段缩放回真实价水平;
       锚定失败(无成交锚/锚日取不到价)整段暂缺,不许拿复权价直接估值 */
    var symTrades = {};
    trades.forEach(function(r){ (symTrades[r.sym] = symTrades[r.sym] || []).push(r); });
    var anchorBad = false;
    function anchorFactor(hist, s, date){
      var list = symTrades[s] || [], anc = null;
      for (var i = 0; i < list.length; i++){ if (list[i].date <= date) anc = list[i]; else break; }
      if (!anc) return 1;
      var ac = closeAt(hist, anc.date);
      if (!(ac > 0) && hist.closes.length) ac = hist.closes[0];
      if (!(ac > 0) || !(anc.px > 0)) return 0;
      return anc.px / ac;
    }
    dates.forEach(function(date){
      var cash = p.start, qtyMap = {};
      trades.forEach(function(r){
        if (r.date > date) return;
        var amt = r2(r.px * r.qty), fee = r.fee || 0;
        if (r.side === "买入"){ cash = r2(cash - amt - fee); qtyMap[r.sym] = (qtyMap[r.sym] || 0) + r.qty; }
        else if (r.side === "卖出"){ cash = r2(cash + amt - fee); qtyMap[r.sym] = (qtyMap[r.sym] || 0) - r.qty; }
      });
      (p.divs || []).forEach(function(dv){ if (dv.date <= date) cash = r2(cash + dv.net); });
      var hv = 0;
      Object.keys(qtyMap).forEach(function(s){ if (qtyMap[s] > 0){ var cc = closeAt(hists[s], date); if (!(cc > 0) && hists[s] && hists[s].closes.length) cc = hists[s].closes[0]; if (hists[s] && hists[s].raw === false){ var af = anchorFactor(hists[s], s, date); if (!(af > 0)) anchorBad = true; else cc = cc * af; } hv += qtyMap[s] * cc; } }); /* fix80f:行情历史开始前取首个收盘兜底,不许按0估值把净值打穿;fix84:复权序列先锚定校正再估值 */
      var total = cash + hv;
      nav.push(total);
      posArr.push(total > 0 ? hv / total * 100 : 0);
      benchArr.push(closeAt(bench, date));
    });
    /* fix83 健全性守卫:有成交却算出全程平直/全零/NaN(真机取价失败的形态),宁可暂缺不显示假0.0% */
    var badSeries = anchorBad || nav.some(function(n){ return !isFinite(n); }); /* fix84:锚定失败同样暂缺 */
    if (!badSeries && trades.length){
      var anyPos = posArr.some(function(v){ return v > 0; });
      var flatNav = nav.every(function(n){ return n === p.start; });
      if (!anyPos && flatNav) badSeries = true;
    }
    if (badSeries) return null;
    var peak = nav[0] || 0, dd = 0;
    nav.forEach(function(n){ if (n > peak) peak = n; var d = peak > 0 ? (peak - n) / peak * 100 : 0; if (d > dd) dd = d; });
    var pos180 = posArr.slice(-180); /* 平均仓位=近180个交易日均值,与曲线图例口径一致 */
    var avgPos = pos180.length ? pos180.reduce(function(a, b){ return a + b; }, 0) / pos180.length : 0;
    var s = statsOf(p, p.start);
    var curPos = (s.total != null && s.total) ? (s.total - p.cash) / s.total * 100 : (p.holds.length ? null : 0);
    /* fix83 基准锚点:净值起点=首笔交易日,基准须同日收盘归一(此前按基准历史首日归一,跑赢数虚高) */
    var firstD = null;
    trades.forEach(function(r){ if (!firstD || r.date < firstD) firstD = r.date; });
    (p.divs || []).forEach(function(dv){ if (!firstD || dv.date < firstD) firstD = dv.date; });
    var anchor = 0;
    if (firstD){ for (var ai = 0; ai < dates.length; ai++){ if (dates[ai] >= firstD){ anchor = ai; break; } } }
    var ser = { nav: nav, bench: benchArr, pos: posArr, dd: dd, avgPos: avgPos, curPos: curPos, dates: dates, anchor: anchor, firstD: firstD };
    SERIES_CACHE[key] = ser;
    return ser;
  }).catch(function(){ return null; });
}
function seriesOf(p, st, benchDef){
  var BD = benchDef || benchListOf(p)[0];
  var cached = SERIES_CACHE[seriesKey(p, BD.id)];
  var s = statsOf(p, st || p.start);
  var curPos = (s.total != null && s.total) ? (s.total - p.cash) / s.total * 100 : (p.holds.length ? null : 0);
  /* fix83 缓存防毒:有成交但缓存序列全程零仓位(空流水时算的假序列),作废重拉,不显示假0.0% */
  if (cached && (p.recs || []).length && cached.pos && cached.pos.length && !cached.pos.some(function(v){ return v > 0; })){
    delete SERIES_CACHE[seriesKey(p, BD.id)]; cached = null;
  }
  if (cached) return cached;
  return { nav: [], bench: [], pos: [], dd: null, avgPos: null, curPos: curPos, missing: true }; /* 回撤暂缺=null,不显0 */
}
/* 投资动态:成交+分红合并按时间倒序,已隐藏不显示;默认5条,点展开看全部 */
function dynListOf(p){
  var out = [];
  (p.recs || []).forEach(function(r, i){ if (!r.hidden) out.push({ r:r, idx:i, date:r.date, time:r.time || "" }); });
  (p.divs || []).forEach(function(dv){ if (!dv.hidden) out.push({ div:dv, date:dv.date, time:"" }); });
  out.sort(function(a, b){ var ka = a.date + " " + a.time, kb = b.date + " " + b.time; return ka < kb ? 1 : (ka > kb ? -1 : 0); });
  return out;
}
function dynWrapHTML(rows){
  if (!rows.length) return '<div class="mc-lbl" style="padding:10px 2px">暂无交易</div>';
  if (rows.length <= 5) return rows.join("");
  return rows.slice(0, 5).join("") + '<div class="mc-dynmore" hidden>' + rows.slice(5).join("") + '</div><button type="button" class="mc-feedmore" data-mcdynmore data-total="' + rows.length + '">展开全部（共' + rows.length + '条）</button>';
}
function bindDynMore(box){
  box.querySelectorAll("[data-mcdynmore]").forEach(function(b){
    b.addEventListener("click", function(){
      var more = b.previousElementSibling; if (!more) return;
      var open = more.hidden; more.hidden = !open;
      b.textContent = open ? "收起" : ("展开全部（共" + b.getAttribute("data-total") + "条）");
    });
  });
}
/* 最近调仓表(82):成交+分红合并倒序,默认5条,展开全部/收起照投资动态口径 */
function recsTableHTML(p){
  var items = [];
  (p.recs || []).forEach(function(r, i){ items.push({ r:r, idx:i, date:r.date, time:r.time || "" }); });
  (p.divs || []).forEach(function(dv){ items.push({ div:dv, date:dv.date, time:"" }); });
  items.sort(function(a, b){ var ka = a.date + " " + a.time, kb = b.date + " " + b.time; return ka < kb ? 1 : (ka > kb ? -1 : 0); });
  var rows = items.map(function(d){
    if (d.div){ var dv = d.div; return '<div class="mc-tr"><span>' + mcMktBadge(dv.sym) + '<b>' + esc(PRICES[dv.sym].name) + '</b></span><span class="r">—</span><span class="r">+' + fmt(dv.net) + '</span><span class="r">' + esc(dv.date) + '</span><span class="r" style="font-weight:800;color:var(--up-t,#e5322d)">分红</span></div>'; }
    var r = d.r;
    return '<div class="mc-tr" data-mctidx="' + d.idx + '"><span>' + mcMktBadge(r.sym) + '<b>' + esc(PRICES[r.sym].name) + '</b></span><span class="r">' + r.px + '</span><span class="r">' + qtyTxt(r.qty) + '</span><span class="r">' + esc(r.date) + '</span><span class="r" style="font-weight:800;color:' + (r.side === "买入" ? "var(--up-t,#e5322d)" : "var(--down-t,#0a9e63)") + '">' + esc(r.side) + '</span></div>';
  });
  return dynWrapHTML(rows);
}
/* 删动态二次确认(照删帖口径:页面内弹窗,取消/点空白不删) */
function mcConfirm(text){
  return new Promise(function(resolve){
    var old = $("mc-cfm"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "mc-cfm";
    d.innerHTML = '<div class="mc-cfm-scrim"></div><div class="mc-cfm-box"><div class="mc-cfm-tx">' + esc(text) + '</div><div class="mc-cfm-row"><button type="button" class="mc-cfm-no">取消</button><button type="button" class="mc-cfm-yes">删除</button></div></div>';
    document.body.appendChild(d);
    function done(v){ d.remove(); resolve(v); }
    d.querySelector(".mc-cfm-no").addEventListener("click", function(){ done(false); });
    d.querySelector(".mc-cfm-scrim").addEventListener("click", function(){ done(false); });
    d.querySelector(".mc-cfm-yes").addEventListener("click", function(){ done(true); });
  });
}
function bindHide(box){
  box.querySelectorAll("[data-mchide]").forEach(function(b){
    b.addEventListener("click", function(ev){
      ev.stopPropagation();
      var id = b.getAttribute("data-mchide");
      mcConfirm("删除这条动态？只隐藏展示，不影响持仓和盈亏。").then(function(ok){
        if (!ok) return;
        api("/api/sim/hide-trade", { method: "POST", body: { id: Number(id) } }).then(function(d){
          if (d && d.ok){ toast("已删除"); if (ME.acct) delete FULL[String(ME.acct)]; loadMe().then(function(){ renderMine(); }); }
          else toast((d && d.error) || "删除失败");
        });
      });
    });
  });
}
function monthlyOf(p){
  var m = {}; p.closed.forEach(function(c){ var k = c.date.slice(0, 7); m[k] = (m[k] || 0) + c.pnl; });
  return m;
}
/* 月收益率净值口径(82): (月末总资产-月初总资产)/月初总资产,含浮盈,用逐日总资产序列算;
   首月月初=本金(首笔交易前),当月月末=最新总资产;序列没拉到时返回空(页面先显—,拉到后刷新) */
function monthlyNavOf(p){
  var out = {};
  var ser = seriesOf(p);
  if (!ser || ser.missing || !ser.dates || !ser.dates.length) return out;
  var dates = ser.dates, nav = ser.nav;
  var firstD = null;
  (p.recs || []).forEach(function(r){ if (!firstD || r.date < firstD) firstD = r.date; });
  (p.divs || []).forEach(function(dv){ if (!firstD || dv.date < firstD) firstD = dv.date; });
  if (!firstD) return out;
  var firstYM = firstD.slice(0, 7), curYM = todayStr().slice(0, 7);
  function navAtOrBefore(ds){
    var v = null;
    for (var i = 0; i < dates.length; i++){ if (dates[i] <= ds) v = nav[i]; else break; }
    return v;
  }
  function prevMonthEnd(ym){
    var y = +ym.slice(0, 4), mo = +ym.slice(5, 7) - 1;
    if (mo < 1){ mo = 12; y--; }
    return y + "-" + (mo < 10 ? "0" : "") + mo + "-31";
  }
  var s = statsOf(p);
  var y = +firstYM.slice(0, 4), mo = +firstYM.slice(5, 7);
  var ey = +curYM.slice(0, 4), em = +curYM.slice(5, 7);
  while (y < ey || (y === ey && mo <= em)){
    var ym = y + "-" + (mo < 10 ? "0" : "") + mo;
    var begin = (ym === firstYM) ? (p.start || START) : navAtOrBefore(prevMonthEnd(ym));
    var end = (ym === curYM) ? s.total : navAtOrBefore(ym + "-31"); /* s.total现价缺失时=null,下面isFinite挡掉当月格显— */
    if (begin > 0 && end != null && isFinite(end)) out[ym] = { rate: (end - begin) / begin * 100, pnl: end - begin };
    mo++; if (mo > 12){ mo = 1; y++; }
  }
  return out;
}
function monthYearsOf(p){
  var nav = monthlyNavOf(p), years = {};
  Object.keys(nav).forEach(function(ym){ years[ym.slice(0, 4)] = 1; });
  (p.recs || []).forEach(function(r){ years[r.date.slice(0, 4)] = 1; });
  (p.divs || []).forEach(function(dv){ years[dv.date.slice(0, 4)] = 1; });
  years[todayStr().slice(0, 4)] = 1;
  return Object.keys(years).sort();
}
var MC_MONTH_YEAR = null; /* 月收益率格子当前年份(82),null=今年 */
function monthsGridHTML(p, year){
  var nav = monthlyNavOf(p), html = "";
  for (var mi = 1; mi <= 12; mi++){
    var ym = year + "-" + (mi < 10 ? "0" + mi : mi), cell = nav[ym], has = !!cell, mv = has ? cell.rate : null;
    var bg = !has ? "transparent" : (mv >= 0 ? "rgba(229,50,45," + Math.min(0.26, 0.08 + Math.abs(mv) * 0.03) + ")" : "rgba(10,158,99," + Math.min(0.26, 0.08 + Math.abs(mv) * 0.03) + ")");
    html += '<div class="mc-month" style="background:' + bg + '"><div style="color:var(--muted)">' + mi + '月</div><div class="mv ' + (has ? (mv >= 0 ? "mc-up" : "mc-dn") : "") + '">' + (has ? ((mv >= 0 ? "+" : "") + mv.toFixed(2) + "%") : "—") + '</div></div>';
  }
  return html;
}
function updateMonthlyUI(root, p){
  if (!root || !p) return;
  var nav = monthlyNavOf(p), curYM = todayStr().slice(0, 7), cell = nav[curYM];
  root.querySelectorAll("[data-mcmonrate]").forEach(function(el){
    if (cell){ el.textContent = (cell.rate >= 0 ? "+" : "") + cell.rate.toFixed(2) + "%"; el.className = "rv " + (cell.rate >= 0 ? "mc-up" : "mc-dn"); }
  });
  var _oldMask = MC_MASK; MC_MASK = MC_HIDEAMT && isSelfAcct(p.acct); /* fix83:异步刷新时遮罩已关,月收益金额曾漏网,此处按隐藏态重算 */
  root.querySelectorAll("[data-mcmonpnl]").forEach(function(el){
    if (cell) el.textContent = sgn(cell.pnl) + " " + (p.ccy || "元");
  });
  MC_MASK = _oldMask;
  var grid = root.querySelector("[data-mcmonths]");
  if (grid){
    var year = MC_MONTH_YEAR || todayStr().slice(0, 4);
    grid.innerHTML = monthsGridHTML(p, year);
    root.querySelectorAll("[data-mcyear]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-mcyear") === year); });
  }
}
function dayPnlInfo(p){
  var t = 0, missing = 0, anyOpen = false;
  p.holds.forEach(function(h){ var pr = PRICES[h.sym]; priceOf(h.sym); pr = PRICES[mcKey(h.sym)];
    if (marketOpenFor(h.sym)) anyOpen = true;
    if (pr && pr.prev > 0 && pr.px > 0) t += h.qty * (pr.px - pr.prev); else missing++; });
  return { pnl: missing ? null : t, missing: missing, nonTrade: p.holds.length > 0 && !anyOpen }; /* 缺现价/昨收不按0算;非交易时段标注按最近收盘 */
}
function dayPnlOf(p){ return dayPnlInfo(p).pnl; }
function scoreOf(p, st){
  var S = st || p.start || START;
  var s = statsOf(p, S), ser = seriesOf(p, S), m = monthlyOf(p);
  var empty = !p.holds.length && !p.closed.length && !(p.recs || []).length && !(p.divs || []).length;
  if (empty) return { profit:null, pick:null, timing:null, risk:null, stable:null, total:null, dd:null }; /* 空仓综合分/回撤暂缺,不编分 */
  var months = Object.keys(m), posM = months.filter(function(k){ return m[k] > 0; }).length;
  function cl(x){ return Math.max(5, Math.min(98, Math.round(x))); }
  var profit = s.rate == null ? null : cl(50 + s.rate * 1.8);
  var pick = s.winRate == null ? null : cl(s.winRate);
  var timing = s.avgDays == null ? null : cl(100 - Math.abs(s.avgDays - 35) * 1.2);
  var risk = (ser.dd == null || ser.missing) ? null : cl(100 - ser.dd * 2.5 - Math.abs(Math.min(0, s.maxLoss || 0)) / S * 100 * 2);
  var stable = months.length ? cl(posM / months.length * 70 + 15) : null;
  var dims = [profit, pick, timing, risk, stable].filter(function(v){ return v != null; });
  var total = dims.length ? Math.round(dims.reduce(function(a, b){ return a + b; }, 0) / dims.length) : null; /* 缺项不计入平均,不按0/保底编 */
  return { profit:profit, pick:pick, timing:timing, risk:risk, stable:stable, total:total, dd: ser.missing ? null : ser.dd };
}
function symPnlOf(p){
  var m = {};
  p.closed.forEach(function(c){ m[c.sym] = (m[c.sym] || 0) + c.pnl; });
  p.holds.forEach(function(h){ var px = priceOf(h.sym); if (px > 0) m[h.sym] = (m[h.sym] || 0) + (px - h.cost) * h.qty; }); /* 现价缺失不按0算浮盈 */
  return m;
}
var PIE_COLORS = ["#b8544a","#4a7fb5","#c9a24a","#4a9e7a","#7a6fb5","#b56a8a","#4aa3a2","#c07a4a"];
function drawLines(cv, lines, yMin, yMax){
  if (!cv) return;
  var x = cv.getContext("2d"), W = cv.width, H = cv.height;
  var dark = document.documentElement.getAttribute("data-theme") !== "light";
  x.clearRect(0, 0, W, H);
  x.strokeStyle = dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.08)"; x.lineWidth = 1;
  for (var g = 1; g < 4; g++){ x.beginPath(); x.moveTo(10, H * g / 4); x.lineTo(W - 10, H * g / 4); x.stroke(); }
  lines.forEach(function(L){
    x.strokeStyle = L.color; x.lineWidth = L.width || 3; x.setLineDash(L.dash || []); x.beginPath();
    L.data.forEach(function(n, i){
      var px = 10 + i / Math.max(1, L.data.length - 1) * (W - 20);
      var py = H - 14 - (n - yMin) / Math.max(1e-9, (yMax - yMin)) * (H - 28);
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    });
    x.stroke(); x.setLineDash([]);
  });
}
/* 区间按日期算:选哪个tab,两条线都以该区间起点(或前一交易日)为0%重新起算 */
function rangeBounds(dates, rangeKey){
  var len = dates.length; if (!len) return { s:0, e:0 };
  var last = dates[len - 1];
  function firstGE(ds){ for (var i = 0; i < len; i++) if (dates[i] >= ds) return i; return len - 1; }
  function lastLE(ds){ var a = len - 1; for (var i = 0; i < len; i++) if (dates[i] <= ds) a = i; return a; }
  var s = 0, e = len;
  if (rangeKey === "m0"){ s = firstGE(last.slice(0, 7) + "-01"); }
  else if (rangeKey === "m1"){
    var y = +last.slice(0, 4), m = +last.slice(5, 7); m--; if (m < 1){ m = 12; y--; }
    var ms = y + "-" + (m < 10 ? "0" : "") + m + "-01";
    var me = y + "-" + (m < 10 ? "0" : "") + m + "-31";
    s = firstGE(ms); e = lastLE(me) + 1;
  }
  else if (rangeKey === "h6"){
    var d = new Date(last + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() - 6);
    s = firstGE(d.toISOString().slice(0, 10));
  }
  else if (rangeKey === "y1"){
    var d1 = new Date(last + "T00:00:00Z"); d1.setUTCFullYear(d1.getUTCFullYear() - 1);
    s = firstGE(d1.toISOString().slice(0, 10));
  }
  else if (rangeKey === "ytd"){ s = firstGE(last.slice(0, 4) + "-01-01"); }
  var base = s > 0 ? s - 1 : 0;
  if (e - base < 2) base = Math.max(0, e - 2);
  return { s:base, e:e };
}
function drawNavCross(cv, navR, benchR, dates, idx, yMin, yMax){
  var x = cv.getContext("2d"), W = cv.width, H = cv.height;
  var dark = document.documentElement.getAttribute("data-theme") !== "light";
  var px = 10 + idx / Math.max(1, navR.length - 1) * (W - 20);
  function Y(v){ return H - 14 - (v - yMin) / Math.max(1e-9, (yMax - yMin)) * (H - 28); }
  x.strokeStyle = dark ? "rgba(200,212,230,.85)" : "rgba(60,80,110,.85)"; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(px, 8); x.lineTo(px, H - 8); x.stroke();
  x.beginPath(); x.moveTo(10, Y(navR[idx])); x.lineTo(W - 10, Y(navR[idx])); x.stroke();
  x.fillStyle = "#e5322d"; x.beginPath(); x.arc(px, Y(navR[idx]), 6, 0, Math.PI * 2); x.fill();
  x.fillStyle = dark ? "#7a6fb5" : "#7c3aed"; x.beginPath(); x.arc(px, Y(benchR[idx]), 6, 0, Math.PI * 2); x.fill();
  x.font = "20px sans-serif"; x.textAlign = "center";
  x.fillStyle = dark ? "#e8eef7" : "#1c2733";
  x.fillText(dates[idx] || "", Math.max(52, Math.min(W - 52, px)), 24);
}
function drawNavRange(cv, p, rangeKey, benchId, crossIdx){
  var ser = seriesOf(p, p.start, benchDefOf(p, benchId));
  if (ser.missing || !ser.nav.length || !ser.dates){
    if (cv){ var x0 = cv.getContext("2d"); x0.clearRect(0, 0, cv.width, cv.height); x0.fillStyle = "#8a94a6"; x0.font = "22px sans-serif"; x0.textAlign = "center"; x0.fillText("走势加载中…", cv.width / 2, cv.height / 2); }
    return { mine: 0, bench: 0, missing: true, dates: [], navR: [], benchR: [] };
  }
  var b = rangeBounds(ser.dates, rangeKey);
  /* fix83:「全部」档从首笔交易日锚点起算(净值按本金归一、基准按首笔日收盘归一),其余区间按区间起点归一不变 */
  var isFull = !(rangeKey === "m0" || rangeKey === "m1" || rangeKey === "h6" || rangeKey === "ytd");
  if (isFull && ser.anchor > 0) b.s = ser.anchor;
  var nav = ser.nav.slice(b.s, b.e), bench = ser.bench.slice(b.s, b.e), dates = ser.dates.slice(b.s, b.e);
  if (nav.length < 2 || !(nav[0] > 0) || !(bench[0] > 0)) return { mine: 0, bench: 0, missing: true, dates: [], navR: [], benchR: [] };
  var navBase = isFull ? ser.nav[0] : nav[0];
  var navR = nav.map(function(v){ return v / navBase * 100; });
  var benchR = bench.map(function(v){ return v / bench[0] * 100; });
  var all = navR.concat(benchR);
  var yMin = Math.min.apply(null, all), yMax = Math.max.apply(null, all);
  var dark = document.documentElement.getAttribute("data-theme") !== "light";
  drawLines(cv, [
    { data:navR, color:"#e5322d", width:3 },
    { data:benchR, color: dark ? "#7a6fb5" : "#7c3aed", width:2, dash:[10, 7] }
  ], yMin, yMax);
  /* fix86:曲线底部日期刻度(起止日期+中间年份),与分享卡同口径 */
  if (cv){
    var xd = cv.getContext("2d");
    xd.font = "18px sans-serif"; xd.fillStyle = dark ? "rgba(200,212,230,.75)" : "rgba(60,80,110,.75)";
    mcDateTicks(dates).forEach(function(t){
      var px = 10 + t.i / Math.max(1, dates.length - 1) * (cv.width - 20);
      xd.textAlign = t.i === 0 ? "left" : (t.i === dates.length - 1 ? "right" : "center");
      xd.fillText(t.txt, px, cv.height - 2);
    });
    xd.textAlign = "left";
  }
  if (crossIdx != null && crossIdx >= 0 && crossIdx < navR.length) drawNavCross(cv, navR, benchR, dates, crossIdx, yMin, yMax);
  return { mine: navR[navR.length - 1] - 100, bench: benchR[benchR.length - 1] - 100, dates: dates, navR: navR, benchR: benchR };
}
function drawPosChart(cv, p){
  var ser = seriesOf(p, p.start);
  if (ser.missing || !ser.pos.length){ if (cv){ var x0 = cv.getContext("2d"); x0.clearRect(0, 0, cv.width, cv.height); x0.fillStyle = "#8a94a6"; x0.font = "22px sans-serif"; x0.textAlign = "center"; x0.fillText("暂缺", cv.width / 2, cv.height / 2); } return; }
  drawLines(cv, [{ data:ser.pos.slice(-180), color:"#c9a24a", width:3 }], 0, 100); /* fix83:只画近180个交易日,与图例一致 */
}
function drawRadar(cv, sc){
  if (!cv) return;
  var x = cv.getContext("2d"), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 34;
  var dark = document.documentElement.getAttribute("data-theme") !== "light";
  var dims = [["收益", sc.profit], ["选股", sc.pick], ["择时", sc.timing], ["风控", sc.risk], ["稳定", sc.stable]];
  x.clearRect(0, 0, W, H);
  x.font = "20px sans-serif"; x.textAlign = "center";
  for (var ring = 1; ring <= 4; ring++){
    x.strokeStyle = dark ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.14)"; x.lineWidth = 1; x.beginPath();
    dims.forEach(function(d, i){
      var a = -Math.PI / 2 + i * Math.PI * 2 / 5, r = R * ring / 4;
      var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    });
    x.closePath(); x.stroke();
  }
  x.beginPath();
  dims.forEach(function(d, i){
    var a = -Math.PI / 2 + i * Math.PI * 2 / 5, r = R * (d[1] == null ? 0 : d[1]) / 100;
    var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  });
  x.closePath();
  x.fillStyle = "rgba(14,127,214,.22)"; x.fill();
  x.strokeStyle = "#0e7fd6"; x.lineWidth = 2.5; x.stroke();
  x.fillStyle = dark ? "#cfe3f5" : "#334155";
  dims.forEach(function(d, i){
    var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    var px = cx + Math.cos(a) * (R + 22), py = cy + Math.sin(a) * (R + 22);
    x.fillText(d[0] + " " + (d[1] == null ? "—" : d[1]), px, py + 7);
  });
}
function drawPie(cv, items){
  if (!cv) return;
  var x = cv.getContext("2d"), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 6;
  var total = items.reduce(function(a, b){ return a + b.val; }, 0);
  x.clearRect(0, 0, W, H);
  if (!total){ x.strokeStyle = "#888"; x.lineWidth = 18; x.beginPath(); x.arc(cx, cy, R - 9, 0, Math.PI * 2); x.stroke(); return; }
  var a0 = -Math.PI / 2;
  items.forEach(function(it, i){
    var a1 = a0 + it.val / total * Math.PI * 2;
    x.fillStyle = PIE_COLORS[i % PIE_COLORS.length];
    x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, R, a0, a1); x.closePath(); x.fill();
    a0 = a1;
  });
  var dark = document.documentElement.getAttribute("data-theme") !== "light";
  x.fillStyle = dark ? "#0d1526" : "#ffffff";
  x.beginPath(); x.arc(cx, cy, R * 0.52, 0, Math.PI * 2); x.fill();
}
function drawAllCharts(root, p){
  var navCv = root.querySelector(".mc-nav");
  var beatEl = root.querySelector(".mc-beat");
  var navCard = (navCv && navCv.closest(".mc-card")) ? navCv.closest(".mc-card") : root;
  var benchNameEl = navCard.querySelector(".mc-bench-name");
  var cur = { range:"all", bench:(benchListOf(p)[0] || {}).id, cross:null };
  var lvMine = navCard.querySelector(".mc-lv-mine"), lvBench = navCard.querySelector(".mc-lv-bench"), readEl = navCard.querySelector(".mc-navread");
  function pctTxt(v){ return (v >= 0 ? "+" : "") + v.toFixed(2) + "%"; }
  function renderNav(){
    var bd = benchDefOf(p, cur.bench);
    var r = drawNavRange(navCv, p, cur.range, cur.bench, cur.cross);
    if (benchNameEl) benchNameEl.textContent = bd.name;
    if (r.missing){
      if (beatEl) beatEl.textContent = "走势暂缺（行情拉不到）";
      if (lvMine) lvMine.textContent = ""; if (lvBench) lvBench.textContent = "";
      if (readEl){ readEl.classList.remove("on"); readEl.textContent = ""; }
      return;
    }
    var ci = (cur.cross != null && cur.cross >= 0 && cur.cross < r.navR.length) ? cur.cross : null;
    var mVal = ci != null ? r.navR[ci] - 100 : r.mine;
    var bVal = ci != null ? r.benchR[ci] - 100 : r.bench;
    if (lvMine){ lvMine.textContent = pctTxt(mVal); lvMine.className = "mc-lv-mine " + (mVal >= 0 ? "mc-up" : "mc-dn"); }
    if (lvBench){ lvBench.textContent = pctTxt(bVal); lvBench.className = "mc-lv-bench " + (bVal >= 0 ? "mc-up" : "mc-dn"); }
    if (readEl){
      if (ci != null){ readEl.classList.add("on"); readEl.textContent = r.dates[ci] + " · 我的收益 " + pctTxt(mVal) + " · " + bd.name + " " + pctTxt(bVal); }
      else { readEl.classList.remove("on"); readEl.textContent = ""; }
    }
    if (beatEl){
      var d = r.mine - r.bench;
      beatEl.innerHTML = "本段收益 <span class=\"" + (r.mine >= 0 ? "mc-up" : "mc-dn") + "\">" + pctTxt(r.mine) + "</span> · " + esc(bd.name) + " " + pctTxt(r.bench) + " · " + (d >= 0 ? "跑赢 " : "跑输 ") + Math.abs(d).toFixed(2) + "%";
    }
  }
  function setRange(rangeKey, btn){
    cur.range = rangeKey; cur.cross = null;
    navCard.querySelectorAll(".mc-tab").forEach(function(b){ b.classList.toggle("on", b === btn); });
    renderNav();
  }
  var tabs = navCard.querySelectorAll(".mc-tab[data-range]");
  tabs.forEach(function(b){
    b.addEventListener("click", function(){ setRange(b.getAttribute("data-range"), b); });
  });
  navCard.querySelectorAll(".mc-bench").forEach(function(b){
    b.addEventListener("click", function(){
      cur.bench = b.getAttribute("data-bench"); cur.cross = null;
      navCard.querySelectorAll(".mc-bench").forEach(function(x){ x.classList.toggle("on", x === b); });
      renderNav();
      loadSeries(p, cur.bench).then(function(){ renderNav(); });
    });
  });
  /* 十字线:手指拖动按位置取点,松手保持,点卡片空白处清除(照K线十字手感) */
  if (navCv){
    function crossAt(clientX){
      var rect = navCv.getBoundingClientRect(); if (!rect.width) return;
      var r0 = drawNavRange(navCv, p, cur.range, cur.bench, null);
      if (r0.missing || !r0.navR.length) return;
      var frac = (clientX - rect.left) / rect.width;
      var idx = Math.round(frac * (r0.navR.length - 1));
      cur.cross = Math.max(0, Math.min(r0.navR.length - 1, idx));
      renderNav();
    }
    navCv.addEventListener("pointerdown", function(e){ crossAt(e.clientX); });
    navCv.addEventListener("pointermove", function(e){ if (e.buttons) crossAt(e.clientX); });
    navCard.addEventListener("click", function(e){
      if (cur.cross != null && e.target !== navCv && !e.target.closest(".mc-tab") && !e.target.closest(".mc-bench")){ cur.cross = null; renderNav(); }
    });
  }
  loadSeries(p, cur.bench).then(function(ser){
    renderNav(); drawPosChart(root.querySelector(".mc-pos"), p);
    if (ser){
      root.querySelectorAll("[data-mcdd]").forEach(function(el){ el.textContent = ser.dd == null ? "暂缺" : "-" + ser.dd.toFixed(1) + "%"; });
      root.querySelectorAll("[data-mcdd2]").forEach(function(el){ el.textContent = ser.dd == null ? "暂缺" : ser.dd.toFixed(1); });
      root.querySelectorAll("[data-mcavg]").forEach(function(el){ el.textContent = ser.avgPos == null ? "暂缺" : ser.avgPos.toFixed(1) + "%"; });
      var sc2 = scoreOf(p, p.start);
      root.querySelectorAll("[data-mcscore]").forEach(function(el){ el.textContent = sc2.total == null ? "暂缺" : sc2.total; });
      drawRadar(root.querySelector(".mc-radar"), sc2);
      updateMonthlyUI(root, p);
    }
  });
  if (tabs.length) setRange("all", tabs[tabs.length - 1]);
  drawPosChart(root.querySelector(".mc-pos"), p);
  drawRadar(root.querySelector(".mc-radar"), scoreOf(p, p.start));
  var sp = symPnlOf(p);
  var stockItems = Object.keys(sp).filter(function(k){ return sp[k] > 0; }).sort(function(a, b){ return sp[b] - sp[a]; })
    .map(function(k){ return { label:PRICES[k].name, val:Math.round(sp[k]) }; });
  drawPie(root.querySelector(".mc-pie-stock"), stockItems);
  var srcMap = {};
  p.holds.forEach(function(h){ var pr = PRICES[h.sym]; if (pr && pr.px > 0) srcMap[pr.ind || "未分类"] = (srcMap[pr.ind || "未分类"] || 0) + h.qty * pr.px; });
  var srcItems = Object.keys(srcMap).sort(function(a, b){ return srcMap[b] - srcMap[a]; })
    .map(function(k){ return { label:k, val:Math.round(srcMap[k]) }; });
  drawPie(root.querySelector(".mc-pie-src"), srcItems);
}
/* 对比指数单选行（A股6个/美股3个，默认第一个） */
function benchRowHTML(p){
  var L = benchListOf(p);
  return '<div class="mc-benchrow"><span class="mc-benchlbl">对比指数：</span><div class="mc-benchs">'
    + L.map(function(b, i){ return '<button type="button" class="mc-bench' + (i === 0 ? " on" : "") + '" data-bench="' + b.id + '">' + esc(b.name) + '</button>'; }).join("")
    + '</div></div>';
}
/* ---------- 战绩页内容（自己/好友共用，好友只读） ---------- */
function statsHTML(p, withForm){
  var s = statsOf(p), ser = seriesOf(p), sc = scoreOf(p), m = monthlyOf(p);
  var hv = s.hv;
  var curYM = todayStr().slice(0, 7);
  var _navM = monthlyNavOf(p), _navCell = _navM[curYM];
  var decPnl = _navCell ? _navCell.pnl : null, decRate = _navCell ? _navCell.rate : null; /* 月收益净值口径没拉到显—,不拿已平仓口径顶替 */
  var _dInfo = dayPnlInfo(p), dPnl = _dInfo.pnl, dRate = (dPnl != null && s.total != null && (s.total - dPnl)) ? dPnl / (s.total - dPnl) * 100 : null, dLbl = _dInfo.nonTrade ? "当日盈亏（非交易时段）" : "当日盈亏";
  function rcls(v){ return v == null ? "" : (v >= 0 ? "mc-up" : "mc-dn"); }
  function rpct(v){ return v == null || !isFinite(v) ? "—" : (v >= 0 ? "+" : "") + v.toFixed(2) + "%"; }
  /* 1. 收益战绩头 */
  var h = (withForm && p.ware === "U" ? '<div class="mc-assetcard"><div class="mc-ac-top"><div><div class="mc-ac-lbl">总资产（美元） <button type="button" class="mc-eye" data-mceye="1" aria-label="隐藏金额">' + (MC_HIDEAMT ? "🙈" : "👁") + '</button></div><div class="mc-ac-big">' + fmtOrMiss(s.total) + '</div></div><div class="mc-ac-right"><div class="mc-ac-lbl">可用资金</div><div class="v">' + fmt(p.cash) + '</div></div></div>'
    + '<div class="mc-ac-row3"><div><div class="mc-ac-lbl">总市值</div><div class="v">' + fmtOrMiss(hv) + '</div></div><div><div class="mc-ac-lbl">总盈亏</div><div class="v">' + (s.pnl == null ? "暂缺" : sgn(s.pnl)) + '</div></div><div><div class="mc-ac-lbl">' + dLbl + '</div><div class="v">' + (dPnl == null ? "暂缺" : sgn(dPnl)) + '</div></div></div>'
    + '<div class="mc-ac-note">美股仓本金 ' + startTxt(p) + ' · 收益率 ' + rpct(s.rate) + ' · 美股暂不计费</div></div>'
    + '<div class="mc-sec">收益战绩</div><div class="mc-card">' : withForm ? '<div class="mc-assetcard"><div class="mc-ac-top"><div><div class="mc-ac-lbl">总资产（元） <button type="button" class="mc-eye" data-mceye="1" aria-label="隐藏金额">' + (MC_HIDEAMT ? "🙈" : "👁") + '</button></div><div class="mc-ac-big">' + (s.total == null ? "暂缺" : fmt2(s.total)) + '</div></div><div class="mc-ac-right"><div class="mc-ac-lbl">可用资金</div><div class="v">' + fmt2(p.cash) + '</div></div></div>'
    + '<div class="mc-ac-row3"><div><div class="mc-ac-lbl">总市值</div><div class="v">' + (hv == null ? "暂缺" : fmt2(hv)) + '</div></div><div><div class="mc-ac-lbl">总盈亏</div><div class="v">' + (s.pnl == null ? "暂缺" : sgn2(s.pnl)) + '</div></div><div><div class="mc-ac-lbl">' + dLbl + '</div><div class="v">' + (dPnl == null ? "暂缺" : sgn2(dPnl)) + '</div></div></div>'
    + '<div class="mc-ac-note">本金 ' + startTxt(p) + ' · 收益率 ' + rpct(s.rate) + '</div></div>'
    + '<div class="mc-sec">收益战绩</div><div class="mc-card">' : '<div class="mc-sec" style="margin-top:2px">收益战绩</div><div class="mc-card">')
    + '<div class="mc-rate3">'
    + '<div class="mc-hero"><div class="mc-lbl">总收益率</div><div class="rv ' + rcls(s.rate) + '">' + rpct(s.rate) + '</div><div class="ra">' + (s.pnl == null ? "暂缺" : sgn(s.pnl) + ' ' + (p.ccy || "元")) + '</div></div>'
    + '<div><div class="mc-lbl">月收益率</div><div class="rv ' + rcls(decRate) + '" data-mcmonrate>' + rpct(decRate) + '</div><div class="ra" data-mcmonpnl>' + (decPnl == null ? "—" : sgn(decPnl) + ' ' + (p.ccy || "元")) + '</div></div>'
    + '<div><div class="mc-lbl">日收益率' + (_dInfo.nonTrade ? "（非交易时段）" : "") + '</div><div class="rv ' + rcls(dRate) + '">' + rpct(dRate) + '</div><div class="ra">' + (dPnl == null ? "暂缺" : sgn(dPnl) + ' ' + (p.ccy || "元")) + '</div></div></div>'
    + '<div class="mc-smalline">净资产 ' + fmtOrMiss(s.total) + ' ' + (p.ccy || "元") + ' · 总资产 ' + fmtOrMiss(s.total) + ' ' + (p.ccy || "元") + ' · 现金 ' + fmt(p.cash) + ' ' + (p.ccy || "元") + ' · 持仓市值 ' + fmtOrMiss(hv) + ' ' + (p.ccy || "元") + ' · 仓位 ' + pctOrDash(ser.curPos) + ' · ' + (p.ware === "U" ? "美股仓本金 " : "A股仓本金 ") + startTxt(p) + '</div>'
    + '<div class="mc-grid" style="margin-top:10px">'
    + '<div class="mc-cell"><div class="mc-lbl">胜率（已平仓）</div><div class="v">' + pctOrDash(s.winRate) + '</div></div>'
    + '<div class="mc-cell"><div class="mc-lbl">平均每笔收益</div><div class="v">' + sgnOrDash(s.avg) + '</div></div>'
    + '<div class="mc-cell"><div class="mc-lbl">最大单笔赚</div><div class="v mc-up">' + sgnOrDash(s.maxWin) + '</div></div>'
    + '<div class="mc-cell"><div class="mc-lbl">最大单笔亏</div><div class="v mc-dn">' + sgnOrDash(s.maxLoss) + '</div></div>'
    + '<div class="mc-cell"><div class="mc-lbl">平均持有天数</div><div class="v">' + (s.avgDays == null ? "—" : s.avgDays.toFixed(1) + ' 天') + '</div></div>'
    + '<div class="mc-cell"><div class="mc-lbl">已平仓笔数</div><div class="v">' + s.n + ' 笔</div></div></div>'
    + '<div style="margin-top:10px">' + ["美股","A股"].map(function(mm){ var d = s.mk[mm] || {n:0,w:0,p:0}; return '<div class="mc-mkt"><span>' + mm + '</span><span>胜率 ' + (d.n ? (d.w / d.n * 100).toFixed(0) + "%" : "—") + ' · ' + d.n + ' 笔</span><span class="' + rcls(d.p) + '">' + sgn(d.p) + '</span></div>'; }).join("") + '</div>'
    + '</div>';
  /* 2. 持仓 */
  h += '<div class="mc-sec">持仓</div><div class="mc-card">'
    + '<div class="mc-hold3-head"><span>股票/市值</span><span>持仓/可用</span><span>现价/成本</span><span>总盈亏</span></div>'
    + (p.holds.length ? p.holds.map(function(hd){ var pr = PRICES[hd.sym], _px = priceOf(hd.sym), f = _px > 0 ? (_px - hd.cost) * hd.qty : null, pc = (_px > 0 && hd.cost > 0) ? (_px / hd.cost - 1) * 100 : null;
        return '<div class="mc-hold3' + (withForm ? ' mc-hold3-tog' : '') + '"' + (withForm ? ' data-mcholdtog="' + esc(hd.sym) + '" aria-expanded="false"' : '') + '><div class="mc-hold3-row"><div class="mc-h3c mc-h3name"><span class="mc-h3t">' + mcMktBadge(hd.sym) + '<b>' + esc(pr.name) + '</b>' + (withForm ? '<span class="mc-holdarr">›</span>' : '') + '</span><span class="mc-h3b">' + (_px > 0 ? fmtWan(hd.qty * _px) : "暂缺") + '</span></div><div class="mc-h3c"><span class="mc-h3t">' + qtyTxt(hd.qty) + '</span><span class="mc-h3b">' + qtyTxt(hd.qty) + '</span></div><div class="mc-h3c"><span class="mc-h3t">' + (_px > 0 ? fmtPx(_px) : "暂缺") + '</span><span class="mc-h3b">' + (Math.round(hd.cost * 100) / 100) + '</span></div><div class="mc-h3c ' + rcls(f) + '"><span class="mc-h3t"><b>' + (f == null ? "暂缺" : sgn(f)) + '</b></span><span class="mc-h3b">' + (pc == null ? "—" : (pc >= 0 ? "+" : "") + pc.toFixed(1) + "%") + '</span></div></div>' + (withForm ? '<div class="mc-hold3-acts" hidden><button type="button" data-mcdetail="' + esc(hd.sym) + '">明细</button><button type="button" data-mcbuy="' + esc(hd.sym) + '">买入</button><button type="button" data-mcsell="' + esc(hd.sym) + '">卖出</button><button type="button" data-mcquote="' + esc(hd.sym) + '">看行情</button></div>' : '') + '</div>'; }).join("")
      : '<div class="mc-lbl" style="padding:10px 2px">暂无持仓</div>')
    + '</div>';
  /* 3. 最近调仓 */
  h += '<div class="mc-sec">最近调仓</div><div class="mc-card">'
    + '<div class="mc-th"><span>股名</span><span class="r">价格</span><span class="r">数量</span><span class="r">日期</span><span class="r">方向</span></div>'
    + recsTableHTML(p)
    + '<div class="mc-note">点任意一笔看历史交易详情（含费用）；分红行数量列为税后到账</div></div>';
  h += '<button type="button" class="mc-morebtn" data-mcmore aria-expanded="false">更多分析 <span class="mc-morearr">›</span></button><div class="mc-morebody" hidden>';
  if (withForm && p.divs && p.divs.length){
    var feeSum = (p.recs || []).reduce(function(a, r){ return a + (r.fee || 0); }, 0);
    var divLines = p.divs.map(function(dv){ return '<div class="mc-note">分红：' + esc(dv.date) + ' ' + esc((PRICES[dv.sym] || {}).name || dv.sym) + ' +' + fmt2(dv.gross) + ' 元（税后 ' + fmt2(dv.net) + ' 元计入现金，不算买卖笔数）</div>'; }).join("");
    h += '<div class="mc-sec">分红与对账</div><div class="mc-card">' + divLines
      + '<div class="mc-note">对账：买卖费用合计 ' + fmt2(feeSum) + ' 元（佣金万3/过户费万0.2/印花税卖出千1，买入成本含费摊入、卖出到账扣费）；总盈亏 ' + (s.pnl == null ? "暂缺" : sgn2(s.pnl)) + ' 元 = 现金 ' + fmt2(p.cash) + ' + 持仓市值 ' + (hv == null ? "暂缺" : fmt2(hv)) + ' − 本金 ' + fmt(p.start || START) + '。</div></div>';
  }
  /* 4. 收益走势 */
  h += '<div class="mc-sec">收益走势</div><div class="mc-card">'
    + '<div class="mc-tabs">'
    + '<button type="button" class="mc-tab" data-range="m0">本月</button>'
    + '<button type="button" class="mc-tab" data-range="m1">上月</button>'
    + '<button type="button" class="mc-tab" data-range="h6">近半年</button>'
    + '<button type="button" class="mc-tab" data-range="ytd">今年</button>'
    + '<button type="button" class="mc-tab on" data-range="all">全部</button></div>'
    + '<canvas class="mc-nav" width="700" height="300"></canvas>'
    + '<div class="mc-legend"><span class="lg-mine"><i></i>我的收益 <b class="mc-lv-mine"></b></span><span class="lg-bench"><i></i><span class="mc-bench-name">' + esc(benchListOf(p)[0].name) + '</span> <b class="mc-lv-bench"></b></span></div><div class="mc-navread"></div>'
    + benchRowHTML(p)
    + '<div class="mc-beat"></div>'
    + '<div class="mc-note">基准=所选指数同期涨跌，净值=总资产走势。</div></div>';
  /* 5. 仓位分析 */
  h += '<div class="mc-sec">仓位分析</div><div class="mc-card">'
    + '<div class="mc-row"><div><div class="mc-lbl">当前仓位</div><div style="font-size:20px;font-weight:900">' + pctOrDash(ser.curPos) + '</div></div>'
    + '<div><div class="mc-lbl">平均仓位</div><div style="font-size:20px;font-weight:900" data-mcavg>' + (ser.avgPos == null ? "暂缺" : ser.avgPos.toFixed(1) + "%") + '</div></div>'
    + '<div><div class="mc-lbl">最大回撤</div><div style="font-size:20px;font-weight:900" class="mc-dn" data-mcdd>' + (ser.missing || ser.dd == null ? "暂缺" : "-" + ser.dd.toFixed(1) + "%") + '</div></div></div>'
    + '<canvas class="mc-pos" width="700" height="300" style="margin-top:8px"></canvas>'
    + '<div class="mc-legend"><span><i style="background:#c9a24a"></i>我的仓位（近180天）</span></div></div>';
  /* 6. 能力分析 */
  h += '<div class="mc-sec">能力分析</div><div class="mc-card">'
    + '<div class="mc-score"><div><div class="mc-lbl">综合得分</div><div class="num" data-mcscore>' + (sc.total == null ? "暂缺" : sc.total) + '</div><div class="mc-lbl" style="margin-top:2px">满分 100</div></div>'
    + '<div class="mc-radar-wrap" style="flex:1"><canvas class="mc-radar" width="460" height="420"></canvas></div></div>'
    + '<div class="mc-note">得分口径（按战绩数据算）：收益能力=50+总收益率×1.8；选股能力=胜率；择时能力=平均持有越接近35天越高；风控能力=最大回撤（<span data-mcdd2>' + (sc.dd == null ? "暂缺" : sc.dd.toFixed(1)) + '</span>%）与最大单笔亏越小越高；稳定性=盈利月份占比。各维封顶98、保底5，综合=有数据项平均，缺项不计。</div></div>';
  /* 7. 月收益率格子(82净值口径:含浮盈,年份可切换) */
  var _mYears = monthYearsOf(p), _mYear = (MC_MONTH_YEAR && _mYears.indexOf(MC_MONTH_YEAR) >= 0) ? MC_MONTH_YEAR : todayStr().slice(0, 4);
  h += '<div class="mc-sec">月收益率</div><div class="mc-card">'
    + '<div class="mc-tabs">' + _mYears.map(function(y){ return '<button type="button" class="mc-tab' + (y === _mYear ? " on" : "") + '" data-mcyear="' + y + '">' + y + '年</button>'; }).join("") + '</div>'
    + '<div class="mc-months" data-mcmonths>' + monthsGridHTML(p, _mYear) + '</div>'
    + '<div class="mc-note">口径：月收益率 =（月末总资产 − 月初总资产）÷ 月初总资产，含持仓浮盈，按逐日总资产算；首月月初按本金 ' + fmt(p.start || START) + ' ' + (p.ccy || "元") + ' 算，当月月末用最新总资产；没数据的月份显示 —。</div></div>';
  /* 8. 个股盈亏饼图 + 来源分布 */
  var sp = symPnlOf(p);
  var stockPos = Object.keys(sp).filter(function(k){ return sp[k] > 0; }).sort(function(a, b){ return sp[b] - sp[a]; });
  var stockTot = stockPos.reduce(function(a, k){ return a + sp[k]; }, 0);
  var stockList = stockPos.map(function(k, i){ return '<div><i style="background:' + PIE_COLORS[i % PIE_COLORS.length] + '"></i>' + esc(PRICES[k].name) + ' <b class="mc-up">' + sgn(sp[k]) + '</b> · ' + (stockTot ? (sp[k] / stockTot * 100).toFixed(1) : "0") + '%</div>'; }).join("");
  var stockNeg = Object.keys(sp).filter(function(k){ return sp[k] < 0; }).sort(function(a, b){ return sp[a] - sp[b]; });
  if (stockNeg.length) stockList += stockNeg.map(function(k){ return '<div><i style="background:#888"></i>' + esc(PRICES[k].name) + ' <b class="mc-dn">' + sgn(sp[k]) + '</b></div>'; }).join("");
  var srcMap = {};
  p.holds.forEach(function(hd){ var pr = PRICES[hd.sym]; if (pr && pr.px > 0) srcMap[pr.ind || "未分类"] = (srcMap[pr.ind || "未分类"] || 0) + hd.qty * pr.px; });
  var srcKeys = Object.keys(srcMap).sort(function(a, b){ return srcMap[b] - srcMap[a]; });
  var srcTot = srcKeys.reduce(function(a, k){ return a + srcMap[k]; }, 0);
  var srcList = srcKeys.map(function(k, i){ return '<div><i style="background:' + PIE_COLORS[i % PIE_COLORS.length] + '"></i>' + esc(k) + ' · ' + (srcTot ? (srcMap[k] / srcTot * 100).toFixed(1) : "0") + '%</div>'; }).join("");
  var mktMap = {};
  p.holds.forEach(function(hd){ var pr = PRICES[hd.sym]; if (pr && pr.px > 0) mktMap[pr.mkt] = (mktMap[pr.mkt] || 0) + hd.qty * pr.px; });
  var mktList = Object.keys(mktMap).map(function(k){ return k + ' ' + (srcTot ? (mktMap[k] / srcTot * 100).toFixed(1) : "0") + '%'; }).join(" · ");
  h += '<div class="mc-sec">个股盈亏</div><div class="mc-card"><div class="mc-pierow"><canvas class="mc-pie mc-pie-stock" width="300" height="300"></canvas><div class="mc-pielist">' + (stockList || "暂无盈利股") + '</div></div>'
    + '<div class="mc-note">口径：每只股已平仓盈亏+持仓浮盈亏合计，饼图只分盈利部分，亏损股列在下方。</div></div>'
    + '<div class="mc-sec">来源分布（行业）</div><div class="mc-card"><div class="mc-pierow"><canvas class="mc-pie mc-pie-src" width="300" height="300"></canvas><div class="mc-pielist">' + (srcList || "暂无持仓") + '</div></div>'
    + '<div class="mc-note">按持仓市值算行业占比；市场分布：' + (mktList || "—") + '。</div></div>';
  /* 实时买卖说明（仅自己）：买卖在个股详情页价格下方，盘中按现价成交 */
  if (withForm){
    h += '<div class="mc-sec">实时买卖</div><div class="mc-card">'
      + '<div class="mc-lbl" style="line-height:1.7">买卖在<b>个股详情页底部买卖栏</b>的「买入/卖出」钮（贴底固定，不占K线）：盘中点下去按当时现价成交，成交价锁定不能改；停盘不能交易。持仓/现金在下单框里看，持仓表每行也有「卖出」快捷钮。</div>'
      + '<div class="mc-lbl" style="margin-top:8px">' + esc((W() && W().marketStatus) ? W().marketStatus() : "") + '</div>'
      + '</div>';
  }
  /* 9. 投资动态（全部成交+分红，默认5条可展开；自己的可删，只隐藏展示不动账） */
  var dynRows = dynListOf(p).map(function(d){
    if (d.div){ var dv = d.div; return '<div class="mc-rec"><span class="mc-tag">分红</span><span>' + esc(dv.date) + ' ' + mcMktBadge(dv.sym) + esc(PRICES[dv.sym].name) + ' 分红到账 +' + fmt(dv.gross) + '（税后 ' + fmt(dv.net) + '）</span>' + (withForm && dv.id != null ? '<button type="button" class="mc-feeddel" data-mchide="' + dv.id + '">删除</button>' : '') + '</div>'; }
    var r = d.r;
    return '<div class="mc-rec" data-mctidx="' + d.idx + '"><span class="mc-tag">' + esc(r.side) + '</span><span>' + esc(r.date) + ' ' + mcMktBadge(r.sym) + esc(PRICES[r.sym].name) + ' ' + r.px + ' × ' + qtyTxt(r.qty) + '</span><span style="margin-left:auto" class="' + (r.pnl == null ? "" : rcls(r.pnl)) + '">' + (r.pnl == null ? "" : sgn(r.pnl)) + '</span>' + (withForm && r.id != null ? '<button type="button" class="mc-feeddel" data-mchide="' + r.id + '">删除</button>' : '') + '</div>';
  });
  h += '<div class="mc-sec">投资动态</div><div class="mc-card">' + dynWrapHTML(dynRows) + '</div>';
  h += '</div>';
  return h;
}
/* ---------- 别人看精简版（照别家第二张图：摘要+持仓+调仓+通知钮+走势+风格雷达+选股分布+动态流） ---------- */
/* 投资风格档位（样板按股本/风格映射，正式版按真实市值与估值算）：[市值档 0大盘/1中盘/2小盘, 风格档 0价值/1平衡/2成长] */
var STYLE_MAP = { "CRCL":[1,2], "NVDA":[0,2], "600519":[0,0], "000651":[1,0], "002242":[2,0], "600993":[2,0] };
function styleOf(p){
  var grid = [[0,0,0],[0,0,0],[0,0,0]], tot = 0, unclass = 0, pxMissing = 0;
  p.holds.forEach(function(hd){
    var px = priceOf(hd.sym); if (!(px > 0)){ pxMissing++; return; }
    var v = hd.qty * px, st = STYLE_MAP[hd.sym];
    if (!st){ unclass += v; return; } /* 表外不默认中盘平衡,记未分类不编 */
    grid[st[0]][st[1]] += v; tot += v;
  });
  var caps = ["大盘","中盘","小盘"], styles = ["价值","平衡","成长"], best = [1,1], bv = -1;
  for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++){
    var sh = tot ? grid[i][j] / tot : 0;
    if (sh > bv){ bv = sh; best = [i, j]; }
  }
  var label = !p.holds.length ? "暂无持仓" : (tot ? (caps[best[0]] + styles[best[1]]) : (unclass ? "未分类" : "暂缺"));
  return { grid:grid, tot:tot, unclass:unclass, pxMissing:pxMissing, caps:caps, styles:styles, best:best, label:label };
}
function statsHTMLFriend(p){
  var s = statsOf(p), ser = seriesOf(p), sc = scoreOf(p), m = monthlyOf(p);
  var curYM = todayStr().slice(0, 7);
  var _navM = monthlyNavOf(p), _navCell = _navM[curYM];
  var decPnl = _navCell ? _navCell.pnl : null, decRate = _navCell ? _navCell.rate : null; /* 月收益净值口径没拉到显—,不拿已平仓口径顶替 */
  var _dInfo = dayPnlInfo(p), dPnl = _dInfo.pnl, dRate = (dPnl != null && s.total != null && (s.total - dPnl)) ? dPnl / (s.total - dPnl) * 100 : null, dLbl = _dInfo.nonTrade ? "当日盈亏（非交易时段）" : "当日盈亏";
  function rcls(v){ return v == null ? "" : (v >= 0 ? "mc-up" : "mc-dn"); }
  function rpct(v){ return v == null || !isFinite(v) ? "—" : (v >= 0 ? "+" : "") + v.toFixed(2) + "%"; }
  /* 1. 收益战绩摘要（不带现金明细） */
  var h = '<div class="mc-sec" style="margin-top:2px">收益战绩</div><div class="mc-card">'
    + '<div class="mc-rate3">'
    + '<div class="mc-hero"><div class="mc-lbl">总收益率</div><div class="rv ' + rcls(s.rate) + '">' + rpct(s.rate) + '</div><div class="ra">' + (s.pnl == null ? "暂缺" : sgn(s.pnl) + ' ' + (p.ccy || "元")) + '</div></div>'
    + '<div><div class="mc-lbl">月收益率</div><div class="rv ' + rcls(decRate) + '" data-mcmonrate>' + rpct(decRate) + '</div><div class="ra" data-mcmonpnl>' + (decPnl == null ? "—" : sgn(decPnl) + ' ' + (p.ccy || "元")) + '</div></div>'
    + '<div><div class="mc-lbl">日收益率' + (_dInfo.nonTrade ? "（非交易时段）" : "") + '</div><div class="rv ' + rcls(dRate) + '">' + rpct(dRate) + '</div><div class="ra">' + (dPnl == null ? "暂缺" : sgn(dPnl) + ' ' + (p.ccy || "元")) + '</div></div></div>'
    + '<div class="mc-smalline">净资产 ' + fmtOrMiss(s.total) + ' ' + (p.ccy || "元") + ' · 仓位 ' + pctOrDash(ser.curPos) + ' · 胜率 ' + pctOrDash(s.winRate) + ' · 已平仓 ' + s.n + ' 笔 · 最大回撤 <span data-mcdd>' + (ser.missing || ser.dd == null ? "暂缺" : "-" + ser.dd.toFixed(1) + "%") + '</span> · ' + (p.ware === "U" ? "美股仓本金 " : "A股仓本金 ") + startTxt(p) + '</div>'
    + '</div>';
  /* 2. 持仓 */
  h += '<div class="mc-sec">持仓</div><div class="mc-card">'
    + '<div class="mc-hold3-head"><span>股票/市值</span><span>持仓/可用</span><span>现价/成本</span><span>总盈亏</span></div>'
    + (p.holds.length ? p.holds.map(function(hd){ var pr = PRICES[hd.sym], _px = priceOf(hd.sym), f = _px > 0 ? (_px - hd.cost) * hd.qty : null, pc = (_px > 0 && hd.cost > 0) ? (_px / hd.cost - 1) * 100 : null;
        return '<div class="mc-hold3 mc-hold3-ro"><div class="mc-hold3-row"><div class="mc-h3c mc-h3name"><span class="mc-h3t">' + mcMktBadge(hd.sym) + '<b>' + esc(pr.name) + '</b></span><span class="mc-h3b">' + (_px > 0 ? fmtWan(hd.qty * _px) : "暂缺") + '</span></div><div class="mc-h3c"><span class="mc-h3t">' + qtyTxt(hd.qty) + '</span><span class="mc-h3b">' + qtyTxt(hd.qty) + '</span></div><div class="mc-h3c"><span class="mc-h3t">' + (_px > 0 ? fmtPx(_px) : "暂缺") + '</span><span class="mc-h3b">' + (Math.round(hd.cost * 100) / 100) + '</span></div><div class="mc-h3c ' + rcls(f) + '"><span class="mc-h3t"><b>' + (f == null ? "暂缺" : sgn(f)) + '</b></span><span class="mc-h3b">' + (pc == null ? "—" : (pc >= 0 ? "+" : "") + pc.toFixed(1) + "%") + '</span></div></div></div>'; }).join("")
      : '<div class="mc-lbl" style="padding:10px 2px">暂无持仓</div>')
    + '</div>';
  /* 3. 最近调仓（调仓通知只留页头关注钮，不再重复蓝钮） */
  h += '<div class="mc-sec">最近调仓</div><div class="mc-card">'
    + '<div class="mc-th"><span>股名</span><span class="r">价格</span><span class="r">数量</span><span class="r">日期</span><span class="r">方向</span></div>'
    + recsTableHTML(p)
    + '<div class="mc-note">点任意一笔看历史交易详情（含费用）；分红行数量列为税后到账</div>'
    + '</div>';
  h += '<button type="button" class="mc-morebtn" data-mcmore aria-expanded="false">更多分析 <span class="mc-morearr">›</span></button><div class="mc-morebody" hidden>';
  /* 4. 收益走势 */
  h += '<div class="mc-sec">收益走势</div><div class="mc-card">'
    + '<div class="mc-tabs">'
    + '<button type="button" class="mc-tab" data-range="m0">本月</button>'
    + '<button type="button" class="mc-tab" data-range="m1">上月</button>'
    + '<button type="button" class="mc-tab" data-range="h6">近半年</button>'
    + '<button type="button" class="mc-tab" data-range="ytd">今年</button>'
    + '<button type="button" class="mc-tab on" data-range="all">全部</button></div>'
    + '<canvas class="mc-nav" width="700" height="300"></canvas>'
    + '<div class="mc-legend"><span class="lg-mine"><i></i>他的收益 <b class="mc-lv-mine"></b></span><span class="lg-bench"><i></i><span class="mc-bench-name">' + esc(benchListOf(p)[0].name) + '</span> <b class="mc-lv-bench"></b></span></div><div class="mc-navread"></div>'
    + benchRowHTML(p)
    + '<div class="mc-beat"></div>'
    + '<div class="mc-note">基准=所选指数同期涨跌，净值=总资产走势。</div></div>';
  /* 5. 能力分析（投资风格 + 雷达） */
  var sty = styleOf(p), styleHtml = "", styleNote = "";
  if (!p.holds.length) styleHtml = '<div class="mc-styleone">暂无持仓</div>';
  else if (p.holds.length === 1) styleHtml = '<div class="mc-styleone">持仓集中：' + esc(sty.label) + '（1只）</div>';
  else {
    var gridHtml = "";
    for (var i = 0; i < 3; i++){
      for (var j = 0; j < 3; j++){
        var sh = sty.tot ? sty.grid[i][j] / sty.tot : 0, hot = (sty.best[0] === i && sty.best[1] === j && sty.tot > 0);
        gridHtml += '<div class="mc-stylecell' + (hot ? " hot" : "") + (sh <= 0 ? " zero" : "") + '">' + (sh * 100).toFixed(1) + '%</div>';
      }
      gridHtml += '<div class="mc-stylerow">' + sty.caps[i] + '</div>';
    }
    styleHtml = '<div class="mc-stylegrid">' + gridHtml + '</div>'
      + '<div class="mc-stylecols"><span>价值</span><span>平衡</span><span>成长</span><span></span></div>';
    styleNote = '<div class="mc-note">口径：按已分类持仓市值加权落到市值档×风格档九格，数字为该格占比' + (sty.unclass ? "；未分类持仓市值 " + fmt(sty.unclass) + " 未计入九格" : "") + (sty.pxMissing ? "；现价暂缺的持仓未计入" : "") + '。</div>';
  }
  h += '<div class="mc-sec">能力分析</div><div class="mc-card">'
    + '<div style="font-weight:800;font-size:14.5px">投资风格：' + esc(sty.label) + '</div>'
    + styleHtml + styleNote
    + '<div class="mc-score" style="margin-top:12px"><div><div class="mc-lbl">综合得分</div><div class="num" data-mcscore>' + (sc.total == null ? "暂缺" : sc.total) + '</div><div class="mc-lbl" style="margin-top:2px">满分 100</div></div>'
    + '<div class="mc-radar-wrap" style="flex:1"><canvas class="mc-radar" width="460" height="420"></canvas></div></div>'
    + '<div class="mc-note">得分口径（按战绩数据算）：收益能力=50+总收益率×1.8；选股能力=胜率；择时能力=平均持有越接近35天越高；风控能力=最大回撤（<span data-mcdd2>' + (sc.dd == null ? "暂缺" : sc.dd.toFixed(1)) + '</span>%）与最大单笔亏越小越高；稳定性=盈利月份占比。各维封顶98、保底5，综合=有数据项平均，缺项不计。</div></div>';
  /* 6. 选股分布（一张饼，不堆叠） */
  var srcMap = {};
  p.holds.forEach(function(hd){ var pr = PRICES[hd.sym]; if (pr && pr.px > 0) srcMap[pr.ind || "未分类"] = (srcMap[pr.ind || "未分类"] || 0) + hd.qty * pr.px; });
  var srcKeys = Object.keys(srcMap).sort(function(a, b){ return srcMap[b] - srcMap[a]; });
  var srcTot = srcKeys.reduce(function(a, k){ return a + srcMap[k]; }, 0);
  var srcList = srcKeys.map(function(k, i2){ return '<div><i style="background:' + PIE_COLORS[i2 % PIE_COLORS.length] + '"></i>' + esc(k) + ' · ' + (srcTot ? (srcMap[k] / srcTot * 100).toFixed(1) : "0") + '%</div>'; }).join("");
  h += '<div class="mc-sec">选股分布</div><div class="mc-card">'
    + '<div class="mc-tabs"><button type="button" class="mc-tab on" data-mcseltab="行业">行业</button><button type="button" class="mc-tab" data-mcseltab="市值">市值</button><button type="button" class="mc-tab" data-mcseltab="市盈率">市盈率</button></div>'
    + '<div class="mc-pierow"><canvas class="mc-pie mc-pie-src" width="300" height="300"></canvas><div class="mc-pielist">' + (srcList || "暂无持仓") + '</div></div>'
    + '<div class="mc-note">按持仓市值算行业占比。</div></div>';
  /* 7. 投资动态流（全部成交+分红合并，默认5张可展开；无评论/赞假计数） */
  var feedCards = dynListOf(p).map(function(d){
    if (d.div){ var dv = d.div, prd = PRICES[dv.sym];
      return '<div class="mc-feedcard"><div class="mc-fhead">' + mcAvHTML(p, 38)
        + '<div><div style="font-weight:800;font-size:14.5px">' + esc(p.name) + '</div><div class="mc-lbl">' + esc(dv.date) + ' · 模拟仓分红</div></div></div>'
        + '<div class="mc-feedtx">' + mcMktBadge(dv.sym) + esc(prd.name) + ' 分红到账 +' + fmt(dv.gross) + '（税后 ' + fmt(dv.net) + '） #模拟仓#</div></div>';
    }
    var r = d.r, pr = PRICES[r.sym], _px2 = priceOf(r.sym), chg = (_px2 > 0 && r.px > 0) ? (_px2 / r.px - 1) * 100 : null;
    var just = "";
    if (r.date === todayStr()){
      var _tm = /^(\d{1,2}):(\d{2})/.exec(r.time || "");
      if (_tm){ var _mins = (new Date().getHours() * 60 + new Date().getMinutes()) - (+_tm[1] * 60 + +_tm[2]); just = (_mins >= 0 && _mins < 60) ? "刚刚" : "今天"; }
      else just = "今天"; /* 没时刻不冒充刚刚 */
    } else if (daysAgoOf(r.date, null) === 1) just = "昨天";
    var txPre = (r.side === "买入" ? (just + "买入了 ") : (just + "卖出了 ")), txPost = pr.name + "（" + r.px + " × " + r.qty + "）" + (r.pnl != null ? "，这笔盈亏 " + sgn(r.pnl) : "") + " #模拟仓#";
    return '<div class="mc-feedcard"><div class="mc-fhead">' + mcAvHTML(p, 38)
      + '<div><div style="font-weight:800;font-size:14.5px">' + esc(p.name) + '</div><div class="mc-lbl">' + esc(r.date) + ' · 模拟仓调仓</div></div></div>'
      + '<div class="mc-feedtx">' + esc(txPre) + mcMktBadge(r.sym) + esc(txPost) + '</div>'
      + '<div class="mc-feedstock" data-mctidx="' + d.idx + '">' + mcMktBadge(r.sym) + '<b>' + esc(pr.name) + '</b> ' + esc(r.sym) + ' · ' + esc(pr.mkt) + '<br>调仓价 ' + r.px + ' · 目前 ' + (_px2 > 0 ? _px2 : "暂缺") + ' · 调仓以来 <span class="' + rcls(chg) + '">' + (chg == null ? "—" : (chg >= 0 ? "+" : "") + chg.toFixed(1) + "%") + '</span></div></div>';
  });
  h += '<div class="mc-sec">投资动态</div>' + dynWrapHTML(feedCards);
  h += '</div>';
  return h;
}
function bindFriendExtra(box, p){
  box.querySelectorAll("[data-mcseltab]").forEach(function(b){
    b.addEventListener("click", function(){
      if (b.getAttribute("data-mcseltab") !== "行业") toast("暂只提供行业分布");
    });
  });
  bindDynMore(box);
}
function bindMore(box){
  box.querySelectorAll("[data-mcmore]").forEach(function(b){
    b.addEventListener("click", function(){
      var body = b.nextElementSibling, open = body.hidden;
      body.hidden = !open;
      b.classList.toggle("on", open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.firstChild.textContent = open ? "收起分析 " : "更多分析 ";
    });
  });
}
/* ---------- 历史交易详情页(照图:费用明细+上一条/下一条) ---------- */
var MC_TRADE = null;
function tradeFee(rec){ if (rec.fee != null) return { comm: rec.comm || 0, trans: rec.trans || 0, stamp: rec.stamp || 0, total: rec.fee }; var pr = PRICES[rec.sym]; var mkt = pr ? pr.mkt : (/^\d{6}$/.test(rec.sym) ? "A股" : "美股"); return feeOf(r2(rec.px * rec.qty), rec.side === "买入" ? "buy" : "sell", mkt); }
function openTrade(p, idx){ MC_TRADE = { p:p, idx:idx }; renderTrade(); var pg = $("mc-trade-page"); pg.hidden = false; pg.scrollTop = 0; backPush(closeTrade); }
function closeTrade(){ var pg = $("mc-trade-page"); if (pg) pg.hidden = true; MC_TRADE = null; backRemove(closeTrade); }
function renderTrade(){
  if (!MC_TRADE) return;
  var p = MC_TRADE.p, idx = MC_TRADE.idx, rec = p.recs[idx];
  MC_MASK = MC_HIDEAMT && isSelfAcct(p.acct);
  var box = $("mc-trade-body"); if (!box || !rec) return;
  var pr = PRICES[rec.sym] || { name:rec.sym, mkt:"" };
  var amt = r2(rec.px * rec.qty), fee = tradeFee(rec), buy = rec.side === "买入";
  function row(k, v){ return '<div class="mc-td-row"><span>' + k + '</span><b>' + v + '</b></div>'; }
  box.innerHTML = '<div class="mc-td-head"><div><div class="mc-td-name">' + esc(pr.name) + '</div><div class="mc-td-code">' + esc(rec.sym) + '</div></div>'
    + '<div class="mc-td-side" style="color:' + (buy ? "var(--up-t,#e5322d)" : "#3b82f6") + '">' + esc(rec.side) + '</div></div>'
    + row("成交日期", esc(rec.date)) + row("成交时间", esc(rec.time || "—"))
    + row("成交价格", rec.px) + row("成交数量", qtyTxt(rec.qty)) + row("成交金额", fmt(amt))
    + row("佣金", MC_MASK ? "****" : fee.comm.toFixed(2)) + row("过户费", MC_MASK ? "****" : fee.trans.toFixed(2)) + row("印花税", MC_MASK ? "****" : fee.stamp.toFixed(2))
    + row("费用合计", MC_MASK ? "****" : fee.total.toFixed(2))
    + row(buy ? "实际扣款" : "实际到账", fmt(buy ? amt + fee.total : amt - fee.total))
    + (rec.pnl != null ? row("本笔盈亏", sgn(rec.pnl)) : "")
    + '<div class="mc-note">' + (pr.mkt === "美股" ? "美股暂不计费。" : "A股费用：佣金万3（最低5元）、过户费万0.2、印花税卖出千1（买入不收）。") + '</div>'
    + '<div class="mc-td-nav"><button type="button" id="mc-td-prev">上一条</button><button type="button" id="mc-td-next">下一条</button></div>';
  var pv = $("mc-td-prev"), nx = $("mc-td-next");
  pv.disabled = idx <= 0; nx.disabled = idx >= p.recs.length - 1;
  pv.addEventListener("click", function(){ if (MC_TRADE.idx > 0){ MC_TRADE.idx--; renderTrade(); } });
  nx.addEventListener("click", function(){ if (MC_TRADE.idx < MC_TRADE.p.recs.length - 1){ MC_TRADE.idx++; renderTrade(); } });
  MC_MASK = false;
}
function bindTradeRows(box, p){
  box.querySelectorAll("[data-mctidx]").forEach(function(el){
    el.addEventListener("click", function(e){ e.stopPropagation(); openTrade(p, parseInt(el.getAttribute("data-mctidx"), 10)); });
  });
}
/* ---------- 双仓切换 + 合成总资产 ---------- */
var MC_WARE_MINE = "A", MC_WARE_FRIEND = "A";
function combinedHTML(){
  var av = wareView(ME, "A"), uv = wareView(ME, "U");
  var a = statsOf(av), u = statsOf(uv);
  if (!(FX > 0) || a.total == null || u.total == null) return '<div class="mc-card"><div class="mc-lbl">总资产（分仓） <button type="button" class="mc-eye" data-mceye="1" aria-label="隐藏金额">' + (MC_HIDEAMT ? "🙈" : "👁") + '</button></div><div style="font-size:24px;font-weight:900">A股仓 ' + fmtOrMiss(a.total) + ' 元 · 美股仓 ' + fmtOrMiss(u.total) + ' 美元</div>'
    + '<div class="mc-smalline" style="border:0;margin-top:6px;padding-top:0">' + ((a.total == null || u.total == null) ? "有持仓现价暂缺，折合总资产暂缺" : "汇率暂缺，拉到后自动折合人民币") + '</div></div>';
  var tot = a.total + u.total * FX, base = av.start + uv.start * FX; /* 总本金用服务端principal,不写死默认 */
  var fxLbl = FX_FRESH ? "（本次拉取）" : ("（上次缓存" + (FX_AT ? " " + new Date(FX_AT).getFullYear() + "-" + (new Date(FX_AT).getMonth() + 1) + "-" + new Date(FX_AT).getDate() : "") + "，非实时）");
  return '<div class="mc-card"><div class="mc-lbl">总资产（折合人民币） <button type="button" class="mc-eye" data-mceye="1" aria-label="隐藏金额">' + (MC_HIDEAMT ? "🙈" : "👁") + '</button></div><div style="font-size:24px;font-weight:900">' + fmt(tot) + ' 元</div>'
    + '<div class="mc-smalline" style="border:0;margin-top:6px;padding-top:0">A股仓 ' + fmt(a.total) + ' 元 + 美股仓 ' + fmt(u.total) + ' 美元 × ' + FX.toFixed(2) + ' = ' + fmt(u.total * FX) + ' 元 · 总本金（折合） ' + fmt(base) + ' 元 · 总收益率 ' + ((tot / base - 1) * 100).toFixed(2) + '%<br>汇率：1 美元 = ' + FX.toFixed(2) + ' 元人民币' + fxLbl + '</div></div>';
}
function wareSwitchHTML(cur){
  return '<div class="mc-tabs" style="margin:2px 0 10px"><button type="button" class="mc-tab' + (cur === "A" ? " on" : "") + '" data-mcware="A">A股仓</button><button type="button" class="mc-tab' + (cur === "U" ? " on" : "") + '" data-mcware="U">美股仓</button></div>';
}
/* 看行情接真实个股详情(照联盟动态openStock口径):不在名单先验证加自选再开;详情弹窗在名单分区里,
   开时先藏模拟仓页并切到名单页,关详情后恢复(模拟仓页z9150压着弹窗z70,不藏看不见) */
function mcSafeFind(w, sym){ if (!w || !w.find || !sym) return null; try { return w.find(sym) ? sym : null; } catch(e){ return null; } }
function mcFindInList(w, sym){
  var hit = mcSafeFind(w, sym); if (hit) return hit;
  if (w && w.candidateSymbols){
    var cands = []; try { cands = w.candidateSymbols(sym) || []; } catch(e){}
    for (var i = 0; i < cands.length; i++){ hit = mcSafeFind(w, cands[i]); if (hit) return hit; }
  }
  return null;
}
var mcStockObs = null, mcPrevModule = null, mcHiddenPage = null, mcHiddenOverlays = [], mcDetailCloseFn = null;
function mcRestoreAfterDetail(){
  if (mcHiddenPage){ mcHiddenPage.hidden = false; mcHiddenPage = null; }
  mcHiddenOverlays.forEach(function(o){ o.el.hidden = false; if (o.fn) backPush(o.fn); });
  mcHiddenOverlays = [];
  if (mcDetailCloseFn){ backPush(mcDetailCloseFn); mcDetailCloseFn = null; }
  if (mcPrevModule && mcPrevModule !== "watch" && typeof window.showTab === "function"){ try { window.showTab(mcPrevModule); } catch(e){} }
  mcPrevModule = null;
}
function mcWatchModal(){
  var m = $("wl-modal"); if (!m) return;
  if (mcStockObs) mcStockObs.disconnect();
  mcStockObs = new MutationObserver(function(){
    if (!m.classList.contains("open")){ if (mcStockObs){ mcStockObs.disconnect(); mcStockObs = null; } mcRestoreAfterDetail(); }
  });
  mcStockObs.observe(m, { attributes: true, attributeFilter: ["class"] });
}
function mcOpenDetail(w, sym, pageEl){
  if (mcHiddenPage) mcRestoreAfterDetail(); /* 防上次残留 */
  mcPrevModule = (typeof window.curModule === "string" && window.curModule) ? window.curModule : null;
  if (pageEl && !pageEl.hidden){ mcHiddenPage = pageEl; pageEl.hidden = true; }
  /* 好友页/聊天页是z9000盖层,详情弹窗z70会被盖住(2026-12-06真机:好友页头进模拟仓点看行情
     跳回好友页,详情开在好友页底下看不见):开详情期间一并藏起并摘出返回栈(不摘的话返回先
     消费在看不见的好友页上),关详情恢复 */
  [["hy58-fr-page", "closeFriends"], ["hy58-chat-page", "closeChat"]].forEach(function(pair){
    var el = $(pair[0]);
    if (el && !el.hidden){
      el.hidden = true;
      var fn = (window.HY58Social && typeof window.HY58Social[pair[1]] === "function") ? window.HY58Social[pair[1]] : null;
      if (fn) backRemove(fn);
      mcHiddenOverlays.push({ el: el, fn: fn });
    }
  });
  if (mcPrevModule !== "watch" && typeof window.showTab === "function"){ try { window.showTab("watch"); } catch(e){} }
  w.openModal(sym);
  var m = $("wl-modal");
  if (m && m.classList.contains("open")){
    /* 详情开着时把模拟仓页从返回栈摘掉:返回/边缘滑先关详情层序,不先关模拟仓(照联盟动态同款) */
    mcDetailCloseFn = (pageEl && pageEl.id === "mc-friend-page") ? closeFriend : closeMine;
    backRemove(mcDetailCloseFn);
    mcWatchModal();
  }
  else { mcRestoreAfterDetail(); toast("拉不到这个股票的数据"); }
}
function openStockDetail(baseSym, pageEl){
  var w = W(); if (!w || !w.openModal){ toast("拉不到这个股票的数据"); return; }
  if (w.boot){ try { w.boot(); } catch(e){} }
  var sym = fullSym(baseSym);
  var hit = mcFindInList(w, sym);
  if (hit){ mcOpenDetail(w, hit, pageEl); return; }
  toast("正在打开…");
  if (!w.resolveSymbol){ toast("拉不到这个股票的数据"); return; }
  w.resolveSymbol(sym).then(function(res){
    if (!res){ toast("拉不到这个股票的数据"); return; }
    var hit2 = mcFindInList(w, res.symbol);
    if (!hit2){
      var st = null; try { st = w.state(); } catch(e){}
      if (st && Array.isArray(st.watch)){
        st.watch.push({ sym: res.symbol, code: String(res.symbol).replace(/\.(SS|SZ|HK)$/, "").replace(/-USD$/, ""), name: res.name, unit: res.unit, low: null, high: null });
        if (w.saveState) w.saveState();
        if (w.render) w.render();
        hit2 = res.symbol;
      }
    }
    if (hit2) mcOpenDetail(w, hit2, pageEl); else toast("拉不到这个股票的数据");
  }).catch(function(){ toast("拉不到这个股票的数据"); });
}
function renderMine(){
  MC_MASK = MC_HIDEAMT;
  var box = $("mc-mine-body"); if (!box){ MC_MASK = false; return; }
  var view = wareView(ME, MC_WARE_MINE);
  box.innerHTML = combinedHTML() + wareSwitchHTML(MC_WARE_MINE) + statsHTML(view, true)
    + '<div class="mc-sec">展示</div><div class="mc-card"><div class="mc-sw"><div><div style="font-weight:700">公开战绩</div><div class="mc-lbl">开：好友能点进看你的战绩；关：只有自己看</div></div><span class="vix-sw-wrap"><span class="vix-sw-state' + (ME.pub ? " on" : "") + '" id="mc-pubsw-state">' + (ME.pub ? "已开启" : "已关闭") + '</span><button type="button" class="wl-vix-sw' + (ME.pub ? " on" : "") + '" id="mc-pubsw" role="switch" aria-checked="' + (ME.pub ? "true" : "false") + '" aria-label="公开战绩开关"><span class="vix-sw-txt">' + (ME.pub ? "开" : "关") + '</span><span class="vix-sw-knob">' + (ME.pub ? "✓" : "✕") + '</span></button></span></div>'
    + '<div class="mc-lbl" style="margin-top:8px">' + (ME.pub ? "好友列表只显示调仓标记，点头像在卡片里看战绩；不显示胜率和收益率" : "（未公开，不显示）") + '</div>'
    + '<button type="button" class="mc-sharebtn" data-mcshare="1">分享战绩</button></div>';
  drawAllCharts(box, view);
  bindMore(box);
  bindTradeRows(box, view);
  bindDynMore(box);
  bindHide(box);
  box.querySelectorAll("[data-mcyear]").forEach(function(b){
    b.addEventListener("click", function(){ MC_MONTH_YEAR = b.getAttribute("data-mcyear"); updateMonthlyUI(box, view); });
  });
  box.querySelectorAll("[data-mcware]").forEach(function(b){
    b.addEventListener("click", function(){ MC_WARE_MINE = b.getAttribute("data-mcware"); renderMine(); });
  });
  box.querySelectorAll("[data-mceye]").forEach(function(b){
    b.addEventListener("click", function(){ MC_HIDEAMT = !MC_HIDEAMT; try{ localStorage.setItem("hongying-mc-hideamt", MC_HIDEAMT ? "1" : "0"); }catch(e){} renderMine(); });
  });
  box.querySelectorAll("[data-mcshare]").forEach(function(b){
    b.addEventListener("click", function(){ openShare(view); });
  });
  MC_MASK = false;
  $("mc-pubsw").addEventListener("click", function(){
    var on = !ME.pub;
    api("/api/sim/public", { method: "POST", body: { public: on } }).then(function(d){
      if (d && d.ok){ ME.pub = on; if (ME.A) ME.A.public = on; if (ME.U) ME.U.public = on; renderMine(); patchFriends(); toast(on ? "战绩已公开" : "战绩已隐藏"); }
      else toast((d && d.error) || "设置失败，请稍后再试");
    });
  });
  /* 正式版无演示开关:买卖按各市场真实时段判 */
  box.querySelectorAll("[data-mcholdtog]").forEach(function(row){
    var main = row.querySelector(".mc-hold3-row"), acts = row.querySelector(".mc-hold3-acts");
    if (!main || !acts) return;
    main.addEventListener("click", function(){
      var open = acts.hidden;
      acts.hidden = !open;
      row.classList.toggle("open", open);
      row.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  box.querySelectorAll("[data-mcsell]").forEach(function(b){
    b.addEventListener("click", function(){ openOrder(b.getAttribute("data-mcsell"), "sell"); });
  });
  box.querySelectorAll("[data-mcbuy]").forEach(function(b){
    b.addEventListener("click", function(){ openOrder(b.getAttribute("data-mcbuy"), "buy"); });
  });
  box.querySelectorAll("[data-mcdetail]").forEach(function(b){
    b.addEventListener("click", function(){
      var sym = b.getAttribute("data-mcdetail");
      var idx = -1;
      (view.recs || []).forEach(function(r, i){ if (idx < 0 && r.sym === sym) idx = i; });
      if (idx >= 0) openTrade(view, idx); else toast("暂无成交明细");
    });
  });
  box.querySelectorAll("[data-mcquote]").forEach(function(b){
    b.addEventListener("click", function(){
      openStockDetail(b.getAttribute("data-mcquote"), $("mc-mine-page"));
    });
  });
  box.querySelectorAll("[data-mcex]").forEach(function(b){
    b.addEventListener("click", function(){ toast("暂无明细"); });
  });
}
/* 头像统一(与好友列表/卡片同源同色):自定义头像>QQ秀>名字字;有图底色#22345c,字头像预设色优先、无预设按账号哈希色(照social-v58 avColor) */
var MC_AVCOLORS = ["#1f6fd0","#2fa05a","#d0831f","#c23a6e","#3a8ea5","#8a6d2f","#5b7fd0","#6e9c4f","#9c6ee0","#7a2fd0"];
var MC_AV_PRESETS = ["#c93324","#2f6fd0","#d99a26","#3d4b63"];
function mcAvPick(p){
  /* 与好友页同一套优先级(2026-12-06头像同步扫描):优先用social-v58全局口径,含avatarMode与本人MEM_LS最新值 */
  if (typeof window.__hyAvPickOf === "function"){ try { return window.__hyAvPickOf(p); } catch(e){} }
  var src = (p && p.avatarImgAdmin) ? p.avatarImgAdmin : ((p && p.avatar && /^avatar-\d{3}\.webp$/.test(p.avatar)) ? p.avatar : ((p && (p.avatarImg || p.avatar || p.qqImg)) || ""));
  if (src && !/^(data:|https?:|assets\/|avatars-real\/)/.test(src)) src = "avatars-real/" + src;
  return { src: src, qq: !!(p && p.qqImg && src === p.qqImg) };
}
function mcAvBg(p, pick){
  if (typeof window.__hyAvBgOf === "function"){ try { return window.__hyAvBgOf(p, pick); } catch(e){} }
  if (pick && pick.src) return "#22345c";
  var pr = (p && typeof p.avatarPreset === "number") ? p.avatarPreset : -1;
  if (pr >= 0 && pr < MC_AV_PRESETS.length) return MC_AV_PRESETS[pr];
  var t = String((p && p.acct) || "0"), h = 0;
  for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
  return MC_AVCOLORS[h % MC_AVCOLORS.length];
}
function mcAvHTML(p, size){
  var pick = mcAvPick(p);
  var st = "background:" + mcAvBg(p, pick) + (size ? ";width:" + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.4) + "px" : "");
  return '<div class="mc-av"' + ' style="' + st + '">' + (pick.src ? '<img src="' + esc(pick.src) + '" alt="" onerror="this.remove()" />' : esc(String(p.name).charAt(0))) + '</div>';
}
var MC_FRIEND_P = null;
function renderFriend(p){
  MC_FRIEND_P = p;
  MC_MASK = false; /* 别人版不受隐藏金额影响 */
  var box = $("mc-friend-body"); if (!box) return;
  $("mc-friend-title").textContent = p.name + " 的模拟仓";
  var view = wareView(p, MC_WARE_FRIEND);
  box.innerHTML = '<div class="mc-card"><div class="mc-fhead">' + mcAvHTML(p)
    + '<div><div style="font-weight:800;font-size:16px">' + esc(p.name) + '</div><div class="mc-lbl">账号 ' + esc(p.acct) + (p.last && tradeTimeWord(daysAgoOf(p.last.date, p.last.daysAgo)) ? ' · ' + tradeTimeWord(daysAgoOf(p.last.date, p.last.daysAgo)) : '') + '</div></div>'
    + followBtnHTML(p) + '</div>'
    + (isSelfAcct(p.acct) ? '' : '<div class="mc-lbl" style="margin-top:8px" data-mcfolnote="' + esc(p.acct) + '">' + folNoteText(p.acct) + '</div>') + '</div>'
    + wareSwitchHTML(MC_WARE_FRIEND)
    + statsHTMLFriend(view);
  drawAllCharts(box, view);
  bindMore(box);
  bindTradeRows(box, view);
  box.querySelectorAll("[data-mcware]").forEach(function(b){
    b.addEventListener("click", function(){ MC_WARE_FRIEND = b.getAttribute("data-mcware"); renderFriend(p); });
  });
  bindFollow(box);
  bindFriendExtra(box, p);
}
/* ---------- 页面开关（返回栈逐层退） ---------- */
function closeMine(){ var p = $("mc-mine-page"); if (p) p.hidden = true; backRemove(closeMine); }
function openMine(){
  var p = $("mc-mine-page"); p.hidden = false; p.scrollTop = 0; backPush(closeMine);
  var box = $("mc-mine-body");
  if (!ME.acct) loadMeCache(); /* 2026-12-07 缓存补齐:重启后先显旧仓 */
  if (ME.acct) renderMine(); /* 先显旧数据,后台再刷新 */
  else if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">加载中…</div></div>';
  Promise.all([loadMe(), fetchFx()]).then(function(res){
    if (p.hidden) return;
    var ok = res && res[0] && res[0].ok;
    if (!ME.acct){
      if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">连不上服务器，稍后再试</div></div>';
      toast("刷新失败，请稍后再试");
      return;
    }
    if (!ok) toast("刷新失败，显示的是上次的数据"); /* 有旧数据顶着,后台刷新失败提示一次 */
    renderMine();
  }).catch(function(){
    if (p.hidden) return;
    if (!ME.acct && box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">连不上服务器，稍后再试</div></div>';
    toast(ME.acct ? "刷新失败，显示的是上次的数据" : "刷新失败，请稍后再试");
  });
}
function closeFriend(){ var p = $("mc-friend-page"); if (p) p.hidden = true; backRemove(closeFriend); }
function openFriend(acct){
  acct = String(acct);
  if (isSelfAcct(acct)){ openMine(); return; } /* fix81:ME未加载也认自己,直开自己版 */
  MC_WARE_FRIEND = "A";
  var pg = $("mc-friend-page"); pg.hidden = false; pg.scrollTop = 0; backPush(closeFriend);
  var box = $("mc-friend-body");
  var cached = FULL[acct];
  if (cached){ /* 2026-12-07 缓存补齐:内存有缓存先显,不闪加载中… */
    if (cached.pub) renderFriend(cached);
    else { $("mc-friend-title").textContent = cached.name + " 的模拟仓"; if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">对方未公开战绩</div></div>'; }
  }
  else if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">加载中…</div></div>';
  loadFriendData(acct).then(function(p){
    if (pg.hidden) return;
    if (!p){ if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">连不上服务器，稍后再试</div></div>'; return; }
    if (!p.pub){ $("mc-friend-title").textContent = p.name + " 的模拟仓"; if (box) box.innerHTML = '<div class="mc-card"><div class="mc-lbl">对方未公开战绩</div></div>'; return; }
    renderFriend(p);
  });
}
/* 改头像后即时同步(2026-12-06):模拟仓页开着就重渲,头像走统一口径现算 */
window.__mcRefreshAvatars = function(){
  try{
    var mp = $("mc-mine-page");
    if (mp && !mp.hidden && ME.acct) renderMine();
    var fp = $("mc-friend-page");
    if (fp && !fp.hidden && MC_FRIEND_P) renderFriend(MC_FRIEND_P);
  }catch(e){}
};
window.__mcOpenMine = openMine;
window.__mcOpenFriend = openFriend;
window.__mcShare = { cardHTML:mcShareCardHTML, textOf:mcShareText, openShare:openShare, curveOf:mcShareCurve, imageOf:mcShareCardImage, jpegOf:mcShareCardJpeg, periodStats:mcSharePeriodStats, dateTicks:mcDateTicks, setPeriod:function(k){ MC_SHARE_PERIOD = k; } };
window.__mcData = { getME:function(){ return ME; }, getSummary:function(){ return SUMMARY; }, getFollows:function(){ return FOLLOWS; }, PRICES:PRICES, statsOf:statsOf, START:START, START_A:START_A, START_U:START_U, getFX:function(){ return FX; }, wareView:wareView, feeOf:feeOf, seriesOf:seriesOf, loadSeries:loadSeries, scoreOf:scoreOf, monthlyOf:monthlyOf, monthlyNavOf:monthlyNavOf, monthsGridHTML:monthsGridHTML, dayPnlOf:dayPnlOf, symPnlOf:symPnlOf, styleOf:styleOf, loadMe:loadMe, loadFriendData:loadFriendData, loadSummary:loadSummary, onTradePush:onTradePush, followBtnHTML:followBtnHTML, isSelfAcct:isSelfAcct };
window.__mcTradeDetail = { openTrade:openTrade, closeTrade:closeTrade, tradeFee:tradeFee, get:function(){ return MC_TRADE; } };
window.__mcTrade = { priceOf:priceOf, execTrade:execTrade, openOrder:openOrder, closeOrder:closeOrder, setMarket:setMarket, isOpen:function(sym){ return marketOpenFor(sym || "600993"); }, marketOpenFor:marketOpenFor, maxBuyQty:maxBuyQty, holdOf:holdOf, mcKey:mcKey, feeOf:feeOf, isCryptoSym:isCryptoSym, isUnsupportedSym:isUnsupportedSym, subOf:subOf, fullSym:fullSym };
/* ---------- 好友列表/卡片补战绩行+调仓标记 ---------- */
function patchFriends(){
  var list = $("hy58-friend-list"); if (!list) return;
  list.querySelectorAll(".hy58-friend[data-acct]").forEach(function(row){
    var p = byAcct(row.getAttribute("data-acct")); if (!p) return;
    var meta = row.querySelector(".meta"); if (!meta) return;
    var old = meta.querySelector(".mc-frline");
    if (old) old.remove();
    var sub = meta.querySelector(".hy58-fsub"); if (!sub) return;
    var ex = sub.querySelector(".mc-recent");
    var rc = p.pub ? recentHTML(p) : "";
    if (!rc){ if (ex) ex.remove(); return; } /* 无调仓：不显示、不编假数据 */
    if (ex) return; /* 已在账号行,不重插(防 MutationObserver 自触发死循环) */
    sub.insertAdjacentHTML("beforeend", rc);
    var tag = sub.querySelector('[data-mcrecent="' + esc(p.acct) + '"]');
    if (tag) tag.addEventListener("click", function(e){ e.stopPropagation(); openProfilePf(p.acct); }); /* 点标签进个人主页模拟仓栏 */
  });
  /* 好友页头加「我的模拟仓」入口 */
  var page = $("hy58-fr-page");
  if (page && !page.querySelector(".mc-entry")){
    var head = page.querySelector(".hy58-head");
    if (head){
      var b = document.createElement("button"); b.type = "button"; b.className = "mc-entry"; b.textContent = "我的模拟仓";
      b.addEventListener("click", openMine);
      head.appendChild(b);
    }
  }
}
function patchCard(){
  var sheet = $("hy58-fr-sheet"); if (!sheet || !sheet.innerHTML) return;
  var acctEl = sheet.querySelector(".acct");
  var m = acctEl ? /账号\s*(\S+)/.exec(acctEl.textContent || "") : null;
  if (!m) return;
  var acct = String(m[1]);
  var p = byAcct(acct);
  /* 入口行：个人主页（2026-12-07定，不叫模拟仓战绩）。
     2026-12-21用户指出有些有有些没有：旧口径入口被模拟仓公开状态卡住——
     byAcct只认members-summary（只有建过模拟仓的号才在名单里）且须A/U双仓都公开，
     没建仓/未公开的号（如8007）就没有入口，建过且公开的（如8008）才有。
     个人主页本身全员可看（动态照常、模拟仓栏未公开显「对方未公开战绩」），
     故入口全员一致无条件显，不再依赖summary拉取时机与公开状态。 */
  if (!sheet.querySelector(".mc-cardrow")){
    var acts = sheet.querySelector(".hy58-acts");
    var wrap = document.createElement("div");
    wrap.innerHTML = '<button type="button" class="mc-cardrow" data-mcopen="' + esc(acct) + '"><span class="t">个人主页 · 点开看动态和模拟仓</span><span class="go">进入 ›</span></button>';
    if (acts) sheet.insertBefore(wrap, acts); else sheet.appendChild(wrap);
    wrap.querySelector(".mc-cardrow").addEventListener("click", function(){ openProfilePf(acct); });
  }
  /* 状态栏最近调仓：只显示最近一次，点进个人主页模拟仓栏看完整记录；无调仓/未公开不显示 */
  if (p && p.pub && !sheet.querySelector(".mc-tradeline")){
    var tx = tradeStatusText(p);
    if (tx){
      var row = document.createElement("button");
      row.type = "button"; row.className = "mc-tradeline"; row.setAttribute("data-mcopenpf", p.acct);
      row.innerHTML = '<span class="mc-recent"><i></i>' + esc(tx) + '</span><span class="mc-tradeline-hint">点进看完整调仓记录 ›</span>';
      var cr = sheet.querySelector(".mc-cardrow");
      if (cr && cr.parentNode) cr.parentNode.insertBefore(row, cr.nextSibling);
      else sheet.appendChild(row);
      row.addEventListener("click", function(){ openProfilePf(p.acct); });
    }
  }
}
/* ---------- 联盟动态：换仓卡取消展示(2026-12-20用户令) ----------
   原patchDongtai用members-summary的last在动态流顶部合成最多3张调仓提醒卡(data-mcdt);
   现不再合成、不再展示。保留函数与原调用点(MutationObserver/初始化/loadSummary后)只做
   防御清理:动态流里若残留旧换仓卡(旧包DOM/缓存)一律摘除,其他帖子不动。
   members-summary数据本身不删:好友调仓标记/头像弹窗状态栏最近调仓/关注调仓通知仍用;
   模拟仓调仓记录、调仓通知邮件、SSE推送均不受影响。服务端帖子流本无调仓条目,不改服务端。 */
function patchDongtai(){
  var feed = $("dt-feed"); if (!feed) return;
  feed.querySelectorAll("[data-mcdt]").forEach(function(post){ post.remove(); });
}
/* ---------- 分享战绩(82):照 sim-share-sample v2;曲线/回撤/跑赢走真实序列(loadSeries,新浪指数日线),拉不到显暂缺不编数 ---------- */
var MC_SHARE_WITHAMT = null; /* null=跟随隐藏金额开关 */
var MC_SHARE_PERIOD = "all"; /* fix86 分享周期:all全部/y1近一年/h6近半年/ytd今年/m0本月(照收益走势tab口径) */
var MC_SHARE_PERIODS = [["all","全部"],["y1","近一年"],["h6","近半年"],["ytd","今年"],["m0","本月"]];
function mcSharePeriodName(k){ for (var i = 0; i < MC_SHARE_PERIODS.length; i++) if (MC_SHARE_PERIODS[i][0] === k) return MC_SHARE_PERIODS[i][1]; return "全部"; }
/* 日期刻度:起止日期+中间每个年份首日标年份(与两端太近的年份跳过防挤) */
function mcDateTicks(dates){
  if (!dates || dates.length < 2) return [];
  var out = [{ i:0, txt:dates[0] }];
  var seenY = {};
  for (var i = 1; i < dates.length - 1; i++){
    var y = dates[i].slice(0, 4);
    if (!seenY[y] && dates[i - 1].slice(0, 4) !== y){
      seenY[y] = 1;
      if (i > dates.length * 0.12 && i < dates.length * 0.88) out.push({ i:i, txt:y });
    }
  }
  out.push({ i:dates.length - 1, txt:dates[dates.length - 1] });
  return out;
}
/* fix86 周期统计:按区间重算收益率/跑赢/回撤(全部档照83锚点:净值按本金、基准按首笔日收盘;其余档按区间起点前一交易日归一,照收益走势口径) */
function mcSharePeriodStats(ser, period){
  if (!ser || ser.missing || !ser.nav || ser.nav.length < 2 || !ser.dates) return null;
  var isFull = !(period === "m0" || period === "h6" || period === "y1" || period === "ytd");
  var b = rangeBounds(ser.dates, period);
  if (isFull && ser.anchor > 0) b.s = ser.anchor;
  var nav = ser.nav.slice(b.s, b.e), bench = ser.bench.slice(b.s, b.e), dates = ser.dates.slice(b.s, b.e);
  if (nav.length < 2 || !(bench[0] > 0)) return null;
  var navBase = isFull ? ser.nav[0] : nav[0];
  if (!(navBase > 0)) return null;
  var rate = (nav[nav.length - 1] / navBase - 1) * 100;
  var benchRate = (bench[bench.length - 1] / bench[0] - 1) * 100;
  var peak = nav[0], dd = 0;
  nav.forEach(function(n){ if (n > peak) peak = n; var d = peak > 0 ? (peak - n) / peak * 100 : 0; if (d > dd) dd = d; });
  return { rate:rate, benchRate:benchRate, beat:rate - benchRate, dd:dd, navBase:navBase, navEnd:nav[nav.length - 1], start:dates[0], end:dates[dates.length - 1], dates:dates, nav:nav, bench:bench };
}
function mcSharePct(v){ return v == null || !isFinite(v) ? "暂缺" : (v >= 0? "+": "") + v.toFixed(2) + "%"; }
function mcShareCurve(ser, period){
var ps = mcSharePeriodStats(ser, period || MC_SHARE_PERIOD);
if (!ps) return null;
/* fix83 锚点:全部档净值按本金归一、基准按首笔交易日收盘归一;fix86 其余周期按区间起点归一(照收益走势) */
var nav = ps.nav, bench = ps.bench, n = nav.length, nav0 = ps.navBase, b0 = bench[0];
var step = Math.max(1, Math.floor(n / 60)), idx = [];
for (var i = 0; i < n; i += step) idx.push(i);
if (idx[idx.length - 1]!== n - 1) idx.push(n - 1);
var nv = idx.map(function(i){ return (nav[i] / nav0 - 1) * 100;});
var bv = idx.map(function(i){ return (bench[i] / b0 - 1) * 100;});
var all = nv.concat(bv), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
if (hi - lo < 1){ hi += 0.5; lo -= 0.5;}
var pad = (hi - lo) * 0.08; hi += pad; lo -= pad;
function pts(arr){ return arr.map(function(v, k){ var x = (idx.length < 2? 0: k / (idx.length - 1) * 320); var y = 88 - (v - lo) / (hi - lo) * 84; return x.toFixed(1) + "," + y.toFixed(1);}).join(" ");}
return { svg: '<svg viewBox="0 0 320 90" class="mc-sc-curve" preserveAspectRatio="none"><polyline points="' + pts(nv) + '" fill="none" stroke="#e5322d" stroke-width="2.5"/><polyline points="' + pts(bv) + '" fill="none" stroke="#7a6fb5" stroke-width="1.5" stroke-dasharray="4 3"/></svg>',
beat: nv[nv.length - 1] - bv[bv.length - 1], nv: nv, bv: bv, lo: lo, hi: hi, dates: ps.dates, start: ps.start, end: ps.end, ps: ps};
}
function mcShareHoldLine(p, withAmt){
if (!p.holds ||!p.holds.length) return "暂无持仓";
var sorted = p.holds.slice().sort(function(a, b){ return b.qty * priceOf(b.sym) - a.qty * priceOf(a.sym);});
var hd = sorted[0], pr = PRICES[hd.sym] || {}, px = priceOf(hd.sym);
var f = px > 0 ? (px - hd.cost) * hd.qty : null, pc = (px > 0 && hd.cost > 0) ? (px / hd.cost - 1) * 100 : null;
var mkt = mcMktBadge(hd.sym).replace(/<[^>]+>/g, "");
var line = "持仓：" + (pr.name || hd.sym) + "（" + mkt + "）";
if (withAmt) line += " " + hd.qty.toLocaleString("en-US") + "股 · 浮盈 " + (f == null ? "暂缺" : sgn(f) + " " + (p.ccy || "元") + "（" + mcSharePct(pc) + "）");
else line += " · 浮盈 " + mcSharePct(pc);
if (sorted.length > 1) line += " 等" + sorted.length + "只";
return line;
}
function mcShareCardHTML(p, withAmt, forFeed, period){
period = period || MC_SHARE_PERIOD;
var s = statsOf(p), ser = seriesOf(p), bd = benchDefOf(p);
var ps = mcSharePeriodStats(ser, period);
var isFull = !(period === "m0" || period === "h6" || period === "y1" || period === "ytd");
var heroRate = (ps && !isFull) ? ps.rate : s.rate; /* 全部档大数字照总收益率,其余周期按区间重算 */
var heroLbl = isFull ? "总收益率" : (mcSharePeriodName(period) + "收益率");
var oldMask = MC_MASK; MC_MASK =!withAmt;
var sub = withAmt
? (isFull ? (s.pnl == null ? "总盈亏 暂缺 · 总资产 暂缺" : "总盈亏 " + sgn(s.pnl) + " " + (p.ccy || "元") + " · 总资产 " + fmt(s.total) + " " + (p.ccy || "元"))
: "本段盈亏 " + sgn(ps ? ps.navEnd - ps.navBase : 0) + " " + (p.ccy || "元"))
: (isFull ? "总盈亏 **** " : "本段盈亏 **** ") + (p.ccy || "元");
var holdLine = mcShareHoldLine(p, withAmt);
MC_MASK = oldMask;
var ddTxt = ps ? "-" + ps.dd.toFixed(1) + "%" : "暂缺";
var head = '<div class="mc-scard"><div class="mc-sc-head"><img class="mc-sc-logo" src="eagle-logo-v50.webp" alt="" /><span class="mc-sc-name">红鹰联盟</span><span class="mc-sc-tag">模拟仓战绩</span></div>'
+ '<div class="mc-sc-who">' + mcAvHTML(p, 42) + '<div><div class="mc-sc-uname">' + esc(p.name) + '</div><div class="mc-sc-usub">' + (p.ware === "U"? "美股仓": "A股仓") + " · " + todayStr() + (isFull ? "" : " · " + mcSharePeriodName(period)) + '</div></div></div>';
var foot = '<div class="mc-sc-foot">模拟交易，不构成投资建议 · 来自红鹰联盟</div></div>';
if (forFeed){
return head
+ '<div class="mc-sc-hero"><div class="mc-sc-lbl">' + heroLbl + '</div><div class="mc-sc-big ' + (heroRate >= 0? "mc-sc-up": "mc-sc-dn") + '">' + mcSharePct(heroRate) + '</div>'
+ '<div class="mc-sc-sub">' + (isFull ? "胜率 " : "全时胜率 ") + pctOrDash(s.winRate) + " · " + (isFull ? "已平仓 " : "全时已平仓 ") + s.n + " 笔 · 最大回撤 " + ddTxt + '</div></div>'
+ '<div class="mc-sc-hold">' + esc(holdLine) + '</div>'
+ '<div class="mc-sc-cta">看战绩 ›</div>' + foot;
}
var cv = mcShareCurve(ser, period);
var datesHTML = cv ? '<div class="mc-sc-dates">' + mcDateTicks(cv.dates).map(function(t){ return '<span style="left:' + (cv.dates.length < 2 ? 0 : t.i / (cv.dates.length - 1) * 100) + '%">' + esc(t.txt) + '</span>'; }).join("") + '</div>' : "";
var curveHTML = cv
? cv.svg + datesHTML + '<div class="mc-sc-legend"><span class="r">— 我的净值</span><span class="b">-- ' + esc(bd.name) + '</span><span class="mc-sc-beat">' + (cv.beat >= 0? "跑赢 ": "跑输 ") + mcSharePct(Math.abs(cv.beat)).replace("+", "") + '</span></div>'
: '<div class="mc-sc-miss">净值曲线暂缺（行情拉不到，不编数）</div>';
return head
+ '<div class="mc-sc-hero"><div class="mc-sc-lbl">' + heroLbl + '</div><div class="mc-sc-big ' + (heroRate >= 0? "mc-sc-up": "mc-sc-dn") + '">' + mcSharePct(heroRate) + '</div><div class="mc-sc-sub">' + esc(sub) + '</div></div>'
+ curveHTML
+ '<div class="mc-sc-grid">'
+ '<div><div class="mc-sc-lbl">' + (isFull ? "胜率" : "全时胜率") + '</div><div class="mc-sc-val">' + pctOrDash(s.winRate) + '</div></div>'
+ '<div><div class="mc-sc-lbl">' + (isFull ? "已平仓" : "全时已平仓") + '</div><div class="mc-sc-val">' + s.n + ' 笔</div></div>'
+ '<div><div class="mc-sc-lbl">最大回撤</div><div class="mc-sc-val mc-sc-dn">' + ddTxt + '</div></div>'
+ '<div><div class="mc-sc-lbl">仓位</div><div class="mc-sc-val">' + pctOrDash(ser.curPos) + '</div></div></div>'
+ '<div class="mc-sc-hold">' + esc(holdLine) + '</div>' + foot;
}
function mcShareText(p, withAmt, period){
period = period || MC_SHARE_PERIOD;
var s = statsOf(p), ser = seriesOf(p), bd = benchDefOf(p), cv = mcShareCurve(ser, period);
var ps = mcSharePeriodStats(ser, period);
var isFull = !(period === "m0" || period === "h6" || period === "y1" || period === "ytd");
var heroRate = (ps && !isFull) ? ps.rate : s.rate;
var oldMask = MC_MASK; MC_MASK =!withAmt;
var amt = withAmt? (isFull ? (s.pnl == null ? "，总盈亏 暂缺，总资产 暂缺" : "，总盈亏 " + sgn(s.pnl) + " " + (p.ccy || "元") + "，总资产 " + fmt(s.total) + " " + (p.ccy || "元")) : "，本段盈亏 " + sgn(ps ? ps.navEnd - ps.navBase : 0) + " " + (p.ccy || "元")): "";
var holdLine = mcShareHoldLine(p, withAmt);
MC_MASK = oldMask;
var ddTxt = ps ? "-" + ps.dd.toFixed(1) + "%" : "暂缺";
return "\u3010\u6a21\u62df\u4ed3\u6218\u7ee9\u3011" + p.name + " " + (p.ware === "U"? "美股仓": "A股仓") + (isFull ? "" : "（" + mcSharePeriodName(period) + (ps ? " " + ps.start + "→" + ps.end : "") + "）") + " " + (isFull ? "总收益率 " : mcSharePeriodName(period) + "收益率 ") + mcSharePct(heroRate)
+ (cv? "（" + (cv.beat >= 0? "跑赢": "跑输") + bd.name + " " + Math.abs(cv.beat).toFixed(2) + "%）": "")
+ amt + "，" + (isFull ? "胜率 " : "全时胜率 ") + pctOrDash(s.winRate) + "，" + (isFull ? "已平仓 " : "全时已平仓 ") + s.n + " 笔，最大回撤 " + ddTxt + "，仓位 " + pctOrDash(ser.curPos) + "。"
+ holdLine + "。模拟交易，不构成投资建议 · 来自红鹰联盟";
}
function mcShareSys(text){
if (window.AndroidHttp && typeof AndroidHttp.shareText === "function"){ try{ if (AndroidHttp.shareText(text)) return;}catch(e){}}
if (navigator.share){ navigator.share({ text: text}).catch(function(){}); return;}
if (navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){ toast("已复制，去粘贴分享吧");}).catch(function(){ toast("复制失败");}); return;}
toast("这个环境不支持分享");
}
/* ---------- 图片版分享（2026-12-06）：把分享卡画成 canvas 图，走原生 shareImage 桥调系统面板 ---------- */
function mcLoadImg(src){
  return new Promise(function(res){
    if (!src){ res(null); return; }
    var im = new Image(), done = false;
    im.onload = function(){ if (!done){ done = true; res(im); } };
    im.onerror = function(){ if (!done){ done = true; res(null); } };
    setTimeout(function(){ if (!done){ done = true; res(null); } }, 2500);
    im.src = src;
  });
}
function mcShareCardCanvas(p, withAmt, period){
  period = period || MC_SHARE_PERIOD;
  var s = statsOf(p), ser = seriesOf(p), bd = benchDefOf(p);
  var ps = mcSharePeriodStats(ser, period);
  var isFull = !(period === "m0" || period === "h6" || period === "y1" || period === "ytd");
  var heroRate = (ps && !isFull) ? ps.rate : s.rate;
  var heroLbl = isFull ? "总收益率" : (mcSharePeriodName(period) + "收益率");
  var oldMask = MC_MASK; MC_MASK = !withAmt;
  var sub = withAmt
    ? (isFull ? (s.pnl == null ? "总盈亏 暂缺 · 总资产 暂缺" : "总盈亏 " + sgn(s.pnl) + " " + (p.ccy || "元") + " · 总资产 " + fmt(s.total) + " " + (p.ccy || "元")) : "本段盈亏 " + sgn(ps ? ps.navEnd - ps.navBase : 0) + " " + (p.ccy || "元"))
    : (isFull ? "总盈亏 **** " : "本段盈亏 **** ") + (p.ccy || "元");
  var holdLine = mcShareHoldLine(p, withAmt);
  MC_MASK = oldMask;
  var ddTxt = ps ? "-" + ps.dd.toFixed(1) + "%" : "暂缺";
  var pick = mcAvPick(p);
  return Promise.all([mcLoadImg("eagle-logo-v50.webp"), mcLoadImg(pick.src)]).then(function(imgs){
    var logo = imgs[0], av = imgs[1];
    var W = 720, H = 1010, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var x = cv.getContext("2d");
    var F = function(w, px){ return w + " " + px + "px \"PingFang SC\",\"Microsoft YaHei\",sans-serif"; };
    function rr(rx, ry, rw, rh, r){ x.beginPath(); x.moveTo(rx + r, ry); x.arcTo(rx + rw, ry, rx + rw, ry + rh, r); x.arcTo(rx + rw, ry + rh, rx, ry + rh, r); x.arcTo(rx, ry + rh, rx, ry, r); x.arcTo(rx, ry, rx + rw, ry, r); x.closePath(); }
    var g = x.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, "#16233d"); g.addColorStop(1, "#101a2e");
    rr(1, 1, W - 2, H - 2, 36); x.fillStyle = g; x.fill(); x.strokeStyle = "#26365a"; x.lineWidth = 2; x.stroke();
    /* 头部 */
    if (logo) x.drawImage(logo, 32, 34, 88, 68);
    x.fillStyle = "#eef2f8"; x.font = F(900, 34); x.textBaseline = "middle";
    x.fillText("红鹰联盟", 132, 70);
    x.font = F(400, 22);
    var tag = "模拟仓战绩", tw = x.measureText(tag).width + 36;
    rr(W - 32 - tw, 48, tw, 44, 22); x.strokeStyle = "rgba(229,50,45,.5)"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#ffb3ad"; x.textAlign = "center"; x.fillText(tag, W - 32 - tw / 2, 71); x.textAlign = "left";
    /* 谁 */
    var acx = 74, acy = 196, ar = 42;
    x.save(); x.beginPath(); x.arc(acx, acy, ar, 0, Math.PI * 2); x.clip();
    x.fillStyle = mcAvBg(p, pick); x.fillRect(acx - ar, acy - ar, ar * 2, ar * 2);
    if (av){
      var sc = Math.max(ar * 2 / av.width, ar * 2 / av.height);
      x.drawImage(av, acx - av.width * sc / 2, acy - av.height * sc / 2, av.width * sc, av.height * sc);
    } else {
      x.fillStyle = "#fff"; x.font = F(800, 36); x.textAlign = "center";
      x.fillText(String(p.name || "鹰").charAt(0), acx, acy + 2); x.textAlign = "left";
    }
    x.restore();
    x.fillStyle = "#eef2f8"; x.font = F(800, 30); x.fillText(p.name || "", 136, 184);
    x.fillStyle = "#9fb0c9"; x.font = F(400, 24);
    x.fillText((p.ware === "U" ? "美股仓" : "A股仓") + " · " + todayStr() + (isFull ? "" : " · " + mcSharePeriodName(period)), 136, 222);
    /* 主数字 */
    x.textAlign = "center";
    x.fillStyle = "#9fb0c9"; x.font = F(400, 24); x.fillText(heroLbl, W / 2, 292);
    x.fillStyle = heroRate >= 0 ? "#ff5a52" : "#2ecc8f"; x.font = F(900, 84);
    x.fillText(mcSharePct(heroRate), W / 2, 362);
    x.fillStyle = "#c7d2e4"; x.font = F(400, 26); x.fillText(sub, W / 2, 420);
    x.textAlign = "left";
    /* 曲线（与 mcShareCurve 同口径） */
    var cy0 = 452, chh = 180, cx0 = 32, cw = W - 64;
    var cvv = mcShareCurve(ser, period);
    if (cvv && cvv.nv && cvv.bv){
      /* 与分享卡预览同源同锚点(mcShareCurve),颜色全App统一:净值#e5322d实线/基准#7a6fb5虚线(卡恒深底) */
      var nv = cvv.nv, bv = cvv.bv, lo = cvv.lo, hi = cvv.hi;
      function line(arr, color, width, dash){
        x.beginPath(); x.strokeStyle = color; x.lineWidth = width; x.setLineDash(dash || []);
        arr.forEach(function(v, k){
          var px = cx0 + (arr.length < 2 ? 0 : k / (arr.length - 1) * cw);
          var py = cy0 + chh - (v - lo) / (hi - lo) * (chh - 8) - 4;
          if (k === 0) x.moveTo(px, py); else x.lineTo(px, py);
        });
        x.stroke(); x.setLineDash([]);
      }
      line(bv, "#7a6fb5", 3, [8, 6]);
      line(nv, "#e5322d", 5, []);
      x.font = F(400, 23);
      x.fillStyle = "#e5322d"; x.fillText("— 我的净值", cx0, cy0 + chh + 30);
      x.fillStyle = "#7a6fb5"; x.fillText("-- " + bd.name, cx0 + 170, cy0 + chh + 30);
      x.fillStyle = "#ffb3ad"; x.font = F(700, 23); x.textAlign = "right";
      x.fillText((cvv.beat >= 0 ? "跑赢 " : "跑输 ") + mcSharePct(Math.abs(cvv.beat)).replace("+", ""), W - 32, cy0 + chh + 30);
      x.textAlign = "left";
      /* fix86 曲线日期刻度(起止+年份,与预览卡同口径) */
      x.fillStyle = "#7d8dab"; x.font = F(400, 20);
      mcDateTicks(cvv.dates).forEach(function(t){
        var tx = cx0 + (cvv.dates.length < 2 ? 0 : t.i / (cvv.dates.length - 1) * cw);
        x.textAlign = t.i === 0 ? "left" : (t.i === cvv.dates.length - 1 ? "right" : "center");
        x.fillText(t.txt, tx, cy0 + chh + 58);
      });
      x.textAlign = "left";
    } else {
      x.fillStyle = "#9fb0c9"; x.font = F(400, 25); x.textAlign = "center";
      x.fillText("净值曲线暂缺（行情拉不到，不编数）", W / 2, cy0 + 90); x.textAlign = "left";
    }
    /* 四格 */
    var gy = 716, gw = (W - 64) / 4;
    var cells = [[isFull ? "胜率" : "全时胜率", pctOrDash(s.winRate)], [isFull ? "已平仓" : "全时已平仓", s.n + " 笔"], ["最大回撤", ddTxt], ["仓位", pctOrDash(ser ? ser.curPos : null)]];
    x.textAlign = "center";
    cells.forEach(function(c, i){
      var ccx = 32 + gw * i + gw / 2;
      x.fillStyle = "#9fb0c9"; x.font = F(400, 24); x.fillText(c[0], ccx, gy);
      x.fillStyle = i === 2 ? "#2ecc8f" : "#eef2f8"; x.font = F(800, 32); x.fillText(c[1], ccx, gy + 44);
    });
    x.textAlign = "left";
    /* 持仓行 */
    var hy = 800;
    rr(32, hy, W - 64, 96, 20); x.fillStyle = "#0d1628"; x.fill(); x.strokeStyle = "#22345c"; x.lineWidth = 2; x.stroke();
    x.fillStyle = "#eef2f8"; x.font = F(400, 26);
    var words = String(holdLine || "").split(""), lineTxt = "", lines = [];
    words.forEach(function(ch){
      if (x.measureText(lineTxt + ch).width > W - 64 - 44){ lines.push(lineTxt); lineTxt = ch; }
      else lineTxt += ch;
    });
    if (lineTxt) lines.push(lineTxt);
    lines.slice(0, 2).forEach(function(ln, i){ x.fillText(ln, 54, hy + 36 + i * 38); });
    /* 页脚 */
    x.strokeStyle = "#22345c"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(32, 940); x.lineTo(W - 32, 940); x.stroke();
    x.fillStyle = "#7d8dab"; x.font = F(400, 22); x.textAlign = "center";
    x.fillText("模拟交易，不构成投资建议 · 来自红鹰联盟", W / 2, 972);
    x.textAlign = "left";
    return cv;
  });
}
function mcShareCardImage(p, withAmt, period){
  return mcShareCardCanvas(p, withAmt, period).then(function(cv){ return cv.toDataURL("image/png"); });
}
function mcShareCardJpeg(p, withAmt, period){
  /* 发联盟动态带图：照动态选图压缩口径（JPEG，单张≤260000字符） */
  return mcShareCardCanvas(p, withAmt, period).then(function(cv){
    var q = 0.72, out = cv.toDataURL("image/jpeg", q);
    while (out.length > 260000 && q > 0.35){ q -= 0.12; out = cv.toDataURL("image/jpeg", q); }
    return out.length <= 260000 ? out : null;
  });
}
function mcShareImgSys(p, withAmt, period){
  mcShareCardImage(p, withAmt, period).then(function(dataUrl){
    if (!dataUrl){ toast("图片生成失败，先用文字分享"); return; }
    if (window.AndroidHttp && typeof AndroidHttp.shareImage === "function"){
      try{ if (AndroidHttp.shareImage(dataUrl.split(",")[1], "hongying-sim-share.png")) return; }catch(e){}
    }
    if (navigator.share && navigator.canShare){
      try{
        var bin = atob(dataUrl.split(",")[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        var file = new File([arr], "hongying-sim-share.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })){ navigator.share({ files: [file], title: "模拟仓战绩" }).catch(function(){}); return; }
      }catch(e){}
    }
    toast("图片分享需要新版App，先用文字分享");
  }).catch(function(){ toast("图片生成失败，先用文字分享"); });
}
function closeShare(){ var el = $("mc-share"); if (el) el.hidden = true; backRemove(closeShare);}
function openShare(p){
var el = $("mc-share");
if (!el){
el = document.createElement("div"); el.id = "mc-share"; el.hidden = true;
el.innerHTML = '<div class="mc-sh-scrim" data-mcshclose="1"></div><div class="mc-sh-box">'
+ '<div class="mc-sh-head"><span>分享战绩</span><button type="button" class="mc-od-x" data-mcshclose="1" aria-label="关闭">✕</button></div>'
+ '<div id="mc-sh-card"></div>'
+ '<div class="mc-sh-periods">' + MC_SHARE_PERIODS.map(function(pd){ return '<button type="button" data-mcshperiod="' + pd[0] + '">' + pd[1] + '</button>'; }).join("") + '</div>' + '<div class="mc-sh-seg"><button type="button" data-mcshamt="0">只收益率</button><button type="button" data-mcshamt="1">收益率+金额</button></div>'
+ '<div class="mc-sh-acts"><button type="button" class="mc-sh-dt" data-mcshdt="1">发联盟动态</button><button type="button" class="mc-sh-img" data-mcshimg="1">图片分享</button><button type="button" class="mc-sh-sys" data-mcshsys="1">文字分享</button></div>'
+ '<div class="mc-sh-note">默认跟随「隐藏金额」开关；发联盟动态后，好友点卡能进你的战绩页（需已公开战绩）</div></div>';
document.body.appendChild(el);
el.querySelectorAll("[data-mcshclose]").forEach(function(b){ b.addEventListener("click", closeShare);});
}
if (MC_SHARE_WITHAMT == null) MC_SHARE_WITHAMT = false;
el.hidden = false;
backPush(closeShare); /* 分享框入返回栈:返回/边缘滑先关分享框,不先关模拟仓页(2026-12-06导航扫描补) */
function paint(){
$("mc-sh-card").innerHTML = mcShareCardHTML(p, MC_SHARE_WITHAMT, false, MC_SHARE_PERIOD);
el.querySelectorAll("[data-mcshamt]").forEach(function(b){ b.classList.toggle("on", (b.getAttribute("data-mcshamt") === "1") === MC_SHARE_WITHAMT);});
el.querySelectorAll("[data-mcshperiod]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-mcshperiod") === MC_SHARE_PERIOD);});
}
paint();
loadSeries(p, benchDefOf(p).id).then(function(){ if (!el.hidden) paint();});
el.querySelectorAll("[data-mcshamt]").forEach(function(b){
b.onclick = function(){ MC_SHARE_WITHAMT = b.getAttribute("data-mcshamt") === "1"; paint();};
});
el.querySelectorAll("[data-mcshperiod]").forEach(function(b){
b.onclick = function(){ MC_SHARE_PERIOD = b.getAttribute("data-mcshperiod"); paint();};
});
el.querySelector("[data-mcshsys]").onclick = function(){ mcShareSys(mcShareText(p, MC_SHARE_WITHAMT, MC_SHARE_PERIOD));};
el.querySelector("[data-mcshimg]").onclick = function(){ mcShareImgSys(p, MC_SHARE_WITHAMT, MC_SHARE_PERIOD);};
el.querySelector("[data-mcshdt]").onclick = function(){
var btn = this; btn.disabled = true; btn.textContent = "发布中…";
/* 发动态带卡图(2026-12-06):图片走现有发图通道(压缩口径照动态选图),图生成失败就只发文字不挡发布 */
mcShareCardJpeg(p, MC_SHARE_WITHAMT, MC_SHARE_PERIOD).catch(function(){ return null; }).then(function(img){
var payload = { body: mcShareText(p, MC_SHARE_WITHAMT, MC_SHARE_PERIOD)};
if (img) payload.images = [img];
api("/api/posts", { method: "POST", body: payload}).then(function(r){
btn.disabled = false; btn.textContent = "发联盟动态";
if (!r ||!r.ok){ toast((r && r.error) || "发布失败，请稍后再试"); return;}
closeShare(); toast("已发到联盟动态");
});
});
};
}
/* 联盟动态里的模拟仓分享帖:正文以开头,补一张「看战绩」卡,点进别人版 */
function patchShareCards(){
var feed = $("dt-feed"); if (!feed) return;
feed.querySelectorAll(".dt-post").forEach(function(post){
if (post.querySelector("[data-mcshcard]")) return;
var tx = post.querySelector(".dt-tx"); if (!tx) return;
if ((tx.textContent || "").indexOf("\u3010\u6a21\u62df\u4ed3\u6218\u7ee9\u3011") !== 0) return;
var nmEl = post.querySelector(".dt-nm"); var nm = nmEl? (nmEl.textContent || "").trim(): "";
var acct = "";
Object.keys(SUMMARY).forEach(function(k){ var x = SUMMARY[k]; if (x && x.name === nm) acct = String(x.acct);});
if (!acct && ME.name === nm) acct = String(ME.acct || "");
if (!acct) return;
var btn = document.createElement("button"); btn.type = "button"; btn.className = "mc-shcard-btn"; btn.setAttribute("data-mcshcard", acct); btn.textContent = "看战绩 ›";
btn.addEventListener("click", function(e){ e.stopPropagation(); openFriend(acct);});
var act = post.querySelector(".dt-act");
if (act) post.insertBefore(btn, act); else post.appendChild(btn);
});
}

/* ---------- 建页 + 观察补丁 ---------- */
function build(){
  injectCSS();
  if ($("mc-mine-page")) return;
  var mine = document.createElement("div"); mine.className = "mc-page"; mine.id = "mc-mine-page"; mine.hidden = true;
  mine.innerHTML = '<div class="mc-wrap"><div class="mc-head"><button class="mc-back" id="mc-mine-back" aria-label="返回">‹</button><div><div class="mc-title">我的模拟仓</div><div class="mc-sub">盘中实时买卖 · 战绩可展示</div></div></div><div id="mc-mine-body"></div></div>';
  document.body.appendChild(mine);
  var fr = document.createElement("div"); fr.className = "mc-page"; fr.id = "mc-friend-page"; fr.hidden = true;
  fr.innerHTML = '<div class="mc-wrap"><div class="mc-head"><button class="mc-back" id="mc-friend-back" aria-label="返回">‹</button><div><div class="mc-title" id="mc-friend-title">模拟仓战绩</div><div class="mc-sub">只读 · 好友公开战绩</div></div></div><div id="mc-friend-body"></div></div>';
  document.body.appendChild(fr);
  var td = document.createElement("div"); td.className = "mc-page"; td.id = "mc-trade-page"; td.hidden = true;
  td.innerHTML = '<div class="mc-wrap"><div class="mc-head"><button class="mc-back" id="mc-trade-back" aria-label="返回">‹</button><div><div class="mc-title">历史交易详情</div></div></div><div id="mc-trade-body"></div></div>';
  document.body.appendChild(td);
  var notif = document.createElement("div"); notif.className = "mc-notif"; notif.id = "mc-notif"; notif.hidden = true;
  notif.innerHTML = '<div class="ic">鹰</div><div style="min-width:0"><div class="tt" id="mc-notif-tt"></div><div class="bd" id="mc-notif-bd"></div></div><div class="tm">现在</div>';
  document.body.appendChild(notif);
  var toastEl = document.createElement("div"); toastEl.className = "mc-toast"; toastEl.id = "mc-toast"; document.body.appendChild(toastEl);
  buildOrder();
  $("mc-mine-back").addEventListener("click", function(){ backPop(closeMine); });
  $("mc-friend-back").addEventListener("click", function(){ backPop(closeFriend); });
  $("mc-trade-back").addEventListener("click", function(){ backPop(closeTrade); });
  notif.addEventListener("click", function(){ notif.hidden = true; openFriend(notif.dataset.acct); });
  /* 顶栏仓钮已撤（2026-12-06用户令，顶栏定版不许动；入口只留好友页头「我的模拟仓」） */
  var mo = new MutationObserver(function(){ patchFriends(); patchCard(); patchDongtai(); patchShareCards(); patchDetail(); });
  mo.observe(document.body, { childList:true, subtree:true });
  patchFriends(); patchCard(); patchDongtai(); patchShareCards(); patchDetail();
  loadFx();
  loadSummary().then(function(){ patchFriends(); patchDongtai(); patchCard(); });
  /* 2026-12-07 服务端推送:调仓轮询已停,不再定时查 /api/sim/notifs(10分钟那版不用了);推送由服务端经原生层送达。 */
  document.addEventListener("visibilitychange", function(){ if (!document.hidden){ loadSummary().then(function(){ patchFriends(); patchCard(); }); } });
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
