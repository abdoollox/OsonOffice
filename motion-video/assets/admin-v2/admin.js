// Admin Oson Kassa simulyatsiyasi — qobiq (chap menyu, sarlavha, yo'naltirish), umumiy qismlar va Главная, Уведомления, Поставщик oynalari.
// Interfeys ruscha (haqiqiysidek). Ma'lumot — data.js (AdminData). Boshqa oynalar alohida fayllarda AdminSim.sahifa(nom, fn) bilan qo'shiladi.
//   const A = AdminSim.build(mount, { D })  ->  A.app, A.och('postuplenie'), A.D, A.yangila()
(function () {
  const h = (tag, cls, html, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) e.style.cssText = css; return window.AdminBelgi ? AdminBelgi(e) : e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 1234567.5 -> "1 234 567,50"
  function fmt(n, dec = 2) {
    if (n == null || n === '' || isNaN(n)) return '';
    const s = Math.abs(n).toFixed(dec).split('.');
    const b = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (n < 0 ? '-' : '') + b + (dec ? ',' + s[1] : '');
  }
  const fmtq = n => { const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? fmt(r, 0) : fmt(r, 2).replace(/0$/, ''); };
  const sana = s => s ? s.slice(8, 10) + '.' + s.slice(5, 7) + '.' + s.slice(0, 4) : '';
  const sanaVaqt = s => s ? sana(s.slice(0, 10)) + (s.length > 10 ? ' ' + s.slice(11, 16) : '') : '';
  const muddat = s => s ? s.slice(5, 7) + '.' + s.slice(2, 4) : '';

  const IK = {
    home: '<path d="M3 20h18M5 20V10l4 3 4-6 4 4 3-2v11"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4"/>',
    doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', truck: '<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7M6 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1"/>',
    inv: '<path d="M4 20V9h4v11M10 20V5h4v15M16 20v-8h4v8"/>', chart: '<path d="M4 4v16h16M8 15l3-4 3 2 4-6"/>', user: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>',
    users: '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20a7 7 0 0 1 14 0M17 4a3 3 0 0 1 0 6M22 20a6 6 0 0 0-4-5.6"/>',
    cash: '<path d="M3 7h18v12H3zM3 11h18M7 15h3"/>', book: '<path d="M4 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-7"/>', gear: '<path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v0l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4z"/>',
    key: '<path d="M14 10a4 4 0 1 0-3.5 4L8 16.5V19h2.5v-2H13v-2"/>', ret: '<path d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  // chap menyu ikonkalari — yaxlit uslub (haqiqiy dastur skrinshoti, 2026-11-23)
  const IKF = {
    qalqon: '<path d="M12 1.8l8 3v6.4c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V4.8z"/>', kassaAp: '<path d="M6 2h8v4h-3v2h7l3 8H3l3-8h3V6H6zM3 17.5h18V22H3z"/><path fill="#0F3A48" d="M8 10h2v1.6H8zM11 10h2v1.6h-2zM14 10h2v1.6h-2zM7.5 12.8h2v1.6h-2zM11 12.8h2v1.6h-2zM14.5 12.8h2v1.6h-2z"/>',
    home: '<path d="M3 4h2v14h16v2H3z"/><path d="M6.5 15.5l3.8-5 3 2.4 4.2-5.6 1.6 1.2-5.4 7.2-3-2.4-2.6 3.4z"/>',
    bell: '<path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 10.5V15l2 2.5v1H3.5v-1L5.5 15v-4.5A6.5 6.5 0 0 1 10.5 4.1v-.6A1.5 1.5 0 0 1 12 2zM9.5 19.5h5a2.5 2.5 0 0 1-5 0z"/><path d="M2 8.5A10 10 0 0 1 5 3l1.2 1.2A8.3 8.3 0 0 0 3.7 8.8zM22 8.5A10 10 0 0 0 19 3l-1.2 1.2a8.3 8.3 0 0 1 2.5 4.6z"/>',
    docplus: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M11.6 10h1.8v2.6H16v1.8h-2.6V17h-1.8v-2.6H9v-1.8h2.6z"/>',
    docup: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M12.5 9.5l3.6 3.6-1.3 1.3-1.4-1.4V18h-1.8v-5l-1.4 1.4-1.3-1.3z"/>',
    docdown: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M12.5 18l3.6-3.6-1.3-1.3-1.4 1.4V9.5h-1.8v5l-1.4-1.4-1.3 1.3z"/>',
    docusd: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M11.7 8.5h1.6v1.1c1.1.2 1.9.9 2 2h-1.6c-.1-.5-.6-.8-1.2-.8-.7 0-1.1.3-1.1.8s.5.7 1.4.9c1.5.3 2.6.8 2.6 2.2 0 1.1-.8 1.9-2.1 2.1v1.2h-1.6v-1.2c-1.3-.2-2.2-1-2.3-2.2h1.6c.1.6.6 1 1.4 1 .8 0 1.2-.3 1.2-.8s-.4-.7-1.5-.9c-1.4-.3-2.4-.8-2.4-2.1 0-1 .8-1.8 2-2z"/>',
    truck: '<path d="M1 6h12v10H1z"/><path d="M14 9h4.5l3.5 3.8V16h-8z"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="17.5" cy="18" r="2.2"/><path fill="#0F3A48" d="M15.6 10.6h2.4l2 2.2h-4.4z"/>',
    boxes: '<path d="M2.5 13h8.5v8H2.5zM13 13h8.5v8H13zM7.8 4.5h8.5v8H7.8z"/><path fill="#0F3A48" d="M5.8 13h1.9v2.6H5.8zM16.3 13h1.9v2.6h-1.9zM11.1 4.5H13v2.6h-1.9z"/>',
    docx: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M10 10.5l1.3-1.3 1.7 1.7 1.7-1.7 1.3 1.3-1.7 1.7 1.7 1.7-1.3 1.3-1.7-1.7-1.7 1.7-1.3-1.3 1.7-1.7z" transform="translate(-.5 1.5)"/>',
    docret: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M12.5 9.2a4.3 4.3 0 1 1-4.1 5.6h1.8a2.6 2.6 0 1 0 .7-2.9l1.1 1.1H8.6V9.6l1.3 1.3a4.3 4.3 0 0 1 2.6-1.7z"/>',
    trend: '<path d="M3 3h18v18H3z"/><path fill="#0F3A48" d="M5.5 15.8l3.6-4.6 3 2.2 4.6-6 1.5 1.1-5.7 7.5-3-2.2-2.5 3.2z"/>',
    usernot: '<circle cx="11" cy="7" r="4"/><path d="M3 21a8 8 0 0 1 12.3-6.7L6.4 21z"/><path d="M3.3 2.3l18.4 18.4-1.4 1.4L1.9 3.7z"/>',
    userup: '<circle cx="10" cy="7" r="4"/><path d="M2 21a8 8 0 0 1 16 0z"/><path d="M19 3l3 3.4h-2v4h-2v-4h-2z"/>',
    usersplus: '<circle cx="14" cy="7" r="3.8"/><path d="M6.5 21a7.5 7.5 0 0 1 15 0z"/><path d="M3.8 9h2v2.5h2.5v2H5.8V16h-2v-2.5H1.3v-2h2.5z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><circle fill="#0F3A48" cx="12" cy="10" r="2.6"/><path fill="#0F3A48" d="M7.6 16.6a4.6 4.6 0 0 1 8.8 0A8.6 8.6 0 0 1 12 19.6a8.6 8.6 0 0 1-4.4-3z"/>',
    keyb: '<path d="M2 7h20v11H2z"/><path fill="#0F3A48" d="M4 9h2v2H4zM7.5 9h2v2h-2zM11 9h2v2h-2zM14.5 9h2v2h-2zM18 9h2v2h-2zM4 12.5h2v2H4zM18 12.5h2v2h-2zM7.5 12.5h9v2h-9zM6 15.8h12v1H6z"/>',
    file: '<path d="M6 2h8l5 5v15H6z"/><path fill="#0F3A48" d="M9 12h7v1.6H9zM9 15.5h7v1.6H9z"/>',
    idcard: '<path d="M2 5h20v14H2z"/><path fill="#0F3A48" d="M4.5 8h6v6h-6zM12.5 8.5h7v1.6h-7zM12.5 11.5h7v1.6h-7zM4.5 15.6h15v1.4h-15z"/>',
    gearf: '<path d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z"/><circle fill="#0F3A48" cx="12" cy="12" r="3.3"/>',
    pass: '<path d="M2 8h20v8H2z"/><path fill="#0F3A48" d="M5 11h2v2H5zM9 11h2v2H9zM13 11h2v2h-2z"/><path d="M17 16.5h4v2h-4z"/>',
  };
  // ichki (kesik) qism — menyu fonining rangida: oddiy holatda to'q, faol (sariq) bandda sariq (asl: «3. Поставщик» 00:30, «2. Уведомления» 00:15)
  const svgF = (p, w = 17) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="currentColor">${p.replace(/fill="#0F3A48"/g, 'class="k2"')}</svg>`;
  const svg = (p, w = 16, c = 'currentColor', sw = 1.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const PEN = `<svg class="pen" viewBox="0 0 24 24" fill="#6B7280"><path d="M4 20l1-5 10-10 4 4-10 10zM14 6l4 4"/></svg>`;

  // chap menyu tartibi (A.md, 01 [01:53])
  const MENYU = [
    ['glavnaya', 'Главная', 'home'], ['uved', 'Уведомления', 'bell'], ['postuplenie', 'Поступление', 'docplus'],
    ['ishod', 'Исходящее перемещение', 'docup'], ['vhod', 'Входящее перемещение', 'docdown'], ['pereots', 'Переоценка', 'docusd'],
    ['distr', 'Дистрибуция', 'truck'], ['invent', 'Инвентаризация', 'boxes'], ['invent2', 'Инвентаризация (v2)', 'boxes'], ['spisanie', 'Списание', 'docx'],
    ['vozvrat', 'Возврат поставщику', 'docret'], ['postavshik', 'Поставщик', 'trend'], ['otkaz', 'Отказ', 'usernot'], ['motiv', 'Мотивация', 'userup'],
    ['klient', 'Клиенты', 'usersplus'], ['strah', 'Страхование', 'qalqon'], ['tt', 'Торговые точки (Касса)', 'kassaAp'], ['gpp', 'Документы GPP', 'file'],
    ['otchet', 'Отчеты', 'file'], ['sprav', 'Справочники', 'idcard'], ['dop', 'Доп. функции', 'idcard'], ['uprav', 'Управления', 'gearf'], ['parol', 'Изменить пароль', 'pass'],
  ];
  const SUBMENYU = {
    postuplenie: [['postuplenie', 'Все'], ['postuplenie:Редактируется', 'Редактируются'], ['postuplenie:Активированный', 'Активированные']],
    postavshik: [['postavshik', 'Поставщики'], ['oplata', 'Оплата поставщикам'], ['vzaimo', 'Взаиморасчеты']],
    pereots: [['pereots', 'Все'], ['pereots:Редактируется', 'Редактируются'], ['pereots:Активированный', 'Активированные'], ['pereotsFil', 'По филиалам']],   // asl «13» 00:03
    vhod: [['vhod', 'Все'], ['vhod:Отправленный', 'Отправленные'], ['vhod:Процесс проверки', 'Процесс проверки'], ['vhod:Проверка завершена', 'Проверка завершена'], ['vhod:Активированный', 'Активированные']],   // asl «5-6» 07:49
    ishod: [['ishod', 'Все'], ['ishod:Редактируется', 'Редактируются'], ['ishod:Процесс проверки', 'Процесс проверки'], ['ishod:Проверка завершена', 'Проверка завершена'],
      ['ishod:Отправленный', 'Отправленные'], ['ishod:Активированный', 'Активированные']],
    // C.md 4.1 — «Управления» (oynalari admin-uprav.js da)
    uprav: [['sklady', 'Склады'], ['tochki', 'Торговые точки'], ['polz', 'Пользователи'], ['tipopl', 'Тип оплаты'], ['nastr', 'Настройки'], ['dmed', 'DMED']],
  };

  const SAHIFALAR = {};
  function sahifa(nom, fn) { SAHIFALAR[nom] = fn; }

  function build(mount, opt = {}) {
    const D = opt.D || AdminData.ol() || AdminData.yangi();
    const app = h('div', 'ad');
    const sb = h('div', 'sb'), mn = h('div', 'mn');
    app.append(sb, mn); mount.appendChild(app);
    sb.innerHTML = `<div class="lg"><span class="fs">${svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', 14, '#B8C7CD', 2)}</span><span class="ic"><i></i></span><b>Oson Kassa</b><span class="clp">${svg('<path d="M6 5v14M17 7l-5 5 5 5"/>', 13, '#0F3A48', 2.6)}</span></div><div class="lng"><span>UZ</span><span>ЎЗ</span><span class="on">RU</span><span>EN</span></div><div class="mnu"></div>
      <div class="us">${svg('<path d="M17.5 5.8a8.5 8.5 0 1 0 0 12.4M10 12h11M17.5 8.5L21 12l-3.5 3.5"/>', 20, '#fff')}<div><div class="nm">${esc(D.foydalanuvchi)}</div><div class="ex">Выйти из системы</div></div>
      <span class="gr"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#fff" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg></span><span class="vr">версия: 1.1.7</span></div>`;
    const mnu = sb.querySelector('.mnu');
    // v2 (1.1.7): til tugmalari — chap menyuda logotip ostida (etalon distr-royxat.png: UZ · ЎЗ · RU · EN, RU sariq)
    sb.querySelector('.lng').onclick = e => { if (e.target.tagName === 'SPAN' && e.target.textContent !== 'RU') A.xabar("Til almashtirish simulyatsiyada yo'q — faqat RU", 'w'); };
    const hd = h('div', 'hd'), bd = h('div', 'bd2'), tst = h('div', 'tst');
    mn.append(hd, bd); app.appendChild(tst);

    const A = { app, D, h, esc, fmt, fmtq, sana, sanaVaqt, muddat, svg, IK, PEN, joriy: null, param: null, tarix: [] };

    // element joyi — nusxa (A.app) koordinatalarida: simulyatsiyada nusxa kattalashtirilgan/surilgan bo'lsa ham menyu o'z tugmasi ostida ochiladi (video rejimida k = 1)
    A.rect = e => { const r = e.getBoundingClientRect(), a = app.getBoundingClientRect(), k = a.width / app.offsetWidth || 1, X = v => (v - a.left) / k, Y = v => (v - a.top) / k;
      return { left: X(r.left), right: X(r.right), top: Y(r.top), bottom: Y(r.bottom), width: r.width / k, height: r.height / k }; };
    A.saqla = () => AdminData.saqla(D);
    A.toliq = v => app.classList.toggle('tl', !!v);
    // xabar (yuqori markaz): oq fon, chapda belgi (muvaffaqiyat — yashil ✓; xato/ogohlantirish — to'q sariq uchburchak ⚠), o'ngda kulrang ✕ (asl «4.1» 24:57, «4.2» 12:08)
    const UCH = '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2.5L23 21.5H1z" fill="#F5A623"/><path d="M12 9v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18.2" r="1.3" fill="#fff"/></svg>';
    A.xabar = (matn, tur) => { tst.innerHTML = ''; const t = h('div', tur || '', (tur === 'e' || tur === 'w' ? '<b class="uc">' + UCH + '</b>' : '<i>✓</i>') + '<span>' + esc(matn) + '</span><em class="tx">' + svg(IK.x, 14, '#9AA3AF', 2.2) + '</em>'); tst.appendChild(t); t.querySelector('.tx').onclick = () => t.remove(); setTimeout(() => t.remove(), 3200); };
    A.filial = id => D.filiallar.find(f => f.id === id) || {};
    A.filNom = id => { const f = A.filial(id); return f.nom ? `(${f.tur}) ${f.nom}` : ''; };
    A.tovar = id => D.tovarlar.find(t => t.id === id) || {};
    A.post = id => D.postavshiklar.find(p => p.id === id) || {};
    A.qoldiq = (tovar, filial) => D.partiyalar.filter(p => p.tovar === tovar && (!filial || p.filial === filial)).reduce((s, p) => s + p.dona, 0);
    A.holat = s => { const c = { 'Редактируется': 'ed', 'Активированный': 'ak', 'Отправленный': 'ot', 'Процесс проверки': 'pr', 'Проверка завершена': 'pr' }[s] || 'ed'; return `<span class="st ${c}"><i></i>${esc(s)}</span>`; };

    // --- menyu
    function menyuChiz() {
      const bal = {
        postuplenie: D.kirimlar.filter(k => k.holat === 'Редактируется').length,
        vhod: D.peremesheniyalar.filter(p => p.holatChiq === 'Активированный' && p.holatKir !== 'Активированный').length,
        pereots: D.pereotsenkalar.filter(p => p.holat === 'Редактируется').length,
      };
      // «Переоценка» = Редактируются + По филиалам (asl «13» 00:03: 8 = 1 + 7); «Исходящее перемещение» — belgisiz (asl «5-6» 00:28)
      const PB = AdminSim.pereotsBal ? AdminSim.pereotsBal(D) : { ed: bal.pereots, fil: 0 }; bal.pereots = PB.ed + PB.fil;
      // simulyatsiyada hujjati yo'q bo'limlar — asl kadrdagi hisoblagichlar («8. Главная» 00:00: Списание 9, Возврат поставщику 20, Отказ 8); D.menyuBal bilan almashtiriladi
      Object.assign(bal, { spisanie: 9, vozvrat: 20, otkaz: 8 }, D.menyuBal || {});
      const subBal = { 'postuplenie:Редактируется': bal.postuplenie, 'vhod:Отправленный': bal.vhod, 'pereots:Редактируется': PB.ed, pereotsFil: PB.fil, 'otkaz:В ожидании': bal.otkaz };   // «В ожидании» yonida ham son (o3-otkaz-vse-ong-panel: Отказ 8, В ожидании 8)
      const asosiy = (A.joriy || '').split(':')[0].split('-')[0];
      const ochiq = A.menyuOch || Object.keys(SUBMENYU).find(k => SUBMENYU[k].some(s => s[0].split(':')[0] === asosiy || s[0] === A.joriy));
      mnu.innerHTML = '';
      MENYU.forEach(([id, nom, ik]) => {
        const sub = SUBMENYU[id];
        const on = A.menyuOch ? id === A.menyuOch : (id === asosiy || (sub && ochiq === id));
        const it = h('div', 'it' + (on ? ' on' : ''), `${IKF[ik] ? svgF(IKF[ik]) : svg(IK[ik])}<span>${nom}</span>${bal[id] ? `<span class="bd">${bal[id]}</span>` : ''}`);
        it.dataset.id = id;
        it.onclick = () => A.och(id);
        mnu.appendChild(it);
        if (sub && ochiq === id) {
          const sd = h('div', 'sub');
          sub.forEach(([sid, snom]) => { const d = h('div', sid === A.joriy + (A.param ? ':' + A.param : '') ? 'on' : '', snom + (subBal[sid] ? `<span class="bd">${subBal[sid]}</span>` : '')); d.dataset.id = sid; d.onclick = e => { e.stopPropagation(); A.och(sid); }; sd.appendChild(d); });
          mnu.appendChild(sd);
        }
      });
    }

    // --- sarlavha: A.sarlavha('Поставщики', { orqaga, tugmalar:[el...], qm })
    // «Экспорт EXCEL» (o'quvchi rejimi, sim-excel.js ulangan bo'lsa): sahifadagi ko'rinib turgan birinchi jadval .xlsx bo'lib yuklanadi (ustunlar — ekrandagidek);
    // video rejimida (SimExcel yo'q) — avvalgidek ogohlantirish
    A.excel = nom => { const X = window.SimExcel; if (!X) return A.xabar((nom || 'Экспорт EXCEL') + ': simulyatsiyada fayl yuklanmaydi', 'w');
      const tbs = [...app.querySelectorAll('.ov table'), ...bd.querySelectorAll('table')].filter(t => t.offsetParent); const tb = tbs[0]; if (!tb) return A.xabar('Отсутствуют данные', 'w');
      const tx = c => c.textContent.replace(/\s+/g, ' ').trim(); const tr = [...tb.querySelectorAll('tr')]; const bosh = tr.find(r => r.querySelector('th'));
      const ust = bosh ? [...bosh.children].map(tx) : []; const qat = tr.filter(r => r !== bosh && r.querySelector('td') && !/Отсутствуют данные/.test(r.textContent)).map(r => [...r.children].map(tx));
      const sar = (A.excel.nom || (hd.querySelector('.tt') || {}).textContent || 'Экспорт'); A.excel.nom = null; X.yukla(sar.trim() + '.xlsx', ust, qat); };
    // «Печать» (o'quvchi rejimi, 16.12): element nusxasi brauzerning chop etish oynasida (haqiqiy Admin ham brauzer chop etishini ochadi)
    A.chop = (el, sar) => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px'; document.body.appendChild(f);
      const css = [...document.querySelectorAll('style')].map(x => x.outerHTML).join(''); const d = f.contentDocument; d.open(); d.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(sar || 'Печать')}</title>${css}<style>body{background:#fff;font:12px Roboto,Arial,sans-serif}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:3px 6px}</style></head><body><div class="ad">${el.outerHTML}</div></body></html>`); d.close();
      setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 1000); }, 200); };
    A.sarlavha = (tt, o = {}) => {
      hd.innerHTML = '';
      if (o.orqaga) { const b = h('span', 'bk', svg('<path d="M15 6l-6 6 6 6"/>', 12, '#fff', 3)); b.onclick = o.orqaga; hd.appendChild(b); }
      hd.appendChild(h('span', 'tt', esc(tt)));
      if (o.qm) hd.appendChild(h('span', 'qm', '?'));
      hd.appendChild(h('span', 'sp'));
      (o.tugmalar || []).forEach(t => hd.appendChild(t));
    };
    // v2 (1.1.7): «Создать» — faqat matn (etalon distr-royxat.png, spisanie-royxat.png); plus argumenti endi chizilmaydi
    A.tugma = (matn, cls, fn, plus) => { const b = h('button', 'btn ' + (cls || ''), esc(matn)); if (fn) b.onclick = fn; return b; };
    // «Обновить» — och ko'k, o'ngda ⟳ belgisi oq ramkali kvadratda; «Фильтр | ▼» — ajratuvchi chiziq bilan (asl «3. Поставщик» 00:30)
    const YANG = '<span class="pl rf"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M16.5 9.5A5 5 0 0 0 7.6 9M7.5 14.5a5 5 0 0 0 8.9.5"/><path d="M16.8 6.6v3h-3M7.2 17.4v-3h3"/></svg></span>';
    // v2 (1.1.7): «Обновить» — och ko'k (rgb 108,164,255), faqat matn (etalon distr-royxat.png)
    A.yangilaTugma = fn => { const b = h('button', 'btn lt', 'Обновить'); b.onclick = () => { fn ? fn() : A.yangila(); A.xabar('Обновлено'); }; return b; };
    // v2 (1.1.7): «Фильтр» — oq tugma, faqat matn; qizil nuqta tugmaning o'ng yuqori burchagida (etalon distr-royxat, spisanie-royxat) — alohida voronka belgisi yo'q
    A.filtrTugma = fn => { const b = h('span', 'flt', `Фильтр<span class="dt"></span>`); b.onclick = fn || (() => A.xabar('Фильтр: barcha yozuvlar ko\'rsatilmoqda', 'w')); return b; };
    A.qidiruv = (fn) => { const s = h('label', 'srch', `<input placeholder="Поиск (F2)">${svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#6B7280')}`); const i = s.querySelector('input'); i.oninput = () => fn && fn(i.value.trim().toLowerCase()); return s; };

    // --- jadval: A.jadval({ ustunlar:[{n, k:(r,i)=>html, w, o:'n', cls:(r)=>''}], qatorlar, onRow, tanlangan })
    A.jadval = (o) => {
      const tb = h('div', 'tb'), tw = h('div', 'tw'), t = h('table', 'g');
      const ust = [{ n: '№', k: (r, i) => i + 1, w: 26 }].concat(o.ustunlar);
      if (ust[ust.length - 1].w) ust.push({ n: '', k: () => '' }); // oxirgi ustun cho'zilib ketmasin
      const chiz = (qator) => {
        t.innerHTML = '<thead><tr>' + ust.map(u => `<th class="${u.o || ''}" style="${u.w ? 'width:' + u.w + 'px' : ''}">${u.nh || esc(u.n)}</th>`).join('') + '</tr></thead>';
        const tbody = h('tbody');
        if (!qator.length) tbody.innerHTML = `<tr><td colspan="${ust.length}" class="em">Отсутствуют данные</td></tr>`;
        qator.forEach((r, i) => {
          const tr = h('tr', o.onRow ? 'r' : '');
          if (o.tanlangan && o.tanlangan(r)) tr.classList.add('sel');
          tr.innerHTML = ust.map(u => `<td class="${u.o || ''} ${u.cls ? u.cls(r) : ''}">${u.k(r, i) ?? ''}</td>`).join('');
          if (o.onRow) tr.onclick = e => { if (e.target.closest('.pen,.tg,input,button')) return; o.onRow(r, i, tr); };
          if (o.ichki) o.ichki(tr, r, i);
          tbody.appendChild(tr);
        });
        // jami qatori (asl: qalin, ma'lumotdan keyin) — «Сумма…», «Кол-во…» ustunlari yig'iladi
        // o.jamiBosh — bo'sh jadvalda ham jami qatori (asl: «0 … 0»); u.jm(qatorlar) — ustunning o'z jami qiymati (masalan o'rtacha «Наценка»)
        if (o.jami && (qator.length || o.jamiBosh)) {
          const tr = h('tr', 'jm'); const tds = qator.length ? [...tbody.querySelectorAll('tr')].map(r => [...r.children]) : [];
          tr.innerHTML = ust.map((u, j) => {
            if (j === 0) return '<td class="n">' + qator.length + '</td>';
            if (u.jm) return '<td class="n">' + u.jm(qator) + '</td>';
            if (Array.isArray(o.jami) ? !o.jami.includes(u.n) : (u.o !== 'n' || !/^(Сумма|Кол-во|Скидка|Разница)/.test(u.n))) return '<td></td>';
            const v = tds.reduce((sm, r) => { const x = parseFloat(String(r[j] ? r[j].textContent : '').replace(/[^0-9,.-]/g, '').replace(',', '.')); return sm + (isNaN(x) ? 0 : x); }, 0);
            return '<td class="n">' + fmt(v, Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2) + '</td>';
          }).join('');
          tbody.appendChild(tr);
        }
        t.appendChild(tbody);
        ft.innerHTML = `Строк: <select><option>50</option><option>100</option></select><span>1 - ${qator.length} из ${qator.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`;
      };
      const ft = h('div', 'ft');
      tw.appendChild(t); tb.append(tw, ft);
      chiz(o.qatorlar);
      tb.qayta = q => chiz(q);
      if (o.inset) tb.style.inset = o.inset;
      return tb;
    };

    // --- modal: A.modal(sarlavha, tanaEl|html, { w, tugmalar:[[matn, cls, fn]] })  ->  { el, yop }
    A.modal = (tt, tana, o = {}) => {
      const ov = h('div', 'ov'), md = h('div', 'md');
      md.style.width = (o.w || 420) + 'px';
      const mh = h('div', 'mh', `<span>${esc(tt)}</span><span class="x">${svg(IK.x, 14, '#4B5563', 2.2)}</span>`);
      const mb = h('div', 'mb'); if (typeof tana === 'string') mb.innerHTML = tana; else if (tana) mb.appendChild(tana);
      md.append(mh, mb);
      const yop = () => ov.remove();
      if (o.tugmalar) { const mf = h('div', 'mf'); o.tugmalar.forEach(([m, c, fn]) => { const b = A.tugma(m, c, () => { if (fn && fn(b) === false) return; yop(); }); b.style.flex = o.keng ? '1' : ''; b.style.justifyContent = 'center'; mf.appendChild(b); }); md.appendChild(mf); }
      mh.querySelector('.x').onclick = yop;
      // «Уведомление об …» — asl uslub: «!» belgisi, markazda qalin sarlavha, «Отменить» yashil / «Подтвердить» qizil kontur, och fon
      if (/^Уведомление об/.test(tt)) {
        md.classList.add('og-wrap'); ov.classList.add('og-ov'); md.style.width = Math.max(o.w || 420, 380) + 'px';
        const top = h('div', null, '<div class="og-i">!</div><div class="og-t">' + esc(tt) + '</div>'); mb.prepend(...top.childNodes);
        mb.querySelectorAll('div').forEach(d => { if (d.textContent.trim() === 'Вы не можете вернуть свое действие') d.className = 'og-r'; });
        const mf = md.querySelector('.mf'); if (mf) { mf.classList.add('og-f'); mf.querySelectorAll('.btn').forEach(b => { const m = b.textContent.trim(); b.className = 'btn ' + (/^(Отменить|Нет)$/.test(m) ? 'og-no' : 'og-ok'); b.style.flex = ''; }); }
      }
      ov.appendChild(md); app.appendChild(ov);
      return { el: md, mb, yop };
    };
    // forma maydoni: A.maydon('Наименование', 'text', qiymat, { majburiy, n, ro, variantlar:[[v, nom]] })
    A.maydon = (lbl, tur, qiymat, o = {}) => {
      const f = h('div', 'fld');
      f.innerHTML = `<label>${esc(lbl)}${o.majburiy ? ' <b>*</b>' : ''}</label>`;
      let i;
      if (tur === 'select') { i = h('select'); (o.variantlar || []).forEach(([v, n]) => { const op = h('option', null, esc(n)); op.value = v; i.appendChild(op); }); i.value = qiymat ?? ''; }
      else if (tur === 'textarea') { i = h('textarea'); i.value = qiymat ?? ''; }
      else { i = h('input'); i.type = tur || 'text'; i.value = qiymat ?? ''; if (o.n) i.className = 'n'; if (tur === 'date') i.required = true; }
      if (o.ro) i.readOnly = true;
      f.appendChild(i); f.inp = i;
      f.xato = (m) => { f.classList.toggle('err', !!m); let x = f.querySelector('.hint'); if (m) { if (!x) { x = h('div', 'hint'); f.appendChild(x); } x.textContent = m; } else if (x) x.remove(); };
      return f;
    };
    A.belgi = (matn, qiymat) => { const l = h('label', 'chk', `<input type="checkbox"${qiymat ? ' checked' : ''}><span>${esc(matn)}</span>`); l.inp = l.querySelector('input'); return l; };

    // --- yo'naltirish
    A.och = (nom, param, oTarix) => {
      let [asos, p2] = String(nom).split(':');
      // «Управления» — sahifa emas: faqat ichki menyu ochiladi, joriy sahifa o'zgarmaydi (asl «19-20» 00:10, «5-6» 21:11)
      if (asos === 'uprav' && A.joriy) { A.menyuOch = 'uprav'; menyuChiz(); mnu.scrollTop = mnu.scrollHeight; return; }
      if (asos === 'uprav') asos = 'glavnaya';
      A.menyuOch = null;
      if (p2 && param == null) param = p2;
      if (!oTarix && A.joriy) A.tarix.push([A.joriy, A.param]);
      A.joriy = asos; A.param = param == null ? null : param; app.dataset.oyna = asos;
      bd.innerHTML = ''; A.toliq(false); app.querySelectorAll('.ov').forEach(o => o.remove());
      const fn = SAHIFALAR[asos];
      if (fn) fn(A, bd, A.param);
      else {
        const m = MENYU.find(x => x[0] === asos) || (SUBMENYU.postavshik.find(x => x[0] === asos)) || [asos, asos];
        A.sarlavha(m[1]);
        bd.appendChild(h('div', 'nd', `<div style="text-align:center;line-height:1.7"><b style="color:#4B5563">${esc(m[1])}</b><br>Bu oyna simulyatsiyada hali yo'q — keyingi modullarda qo'shiladi.</div>`));
      }
      menyuChiz();
    };
    A.sahifaBor = nom => !!SAHIFALAR[nom];
    A.orqaga = () => { const t = A.tarix.pop(); if (t) A.och(t[0], t[1], true); };
    A.yangila = () => { const t = A.tarix.length; A.och(A.joriy, A.param, true); A.tarix.length = t; };

    A.och(opt.boshi || 'glavnaya', null, true);
    return A;
  }

  // ======================= ГЛАВНАЯ (A.md, 08) =======================
  sahifa('glavnaya', (A, bd) => {
    const { D, h, fmt } = A;
    const S = A.glFiltr || (A.glFiltr = { fil: null, xodim: '', tur: 'Месяц', sana: D.bugun, topN: 10, korin: 'Проценты' });
    A.sarlavha('Главная', { qm: true, tugmalar: [A.filtrTugma(filtrOyna)] });
    const OY = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    const OYR = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const dt = s => new Date(s + 'T00:00:00');
    const is = d => AdminData.iso(d);
    // davr: [bosh, oxir] (oxir — bugundan oshmaydi)
    function davr(tur, s, siljish = 0) {
      const d = dt(s); let b, e;
      if (tur === 'День') { d.setDate(d.getDate() + siljish); b = new Date(d); e = new Date(d); }
      else if (tur === 'Неделя') { d.setDate(d.getDate() + siljish * 7); const wd = (d.getDay() + 6) % 7; b = new Date(d); b.setDate(d.getDate() - wd); e = new Date(b); e.setDate(b.getDate() + 6); }
      else if (tur === 'Месяц') { b = new Date(d.getFullYear(), d.getMonth() + siljish, 1); e = new Date(b.getFullYear(), b.getMonth() + 1, 0); }
      else { const q = Math.floor(d.getMonth() / 3) + siljish; b = new Date(d.getFullYear(), q * 3, 1); e = new Date(b.getFullYear(), b.getMonth() + 3, 0); }
      return [is(b), is(e)];
    }
    const otganYil = ([b, e]) => [String(+b.slice(0, 4) - 1) + b.slice(4), String(+e.slice(0, 4) - 1) + e.slice(4)];
    const filtr = (b, e) => D.cheklar.filter(c => c.sana >= b && c.sana <= e && (!S.fil || S.fil.includes(c.filial)) && (!S.xodim || c.kassir === S.xodim));
    const chekSum = c => c.qatorlar.reduce((s, q) => s + q.summa, 0);
    const kesim = ([b, e]) => { const ch = filtr(b, e); const sum = ch.reduce((s, c) => s + chekSum(c), 0); const yd = ch.reduce((s, c) => s + c.qatorlar.reduce((x, q) => x + q.summa - q.xarid, 0), 0);
      const ot = D.otkazlar.filter(o => o.sana >= b && o.sana <= e && (!S.fil || S.fil.includes(o.filial)) && (!S.xodim || o.kassir === S.xodim)).length; return { ch, sum, yd, n: ch.length, ort: ch.length ? sum / ch.length : 0, ot }; };
    const [b0, e0] = davr(S.tur, S.sana); const e0c = e0 > D.bugun ? D.bugun : e0;
    const joriy = kesim([b0, e0c]), oldin = kesim(davr(S.tur, S.sana, -1));
    const qoldiqSum = D.partiyalar.filter(p => !S.fil || S.fil.includes(p.filial)).reduce((s, p) => s + p.dona / p.qadoqdagi * p.chakana, 0);
    // oldingi davrda qiymat bo'lmasa foiz ko'rsatilmaydi (asl «8. Главная» 05:24 — «0 сум», «0 шт», foizsiz)
    const foiz = (a, b) => b ? (a - b) / b * 100 : null;
    const pf = n => fmt(Math.abs(n), 2).replace(/,00$/, '').replace(/(,\d)0$/, '$1');
    const sm = (n, ed) => (Math.round(n * 100) ? fmt(n) : '0') + ' ' + ed;

    const gl = h('div', 'gl'); bd.appendChild(gl);
    // yuqori qator
    const tp = h('div', 'tp');
    const xs = h('select'); xs.innerHTML = '<option value="">Все</option>' + D.xodimlar.map(x => `<option>${x}</option>`).join(''); xs.value = S.xodim; xs.onchange = () => { S.xodim = xs.value; A.yangila(); };
    const davrNom = S.tur === 'Месяц' ? `${OY[+b0.slice(5, 7) - 1]} ${b0.slice(0, 4)}` : S.tur === 'Квартал' ? `${Math.floor((+b0.slice(5, 7) - 1) / 3) + 1} квартал ${b0.slice(0, 4)}` : S.tur === 'День' ? A.sana(b0) : `${A.sana(b0).slice(0, 5)} - ${A.sana(e0)}`;
    const per = h('div', 'per', `<b>‹</b><span>${davrNom}</span><b>›</b>`);
    const sur = k => { S.sana = davr(S.tur, S.sana, k)[0]; if (S.sana > D.bugun) S.sana = D.bugun; A.yangila(); };
    per.children[0].onclick = () => sur(-1); per.children[2].onclick = () => { if (e0 < D.bugun) sur(1); };
    const seg = h('div', 'seg'); ['День', 'Неделя', 'Месяц', 'Квартал'].forEach(t => { const d = h('div', t === S.tur ? 'on' : '', t); d.onclick = () => { S.tur = t; A.yangila(); }; seg.appendChild(d); });
    // ochiluvchi ro'yxat (MUI) — video uchun: A.glX.och(true|false), A.glX.qator('farm1') (asl «8. Главная» 05:18)
    const xw = h('div', 'gl-xw'); const xl = h('div', 'gl-xl');
    [['', 'Все']].concat(D.xodimlar.map(x => [x, x])).forEach(([v, n]) => { const r = h('div', v === S.xodim ? 'on' : '', A.esc(n)); r.dataset.v = v; r.onclick = () => { S.xodim = v; A.yangila(); }; xl.appendChild(r); });
    xw.append(xs, xl);
    A.glX = { sel: xs, och: v => { xw.classList.toggle('op', v !== false); }, qator: v => xl.querySelector(`[data-v="${v}"]`) };
    tp.append(h('span', null, 'Пользователь'), xw, per, seg); gl.appendChild(tp);
    // kartalar
    const kp = (qiy, nom, f) => { const k = h('div', 'kp', `<b>${qiy}</b><small>${nom}</small>`); if (f != null && isFinite(f)) k.appendChild(h('em', f < 0 ? 'dn' : 'up', pf(f) + '%')); return k; };
    // «Валовая доход» — asl yozuvi aynan shunday («8. Главная» 00:00)
    gl.append(kp(sm(qoldiqSum, 'сум'), 'В аптеке'), kp(sm(joriy.yd, 'сум'), 'Валовая доход', joriy.n ? foiz(joriy.yd, oldin.yd) : null), kp(fmt(joriy.n, 0) + ' шт', 'Кол-во чеков', joriy.n ? foiz(joriy.n, oldin.n) : null));
    const rt = h('div', 'rt'); rt.append(kp(sm(joriy.ort, 'сум'), 'Средний чек', joriy.n ? foiz(joriy.ort, oldin.ort) : null), kp(fmt(joriy.ot, 0) + ' шт', 'Количество отказов', joriy.ot ? foiz(joriy.ot, oldin.ot) : null));
    // top
    const top = h('div', 'top');
    const agg = {}; joriy.ch.forEach(c => c.qatorlar.forEach(q => { agg[q.tovar] = (agg[q.tovar] || 0) + q.summa; }));
    const tl = Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, S.topN);
    top.innerHTML = `<div class="th"><select class="tn">${[10, 25, 50, 100].map(n => `<option value="${n}"${n === S.topN ? ' selected' : ''}>Топ ${n}</option>`).join('')}</select>
      <select class="kr"><option${S.korin === 'Проценты' ? ' selected' : ''}>Проценты</option><option${S.korin === 'Сумма' ? ' selected' : ''}>Сумма</option></select></div>`;
    const lst = h('div', null, null, 'overflow:auto;flex:1');
    let ulush = 0;
    tl.forEach(([id, s], i) => { const p = joriy.sum ? s / joriy.sum * 100 : 0; ulush += p; lst.appendChild(h('div', 'ti', `<span>${i + 1}</span><span>${A.esc(A.tovar(id).nom)}</span><span>${S.korin === 'Проценты' ? pf(p) + '%' : fmt(s)}</span>`)); });
    // ma'lumot bo'lmasa — o'rtada kulrang «!» doira va qalin «Нет данных» (asl «8. Главная» 05:24)
    if (!tl.length) { lst.style.cssText += ';display:grid;place-items:center'; lst.appendChild(h('div', 'gl-nd', '<i>!</i><b>Нет данных</b>')); }
    top.appendChild(lst);
    top.appendChild(h('div', 'tf', `<span>Общая</span><span>${!tl.length ? '0' : S.korin === 'Проценты' ? pf(ulush) + '%' : fmt(tl.reduce((s, x) => s + x[1], 0))}</span>`));
    top.querySelector('.tn').onchange = e => { S.topN = +e.target.value; A.yangila(); };
    top.querySelector('.kr').onchange = e => { S.korin = e.target.value; A.yangila(); };
    rt.appendChild(top); gl.appendChild(rt);
    // grafik
    const ch = h('div', 'ch'); gl.insertBefore(ch, rt);
    const oldinD = davr(S.tur, S.sana, -1), yilD = otganYil([b0, e0]);
    const nuqtalar = ([b, e], kesish) => {
      const ch2 = filtr(b, kesish && e > D.bugun ? D.bugun : e);
      if (S.tur === 'День') { const a = Array(24).fill(0); ch2.forEach(c => { a[c.soat] += chekSum(c); }); return a; }
      const n = Math.round((dt(e) - dt(b)) / 864e5) + 1; const a = Array(n).fill(0);
      ch2.forEach(c => { const i = Math.round((dt(c.sana) - dt(b)) / 864e5); if (i >= 0 && i < n) a[i] += chekSum(c); });
      if (S.tur === 'Квартал') { const z = []; for (let i = 0; i < a.length; i += 2) z.push(a[i] + (a[i + 1] || 0)); return z; }
      return a;
    };
    const sJ = nuqtalar([b0, e0], true), sO = nuqtalar(oldinD), sY = nuqtalar(yilD);
    const kesN = S.tur === 'День' ? 24 : S.tur === 'Квартал' ? Math.ceil(((dt(e0c) - dt(b0)) / 864e5 + 1) / 2) : Math.round((dt(e0c) - dt(b0)) / 864e5) + 1;
    const len = S.tur === 'День' ? 24 : kesN;
    const ser = [[sY.slice(0, len), '#E8B931'], [sO.slice(0, len), '#A6ADB8'], [sJ.slice(0, len), '#3567C6']];
    const fmtD = s => `${s.slice(8, 10)} ${OYR[+s.slice(5, 7) - 1]}`;
    const yorliq = ([b, e]) => S.tur === 'День' ? `${fmtD(b)} ${b.slice(0, 4)}` : `${fmtD(b)} - ${fmtD(e > D.bugun && b <= D.bugun ? (S.tur === 'Месяц' ? b.slice(0, 8) + D.bugun.slice(8) : e) : e)} ${e.slice(0, 4)}`;
    const jamiJ = sJ.reduce((a, b) => a + b, 0), jamiO = sO.slice(0, len).reduce((a, b) => a + b, 0);
    const fz = foiz(jamiJ, jamiO);
    ch.innerHTML = `<div style="display:flex;font-size:12px"><b style="font-weight:600">Продажа за ${S.tur === 'День' ? fmtD(b0) + ' ' + b0.slice(0, 4) : fmtD(b0) + ' - ' + fmtD(e0c) + ' ' + e0c.slice(0, 4)}</b>
      ${fz == null || !jamiJ ? '' : `<span style="margin-left:8px">${fz < 0 ? '<span style="color:#E31B23">↘</span>' : '<span style="color:#22A45D">↗</span>'} ${pf(fz)}%</span>`}<span style="margin-left:auto">${sm(jamiJ, 'сум')}</span></div>`;
    const W = Math.max(600, ch.clientWidth - 24), H = Math.max(400, ch.clientHeight - 60), L = 70, T = 20, Rr = 10, B = 50;
    const mx = Math.max(0, ...ser.flatMap(s => s[0])); const qadam = mx ? Math.pow(10, Math.floor(Math.log10(mx))) : 1; const top5 = mx ? Math.ceil(mx / qadam) * qadam : 1;
    const bosh = !mx; // ma'lumotsiz: o'q 0 … 1,0 (0,1 qadam), chiziq nolda (asl 05:24)
    const x = i => L + (len <= 1 ? 0 : i * (W - L - Rr) / (len - 1)), y = v => T + (H - T - B) * (1 - v / top5);
    const egri = a => { if (!a.length) return ''; let d = `M${x(0)},${y(a[0])}`; for (let i = 0; i < a.length - 1; i++) { const p0 = a[i - 1] ?? a[i], p1 = a[i], p2 = a[i + 1], p3 = a[i + 2] ?? p2; const c1x = x(i) + (x(i + 1) - x(i - 1 < 0 ? 0 : i - 1)) / 6, c1y = y(p1) + (y(p2) - y(p0)) / 6 * (i ? 1 : 0); const c2x = x(i + 1) - (x(Math.min(i + 2, a.length - 1)) - x(i)) / 6, c2y = y(p2) - (y(p3) - y(p1)) / 6; d += ` C${c1x},${c1y} ${c2x},${c2y} ${x(i + 1)},${y(p2)}`; } return d; };
    let g = '';
    const NK = bosh ? 10 : 5;
    for (let k = 0; k <= NK; k++) { const v = top5 * k / NK; g += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="#ECEEF1"/><text x="${L - 8}" y="${y(v) + 3}" text-anchor="end" font-size="9" fill="#4B5563">${bosh ? (k ? fmt(v, 1) : '0') : fmt(v, 0)}</text>`; }
    for (let i = 0; i < len; i++) { g += `<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}" stroke="#F2F3F5"/>`; const lb = S.tur === 'День' ? String(i).padStart(2, '0') + ':00' : S.tur === 'Квартал' ? A.sana(AdminData.kunQosh(b0, i * 2)).slice(0, 5) : S.tur === 'Неделя' ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i] : String(i + 1).padStart(2, '0'); if (len < 40 || i % 2 === 0) g += `<text x="${x(i)}" y="${H - B + 16}" text-anchor="middle" font-size="9" fill="#4B5563">${lb}</text>`; }
    ser.forEach(([a, c]) => { g += `<path d="${egri(a)}" fill="none" stroke="${c}" stroke-width="2.2"/>`; });
    const lg = [[yorliq(yilD), '#E8B931'], [yorliq(oldinD), '#A6ADB8'], [yorliq([b0, e0]), '#3567C6']];
    let lx = W / 2 - 260; lg.forEach(([t, c]) => { g += `<rect x="${lx}" y="${H - 18}" width="9" height="9" fill="${c}"/><text x="${lx + 13}" y="${H - 10}" font-size="9" fill="#4B5563">${t}</text>`; lx += t.length * 5.2 + 34; });
    const sv = h('div', null, `<svg width="${W}" height="${H}" style="margin-top:6px">${g}</svg>`);
    ch.appendChild(sv);

    // «Фильтр» — asl «8. Главная» 04:59–05:06 kadrlaridagidek (fidbek 26.11): «Филиал(ы)», «Выбрать все филиалы», ostida ko'p tanlovli maydon
    // (tanlanganlar vergul bilan; bo'sh va faol — qizil ramka; to'la va faol — ⊗ tozalash), bosilsa belgili ro'yxat (tanlangan qator ko'k), «Сбросить» | «Применить».
    // Video uchun: A.glF = { m, hammasi, fl, ls, och(bool), qator(id), tanla(ids), yop }
    function filtrOyna() {
      const tana = h('div', 'gf');
      const tanl = new Set(S.fil || D.filiallar.map(f => f.id));
      tana.appendChild(h('div', 'gf-l', 'Филиал(ы)'));
      const hammasi = A.belgi('Выбрать все филиалы', !S.fil); hammasi.classList.add('gf-all');
      const wrap = h('div', 'gf-w'), fl = h('div', 'gf-f'), tx = h('div', 'gf-t');
      const cl = h('span', 'gf-c', '<svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4B6A9B"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>');
      const ar = h('span', 'gf-a', '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#4B5563"/></svg>');
      fl.append(tx, cl, ar);
      const ls = h('div', 'gf-ls');
      const rows = D.filiallar.map(f => { const r = h('label', 'gf-r', `<input type="checkbox"><span>${A.filNom(f.id)}</span>`); r.dataset.id = f.id; r.inp = r.querySelector('input');
        r.inp.onchange = () => { if (r.inp.checked) tanl.add(f.id); else tanl.delete(f.id); yangi(); }; ls.appendChild(r); return r; });
      wrap.append(fl, ls); tana.append(hammasi, wrap);
      function yangi() {
        tx.textContent = D.filiallar.filter(f => tanl.has(f.id)).map(f => A.filNom(f.id)).join(', ');
        hammasi.inp.checked = tanl.size === D.filiallar.length;
        rows.forEach(r => { const on = tanl.has(r.dataset.id); r.inp.checked = on; r.classList.toggle('on', on); });
        fl.classList.toggle('bosh', !tanl.size);
      }
      hammasi.inp.onchange = () => { if (hammasi.inp.checked) D.filiallar.forEach(f => tanl.add(f.id)); else tanl.clear(); yangi(); };
      const och = v => { const o = v ?? !wrap.classList.contains('op'); wrap.classList.toggle('op', o); fl.classList.toggle('fk', o); };
      fl.onclick = e => { if (e.target.closest('.gf-c')) { tanl.clear(); yangi(); return; } och(); };
      yangi();
      const m = A.modal('Фильтр', tana, { w: 480, keng: true, tugmalar: [['Сбросить', 'rd', () => { S.fil = null; A.yangila(); }], ['Применить', '', () => { const t = [...tanl]; S.fil = !t.length || t.length === D.filiallar.length ? null : t; A.yangila(); }]] });
      m.el.classList.add('gf-md');
      m.el.addEventListener('click', e => { if (!e.target.closest('.gf-w')) och(false); });
      A.glF = { m, hammasi, fl, ls, och, qator: id => rows.find(r => r.dataset.id === id), tanla: ids => { tanl.clear(); ids.forEach(i => tanl.add(i)); yangi(); }, yop: m.yop };
    }
  });

  // ======================= УВЕДОМЛЕНИЯ (A.md, 02) =======================
  sahifa('uved', (A, bd) => {
    // Haqiqiy dasturdagidek (Otajon aka «2. Уведомления» kadrlari, 00:03–05:00, Humoyun fidbeki 24.11): sarlavha tugmasiz; ro'yxat — kartochkalar
    // (yuqorida sana, ostida qalin sarlavha, o'ngda «ochish» belgisi); bosilsa oyna: «Информация о подписке» (Филиал(ы) | Как оплатить?) yoki GPP.
    // Video uchun: A.uv.qator(i), A.uv.ochish(i), A.uv.modal, A.uv.tab(i), A.uv.filQator(i), A.uv.filTanla(['f2','f3']), A.uv.maqsad(), A.uv.rekv(), A.uv.yop()
    const { D, h } = A;
    A.sarlavha('Уведомления');
    const gppYaqin = () => (D.foydalanuvchilar || []).some(u => u.gpp && (new Date(u.gpp) - new Date(D.bugun)) / 864e5 <= 30 && u.gpp >= D.bugun);
    const sana = s => A.sana(String(s).slice(0, 10)) + ' ' + (String(s).slice(11, 16) || '11:25');
    const XAT = [
      { tur: 'pod', sarlavha: 'Ваша подписка истекает', sana: D.bugun + ' 11:25' },
      // oddiy holatda «Информация о сертификата GPP»; biror xodimning muddati 30 kundan kam qolsa — «…истекает» (asl 00:20 / 04:40)
      { tur: 'gpp', sarlavha: gppYaqin() ? 'Срок действия сертификата GPP истекает' : 'Информация о сертификата GPP', sana: D.bugun + ' 11:25' },
      { tur: 'doc', sarlavha: 'У Вас существуют НЕ активированные документы. Пожалуйста, активируйте все документы - для изменения ставки НДС текущего остатка.', sana: D.bugun + ' 11:31' },
    ];
    const OCH = '<svg viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
    const lst = h('div', 'uv-l');
    XAT.forEach((x, i) => { const r = h('div', 'uv-r', `<div><small>${sana(x.sana)}</small><b>${A.esc(x.sarlavha)}</b></div><span class="uv-o">${OCH}</span>`); r.dataset.i = i; r.onclick = () => ochish(i); lst.appendChild(r); });
    bd.appendChild(lst);
    const KOP = '<span class="rm-cp"><svg viewBox="0 0 24 24" fill="none" stroke="#5F6B7A" stroke-width="1.7"><rect x="8" y="8" width="12" height="13" rx="1.5"/><path d="M5 16V4.5A1.5 1.5 0 0 1 6.5 3H15"/></svg></span>';
    const kod = f => 'apteka#AP' + String(f.kod || '').slice(-4);
    const qolgan = (tugash, kunMatn) => { const ms = new Date(String(tugash).replace(' ', 'T')) - new Date(D.bugun + 'T11:40:56'); const k = Math.floor(ms / 864e5), q = ms - k * 864e5;
      const p = n => String(n).padStart(2, '0'); return `${kunMatn(k)} ${p(Math.floor(q / 36e5))}:${p(Math.floor(q % 36e5 / 6e4))}:${p(Math.floor(q % 6e4 / 1e3))}`; };
    const kunRu = k => { const a = k % 10, b = k % 100; return k + ' ' + (a === 1 && b !== 11 ? 'день' : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? 'дня' : 'дней'); };
    const modalOch = (tt, tana, w) => {
      const ov = h('div', 'ov'), md = h('div', 'md rm'); md.style.width = (w || 740) + 'px';
      md.appendChild(h('div', 'rm-h', `<span>${A.esc(tt)}</span><span class="rm-x">${'<svg viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</span>`));
      const mb = h('div', 'rm-b'); mb.appendChild(tana); md.appendChild(mb);
      const yb = h('button', 'btn rm-yop', 'Закрыть'); const ft = h('div', 'rm-f'); ft.appendChild(yb); md.appendChild(ft);
      const yop = () => ov.remove(); yb.onclick = yop; md.querySelector('.rm-x').onclick = yop;
      ov.appendChild(md); A.app.appendChild(ov); return { el: md, mb, yop };
    };
    function podpiska() {
      const tana = h('div');
      const tabs = h('div', 'rm-t', '<span class="on">Филиал(ы)</span><span>Как оплатить?</span>'); tana.appendChild(tabs);
      const ic = h('div'); tana.appendChild(ic);
      let tanl = [];
      const tt = D.obuna.map(o => ({ f: A.filial(o.filial), tugash: o.tugash }));
      const ich = i => {
        [...tabs.children].forEach((s, k) => s.classList.toggle('on', k === i));
        if (!i) {
          ic.innerHTML = `<div class="rm-q"><span>Поиск</span><i>⌕</i></div>` + tt.map(x => `<div class="rm-fq">Код филиала: <b class="kd">${kod(x.f)}</b>${KOP} <span class="nm">${A.esc(x.f.nom)}</span> -&nbsp; <span class="ql">${qolgan(x.tugash, kunRu)}</span>&nbsp; (${A.sanaVaqt(x.tugash.slice(0, 10) + ' 06:00')})</div>`).join('')
            + '<div class="rm-cc">Колл-центр: <a>+99871 203 67 66</a></div>';
        } else {
          const R = D.rekvizit, sel = tt.filter(x => tanl.includes(x.f.id));
          // «Филиал(ы)» — ko'p tanlovli ro'yxat (belgilash katakchalari; tanlangan qator ko'k), asl «2. Уведомления» 02:02
          ic.innerHTML = `<div class="rm-lb">Филиал(ы)</div><div class="gf-w rm-w"><div class="gf-f rm-sel"><div class="gf-t">${sel.map(x => A.esc(x.f.nom)).join(', ')}</div>
            <span class="gf-c"><svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4B6A9B"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg></span>
            <span class="gf-a"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#4B5563"/></svg></span></div>
            <div class="gf-ls">${tt.map(x => `<label class="gf-r${tanl.includes(x.f.id) ? ' on' : ''}" data-id="${x.f.id}"><input type="checkbox"${tanl.includes(x.f.id) ? ' checked' : ''}><span>${A.esc(x.f.nom)}</span></label>`).join('')}</div></div>
            <div class="rm-io">Информация об оплате</div><div class="rm-c">Пополнение баланса услуги осуществляется через расчётный счёт согласно Публичной оферте. При необходимости продления подписки Вы можете произвести оплату заранее.</div>
            <div class="rm-c">Инструкция по проведению оплаты</div><div class="rm-c rm-rq">РЕКВИЗИТЫ:</div>
            <div class="rm-rk"><div class="rm-org">${A.esc(R.nom)}${KOP}</div><div>ИНН: <b>${R.inn}</b>${KOP}</div><div>Расчётный счёт: <b>${R.rs}</b>${KOP}</div><div>МФО: <b>${R.mfo}</b>${KOP}</div></div>
            <div class="rm-vj">⚠ ВАЖНО:</div><div class="rm-c">Обязательно указывайте номер оферты и код филиала в назначении платежа при оплате!!!</div>
            <div class="rm-mq">ИНН плательщика: __________ (ИНН нужно писать без пробелов) за услугу согласно Публичной оферте № ${R.oferta} за код филиала: <b>${sel.length ? sel.map(x => kod(x.f)).join(', ') : '<span style="font-weight:400">__________</span>'}</b>${KOP}</div>
            <div class="rm-cc">Колл-центр: <a>+99871 203 67 66</a></div>`;
          const w = ic.querySelector('.rm-w'), f = w.querySelector('.rm-sel');
          if (ochiqRoy) { w.classList.add('op'); f.classList.add('fk'); }
          f.onclick = e => { if (e.target.closest('.gf-c')) { tanl = []; ich(1); return; } ochiqRoy = !ochiqRoy; ich(1); };
          w.querySelectorAll('.gf-r').forEach(r => { r.onclick = e => { e.preventDefault(); const id = r.dataset.id; tanl = tanl.includes(id) ? tanl.filter(x => x !== id) : tanl.concat(id); ich(1); }; });
        }
      };
      let ochiqRoy = false;
      [...tabs.children].forEach((s, i) => { s.onclick = () => ich(i); });
      ich(0);
      const m = modalOch('Информация о подписке', tana, 740);
      m.tab = i => tabs.children[i]; m.ich = ich; m.tanla = ids => { tanl = ids.slice(); ich(1); };
      m.royOch = v => { ochiqRoy = v !== false; ich(1); }; m.filQator = id => tana.querySelector(`.gf-r[data-id="${id}"]`);
      return m;
    }
    function gpp() {
      const L = (D.foydalanuvchilar || []).filter(u => u.gpp);
      const tana = h('div', null, `<div class="rm-q"><span>Поиск</span><i>⌕</i></div>` + (L.length ? L : [{ login: 'farm2', tel: '+998 90 000 00 00', gpp: AdminData.kunQosh(D.bugun, 4) }])
        .filter(u => (new Date(u.gpp) - new Date(D.bugun)) / 864e5 <= 30)
        .map(u => `<div class="rm-fq">У сотрудника: <span class="lg">${A.esc(u.login)}</span> <span class="tl">${A.esc(u.tel || '')}</span> -&nbsp; <span class="rd">${qolgan(u.gpp + ' 00:00', k => String(k).padStart(2, '0') + ' ' + (kunRu(k).split(' ')[1]))}</span>&nbsp; (${A.sana(u.gpp)} 00:00)</div>`).join(''));
      const m = modalOch(gppYaqin() ? 'Срок действия сертификата GPP истекает' : 'Информация о сертификата GPP', tana, 740); m.el.classList.add('rm-bo'); return m;
    }
    function ochish(i) {
      const x = XAT[i];
      const m = x.tur === 'pod' ? podpiska() : x.tur === 'gpp' ? gpp() : modalOch('Неактивированные документы', h('div', 'rm-c', A.esc(x.sarlavha)), 600);
      A.uv.modal = m; return m;
    }
    A.uv = { modal: null, qator: i => lst.children[i], ochishBelgi: i => lst.children[i] && lst.children[i].querySelector('.uv-o'), ochish,
      tab: i => A.uv.modal && A.uv.modal.tab && A.uv.modal.tab(i), filQator: i => A.app.querySelectorAll('.ov .rm-fq')[i], filTanla: ids => A.uv.modal && A.uv.modal.tanla(ids),
      royOch: v => A.uv.modal && A.uv.modal.royOch && A.uv.modal.royOch(v), royQator: id => A.uv.modal && A.uv.modal.filQator && A.uv.modal.filQator(id),
      maqsad: () => A.app.querySelector('.ov .rm-mq'), rekv: () => A.app.querySelector('.ov .rm-rk'), sel: () => A.app.querySelector('.ov .rm-sel'), yop: () => A.uv.modal && A.uv.modal.yop() };
  });

  // ======================= ПОСТАВЩИК (A.md, 03) =======================
  sahifa('postavshik', (A, bd, param) => {
    const { D, h } = A;
    if (param) return postKarta(A, bd, param);
    let q = '';
    const ust = [
      { n: 'Наименование', k: p => A.esc(p.nom), w: 200 }, { n: 'Номер телефона', k: p => A.esc(p.tel), w: 140 }, { n: 'Инн', k: p => A.esc(p.inn), w: 90 },
      { n: 'Ответственное лицо', k: p => A.esc(p.masul), w: 160 }, { n: 'Телефон ответственного лица', k: p => A.esc(p.masulTel), w: 190 }, { n: 'Примечания', k: p => A.esc(p.izoh) },
      { n: 'Дата создания', k: p => A.sanaVaqt(p.yaratildi), w: 120 }, { n: 'Кем создан', k: p => p.kimYaratdi, w: 80 }, { n: 'Дата изменения', k: p => A.sanaVaqt(p.ozgartirildi), w: 120 },
      // qator oxiri: och kulrang hujjat belgisi, MUI tumbler, qalamcha (asl «3. Поставщик» 03:10)
      { n: 'Кем изменен', k: p => p.kimOzgartirdi, w: 80 }, { n: '', k: p => `<span class="pdoc"><svg viewBox="0 0 24 24" width="15" height="15"><path d="M6 2h8l5 5v15H6z" fill="#D5D9DF"/></svg></span><span class="tg${p.faol ? '' : ' off'}"></span>${A.PEN}`, w: 96 },
    ];
    const royxat = () => D.postavshiklar.filter(p => !q || p.nom.toLowerCase().includes(q) || (p.inn || '').includes(q));
    const tb = A.jadval({ ustunlar: ust, qatorlar: royxat(), onRow: p => A.och('postavshik', p.id),
      ichki: (tr, p) => { tr.querySelector('.tg').onclick = () => { p.faol = !p.faol; A.saqla(); tb.qayta(royxat()); }; tr.querySelector('.pen').onclick = () => postForma(A, p, () => tb.qayta(royxat())); } });
    A.sarlavha('Поставщики', { tugmalar: [A.tugma('Создать', '', () => postForma(A, null, () => tb.qayta(royxat())), true), A.yangilaTugma(),
      A.filtrTugma(() => { const b = A.belgi('Только активные', true); A.modal('Фильтр', b, { w: 260, keng: true, tugmalar: [['Сбросить', 'rd'], ['Применить', '']] }); }), A.qidiruv(v => { q = v; tb.qayta(royxat()); })] });
    bd.appendChild(tb);
  });

  function postForma(A, p, keyin) {
    const { D, h } = A; const yangi = !p;
    const tana = h('div');
    const F = {};
    const m = (k, l, o) => { F[k] = A.maydon(l, 'text', p ? p[k] : '', o); return F[k]; };
    // asl oyna («3. Поставщик» 01:15): ikki ustun — Наименование|Бренд, Юр. адрес|Р/С, Банк|МФО, ИНН|Номер телефона, Отв. лицо|Тел. отв. лица; Примечание — bitta qator; tugma o'rtada
    tana.classList.add('pf');
    const qator = (...a) => { const r = h('div', 'row'); r.append(...a); tana.appendChild(r); };
    qator(m('nom', 'Наименование'), m('brend', 'Бренд')); qator(m('yurManzil', 'Юридический адрес'), m('rs', 'Р/С'));
    qator(m('bank', 'Банк'), m('mfo', 'МФО')); qator(m('inn', 'ИНН'), m('tel', 'Номер телефона'));
    qator(m('masul', 'Ответственное лицо'), m('masulTel', 'Телефон ответственного лица'));
    F.izoh = A.maydon('Примечание', 'text', p ? p.izoh : ''); tana.appendChild(F.izoh);
    const mj = A.belgi('Обязательный', p && p.majburiy); mj.title = 'Если включено — при поступлении от этого поставщика выбор договора обязателен';
    mj.appendChild(h('span', null, 'i', 'color:#2C5BB8;font-style:italic;font-family:Georgia,serif;font-size:14px;margin-left:4px')); tana.appendChild(mj);
    const md = A.modal(yangi ? 'Поставщик | Новый' : 'Поставщик | Редактировать', tana, { w: 480, tugmalar: [['Сохранить', '', () => {
      const nom = F.nom.inp.value.trim();
      if (!nom) { F.nom.xato('Обязательное поле'); return false; }
      const hozir = D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
      const ob = p || { id: 'p' + (D.postavshiklar.length + 1) + Date.now() % 1000, shartnomalar: [], faol: true, kimYaratdi: D.foydalanuvchi, yaratildi: hozir };
      Object.keys(F).forEach(k => { ob[k] = F[k].inp.value.trim(); });
      ob.majburiy = mj.inp.checked; ob.kimOzgartirdi = D.foydalanuvchi; ob.ozgartirildi = hozir;
      if (yangi) D.postavshiklar.push(ob);
      A.saqla(); A.xabar('Успешно'); keyin && keyin();
    }]] });
    md.el.classList.add('pf-md'); const sp = md.el.querySelector('.mh span'); sp.innerHTML = 'Поставщик <small>| ' + (yangi ? 'Новый' : 'Редактировать') + '</small>';
    A.post.forma = { el: md.el, F, mj };
  }

  function postKarta(A, bd, id) {
    const { D, h } = A; const p = A.post(id);
    A.toliq(true); // menyusiz, butun kenglikda (asl «3. Поставщик» 03:30, URL supplier-view)
    A.sarlavha('Поставщик | Договор(а)', { orqaga: () => A.och('postavshik'), tugmalar: [A.tugma('Создать', '', () => shartForma(), true), A.yangilaTugma(), A.filtrTugma()] });
    const dc = h('div', 'dc'), crd = h('div', 'crd'), dr = h('div', 'dr'); dc.append(crd, dr); bd.appendChild(dc);
    const f = (l, v, w) => `<div class="f${w ? ' w' : ''}"><div class="l">${l}</div><div class="v">${A.esc(v) || '&nbsp;'}</div></div>`;
    crd.innerHTML = `<div class="g2">${f('Наименование', p.nom)}${f('Бренд', p.brend)}${f('Р/С', p.rs)}${f('Банк', p.bank)}${f('МФО', p.mfo)}${f('ИНН', p.inn)}${f('Номер телефона', p.tel)}${f('Ответственное лицо', p.masul)}
      ${f('Номер ответственного', p.masulTel, 1)}${f('Юридический адрес', p.yurManzil, 1)}<div class="f w"><div class="l">Обязательный</div><span class="pill${p.majburiy ? ' on' : ''}"><b class="pi">${p.majburiy ? '✓' : '✕'}</b>${p.majburiy ? 'Да' : 'Нет'}</span> <i style="color:#2C5BB8;font-weight:700;font-family:Georgia,serif;margin-left:6px">i</i></div></div>
      <h4>История</h4><div class="g2">${f('Кем создан', p.kimYaratdi)}${f('Дата создания', A.sana(p.yaratildi.slice(0, 10)))}${f('Кем изменен', p.kimOzgartirdi)}${f('Дата изменения', A.sana(p.ozgartirildi.slice(0, 10)))}</div>
      <h4>Примечание</h4><div class="v">${A.esc(p.izoh)}</div>`;
    const tb = A.jadval({ ustunlar: [{ n: 'Наименование', k: s => A.esc(s.nom), w: 160 }, { n: 'Номер договора', k: s => A.esc(s.raqam), w: 130 }, { n: 'Рассрочка (день)', k: s => s.rassrochka || 0, o: 'n', w: 130 },
      { n: 'Дата договора', k: s => A.sana(s.sana), w: 110 }, { n: 'Срок действия', k: s => A.sana(s.tugash), w: 110 }, { n: 'Дата создания', k: s => A.sanaVaqt(s.yaratildi || p.yaratildi), w: 120 }, { n: 'Кем создан', k: () => p.kimYaratdi, w: 80 }, { n: 'Дата изменения', k: s => A.sanaVaqt(s.yaratildi || p.ozgartirildi), w: 120 }, { n: 'Кем изменен', k: () => p.kimOzgartirdi }, { n: '', k: () => `<span class="tg"></span>${A.PEN}`, w: 60 }],
      qatorlar: p.shartnomalar, inset: '6px' });
    dr.appendChild(tb);
    function shartForma() {
      const t = h('div'); const nm = A.maydon('Наименование', 'text', ''), rq = A.maydon('Номер договора', 'text', '');
      const r = h('div', 'row'); const sd = A.maydon('Дата', 'date', D.bugun), td = A.maydon('Дата истечения', 'date', AdminData.kunQosh(D.bugun, 1)); r.append(sd, td);   // Дата истечения — ertangi sana (etalon postavshik-dogovor-noviy-yaqin.jpg)
      const rs = A.maydon('Рассрочка (день)', 'number', '', { n: true }); const r2 = h('div', 'row'); r2.append(rs, h('div'));
      const r0 = h('div', 'row'); r0.append(nm, rq); t.classList.add('pf'); t.append(r0, r, r2);
      const dm = A.modal('Договор | Новый', t, { w: 480, tugmalar: [['Сохранить', '', () => {
        if (!nm.inp.value.trim()) { nm.xato('Обязательное поле'); return false; }
        p.shartnomalar.push({ id: 'd' + Date.now(), nom: nm.inp.value.trim(), raqam: rq.inp.value.trim(), sana: sd.inp.value, tugash: td.inp.value, rassrochka: +rs.inp.value || 0 });
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
      dm.el.classList.add('pf-md'); dm.el.querySelector('.mh span').innerHTML = 'Договор <small>| Новый</small>'; A.post.shForma = { el: dm.el, nm, rq, sd, td, rs };
    }
  }

  // boshqa modullar o'z bo'limi ostidagi ro'yxatlarni qo'shadi (masalan admin-m3.js)
  function submenyu(id, royxat) { SUBMENYU[id] = royxat; }
  window.AdminSim = { build, sahifa, submenyu, fmt, fmtq, sahifaOl: nom => SAHIFALAR[nom] };
})();
