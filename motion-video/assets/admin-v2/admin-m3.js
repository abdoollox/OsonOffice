// Admin simulyatsiyasi — 3-modul («Nazorat») uchun umumiy ma'lumot va formulalar:
// rad etishlar holati, qoldiqda bo'lgan kunlar, sotuv, ehtiyoj («Потребность»), talab («Спрос»), min/maks, ABCDE, taqsimlash (ulush/ustuvorlik).
// Manba: oson-kassa-kurs/admin/qismlar/B.md (09, 12.1, 12.2), C.md (18.1, 18.2). Videoda aytilmagan joylar — izohda «taxmin».
(function () {
  const kun = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5) + 1;
  // takrorlanadigan "tasodif" (kalit bo'yicha)
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

  // 3-modul ma'lumotini bir marta tayyorlash (eski saqlangan holatga ham qo'shiladi)
  function tayyorla(D) {
    if (D.m3) return D.m3;
    const M = D.m3 = { sanoq: { spis: 0, voz: 0, inv: 0, distr: 0 }, spisaniyalar: [], vozvratlar: [], inventlar: [], distrlar: [],
      minmax: [], cheklovlar: [], istisnolar: [], vitrina: [], filSozlama: {}, korrektirovka: { norma: 25, A: 2, B: 1, C: 1, D: 0, E: 0 } };
    // rad etishlar: holat va izohlar (09): В ожидании / Подтверждённые / Отменённые / Обработанный; ba'zilari «auto»
    D.otkazlar.forEach((o, i) => {
      if (!o.id) o.id = 'o' + (i + 1);
      if (!o.holat) {
        const r = hash(o.id + o.sana);
        const yaqin = o.sana >= AdminData.kunQosh(D.bugun, -10);
        o.holat = yaqin ? (r < 0.55 ? 'В ожидании' : r < 0.85 ? 'Подтверждённые' : 'Отменённые') : (r < 0.5 ? 'Обработанный' : r < 0.8 ? 'Подтверждённые' : 'Отменённые');
        o.soni = 1 + Math.floor(r * 3); o.avto = r > 0.9; o.izohKassa = o.avto ? 'auto' : ''; o.izohAdmin = '';
        o.kim = o.avto ? 'auto' : ['kassir', 'farm1', 'farm2', 'farm3'][Math.floor(r * 4)]; o.vaqt = o.sana + ' ' + String(9 + Math.floor(r * 10)).padStart(2, '0') + ':' + String(Math.floor(r * 60)).padStart(2, '0');
      }
    });
    // min/maks namunalari (Аптека №1 uchun bir nechta tovar)
    [['t1', 5, 10], ['t2', 3, 6], ['t13', 2, 4], ['t29', 4, 8], ['t38', 1, 2]].forEach(([t, mn, mx]) => M.minmax.push({ tovar: t, filial: 'f2', min: mn, max: mx, sana: AdminData.kunQosh(D.bugun, -5) + ' 11:20', kim: 'apteka' }));
    M.vitrina.push({ tovar: 't38', filial: 'f2', soni: 2 });
    return M;
  }

  // davrdagi sotuv (dona) tovar×filial bo'yicha
  function sotuv(D, filial, dan, gacha) {
    const r = {};
    D.cheklar.forEach(c => { if (c.filial !== filial || c.sana < dan || c.sana > gacha) return; c.qatorlar.forEach(q => { r[q.tovar] = (r[q.tovar] || 0) + q.dona; }); });
    return r;
  }
  // qoldiqda bo'lgan kunlar (taxmin: sotuv bo'lgan kunlar + hozir qoldiq bo'lsa ma'lum ulush; davr kunidan oshmaydi)
  function qoldiqKunlar(D, tovar, filial, dan, gacha) {
    const n = kun(dan, gacha);
    // o'quvchi simulyatsiyasi (window.SIM_TALABA): vazifa holati kunlarni aniq beradi — D.m3.qoldiqKun['t31|f3'] = 20 (holatlar-3.js); videolarda ishlamaydi
    if (window.SIM_TALABA === true && D.m3 && D.m3.qoldiqKun && D.m3.qoldiqKun[tovar + '|' + filial] != null) return Math.min(n, D.m3.qoldiqKun[tovar + '|' + filial]);
    const sotKun = new Set(D.cheklar.filter(c => c.filial === filial && c.sana >= dan && c.sana <= gacha && c.qatorlar.some(q => q.tovar === tovar)).map(c => c.sana)).size;
    const bor = D.partiyalar.some(p => p.tovar === tovar && p.filial === filial && p.dona > 0);
    const h = hash(tovar + filial);
    const taxmin = bor ? Math.round(n * (0.55 + 0.45 * h)) : Math.round(n * 0.15 * h);
    return Math.max(sotKun, Math.min(n, taxmin));
  }
  // ABCDE — sotuv summasi ulushi bo'yicha (chegaralar 80/95/99/99,99 — 12.1 filtridagi misol)
  function abc(D, filial, dan, gacha, chegara = [80, 95, 99, 99.99]) {
    const s = {}; D.cheklar.forEach(c => { if (c.filial !== filial || c.sana < dan || c.sana > gacha) return; c.qatorlar.forEach(q => { s[q.tovar] = (s[q.tovar] || 0) + q.summa; }); });
    const jami = Object.values(s).reduce((a, b) => a + b, 0) || 1;
    const r = {}; let yig = 0;
    Object.entries(s).sort((a, b) => b[1] - a[1]).forEach(([t, v]) => { yig += v; const p = yig / jami * 100; r[t] = p <= chegara[0] ? 'A' : p <= chegara[1] ? 'B' : p <= chegara[2] ? 'C' : p <= chegara[3] ? 'D' : 'E'; });
    D.tovarlar.forEach(t => { if (!r[t.id]) r[t.id] = 'E'; });
    return r;
  }
  const qoldiq = (D, tovar, filial) => D.partiyalar.filter(p => p.tovar === tovar && p.filial === filial).reduce((a, p) => a + p.dona, 0);
  // «В пути»: chiquvchi faollashgan, kiruvchi hali qabul qilinmagan
  function yolda(D, tovar, filial) {
    let s = 0; D.peremesheniyalar.forEach(p => { if (p.ga !== filial || p.holatChiq !== 'Активированный' || p.holatKir === 'Активированный') return;
      p.qatorlar.forEach(q => { const T = (D.tranzit || []).find(x => x.id === q.tPartiya); if (T && T.tovar === tovar) s += T.dona; }); });
    return s;
  }
  // tasdiqlangan rad etishlar (oxirgi N kun, keyin «Склад поступления» ga kirim bo'lmagan)
  function otkazSoni(D, tovar, filial, kunlar) {
    if (!kunlar) return 0; const dan = AdminData.kunQosh(D.bugun, -kunlar);
    return D.otkazlar.filter(o => o.tovar === tovar && o.filial === filial && o.holat === 'Подтверждённые' && o.sana >= dan &&
      !D.kirimlar.some(k => k.holat === 'Активированный' && k.sana > o.sana && k.qatorlar.some(q => q.tovar === tovar))).reduce((a, o) => a + (o.soni || 1) * (D.tovarlar.find(t => t.id === tovar)?.qadoq || 1), 0);
  }
  const yaxla = (x, tur) => tur === 'Вверх' ? Math.ceil(x - 1e-9) : tur === 'Вниз' ? Math.floor(x + 1e-9) : Math.round(x * 100) / 100;

  // «Потребность» (12.1). o: { filial, dan, gacha, kunlar, otkazKun, minmax, yaxlit, abc:[..], nolYashir, analizFil }
  // natija qadoqlarda: [{ tovar, sotuv, qoldiq, yolda, otkaz, kunlar, nalichie, kat, ehtiyoj, formula }]
  function ehtiyoj(D, o) {
    const M = tayyorla(D);
    const sot = sotuv(D, o.filial, o.dan, o.gacha);
    const kat = abc(D, o.filial, o.dan, o.gacha, o.abc);
    const davr = kun(o.dan, o.gacha);
    const ist = new Set(M.istisnolar.filter(x => x.filial === o.filial).map(x => x.tovar));
    const r = [];
    D.tovarlar.forEach(t => {
      if (ist.has(t.id)) return; // «Ассортиментное исключение» — ehtiyojda ko'rinmaydi
      const q = qoldiq(D, t.id, o.filial) + (o.analizFil || []).reduce((a, f) => a + qoldiq(D, t.id, f), 0);
      const s = sot[t.id] || 0, yl = yolda(D, t.id, o.filial), ot = otkazSoni(D, t.id, o.filial, o.otkazKun);
      if (!s && !q && !ot) return;
      const kn = qoldiqKunlar(D, t.id, o.filial, o.dan, o.gacha), nal = davr ? kn / davr * 100 : 0;
      const mm = o.minmax && M.minmax.find(m => m.tovar === t.id && m.filial === o.filial);
      let e, f;
      if (mm) { const qq = (q + yl) / t.qadoq; e = q / t.qadoq <= mm.min ? mm.max - qq : 0; f = 'minmax'; }
      else if (nal < M.korrektirovka.norma) { e = M.korrektirovka[kat[t.id]] || 0; f = 'korrektirovka'; }
      else { e = ((kn ? s / kn : 0) * o.kunlar - q - yl + ot) / t.qadoq; f = 'standart'; }
      e = Math.max(0, yaxla(e, o.yaxlit));
      if (o.nolYashir && !e) return;
      r.push({ tovar: t.id, sotuv: s / t.qadoq, qoldiq: q / t.qadoq, yolda: yl / t.qadoq, otkaz: ot / t.qadoq, kunlar: kn, nalichie: nal, kat: kat[t.id], ehtiyoj: e, formula: f });
    });
    return r;
  }
  // «Спрос» (18.2): ehtiyoj formulasi, lekin qoldiq va «в пути» ayirilmaydi (qadoqlarda)
  function spros(D, tovar, filial, o) {
    const M = tayyorla(D); const t = D.tovarlar.find(x => x.id === tovar);
    const s = (sotuv(D, filial, o.dan, o.gacha)[tovar] || 0), kn = qoldiqKunlar(D, tovar, filial, o.dan, o.gacha), davr = kun(o.dan, o.gacha);
    if (davr && kn / davr * 100 < M.korrektirovka.norma) return M.korrektirovka[abc(D, filial, o.dan, o.gacha)[tovar]] || 0;
    return Math.max(0, yaxla((kn ? s / kn : 0) * o.kunlar / t.qadoq, o.yaxlit));
  }
  // taqsimlash (12.2): ehtiyojlar [{filial, e, prioritet}], ombor qoldig'i — qadoqlarda
  function taqsimla(ehtiyojlar, ombor, usul) {
    const jami = ehtiyojlar.reduce((a, x) => a + x.e, 0);
    if (jami <= ombor) return ehtiyojlar.map(x => ({ ...x, ber: x.e }));
    if (usul === 'Распределение по приоритету') {
      let q = ombor; return ehtiyojlar.slice().sort((a, b) => (a.prioritet || 99) - (b.prioritet || 99)).map(x => { const b = Math.min(x.e, q); q -= b; return { ...x, ber: b }; });
    }
    return ehtiyojlar.map(x => ({ ...x, ber: x.e / jami * ombor }));
  }

  window.AdminM3 = { tayyorla, sotuv, qoldiqKunlar, abc, qoldiq, yolda, otkazSoni, ehtiyoj, spros, taqsimla, yaxla, kun };
})();
