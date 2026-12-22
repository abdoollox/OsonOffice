// Admin simulyatsiyasi — 5-modul: asl Admin (1.1.7) bilan bir xil o'lcham. Faqat ?m5 bilan yoqiladi (5-moduldagi *-dars sahifalari), 2–4-modul o'zgarmaydi.
// Masshtab: nusxa kanvasi 2048×1042 = asl Admin 2560×1302 oynada × 0.8 (chap menyu 264 → 211 px). 5-modul sahifalari 1366 px skrinshotdan 1:1 chizilgan edi —
// shuning uchun kartalar, oynalar, sarlavhalar menyuga nisbatan 1,25 barobar katta edi. O'lchovlar: oson-kassa-kurs/admin/etalon/a5-2048-*.json (08.12.2026).
// Hammasi CSS: lesson skriptlari va A.sp / A.m5 / A.m5b API'si o'zgarmaydi; sahifa id'si — .ad[data-oyna] (admin.js, A.och).
(function () {
  AdminSim.asl5 = new URLSearchParams(location.search).has('m5') || !!window.SIM_ASL;   // SIM_ASL — o'quvchi simulyatsiyasi (22.12)
  if (!AdminSim.asl5) return;
  document.documentElement.classList.add('asl5');
  const R = '.asl5 .ad ', P = id => `.asl5 .ad[data-oyna="${id}"] `;
  const css = [`
.asl5 .ad, ${R}.bd2 { background:#F2F6FA; }
${R}.sb { background:#053A4B; }
/* --- sarlavha (40 px) --- */
${R}.hd { height:40px; background:#F2F6FA; padding:0 13px 0 20px; gap:6px; box-shadow:0 1.6px 3.2px -.8px rgba(0,0,0,.2),0 3.2px 4px rgba(0,0,0,.14),0 .8px 8px rgba(0,0,0,.12); }
${R}.hd .tt { font-size:16px; font-weight:500; color:rgba(0,0,0,.87); } ${R}.hd .bk { width:16px; height:16px; background:#9AA7C0; } ${R}.hd .bk + .tt { margin-left:2px; }
/* --- tugmalar: 29 px, 12 px matn --- */
${R}.hd :is(.btn,.m5-btn,.flt,.m5-flt,.m5-ex), ${R}.bd2 :is(.sp-ph,.m5-tabs,.m5-sec,.sp-pt,.m5-past-h) :is(.btn,.m5-btn,.flt,.m5-flt,.m5-ex)
  { height:29px; padding:0 9px 0 13px; font-size:12px; font-weight:500; border-radius:4px; border:none; gap:0; letter-spacing:.95px; flex:none; align-self:center; box-sizing:border-box; white-space:nowrap; }
${R}.bel { width:19px; height:19px; margin:0 0 0 20px; } ${R}.bel svg { width:19px; height:19px; } ${R}.bel:before { top:-5px; bottom:-5px; }
${R}:is(.flt,.m5-flt,.m5-ex,.btn.wh,.btn.sp-ex) { background:#fff; color:#182239; }
${R}.hd .btn[disabled], ${R}.m5-btn.dis, ${R}.sp-ph .btn[disabled] { background:rgba(0,0,0,.12) !important; color:rgba(0,0,0,.26); opacity:1; padding:0 13px !important; }
${R}.flt .dt, ${R}.m5-flt i { width:7px; height:7px; right:-1px; top:-1px; background:#FF5252; }
${R}.btn.lt { background:#6CA4FF; } ${R}:is(.sp-ph,.sp-pt) .btn:not(.lt,.sp-or,.sp-ex) { background:#3873D3; }
${P('sprav-tovary')}.sp-tb td:nth-child(19) { white-space:nowrap; }
${R}.hd .sp-ib, ${R}.hd .m5-btn.ic, ${R}.m5-tabs .m5-btn.ic, ${R}.m5-sec .m5-btn.ic, ${R}.sp-pt .sp-ib { width:32px; min-width:0; height:29px; padding:0; border-radius:4px; justify-content:center; }
${R}.sp-ph .sp-ib { width:28px; min-width:0; height:28px; padding:0; border-radius:4px; flex:none; } ${R}.sp-ph .sp-ib.k32 { width:32px; height:29px; } ${R}.sp-ib svg { width:19px; height:19px; }
${R}.sp-ph .sp-ib.rd { width:32px; height:29px; } ${P('sprav-joy')}.sp-jy:not(.j2) td { height:29px !important; } ${R}.sp-ib.nf { background:transparent; color:#fff; } ${R}.sp-bdg { right:-6px; top:-6px; min-width:16px; height:16px; font-size:9.6px; }
/* --- qidiruv: oq quti 205×30, lupa ichida o'ngda --- */
${R}:is(.srch,.sp-srch,.m5-q) { width:205px; height:30px; flex:none !important; background:#fff; border:none; border-radius:4px; padding:0 10px; gap:6px; font-size:12.8px; color:rgba(0,0,0,.4); }
${R}:is(.srch,.sp-srch,.m5-q) svg { width:19px; height:19px; flex:none; } ${R}:is(.sp-srch,.m5-q) svg, ${R}:is(.sp-srch,.m5-q) svg path { fill:rgba(0,0,0,.54); }
${R}.srch input::placeholder { color:rgba(0,0,0,.4); }
${P('sprav-tovary')}.sp-srch, ${P('tt')}.hd .srch, ${P('tt-smeny')}.hd .srch, ${P('dop-ball')}.m5-q, ${P('motiv-plan')}.m5-q { width:198px; }
/* --- yorliqlar --- */
${R}.sp-tabs { height:38px; align-self:center; } ${R}.sp-tabs span { padding:0 13px; font-size:11.2px; font-weight:500; letter-spacing:1px; color:rgba(0,0,0,.54); } ${R}.sp-tabs span.on { color:#070B28; border-bottom-color:#3873D3; }
${R}.bd2 .m5-tabs { height:39px; margin:0; padding:0; gap:0; align-items:center; } ${R}.bd2 .m5-tabs > span:not(.sp,.m5-btn) { height:38px; padding:0 13px; font-size:11.2px; font-weight:500; letter-spacing:1px; background:transparent; display:grid; place-items:center; }
${R}.bd2 .m5-tabs > .m5-btn { color:#fff; border:none; } ${R}.bd2 .m5-tabs .m5-btn span { height:19px; padding:0; border:none; } ${R}.m5-tabs .m5-btn + .m5-btn, ${R}.m5-sec .m5-btn + .m5-btn { margin-left:6px; }
/* --- jadvallar --- */
${R}.bd2 > .tb, ${R}.bd2 > .m5-tb, ${R}.bd2 > .sp-tb { inset:6px 6px 8px 7px !important; border-radius:4px; overflow:hidden; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) { border-radius:4px; overflow:hidden; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table { border-collapse:separate; border-spacing:0; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table th { font-size:9.6px; line-height:14.4px; font-weight:700; color:rgba(0,0,0,.6); height:21px; padding:0 4px; vertical-align:middle; border:none; box-shadow:inset 0 -1px 0 rgba(0,0,0,.12); white-space:normal; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table td { font-size:12.8px; line-height:19.2px; color:rgba(0,0,0,.87); height:21px; padding:0 4px; vertical-align:middle; border:none; border-bottom:1px solid rgba(0,0,0,.12); }
/* 09.12 (Humoyun + asl test Admin): «Импорт» — to'q sariq #FF9800, yozuvi oq (Humoyun 09.12); sarlavhadagi ko'k qoida uni bo'yab yubormasin */
${R}.btn.sp-or { background:#FF9800 !important; color:#fff !important; }
/* 09.12 (Humoyun): ustunlar orasida ham chiziq — qatorlardagi kabi */
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table :is(th,td):not(:last-child) { border-right:1px solid rgba(0,0,0,.12); }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table tr.jm td { font-weight:700; background:#F8F8F8; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table tr:is(.sel,.sp-on) td { background:#E1EFFF; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) table td.em { color:rgba(0,0,0,.38); text-align:center; }
${R}.bd2 :is(.tb,.m5-tb,.sp-tb) .ft { height:25px; font-size:9.6px; border-top:1px solid rgba(0,0,0,.12); padding:0 10px; color:rgba(0,0,0,.6); } ${R}.bd2 .ft select { height:16px; font-size:9.6px; }
${R}.sp-tb .sp-cb, ${R}.bd2 .m5-cb { width:14px; height:14px; } ${R}.bd2 .m5-cb svg { width:12px; height:12px; } ${R}.sp-tb .sp-cb.on:after { left:2.5px; top:-.5px; } ${R}.sp-tb .sp-cb.mn:after { top:4px; left:1.5px; right:1.5px; }
${R}.sp-sw, ${R}.bd2 .m5-sw { width:35px; height:18px; border-radius:11px; background:rgba(0,0,0,.2); opacity:1; } ${R}.sp-sw:after, ${R}.bd2 .m5-sw:after { left:2px; right:auto; top:2px; width:14px; height:14px; background:#fff; box-shadow:0 0 1px rgba(0,0,0,.4); }
${R}.sp-sw.on, ${R}.bd2 .m5-sw:not(.off) { background:#BFD2F1; } ${R}.sp-sw.on:after, ${R}.bd2 .m5-sw:not(.off):after { left:18px; background:#3873D3; box-shadow:none; }
${R}.sp-tb .sp-ak { gap:4px; } ${R}.sp-tb .sp-ak .pn, ${R}.sp-tb .sp-ak .lk { width:20px; height:19px; } ${R}.sp-ak .lk svg { width:16px; height:16px; } ${R}.sp-tb .sp-ak .dl svg { width:16px; height:16px; fill:#E6143A; display:block; }
${R}.bd2 .sp-cog { width:19px; height:14px; } ${R}.bd2 .sp-cog svg { width:14px; height:14px; } ${R}.sp-tb .str { box-shadow:none !important; }
${R}.sp-sr { font-size:9.6px; float:right; color:rgba(0,0,0,.87); margin:0; } ${R}.sp-sr sup { font-size:8px; }
${R}.bd2 .m5-ak { gap:8px; } ${R}.bd2 .m5-ak > span { width:20px; height:19px; } ${R}.bd2 .m5-ak > span.sw { width:35px; } ${R}.bd2 .m5-ak svg { width:16px; height:16px; }
/* --- kartochkalar: 120×107, oralig'i 133 --- */
${R}:is(.sp-kw,.dop-w,.m5-cards) { left:13px; top:13px; width:auto; right:0; gap:13px; } ${R}:is(.sp-k,.dop-k,.m5-card) { width:120px; height:107px; margin:0; padding:12px 6px 0; border:1px solid #E2E8EE; border-radius:13px; flex:none; } ${R}.m5-card { width:128px; height:115px; }
${R}:is(.sp-k,.dop-k,.m5-card) .ic { width:35px; height:35px; margin:0 auto 8px; border-radius:6px; } ${R}:is(.sp-k,.dop-k,.m5-card) .ic svg { width:19px; height:19px; } ${R}:is(.sp-k,.dop-k,.m5-card) .nm { font-size:11.2px; font-weight:600; line-height:16.8px; }
${R}.hd .sp-qm { width:24px; height:24px; margin-left:4px; }
/* --- «Справочники» ikki panelli sahifalari --- */
${R}.sp-pnl { background:transparent; } ${R}.bd2 > .sp-pnl { top:3px !important; bottom:8px !important; } ${R}.bd2 > .sp-pnl:nth-child(1) { left:7px !important; width:906px !important; } ${R}.bd2 > .sp-pnl:nth-child(2) { left:919px !important; right:6px !important; }
${R}.sp-ph { height:39px; padding:0 !important; gap:6px; justify-content:flex-end; } ${R}.sp-pnl > .sp-tb { top:39px !important; } ${R}.bd2 > .sp-pnl:nth-child(2) > .sp-ph { height:37px; } ${R}.bd2 > .sp-pnl:nth-child(2) .sp-ph ~ .sp-tb { top:37px !important; }
${R}.sp-ph .ti { font-size:16px; font-weight:500; width:auto !important; white-space:nowrap; } ${R}.sp-ph .ti br { display:none; } ${R}.sp-ph > .sp-tabs + *, ${R}.sp-ph > .ti + * { margin-left:auto; }
${P('sprav-zamena')}.bd2 > .sp-pnl:nth-child(1), ${P('sprav-analog')}.bd2 > .sp-pnl:nth-child(1) { width:909px !important; } ${R}.sp-bos { justify-content:flex-start; padding-top:44px; gap:10px; font-size:12.8px; } ${R}.sp-bos .il { zoom:.95; }
/* «Место хранения» */
${R}.sp-jy { position:absolute; inset:0; } ${R}.sp-jy > .sp-tabs { position:absolute; left:7px; top:0; } ${R}.sp-pt { position:absolute; right:6px; top:45px; height:30px; display:flex; align-items:center; gap:6px; } ${R}.sp-jy > .sp-tb { left:7px; right:6px; top:82px; bottom:13px; }
${P('sprav-oid')}.bd2 > .sp-pnl { top:0 !important; bottom:11px !important; } ${P('sprav-oid')}.bd2 > .sp-pnl:nth-child(2) { left:925px !important; right:16px !important; } ${P('sprav-oid')}.bd2 > .sp-pnl > .sp-ph { height:37px; } ${P('sprav-oid')}.bd2 > .sp-pnl > .sp-tb { top:37px !important; }
/* --- oynalar: asl px × 0.8 --- */
${R}:is(.sp-md,.m5-md) { zoom:.8; max-height:1250px !important; } ${R}.md.sp-md.sp-katta { max-height:1172px !important; }
${R}.sp-dd div { height:32px; font-size:12.8px; padding:0 13px; } ${R}.sp-dd:not([style*="z-index"]) { width:auto !important; white-space:nowrap; }
${R}.ui-ik .ui-tg svg { width:16px; height:16px; }
/* --- «Доп. функции», «Мотивация» bo'limlari --- */
${R}.m5-part { left:7px; right:6px; background:transparent; } ${R}.m5-part .m5-tb { inset:auto !important; }
${R}.m5-sec { height:39px; padding:0; border:none; font-size:14px; }
${P('dop-ball')}.m5-part { top:5px !important; bottom:6px !important; }
${P('motiv-plan')}.m5-part { top:0 !important; bottom:11px !important; } ${P('motiv-plan')}.m5-part:nth-child(1):not(:only-child) { height:572px !important; bottom:auto !important; } ${P('motiv-plan')}.m5-part:nth-child(2) { top:573px !important; bottom:29px !important; }
${P('motiv-plan')}.m5-tabs { height:45px; align-items:flex-start; } ${P('motiv-plan')}.m5-tabs .m5-btn { align-self:flex-start; margin-top:5px; } ${P('motiv-plan')}.m5-sec { height:41px; }
${P('motiv-grad')}.m5-part:nth-child(1) { height:534px !important; } ${P('motiv-grad')}.m5-part:nth-child(2) { top:541px !important; bottom:35px !important; } ${P('motiv-grad')}.m5-sec { height:41px; }
${R}.ui-sr { font-size:10px !important; line-height:14px; top:3px !important; } ${R}.ui-sr sup { font-size:8px; line-height:0; }
${R}.bd2 .m5-tb td.ik { padding:0 4px !important; text-overflow:clip; } ${R}.bd2 .m5-tb td.ik svg { width:16px; height:16px; margin-left:6px; } ${R}.bd2 .m5-tb td.ik .m5-sw { margin:0 -4px; } ${P('dop-pul')}.m5-tb td.ik .m5-sw { margin:0; }
/* asl: belgilanmaganda o'chirish — deyarli ko'rinmaydigan savat tugmasi («Ассортиментное исключение»da sarlavha yonida) */
${P('dop-istisno')}.m5-btn.dis, ${P('dop-yashir')}.m5-btn.dis { width:32px; padding:0 !important; font-size:0; background:rgba(255,255,255,.12) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' fill-opacity='.5' d='M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z'/%3E%3C/svg%3E") center/19px no-repeat !important; }
${P('dop-istisno')}.hd .bk { order:-3; } ${P('dop-istisno')}.hd .tt { order:-2; } ${P('dop-istisno')}.hd .dis { order:-1; }
/* «Чеки» / «Смены»: yuqori jadval va «В документе» */
${P('tt')}.bd2 > div:nth-child(1) { height:552px !important; } ${P('tt')}.bd2 > div:nth-child(2) { top:552px !important; } ${P('tt-smeny')}.bd2 > div:nth-child(1) { height:563px !important; } ${P('tt-smeny')}.bd2 > div:nth-child(2) { top:563px !important; }
${R}.bd2 > div > .tb { left:7px; right:6px; } ${R}.m5-past-h { left:7px; background:transparent; padding:0; gap:6px; font-size:14px; } ${R}.m5-past-h .btn[disabled] { background:rgba(0,0,0,.12); color:rgba(0,0,0,.26); opacity:1; }
`];
  // ustun kengliklari (asl o'lchov); n[] — har ustun, oxirgi 0 — to'ldiruvchi ustun
  const U = (tn, n, o = {}) => {
    const j = n.reduce((a, b) => a + b, 0);
    css.push(`${tn} table { table-layout:fixed !important; width:${o.keng ? j + 'px' : '100%'} !important; min-width:100% !important; }`);
    n.forEach((w, i) => css.push(`${tn} :is(col,th):nth-child(${i + 1}) { width:${window.SIM_ASL && !o.keng ? (w / j * 100).toFixed(3) + '%' : w + 'px'} !important; min-width:0 !important; max-width:none !important; }`));   // simda oyna kengligi har xil — ulush bilan
    if (o.th) css.push(`${tn} table thead th { height:${o.th}px; }`); if (o.td) css.push(`${tn} table tbody td { height:${o.td}px; }`);
    if (n[n.length - 1] === 0) css.push(`${tn} :is(th,td):last-child { padding:0 !important; }`);
  };
  const T = (id, n, o) => U(`.asl5 .ad[data-oyna="${id}"] .bd2 :is(.tb,.m5-tb,.sp-tb)`, n, o), L = (id, k, n, o) => U(`.asl5 .ad[data-oyna="${id}"] .bd2 > :nth-child(${k}) :is(.tb,.m5-tb,.sp-tb)`, n, o);
  T('sklady', [24, 547, 240, 892, 119]); T('tochki', [24, 80, 1200, 106, 125, 48, 73, 75, 91], { th: 58 });
  T('polz-5', [24, 240, 271, 117, 78, 106, 347, 106, 385, 150, 0], { th: 43 });
  T('tipopl', [24, 96, 1505, 160, 38]); T('nastr-5', [24, 355, 1409, 35], { td: 29 }); T('usernastr', [24, 405, 1358, 35], { td: 29 });
  T('dop-ball', [0, 40, 166, 83, 355, 237, 118, 118, 77, 116, 116, 166, 116, 54, 61], { th: 29 }); T('dop-istisno', [24, 26, 430, 160, 248, 106, 339, 106, 384], { th: 23 });
  T('dop-pul', [24, 1354, 71, 106, 40, 106, 47, 75], { th: 29 }); T('dop-vitrina', [38, 376, 251, 251, 188, 165, 188, 165, 148, 53]); T('dop-yashir', [24, 32, 240, 240, 106, 506, 106, 569]);
  L('motiv-plan', 1, [24, 273, 200, 160, 164, 236, 168, 106, 156, 106, 173, 57], { th: 29 }); L('motiv-plan', 2, [24, 101, 131, 84, 157, 160, 279, 82, 96, 149, 106, 138, 106, 153, 57], { th: 29 });
  L('motiv-grad', 1, [24, 1742, 57], { th: 24 }); L('motiv-grad', 2, [24, 582, 588, 572, 57]);
  U('.asl5 .ad[data-oyna="motiv-plan"] .bd2 > :nth-child(1):only-child .m5-tb', [24, 184, 130, 110, 135, 160, 207, 110, 159, 114, 106, 105, 106, 117, 57], { th: 29 });
  L('tt', 1, [24, 80, 136, 62, 40, 50, 78, 42, 96, 96, 110, 64, 96, 96, 72, 56, 110, 78, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 84, 100, 106, 60, 30, 0], { keng: 1, th: 43 });
  L('tt', 2, [24, 360, 200, 110, 60, 60, 92, 92, 56, 92, 52, 52, 92, 100, 88, 80, 180, 34, 0], { th: 29 }); L('tt-smeny', 1, [24, 113, 151, 106, 169, 106, 169, 240, 225, 160, 175, 160, 25, 0]);
  T('motiv-r-apt', [24, 240, 275, 287, 240, 399, 382, 158, 28], { th: 24 }); T('motiv-r-xod', [24, 240, 240, 135, 135, 135, 149, 142, 135, 135, 135, 135, 135, 135, 28], { th: 24 });
  T('sprav-tovary', [24, 26, 58, 56, 240, 96, 160, 74, 96, 96, 96, 78, 84, 84, 116, 151, 96, 96, 96, 96, 69, 96, 96, 69, 72, 106, 52, 106, 58, 112], { keng: 1, th: 43 });
  L('sprav-gruppa', 1, [24, 622, 106, 103, 51], { th: 24 }); L('sprav-gruppa', 2, [24, 306, 361, 106, 79, 34], { th: 24 });
  L('sprav-moi', 1, [41, 410, 273, 109, 59], { th: 24 }); L('sprav-moi', 2, [45, 50, 451, 300, 65], { th: 24 });
  css.push(P('sprav-strana') + '.bd2 .sp-tb .ft, ' + P('sprav-formy') + '.bd2 .sp-tb .ft { display:none; }');
  L('sprav-zamena', 1, [24, 56, 427, 160, 96, 96, 48], { th: 24 }); L('sprav-analog', 1, [32, 75, 291, 204, 128, 128, 48], { th: 24 });
  T('sprav-proizv', [24, 263, 1031, 96, 106, 52, 106, 58, 75], { th: 29, td: 24 }); T('sprav-formy', [29, 676, 557, 106, 124, 106, 138, 75], { th: 29 }); T('sprav-strana', [24, 687, 300, 106, 243, 106, 270, 75], { th: 29 });
  ['sprav-zamena', 'sprav-analog'].forEach(id => { U(`.asl5 .ad[data-oyna="${id}"] .sp-yuq .sp-tb`, [26, 56, 270, 160, 56, 76, 106, 96, 34], { th: 24 }); U(`.asl5 .ad[data-oyna="${id}"] .sp-pas .sp-tb`, [26, 56, 480, 180, 120, 34], { th: 24 }); });
  // asl «Система баллов»da № ustuni yo'q — birinchi ustun belgi (☐)
  css.push(`${P('dop-ball')}.m5-tb :is(th,td,col):nth-child(1) { display:none; }`);
  const s = document.createElement('style'); s.textContent = css.join('\n'); document.head.appendChild(s);
})();
