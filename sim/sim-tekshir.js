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
    if (S && typeof S.ol === 'function') { try { r.x = S.ol(D, Y(D)); } catch (e) { r.x = null; } }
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
    // ----- 1-modul oxiri -----

    // ======================= 2-modul =======================
    // ----- 2-modul oxiri -----

    // ======================= 3-modul =======================
    // ----- 3-modul oxiri -----

    // ======================= 4-modul =======================
    // ----- 4-modul oxiri -----

    // ======================= 5-modul =======================
    // ----- 5-modul oxiri -----
  };

  // Natijasi ombor holatidan aniqlanmaydigan vazifalar (tugma ko'rinmaydi): id → sabab
  const BOLMAYDI = {
    // ----- 1-modul -----
    // ----- 2-modul -----
    // ----- 3-modul -----
    // ----- 4-modul -----
    // ----- 5-modul -----
  };

  const bormi = id => typeof id === 'string' && Object.prototype.hasOwnProperty.call(SHART, id);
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

  const T = { PILOT, VAZIFALAR, BOLMAYDI, ajrat, tekshir, bormi };
  if (typeof module === 'object' && module.exports) module.exports = T; else root.SIM_TEKSHIR = T;
})(typeof window !== 'undefined' ? window : globalThis);
