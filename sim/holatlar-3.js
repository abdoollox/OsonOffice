// 3-modul vazifalarining boshlang'ich holatlari (SIM.qoshHolat — tartibi holatlar.js boshida).
// Matn manbasi: baholash/3-modul.json → darslar[].{mijoz|xodim}.vazifa.holat. Admin ma'lumoti — D.m3 (admin-m3.js: spisaniyalar, vozvratlar, inventlar,
// distrlar, minmax, cheklovlar, mmSoz, ehtSoz, filSozlama), D.inv2 (admin-invent2.js), D.otkazlar, D.kirimlar, D.cheklar (sotuv tarixi).
// Kassa bilan bog'liq hujjatlar (Списание, Возврат, Инвентаризация «В ожидании»/«Отправленные») faqat kassadagi «Синхронизация» bilan o'tadi.
// Test: node oson-kassa-kurs/simulyatsiya/test/m3.mjs [3.2 3.6 …]
(function () {
  const q = SIM.qoshHolat;
  const M3 = D => AdminM3.tayyorla(D);
  const JOY = ['Витрина 1', 'Витрина 2', 'Полка A', 'Шкаф Б', 'Холодильник'];   // admin-invent2.js → JOY (saqlash joyi tovar raqami bo'yicha)

  // ---------------- yordamchilar (faqat shu modul uchun) ----------------
  /** filialdagi tovarning birinchi qoldiqli partiyasi */
  const partiya = (D, H, nom, filial) => D.partiyalar.find(p => p.filial === H.fid(filial) && p.tovar === H.tv(nom).id && p.dona > 0);
  /** kassa: filial, kassir, ochiq smena (sinxronizatsiya shu filial uchun ishlaydi) */
  const kassa = (H, filial, ost = 100000) => { H.kassa({ filial, user: 'kassir' }); H.smena({ ost }); };
  /** Admin sotuv tarixi: oxirgi 60 kundagi shu tovar×filial sotuvi o'chiriladi, o'rniga `qadoq` qadoq `kunlar` xil kunga (−1 … −kunlar) teng bo'linadi */
  function sotuv(D, H, nom, filial, qadoq, kunlar) {
    const t = H.tv(nom), f = H.fid(filial), dan = H.kun(-60);
    D.cheklar.forEach(c => { if (c.filial === f && c.sana >= dan) c.qatorlar = c.qatorlar.filter(x => x.tovar !== t.id); });
    D.cheklar = D.cheklar.filter(c => c.qatorlar.length);
    const jami = Math.round(qadoq * t.qadoq), bir = Math.floor(jami / kunlar); let qoldi = jami - bir * kunlar;
    const p = D.partiyalar.find(x => x.tovar === t.id) || {}; const narx = p.chakana || AdminData.yaxlit(t.xarid * 1.25);
    for (let i = 1; i <= kunlar; i++) {
      const dona = bir + (qoldi > 0 ? 1 : 0); if (qoldi > 0) qoldi--;
      if (dona > 0) D.cheklar.push({ sana: H.kun(-i), soat: 9 + i % 10, filial: f, kassir: ['kassir', 'farm1', 'farm2'][i % 3],
        qatorlar: [{ tovar: t.id, dona, summa: Math.round(narx * dona / t.qadoq), xarid: Math.round(t.xarid * dona / t.qadoq) }] });
    }
  }
  /** «Присутствие в остатке/день» aniq qiymati (admin-m3.js qoldiqKunlar — o'quvchi rejimida D.m3.qoldiqKun) */
  const qKun = (D, H, nom, filial, n) => { const M = M3(D); (M.qoldiqKun = M.qoldiqKun || {})[H.tv(nom).id + '|' + H.fid(filial)] = n; };
  /** filialdagi ochiq otkazlar (В ожидании / Подтверждённые) o'chiriladi; tovarlar berilsa — faqat shu tovarlarniki (hamma holatda) */
  function otkazTozala(D, H, filial, tovarlar) {
    M3(D); const f = H.fid(filial), ids = tovarlar && new Set(tovarlar.map(n => H.tv(n).id));
    D.otkazlar = D.otkazlar.filter(o => o.filial !== f || (ids ? !ids.has(o.tovar) : !['В ожидании', 'Подтверждённые'].includes(o.holat)));
  }
  let otN = 0;
  function otkaz(D, H, nom, filial, holat, kunOldin, o = {}) {
    M3(D); const sana = H.kun(-kunOldin);
    const x = { id: 'o3_' + (++otN), sana, filial: H.fid(filial), tovar: H.tv(nom).id, sabab: 'Нет в наличии', holat, soni: o.soni || 1, avto: false,
      izohKassa: o.izoh || '', izohAdmin: '', kim: o.kim || 'kassir', vaqt: sana + ' ' + (o.vaqt || '11:20') };
    if (holat !== 'В ожидании') { x.ozgardi = sana + ' 18:05'; x.kimOzg = 'apteka'; }
    D.otkazlar.push(x); return x;
  }
  /** kirim to'g'ridan-to'g'ri filialga (holat matnidagi «filialga kirim qilingan» partiya); post — 'p1' | 'p3' …; shartnoma postdan */
  function kirimFil(D, H, qatorlar, filial, post, sana, o = {}) {
    const r = H.kirim(qatorlar, { filial, post, sana, izoh: o.izoh || '', faktura: o.faktura || '' });
    const p = D.postavshiklar.find(x => x.id === post); r.kirim.shartnoma = (p.shartnomalar[0] || {}).id || '';
    r.kirim.yaratildi = sana + ' ' + (o.vaqt || '10:30');
    return r;
  }
  /** «Инвентаризация» (eski) hujjati: qatorlar — [[nom, dastur qadoq, fakt (qadoq | [qadoq, dona] | null — sanalmagan)]], hamma: qolgan qoldiqli partiyalar sanalgan (mos) */
  function invent(D, H, filial, holat, qatorlar, o = {}) {
    const M = M3(D), f = H.fid(filial);
    const v = { id: 'inv' + (++M.sanoq.inv) + '_s', raqam: M.sanoq.inv, sana: o.sana || D.bugun, filial: f, rejim: 1, dan: '', gacha: '', izoh: o.izoh || '', holat,
      yuborildi: 0, qatorlar: [], yaratildi: (o.sana || D.bugun) + ' ' + (o.vaqt || '09:10') };
    const ichida = new Set();
    qatorlar.forEach(([nom, dastur, fakt]) => {
      const t = H.qoldiq(nom, filial, dastur); const p = partiya(D, H, nom, filial); ichida.add(p.id);
      const yoz = fakt == null ? [] : (Array.isArray(fakt) ? fakt : [fakt]).map((x, i) => ({ dona: Array.isArray(x) ? x[0] * t.qadoq + x[1] : Math.round(x * t.qadoq), vaqt: v.sana + ' 1' + (4 + i) + ':2' + i + ':00', kim: o.kim || 'farm1' }));
      v.qatorlar.push({ partiya: p.id, dastur: p.dona, yozuvlar: holat === 'В ожидании' ? [] : yoz });
    });
    if (o.hamma) D.partiyalar.filter(p => p.filial === f && p.dona > 0 && !ichida.has(p.id)).forEach((p, i) =>
      v.qatorlar.push({ partiya: p.id, dastur: p.dona, yozuvlar: [{ dona: p.dona, vaqt: v.sana + ' 1' + (3 + i % 4) + ':' + String(10 + i % 50).padStart(2, '0') + ':00', kim: ['farm1', 'farm2', 'kassir'][i % 3] }] }));
    if (holat === 'В ожидании') v.qatorlar.forEach(x => { x.yozuvlar = []; });
    if (holat !== 'В ожидании') v.ozgardi = v.sana + ' ' + (o.ozgardi || '18:40');
    M.inventlar.push(v); return v;
  }
  /** «Дистрибуция» hujjati (admin-distr.js tuzilmasi) */
  function distr(D, H, o) {
    const M = M3(D);
    const x = { id: 'ds' + (++M.sanoq.distr) + '_s', raqam: M.sanoq.distr, sana: o.sana || D.bugun, dan: H.fid(o.dan || 'Склад хранения'), izoh: o.izoh || '', holat: 'Редактируется',
      filiallar: (o.filiallar || ['f2', 'f3', 'f4']).map(H.fid), ichlar: [], brendlar: [], tovarlar: (o.tovarlar || []).map(n => H.tv(n).id), tanlov: {}, qatorlar: [], yaratildi: (o.sana || D.bugun) + ' ' + (o.vaqt || '10:20'),
      avto: Object.assign({ kunlar: 7, sotuvRejim: 'dan', dan: H.kun(-30), minmax: false, usul: 'Распределение по доли', yaxlit: 'Вниз', assort: '', srok: '', otkazKun: 0, porog: 0 }, o.avto || {}) };
    if (o.tanlov) Object.entries(o.tanlov).forEach(([nom, fs]) => { const t = H.tv(nom); x.tanlov[t.id] = {}; Object.entries(fs).forEach(([f, qd]) => { x.tanlov[t.id][H.fid(f)] = Math.round(qd * t.qadoq); }); });
    if (o.tugallanmagan) x.tugallanmagan = true;
    M.distrlar.push(x); return x;
  }
  /** distribusiya uchun: ombordagi qoldiq va filiallar ehtiyoji (7 kunlik reja, 21 kun sotuv, filialda qoldiq 0 → ehtiyoj = sotuv / 3) */
  function distrEhtiyoj(D, H, nom, ombor, ehtiyoj) {
    H.qoldiq(nom, 'Склад хранения', ombor, { faqatAdmin: true });
    Object.entries(ehtiyoj).forEach(([f, e]) => { H.qoldiq(nom, f, 0); sotuv(D, H, nom, f, e * 3, 21); otkazTozala(D, H, f, [nom]); });
  }
  /** «Мин. / Макс. остаток» sozlamasi (admin-dop.js mmSoz) */
  const mmSoz = (D, H, o) => { const M = M3(D); M.mmSoz = Object.assign({ dan: H.kun(-30), gacha: D.bugun, kunlar: 10, avto: '', qolda: '', yaxlit: 'Вверх', shart: 'qiymat', tovar: '', ich: '', fil: '', kat: '' }, o); };
  /** «Потребность» filtri (admin-ehtiyoj.js ehtSoz) */
  const ehtSoz = (D, H, o) => { const M = M3(D); M.ehtSoz = Object.assign({ filial: ['f2'], analiz: [], dan: H.kun(-30), gacha: D.bugun, minmax: false, yaxlit: 'Без округления', kunlar: 10, otkazKun: 10, porog: 0, abc: [80, 95, 99, 99.99999], nolYashir: true, tartib: 'nom' }, o); };
  const minmaxQoy = (D, H, nom, filial, min, max, o = {}) => { const M = M3(D), t = H.tv(nom).id, f = H.fid(filial);
    M.minmax = M.minmax.filter(m => !(m.tovar === t && m.filial === f)); if (min != null) M.minmax.push({ tovar: t, filial: f, min, max, sana: o.sana || H.kun(-14) + ' 16:05', kim: o.kim || 'apteka' }); };
  /** «Инвентаризация (v2)» namunaviy hujjatlari Admin ochilganda yaratiladi — shundan keyin o'zgartirish uchun */
  const inv2 = A => { A.och('invent2'); return A.D.inv2; };

  // ======================= 3.2 Списание =======================
  // mijoz — «Аптека №1»: Ибупрофен va Супрастин javondan olingan, dasturda hali qoldiqda
  q('3.2-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000); M3(D);
    H.qoldiq('Ибупрофен 400мг №20', 'Аптека №1', 6); H.qoldiq('Супрастин 25мг №20', 'Аптека №1', 4);
  }, { oyna: 'admin', adminOyna: 'spisanie' });
  // xodim — «Аптека №2»: Цитрамон 2 qadoq spisaniyesi «В ожидании» (2 soat oldin tasdiqlangan), kassa hali sinxronlamagan
  q('3.2-xodim', (D, H) => {
    kassa(H, 'Аптека №2'); const M = M3(D);
    H.qoldiq('Цитрамон П №10', 'Аптека №2', 10);
    const p = partiya(D, H, 'Цитрамон П №10', 'Аптека №2');
    M.spisaniyalar.push({ id: 'spis' + (++M.sanoq.spis) + '_s', raqam: 400 + M.sanoq.spis, sana: D.bugun, filial: 'f3', post: '', shartnoma: '', izoh: 'Ezilgan qadoqlar', holat: 'В ожидании',
      yuborildi: Date.now() - 2 * 3600e3, qatorlar: [{ partiya: p.id, dona: 20, vaqt: D.bugun + ' 08:31' }], yaratildi: D.bugun + ' 08:30', ozgardi: D.bugun + ' 08:34' });
    D.kassa.oxirgiSinx.f3 = D.bugun + ' 08:00';
  }, { oyna: 'admin', adminOyna: 'spisanie:В ожидании' });

  // ======================= 3.3 Возврат поставщику =======================
  // mijoz — «Аптека №1»: «Фарм Альянс» dan 4 qadoq ortiqcha Лоратадин kirim qilingan (filialga)
  q('3.3-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000); M3(D);
    kirimFil(D, H, [['Лоратадин 10мг №10', 4]], 'Аптека №1', 'p1', H.kun(-1), { faktura: 'FA-0418', izoh: 'Сверх заказа' });
    SIM.snapYangila(D, 'f2', D.bugun + ' 08:00');
  }, { oyna: 'admin', adminOyna: 'vozvrat' });
  // xodim — «Аптека №2»: Цетиризин (3 qadoq) faqat «Шифо Трейд» dan; mijoz «Медлайн» ga vozvrat ochgan — «Подбор» bo'sh
  q('3.3-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №2'); const M = M3(D);
      H.qoldiq('Цетиризин 10мг №10', 'Аптека №2', 0);
      kirimFil(D, H, [['Цетиризин 10мг №10', 3]], 'Аптека №2', 'p3', H.kun(-4), { faktura: 'ST-2231' });
      SIM.snapYangila(D, 'f3', D.bugun + ' 08:00');
      M.vozvratlar.push({ id: 'voz' + (++M.sanoq.voz) + '_s', raqam: 400 + M.sanoq.voz, sana: D.bugun, filial: 'f3', post: 'p2', shartnoma: '', izoh: 'Ортиқча Цетиризин', holat: 'Редактируется', qatorlar: [], yaratildi: D.bugun + ' 09:12' });
    },
    keyin(A, D) { A.och('vozDoc', D.m3.vozvratlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'vozvrat' });

  // ======================= 3.4 Инвентаризация: tayyorgarlik =======================
  // mijoz — «Аптека №3»: ochiq inventarizatsiya yo'q, kassa ishlab turibdi (ochiq chek yo'q)
  q('3.4-mijoz', (D, H) => { kassa(H, 'Аптека №3'); const M = M3(D); M.inventlar = M.inventlar.filter(v => v.filial !== 'f4'); }, { oyna: 'admin', adminOyna: 'invent' });
  // xodim — «Аптека №1»: inventarizatsiya «В ожидании», kassada bitta chek ochiq qoldirilgan
  q('3.4-xodim', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    H.qoldiq('Парацетамол 500мг №10', 'Аптека №1', 12);
    const v = invent(D, H, 'Аптека №1', 'В ожидании', [], { vaqt: '09:05', izoh: 'Плановая' });
    D.partiyalar.filter(p => p.filial === 'f2' && p.dona > 0).forEach(p => v.qatorlar.push({ partiya: p.id, dastur: p.dona, yozuvlar: [] }));
    H.joriy([['Парацетамол 500мг №10', 1]]);
  }, { oyna: 'admin', adminOyna: 'invent' });

  // ======================= 3.5 Инвентаризация o'tkazish =======================
  // mijoz — «Аптека №2», «В процессе»: Но-шпа 5, Смекта 4, Лоперамид 6 qadoq (bittadan partiya), hali sanalmagan
  q('3.5-mijoz', {
    oldin(D, H) {
      kassa(H, 'Аптека №2');
      invent(D, H, 'Аптека №2', 'В процессе', [['Но-шпа 40мг №24', 5, null], ['Смекта пак. №10', 4, null], ['Лоперамид 2мг №10', 6, null]], { vaqt: '08:40', ozgardi: '09:02', izoh: 'Вечерний пересчёт' });
    },
    keyin(A, D) { A.och('invDoc', D.m3.inventlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'invent' });
  // xodim — «Аптека №1», «Завершен»: Глицин (4) va Валидол (7) sanalmagan («Не проверено»), qolganlari sanalgan
  q('3.5-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №1', 150000);
      invent(D, H, 'Аптека №1', 'Завершен', [['Глицин 100мг №50', 4, null], ['Валидол 60мг №10', 7, null]], { hamma: true, sana: H.kun(-1), vaqt: '17:30', ozgardi: '21:15', izoh: 'Плановая инвентаризация' });
    },
    keyin(A, D) { A.och('invDoc', D.m3.inventlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'invent' });

  // ======================= 3.6 Kamomad va ortiqcha =======================
  // mijoz — «Аптека №3», «Завершен»: Аспирин Кардио 6 → 4 (kamomad), Глицин 3 → 5 (ortiqcha), qolganlari mos
  q('3.6-mijoz', {
    oldin(D, H) {
      kassa(H, 'Аптека №3');
      invent(D, H, 'Аптека №3', 'Завершен', [['Аспирин Кардио 100мг №28', 6, 4], ['Глицин 100мг №50', 3, 5]], { hamma: true, vaqt: '08:15', ozgardi: '12:40', izoh: 'Полная инвентаризация' });
    },
    keyin(A, D) { A.och('invDoc', D.m3.inventlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'invent' });
  // xodim — «Аптека №2», «Активированный»: «Оприходование» (Регидрон +1) va «Списание» (Мезим −3) yaratilgan, ikkalasi «Редактируется»
  q('3.6-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №2'); const M = M3(D);
      const v = invent(D, H, 'Аптека №2', 'Активированный', [['Мезим форте №20', 8, 5], ['Регидрон пак. №20', 4, 5]], { hamma: true, sana: H.kun(-1), vaqt: '16:50', ozgardi: '20:30', izoh: 'Плановая инвентаризация' });
      v.qabul = H.kun(-1);
      const pR = partiya(D, H, 'Регидрон пак. №20', 'Аптека №2'), pM = partiya(D, H, 'Мезим форте №20', 'Аптека №2');
      const k = { id: 'k' + (++D.sanoq.kirim) + '_s', raqam: D.sanoq.kirim, tur: 'Оприходование', sana: H.kun(-1), filial: 'f3', ustama: 0, chegirma: 0, post: '', shartnoma: '', fakturaRaqam: '', fakturaSana: '',
        holat: 'Редактируется', izoh: 'Inventory #' + v.raqam + '/1', yaratildi: H.kun(-1) + ' 20:34',
        qatorlar: [{ tovar: pR.tovar, qadoqdagi: pR.qadoqdagi, qadoqSoni: 1, dona: 0, xaridNarx: pR.xarid / 1.12, qqs: 12, xaridQqs: pR.xarid, chegirma: 0, xaridCheg: pR.xarid, chakana: pR.chakana, seriya: pR.seriya, muddat: pR.muddat }] };
      D.kirimlar.push(k); v.opr = k.id;
      const s = { id: 'spis' + (++M.sanoq.spis) + '_s', raqam: 400 + M.sanoq.spis, sana: H.kun(-1), filial: 'f3', post: '', shartnoma: '', izoh: 'Inventory #' + v.raqam + '/1', holat: 'Редактируется',
        qatorlar: [{ partiya: pM.id, dona: 3 * pM.qadoqdagi, vaqt: H.kun(-1) + ' 20:35' }], yaratildi: H.kun(-1) + ' 20:35' };
      M.spisaniyalar.push(s); v.spis = s.id;
    },
    keyin(A, D) { A.och('invDoc', D.m3.inventlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'invent' });

  // ======================= 3.7 Инвентаризация (v2) =======================
  // mijoz — «Аптека №1»: v2 da ochiq hujjat yo'q; Но-шпа 5, Смекта 4, Лоратадин 3; kassa ishlab turibdi
  q('3.7-mijoz', {
    oldin(D, H) {
      kassa(H, 'Аптека №1', 150000);
      H.qoldiq('Но-шпа 40мг №24', 'Аптека №1', 5); H.qoldiq('Смекта пак. №10', 'Аптека №1', 4); H.qoldiq('Лоратадин 10мг №10', 'Аптека №1', 3);
      H.chek({ qatorlar: [['Цитрамон П №10', 1]], vaqt: '10:12' }); H.chek({ qatorlar: [['Парацетамол 500мг №10', 2]], vaqt: '11:47' });
    },
    keyin(A, D) { const X = inv2(A); X.hujjatlar = X.hujjatlar.filter(v => v.filial !== 'f2' || v.holat === 'Активированные'); A.saqla(); A.och('invent2'); },
  }, { oyna: 'admin', adminOyna: 'invent2' });
  // xodim — «Аптека №2»: kecha yaratilgan v2 hujjat «Черновик» da (Амлодипин 8, Бисопролол 5), «Начать» bosilmagan
  q('3.7-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №2');
      H.qoldiq('Амлодипин 5мг №30', 'Аптека №2', 8); H.qoldiq('Бисопролол 5мг №30', 'Аптека №2', 5);
      H.chek({ qatorlar: [['Цитрамон П №10', 1]], vaqt: '09:40' });
    },
    keyin(A, D, H) {
      const X = inv2(A); X.hujjatlar = X.hujjatlar.filter(v => v.filial !== 'f3' || v.holat === 'Активированные');
      const v = { id: 'iv' + (++X.sanoq) + '_s', raqam: 700 + X.sanoq, sana: H.kun(-1), filial: 'f3', izoh: 'Амлодипин, Бисопролол', holat: 'Черновик', yaratildi: H.kun(-1) + ' 18:40',
        qatorlar: ['Амлодипин 5мг №30', 'Бисопролол 5мг №30'].map(n => { const t = H.tv(n); return { tovar: t.id, joy: JOY[parseInt(t.id.slice(1)) % JOY.length], pt: [] }; }) };
      X.hujjatlar.push(v); A.saqla(); A.och('inv2Doc', v.id);
    },
  }, { oyna: 'admin', adminOyna: 'invent2' });

  // ======================= 3.8 Отказ =======================
  // mijoz — «Аптека №1»: 5 ta «В ожидании»; Амоксициллин qoldiqda 12 (xato); bugungi «Фарм Альянс» kirimida Смекта va Регидрон
  q('3.8-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000); otkazTozala(D, H, 'Аптека №1');
    [['Смекта пак. №10', 6, 'kassir'], ['Регидрон пак. №20', 5, 'farm1'], ['Аквадетрим капли 10мл', 4, 'kassir'], ['Магне B6 №50', 3, 'farm2'], ['Амоксициллин 500мг №16', 2, 'farm1']]
      .forEach(([n, k, kim], i) => otkaz(D, H, n, 'Аптека №1', 'В ожидании', k, { kim, vaqt: '1' + (i + 1) + ':0' + i, soni: 1 + i % 2 }));
    H.qoldiq('Амоксициллин 500мг №16', 'Аптека №1', 12);
    ['Аквадетрим капли 10мл', 'Магне B6 №50'].forEach(n => H.qoldiq(n, 'Аптека №1', 0));
    kirimFil(D, H, [['Смекта пак. №10', 6], ['Регидрон пак. №20', 4], ['Но-шпа 40мг №24', 3]], 'Аптека №1', 'p1', D.bugun, { faktura: 'FA-0421', vaqt: '10:05' });
    SIM.snapYangila(D, 'f2', D.bugun + ' 10:10');
  }, { oyna: 'admin', adminOyna: 'otkaz:В ожидании' });
  // xodim — «Аптека №3»: Цефтриаксон va Аторвастатin «Подтверждённые» (5 kun oldin), 3 kun oldin «Шифо Трейд» kirimi bilan kelgan;
  //   «В ожидании» da Компливит, Пантенол, Вольтарен (qoldiqda yo'q)
  q('3.8-xodim', (D, H) => {
    kassa(H, 'Аптека №3'); otkazTozala(D, H, 'Аптека №3');
    otkaz(D, H, 'Цефтриаксон 1г фл. №1', 'Аптека №3', 'Подтверждённые', 5, { soni: 2 }); otkaz(D, H, 'Аторвастатин 20мг №30', 'Аптека №3', 'Подтверждённые', 5, { kim: 'farm3' });
    kirimFil(D, H, [['Цефтриаксон 1г фл. №1', 10], ['Аторвастатин 20мг №30', 4]], 'Аптека №3', 'p3', H.kun(-3), { faktura: 'ST-2219' });
    ['Компливит №60', 'Пантенол спрей 130г', 'Вольтарен эмульгель 50г'].forEach((n, i) => { H.qoldiq(n, 'Аптека №3', 0); otkaz(D, H, n, 'Аптека №3', 'В ожидании', 1 + i * 2, { kim: 'farm3' }); });
    SIM.snapYangila(D, 'f4', D.bugun + ' 08:00');
  }, { oyna: 'admin', adminOyna: 'otkaz' });

  // ======================= 3.9 Min-Maks hisob =======================
  // xodim — «Аптека №2»: «Настройки расчета» da rejalash kunlari 1; Лозартан — 20 qadoq sotuv, 20 kun qoldiqda
  q('3.9-xodim', (D, H) => {
    kassa(H, 'Аптека №2');
    H.qoldiq('Лозартан 50мг №30', 'Аптека №2', 6); sotuv(D, H, 'Лозартан 50мг №30', 'Аптека №2', 20, 20); qKun(D, H, 'Лозартан 50мг №30', 'Аптека №2', 20);
    mmSoz(D, H, { kunlar: 1, fil: 'f3', shart: 'oborot' });
  }, { oyna: 'admin', adminOyna: 'dop-minmax' });

  // ======================= 3.10 Min-Maks qiymatlari =======================
  // mijoz — «Аптека №1»: Спрос — Омепразол 9, Амлодипин 6, Метформин 13; min/maks bo'sh
  q('3.10-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    [['Омепразол 20мг №30', 18, 7], ['Амлодипин 5мг №30', 12, 5], ['Метформин 850мг №60', 26, 9]].forEach(([n, s, qol]) => {
      H.qoldiq(n, 'Аптека №1', qol); sotuv(D, H, n, 'Аптека №1', s, 20); qKun(D, H, n, 'Аптека №1', 20); minmaxQoy(D, H, n, 'Аптека №1', null); });
    mmSoz(D, H, { fil: 'f2', shart: 'oborot' });
  }, { oyna: 'admin', adminOyna: 'dop-minmax' });
  // xodim — «Аптека №3»: Аторвастатин (Спрос 12) va Каптоприл (Спрос 5) — min 1, maks 1
  q('3.10-xodim', (D, H) => {
    kassa(H, 'Аптека №3');
    [['Аторвастатин 20мг №30', 24, 3], ['Каптоприл 25мг №40', 10, 2]].forEach(([n, s, qol]) => {
      H.qoldiq(n, 'Аптека №3', qol); sotuv(D, H, n, 'Аптека №3', s, 20); qKun(D, H, n, 'Аптека №3', 20); minmaxQoy(D, H, n, 'Аптека №3', 1, 1, { kim: 'farm3' }); });
    mmSoz(D, H, { fil: 'f4' });
  }, { oyna: 'admin', adminOyna: 'dop-minmax' });

  // ======================= 3.11 Ehtiyoj formulasi =======================
  // xodim — «Аптека №1»: Амлодипин min 5 / maks 15, qoldiq 3, «В пути» va tasdiqlangan otkaz yo'q; «Потребность» filtrida «Учитывать мин/макс» o'chiq
  q('3.11-xodim', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    H.qoldiq('Амлодипин 5мг №30', 'Аптека №1', 3); minmaxQoy(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 5, 15);
    sotuv(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 9, 18); qKun(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 24);
    otkazTozala(D, H, 'Аптека №1', ['Амлодипин 5мг №30']);
    ehtSoz(D, H, { filial: ['f2'], minmax: false, nolYashir: true });
  }, { oyna: 'admin', adminOyna: 'otchet-ehtiyoj' });

  // ======================= 3.12 Ehtiyoj hisoboti =======================
  // xodim — filtr: «Аптека №1», ombor belgilanmagan, nol ehtiyoj yashirilmagan; «Склад хранения» da Анальгин 20 qadoq; «Аптека №1» da Анальгин ehtiyoji 15
  q('3.12-xodim', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    H.qoldiq('Анальгин 500мг №10', 'Склад хранения', 20, { faqatAdmin: true });
    H.qoldiq('Анальгин 500мг №10', 'Аптека №1', 5); sotuv(D, H, 'Анальгин 500мг №10', 'Аптека №1', 40, 20); qKun(D, H, 'Анальгин 500мг №10', 'Аптека №1', 20);
    otkazTozala(D, H, 'Аптека №1', ['Анальгин 500мг №10']);
    ehtSoz(D, H, { filial: ['f2'], analiz: [], nolYashir: false });
  }, { oyna: 'admin', adminOyna: 'otchet-ehtiyoj' });

  // ======================= 3.13 Distribusiya =======================
  // mijoz — «Склад хранения» da Амоксициллин 60 qadoq; ehtiyoj №1 — 10, №2 — 15, №3 — 20
  q('3.13-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    distrEhtiyoj(D, H, 'Амоксициллин 500мг №16', 60, { 'Аптека №1': 10, 'Аптека №2': 15, 'Аптека №3': 20 });
  }, { oyna: 'admin', adminOyna: 'distr' });
  // xodim — distribusiya «Редактируется»: Лазолван 25 dona, ehtiyoj 8 / 12 / 5; «Автоподбор» qilingan, hujjatga qo'shilmagan
  q('3.13-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №1', 150000);
      distrEhtiyoj(D, H, 'Лазолван сироп 100мл', 25, { 'Аптека №1': 8, 'Аптека №2': 12, 'Аптека №3': 5 });
      distr(D, H, { tovarlar: ['Лазолван сироп 100мл'], tanlov: { 'Лазолван сироп 100мл': { 'Аптека №1': 8, 'Аптека №2': 12, 'Аптека №3': 5 } }, tugallanmagan: true, izoh: 'Лазолван', vaqt: '09:50' });
    },
    keyin(A, D) { A.och('distrDoc', D.m3.distrlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'distr' });

  // ======================= 3.14 Prioritet va koeffitsient =======================
  // mijoz — «Склад хранения» da Аквадетрим 100 dona; ehtiyoj 40 / 25 / 70; prioritetlar bo'sh
  q('3.14-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    distrEhtiyoj(D, H, 'Аквадетрим капли 10мл', 100, { 'Аптека №1': 40, 'Аптека №2': 25, 'Аптека №3': 70 });
    const M = M3(D); ['f2', 'f3', 'f4'].forEach(f => { M.filSozlama[f] = { prioritet: '', koef: '' }; });
  }, { oyna: 'admin', adminOyna: 'distr' });
  // xodim — Супрастин 60 qadoq; ehtiyoj 30 / 20 / 40; «Коэффициент» №1 — 3; «по доли» автоподбор 20 / 13 / 27 (hujjatga qo'shilmagan)
  q('3.14-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №1', 150000);
      distrEhtiyoj(D, H, 'Супрастин 25мг №20', 60, { 'Аптека №1': 30, 'Аптека №2': 20, 'Аптека №3': 40 });
      const M = M3(D); M.filSozlama.f2 = { prioritet: '', koef: 3 }; M.filSozlama.f3 = { prioritet: '', koef: '' }; M.filSozlama.f4 = { prioritet: '', koef: '' };
      distr(D, H, { tovarlar: ['Супрастин 25мг №20'], tanlov: { 'Супрастин 25мг №20': { 'Аптека №1': 20, 'Аптека №2': 13, 'Аптека №3': 27 } }, tugallanmagan: true, izoh: 'Супрастин', vaqt: '11:15',
        avto: { usul: 'Распределение по доли', yaxlit: 'Без округления' } });
    },
    keyin(A, D) { A.och('distrDoc', D.m3.distrlar.slice(-1)[0].id); },
  }, { oyna: 'admin', adminOyna: 'distr' });

  // ======================= 3.15 Ограничения на продажу =======================
  // mijoz — Регидрон uchun cheklov yo'q
  q('3.15-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000); const M = M3(D);
    M.cheklovlar = M.cheklovlar.filter(c => c.tovar !== H.tv('Регидрон пак. №20').id);
    H.qoldiq('Регидрон пак. №20', 'Аптека №1', 20);
  }, { oyna: 'admin', adminOyna: 'dop-cheklov' });
  // xodim — Регидрон: «Макс. кол-во в товарном чеке» 30 (5 o'rniga), «Не участвует в скидках» belgilanmagan
  q('3.15-xodim', (D, H) => {
    kassa(H, 'Аптека №2'); const M = M3(D);
    H.qoldiq('Регидрон пак. №20', 'Аптека №2', 20);
    M.cheklovlar = M.cheklovlar.filter(c => c.tovar !== H.tv('Регидрон пак. №20').id);
    M.cheklovlar.push({ tovar: H.tv('Регидрон пак. №20').id, max: 30, chegirmasiz: false, vaqt: H.kun(-2) + ' 15:42' });
  }, { oyna: 'admin', adminOyna: 'dop-cheklov' });

  // ======================= 3.9 / 3.11 / 3.12 — mijoz (16.12) =======================
  // 3.9 mijoz — «Аптека №1»: Лозартан 20 kunda 32 qadoq sotilgan, qoldiq 5; min/maks bo'sh → Спрос 16, min 8, maks 16, buyurtma 16 − 5 = 11
  q('3.9-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    H.qoldiq('Лозартан 50мг №30', 'Аптека №1', 5); sotuv(D, H, 'Лозартан 50мг №30', 'Аптека №1', 32, 20); qKun(D, H, 'Лозартан 50мг №30', 'Аптека №1', 20);
    minmaxQoy(D, H, 'Лозартан 50мг №30', 'Аптека №1', null);
    mmSoz(D, H, { fil: 'f2', shart: 'oborot' });
  }, { oyna: 'admin', adminOyna: 'glavnaya' });
  // 3.11 mijoz — xodim holati (Амлодипин min 5 / maks 15, qoldiq 3, «Учитывать мин/макс» o'chiq), lekin Admin bosh sahifadan boshlanadi
  q('3.11-mijoz', (D, H) => {
    kassa(H, 'Аптека №1', 150000);
    H.qoldiq('Амлодипин 5мг №30', 'Аптека №1', 3); minmaxQoy(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 5, 15);
    sotuv(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 9, 18); qKun(D, H, 'Амлодипин 5мг №30', 'Аптека №1', 24);
    otkazTozala(D, H, 'Аптека №1', ['Амлодипин 5мг №30']);
    ehtSoz(D, H, { filial: ['f2'], minmax: false, nolYashir: true });
  }, { oyna: 'admin', adminOyna: 'glavnaya' });
  // 3.12 mijoz — xodim holati bilan bir xil (tekshiruv ham bir xil: ombor hisobga olinadi, nol ehtiyoj yashiriladi)
  SIM.HOLATLAR['3.12-mijoz'] = SIM.HOLATLAR['3.12-xodim'];
})();
