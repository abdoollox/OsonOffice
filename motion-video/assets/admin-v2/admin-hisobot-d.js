// Admin simulyatsiyasi — 4-modul «Отчеты», 4.15: «8. Материальный отчет по партии», «9. Материальный отчет по наименованию».
// admin-hisobot.js dan keyin ulanadi; uning yordamchilari — AdminSim.HB (ilgak), ochish xaritasi — AdminSim.HB.OCH_ASOSIY (8, 9).
// Etalon (haqiqiy Admin 1.1.7, 04.12, 1366×768 @2x): oson-kassa-kurs/admin/etalon/a4-r08.png, a4-r09.png, a4-r09-filtr.png (+ dom/*.html — ustunlar va filtr maydonlari).
//   Test bazada harakat yo'q — jadvallar bo'sh (8: faqat jami qatori «0»); qatorlar — nusxa ma'lumotidan + namuna.
//   O'lcham: etalon displey px × 0,435 (= CSS × 0,82, boshqa hisobot sahifalari bilan bir xil).
// Mazmun: oson-kassa-kurs/admin/qismlar/D.md → 8, 9. Mantiq: Сальдо на конец = Сальдо на начало + Приход + Входящие − Исходящие − Розничная продажа − Списание.
// Namuna (faqat shu hisobotda, D ga yozilmaydi): Аптека №1, Анальгин 500мг №10 — boshida 5 уп, 5 уп sotilgan → oxirida 0.
// ETALONSIZ: 8-hisobotning «Фильтр» oynasi (bosilsa xabar chiqadi — T-18); 9-hisobot ochilganda filtr avtomatik ochilmaydi (etalonda ochiladi — video uchun jadval ko'rinsin).
// Video uchun: A.m8 / A.m9 = { jadval, qator(n), th(nom), ustun(nom), namuna(), sur(nom), filtr() (faqat 9), F }.
(function () {
  const HB = AdminSim.HB; if (!HB) { console.warn('admin-hisobot-d.js: AdminSim.HB yo\'q (admin-hisobot.js oldin ulanmagan)'); return; }
  const { dot, st, oyOldin, jadval, tanlov, sanaF, belgiF, yopDd, qidB, ftB, exB, trN, thE, ustE, filR, xash, bar } = HB;
  Object.assign(HB.OCH_ASOSIY, { 8: 'otchet-mat8', 9: 'otchet-mat9' });

  const css = document.createElement('style');
  css.textContent = `
/* 8/9 — etalon a4-r08/a4-r09: ustun sarlavhalari ikki qatorli (44 px), «Филиал» — chegarali tanlov (yorliq ramka ustida) */
.ad .hd-mat table.hb th { height:44px; white-space:normal; }
.ad .hd-osel { position:relative; width:196px; height:32px; border:1px solid #9E9E9E; border-radius:3px; display:flex; align-items:center; padding:0 9px; font-size:12.5px; color:#1F2937; background:transparent; }
.ad .hd-osel label { position:absolute; left:7px; top:-8px; font-size:9.5px; color:#616161; background:#F4F5F7; padding:0 2px; line-height:12px; }
.ad .hd-osel svg { position:absolute; right:9px; top:11px; }`;
  document.head.appendChild(css);
  const TRI = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#616161"/></svg>';
  const obB = (A, fn) => { const b = A.h('span', 'hb-ob', 'Обновить'); b.onclick = fn; return b; };

  const HAR = [['b', 'Сальдо на начало'], ['p', 'Приход'], ['vx', 'Входящие / Перемещения'], ['ix', 'Исходящие / Перемещения'], ['s', 'Розничная продажа'], ['sp', 'Списание'], ['e', 'Сальдо на конец']];
  const qd = (A, t) => A.tovar(t).qadoq || 1;
  const postI = (A, p) => (A.D.kirimlar.find(k => k.id === p.kirim) || {}).post || 'p1';

  // qator — bitta partiya (filialda): oxirgi qoldiq — hozirgi qoldiq; sotuv — davrdagi cheklar; kirim/ko'chirish/hisobdan chiqarish — namuna (xash), boshlang'ich — formuladan
  // o'quvchi rejimi: harakatlar haqiqiy hujjatlardan (tovar × filial bo'yicha yig'iladi va shu juftlikning birinchi partiya qatoriga yoziladi):
  //   Приход — D.kirimlar (faollashtirilgan), Входящие/Исходящие — D.peremesheniyalar, Розничная продажа — D.cheklar, Списание — D.m3.spisaniyalar («Активированный»);
  //   «Сальдо на конец» — davr oxiridagi qoldiq (hozirgi qoldiq − davrdan keyingi harakatlar), «Сальдо на начало» = конец − приход − входящие + исходящие + продажа + списание.
  const TL = HB.TL || (() => window.SIM_TALABA === true);
  const sanaI = (ts, def) => { const m = String(ts || '').match(/^(\d{4}-\d{2}-\d{2})/); return m ? m[1] : def; };
  function harakat(A, fl, dan, po) {
    const { D } = A; const H = {};
    const add = (tovar, f, sana, k, v) => { if (!fl.includes(f) || !v || sana < dan) return; const z = H[tovar + '|' + f] || (H[tovar + '|' + f] = { pr: 0, vx: 0, ix: 0, s: 0, sp: 0, keyin: 0 });
      if (sana <= po) z[k] += v; else z.keyin += (k === 'pr' || k === 'vx') ? v : -v; };
    const par = id => D.partiyalar.find(p => p.id === id) || (D.tranzit || []).find(p => p.id === id);
    D.cheklar.forEach(c => c.qatorlar.forEach(q => add(q.tovar, c.filial, c.sana, 's', q.dona / qd(A, q.tovar))));
    (D.kirimlar || []).filter(k => k.holat === 'Активированный').forEach(k => (k.qatorlar || []).forEach(q => add(q.tovar, k.filial, sanaI(k.aktivlandi || k.ozgardi, k.sana), 'pr', (q.qadoqSoni || 0) + (q.dona || 0) / (q.qadoqdagi || qd(A, q.tovar)))));
    (D.peremesheniyalar || []).forEach(p => (p.qatorlar || []).forEach(q => { const P = par(q.partiya) || par(q.tPartiya); if (!P) return; const u = q.dona / (P.qadoqdagi || qd(A, P.tovar));
      if (['Активированный', 'Проверка завершена'].includes(p.holatChiq) || p.holatKir === 'Активированный') add(P.tovar, p.dan, p.sana, 'ix', u);
      if (p.holatKir === 'Активированный') add(P.tovar, p.ga, sanaI(p.ozgardi, p.sana), 'vx', (q.donaKir != null ? q.donaKir : q.dona) / (P.qadoqdagi || qd(A, P.tovar))); }));
    ((D.m3 || {}).spisaniyalar || []).filter(x => x.holat === 'Активированный').forEach(x => (x.qatorlar || []).forEach(q => { const P = par(q.partiya); if (P) add(P.tovar, x.filial, sanaI(x.qabul || x.ozgardi, x.sana), 'sp', q.dona / (P.qadoqdagi || qd(A, P.tovar))); }));
    return H;
  }
  function m8Haqiqiy(A, S) {
    const { D } = A; const fl = [].concat(S.fil); const H = harakat(A, fl, S.dan, S.po); const ish = {};
    const rows = D.partiyalar.filter(p => fl.includes(p.filial)).map(p => {
      const k = p.tovar + '|' + p.filial, bir = !ish[k]; ish[k] = 1; const h = bir ? (H[k] || {}) : {};
      const z = { p, tovar: p.tovar, f: p.filial, post: postI(A, p), ch: S.roz ? p.chakana : p.xarid, seriya: p.seriya || '', muddat: p.muddat || '',
        e: p.dona / (p.qadoqdagi || qd(A, p.tovar)) - (h.keyin || 0), pr: h.pr || 0, vx: h.vx || 0, ix: h.ix || 0, s: h.s || 0, sp: h.sp || 0 };
      z.b = Math.max(0, Math.round((z.e - z.pr - z.vx + z.ix + z.s + z.sp) * 1000) / 1000); return z; });
    return rows.filter(z => !S.q || A.tovar(z.tovar).nom.toLowerCase().includes(S.q)).sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru'));
  }
  function m8Rows(A, S) {
    if (TL()) return m8Haqiqiy(A, S);
    const { D } = A; const fl = [].concat(S.fil);
    const sot = {}; D.cheklar.forEach(c => { if (c.sana < S.dan || c.sana > S.po || !fl.includes(c.filial)) return; c.qatorlar.forEach(q => { const k = q.tovar + '|' + c.filial; sot[k] = (sot[k] || 0) + q.dona / qd(A, q.tovar); }); });
    const ish = {};
    const rows = D.partiyalar.filter(p => fl.includes(p.filial)).map(p => {
      const k = p.tovar + '|' + p.filial; const s = ish[k] ? 0 : (sot[k] || 0); ish[k] = 1;
      const h = xash(p.id + p.tovar), e = p.dona / (p.qadoqdagi || qd(A, p.tovar));
      const z = { p, tovar: p.tovar, f: p.filial, post: postI(A, p), ch: S.roz ? p.chakana : p.xarid, seriya: p.seriya || '', muddat: p.muddat || '',
        e, s, vx: (h >> 2) % 7 === 0 ? 2 : 0, ix: (h >> 5) % 5 === 0 ? 1 : 0, sp: (h >> 7) % 9 === 0 ? 1 : 0, p0: (h >> 9) % 3 === 0 ? Math.max(1, Math.round(e / 2)) : 0 };
      let b = z.e - z.p0 - z.vx + z.ix + z.s + z.sp; if (b < 0) { z.p0 -= b; b = 0; } z.b = b; z.pr = z.p0;
      return z; });
    if (fl.includes('f2')) { const t = A.tovar('t5'); rows.push({ nam: true, tovar: 't5', f: 'f2', post: 'p1', ch: S.roz ? Math.round(t.xarid * 1.25 / 100) * 100 : t.xarid, seriya: 'A50312', muddat: '2027-10-01',
      b: 5, pr: 0, vx: 0, ix: 0, s: 5, sp: 0, e: 0 }); }
    return rows.filter(z => !S.q || A.tovar(z.tovar).nom.toLowerCase().includes(S.q))
      .sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru') || (a.nam ? -1 : b.nam ? 1 : 0));
  }
  const KEY = { b: 'b', p: 'pr', vx: 'vx', ix: 'ix', s: 's', sp: 'sp', e: 'e' };
  const harUst = A => HAR.flatMap(([k, n], i) => { const f = z => z[KEY[k]] || 0; const w = i === 0 || i === 6 ? [110, 106, 110] : [94, 86, 92];
    return [{ n: 'Кол-во / ' + n, k: z => A.fmtq(f(z)), o: 'n', w: w[0], jm: r => A.fmtq(r.reduce((s, z) => s + f(z), 0)) },
      { n: 'Цена / ' + n, k: z => dot(z.ch), o: 'n', w: w[1], jm: () => '' },
      { n: 'Сумма / ' + n, k: z => dot(f(z) * z.ch), o: 'n', w: w[2], jm: r => dot(r.reduce((s, z) => s + f(z) * z.ch, 0)) }]; });
  const api = (jd, extra) => Object.assign({ jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), namuna: () => { const i = jd.rows.findIndex(z => z.nam); return i < 0 ? null : trN(jd)(i + 1); },
    sur: nom => { const tw = jd.querySelector('.tw'), th = thE(jd)(nom); if (tw && th) tw.scrollLeft = Math.max(0, th.offsetLeft - 120); } }, extra);

  // 8-hisobot filtri (haqiqiy 1.1.9, 22.12): Дата с / По · Товар · Производитель | Поставщик · Рассчитать по · Скрыть товары с нулями
  const M8 = () => ({ tov: [], ich: [], post: [], nol: false });
  const m8Filtr = (A, S, r) => { const f = S.f || M8(); return r.filter(z => (!f.tov.length || f.tov.includes(z.tovar)) && (!f.ich.length || f.ich.includes(A.tovar(z.tovar).ich)) && (!f.post.length || f.post.includes(z.post))
    && !(f.nol && ['b', 'pr', 'vx', 'ix', 's', 'sp', 'e'].every(c => !z[c]))); };
  function m8Oyna(A, S, qayta) {
    const { D, h } = A; const f = S.f || M8(); const t = h('div'); const F = {}; const tn = { tov: new Set(f.tov), ich: new Set(f.ich), post: new Set(f.post), roz: new Set([S.roz ? 'roz' : 'xar']) };
    const r1 = h('div', 'hb-2 bg'); F.dan = sanaF(A, 'Дата с', S.dan, { bugun: true }); F.po = sanaF(A, 'По', S.po); r1.append(F.dan, F.po); t.appendChild(r1);
    t.appendChild(tanlov(A, 'Товар', D.tovarlar.map(x => [x.id, x.nom]), tn.tov));
    const r2 = h('div', 'hb-2'); r2.append(tanlov(A, 'Производитель', [...new Set(D.tovarlar.map(x => x.ich))].sort().map(x => [x, x]), tn.ich), tanlov(A, 'Поставщик', D.postavshiklar.map(p => [p.id, p.nom]), tn.post)); t.appendChild(r2);
    t.appendChild(tanlov(A, 'Рассчитать по', [['roz', 'Розничная цена'], ['xar', 'Покупная цена']], tn.roz, { multi: false }));
    t.appendChild(F.nol = belgiF(A, 'Скрыть товары с нулями', f.nol));
    const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: D.bugun, roz: true, f: M8() }); qayta(); }],
      ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, roz: tn.roz.has('roz'), f: { tov: [...tn.tov], ich: [...tn.ich], post: [...tn.post], nol: F.nol.on } }); qayta(); }]] });
    md.el.classList.add('hb-md'); yopDd(md.el); return md;
  }

  // ======================= 8. МАТЕРИАЛЬНЫЙ ОТЧЕТ ПО ПАРТИИ =======================
  AdminSim.sahifa('otchet-mat8', (A, bd) => {
    const { h } = A; const S = st(A, 'm8', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: 'f2', roz: true, q: '' })); A.toliq(true);
    A.sarlavha('Материальный отчет по партии', { orqaga: () => A.och('otchet'), tugmalar: [exB(A)] });
    // asboblar (etalon a4-r08): Филиал (bitta tanlov) · Поиск (F2) · Обновить · Фильтр
    const fs = h('div', 'hd-osel', `<label>Филиал</label>${A.esc(A.filNom(S.fil))}${TRI}`);
    const qayta = () => jd.qayta(window.SIM_ASL ? m8Filtr(A, S, m8Rows(A, S)) : m8Rows(A, S));
    if (window.SIM_ASL) { const s = h('select', 'asl-fs', filR(A).map(([id, n]) => `<option value="${id}"${id === S.fil ? ' selected' : ''}>${A.esc(n)}</option>`).join('')); s.onchange = () => { S.fil = s.value; A.yangila(); }; fs.appendChild(s); }
    bd.appendChild(bar(A, [fs, qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), obB(A, qayta), ftB(A, () => window.SIM_ASL ? m8Oyna(A, S, qayta) : A.xabar('Фильтр: simulyatsiyada yo\'q (etalon olinmagan)', 'w'))]));
    const T = z => A.tovar(z.tovar);
    const jd = jadval(A, { key: 'm8', thL: true, cb: false, rows: window.SIM_ASL ? m8Filtr(A, S, m8Rows(A, S)) : m8Rows(A, S), jami: true, ust: [
      { n: 'Поставщик', k: z => A.esc(A.post(z.post).nom || ''), w: 61 }, { n: 'Наименование', k: z => A.esc(T(z).nom), w: 246, o: 'nm', so: 1 }, { n: 'Производитель', k: z => A.esc(T(z).ich || ''), w: 164 },
      { n: 'НДС ставка', k: z => T(z).markirovka ? '12' : '0', o: 'n', w: 49 }, { n: 'Срок годности', k: z => A.sana(z.muddat), w: 80 }, { n: 'Серия', k: z => z.seriya, w: 38 }].concat(harUst(A)) });
    jd.style.top = '46px'; jd.classList.add('hd-mat'); bd.appendChild(jd);
    A.m8 = api(jd, { filial: fs });
  });

  // ======================= 9. МАТЕРИАЛЬНЫЙ ОТЧЕТ ПО НАИМЕНОВАНИЮ =======================
  // 8-hisobot qatorlari tovar (× yetkazib beruvchi — «Группировать по поставщикам») bo'yicha yig'iladi
  function m9Rows(A, S) {
    const m = {};
    m8Rows(A, { dan: S.dan, po: S.po, fil: S.fil.length ? S.fil : A.D.filiallar.map(f => f.id), roz: S.roz, q: S.q }).forEach(z => {
      if ((S.tov.length && !S.tov.includes(z.tovar)) || (S.ich.length && !S.ich.includes(A.tovar(z.tovar).ich)) || (S.post.length && !S.post.includes(z.post))) return;
      const k = z.tovar + (S.guruh ? '|' + z.post : ''); const y = m[k] || (m[k] = { tovar: z.tovar, post: z.post, ch: z.ch, b: 0, pr: 0, vx: 0, ix: 0, s: 0, sp: 0, e: 0, nam: false });
      ['b', 'pr', 'vx', 'ix', 's', 'sp', 'e'].forEach(c => { y[c] += z[c] || 0; }); y.nam = y.nam || !!z.nam; });
    return Object.values(m).filter(z => !(S.nol && ['b', 'pr', 'vx', 'ix', 's', 'sp', 'e'].every(c => !z[c])))
      .sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru'));
  }
  AdminSim.sahifa('otchet-mat9', (A, bd) => {
    const { D, h } = A; const S = st(A, 'm9', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], tov: [], ich: [], post: [], roz: true, nol: true, guruh: true, q: '' })); A.toliq(true);
    A.sarlavha('Материальный отчет по наименованию', { orqaga: () => A.och('otchet'), tugmalar: [exB(A)] });
    const qayta = () => jd.qayta(m9Rows(A, S));
    // asboblar (etalon a4-r09): Поиск (F2) · Обновить · Фильтр
    bd.appendChild(bar(A, [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), obB(A, qayta), ftB(A, filtr)]));
    const T = z => A.tovar(z.tovar);
    const jd = jadval(A, { key: 'm9', thL: true, cb: false, rows: m9Rows(A, S), jami: true, ust: [
      { n: 'Поставщик', k: z => A.esc(A.post(z.post).nom || ''), w: 61 }, { n: 'Наименование', k: z => A.esc(T(z).nom), w: 246, o: 'nm', so: 1 }, { n: 'Производитель', k: z => A.esc(T(z).ich || ''), w: 164 }].concat(harUst(A)) });
    jd.style.top = '46px'; jd.classList.add('hd-mat'); bd.appendChild(jd);
    A.m9 = api(jd, { filtr });
    // «Фильтр» (etalon a4-r09-filtr, 600 px): Филиал(ы) · Дата с (+ Сегодня) / По · Товар · Производитель | Поставщик · Рассчитать по · Скрыть товары с нулями ·
    //   Группировать по поставщикам · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), tov: new Set(S.tov), ich: new Set(S.ich), post: new Set(S.post), roz: new Set([S.roz ? 'roz' : 'xar']) };
      t.appendChild(F.fil = tanlov(A, 'Филиал(ы)', filR(A), tn.fil));
      const r1 = h('div', 'hb-2 bg'); F.dan = sanaF(A, 'Дата с', S.dan, { bugun: true }); F.po = sanaF(A, 'По', S.po); r1.append(F.dan, F.po); t.appendChild(r1);
      t.appendChild(F.tov = tanlov(A, 'Товар', D.tovarlar.map(x => [x.id, x.nom]), tn.tov));
      const r2 = h('div', 'hb-2'); F.ich = tanlov(A, 'Производитель', [...new Set(D.tovarlar.map(x => x.ich))].sort().map(x => [x, x]), tn.ich);
      F.post = tanlov(A, 'Поставщик', D.postavshiklar.map(p => [p.id, p.nom]), tn.post); r2.append(F.ich, F.post); t.appendChild(r2);
      t.appendChild(F.roz = tanlov(A, 'Рассчитать по', [['roz', 'Розничная цена'], ['xar', 'Покупная цена']], tn.roz, { multi: false }));
      t.appendChild(F.nol = belgiF(A, 'Скрыть товары с нулями', S.nol)); t.appendChild(F.guruh = belgiF(A, 'Группировать по поставщикам', S.guruh));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: [], tov: [], ich: [], post: [], roz: true, nol: true, guruh: true }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...tn.fil], tov: [...tn.tov], ich: [...tn.ich], post: [...tn.post], roz: tn.roz.has('roz'), nol: F.nol.on, guruh: F.guruh.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.m9.F = Object.assign({ el: md.el, yop: md.yop, btn: m => [...md.el.querySelectorAll('.mf .btn')].find(b => b.textContent.trim() === m) }, F); return md;
    }
  });
})();
