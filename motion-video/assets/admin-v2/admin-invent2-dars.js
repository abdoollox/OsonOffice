// «Инвентаризация (v2)» — 3.7 darsi uchun to'liq oynalar (PM videolaridan, 12.12.2026). admin-invent2.js (taxminiy qismlari bor) o'rnini FAQAT yuklangan joyda bosadi —
// admin-nusxa-v2/index.html ga ulanmagan, darsning o'zi iframe ichiga qo'shadi (invent2-3-7-dars). Boshqa darslar va simulyatsiya o'zgarmaydi.
// Etalon: «inventarizatsiya v2 - birinchi video.mp4» (1.1.2) va «… - ikkinchi video.mp4» (1.1.7-48; farqda shu asos) — kadrlar invent2-3-7-dars/_tekshir/etalon/.
// O'lcham: etalon kadri (1280 px) × 1,2 = CSS px (asl oyna 1536 px); nusxa 2048 px kenglikda — panellar shunga cho'ziladi.
// Formula (etalonda tekshirilgan): farq = факт + продаж − программа; «Сумма розничная по факту» = факт × narx (sotuvsiz); «Разница Сумма розничная» = излишки − недостачи.
//   A.iv = IvDars(A): royxat(yangi) · forma({tab, fil, bir, tov}) · hujjat(holat, c) · podbor(c, {q, faqat, tanl, qayta, sot}) · vvod(id, qiymat, c, {tarix}) · yakun({qt, xato}) · aktiv() · pereprov(c, ok) · spisanie() · postuplenie()
//   14.12 (PM ning yangi videosi «inventarizatsiya v2 yangisi», 1.1.7-54; kadrlar _tekshir/etalon/c*.jpg): «Подбор товаров» da «Кол-во продаж» yo'q (c135, c325); narxi har xil partiyalar
//   birlashgan qatorda «Розничная цена» «—» (c135); sprav({tab, q, sel}) — «Добавить товар из справочника» (c265, c290), partiyaF(id) — «Добавить партию» formasi (c295); yakun({xato}) — kassa sinxlanmagan xabari (c515).
//   c = { l:{f,s,q}, a:{…}, b:{…} } — f: haqiqiy miqdor, s: sotuv, q: «Пересчет». A.ivBir — «Объединять по серии и сроку» yoqilgan. Har element: data-k kaliti (belgilash va kursor uchun).
(function () {
  const css = `
  .ad .iv { position:absolute; inset:0; background:#F4F5F7; font-family:Roboto, Arial, sans-serif; color:#1F2937; }
  .ad .iv .ab { position:absolute; } .ad .iv svg, .ad .iv-ov svg { flex:none; display:block; }
  .ad table.vt { border-collapse:collapse; table-layout:fixed; font-size:13px; background:#fff; }
  .ad table.vt th { font-size:11px; line-height:13px; font-weight:600; color:#374151; text-align:left; padding:2px 4px; border-right:1px solid #DDE1E7; border-bottom:1px solid #DDE1E7; height:31px; overflow:hidden; background:#fff; }
  .ad table.vt th.cy { background:#1FB3D8; color:#111; } .ad table.vt th.ye { background:#FFF500; color:#111; }
  .ad table.vt td { padding:0 4px; border-right:1px solid #E5E8ED; border-bottom:1px solid #E5E8ED; white-space:nowrap; overflow:hidden; height:var(--rh,25px); }
  .ad table.vt .n { text-align:right; } .ad table.vt .c { text-align:center; padding:0; } .ad table.vt td.c > *, .ad table.vt th.c > * { margin:0 auto; }
  .ad table.vt tr.sel td { background:#E1EEFD; border-bottom-color:#E9A9AE; } .ad table.vt tr.ned td { background:#FDECEE; } .ad table.vt tr.izl td { background:#FFFCE3; } .ad table.vt tr.sov td { background:#EAF7EA; }
  .ad table.vt tr.jm td { font-weight:700; background:#F7F7F8; } .ad table.vt td.yb { background:#DDEBCB !important; } .ad table.vt td.kb { background:#CBCBCB !important; }
  .ad .iv .box { position:absolute; background:#fff; border:1px solid #E3E6EB; border-radius:4px; overflow:hidden; }
  .ad .ftr { position:absolute; right:14px; bottom:4px; height:26px; display:flex; align-items:center; gap:14px; font-size:11px; color:#374151; } .ad .ftr b { font-weight:400; border:1px solid #AEB5BF; border-radius:4px; padding:2px 10px; }
  .ad .vb { height:29px; border-radius:3px; display:inline-flex; align-items:center; justify-content:center; gap:10px; font-size:13px; letter-spacing:.4px; padding:0 14px; color:#fff; background:#3970D2; white-space:nowrap; }
  .ad .vb.lt { background:#6CA0FB; } .ad .vb.rd { background:#EE2740; } .ad .vb.gr { background:#4DB84D; } .ad .vb.or { background:#F08A10; } .ad .vb.wh { background:#fff; color:#1F2937; } .ad .vb.ik { width:31px; padding:0; position:relative; }
  .ad .vb .sp2 { border-left:1px solid rgba(255,255,255,.6); align-self:stretch; } .ad .vb.wh .sp2 { border-color:#E3E6EB; }
  .ad .vi { position:relative; background:#fff; border:1px solid #9AA1AB; border-radius:4px; height:31px; padding:0 9px; display:flex; align-items:center; font-size:13px; color:#1F2937; } .ad .vi.ph { color:#8A919C; } .ad .vi svg { margin-left:auto; } .ad .vi span svg { margin-left:0; }
  .ad .iv .ab.vi { position:absolute; } .ad .iv .ab.vb { position:absolute; }
  .ad .vl { font-size:11.5px; color:#374151; margin-bottom:3px; } .ad .iv .crd2 .vl { margin-top:9px; }
  .ad .vs { background:#fff; height:30px; display:flex; align-items:center; padding:0 10px; font-size:13px; color:#8A919C; } .ad .vs.v { color:#1F2937; } .ad .vs svg { margin-left:auto; }
  .ad .ivck { width:14px; height:14px; border:2px solid #555C66; border-radius:2px; background:#fff; display:grid; place-items:center; flex:none; } .ad .ivck.on { background:#2F6FE0; border-color:#2F6FE0; } .ad .ivck.ivmn { background:#5B6470; border-color:#5B6470; }
  .ad .rd2 { width:16px; height:16px; border-radius:50%; border:2px solid #555C66; display:inline-grid; place-items:center; flex:none; } .ad .rd2.on:after { content:''; width:8px; height:8px; border-radius:50%; background:#555C66; } .ad .rd2.ak { border-color:#2F6FE0; } .ad .rd2.ak:after { background:#2F6FE0; }
  .ad .iv .sv { position:absolute; border-radius:4px; border:1px solid #E3E6EB; background:#fff; padding:7px 12px; box-shadow:0 1px 3px rgba(0,0,0,.12); } .ad .iv .sv b { display:block; font-size:13.5px; } .ad .iv .sv span { display:block; font-size:12px; color:#6B727D; margin-top:3px; } .ad .iv .sv span u { text-decoration:none; color:#111; font-weight:700; }
  .ad .iv-ov { display:grid; place-items:center; background:rgba(0,0,0,.4); font-family:Roboto, Arial, sans-serif; } .ad .iv-ov .dg { position:relative; background:#fff; border-radius:4px; box-shadow:0 14px 44px rgba(0,0,0,.35); }
  .ad .iv-x { position:absolute; width:32px; height:32px; border:1px solid #4B5563; border-radius:4px; display:grid; place-items:center; background:#fff; }
  .ad .iv-tab { position:relative; padding:10px 13px 13px; font-size:13px; letter-spacing:.9px; color:#7B828D; white-space:nowrap; } .ad .iv-tab.on { color:#1F2937; border-bottom:2px solid #3970D2; } .ad .iv-tab i { font-style:normal; letter-spacing:0; position:absolute; right:-5px; top:8px; min-width:17px; height:17px; border-radius:9px; background:#EE2740; color:#fff; font-size:11px; display:grid; place-items:center; }
  .ad .iv .bdg { min-width:14px; height:14px; line-height:14px; text-align:center; border-radius:2px; background:#D8102E; color:#fff; font-size:10px; font-weight:700; float:right; margin-top:6px; }
  .ad .hd .iv-nm { font-size:12px; margin-left:-4px; }`;
  const S = (p, w = 18) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    lupa: () => S('<g stroke="#555C66" stroke-width="2.2"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/></g>'),
    yang: () => S('<g stroke="#fff" stroke-width="2.2"><path d="M19.5 10A8 8 0 0 0 5 7.5M4.5 14A8 8 0 0 0 19 16.5"/><path d="M5 3.5v4h4M19 20.5v-4h-4"/></g>'),
    exp: () => S('<path d="M5 3h9l6 6v12H5z" fill="#4A5072"/><path d="M12 18v-6M9.5 14l2.5-2.5 2.5 2.5" stroke="#fff" stroke-width="1.8"/>'),
    chop: () => S('<path d="M7 3h10v4H7zM3 8h18v9h-4v-3H7v3H3zM8.5 15.5h7V21h-7z" fill="#222"/>'),
    gear: () => S('<path fill="#8C9AB8" fill-rule="evenodd" d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM19.4 13l2.1 1.6-2 3.5-2.5-1a7 7 0 0 1-1.7 1l-.4 2.6h-4l-.4-2.600a7 7 0 0 1-1.7-1l-2.500 1-2-3.500L6.500 13v-2L4.300 9.400l2-3.500 2.500 1a7 7 0 0 1 1.700-1l.400-2.600h4l.400 2.600a7 7 0 0 1 1.700 1l2.500-1 2 3.500-2.100 1.600z"/>', 19),
    pen: () => S('<path d="M4 20.5l1-5L16 4.5a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L9 19.5z" fill="#9AA6C0"/>', 17),
    menu: () => S('<g stroke="#3970D2" stroke-width="2"><path d="M4 6h16M4 12h9M4 18h16M20 9l-3.5 3 3.5 3"/></g>'),
    shtr: () => S('<path fill="#111" d="M3 5h2v14H3zM6 5h1v14H6zM8.5 5H11v14H8.500zM12 5h1v14h-1zM14.500 5h1v14h-1zM17 5h2.500v14H17zM20.500 5h1v14h-1z"/>', 17),
    filt: () => S('<path d="M3 4h18l-7 8.5V20l-4-2.5v-5z" fill="#4A5072"/>', 18),
    x: (c = '#374151', w = 18) => S(`<path d="M5 5l14 14M19 5L5 19" stroke="${c}" stroke-width="2.2"/>`, w),
    ok: (c = '#2FA84F', w = 18) => S(`<path d="M4 12.5l5.500 5.500L20 6.500" stroke="${c}" stroke-width="2.400"/>`, w),
    ar: '<svg width="11" height="11" viewBox="0 0 10 10" style="margin-left:auto"><path d="M1 3l4 4 4-4z" fill="#555C66"/></svg>',
    kal: () => S('<g stroke="#374151" stroke-width="2"><rect x="4" y="5" width="16" height="16" rx="1.5"/><path d="M4 10h16M8 3v4M16 3v4"/></g>', 18),
    tbl: () => S('<g stroke="#fff" stroke-width="2"><path d="M13 20H4V4h16v8M4 9h16M11 4v16M4 14.5h8"/><circle cx="18" cy="18" r="3"/></g>'),
    del: () => S('<path d="M6 7h12l-1 14H7zM5 4h14v2H5zM10 2.5h4V4h-4z" fill="#D8102E"/>', 16),
    cht: () => S('<rect x="2" y="2" width="20" height="20" rx="3" fill="#fff"/><path d="M8 7h3l4 5-4 5H8l4-5z" fill="#4DB84D"/>', 18),
  };
  const CK = on => `<span class="ivck${on ? ' on' : ''}">${on ? I.ok('#fff', 12) : ''}</span>`;
  const ST = {   // holat belgisi
    'Черновик': w => S('<path d="M5 3h9l5.5 5.5V19a2 2 0 0 1-2 2H5z" fill="#9AA6C0"/><path d="M13.5 3v6h6" fill="#C9D1E2"/>', w),
    'В ожидании': w => S('<circle cx="12" cy="12" r="8.5" stroke="#E5893B" stroke-width="3.2" stroke-dasharray=".1 6.6"/>', w),
    'В процессе': w => S('<g stroke="#111" stroke-width="2.2"><path d="M11 6h10M11 12h10M11 18h10M3 5.500l1.500 1.500L8 4M3 12l1.500 1.500L8 10.500M3 18.500L4.500 20 8 17"/></g>', w),
    'Пересчет': w => S('<g stroke="#E5893B" stroke-width="2.2"><path d="M4 12a8.500 8.500 0 1 0 2.600-6.100L4 8.500M4 3.500v5h5M12.500 7.500V12l3.500 2"/></g>', w),
    'Завершен': w => S('<path d="M12 2.5L23 21.500H1z" fill="#9AA6C0"/><path d="M12 9.500v5" stroke="#fff" stroke-width="2.200"/><circle cx="12" cy="18" r="1.300" fill="#fff"/>', w),
    'Активированные': w => S('<circle cx="12" cy="12" r="10" fill="#3CC26B"/><path d="M7.500 12.500l3 3 6-6.500" stroke="#fff" stroke-width="2"/>', w),
  };
  const dot = (n, d = 2) => { if (n == null) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };

  // --- ma'lumot: 3 dori (matn: L-Тироксин 5 → 4, Алмагель 4 → 6; Бетадин — sahnadagi 10 → 1). Narx = xarid × 1,15
  const T = [
    { id: 'l', oid: 112247, nom: 'L-Тироксин-Фармак таб. 50мкг №50', ich: 'Фармак (Украина), Фармак АО (Украина)', davlat: 'Украина', d: 5, narx: 62100, xar: 54000, qad: 50, pt: '231', srok: '01.05.2028', ser: '40924', shtr: '4823002205248' },
    { id: 'a', oid: 101873, nom: 'Алмагель А сусп. 170мл №1', ich: 'Balkanpharma (Болгария), Balkanpharma-Troyan AD (Болгария)', davlat: 'Болгария', d: 4, narx: 44850, xar: 39000, qad: 1, pt: '218', srok: '01.11.2027', ser: '130125', shtr: '3800010650106' },
    { id: 'b', oid: 125124, nom: 'Бетадин мазь 10% 20г №1', ich: 'Egis (Венгрия), Egis Pharmaceuticals PLC (Венгрия)', davlat: 'Венгрия', d: 10, narx: 43700, xar: 38000, qad: 1, pt: '211', pt2: '211, 214', srok: '05.06.2032', ser: '646A0724', shtr: '5995327115856' }];
  const KAT = [[112247, T[0].nom, T[0].ich, 'l'], [101873, T[1].nom, T[1].ich, 'a'], [123347, 'Амоксициллин капс. 500мг №10', 'Merrymed (Узбекистан), Merrymed Farm ООО (Узбекистан)'], [133786, 'Ацикловир-АКОС таб. 200мг №20', 'Синтез (Россия), Синтез ОАО (Россия)'],
    [125124, T[2].nom, T[2].ich, 'b'], [125070, 'Бетадин р-р 10% 30мл №1', 'Egis (Венгрия), Egis Pharmaceuticals PLC (Венгрия)'], [124882, 'Бронхо-мунал капс. 7мг №10', 'Lek d.d. (Словения), Lek Pharmaceuticals d.d. (Словения)'],
    [103940, 'Витамин C 1000 с шиповником капс. №30', 'Swanson (США), Swanson Health Products (США)'], [108330, 'Доксилан таб. 100мг №10', 'Bausch Health (Россия), G.L. Pharma GmbH (Австрия)'], [116849, 'Имудон таб. д/рассасывания №40', 'Фармстандарт (Россия), Фармстандарт-Томскхимфарм ОАО (Россия)']];
  const tv = id => T.find(t => t.id === id);
  const R = (t, c = {}) => { const x = c[t.id] || {}, bor = x.f != null, s = x.s || 0, farq = (x.f || 0) + s - t.d; return { f: x.f, s, farq, bor, st: x.q ? 'Пересчет' : !bor ? 'Не проверено' : farq < 0 ? 'Недостачи' : farq > 0 ? 'Излишки' : 'Совпадает' }; };
  const jami = c => { const j = { p: 0, f: 0, ned: 0, izl: 0, nf: 0, qf: 0, qs: 0, qp: 0, qd: 0 }; T.forEach(t => { const r = R(t, c); j.p += t.d * t.narx; j.f += (r.f || 0) * t.narx; if (r.farq < 0) j.ned -= r.farq * t.narx; else j.izl += r.farq * t.narx; if (r.bor) j.nf++; j.qf += r.f || 0; j.qs += r.s; j.qp += t.d; j.qd += r.farq; }); j.d = j.izl - j.ned; return j; };
  // jadval: cols [{k, n, w, t:'cy'|'ye', a:'n'|'c'}], rows [{id, cls, c:{k: html}, b:{k: klass}}]; o.p — data-k old qo'shimchasi
  const jad = (cols, rows, o = {}) => { const p = o.p || ''; return `<table class="vt" style="width:${cols.reduce((s, c) => s + c.w, 0)}px;--rh:${o.rh || 25}px"><colgroup>${cols.map(c => `<col style="width:${c.w}px">`).join('')}</colgroup><tr>${cols.map(c => `<th class="${c.t || ''} ${c.a === 'c' ? 'c' : ''}" data-k="${p}h:${c.k}">${c.n}</th>`).join('')}</tr>` +
    (rows.length ? rows.map((r, i) => `<tr class="${r.cls || ''}" data-k="${p}r:${r.id}">${cols.map(c => `<td class="${c.a || ''} ${(r.b && r.b[c.k]) || ''}" data-k="${p}${r.id}:${c.k}">${c.k === 'no' ? i + 1 : r.c[c.k] ?? ''}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" style="text-align:center;color:#8A919C">Отсутствуют данные</td></tr>`) +
    (o.jami ? `<tr class="jm">${cols.map(c => `<td class="${c.a === 'c' ? 'c' : 'n'}">${c.k === 'no' ? rows.length : o.jami[c.k] ?? ''}</td>`).join('')}</tr>` : '') + '</table>'; };
  const ftr = n => `<div class="ftr">Строк: <b>50 &nbsp;▾</b><span>${n ? `1 - ${n} из ${n}` : '–'}</span><span style="letter-spacing:7px;color:#9AA1AB">|‹‹</span><b>&nbsp; 1</b><span style="letter-spacing:7px;color:#9AA1AB">››|</span></div>`;
  const uz = n => `${n} уп.`;

  window.IvDars = A => {
    const { h } = A; if (!document.getElementById('iv-css')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'iv-css', textContent: css }));
    const bugun = A.sana(A.D.bugun), TT = 'Аптека №1', RAQ = 72; let mal = {};
    const bosh = (tt, ong, o = {}) => { A.sarlavha(tt, { orqaga: o.orqa === false ? null : () => {} }); const hd = A.app.querySelector('.hd'); if (o.nm) hd.querySelector('.tt').insertAdjacentHTML('afterend', `<span class="iv-nm">| ${o.nm}</span>`); hd.insertAdjacentHTML('beforeend', ong); };
    const ekran = (bd, html) => { bd.appendChild(h('div', 'iv', html)); };
    const B = (t, k, cls, ik) => `<span class="vb ${cls || ''}" data-k="${k}">${t}${ik ? '<i class="sp2"></i>' + ik : ''}</span>`;
    const oyna = (html, st) => { const o = h('div', 'ov iv-ov', `<div class="dg" style="${st}">${html}</div>`); A.app.appendChild(o); return o; };

    // ----- ro'yxat (b4.jpg)
    const ESKI = [[71, -1, 14, 3850400, 59100, 0], [69, -8, 6, 512600, 0, 0], [67, -11, 22, 7240150, 42300, 120200], [64, -18, 9, 1986000, 53500, 0], [61, -25, 31, 9415700, 71400, 43600], [60, -32, 5, 426800, 0, 0]];
    AdminSim.sahifa('invent2', (A, bd) => {
      const cols = [{ k: 'no', n: '№', w: 40, a: 'c' }, { k: 'st', n: 'Статус', w: 62, a: 'c' }, { k: 'fil', n: 'Филиал', w: 160 }, { k: 'raq', n: 'Док. номер', w: 86, a: 'n' }, { k: 'sana', n: 'Дата', w: 92 }, { k: 'poz', n: 'Кол-во позиций', w: 110, a: 'n' },
        ...['Сумма розничная по программе', 'Сумма розничная по факту', 'Розничная сумма разницы', 'Сумма розничная недостачи', 'Сумма розничная излишек'].map((n, i) => ({ k: 'r' + i, n, w: 124, t: 'cy', a: 'n' })),
        ...['Сумма покупная по программе', 'Сумма покупная по факту', 'Покупная сумма разницы', 'Сумма покупная недостачи', 'Сумма покупная излишек'].map((n, i) => ({ k: 'x' + i, n, w: 124, t: 'ye', a: 'n' })), { k: 'pen', n: I.gear(), w: 34, a: 'c' }];
      const Q = (p, ned, izl) => [p, p - ned + izl, izl - ned, ned, izl];
      const q = (raq, sana, n, st, v) => { const c = { st: ST[st](17), fil: TT, raq, sana, poz: n, pen: I.pen() }; v.forEach((x, i) => { c['r' + i] = dot(x); c['x' + i] = dot(x / 1.15); }); return { id: 'd' + raq, c }; };
      const rows = ESKI.map(([raq, k, n, ...v]) => q(raq, A.sana(AdminData.kunQosh(A.D.bugun, k)), n, 'Активированные', Q(...v)));
      if (mal.yangi) rows.unshift(q(RAQ, bugun, 3, 'Черновик', [0, 0, 0, 0, 0]));
      rows[0].cls = 'sel';
      const jm = {}; [0, 1, 2, 3, 4].forEach(i => { const s = ESKI.reduce((a, e) => a + Q(...e.slice(3))[i], 0); jm['r' + i] = dot(s); jm['x' + i] = dot(s / 1.15); });
      ekran(bd, `<div class="box" style="inset:6px">${jad(cols, rows, { rh: 21, jami: jm })}${ftr(rows.length)}</div>`);
      A.sarlavha('Инвентаризация (v2)', { tugmalar: [A.tugma('Создать', ''), A.tugma('Обновить', 'lt'), A.tugma('Экспорт в Excel', 'gh'), A.filtrTugma(), A.qidiruv()] });
      const bt = [...A.app.querySelectorAll('.hd .btn')]; bt[0].dataset.k = 'sozdat'; bt[1].dataset.k = 'obnovit';
    });

    // ----- «Новый» (b8, b24, a94, a132, a135v)
    const forma = ({ tab = 0, fil = false, bir = false, tov = [] } = {}) => {
      const YOR = ['Основное', 'АТХ', 'Производители', 'Товары', 'Группы местохранения', 'Местохранения', 'Шаблоны Oson ID'];
      const tabs = `<div style="display:flex;justify-content:space-between;margin-top:12px">${YOR.map((n, i) => `<span class="iv-tab ${i === tab ? 'on' : ''}" ${fil ? 'style="color:#4B5563"' : ''} data-k="tab${i}">${n}${i === 3 && tov.length ? `<i>${tov.length}</i>` : ''}</span>`).join('')}</div>`;
      const rad = (n, on, k) => `<div data-k="${k}" style="display:flex;align-items:center;gap:9px;font-size:13.5px;margin-top:8px;width:max-content;padding:1px 6px 1px 0;color:${bir ? '#374151' : '#8A919C'}"><span class="rd2 ${on ? 'on' : ''} ${on && bir ? 'ak' : ''}" ${bir ? '' : 'style="border-color:#9AA1AB"'}></span>${n}</div>`;
      const g = [{ k: 'ck', n: '', w: 28, a: 'c' }, { k: 'oid', n: 'Oson ID', w: 58, a: 'n' }, { k: 'nom', n: 'Наименование', w: 440 }, { k: 'ich', n: 'Производитель', w: 314 }];
      const qt = (a, p) => jad(g, a.map(x => ({ id: String(x[3] || x[0]), cls: '', c: { ck: CK(tov.includes(x[3])), oid: x[0], nom: x[1], ich: x[2] } })), { p });
      // qolgan yorliqlar — jonli Admin 1.1.7-54 dan (etalon inv2-sozdat-atx/ishlab-chiqaruvchi/joy-guruhi/joy/shablon.png)
      const YJ = { 1: ['АТХ', [['nom', 'Полное наименование', 812]], [['S01BA11 - Дезонид (Desonide)'], ['D07AB08 - Дезонид (Desonide)'], ['OAMID - Медицинские изделия, используемые в гинекологии'], ['OABDQ19 - Гусиное масло'], ['C10BA16 - Аторвастатин и фенофибрат (Atorvastatin and fenofibrate)'], ['C10BA15 - Розувастатин, эзетимиб и фенофибрат (Rosuvastatin, ezetimibe and fenofibrate)'], ['C10BA14 - Питавастатин и фенофибрат (Pitavastatin and fenofibrate)'], ['C10AX19 - Леродалцибеп (Lerodalcibep)']], '1 - 50 из 7 060'],
        2: ['Производители', [['nom', 'Наименование', 446], ['var', 'Варианты поиска', 236], ['dav', 'Страна', 130]], [['Milupa GmbH', 'Милупа', 'Германия'], ['Tonghua Huikang Biological Pharmaceutical Co., Ltd.,', '', 'Китай'], ['Favorit buxara MCHJ', '', 'Узбекистан'], ['"МедиКрафт" ООО', 'Меди Крафт, MediKraft, MediCraft', 'Россия'], ['"Zelfora" ООО', 'Зелфора', 'Узбекистан'], ['Colgate-Palmolive Manufacturing (Poland) Sp. z o.o.', 'Колгейт Палмолив', 'Польша'], ['Aekyung Ind. Co., Ltd.', '', 'Корея'], ['Dessa (Foshan) Biotechnology Co., Ltd', '', 'Китай']], '1 - 50 из 3 883'],
        4: ['Группы местохранения', [['nom', 'Группа местохранения', 476], ['iz', 'Примечание', 176], ['mas', 'Ответственное лицо', 160]], [['Неизвестный', '', ''], ['Muzlatgich', '', ''], ['Импортированные', 'Автоматически созданная', '']], '1 - 3 из 3'],
        5: ['Местохранения', [['nom', 'Местохранение', 636], ['gr', 'Группа', 176]], [['Chap tomondagi shkaf', 'Неизвестный'], ['Muzlatgich tepa qismi', 'Muzlatgich']], '1 - 2 из 2'],
        6: ['Шаблоны Oson ID', [['nom', 'Шаблон Oson ID', 636], ['iz', 'Примечание', 176]], [], '1 - 0 из 0'] };
      const yorliq = n => { const [tt, c, r, b] = YJ[n], cc = [{ k: 'ck', n: '', w: 28, a: 'c' }, ...c.map(([k, nm, w]) => ({ k, n: nm, w }))], q = (a, p) => jad(cc, a.map((x, i) => ({ id: String(i), c: Object.fromEntries([['ck', CK(false)], ...c.map(([k], j) => [k, x[j]])]) })), { p });
        return `<div class="vi ph" style="margin-top:10px">Поиск (F2)${I.lupa()}</div><div data-k="yJad" style="position:relative;height:322px;margin-top:10px;border:1px solid #E3E6EB;overflow:hidden">${q(r, 'j')}${ftr(0).replace('<span>–</span>', `<span>${b}</span>`)}</div>
        <div class="vl" style="margin-top:14px">${tt}</div><div class="vi ph">Поиск (F4)${I.lupa()}</div><div style="height:128px;margin-top:8px;border:1px solid #E3E6EB;overflow:hidden">${q([], 'p')}</div>`; };
      const tana = YJ[tab] ? yorliq(tab) : tab === 0 ? `<div class="vl" style="margin-top:16px">Дата</div><div class="vi" style="width:264px" data-k="sana">${bugun}${I.kal()}</div>
        <div class="vl" style="margin-top:20px">Филиалы</div><div data-k="vseF" style="display:flex;gap:8px;align-items:center;font-size:12.5px;color:#4B5563;margin-bottom:5px;width:max-content"><span class="ivck ${fil ? 'ivmn' : ''}">${fil ? '<i style="width:8px;height:2px;background:#fff"></i>' : ''}</span>Выбрать все филиалы</div>
        <div class="vi" data-k="filial">${fil ? '(ТТ) ' + TT : ''}${I.ar}</div><div class="vl" style="margin-top:20px">Примечание</div><div class="vi" data-k="izohF" style="height:74px"></div>
        <div data-k="bir" style="display:flex;align-items:center;gap:9px;font-size:13.5px;margin-top:22px;width:max-content;padding:2px 8px 2px 0;color:#374151"><span data-k="birCk">${CK(bir)}</span>Объединять по серии и сроку</div>
        <div class="vl" style="margin-top:10px;color:${bir ? '#374151' : '#8A919C'}">Порядок распределения</div>${rad('Сначала дорогие', true, 'dorog')}${rad('Сначала дешёвые', false, 'desh')}<div style="height:150px"></div>`
        : `<div class="vi ph" style="margin-top:10px">Поиск (F2)${I.lupa()}</div><div style="position:relative;height:322px;margin-top:10px;border:1px solid #E3E6EB;overflow:hidden">${qt(KAT, 't')}${ftr(KAT.length)}</div>
        <div class="vl" style="margin-top:14px">Товары${tov.length ? ` (${tov.length})` : ''}</div><div class="vi ph">Поиск (F4)${I.lupa()}</div><div data-k="tanlangan" style="height:128px;margin-top:8px;border:1px solid #E3E6EB;overflow:hidden">${qt(KAT.filter(x => tov.includes(x[3])).sort((a, b) => tov.indexOf(a[3]) - tov.indexOf(b[3])), 'p')}</div>`;
      const tg = tab === 0 ? [['Создать', 'yarat', 'rd'], ['Следующий', 'sled', '']] : [['Назад', 'nazad', 'or'], ['Создать', 'yarat', 'rd'], ['Следующий', 'sled', '']];
      oyna(`<div style="font-size:17px">Инвентаризация (v2) | <span style="font-size:13.5px">Новый</span></div><span class="iv-x" style="right:19px;top:14px">${I.x()}</span>${tabs}${tana}<div data-k="hammasi" style="color:#E8364A;font-size:12px;margin-top:14px;width:max-content;padding:2px 4px 2px 0">Если вы не выберете, будет выбрано все.</div>
        <div style="display:flex;justify-content:center;gap:13px;margin-top:16px">${tg.map(([t, k, c]) => `<span class="vb ${c}" style="width:${tab ? 257 : 264}px;font-weight:600;font-size:12.5px" data-k="${k}">${t}</span>`).join('')}</div>`, 'width:880px;padding:19px 19px 18px');
    };

    // ----- hujjat (b36 — Черновик, b46 — В ожидании, a225/b180 — В процессе, a524 — Пересчет, b284/a605 — Завершен)
    const hujjat = (holat, c) => { mal = { holat, c }; A.och('inv2Doc'); };
    AdminSim.sahifa('inv2Doc', (A, bd) => {
      const { holat, c } = mal, q = holat === 'Черновик', kut = holat === 'В ожидании', tug = holat === 'Завершен' || holat === 'Активированные', sot = holat === 'Пересчет' || tug, ish = holat === 'В процессе' || holat === 'Пересчет', J = jami(c); A.toliq(true);
      const fld = (l, v, k, ht) => `<div class="vl">${l}</div><div class="vi" ${ht ? `style="height:${ht}px"` : ''} data-k="${k || ''}">${v}</div>`;
      const vq = { 'Черновик': '10:05', 'В ожидании': '10:06', 'В процессе': '10:07', 'Пересчет': '10:18' }[holat] || '10:24';
      const chap = `<div class="box crd2" style="left:6px;top:48px;width:264px;bottom:10px;padding:4px 12px">${fld('Статус', `<span style="display:flex;gap:9px;align-items:center">${ST[holat](18)}${holat}</span>`, 'status')}${kut ? fld('Синхронизация', 'Ожидается', 'sinx') : ''}${fld('Филиал', TT)}${fld('Дата', bugun)}${fld('Док. номер', RAQ)}
        ${fld('Сумма розничная по программе', q ? 0 : dot(J.p), 'kp')}${fld('Сумма розничная по факту', tug ? dot(J.f) : 0, 'kf')}${fld('Сумма розничная недостачи', tug ? dot(J.ned) : 0, 'kn')}${fld('Сумма розничная излишки', tug ? dot(J.izl) : 0, 'ki')}${fld('Примечание', '', '', 45)}${fld('Создано', `apteka ${bugun} 10:05`)}${fld('Изменено', `${holat === 'В процессе' ? 'sync' : 'apteka'} ${bugun} ${vq}`)}</div>`;
      const bt = q ? '<span class="vb ab" data-k="nachat" style="left:6px;top:13px;width:264px;font-weight:600">Начать</span>' : ish ? '<span class="vb ab" data-k="zavershit" style="left:6px;top:13px;width:264px;font-weight:600">Завершить</span>'
        : holat === 'Завершен' ? '<span class="vb ab" data-k="aktiv" style="left:6px;top:13px;width:129px;font-weight:600">Активировать</span><span class="vb rd ab" style="left:141px;top:13px;width:129px;font-weight:600">Отменить</span>' : '';
      const tabs = q ? '' : '<span class="ab" style="left:312px;top:13px;display:flex;font-size:13px"><span style="padding:6px 12px 7px;color:#3970D2;border-bottom:2px solid #3970D2">По наименованию</span><span style="padding:6px 14px;color:#4B5563">По партии</span></span>';
      const ong = `<span class="ab" style="right:8px;top:13px;display:flex;gap:8px;align-items:center">${q || kut ? '' : `<span class="vs v" style="width:150px;height:29px">Все${I.ar}</span>`}<span class="vs" style="width:200px;height:29px">Поиск (F2)${I.lupa()}</span><span class="vb lt ik" data-k="obnovit">${I.yang()}</span>${ish ? B('Подбор товаров', 'podbor', 'gr', I.cht()) : ''}</span>`;
      const W = 2048 - 278 - 10, cols = [{ k: 'no', n: '№', w: 36, a: 'c' }, { k: 'oid', n: 'Oson ID', w: 62, a: 'n' }, { k: 'nom', n: 'Наименование', w: 320 }, { k: 'ich', n: 'Производитель', w: 260 }, { k: 'joy', n: 'Место хранения', w: 130 }];
      if (!q) { if (!kut) cols.push({ k: 'f', n: 'Кол-во по факту', w: 112, a: 'n' }); if (sot) cols.push({ k: 's', n: 'Кол-во продаж', w: 104, a: 'n' }); if (!kut) cols.push({ k: 'st', n: 'Статус', w: 120, t: 'cy' }); cols.push({ k: 'd', n: 'Кол-во по программе', w: 100, a: 'n', t: 'cy' }); if (!kut) cols.push({ k: 'farq', n: 'Разница в количествах', w: 100, a: 'n', t: 'cy' }); cols.push({ k: 'sp', n: 'Сумма розничная по программе', w: 146, a: 'n', t: 'cy' }); if (!kut) cols.push({ k: 'sf', n: 'Сумма розничная по факту', w: 146, a: 'n', t: 'cy' }); }
      cols[3].w += Math.max(0, W - cols.reduce((s, x) => s + x.w, 0) - 30); cols.push({ k: 'i', n: I.gear(), w: 30, a: 'c' });
      const rows = T.map((t, i) => { const r = R(t, c); return { id: t.id, cls: i === 0 ? 'sel' : '', c: { oid: q ? t.oid : dot(t.oid), nom: t.nom, ich: t.ich, f: r.bor ? r.f : '', s: r.s, st: r.st, d: t.d, farq: r.farq, sp: dot(t.d * t.narx), sf: r.bor ? dot(r.f * t.narx) : '', i: q ? '' : '<i style="font:italic 700 15px Georgia">i</i>' } }; });
      bosh('Инвентаризация (v2)', q ? B('Удалить', 'udalit', 'rd') : kut ? '' : B('Экспорт EXCEL', 'exp', 'wh', I.exp()) + (tug ? B('Печать', 'pech', 'wh', I.chop()) : ''));
      ekran(bd, `${bt}${chap}<span class="ab" style="left:278px;top:13px;width:28px;height:28px;border:1px solid #3970D2;border-radius:4px;display:grid;place-items:center">${I.menu()}</span>${tabs}${ong}<div class="box" style="left:278px;top:48px;right:8px;bottom:10px">${jad(cols, rows, { rh: 30, jami: q ? {} : { f: J.nf ? J.qf : '', s: J.qs, d: J.qp, farq: J.qd, sp: dot(J.p), sf: J.nf ? dot(J.f) : '' } })}${ftr(3)}</div>`);
    });

    // ----- «Подбор товаров» (b68, a330, a400, a532) va «Перепроверка инвентаризации» (b200, b240) — bitta tuzilish
    const UNG = 1139;   // chap panel kengligi (etalon 712/1280)
    const ongP = (t, c, o) => {
      const r = R(t, c), bir = A.ivBir, yoz = r.bor ? [{ id: 'y1', c: { pt: t.pt, f: uz(r.f), kim: 'apteka', vaqt: `${bugun} 10:${t.id === 'b' ? '10' : t.id === 'l' ? '11' : o.sot ? '20' : '12'}` }, b: { f: 'yb' } }] : [];
      const cols = [{ k: 'no', n: '№', w: 28, a: 'c' }, ...(bir ? [{ k: 'pt', n: 'Партия', w: 110 }] : []), { k: 'srok', n: 'Срок годности', w: 98 }, { k: 'ser', n: 'Серия', w: 92 }, { k: 'f', n: 'Кол-во по факту', w: 104, a: 'n' }, { k: 'd', n: 'Кол-во по программе', w: 96, a: 'n', t: 'cy' }, { k: 'farq', n: 'Разница в количествах', w: 100, a: 'n', t: 'cy' }, { k: 'narx', n: 'Розничная цена', w: 96, a: 'n', t: 'cy' }, { k: 'vib', n: I.gear(), w: 82, a: 'c' }];
      cols[1].w += Math.max(0, 883 - cols.reduce((s, x) => s + x.w, 0));
      const brl = bir && t.pt2, rw = { id: 'pt', cls: 'sel', c: { pt: (brl ? t.pt2 : t.pt) + (brl ? '<span class="bdg" data-k="bdg">2</span>' : ''), srok: t.srok, ser: t.ser, f: r.bor ? uz(r.f) : '', d: uz(t.d), farq: uz(r.farq), narx: brl ? '<span style="color:#6B7280">—</span>' : dot(t.narx), vib: '<span style="color:#3970D2" data-k="vibrat">Выбрать</span>' }, b: { f: 'yb', d: 'kb', s: 'yb' } };
      return `${bir ? `<span class="ab" data-k="birP" style="left:${UNG + 22}px;top:14px;display:flex;gap:9px;align-items:center;font-size:13px;color:#4B5563">${CK(true)}Объединять по серии и сроку</span>` : ''}<span class="vs ab" style="right:8px;top:6px;width:204px">Поиск (F4)${I.lupa()}</span>
        <div class="ab" style="left:${UNG + 16}px;top:43px;font-size:13.5px;font-weight:600" data-k="o:nom">${t.nom} (${t.ich})</div><div class="ab" style="left:${UNG + 16}px;top:63px;font-size:13px">Место хранения -</div>
        <div class="box" style="left:${UNG + 16}px;top:84px;right:8px;height:470px">${jad(cols, [rw], { p: 'o:', jami: { f: r.bor ? uz(r.f) : '', d: uz(t.d), farq: uz(r.farq) } })}</div>
        <div class="ab" style="left:${UNG + 18}px;top:568px;font-size:13.5px;font-weight:600">⌄ &nbsp;В документе</div><div class="box" style="left:${UNG + 16}px;top:594px;right:8px;bottom:8px">${jad([{ k: 'no', n: '№', w: 28, a: 'c' }, ...(bir ? [{ k: 'pt', n: 'Партия', w: 100 }] : []), { k: 'f', n: 'Кол-во по факту', w: bir ? 180 : 240, a: 'n' }, { k: 'kim', n: 'Кем введен', w: 150 }, { k: 'vaqt', n: 'Когда введен', w: 160 }, { k: 'izoh', n: 'Примечание', w: bir ? 265 : 305 }], yoz, { p: 'y:', jami: {} })}</div>`;
    };
    const svod = c => { const J = jami(c), K = (l, v, t, n, bg, k) => `<div class="sv" data-k="${k}" style="left:${l}px;width:370px;bottom:8px;height:70px;background:${bg}"><b>${v} сум</b><span>${t}</span><span>Кол-во наименований: <u>${n}</u></span></div>`;
      return `<div class="ab" style="left:8px;bottom:84px;font-size:13.5px;font-weight:600" data-k="svT">Сводка по инвентаризации</div>${K(8, dot(J.p), 'Сумма розничная по программе', 3, '#CBCBCB', 'sv1')}${K(388, dot(J.f), 'Сумма розничная по факту', J.nf, '#DDEBCB', 'sv2')}${K(768, dot(J.d), 'Разница Сумма розничная', J.nf - 3, '#fff', 'sv3')}`; };
    const tint = (t, c) => ({ 'Недостачи': 'ned', 'Излишки': 'izl', 'Совпадает': 'sov' })[R(t, c).st] || '';
    const podbor = (c, o = {}) => { mal = { c, o }; A.och('inv2Pros'); };
    AdminSim.sahifa('inv2Pros', (A, bd) => {
      const { c, o } = mal; A.toliq(true); const rw = T.filter(t => !o.faqat || o.faqat === t.id), tn = tv(o.tanl || rw[0].id);
      const cols = [{ k: 'no', n: '№', w: 34, a: 'c' }, { k: 'ck', n: CK(false), w: 28, a: 'c' }, { k: 'nom', n: 'Наименование', w: 246 }, { k: 'ich', n: 'Производитель', w: 140 }, { k: 'joy', n: 'Место хранения', w: 92 }, { k: 'st', n: 'Статус', w: 96 }, { k: 'f', n: 'Кол-во по факту', w: 84, a: 'n' }, { k: 'd', n: 'Кол-во по программе', w: 92, a: 'n', t: 'cy' }, { k: 'farq', n: 'Разница в количествах', w: 92, a: 'n', t: 'cy' }, { k: 'sp', n: 'Сумма розничная по программе', w: 163, a: 'n', t: 'cy' }, { k: 'ik', n: I.gear(), w: 64, a: 'c' }];
      const rows = rw.map(t => { const r = R(t, c); return { id: t.id, cls: t === tn ? 'sel' : tint(t, c), c: { ck: CK(false), nom: t.nom, ich: t.ich, st: r.st, f: r.bor ? r.f : '', s: r.s, d: t.d, farq: r.farq, sp: dot(t.d * t.narx), ik: `<span style="display:flex;gap:12px;justify-content:center">${I.shtr()}${I.pen()}</span>` } }; });
      const js = f => rw.reduce((s, t) => s + f(t, R(t, c)), 0);
      bosh('Инвентаризация (v2)', `<span class="vb lt ik">${I.tbl()}<i style="position:absolute;right:-2px;top:-3px;width:7px;height:7px;border-radius:50%;background:#EE2740"></i></span><span class="vb lt ik">${I.yang()}</span>${B('Завершить', 'pZav', '')}`, { nm: 'Подбор товаров' });
      ekran(bd, `<span class="vi ab" style="left:6px;top:7px;width:120px;height:30px" data-k="pFil">Все${I.ar}</span><span class="vb ab" style="left:133px;top:7px" data-k="dobP">Добавить партию</span><span class="ab" style="left:${UNG - 262}px;top:6px;width:32px;height:30px;background:#fff;display:grid;place-items:center">${I.filt()}</span>
        <span class="vs ab ${o.q ? 'v' : ''}" style="left:${UNG - 224}px;top:6px;width:224px" data-k="qidir">${o.q || 'Поиск (F2)'}${I.lupa()}</span>
        <div class="box" style="left:6px;top:42px;width:${UNG - 6}px;bottom:110px">${jad(cols, rows, { jami: { f: js((t, r) => r.f || 0) || '', d: js(t => t.d), farq: js((t, r) => r.farq), sp: dot(js(t => t.d * t.narx)) } })}${ftr(rw.length)}</div>${ongP(tn, c, o)}${svod(c)}`);
    });
    const pereprov = (c, ok, sel) => { mal = { c, ok, sel }; A.och('inv2Per'); };
    AdminSim.sahifa('inv2Per', (A, bd) => {
      const { c, ok, sel } = mal; A.toliq(true); const tn = tv(sel || ok[ok.length - 1] || 'l');
      const cols = [{ k: 'no', n: '№', w: 36, a: 'c' }, { k: 'oid', n: 'Oson ID', w: 62, a: 'n' }, { k: 'nom', n: 'Наименование', w: 290 }, { k: 'ich', n: 'Производитель', w: 250 }, { k: 'joy', n: 'Место хранения', w: 130 }, { k: 'f', n: 'Кол-во по факту', w: 110, a: 'n' }, { k: 'st', n: 'Статус', w: 209, t: 'cy' }, { k: 'bl', n: I.gear(), w: 44, a: 'c' }];
      const rows = T.map(t => { const r = R(t, c); return { id: t.id, cls: t === tn ? 'sel' : '', c: { oid: dot(t.oid), nom: t.nom, ich: t.ich, f: r.f, st: r.st, bl: `<span data-k="bl:${t.id}" style="display:grid;place-items:center;width:30px;height:24px">${ok.includes(t.id) ? I.ok() : I.x('#E0243B')}</span>` } }; });
      bosh('Перепроверка инвентаризации', `<span style="font-size:13.5px;margin-right:6px;padding:4px 8px" data-k="foiz">Перепроверено: ${ok.length} / 3 (${Math.round(ok.length / 3 * 100)}%)</span>${B('Завершить', 'perZav', '')}<span class="iv-x" style="position:static;width:31px;height:29px">${I.x('#374151', 16)}</span>`, { orqa: false });
      A.app.querySelector('.hd .tt').style.marginLeft = '14px';
      ekran(bd, `<span class="vi ab" style="left:6px;top:6px;width:176px;height:30px">Все${I.ar}</span><span class="vi ph ab" style="left:${UNG - 244}px;top:6px;width:206px;height:30px">Поиск (F2)${I.lupa()}</span><span class="vb ik ab" style="left:${UNG - 31}px;top:7px">${I.yang()}</span>
        <div class="box" style="left:6px;top:42px;width:${UNG - 6}px;bottom:110px">${jad(cols, rows, { rh: 30, jami: { f: jami(c).qf } })}${ftr(3)}</div>${ongP(tn, c, { sot: true })}${svod(c)}`);
    });

    // ----- «Выбрать» → miqdor kiritish (b130 — «Порядок распределения» bilan, a450 — birlashtirishsiz)
    const vvod = (id, qiym, c, o = {}) => {
      const t = tv(id), r = R(t, c), bir = A.ivBir, qt = (l, v) => `<div style="margin-top:4px">${l}: <b>${v}</b></div>`, inp = (n, v, k, f) => `<span class="vi" data-k="${k}" style="width:105px;height:32px;${f ? 'border:2px solid #3970D2;' : ''}justify-content:flex-end">${f ? `<i style="position:absolute;left:8px;top:-8px;background:#fff;font:400 10px Arial;color:#3970D2;padding:0 3px">${n}</i>${v}` : `<span style="margin-right:auto">${n}</span>`}</span>`;
      oyna(`<span class="iv-x" style="right:19px;top:14px">${I.x()}</span><div style="position:absolute;left:19px;top:50px;width:346px;font-size:12px;color:#374151"><div style="font-size:16px;font-weight:700;color:#4B5563" data-k="v:nom">${t.nom}</div><b>(${t.ich})</b>${qt('Серия', t.ser)}${qt('Срок годности', t.srok)}${qt('Партия', (bir && t.pt2) || t.pt)}${qt('Кол-во по программе', uz(t.d))}${qt('Разница в количествах', uz(r.farq))}
        <div style="display:flex;gap:6px;align-items:center;margin-top:44px;position:relative"><i style="position:absolute;top:-24px;font-style:normal">Количество</i><i style="position:absolute;top:-24px;left:240px;font-style:normal">Кол-во в упаковке</i>${inp('уп', qiym, 'v:up', true)}<span>+</span>${inp('шт', '', 'v:sht')}<span class="vi" style="width:105px;height:32px;margin-left:6px;color:#8A919C">${t.qad}</span></div>
        ${bir ? '<div style="margin-top:20px">Порядок распределения</div><div style="display:flex;gap:9px;align-items:center;margin-top:9px;font-size:13px"><span class="rd2 on ak"></span>Сначала дорогие<span class="rd2" style="margin-left:12px"></span>Сначала дешёвые</div>' : ''}
        <div style="display:flex;gap:13px;margin:20px 0 0 36px"><span class="vb rd" style="width:126px;font-weight:600;font-size:12.5px">Отменить</span><span class="vb" style="width:126px;font-weight:600;font-size:12.5px" data-k="v:prim">Применить</span></div><div data-k="v:minus" style="margin-top:22px;line-height:17px;color:#6B7280;padding:2px 4px 2px 0">Для уменьшения кол-ва по факту введите отрицательное число в поле "Количество".</div></div>
        <div style="position:absolute;left:384px;top:57px;right:27px;bottom:25px;border:1px solid #E3E6EB;overflow:hidden">${jad([{ k: 'no', n: '№', w: 26, a: 'c' }, ...(bir ? [{ k: 'p', n: 'Партия', w: 52 }] : []), { k: 'a', n: 'Кол-во по факту', w: 101 }, { k: 'b', n: 'Кол-во по факту', w: 101 }, { k: 'd', n: 'Когда введен', w: 108 }, { k: 'e', n: 'Кем введен', w: bir ? 79 : 131 }], (o.tarix && r.bor ? [{ id: 'h0', c: { p: t.pt, a: uz(r.f), d: `<span style="font-size:12px">${bugun} 10:${t.id === 'b' ? '10' : t.id === 'l' ? '11' : '12'}</span>`, e: 'apteka' } }] : []), { p: 'z:' })}${ftr(o.tarix && r.bor ? 1 : 0)}</div>`, `width:880px;height:${bir ? 462 : 400}px`);
    };
    // ----- tasdiq oynalari (b185 — «Уведомление о завершении», a617 — «Уведомление об активации»)
    const ogoh = (tt, tana, ht) => oyna(`<div style="display:grid;place-items:center;padding-top:49px">${S('<circle cx="12" cy="12" r="10.5" stroke="#666" stroke-width="2.2"/><path d="M12 6v7.5" stroke="#666" stroke-width="2.6"/><circle cx="12" cy="17.2" r="1.4" fill="#666"/>', 48)}</div><div style="text-align:center;font-size:18.5px;font-weight:700;margin-top:22px" data-k="ogT">${tt}</div>${tana}
      <div style="position:absolute;left:32px;right:32px;bottom:26px;display:flex;gap:21px"><span class="vb wh" style="flex:1;border:1px solid #4DB84D;color:#2FA84F">Отменить</span><span class="vb wh" style="flex:1;border:1px solid #EE2740;color:#E0243B" data-k="podtv">Подтвердить</span></div>`, `width:400px;height:${ht}px`);
    const TOAST = `<div data-k="toast" style="position:absolute;left:50%;top:7px;transform:translateX(-50%);width:538px;height:47px;background:#fff;border-radius:4px;box-shadow:0 3px 12px rgba(0,0,0,.28);display:flex;align-items:center;gap:13px;padding:0 14px 0 18px;font-size:11.3px;line-height:14px;letter-spacing:0;white-space:nowrap;color:#2D4659">${S('<path d="M12 2.5L23 21.5H1z" fill="#F26A21"/><path d="M12 9v6" stroke="#fff" stroke-width="2.4"/><circle cx="12" cy="18.2" r="1.3" fill="#fff"/>', 21)}<div style="flex:1">Касса не синхронизирована после последнего ввода фактического количества.<br>Синхронизируйте кассу и повторите попытку.</div>${I.x('#9AA1AB', 17)}</div>`;
    const yakun = ({ qt = false, xato = false } = {}) => { const o = ogoh('Уведомление о завершении', `<div style="position:relative;margin:20px 28px 0;padding:4px;font-size:12.5px;height:42px" data-k="intQ">Интервал для пересчёта в минутах<div style="font-size:11px;color:#6B7280;margin-top:3px">Макс. 1440 мин</div><span class="vi" style="position:absolute;right:4px;top:4px;width:88px;height:32px;justify-content:flex-end" data-k="int">15</span></div>
      <div data-k="qt" style="display:flex;gap:9px;align-items:center;margin:16px 32px 0;font-size:13px;color:#4B5563;width:max-content;padding:2px 6px 2px 0"><span data-k="qtCk">${CK(qt)}</span>Перепроверить перед завершением</div>`, 329); if (xato) o.insertAdjacentHTML('beforeend', TOAST); return o; };
    const aktiv = () => ogoh('Уведомление об активации', '', 239);

    // ----- natija hujjatlari: «Списание» (a627) va «Поступление» → «Оприходование» (a636)
    const NAT = T.map(t => [t, R(t, { l: { f: 4 }, a: { f: 5, s: 1 }, b: { f: 1 } }).farq]);
    AdminSim.sahifa('inv2Spis', (A, bd) => {
      A.toliq(true); const L = NAT.filter(x => x[1] < 0), sj = f => L.reduce((s, [t, n]) => s - n * f(t), 0), fld = (l, v, k) => `<div class="vl">${l}</div><div class="vi" data-k="${k || ''}">${v}</div>`;
      const cols = [{ k: 'no', n: '№', w: 30, a: 'c' }, { k: 'ck', n: CK(false), w: 30, a: 'c' }, { k: 'nom', n: 'Наименование', w: 330 }, { k: 'ich', n: 'Производитель', w: 300 }, { k: 'dav', n: 'Страна', w: 90 }, { k: 'n', n: 'Кол-во', w: 96, a: 'n' }, { k: 'x', n: 'Покупная цена', w: 104, a: 'n' }, { k: 'r', n: 'Розничная цена', w: 104, a: 'n' }, { k: 'sx', n: 'Сумма покупная', w: 116, a: 'n' }, { k: 'sr', n: 'Сумма розничная', w: 116, a: 'n' }, { k: 'srok', n: 'Срок годности', w: 100 }, { k: 'ser', n: 'Серия', w: 90 }, { k: 'sh', n: 'Штрих код', w: 130 }, { k: 'nds', n: 'Ставка НДС %', w: 80, a: 'n' }, { k: 'del', n: I.gear(), w: 40, a: 'c' }];
      bosh('Списание', B('Удалить', 'sUd', 'rd') + B('Экспорт EXCEL', 'sEx', 'wh', I.exp())); A.app.querySelector('.hd .tt').dataset.k = 'sTt';
      ekran(bd, `<span class="vb ab" style="left:6px;top:8px;width:116px;font-weight:600" data-k="sAkt">Активировать</span><span class="vb wh ab" style="left:132px;top:8px;width:116px">Редактировать</span>
        <div class="box crd2" style="left:6px;top:42px;width:240px;bottom:10px;padding:4px 12px">${fld('Статус', `<span style="display:flex;gap:9px;align-items:center">${ST['Черновик'](18)}Редактируется</span>`, 'sSt')}${fld('Филиал', TT)}<div style="display:flex;gap:8px"><div style="flex:1">${fld('Док. номер', 45)}</div><div style="flex:1">${fld('Дата', bugun)}</div></div>${fld('Сумма покупная', dot(sj(t => t.xar)))}${fld('Сумма розничная', dot(sj(t => t.narx)), 'sSr')}${fld('Сумма НДС', 0)}${fld('Кол-во позиций', L.length)}${fld('Получено в торговой точке', '')}${fld('Примечание', `Inventory v2 #${RAQ}`, 'sIz')}${fld('Создано', `apteka (${bugun} 10:25)`)}${fld('Изменено', `apteka (${bugun} 10:25)`)}</div>
        <span class="ab" style="left:254px;top:8px;width:28px;height:28px;border:1px solid #3970D2;border-radius:4px;display:grid;place-items:center">${I.menu()}</span><span class="ab" style="right:8px;top:8px;display:flex;gap:8px"><span class="vs" style="width:200px;height:29px">Поиск (F2)${I.lupa()}</span><span class="vb lt ik">${I.yang()}</span>${B('Подбор товаров', 'sPod', 'gr', I.cht())}</span>
        <div class="box" style="left:254px;top:42px;right:8px;bottom:10px">${jad(cols, L.map(([t, n], i) => ({ id: t.id, cls: i ? '' : 'sel', c: { ck: CK(false), nom: t.nom, ich: t.ich, dav: t.davlat, n: -n, x: dot(t.xar), r: dot(t.narx), sx: dot(-n * t.xar), sr: dot(-n * t.narx), srok: t.srok, ser: t.ser, sh: t.shtr, nds: 12, del: I.del() } })), { p: 's:', jami: { n: sj(() => 1), sx: dot(sj(t => t.xar)), sr: dot(sj(t => t.narx)) } })}${ftr(L.length)}</div>`);
    });
    AdminSim.sahifa('postuplenie', (A, bd) => {
      const L = NAT.filter(x => x[1] > 0), x = L.reduce((s, [t, n]) => s + n * t.xar, 0), r = L.reduce((s, [t, n]) => s + n * t.narx, 0), nds = v => Math.round(v * 12 / 112 * 100) / 100, OM = 'Склад поступления';
      const G = [['Оприходование', 149, 0, '', x, r, L.length, `Inventory v2 #${RAQ}`], ['Приход', 148, -2, 'Фарм Альянс', 2450000, 2940000, 12, ''], ['Приход', 147, -5, 'Медлайн Дистрибьюшн', 1860000, 2232000, 8, ''], ['Приход', 146, -9, 'Шифо Трейд', 940000, 1128000, 5, '']];
      const cols = [{ k: 'no', n: '№', w: 30, a: 'c' }, { k: 'st', n: 'Статус', w: 52, a: 'c' }, { k: 'edo', n: 'ЭДО', w: 40 }, { k: 'tur', n: 'Тип поступления', w: 130 }, { k: 'raq', n: 'Док. номер', w: 76, a: 'n' }, { k: 'sana', n: 'Дата', w: 88 }, { k: 'post', n: 'Поставщик', w: 180 }, { k: 'fil', n: 'Филиал', w: 160 }, { k: 'sk', n: 'Сумма скидки', w: 96, a: 'n' }, { k: 'x', n: 'Сумма покупная', w: 120, a: 'n' }, { k: 'nc', n: 'Наценка', w: 74, a: 'n' }, { k: 'r', n: 'Сумма розничная', w: 120, a: 'n' }, { k: 'nds', n: 'Сумма НДС', w: 110, a: 'n' }, { k: 'n', n: 'Кол-во', w: 70, a: 'n' }, { k: 'iz', n: 'Примечание', w: 190 }, { k: 'df', n: 'Дата фактуры', w: 118 }, { k: 'nf', n: 'Номер фактуры', w: 130 }, { k: 'pen', n: I.gear(), w: 34, a: 'c' }];
      const c2 = [{ k: 'no', n: '№', w: 30, a: 'c' }, { k: 'oid', n: 'Oson ID', w: 64, a: 'n' }, { k: 'nom', n: 'Наименование', w: 290 }, { k: 'ich', n: 'Производитель', w: 290 }, { k: 'dav', n: 'Страна', w: 90 }, { k: 'n', n: 'Кол-во', w: 90, a: 'n' }, { k: 'x0', n: 'Покупная цена (без скидки)', w: 110, a: 'n' }, { k: 'sk', n: 'Скидка %', w: 70, a: 'n' }, { k: 'x', n: 'Покупная цена', w: 110, a: 'n' }, { k: 'nc', n: 'Наценка', w: 74, a: 'n' }, { k: 'r', n: 'Розничная цена', w: 110, a: 'n' }, { k: 'rf', n: 'Реф. цена', w: 110, a: 'n' }, { k: 'drf', n: 'Дата реф. цен', w: 116 }, { k: 'nds', n: 'Сумма НДС', w: 110, a: 'n' }, { k: 'sx', n: 'Сумма покупная', w: 120, a: 'n' }, { k: 'pen', n: I.gear(), w: 34, a: 'c' }];
      const sm = i => G.reduce((s, g) => s + g[i], 0);
      ekran(bd, `<div class="box" style="left:6px;right:6px;top:6px;height:520px">${jad(cols, G.map((g, i) => ({ id: 'k' + i, cls: i ? '' : 'sel', c: { st: ST[i ? 'Активированные' : 'Черновик'](17), tur: g[0], raq: g[1], sana: A.sana(AdminData.kunQosh(A.D.bugun, g[2])), post: g[3], fil: OM, sk: 0, x: dot(g[4]), nc: dot((g[5] / g[4] - 1) * 100) + '%', r: dot(g[5]), nds: dot(nds(g[4])), n: g[6], iz: g[7], pen: I.pen() } })), { p: 'k:', rh: 21, jami: { sk: 0, x: dot(sm(4)), nc: dot((sm(5) / sm(4) - 1) * 100) + '%', r: dot(sm(5)), nds: dot(G.reduce((s, g) => s + nds(g[4]), 0)), n: sm(6) } })}${ftr(G.length)}</div>
        <div class="ab" style="left:14px;top:534px;font-size:13.5px;font-weight:600">⌄ &nbsp;В документе</div><div class="box" style="left:6px;right:6px;top:558px;bottom:8px">${jad(c2, L.map(([t, n]) => ({ id: t.id, cls: 'sel', c: { oid: dot(t.oid), nom: t.nom, ich: t.ich, dav: t.davlat, n, x0: dot(t.xar), sk: '0%', x: dot(t.xar), nc: '15%', r: dot(t.narx), nds: dot(nds(n * t.xar)), sx: dot(n * t.xar) } })), { p: 'q:', jami: { n: L.reduce((s, l) => s + l[1], 0), nc: '15%', nds: dot(nds(x)), sx: dot(x) } })}${ftr(L.length)}</div>`);
      A.sarlavha('Поступление', { qm: true, tugmalar: [A.tugma('Создать', ''), A.tugma('Обновить', 'lt'), A.tugma('Экспорт EXCEL', 'gh'), A.filtrTugma(), A.qidiruv()] });
    });
    // ----- «Добавить партию» → «Добавить товар из справочника» (c265 — ТОВАРЫ, c290 — ПАРТИИ) va «Добавить партию» formasi (c295). O'lcham: etalon × 1,2
    const EG = 'Egis (Венгрия), Egis Pharmaceuticals PLC (Венгрия)';
    const SPR = [[125124, 'Бетадин мазь 10% 20г №1', EG], [125070, 'Бетадин р-р 10% 30мл №1', EG], [125071, 'Бетадин р-р 10% 120мл №1', EG], [125083, 'Бетадин супп. ваг. 200мг №14', EG]];
    const SPT = { 125070: [['198', 'A2310', '01.03.2027', '0', '31 000', '12', '35 650', 'Фарм Альянс', 'Нет']] };
    const sprav = ({ tab = 0, q = '', sel = null } = {}) => {
      const s = SPR.find(x => x[0] === sel), sub = s ? `${s[1]} (${s[2]})` : '&nbsp;';
      const tb = ['ТОВАРЫ', 'ПАРТИИ'].map((n, i) => `<span data-k="sp:tab${i}" style="padding:8px 13px 9px;font-size:12.5px;letter-spacing:.7px;${i === tab ? 'color:#3970D2;border-bottom:2px solid #3970D2' : 'color:#6B7280'}">${n}</span>`).join('');
      const kn = (k, n) => `<span class="vb" data-k="${k}" style="height:31px;padding:0 16px;font-weight:500"><b style="font-size:17px;font-weight:400;margin-right:2px">+</b>${n}</span>`;
      let tana;
      if (tab === 0) {
        const L = q ? SPR.filter(x => x[1].toLowerCase().includes(q.toLowerCase())) : KAT.map(x => [x[0], x[1], x[2]]), st = (n, k) => `${n}<span style="float:right;font-weight:400">↑ ${k}</span>`;
        tana = `<div style="display:flex;gap:10px;margin-top:8px"><span class="vi ${q ? '' : 'ph'}" data-k="sp:q" style="flex:1;height:32px">${q || 'Поиск (F2)'}${I.lupa()}</span>${kn('sp:yangi', 'Создать товар')}</div>
          <div style="position:relative;height:406px;margin-top:10px;border:1px solid #E3E6EB;overflow:hidden">${jad([{ k: 'no', n: '№', w: 30, a: 'c' }, { k: 'rd', n: '', w: 28, a: 'c' }, { k: 'nom', n: st('Наименование', 1), w: 704 }, { k: 'ich', n: st('Производитель', 2), w: 158 }],
            L.map(x => ({ id: String(x[0]), cls: x[0] === sel ? 'sel' : '', c: { rd: `<span class="rd2 ${x[0] === sel ? 'on ak' : ''}" data-k="sp:rd:${x[0]}"></span>`, nom: x[1], ich: x[2] } })), { p: 'sp:', rh: 21 })}${ftr(L.length)}</div>`;
      } else {
        const cols = [{ k: 'no', n: '№', w: 29, a: 'c' }, { k: 'ck', n: CK(false), w: 26, a: 'c' }, { k: 'pt', n: 'Партия', w: 52 }, { k: 'ser', n: 'Серия', w: 48 }, { k: 'srok', n: 'Срок годности', w: 80 }, { k: 'd', n: 'Кол-во по программе', w: 118, a: 'n', t: 'cy' }, { k: 'x', n: 'Покупная цена с НДС', w: 113, a: 'n', t: 'ye' }, { k: 'nds', n: 'Ставка НДС %', w: 79, a: 'n' }, { k: 'r', n: 'Розничная цена', w: 84, a: 'n', t: 'cy' }, { k: 'post', n: 'Поставщик', w: 218 }, { k: 'br', n: 'Бронь', w: 74 }];
        tana = `<div style="display:flex;gap:10px;margin-top:8px"><span class="vi ph" style="flex:1;height:32px">Поиск (F4)${I.lupa()}</span>${kn('sp:dobP', 'Добавить партию')}</div>
          <div style="position:relative;height:406px;margin-top:10px;border:1px solid #E3E6EB;overflow:hidden">${jad(cols, (SPT[sel] || []).map((x, i) => ({ id: 'p' + i, c: { ck: CK(false), ...Object.fromEntries(['pt', 'ser', 'srok', 'd', 'x', 'nds', 'r', 'post', 'br'].map((k, j) => [k, x[j]])) } })), { p: 'spp:', rh: 21 })}${ftr((SPT[sel] || []).length)}</div>`;
      }
      oyna(`<div style="font-size:17px">Добавить товар из справочника</div><span class="iv-x" style="right:19px;top:14px">${I.x()}</span><div style="display:flex;margin-top:22px;border-bottom:1px solid #EEF0F3">${tb}</div>
        <div style="font-size:11px;color:#4B5563;margin-top:10px" data-k="sp:sub">${sub}</div>${tana}
        <div style="position:absolute;left:0;right:0;bottom:30px;display:flex;justify-content:center"><span class="vb" style="width:192px;height:30px" data-k="${tab ? 'sp:dob' : 'sp:dalee'}">${tab ? 'Добавить' : 'Далее'}</span></div>`, 'width:960px;height:640px;padding:19px 19px 0');
    };
    const partiyaF = sel => { const s = SPR.find(x => x[0] === sel) || SPR[1], m = (l, v, k, o = '') => `<div><div class="vl" style="font-size:11px;color:#6B7280;display:flex">${l}${o}</div><div class="vi" data-k="${k}" style="height:31px;justify-content:flex-end;border-color:#C4C9D1">${v}</div></div>`;
      oyna(`<div style="font-size:16px">Добавить партию</div><span class="iv-x" style="right:19px;top:14px">${I.x()}</span>
        <div style="font-size:11.5px;font-weight:700;color:#4B5563;margin-top:40px" data-k="pf:nom">${s[1]}</div><div style="font-size:11px;color:#6B7280;margin-top:5px">${s[2]}</div>
        <div style="display:flex;gap:9px;align-items:center;font-size:13px;color:#4B5563;margin-top:17px"><span class="ivck" style="width:12px;height:12px;border-width:1.5px;border-color:#6B7280"></span>Автозаполнение${S('<g stroke="#3970D2" stroke-width="2.4"><path d="M19.5 10A8 8 0 0 0 5 7.5M4.5 14A8 8 0 0 0 19 16.5"/><path d="M5 3.5v4h4M19 20.5v-4h-4"/></g>', 17)}</div>
        <div data-k="pf:maydon" style="display:grid;grid-template-columns:1fr 1fr;gap:10px 8px;margin-top:12px">${m('Ставка НДС %', 12, 'pf:nds')}${m('Покупная цена с НДС (без скидки)', '', 'pf:x0')}${m('Скидка %', 0, 'pf:sk')}${m('Покупная цена с НДС (со скидкой)', '', 'pf:x')}${m('Наценка %', 0, 'pf:nc')}${m('Розничная цена', '', 'pf:r', '<span style="margin-left:auto;color:#3970D2">округлить</span>')}${m('Серия', '', 'pf:ser')}${m('Срок годности', '<i style="font:italic 15px Georgia;margin-right:5px">i</i>', 'pf:srok')}</div>
        <div class="vl" style="font-size:11px;color:#6B7280;margin-top:10px">Примечание</div><div class="vi" style="height:48px;border-color:#C4C9D1"></div>
        <div style="display:flex;justify-content:center;gap:13px;margin-top:14px"><span class="vb rd" style="width:126px;font-weight:600;font-size:12.5px">Отменить</span><span class="vb" style="width:126px;font-weight:600;font-size:12.5px" data-k="pf:prim">Применить</span></div>`, 'width:449px;height:522px;padding:19px 19px 0');
    };
    A.iv = { T, jami, royxat: yangi => { mal = { yangi }; A.och('invent2'); }, forma, hujjat, podbor, pereprov, vvod, yakun, aktiv, sprav, partiyaF, spisanie: () => A.och('inv2Spis'), postuplenie: () => A.och('postuplenie'), k: s => [...A.app.querySelectorAll(`[data-k="${s}"]`)] };
    return A.iv;
  };
})();
