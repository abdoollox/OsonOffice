// Admin Oson Kassa simulyatsiyasi — yagona ma'lumot ombori (hammasi o'ylab topilgan, haqiqiy dorixona/test baza ma'lumoti yo'q).
// Qoldiq ichkarida DONA bilan saqlanadi; ekranda qadoq (уп) + dona (шт). Narxlar — bir qadoq uchun, so'm.
// Qoidalar manbasi: oson-kassa-kurs/admin/qismlar/A.md (04.1, 05-06, 08), B.md (13).
//   const D = AdminData.yangi()  — yangi (boshlang'ich) holat;  AdminData.saqla(D) / AdminData.ol() — brauzerda saqlash (bo'lmasa ham ishlaydi)
(function () {
  // takrorlanadigan tasodif (har safar bir xil boshlang'ich baza)
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  const FILIALLAR = [
    { id: 'fv', nom: 'Возврат от аптек', tur: 'С', kod: '100199', tizim: true },   // v2 (1.1.7): tizim ombori, ro'yxatlarda birinchi
    { id: 'f0', nom: 'Склад поступления', tur: 'С', kod: '100200', asosiy: true },
    { id: 'f1', nom: 'Склад хранения', tur: 'С', kod: '100201' },
    { id: 'f2', nom: 'Аптека №1', tur: 'ТТ', kod: '100202', tekChiq: false, tekKir: false, avtoAkt: false },
    { id: 'f3', nom: 'Аптека №2', tur: 'ТТ', kod: '100203', tekChiq: false, tekKir: true, avtoAkt: false },
    { id: 'f4', nom: 'Аптека №3', tur: 'ТТ', kod: '100204', tekChiq: false, tekKir: false, avtoAkt: true },
  ];

  const POSTAVSHIKLAR = [
    { id: 'p1', nom: 'Фарм Альянс', brend: '', inn: '301000101', tel: '+998 71 200-00-01', majburiy: true,
      shartnomalar: [{ id: 'd1', nom: 'Основной договор', raqam: 'FA-01/26', sana: '2026-01-10', tugash: '2027-01-10', rassrochka: 30 },
                     { id: 'd2', nom: 'Предоплата', raqam: 'FA-02/26', sana: '2026-03-01', tugash: '2027-03-01', rassrochka: 0 }] },
    { id: 'p2', nom: 'Медлайн Дистрибьюшн', brend: 'Медлайн', inn: '301000102', tel: '+998 71 200-00-02', majburiy: false, shartnomalar: [] },
    { id: 'p3', nom: 'Шифо Трейд', brend: '', inn: '301000103', tel: '', majburiy: false,
      shartnomalar: [{ id: 'd3', nom: 'Договор поставки', raqam: 'ST-114', sana: '2026-02-15', tugash: '', rassrochka: 15 }] },
    { id: 'p4', nom: 'Гранд Фарм Сервис', brend: '', inn: '', tel: '', majburiy: false, shartnomalar: [] },
  ];

  // [nom, ishlab chiqaruvchi, qadoqdagi dona, xarid narxi (QQS bilan, 1 qadoq), referent (0 — yo'q), markirovka]
  const TOVARLAR = [
    ['Парацетамол 500мг №10', 'Фарм Лаб', 10, 3200, 4100, true],
    ['Ибупрофен 400мг №20', 'Медика Плюс', 20, 9800, 12500, true],
    ['Цитрамон П №10', 'Фарм Лаб', 10, 2900, 0, true],
    ['Но-шпа 40мг №24', 'Хинон', 24, 28500, 36800, true],
    ['Анальгин 500мг №10', 'Нова Фарм', 10, 3600, 4600, true],
    ['Аспирин Кардио 100мг №28', 'Байэр', 28, 41200, 52000, true],
    ['Лоратадин 10мг №10', 'Нова Фарм', 10, 6400, 8200, true],
    ['Супрастин 25мг №20', 'Эгис', 20, 21800, 28000, true],
    ['Цетиризин 10мг №10', 'Медика Плюс', 10, 7300, 9400, true],
    ['Амоксициллин 500мг №16', 'Фарм Лаб', 16, 15600, 20100, true],
    ['Азитромицин 500мг №3', 'Нова Фарм', 3, 18900, 24300, true],
    ['Цефтриаксон 1г фл. №1', 'Реал Фарм', 1, 5400, 7000, true],
    ['Омепразол 20мг №30', 'Медика Плюс', 30, 11200, 14400, true],
    ['Панкреатин 25ЕД №60', 'Нова Фарм', 60, 8700, 11200, true],
    ['Мезим форте №20', 'Берлин-Хеми', 20, 32400, 41500, true],
    ['Смекта пак. №10', 'Ипсен', 10, 39800, 51000, true],
    ['Регидрон пак. №20', 'Орион', 20, 46500, 0, true],
    ['Активированный уголь 250мг №10', 'Фарм Лаб', 10, 1400, 0, false],
    ['Лоперамид 2мг №10', 'Реал Фарм', 10, 4900, 6300, true],
    ['Амброксол 30мг №20', 'Медика Плюс', 20, 9100, 11700, true],
    ['АЦЦ 200мг пак. №20', 'Сандоз', 20, 44700, 57300, true],
    ['Лазолван сироп 100мл', 'Санофи', 1, 52600, 67400, true],
    ['Гексорал спрей 40мл', 'Джонсон', 1, 61200, 0, true],
    ['Називин 0,05% капли 10мл', 'Мерк', 1, 34800, 44600, true],
    ['Отривин спрей 10мл', 'ГСК', 1, 48300, 61900, true],
    ['Аквамарис спрей 30мл', 'Ядран', 1, 57900, 0, false],
    ['Каптоприл 25мг №40', 'Нова Фарм', 40, 7800, 10000, true],
    ['Эналаприл 10мг №20', 'Медика Плюс', 20, 6200, 7900, true],
    ['Амлодипин 5мг №30', 'Реал Фарм', 30, 12400, 15900, true],
    ['Бисопролол 5мг №30', 'Фарм Лаб', 30, 16800, 21500, true],
    ['Лозартан 50мг №30', 'Нова Фарм', 30, 19500, 25000, true],
    ['Аторвастатин 20мг №30', 'Медика Плюс', 30, 27300, 35000, true],
    ['Метформин 850мг №60', 'Реал Фарм', 60, 18600, 23800, true],
    ['Глибенкламид 5мг №120', 'Нова Фарм', 120, 14200, 18200, true],
    ['Валидол 60мг №10', 'Фарм Лаб', 10, 2100, 0, true],
    ['Корвалол капли 25мл', 'Фарм Лаб', 1, 6900, 8800, true],
    ['Глицин 100мг №50', 'Биотики', 50, 9600, 0, false],
    ['Магне B6 №50', 'Санофи', 50, 89400, 114500, true],
    ['Витамин C 500мг №30', 'Витафарм', 30, 15200, 0, false],
    ['Аскорутин №50', 'Фарм Лаб', 50, 5300, 0, true],
    ['Компливит №60', 'Витафарм', 60, 38700, 0, false],
    ['Аквадетрим капли 10мл', 'Медана', 1, 47100, 60300, true],
    ['Диклофенак гель 1% 40г', 'Нова Фарм', 1, 13900, 17800, true],
    ['Вольтарен эмульгель 50г', 'ГСК', 1, 78600, 100700, true],
    ['Левомеколь мазь 40г', 'Нижфарм', 1, 18400, 23600, true],
    ['Пантенол спрей 130г', 'Медика Плюс', 1, 54200, 0, false],
    ['Хлоргексидин 0,05% 100мл', 'Фарм Лаб', 1, 3900, 5000, false],
    ['Перекись водорода 3% 100мл', 'Фарм Лаб', 1, 2600, 0, false],
    ['Бинт стерильный 7м x 14см', 'Медтекс', 1, 4300, 0, false],
    ['Шприц 5мл №1', 'Медтекс', 1, 900, 0, false],
    ['Термометр электронный', 'Медтекс', 1, 36500, 0, false],
    ['Тест на беременность №1', 'Медтекс', 1, 11800, 0, false],
  ];

  const XODIMLAR = ['apteka', 'kassir', 'farm1', 'farm2', 'farm3'];

  const pad = (n, k = 2) => String(n).padStart(k, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const kunQosh = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };

  function yangi(bugun) {
    const r = rng(20261123);
    bugun = bugun || iso(new Date());
    const D = {
      versiya: 2, bugun, foydalanuvchi: 'apteka',
      filiallar: JSON.parse(JSON.stringify(FILIALLAR)),
      postavshiklar: POSTAVSHIKLAR.map(p => Object.assign({ yurManzil: '', rs: '', bank: '', mfo: '', masul: '', masulTel: '', izoh: '', faol: true,
        kimYaratdi: 'apteka', yaratildi: '2026-01-05 10:12', kimOzgartirdi: 'apteka', ozgartirildi: '2026-03-01 09:40' }, JSON.parse(JSON.stringify(p)))),
      tovarlar: TOVARLAR.map((t, i) => ({ id: 't' + (i + 1), nom: t[0], ich: t[1], qadoq: t[2], xarid: t[3], referent: t[4], markirovka: t[5],
        shtrix: '478' + pad(100000000 + i * 7919, 10).slice(-10), ikpu: '0' + pad(3004000 + i * 37, 7) + '0010010' })),
      partiyalar: [], tranzit: [], kirimlar: [], peremesheniyalar: [], pereotsenkalar: [], cheklar: [], otkazlar: [],
      bildirishnomalar: [], sanoq: { kirim: 0, perem: 0, pereots: 0, partiya: 0 },
      xodimlar: XODIMLAR.slice(),
    };

    // 1) Boshlang'ich qoldiq: 30 kun oldingi ikkita faol kirim (filiallarga tarqatilgan)
    const yaratKirim = (sana, post, shart, tovarlar, ustama) => {
      const k = { id: 'k' + (++D.sanoq.kirim), raqam: D.sanoq.kirim, tur: 'Приход', sana, filial: 'f0', ustama, chegirma: 0, post, shartnoma: shart,
        fakturaRaqam: '', fakturaSana: '', holat: 'Активированный', izoh: '', qatorlar: [], yaratildi: sana + ' 09:30' };
      tovarlar.forEach(t => {
        const qadoqSoni = 5 + Math.floor(r() * 26);
        const ch = yaxlit(t.xarid * (1 + ustama / 100));
        const oy = 3 + Math.floor(r() * 30); const m = new Date(sana + 'T00:00:00'); m.setMonth(m.getMonth() + oy); m.setDate(1);
        k.qatorlar.push({ tovar: t.id, qadoqSoni, dona: 0, qadoqdagi: t.qadoq, xaridNarx: yaxlit(t.xarid / 1.12, 1), qqs: 12, chegirma: 0,
          xaridQqs: t.xarid, xaridCheg: t.xarid, ustama, chakana: ch, seriya: 'S' + pad(Math.floor(r() * 90000) + 10000, 5), muddat: iso(m) });
      });
      D.kirimlar.push(k);
      return k;
    };
    const t = D.tovarlar;
    const k1 = yaratKirim(kunQosh(bugun, -40), 'p1', 'd1', t.slice(0, 30), 20);
    const k2 = yaratKirim(kunQosh(bugun, -25), 'p2', '', t.slice(26), 25);
    // kirim partiyalari: qoldiqning katta qismi filiallarga ko'chirilgan bo'lib turadi (tarix soddalashtirilgan)
    [k1, k2].forEach(k => k.qatorlar.forEach(q => {
      const jami = q.qadoqSoni * q.qadoqdagi;
      const ulush = [0.15, 0.1, 0.3, 0.25, 0.2];
      let qoldi = jami;
      ['f1', 'f2', 'f3', 'f4'].forEach((f, j) => { const d = Math.floor(jami * ulush[j + 1]); qoldi -= d; if (d > 0) partiyaQosh(D, q, k, f, d); });
      partiyaQosh(D, q, k, 'f0', qoldi);
    }));
    // ba'zi partiyalarning muddati yaqin (qizil ko'rinishi uchun)
    D.partiyalar.filter((_, i) => i % 17 === 3).forEach(p => { p.muddat = kunQosh(bugun, 40 + Math.floor(r() * 40)); });

    // 2) Sotuv tarixi (Главная uchun): o'tgan yil shu davr + oxirgi 120 kun
    const savdoFil = ['f2', 'f3', 'f4'];
    const chekQosh = (sana, soat, fil, kassir) => {
      const n = 1 + Math.floor(r() * 3); const qator = [];
      for (let i = 0; i < n; i++) {
        const tv = t[Math.floor(Math.pow(r(), 1.6) * t.length)];
        const ustama = 0.2 + r() * 0.08;
        const dona = tv.qadoq > 1 && r() < 0.3 ? Math.max(1, Math.floor(tv.qadoq / 2)) : tv.qadoq;
        const sum = Math.round(tv.xarid * (1 + ustama) * dona / tv.qadoq / 100) * 100;
        qator.push({ tovar: tv.id, dona, summa: sum, xarid: Math.round(tv.xarid * dona / tv.qadoq) });
      }
      D.cheklar.push({ sana, soat, filial: fil, kassir, qatorlar: qator });
    };
    const kunlar = [];
    for (let i = 120; i >= 0; i--) kunlar.push(kunQosh(bugun, -i));
    for (let i = 0; i <= 120; i++) kunlar.push(kunQosh(bugun, -365 - 60 + i));
    kunlar.forEach(sana => {
      const otganYil = sana < kunQosh(bugun, -200);
      savdoFil.forEach((fil, fi) => {
        const nCh = Math.floor((otganYil ? 9 : 14) + r() * 8 - fi * 2);
        for (let c = 0; c < nCh; c++) {
          let soat = 8 + Math.floor(r() * 14); if (r() < 0.25) soat = 17 + Math.floor(r() * 4);
          chekQosh(sana, soat, fil, ['kassir', 'farm1', 'farm2', 'farm3'][(fi + c) % 4]);
        }
        if (r() < 0.35) D.otkazlar.push({ sana, filial: fil, tovar: t[Math.floor(r() * t.length)].id, sabab: 'Нет в наличии' });
      });
    });

    // 3) Bildirishnomalar va obuna
    D.bildirishnomalar = [
      { id: 'b1', sarlavha: 'Срок действия сертификата GPP истекает', matn: 'У сотрудника farm2 (+998 90 000-00-00) осталось 4 дня. Дата окончания: ' + kunQosh(bugun, 4),
        sana: kunQosh(bugun, -1), korildi: false, qizil: true },
      { id: 'b2', sarlavha: 'Неактивированные документы', matn: 'В системе есть документы в статусе «Редактируется». Проверьте и активируйте их.', sana: kunQosh(bugun, -3), korildi: true },
    ];
    D.obuna = D.filiallar.filter(f => f.tur === 'ТТ').map((f, i) => ({ filial: f.id, tugash: kunQosh(bugun, 12 + i * 9) + ' 23:59' }));
    D.rekvizit = { nom: 'ООО «Oson Apteka»', inn: '307466926', rs: '20208000105238148001', mfo: '00440', oferta: 'KA2023' }; // «2. Уведомления» 01:21 kadridagidek
    // 4) ЭДО (Didox) kiruvchi hisob-fakturalari va Excel fayllari (A.md 04.1 J, 04.2). Nomlar fakturadagidek: katta harf, boshqacha yozilgan,
    //    ishlab chiqaruvchisiz; ba'zilari bazada yo'q (tanilmaydi). Narx — 1 qadoq QQS bilan; summa — jami.
    const edoQ = (nom, tid, soni, narx, mark) => {
      const tv = tid ? t.find(x => x.id === tid) : null;
      const q = { nom, tovar: tid || null, soni, narx, qqs: 12, seriya: 'E' + pad(Math.floor(r() * 90000) + 10000, 5), shtrix: tv ? tv.shtrix : '', ikpu: tv ? tv.ikpu : '0' + pad(3999000 + Math.floor(r() * 900), 7) + '0010010', kodlar: [] };
      if (mark) for (let i = 0; i < soni; i++) q.kodlar.push('0104780' + (tv ? tv.shtrix.slice(-9) : pad(Math.floor(r() * 1e9), 9)) + '21' + Math.random().toString(36).slice(2, 10).toUpperCase().padEnd(8, 'X'));
      return q;
    };
    D.edo = [
      { id: 'e1', holat: 'Подписан', post: 'p1', nom: 'FA-0412 от ' + kunQosh(bugun, -2), sana: kunQosh(bugun, -2), shartnoma: 'd1', qatorlar: [
        edoQ('НО-ШПА 40МГ ТАБ. №24', 't4', 5, 28900, true), edoQ('ИБУПРОФЕН 400 МГ ТАБ №20', 't2', 10, 9900, true), edoQ('СУПРАСТИН ТАБ. 25МГ №20', 't8', 4, 22100, true),
        edoQ('ОМЕПРАЗОЛ КАПС. 20 МГ №30', 't13', 6, 11300, true), edoQ('ЭНТЕРОЖЕЛЬ ПАСТА 225Г', null, 3, 64500, false), edoQ('АСКОРУТИН ТАБ №50', 't40', 10, 5400, true)] },
      { id: 'e2', holat: 'Ожидает вашей подписи', post: 'p1', nom: 'FA-0415 от ' + kunQosh(bugun, -1), sana: kunQosh(bugun, -1), shartnoma: 'd1', qatorlar: [
        edoQ('МАГНЕ В6 ТАБ. П/О №50', 't38', 3, 90100, true), edoQ('СМЕКТА ПОР. Д/ПРИГ. СУСП. ПАК. №10', 't16', 4, 40200, true), edoQ('АЦЦ 200 МГ ПОР. ПАК №20', 't21', 2, 45100, true)] },
      { id: 'e3', holat: 'Подписан', post: 'p3', nom: 'ST-2207 от ' + kunQosh(bugun, -4), sana: kunQosh(bugun, -4), shartnoma: 'd3', qatorlar: [
        edoQ('АМЛОДИПИН ТАБ 5МГ №30', 't29', 8, 12500, true), edoQ('ЛОЗАРТАН 50 МГ ТАБ. №30', 't31', 6, 19700, true), edoQ('БИСОПРОЛОЛ 5МГ №30', 't30', 5, 16900, true),
        edoQ('КАРДИОМАГНИЛ 75МГ №100', null, 4, 38800, true)] },
      { id: 'e4', holat: 'Отправлено', post: 'p2', nom: 'ML-118 от ' + kunQosh(bugun, -6), sana: kunQosh(bugun, -6), shartnoma: '', qatorlar: [edoQ('ПАРАЦЕТАМОЛ 500МГ ТАБ. №10', 't1', 20, 3300, true)] },
    ];
    D.edo.forEach(e => { e.summa = e.qatorlar.reduce((a, q) => a + q.soni * q.narx, 0); });
    // Excel fayllar: ЭДО fakturasidan olingan (sarlavhasi o'chirilgan) — ustunlar va qatorlar
    D.excel = [
      { nom: 'faktura FA-0412.xlsx', ustunlar: ['Маҳсулот номи (хизматлар)', 'Серия', 'Миқдор', 'Етказиб берувчининг ҚҚСни ҳисобга олган ҳолда қиймати'],
        qatorlar: D.edo[0].qatorlar.map(q => [q.nom, q.seriya, q.soni, q.soni * q.narx]) },
      { nom: 'faktura ST-2207 (ishlab chiqaruvchi bilan).xlsx', ustunlar: ['Наименование', 'Производитель', 'Серия', 'Количество', 'Цена с НДС', 'Срок годности'],
        qatorlar: D.edo[2].qatorlar.map((q, i) => [q.nom, q.tovar ? t.find(x => x.id === q.tovar).ich : '-', q.seriya, q.soni, q.narx, '01.0' + (3 + i) + '.2028']) },
    ];
    return D;
  }

  function partiyaQosh(D, q, k, filial, dona) {
    D.partiyalar.push({ id: 'pt' + (++D.sanoq.partiya), tovar: q.tovar, filial, dona, qadoqdagi: q.qadoqdagi, xarid: q.xaridQqs,
      chakana: q.chakana, seriya: q.seriya, muddat: q.muddat, kirim: k.id, kirimSana: k.sana });
  }

  // narxni 100 so'mgacha yaxlitlash (yoki berilgan qadam)
  function yaxlit(x, qadam = 100) { return Math.round(x / qadam) * qadam; }

  const KALIT = 'oson-admin-sim-v2';
  function saqla(D) { try { localStorage.setItem(KALIT, JSON.stringify(D)); } catch (e) {} }
  function ol() { try { const s = localStorage.getItem(KALIT); if (s) { const D = JSON.parse(s); if (D.versiya === 2) return D; } } catch (e) {} return null; }
  function tozala() { try { localStorage.removeItem(KALIT); } catch (e) {} }

  window.AdminData = { yangi, saqla, ol, tozala, yaxlit, kunQosh, iso, partiyaQosh };
})();
