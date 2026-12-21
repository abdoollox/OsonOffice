// Amaliy vazifani tekshirish («Vazifani topshirish») — bitta fayl brauzerda ham (window.SIM_TEKSHIR), Node'da ham (require) ishlaydi.
//   ajrat(D, vazifa)     — simulyatsiya omboridan (SIM.D) ixcham holat: kassa cheklari, ochiq chek, otkazlar (tovar va mijoz — nomi bilan);
//                          vazifaga qo'shimcha ma'lumot kerak bo'lsa (Admin hujjatlari, smena, kassa nusxasi …) — `x` maydoni (SHART[id].ol).
//                          Shu holat serverga yuboriladi, serverda saqlanadi va o'qituvchi sahifasida «ko'rish» da ko'rinadi.
//   tekshir(vazifa, h)   — faqat true/false. Sabab qaytarilmaydi: o'quvchiga xato qayerdaligi aytilmaydi (Humoyun, 14.12).
//   bormi(vazifa)        — vazifa tekshiriladimi (tugma faqat shularda). VAZIFALAR — {id: {dars, rol}}; BOLMAYDI — tekshirib bo'lmaydiganlar va sababi.
// Server (server/server.mjs) holatni o'zi QAYTA tekshiradi — brauzer hukmiga ishonilmaydi. Shartlar test/test.mjs, m2.mjs … m5.mjs dagi Playwright tekshiruvlaridan.
// SHART[id]: (h) => bool — faqat kassa holati (ajrat) bilan; yoki { ol: D => x, ok: (x, h) => bool } — `ol` XOM ma'lumot ajratadi (hukm emas), hukm faqat `ok` da.
(function (root) {
  const PILOT = {
    '1.8-xodim': { dars: '1.8', nom: "To'lov turlari va chekni yopish" },
    '1.10-xodim': { dars: '1.10', nom: 'Mijoz kartochkasi' },
    '1.14-xodim': { dars: '1.14', nom: 'Mahsulotni qaytarish' },
    '1.16-xodim': { dars: '1.16', nom: "Otkaz yozish — mahsulot bo'lmaganda" },
  };

  function ajrat(D, vazifa) {
    const K = D.kassa || {}, f = K.filial;
    const tv = {}; (D.tovarlar || []).forEach(t => { tv[t.id] = t.nom; });
    const kl = id => { const c = (D.klientlar || []).find(x => x.id === id); return c ? c.fio : id; };
    const q = L => (L || []).map(x => ({ t: tv[x.tovar] || x.tovar, dona: x.dona, narx: x.narx, cheg: x.cheg || 0 }));
    const r = {
      v: 1, vazifa, filial: f, user: K.user || null, autoOtkaz: !!K.autoOtkaz,
      cheklar: (K.cheklar || []).filter(c => c.filial === f).slice(-60).map(c => ({
        n: c.n, tip: c.tip, holat: c.holat, sana: c.sana, vaqt: c.vaqt, kassir: c.kassir, jami: c.jami, klientCheg: c.klientCheg || 0,
        klient: c.klient ? kl(c.klient) : null, asos: c.asos == null ? null : c.asos, bezChek: !!c.bezChek, zametka: c.zametka || '',
        tolov: c.tolov ? { nal: c.tolov.nal || 0, karta: c.tolov.karta || 0, kartaTur: c.tolov.kartaTur || '', kredit: c.tolov.kredit || 0 } : null,
        q: q(c.qatorlar),
      })),
      joriy: K.joriy ? { q: q(K.joriy.qatorlar) } : null,
      otkazlar: (K.otkazlar || []).filter(o => o.filial === f).map(o => ({ t: tv[o.tovar] || o.tovar, soni: o.soni, avto: !!o.avto, sinx: !!o.sinx, sana: o.sana, vaqt: o.vaqt })),
    };
    const S = SHART[vazifa];
    // x — faqat JSON ma'lumot (takroriy havola va DOM elementlari tashlanadi), aks holda yuborishda xato bo'lardi
    if (S && typeof S.ol === 'function') { try { const ko = new WeakSet();
      r.x = JSON.parse(JSON.stringify(S.ol(D, Y(D)), (k, v) => { if (v && typeof v === 'object') { if (ko.has(v) || v.nodeType || (typeof Window !== 'undefined' && v instanceof Window)) return undefined; ko.add(v); } return v; }));
    } catch (e) { r.x = null; } }
    return r;
  }

  // ---------- `ol` uchun yordamchilar (brauzerda, SIM.D ustida) ----------
  function Y(D) {
    const K = D.kassa || {}, f = K.filial;
    const tvN = id => { const t = (D.tovarlar || []).find(x => x.id === id); return t ? t.nom : id; };
    const tvId = nom => { const t = (D.tovarlar || []).find(x => x.nom === nom || x.nom.indexOf(nom) === 0); return t ? t.id : null; };
    const J = x => x == null ? null : JSON.parse(JSON.stringify(x));
    const snap = fl => ((K.snap || {})[fl || f]) || {};
    return {
      K, f, tvN, tvId, J, snap,
      smenalar: (fl) => (K.smenalar || []).filter(s => s.filial === (fl || f)).slice(-5).map(s => ({ n: s.n, sana: s.sana, ost: s.ost, ochdi: s.ochdi, yopildi: s.yopildi || null, ostKon: s.ostKon == null ? null : s.ostKon, chop: s.chop || 0 })),
      pul: (fl) => (K.pul || []).filter(p => p.filial === (fl || f)).slice(-30).map(p => ({ tur: p.tur, summa: p.summa, smena: p.smena, vid: p.vid || '', klient: p.klient || null, sinx: !!p.sinx })),
      qator: L => (L || []).map(x => ({ t: tvN(x.tovar), dona: x.dona })),
    };
  }

  const bor = (c, nom) => Array.isArray(c.q) && c.q.some(x => typeof x.t === 'string' && x.t.indexOf(nom) === 0);
  const yopiq = (h, tip) => (Array.isArray(h.cheklar) ? h.cheklar : []).filter(c => c && c.tip === tip && c.holat === 'Закрыто');
  const son = x => typeof x === 'number' && isFinite(x);
  const arr = x => (Array.isArray(x) ? x : []);
  const qq = (c, nom) => arr(c && c.q).find(x => typeof x.t === 'string' && x.t.indexOf(nom) === 0);
  const ochiqSmena = (x, ost) => { const s = arr(x.smenalar).slice(-1)[0]; return !!s && !s.yopildi && (ost == null || s.ost === ost); };
  /** asl sotuv cheki bo'yicha to'liq qaytarilgan (faqat `nom`, butun miqdori) «Возврат» */
  const qaytdi = (h, nom) => yopiq(h, 'Возврат').some(c => {
    if (c.q.length !== 1 || !bor(c, nom)) return false;
    const asl = yopiq(h, 'Продажа').find(s => s.n === c.asos && bor(s, nom));
    const aq = qq(asl, nom);
    return !!aq && c.q[0].dona === aq.dona && !!c.tolov && c.tolov.nal + c.tolov.karta < 0;
  });

  const SHART = {
    // ======================= 1-modul =======================
    // chek bitta to'lovda: 20 000 naqd + qolgani HUMO (aralash to'lov; «Без чека» emas)
    '1.8-xodim': h => {
      const c = yopiq(h, 'Продажа').filter(x => bor(x, 'Аспирин Кардио')).pop();
      if (!c || !c.tolov || c.bezChek) return false;
      const t = c.tolov, kerak = c.jami - (c.klientCheg || 0);
      return t.nal === 20000 && t.kartaTur === 'HUMO' && son(t.karta) && t.karta > 0 && !t.kredit && Math.abs(t.nal + t.karta - kerak) < 1;
    },
    // Каримова — karta raqami bilan topilib, chek uning chegirmasi bilan yopilgan
    '1.10-xodim': h => {
      const c = yopiq(h, 'Продажа').filter(x => bor(x, 'Омепразол')).pop();
      return !!c && typeof c.klient === 'string' && c.klient.indexOf('Каримова') === 0 && son(c.klientCheg) && c.klientCheg > 0;
    },
    // asl chek bo'yicha «Возврат»: faqat Цетиризин (butun miqdori), Ибупрофен qaytarilmagan
    '1.14-xodim': h => {
      const voz = yopiq(h, 'Возврат');
      if (voz.some(c => bor(c, 'Ибупрофен'))) return false;
      return voz.some(c => {
        if (c.q.length !== 1 || !bor(c, 'Цетиризин')) return false;
        const asl = yopiq(h, 'Продажа').find(s => s.n === c.asos && bor(s, 'Цетиризин'));
        const aq = asl && asl.q.find(x => x.t.indexOf('Цетиризин') === 0);
        return !!aq && c.q[0].dona === aq.dona && !!c.tolov && c.tolov.nal + c.tolov.karta < 0;
      });
    },
    // Смектага qo'lda otkaz yozilgan va «Автоотказ» yoqilgan
    '1.16-xodim': h => h.autoOtkaz === true && (Array.isArray(h.otkazlar) ? h.otkazlar : []).some(o => o && !o.avto && typeof o.t === 'string' && o.t.indexOf('Смекта') === 0 && son(o.soni) && o.soni > 0),
    // ----- 1-modul (pilotdan tashqari) -----
    // 1.2 — sinxronizatsiya: kassadagi 3 ta chek Admin'ga o'tgan (Admin'dagi bugungi cheklar)
    '1.2-xodim': { ol: D => ({ admin: (D.cheklar || []).filter(c => c.sana === D.bugun && c.filial === 'f2').map(c => ({ n: c.n, vaqt: c.vaqt || '' })) }),
      ok: x => arr(x.admin).length >= 3 },
    // 1.3 — sinxdan keyin Смекта 2 qadoq (20 dona) sotilgan
    '1.3-mijoz': h => yopiq(h, 'Продажа').some(c => { const r = qq(c, 'Смекта'); return !!r && r.dona === 20; }),
    // 1.3 — kassa nusxasida Но-шпа yangi narxda, pereotsenka kassaga olingan
    '1.3-xodim': { ol: (D, y) => { const t = y.tvId('Но-шпа'), r = (D.pereotsenkalar || []).slice(-1)[0] || {};
        return { narx: ((y.snap().t || {})[t] || {}).narx, pereots: { yangi: arr(r.qatorlar).map(q => q.yangi), olindi: (r.olindi || {})[y.f] || null } }; },
      ok: x => son(x.narx) && !!x.pereots && !!x.pereots.olindi && arr(x.pereots.yangi).length > 0 && arr(x.pereots.yangi).every(v => v === x.narx) },
    // 1.4 — smena 150 000 bilan ochilgan va Парацетамол sotilgan
    '1.4-mijoz': { ol: (D, y) => ({ smenalar: y.smenalar() }), ok: (x, h) => ochiqSmena(x, 150000) && yopiq(h, 'Продажа').some(c => bor(c, 'Парацетамол')) },
    // 1.4 — farm2 smenani 100 000 bilan ochgan, dori chekka tushyapti (yoki sotilgan)
    '1.4-xodim': { ol: (D, y) => ({ smenalar: y.smenalar() }),
      ok: (x, h) => ochiqSmena(x, 100000) && (arr(h.joriy && h.joriy.q).length > 0 || yopiq(h, 'Продажа').some(c => c.sana === '2026-12-12')) },
    // 1.5 — bitta chekda Амброксол 1, Лоратадин 2, Регидрон butun qoldiq (7 qadoq) + Смекта tezkor ro'yxatda
    '1.5-mijoz': { ol: (D, y) => ({ tez: arr((y.K.tez || {})[y.f]).map(y.tvN) }),
      ok: (x, h) => arr(x.tez).some(n => n.indexOf('Смекта') === 0) && [h.joriy].concat(yopiq(h, 'Продажа')).some(c => {
        const a = qq(c, 'Амброксол'), l = qq(c, 'Лоратадин'), r = qq(c, 'Регидрон');
        return !!(a && l && r) && a.dona === 20 && l.dona === 20 && r.dona === 140; }) },
    // 1.5 — chekda Регидрон 1 qadoq (20 dona) + Смекта tezkor ro'yxatda
    '1.5-xodim': { ol: (D, y) => ({ tez: arr((y.K.tez || {})[y.f]).map(y.tvN) }),
      ok: (x, h) => arr(x.tez).some(n => n.indexOf('Смекта') === 0) && [h.joriy].concat(yopiq(h, 'Продажа')).some(c => { const r = qq(c, 'Регидрон'); return !!r && r.dona === 20; })
        && !(h.joriy && arr(h.joriy.q).some(q => q.t.indexOf('Регидрон') === 0 && q.dona !== 20)) },
    // 1.6 — Декстанол o'rniga arzon analog Зумм-25 sotilgan
    '1.6-mijoz': h => yopiq(h, 'Продажа').some(c => bor(c, 'Зумм-25') && !bor(c, 'Декстанол')),
    // 1.6 — analog paneli yoqilgan
    '1.6-xodim': { ol: (D, y) => ({ analogPanel: y.K.analogPanel === undefined ? null : y.K.analogPanel }), ok: x => x.analogPanel === true },
    // 1.7 — kassadan «Аптека №1» ga Аквамарис 2 qadoq ko'chirilgan va sinxronlangan
    '1.7-mijoz': { ol: (D, y) => ({ peremlar: arr(y.K.peremlar).filter(p => p.dan === y.f).map(p => ({ ga: p.ga, sinx: !!p.sinx, q: y.qator(p.qatorlar) })) }),
      ok: x => arr(x.peremlar).some(p => p.ga === 'f2' && p.sinx && arr(p.q).some(r => r.t.indexOf('Аквамарис') === 0 && r.dona === 2)) },
    // 1.7 — «Аптека №3» ga lupa qo'yilgan va kassaga sinxronlangan
    '1.7-xodim': { ol: (D, y) => ({ admin: !!((D.filiallar || []).find(f => f.id === 'f4') || {}).qidiruv,
        kassa: arr(((y.snap().adm) || {}).filiallar).filter(f => f.qidiruv).map(f => f.id) }),
      ok: x => x.admin === true && arr(x.kassa).indexOf('f4') >= 0 },
    // 1.8 — Но-шпа + Омепразол bitta chekda: 20 000 naqd + qolgani UzCard
    '1.8-mijoz': h => yopiq(h, 'Продажа').some(c => {
      if (!bor(c, 'Но-шпа') || !bor(c, 'Омепразол') || !c.tolov || c.bezChek) return false;
      const t = c.tolov; return t.nal === 20000 && t.kartaTur === 'UzCard' && t.karta > 0 && !t.kredit && Math.abs(t.nal + t.karta - (c.jami - (c.klientCheg || 0))) < 1; }),
    // 1.9 — 4 dori, chegirma faqat Вольтаренда (5 000)
    '1.9-mijoz': h => yopiq(h, 'Продажа').some(c => c.q.length === 4 && ['Вольтарен', 'Диклофенак', 'Бинт', 'Шприц'].every(n => bor(c, n))
      && c.q.every(r => (r.t.indexOf('Вольтарен') === 0 ? r.cheg === 5000 : !r.cheg))),
    // 1.9 — chek yopilgan, chegirma faqat Лозартанда (~5 %)
    '1.9-xodim': h => yopiq(h, 'Продажа').some(c => ['Аспирин', 'Лозартан', 'Амлодипин'].every(n => bor(c, n))
      && c.q.every(r => (r.t.indexOf('Лозартан') === 0 ? r.cheg > 0 && Math.abs(r.cheg - r.narx * r.dona / 30 * 0.05) <= 1 : !r.cheg))),
    // 1.10 — Каримова telefon/karta raqami bilan topilib, chek chegirmasi bilan yopilgan
    '1.10-mijoz': h => yopiq(h, 'Продажа').some(c => bor(c, 'Лоратадин') && bor(c, 'Цетиризин') && typeof c.klient === 'string' && c.klient.indexOf('Каримова') === 0 && c.klientCheg > 0),
    // 1.11 — Каримова nomiga 5 kunlik qarz (17.12), keyin to'lov qabul qilingan va sinxronlangan (Admin'da qarz 0)
    '1.11-mijoz': { ol: (D, y) => ({ kredit: arr(y.K.cheklar).filter(c => c.filial === y.f && c.tolov && c.tolov.kredit).map(c => ({ n: c.n, summa: c.tolov.kredit, muddat: c.tolov.muddat || '' })),
        qarz: ((D.klientlar || []).find(c => c.fio.indexOf('Каримова') === 0) || {}).qarz, pul: y.pul() }),
      ok: (x, h) => arr(x.kredit).some(k => k.muddat === '2026-12-17' && k.summa > 0 && yopiq(h, 'Продажа').some(c => c.n === k.n && bor(c, 'Аторвастатин') && bor(c, 'Бисопролол') && String(c.klient).indexOf('Каримова') === 0))
        && x.qarz === 0 && arr(x.pul).some(p => p.tur === 'kredit' && p.sinx && p.summa > 0) },
    // 1.11 — 40 000 qarz to'lovi kassada qabul qilingan va sinxronlangan: Admin'da qarz 0
    '1.11-xodim': { ol: (D, y) => ({ qarz: ((D.klientlar || []).find(c => c.fio.indexOf('Каримова') === 0) || {}).qarz, pul: y.pul() }),
      ok: x => x.qarz === 0 && arr(x.pul).some(p => p.tur === 'kredit' && p.sinx && p.summa === 40000) },
    // 1.12 — birinchi chek kechiktirilgan (Отложить), Валидол alohida sotilgan, keyin birinchi chek o'sha chek sifatida yopilgan
    '1.12-mijoz': h => {
      const m = yopiq(h, 'Продажа').find(c => bor(c, 'Магне B6') && bor(c, 'Аскорутин')), v = yopiq(h, 'Продажа').find(c => bor(c, 'Валидол') && !bor(c, 'Магне B6'));
      return !!(m && v) && m.n < v.n && !arr(h.cheklar).some(c => c.holat === 'Отложено');
    },
    // 1.12 — «Азиз aka» cheki naqd yopilgan, «Ko'k kurtka» kechiktirilganicha qolgan
    '1.12-xodim': h => arr(h.cheklar).some(c => c.zametka === 'Азиз aka' && c.holat === 'Закрыто' && c.tolov && c.tolov.nal > 0)
      && arr(h.cheklar).some(c => c.zametka === "Ko'k kurtka" && c.holat === 'Отложено'),
    // 1.13 — Магне B6 2 qadoq, ikkala qadoq kodi bilan sotilgan
    '1.13-mijoz': { ol: (D, y) => ({ kodli: arr(y.K.cheklar).filter(c => c.filial === y.f && c.holat === 'Закрыто' && c.tip === 'Продажа').map(c => ({ n: c.n, q: arr(c.qatorlar).map(q => ({ t: y.tvN(q.tovar), dona: q.dona, kod: arr(q.kodlar).length })) })) }),
      ok: x => arr(x.kodli).some(c => arr(c.q).some(r => r.t.indexOf('Магне B6 №50') === 0 && r.dona === 100 && r.kod === 2)) },
    // 1.13 — «Аптека №2» da majburiy markirovka yoqilgan va kassaga sinxronlangan
    '1.13-xodim': { ol: (D, y) => ({ admin: !!((D.filiallar || []).find(f => f.id === 'f3') || {}).majMark, kassa: !!y.snap('f3').majMark }), ok: x => x.admin === true && x.kassa === true },
    // 1.14 — kechagi chek bo'yicha faqat Магне B6 forte qaytarilgan (Биодент emas), pul va qoldiq
    '1.14-mijoz': h => !yopiq(h, 'Возврат').some(c => bor(c, 'Биодент')) && qaytdi(h, 'Магне B6 форте'),
    // 1.15 — kechagi Вольтарен cheki (farm2) topilib nusxasi chop etilgan
    '1.15-xodim': { ol: (D, y) => ({ nusxa: arr(y.K.cheklar).filter(c => c.filial === y.f && c.nusxa).map(c => ({ n: c.n, nusxa: c.nusxa })) }),
      ok: (x, h) => arr(x.nusxa).some(r => r.nusxa > 0 && yopiq(h, 'Продажа').some(c => c.n === r.n && c.kassir === 'farm2' && bor(c, 'Вольтарен'))) },
    // 1.16 — Гексорал 2 va Регидрон 1 otkaz yozilgan va Admin'ga sinxronlangan
    '1.16-mijoz': h => [['Гексорал', 2], ['Регидрон', 1]].every(([n, s]) => arr(h.otkazlar).some(o => typeof o.t === 'string' && o.t.indexOf(n) === 0 && o.soni === s && o.sinx)),
    // 1.17 — smenada postavshikka 300 000 (Оплата поставщикам) va 50 000 rasxod yozilgan
    '1.17-mijoz': { ol: (D, y) => ({ smenalar: y.smenalar(), pul: y.pul() }),
      ok: x => { const s = arr(x.smenalar).slice(-1)[0]; return !!s && [['post', 300000], ['rasxod', 50000]].every(([t, m]) => arr(x.pul).some(p => p.smena === s.n && p.tur === t && p.summa === m)); } },
    '1.17-xodim': { ol: (D, y) => ({ smenalar: y.smenalar(), pul: y.pul() }),
      ok: x => { const s = arr(x.smenalar).slice(-1)[0]; return !!s && [['post', 300000], ['rasxod', 50000]].every(([t, m]) => arr(x.pul).some(p => p.smena === s.n && p.tur === t && p.summa === m)); } },
    // 1.19 — 100 000 rasxod yozilgan, smena 1 250 000 bilan yopilgan, hisobot chop etilgan
    '1.19-mijoz': { ol: (D, y) => ({ smenalar: y.smenalar(), pul: y.pul() }),
      ok: x => { const s = arr(x.smenalar).slice(-1)[0]; return !!s && !!s.yopildi && s.chop > 0 && s.ostKon === 1250000 && arr(x.pul).some(p => p.smena === s.n && p.tur === 'rasxod' && p.summa === 100000); } },
    // 1.19 — Аквадетрим qaytarilishi dasturda yozilgan (asl chek bo'yicha), keyin smena yopilgan
    '1.19-xodim': { ol: (D, y) => ({ smenalar: y.smenalar() }), ok: (x, h) => { const s = arr(x.smenalar).slice(-1)[0]; return !!s && !!s.yopildi && qaytdi(h, 'Аквадетрим'); } },
    // ----- 1-modul oxiri -----

    // ======================= 2-modul =======================
    // Hammasi Admin hujjatlari ustida (D.kirimlar, D.peremesheniyalar, D.pereotsenkalar, D.partiyalar, D.postavshiklar …) — `x` da.
    ...(() => {
      const kir = (D, y) => (D.kirimlar || []).map(k => ({ id: k.id, raqam: k.raqam, tur: k.tur, sana: k.sana, post: k.post || '', shartnoma: k.shartnoma || '', holat: k.holat,
        ustama: k.ustama, chegirma: k.chegirma, fr: k.fakturaRaqam || '', fs: k.fakturaSana || '', edo: k.edo || null, izoh: k.izoh || '',
        tanilmagan: arr(k.tanilmagan).map(q => ({ nom: q.nom, soni: q.soni })),
        q: arr(k.qatorlar).map(q => ({ t: y.tvN(q.tovar), qadoqSoni: q.qadoqSoni, dona: q.dona, xq: q.xaridQqs, xc: q.xaridCheg, qqs: q.qqs, chakana: q.chakana,
          seriya: q.seriya || '', muddat: q.muddat || '', ikpuEdo: q.ikpuEdo || '', kodlar: arr(q.kodlar).map(c => !!(c && c.ok)) })) }));
      const per = (D, y) => (D.peremesheniyalar || []).slice(-8).map(p => ({ id: p.id, dan: p.dan, ga: p.ga, izoh: p.izoh || '', holatChiq: p.holatChiq, holatKir: p.holatKir,
        tekChiq: !!p.tekChiq, tekKir: !!p.tekKir, q: arr(p.qatorlar).map(r => {
          const P = (D.partiyalar || []).find(x => x.id === r.partiya) || arr(D.tranzit).find(x => x.id === r.tPartiya) || {};
          return { t: y.tvN(P.tovar), dona: r.dona, donaKir: r.donaKir == null ? null : r.donaKir };
        }) }));
      const part = (D, y, nomlar) => (D.partiyalar || []).concat(arr(D.tranzit).map(p => Object.assign({}, p, { filial: 'tranzit' })))
        .filter(p => nomlar.some(n => y.tvN(p.tovar).indexOf(n) === 0)).map(p => ({ t: y.tvN(p.tovar), f: p.filial, dona: p.dona, chakana: p.chakana, kirim: p.kirim || null }));
      const pere = (D, y) => (D.pereotsenkalar || []).slice(-4).map(r => ({ id: r.id, holat: r.holat, q: arr(r.qatorlar).map(q => {
        const P = (D.partiyalar || []).find(x => x.id === q.partiya) || {}; return { t: y.tvN(P.tovar), f: P.filial, eski: q.eski, yangi: q.yangi };
      }) }));
      const ref = (D, nomlar) => { const r = {}; (D.tovarlar || []).forEach(t => { if (nomlar.some(n => t.nom.indexOf(n) === 0)) r[t.nom] = t.referent || 0; }); return r; };
      const tq = (k, nom) => arr(k && k.q).find(q => typeof q.t === 'string' && q.t.indexOf(nom) === 0);
      const kq = (x, f) => arr(x.kir).filter(f);
      const p2 = s => String(s || '').trim().toUpperCase();
      const FA = { 'Но-шпа': 28900, 'Ибупрофен': 9900, 'Супрастин': 22100, 'Омепразол': 11300, 'Аскорутин': 5400 };
      const faNarx = k => arr(k.q).length === 5 && Object.keys(FA).every(n => { const q = tq(k, n); return !!q && Math.round(q.xq) === FA[n]; });
      const edoTola = k => k.edo === 'e1' && p2(k.fr) === 'FA-0412' && arr(k.q).length === 5 && k.q.every(q => q.seriya && q.muddat && q.ikpuEdo);
      const kodOk = k => !!k && k.holat === 'Активированный' && arr(k.q).length > 0 && k.q.every(q => q.kodlar.length > 0 && q.kodlar.every(Boolean));
      const pq = (p, nom) => arr(p && p.q).filter(q => typeof q.t === 'string' && q.t.indexOf(nom) === 0).reduce((s, q) => s + (q.dona || 0), 0);
      const TT = ['f2', 'f3', 'f4'];
      return {
        // «Главная» filtri: hamma filial, hamma foydalanuvchi, bugun
        '2.2-xodim': { ol: D => ({ g: D.sim && D.sim.glFiltr ? { fil: D.sim.glFiltr.fil || null, xodim: D.sim.glFiltr.xodim || '', tur: D.sim.glFiltr.tur || '' } : null, tt: (D.filiallar || []).filter(f => f.tur === 'ТТ').map(f => f.id) }),
          ok: x => !!x.g && !x.g.xodim && x.g.tur === 'День' && (!x.g.fil || arr(x.tt).every(f => arr(x.g.fil).includes(f))) },
        // farm1 GPP — 28.12.2026
        '2.3-mijoz': { ol: D => ({ u: arr(D.foydalanuvchilar).map(u => ({ login: u.login, gpp: u.gpp || '' })) }), ok: x => arr(x.u).some(u => u.login === 'farm1' && u.gpp === '2026-12-28') },
        '2.3-xodim': { ol: D => ({ u: arr(D.foydalanuvchilar).map(u => ({ login: u.login, gpp: u.gpp || '' })) }), ok: x => arr(x.u).some(u => u.login === 'farm3' && u.gpp === '2026-12-20') },
        // Гранд Фарм Сервис: INN, 30 kunlik GF-07/26 shartnoma, «Обязательный»
        '2.4-mijoz': { ol: D => ({ p: arr(D.postavshiklar).filter(p => p.id === 'p4').map(p => ({ inn: p.inn || '', majburiy: !!p.majburiy, sh: arr(p.shartnomalar).map(s => ({ nom: s.nom, raqam: s.raqam, sana: s.sana, tugash: s.tugash, rassrochka: s.rassrochka })) }))[0] || null }),
          ok: x => !!x.p && String(x.p.inn).trim() === '301000104' && x.p.majburiy === true && x.p.sh.some(s => (p2(s.raqam) === 'GF-07/26' || p2(s.nom) === 'GF-07/26') && +s.rassrochka === 30) },
        // Медлайн «Обязательный» o'chirilgan va shartnomasiz kirim saqlangan
        '2.4-xodim': { ol: (D, y) => ({ maj: !!(arr(D.postavshiklar).find(p => p.id === 'p2') || {}).majburiy, kir: kir(D, y) }),
          ok: x => x.maj === false && kq(x, k => k.post === 'p2' && !k.shartnoma && k.holat !== 'Активированный').length > 0 },
        '2.5-mijoz': { ol: (D, y) => ({ kir: kir(D, y) }),
          ok: x => kq(x, k => k.tur === 'Приход' && k.post === 'p3' && k.shartnoma === 'd3' && +k.ustama === 18 && +k.chegirma === 250000 && k.sana === '2026-12-09' && p2(k.fr) === 'ST-2310' && k.fs === '2026-12-09').length > 0 },
        '2.5-xodim': { ol: (D, y) => ({ kir: kir(D, y) }), ok: x => kq(x, k => k.tur === 'Приход' && k.post === 'p4' && p2(k.fr) === 'GF-118').length > 0 },
        // QQS li narx dastur hisoblagan, chakana — 20 % ustama, yaxlit
        '2.6-mijoz': { ol: (D, y) => ({ kir: kir(D, y) }),
          ok: x => kq(x, k => k.post === 'p2').some(k => {
            const lz = tq(k, 'Лозартан'), am = tq(k, 'Амлодипин');
            return !!lz && !!am && lz.qadoqSoni === 4 && Math.round(lz.xq) === 19600 && lz.qqs === 12 && lz.chakana >= 23520 && lz.chakana <= 23600 && lz.muddat === '2028-09-01'
              && am.qadoqSoni === 2 && am.dona === 15 && Math.round(am.xq) === 12432 && am.qqs === 12 && am.chakana >= 14918 && am.chakana <= 15000 && am.muddat === '2028-04-01';
          }) },
        '2.6-xodim': { ol: (D, y) => ({ kir: kir(D, y) }),
          ok: x => kq(x, k => p2(k.fr) === 'ML-129').some(k => { const q = tq(k, 'Ибупрофен'); return !!q && q.qqs === 12 && Math.round(q.xq) === 9800 && q.chakana >= 11760 && q.chakana <= 11800; }) },
        // kirim faollashtirilib «Аптека №3» ga jo'natilgan, Лозартан narxi kirimdan past emas
        '2.7-mijoz': { ol: (D, y) => ({ kir: kir(D, y), per: per(D, y) }),
          ok: x => kq(x, k => p2(k.fr) === 'ST-2207' && k.post === 'p3').some(k => {
            const lz = tq(k, 'Лозартан');
            return k.holat === 'Активированный' && !!lz && lz.chakana >= lz.xc && k.q.every(q => q.chakana >= q.xc)
              && arr(x.per).some(p => p.dan === 'f0' && p.ga === 'f4' && p.holatChiq === 'Активированный' && ['Амлодипин', 'Бисопролол', 'Лозартан'].every(n => pq(p, n) > 0));
          }) },
        // Цетиризин qayta baholangan (kirimdan past emas) va «Аптека №1» ga jo'natilgan
        '2.7-xodim': { ol: (D, y) => ({ kir: kir(D, y), per: per(D, y), part: part(D, y, ['Цетиризин']) }),
          ok: x => { const k = kq(x, k => p2(k.fr) === 'ML-130')[0]; if (!k) return false;
            const P = arr(x.part).filter(p => p.kirim === k.id && p.dona > 0);
            return P.length > 0 && P.every(p => p.chakana >= 7300) && arr(x.per).some(p => p.dan === 'f0' && p.ga === 'f2' && p.holatChiq === 'Активированный' && pq(p, 'Цетиризин') > 0); } },
        // muddatlar to'ldirilgan, hujjat sanasi — kecha
        '2.8-mijoz': { ol: (D, y) => ({ kir: kir(D, y) }),
          ok: x => kq(x, k => p2(k.fr) === 'FA-0409').some(k => k.sana === '2026-12-11' && k.q.every(q => q.muddat)
            && (tq(k, 'Азитромицин') || {}).muddat === '2028-03-01' && (tq(k, 'Омепразол') || {}).muddat === '2027-11-01' && (tq(k, 'Смекта') || {}).muddat === '2028-07-01') },
        // kartochka va jadval sozlamalari: yashirin maydonlar qaytgan
        '2.8-xodim': { ol: D => ({ karta: D.kartaSoz ? arr(D.kartaSoz.yashirin) : [], jad: D.jadSoz ? arr(D.jadSoz.yashirin) : [] }),
          ok: x => Array.isArray(x.karta) && Array.isArray(x.jad) && !['Тип поступления', 'Наценка', 'Дата / Док. номер'].some(s => arr(x.karta).includes(s)) && !arr(x.jad).some(s => String(s).indexOf('Срок годн') === 0) },
        // Excel: 5 dori to'g'ri bir qadoq narxi bilan, Энтерожель boshqa hujjatda (tanilmagan) saqlangan
        '2.9-mijoz': { ol: (D, y) => ({ kir: kir(D, y) }),
          ok: x => kq(x, k => k.post === 'p1' && k.shartnoma === 'd1' && faNarx(k)).length > 0 && !kq(x, k => k.q.some(q => /ЭНТЕРОЖЕЛЬ/i.test(q.t))).length
            && kq(x, k => k.tanilmagan.some(q => /ЭНТЕРОЖЕЛЬ/i.test(q.nom))).length > 0 },
        '2.9-xodim': { ol: (D, y) => ({ kir: kir(D, y) }), ok: x => kq(x, k => k.post === 'p1' && faNarx(k)).length > 0 },
        // EDO: faktura raqami/sanasi, seriya, muddat, EDO IKPU
        '2.10-mijoz': { ol: (D, y) => ({ kir: kir(D, y), es: (arr(D.edo).find(e => e.id === 'e1') || {}).sana || '' }), ok: x => kq(x, k => edoTola(k) && k.fs === x.es && !!x.es).length > 0 },
        '2.10-xodim': { ol: (D, y) => ({ kir: kir(D, y), es: (arr(D.edo).find(e => e.id === 'e1') || {}).sana || '' }), ok: x => kq(x, k => edoTola(k) && k.fs === x.es && !!x.es).length > 0 },
        // Asl belgisi ulangan (avtoyangilanish) va Супрастин kirimi hamma kodi tekshirilib faollashtirilgan
        '2.11-mijoz': { ol: (D, y) => ({ asl: D.asl ? { inn: D.asl.inn || '', avto: !!D.asl.avto, tugash: D.asl.tugash || '' } : null, kir: kir(D, y) }),
          ok: x => !!x.asl && String(x.asl.inn).trim() === '301000999' && x.asl.avto === true && kodOk(kq(x, k => p2(k.fr) === 'FA-0416')[0]) },
        '2.11-xodim': { ol: (D, y) => ({ kir: kir(D, y) }), ok: x => kodOk(kq(x, k => p2(k.fr) === 'FA-0417')[0]) },
        // kirimga to'g'ri (rassrochkali) shartnoma
        '2.12-mijoz': { ol: (D, y) => ({ kir: kir(D, y) }), ok: x => kq(x, k => p2(k.fr) === 'ST-2207' && k.post === 'p3').some(k => k.shartnoma === 'd3') },
        '2.12-xodim': { ol: (D, y) => ({ kir: kir(D, y) }), ok: x => kq(x, k => p2(k.fr) === 'FA-0418' && k.post === 'p1').some(k => k.shartnoma === 'd1') },
        // ombordan «Аптека №1» ga: Смекта 3 qadoq, Амлодипин 15 dona, Но-шпа 2 qadoq; kiruvchini filial o'zi qabul qiladi («Отправленный»)
        '2.13-mijoz': { ol: (D, y) => ({ per: per(D, y) }),
          ok: x => arr(x.per).some(p => p.dan === 'f0' && p.ga === 'f2' && p.holatChiq === 'Активированный' && p.holatKir === 'Отправленный'
            && pq(p, 'Смекта') === 30 && pq(p, 'Амлодипин') === 15 && pq(p, 'Но-шпа') === 48 && p.q.every(q => /^(Смекта|Амлодипин|Но-шпа)/.test(q.t))) },
        '2.13-xodim': { ol: (D, y) => ({ per: per(D, y) }), ok: x => arr(x.per).some(p => p.dan === 'f0' && p.ga === 'f3' && p.holatChiq === 'Активированный' && pq(p, 'Смекта') === 50) },
        // kiruvchi qabul qilingan + Лоратадин 2 qadoq «Аптека №3» ga
        '2.14-mijoz': { ol: (D, y) => ({ per: per(D, y) }),
          ok: x => arr(x.per).some(p => p.ga === 'f2' && p.holatKir === 'Активированный' && pq(p, 'Ибупрофен') > 0 && pq(p, 'Лоратадин') > 0 && pq(p, 'Цетиризин') > 0)
            && arr(x.per).some(p => p.dan === 'f2' && p.ga === 'f4' && p.holatChiq === 'Активированный' && pq(p, 'Лоратадин') === 20 && p.q.length === 1) },
        // Смекта qabul qilingan va «Аптека №1» da avto-faollashtirish yoqilgan
        '2.14-xodim': { ol: (D, y) => ({ per: per(D, y), avto: !!(arr(D.filiallar).find(f => f.id === 'f2') || {}).avtoAkt }),
          ok: x => x.avto === true && arr(x.per).some(p => p.ga === 'f2' && p.holatKir === 'Активированный' && pq(p, 'Смекта') === 50) },
        // jo'natish va qabulda tekshiruv, hujjatda haqiqiy miqdor (Ибупрофен 10, Аскорутин 5 qadoq)
        '2.15-mijoz': { ol: (D, y) => ({ per: per(D, y) }),
          ok: x => arr(x.per).some(p => p.dan === 'f0' && p.ga === 'f3' && p.tekChiq && p.tekKir && p.holatChiq === 'Активированный' && pq(p, 'Ибупрофен') === 200 && pq(p, 'Аскорутин') === 250) },
        '2.15-xodim': { ol: (D, y) => ({ per: per(D, y) }),
          ok: x => arr(x.per).some(p => p.ga === 'f3' && p.holatKir === 'Активированный' && arr(p.q).some(q => /^Смекта/.test(q.t) && q.donaKir === 50)) },
        // bitta faollashtirilgan pereotsenka: 3 dori × «Аптека №1/№2», referentdan qimmat emas, boshqa filial yo'q
        '2.16-mijoz': { ol: (D, y) => ({ pere: pere(D, y), ref: ref(D, ['Амлодипин', 'Лозартан', 'Аторвастатин']), part: part(D, y, ['Амлодипин', 'Лозартан', 'Аторвастатин']).filter(p => (p.f === 'f2' || p.f === 'f3') && p.dona > 0) }),
          ok: x => { const R = x.ref || {}; const rf = n => { const k = Object.keys(R).find(z => z.indexOf(n) === 0); return k ? R[k] : 0; };
            const kerak = { 'Амлодипин': 15500, 'Лозартан': 24500, 'Аторвастатин': 36000 };
            Object.keys(kerak).forEach(n => { if (rf(n) && kerak[n] > rf(n)) kerak[n] = rf(n); });
            return arr(x.pere).some(r => r.holat === 'Активированный' && r.q.length > 0 && r.q.every(q => (q.f === 'f2' || q.f === 'f3') && Object.keys(kerak).some(n => q.t.indexOf(n) === 0 && q.yangi === kerak[n]))
              && arr(x.part).every(p => r.q.some(q => q.t === p.t && q.f === p.f))); } },
        // «Аптека №1» da Смекта faqat 48 000
        '2.16-xodim': { ol: (D, y) => ({ part: part(D, y, ['Смекта']).filter(p => p.f === 'f2' && p.dona > 0) }), ok: x => arr(x.part).length > 0 && x.part.every(p => p.chakana === 48000) },
        // Лоратадин 8 000 va Цетиризин 9 200 hamma filialda; hujjatda o'zgarmaydigan qator yo'q
        '2.17-mijoz': { ol: (D, y) => ({ pere: pere(D, y), part: part(D, y, ['Лоратадин', 'Цетиризин']).filter(p => TT.includes(p.f) && p.dona > 0) }),
          ok: x => arr(x.part).length > 0 && x.part.every(p => p.chakana === (p.t.indexOf('Лоратадин') === 0 ? 8000 : 9200))
            && arr(x.pere).some(r => r.holat === 'Активированный' && r.q.length > 0 && r.q.every(q => q.yangi !== q.eski && /^(Лоратадин|Цетиризин)/.test(q.t))) },
        // hujjat: o'zgarmagan qatorlar olib tashlangan, referentdan qimmat narx yo'q, faollashtirilgan
        '2.17-xodim': { ol: (D, y) => ({ pere: pere(D, y), ref: ref(D, ['Но-шпа', 'Лоратадин', 'Цетиризин', 'Омепразол']) }),
          ok: x => arr(x.pere).some(r => r.holat === 'Активированный' && r.q.length > 0 && r.q.some(q => /^Но-шпа/.test(q.t)) && r.q.every(q => q.yangi !== q.eski && (!(x.ref || {})[q.t] || q.yangi <= x.ref[q.t]))) },
      };
    })(),
    // ----- 2-modul oxiri -----

    // ======================= 3-modul =======================
    ...(() => {
      // --- `ol` yordamchilari (faqat 3-modul): Admin qoldig'i, kassa nusxasi, hujjat qatorlari — tovar nomi bilan
      const M3 = D => D.m3 || {};
      const tovar = (D, id) => (D.tovarlar || []).find(t => t.id === id) || {};
      const pTovar = (D, pid) => { const p = (D.partiyalar || []).find(z => z.id === pid); return p ? p.tovar : null; };
      const nomlar = (D, L) => L.map(n => (D.tovarlar || []).find(t => t.nom.indexOf(n) === 0)).filter(Boolean);
      /** Admin qoldig'i (dona) va kassa nusxasi (dona): { nom: { a, k } } */
      const qol = (D, f, L) => { const r = {}; nomlar(D, L).forEach(t => {
        r[t.nom] = { a: (D.partiyalar || []).filter(p => p.filial === f && p.tovar === t.id).reduce((s, p) => s + (p.dona || 0), 0),
          k: (((D.kassa || {}).snap || {})[f] || { t: {} }).t[t.id] ? D.kassa.snap[f].t[t.id].dona : null, qadoq: t.qadoq }; }); return r; };
      /** hujjat qatorlari {partiya, dona} → [{ t, dona }] */
      const pq = (D, L) => arr(L).map(z => ({ t: tovar(D, pTovar(D, z.partiya)).nom || z.partiya, dona: z.dona }));
      /** eski inventarizatsiya: shu tovarlar qatorlari (dastur / sanalgan) + sanalmagan qatorlar soni */
      const inv = (D, v, L) => v && { id: v.id, filial: v.filial, holat: v.holat, opr: v.opr || null, spis: v.spis || null,
        sanalmagan: arr(v.qatorlar).filter(q => !arr(q.yozuvlar).length).length,
        q: arr(v.qatorlar).map(q => ({ t: tovar(D, pTovar(D, q.partiya)).nom || '', dastur: q.dastur, fakt: arr(q.yozuvlar).reduce((s, y) => s + (y.dona || 0), 0), n: arr(q.yozuvlar).length }))
          .filter(q => L.some(n => q.t.indexOf(n) === 0)) };
      // vazifa holatidagi otkazlar (id «o3_…», holatlar-3.js); bazadagi eski yopilgan otkazlar hisobga olinmaydi
      const otk = (D, f, L) => (D.otkazlar || []).filter(o => o.filial === f && String(o.id).indexOf('o3_') === 0).map(o => ({ t: tovar(D, o.tovar).nom || '', holat: o.holat })).filter(o => L.some(n => o.t.indexOf(n) === 0));
      /** distribusiyalar: holati va ko'chirishlari (filial, holat, tovar, qadoq) */
      const distr = D => arr(M3(D).distrlar).slice(-6).map(x => ({ holat: x.holat, per: arr(x.peremlar).map(pid => (D.peremesheniyalar || []).find(z => z.id === pid)).filter(Boolean)
        .flatMap(pr => arr(pr.qatorlar).map(q => { const t = tovar(D, pTovar(D, q.partiya)); return { ga: pr.ga, holat: pr.holatChiq, t: t.nom || '', qadoq: q.dona / (t.qadoq || 1) }; })) }));
      const mm = (D, f, L) => nomlar(D, L).map(t => { const m = arr(M3(D).minmax).find(z => z.tovar === t.id && z.filial === f); return { t: t.nom, min: m ? m.min : null, max: m ? m.max : null, sana: m ? m.sana : '' }; });
      const chk = (D, n) => { const t = nomlar(D, [n])[0]; return arr(M3(D).cheklovlar).filter(c => t && c.tovar === t.id).map(c => ({ max: c.max, chegirmasiz: !!c.chegirmasiz })); };
      // --- `ok` yordamchilari
      const Q = (x, n) => { const k = Object.keys((x && x.q) || {}).find(z => z.indexOf(n) === 0); return k ? x.q[k] : null; };
      const teng = (x, n, d, kassa) => { const r = Q(x, n); return !!r && r.a === d && (!kassa || r.k === d); };
      const ichida = (L, n) => arr(L).filter(z => z && typeof z.t === 'string' && z.t.indexOf(n) === 0);
      const otH = (x, n) => ichida(x.otk, n).map(o => o.holat);
      const hammasi = (x, n, h) => { const L = otH(x, n); return L.length > 0 && L.every(z => z === h); };
      const taqsim = (x, n, kerak) => arr(x.distr).some(d => {
        if (d.holat !== 'Активированный') return false;
        const L = ichida(d.per, n); if (!L.length || !L.every(z => z.holat === 'Активированный')) return false;
        const by = {}; L.forEach(z => { by[z.ga] = (by[z.ga] || 0) + z.qadoq; });
        return Object.keys(kerak).every(f => by[f] === kerak[f]) && Object.keys(by).every(f => f in kerak);
      });
      const vozOk = (x, f, post, n, dona) => arr(x.voz).some(v => v.filial === f && v.post === post && v.holat === 'Активированный' && ichida(v.q, n).reduce((s, z) => s + z.dona, 0) === dona);
      const mmOk = (x, kerak) => Object.entries(kerak).every(([n, s]) => { const m = ichida(x.mm, n)[0];
        return !!m && m.max === s && (m.min === Math.ceil(s / 2) || m.min === Math.floor(s / 2)) && typeof m.sana === 'string' && m.sana.indexOf('2026-12-12') === 0; });
      const yaxshiInv = ['В процессе', 'Завершен', 'Отправленные', 'Активированный'];
      return {
        // 3.2 — Ибупрофен 2 qadoq, Супрастин 1 qadoq + 5 dona spisaniye qilingan, sinxdan keyin qoldiq (Admin va kassa) kamaygan
        '3.2-mijoz': { ol: D => ({ q: qol(D, 'f2', ['Ибупрофен 400', 'Супрастин']), spis: arr(M3(D).spisaniyalar).filter(s => s.filial === 'f2').slice(-5).map(s => ({ holat: s.holat, q: pq(D, s.qatorlar) })) }),
          ok: x => teng(x, 'Ибупрофен', 80, true) && teng(x, 'Супрастин', 55, true) && arr(x.spis).some(s => s.holat === 'Активированный') },
        // 3.2 — «В ожидании» spisaniye kassa sinxronizatsiyasi bilan aktivlangan, Цитрамон 2 qadoq kamaygan
        '3.2-xodim': { ol: D => ({ q: qol(D, 'f3', ['Цитрамон']), spis: arr(M3(D).spisaniyalar).filter(s => s.filial === 'f3').slice(-5).map(s => ({ holat: s.holat, q: pq(D, s.qatorlar) })) }),
          ok: x => teng(x, 'Цитрамон', 80, true) && arr(x.spis).some(s => s.holat === 'Активированный' && ichida(s.q, 'Цитрамон').length) },
        // 3.3 — «Фарм Альянс» ga Лоратадин 4 qadoq qaytarilgan (vozvrat aktivlangan)
        '3.3-mijoz': { ol: D => ({ voz: arr(M3(D).vozvratlar).slice(-8).map(v => ({ filial: v.filial, post: v.post, holat: v.holat, q: pq(D, v.qatorlar) })) }),
          ok: x => vozOk(x, 'f2', 'p1', 'Лоратадин', 40) },
        // 3.3 — Цетиризин u kelgan firmaga («Шифо Трейд») qaytarilgan, qoldiqda qolmagan
        '3.3-xodim': { ol: D => ({ q: qol(D, 'f3', ['Цетиризин']), voz: arr(M3(D).vozvratlar).slice(-8).map(v => ({ filial: v.filial, post: v.post, holat: v.holat, q: pq(D, v.qatorlar) })) }),
          ok: x => vozOk(x, 'f3', 'p3', 'Цетиризин', 30) && teng(x, 'Цетиризин', 0) },
        // 3.4 — «Аптека №3» inventarizatsiyasi sanashga tayyor («В процессе» yoki undan keyingi)
        '3.4-mijoz': { ol: D => ({ inv: arr(M3(D).inventlar).filter(v => v.filial === 'f4').map(v => ({ holat: v.holat })) }),
          ok: x => arr(x.inv).some(v => yaxshiInv.includes(v.holat)) },
        // 3.4 — «В ожидании» hujjat (ochiq chek yopilib, sinxdan keyin) «В процессе» ga o'tgan
        '3.4-xodim': { ol: D => { const v = arr(M3(D).inventlar).filter(z => z.filial === 'f2').slice(-1)[0]; return { inv: v ? { holat: v.holat } : null }; },
          ok: x => !!x.inv && yaxshiInv.includes(x.inv.holat) },
        // 3.5 — sanalgan: Но-шпа 4 уп 12 шт (kamomad), Смекта 3+2 (ortiqcha), Лоперамид 6; hujjat yakunlangan
        '3.5-mijoz': { ol: D => ({ inv: inv(D, arr(M3(D).inventlar).filter(v => v.filial === 'f3').slice(-1)[0], ['Но-шпа', 'Смекта', 'Лоперамид']) }),
          ok: x => { const v = x.inv; if (!v || v.holat !== 'Завершен') return false;
            const f = n => ichida(v.q, n).reduce((s, q) => s + q.fakt, 0);
            return f('Но-шпа') === 108 && f('Смекта') === 50 && f('Лоперамид') === 60 && v.sanalmagan === 0; } },
        // 3.5 — Глицин 4, Валидол 7 qadoq kiritilib hujjat qayta yakunlangan
        '3.5-xodim': { ol: D => ({ inv: inv(D, arr(M3(D).inventlar).filter(v => v.filial === 'f2').slice(-1)[0], ['Глицин', 'Валидол']) }),
          ok: x => { const v = x.inv; if (!v || v.holat !== 'Завершен' || v.sanalmagan !== 0) return false;
            const f = n => ichida(v.q, n).reduce((s, q) => s + q.fakt, 0);
            return f('Глицин') === 200 && f('Валидол') === 70; } },
        // 3.6 — inventarizatsiya aktivlangan, оприходование va списание aktivlangan; qoldiq javon bilan teng
        '3.6-mijoz': { ol: D => { const v = arr(M3(D).inventlar).filter(z => z.filial === 'f4').slice(-1)[0] || {};
            return { holat: v.holat || '', opr: ((D.kirimlar || []).find(k => k.id === v.opr) || {}).holat || null, spis: (arr(M3(D).spisaniyalar).find(k => k.id === v.spis) || {}).holat || null, q: qol(D, 'f4', ['Аспирин Кардио', 'Глицин']) }; },
          ok: x => x.holat === 'Активированный' && x.opr === 'Активированный' && x.spis === 'Активированный' && teng(x, 'Аспирин Кардио', 112) && teng(x, 'Глицин', 250) },
        // 3.6 — «Редактируется» dagi оприходование va списание aktivlangan: Мезим 5, Регидрон 5 qadoq (kassada ham)
        '3.6-xodim': { ol: D => ({ q: qol(D, 'f3', ['Мезим', 'Регидрон']) }),
          ok: x => teng(x, 'Мезим', 100, true) && teng(x, 'Регидрон', 100) },
        // 3.7 — v2: faqat 3 dori sanalib aktivlangan, farq qoldiqqa tushgan (Но-шпа 4, Смекта 6, Лоратадин 3)
        '3.7-mijoz': { ol: D => ({ q: qol(D, 'f2', ['Но-шпа', 'Смекта', 'Лоратадин']), inv2: arr((D.inv2 || {}).hujjatlar).filter(v => v.filial === 'f2').slice(-3).map(v => ({ holat: v.holat, t: arr(v.qatorlar).map(q => tovar(D, q.tovar).nom || '') })) }),
          ok: x => teng(x, 'Но-шпа', 96) && teng(x, 'Смекта', 60) && teng(x, 'Лоратадин', 30) && arr(x.inv2).some(v => v.holat === 'Активированные' && v.t.length === 3) },
        // 3.7 — «Черновик» boshlangan, Амлодипин 7, Бисопролол 5 kiritilib yakunlangan
        '3.7-xodim': { ol: D => { const v = arr((D.inv2 || {}).hujjatlar).filter(z => z.filial === 'f3').slice(-1)[0];
            return { inv2: v ? { holat: v.holat, q: arr(v.qatorlar).map(q => ({ t: tovar(D, q.tovar).nom || '', fakt: arr(q.pt).reduce((a, z) => a + arr(z.yozuvlar).reduce((b, y) => b + (y.dona || 0), 0), 0) })) } : null }; },
          ok: x => { const v = x.inv2; if (!v || !['Завершен', 'Активированные'].includes(v.holat)) return false;
            const f = n => ichida(v.q, n).reduce((s, q) => s + q.fakt, 0); return f('Амлодипин') === 210 && f('Бисопролол') === 150; } },
        // 3.8 — Аквадетрим, Магне tasdiqlangan; Амоксициллин bekor; Смекта, Регидрон kirim bo'yicha yopilgan
        '3.8-mijoz': { ol: D => ({ otk: otk(D, 'f2', ['Аквадетрим', 'Магне B6 №50', 'Амоксициллин', 'Смекта', 'Регидрон']) }),
          ok: x => hammasi(x, 'Аквадетрим', 'Подтверждённые') && hammasi(x, 'Магне B6 №50', 'Подтверждённые') && hammasi(x, 'Амоксициллин', 'Отменённые')
            && hammasi(x, 'Смекта', 'Обработанный') && hammasi(x, 'Регидрон', 'Обработанный') },
        // 3.8 — Компливит, Пантенол, Вольтарен tasdiqlangan; Цефтриаксон, Аторвастатин kirim bo'yicha yopilgan
        '3.8-xodim': { ol: D => ({ otk: otk(D, 'f4', ['Компливит', 'Пантенол', 'Вольтарен', 'Цефтриаксон', 'Аторвастатин']) }),
          ok: x => ['Компливит', 'Пантенол', 'Вольтарен'].every(n => hammasi(x, n, 'Подтверждённые')) && ['Цефтриаксон', 'Аторвастатин'].every(n => hammasi(x, n, 'Обработанный')) },
        // 3.9 — «Настройки расчета»: rejalash kunlari 1 emas (Спрос kunlik emas)
        '3.9-xodim': { ol: D => ({ mmSoz: M3(D).mmSoz ? { kunlar: M3(D).mmSoz.kunlar } : null }),
          ok: x => { if (!('mmSoz' in x)) return false; const k = x.mmSoz ? +x.mmSoz.kunlar : 10; return isFinite(k) && k > 1; } },
        // 3.10 — Спрос bo'yicha: maks = Спрос, min = yarmi (bugun saqlangan)
        '3.10-mijoz': { ol: D => ({ mm: mm(D, 'f2', ['Омепразол', 'Амлодипин', 'Метформин']) }),
          ok: x => mmOk(x, { 'Омепразол': 9, 'Амлодипин': 6, 'Метформин': 13 }) },
        '3.10-xodim': { ol: D => ({ mm: mm(D, 'f4', ['Аторвастатин', 'Каптоприл']) }),
          ok: x => mmOk(x, { 'Аторвастатин': 12, 'Каптоприл': 5 }) },
        // 3.11 — «Потребность» filtrida «Учитывать мин/макс» yoqilgan
        '3.11-xodim': { ol: D => ({ minmax: (M3(D).ehtSoz || {}).minmax }), ok: x => x.minmax === true },
        // 3.12 — ombor («Склад хранения») hisobga olinadi va nol ehtiyoj yashirilgan
        '3.12-xodim': { ol: D => { const S = M3(D).ehtSoz || {}; return { analiz: arr(S.analiz).slice(0, 20), nolYashir: S.nolYashir }; },
          ok: x => arr(x.analiz).includes('f1') && x.nolYashir === true },
        // 3.13 — Амоксициллин ehtiyoj bo'yicha 10 / 15 / 20 qadoq, uchta ko'chirish aktivlangan
        '3.13-mijoz': { ol: D => ({ distr: distr(D) }), ok: x => taqsim(x, 'Амоксициллин', { f2: 10, f3: 15, f4: 20 }) },
        // 3.13 — Лазолван 8 / 12 / 5 hujjatga qo'shilib filiallarga jo'natilgan
        '3.13-xodim': { ol: D => ({ distr: distr(D) }), ok: x => taqsim(x, 'Лазолван', { f2: 8, f3: 12, f4: 5 }) },
        // 3.14 — prioritet bo'yicha: №1 — 40, №2 — 25, qolgani №3 — 35
        '3.14-mijoz': { ol: D => ({ distr: distr(D) }), ok: x => taqsim(x, 'Аквадетрим', { f2: 40, f3: 25, f4: 35 }) },
        // 3.14 — prioritet bo'yicha: №1 — 30, №2 — 20, №3 — 10
        '3.14-xodim': { ol: D => ({ distr: distr(D) }), ok: x => taqsim(x, 'Супрастин', { f2: 30, f3: 20, f4: 10 }) },
        // 3.15 — Регидрон: bitta chekda ko'pi bilan 3, chegirmasiz (bitta cheklov)
        '3.15-mijoz': { ol: D => ({ ch: chk(D, 'Регидрон') }), ok: x => arr(x.ch).length === 1 && x.ch[0].max === 3 && x.ch[0].chegirmasiz === true },
        // 3.15 — Регидрон: ko'pi bilan 5, chegirmasiz (bitta cheklov)
        '3.15-xodim': { ol: D => ({ ch: chk(D, 'Регидрон') }), ok: x => arr(x.ch).length === 1 && x.ch[0].max === 5 && x.ch[0].chegirmasiz === true },
      };
    })(),
    // ----- 3-modul oxiri -----

    // ======================= 4-modul =======================
    // Hisobot filtrlari o'quvchi rejimida D.sim.hb[kalit] da (holatdagi «noto'g'ri» filtr hali ochilmagan bo'lsa — D.sim.hb._qoy[kalit]); x.f — amaldagi filtr
    // «Текущие остатки»: faqat «Аптека №1» (omborlarsiz), MXIK manbasi filtri yo'q
    '4.2-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.ost, (h._qoy || {}).ost))(((D.sim || {}).hb) || {}) }),
      ok: x => arr(x.f.fil).length === 1 && x.f.fil[0] === 'f2' && !x.f.mxik && !x.f.mx0,
    },
    // «Текущие остатки»: «Аптека №1» + umumiy MXIK (…000000), manba — hammasi (ЭДО filtri olib tashlangan)
    '4.3-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.ost, (h._qoy || {}).ost))(((D.sim || {}).hb) || {}) }),
      ok: x => arr(x.f.fil).length === 1 && x.f.fil[0] === 'f2' && x.f.mx0 === true && !x.f.mxik,
    },
    // ABCDE-XYZ: X / Y chegaralari standart (10 / 25), «Аптека №1»
    '4.6-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.abc, (h._qoy || {}).abc))(((D.sim || {}).hb) || {}) }),
      ok: x => +x.f.x === 10 && +x.f.y === 25 && (!arr(x.f.fil).length || x.f.fil.indexOf('f2') >= 0),
    },
    // «Денежный поток»: bugun «Аптека №1» — kassadagi (POS) 50 000 qoldi, admin paneldan (Web) qo'shilgan takror o'chirilgan → jami chiqim 50 000
    '4.7-xodim': {
      ol: D => ({
        web: (D.pulOqim || []).filter(z => z.f === 'f2' && z.sana === D.bugun).map(z => ({ m: z.m, tur: z.tur, chq: z.chq || 0 })),
        pos: (D.kassaPul || []).filter(z => z.filial === 'f2' && z.sana === D.bugun).map(z => ({ tur: z.tur, summa: z.summa })),
      }),
      ok: x => {
        const pos = arr(x.pos).filter(z => z.tur === 'rasxod'), web = arr(x.web);
        return pos.some(z => z.summa === 50000) && web.reduce((a, z) => a + (+z.chq || 0), 0) + pos.reduce((a, z) => a + (+z.summa || 0), 0) === 50000;
      },
    },
    // «Продажа с маркировкой»: «Проблемные маркировки» va davr 10 kun oldingi sotuvni qamraydi
    '4.9-xodim': {
      ol: D => ({ bugun: D.bugun, f: (h => Object.assign({}, h.mk, (h._qoy || {}).mk))(((D.sim || {}).hb) || {}) }),
      ok: x => {
        const d = new Date(x.bugun + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - 10); const k10 = d.toISOString().slice(0, 10);
        return x.f.muam === true && typeof x.f.dan === 'string' && x.f.dan !== '' && x.f.dan <= k10 && (!x.f.po || x.f.po >= k10) && (!arr(x.f.fil).length || x.f.fil.indexOf('f2') >= 0) && !arr(x.f.sot).length;
      },
    },
    // «Оборачиваемость»: «Дни без продаж, больше» = 90 («Оборачиваемость, больше» emas), «Аптека №1»
    '4.11-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.ob, (h._qoy || {}).ob))(((D.sim || {}).hb) || {}) }),
      ok: x => +x.f.dbB === 90 && (x.f.obB === '' || x.f.obB == null) && (!arr(x.f.fil).length || x.f.fil.indexOf('f2') >= 0) && !arr(x.f.tov).length,
    },
    // «Ключевые показатели аптек»: «Кем создан» (farm1) filtri olib tashlangan — butun dorixona
    '4.12-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.kp, (h._qoy || {}).kp))(((D.sim || {}).hb) || {}) }),
      ok: x => Array.isArray(x.f.kas) && !x.f.kas.length && (!arr(x.f.fil).length || x.f.fil.indexOf('f2') >= 0),
    },
    // «Сравнение аптек»: «Показать динамику» yoqilgan, hamma filiallar
    '4.13-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h.km, (h._qoy || {}).km))(((D.sim || {}).hb) || {}) }),
      ok: x => x.f.din === true && (x.f.fil == null || arr(x.f.fil).length === 0 || arr(x.f.fil).length >= 3),
    },
    // «Потери продаж»: «Товар» filtri (bitta Но-шпа) olib tashlangan, «Аптека №1»
    '4.14-xodim': {
      ol: D => ({ f: (h => Object.assign({}, h['dp:Потери продаж'], (h._qoy || {})['dp:Потери продаж']))(((D.sim || {}).hb) || {}) }),
      ok: x => Array.isArray(x.f['Товар']) && !x.f['Товар'].length && (!arr(x.f['Филиалы']).length || x.f['Филиалы'].indexOf('f2') >= 0),
    },
    // ----- 4-modul oxiri -----

    // ======================= 5-modul =======================
    // (5-modul: `rq` — faqat raqamlar: telefon/INN yozilish shaklidan qat'i nazar solishtiriladi)
    // Амоксициллин ko'chirilib, «Аптека №3» kassasiga sinxronizatsiyada yetgan (kassa nusxasida qoldiq bor)
    '5.2-xodim': {
      ol: (D, y) => { const id = y.tvId('Амоксициллин'); const s = (y.snap('f4').t || {})[id]; return { kassaF4: s ? s.dona : 0 }; },
      ok: x => son(x.kassaF4) && x.kassaF4 > 0,
    },
    // yangi ombor (tur «С»): rekvizitlar to'liq, chiquvchi ko'chirma tekshiruvi, lupa
    '5.3-mijoz': {
      ol: D => ({ fil: (D.filiallar || []).filter(f => f.tur === 'С').map(f => ({ nom: f.nom, tur: f.tur, faol: f.faol !== false, tekChiq: !!f.tekChiq, qidiruv: !!f.qidiruv,
        rek: { rasmiy: (f.rek || {}).rasmiy || '', manzil: (f.rek || {}).manzil || '', tel: (f.rek || {}).tel || '', inn: (f.rek || {}).inn || '' } })) }),
      ok: x => { const rq = s => String(s || '').replace(/\D/g, '');
        return arr(x.fil).some(f => f && /muzlatgich/i.test(f.nom || '') && f.tur === 'С' && f.faol && f.tekChiq === true && f.qidiruv === true && f.rek
          && /Shifo Farm/i.test(f.rek.rasmiy) && /Chilonzor/i.test(f.rek.manzil) && /12-uy/.test(f.rek.manzil) && rq(f.rek.tel).slice(-9) === '712001212' && rq(f.rek.inn) === '305123456'); },
    },
    // «Склад Юнусабад»: manzil va telefon to'ldirilgan, lupa yoqilgan
    '5.3-xodim': {
      ol: D => { const f = (D.filiallar || []).find(z => z.nom === 'Склад Юнусабад') || {}; const r = f.rek || {}; return { qidiruv: !!f.qidiruv, manzil: r.manzil || '', tel: r.tel || '', inn: r.inn || '' }; },
      ok: x => { const rq = s => String(s || '').replace(/\D/g, ''); return x.qidiruv === true && /Yunusobod/i.test(x.manzil) && /4-mavze/.test(x.manzil) && rq(x.tel).slice(-9) === '712345678' && rq(x.inn) === '305123456'; },
    },
    // «Аптека №3»: manzil va telefon, kiruvchi ko'chirma tekshiruvi
    '5.4-mijoz': {
      ol: D => { const f = (D.filiallar || []).find(z => z.id === 'f4') || {}; const r = f.rek || {}; return { tekKir: !!f.tekKir, qidiruv: !!f.qidiruv, manzil: r.manzil || '', tel: r.tel || '' }; },
      ok: x => { const rq = s => String(s || '').replace(/\D/g, ''); return x.tekKir === true && x.qidiruv === true && /Buyuk Ipak/i.test(x.manzil) && /25-uy/.test(x.manzil) && rq(x.tel).slice(-9) === '712680003'; },
    },
    // «Аптека №2»: lupa yoqilgan, telefon; kassaga (Аптека №1) sinxronizatsiyada yetgan
    '5.4-xodim': {
      ol: (D, y) => { const f = (D.filiallar || []).find(z => z.id === 'f3') || {}; const r = f.rek || {};
        const k = (((y.snap('f2').adm || {}).filiallar) || []).find(z => z.id === 'f3') || {};
        return { qidiruv: !!f.qidiruv, manzil: r.manzil || '', tel: r.tel || '', kassa: { qidiruv: !!k.qidiruv, tel: (k.rek || {}).tel || '' } }; },
      ok: x => { const rq = s => String(s || '').replace(/\D/g, '');
        return x.qidiruv === true && !!x.manzil && rq(x.tel).slice(-9) === '712680002' && !!x.kassa && x.kassa.qidiruv === true && rq(x.kassa.tel).slice(-9) === '712680002'; },
    },
    // Sevara — o'z logini (faol, GPP 20.11.2027); Bekzod (farm2) — o'chirilmagan, nofaol
    '5.5-mijoz': {
      ol: D => ({ users: (((D.m5b || {}).users) || []).map(u => ({ login: u.login, fio: u.fio || '', faol: u.faol !== false, gpp: u.gpp || '' })) }),
      ok: x => { const U = arr(x.users), b = U.find(u => u && u.login === 'farm2');
        return !!b && b.faol === false && U.some(u => u && /Sevara/i.test(u.fio) && /Qodirova/i.test(u.fio) && u.faol && u.gpp === '2027-11-20' && u.login && u.login !== 'kassir' && u.login !== 'farm2'); },
    },
    // Bekzod eski logini (farm2) bilan faol, GPP 01.12.2027; yangi login ochilmagan
    '5.5-xodim': {
      ol: D => ({ users: (((D.m5b || {}).users) || []).map(u => ({ login: u.login, fio: u.fio || '', faol: u.faol !== false, gpp: u.gpp || '' })) }),
      ok: x => { const U = arr(x.users), b = U.find(u => u && u.login === 'farm2');
        return !!b && b.faol === true && b.gpp === '2027-12-01' && U.filter(u => u && /Bekzod/i.test(u.fio)).length === 1; },
    },
    // farm3: faqat «Аптека №2»; kirim yaratadi, o'chira/deaktivatsiya qila olmaydi
    '5.6-mijoz': {
      ol: D => { const M = D.m5b || {}; const P = (M.perm || {}).farm3 || {}; const p = {};
        Object.keys(P).filter(k => k.indexOf('ADMIN/Поступление') === 0).forEach(k => { p[k] = !!P[k]; });
        return { fil: ((M.fil || {}).farm3 || []).slice(), perm: p }; },
      ok: x => { const P = x.perm || {}, y = 'ADMIN/Поступление/Действие/';
        return JSON.stringify(arr(x.fil)) === '["f3"]' && P[y + 'Создать'] === true && P[y + 'Удалить'] === false && P[y + 'Деактивировать'] === false; },
    },
    // kassir: «Открыть и закрыть смену» ruxsati bor va kassada smenani o'zi ochgan
    '5.6-xodim': {
      ol: (D, y) => ({ ruxsat: !!((((D.m5b || {}).perm || {}).kassir || {})['KASSA/Касса/Смена/Открыть и закрыть смену']), bugun: D.bugun, smenalar: y.smenalar('f2') }),
      ok: x => x.ruxsat === true && arr(x.smenalar).some(s => s && s.ochdi === 'kassir' && s.sana === x.bugun),
    },
    // Ибупрофен — «Мин. кол-во» 10 (kassaga ham yetgan); «Азитромицин 250мг №6» bazada (6 dona, faol)
    '5.7-mijoz': {
      ol: (D, y) => { const ib = y.tvId('Ибупрофен 400'); const t = (D.tovarlar || []).find(z => z.id === ib) || {};
        const az = (D.tovarlar || []).filter(z => /Азитромицин 250/.test(z.nom)).map(z => ({ nom: z.nom, qadoq: z.qadoq, faol: z.faol !== false }));
        return { ibMin: t.minSotuv || null, kassaMin: ((y.snap('f2').min) || {})[ib] || null, az }; },
      ok: x => x.ibMin === 10 && x.kassaMin === 10 && arr(x.az).some(a => a && a.qadoq === 6 && a.faol && /№\s*6/.test(a.nom)),
    },
    // Смекта yana faol (Admin «Товары»), kirimda chiqadi
    '5.7-xodim': {
      ol: (D, y) => { const t = (D.tovarlar || []).find(z => z.id === y.tvId('Смекта')) || {}; return { faol: t.faol !== false }; },
      ok: x => x.faol === true,
    },
    // Лоратадин → «Замена» Цетиризин; Но-шпа — «Мои варианты наименований»; ikkalasi kassaga sinxronizatsiyada yetgan
    '5.8-mijoz': {
      ol: (D, y) => { const sp = D.sprav || {}, tv = sp.tv || [], nom = id => (tv.find(t => t.id === id) || {}).nom || id;
        const lor = tv.find(t => /^Лоратадин/.test(t.nom)) || {};
        const s = y.snap('f2'), bog = (((s.adm || {}).bog || {}).zamena) || [];
        return { zamena: ((sp.zamena || {})[lor.id] || []).map(b => nom(b.id)), mv: (sp.mv || []).map(m => ({ t: nom(m.id), nom: m.nom })),
          kassaMv: ((s.mv || {})[y.tvId('Но-шпа')]) || '', kassaZamena: bog.filter(b => b[0] === y.tvId('Лоратадин')).map(b => arr(b[1]).map(y.tvN)) }; },
      ok: x => arr(x.zamena).some(n => /^Цетиризин/.test(n)) && String(x.kassaMv).trim() === 'Дротаверин 40мг (Но-шпа)'
        && arr(x.mv).some(m => m && /^Но-шпа/.test(m.t) && String(m.nom).trim() === 'Дротаверин 40мг (Но-шпа)')
        && arr(x.kassaZamena).some(L => arr(L).some(n => /^Цетиризин/.test(n))),
    },
    // «Мои товары, привязанные…»: Ибупрофен 400 ga faqat to'g'ri variant qolgan (200 mg li bog'lanish o'chirilgan)
    '5.8-xodim': {
      ol: D => { const sp = D.sprav || {}, t = (sp.tv || []).find(z => /^Ибупрофен/.test(z.nom)) || {}; return { variant: ((sp.bog || {})[t.id] || []).map(v => v[0]) }; },
      ok: x => { const V = arr(x.variant); return !V.some(v => /200\s*мг/.test(v)) && V.some(v => /400\s*мг/.test(v)); },
    },
    // taqsimlash ustuvorligi 1-2-3 (Аптека №1, №2, №3); referent narxdan qimmat sotish taqiqi — kassaga ham yetgan
    '5.9-mijoz': {
      ol: (D, y) => { const m = D.m5 || {}, r = m.raspr || {}; return { raspr: { f2: (r.f2 || {}).pr || '', f3: (r.f3 || {}).pr || '', f4: (r.f4 || {}).pr || '' },
        zapret: (m.sozlama || {}).zapret || '', kassaZapret: (((y.snap('f2').adm || {}).m5) || {}).zapret || '' }; },
      ok: x => String(x.raspr.f2) === '1' && String(x.raspr.f3) === '2' && String(x.raspr.f4) === '3' && x.zapret === 'Макс цена' && x.kassaZapret === 'Макс цена',
    },
    // «Окно аналогов»: doim ochiq + tanlangach yopilmaydi (ikkala belgi)
    '5.9-xodim': {
      ol: D => { const a = (D.m5 || {}).analog || {}; return { ochiq: !!a.ochiq, neZak: arr(a.neZak).map(Boolean) }; },
      ok: x => x.ochiq === true && x.neZak.length >= 2 && x.neZak[0] === true && x.neZak[1] === true,
    },
    // «Выкладка»: Смекта «Аптека №1» 5; ball: Аквадетрим «Аптека №1» 5 % 01.12–31.12.2026; ikkalasi kassada (sinxronizatsiya)
    '5.10-mijoz': {
      ol: (D, y) => { const b = L => (L || []).map(z => ({ t: y.tvN(z.tovar), filial: z.filial || '', tur: z.tur, qiymat: z.qiymat, dan: z.dan, gacha: z.gacha }));
        return { vitrina: ((D.m3 && D.m3.vitrina) || []).map(v => ({ t: y.tvN(v.tovar), filial: v.filial, soni: v.soni })), ball: b((D.m5 || {}).ball),
          kassaVykl: ((y.snap('f2').vykl) || {})[y.tvId('Смекта')] || 0, kassaBall: b(y.K.ball) }; },
      ok: x => { const B = z => z && /^Аквадетрим/.test(z.t) && z.filial === 'f2' && z.tur === 'Процент' && z.qiymat === 5 && z.dan === '2026-12-01' && z.gacha === '2026-12-31';
        return arr(x.vitrina).some(v => v && /^Смекта/.test(v.t) && v.filial === 'f2' && v.soni === 5) && x.kassaVykl === 5 && arr(x.ball).some(B) && arr(x.kassaBall).some(B); },
    },
    // Магне B6 ball: «Аптека №1», 3 %, 01.12–31.12.2026; kassaga sinxronizatsiyada yetgan
    '5.10-xodim': {
      ol: (D, y) => { const b = L => (L || []).map(z => ({ t: y.tvN(z.tovar), filial: z.filial || '', tur: z.tur, qiymat: z.qiymat, dan: z.dan, gacha: z.gacha }));
        return { ball: b((D.m5 || {}).ball), kassaBall: b(y.K.ball) }; },
      ok: x => { const B = z => z && /^Магне B6 №50/.test(z.t) && z.filial === 'f2' && z.tur === 'Процент' && z.qiymat === 3 && z.dan <= '2026-12-01' && z.gacha >= '2026-12-31';
        return arr(x.ball).some(B) && arr(x.kassaBall).some(B); },
    },
    // «Аптека №2» dekabr plani 150 mln / 3 mln; standart gradatsiya 80–94,99:50, 95–99,95:75, 99,96–120:100
    '5.11-mijoz': {
      ol: D => { const m = D.m5 || {}; return { planlar: (m.planlar || []).filter(p => p.filial === 'f3').map(p => ({ oy: p.oy, plan: p.plan, bonus: p.bonus })),
        grad: (m.grad || []).map(g => ({ nom: g.nom, def: !!g.def, el: g.el })) }; },
      ok: x => arr(x.planlar).some(p => p && p.oy === '2026-12' && p.plan === 150000000 && p.bonus === 3000000)
        && arr(x.grad).some(g => g && g.def && JSON.stringify(g.el) === '[[80,94.99,50],[95,99.95,75],[99.96,120,100]]'),
    },
    // standart gradatsiya — «Asosiy» (yagona standart)
    '5.11-xodim': {
      ol: D => ({ grad: (((D.m5 || {}).grad) || []).map(g => ({ nom: g.nom, def: !!g.def })) }),
      ok: x => { const d = arr(x.grad).filter(g => g && g.def); return d.length === 1 && d[0].nom === 'Asosiy'; },
    },
    // «Аптека №1» plani xodimlarga to'liq bo'lingan: Malika 40/0,8, Bekzod 35/0,7, Nodira 25/0,5 mln; oklad 4 mln
    '5.12-mijoz': {
      ol: D => { const m = D.m5 || {}, U = ((D.m5b || {}).users) || [], fio = l => (U.find(u => u.login === l) || {}).fio || l;
        const pl = (m.planlar || []).filter(p => p.filial === 'f2');
        return { planlar: pl.map(p => ({ plan: p.plan, bonus: p.bonus, x: (m.xplan || []).filter(z => z.plan === p.id).map(z => ({ fio: fio(z.xodim), plan: z.plan_, bonus: z.bonus, oklad: z.oklad })) })) }; },
      ok: x => arr(x.planlar).some(p => { if (!p || p.plan !== 100000000) return false; const X = arr(p.x);
        const k = (re, pl, bn) => X.filter(z => z && re.test(z.fio)).length === 1 && X.some(z => z && re.test(z.fio) && z.plan === pl && z.bonus === bn && z.oklad === 4000000);
        return X.length === 3 && k(/Malika/i, 40000000, 800000) && k(/Bekzod/i, 35000000, 700000) && k(/Nodira/i, 25000000, 500000); }),
    },
    // «Аптека №2»: Bekzod (farm2) 60 mln / 1,2 mln — jami 100 mln, taqsimlanmagan qolmagan
    '5.12-xodim': {
      ol: D => { const m = D.m5 || {}, p = (m.planlar || []).find(z => z.filial === 'f3') || {};
        return { plan: p.plan, x: (m.xplan || []).filter(z => z.plan === p.id).map(z => ({ xodim: z.xodim, plan: z.plan_, bonus: z.bonus })) }; },
      ok: x => { const X = arr(x.x), b = X.filter(z => z && z.xodim === 'farm2');
        return b.length === 1 && b[0].plan === 60000000 && b[0].bonus === 1200000 && X.reduce((a, z) => a + (z.plan || 0), 0) === x.plan && x.plan === 100000000; },
    },
    // ----- 5-modul oxiri -----
  };

  // Natijasi ombor holatidan aniqlanmaydigan vazifalar (tugma ko'rinmaydi): id → sabab
  const BOLMAYDI = {
    // ----- 1-modul -----
    '1.18-xodim': "faqat hisobotlarni ko'rib javob topish (ballar va bugungi savdo) — omborda hech narsa o'zgarmaydi",
    // ----- 2-modul -----
    // ----- 3-modul -----
    // ----- 4-modul -----
    '4.4-xodim': "javob — hisobotdan topilgan ma'lumot (hujjat, kim, qachon); omborda o'zgarish qoldirmaydi",
    '4.5-xodim': "javob — hisobotdan topilgan 3 dori va solishtirish; saralash faqat ko'rish usuli",
    '4.8-xodim': "javob — hisobotdagi raqamlarni (ehtiyoj, servis darajasi) topish va hisoblash; holat o'zgarmaydi",
    // 16.12: raqamli mijoz vazifalari — javob (hisobotdan topilgan raqam) Exode savoliga yoziladi, kod yo'q (javoblar mijoz-javoblar.local.json)
    '2.2-mijoz': 'raqam', '3.9-mijoz': 'raqam', '3.11-mijoz': 'raqam', '4.3-mijoz': 'raqam', '4.4-mijoz': 'raqam', '4.5-mijoz': 'raqam', '4.6-mijoz': 'raqam',
    '4.7-mijoz': 'raqam', '4.8-mijoz': 'raqam', '4.9-mijoz': 'raqam', '4.11-mijoz': 'raqam', '4.12-mijoz': 'raqam', '4.13-mijoz': 'raqam', '4.14-mijoz': 'raqam',
    '4.15-mijoz': 'raqam', '4.16-mijoz': 'raqam', '5.13-mijoz': 'raqam',
    '4.10-mijoz': "javob — topilgan kod va chek (ma'lumot); omborda o'zgarish yo'q",
    '4.10-xodim': "javob — topilgan kod, chek va kassir (ma'lumot); omborda o'zgarish yo'q",
    '4.15-xodim': "javob — topilgan hujjat (qayerdan, qayerga, qancha); omborda o'zgarish yo'q",
    '4.16-xodim': "javob — 9-hisobotdagi raqamlar va ularni tekshirish; noto'g'ri sozlama yo'q, faqat ko'rish",
    // ----- 5-modul -----
    '5.13-xodim': "natija — o'chirilgan chekni topib ma'lumotini aytish (javob matnda); ombor holati o'zgarmaydi",
  };

  // 20.12: raqamli mijoz vazifalari — o'quvchi hisobotdan topgan raqam(lar)ni SIMULYATSIYADA yozadi, server to'g'riligini tekshiradi
  // (javoblar faqat serverda: kodlar.json dagi «javob:<vazifa>» = "a|b") va to'g'ri bo'lsa kod beradi — Exode'ga raqam emas, kod yoziladi.
  const RAQAM = {
    '2.2-mijoz': ['Cheklar soni', "O'rtacha chek (so'm)"],
    '3.9-mijoz': ['Лозартан «Спрос» i', 'Buyurtma soni (qadoq)'],
    '3.11-mijoz': ['Амлодипин ehtiyoji (qadoq)'],
    '4.3-mijoz': ['Tovarlar soni'],
    '4.4-mijoz': ["Jami chakana savdo (so'm)", "Naqd (so'm)"],
    '4.5-mijoz': ["Noyabrdagi ustama (so'm)"],
    '4.6-mijoz': ['A guruhidagi dorilar soni'],
    '4.7-mijoz': ['Yozuvlar soni', "Jami summa (so'm)"],
    '4.8-mijoz': ['Buyurtma soni (qadoq)', 'Servis darajasi (%)'],
    '4.9-mijoz': ['Chek raqami'],
    '4.11-mijoz': ['Dorilar soni'],
    '4.12-mijoz': ['farm1 cheklari soni', 'farm2 cheklari soni'],
    '4.13-mijoz': ['«Индекс эффективности»'],
    '4.14-mijoz': ["Qo'ldan ketgan savdo (so'm)"],
    '4.15-mijoz': ["Yo'ldagi Цитрамон (qadoq)"],
    '4.16-mijoz': ["Foyda (so'm; zarar bo'lsa — minus bilan)"],
    '5.13-mijoz': ['Chek raqami'],
    // 21.12: holat + raqam birga — 2 qadoq kod bilan sotilgan VA kecha «sotilgan» kod tushgan chek raqami to'g'ri
    '1.13-mijoz': ['Kecha shu kod sotilgan chek raqami'],
  };
  const raqammi = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(RAQAM, id);
  // raqam solishtirish: bo'shliq/ajratgichsiz, vergul = nuqta (12,5 = 12.5), «%» va «so'm» e'tiborsiz
  const sonla = v => { const t = String(v == null ? '' : v).replace(/[\s\u00a0']/g, '').replace(/so.?m|%/gi, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
  function raqamTekshir(vazifa, javoblar, togri) {
    if (!raqammi(vazifa) || !Array.isArray(javoblar) || typeof togri !== 'string' || !togri) return false;
    const T = togri.split('|');
    return T.length === javoblar.length && T.every((t, i) => { const a = sonla(javoblar[i]), b = sonla(t); return Number.isFinite(a) && Math.abs(a - b) < 1e-9; });
  }
  const bormi = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(SHART, id);
  // 16.12: mijoz varianti xodim vazifasi bilan bir xil holat va shart bilan tekshiriladi (3.12, 4.2, 5.2)
  ['3.12', '4.2', '5.2'].forEach(n => { SHART[n + '-mijoz'] = SHART[n + '-xodim']; });
  const VAZIFALAR = {};
  Object.keys(SHART).forEach(id => { const [dars, rol] = id.split('-'); VAZIFALAR[id] = { dars, rol, nom: (PILOT[id] && PILOT[id].nom) || '' }; });

  function tekshir(vazifa, h) {
    try {
      if (!bormi(vazifa) || !h || typeof h !== 'object' || h.vazifa !== vazifa) return false;
      const S = SHART[vazifa];
      if (typeof S === 'function') return !!S(h);
      const x = h.x && typeof h.x === 'object' ? h.x : null;
      return !!(x && S.ok(x, h));
    } catch (e) { return false; }
  }

  const T = { PILOT, VAZIFALAR, BOLMAYDI, RAQAM, ajrat, tekshir, bormi, raqammi, raqamTekshir };
  if (typeof module === 'object' && module.exports) module.exports = T; else root.SIM_TEKSHIR = T;
})(typeof window !== 'undefined' ? window : globalThis);
