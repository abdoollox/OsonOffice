// Vazifa holatlari (boshlang'ich vaziyatlar) — ?vazifa=<id>-<mijoz|xodim> yoki SIM.holat(fn).
// Har holat yangi bazadan (sana 2026-12-12, SIM.baza()) boshlanadi, keyin shu yerdagi funksiya ishlaydi.
//
// RO'YXATGA QO'SHISH (2–5-modullar uchun ham shu tartib, alohida fayl bo'lishi mumkin: holatlar-2.js …):
//   SIM.qoshHolat('2.2-xodim', (D, H) => { … }, { oyna: 'admin', adminOyna: 'glavnaya' });
//   yoki keyin (Admin qurilgandan keyin, A kerak bo'lsa): SIM.qoshHolat(id, { oldin(D, H) {…}, keyin(A, D, H) {…}, oyna, adminOyna })
// H — yordamchilar (pastda): H.kassa, H.smena, H.qoldiq, H.chek, H.joriy, H.perem, H.pereots, H.pul, H.klient, H.kodlar, H.filial, H.ball …
// O'quvchiga ko'rinadigan vazifa matni — vazifalar.js (baholash/N-modul.json dan yasaladi), holat matni — baholash/manba/N-modul.mjs (holat maydoni).
(function () {
  const SIM = window.SIM;
  SIM.HOLATLAR = SIM.HOLATLAR || {};
  SIM.qoshHolat = (id, fn, o = {}) => { SIM.HOLATLAR[id] = typeof fn === 'function' ? Object.assign({ oldin: fn }, o) : Object.assign({}, fn, o); };

  // ======================= yordamchilar =======================
  SIM.yordamchi = function (D) {
    const K = D.kassa, kun = n => AdminData.kunQosh(D.bugun, n);
    const FIL = { 'Аптека №1': 'f2', 'Аптека №2': 'f3', 'Аптека №3': 'f4', 'Склад поступления': 'f0', 'Склад хранения': 'f1' };
    const fid = f => FIL[f] || f;
    const tv = nom => { const t = SIM.tovar(D, nom); if (!t) throw new Error('Tovar topilmadi: ' + nom); return t; };
    const A0 = { D, filial: id => D.filiallar.find(f => f.id === id) || {}, tovar: id => D.tovarlar.find(t => t.id === id) || {} };   // Admin funksiyalari uchun yengil A
    const H = {
      D, K, kun, fid, tv, A0,
      /** kassa: filial, foydalanuvchi (null — kirish oynasi), oyna */
      kassa(o = {}) { if (o.filial) K.filial = fid(o.filial); if ('user' in o) K.user = o.user; return H; },
      oyna(oyna, adminOyna) { D.sim.oyna = oyna; if (adminOyna) D.sim.adminOyna = adminOyna; return H; },
      /** ochiq smena (yoki o.yopiq — yopilgan, o'tgan kun) */
      smena(o = {}) {
        const f = fid(o.filial || K.filial);
        const s = { n: ++K.smenaN, filial: f, sana: o.sana || D.bugun, ochildi: o.vaqt || '08:02', ochdi: o.kim || K.user || 'kassir', ost: o.ost ?? 100000, izoh: '', yopildi: null };
        if (o.yopiq) { s.yopildi = o.yopVaqt || '21:05'; s.yopSana = s.sana; s.yopdi = s.ochdi; }
        K.smenalar.push(s); return s;
      },
      /** filialdagi qoldiqni qadoqda o'rnatish — Admin (D.partiyalar) va kassa nusxasi birga (o.faqatAdmin / o.faqatKassa) */
      qoldiq(nom, filial, qadoq, o = {}) {
        const t = tv(nom), f = fid(filial), dona = Math.round(qadoq * t.qadoq);
        if (!o.faqatKassa) {
          const ps = D.partiyalar.filter(p => p.filial === f && p.tovar === t.id);
          if (ps.length) { ps.forEach((p, i) => { p.dona = i === 0 ? dona : 0; }); }
          else if (dona > 0) { const src = D.partiyalar.find(p => p.tovar === t.id); D.partiyalar.push(Object.assign({}, src, { id: 'pt' + (++D.sanoq.partiya), filial: f, dona })); }
        }
        if (!o.faqatAdmin && K.snap[f]) {
          const p = D.partiyalar.find(x => x.filial === f && x.tovar === t.id) || D.partiyalar.find(x => x.tovar === t.id);
          const x = K.snap[f].t[t.id] || (K.snap[f].t[t.id] = { dona: 0, narx: p.chakana, sana: p.kirimSana, muddat: p.muddat, seriya: p.seriya });
          x.dona = dona; if (!dona) delete K.snap[f].t[t.id];
        }
        return t;
      },
      narx: (nom, filial) => { const t = tv(nom); const x = (K.snap[fid(filial || K.filial)] || { t: {} }).t[t.id]; return x ? x.narx : 0; },
      /** kassa cheki: qatorlar [[nom, qadoq, narx?]], tolov { nal, karta, kartaTur, kredit } yoki 'nal' */
      chek(o) {
        const f = fid(o.filial || K.filial), sm = o.smena || K.smenalar.filter(s => s.filial === f).slice(-1)[0];
        const qatorlar = o.qatorlar.map(([nom, qadoq, narx, cheg]) => { const t = tv(nom); return { tovar: t.id, dona: Math.round(qadoq * t.qadoq), narx: narx || H.narx(nom, f) || t.xarid, cheg: cheg || 0, kodlar: [] }; });
        const jami = qatorlar.reduce((a, q) => a + SIM.qatorSum(q, D.tovarlar.find(t => t.id === q.tovar)), 0);
        const tip = o.tip || 'Продажа', voz = tip === 'Возврат';
        let tolov = o.tolov === 'nal' || !o.tolov ? { nal: jami, karta: 0, kartaTur: '', kredit: 0 } : o.tolov;
        if (voz) tolov = { nal: -Math.abs(tolov.nal), karta: -Math.abs(tolov.karta || 0), kartaTur: tolov.kartaTur || '', kredit: 0 };
        const c = { n: K.chekN++, filial: f, sana: o.sana || D.bugun, vaqt: o.vaqt || '10:15', kassir: o.kassir || K.user || 'kassir', smena: sm ? sm.n : null, tip, holat: o.holat || 'Закрыто',
          qatorlar, jami, klientCheg: 0, tolov: o.holat === 'Отложено' ? null : tolov, klient: o.klient || null, izoh: o.izoh || '', zametka: o.zametka || '', bezChek: false, sinx: o.sinx ?? true, qaytdi: {}, nusxa: 0, asos: o.asos || null, tekshirildi: false };
        if (o.ball) c.ball = o.ball;
        K.cheklar.push(c);
        if (o.holat !== 'Отложено' && o.snapKam !== false && K.snap[f]) qatorlar.forEach(q => { const x = K.snap[f].t[q.tovar]; if (x) x.dona = Math.max(0, x.dona + (voz ? q.dona : -q.dona)); });
        return c;
      },
      /** joriy (ochiq) chek: [[nom, qadoq]] ; o.chekCheg — % butun chekka */
      joriy(qatorlar, o = {}) {
        const f = K.filial;
        K.joriy = { qatorlar: qatorlar.map(([nom, qadoq]) => { const t = tv(nom); return { tovar: t.id, dona: Math.round(qadoq * t.qadoq), narx: H.narx(nom, f), cheg: 0, kodlar: [] }; }), chekCheg: null, klient: o.klient || null, vozvrat: null, otlN: null };
        if (o.chekCheg) { K.joriy.chekCheg = { foiz: o.chekCheg, sum: 0 }; K.joriy.qatorlar.forEach(q => { const t = D.tovarlar.find(x => x.id === q.tovar); q.cheg = Math.round(q.narx * q.dona / t.qadoq * o.chekCheg / 100); q.chekdan = true; }); }
        return K.joriy;
      },
      /** Admin: kirim (faollashtirilgan) — qatorlar [[nom, qadoq]] → filialga partiya; qaytaradi { kirim, partiyalar } */
      kirim(qatorlar, o = {}) {
        const f = fid(o.filial || 'f0');
        const k = { id: 'k' + (++D.sanoq.kirim), raqam: D.sanoq.kirim, tur: 'Приход', sana: o.sana || kun(-1), filial: f, ustama: 25, chegirma: 0, post: o.post || 'p1', shartnoma: o.post ? '' : 'd1',
          fakturaRaqam: o.faktura || '', fakturaSana: '', holat: 'Активированный', izoh: o.izoh || '', qatorlar: [], yaratildi: (o.sana || kun(-1)) + ' 17:40' };
        const pts = [];
        qatorlar.forEach(([nom, qadoq]) => { const t = tv(nom); const old = D.partiyalar.find(p => p.tovar === t.id) || {};
          const q = { tovar: t.id, qadoqSoni: qadoq, dona: 0, qadoqdagi: t.qadoq, xaridNarx: Math.round(t.xarid / 1.12), qqs: 12, chegirma: 0, xaridQqs: t.xarid, xaridCheg: t.xarid, ustama: 25,
            chakana: old.chakana || AdminData.yaxlit(t.xarid * 1.25), seriya: 'N' + (70000 + D.sanoq.kirim * 7), muddat: '2028-06-01' };
          k.qatorlar.push(q); AdminData.partiyaQosh(D, q, k, f, qadoq * t.qadoq); pts.push(D.partiyalar[D.partiyalar.length - 1]); });
        D.kirimlar.push(k); return { kirim: k, partiyalar: pts };
      },
      /** Admin: ko'chirish (chiquvchi faollashtirilgan, kiruvchi «Отправленный») — partiyalar ro'yxati yoki [[nom, qadoq]] */
      perem(dan, ga, qatorlar, o = {}) {
        const f = fid(dan);
        const q = qatorlar.map(x => { if (x.id) return { partiya: x.id, dona: x.dona }; const t = tv(x[0]); const p = D.partiyalar.find(pp => pp.filial === f && pp.tovar === t.id && pp.dona >= x[1] * t.qadoq); return { partiya: p.id, dona: x[1] * t.qadoq }; });
        const p = AdminSim.peremYarat(A0, { dan: f, ga: fid(ga), sana: o.sana || D.bugun, izoh: o.izoh || '', qatorlar: q });
        p.yaratildi = (o.sana || D.bugun) + ' ' + (o.vaqt || '18:10');
        AdminSim.peremAktiv(A0, p); return p;
      },
      /** Admin: pereotsenka faollashtirilgan (narx partiyada o'zgaradi), kassa hali olmagan (olindi {}) */
      pereots(nom, filial, yangi, o = {}) {
        const t = tv(nom), f = fid(filial);
        const ps = D.partiyalar.filter(p => p.tovar === t.id && p.filial === f && p.dona > 0);
        const r = { id: 'r' + (++D.sanoq.pereots) + '_s', raqam: D.sanoq.pereots, sana: D.bugun, izoh: o.izoh || 'Новая цена', holat: 'Активированный',
          qatorlar: ps.map(p => ({ partiya: p.id, eski: p.chakana, yangi })), yaratildi: D.bugun + ' ' + (o.vaqt || '09:20'), ozgardi: D.bugun + ' ' + (o.vaqt || '09:25'), olindi: {} };
        ps.forEach(p => { p.chakana = yangi; });
        D.pereotsenkalar.push(r); return r;
      },
      pul(o) { const f = fid(o.filial || K.filial), s = K.smenalar.filter(x => x.filial === f).slice(-1)[0];
        const p = Object.assign({ id: 'pl' + K.pul.length + '_s', filial: f, smena: s ? s.n : null, sana: D.bugun, vaqt: '12:00', kim: K.user || 'kassir', vid: 'Наличные', sinx: true, opis: '' }, o, { filial: f }); K.pul.push(p); return p; },
      klient(fio) { return (D.klientlar || []).find(c => c.fio === fio); },
      filial(f, o) { Object.assign(D.filiallar.find(x => x.id === fid(f)), o); if (K.snap[fid(f)] && 'majMark' in o) K.snap[fid(f)].majMark = !!o.majMark; return H; },
      /** DataMatrix kodlari (o'quvchi panelida ko'rsatiladi): '01' + GTIN-14 + '21' + seriya */
      kodlar(nom, n) { const t = tv(nom); const L = []; for (let i = 0; i < n; i++) L.push('010' + t.shtrix + '21' + ['QX7M2A', 'B4K9PZ', 'T8N3WE', 'J2R6VC', 'M5H1YD'][i % 5] + (10 + i)); D.sim.kodlar.push(...L.map(k => ({ tovar: t.nom, kod: k }))); return L; },
      ball(nom, filial, tur, qiymat, dan, gacha) { K.ball.push({ tovar: tv(nom).id, filial: fid(filial), tur, qiymat, dan: dan || kun(-10), gacha: gacha || kun(20) }); return H; },
      bugungiAdminCheklar(filial) { D.cheklar = D.cheklar.filter(c => !(c.sana === D.bugun && c.filial === fid(filial))); },
    };
    return H;
  };

  // ======================= 1-modul =======================
  const q = SIM.qoshHolat;
  // 1.2 — 3 ta chek kassada, sinxronizatsiya qilinmagan; admin «Главная» (Аптека №1) — bugun 0
  q('1.2-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.bugungiAdminCheklar('Аптека №1');
    H.chek({ qatorlar: [['Парацетамол 500мг №10', 2]], vaqt: '08:41', sinx: false });
    H.chek({ qatorlar: [['Цитрамон П №10', 1], ['Валидол 60мг №10', 1]], vaqt: '09:17', sinx: false });
    H.chek({ qatorlar: [['Лоратадин 10мг №10', 1]], vaqt: '10:05', sinx: false });
    D.kassa.oxirgiSinx.f2 = D.bugun + ' 07:58';
  }, { oyna: 'admin', adminOyna: 'glavnaya' });
  // 1.3 mijoz — Смекта 5 qadoq Admin'da kirim + ko'chirish «Аптека №1» ga; kassa sinxronlamagan
  q('1.3-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Смекта пак. №10', 'Аптека №1', 0);
    H.qoldiq('Смекта пак. №10', 'Склад поступления', 0, { faqatAdmin: true });
    const k = H.kirim([['Смекта пак. №10', 5]], { sana: H.kun(-1) });
    H.perem('Склад поступления', 'Аптека №1', k.partiyalar.map(p => ({ id: p.id, dona: p.dona })), { sana: H.kun(-1) });
  });
  // 1.3 xodim — Но-шпа pereotsenka faollashtirilgan, «Аптека №2» kassasi eski narxda
  q('1.3-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.qoldiq('Но-шпа 40мг №24', 'Аптека №2', 8);
    const eski = H.narx('Но-шпа 40мг №24', 'Аптека №2');
    H.pereots('Но-шпа 40мг №24', 'Аптека №2', AdminData.yaxlit(eski * 1.15, 100), { izoh: 'Новая цена Но-шпа' });
  }, { oyna: 'kassa' });
  q('1.4-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: null }); H.qoldiq('Парацетамол 500мг №10', 'Аптека №1', 12); });
  q('1.4-xodim', (D, H) => { H.kassa({ filial: 'Аптека №2', user: 'farm2' }); H.smena({ ost: 90000, kim: 'farm2', sana: H.kun(-1), yopiq: true }); });
  q('1.5-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Амброксол 30мг №20', 'Аптека №1', 9); H.qoldiq('Лоратадин 10мг №10', 'Аптека №1', 11); H.qoldiq('Регидрон пак. №20', 'Аптека №1', 7); H.qoldiq('Смекта пак. №10', 'Аптека №1', 6);
  });
  q('1.5-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.qoldiq('Регидрон пак. №20', 'Аптека №2', 14); H.qoldiq('Смекта пак. №10', 'Аптека №2', 6);
    D.kassa.tez.f3 = [H.tv('Парацетамол 500мг №10').id, H.tv('Цитрамон П №10').id];
    H.joriy([['Регидрон пак. №20', 14]]);
  });
  q('1.6-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 }); });
  q('1.6-xodim', (D, H) => { H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 }); D.kassa.analogPanel = false; });
  q('1.7-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.qoldiq('Аквамарис спрей 30мл', 'Аптека №1', 0); H.qoldiq('Аквамарис спрей 30мл', 'Аптека №2', 6); H.qoldiq('Аквамарис спрей 30мл', 'Аптека №3', 3);
    ['f2', 'f3', 'f4'].forEach(f => H.filial(f, { qidiruv: true }));
  });
  q('1.7-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Аквамарис спрей 30мл', 'Аптека №1', 0); H.qoldiq('Аквамарис спрей 30мл', 'Аптека №2', 6); H.qoldiq('Аквамарис спрей 30мл', 'Аптека №3', 3);
    H.filial('f2', { qidiruv: true }); H.filial('f3', { qidiruv: true }); H.filial('f4', { qidiruv: false });
  }, { oyna: 'kassa', adminOyna: 'tochki' });
  q('1.8-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 }); H.qoldiq('Но-шпа 40мг №24', 'Аптека №1', 5); H.qoldiq('Омепразол 20мг №30', 'Аптека №1', 5); });
  q('1.8-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 }); D.kassa.virtual.f3 = true;
    H.qoldiq('Аспирин Кардио 100мг №28', 'Аптека №2', 6); H.joriy([['Аспирин Кардио 100мг №28', 1]]);
  });
  q('1.9-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    ['Вольтарен эмульгель 50г', 'Диклофенак гель 1% 40г', 'Бинт стерильный 7м x 14см', 'Шприц 5мл №1'].forEach(n => H.qoldiq(n, 'Аптека №1', 10));
  });
  q('1.9-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    ['Аспирин Кардио 100мг №28', 'Лозартан 50мг №30', 'Амлодипин 5мг №30'].forEach(n => H.qoldiq(n, 'Аптека №2', 6));
    H.joriy([['Аспирин Кардио 100мг №28', 1], ['Лозартан 50мг №30', 1], ['Амлодипин 5мг №30', 1]], { chekCheg: 5 });
  });
  q('1.10-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 }); H.qoldiq('Лоратадин 10мг №10', 'Аптека №1', 6); H.qoldiq('Цетиризин 10мг №10', 'Аптека №1', 6); });
  q('1.10-xodim', (D, H) => { H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 }); H.qoldiq('Омепразол 20мг №30', 'Аптека №2', 5); H.joriy([['Омепразол 20мг №30', 1]]); });
  q('1.11-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 }); H.qoldiq('Аторвастатин 20мг №30', 'Аптека №1', 5); H.qoldiq('Бисопролол 5мг №30', 'Аптека №1', 5); });
  q('1.11-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    const c = H.klient('Каримова Дилноза'); c.qarz = 40000;
    c.tarix = [`${SIM.sanaRu(H.kun(-6))} 15:12 — долг +40 000 (Аптека №2, срок ${SIM.sanaRu(H.kun(-1))})`];
  });
  q('1.12-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Магне B6 №50', 'Аптека №1', 5); H.qoldiq('Аскорутин №50', 'Аптека №1', 8); H.qoldiq('Валидол 60мг №10', 'Аптека №1', 10);
  });
  q('1.12-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' });
    const old = H.smena({ ost: 100000, kim: 'farm1', sana: H.kun(-1), yopiq: true }); H.smena({ ost: 100000 });
    H.qoldiq('Амлодипин 5мг №30', 'Аптека №2', 6); H.qoldiq('Смекта пак. №10', 'Аптека №2', 6);
    H.chek({ qatorlar: [['Амлодипин 5мг №30', 1]], holat: 'Отложено', zametka: 'Азиз aka', kassir: 'farm1', sana: H.kun(-1), vaqt: '18:20', smena: old });
    H.chek({ qatorlar: [['Смекта пак. №10', 2]], holat: 'Отложено', zametka: "Ko'k kurtka", kassir: 'farm1', sana: H.kun(-1), vaqt: '19:05', smena: old });
  });
  q('1.13-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    H.filial('Аптека №1', { majMark: true }); H.qoldiq('Магне B6 №50', 'Аптека №1', 6);
    // 21.12: javondagi 3 qutidan birining kodi kecha boshqa qutiga «sotilgan» (farm1 shoshib noto'g'ri qutini skanerlagan) —
    // kassa uni «уже продан» deb rad etadi; o'quvchi qolgan 2 qutini sotadi va shu kod tushgan chek raqamini topadi (javob:1.13-mijoz).
    const L = H.kodlar('Магне B6 №50', 3);
    const old = H.smena({ ost: 150000, kim: 'farm1', sana: H.kun(-1), yopiq: true });
    const c = H.chek({ qatorlar: [['Магне B6 №50', 1]], kassir: 'farm1', sana: H.kun(-1), vaqt: '19:42', smena: old, snapKam: false });
    c.qatorlar[0].kodlar = [L[1]]; (K => (K.sotilganKodlar = K.sotilganKodlar || []).push(L[1]))(H.K);
    H.smena({ ost: 150000 });
  });
  q('1.13-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.filial('Аптека №1', { majMark: true }); H.filial('Аптека №2', { majMark: false }); H.qoldiq('Магне B6 №50', 'Аптека №2', 6);
    H.kodlar('Магне B6 №50', 2);
  }, { oyna: 'kassa', adminOyna: 'tochki' });
  q('1.14-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const old = H.smena({ ost: 150000, sana: H.kun(-1), yopiq: true }); H.smena({ ost: 150000 });
    H.qoldiq('Магне B6 форте таб. п/о №40', 'Аптека №1', 9); H.qoldiq('Биодент Стронг р-р 100мл №1', 'Аптека №1', 9);
    H.chek({ qatorlar: [['Магне B6 форте таб. п/о №40', 1], ['Биодент Стронг р-р 100мл №1', 1]], sana: H.kun(-1), vaqt: '17:32', smena: old, snapKam: false });
  });
  q('1.14-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.qoldiq('Ибупрофен 400мг №20', 'Аптека №2', 6); H.qoldiq('Цетиризин 10мг №10', 'Аптека №2', 6);
    H.chek({ qatorlar: [['Ибупрофен 400мг №20', 1], ['Цетиризин 10мг №10', 1]], vaqt: '11:40', sinx: false });
  });
  q('1.15-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' });
    const old = H.smena({ ost: 100000, kim: 'farm2', sana: H.kun(-1), yopiq: true }); H.smena({ ost: 100000 });
    H.qoldiq('Вольтарен эмульгель 50г', 'Аптека №2', 6);
    H.chek({ qatorlar: [['Вольтарен эмульгель 50г', 1]], kassir: 'farm2', sana: H.kun(-1), vaqt: '19:40', smena: old });
    H.chek({ qatorlar: [['Парацетамол 500мг №10', 1]], kassir: 'kassir', vaqt: '09:12', sinx: false });
    D.kassa.chekKim = 'kassir';   // «Чеки» ro'yxatida «kassir» tanlangan («Все» emas)
  });
  q('1.16-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 }); H.qoldiq('Гексорал спрей 40мл', 'Аптека №1', 0); H.qoldiq('Регидрон пак. №20', 'Аптека №1', 0); });
  q('1.16-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 100000 });
    H.qoldiq('Смекта пак. №10', 'Аптека №2', 0); D.kassa.otkazlar = [];
    D.otkazlar = D.otkazlar.filter(o => !(o.filial === 'f3' && o.tovar === H.tv('Смекта пак. №10').id));
  });
  q('1.17-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.chek({ qatorlar: [['Магне B6 №50', 2]], vaqt: '09:30' }); H.chek({ qatorlar: [['Лоратадин 10мг №10', 3]], vaqt: '10:45' });
  });
  q('1.17-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' }); H.smena({ ost: 200000 });
    H.chek({ qatorlar: [['Вольтарен эмульгель 50г', 3]], vaqt: '09:30' }); H.chek({ qatorlar: [['Аквадетрим капли 10мл', 4]], vaqt: '11:20' }); H.chek({ qatorlar: [['Но-шпа 40мг №24', 2]], vaqt: '13:05' });
  });
  q('1.18-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'farm1' }); H.smena({ ost: 100000, kim: 'kassir' });
    H.qoldiq('Магне B6 №50', 'Аптека №2', 8);
    H.ball('Магне B6 №50', 'Аптека №2', 'Фиксированный', 500);
    H.chek({ qatorlar: [['Магне B6 №50', 1]], kassir: 'farm1', vaqt: '10:12', ball: 500 });
    H.chek({ qatorlar: [['Парацетамол 500мг №10', 1]], kassir: 'kassir', vaqt: '11:02' });
    H.chek({ qatorlar: [['Магне B6 №50', 1], ['Валидол 60мг №10', 1]], kassir: 'farm1', vaqt: '12:47', ball: 500 });
  });
  q('1.19-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const s = H.smena({ ost: 200000 });
    H.chek({ qatorlar: [['Магне B6 №50', 10, 125000]], vaqt: '10:20', smena: s });
    const c2 = H.chek({ qatorlar: [['Аквадетрим капли 10мл', 5, 50000]], vaqt: '12:05', smena: s });
    H.chek({ qatorlar: [['Аквадетрим капли 10мл', 1, 50000]], tip: 'Возврат', asos: c2.n, vaqt: '15:40', smena: s }); c2.qaytdi = { [H.tv('Аквадетрим').id]: 1 };
    H.pul({ tur: 'post', post: 'p1', dogovor: 'Основной договор FA-01/26', summa: 300000, vaqt: '13:30', opis: 'Фарм Альянс' });
  });
  q('1.19-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' });
    const s = H.smena({ ost: 100000 });
    H.qoldiq('Аквадетрим капли 10мл', 'Аптека №2', 6);
    H.chek({ qatorlar: [['Парацетамол 500мг №10', 2], ['Цитрамон П №10', 1]], vaqt: '09:40', smena: s });
    H.chek({ qatorlar: [['Аквадетрим капли 10мл', 1]], vaqt: '12:15', smena: s });
    H.chek({ qatorlar: [['Лоратадин 10мг №10', 1]], vaqt: '16:30', smena: s });
  });
})();
