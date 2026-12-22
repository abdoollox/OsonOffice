// Admin simulyatsiyasi — «Детализация товаров по кодам маркировки» (yangi Admin 1.1.7-54, /reports/marking-codes; 4.10 darsi uchun, 12.12).
// Etalon: PM videosi C:/Users/OSON/OsonDarslar/kirish/Oson_Apteka_markirovka_demo.mp4 (umumiy ko'rinish, kodlar jadvali, «i» oynasi, «Код Data Matrix»),
//   motion-video/markirovka-tafsilot/manba/qoshimcha/*.mhtml («История маркировок»), osonapteka.osondev.uz/reports/marking-codes (bo'sh holat, ustunlar, tugmalar).
// Sahifa: ⟳ · «Фильтр» (voronka, qizil nuqta) · «Экспорт EXCEL»; yorliqlar «Детализация товаров» | «История маркировок»;
//   chapda qidiruv («Наименование, штрих-код или код маркировки» + skaner belgisi) va EDO kirimlari jadvali (№, Наименование, Производитель, Дата, Поставщик,
//   Номер прихода, Сумма покупная, Сумма розничная, Кол-во позиций); o'ngda — tanlangan tovar kodlari (№, Код маркировки, Приход, Продажа, Остаток, DataMatrix, «i»).
// Hisobotlar ro'yxatiga «Детализация товаров по кодам маркировки» bandi SHU FAYLDAN qo'shiladi (admin-hisobot*.js ga tegilmaydi): A.och ilgagi,
//   ro'yxat OXIRIGA — 31-band (Updater videosi ham «31-hisobot»). Dev Admin akkauntida 29- va 30-hisobotlar yo'q, shuning uchun u yerda 29 ko'rinadi.
// Namuna ma'lumot (D ga yozilmaydi): Ибупрофен 400мг №20 — 30 kod: 1-kod 1 / 1,5 / -0,5 (Перерасход: 0,5 «Соответствует» + 1 «Не соответствует»),
//   2–7 to'liq sotilgan (3-kod — ikki chekda 0,5 dan), 8-kod qisman 1 / 0,02 / 0,98, qolganlari sotilmagan.
// ETALONSIZ: «Фильтр» oynasi (bosilganda faqat xabar), «История» tugmasi natijasi, «Подбор товаров» («Показать» — faqat xabar).
//   «История маркировок» da etalonda «Продажа» ustuni bo'sh ko'rinadi (mhtml nusxasi) — bu yerda ham bo'sh; faqat qoldig'i bor kodlar va «⚠ Перерасход» (to'liq sotilgan kod qanday ko'rinishi noma'lum — chiqarilmadi).
// Video uchun: A.mkd = { tab(n), tabEl(n), qidiruv, sy, ft, ex, chap, ong, tanla(n), qator(n), kodQator(n), dmBtn(n), iBtn(n), info(n), dm(n), I, DM, tarix, royxatQator() }
(function () {
  if (!window.AdminSim || !AdminSim.HB) return;
  const HB = AdminSim.HB; const { dot, jadval, trN, thE, ustE } = HB;
  const NOM = 'Детализация товаров по кодам маркировки';
  const fq = n => { const r = Math.round(n * 100) / 100; return String(r).replace('.', ','); };

  const css = `
.ad .mkd-hd-ic { width:36px; height:36px; border-radius:4px; background:#6CA4FF; display:grid; place-items:center; cursor:pointer; }
.ad .mkd-ft { height:36px; display:inline-flex; align-items:center; background:#fff; border-radius:4px; cursor:pointer; font-size:12.5px; letter-spacing:.6px; color:#182239; }
.ad .mkd-ft > span:first-child { padding:0 14px; }
.ad .mkd-ft .fv { position:relative; height:36px; width:36px; display:grid; place-items:center; border-left:1px solid #D7DCE3; }
.ad .mkd-ft .fv i { position:absolute; right:5px; top:5px; width:7px; height:7px; border-radius:50%; background:#E5484D; }
.ad .mkd-ex { display:inline-flex; align-items:stretch; height:36px; border:1px solid #9EA4AB; border-radius:4px; background:#fff; cursor:pointer; }
.ad .mkd-ex span { display:flex; align-items:center; padding:0 14px; font-size:12px; letter-spacing:.8px; color:#1F2937; }
.ad .mkd-ex b { width:34px; display:grid; place-items:center; border-left:1px solid #9EA4AB; background:#F2F6FA; }
.ad .mkd-tabs { position:absolute; left:6px; right:6px; top:0; height:44px; display:flex; border-bottom:1px solid #E3E7EC; }
.ad .mkd-tabs span { display:flex; align-items:center; padding:0 18px; font-size:12px; letter-spacing:1.1px; color:rgba(0,0,0,.54); cursor:pointer; border-bottom:2px solid transparent; }
.ad .mkd-tabs span.on { color:#3873D3; border-bottom-color:#3873D3; }
.ad .mkd-pan { position:absolute; top:52px; bottom:6px; display:flex; flex-direction:column; }
.ad .mkd-pan .hb-tb { position:relative; inset:auto; flex:1; min-height:0; }
.ad .mkd-q { height:36px; flex:none; display:flex; align-items:center; gap:8px; padding:0 8px; border:1px solid #A9AEB5; border-radius:4px; background:#fff; margin-bottom:8px; }
.ad .mkd-q input { flex:1; border:none; outline:none; font-size:13px; background:transparent; min-width:0; }
.ad .mkd-q input::placeholder { color:#5F6368; }
.ad .mkd-q .sk { line-height:0; cursor:pointer; }
.ad .mkd-tt { height:36px; flex:none; display:flex; align-items:center; font-size:12.5px; font-weight:700; color:#1F2937; margin-bottom:8px; padding-left:2px; }
.ad .mkd-split { position:absolute; top:52px; bottom:6px; width:2px; background:#D5DAE1; }
.ad .mkd-split i { position:absolute; left:-2px; top:50%; width:6px; height:30px; margin-top:-15px; border-radius:3px; background:#C3C9D2; }
.ad .mkd-bos { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; font-size:12.5px; font-weight:700; color:#1F2937; text-align:center; line-height:1.45; }
.ad .mkd-bos .kr { position:relative; width:150px; }
.ad .mkd-bos .kr div { height:48px; border-radius:8px; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.08); margin-bottom:8px; display:flex; align-items:center; gap:10px; padding:0 14px; }
.ad .mkd-bos .kr div svg { flex:none; }
.ad .mkd-bos .kr div p { flex:1; } .ad .mkd-bos .kr div p i { display:block; height:5px; border-radius:3px; background:#E3E7EC; margin:5px 0; }
.ad .mkd-bos .kr b { position:absolute; right:-14px; bottom:-8px; width:36px; height:36px; border-radius:50%; background:#F6C624; color:#1F2937; display:grid; place-items:center; font-size:17px; }
.ad table.hb th .mkd-sa { float:right; font-size:12px; color:#111; font-weight:700; }
.ad table.hb th.mkd-so { color:#111; }
.ad table.hb td .mkd-dm { display:inline-block; vertical-align:middle; line-height:0; cursor:pointer; margin-right:12px; }
.ad table.hb td.mkd-kd { font-size:12.5px; letter-spacing:.1px; }
/* «Информация о продажах по маркировке» (PM videosi 01:12–01:47) */
.ad .md.mkd-info { border-radius:5px; }
.ad .md.mkd-info .mh { height:58px; padding:8px 16px 0 22px; font-size:17px; color:#1F2937; }
.ad .md.mkd-info .mh .fs { margin-left:auto; margin-right:16px; line-height:0; }
.ad .md.mkd-info .mh .x { width:31px; height:31px; border-color:#5C6582; }
.ad .md.mkd-info .mb { padding:0 14px 18px; }
.ad .mkd-ih { display:flex; align-items:flex-start; padding:0 0 10px; }
.ad .mkd-ih .l { flex:1; font-size:12px; color:#4B5563; line-height:1.9; }
.ad .mkd-ih .l h4 { font-size:16px; font-weight:700; color:#4B5563; margin:0 0 2px; }
.ad .mkd-ih .l b { color:#374151; font-weight:700; letter-spacing:.2px; }
.ad .mkd-ob { display:inline-flex; align-items:stretch; height:34px; border-radius:4px; background:#6CA4FF; color:#fff; font-size:13px; letter-spacing:.5px; cursor:pointer; margin-top:22px; }
.ad .mkd-ob span { display:flex; align-items:center; padding:0 16px; } .ad .mkd-ob b { width:34px; display:grid; place-items:center; border-left:1px solid rgba(255,255,255,.6); }
.ad .mkd-it { border:1px solid #E0E0E0; }
.ad .mkd-it table { width:100%; border-collapse:separate; border-spacing:0; table-layout:fixed; font-size:13px; color:#202020; }
.ad .mkd-it th { height:29px; text-align:left; padding:0 6px; font-size:10.5px; font-weight:700; color:#666; border-bottom:1px solid #E0E0E0; border-right:1px solid #E0E0E0; }
.ad .mkd-it td { height:31px; padding:0 6px; border-bottom:1px solid #E0E0E0; border-right:1px solid #E0E0E0; white-space:nowrap; overflow:hidden; }
.ad .mkd-it td.n { text-align:right; } .ad .mkd-it td.c { text-align:center; padding:0; }
.ad .mkd-it tr.s1 td { background:#E1EFFF; border-bottom-color:#E5484D; }
.ad .mkd-it tr.ne td { background:#FDE2E2; }
.ad .mkd-it tr.s1.ne td { background:#FDE2E2; }
.ad .mkd-it tr.jm td { background:#F8F8F8; font-weight:700; height:28px; }
.ad .mkd-it tr.bo td { height:26px; border-bottom:0; }
.ad .mkd-tp { display:inline-block; width:94px; height:22px; line-height:22px; text-align:center; border-radius:3px; background:#2F6BCE; color:#fff; font-size:11.5px; }
.ad .mkd-sv { display:inline-block; padding:0 14px; height:22px; line-height:22px; border-radius:3px; font-size:11.5px; background:#E6F4EA; color:#2E7D32; }
.ad .mkd-sv.ne { background:#FFF; color:#D32F2F; }
/* «Код Data Matrix» */
.ad .md.mkd-dmd { border-radius:5px; }
.ad .md.mkd-dmd .mh { height:54px; padding:8px 16px 0 20px; font-size:15px; color:#1F2937; }
.ad .md.mkd-dmd .mh .x { width:31px; height:31px; border-color:#5C6582; }
.ad .md.mkd-dmd .mb { padding:0 20px; }
.ad .mkd-dmb { font-size:11px; color:#4B5563; line-height:1.8; }
.ad .mkd-dmb h4 { font-size:15px; font-weight:700; color:#4B5563; margin:0; }
.ad .mkd-dmb .kd b { color:#374151; letter-spacing:.2px; }
.ad .mkd-dmb .im { display:flex; justify-content:center; padding:12px 0 6px; }
.ad .md.mkd-dmd .mf { padding:14px 20px 18px; justify-content:center; }
.ad .md.mkd-dmd .mf .btn { width:200px; height:29px; background:#3271D2; font-size:12px; letter-spacing:.6px; font-weight:400; }
/* «История маркировок» (mhtml) */
.ad .mkd-ta { position:absolute; left:6px; right:6px; top:52px; bottom:6px; display:flex; flex-direction:column; }
.ad .mkd-ta .t1 { display:flex; align-items:flex-start; padding:2px 0 0 2px; }
.ad .mkd-ta .t1 .l { flex:1; } .ad .mkd-ta .t1 .l h3 { font-size:17px; font-weight:400; color:#1F2937; margin:0 0 6px; } .ad .mkd-ta .t1 .l small { font-size:11px; color:#1F2937; }
.ad .mkd-ta .t1 .r { display:flex; align-items:center; gap:10px; font-size:11px; color:#1F2937; margin-top:2px; }
.ad .mkd-ta .t1 .pk { position:relative; height:34px; padding:0 16px; border-radius:4px; background:#3271D2; color:#fff; font-size:12.5px; letter-spacing:.5px; display:flex; align-items:center; cursor:pointer; }
.ad .mkd-ta .t1 .pk i { position:absolute; right:-7px; top:-8px; min-width:16px; height:16px; border-radius:8px; background:#E5484D; color:#fff; font-size:10px; font-style:normal; display:grid; place-items:center; }
.ad .mkd-ta .t1 .mkd-sbr { height:34px; padding:0 16px; border-radius:4px; background:#fff; color:#1F2937; font-size:12.5px; letter-spacing:.5px; display:flex; align-items:center; cursor:pointer; box-shadow:0 1px 3px rgba(0,0,0,.12); }
.ad .mkd-ta .t2 { display:flex; font-size:10.5px; color:#1F2937; padding:12px 2px 8px; gap:12px; } .ad .mkd-ta .t2 .sp { flex:1; }
.ad .mkd-ta .hb-tb { position:relative; inset:auto; flex:1; min-height:0; }
.ad .mkd-ta table.hb td { height:46px; font-size:13px; }
.ad .mkd-ta td .pr { line-height:1.35; } .ad .mkd-ta td .pr small { display:block; font-size:10px; }
.ad .mkd-ta tr.pe td { background:#FDECEC !important; }
.ad .mkd-ta tr.pe td.mkd-k, .ad .mkd-ta tr.pe td.mkd-o, .ad .mkd-ta tr.pe td.mkd-s { color:#E5484D; }
.ad .mkd-ta td a { color:#3873D3; text-decoration:underline; cursor:pointer; }
`;
  const st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);

  const SYNC = '<svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>';
  const VOR = '<svg width="17" height="17" viewBox="0 0 24 24"><path fill="#555" d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/></svg>';
  const XLS = '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#6B7280" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8.5 12l1.6 2.6L8.4 17.3h1.5l1-1.7 1 1.7h1.5l-1.7-2.7 1.6-2.6h-1.4l-1 1.6-.9-1.6z"/></svg>';
  const LUPA = '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#616161" d="M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5-1.5 1.5-5-5v-.79l-.27-.27A6.52 6.52 0 0 1 9.5 16 6.5 6.5 0 0 1 3 9.5 6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14 14 12 14 9.5 12 5 9.5 5z"/></svg>';
  const SKAN = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#616161" stroke-width="1.8"><path d="M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4"/><path d="M7.5 7.5h3v3h-3zM13.5 7.5h3v3h-3zM7.5 13.5h3v3h-3z" fill="#616161" stroke="none"/><path d="M13.5 13.5h1.5v1.5h-1.5zM15 15h1.5v1.5H15z" fill="#616161" stroke="none"/></svg>';
  const FS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  const OCHB = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5C6582" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const SYNC2 = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M16.5 9.5A5 5 0 0 0 7.6 9M7.5 14.5a5 5 0 0 0 8.9.5"/><path d="M16.8 6.6v3h-3M7.2 17.4v-3h3"/></svg>';
  const LINK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C3C9D2" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';

  // DataMatrix ko'rinishi (namuna: kod matnidan hosil qilingan naqsh — skanerlanmaydi): chap va past — to'liq chiziq, yuqori va o'ng — navbatma-navbat
  const xash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  function dmSvg(kod, px, n = 22) {
    let h = xash(kod); const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    let p = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on;
      if (x === 0 || y === n - 1) on = true; else if (y === 0) on = x % 2 === 0; else if (x === n - 1) on = y % 2 === 1; else on = rnd() < 0.5;
      if (on) p += `M${x} ${y}h1v1h-1z`;
    }
    return `<svg width="${px}" height="${px}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#000" d="${p}"/></svg>`;
  }
  const DMIC = kod => `<span class="mkd-dm">${dmSvg(kod, 19, 12)}</span>`;
  const IBTN = '<span class="hb-i">i</span>';

  // ---------- namuna ma'lumot ----------
  const SER = 'B6UZNESPLM24Q B6B9TBJPSL2O1 B6BBBW9JOEX7N B6CWOGGB5O9U0 B6IF5H4TEFIKA B6KIVYO7EIUV5 B6MS9UQTULZDA B69CR6FIVVA4I B622L7APG1ZS6 B636T56VYIMBM B63C2SBQAEGSL B6794SNTA47G1 B67I76SJN7DY6 B68UO3W08T16K B69XY17GUVKXR B6A44PA3WXZ6Z B6AOJGSXA3T4J B6EU0VE3I8IJ5 B6GBBVW6FUX38 B6IMN59CWXZ6Z B6LB650OFO38X B6LTH44P21CNM B6OGDTRVZQJDH B6P1CESY35QPA B6PZY2OVMVCGB B6S98GHVJMQQ9 B6W2OVOXEJT3M B6XDNGRRJEBR2 B6XDVL4F31NOA B6XLKDCXKPWYC'.split(' ');
  const serial = (tovar, i) => { if (tovar === 't2') return SER[i]; const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; let h = xash(tovar + ':' + i), s = 'B6'; for (let j = 0; j < 11; j++) { s += A[h % 36]; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; } return s; };
  const gtin = tovar => '0' + String(4780000000000 + (xash('g' + tovar) % 9000000) * 10 + 7).slice(0, 13);
  const kodOf = (tovar, i) => '01' + gtin(tovar) + '21' + serial(tovar, i);
  // EDO kirimlari: [tovar, kun oldin, postavshik, kirim raqami, kodlar soni, sotilgan (yoki null — namuna)]
  const KIRIM = [['t2', 22, 'p4', 138, 30], ['t31', 18, 'p1', 145, 20], ['t4', 18, 'p2', 144, 20], ['t13', 22, 'p4', 138, 15], ['t21', 22, 'p4', 138, 10],
    ['t8', 18, 'p1', 145, 10], ['t10', 14, 'p3', 151, 8], ['t15', 22, 'p4', 138, 6], ['t6', 30, 'p2', 129, 5], ['t22', 31, 'p2', 129, 5], ['t28', 18, 'p1', 145, 5],
    ['t9', 14, 'p3', 151, 4], ['t11', 30, 'p2', 129, 3], ['t29', 18, 'p1', 145, 3], ['t7', 14, 'p3', 151, 2], ['t12', 30, 'p2', 129, 2]];
  function malumot(A) {
    const { D } = A; const kq = AdminData.kunQosh;
    return KIRIM.map(([tv, kun, post, raqam, n], ki) => {
      const t = A.tovar(tv) || { nom: tv, ich: '', xarid: 10000 }; const sana = kq(D.bugun, -kun);
      const xarid = t.xarid || 10000, chak = Math.round(xarid * 1.2 / 100) * 100;
      const kodlar = []; for (let i = 0; i < n; i++) kodlar.push({ i, kod: kodOf(tv, i), kirim: 1, sot: [] });
      const sv = (k, chek, kunS, soat, kas, fil, m, mos) => k.sot.push({ chek, tur: 'Продажа', mos, vaqt: kq(D.bugun, -kunS) + ' ' + soat, kas, fil, m });
      if (tv === 't2') {
        sv(kodlar[0], 348, kun - 2, '18:45', 'kassir', 'f2', 0.5, true); sv(kodlar[0], 459, kun - 9, '11:39', 'farm1', 'f2', 1, false);
        for (let i = 1; i < 7; i++) { if (i === 2) { sv(kodlar[i], 355, kun - 4, '11:06', 'kassir', 'f2', 0.5, true); sv(kodlar[i], 371, kun - 6, '15:20', 'farm2', 'f2', 0.5, true); } else sv(kodlar[i], 340 + i * 7, kun - 1 - i, (9 + i) + ':' + String(10 + i * 7).padStart(2, '0'), i % 2 ? 'kassir' : 'farm1', 'f2', 1, true); }
        sv(kodlar[7], 402, kun - 12, '17:52', 'farm2', 'f2', 0.02, true);
      } else {
        const s = Math.floor(n * (0.25 + (xash(tv) % 40) / 100)); for (let i = 0; i < s; i++) sv(kodlar[i], 300 + ki * 11 + i, Math.max(0, kun - 2 - i), (10 + i % 8) + ':' + String((ki * 7 + i * 13) % 60).padStart(2, '0'), i % 2 ? 'farm1' : 'kassir', 'f2', 1, true);
      }
      kodlar.forEach(k => { k.prod = k.sot.reduce((a, z) => a + z.m, 0); k.ost = Math.round((k.kirim - k.prod) * 100) / 100; });
      const pKod = Math.round(xarid / (t.qadoq || 1) * 100) / 100;
      return { id: 'mk' + ki, tovar: tv, nom: t.nom, ich: t.ich, sana, post, raqam, n, kodlar, sumP: Math.round(xarid * n), sumR: chak * n, pKod };
    });
  }

  // ---------- sahifa ----------
  AdminSim.sahifa('otchet-markirovka', (A, bd) => {
    const { D, h } = A; A.toliq(true);
    const S = A._mkd || (A._mkd = { tab: 1, tanl: null, q: '' });
    const M = malumot(A);
    const sy = h('span', 'mkd-hd-ic', SYNC); sy.onclick = () => { ochir(); A.xabar('Обновлено'); };
    const ft = h('span', 'mkd-ft', `<span>Фильтр</span><span class="fv">${VOR}<i></i></span>`); ft.onclick = () => window.SIM_ASL ? filtr() : A.xabar('Фильтр: simulyatsiyada barcha EDO kirimlari ko\'rsatilmoqda', 'w');
    const ex = h('span', 'mkd-ex', `<span>Экспорт EXCEL</span><b>${XLS}</b>`); ex.onclick = () => A.excel();
    A.sarlavha(NOM, { orqaga: () => A.och('otchet'), tugmalar: [sy, ft, ex] });
    const tabs = h('div', 'mkd-tabs', '<span>Детализация товаров</span><span>История маркировок</span>');
    bd.appendChild(tabs);
    const box = h('div', null, null, 'position:absolute;inset:0'); bd.appendChild(box);
    const api = A.mkd = { sy, ft, ex, tab: n => { S.tab = n; ochir(); }, tabEl: n => tabs.children[n - 1], M };
    [...tabs.children].forEach((s, i) => s.onclick = () => api.tab(i + 1));
    function ochir() {
      box.innerHTML = ''; [...tabs.children].forEach((s, i) => s.classList.toggle('on', i + 1 === S.tab));
      if (S.tab === 1) detal(); else tarix();
    }
    // «Фильтр» (haqiqiy 1.1.9, 22.12): Поставщик · Номер прихода · Дата с / Дата по · Производитель · Код маркировки
    function filtr() {
      const U = AdminSim.HB, f = S.f || { post: [], raqam: '', dan: '', po: '', ich: [], kod: '' }; const t = h('div'); const p = new Set(f.post), ic = new Set(f.ich);
      const matn = (l, v) => { const x = h('div', 'hb-fl', '<label>' + l + '</label><div class="hb-in"><input></div>'); x.inp = x.querySelector('input'); x.inp.value = v; return x; };
      const rq = matn('Номер прихода', f.raqam), kd = matn('Код маркировки', f.kod); const r = h('div', 'hb-2'), d1 = U.sanaF(A, 'Дата с', f.dan), d2 = U.sanaF(A, 'Дата по', f.po); r.append(d1, d2);
      t.append(U.tanlov(A, 'Поставщик', D.postavshiklar.map(x => [x.id, x.nom]), p), rq, r, U.tanlov(A, 'Производитель', [...new Set(M.map(z => z.ich))].sort().map(x => [x, x]), ic), kd);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { S.f = null; ochir(); }], ['Применить', '', () => { S.f = { post: [...p], raqam: rq.inp.value.trim(), dan: d1.iso, po: d2.iso, ich: [...ic], kod: kd.inp.value.trim() }; ochir(); }]] });
      md.el.classList.add('hb-md'); U.yopDd(md.el); return md;
    }
    // --- «Детализация товаров»
    function detal() {
      const L = h('div', 'mkd-pan', null, 'left:6px;width:calc(54% - 8px)'), R = h('div', 'mkd-pan', null, 'right:6px;left:calc(54% + 8px)');
      const sp = h('div', 'mkd-split', '<i></i>', 'left:calc(54% - 1px)');
      const qd = h('label', 'mkd-q', `${LUPA}<input placeholder="Наименование, штрих-код или код маркировки"><span class="sk">${SKAN}</span>`);
      const inp = qd.querySelector('input'); inp.value = S.q;
      const rows = () => M.filter(z => { const f = S.f; return !window.SIM_ASL || !f || ((!f.post.length || f.post.includes(z.post)) && (!f.raqam || String(z.raqam) === f.raqam) && (!f.dan || z.sana >= f.dan) && (!f.po || z.sana <= f.po) && (!f.ich.length || f.ich.includes(z.ich)) && (!f.kod || z.kodlar.some(k => k.kod.toLowerCase().includes(f.kod.toLowerCase())))); }).filter(z => !S.q || [z.nom, (A.tovar(z.tovar) || {}).shtrix || ''].some(v => v.toLowerCase().includes(S.q)) || z.kodlar.some(k => k.kod.toLowerCase().includes(S.q)));
      const lj = jadval(A, { key: 'mkdL', cb: false, rows: rows(), sel: z => z.id === S.tanl, onRow: z => { S.tanl = z.id; ong(); },
        ust: [{ n: 'Наименование', k: z => A.esc(z.nom), w: 262, o: 'nm' }, { n: 'Производитель', k: z => A.esc(z.ich), w: 150 }, { n: 'Дата', k: z => A.sana(z.sana), w: 82 },
          { n: 'Поставщик', k: z => A.esc((A.post(z.post) || {}).nom || ''), w: 150 }, { n: 'Номер прихода', k: z => z.raqam, o: 'n', w: 76 },
          { n: 'Сумма покупная', k: z => dot(z.sumP), o: 'n', w: 100 }, { n: 'Сумма розничная', k: z => dot(z.sumR), o: 'n', w: 100 },
          { n: 'Кол-во позиций', nh: 'Кол-во позиций<span class="mkd-sa">↓</span>', k: z => z.n, o: 'n mkd-so', w: 84 }],
        stk: { w: 34, k: () => '' } });
      inp.oninput = () => { S.q = inp.value.trim().toLowerCase(); lj.qayta(rows()); };
      L.append(qd, lj);
      const tt = h('div', 'mkd-tt'); const rb = h('div', null, null, 'flex:1;display:flex;flex-direction:column;min-height:0');
      R.append(tt, rb);
      let rj = null;
      function ong() {
        rb.innerHTML = ''; const z = M.find(x => x.id === S.tanl);
        if (!z) { tt.textContent = ''; rj = null; rb.appendChild(h('div', 'mkd-bos', `<div class="kr"><div>${LINK}<p><i></i><i style="width:70%"></i></p></div><div>${LINK}<p><i></i><i style="width:70%"></i></p></div><b>?</b></div><div>Выберите товар для просмотра<br>кодов маркировки</div>`)); return; }
        tt.textContent = z.nom + ' — ' + z.ich;
        rj = jadval(A, { key: 'mkdR', cb: false, jami: true, rows: z.kodlar, ust: [
          { n: 'Код маркировки', k: k => k.kod, w: 300, o: 'mkd-kd' }, { n: 'Приход', k: k => fq(k.kirim), o: 'n', w: 120, jm: r => fq(r.reduce((s, k) => s + k.kirim, 0)) },
          { n: 'Продажа', nh: 'Продажа<span class="mkd-sa">↓</span>', k: k => fq(k.prod), o: 'n mkd-so', w: 120, jm: r => fq(r.reduce((s, k) => s + k.prod, 0)) },
          { n: 'Остаток', k: k => fq(k.ost), o: 'n', w: 120, jm: r => fq(r.reduce((s, k) => s + k.ost, 0)) }],
          stk: { w: 72, k: k => DMIC(k.kod) + IBTN }, ichki: (tr, k) => { tr.querySelector('.mkd-dm').onclick = e => { e.stopPropagation(); dmOyna(A, z, k); }; tr.querySelector('.hb-i').onclick = () => infoOyna(A, z, k); } });
        rj.querySelector('tr.jm td').textContent = z.kodlar.length;
        rb.appendChild(rj); api.ong = rj;
      }
      box.append(L, sp, R); ong();
      Object.assign(api, { qidiruv: qd, qInp: inp, chap: lj, tanla: n => { const tr = trN(lj)(n); if (tr) tr.click(); return tr; }, qator: n => trN(lj)(n), topla: tv => { const i = lj.rows.findIndex(z => z.tovar === tv); return i < 0 ? null : trN(lj)(i + 1); },
        kodQator: n => rj && trN(rj)(n), dmBtn: n => rj && trN(rj)(n).querySelector('.mkd-dm'), iBtn: n => rj && trN(rj)(n).querySelector('.hb-i'),
        info: n => { const z = M.find(x => x.id === S.tanl); return infoOyna(A, z, z.kodlar[n - 1]); }, dm: n => { const z = M.find(x => x.id === S.tanl); return dmOyna(A, z, z.kodlar[n - 1]); },
        thL: thE(lj), ustL: ustE(lj), thR: nom => rj && thE(rj)(nom), ustR: (nom, k) => rj ? ustE(rj)(nom, k) : [], ongTt: tt, split: sp, panL: L, panR: R });
    }
    // --- «История маркировок» (mhtml etaloni): tanlangan tovar bo'yicha EDO orqali kelgan hamma kodlar
    function tarix() {
      const z = M.find(x => x.id === S.tanl) || M[0];
      const w = h('div', 'mkd-ta');
      const t1 = h('div', 't1', `<div class="l"><h3>История маркировок</h3><small>Все документы за весь период</small></div><div class="r"><span>Все доступные филиалы</span><span class="pk">Показать<i>1</i></span><span class="mkd-sbr">Сбросить</span></div>`);
      t1.querySelector('.pk').onclick = () => A.xabar('Подбор товаров: simulyatsiyada tanlov o\'zgarmaydi', 'w'); t1.querySelector('.mkd-sbr').onclick = () => A.xabar('Сброшено', 'w');
      const kod = z.kodlar.filter(k => k.ost !== 0).sort((a, b) => a.ost - b.ost);   // etalon (mhtml): qoldig'i bor kodlar va «Перерасход»; to'liq sotilganlar ko'rinmaydi [taxmin]
      const t2 = h('div', 't2', `<span>Препаратов выбрано: 1</span><span>Кодов: ${kod.length}</span><span class="sp"></span><span>Весь период</span>`);
      const tj = jadval(A, { key: 'mkdT', cb: false, rows: kod, ust: [
        { n: 'Препарат / производитель', k: () => `<div class="pr">${A.esc(z.nom)}<small>${A.esc(z.ich)}</small></div>`, w: 340 },
        { n: 'Код маркировки', nh: 'Код маркировки<span class="mkd-sa">↓ <sup>1</sup></span>', k: k => k.kod, w: 360, cls: () => 'mkd-k mkd-so' },
        { n: 'Приход', k: k => fq(k.kirim), o: 'n', w: 140 }, { n: 'Продажа', k: () => '', o: 'n', w: 140 },
        { n: 'Остаток', k: k => fq(k.ost), o: 'n', w: 140, cls: () => 'mkd-o' },
        { n: 'Статус', k: k => k.ost < 0 ? '⚠ Перерасход' : 'В наличии', w: 190, cls: () => 'mkd-s' },
        { n: 'Действие', k: () => '<a>История</a>', w: 160 }], stk: { w: 30, k: () => '' },
        ichki: (tr, k) => { if (k.ost < 0) tr.classList.add('pe'); tr.querySelector('a').onclick = e => { e.stopPropagation(); A.xabar('История кода: simulyatsiyada ochilmaydi', 'w'); }; } });
      w.append(t1, t2, tj); box.appendChild(w);
      Object.assign(api, { tarix: tj, tarixQator: n => trN(tj)(n), tarixUst: (nom, k) => ustE(tj)(nom, k), tarixPer: () => tj.querySelector('tr.pe'), tarixTop: t1 });
    }
    ochir();
    api.royxatQator = () => null;
  });

  // «Информация о продажах по маркировке» (PM videosi 01:12–01:47)
  function infoOyna(A, z, k) {
    const { h } = A; const t = h('div');
    const top = h('div', 'mkd-ih', `<div class="l"><h4>${A.esc(z.nom)}</h4>${A.esc(z.ich)}<br>Код маркировки: <b>${k.kod}</b><br>Поставщик: <b>${A.esc(((A.post(z.post) || {}).nom || '').toUpperCase())}</b></div>`);
    const ob = h('span', 'mkd-ob', `<span>Обновить</span><b>${SYNC2}</b>`); ob.onclick = () => A.xabar('Обновлено'); top.appendChild(ob);
    const it = h('div', 'mkd-it'); const W = [34, 130, 150, 170, 210, 120, 150, 170, 44];
    const ths = ['№', 'Номер чека', 'Тип чека', 'Соответствие товару', 'Дата и время', 'Кассир', 'Филиал', 'Кол-во маркировки', ''];
    const jami = k.sot.reduce((s, x) => s + x.m, 0);
    it.innerHTML = '<table><colgroup>' + W.map(w => `<col style="width:${w}px">`).join('') + '</colgroup><thead><tr>' + ths.map(x => `<th>${x}</th>`).join('') + '</tr></thead><tbody>' +
      k.sot.map((x, i) => `<tr class="${i === 0 ? 's1' : ''} ${x.mos ? '' : 'ne'}"><td class="c">${i + 1}</td><td class="n">${x.chek}</td><td><span class="mkd-tp">${x.tur}</span></td><td><span class="mkd-sv ${x.mos ? '' : 'ne'}">${x.mos ? 'Соответствует' : 'Не соответствует'}</span></td><td>${A.sanaVaqt ? A.sanaVaqt(x.vaqt) : x.vaqt}</td><td>${x.kas}</td><td>${A.esc(A.filial(x.fil).nom || '')}</td><td class="n">${fq(x.m)}</td><td class="c">${OCHB}</td></tr>`).join('') +
      `<tr class="jm"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td class="n">${fq(jami)}</td><td></td></tr><tr class="bo"><td colspan="9" style="border-right:0"></td></tr></tbody></table>`;
    t.append(top, it);
    const md = A.modal('Информация о продажах по маркировке', t, { w: 1200 });
    md.el.classList.add('mkd-info'); md.el.querySelector('.mh .x').insertAdjacentHTML('beforebegin', `<span class="fs">${FS}</span>`);
    const tr = n => it.querySelectorAll('tbody tr')[n - 1];
    A.mkd.I = { el: md.el, yop: md.yop, ob, bosh: top.querySelector('.l'), qator: tr, ust: nom => { const i = ths.indexOf(nom); return [it.querySelectorAll('th')[i], ...k.sot.map((_, j) => tr(j + 1).children[i])]; },
      katak: (n, nom) => tr(n).children[ths.indexOf(nom)], ne: () => it.querySelector('tr.ne'), sot: k.sot };
    return md;
  }
  // «Код Data Matrix» (PM videosi 01:58–02:18)
  function dmOyna(A, z, k) {
    const { h } = A;
    const t = h('div', 'mkd-dmb', `<h4>${A.esc(z.nom)}</h4><div>${A.esc(z.ich)}</div><div class="kd">Код маркировки: <b>${k.kod}</b></div><div class="im">${dmSvg(k.kod, 250)}</div>`);
    const md = A.modal('Код Data Matrix', t, { w: 470, tugmalar: [['Печать', '', () => { if (AdminSim.talaba && AdminSim.talaba()) A.chop(t, 'Код Data Matrix'); else A.xabar('Печать: simulyatsiyada printer yo\'q', 'w'); return false; }]] });
    md.el.classList.add('mkd-dmd');
    A.mkd.DM = { el: md.el, yop: md.yop, kod: t.querySelector('.kd'), rasm: t.querySelector('.im svg'), pechat: md.el.querySelector('.mf .btn') };
    return md;
  }

  // «Отчеты» ro'yxatiga band — oxiriga
  const ulaRoy = A => {
    if (A.joriy !== 'otchet') return; const ls = A.app.querySelector('.ot-ls'); if (!ls || ls.querySelector('.ot-r.mkd')) return;
    const qs = [...ls.querySelectorAll('.ot-r')]; const old = qs[qs.length - 1]; if (!old) return;   // oxirgi band (31): 4.11 da «30. Контроль рисков…», 4.16 da «29. … страховым…» deyiladi
    const n0 = +old.dataset.n + 1; const r = old.cloneNode(true); r.classList.add('mkd'); r.dataset.n = n0; r.querySelector('b').textContent = n0 + '. ' + NOM;
    r.onclick = () => A.och('otchet-markirovka'); old.after(r);
    let n = n0; let x = r.nextElementSibling; while (x && x.classList.contains('ot-r')) { n++; x.dataset.n = n; const b = x.querySelector('b'); b.textContent = b.textContent.replace(/^\d+\./, n + '.'); x = x.nextElementSibling; }
    if (A.mkd) A.mkd.royxatQator = () => r; A.mkdRoy = () => r;
  };
  const b0 = AdminSim.build;
  AdminSim.build = (...a) => { const A = b0(...a); const och0 = A.och; A.och = (...b) => { const r = och0(...b); try { ulaRoy(A); } catch (e) { console.warn(e); } return r; }; A.mkdRoy = () => A.app.querySelector('.ot-r.mkd'); ulaRoy(A); return A; };
})();
