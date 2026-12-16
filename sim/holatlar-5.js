// 5-modul vazifalarining boshlang'ich holatlari (SIM.qoshHolat — tartibi holatlar.js boshida).
// Holat matnlari — baholash/5-modul.json → darslar[].{mijoz|xodim}.vazifa.holat. Admin sahifalari shu holatni o'z ma'lumot tuzilmasidan ko'rsatadi:
//   filiallar (rek, qidiruv, tekKir, tekChiq, sinx) — admin-uprav.js; foydalanuvchilar va ruxsatlar D.m5b (users, perm, fil, pzF) — admin-m5-b.js;
//   Справочники D.sprav — admin-sprav.js; D.m5 (analog, sozlama, raspr, planlar, xplan, grad, prog, ball) — admin-m5-d.js; Выкладка D.m3.vitrina — admin-m3.js.
// D.m5b / D.sprav / D.m5 Admin qurilganda yaratiladi — ularga tegadigan holatlar «keyin(A, D, H)» da yoziladi, so'ng joriy Admin sahifasi qayta chiziladi (yangila).
(function () {
  const q = SIM.qoshHolat;
  const yangila = A => { if (A.joriy) A.yangila(); };
  // smena ochiq, kassir kirgan — ko'p vazifalarning kassa qismi
  const kassa = (H, filial, user = 'kassir', ost = 100000) => { H.kassa({ filial, user }); H.smena({ ost, kim: user }); return H; };
  const REK = o => Object.assign({ rasmiy: '', manzil: '', tel: '', inn: '', okonx: '', oked: '', qqsKod: '', rs: '', bank: '', mfo: '', bankManzil: '' }, o || {});

  // 5.2 xodim — Амоксициллин kirimi «Склад поступления» da faollashtirilgan, ko'chirma yo'q; «Аптека №3» bugun sinxronlangan, kassada dori yo'q
  q('5.2-xodim', (D, H) => {
    kassa(H, 'Аптека №3');
    H.qoldiq('Амоксициллин 500мг №16', 'Аптека №3', 0);
    H.qoldiq('Амоксициллин 500мг №16', 'Склад поступления', 0, { faqatAdmin: true });
    H.kirim([['Амоксициллин 500мг №16', 10]], { sana: H.kun(-1), izoh: 'Амоксициллин — Аптека №3' });
    H.filial('Аптека №3', { sinx: D.bugun + ' 10:39' });
    D.kassa.oxirgiSinx.f4 = D.bugun + ' 10:39';
  }, { oyna: 'admin', adminOyna: 'glavnaya' });

  // 5.3 mijoz — yangi ombor ochiladi (boshlang'ich baza)
  q('5.3-mijoz', (D, H) => { kassa(H, 'Аптека №1'); }, { oyna: 'admin', adminOyna: 'sklady' });
  // 5.3 xodim — «Склад Юнусабад»: rekvizitlarda faqat INN, lupa o'chiq, Регидрон 15 qadoq
  q('5.3-xodim', (D, H) => {
    kassa(H, 'Аптека №2');
    D.filiallar.push({ id: 'f5', nom: 'Склад Юнусабад', tur: 'С', kod: '100205', faol: true, qidiruv: false, tekChiq: false, tekKir: false,
      rek: REK({ inn: '305 123 456' }), tarix: [{ amal: 'Activated', izoh: '', sana: H.kun(-40) + ' 10:12', kim: 'apteka' }] });
    H.qoldiq('Регидрон пак. №20', 'f5', 15, { faqatAdmin: true });
  }, { oyna: 'admin', adminOyna: 'sklady' });

  // 5.4 mijoz — «Аптека №3»: rekvizitlar bo'sh, kiruvchi ko'chirma tekshiruvi o'chiq
  q('5.4-mijoz', (D, H) => {
    kassa(H, 'Аптека №1');
    H.filial('Аптека №3', { rek: REK(), tekKir: false, qidiruv: true });
  }, { oyna: 'admin', adminOyna: 'tochki' });
  // 5.4 xodim — «Аптека №2» lupasi o'chiq, manzil bor, telefon yo'q; «Аптека №1» da Омепразол tugagan, «Аптека №2» da bor
  q('5.4-xodim', (D, H) => {
    kassa(H, 'Аптека №1');
    H.filial('Аптека №2', { qidiruv: false, rek: REK({ rasmiy: '«Oson Apteka» MChJ', manzil: "Toshkent sh., Yakkasaroy tumani, Shota Rustaveli ko'chasi, 41-uy" }) });
    H.qoldiq('Омепразол 20мг №30', 'Аптека №1', 0); H.qoldiq('Омепразол 20мг №30', 'Аптека №2', 6);
  }, { oyna: 'kassa', adminOyna: 'tochki' });

  // 5.5 mijoz — boshlang'ich ro'yxat (Bekzod — farm2 faol)
  q('5.5-mijoz', (D, H) => { kassa(H, 'Аптека №1'); }, { oyna: 'admin', adminOyna: 'polz-5' });
  // 5.5 xodim — farm2 Yusupov Bekzod nofaol, GPP 30.11.2026; filtrda «Только активные» (standart)
  q('5.5-xodim', {
    oldin(D, H) {
      kassa(H, 'Аптека №1');
      // admin-m5-b.js (o'quvchi rejimi) D.foydalanuvchilar dagi faol / GPP ni yagona ro'yxatga (D.m5b.users) ko'chiradi
      D.foydalanuvchilar = [{ login: 'farm2', fio: 'Yusupov Bekzod', faol: false, gpp: '2026-11-30' }];
    },
    keyin(A, D) {
      const M = AdminSim.polzBaza(A), u = M.users.find(x => x.login === 'farm2');
      Object.assign(u, { faol: false, gpp: '2026-11-30', ozg: '2026-10-10 18:05', ozgKim: 'apteka' }); M.pzF = { akt: true, ruxsat: [], filial: '' };
      AdminSim.polzOyna(A); yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'polz-5' });

  // 5.6 mijoz — farm3 Aliyeva Nodira: hamma ruxsat va hamma filial belgilangan
  q('5.6-mijoz', {
    oldin(D, H) { kassa(H, 'Аптека №2', 'farm3'); },
    keyin(A, D) {
      const M = AdminSim.polzBaza(A);
      M.perm.farm3 = Object.fromEntries(Object.keys(M.perm.apteka).map(k => [k, true]));
      M.fil.farm3 = D.filiallar.map(f => f.id);
      AdminSim.polzOyna(A); yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'polz-5' });
  // 5.6 xodim — kassir Karimov Jasur: «KASSA → Смена → Открыть и закрыть смену» yo'q, boshqa kassa ruxsatlari bor; kassada smena ochilmagan
  q('5.6-xodim', {
    oldin(D, H) {
      H.kassa({ filial: 'Аптека №1', user: 'kassir' });
      H.smena({ ost: 100000, kim: 'farm1', sana: H.kun(-1), yopiq: true });   // kecha mudira (farm1) o'z logini bilan ochib bergan
    },
    keyin(A, D) {
      const M = AdminSim.polzBaza(A);
      Object.keys(M.perm.kassir).forEach(k => { M.perm.kassir[k] = k.startsWith('KASSA/'); });
      M.perm.kassir['KASSA/Касса/Смена/Открыть и закрыть смену'] = false;
      AdminSim.polzOyna(A); yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'polz-5' });

  // 5.7 mijoz — boshlang'ich baza: Ибупрофен donalab sotiladi, «Азитромицин 250мг №6» bazada yo'q
  q('5.7-mijoz', (D, H) => { kassa(H, 'Аптека №1'); H.qoldiq('Ибупрофен 400мг №20', 'Аптека №1', 8); }, { oyna: 'admin', adminOyna: 'sprav-tovary' });
  // 5.7 xodim — «Смекта пак. №10» o'chirilgan («Товары» da tumbler o'chiq), «Аптека №1» da 12 qadoq; filtr «Только активные» (standart)
  q('5.7-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №1'); H.qoldiq('Смекта пак. №10', 'Аптека №1', 12); },
    keyin(A, D) {
      const sp = AdminSim.spravBaza(A); sp.hammasi = false;
      const r = AdminSim.spravTovar(A, 'Смекта', { aktiv: false }); r.ozg = '28.11.2026 17:44'; r.kimO = 'farm1';
      SIM.snapYangila(D, 'f2', D.bugun + ' 08:00');   // kassa bugun ertalab sinxronlangan — o'chirilgan Смекта kassada ham ko'rinmaydi
      yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'sprav-tovary' });

  // 5.8 mijoz — boshlang'ich baza: Лоратадин uchun «Замена» bo'sh, «Мои варианты наименований» bo'sh
  q('5.8-mijoz', (D, H) => { kassa(H, 'Аптека №1'); H.qoldiq('Лоратадин 10мг №10', 'Аптека №1', 1); H.qoldiq('Цетиризин 10мг №10', 'Аптека №1', 7); },
    { oyna: 'admin', adminOyna: 'sprav-zamena' });
  // 5.8 xodim — «Мои товары, привязанные…»: Ибупрофен 400 ga to'g'ri va noto'g'ri (200 mg) variant
  q('5.8-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №1'); },
    keyin(A, D) {
      const sp = AdminSim.spravBaza(A);
      sp.bog[sp.by('Ибупрофен').id] = [['Ибупрофен 400мг таб. №20', 'Медика Плюс'], ['Ибупрофен 200мг №50', 'Медика Плюс']];
      A.sp.mo = { tab: 0, tanl: sp.by('Ибупрофен').id, belg: new Set() };
      yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'sprav-moi' });

  // 5.9 mijoz — taqsimlash ustuvorligi yozilmagan, referent narxdan qimmat sotish taqiqlanmagan (Зумм-25: narx 53 000 > referent 51 400)
  q('5.9-mijoz', {
    oldin(D, H) { kassa(H, 'Аптека №1'); },
    keyin(A, D) { D.m5.raspr = { f2: { pr: '', k: '' }, f3: { pr: '', k: '' }, f4: { pr: '', k: '' } }; if (D.m5.sozlama) delete D.m5.sozlama.zapret; yangila(A); },
  }, { oyna: 'admin', adminOyna: 'nastr-5' });
  // 5.9 xodim — «Касса — Настройки окна аналогов»: hammasi o'chiq
  q('5.9-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №2', 'farm2'); },
    keyin(A, D) { D.m5.analog = { ochiq: false, neZak: [false, false] }; yangila(A); },
  }, { oyna: 'admin', adminOyna: 'nastr-5' });

  // 5.10 mijoz — Выкладка va ballar bo'sh (Аптека №1)
  q('5.10-mijoz', {
    oldin(D, H) { kassa(H, 'Аптека №1', 'farm1'); H.qoldiq('Смекта пак. №10', 'Аптека №1', 6); H.qoldiq('Аквадетрим капли 10мл', 'Аптека №1', 20); },
    keyin(A, D) { AdminM3.tayyorla(D).vitrina = []; D.m5.ball = []; D.kassa.ball = []; yangila(A); },
  }, { oyna: 'admin', adminOyna: 'dop' });
  // 5.10 xodim — Магне B6 ball: «Аптека №2», 3 %, 01.11–30.11.2026 («Прошедшие»); kassa — «Аптека №1», farmatsevt
  q('5.10-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №1', 'farm1'); H.qoldiq('Магне B6 №50', 'Аптека №1', 7); H.ball('Магне B6 №50', 'Аптека №2', 'Процент', 3, '2026-11-01', '2026-11-30'); },
    keyin(A, D) { D.m5.ball = D.kassa.ball.map((b, i) => Object.assign({ id: 'b' + (i + 1), ozg: '31.10.2026 16:20' }, b)); A.m5.ballTab = 2; yangila(A); },
  }, { oyna: 'admin', adminOyna: 'dop-ball-5' });

  // 5.11 mijoz — «Аптека №2» plani yo'q (faqat «Аптека №3» niki), gradatsiya yo'q
  q('5.11-mijoz', {
    oldin(D, H) { kassa(H, 'Аптека №2'); },
    keyin(A, D) { const S = D.m5; S.planlar = S.planlar.filter(p => p.filial !== 'f3'); S.xplan = []; S.grad = []; S.sel = null; S.gsel = null; yangila(A); },
  }, { oyna: 'admin', adminOyna: 'motiv-plan' });
  // 5.11 xodim — «Sinov» (standart) va «Asosiy»; «Аптека №2» 100 mln / 2 mln, prognoz 97 %
  q('5.11-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №2'); },
    keyin(A, D) {
      const S = D.m5;
      S.grad = [{ id: 'g1', nom: 'Sinov', def: true, el: [[90, 120, 100]] }, { id: 'g2', nom: 'Asosiy', def: false, el: [[80, 94.99, 50], [95, 99.95, 75], [99.96, 120, 100]] }];
      S.gsel = 'g1';
      const p = S.planlar.find(x => x.filial === 'f3'); Object.assign(p, { plan: 100000000, bonus: 2000000 }); S.prog.f3 = 97;
      yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'motiv-grad' });

  // 5.12 mijoz — «Аптека №1» dekabr plani 100 mln / 2 mln, «Сотрудники аптеки» bo'sh
  q('5.12-mijoz', {
    oldin(D, H) { kassa(H, 'Аптека №1'); },
    keyin(A, D) {
      const S = D.m5, vt = D.bugun.split('-').reverse().join('.');
      S.planlar = S.planlar.filter(p => p.filial !== 'f2'); S.planlar.unshift({ id: 'pl2', filial: 'f2', oy: D.bugun.slice(0, 7), plan: 100000000, bonus: 2000000, izoh: '', vaqt: vt + ' 09:05' });
      S.xplan = S.xplan.filter(x => x.plan !== 'pl2'); S.sel = 'pl2'; S.prog.farm1 = 98;
      S.grad = [{ id: 'g2', nom: 'Asosiy', def: true, el: [[80, 94.99, 50], [95, 99.95, 75], [99.96, 120, 100]] }];
      yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'motiv-plan' });
  // 5.12 xodim — «Аптека №2» 100 mln / 2 mln; Nodira 40 mln / 800 ming, Bekzod 40 mln / 800 ming (20 mln taqsimlanmagan)
  q('5.12-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №2'); },
    keyin(A, D) {
      const S = D.m5, vt = D.bugun.split('-').reverse().join('.');
      const p = S.planlar.find(x => x.filial === 'f3'); Object.assign(p, { plan: 100000000, bonus: 2000000 });
      S.xplan = [{ plan: p.id, xodim: 'farm3', oklad: 4000000, bonus: 800000, plan_: 40000000, vaqt: vt + ' 09:20' },
        { plan: p.id, xodim: 'farm2', oklad: 4000000, bonus: 800000, plan_: 40000000, vaqt: vt + ' 09:22' }];
      S.sel = p.id; yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'motiv-plan' });

  // 5.13 xodim — «Аптека №2», 12.12.2026 kechqurun Karimov Jasur (kassir) urgan 85 000 so'mlik chek o'chirilgan; «Чеки» filtri — «Только активные чеки»
  q('5.13-xodim', {
    oldin(D, H) { kassa(H, 'Аптека №2'); },
    keyin(A, D) {
      const M = AdminSim.polzBaza(A);
      const sm = M.sm.find(s => s.fil === 'f3' && s.och.startsWith(D.bugun)); sm.ochKim = 'kassir';
      const T = nom => D.tovarlar.find(t => t.nom === nom) || {};
      const qat = [['Вольтарен эмульгель 50г', 1, 60000], ['Лоратадин 10мг №10', 2, 12500]].map(([nom, soni, narx]) => {
        const chak = narx * soni; return { nom, ich: T(nom).ich || '', mam: 'Узбекистан', soni, ed: '1 уп', narx, xnarx: Math.round(narx / 1.27), sk: 0, chak, skS: 0, xar: Math.round(chak / 1.27), ud: false }; });
      const chak = qat.reduce((s, x) => s + x.chak, 0), xar = qat.reduce((s, x) => s + x.xar, 0);
      M.ch.push({ nomer: 4531, soat: '19:42', tur: 's', fiskal: true, dmed: false, smena: sm.raqam, qat, chak, skS: 0, xar, jami: chak, sk: 0,
        tol: { naqd: chak, uz: 0, humo: 0, click: 0, payme: 0 }, xaridor: '', kim: 'kassir', ud: true, udT: false, fil: 'f3' });
      M.chF = { sost: 'Только активные чеки' };
      yangila(A);
    },
  }, { oyna: 'admin', adminOyna: 'tt' });

  // ======================= 5.2 / 5.13 — mijoz (16.12) =======================
  // 5.2 mijoz — xodim holati bilan bir xil (Амоксициллин «Склад поступления» da qolgan, «Аптека №3» kassasiga yetmagan)
  SIM.HOLATLAR['5.2-mijoz'] = SIM.HOLATLAR['5.2-xodim'];
  // 5.13 mijoz — xodim holati (o'chirilgan 85 000 so'mlik chek, «Аптека №2») — javob: chek raqami (Exode savoliga)
  SIM.HOLATLAR['5.13-mijoz'] = SIM.HOLATLAR['5.13-xodim'];
})();
