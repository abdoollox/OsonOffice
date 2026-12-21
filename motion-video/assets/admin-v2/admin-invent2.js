// Admin simulyatsiyasi v2 (1.1.7) — «Инвентаризация (v2)». Manba: test baza 2026-11-28 (oson-kassa-kurs/admin/test-baza-2026-11-28/farqlar.md → «Инвентаризация (v2)»).
// Test bazada ko'rilgan: ro'yxat (ustunlar, holatlar), «Новый» (7 yorliq), Черновик hujjati, keyingi holatlardagi hujjat (По наименованию / По партии, filtr, «i»), «Просмотр».
// Ko'rilMAgan va TAXMIN qilingan (videoda tekshirish kerak):
//   - «Начать» → «В ожидании» (kassaga yuboriladi), sinxronizatsiyada → «В процессе» (simulyatsiyada «Обновить» yoki 20 s);
//   - sanash kassada bo'ladi — simulyatsiyada «Просмотр» oynasida partiya ustiga bosib kiritiladi (yozuv «kassir» nomidan);
//   - «Пересчет» — «Завершен» hujjatda farqli qatorlar qayta sanashga yuboriladi; «Отменить» — «В процессе» ga qaytaradi;
//   - «Активировать» — qoldiq faktga tenglashtiriladi (alohida оприходование/списание hujjati yaratilmaydi);
//   - Разница = Кол-во по факту + Кол-во продаж − Кол-во по программе (sanash paytidagi sotuv hisobga olinadi);
//   - har tanlangan filial uchun alohida hujjat yaratiladi.
// Video uchun: A.och('invent2'), A.inv2.yangi() → A.inv2.forma { tab(i), keyingi(), zavershit() }; A.och('inv2Doc', id); A.och('inv2Pros', id).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const vaqt = (D, sek) => D.bugun + ' ' + new Date().toTimeString().slice(0, sek ? 8 : 5);
  const P = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const HOLAT = ['Черновик', 'В ожидании', 'В процессе', 'Пересчет', 'Завершен', 'Активированные'];
  AdminSim.submenyu('invent2', [['invent2', 'Все']].concat(HOLAT.map(x => ['invent2:' + x, x])));

  // ATX (tovar nomidan; simulyatsiya uchun qisqa ro'yxat)
  const ATX = [[/Парацетамол|Анальгин|Цитрамон/, 'N02B', 'Прочие анальгетики и антипиретики'], [/Ибупрофен/, 'M01A', 'Нестероидные противовоспалительные препараты'],
    [/Но-шпа/, 'A03A', 'Препараты для лечения функциональных нарушений ЖКТ'], [/Аспирин/, 'B01A', 'Антитромботические средства'],
    [/Лоратадин|Супрастин|Цетиризин/, 'R06A', 'Антигистаминные средства системного действия'], [/Амоксициллин|Азитромицин|Цефтриаксон/, 'J01', 'Антибактериальные препараты системного действия'],
    [/Омепразол/, 'A02B', 'Препараты для лечения язвенной болезни'], [/Панкреатин|Мезим/, 'A09A', 'Ферментные препараты'], [/Смекта|Регидрон|уголь|Лоперамид/, 'A07', 'Противодиарейные препараты'],
    [/Амброксол|АЦЦ|Лазолван/, 'R05C', 'Отхаркивающие препараты'], [/Гексорал/, 'R02A', 'Препараты для лечения заболеваний горла'], [/Називин|Отривин|Аквамарис/, 'R01A', 'Деконгестанты для местного применения'],
    [/Каптоприл|Эналаприл|Лозартан/, 'C09', 'Средства, действующие на ренин-ангиотензиновую систему'], [/Амлодипин/, 'C08C', 'Блокаторы кальциевых каналов'], [/Бисопролол/, 'C07A', 'Бета-адреноблокаторы'],
    [/Аторвастатин/, 'C10A', 'Гиполипидемические средства'], [/Метформин|Глибенкламид/, 'A10B', 'Гипогликемические препараты'], [/Валидол|Корвалол/, 'C01E', 'Прочие препараты для лечения заболеваний сердца'],
    [/Глицин/, 'N06B', 'Психостимуляторы и ноотропы'], [/Магне|Витамин|Аскорутин|Компливит/, 'A11', 'Витамины']];
  const atx = t => (ATX.find(a => a[0].test(t.nom)) || [0, 'V03', 'Прочие лечебные средства']).slice(1);
  // saqlash joylari (simulyatsiya uchun o'ylab topilgan)
  const GURUH = [{ id: 'g1', nom: 'Торговый зал', izoh: 'Витрины и полки', masul: 'farm1' }, { id: 'g2', nom: 'Материальная комната', izoh: 'Запас аптеки', masul: 'farm2' }];
  const JOY = [{ id: 'j1', nom: 'Витрина 1', g: 'g1' }, { id: 'j2', nom: 'Витрина 2', g: 'g1' }, { id: 'j3', nom: 'Полка A', g: 'g1' }, { id: 'j4', nom: 'Шкаф Б', g: 'g2' }, { id: 'j5', nom: 'Холодильник', g: 'g2' }];
  const joyT = t => JOY[parseInt(t.id.slice(1)) % JOY.length];
  const SHABLON = [{ id: 's1', nom: 'Антибиотики' }, { id: 's2', nom: 'Сердечно-сосудистые' }];
  const shabTov = (A, s) => A.D.tovarlar.filter(t => s === 's1' ? /^J01/.test(atx(t)[0]) : /^C/.test(atx(t)[0]));
  const oid = t => 120000 + parseInt(t.id.slice(1)) * 37;

  // --- ma'lumot
  function M(A) {
    const { D } = A; if (D.inv2) return D.inv2;
    const X = D.inv2 = { sanoq: 0, hujjatlar: [] };
    // namunaviy hujjatlar (har holatdan biri bo'lsin — darsda ko'rsatish uchun)
    const yarat = (fil, sana, holat, izoh, ulush) => {
      const v = yangiHujjat(A, fil, sana, izoh, {}); v.holat = holat;
      if (holat !== 'Черновик') boshla(A, v);
      // sanalgan miqdor: ko'pi mos, har 7-chisida kamomad, har 11-chisida ortiqcha; har 5-chisida sanash paytida sotuv bo'lgan
      if (ulush) v.qatorlar.forEach((q, i) => q.pt.forEach((z, j) => { if ((i + j) % ulush[0] !== 0) return;
        z.sotuv = i % 5 === 2 ? Math.min(z.dastur, z.qadoq) : 0; let f = z.dastur - z.sotuv;
        if (i % 7 === 1) f = Math.max(0, f - (z.qadoq > 1 ? Math.ceil(z.qadoq / 2) : 1)); else if (i % 11 === 3) f += z.qadoq;
        z.yozuvlar.push({ dona: f, kim: ['kassir', 'farm1', 'farm2'][i % 3], vaqt: sana + ' 1' + (i % 9) + ':' + String(10 + (j * 7) % 49) + ':00', izoh: '' }); }));
      return v;
    };
    yarat('f2', AdminData.kunQosh(D.bugun, -20), 'Активированные', 'Плановая инвентаризация', [1]);
    yarat('f3', AdminData.kunQosh(D.bugun, -3), 'Завершен', '', [1]);
    yarat('f4', AdminData.kunQosh(D.bugun, -1), 'В процессе', 'Торговый зал', [2]);
    yarat('f2', D.bugun, 'Черновик', '', null);
    X.hujjatlar.forEach(v => { if (v.holat === 'Активированные') v.qabul = v.sana; });
    return X;
  }
  function yangiHujjat(A, fil, sana, izoh, F) {
    const { D } = A; const X = D.inv2 || M(A);
    const ok = t => (!F.atx || !F.atx.size || F.atx.has(atx(t)[0])) && (!F.ich || !F.ich.size || F.ich.has(t.ich)) && (!F.tov || !F.tov.size || F.tov.has(t.id))
      && (!F.guruh || !F.guruh.size || F.guruh.has(joyT(t).g)) && (!F.joy || !F.joy.size || F.joy.has(joyT(t).id)) && (!F.shab || !F.shab.size || [...F.shab].some(s => shabTov(A, s).includes(t)));
    const tovs = D.tovarlar.filter(t => ok(t) && D.partiyalar.some(p => p.tovar === t.id && p.filial === fil && p.dona > 0));
    const v = { id: 'iv' + (++X.sanoq) + '_' + Date.now() % 10000, raqam: 700 + X.sanoq, sana, filial: fil, izoh: izoh || '', holat: 'Черновик', yaratildi: sana + ' 10:05',
      qatorlar: tovs.map(t => ({ tovar: t.id, joy: joyT(t).nom, pt: [] })) };
    X.hujjatlar.push(v);
    return v;
  }
  // «Начать»: dastur bo'yicha miqdor shu paytdagi qoldiqdan olinadi (partiyalar bo'yicha)
  function boshla(A, v) {
    v.qatorlar.forEach(q => { q.pt = A.D.partiyalar.filter(p => p.tovar === q.tovar && p.filial === v.filial && p.dona > 0).map(p => ({ partiya: p.id, dastur: p.dona, sotuv: 0, qadoq: p.qadoqdagi, yozuvlar: [] })); });
    v.boshlandi = Date.now();
  }
  const fakt = z => z.yozuvlar.reduce((s, y) => s + y.dona, 0);
  const sanaldi = z => z.yozuvlar.length > 0;
  const farqZ = z => fakt(z) + (z.sotuv || 0) - z.dastur;
  const qS = q => { const r = { f: 0, s: 0, d: 0, farq: 0, sanaldi: q.pt.length > 0 && q.pt.every(sanaldi), biror: q.pt.some(sanaldi), qayta: !!q.qayta };
    q.pt.forEach(z => { r.f += fakt(z); r.s += z.sotuv || 0; r.d += z.dastur; }); r.farq = r.f + r.s - r.d; return r; };
  const holatQ = q => { const r = qS(q); return q.qayta ? 'Пересчет' : !r.biror ? 'Не проверено' : r.farq > 0 ? 'Излишки' : r.farq < 0 ? 'Недостачи' : 'Совпадает'; };
  const narx = (A, q) => { const p = q.pt[0] ? P(A, q.pt[0].partiya) : A.D.partiyalar.find(x => x.tovar === q.tovar) || {}; return p; };
  function summa(A, v) {
    const s = { rp: 0, rf: 0, rk: 0, ro: 0, xp: 0, xf: 0, xk: 0, xo: 0 };
    v.qatorlar.forEach(q => q.pt.forEach(z => { const p = P(A, z.partiya), k = p.qadoqdagi || 1, d = z.dastur / k, f = (fakt(z) + (z.sotuv || 0)) / k, o = Math.max(0, f - d), m = Math.max(0, d - f);
      s.rp += d * p.chakana; s.rf += f * p.chakana; s.ro += o * p.chakana; s.rk += m * p.chakana; s.xp += d * p.xarid; s.xf += f * p.xarid; s.xo += o * p.xarid; s.xk += m * p.xarid; }));
    if (v.holat === 'Черновик') v.qatorlar.forEach(q => D2(A).partiyalar.filter(p => p.tovar === q.tovar && p.filial === v.filial && p.dona > 0).forEach(p => { const d = p.dona / p.qadoqdagi; s.rp += d * p.chakana; s.xp += d * p.xarid; }));
    s.rfarq = s.rf - s.rp; s.xfarq = s.xf - s.xp; return s;
  }
  const D2 = A => A.D;
  // sinxronizatsiya (kassa): «В ожидании» → «В процессе»
  // O'quvchi simulyatsiyasida (window.SIM_TALABA) faqat kassadagi «Синхронизация» (maj === 'kassa') o'tkazadi
  const sinx = (A, v, maj) => { if (window.SIM_TALABA && maj !== 'kassa') return false; if (v.holat === 'В ожидании' && (maj || Date.now() - (v.yuborildi || 0) > 20000)) { v.holat = 'В процессе'; return true; } return false; };
  (AdminSim.kassaSinxlar = AdminSim.kassaSinxlar || []).push((A, c) => {
    const L = M(A).hujjatlar.filter(v => v.filial === c.filial && v.holat === 'В ожидании');
    if (c.ochiqChek && L.length) return { xato: 'Для продолжения инвентаризации закройте все чеки' };
    let n = 0; L.forEach(v => { if (sinx(A, v, 'kassa')) n++; }); if (n) A.saqla(); return { 'инвентаризация (v2)': n };
  });
  const sinxHamma = A => { let n = 0; M(A).hujjatlar.forEach(v => { if (sinx(A, v)) n++; }); if (n) A.saqla(); };
  const BELGI = s => s === 'Активированные' ? '<span class="st ak"><i style="width:12px;height:12px"></i></span>'
    : s === 'Завершен' ? '<span class="i2-b" title="Завершен" style="color:#22A45D">✓</span>'
    : s === 'В процессе' || s === 'Пересчет' || s === 'В ожидании' ? `<span class="i2-b" title="${s}"><svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 2.5L23 21.5H1z" fill="${s === 'Пересчет' ? '#E31B23' : '#F5A623'}"/><path d="M12 9v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18.2" r="1.3" fill="#fff"/></svg></span>`
    : '<span class="i2-b" title="Черновик"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#6B7280" stroke-width="2"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg></span>';
  const RANG = { 'Черновик': '#9AA3AF', 'В ожидании': '#F08C2B', 'В процессе': '#F5A623', 'Пересчет': '#E31B23', 'Завершен': '#2C5BB8', 'Активированные': '#22A45D' };

  // ======================= RO'YXAT =======================
  AdminSim.sahifa('invent2', (A, bd, holat) => {
    const { D, h } = A; sinxHamma(A);
    let q = '';
    const ruy = () => M(A).hujjatlar.filter(v => (!holat || v.holat === holat) && (!q || String(v.raqam).includes(q) || A.filial(v.filial).nom.toLowerCase().includes(q))).slice().reverse();
    const sm = v => summa(A, v);
    const tb = A.jadval({ qatorlar: ruy(), onRow: v => A.och('inv2Doc', v.id), ustunlar: [
      { n: 'Статус', k: v => BELGI(v.holat), w: 46, o: 'ui-c' }, { n: 'Филиал', k: v => A.filNom(v.filial), w: 170 }, { n: 'Док. номер', k: v => v.raqam, o: 'n', w: 70 }, { n: 'Дата', k: v => A.sana(v.sana), w: 80 },
      { n: 'Кол-во позиций', k: v => v.qatorlar.length, o: 'n', w: 80 },
      { n: 'Сумма розничная по программе', k: v => dot(sm(v).rp), o: 'n', w: 110 }, { n: 'Сумма розничная по факту', k: v => dot(sm(v).rf), o: 'n', w: 100 }, { n: 'Розничная сумма разницы', k: v => dot(sm(v).rfarq), o: 'n', w: 100 },
      { n: 'Сумма розничная недостачи', k: v => dot(sm(v).rk), o: 'n', w: 100 }, { n: 'Сумма розничная излишек', k: v => dot(sm(v).ro), o: 'n', w: 100 },
      { n: 'Сумма покупная по программе', k: v => dot(sm(v).xp), o: 'n', w: 110 }, { n: 'Сумма покупная по факту', k: v => dot(sm(v).xf), o: 'n', w: 100 }, { n: 'Покупная сумма разницы', k: v => dot(sm(v).xfarq), o: 'n', w: 100 },
      { n: 'Сумма покупная недостачи', k: v => dot(sm(v).xk), o: 'n', w: 100 }, { n: 'Сумма покупная излишек', k: v => dot(sm(v).xo), o: 'n', w: 100 },
      { n: 'Примечание', k: v => A.esc(v.izoh), w: 140 }, { n: 'Дата создания', k: v => A.sanaVaqt(v.yaratildi), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 70 },
      { n: 'Дата изменения', k: v => A.sanaVaqt(v.ozgardi || v.yaratildi), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 }] });
    bd.appendChild(tb);
    A.sarlavha('Инвентаризация (v2)', { qm: true, tugmalar: [A.tugma('Создать документ', '', () => yangi(A), true), A.yangilaTugma(() => { M(A).hujjatlar.forEach(v => sinx(A, v, true)); A.saqla(); A.yangila(); }),
      A.tugma('Экспорт в Excel', 'gh', () => A.excel()), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
    A.inv2 = Object.assign(A.inv2 || {}, { tb, yangi: () => yangi(A) });
  });

  const TL118 = () => window.SIM_TALABA === true;
  // ======================= «НОВЫЙ» (7 yorliq) =======================
  function yangi(A) {
    const { D, h } = A;
    const YOR = ['Основное', 'АТХ', 'Производители', 'Товары', 'Группы местохранения', 'Местохранения', 'Шаблоны Oson ID'];
    const F = { fil: new Set(), atx: new Set(), ich: new Set(), tov: new Set(), guruh: new Set(), joy: new Set(), shab: new Set() };
    const KEY = [null, 'atx', 'ich', 'tov', 'guruh', 'joy', 'shab'];
    let b = 0;
    const atxR = [...new Map(D.tovarlar.map(t => { const a = atx(t); return [a[0], a]; })).values()].sort((x, y) => x[0].localeCompare(y[0]));
    const ichR = [...new Set(D.tovarlar.map(t => t.ich))].sort((x, y) => x.localeCompare(y, 'ru'));
    // har yorliq: [ustunlar, qatorlar, kalit]
    const MAN = [null,
      [['Код - Наименование'], atxR.map(a => ({ id: a[0], c: [a[0] + ' - ' + a[1]] }))],
      [['Наименование', 'Варианты поиска', 'Страна'], ichR.map(n => ({ id: n, c: [n, n.toLowerCase().replace(/\s/g, ''), AdminSim.MAML ? AdminSim.MAML[n] || '' : ''] }))],
      [['Oson ID', 'Наименование', 'Производитель'], D.tovarlar.map(t => ({ id: t.id, c: [oid(t), t.nom, t.ich] }))],
      [['Группа', 'Примечание', 'Ответственное лицо'], GURUH.map(g => ({ id: g.id, c: [g.nom, g.izoh, g.masul] }))],
      [['Местохранение', 'Группа'], JOY.map(j => ({ id: j.id, c: [j.nom, GURUH.find(g => g.id === j.g).nom] }))],
      [['Наименование', 'Кол-во товаров'], SHABLON.map(s => ({ id: s.id, c: [s.nom, shabTov(A, s.id).length] }))]];
    const t = h('div', 'i2-new');
    const tabs = h('div', 'i2-tabs'), tana = h('div', 'i2-tana');
    t.append(tabs, tana);
    const sana = A.maydon('Дата', 'date', D.bugun, { majburiy: true }), izoh = A.maydon('Примечание', 'textarea', '');
    const qidir = {};
    function chiz() {
      tabs.innerHTML = ''; YOR.forEach((n, i) => { const s = h('span', i === b ? 'on' : '', n); s.onclick = () => { b = i; chiz(); }; tabs.appendChild(s); });
      tana.innerHTML = '';
      if (b === 0) {
        const fw = h('div', 'fld'); fw.innerHTML = '<label>Филиалы <b>*</b></label>'; const fl = h('div', 'i2-fil');
        D.filiallar.filter(f => !f.tizim).forEach(f => { const l = A.belgi(A.filNom(f.id), F.fil.has(f.id)); l.inp.onchange = () => { l.inp.checked ? F.fil.add(f.id) : F.fil.delete(f.id); fw.classList.remove('err'); }; fl.appendChild(l); });
        fw.appendChild(fl); A.inv2.forma.filW = fw;
        if (!TL118()) { tana.append(sana, fw, izoh); return; }
        // o'quvchi rejimi — haqiqiy 1.1.8 «Основное» (qoshimcha-2026-12-14.md): Дата · Филиалы (☐ Выбрать все филиалы) · Примечание · ☐ Объединять по серии и сроку ·
        //   Порядок распределения (◉ Сначала дорогие ○ Сначала дешёвые) · qizil izoh
        const fils = D.filiallar.filter(f => !f.tizim);
        const hm = A.belgi('Выбрать все филиалы', F.fil.size === fils.length); hm.style.display = 'block'; hm.style.margin = '2px 0 4px';
        hm.inp.onchange = () => { fils.forEach(f => hm.inp.checked ? F.fil.add(f.id) : F.fil.delete(f.id)); fw.classList.remove('err'); chiz(); };
        fl.querySelectorAll('input').forEach(i => { const o0 = i.onchange; i.onchange = () => { o0(); hm.inp.checked = F.fil.size === fils.length; }; });
        fw.insertBefore(hm, fl);
        const bl = A.belgi('Объединять по серии и сроку', !!F.birlash); bl.inp.onchange = () => { F.birlash = bl.inp.checked; }; bl.style.display = 'block'; bl.style.margin = '6px 0';
        const tr = h('div', 'fld', '<label>Порядок распределения</label>'); [['qimmat', 'Сначала дорогие'], ['arzon', 'Сначала дешёвые']].forEach(([k, n]) => { const l = h('label', 'chk', `<input type="radio" name="i2tr"${(F.tartib || 'qimmat') === k ? ' checked' : ''}><span>${n}</span>`); l.style.marginRight = '18px'; l.querySelector('input').onchange = () => { F.tartib = k; }; tr.appendChild(l); });
        tana.append(sana, fw, izoh, bl, tr, h('div', 'i2-ogoh', 'Если вы не выберете, будет выбрано все.'));
        Object.assign(A.inv2.forma, { hammasi: hm, birlash: bl, tartib: tr }); return;
      }
      const [ust, qat] = MAN[b], S = F[KEY[b]];
      const tep = h('div', 'i2-ro'), pas = h('div', 'i2-ro');
      const sr = h('label', 'srch', `<input placeholder="Поиск (F2)" value="${A.esc(qidir[b] || '')}">${A.svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#6B7280')}`);
      const sr2 = h('label', 'srch', `<input placeholder="Поиск (F4)">${A.svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#6B7280')}`);
      const jad = (rows, tanlangan) => A.jadval({ inset: '0', qatorlar: rows, ustunlar: [{ n: '', k: r => `<input type="checkbox"${S.has(r.id) ? ' checked' : ''}>`, w: 26 }].concat(ust.map((n, j) => ({ n, k: r => A.esc(r.c[j]), w: j ? 180 : 260 }))),
        ichki: (tr, r) => { tr.style.cursor = 'pointer'; tr.onclick = () => { S.has(r.id) ? S.delete(r.id) : S.add(r.id); ich(); }; } });
      const tw = h('div', 'i2-jw'), pw = h('div', 'i2-jw');
      function ich() {
        const qq = (qidir[b] || '').toLowerCase();
        tw.innerHTML = ''; tw.appendChild(jad(qat.filter(r => !qq || r.c.join(' ').toLowerCase().includes(qq))));
        pw.innerHTML = ''; pw.appendChild(jad(qat.filter(r => S.has(r.id))));
        pasT.innerHTML = `Выбранные (${S.size})` + (S.size ? ' <a style="color:#E31B23;cursor:pointer;margin-left:6px">Очистить</a>' : '');
        const a = pasT.querySelector('a'); if (a) a.onclick = () => { S.clear(); ich(); };
      }
      const pasT = h('div', 'i2-st');
      sr.querySelector('input').oninput = e => { qidir[b] = e.target.value; ich(); };
      tep.append(sr, tw); pas.append(h('div', 'i2-sth', null), pw); pas.firstChild.append(pasT, sr2);
      tana.append(tep, pas, h('div', 'i2-ogoh', 'Если вы не выберете, будет выбрано все.'));
      ich();
    }
    const md = A.modal('Инвентаризация (v2) | Новый', t, { w: 1100 });
    const mf = h('div', 'mf'); const bN = A.tugma('Назад', 'wh', () => { if (b > 0) { b--; chiz(); } }), bS = A.tugma('Следующий', 'wh', () => { if (b < YOR.length - 1) { b++; chiz(); } }), bZ = A.tugma('Завершить', '', zav);
    if (TL118()) {
      // haqiqiy 1.1.9 (21.12): «Основное» da «Создать документ» | Следующий (filial tanlanmasa o'tmaydi), keyingi yorliqlarda Назад | Создать | Следующий
      bZ.textContent = 'Создать документ'; bS.onclick = () => { if (b === 0 && !F.fil.size) { A.inv2.forma.filW.classList.add('err'); return A.xabar('Выберите филиал', 'e'); } if (b < YOR.length - 1) { b++; chiz(); } };
      const c0 = chiz; chiz = () => { c0(); bN.style.display = b ? '' : 'none'; };
      mf.append(bN, bZ, bS);
    } else mf.append(bN, bS, bZ);
    md.el.appendChild(mf);
    function zav() {
      if (!F.fil.size) { b = 0; chiz(); A.inv2.forma.filW.classList.add('err'); return A.xabar('Выберите филиал', 'e'); }
      const yangi = [...F.fil].map(f => yangiHujjat(A, f, sana.inp.value || D.bugun, izoh.inp.value, F));
      yangi.forEach(v => { v.yaratildi = vaqt(D); });
      A.saqla(); md.yop(); A.xabar('Успешно'); A.och('inv2Doc', yangi[0].id);
    }
    A.inv2 = A.inv2 || {};
    A.inv2.forma = { el: md.el, F, tab: i => { b = i; chiz(); }, keyingi: () => bS.click(), orqaga: () => bN.click(), zavershit: zav, sana, izoh };
    chiz();
    return A.inv2.forma;
  }

  // ======================= HUJJAT =======================
  AdminSim.sahifa('inv2Doc', (A, bd, id) => {
    const { D, h } = A; const v = M(A).hujjatlar.find(x => x.id === id); if (!v) return A.och('invent2');
    if (sinx(A, v)) A.saqla();
    A.toliq(true);
    const qora = v.holat === 'Черновик', akt = v.holat === 'Активированные';
    const S = summa(A, v);
    const tug = qora ? [A.tugma('Удалить документ', 'rd', () => AdminSim.ochirOyna(A, () => { M(A).hujjatlar = M(A).hujjatlar.filter(x => x !== v); A.saqla(); A.och('invent2'); }))]
      : [A.tugma('Экспорт EXCEL', 'gh', () => A.excel()), A.tugma('Печать', 'lt', () => { const tb = [...A.app.querySelectorAll('.bd2 table')].find(t => t.offsetParent); return AdminSim.talaba && AdminSim.talaba() && tb ? A.chop(tb, (A.app.querySelector('.hd .tt') || {}).textContent) : A.xabar('Печать: simulyatsiyada chop etilmaydi', 'w'); })];
    A.sarlavha('Инвентаризация (v2)', { orqaga: () => A.och('invent2'), tugmalar: tug });
    const ust0 = h('div', 'kr-top'); bd.appendChild(ust0);
    const tg = h('div', 'kr-lt');
    if (qora) tg.append(A.tugma('Начать инвентаризацию', '', nachat));
    if (v.holat === 'Завершен') tg.append(A.tugma('Активировать', '', aktiv), A.tugma('Отменить', 'kr-wb', otmen), A.tugma('Пересчет', 'kr-wb', qayta));
    if (v.holat === 'В процессе' || v.holat === 'Пересчет') tg.append(A.tugma('Отменить', 'kr-wb', otmen));
    ust0.appendChild(tg);
    const dc = h('div', 'dc kr-dc'); bd.appendChild(dc);
    const crd = h('div', 'crd kr-crd');
    const f = (l, x) => `<div class="fld"><label>${l}</label><input readonly value="${A.esc(x)}"></div>`;
    crd.innerHTML = `<div class="fld"><label>Статус</label><div style="display:flex;gap:6px"><div class="kr-st" style="flex:1"><i style="width:10px;height:10px;border-radius:50%;background:${RANG[v.holat]};display:inline-block"></i>${v.holat}</div>
      ${qora ? '' : '<span data-pr title="Просмотр" style="width:30px;border:1px solid #CBD2DB;border-radius:3px;display:grid;place-items:center;cursor:pointer"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#2C5BB8" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg></span>'}</div></div>
      ${f('Филиал', A.filNom(v.filial))}${f('Дата', A.sana(v.sana))}${f('Док. номер', v.raqam)}${f('Сумма розничная по программе', dot(S.rp))}${f('Сумма розничная по факту', dot(S.rf))}
      ${f('Сумма розничная недостачи', dot(S.rk))}${f('Сумма розничная излишки', dot(S.ro))}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(v.izoh || '')}</textarea></div>${f('Создано', 'apteka ' + A.sanaVaqt(v.yaratildi))}${f('Изменено', 'apteka ' + A.sanaVaqt(v.ozgardi || v.yaratildi))}`;
    const pr = crd.querySelector('[data-pr]'); if (pr) pr.onclick = () => A.och('inv2Pros', v.id);
    const dr = h('div', 'dr'); dc.append(crd, dr);
    const ap = h('div', 'kr-ap');
    let qq = '', yor = 'nom', fil = 'Все';
    const qd = A.qidiruv(x => { qq = x; chiz(); }); qd.classList.add('kr-q');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.title = 'Обновить'; yan.onclick = () => { if (sinx(A, v, true)) { A.saqla(); A.xabar('Обновлено'); } A.yangila(); };
    ap.append(qd, yan); ust0.appendChild(ap);
    const tv = q => A.tovar(q.tovar);
    let jad;
    if (qora) {
      jad = A.jadval({ inset: '6px', qatorlar: v.qatorlar, ustunlar: [{ n: 'Oson ID', k: q => oid(tv(q)), o: 'n', w: 70 }, { n: 'Наименование', k: q => A.esc(tv(q).nom), w: 320 }, { n: 'Производитель', k: q => A.esc(tv(q).ich), w: 200 }, { n: 'Место хранения', k: q => A.esc(q.joy), w: 160 }] });
      dr.appendChild(jad); A.inv2Doc = { v, jad }; return;
    }
    const bar = h('div', 'i2-bar'); dr.appendChild(bar);
    const jw = h('div', null, null, 'position:absolute;left:6px;right:6px;top:40px;bottom:6px'); dr.appendChild(jw);
    const F_ = ['Все', 'Излишки', 'Недостачи', 'Не проверено', 'Совпадает', 'Пересчет'];
    const fq = (q, z) => { const hq = z ? (q.qayta ? 'Пересчет' : !sanaldi(z) ? 'Не проверено' : farqZ(z) > 0 ? 'Излишки' : farqZ(z) < 0 ? 'Недостачи' : 'Совпадает') : holatQ(q); return fil === 'Все' || hq === fil; };
    const mosQ = q => !qq || tv(q).nom.toLowerCase().includes(qq) || tv(q).shtrix.includes(qq);
    const fmq = (d, q) => A.fmtq(d / (A.tovar(q.tovar).qadoq || 1));
    const RI = '<i style="font-family:Georgia,serif;font-weight:700;cursor:pointer" data-i>i</i>';
    function chiz() {
      bar.innerHTML = `<span class="i2-yor"><b data-y="nom" class="${yor === 'nom' ? 'on' : ''}">По наименованию</b><b data-y="pt" class="${yor === 'pt' ? 'on' : ''}">По партии</b></span>
        <span class="i2-chip">${F_.map(x => `<b data-f="${x}" class="${fil === x ? 'on' : ''}">${x}</b>`).join('')}</span>`;
      bar.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { yor = b.dataset.y; chiz(); });
      bar.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fil = b.dataset.f; chiz(); });
      jw.innerHTML = '';
      const rang = hq => ({ 'Совпадает': '#F3FAEF', 'Излишки': '#FFFBEA', 'Недостачи': '#FDF2F2', 'Пересчет': '#FFF1F1' })[hq] || '';
      if (yor === 'nom') {
        const rows = v.qatorlar.filter(q => mosQ(q) && fq(q));
        jad = A.jadval({ inset: '0', qatorlar: rows, jami: ['Разница в суммах'], ustunlar: [{ n: 'Oson ID', k: q => oid(tv(q)), o: 'n', w: 64 }, { n: 'Наименование', k: q => A.esc(tv(q).nom), w: 250 },
          { n: 'Производитель', k: q => A.esc(tv(q).ich), w: 130 }, { n: 'Место хранения', k: q => A.esc(q.joy), w: 110 },
          { n: 'Кол-во по факту', k: q => qS(q).biror ? fmq(qS(q).f, q) : '', o: 'n', w: 80 }, { n: 'Кол-во продаж', k: q => fmq(qS(q).s, q), o: 'n', w: 80 }, { n: 'Кол-во по программе', k: q => fmq(qS(q).d, q), o: 'n', w: 90 },
          { n: 'Разница в количествах', k: q => qS(q).biror ? fmq(qS(q).farq, q) : '', o: 'n', w: 90 }, { n: 'Разница в суммах', k: q => qS(q).biror ? dot(qS(q).farq / tv(q).qadoq * narx(A, q).chakana) : '', o: 'n', w: 100 },
          { n: '', k: () => RI, w: 24 }],
          ichki: (tr, q) => { tr.style.background = rang(holatQ(q)); tr.querySelector('[data-i]').onclick = () => partiyaOyna(A, v, q); } });
      } else {
        const rows = []; v.qatorlar.forEach(q => q.pt.forEach(z => { if (mosQ(q) && fq(q, z)) rows.push({ q, z, p: P(A, z.partiya) }); }));
        jad = A.jadval({ inset: '0', qatorlar: rows, jami: ['Разница в суммах'], ustunlar: [{ n: 'Oson ID', k: r => oid(tv(r.q)), o: 'n', w: 64 }, { n: 'Наименование', k: r => A.esc(tv(r.q).nom), w: 230 },
          { n: 'Производитель', k: r => A.esc(tv(r.q).ich), w: 120 }, { n: 'Партия', k: r => r.p.id.slice(2), o: 'n', w: 55 }, { n: 'Срок годности', k: r => A.sana(r.p.muddat), w: 85 }, { n: 'Серия', k: r => r.p.seriya, w: 70 },
          { n: 'Кол-во по факту', k: r => sanaldi(r.z) ? fmq(fakt(r.z), r.q) : '', o: 'n', w: 80 }, { n: 'Кол-во продаж', k: r => fmq(r.z.sotuv || 0, r.q), o: 'n', w: 80 }, { n: 'Кол-во по программе', k: r => fmq(r.z.dastur, r.q), o: 'n', w: 90 },
          { n: 'Разница в количествах', k: r => sanaldi(r.z) ? fmq(farqZ(r.z), r.q) : '', o: 'n', w: 90 }, { n: 'Разница в суммах', k: r => sanaldi(r.z) ? dot(farqZ(r.z) / r.p.qadoqdagi * r.p.chakana) : '', o: 'n', w: 100 }],
          ichki: (tr, r) => { tr.style.background = rang(r.q.qayta ? 'Пересчет' : !sanaldi(r.z) ? '' : farqZ(r.z) > 0 ? 'Излишки' : farqZ(r.z) < 0 ? 'Недостачи' : 'Совпадает'); } });
      }
      jw.appendChild(jad);
      A.inv2Doc = { v, jad, yorliq: x => { yor = x; chiz(); }, filtr: x => { fil = x; chiz(); } };
    }
    chiz();

    function nachat() {
      AdminSim.ogohOyna(A, 'Начать инвентаризацию?', h('div', null, 'Документ будет отправлен в торговую точку. Количество по программе фиксируется на момент начала.', 'font-size:12px;color:#4B5563;text-align:center;margin:6px 0'), () => {
        boshla(A, v); v.holat = 'В ожидании'; v.yuborildi = Date.now(); v.ozgardi = vaqt(D); A.saqla(); A.xabar('Успешно'); A.yangila(); });
    }
    function otmen() { AdminSim.ogohOyna(A, 'Отменить?', h('div', null, v.holat === 'Завершен' ? 'Документ вернётся в статус «В процессе».' : 'Инвентаризация будет отменена, документ вернётся в «Черновик».', 'font-size:12px;color:#4B5563;text-align:center;margin:6px 0'), () => {
      if (v.holat === 'Завершен') v.holat = 'В процессе'; else { v.holat = 'Черновик'; v.qatorlar.forEach(q => { q.pt = []; q.qayta = false; }); }
      v.ozgardi = vaqt(D); A.saqla(); A.yangila(); }); }
    function qayta() {
      const farqli = v.qatorlar.filter(q => qS(q).biror && qS(q).farq !== 0);
      if (!farqli.length) return A.xabar('Нет позиций с разницей', 'w');
      AdminSim.ogohOyna(A, 'Отправить на пересчет?', h('div', null, `Позиции с разницей (${farqli.length}) будут отправлены на пересчет.`, 'font-size:12px;color:#4B5563;text-align:center;margin:6px 0'), () => {
        farqli.forEach(q => { q.qayta = true; }); v.holat = 'Пересчет'; v.ozgardi = vaqt(D); A.saqla(); A.yangila(); });
    }
    function aktiv() {
      AdminSim.ogohOyna(A, 'Уведомление об активации', h('div', 'og-r', 'Вы не можете вернуть свое действие'), () => {
        v.qatorlar.forEach(q => q.pt.forEach(z => { if (!sanaldi(z)) return; const p = P(A, z.partiya); p.dona = Math.max(0, p.dona + farqZ(z)); }));
        v.holat = 'Активированные'; v.qabul = D.bugun; v.ozgardi = vaqt(D); A.saqla(); A.xabar('Успешно'); A.yangila(); });
    }
  });

  // «i» → «По партии | <tovar>»
  function partiyaOyna(A, v, q) {
    const { h } = A; const t = A.tovar(q.tovar); const k = t.qadoq || 1; const w = h('div', null, null, 'position:relative;height:300px');
    w.appendChild(A.jadval({ inset: '0', qatorlar: q.pt, ustunlar: [{ n: 'Партия', k: z => z.partiya.slice(2), o: 'n', w: 60 }, { n: 'Срок годности', k: z => A.sana(P(A, z.partiya).muddat), w: 90 }, { n: 'Серия', k: z => P(A, z.partiya).seriya, w: 80 },
      { n: 'Кол-во по факту', k: z => sanaldi(z) ? A.fmtq(fakt(z) / k) : '', o: 'n', w: 80 }, { n: 'Кол-во продаж', k: z => A.fmtq((z.sotuv || 0) / k), o: 'n', w: 80 }, { n: 'Кол-во по программе', k: z => A.fmtq(z.dastur / k), o: 'n', w: 90 },
      { n: 'Кол-во недостачи', k: z => sanaldi(z) ? A.fmtq(Math.max(0, -farqZ(z)) / k) : '', o: 'n', w: 90 }, { n: 'Кол-во излишки', k: z => sanaldi(z) ? A.fmtq(Math.max(0, farqZ(z)) / k) : '', o: 'n', w: 90 }] }));
    const m = A.modal('По партии | ' + t.nom, w, { w: 820 }); A.inv2Partiya = m; return m;
  }

  // ======================= ПРОСМОТР (sanash) =======================
  AdminSim.sahifa('inv2Pros', (A, bd, id) => {
    const { D, h } = A; const v = M(A).hujjatlar.find(x => x.id === id); if (!v) return A.och('invent2');
    A.toliq(true);
    const ochiq = v.holat === 'В процессе' || v.holat === 'Пересчет';
    A.sarlavha('Инвентаризация (v2) | Просмотр', { orqaga: () => A.och('inv2Doc', v.id), tugmalar: ochiq ? [A.tugma('Завершить', '', zav)] : [] });
    let tanl = v.qatorlar[0] || null, qq = '';
    const chap = h('div', null, null, 'position:absolute;left:6px;top:6px;bottom:6px;width:58%;display:flex;flex-direction:column;gap:6px');
    const ong = h('div', null, null, 'position:absolute;right:6px;top:6px;bottom:6px;left:calc(58% + 12px);display:flex;flex-direction:column;gap:6px');
    bd.append(chap, ong);
    const tw = h('div', null, null, 'flex:1;position:relative;background:#fff'), sv = h('div', 'i2-sv');
    const qd = A.qidiruv(x => { qq = x; chizT(); }); qd.style.alignSelf = 'flex-start';
    chap.append(qd, tw, sv);
    const pw = h('div', null, '<b style="font-size:13px">Партии</b>', 'flex:1;position:relative;background:#fff;padding:4px'), dw = h('div', null, '<b style="font-size:13px">В документе</b>', 'flex:1;position:relative;background:#fff;padding:4px');
    ong.append(pw, dw);
    const tv = q => A.tovar(q.tovar), fmq = (d, q) => A.fmtq(d / (tv(q).qadoq || 1));
    let tTb;
    function chizT() {
      if (tTb) tTb.remove();
      const rows = v.qatorlar.filter(q => !qq || tv(q).nom.toLowerCase().includes(qq) || tv(q).shtrix.includes(qq));
      tTb = A.jadval({ inset: '0', qatorlar: rows, tanlangan: q => q === tanl, onRow: q => { tanl = q; chizT(); chizO(); }, ustunlar: [
        { n: 'Статус', k: q => holatQ(q), w: 90 }, { n: 'Наименование', k: q => A.esc(tv(q).nom), w: 210 },
        { n: 'Кол-во по факту', k: q => qS(q).biror ? fmq(qS(q).f, q) : '', o: 'n', w: 70 }, { n: 'Кол-во продаж', k: q => fmq(qS(q).s, q), o: 'n', w: 70 }, { n: 'Кол-во по программе', k: q => fmq(qS(q).d, q), o: 'n', w: 80 },
        { n: 'Разница', k: q => qS(q).biror ? fmq(qS(q).farq, q) : '', o: 'n', w: 70 }, { n: 'Сумма разницы', k: q => qS(q).biror ? dot(qS(q).farq / tv(q).qadoq * narx(A, q).chakana) : '', o: 'n', w: 90 },
        { n: 'Штрих-код', k: q => tv(q).shtrix, w: 110 }] });
      tw.appendChild(tTb);
      const S = summa(A, v);
      sv.innerHTML = `<div class="i2-svt">Сводка по инвентаризации</div><div class="i2-svk"><div><small>По программе</small><b>${dot(S.rp)}</b></div><div><small>По факту</small><b>${dot(S.rf)}</b></div><div class="${S.rfarq < 0 ? 'm' : S.rfarq > 0 ? 'p' : ''}"><small>Разница</small><b>${dot(S.rfarq)}</b></div></div>`;
    }
    let pTb, dTb;
    function chizO() {
      if (pTb) pTb.remove(); if (dTb) dTb.remove();
      const q = tanl; const pts = q ? q.pt : []; const k = q ? tv(q).qadoq || 1 : 1;
      pTb = A.jadval({ inset: '22px 0 0 0', qatorlar: pts, ustunlar: [{ n: 'Срок годности', k: z => A.sana(P(A, z.partiya).muddat), w: 85 }, { n: 'Серия', k: z => P(A, z.partiya).seriya, w: 70 },
        { n: 'Кол-во по факту', k: z => sanaldi(z) ? A.fmtq(fakt(z) / k) : '', o: 'n', w: 70 }, { n: 'Кол-во продаж', k: z => A.fmtq((z.sotuv || 0) / k), o: 'n', w: 70 }, { n: 'Кол-во по программе', k: z => A.fmtq(z.dastur / k), o: 'n', w: 80 },
        { n: 'Разница', k: z => sanaldi(z) ? A.fmtq(farqZ(z) / k) : '', o: 'n', w: 60 }, { n: 'Розничная цена', k: z => dot(P(A, z.partiya).chakana), o: 'n', w: 90 }],
        onRow: z => { if (ochiq) kirit(q, z); else A.xabar('Документ не в процессе', 'w'); } });
      pw.appendChild(pTb);
      const yoz = []; pts.forEach(z => z.yozuvlar.forEach(y => yoz.push({ y, z })));
      dTb = A.jadval({ inset: '22px 0 0 0', qatorlar: yoz, ustunlar: [{ n: 'Кол-во по факту', k: r => A.fmtq(r.y.dona / k), o: 'n', w: 80 }, { n: 'Кем введен', k: r => A.esc(r.y.kim), w: 90 },
        { n: 'Когда введен', k: r => A.sanaVaqt(r.y.vaqt.slice(0, 16)), w: 120 }, { n: 'Примечание', k: r => A.esc(r.y.izoh || ''), w: 140 }] });
      dw.appendChild(dTb);
    }
    // simulyatsiya: kassada sanalganini kiritish (asl dasturda — kassa ilovasida)
    function kirit(q, z) {
      const t = h('div'); const t0 = tv(q);
      t.appendChild(h('div', null, `${A.esc(t0.nom)} · серия ${P(A, z.partiya).seriya}<br><small style="color:#9AA3AF">Simulyatsiya: asl dasturda miqdor kassada kiritiladi</small>`, 'font-size:12px;margin-bottom:8px;line-height:1.5'));
      const r = h('div', 'row'); const u = A.maydon('Кол-во (уп)', 'number', '', { n: true }), s = A.maydon('Кол-во (шт)', 'number', '', { n: true }); r.append(u, s); t.appendChild(r);
      const iz = A.maydon('Примечание', 'text', ''); t.appendChild(iz);
      const m = A.modal('Ввод количества', t, { w: 380, tugmalar: [['Сохранить', '', () => {
        const d = Math.round(num(u.inp.value) * (t0.qadoq || 1) + num(s.inp.value)); if (d < 0 || (!u.inp.value && !s.inp.value)) { u.xato('Укажите количество'); return false; }
        if (q.qayta) { z.yozuvlar = []; }
        z.yozuvlar.push({ dona: d, kim: 'kassir', vaqt: vaqt(D, true), izoh: iz.inp.value });
        if (q.qayta && q.pt.every(sanaldi)) q.qayta = false;
        A.saqla(); chizT(); chizO();
      }]] });
      A.inv2Kirit = { el: m.el, u, s, iz };
      setTimeout(() => u.inp.focus(), 30);
    }
    function zav() {
      const qolgan = v.qatorlar.filter(q => q.qayta).length;
      if (qolgan) return A.xabar(`Пересчет не завершен: ${qolgan} поз.`, 'e');
      AdminSim.ogohOyna(A, 'Завершить инвентаризацию?', h('div', null, `Не проверено: ${v.qatorlar.filter(q => !qS(q).biror).length} поз.`, 'font-size:12px;color:#4B5563;text-align:center;margin:6px 0'), () => {
        v.holat = 'Завершен'; v.ozgardi = vaqt(D); A.saqla(); A.xabar('Успешно'); A.och('inv2Doc', v.id); });
    }
    chizT(); chizO();
    A.inv2Pros = { v, kirit: (i, j = 0) => { const q = v.qatorlar[i]; tanl = q; chizT(); chizO(); kirit(q, q.pt[j]); }, tanla: i => { tanl = v.qatorlar[i]; chizT(); chizO(); }, zavershit: zav };
  });
})();
