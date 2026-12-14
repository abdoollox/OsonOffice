// Admin simulyatsiyasi — FAQAT o'quvchi rejimi (window.SIM_TALABA === true): haqiqiy Admin 1.1.8 ga yaqinlashtirish (2026-12-14).
// Farqlar ro'yxati va holati: oson-kassa-kurs/simulyatsiya/solishtirish-admin.md; haqiqiy suratlar: oson-kassa-kurs/admin/etalon-1.1.8/.
// Video rejimida (SIM_TALABA yo'q) bu fayl hech narsa qilmaydi: sahifalar, ichki menyular va hisobot havolalari faqat o'quvchi rejimidagi
// AdminSim.build chaqirilganda ro'yxatga olinadi — video sahnalari (motion-video/admin-nusxa-v2/test/video-farq.mjs) o'zgarmaydi.
// Rollar / «Пользователи» / «Доступы» ga tegilmaydi (1.1.7 qoladi — foydalanuvchi qarori).
//   Hujjat ro'yxatlaridagi «Фильтр» — haqiqiy filtr oynasi (maydonlar solishtirish-admin.md dan; ko'rinish — etalon-1.1.8/postuplenie-filtr.jpg).
//   «Страхование» → Компании / Отчеты; «Торговые точки (Касса)» → «Еще» (4 karta); 13, 14, 15, 23-hisobotlar;
//   menyu hisoblagichlari (Списание, Возврат, Отказ) — ma'lumotdan; ustun nomlari va qo'shimcha ustunlar (Поступление, Переоценка, Перемещение, Взаиморасчеты).
//   Test API: A.t118 = { filtr (joriy filtr oynasi), filtrQoy(sahifa, holat), strah, eshe, pog, hisobot }.
(function () {
  const TL = () => window.SIM_TALABA === true;
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return (r < 0 ? '-' : '') + a.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const vaqt = D => D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
  const uniq = a => [...new Set(a)];

  const CSS = `
  .ad .md.f118 { max-height:92%; }
  .ad .md.f118 .mb { overflow:auto; }
  .ad .f118 .hb-2 { margin-bottom:0; }
  .ad .f118 .hb-fl { margin-bottom:14px; }
  .ad .f118 .f118-hm { margin:0 0 6px 2px; }
  .ad .f118 .hb-2.bg { margin-bottom:24px; }
  .ad .e118 { position:absolute; inset:0; overflow:auto; padding:6px 14px; }
  .ad .e118 h3 { font-size:17px; font-weight:400; color:#1F2937; margin:8px 6px 10px; }
  .ad .e118 .e118-g { display:flex; flex-wrap:wrap; gap:14px; margin:0 0 18px 6px; }
  .ad .e118 .e118-k { width:180px; height:96px; box-sizing:border-box; background:#fff; border:1px solid #E3E8EF; border-radius:8px; padding:14px 10px 0; text-align:center; cursor:pointer; }
  .ad .e118 .e118-k .ic { width:34px; height:34px; border-radius:6px; background:#EEF3FA; display:grid; place-items:center; margin:0 auto 8px; }
  .ad .e118 .e118-k .nm { font-size:12.5px; font-weight:700; color:#3873D3; line-height:16px; }
  .ad .v118w { position:relative; display:inline-flex; align-items:center; height:30px; min-width:200px; border:1px solid #9E9E9E; border-radius:4px; padding:0 4px; }
  .ad .v118w.xt { border-color:#FF5252; }
  .ad .v118w span { position:absolute; left:8px; top:-8px; background:#fff; padding:0 3px; font-size:10px; color:#6B7280; }
  .ad .v118w.xt span { color:#FF5252; }
  .ad .v118w select { border:none; outline:none; flex:1; height:26px; background:transparent; }
  .ad .v118b { width:34px; height:30px; border-radius:4px; background:#6CA4FF; display:grid; place-items:center; cursor:pointer; }
  .ad .r118-x { position:absolute; left:0; right:0; top:46px; text-align:center; color:#6B7280; font-size:13px; padding-top:40px; }
  `;
  if (!document.getElementById('a118-css')) { const st = document.createElement('style'); st.id = 'a118-css'; st.textContent = CSS; document.head.appendChild(st); }

  // ======================= UMUMIY: hujjatdagi tovarlar =======================
  const partiya = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const tovarlari = (A, r) => r.tovar ? [r.tovar] : uniq((r.qatorlar || []).map(q => q.tovar || partiya(A, q.partiya).tovar).concat((r.tovarlar || []).filter(x => typeof x === 'string')).filter(Boolean));
  const filiallari = (A, r) => uniq((r.qatorlar || []).map(q => partiya(A, q.partiya).filial).filter(Boolean));

  // ======================= FILTR MAYDONLARI =======================
  // maydon: { k, t: fil|dan|po|tan|mat|tov|ich|bel, l, get(A, r), v(A) (tan variantlari), pr(r) (bel) }
  const FIL = (k, l, get) => ({ k, t: 'fil', l, get });
  const DAN = (k, l, get) => ({ k, t: 'dan', l, get });
  const PO = (k, l, get) => ({ k, t: 'po', l, get });
  const TAN = (k, l, v, get) => ({ k, t: 'tan', l, v, get });
  const MAT = (k, l, get) => ({ k, t: 'mat', l, get });
  const TOV = () => ({ k: 'tov', t: 'tov', l: 'Товар' });
  const ICH = () => ({ k: 'ich', t: 'ich', l: 'Производитель' });
  const BEL = (k, l, pr) => ({ k, t: 'bel', l, pr });
  const AKTIV = () => BEL('akt', 'Только активные', r => r.faol !== false && !r.ochirildi);   // simulyatsiyada hujjat o'chirilmaydi — amalda hammasi qoladi
  const sanaG = r => String(r.sana || '').slice(0, 10);
  const raqamG = r => String(r.raqam ?? '');
  const postV = A => A.D.postavshiklar.map(p => [p.id, p.nom]);
  // sahifa → maydonlar qatorlari (har qator — 1 yoki 2 maydon). Manba: solishtirish-admin.md (3–9-bo'limlar), postuplenie-filtr.jpg
  const CFG = {
    postuplenie: [[FIL('fil', 'Филиал', r => r.filial)], [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата до', sanaG)],
      [TAN('tur', 'Тип поступления', () => [['Приход', 'Приход'], ['Оприходование', 'Оприходование']], r => r.tur), TAN('post', 'Поставщик', postV, r => r.post)],
      [MAT('raq', 'Док. номер', raqamG), MAT('fraq', 'Номер фактуры', r => r.fakturaRaqam || '')],
      [DAN('fdan', 'Дата фактуры с', r => r.fakturaSana || ''), PO('fpo', 'Дата фактуры до', r => r.fakturaSana || '')],
      [TOV(), ICH()], [BEL('edo', 'Только с ЭДО', r => !!r.edo)], [AKTIV()]],
    ishod: [[MAT('raq', 'Док. номер', raqamG)], [FIL('dan_f', 'Из филиала', r => r.dan)], [FIL('ga_f', 'В филиал', r => r.ga)],
      [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата по', sanaG)], [TOV(), ICH()], [AKTIV()]],
    pereots: [[FIL('fil', 'Филиалы', (A, r) => filiallari(A, r))], [MAT('raq', 'Док. номер', raqamG)], [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата до', sanaG)], [TOV(), ICH()], [AKTIV()]],
    distr: [[FIL('fil', 'Из филиала', r => r.dan)], [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата до', sanaG)], [MAT('raq', 'Док. номер', raqamG)], [TOV(), ICH()], [AKTIV()]],
    invent: [[FIL('fil', 'Филиал', r => r.filial)], [DAN('dan', 'Дата с', sanaG), PO('po', 'По', sanaG)], [MAT('raq', 'Док. номер', raqamG)], [TOV(), ICH()], [AKTIV()]],
    invent2: [[FIL('fil', 'Филиал', r => r.filial)], [DAN('dan', 'Дата от', sanaG), PO('po', 'Дата до', sanaG)], [MAT('raq', 'Док. номер', raqamG)], [TOV(), ICH()], [AKTIV()]],
    spisanie: [[FIL('fil', 'Филиал', r => r.filial)], [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата по', sanaG)], [MAT('raq', 'Док. номер', raqamG)], [TOV(), ICH()], [AKTIV()]],
    vozvrat: [[FIL('fil', 'Филиал', r => r.filial)], [TAN('post', 'Поставщик', postV, r => r.post)], [MAT('raq', 'Док. номер', raqamG)],
      [DAN('dan', 'Дата с', sanaG), PO('po', 'Дата по', sanaG)], [TOV(), ICH()], [AKTIV()]],
    oplata: [[FIL('fil', 'Филиал', r => r.filial)], [DAN('dan', 'Дата с', sanaG), PO('po', 'По', sanaG)], [TAN('post', 'Поставщик', postV, r => r.post)], [AKTIV()]],
    // «Остатки склада» — o'ng paneldagi qoldiq jadvali qaysi filiallar bo'yicha (A._okOst, admin-otkaz.js); hujjatlarni filtrlamaydi
    otkaz: [[TOV(), ICH()], [FIL('fil', 'Филиал', r => r.filial)], [TAN('kim', 'Кем создан', A => uniq(A.D.otkazlar.map(o => o.kim).filter(Boolean)).map(x => [x, x]), r => r.kim)],
      [FIL('ost', 'Остатки склада', null)], [DAN('dan', 'Дата с', r => String(r.sana || r.vaqt || '').slice(0, 10)), PO('po', 'По', r => String(r.sana || r.vaqt || '').slice(0, 10))]],
    strah: [[AKTIV()]],
    // Погашения долга (qoshimcha-2026-12-14.md): standart davr — bugun − 30 … bugun
    'tt-pog': [[FIL('fil', 'Филиал', r => r.filial)], [TAN('tur', 'Тип оплаты', () => (AdminSim.TOLOV_TURLARI || []).map(x => [x, x]), r => r.tur)],
      [DAN('dan', 'Дата c', sanaG), PO('po', 'По', sanaG)], [AKTIV()]],
    // Клиенты → Платежи: Филиал (☐ Выбрать все) · Клиент · Дата с | По · Только активные
    'klient-pl': [[FIL('fil', 'Филиал', r => r.filial)], [TAN('kl', 'Клиент', A => (AdminSim.mijozlar ? AdminSim.mijozlar(A.D) : []).map(m => [m.id, m.fio]), r => r.klient)],
      [DAN('dan', 'Дата с', sanaG), PO('po', 'По', sanaG)], [AKTIV()]],
  };
  // ---- Мотивация → План va «Доп. функции» filtrlari (14.12 haqiqiy Admin'dan: etalon-1.1.8/motiv-plan-filtr.jpg, dop-cheklov-filtr.jpg, dop-ball-filtr-1/2.jpg,
  //      dop-istisno-filtr.jpg, dop-skidka-filtr.jpg; maydonlar ro'yxati — qoshimcha-2026-12-14.md «Мотивация va Доп. функции filtrlari»). Hammasida ☑ Только активные.
  //      Filial bo'sh («Все») yozuv — hamma filialga tegishli. Поставщик / Срок годности / Серия — simulyatsiya yozuvlarida yo'q (tanlansa yozuv chiqmaydi).
  const m5Plan = (A, id) => ((A.D.m5 || {}).planlar || []).find(p => p.id === id) || {};
  const oyOxir = oy => { if (!oy) return ''; const [y, m] = oy.split('-').map(Number); return `${oy}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`; };
  const ttHamma = A => A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.id);
  const filNomId = (A, nom) => { const f = A.D.filiallar.find(x => x.nom === nom || `(ТТ) ${x.nom}` === nom); return f ? f.id : ''; };
  const tovNomId = (A, nom) => (A.D.tovarlar.find(t => t.nom === nom) || {}).id;
  const VSE = (a, b) => [['Все', 'Все'], ['1', a], ['0', b]];
  const BALL_SK = (tip, tipV, son) => [[{ k: 'fil', t: 'fil', l: 'Филиал', get: (A, r) => r.filial !== undefined ? (r.filial || ttHamma(A)) : (filNomId(A, r.fil) || ttHamma(A)) }],
    [{ k: 'tov', t: 'tov', l: 'Наименование', get: (A, r) => r.tovar || tovNomId(A, r.nom) }], [{ k: 'ich', t: 'ich', l: 'Производитель', get: (A, r) => r.tovar ? A.tovar(r.tovar).ich : r.ich }],
    [TAN('post', 'Поставщик', postV, r => r.postId || ''), TAN('tip', tip, () => tipV.map(x => [x, x]), r => r.tur || r.tip)],
    [MAT('son', son, r => r.qiymat ?? r.foiz ?? ''), { k: 'srok', t: 'teng', l: 'Срок годности', get: r => r.muddat || '' }], [MAT('ser', 'Серия', r => r.seriya || r.ser || '')], [AKTIV()]];
  Object.assign(CFG, {
    'motiv-plan': [[FIL('fil', 'Филиалы', (A, r) => r.filial || m5Plan(A, r.plan).filial)],
      [DAN('dan', 'Дата с', (A, r) => oyOxir(r.oy || m5Plan(A, r.plan).oy)), PO('po', 'По', (A, r) => (r.oy || m5Plan(A, r.plan).oy || '') + '-01')], [AKTIV()]],
    'dop-cheklov': [[TOV()], [TAN('sk', 'Скидка', () => VSE('Участвует в скидках', 'Не участвует в скидках'), r => r.chegirmasiz ? '0' : '1'),
      TAN('mx', 'Максимальное кол-во в товарном чеке', () => VSE('Участвует макс. кол-во в товарном чеке', 'Не участвует макс. кол-во в товарном чеке'), r => r.max ? '1' : '0')], [AKTIV()]],
    'dop-ball-5': BALL_SK('Тип', ['Фиксированный', 'Процент'], 'Балл'),
    'dop-skidka': BALL_SK('Тип скидки', ['Процентная', 'Суммарная'], 'Скидка'),
    'dop-istisno': [[TOV()], [FIL('fil', 'Филиал', r => r.filial)], [ICH()], [AKTIV()]],
    'dop-vitrina-5': [[TOV()], [FIL('fil', 'Филиал', r => r.filial)], [AKTIV()]],
    'dop-pul': [[AKTIV()]],
  });
  const STANDART = { 'tt-pog': A => ({ dan: AdminData.kunQosh(A.D.bugun, -30), po: A.D.bugun }), 'dop-cheklov': () => ({ sk: new Set(['Все']), mx: new Set(['Все']) }) };
  const M5_SAH = ['motiv-plan', 'dop-ball-5', 'dop-skidka', 'dop-istisno', 'dop-vitrina-5', 'dop-pul'];   // jadvali admin-m5-d.js jadval() (A.jadval emas) — natija keyin filtrlanadi
  CFG.vhod = CFG.ishod;
  const maydonlar = sah => (CFG[sah] || []).flat();
  const bosh = (f, v) => v == null || v === '' || v === false || (v instanceof Set && (!v.size || v.has('Все')));
  function mos(A, f, v, r) {
    if (bosh(f, v) || (f.t === 'fil' && !f.get)) return true;
    const g = f.get ? f.get.length > 1 ? f.get(A, r) : f.get(r) : null;
    if (f.t === 'fil') return [].concat(g).some(id => v.has(id));
    if (f.t === 'dan') return !!g && g >= v;
    if (f.t === 'po') return !!g && g <= v;
    if (f.t === 'teng') return !!g && g === v;
    if (f.t === 'tan') return [...v].includes(g);
    if (f.t === 'mat') return String(g).toLowerCase().includes(String(v).toLowerCase());
    if (f.t === 'tov') return (f.get ? [].concat(g) : tovarlari(A, r)).some(t => v.has(t));
    if (f.t === 'ich') return f.get ? v.has(g) : tovarlari(A, r).some(t => v.has(A.tovar(t).ich));
    if (f.t === 'bel') return f.pr(r);
    return true;
  }
  const holatS = (A, sah) => (A._f118 = A._f118 || {})[sah] || (A._f118[sah] = STANDART[sah] ? STANDART[sah](A) : {});
  // «Только активные» haqiqiyda standart yoqilgan; simulyatsiyada hujjat o'chirilmaydi — filtrni «faol» qilmaydi
  const faol = (A, sah) => { const S = holatS(A, sah); return maydonlar(sah).some(f => f.get !== null && f.k !== 'akt' && !bosh(f, S[f.k])); };
  const predikat = (A, sah) => { const S = holatS(A, sah), fs = maydonlar(sah).filter(f => f.get !== null && !bosh(f, S[f.k])); return r => fs.every(f => mos(A, f, S[f.k], r)); };

  // «Фильтр» oynasi (etalon postuplenie-filtr.jpg): ikki ustunli maydonlar; filial ro'yxati ustida ☐ «Выбрать все филиалы»; Сбросить | Применить
  function filtrOyna(A, sah) {
    const { h } = A; const U = AdminSim.HB; const S = holatS(A, sah); const t = h('div'); const W = {};
    const filR = A.D.filiallar.map(f => [f.id, A.filNom(f.id)]);
    const yasash = f => {
      if (f.t === 'fil' || f.t === 'tov' || f.t === 'ich' || f.t === 'tan') {
        const set = new Set(S[f.k] || []);
        const roy = f.t === 'fil' ? filR : f.t === 'tov' ? A.D.tovarlar.map(x => [x.id, x.nom]) : f.t === 'ich' ? uniq(A.D.tovarlar.map(x => x.ich)).sort((a, b) => a.localeCompare(b, 'ru')).map(x => [x, x]) : f.v(A);
        const w = h('div');
        let hm = null;
        const el = U.tanlov(A, f.l, roy, set, { multi: f.t !== 'tan', ozgar: () => { if (hm) { hm.on = set.size === roy.length; hm.querySelector('.hb-cb').classList.toggle('on', hm.on); } } });
        if (f.t === 'fil') {
          hm = U.belgiF(A, 'Выбрать все филиалы', set.size === roy.length); hm.classList.add('f118-hm');
          const c0 = hm.onclick; hm.onclick = () => { c0(); el.tanla(hm.on ? roy.map(x => x[0]) : []); };
          const lb = el.querySelector('label'); w.append(lb, hm); el.prepend(); w.appendChild(el);
        } else w.appendChild(el);
        W[f.k] = { el: w, tanl: el, ol: () => new Set(set), hm };
        return w;
      }
      if (f.t === 'dan' || f.t === 'po' || f.t === 'teng') { const el = U.sanaF(A, f.l, S[f.k] || '', { bugun: f.t !== 'po' }); W[f.k] = { el, ol: () => el.iso || '' }; return el; }
      if (f.t === 'mat') { const el = h('div', 'hb-fl', `<label>${A.esc(f.l)}</label>`); const i = h('div', 'hb-in', '<input>'); el.appendChild(i); const inp = i.querySelector('input'); inp.value = S[f.k] || ''; W[f.k] = { el, inp, ol: () => inp.value.trim() }; return el; }
      if (f.t === 'bel') { const el = U.belgiF(A, f.l, f.k === 'akt' && S[f.k] == null ? true : !!S[f.k]); W[f.k] = { el, ol: () => el.on }; return el; }
    };
    (CFG[sah] || []).forEach(qator => {
      if (qator.length === 1) { t.appendChild(yasash(qator[0])); return; }
      const r = h('div', 'hb-2' + (qator[0].t === 'dan' ? ' bg' : '')); qator.forEach(f => r.appendChild(yasash(f))); t.appendChild(r);
    });
    const md = A.modal('Фильтр', t, { w: 600, keng: true, tugmalar: [['Сбросить', 'rd', () => { A._f118[sah] = STANDART[sah] ? STANDART[sah](A) : {}; A.yangila(); }],
      ['Применить', '', () => { const N = {}; maydonlar(sah).forEach(f => { N[f.k] = W[f.k].ol(); }); A._f118[sah] = N; if (sah === 'otkaz') A._okOst = N.ost && N.ost.size ? [...N.ost] : null; A.yangila(); }]] });
    md.el.classList.add('hb-md', 'f118'); U.yopDd(md.el);
    const F = { el: md.el, yop: md.yop, W, btn: U.fBtn(md.el), sah };
    F.qoy = (k, v) => { const w = W[k]; if (!w) throw new Error('maydon yo\'q: ' + k); if (w.tanl) w.tanl.tanla([].concat(v)); else if (w.inp) w.inp.value = v; else if (w.el.qoy) w.el.qoy(v); else { if (!!w.el.on !== !!v) w.el.onclick(); } };
    F.qol = () => F.btn('Применить').click(); F.sbros = () => F.btn('Сбросить').click();
    A.t118.filtr = F; return F;
  }

  // ======================= USTUNLAR: nomlar va qo'shimchalar =======================
  // [sahifa(lar)] → { eski nom: yangi nom } (etalon: solishtirish-admin.md 0-bo'lim 14, 16-band)
  const NOMLAR = { ishod: { 'Получено в торговой точке': 'Получено от торговой точки', 'НДС ставка': 'Ставка НДС %' }, perem: { 'НДС ставка': 'Ставка НДС %' }, vzaimo: { 'Поставщикам': 'Поставщиками' } };
  NOMLAR.vhod = NOMLAR.ishod; NOMLAR.peremKir = NOMLAR.perem;
  // qo'shimcha ustunlar: { keyin: ustun nomi, ust(A) }
  const refSana = A => AdminData.kunQosh(A.D.bugun, -7);   // admin-pereots.js dagi «Дата реф. цен» bilan bir xil
  const QOSH = {
    postuplenie: [{ keyin: 'Кем создан', ust: A => [{ n: 'Дата изменения', k: k => A.sanaVaqt(k.ozgardi || k.yaratildi), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 }] }],
    pereots: [{ keyin: 'Старая розничная цена', ust: A => { const t = q => A.tovar(partiya(A, q.partiya).tovar); return [{ n: 'Реф. цена', k: q => t(q).referent ? dot(t(q).referent) : '', o: 'n', w: 70 }, { n: 'Дата реф. цен', k: q => t(q).referent ? A.sana(refSana(A)) : '', w: 76 }]; } }],
  };
  function ustunTuzat(A, o) {
    const sah = A.joriy; const RN = NOMLAR[sah], QS = QOSH[sah];
    if (!RN && !QS) return o;
    let u = o.ustunlar;
    if (RN) u = u.map(x => RN[x.n] ? Object.assign({}, x, { n: RN[x.n], nh: x.nh ? x.nh.replace(x.n, RN[x.n]) : x.nh }) : x);
    if (QS) QS.forEach(q => { const i = u.findIndex(x => x.n === q.keyin); if (i >= 0 && !u.some(x => x.n === q.ust(A)[0].n)) u = u.slice(0, i + 1).concat(q.ust(A), u.slice(i + 1)); });
    return Object.assign({}, o, { ustunlar: u });
  }

  // ======================= MENYU HISOBLAGICHLARI =======================
  // asl kadrdagi o'zgarmas raqamlar (Списание 9, Возврат 20, Отказ 8) o'rniga — ma'lumotdan (1.1.8: Списание 2, Возврат 2 — test bazadagi hujjatlar soni)
  function hisoblagich(A) {
    const D = A.D; const M = window.AdminM3 ? AdminM3.tayyorla(D) : (D.m3 || {});
    const ochiq = L => (L || []).filter(x => x.holat !== 'Активированный').length;
    D.menyuBal = Object.assign({}, D.menyuBal, { spisanie: ochiq(M.spisaniyalar), vozvrat: ochiq(M.vozvratlar), otkaz: (D.otkazlar || []).filter(o => o.holat === 'В ожидании').length });
  }

  // ======================= СТРАХОВАНИЕ =======================
  // etalon strah.jpg, strah-yangi.jpg, qoshimcha-2026-12-14.md (1.1.8): sarlavha «Компании»; Создать · Обновить · Фильтр (☑ Только активные) · Поиск (F2).
  // «Создать | Создать»: Страховая компания (to'liq) · Номер колл центра | ИНН · Ответственное лицо | Телефон · ☐ Обязательный | ☐ Разрешить смешанную оплату · Примечания · Сохранить. Ma'lumot: D.strahKomp = [{ id, nom, tel, inn, masul, masulTel, izoh, majburiy, aralash, faol, yaratildi, kim, ozg, ozgKim }]
  const kompaniyalar = D => D.strahKomp || (D.strahKomp = []);
  function strahSahifa(A, bd) {
    const { D, h } = A; const L = kompaniyalar(D); let q = '';
    const pr = faol(A, 'strah') ? predikat(A, 'strah') : () => true;
    const ruy = () => L.filter(pr).filter(c => !q || [c.nom, c.inn, c.tel].join(' ').toLowerCase().includes(q));
    const ha = v => v ? 'Да' : 'Нет';
    const tb = A.jadval({ qatorlar: ruy(), onRow: c => strahForma(A, c), ustunlar: [
      { n: 'Страховая компания', k: c => A.esc(c.nom), w: 220 }, { n: 'Номер колл центра', nh: 'Номер колл<br>центра', k: c => A.esc(c.tel), w: 80 }, { n: 'ИНН', k: c => A.esc(c.inn), w: 90 },
      { n: 'Ответственное лицо', nh: 'Ответственное<br>лицо', k: c => A.esc(c.masul), w: 100 }, { n: 'Телефон ответственного лица', nh: 'Телефон<br>ответственного лица', k: c => A.esc(c.masulTel), w: 140 },
      { n: 'Примечания', k: c => A.esc(c.izoh), w: 140 }, { n: 'Обязательный', k: c => ha(c.majburiy), w: 90 }, { n: 'Разрешить смешанную оплату', nh: 'Разрешить смешанную<br>оплату', k: c => ha(c.aralash), w: 130 },
      { n: 'Дата создания', k: c => A.sanaVaqt(c.yaratildi), w: 110 }, { n: 'Кем создан', k: c => A.esc(c.kim), w: 80 }, { n: 'Дата изменения', k: c => A.sanaVaqt(c.ozg || c.yaratildi), w: 110 }, { n: 'Кем изменен', k: c => A.esc(c.ozgKim || c.kim), w: 80 }],
      ichki: (tr, c) => { tr.dataset.id = c.id; } });
    bd.appendChild(tb);
    A.sarlavha('Компании', { tugmalar: [A.tugma('Создать', '', () => strahForma(A, null)), A.yangilaTugma(), A.filtrTugma(() => filtrOyna(A, 'strah')), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
    A.t118.strah = { tb, yangi: () => strahForma(A, null), qator: id => tb.querySelector(`tbody tr[data-id="${id}"]`) };
  }
  function strahForma(A, c) {
    const { D, h } = A; const t = h('div', 'pf');
    const F = { nom: A.maydon('Страховая компания', 'text', c ? c.nom : '', { majburiy: true }), tel: A.maydon('Номер колл центра', 'text', c ? c.tel : ''), inn: A.maydon('ИНН', 'text', c ? c.inn : ''),
      masul: A.maydon('Ответственное лицо', 'text', c ? c.masul : ''), masulTel: A.maydon('Телефон ответственного лица', 'text', c ? c.masulTel : '') };
    const mj = A.belgi('Обязательный', c && c.majburiy), ar = A.belgi('Разрешить смешанную оплату', c && c.aralash);
    const iz = A.maydon('Примечания', 'text', c ? c.izoh : '');
    const q2 = (a, b) => { const r = h('div', 'row'); r.append(a, b); return r; };
    t.append(F.nom, q2(F.tel, F.inn), q2(F.masul, F.masulTel), q2(mj, ar), iz);
    [mj, ar].forEach(x => { x.style.margin = '2px 0 8px'; });
    const md = A.modal('Создать', t, { w: 600, tugmalar: [['Сохранить', '', () => {
      const nom = F.nom.inp.value.trim(); if (!nom) { F.nom.xato('Обязательное поле'); return false; }
      const L = kompaniyalar(D);
      const x = c || { id: 'sk' + (L.reduce((m, y) => Math.max(m, parseInt(String(y.id).slice(2), 10) || 0), 0) + 1), faol: true, yaratildi: vaqt(D), kim: D.foydalanuvchi };
      Object.assign(x, { nom, tel: F.tel.inp.value.trim(), inn: F.inn.inp.value.trim(), masul: F.masul.inp.value.trim(), masulTel: F.masulTel.inp.value.trim(),
        majburiy: mj.inp.checked, aralash: ar.inp.checked, izoh: iz.inp.value.trim(), ozg: vaqt(D), ozgKim: D.foydalanuvchi });
      if (!c) L.push(x);
      A.saqla(); A.xabar('Успешно'); A.yangila();
    }]] });
    md.el.classList.add('pf-md'); md.el.querySelector('.mh span').innerHTML = `Создать <small>| ${c ? 'Редактировать' : 'Создать'}</small>`;
    A.t118.strahForma = Object.assign({ el: md.el, yop: md.yop, mj, ar, iz, saqla: () => md.el.querySelector('.mf .btn').click() }, F);
    return md;
  }
  // kartalar (etalon strah-otchet.jpg, tt-eshe.jpg): guruh sarlavhasi + oq kartalar (ikonka, ko'k qalin nom)
  const IKON = {
    hujjat: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
    pul: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="1.8"><path d="M3 7h18v12H3zM3 11h18M7 15h3"/></svg>',
    tekshir: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 14l2 2 4-4"/></svg>',
    qarz: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 10h4.5a1.8 1.8 0 0 1 0 3.6H9"/></svg>',
    almash: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="2" stroke-linecap="round"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>',
  };
  function kartalar(A, bd, guruhlar) {
    const { h } = A; const w = h('div', 'e118'); const K = [];
    guruhlar.forEach(([sar, kart]) => {
      if (sar) w.appendChild(h('h3', null, A.esc(sar)));
      const g = h('div', 'e118-g');
      kart.forEach(([id, nom, ik, fn]) => { const k = h('div', 'e118-k', `<div class="ic">${IKON[ik]}</div><div class="nm">${A.esc(nom)}</div>`); k.dataset.id = id; k.onclick = fn; g.appendChild(k); K.push(k); });
      w.appendChild(g);
    });
    bd.appendChild(w); return K;
  }
  const yoq = (A, nom) => () => A.xabar(nom + ': simulyatsiyada yo\'q (haqiqiy oyna surati olinmagan)', 'w');

  // ======================= ТОРГОВЫЕ ТОЧКИ (КАССА) → ЕЩЕ =======================
  // etalon tt-eshe.jpg: «Торговые точки»: Денежные поток филиалов (= 16-hisobot), Сверка суммы продаж в кассовой; «Взаиморасчеты c торговыми точками»: Погашения долга торговых точек, Взаиморасчеты
  function esheSahifa(A, bd) {
    A.sarlavha('Еще');
    const K = kartalar(A, bd, [['Торговые точки', [['otchet-pul', 'Денежные поток филиалов', 'pul', () => A.och('otchet-pul')], ['tt-sverka', 'Сверка суммы продаж в кассовой', 'tekshir', () => A.och('tt-sverka')]]],
      ['Взаиморасчеты c торговыми точками', [['tt-pog', 'Погашения долга торговых точек', 'qarz', () => A.och('tt-pog')], ['tt-vz', 'Взаиморасчеты', 'almash', () => A.och('tt-vz')]]]]);
    A.t118.eshe = { karta: i => K[i] };
  }
  // «Сверка суммы продаж в кассовой» (etalon tt-sverka.jpg): tepada «Смены» jadvali (tt-smeny sahifasining o'zi), pastda «Сверка суммы продаж в кассовой смене»:
  //   № Филиал Смена № Тип оплаты Способ оплаты Сумма Сумма пользователя Разница. Kassir smena yopishda summani kiritmaydi (simulyatsiyada) — jadval bo'sh, jami 0 (etalondagidek).
  function sverkaSahifa(A, bd) {
    const { h } = A; A.toliq(true);
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:56%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:56%;bottom:0');
    bd.append(tepa, past);
    const sm = AdminSim.sahifaOl('tt-smeny'); if (sm) sm(A, tepa);
    const hd = A.app.querySelector('.mn .hd'); const tt = hd && hd.querySelector('.tt');
    if (tt) { tt.textContent = 'Смены'; const b = h('span', 'bk', A.svg('<path d="M15 6l-6 6 6 6"/>', 12, '#fff', 3)); b.onclick = () => A.och('tt-eshe'); hd.insertBefore(b, tt); }
    past.appendChild(h('div', null, '⌄ Сверка суммы продаж в кассовой смене', 'position:absolute;left:6px;right:6px;top:0;height:24px;font-weight:600;font-size:12px;padding:4px 8px;background:#fff'));
    const yb = A.yangilaTugma(); yb.style.cssText += ';position:absolute;right:10px;top:28px;z-index:2'; past.appendChild(yb);
    const tb = A.jadval({ inset: '62px 6px 6px 6px', jami: ['Сумма', 'Сумма пользователя', 'Разница'], jamiBosh: true, qatorlar: [], ustunlar: [
      { n: 'Филиал', k: () => '', w: 160 }, { n: 'Смена №', k: () => '', w: 80 }, { n: 'Тип оплаты', k: () => '', w: 130 }, { n: 'Способ оплаты', k: () => '', w: 130 },
      { n: 'Сумма', k: () => '', o: 'n', w: 120 }, { n: 'Сумма пользователя', k: () => '', o: 'n', w: 140 }, { n: 'Разница', k: () => '', o: 'n', w: 120 }] });
    past.appendChild(tb); A.t118.sverka = { tb };
  }
  // «Погашения долга торговых точек» (etalon tt-pogashenie.jpg): Добавить · Поиск · Обновить · Фильтр · Экспорт EXCEL;
  //   № Филиал Тип оплаты Сумма Описание Дата создания Кем создан Кем изменен Дата изменения. «Добавить» oynasi (qoshimcha-2026-12-14.md): Филиал · Тип оплаты · Сумма · Примечание; Отменить | Сохранить.
  const pogL = D => D.ttPogash || (D.ttPogash = []);
  function pogSahifa(A, bd) {
    const { D } = A; A.toliq(true); let q = '';
    const pr = faol(A, 'tt-pog') ? predikat(A, 'tt-pog') : () => true;
    const ruy = () => pogL(D).filter(pr).filter(x => !q || [A.filial(x.filial).nom, x.tur, x.izoh].join(' ').toLowerCase().includes(q)).slice().reverse();
    const tb = A.jadval({ qatorlar: ruy(), jami: ['Сумма'], jamiBosh: true, ustunlar: [
      { n: 'Филиал', k: x => A.esc(A.filial(x.filial).nom || ''), w: 160 }, { n: 'Тип оплаты', k: x => A.esc(x.tur), w: 130 }, { n: 'Сумма', k: x => dot(x.summa), o: 'n', w: 110 },
      { n: 'Описание', k: x => A.esc(x.izoh), w: 220 }, { n: 'Дата создания', k: x => A.sanaVaqt(x.yaratildi), w: 110 }, { n: 'Кем создан', k: x => A.esc(x.kim), w: 70 },
      { n: 'Кем изменен', k: x => A.esc(x.kim), w: 70 }, { n: 'Дата изменения', k: x => A.sanaVaqt(x.yaratildi), w: 110 }] });
    bd.appendChild(tb);
    A.sarlavha('Погашения долга торговых точек', { orqaga: () => A.och('tt-eshe'), tugmalar: [A.tugma('Добавить', '', () => pogForma(A)), A.qidiruv(v => { q = v; tb.qayta(ruy()); }), A.yangilaTugma(),
      A.filtrTugma(() => filtrOyna(A, 'tt-pog')), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))] });
    A.t118.pog = { tb, yangi: f => pogForma(A, f) };
  }
  function pogForma(A, fid) {
    const { D, h } = A; const t = h('div');
    const fil = A.maydon('Филиал', 'select', fid || '', { majburiy: true, variantlar: [['', '']].concat(D.filiallar.filter(f => f.tur === 'ТТ').map(f => [f.id, f.nom])) });
    const tur = A.maydon('Тип оплаты', 'select', 'Наличные', { majburiy: true, variantlar: (AdminSim.TOLOV_TURLARI || ['Наличные']).map(x => [x, x]) });
    const sum = A.maydon('Сумма', 'number', '', { majburiy: true, n: true }), iz = A.maydon('Примечание', 'textarea', '');
    t.append(fil, tur, sum, iz);
    const md = A.modal('Погашения долга торговых точек', t, { w: 440, tugmalar: [['Отменить', 'rd', () => {}], ['Сохранить', '', () => {
      const s = parseFloat(String(sum.inp.value).replace(',', '.')) || 0;
      fil.xato(fil.inp.value ? '' : 'Обязательное поле'); sum.xato(s > 0 ? '' : 'Обязательное поле'); if (!fil.inp.value || !(s > 0)) return false;
      pogL(D).push({ id: 'tp' + (pogL(D).length + 1), filial: fil.inp.value, tur: tur.inp.value, summa: s, izoh: iz.inp.value.trim(), sana: D.bugun, yaratildi: vaqt(D), kim: D.foydalanuvchi });
      A.saqla(); A.xabar('Успешно'); A.yangila();
    }]] });
    A.t118.pogForma = { el: md.el, fil, tur, sum, iz, saqla: () => [...md.el.querySelectorAll('.mf .btn')].pop().click() };
    return md;
  }
  // «Взаиморасчеты c торговыми точками» (etalon tt-vzaimo.jpg, tt-vzaimo-akt-ikonka.jpg): Обновить · Фильтр (Дата c, По) · Экспорт EXCEL;
  //   № Торговая точка / Склад · Сальдо на начало · Дебет · Кредит · Сальдо на конец · «i» (Акт сверки); jami. Qatorlar — savdo nuqtalari (ТТ).
  // MANBA (14.12): haqiqiy Admin «Акт сверки» (etalon tt-akt-sverki.png) — Кредит = «Входящее перемещение №N» (ТТ ga kelgan tovar, chakana summa) va
  //   «Переоценка №N» (qayta baholash farqi, ±); Otajon aka «16 - Торговые точки Касса» 11:35–12:27: входящие — кредит (qarz), исходящие — дебет,
  //   to'lov qo'shilsa qarz kamayadi («Оплата наличный 500 000» akt ichida) → Дебет = ТТ dan chiquvchi ko'chirishlar + «Погашения долга».
  //   Ro'yxat raqamlari haqiqiydagidek (tt-vzaimo, 14.12): Кредит — faqat kiruvchi ko'chirishlar (qayta baholashsiz), Сальдо на начало = −(akt boshidagi saldo),
  //   Сальдо на конец = Сальдо на начало − Дебет + Кредит. Akt: «Сальдо на начало» = davrgacha (Кредит − Дебет), «Сальдо на конец» = −(bosh + Кредит − Дебет).
  //   Akt ichida to'lov qatorining matni «Оплата <тип>» — Otajon aka 12:11 («Оплата наличный 500 000»); chiquvchi ko'chirish matni — kiruvchi bilan bir xil shaklda (etalon yo'q).
  const vzHar = (A, f) => {   // ТТ bo'yicha hamma harakatlar: { sana, vaqt, mazmun, db, kr, izoh, kim, rev }
    const { D } = A; const L = [];
    const sumP = (p, kir) => p.qatorlar.reduce((s, q) => { const P = partiya(A, q.partiya); const d = kir && q.donaKir != null ? q.donaKir : q.dona; return s + d / (P.qadoqdagi || 1) * (P.chakana || 0); }, 0);
    (D.peremesheniyalar || []).forEach(p => {
      if (p.ga === f && p.holatKir === 'Активированный') L.push({ sana: p.sanaKir || p.sana, vaqt: p.yaratildi, mazmun: 'Входящее перемещение №' + p.raqam, db: 0, kr: sumP(p, true), izoh: p.izoh || '', kim: 'apteka' });
      if (p.dan === f && p.holatChiq === 'Активированный') L.push({ sana: p.sana, vaqt: p.yaratildi, mazmun: 'Исходящее перемещение №' + p.raqam, db: sumP(p, false), kr: 0, izoh: p.izoh || '', kim: 'apteka' });
    });
    (D.pereotsenkalar || []).filter(r => r.holat === 'Активированный').forEach(r => {
      const qs = (r.qatorlar || []).filter(q => partiya(A, q.partiya).filial === f); if (!qs.length) return;
      const kr = qs.reduce((s, q) => { const P = partiya(A, q.partiya); return s + (P.dona || 0) / (P.qadoqdagi || 1) * ((q.yangi || 0) - (q.eski || 0)); }, 0);
      L.push({ sana: r.aktivSana || r.sana, vaqt: r.ozgardi || r.yaratildi, mazmun: 'Переоценка №' + r.raqam, db: 0, kr, izoh: r.izoh || '', kim: 'apteka', rev: true });
    });
    pogL(D).filter(x => x.filial === f && x.faol !== false).forEach(x => L.push({ sana: x.sana, vaqt: x.yaratildi, mazmun: 'Оплата ' + String(x.tur || '').toLowerCase(), db: x.summa, kr: 0, izoh: x.izoh || '', kim: x.kim || 'apteka' }));
    return L.sort((a, b) => String(a.sana).localeCompare(String(b.sana)) || String(a.vaqt || '').localeCompare(String(b.vaqt || '')));
  };
  const vzDavr = (L, a, b, rev) => L.filter(x => x.sana >= a && x.sana <= b && (rev || !x.rev));
  const yig = (L, k) => L.reduce((s, x) => s + x[k], 0);
  const AKT_IK = '<span class="v118-akt" title="Акт сверки" style="font:italic 700 17px Georgia,serif;color:#1F2937;cursor:pointer;padding:0 6px">i</span>';
  function vzSahifa(A, bd) {
    const { D } = A; A.toliq(true);
    const S = holatS(A, 'tt-vz'); const dan = S.dan || AdminData.kunQosh(D.bugun, -30), po = S.po || D.bugun;
    const kun0 = AdminData.kunQosh(dan, -1);
    const rows = D.filiallar.filter(f => f.tur === 'ТТ').map(f => { const L = vzHar(A, f.id); const old = vzDavr(L, '0000', kun0, true); const dv = vzDavr(L, dan, po, false);
      const bosh = -(yig(old, 'kr') - yig(old, 'db')), db = yig(dv, 'db'), kr = yig(dv, 'kr'); return { f, bosh, db, kr, oxir: bosh - db + kr }; });
    const n = (nom, k) => ({ n: nom, k: z => dot(z[k], 0), o: 'n', w: 150, jm: r => dot(r.reduce((s, z) => s + z[k], 0), 0) });
    const tb = A.jadval({ qatorlar: rows, jami: true, ustunlar: [{ n: 'Торговая точка / Склад', k: z => A.esc(z.f.nom), w: 420 }, n('Сальдо на начало', 'bosh'), n('Дебет', 'db'), n('Кредит', 'kr'), n('Сальдо на конец', 'oxir'),
      { n: '', k: () => AKT_IK, w: 34 }] });
    const ulaQ = () => tb.querySelectorAll('tbody tr').forEach((tr, i) => { const z = rows[i]; if (!z || tr.classList.contains('jm')) return; tr.ondblclick = () => aktSverki(A, z.f.id);
      const ik = tr.querySelector('.v118-akt'); if (ik) ik.onclick = e => { e.stopPropagation(); aktSverki(A, z.f.id); }; });
    ulaQ();
    bd.appendChild(tb);
    const filtr = () => {
      const U = AdminSim.HB; const t = A.h('div'); const F = {};
      const r = A.h('div', 'hb-2'); F.dan = U.sanaF(A, 'Дата c', dan, { bugun: true }); F.po = U.sanaF(A, 'По', po); r.append(F.dan, F.po); t.appendChild(r);
      const md = A.modal('Фильтр', t, { w: 480, keng: true, tugmalar: [['Сбросить', 'rd', () => { A._f118['tt-vz'] = {}; A.yangila(); }], ['Применить', '', () => { A._f118['tt-vz'] = { dan: F.dan.iso || dan, po: F.po.iso || po }; A.yangila(); }]] });
      md.el.classList.add('hb-md', 'f118'); A.t118.filtr = { el: md.el, F, btn: U.fBtn(md.el), qol: () => U.fBtn(md.el)('Применить').click() }; return md;
    };
    A.sarlavha('Взаиморасчеты c торговыми точками', { orqaga: () => A.och('tt-eshe'), tugmalar: [A.yangilaTugma(), A.filtrTugma(filtr), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))] });
    A.t118.vz = { tb, rows, filtr, akt: id => aktSverki(A, id) };
  }
  // «Акт сверки c: <ТТ>» (etalon tt-akt-sverki.png): Сальдо на начало / Сальдо на конец; Поиск · Дата c (Сегодня) | По · Обновить · Экспорт EXCEL · Добавить;
  //   № Дата Содержание Дебет Кредит Примечания Кем создан Дата создания; 1-qator «Сальдо на начало» (davr boshidagi qoldiq); pastda soni va jami.
  //   «Добавить» — to'lov (Otajon aka 12:00: «торговая точка tanlanadi, тип оплаты … 500 000») — «Погашения долга торговых точек» oynasi, filial tanlangan holda.
  function aktSverki(A, fid, davr) {
    const { D, h } = A; const U = AdminSim.HB; const S0 = holatS(A, 'tt-vz');
    const dan = (davr && davr.dan) || S0.dan || AdminData.kunQosh(D.bugun, -30), po = (davr && davr.po) || S0.po || D.bugun;
    const L = vzHar(A, fid); const old = vzDavr(L, '0000', AdminData.kunQosh(dan, -1), true);
    const bosh = yig(old, 'kr') - yig(old, 'db');
    let q = '';
    const satr = () => [{ sana: dan, vaqt: dan + ' 00:00', mazmun: 'Сальдо на начало', db: bosh < 0 ? -bosh : 0, kr: bosh >= 0 ? bosh : 0, izoh: '', kim: '' }].concat(vzDavr(L, dan, po, true))
      .filter(x => !q || [x.mazmun, x.izoh].join(' ').toLowerCase().includes(q));
    const R = satr(); const jdb = yig(R, 'db'), jkr = yig(R, 'kr');
    const t = h('div');
    t.appendChild(h('div', null, `<div style="font-size:13px;color:#4B5563;margin:-4px 0 4px"><b>Сальдо на начало:</b> ${dot(bosh, 0)}</div><div style="font-size:13px;color:#4B5563;margin-bottom:12px"><b>Сальдо на конец:</b> ${dot(-(jkr - jdb), 0)}</div>`));
    const bar = h('div', null, null, 'display:flex;gap:10px;align-items:flex-end;margin-bottom:10px');
    const qi = h('div', 'hb-in', '<input placeholder="Поиск">'); qi.style.cssText += ';flex:1.3;height:38px'; const qinp = qi.querySelector('input');
    const sd = U.sanaF(A, 'Дата c', dan, { bugun: true }), sp = U.sanaF(A, 'По', po); sd.style.flex = sp.style.flex = '1'; sd.style.marginBottom = sp.style.marginBottom = '0';
    let md = null;
    const yb = A.tugma('Обновить', 'lt', () => { md.yop(); aktSverki(A, fid, { dan: sd.iso || dan, po: sp.iso || po }); });
    const eb = A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'));
    const db = A.tugma('Добавить', '', () => pogForma(A, fid));
    bar.append(qi, sd, sp, yb, eb, db); t.appendChild(bar);
    const ust = [{ n: 'Дата', k: x => A.sana(x.sana), w: 96 }, { n: 'Содержание', k: x => A.esc(x.mazmun), w: 160, o: 'n' }, { n: 'Дебет', k: x => dot(x.db, 0), o: 'n', w: 120, jm: r => dot(yig(r, 'db'), 0) },
      { n: 'Кредит', k: x => dot(x.kr, 0), o: 'n', w: 120, jm: r => dot(yig(r, 'kr'), 0) }, { n: 'Примечания', k: x => A.esc(x.izoh), w: 134, o: 'n' }, { n: 'Кем создан', k: x => A.esc(x.kim), w: 64 },
      { n: 'Дата создания', k: x => x.vaqt ? A.sanaVaqt(x.vaqt) : '', w: 132 }];
    const jt = A.jadval({ qatorlar: R, jami: true, ustunlar: ust }); jt.style.cssText += ';position:relative;height:260px;inset:auto';
    t.appendChild(jt);
    qinp.oninput = () => { q = qinp.value.trim().toLowerCase(); if (jt.qayta) jt.qayta(satr()); };
    md = A.modal('Акт сверки c: ' + (A.filial(fid).nom || ''), t, { w: 970 });
    A.t118.akt = { el: md.el, yop: md.yop, R, bosh, oxir: -(jkr - jdb), jt, dobavit: db, yangila: yb };
    return md;
  }

  // ======================= 13, 14, 15, 23-HISOBOTLAR =======================
  // Etalon — haqiqiy Admin 1.1.8 (etalon-1.1.8/otchet-13.jpg, qoshimcha-2026-12-14.md): sarlavhada «Представитель» (majburiy, qizil ramka) + «Список представителей»,
  //   Поиск (F2), Обновить, Фильтр, Экспорт EXCEL; vakil tanlanmasa jadval bo'sh («Отсутствуют данные»). Ustunlar — haqiqiydagidek.
  //   Приход — davrdagi faol kirimlar (qadoq), Продажа — davrdagi cheklar (qadoq), Остаток — hozirgi qoldiq, Входящая/Исходящая перемещение — davrdagi faol ko'chirishlar.
  //   TAXMIN: «Покупная цена» — partiyalar o'rtacha xarid narxi, «Сумма покупная» = Покупная цена × Остаток; vakil tovarlari — D.vakillar[i].tovarlar
  //   (simulyatsiyada vakillar ro'yxati bo'sh — «Доп. функции → Представитель товаров» — shuning uchun jadval doim bo'sh, haqiqiydagidek).
  const kolK = q => (q.qadoqSoni || 0) + (q.dona || 0) / (q.qadoqdagi || 1);
  function harakat(A, S, guruh) {
    const D = A.D; const dan = S.dan, po = S.po; const fl = S.fil && S.fil.length ? S.fil : null;
    const m = {}; const kalit = (f, t, x) => guruh === 'nom' ? t : guruh === 'post' ? f + '|' + t + '|' + x : f + '|' + t;
    const z = (f, t, x) => { const k = kalit(f, t, x); return m[k] || (m[k] = { f, t, x, pr: 0, sot: 0, ost: 0, kir: 0, chq: 0, xs: 0, xn: 0, post: '' }); };
    const ok = f => !fl || fl.includes(f);
    D.kirimlar.filter(k => k.holat === 'Активированный' && k.sana >= dan && k.sana <= po && ok(k.filial)).forEach(k => k.qatorlar.forEach(q => { const r = z(k.filial, q.tovar, k.sana); r.pr += kolK(q); r.post = A.post(k.post).nom || ''; }));
    if (guruh !== 'post') D.cheklar.filter(c => c.sana >= dan && c.sana <= po && ok(c.filial)).forEach(c => c.qatorlar.forEach(q => { z(c.filial, q.tovar).sot += q.dona / (A.tovar(q.tovar).qadoq || 1); }));
    D.partiyalar.filter(p => p.dona > 0 && ok(p.filial)).forEach(p => { const r = z(p.filial, p.tovar, guruh === 'post' ? p.kirimSana : undefined); r.ost += p.dona / (p.qadoqdagi || 1); r.xs += p.xarid * p.dona / (p.qadoqdagi || 1); r.xn += p.dona / (p.qadoqdagi || 1);
      if (guruh === 'post' && !r.post) r.post = A.post((D.kirimlar.find(k => k.id === p.kirim) || {}).post).nom || ''; });
    if (guruh !== 'post') D.peremesheniyalar.filter(p => p.holatChiq === 'Активированный' && p.sana >= dan && p.sana <= po).forEach(p => p.qatorlar.forEach(q => { const P = partiya(A, q.partiya); if (!P.tovar) return; const u = q.dona / (P.qadoqdagi || 1);
      if (ok(p.dan)) z(p.dan, P.tovar).chq += u; if (p.holatKir === 'Активированный' && ok(p.ga)) z(p.ga, P.tovar).kir += u; }));
    // oxirgi kirim yetkazib beruvchisi (13, 15)
    if (guruh !== 'post') Object.values(m).forEach(r => { const k = D.kirimlar.filter(k => k.holat === 'Активированный' && k.qatorlar.some(q => q.tovar === r.t)).slice(-1)[0]; r.post = k ? A.post(k.post).nom || '' : ''; });
    let rows = Object.values(m).map(r => Object.assign(r, { narx: r.xn ? r.xs / r.xn : (A.tovar(r.t).xarid || 0) })).map(r => Object.assign(r, { sum: r.narx * r.ost }));
    if (S.nol) rows = rows.filter(r => r.pr || r.sot || r.ost || r.kir || r.chq);
    if (S.q) rows = rows.filter(r => (A.tovar(r.t).nom || '').toLowerCase().includes(S.q));
    return rows.sort((a, b) => (A.tovar(a.t).nom || '').localeCompare(A.tovar(b.t).nom || '', 'ru') || String(a.f).localeCompare(String(b.f)) || String(a.x).localeCompare(String(b.x)));
  }
  const HIS = {
    'otchet-13': { nom: 'Отчет для представителя', g: 'fil', vakil: true, ust: ['fil', 'nom', 'ich', 'post', 'narx', 'sum', 'pr', 'sot', 'ost', 'kir', 'chq'] },
    'otchet-14': { nom: 'Отчет для представителя на дату поставки', g: 'post', vakil: true, ust: ['fil', 'nom', 'ich', 'post', 'dp', 'narx', 'sum', 'pr', 'sot', 'ost'] },
    'otchet-15': { nom: 'Отчет для представителя по наименованию', g: 'nom', vakil: true, ust: ['nom', 'ich', 'narx', 'sum', 'pr', 'sot', 'ost', 'kir', 'chq'] },
  };
  function hisobotSahifa(A, bd, kod) {
    const U = AdminSim.HB; const C = HIS[kod]; const { h } = A;
    const S = U.st(A, kod, () => ({ dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, fil: [], nol: true, q: '', vakil: '' }));
    A.toliq(true);
    const q = v => U.num(v[0], v[1], v[2] || 96);
    const US = { fil: { n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 150 }, nom: { n: 'Наименование', k: z => A.esc(A.tovar(z.t).nom || ''), w: 240 },
      ich: { n: 'Производитель', k: z => A.esc(A.tovar(z.t).ich || ''), w: 130 }, post: { n: 'Поставщик', k: z => A.esc(z.post), w: 150 }, dp: { n: 'Дата поставки', k: z => z.x ? A.sana(z.x) : '', w: 100 },
      narx: Object.assign(q(['Покупная цена', z => z.narx]), { jm: () => '' }), sum: q(['Сумма покупная', z => z.sum, 110]), pr: q(['Приход', z => z.pr, 80]), sot: q(['Продажа', z => z.sot, 80]), ost: q(['Остаток', z => z.ost, 80]),
      kir: q(['Входящая перемещение', z => z.kir, 110]), chq: q(['Исходящая перемещение', z => z.chq, 110]) };
    const vk = () => (A.D.vakillar || []).find(x => x.id === S.vakil);
    const rows = () => { const v = vk(); if (!v) return []; const tv = new Set(v.tovarlar || []); return harakat(A, S, C.g).filter(z => tv.has(z.t)); };
    const jd = U.jadval(A, { key: kod, thL: true, cb: false, rows: rows(), jami: true, ust: C.ust.map(k => US[k]) });
    const qayta = () => jd.qayta(rows());
    const v = h('select', 'v118', '<option value=""></option>' + (A.D.vakillar || []).map(x => `<option value="${A.esc(x.id)}">${A.esc(x.fio)}</option>`).join(''));
    const vw = h('label', 'v118w', '<span>Представитель</span>'); vw.appendChild(v); const qiz = () => vw.classList.toggle('xt', !S.vakil);
    v.value = S.vakil; qiz(); v.onchange = () => { S.vakil = v.value; qiz(); qayta(); };
    const lb = h('span', 'v118b', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2"><path d="M4 6l1.5 1.5L8 5M11 6h9M4 13h4v4H4zM11 15h9"/></svg>'); lb.title = 'Список представителей'; lb.onclick = () => A.och('dop-vakil');
    const tg = [vw, lb, U.qidB(A, 'Поиск (F2)', S.q, x => { S.q = x; qayta(); }), U.obB(A, qayta), U.ftB(A, filtr), U.exB(A)];
    A.sarlavha(C.nom, { orqaga: () => A.och('otchet'), tugmalar: tg });
    jd.style.top = '6px'; bd.appendChild(jd);
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil);
      t.appendChild(U.davr(A, S, F, 'Дата с'));
      t.appendChild(F.fil = U.tanlov(A, 'Филиал(ы)', A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), sf));
      F.nol = U.belgiF(A, 'Скрыть нулевые позиции', S.nol); t.appendChild(F.nol);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, fil: [], nol: true }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf], nol: F.nol.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); U.yopDd(md.el); A.t118.filtr = Object.assign({ el: md.el, yop: md.yop, btn: U.fBtn(md.el), qol: () => U.fBtn(md.el)('Применить').click() }, F); return md;
    }
    A.t118.hisobot = { jd, S, filtr, vakil: vw, qatorlar: () => [...jd.querySelectorAll('tbody tr.r')].map(tr => [...tr.children].map(td => td.textContent.trim())) };
  }
  // 23. Оперативный отчет — faqat Excel (md: «Отчет доступен только в виде Excel-файла для скачивания.»): Фильтр (Дата c, По, Филиалы) · Экспорт EXCEL
  function hisobot23(A, bd) {
    const U = AdminSim.HB; const { h } = A; A.toliq(true);
    const S = U.st(A, 'otchet-23', () => ({ dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, fil: [] }));
    const filtr = () => { const t = h('div'); const F = {}; const sf = new Set(S.fil); t.appendChild(U.davr(A, S, F, 'Дата c')); t.appendChild(F.fil = U.tanlov(A, 'Филиалы', A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), sf));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => Object.assign(S, { dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, fil: [] })], ['Применить', '', () => Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf] })]] });
      md.el.classList.add('hb-md'); U.yopDd(md.el); return md; };
    A.sarlavha('Оперативный отчет по ключевым показателях', { orqaga: () => A.och('otchet'), tugmalar: [U.ftB(A, filtr), U.exB(A)] });
    bd.appendChild(h('div', 'r118-x', 'Отчет доступен только в виде Excel-файла для скачивания.'));
  }

  // ======================= 25, 26, 27 (референтные цены) va 29 (страховые компании) =======================
  // Etalon — haqiqiy Admin 1.1.8 (qoshimcha-2026-12-14.md): sarlavha, tugmalar, filtr maydonlari va ustunlar so'zma-so'z.
  //   Simulyatsiyada yangi referent narxlar ro'yxati ham, sug'urta orqali sotuv ham yo'q — jadval bo'sh («Отсутствуют данные»): ma'lumot o'ylab topilmaydi.
  const REF_BOSH = ['Oson ID', 'Наименование', 'Производитель'];
  const REF_PARTIYA = ['Срок годности', 'Дата прихода', 'Поставщик'];
  const REF_YANGI = ['Планируемая референтная оптовая цена (с ноября 2026 года)', 'Новая розничная референтная цена (с декабря 2026 года, +20% к оптовой цене)', 'Текущая розничная референтная цена', 'Изменение розничной референтной цены, %', 'Остаток'];
  const REF_PROGNOZ = ['Средн. дневные продажи за 60 дней (уп.)', 'Средн. дневные продажи за 7 дней (уп.)', 'Динамика продаж, %', 'Остаток до переоценки, дни', 'Прогноз реализации, дни', 'Прогноз потерь', 'Рекомендация дневных продаж для исключения потерь, упаковок/день'];
  const BOSH_H = {
    'otchet-25': { nom: 'Контроль потерь при снижении референтных цен (01.03.2026 СТАРЫЙ)', nadatu: false,
      ust: REF_BOSH.concat(REF_PARTIYA, ['Актуальная реф. опт. цена', 'Новая реф. розн. цена c марта 2026 года (+20% к опт. цене)', 'Остаток', 'Стоимость остатка по закупочной цене', 'Закупочная цена', 'Потеря на 1 уп.', 'Общая потенциальная потеря']) },
    'otchet-26': { nom: 'Контроль потерь при снижении референтных цен (01.09.2026 НОВЫЙ)', nadatu: true,
      ust: REF_BOSH.concat(REF_PARTIYA, REF_YANGI, ['Закупочная цена', 'Стоимость остатка по закупочной цене', 'Потеря на 1 уп.', 'Общая потенциальная потеря'], REF_PROGNOZ) },
    'otchet-27': { nom: 'Контроль потерь при снижении референтных цен (Сводный по сети, 01.09.2026 НОВЫЙ)', nadatu: true,
      ust: REF_BOSH.concat(REF_YANGI, ['Средняя закупочная цена', 'Стоимость остатка по закупочной цене', 'Средняя потеря на 1уп.', 'Общая потенциальная потеря'], REF_PROGNOZ) },
  };
  function bushSahifa(A, bd, kod) {
    const U = AdminSim.HB; const C = BOSH_H[kod]; const { h } = A; A.toliq(true);
    const S = U.st(A, kod, () => ({ fil: [], sana: A.D.bugun, kurs: '', zarar: false, q: '' }));
    const jd = U.jadval(A, { key: kod, thL: true, cb: false, rows: [], ust: C.ust.map(n => ({ n, k: () => '', w: n.length > 30 ? 150 : 100 })) });
    const filtr = () => {
      const t = h('div'); const F = {}; const sf = new Set(S.fil);
      t.appendChild(F.fil = U.tanlov(A, 'Филиал(ы)', A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), sf));
      if (C.nadatu) { t.appendChild(F.sana = U.sanaF(A, 'На дату', S.sana, { bugun: true })); const k = h('div', 'hb-fl', '<label>Курс доллара (ЦБ На дату)</label>'); const i = h('div', 'hb-in', '<input>'); k.appendChild(i); F.kurs = i.querySelector('input'); F.kurs.value = S.kurs; t.appendChild(k); }
      F.zarar = U.belgiF(A, 'Показать только товары с потерями', S.zarar); t.appendChild(F.zarar);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => Object.assign(S, { fil: [], sana: A.D.bugun, kurs: '', zarar: false })],
        ['Применить', '', () => Object.assign(S, { fil: [...sf], sana: F.sana ? F.sana.iso || S.sana : S.sana, kurs: F.kurs ? F.kurs.value.trim() : '', zarar: F.zarar.on })]] });
      md.el.classList.add('hb-md'); U.yopDd(md.el); A.t118.filtr = Object.assign({ el: md.el, yop: md.yop, btn: U.fBtn(md.el) }, F); return md;
    };
    A.sarlavha(C.nom, { orqaga: () => A.och('otchet'), tugmalar: [U.qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; }), U.ftB(A, filtr), U.exB(A)] });
    jd.style.top = '6px'; bd.appendChild(jd);
    A.t118.hisobot = { jd, S, filtr };
  }
  // 29. Отчет продаж по страховым компаниям (Страхование → Отчеты ham shu sahifa): Экспорт EXCEL, Экспорт реимбурсации (bo'sh jadvalda o'chiq), ⟳, Фильтр
  const H29 = ['Страховая компания', '№ страхового полиса', 'Ф.И.О. Клиента', 'Номер телефона клиента', 'Примечания', 'Филиал', 'Фискальный чек', 'DMED', 'Тип рецепта', 'Номер чека', 'Кем создан', 'Дата создания', 'Дата',
    'Oson ID', 'Наименование', 'Производитель', 'Ед. изм.', 'ИКПУ (МХИК)', 'Ед. изм. из tasnif', 'Кол-во', 'Отпускная цена', 'Сумма', 'Платежная страховая компания', 'Оплата наличными', 'Uzcard', 'Humo', 'Кредит', 'Маркировка'];
  function hisobot29(A, bd, p) {
    const U = AdminSim.HB; const { h } = A; A.toliq(true);
    const S = U.st(A, 'otchet-29', () => ({ dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, fil: A.D.filiallar.map(f => f.id), komp: [], polis: '', fisk: '', tip: '', mark: true }));
    const jd = U.jadval(A, { key: 'otchet-29', thL: true, cb: false, rows: [], ust: H29.map(n => ({ n, k: () => '', w: n.length > 20 ? 140 : 100 })) });
    const filtr = () => {
      const t = h('div'); const F = {}; const sf = new Set(S.fil), sk = new Set(S.komp);
      t.appendChild(U.davr(A, S, F, 'Дата c'));
      t.appendChild(F.fil = U.tanlov(A, 'Филиалы', A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), sf));
      t.appendChild(F.komp = U.tanlov(A, 'Страховые компании', kompaniyalar(A.D).map(c => [c.id, c.nom]), sk));
      const mt = (l, v) => { const k = h('div', 'hb-fl', `<label>${l}</label>`); const i = h('div', 'hb-in', '<input>'); k.appendChild(i); const inp = i.querySelector('input'); inp.value = v; t.appendChild(k); return inp; };
      F.polis = mt('№ страхового полиса', S.polis); F.fisk = mt('Фискальный чек', S.fisk);
      F.tip = U.tanlov(A, 'Тип рецепта', [['', 'Все']], new Set([''])); t.appendChild(F.tip);
      F.mark = U.belgiF(A, 'Показывать маркировки', S.mark); t.appendChild(F.mark);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => Object.assign(S, { dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, komp: [], polis: '', fisk: '', mark: true })],
        ['Применить', '', () => Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf], komp: [...sk], polis: F.polis.value.trim(), fisk: F.fisk.value.trim(), mark: F.mark.on })]] });
      md.el.classList.add('hb-md'); U.yopDd(md.el); A.t118.filtr = Object.assign({ el: md.el, yop: md.yop, btn: U.fBtn(md.el) }, F); return md;
    };
    const ochiq = (t) => { const b = h('span', 'hb-ex', t); b.style.cssText = 'color:rgba(0,0,0,.26);background:rgba(0,0,0,.12);border-color:transparent;cursor:default'; return b; };
    A.sarlavha('Отчет продаж по страховым компаниям', { orqaga: () => A.och(p === 's' ? 'strah-otchet' : 'otchet'), tugmalar: [ochiq('Экспорт EXCEL'), ochiq('Экспорт реимбурсации'), U.obB(A, () => jd.qayta([])), U.ftB(A, filtr)] });
    jd.style.top = '6px'; bd.appendChild(jd);
    A.t118.hisobot = { jd, S, filtr };
  }

  // ======================= RO'YXATGA OLISH (faqat o'quvchi rejimi) =======================
  let tayyor = false;
  function royxat() {
    if (tayyor) return; tayyor = true;
    const ust = (nom, fn) => { const eski = AdminSim.sahifaOl(nom); AdminSim.sahifa(nom, (A, bd, p) => TL() ? fn(A, bd, p) : eski ? eski(A, bd, p) : undefined); };
    ust('strah', strahSahifa);
    AdminSim.sahifa('strah-otchet', (A, bd) => { A.sarlavha('Отчеты'); const K = kartalar(A, bd, [['', [['otchet-29', 'Отчет продаж по страховым компаниям', 'hujjat', () => A.och('otchet-29', 's')]]]]); A.t118.strahOtchet = { karta: i => K[i] }; });
    AdminSim.submenyu('strah', [['strah', 'Компании'], ['strah-otchet', 'Отчеты']]);
    AdminSim.sahifa('tt-eshe', esheSahifa); AdminSim.sahifa('tt-sverka', sverkaSahifa); AdminSim.sahifa('tt-pog', pogSahifa); AdminSim.sahifa('tt-vz', vzSahifa);
    Object.keys(HIS).forEach(k => AdminSim.sahifa(k, (A, bd) => hisobotSahifa(A, bd, k)));
    AdminSim.sahifa('otchet-23', hisobot23); AdminSim.sahifa('otchet-29', hisobot29);
    Object.keys(BOSH_H).forEach(k => AdminSim.sahifa(k, (A, bd) => bushSahifa(A, bd, k)));
    const O = AdminSim.HB && AdminSim.HB.OCH_ASOSIY; if (O) Object.assign(O, { 13: 'otchet-13', 14: 'otchet-14', 15: 'otchet-15', 23: 'otchet-23', 25: 'otchet-25', 26: 'otchet-26', 27: 'otchet-27', 29: 'otchet-29' });
  }

  // ======================= QOBIQQA ILGAK =======================
  function ula(A) {
    A.t118 = A.t118 || {}; A._f118 = A._f118 || {};
    A.t118.filtrQoy = (sah, o) => { A._f118[sah] = Object.assign({}, o); Object.keys(A._f118[sah]).forEach(k => { const v = A._f118[sah][k]; if (Array.isArray(v)) A._f118[sah][k] = new Set(v); }); if (sah === 'otkaz') A._okOst = o.ost ? [].concat(o.ost) : null; A.yangila(); };
    const j0 = A.jadval;
    A.jadval = o => {
      o = ustunTuzat(A, o);
      const F = A._fl118;
      if (F && !F.ish) {
        F.ish = true;
        if (faol(A, F.sah)) {
          const pr = predikat(A, F.sah);
          const wr = u => Object.assign({}, u, u.j ? { j: r => u.j(r.filter(pr)) } : {}, u.jm ? { jm: r => u.jm(r.filter(pr)) } : {});
          const tb = j0(Object.assign({}, o, { qatorlar: (o.qatorlar || []).filter(pr), ustunlar: o.ustunlar.map(wr) }));
          const q0 = tb.qayta; tb.qayta = r => q0((r || []).filter(pr)); return tb;
        }
      }
      return j0(o);
    };
    const och0 = A.och;
    A.och = (nom, param, oTarix) => {
      const asos = String(nom).split(':')[0];
      hisoblagich(A);
      A._fl118 = CFG[asos] && asos !== 'strah' && asos !== 'tt-pog' ? { sah: asos, ish: false } : null;
      let r; try { r = och0(nom, param, oTarix); } finally { A._fl118 = null; }
      // «Фильтр» tugmasi → haqiqiy oyna (toast o'rniga)
      const sah = A.joriy;
      if (CFG[sah] && sah !== 'strah' && sah !== 'tt-pog') {
        const hd = A.app.querySelector('.mn .hd');
        const fb = hd && [...hd.children].find(e => /^Фильтр/.test(e.textContent.trim()));
        if (fb) { fb.onclick = () => filtrOyna(A, sah); fb.dataset.f118 = faol(A, sah) ? '1' : ''; }
        if (M5_SAH.includes(sah) && faol(A, sah)) { const pr = predikat(A, sah); A.app.querySelectorAll('.mn .m5-tb').forEach(tb => { if (tb.qayta && Array.isArray(tb.rows)) tb.qayta(tb.rows.filter(pr)); }); }
      }
      return r;
    };
  }

  const b0 = AdminSim.build;
  AdminSim.build = function (mount, opt) {
    if (!TL()) return b0.apply(this, arguments);
    royxat();
    const A = b0.apply(this, arguments);
    ula(A);
    const T = A.tarix.length; A.och(A.joriy, A.param, true); A.tarix.length = T;
    return A;
  };
  AdminSim.filtr118 = { CFG, predikat, holatS };
})();
