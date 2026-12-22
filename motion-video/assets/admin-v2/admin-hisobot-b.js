// Admin simulyatsiyasi — 4-modul «Отчеты» (B qism: 4.7, 4.10, 4.11): «4. Отчет по кассирам», «16. Денежный поток филиалов» (+ «Добавить»),
//   «20. Ключевые показатели аптек», «30. Контроль рисков списания товаров по срокам годности», «Дополнительный отчет» → «Оборачиваемость» / «Оборачиваемость сводный» jadvali.
// Etalon (haqiqiy Admin 1.1.7, 1366×768 @2x): oson-kassa-kurs/admin/etalon/a4-r04*, a4-r16*, a4-r20*, a4-r30*, a4-dop-oborach*.png (+ dom/*.html — ustunlar, maydonlar).
// O'lcham: etalon CSS px ×0,82 (admin-hisobot.js dagi kabi). Yordamchilar — AdminSim.HB (admin-hisobot.js oxiridagi umumiy ilgak).
// Test bazasida ma'lumot yo'q (jadvallar bo'sh) — qatorlar nusxadagi cheklardan va namuna yozuvlardan (D ga yozilmaydi).
// Video uchun: A.ks (4), A.pul (16, dob()), A.kp (20), A.ob (Оборачиваемость: jadval, namuna()), A.rk (30) — { filtr, F, jadval, qator, th, ustun }.
(function () {
  const U = AdminSim.HB; if (!U) return;
  const { dot, S0, st, oyOldin, jadval, tanlov, sanaF, belgiF, yopDd, qidB, syB, ftB, exB, obB, bar, davr, num, fBtn, trN, thE, ustE, chD, filR, xash, CB } = U;
  const pad2 = n => String(n).padStart(2, '0');
  const kq = (s, n) => AdminData.kunQosh(s, n);
  const TT = A => A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.id);
  const TL = U.TL || (() => window.SIM_TALABA === true);

  const css = document.createElement('style');
  css.textContent = `
.ad .hb-hd-btn { height:32px; padding:0 18px; border-radius:3px; background:#2F6BCE; color:#fff; font-size:12.5px; letter-spacing:.8px; display:inline-flex; align-items:center; cursor:pointer; }
.ad .hb-ex.off { color:#A0A4AA; border-color:#B9BDC2; background:#ECEEF0; }
.ad table.hb td .hb-del { line-height:0; display:inline-block; vertical-align:middle; cursor:pointer; }
.ad .hb-rk-tabs { position:absolute; left:6px; top:4px; height:40px; display:flex; }
.ad .hb-rk-tabs span { padding:12px 14px 0; font-size:12px; letter-spacing:1px; color:#666; }
.ad .hb-rk-tabs span.on { color:#3873D3; border-bottom:2px solid #3873D3; }
.ad .hb-osel { position:relative; width:130px; height:34px; border:1px solid #9E9E9E; border-radius:3px; display:flex; align-items:center; padding:0 9px; font-size:12.5px; background:#fff; }
.ad .hb-osel label { position:absolute; left:7px; top:-8px; font-size:9.5px; color:#616161; background:#F4F5F7; padding:0 2px; line-height:12px; }
.ad .hb-osel svg { position:absolute; right:9px; top:12px; }
.ad table.hb td.qz { background:#FFC7CE !important; }
.ad .hb-row2 { display:flex; gap:12px; } .ad .hb-row2 > * { flex:1; }`;
  document.head.appendChild(css);
  const TRI = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#616161"/></svg>';
  const DEL = '<span class="hb-del"><svg width="15" height="17" viewBox="0 0 24 24"><path fill="#E0102F" d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"/></svg></span>';
  const hdBtn = (A, matn, fn) => { const b = A.h('span', 'hb-hd-btn', A.esc(matn)); b.onclick = fn; return b; };
  // ochiluvchi ro'yxat oyna chegarasida kesilmasin (asl Vuetify menyusi body ga chiziladi)
  const ochiq = md => { md.el.style.overflow = 'visible'; md.el.querySelector('.mb').style.overflow = 'visible'; };
  const filM = A => TT(A).map(f => [f, A.filial(f).nom]);
  const KAS = ['kassir', 'farm1', 'farm2', 'farm3'];

  // ======================= 4. ОТЧЕТ ПО КАССИРАМ =======================
  // qator — bitta filial × kassir × kun × tur («Розничная продажа» / «Возврат от клиента»); to'lov turlari — namuna taqsimot; «Оплата без наличными» = naqd puldan boshqa (karta, ilovalar) jami
  function tolov(z) { const h = xash(z.f + z.kas + z.sana); const ul = [['uzc', .19 + (h % 5) / 100], ['humo', .13 + (h % 3) / 100], ['click', .09], ['payme', .07 + (h % 4) / 100], ['uzum', .03]];
    let q = z.s; z.tl = {}; ul.forEach(([k, u]) => { const v = Math.round(z.s * u / 100) * 100; z.tl[k] = v; q -= v; }); z.tl.nal = q; z.tl.bn = z.tl.uzc + z.tl.humo + z.tl.click + z.tl.payme + z.tl.uzum; }   // 05.12 (Humoyun 4.11): naqdsiz = karta + Click/Payme/Uzum/onlayn — faqat UZCARD+HUMO emas
  function ksRows(A) {
    const S = A.hb.ks; const m = {};
    chD(A, S.dan, S.po, S.fil).forEach(([c, i]) => { if (S.kas.length && !S.kas.includes(c.kassir)) return;
      const k = [c.filial, c.kassir, c.sana].join('|'); const z = m[k] || (m[k] = { f: c.filial, kas: c.kassir, sana: c.sana, tur: 'Розничная продажа', n: 0, poz: 0, s: 0, sk: 0, oxir: 0, soat: 0 });
      z.n++; z.poz += c.qatorlar.length; z.s += c.qatorlar.reduce((a, q) => a + q.summa, 0); if (c.soat >= z.soat) { z.soat = c.soat; z.oxir = i; } });
    const rows = [];
    Object.values(m).forEach(z => { const h = xash(z.f + z.kas + z.sana); z.sk = h % 4 === 0 ? 5000 + (h % 5) * 1000 : 0; z.s -= z.sk; rows.push(z);
      if (h % 9 === 0) rows.push({ f: z.f, kas: z.kas, sana: z.sana, tur: 'Возврат от клиента', n: 1, poz: 1, s: -(12000 + (h % 7) * 3000), sk: 0, oxir: z.oxir, soat: z.soat, qayt: true }); });
    rows.forEach(z => { tolov(z); if (z.qayt) z.tl = { nal: z.s, uzc: 0, humo: 0, click: 0, payme: 0, uzum: 0, bn: 0 }; z.nds = Math.round(z.s * 12 / 112); z.ball = z.qayt ? 0 : Math.round(z.s / 1000);
      z.smena = 300 + (xash(z.f + z.sana) % 60) + (KAS.indexOf(z.kas) + 1) * 100; });
    const turT = S.tur.length ? rows.filter(z => S.tur.includes(z.tur)) : rows;
    return turT.filter(z => !S.q || (A.filial(z.f).nom || '').toLowerCase().includes(S.q) || z.kas.includes(S.q))
      .sort((a, b) => b.sana.localeCompare(a.sana) || a.f.localeCompare(b.f) || KAS.indexOf(a.kas) - KAS.indexOf(b.kas) || (a.qayt ? 1 : 0) - (b.qayt ? 1 : 0));
  }
  AdminSim.sahifa('otchet-kassir', (A, bd) => {
    const { h } = A; const S = st(A, 'ks', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], kas: [], tur: [], q: '' })); A.toliq(true);
    const ex = exB(A); ex.classList.add('off');
    A.sarlavha('Отчет по кассирам', { orqaga: () => A.och('otchet'), tugmalar: [ex] });
    // asboblar (etalon a4-r04): Поиск (F2) · Обновить · Фильтр
    bd.appendChild(bar(A, [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(ksRows(A)); }), obB(A, () => jd.qayta(ksRows(A))), ftB(A, filtr)]));
    const tl = k => z => z.tl[k] || 0, nol = () => 0;
    const jd = jadval(A, { key: 'ks', thL: true, cb: false, rows: ksRows(A), jami: true, ust: [
      { n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 200 }, { n: 'Кем создан', k: z => z.kas, w: 74 }, { n: 'Дата', k: z => A.sana(z.sana), w: 80 },
      { n: 'Тип', k: z => z.tur, w: 128 }, { n: 'Смена', k: z => z.smena, w: 46, o: 'n' },
      num('Чеки', z => z.n, 57), { n: 'Позиций', k: z => z.poz, o: 'n', w: 57 }, num('Сумма скидки', z => z.sk, 86), num('Сумма розничная cо скидкой', z => z.s, 151), num('Сумма НДС', z => z.nds, 79),
      { n: 'Последний чек', k: z => A.sana(z.sana) + ' ' + pad2(z.soat) + ':' + pad2((z.oxir * 7) % 60), w: 108 },
      num('Оплата наличными', tl('nal')), num('Платежная страховая компания', nol), num('Оплата без наличными', tl('bn')), num('UZCARD', tl('uzc')), num('HUMO', tl('humo')),
      num('Кредит', nol), num('Online', nol), num('Payme', tl('payme')), num('CLICK', tl('click')), num('UZUM', tl('uzum')), num('UDS', nol), num('Балл', z => z.ball, 66), num('XAZNA', nol), num('Единый QR', nol),
      { n: '', k: () => '', w: 26 }] });
    jd.style.top = '46px'; bd.appendChild(jd);
    const tw = () => jd.querySelector('.tw');
    A.ks = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), jami: () => jd.querySelector('tr.jm'),
      qaytQ: () => { const i = jd.rows.findIndex(z => z.qayt); return i < 0 ? null : trN(jd)(i + 1); }, sur: nom => { const th = thE(jd)(nom); if (th) tw().scrollLeft = Math.max(0, th.offsetLeft - 520); } };
    // «Фильтр» (etalon a4-r04-filtr, 600 px): Дата с (+ Сегодня) · По · Филиалы · Кем создан | Тип · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil), sk = new Set(S.kas), su = new Set(S.tur);
      t.appendChild(davr(A, S, F, 'Дата с')); t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), sf));
      const r2 = h('div', 'hb-2'); r2.append(F.kas = tanlov(A, 'Кем создан', A.D.xodimlar.map(x => [x, x]), sk), F.tur = tanlov(A, 'Тип', [['Розничная продажа', 'Розничная продажа'], ['Возврат от клиента', 'Возврат от клиента']], su));
      r2.style.marginTop = '18px'; t.appendChild(r2);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: [], kas: [], tur: [] }); jd.qayta(ksRows(A)); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf], kas: [...sk], tur: [...su] }); jd.qayta(ksRows(A)); }]] });
      md.el.classList.add('hb-md'); ochiq(md); yopDd(md.el); A.ks.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 20. КЛЮЧЕВЫЕ ПОКАЗАТЕЛИ АПТЕК =======================
  // qator — filial: Чеки, Количество товаров (cheklardagi qatorlar), Заполняемость = tovarlar ÷ cheklar, Сумма розничная, Средний чек = summa ÷ cheklar.
  // Namuna (4.11 t9–t10): Аптека №1 — 100 chek, 250 tovar, 5 000 000 so'm (kassirlar bo'yicha bo'lingan: KP_NAM)
  const KP_NAM = { kassir: [30, 72, 1520000], farm1: [25, 66, 1310000], farm2: [24, 58, 1150000], farm3: [21, 54, 1020000] };
  function kpRows(A) {
    const S = A.hb.kp; const fl = S.fil.length ? S.fil : TT(A); const m = {};
    fl.filter(f => A.filial(f).tur === 'ТТ').forEach(f => { m[f] = { f, n: 0, t: 0, s: 0 }; });
    chD(A, S.dan, S.po, fl).forEach(([c]) => { const z = m[c.filial]; if (!z || (S.kas.length && !S.kas.includes(c.kassir))) return; z.n++; z.t += c.qatorlar.length; z.s += c.qatorlar.reduce((a, q) => a + q.summa, 0); });
    if (m.f2) { const ks = S.kas.length ? S.kas : KAS; const z = m.f2; z.n = 0; z.t = 0; z.s = 0; z.nam = true;
      ks.forEach(k => { const v = KP_NAM[k]; if (v) { z.n += v[0]; z.t += v[1]; z.s += v[2]; } }); }
    return Object.values(m).map(z => { z.zp = z.n ? z.t / z.n : 0; z.o = z.n ? z.s / z.n : 0; return z; }).sort((a, b) => a.s - b.s);
  }
  AdminSim.sahifa('otchet-kpi', (A, bd) => {
    const { h } = A; const S = st(A, 'kp', () => ({ dan: kq(A.D.bugun, -30), po: A.D.bugun, fil: [], kas: [] })); A.toliq(true);
    A.sarlavha('Ключевые показатели аптек', { orqaga: () => A.och('otchet'), tugmalar: [syB(A, () => jd.qayta(kpRows(A))), ftB(A, filtr), exB(A)] });
    const sm = (f, d) => r => dot(f(r), d);
    const jd = jadval(A, { key: 'kp', thL: true, cb: false, rows: kpRows(A), jami: true, sel: (z, i) => i === 0, ust: [
      { n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 246 },
      num('Чеки', z => z.n, 65), num('Количество товаров', z => z.t, 225), num('Заполняемость', z => z.zp, 175, { jm: r => { const n = r.reduce((s, z) => s + z.n, 0); return dot(n ? r.reduce((s, z) => s + z.t, 0) / n : 0); } }),
      num('Сумма розничная', z => z.s, 198, { so: 1, sd: '↑' }), num('Средний чек', z => z.o, 144, { jm: r => { const n = r.reduce((s, z) => s + z.n, 0); return dot(n ? r.reduce((s, z) => s + z.s, 0) / n : 0); } })],
      stk: { w: 34, k: () => '' } });
    bd.appendChild(jd);
    A.kp = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), namuna: () => { const i = jd.rows.findIndex(z => z.nam); return i < 0 ? null : trN(jd)(i + 1); } };
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil), sk = new Set(S.kas);
      t.appendChild(davr(A, S, F, 'Дата с')); t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), sf));
      const r2 = h('div', 'hb-2'); r2.style.marginTop = '18px'; r2.append(F.kas = tanlov(A, 'Кем создан', A.D.xodimlar.map(x => [x, x]), sk, { multi: false }), h('div')); t.appendChild(r2);   // etalon a4-r20-filtr: «Кем создан» yarim kenglikda; 05.12 (Humoyun 4.11): asl Admin'da galochkasiz (bitta tanlov)
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: kq(A.D.bugun, -30), po: A.D.bugun, fil: [], kas: [] }); jd.qayta(kpRows(A)); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf], kas: [...sk] }); jd.qayta(kpRows(A)); }]] });
      md.el.classList.add('hb-md'); ochiq(md); yopDd(md.el); A.kp.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 16. ДЕНЕЖНЫЙ ПОТОК ФИЛИАЛОВ =======================
  // yozuv — kassadagi (POS) yoki admin paneldagi (Web) pul operatsiyasi. «Тип» — etalon a4-r16-dobavit-tip: Инкассация / Прочие приходы / Прочие расходы.
  // Namuna (D ga yozilmaydi): kuryerga 50 000 (4.7 t6), Web — 500 000 (admin-hisobot.js RASX dagi Аптека №1 xarajati bilan bir xil kun).
  // «Учитывать оплата поставщикам» yoqilsa — «Оплата поставщикам» yozuvlari qo'shiladi (ETALONSIZ: test bazada bunday yozuv yo'q; tur nomi — D.md 16).
  const PUL = [
    { k: 'K', f: 'f3', m: 'POS', r: 'P-0412', d: 0, tur: 'Прочие расходы', sm: 512, kir: 0, chq: 50000, iz: 'Kuryerga — dori yetkazish', to: 'Наличные', vq: '14:20', kim: 'kassir' },
    { f: 'f2', m: 'POS', r: 'P-0411', d: 0, tur: 'Прочие приходы', sm: 418, kir: 100000, chq: 0, iz: 'Kassaga mayda pul', to: 'Наличные', vq: '08:05', kim: 'farm1' },
    { f: 'f4', m: 'POS', r: 'P-0409', d: -1, tur: 'Инкассация', sm: 610, kir: 0, chq: 1200000, iz: 'Inkassatsiya', to: 'Наличные', vq: '20:40', kim: 'farm2' },
    { k: 'WB', f: 'f2', m: 'Web', r: 'W-0002', d: -2, tur: 'Прочие расходы', sm: 0, kir: 0, chq: 500000, iz: "Ijara to'lovi", to: 'Наличные', vq: '12:13', kim: 'apteka' },
    { f: 'f3', m: 'POS', r: 'P-0405', d: -3, tur: 'Прочие расходы', sm: 509, kir: 0, chq: 35000, iz: "Suv va xo'jalik mollari", to: 'Наличные', vq: '11:02', kim: 'farm3' },
    { f: 'f2', m: 'POS', r: 'P-0402', d: -3, tur: 'Прочие приходы', sm: 415, kir: 20000, chq: 0, iz: 'Kassaga qaytarildi', to: 'Наличные', vq: '17:45', kim: 'kassir' },
    { k: 'WB1', f: 'f2', m: 'Web', r: 'W-0001', d: -6, tur: 'Прочие расходы', sm: 0, kir: 0, chq: 85000, iz: "Kommunal to'lov", to: 'Наличные', vq: '10:30', kim: 'apteka' }];
  const PUL_POST = [
    { k: 'OP', f: 'f0', m: 'Web', r: 'OP-0031', d: -1, tur: 'Оплата поставщикам', sm: 0, kir: 0, chq: 2000000, iz: 'Фарм Альянс', to: 'Перечисление', vq: '15:10', kim: 'apteka' },
    { f: 'f0', m: 'Web', r: 'OP-0030', d: -3, tur: 'Оплата поставщикам', sm: 0, kir: 0, chq: 750000, iz: 'Медлайн Дистрибьюшн', to: 'Перечисление', vq: '09:50', kim: 'apteka' }];
  const oyB = A => A.D.bugun.slice(0, 8) + '01';
  const pulDan = A => { const b = oyB(A), m = kq(A.D.bugun, -3); return b < m ? b : m; };   // etalon: oy boshi (oy boshida namuna ko'rinsin — kamida 3 kun)
  // o'quvchi rejimi — yozuvlar haqiqiy ma'lumotdan:
  //   POS — A.D.kassaPul (kassa «Денежный поток» → Приход/Расход, «Синхронизация» dan keyin; sim-ombor.js): { id, filial, smena, sana, vaqt, kim, tur:'prixod'|'rasxod'|'post'|'kredit', vid, tip, summa, opis }
  //   Web — A.D.pulOqim («Добавить» shu yerga yozadi; bo'lmasa PUL namunasidagi ikki Web yozuvdan sanasi qotirilib boshlanadi; holat ham shu yerga qo'shadi — AdminSim.pulQosh):
  //     [{ id, f, m:'Web'|'POS', r, sana:'YYYY-MM-DD', vq:'HH:MM', tur:'Инкассация'|'Прочие приходы'|'Прочие расходы', sm, kir, chq, iz, to:'Наличные'|'Безналичные', kim }]
  //   «Учитывать оплата поставщикам» — A.D.tolovlar («Оплата поставщикам» sahifasi) va kassadagi «Оплата поставщикам» (kassaPul, tur 'post').
  AdminSim.pulOqim = A => { const D = A.D; if (!Array.isArray(D.pulOqim)) D.pulOqim = PUL.filter(z => z.m === 'Web').map((z, i) => Object.assign({}, z, { id: 'po' + (i + 1), k: undefined, sana: kq(D.bugun, z.d), d: undefined })); return D.pulOqim; };
  const POS_TUR = p => p.tip && /Инкасс/.test(p.tip) ? 'Инкассация' : p.tur === 'prixod' ? 'Прочие приходы' : 'Прочие расходы';
  const kassaPul = (A, post) => (A.D.kassaPul || []).filter(p => p.tur === 'prixod' || p.tur === 'rasxod' || (post && p.tur === 'post')).map((p, i) => ({ id: 'kp:' + p.id, f: p.filial, m: 'POS',
    r: 'P-' + String(400 + i + 1).padStart(4, '0'), sana: p.sana, vq: String(p.vaqt || '').slice(0, 5), tur: p.tur === 'post' ? 'Оплата поставщикам' : POS_TUR(p), sm: p.smena || '',
    kir: p.tur === 'prixod' ? p.summa : 0, chq: p.tur === 'prixod' ? 0 : p.summa, iz: p.opis || p.tip || '', to: p.vid || 'Наличные', kim: p.kim || 'kassir', pos: true }));
  AdminSim.pulQosh = (A, o) => { const L = AdminSim.pulOqim(A); const web = (o.m || 'POS') === 'Web'; const n = L.filter(z => z.m === (web ? 'Web' : 'POS')).length + 1;
    const z = Object.assign({ id: 'po' + Date.now() % 1e8 + L.length, m: 'POS', r: (web ? 'W-' : 'P-') + String(n + (web ? 2 : 412)).padStart(4, '0'), sana: A.D.bugun, vq: new Date().toTimeString().slice(0, 5),
      tur: 'Прочие расходы', sm: web ? 0 : 1, kir: 0, chq: 0, iz: '', to: 'Наличные', kim: web ? 'apteka' : 'kassir' }, o); L.push(z); return z; };
  function pulRows(A) {
    const S = A.hb.pul; const po = S.po || A.D.bugun;
    const post = () => TL() ? (A.D.tolovlar || []).map(x => ({ id: 'op' + x.raqam, f: x.filial || 'f0', m: 'Web', r: 'OP-' + String(x.raqam).padStart(4, '0'), sana: x.sana, tur: 'Оплата поставщикам', sm: 0, kir: 0, chq: x.summa,
      iz: (A.post(x.post) || {}).nom || '', to: x.tur || 'Перечисление', vq: String(x.vaqt || '').slice(11, 16) || '12:00', kim: x.kim || 'apteka', tolov: true })) : PUL_POST;
    return (TL() ? kassaPul(A, S.post).concat(AdminSim.pulOqim(A)) : PUL).concat(S.post ? post() : []).map(z => Object.assign({}, z, { sana: z.sana || kq(A.D.bugun, z.d) }))
      .filter(z => z.sana >= S.dan && z.sana <= po && (!S.fil.length || S.fil.includes(z.f)) && (!S.pol.length || S.pol.includes(z.kim))
        && (!S.q || [A.filial(z.f).nom, z.r, z.iz, z.tur].join(' ').toLowerCase().includes(S.q)))
      .sort((a, b) => b.sana.localeCompare(a.sana) || b.vq.localeCompare(a.vq));
  }
  AdminSim.sahifa('otchet-pul', (A, bd) => {
    const { h } = A; const S = st(A, 'pul', () => ({ dan: pulDan(A), po: '', fil: [], pol: [], post: false, q: '' })); A.toliq(true);
    const qd = qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }); qd.style.borderColor = 'transparent';
    const dob = hdBtn(A, 'Добавить', () => dobOyna());
    A.sarlavha('Денежный поток филиалов', { orqaga: () => A.och('otchet'), tugmalar: [dob, qd, syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const jd = jadval(A, { key: 'pul', thL: true, cb: false, rows: pulRows(A), jami: true, sel: (z, i) => i === 0, ust: [
      { n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 110 }, { n: 'Источник', k: z => z.m, w: 56 }, { n: 'Номер', k: z => z.r, w: 60 }, { n: 'Дата', k: z => A.sana(z.sana), w: 80 },
      { n: 'Тип', k: z => z.tur, w: 128 }, { n: 'Смена', k: z => z.sm, w: 40, o: 'n' }, num('Сумма входящая', z => z.kir, 98), num('Сумма исходящая', z => z.chq, 98),
      { n: 'Примечание', k: z => A.esc(z.iz), w: 170 }, { n: 'Тип оплаты', k: z => z.to, w: 98, so: 1 }, { n: 'Дата создания', k: z => A.sana(z.sana) + ' ' + z.vq, w: 108 }, { n: 'Кем создан', k: z => z.kim, w: 52 }],
      stk: { w: 30, k: z => z.m === 'Web' && !z.tolov && !z.pos ? DEL : '' } });
    jd.querySelectorAll('td.stk').forEach(td => { td.style.textAlign = 'center'; td.style.paddingRight = '0'; });
    bd.appendChild(jd);
    // o'quvchi rejimi: 🗑 (faqat Web — admin paneldan qo'shilgan yozuv; POS — kassadagi yozuv o'chirilmaydi) → tasdiq → o'chiriladi.
    //   Tasdiq oynasi matni — TAXMIN (asl «Денежный поток» o'chirish oynasi surati yo'q; «Доп. функции → Скидка» dagi «Уведомление об удалении» oynasidek)
    const delUla = () => { if (!TL()) return; [...jd.querySelectorAll('tbody tr.r')].forEach((tr, i) => { const z = jd.rows[i], b = tr.querySelector('.hb-del'); if (!b || !z || !z.id) return;
      b.onclick = e => { e.stopPropagation(); A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
        A.D.pulOqim = AdminSim.pulOqim(A).filter(x => x.id !== z.id); A.saqla(); A.xabar('Успешно'); qayta(); }]] }); }; }); };
    const qayta = () => { jd.qayta(pulRows(A)); delUla(); };
    delUla();
    const qk = k => { const i = jd.rows.findIndex(z => z.k === k); return i < 0 ? null : trN(jd)(i + 1); };
    A.pul = { filtr, dob: () => dobOyna(), dobB: dob, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), qk, tur: t => { const i = jd.rows.findIndex(z => z.tur === t); return i < 0 ? null : trN(jd)(i + 1); },
      del: k => { const tr = qk(k); return tr && tr.querySelector('.hb-del'); } };
    // «Фильтр» (etalon a4-r16-filtr, 600 px): Филиал | Пользователь · Дата с (+ Сегодня) | По · Учитывать оплата поставщикам · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil), sp = new Set(S.pol);
      const r1 = h('div', 'hb-2'); r1.style.marginBottom = '18px'; r1.append(F.fil = tanlov(A, 'Филиал', filR(A), sf), F.pol = tanlov(A, 'Пользователь', A.D.xodimlar.map(x => [x, x]), sp)); t.appendChild(r1);
      t.appendChild(davr(A, S, F, 'Дата с')); F.bug = F.dan.querySelector('.hb-bug'); F.post = belgiF(A, 'Учитывать оплата поставщикам', S.post); t.appendChild(F.post);
      if (window.SIM_ASL) { t.innerHTML = ''; const q1 = h('div', 'hb-2 bg'), q2 = h('div', 'hb-2'); q1.append(F.pol, F.dan); q2.append(F.po, h('div')); t.append(F.fil, q1, q2, F.post); }
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: pulDan(A), po: '', fil: [], pol: [], post: false }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || '', fil: [...sf], pol: [...sp], post: F.post.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); ochiq(md); yopDd(md.el); A.pul.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
    // «Добавить» → «Денежный поток филиалов | Новый» (etalon a4-r16-dobavit, 650 px): Филиалы · Тип оплаты | Тип · Дата | Сумма · Примечание · Сохранить.
    // Simulyatsiyada saqlanmaydi (video: oyna ko'rsatiladi va ✕ bilan yopiladi)
    function dobOyna() {
      const t = h('div'); const F = {};
      const tnF = new Set(), tnO = new Set(), tnT = new Set();
      t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), tnF, { multi: false }));
      const r1 = h('div', 'hb-row2'); r1.style.marginTop = '18px'; r1.append(F.to = tanlov(A, 'Тип оплаты', [['nal', 'Наличные'], ['bn', 'Безналичные']], tnO, { multi: false }),
        F.tur = tanlov(A, 'Тип', [['ink', 'Инкассация'], ['pp', 'Прочие приходы'], ['pr', 'Прочие расходы']], tnT, { multi: false })); t.appendChild(r1);
      const r2 = h('div', 'hb-row2'); r2.style.marginTop = '18px'; F.sana = sanaF(A, 'Дата', A.D.bugun);
      F.sum = h('div', 'hb-fl', '<label>Сумма</label><div class="hb-in"><input></div>'); r2.append(F.sana, F.sum); t.appendChild(r2);
      F.iz = h('div', 'hb-fl', '<label>Примечание</label><div class="hb-in" style="height:62px;align-items:flex-start;padding-top:6px"><textarea style="border:none;outline:none;width:100%;height:100%;resize:none;font:inherit;background:transparent"></textarea></div>');
      F.iz.style.marginTop = '8px'; t.appendChild(F.iz);
      const md = A.modal('Денежный поток филиалов', t, { w: 533, tugmalar: [['Сохранить', '', () => {
        if (!TL()) { A.xabar('Simulyatsiyada yozuv saqlanmaydi', 'w'); return false; }
        // o'quvchi rejimi: Web yozuv saqlanadi (majburiy maydonlar — TAXMIN: Филиалы, Тип, Сумма)
        const fil = [...tnF][0], tur = { ink: 'Инкассация', pp: 'Прочие приходы', pr: 'Прочие расходы' }[[...tnT][0]], sm = parseFloat(String(F.sum.querySelector('input').value).replace(/\s/g, '').replace(',', '.')) || 0;
        if (!fil || !tur || !(sm > 0)) { A.xabar('Заполните обязательные поля', 'e'); return false; }
        AdminSim.pulQosh(A, { f: fil, m: 'Web', tur, kir: tur === 'Прочие приходы' ? sm : 0, chq: tur === 'Прочие приходы' ? 0 : sm, sana: F.sana.iso || A.D.bugun, to: [...tnO][0] === 'bn' ? 'Безналичные' : 'Наличные',
          iz: F.iz.querySelector('textarea').value, kim: A.D.foydalanuvchi || 'apteka' });
        A.saqla(); A.xabar('Успешно'); qayta(); }]] });
      md.el.classList.add('hb-md'); ochiq(md); yopDd(md.el);
      md.el.querySelector('.mh span').innerHTML = `Денежный поток филиалов <span style="margin-left:4px;color:#1F2937">|</span><small>Новый</small>`;
      const mf = md.el.querySelector('.mf'); mf.style.justifyContent = 'center'; mf.style.paddingTop = '34px'; const sb = mf.querySelector('.btn'); sb.style.width = '235px'; sb.style.height = '29px';
      F.inp = F.fil.querySelector('.hb-in'); F.inp.classList.add('fk');
      A.pul.D = Object.assign({ el: md.el, yop: md.yop, x: md.el.querySelector('.mh .x'), btn: fBtn(md.el) }, F); return md;
    }
  });
  // ======================= «Дополнительный отчет» → «Аналитика склада» → «Оборачиваемость» / «Оборачиваемость сводный» (jadval) =======================
  // D.md 2.1.1–2.1.2: qator — filial × dori («сводный» — tanlangan filiallar qo'shilib, har dori bitta qator); davr — filtrdagi sana (bo'sh bo'lsa oxirgi 30 kun).
  //   по упаковке = Средние Остатки, упаковки × kunlar ÷ Продажи, упаковки; по сумме = Сред. остатки в закуп. ценах × kunlar ÷ Продажи в закупочных ценах;
  //   «Дни без продаж» — oxirgi sotuvdan beri (davrdan tashqari ham). Namuna (4.10 t8): Аптека №1 · OB_NAM — o'rtacha qoldiq 20, 30 kunda 10 sotilgan → 60 kun.
  const OB_NAM = { f: 'f2', nom: 'Лоратадин 10мг №10', sotQ: 10, sotS: 32000, ortQ: 20, ortS: 68000 };
  function obRows(A, svod) {
    const { D } = A; const S = A.hb.ob; const po = S.po || D.bugun, dan = S.dan || kq(po, -29);
    const kun = Math.round((new Date(po) - new Date(dan)) / 864e5) + 1; const fl = S.fil.length ? S.fil : TT(A);
    const m = {}; const key = (f, t) => svod ? t : f + '|' + t;
    D.partiyalar.forEach(p => { if (!fl.includes(p.filial) || A.filial(p.filial).tur !== 'ТТ') return; const k = key(p.filial, p.tovar);
      const z = m[k] || (m[k] = { f: p.filial, tovar: p.tovar, sotQ: 0, sotS: 0, ortQ: 0, ortS: 0, oxir: '' }); const u = p.dona / (p.qadoqdagi || 1); z.ortQ += u; z.ortS += u * p.xarid; });
    D.cheklar.forEach(c => { if (!fl.includes(c.filial)) return; c.qatorlar.forEach(q => { const z = m[key(c.filial, q.tovar)]; if (!z) return; if (c.sana > z.oxir && c.sana <= po) z.oxir = c.sana;
      if (c.sana >= dan && c.sana <= po) { z.sotQ += q.dona / (A.tovar(q.tovar).qadoq || 1); z.sotS += q.xarid; } }); });
    const nt = D.tovarlar.find(t => t.nom === OB_NAM.nom);
    let rows = Object.values(m);
    if (nt && !svod && fl.includes(OB_NAM.f)) { const z = m[key(OB_NAM.f, nt.id)]; if (z) Object.assign(z, { sotQ: OB_NAM.sotQ, sotS: OB_NAM.sotS, ortQ: OB_NAM.ortQ, ortS: OB_NAM.ortS, nam: true }); }
    rows.forEach(z => { z.t = A.tovar(z.tovar); z.obQ = z.sotQ ? z.ortQ * kun / z.sotQ : 0; z.obS = z.sotS ? z.ortS * kun / z.sotS : 0; z.dbp = z.oxir ? Math.round((new Date(D.bugun) - new Date(z.oxir)) / 864e5) : 400; });
    const ob = +S.obB || 0, db = +S.dbB || 0;
    rows = rows.filter(z => (!ob || z.obQ > ob) && (!db || z.dbp > db) && (!S.sot || z.sotQ > 0) && (!S.tov.length || S.tov.includes(z.tovar)) && (!S.ich.length || S.ich.includes(z.t.ich)));
    rows.kun = kun;
    return rows.sort((a, b) => (b.nam ? 1 : 0) - (a.nam ? 1 : 0) || b.obQ - a.obQ);
  }
  function obSahifa(svod) {
    return (A, bd) => {
      const S = st(A, 'ob', () => ({ dan: '', po: '', fil: [], tov: [], ich: [], obB: '', dbB: '', sot: false })); A.toliq(true);
      A.sarlavha(svod ? 'Оборачиваемость сводный' : 'Оборачиваемость', { orqaga: () => { A.och('otchet'); A.hbOtchet.tab(2); },
        // 07.12 etalon a4-dop-oborach-0712: Поиск (F2) · ⟳ · Фильтр · Экспорт EXCEL
        tugmalar: [svod ? null : qidB(A, 'Поиск (F2)', '', () => {}), syB(A, () => {}), ftB(A, () => TL() ? obFiltr(A, svod) : A.xabar('Фильтр: simulyatsiyada ochilmaydi', 'w')), exB(A)].filter(Boolean) });
      const rows = obRows(A, svod); const kunS = () => rows.kun;
      const f1 = v => dot(v, 1);
      const ust = (svod ? [{ n: 'Oson ID', k: z => dot(100000 + (xash(z.tovar) % 62000), 0), o: 'n', w: 60 }] : [{ n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 98 }]).concat([
        { n: 'Наименование', k: z => A.esc(z.t.nom), w: 200, cls: () => 'nm' }, { n: 'Производитель', k: z => A.esc(z.t.ich || ''), w: 120 },
        num('Продажи в закупочных ценах, сум', z => z.sotS, 112), num('Продажи, упаковки', z => z.sotQ, 86),
        num('Сред. остатки в закуп. ценах, сум', z => z.ortS, 112), num('Средние Остатки, упаковки', z => z.ortQ, 92),
        { n: 'Оборачиваемость, дни по упаковке', k: z => f1(z.obQ), o: 'n', w: 108, jm: r => { const s = r.reduce((a, z) => a + z.sotQ, 0); return f1(s ? r.reduce((a, z) => a + z.ortQ, 0) * kunS() / s : 0); } },
        { n: 'Оборачиваемость, дни по сумме', k: z => f1(z.obS), o: 'n', w: 108, jm: r => { const s = r.reduce((a, z) => a + z.sotS, 0); return f1(s ? r.reduce((a, z) => a + z.ortS, 0) * kunS() / s : 0); } },
        { n: 'Дата последней продажи', k: z => z.oxir ? A.sana(z.oxir) : '', w: 92 }, { n: 'Дни без продаж', k: z => z.dbp, o: 'n', w: 70 }]);
      const jd = jadval(A, { key: svod ? 'obs' : 'ob', thL: true, cb: false, rows, jami: true, ust });
      bd.appendChild(jd);
      A.ob = { jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), kun: kunS, namuna: () => { const i = jd.rows.findIndex(z => z.nam); return i < 0 ? null : trN(jd)(i + 1); },
        eski: () => { const i = jd.rows.findIndex(z => z.dbp > 90); return i < 0 ? null : trN(jd)(i + 1); } };
    };
  }
  // o'quvchi rejimi: jadvaldagi «Фильтр» — «Дополнительный отчет» dagi shu bandning filtr oynasini ochadi («Показать таблицу» jadvalni yangi filtr bilan qayta ochadi)
  function obFiltr(A, svod) {
    A.och('otchet'); A.hbOtchet.tab(2); const g = A.hbOtchet.guruh(1); if (g && !g.parentNode.classList.contains('op')) g.click();
    const b = A.hbOtchet.band(1, svod ? 2 : 1); if (b) b.click();
  }
  AdminSim.sahifa('otchet-oborach', obSahifa(false));
  AdminSim.sahifa('otchet-oborach-svod', obSahifa(true));
  // «Показать таблицу» (admin-hisobot.js dopFiltr) — «Оборачиваемость» bandlari uchun jadvalni ochadi (admin-hisobot.js ichini o'zgartirmasdan: A.och ilgagi)
  const OB_BAND = { 1: 'otchet-oborach', 2: 'otchet-oborach-svod' };
  const ulaDop = A => { if (A.joriy !== 'otchet' || !A.hbOtchet) return; Object.entries(OB_BAND).forEach(([bi, sah]) => { const b = A.hbOtchet.band(1, +bi); if (!b || b._ob) return; b._ob = true;
    b.addEventListener('click', () => { const F = A.hbDop; if (!F) return; const btn = [...F.el.querySelectorAll('.mf .btn')].find(x => x.textContent.trim() === 'Показать таблицу'); if (!btn) return; ochiq({ el: F.el });
      btn.onclick = () => { const S = st(A, 'ob', () => ({})); const g = l => F[l];
        Object.assign(S, { dan: (g('Дата с') || {}).iso || '', po: (g('Дата по') || {}).iso || '', fil: [], tov: [], ich: [], obB: '', dbB: '', sot: !!(g('Показать только с продажами') || {}).on });
        const tx = l => { const e = g(l); return e ? (e.querySelector('.tx') || {}).textContent || '' : ''; }; S.obB = tx('Оборачиваемость, больше'); S.dbB = tx('Дни без продаж, больше');
        if (TL()) { const fn = tx('Филиалы').split(', '); S.fil = A.D.filiallar.filter(f => fn.includes(A.filNom(f.id))).map(f => f.id); }   // o'quvchi rejimi: tanlangan filiallar ham hisobga olinadi
        F.yop(); A.och(sah); };
      // «Экспортировать в EXCEL» — shu jadval ochilib, Excel faylga (16.12)
      const exB = [...F.el.querySelectorAll('.mf .btn')].find(x => x.textContent.trim() === 'Экспортировать в EXCEL');
      if (exB) exB.onclick = () => { btn.onclick(); A.excel.nom = +bi === 2 ? 'Оборачиваемость сводный' : 'Оборачиваемость'; A.excel(); };
      A.hbDopBtn = btn; }); }); };
  const ob0 = AdminSim.build;
  AdminSim.build = (...a) => { const A = ob0(...a); const och0 = A.och; A.och = (...b) => { const r = och0(...b); try { ulaDop(A); } catch (e) { console.warn(e); } return r; }; ulaDop(A); return A; };
  // ======================= 30. КОНТРОЛЬ РИСКОВ СПИСАНИЯ ТОВАРОВ ПО СРОКАМ ГОДНОСТИ =======================
  // etalon a4-r30 (dom: ustunlar): «По срокам годности | Сводный | По месяцам», «Тип цены», «Единица расчёта»; qator — partiya (filial × dori × muddat):
  //   Остаток, Итого прогноз списания, Средняя цена, Консервативный прогноз уп./день, keyin har oy: Остаток на начало / Прогноз продаж / Прогноз списания / Остаток на конец.
  // Hisob (update videosi «hisobdan-chiqarish»: olti oylik prognoz — qancha sotiladi, qancha qoladi): kunlik sotuv (oxirgi 30 kun cheklaridan) × ehtiyot koeffitsiyenti 0,7;
  //   muddat tugaydigan oyda qolgan qoldiq — «Прогноз списания» (qizil katak #FFC7CE). Filtr — ETALONSIZ (bosilmaydi); «Сводный», «По месяцам» — pastda (4.10, etalon a4-r30-svod/-oylar).
  const OYQ = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const oylar = A => { const [y, m] = A.D.bugun.split('-').map(Number); return [0, 1, 2, 3, 4, 5].map(i => { const mm = (m - 1 + i) % 12, yy = y + Math.floor((m - 1 + i) / 12);
    const bosh = `${yy}-${pad2(mm + 1)}-01`, kun = new Date(yy, mm + 1, 0).getDate(); return { nom: OYQ[mm] + '.' + yy, bosh, oxir: `${yy}-${pad2(mm + 1)}-${pad2(kun)}`, kun }; }); };
  function rkRows(A) {
    const { D } = A; const S = A.hb.rk; const oy = oylar(A); const ox = oy[5].oxir; const dan = kq(D.bugun, -30);
    const sot = {}; D.cheklar.forEach(c => { if (c.sana <= dan) return; c.qatorlar.forEach(q => { const k = c.filial + '|' + q.tovar; sot[k] = (sot[k] || 0) + q.dona / (A.tovar(q.tovar).qadoq || 1); }); });
    const rows = []; const fil = S.fil || TT(A), kf = (S.koef ?? 75) / 100, rez = +S.rez || 0;
    // 12.12 (update'lar kursga, 4.10 t13k): «Фильтр» qiymatlari hisobga kiradi — «Коэффициент надёжности прогноза %» (o'tgan sotuvning shu foizi prognozga olinadi),
    //   «Резерв до окончания срока, дней» (muddatdan shuncha kun oldin sotib bo'lish kerak — sotuv muddat − rezerv gacha hisoblanadi), «Филиалы»
    D.partiyalar.forEach(p0 => { if (!p0.muddat || p0.muddat > ox || A.filial(p0.filial).tur !== 'ТТ' || p0.dona <= 0 || !fil.includes(p0.filial)) return;
      const p = p0, sotMd = kq(p0.muddat, -rez);   // sotMd — shu kungacha sotiladi; hisobdan chiqish (qizil katak) esa muddatning o'z oyida
      const t = A.tovar(p.tovar); const qol = p.dona / (p.qadoqdagi || 1); const kunM = Math.max(1, Math.round((new Date(sotMd) - new Date(D.bugun)) / 864e5));
      // namuna: har ikkinchi partiya «sekin sotiladigan» — konservativ prognoz qoldiqning yarmidan ko'pini muddatgacha sotolmaydi (hisobdan chiqish xavfi ko'rinsin)
      const k0 = (sot[p.filial + '|' + p.tovar] || 0) / 30 * kf, kun = Math.round((xash(p.id) % 2 ? k0 : Math.min(k0, qol * 0.45 / kunM)) * 100) / 100;
      let q = qol; const m = oy.map(o => { const b = q; let s = 0, sp = 0;
        if (p.muddat >= o.bosh) { const bosh = o.bosh < D.bugun ? D.bugun : o.bosh, oxir = sotMd <= o.oxir ? sotMd : kq(o.oxir, 1), kn = Math.max(0, Math.round((new Date(oxir) - new Date(bosh)) / 864e5));
          s = Math.min(b, Math.round(kun * kn * 100) / 100); if (p.muddat <= o.oxir) sp = Math.round((b - s) * 100) / 100; }
        q = Math.round((b - s - sp) * 100) / 100; return { b, s, sp, e: q, qz: sp > 0 }; });
      rows.push({ p, f: p.filial, t, qol, kun, m, sp: m.reduce((a, z) => a + z.sp, 0), narx: S.narx === 'Розничная' ? p.chakana : p.xarid, oid: 100000 + (xash(t.id) % 62000) });
    });
    // 12.12 namuna (4.10 t13n; update videosi «hisobdan-chiqarish» misoli — Тромбо АСС): 60 qadoq, oyiga 12 tadan sotiladi, muddat 4-oyning 15-sanasi →
    //   1–3-oy: 60 → 48 → 36 → 24; 4-oy: 5 sotiladi, 19 hisobdan chiqadi (qizil katak). 19 × 13 000 = 247 000 so'm (xarid narxida). D ga yozilmaydi.
    const nf = fil.includes('f2') ? 'f2' : fil[0];
    if (nf) { const pm = oy[3].bosh.slice(0, 8) + '15', S12 = [12, 12, 12, 5];
      let q = 60; const m = oy.map((o, i) => { const b = q, s = i < 4 ? Math.min(b, S12[i]) : 0, sp = i === 3 ? b - s : 0; q = b - s - sp; return { b, s, sp, e: q, qz: sp > 0 }; });
      const t = { id: 'rk-namuna', nom: 'Тромбо АСС таб. п/о 75мг №100', ich: 'G.L. Pharma GmbH (Австрия)' };
      rows.push({ p: { id: 'rk-namuna', muddat: pm, filial: nf, xarid: 13000, chakana: 15600 }, f: nf, t, qol: 60, kun: 0.4, m, sp: 19, narx: S.narx === 'Розничная' ? 15600 : 13000, oid: 152437, nam: true }); }
    return rows.filter(z => !S.q || z.t.nom.toLowerCase().includes(S.q)).sort((a, b) => b.sp - a.sp || a.p.muddat.localeCompare(b.p.muddat));
  }
  // 12.12 «Фильтр» (etalon: hisobdan-chiqarish/manba/sahifalar/sahifa-4.mhtml — RU asl oyna; video.mp4 05:25–07:10 — UZ interfeys: «Срок годности с / по», «Резерв до окончания срока, дней»,
  //   «Коэффициент надёжности прогноза %», «Филиалы»): ikki ustunli — oylar (avtomatik, keyingi 6 oy, kulrang) | rezerv | koeffitsiyent; pastda filiallar; «Сбросить» qizil | «Применить» ko'k.
  const OYN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  function rkFiltr(A, qayta) {
    const { h } = A; const S = A.hb.rk; const oy = oylar(A); const t = h('div'); const F = {};
    const oyF = (lbl, o) => { const f = h('div', 'hb-fl', `<label>${A.esc(lbl)}</label>`); f.appendChild(h('div', 'hb-in', `<span class="tx" style="color:#9E9E9E">${OYN[+o.bosh.slice(5, 7) - 1]} ${o.bosh.slice(0, 4)}</span><span class="ic">${U.KAL}</span>`)); return f; };
    const sonF = (lbl, v) => { const f = h('div', 'hb-fl', `<label>${A.esc(lbl)}</label>`); const i = h('div', 'hb-in', '<input>'); i.style.paddingRight = '9px'; const inp = i.querySelector('input'); inp.value = v ?? ''; f.appendChild(i); f.inp = inp; return f; };
    const r1 = h('div', 'hb-row2'); F.dan = oyF('Срок годности с', oy[0]); F.po = oyF('Срок годности по', oy[5]); r1.append(F.dan, F.po);
    const r2 = h('div', 'hb-row2'); F.rez = sonF('Резерв до окончания срока, дней', S.rez); F.koef = sonF('Коэффициент надёжности прогноза %', S.koef); F.koef.inp.style.textAlign = 'right'; r2.append(F.rez, F.koef);
    const stF = new Set(S.fil); F.fil = tanlov(A, 'Филиалы', TT(A).map(id => [id, A.filial(id).nom]), stF, { hamma: false });
    { const hm = A.belgi('Выбрать все филиалы', stF.size === TT(A).length); hm.style.cssText += ';margin:3px 0 5px 6px;color:#2F6FD0;display:flex;align-items:center;gap:7px'; const lb = F.fil.querySelector('label'); if (lb) lb.after(hm); else F.fil.prepend(hm); F.hamma = hm; }   // sahifa-4.mhtml
    t.append(r1, r2, F.fil);
    const md = A.modal('Фильтр', t, { w: 650, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { rez: 3, koef: 75, fil: TT(A) }); qayta(); }],
      ['Применить', '', () => { Object.assign(S, { rez: +F.rez.inp.value || 0, koef: F.koef.inp.value === '' ? 75 : +F.koef.inp.value, fil: [...stF].length ? [...stF] : TT(A) }); qayta(); }]] });
    md.el.classList.add('hb-md'); yopDd(md.el);
    A.rk.F = Object.assign({ el: md.el, yop: md.yop }, F);
    return md;
  }
  AdminSim.sahifa('otchet-risk', (A, bd) => {
    const { h } = A; const S = st(A, 'rk', () => ({ narx: 'Закупочная', bir: 'Упаковки', q: '', rez: 3, koef: 75, fil: TT(A) })); A.toliq(true);
    A.sarlavha('Контроль рисков списания товаров по срокам годности', { orqaga: () => A.och('otchet'),
      tugmalar: [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(rkRows(A)); }), syB(A, () => jd.qayta(rkRows(A))), ftB(A, () => rkFiltr(A, () => tab(ko))), exB(A)] });
    const tb = h('div', 'hb-rk-tabs', '<span class="on">По срокам годности</span><span>Сводный</span><span>По месяцам</span>');
    const sel = (lbl, v) => h('div', 'hb-osel', `<label>${A.esc(lbl)}</label>${A.esc(v)}${TRI}`);
    const sb = bar(A, [sel('Тип цены', S.narx), sel('Единица расчёта', S.bir)]); sb.style.top = '8px'; sb.style.left = '420px';
    bd.append(tb, sb);
    const oy = oylar(A); const f2 = v => dot(v, 2).replace(/^(-?\d[\d ]*)$/, '$1,00').replace(/,(\d)$/, ',$10');
    const ust = [{ n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 98 }, { n: 'Oson ID', k: z => dot(z.oid, 0), o: 'n', w: 57 }, { n: 'Наименование', k: z => A.esc(z.t.nom), w: 200, cls: () => 'nm' },
      { n: 'Производитель', k: z => A.esc(z.t.ich || ''), w: 130 }, { n: 'Срок годности', k: z => A.sana(z.p.muddat), w: 80 },
    ].concat(!AdminSim.talaba || !AdminSim.talaba() ? [] : [   // o'quvchi rejimi — haqiqiy 1.1.8 (14.12, etalon-1.1.8/otchet-30.jpg): Срок годности dan keyin «Баллы», «Категория» (Rx / OTC), «Количество аптек с остатком»
      { n: 'Баллы', k: z => { const b = ((A.D.m5 || {}).ball || []).find(x => x.tovar === z.t.id && (!x.filial || x.filial === z.f) && (!x.gacha || x.gacha >= A.D.bugun)); return b ? dot(b.qiymat, 0) : ''; }, o: 'n', w: 60 },
      { n: 'Категория', k: z => { const t = z.t; if (t.rx !== undefined) return t.rx || ''; const n = parseInt(String(t.id || '').slice(1), 10); return isNaN(n) ? '' : ['Rx', 'OTC', ''][n % 3]; }, w: 70 },
      { n: 'Количество аптек с остатком', k: z => new Set(A.D.partiyalar.filter(p => p.tovar === z.t.id && p.dona > 0 && A.filial(p.filial).tur === 'ТТ').map(p => p.filial)).size || (z.p.id === 'rk-namuna' ? 1 : 0), o: 'n', w: 90 }]).concat([
      { n: 'Остаток', k: z => f2(z.qol), o: 'n', w: 86, jm: r => f2(r.reduce((s, z) => s + z.qol, 0)) },
      { n: 'Итого прогноз списания', k: z => f2(z.sp), o: 'n', w: 98, so: 1, sd: '↓', jm: r => f2(r.reduce((s, z) => s + z.sp, 0)) },
      { n: 'Средняя цена', k: z => f2(z.narx), o: 'n', w: 86 }, { n: 'Консервативный прогноз уп./день', k: z => f2(z.kun), o: 'n', w: 95 }]);
    const jmM = (i, k) => r => f2(r.reduce((s, z) => s + z.m[i][k], 0));   // etalon a4-r30-srok: jami qatorda oy ustunlari ham yig'iladi
    oy.forEach((o, i) => ust.push({ n: `Остаток на начало (${o.nom})`, key: 'b' + i, k: z => f2(z.m[i].b), o: 'n', w: 82, jm: jmM(i, 'b') }, { n: `Прогноз продаж (${o.nom})`, key: 's' + i, k: z => f2(z.m[i].s), o: 'n', w: 82, jm: jmM(i, 's') },
      { n: `Прогноз списания (${o.nom})`, key: 'p' + i, k: z => f2(z.m[i].sp), o: 'n', w: 82, cls: z => z.m[i].qz ? 'qz' : '', jm: jmM(i, 'sp') }, { n: `Остаток на конец (${o.nom})`, key: 'e' + i, k: z => f2(z.m[i].e), o: 'n', w: 82, jm: jmM(i, 'e') }));
    const jd = jadval(A, { key: 'rk', thL: true, cb: false, rows: rkRows(A), jami: true, sel: (z, i) => i === 0, ust, stk: { w: 34, k: () => '' } });
    jd.style.top = '50px'; bd.appendChild(jd);
    const tw = () => jd.querySelector('.tw');
    // 4.10 (05.12): «Сводный» va «По месяцам» — etalon a4-r30-srok / a4-r30-svod / a4-r30-oylar.jpg (hisobdan-chiqarish update videosi kadrlari, UZ interfeys);
    //   RU nomlar — asl Admin 1.1.7 app.js i18n (rt_expiry_risk: tabs, headers: Месяц, Остаток на начало, Прогноз продаж, Списание, Остаток на конец).
    //   Oy ustunlari sarlavhasi va «По месяцам» dagi «Месяц» katagi oy rangida (1-oy qizil → 6-oy yashil, etalondagidek).
    const OYR = ['#EB5A6D', '#F39678', '#F9D281', '#DFE885', '#A5D981', '#6AC97C'], OYT = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    const rang = (j, u) => { const ths = j.querySelectorAll('thead th'); u.forEach((c, i) => { const m = /^[bspe](\d)$/.exec(c.key || ''); if (m && ths[i + 1]) { ths[i + 1].style.background = OYR[+m[1]]; ths[i + 1].style.color = '#111'; ths[i + 1].style.textAlign = 'right'; } }); };
    const ustSv = ust.slice(1);
    const svRows = () => { const g = {}; rkRows(A).forEach(z => { const k = z.t.id; const y = g[k] || (g[k] = { t: z.t, oid: z.oid, p: z.p, qol: 0, sp: 0, kun: 0, nq: 0, m: oy.map(() => ({ b: 0, s: 0, sp: 0, e: 0, qz: false })) });
      y.qol += z.qol; y.sp += z.sp; y.kun += z.kun; y.nq += z.narx * z.qol; if (z.p.muddat < y.p.muddat) y.p = z.p; z.m.forEach((o, i) => { const w = y.m[i]; w.b += o.b; w.s += o.s; w.sp += o.sp; w.e += o.e; w.qz = w.qz || o.qz; }); });
      return Object.values(g).map(y => Object.assign(y, { narx: y.qol ? y.nq / y.qol : 0 })).sort((a, b) => b.sp - a.sp || a.p.muddat.localeCompare(b.p.muddat)); };
    const jd2 = jadval(A, { key: 'rk2', thL: true, cb: false, rows: svRows(), jami: true, sel: (z, i) => i === 0, ust: ustSv, stk: { w: 34, k: () => '' } });
    const oyRows = () => { const r = rkRows(A); return oy.map((o, i) => ({ i, o, b: r.reduce((s, z) => s + z.m[i].b, 0), s: r.reduce((s, z) => s + z.m[i].s, 0), sp: r.reduce((s, z) => s + z.m[i].sp, 0), e: r.reduce((s, z) => s + z.m[i].e, 0) })); };
    const jmS = k => r => f2(r.reduce((s, z) => s + z[k], 0));
    const ustOy = [{ n: 'Месяц', key: 'oy', k: z => OYT[+z.o.bosh.slice(5, 7) - 1] + ' ' + z.o.bosh.slice(0, 4), w: 394, cls: z => 'oy' + z.i },
      { n: 'Остаток на начало', k: z => f2(z.b), o: 'n', w: 470, jm: jmS('b') }, { n: 'Прогноз продаж', k: z => f2(z.s), o: 'n', w: 330, jm: jmS('s') },
      { n: 'Списание', k: z => f2(z.sp), o: 'n', w: 411, cls: () => 'qz qz3', jm: jmS('sp') }, { n: 'Остаток на конец', k: z => f2(z.e), o: 'n', w: 344, jm: jmS('e') }];
    const jd3 = jadval(A, { key: 'rk3', thL: true, cb: false, rows: oyRows(), jami: true, sel: (z, i) => i === 0, ust: ustOy, stk: { w: 34, k: () => '' } });
    const oyCss = h('style'); oyCss.textContent = OYR.map((c, i) => `.ad table.hb td.oy${i} { background:${c} !important; }`).join(' ') + ' .ad table.hb td.qz3 { background:#FFC7CE !important; }'; bd.appendChild(oyCss);
    [jd2, jd3].forEach(j => { j.style.top = '50px'; j.style.display = 'none'; bd.appendChild(j); });
    const V = [[jd, ust, () => rkRows(A)], [jd2, ustSv, svRows], [jd3, ustOy, oyRows]];
    V.forEach(([j, u]) => { const q0 = j.qayta; j.qayta = r => { q0(r); rang(j, u); }; rang(j, u); });
    let ko = 0;
    const tab = n => { ko = n; [...tb.children].forEach((s, i) => s.classList.toggle('on', i === n)); V.forEach(([j], i) => { j.style.display = i === n ? '' : 'none'; }); V[n][0].qayta(V[n][2]()); };
    [...tb.children].forEach((s, i) => { s.style.cursor = 'pointer'; s.onclick = () => tab(i); });
    // video uchun: ustun kaliti bo'yicha (oy ustunlari — b0/s0/p0/e0 …, qolganlari — sarlavha nomi) → [th, ...td]
    const kol = (n, key) => { const [j, u] = V[n]; const i = u.findIndex(c => (c.key || c.n) === key); if (i < 0) return []; return [...j.querySelectorAll('thead tr, tbody tr')].map(tr => tr.children[i + 1]).filter(Boolean); };
    A.rk = { jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), oylar: () => oy, sur: nom => { const th = thE(jd)(nom); if (th) tw().scrollLeft = Math.max(0, th.offsetLeft - 700); },
      qizil: () => jd.querySelector('td.qz'), filtr: () => rkFiltr(A, () => tab(ko)),
      // 12.12 namuna qator (Тромбо АСС): tr va ustun kaliti bo'yicha katak
      namI: () => [...jd.querySelectorAll('tbody tr.r')].findIndex(tr => tr.children[3] && tr.children[3].textContent.includes('Тромбо')), nam: () => A.rk.qator(A.rk.namI() + 1),
      namK: key => { const i = A.rk.namI(); const [j, u] = V[0]; const c = u.findIndex(x => (x.key || x.n) === key); return i < 0 || c < 0 ? null : j.querySelectorAll('tbody tr.r')[i].children[c + 1]; }, tab, ko: () => ko, tabEl: n => tb.children[n], sel: n => sb.children[n], kol, v: n => ({ jadval: V[n][0], qator: trN(V[n][0]) }),
      surK: (n, key) => { const c = kol(n, key)[0]; if (c) V[n][0].querySelector('.tw').scrollLeft = Math.max(0, c.offsetLeft - 700); } };
  });

  // ---- ulash: «Основной отчет» ro'yxati (OCH_ASOSIY) ----
  Object.assign(U.OCH_ASOSIY, { 4: 'otchet-kassir', 16: 'otchet-pul', 20: 'otchet-kpi', 30: 'otchet-risk' });
})();
