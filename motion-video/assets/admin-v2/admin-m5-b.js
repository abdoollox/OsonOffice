// Admin simulyatsiyasi — 5-modul (5.5, 5.6, 5.13): «Пользователи» (1.1.7 ko'rinishi), «Пользователь | Новый», «Пользователь (login)»,
// «Доступ | Редактировать», «Доступы | login» (ADMIN / KASSA / MOBILE daraxti), «Фильтр» (Филиал, Только активные, ruxsatlar ro'yxati);
// «Торговые точки (Касса)» → «Чеки» (+ «Фильтр» «Состояние», «В документе») va «Смены» (+ «В документе» Приход / Расход).
// Etalonlar: oson-kassa-kurs/admin/etalon/a5-polz*.jpg, a5-dostup*.jpg, a5-dostupy-*.jpg, a5-cheki*.jpg, a5-smeny*.jpg (test Admin 1.1.7, 05.12)
//   va otajon/o5-*.png (Otajon aka videolari: 16 — cheklar/smena to'la holati, o'chirilgan chek; 19-20 — qisman belgi, qidiruv).
// O'lchamlar — asl CSS px (dialog 600 / 1200 px, ustun kengliklari etalon DOM'idan).
// Sahifalar: A.och('polz-5') — «Пользователи» (admin-uprav.js dagi 'polz' ga tegilmaydi; menyuda «Пользователи» belgisi A.m5b.och bilan yoqiladi),
//   A.och('tt') — «Чеки», A.och('tt-smeny') — «Смены» (chap menyu «Торговые точки (Касса)» → Чеки | Смены | Еще).
// Video skripti uchun: A.m5b (pastda — API).
(function () {
  AdminSim.talaba = AdminSim.talaba || (() => window.SIM_TALABA === true);
  const IK = {
    fil: 'M12,10A3.5,3.5 0 0,0 15.5,6.5A3.5,3.5 0 0,0 12,3A3.5,3.5 0 0,0 8.5,6.5A3.5,3.5 0 0,0 12,10M12,5A1.5,1.5 0 0,1 13.5,6.5A1.5,1.5 0 0,1 12,8A1.5,1.5 0 0,1 10.5,6.5A1.5,1.5 0 0,1 12,5M15,20A1,1 0 0,0 14,19H13V17H19V15.5C19,13.57 15.87,12 12,12C8.13,12 5,13.57 5,15.5V17H11V19H10A1,1 0 0,0 9,20H2V22H9A1,1 0 0,0 10,23H14A1,1 0 0,0 15,22H22V20H15M7.61,15C8.39,14.53 9.89,14 12,14C14.11,14 15.61,14.53 16.39,15H7.61Z',
    dos: 'M5.8 10C5.4 8.8 4.3 8 3 8C1.3 8 0 9.3 0 11S1.3 14 3 14C4.3 14 5.4 13.2 5.8 12H7V14H9V12H11V10H5.8M3 12C2.4 12 2 11.6 2 11S2.4 10 3 10 4 10.4 4 11 3.6 12 3 12M16 4C13.8 4 12 5.8 12 8S13.8 12 16 12 20 10.2 20 8 18.2 4 16 4M16 10.1C14.8 10.1 13.9 9.2 13.9 8C13.9 6.8 14.8 5.9 16 5.9C17.2 5.9 18.1 6.8 18.1 8S17.2 10.1 16 10.1M16 13C13.3 13 8 14.3 8 17V20H24V17C24 14.3 18.7 13 16 13M22.1 18.1H9.9V17C9.9 16.4 13 14.9 16 14.9C19 14.9 22.1 16.4 22.1 17V18.1Z',
    pen: 'M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z',
    dub: 'M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z',
    eye: 'M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z',
    cal: 'M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z',
    lupa: 'M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z',
    x: 'M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z',
    clr: 'M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z',
    multi: 'M22,16A2,2 0 0,1 20,18H8C6.89,18 6,17.1 6,16V4C6,2.89 6.89,2 8,2H20A2,2 0 0,1 22,4V16M16,20V22H4A2,2 0 0,1 2,20V7H4V20H16Z',
    ong: 'M10,17L15,12L10,7V17Z', pas: 'M7,10L12,15L17,10H7Z',
    chk: 'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z', min: 'M19,13H5V11H19V13Z',
    key: 'M22,18V22H18V19H15V16H12L9.74,13.74C9.19,13.91 8.61,14 8,14A6,6 0 0,1 2,8A6,6 0 0,1 8,2A6,6 0 0,1 14,8C14,8.61 13.91,9.19 13.74,9.74L22,18M7,5A2,2 0 0,0 5,7A2,2 0 0,0 7,9A2,2 0 0,0 9,7A2,2 0 0,0 7,5Z',
    ref: 'M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z',
    gear: 'M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z',
  };
  const ik = (n, s = 18, c = 'currentColor') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${c}"><path d="${IK[n]}"/></svg>`;

  const CSS = `
.ad .m5-tb table.g { table-layout:fixed; width:max-content; min-width:100%; }
.ad .m5-tb table.g td { font-size:13px; height:26px; padding:2px 5px; border-right:1px solid #EEF0F3; }
.ad .m5-tb table.g th { font-size:11px; padding:4px 5px; height:38px; vertical-align:middle; border-right:1px solid #EEF0F3; }
.ad .m5-tb table.g th.lg { font-weight:700; color:#111827; position:relative; }
.ad .m5-tb table.g th.lg .ui-sr { right:4px; top:1px; font-size:12px; }
.ad .m5-tb table.g tr.ud td { text-decoration:line-through; }
.ad .m5-tb table.g tr.vz td { background:#FFC0CB; }
.ad .m5-tb table.g tr.sel td { background:#E3EEFB; }
.ad .m5-tb table.g tr.vz.sel td { background:#F4B3C0; }
.ad .m5-tb table.g tr.jm td { font-weight:700; }
.ad .m5-ak { display:flex; align-items:center; gap:2px; }
.ad .m5-ak > span { width:35px; height:26px; display:grid; place-items:center; cursor:pointer; color:#9AA7C0; }
.ad .m5-ak > span.sw { width:44px; }
.ad .m5-sw { position:relative; width:36px; height:20px; border-radius:10px; background:#3873D3; opacity:.9; display:inline-block; }
.ad .m5-sw:after { content:''; position:absolute; right:3px; top:3px; width:14px; height:14px; border-radius:50%; background:#fff; }
.ad .m5-sw.off { background:#BFC5CE; } .ad .m5-sw.off:after { right:auto; left:3px; }
.ad .m5-cb { width:18px; height:18px; border:2px solid #757575; border-radius:2px; display:inline-grid; place-items:center; flex:none; box-sizing:border-box; background:#fff; vertical-align:middle; cursor:pointer; }
.ad .m5-cb.on, .ad .m5-cb.qis { background:#3873D3; border-color:#3873D3; } .ad thead .m5-cb.qis { background:#5F6368; border-color:#5F6368; }
.ad .m5-cb svg { width:16px; height:16px; }
.ad .m5-md { background:#fff; border-radius:4px; box-shadow:0 11px 15px -7px rgba(0,0,0,.2),0 24px 38px 3px rgba(0,0,0,.14); display:flex; flex-direction:column; font-size:13px; color:#1F2937; }
.ad .m5-mh { height:58px; flex:none; display:flex; align-items:center; padding:10px 22px 0 22px; font-size:20px; color:#1F2937; }
.ad .m5-mh small { font-size:14px; margin-left:6px; } .ad .m5-mh i { font-style:normal; margin-left:6px; }
.ad .m5-x { margin-left:auto; width:40px; height:36px; border:1px solid #676B92; border-radius:4px; display:grid; place-items:center; color:#676B92; cursor:pointer; }
.ad .m5-mb { padding:6px 22px 0; flex:1; min-height:0; display:flex; flex-direction:column; }
.ad .m5-mf { flex:none; display:flex; gap:16px; justify-content:center; padding:14px 22px 18px; }
.ad .m5-bt { height:36px; border:none; border-radius:4px; background:#3873D3; color:#fff; font-size:14px; font-weight:500; letter-spacing:.2px; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; }
.ad .m5-bt.rd { background:#FF5252; }
.ad .m5-lb { font-size:12px; color:#4B5563; margin-bottom:6px; }
.ad .m5-in { position:relative; height:32px; border:1px solid #9CA3AF; border-radius:4px; display:flex; align-items:center; padding:0 10px; font-size:14px; color:#111827; background:#fff; }
.ad .m5-in.fk { border:2px solid #3873D3; padding:0 9px; }
.ad .m5-in.dis { border-color:#D1D5DB; color:#9CA3AF; }
.ad .m5-in .v { flex:1; white-space:nowrap; overflow:hidden; } .ad .m5-in .ph { color:#9CA3AF; }
.ad .m5-in .ic { color:#4B5563; display:grid; place-items:center; margin-left:6px; }
.ad .m5-in .cr { width:1px; height:18px; background:#111; display:inline-block; vertical-align:middle; margin-left:1px; }
.ad .m5-in.sel .ic { color:#6B7280; }
.ad .m5-av { width:74px; height:96px; border:1px solid #D1D5DB; font-size:10px; padding:10px 8px; line-height:2; color:#111827; }
.ad .m5-ng { display:grid; grid-template-columns:236px 236px; gap:16px 52px; padding:0 14px; }
.ad .m5-ng > div { min-width:0; }
/* Доступы daraxti */
.ad .m5-tabs { display:flex; align-items:center; height:42px; margin-top:4px; }
.ad .m5-tabs span { height:42px; padding:0 14px; display:grid; place-items:center; font-size:13px; font-weight:500; letter-spacing:1.1px; color:rgba(0,0,0,.54); border-bottom:2px solid transparent; cursor:pointer; }
.ad .m5-tabs span.on { color:#3873D3; border-bottom-color:#3873D3; background:#EBF1FB; }
.ad .m5-tabs .ml { margin-left:auto; width:40px; height:36px; border:1px solid #3873D3; border-radius:4px; display:grid; place-items:center; color:#3873D3; }
.ad .m5-tr { flex:1; overflow:hidden; position:relative; margin-top:8px; border-right:4px solid transparent; }
.ad .m5-tr .sc { position:absolute; right:-4px; top:6px; width:4px; height:120px; border-radius:2px; background:#C1C1C1; }
.ad .m5-nd { height:40px; display:flex; align-items:center; gap:10px; font-size:13px; color:#1F2937; cursor:pointer; }
.ad .m5-nd.akt { background:#F1F1F1; }
.ad .m5-nd .ar { width:24px; height:24px; display:grid; place-items:center; color:#757575; flex:none; border-radius:50%; }
.ad .m5-nd.akt .ar.ok { background:#E0E0E0; }
.ad .m5-nd .q { color:#F08C2B; }
/* jadvalli dialoglar */
.ad .m5-jt { border-top:1px solid #E5E7EB; overflow:hidden; position:relative; }
.ad .m5-jt table { width:100%; border-collapse:collapse; table-layout:fixed; font-size:13px; }
.ad .m5-jt th { font-size:11px; font-weight:400; color:#4B5563; text-align:left; height:26px; padding:0 6px; border-bottom:1px solid #E5E7EB; border-right:1px solid #EEF0F3; }
.ad .m5-jt td { height:26px; padding:0 6px; border-bottom:1px solid #EEF0F3; border-right:1px solid #EEF0F3; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ad .m5-jt td:first-child, .ad .m5-jt th:first-child { text-align:center; padding:0; }
.ad .m5-jt tr.hv td { background:#F5F5F5; }
.ad .m5-fil2 { display:grid; grid-template-columns:560px auto; gap:0 14px; align-items:start; }
.ad .m5-ta { display:flex; flex-direction:column; gap:6px; } .ad .m5-ta .m5-lb { margin:0; }
/* Чеки / Смены */
.ad .m5-past-h { position:absolute; left:6px; right:6px; top:0; height:34px; display:flex; align-items:center; gap:8px; background:#fff; padding:0 8px; font-weight:600; font-size:13px; }
.ad .m5-past-h .ln { flex:1; height:1px; background:#E3E7EC; }
.ad .m5-past-h .btn { font-weight:400; }
.ad .m5-qr { width:22px; height:22px; padding:0; margin:0 auto; border:1px solid transparent; border-radius:4px; background:none; color:#3873D3; display:grid; place-items:center; cursor:pointer; }
.ad .m5-qr.och { background:#EAF1FD; border-color:#7DAAF0; }
.ad .m5-tb table.g tr.m5-mk td { height:auto !important; padding:0 !important; background:#fff; border-right:0; }
.ad .m5-mkp { position:relative; margin:6px 120px 8px 32px; border:1px solid #B9D2F6; border-radius:4px; background:#fff; color:#1F2937; font-size:11.5px; line-height:15px; }
.ad .m5-mkp::before { content:''; position:absolute; right:4px; top:-6px; width:9px; height:9px; background:#EAF1FD; border:1px solid #B9D2F6; border-right:0; border-bottom:0; transform:rotate(45deg); }
.ad .m5-mkp > div { display:flex; position:relative; } .ad .m5-mkp > div > span { padding:4px 10px; } .ad .m5-mkp > div > span:first-child { flex:1; }
.ad .m5-mkp > div > span:last-child { width:88px; text-align:right; border-left:1px solid #DCE7F8; }
.ad .m5-mkp .b { background:#EAF1FD; font-weight:600; border-radius:3px 3px 0 0; border-bottom:1px solid #DCE7F8; }
.ad .btn.m5-dis { background:#E0E0E0; color:#A3A3A3; cursor:default; }
.ad .m5-cbx { width:16px; height:16px; border:1.5px solid #6B7280; border-radius:2px; display:inline-grid; place-items:center; vertical-align:middle; }
.ad .m5-cbx.on { background:#3873D3; border-color:#3873D3; }
.ad .m5-cbx svg { width:14px; height:14px; }
.ad .m5-sm { position:absolute; left:6px; right:6px; top:34px; bottom:6px; overflow:hidden; background:#fff; font-size:13px; }
.ad .m5-sm .r { display:flex; height:24px; align-items:center; border-bottom:1px solid #EEF0F3; }
.ad .m5-sm .r span { padding:0 6px; } .ad .m5-sm .r span:first-child { flex:1; }
.ad .m5-sm .r span.n { width:110px; text-align:right; border-left:1px solid #E3E7EC; height:24px; line-height:24px; }
.ad .m5-sm .r.g { background:#F1F3F5; font-weight:700; } .ad .m5-sm .r.j { font-weight:700; border-top:2px solid #E3E7EC; }
.ad .m5-dd { position:absolute; background:#fff; box-shadow:0 5px 5px -3px rgba(0,0,0,.2),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12); border-radius:4px; z-index:30; padding:4px 0; }
.ad .m5-dd div { height:40px; display:flex; align-items:center; padding:0 16px; font-size:13px; color:#1F2937; cursor:pointer; }
.ad .m5-dd div.on { color:#3873D3; background:#E8EEF9; }
.ad .m5-dd div.hv { background:#F1F1F1; }
.ad .m5-ff { display:flex; flex-direction:column; gap:0; }
.ad .m5-ff > div { margin-bottom:8px; } .ad .m5-ff .m5-lb { margin-bottom:4px; }
.ad .m5-r2 { display:grid; grid-template-columns:1fr 1fr; gap:0 8px; }
.ad .m5-bugun { color:#3873D3; text-align:right; font-size:12px; margin-top:2px; }
.ad .m5-i { font:italic 700 16px/1 'Times New Roman', Georgia, serif; color:#111; }
`;
  let cssBor = false;
  const css = () => { if (cssBor) return; cssBor = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };

  // ---------------------------------------------------------------- ma'lumot
  const KASSA_D = ['Касса', [
    ['История чеков', ['Возврат от клиента', 'История чеков просмотр', 'История моих чеков', 'Показать итоги']],
    ['Смена', ['Смена просмотр', 'Открыть и закрыть смену', 'История кассовых смен', 'Показать итоги']],
    ['X, Z отчеты', ['Открыт и закрыт Z отчет', 'Просмотр']], ['Поиск по филиалам', ['Поиск по филиалам']],
    ['Денежные операции', ['Клиенты - Платежи по кредиту', 'Клиенты - Проверка баланса', 'Клиенты - Взаиморасчеты', 'Поставщики - Оплата поставщикам', 'Поставщики - Взаиморасчеты', 'Приход/Расход']],
    ['Отчеты', ['Движение товара', 'Детализация', 'Продажа по кассирам', 'Система баллов']], ['Настройки', ['Виртуальная касса', 'Реквизиты чека']] /* asl 1.1.7 tartibi — dom/a5-dostupy-kassa-toliq.html (5.6, 09.12) */,
    ['Продажа', ['Продажа', 'Оплата в продаже', 'Отложить чек', 'Продолжить отложенный чек', 'Скидка в окне чека', 'Скидка в окне оплаты', 'Предварительный чек', 'Исходящее перемещение', 'Отложенные чеки - Отметить всё как проверенное']],
  ]];
  const ADMIN_B = ['Главная', 'Поступление', 'Исходящее перемещение', 'Входящее перемещение', 'Переоценка', 'Дистрибюция', 'Инвентаризация (v2)', 'Инвентаризация', 'Списание',
    'Возврат поставщику', 'Поставщик', 'Отказ', 'Клиент', 'Торговые точки (Касса)', 'Документы GPP', 'Отчеты', 'Справочники', 'Доп. функции', 'Управления', 'Мотивация', 'Страхование'];
  // etalon a5-dostupy-postuplenie, a5-dostupy-vhod, a5-polz-filtr (Списание); qolganlari ochib ko'rsatilmaydi (ichi — yashirin bitta barg)
  const ADMIN_ICH = {
    'Главная': [['Меню', ['Главная']]],
    'Поступление': [['Меню', ['Все', 'Редактируются', 'Активированные']], ['Действие', ['Создать', 'Редактировать', 'Активировать', 'Деактивировать', 'Удалить', 'Импорт']]],
    'Входящее перемещение': [['Меню', ['Все', 'Отправленные', 'Активированные', 'Проверка']], ['Действие', ['Активировать', 'Проверка']]],
    'Списание': [['Меню', ['Все', 'Редактируются', 'В ожидании', 'Активированные']], ['Действие', ['Создать', 'Редактировать', 'Активировать', 'Деактивировать', 'Удалить']]],
  };
  // daraxt tugunlari: { nom, yol, bolalar:[...]|null, yashirin }
  function tugun(nom, ota, ich) {
    const yol = ota ? ota + '/' + nom : nom;
    const t = { nom, yol, bolalar: null };
    if (ich === null) t.bolalar = [{ nom: '*', yol: yol + '/*', bolalar: null, yashirin: true }];
    else if (ich) t.bolalar = ich.map(x => Array.isArray(x) ? tugun(x[0], yol, x[1]) : tugun(x, yol));
    return t;
  }
  const DARAXT = {
    ADMIN: ADMIN_B.map(b => tugun(b, 'ADMIN', ADMIN_ICH[b] || null)),
    KASSA: [tugun(KASSA_D[0], 'KASSA', KASSA_D[1])],
    MOBILE: [tugun('Мобильное приложение', 'MOBILE', [['Управления', ['Доступ к приложению']]])],
  };
  const barglar = t => !t.bolalar ? [t] : t.bolalar.flatMap(barglar);
  const HAMMA = Object.values(DARAXT).flat().flatMap(barglar);
  const topT = yol => { const p = yol.split('/'); let arr = DARAXT[p[0]], t = null; for (let i = 1; i < p.length; i++) { t = (arr || []).find(x => x.nom === p[i]); if (!t) return null; arr = t.bolalar; } return t; };
  // «Фильтр» ro'yxati (Описание / Группа / Подгруппа) — etalon a5-polz-filtr tartibida boshlanadi
  const FQ = (() => {
    const L = HAMMA.filter(b => !b.yashirin).map(b => { const p = b.yol.split('/');
      return p[0] === 'ADMIN' ? { o: p[3], g: p[1], pg: p[2], yol: b.yol } : p[0] === 'KASSA' ? { o: p[3], g: 'Касса', pg: p[2], yol: b.yol } : { o: p[3], g: 'Мобильное приложение', pg: p[2], yol: b.yol }; });
    const tartib = [x => x.g === 'Мобильное приложение', x => x.g === 'Главная', x => ['История чеков', 'Смена', 'X, Z отчеты', 'Поиск по филиалам'].includes(x.pg) && x.g === 'Касса',
      x => x.g === 'Поступление' && x.pg === 'Меню', x => x.g === 'Касса' && ['Денежные операции', 'Отчеты'].includes(x.pg), x => x.g === 'Поступление', x => x.g !== 'Касса', () => true];
    const out = []; tartib.forEach(f => L.forEach(x => { if (!out.includes(x) && f(x)) out.push(x); })); return out;
  })();

  function baza(A) {
    const D = A.D; if (D.m5b) return D.m5b;
    const b = D.bugun, k = AdminData.kunQosh;
    const users = [
      { login: 'apteka', fio: 'apteka', tel: '+998 77 777 77 77', gpp: '', yar: '2023-04-11 17:19', kim: 'system', ozg: k(b, -107) + ' 15:20', ozgKim: 'admin', faol: true, pin: '1796413301' },
      { login: 'kassir', fio: 'kassir', tel: '', gpp: '', yar: '2023-04-11 17:19', kim: 'system', ozg: k(b, -101) + ' 10:42', ozgKim: 'apteka', faol: true, pin: '1796413372' },
      { login: 'farm1', fio: 'Toshmatova Malika', tel: '+998 90 111 00 02', gpp: k(b, 163), yar: k(b, -420) + ' 09:12', kim: 'apteka', ozg: k(b, -35) + ' 11:05', ozgKim: 'apteka', faol: true, pin: '1796413388' },
      { login: 'farm2', fio: 'Yusupov Bekzod', tel: '+998 93 245 18 70', gpp: k(b, 212), yar: k(b, -260) + ' 14:30', kim: 'apteka', ozg: k(b, -12) + ' 09:47', ozgKim: 'apteka', faol: true, pin: '1796413395' },
      { login: 'farm0', fio: 'Qodirov Sardor', tel: '+998 97 310 44 15', gpp: k(b, -40), yar: k(b, -700) + ' 10:05', kim: 'apteka', ozg: k(b, -60) + ' 18:02', ozgKim: 'apteka', faol: false, pin: '1796413310' },
    ];
    const hamma = v => Object.fromEntries(HAMMA.map(x => [x.yol, v(x.yol)]));
    const perm = {
      apteka: hamma(() => true), kassir: hamma(y => y.startsWith('KASSA/')), farm1: hamma(y => !y.startsWith('MOBILE/')),
      farm2: hamma(y => y.startsWith('KASSA/') || y.startsWith('ADMIN/Поступление/') || y.startsWith('ADMIN/Списание/Меню/') || y.startsWith('ADMIN/Главная/')),
      farm0: hamma(y => y.startsWith('KASSA/')),
    };
    // o'quvchi rejimi: farm3 (Aliyeva Nodira) ham ro'yxatda, kassir — Karimov Jasur (vazifalar 2.3, 5.6 shu loginlar bilan yozilgan; videoda o'zgarmaydi)
    if (AdminSim.talaba()) {
      users.find(u => u.login === 'kassir').fio = 'Karimov Jasur';
      users.push({ login: 'farm3', fio: 'Aliyeva Nodira', tel: '+998 90 123 45 67', gpp: '', yar: k(b, -90) + ' 10:15', kim: 'apteka', ozg: k(b, -30) + ' 12:40', ozgKim: 'apteka', faol: true, pin: '1796413402' });
      perm.farm3 = yangiPerm();
    }
    const fil = Object.fromEntries(users.map(u => [u.login, D.filiallar.map(f => f.id)]));
    D.m5b = { users, perm, fil, pzF: { akt: true, ruxsat: [], filial: '' }, chF: { sost: 'Только активные чеки' }, ch: cheklar(A), sm: smenalar(A) };
    // o'quvchi rejimi: holat (seed) faqat D.foydalanuvchilar ni bergan bo'lsa — uning GPP / telefon / faollik qiymatlari yagona ro'yxatga ko'chiriladi
    if (AdminSim.talaba() && Array.isArray(D.foydalanuvchilar)) D.foydalanuvchilar.forEach(f => {
      let u = users.find(x => x.login === f.login);
      if (!u) { u = { login: f.login, fio: f.fio || f.login, tel: '', gpp: '', yar: f.yaratildi || b + ' 09:00', kim: f.kim || 'apteka', ozg: f.ozgartirildi || b + ' 09:00', ozgKim: 'apteka', faol: true, pin: String(1796413500 + users.length) }; users.push(u); perm[u.login] = yangiPerm(); D.m5b.fil[u.login] = D.filiallar.map(x => x.id); }
      if (f.fio && f.fio !== f.login) u.fio = f.fio; if (f.tel != null) u.tel = f.tel; if (f.gpp != null) u.gpp = f.gpp; if (f.faol != null) u.faol = f.faol !== false;
    });
    if (AdminSim.talaba()) oyna(A);
    return D.m5b;
  }
  // YAGONA FOYDALANUVCHI MODELI (o'quvchi rejimi): asosiy ro'yxat — D.m5b.users; D.foydalanuvchilar (admin-uprav.js, «Уведомления» → GPP ogohlantirishi shundan o'qiydi)
  //   har o'zgarishdan keyin shu yerdan qayta yoziladi. Video rejimida ikki model avvalgidek alohida (eski videolar kadri o'zgarmasin).
  function oyna(A) {
    const D = A.D; if (!D.m5b) return;
    D.foydalanuvchilar = D.m5b.users.map(u => ({ login: u.login, fio: u.fio, tel: u.tel || '', gpp: u.gpp || '', faol: u.faol !== false, yaratildi: u.yar, kim: u.kim, ozgartirildi: u.ozg }));
  }
  // o'zgarishni saqlash: o'quvchi rejimida D.foydalanuvchilar ham yangilanadi
  const saqla = A => { if (AdminSim.talaba()) oyna(A); A.saqla(); };
  // «дд.мм.гггг» → ISO; bo'sh → ''; noto'g'ri → null
  const isoSana = s => { s = String(s || '').trim(); if (!s) return ''; let m = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? s : null; };
  const yangiPerm = () => Object.fromEntries(HAMMA.map(x => [x.yol, x.yol.startsWith('KASSA/') || x.yol.startsWith('ADMIN/Главная/')]));
  const hozir = A => A.D.bugun + ' ' + new Date().toTimeString().slice(0, 5);

  // cheklar (bugun, «Аптека №1», smena 128) — misol chek №4 526: 100 000 − 5 000 = 95 000 (5.13 t4)
  const MAMLAKAT = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Узбекистан', 'Нова Фарм': 'Узбекистан', 'Реал Фарм': 'Узбекистан', 'Хинон': 'Венгрия', 'Байэр': 'Германия',
    'ГСК': 'Великобритания', 'Санофи': 'Франция', 'Медана': 'Польша', 'Эгис': 'Венгрия', 'Берлин-Хеми': 'Германия', 'Сандоз': 'Швейцария' };
  function cheklar(A) {
    const T = nom => A.D.tovarlar.find(t => t.nom === nom) || { nom, ich: '' };
    // [nomer, soat, tur, fiskal, qatorlar [[tovar, soni(уп), narx, chegirma%]], to'lov {naqd, uz, humo, click, payme}, xaridor, kim, o'chirilgan, o'chirilgan tovar]
    const R = [
      [4519, '08:14', 's', true, [['Парацетамол 500мг №10', 2, 4900, 0]], { naqd: 1 }, '', 'farm1'],
      [4520, '08:37', 's', true, [['Но-шпа 40мг №24', 0.25, 43200, 0, '6 шт.', '010599990012348721000041827391UZF092kT7wQm4ZrX2Lp9Vb6HsNc3Jd8GyEu1Fa5RoMi0KtWq='], ['Аторвастатин 20мг №30', 1, 35000, 0]], { uz: 1 }, '', 'farm1'],
      [4521, '09:05', 's', false, [['Лоратадин 10мг №10', 1, 9800, 0]], { naqd: 1 }, '', 'farm1'],
      [4522, '09:41', 's', true, [['Амоксициллин 500мг №16', 1, 23900, 0], ['Аквамарис спрей 30мл', 1, 69500, 0]], { humo: 1 }, '', 'farm2'],
      [4523, '10:12', 's', true, [['Ибупрофен 400мг №20', 1, 15000, 0]], { naqd: 1 }, '', 'farm2', true],
      [4524, '10:28', 'v', true, [['Супрастин 25мг №20', 1, 33600, 0]], { naqd: 1 }, '', 'farm1'],
      [4525, '11:03', 's', true, [['Магне B6 №50', 1, 137400, 3]], { click: 1 }, 'Aliyev Sanjar', 'farm2'],
      [4526, '11:46', 's', true, [['Вольтарен эмульгель 50г', 1, 60000, 5], ['Аквадетрим капли 10мл', 1, 40000, 5]], { uz: 1 }, 'Rasulova Kamola', 'farm1'],
      [4527, '12:20', 's', true, [['Омепразол 20мг №30', 1, 17200, 0], ['Смекта пак. №10', 1, 61200, 0], ['Регидрон пак. №20', 1, 55800, 0]], { naqd: 1 }, '', 'farm2', false, 1],
      [4528, '12:58', 's', true, [['Аспирин Кардио 100мг №28', 1, 62400, 0]], { payme: 1 }, '', 'farm1'],
      [4529, '13:31', 's', false, [['Эналаприл 10мг №20', 2, 9500, 0]], { naqd: 1 }, '', 'farm1', true],
      [4530, '14:06', 's', true, [['Амлодипин 5мг №30', 1, 19100, 0], ['Валидол 60мг №10', 1, 2600, 0]], { naqd: 1 }, '', 'farm2'],
    ];
    return R.map(([nomer, soat, tur, fiskal, q, tl, xaridor, kim, ud, udT]) => {
      const qat = q.map(([n, soni, narx, sk, dona, kod], i) => { const t = T(n), chak = narx * soni, skS = Math.round(chak * sk / 100), xar = Math.round(chak / 1.27);
        return { nom: n, ich: t.ich || '', mam: MAMLAKAT[t.ich] || 'Узбекистан', soni, ed: '1 уп', narx, xnarx: Math.round(narx / 1.27), sk, chak, skS, xar, dona, kod, ud: udT != null && i === udT }; });
      const ak = qat.filter(x => !x.ud), chak = ak.reduce((s, x) => s + x.chak, 0), skS = ak.reduce((s, x) => s + x.skS, 0), xar = ak.reduce((s, x) => s + x.xar, 0);
      const z = tur === 'v' ? -1 : 1, jami = (chak - skS) * z;
      const tol = { naqd: 0, uz: 0, humo: 0, click: 0, payme: 0 }; Object.keys(tl).forEach(k => { tol[k] = jami; });
      return { nomer, soat, tur, fiskal, dmed: false, smena: 128, qat, chak: chak * z, skS: skS * z, xar: xar * z, jami, sk: chak ? Math.round(skS / chak * 100) : 0, tol, xaridor, kim, ud: !!ud, udT: udT != null };
    });
  }
  // smenalar: 3 filial × oxirgi kunlar; bugungi «Аптека №1» smenasi — ochiq
  function smenalar(A) {
    const b = A.D.bugun, k = AdminData.kunQosh, S = [];
    const tur = [['f2', 'farm1', 'farm2'], ['f3', 'farm2', 'farm2'], ['f4', 'kassir', 'kassir']];
    let nom = 118;   // bugungi «Аптека №1» smenasi — 128 (cheklardagi smena), raqamlar takrorlanmaydi
    for (let d = -3; d <= 0; d++) tur.forEach(([fil, och, yop], fi) => {
      nom++; const q = nom + 2;
      const naqd = 2100000 + ((q * 7919) % 900) * 1000, uz = 900000 + ((q * 104729) % 700) * 1000, humo = 400000 + ((q * 31) % 400) * 1000, kr = fi === 0 ? 120000 : 0;
      const vz = -45000 + fi * 15000, kp = 80000, pos = 300000, pk = 50000, pr = 35000;
      const ochiq = d === 0 && fil !== 'f2';
      const inkas = naqd + vz + kp - pos + pk - pr;
      S.push({ fil, raqam: nom, och: k(b, d) + ' 08:0' + fi, ochKim: och, yop: ochiq ? '' : k(b, d) + ' 21:5' + fi, yopKim: ochiq ? '' : yop, bosh: 50000, oxir: ochiq ? 0 : 50000, inkas: ochiq ? 0 : inkas,
        chekSoni: 120 + (q * 13) % 60, izoh: '', ochiq,
        doc: [['Продажа', [['Наличные', naqd, 0], ['Uzcard', uz, 0], ['Humo', humo, 0]].concat(kr ? [['Кредит', kr, 0]] : [])], ['Возврат', [['Наличные', vz, 0]]],
          ['Платеже по кредиту', [['Наличные', kp, 0]]], ['Оплата поставщикам', [['Наличные', 0, pos]]], ['Денежный поток: приход', [['Наличные', pk, 0]]], ['Денежный поток: расход', [['Наличные', 0, pr]]]] });
    });
    return S;
  }

  // ---------------------------------------------------------------- umumiy elementlar
  const cb = (h, holat) => { const s = h('span', 'm5-cb' + (holat === 1 ? ' on' : holat === 2 ? ' qis' : '')); s.innerHTML = holat === 1 ? ik('chk', 16, '#fff') : holat === 2 ? ik('min', 16, '#fff') : ''; return s; };
  const cbHtml = holat => `<span class="m5-cb${holat === 1 ? ' on' : holat === 2 ? ' qis' : ''}">${holat === 1 ? ik('chk', 16, '#fff') : holat === 2 ? ik('min', 16, '#fff') : ''}</span>`;
  // dialog: { el, mb, mf, yop }
  function dialog(A, sarl, w, o = {}) {
    css();
    const ov = A.h('div', 'ov'), md = A.h('div', 'm5-md'); md.style.width = w + 'px'; if (o.h) md.style.height = o.h + 'px';
    md.innerHTML = `<div class="m5-mh">${sarl}<span class="m5-x">${ik('x', 22)}</span></div><div class="m5-mb"></div><div class="m5-mf"></div>`;
    ov.appendChild(md); A.app.appendChild(ov);
    const yop = () => ov.remove(); md.querySelector('.m5-x').onclick = yop;
    return { el: md, ov, mb: md.querySelector('.m5-mb'), mf: md.querySelector('.m5-mf'), x: md.querySelector('.m5-x'), yop };
  }
  const tug = (A, matn, cls, w, fn) => { const b = A.h('button', 'm5-bt' + (cls ? ' ' + cls : ''), A.esc(matn)); b.style.width = w + 'px'; if (fn) b.onclick = fn; return b; };
  // kiritish maydoni (ko'rinish): { el, qiymat(v), fokus(bool) }
  function maydon(A, lbl, o = {}) {
    const w = A.h('div'); if (lbl != null) w.innerHTML = `<div class="m5-lb">${A.esc(lbl)}</div>`;
    const b = A.h('div', 'm5-in' + (o.dis ? ' dis' : '') + (o.sel ? ' sel' : '')); b.innerHTML = '<span class="v"></span>' + (o.ic ? `<span class="ic">${o.ic}</span>` : '');
    w.appendChild(b); const v = b.querySelector('.v');
    w.qiymat = (x, ph) => { v.innerHTML = x ? A.esc(x) : (ph ? `<span class="ph">${A.esc(ph)}</span>` : ''); w.val = x || ''; if (w._fk) v.insertAdjacentHTML('beforeend', '<i class="cr"></i>'); };
    w.fokus = f => { w._fk = !!f; b.classList.toggle('fk', !!f); w.qiymat(w.val, o.ph); };
    w.box = b; w.qiymat(o.v || '', o.ph);
    // o'quvchi rejimi: maydonga haqiqiy <input> qo'yiladi (video rejimida — faqat ko'rinish, skript to'ldiradi)
    if (AdminSim.talaba() && !o.dis && !o.sel) {
      const inp = A.h('input', 'm5-tin'); inp.value = w.val; inp.placeholder = o.ph || ''; if (o.pass) inp.type = 'password';
      inp.style.cssText = 'flex:1;min-width:0;border:none;outline:none;background:transparent;font:inherit;color:inherit;padding:0';
      v.replaceWith(inp); w.inp = inp;
      inp.oninput = () => { w.val = inp.value; o.ozg && o.ozg(inp.value); };
      inp.onfocus = () => b.classList.add('fk'); inp.onblur = () => b.classList.remove('fk');
      w.qiymat = x => { inp.value = x || ''; w.val = x || ''; }; w.fokus = f => { if (f) inp.focus(); };
    }
    return w;
  }

  // ---------------------------------------------------------------- «Пользователи» (polz-5)
  function ustunlar(A) {
    return [{ n: 'ФИО', k: u => A.esc(u.fio), w: 300 }, { n: 'Логин', k: u => A.esc(u.login), w: 60, o: 'lg', nh: 'Логин<span class="ui-sr">↑<sup>1</sup></span>' },
      { n: 'Номер телефона', k: u => A.esc(u.tel), w: 146 }, { n: 'Срок действия сертификата GPP', k: u => u.gpp ? A.sana(u.gpp) : '', w: 98 },
      { n: 'Дата создания', k: u => A.sanaVaqt(u.yar), w: 132 }, { n: 'Кем создан', k: u => u.kim, w: 60 }, { n: 'Дата изменения', k: u => A.sanaVaqt(u.ozg), w: 132 },
      { n: 'Кем изменен', k: u => u.ozgKim, w: 59 },
      { n: '', w: 187, k: u => `<span class="m5-ak"><span class="sw"><i class="m5-sw${u.faol ? '' : ' off'}"></i></span><span class="fl" title="Филиалы">${ik('fil', 22)}</span>`
        + `<span class="ds" title="Доступы">${ik('dos', 22)}</span><span class="pn" title="Редактировать">${ik('pen', 20)}</span><span class="db" title="Дублировать">${ik('dub', 20)}</span></span>` }];
  }
  function polzSahifa(A, bd) {
    css(); const M = baza(A); menyuPast(A);
    const F = M.pzF;
    const tal = AdminSim.talaba();
    const qid = () => (tal && A.m5b._pzQ) || '';
    const qatorlar = () => M.users.filter(u => (!F.akt || u.faol) && (!F.ruxsat.length || F.ruxsat.some(y => (M.perm[u.login] || {})[y])) && (!F.filial || (M.fil[u.login] || []).includes(F.filial))
      && (!qid() || [u.fio, u.login, u.tel].join(' ').toLowerCase().includes(qid())))
      .sort((a, b) => a.login.localeCompare(b.login));
    const tb = A.jadval({ ustunlar: ustunlar(A), qatorlar: qatorlar(), ichki: (tr, u) => {
      tr.dataset.login = u.login;
      tr.querySelector('.fl').onclick = () => dostupFil(A, u.login);
      tr.querySelector('.ds').onclick = () => dostupy(A, u.login);
      tr.querySelector('.pn').onclick = () => tahrir(A, u.login);
      // o'quvchi rejimi: qatordagi tumbler — faollashtirish / o'chirish (foydalanuvchi o'chirilmaydi, tarix saqlanadi). Tasdiq oynasi yo'q — TAXMIN
      if (tal) { const s = tr.querySelector('.sw'); s.onclick = e => { e.stopPropagation(); u.faol = !u.faol; u.ozg = hozir(A); u.ozgKim = A.D.foydalanuvchi || 'apteka'; saqla(A); A.xabar('Успешно'); A.m5b.och('polz-5'); }; }
    } });
    tb.classList.add('m5-tb'); bd.appendChild(tb);
    const qd = A.qidiruv(tal ? v => { A.m5b._pzQ = v; tb.qayta(qatorlar()); A.m5b.pzTb = tb; } : undefined);
    if (tal && A.m5b._pzQ) qd.querySelector('input').value = A.m5b._pzQ;
    A.sarlavha('Пользователи', { tugmalar: [A.tugma('Создать', '', () => yangi(A)), A.yangilaTugma(() => A.m5b.och('polz-5')), A.filtrTugma(() => pzFiltr(A)), qd] });
    A.m5b.pzTb = tb;
  }

  // «Пользователь | Новый» — etalon a5-polz-yangi (600 px; Аватарка; ФИО|Номер телефона; Логин|ПИН-код; Новый пароль|Подтверждение пароля; Срок GPP; «Сохранить» 280 px)
  function yangi(A) {
    const M = baza(A);
    const d = dialog(A, 'Пользователь <small>| Новый</small>', 600);
    const g = A.h('div', 'm5-ng');
    const av = A.h('div', null, '<div class="m5-lb">Аватарка</div><div class="m5-av">Загрузить<br>аватарку</div>'); av.style.gridColumn = '1 / 3';
    const pin = String(1796413347 + M.users.length);
    const f = { fio: maydon(A, 'ФИО'), tel: maydon(A, 'Номер телефона'), login: maydon(A, 'Логин'), pin: maydon(A, 'ПИН-код', { dis: true, v: pin }),
      p1: maydon(A, 'Новый пароль', { ic: ik('eye', 22, '#4B5563') }), p2: maydon(A, 'Подтверждение пароля', { ic: ik('eye', 22, '#4B5563') }), gpp: maydon(A, 'Срок действия сертификата GPP', { ic: ik('cal', 20, '#4B5563') }) };
    g.append(av, f.fio, f.tel, f.login, f.pin, f.p1, f.p2, f.gpp);
    d.mb.appendChild(g); d.mb.style.paddingBottom = '8px';
    const sq = tug(A, 'Сохранить', '', 280); d.mf.appendChild(sq);
    f.fio.fokus(true);
    const QIY = { fio: 'Karimova Dilnoza', tel: '+998 90 123 45 67', login: 'farm3', p1: '••••••••', p2: '••••••••', gpp: A.sana(AdminData.kunQosh(A.D.bugun, 365)) };
    const TART = ['fio', 'tel', 'login', 'p1', 'p2', 'gpp'];
    // toldir(n): birinchi n maydon to'ldiriladi; fokus — n-chi (yoki keyingisi) maydonda
    f.toldir = (n, fk) => { TART.forEach((k, i) => { f[k].fokus(false); f[k].qiymat(i < n ? QIY[k] : ''); }); const fkk = fk || TART[Math.min(n, TART.length - 1)]; if (fkk !== '-') f[fkk].fokus(true); };
    f.saqla = () => {
      const u = { login: 'farm3', fio: QIY.fio, tel: QIY.tel, gpp: AdminData.kunQosh(A.D.bugun, 365), yar: A.D.bugun + ' 09:30', kim: 'apteka', ozg: A.D.bugun + ' 09:30', ozgKim: 'apteka', faol: true, pin, yangi: true };
      M.users = M.users.filter(x => x.login !== 'farm3').concat(u); M.perm.farm3 = yangiPerm(); M.fil.farm3 = A.D.filiallar.map(x => x.id);
      d.yop(); A.m5b.och('polz-5'); A.xabar('Успешно');
    };
    sq.onclick = () => { f.toldir(6, '-'); f.saqla(); };
    // o'quvchi rejimi: kiritilgan qiymatlar bilan yangi foydalanuvchi (login takrorlanmaydi; GPP «дд.мм.гггг»). Xato matnlari — TAXMIN (asl validatsiya matni olinmagan)
    if (AdminSim.talaba()) {
      [f.p1, f.p2].forEach(x => { if (x.inp) x.inp.type = 'password'; });
      sq.onclick = () => {
        const v = k => (f[k].val || '').trim(); const login = v('login'), gpp = isoSana(v('gpp'));
        if (!login) return A.xabar('Введите логин', 'e');
        if (M.users.some(u => u.login.toLowerCase() === login.toLowerCase())) return A.xabar('Пользователь с таким логином уже существует', 'e');
        if (!v('p1') || v('p1') !== v('p2')) return A.xabar('Пароли не совпадают', 'e');
        if (gpp === null) return A.xabar('Неверный формат даты (дд.мм.гггг)', 'e');
        const t = hozir(A), kim = A.D.foydalanuvchi || 'apteka';
        M.users.push({ login, fio: v('fio'), tel: v('tel'), gpp, yar: t, kim, ozg: t, ozgKim: kim, faol: true, pin, yangi: true });
        M.perm[login] = yangiPerm(); M.fil[login] = A.D.filiallar.map(x => x.id);
        saqla(A); d.yop(); A.m5b.och('polz-5'); A.xabar('Успешно');
      };
    }
    Object.assign(f, { el: d.el, sq, yop: d.yop, x: d.x });
    A.m5b.forma = f; return f;
  }
  // «Пользователь (login)» — etalon a5-polz-tahrir (admin-uprav polzForma bilan bir xil tuzilish)
  function tahrir(A, login) {
    const M = baza(A), u = M.users.find(x => x.login === login); if (!u) return null;
    const { h } = A; const ov = h('div', 'ov'), md = h('div', 'md rm pz-md'); md.style.width = '600px';
    md.innerHTML = `<div class="rm-h"><span>Пользователь (${A.esc(u.login)})</span><span class="rm-x">${ik('x', 18, '#4B5563')}</span></div>
      <div class="pz-g">
        <div><label>Аватарка</label><div class="pz-av">Загрузить<br>аватарку</div></div>
        <div><label>ПИН-код</label><div class="pz-row"><input class="pz-in" value="${u.pin}" disabled><span class="pz-lk" style="display:grid;place-items:center">${ik('ref', 17, '#111')}</span></div></div>
        <div><label>ФИО</label><div class="pz-dw"><input class="pz-in pz-fio" value="${A.esc(u.fio)}"><span class="pz-c">${ik('clr', 18, '#3873D3')}</span></div></div>
        <div><label>Номер телефона</label><input class="pz-in pz-tel" value="${A.esc(u.tel || '')}"></div>
        <div><label>Максимальный процент скидки</label><input class="pz-in"></div>
        <div><label>Срок действия сертификата GPP</label><div class="pz-dw"><input class="pz-in pz-gpp" placeholder="дд.мм.гггг" value="${u.gpp ? A.sana(u.gpp) : ''}"><span class="pz-c">${ik('cal', 18, '#374151')}</span></div></div>
        <div><label>Новый пароль</label><span class="pz-key">${ik('key', 16, '#9CA3AF')}</span></div>
        <div><label>Статус</label><label class="pz-chk">${cbHtml(u.faol ? 1 : 0)} Активный</label></div>
      </div>
      <div class="pz-ft"><button class="btn rm-yop">Распечатать штрих-код</button><button class="btn rm-yop pz-sq">Сохранить</button></div>`;
    ov.appendChild(md); A.app.appendChild(ov);
    const yop = () => ov.remove(); md.querySelector('.rm-x').onclick = yop;
    const tel = md.querySelector('.pz-tel'), gpp = md.querySelector('.pz-gpp'), sq = md.querySelector('.pz-sq');
    sq.onclick = () => { u.tel = tel.value; u.fio = md.querySelector('.pz-fio').value; u.ozg = hozir(A); u.ozgKim = 'apteka'; yop(); A.m5b.och('polz-5'); A.xabar('Успешно'); };
    // o'quvchi rejimi: «Срок действия сертификата GPP» va «Статус | Активный» ham saqlanadi; ✕ (pz-c) maydonni tozalaydi
    if (AdminSim.talaba()) {
      let faol = u.faol !== false; const cbx = md.querySelector('.pz-chk .m5-cb'); md.querySelector('.pz-chk').style.cursor = 'pointer';
      md.querySelector('.pz-chk').onclick = () => { faol = !faol; cbx.className = 'm5-cb' + (faol ? ' on' : ''); cbx.innerHTML = faol ? ik('chk', 16, '#fff') : ''; };
      const fio = md.querySelector('.pz-fio'); fio.parentNode.querySelector('.pz-c').onclick = () => { fio.value = ''; fio.focus(); };
      sq.onclick = () => {
        const g = isoSana(gpp.value); if (g === null) { A.xabar('Неверный формат даты (дд.мм.гггг)', 'e'); gpp.focus(); return; }
        Object.assign(u, { tel: tel.value.trim(), fio: fio.value.trim(), gpp: g, faol, ozg: hozir(A), ozgKim: A.D.foydalanuvchi || 'apteka' });
        saqla(A); yop(); A.m5b.och('polz-5'); A.xabar('Успешно');
      };
    }
    const m = { el: md, yop, tel, gpp, sq }; A.m5b.forma = m; return m;
  }

  // «Доступ | Редактировать» — etalon a5-dostup-filial (1200 px; Поиск (F2); [☐] Филиал 260 | Адрес 240 | Тип; ~5 qator ko'rinadi; «Сохранить» 350 px)
  function dostupFil(A, login) {
    const M = baza(A); const tan = new Set(M.fil[login] || []);
    const d = dialog(A, 'Доступ <small>| Редактировать</small>', 1200);
    const q = maydon(A, null, { ph: 'Поиск (F2)', ic: ik('lupa', 22, '#4B5563') }); q.box.style.height = '40px'; q.style.marginBottom = '14px';
    const jt = A.h('div', 'm5-jt'); jt.style.height = '168px';
    d.mb.append(q, jt);
    const sq = tug(A, 'Сохранить', '', 350); d.mf.appendChild(sq); d.mf.style.paddingTop = '18px';
    const rows = A.D.filiallar.map(f => ({ id: f.id, nom: f.nom, tur: f.tur === 'С' ? 'Склад' : 'Торговая точка' }));
    let top = 0;
    const chiz = () => {
      const n = rows.filter(r => tan.has(r.id)).length, hb = n === rows.length ? 1 : n ? 2 : 0;
      jt.innerHTML = `<table><colgroup><col style="width:34px"><col style="width:260px"><col style="width:240px"><col></colgroup><thead><tr><th>${cbHtml(hb)}</th><th>Филиал</th><th>Адрес</th><th>Тип</th></tr></thead><tbody></tbody></table>`;
      const tb = jt.querySelector('tbody');
      rows.forEach(r => { const tr = A.h('tr'); tr.dataset.id = r.id; tr.innerHTML = `<td>${cbHtml(tan.has(r.id) ? 1 : 0)}</td><td>${A.esc(r.nom)}</td><td></td><td>${r.tur}</td>`;
        tr.querySelector('.m5-cb').onclick = () => { tan.has(r.id) ? tan.delete(r.id) : tan.add(r.id); chiz(); }; tb.appendChild(tr); });
      jt.querySelector('table').style.marginTop = -top + 'px';
    };
    chiz();
    sq.onclick = () => { M.fil[login] = [...tan]; saqla(A); d.yop(); A.xabar('Успешно'); };
    const m = { el: d.el, x: d.x, sq, yop: d.yop, q,
      qator: nom => [...jt.querySelectorAll('tbody tr')].find(r => r.children[1].textContent === nom),
      belgi: nom => { const r = m.qator(nom); return r && r.querySelector('.m5-cb'); },
      qoy: (nom, v) => { const r = rows.find(x => x.nom === nom); if (!r) return; v ? tan.add(r.id) : tan.delete(r.id); chiz(); },
      faqat: noms => { tan.clear(); rows.filter(r => noms.includes(r.nom)).forEach(r => tan.add(r.id)); chiz(); },
      sur: px => { top = px; chiz(); } };
    A.m5b.dostup = m; return m;
  }

  // «Доступы | login» — etalon a5-dostupy-admin / -postuplenie / -vhod / -kassa / -mobile; qisman belgi va qidiruv — otajon/o5-dostupy-qisman, o5-dostupy-poisk
  function dostupy(A, login) {
    const M = baza(A); const P = Object.assign({}, M.perm[login] || yangiPerm());
    const d = dialog(A, `Доступы <small>| ${A.esc(login)}</small>`, 600, { h: 657 });
    d.el.querySelector('.m5-mh').style.height = '52px';
    const q = maydon(A, null, { ph: 'Поиск', ic: ik('lupa', 22, '#4B5563') }); q.box.style.height = '34px';
    const tabs = A.h('div', 'm5-tabs'); ['ADMIN', 'KASSA', 'MOBILE'].forEach(t => { const s = A.h('span', null, t); s.dataset.t = t; s.onclick = () => m.tab(t); tabs.appendChild(s); });
    tabs.insertAdjacentHTML('beforeend', `<span class="ml"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#3873D3" stroke-width="2"><path d="M3 15V3h12M6.5 18V6.5H18"/><rect x="10" y="10" width="11.5" height="11.5" fill="#3873D3"/><path stroke="#fff" d="M12.5 15.8h6.5"/></svg></span>`);
    const tr = A.h('div', 'm5-tr');
    d.mb.append(q, tabs, tr);
    const sqp = tug(A, 'Сохранить/Продолжить', '', 264), sq = tug(A, 'Сохранить', '', 264); d.mf.append(sqp, sq); d.mf.style.paddingTop = '10px';
    let tab = 'ADMIN', qid = '', akt = '', top = 0; const och = new Set();
    const holat = t => { const b = barglar(t), n = b.filter(x => P[x.yol]).length; return n === b.length ? 1 : n ? 2 : 0; };
    const mos = t => !qid || t.nom.toLowerCase().includes(qid) || (t.bolalar || []).some(mos);
    const chiz = () => {
      tabs.querySelectorAll('span[data-t]').forEach(s => s.classList.toggle('on', s.dataset.t === tab));
      tr.innerHTML = ''; const ich = A.h('div'); ich.style.marginTop = -top + 'px'; tr.appendChild(ich);
      const yur = (arr, dar) => arr.forEach(t => {
        if (t.yashirin || !mos(t)) return;
        const r = A.h('div', 'm5-nd' + (akt === t.yol ? ' akt' : '')); r.dataset.yol = t.yol; r.style.paddingLeft = (6 + dar * 24) + 'px';
        // o'quvchi rejimi: qidiruvda mos kelgan tarmoqlar o'zi ochiladi (aks holda topilgan barg ko'rinmaydi va belgilab bo'lmaydi)
        const ochiq = (och.has(t.yol) && !qid) || (!!qid && AdminSim.talaba() && (t.bolalar || []).some(b => !b.yashirin && mos(b)));
        const yorliq = qid ? A.esc(t.nom).replace(new RegExp('(' + qid.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<span class="q">$1</span>') : A.esc(t.nom);
        r.innerHTML = `<span class="ar${t.bolalar ? ' ok' : ''}">${t.bolalar ? ik(ochiq ? 'pas' : 'ong', 22, '#757575') : ''}</span>${cbHtml(holat(t))}<span class="nm">${yorliq}</span>`;
        r.querySelector('.ar').onclick = () => { if (!t.bolalar) return; m.ochish(t.yol, !och.has(t.yol)); };
        r.querySelector('.m5-cb').onclick = () => m.qoy(t.yol, holat(t) !== 1);
        ich.appendChild(r);
        if (ochiq && t.bolalar) yur(t.bolalar, dar + 1);
      });
      yur(DARAXT[tab], 0);
      const n = ich.children.length; if (n > 11) { const s = A.h('span', 'sc'); s.style.height = Math.max(40, 450 * 11 / n) + 'px'; s.style.top = (6 + top * 11 / n) + 'px'; tr.appendChild(s); }
    };
    const m = { el: d.el, x: d.x, sq, sqp, yop: d.yop, q, tabs,
      tab: t => { tab = t; top = 0; chiz(); }, tabEl: t => tabs.querySelector(`span[data-t="${t}"]`), multi: () => tabs.querySelector('.ml'),
      ochish: (yol, v = true) => { v ? och.add(yol) : och.delete(yol); akt = yol; chiz(); },
      qoy: (yol, v) => { const t = topT(yol); if (!t) return; barglar(t).forEach(b => { P[b.yol] = !!v; }); akt = yol; chiz(); },
      aktiv: yol => { akt = yol; chiz(); },
      qator: yol => tr.querySelector(`.m5-nd[data-yol="${yol}"]`), belgi: yol => { const r = m.qator(yol); return r && r.querySelector('.m5-cb'); },
      strelka: yol => { const r = m.qator(yol); return r && r.querySelector('.ar'); }, nom: yol => { const r = m.qator(yol); return r && r.querySelector('.nm'); },
      qidir: (s, fk = true) => { qid = (s || '').toLowerCase(); q.qiymat(s || '', 'Поиск'); q.fokus(fk && !!s); chiz(); },
      sur: px => { top = px; chiz(); },
      saqla: () => { M.perm[login] = P; saqla(A); d.yop(); A.xabar('Успешно'); } };
    sq.onclick = m.saqla; sqp.onclick = () => { M.perm[login] = Object.assign({}, P); saqla(A); A.xabar('Успешно'); };
    // o'quvchi rejimi: «Поиск» maydoni daraxtni filtrlaydi
    if (q.inp) q.inp.oninput = () => { qid = q.inp.value.trim().toLowerCase(); chiz(); };
    chiz(); A.m5b.dostupy = m; return m;
  }

  // «Фильтр» (Пользователи) — etalon a5-polz-filtr (1200 px; Филиал | Только активные; Поиск; [☐] Описание 427 | Группа 223 | Подгруппа; Сбросить | Применить)
  function pzFiltr(A) {
    const M = baza(A), F = M.pzF;
    const d = dialog(A, 'Фильтр', 1200, { h: 691 });
    const top = A.h('div', 'm5-fil2');
    const fil = maydon(A, 'Филиал', { ic: ik('pas', 22, '#4B5563'), sel: true }); fil.box.classList.add('fk');
    const ta = A.h('div', 'm5-ta', '<div class="m5-lb">Только активные</div>'); const akb = cb(A.h, F.akt ? 1 : 0); ta.appendChild(akb);
    top.append(fil, ta);
    const q = maydon(A, null, { ph: 'Поиск', ic: ik('lupa', 22, '#4B5563') }); q.style.margin = '14px 0 16px';
    const jt = A.h('div', 'm5-jt'); jt.style.height = '400px';
    d.mb.append(top, q, jt);
    const sb = tug(A, 'Сбросить', 'rd', 250), pr = tug(A, 'Применить', '', 250); d.mf.append(sb, pr); d.mf.style.paddingTop = '20px';
    let akt = F.akt, qid = ''; const tan = new Set(F.ruxsat);
    const chiz = () => {
      akb.className = 'm5-cb' + (akt ? ' on' : ''); akb.innerHTML = akt ? ik('chk', 16, '#fff') : '';
      const L = FQ.filter(x => !qid || (x.o + ' ' + x.g + ' ' + x.pg).toLowerCase().includes(qid));
      jt.innerHTML = `<table><colgroup><col style="width:34px"><col style="width:427px"><col style="width:223px"><col></colgroup><thead><tr><th>${cbHtml(tan.size && L.every(x => tan.has(x.yol)) ? 1 : tan.size ? 2 : 0)}</th><th>Описание</th><th>Группа</th><th>Подгруппа</th></tr></thead><tbody></tbody></table>`;
      const tb = jt.querySelector('tbody');
      L.slice(0, 16).forEach(x => { const tr = A.h('tr'); tr.dataset.yol = x.yol; tr.innerHTML = `<td>${cbHtml(tan.has(x.yol) ? 1 : 0)}</td><td>${A.esc(x.o)}</td><td>${A.esc(x.g)}</td><td>${A.esc(x.pg)}</td>`;
        tr.querySelector('.m5-cb').onclick = () => { tan.has(x.yol) ? tan.delete(x.yol) : tan.add(x.yol); chiz(); }; tb.appendChild(tr); });
    };
    akb.onclick = () => { akt = !akt; chiz(); };
    sb.onclick = () => { M.pzF = { akt: true, ruxsat: [], filial: '' }; d.yop(); A.m5b.och('polz-5'); };
    pr.onclick = () => { M.pzF = { akt, ruxsat: [...tan], filial: '' }; saqla(A); d.yop(); A.m5b.och('polz-5'); };
    if (q.inp) q.inp.oninput = () => { qid = q.inp.value.trim().toLowerCase(); chiz(); };
    const m = { el: d.el, x: d.x, yop: d.yop, fil, q, akt: akb, sb, pr,
      aktQoy: v => { akt = !!v; chiz(); },
      qidir: (s, fk = true) => { qid = (s || '').toLowerCase(); q.qiymat(s || '', 'Поиск'); q.fokus(fk && !!s); chiz(); },
      qator: (o, g, pg) => [...jt.querySelectorAll('tbody tr')].find(r => r.children[1].textContent === o && (!g || r.children[2].textContent === g) && (!pg || r.children[3].textContent === pg)),
      belgi: (o, g, pg) => { const r = m.qator(o, g, pg); return r && r.querySelector('.m5-cb'); },
      tanla: (o, g, pg, v = true) => { const x = FQ.find(y => y.o === o && y.g === g && (!pg || y.pg === pg)); if (!x) return; v ? tan.add(x.yol) : tan.delete(x.yol); chiz(); },
      qoll: () => pr.onclick() };
    chiz(); A.m5b.pzFiltr = m; return m;
  }

  // ---------------------------------------------------------------- «Торговые точки (Касса)» → «Чеки»
  const n0 = (A, v) => A.fmt(v, 0);
  const nB = (A, v) => v ? A.fmt(v, 0) : '';
  function chUst(A) {
    // c.fil — o'quvchi holati (5.13) chekni boshqa filialga yozishi mumkin; videodagi cheklarda yo'q — avvalgidek «Аптека №1»
    const fil = c => c.fil ? A.filial(c.fil).nom : 'Аптека №1';
    const cbx = v => `<span class="m5-cbx${v ? ' on' : ''}">${v ? ik('chk', 14, '#fff') : ''}</span>`;
    const ud = (c, f) => c.ud ? '0' : f;
    return [{ n: 'Филиал', k: fil, w: 90 }, { n: 'Тип', k: c => c.tur === 'v' ? 'Возврат от клиента' : 'Розничная продажа', w: 132 },
      { n: 'Фискал чек', k: c => cbx(c.fiskal && !c.ud), w: 78, o: 'ui-c' }, { n: 'DMED', k: c => cbx(c.dmed), w: 44, o: 'ui-c' }, { n: 'Номер', k: c => c.nomer, w: 62, o: 'n' },
      { n: 'Дата', k: c => A.sana(A.D.bugun), w: 98 }, { n: 'Смена', k: c => c.smena, w: 47, o: 'n' }, { n: 'Кол-во позиций', k: c => ud(c, c.qat.filter(x => !x.ud).length), w: 120, o: 'n' },
      { n: 'Сумма покупная', k: c => ud(c, A.fmt(c.xar, 0)), w: 120, o: 'n' }, { n: 'Сумма розничная cо скидкой', k: c => ud(c, n0(A, c.jami)), w: 120, o: 'n' },
      { n: 'Скидка', k: c => ud(c, '') ? (c.ud ? '0%' : c.sk + '%') : c.sk + '%', w: 80, o: 'n' }, { n: 'Сумма скидки', k: c => ud(c, n0(A, c.skS)), w: 120, o: 'n' },
      { n: 'Сумма розничная', k: c => ud(c, n0(A, c.chak)), w: 120, o: 'n' }, { n: 'Сумма НДС', k: c => ud(c, A.fmt(c.jami * 12 / 112, 2)), w: 80, o: 'n' },
      { n: 'Балл', k: () => '0', w: 70, o: 'n' }, { n: 'Примечание', k: () => '2.0.2.6', w: 200 }, { n: 'Дата рассрочки', k: () => '', w: 98 },
      { n: 'Оплата наличными', k: c => ud(c, n0(A, c.tol.naqd)), w: 105, o: 'n' }, { n: 'Платежная страховая компания', k: () => '0', w: 105, o: 'n' },
      { n: 'Оплата без наличными', k: c => ud(c, n0(A, c.tol.uz + c.tol.humo)), w: 105, o: 'n' }, { n: 'UZCARD', k: c => ud(c, n0(A, c.tol.uz)), w: 105, o: 'n' },
      { n: 'HUMO', k: c => c.ud ? '' : nB(A, c.tol.humo), w: 105, o: 'n' }, { n: 'Кредит', k: () => '', w: 105, o: 'n' },
      { n: 'Online', k: c => c.ud ? '' : nB(A, c.tol.click + c.tol.payme), w: 105, o: 'n' }, { n: 'Payme', k: c => c.ud ? '' : nB(A, c.tol.payme), w: 105, o: 'n' },
      { n: 'CLICK', k: c => c.ud ? '' : nB(A, c.tol.click), w: 105, o: 'n' }, { n: 'UZUM', k: () => '', w: 105, o: 'n' }, { n: 'UDS', k: () => '', w: 105, o: 'n' },
      { n: 'XAZNA', k: () => '', w: 105, o: 'n' }, { n: 'Единый QR', k: () => '', w: 105, o: 'n' }, { n: 'Покупатель', k: c => A.esc(c.xaridor), w: 130 },
      { n: 'Дата создания', k: c => A.sana(A.D.bugun) + ' ' + c.soat, w: 132 }, { n: 'Кем создан', k: c => c.kim, w: 70 },
      { n: '', nh: ik('gear', 18, '#9CA3AF'), k: c => c.xaridor ? A.PEN : '', w: 31 }];
  }
  const FIS = ['Только фискальные чеки', 'Только не фискальные чеки'], RET = ['Только DMED', 'Без DMED']; // 5.13 (09.12): dom/a5-cheki-filtr-fiskal, -retsept
  const SOST = ['Все чеки (активные, удаленные)', 'Только активные чеки', 'Только удаленные чеки', 'Только чеки с удаленными товарами', 'Только удаленные чеки или товары'];
  const sostMos = (s, c) => s === SOST[0] ? true : s === SOST[1] ? !c.ud : s === SOST[2] ? c.ud : s === SOST[3] ? c.udT : (c.ud || c.udT);
  // «Показать маркировку» / «Скрыть маркировку» (12.12, 5.13 update) — etalon cheklar-markirovka/manba/…Apteka5-2.mhtml:
  //   kodi bor qator oxirida QR tugma; bosilsa — qator ostida «Код маркировки» va «Количество» (asl'da nuqta bilan: 0.25), tugma ko'k fonli
  const QRI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M3,11H5V13H3V11M11,5H13V9H11V5M9,11H13V15H11V13H9V11M15,11H17V13H19V11H21V13H19V15H21V19H19V21H17V19H13V21H11V17H15V15H17V13H15V11M19,19V15H17V19H19M15,3H21V9H15V3M17,5V7H19V5H17M3,3H9V9H3V3M5,5V7H7V5H5M3,15H9V21H3V15M5,17V19H7V17H5Z"/></svg>';
  function markTugma(A, pt, c) {
    const jm = pt.querySelector('tr.jm'); if (jm && jm.children[5]) jm.children[5].textContent = '';   // asl'da ikkinchi «Кол-во» (уп/шт.) yig'indisiz
    const trs = [...pt.querySelectorAll('tbody tr')].slice(0, c.qat.length);
    c.qat.forEach((x, i) => { const b = trs[i].querySelector('.m5-qr'); if (!b) return;
      b.onclick = e => { if (e) e.stopPropagation(); const bor = trs[i].nextElementSibling; b.classList.toggle('och'); const och = b.classList.contains('och'); b.title = och ? 'Скрыть маркировку' : 'Показать маркировку';
        if (!och) { if (bor && bor.classList.contains('m5-mk')) bor.remove(); return; }
        const r = A.h('tr', 'm5-mk'); r.innerHTML = `<td colspan="${trs[i].children.length}"><div class="m5-mkp"><div class="b"><span>Код маркировки</span><span>Количество</span></div><div class="q"><span>${A.esc(x.kod)}</span><span>${x.soni}</span></div></div></td>`;
        trs[i].after(r); }; });
  }
  function chekSahifa(A, bd) {
    css(); const M = baza(A);
    const ruy = () => M.ch.filter(c => sostMos(M.chF.sost, c));
    let tanl = A.m5b._chTanl != null ? M.ch.find(c => c.nomer === A.m5b._chTanl) : null;
    const tepa = A.h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:57%'), past = A.h('div', null, null, 'position:absolute;left:0;right:0;top:57%;bottom:0');
    bd.append(tepa, past);
    const jamiU = ['Сумма покупная', 'Сумма розничная cо скидкой', 'Сумма скидки', 'Сумма розничная', 'Сумма НДС', 'Оплата наличными', 'Платежная страховая компания', 'Оплата без наличными', 'UZCARD'];
    const tb = A.jadval({ jami: jamiU, jamiBosh: true, ustunlar: chUst(A), qatorlar: ruy(), tanlangan: c => c === tanl, onRow: c => { A.m5b.chTanla(c.nomer); },
      ichki: (tr, c) => { tr.dataset.n = c.nomer; if (c.tur === 'v') tr.classList.add('vz'); if (c.ud) tr.classList.add('ud'); } });
    tb.classList.add('m5-tb'); tepa.appendChild(tb);
    // «В документе» — chek tarkibi (otajon/o5-cheki-vdok)
    const fb = A.h('button', 'btn' + (tanl && tanl.fiskal && !tanl.ud ? '' : ' m5-dis'), 'Фискал чек'), eb = A.h('button', 'btn' + (tanl ? ' wh' : ' m5-dis'), 'Экспорт EXCEL');
    const ph = A.h('div', 'm5-past-h', `<span>⌄ В документе</span><span class="ln"></span>`); ph.append(fb, eb); past.appendChild(ph);
    const qu = [{ n: 'Наименование', k: x => A.esc(x.nom), w: 260 }, { n: 'Производитель', k: x => A.esc(x.ich), w: 150 }, { n: 'Страна', k: x => A.esc(x.mam), w: 120 },
      { n: 'Кол-во', k: x => x.ud ? '0' : String(x.soni).replace('.', ','), w: 70, o: 'n' }, { n: 'Кол-во', k: x => x.dona || x.soni + ' уп', w: 70, o: 'n' }, { n: 'Покупная цена', k: x => A.fmt(x.xnarx, 0), w: 100, o: 'n' },
      { n: 'Розничная цена', k: x => A.fmt(x.narx, 0), w: 100, o: 'n' }, { n: 'Скидка', k: x => x.sk + '%', w: 70, o: 'n' }, { n: 'Розничная цена со скидкой', k: x => A.fmt(x.narx - x.narx * x.sk / 100, 0), w: 110, o: 'n' },
      { n: 'ставка НДС', k: () => '12', w: 60, o: 'n' }, { n: 'Балл', k: () => '0', w: 60, o: 'n' }, { n: 'Сумма покупная', k: x => x.ud ? '0' : A.fmt(x.xar, 0), w: 110, o: 'n' },
      { n: 'Сумма розничная со скидкой', k: x => x.ud ? '0' : A.fmt(x.chak - x.skS, 0), w: 120, o: 'n' }, { n: 'Сумма скидки', k: x => x.ud ? '0' : A.fmt(x.skS, 0), w: 100, o: 'n' },
      { n: 'Сумма НДС', k: x => x.ud ? '0' : A.fmt((x.chak - x.skS) * 12 / 112, 2), w: 90, o: 'n' }, { n: 'Примечание', k: () => '', w: 160 }, { n: '', nh: ik('gear', 18, '#9CA3AF'), k: x => x.kod ? `<button class="m5-qr" title="Показать маркировку">${QRI}</button>` : '', w: 31 }];
    const pt = A.jadval({ jami: ['Кол-во', 'Сумма покупная', 'Сумма розничная со скидкой', 'Сумма скидки', 'Сумма НДС'], inset: '34px 6px 6px 6px', qatorlar: tanl ? tanl.qat : [], ustunlar: qu,
      ichki: (tr, x) => { if (x.ud) tr.classList.add('ud'); } });
    pt.classList.add('m5-tb'); past.appendChild(pt); if (tanl) markTugma(A, pt, tanl);
    A.sarlavha('Чеки', { qm: true, tugmalar: [A.yangilaTugma(() => A.m5b.och('tt')), A.h('button', 'btn wh', 'Экспорт EXCEL'), A.filtrTugma(() => chFiltr(A)), A.qidiruv()] });
    A.m5b.chTb = tb; A.m5b.chPast = pt; A.m5b.fiskal = fb;
    if (A.m5b._chSur != null) { const tw = tb.querySelector('.tw'); tw.scrollLeft = A.m5b._chSur; }
    if (A.m5b._ptSur != null) { const tw = pt.querySelector('.tw'); tw.scrollLeft = A.m5b._ptSur; }
  }
  // «Фильтр» (Чеки) — etalon a5-cheki-filtr, a5-cheki-filtr-sostoyanie, a5-cheki-filtr-past
  function chFiltr(A) {
    const M = baza(A);
    const d = dialog(A, 'Фильтр', 600, { h: 691 });
    const f = A.h('div', 'm5-ff'); f.style.cssText = 'overflow:hidden;flex:1;position:relative';
    const ich = A.h('div', 'm5-ff'); f.appendChild(ich);
    const sel = (l, v, ph) => { const x = maydon(A, l, { ic: ik('pas', 22, '#4B5563'), sel: true, ph }); if (v) x.qiymat(v); return x; };
    let sost = M.chF.sost;
    const F = { tovar: sel('Товар'), sost: sel('Состояние (активные, удаленные)', sost), ish: sel('Производитель'), fis: sel('Фискал чек', '', 'Все'), ret: sel('Рецепт', '', 'Все'),
      fil: sel('Филиал', '', 'Все'), kim: sel('Кем создан', '', 'Все'), kl: sel('Клиент') };
    F.tovar.fokus(true);
    const r1 = A.h('div', 'm5-r2'); F.nom = maydon(A, 'Номер'); F.tip = sel('Тип', '', 'Все'); r1.append(F.nom, F.tip);
    const r2 = A.h('div', 'm5-r2'); F.dan = maydon(A, 'Дата с', { v: A.sana(A.D.bugun) + ' 00:00' }); F.gacha = maydon(A, 'Дата до'); r2.append(F.dan, F.gacha);
    F.dan.insertAdjacentHTML('beforeend', '<div class="m5-bugun">Сегодня</div>'); F.dan.style.marginBottom = '0';
    ich.append(F.tovar, F.sost, F.ish, F.fis, F.ret, F.fil, F.kim, F.kl, r1, r2);
    d.mb.appendChild(f); d.mb.style.paddingBottom = '0';
    // tugmalar ham maydonlar bilan birga suriladi (etalon a5-cheki-filtr — ochilganda ko'rinmaydi, a5-cheki-filtr-past — pastga surilganda)
    const sb = tug(A, 'Сбросить', 'rd', 268), pr = tug(A, 'Применить', '', 268), bq = A.h('div', null, null, 'display:flex;justify-content:space-between;padding:22px 0 14px'); bq.append(sb, pr); ich.append(bq); d.mf.style.display = 'none';
    let dd = null;
    const m = { el: d.el, x: d.x, yop: d.yop, F, sb, pr,
      sur: px => { ich.style.marginTop = -(px ?? Math.max(0, ich.offsetHeight - f.clientHeight)) + 'px'; },
      ochRoy: (kl = 'sost') => { m.yopRoy(); const r = F[kl].box.getBoundingClientRect(), ar = A.app.getBoundingClientRect(), k = ar.width / A.app.offsetWidth;
        dd = A.h('div', 'm5-dd'); dd.style.left = (r.left - ar.left) / k + 'px'; dd.style.top = (r.top - ar.top) / k + 'px'; dd.style.width = r.width / k + 'px';
        const ruy = kl === 'fis' ? FIS : kl === 'ret' ? RET : SOST;
        ruy.forEach(s => { const x = A.h('div', kl === 'sost' && s === sost ? 'on' : '', A.esc(s)); x.onclick = () => kl === 'sost' ? m.tanla(s) : (F[kl].qiymat(s), m.yopRoy()); dd.appendChild(x); }); A.app.appendChild(dd); return dd; },
      yopRoy: () => { if (dd) dd.remove(); dd = null; },
      variant: s => dd && [...dd.children].find(x => x.textContent === s),
      tanla: s => { sost = s; F.sost.qiymat(s); m.yopRoy(); },
      qoll: () => { M.chF.sost = sost; d.yop(); m.yopRoy(); A.m5b.och('tt'); } };
    sb.onclick = () => { M.chF.sost = SOST[1]; d.yop(); A.m5b.och('tt'); };
    pr.onclick = m.qoll; d.x.onclick = () => { m.yopRoy(); d.yop(); };
    A.m5b.chFiltr = m; return m;
  }

  // ---------------------------------------------------------------- «Смены» — etalon a5-smeny, a5-smeny-filtr; to'la holat — otajon/o5-smeny-vdok
  function smenaSahifa(A, bd) {
    css(); const M = baza(A);
    let tanl = A.m5b._smTanl != null ? M.sm.find(s => s.raqam === A.m5b._smTanl) : null;
    const tepa = A.h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:50%'), past = A.h('div', null, null, 'position:absolute;left:0;right:0;top:50%;bottom:0');
    bd.append(tepa, past);
    const ust = [{ n: 'Филиал', k: s => A.esc(A.filial(s.fil).nom), w: 110 }, { n: 'Док. номер', k: s => s.raqam, w: 59, o: 'n' }, { n: 'Дата открытия', k: s => A.sanaVaqt(s.och), w: 132 },
      { n: 'Кем открыта', k: s => s.ochKim, w: 79 }, { n: 'Дата закрытия', k: s => A.sanaVaqt(s.yop), w: 132 }, { n: 'Кем закрыта', k: s => s.yopKim, w: 79 },
      { n: 'Остаток на начало', k: s => A.fmt(s.bosh, 0), w: 94, o: 'n' }, { n: 'Остаток на конец', k: s => s.ochiq ? '' : A.fmt(s.oxir, 0), w: 91, o: 'n' },
      { n: 'Инкассация', k: s => s.ochiq ? '' : A.fmt(s.inkas, 0), w: 99, o: 'n' }, { n: 'Кол-во чеков', k: s => s.chekSoni, w: 72, o: 'n' }, { n: 'Примечание', k: s => A.esc(s.izoh), w: 200 },
      { n: '', nh: ik('gear', 18, '#9CA3AF'), k: () => '<span class="m5-i">i</span>', w: 31, o: 'ui-c' }];
    const qat = M.sm.slice().sort((a, b) => b.och.localeCompare(a.och) || a.fil.localeCompare(b.fil));
    const tb = A.jadval({ jami: ['Кол-во чеков'], ustunlar: ust, qatorlar: qat, tanlangan: s => s === tanl, onRow: s => A.m5b.smTanla(s.raqam), ichki: (tr, s) => { tr.dataset.n = s.raqam; } });
    tb.classList.add('m5-tb'); tepa.appendChild(tb);
    past.appendChild(A.h('div', 'm5-past-h', '<span>⌄ В документе</span><span class="ln"></span>'));
    const sm = A.h('div', 'm5-sm'); past.appendChild(sm);
    if (tanl) {
      let pr = 0, ra = 0;
      tanl.doc.forEach(([g, rr]) => { sm.insertAdjacentHTML('beforeend', `<div class="r g" data-g="${A.esc(g)}"><span>${A.esc(g)}</span><span class="n">Приход</span><span class="n">Расход</span></div>`);
        rr.forEach(([n, p, r]) => { pr += p; ra += r; sm.insertAdjacentHTML('beforeend', `<div class="r" data-g="${A.esc(g)}" data-t="${A.esc(n)}"><span>${A.esc(n)}</span><span class="n">${A.fmt(p, 0)}</span><span class="n">${A.fmt(r, 0)}</span></div>`); }); });
      sm.insertAdjacentHTML('beforeend', `<div class="r j"><span></span><span class="n">${A.fmt(pr, 0)}</span><span class="n">${A.fmt(ra, 0)}</span></div>`);
    }
    A.sarlavha('Смены', { qm: true, tugmalar: [A.yangilaTugma(() => A.m5b.och('tt-smeny')), A.h('button', 'btn wh', 'Экспорт EXCEL'), A.filtrTugma(() => smFiltr(A)), A.qidiruv()] });
    A.m5b.smTb = tb; A.m5b.smDoc = sm;
  }

  // «Фильтр» (Смены) — etalon a5-smeny-filtr: Филиал; Док. номер | Кем открыта; Дата с (oy boshi, «Сегодня») | Дата до; Сбросить | Применить
  function smFiltr(A) {
    const d = dialog(A, 'Фильтр', 600, { h: 352 });
    const sel = l => maydon(A, l, { ic: ik('pas', 22, '#4B5563'), sel: true }), kal = (l, v) => maydon(A, l, { ic: ik('cal', 22, '#4B5563'), v });
    const ich = A.h('div', 'm5-ff');
    const F = { fil: sel('Филиал') }; F.fil.fokus(true);
    const r1 = A.h('div', 'm5-r2'); F.nom = maydon(A, 'Док. номер'); F.kim = maydon(A, 'Кем открыта'); r1.append(F.nom, F.kim);
    const r2 = A.h('div', 'm5-r2'); F.dan = kal('Дата с', A.sana(AdminData.kunQosh(A.D.bugun, -30))); F.gacha = kal('Дата до'); r2.append(F.dan, F.gacha);
    F.dan.insertAdjacentHTML('beforeend', '<div class="m5-bugun">Сегодня</div>'); F.dan.style.marginBottom = '0';
    const sb = tug(A, 'Сбросить', 'rd', 268), pr = tug(A, 'Применить', '', 268), bq = A.h('div', null, null, 'display:flex;justify-content:space-between;padding:10px 0 14px'); bq.append(sb, pr);
    ich.append(F.fil, r1, r2, bq); d.mb.appendChild(ich); d.mf.style.display = 'none';
    sb.onclick = pr.onclick = () => d.yop();
    const m = { el: d.el, x: d.x, yop: d.yop, F, sb, pr }; A.m5b.smFiltr = m; return m;
  }

  // menyu pastga suriladi — «Управления» bandlari ko'rinsin
  function menyuPast(A) { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; }

  AdminSim.submenyu('tt', [['tt', 'Чеки'], ['tt-smeny', 'Смены'], ['tt-eshe', 'Еще']]);
  AdminSim.sahifa('polz-5', (A, bd) => { ulash(A); polzSahifa(A, bd); });
  AdminSim.sahifa('tt', (A, bd) => { ulash(A); chekSahifa(A, bd); });
  AdminSim.sahifa('tt-smeny', (A, bd) => { ulash(A); smenaSahifa(A, bd); });

  // ---------------------------------------------------------------- video API: A.m5b
  function ulash(A) {
    if (A.m5b) return;
    const ust = (tb, nom, i = 0) => { const ths = [...tb.querySelectorAll('thead th')]; const j = ths.findIndex(t => t.textContent.trim() === nom); if (j < 0) return null; return i < 0 ? ths[j] : null || ths[j]; };
    const kat = (tr, tb, nom) => { if (!tr) return null; const ths = [...tb.querySelectorAll('thead th')]; const j = ths.findIndex(t => t.textContent.trim() === nom); return j < 0 ? null : tr.children[j]; };
    A.m5b = {
      baza: () => baza(A),
      // sahifa ochish + chap menyuda kichik bandni yoqish (polz-5 → «Управления» → «Пользователи»)
      och: (nom) => { A.och(nom, null, true); if (nom === 'polz-5') { A.menyuOch = null; const s = A.app.querySelector('.sb .sub [data-id="polz"]'); if (s) s.classList.add('on'); menyuPast(A); } },
      menyuSub: id => A.app.querySelector(`.sb .sub [data-id="${id}"]`), menyu: id => A.app.querySelector(`.sb .mnu .it[data-id="${id}"]`),
      // Пользователи
      pzQator: l => A.app.querySelector(`.m5-tb tbody tr[data-login="${l}"]`),
      pzKat: (l, nom) => kat(A.m5b.pzQator(l), A.m5b.pzTb, nom), pzUst: nom => ust(A.m5b.pzTb, nom),
      pzIk: (l, k) => { const r = A.m5b.pzQator(l); return r && r.querySelector({ sw: '.sw', fil: '.fl', dos: '.ds', pen: '.pn', dub: '.db' }[k]); },
      yangi: () => yangi(A), tahrir: l => tahrir(A, l), dostupFil: l => dostupFil(A, l), dostupyOch: l => dostupy(A, l), pzFiltrOch: () => pzFiltr(A),
      polzQosh: () => { const f = yangi(A); f.toldir(6, '-'); f.saqla(); },   // farm3 — Karimova Dilnoza
      pzFQoy: F => { baza(A).pzF = Object.assign({ akt: true, ruxsat: [], filial: '' }, F); },
      perm: (l, yol, v) => { const M = baza(A); if (!M.perm[l]) M.perm[l] = yangiPerm(); if (!yol.includes('/')) { Object.keys(M.perm[l]).forEach(y => { if (y.startsWith(yol + '/')) M.perm[l][y] = !!v; }); return; } const t = topT(yol); if (t) barglar(t).forEach(b => { M.perm[l][b.yol] = !!v; }); },
      // Чеки
      chTanla: n => { A.m5b._chTanl = n; A.m5b.och('tt'); }, chQator: n => A.app.querySelector(`.m5-tb tbody tr[data-n="${n}"]`),
      chKat: (n, nom) => kat(A.m5b.chQator(n), A.m5b.chTb, nom), chUst: nom => ust(A.m5b.chTb, nom),
      chSur: nom => { const th = nom == null ? null : ust(A.m5b.chTb, nom); A.m5b._chSur = th ? Math.max(0, th.offsetLeft - 330) : null; A.m5b.chTb.querySelector('.tw').scrollLeft = A.m5b._chSur || 0; },
      ptSur: nom => { const th = nom == null ? null : ust(A.m5b.chPast, nom); A.m5b._ptSur = th ? Math.max(0, th.offsetLeft - 330) : null; A.m5b.chPast.querySelector('.tw').scrollLeft = A.m5b._ptSur || 0; },
      ptQator: i => A.m5b.chPast.querySelectorAll('tbody tr')[i], ptUst: nom => ust(A.m5b.chPast, nom), ptKat: (i, nom) => kat(A.m5b.ptQator(i), A.m5b.chPast, nom),
      // markirovka: ptQr(i) — qator QR tugmasi (.onclick() — ochish/yopish), ptMark() — { el, bosh, qator, kod, soni }
      ptQr: i => A.m5b.ptQator(i).querySelector('.m5-qr'), ptMark: () => { const e = A.m5b.chPast.querySelector('.m5-mkp'); if (!e) return null; const [b, q] = e.children; return { el: e, bosh: b, qator: q, kod: [b.children[0], q.children[0]], soni: [b.children[1], q.children[1]] }; },
      chFiltrOch: () => chFiltr(A), smFiltrOch: () => smFiltr(A), chSost: s => { baza(A).chF.sost = s; }, SOST,
      // Смены
      smTanla: n => { A.m5b._smTanl = n; A.m5b.och('tt-smeny'); }, smQator: n => A.app.querySelector(`.m5-tb tbody tr[data-n="${n}"]`),
      smKat: (n, nom) => kat(A.m5b.smQator(n), A.m5b.smTb, nom), smUst: nom => ust(A.m5b.smTb, nom),
      smGuruh: g => A.m5b.smDoc && A.m5b.smDoc.querySelector(`.r.g[data-g="${g}"]`), smDocQ: (g, t) => A.m5b.smDoc && A.m5b.smDoc.querySelector(`.r[data-g="${g}"][data-t="${t}"]`),
      smJami: () => A.m5b.smDoc && A.m5b.smDoc.querySelector('.r.j'),
      // holatni tozalash (video «tozala» dan keyin)
      tikla: () => { A.m5b._chTanl = null; A.m5b._smTanl = null; A.m5b._chSur = null; A.m5b._ptSur = null; },
    };
  }
  AdminSim.m5bUlash = ulash;
  // o'quvchi rejimi: Admin ochilishi bilan yagona foydalanuvchi ro'yxati tayyorlanadi («Уведомления» dagi GPP ogohlantirishi birinchi ochilishdayoq to'g'ri bo'lsin)
  (AdminSim.talabaIlgak = AdminSim.talabaIlgak || []).push(A => { ulash(A); baza(A); oyna(A); });
  // holat (seed) uchun: AdminSim.polzBaza(A) — D.m5b ni yaratadi va qaytaradi; AdminSim.polzOyna(A) — o'zgartirgandan keyin D.foydalanuvchilar ni yangilaydi
  AdminSim.polzBaza = A => baza(A); AdminSim.polzOyna = A => oyna(A);
})();
