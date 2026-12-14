// 2-modul vazifalarining boshlang'ich holatlari (SIM.qoshHolat — tartibi holatlar.js boshida).
// Holat matnlari — baholash/2-modul.json (darslar[].{mijoz|xodim}.vazifa.holat). Hammasi Admin'da: hujjatlar Admin'ning o'z tuzilmalarida
// (D.kirimlar, D.peremesheniyalar, D.pereotsenkalar, D.postavshiklar, D.m5b.users …), shuning uchun Admin sahifalari ularni o'zi ko'rsatadi.
// Tekshiruv: node oson-kassa-kurs/simulyatsiya/test/m2.mjs
(function () {
  const SIM = window.SIM;
  const q = SIM.qoshHolat;
  const POST = { 'Фарм Альянс': 'p1', 'Медлайн Дистрибьюшн': 'p2', 'Шифо Трейд': 'p3', 'Гранд Фарм Сервис': 'p4' };

  // ======================= mahalliy yordamchilar =======================
  /** Admin kirim hujjati. o: { post, shartnoma, sana, ustama, chegirma, holat, tur, faktura, fakturaSana, edo, izoh,
   *   qatorlar: [[nom, qadoq, { xq (QQS bilan 1 qadoq), qqs, chakana, seriya, muddat, dona, kodlar }]] }.
   *  holat 'Активированный' bo'lsa — partiyalar «Склад поступления» da (hech qayerga yuborilmagan). Qaytaradi { k, partiyalar } */
  function kirimYoz(D, H, o) {
    const n = ++D.sanoq.kirim, sana = o.sana || D.bugun;
    const k = { id: 'k' + n + '_s', raqam: n, tur: o.tur || 'Приход', sana, filial: 'f0', ustama: o.ustama ?? 20, chegirma: o.chegirma || 0, ustamaBer: true,
      post: o.post ? (POST[o.post] || o.post) : '', shartnoma: o.shartnoma || '', fakturaRaqam: o.faktura || '', fakturaSana: o.fakturaSana || '',
      holat: o.holat || 'Редактируется', izoh: o.izoh || '', qatorlar: [], yaratildi: sana + ' ' + (o.vaqt || '09:40'), edo: o.edo || null };
    (o.qatorlar || []).forEach(([nom, qadoq, x = {}], i) => {
      const t = H.tv(nom), qqs = x.qqs ?? 12, xq = x.xq ?? t.xarid;
      k.qatorlar.push({ tovar: t.id, qadoqdagi: t.qadoq, qadoqSoni: qadoq, dona: x.dona || 0, xaridNarx: Math.round(xq / (1 + qqs / 100) * 100) / 100, qqs, xaridQqs: xq, chegirma: 0, xaridCheg: xq,
        chakana: x.chakana ?? AdminData.yaxlit(xq * (1 + k.ustama / 100)), seriya: 'seriya' in x ? x.seriya : 'N' + (61000 + n * 37 + i * 7), muddat: 'muddat' in x ? x.muddat : '2028-0' + (3 + i % 6) + '-01',
        kodlar: (x.kodlar || []).map(c => typeof c === 'string' ? { kod: c, ok: false, sana: '', kim: '' } : c), ikpuEdo: x.ikpuEdo || '' });
    });
    D.kirimlar.push(k);
    const partiyalar = [];
    if (k.holat === 'Активированный') k.qatorlar.forEach(q => {
      AdminData.partiyaQosh(D, { tovar: q.tovar, qadoqdagi: q.qadoqdagi, xaridQqs: q.xaridCheg, chakana: q.chakana, seriya: q.seriya, muddat: q.muddat }, k, 'f0', Math.round((q.qadoqSoni + q.dona / q.qadoqdagi) * q.qadoqdagi));
      partiyalar.push(D.partiyalar[D.partiyalar.length - 1]);
    });
    return { k, partiyalar };
  }
  /** kiruvchi ko'chirishni qabul qilish (admin-perem.js kirAktiv bilan bir xil): tranzitdan filial partiyasiga */
  function kirQabul(D, p) {
    p.qatorlar.forEach(r => {
      const T = (D.tranzit || []).find(x => x.id === r.tPartiya); if (!T) return;
      const dona = r.donaKir != null ? r.donaKir : T.dona;
      const bor = D.partiyalar.find(x => x.filial === p.ga && x.tovar === T.tovar && x.kirim === T.kirim && x.seriya === T.seriya && x.chakana === T.chakana);
      if (bor) bor.dona += dona; else D.partiyalar.push(Object.assign({}, T, { id: 'pt' + (++D.sanoq.partiya), filial: p.ga, dona }));
      D.tranzit = D.tranzit.filter(x => x !== T);
    });
    p.holatKir = 'Активированный'; p.ozgardi = p.sana + ' 09:05';
  }
  const partiya = (D, H, nom, f) => { const t = H.tv(nom); return D.partiyalar.filter(p => p.tovar === t.id && p.filial === H.fid(f) && p.dona > 0); };
  const snap = (D, ...fl) => fl.forEach(f => { SIM.snapYangila(D, f, D.bugun + ' 08:00'); D.kassa.oxirgiSinx[f] = D.bugun + ' 08:00'; });
  /** kirim kartochkasidan ochiladigan holat: Admin «Поступление» → shu hujjat */
  const kirimOyna = (H, k) => H.oyna('admin', 'kirim:' + k.id);

  // ======================= 2.2 Bosh sahifa =======================
  // «Главная»: Фильтр — faqat «Аптека №2», «Пользователь» — apteka (savdo yo'q), davr «День» → hamma karta 0, «Нет данных».
  // A.glFiltr Admin xotirasida — D.sim.glFiltr ga bog'lanadi (sahifa qayta ochilganda ham saqlanadi, pastdagi AdminSim.build ilgagi)
  q('2.2-mijoz', () => {}, { oyna: 'admin', adminOyna: 'glavnaya' });
  q('2.2-xodim', {
    oldin(D) { D.sim.glFiltr = { fil: ['f3'], xodim: 'apteka', tur: 'День', sana: D.bugun, topN: 10, korin: 'Проценты' }; },
    keyin(A, D) { A.glFiltr = D.sim.glFiltr; A.och('glavnaya', null, true); },
  }, { oyna: 'admin', adminOyna: 'glavnaya' });

  // ======================= 2.3 Bildirishnomalar va obuna =======================
  // mijoz: boshlang'ich holat — farm1 ning GPP muddati uzoq (163 kun), «Уведомления» da ogohlantirish yo'q
  q('2.3-mijoz', (D, H) => { H.kassa({ filial: 'Аптека №1' }); }, { oyna: 'admin', adminOyna: 'uved' });
  // xodim: farm3 — GPP bo'sh (o'quvchi rejimidagi standart); boshqa xodim (farm2) haqida ogohlantirish bor — dastur «boshqalar haqida eslatadi»
  // (D.foydalanuvchilar — admin-m5-b.js baza() birinchi ochilishda D.m5b.users ga ko'chiradi)
  q('2.3-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №3' });
    D.foydalanuvchilar = [{ login: 'farm2', gpp: H.kun(18) }, { login: 'farm3', gpp: '' }];
  }, { oyna: 'admin', adminOyna: 'polz-5' });

  // ======================= 2.4 Yetkazib beruvchi =======================
  // mijoz: «Гранд Фарм Сервис» faqat nomi bilan (INN yo'q, shartnoma yo'q, «Обязательный» o'chiq) — bazadagidek
  q('2.4-mijoz', D => { const p = D.postavshiklar.find(x => x.id === 'p4'); Object.assign(p, { inn: '', majburiy: false, shartnomalar: [], izoh: '' }); }, { oyna: 'admin', adminOyna: 'postavshik' });
  // xodim: «Медлайн» da «Обязательный» yoqilgan, shartnoma yo'q; «Поступление | Новый» ochiq, firma tanlangan — «Номер договора» qizil
  q('2.4-xodim', {
    oldin(D) { const p = D.postavshiklar.find(x => x.id === 'p2'); p.majburiy = true; p.shartnomalar = []; },
    keyin(A) {
      A.och('postuplenie', null, true);
      const b = [...A.app.querySelectorAll('.hd .btn')].find(x => x.textContent.trim() === 'Создать'); if (b) b.click();
      const F = A.kirimForma; if (F) { F.post.inp.value = 'p2'; F.post.inp.onchange(); F.fr.inp.value = 'ML-127'; }
    },
  }, { oyna: 'admin', adminOyna: 'postuplenie' });

  // ======================= 2.5 Kirim hujjatini yaratish =======================
  q('2.5-mijoz', () => {}, { oyna: 'admin', adminOyna: 'postuplenie' });
  // xodim: «Оприходование» turidagi bo'sh kirim («Редактируется») — firma tanlanmagan, «Накладная» bloki yo'q
  q('2.5-xodim', (D, H) => { kirimYoz(D, H, { tur: 'Оприходование', ustama: 20, vaqt: '10:12' }); }, { oyna: 'admin', adminOyna: 'postuplenie' });

  // ======================= 2.6 Mahsulotlarni qo'lda kiritish =======================
  q('2.6-mijoz', () => {}, { oyna: 'admin', adminOyna: 'postuplenie' });
  // xodim: «Медлайн» kirimi (ustama 20): Ибупрофен 10 qadoq, kirim narxi 8 750, QQS 0 %, chakana qo'lda 9 500
  q('2.6-xodim', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Медлайн Дистрибьюшн', ustama: 20, faktura: 'ML-129', fakturaSana: H.kun(-1), qatorlar: [['Ибупрофен 400мг №20', 10, { xq: 8750, qqs: 0, chakana: 9500, muddat: '2028-05-01' }]] });
    kirimOyna(H, k);
  });

  // ======================= 2.7 Kirimni faollashtirish =======================
  // mijoz: «Шифо Трейд» kirimi tahrirda; Лозартан chakana 18 000 < xarid 19 700 (qizil). «Аптека №3» da uch dori tugagan (Admin ham, kassa ham)
  q('2.7-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №3', user: 'kassir' }); H.smena({ ost: 100000 });
    ['Амлодипин 5мг №30', 'Бисопролол 5мг №30', 'Лозартан 50мг №30'].forEach(n => H.qoldiq(n, 'Аптека №3', 0));
    const { k } = kirimYoz(D, H, { post: 'Шифо Трейд', shartnoma: 'd3', ustama: 20, faktura: 'ST-2207', fakturaSana: H.kun(-4), qatorlar: [
      ['Амлодипин 5мг №30', 6, { xq: 12500 }], ['Бисопролол 5мг №30', 4, { xq: 16900 }], ['Лозартан 50мг №30', 5, { xq: 19700, chakana: 18000 }]] });
    kirimOyna(H, k);
  });
  // xodim: «Медлайн» kirimi faollashtirilgan, «Не отправлять» — tovar «Склад поступления» da; Цетиризин chakana 7 000 < xarid 7 300
  q('2.7-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    const { k } = kirimYoz(D, H, { post: 'Медлайн Дистрибьюшн', ustama: 20, holat: 'Активированный', faktura: 'ML-130', fakturaSana: D.bugun, vaqt: '09:15', qatorlar: [
      ['Цетиризин 10мг №10', 10, { xq: 7300, chakana: 7000 }], ['Лоратадин 10мг №10', 6, { xq: 6400 }]] });
    kirimOyna(H, k);
  });

  // ======================= 2.8 Hujjatni tahrirlash, jadval sozlamalari =======================
  // mijoz: «Фарм Альянс» kirimi bugungi sana bilan, 6 dori, uchtasida muddat bo'sh
  q('2.8-mijoz', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, faktura: 'FA-0409', fakturaSana: H.kun(-1), qatorlar: [
      ['Азитромицин 500мг №3', 6, { muddat: '' }], ['Омепразол 20мг №30', 8, { muddat: '' }], ['Смекта пак. №10', 5, { muddat: '' }],
      ['Парацетамол 500мг №10', 20, { muddat: '2028-06-01' }], ['Ибупрофен 400мг №20', 10, { muddat: '2028-04-01' }], ['Цетиризин 10мг №10', 6, { muddat: '2027-11-01' }]] });
    kirimOyna(H, k);
  });
  // xodim: «Настройки карточки» — «Тип поступления», «Наценка», «Дата / Док. номер» yashirin; «Настройки таблицы» — «Срок годн.» o'chirilgan
  q('2.8-xodim', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, faktura: 'FA-0410', fakturaSana: H.kun(-1), sana: H.kun(-1), qatorlar: [
      ['Но-шпа 40мг №24', 4], ['Лоратадин 10мг №10', 10], ['Смекта пак. №10', 3, { muddat: '2027-03-01' }], ['Аскорутин №50', 12]] });
    D.kartaSoz = { yashirin: ['Тип поступления', 'Наценка', 'Дата / Док. номер'] };
    D.jadSoz = { tartib: null, yashirin: ['Срок годн.#18'] };
    kirimOyna(H, k);
  });

  // ======================= 2.9 Excel import =======================
  q('2.9-mijoz', () => {}, { oyna: 'admin', adminOyna: 'postuplenie' });
  // xodim: «faktura FA-0412.xlsx» narx ustuni «Покупная цена с НДС (без скидки)» deb yuklangan — narxlar qator summasi (soniga ko'paygan)
  q('2.9-xodim', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, qatorlar: [
      ['Но-шпа 40мг №24', 5, { xq: 144500, muddat: '' }], ['Ибупрофен 400мг №20', 10, { xq: 99000, muddat: '' }], ['Супрастин 25мг №20', 4, { xq: 88400, muddat: '' }],
      ['Омепразол 20мг №30', 6, { xq: 67800, muddat: '' }], ['Аскорутин №50', 10, { xq: 54000, muddat: '' }]].map(([n, s, x]) => [n, s, Object.assign(x, { seriya: (D.edo[0].qatorlar.find(e => e.tovar === H.tv(n).id) || {}).seriya || '' })]) });
    kirimOyna(H, k);
  });

  // ======================= 2.10 EDO orqali kirim =======================
  q('2.10-mijoz', () => {}, { oyna: 'admin', adminOyna: 'postuplenie' });
  // xodim: FA-0412 «Параметры импорта» belgilarisiz import qilingan — seriya va muddat bo'sh, ИКПУ EDO'dan emas. Didox'ga kirilgan (D.edoKirgan)
  q('2.10-xodim', (D, H) => {
    const e = D.edo.find(x => x.id === 'e1'); D.edoKirgan = true;
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, edo: 'e1', faktura: 'FA-0412', fakturaSana: e.sana,
      qatorlar: e.qatorlar.filter(r => r.tovar).map(r => [D.tovarlar.find(t => t.id === r.tovar).nom, r.soni, { xq: r.narx, seriya: '', muddat: '' }]) });
    kirimOyna(H, k);
  });

  // ======================= 2.11 Asl belgisi va markirovka =======================
  // mijoz: Asl belgisi sozlanmagan (D.asl yo'q); «Фарм Альянс» kirimi: Супрастин 4 qadoq, 4 kod tekshirilmagan (kodlar panelda)
  q('2.11-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); delete D.asl;
    const kod = H.kodlar('Супрастин 25мг №20', 4);
    kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, faktura: 'FA-0416', fakturaSana: D.bugun, qatorlar: [['Супрастин 25мг №20', 4, { xq: 22100, kodlar: kod }]] });
    H.oyna('admin', 'nastr-5');
  });
  // xodim: Ибупрофен 10 qadoq, 8 kod tekshirilgan, 2 tasi yo'q (panelda faqat shu 2 kod)
  q('2.11-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' });
    const kod = H.kodlar('Ибупрофен 400мг №20', 10); D.sim.kodlar = D.sim.kodlar.slice(-2);
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, faktura: 'FA-0417', fakturaSana: D.bugun, qatorlar: [['Ибупрофен 400мг №20', 10, { xq: 9900,
      kodlar: kod.map((c, i) => i < 8 ? { kod: c, ok: true, sana: D.bugun, kim: 'apteka' } : c) }]] });
    kirimOyna(H, k);
  });

  // ======================= 2.12 Shartnoma biriktirish =======================
  // mijoz: «Шифо Трейд» kirimi 3 kun oldin, faollashtirilgan, shartnomasiz — «Взаиморасчеты» da bugun qarz
  q('2.12-mijoz', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Шифо Трейд', shartnoma: '', ustama: 20, holat: 'Активированный', sana: H.kun(-3), faktura: 'ST-2207', fakturaSana: H.kun(-4), qatorlar: [
      ['Амлодипин 5мг №30', 8, { xq: 12500 }], ['Лозартан 50мг №30', 6, { xq: 19700 }], ['Бисопролол 5мг №30', 5, { xq: 16900 }]] });
    kirimOyna(H, k);
  });
  // xodim: «Фарм Альянс» kirimi bugun, faollashtirilgan, shartnoma — «Предоплата» (FA-02/26, rassrochka 0)
  q('2.12-xodim', (D, H) => {
    const { k } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd2', ustama: 20, holat: 'Активированный', faktura: 'FA-0418', fakturaSana: D.bugun, qatorlar: [
      ['Но-шпа 40мг №24', 5, { xq: 28900 }], ['Ибупрофен 400мг №20', 10, { xq: 9900 }], ['Омепразол 20мг №30', 6, { xq: 11300 }]] });
    kirimOyna(H, k);
  });

  // ======================= 2.13 Chiquvchi ko'chirish =======================
  // mijoz: «Склад поступления» da dorilar bor, «Аптека №1» da kam
  q('2.13-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Смекта пак. №10', 'Склад поступления', 10, { faqatAdmin: true }); H.qoldiq('Амлодипин 5мг №30', 'Склад поступления', 6, { faqatAdmin: true }); H.qoldiq('Но-шпа 40мг №24', 'Склад поступления', 8, { faqatAdmin: true });
    H.qoldiq('Смекта пак. №10', 'Аптека №1', 1); H.qoldiq('Но-шпа 40мг №24', 'Аптека №1', 0);
  }, { oyna: 'admin', adminOyna: 'ishod' });
  // xodim: Склад поступления → «Аптека №2», Смекта 5 qadoq — «Редактируется» (faollashtirilmagan), kecha yaratilgan
  q('2.13-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' });
    H.qoldiq('Смекта пак. №10', 'Склад поступления', 9, { faqatAdmin: true }); H.qoldiq('Смекта пак. №10', 'Аптека №2', 0);
    const P = partiya(D, H, 'Смекта пак. №10', 'Склад поступления')[0];
    const p = AdminSim.peremYarat(H.A0, { dan: 'f0', ga: 'f3', sana: H.kun(-1), izoh: '', qatorlar: [{ partiya: P.id, dona: 50 }] });
    p.yaratildi = H.kun(-1) + ' 17:20';
  }, { oyna: 'admin', adminOyna: 'ishod' });

  // ======================= 2.14 Kiruvchi ko'chirish =======================
  // mijoz: «Аптека №1» uchun «Отправленный» hujjat: Ибупрофен 6, Лоратадин 4, Цетиризин 3 qadoq; kassada nol
  q('2.14-mijoz', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    const L = [['Ибупрофен 400мг №20', 6], ['Лоратадин 10мг №10', 4], ['Цетиризин 10мг №10', 3]];
    L.forEach(([n]) => { H.qoldiq(n, 'Склад поступления', 20, { faqatAdmin: true }); H.qoldiq(n, 'Аптека №1', 0); });
    H.filial('Аптека №1', { tekKir: false, avtoAkt: false });
    H.perem('Склад поступления', 'Аптека №1', L, { sana: D.bugun, vaqt: '08:40' });
  }, { oyna: 'admin', adminOyna: 'vhod' });
  // xodim: Смекта 5 qadoq «Отправленный»; «Аптека №1» da avto-faollashtirish o'chiq
  q('2.14-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Смекта пак. №10', 'Склад поступления', 10, { faqatAdmin: true }); H.qoldiq('Смекта пак. №10', 'Аптека №1', 0);
    H.filial('Аптека №1', { tekKir: false, avtoAkt: false });
    H.perem('Склад поступления', 'Аптека №1', [['Смекта пак. №10', 5]], { sana: D.bugun, vaqt: '07:50' });
  }, { oyna: 'admin', adminOyna: 'vhod' });

  // ======================= 2.15 Tekshiruv rejimi =======================
  q('2.15-mijoz', (D, H) => {
    H.qoldiq('Ибупрофен 400мг №20', 'Склад поступления', 15, { faqatAdmin: true }); H.qoldiq('Аскорутин №50', 'Склад поступления', 8, { faqatAdmin: true });
    H.filial('Склад поступления', { tekChiq: false }); H.filial('Аптека №2', { tekKir: false });   // tekshiruvni o'quvchi o'zi yoqadi
  }, { oyna: 'admin', adminOyna: 'ishod' });
  // xodim: «Аптека №2» — tekshiruv talab qilinadigan kiruvchi hujjat: Смекта 6 qadoq («Отправленный», tekKir)
  q('2.15-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №2', user: 'kassir' });
    H.qoldiq('Смекта пак. №10', 'Склад поступления', 10, { faqatAdmin: true }); H.qoldiq('Смекта пак. №10', 'Аптека №2', 0);
    H.filial('Аптека №2', { tekKir: true });
    const p = H.perem('Склад поступления', 'Аптека №2', [['Смекта пак. №10', 6]], { sana: D.bugun, vaqt: '08:15' }); p.tekKir = true;
  }, { oyna: 'admin', adminOyna: 'vhod' });

  // ======================= 2.16 Qayta baholash =======================
  q('2.16-mijoz', () => {}, { oyna: 'admin', adminOyna: 'pereots' });
  // xodim: «Аптека №1» da Смекта ning ikki partiyasi — eski 52 000, yangi 48 000 («Фарм Альянс» kirimi «Переоценка текущего остатка» siz,
  // «Аптека №1» ga yuborilgan va qabul qilingan → kirimni deaktivatsiya qilib bo'lmaydi)
  q('2.16-xodim', (D, H) => {
    H.kassa({ filial: 'Аптека №1', user: 'kassir' }); H.smena({ ost: 150000 });
    H.qoldiq('Смекта пак. №10', 'Аптека №1', 4, { faqatAdmin: true });
    partiya(D, H, 'Смекта пак. №10', 'Аптека №1').forEach(p => { p.chakana = 52000; });
    const { partiyalar } = kirimYoz(D, H, { post: 'Фарм Альянс', shartnoma: 'd1', ustama: 20, holat: 'Активированный', sana: H.kun(-2), faktura: 'FA-0405', fakturaSana: H.kun(-2), vaqt: '11:20',
      qatorlar: [['Смекта пак. №10', 5, { xq: 39800, chakana: 48000, muddat: '2028-07-01' }]] });
    const p = AdminSim.peremYarat(H.A0, { dan: 'f0', ga: 'f2', sana: H.kun(-2), izoh: 'Supply #' + D.sanoq.kirim, qatorlar: partiyalar.map(x => ({ partiya: x.id, dona: x.dona })) });
    p.yaratildi = H.kun(-2) + ' 11:22'; AdminSim.peremAktiv(H.A0, p); kirQabul(D, p);
    snap(D, 'f2');
  }, { oyna: 'admin', adminOyna: 'pereots' });

  // ======================= 2.17 Narxlar farqi =======================
  // mijoz: hamma tovarning narxi filiallarda bir xil, faqat Лоратадин (8 000 / 8 000 / 7 600) va Цетиризин (9 200 / 9 000 / 9 200) farq qiladi; Каптоприл — 10 000
  q('2.17-mijoz', (D, H) => {
    D.tovarlar.forEach(t => { const ps = D.partiyalar.filter(p => p.tovar === t.id); if (ps.length) ps.forEach(p => { p.chakana = ps[0].chakana * p.qadoqdagi / ps[0].qadoqdagi; }); });
    const narx = (nom, f, v) => D.partiyalar.filter(p => p.tovar === H.tv(nom).id && (!f || p.filial === H.fid(f))).forEach(p => { p.chakana = v; });
    narx('Лоратадин 10мг №10', null, 8000); narx('Лоратадин 10мг №10', 'Аптека №3', 7600);
    narx('Цетиризин 10мг №10', null, 9200); narx('Цетиризин 10мг №10', 'Аптека №2', 9000);
    narx('Каптоприл 25мг №40', null, 10000);
    snap(D, 'f2', 'f3', 'f4');
  }, { oyna: 'admin', adminOyna: 'pereots' });
  // xodim: «Редактируется» hujjat, 12 qator (Аптека №1–№3 × 4 dori), 8 tasida narx o'zgarmagan, Но-шпа yangi narxi 38 000 (referent 36 800)
  q('2.17-xodim', (D, H) => {
    const n = ++D.sanoq.pereots;
    const r = { id: 'r' + n + '_s', raqam: n, sana: D.bugun, izoh: 'Новые цены (декабрь)', holat: 'Редактируется', qatorlar: [], yaratildi: D.bugun + ' 10:05', ozgardi: D.bugun + ' 10:31' };
    const YANGI = { 'Но-шпа 40мг №24|f2': 38000, 'Лоратадин 10мг №10|f4': 8000, 'Цетиризин 10мг №10|f3': 9200, 'Омепразол 20мг №30|f2': 14000 };
    ['Но-шпа 40мг №24', 'Лоратадин 10мг №10', 'Цетиризин 10мг №10', 'Омепразол 20мг №30'].forEach(nom => ['f2', 'f3', 'f4'].forEach(f => {
      const P = partiya(D, H, nom, f)[0]; if (!P) return;
      r.qatorlar.push({ partiya: P.id, eski: P.chakana, yangi: YANGI[nom + '|' + f] ?? P.chakana });
    }));
    D.pereotsenkalar.push(r);
    H.oyna('admin', 'pereotsDoc:' + r.id);
  });

  // ======================= umumiy ilgaklar (faqat o'quvchi sahifasi) =======================
  // 1) Admin: «Главная» filtri D.sim.glFiltr da saqlanadi (2.2); 2-modul vazifalarida «Настройки» → Asl belgisi — admin-210.js dagi
  //    to'liq oyna (INN, API ключ, «Проверить», «Автообновление» D.asl ga saqlanadi; nastr-5 dagi oyna hozircha saqlamaydi).
  function ilgak(A) {
    const D = A.D, vaz = String((D.sim && D.sim.vazifa) || '');
    if (A.joriy === 'nastr-5' && vaz.startsWith('2.') && window.AdminSim210) {
      const tr = [...A.app.querySelectorAll('tbody tr')].find(x => x.textContent.includes('Asl belgisi'));
      const pen = tr && (tr.querySelector('.m5-pen') || tr.querySelector('.pen'));
      if (pen) pen.onclick = e => { e.stopPropagation(); AdminSim210.aslOyna(A); };
    }
  }
  const b0 = AdminSim.build;
  AdminSim.build = function (...a) {
    const A = b0.apply(this, a);
    const och0 = A.och;
    A.och = function (...b) { const r = och0.apply(this, b); try { ilgak(A); } catch (e) { console.warn(e); } return r; };
    if (A.D.sim && A.D.sim.glFiltr) { A.glFiltr = A.D.sim.glFiltr; if (A.joriy === 'glavnaya') A.yangila(); }
    try { ilgak(A); } catch (e) { console.warn(e); }
    return A;
  };
  // 2) Vazifa panelidagi «Skanerlash»: Admin'da «Проверка маркировок → Начать проверку» oynasi ochiq bo'lsa — kod o'sha oynaga (2.11), aks holda kassaga
  const kb0 = KassaSim.build;
  KassaSim.build = function (...a) {
    const KS = kb0.apply(this, a);
    const k0 = KS.api.kodSkan;
    KS.api.kodSkan = s => {
      const A = SIM.A;
      if (A && A.skanOyna && A.skanOyna.el && A.skanOyna.el.isConnected) {
        // SIM.korsat('admin') Admin sahifasini qayta chizadi (oyna yopiladi) — shuning uchun «Начать проверку» qayta ochiladi va kod o'shanga kiritiladi
        if (SIM.korsat) { SIM.korsat('admin'); if (A.joriy === 'markirovka' && A.markApi && A.markApi.bNach) A.markApi.bNach.click(); }
        if (A.skanOyna && A.skanOyna.el.isConnected) A.skanOyna.kirit(s);
        return;
      }
      return k0(s);
    };
    return KS;
  };
})();
