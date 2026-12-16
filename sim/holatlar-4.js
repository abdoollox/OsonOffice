// 4-modul vazifalarining boshlang'ich holatlari (SIM.qoshHolat — tartibi holatlar.js boshida). Matnlar: baholash/4-modul.json → vazifa.holat.
// Hisobot filtrlari (Admin'dagi A.hb) o'quvchi rejimida D.sim.hb da saqlanadi (admin-hisobot.js hbOl) — holatdagi «noto'g'ri» filtr D.sim.hb._qoy ga yoziladi
//   (qoy), birinchi ochilishda filtrga qo'shiladi; o'quvchi o'zgartirgani D bilan saqlanadi va sahifa qayta ochilganda qoladi.
//   D.sim.dopOch = '<band nomi>' — «Дополнительный отчет» bandi jadvali (filtrdan «Показать таблицу») avtomatik ochiladi (4.14).
// Hisobotlar o'quvchi rejimida haqiqiy ma'lumotni o'qiydi (admin-hisobot*.js boshidagi izohlar); namunasi qolganlari: ABCDE-XYZ (4.6), «Детализация товаров по кодам
//   маркировки» (4.10), «Ключевые показатели аптек» (Аптека №1 — 4.12), «Сравнение аптек» (4.13), «Потери продаж» (4.14) — shu namunalar holat matnidagi raqamlarni beradi.
(function () {
  const q = SIM.qoshHolat;
  const kq = (s, n) => AdminData.kunQosh(s, n);

  // ---------- AdminSim.build ilgagi: «Дополнительный отчет» bandini ochish ----------
  const b0 = AdminSim.build;
  AdminSim.build = (...a) => {
    const A = b0(...a); const s = A.D && A.D.sim;
    if (s && s.dopOch) setTimeout(() => { try { dopOch(A, s.dopOch); } catch (e) { console.warn('dopOch', e); } }, 0);
    return A;
  };
  // «Отчеты» → «Дополнительный отчет» → band (filtr oynasi) → «Показать таблицу»
  function dopOch(A, nom) {
    if (A.joriy !== 'otchet') A.och('otchet');
    A.hbOtchet.tab('dop');
    const b = [...A.app.querySelectorAll('.hb-b')].find(x => x.textContent.replace(/^\s*\d+\.\s*/, '').trim() === nom); if (!b) return;
    const g = b.closest('.hb-g'); if (g && !g.classList.contains('op')) g.querySelector('.hb-gh').click();
    b.click();
    const btn = A.dpc && A.dpc.F && A.dpc.F.btn('Показать таблицу'); if (btn) btn.click();
  }

  // ---------- yordamchilar ----------
  const qoy = (D, k, o) => { if (SIM.A && SIM.A.D === D && SIM.A.hb) return AdminSim.hbQoy(SIM.A, k, o); const h = D.sim.hb = D.sim.hb || {}; (h._qoy = h._qoy || {})[k] = o; };
  // kassa chekini Admin'ga (sinxronlangandek) yozish — sim-ombor.js sinx() dagi shakl (qoldiq allaqachon hisobga olingan tarixiy chek uchun)
  function adminChek(D, c) {
    const qs = c.qatorlar.map(q => { const t = D.tovarlar.find(x => x.id === q.tovar); const s = SIM.qatorSum(q, t);
      return { tovar: q.tovar, dona: q.dona, summa: s, xarid: Math.round(q.dona / t.qadoq * t.xarid), kodlar: (q.kodlar || []).slice() }; });
    D.cheklar.push({ sana: c.sana, soat: +c.vaqt.slice(0, 2), filial: c.filial, kassir: c.kassir, qatorlar: qs, kassaChek: c.n, tip: c.tip });
    c.sinx = true; return D.cheklar[D.cheklar.length - 1];
  }
  // Admin cheklaridan tovar qatorlarini olib tashlash (filial, davr); bo'sh qolgan chek ham o'chadi
  function sotuvOchir(D, filial, tovar, dan, po) {
    D.cheklar.forEach(c => { if (c.filial === filial && c.sana >= dan && c.sana <= po) c.qatorlar = c.qatorlar.filter(x => x.tovar !== tovar); });
    D.cheklar = D.cheklar.filter(c => c.qatorlar.length);
  }
  const oyBosh = D => kq(D.bugun.slice(0, 8) + '01', -1).slice(0, 8) + '01';   // o'tgan oyning 1-sanasi
  const oyOxir = D => kq(D.bugun.slice(0, 8) + '01', -1);                       // o'tgan oyning oxirgi kuni

  // 4.2 — «Текущие остатки» filtrsiz: omborlar ham ko'rinadi (standart holat)
  q('4.2-xodim', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); }, { oyna: 'admin', adminOyna: 'otchet-ostatki' });

  // 4.3 — «Аптека №1» + «Источник МХИК» = ЭДО + «…000000» → bo'sh: ЭДО manbali umumiy kodli tovarlar «Аптека №1» da qolmagan
  //   (umumiy kod va manba tovar kodidan barqaror hisoblanadi — admin-hisobot.js mxik(); «Аптека №1» da qoladi: Лоперамид (Справочник), АЦЦ, Метформин, Левомеколь (Мой вариант))
  q('4.3-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    ['Анальгин 500мг №10', 'Панкреатин 25ЕД №60', 'Аквамарис спрей 30мл', 'Магне B6 №50', 'Аскорутин №50', 'Тест на беременность №1'].forEach(n => H.qoldiq(n, 'Аптека №1', 0));
    qoy(D, 'ost', { fil: ['f2'], mxik: 'ЭДО', mx0: true });
  }, { oyna: 'admin', adminOyna: 'otchet-ostatki' });

  // 4.4 — kecha «Списание» (3 qadoq Цитрамон, farm1), kecha sotuv yo'q; «Детализация» filtrsiz
  q('4.4-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const t = H.qoldiq('Цитрамон П №10', 'Аптека №1', 9);   // hisobdan chiqarilgandan keyingi qoldiq
    sotuvOchir(D, 'f2', t.id, H.kun(-1), H.kun(-1));
    const p = D.partiyalar.find(x => x.filial === 'f2' && x.tovar === t.id);
    const M = AdminM3.tayyorla(D); M.sanoq.spis++;
    M.spisaniyalar.push({ id: 'spis' + M.sanoq.spis + '_h', raqam: 400 + M.sanoq.spis, sana: H.kun(-1), filial: 'f2', post: '', shartnoma: '', izoh: 'Упаковка повреждена', holat: 'Активированный',
      qatorlar: [{ partiya: p.id, dona: 3 * t.qadoq, vaqt: H.kun(-1) + ' 18:31' }], yaratildi: H.kun(-1) + ' 18:31', ozgardi: H.kun(-1) + ' 18:34', qabul: H.kun(-1) + ' 18:47', kim: 'farm1', kimOzg: 'farm1' });
  }, { oyna: 'admin', adminOyna: 'otchet-detal' });

  // 4.5 — «Сводный отчет по наименованию»: o'tgan oy, «Аптека №1», «Продажи Кол-во» bo'yicha. Bazada: eng ko'p sotilgani — Парацетамол (ustamasi kichik),
  //   «Наценка в сумах» topi — Магне B6, Аквамарис, Аспирин Кардио (test raqamlarni hisobotning o'zidan tekshiradi)
  q('4.5-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    qoy(D, 'sd', { dan: oyBosh(D), po: oyOxir(D), fil: ['f2'], ui: true, sk: 'n', sd: 'desc' });
  }, { oyna: 'admin', adminOyna: 'otchet-svod' });

  // 4.6 — ABCDE-XYZ: X ≤ 1, Y ≤ 2 (hammasi Z); standartda (10 / 25) AX va AY chiqadi (namuna variatsiyalari)
  q('4.6-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    qoy(D, 'abc', { fil: ['f2'], x: 1, y: 2 });
  }, { oyna: 'admin', adminOyna: 'otchet-abc' });

  // 4.7 — bugun kassada (POS) kuryerga 50 000 + admin paneldan (Web) xuddi shu summa ikkinchi marta; filtr «Аптека №1», «Сегодня»
  q('4.7-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    const p = H.pul({ tur: 'rasxod', tip: 'Прочие расходы', summa: 50000, vaqt: '14:20', kim: 'kassir', opis: 'Kuryerga — dori yetkazish' });
    D.kassaPul = (D.kassaPul || []).concat([Object.assign({}, p, { sinx: true })]);
    AdminSim.pulOqim(H.A0);
    AdminSim.pulQosh(H.A0, { id: 'po-ikki', f: 'f2', m: 'Web', tur: 'Прочие расходы', chq: 50000, sana: D.bugun, vq: '16:05', iz: 'Kuryerga', kim: 'apteka' });
    qoy(D, 'pul', { fil: ['f2'], dan: D.bugun, po: D.bugun });
  }, { oyna: 'admin', adminOyna: 'otchet-pul' });

  // 4.8 — Аспирин Кардио: min 5, max 10, qoldiq 4 → «Потребность» 6, servis 4 ÷ 5 = 80 %
  q('4.8-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const t = H.qoldiq('Аспирин Кардио 100мг №28', 'Аптека №1', 4);
    const M = AdminM3.tayyorla(D); M.minmax = M.minmax.filter(m => !(m.tovar === t.id && m.filial === 'f2'));
    M.minmax.push({ tovar: t.id, filial: 'f2', min: 5, max: 10, sana: H.kun(-3) + ' 10:40', kim: 'apteka' });
  }, { oyna: 'admin', adminOyna: 'otchet-minq' });

  // 4.9 — 10 kun oldin kirill harfli kod bilan sotuv (ruscha klaviatura); «Продажа с маркировкой» — faqat bugun + «Проблемные маркировки»
  q('4.9-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const s = H.smena({ ost: 150000, sana: H.kun(-10), yopiq: true, kim: 'farm1' });
    const t = H.tv('Но-шпа 40мг №24');
    const c = H.chek({ qatorlar: [['Но-шпа 40мг №24', 1]], sana: H.kun(-10), vaqt: '18:42', kassir: 'farm1', smena: s, snapKam: false, sinx: false });
    c.qatorlar[0].kodlar = ['010' + t.shtrix + '21' + 'ЫЧ4ЛКТ7ЙЯ2Ь' + '93ЯЗ8ц'];   // «Q4LKT7JZ2M» + «93ZP8w» ruscha klaviaturada
    adminChek(D, c);
    qoy(D, 'mk', { dan: D.bugun, po: D.bugun, muam: true });
  }, { oyna: 'admin', adminOyna: 'otchet-mark' });

  // 4.10 — «Детализация товаров по кодам маркировки»: Ибупрофен 400мг №20 (30 kod, 1-kod 1 / 1,5 / −0,5) — hisobot namunasi (admin-markirovka.js)
  q('4.10-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); }, { oyna: 'admin', adminOyna: 'otchet' });
  q('4.10-xodim', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); }, { oyna: 'admin', adminOyna: 'glavnaya' });

  // 4.11 — «Оборачиваемость»: «Оборачиваемость, больше» = 90 (sotuvsiz kunlar emas). Глицин va Термометр 100 kundan beri «Аптека №1» da sotilmagan
  //   (kassaga xos 4 tovar — umuman sotilmagan); qoldig'i ko'p, lekin kecha-bugun sotilganlar ham ro'yxatga tushadi
  q('4.11-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    ['Глицин 100мг №50', 'Термометр электронный'].forEach(n => { const t = H.qoldiq(n, 'Аптека №1', 6); sotuvOchir(D, 'f2', t.id, H.kun(-100), D.bugun); });
    // zaxirasi ko'p, kecha ham sotilgan dorilar — «Оборачиваемость > 90» ga tushadi, lekin «sotilmagan» emas
    ['Панкреатин 25ЕД №60', 'Мезим форте №20', 'Компливит №60'].forEach((n, i) => {
      H.qoldiq(n, 'Аптека №1', 150);
      adminChek(D, H.chek({ qatorlar: [[n, 1]], sana: H.kun(-1), vaqt: ['11:20', '15:45', '19:10'][i], kassir: 'farm2', snapKam: false, sinx: false }));
    });
    qoy(D, 'ob', { dan: H.kun(-29), po: D.bugun, fil: ['f2'], obB: '90', dbB: '' });
  }, { oyna: 'admin', adminOyna: 'otchet-oborach' });

  // 4.12 — «Ключевые показатели аптек»: «Кем создан» = farm1 (Аптека №1 namunasi: butun dorixona 100 chek, 250 tovar, 5 000 000)
  q('4.12-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    qoy(D, 'kp', { dan: H.kun(-30), po: D.bugun, fil: ['f2'], kas: ['farm1'] });
  }, { oyna: 'admin', adminOyna: 'otchet-kpi' });

  // 4.13 — «Сравнение аптек»: hamma filiallar, o'tgan oy, «Показать динамику» o'chiq (jadval chiqqan)
  q('4.13-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    qoy(D, 'km', { qol: true, fil: null, dan: oyBosh(D), po: oyOxir(D), din: false, ddan: null, dpo: null });
  }, { oyna: 'admin', adminOyna: 'otchet-28' });

  // 4.14 — «Потери продаж»: «Аптека №1», oxirgi 30 kun, «Товар» da bitta dori (Но-шпа — namunadagi 3,75 / 2,75) qolgan; jadval ochiq
  q('4.14-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    qoy(D, 'dp:Потери продаж', { 'Дата с': H.kun(-29), 'Дата по': D.bugun, 'Филиалы': ['f2'], 'Товар': [H.tv('Но-шпа 40мг №24').id] });
    D.sim.dopOch = 'Потери продаж';
  }, { oyna: 'admin', adminOyna: 'otchet' });

  // 4.15 — kecha «Склад хранения» → «Аптека №1»: Цитрамон 10 qadoq yuborilgan, filial hali qabul qilmagan (yo'lda)
  q('4.15-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    H.qoldiq('Цитрамон П №10', 'Склад хранения', 25, { faqatAdmin: true });
    H.perem('Склад хранения', 'Аптека №1', [['Цитрамон П №10', 10]], { sana: H.kun(-1), vaqt: '17:20', izoh: 'Пополнение' });
  }, { oyna: 'admin', adminOyna: 'otchet' });

  // 4.16 — Анальгин «Аптека №1» da ikki partiyada: davr boshida 5 qadoq, davrda 5 qadoq sotilgan → oxirida 0; 8-hisobot ochiq
  q('4.16-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const t = H.qoldiq('Анальгин 500мг №10', 'Аптека №1', 0);
    const p1 = D.partiyalar.find(p => p.filial === 'f2' && p.tovar === t.id);
    D.partiyalar.push(Object.assign({}, p1, { id: 'pt' + (++D.sanoq.partiya), seriya: 'A50312', muddat: '2027-10-01', dona: 0 }));
    sotuvOchir(D, 'f2', t.id, H.kun(-40), D.bugun);
    [[-24, 2, '10:12', 'kassir'], [-15, 1, '12:40', 'farm1'], [-6, 2, '17:05', 'farm2']].forEach(([d, n, v, k]) => {
      const c = H.chek({ qatorlar: [['Анальгин 500мг №10', n]], sana: H.kun(d), vaqt: v, kassir: k, snapKam: false, sinx: false });
      adminChek(D, c);
    });
  }, { oyna: 'admin', adminOyna: 'otchet-mat8' });

  // ======================= 4-modul — mijoz (16.12) =======================
  // Javob — hisobotdan topilgan raqam (Exode savoliga), kod yo'q; 4.2 — tekshiriladi (xodim holati va sharti bilan bir xil).
  // Hisobot va filtrni o'quvchi o'zi tanlaydi: Admin «Отчеты» dan boshlanadi, «noto'g'ri» filtr qo'yilmaydi.
  const mBosh = (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); };
  SIM.HOLATLAR['4.2-mijoz'] = SIM.HOLATLAR['4.2-xodim'];
  ['4.3', '4.4', '4.5', '4.6', '4.12', '4.13', '4.14'].forEach(n => q(n + '-mijoz', mBosh, { oyna: 'admin', adminOyna: 'otchet' }));
  // 4.7 — oxirgi 7 kunda «Аптека №1» kassasidan 3 ta chiqim (kassada yozilgan, Admin'ga sinxronlangan)
  q('4.7-mijoz', (D, H) => {
    mBosh(D, H); AdminSim.pulOqim(H.A0);
    [[-5, '12:10', 30000, 'Kuryerga — dori yetkazish', 'kassir'], [-3, '16:40', 45000, 'Xo\'jalik mollari', 'farm1'], [-1, '19:05', 120000, 'Elektr ustasi', 'farm2']].forEach(([d, v, sum, iz, kim], i) =>
      AdminSim.pulQosh(H.A0, { id: 'po-m' + i, f: 'f2', m: 'POS', tur: 'Прочие расходы', chq: sum, sana: H.kun(d), vq: v, iz, kim }));
  }, { oyna: 'admin', adminOyna: 'otchet' });
  // 4.8 — Аспирин Кардио min 5 / maks 10, qoldiq 4 (xodim holati, Admin «Отчеты» dan)
  q('4.8-mijoz', (D, H) => {
    mBosh(D, H);
    const t = H.qoldiq('Аспирин Кардио 100мг №28', 'Аптека №1', 4);
    const M = AdminM3.tayyorla(D); M.minmax = M.minmax.filter(m => !(m.tovar === t.id && m.filial === 'f2'));
    M.minmax.push({ tovar: t.id, filial: 'f2', min: 5, max: 10, sana: H.kun(-3) + ' 10:40', kim: 'apteka' });
  }, { oyna: 'admin', adminOyna: 'otchet' });
  // 4.9 — 10 kun oldin kirill harfli kod bilan sotuv (xodim holati), filtr standart
  q('4.9-mijoz', (D, H) => {
    mBosh(D, H);
    const sm = H.smena({ ost: 150000, sana: H.kun(-10), yopiq: true, kim: 'farm1' });
    const t = H.tv('Но-шпа 40мг №24');
    const c = H.chek({ qatorlar: [['Но-шпа 40мг №24', 1]], sana: H.kun(-10), vaqt: '18:42', kassir: 'farm1', smena: sm, snapKam: false, sinx: false });
    c.qatorlar[0].kodlar = ['010' + t.shtrix + '21' + 'ЫЧ4ЛКТ7ЙЯ2Ь' + '93ЯЗ8ц'];
    adminChek(D, c);
  }, { oyna: 'admin', adminOyna: 'otchet' });
  // 4.11 — Глицин va Термометр 100 kundan beri sotilmagan; Панкреатин, Мезим, Компливит — zaxira ko'p, kecha sotilgan (xodim holati, filtr standart)
  q('4.11-mijoz', (D, H) => {
    mBosh(D, H);
    ['Глицин 100мг №50', 'Термометр электронный'].forEach(n => { const t = H.qoldiq(n, 'Аптека №1', 6); sotuvOchir(D, 'f2', t.id, H.kun(-100), D.bugun); });
    ['Панкреатин 25ЕД №60', 'Мезим форте №20', 'Компливит №60'].forEach((n, i) => {
      H.qoldiq(n, 'Аптека №1', 150);
      adminChek(D, H.chek({ qatorlar: [[n, 1]], sana: H.kun(-1), vaqt: ['11:20', '15:45', '19:10'][i], kassir: 'farm2', snapKam: false, sinx: false }));
    });
  }, { oyna: 'admin', adminOyna: 'otchet' });
  // 4.15 — kecha «Склад хранения» → «Аптека №1»: Цитрамон 10 qadoq yo'lda (xodim holati)
  q('4.15-mijoz', (D, H) => {
    mBosh(D, H);
    H.qoldiq('Цитрамон П №10', 'Склад хранения', 25, { faqatAdmin: true });
    H.perem('Склад хранения', 'Аптека №1', [['Цитрамон П №10', 10]], { sana: H.kun(-1), vaqt: '17:20', izoh: 'Пополнение' });
  }, { oyna: 'admin', adminOyna: 'otchet' });
  q('4.16-mijoz', mBosh, { oyna: 'admin', adminOyna: 'otchet' });
})();
