// Admin simulyatsiyasi — kirimga import: Excel (fayl tanlash → «Определение Excel» → ogohlantirish → «Определение товаров» → «Выберите действие»),
// ЭДО/Didox (ERI kirish sahifasi → «Входящие» → «Параметры импорта» → «Определение товаров»), «Привязка», «Проверка маркировок» va faollashtirishdagi tekshiruvlar.
// Manba: qismlar/A.md → 04.1 (J), 04.2; kadrlar: «04.1» 30:10–38:42 (Excel), «04.2» 02:58–12:20 (ЭДО, markirovka), «04.1» 24:03–25:15 (Привязка, imzosiz faollashtirish).
// Faylni haqiqatan yuklash yo'q — namunaviy Excel fayllar data.js (D.excel) da.
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  // nomni solishtirish: kichik harf, belgilarsiz, so'zlar ulushi
  const soz = s => String(s).toLowerCase().replace(/ё/g, 'е').replace(/(\d)\s*(мг|мл|г|ед)\b/g, '$1$2').replace(/[^a-zа-я0-9№%,]+/g, ' ').replace(/№\s*/g, '№').trim().split(/\s+/).filter(Boolean);
  function moslik(excelNom, tovar) { const a = soz(excelNom), b = soz(tovar.nom); if (!b.length) return 0; const n = b.filter(w => a.some(x => x === w || (w.length > 3 && x.startsWith(w.slice(0, 4))))).length; return n / b.length; }
  function topish(D, nom) { let eng = null, s = 0; D.tovarlar.forEach(t => { const m = moslik(nom, t); if (m > s) { s = m; eng = t; } }); return s >= 0.6 ? eng : null; }

  // asl ro'yxat tartibi («04.1» 33:22 kadri: ochilgan ro'yxat)
  const USTUN_TURLARI = ['Наименование\\Производитель', 'Наименование', 'Производитель', 'Количество', 'Покупная цена с НДС (без скидки)', 'Покупная цена (с НДС)',
    'Покупная цена (без НДС)', 'Розничная цена', 'ставка НДС', 'Срок годности', 'Серия', 'Сумма поставки'];

  // ---- ikonkalar (asl kadrlardan) ----
  const IX = '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M6 6l12 12M18 6L6 18" stroke="#E31B23" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const IV = '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M4.5 12.5l4.8 4.8L19.5 7" stroke="#22A45D" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ISAV = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#E31B23"><path d="M9 2.5h6l1 2h4.5v2.5h-17V4.5H8z"/><path d="M5.5 8.5h13l-1 13h-11z"/></svg>';
  const IPL = '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 4v16M4 12h16" stroke="#374151" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const IGEAR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="#9AA3AF"><path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" transform="translate(-1 0)"/></svg>';
  const ILUP = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';
  const IYAN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>';
  const IXLS = '<svg viewBox="0 0 24 24" width="17" height="17"><rect x="2" y="2" width="20" height="20" rx="3" fill="#1E7145"/><path d="M8 7l8 10M16 7L8 17" stroke="#fff" stroke-width="2.4"/></svg>';
  const IDIDOX = '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="2" y="2" width="20" height="20" rx="5" fill="#3B2A63"/><path d="M8 6.5h5.5l3 3V17.5H8z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M10 12h4.5M10 14.5h4.5" stroke="#fff" stroke-width="1.4"/></svg>';
  const IINFO = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#4B5563" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5" stroke-linecap="round"/></svg>';
  const ISTRL = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#6B7280" stroke-width="2"><path d="M7 10l5 5 5-5"/></svg>';
  const IFILT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="#3D4652"><path d="M3 4h18l-7 8v6l-4 2v-8z"/></svg>';

  // ---- uslub (faqat shu modul, prefiks «ke-») ----
  const CSS = `
  .ad .ke-th { position:relative; padding:6px 4px !important; background:#fff !important; vertical-align:top !important; }
  .ad .ke-cb { height:32px; border:1px solid #CBD2DB; border-radius:3px; display:flex; align-items:center; gap:6px; padding:0 8px; font-weight:600; font-size:13px; color:#111827; background:#fff; cursor:pointer; }
  .ad .ke-cb.on { border-color:#2C5BB8; box-shadow:0 0 0 1px #2C5BB8; } .ad .ke-cb .v { flex:1; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .ad .ke-cb .c { width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:5px solid #4B5563; }
  .ad .ke-ls { position:absolute; left:4px; right:4px; top:40px; background:#fff; box-shadow:0 6px 22px rgba(0,0,0,.22); border-radius:3px; z-index:30; max-height:246px; overflow:hidden; display:none; font-weight:400; }
  .ad .ke-ls.och { display:block; } .ad .ke-ls div { height:30px; line-height:30px; padding:0 12px; font-size:12px; color:#1F2937; white-space:nowrap; }
  .ad .ke-ls div.dis { color:#B4BAC3; } .ad .ke-ls div.on { background:#EEF2F7; } .ad .ke-ls div.hv { background:#F1F3F6; }
  .ad table.ke-xt { table-layout:fixed; } .ad table.ke-xt td { white-space:normal; max-width:none; } .ad table.ke-xt tr.ke-h td { background:#F3F4F6; color:#374151; }
  .ad .ke-ot td { max-width:none !important; } .ad .ke-ot td.ke-ic { padding:0 4px; text-align:center; } .ad .ke-ot td.ke-ic svg, .ad .ke-ot td.ke-ac svg { vertical-align:middle; }
  .ad .ke-ot td.ke-ac { text-align:right; padding-right:8px; } .ad .ke-ot td.ke-ac span { cursor:pointer; margin-left:8px; } .ad .ke-ot td.ke-sv { text-align:right; padding:0 6px; }
  .ad .ke-ot tr.ke-ed td { background:#EEF4FD; } .ad .ke-ci { width:100%; height:22px; border:none; outline:none; background:transparent; font-size:12px; }
  .ad .ke-dd { position:absolute; background:#fff; box-shadow:0 6px 20px rgba(0,0,0,.2); z-index:25; font-size:11px; }
  .ad .ke-dd div { padding:7px 10px; border-bottom:1px solid #F0F1F3; cursor:pointer; white-space:nowrap; } .ad .ke-dd div:hover, .ad .ke-dd div.hv { background:#F3F5F8; }
  .ad .ke-dd mark { background:#FFF200; color:#111; padding:0 1px; }
  .ad .ke-fd { width:840px; border-radius:8px; overflow:hidden; background:#F3F3F3; box-shadow:0 18px 50px rgba(0,0,0,.35); font-family:'Segoe UI',Inter,sans-serif; font-size:12px; color:#1F2937; }
  .ad .ke-fd .t1 { height:34px; background:#E9E9E9; display:flex; align-items:center; padding:0 10px; gap:10px; }
  .ad .ke-fd .t1 .tab { background:#F7F7F7; height:28px; margin-top:6px; border-radius:6px 6px 0 0; display:flex; align-items:center; gap:8px; padding:0 12px; width:200px; }
  .ad .ke-fd .t1 .w { margin-left:auto; letter-spacing:24px; color:#444; }
  .ad .ke-fd .t2 { height:38px; display:flex; align-items:center; gap:14px; padding:0 12px; background:#F7F7F7; color:#555; }
  .ad .ke-fd .t2 .ad1 { flex:1; height:26px; border-radius:4px; background:#fff; border:1px solid #E1E1E1; display:flex; align-items:center; padding:0 10px; gap:8px; }
  .ad .ke-fd .t2 .ad2 { width:190px; height:26px; border-radius:4px; background:#fff; border:1px solid #E1E1E1; display:flex; align-items:center; padding:0 10px; color:#888; }
  .ad .ke-fd .t3 { height:34px; display:flex; align-items:center; gap:22px; padding:0 14px; background:#F7F7F7; border-bottom:1px solid #E5E5E5; color:#444; }
  .ad .ke-fd .bd { display:flex; height:300px; background:#fff; } .ad .ke-fd .nv { width:118px; border-right:1px solid #EEE; padding:8px 0; color:#333; }
  .ad .ke-fd .nv div { height:24px; display:flex; align-items:center; gap:6px; padding:0 12px; } .ad .ke-fd .nv div.on { background:#E5EEF8; }
  .ad .ke-fd .ls { flex:1; padding:4px 8px; } .ad .ke-fd .ls .hr, .ad .ke-fd .ls .r { display:grid; grid-template-columns:1fr 130px 120px 70px; height:22px; align-items:center; padding:0 6px; }
  .ad .ke-fd .ls .hr { color:#555; border-bottom:1px solid #EEE; } .ad .ke-fd .ls .g { color:#1A5FB4; height:24px; display:flex; align-items:center; gap:6px; }
  .ad .ke-fd .ls .r { cursor:pointer; } .ad .ke-fd .ls .r.on { background:#CCE4F7; outline:1px solid #99C9EF; } .ad .ke-fd .ls .r span:nth-child(n+2) { color:#666; } .ad .ke-fd .ls .r span:last-child { text-align:right; }
  .ad .ke-fd .t4 { height:24px; display:flex; align-items:center; gap:18px; padding:0 12px; color:#555; background:#F7F7F7; font-size:11px; }
  .ad .ke-xi { display:inline-block; width:14px; height:14px; border-radius:2px; background:#1E7145; vertical-align:middle; }
  .ad .ke-pi { display:flex; flex-direction:column; gap:9px; margin:6px 0 4px; } .ad .ke-pi .chk { font-size:12px; color:#374151; margin:0; justify-content:flex-start !important; }
  .ad .ke-pi .chk .ke-in { display:inline-flex; margin-left:6px; cursor:pointer; position:relative; }
  .ad .ke-tip { position:absolute; left:18px; top:-6px; width:300px; background:#1F2937; color:#fff; font-size:11px; line-height:1.4; padding:6px 9px; border-radius:4px; z-index:5; white-space:normal; }
  .ad .btn.ke-ob { background:#fff; color:#2C5BB8; border:1px solid #2C5BB8; } .ad .btn.ke-or { background:#fff; color:#E31B23; border:1px solid #E31B23; }
  .ad .ke-ic2 { width:30px; height:28px; border-radius:3px; background:#4F86E0; display:inline-grid; place-items:center; cursor:pointer; }
  .ad .ke-inn { height:28px; border:1.5px solid #2C5BB8; border-radius:3px; display:inline-flex; align-items:center; gap:8px; padding:0 12px; color:#2C5BB8; font-weight:600; letter-spacing:.5px; cursor:pointer; margin-right:auto; margin-left:120px; }
  .ad .ke-im { display:inline-flex; height:28px; border-radius:3px; overflow:hidden; } .ad .ke-im .btn { border-radius:0; } .ad .ke-im span { width:30px; background:#F08C2B; display:grid; place-items:center; border-left:1px solid rgba(255,255,255,.4); }
  .ad .ke-pm { position:absolute; background:#fff; box-shadow:0 6px 20px rgba(0,0,0,.2); border-radius:3px; z-index:30; font-size:11px; }
  .ad .ke-pm div { padding:9px 12px; cursor:pointer; } .ad .ke-pm div:hover, .ad .ke-pm div.hv { background:#F1F3F6; }
  .ad .ke-mc { display:flex; flex-direction:column; height:640px; } .ad .ke-mc .ke-ms { height:34px; border:1px solid #2C5BB8; border-radius:3px; display:flex; align-items:center; padding:0 8px; margin-bottom:8px; }
  .ad .ke-mc .ke-ms input { flex:1; border:none; outline:none; font-size:13px; } .ad .ke-mc .tb { position:relative; inset:auto; flex:1; border:1px solid #EEF0F3; }
  .ad .ke-eri { position:absolute; inset:0; background:#fff; z-index:5; }
  .ad .ke-eri .k { position:absolute; left:50%; top:150px; transform:scale(1.45); transform-origin:50% 0; width:520px; margin-left:-260px; height:340px; border-radius:10px; box-shadow:0 10px 40px rgba(17,24,39,.12); background:#fff; display:flex; padding:44px 26px 0 30px; gap:26px; }
  .ad .ke-eri .l { width:210px; font-size:9.5px; color:#1F2937; } .ad .ke-eri .l .lg { display:flex; align-items:center; gap:8px; font-size:20px; font-weight:700; color:#1F2937; margin-bottom:18px; }
  .ad .ke-eri .l .lg img { height:46px; width:auto; display:block; } /* rasmiy ikki qatorli logotip (Humoyun 28.11: «+ Oson Kassa» xato) */
  .ad .ke-eri .l .lg i { width:26px; height:26px; border-radius:50%; background:#2C5BB8; display:grid; place-items:center; color:#fff; font-style:normal; font-size:18px; }
  .ad .ke-eri .l .gb { display:flex; gap:8px; align-items:center; font-size:7.5px; line-height:1.3; font-weight:600; margin-bottom:24px; } .ad .ke-eri .l .gb b { width:30px; height:34px; border:1.5px solid #6B7280; border-radius:50% 50% 45% 45%; flex:none; }
  .ad .ke-eri .l ul { margin:6px 0 0 14px; padding:0; line-height:1.6; }
  .ad .ke-eri .r { flex:1; } .ad .ke-eri .r h5 { font-size:13px; margin:0 0 10px; }
  .ad .ke-eri .kl { height:150px; overflow:hidden; border:1px solid #EEF0F3; border-radius:4px; font-size:8px; line-height:1.45; }
  .ad .ke-eri .kl div { padding:6px 8px; border-bottom:1px solid #EEF0F3; cursor:pointer; color:#374151; } .ad .ke-eri .kl div b { font-size:9px; display:block; color:#1F2937; }
  .ad .ke-eri .kl div.on { background:#2C6FE0; color:#fff; } .ad .ke-eri .kl div.on b { color:#fff; }
  .ad .ke-eri .of { font-size:9px; margin:10px 0; display:flex; align-items:center; gap:6px; } .ad .ke-eri .of a { color:#2C5BB8; }
  .ad .ke-eri .vo { width:120px; height:24px; border-radius:4px; background:#2C6FE0; color:#fff; font-size:10px; font-weight:700; display:grid; place-items:center; cursor:pointer; }
  .ad .ke-eri .pw { position:absolute; left:160px; top:58px; width:300px; background:#F0F0F0; border:1px solid #B9B9B9; box-shadow:0 6px 20px rgba(0,0,0,.25); font-size:9px; display:none; }
  .ad .ke-eri .pw.och { display:block; } .ad .ke-eri .pw .t { background:#fff; padding:4px 8px; border-bottom:1px solid #DDD; } .ad .ke-eri .pw .b { padding:10px; }
  .ad .ke-eri .pw input[type=checkbox] { width:10px; height:10px; margin:0 4px 0 0; } .ad .ke-eri .pw input { width:150px; height:18px; border:1px solid #7A7A7A; font-size:10px; margin:6px 0; } .ad .ke-eri .pw .f { display:flex; gap:8px; justify-content:center; padding-bottom:8px; } .ad .ke-eri .pw .f span { border:1px solid #ADADAD; background:#E1E1E1; padding:1px 14px; }
  `;
  const stl = document.createElement('style'); stl.textContent = CSS; document.head.appendChild(stl);

  // ======================= EXCEL: fayl tanlash (Windows «Загрузки» oynasi, asl «04.1» 30:10) =======================
  function excelImport(A, k) {
    const { D, h } = A;
    const ov = h('div', 'ov'); const md = h('div', 'md ke-fd'); ov.appendChild(md);
    const fl = D.excel.map((f, i) => `<div class="r" data-f="${i}"><span><i class="ke-xi"></i> ${A.esc(f.nom)}</span><span>${A.sana(D.bugun)} 12:2${6 - i}</span><span>Лист Microsoft Ex...</span><span>${18 + i * 33} КБ</span></div>`).join('');
    md.innerHTML = `<div class="t1"><span class="tab">⬇ Загрузки <span style="margin-left:auto">✕</span></span><span>+</span><span class="w">–□✕</span></div>
      <div class="t2"><span>←</span><span>→</span><span>↑</span><span>↻</span><span class="ad1">🖥 › Загрузки ›</span><span class="ad2">Поиск в: Загрузки</span></div>
      <div class="t3"><span>⊕ Создать ⌄</span><span>✂</span><span>⧉</span><span>⎘</span><span>🗑</span><span>⇅ Сортировать ⌄</span><span>☰ Просмотреть ⌄</span><span>···</span><span style="margin-left:auto">◫ Сведения</span></div>
      <div class="bd"><div class="nv"><div>⌂ Главная</div><div>▣ Галерея</div><div>☁ Otajon</div><div style="margin-top:10px">▭ Рабочий сто</div><div class="on">⬇ Загрузки</div><div>▤ Документы</div><div>▨ Изображени</div><div>♪ Музыка</div><div>▶ Видео</div></div>
        <div class="ls"><div class="hr"><span>Имя</span><span>Дата изменения</span><span>Тип</span><span>Размер</span></div><div class="g">⌄ Сегодня</div>${fl}
          <div class="r"><span>📁 Telegram Desktop</span><span>${A.sana(D.bugun)} 12:36</span><span>Папка с файлами</span><span></span></div><div class="g">⌄ Вчера</div>
          <div class="r"><span>▧ 222A4810.jpg</span><span>${A.sana(AdminData.kunQosh(D.bugun, -1))} 1:27</span><span>Файл "JPG"</span><span>5 519 КБ</span></div>
          <div class="r"><span>▧ 222A4806.jpg</span><span>${A.sana(AdminData.kunQosh(D.bugun, -1))} 1:27</span><span>Файл "JPG"</span><span>5 850 КБ</span></div></div></div>
      <div class="t4"><span>Элементов: 12</span><span data-st></span></div>`;
    md.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { ov.remove(); A.och('excelOpr', k.id + '|' + r.dataset.f); });
    md.querySelector('.tab span').onclick = () => ov.remove();
    A.app.appendChild(ov);
    A.faylOyna = { el: md, tanla: i => { md.querySelectorAll('.r').forEach(x => x.classList.remove('on')); const r = md.querySelector(`[data-f="${i}"]`); if (r) { r.classList.add('on'); md.querySelector('[data-st]').textContent = 'Выбран 1 элемент'; } return r; } };
    return { el: md, yop: () => ov.remove() };
  }
  AdminSim.excelImport = excelImport;

  // ======================= «Определение Excel | Выберите соответствующий столбец» (asl «04.1» 32:22, 33:22) =======================
  AdminSim.sahifa('excelOpr', (A, bd, param) => {
    const { D, h } = A; const [kid, fi] = String(param).split('|'); const k = D.kirimlar.find(x => x.id === kid); const F = D.excel[+fi]; if (!k || !F) return A.och('postuplenie');
    A.toliq(true);
    // avtomatik taklif: sarlavhaga qarab
    const taklif = n => /номи|наимен/i.test(n) ? 'Наименование' : /произв/i.test(n) ? 'Производитель' : /сер/i.test(n) ? 'Серия' : /миқдор|колич/i.test(n) ? 'Количество' : /срок/i.test(n) ? 'Срок годности' : /қиймат|цена/i.test(n) ? 'Покупная цена с НДС (без скидки)' : '';
    const tanl = F.ustunlar.map(taklif);
    const yak = h('label', 'chk', '<input type="checkbox"> Учитывать окончательные суммы', 'margin:0 6px 0 0;font-size:13px');
    A.sarlavha('Определение Excel | Выберите соответствующий столбец', { orqaga: () => A.och('kirim', k.id), tugmalar: [yak, A.tugma('Продолжить загрузку', '', davom), A.tugma('Отменить', 'rd', () => A.och('kirim', k.id))] });
    A.app.querySelector('.hd .tt').style.fontWeight = '600';
    const w = h('div', 'tb'); bd.appendChild(w);
    const tw = h('div', 'tw'); w.appendChild(tw);
    const tbl = h('table', 'g ke-xt'); tw.appendChild(tbl);
    tbl.innerHTML = '<thead><tr>' + F.ustunlar.map((u, i) => `<th class="ke-th"><div class="ke-cb" data-i="${i}"><span class="v"></span><span class="c"></span></div><div class="ke-ls" data-l="${i}"></div></th>`).join('') + '</tr></thead>';
    const tb = h('tbody'); tb.innerHTML = `<tr class="ke-h">${F.ustunlar.map(u => `<td>${A.esc(u)}</td>`).join('')}</tr>` + F.qatorlar.map(r => `<tr>${r.map(v => `<td>${A.esc(v)}</td>`).join('')}</tr>`).join('');
    tbl.appendChild(tb);
    const ft = h('div', 'ft', `<span>1-${F.qatorlar.length} из ${F.qatorlar.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`); w.appendChild(ft);
    const cb = i => tbl.querySelector(`.ke-cb[data-i="${i}"]`), ls = i => tbl.querySelector(`.ke-ls[data-l="${i}"]`);
    const chizCb = () => F.ustunlar.forEach((u, i) => { cb(i).querySelector('.v').textContent = tanl[i]; });
    const yop = () => tbl.querySelectorAll('.ke-ls').forEach(l => { l.classList.remove('och'); }) || tbl.querySelectorAll('.ke-cb').forEach(c => c.classList.remove('on'));
    const och = (i, bosh) => {
      yop(); const l = ls(i); cb(i).classList.add('on');
      l.innerHTML = USTUN_TURLARI.map(x => `<div data-v="${A.esc(x)}" class="${x === tanl[i] ? 'on' : ''}${tanl.some((y, j) => j !== i && y === x) ? ' dis' : ''}">${A.esc(x)}</div>`).join('');
      l.querySelectorAll('div').forEach(d => d.onclick = e => { e.stopPropagation(); if (d.classList.contains('dis')) return; ust(i, d.dataset.v); yop(); });
      l.classList.add('och'); const b = l.querySelector(`[data-v="${bosh || tanl[i] || ''}"]`); l.scrollTop = b ? Math.max(0, b.offsetTop) : 0;
      return l;
    };
    const ust = (i, v) => { tanl[i] = v; chizCb(); };
    F.ustunlar.forEach((u, i) => { cb(i).onclick = e => { e.stopPropagation(); ls(i).classList.contains('och') ? yop() : och(i); }; });
    bd.onclick = () => yop();
    chizCb();
    A.excelOprApi = { ust, och, yop, cb, ls, item: (i, v) => ls(i).querySelector(`[data-v="${v}"]`) };
    function davom() {
      if (!tanl.some(x => x === 'Наименование' || x === 'Наименование\\Производитель')) return A.xabar('Выберите столбец «Наименование»', 'e');
      if (!tanl.includes('Количество')) return A.xabar('Выберите столбец «Количество»', 'e');
      const yoq = []; if (!tanl.includes('ставка НДС')) yoq.push('<span data-og="nds">Столбец "Ставка НДС" не выбран.<br>Ставка НДС будет равна 12!</span>'); if (!tanl.includes('Срок годности')) yoq.push('<span data-og="srok">Столбец "Срок годности" не выбран</span>');
      const ott = () => {
        const ix = n => tanl.indexOf(n);
        const qator = F.qatorlar.map(r => {
          const soni = num(r[ix('Количество')]);
          let nom = ix('Наименование') >= 0 ? r[ix('Наименование')] : r[ix('Наименование\\Производитель')];
          const ich = ix('Производитель') >= 0 ? r[ix('Производитель')] : '';
          let narx = 0;
          // narx: tanlangan ustundan. «Сумма поставки» yoki «Учитывать окончательные суммы» — jami ÷ son (taxmin: videoda tushuntirilmagan)
          const pi = ['Покупная цена с НДС (без скидки)', 'Покупная цена (с НДС)', 'Покупная цена (без НДС)', 'Сумма поставки'].map(ix).find(i => i >= 0);
          if (pi != null && pi >= 0) { narx = num(r[pi]); const tur = tanl[pi]; if (tur === 'Сумма поставки' || yak.querySelector('input').checked) narx = soni ? narx / soni : 0; if (tur === 'Покупная цена (без НДС)') narx *= 1.12; }
          const sm = ix('Срок годности') >= 0 ? String(r[ix('Срок годности')]).match(/(\d{2})\.(\d{2})\.(\d{4})/) : null;
          const qqs = ix('ставка НДС') >= 0 ? num(r[ix('ставка НДС')]) : 12;
          return { nom: nom + (ich ? ` (${ich})` : ' (-)'), xomNom: nom, birga: ix('Наименование\\Производитель') >= 0, soni, narx, qqs, seriya: ix('Серия') >= 0 ? String(r[ix('Серия')]) : '', muddat: sm ? `${sm[3]}-${sm[2]}-${sm[1]}` : '', kodlar: [] };
        });
        A.importNavbat = { k: k.id, qatorlar: qator, manba: 'excel' };
        A.och('oprTovar', k.id);
      };
      if (yoq.length) { // asl «04.1» 21:08 kadri: «!» doira, qalin markaziy matn, «Закрыть / Выбрать» (yashil chiziqli) va «Продолжить» (qizil chiziqli)
        const t = h('div', 'og-md'); t.innerHTML = '<div class="og-i">!</div><div class="og-t" style="font-size:17px;line-height:1.45">' + yoq.join('<br>') + '</div>';
        const f = h('div', 'og-f'); const no = A.tugma('Закрыть / Выбрать', 'og-no'), yes = A.tugma('Продолжить', 'og-ok'); f.append(no, yes); t.appendChild(f);
        const m = A.modal('', t, { w: 460 }); m.el.classList.add('og-wrap'); no.onclick = () => m.yop(); yes.onclick = () => { m.yop(); setTimeout(ott, 0); };
      }
      else ott();
    }
  });

  // ======================= ОПРЕДЕЛЕНИЕ ТОВАРОВ (Excel va ЭДО uchun umumiy; asl «04.1» 35:52–36:34, «04.2» 05:58–08:28) =======================
  // Tanilmagan qatorda «Наименование» katagini ikki marta bosib, katakning o'zida yoziladi — ostida variantlar (mos qism sariq), bittasi tanlanadi.
  AdminSim.sahifa('oprTovar', (A, bd, kid) => {
    const { D, h } = A; const k = D.kirimlar.find(x => x.id === kid); const N = A.importNavbat;
    if (!k || !N || N.k !== kid) return A.och('kirim', kid);
    A.toliq(true);
    // birinchi ochilishda bazadan avtomatik topish (nom va ishlab chiqaruvchi bitta ustunda bo'lsa — tanilmaydi, videodagidek)
    N.qatorlar.forEach(q => { if (q.tid === undefined) { const t = q.birga ? null : (q.tovar ? A.tovar(q.tovar) : topish(D, q.xomNom || q.nom)); q.tid = t && t.id ? t.id : null; } });
    // tartib: birinchi ochilishda — tanilmaganlar tepada; keyin tanlangan qator joyida qoladi (asl)
    if (!N.tartib) { N.qatorlar.sort((a, b) => (a.tid ? 1 : 0) - (b.tid ? 1 : 0)); N.tartib = true; }
    let qd = '', tahr = null;
    const yan = A.yangilaTugma(); yan.innerHTML = 'Обновить<span class="pl">⟳</span>';
    A.sarlavha('Определение товаров', { orqaga: () => A.och('kirim', k.id), tugmalar: [yan, A.qidiruv(v => { qd = v; chiz(); }), A.tugma('Удалить импорт', 'rd', () => { A.importNavbat = null; A.och('kirim', k.id); }), A.tugma('Сохранить', '', saqla)] });
    A.app.querySelector('.hd .tt').style.fontWeight = '600';
    const w = h('div'); bd.appendChild(w);
    let tb;
    const nomi = id => { const t = A.tovar(id); return `${A.esc(t.nom)} (${A.esc(t.ich)})`; };
    function chiz() {
      if (tb) tb.remove();
      const rows = N.qatorlar.filter(q => !qd || q.nom.toLowerCase().includes(qd));
      tb = A.jadval({ qatorlar: rows, ustunlar: [
        { n: '', k: q => q.tid ? IV : IX, w: 26, cls: () => 'ke-ic' },
        { n: 'Наименование', k: q => q.tid ? nomi(q.tid) : '', w: 860, cls: () => 'nm' },
        { n: '', k: q => q.tid ? `<span data-u title="Отвязать" style="cursor:pointer">${ISAV}</span>` : '', w: 22, cls: () => 'ke-sv' },
        { n: 'Наименование Excel', k: q => A.esc(q.nom), w: 860 },
        { n: '', nh: `<span style="float:right">${IGEAR}</span>`, k: () => `<span data-p>${IPL}</span><span data-d>${ISAV}</span>`, cls: () => 'ke-ac' }],
        ichki: (tr, q) => {
          tr.dataset.excel = q.nom;
          tr.querySelector('.nm').ondblclick = () => tahrir(q);
          const u = tr.querySelector('[data-u]'); if (u) u.onclick = () => { q.tid = null; chiz(); };
          tr.querySelector('[data-p]').onclick = () => A.xabar('Создание товара — «Справочники → Товары»', 'w');
          tr.querySelector('[data-d]').onclick = () => { N.qatorlar = N.qatorlar.filter(x => x !== q); chiz(); };
        } });
      tb.classList.add('ke-ot'); tb.querySelector('table').classList.add('ke-ot');
      w.appendChild(tb);
    }
    chiz();
    // katakda tahrirlash: input + ostida variantlar ro'yxati
    function tahrir(q, matn) {
      const tr = [...tb.querySelectorAll('tbody tr')].find(r => r.dataset.excel === q.nom); if (!tr) return null;
      tb.querySelectorAll('.ke-dd').forEach(x => x.remove()); tb.querySelectorAll('tr.ke-ed').forEach(x => x.classList.remove('ke-ed'));
      tr.classList.add('ke-ed');
      const td = tr.querySelector('.nm'); td.innerHTML = ''; const inp = h('input', 'ke-ci'); inp.value = matn || ''; td.appendChild(inp);
      const dd = h('div', 'ke-dd'); const twr = tb.querySelector('.tw'); twr.style.position = 'relative'; twr.appendChild(dd);
      const joy = () => { dd.style.left = (td.offsetLeft) + 'px'; dd.style.top = (tr.offsetTop + tr.offsetHeight) + 'px'; dd.style.width = td.offsetWidth + 'px'; };
      const yoz = v => {
        inp.value = v; const sz = v.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const mos = sz.length ? D.tovarlar.filter(x => { const n = (x.nom + ' (' + x.ich + ')').toLowerCase(); return sz.every(s => n.includes(s)); }) : [];
        const bel = s => { let r = A.esc(s); sz.forEach(z => { const i = r.toLowerCase().indexOf(z); if (i >= 0) r = r.slice(0, i) + '<mark>' + r.slice(i, i + z.length) + '</mark>' + r.slice(i + z.length); }); return r; };
        dd.innerHTML = mos.slice(0, 12).map(x => `<div data-t="${x.id}">${bel(x.nom + ' (' + x.ich + ')')}</div>`).join('');
        dd.style.display = mos.length ? '' : 'none';
        dd.querySelectorAll('[data-t]').forEach(d => d.onclick = () => tanla(d.dataset.t));
        joy(); return mos;
      };
      const tanla = id => { q.tid = id; tahr = null; chiz(); };
      inp.oninput = () => yoz(inp.value);
      inp.onkeydown = e => { if (e.key === 'Escape') { tahr = null; chiz(); } if (e.key === 'Enter') { const f = dd.querySelector('[data-t]'); if (f) tanla(f.dataset.t); } };
      yoz(inp.value);
      tahr = { q, tr, td, inp, dd, yoz, tanla, variant: id => dd.querySelector(`[data-t="${id}"]`) };
      A.oprTahrir = tahr;
      return tahr;
    }
    A.oprTovarApi = { tahrir: (excelNom, matn) => { const q = N.qatorlar.find(x => x.nom.includes(excelNom)); return q ? tahrir(q, matn) : null; }, qator: excelNom => [...tb.querySelectorAll('tbody tr')].find(r => (r.dataset.excel || '').includes(excelNom)) };
    function saqla() {
      const yoq = N.qatorlar.filter(q => !q.tid);
      if (!yoq.length) return yoz(N.qatorlar, null);
      const t = h('div', null, `<div style="margin-bottom:8px">Неопознанных товаров: <b>${yoq.length}</b></div>
        <label class="rad"><input type="radio" name="vd" value="o" checked>Удалить неопознанные товары</label>
        <label class="rad"><input type="radio" name="vd" value="y">Создать новый документ и добавить неопознанные товары</label>
        <label class="rad"><input type="radio" name="vd" value="e">Экспортировать неопознанные товары в Excel</label>`);
      const m = A.modal('Выберите действие', t, { w: 480, tugmalar: [['Подтвердить', '', () => { const v = t.querySelector('input[name=vd]:checked').value; setTimeout(() => yoz(N.qatorlar.filter(q => q.tid), v, N.qatorlar.filter(q => !q.tid)), 0); }]] });
      A.tanlovOyna = { el: m.el, radio: v => t.querySelector(`input[value="${v}"]`), label: v => t.querySelector(`input[value="${v}"]`).closest('label') };
    }
    function yoz(rows, amal, tanilmagan) {
      const opt = N.param || {};
      // 999 pozitsiya chegarasi: ortig'i keyingi hujjatga («#N/1» izohi bilan) — asl «04.2» 00:24 ro'yxatidagi «#2/1»
      const sigadi = Math.max(0, 999 - k.qatorlar.length);
      const qoldi = rows.slice(sigadi); rows = rows.slice(0, sigadi);
      const qatorYoz = (kk, q) => {
        const t = A.tovar(q.tid); const xq = Math.round(q.narx * 100) / 100;
        const mark = (q.kodlar || []).length && opt.mark;
        kk.qatorlar.push({ tovar: t.id, qadoqdagi: t.qadoq, qadoqSoni: Math.floor(q.soni), dona: 0, xaridNarx: xq / (1 + q.qqs / 100), qqs: q.qqs, xaridQqs: xq, chegirma: 0, xaridCheg: xq,
          chakana: Math.round(xq * (1 + (kk.ustama || 0) / 100) / 100) * 100, seriya: q.seriya || '', muddat: q.muddat || (opt.asl && t.markirovka ? AdminData.kunQosh(D.bugun, 400 + (t.qadoq * 7) % 300).slice(0, 8) + '01' : ''),
          kodlar: mark ? q.kodlar.map(kod => ({ kod, ok: false, sana: '', kim: '' })) : [], ikpuEdo: opt.ikpu ? q.ikpu : '' });
      };
      rows.forEach(q => qatorYoz(k, q));
      const yangiDoc = (izoh) => { const n = Object.assign({}, k, { id: 'k' + Date.now().toString(36) + Math.floor(Math.random() * 99), raqam: ++D.sanoq.kirim, qatorlar: [], izoh, edo: null, holat: 'Редактируется', yaratildi: D.bugun + ' ' + (k.yaratildi || '').slice(11) }); D.kirimlar.push(n); return n; };
      if (qoldi.length) { const n = yangiDoc(`#${k.raqam}/1`); qoldi.forEach(q => qatorYoz(n, q)); }
      if (amal === 'y' && tanilmagan && tanilmagan.length) {   // tanilmagan tovarlar bazada yo'q — yangi hujjat bo'sh ochiladi (taxmin)
        const n = yangiDoc(`#${k.raqam}/${qoldi.length ? 2 : 1}`);
        // o'quvchi rejimi: tanilmagan qatorlar yangi hujjatda saqlanadi (izohda nomi va soni) — tovar bazaga qo'shilgach shu hujjatga kiritiladi
        if (window.SIM_TALABA === true) { n.tanilmagan = tanilmagan.map(q => ({ nom: q.xomNom || q.nom, soni: q.soni, narx: q.narx })); n.izoh += ' Неопознанные: ' + n.tanilmagan.map(q => `${q.nom} (${q.soni})`).join(', '); }
      }
      // o'quvchi rejimi: «Экспортировать неопознанные товары в Excel» — haqiqiy fayl yuklab olinadi
      if (amal === 'e' && tanilmagan && tanilmagan.length && window.SIM_TALABA === true && window.SimExcel)
        SimExcel.yukla('Неопознанные товары.xlsx', ['Наименование', 'Количество', 'Цена'], tanilmagan.map(q => [q.xomNom || q.nom, q.soni, Math.round(q.narx * 100) / 100]));
      if (N.edo) { const e = D.edo.find(x => x.id === N.edo); k.edo = e.id; k.fakturaRaqam = e.nom.split(' от ')[0]; k.fakturaSana = e.sana; if (e.shartnoma && !k.shartnoma) k.shartnoma = e.shartnoma; }
      A.xabar('Успешно');
      A.importNavbat = null; A.saqla(); A.och('kirim', k.id);
    }
  });

  // ======================= ERI bilan kirish (esp.osonkassa.uz/didox…, asl «04.2» 04:22–04:28) =======================
  AdminSim.sahifa('eriKirish', (A, bd, param) => {
    const { D, h } = A; const [kid, op] = String(param).split('|'); const k = D.kirimlar.find(x => x.id === kid); if (!k) return A.och('postuplenie');
    A.toliq(true);
    const hd = A.app.querySelector('.hd'); hd.style.display = 'none';
    const s = h('div', 'ke-eri'); bd.appendChild(s);
    { const o = A.och; A.och = function () { hd.style.display = ''; A.och = o; return o.apply(this, arguments); }; } // keyingi sahifada sarlavha qaytadi
    const kal = [['RAXIMJONOV OTAJON MAMURJON O\'G\'LI', 'ИНН организации: 565241147', 'Файл: DS3020196490020005.pfx', 'Срок: 22.01.2026 11:17 - 22.01.2028 11:17'],
      ['KARIMOV AZIZ BOTIROVICH', 'ИНН организации: 301000999', 'Организация: "PHARM APTEKA" MCHJ', 'Срок: 21.05.2025 09:12 - 21.05.2027 00:00']];
    s.innerHTML = `<div class="k"><div class="l"><div class="lg"><img src="../assets/kassa/oson-kassa-logo-2qator.png" alt="Oson Kassa"></div><div class="gb"><span>ЕДИНАЯ ИНФОРМАЦИОННАЯ<br>СИСТЕМА ИДЕНТИФИКАЦИИ<br>ПОЛЬЗОВАТЕЛЕЙ<br>РЕСПУБЛИКИ УЗБЕКИСТАН</span></div>
      <div>Вы идентифицируетесь на сайте: <b>${(op || 'Didox').toUpperCase()}</b></div><div style="margin-top:8px"><b>Сайт запрашивает следующие данные:</b></div>
      <ul><li>Идентификатор ключа в E-IMZO</li><li>Информация о сертификате пользователя</li><li>Контактные данные</li></ul></div>
      <div class="r"><h5>Вход с помощью ЭЦП</h5><div class="kl">${kal.map((x, i) => `<div data-k="${i}"><b>${x[0]}</b>${x.slice(1).join('<br>')}</div>`).join('')}</div>
        <div class="of"><input type="checkbox" data-of> Согласен с <a>публичной офертой</a></div><div class="vo" data-vo>ВОЙТИ</div></div>
      <div class="pw" data-pw><div class="t">Отмена через 37 секунд</div><div class="b">Домен: esp.osonkassa.uz<br>Введите пароль ключа<br>C:\\DSKEYS\\DS3010009990001.pfx<br><input type="password" data-p><br><label><input type="checkbox"> Запомнить на 6 час.</label></div><div class="f"><span data-ok>ОК</span><span>Отмена</span></div></div></div>`;
    const q = x => s.querySelector(x);
    s.querySelectorAll('[data-k]').forEach(d => d.onclick = () => { s.querySelectorAll('[data-k]').forEach(x => x.classList.remove('on')); d.classList.add('on'); });
    const kir = () => { D.edoKirgan = true; A.och('edoVhod', k.id); };
    q('[data-vo]').onclick = () => { if (!s.querySelector('[data-k].on') || !q('[data-of]').checked) return; q('[data-pw]').classList.add('och'); };
    q('[data-ok]').onclick = kir;
    A.eriForma = { el: s, kal: s.querySelector('[data-k="1"]'), of: q('[data-of]'), voy: q('[data-vo]'), pw: q('[data-pw]'), par: q('[data-p]'), ok: q('[data-ok]'), kir,
      tanla: () => { s.querySelector('[data-k="1"]').onclick(); q('[data-of]').checked = true; } };
  });

  // ======================= ЭДО: ВХОДЯЩИЕ (asl «04.2» 03:40–05:52) =======================
  // Ro'yxatda bizning hujjatlardan tashqari boshqa kiruvchi hisob-fakturalar ham bor (faqat ko'rinish uchun, o'ylab topilgan)
  const QOSH = [['Отправлено', '"NOVOTEK" MCHJ', '202436257', 'NVT-0000011754', 0, '311 от 2026-01-27', 3], ['Принято (отв. лицом)', '"CURATIO PHARM" MCHJ', '207129721', '29311', 0, '220425/1 от 2026-01-21', 4],
    ['Ожидает вашей подписи', '"ASTOR ALLIANCE" MCHJ', '205637337', 'AA00-0025328', 0, '1188 от 2025-05-16', 2], ['Подписан', '"MADINA- FARM SINTEZ" MCHJ', '302488808', '30810', 1782786.08, '464 от 2025-05-27', 5],
    ['Отправлено', '"PHARMA COSMOS" MCHJ', '303970073', '20520', 0, '302 от 2026-01-05', 5], ['Подписан', '"KIRA VITAFARM" MCHJ', '303787514', '1500', 0, '4107 от 2025-07-04', 7],
    ['Ожидает вашей подписи', '"WHOLE PHARM" MCHJ', '207166487', '5263', 5635019.41, '67 от 2026-01-06', 6], ['Подписан', '"AVITSENNA FARM SINTES" MCHJ', '308456691', '5 309', 0, 'Б/183 от 2026-01-05', 8]];
  AdminSim.sahifa('edoVhod', (A, bd, param) => {
    const { D, h } = A; const [kid, rejim] = String(param).split('|'); const k = D.kirimlar.find(x => x.id === kid); if (!k) return A.och('postuplenie');
    A.toliq(true);
    let tanl = null, q = '';
    const s0 = AdminData.kunQosh(D.bugun, -30);
    const akk = h('span', 'ke-inn', `${IDIDOX} 301000999`);
    akk.onclick = () => A.modal('Didox', '<div>Выйти из системы didox.uz?</div>', { w: 340, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '']] });
    const qd = h('label', 'srch', `<input placeholder="Поиск по ИНН (F2)">${A.svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#6B7280')}`, 'width:200px');
    qd.querySelector('input').oninput = e => { q = e.target.value.trim(); tb.qayta(royxat()); };
    const yan = h('span', 'ke-ic2', IYAN); yan.onclick = () => A.yangila();
    const im = h('span', 'ke-im'); const bImp = A.tugma('Импорт', 'or', imp); im.append(bImp, h('span', null, IXLS));
    const flt = h('span', 'flt', `Фильтр<span style="border-left:1px solid #CBD2DB;height:22px;margin-left:4px"></span>${IFILT}<span class="dt"></span>`);
    A.sarlavha('Входящие', { orqaga: () => A.och('kirim', k.id), tugmalar: [akk, qd, yan, im, flt] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ` <b style="font-weight:700">Дата с ${s0} По ${D.bugun}</b>`);
    const vaqt = (e, i) => A.sana(e.sana) + ' 0' + (6 - (i % 5)) + ':' + String(10 + i * 7).slice(-2);
    const qosh = QOSH.map((x, i) => ({ id: 'x' + i, holat: x[0], kontr: x[1], inn: x[2], nom: x[3] + ' от ' + AdminData.kunQosh(D.bugun, -x[6]), summa: x[4], dogovor: x[5], sana: AdminData.kunQosh(D.bugun, -x[6]), qatorlar: [], begona: true }));
    const barcha = () => D.edo.map(e => Object.assign(e, { kontr: `"${A.post(e.post).nom.toUpperCase()}" MCHJ`, inn: A.post(e.post).inn, dogovor: (s => s ? `${s.raqam} от ${s.sana}` : '')((A.post(e.post).shartnomalar || []).find(s => s.id === e.shartnoma)) })).concat(qosh)
      .sort((a, b) => a.sana < b.sana ? 1 : a.sana > b.sana ? -1 : 0);
    const royxat = () => barcha().filter(e => !q || String(e.inn).includes(q));
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:52%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:52%;bottom:0');
    bd.append(tepa, past);
    const tb = A.jadval({ qatorlar: royxat(), tanlangan: e => e === tanl, onRow: e => { tanl = e; tb.qayta(royxat()); pastCh(); }, ustunlar: [
      { n: 'Статус', k: e => e.holat, w: 190 }, { n: 'Контрагент', k: e => A.esc(e.kontr), w: 320 }, { n: 'ИНН', k: e => e.inn, w: 100 },
      { n: 'Наименование документа', k: e => A.esc(e.nom), w: 230 }, { n: 'Общая сумма', k: e => e.summa ? dot(e.summa) : '', o: 'n', w: 120 },
      { n: 'Договор', k: e => A.esc(e.dogovor || ''), w: 230 }, { n: 'Дата документа', k: e => A.sana(e.sana), w: 96 }, { n: 'Дата создание документа', k: e => A.sana(e.sana), w: 100 },
      { n: 'Дата обновление документа', k: (e, i) => vaqt(e, i), w: 130 }, { n: '', nh: IGEAR, k: () => '', w: 26 }] });
    tepa.appendChild(tb);
    function pastCh() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:26px;font-weight:600;font-size:12px;padding:5px 8px;background:#fff">⌄ В документе</div>';
      past.appendChild(A.jadval({ inset: '26px 6px 6px 6px', qatorlar: tanl ? tanl.qatorlar : [], ustunlar: [{ n: 'Наименование', k: r => A.esc(r.nom), w: 250 }, { n: 'Производитель', k: () => '', w: 110 }, { n: 'Кол-во', k: r => r.soni, o: 'n', w: 54 },
        { n: 'Цена', k: r => dot(r.narx / 1.12), o: 'n', w: 84 }, { n: 'Ставка НДС', k: r => r.qqs, o: 'n', w: 66 }, { n: 'Сумма НДС', k: r => dot(r.soni * r.narx * 12 / 112), o: 'n', w: 84 },
        { n: 'Стоимость поставки с учетом НДС', k: r => dot(r.soni * r.narx), o: 'n', w: 110 }, { n: 'Стоимость поставки', k: r => dot(r.soni * r.narx / 1.12), o: 'n', w: 96 },
        { n: 'Серия', k: r => r.seriya, w: 76 }, { n: 'Срок', k: () => '', w: 60 }, { n: 'Штрих-код товара (услуг)', k: r => r.shtrix, w: 110 },
        { n: 'Идентификационный код и название по Единому электронному национальному каталогу товаров (услуг)', k: r => r.ikpu + ' - ' + A.esc(r.nom), w: 330 }, { n: 'Единица измерения', k: () => 'упаковка' }] }));
    }
    pastCh();
    A.edoVhodApi = { qator: nom => [...tepa.querySelectorAll('tbody tr')].find(r => r.textContent.includes(nom)), tanla: id => { tanl = D.edo.find(x => x.id === id); tb.qayta(royxat()); pastCh(); }, past, imp: bImp };
    function imp() {
      if (!tanl || tanl.begona) return A.xabar('Выберите документ', 'w');
      if (rejim === 'bog') { k.edo = tanl.id; A.saqla(); A.xabar('Успешно'); return A.och('kirim', k.id); }
      // asl «04.2» 04:46–05:52: «!» belgisi, «Параметры импорта», 3 belgi (faqat 1-si standart belgilangan; 2–3 yonida ⓘ), «Отменить» yashil / «Подтвердить» qizil kontur
      const t = h('div', 'ke-pi');
      const IZOH = ['', 'ИКПУ (МХИК) товара берётся из документа ЭДО.', 'Эта функция автоматически получает производителя, срок годности и серийный номер через коды маркировки'];
      const b = [A.belgi('Учитывать коды маркировки при импорте', true), A.belgi('Использовать ИКПУ (МХИК) из ЭДО', false), A.belgi('Использовать интеграцию Asl belgisi', false)];
      b.forEach((x, i) => { if (i) { const ii = h('span', 'ke-in', IINFO); ii.onclick = e => { e.preventDefault(); e.stopPropagation(); const o = ii.querySelector('.ke-tip'); if (o) o.remove(); else ii.appendChild(h('span', 'ke-tip', A.esc(IZOH[i]))); }; x.appendChild(ii); x.info = ii; } t.appendChild(x); });
      const m = AdminSim.ogohOyna(A, 'Параметры импорта', t, () => {
        A.importNavbat = { k: k.id, edo: tanl.id, param: { mark: b[0].inp.checked, ikpu: b[1].inp.checked, asl: b[2].inp.checked }, qatorlar: tanl.qatorlar.map(r => Object.assign({}, r, { kodlar: r.kodlar.slice() })) };
        setTimeout(() => A.och('oprTovar', k.id), 0);
      });
      A.paramOyna = { el: m.el, b, ok: m.ok, no: m.no };
    }
  });

  // ======================= ПРИВЯЗКА (asl «04.1» 24:09–24:27: ko'k «Привязка» → FAKTURA.UZ / DIDOX.UZ) =======================
  function privyazka(A, k, el) {
    const { D, h } = A;
    const e = D.edo.find(x => x.id === k.edo);
    if (e) return A.och('edoVhod', k.id + '|bog'); // ↗ — bog'langan hujjatni ochish (taxmin: Didox'dagi hujjat)
    A.app.querySelectorAll('.ke-pm').forEach(x => x.remove());
    const m = h('div', 'ke-pm', '<div data-o="Faktura.uz">FAKTURA.UZ</div><div data-o="Didox">DIDOX.UZ</div>');
    const r = (el || A.app.querySelector('[data-edo]') || A.app).getBoundingClientRect(), a = A.app.getBoundingClientRect();
    m.style.left = (r.left - a.left) + 'px'; m.style.top = (r.bottom - a.top + 2) + 'px'; m.style.width = r.width + 'px';
    m.querySelectorAll('[data-o]').forEach(d => d.onclick = ev => { ev.stopPropagation(); m.remove(); if (D.edoKirgan) A.och('edoVhod', k.id + '|bog'); else A.och('eriKirish', k.id + '|' + d.dataset.o); });
    A.app.appendChild(m);
    setTimeout(() => A.app.addEventListener('click', function f(ev) { if (!m.contains(ev.target)) { m.remove(); A.app.removeEventListener('click', f); } }), 0);
    A.privMenyu = { el: m, didox: m.querySelector('[data-o="Didox"]'), faktura: m.querySelector('[data-o="Faktura.uz"]') };
    return A.privMenyu;
  }
  AdminSim.privyazka = privyazka;

  // ======================= ПРОВЕРКА МАРКИРОВОК (asl «04.2» 09:56–11:40) =======================
  const markHisob = k => { let v = 0, p = 0; k.qatorlar.forEach(q => (q.kodlar || []).forEach(c => { v++; if (c.ok) p++; })); return { v, p, n: v - p }; };
  AdminSim.markHisob = markHisob;
  AdminSim.sahifa('markirovka', (A, bd, kid) => {
    const { D, h } = A; const k = D.kirimlar.find(x => x.id === kid); if (!k) return A.och('postuplenie');
    A.toliq(true);
    let filtr = 'Все', tanl = null;
    const yan = h('span', 'ke-ic2', IYAN); yan.onclick = () => A.yangila();
    A.sarlavha('Поступление', { orqaga: () => A.och('kirim', k.id), tugmalar: [A.qidiruv(), yan, A.tugma('Завершить', '', () => A.och('kirim', k.id))] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ' <span style="color:#9AA3AF">|</span> <span style="font-size:12px;font-weight:600">Проверка маркировок</span>');
    const chap = h('div', null, null, 'position:absolute;left:6px;top:6px;bottom:6px;width:calc(58% - 9px);background:#fff'), ong = h('div', null, null, 'position:absolute;right:6px;top:6px;bottom:6px;width:42%;background:#fff');
    bd.append(chap, ong);
    const ap = h('div', null, null, 'height:40px;display:flex;align-items:center;gap:10px;padding:0 6px');
    const fs = h('div', 'ke-cb', `<span class="v" style="font-weight:400">Все</span><span class="c"></span>`, 'width:180px;height:30px');
    const FV = ['Все', 'Товары с маркировкой', 'Проверено', 'Не проверено', 'Товары без маркировки'];
    fs.onclick = () => { const i = (FV.indexOf(filtr) + 1) % FV.length; filtr = FV[i]; fs.querySelector('.v').textContent = filtr; ch(); };
    const hs = h('span', null, null, 'font-size:12px');
    const bNach = A.tugma('Начать проверку', 'ke-ob', skan), bOtm = A.tugma('Отменить проверку', 'ke-or', bekor);
    ap.append(fs, hs, h('span', null, null, 'flex:1'), bNach, bOtm);
    chap.appendChild(ap);
    let jl, jo, tanlKod = null;
    const st = q => { const v = (q.kodlar || []).length, p = (q.kodlar || []).filter(c => c.ok).length; return { v, p, n: v - p }; };
    function ch() {
      const M = markHisob(k);
      hs.innerHTML = `<b>Вс: ${M.v}</b> <span style="color:#9AA3AF">|</span> <span style="color:#22A45D">Пр: ${M.p}</span> <span style="color:#9AA3AF">|</span> <span style="color:#E31B23">Н/пр: ${M.n}</span>`;
      if (jl) jl.remove(); if (jo) jo.remove();
      const rows = k.qatorlar.filter(q => { const s = st(q); return filtr === 'Все' || (filtr === 'Товары с маркировкой' && s.v) || (filtr === 'Проверено' && s.v && !s.n) || (filtr === 'Не проверено' && s.n) || (filtr === 'Товары без маркировки' && !s.v); });
      jl = A.jadval({ inset: '40px 0 0 0', qatorlar: rows, tanlangan: q => q === tanl, onRow: q => { tanl = q; ch(); }, ustunlar: [
        { n: 'Наименование', k: q => A.esc(A.tovar(q.tovar).nom), w: 400 }, { n: 'Кол-во', k: q => A.fmtq(q.qadoqSoni + q.dona / q.qadoqdagi), o: 'n', w: 66 },
        { n: 'Кол-во маркировок', k: q => st(q).v, o: 'n', w: 110 }, { n: 'Проверено', k: q => st(q).p, o: 'n', w: 80 }, { n: 'Не проверено', k: q => st(q).n, o: 'n' }] });
      jl.querySelector('tbody').insertAdjacentHTML('beforeend', `<tr style="font-weight:700"><td>${rows.length}</td><td></td><td></td><td></td><td></td><td></td></tr>`);
      chap.appendChild(jl);
      ong.innerHTML = `<div style="height:40px;display:flex;align-items:center;padding:0 8px;font-weight:700;font-size:13px">${tanl ? A.esc(A.tovar(tanl.tovar).nom) + ' (' + A.esc(A.tovar(tanl.tovar).ich) + ')' : ''}</div>`;
      jo = A.jadval({ inset: '40px 0 0 0', qatorlar: tanl ? tanl.kodlar || [] : [], tanlangan: c => c === tanlKod, onRow: c => { tanlKod = c; ch(); }, ustunlar: [
        { n: 'Маркировка', k: c => c.kod, w: 220 }, { n: 'Тип маркировки', k: () => 'Потребительская упаковка', w: 160 }, { n: 'Кол-во', k: () => 1, o: 'n', w: 46 },
        { n: 'Проверено', k: c => c.ok ? IV : IX, w: 66 }, { n: 'Дата проверки', k: c => A.sana(c.sana), w: 92 }, { n: 'Проверено пользователем', k: c => c.kim }] });
      ong.appendChild(jo);
      A.markApi.chap = jl; A.markApi.ong = jo;
    }
    A.markApi = { tanla: nom => { tanl = k.qatorlar.find(q => A.tovar(q.tovar).nom.includes(nom)); ch(); }, qator: nom => [...chap.querySelectorAll('tbody tr')].find(r => r.textContent.includes(nom)), bNach, hs };
    ch();
    // «Начать проверку»: «Маркировка» qidiruv maydoni (lupa bilan), ostida №/Наименование/Производитель/Маркировка jadvali — skanerlangan kodlar
    function skan() {
      const t = h('div', 'ke-mc');
      const ms = h('label', 'ke-ms', `<input placeholder="Маркировка">${ILUP}`); t.appendChild(ms); const inp = ms.querySelector('input');
      const sk = [];
      let jt = A.jadval({ qatorlar: sk, ustunlar: [{ n: 'Наименование', k: r => A.esc(A.tovar(r.q.tovar).nom), w: 230 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.q.tovar).ich), w: 150 }, { n: 'Маркировка', k: r => r.c.kod }] });
      t.appendChild(jt);
      const md = A.modal('Начать проверку', t, { w: 840 });
      setTimeout(() => inp.focus(), 30);
      const kirit = v => {
        v = String(v || '').trim();
        if (!v) { const q = tanl || k.qatorlar.find(x => st(x).n); const c = q && q.kodlar.find(x => !x.ok); if (!c) return A.xabar('Непроверенных маркировок нет', 'w'); v = c.kod; }
        let top = null, qq = null; k.qatorlar.forEach(q => (q.kodlar || []).forEach(c => { if (c.kod === v) { top = c; qq = q; } }));
        if (!top) { A.xabar('Маркировка не найдена', 'e'); inp.value = v; return false; } // matni — taxmin (asl kadrda ko'rinmadi)
        top.ok = true; top.sana = D.bugun; top.kim = D.foydalanuvchi; tanl = qq; sk.unshift({ q: qq, c: top });
        const yangi = A.jadval({ qatorlar: sk, ustunlar: [{ n: 'Наименование', k: r => A.esc(A.tovar(r.q.tovar).nom), w: 230 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.q.tovar).ich), w: 150 }, { n: 'Маркировка', k: r => r.c.kod }] });
        jt.replaceWith(yangi); jt = yangi; A.saqla(); ch(); inp.value = ''; return true;
      };
      inp.onkeydown = e => { if (e.key === 'Enter') kirit(inp.value); };
      md.el.querySelector('.x').addEventListener('click', () => A.yangila());
      A.skanOyna = { el: md.el, inp, kirit, jadval: () => jt, yop: () => { md.yop(); ch(); } };
    }
    function bekor() {
      if (!tanlKod) return A.xabar('Выберите маркировку', 'w');
      tanlKod.ok = false; tanlKod.sana = ''; tanlKod.kim = ''; A.saqla(); ch();
    }
  });

  // faollashtirishdan oldingi tekshiruvlar (kirim modulidan chaqiriladi; asl «04.2» 12:00–12:08, «04.1» 24:57–25:15).
  // Avval oddiy «Уведомление об активации» oynasi (admin-kirim.js) ochiladi; tekshirilmagan kod bo'lsa — unga «У вас не проверены «N» кода маркировки…» va «Вы согласны?» qo'shiladi;
  // «Подтвердить»: belgisiz → «В документе есть товары с непроверенными маркировками.»; imzolanmagan ЭДО → «generalErrors - Please sign document from Didox and try again».
  AdminSim.kirimTekshir = (A, k, davom) => {
    const e = A.D.edo.find(x => x.id === k.edo);
    const M = markHisob(k);
    davom();
    const f = A.aktForma; if (!f || !f.ok) return;
    let b = null;
    if (M.n) {
      const t = A.h('div', null, `<div style="text-align:left;font-size:13px;line-height:1.45;margin:0 0 10px">У вас не проверены «${M.n}» кода маркировки — они могут отличаться от фактических.</div>`);
      b = A.belgi('Вы согласны?', false); b.style.cssText += ';justify-content:flex-start;margin:0 0 14px;color:#6B7280';
      t.appendChild(b);
      const sel = f.sel; sel.parentNode.insertBefore(t, sel); sel.style.textAlign = 'left';
      { const o = f.sel.inp.querySelector('option[value="f2"]') || f.sel.inp.querySelector('option[value="tt"]'); if (o) { f.sel.inp.value = o.value; f.sel.inp.onchange && f.sel.inp.onchange(); } } // asl 12:00: «Торговая точка»
      A.aktForma.belgi = b;
    }
    const asl = f.ok.onclick;
    f.ok.onclick = ev => {
      if (e && e.holat !== 'Подписан') { f.el.closest('.ov').remove(); (AdminSim.ogohXabar ? AdminSim.ogohXabar(A, 'generalErrors - Please sign document from Didox and try again') : A.xabar('generalErrors - Please sign document from Didox and try again', 'w')); return; }
      if (b && !b.inp.checked) { (AdminSim.ogohXabar ? AdminSim.ogohXabar(A, 'В документе есть товары с непроверенными маркировками.') : A.xabar('В документе есть товары с непроверенными маркировками.', 'w')); return; }
      return asl(ev);
    };
  };
})();
