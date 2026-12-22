// Admin simulyatsiyasi — 4-modul «Отчеты» (4.2–4.5): «Основной | Дополнительный отчет», «1. Текущие остатки», «2. Остатки на дату», «3. Остатки по товарам»,
//   «5. Детализация», «6. Продажа за период по партии», «7. Общий отчет по продажам», «18. Сводный отчет по наименованию», «22. Отчёт о доходах и расходах» (4.4, 4.5).
// Etalon (haqiqiy Admin 1.1.7, 1366×768 @2x): oson-kassa-kurs/admin/etalon/a4-otchety*.png, a4-dop-*.png, a4-r01..r03.png, a3-ostatki*.png (+ dom/*.html — matn, ustunlar, maydonlar).
// O'lcham: nusxa kanvasi 2048 px (asl 2560×1440, 125%) — etalon ekran o'lchamlari ×0,82 (CSS px) ga keltirilgan, shu nusxaning boshqa oynalari bilan bir xil masshtab.
// admin-ehtiyoj.js dagi 'otchet' va admin-spisanie.js dagi 'otchet-ostatki' ni ALMASHTIRADI (shu fayl ulangan sahifalarda) — 3-modul darslari bu faylni ulamaydi.
// Mazmun: oson-kassa-kurs/admin/qismlar/D.md → 0, 1 (1–3), 2.
// ETALONSIZ (D.md bo'yicha, ko'rinishi nusxaning umumiy uslubida): «2. Отчеты о продажах» ichidagi bandlar (D.md 2.2, prodakshn tartibi) va ularning filtri;
//   «Допродажи…», «Локальные штрих коды…», «Остатки товаров на дату…» filtri; «Состояние» ochilgan ro'yxati; «Настройки таблицы»;
//   «i» va «Подробнее» — 03.12 etalon bo'yicha to'liq ekranli oyna (a4-r01-info, a4-r01-podrobnee); «i» ichidagi harakatlar — namuna.
//   «Остатки на дату» va «Остатки по товарам» filtrlari; «По филиалам» ustunlari.
// Namuna ma'lumot (faqat hisobotlarda, D ga yozilmaydi): HB_QOSH partiyalari (4.3: Лозартан 4 уп × 20 000 = 80 000; zarar, muddati o'tgan, oy ichida o'tadigan,
//   referentdan yuqori), bron (Исходящее перемещение, Редактируется) va «В пути» namunalari.
// Video uchun: A.hbOtchet = { tab(n), guruh(n), band(g, n) }, A.ost = { filtr(), F, jadval, qator(n), pod(n), info(n), soz() }, A.ostQidir(v), A.ostSur(nom),
//   A.nd = { sana(iso), filtr() }, A.pt = { tanla(n), tab(nom) }; 4.4/4.5: A.sv, A.pp, A.dt, A.sd, A.dr (filtr, jadval, qator, th, ustun, F).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return (r < 0 && a === '-0' ? '-0' : a).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const FORMA = n => /спрей/i.test(n) ? 'спрей' : /капли/i.test(n) ? 'капли' : /сироп|мл\b/i.test(n) ? 'раствор' : /гель|мазь|г\b/i.test(n) ? 'гель' : /пак/i.test(n) ? 'порошок' : /№/.test(n) ? 'таблетки' : 'штука';
  const KAT = nom => /Амоксициллин|Азитромицин|Цефтриаксон|Аспирин Кардио/.test(nom || '') ? 'Rx (Рецептурные)' : 'OTC (Безрецептурные)';
  const USL = 'При температуре не выше +25°С.';
  const OCH = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const CHEV = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const TRI = '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#616161"/></svg>';
  const KAL = '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#616161" d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V10h14zm0-12H5V6h14z"/></svg>';
  const LUP = '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#616161" d="M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5-1.5 1.5-5-5v-.79l-.27-.27A6.52 6.52 0 0 1 9.5 16 6.5 6.5 0 0 1 3 9.5 6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14 14 12 14 9.5 12 5 9.5 5z"/></svg>';
  const SYNC = '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#fff" d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>';
  const LIST = c => `<svg width="18" height="18" viewBox="0 0 24 24"><path fill="${c}" d="M3 3h2v18H3zm4 2h14v2H7zm0 4h14v2H7zm0 4h14v2H7zm0 4h14v2H7z"/></svg>`;
  const GEAR = AdminSim.GEAR3 || '';
  const IBTN = '<span class="hb-i">i</span>';
  const PENS = c => `<svg class="hb-pen" viewBox="0 0 24 24" width="17" height="17"><path fill="${c}" d="M20.7 7.04c.39-.39.39-1.04 0-1.41l-2.34-2.34c-.37-.39-1.02-.39-1.41 0l-1.84 1.83 3.75 3.75M3 17.25V21h3.75L17.81 9.93l-3.75-3.75z"/></svg>`;
  const CB = '<span class="hb-cb"></span>';
  const PG = '<span class="hb-pg"><i>|‹</i><i>‹</i><input value="1"><i>›</i><i>›|</i></span>';

  // «Основной отчет» ro'yxati (etalon a4-otchety, 1.1.7 — 30 band; admin-ehtiyoj.js dagi bilan bir xil)
  const ASOSIY = ['Текущие остатки', 'Остатки на дату', 'Остатки по товарам', 'Отчет по кассирам', 'Детализация', 'Продажа за период по партии', 'Общий отчет по продажам',
    'Материальный отчет по партии', 'Материальный отчет по наименованию', 'Потребность', 'ABCDE-XYZ', 'ABCDE-XYZ по группе товаров', 'Отчет для представителя',
    'Отчет для представителя на дату поставки', 'Отчет для представителя по наименованию', 'Денежный поток филиалов', 'Потребность по минимальной остатки',
    'Сводный отчет по наименованию', 'Сводный отчет по наименованию c учетом Отказы', 'Ключевые показатели аптек', 'Продажа с маркировкой', 'Отчёт о доходах и расходах',
    'Оперативный отчет по ключевым показателях', 'Уровень сервиса матрицы', 'Контроль потерь при снижении референтных цен (01.03.2026 СТАРЫЙ)',
    'Контроль потерь при снижении референтных цен (01.09.2026 НОВЫЙ)', 'Контроль потерь при снижении референтных цен (Сводный по сети, 01.09.2026 НОВЫЙ)',
    'Сравнение аптек по ключевым показателям', 'Отчет продаж по страховым компаниям', 'Контроль рисков списания товаров по срокам годности'];
  const OCH_ASOSIY = { 1: 'otchet-ostatki', 2: 'otchet-nadatu', 3: 'otchet-potovar', 5: 'otchet-detal', 6: 'otchet-partiya', 7: 'otchet-savdo', 18: 'otchet-svod', 22: 'otchet-doxod' };

  // «Дополнительный отчет» (etalon a4-otchety-dop: 1-guruh 9 band; 2-guruh — D.md 2.2, ETALONSIZ). Filtr maydonlari — dom/a4-dop-*-filtr.html
  // maydon: [tur, yorliq, variantlar|izoh] — d: sana, m: ko'p tanlov, s: bitta tanlov, c: belgi, x: izoh matni
  const OBOR_IZOH = 'Оборачиваемость товара — это коэффициент, показывающий количество циклов полного обновления складских остатков за определённый период. Показатель используется для оценки эффективности складской и закупочной политики, выявления медленно реализуемых товаров и оптимизации товарного оборота.';
  const obor = svod => [['d', 'Дата с', svod ? 'oyBosh' : ''], ['d', 'Дата по', svod ? 'oyOxir' : ''], ['m', 'Филиалы', 'fil'], ['m', 'Наименование', 'tov'], ['m', 'Производитель', 'ich'],
    ['m', 'Бренд', []], ['m', 'Категория', 'kat']].concat(svod ? [] : [['c', 'По упаковки']]).concat([['s', 'Оборачиваемость, больше', ['30', '45', '60', '90']],
    ['s', 'Дни без продаж, больше', ['30', '60', '90', '180']], ['c', 'Показать только с продажами'], ['x', OBOR_IZOH]]);
  const DOP = [
    { nom: 'Аналитика склада', bandlar: [
      ['Оборачиваемость', obor(false)], ['Оборачиваемость сводный', obor(true)],
      ['Допродажи по наименование', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['d', 'Период сравнения, Дата с', ''], ['d', 'Период сравнения, Дата по', ''], ['m', 'Филиалы', 'fil'], ['m', 'Основной товар', 'tov'], ['m', 'Дополнительный товар', 'tov'], ['m', 'Сотрудник', 'xod']]],
      ['Допродажи по группе', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['d', 'Период сравнения, Дата с', ''], ['d', 'Период сравнения, Дата по', ''], ['m', 'Филиалы', 'fil'], ['m', 'Основная группа', []], ['m', 'Сотрудник', 'xod']]],
      ['Товары в пути по наименование', [['m', 'Филиалы', 'fil'], ['x', 'Товары в пути по наименование']]],
      ['Товары в пути по партии', [['m', 'Филиалы', 'fil'], ['x', 'Товары в пути по партии']]],
      ['Отчет по приходам в разрезе партий', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['s', 'Статус документа', ['Активный', 'Редактируется']], ['x', '-']]],
      ['Локальные штрих коды по филиалам', [['m', 'Филиалы', 'fil']]],
      ['Остатки товаров на дату с данными поставки', [['d', 'На дату', 'bugun'], ['m', 'Филиалы', 'fil'], ['m', 'Наименование', 'tov']]]] },
    { nom: 'Отчеты о продажах', bandlar: [
      ['Потери продаж', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['m', 'Филиалы', 'fil'], ['m', 'Товар', 'tov']]],
      ['Отчет по клиентам', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['s', 'Пол', ['Мужской', 'Женский']]]],
      ['Отчет по операциям с товарами приход и реализация', [['d', 'Дата с', 'oyBosh'], ['d', 'Дата по', 'oyOxir'], ['s', 'Тип', ['Продажа', 'Возврат']], ['m', 'Филиалы', 'fil'], ['s', 'Док. номер прихода', []]]]] },
  ];

  const css = document.createElement('style');
  css.textContent = `
.ad .hb-w { position:absolute; inset:0; overflow:auto; padding:10px 14px; }
/* «Отчеты» ro'yxati — etalon a4-otchety ×0,8 (shrift 10,3 px qalin, yorliqlar 10,5 px, harf oralig'i 1 px) */
.ad .ot-w { padding:8px 8px 10px 8px; }
.ad .ot-tabs { margin:0 0 0 0; height:38px; }
.ad .ot-tabs span { padding:13px 14px 0; font-size:10.5px; letter-spacing:1px; color:#666; }
.ad .ot-tabs span.on { color:#3873D3; border-bottom:2px solid #3873D3; }
.ad .ot-r { font-size:10.3px; padding:0 14px 0 4px; color:#202020; border-top-color:#E0E0E0; }
.ad .ot-r b { font-weight:700; }
.ad .hb-ls { background:#fff; padding:6px 8px 6px; }
.ad .hb-gh { height:43px; display:flex; align-items:center; padding:0 18px 0 2px; font-size:10.5px; font-weight:700; color:#1F2937; cursor:pointer; border-radius:3px; }
.ad .hb-gh:hover, .ad .hb-gh.foc { background:#F5F5F5; }
.ad .hb-gh .cv { margin-left:auto; line-height:0; color:#424242; }
.ad .hb-g.op .hb-gh { color:#3873D3; background:transparent; border-bottom:1px solid #E0E0E0; border-radius:0; }
.ad .hb-g.op .hb-gh .cv { transform:rotate(180deg); color:#3873D3; }
.ad .hb-it { display:none; margin-left:18px; }
.ad .hb-g.op .hb-it { display:block; }
.ad .hb-b { height:40px; display:flex; align-items:center; padding:0 14px 0 7px; border-bottom:1px solid #E0E0E0; font-size:10.3px; font-weight:700; color:#202020; cursor:pointer; }
.ad .hb-b:hover { background:#F5F5F5; } .ad .hb-b.on { background:#DDE7F6; color:#3873D3; } .ad .hb-b.on svg { stroke:#3873D3; }
.ad .hb-b .o { margin-left:auto; line-height:0; }
/* asboblar (etalon a4-r01 / a3-ostatki): Действия (kulrang, nofaol) · Поиск (F2) · ⟳ · Фильтр (qizil nuqta) · Экспорт EXCEL */
.ad .hb-dey { height:32px; padding:0 8px 0 10px; border-radius:3px; background:#D5D8DC; color:#9EA4AB; font-size:12px; letter-spacing:.6px; display:inline-flex; align-items:center; gap:4px; cursor:default; }
.ad .hb-dey svg path { fill:#9EA4AB; }
.ad .hb-q { width:208px; height:32px; border:1px solid #A9AEB5; border-radius:3px; display:flex; align-items:center; padding:0 9px; gap:6px; background:#fff; }
.ad .hb-q input { border:none; outline:none; flex:1; font-size:12.5px; background:transparent; min-width:0; }
.ad .hb-q input::placeholder { color:#757575; }
.ad .hb-sy { width:32px; height:32px; border-radius:3px; background:#6CA4FF; display:grid; place-items:center; cursor:pointer; }
.ad .hb-sy.tq { background:#2F6BCE; }
.ad .hb-ft { position:relative; height:32px; padding:0 14px; border-radius:3px; background:#fff; color:#1F2937; font-size:12px; letter-spacing:.6px; display:inline-flex; align-items:center; cursor:pointer; }
.ad .hb-ft .dt { position:absolute; right:2px; top:2px; width:7px; height:7px; border-radius:50%; background:#E5484D; }
.ad .hb-ex { height:32px; padding:0 14px; border:1px solid #9EA4AB; border-radius:3px; background:#F2F6FA; color:#1F2937; font-size:12px; letter-spacing:.8px; display:inline-flex; align-items:center; cursor:pointer; white-space:nowrap; }
.ad .hb-ob { height:32px; padding:0 18px; border-radius:3px; background:#6CA4FF; color:#fff; font-size:12px; letter-spacing:.8px; display:inline-flex; align-items:center; cursor:pointer; }
.ad .hb-ls2 { width:28px; height:28px; border-radius:3px; background:#DADDE1; display:grid; place-items:center; cursor:pointer; }
.ad .hb-sana { position:relative; width:108px; height:32px; border:2px solid #2F6BCE; border-radius:3px; display:flex; align-items:center; padding:0 6px 0 8px; background:#fff; }
.ad .hb-sana label { position:absolute; left:6px; top:-8px; font-size:9.5px; color:#2F6BCE; background:#fff; padding:0 2px; line-height:12px; }
.ad .hb-sana input { border:none; outline:none; width:100%; font-size:12.5px; background:transparent; }
/* jadval */
.ad .hb-tb { position:absolute; inset:6px 6px 6px 6px; background:#fff; display:flex; flex-direction:column; border:1px solid #E6E8EB; }
.ad .hb-tb .tw { flex:1; overflow:auto; }
.ad table.hb { border-collapse:separate; border-spacing:0; width:max-content; min-width:100%; font-size:12.5px; color:#202020; table-layout:fixed; }
.ad table.hb th { position:sticky; top:0; z-index:2; background:#fff; color:#666; font-weight:700; font-size:10.5px; text-align:left; padding:0 4px; height:29px; line-height:1.25; vertical-align:middle;
  border-bottom:1px solid #E0E0E0; border-right:1px solid #E0E0E0; white-space:normal; overflow:hidden; }
.ad table.hb th.so { color:#111; } .ad table.hb th .sa { float:right; font-size:11px; color:#111; font-weight:700; margin-top:-8px; }
.ad table.hb th .sa sup { font-size:8px; margin-left:2px; }
.ad table.hb td { padding:2px 4px; height:29px; box-sizing:border-box; border-bottom:1px solid #E0E0E0; border-right:1px solid #E0E0E0; white-space:nowrap; overflow:hidden; text-overflow:clip; background:#fff; line-height:1.4; }
.ad table.hb td.nm { white-space:normal; }
.ad table.hb td.n, .ad table.hb th.n { text-align:right; }
.ad table.hb td.c, .ad table.hb th.c { text-align:center; padding:0; }
.ad table.hb tr.r { cursor:pointer; }
.ad table.hb tr.r:hover td { background:#EEEEEE; }
.ad table.hb tr.sel td { background:#E1EFFF; }
.ad table.hb tr.jm td { position:sticky; bottom:0; z-index:1; background:#F8F8F8; font-weight:700; height:20px; border-top:1px solid #E0E0E0; }
.ad table.hb .stk { position:sticky; right:0; z-index:1; border-left:1px solid #E0E0E0; }
.ad table.hb th.stk { z-index:3; text-align:center; }
.ad table.hb tr.jm td.stk { z-index:2; }
.ad table.hb td.stk { text-align:right; padding-right:8px; }
.ad table.hb .em { text-align:center; color:#9AA3AF; padding:10px; white-space:normal; }
/* galochka — asl Admin (Vuetify v-checkbox, etalon dom/a4-r06-filtr): bo'sh — mdi-checkbox-blank-outline (#757575), belgilangan — mdi-checkbox-marked: KO'K kvadrat + oq galochka (#3873D3) */
.ad .hb-cb { display:inline-block; width:15px; height:15px; border:0; border-radius:0; vertical-align:middle; cursor:pointer; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='3 3 18 18'%3E%3Cpath fill='%23757575' d='M19,3H5C3.89,3 3,3.89 3,5V19C3,20.1 3.9,21 5,21H19C20.1,21 21,20.1 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z'/%3E%3C/svg%3E") center/100% 100% no-repeat; }
.ad .hb-cb.on { background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='3 3 18 18'%3E%3Cpath fill='%233873D3' d='M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19C3,20.1 3.9,21 5,21H19C20.1,21 21,20.1 21,19V5C21,3.89 20.1,3 19,3Z'/%3E%3C/svg%3E"); box-shadow:none; }
.ad .hb-i { display:inline-block; width:18px; text-align:center; font:italic 700 15px Georgia,serif; color:#202020; cursor:pointer; vertical-align:middle; }
.ad .hb-pen { vertical-align:middle; margin-left:9px; cursor:pointer; }
.ad .hb-pod { color:#3880DE; cursor:pointer; margin-right:12px; font-size:12.5px; }
.ad .hb-gear { cursor:pointer; line-height:0; display:inline-block; vertical-align:middle; }
.ad .hb-tb .ft { height:34px; flex:none; display:flex; align-items:center; justify-content:flex-end; gap:12px; padding:0 14px; font-size:10.5px; color:#333; border-top:1px solid #EEF0F3; }
.ad .hb-sel { position:relative; width:60px; height:20px; border:1px solid #9E9E9E; border-radius:3px; display:inline-flex; align-items:center; padding:0 6px; font-size:10.5px; cursor:pointer; }
.ad .hb-sel svg { position:absolute; right:6px; top:5px; }
.ad .hb-sel select { position:absolute; inset:0; opacity:0; cursor:pointer; }
.ad .hb-pg { display:inline-flex; align-items:center; gap:12px; color:#757575; font-size:12px; } .ad .hb-pg i { font-style:normal; letter-spacing:-1px; }
.ad .hb-pg input { width:48px; height:18px; border:1px solid #DADDE1; border-radius:3px; text-align:right; font-size:10.5px; padding:0 4px; }
/* filtr oynasi (etalon a3-ostatki-filtr, a4-dop-*-filtr) */
.ad .md.hb-md { border-radius:5px; max-height:930px; }
.ad .md.hb-md .mh { height:56px; padding:6px 18px 0 20px; font-size:16.5px; color:#1F2937; flex:none; }
.ad .md.hb-md .mh small { font-size:13.5px; margin-left:6px; }
.ad .md.hb-md .mh .x { width:31px; height:31px; border-color:#5C6582; }
.ad .md.hb-md .mb { padding:2px 20px 10px; overflow:auto; }
.ad .md.hb-md .mf { padding:10px 20px 20px; gap:13px; flex:none; }
.ad .md.hb-md .mf .btn { min-width:0; height:27px; font-size:12.5px; font-weight:500; }
.ad .md.hb-md .mf .btn:not(.rd) { background:#2F6BCE; }
.ad .md.hb-dmd .mf { flex-direction:column; gap:10px; padding:34px 20px 18px; }
.ad .md.hb-dmd .mf .btn { width:100%; height:29px; background:#3271D2 !important; letter-spacing:.8px; font-size:12px; font-weight:400; box-shadow:0 2px 3px rgba(0,0,0,.2); }
.ad .hb-fl { margin-bottom:10px; position:relative; }
.ad .hb-fl > label { display:block; font-size:11.5px; color:#616161; margin:0 0 6px; }
.ad .hb-in { position:relative; height:32px; border:1px solid #9E9E9E; border-radius:3px; display:flex; align-items:center; padding:0 34px 0 9px; font-size:12.5px; color:#1F2937; background:#fff; cursor:pointer; }
.ad .hb-in input { border:none; outline:none; width:100%; font-size:12.5px; background:transparent; color:#1F2937; }
.ad .hb-in.fk { border:2px solid #2F6BCE; padding-left:8px; }
.ad .hb-in .ic { position:absolute; right:10px; top:50%; transform:translateY(-50%); line-height:0; }
.ad .hb-in.fk .ic.tr { transform:translateY(-50%) rotate(180deg); }
.ad .hb-in .tx { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; flex:1; }
.ad .hb-bug { position:absolute; right:0; bottom:-17px; font-size:12px; color:#3880DE; cursor:pointer; }
.ad .hb-2 { display:flex; gap:7px; } .ad .hb-2 > * { flex:1; }
.ad .hb-2.bg { margin-bottom:26px; }
.ad .hb-dd { display:none; position:absolute; left:0; right:0; top:calc(100% + 1px); max-height:244px; overflow:auto; background:#fff; box-shadow:0 5px 14px rgba(0,0,0,.25); z-index:5; }
.ad .hb-fl.op .hb-dd { display:block; }
.ad .hb-dr { height:42px; display:flex; align-items:center; gap:34px; padding:0 0 0 15px; font-size:11.5px; color:#1F2937; cursor:pointer; user-select:none; }
.ad .hb-dr:hover { background:#F5F5F5; } .ad .hb-dr.on { background:#E8F0FD; color:#2F6BCE; }
.ad .hb-dr .hb-cb { width:14px; height:14px; }
.ad .hb-dr.yak { gap:0; padding-left:15px; }
.ad .hb-ck { display:flex; align-items:center; gap:14px; margin:12px 0 12px 4px; font-size:12.5px; color:#1F2937; cursor:pointer; user-select:none; }
.ad .hb-hint { font-size:10.5px; color:#757575; margin:4px 0 0 2px; }
.ad .hb-izoh { font-size:12px; color:#424242; line-height:1.5; margin:4px 0 4px; }
.ad .hb-izoh.qs { display:inline-block; background:#F2F2F2; padding:0 2px; }
.ad .hb-chip { display:inline-flex; align-items:center; height:20px; padding:0 8px; margin:0 4px 0 0; border-radius:10px; background:#E0E0E0; font-size:11px; }
/* «Остатки по товарам» — ikki panel */
.ad .hb-pan { position:absolute; top:6px; bottom:6px; display:flex; flex-direction:column; }
.ad .hb-pan .hb-tb { position:relative; inset:auto; flex:1; min-height:0; }
.ad .hb-tl { height:42px; flex:none; display:flex; align-items:center; gap:8px; padding:0 0 6px; }
.ad .hb-tabs { display:flex; height:36px; align-self:flex-end; }
.ad .hb-tabs span { padding:10px 12px 0; font-size:12.5px; letter-spacing:.8px; color:#666; cursor:pointer; }
.ad .hb-tabs span.on { color:#1F2937; border-bottom:2px solid #2F6BCE; }
/* «Информация», «Настройки таблицы» */
.ad .md.hb-info .mb { padding:0 14px 14px; }
.ad .hb-inf-h { display:flex; gap:28px; font-size:12px; color:#424242; margin:2px 0 10px; } .ad .hb-inf-h b { color:#1F2937; }
/* to'liq ekranli oyna (v-dialog--fullscreen): «i» (etalon a4-r01-info) va «Подробнее» (a4-r01-podrobnee) */
.ad .ov.hb-fov { background:transparent; }
.ad .hb-fs { position:absolute; inset:0; background:#fff; display:flex; flex-direction:column; z-index:1; }
.ad .hb-fs .fh { height:48px; flex:none; display:flex; align-items:center; gap:10px; padding:0 14px 0 22px; }
.ad .hb-fs .fh .tt { flex:1; font-size:17px; color:#1F2937; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ad .hb-fs .fb { position:relative; flex:1; min-height:0; margin:0 12px 12px; border:1px solid #E6E8EB; display:flex; flex-direction:column; }
.ad .hb-fs .fb .tw { flex:1; overflow:auto; }
.ad .hb-fs .ob { width:34px; height:34px; border:1px solid #6B7280; border-radius:4px; display:grid; place-items:center; position:relative; cursor:pointer; background:#fff; }
.ad .hb-fs .ob .dt { position:absolute; right:3px; top:3px; width:7px; height:7px; border-radius:50%; background:#E5484D; }
.ad .hb-fs .obt { height:34px; padding:0 14px; border:1px solid #6B7280; border-radius:4px; display:inline-flex; align-items:center; font-size:12.5px; letter-spacing:.4px; color:#1F2937; cursor:pointer; }
.ad .hb-fs .hb-sy { width:34px; height:34px; }
.ad table.hb tr.ch td { background:#F2F2F2; }
.ad table.hb td .hb-st { display:inline-block; vertical-align:middle; line-height:0; }
.ad .hb-fs .ft { height:34px; flex:none; display:flex; align-items:center; justify-content:flex-end; gap:12px; padding:0 14px; font-size:10.5px; color:#333; border-top:1px solid #EEF0F3; }`;
  document.head.appendChild(css);

  // ---------------- umumiy ----------------
  // o'quvchi rejimi (window.SIM_TALABA): 4.4, 4.5, 4.7–4.9, 4.15, 4.16 hisobotlari namunasiz — faqat A.D dagi haqiqiy hujjat va cheklardan; video rejimida namuna qoladi
  const TL = () => window.SIM_TALABA === true;
  // o'quvchi rejimida filtrlar A.D.sim.hb da turadi (D bilan saqlanadi, sahifa qayta ochilganda tiklanadi); holat filtrlari — A.D.sim.hb._qoy (hbQoy kabi)
  const S0 = A => A.hb || (A.hb = hbOl(A));
  function hbOl(A) {
    const S = hbYangi(A), sim = TL() && A.D.sim; if (!sim) return S;
    const s = sim.hb || {};
    Object.keys(s).forEach(k => { if (k === '_qoy') return; const v = s[k]; S[k] = S[k] && v && typeof S[k] === 'object' && !Array.isArray(S[k]) ? Object.assign(S[k], v) : v; });
    Object.entries(s._qoy || {}).forEach(([k, o]) => { if (S[k] && typeof S[k] === 'object') Object.assign(S[k], o); else (S._qoy = S._qoy || {})[k] = o; });
    sim.hb = S; return S;
  }
  const hbYangi = A => ({ tab: 'osn', ochiq: {}, strok: 50, yashir: {},
    ost: { dan: '', po: '', fil: [], ich: [], post: [], holat: '', manba: 'Все', kat: [], usl: '', sablon: '', osonId: [], ikpu: false, mxik: '', mx0: false, q: '', tanl: {}, sel: null, sort: 'nom' },
    nd: { sana: A.D.bugun, fil: [], q: '' }, pt: { fil: [], ich: [], post: [], muddat: '', yoq: false, guruh: false, q: '', sel: 0, tab: 'par' } });
  const T = (A, p) => A.tovar(p.tovar);
  const pnum = p => /^ptx/.test(p.id) ? 410 + parseInt(p.id.slice(3)) : 100 + parseInt(String(p.id).replace(/\D/g, '') || 0);
  const oid = id => dot(120000 + parseInt(String(id).slice(1)) * 37, 0);
  const upQ = p => p.dona / (p.qadoqdagi || 1);
  const upT = (n, qd, sht) => { const u = Math.floor(n / qd), s = n - u * qd; return sht ? `${u} уп. ${s} шт.` : `${u} уп${s ? '. ' + s + ' шт.' : ''}`; };
  const nats = p => p.xarid ? (p.chakana / p.xarid - 1) * 100 : 0;
  const kp = (A, p) => A.D.kirimlar.find(k => k.id === p.kirim) || {};
  const kq = (A, p) => { const q = (kp(A, p).qatorlar || []).find(z => z.tovar === p.tovar); return q ? q.qadoqSoni : (p.kelgan || ''); };
  const maml = ich => (AdminSim.MAML || {})[ich] || '';

  // namuna partiyalar (faqat hisobotlarda): 4.3 misoli va «Состояние» holatlari
  function qosh(A) {
    const { D } = A; const kq = AdminData.kunQosh;
    const kir = tovar => D.kirimlar.find(k => (k.qatorlar || []).some(q => q.tovar === tovar)) || D.kirimlar[0] || {};   // tovar qaysi kirimdan kelgan bo'lsa — o'sha yetkazib beruvchi
    const mk = (n, tovar, filial, qadoq, xarid, chakana, muddat, seriya) => { const t = A.tovar(tovar); const qd = t.qadoq || 1; const k1 = kir(tovar);
      return { id: 'ptx' + n, tovar, filial, dona: qadoq * qd, qadoqdagi: qd, xarid, chakana, seriya, muddat, kirim: k1.id, kirimSana: k1.sana, kelgan: qadoq, namuna: true }; };
    return [
      mk(1, 't31', 'f2', 4, 20000, 24000, '2028-03-01', 'L77120'),                 // Лозартан: 4 уп × 20 000 = 80 000; sotish narxi referentdan (25 000) past
      mk(2, 't8', 'f2', 3, 21800, 21000, '2027-09-01', 'SU3311'),                  // Супрастин: sotish narxi xariddan past — zararga
      mk(3, 't3', 'f3', 5, 2900, 3500, kq(D.bugun, -12), 'C40512'),                // Цитрамон: muddati o'tgan
      mk(4, 't4', 'f2', 2, 28500, 35600, kq(D.bugun, 18), 'N20419'),               // Но-шпа: bir oy ichida muddati o'tadi
      mk(5, 't25', 'f4', 2, 48300, 64000, '2027-11-01', 'O11872'),                 // Отривин: referentdan (61 900) yuqori
    ];
  }
  // 3.3 (vozvrat-post-dars) eski kirish: A.ostSoz = { filial, q } — namuna qatorlarsiz (3-modul videosi o'zgarmasin)
  const partiyalar = A => (A._hbP || (A._hbP = qosh(A))) && A.D.partiyalar.filter(p => p.dona > 0).concat(S0(A).eski ? [] : A._hbP);
  // bron: tahrirlanayotgan chiquvchi hujjatlar (AdminSim.bronlar) + namuna «Исходящее перемещение» (Редактируется)
  function bronlar(A) {
    const r = []; if (AdminSim.bronlar) A.D.filiallar.forEach(f => { try { r.push(...AdminSim.bronlar(A, f.id)); } catch (e) {} });
    const ps = partiyalar(A);
    const nam = [['t2', 'f2', 2, 14], ['t1', 'f2', 1, 14], ['t31', 'f2', 1, 14]];   // Ибупрофен 2 уп, Парацетамол 1 уп, Лозартан 1 уп (namuna partiyasi — 4.3 t8–t10 bitta qatorda) — Аптека №1 → Аптека №2
    if (!S0(A).eski) nam.forEach(([t, f, u, raqam]) => { const p = ps.find(x => x.namuna && x.tovar === t && x.filial === f) || ps.find(x => x.tovar === t && x.filial === f); if (p) r.push({ p, tur: 'Исходящее перемещение', raqam, sana: AdminData.kunQosh(A.D.bugun, -1), dona: u * (p.qadoqdagi || 1), x: {}, namuna: true }); });
    return r;
  }
  const bronDona = (A, p) => bronlar(A).filter(b => b.p === p || b.p.id === p.id).reduce((s, b) => s + b.dona, 0);
  // «В пути»: yuborilgan, qabul qilinmagan (D.tranzit) + namuna (o'quvchi rejimida — faqat D.tranzit)
  function yolda(A) {
    const r = (A.D.tranzit || []).map(t => ({ tovar: t.tovar, filial: t.filial, dona: t.dona }));
    if (!TL()) r.push({ tovar: 't2', filial: 'f3', dona: 3 * 20 }, { tovar: 't13', filial: 'f4', dona: 2 * 30 });
    return r;
  }

  // ko'p/bitta tanlovli maydon (etalon a3-ostatki-filtr-filial: belgi + nom, 42 px qator)
  function tanlov(A, lbl, royxat, tanl, o = {}) {
    const { h } = A; const fl = h('div', 'hb-fl'); fl.innerHTML = `<label>${A.esc(lbl)}</label>`;
    const inp = h('div', 'hb-in', `<span class="tx"></span><span class="ic tr">${TRI}</span>`); const dd = h('div', 'hb-dd');
    const multi = o.multi !== false;
    const rows = royxat.map(([id, nom]) => { const r = h('div', 'hb-dr' + (multi ? '' : ' yak'), (multi ? CB : '') + `<span>${A.esc(nom)}</span>`); r.dataset.id = id;
      r.onclick = e => { e.stopPropagation(); if (multi) { tanl.has(id) ? tanl.delete(id) : tanl.add(id); } else { tanl.clear(); tanl.add(id); och(false); } yangi(); o.ozgar && o.ozgar(); }; dd.appendChild(r); return r; });
    if (!royxat.length) dd.appendChild(h('div', 'hb-dr yak', '<span style="color:#9E9E9E">' + (o.bosh || 'Нет данных') + '</span>'));
    let hm = null;
    if (window.SIM_ASL && multi && royxat.length && /^Филиал(ы|\(ы\))?$/.test(lbl) && o.hamma !== false) { hm = h('div', 'hb-ck asl-hm', CB + '<span>Выбрать все филиалы</span>');
      hm.onclick = e => { e.stopPropagation(); const bor = tanl.size === royxat.length; tanl.clear(); if (!bor) royxat.forEach(([id]) => tanl.add(id)); yangi(); o.ozgar && o.ozgar(); }; fl.appendChild(hm); }
    fl.append(inp, dd);
    function yangi() { if (hm) hm.querySelector('.hb-cb').classList.toggle('on', tanl.size === royxat.length);
      inp.querySelector('.tx').textContent = royxat.filter(([id]) => tanl.has(id)).map(([, n]) => n).join(', ');
      // o.ph — bo'sh bo'lsa kulrang matn («Все»); o.tozala — tanlangan bo'lsa ko'k ✕ (etalon: PM videosi 2026-11-19, «Источник МХИК»)
      if (o.ph && !tanl.size) inp.querySelector('.tx').innerHTML = `<span style="color:#9E9E9E">${A.esc(o.ph)}</span>`;
      if (o.tozala) { let x = inp.querySelector('.hb-tz'); if (!x) { x = h('span', 'hb-tz', '<svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#2F6BCE"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.4"/></svg>');
        x.style.cssText = 'position:absolute;right:30px;top:50%;transform:translateY(-50%);line-height:0;cursor:pointer'; x.onclick = e => { e.stopPropagation(); tanl.clear(); yangi(); o.ozgar && o.ozgar(); }; inp.appendChild(x); } x.style.display = tanl.size ? '' : 'none'; }
      rows.forEach(r => { const on = tanl.has(r.dataset.id); r.classList.toggle('on', on); const c = r.querySelector('.hb-cb'); if (c) c.classList.toggle('on', on); }); }
    const och = v => { const op = v ?? !fl.classList.contains('op'); fl.parentNode && fl.parentNode.querySelectorAll('.hb-fl.op').forEach(x => { if (x !== fl) { x.classList.remove('op'); x.querySelector('.hb-in').classList.remove('fk'); } });
      fl.classList.toggle('op', op); inp.classList.toggle('fk', op); };
    inp.onclick = e => { e.stopPropagation(); och(); };
    yangi();
    return Object.assign(fl, { och, yangi, qator: id => rows.find(r => r.dataset.id === id), tanla: ids => { tanl.clear(); [].concat(ids).forEach(i => tanl.add(i)); yangi(); o.ozgar && o.ozgar(); } });
  }
  function sanaF(A, lbl, iso, o = {}) {
    const { h } = A; const fl = h('div', 'hb-fl'); fl.innerHTML = `<label>${A.esc(lbl)}</label>`;
    const inp = h('div', 'hb-in', `<input placeholder="${o.ph || ''}"><span class="ic">${KAL}</span>`); fl.appendChild(inp);
    const i = inp.querySelector('input'); fl.iso = iso || ''; i.value = iso ? A.sana(iso) : '';
    i.onfocus = () => { inp.classList.add('fk'); if (!i.value) i.placeholder = 'дд.мм.гггг'; }; i.onblur = () => { inp.classList.remove('fk'); i.placeholder = ''; const m = i.value.match(/^(\d\d)\.(\d\d)\.(\d{4})$/); fl.iso = m ? `${m[3]}-${m[2]}-${m[1]}` : ''; };
    fl.qoy = v => { fl.iso = v || ''; i.value = v ? A.sana(v) : ''; };
    if (o.bugun) { const b = h('span', 'hb-bug', 'Сегодня'); b.onclick = () => fl.qoy(A.D.bugun); fl.appendChild(b); }
    return fl;
  }
  const belgiF = (A, matn, on) => { const l = A.h('div', 'hb-ck', `${CB}<span>${A.esc(matn)}</span>`); const c = l.querySelector('.hb-cb'); l.on = !!on; c.classList.toggle('on', l.on); l.onclick = () => { l.on = !l.on; c.classList.toggle('on', l.on); }; return l; };
  const yopDd = el => el.addEventListener('click', e => { if (!e.target.closest('.hb-fl')) el.querySelectorAll('.hb-fl.op').forEach(x => { x.classList.remove('op'); x.querySelector('.hb-in').classList.remove('fk'); }); });

  // asboblar
  const deyB = A => A.h('span', 'hb-dey', 'Действия ' + '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M7.4 8.6L12 13.2l4.6-4.6L18 10l-6 6-6-6z"/></svg>');
  const qidB = (A, ph, v, fn) => { const s = A.h('label', 'hb-q', `<input placeholder="${ph}">${LUP}`); const i = s.querySelector('input'); i.value = v || ''; i.oninput = () => fn(i.value.trim().toLowerCase()); return s; };
  const syB = (A, fn, tq) => { const b = A.h('span', 'hb-sy' + (tq ? ' tq' : ''), SYNC); b.onclick = () => { fn ? fn() : A.yangila(); A.xabar('Обновлено'); }; return b; };
  const ftB = (A, fn) => { const b = A.h('span', 'hb-ft', 'Фильтр<span class="dt"></span>'); b.onclick = fn; return b; };
  const exB = A => { const b = A.h('span', 'hb-ex', 'Экспорт EXCEL'); b.onclick = () => A.excel(); return b; };

  // jadval: { ust:[{n, nh, k, w, o, cls, jm, key}], rows, jami:bool, stk:{nh, k(r)}, sel(r), onRow(r,i,tr), ichki(tr,r,i), key }
  function jadval(A, o) {
    const { h } = A; const S = S0(A); const tb = h('div', 'hb-tb'), tw = h('div', 'tw'), t = h('table', 'hb' + (o.thL ? ' thl' : '')), ft = h('div', 'ft');
    tw.appendChild(t); tb.append(tw, ft);
    const chiz = rows => {
      const yash = S.yashir[o.key] || new Set();
      const ust = [{ n: '№', k: o.nk || ((r, i) => i + 1), w: 30, o: 'c' }].concat(o.cb === false ? [] : [{ n: '', nh: CB, k: () => CB, w: 27, o: 'c', cb: 1 }])
        .concat(o.ust.filter(u => !yash.has(u.key || u.n)));
      if (o.stk) ust.push({ n: '', nh: `<span class="hb-gear">${GEAR}</span>`, k: o.stk.k, w: o.stk.w || 136, o: 'stk', jm: () => '' });
      const kor = rows.slice(0, S.strok);
      t.style.width = ust.reduce((s, u) => s + (u.w || 80), 0) + 'px';
      t.innerHTML = '<colgroup>' + ust.map(u => `<col style="width:${u.w || 80}px">`).join('') + '</colgroup><thead><tr>' +
        ust.map(u => `<th class="${u.o || ''} ${u.so ? 'so' : ''}">${u.so ? `<span class="sa">${u.sd || '↑'}<sup>${u.so}</sup></span>` : ''}${u.nh || A.esc(u.n)}</th>`).join('') + '</tr></thead>';
      const tbody = h('tbody');
      if (!kor.length) tbody.innerHTML = `<tr><td colspan="${ust.length}" class="em">Отсутствуют данные</td></tr>`;
      kor.forEach((r, i) => {
        const tr = h('tr', 'r' + (o.sel && o.sel(r, i) ? ' sel' : ''));
        tr.innerHTML = ust.map(u => `<td class="${u.o || ''} ${u.cls ? u.cls(r) : ''}">${u.k(r, i) ?? ''}</td>`).join('');
        tr.onclick = e => { const cb = e.target.closest('.hb-cb'); if (cb) { cb.classList.toggle('on'); return; } if (e.target.closest('.hb-i,.hb-pen,.hb-pod')) return; t.querySelectorAll('tr.sel').forEach(x => x.classList.remove('sel')); tr.classList.add('sel'); o.onRow && o.onRow(r, i, tr); };
        o.ichki && o.ichki(tr, r, i);
        tbody.appendChild(tr);
      });
      if (o.jami && kor.length) { const tr = h('tr', 'jm'); tr.innerHTML = ust.map((u, j) => `<td class="${u.o === 'stk' ? 'stk' : u.o || ''}">${j === 0 ? (o.jamiN ? o.jamiN(rows) : rows.length) : u.jm ? u.jm(rows) : ''}</td>`).join(''); tbody.appendChild(tr); }
      t.appendChild(tbody);
      if (o.thBos) [...t.querySelectorAll('thead th')].forEach((th, j) => { if (ust[j].sk) { th.style.cursor = 'pointer'; th.onclick = () => o.thBos(ust[j]); } });
      const g = t.querySelector('th.stk .hb-gear'); if (g) g.onclick = () => sozOyna(A, o, () => tb.qayta(rows));
      ft.innerHTML = `Строк: <span class="hb-sel">${S.strok}${TRI}<select>${[10, 20, 50, 100, 500].map(n => `<option${n === S.strok ? ' selected' : ''}>${n}</option>`).join('')}</select></span><span>${rows.length ? 1 : 0} - ${Math.min(S.strok, rows.length)} из ${rows.length}</span>${PG}`;
      ft.querySelector('select').onchange = e => { S.strok = +e.target.value; chiz(rows); };
      tb.rows = rows;
    };
    tb.qayta = rows => chiz(rows); chiz(o.rows);
    return tb;
  }
  // «Настройки таблицы» (ETALONSIZ 1.1.7 da; ko'rinish — 2-moduldagi asl «4.2» 01:28 oynasi uslubida)
  function sozOyna(A, o, qayta) {
    const { h } = A; const S = S0(A); const yash = S.yashir[o.key] || (S.yashir[o.key] = new Set());
    const t = h('div', 'soz', '<div class="sr sh"><label class="chk"><input type="checkbox" checked><span>Столбец</span></label></div>');
    const rows = o.ust.map(u => { const k = u.key || u.n; const r = h('div', 'sr', `<label class="chk"><input type="checkbox"${yash.has(k) ? '' : ' checked'}><span>${A.esc(u.n || k)}</span></label><i>⌃</i><i>⌄</i><b>✥</b>`); r.dataset.k = k; t.appendChild(r); return r; });
    const md = A.modal('Настройки таблицы', t, { w: 376, tugmalar: [['Сбросить', 'rd', () => { yash.clear(); qayta(); }], ['Применить', '', () => { yash.clear(); rows.forEach(r => { if (!r.querySelector('input').checked) yash.add(r.dataset.k); }); qayta(); }]] });
    md.el.classList.add('soz-md'); md.el.querySelector('.mb').style.maxHeight = '700px';
    A.hbSoz = { el: md.el, rows, yop: md.yop };
    return md;
  }
  // to'liq ekranli oyna: sarlavha + o'ngda tugmalar + jadval (etalon a4-r01-info / a4-r01-podrobnee: v-dialog--fullscreen, toolbar 48 px)
  function fsOyna(A, tt, tugmalar, tana) {
    const { h } = A; const ov = h('div', 'ov hb-fov'), w = h('div', 'hb-fs'), fh = h('div', 'fh', `<span class="tt">${A.esc(tt)}</span>`);
    const yop = () => ov.remove();
    tugmalar.forEach(b => fh.appendChild(b));
    const x = h('span', 'ob', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'); x.onclick = yop; fh.appendChild(x);
    const fb = h('div', 'fb'); fb.appendChild(tana); w.append(fh, fb); ov.appendChild(w); A.app.appendChild(ov);
    return { el: w, fb, x, yop };
  }
  // oddiy jadval (№ + ustunlar; checkbox va «Строк»siz) — rows: [{ cls, k:[...] }]
  function fsJadval(A, ust, rows) {
    const tw = A.h('div', 'tw'); const t = A.h('table', 'hb'); t.style.width = '100%';
    t.innerHTML = '<colgroup>' + ust.map(u => `<col style="width:${u.w}px">`).join('') + '</colgroup><thead><tr>' + ust.map(u => `<th class="${u.o || ''}">${u.nh || A.esc(u.n)}</th>`).join('') + '</tr></thead><tbody>' +
      rows.map(r => `<tr class="${r.cls || 'r'}">` + r.k.map((v, j) => `<td class="${ust[j].o || ''}">${v ?? ''}</td>`).join('') + '</tr>').join('') + '</tbody>';
    tw.appendChild(t); return tw;
  }
  // «i» — partiya harakati (etalon a4-r01-info: to'liq ekran, sarlavha — tovar nomi; ⟳ · Фильтр · Экспорт · ✕;
  //   «Начальный остаток» (bir oy oldingi sana) → harakatlar → «Конечный остаток» (bugun) → jami. Harakatlar namuna (D.md 1 «i» [09:27]): kirim, sotuv, qayta baholash)
  function infoOyna(A, p) {
    const { D, h } = A; const t = T(A, p); const kr = kp(A, p);
    const bosh = AdminData.kunQosh(D.bugun, -30); const kun = (n) => { const s = AdminData.kunQosh(bosh, n); return s > D.bugun ? D.bugun : s; };
    const tarix = []; const fil0 = p.filial === 'f0' || p.filial === 'fv';
    const sotildi = fil0 ? Math.max(0, (Number(kq(A, p)) || 0) - upQ(p)) : Math.max(1, Math.round(upQ(p) * 0.4));
    const k0 = upQ(p) + sotildi; const fn = A.esc(A.filial(p.filial).nom || '');
    const eski = Math.round(p.chakana * 0.95 / 100) * 100 || p.chakana;   // qayta baholashgacha bo'lgan sotish narxi (namuna)
    if (fil0) {
      tarix.push({ tur: 'Поступление', raqam: kr.raqam || 1, vaqt: A.sana(kun(4)) + ' 09:30', b: 0, q: k0, c: 0, ch: p.chakana });
      if (sotildi) tarix.push({ tur: 'Исходящее перемещение', raqam: 3, vaqt: A.sana(kun(5)) + ' 10:05', b: k0, q: 0, c: sotildi, ch: p.chakana });
    } else {
      tarix.push({ tur: 'Входящее перемещение', raqam: 3, vaqt: A.sana(kun(6)) + ' 10:05', b: 0, q: k0, c: 0, ch: eski });
      let qol = k0; const n = Math.min(3, Math.round(sotildi)); const sv = [12, 19, 26];
      for (let i = 0; i < n; i++) {
        const c = i === n - 1 ? qol - upQ(p) : Math.round(sotildi / n);
        if (i === 1 || (n === 1 && i === 0)) tarix.push({ tur: 'Переоценка', raqam: 7, vaqt: A.sana(kun(15)) + ' 09:10', b: qol, q: 0, c: 0, ch: p.chakana });
        tarix.push({ tur: 'Продажа', raqam: 1200 + i * 37 + pnum(p), vaqt: A.sana(kun(sv[i])) + ' ' + (11 + i) + ':2' + i, b: qol, q: 0, c, ch: i >= 1 || n === 1 ? p.chakana : eski }); qol -= c;
      }
    }
    tarix.forEach(z => { z.e = z.b + z.q - z.c; });
    const nb = tarix.length ? tarix[0].b : upQ(p), ne = tarix.length ? tarix[tarix.length - 1].e : upQ(p);
    const nat = ch => dot(p.xarid ? (ch / p.xarid - 1) * 100 : 0) + '%';
    const OCHI = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
    const ust = [{ n: '№', w: 30, o: 'c' }, { n: 'Филиал', w: 120 }, { n: 'Тип документа', w: 80 }, { n: 'Док. номер', w: 120, o: 'n' }, { n: 'Дата и время', w: 132 },
      { n: 'Начальный остаток', w: 80, o: 'n' }, { n: 'Добавления', w: 120, o: 'n' }, { n: 'Изъятия', w: 120, o: 'n' }, { n: 'Конечный остаток', w: 80, o: 'n' },
      { n: 'Покупная цена', w: 105, o: 'n' }, { n: 'Наценка %', w: 80, o: 'n' }, { n: 'Розничная цена', w: 105, o: 'n' }, { n: '', nh: `<span class="hb-gear">${GEAR}</span>`, w: 26, o: 'c' }];
    const rows = [{ cls: 'ch', k: ['', '', 'Начальный остаток', '', A.sana(bosh), A.fmtq(nb), '', '', '', '', '', '', ''] }]
      .concat(tarix.map((z, i) => ({ k: [i + 1, fn, z.tur, z.raqam, z.vaqt, A.fmtq(z.b), A.fmtq(z.q), A.fmtq(z.c), A.fmtq(z.e), dot(p.xarid), nat(z.ch), dot(z.ch), OCHI] })))
      .concat([{ cls: 'ch', k: ['', '', 'Конечный остаток', '', A.sana(D.bugun), '', '', '', A.fmtq(ne), '', '', '', ''] },
        { cls: 'jm', k: [tarix.length, '', '', '', '', A.fmtq(nb), A.fmtq(tarix.reduce((s, z) => s + z.q, 0)), A.fmtq(tarix.reduce((s, z) => s + z.c, 0)), A.fmtq(ne), '', '', '', ''] }]);
    const sy = syB(A, () => {}); const fl = h('span', 'ob', '<svg width="17" height="17" viewBox="0 0 24 24"><path fill="#424242" d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/></svg><span class="dt"></span>');
    const ex = h('span', 'ob', '<svg width="17" height="17" viewBox="0 0 24 24"><path fill="#424242" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8.5 18l2.3-3.5L8.6 11h1.9l1.4 2.3 1.4-2.3h1.9l-2.2 3.5 2.3 3.5h-1.9l-1.5-2.4-1.5 2.4z"/></svg>');
    fl.onclick = ex.onclick = () => {};
    const tw = fsJadval(A, ust, rows); tw.querySelectorAll('tr.jm td').forEach(td => { td.style.position = 'static'; });
    const o = fsOyna(A, t.nom, [sy, fl, ex], tw); o.el.classList.add('hb-info');
    A.hbInfo = { el: o.el, yop: o.yop, qator: n => tw.querySelectorAll('tbody tr')[n], tarix };
    return o;
  }
  // «Подробнее» — «Список партий, находящихся в брони» (etalon a4-r01-podrobnee: to'liq ekran, «Обновить» · ✕; Статус belgisi — to'q sariq doira)
  function podOyna(A, p) {
    const { h } = A; const b = bronlar(A).filter(x => x.p === p || x.p.id === p.id);
    const ST = '<span class="hb-st"><svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#F0712C"/><path fill="#fff" d="M7 12.6l9.5-5.1-3.2 10-2-3.6z"/></svg></span>';
    const ust = [{ n: '№', w: 30, o: 'c' }, { n: 'Статус', w: 50, o: 'c' }, { n: 'Наименование', w: 300 }, { n: 'Производитель', w: 200 }, { n: 'Страна', w: 70 }, { n: 'Партия', w: 60, o: 'n' },
      { n: 'Тип документа', w: 150 }, { n: 'Филиал', w: 130 }, { n: 'Док. номер', w: 60, o: 'n' }, { n: 'Дата', w: 98 }, { n: 'Брон. кол-во', w: 90, o: 'n' }, { n: 'Брон. дата', w: 98 },
      { n: 'Кол-во позиций', w: 80, o: 'n' }, { n: 'Сумма покупная', w: 120, o: 'n' }, { n: 'Сумма розничная', w: 120, o: 'n' }, { n: 'Сумма НДС', w: 120, o: 'n' }];
    const rows = b.map((r, i) => { const qd = r.p.qadoqdagi || 1, u = r.dona / qd, t = A.tovar(r.p.tovar); const sr = u * r.p.chakana;
      return { cls: 'r' + (i === 0 ? ' sel' : ''), k: [i + 1, ST, A.esc(t.nom), A.esc(t.ich || ''), maml(t.ich), pnum(r.p), r.tur, A.esc(A.filial(r.p.filial).nom || ''), r.raqam, A.sana(r.sana), A.fmtq(u), A.sana(r.sana),
        (r.x && r.x.qatorlar ? r.x.qatorlar.length : 3), dot(u * r.p.xarid), dot(sr), dot(sr * 12 / 112)] }; });
    const box = h('div', null, null, 'flex:1;min-height:0;display:flex;flex-direction:column');
    const tw = fsJadval(A, ust, rows); box.appendChild(tw);
    const ft = h('div', 'ft', `Строк: <span class="hb-sel">50${TRI}</span><span>${b.length ? 1 : 0} - ${b.length} из ${b.length}</span>${PG}`); box.appendChild(ft);
    const ob = h('span', 'obt', 'Обновить'); ob.onclick = () => {};
    const o = fsOyna(A, 'Список партий, находящихся в брони', [ob], box); o.el.classList.add('hb-bron');
    A.bron = { el: o.el, bron: b, yop: o.yop, qator: n => tw.querySelectorAll('tbody tr')[n - 1] };
    return o;
  }

  // ======================= ОТЧЕТЫ =======================
  AdminSim.sahifa('otchet', (A, bd) => {
    const { h } = A; const S = S0(A);
    A.sarlavha('Отчеты', { qm: true, tugmalar: [A.qidiruv(() => {})] });
    const w = h('div', 'ot-w');
    const tb = h('div', 'ot-tabs', '<span>Основной отчет</span><span>Дополнительный отчет</span>');
    const [t1, t2] = tb.children;
    const ls = h('div', 'ot-ls'); const qat = [];
    ASOSIY.forEach((n, i) => {
      const r = h('div', 'ot-r', `<b>${i + 1}. ${A.esc(n)}</b><span class="o">${OCH}</span>`); r.dataset.n = i + 1;
      r.onclick = () => OCH_ASOSIY[i + 1] ? A.och(OCH_ASOSIY[i + 1]) : n === 'Потребность' ? (A.och('otchet-ehtiyoj'), A.ehtFiltr && A.ehtFiltr()) : A.xabar(n + ': simulyatsiyada 4-modulning keyingi darslarida qo\'shiladi', 'w');
      ls.appendChild(r); qat.push(r);
    });
    // «Дополнительный отчет» — ikki guruh (etalon a4-otchety-dop, a4-dop-guruhlar)
    const dl = h('div', 'hb-ls'); const gr = []; const bandEl = [];
    DOP.forEach((g, gi) => {
      const ge = h('div', 'hb-g' + (S.ochiq[gi] ? ' op' : '')); const gh = h('div', 'hb-gh', `${gi + 1}. ${A.esc(g.nom)}<span class="cv">${CHEV}</span>`); const it = h('div', 'hb-it');
      gh.onclick = () => { const op = !ge.classList.contains('op'); ge.classList.toggle('op', op); S.ochiq[gi] = op; dl.querySelectorAll('.hb-gh.foc').forEach(x => x.classList.remove('foc')); if (!op) gh.classList.add('foc'); };
      bandEl[gi] = g.bandlar.map(([n, maydon], bi) => { const b = h('div', 'hb-b', `${bi + 1}. ${A.esc(n)}<span class="o">${OCH}</span>`); b.onclick = () => { dl.querySelectorAll('.hb-b.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); dopFiltr(A, n, maydon, () => b.classList.remove('on')); }; it.appendChild(b); return b; });
      ge.append(gh, it); dl.appendChild(ge); gr.push(ge);
    });
    const tab = n => { S.tab = n; t1.classList.toggle('on', n === 'osn'); t2.classList.toggle('on', n === 'dop'); ls.style.display = n === 'osn' ? '' : 'none'; dl.style.display = n === 'dop' ? '' : 'none'; };
    t1.onclick = () => tab('osn'); t2.onclick = () => tab('dop');
    w.append(tb, ls, dl); bd.appendChild(w); tab(S.tab);
    A.ehtQator = n => qat[n - 1];
    A.hbOtchet = { tab: n => tab(n === 2 || n === 'dop' ? 'dop' : 'osn'), guruh: n => gr[n - 1].querySelector('.hb-gh'), band: (g, n) => bandEl[g - 1][n - 1], qator: n => qat[n - 1] };
  });

  // «Дополнительный отчет» filtri: «Фильтр | <nom>» + maydonlar + «Показать таблицу» / «Экспортировать в EXCEL» (etalon a4-dop-*-filtr)
  function dopFiltr(A, nom, maydonlar, yopildi) {
    const { D, h } = A; const t = h('div');
    const oy = D.bugun.slice(0, 8); const oyOxir = AdminData.kunQosh(AdminData.kunQosh(oy + '01', 32).slice(0, 8) + '01', -1);
    const qiym = { oyBosh: oy + '01', oyOxir, bugun: D.bugun, '': '' };
    const ROY = { fil: D.filiallar.map(f => [f.id, A.filNom(f.id)]), tov: D.tovarlar.map(x => [x.id, x.nom]), ich: [...new Set(D.tovarlar.map(x => x.ich))].map(x => [x, x]),
      kat: [['rx', 'Rx (Рецептурные)'], ['otc', 'OTC (Безрецептурные)']], xod: (D.xodimlar || []).map((x, i) => [String(i), typeof x === 'string' ? x : (x.login || x.nom || x.fio || String(i))]) };
    const F = {};
    maydonlar.forEach(([tur, lbl, v]) => {
      if (tur === 'd') t.appendChild(F[lbl] = sanaF(A, lbl, qiym[v]));
      else if (tur === 'm' || tur === 's') t.appendChild(F[lbl] = tanlov(A, lbl, Array.isArray(v) ? v.map(x => [x, x]) : ROY[v] || [], new Set(), { multi: tur === 'm' }));
      else if (tur === 'c') t.appendChild(F[lbl] = belgiF(A, lbl));
      else if (tur === 'x') t.appendChild(h('div', 'hb-izoh' + (lbl.length < 60 ? ' qs' : ''), A.esc(lbl)));
    });
    const md = A.modal('Фильтр', t, { w: 574, tugmalar: [['Показать таблицу', '', () => { A.xabar(nom + ': jadval simulyatsiyada keyingi darslarda qo\'shiladi', 'w'); }], ['Экспортировать в EXCEL', '', () => { A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'); }]] });
    md.el.classList.add('hb-md', 'hb-dmd'); md.el.querySelector('.mh span').innerHTML = `Фильтр <span style="margin-left:4px;color:#1F2937">|</span><small>${A.esc(nom)}</small>`;
    const x = md.el.querySelector('.mh .x'); const ox = x.onclick; x.onclick = () => { ox(); yopildi && yopildi(); };
    yopDd(md.el);
    A.hbDop = Object.assign({ el: md.el, yop: () => { md.yop(); yopildi && yopildi(); } }, F);
    return md;
  }

  // ======================= 1. ТЕКУЩИЕ ОСТАТКИ =======================
  const HOLAT = ['Розничная цена ниже реф цены', 'Розничная цена выше мин реф цены', 'Розничная цена выше макс реф цены', 'Розничная ниже от покупной цены', 'Просрочен', 'Будет просрочен в течение месяца'];
  function holatMos(A, p, hl) {
    const ref = T(A, p).referent || 0; const b = A.D.bugun;
    switch (hl) {
      case HOLAT[0]: return ref && p.chakana < ref;
      case HOLAT[1]: case HOLAT[2]: return ref && p.chakana > ref;
      case HOLAT[3]: return p.chakana < p.xarid;
      case HOLAT[4]: return p.muddat && p.muddat < b;
      case HOLAT[5]: return p.muddat && p.muddat >= b && p.muddat <= AdminData.kunQosh(b, 30);
      default: return true;
    }
  }
  // «Источник МХИК» / «МХИК заканчивается на 000000» (12.12, etalon: PM videosi «2026-11-19 11-20-45.mp4», dev Admin 1.1.7-54 /reports/remains):
  //   nusxa bazasida manba yo'q — tovar kodidan barqaror tanlanadi (ko'pi Справочник, bir qismi ЭДО / Мой вариант); har beshinchi tovarning МХИК kodi umumiy — oxiri 000000.
  const mxH = s => { let x = 11; for (const c of String(s)) x = (x * 33 + c.charCodeAt(0)) >>> 0; return x; };
  const MXM = ['Справочник', 'Мой вариант', 'ЭДО'];
  const mxik = (A, p) => { const t = T(A, p) || {}; const x = mxH(t.id || p.tovar); const k0 = t.ikpu || '';
    return { kod: k0 && x % 5 === 0 ? k0.slice(0, -6) + '000000' : k0, manba: k0 ? (x % 7 === 3 ? 'Мой вариант' : x % 7 === 1 || x % 7 === 5 ? 'ЭДО' : 'Справочник') : '' }; };
  function ostRows(A) {
    const S = S0(A).ost; const kat = p => KAT(T(A, p).nom) === 'Rx (Рецептурные)' ? 'rx' : 'otc';
    return partiyalar(A).filter(p => (!S.fil.length || S.fil.includes(p.filial)) && (!S.ich.length || S.ich.includes(T(A, p).ich)) && (!S.post.length || S.post.includes(kp(A, p).post))
      && (!S.dan || (p.kirimSana || '') >= S.dan) && (!S.po || (p.kirimSana || '') <= S.po) && (!S.holat || holatMos(A, p, S.holat)) && (S.manba !== 'Локальный')
      && (!S.kat.length || S.kat.includes(kat(p))) && (!S.osonId.length || S.osonId.includes(oid(p.tovar).replace(/\s/g, ''))) && !S.ikpu
      && (!S.mxik || mxik(A, p).manba === S.mxik) && (!S.mx0 || mxik(A, p).kod.endsWith('000000'))
      && (!S.q || (T(A, p).nom || '').toLowerCase().includes(S.q)))
      .sort((a, b) => (T(A, a).nom || '').localeCompare(T(A, b).nom || '', 'ru') || (a.filial || '').localeCompare(b.filial || '') || (a.muddat || '').localeCompare(b.muddat || ''));
  }
  function ostUst(A) {
    const bk = p => bronDona(A, p);
    const ref = p => T(A, p).referent || '';
    return [
      { n: 'Партия', k: p => pnum(p), o: 'n', w: 42 }, { n: 'Oson ID', k: p => oid(p.tovar), o: 'n', w: 57 },
      { n: 'Наименование', so: 1, k: p => A.esc(T(A, p).nom), w: 246, o: 'nm' }, { n: 'Производитель', k: p => A.esc(T(A, p).ich || ''), w: 164 },
      { n: 'Филиал', k: p => A.esc(A.filial(p.filial).nom || ''), w: 109 }, { n: 'Срок годности', k: p => A.sana(p.muddat), w: 81 }, { n: 'Серия', k: p => p.seriya || '', w: 68 },
      { n: 'Остаток', k: p => A.fmtq(upQ(p)), o: 'n', w: 99, jm: r => A.fmtq(r.reduce((s, p) => s + upQ(p), 0)) }, { n: 'Остаток ', nh: 'Остаток', key: 'Остаток (уп)', k: p => upT(p.dona, p.qadoqdagi || 1), o: 'n', w: 80 },
      { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 84 }, { n: 'Мин. остаток', k: () => '', o: 'n', w: 70 },
      { n: 'Наценка', k: p => dot(nats(p)) + '%', o: 'n', w: 64, jm: r => dot(r.length ? r.reduce((s, p) => s + nats(p), 0) / r.length : 0) + '%' }, { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 84 },
      { n: 'Реф. цена', k: p => ref(p) ? dot(ref(p)) : '', o: 'n', w: 70 }, { n: 'Дата реф. цен', k: p => ref(p) ? '01.09.2026' : '', w: 76 }, { n: 'ставка НДС', k: () => 12, o: 'n', w: 56 },
      { n: 'Сумма покупная', k: p => dot(p.xarid * upQ(p)), o: 'n', w: 96, jm: r => dot(r.reduce((s, p) => s + p.xarid * upQ(p), 0)) },
      { n: 'Сумма розничная', k: p => dot(p.chakana * upQ(p)), o: 'n', w: 96, jm: r => dot(r.reduce((s, p) => s + p.chakana * upQ(p), 0)) },
      { n: 'Балл', k: () => '', w: 46 }, { n: 'Тип (балл)', k: () => '', w: 64 }, { n: 'Уровень (балл)', k: () => '', w: 70 },
      { n: 'Кол-во в упаковке', k: p => p.qadoqdagi, o: 'n', w: 70 }, { n: 'Мин. кол-во для продажи', k: () => '', o: 'n', w: 84 }, { n: 'Штрих-код', k: p => T(A, p).shtrix || '', w: 104 },
      { n: 'ИКПУ (МХИК)', k: p => mxik(A, p).kod, w: 130 }, { n: 'Источник МХИК', k: p => mxik(A, p).manba, w: 96 }, { n: 'Временный ИКПУ (МХИК)', k: () => '', w: 96 }, { n: 'Ед. изм. из tasnif', k: () => '', w: 110 },
      { n: 'Кол-во поставки', k: p => kq(A, p), o: 'n', w: 74 }, { n: 'Кол-во поставки ', nh: 'Кол-во поставки', key: 'Кол-во поставки (уп)', k: p => kq(A, p) === '' ? '' : kq(A, p) + ' уп', o: 'n', w: 74 },
      { n: 'Дата поставки', k: p => A.sana(p.kirimSana || kp(A, p).sana), w: 80 }, { n: 'Поставщик', k: p => A.esc(A.post(kp(A, p).post).nom || ''), w: 140 },
      { n: 'Тип поставки', k: p => p.kirim ? 'Приход' : 'Оприходование', w: 90 },
      { n: 'Брон. кол-во', k: p => A.fmtq(bk(p) / (p.qadoqdagi || 1)), o: 'n', w: 70, jm: r => A.fmtq(r.reduce((s, p) => s + bk(p) / (p.qadoqdagi || 1), 0)) },
      { n: 'Брон. кол-во ', nh: 'Брон. кол-во', key: 'Брон. кол-во (уп)', k: p => upT(bk(p), p.qadoqdagi || 1), o: 'n', w: 70 },
      { n: 'Место хранения', k: () => '', w: 70 }, { n: 'Условия хранения', k: () => USL, w: 150 }, { n: 'Страна', k: p => maml(T(A, p).ich), w: 90 },
      { n: 'Форма выпуска', k: p => FORMA(T(A, p).nom || ''), w: 90 }, { n: 'Категория', k: p => KAT(T(A, p).nom), w: 140 },
    ];
  }
  AdminSim.sahifa('otchet-ostatki', (A, bd) => {
    const { h } = A; const S = S0(A).ost; A.toliq(true);
    if (A.ostSoz) { S0(A).eski = true; Object.assign(S, { fil: A.ostSoz.filial ? [A.ostSoz.filial] : [], q: (A.ostSoz.q || '').toLowerCase(), sel: null }); A.ostSoz = null; }
    const qd = qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(ostRows(A)); });
    A.sarlavha('Текущие остатки', { orqaga: () => A.och('otchet'), tugmalar: [deyB(A), qd, syB(A, () => jd.qayta(ostRows(A))), ftB(A, filtr), exB(A)] });
    const rows = ostRows(A);
    if (!S.sel && rows[0]) S.sel = rows[0].id;
    const jd = jadval(A, { key: 'ost', rows, jami: true, ust: ostUst(A), sel: p => p.id === S.sel, onRow: p => { S.sel = p.id; },
      stk: { k: p => (bronDona(A, p) ? '<span class="hb-pod">Подробнее</span>' : '') + IBTN + PENS(p.lokal ? '#F5B400' : '#9E9E9E') },
      ichki: (tr, p) => { const pd = tr.querySelector('.hb-pod'); if (pd) pd.onclick = () => podOyna(A, p); tr.querySelector('.hb-i').onclick = () => infoOyna(A, p); tr.querySelector('.hb-pen').onclick = () => A.xabar('Редактирование: simulyatsiyada yo\'q', 'w'); } });
    bd.appendChild(jd);
    const qatorEl = n => jd.querySelectorAll('tbody tr.r')[n - 1];
    A.ost = { filtr, jadval: jd, qator: qatorEl, pod: n => qatorEl(n).querySelector('.hb-pod'), info: n => qatorEl(n).querySelector('.hb-i'), soz: () => jd.querySelector('th.stk .hb-gear'),
      topQator: (tovar, filial) => { const i = jd.rows.findIndex(p => p.tovar === tovar && (!filial || p.filial === filial)); return i < 0 ? null : qatorEl(i + 1); } };
    A.ostQidir = v => { S.q = v.toLowerCase(); qd.querySelector('input').value = v; jd.qayta(ostRows(A)); };
    A.ostSur = nom => { const tw = jd.querySelector('.tw'), th = [...jd.querySelectorAll('thead th')].find(x => x.textContent.replace(/[↑\d]/g, '').trim() === nom); if (tw && th) tw.scrollLeft = Math.max(0, th.offsetLeft - 260); };

    // «Фильтр» (etalon a3-ostatki-filtr, dom: 600 px): Дата поставки с/по (+ Сегодня), Филиалы, Производители, Поставщики, Состояние, Источник товара, Категория,
    //   Условия хранения, Шаблон Oson ID, Oson ID (макс. 25), «Показать товары только с временным кодом ИКПУ (МХИК)», Сбросить | Применить
    function filtr() {
      const { D } = A; const t = h('div'); const F = {};
      const r1 = h('div', 'hb-2 bg'); F.dan = sanaF(A, 'Дата поставки с', S.dan, { bugun: true }); F.po = sanaF(A, 'Дата поставки по', S.po); r1.append(F.dan, F.po); t.appendChild(r1);
      const st = { fil: new Set(S.fil), ich: new Set(S.ich), post: new Set(S.post), holat: new Set(S.holat ? [S.holat] : []), manba: new Set([S.manba]), kat: new Set(S.kat), usl: new Set(S.usl ? [S.usl] : []), sab: new Set(), mxik: new Set(S.mxik ? [S.mxik] : []) };
      t.appendChild(F.fil = tanlov(A, 'Филиалы', D.filiallar.map(f => [f.id, A.filNom(f.id)]), st.fil));
      t.appendChild(F.ich = tanlov(A, 'Производители', [...new Set(D.tovarlar.map(x => x.ich))].sort().map(x => [x, x]), st.ich));
      t.appendChild(F.post = tanlov(A, 'Поставщики', D.postavshiklar.map(p => [p.id, p.nom]), st.post));
      t.appendChild(F.holat = tanlov(A, 'Состояние', HOLAT.map(x => [x, x]), st.holat, { multi: false }));
      t.appendChild(F.manba = tanlov(A, 'Источник товара', [['Все', 'Все'], ['Osonapteka', 'Osonapteka'], ['Локальный', 'Локальный']], st.manba, { multi: false }));
      t.appendChild(F.kat = tanlov(A, 'Категория', [['rx', 'Rx (Рецептурные)'], ['otc', 'OTC (Безрецептурные)']], st.kat));
      t.appendChild(F.usl = tanlov(A, 'Условия хранения', [[USL, USL]], st.usl, { multi: false }));
      t.appendChild(F.sab = tanlov(A, 'Шаблон Oson ID', [], st.sab, { multi: false, bosh: 'Шаблон Oson ID отсутствует' }));
      // Oson ID (макс. 25): 6 raqam + Enter → chip
      const ids = S.osonId.slice(); const fo = h('div', 'hb-fl', '<label>Oson ID (макс. 25)</label>'); const fi = h('div', 'hb-in', '<span class="tx" style="display:flex;align-items:center;flex:none"></span><input style="flex:1"><span class="ic">' + TRI + '</span>');
      const chz = () => { fi.querySelector('.tx').innerHTML = ids.map(x => `<span class="hb-chip">${x}</span>`).join(''); };
      const ii = fi.querySelector('input'); ii.onkeydown = e => { if (e.key === 'Enter' && /^\d{6}$/.test(ii.value) && ids.length < 25) { ids.push(ii.value); ii.value = ''; chz(); } };
      ii.onfocus = () => fi.classList.add('fk'); ii.onblur = () => fi.classList.remove('fk');
      fo.append(fi, h('div', 'hb-hint', 'Введите 6 цифр и нажмите Enter')); chz(); t.appendChild(fo); F.osonId = Object.assign(fo, { qosh: v => { ids.push(String(v).replace(/\s/g, '')); chz(); } });
      t.appendChild(F.mxik = tanlov(A, 'Источник МХИК', MXM.map(x => [x, x]), st.mxik, { multi: false, ph: 'Все', tozala: true }));
      F.mxik.querySelectorAll('.hb-dr').forEach(r => { r.style.height = '25px'; });   // etalon (PM videosi kadri): ro'yxat zich — uch band «Применить» dan yuqorida tugaydi
      t.appendChild(F.ikpu = belgiF(A, 'Показать товары только с временным кодом ИКПУ (МХИК)', S.ikpu));
      t.appendChild(F.mx0 = belgiF(A, 'МХИК заканчивается на 000000', S.mx0));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: '', po: '', fil: [], ich: [], post: [], holat: '', manba: 'Все', kat: [], usl: '', osonId: [], ikpu: false, mxik: '', mx0: false }); jd.qayta(ostRows(A)); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso, po: F.po.iso, fil: [...st.fil], ich: [...st.ich], post: [...st.post], holat: [...st.holat][0] || '', manba: [...st.manba][0] || 'Все', kat: [...st.kat], usl: [...st.usl][0] || '', osonId: ids.slice(), ikpu: F.ikpu.on, mxik: [...st.mxik][0] || '', mx0: F.mx0.on });
          const r = ostRows(A); S.sel = r[0] ? r[0].id : null; jd.qayta(r); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el);
      A.ost.F = Object.assign({ el: md.el, yop: md.yop }, F);
      return md;
    }
  });

  // ======================= 2. ОСТАТКИ НА ДАТУ =======================
  // qoldiq — qo'yilgan sananing 23:59 holati (bugun — hozirgi): sanadan keyin kelgan partiyalar chiqmaydi, keyingi sotuvlar qoldiqqa qaytariladi (D.md 2)
  function ndRows(A) {
    const { D } = A; const S = S0(A).nd; const s = S.sana || D.bugun;
    const keyin = {}; if (s < D.bugun) D.cheklar.forEach(c => { if (c.sana > s) c.qatorlar.forEach(q => { const k = q.tovar + '|' + c.filial; keyin[k] = (keyin[k] || 0) + q.dona; }); });
    const birinchi = {};
    return partiyalar(A).filter(p => (p.kirimSana || '') <= s && (!S.fil.length || S.fil.includes(p.filial)) && (!S.q || (T(A, p).nom || '').toLowerCase().includes(S.q)))
      .map(p => { const k = p.tovar + '|' + p.filial; let d = p.dona; if (keyin[k] && !birinchi[k]) { birinchi[k] = 1; d += keyin[k]; } return Object.assign({}, p, { dona: d, asl: p }); })
      .sort((a, b) => (T(A, a).nom || '').localeCompare(T(A, b).nom || '', 'ru') || (T(A, a).ich || '').localeCompare(T(A, b).ich || '', 'ru') || a.filial.localeCompare(b.filial));
  }
  AdminSim.sahifa('otchet-nadatu', (A, bd) => {
    const { h } = A; const S = S0(A).nd; A.toliq(true);
    A.sarlavha('Остатки на дату', { orqaga: () => A.och('otchet'), tugmalar: [exB(A)] });
    // asboblar qatori (etalon a4-r02): Действия | … Дата · Поиск (F2) · Обновить · Фильтр
    const bar = h('div', null, null, 'position:absolute;left:6px;right:6px;top:4px;height:36px;display:flex;align-items:center;gap:7px');
    const sn = h('div', 'hb-sana', `<label>Дата</label><input value="${A.sana(S.sana)}"><span style="line-height:0">${KAL.replace(/#616161/g, '#424242')}</span>`);
    const si = sn.querySelector('input'); si.onchange = () => { const m = si.value.match(/^(\d\d)\.(\d\d)\.(\d{4})$/); if (m) S.sana = `${m[3]}-${m[2]}-${m[1]}`; };
    const ob = h('span', 'hb-ob', 'Обновить'); ob.onclick = () => { si.onchange(); jd.qayta(ndRows(A)); };
    bar.append(deyB(A), h('span', null, null, 'flex:1'), sn, qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(ndRows(A)); }), ob, ftB(A, filtr));
    bd.appendChild(bar);
    const ref = p => T(A, p).referent || '';
    const jd = jadval(A, { key: 'nd', rows: ndRows(A), jami: true, ust: [
      { n: 'Партия', k: p => pnum(p), o: 'n', w: 42 }, { n: 'Oson ID', k: p => oid(p.tovar), o: 'n', w: 57 }, { n: 'Филиал', k: p => A.esc(A.filial(p.filial).nom || ''), w: 126 },
      { n: 'Наименование', so: 1, k: p => A.esc(T(A, p).nom), w: 245, o: 'nm' }, { n: 'Производитель', so: 2, k: p => A.esc(T(A, p).ich || ''), w: 163 },
      { n: 'Срок годности', k: p => A.sana(p.muddat), w: 80 }, { n: 'Серия', k: p => p.seriya || '', w: 37 },
      { n: 'Остаток', k: p => upT(p.dona, p.qadoqdagi || 1), o: 'n', w: 98, jm: r => A.fmtq(r.reduce((s, p) => s + upQ(p), 0)) },
      { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 86 }, { n: 'Наценка', k: p => dot(nats(p)) + '%', o: 'n', w: 65 }, { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 84 },
      { n: 'Розн. реф. цена', k: p => ref(p) ? dot(ref(p)) : '', o: 'n', w: 74 }, { n: 'Опт. реф. цена', k: () => '', o: 'n', w: 74 }, { n: 'Дата реф. цен', k: p => ref(p) ? '01.09.2026' : '', w: 76 },
      { n: 'НДС ставка', k: () => 12, o: 'n', w: 56 },
      { n: 'Сумма покупная', k: p => dot(p.xarid * upQ(p)), o: 'n', w: 96, jm: r => dot(r.reduce((s, p) => s + p.xarid * upQ(p), 0)) },
      { n: 'Сумма розничная', k: p => dot(p.chakana * upQ(p)), o: 'n', w: 96, jm: r => dot(r.reduce((s, p) => s + p.chakana * upQ(p), 0)) },
      { n: 'Балл', k: () => '', w: 46 }, { n: 'Тип (балл)', k: () => '', w: 64 }, { n: 'Уровень (балл)', k: () => '', w: 70 }, { n: 'Штрих-код', k: p => T(A, p).shtrix || '', w: 104 },
      { n: 'ИКПУ (МХИК)', k: p => T(A, p).ikpu || '', w: 130 }, { n: 'Ед. изм. из tasnif', k: () => '', w: 110 }, { n: 'Кол-во поставки', k: p => kq(A, p) === '' ? '' : kq(A, p) + ' уп', o: 'n', w: 74 },
      { n: 'Дата поставки', k: p => A.sana(p.kirimSana), w: 80 }, { n: 'Тип поставки', k: p => p.kirim ? 'Приход' : 'Оприходование', w: 90 }, { n: 'Поставщик', k: p => A.esc(A.post(kp(A, p).post).nom || ''), w: 140 },
      { n: 'Место хранения', k: () => '', w: 70 }, { n: 'Условия хранения', k: () => USL, w: 150 }, { n: 'Форма выпуска', k: p => FORMA(T(A, p).nom || ''), w: 90 },
      { n: 'Кол-во в упаковке', k: p => p.qadoqdagi, o: 'n', w: 70 }, { n: 'Категория', k: p => KAT(T(A, p).nom), w: 140 }],
      sel: (p, i) => i === 0, stk: { w: 30, k: () => IBTN }, ichki: (tr, p) => { tr.querySelector('.hb-i').onclick = () => infoOyna(A, p.asl || p); } });
    jd.style.top = '46px'; bd.appendChild(jd); jd.qayta(jd.rows);
    A.nd = { sana: v => { S.sana = v; si.value = A.sana(v); jd.qayta(ndRows(A)); }, filtr, jadval: jd, sanaEl: sn, yangila: ob };
    // «Фильтр» — ETALONSIZ (maydonlar D.md 2): Филиалы, Розн. цена от/до, Наценка от/до, Остаток от/до, Условия хранения, Шаблон Oson ID, Oson ID
    function filtr() {
      const t = h('div'); const st = { fil: new Set(S.fil), usl: new Set(), sab: new Set() }; const F = {};
      t.appendChild(F.fil = tanlov(A, 'Филиалы', A.D.filiallar.map(f => [f.id, A.filNom(f.id)]), st.fil));
      [['Розн. цена от', 'Розн. цена до'], ['Наценка от', 'Наценка до'], ['Остаток от', 'Остаток до']].forEach(([a, b]) => { const r = h('div', 'hb-2'); [a, b].forEach(l => { const f = h('div', 'hb-fl', `<label>${l}</label><div class="hb-in"><input></div>`); r.appendChild(f); }); t.appendChild(r); });
      t.appendChild(tanlov(A, 'Условия хранения', [[USL, USL]], st.usl, { multi: false }));
      t.appendChild(tanlov(A, 'Шаблон Oson ID', [], st.sab, { multi: false, bosh: 'Шаблон Oson ID отсутствует' }));
      const fo = h('div', 'hb-fl', '<label>Oson ID (макс. 25)</label><div class="hb-in"><input></div><div class="hb-hint">Введите 6 цифр и нажмите Enter</div>'); t.appendChild(fo);
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { S.fil = []; jd.qayta(ndRows(A)); }], ['Применить', '', () => { S.fil = [...st.fil]; jd.qayta(ndRows(A)); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.nd.F = Object.assign({ el: md.el, yop: md.yop }, F); return md;
    }
  });

  // ======================= 3. ОСТАТКИ ПО ТОВАРАМ =======================
  AdminSim.sahifa('otchet-potovar', (A, bd) => {
    const { D, h } = A; const S = S0(A).pt; A.toliq(true);
    A.sarlavha('Остатки по товарам', { orqaga: () => A.och('otchet') });
    const ps = () => partiyalar(A).filter(p => (!S.fil.length || S.fil.includes(p.filial)) && (!S.ich.length || S.ich.includes(T(A, p).ich)) && (!S.post.length || S.post.includes(kp(A, p).post)) && (!S.muddat || (p.muddat || '') <= S.muddat) && (!(S.kat || []).length || S.kat.includes(KAT(T(A, p).nom))));
    const br = bronlar(A), yl = yolda(A);
    const bronT = (t, f) => br.filter(b => b.p.tovar === t && (!f || b.p.filial === f)).reduce((s, b) => s + b.dona / (b.p.qadoqdagi || 1), 0);
    const yolT = (t, f) => yl.filter(y => y.tovar === t && (!f || y.filial === f)).reduce((s, y) => s + y.dona / (A.tovar(t).qadoq || 1), 0);
    const chap = () => { const m = {}; ps().forEach(p => { const z = m[p.tovar] || (m[p.tovar] = { tovar: p.tovar, ps: [] }); z.ps.push(p); });
      return Object.values(m).filter(z => !S.q || A.tovar(z.tovar).nom.toLowerCase().includes(S.q)).sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru')); };
    const sq = (z, f) => z.ps.reduce((s, p) => s + f(p), 0);
    // chap panel (etalon a4-r03: ≈49 %)
    const L = h('div', 'hb-pan', null, 'left:6px;width:calc(49% - 9px)'), R = h('div', 'hb-pan', null, 'right:6px;left:calc(49% + 3px)');
    const tl1 = h('div', 'hb-tl'); const lsB = h('span', 'hb-ls2', LIST('#9AA0A8')); lsB.onclick = () => A.xabar('Скрыть/показать панель', 'w');
    tl1.append(lsB, h('span', null, null, 'flex:1'), qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; lj.qayta(chap()); }), syB(A, () => lj.qayta(chap())), ftB(A, filtr));
    const lj = jadval(A, { key: 'ptL', rows: chap(), ust: [
      { n: 'Наименование', so: 1, k: z => A.esc(A.tovar(z.tovar).nom), w: 246, o: 'nm' }, { n: 'Производитель', k: z => A.esc(A.tovar(z.tovar).ich), w: 164 },
      { n: 'Остаток', k: z => A.fmtq(sq(z, upQ)), o: 'n', w: 70 }, { n: 'Брон. кол-во', k: z => A.fmtq(bronT(z.tovar)), o: 'n', w: 70 }, { n: 'В пути', k: z => A.fmtq(yolT(z.tovar)), o: 'n', w: 60 },
      { n: 'Сумма покупная', k: z => dot(sq(z, p => p.xarid * upQ(p))), o: 'n', w: 96 }, { n: 'Сумма розничная', k: z => dot(sq(z, p => p.chakana * upQ(p))), o: 'n', w: 96 },
      { n: 'Категория', k: z => KAT(A.tovar(z.tovar).nom), w: 140 }],
      sel: z => z.tovar === S.tanl, onRow: z => { S.tanl = z.tovar; ong(); }, stk: { w: 34, k: () => IBTN },
      ichki: (tr, z) => { tr.querySelector('.hb-i').onclick = () => infoOyna(A, z.ps[0]); } });
    L.append(tl1, lj);
    if (!S.tanl || !lj.rows.find(z => z.tovar === S.tanl)) { S.tanl = lj.rows[0] ? lj.rows[0].tovar : null; lj.qayta(lj.rows); }
    // o'ng panel: «По партиям» | «По филиалам» · Поиск (F4) · ⟳ · ☰ (etalon a4-r03)
    const tl2 = h('div', 'hb-tl'); const tabs = h('div', 'hb-tabs', '<span>По партиям</span><span>По филиалам</span>');
    const lsR = h('span', 'hb-sy tq', LIST('#fff')); lsR.onclick = () => A.xabar('Скрыть/показать панель', 'w');
    let rq = ''; tl2.append(tabs, h('span', null, null, 'flex:1'), qidB(A, 'Поиск (F4)', '', v => { rq = v; ong(); }), syB(A, () => ong(), false), lsR);
    const box = h('div', null, null, 'flex:1;position:relative;min-height:0;display:flex;flex-direction:column'); R.append(tl2, box);
    let rj;
    function ong() {
      const z = lj.rows.find(x => x.tovar === S.tanl); [...tabs.children].forEach((s, i) => s.classList.toggle('on', (i === 0) === (S.tab === 'par')));
      box.innerHTML = '';
      if (S.tab === 'par') {
        const r = z ? z.ps.filter(p => !rq || (A.filial(p.filial).nom || '').toLowerCase().includes(rq)) : [];
        const bk = p => bronDona(A, p);
        rj = jadval(A, { key: 'ptP', rows: r, jami: true, sel: p => p === r[0], ust: [
          { n: 'Филиал', k: p => A.esc(A.filial(p.filial).nom || ''), w: 110 }, { n: 'Срок годности', k: p => A.sana(p.muddat), w: 80 }, { n: 'Серия', k: p => p.seriya || '', w: 38 },
          { n: 'Балл', k: () => '', w: 56 }, { n: 'Тип (балл)', k: () => '', w: 90 }, { n: 'Уровень (балл)', k: () => '', w: 58 },
          { n: 'Остаток', k: p => A.fmtq(upQ(p)), o: 'n', w: 60, jm: rr => A.fmtq(rr.reduce((s, p) => s + upQ(p), 0)) }, { n: 'Остаток ', nh: 'Остаток', key: 'Остаток (уп)', k: p => upT(p.dona, p.qadoqdagi || 1, true), o: 'n', w: 80 },
          { n: 'Брон. кол-во', k: p => A.fmtq(bk(p) / (p.qadoqdagi || 1)), o: 'n', w: 66, jm: rr => A.fmtq(rr.reduce((s, p) => s + bk(p) / (p.qadoqdagi || 1), 0)) },
          { n: 'Брон. кол-во ', nh: 'Брон. кол-во', key: 'Брон. кол-во (уп)', k: p => bk(p) ? upT(bk(p), p.qadoqdagi || 1, true) : '', o: 'n', w: 66 },
          { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 84 }, { n: 'Наценка', k: p => dot(nats(p)) + '%', o: 'n', w: 62 }, { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 84 },
          { n: 'Реф. цена', k: p => T(A, p).referent ? dot(T(A, p).referent) : '', o: 'n', w: 70 }, { n: 'ставка НДС', k: () => 12, o: 'n', w: 56 },
          { n: 'Сумма покупная', k: p => dot(p.xarid * upQ(p)), o: 'n', w: 96, jm: rr => dot(rr.reduce((s, p) => s + p.xarid * upQ(p), 0)) },
          { n: 'Сумма розничная', k: p => dot(p.chakana * upQ(p)), o: 'n', w: 96, jm: rr => dot(rr.reduce((s, p) => s + p.chakana * upQ(p), 0)) },
          { n: 'Штрих-код', k: p => T(A, p).shtrix || '', w: 104 }, { n: 'ИКПУ (МХИК)', k: p => T(A, p).ikpu || '', w: 130 }, { n: 'Ед. изм. из tasnif', k: () => '', w: 110 },
          { n: 'Кол-во поставки', k: p => kq(A, p), o: 'n', w: 74 }, { n: 'Дата поставки', k: p => A.sana(p.kirimSana), w: 80 }, { n: 'Поставщик', k: p => A.esc(A.post(kp(A, p).post).nom || ''), w: 140 },
          { n: 'Тип поставки', k: p => p.kirim ? 'Приход' : 'Оприходование', w: 90 }],
          stk: { w: 34, k: () => IBTN }, ichki: (tr, p) => { tr.querySelector('.hb-i').onclick = () => infoOyna(A, p); } });
      } else {
        // «По филиалам» — ETALONSIZ (ustunlar D.md 3 [20:13])
        const fl = z ? [...new Set(z.ps.map(p => p.filial))].filter(f => !rq || (A.filial(f).nom || '').toLowerCase().includes(rq)).map(f => ({ f, ps: z.ps.filter(p => p.filial === f) })) : [];
        const sot = (f, kun) => { const dan = AdminData.kunQosh(D.bugun, -kun); return D.cheklar.filter(c => c.filial === f && c.sana > dan).reduce((s, c) => s + c.qatorlar.filter(q => q.tovar === S.tanl).reduce((a, q) => a + q.dona, 0), 0) / (A.tovar(S.tanl).qadoq || 1); };
        const ch = x => x.ps.map(p => p.chakana);
        rj = jadval(A, { key: 'ptF', rows: fl, jami: true, sel: x => x === fl[0], ust: [
          { n: 'Филиал', k: x => A.esc(A.filial(x.f).nom || ''), w: 120 }, { n: 'Остаток', k: x => A.fmtq(x.ps.reduce((s, p) => s + upQ(p), 0)), o: 'n', w: 64, jm: rr => A.fmtq(rr.reduce((s, x) => s + x.ps.reduce((a, p) => a + upQ(p), 0), 0)) },
          { n: 'Брон. кол-во', k: x => A.fmtq(bronT(S.tanl, x.f)), o: 'n', w: 66 }, { n: 'В пути', k: x => A.fmtq(yolT(S.tanl, x.f)), o: 'n', w: 56 },
          { n: 'Дата реф. цен', k: () => A.tovar(S.tanl).referent ? '01.09.2026' : '', w: 76 }, { n: 'Продажа за 15 дней', k: x => A.fmtq(sot(x.f, 15)), o: 'n', w: 78 }, { n: 'Продажа за 30 дней', k: x => A.fmtq(sot(x.f, 30)), o: 'n', w: 78 },
          { n: 'Мин роз. цена', k: x => dot(Math.min(...ch(x))), o: 'n', w: 80 }, { n: 'Макс роз. цена', k: x => dot(Math.max(...ch(x))), o: 'n', w: 80 },
          { n: 'Розн. реф. цена', k: () => A.tovar(S.tanl).referent ? dot(A.tovar(S.tanl).referent) : '', o: 'n', w: 80 },
          { n: 'Сумма покупная', k: x => dot(x.ps.reduce((s, p) => s + p.xarid * upQ(p), 0)), o: 'n', w: 96, jm: rr => dot(rr.reduce((s, x) => s + x.ps.reduce((a, p) => a + p.xarid * upQ(p), 0), 0)) },
          { n: 'Сумма розничная', k: x => dot(x.ps.reduce((s, p) => s + p.chakana * upQ(p), 0)), o: 'n', w: 96, jm: rr => dot(rr.reduce((s, x) => s + x.ps.reduce((a, p) => a + p.chakana * upQ(p), 0), 0)) }],
          stk: { w: 34, k: () => IBTN }, ichki: (tr, x) => { tr.querySelector('.hb-i').onclick = () => infoOyna(A, x.ps[0]); } });
      }
      rj.style.position = 'relative'; rj.style.inset = 'auto'; rj.style.flex = '1'; box.appendChild(rj);
    }
    [...tabs.children].forEach((s, i) => s.onclick = () => { S.tab = i ? 'fil' : 'par'; ong(); });
    bd.append(L, R); ong();
    A.pt = { tanla: n => { const tr = lj.querySelectorAll('tbody tr.r')[n - 1]; if (tr) tr.click(); return tr; }, topla: tovar => { const i = lj.rows.findIndex(z => z.tovar === tovar); return i < 0 ? null : lj.querySelectorAll('tbody tr.r')[i]; },
      tab: nom => { S.tab = /фил/i.test(nom) ? 'fil' : 'par'; ong(); }, tabEl: n => tabs.children[n - 1], chap: lj, ong: () => rj, filtr };
    // «Фильтр» — ETALONSIZ (maydonlar D.md 3): Производитель, Срок годности, Филиалы, Поставщик; Показать товары, которых нет в наличии; Группировать по партии
    function filtr() {
      const t = h('div'); const st = { ich: new Set(S.ich), fil: new Set(S.fil), post: new Set(S.post) }; const F = {};
      t.appendChild(F.ich = tanlov(A, 'Производитель', [...new Set(D.tovarlar.map(x => x.ich))].sort().map(x => [x, x]), st.ich));
      t.appendChild(F.muddat = sanaF(A, window.SIM_ASL ? 'Срок годности до' : 'Срок годности', S.muddat, { bugun: !!window.SIM_ASL })); if (window.SIM_ASL) F.muddat.classList.add('asl-bg');
      t.appendChild(F.fil = tanlov(A, 'Филиалы', D.filiallar.map(f => [f.id, A.filNom(f.id)]), st.fil));
      t.appendChild(F.post = tanlov(A, 'Поставщик', D.postavshiklar.map(p => [p.id, p.nom]), st.post));
      const kt = new Set(S.kat || []); if (window.SIM_ASL) t.appendChild(tanlov(A, 'Категория', [['OTC (Безрецептурные)', 'OTC (Безрецептурные)'], ['Rx (Рецептурные)', 'Rx (Рецептурные)']], kt));
      t.appendChild(F.yoq = belgiF(A, 'Показать товары, которых нет в наличии', S.yoq)); t.appendChild(F.guruh = belgiF(A, 'Группировать по партии', S.guruh));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { ich: [], fil: [], post: [], muddat: '', yoq: false, guruh: false, kat: [] }); A.yangila(); }],
        ['Применить', '', () => { Object.assign(S, { ich: [...st.ich], fil: [...st.fil], post: [...st.post], muddat: F.muddat.iso, yoq: F.yoq.on, guruh: F.guruh.on, kat: [...kt] }); A.yangila(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.pt.F = Object.assign({ el: md.el, yop: md.yop }, F); return md;
    }
  });
  // ======================= 4.4 / 4.5 — SAVDO VA FOYDA HISOBOTLARI =======================
  // Etalon (haqiqiy Admin 1.1.7): a4-r05(-filtr) «Детализация», a4-r06(-filtr) «Продажа за период по партии», a4-r07(-filtr) «Общий отчет по продажам»,
  //   a4-r18(-filtr) «Сводный отчет по наименованию», a4-r22(-filtr) «Отчёт о доходах и расходах» (+ dom/*.html). Mazmun: D.md 5, 6, 7, 18, 22.
  // Qatorlar — D.cheklar dan hisoblanadi; namuna (D ga yozilmaydi): 4.4 t5 — Аптека №1 kecha: savdo 1 000 000, xarid 800 000 → «Прибыль» 200 000;
  //   4.5 t6 — Ибупрофен: «Продажи Сумма розничная» 1 000 000, «покупная» 800 000 → «Наценка в сумах» 200 000; «Расходы» (pul operatsiyalari, chiqim) — namuna.
  // ETALONSIZ: «Детализация» dagi strelka ochadigan chek oynasi (chizilmaydi — bosilsa hech narsa ochilmaydi); r06 filtrining pastki qismi (DOM bo'yicha).
  const css2 = document.createElement('style');
  css2.textContent = `
.ad table.hb.thl th.n { text-align:left; }
.ad .hb-bar { position:absolute; left:6px; right:6px; top:4px; height:36px; display:flex; align-items:center; gap:7px; }
.ad .hb-sn2 { position:relative; width:112px; height:32px; border:1px solid #9E9E9E; border-radius:3px; display:flex; align-items:center; gap:4px; padding:0 7px 0 9px; background:#fff; }
.ad .hb-sn2 input { border:none; outline:none; width:100%; min-width:0; font-size:12.5px; background:transparent; color:#1F2937; }
.ad .hb-sn2 .ic { line-height:0; }
.ad .hb-sn2 .bg2 { position:absolute; right:0; top:-14px; font-size:9.5px; color:#3880DE; cursor:pointer; }
.ad .hb-lsb { width:30px; height:30px; border:1px solid #3873D3; border-radius:3px; background:#fff; display:grid; place-items:center; cursor:pointer; }
.ad .hd .tt .bc { color:#6B7280; margin:0 8px; } .ad .hd .tt b.bt { font-size:.9em; font-weight:700; }
.ad table.hb td .hb-och { line-height:0; cursor:pointer; display:inline-block; vertical-align:middle; }
.ad .hb-in.ko { height:auto; min-height:32px; padding-top:5px; padding-bottom:5px; } .ad .hb-in.ko .tx { white-space:normal; line-height:1.55; }
.ad .md.hb-md .hb-sd .hb-in .ic.tr { display:none; }`;
  document.head.appendChild(css2);

  const pad2 = n => String(n).padStart(2, '0');
  const oyOldin = A => AdminData.kunQosh(A.D.bugun, -30);
  const st = (A, k, def) => { const S = S0(A); if (S[k]) return S[k]; S[k] = Object.assign(def(), (S._qoy || {})[k]); if (S._qoy) delete S._qoy[k]; return S[k]; };
  // holat (seed) uchun: hisobot filtri oldindan qo'yiladi — AdminSim.hbQoy(A, 'dt', { fil: ['f2'], dan, po, tanl: 't3' }); sahifa hali ochilmagan bo'lsa ham ishlaydi
  //   kalitlar: ost, nd, pt, sv, pp, dt (5), sd (18), dr (22), mq (17), sl (24), so, mk (21), ks, kp, pul (16), ob, rk, km, m8, m9 …
  AdminSim.hbQoy = (A, k, o) => { const S = S0(A); if (S[k]) Object.assign(S[k], o); else (S._qoy = S._qoy || {})[k] = Object.assign((S._qoy || {})[k] || {}, o); return S[k] || S._qoy[k]; };
  const qqssiz = (A, id) => !A.tovar(id).markirovka;   // namuna: markirovkasiz tovar (bint, shprits, vitamin…) — QQSsiz
  const xash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const chD = (A, dan, po, fil) => { const r = []; A.D.cheklar.forEach((c, i) => { if (c.sana >= dan && c.sana <= po && (!fil.length || fil.includes(c.filial))) r.push([c, i + 1]); }); return r; };
  const filR = A => A.D.filiallar.map(f => [f.id, A.filNom(f.id)]);
  const num = (n, f, w = 86, o = {}) => Object.assign({ n, k: z => dot(f(z)), o: 'n', w, jm: r => dot(r.reduce((s, z) => s + f(z), 0)) }, o);
  const bar = (A, els) => { const b = A.h('div', 'hb-bar'); b.append(A.h('span', null, null, 'flex:1'), ...els); return b; };
  const obB = (A, fn) => { const b = A.h('span', 'hb-ob', 'Обновить'); b.onclick = fn; return b; };
  const fBtn = el => m => [...el.querySelectorAll('.mf .btn')].find(b => b.textContent.trim() === m);
  const trN = jd => n => jd.querySelectorAll('tbody tr.r')[n - 1];
  const thE = jd => nom => [...jd.querySelectorAll('thead th')].find(x => x.textContent.replace(/[↑↓\d]/g, '').trim() === nom);
  const ustE = jd => (nom, k = 0) => { const ths = [...jd.querySelectorAll('thead th')]; const ii = ths.map((x, j) => x.textContent.replace(/[↑↓\d]/g, '').trim() === nom ? j : -1).filter(j => j >= 0); const i = ii[k]; if (i == null) return [];
    return [ths[i], ...[...jd.querySelectorAll('tbody tr.r')].map(tr => tr.children[i])]; };
  const davr = (A, S, F, lblDan, o = {}) => { const r = A.h('div', 'hb-2 bg'); F.dan = sanaF(A, lblDan, S.dan, { bugun: true }); F.po = sanaF(A, 'По', S.po); r.append(F.dan, F.po); return r; };

  // ======================= 7. ОБЩИЙ ОТЧЕТ ПО ПРОДАЖАМ =======================
  // qator — bitta filialning bitta kundagi savdosi (savdo bo'lmagan kun chiqmaydi); «без НДС» — QQSsiz tovarlar; to'lov turlari — namuna taqsimot
  function tolov(z) { const h = xash(z.f + z.sana); const ul = [['uzc', .19 + (h % 5) / 100], ['humo', .13 + (h % 3) / 100], ['click', .09], ['payme', .07 + (h % 4) / 100], ['uzum', .03]];
    let q = z.s; z.tl = {}; ul.forEach(([k, u]) => { const v = Math.round(z.s * u / 100) * 100; z.tl[k] = v; q -= v; }); z.tl.nal = q; }
  function svRows(A) {
    const S = A.hb.sv; const m = {};
    chD(A, S.dan, S.po, S.fil).forEach(([c]) => { const k = c.filial + '|' + c.sana; const z = m[k] || (m[k] = { f: c.filial, sana: c.sana, xq: 0, x0: 0, sq: 0, s0: 0 });
      c.qatorlar.forEach(q => { if (qqssiz(A, q.tovar)) { z.x0 += q.xarid; z.s0 += q.summa; } else { z.xq += q.xarid; z.sq += q.summa; } }); });
    const rows = Object.values(m).map(z => { z.x = z.xq + z.x0; z.s = z.sq + z.s0; z.p = z.s - z.x; tolov(z); return z; });
    const nm = m['f2|' + AdminData.kunQosh(A.D.bugun, -1)];   // 4.4 t5 namunasi (faqat video; o'quvchi rejimida haqiqiy cheklar — 16.12)
    if (nm && !TL()) { Object.assign(nm, { xq: 752000, x0: 48000, sq: 940000, s0: 60000, x: 800000, s: 1000000, p: 200000, nam: true }); nm.tl = { nal: 420000, uzc: 210000, humo: 150000, click: 130000, payme: 90000, uzum: 0 }; }
    return rows.filter(z => !S.q || (A.filial(z.f).nom || '').toLowerCase().includes(S.q) || A.sana(z.sana).includes(S.q))
      .sort((a, b) => b.sana.localeCompare(a.sana) || a.f.localeCompare(b.f));
  }
  AdminSim.sahifa('otchet-savdo', (A, bd) => {
    const { h } = A; const S = st(A, 'sv', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], q: '' })); A.toliq(true);
    A.sarlavha('Общий отчет по продажам', { orqaga: () => A.och('otchet'), tugmalar: [exB(A)] });
    // asboblar (etalon a4-r07): … Поиск (F2) · Обновить · Фильтр
    bd.appendChild(bar(A, [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(svRows(A)); }), obB(A, () => jd.qayta(svRows(A))), ftB(A, filtr)]));
    const tl = k => z => z.tl[k] || 0, nol = () => 0;
    const jd = jadval(A, { key: 'sv', thL: true, cb: false, rows: svRows(A), jami: true, ust: [
      { n: 'Торговая точка', k: z => A.esc(A.filial(z.f).nom || ''), w: 98 }, { n: 'Дата', k: z => A.sana(z.sana), w: 80 },
      num('Покупная с НДС', z => z.xq, 98), num('Покупная без НДС', z => z.x0, 98), num('Итого покупная', z => z.x, 98),
      num('Сумма розничная с НДС', z => z.sq, 130), num('Сумма розничная без НДС', z => z.s0, 141), num('Итого розничная', z => z.s, 98), num('Прибыль', z => z.p, 98),
      num('Кредит', nol, 86), num('Платежная страховая компания', nol, 86), num('Оплата наличными', tl('nal'), 98), num('Оплата без наличными', nol, 98),
      num('UZCARD', tl('uzc')), num('HUMO', tl('humo')), num('Online', nol), num('Payme', tl('payme')), num('CLICK', tl('click')), num('UZUM', tl('uzum')),
      num('UDS', nol, 70), num('XAZNA', nol, 70), num('Единый QR', nol, 80), { n: '', k: () => '', w: 30 }] });
    jd.style.top = '46px'; bd.appendChild(jd);
    A.sv = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), namuna: () => { const i = jd.rows.findIndex(z => z.nam); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r07-filtr, 600 px): Дата с (+ Сегодня) · По · Филиалы · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil);
      t.appendChild(davr(A, S, F, 'Дата с')); t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), sf));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: [] }); jd.qayta(svRows(A)); }],
        ['Применить', '', () => { S.dan = F.dan.iso || S.dan; S.po = F.po.iso || S.po; S.fil = [...sf]; jd.qayta(svRows(A)); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.sv.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 6. ПРОДАЖА ЗА ПЕРИОД ПО ПАРТИИ =======================
  // qator — bitta partiyaning (tovar × filial, «Группировать по кассирам» bo'lsa × kassir) davrdagi sotuvi; «Продажа» — qadoqda, kasr bo'lishi mumkin
  function ppRows(A) {
    const S = A.hb.pp; const m = {}; const ps = A.D.partiyalar;
    chD(A, S.dan, S.po, S.fil).forEach(([c]) => { if (S.kas.length && !S.kas.includes(c.kassir)) return;
      c.qatorlar.forEach(q => { const t = A.tovar(q.tovar); if ((S.tov.length && !S.tov.includes(q.tovar)) || (S.ich.length && !S.ich.includes(t.ich))) return;
        const k = q.tovar + '|' + c.filial + (S.guruh ? '|' + c.kassir : ''); const z = m[k] || (m[k] = { tovar: q.tovar, f: c.filial, kas: S.guruh ? c.kassir : '', n: 0, s: 0, x: 0 });
        z.n += q.dona / (t.qadoq || 1); z.s += q.summa; z.x += q.xarid; }); });
    return Object.values(m).map(z => { z.p = ps.find(p => p.tovar === z.tovar && p.filial === z.f) || ps.find(p => p.tovar === z.tovar) || {}; return z; })
      .filter(z => (!S.post.length || S.post.includes(kp(A, z.p).post)) && (!S.tip.length || S.tip.includes(z.p.kirim ? 'Приход' : 'Оприходование'))
        && (!S.mdan || (z.p.muddat || '') >= S.mdan) && (!S.mpo || (z.p.muddat || '') <= S.mpo)
        && !(S.nol && Math.abs(z.n) < 1e-9) && !(S.minus && z.n < 0) && (!S.q || A.tovar(z.tovar).nom.toLowerCase().includes(S.q)))
      .sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru') || a.f.localeCompare(b.f) || a.kas.localeCompare(b.kas));
  }
  AdminSim.sahifa('otchet-partiya', (A, bd) => {
    const { D, h } = A; const S = st(A, 'pp', () => ({ dan: oyOldin(A), po: A.D.bugun, mdan: '', mpo: '', fil: [], tov: [], ich: [], post: [], tip: [], kas: [], guruh: true, nol: false, minus: false, q: '' })); A.toliq(true);
    A.sarlavha('Продажа за период по партии', { orqaga: () => A.och('otchet'), tugmalar: [exB(A)] });
    bd.appendChild(bar(A, [qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; jd.qayta(ppRows(A)); }), obB(A, () => jd.qayta(ppRows(A))), ftB(A, filtr)]));
    const T2 = z => A.tovar(z.tovar);
    const ust = () => [{ n: 'Oson ID', k: z => oid(z.tovar), o: 'n', w: 57 }].concat(S.guruh ? [{ n: 'Кассир', k: z => z.kas, w: 62 }] : []).concat([
      { n: 'Филиал', k: z => A.esc(A.filial(z.f).nom || ''), w: 84 }, { n: 'Наименование', k: z => A.esc(T2(z).nom), w: 230, o: 'nm' }, { n: 'Производитель', k: z => A.esc(T2(z).ich || ''), w: 110 },
      { n: 'Продажа', k: z => A.fmtq(z.n), o: 'n', w: 62, jm: r => A.fmtq(r.reduce((s, z) => s + z.n, 0)) }, { n: 'Балл', k: () => '', w: 40 },
      { n: 'Покупная цена', k: z => dot(z.p.xarid), o: 'n', w: 84 }, { n: 'Наценка', k: z => dot(z.x ? (z.s / z.x - 1) * 100 : 0) + '%', o: 'n', w: 64 },
      { n: 'Розничная цена', k: z => dot(z.p.chakana), o: 'n', w: 84 }, num('Сумма НДС', z => z.s * 12 / 112, 84), num('Сумма покупная', z => z.x, 96), num('Сумма розничная', z => z.s, 96),
      num('Прибыль', z => z.s - z.x, 90), { n: 'Кол-во поставки', k: z => kq(A, z.p), o: 'n', w: 74 }, { n: 'Поставщик', k: z => A.esc(A.post(kp(A, z.p).post).nom || ''), w: 140 },
      { n: 'Срок годн.', k: z => A.sana(z.p.muddat), w: 80 }, { n: 'Серия', k: z => z.p.seriya || '', w: 68 }, { n: 'Тип поставки', k: z => z.p.kirim ? 'Приход' : 'Оприходование', w: 90 }, { n: '', k: () => '', w: 30 }]);
    const o = { key: 'pp', thL: true, cb: false, rows: ppRows(A), jami: true, ust: ust() };
    const jd = jadval(A, o); jd.style.top = '46px'; bd.appendChild(jd);
    const qayta = () => { o.ust = ust(); jd.qayta(ppRows(A)); };
    A.pp = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), kasr: () => { const i = jd.rows.findIndex(z => !Number.isInteger(Math.round(z.n * 100) / 100)); return i < 0 ? null : trN(jd)(i + 1); },
      sur: nom => { const tw = jd.querySelector('.tw'), th = thE(jd)(nom); if (tw && th) tw.scrollLeft = Math.max(0, th.offsetLeft - 260); } };
    // «Фильтр» (etalon a4-r06-filtr, dom: 600 px): Дата с / По (sana va soat, + Сегодня) · Срок годн. от / до (+ Сегодня) · Филиалы · Товар · Производитель · Поставщик ·
    //   Тип поступления | Кассир · Шаблон Oson ID · Oson ID (макс. 25) · Группировать по кассирам · Скрыть товары с нулями · Скрыть минусовые позиции · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), tov: new Set(S.tov), ich: new Set(S.ich), post: new Set(S.post), tip: new Set(S.tip), kas: new Set(S.kas), sab: new Set() };
      t.appendChild(davr(A, S, F, 'Дата с')); [[F.dan, ' 00:00'], [F.po, ' 23:59']].forEach(([f, s]) => { f.querySelector('input').value += s; f.querySelector('.ic').remove(); });
      const r2 = h('div', 'hb-2 bg'); F.mdan = sanaF(A, 'Срок годн. от', S.mdan, { bugun: true }); F.mpo = sanaF(A, 'Срок годн. до', S.mpo); r2.append(F.mdan, F.mpo); t.appendChild(r2);
      t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), tn.fil));
      t.appendChild(F.tov = tanlov(A, 'Товар', D.tovarlar.map(x => [x.id, x.nom]), tn.tov));
      t.appendChild(F.ich = tanlov(A, 'Производитель', [...new Set(D.tovarlar.map(x => x.ich))].sort().map(x => [x, x]), tn.ich));
      t.appendChild(F.post = tanlov(A, 'Поставщик', D.postavshiklar.map(p => [p.id, p.nom]), tn.post));
      const r3 = h('div', 'hb-2'); F.tip = tanlov(A, 'Тип поступления', [['Приход', 'Приход'], ['Оприходование', 'Оприходование']], tn.tip);
      F.kas = tanlov(A, 'Кассир', ['kassir', 'farm1', 'farm2', 'farm3'].map(x => [x, x]), tn.kas); r3.append(F.tip, F.kas); t.appendChild(r3);
      t.appendChild(F.sab = tanlov(A, 'Шаблон Oson ID', [], tn.sab, { multi: false, bosh: 'Шаблон Oson ID отсутствует' }));
      t.appendChild(F.osonId = h('div', 'hb-fl', '<label>Oson ID (макс. 25)</label><div class="hb-in"><input><span class="ic">' + TRI + '</span></div><div class="hb-hint">Введите 6 цифр и нажмите Enter</div>'));
      t.appendChild(F.guruh = belgiF(A, 'Группировать по кассирам', S.guruh)); t.appendChild(F.nol = belgiF(A, 'Скрыть товары с нулями', S.nol)); t.appendChild(F.minus = belgiF(A, 'Скрыть минусовые позиции', S.minus));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, mdan: '', mpo: '', fil: [], tov: [], ich: [], post: [], tip: [], kas: [], guruh: true, nol: false, minus: false }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { mdan: F.mdan.iso, mpo: F.mpo.iso, fil: [...tn.fil], tov: [...tn.tov], ich: [...tn.ich], post: [...tn.post], tip: [...tn.tip], kas: [...tn.kas], guruh: F.guruh.on, nol: F.nol.on, minus: F.minus.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.pp.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 5. ДЕТАЛИЗАЦИЯ =======================
  // chapda — tovarlar ro'yxati; o'ngda — tanlangan tovarning har amali (chek, ko'chirish, hisobdan chiqarish): Конечный остаток = Начальный + Добавления − Изъятия,
  //   har qatorning yakuniy qoldig'i keyingisining boshlang'ichi (D.md 5). Cheklar — D.cheklar; «Входящее перемещение» va «Списание» — namuna.
  const DT_TUR = ['Чек', 'Возврат', 'Поступление', 'Входящее перемещение', 'Исходящее перемещение', 'Списание', 'Оприходование', 'Переоценка', 'Инвентаризация'];
  function dtRows(A) {
    const { D } = A; const S = A.hb.dt; const tv = S.tanl; if (!tv) return [];
    const t = A.tovar(tv), qd = t.qadoq || 1; const fl = S.fil.length ? S.fil : D.filiallar.map(f => f.id);
    const p0 = f => D.partiyalar.find(p => p.tovar === tv && p.filial === f) || D.partiyalar.find(p => p.tovar === tv) || { xarid: t.xarid, chakana: Math.round(t.xarid * 1.2 / 100) * 100 };
    const ev = [];
    D.cheklar.forEach((c, i) => { if (c.sana < S.dan || c.sana > S.po || !fl.includes(c.filial)) return;
      c.qatorlar.forEach(q => { if (q.tovar !== tv) return; const u = q.dona / qd; ev.push({ f: c.filial, tur: 'Чек', raqam: i + 1, sana: c.sana, soat: pad2(c.soat) + ':' + pad2((i * 7) % 60), kim: c.kassir, kontr: '', q: 0, c: u, ch: Math.round(q.summa / u / 100) * 100 }); }); });
    if (TL()) dtHaqiqiy(A, tv, fl, ev); else fl.filter(f => A.filial(f).tur === 'ТТ').forEach((f, j) => {
      const s1 = AdminData.kunQosh(S.dan, 3 + j), s2 = AdminData.kunQosh(S.dan, 8 + j);
      if (s1 <= S.po) ev.push({ f, tur: 'Входящее перемещение', raqam: 41 + j, sana: s1, soat: '10:05', kim: 'apteka', kontr: 'Склад поступления', q: 10, c: 0 });
      if (s2 <= S.po) ev.push({ f, tur: 'Списание', raqam: 8 + j, sana: s2, soat: '18:40', kim: 'apteka', kontr: '', q: 0, c: 1 });
    });
    ev.sort((a, b) => (a.sana + a.soat).localeCompare(b.sana + b.soat));
    const cur = D.partiyalar.filter(p => p.tovar === tv && fl.includes(p.filial)).reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0);
    let e = cur; for (let i = ev.length - 1; i >= 0; i--) { const z = ev[i]; z.e = e; let b = e + z.c - z.q; if (b < 0) { z.q += b; b = 0; } z.b = b; e = b; }
    ev.forEach(z => { const p = p0(z.f); z.x = p.xarid; z.ch = z.ch || p.chakana; });
    const kor = ev.filter(z => !S.tur.length || S.tur.includes(z.tur)); kor.forEach((z, i) => { z.i = i + 1; });
    return [{ bosh: true, sana: S.dan, soat: '00:00', b: ev.length ? ev[0].b : cur }].concat(kor, [{ oxir: true, sana: S.po, soat: '23:59', e: cur }]);
  }
  // o'quvchi rejimi: Детализация hodisalari haqiqiy hujjatlardan — Поступление (D.kirimlar), Исходящее/Входящее перемещение (D.peremesheniyalar),
  //   Списание (D.m3.spisaniyalar, «Активированный»). Vaqt: hujjatning o'zgartirilgan/qabul vaqti; «Кем изменен» — hujjatdagi kim (bo'lmasa apteka).
  const soatI = (ts, def) => { const m = String(ts || '').match(/(\d{2}):(\d{2})/); return m ? m[1] + ':' + m[2] : def; };
  const sanaI = (ts, def) => { const m = String(ts || '').match(/^(\d{4}-\d{2}-\d{2})/); return m ? m[1] : def; };
  function dtHaqiqiy(A, tv, fl, ev) {
    const { D } = A; const S = A.hb.dt; const qd = (A.tovar(tv).qadoq || 1);
    const ichida = s => s >= S.dan && s <= S.po;
    const par = id => D.partiyalar.find(p => p.id === id) || (D.tranzit || []).find(p => p.id === id);
    (D.kirimlar || []).filter(k => k.holat === 'Активированный' && fl.includes(k.filial)).forEach(k => { const sana = sanaI(k.aktivlandi || k.ozgardi, k.sana); if (!ichida(sana)) return;
      const u = (k.qatorlar || []).filter(q => q.tovar === tv).reduce((s, q) => s + (q.qadoqSoni || 0) + (q.dona || 0) / (q.qadoqdagi || qd), 0);
      if (u) ev.push({ f: k.filial, tur: k.tur === 'Оприходование' ? 'Оприходование' : 'Поступление', raqam: k.raqam, sana, soat: soatI(k.aktivlandi || k.ozgardi || k.yaratildi, '09:30'), kim: k.kimOzg || k.kim || 'apteka', kontr: (A.post(k.post) || {}).nom || '', q: u, c: 0 }); });
    (D.peremesheniyalar || []).forEach(p => { const u = (p.qatorlar || []).filter(q => (par(q.partiya) || par(q.tPartiya) || {}).tovar === tv).reduce((s, q) => s + q.dona / ((par(q.partiya) || par(q.tPartiya) || {}).qadoqdagi || qd), 0); if (!u) return;
      const chiq = ['Активированный', 'Проверка завершена'].includes(p.holatChiq) || p.holatKir === 'Активированный';
      const sc = sanaI(p.yuborildi, p.sana), sk = sanaI(p.qabulKir || p.ozgardi, p.sana);
      if (chiq && fl.includes(p.dan) && ichida(sc)) ev.push({ f: p.dan, tur: 'Исходящее перемещение', raqam: p.raqam, sana: sc, soat: soatI(p.yuborildi || p.yaratildi, '10:00'), kim: p.kim || 'apteka', kontr: A.filNom(p.ga), q: 0, c: u });
      if (p.holatKir === 'Активированный' && fl.includes(p.ga) && ichida(sk)) ev.push({ f: p.ga, tur: 'Входящее перемещение', raqam: p.raqam, sana: sk, soat: soatI(p.qabulKir || p.ozgardi, '10:05'), kim: p.kimKir || p.kim || 'apteka', kontr: A.filNom(p.dan), q: u, c: 0 }); });
    ((D.m3 || {}).spisaniyalar || []).filter(x => x.holat === 'Активированный' && fl.includes(x.filial)).forEach(x => { const sana = sanaI(x.qabul || x.ozgardi, x.sana); if (!ichida(sana)) return;
      const u = (x.qatorlar || []).filter(q => (par(q.partiya) || {}).tovar === tv).reduce((s, q) => s + q.dona / ((par(q.partiya) || {}).qadoqdagi || qd), 0);
      if (u) ev.push({ f: x.filial, tur: 'Списание', raqam: x.raqam, sana, soat: soatI(x.qabul || x.ozgardi || x.yaratildi, '18:40'), kim: x.kim || x.kimOzg || 'apteka', kontr: '', q: 0, c: u }); });
  }
  AdminSim.sahifa('otchet-detal', (A, bd) => {
    const { D, h } = A; const S = st(A, 'dt', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], post: [], tur: [], q: '', tanl: null })); A.toliq(true);
    const tovs = () => D.tovarlar.filter(x => !S.q || x.nom.toLowerCase().includes(S.q)).sort((a, b) => a.nom.localeCompare(b.nom, 'ru'));
    if (!S.tanl) S.tanl = tovs()[0].id;
    // sarlavha (etalon a4-r05): «Детализация / <tovar (ishlab chiqaruvchi) (mamlakat)>»
    const sar = () => { A.sarlavha('Детализация', { orqaga: () => A.och('otchet') }); const t = A.tovar(S.tanl); const mm = maml(t.ich);
      A.app.querySelector('.hd .tt').innerHTML = `Детализация<span class="bc">/</span><b class="bt">${A.esc(t.nom)} (${A.esc(t.ich || '')})${mm ? ' (' + A.esc(mm) + ')' : ''}</b>`; };
    sar();
    const L = h('div', 'hb-pan', null, 'left:6px;width:calc(32.5% - 9px)'), R = h('div', 'hb-pan', null, 'right:6px;left:calc(32.5% + 3px)');
    // chap: … Поиск (F2) · ⟳ · ☰ (etalon: qidiruv ramkasiz)
    const tl1 = h('div', 'hb-tl'); const qd = qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; lj.qayta(tovs()); }); qd.style.borderColor = 'transparent';
    const lsb = h('span', 'hb-lsb', '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#3873D3" d="M3 6h12v2H3zm0 5h9v2H3zm0 5h12v2H3zm18-9l-4 5 4 5h-2.5l-4-5 4-5z"/></svg>');
    tl1.append(h('span', null, null, 'flex:1'), qd, syB(A, () => lj.qayta(tovs())), lsb);
    const lj = jadval(A, { key: 'dtL', cb: false, rows: tovs(), ust: [{ n: 'Наименование', so: 1, k: x => A.esc(x.nom), w: 246, o: 'nm' }, { n: 'Производитель', k: x => A.esc(x.ich), w: 164 },
      { n: 'Кол-во в упаковке', k: x => x.qadoq, o: 'n', w: 74 }, { n: '', k: () => '', w: 26 }], sel: x => x.id === S.tanl, onRow: x => { S.tanl = x.id; sar(); rj.qayta(dtRows(A)); } });
    L.append(tl1, lj);
    // o'ng: … [Сегодня] sana с · sana по · ⟳ · Фильтр · Экспорт EXCEL
    const sn = (v, bug) => { const e = h('div', 'hb-sn2', `<input value="${A.sana(v)}"><span class="ic">${KAL.replace(/#616161/g, '#424242')}</span>${bug ? '<span class="bg2">Сегодня</span>' : ''}`); return e; };
    const d1 = sn(S.dan, true), d2 = sn(S.po);
    const tl2 = h('div', 'hb-tl'); tl2.append(h('span', null, null, 'flex:1'), d1, d2, syB(A, () => rj.qayta(dtRows(A))), ftB(A, filtr), exB(A));
    const box = h('div', null, null, 'flex:1;position:relative;min-height:0;display:flex;flex-direction:column'); R.append(tl2, box);
    const NO = z => z.bosh || z.oxir;
    const rj = jadval(A, { key: 'dtR', thL: true, cb: false, rows: dtRows(A), jami: true, nk: z => z.i || '', jamiN: r => r.filter(z => !NO(z)).length, ust: [
      { n: 'Филиал', k: z => NO(z) ? '' : A.esc(A.filial(z.f).nom || ''), w: 120 },
      { n: 'Тип документа', k: z => z.bosh ? 'Начальный остаток' : z.oxir ? 'Конечный остаток' : z.tur, w: 150 }, { n: 'Док. номер', k: z => z.raqam || '', o: 'n', w: 64 },
      { n: 'Дата и время', k: z => A.sana(z.sana) + ' ' + z.soat, w: 112 }, { n: 'Кем изменен', k: z => z.kim || '', w: 62 }, { n: 'Контрагент', k: z => A.esc(z.kontr || ''), w: 118 },
      { n: 'Начальный остаток', k: z => z.oxir ? '' : A.fmtq(z.b), o: 'n', w: 66 },
      { n: 'Добавления', k: z => NO(z) || !z.q ? '' : A.fmtq(z.q), o: 'n', w: 74, jm: r => A.fmtq(r.reduce((s, z) => s + (z.q || 0), 0)) },
      { n: 'Изъятия', k: z => NO(z) || !z.c ? '' : A.fmtq(z.c), o: 'n', w: 74, jm: r => A.fmtq(r.reduce((s, z) => s + (z.c || 0), 0)) },
      { n: 'Конечный остаток', k: z => z.bosh ? '' : A.fmtq(z.e), o: 'n', w: 66 },
      { n: 'Покупная цена', k: z => NO(z) ? '' : dot(z.x), o: 'n', w: 84 }, { n: 'Наценка %', k: z => NO(z) ? '' : dot(z.x ? (z.ch / z.x - 1) * 100 : 0), o: 'n', w: 64 },
      { n: 'Розничная цена', k: z => NO(z) ? '' : dot(z.ch), o: 'n', w: 84 }],
      stk: { w: 34, k: z => NO(z) ? '' : `<span class="hb-och">${OCH}</span>` } });
    rj.style.position = 'relative'; rj.style.inset = 'auto'; rj.style.flex = '1'; box.appendChild(rj);
    bd.append(L, R);
    const rTr = () => [...rj.querySelectorAll('tbody tr.r')];
    A.dt = { filtr, chap: lj, ong: rj, sanaEl: [d1, d2], ustun: ustE(rj), th: thE(rj),
      topla: id => { const i = lj.rows.findIndex(x => x.id === id); return i < 0 ? null : trN(lj)(i + 1); }, tanla: id => { const tr = A.dt.topla(id); if (tr) tr.click(); return tr; },
      qator: n => rTr()[n], tur: tur => { const i = rj.rows.findIndex(z => z.tur === tur); return i < 0 ? null : rTr()[i]; }, strelka: n => { const tr = rTr()[n]; return tr && tr.querySelector('.hb-och'); } };
    // «Фильтр» (etalon a4-r05-filtr, 500 px): Филиалы · Поставщик · Тип документа · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), post: new Set(S.post), tur: new Set(S.tur) };
      t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), tn.fil, { hamma: false })); t.appendChild(F.post = tanlov(A, 'Поставщик', D.postavshiklar.map(p => [p.id, p.nom]), tn.post));
      t.appendChild(F.tur = tanlov(A, 'Тип документа', DT_TUR.map(x => [x, x]), tn.tur));
      const md = A.modal('Фильтр', t, { w: 410, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { fil: [], post: [], tur: [] }); rj.qayta(dtRows(A)); }],
        ['Применить', '', () => { Object.assign(S, { fil: [...tn.fil], post: [...tn.post], tur: [...tn.tur] }); rj.qayta(dtRows(A)); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.dt.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 18. СВОДНЫЙ ОТЧЕТ ПО НАИМЕНОВАНИЮ =======================
  // boshlang'ich tartib — nom bo'yicha, belgisiz (etalon a4-r18); ustun nomi bosilsa — kamayish bo'yicha (↓1), yana bosilsa — o'sish (↑1)
  // har dori bir marta: davrdagi sotuv (miqdor, xarid va sotuv narxidagi summa), «Наценка в сумах» = розничная − покупная, qoldiq; ustun nomini bosib tartiblash
  function sdRows(A) {
    const { D } = A; const S = A.hb.sd; const fl = S.fil.length ? S.fil : D.filiallar.map(f => f.id); const m = {};
    D.tovarlar.forEach(t => { m[t.id] = { tovar: t.id, n: 0, s: 0, x: 0 }; });
    chD(A, S.dan, S.po, S.fil).forEach(([c]) => c.qatorlar.forEach(q => { const z = m[q.tovar]; z.n += q.dona / (A.tovar(q.tovar).qadoq || 1); z.s += q.summa; z.x += q.xarid; }));
    if (fl.includes('f2') && !TL()) Object.assign(m.t2, { s: 1000000, x: 800000, nam: true });   // 4.5 t6 namunasi
    const kun = Math.round((new Date(S.po) - new Date(S.dan)) / 864e5) + 1; const yl = yolda(A);
    return Object.values(m).map(z => { const t = A.tovar(z.tovar); const pp = D.partiyalar.filter(p => p.tovar === z.tovar && fl.includes(p.filial) && p.dona > 0);
      z.o = pp.reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0); z.ox = pp.reduce((s, p) => s + p.xarid * p.dona / (p.qadoqdagi || 1), 0); z.or = pp.reduce((s, p) => s + p.chakana * p.dona / (p.qadoqdagi || 1), 0);
      z.perem = Math.round(pp.filter(p => A.filial(p.filial).tur === 'ТТ').reduce((s, p) => s + p.dona / (p.qadoqdagi || 1), 0) + z.n);
      z.mg = z.s - z.x; z.nt = z.x ? (z.s / z.x - 1) * 100 : 0; z.kun = z.o > 0 ? kun : 0;
      z.yl = yl.filter(y => y.tovar === z.tovar && fl.includes(y.filial)).reduce((s, y) => s + y.dona / (t.qadoq || 1), 0); z.nom = t.nom; z.ich = t.ich; return z; })
      .filter(z => !(S.nol && !z.n && !z.o && !z.perem) && (!S.kat.length || S.kat.includes(KAT(z.nom) === 'Rx (Рецептурные)' ? 'rx' : 'otc')) && (!S.q || z.nom.toLowerCase().includes(S.q)))
      .sort((a, b) => { const k = S.sk; const v = typeof a[k] === 'string' ? a[k].localeCompare(b[k], 'ru') : a[k] - b[k]; return (S.sd === 'desc' ? -v : v) || a.nom.localeCompare(b.nom, 'ru'); });
  }
  AdminSim.sahifa('otchet-svod', (A, bd) => {
    const { h } = A; const S = st(A, 'sd', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: [], kat: [], nol: true, sk: 'nom', sd: 'asc', ui: false, q: '', sel: null })); A.toliq(true);
    A.sarlavha('Сводный отчет по наименованию', { orqaga: () => A.och('otchet'), tugmalar: [deyB(A), qidB(A, 'Поиск (F2)', S.q, v => { S.q = v; qayta(); }), syB(A, () => qayta()), ftB(A, filtr), exB(A)] });
    const so = sk => S.ui && S.sk === sk ? { so: 1, sd: S.sd === 'desc' ? '↓' : '↑' } : {};
    const c = (n, sk, f, w, o2 = {}) => Object.assign({ n, sk, k: z => f(z), w }, so(sk), o2);
    const ust = () => [c('Наименование', 'nom', z => A.esc(z.nom), 246, { o: 'nm' }), c('Производитель', 'ich', z => A.esc(z.ich), 164),
      c('Кол-во перемещение', 'perem', z => A.fmtq(z.perem), 80, { o: 'n', jm: r => A.fmtq(r.reduce((s, z) => s + z.perem, 0)) }),
      c('Продажи Кол-во', 'n', z => A.fmtq(z.n), 84, { o: 'n', jm: r => A.fmtq(r.reduce((s, z) => s + z.n, 0)) }),
      c('Продажи Сумма покупная', 'x', z => dot(z.x), 96, { o: 'n', jm: r => dot(r.reduce((s, z) => s + z.x, 0)) }),
      c('Продажи Сумма розничная', 's', z => dot(z.s), 96, { o: 'n', jm: r => dot(r.reduce((s, z) => s + z.s, 0)) }),
      c('Рассчитанный наценка', 'nt', z => dot(z.nt) + '%', 66, { o: 'n' }), c('Наценка в сумах', 'mg', z => dot(z.mg), 96, { o: 'n', jm: r => dot(r.reduce((s, z) => s + z.mg, 0)) }),
      c('Мин. кол-во для продажи', null, () => '', 70), c('Остаток на дату', 'o', z => A.fmtq(z.o), 74, { o: 'n' }),
      c('Остаток Сумма покупная', 'ox', z => dot(z.ox), 96, { o: 'n' }), c('Остаток Сумма розничная', 'or', z => dot(z.or), 96, { o: 'n' }),
      c('Присутствие в остатке / день', 'kun', z => z.kun, 86, { o: 'n' }), c('В пути', 'yl', z => A.fmtq(z.yl), 56, { o: 'n' }), c('Категория', null, z => KAT(z.nom), 140)];
    const o = { key: 'sd', thL: true, rows: sdRows(A), jami: true, ust: ust(), sel: (z, i) => S.sel ? z.tovar === S.sel : i === 0, onRow: z => { S.sel = z.tovar; },
      stk: { w: 30, k: () => '' }, thBos: u => { S.ui = true; if (S.sk === u.sk) S.sd = S.sd === 'desc' ? 'asc' : 'desc'; else { S.sk = u.sk; S.sd = 'desc'; } S.sel = null; qayta(); } };
    const jd = jadval(A, o); bd.appendChild(jd);
    function qayta() { o.ust = ust(); jd.qayta(sdRows(A)); }
    A.sd = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), tartib: (sk, sd) => { S.ui = true; S.sk = sk; S.sd = sd || 'desc'; S.sel = null; qayta(); },
      topla: tovar => { const i = jd.rows.findIndex(z => z.tovar === tovar); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r18-filtr, 600 px): Дата c (+ Сегодня) · По · Филиал(ы) · Категория · ☑ Скрыть нулевые позиции · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const tn = { fil: new Set(S.fil), kat: new Set(S.kat) };
      t.appendChild(davr(A, S, F, 'Дата c')); t.appendChild(F.fil = tanlov(A, 'Филиал(ы)', filR(A), tn.fil));
      t.appendChild(F.kat = tanlov(A, 'Категория', [['rx', 'Rx (Рецептурные)'], ['otc', 'OTC (Безрецептурные)']], tn.kat)); t.appendChild(F.nol = belgiF(A, 'Скрыть нулевые позиции', S.nol));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: [], kat: [], nol: true }); qayta(); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...tn.fil], kat: [...tn.kat], nol: F.nol.on }); qayta(); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.sd.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });

  // ======================= 22. ОТЧЁТ О ДОХОДАХ И РАСХОДАХ =======================
  // har kun — bitta qator: «Выручка» (kunlik savdo), «Валовая прибыль» (savdo − xarid), «Расходы» (kassada pul operatsiyalarida chiqim — namuna), «Прибыль» = Валовая − Расходы
  const RASX = [[-2, 500000], [-6, 85000], [-9, 150000], [-16, 60000], [-23, 500000]];   // Аптека №1 xarajatlari (namuna)
  function drRows(A) {
    const S = A.hb.dr; const m = {}; const z0 = sana => m[sana] || (m[sana] = { sana, v: 0, x: 0, r: 0 });
    chD(A, S.dan, S.po, S.fil).forEach(([c]) => { const z = z0(c.sana); c.qatorlar.forEach(q => { z.v += q.summa; z.x += q.xarid; }); });
    if (!S.fil.length || S.fil.includes('f2')) RASX.forEach(([d, s]) => { const sn = AdminData.kunQosh(A.D.bugun, d); if (sn >= S.dan && sn <= S.po) z0(sn).r += s; });
    return Object.values(m).map(z => { z.g = z.v - z.x; z.p = z.g - z.r; return z; }).sort((a, b) => S.sd === 'asc' ? a.sana.localeCompare(b.sana) : b.sana.localeCompare(a.sana));
  }
  AdminSim.sahifa('otchet-doxod', (A, bd) => {
    const { h } = A; const S = st(A, 'dr', () => ({ dan: oyOldin(A), po: A.D.bugun, fil: A.D.filiallar.map(f => f.id), sd: 'desc' })); A.toliq(true);
    A.sarlavha('Отчёт о доходах и расходах', { orqaga: () => A.och('otchet'), tugmalar: [syB(A, () => jd.qayta(drRows(A))), ftB(A, filtr), exB(A)] });
    const o = { key: 'dr', thL: true, cb: false, rows: drRows(A), jami: true, sel: (z, i) => i === 0, ust: [{ n: 'Дата', so: 1, sd: '↓', k: z => A.sana(z.sana), w: 145 },
      num('Выручка', z => z.v, 337), num('Валовая прибыль', z => z.g, 646), num('Расходы', z => z.r, 366), num('Прибыль', z => z.p, 395)], stk: { w: 46, k: () => '' } };
    const jd = jadval(A, o); bd.appendChild(jd);
    A.dr = { filtr, jadval: jd, qator: trN(jd), th: thE(jd), ustun: ustE(jd), rasxod: () => { const i = jd.rows.findIndex(z => z.r > 0); return i < 0 ? null : trN(jd)(i + 1); } };
    // «Фильтр» (etalon a4-r22-filtr, 600 px): Филиалы (hammasi tanlangan) · Дата c (+ Сегодня) · По · Сбросить | Применить
    function filtr() {
      const t = h('div'); const F = {}; const sf = new Set(S.fil);
      t.appendChild(F.fil = tanlov(A, 'Филиалы', filR(A), sf)); F.fil.querySelector('.hb-in').classList.add('ko'); t.appendChild(davr(A, S, F, 'Дата c'));
      const md = A.modal('Фильтр', t, { w: 492, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { dan: oyOldin(A), po: A.D.bugun, fil: A.D.filiallar.map(f => f.id) }); jd.qayta(drRows(A)); }],
        ['Применить', '', () => { Object.assign(S, { dan: F.dan.iso || S.dan, po: F.po.iso || S.po, fil: [...sf] }); jd.qayta(drRows(A)); }]] });
      md.el.classList.add('hb-md'); yopDd(md.el); A.dr.F = Object.assign({ el: md.el, yop: md.yop, btn: fBtn(md.el) }, F); return md;
    }
  });
  // umumiy ilgak (4.6–4.14, admin-hisobot-<harf>.js): yordamchilar va «Основной отчет» ochish xaritasi — tashqi fayllar OCH_ASOSIY ga o'z sahifasini qo'shadi
  AdminSim.HB = { TL, yolda, OCH_ASOSIY, ASOSIY, dot, oid, KAT, S0, st, oyOldin, jadval, tanlov, sanaF, belgiF, yopDd, deyB, qidB, syB, ftB, exB, obB, bar, davr, num, fBtn, trN, thE, ustE, chD, filR, partiyalar, xash, pad2, CB, PG, OCH, KAL, LUP, LIST, IBTN };
})();
