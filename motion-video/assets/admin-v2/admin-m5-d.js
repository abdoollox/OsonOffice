// Admin simulyatsiyasi — 5-modul (5.9, 5.11, 5.12): «Управления» → «Настройки», «Тип оплаты»; tishli g'ildirak → «Пользовательские настройки»;
// «Мотивация» → «План» (Аптеки / Сотрудник, «Сотрудники аптеки»), «Отчеты» (2 hisobot + «Фильтр»), «Градация» («Элементы градации»).
// Etalon (test Admin 1.1.7, 05.12): oson-kassa-kurs/admin/etalon/a5-nastroyki, a5-nastr-raspr, a5-nastr-asl, a5-tipoplaty, a5-polz-nastr(-1),
//   a5-motiv-plan, a5-motiv-plan-apteka, a5-motiv-plan-xodim, a5-motiv-sotrudnik, a5-motiv-gradatsiya(-yangi), a5-motiv-element-yangi,
//   a5-motiv-otchety, a5-motiv-r-apteki, a5-motiv-r-filtr, a5-motiv-r-xodim; Otajon aka «11. Мотивация», «19-20. Управления» kadrlari (tuzilma).
// Qoidalar: C.md 4 (D, C, G), B.md 2 (Мотивация). Ism, INN, API kalit, summalar — o'ylab topilgan.
// Video uchun API: A.m5.nastr / A.m5.tip / A.m5.pn (Пользовательские настройки) / A.m5.plan / A.m5.grad / A.m5.rep — har sahifa ochilganda to'ladi.
(function () {
  AdminSim.talaba = AdminSim.talaba || (() => window.SIM_TALABA === true);
  const OY = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const FIO = { apteka: 'Rahimova Dilnoza', kassir: 'Karimov Jasur', farm1: 'Toshmatova Malika', farm2: 'Yusupov Bekzod', farm3: 'Aliyeva Nodira' };
  const PEN = '<svg class="m5-pen" viewBox="0 0 24 24" width="17" height="17"><path fill="#9AA3AF" d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"/></svg>';
  const SAV = '<svg class="m5-del" viewBox="0 0 24 24" width="17" height="17"><path fill="#E6143A" d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/></svg>';
  const GEAR = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#9AA3AF" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg>';
  const SYNC = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#fff" d="M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z"/></svg>';
  const LUP = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#6B7280" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>';
  const KAL = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#6B7280" d="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z"/></svg>';
  const DN = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#757575" d="M7,10L12,15L17,10H7Z"/></svg>';
  const STORE = 'M5.06 3C4.63 3 4.22 3.14 3.84 3.42C3.46 3.7 3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.92 2.69 11.73C2.81 11.85 2.93 11.97 3.04 12.07C3.63 12.64 4.28 13 5.22 13C6.16 13 6.91 12.59 7.47 12.05C8.1 12.67 8.86 13 9.8 13C10.64 13 11.44 12.63 12 12.07C12.68 12.7 13.45 13 14.3 13C15.17 13 15.91 12.67 16.54 12.05C17.11 12.62 17.86 13 18.81 13C19.76 13 20.43 12.65 21 12.06C21.09 11.97 21.18 11.87 21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59C8.61 10.3 8.5 10 8.5 9.66V9.5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7M3 14.03V19C3 20.11 3.89 21 5 21C9.67 21 14.33 21 19 21C20.1 21 21 20.11 21 19V14.05C20.45 14.63 19.75 14.96 19 15C18 15.03 17.25 14.74 16.54 14.05C15.94 14.65 15.14 15 14.3 15C13.4 15 12.6 14.64 12 14.07C11.43 14.64 10.65 15 9.78 15C8.87 15 8.07 14.65 7.47 14.05C6.89 14.64 6.1 15 5.23 15C4.33 15 3.66 14.65 3 14.03Z';
  const ODAM = 'M12,5.5A3.5,3.5 0 0,1 15.5,9A3.5,3.5 0 0,1 12,12.5A3.5,3.5 0 0,1 8.5,9A3.5,3.5 0 0,1 12,5.5M5,8C5.56,8 6.08,8.15 6.53,8.42C6.38,9.85 6.8,11.27 7.66,12.38C7.16,13.34 6.16,14 5,14A3,3 0 0,1 2,11A3,3 0 0,1 5,8M19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14C17.84,14 16.84,13.34 16.34,12.38C17.2,11.27 17.62,9.85 17.47,8.42C17.92,8.15 18.44,8 19,8M5.5,18.25C5.5,16.18 8.41,14.5 12,14.5C15.59,14.5 18.5,16.18 18.5,18.25V20H5.5V18.25M0,20V18.5C0,17.11 1.89,15.94 4.45,15.6C3.86,16.28 3.5,17.22 3.5,18.25V20H0M24,20H20.5V18.25C20.5,17.22 20.14,16.28 19.55,15.6C22.11,15.94 24,17.11 24,18.5V20Z';

  const CSS = `
  .ad .m5-tb { position:absolute; inset:6px; background:#fff; display:flex; flex-direction:column; }
  .ad .m5-tb .tw { flex:1; overflow:auto; }
  .ad .m5-tb table { border-collapse:collapse; table-layout:fixed; font-size:13px; color:#1F2937; }
  .ad .m5-tb th { position:sticky; top:0; z-index:1; background:#fff; color:#6B7280; font-weight:700; font-size:10.5px; text-align:left; padding:3px 5px; line-height:1.15; vertical-align:bottom; border-bottom:1px solid #DDE1E6; border-right:1px solid #EEF0F3; height:26px; }
  .ad .m5-tb th .sa { float:right; font-size:11px; color:#1F2937; } .ad .m5-tb th .sa sup { font-size:8px; }
  .ad .m5-tb td { padding:3px 5px; height:26px; border-bottom:1px solid #E7EAEE; border-right:1px solid #F1F2F4; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ad .m5-tb td.w { white-space:normal; line-height:1.3; }
  .ad .m5-tb td.n, .ad .m5-tb th.n { text-align:right; } .ad .m5-tb td.c, .ad .m5-tb th.c { text-align:center; }
  .ad .m5-tb tr.r:hover td { background:#F5F8FD; } .ad .m5-tb tr.sel td { background:#E3EDFB; }
  .ad .m5-tb tr.jm td { font-weight:700; background:#fff; }
  .ad .m5-tb td.em { text-align:center; color:#9AA3AF; }
  .ad .m5-tb td.ik { text-align:right; padding-right:8px; } .ad .m5-tb td.ik svg { vertical-align:middle; margin-left:8px; cursor:pointer; }
  .ad .m5-tb .ft { height:34px; flex:none; display:flex; align-items:center; justify-content:flex-end; gap:16px; padding:0 14px; font-size:11px; color:#4B5563; border-top:1px solid #EEF0F3; }
  .ad .m5-tb .ft select { height:20px; font-size:11px; border:1px solid #CBD2DB; border-radius:2px; }
  .ad .m5-sw { width:34px; height:14px; border-radius:7px; background:#9DB8EA; position:relative; display:inline-block; vertical-align:middle; }
  .ad .m5-sw:after { content:''; position:absolute; right:-2px; top:-3px; width:20px; height:20px; border-radius:50%; background:#2C5BB8; box-shadow:0 1px 3px rgba(0,0,0,.3); }
  .ad .m5-sw.off { background:#D5D9DE; } .ad .m5-sw.off:after { right:auto; left:-2px; background:#F5F5F5; }
  /* 10.12 (Humoyun 5.9): «Касса — Настройки окна аналогов» — Vuetify «inset» tugmacha: oq doiracha yo'lakcha ichida, o'rtada */
  .ad .m5-swi { position:relative; display:inline-block; vertical-align:middle; width:46px; height:26px; border-radius:13px; background:rgba(0,0,0,.13); }
  .ad .m5-swi:after { content:''; position:absolute; left:5px; top:4px; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:0 1px 1px rgba(0,0,0,.08); }
  .ad .m5-swi.on { background:#3873D3; } .ad .m5-swi.on:after { left:23px; }   /* yoqilgan holat — TAXMIN (etalonda faqat o'chiq holat bor) */
  .ad .m5-btn { height:30px; padding:0 14px; border:none; border-radius:3px; background:#3873D3; color:#fff; font-size:13px; display:inline-flex; align-items:center; gap:8px; white-space:nowrap; cursor:pointer; }
  .ad .m5-btn.lt { background:#6CA4FF; } .ad .m5-btn.ic { width:30px; padding:0; justify-content:center; background:#6CA4FF; }
  .ad .m5-btn.wh { background:#fff; color:#1F2937; border:1px solid #CBD2DB; } .ad .m5-btn.rd { background:#FF5252; } .ad .m5-btn.or { background:#FB8C00; }
  .ad .m5-btn.dis { background:#E0E0E0; color:#A3A3A3; cursor:default; }
  .ad .m5-flt { position:relative; height:30px; padding:0 12px; display:inline-flex; align-items:center; color:#1F2937; font-size:13px; cursor:pointer; border-radius:3px; background:#fff; }
  .ad .m5-flt i { position:absolute; right:2px; top:2px; width:7px; height:7px; border-radius:50%; background:#FF5252; }
  .ad .m5-ex { height:30px; padding:0 12px; display:inline-flex; align-items:center; border:1px solid #CBD2DB; border-radius:3px; font-size:13px; color:#1F2937; background:#fff; }
  .ad .m5-q { width:190px; height:30px; border:1px solid #CBD2DB; border-radius:3px; display:flex; align-items:center; padding:0 6px 0 10px; color:#9AA3AF; font-size:13px; background:#fff; }
  .ad .m5-q span { flex:1; }
  .ad .m5-tabs { height:42px; flex:none; display:flex; align-items:flex-end; gap:6px; padding:0 8px 0 10px; font-size:12px; }
  .ad .m5-tabs > .m5-btn { align-self:center; }
  .ad .m5-tabs span { padding:0 14px 8px; color:#9AA3AF; cursor:pointer; border-bottom:2px solid transparent; }
  .ad .m5-tabs span.on { color:#3873D3; border-bottom-color:#3873D3; font-weight:600; }
  .ad .m5-tabs .sp { flex:1; border:none; padding:0; }
  .ad .m5-sec { height:40px; display:flex; align-items:center; gap:8px; padding:0 10px; font-weight:700; font-size:13px; color:#1F2937; border-top:1px solid #E3E7EC; }
  .ad .m5-sec .sp { flex:1; }
  .ad .m5-part { position:absolute; left:6px; right:6px; background:#fff; display:flex; flex-direction:column; }
  .ad .m5-part .m5-tb { position:relative; inset:auto; flex:1; min-height:0; }
  .ad .m5-cards { position:absolute; left:8px; top:8px; display:flex; flex-wrap:wrap; }
  .ad .m5-card { width:160px; height:144px; margin:8px; box-sizing:border-box; background:#fff; border:1px solid #E3E8EF; border-radius:8px; padding:18px 10px 0; text-align:center; cursor:pointer; }
  .ad .m5-card .ic { width:44px; height:44px; border-radius:6px; background:#F2F6FA; display:grid; place-items:center; margin:0 auto 12px; }
  .ad .m5-card .nm { font-size:13px; font-weight:700; color:#3873D3; line-height:19px; }
  .ad .md.m5-md .mh { height:62px; padding:0 20px 0 22px; font-size:18px; color:#1F2937; } .ad .md.m5-md .mh small { font-size:13px; color:#374151; }
  .ad .md.m5-md .mh .x { width:38px; height:34px; border-color:#3F4A63; }
  .ad .md.m5-md .mb { padding:2px 22px 4px; overflow:visible; } .ad .md.m5-md .mf { padding:10px 22px 20px; }
  .ad .md.m5-md .mf .btn { width:240px; height:34px; justify-content:center; background:#3873D3; font-size:13px; }
  .ad .md.m5-md .mf .btn.rd { background:#FF5252; } .ad .md.m5-md .mf .btn.f1 { flex:1; width:auto; }
  .ad .m5-f { margin:0 0 14px; } .ad .m5-f label { display:block; font-size:11.5px; color:#4B5563; margin-bottom:5px; }
  .ad .m5-f .in { height:38px; border:1px solid #9AA3AF; border-radius:3px; display:flex; align-items:center; padding:0 10px; font-size:14px; color:#1F2937; background:#fff; position:relative; }
  .ad .m5-f .in.ro { border-color:#D5D9DE; color:#9AA3AF; } .ad .m5-f .in.n { justify-content:flex-end; }
  .ad .m5-f .in .v { flex:1; white-space:nowrap; overflow:hidden; } .ad .m5-f .in.n .v { text-align:right; }
  .ad .m5-f .in svg { flex:none; margin-left:6px; }
  .ad .m5-f .in.ta { height:52px; align-items:flex-start; padding-top:8px; }
  .ad .m5-f .in.foc { border-color:#3873D3; box-shadow:inset 0 0 0 1px #3873D3; }
  .ad .m5-f .hint { font-size:10px; color:#E31B23; margin-top:3px; }
  .ad .m5-row { display:flex; gap:16px; } .ad .m5-row > * { flex:1; }
  .ad .m5-ck { display:flex; align-items:center; gap:10px; font-size:14px; color:#374151; margin:12px 0 14px; cursor:pointer; }
  .ad .m5-ck i { width:17px; height:17px; border:2px solid #757575; border-radius:2px; display:inline-grid; place-items:center; flex:none; }
  .ad .m5-ck i.on { border-color:#3874D8; background:#3874D8; } .ad .m5-ck i.on:after { content:''; width:4px; height:8px; border:solid #fff; border-width:0 2px 2px 0; transform:rotate(45deg) translate(-1px,-1px); }
  .ad .m5-dd { position:absolute; left:-1px; right:-1px; top:37px; background:#fff; box-shadow:0 5px 14px rgba(0,0,0,.2); z-index:5; font-size:14px; }
  .ad .m5-dd div { padding:10px 12px; } .ad .m5-dd div.on { background:#EEF3FB; }
  .ad .m5-ddk .m5-dd div.on { color:#3873D3; } /* 12.12 «Тип цены» (etalon sahifa-8): tanlangan band ko'k matn */
  .ad .m5-blur { filter:blur(4px); }
  .ad .sb .us .gr.m5-on svg { stroke:#FFD830; }
  `;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }

  // ---------- ma'lumot (D.m5) ----------
  const oyIso = D => D.bugun.slice(0, 7);
  const oyNom = (iso, vergul) => OY[+iso.slice(5, 7) - 1] + (vergul ? ', ' : ' ') + iso.slice(0, 4);
  const kunlar = iso => new Date(+iso.slice(0, 4), +iso.slice(5, 7), 0).getDate();
  function tayyorla(D) {
    if (D.m5 && D.m5.v === 2) { if (!D.m5.prog.kassir) D.m5.prog.kassir = 104; return D.m5; }
    const oy = oyIso(D), vt = D.bugun.split('-').reverse().join('.');
    D.m5 = { v: 2,
      tip: [[1, 'Наличные', 'Наличные', 1], [2, 'Uzcard', 'Банковская карта', 1], [3, 'Humo', 'Банковская карта', 1], [5, 'Единый QR', 'Банковская карта', 0],
        [10, 'Click', 'Онлайн-оплата', 1], [11, 'Payme', 'Онлайн-оплата', 1], [12, 'Uzum', 'Онлайн-оплата', 1], [13, 'Xazna', 'Онлайн-оплата', 0],
        [20, 'Страхование', 'Страховая компания', 1], [30, 'Кредит', 'Кредит', 1], [40, 'UDS', 'UDS', 1], [50, 'Банковский перевод', 'Банковский перевод', 1]],
      pn: [0, 0, 0],                     // Пользовательские настройки: tashqi kod, partiya kodi, F2 по Enter
      // «План»: Аптека №2 va №3 — oldindan qo'yilgan (hisobotda reyting uchun); Аптека №1 — darsda yaratiladi
      planlar: [{ id: 'pl3', filial: 'f3', oy, plan: 80000000, bonus: 1600000, izoh: '', vaqt: vt + ' 09:12' }, { id: 'pl4', filial: 'f4', oy, plan: 60000000, bonus: 1200000, izoh: '', vaqt: vt + ' 09:14' }],
      xplan: [],
      grad: [], // [{ id, nom, def, el:[[dan, gacha, na]] }]
      // hisobot uchun faktlar: prognoz % (shu tempda oy oxiriga)
      prog: { f2: 98, f3: 104, f4: 91, farm1: 98, farm2: 101, farm3: 90, kassir: 104 },
    };
    return D.m5;
  }
  const M = A => tayyorla(A.D);
  const fm = (A, n) => A.fmt(n, Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);
  const vaqt = A => A.D.bugun.split('-').reverse().join('.') + ' ' + '10:' + String(10 + (M(A).planlar.length + M(A).xplan.length) * 3).padStart(2, '0');

  // ---------- umumiy qismlar ----------
  function btn(A, matn, cls, fn) { const b = A.h('span', 'm5-btn ' + (cls || ''), matn); if (fn) b.onclick = fn; return b; }
  // «Импорт/Экспорт» (Система баллов / скидок) — haqiqiy test Admin 1.1.8 (16.12): menyu «Экспорт» | «Импорт»; «Импорт» → «Настройки импорта»:
  //   ◉ Импорт на уровне товара / ○ Импорт на уровне партии · Филиалы (☐ Выбрать все филиалы + ro'yxat) · izoh · ☑ Удалить существующие данные и перезаписать при импорте · «Применить».
  //   «Применить» dan keyin fayl tanlanadi; Excel shabloni manbada yo'q — simulyatsiyada fayl qabul qilinmaydi (xabar). «Экспорт» — jadvalni Excel'ga.
  function ieBtn(A, nom) {
    const b = btn(A, 'Импорт/Экспорт', 'or'); b.setAttribute('data-t', 'ie');
    b.onclick = e => {
      e.stopPropagation(); const old = A.app.querySelector('.m5-iedd'); if (old) return old.remove();
      const r = b.getBoundingClientRect(), ar = A.app.getBoundingClientRect(), sk = ar.width / A.app.offsetWidth || 1;
      const dd = A.h('div', 'mm-dd m5-iedd', '<div data-t="ie-ex">Экспорт</div><div data-t="ie-im">Импорт</div>');
      dd.style.cssText = `position:absolute;z-index:50;left:${(r.left - ar.left) / sk}px;top:${(r.bottom - ar.top) / sk + 2}px;min-width:150px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.2);border-radius:4px;font-size:13px`;
      dd.querySelectorAll('div').forEach(x => x.style.cssText = 'padding:9px 14px;cursor:pointer');
      dd.querySelector('[data-t=ie-ex]').onclick = () => { dd.remove(); A.excel.nom = nom; A.excel(); };
      dd.querySelector('[data-t=ie-im]').onclick = () => { dd.remove(); ieImport(A); };
      A.app.appendChild(dd); setTimeout(() => document.addEventListener('click', () => dd.remove(), { once: true }), 0);
    };
    return b;
  }
  function ieImport(A) {
    const { h } = A; const t = h('div'); let daraja = 'tovar', hammasi = false, ochir = true; const fil = new Set();
    const chiz = () => {
      const rb = (k, m) => `<label data-t="ie-${k}" style="display:flex;align-items:center;gap:8px;margin:6px 0;cursor:pointer"><span style="width:14px;height:14px;border-radius:50%;border:2px solid ${daraja === k ? '#1976D2' : '#888'};display:grid;place-items:center">${daraja === k ? '<i style="width:8px;height:8px;border-radius:50%;background:#1976D2"></i>' : ''}</span>${m}</label>`;
      t.innerHTML = rb('tovar', 'Импорт на уровне товара') + rb('partiya', 'Импорт на уровне партии') +
        `<div style="margin-top:14px;font-size:12px;color:#555">Филиалы</div><label data-t="ie-hammasi" style="display:flex;gap:6px;font-size:12px;margin:6px 0;cursor:pointer"><input type="checkbox"${hammasi ? ' checked' : ''}>Выбрать все филиалы</label>
        <div data-t="ie-fil" style="border:1px solid #CBD2DB;border-radius:4px;min-height:30px;padding:4px 8px;font-size:12px">${A.D.filiallar.map(f => `<label style="display:block"><input type="checkbox" data-f="${A.esc(f.id)}"${hammasi || fil.has(f.id) ? ' checked' : ''}> ${A.esc(A.filNom(f.id))}</label>`).join('')}</div>
        <div style="font-size:12px;color:#555;margin:6px 0 12px">Если филиалы не выбраны, баллы применяются ко всем филиалам</div>
        <label data-t="ie-ochir" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox"${ochir ? ' checked' : ''}>Удалить существующие данные и перезаписать при импорте</label>`;
      t.querySelector('[data-t=ie-tovar]').onclick = () => { daraja = 'tovar'; chiz(); };
      t.querySelector('[data-t=ie-partiya]').onclick = () => { daraja = 'partiya'; chiz(); };
      t.querySelector('[data-t=ie-hammasi] input').onchange = e => { hammasi = e.target.checked; chiz(); };
      t.querySelectorAll('[data-f]').forEach(c => c.onchange = () => { c.checked ? fil.add(c.dataset.f) : fil.delete(c.dataset.f); });
      t.querySelector('[data-t=ie-ochir] input').onchange = e => { ochir = e.target.checked; };
    };
    chiz();
    modal(A, 'Настройки импорта', '', t, 460, [['Применить', '', () => {
      const fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.xlsx,.xls';
      fi.onchange = () => { if (fi.files[0]) A.xabar('Импорт: в симуляции файл не загружается', 'w'); };
      fi.click();
    }]]);
  }
  const syncB = (A, fn) => btn(A, SYNC, 'ic', () => { fn ? fn() : A.yangila(); A.xabar('Обновлено'); });
  const fltB = (A, fn) => { const b = A.h('span', 'm5-flt', 'Фильтр<i></i>'); if (fn) b.onclick = fn; return b; };
  const exB = (A, dis) => { const b = A.h('span', 'm5-ex', 'Экспорт EXCEL'); if (dis) b.style.color = '#BDBDBD'; b.onclick = () => A.excel(); return b; };
  const qB = A => A.h('span', 'm5-q', '<span>Поиск (F2)</span>' + LUP);
  // jadval: ust [{n, k, w, o, sa, wr}], rows; o: { jami(rows)->[...] , ik(r)->html, gear, sel(r), onRow, ichki }
  function jadval(A, o) {
    const { h } = A; const tb = h('div', 'm5-tb'), tw = h('div', 'tw'), t = h('table'), ft = h('div', 'ft'); tw.appendChild(t); tb.append(tw, ft);
    const chiz = rows => {
      const ust = [{ n: '№', k: (r, i) => i + 1, w: 30 }].concat(o.ust); if (o.ik || o.gear) ust.push({ n: '', nh: o.gear ? GEAR : '', k: r => o.ik ? o.ik(r) : '', w: o.ikW || 64, o: 'ik' });
      t.style.width = o.toliq ? '100%' : ust.reduce((s, u) => s + (u.w || 100), 0) + 'px';
      t.innerHTML = '<colgroup>' + ust.map(u => `<col style="width:${u.w ? u.w + 'px' : 'auto'}">`).join('') + '</colgroup><thead><tr>' +
        ust.map(u => `<th class="${u.o || ''}">${u.sa ? `<span class="sa">↑<sup>${u.sa}</sup></span>` : ''}${u.nh != null ? u.nh : A.esc(u.n)}</th>`).join('') + '</tr></thead>';
      const tbody = h('tbody');
      if (!rows.length) tbody.innerHTML = `<tr><td colspan="${ust.length}" class="em">Отсутствуют данные</td></tr>`;
      rows.forEach((r, i) => {
        const tr = h('tr', 'r' + (o.sel && o.sel(r, i) ? ' sel' : ''));
        tr.innerHTML = ust.map(u => `<td class="${u.o || ''}${u.wr ? ' w' : ''}">${u.k(r, i) ?? ''}</td>`).join('');
        tr.onclick = e => { if (e.target.closest('.m5-pen,.m5-del,.m5-sw')) return; t.querySelectorAll('tr.sel').forEach(x => x.classList.remove('sel')); tr.classList.add('sel'); o.onRow && o.onRow(r, i, tr); };
        o.ichki && o.ichki(tr, r, i); tbody.appendChild(tr);
      });
      if (o.jami && (rows.length || o.jamiBosh)) { const j = o.jami(rows); const tr = h('tr', 'jm'); tr.innerHTML = ust.map((u, k) => `<td class="${u.o || ''}">${k === 0 ? rows.length : (j[u.n] ?? '')}</td>`).join(''); tbody.appendChild(tr); }
      t.appendChild(tbody);
      ft.innerHTML = `Строк: <select><option>50</option></select><span>${rows.length ? '1' : '0'} - ${rows.length} из ${rows.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0;border:1px solid #CBD2DB;padding:0 14px">1</b> › ›|</span>`;
      tb.rows = rows;
    };
    chiz(o.rows); tb.qayta = chiz;
    tb.qator = i => tb.querySelectorAll('tbody tr.r')[i];
    tb.ustun = nom => { const ths = [...t.querySelectorAll('thead th')]; const j = ths.findIndex(th => th.textContent.replace(/↑\d*/g, '').trim() === nom); return j < 0 ? [] : [ths[j], ...[...t.querySelectorAll('tbody tr')].map(r => r.children[j]).filter(Boolean)]; };
    tb.kat = (i, nom) => { const ths = [...t.querySelectorAll('thead th')]; const j = ths.findIndex(th => th.textContent.replace(/↑\d*/g, '').trim() === nom); const r = tb.qator(i); return r && j >= 0 ? r.children[j] : null; };
    tb.jami = () => tb.querySelector('tbody tr.jm');
    return tb;
  }
  // forma maydoni (Vuetify outlined-ga o'xshash): tur — 'text' | 'num' | 'sel' | 'oy' | 'sana' | 'ta'
  function fld(A, lbl, tur, v, o = {}) {
    const f = A.h('div', 'm5-f'); f.innerHTML = `<label>${A.esc(lbl)}</label><div class="in${o.ro ? ' ro' : ''}${tur === 'num' ? ' n' : ''}${tur === 'ta' ? ' ta' : ''}"><span class="v"></span>${tur === 'sel' ? DN : tur === 'oy' || tur === 'sana' ? KAL : ''}</div>`;
    const inn = f.querySelector('.in'), vv = f.querySelector('.v');
    f.qiy = x => { f.v = x; vv.textContent = x == null ? '' : tur === 'num' && x !== '' ? fm(A, +x) : x; if (o.blur) vv.classList.add('m5-blur'); return f; };
    f.in = inn; f.foc = on => inn.classList.toggle('foc', on !== false);
    f.hint = m => { let x = f.querySelector('.hint'); if (!m) { if (x) x.remove(); return; } if (!x) { x = A.h('div', 'hint'); f.appendChild(x); } x.textContent = m; };
    f.variantlar = o.variantlar || [];
    f.ochDd = (on = true) => { const d = inn.querySelector('.m5-dd'); if (d) d.remove(); if (!on) return null; const dd = A.h('div', 'm5-dd', f.variantlar.map(x => `<div${x === f.v ? ' class="on"' : ''}>${A.esc(x)}</div>`).join('')); inn.appendChild(dd); f.dd = dd; return dd; };
    if (tur === 'sel') inn.onclick = () => { if (inn.querySelector('.m5-dd')) return f.ochDd(false); const dd = f.ochDd(); dd.onclick = e => { const i = [...dd.children].indexOf(e.target); if (i >= 0) { f.qiy(f.variantlar[i]); f.ochDd(false); o.ozg && o.ozg(f.v); } e.stopPropagation(); }; };
    f.qiy(v);
    // o'quvchi rejimi (window.SIM_TALABA): matn/son/sana maydonlariga qo'lda yozish mumkin (video rejimida maydonlar faqat skript bilan to'ldiriladi)
    if (AdminSim.talaba() && tur !== 'sel' && !o.ro) {
      vv.contentEditable = 'true'; vv.style.outline = 'none'; vv.style.minWidth = '20px'; vv.spellcheck = false;
      inn.addEventListener('click', () => { if (document.activeElement !== vv) vv.focus(); });
      vv.addEventListener('focus', () => { f.foc(true); if (tur === 'num' && f.v !== '' && f.v != null) vv.textContent = String(f.v); });
      vv.addEventListener('blur', () => { f.foc(false); if (tur === 'num') f.qiy(f.v); });
      vv.addEventListener('input', () => { const s = vv.textContent; f.v = tur === 'num' ? (s.trim() === '' ? '' : parseFloat(s.replace(/\s/g, '').replace(',', '.')) || 0) : s; });
    }
    return f;
  }
  const ck = (A, matn, on) => { const l = A.h('div', 'm5-ck', `<i class="${on ? 'on' : ''}"></i><span>${A.esc(matn)}</span>`); l.on = !!on; l.qoy = v => { l.on = v; l.querySelector('i').classList.toggle('on', v); }; l.onclick = () => l.qoy(!l.on); return l; };
  function modal(A, tt, kichik, tana, w, tug) {
    const m = A.modal(tt, tana, { w, tugmalar: tug }); m.el.classList.add('m5-md');
    m.el.querySelector('.mh span').innerHTML = A.esc(tt) + (kichik ? ' | <small>' + A.esc(kichik) + '</small>' : ''); return m;
  }
  const menyuPast = A => setTimeout(() => { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; }, 0);
  const menyuPastS = A => { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; };

  const sah = (nom, fn) => AdminSim.sahifa(nom, (A, bd, p) => { A.m5 = A.m5 || {}; return fn(A, bd, p); });
  // =============== УПРАВЛЕНИЯ → НАСТРОЙКИ ===============
  const NASTR = [['Настройки распределения', 'В этой настройке можно указать приоритет и коэффициенты для распределения товаров по филиалам.'],
    ['Настройки xtrace.aslbelgisi.uz (Asl belgisi)', 'В этой настройке можно указать INN, API ключ, включить автоматическое обновление и проверить валидность API ключа.'],
    ['Корректировка потребности по наличию', 'Если товар был в наличии меньше указанного процента времени, применяется корректировка в зависимости от категории.'],
    ['Порог пикового спроса', 'Определяет уровень, при превышении которого спрос считается пиковым. Рассчитывается на основе среднего и медианного спроса с применением коэффициентов.'],
    ['Касса — Настройки окна аналогов', 'Настройка источников и порядка сортировки.'],
    ['Ставка НДС при продаже', 'В данной настройке можно выбрать ставку НДС при продаже товаров (0%, 6% или 12%).'],
    ['Запрет продаж выше референтной цены', 'Запретить продажу, если цена товара выше референтной цены'],
    ['Настройка мест хранения', 'Источник управления местами хранения']];
  // o'quvchi rejimi — haqiqiy Admin 1.1.8 (etalon-1.1.8/nastr.jpg, qoshimcha-2026-12-14.md): 2-qator matni yangi, 9 va 10-qatorlar qo'shilgan; video rejimida NASTR (1.1.7) qoladi
  const NASTR118 = NASTR.map((r, i) => i === 1 ? [r[0], 'Укажите ИНН и API-ключ, управляйте интеграцией и обновляйте ключ. Ключ проверяется при сохранении.'] : r).concat([
    ['Автооткрытие накладной на внутреннее перемещение (58 мм)', 'После успешной активации исходящего перемещения накладная открывается в новой вкладке. По умолчанию выключено.'],
    ['Запрет продажи товаров с истекшим или истекающим сроком годности', 'Запретить добавление в чек и продажу на кассе товаров, срок годности которых истёк или истекает через указанное количество дней или раньше.']]);
  // admin-210.js dagi 'nastr' (2.10–2.12 darslari) o'zgarmaydi; 5.9 uchun etalon 1.1.7 bo'yicha alohida nusxa — 'nastr-5' (menyuda «Настройки» belgilanadi)
  sah('nastr-5', (A, bd) => {
    A.sarlavha('Настройки'); menyuPast(A);
    const ROWS = AdminSim.talaba() ? NASTR118 : NASTR;
    const tb = jadval(A, { toliq: true, rows: ROWS, ust: [{ n: 'Наименование', k: r => A.esc(r[0]), w: 230, wr: 1 }, { n: 'Описание', k: r => A.esc(r[1]), wr: 1 }],
      ik: () => PEN, ikW: 40, ichki: (tr, r, i) => { tr.querySelector('.m5-pen').onclick = () => och(i); } });
    tb.querySelectorAll('thead th')[2].insertAdjacentHTML('afterbegin', '<span class="sa">↑</span>');
    bd.appendChild(tb);
    function och(i) {
      if (i === 0) return raspr();
      if (i === 1) return asl();
      if (i === 2 && AdminSim.korrOyna) { const md = AdminSim.korrOyna(A); A.m5.korr = A.korrForma; return md; }   // admin-210.js (etalon «18.2» 07:54): «Норматив наличия %» = 25
      if (i === 3) return porog();
      if (i === 4) return analog();
      if (i === 5) return bitta('Ставка НДС при продаже', 'Ставка НДС', '', 500, 'nds', ['0%', '6%', '12%']);   // 13.12: ro'yxat — etalon a5-nds-royxat.jpg (1.1.8)
      if (i === 6) return bitta('Запрет продаж выше референтной цены', 'Тип цены', 'Макс цена', 560, 'zapret', ['Макс цена', 'Мин цена']);   // 12.12: ro'yxat — etalon referent-narx/manba/sahifalar/sahifa-8.mhtml (1.1.7-33)
      if (i === 7) return bitta('Настройка мест хранения', 'Источник управления', 'Админ', 560, 'mesta');
      if (i === 8) return avto58();
      if (i === 9) return muddat();
      A.xabar(ROWS[i][0] + ': simulyatsiyada oyna yo\'q', 'w');
    }
    // «Настройки распределение» (etalon a5-nastr-raspr: 1100×650, sarlavha shunday — «распределение»): Поиск (F2), ⟳, ⤢, ✕; Филиал ↑1, Тип, Приоритет, Коэффициент
    function raspr() {
      const t = A.h('div'); t.style.cssText = 'height:560px;position:relative';
      // qiymatlar D.m5.raspr da saqlanadi ({ filialId: { pr, k } }); bo'lmasa — avvalgi namuna (1/2/3, 1/0,8/0,6) — video kadri o'zgarmaydi
      const RS = M(A).raspr || {};
      const rows = A.D.filiallar.filter(f => f.tur === 'ТТ').map((f, i) => [f.nom, RS[f.id] ? RS[f.id].pr : ['1', '2', '3'][i], RS[f.id] ? RS[f.id].k : ['1', '0,8', '0,6'][i], f.id]);
      // o'quvchi rejimi: «Приоритет» / «Коэффициент» katakchalari tahrirlanadi (etalon a5-nastr-raspr — katakcha kulrang kiritish maydoni; alohida «Сохранить» yo'q,
      //   qiymat katakdan chiqqanda saqlanadi — TAXMIN, asl dasturda saqlanish payti ko'rilmagan)
      const tal = AdminSim.talaba();
      const kat = (r, j) => tal ? `<input class="m5-rin" data-j="${j}" value="${A.esc(r[j])}" style="width:100%;box-sizing:border-box;height:24px;border:none;background:#F5F5F5;border-radius:3px;text-align:right;font:inherit;padding:0 6px">` : r[j];
      const jt = jadval(A, { toliq: true, rows, ust: [{ n: 'Филиал', sa: 1, k: r => r[0] }, { n: 'Тип', k: () => 'Торговая точка', w: 200 }, { n: 'Приоритет', k: r => kat(r, 1), w: 120, o: 'n' }, { n: 'Коэффициент', k: r => kat(r, 2), w: 120, o: 'n' }], gear: 1, ik: () => '', ikW: 40,
        ichki: (tr, r) => { tr.querySelectorAll('.m5-rin').forEach(inp => { inp.onchange = () => { const S = M(A); S.raspr = S.raspr || {};
          const x = S.raspr[r[3]] || (S.raspr[r[3]] = { pr: r[1], k: r[2] }); if (inp.dataset.j === '1') x.pr = inp.value.trim(); else x.k = inp.value.trim(); A.saqla(); A.xabar('Успешно'); }; }); } });
      jt.querySelector('.ft').remove(); jt.style.inset = '0'; t.appendChild(jt);
      const m = modal(A, 'Настройки распределение', '', t, 1100);
      const mh = m.el.querySelector('.mh'); mh.querySelector('.x').before(A.h('span', 'm5-q', '<span>Поиск (F2)</span>' + LUP), btn(A, SYNC, 'ic'), A.h('span', 'm5-btn wh', '⤢'));
      [...mh.children].forEach((e, j) => { if (j) e.style.marginLeft = '8px'; }); mh.querySelector('.m5-q').style.marginLeft = 'auto';
      A.m5.raspr = { el: m.el, jadval: jt, yop: m.yop }; return A.m5.raspr;
    }
    // «Настройки xtrace.aslbelgisi.uz (Asl belgisi)» (etalon a5-nastr-asl: 600×344): ИНН, API ключ (+ «Как получить API ключ?»), ☑ Автообновление, «Сохранить»
    function asl() {
      const t = A.h('div'); const inn = fld(A, 'ИНН', 'text', '', { blur: 1 }), key = fld(A, 'API ключ', 'text', '', { blur: 1 });
      key.querySelector('label').innerHTML = 'API ключ<a style="float:right;color:#1976D2;font-size:11px">Как получить API ключ?</a>';
      const av = ck(A, 'Автообновление', true); t.append(inn, key, av);
      const m = modal(A, 'Настройки xtrace.aslbelgisi.uz (Asl belgisi)', '', t, 600, [['Сохранить', '', () => { A.xabar('Успешно'); }]]);
      A.m5.asl = { el: m.el, inn, key, av, yop: m.yop, toldir: () => { inn.qiy('3 0 7 4 5 8 2 1 9'.replace(/ /g, '')); key.qiy('ak_7f3c2e9b51d84a06b2c7e1f0'); } };
      return A.m5.asl;
    }
    // «Касса — Настройки окна аналогов» (etalon dom/a5-nastr-qator5: 784×800, 5.9): «Окно аналога всегда открыто» (o'chiq); ✥, №, Категория, Порядок, Источник отображения, Не закрывать
    function analog() {
      const t = A.h('div'); t.style.cssText = 'height:935px;position:relative';
      const top = A.h('div', 'm5-anTop', 'Окно аналога всегда открыто<span class="m5-swi" style="margin-left:12px"></span>'); top.style.cssText = 'display:flex;align-items:center;padding:4px 8px 18px;font-size:13px;color:#333';
      const sel = v => `<span style="display:flex;align-items:center;justify-content:space-between;background:#F5F5F5;border-radius:4px;padding:0 8px 0 12px;height:32px;font-size:16px">${v}${DN}</span>`;
      const MOV = '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#757575" d="M13,11H18L16.5,9.5L17.92,8.08L21.84,12L17.92,15.92L16.5,14.5L18,13H13V18L14.5,16.5L15.92,17.92L12,21.84L8.08,17.92L9.5,16.5L11,18V13H6L7.5,14.5L6.08,15.92L2.16,12L6.08,8.08L7.5,9.5L6,11H11V6L9.5,7.5L8.08,6.08L12,2.16L15.92,6.08L14.5,7.5L13,6V11Z"/></svg>';
      const jt = jadval(A, { toliq: true, rows: [['Аналог', '1'], ['Замена', '2']], sel: (r, i) => i === 0,
        ust: [{ n: 'Категория', k: r => r[0] }, { n: 'Порядок', k: r => sel(r[1]), w: 118 }, { n: 'Источник отображения', k: () => sel('Oson Apteka'), w: 200 }, { n: 'Не закрывать', k: () => '<span class="m5-swi"></span>', w: 98 }] });
      jt.querySelector('.ft').remove(); jt.style.cssText = 'position:absolute;inset:44px 0 0 0;border:1px solid #E0E0E0';
      jt.querySelectorAll('tbody td').forEach(td => { td.style.cssText += ';height:41px;font-size:16px;padding:2px 6px'; });
      jt.querySelector('thead tr').insertAdjacentHTML('afterbegin', '<th style="width:30px"></th>'); jt.querySelector('colgroup').insertAdjacentHTML('afterbegin', '<col style="width:30px">');
      jt.querySelectorAll('tbody tr.r').forEach(tr => tr.insertAdjacentHTML('afterbegin', '<td style="text-align:center">' + MOV + '</td>'));
      t.append(top, jt);
      // holat D.m5.analog = { ochiq, neZak:[Аналог, Замена] } — bo'lmasa hammasi o'chiq (etalon). O'quvchi rejimida tugmachalar bosiladi va darhol saqlanadi
      //   (etalonda «Сохранить» tugmasi yo'q — darhol saqlanishi TAXMIN). Yoqilgan ko'rinish (ko'k) — Vuetify v-switch odatiy rangi, TAXMIN.
      const AN = M(A).analog || { ochiq: false, neZak: [false, false] };
      const swEl = [top.querySelector('.m5-swi'), ...jt.querySelectorAll('tbody tr.r .m5-swi')];
      const chizSw = () => { swEl[0].classList.toggle('on', !!AN.ochiq); swEl.slice(1).forEach((s, i) => s.classList.toggle('on', !!AN.neZak[i])); };
      chizSw();
      if (AdminSim.talaba()) swEl.forEach((s, i) => { s.style.cursor = 'pointer'; s.onclick = e => { e.stopPropagation(); if (i === 0) AN.ochiq = !AN.ochiq; else AN.neZak[i - 1] = !AN.neZak[i - 1];
        M(A).analog = AN; A.saqla(); chizSw(); }; });
      const m = modal(A, 'Касса — Настройки окна аналогов', '', t, 980);
      const mh = m.el.querySelector('.mh'); const sb = btn(A, SYNC, 'ic'); sb.style.marginRight = '8px'; mh.querySelector('span').style.cssText = 'flex:1;font-size:19px'; mh.querySelector('.x').before(sb);
      A.m5.analog = { el: m.el, jadval: jt, top, yop: m.yop }; return A.m5.analog;
    }
    // «Порог пикового спроса» (etalon dom/a5-nastr-qator4: 860, ⟳ ✕): №, Категория A–E, Множитель среднего спроса, Множитель медианного спроса; «Сохранить»
    // qiymatlar etalon DOM'da yo'q (maydon ichi) — bo'sh maydon ko'rsatiladi
    function porog() {
      const t = A.h('div'); t.style.cssText = 'height:300px;position:relative';
      const inp = () => '<span style="display:block;background:#F5F5F5;border-radius:4px;height:28px"></span>';
      const jt = jadval(A, { toliq: true, rows: ['A', 'B', 'C', 'D', 'E'].map(k => [k]), sel: (r, i) => i === 0,
        ust: [{ n: 'Категория', k: r => r[0] }, { n: 'Множитель среднего спроса', k: inp, w: 250 }, { n: 'Множитель медианного спроса', k: inp, w: 250 }] });
      jt.querySelector('.ft').remove(); jt.style.cssText = 'position:absolute;inset:0;border:1px solid #E0E0E0';
      t.append(jt);
      const m = modal(A, 'Порог пикового спроса', '', t, 860, [['Сохранить', '', () => { A.xabar('Успешно'); }]]);
      const mh = m.el.querySelector('.mh'); const sb = btn(A, SYNC, 'ic'); sb.style.marginRight = '8px'; mh.querySelector('span').style.flex = '1'; mh.querySelector('.x').before(sb);
      A.m5.porog = { el: m.el, jadval: jt, yop: m.yop }; return A.m5.porog;
    }
    // 6-, 7-, 8-qator (etalon dom/a5-nastr-qator6/7/8): bitta tanlov maydoni + «Сохранить»; 6 — «Ставка НДС» (bo'sh), 7 — «Тип цены: Макс цена», 8 — «Источник управления: Админ»
    function bitta(tt, lbl, v, w, kalit, variantlar) {
      // tanlangan qiymat «Сохранить» bilan D.m5.sozlama[kalit] ga yoziladi (avval saqlanmas edi); qayta ochilganda shu qiymat ko'rinadi
      const SZ = M(A).sozlama || {}; if (SZ[kalit] != null) v = SZ[kalit];
      const t = A.h('div'); const f = fld(A, lbl, 'sel', v, { variantlar }); if (variantlar) f.in.classList.add('m5-ddk'); t.append(f);
      const m = modal(A, tt, '', t, w, [['Сохранить', '', () => { const S = M(A); S.sozlama = S.sozlama || {}; S.sozlama[kalit] = f.v; A.saqla(); A.xabar('Успешно'); }]]);
      A.m5[kalit] = { el: m.el, f, yop: m.yop, sq: [...m.el.querySelectorAll('button,[class*=btn]')].find(b => b.textContent.trim() === 'Сохранить'),
        band: n => f.dd && [...f.dd.children].find(d => d.textContent === n) }; return A.m5[kalit];
    }
    // 9. haqiqiy oyna: sarlavha + bitta belgi (shu nom) + tavsif + «Сохранить»; qiymat D.m5.sozlama.avto58
    function avto58() {
      const SZ = M(A).sozlama || {}; const t = A.h('div'); const c = A.belgi(ROWS[8][0], !!SZ.avto58); t.append(c, A.h('div', null, A.esc(ROWS[8][1]), 'font-size:12px;color:#6B7280;margin-top:6px'));
      const m = modal(A, ROWS[8][0], '', t, 560, [['Сохранить', '', () => { const S = M(A); S.sozlama = S.sozlama || {}; S.sozlama.avto58 = c.inp.checked; A.saqla(); A.xabar('Успешно'); }]]);
      A.m5.avto58 = { el: m.el, c, yop: m.yop, sq: [...m.el.querySelectorAll('button,[class*=btn]')].find(b => b.textContent.trim() === 'Сохранить') }; return A.m5.avto58;
    }
    // 10. haqiqiy oyna: «Дней до окончания срока годности» (0) · «История изменений» · Статус (Выкл/Вкл) · «Сохранить»; qiymat D.m5.sozlama.muddat = { kun, on }
    function muddat() {
      const SZ = M(A).sozlama || {}; const v = SZ.muddat || { kun: 0, on: false }; const t = A.h('div');
      const f = fld(A, 'Дней до окончания срока годности', 'num', String(v.kun)); const ist = A.h('div', null, 'История изменений', 'color:#3873D3;font-size:12px;margin:6px 0 10px;cursor:pointer'); ist.onclick = () => A.xabar('История изменений: o\'zgarishlar yo\'q', 'w');
      const sw = A.h('div', null, '<span style="font-size:12px;color:#6B7280;margin-right:10px">Статус</span><span class="m5-sw' + (v.on ? '' : ' off') + '"></span><b style="font-weight:400;margin-left:8px">' + (v.on ? 'Вкл' : 'Выкл') + '</b>', 'display:flex;align-items:center;cursor:pointer');
      let on = !!v.on; sw.onclick = () => { on = !on; sw.querySelector('.m5-sw').classList.toggle('off', !on); sw.querySelector('b').textContent = on ? 'Вкл' : 'Выкл'; };
      t.append(f, ist, sw);
      const m = modal(A, ROWS[9][0], '', t, 560, [['Сохранить', '', () => { const S = M(A); S.sozlama = S.sozlama || {}; S.sozlama.muddat = { kun: Math.max(0, parseInt(f.v, 10) || 0), on }; A.saqla(); A.xabar('Успешно'); }]]);
      A.m5.muddat = { el: m.el, f, sw, yop: m.yop, sq: [...m.el.querySelectorAll('button,[class*=btn]')].find(b => b.textContent.trim() === 'Сохранить') }; return A.m5.muddat;
    }
    A.m5.nastr = { jadval: tb, qator: i => tb.qator(i), och, pen: i => tb.qator(i).querySelector('.m5-pen') };
  });

  // =============== УПРАВЛЕНИЯ → ТИП ОПЛАТЫ ===============
  // etalon a5-tipoplaty: «Обновить» (och ko'k); ustunlar: №, Очередность ↑1, Наименование, Тип, yoqish tugmasi
  sah('tipopl', (A, bd) => {
    A.sarlavha('Тип оплаты', { tugmalar: [btn(A, 'Обновить', 'lt', () => A.xabar('Обновлено'))] }); menyuPast(A);
    const tb = jadval(A, { toliq: true, rows: M(A).tip, ust: [{ n: 'Очередность', sa: 1, k: r => r[0], w: 90, o: 'n' }, { n: 'Наименование', k: r => A.esc(r[1]) }, { n: 'Тип', k: r => A.esc(r[2]), w: 190 }],
      ik: r => `<span class="m5-sw${r[3] ? '' : ' off'}"></span>`, ikW: 56 });
    bd.appendChild(tb); A.m5.tip = { jadval: tb, qator: i => tb.qator(i) };
  });

  // =============== ПОЛЬЗОВАТЕЛЬСКИЕ НАСТРОЙКИ (tishli g'ildirak) ===============
  // etalon a5-polz-nastr, a5-polz-nastr-1: jadval (Наименование, Описание, qalamcha) → «Редактирование» (450×188): bitta belgi + «Сохранить»
  const PN = [['Настройки отображения внешнего кода интеграции', 'Эта настройка определяет видимость внешних кодов интеграции в системе.', 'Показать внешние коды интеграции'],
    ['Настройка отображения кода партии', 'Эта настройка определяет видимость кода партии, который состоит из кода поставщика, номера документа поступления и порядкового номера ввода в системе.', 'Показать кода партии'],
    ['Поиск (F2) по Enter', 'Если настройка включена, поиск начинается после ввода текста и нажатия Enter. Если настройка выключена — поиск запускается автоматически, без нажатия клавиши Enter.', 'Поиск (F2) по Enter']];
  sah('usernastr', (A, bd) => {
    A.sarlavha('Пользовательские настройки');
    const tb = jadval(A, { toliq: true, rows: PN, ust: [{ n: 'Наименование', k: r => A.esc(r[0]), w: 230, wr: 1 }, { n: 'Описание', k: r => A.esc(r[1]), wr: 1 }], ik: () => PEN, ikW: 40,
      ichki: (tr, r, i) => { tr.querySelector('.m5-pen').onclick = () => red(i); } });
    bd.appendChild(tb);
    function red(i) {
      const c = ck(A, PN[i][2], !!M(A).pn[i]); c.style.margin = '8px 0 10px';
      const m = modal(A, 'Редактирование', '', c, 450, [['Сохранить', '', () => { M(A).pn[i] = c.on ? 1 : 0; A.saqla(); A.xabar('Успешно'); }]]);
      A.m5.pn.forma = { el: m.el, ck: c, yop: m.yop }; return A.m5.pn.forma;
    }
    A.m5.pn = { jadval: tb, qator: i => tb.qator(i), pen: i => tb.qator(i).querySelector('.m5-pen'), red };
  });

  // =============== МОТИВАЦИЯ ===============
  AdminSim.submenyu('motiv', [['motiv-plan', 'План'], ['motiv-otchet', 'Отчеты'], ['motiv-grad', 'Градация']]);
  const filN = (A, id) => A.filial(id).nom || '';
  const xodim = (A, p) => FIO[p.xodim] || p.xodim;
  // «План» (etalon a5-motiv-plan, a5-motiv-sotrudnik): sarlavha — Фильтр · Экспорт EXCEL · Поиск (F2); yorliqlar «Аптеки» | «Сотрудник» (o'ngda Создать, ⟳);
  // pastda «∨ Сотрудники аптеки» (Создать, ⟳) — yuqorida tanlangan filial plani bo'yicha
  const PU = A => [{ n: 'Филиал', k: p => filN(A, p.filial), w: 130 }, { n: 'План продажи', k: p => fm(A, p.plan), w: 120, o: 'n' }, { n: 'Сумма плана продаж по приоритетным позициям', k: () => 0, w: 170, o: 'n' },
    { n: 'Бонус', k: p => fm(A, p.bonus), w: 100, o: 'n' }, { n: 'Месяц', k: p => oyNom(p.oy, 1), w: 120 }, { n: 'Примечание', k: p => A.esc(p.izoh || ''), w: 110 },
    { n: 'Дата создания', k: p => p.vaqt, w: 120 }, { n: 'Кем создан', k: () => 'apteka', w: 80 }, { n: 'Дата изменения', k: p => p.vaqt, w: 120 }, { n: 'Кем изменен', k: () => 'apteka', w: 80 }];
  const XU = A => { const pl = id => M(A).planlar.find(p => p.id === id) || {}; return [{ n: 'Филиал', k: x => filN(A, pl(x.plan).filial), w: 110 }, { n: 'Сотрудник', k: x => A.esc(xodim(A, x)), w: 160 },
    { n: 'Оклад', k: x => fm(A, x.oklad), w: 100, o: 'n' }, { n: 'План продаж', k: x => fm(A, x.plan_), w: 110, o: 'n' }, { n: 'Сумма плана продаж по приоритетным позициям', k: () => 0, w: 160, o: 'n' },
    { n: 'План продаж (% от общего)', k: x => pfoiz(A, x) + '%', w: 90, o: 'n' }, { n: 'Бонус', k: x => fm(A, x.bonus), w: 100, o: 'n' }, { n: 'Месяц', k: x => oyNom(pl(x.plan).oy || '2026-12', 1), w: 110 },
    { n: 'Примечание', k: () => '', w: 90 }, { n: 'Дата создания', k: x => x.vaqt, w: 116 }, { n: 'Кем создан', k: () => 'apteka', w: 76 }, { n: 'Дата изменения', k: x => x.vaqt, w: 116 }, { n: 'Кем изменен', k: () => 'apteka', w: 76 }]; };
  const pfoiz = (A, x) => { const p = M(A).planlar.find(q => q.id === x.plan); return p ? String(Math.round(x.plan_ / p.plan * 10000) / 100).replace('.', ',') : 0; };
  const xJami = (A, rows) => ({ 'Оклад': fm(A, rows.reduce((s, x) => s + x.oklad, 0)), 'План продаж': fm(A, rows.reduce((s, x) => s + x.plan_, 0)), 'Сумма плана продаж по приоритетным позициям': 0,
    'План продаж (% от общего)': (rows.length ? String(Math.round(rows.reduce((s, x) => s + +String(pfoiz(A, x)).replace(',', '.'), 0) * 100) / 100).replace('.', ',') : 0) + '%', 'Бонус': fm(A, rows.reduce((s, x) => s + x.bonus, 0)) });
  sah('motiv-plan', (A, bd, param) => {
    const { h } = A; const S = M(A); const tab = param === 'xodim' ? 'xodim' : 'apteka';
    A.sarlavha('План', { tugmalar: [fltB(A), exB(A), qB(A)] });
    const tabs = h('div', 'm5-tabs', `<span class="${tab === 'apteka' ? 'on' : ''}">Аптеки</span><span class="${tab === 'xodim' ? 'on' : ''}">Сотрудник</span><span class="sp"></span>`);
    tabs.children[0].onclick = () => A.och('motiv-plan', 'apteka', true); tabs.children[1].onclick = () => A.och('motiv-plan', 'xodim', true);
    const api = A.m5.plan = { tabs, tab: i => tabs.children[i] };
    // o'quvchi rejimi (5.12): xodim plani qatoridagi qalamcha → «План продаж сотрудника | Редактировать», savat — o'chirish (tasdiq oynasi yo'q — TAXMIN).
    //   Video rejimida belgilar avvalgidek faqat ko'rinish.
    const xIchki = AdminSim.talaba() ? (tr, x) => {
      tr.querySelector('.m5-pen').onclick = e => { e.stopPropagation(); xodimForma(x); };
      tr.querySelector('.m5-del').onclick = e => { e.stopPropagation(); S.xplan = S.xplan.filter(y => y !== x); A.saqla(); A.xabar('Успешно'); A.yangila(); };
    } : undefined;
    if (tab === 'xodim') {
      tabs.appendChild(syncB(A));
      const box = h('div', 'm5-part'); box.style.cssText = 'top:6px;bottom:6px'; box.append(tabs);
      const xt = jadval(A, { toliq: 1, rows: S.xplan, ust: XU(A), jami: r => xJami(A, r), gear: 1, ik: () => PEN + SAV, ikW: 64, ichki: xIchki }); box.appendChild(xt); bd.appendChild(box);
      api.xjadval = xt; api.pen = i => xt.qator(i).querySelector('.m5-pen'); api.xRed = i => xodimForma(S.xplan[i]);
      return;
    }
    const top = h('div', 'm5-part'); top.style.cssText = 'top:6px;height:430px';
    const bCr = btn(A, 'Создать', '', () => planForma()); tabs.append(bCr, syncB(A));
    if (S.sel == null || !S.planlar.find(p => p.id === S.sel)) S.sel = (S.planlar[S.planlar.length - 1] || {}).id;
    const pt = jadval(A, { toliq: 1, rows: S.planlar, ust: PU(A), jami: r => ({ 'План продажи': fm(A, r.reduce((s, p) => s + p.plan, 0)), 'Сумма плана продаж по приоритетным позициям': 0, 'Бонус': fm(A, r.reduce((s, p) => s + p.bonus, 0)) }),
      gear: 1, ik: () => PEN + SAV, ikW: 64, sel: p => p.id === S.sel, onRow: p => { S.sel = p.id; xt.qayta(xRows()); } });
    top.append(tabs, pt);
    const bot = h('div', 'm5-part'); bot.style.cssText = 'top:442px;bottom:6px';
    const sec = h('div', 'm5-sec', '<span style="font-size:15px;color:#6B7280">∨</span><span>Сотрудники аптеки</span><span class="sp"></span>');
    const bCx = btn(A, 'Создать', '', () => xodimForma()); sec.append(bCx, syncB(A));
    const xRows = () => S.xplan.filter(x => x.plan === S.sel);
    const xt = jadval(A, { toliq: 1, rows: xRows(), ust: XU(A), jami: r => xJami(A, r), jamiBosh: 1, gear: 1, ik: () => PEN + SAV, ikW: 64, ichki: xIchki });
    bot.append(sec, xt); bd.append(top, bot);
    Object.assign(api, { jadval: pt, xjadval: xt, sozdat: bCr, xsozdat: bCx, planForma, xodimForma, tanla: i => { S.sel = S.planlar[i].id; pt.qayta(S.planlar); xt.qayta(xRows()); } });
    // «План продаж аптеки | Новый» (etalon a5-motiv-plan-apteka: 900×596): Филиал(ы), Месяц, План продаж на сумму · Бонус · Бонус % (o'zi), Сумма плана продаж по приоритетным позициям, Примечания
    function planForma() {
      const t = h('div'); const F = {};
      F.fil = fld(A, 'Филиал(ы)', 'sel', '', { variantlar: A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.nom) }); F.oy = fld(A, 'Месяц', 'oy', '');
      const r = h('div', 'm5-row'); F.plan = fld(A, 'План продаж на сумму', 'num', ''); F.bonus = fld(A, 'Бонус', 'num', ''); F.bp = fld(A, 'Бонус %', 'num', ''); r.append(F.plan, F.bonus, F.bp);
      F.pri = fld(A, 'Сумма плана продаж по приоритетным позициям', 'text', ''); F.izoh = fld(A, 'Примечания', 'ta', '');
      t.append(F.fil, F.oy, r, F.pri, F.izoh);
      F.hisob = () => { F.bp.qiy(+F.plan.v && +F.bonus.v ? Math.round(F.bonus.v / F.plan.v * 10000) / 100 : ''); };
      const m = modal(A, 'План продаж аптеки', 'Новый', t, 900, [['Сохранить', '', () => {
        const f = A.D.filiallar.find(x => x.nom === F.fil.v); if (!f || !+F.plan.v) { A.xabar('Заполните обязательные поля', 'e'); return false; }
        const id = 'pl' + Date.now(); S.planlar.push({ id, filial: f.id, oy: oyIso(A.D), plan: +F.plan.v, bonus: +F.bonus.v || 0, izoh: '', vaqt: vaqt(A) }); S.sel = id; A.saqla(); A.xabar('Успешно'); A.yangila();
      }]]);
      F.el = m.el; F.yop = m.yop; F.saqla = () => m.el.querySelector('.mf .btn').click();
      F.toldir = (filial, plan, bonus) => { F.fil.qiy(filN(A, filial)); F.oy.qiy(oyNom(oyIso(A.D))); F.plan.qiy(plan); F.bonus.qiy(bonus); F.hisob(); };
      api.pf = F; return F;
    }
    // «План продаж сотрудника | Новый» (etalon a5-motiv-plan-xodim: 900×686): Филиал · План продаж аптеки на месця (o'zi, xira) · Сотрудник; Оклад · Бонус;
    //   План продаж · План продаж (% от общего); Сумма плана продаж по приоритетным позициям; Примечания; Сумма план продаж аптеки · Остаток план продаж аптеки
    function xodimForma(eski) {
      const p = S.planlar.find(q => q.id === (eski ? eski.plan : S.sel)); if (!p) { A.xabar('Выберите план аптеки', 'e'); return null; }
      const t = h('div'); const F = {};
      const r1 = h('div', 'm5-row'); F.fil = fld(A, 'Филиал', 'sel', filN(A, p.filial), { ro: 1 }); F.oy = fld(A, 'План продаж аптеки на месця', 'oy', oyNom(p.oy), { ro: 1 });
      F.xod = fld(A, 'Сотрудник', 'sel', eski ? xodim(A, eski) : '', { variantlar: ['farm1', 'farm2', 'farm3', 'kassir'].map(k => FIO[k]) }); r1.append(F.fil, F.oy, F.xod);
      const r2 = h('div', 'm5-row'); F.oklad = fld(A, 'Оклад', 'num', eski ? eski.oklad : ''); F.bonus = fld(A, 'Бонус', 'num', eski ? eski.bonus : ''); r2.append(F.oklad, F.bonus);
      const r3 = h('div', 'm5-row'); F.plan = fld(A, 'План продаж', 'num', eski ? eski.plan_ : ''); F.pf = fld(A, 'План продаж (% от общего)', 'num', ''); r3.append(F.plan, F.pf);
      F.plan.in.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#6B7280" d="M3,7V13A9,9 0 0,0 12,22A9,9 0 0,0 21,13V7H17V13A5,5 0 0,1 12,18A5,5 0 0,1 7,13V7M17,5H21V2H17M3,5H7V2H3"/></svg>');
      F.pri = fld(A, 'Сумма плана продаж по приоритетным позициям', 'text', ''); F.izoh = fld(A, 'Примечания', 'ta', '');
      const r4 = h('div', 'm5-row'); F.sum = fld(A, 'Сумма план продаж аптеки', 'num', p.plan, { ro: 1 }); F.ost = fld(A, 'Остаток план продаж аптеки', 'num', '', { ro: 1 }); r4.append(F.sum, F.ost);
      t.append(r1, r2, r3, F.pri, F.izoh, r4);
      const band = () => S.xplan.filter(x => x.plan === p.id && x !== eski).reduce((s, x) => s + x.plan_, 0);
      F.hisob = () => { const v = +F.plan.v || 0; F.pf.qiy(v ? Math.round(v / p.plan * 10000) / 100 : ''); F.ost.qiy(p.plan - band() - v); };
      F.hisob();
      const m = modal(A, 'План продаж сотрудника', eski ? 'Редактировать' : 'Новый', t, 900, [['Сохранить', '', () => {
        const k = Object.keys(FIO).find(x => FIO[x] === F.xod.v); if (!k || !+F.plan.v) { A.xabar('Заполните обязательные поля', 'e'); return false; }
        const o = eski || {}; Object.assign(o, { plan: p.id, xodim: k, oklad: +F.oklad.v || 0, bonus: +F.bonus.v || 0, plan_: +F.plan.v, vaqt: o.vaqt || vaqt(A) }); if (!eski) S.xplan.push(o);
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]]);
      F.el = m.el; F.yop = m.yop; F.saqla = () => m.el.querySelector('.mf .btn').click();
      api.xf = F; return F;
    }
  });
  // «Градация» (etalon a5-motiv-gradatsiya): sarlavha — Создать, ⟳; jadval № · Наименование (+ ⚙, qalamcha, savat); pastda «∨ Элементы градации» (Создать, ⟳):
  //   Выполнение показателя от % · Выполнение показателя до % · Размер выплаты мотивация %
  const pc = v => String(v).replace('.', ',') + '%';
  sah('motiv-grad', (A, bd) => {
    const { h } = A; const S = M(A);
    if (S.gsel == null || !S.grad.find(g => g.id === S.gsel)) S.gsel = (S.grad[0] || {}).id;
    const g0 = () => S.grad.find(g => g.id === S.gsel);
    const bCr = btn(A, 'Создать', '', () => gForma()); A.sarlavha('Градация', { tugmalar: [bCr, syncB(A)] });
    const top = h('div', 'm5-part'); top.style.cssText = 'top:6px;height:470px';
    const gt = jadval(A, { toliq: true, rows: S.grad, ust: [{ n: 'Наименование', k: g => A.esc(g.nom) }], gear: 1, ik: () => PEN + SAV, ikW: 64, sel: g => g.id === S.gsel, onRow: g => { S.gsel = g.id; et.qayta(g.el); },
      // o'quvchi rejimi (5.11): qalamcha → «Градация | Редактировать», savat — o'chirish (tasdiq oynasi yo'q — TAXMIN)
      ichki: AdminSim.talaba() ? (tr, g) => {
        tr.querySelector('.m5-pen').onclick = e => { e.stopPropagation(); gForma(g); };
        tr.querySelector('.m5-del').onclick = e => { e.stopPropagation(); S.grad = S.grad.filter(x => x !== g); if (S.gsel === g.id) S.gsel = null; A.saqla(); A.xabar('Успешно'); A.yangila(); };
      } : undefined });
    top.appendChild(gt);
    const bot = h('div', 'm5-part'); bot.style.cssText = 'top:482px;bottom:6px';
    const sec = h('div', 'm5-sec', '<span style="font-size:15px;color:#6B7280">∨</span><span>Элементы градации</span><span class="sp"></span>');
    const bCe = btn(A, 'Создать', '', () => eForma()); sec.append(bCe, syncB(A));
    const et = jadval(A, { toliq: true, rows: g0() ? g0().el : [], ust: [{ n: 'Выполнение показателя от %', k: e => pc(e[0]), o: 'n' }, { n: 'Выполнение показателя до %', k: e => pc(e[1]), o: 'n' }, { n: 'Размер выплаты мотивация %', k: e => pc(e[2]), o: 'n' }],
      ichki: AdminSim.talaba() ? (tr, e) => { tr.querySelector('.m5-del').onclick = ev => { ev.stopPropagation(); const g = g0(); if (g) g.el = g.el.filter(x => x !== e); A.saqla(); A.yangila(); }; } : undefined,
      gear: 1, ik: () => PEN + SAV, ikW: 64 });
    bot.append(sec, et); bd.append(top, bot);
    const api = A.m5.grad = { jadval: gt, ejadval: et, sozdat: bCr, esozdat: bCe, gForma, eForma };
    // «Градация | Новый» (etalon a5-motiv-gradatsiya-yangi: 600×278): Наименование, ☐ По умолчанию
    // eski — tahrirlanayotgan gradatsiya (faqat o'quvchi rejimida qalamchadan keladi)
    function gForma(eski) {
      const t = h('div'); const F = { nom: fld(A, 'Наименование', 'text', eski ? eski.nom : ''), def: ck(A, 'По умолчанию', !!(eski && eski.def)) }; F.def.style.margin = '22px 0 6px'; t.append(F.nom, F.def);
      const m = modal(A, 'Градация', eski ? 'Редактировать' : 'Новый', t, 600, [['Сохранить', '', () => { if (!F.nom.v) return false;
        let g = eski; if (g) Object.assign(g, { nom: F.nom.v, def: F.def.on }); else { g = { id: 'g' + Date.now(), nom: F.nom.v, def: F.def.on, el: [] }; S.grad.push(g); }
        // o'quvchi rejimi: «По умолчанию» faqat bittasida bo'ladi (yangisi belgilansa, qolganlaridan olinadi) — TAXMIN, asl dasturda ikki standart ko'rilmagan
        if (AdminSim.talaba() && g.def) S.grad.forEach(x => { if (x !== g) x.def = false; });
        S.gsel = g.id; A.saqla(); A.xabar('Успешно'); A.yangila(); }]]);
      Object.assign(F, { el: m.el, yop: m.yop, saqla: () => m.el.querySelector('.mf .btn').click() }); api.gf = F; return F;
    }
    // «Элементы градации | Новый» (etalon a5-motiv-element-yangi: 600×210): от % · до % · на %
    function eForma() {
      const g = g0(); if (!g) { A.xabar('Выберите градацию', 'e'); return null; }
      const t = h('div', 'm5-row'); const F = { dan: fld(A, 'от %', 'num', ''), gacha: fld(A, 'до %', 'num', ''), na: fld(A, 'на %', 'num', '') }; t.append(F.dan, F.gacha, F.na);
      const m = modal(A, 'Элементы градации', 'Новый', t, 600, [['Сохранить', '', () => { g.el.push([+F.dan.v, +F.gacha.v, +F.na.v]); g.el.sort((a, b) => a[0] - b[0]); A.saqla(); A.xabar('Успешно'); A.yangila(); }]]);
      Object.assign(F, { el: m.el, yop: m.yop, saqla: () => m.el.querySelector('.mf .btn').click() }); api.ef = F; return F;
    }
  });
  // «Отчеты» (etalon a5-motiv-otchety): ikki kartochka 160×144
  sah('motiv-otchet', (A, bd) => {
    A.sarlavha('Отчеты');
    const w = A.h('div', 'm5-cards');
    [['motiv-r-apt', 'Отчет выполнения плана по аптекам', STORE], ['motiv-r-xod', 'Отчет выполнения плана по сотрудникам', ODAM]].forEach(([id, nom, ik]) => {
      const k = A.h('div', 'm5-card', `<div class="ic"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="#3873D3" d="${ik}"/></svg></div><div class="nm">${nom}</div>`); k.dataset.id = id; k.onclick = () => A.och(id); w.appendChild(k);
    });
    bd.appendChild(w); A.m5.otchet = { karta: i => w.children[i] };
  });
  // hisobotlar: to'liq ekran, ← orqaga; Поиск (F2) · ⟳ · Фильтр · Экспорт EXCEL (etalon a5-motiv-r-apteki, a5-motiv-r-xodim)
  // Факт — kassadagi sotuv (simulyatsiyada: prognoz bo'yicha qaytadan hisoblanadi). План в день = plan ÷ oy kunlari; Прогноз = Факт в день × oy kunlari ÷ plan.
  const kunO = A => Math.max(1, +A.D.bugun.slice(8, 10));
  function gTolov(S, prog) { const g = S.grad.find(x => x.def) || S.grad[0]; if (!g) return 0; const e = g.el.find(e => prog >= e[0] && prog <= e[1]); return e ? e[2] : 0; }
  const reyting = (rows, key) => { const s = rows.slice().sort((a, b) => b[key] - a[key]); return r => s.indexOf(r) + 1; };
  function hisobot(A, bd, xod) {
    const S = M(A); A.toliq(true); const oy = oyIso(A.D), K = kunlar(oy), k = kunO(A);
    const bF = fltB(A, () => filtr());
    A.sarlavha(xod ? 'Отчет выполнения плана по сотрудникам' : 'Отчет выполнения плана по аптекам', { orqaga: () => A.och('motiv-otchet'), tugmalar: [qB(A), syncB(A), bF, exB(A)] });
    let tb;
    if (!xod) {
      const rows = S.planlar.filter(p => p.oy === oy).map(p => { const prog = S.prog[p.filial] || 95; const fakt = Math.round(prog / 100 * p.plan / K * k * 100) / 100; return { p, prog, fakt, fd: fakt / k }; });
      const R = reyting(rows, 'prog');
      tb = jadval(A, { rows, jami: () => ({}), gear: 1, ikW: 40, ust: [{ n: 'Филиал', k: r => filN(A, r.p.filial), w: 160 }, { n: 'План продаж', k: r => fm(A, r.p.plan), o: 'n', w: 150 },
        { n: 'План в день', k: r => A.fmt(r.p.plan / K, 2), o: 'n', w: 150 }, { n: 'Факт продаж', k: r => A.fmt(r.fakt, 2), o: 'n', w: 150 }, { n: 'Факт в день (средний)', k: r => A.fmt(r.fd, 2), o: 'n', w: 190 },
        { n: 'Прогноз выполнения', k: r => r.prog + '%', o: 'n', w: 170 }, { n: 'Рейтинг', k: r => R(r), o: 'n', w: 90 }] });
    } else {
      const rows = S.xplan.filter(x => (S.planlar.find(p => p.id === x.plan) || {}).oy === oy).map(x => { const p = S.planlar.find(q => q.id === x.plan); const prog = S.prog[x.xodim] || 95;
        const fakt = Math.round(prog / 100 * x.plan_ / K * k * 100) / 100; const tl = gTolov(S, prog); const bk = x.bonus * tl / 100; return { x, p, prog, fakt, fv: Math.round(fakt / x.plan_ * 100), fd: fakt / k, tl, bk }; });
      const R = reyting(rows, 'prog');
      tb = jadval(A, { rows, jami: () => ({}), gear: 1, ikW: 40, ust: [{ n: 'Филиал', k: r => filN(A, r.p.filial), w: 110 }, { n: 'Сотрудник', k: r => A.esc(xodim(A, r.x)), w: 150 },
        { n: 'План продаж', k: r => fm(A, r.x.plan_), o: 'n', w: 110 }, { n: 'Факт продаж', k: r => A.fmt(r.fakt, 2), o: 'n', w: 120 }, { n: 'Факт выполнения', k: r => r.fv + '%', o: 'n', w: 90 },
        { n: 'Факт в день (средний)', k: r => A.fmt(r.fd, 2), o: 'n', w: 120 }, { n: 'Прогноз выполнения', k: r => r.prog + '%', o: 'n', w: 100 }, { n: 'Оклад', k: r => fm(A, r.x.oklad), o: 'n', w: 100 },
        { n: 'Бонус', k: r => fm(A, r.x.bonus), o: 'n', w: 100 }, { n: 'Бонус к выплате', k: r => fm(A, r.bk), o: 'n', w: 110 }, { n: 'Итого к выплате', k: r => fm(A, r.x.oklad + r.bk), o: 'n', w: 110 },
        { n: 'Рейтинг в филиале', k: r => reyting(rows.filter(x => x.p.filial === r.p.filial), 'prog')(r), o: 'n', w: 90 }, { n: 'Рейтинг в сети', k: r => R(r), o: 'n', w: 90 }] });
    }
    bd.appendChild(tb);
    // «Фильтр» (etalon a5-motiv-r-filtr: 600×382): Филиал(ы), Дата (oy), Градация (standart o'zi tanlangan); Сбросить (qizil) | Применить
    function filtr() {
      const t = A.h('div'); const g = S.grad.find(x => x.def) || S.grad[0];
      const F = { fil: fld(A, 'Филиал(ы)', 'sel', '', { variantlar: A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.nom) }), oy: fld(A, 'Дата', 'oy', oyNom(oy)), grad: fld(A, 'Градация', 'sel', g ? g.nom : '', { variantlar: S.grad.map(x => x.nom) }) };
      t.append(F.fil, F.oy, F.grad);
      // o'quvchi rejimi — haqiqiy 1.1.8 (14.12, etalon-1.1.8/motiv-r-apt-filtr.jpg, motiv-r-xod-filtr.jpg): «Филиал(ы)» ostida ☐ «Выбрать все филиалы»;
      //   «по сотрудникам» hisobotida «Филиал(ы)» dan keyin «Сотрудники». Video rejimida o'zgarmaydi.
      if (AdminSim.talaba()) {
        F.hamma = ck(A, 'Выбрать все филиалы', false); F.hamma.style.margin = '-4px 0 6px';
        F.fil.querySelector('label').after(F.hamma);
        if (xod) { F.xod = fld(A, 'Сотрудники', 'sel', '', { variantlar: Object.values(FIO) }); F.fil.after(F.xod); }
      }
      const m = modal(A, 'Фильтр', '', t, 600, [['Сбросить', 'rd f1'], ['Применить', 'f1', () => A.yangila()]]);
      m.el.querySelector('.mf').style.gap = '16px';
      Object.assign(F, { el: m.el, yop: m.yop, prm: [...m.el.querySelectorAll('.mf .btn')][1] }); A.m5.rep.filtr = F; return F;
    }
    A.m5.rep = { jadval: tb, filtrTugma: bF, filtr };
  }
  sah('motiv-r-apt', (A, bd) => hisobot(A, bd, false));
  sah('motiv-r-xod', (A, bd) => hisobot(A, bd, true));
  // =============== O'QUVCHI REJIMI: «Доп. функции» → «Система баллов» va «Выкладка» (saqlanadigan nusxalar, 5.10) ===============
  // admin-dop.js dagi 'dop-ball' / 'dop-vitrina' — video oynalari (forma saqlamaydi, qatorlar namuna). O'quvchi rejimida menyu shu nusxalarga yo'naltiriladi (TALABA_YOL, pastda);
  // video sahifasi (admin-nusxa-v2) bu nusxalarni ochmaydi. Ustunlar asl oynadagidek, qo'shimcha «Статус» — TAXMIN.
  // Ballar: D.m5.ball = [{ id, filial ('' — hamma filial), tovar, tur ('Фиксированный'|'Процент'), qiymat, dan, gacha (ISO) }]; bo'lmasa — kassadagi D.kassa.ball dan olinadi
  //   (1-modul holatlari H.ball bilan kassaga yozadi). Kassaga faqat «Синхронизация» da o'tadi (AdminSim.kassaSinxlar → D.kassa.ball): qator binafsha, sotuvda ball.
  // Выкладка: AdminM3.tayyorla(D).vitrina = [{ tovar, filial, soni, vaqt }] (3-modul ma'lumoti bilan umumiy).
  const isoS = s => { s = String(s || '').trim(); const m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null; };
  const ruS = s => s ? s.split('-').reverse().join('.') : '';
  const ballL = D => { const S = tayyorla(D); if (!S.ball) S.ball = ((D.kassa && D.kassa.ball) || []).map((b, i) => Object.assign({ id: 'b' + (i + 1) }, b)); return S.ball; };
  const filV = A => ['Все'].concat(A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => `(ТТ) ${f.nom}`));
  const filId = (A, v) => { const f = A.D.filiallar.find(x => v === `(ТТ) ${x.nom}` || v === x.nom); return f ? f.id : ''; };
  const filT = (A, id) => id ? `(ТТ) ${filN(A, id)}` : 'Все';
  { const st = document.createElement('style'); st.textContent = '.ad .m5-ddu .m5-dd { max-height:330px; overflow:auto; }'; document.head.appendChild(st); }
  const tovF = (A, v) => { const f = fld(A, 'Наименование', 'sel', v, { variantlar: A.D.tovarlar.filter(t => t.faol !== false).map(t => t.nom).sort((a, b) => a.localeCompare(b, 'ru')) }); f.in.classList.add('m5-ddu'); return f; };
  const ozgV = A => A.D.bugun.split('-').reverse().join('.') + ' ' + new Date().toTimeString().slice(0, 5);
  sah('dop-ball-5', (A, bd) => {
    const { h } = A; const L = ballL(A.D), b = A.D.bugun;
    if (A.m5.ballTab == null) A.m5.ballTab = 1;
    const holat = r => r.gacha && r.gacha < b ? 2 : 1;
    const bC = btn(A, 'Создать', '', () => forma());
    // tugmalar — haqiqiy 1.1.8 (solishtirish-admin.md 0-bo'lim 9-band): Удалить(Отменить) (o'chiq) · Создать · ⟳ · Экспорт (o'chiq) · Импорт/Экспорт (to'q sariq) · Фильтр · Поиск
    const ochiqB = m => { const x = h('span', 'm5-btn dis', m); x.style.cssText = 'color:rgba(0,0,0,.26);background:rgba(0,0,0,.12);border:none'; return x; };
    const bIE = ieBtn(A, 'Система баллов');
    A.sarlavha('Система баллов', { orqaga: () => A.och('dop'), tugmalar: [ochiqB('Удалить(Отменить)'), bC, syncB(A), ochiqB('Экспорт'), bIE, fltB(A), qB(A)] });
    const box = h('div', 'm5-part'); box.style.cssText = 'top:6px;bottom:6px';
    const RANG = ['', '#22A45D', '#E5484D'];
    const tabs = h('div', 'm5-tabs', ['Все', 'Активные', 'Прошедшие'].map((n, i) => `<span class="${i === A.m5.ballTab ? 'on' : ''}" style="cursor:pointer;color:${RANG[i]};${i === A.m5.ballTab ? 'border-bottom:2px solid currentColor' : ''}">${n}</span>`).join(''));
    [...tabs.children].forEach((s, i) => { s.onclick = () => { A.m5.ballTab = i; A.yangila(); }; });
    const rows = L.filter(r => !A.m5.ballTab || holat(r) === A.m5.ballTab);
    const tv = id => A.tovar(id);
    const CBX = '<span class="ch-cb"></span>';
    const tb = jadval(A, { toliq: 1, rows, ust: [{ n: '', nh: CBX, k: () => CBX, w: 30 }, { n: 'Филиал', sa: 1, k: r => r.filial ? filN(A, r.filial) : 'Все', w: 120 }, { n: 'Oson ID', k: r => 120000 + (parseInt(String(r.tovar).slice(1), 10) || 0) * 37, w: 70, o: 'n' },
      { n: 'Наименование', sa: 2, k: r => A.esc(tv(r.tovar).nom || ''), w: 230 }, { n: 'Производитель', k: r => A.esc(tv(r.tovar).ich || ''), w: 160 }, { n: 'Балл', k: r => fm(A, r.qiymat), o: 'n', w: 70 },
      { n: 'Тип (балл)', k: r => r.tur, w: 110 }, { n: 'Уровень (балл)', k: () => '<span style="background:#2196F3;color:#fff;padding:2px 6px;border-radius:2px">Товар</span>', w: 90 },
      { n: 'Дата с', k: r => ruS(r.dan), w: 90 }, { n: 'По', k: r => ruS(r.gacha), w: 90 },
      { n: 'Поставщик', k: () => '', w: 110 }, { n: 'Срок годности', k: () => '', w: 90 }, { n: 'Серия', k: () => '', w: 60 }, { n: 'Партия', k: () => '', w: 60 }],   // «Уровень: Товар» — partiya maydonlari bo'sh
      ik: () => PEN + SAV, ikW: 64,
      ichki: (tr, r) => { tr.dataset.tovar = tv(r.tovar).nom || '';
        tr.querySelector('.m5-pen').onclick = e => { e.stopPropagation(); forma(r); };
        tr.querySelector('.m5-del').onclick = e => { e.stopPropagation(); const S = tayyorla(A.D); S.ball = S.ball.filter(x => x !== r); A.saqla(); A.xabar('Успешно'); A.yangila(); }; } });
    box.append(tabs, tb); bd.appendChild(box);
    // «Система баллов | Новый / Редактировать» — asl forma (etalon a5-ball-yangi): Филиал · Наименование · Дата с | По · Тип | Балл; xato matnlari — TAXMIN
    function forma(eski) {
      const t = h('div'); const F = {};
      F.fil = fld(A, 'Филиал', 'sel', eski ? filT(A, eski.filial) : '', { variantlar: filV(A) }); F.nom = tovF(A, eski ? tv(eski.tovar).nom : '');
      const r1 = h('div', 'm5-row'); F.d1 = fld(A, 'Дата с', 'sana', ruS(eski ? eski.dan : b)); F.d2 = fld(A, 'По', 'sana', eski ? ruS(eski.gacha) : ''); r1.append(F.d1, F.d2);
      const r2 = h('div', 'm5-row'); const tur0 = eski ? eski.tur : 'Фиксированный';
      F.tip = fld(A, 'Тип', 'sel', tur0, { variantlar: ['Фиксированный', 'Процент'], ozg: v => F.tipQoy(v) }); F.ball = fld(A, 'Балл (' + tur0 + ')', 'num', eski ? eski.qiymat : ''); r2.append(F.tip, F.ball);
      F.tipQoy = v => { F.tip.qiy(v); F.ball.querySelector('label').textContent = 'Балл (' + v + ')'; };
      t.append(F.fil, F.nom, r1, r2);
      const m = modal(A, 'Система баллов', eski ? 'Редактировать' : 'Новый', t, 600, [['Сохранить', '', () => {
        const tov = A.D.tovarlar.find(x => x.nom === F.nom.v), d1 = isoS(F.d1.v), d2 = isoS(F.d2.v), q = +F.ball.v;
        if (!F.fil.v || !tov || !d1 || !d2 || !(q > 0)) { A.xabar('Заполните обязательные поля', 'e'); return false; }
        if (d2 < d1) { A.xabar('«По» должна быть больше, чем «Дата с»', 'e'); return false; }
        const o = eski || { id: 'b' + Date.now() }; Object.assign(o, { filial: filId(A, F.fil.v), tovar: tov.id, tur: F.tip.v, qiymat: q, dan: d1, gacha: d2, ozg: ozgV(A) });
        if (!eski) ballL(A.D).push(o);
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]]);
      Object.assign(F, { el: m.el, yop: m.yop, saqla: () => m.el.querySelector('.mf .btn').click() }); A.m5.bf = F; return F;
    }
    A.m5.ball = { jadval: tb, tabs, sozdat: bC, forma, qator: nom => tb.querySelector(`tbody tr[data-tovar="${nom}"]`) };
  });
  sah('dop-vitrina-5', (A, bd) => {
    const { h } = A; const V = AdminM3.tayyorla(A.D).vitrina, b = A.D.bugun;
    const bD = btn(A, 'Добавить', '', () => forma());
    A.sarlavha('Выкладка', { orqaga: () => A.och('dop'), tugmalar: [bD, qB(A), syncB(A), fltB(A), exB(A, true)] });
    const v0 = ruS(AdminData.kunQosh(b, -3)) + ' 12:37';
    const tb = jadval(A, { toliq: 1, rows: V, jami: () => ({}), jamiBosh: 1, ust: [{ n: 'Наименование', k: r => A.esc(A.tovar(r.tovar).nom || ''), w: 260 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.tovar).ich || ''), w: 170 },
      { n: 'Филиал', k: r => filN(A, r.filial), w: 160 }, { n: 'Кол-во', k: r => r.soni, o: 'n', w: 120 }, { n: 'Дата создания', k: r => r.vaqt || v0, w: 130 }, { n: 'Кем создан', k: () => 'apteka', w: 100 },
      { n: 'Дата изменения', k: r => r.ozg || r.vaqt || v0, w: 130 }, { n: 'Кем изменен', k: () => 'apteka', w: 100 }], ik: () => PEN + SAV, ikW: 64,
      ichki: (tr, r) => { tr.dataset.tovar = A.tovar(r.tovar).nom || '';
        tr.querySelector('.m5-pen').onclick = e => { e.stopPropagation(); forma(r); };
        tr.querySelector('.m5-del').onclick = e => { e.stopPropagation(); const i = V.indexOf(r); if (i >= 0) V.splice(i, 1); A.saqla(); A.xabar('Успешно'); A.yangila(); }; } });
    bd.appendChild(tb);
    // «Выкладка | Новая / Редактировать»: Товар · Филиал · Кол-во (asl oynada tovarlar belgilash ro'yxati — bu yerda bitta tovar tanlanadi, TAXMIN)
    function forma(eski) {
      const t = h('div'); const F = { nom: tovF(A, eski ? A.tovar(eski.tovar).nom : ''), fil: fld(A, 'Филиал', 'sel', eski ? filT(A, eski.filial) : '', { variantlar: filV(A).slice(1) }), soni: fld(A, 'Кол-во', 'num', eski ? eski.soni : '') };
      F.soni.style.width = '200px'; t.append(F.nom, F.fil, F.soni);
      const m = modal(A, 'Выкладка', eski ? 'Редактировать' : 'Новая', t, 700, [['Сохранить', '', () => {
        const tov = A.D.tovarlar.find(x => x.nom === F.nom.v), f = filId(A, F.fil.v), n = Math.round(+F.soni.v);
        if (!tov || !f || !(n > 0)) { A.xabar('Заполните обязательные поля', 'e'); return false; }
        const o = eski || { vaqt: ozgV(A) }; Object.assign(o, { tovar: tov.id, filial: f, soni: n, ozg: ozgV(A) }); if (!eski) V.push(o);
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]]);
      Object.assign(F, { el: m.el, yop: m.yop, saqla: () => m.el.querySelector('.mf .btn').click() }); A.m5.vf = F; return F;
    }
    A.m5.vitrina = { jadval: tb, dobavit: bD, forma, qator: nom => tb.querySelector(`tbody tr[data-tovar="${nom}"]`) };
  });
  AdminSim.ballRoy = ballL;
  // kassa «Синхронизация» (faqat o'quvchi sahifasi — sim-ombor.js chaqiradi): Admin ballari kassaga (D.kassa.ball). D.m5.ball hali yaratilmagan bo'lsa — tegilmaydi.
  (AdminSim.kassaSinxlar = AdminSim.kassaSinxlar || []).push(A => {
    const D = A.D; if (!D.m5 || !Array.isArray(D.m5.ball) || !D.kassa) return null;
    D.kassa.ball = D.m5.ball.map(x => ({ tovar: x.tovar, filial: x.filial || '', tur: x.tur, qiymat: x.qiymat, dan: x.dan, gacha: x.gacha }));
    return { 'баллы': D.kassa.ball.length };
  });
  AdminSim.motivFio = FIO;
  AdminSim.m5 = { jadval, fld, ck, modal, btn, ieBtn, syncB, fltB, exB, qB, PEN, SAV, GEAR, LUP, SYNC, DN, KAL };

  // ---------- qobiqqa ilgaklar (admin.js ga tegmasdan) ----------
  // 1) «Мотивация» guruhi: sahifa emas — bosilganda faqat ichki menyu ochiladi («Управления» kabi; Otajon aka «11. Мотивация» 00:00)
  // 2) foydalanuvchi nomi yonidagi tishli g'ildirak → «Пользовательские настройки» (faol bo'lsa sariq, etalon a5-polz-nastr)
  const TALABA_YOL = { polz: 'polz-5', nastr: 'nastr-5', 'dop-ball': 'dop-ball-5', 'dop-vitrina': 'dop-vitrina-5' };
  const b0 = AdminSim.build;
  AdminSim.build = function (mount, opt) {
    const A = b0(mount, opt); tayyorla(A.D); A.m5 = A.m5 || {};
    const och0 = A.och;
    const bezak = () => { const g = A.app.querySelector('.sb .us .gr'); if (g) { g.style.cursor = 'pointer'; g.onclick = () => A.och('usernastr'); g.classList.toggle('m5-on', A.joriy === 'usernastr'); g.style.color = A.joriy === 'usernastr' ? '#FFD830' : ''; } };
    A.och = (nom, param, oTarix) => {
      // o'quvchi rejimi: menyu «Пользователи» / «Настройки» — 5-modulning to'liq oynalari (video rejimida eski 'polz' / 'nastr' qoladi)
      if (AdminSim.talaba() && TALABA_YOL[nom]) nom = TALABA_YOL[nom];
      if (nom === 'motiv' && A.joriy) {
        const j = A.joriy, p = A.param;
        AdminSim.submenyu('motiv', [['motiv-plan', 'План'], ['motiv-otchet', 'Отчеты'], ['motiv-grad', 'Градация'], [j, '']]);
        const T = A.tarix.length; och0(j, p, true); A.tarix.length = T;
        AdminSim.submenyu('motiv', [['motiv-plan', 'План'], ['motiv-otchet', 'Отчеты'], ['motiv-grad', 'Градация']]);
        const mn = A.app.querySelector('.sb .mnu'); const sd = mn.querySelector('.sub'); if (sd) { const x = [...sd.children].find(d => d.dataset.id === j); if (x) x.remove(); sd.querySelectorAll('.on').forEach(d => d.classList.remove('on')); }
        mn.querySelectorAll('.it.on').forEach(it => { if (it.dataset.id !== 'motiv') it.classList.remove('on'); });
        A.m5.motivOchiq = true; bezak(); return;
      }
      if (nom === 'motiv') nom = 'motiv-plan';
      A.m5.motivOchiq = false;
      och0(nom, param, oTarix); bezak();
      if (/^(nastr|nastr-5|tipopl)$/.test(A.joriy)) menyuPastS(A);
      if (A.joriy === 'nastr-5') { const d = A.app.querySelector('.sb .mnu .sub [data-id="nastr"]'); if (d) d.classList.add('on'); }
      if (A.joriy === 'polz-5') { const d = A.app.querySelector('.sb .mnu .sub [data-id="polz"]'); if (d) d.classList.add('on'); menyuPastS(A); }
    };
    bezak();
    // o'quvchi rejimi: boshqa fayllardagi tayyorlov ilgaklari (AdminSim.talabaIlgak — masalan, foydalanuvchilar modelini birlashtirish), so'ng joriy oyna qayta chiziladi
    if (AdminSim.talaba()) {
      (AdminSim.talabaIlgak || []).forEach(fn => { try { fn(A); } catch (e) { console.warn('talabaIlgak', e); } });
      const T = A.tarix.length; A.och(A.joriy, A.param, true); A.tarix.length = T;
    }
    return A;
  };
})();
