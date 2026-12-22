// Admin simulyatsiyasi — «Справочники» (5.7, 5.8): kartochkalar sahifasi, «Товары» (ro'yxat, «Действия» → «Добавить мин. кол-во для продажи» oynasi, «Фильтр»,
// qalamcha → «Товар | Редактировать» + «Мои данные», «Скопировать» → «Товар | Новый»), «Замена препаратов», «Аналог препаратов», «Группировка» («Настройки», «Товары в группе | Новый»),
// «Производители», «Формы выпуска», «Страна», «Мои товары, привязанные к товарам в системе» (+ «Вариант | Редактировать»).
// Etalon (test Admin 1.1.7, 05.12): oson-kassa-kurs/admin/etalon/a5-sprav, a5-tovary*, a5-tovar-red*, a5-tovar-kopiya, a5-zamena*, a5-analog, a5-gruppa*, a5-proizv, a5-formy, a5-strana,
//   a5-moi-tovary*, a5-variant-red. Ustunlar, tugma nomlari, i18n matnlari va SVG ikonkalar — asl sahifa kodidan. Ma'lumotlar o'ylab topilgan (data.js tovarlari asosida).
// Asl dasturda «Замена/Аналог» pastki ro'yxatidagi belgi (checkbox) bosilishi bilan tovar darhol biriktiriladi — alohida «Добавить» tugmasi yo'q.
// Video skripti uchun: A.och('sprav' | 'sprav-tovary' | 'sprav-zamena' | 'sprav-analog' | 'sprav-gruppa' | 'sprav-proizv' | 'sprav-formy' | 'sprav-strana' | 'sprav-moi');  API — A.sp (pastda).
(function () {
  AdminSim.talaba = AdminSim.talaba || (() => window.SIM_TALABA === true);
  const TL = () => AdminSim.talaba();
  // o'quvchi rejimi: ro'yxatlar 50 ta bilan cheklanmaydi (tovarlar soni kichik — o'quvchi kerakli dorini topa olsin)
  const kes = (L, n = 50) => TL() ? L : L.slice(0, n);
  // sprav tovari ↔ D.tovarlar (kirim, kassa shundan o'qiydi): tid bo'yicha, bo'lmasa nom bo'yicha
  const dtov = (A, r) => (A.D.tovarlar || []).find(t => (r.tid && t.id === r.tid) || t.nom === r.nom);
  // o'zgarishni D.tovarlar ga ko'chirish: faol (kirimda qidiruv), minSotuv («Мин. кол-во для продажи» — kassa butun blister bilan sotadi)
  const sinx = (A, r) => { const t = dtov(A, r); if (t) { t.faol = r.aktiv !== false; t.minSotuv = r.min || null; } };
  const saqla = A => { if (A.saqla) A.saqla(); };
  const CSS = `
  .ad .sp-kw { position:absolute; left:8px; top:8px; width:${6 * 166}px; display:flex; flex-wrap:wrap; }
  .ad .sp-k { width:150px; height:134px; margin:8px; box-sizing:border-box; background:#fff; border:1px solid #E3E8EF; border-radius:8px; padding:16px 8px 0; text-align:center; cursor:pointer; }
  .ad .sp-k .ic { width:44px; height:44px; border-radius:6px; background:#F2F6FA; display:grid; place-items:center; margin:0 auto 12px; }
  .ad .sp-k .nm { font-size:13.5px; font-weight:700; color:#3873D3; line-height:19px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
  .ad .hd .sp-qm { width:26px; height:26px; color:#4CAF50; display:grid; place-items:center; margin-left:-2px; } .ad .hd .sp-qm svg { width:24px; height:24px; fill:currentColor; }
  .ad .sp-ib { height:28px; min-width:32px; padding:0 6px; border-radius:3px; border:none; display:inline-grid; place-items:center; background:#6CA4FF; color:#fff; }
  .ad .sp-ib svg { width:19px; height:19px; fill:currentColor; }
  .ad .sp-ib.rq { background:transparent; border:1px solid #FF5252; color:#FF5252; }
  .ad .sp-ib.rd { background:#FF5252; position:relative; }
  .ad .sp-ib.ow { background:#fff; color:#1F2937; border:1px solid #CBD2DB; }
  .ad .btn.sp-dey { background:#3873D3; position:relative; padding-right:6px; gap:4px; }
  .ad .btn.sp-dey[disabled] { background:#E0E0E0 !important; color:#A0A0A0; opacity:1; }
  .ad .sp-bdg { position:absolute; right:-7px; top:-8px; min-width:17px; height:17px; border-radius:9px; background:#FF5252; color:#fff; font-size:10px; display:grid; place-items:center; padding:0 4px; }
  .ad .btn.sp-or { background:#FF9800; }
  .ad .btn.sp-ex { background:#fff; color:#1F2937; border:1px solid #CBD2DB; }
  .ad .sp-srch { width:200px; height:28px; display:flex; align-items:center; gap:6px; padding:0 4px 0 8px; color:#9AA3AF; }
  .ad .sp-srch span { flex:1; } .ad .sp-srch svg { width:18px; height:18px; fill:#4B5563; }
  /* jadval (asl: v-data-table, № va o'ng amal ustuni yopishqoq) */
  .ad .sp-tb { position:absolute; background:#fff; display:flex; flex-direction:column; }
  .ad .sp-tw { flex:1; overflow:hidden; position:relative; }
  .ad .sp-tb table.g { width:auto; min-width:100%; table-layout:fixed; }
  .ad .sp-tb table.g th { font-weight:700; font-size:11px; color:#5F6368; vertical-align:middle; height:40px; white-space:normal; }
  .ad .sp-tb table.g td { font-size:12.5px; height:26px; padding:3px 6px; white-space:normal; line-height:1.3; vertical-align:middle; overflow:hidden; text-overflow:ellipsis; }
  .ad .sp-tb table.g td.nw { white-space:nowrap; }
  .ad .sp-tb table.g .st { display:table-cell; vertical-align:middle; position:sticky; z-index:1; background:#fff; } /* admin.css dagi .st (inline-flex) bilan to'qnashmasin */
  .ad .sp-tb table.g .stl { left:0; } .ad .sp-tb table.g .str { right:0; box-shadow:-1px 0 0 #EEF0F3; }
  .ad .sp-tb table.g tr.sp-on td, .ad .sp-tb table.g tr.sp-on td.st { background:#E1EFFF; }
  .ad .sp-tb table.g td.c, .ad .sp-tb table.g th.c { text-align:center; }
  .ad .sp-tb table.g td.n, .ad .sp-tb table.g th.n { text-align:right; }
  .ad .sp-tb .ft { height:34px; }
  .ad .sp-sr { color:#1F2937; margin-left:4px; font-size:11px; } .ad .sp-sr sup { font-size:8px; }
  .ad .sp-cb { width:16px; height:16px; border:2px solid #757575; border-radius:2px; display:inline-block; vertical-align:middle; position:relative; background:#fff; cursor:pointer; }
  .ad .sp-cb.on { background:#3873D3; border-color:#3873D3; }
  .ad .sp-cb.on:after { content:''; position:absolute; left:3.5px; top:0px; width:4px; height:8px; border:solid #fff; border-width:0 2px 2px 0; transform:rotate(45deg); }
  .ad .sp-cb.mn { background:#3873D3; border-color:#3873D3; } .ad .sp-cb.mn:after { content:''; position:absolute; left:2px; right:2px; top:5px; height:2px; background:#fff; }
  .ad .sp-sw { width:36px; height:20px; border-radius:10px; background:#C9CDD2; position:relative; display:inline-block; vertical-align:middle; cursor:pointer; }
  .ad .sp-sw:after { content:''; position:absolute; left:3px; top:3px; width:14px; height:14px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.3); }
  .ad .sp-sw.on { background:#9DBDF0; } .ad .sp-sw.on:after { left:19px; background:#3873D3; }
  .ad .sp-ok { color:#4CAF50; font-weight:700; } .ad .sp-okr { color:#FF5252; font-weight:700; } .ad .sp-no { color:#607D8B; }
  .ad .sp-ok svg, .ad .sp-okr svg, .ad .sp-no svg { width:18px; height:18px; fill:currentColor; vertical-align:middle; }
  .ad .sp-ak { display:flex; align-items:center; justify-content:center; gap:6px; }
  .ad .sp-ak .pn, .ad .sp-ak .lk { width:26px; height:24px; display:grid; place-items:center; cursor:pointer; }
  .ad .sp-ak .lk svg { width:18px; height:18px; fill:#9AA7C0; } .ad .sp-ak .pn svg { width:20px; height:19px; }
  .ad .sp-cog { width:22px; height:22px; display:inline-grid; place-items:center; } .ad .sp-cog svg { width:18px; height:18px; fill:#9AA7C0; }
  .ad .sp-pnl { position:absolute; background:#fff; display:flex; flex-direction:column; }
  .ad .sp-ph { height:44px; flex:none; display:flex; align-items:center; gap:8px; padding:0 8px; }
  .ad .sp-ph .ti { font-size:15px; color:#1F2937; line-height:1.15; }
  .ad .sp-tabs { display:flex; height:44px; align-items:stretch; } .ad .sp-tabs span { padding:0 16px; display:grid; place-items:center; font-size:12.5px; color:#5F6368; border-bottom:2px solid transparent; cursor:pointer; }
  .ad .sp-tabs span.on { color:#070B28; border-bottom-color:#3873D3; }
  .ad .sp-bos { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; color:#1F2937; font-weight:700; font-size:12.5px; }
  .ad .sp-bos .il { position:relative; width:220px; height:130px; }
  .ad .sp-bos .il i { position:absolute; left:0; width:170px; height:52px; border-radius:6px; background:#fff; box-shadow:0 2px 10px rgba(0,0,0,.08); }
  .ad .sp-bos .il i:before { content:''; position:absolute; left:14px; top:13px; width:26px; height:26px; border-radius:50%; background:#E4E8EE; }
  .ad .sp-bos .il i:after { content:''; position:absolute; left:52px; top:16px; width:80px; height:5px; border-radius:3px; background:#E4E8EE; box-shadow:0 9px 0 #E4E8EE, 0 18px 0 #E4E8EE; }
  .ad .sp-bos .il b { position:absolute; left:150px; top:68px; width:46px; height:46px; border-radius:50%; background:#F9D423; color:#1F2937; display:grid; place-items:center; font-size:22px; font-weight:500; }
  /* oynalar (asl ModalsTemplate: sarlavha | kichik qo'shimcha, o'ngda chegarali ✕) */
  .ad .md.sp-md { border-radius:8px; }
  .ad .md.sp-md .mb { padding:6px 22px 20px; }
  .ad .sp-lb { font-size:12px; color:#6B6F76; margin:0 0 4px; }
  .ad .sp-in { height:32px; border:1px solid #9E9E9E; border-radius:4px; display:flex; align-items:center; padding:0 10px; font-size:13px; color:#1F2937; background:#fff; position:relative; white-space:nowrap; overflow:hidden; }
  .ad .sp-in.ds { border-color:#D5D8DC; color:#9E9E9E; }
  .ad .sp-in.fk { border:2px solid #3873D3; padding:0 9px; }
  .ad .sp-in.r { justify-content:flex-end; } .ad .sp-in.ta { height:56px; align-items:flex-start; padding-top:6px; white-space:normal; line-height:1.35; }
  .ad .sp-in .ar { position:absolute; right:8px; top:50%; margin-top:-3px; border:5px solid transparent; border-top-color:#757575; border-bottom:none; }
  .ad .sp-in .pl, .ad .sp-in .ik { position:absolute; right:8px; top:50%; transform:translateY(-50%); font-size:18px; color:#424242; line-height:1; }
  .ad .sp-in .ik svg { width:18px; height:18px; fill:#616161; }
  .ad .sp-f { margin-bottom:12px; }
  .ad .sp-g2 { display:grid; grid-template-columns:1fr 1fr; column-gap:24px; }
  .ad .sp-ch { display:flex; align-items:center; gap:10px; height:28px; font-size:13px; color:#1F2937; }
  .ad .sp-ch.ds { color:#9E9E9E; } .ad .sp-ch.ds .sp-cb { border-color:#BDBDBD; } .ad .sp-ch.ds .sp-cb.on { background:#BDBDBD; }
  .ad .sp-bt { display:flex; justify-content:center; padding-top:14px; }
  .ad .sp-bt .btn { width:300px; height:32px; justify-content:center; background:#3873D3; font-weight:500; }
  .ad .sp-bt .btn.sp-or { background:#FB8C00; }
  .ad .sp-zq { height:30px; padding:0 12px; border:1px solid #FF5252; color:#FF5252; background:#fff; border-radius:4px; font-size:12.5px; font-weight:500; margin:0 8px 0 auto; } .ad .md .mh .sp-zq + * { margin-left:0 !important; }
  .ad .sp-moi { border-top:1px solid #DADDE1; margin-top:20px; padding-top:12px; }
  .ad .sp-moi h4 { font-size:18px; font-weight:400; color:#6B6F76; margin:0 0 10px; }
  .ad .sp-bk { display:flex; gap:8px; } .ad .sp-bk .btn { background:#fff; color:#1F2937; border:1px solid #9E9E9E; height:32px; }
  .ad .sp-hn { font-size:11px; color:#6B6F76; margin-top:4px; }
  .ad .sp-dd { position:absolute; z-index:25; background:#fff; box-shadow:0 5px 5px -3px rgba(0,0,0,.2),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12); border-radius:4px; padding:4px 0; }
  .ad .sp-dd div { height:40px; display:flex; align-items:center; padding:0 16px; font-size:12.5px; color:#1F2937; cursor:pointer; white-space:nowrap; }
  .ad .sp-dd div:hover { background:#F5F5F5; }
  .ad .sp-dd.sp-dd2 { z-index:30; } .ad .sp-dd.sp-dd2 div { font-size:10.6px !important; height:30px !important; padding:0 12px !important; } /* modal ichidagi kabi (asl5: modal zoom .8) */`;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }

  // ---------- ikonkalar (asl SVG) ----------
  const S = (d, vb = '0 0 24 24') => `<svg viewBox="${vb}"><path d="${d}"/></svg>`;
  const I = {
    yang: 'M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z',
    lupa: 'M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z',
    savol: 'M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2M20 16H5.2L4 17.2V4H20V16M12.2 5.5C11.3 5.5 10.6 5.7 10.1 6C9.5 6.4 9.2 7 9.3 7.7H11.3C11.3 7.4 11.4 7.2 11.6 7.1C11.8 7 12 6.9 12.3 6.9C12.6 6.9 12.9 7 13.1 7.2C13.3 7.4 13.4 7.6 13.4 7.9C13.4 8.2 13.3 8.4 13.2 8.6C13 8.8 12.8 9 12.6 9.1C12.1 9.4 11.7 9.7 11.5 9.9C11.1 10.2 11 10.5 11 11H13C13 10.7 13.1 10.5 13.1 10.3C13.2 10.1 13.4 10 13.6 9.8C14.1 9.6 14.4 9.3 14.7 8.9C15 8.5 15.1 8.1 15.1 7.7C15.1 7 14.8 6.4 14.3 6C13.9 5.7 13.1 5.5 12.2 5.5M11 12V14H13V12H11Z',
    yordam: 'M12 3C6.5 3 2 6.6 2 11C2 13.2 3.1 15.2 4.8 16.5C4.8 17.1 4.4 18.7 2 21C4.4 20.9 6.6 20 8.5 18.5C9.6 18.8 10.8 19 12 19C17.5 19 22 15.4 22 11S17.5 3 12 3M12 17C7.6 17 4 14.3 4 11S7.6 5 12 5 20 7.7 20 11 16.4 17 12 17M12.2 6.5C11.3 6.5 10.6 6.7 10.1 7C9.5 7.4 9.2 8 9.3 8.7H11.3C11.3 8.4 11.4 8.2 11.6 8.1C11.8 8 12 7.9 12.3 7.9C12.6 7.9 12.9 8 13.1 8.2C13.3 8.4 13.4 8.6 13.4 8.9C13.4 9.2 13.3 9.4 13.2 9.6C13 9.8 12.8 10 12.6 10.1C12.1 10.4 11.7 10.7 11.5 10.9C11.1 11.2 11 11.5 11 12H13C13 11.7 13.1 11.5 13.1 11.3C13.2 11.1 13.4 11 13.6 10.8C14.1 10.6 14.4 10.3 14.7 9.9C15 9.5 15.1 9.1 15.1 8.7C15.1 8 14.8 7.4 14.3 7C13.9 6.7 13.1 6.5 12.2 6.5M11 13V15H13V13H11Z',
    link: 'M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z',
    check: 'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z', yoq: 'M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z',
    cog: 'M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z',
    filtr: 'M14,12V19.88C14.04,20.18 13.94,20.5 13.71,20.71C13.32,21.1 12.69,21.1 12.3,20.71L10.29,18.7C10.06,18.47 9.96,18.16 10,17.87V12H9.97L4.21,4.62C3.87,4.19 3.95,3.56 4.38,3.22C4.57,3.08 4.78,3 5,3V3H19V3C19.22,3 19.43,3.08 19.62,3.22C20.05,3.56 20.13,4.19 19.79,4.62L14.03,12H14Z',
    trash: 'M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M9,8H11V17H9V8M13,8H15V17H13V8Z',
    kal: 'M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z',
    kit: 'M21,5C19.89,4.65 18.67,4.5 17.5,4.5C15.55,4.5 13.45,4.9 12,6C10.55,4.9 8.45,4.5 6.5,4.5C4.55,4.5 2.45,4.9 1,6V20.65C1,20.9 1.25,21.15 1.5,21.15C1.6,21.15 1.65,21.1 1.75,21.1C3.1,20.45 5.05,20 6.5,20C8.45,20 10.55,20.4 12,21.5C13.35,20.65 15.8,20 17.5,20C19.15,20 20.85,20.3 22.25,21.05C22.35,21.1 22.4,21.1 22.5,21.1C22.75,21.1 23,20.85 23,20.6V6C22.4,5.55 21.75,5.25 21,5M21,18.5C19.9,18.15 18.7,18 17.5,18C15.8,18 13.35,18.65 12,19.5V8C13.35,7.15 15.8,6.5 17.5,6.5C18.7,6.5 19.9,6.65 21,7V18.5Z',
  };
  const PEN = '<svg width="25" height="24" viewBox="0 0 25 24" fill="none"><path d="M19.528 4.97689C17.588 3.03689 15.688 2.98689 13.698 4.97689L12.488 6.18689C12.388 6.28689 12.348 6.44689 12.388 6.58689C13.148 9.23689 15.268 11.3569 17.918 12.1169C17.958 12.1269 17.998 12.1369 18.038 12.1369C18.148 12.1369 18.248 12.0969 18.328 12.0169L19.528 10.8069C20.518 9.82689 20.998 8.87689 20.998 7.91689C21.008 6.92689 20.528 5.96689 19.528 4.97689Z" fill="#9AA7C0"/><path d="M16.118 13.0269C15.828 12.8869 15.548 12.7469 15.278 12.5869C15.058 12.4569 14.848 12.3169 14.638 12.1669C14.468 12.0569 14.268 11.8969 14.078 11.7369C14.058 11.7269 13.988 11.6669 13.908 11.5869C13.578 11.3069 13.208 10.9469 12.878 10.5469C12.848 10.5269 12.798 10.4569 12.728 10.3669C12.628 10.2469 12.458 10.0469 12.308 9.81687C12.188 9.66687 12.048 9.44687 11.918 9.22687C11.758 8.95687 11.618 8.68687 11.478 8.40687C11.4568 8.36148 11.4363 8.31631 11.4164 8.27141C11.2689 7.93809 10.8342 7.84065 10.5765 8.0984L4.84801 13.8269C4.71801 13.9569 4.59801 14.2069 4.56801 14.3769L4.02801 18.2069C3.92801 18.8869 4.11801 19.5269 4.53801 19.9569C4.89801 20.3069 5.39801 20.4969 5.93801 20.4969C6.05801 20.4969 6.17801 20.4869 6.29801 20.4669L10.138 19.9269C10.318 19.8969 10.568 19.7769 10.688 19.6469L16.4093 13.9256C16.6689 13.666 16.571 13.2205 16.2334 13.0765C16.1954 13.0603 16.1569 13.0437 16.118 13.0269Z" fill="#9AA7C0"/></svg>';
  // kartochka ikonkalari (asl /reference sahifasi, #3873D3)
  const KIK = {
    products: '<path d="M15.84 22H8.16001C3.97001 22 3.14001 19.47 4.50001 16.39L5.94001 13.12C5.94001 13.12 9.00001 13 12 14C15 15 17.83 13.11 17.83 13.11L18.02 12.99L19.51 16.4C20.85 19.48 19.97 22 15.84 22Z"/><path d="M15.44 6.74H15.28L17.41 11.6L17 11.86C16.98 11.87 14.72 13.32 12.47 12.58C10.12 11.79 7.76001 11.65 6.60001 11.63L8.74001 6.74H8.44001C7.79001 6.74 7.19001 6.48 6.76001 6.05C6.33001 5.62 6.07001 5.02 6.07001 4.37C6.07001 3.07 7.13001 2 8.44001 2H15.55C16.21 2 16.8 2.27 17.23 2.7C17.79 3.26 18.08 4.08 17.86 4.95C17.6 6.03 16.56 6.74 15.44 6.74Z"/>',
    groups: '<path d="M16,15H9V13H16M19,11H9V9H19M19,7H9V5H19M21,1H7C5.89,1 5,1.89 5,3V17C5,18.11 5.9,19 7,19H21C22.11,19 23,18.11 23,17V3C23,1.89 22.1,1 21,1M3,5V21H19V23H3A2,2 0 0,1 1,21V5H3Z"/>',
    repl: '<path d="M11 16.15V18.85C11 21.1 10.1 22 7.85 22H5.15C2.9 22 2 21.1 2 18.85V16.15C2 13.9 2.9 13 5.15 13H7.85C10.1 13 11 13.9 11 16.15Z"/><path d="M17.5 11C19.9853 11 22 8.98528 22 6.5C22 4.01472 19.9853 2 17.5 2C15.0147 2 13 4.01472 13 6.5C13 8.98528 15.0147 11 17.5 11Z"/><path d="M14.78 22C14.51 22 14.26 21.85 14.13 21.62C14 21.38 14 21.1 14.14 20.86L15.11 19.24C15.32 18.88 15.78 18.77 16.14 18.98C16.5 19.19 16.61 19.65 16.4 20.01L16.22 20.31C18.69 19.67 20.51 17.43 20.51 14.77C20.51 14.36 20.85 14.02 21.26 14.02C21.67 14.02 22 14.36 22 14.78C22 18.76 18.76 22 14.78 22Z"/><path d="M2.75 9.97C2.34 9.97 2 9.64 2 9.22C2 5.24 5.24 2 9.22 2C9.5 2 9.74 2.15 9.88 2.38C10.01 2.62 10.01 2.9 9.87 3.14L8.9 4.75C8.68 5.11 8.22 5.23 7.87 5.01C7.51 4.8 7.4 4.34 7.61 3.98L7.79 3.68C5.33 4.32 3.5 6.56 3.5 9.22C3.5 9.64 3.16 9.97 2.75 9.97Z"/>',
    manuf: '<path d="M19.51 5.85L13.57 2.42C12.6 1.86 11.4 1.86 10.42 2.42L4.49001 5.85C3.52001 6.41 2.92001 7.45 2.92001 8.58V15.42C2.92001 16.54 3.52001 17.58 4.49001 18.15L10.43 21.58C11.4 22.14 12.6 22.14 13.58 21.58L19.52 18.15C20.49 17.59 21.09 16.55 21.09 15.42V8.58C21.08 7.45 20.48 6.42 19.51 5.85ZM12 7.34C13.29 7.34 14.33 8.38 14.33 9.67C14.33 10.96 13.29 12 12 12C10.71 12 9.67001 10.96 9.67001 9.67C9.67001 8.39 10.71 7.34 12 7.34ZM14.68 16.66H9.32001C8.51001 16.66 8.04001 15.76 8.49001 15.09C9.17001 14.08 10.49 13.4 12 13.4C13.51 13.4 14.83 14.08 15.51 15.09C15.96 15.75 15.48 16.66 14.68 16.66Z"/>',
    units: '<path d="M12.1146 2.02048L15.3807 3.25777L11.9979 4.55754L8.61517 3.25777L11.8813 2.02048C11.9563 1.99132 12.0396 1.99132 12.1187 2.02048H12.1146ZM5.66568 3.84933V8.52352C5.61153 8.54018 5.55737 8.55685 5.50321 8.57768L1.50391 10.0941C0.599896 10.4357 0 11.3064 0 12.2729V17.2387C0 18.1635 0.545739 19.0009 1.39559 19.3758L5.3949 21.1338C5.99479 21.3963 6.67384 21.3963 7.27374 21.1338L11.9979 19.055L16.7263 21.1338C17.3262 21.3963 18.0052 21.3963 18.6051 21.1338L22.6044 19.3758C23.4501 19.005 24 18.1635 24 17.2387V12.2729C24 11.3022 23.4001 10.4357 22.4961 10.0899L18.4968 8.57351C18.4426 8.55268 18.3885 8.53602 18.3343 8.51935V3.84933C18.3343 2.87867 17.7344 2.01215 16.8304 1.66638L12.8311 0.149974C12.2979 -0.0499913 11.7105 -0.0499913 11.1772 0.149974L7.17792 1.66638C6.26558 2.01215 5.66568 2.88283 5.66568 3.84933ZM16.3305 8.76931L12.8978 10.0691V6.35306L16.3305 5.03663V8.76931ZM6.44888 10.4482L9.71498 11.6855L6.33223 12.9811L2.94949 11.6855L6.21559 10.4482C6.29057 10.419 6.37389 10.419 6.45305 10.4482H6.44888ZM7.23208 18.9634V14.7766L10.6648 13.4602V17.4553L7.23208 18.9634ZM17.547 10.4482C17.6219 10.419 17.7053 10.419 17.7844 10.4482L21.0505 11.6855L17.6636 12.9811L14.2809 11.6855L17.547 10.4482ZM21.7962 17.5428L18.5634 18.9634V14.7766L21.9962 13.4602V17.2387C21.9962 17.372 21.917 17.4886 21.7962 17.5428Z"/>',
    country: '<path d="M2.42344 13.8328L3.90938 14.1281C4.27969 14.2031 4.65937 14.0859 4.92656 13.8187L5.64844 13.0969C6.19219 12.5531 7.10625 12.7031 7.44844 13.3875L7.88437 14.2547C8.10937 14.7047 8.56875 14.9906 9.075 14.9906C9.7875 14.9906 10.2984 14.3063 10.0922 13.6219L9.81094 12.6891C9.59531 11.9672 10.1344 11.2406 10.8891 11.2406H10.9969C11.625 11.2406 12.2109 10.9266 12.5578 10.4062L13.0594 9.65156C13.3219 9.25312 13.3078 8.73281 13.0219 8.35312L12.2672 7.34531C11.7844 6.70312 12.1125 5.775 12.8953 5.57812L13.6922 5.37656C14.0438 5.2875 14.3297 5.03906 14.4656 4.70156L15.2344 2.78438C14.2219 2.44219 13.1344 2.25 12 2.25C6.61406 2.25 2.25 6.61406 2.25 12C2.25 12.6281 2.31094 13.2422 2.42344 13.8328ZM21.5344 14.0484C21.3937 14.0344 21.2531 14.0438 21.1125 14.0859L20.3719 14.2922C20.0578 14.3812 19.725 14.25 19.5516 13.9781L19.4578 13.8328C19.1766 13.3922 18.6891 13.125 18.1641 13.125C17.6391 13.125 17.1516 13.3922 16.8703 13.8328L16.5844 14.2781C16.5187 14.3813 16.425 14.4703 16.3172 14.5266L14.625 15.4734C13.7766 15.9469 13.4297 16.9922 13.8281 17.8781L14.0859 18.4594C14.4891 19.3594 15.525 19.7953 16.4531 19.4484L16.575 19.4016C17.0438 19.2281 17.5734 19.2984 17.9766 19.5938L18.0469 19.6453C19.7906 18.2625 21.0516 16.2984 21.5344 14.0438V14.0484ZM0 12C0 8.8174 1.26428 5.76516 3.51472 3.51472C5.76516 1.26428 8.8174 0 12 0C15.1826 0 18.2348 1.26428 20.4853 3.51472C22.7357 5.76516 24 8.8174 24 12C24 15.1826 22.7357 18.2348 20.4853 20.4853C18.2348 22.7357 15.1826 24 12 24C8.8174 24 5.76516 22.7357 3.51472 20.4853C1.26428 18.2348 0 15.1826 0 12Z"/>',
    links: '<path d="M18 14H20V17H23V19H20V22H18V19H15V17H18V14M6 22C4.34 22 3 20.66 3 19C3 18.4 3.18 17.84 3.5 17.36L9 7.81V6C8.45 6 8 5.55 8 5V4C8 2.9 8.9 2 10 2H14C15.11 2 16 2.9 16 4V5C16 5.55 15.55 6 15 6V7.81L17.5 12.18C15.5 12.7 13.86 14.26 13.26 16.26L8.93 11.93L5.18 18.43C5.07 18.59 5 18.79 5 19C5 19.55 5.45 20 6 20H13.34C13.61 20.75 14 21.42 14.53 22H6M13 10C12.45 10 12 10.45 12 11C12 11.55 12.45 12 13 12C13.55 12 14 11.55 14 11C14 10.45 13.55 10 13 10Z"/>',
    oid: '<path d="M10 7V9H9V15H10V17H6V15H7V9H6V7H10M16 7C17.11 7 18 7.9 18 9V15C18 16.11 17.11 17 16 17H12V7M16 9H14V15H16V9Z"/>',
    myname: '<path d="M17 17H11.5L13.5 15H17M7 17V14.5L14.9 6.7C15.1 6.5 15.4 6.5 15.6 6.7L17.4 8.5C17.6 8.7 17.6 9 17.4 9.2L9.5 17M19 5V19H5V5H19M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"/>',
    storage: '<path d="M6 19H8V21H6V19M12 3L2 8V21H4V13H20V21H22V8L12 3M8 11H4V9H8V11M14 11H10V9H14V11M20 11H16V9H20V11M6 15H8V17H6V15M10 15H12V17H10V15M10 19H12V21H10V19M14 19H16V21H14V19Z"/>',
  };
  // asl tartib (1366 px da 6 + 5): Товары, Группировка, Замена, Аналог, Производители, Формы выпуска / Страна, Мои товары…, Oson ID шаблоны, Мои варианты наименований товаров, Место хранения
  const KARTA = [['sprav-tovary', 'Товары', 'products'], ['sprav-gruppa', 'Группировка', 'groups'], ['sprav-zamena', 'Замена препаратов', 'repl'], ['sprav-analog', 'Аналог препаратов', 'repl'],
    ['sprav-proizv', 'Производители', 'manuf'], ['sprav-formy', 'Формы выпуска', 'units', '0 0 24 22'], ['sprav-strana', 'Страна', 'country'], ['sprav-moi', 'Мои товары, привязанные к товарам в системе', 'links'],
    ['sprav-oid', 'Oson ID шаблоны', 'oid'], ['sprav-myname', 'Мои варианты наименований товаров', 'myname'], ['sprav-joy', 'Место хранения', 'storage']];

  // ---------- ma'lumot (o'ylab topilgan; data.js tovarlari + kassa nusxasidagi Зумм-25 / Декстанол) ----------
  const MAM = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Узбекистан', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Узбекистан',
    'Берлин-Хеми': 'Германия', 'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Швейцария', 'Санофи': 'Франция', 'Джонсон': 'США', 'Мерк': 'Германия', 'ГСК': 'Великобритания',
    'Ядран': 'Хорватия', 'Биотики': 'Узбекистан', 'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан', 'GMP': 'Грузия', 'Nobel': 'Узбекистан' };
  const ATX = { 'Парацетамол': 'N02BE01 - Парацетамол', 'Ибупрофен': 'M01AE01 - Ибупрофен', 'Цитрамон': 'N02BA51 - Ацетилсалициловая кислота в комбинации', 'Но-шпа': 'A03AD02 - Дротаверин',
    'Анальгин': 'N02BB02 - Метамизол натрия', 'Лоратадин': 'R06AX13 - Лоратадин', 'Супрастин': 'R06AC03 - Хлоропирамин', 'Цетиризин': 'R06AE07 - Цетиризин', 'Амоксициллин': 'J01CA04 - Амоксициллин',
    'Азитромицин': 'J01FA10 - Азитромицин', 'Цефтриаксон': 'J01DD04 - Цефтриаксон', 'Омепразол': 'A02BC01 - Омепразол', 'Амброксол': 'R05CB06 - Амброксол', 'Лазолван': 'R05CB06 - Амброксол',
    'Зумм-25': 'M01AE17 - Декскетопрофен', 'Декстанол': 'M01AE17 - Декскетопрофен', 'Диклофенак': 'M02AA15 - Диклофенак', 'Вольтарен': 'M02AA15 - Диклофенак', 'Метформин': 'A10BA02 - Метформин' };
  const forma = n => /сироп/.test(n) ? 'сироп' : /спрей/.test(n) ? 'спрей' : /капли/.test(n) ? 'капли' : /гель|эмульгель/.test(n) ? 'гель' : /мазь/.test(n) ? 'мазь' : /пак\./.test(n) ? 'порошок'
    : /фл\./.test(n) ? 'порошок д/ин.' : /Бинт|Шприц|Термометр|Тест|мл$/.test(n) ? (/мл$/.test(n) ? 'раствор' : 'шт.') : /капс/.test(n) ? 'капсулы' : 'таблетки';
  const VAR = { 'Ибупрофен 400мг №20': 'ибупрофен, ibuprofen, ибупрофин, ibuprofen 400', 'Парацетамол 500мг №10': 'парацетамол, paracetamol, парацитамол', 'Но-шпа 40мг №24': 'ношпа, no-shpa, noshpa, дротаверин',
    'Цитрамон П №10': 'цитрамон, sitramon, citramon', 'Лоратадин 10мг №10': 'лоратадин, loratadin', 'Зумм-25 таб. п/о 25мг №10': 'зум, zumm, zum 25' };
  const XTRA = [['Зумм-25 таб. п/о 25мг №10', 'GMP', 10, 5300, true, '4860104090253', '030040990010010'], ['Декстанол таб. п/о 25мг №10', 'Nobel', 10, 6440, true, '4780051900137', '030040990010011']];
  function tayyorla(A) {
    const D = A.D;
    A.app.querySelectorAll('.sp-dd').forEach(e => e.remove());
    // JSON orqali tiklangan bo'lsa (video skriptidagi snapshot / localStorage) — funksiya va Set qayta ulanadi
    const ula = sp => { sp.by = s => sp.tv.find(t => t.nom.startsWith(s)); if (!(sp.tanl instanceof Set)) sp.tanl = new Set(); return sp; };
    if (D.sprav && D.sprav.v === 3) return ula(D.sprav);
    const L = D.tovarlar.map(t => [t.nom, t.ich, t.qadoq, t.referent || t.xarid, t.markirovka, t.shtrix, t.ikpu]).concat(XTRA);
    const tv = L.map(([nom, ich, qadoq, ref, mark, shtrix, ikpu], i) => {
      const k = Object.keys(ATX).find(x => nom.startsWith(x));
      const lok = /^Бинт/.test(nom);
      const para = /Бинт|Шприц|Термометр|Тест|Хлоргексидин|Перекись/.test(nom);
      return { id: 's' + (i + 1), oid: lok ? 800001 : 100000 + ((i * 7919 + 1301) % 89000) + 1000 * ((i % 7) + 1), nom, atx: k ? ATX[k] : '', ich, strana: MAM[ich] || 'Узбекистан', forma: forma(nom),
        qadoq, min: null, refSana: ref ? '01.11.2026' : '', refR: ref || '', refO: ref ? Math.round(ref * 0.86 / 10) * 10 : '', shtrix, ikpu, ed: para ? 'шт.' : 'шт (упаковка)', var: VAR[nom] || '',
        saql: /сироп|капли|гель|мазь|спрей/.test(nom) ? 'При температуре не выше +25°С.' : '', tip: para ? 'Парафарма' : 'Фарма', mark: !!mark, sil: /Анальгин|Корвалол/.test(nom) ? false : null,
        vik: false, ret: /Амоксициллин|Азитромицин|Цефтриаксон|Глибенкламид/.test(nom), nar: false, aktiv: true, neDona: false,
        yarat: lok ? '14.10.2025 11:20' : '11.04.2023 17:27', kimY: lok ? 'apteka' : '', ozg: lok ? '14.10.2025 11:20' : '21.09.2026 23:56', kimO: lok ? 'apteka' : '', lokal: lok };
    }).sort((a, b) => a.nom.localeCompare(b.nom, 'ru'));
    const by = s => tv.find(t => t.nom.startsWith(s));
    const sp = D.sprav = { v: 3, tv, by, jami: 58214,
      // Замена / Аналог: asosiy tovar id → biriktirilganlar [{id, man: 'OsonApteka'|'Локальный', sana, kim}]
      zamena: { [by('Лоратадин').id]: [] },
      analog: { [by('Зумм-25').id]: [{ id: by('Декстанол').id, man: 'OsonApteka', sana: '29.10.2025 21:15', kim: 'osonapteka' }] },
      guruh: [['Лоратадин таблетки 10мг №10', ['Лоратадин 10мг №10', 'Лоратадин таб. 10мг №10 (Нова Фарм)', 'Лоратадин таб. 10мг №10 (Хинон)']],
        ['Ибупрофен таблетки 400мг №20', ['Ибупрофен 400мг №20', 'Ибупрофен таб. п/о 400мг №20 (Байэр)', 'Ибупрофен таб. п/о 400мг №20 (Реал Фарм)']],
        ['Парацетамол таблетки 500мг №10', ['Парацетамол 500мг №10', 'Парацетамол таб. 500мг №10 (Нижфарм)']],
        ['Омепразол капсулы 20мг №30', ['Омепразол 20мг №30', 'Омепразол капс. 20мг №30 (Медана)']], ['Цетиризин таблетки 10мг №10', ['Цетиризин 10мг №10', 'Цетиризин таб. 10мг №10 (Эгис)']],
        ['Амлодипин таблетки 5мг №30', ['Амлодипин 5мг №30', 'Амлодипин таб. 5мг №30 (Сандоз)']], ['Метформин таблетки 850мг №60', ['Метформин 850мг №60', 'Метформин таб. 850мг №60 (Берлин-Хеми)']],
        ['Аторвастатин таблетки 20мг №30', ['Аторвастатин 20мг №30', 'Аторвастатин таб. 20мг №30 (Орион)']], ['Азитромицин капсулы 500мг №3', ['Азитромицин 500мг №3', 'Азитромицин капс. 500мг №3 (Ядран)']]],
      gStatus: false,
      // Мои товары, привязанные…: tizim tovari → Excel'dagi variantlar [nom, ishlab chiqaruvchi]
      bog: { [by('Ибупрофен').id]: [['Ибупрофен 400 мг таб N20', 'Medika Plyus'], ['Ibuprofen 400mg №20', 'Медика+']], [by('Но-шпа').id]: [['Но-Шпа таб 40мг х24', 'Sanofi']],
        [by('Парацетамол').id]: [['Парацетамол 0,5 №10', 'Farm Lab']], [by('Лоратадин').id]: [['Лоратадин 10мг N10', 'Нова-Фарм']] },
    };
    return ula(sp);
  }
  const PROIZV = [['Медика Плюс ООО', 'медика плюс, medika plus', 'Узбекистан'], ['Фарм Лаб ООО', 'фарм лаб, farm lab, фармлаб', 'Узбекистан'], ['Нова Фарм ООО', 'нова фарм, nova farm', 'Узбекистан'],
    ['Реал Фарм ООО', 'реал фарм, real farm', 'Узбекистан'], ['Bayer AG', 'байер, байэр, bayer', 'Германия'], ['Egis Pharmaceuticals', 'эгис, egis', 'Венгрия'], ['Gedeon Richter', 'гедеон рихтер, рихтер', 'Венгрия'],
    ['Berlin-Chemie AG', 'берлин хеми, берлин-хеми', 'Германия'], ['Sanofi', 'санофи, sanofi', 'Франция'], ['Sandoz', 'сандоз', 'Швейцария'], ['Nobel Ilac', 'нобел, nobel', 'Турция'], ['GMP', 'гмп', 'Грузия'],
    ['Orion Pharma', 'орион', 'Финляндия'], ['Jadran Galenski Laboratorij', 'ядран, jadran', 'Хорватия'], ['Нижфарм АО', 'нижфарм, nizhpharm', 'Россия'], ['Медтекс ООО', 'медтекс', 'Узбекистан'], ['Johnson & Johnson', 'джонсон', 'США'], ['Medana Pharma', 'медана', 'Польша']];
  const FORMY = [['таблетки', 'таб.'], ['таблетки покрытые оболочкой', 'таб. п/о'], ['капсулы', 'капс.'], ['сироп', 'сироп'], ['суспензия', 'сусп.'], ['раствор для инъекций', 'р-р д/ин.'], ['ампулы', 'амп.'], ['капли глазные', 'капли глаз.'],
    ['капли назальные', 'капли наз.'], ['спрей', 'спрей'], ['мазь', 'мазь'], ['гель', 'гель'], ['крем', 'крем'], ['порошок', 'пор.'], ['суппозитории', 'супп.'], ['флакон', 'фл.'], ['пакетик', 'пак.']];
  const STRANA = [['Узбекистан', 'Местный'], ['Россия', 'Импортный'], ['Индия', 'Импортный'], ['Германия', 'Импортный'], ['Венгрия', 'Импортный'], ['Турция', 'Импортный'], ['Франция', 'Импортный'],
    ['Польша', 'Импортный'], ['Швейцария', 'Импортный'], ['Грузия', 'Импортный'], ['Финляндия', 'Импортный'], ['Хорватия', 'Импортный'], ['Китай', 'Импортный'], ['США', 'Импортный'], ['Великобритания', 'Импортный'], ['Казахстан', 'Импортный']];
  const oidF = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  // ---------- umumiy qismlar ----------
  const ib = (A, ik, cls, fn) => { const b = A.h('button', 'sp-ib ' + (cls || ''), S(ik)); if (fn) b.onclick = fn; return b; };
  const srch = (A, t) => A.h('label', 'sp-srch', `<span>${t || 'Поиск (F2)'}</span>${S(I.lupa)}`);
  // o'quvchi rejimi: qidiruv maydoni haqiqiy <input>; kalit — A.sp.qq[kalit] da saqlanadi (sahifa qayta chizilganda yo'qolmaydi)
  const qidir = (A, lbl, kalit, fn) => { if (!TL()) return ''; const qq = A.sp.qq = A.sp.qq || {}; const sp = lbl.querySelector('span'); const inp = A.h('input');
    inp.placeholder = sp.textContent; inp.value = qq[kalit] || ''; inp.style.cssText = 'border:none;outline:none;background:transparent;font:inherit;color:inherit;width:100%;min-width:0;padding:0'; sp.replaceWith(inp);
    inp.oninput = () => { qq[kalit] = inp.value; fn(inp.value.trim().toLowerCase()); }; if (qq[kalit]) setTimeout(() => { inp.focus(); inp.setSelectionRange(99, 99); }, 0); return (qq[kalit] || '').trim().toLowerCase(); };
  const mosQ = (r, q) => !q || [r.nom, r.ich, String(r.oid), r.shtrix || ''].join(' ').toLowerCase().includes(q);
  const cb = on => `<span class="sp-cb${on ? ' on' : ''}"></span>`;
  const sw = on => `<span class="sp-sw${on ? ' on' : ''}"></span>`;
  const bl = (v, rang) => v == null ? '' : v ? `<span class="${rang === 'r' ? 'sp-okr' : 'sp-ok'}">${S(I.check)}</span>` : `<span class="sp-no">${S(I.yoq)}</span>`;
  const sarlavha = (A, tt, tug) => A.sarlavha(tt, { orqaga: () => A.och('sprav'), tugmalar: tug || [] });
  // jadval: ust = [{n, k:(r,i)=>html, w, o:'n'|'c', cls, st:'l'|'r', th}] ; o.ft = pastki qator matni
  function jadval(A, o) {
    const { h } = A;
    const tb = h('div', 'sp-tb'), tw = h('div', 'sp-tw'), t = h('table', 'g');
    tb.append(tw); tw.append(t);
    const chiz = q => {
      const ust = o.ust;
      t.style.width = o.kenglik ? o.kenglik + 'px' : '';
      t.innerHTML = '<colgroup>' + ust.map(u => `<col style="${u.w ? 'width:' + u.w + 'px' : ''}">`).join('') + '</colgroup><thead><tr>' + ust.map(u => `<th class="${u.o || ''}${u.st ? ' st st' + u.st : ''}">${u.th != null ? u.th : A.esc(u.n)}</th>`).join('') + '</tr></thead>';
      const tbody = h('tbody');
      if (!q.length) tbody.innerHTML = `<tr><td colspan="${ust.length}" class="em">Отсутствуют данные</td></tr>`;
      q.forEach((r, i) => { const tr = h('tr', o.tanlangan && o.tanlangan(r) ? 'sp-on' : ''); tr.innerHTML = ust.map(u => `<td class="${u.o || ''}${u.nw ? ' nw' : ''}${u.st ? ' st st' + u.st : ''}">${u.k(r, i) ?? ''}</td>`).join(''); tr.r = r; if (o.ichki) o.ichki(tr, r, i); tbody.appendChild(tr); });
      t.appendChild(tbody);
    };
    chiz(o.q);
    const ft = h('div', 'ft', o.ft || `Строк: <select><option>50</option></select><span>1 - ${o.q.length} из ${o.q.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`);
    tb.append(ft); tb.ft = ft; tb.tw = tw; tb.t = t;
    tb.qayta = q => chiz(q);
    tb.th = n => [...t.querySelectorAll('thead th')].find(x => x.textContent.trim().replace(/\s+/g, ' ').startsWith(n));
    tb.ust = n => { const th = tb.th(n); if (!th) return []; const j = [...th.parentNode.children].indexOf(th); return [th, ...[...t.querySelectorAll('tbody tr')].map(r => r.children[j]).filter(Boolean)]; };
    tb.qator = f => [...t.querySelectorAll('tbody tr')].find(r => r.r && (typeof f === 'function' ? f(r.r) : r.r.nom === f || String(r.r.nom || r.r[0]).startsWith(f)));
    tb.kat = (tr, n) => { const th = tb.th(n); if (!th || !tr) return null; return tr.children[[...th.parentNode.children].indexOf(th)]; };
    tb.sur = x => { tw.scrollLeft = typeof x === 'number' ? x : Math.max(0, (tb.th(x) ? tb.th(x).offsetLeft : 0) - (o.surChap || 60)); };
    tb.surY = tr => { tw.scrollTop = tr ? Math.max(0, tr.offsetTop - 120) : 0; };
    return tb;
  }
  const ftKatta = n => `Строк: <select><option>50</option></select><span>1 - 50 из ${oidF(n)}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`;
  // modal (asl ModalsTemplate): sarlavha + «| qo'shimcha»; ixtiyoriy chap tugmalar (sarlavha qatorida, ✕ dan oldin)
  function modal(A, tt, ost, tana, w, oldin) {
    const m = A.modal(tt, tana, { w });
    m.el.classList.add('ui-md', 'sp-md');
    const s = m.el.querySelector('.mh span'); s.innerHTML = A.esc(tt) + (ost ? ' <small>| ' + A.esc(ost) + '</small>' : '');
    if (oldin) m.el.querySelector('.mh .x').before(oldin);
    return m;
  }
  const fld = (A, lb, v, o = {}) => { const f = A.h('div', 'sp-f' + (o.cls ? ' ' + o.cls : '')); f.innerHTML = `<div class="sp-lb">${A.esc(lb)}</div><div class="sp-in${o.ds ? ' ds' : ''}${o.r ? ' r' : ''}${o.ta ? ' ta' : ''}${o.fk ? ' fk' : ''}"><span class="v">${A.esc(v ?? '')}</span>${o.sel ? '<i class="ar"></i>' : ''}${o.pl ? '<b class="pl">+</b>' : ''}${o.ik ? `<b class="ik">${S(o.ik)}</b>` : ''}</div>`; f.inp = f.querySelector('.sp-in'); f.val = v => { f.querySelector('.v').textContent = v; };
    // o'quvchi rejimi: tahrirlanadigan maydon (o'chiq — ds, tanlov — sel bundan mustasno) klaviaturadan yoziladi
    if (TL() && !o.ds && !o.sel) { const v = f.querySelector('.v'); v.contentEditable = 'true'; v.style.cssText = 'outline:none;flex:1;min-width:20px;display:inline-block;min-height:1em';
      f.inp.style.cursor = 'text'; f.inp.addEventListener('click', e => { if (e.target !== v) v.focus(); }); v.addEventListener('focus', () => f.inp.classList.add('fk')); v.addEventListener('blur', () => f.inp.classList.remove('fk')); }
    return f; };
  const chk = (A, t, on, ds) => { const c = A.h('div', 'sp-ch' + (ds ? ' ds' : ''), `${cb(on)}<span>${A.esc(t)}</span>`); c.box = c.firstChild; c.qoy = v => c.box.classList.toggle('on', !!v); return c; };

  // ======================= «Справочники» — kartochkalar =======================
  AdminSim.sahifa('sprav', (A, bd) => {
    tayyorla(A); ulash(A);
    A.sarlavha('Справочники');
    A.app.querySelector('.hd .tt').insertAdjacentHTML('afterend', `<span class="sp-qm">${S(I.yordam)}</span>`);
    const w = A.h('div', 'sp-kw');
    KARTA.forEach(([id, nom, ik, vb]) => { const k = A.h('div', 'sp-k', `<div class="ic"><svg width="24" height="24" viewBox="${vb || '0 0 24 24'}" fill="#3873D3">${KIK[ik]}</svg></div><div class="nm">${A.esc(nom)}</div>`); k.dataset.id = id; k.onclick = () => A.och(id); w.appendChild(k); });
    bd.appendChild(w);
  });
  // ======================= «Товары» =======================
  // asl ustunlar (app.1.1.7: products table headers) va kengliklari (etalon a5-tovary, 1366 px)
  function tovarUst(A, sp) {
    const esc = A.esc;
    return [
      { n: '№', k: (r, i) => i + 1, w: 30, st: 'l' }, { n: '', th: `<span class="sp-cb sp-all"></span>`, k: r => cb(sp.tanl.has(r.id)), w: 34, o: 'c' },
      { n: 'Не продавать по штучно', k: r => sw(r.neDona), w: 76, o: 'c' }, { n: 'Oson ID', k: r => oidF(r.oid), w: 70, nw: 1 },
      { n: 'Наименование', k: r => esc(r.nom), w: 300 }, { n: 'АТХ код', k: r => esc(r.atx), w: 120, nw: 1 }, { n: 'Производитель', k: r => esc(r.ich + ' (' + r.strana + ')'), w: 200, nw: 1 },
      { n: 'Страна', k: r => esc(r.strana), w: 92, nw: 1 }, { n: 'Форма выпуска', k: r => esc(r.forma), w: 120 }, { n: 'Кол-во в упаковке', k: r => r.qadoq, w: 120, o: 'n' },
      { n: 'Мин. кол-во для продажи', k: r => r.min || '', w: 120, o: 'n' }, { n: 'Дата реф. цен', k: r => r.refSana, w: 98, nw: 1 },
      { n: 'Розн. реф. цена', k: r => r.refR ? A.fmt(r.refR) : '', w: 105, o: 'n', nw: 1 }, { n: 'Опт. реф. цена', k: r => r.refO ? A.fmt(r.refO) : '', w: 105, o: 'n', nw: 1 },
      { n: 'Штрих-код', k: r => esc(r.shtrix), w: 145, nw: 1 }, { n: 'ИКПУ (МХИК)', k: r => esc(r.ikpu), w: 188, nw: 1 }, { n: 'Ед. изм. из tasnif', k: r => esc(r.ed), w: 120 },
      { n: 'Варианты поиска', k: r => esc(r.var), w: 150 }, { n: 'Условия хранения', k: r => esc(r.saql), w: 120 }, { n: 'Тип', k: r => esc(r.tip), w: 120 },
      { n: 'Маркируется', k: r => bl(r.mark), w: 86, o: 'c' }, { n: 'Сильнодействующий', k: r => bl(r.sil, 'r'), w: 120, o: 'c' }, { n: 'Временный ИКПУ (МХИК)', k: r => bl(r.vik, 'r'), w: 120, o: 'c' },
      { n: 'Рецептурный', k: r => bl(r.ret, 'r'), w: 86, o: 'c' }, { n: 'Наркотик', k: r => bl(r.nar, 'r'), w: 90, o: 'c' },
      { n: 'Дата создания', k: r => r.yarat, w: 132, nw: 1 }, { n: 'Кем создан', k: r => r.kimY, w: 60 }, { n: 'Дата изменения', k: r => r.ozg, w: 132, nw: 1 }, { n: 'Кем изменен', k: r => r.kimO, w: 64 },
      { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: r => `<div class="sp-ak">${sw(r.aktiv)}<span class="pn">${PEN}</span><span class="lk">${S(I.link)}</span></div>`, w: 128, st: 'r', o: 'c' },
    ];
  }
  // bo'sh tovar («Создать» uchun)
  const bosh = () => ({ id: '', oid: '', nom: '', atx: '', ich: '', strana: '', forma: '', qadoq: '', min: null, refSana: '', refR: '', refO: '', shtrix: '', ikpu: '', ed: 'шт (упаковка)', var: '', saql: '', tip: 'Фарма',
    mark: false, sil: null, vik: false, ret: false, nar: false, aktiv: true, neDona: false, lokal: true });
  AdminSim.sahifa('sprav-tovary', (A, bd) => {
    const sp = tayyorla(A); ulash(A);
    const T = A.sp.tv = { tanl: sp.tanl };
    const dey = A.tugma('Действия', 'sp-dey'); dey.insertAdjacentHTML('beforeend', '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"/></svg>');
    const bdg = A.h('span', 'sp-bdg'); dey.appendChild(bdg);
    const rq = ib(A, I.savol, 'rq');
    const yang = ib(A, I.yang); const fl = A.filtrTugma(() => filtrOyna(A)); const sr = srch(A);
    // o'quvchi rejimi: «Создать» → «Товар | Новый» (asl oyna — «Скопировать» dagi bilan bir xil, etalon a5-tovar-kopiya; bo'sh shakl — TAXMIN)
    sarlavha(A, 'Товары', [rq, dey, A.tugma('Создать', '', () => TL() ? kartaOyna(A, bosh(), true) : A.xabar("Yangi tovar: simulyatsiyada yo'q", 'w')), yang, fl, sr]);
    let qs = qidir(A, sr, 'tovary', v => { qs = v; tb.qayta(q()); yangi(); });
    const q = () => kes(sp.tv.filter(t => (t.aktiv || sp.hammasi) && mosQ(t, qs)));
    const tb = jadval(A, { ust: tovarUst(A, sp), q: q(), kenglik: tovarUst(A, sp).reduce((s, u) => s + u.w, 0), ft: ftKatta(sp.jami), tanlangan: r => sp.tanl.has(r.id),
      ichki: (tr, r) => {
        tr.children[1].onclick = () => { if (sp.tanl.has(r.id)) sp.tanl.delete(r.id); else sp.tanl.add(r.id); yangi(); };
        tr.children[2].onclick = () => { r.neDona = !r.neDona; tr.children[2].firstChild.classList.toggle('on', r.neDona); saqla(A); };
        tr.querySelector('.sp-ak .pn').onclick = () => kartaOyna(A, r);
        // o'quvchi rejimi: qator tumbleri — tovarni faollashtirish / o'chirish (o'chirilgan tovar kirimda qidiruvda chiqmaydi). Tasdiq oynasi yo'q — TAXMIN
        if (TL()) tr.querySelector('.sp-ak .sp-sw').onclick = e => { e.stopPropagation(); r.aktiv = !r.aktiv; r.ozg = A.sana(A.D.bugun) + ' ' + new Date().toTimeString().slice(0, 5); r.kimO = A.D.foydalanuvchi || 'apteka';
          sinx(A, r); saqla(A); A.xabar('Успешно'); const x = tb.tw.scrollLeft; tb.qayta(q()); yangi(); tb.sur(x); };
      } });
    tb.style.cssText = 'left:6px;top:6px;right:6px;bottom:6px'; bd.appendChild(tb);
    function yangi() {
      const n = sp.tanl.size; dey.disabled = !n; bdg.textContent = n; bdg.style.display = n ? '' : 'none';
      [...tb.t.querySelectorAll('tbody tr')].filter(tr => tr.r).forEach(tr => { const on = sp.tanl.has(tr.r.id); tr.classList.toggle('sp-on', on); tr.children[1].firstChild.classList.toggle('on', on); });
      const all = tb.t.querySelector('.sp-all'); all.className = 'sp-cb sp-all' + (n ? ' mn' : '');
    }
    yangi();
    dey.onclick = () => deyMenyu(A, dey);
    Object.assign(T, { tb, dey, rq, fl, yang, sr, yangi,
      qator: s => tb.qator(r => r.nom.startsWith(s)), kat: (s, n) => tb.kat(T.qator(s), n), ust: n => tb.ust(n), th: n => tb.th(n), sur: x => tb.sur(x),
      cb: s => T.qator(s).children[1], neDona: s => T.qator(s).children[2], aktiv: s => T.qator(s).querySelector('.sp-ak .sp-sw'), pen: s => T.qator(s).querySelector('.sp-ak .pn'), lk: s => T.qator(s).querySelector('.sp-ak .lk'),
      tanla: (s, v = true) => { const r = sp.by(s); if (v) sp.tanl.add(r.id); else sp.tanl.delete(r.id); yangi(); },
      ft: () => tb.ft.children[1] });
  });
  // «Действия» menyusi (etalon a5-tovary-deystviya: 280 px, 2 band)
  function deyMenyu(A, dey) {
    A.app.querySelectorAll('.sp-dd').forEach(e => e.remove());
    const r = dey.getBoundingClientRect(), a = A.app.getBoundingClientRect(), k = a.width / A.app.offsetWidth;
    const m = A.h('div', 'sp-dd', '<div>Добавить мин. кол-во для продажи</div><div>Добавить в ассортиментные исключения</div>', `left:${(r.left - a.left) / k}px;top:${(r.bottom - a.top) / k + 4}px;width:280px`);
    A.app.appendChild(m);
    m.children[0].onclick = () => { m.remove(); minKolOyna(A); };
    m.children[1].onclick = () => { m.remove(); istisnoOyna(A); };
    setTimeout(() => A.app.addEventListener('click', function f(e) { if (!m.contains(e.target)) { m.remove(); A.app.removeEventListener('click', f, true); } }, true), 0);
    A.sp.tv.menyu = m; return m;
  }
  // «Добавить в ассортиментные исключения» → tasdiq oynasi (etalon dom/a5-tovary-assortiment, 09.12): sarlavhasiz, (!) belgisi, qalin savol,
  //   qizil «*Данное действие распространяется на все филиалы.», «Отменить» (yashil kontur) | «Подтвердить» (ko'k kontur), har biri 47 %
  function istisnoOyna(A) {
    const md = A.modal('', '', { w: 400 }); md.el.parentNode.style.background = 'rgba(33,33,33,.46)';
    md.el.querySelector('.mh').style.display = 'none'; md.el.style.padding = '48px 20px 26px';
    md.mb.style.cssText = 'text-align:center;padding:0;overflow:visible';
    md.mb.innerHTML = '<div style="width:44px;height:44px;margin:0 auto 34px;border:3px solid #4B5563;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:26px;color:#4B5563">!</div>'
      + '<div style="font-size:14.5px;font-weight:700;line-height:20px;color:#212121">Вы точно хотите добавить выбранные<br>товары в ассортиментные исключения?</div>'
      + '<div style="margin-top:6px;font-size:10.5px;color:#E31B23">*Данное действие распространяется на все филиалы.</div>';
    const f = A.h('div', '', '', 'display:flex;justify-content:space-between;padding:30px 12px 0');
    const no = A.tugma('Отменить'), ok = A.tugma('Подтвердить');
    [[no, '#43A047'], [ok, '#3873D3']].forEach(([b, c]) => { b.style.cssText = `width:47%;height:30px;justify-content:center;background:#fff;color:${c};border:1.5px solid ${c};font-weight:500`; f.appendChild(b); });
    no.onclick = ok.onclick = () => md.yop();
    md.mb.appendChild(f);
    A.sp.is = { el: md.el, no, ok, yop: md.yop };
    return A.sp.is;
  }
  // «Новый» — «Мин. кол-во» (etalon a5-tovary-minkol: 500 px; son maydoni o'ngga tekislangan; «Для сброса значений введите: NULL»; «Сохранить»)
  function minKolOyna(A) {
    const { h } = A; const sp = A.D.sprav;
    const t = h('div');
    const f1 = fld(A, 'Мин. кол-во', '', { r: 1, fk: 1 }); const f2 = fld(A, 'Для сброса значений введите: NULL', '', { ta: 1 }); f2.inp.style.height = '40px';
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); bt.appendChild(sq);
    t.append(f1, f2, bt);
    const m = modal(A, 'Новый', '', t, 500);
    sq.onclick = () => { const v = parseInt(f1.inp.textContent, 10); sp.tv.filter(r => sp.tanl.has(r.id)).forEach(r => { r.min = v || null; sinx(A, r); }); saqla(A); m.yop(); if (A.joriy === 'sprav-tovary') { const x = A.sp.tv.tb.tw.scrollLeft; A.yangila(); A.sp.tv.sur(x); } };
    A.sp.mk = { m, el: m.el, inp: f1.inp, f1, f2, sq, yoz: v => f1.val(v), yop: m.yop };
    return A.sp.mk;
  }
  // «Фильтр» (etalon a5-tovary-filtr / -past: 600 px; 8 tanlov maydoni, «Только активные» (belgilangan), «Редактируемые», «Сбросить» | «Применить»)
  function filtrOyna(A) {
    const { h } = A; const sp = A.D.sprav;
    const t = h('div');
    const F = {};
    ['АТХ код', 'Производитель', 'Страна', 'Форма выпуска', 'Тип', 'Наркотик', 'Сильнодействующий', 'Не продавать по штучно'].forEach(n => { F[n] = fld(A, n, '', { sel: 1 }); t.appendChild(F[n]); });
    const ta = chk(A, 'Только активные', !sp.hammasi), re = chk(A, 'Редактируемые', false);
    t.append(ta, re);
    const bt = h('div', 'sp-bt', '', 'gap:16px;padding-top:12px'); const sb = A.tugma('Сбросить', 'rd'), pr = A.tugma('Применить'); [sb, pr].forEach(b => { b.style.width = '258px'; b.style.background = b === sb ? '#FF5252' : '#3873D3'; bt.appendChild(b); });
    t.appendChild(bt);
    ta.onclick = () => ta.qoy(!ta.box.classList.contains('on'));
    const m = modal(A, 'Фильтр', '', t, 600);
    pr.onclick = () => { sp.hammasi = !ta.box.classList.contains('on'); saqla(A); m.yop(); A.yangila(); };
    sb.onclick = () => { sp.hammasi = false; saqla(A); m.yop(); A.yangila(); };
    A.sp.fl = { m, el: m.el, F, ta, re, sb, pr, yop: m.yop };
    return A.sp.fl;
  }
  // qalamcha → «Товар | Редактировать» (etalon a5-tovar-red, a5-tovar-red-moi: 1100 px, 2 ustun, «Скопировать» (to'q sariq), «Мои данные», «Сохранить»);
  // «Скопировать» → «Товар | Новый» (a5-tovar-kopiya): maydonlar ochiq, «Штрих-коды»: «Добавить» | «Сгенерировать», Oson ID va «Мои данные» yo'q
  function kartaOyna(A, r, nusxa) {
    const { h } = A; const yn = v => v ? 'Да' : 'Нет';
    const t = h('div', 'sp-kart');
    const ds = !nusxa;
    const L = h('div'), R = h('div');
    const F = {};
    const f = (box, k, lb, v, o = {}) => { F[k] = fld(A, lb, v, Object.assign({ ds }, o)); box.appendChild(F[k]); return F[k]; };
    f(L, 'nom', 'Наименование', r.nom, nusxa ? { fk: 1 } : {}); f(L, 'atx', 'АТХ код', r.atx, { sel: 1 }); f(L, 'ich', 'Производитель', r.ich ? r.ich + ' ООО' : '', nusxa ? { pl: 1 } : { sel: 1 });
    f(L, 'brend', 'Бренд', r.ich, { sel: 1 }); f(L, 'rek', 'Рекомендация', r.tip === 'Фарма' ? 'OAMTA01' : 'OAMTA07', nusxa ? { pl: 1 } : { sel: 1 }); f(L, 'forma', 'Форма выпуска', r.forma, nusxa ? { pl: 1 } : { sel: 1 });
    f(L, 'qadoq', 'Кол-во в упаковке', r.qadoq, { r: 1 }); if (!nusxa) f(L, 'oid', 'Oson ID', String(r.oid)); f(L, 'ikpu', 'ИКПУ (МХИК)', r.ikpu, nusxa ? { ik: I.kit } : {}); f(L, 'ed', 'Ед. изм. из tasnif', r.ed, { sel: 1 });
    // o'ng ustun
    const sh = h('div', 'sp-f'); sh.innerHTML = '<div class="sp-lb">Штрих-коды</div>' + (nusxa ? '<div class="sp-bk"><button class="btn">Добавить</button><button class="btn">Сгенерировать</button></div>' : `<div style="font-size:13px;color:#1F2937">${A.esc(r.shtrix || '-')}</div>`);
    R.appendChild(sh); F.shtrix = sh;
    const mk = f(R, 'min', 'Мин. кол-во для продажи', r.min || '', TL() ? { r: 1, ds: false } : { r: 1 });
    if (!nusxa) { mk.inp.style.marginRight = '48px'; mk.style.position = 'relative'; mk.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:4px;bottom:4px;width:36px;height:26px;display:grid;place-items:center">${PEN}</span>`); }
    f(R, 'refR', 'Розн. реф. цена', r.refR ? A.fmt(r.refR) : '', { r: 1 }); f(R, 'refO', 'Опт. реф. цена', r.refO ? A.fmt(r.refO) : '', { r: 1 }); f(R, 'refS', 'Дата реф. цен', r.refSana, { ik: I.kal });
    f(R, 'saql', 'Условия хранения', r.saql, { sel: 1 }); f(R, 'tip', 'Тип', r.tip, { sel: 1 }); f(R, 'sil', 'Сильнодействующий', yn(r.sil), { sel: 1 }); f(R, 'var', 'Варианты поиска', r.var, { ta: 1 });
    const C = {};
    [['mark', 'Маркируется'], ['ret', 'Рецептурный'], ['nar', 'Наркотик'], ['neDona', 'Не продавать по штучно']].concat(nusxa ? [] : [['aktiv', 'Активный']]).forEach(([k, n]) => { C[k] = chk(A, n, r[k], ds); R.appendChild(C[k]); });
    const g = h('div', 'sp-g2'); g.append(L, R); t.appendChild(g);
    let kop = null;
    if (!nusxa) { const b = h('div', 'sp-bt'); kop = A.tugma('Скопировать', 'sp-or'); b.appendChild(kop); t.appendChild(b); }
    // «Мои данные» (faqat umumiy tovar tahririda)
    const M = {};
    if (!nusxa) {
      const moi = h('div', 'sp-moi'); moi.innerHTML = '<h4>Мои данные</h4>';
      const g2 = h('div', 'sp-g2'), l2 = h('div'), r2 = h('div');
      M.ikpuB = chk(A, 'Использовать мой ИКПУ (МХИК)', false); l2.appendChild(M.ikpuB); M.ikpu = fld(A, 'ИКПУ (МХИК)', ''); M.ed = fld(A, 'Ед. изм. из tasnif', '', { sel: 1 }); M.mark = chk(A, 'Маркируется', false, true);
      l2.append(M.ikpu, M.ed, M.mark); M.ikpu.style.marginTop = '8px';
      M.nomB = chk(A, 'Использовать мой вариант названия товара', false); M.nom = fld(A, 'Наименование', r.nom, { ds: 1 }); M.shB = chk(A, 'Использовать мой вариант штрих-кода', false); M.sh = fld(A, 'Штрих-код', '', { ds: 1 });
      M.nom.style.marginTop = '8px'; r2.append(M.nomB, M.nom, M.shB, M.sh); r2.appendChild(h('div', 'sp-hn', 'Используйте запятую (,) для разделения значений.'));
      g2.append(l2, r2); moi.appendChild(g2); t.appendChild(moi); M.el = moi;
      [M.ikpuB, M.nomB, M.shB].forEach(c => { c.onclick = () => c.qoy(!c.box.classList.contains('on')); });
    }
    const b2 = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); b2.appendChild(sq); t.appendChild(b2);
    const zq = h('button', 'sp-zq', 'Запрос на добавление нового товара');
    const m = modal(A, 'Товар', nusxa ? 'Новый' : 'Редактировать', t, 1100, zq);
    m.el.style.maxHeight = '1010px'; m.el.classList.add('sp-katta');
    const mb = m.el.querySelector('.mb');
    sq.onclick = () => { m.yop(); };
    // o'quvchi rejimi: «Товар | Новый» → Сохранить yangi tovar yaratadi (Справочники + D.tovarlar, «Локальный», Oson ID 800 000 dan); «Редактировать» → «Мин. кол-во для продажи» saqlanadi.
    //   Majburiy maydonlar va xato matnlari — TAXMIN (asl validatsiya surati yo'q).
    if (TL()) sq.onclick = () => {
      const v = k => (F[k] && F[k].querySelector('.v') ? F[k].querySelector('.v').textContent : '').trim(); const sp = A.D.sprav;
      const vaqt = A.sana(A.D.bugun) + ' ' + new Date().toTimeString().slice(0, 5), kim = A.D.foydalanuvchi || 'apteka';
      if (!nusxa) { const mn = parseInt(v('min'), 10); r.min = mn > 0 ? mn : null; r.ozg = vaqt; r.kimO = kim; sinx(A, r); saqla(A); m.yop(); A.xabar('Успешно'); if (A.joriy === 'sprav-tovary') A.yangila(); return; }
      const nom = v('nom'); if (!nom) return A.xabar('Заполните поле «Наименование»', 'e');
      if (sp.tv.some(x => x.nom.toLowerCase() === nom.toLowerCase())) return A.xabar('Такой товар уже существует', 'e');
      const qadoq = parseInt(v('qadoq'), 10) || 1, ich = v('ich').replace(/ ООО$/, '') || r.ich || '';
      const C2 = k => !!(C[k] && C[k].box.classList.contains('on'));
      const oid = 800001 + sp.tv.filter(x => x.lokal).length;
      const D = A.D, tid = 't' + (Math.max(0, ...D.tovarlar.map(t => parseInt(t.id.slice(1), 10) || 0)) + 1);
      const shtrix = '478' + String(Date.now()).slice(-10);
      D.tovarlar.push({ id: tid, nom, ich, qadoq, xarid: 0, referent: 0, markirovka: C2('mark'), shtrix, ikpu: v('ikpu') || r.ikpu || '', faol: true, minSotuv: null, lokal: true, osonId: oid });
      sp.tv.push(Object.assign({}, r, { id: 's' + (sp.tv.length + 1) + 'n' + Date.now() % 1e5, tid, oid, nom, ich, qadoq, shtrix, mark: C2('mark'), ret: C2('ret'), nar: C2('nar'), neDona: C2('neDona'), refSana: '', refR: '', refO: '',
        var: v('var'), min: null, aktiv: true, lokal: true, yarat: vaqt, kimY: kim, ozg: vaqt, kimO: kim }));
      sp.tv.sort((a, b) => a.nom.localeCompare(b.nom, 'ru')); sp.jami = (sp.jami || 0) + 1;
      saqla(A); m.yop(); A.xabar('Успешно'); if (A.joriy === 'sprav-tovary') A.yangila();
    };
    if (TL()) [['mark'], ['ret'], ['nar'], ['neDona']].forEach(([k]) => { if (nusxa && C[k]) C[k].onclick = () => C[k].qoy(!C[k].box.classList.contains('on')); });
    zq.onclick = () => A.xabar("So'rov Telegram'dagi Oson Kassa yordam botiga yuboriladi (simulyatsiyada ochilmaydi)", 'w');
    if (kop) kop.onclick = () => { m.yop(); kartaOyna(A, r, true); };
    A.sp.kt = { m, el: m.el, mb, F, C, M, kop, sq, zq, nusxa: !!nusxa, sur: y => { mb.scrollTop = typeof y === 'number' ? y : Math.max(0, y.offsetTop - 70); }, yop: m.yop };
    return A.sp.kt;
  }

  // ======================= «Замена препаратов» / «Аналог препаратов» =======================
  // etalon a5-zamena, a5-zamena-bosh, a5-zamena-filtr, a5-analog: chapda tovarlar (№, Oson ID, Наименование, Производитель, АТХ, Кол-во Замены|Аналогов, holat), o'ngda tanlanmaganda «Пожалуйста, выберите товар!»;
  // tanlanganda yuqorida biriktirilganlar (Обновить · Импорт из Excel · Поиск (F4); ☐ Oson ID, Наименование, Производитель, АТХ, Источник, Дата изменения, Кем изменен), pastda qolgan tovarlar (☐ …) — belgi bosilsa yuqoriga o'tadi
  function almashSahifa(A, bd, tur) {
    const sp = tayyorla(A); ulash(A); const { h } = A;
    const BAZ = tur === 'analog' ? sp.analog : sp.zamena;
    const st = A.sp[tur] || (A.sp[tur] = {});
    sarlavha(A, tur === 'analog' ? 'Аналог препаратов' : 'Замена препаратов');
    const W2 = 912;
    const lp = h('div', 'sp-pnl', '', `left:6px;top:6px;bottom:6px;width:${W2}px`), rp = h('div', 'sp-pnl', '', `left:${W2 + 14}px;top:6px;bottom:6px;right:6px;background:transparent`);
    bd.append(lp, rp);
    const lh = h('div', 'sp-ph'); lh.style.paddingLeft = '220px';
    const yang = A.tugma('Обновить', 'lt'), fl = A.filtrTugma(() => A.xabar('Фильтр: «Все препараты»', 'w')), sr = srch(A);
    lh.append(yang, fl, sr); lp.appendChild(lh);
    const son = r => (BAZ[r.id] || []).length;
    let qs = qidir(A, sr, tur, v => { qs = v; tb.qayta(kes(sp.tv.filter(t => mosQ(t, qs)))); });
    const ust = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: 'Oson ID', k: r => oidF(r.oid), w: 70, nw: 1 }, { n: 'Наименование', th: 'Наименование <span class="sp-sr">↑<sup>1</sup></span>', k: r => A.esc(r.nom), w: 300 },
      { n: 'Производитель', k: r => A.esc(r.ich + ' (' + r.strana + ')'), w: 200, nw: 1 }, { n: 'АТХ', k: r => A.esc(r.atx), w: 150, nw: 1 },
      { n: tur === 'analog' ? 'Кол-во Аналогов' : 'Кол-во Замены', k: r => son(r), w: 110, o: 'n' }, { n: '', k: r => sw(r.aktiv), w: 60, o: 'c', st: 'r' }];
    const tb = jadval(A, { ust, q: kes(sp.tv.filter(t => mosQ(t, qs))), kenglik: ust.reduce((s, u) => s + u.w, 0), ft: ftKatta(sp.jami), tanlangan: r => r.id === st.tanl,
      ichki: (tr, r) => { tr.onclick = e => { if (e.target.closest('.sp-sw')) return; st.tanl = r.id; A.yangila(); }; } });
    tb.style.cssText = 'left:0;top:44px;right:0;bottom:0'; lp.appendChild(tb);
    const asos = st.tanl && sp.tv.find(t => t.id === st.tanl);
    const P = { tb, lh, yang, fl, sr };
    if (!asos) {
      rp.style.background = 'transparent';
      const e = h('div', 'sp-bos', '<div class="il"><i style="top:0"></i><i style="top:60px"></i><b>?</b></div><div>Пожалуйста, выберите товар!</div>'); e.style.height = '100%'; rp.appendChild(e); P.bos = e;
    } else {
      const bog = BAZ[asos.id] || (BAZ[asos.id] = []);
      const yuq = h('div', 'sp-pnl sp-yuq', '', 'left:0;top:0;right:0;height:44%'), pas = h('div', 'sp-pnl sp-pas', '', 'left:0;top:calc(44% + 8px);right:0;bottom:0');
      rp.append(yuq, pas);
      const yh = h('div', 'sp-ph'); const yb = A.tugma('Обновить', 'lt'), ix = A.tugma('Импорт из Excel', 'sp-or'), ys = srch(A, 'Поиск (F4)'); yh.append(yb, ix, ys); yuq.appendChild(yh);
      const yq = bog.map(b => Object.assign({}, sp.tv.find(t => t.id === b.id), { _b: b }));
      const ustY = [{ n: '', th: '<span class="sp-cb"></span>', k: () => cb(true), w: 34, o: 'c' }, { n: 'Oson ID', k: r => oidF(r.oid), w: 70, nw: 1 }, { n: 'Наименование', k: r => A.esc(r.nom), w: 300 },
        { n: 'Производитель', k: r => A.esc(r.ich + ' (' + r.strana + ')'), w: 200, nw: 1 }, { n: 'АТХ', k: r => A.esc((r.atx || '').split(' - ')[0]), w: 70, nw: 1 }, { n: 'Источник', k: r => r._b.man, w: 90, nw: 1 },
        { n: 'Дата изменения', k: r => r._b.sana, w: 132, nw: 1 }, { n: 'Кем изменен', k: r => r._b.kim, w: 90 }, { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => '', w: 43, st: 'r' }];
      const tY = jadval(A, { ust: ustY, q: yq, kenglik: ustY.reduce((s, u) => s + u.w, 0),
        ichki: (tr, r) => { tr.children[0].onclick = () => { const i = bog.findIndex(b => b.id === r.id); if (i >= 0) bog.splice(i, 1); saqla(A); A.yangila(); }; } });
      tY.style.cssText = 'left:0;top:44px;right:0;bottom:0'; yuq.appendChild(tY);
      // o'quvchi rejimi: yuqoridagi «Поиск (F4)» pastki ro'yxatni (biriktiriladigan tovarlarni) ham filtrlaydi — TAXMIN
      let qp = '';
      const pqL = () => kes(sp.tv.filter(t => t.id !== asos.id && !bog.some(b => b.id === t.id) && mosQ(t, qp)));
      const pq = pqL();
      const ustP = [{ n: '', th: '<span class="sp-cb"></span>', k: () => cb(false), w: 34, o: 'c' }, { n: 'Oson ID', k: r => oidF(r.oid), w: 70, nw: 1 }, { n: 'Наименование', k: r => A.esc(r.nom), w: 420 },
        { n: 'Производитель', k: r => A.esc(r.ich + ' (' + r.strana + ')'), w: 200, nw: 1 }, { n: 'АТХ', k: r => A.esc(r.atx), w: 150, nw: 1 }, { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => '', w: 43, st: 'r' }];
      const tP = jadval(A, { ust: ustP, q: pq, kenglik: ustP.reduce((s, u) => s + u.w, 0), ft: ftKatta(sp.jami - 1),
        ichki: (tr, r) => { tr.children[0].onclick = () => { bog.push({ id: r.id, man: 'Локальный', sana: A.sana(A.D.bugun) + ' ' + (TL() ? new Date().toTimeString().slice(0, 5) : '11:42'), kim: A.D.foydalanuvchi }); saqla(A); A.yangila(); }; } });
      qp = qidir(A, ys, tur + '-p', v => { qp = v; tP.qayta(pqL()); });
      if (qp) tP.qayta(pqL());
      tP.style.cssText = 'left:0;top:0;right:0;bottom:0'; pas.appendChild(tP);
      Object.assign(P, { yuq, pas, tY, tP, yb, ix, ys, yq: s => tY.qator(r => r.nom.startsWith(s)), pq: s => tP.qator(r => r.nom.startsWith(s)) });
    }
    Object.assign(st, P, { qator: s => tb.qator(r => r.nom.startsWith(s)), tanla: s => { st.tanl = s ? sp.by(s).id : null; }, bog: s => (BAZ[sp.by(s).id] || []).map(b => sp.tv.find(t => t.id === b.id).nom) });
  }
  AdminSim.sahifa('sprav-zamena', (A, bd) => almashSahifa(A, bd, 'zamena'));
  AdminSim.sahifa('sprav-analog', (A, bd) => almashSahifa(A, bd, 'analog'));

  // ======================= «Группировка» =======================
  // etalon a5-gruppa: chapda «1-й уровень» yorlig'i · Поиск (F2) · ⟳ · ⚙ («Настройки») · voronka; ustunlar №, Наименование ↑1, Дата изменения, Кем изменен, holat;
  // o'ngda «Товары в группе» · Поиск (F4) · «Добавить» · ⟳; ustunlar №, Наименование, Производитель, Дата изменения, Кем изменен, ⚙
  AdminSim.sahifa('sprav-gruppa', (A, bd) => {
    const sp = tayyorla(A); ulash(A); const { h } = A;
    const G = A.sp.gr = A.sp.gr || {};
    sarlavha(A, 'Группировка');
    const W2 = 900;
    const lp = h('div', 'sp-pnl', '', `left:6px;top:6px;bottom:6px;width:${W2}px`), rp = h('div', 'sp-pnl', '', `left:${W2 + 14}px;top:6px;bottom:6px;right:6px`);
    bd.append(lp, rp);
    const lh = h('div', 'sp-ph'); const tabs = h('div', 'sp-tabs', '<span class="on">1-й уровень</span>'); const sr = srch(A); sr.style.flex = '1';
    const yang = ib(A, I.yang), sz = ib(A, I.cog, '', () => nastrOyna(A)), fl = ib(A, I.filtr);
    lh.append(tabs, sr, yang, sz, fl); lp.appendChild(lh);
    if (G.tanl == null) G.tanl = 0;
    const ust = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: 'Наименование', th: 'Наименование <span class="sp-sr">↑<sup>1</sup></span>', k: r => A.esc(r[0]), w: 420 }, { n: 'Дата изменения', k: () => '29.10.2025 21:15', w: 132, nw: 1 },
      { n: 'Кем изменен', k: () => 'osonapteka', w: 100 }, { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => sw(sp.gStatus), w: 60, o: 'c', st: 'r' }];
    const tb = jadval(A, { ust, q: sp.guruh, tanlangan: r => sp.guruh.indexOf(r) === G.tanl, ichki: (tr, r, i) => { tr.onclick = () => { G.tanl = i; A.yangila(); }; } });
    tb.style.cssText = 'left:0;top:44px;right:0;bottom:0'; lp.appendChild(tb);
    const rh = h('div', 'sp-ph'); const ti = h('div', 'ti', 'Товары в <br>группе'); ti.style.width = '96px'; const sr2 = srch(A, 'Поиск (F4)'); sr2.style.flex = '1';
    const dob = A.tugma('Добавить', '', () => dobavitOyna(A)), y2 = ib(A, I.yang);
    rh.append(ti, sr2, dob, y2); rp.appendChild(rh);
    const g = sp.guruh[G.tanl] || sp.guruh[0];
    const q = g[1].map(n => { const t = sp.tv.find(x => x.nom === n); const m = n.match(/\((.+)\)$/); const ich = t ? t.ich : m[1]; return { nom: t ? t.nom : n.replace(/ \(.+\)$/, ''), ich: ich + ' (' + (MAM[ich] || 'Узбекистан') + ')' }; });
    const ust2 = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: 'Наименование', k: r => A.esc(r.nom), w: 320 }, { n: 'Производитель', k: r => A.esc(r.ich), w: 260, nw: 1 }, { n: 'Дата изменения', k: () => '29.10.2025 21:15', w: 132, nw: 1 },
      { n: 'Кем изменен', k: () => 'osonapteka', w: 100 }, { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => '', w: 43, st: 'r' }];
    const tb2 = jadval(A, { ust: ust2, q }); tb2.style.cssText = 'left:0;top:44px;right:0;bottom:0'; rp.appendChild(tb2);
    Object.assign(G, { tb, tb2, tabs, sr, yang, sz, fl, dob, y2, ti, qator: s => tb.qator(r => r[0].startsWith(s)), tanla: s => { G.tanl = sp.guruh.findIndex(r => r[0].startsWith(s)); } });
  });
  // ⚙ → «Настройки» (etalon a5-gruppa-nastr, a5-gruppa-nastr-royxat: 550 px; «Статус группы» — tanlov: (bo'sh) · «Включить все группы» · «Отключить все группы»; «Сохранить»)
  function nastrOyna(A) {
    const { h } = A; const sp = A.D.sprav;
    const t = h('div'); const f1 = fld(A, 'Статус группы', '', { sel: 1 }); f1.style.marginTop = '10px';
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); bt.appendChild(sq); t.append(f1, bt);
    const m = modal(A, 'Настройки', '', t, 550);
    let dd = null, tan = '';
    const och = v => { if (dd) { dd.remove(); dd = null; } if (v === false) return; f1.inp.classList.add('fk');
      const a = A.app.getBoundingClientRect(), k = a.width / A.app.offsetWidth, r = f1.inp.getBoundingClientRect();
      dd = h('div', 'sp-dd', '<div></div><div>Включить все группы</div><div>Отключить все группы</div>', `left:${(r.left - a.left) / k}px;width:${r.width / k}px;top:${(r.bottom - a.top) / k + 2}px;z-index:30`); A.app.appendChild(dd);
      [...dd.children].forEach(d => { d.onclick = e => { e.stopPropagation(); tanla(d.textContent); }; }); N.dd = dd; };
    const tanla = v => { tan = v; f1.val(v); och(false); };
    f1.inp.onclick = () => och(!dd);
    sq.onclick = () => { if (tan) sp.gStatus = /Включить/.test(tan); m.yop(); A.yangila(); };
    const y0 = m.yop; m.yop = () => { och(false); y0(); }; m.el.querySelector('.mh .x').onclick = m.yop;
    const N = A.sp.ns = { m, el: m.el, f1, sq, och, tanla, band: n => dd && [...dd.children].find(d => d.textContent === n), yop: m.yop };
    return N;
  }
  // «Добавить» → «Товары в группе | Новый» (etalon a5-gruppa-dobavit: 1100 px; «Локальные товар(ы)», Поиск (F2), jadval №, ☐, Наименование, Производитель, Группа; «Сохранить»)
  function dobavitOyna(A) {
    const { h } = A;
    const t = h('div'); t.appendChild(h('div', 'sp-lb', 'Локальные товар(ы)', 'font-weight:700;color:#1F2937;margin:6px 0 8px'));
    const s = fld(A, '', ''); s.querySelector('.sp-lb').remove(); s.inp.classList.add('fk'); s.inp.innerHTML = `<span style="color:#9AA3AF">Поиск (F2)</span><b class="ik">${S(I.lupa)}</b>`; t.appendChild(s);
    const ust = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: '', th: '<span class="sp-cb"></span>', k: () => cb(false), w: 40, o: 'c' }, { n: 'Наименование', k: r => r, w: 514 }, { n: 'Производитель', k: () => '', w: 200 }, { n: 'Группа', k: () => '' }];
    const tb = jadval(A, { ust, q: [] }); tb.style.cssText = 'position:relative;height:200px;border:1px solid #E3E7EC'; t.appendChild(tb);
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); sq.disabled = true; sq.style.opacity = '.5'; bt.appendChild(sq); t.appendChild(bt);
    const m = modal(A, 'Товары в группе', 'Новый', t, 1100);
    A.sp.gd = { m, el: m.el, sq, yop: m.yop };
    return A.sp.gd;
  }

  // ======================= «Производители», «Формы выпуска», «Страна» =======================
  // etalon a5-proizv (Создать · Обновить · Фильтр · Поиск (F2); №, Наименование, Варианты поиска, Страна, Дата создания, Кем создан, Дата изменения, Кем изменен, holat),
  // a5-formy (Создать · Обновить · Фильтр; №, Наименование, Короткое наименование, Дата создания, Кем создан, Дата изменения ↑, Кем изменен, holat),
  // a5-strana (Создать · Обновить · Фильтр; №, Наименование, Тип, Дата создания, Кем создан, Дата изменения ↑, Кем изменен, holat)
  // o'quvchi rejimi: «Создать» → «<Nom> | Новый» (test Admin 1.1.8, 16.12 — etalon-1.1.8/qoshimcha-2026-12-16.md):
  // Производитель: Наименование · Варианты поиска · Страна (tanlov) · Сохранить; Форма выпуска: Наименование · Короткое наименование · Сохранить;
  // Страна: Наименование · Тип (Импортный / Местный) · Сохранить. Yangi yozuvlar A.D.sprav.yangi da saqlanadi va ro'yxatning boshida turadi
  const YN = A => { const s = A.D.sprav = A.D.sprav || {}; return s.yangi = s.yangi || { pr: [], fo: [], st: [] }; };
  function tanlovFld(A, lb, opts, v0) {
    const f = fld(A, lb, v0 || '', { sel: 1 }); let dd = null;
    const yop = () => { if (dd) { dd.remove(); dd = null; } f.inp.classList.remove('fk'); };
    f.inp.onclick = e => { e.stopPropagation(); if (dd) return yop(); f.inp.classList.add('fk'); const a = A.app.getBoundingClientRect(), k = a.width / A.app.offsetWidth, r = f.inp.getBoundingClientRect();
      dd = A.h('div', 'sp-dd sp-dd2', opts.map(x => `<div>${A.esc(x)}</div>`).join(''), `left:${(r.left - a.left) / k}px;min-width:${r.width / k}px;top:${(r.bottom - a.top) / k + 2}px;z-index:30;max-height:320px;overflow:auto`);
      A.app.appendChild(dd); [...dd.children].forEach(d => { d.onclick = ev => { ev.stopPropagation(); f.val(d.textContent); yop(); }; }); };
    f.yop = yop; return f;
  }
  function yangiYozuv(A, tur) {
    const { h } = A; const t = h('div'); const yn = YN(A); let F;
    const NOM = { pr: 'Производитель', fo: 'Форма выпуска', st: 'Страна' }[tur];
    if (tur === 'pr') F = [fld(A, 'Наименование', '', { fk: 1 }), fld(A, 'Варианты поиска', '', { ta: 1 }), tanlovFld(A, 'Страна', STRANA.concat(yn.st).map(x => x[0]))];
    else if (tur === 'fo') F = [fld(A, 'Наименование', '', { fk: 1 }), fld(A, 'Короткое наименование', '')];
    else F = [fld(A, 'Наименование', '', { fk: 1 }), tanlovFld(A, 'Тип', ['Импортный', 'Местный'])];
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); bt.appendChild(sq); t.append(...F, bt);
    const m = modal(A, NOM, 'Новый', t, 600); const v = f => f.querySelector('.v').textContent.trim();
    m.el.addEventListener('click', () => F.forEach(f => f.yop && f.yop()));
    sq.onclick = () => { const q = F.map(v); if (!q[0]) return A.xabar('Заполните поле «Наименование»', 'w'); if (tur === 'st' && !q[1]) return A.xabar('Заполните поле «Тип»', 'w');
      const bor = (tur === 'pr' ? PROIZV : tur === 'fo' ? FORMY : STRANA).concat(yn[tur]).some(x => x[0].toLowerCase() === q[0].toLowerCase()); if (bor) return A.xabar('Такая запись уже существует', 'w');
      yn[tur].unshift(q); saqla(A); m.yop(); A.xabar('Успешно'); A.yangila(); };
    A.sp.yz = { m, F, sq }; return A.sp.yz;
  }
  function oddiy(A, bd, nom, ust, q, qid, tur) {
    tayyorla(A); ulash(A);
    const yang = A.tugma('Обновить', 'lt'), fl = A.filtrTugma(), sz = A.tugma('Создать', '', () => TL() && tur ? yangiYozuv(A, tur) : A.xabar("Yangi yozuv: simulyatsiyada yo'q", 'w'));
    const tug = [sz, yang, fl]; if (qid) tug.push(srch(A));
    sarlavha(A, nom, tug);
    ust.push({ n: '', k: () => sw(true), w: 94, o: 'c', st: 'r' });
    const tb = jadval(A, { ust: [{ n: '№', k: (r, i) => i + 1, w: 34 }].concat(ust), q }); tb.style.cssText = 'left:6px;top:6px;right:6px;bottom:6px'; bd.appendChild(tb);
    return { tb, sz, yang, fl, qator: s => tb.qator(r => r[0].startsWith(s)), kat: (s, n) => tb.kat(tb.qator(r => r[0].startsWith(s)), n), ust: n => tb.ust(n) };
  }
  const DK = (y, i) => `${String(10 + (i % 18)).padStart(2, '0')}.${String(1 + (i % 12)).padStart(2, '0')}.${y} 1${i % 8}:${String(10 + i * 7 % 50)}`;
  AdminSim.sahifa('sprav-proizv', (A, bd) => {
    ulash(A); A.sp.pr = oddiy(A, bd, 'Производители', [{ n: 'Наименование', k: r => A.esc(r[0]), w: 230 }, { n: 'Варианты поиска', k: r => A.esc(r[1]), w: 760 }, { n: 'Страна', k: r => r[2], w: 120 },
      { n: 'Дата создания', k: (r, i) => DK(2025, i), w: 132, nw: 1 }, { n: 'Кем создан', k: () => '', w: 70 }, { n: 'Дата изменения', k: (r, i) => DK(2025, i), w: 132, nw: 1 }, { n: 'Кем изменен', k: () => '', w: 80 }], YN(A).pr.concat(PROIZV), true, 'pr');
  });
  AdminSim.sahifa('sprav-formy', (A, bd) => {
    ulash(A); A.sp.fo = oddiy(A, bd, 'Формы выпуска', [{ n: 'Наименование', k: r => A.esc(r[0]), w: 260 }, { n: 'Короткое наименование', k: r => A.esc(r[1]), w: 400 },
      { n: 'Дата создания', k: () => '11.04.2023 17:25', w: 132, nw: 1 }, { n: 'Кем создан', k: () => '', w: 70 }, { n: 'Дата изменения', th: 'Дата изменения <span class="sp-sr">↑</span>', k: () => '11.04.2023 17:25', w: 132, nw: 1 }, { n: 'Кем изменен', k: () => '', w: 80 }], YN(A).fo.concat(FORMY), false, 'fo');
  });
  AdminSim.sahifa('sprav-strana', (A, bd) => {
    ulash(A); A.sp.st = oddiy(A, bd, 'Страна', [{ n: 'Наименование', k: r => A.esc(r[0]), w: 360 }, { n: 'Тип', k: r => r[1], w: 160 },
      { n: 'Дата создания', k: () => '11.04.2023 17:25', w: 132, nw: 1 }, { n: 'Кем создан', k: () => '', w: 120 }, { n: 'Дата изменения', th: 'Дата изменения <span class="sp-sr">↑</span>', k: () => '11.04.2023 17:25', w: 132, nw: 1 }, { n: 'Кем изменен', k: () => '', w: 120 }], YN(A).st.concat(STRANA), false, 'st');
  });

  // ======================= «Мои товары, привязанные к товарам в системе» =======================
  // etalon a5-moi-tovary, a5-moi-tovary-variant, a5-moi-tovary-belgilangan, a5-variant-red: sarlavhada «Экспорт EXCEL»; chapda «Все» | «Только связанные элементы», Поиск (F2), ⟳;
  // ustunlar №, Наименование ↑1, Производитель, Варианты; o'ngda «Вариант» · (belgilansa qizil 🗑 + son) · Поиск (F4) · «Добавить» · ⟳; ustunlar №, ☐, Наименование, Производитель, qalamcha
  AdminSim.sahifa('sprav-moi', (A, bd) => {
    const sp = tayyorla(A); ulash(A); const { h } = A;
    const M = A.sp.mo = A.sp.mo || { tab: 0, tanl: null, belg: new Set() };
    const ex = A.tugma('Экспорт EXCEL', 'sp-ex');
    sarlavha(A, 'Мои товары, привязанные к товарам в системе', [ex]);
    const W2 = 900;
    const lp = h('div', 'sp-pnl', '', `left:6px;top:6px;bottom:6px;width:${W2}px`), rp = h('div', 'sp-pnl', '', `left:${W2 + 14}px;top:6px;bottom:6px;right:6px`);
    bd.append(lp, rp);
    const lh = h('div', 'sp-ph'); const tabs = h('div', 'sp-tabs', `<span class="${M.tab ? '' : 'on'}">Все</span><span class="${M.tab ? 'on' : ''}">Только связанные элементы</span>`);
    [...tabs.children].forEach((s, i) => { s.onclick = () => { M.tab = i; A.yangila(); }; });
    const sr = srch(A); sr.style.flex = '1'; const yang = ib(A, I.yang); lh.append(tabs, sr, yang); lp.appendChild(lh);
    let qs = qidir(A, sr, 'moi', v => { qs = v; tb.qayta(kes(sp.tv.filter(t => (!M.tab || (sp.bog[t.id] || []).length) && mosQ(t, qs)))); });
    const q = kes(sp.tv.filter(t => (!M.tab || (sp.bog[t.id] || []).length) && mosQ(t, qs)));
    if (M.tanl == null) M.tanl = sp.by('Ибупрофен').id;
    const ust = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: 'Наименование', th: 'Наименование <span class="sp-sr">↑<sup>1</sup></span>', k: r => A.esc(r.nom), w: 420 },
      { n: 'Производитель', k: r => A.esc(r.ich + ' (' + r.strana + ')'), w: 260, nw: 1 }, { n: 'Варианты', k: r => (sp.bog[r.id] || []).length, w: 90, o: 'n' }, { n: '', k: () => '', w: 43, st: 'r' }];
    const tb = jadval(A, { ust, q, ft: M.tab ? null : ftKatta(sp.jami), tanlangan: r => r.id === M.tanl, ichki: (tr, r) => { tr.onclick = () => { M.tanl = r.id; M.belg.clear(); A.yangila(); }; } });
    tb.style.cssText = 'left:0;top:44px;right:0;bottom:0'; lp.appendChild(tb);
    const rh = h('div', 'sp-ph'); const ti = h('div', 'ti', 'Вариант'); ti.style.width = '64px';
    const tr = ib(A, I.trash, 'rd'); const bdg = h('span', 'sp-bdg', String(M.belg.size)); tr.appendChild(bdg); tr.style.visibility = M.belg.size ? '' : 'hidden';
    const sr2 = srch(A, 'Поиск (F4)'); sr2.style.flex = '1'; const dob = A.tugma('Добавить', '', () => A.xabar("Variant qo'shish: simulyatsiyada yo'q", 'w')), y2 = ib(A, I.yang);
    rh.append(ti, tr, sr2, dob, y2); rp.appendChild(rh);
    const v = (sp.bog[M.tanl] || []).map((x, i) => ({ i, nom: x[0], ich: x[1] }));
    const ust2 = [{ n: '№', k: (r, i) => i + 1, w: 30 }, { n: '', th: `<span class="sp-cb${M.belg.size ? ' mn' : ''}"></span>`, k: r => cb(M.belg.has(r.i)), w: 34, o: 'c' }, { n: 'Наименование', k: r => A.esc(r.nom), w: 380 },
      { n: 'Производитель', k: r => A.esc(r.ich), w: 220, nw: 1 }, { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => `<span class="sp-ak"><span class="pn">${PEN}</span></span>`, w: 43, st: 'r', o: 'c' }];
    const tb2 = jadval(A, { ust: ust2, q: v, tanlangan: r => M.belg.has(r.i),
      ichki: (trr, r) => { trr.children[1].onclick = () => { if (M.belg.has(r.i)) M.belg.delete(r.i); else M.belg.add(r.i); A.yangila(); }; trr.querySelector('.pn').onclick = () => variantOyna(A, sp.tv.find(t => t.id === M.tanl), r); } });
    tb2.style.cssText = 'left:0;top:44px;right:0;bottom:0'; rp.appendChild(tb2);
    // o'quvchi rejimi: 🗑 — belgilangan variantlar bog'lanishdan olib tashlanadi (keyingi Excel importida bu nom shu tovarga tushmaydi). Tasdiq oynasi yo'q — TAXMIN
    if (TL()) tr.onclick = () => { if (!M.belg.size) return; sp.bog[M.tanl] = (sp.bog[M.tanl] || []).filter((x, i) => !M.belg.has(i)); M.belg.clear(); saqla(A); A.xabar('Успешно'); A.yangila(); };
    Object.assign(M, { tb, tb2, tabs, sr, yang, ti, trash: tr, sr2, dob, y2, ex, qator: s => tb.qator(r => r.nom.startsWith(s)), vq: i => tb2.t.querySelectorAll('tbody tr')[i],
      tanla: s => { M.tanl = sp.by(s).id; M.belg.clear(); }, belgi: (i, on = true) => { if (on) M.belg.add(i); else M.belg.delete(i); } });
  });
  // qalamcha → «Вариант | Редактировать» (etalon a5-variant-red: 600 px; «Товар», «Название товара», «Название производителя»; «Сохранить»)
  function variantOyna(A, tov, v) {
    const { h } = A;
    const t = h('div'); const f0 = fld(A, 'Товар', `${tov.nom} (${tov.ich} (${tov.strana}), ${tov.ich} ООО (${tov.strana}))`); const f1 = fld(A, 'Название товара', v.nom, { fk: 1 }); const f2 = fld(A, 'Название производителя', v.ich);
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); bt.appendChild(sq); t.append(f0, f1, f2, bt);
    const m = modal(A, 'Вариант', 'Редактировать', t, 600);
    sq.onclick = () => { const b = A.D.sprav.bog[tov.id][v.i]; b[0] = f1.querySelector('.v').textContent; b[1] = f2.querySelector('.v').textContent; saqla(A); m.yop(); A.yangila(); };
    A.sp.vr = { m, el: m.el, f0, f1, f2, sq, yop: m.yop };
    return A.sp.vr;
  }

  // ======================= «Oson ID шаблоны», «Мои варианты наименований товаров», «Место хранения» =======================
  // Asl sahifalar (test Admin 1.1.7, 08.12) o'lchovi: etalon/a5-2048-spravochniki.json; ko'rinishi faqat ?m5 rejimida (admin-m5-asl.js) to'g'ri joylashadi.
  const nf = (A, k) => ib(A, I.trash, 'rd nf' + (k ? ' ' + k : ''));   // belgilanmaganda o'chirish tugmasi asl dasturda deyarli ko'rinmaydi
  const VQ = (k, s) => ({ n: 'Дата ' + k, k: r => r.v || s, nw: 1 });
  const yozuv = (o, kim) => [VQ('создания', '21.08.2026 19:22'), { n: 'Кем создан', k: () => kim || 'apteka' }, VQ('изменения', '02.09.2026 16:34'), { n: 'Кем изменен', k: () => kim || 'apteka' }].map((u, i) => Object.assign(u, { w: o[i] }));
  const QALAM = `<span class="pn">${PEN}</span>`, SAVAT = '<span class="pn dl"><svg viewBox="0 0 24 24"><path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/></svg></span>';
  const imp = A => A.tugma('Импорт', 'sp-or');
  const jami = (tb, n) => { const k = tb.t.querySelectorAll('thead th').length; tb.t.tBodies[0].insertAdjacentHTML('beforeend', `<tr class="jm"><td>${n}</td>${'<td></td>'.repeat(k - 1)}</tr>`); };

  // «Oson ID шаблоны»: chapda shablonlar, o'ngda tanlangan shablon tovarlari (hisobot filtrida tanlanadi — D.md 0.3)
  AdminSim.sahifa('sprav-oid', (A, bd) => {
    const sp = tayyorla(A); ulash(A); const { h } = A; const O = A.sp.oi = A.sp.oi || { tanl: 0 };
    const SH = [['Витамины', 'Ежемесячный отчет', ['Витамин', 'Магне', 'Аскорб']], ['Обезболивающие', '', ['Ибупрофен', 'Парацетамол', 'Цитрамон', 'Зумм-25', 'Декстанол']], ['Противоаллергические', '', ['Лоратадин', 'Цетиризин', 'Супрастин']]]
      .map(([nom, izoh, b]) => ({ nom, izoh, q: b.map(x => sp.by(x)).filter(Boolean) }));
    sarlavha(A, 'Oson ID шаблоны');
    const lp = h('div', 'sp-pnl', '', 'left:6px;top:6px;bottom:6px;width:900px'), rp = h('div', 'sp-pnl', '', 'left:914px;top:6px;bottom:6px;right:6px'); bd.append(lp, rp);
    const lh = h('div', 'sp-ph'), sr = srch(A), dob = A.tugma('Добавить'), yang = ib(A, I.yang); lh.append(sr, dob, yang);
    const tb = jadval(A, { q: SH, tanlangan: r => SH.indexOf(r) === O.tanl, ichki: (tr, r, i) => { tr.onclick = () => { O.tanl = i; A.yangila(); }; }, ust: [{ n: '№', k: (r, i) => i + 1, w: 24 },
      { n: 'Название шаблона', th: 'Название шаблона <span class="sp-sr">↑<sup>1</sup></span>', k: r => A.esc(r.nom), w: 204 }, { n: 'Примечание', k: r => A.esc(r.izoh), w: 204 }, { n: 'Кол-во', k: r => r.q.length, w: 44, o: 'n' }]
      .concat(yozuv([106, 75, 106, 83]), [{ n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => `<div class="sp-ak">${QALAM}${SAVAT}</div>`, w: 58, o: 'c' }]) });
    tb.style.cssText = 'left:0;top:44px;right:0;bottom:0'; lp.append(lh, tb);
    const rh = h('div', 'sp-ph'), tr = nf(A, 'k32'), im = imp(A), dob2 = A.tugma('Добавить'), sr2 = srch(A, 'Поиск (F4)'), y2 = ib(A, I.yang); rh.append(tr, im, dob2, sr2, y2);
    const ust2 = [{ n: '№', k: (r, i) => i + 1, w: 24 }, { n: '', th: cb(false), k: () => cb(false), w: 26, o: 'c' }, { n: 'Oson ID', k: r => oidF(r.oid), w: 56, nw: 1 }, { n: 'Наименование', k: r => A.esc(r.nom), w: 673 },
      { n: 'Производитель', k: r => A.esc(r.ich + ' (' + r.strana + ')'), w: 305, nw: 1 }].concat(yozuv([106, 75, 106, 83]));
    const tb2 = jadval(A, { q: SH[O.tanl].q, ust: ust2, kenglik: ust2.reduce((s, u) => s + u.w, 0) }); tb2.style.cssText = 'left:0;top:44px;right:0;bottom:0'; rp.append(rh, tb2);
    Object.assign(O, { tb, tb2, sr, dob, yang, trash: tr, im, dob2, sr2, y2, qator: s => tb.qator(r => r.nom.startsWith(s)), tanla: s => { O.tanl = SH.findIndex(r => r.nom.startsWith(s)); } });
  });
  // «Мои варианты наименований товаров»: test bazada bo'sh («Отсутствуют данные», «Экспорт EXCEL» o'chiq).
  // 12.12 (update «Mening variantlarim», 5.8 t24a–t24c): A.D.sprav.mv = [{ id, nom }] bo'lsa — qatorlar (Oson ID, o'z nomi, «Производитель»), ⚙ va qalamcha, «Экспорт EXCEL» yoqiq;
  //   «Создать» → «Мой вариант наименования товара | Новый» (myYaratOyna). Etalon: mening-variantlarim/manba/sahifalar/sahifa-2.mhtml (Admin 1.1.7-33), PM videosi kadrlari work/f016–f018.
  const prz = t => `${t.ich} (${t.strana}), ${t.ich} ООО (${t.strana})`;
  AdminSim.sahifa('sprav-myname', (A, bd) => {
    const sp = tayyorla(A); ulash(A); const MV = (sp.mv || []).map(x => ({ t: sp.tv.find(t => t.id === x.id), nom: x.nom })).filter(r => r.t);
    const sz = A.tugma('Создать'), yang = ib(A, I.yang), sr = srch(A), ex = A.tugma('Экспорт EXCEL', 'sp-ex'), im = imp(A); ex.disabled = !MV.length;
    sz.onclick = () => A.sp.myYarat();
    sarlavha(A, 'Мои варианты наименований товаров', [sz, yang, sr, ex, im]);
    const tb = jadval(A, { q: MV, ust: [{ n: '№', k: (r, i) => i + 1, w: 24 }, { n: '', th: cb(false), k: () => cb(false), w: 26, o: 'c' }, { n: 'Oson ID', k: r => oidF(r.t.oid), w: 64, o: 'n', nw: 1 },
      { n: 'Наименование', th: 'Наименование <span class="sp-sr">↑<sup>1</sup></span>', k: r => A.esc(r.nom), w: 850 }, { n: 'Производитель', k: r => A.esc(prz(r.t)), w: 850 },
      MV.length ? { n: '', th: `<span class="sp-cog">${S(I.cog)}</span>`, k: () => `<div class="sp-ak">${QALAM}</div>`, w: 44, o: 'c', st: 'r' } : { n: '', k: () => '', w: 8 }] });
    tb.style.cssText = 'left:6px;top:6px;right:6px;bottom:6px'; bd.appendChild(tb);
    A.sp.nm = { tb, sz, yang, sr, ex, im, ust: n => tb.ust(n), qator: s => tb.qator(r => r.nom.startsWith(s) || r.t.nom.startsWith(s)) };
  });
  // «Мой вариант наименования товара | Новый»: «Наименование» (qidiruvli tanlash, ro'yxat maydon ostida), «Мой вариант названия товара», «Сохранить» (ko'k, markazda)
  function myYaratOyna(A) {
    const { h } = A; const sp = A.D.sprav;
    const t = h('div'); const f1 = fld(A, 'Наименование', '', { sel: 1 }); f1.style.marginTop = '10px'; const f2 = fld(A, 'Мой вариант названия товара', '');
    const bt = h('div', 'sp-bt'); const sq = A.tugma('Сохранить'); bt.appendChild(sq); t.append(f1, f2, bt);
    const m = modal(A, 'Мой вариант наименования товара', 'Новый', t, 700);
    let dd = null, tov = null;
    const och = q => { if (dd) { dd.remove(); dd = null; } if (q === false) { f1.inp.classList.remove('fk'); return; } f1.inp.classList.add('fk'); f2.inp.classList.remove('fk'); f1.val(q || '');
      const a = A.app.getBoundingClientRect(), k = a.width / A.app.offsetWidth, r = f1.inp.getBoundingClientRect(); const s = (q || '').toLowerCase();
      const L = TL() ? sp.tv.filter(x => x.nom.toLowerCase().includes(s)) : sp.tv.filter(x => x.nom.toLowerCase().includes(s)).slice(0, 7);
      dd = h('div', 'sp-dd sp-dd2', L.map(x => `<div>${A.esc(x.nom + ' (' + prz(x) + ')')}</div>`).join(''), `left:${(r.left - a.left) / k}px;min-width:${r.width / k}px;top:${(r.bottom - a.top) / k + 2}px` + (TL() ? ';max-height:320px;overflow:auto' : '')); A.app.appendChild(dd);
      [...dd.children].forEach((d, i) => { d.t = L[i]; d.onclick = e => { e.stopPropagation(); tanla(L[i]); }; }); };
    const tanla = x => { tov = x; och(false); f1.val(x.nom + ' (' + prz(x) + ')'); };
    const yoz = v => { f1.inp.classList.remove('fk'); f2.inp.classList.add('fk'); f2.val(v); };
    f1.inp.onclick = () => och(dd ? false : '');
    sq.onclick = () => { if (!tov) return; const nm = f2.querySelector('.v').textContent.trim(); if (TL() && !nm) return A.xabar('Заполните поле «Мой вариант названия товара»', 'e');
      (sp.mv = sp.mv || []).push({ id: tov.id, nom: nm }); saqla(A); M.yop(); A.yangila(); };
    const y0 = m.yop; m.yop = () => { och(false); y0(); }; m.el.querySelector('.mh .x').onclick = m.yop;
    const M = A.sp.my = { m, el: m.el, f1, f2, sq, och, tanla, yoz, band: s => dd && [...dd.children].find(d => d.textContent.startsWith(s)), dd: () => dd, yop: m.yop };
    return M;
  }
  // «Место хранения»: uch yorliq — joy guruhlari, joylar ro'yxati, joyga biriktirilgan tovarlar
  AdminSim.sahifa('sprav-joy', (A, bd) => {
    const sp = tayyorla(A); ulash(A); const { h } = A; const J = A.sp.jo = A.sp.jo || { tab: 0 };
    sarlavha(A, 'Место хранения');
    const w = h('div', 'sp-jy j' + J.tab), tabs = h('div', 'sp-tabs', ['Группа мест хранения', 'Список мест хранения', 'Привязка мест хранения'].map((n, i) => `<span class="${i === J.tab ? 'on' : ''}">${n}</span>`).join('')), pt = h('div', 'sp-pt');
    [...tabs.children].forEach((s, i) => { s.onclick = () => { J.tab = i; A.yangila(); }; });
    const dob = A.tugma('Добавить'), yang = ib(A, I.yang), fl = A.filtrTugma(), sr = srch(A), B = { dob, yang, fl, sr };
    const N = { n: '№', k: (r, i) => i + 1, w: 20 }, CB = { n: '', th: cb(false), k: () => cb(false), w: 32, o: 'c' }, AK = { n: '', k: () => `<div class="sp-ak">${sw(true)}${QALAM}</div>`, w: 66, o: 'c' };
    const GR = [[3, 'Холодильник', 'apteka', 'Хранение при +2…+8 °C'], [2, 'Торговый зал', 'farm1', ''], [1, 'Склад аптеки', '', '']];
    const JOY = [[5, 'Холодильник 1', 'Холодильник', '', 'apteka'], [4, 'Витрина 1', 'Торговый зал', '', 'farm1'], [3, 'Шкаф A, полка 2', 'Торговый зал', '', 'farm1'], [2, 'Шкаф A, полка 1', 'Торговый зал', '', 'farm1'], [1, 'Стеллаж 1', 'Склад аптеки', '', '']];
    let tb;
    if (J.tab === 0) { pt.append(dob, yang, fl, sr); tb = jadval(A, { q: GR, tanlangan: r => r === GR[0], ust: [N, { n: 'Id', k: r => r[0], w: 40, o: 'n' }, { n: 'Группа мест хранения', k: r => r[1], w: 192 }, { n: 'Ответственный', k: r => r[2], w: 133 }, { n: 'Примечание', k: r => r[3], w: 952 }, ...yozuv([106, 104, 106, 104]), AK] }); }
    if (J.tab === 1) { const tr = B.trash = nf(A), bg = B.bog = A.tugma('Привязать к товару'); bg.disabled = true; pt.append(tr, bg, dob, yang, fl, sr);
      tb = jadval(A, { q: JOY, tanlangan: r => r === JOY[0], ust: [N, CB, { n: 'Id', k: r => r[0], w: 40, o: 'n' }, { n: 'Место хранения', k: r => r[1], w: 329 }, { n: 'Группа', k: r => r[2], w: 337 }, { n: 'Примечание', k: r => r[3], w: 259 }, { n: 'Ответственный', k: r => r[4], w: 321 }, ...yozuv([106, 104, 106, 104]), AK] }); }
    if (J.tab === 2) { const tr = B.trash = nf(A), ex = B.ex = A.tugma('Экспорт EXCEL', 'sp-ex'), im = B.im = A.tugma('Импорт/Экспорт', 'sp-or'); pt.append(tr, dob, yang, ex, im, fl, sr);
      const q = [['Ибупрофен', 3], ['Парацетамол', 3], ['Цитрамон', 2], ['Лоратадин', 2], ['Но-шпа', 1], ['Зумм-25', 1]].map(([s, j]) => ({ t: sp.by(s), j: JOY[j][1] }));
      tb = jadval(A, { q, tanlangan: r => r === q[0], ust: [Object.assign({}, N, { w: 22 }), CB, { n: 'Филиал', k: () => 'Аптека №1', w: 152 }, { n: 'Oson ID', k: r => oidF(r.t.oid), w: 64, o: 'n', nw: 1 }, { n: 'Наименование', k: r => A.esc(r.t.nom), w: 498 }, { n: 'Производитель', k: r => A.esc(r.t.ich + ' (' + r.t.strana + ')'), w: 332, nw: 1 },
        { n: 'Место хранения', k: r => r.j, w: 174 }, ...yozuv([107, 127, 107, 141]), AK] }); }
    jami(tb, tb.t.tBodies[0].rows.length); w.append(tabs, pt, tb); bd.appendChild(w);
    Object.assign(J, B, { tb, tabs, w, pt, ust: n => tb.ust(n), tabO: i => { J.tab = i; A.och('sprav-joy'); } });
  });

  // ---------- video skripti uchun API: A.sp ----------
  //  A.sp.oi — «Oson ID шаблоны» (tanla, qator, tb, tb2, dob, dob2, im, trash); A.sp.nm — «Мои варианты…» (ust, sz, ex, im, qator); A.sp.myYarat() → A.sp.my («Мой вариант наименования товара | Новый»: och(qidiruv), band(nom), tanla(tov), yoz(nom), sq); A.sp.jo — «Место хранения» (tabO(0|1|2), tabs, ust, dob, bog, ex, im)
  //  A.sp.karta(id) — «Справочники» kartochkasi; A.sp.tv — «Товары» (qator(nom), kat(nom, ustun), ust(ustun), sur(ustun|px), cb/neDona/aktiv/pen(nom), tanla(nom), dey, fl, rq, ft());
  //  A.sp.menyu() — «Действия» ochish; A.sp.istisno() → A.sp.is (tasdiq: no, ok); A.sp.mk — «Новый» (yoz('10'), sq); A.sp.filtr() → A.sp.fl (ta = «Только активные»); A.sp.karta2(nom) → A.sp.kt («Товар | Редактировать»: F, C, M, kop, zq, sur(el));
  //  A.sp.zamena / A.sp.analog (tanla(nom) — keyin A.och; qator, yq, pq, tY, tP, bos); A.sp.gr (tanla, qator, sz, dob, tb2); A.sp.nastr() → A.sp.ns (och, band, tanla); A.sp.dobavit() → A.sp.gd;
  //  A.sp.pr / A.sp.fo / A.sp.st (qator, kat, ust, sz); A.sp.mo (tab, tanla, vq(i), belgi(i), trash); A.sp.variant(i) → A.sp.vr; A.sp.tozala() — boshlang'ich holat
  function ulash(A) {
    if (A.sp) return;
    A.sp = {
      karta: id => A.app.querySelector(`.sp-k[data-id="${id}"]`),
      menyu: () => deyMenyu(A, A.sp.tv.dey), minKol: () => minKolOyna(A), filtr: () => filtrOyna(A), istisno: () => istisnoOyna(A),
      karta2: (nom, nusxa) => kartaOyna(A, A.D.sprav.by(nom), nusxa), nastr: () => nastrOyna(A), dobavit: () => dobavitOyna(A),
      myYarat: () => myYaratOyna(A),
      variant: i => { const M = A.sp.mo, sp = A.D.sprav; const tov = sp.tv.find(t => t.id === M.tanl); const x = sp.bog[tov.id][i]; return variantOyna(A, tov, { i, nom: x[0], ich: x[1] }); },
      tozala: () => { delete A.D.sprav; const keep = { karta: A.sp.karta, menyu: A.sp.menyu, minKol: A.sp.minKol, istisno: A.sp.istisno, filtr: A.sp.filtr, karta2: A.sp.karta2, nastr: A.sp.nastr, dobavit: A.sp.dobavit, variant: A.sp.variant, myYarat: A.sp.myYarat, tozala: A.sp.tozala };
        Object.keys(A.sp).forEach(k => delete A.sp[k]); Object.assign(A.sp, keep); tayyorla(A); },
    };
    tayyorla(A);
  }
  // holat (seed) uchun: AdminSim.spravBaza(A) — D.sprav (tv, zamena, analog, bog, mv) ni yaratib qaytaradi;
  //   AdminSim.spravTovar(A, nomBoshi, { aktiv, min }) — tovarni o'zgartiradi va D.tovarlar ga ko'chiradi (faol, minSotuv).
  AdminSim.spravBaza = A => tayyorla(A);
  AdminSim.spravTovar = (A, nom, o = {}) => { const sp = tayyorla(A), r = sp.by(nom); if (!r) return null; if ('aktiv' in o) r.aktiv = !!o.aktiv; if ('min' in o) r.min = o.min || null; sinx(A, r); return r; };
})();
