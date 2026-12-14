// Amaliy vazifani tekshirish («Vazifani topshirish») — bitta fayl brauzerda ham (window.SIM_TEKSHIR), Node'da ham (require) ishlaydi.
//   ajrat(D, vazifa)     — simulyatsiya omboridan (SIM.D) ixcham holat: kassa cheklari, ochiq chek, otkazlar (tovar va mijoz — nomi bilan).
//                          Shu holat serverga yuboriladi, serverda saqlanadi va o'qituvchi sahifasida «ko'rish» da ko'rinadi.
//   tekshir(vazifa, h)   — faqat true/false. Sabab qaytarilmaydi: o'quvchiga xato qayerdaligi aytilmaydi (Humoyun, 14.12).
// Server (server/server.mjs) holatni o'zi QAYTA tekshiradi — brauzer hukmiga ishonilmaydi. Shartlar test/test.mjs dagi Playwright tekshiruvlaridan.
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
    return {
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
  }

  const bor = (c, nom) => Array.isArray(c.q) && c.q.some(x => typeof x.t === 'string' && x.t.indexOf(nom) === 0);
  const yopiq = (h, tip) => (Array.isArray(h.cheklar) ? h.cheklar : []).filter(c => c && c.tip === tip && c.holat === 'Закрыто');
  const son = x => typeof x === 'number' && isFinite(x);

  const SHART = {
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
  };

  function tekshir(vazifa, h) {
    try { return !!(SHART[vazifa] && h && typeof h === 'object' && h.vazifa === vazifa && SHART[vazifa](h)); } catch (e) { return false; }
  }

  const T = { PILOT, ajrat, tekshir };
  if (typeof module === 'object' && module.exports) module.exports = T; else root.SIM_TEKSHIR = T;
})(typeof window !== 'undefined' ? window : globalThis);
