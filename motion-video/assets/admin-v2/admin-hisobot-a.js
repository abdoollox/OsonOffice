// Admin simulyatsiyasi — 4-modul «Отчеты», 4.6 / 4.8 / 4.9: «11. ABCDE-XYZ», «12. ABCDE-XYZ по группе товаров», «17. Потребность по минимальной остатки»,
//   «19. Сводный отчет по наименованию c учетом Отказы», «21. Продажа с маркировкой», «24. Уровень сервиса матрицы».
// admin-hisobot.js dan keyin ulanadi; uning yordamchilari — AdminSim.HB (ilgak), «Основной отчет» ochish xaritasi — AdminSim.HB.OCH_ASOSIY.
// Etalon (haqiqiy Admin 1.1.7, 04.12, 1366×768 @2x): oson-kassa-kurs/admin/etalon/a4-r11*.png, a4-r12*.png, a4-r17*.png, a4-r19*.png, a4-r21*.png, a4-r24*.png (+ dom/*.html).
//   Test bazada sotuv yo'q — jadvallar bo'sh («Отсутствуют данные»); ustunlar, filtr maydonlari, rang va izohlar — DOM + ilova kodi (app.1.1.7.js: tableHeaders, _getStyle, legend).
// Mazmun: oson-kassa-kurs/admin/qismlar/D.md → 11, 12, 17, 19, 21, 24.
// Video uchun: A.abc / A.abg (11/12), A.mq (17), A.so (19), A.mk (21), A.sl (24) — { filtr(), F, jadval, qator(n), th(nom), ustun(nom), topla(...) }.
(function () {
  const HB = AdminSim.HB; if (!HB) { console.warn('admin-hisobot-a.js: AdminSim.HB yo\'q (admin-hisobot.js oldin ulanmagan)'); return; }
  const { dot, oid, KAT, st, oyOldin, jadval, tanlov, sanaF, belgiF, yopDd, deyB, qidB, syB, ftB, exB, num, fBtn, trN, thE, ustE, filR, davr } = HB;
  Object.assign(HB.OCH_ASOSIY, { 11: 'otchet-abc', 12: 'otchet-abcg', 17: 'otchet-minq', 19: 'otchet-svodotk', 21: 'otchet-mark', 24: 'otchet-servis' });

  const css = document.createElement('style');
  css.textContent = `
/* 11/12 — tepadagi parametrlar qatori (etalon a4-r11: sahifa foni, oq maydonlar #E2E8F0 chegara, raqam o'ngda) */
.ad .ax-par { position:absolute; left:6px; right:6px; top:4px; height:38px; display:flex; align-items:center; gap:0; font-size:12.5px; color:#1F2937; }
.ad .ax-par label { margin:0 6px 0 4px; white-space:nowrap; }
.ad .ax-par .l2 { color:#555; font-size:11.5px; margin:0 6px 0 16px; }
.ad .ax-par .fd { width:111px; height:31px; border:1px solid #E2E8F0; border-radius:3px; background:#fff; display:flex; align-items:center; padding:0 12px; font-size:12.5px; margin-right:6px; }
.ad .ax-par .fn { width:62px; height:25px; border:1px solid #E2E8F0; border-radius:3px; background:#fff; display:flex; align-items:center; justify-content:flex-end; padding:0 7px; font-size:11px; }
.ad .ax-par .fn input { border:none; outline:none; width:100%; text-align:right; font-size:11px; background:transparent; color:#1F2937; padding:0; }
.ad .ax-par .fn input::placeholder { color:#9AA3AF; }
.ad .ax-par .sp { flex:1; }
.ad .ax-tb { top:46px !important; }
.ad table.hb td .abx { display:block; margin:0 6px; padding:0 3px; line-height:20px; }
/* rang izohi (etalon: ilova kodi — legend-container: markazda, 24 px oraliq, #F8F9FA fon; quti 16 px, matn 13 px #495057 — ×0,84) */
.ad .ax-lg { flex:none; display:flex; align-items:center; justify-content:center; gap:20px; padding:13px; background:#F8F9FA; border-top:1px solid #E9ECEF; }
.ad .ax-lg span { display:flex; align-items:center; gap:7px; font-size:11px; font-weight:500; color:#495057; white-space:nowrap; }
.ad .ax-lg i { width:13px; height:13px; border-radius:3px; flex:none; }`;
  document.head.appendChild(css);

  const OY = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const oyNom = iso => `${OY[+iso.slice(5, 7) - 1]} ${iso.slice(0, 4)}`;
  const oyBosh = (iso, n = 0) => { const d = new Date(iso.slice(0, 7) + '-01T00:00:00'); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; };
  const TTi = A => A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => f.id);
  const qoldiq = (A, tovar, fil) => A.D.partiyalar.filter(p => p.tovar === tovar && p.dona > 0 && (!fil || fil.includes(p.filial))).reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0);

  // ======================= 11 / 12. ABCDE-XYZ =======================
  // NAMUNA (D ga yozilmaydi; nusxadagi tasodifiy sotuvda kunlik variatsiya hammasida > 25 chiqadi): davrdagi «Наценка в сумах» jami 1 000 000,
  //   «Лоратадин» — 10 000 (ulush 1 %, 4.6 t5); A — 13 dori (80 %), B — 10 (15 %), C — 6 (4 %), D — 5 (1 %), E — 3 (sotilmagan, qoldig'i bor).
  //   «Вариация» — namuna (X, Y, Z hammasi chiqadi — Humoyun 03.12); sotilmagan (E) dorilar uchun 100 (taxmin — asl serverda qanday chiqishi noma'lum).
  //   «Продажи кол-во» = ustama ÷ (xarid × 22 %); «Остаток на дату» — nusxadagi joriy qoldiq (hamma filiallar).
  const ABC_NAM = [
    ['t2', 12, 6.2], ['t21', 10, 8.5], ['t38', 9, 14.3], ['t16', 8, 4.1], ['t44', 7, 19.6], ['t22', 6, 31.2], ['t4', 5.5, 9.4], ['t15', 5, 22.8], ['t32', 4.5, 45], ['t25', 4, 17.1],
    ['t42', 3.5, 12.9], ['t6', 3, 38.5], ['t23', 2.5, 27.3],
    ['t8', 2.2, 7.8], ['t33', 2, 18.4], ['t31', 1.8, 33], ['t10', 1.6, 21.5], ['t46', 1.5, 41.2], ['t17', 1.4, 9.9], ['t30', 1.3, 26.1], ['t11', 1.2, 15], ['t7', 1, 52.3], ['t24', 1, 24],
    ['t13', 0.9, 36], ['t41', 0.8, 19], ['t29', 0.7, 58], ['t1', 0.6, 8], ['t20', 0.5, 47], ['t14', 0.5, 29],
    ['t9', 0.3, 64], ['t5', 0.25, 23], ['t36', 0.2, 71], ['t3', 0.15, 88], ['t35', 0.1, 55],
    ['t51', 0, 100], ['t52', 0, 100], ['t34', 0, 100]];
  // «Справочники → Группировка» guruhlari (admin-sprav.js D.sprav.guruh bilan bir xil nomlar — 4.6 t12a da shu sahifa ko'rsatiladi):
  //   [guruh nomi, asosiy tovar raqami, guruhdagi boshqa (lokal) dorilar ulushi % — namuna, variatsiya — namuna]
  const GURUH = [['Ибупрофен таблетки 400мг №20', 2, 6, 7.4], ['Аторвастатин таблетки 20мг №30', 32, 2.5, 18.7], ['Метформин таблетки 850мг №60', 33, 1.5, 34.5],
    ['Азитромицин капсулы 500мг №3', 11, 0.6, 41.3], ['Лоратадин таблетки 10мг №10', 7, 2, 16.2], ['Омепразол капсулы 20мг №30', 13, 1.2, 12.1], ['Амлодипин таблетки 5мг №30', 29, 1, 21.8],
    ['Парацетамол таблетки 500мг №10', 1, 1.5, 9.6], ['Цетиризин таблетки 10мг №10', 9, 0.8, 27.9]];
  // rang (ilova kodi, _getStyle): yashil #34C38F — AX, AY, BX, CX, DX, EX; sariq #F1E14C — AZ, DZ, EZ; oq — BY, CY, BZ, DY, EY; qizil #F46A6A — CZ
  // izoh (legend, jadval ostida, qatorlar 1 tadan ko'p bo'lsa): yashil — «Прибыльный товар», sariq — «Хорошо продается», qizil — «Убыточный товар», oq — «Нейтральный»
  const RANG = k => /^(AX|AY|BX|CX|DX|EX)$/.test(k) ? ['#34C38F', '#fff'] : /^(AZ|DZ|EZ)$/.test(k) ? ['#F1E14C', '#fff'] : /^(BY|CY|BZ|DY|EY)$/.test(k) ? ['#fff', '#000'] : k === 'CZ' ? ['#F46A6A', '#fff'] : null;
  const IZOH = [['#34C38F', 'Прибыльный товар'], ['#F1E14C', 'Хорошо продается'], ['#F46A6A', 'Убыточный товар'], ['#fff', 'Нейтральный']];
  const kat = (S, z, cum) => !z.n ? 'E' : cum <= S.a + 1e-9 ? 'A' : cum <= S.b + 1e-9 ? 'B' : cum <= S.c + 1e-9 ? 'C' : 'D';
  const xyz = (S, v) => v <= S.x + 1e-9 ? 'X' : v <= S.y + 1e-9 ? 'Y' : 'Z';
  function abcBaza(A, guruh) {
    const tov = ABC_NAM.map(([id, ul, v]) => { const t = A.tovar(id); const mg = Math.round(ul * 10000); return { tovar: id, nom: t.nom, ich: t.ich, mg, n: mg ? Math.max(1, Math.round(mg / (t.xarid * 0.22))) : 0, o: Math.round(qoldiq(A, id) * 100) / 100, v }; });
    if (!guruh) return tov;
    return GURUH.map(([nom, id, qo, v]) => { const z = tov.find(x => x.tovar === 't' + id); const t = A.tovar('t' + id); const mq = Math.round(qo * 10000); return { nom, mg: z.mg + mq, n: z.n + Math.round(mq / (t.xarid * 0.22)), o: z.o, v }; });
  }
  function abcRows(A, S, guruh) {
    const rows = abcBaza(A, guruh).sort((a, b) => b.mg - a.mg || a.nom.localeCompare(b.nom, 'ru')); const jami = rows.reduce((s, z) => s + z.mg, 0) || 1; let cum = 0;
    rows.forEach(z => { z.ul = z.mg / jami * 100; cum += z.ul; z.cum = Math.round(cum * 1e6) / 1e6; z.k = kat(S, z, z.cum); z.x = xyz(S, z.v); z.kx = z.k + z.x; });
    return rows.filter(z => !S.q || z.nom.toLowerCase().includes(S.q));
  }
  function abcSahifa(guruh) {
    return (A, bd) => {
      const { h } = A; const key = guruh ? 'abg' : 'abc';
      const S = st(A, key, () => ({ dan: oyBosh(A.D.bugun, -1), po: oyBosh(A.D.bugun), a: 80, b: 95, c: 99, d: 99.99999, x: 10, y: 25, z: 25, fil: TTi(A), q: '' })); A.toliq(true);
      A.sarlavha(guruh ? 'ABCDE-XYZ по группе товаров' : 'ABCDE-XYZ', { orqaga: () => A.och('otchet'), tugmalar: [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
      // parametrlar: Дата с · По (oy tanlagich) · A ≤ · B ≤ · C ≤ · D ≤ · E (E > D) … X ≤ · Y ≤ · Z ≥
      const par = h('div', 'ax-par'); const P = {};
      const fd = (lbl, v, k) => { par.appendChild(h('label', null, lbl)); const f = h('div', 'fd', A.esc(oyNom(v))); P[k] = f; par.appendChild(f); };
      const fn = (lbl, k, ph) => { par.appendChild(h('label', 'l2', lbl)); const f = h('label', 'fn', `<input value="${ph ? '' : String(S[k])}" placeholder="${ph || ''}">`); P[k] = f; par.appendChild(f);
        if (!ph) f.querySelector('input').onchange = e => { const v = parseFloat(String(e.target.value).replace(',', '.')); if (!isNaN(v)) { S[k] = v; qayta(); } }; };
      fd('Дата с', S.dan, 'dan'); fd('По', S.po, 'po');
      fn('A ≤', 'a'); fn('B ≤', 'b'); fn('C ≤', 'c'); fn('D ≤', 'd'); fn('E', 'e', 'E > D'); par.appendChild(h('span', 'sp')); fn('X ≤', 'x'); fn('Y ≤', 'y'); fn('Z ≥', 'z');
      par.firstChild.style.marginLeft = '6px';
      bd.appendChild(par);
      const pct = v => dot(v) + '%';
      const ust = [{ n: 'Oson ID', k: z => oid(z.tovar), o: 'n', w: 58 }, { n: 'Наименование', k: z => A.esc(z.nom), o: 'nm', w: 248 }, { n: 'Производитель', k: z => A.esc(z.ich), w: 164 }];
      const ustG = [{ n: 'Группа товаров', k: z => A.esc(z.nom), o: 'nm', w: 248 }];
      const o = { key, thL: true, cb: false, jami: true, rows: abcRows(A, S, guruh), sel: (z, i) => i === 0, stk: { w: 30, k: () => '' },
        ust: (guruh ? ustG : ust).concat([num('Продажи кол-во', z => z.n, 99, { jm: () => '' }), num('Наценка в сумах', z => z.mg, 99), num('Остаток на дату', z => z.o, 99, { jm: () => '' }),
          { n: 'Доля в наценке', k: z => pct(z.ul), o: 'n', w: 99 }, { n: 'Накопительная доля', k: z => pct(z.cum), o: 'n', w: 99 }, { n: 'ABCDE', k: z => z.k, w: 83 },
          { n: 'Вариация', k: z => dot(z.v), o: 'n', w: 99 }, { n: 'XYZ', k: z => z.x, w: 83 },
          { n: 'ABCDE-XYZ', k: z => { const r = RANG(z.kx); return r ? `<span class="abx" style="background:${r[0]};color:${r[1]}">${z.kx}</span>` : z.kx; }, w: 83 }]) };
      const jd = jadval(A, o); jd.classList.add('ax-tb'); bd.appendChild(jd);
      const lg = h('div', 'ax-lg', IZOH.map(([c, t]) => `<span><i style="background:${c}${c === '#fff' ? ';border:1px solid #DEE2E6' : ''}"></i>${A.esc(t)}</span>`).join('')); jd.appendChild(lg);
      function qayta() { const r = abcRows(A, S, guruh); jd.qayta(r); lg.style.display = r.length > 1 ? '' : 'none'; jd.appendChild(lg); }
      const izoh = i => lg.children[i];
      A[key] = { filtr, jadval: jd, par: P, izoh, qator: trN(jd), th: thE(jd), ustun: ustE(jd), qayta,
        topla: id => { const i = jd.rows.findIndex(z => (z.tovar || z.nom) === id); return i < 0 ? null : trN(jd)(i + 1); },
        kx: k => { const i = jd.rows.findIndex(z => z.kx === k); return i < 0 ? null : trN(jd)(i + 1); },
        x: k => { const i = jd.rows.findIndex(z => z.x === k); return i < 0 ? null : trN(jd)(i + 1); },
        // video: oy tanlagichlarga boshqa davrni yozish (jadval qayta hisoblanmaydi — faqat ko'rinish)
        davr: (dan, po) => { P.dan.textContent = oyNom(dan || S.dan); P.po.textContent = oyNom(po || S.po); } };
      // «Фильтр» (etalon a4-r11-filtr, 600 px): «Филиалы» · ☑ Выбрать все филиалы · ko'p tanlovli ro'yxat · Сбросить | Применить
      function filtr() {
        const t = h('div'); const F = {}; const sf = new Set(S.fil);
        t.appendChild(h('div', 'ax-fl', 'Филиалы', 'font-size:11.5px;color:#616161;margin:2px 0 2px'));
        F.hamma = belgiF(A, 'Выбрать все филиалы', sf.size === TTi(A).length); F.hamma.style.margin = '8px 0 8px 4px'; t.appendChild(F.hamma);
        F.fil = tanlov(A, '', filR(A).filter(([id]) => TTi(A).includes(id)), sf, { ozgar: () => { const on = sf.size === TTi(A).length; F.hamma.on = on; F.hamma.querySelector('.hb-cb').classList.toggle('on', on); } });
        F.fil.querySelector('label').remove(); t.appendChild(F.fil);
        const ho = F.hamma.onclick; F.hamma.onclick = () => { ho(); F.fil.tanla(F.hamma.on ? TTi(A) : []); };
        const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { S.fil = TTi(A); qayta(); }], ['Применить', '', () => { S.fil = [...sf]; qayta(); }]] });
        md.el.classList.add('hb-md'); yopDd(md.el); A[key].F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
      }
    };
  }
  AdminSim.sahifa('otchet-abc', abcSahifa(false));
  AdminSim.sahifa('otchet-abcg', abcSahifa(true));

  // ======================= 17 / 24. MIN QOLDIQ =======================
  // NAMUNA min/maks jadvali (17 va 24 uchun; D.m3.minmax o'zgartirilmaydi): [tovar, filial, min, maks, qoldiq (qadoq)]
  //   4.8 t4: Парацетамол — min 5, maks 10, qoldiq 4 → Потребность 6; t5: Омепразол — 6 / 11 / 15 → 0; t7: Смекта — min 10, qoldiq 5 → 50 %; Вольтарен — qoldiq 0 → 0 %
  const MQ = [['t1', 'f2', 5, 10, 4], ['t13', 'f2', 6, 11, 15], ['t16', 'f2', 10, 20, 5], ['t2', 'f2', 3, 6, 8], ['t29', 'f2', 4, 8, 6], ['t38', 'f2', 1, 2, 1],
    ['t21', 'f3', 4, 8, 2], ['t24', 'f3', 3, 6, 5], ['t44', 'f4', 2, 4, 0], ['t8', 'f4', 2, 5, 1], ['t31', 'f4', 3, 6, 3], ['t10', 'f3', 2, 4, 6]];
  // o'quvchi rejimi: min/maks — haqiqiy D.m3.minmax («Доп. функции → Мин. / Макс.»), qoldiq — D.partiyalar (qadoqda, filial bo'yicha); namuna yo'q
  const TL = HB.TL || (() => window.SIM_TALABA === true);
  const mqManba = A => !TL() ? MQ : AdminM3.tayyorla(A.D).minmax.filter(m => A.filial(m.filial).tur === 'ТТ').map(m => [m.tovar, m.filial, +m.min || 0, +m.max || 0,
    Math.round(A.D.partiyalar.filter(p => p.tovar === m.tovar && p.filial === m.filial && p.dona > 0).reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0) * 100) / 100]);
  const mqRows = A => mqManba(A).map(([tovar, f, mn, mx, o]) => { const t = A.tovar(tovar); const eh = o < mn ? mx - o : 0; const ras = Math.min(o, mn);
    return { tovar, f, nom: t.nom, ich: t.ich, fil: A.filNom(f), mn, mx, o, eh, ras, sl: mn ? ras / mn * 100 : 0 }; });
  const PSP = '<span class="mq-ps">Показать список</span>';
  const css2 = document.createElement('style');
  css2.textContent = `
.ad .hd .mq-ps { height:33px; padding:0 22px; margin-left:8px; border:1px solid #3873D3; border-radius:4px; color:#3873D3; font-size:13px; letter-spacing:.9px; display:inline-flex; align-items:center; cursor:pointer; background:transparent; white-space:nowrap; }
.ad table.hb td .mk-ok { color:#4CAF50; font-size:17px; font-weight:700; } .ad table.hb td .mk-no { color:#607D8B; font-size:15px; }
.ad table.hb td.mk-c { white-space:normal; line-height:1.35; }`;
  document.head.appendChild(css2);
  const sortIk = (u, S) => S.sk === u.sk ? { so: 1, sd: S.sd === 'desc' ? '↓' : '↑' } : {};

  AdminSim.sahifa('otchet-minq', (A, bd) => {
    const { h } = A; const S = st(A, 'mq', () => ({ fil: [], tov: [], kat: [], nol: false, q: '', sk: 'nom', sd: 'asc' })); A.toliq(true);
    A.sarlavha('Потребность по минимальной остатки', { orqaga: () => A.och('otchet'), tugmalar: [deyB(A), qidB(A, 'Поиск', S.q, v => { S.q = v; qayta(); }), syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const hd = A.app.querySelector('.hd'); const ps = h('span', null, PSP).firstChild; hd.querySelector('.tt').after(ps); ps.onclick = () => A.xabar('«Показать список» — «Доп. функции → Мин. / Макс. остаток» yangi oynada ochiladi', 'w');
    hd.querySelector('.hb-ft .dt').remove();
    const rows = () => mqRows(A).filter(z => (!S.fil.length || S.fil.includes(z.f)) && (!S.tov.length || S.tov.includes(z.tovar)) && (!S.nol || z.eh > 0) && (!S.q || z.nom.toLowerCase().includes(S.q)))
      .sort((a, b) => { const v = typeof a[S.sk] === 'string' ? a[S.sk].localeCompare(b[S.sk], 'ru') : a[S.sk] - b[S.sk]; return (S.sd === 'desc' ? -v : v) || a.fil.localeCompare(b.fil); });
    const c = (n, sk, f, w, o2 = {}) => Object.assign({ n, sk, k: f, w }, sortIk({ sk }, S), o2);
    const ust = () => [c('Наименование', 'nom', z => A.esc(z.nom), 200, { o: 'nm' }), c('Производитель', 'ich', z => A.esc(z.ich), 200), c('Филиал', 'fil', z => A.esc(z.fil), 150),
      c('Минимальный остаток', 'mn', z => A.fmtq(z.mn), 175, { o: 'n' }), c('Максимальный остаток', 'mx', z => A.fmtq(z.mx), 175, { o: 'n' }),
      c('Остаток', 'o', z => A.fmtq(z.o), 175, { o: 'n' }), c('Потребность', 'eh', z => A.fmtq(z.eh), 175, { o: 'n' })];
    const o = { key: 'mq', thL: true, jami: true, rows: rows(), ust: ust(), sel: (z, i) => i === 0, stk: { w: 46, k: () => '' },
      thBos: u => { if (S.sk === u.sk) S.sd = S.sd === 'desc' ? 'asc' : 'desc'; else { S.sk = u.sk; S.sd = 'asc'; } qayta(); } };
    const jd = jadval(A, o); bd.appendChild(jd); jd.querySelector('th.stk').innerHTML = '';
    function qayta() { o.ust = ust(); jd.qayta(rows()); jd.querySelector('th.stk').innerHTML = ''; }
    A.mq = { filtr, jadval: jd, ps, qator: trN(jd), th: thE(jd), ustun: ustE(jd), topla: (tovar, f) => { const i = jd.rows.findIndex(z => z.tovar === tovar && (!f || z.f === f)); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r17-filtr): Филиал · Товар · ☐ Скрыть товары с нулевой потребностью · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), tov: new Set(S.tov), kat: new Set(S.kat) };
      t.appendChild(F.fil = tanlov(A, 'Филиал', filR(A).filter(([id]) => TTi(A).includes(id)), tn.fil));
      t.appendChild(F.tov = tanlov(A, 'Товар', A.D.tovarlar.map(x => [x.id, x.nom]), tn.tov));
      t.appendChild(F.nol = belgiF(A, 'Скрыть товары с нулевой потребностью', S.nol)); F.nol.style.marginTop = '30px';
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { fil: [], tov: [], kat: [], nol: false }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { fil: [...tn.fil], tov: [...tn.tov], kat: [...tn.kat], nol: F.nol.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.mq.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // 24 — servis darajasi: haqiqiy ≥ min → 100 %; haqiqiy < min → haqiqiy ÷ min; qoldiq yo'q → 0 % (D.md 24).
  //   «Расчетный остаток» — taxmin: min(haqiqiy, min) (asl formulasi aytilmagan); pastdagi jami (etalon: faqat «Расчетный остаток» va «Уровень сервиса»): Σ расчетный ÷ Σ min × 100
  AdminSim.sahifa('otchet-servis', (A, bd) => {
    const { h } = A; const S = st(A, 'sl', () => ({ sana: A.D.bugun, fil: [], ich: [], tov: [], nol: false, q: '' })); A.toliq(true);
    A.sarlavha('Уровень сервиса матрицы', { orqaga: () => A.och('otchet'), tugmalar: [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const rows = () => mqRows(A).filter(z => (!S.fil.length || S.fil.includes(z.f)) && (!S.ich.length || S.ich.includes(z.ich)) && (!S.tov.length || S.tov.includes(z.tovar)) && (!S.nol || z.o) && (!S.q || z.nom.toLowerCase().includes(S.q)));
    const pct = v => dot(v) + '%';
    const o = { key: 'sl', thL: true, cb: false, jami: true, rows: rows(), sel: (z, i) => i === 0, stk: { w: 20, k: () => '' },
      ust: [{ n: 'Наименование', k: z => A.esc(z.nom), o: 'nm', w: 330 }, { n: 'Производитель', k: z => A.esc(z.ich), w: 260 }, { n: 'Филиал', k: z => A.esc(z.fil), w: 200 },
        num('Мин. остаток', z => z.mn, 125, { jm: () => '' }), num('Фактический остаток на дату', z => z.o, 166, { jm: () => '' }), num('Макс. остаток', z => z.mx, 125, { jm: () => '' }), num('Расчетный остаток', z => z.ras, 125),
        { n: 'Уровень сервиса', k: z => pct(z.sl), o: 'n', w: 125, jm: r => { const m = r.reduce((s, z) => s + z.mn, 0); return pct(m ? r.reduce((s, z) => s + z.ras, 0) / m * 100 : 0); } }] };
    const jd = jadval(A, o); bd.appendChild(jd); jd.querySelector('th.stk').innerHTML = '';
    function qayta() { jd.qayta(rows()); jd.querySelector('th.stk').innerHTML = ''; }
    A.sl = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), topla: (tovar, f) => { const i = jd.rows.findIndex(z => z.tovar === tovar && (!f || z.f === f)); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r24-filtr): На дату · Филиал(ы) · Товар · Производитель · ☐ Скрыть товары с нулями
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), ich: new Set(S.ich), tov: new Set(S.tov) };
      F.sana = sanaF(A, 'На дату', S.sana); F.sana.style.marginBottom = '22px'; t.appendChild(F.sana);
      t.appendChild(F.fil = tanlov(A, 'Филиал(ы)', filR(A).filter(([id]) => TTi(A).includes(id)), tn.fil));
      t.appendChild(F.tov = tanlov(A, 'Товар', A.D.tovarlar.map(x => [x.id, x.nom]), tn.tov));
      t.appendChild(F.ich = tanlov(A, 'Производитель', [...new Set(A.D.tovarlar.map(x => x.ich))].sort((a, b) => a.localeCompare(b, 'ru')).map(x => [x, x]), tn.ich));
      t.appendChild(F.nol = belgiF(A, 'Скрыть товары с нулями', S.nol));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { sana: A.D.bugun, fil: [], ich: [], tov: [], nol: false }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { sana: F.sana.iso || S.sana, fil: [...tn.fil], ich: [...tn.ich], tov: [...tn.tov], nol: F.nol.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.sl.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 19. СВОДНЫЙ ОТЧЕТ ПО НАИМЕНОВАНИЮ C УЧЕТОМ ОТКАЗЫ =======================
  // 18-hisobot ustunlari + «Oson ID» (boshida) va «Отказ» («В пути» dan keyin): davrda yozilgan rad etishlardan faqat «Подтверждённые» (D.md 19; admin-m3.js holatlari)
  function soRows(A) {
    const { D } = A; const S = A.hb.so; AdminM3.tayyorla(D); const fl = S.fil.length ? S.fil : D.filiallar.map(f => f.id); const m = {};
    D.tovarlar.forEach(t => { m[t.id] = { tovar: t.id, n: 0, s: 0, x: 0, ot: 0 }; });
    D.cheklar.forEach(c => { if (c.sana < S.dan || c.sana > S.po || !fl.includes(c.filial)) return; c.qatorlar.forEach(q => { const z = m[q.tovar]; z.n += q.dona / (A.tovar(q.tovar).qadoq || 1); z.s += q.summa; z.x += q.xarid; }); });
    D.otkazlar.forEach(o => { if (o.holat === 'Подтверждённые' && o.sana >= S.dan && o.sana <= S.po && fl.includes(o.filial) && m[o.tovar]) m[o.tovar].ot += o.soni || 1; });
    if (fl.includes('f2') && !TL()) m.t2.ot += 3;   // namuna (4.8 t11): Аптека №1 — Ибупрофен so'ralib topilmagan, 3 ta tasdiqlangan rad etish (D ga yozilmaydi)
    const kun = Math.round((new Date(S.po) - new Date(S.dan)) / 864e5) + 1;
    return Object.values(m).map(z => { const t = A.tovar(z.tovar); const pp = D.partiyalar.filter(p => p.tovar === z.tovar && fl.includes(p.filial) && p.dona > 0);
      z.o = pp.reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0); z.ox = pp.reduce((s, p) => s + p.xarid * p.dona / (p.qadoqdagi || 1), 0); z.or = pp.reduce((s, p) => s + p.chakana * p.dona / (p.qadoqdagi || 1), 0);
      z.perem = Math.round(pp.filter(p => A.filial(p.filial).tur === 'ТТ').reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0) + z.n);
      z.mg = z.s - z.x; z.nt = z.x ? (z.s / z.x - 1) * 100 : 0; z.kun = z.o > 0 ? kun : 0; z.nom = t.nom; z.ich = t.ich; return z; })
      .filter(z => !(S.nol && !z.n && !z.o && !z.perem && !z.ot) && (!S.kat.length || S.kat.includes(KAT(z.nom) === 'Rx (Рецептурные)' ? 'rx' : 'otc')) && (!S.q || z.nom.toLowerCase().includes(S.q)))
      .sort((a, b) => { const k = S.sk; const v = typeof a[k] === 'string' ? a[k].localeCompare(b[k], 'ru') : a[k] - b[k]; return (S.sd === 'desc' ? -v : v) || a.nom.localeCompare(b.nom, 'ru'); });
  }
  AdminSim.sahifa('otchet-svodotk', (A, bd) => {
    const { h } = A; const S = st(A, 'so', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], kat: [], nol: true, sk: 'nom', sd: 'asc', ui: false, q: '', sel: null })); A.toliq(true);
    A.sarlavha('Сводный отчет по наименованию c учетом Отказы', { orqaga: () => A.och('otchet'), tugmalar: [deyB(A), qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const so = sk => S.ui && S.sk === sk ? { so: 1, sd: S.sd === 'desc' ? '↓' : '↑' } : {};
    const c = (n, sk, f, w, o2 = {}) => Object.assign({ n, sk, k: z => f(z), w }, so(sk), o2);
    const q2 = (n, sk, f, w) => c(n, sk, f, w, { o: 'n', jm: r => A.fmtq(r.reduce((s, z) => s + z[sk], 0)) });
    const s2 = (n, sk, w) => c(n, sk, z => dot(z[sk]), w, { o: 'n', jm: r => dot(r.reduce((s, z) => s + z[sk], 0)) });
    const ust = () => [c('Oson ID', 'tovar', z => oid(z.tovar), 57, { o: 'n' }), c('Наименование', 'nom', z => A.esc(z.nom), 246, { o: 'nm' }), c('Производитель', 'ich', z => A.esc(z.ich), 164),
      q2('Кол-во перемещение', 'perem', z => A.fmtq(z.perem), 80), q2('Продажи Кол-во', 'n', z => A.fmtq(z.n), 84), s2('Продажи Сумма покупная', 'x', 96), s2('Продажи Сумма розничная', 's', 96),
      c('Рассчитанный наценка', 'nt', z => dot(z.nt) + '%', 66, { o: 'n' }), s2('Наценка в сумах', 'mg', 96), c('Мин. кол-во для продажи', null, () => '', 70),
      c('Остаток на дату', 'o', z => A.fmtq(z.o), 74, { o: 'n' }), c('Остаток Сумма покупная', 'ox', z => dot(z.ox), 96, { o: 'n' }), c('Остаток Сумма розничная', 'or', z => dot(z.or), 96, { o: 'n' }),
      c('Присутствие в остатке / день', 'kun', z => z.kun, 86, { o: 'n' }), c('В пути', 'yl', () => '0', 56, { o: 'n' }), q2('Отказ', 'ot', z => A.fmtq(z.ot), 66), c('Категория', null, z => KAT(z.nom), 140)];
    const o = { key: 'so', thL: true, rows: soRows(A), jami: true, ust: ust(), sel: (z, i) => S.sel ? z.tovar === S.sel : i === 0, onRow: z => { S.sel = z.tovar; },
      stk: { w: 30, k: () => '' }, thBos: u => { S.ui = true; if (S.sk === u.sk) S.sd = S.sd === 'desc' ? 'asc' : 'desc'; else { S.sk = u.sk; S.sd = 'desc'; } S.sel = null; qayta(); } };
    const jd = jadval(A, o); bd.appendChild(jd);
    function qayta() { o.ust = ust(); jd.qayta(soRows(A)); }
    A.so = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), tartib: (sk, sd) => { S.ui = true; S.sk = sk; S.sd = sd || 'desc'; S.sel = null; qayta(); },
      topla: tovar => { const i = jd.rows.findIndex(z => z.tovar === tovar); return i < 0 ? null : trN(jd)(i + 1); },
      otkazli: () => { let i = jd.rows.findIndex(z => z.tovar === 't2' && z.ot > 0); if (i < 0 || i >= 50) i = jd.rows.findIndex(z => z.ot > 0 && z.n > 0); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r19-filtr): Дата c (+ Сегодня) · По · Филиал(ы) · Категория · ☑ Скрыть нулевые позиции · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), kat: new Set(S.kat) };
      t.appendChild(davr(A, S, F, 'Дата c')); t.appendChild(F.fil = tanlov(A, 'Филиал(ы)', filR(A), tn.fil));
      t.appendChild(F.kat = tanlov(A, 'Категория', [['rx', 'Rx (Рецептурные)'], ['rxk', 'RX (Контроль)'], ['otc', 'OTC (Безрецептурные)'], ['bad', 'БАД (Биодобавки)']], tn.kat)); t.appendChild(F.nol = belgiF(A, 'Скрыть нулевые позиции', S.nol));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: [], kat: [], nol: true }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...tn.fil], kat: [...tn.kat], nol: F.nol.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.so.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 21. ПРОДАЖА С МАРКИРОВКОЙ =======================
  // har qator — chekdagi bitta tovar qatori (davr: oy boshidan bugungacha); «Маркирован» — ✓ (yashil) / ✕ (kulrang), «Маркировка» — kod(lar), ustun ichida qator-qator
  // NAMUNA (D ga yozilmaydi): o'tgan oyda — kirill harfli kod (ruscha klaviatura), 31 belgidan qisqa kod; bitta kod bilan 0,5 + 0,6 = 1,1 qadoq (Перерасход); mijozdan qaytarish
  const kod = (A, tovar, n) => { const t = A.tovar(tovar); return '0104780' + String(xashA(tovar + n) % 1e6).padStart(6, '0') + '21' + (xashA('s' + tovar + n).toString(36).toUpperCase() + 'K7Q2X9M4').slice(0, 13) + '93ZP8w'; };
  const xashA = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const MUAM = (k) => /[а-яё]/i.test(k) || k.length < 31;
  function mkRows(A) {
    const { D } = A; const S = A.hb.mk; const fl = S.fil.length ? S.fil : D.filiallar.map(f => f.id); const r = []; const kq = AdminData.kunQosh;
    D.cheklar.forEach((c, ci) => { if (c.sana < S.dan || c.sana > S.po || !fl.includes(c.filial) || (S.sot.length && !S.sot.includes(c.kassir))) return;
      c.qatorlar.forEach((q, qi) => { const t = A.tovar(q.tovar); const n = q.dona / (t.qadoq || 1);
        r.push({ tovar: q.tovar, nom: t.nom, ich: t.ich, f: c.filial, chek: 4000 + ci, sana: c.sana + ' ' + String(c.soat).padStart(2, '0') + ':' + String((ci * 7 + qi * 13) % 60).padStart(2, '0'),
          doc: 'Розничная продажа', mk: !!t.markirovka, n, s: q.summa, sot: c.kassir, ikpu: t.ikpu, kod: t.markirovka ? kod(A, q.tovar, ci + '.' + qi) : '', ser: 'S' + String(10000 + xashA(q.tovar) % 90000) });
        // o'quvchi rejimi: chek raqami — kassadagi (kassaChek), kod — chek qatoridagi haqiqiy kod(lar) (q.kodlar / q.kod), qaytarish — «Возврат от клиента»
        if (TL()) { const z = r[r.length - 1]; const kl = Array.isArray(q.kodlar) ? q.kodlar : q.kod ? [q.kod] : null; if (c.kassaChek) z.chek = c.kassaChek;
          if (c.tip === 'Возврат' || q.dona < 0) { z.doc = 'Возврат от клиента'; z.n = Math.abs(z.n); z.s = Math.abs(z.s); }
          if (kl && kl.length) z.kod = kl.join('\n'); else if (q.kodlar || c.kassaChek) z.kod = ''; } }); });
    // namuna yozuvlar
    const T = (tovar, f, sana, soat, doc, n, sot, kd, chek) => { const t = A.tovar(tovar); return { tovar, nom: t.nom, ich: t.ich, f, chek, sana: sana + ' ' + soat, doc, mk: true, n, s: Math.round(t.xarid * 1.22 * n / 100) * 100 * (doc === 'Розничная продажа' ? 1 : 1), sot, ikpu: t.ikpu, kod: kd, ser: 'S' + String(10000 + xashA(tovar) % 90000), nam: true }; };
    const k1 = kod(A, 't6', 'pr'), b = D.bugun;
    const nam = [T('t4', 'f2', kq(b, -12), '18:42', 'Розничная продажа', 1, 'farm1', '0104780123456721ЫЧ4ЛКТ7ЙЯ2Ь93ЯЗ8ц', 9104),   // kirill (ruscha klaviatura)
      T('t9', 'f3', kq(b, -17), '11:05', 'Розничная продажа', 1, 'kassir', '010478012345672115K7Q2', 8936),                              // 31 belgidan qisqa
      T('t6', 'f2', kq(b, -9), '10:14', 'Розничная продажа', 0.5, 'farm2', k1, 9221), T('t6', 'f2', kq(b, -6), '16:37', 'Розничная продажа', 0.6, 'farm1', k1, 9328),   // Перерасход: 0,5 + 0,6
      T('t2', 'f4', b, '21:55', 'Возврат от клиента', 1, 'farm3', kod(A, 't2', 'voz'), 9541)];
    if (!TL()) nam.forEach(z => { if (z.sana.slice(0, 10) >= S.dan && z.sana.slice(0, 10) <= S.po && fl.includes(z.f) && (!S.sot.length || S.sot.includes(z.sot))) r.push(z); });
    const jamiKod = {}; r.forEach(z => { if (z.kod) jamiKod[z.kod] = (jamiKod[z.kod] || 0) + z.n; });
    return r.filter(z => (!S.mk || z.mk) && (!S.muam || (z.kod && z.kod.split('\n').some(MUAM))) && (!S.ort || (z.kod && jamiKod[z.kod] > 1 + 1e-9)) &&
      (!S.q || [z.nom, z.kod, String(z.chek)].some(v => v.toLowerCase().includes(S.q)))).sort((a, b) => b.sana.localeCompare(a.sana));
  }
  AdminSim.sahifa('otchet-mark', (A, bd) => {
    const { h } = A; const S = st(A, 'mk', () => ({ dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, sot: [], fil: [], mk: false, muam: false, ort: false, q: '' })); A.toliq(true);
    const qb = qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); });
    A.sarlavha('Продажа с маркировкой', { orqaga: () => A.och('otchet'), tugmalar: [qb, syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const o = { key: 'mk', thL: true, cb: false, jami: true, rows: mkRows(A), sel: (z, i) => i === 0,
      ust: [{ n: 'Наименование', k: z => A.esc(z.nom), o: 'nm', w: 262 }, { n: 'Производитель', k: z => A.esc(z.ich), w: 175 }, { n: 'Филиал', k: z => A.esc(A.filNom(z.f)), w: 120 },
        { n: '№ чека', k: z => z.chek, o: 'n', w: 64 }, { n: 'Дата чека', k: z => A.sanaVaqt(z.sana), w: 112 }, { n: 'Документ', k: z => z.doc, w: 128 },
        { n: 'Маркирован', k: z => z.mk ? '<span class="mk-ok">✓</span>' : '<span class="mk-no">✕</span>', o: 'c', w: 74 },
        num('Кол-во', z => z.n, 66), num('Сумма розничная cо скидкой', z => z.s, 105), { n: 'Продавец', k: z => z.sot, w: 70 }, { n: 'ИКПУ (МХИК)', k: z => z.ikpu, w: 132 },
        { n: 'Маркировка', k: z => A.esc(z.kod), w: 250 }, { n: 'Серия', k: z => z.ser, w: 70 }] };
    const jd = jadval(A, o); bd.appendChild(jd);
    function qayta() { jd.qayta(mkRows(A)); }
    A.mk = { filtr, jadval: jd, qidiruv: qb, qator: trN(jd), th: thE(jd), ustun: ustE(jd),
      qidir: v => { S.q = String(v).toLowerCase(); qb.querySelector('input').value = v; qayta(); },
      topla: f => { const i = jd.rows.findIndex(f); return i < 0 ? null : trN(jd)(i + 1); }, MUAM };
    // «Фильтр» (etalon a4-r21-filtr): Дата c (+ Сегодня) · По · Филиалы · Продавец (bitta, «Все») · ☐ Маркирован · ☐ Проблемные маркировки · ☐ Перерасход маркировки · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { sot: new Set(S.sot), fil: new Set(S.fil) };
      t.appendChild(davr(A, S, F, 'Дата c'));
      t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A).filter(([id]) => TTi(A).includes(id)), tn.fil));
      t.appendChild(F.sot = tanlov(A, 'Продавец', A.D.xodimlar.map(x => [x, x]), tn.sot, { multi: false })); if (!tn.sot.size) F.sot.querySelector('.tx').innerHTML = '<span style="color:#9E9E9E">Все</span>';
      t.appendChild(F.mk = belgiF(A, 'Маркирован', S.mk)); t.appendChild(F.muam = belgiF(A, 'Проблемные маркировки', S.muam)); t.appendChild(F.ort = belgiF(A, 'Перерасход маркировки', S.ort));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: A.D.bugun.slice(0, 8) + '01', po: A.D.bugun, sot: [], fil: [], mk: false, muam: false, ort: false }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, sot: [...tn.sot], fil: [...tn.fil], mk: F.mk.on, muam: F.muam.on, ort: F.ort.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.mk.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });
})();
