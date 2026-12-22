// Admin simulyatsiyasi — 4-modul, 4.12–4.14 (admin-hisobot.js dan KEYIN ulanadi; uning ichi o'zgartirilmaydi — AdminSim.HB ilgagi orqali):
//   «28. Сравнение аптек по ключевым показателям» (4.12): Фильтр (Выбрать все филиалы, Показать динамику, Динамика к периоду), «Показатели» (vaznlar), jadval, ranglar, «Индекс эффективности»;
//   «Дополнительный отчет» → «2. Отчеты о продажах» (4.13) va «1. Аналитика склада» (4.14) — filtr va «Показать таблицу» jadvallari.
// Etalon (haqiqiy Admin 1.1.7, 1366×768 @2x): oson-kassa-kurs/admin/etalon/a4-r28*.png, a4-dop-*.png (+ dom/*.html). Mazmun: oson-kassa-kurs/admin/qismlar/D.md → 28, 2.1, 2.2.
// Namuna ma'lumot (faqat shu hisobotlarda, D ga yozilmaydi): 28 — uch dorixona ko'rsatkichlari (Аптека №1: 3 000 000 ÷ 3 = 1 000 000); Потери продаж — 30 kun, 8 kun bor, 1 sotuv → 3,75 / 2,75;
//   Допродажи — 100 chekdan 80 tasida → 80 %.
// Ilgaklar: AdminSim.HB.OCH_ASOSIY[28]; «Дополнительный отчет» bandini bosish (capture) — shu fayldagi filtr/jadval ochiladi (admin-hisobot.js dagi dopFiltr o'rniga).
// Video uchun: A.km = { filtr(), pokaz(), jadval, qator(n), ustun(nom,k), th(nom), jami(), F, P }, A.dpc = { nom, F (filtr) | J, B (yuqoridagi tugmalar: qid, yangi, filtr, excel), qator, ustun, … (jadval) }.
(function () {
  const HB = AdminSim.HB; if (!HB) return;
  const { dot, jadval, tanlov, sanaF, belgiF, yopDd, qidB, syB, ftB, exB, trN, thE, ustE, filR, st, CB, KAL, OCH } = HB;
  const kunQ = (s, n) => AdminData.kunQosh(s, n);
  const pr = (v, d = 2) => dot(v, d) + '%';

  const css = document.createElement('style');
  css.textContent = `
/* 28 — asboblar (etalon a4-r28): ⟳ (ko'k kvadrat) · Фильтр (qizil nuqta) · Показатели (ko'k) · Экспорт EXCEL */
.ad .km-pk { height:32px; padding:0 16px; border-radius:3px; background:#3271D2; color:#fff; font-size:12px; letter-spacing:.8px; display:inline-flex; align-items:center; cursor:pointer; }
.ad table.hb td.km-g { background:#A5D6A7; } .ad table.hb td.km-y { background:#FFF59D; } .ad table.hb td.km-r { background:#EF9A9A; }
/* jadval (etalon a4-r28): katta shrift, qator 39 px, sarlavha 3 qatorgacha; 1-qator tanlangan (och ko'k) */
.ad table.hb.km { font-size:19px; } .ad table.hb.km td { height:39px; } .ad table.hb.km tr.sel td.km-g, .ad table.hb.km tr.r:hover td.km-g { background:#A5D6A7; } .ad table.hb.km tr.sel td.km-y, .ad table.hb.km tr.r:hover td.km-y { background:#FFF59D; } .ad table.hb.km tr.sel td.km-r, .ad table.hb.km tr.r:hover td.km-r { background:#EF9A9A; }
.ad table.hb.km th { font-size:15.5px; height:80px; line-height:1.35; } .ad table.hb.km tr.jm td { height:39px; }
.ad table.hb td .km-up { color:#1E9E5A; font-weight:700; } .ad table.hb td .km-dn { color:#E0483E; font-weight:700; }
.ad .hb-ck.km-all { margin:2px 0 8px 2px; }
.ad .hb-fl.km-off label { color:#9E9E9E; } .ad .hb-fl.km-off .hb-in { color:#9E9E9E; } .ad .hb-fl.km-off input { color:#9E9E9E; }
.ad .km-pt { width:100%; border-collapse:collapse; font-size:12.5px; color:#1F2937; }
.ad .km-pt th { text-align:left; font-size:11px; color:#666; font-weight:700; padding:6px 8px; border-bottom:1px solid #E0E0E0; }
.ad .km-pt td { padding:4px 8px; border-bottom:1px solid #EEE; height:34px; }
.ad .km-pt td .km-v { width:62px; height:26px; border:1px solid #9E9E9E; border-radius:3px; padding:0 6px; font-size:12.5px; text-align:right; }
.ad .km-pt tr.km-jm td { font-weight:700; border-bottom:none; }
/* «Дополнительный отчет» jadval sahifasi (etalon a4-dop-*-0712): yuqorida ← · nom · i … [Поиск (F2)] · ⟳ · Фильтр · Экспорт EXCEL; ✕ yo'q */
.ad .hb-fs.dpj { background:#F5F5F5; }
.ad .hb-fs.dpj .fh { height:52px; padding:0 16px 0 14px; gap:10px; background:#F2F6FC; box-shadow:0 1px 4px rgba(0,0,0,.28); z-index:2; }
.ad .hb-fs.dpj .fh .bk { width:20px; height:20px; border-radius:50%; background:#8FA9D6; display:grid; place-items:center; cursor:pointer; flex:none; }
.ad .hb-fs.dpj .fh .tt { flex:none; font-size:18px; }
.ad .hb-fs.dpj .fh .inf { font:italic 700 18px Georgia, 'Times New Roman', serif; color:#1F2937; margin-left:8px; cursor:pointer; }
.ad .hb-fs.dpj .fh .sp { flex:1; }
.ad .hb-fs.dpj .fh .hb-q { width:250px; height:36px; border-color:transparent; background:#E9EDF3; }
.ad .hb-fs.dpj .fh .hb-sy { width:38px; height:36px; } .ad .hb-fs.dpj .fh .hb-ft, .ad .hb-fs.dpj .fh .hb-ex { height:36px; font-size:13px; }
.ad .hb-fs.dpj .fb { margin:12px; background:#fff; }
.ad .hb-fs.dpj table.hb th { height:40px; }
.ad .hb-fs.dpj .ft .pgn { margin:0 8px; }
/* jadval sahifasidagi «Фильтр» (etalon a4-dop-jadval-filtr-0712): bitta «Применить» — o'rtada */
.ad .md.hb-md.dpj-f .mf { justify-content:center; padding:18px 20px 18px; } .ad .md.hb-md.dpj-f .mf .btn { width:230px; height:31px; flex:none; }`;
  document.head.appendChild(css);

  // ======================= 28. СРАВНЕНИЕ АПТЕК ПО КЛЮЧЕВЫМ ПОКАЗАТЕЛЯМ =======================
  // ko'rsatkich: [ustun nomi, vazn, «Оценка», yaxshi yo'nalish (+1 ko'pi yaxshi, −1 kami yaxshi), format]
  const KO = [
    ['Наценка', 20, 'Торговая наценка (%)', 1, v => pr(v)],
    ['Оборачиваемость, дни', 15, 'Средний срок хранения товара до продажи (в днях)', -1, v => dot(v, 0)],
    ['Уровень сервиса Матрицы', 15, 'Доля обеспеченности обязательных позиций категории А', 1, v => pr(v)],
    ['Выручка / сотрудник, сум', 10, 'Средняя выручка на одного сотрудника', 1, v => dot(v, 0)],
    ['Неликвида к остатку', 8, 'Доля товара без движения более 90 дней от общей суммы остатка', -1, v => pr(v)],
    ['Списания просрочки', 7, 'Уровень необратимых потерь', -1, v => pr(v, 2)],
    ['Средний чек', 10, 'Средняя сумма одной продажи', 1, v => dot(v, 0)],
    ['Наполнение чека (SKU/чек)', 10, 'Эффективность up-sell и cross-sell', 1, v => dot(v, 1)],
    ['Кассовая дисциплина', 5, 'Доля возвратов, удалённые позиции и удалённые чеки', -1, v => pr(v)]];
  // namuna (joriy davr / o'tgan davr): Аптека №1 — etalon (eng yuqori indeks); «Выручка / сотрудник»: 3 000 000 ÷ 3 farmatsevt = 1 000 000
  const KM_N = { f2: [[24.9, 34, 97, 1000000, 3.9, 0.21, 68400, 2.6, 0.8], [22.1, 39, 95, 910000, 4.6, 0.25, 64100, 2.4, 0.9]],
    f3: [[23.6, 47, 92, 840000, 6.8, 0.48, 71200, 2.1, 1.6], [24.9, 44, 93, 860000, 6.1, 0.4, 70500, 2.2, 1.4]],
    f4: [[19.2, 63, 84, 690000, 11.4, 0.95, 52300, 1.7, 3.4], [19.8, 60, 86, 720000, 10.2, 0.82, 53800, 1.8, 2.9]] };
  const kmW = A => { const S = st(A, 'km', kmS0); return S.w; };
  const kmS0 = () => ({ dan: null, po: null, fil: null, din: false, ddan: null, dpo: null, w: KO.map(k => k[1]), q: '' });
  function kmRows(A) {
    const S = A.hb.km; if (!S.qol) return []; const fl = (S.fil || A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.id)).filter(f => KM_N[f]);
    const rows = fl.map(f => ({ f, v: KM_N[f][0], o: KM_N[f][1] }));
    const best = KO.map((k, j) => { const vs = rows.map(z => z.v[j]); return k[3] > 0 ? Math.max(...vs) : Math.min(...vs); });
    const worst = KO.map((k, j) => { const vs = rows.map(z => z.v[j]); return k[3] > 0 ? Math.min(...vs) : Math.max(...vs); });
    const sum = S.w.reduce((a, b) => a + b, 0) || 1;
    rows.forEach(z => { z.ball = KO.map((k, j) => k[3] > 0 ? z.v[j] / best[j] * 100 : best[j] / z.v[j] * 100);
      z.ix = z.ball.reduce((s, b, j) => s + b * S.w[j], 0) / sum;
      z.cls = KO.map((k, j) => rows.length < 2 ? '' : z.v[j] === best[j] ? 'km-g' : z.v[j] === worst[j] ? 'km-r' : 'km-y'); });
    rows.sort((a, b) => b.ix - a.ix); const ixs = rows.map(z => z.ix); rows.forEach(z => { z.icls = rows.length < 2 ? '' : z.ix === Math.max(...ixs) ? 'km-g' : z.ix === Math.min(...ixs) ? 'km-r' : 'km-y'; });
    return rows;
  }
  AdminSim.sahifa('otchet-28', (A, bd) => {
    const { h } = A; const S = st(A, 'km', kmS0); A.toliq(true);
    if (!S.dan) Object.assign(S, { dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun });
    if (!S.ddan) { const o = d => { const [y, m, k] = d.split('-').map(Number); const t = new Date(y, m - 2, k); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; }; S.ddan = o(S.dan); S.dpo = o(S.po); }
    const pk = h('span', 'km-pk', 'Показатели'); pk.onclick = () => pokaz();
    A.sarlavha('Сравнение аптек по ключевым показателям', { orqaga: () => A.och('otchet'), tugmalar: [syB(A, () => qayta()), ftB(A, filtr), pk, exB(A)] });
    const fil = z => A.esc(A.filial(z.f).nom || '');
    const raz = (z, j) => { const k = KO[j]; const d = z.o[j] ? (z.v[j] / z.o[j] - 1) * 100 : 0; const yax = d * k[3] >= 0; return `<span class="${yax ? 'km-up' : 'km-dn'}">${d > 0 ? '+' : ''}${dot(d, 1)}%</span>`; };
    const KW = [224, 188, 125, 135, 126, 126, 98, 145, 139];   // etalon a4-r28 ustun kengliklari (×0,795)
    const ust = () => [{ n: 'Филиал', k: fil, w: S.din ? 200 : 450 }].concat(...KO.map((k, j) => [{ n: k[0], k: z => k[4](z.v[j]), o: 'n', w: S.din ? 96 : KW[j], cls: z => z.cls[j],
      jm: r => k[4](r.reduce((s, z) => s + z.v[j], 0) / (r.length || 1)) }].concat(S.din ? [{ n: 'Разница', key: 'Разница' + j, k: z => raz(z, j), o: 'n', w: 70 }] : [])))
      .concat([{ n: 'Индекс эффективности', k: z => dot(z.ix, 2), o: 'n', w: 168, cls: z => z.icls, jm: () => '' }]);
    const o = { key: 'km', thL: true, cb: false, rows: kmRows(A), jami: true, jamiN: r => r.length, sel: (z, i) => i === 0, ust: ust(), stk: { w: 52, k: () => '' } };
    const jd = jadval(A, o); bd.appendChild(jd); jd.querySelector('table').classList.add('km'); jd.querySelector('.ft').style.display = 'none';
    const jm = () => jd.querySelector('tbody tr.jm');
    function qayta() { o.ust = ust(); jd.qayta(kmRows(A)); }
    A.km = { filtr, pokaz, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), jami: jm, qayta,
      topla: f => { const i = jd.rows.findIndex(z => z.f === f); return i < 0 ? null : trN(jd)(i + 1); },
      kat: (f, nom, k = 0) => { const tr = A.km.topla(f); const u = ustE(jd)(nom, k); if (!tr || !u.length) return null; return u[[...jd.querySelectorAll('tbody tr.r')].indexOf(tr) + 1]; } };
    if (!S.qol) filtr();   // etalon a4-r28-filtr: hisobot ochilganda filtr o'zi chiqadi, jadval bo'sh
    // «Фильтр» (etalon a4-r28-filtr, 600 px): Филиалы (☑ Выбрать все филиалы) · Дата с (+ Сегодня) / По · ☐ Показать динамику · Динамика к периоду с / по · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const ttF = filR(A).filter(([id]) => A.filial(id).tur === 'ТТ'); const sf = new Set(S.fil || ttF.map(x => x[0]));
      const fl = h('div', 'hb-fl'); fl.innerHTML = '<label>Филиалы</label>'; t.appendChild(fl);
      F.hamma = belgiF(A, 'Выбрать все филиалы', sf.size === ttF.length); F.hamma.classList.add('km-all'); fl.appendChild(F.hamma);
      F.fil = tanlov(A, 'Филиалы', ttF.map(([id]) => [id, A.filial(id).nom]), sf, { ozgar: () => { const on = sf.size === ttF.length; F.hamma.on = on; F.hamma.querySelector('.hb-cb').classList.toggle('on', on); }, hamma: false });
      F.fil.querySelector('label').remove(); fl.appendChild(F.fil);
      const ho = F.hamma.onclick; F.hamma.onclick = () => { ho(); F.fil.tanla(F.hamma.on ? ttF.map(x => x[0]) : []); };
      const r1 = h('div', 'hb-2 bg'); F.dan = sanaF(A, 'Дата с', S.dan, { bugun: true }); F.po = sanaF(A, 'По', S.po); r1.append(F.dan, F.po); t.appendChild(r1);
      F.din = belgiF(A, 'Показать динамику', S.din); t.appendChild(F.din);
      const r2 = h('div', 'hb-2'); F.ddan = sanaF(A, 'Динамика к периоду с', S.ddan); F.dpo = sanaF(A, 'Динамика к периоду по', S.dpo); r2.append(F.ddan, F.dpo); t.appendChild(r2);
      const dinK = () => [F.ddan, F.dpo].forEach(x => x.classList.toggle('km-off', !F.din.on)); dinK(); const dO = F.din.onclick; F.din.onclick = () => { dO(); dinK(); };
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, kmS0(), { w: S.w }); S.dan = null; S.ddan = null; A.yangila(); }],
        ['Применить', '', () => { Object.assign(S, { qol: true, fil: sf.size === ttF.length ? null : [...sf], dan: F.dan.iso || S.dan, po: F.po.iso || S.po, din: F.din.on, ddan: F.ddan.iso || S.ddan, dpo: F.dpo.iso || S.dpo }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.km.F = Object.assign({ el: md.el, yop: md.yop, btn: m => [...md.el.querySelectorAll('.mf .btn')].find(b => b.textContent.trim() === m) }, F); return md;
    }
    // «Показатели» (D.md 28 [00:15]): Показатель · Вес показателя · Оценка; vaznlar yig'indisi 100 %; Сбросить | Применить
    function pokaz() {
      const t = h('table', 'km-pt'); t.innerHTML = '<thead><tr><th>Показатель</th><th style="width:96px">Вес показателя</th><th>Оценка</th></tr></thead>';
      const tb = h('tbody'); const inp = [];
      KO.forEach((k, j) => { const tr = h('tr', null, `<td>${A.esc(k[0].replace(', сум', ''))}</td><td><input class="km-v" value="${S.w[j]}"></td><td>${A.esc(k[2])}</td>`); inp.push(tr.querySelector('input')); tb.appendChild(tr); });
      const jr = h('tr', 'km-jm', `<td>Итого</td><td style="text-align:right;padding-right:16px">${S.w.reduce((a, b) => a + b, 0)}%</td><td></td>`); tb.appendChild(jr); t.appendChild(tb);
      inp.forEach(i => { i.oninput = () => { jr.children[1].textContent = inp.reduce((s, x) => s + (+x.value || 0), 0) + '%'; }; });
      const md = A.modal('Показатели', t, { w: 640, keng: true, tugmalar: [['Сбросить', 'rd', () => { S.w = KO.map(k => k[1]); qayta(); }], ['Применить', '', () => { S.w = inp.map(x => +x.value || 0); qayta(); }]] });
      md.el.classList.add('hb-md');
      A.km.P = { el: md.el, yop: md.yop, qator: j => tb.children[j], jami: jr, vazn: j => inp[j] };
      return md;
    }
  });
  HB.OCH_ASOSIY[28] = 'otchet-28';

  // ======================= «ДОПОЛНИТЕЛЬНЫЙ ОТЧЕТ» — 4.13 / 4.14 =======================
  // band nomi → { maydon (filtr: [tur, yorliq, v] — admin-hisobot.js DOP bilan bir xil format), izoh, ust(A), rows(A) }. Bandni bosish shu yerda ushlanadi (capture) — faqat shu ro'yxatdagilar.
  const DOPC = HB.DOPC || (HB.DOPC = {});
  const xs = HB.xash;
  const pnum = p => /^ptx/.test(p.id) ? 410 + parseInt(p.id.slice(3)) : 100 + parseInt(String(p.id).replace(/\D/g, '') || 0);
  const pkod = p => (p.post ? parseInt(String(p.post).replace(/\D/g, '')) : 0);
  const ATX = { t1: ['N02BE01', 'Парацетамол'], t2: ['M01AE01', 'Ибупрофен'], t3: ['N02BA51', 'Ацетилсалициловая кислота в комбинации'], t4: ['A03AD02', 'Дротаверин'], t5: ['N02BB02', 'Метамизол натрия'],
    t7: ['R06AX13', 'Лоратадин'], t8: ['R06AC03', 'Хлоропирамин'], t10: ['J01CA04', 'Амоксициллин'], t11: ['J01FA10', 'Азитромицин'], t13: ['A02BC01', 'Омепразол'], t16: ['A07BC05', 'Диосмектит'],
    t20: ['R05CB06', 'Амброксол'], t27: ['C09AA01', 'Каптоприл'], t29: ['C08CA01', 'Амлодипин'], t31: ['C09CA01', 'Лозартан'], t33: ['A10BA02', 'Метформин'] };
  const atx = t => ATX[t] || ['', ''];
  const atxK = t => ATX[t] ? ATX[t].join(' - ') : '';   // etalon: «J01CR02 - Амоксициллин …»
  const sanaV = (A, s, v) => A.sana(s) + ' ' + v;
  const ROYd = A => ({ fil: A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), tov: A.D.tovarlar.map(x => [x.id, x.nom]), ich: [...new Set(A.D.tovarlar.map(x => x.ich))].map(x => [x, x]),
    kat: [['rx', 'Rx (Рецептурные)'], ['otc', 'OTC (Безрецептурные)']], xod: (A.D.xodimlar || []).map((x, i) => [String(i), typeof x === 'string' ? x : String(i)]) });
  const bandNom = b => b.textContent.replace(/^\s*\d+\.\s*/, '').trim();
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.hb-b'); if (!b) return; const nom = bandNom(b); const c = DOPC[nom]; if (!c || !window.A) return;
    e.stopPropagation(); e.preventDefault();
    const dl = b.closest('.hb-ls'); if (dl) dl.querySelectorAll('.hb-b.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    dopF(window.A, nom, c, () => b.classList.remove('on'));
  }, true);
  // filtr: «Фильтр | <nom>» + maydonlar + «Показать таблицу» / «Экспортировать в EXCEL» (etalon a4-dop-*-filtr)
  // o'quvchi rejimi (AdminSim.talaba): band filtri saqlanadi — Q = A.hb['dp:<band>'] ({ yorliq: qiymat }; holat AdminSim.hbQoy bilan qo'yadi), maydonlar shundan to'ladi,
  //   «Показать таблицу» / «Применить» yozadi; c.fk bo'lsa (yorliq → qator qiymati) jadval qatorlari shu tanlov bo'yicha saralanadi. Video rejimida o'zgarishsiz.
  const TL = HB.TL || (() => window.SIM_TALABA === true);
  const dpQ = (A, nom) => TL() ? st(A, 'dp:' + nom, () => ({})) : null;
  const dpYig = (c, F) => { const o = {}; c.maydon.forEach(([tur, lbl]) => { const f = F[lbl]; if (!f) return;
    if (tur === 'd') o[lbl] = f.iso || ''; else if (tur === 'm' || tur === 's') o[lbl] = [...(f._set || [])]; else if (tur === 'c') o[lbl] = !!f.on; }); return o; };
  const dpRows = (A, nom, c) => { const r = c.rows(A); const Q = dpQ(A, nom); if (!Q || !c.fk) return r;
    return r.filter(z => Object.entries(c.fk).every(([lbl, f]) => { const v = Q[lbl]; return !v || !v.length || v.includes(f(z)); })); };
  function maydonlar(A, c, t, izoh = true, Q = null) {
    const { D, h } = A;
    const oy = D.bugun.slice(0, 8); const oyOxir = kunQ(kunQ(oy + '01', 32).slice(0, 8) + '01', -1);
    const qiym = { oyBosh: oy + '01', oyOxir, bugun: D.bugun, '': '' }; const ROY = ROYd(A); const F = {};
    c.maydon.forEach(([tur, lbl, v]) => {
      if (tur === 'd') t.appendChild(F[lbl] = sanaF(A, lbl, Q && lbl in Q ? Q[lbl] : qiym[v]));
      else if (tur === 'm' || tur === 's') { const tn = new Set(Q && Q[lbl] || []); t.appendChild(F[lbl] = tanlov(A, lbl, Array.isArray(v) ? v.map(x => [x, x]) : ROY[v] || [], tn, { multi: tur === 'm' })); F[lbl]._set = tn; }
      else if (tur === 'c') t.appendChild(F[lbl] = belgiF(A, lbl, Q ? Q[lbl] : undefined));
      else if (tur === 't') { const fl = h('div', 'hb-fl', `<label>${A.esc(lbl)}</label><div class="hb-in"><input></div>`); t.appendChild(F[lbl] = fl); }
      else if (!izoh) return;
      else if (tur === 'x') t.appendChild(h('div', 'hb-izoh' + (lbl.length < 60 ? ' qs' : ''), A.esc(lbl)));
      else if (tur === 'h') t.appendChild(h('div', 'hb-izoh', lbl));
    });
    return F;
  }
  function dopF(A, nom, c, yopildi) {
    const t = A.h('div'); const Q = dpQ(A, nom); const F = maydonlar(A, c, t, true, Q);
    const md = A.modal('Фильтр', t, { w: 574, tugmalar: [['Показать таблицу', '', () => { if (Q) Object.assign(Q, dpYig(c, F)); yopildi && yopildi(); dopJ(A, nom, c); }], ['Экспортировать в EXCEL', '', () => { if (Q) Object.assign(Q, dpYig(c, F)); yopildi && yopildi(); dopJ(A, nom, c); A.excel.nom = nom; A.excel(); A.app.querySelectorAll('.hb-fov').forEach(x => x.remove()); }]] });
    md.el.classList.add('hb-md', 'hb-dmd'); md.el.querySelector('.mh span').innerHTML = `Фильтр <span style="margin-left:4px;color:#1F2937">|</span><small>${A.esc(nom)}</small>`;
    const x = md.el.querySelector('.mh .x'); const ox = x.onclick; x.onclick = () => { ox(); yopildi && yopildi(); };
    yopDd(md.el);
    A.dpc = { nom, F: Object.assign({ el: md.el, yop: () => { md.yop(); yopildi && yopildi(); }, btn: m => [...md.el.querySelectorAll('.mf .btn')].find(b => b.textContent.trim() === m) }, F) };
    return md;
  }
  // jadval — to'liq ekranli sahifa (etalon a4-dop-*-0712): ← · nom · i … [Поиск (F2) — c.qid] · ⟳ · Фильтр · Экспорт EXCEL; sarlavha o'ng chetida ⚙; oxirgi qatorda № ostida qatorlar soni
  function dopJ(A, nom, c) {
    const { h } = A; const ov = h('div', 'ov hb-fov'), w = h('div', 'hb-fs dpj'), fh = h('div', 'fh'); let q = '';
    const yop = () => ov.remove();
    const bk = h('span', 'bk', '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#13213A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'); bk.onclick = yop;
    const qatorlar = () => dpRows(A, nom, c).filter(z => !q || o.ust.some(u => String(u.k(z) ?? '').toLowerCase().includes(q)));
    const qayta = () => { jd.qayta(qatorlar()); oyoq(); };
    const B = { qid: c.qid ? qidB(A, 'Поиск (F2)', '', v => { q = v; qayta(); }) : null, yangi: syB(A, qayta), filtr: ftB(A, filtr), excel: exB(A) };
    fh.append(...[bk, h('span', 'tt', A.esc(nom)), h('span', 'inf', 'i'), h('span', 'sp'), B.qid, B.yangi, B.filtr, B.excel].filter(Boolean));
    const fb = h('div', 'fb'); const o = { key: 'dp-' + nom, thL: true, cb: false, rows: dpRows(A, nom, c), jami: true, ust: c.ust(A), sel: (z, i) => i === 0, stk: { w: 34, k: () => '' } };
    const jd = jadval(A, o); jd.style.position = 'relative'; jd.style.inset = 'auto'; jd.style.flex = '1'; fb.appendChild(jd);
    const oyoq = () => { const ft = jd.querySelector('.ft'); ft.firstChild.textContent = 'Строк на странице: '; const pg = ft.querySelector('.hb-pg input'); if (pg) pg.replaceWith(h('span', 'pgn', '1')); const s = ft.querySelector('.hb-sel').nextSibling; s.textContent = s.textContent.replace(' - ', '-'); };
    oyoq();
    function filtr() { const t = h('div'); const Q = dpQ(A, nom); const F = maydonlar(A, c, t, false, Q); const md = A.modal('Фильтр', t, { w: 526, tugmalar: [['Применить', '', () => { if (Q) Object.assign(Q, dpYig(c, F)); qayta(); }]] }); md.el.classList.add('hb-md', 'dpj-f'); yopDd(md.el); A.dpc.F2 = Object.assign({ el: md.el, yop: md.yop }, F); return md; }
    w.append(fh, fb); ov.appendChild(w); A.app.appendChild(ov);
    A.dpc = { nom, J: jd, el: w, yop, B, filtr, qator: trN(jd), ustun: ustX(jd), th: thX(jd), topla: f => { const i = jd.rows.findIndex(f); return i < 0 ? null : trN(jd)(i + 1); },
      kat: (f, nom2) => { const tr = A.dpc.topla(f); const u = ustX(jd)(nom2); if (!tr || !u.length) return null; return u[[...jd.querySelectorAll('tbody tr.r')].indexOf(tr) + 1]; },
      sur: nom2 => { const tw = jd.querySelector('.tw'), th = thX(jd)(nom2); if (tw && th) tw.scrollLeft = Math.max(0, th.offsetLeft - 300); } };
    return A.dpc;
  }
  // ustun nomi aniq solishtiriladi (ustE raqamlarni olib tashlaydi — «100%» li nomlar uchun yaramaydi)
  const thX = jd => nom => [...jd.querySelectorAll('thead th')].find(x => x.textContent.trim() === nom);
  const ustX = jd => (nom, k = 0) => { const ths = [...jd.querySelectorAll('thead th')]; const i = ths.map((x, j) => x.textContent.trim() === nom ? j : -1).filter(j => j >= 0)[k]; if (i == null) return [];
    return [ths[i], ...[...jd.querySelectorAll('tbody tr.r')].map(tr => tr.children[i])]; };
  const N = (n, f, w = 96, o = {}) => Object.assign({ n, k: z => dot(f(z)), o: 'n', w, jm: r => dot(r.reduce((s, z) => s + (f(z) || 0), 0)) }, o);
  const Tx = (n, f, w = 110, o = {}) => Object.assign({ n, k: z => f(z) ?? '', w }, o);
  const fNom = (A, f) => A.esc(A.filial(f).nom || '');
  const tNom = (A, t) => A.esc(A.tovar(t).nom || ''), tIch = (A, t) => A.esc(A.tovar(t).ich || '');
  const chak = t => Math.round(t.xarid * 1.25 / 100) * 100;

  // ---------- 2. Отчеты о продажах ----------
  // «Потери продаж» (D.md 2.2.1; ustunlar va hisob — etalon a4-dop-poteri-0712, a4-dop-0712.md): namuna — Но-шпа (Аптека №1): 30 kun, 8 kun bor, 22 kun yo'q, 1 sotuv → 1 ÷ 8 × 30 = 3,75; yo'qotilgan −2,75 qadoq.
  //   Yo'qotish ustunlari MINUS bilan; qadoq avval 2 xonagacha yaxlitlanadi, summalar shundan (etalonda 4,08 × 22 100 = 90 168); yo'qotish bo'lmasa — 0,00, oxirgi uch ustun bo'sh.
  const d2 = v => v == null ? '' : (v < 0 ? '-' : '') + (([x, y]) => x.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ',' + y)(Math.abs(v).toFixed(2).split('.'));
  function potRows(A) {
    const y2 = v => Math.round(v * 100 + 1e-7) / 100;
    const nam = [['t4', 22, 1, 1], ['t10', 9, 4, 6], ['t16', 12, 2, 3], ['t21', 6, 3, 5], ['t38', 15, 1, 2], ['t13', 4, 5, 9], ['t29', 3, 4, 7], ['t1', 0, 6, 8]];
    const r = nam.map(([t, yoq, kun, sot]) => { const tv = A.tovar(t); const bor = 30 - yoq, ch = chak(tv), nt = ch - tv.xarid; const h100 = y2(sot / bor * 30), up = y2(h100 - sot);
      const m = v => yoq ? -y2(v) : 0, k = v => yoq ? -y2(v / yoq) : null;
      return { f: 'f2', t, yoq, bor, kun, sot, h100, ch, x: tv.xarid, nt, up: m(up), us: m(up * ch), uv: m(up * nt), kup: k(up), kus: k(up * ch), kuv: k(up * nt), nam: t === 't4', nol: !yoq }; });
    const mx = Math.min(...r.map(z => z.us)); r.forEach(z => { z.max = z.us === mx; });
    return r;
  }
  DOPC['Потери продаж'] = { maydon: [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['m', 'Филиалы', 'fil'], ['m', 'Товар', 'tov'],
      // izoh — etalon pane/a4-poteri-filtr.jpg (05.12, so'zma-so'z; «Отчёт» qalin)
      ['h', '<b>Отчёт</b> — предназначен для определения объёма нереализованных продаж в случаях, когда запрашиваемый клиентом товар отсутствовал или по другим причинам продажа не состоялась. Данный отчёт показывает предприятию потенциальную потерю прибыли и служит инструментом для анализа проблем в товарном обеспечении, управлении запасами и в процессе продаж.']],
    qid: true, rows: potRows, fk: { 'Филиалы': z => z.f, 'Товар': z => z.t }, ust: A => { const S2 = (n, k, w) => Tx(n, z => d2(z[k]), w, { o: 'n' }), K = (n, k, w) => Tx(n, z => z[k], w, { o: 'n' });
      return [Tx('Филиал', z => fNom(A, z.f), 98), Tx('Наименование товара', z => tNom(A, z.t), 210, { o: 'nm' }), Tx('Производитель', z => tIch(A, z.t), 110),
        S2('Средняя цена закупки', 'x', 96), K('Дни наличия', 'bor', 70), K('Дни продаж', 'kun', 66), S2('Продажи, уп', 'sot', 74), K('Дни отсутствия', 'yoq', 80), S2('Расчет продаж при 100% наличии, уп', 'h100', 110),
        S2('Средняя цена продажи', 'ch', 96), S2('Расчетная наценка, сум', 'nt', 96), S2('Упущенные продажи, уп', 'up', 92), S2('Упущенные продажи, сум', 'us', 104), S2('Упущенная выгода, сум', 'uv', 104),
        S2('Упущенные продажи за день отс., уп', 'kup', 116), S2('Упущенные продажи за день отс., сум', 'kus', 116), S2('Потери выгоды за день отс., сум', 'kuv', 112)]; } };
  // «Отчет по клиентам» (D.md 2.2.2): namuna mijozlar; «Баланс» manfiy — qarzdor
  const KLI = [['Каримов Азиз Рустамович', 'Мужской', '1984-03-12', '+998 90 123-45-67', '000154', 5, 500000, 10, -2, 86400, 14, 1245000, -150000],
    ['Юсупова Дилноза Алишеровна', 'Женский', '1991-07-25', '+998 93 456-12-09', '000217', 3, 0, 0, -1, 42600, 9, 612300, 0],
    ['Рахимов Шерзод Бахтиёрович', 'Мужской', '1976-11-03', '+998 97 701-33-48', '000098', 7, 1000000, 15, -5, 158200, 21, 3418500, 0],
    ['Ахмедова Нигора Камолидиновна', 'Женский', '1988-01-19', '+998 91 222-80-15', '000301', 3, 300000, 7, -9, 31900, 5, 187400, -45000],
    ['Тошпулатов Бобур Ильхомович', 'Мужской', '1995-05-30', '+998 99 864-21-77', '000342', 0, 0, 0, -12, 19800, 3, 64500, 0]];
  DOPC['Отчет по клиентам'] = { maydon: [['d', 'Дата, с', ''], ['d', 'Дата, по', ''], ['d', 'Дата создание с', ''], ['d', 'Дата создание, по', ''], ['s', 'Пол', ['Мужской', 'Женский']], ['c', 'Неактивные'],
      // etalon a4-dop-klient-filtr-0712 (maydonlar va izoh so'zma-so'z)
      ['x', 'Данный отчет предназначен для анализа информации по клиентам, их кредитным лимитам, покупательской активности, скидкам и текущему балансу. Он помогает отслеживать финансовые взаимоотношения с каждым клиентом и контролировать уровень их задолженности, скидок и лояльности.']],
    rows: A => KLI.map((k, i) => ({ k, i })),
    ust: A => [Tx('Ф.И.О клиента', z => A.esc(z.k[0]), 200, { o: 'nm' }), Tx('Пол', z => z.k[1], 70), Tx('Дата рождения', z => A.sana(z.k[2]), 86), Tx('Номер телефона', z => z.k[3], 118),
      Tx('Скидочная карта', z => z.k[4], 76), Tx('Процент скидки', z => z.k[5] + '%', 70, { o: 'n' }), Tx('Кредит лимит', z => dot(z.k[6]), 90, { o: 'n' }), Tx('Рассрочка (День)', z => z.k[7], 76, { o: 'n' }),
      Tx('Дата последний покупки', z => A.sana(kunQ(A.D.bugun, z.k[8])), 92), Tx('Сумма последний покупки', z => dot(z.k[9]), 96, { o: 'n' }), Tx('Количество покупок', z => z.k[10], 80, { o: 'n' }),
      Tx('Общая сумма покупки', z => dot(z.k[11]), 104, { o: 'n' }), Tx('Баланс', z => dot(z.k[12]), 90, { o: 'n' }), Tx('Дата создания', z => A.sana(kunQ(A.D.bugun, -200 + z.i * 23)), 86), Tx('Кем создан', () => 'apteka', 80),
      Tx('Дата изменения', z => A.sana(kunQ(A.D.bugun, z.k[8])), 90), Tx('Кем изменен', () => 'apteka', 84), Tx('Статус', () => 'Активный', 84)] };
  // «Отчет по операциям с товарами приход и реализация» (D.md 2.2.3): har sotilgan qator — o'z kirimi (Поступление) va filialga ko'chirilgan sana bilan
  function opRows(A) {
    const { D } = A; const r = []; const dan = kunQ(D.bugun, -6);
    D.cheklar.forEach((c, i) => { if (c.sana < dan || r.length >= 60) return; c.qatorlar.forEach((q, j) => { const tv = A.tovar(q.tovar); const k = D.kirimlar.find(x => (x.qatorlar || []).some(y => y.tovar === q.tovar)) || D.kirimlar[0];
      const qi = (k.qatorlar || []).findIndex(y => y.tovar === q.tovar); const kq = k.qatorlar[qi] || {}; const p = A.post(k.post);
      r.push({ f: c.filial, t: q.tovar, n: q.dona / (tv.qadoq || 1), s: q.summa, x: q.xarid, chek: i + 1, kas: c.kassir, sana: c.sana, soat: String(c.soat).padStart(2, '0') + ':' + String((i * 7) % 60).padStart(2, '0'),
        k, kq, kod: `${pkod(k)}-${k.raqam}-${qi + 1}`, inn: p.inn || '', post: p.nom || '', perem: kunQ(k.sana, 1) }); }); });
    return r.sort((a, b) => (b.sana + b.soat).localeCompare(a.sana + a.soat));
  }
  DOPC['Отчет по операциям с товарами приход и реализация'] = { maydon: [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['s', 'Тип', ['Продажа', 'Возврат']], ['m', 'Филиалы', 'fil'], ['t', 'Док. номер прихода'], ['x', '-']],
    qid: true, rows: opRows, ust: A => [Tx('Филиал', z => fNom(A, z.f), 90), Tx('Oson ID', z => HB.oid(z.t), 64, { o: 'n' }), Tx('Код партии', z => z.kod, 70), Tx('Наименование товара', z => tNom(A, z.t), 200, { o: 'nm' }),
      Tx('Производитель', z => tIch(A, z.t), 96), Tx('АТХ', z => atxK(z.t), 120), Tx('Наименование АТХ', z => atx(z.t)[1], 120), Tx('Серия', z => z.kq.seriya || '', 66), Tx('Срок годности', z => A.sana(z.kq.muddat), 80),
      N('Количество', z => z.n, 70), N('Покупная цена без скидки', z => z.x / (z.n || 1), 90, { jm: () => '' }), N('Покупная цена со скидкой', z => z.x / (z.n || 1), 90, { jm: () => '' }), N('Розничная цена', z => z.s / (z.n || 1), 84, { jm: () => '' }),
      N('Сумма НДС', z => z.s * 12 / 112, 84), N('Сумма покупная без скидки', z => z.x, 96), N('Сумма покупная со скидкой', z => z.x, 96), N('Сумма розничная', z => z.s, 96),
      N('Сумма баллов', () => 0, 76), N('Сумма скид-ки', () => 0, 76), N('Валовая прибыль', z => z.s - z.x, 90), Tx('Тип', () => 'Продажа', 70),
      Tx('Номер чека', z => z.chek, 64, { o: 'n' }), Tx('Сотрудник', z => z.kas, 70), Tx('Дата и время', z => sanaV(A, z.sana, z.soat), 112), Tx('ИНН поставщика', z => z.inn, 86), Tx('Поставщик', z => A.esc(z.post), 130),
      Tx('Док. номер прихода', z => z.k.raqam, 70, { o: 'n' }), Tx('Дата док. поступление', z => A.sana(z.k.sana), 92), Tx('Дата док. перемещение', z => A.sana(z.perem), 96), Tx('Количество перемещении', z => dot(z.kq.qadoqSoni), 96, { o: 'n' })] };

  // ---------- 1. Аналитика склада ----------
  // «Допродажи по наименование» (D.md 2.1.3): namuna — Амоксициллин (asosiy) + Смекта (qo'shimcha): 100 chekdan 80 tasida birga → 80 %
  const DPR = [['f2', 't10', 't16', 100, 104, 80, 64], ['f3', 't10', 't16', 62, 65, 41, 38], ['f2', 't2', 't7', 85, 90, 34, 30], ['f4', 't11', 't16', 40, 40, 22, 25]];
  const dprUst = (A, gr) => [Tx('Филиал', z => fNom(A, z.f), 90), Tx('Сотрудник', () => '*', 64),
    Tx(gr ? 'Основная группа: Наименование' : 'Основной товар: Наименование', z => gr ? A.esc(A.tovar(z.a).nom.split(' ')[0]) : tNom(A, z.a), 170, { o: 'nm' })].concat(gr ? [] : [Tx('Основной товар: Производитель', z => tIch(A, z.a), 96)]).concat([
    N((gr ? 'Основная группа' : 'Основной товар') + ': Количество чеков', z => z.ca, 80), N((gr ? 'Основная группа' : 'Основной товар') + ': Количество продаж', z => z.na, 80), N((gr ? 'Основная группа' : 'Основной товар') + ': Сумма продаж', z => z.sa, 96),
    Tx(gr ? 'Доп. группа: Наименование' : 'Доп. товар: Наименование', z => gr ? A.esc(A.tovar(z.b).nom.split(' ')[0]) : tNom(A, z.b), 160, { o: 'nm' })]).concat(gr ? [] : [Tx('Доп. товар: Производитель', z => tIch(A, z.b), 96)]).concat([
    N((gr ? 'Доп. группа' : 'Доп. товар') + ': Количество чеков', z => z.cb, 80), N((gr ? 'Доп. группа' : 'Доп. товар') + ': Количество продаж', z => z.nb, 80), N((gr ? 'Доп. группа' : 'Доп. товар') + ': Сумма продаж', z => z.sb, 96),
    N('Кол-во общих чеков', z => z.um, 80), N('Кол-во общих чеков прошлого период', z => z.oq, 90), Tx('Динамика к периоду', z => dot((z.um / z.oq - 1) * 100, 0) + '%', 80, { o: 'n' }),
    Tx('Доля от числа чеков Осн. товара', z => dot(z.um * 100 / z.ca, 0) + '%', 96, { o: 'n' }), N('Сумма допродаж', z => z.sb, 96)]);
  const dprRows = A => DPR.map(([f, a, b, ca, na, um, oq]) => { const ta = A.tovar(a), tb = A.tovar(b); const nb = um + 3; return { f, a, b, ca, na, sa: na * chak(ta), cb: um + 6, nb, sb: nb * chak(tb), um, oq, nam: f === 'f2' && a === 't10' }; });
  const DOPR_IZOH = '<b>ДОПРОДАЖИ</b><br><b>Цель:</b> контроль продаж дополнительных товаров вместе с основным товаром.<br><b>Механика:</b> считаются чеки, в которых вместе с основным товаром продан дополнительный.';
  DOPC['Допродажи по наименование'] = { maydon: [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['d', 'Период сравнения, Дата с', ''], ['d', 'Период сравнения, Дата по', ''], ['m', 'Филиалы', 'fil'],
    ['m', 'Основной товар', 'tov'], ['m', 'Дополнительный товар', 'tov'], ['m', 'Сотрудник', 'xod'], ['h', DOPR_IZOH]], rows: dprRows, ust: A => dprUst(A, false) };
  DOPC['Допродажи по группе'] = { maydon: [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['d', 'Период сравнения, Дата с', ''], ['d', 'Период сравнения, Дата по', ''], ['m', 'Филиалы', 'fil'],
    ['m', 'Основная группа', []], ['m', 'Дополнительная группа', []], ['m', 'Сотрудник', 'xod'], ['h', DOPR_IZOH]], rows: dprRows, ust: A => dprUst(A, true) };
  // «Товары в пути …» (D.md 2.1.5–6): yuborilgan, qabul qilinmagan
  const VPU = [['t2', 3, 'f1', 'f3', 14, ''], ['t13', 2, 'f1', 'f4', 15, ''], ['t21', 4, 'f2', 'f3', 16, 'Срочно'], ['t42', 1, 'f1', 'f2', 17, '']];
  // o'quvchi rejimi: haqiqiy yo'ldagi tovar — chiquvchisi faollashtirilgan, kiruvchisi hali qabul qilinmagan ko'chirishlar (D.peremesheniyalar + D.tranzit); namuna yo'q
  const vpHaqiqiy = A => { const { D } = A; const r = []; const par = id => (D.tranzit || []).find(p => p.id === id) || D.partiyalar.find(p => p.id === id);
    (D.peremesheniyalar || []).filter(p => p.holatKir !== 'Активированный' && (p.holatChiq === 'Активированный' || p.holatChiq === 'Проверка завершена')).forEach(p => (p.qatorlar || []).forEach((q, i) => {
      const P = par(q.tPartiya) || par(q.partiya); if (!P || !(q.dona > 0)) return;
      r.push({ t: P.tovar, n: q.dona / (P.qadoqdagi || A.tovar(P.tovar).qadoq || 1), dan: p.dan, ga: p.ga, raqam: p.raqam, iz: p.izoh || '', sana: p.sana, vq: String(p.yaratildi || '').slice(11, 16) || '10:05', f: p.ga,
        kod: `${(A.D.kirimlar.find(k => k.id === P.kirim) || {}).raqam || 0}-${p.raqam}-${i + 1}` }); }));
    return r; };
  const vpRows = A => window.SIM_TALABA === true ? vpHaqiqiy(A) : VPU.map(([t, n, dan, ga, raqam, iz], i) => ({ t, n, dan, ga, raqam, iz, sana: kunQ(A.D.bugun, -1 - (i % 2)), kod: `${1 + (i % 3)}-${3 + i}-${1 + i}` }));
  const vpUst = (A, par) => [Tx('Oson ID', z => HB.oid(z.t), 64, { o: 'n' })].concat(par ? [Tx('Код партии', z => z.kod, 70)] : []).concat([Tx('Наименование товара', z => tNom(A, z.t), 210, { o: 'nm' }),
    Tx('Производитель', z => tIch(A, z.t), 100), N('Количество', z => z.n, 76), Tx('Из филиала', z => fNom(A, z.dan), 110), Tx('В филиал', z => fNom(A, z.ga), 110), Tx('Док. номер', z => z.raqam, 64, { o: 'n' }),
    Tx('Примечание', z => z.iz, 110), Tx('Дата создания', z => par ? '' : A.sana(z.sana) + ' ' + (z.vq || '10:05'), 112)]);
  DOPC['Товары в пути по наименование'] = { maydon: [['m', 'Филиалы', 'fil'], ['x', 'Товары в пути по наименование']], rows: vpRows, ust: A => vpUst(A, false) };
  DOPC['Товары в пути по партии'] = { maydon: [['m', 'Филиалы', 'fil'], ['x', 'Товары в пути по партии']], rows: vpRows, ust: A => vpUst(A, true) };
  // «Отчет по приходам в разрезе партий» (D.md 2.1.7): «Код партии» = yetkazib beruvchi kodi − kirim hujjati raqami − qator; 0 — yetkazib beruvchisiz («Оприходование»)
  function prRows(A) {
    const r = []; A.D.kirimlar.forEach(k => (k.qatorlar || []).forEach((q, i) => { if (r.length < 40) r.push({ k, q, i, kod: `${pkod(k)}-${k.raqam}-${i + 1}` }); }));
    const k0 = { raqam: 5, sana: kunQ(A.D.bugun, -9), holat: 'Активированный', tur: 'Оприходование', post: null };
    r.splice(2, 0, { k: k0, q: { tovar: 't36', qadoqSoni: 4, xaridQqs: 6900, xaridCheg: 6900, chakana: 8600, seriya: 'K21104', muddat: '2027-06-01' }, i: 0, kod: '0-5-1', op: true });
    return r;
  }
  DOPC['Отчет по приходам в разрезе партий'] = { maydon: [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['s', 'Статус документа', ['Активный', 'Редактируется']], ['x', '-']], qid: true, rows: prRows,
    ust: A => [Tx('Oson ID', z => HB.oid(z.q.tovar), 64, { o: 'n' }), Tx('Код партии', z => z.kod, 70), Tx('Наименование товара', z => tNom(A, z.q.tovar), 200, { o: 'nm' }), Tx('Производитель', z => tIch(A, z.q.tovar), 96),
      Tx('АТХ', z => atxK(z.q.tovar), 120), Tx('Наименование АТХ', z => atx(z.q.tovar)[1], 110), Tx('Статус', z => z.k.holat === 'Активированный' ? 'Активный' : 'Редактируется', 84),
      Tx('Тип поступления', z => z.op ? 'Оприходование' : 'Приход', 100), Tx('Дата документа', z => A.sana(z.k.sana), 80), Tx('Номер документа', z => z.k.raqam, 70, { o: 'n' }),
      Tx('ИНН поставщика', z => A.post(z.k.post).inn || '', 86), Tx('Поставщик', z => A.esc(A.post(z.k.post).nom || ''), 130), Tx('Срок годности', z => A.sana(z.q.muddat), 80), Tx('Серия', z => z.q.seriya || '', 66),
      N('Количество', z => z.q.qadoqSoni, 70), N('Покупная цена без скидки', z => z.q.xaridQqs, 90, { jm: () => '' }), N('Покупная цена со скидкой', z => z.q.xaridCheg, 90, { jm: () => '' }), N('Розничная цена', z => z.q.chakana, 84, { jm: () => '' }),
      N('Сумма покупная без скидки', z => z.q.xaridQqs * z.q.qadoqSoni, 96), N('Сумма покупная со скидкой', z => z.q.xaridCheg * z.q.qadoqSoni, 96), N('Сумма розничная', z => z.q.chakana * z.q.qadoqSoni, 96), Tx('Ставка НДС', z => z.q.qqs ?? 12, 70, { o: 'n' })] };
  // «Локальные штрих коды по филиалам» (D.md 2.1.10): ma'lumotnomadagi va kassada kiritilgan shtrix-kod yonma-yon (kassada yo'q bo'lsa «-»)
  DOPC['Локальные штрих коды по филиалам'] = { maydon: [['m', 'Филиалы', 'fil']],
    rows: A => ['t1', 't4', 't13', 't20', 't29', 't39', 't42', 't49'].map((t, i) => ({ f: ['f2', 'f3', 'f4'][i % 3], t, lok: i % 3 === 1 ? '-' : '200' + String(1000000000 + xs(t) % 899999999).slice(0, 10) })),
    ust: A => [Tx('Филиал', z => fNom(A, z.f), 100), Tx('Oson ID', z => HB.oid(z.t), 64, { o: 'n' }), Tx('Наименование товара', z => tNom(A, z.t), 230, { o: 'nm' }), Tx('Производитель', z => tIch(A, z.t), 110),
      Tx('Штрих код справочник', z => A.tovar(z.t).shtrix || '', 130), Tx('Штрихкод из кассы', z => z.lok, 130)] };
  // «Остатки товаров на дату с данными поставки» (D.md 2.1.8): tanlangan sanadagi qoldiq — har partiya yetkazib beruvchisi, kirim va ko'chirish sanasi bilan
  function osRows(A) {
    const { D } = A; return D.partiyalar.filter(p => p.dona > 0 && A.filial(p.filial).tur === 'ТТ').slice(0, 40).map(p => { const k = D.kirimlar.find(x => x.id === p.kirim) || {}; const qi = (k.qatorlar || []).findIndex(y => y.tovar === p.tovar);
      return { p, k, kod: `${pkod(k)}-${k.raqam || 0}-${qi + 1}`, n: p.dona / (p.qadoqdagi || 1), perem: 3 + (xs(p.id) % 20), psana: kunQ(k.sana || D.bugun, 1) }; });
  }
  DOPC['Остатки товаров на дату с данными поставки'] = { maydon: [['d', 'На дату', 'bugun'], ['m', 'Наименование', 'tov'], ['m', 'Филиалы', 'fil'], ['x', 'Остатки товаров на дату с данными поставки']], rows: osRows,
    ust: A => [Tx('Филиал', z => fNom(A, z.p.filial), 90), Tx('Код-партии', z => z.kod, 70), Tx('Oson ID', z => HB.oid(z.p.tovar), 64, { o: 'n' }), Tx('Наименование', z => tNom(A, z.p.tovar), 200, { o: 'nm' }), Tx('Производитель', z => tIch(A, z.p.tovar), 96),
      Tx('АТХ', z => atxK(z.p.tovar), 130), Tx('Док. номер перемещения', z => z.perem, 80, { o: 'n' }), Tx('Дата перемещение в аптеку', z => A.sana(z.psana), 90),
      Tx('Дата поступления на склад', z => A.sana(z.k.sana), 90), Tx('Док. номер поступление', z => z.k.raqam || '', 80, { o: 'n' }), Tx('ИНН поставщика', z => A.post(z.k.post).inn || '', 86),
      Tx('Поставщик', z => A.esc(A.post(z.k.post).nom || ''), 130), Tx('Срок годность', z => A.sana(z.p.muddat), 80), Tx('Серия', z => z.p.seriya || '', 66), N('Кол-во', z => z.n, 64),
      N('Цена приходная', z => z.p.xarid, 84, { jm: () => '' }), N('Цена приходная со скидкой', z => z.p.xarid, 90, { jm: () => '' }), N('Сумма приходная', z => z.p.xarid * z.n, 96), N('Сумма приходная со скидкой', z => z.p.xarid * z.n, 96),
      N('НДС сумма', z => z.p.xarid * z.n * 12 / 112, 84)] };
})();
