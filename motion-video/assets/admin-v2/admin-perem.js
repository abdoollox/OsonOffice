// Admin simulyatsiyasi — «Исходящее / Входящее перемещение»: ro'yxatlar, «Перемещение | Новый», «Подбор товаров», hujjat, tekshiruv
// («Проверка исходящего/входящего документа»), faollashtirish, klonlash, «Печать» → «Сборочный лист». Qoidalar: oson-kassa-kurs/admin/qismlar/A.md → 05-06.
// Ko'rinish — asl «5-6. Исходящее & Входящее перемещение» kadrlari (00:28 ro'yxat, 03:11 Подбор, 05:11 hujjat, 05:16 aktivatsiya, 05:51 Печать, 06:06 Сборочный лист,
// 08:04 kiruvchi, 08:52 «Создать перемещение», 10:40 xato, 10:46 tekshiruv, 14:04 partiya, 16:28 filtr, 17:16 tugagan, 20:22 yakun) — audit 2026-11-26.
// Qoldiq harakati: chiquvchi faollashganda manba partiyadan ayiriladi, kiruvchi faollashganda qabul qiluvchida yangi partiya paydo bo'ladi.
// Video uchun: A.pmTek = { filtrOch(bool), filtrBelgi(nom), tanla(tovar), kartochka(r) } (tekshiruv sahifasi), '.pm-dd' — «Печать» ro'yxati, '.pm-rep' — hisobot.
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(Math.abs(r)).split('.'); return (r < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const pt = (A, id) => A.D.partiyalar.find(p => p.id === id) || (A.D.tranzit || []).find(p => p.id === id) || {};
  const pNo = P => String(P.id || '').replace(/^pt/, '').split('>')[0];
  function summa(A, p, kir) {
    let x = 0, c = 0; p.qatorlar.forEach(q => { const P = pt(A, q.partiya); const k = (kir && q.donaKir != null ? q.donaKir : q.dona) / (P.qadoqdagi || 1); x += k * P.xarid; c += k * P.chakana; });
    return { xarid: x, chakana: c, qqs: x - x / 1.12, soni: p.qatorlar.length };
  }
  const tekshirildi = T => { if (!T || !T.qatorlar.length) return 0; if (T.tugadi) return 100; const n = T.qatorlar.filter(r => r.qolda).length; return Math.round(n / T.qatorlar.length * 100); };
  // tovarga qo'shimcha (nusxa ma'lumotida yo'q): mamlakat, chiqarilish shakli, ustama
  const STRANA = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Узбекистан', 'Нова Фарм': 'Узбекистан', 'Реал Фарм': 'Узбекистан', 'Хинон': 'Венгрия', 'Эгис': 'Венгрия', 'Байэр': 'Германия',
    'Берлин-Хеми': 'Германия', 'Мерк': 'Германия', 'Ипсен': 'Франция', 'Санофи': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Швейцария', 'Джонсон': 'США', 'ГСК': 'Великобритания',
    'Ядран': 'Хорватия', 'Рекитт Бенкизер': 'Великобритания' };
  const strana = t => t.strana || STRANA[t.ich] || 'Узбекистан';
  const forma = t => t.forma || (/пак\./.test(t.nom) ? 'порошок' : /сироп/.test(t.nom) ? 'сироп' : /спрей/.test(t.nom) ? 'спрей' : /капли/.test(t.nom) ? 'капли' : /фл\./.test(t.nom) ? 'порошок для инъекций' : /капс/.test(t.nom) ? 'капсулы' : 'таблетки');
  const foiz = v => dot(v, 2) + '%';
  const nats = P => P.xarid ? foiz((P.chakana / P.xarid - 1) * 100) : '';
  // «1 уп.», «15 шт.», «1 уп. 5 шт.»
  const upSht = (dona, q, nuqta = true) => { const u = Math.floor(dona / q), s = Math.round(dona - u * q), d = nuqta ? '.' : ''; return s && !u ? `${s} шт${d}` : s ? `${u} уп${d} ${s} шт${d}` : `${u} уп${d}`; };
  const upSht2 = (dona, q) => { const u = Math.floor(dona / q), s = Math.round(dona - u * q); return `${u} уп. ${s} шт.`; };

  const SV = (p, w = 16, c = 'currentColor', sw = 1.8) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IK = {
    gear: '<svg width="15" height="15" viewBox="0 0 24 24" fill="#9AA3AF"><path d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z"/><circle fill="#fff" cx="12" cy="12" r="3.3"/></svg>',
    xls: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 2h10l5 5v15H5z" fill="#5C6B8A"/><path d="M12.5 9.5l3.4 3.4-1.3 1.3-1.2-1.2V18h-1.8v-5l-1.2 1.2-1.3-1.3z" fill="#fff"/></svg>',
    prn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#1F2937"><path d="M7 3h10v4H7z"/><path d="M4 8h16a1 1 0 0 1 1 1v7h-4v-2H7v2H3V9a1 1 0 0 1 1-1z"/><path d="M8 15h8v6H8z"/></svg>',
    ref: SV('<path d="M20 11a8 8 0 0 0-14.5-4.5M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5M20 20v-4h-4"/>', 15, '#fff', 2.2),
    srch: SV('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#4B5563', 2),
    yig: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2C5BB8" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h9M3 18h18M20 9l-3 3 3 3"/></svg>',
    flt: '<svg width="16" height="16" viewBox="0 0 24 24" fill="#1F2937"><path d="M3 4h18l-7 8v7l-4 2v-9z"/></svg>',
    ok: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/></svg>',
    sozl: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M9 9v11M15 9v11"/></svg>',
    och: SV('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>', 16, '#2C5BB8', 2),
    pod: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M4 3h16v18H4z" opacity=".25"/><path d="M10 7l5 5-5 5z"/></svg>',
    tek: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2C5BB8" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M8.5 12l2.5 2.5 6-6"/></svg>',
    info: '<span class="pm-i">i</span>',
  };
  const xatoIk = '<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 2.5L23 21.5H1z" fill="#F08C2B"/><path d="M12 9v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18.2" r="1.3" fill="#fff"/></svg>';

  const CSS = `
.ad .st.pz i { border-radius:50%!important; width:17px!important; height:17px!important; background-color:#2C5BB8!important; background-size:11px 11px!important; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E")!important; }
.ad .pm-ib { display:inline-grid; place-items:center; width:28px; height:28px; border-radius:3px; cursor:pointer; }
.ad .pm-sep { width:1px; height:22px; background:#D5DAE1; }
.ad .pm-sq { display:inline-grid; place-items:center; width:28px; height:28px; border-radius:3px; background:#5B8DEF; cursor:pointer; position:relative; flex:none; }
.ad .pm-sq .pm-dt { position:absolute; right:-2px; top:-3px; width:7px; height:7px; border-radius:50%; background:#E5484D; }
.ad .pm-sq.gr { background:#22A45D; }
.ad .pm-srch { display:flex; align-items:center; height:28px; width:180px; border-bottom:1px solid #E3E7EC; gap:6px; padding:0 4px; }
.ad .pm-srch input { border:none; outline:none; flex:1; min-width:0; font-size:13px; background:transparent; }
.ad .pm-srch input::placeholder { color:#9AA3AF; }
.ad .pm-ft { display:inline-flex; align-items:center; gap:10px; height:28px; padding:0 6px; color:#1F2937; cursor:pointer; font-size:13px; }
.ad .btn.pm-txt { background:#fff; color:#1F2937; }
.ad .btn.pm-pd { padding-right:0; gap:0; } .ad .btn.pm-pd .pm-pdi { display:grid; place-items:center; width:28px; height:28px; margin-left:12px; border-left:1px solid rgba(255,255,255,.35); }
.ad .hd .pm-sub { font-size:12px; font-weight:600; color:#1F2937; margin-left:-2px; }
.ad table.g th .pm-i, .ad .pm-i { display:inline-grid; place-items:center; width:13px; height:13px; border-radius:50%; background:#6B7280; color:#fff; font-size:9px; font-weight:700; font-style:normal; margin-left:4px; vertical-align:middle; }
.ad table.g input.pm-cb { width:13px; height:13px; margin:0; accent-color:#2C5BB8; vertical-align:middle; }
.ad table.g th.pm-g { width:26px; text-align:center; }
.ad table.g td.pm-ed { position:relative; } .ad table.g td.pm-ed:before { content:''; position:absolute; left:0; top:0; border-style:solid; border-width:6px 6px 0 0; border-color:#E31B23 transparent transparent transparent; }
.ad .pm-dc { position:absolute; inset:0; display:flex; }
.ad .pm-l { width:272px; flex:none; background:#fff; margin:6px 0 6px 6px; display:flex; flex-direction:column; overflow:auto; }
.ad .pm-top { display:flex; gap:6px; padding:6px 6px 0; height:34px; flex:none; }
.ad .pm-top .btn { height:28px; justify-content:center; }
.ad .pm-crd { padding:8px 10px 10px; }
.ad .pm-crd .btn { width:100%; justify-content:center; height:28px; margin:2px 0 8px; }
.ad .pm-f { margin-bottom:8px; } .ad .pm-f label { display:block; font-size:11px; color:#374151; margin-bottom:2px; }
.ad .pm-f .v { height:30px; border:1px solid #CBD2DB; border-radius:3px; display:flex; align-items:center; padding:0 8px; font-size:12.5px; color:#111827; gap:6px; background:#fff; overflow:hidden; white-space:nowrap; }
.ad .pm-f .v.ta { height:42px; }
.ad .pm-f2 { display:flex; gap:6px; } .ad .pm-f2 > * { flex:1; min-width:0; }
.ad .pm-ap { position:absolute; left:6px; right:6px; top:6px; height:34px; display:flex; align-items:center; gap:8px; background:#fff; padding:0 6px; }
.ad .pm-yg { width:26px; height:26px; border:1px solid #9DB6E4; border-radius:3px; display:grid; place-items:center; margin-right:auto; }
.ad .pm-dd { position:absolute; z-index:30; background:#fff; box-shadow:0 6px 22px rgba(0,0,0,.22); border-radius:3px; padding:6px 0; min-width:340px; }
.ad .pm-dd div { padding:9px 14px; font-size:12.5px; color:#9AA3AF; cursor:pointer; white-space:nowrap; } .ad .pm-dd div:last-child { color:#1F2937; } .ad .pm-dd div:hover { background:#F1F3F6; }
.ad .ov.pm-rep { background:#E5E5E5; display:block; z-index:35; }
.ad .pm-rep .pm-rt { position:absolute; left:0; right:0; top:0; height:62px; background:#fff; display:flex; align-items:center; justify-content:center; gap:26px; color:#5F6368; font-size:13px; box-shadow:0 1px 3px rgba(0,0,0,.15); }
.ad .pm-rep .pm-rt span.b { border-bottom:1px solid #9AA3AF; padding:4px 26px 4px 8px; }
.ad .pm-rep .pm-pg { position:absolute; left:50%; top:86px; transform:translateX(-50%); width:800px; bottom:0; background:#fff; border:1px solid #9DB6E4; padding:22px 18px; font-family:Arial, sans-serif; color:#111; }
.ad .pm-pg .pm-sm { text-align:right; font-size:8.5px; }
.ad .pm-pg h3 { text-align:center; font-size:13.5px; margin:8px 0 22px; }
.ad .pm-pg .pm-pp { font-size:11px; margin:6px 0; } .ad .pm-pg .pm-pp span { display:inline-block; width:74px; font-size:9.5px; }
.ad .pm-pg table { width:100%; border-collapse:collapse; font-size:11px; margin-top:12px; }
.ad .pm-pg th, .ad .pm-pg td { border:1px solid #333; padding:3px 3px; vertical-align:middle; } .ad .pm-pg th { text-align:left; font-weight:700; }
.ad .pm-pg td.n { text-align:right; } .ad .pm-pg td.c { text-align:center; }
.ad .pm-pg .pm-sum { display:flex; justify-content:flex-end; gap:140px; font-weight:700; font-size:11.5px; margin-top:8px; padding-right:4px; }
.ad .tst div.pm-tw { gap:10px; white-space:nowrap; max-width:none; padding:10px 12px 10px 14px; font-size:12px; color:#1F2937; }
.ad .tst div.pm-tw .pm-x { margin-left:16px; color:#6B7280; cursor:pointer; font-size:16px; line-height:1; }
.ad .md.pm-km .mh { justify-content:flex-end; height:52px; padding:12px 16px 0; } .ad .md.pm-km .mh span:first-child { display:none; } .ad .md.pm-km .mh .x { width:30px; height:30px; border-color:#6B7280; }
.ad .md.pm-km .mb { padding:4px 18px 4px; font-size:11.5px; line-height:1.45; color:#374151; }
.ad .md.pm-km .mb b { color:#111827; } .ad .pm-km .pm-in { padding-left:9px; }
.ad .pm-km .pm-q { display:flex; align-items:flex-end; gap:6px; margin-top:16px; } .ad .pm-km .pm-q > div { flex:1; }
.ad .pm-km .pm-q label { display:block; font-size:11.5px; color:#374151; margin-bottom:3px; }
.ad .pm-km .pm-fl { position:relative; height:31px; border:1px solid #C9CED6; border-radius:3px; } .ad .pm-km .pm-fl.on { border:2px solid #2C5BB8; }
.ad .pm-km .pm-fl i { position:absolute; left:6px; top:-7px; background:#fff; padding:0 2px; font-size:9px; font-style:normal; color:#6B7280; }
.ad .pm-km .pm-fl input { width:100%; height:100%; border:none; outline:none; text-align:right; padding:0 8px; font-size:13px; background:transparent; }
.ad .pm-km .pm-q > div.pm-pl { flex:none; color:#9AA3AF; padding-bottom:8px; }
.ad .pm-km .pm-ro { height:31px; border:1px solid #C9CED6; border-radius:3px; display:flex; align-items:center; padding:0 10px; color:#9AA3AF; font-size:13px; }
.ad .md.pm-km .mf { padding:14px 18px 6px; } .ad .md.pm-km .mf .btn { min-width:118px; height:28px; flex:none !important; }
.ad .pm-km .pm-iz { font-size:11px; color:#4B5563; padding:8px 18px 18px; }
.ad .md.pm-yk .mh { height:56px; padding:10px 18px 0; font-size:15px; } .ad .md.pm-yk .mh .x { width:30px; height:30px; border-color:#6B7280; }
.ad .md.pm-yk .mb { padding:6px 18px 4px; font-size:12.5px; color:#1F2937; } .ad .md.pm-yk .mf .btn { min-width:180px; height:28px; flex:none !important; }
.ad .md.pm-yk .rad { align-items:flex-start; color:#4B5563; font-size:12.5px; } .ad .md.pm-yk .rad input { width:16px; height:16px; margin-top:1px; }
.ad .pm-tk { position:absolute; top:6px; bottom:6px; background:#fff; box-shadow:0 0 0 1px #D9DEE5; }
.ad .pm-tkd { position:absolute; top:6px; bottom:6px; width:8px; background:#E4E8EE; }
.ad table.g tr.pm-iz td:not(.kbg):not(.gbg):not(.ybg):not(.bbg):not(.pbg) { background:#FFF1B8; }
.ad table.g tr.pm-ne td:not(.kbg):not(.gbg):not(.ybg):not(.bbg):not(.pbg) { background:#FBDADA; }
.ad .pm-new .fld select { background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 0h10L5 6z' fill='%23555'/%3E%3C/svg%3E") right 10px center/9px 6px no-repeat; padding-right:26px; }
.ad .pm-new .pm-dw { position:relative; } .ad .pm-new .pm-dw input { border-color:#2C5BB8; }
.ad .pm-new .pm-dx { position:absolute; right:32px; bottom:7px; width:16px; height:16px; border-radius:50%; background:#2C5BB8; color:#fff; font-size:11px; line-height:16px; text-align:center; font-weight:700; }
.ad .pm-tk .tb { inset:42px 0 0 0; }
.ad .pm-tk table.g { width:max-content; min-width:100%; }
.ad .pm-tk table.g th { height:34px; white-space:normal; }
.ad table.g tr.pm-ok td:not(.kbg):not(.gbg):not(.ybg):not(.bbg):not(.pbg) { background:#DDF3D6; }
.ad .pm-fb { width:112px; height:30px; border:1px solid #C9CED6; border-radius:3px; display:flex; align-items:center; padding:0 8px; font-size:13px; color:#1F2937; cursor:pointer; position:relative; }
.ad .pm-fb:after { content:''; position:absolute; right:9px; top:13px; border:4.5px solid transparent; border-top:5px solid #555; }
.ad .pm-fl2 { position:absolute; left:0; top:0; width:120px; background:#fff; box-shadow:0 6px 22px rgba(0,0,0,.22); border-radius:3px; z-index:5; padding:4px 0; display:none; }
.ad .pm-fl2.op { display:block; }
.ad .pm-fl2 > div { height:33px; display:flex; align-items:center; justify-content:space-between; padding:0 12px; font-size:11px; color:#1F2937; cursor:pointer; }
.ad .pm-fl2 > div:first-child { color:#2C5BB8; font-size:12px; }
.ad .pm-fl2 b { width:14px; height:14px; border:1.5px solid #374151; border-radius:2px; display:grid; place-items:center; font-size:10px; font-weight:700; }
.ad .pm-th { padding:4px 8px 0; font-size:12.5px; line-height:1.45; color:#111827; height:40px; position:relative; }
.ad .pm-th .pm-sq { position:absolute; right:6px; top:6px; }
.ad .pm-tk a[data-v] { color:#2C5BB8; cursor:pointer; }
`;
  const st = document.createElement('style'); st.textContent = CSS; (document.head || document.documentElement).appendChild(st);

  // holat belgisi (asl): Редактируется — kulrang hujjat, Отправленный — to'q sariq o'q, Активированный — yashil ✓, Проверка завершена — ko'k ✓
  const HC = { 'Редактируется': 'ed', 'Активированный': 'ak', 'Отправленный': 'ot', 'Процесс проверки': 'pr', 'Проверка завершена': 'pz' };
  const belgi = (A, s, matn) => `<span class="st ${HC[s] || 'ed'}"><i></i>${matn ? A.esc(s) : ''}</span>`;

  // jadval o'rami: ☐ ustuni, ⚙, o'z jami qatori (ustunda j: rows => matn)
  function jad(A, o) {
    const ust = (o.cb ? [{ n: '', nh: '<input type="checkbox" class="pm-cb">', k: () => '<input type="checkbox" class="pm-cb">', w: 24 }] : []).concat(o.ustunlar);
    const tb = A.jadval(Object.assign({}, o, { jami: false, ustunlar: ust }));
    const post = rows => {
      const t = tb.querySelector('table.g'); const th = t.querySelectorAll('thead th');
      if (o.gear !== false) { const l = th[th.length - 1]; l.innerHTML = IK.gear; l.classList.add('pm-g'); }
      if (o.jami && rows.length) {
        const tr = document.createElement('tr'); tr.className = 'jm';
        tr.innerHTML = [...th].map((x, j) => { if (!j) return `<td class="n">${rows.length}</td>`; const u = ust[j - 1]; const v = u && u.j ? u.j(rows) : ''; return `<td class="${u && /n/.test(u.o || '') ? 'n' : ''}">${v}</td>`; }).join('');
        t.querySelector('tbody').appendChild(tr);
      }
      if (o.post) o.post(tb, rows);
    };
    const q0 = tb.qayta; tb.qayta = r => { q0(r); post(r); }; post(o.qatorlar);
    return tb;
  }
  const yig = (rows, f, d = 2) => dot(rows.reduce((s, r) => s + (f(r) || 0), 0), d);
  const qidir = (fn, ph = 'Поиск (F2)') => { const s = document.createElement('label'); s.className = 'pm-srch'; s.innerHTML = `<input placeholder="${ph}">${IK.srch}`; const i = s.querySelector('input'); i.oninput = () => fn && fn(i.value.trim().toLowerCase()); s.inp = i; return s; };
  const ib = (A, html, fn, cls = 'pm-ib') => { const e = A.h('span', cls, html); if (fn) e.onclick = fn; return e; };
  const refT = A => ib(A, IK.ref, () => { A.yangila(); A.xabar('Обновлено'); }, 'pm-sq');
  const filtrT = A => { const e = A.h('span', 'pm-ft', 'Фильтр'); e.onclick = () => A.xabar('Фильтр', 'w'); return [e, ib(A, IK.flt, () => A.xabar('Фильтр', 'w'))]; };
  // asl ogohlantirish (yuqori markaz, to'q sariq ⚠, ×)
  function ogoh(A, matn) {
    const c = A.app.querySelector('.tst'); c.innerHTML = '';
    const t = A.h('div', 'pm-tw', `${xatoIk}<span>${A.esc(matn)}</span><span class="pm-x">✕</span>`); t.querySelector('.pm-x').onclick = () => t.remove();
    c.appendChild(t); setTimeout(() => t.remove(), 3200); return t;
  }
  // «Уведомление об …» uslubi boshqa sarlavhali oynaga ham («Создать перемещение из текущего документа?»)
  function ogStil(m, tt) {
    m.el.classList.add('og-wrap'); m.el.parentNode.classList.add('og-ov'); m.el.style.width = '380px';
    const top = document.createElement('div'); top.innerHTML = '<div class="og-i">!</div><div class="og-t"></div>'; top.querySelector('.og-t').textContent = tt; m.mb.prepend(...top.childNodes);
    const mf = m.el.querySelector('.mf'); if (mf) { mf.classList.add('og-f'); mf.querySelectorAll('.btn').forEach(b => { b.className = 'btn ' + (/^(Отменить|Нет)$/.test(b.textContent.trim()) ? 'og-no' : 'og-ok'); b.style.flex = ''; }); }
    m.mb.style.textAlign = 'left';
  }

  // yaratish (kirimdan avtomatik ham shu orqali)
  function peremYarat(A, o) {
    const { D } = A;
    const g = A.filial(o.ga), d = A.filial(o.dan);
    const p = { id: 'm' + (++D.sanoq.perem) + '_' + Date.now() % 10000, raqam: D.sanoq.perem, sana: o.sana || D.bugun, dan: o.dan, ga: o.ga, izoh: o.izoh || '',
      tekChiq: o.tekChiq ?? !!d.tekChiq, tekKir: o.tekKir ?? !!g.tekKir, holatChiq: 'Редактируется', holatKir: '', qatorlar: o.qatorlar || [], tek: null, tekKirM: null,
      yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
    D.peremesheniyalar.push(p);
    return p;
  }
  // chiquvchini faollashtirish (+ ixtiyoriy kiruvchini ham)
  function peremAktiv(A, p, kiruvchiHam) {
    const { D } = A;
    D.tranzit = D.tranzit || [];
    p.qatorlar = p.qatorlar.filter(q => q.dona > 0);
    p.qatorlar.forEach(q => {
      const P = D.partiyalar.find(x => x.id === q.partiya); if (!P) return;
      const dona = Math.min(q.dona, P.dona); P.dona -= dona; q.dona = dona;
      const T = Object.assign({}, P, { id: P.id + '>' + p.id, filial: p.ga, dona, manba: P.id, perem: p.id }); D.tranzit.push(T); q.tPartiya = T.id;
    });
    p.holatChiq = 'Активированный'; p.holatKir = 'Отправленный';
    if (kiruvchiHam) kirAktiv(A, p);
  }
  function kirAktiv(A, p) {
    const { D } = A;
    p.qatorlar.forEach(q => {
      const T = (D.tranzit || []).find(x => x.id === q.tPartiya); if (!T) return;
      const dona = q.donaKir != null ? q.donaKir : T.dona;
      const bor = D.partiyalar.find(x => x.filial === p.ga && x.tovar === T.tovar && x.kirim === T.kirim && x.seriya === T.seriya && x.chakana === T.chakana);
      if (bor) bor.dona += dona; else D.partiyalar.push(Object.assign({}, T, { id: 'pt' + (++D.sanoq.partiya), filial: p.ga, dona }));
      D.tranzit = D.tranzit.filter(x => x !== T);
    });
    p.holatKir = 'Активированный';
  }
  AdminSim.peremYarat = peremYarat; AdminSim.peremAktiv = peremAktiv;

  // hujjat qatorlari — pastki «В документе» paneli va hujjat jadvali uchun ustunlar
  function qatorUstKir(A, p) {
    const P = q => pt(A, q.partiya), t = q => A.tovar(P(q).tovar), dn = q => q.donaKir != null ? q.donaKir : q.dona, sv = () => A.sanaVaqt(p.yaratildi);
    return [{ n: 'Наименование', k: q => A.esc(t(q).nom), w: 230 }, { n: 'Серия', k: q => P(q).seriya, w: 100 },
      { n: 'Кол-во', k: q => A.fmtq(dn(q) / P(q).qadoqdagi), o: 'n', w: 90, j: r => A.fmtq(r.reduce((s, q) => s + dn(q) / P(q).qadoqdagi, 0)) },
      { n: 'Покупная цена', k: q => dot(P(q).xarid), o: 'n', w: 80 }, { n: 'Штрих-код', k: q => t(q).shtrix || '', w: 110 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 150 },
      { n: 'Розничная цена', k: q => dot(P(q).chakana), o: 'n', w: 80 }, { n: 'Срок годности', k: q => A.sana(P(q).muddat), w: 75 }, { n: 'НДС ставка', k: () => 12, o: 'n', w: 45 },
      { n: 'Условия хранения', k: q => P(q).sharoit || '', w: 90 }, { n: 'Дата создания', k: sv, w: 100 }, { n: 'Кем создан', k: () => 'apteka', w: 78 }, { n: 'Дата изменения', k: sv, w: 100 },
      { n: 'Кем изменен', k: () => 'apteka', w: 90 }, { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 170 }];
  }
  function qatorUstChiq(A, p) {
    const P = q => pt(A, q.partiya), t = q => A.tovar(P(q).tovar), k = q => q.dona / P(q).qadoqdagi;
    return [{ n: 'Наименование', k: q => A.esc(t(q).nom), w: 220 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 150 }, { n: 'Страна', k: q => strana(t(q)), w: 70 },
      { n: 'Кол-во', k: q => A.fmtq(k(q)), o: 'n', w: 85, j: r => A.fmtq(r.reduce((s, q) => s + k(q), 0)) }, { n: 'Кол-во', k: q => upSht(q.dona, P(q).qadoqdagi), o: 'n x', w: 62 },
      { n: 'Кол-во в упаковке', k: q => P(q).qadoqdagi, o: 'n x', w: 90 }, { n: 'Покупная цена', k: q => dot(P(q).xarid), o: 'n', w: 80 },
      { n: 'Наценка', k: q => nats(P(q)), o: 'n', w: 60, j: r => { const x = r.reduce((s, q) => s + k(q) * P(q).xarid, 0), c = r.reduce((s, q) => s + k(q) * P(q).chakana, 0); return x ? foiz((c / x - 1) * 100) : ''; } },
      { n: 'Розничная цена', k: q => dot(P(q).chakana), o: 'n', w: 80 }, { n: 'Сумма покупная', k: q => dot(k(q) * P(q).xarid), o: 'n', w: 90, j: r => yig(r, q => k(q) * P(q).xarid) },
      { n: 'Сумма розничная', k: q => dot(k(q) * P(q).chakana), o: 'n', w: 90, j: r => yig(r, q => k(q) * P(q).chakana) }, { n: 'Срок годности', k: q => A.sana(P(q).muddat), w: 75 },
      { n: 'Серия', k: q => P(q).seriya, w: 75 }, { n: 'НДС ставка', k: () => 12, o: 'n', w: 45 }, { n: 'Условия хранения', k: q => P(q).sharoit || '', w: 90 },
      { n: 'Место хранения', k: q => A.esc(P(q).joy || ''), w: 110 }, { n: 'Дата создания', k: () => A.sanaVaqt(p.yaratildi), w: 110 }];
  }
  // ro'yxatning pastki paneli (asl 00:28): tanlangan hujjat tovarlari
  function pastUst(A, p) {
    const P = q => pt(A, q.partiya), t = q => A.tovar(P(q).tovar), k = q => q.dona / P(q).qadoqdagi, sv = () => A.sanaVaqt(p.yaratildi);
    return [{ n: 'Наименование', k: q => A.esc(t(q).nom), w: 220 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 150 }, { n: 'Страна', k: q => strana(t(q)), w: 60 },
      { n: 'Кол-во', k: q => A.fmtq(k(q)), o: 'n', w: 85, j: r => A.fmtq(r.reduce((s, q) => s + k(q), 0)) }, { n: 'Покупная цена', k: q => dot(P(q).xarid), o: 'n', w: 75 },
      { n: 'Наценка', k: q => nats(P(q)), o: 'n', w: 60, j: r => { const x = r.reduce((s, q) => s + k(q) * P(q).xarid, 0), c = r.reduce((s, q) => s + k(q) * P(q).chakana, 0); return x ? foiz((c / x - 1) * 100) : ''; } },
      { n: 'Розничная цена', k: q => dot(P(q).chakana), o: 'n', w: 75 }, { n: 'Сумма покупная', k: q => dot(k(q) * P(q).xarid), o: 'n', w: 85, j: r => yig(r, q => k(q) * P(q).xarid) },
      { n: 'Сумма розничная', k: q => dot(k(q) * P(q).chakana), o: 'n', w: 85, j: r => yig(r, q => k(q) * P(q).chakana) }, { n: 'Срок годности', k: q => A.sana(P(q).muddat), w: 75 },
      { n: 'Серия', k: q => P(q).seriya, w: 70 }, { n: 'НДС ставка', k: () => 12, o: 'n', w: 40 }, { n: 'Условия хранения', k: q => P(q).sharoit || '', w: 85 },
      { n: 'Дата создания', k: sv, w: 95 }, { n: 'Кем создан', k: () => 'apteka', w: 60 }, { n: 'Дата изменения', k: sv, w: 95 }, { n: 'Кем изменен', k: () => 'apteka', w: 60 },
      { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 120 }];
  }

  // ======================= RO'YXATLAR (asl 00:28 — chiquvchi, 07:49 — kiruvchi) =======================
  function royxatSahifa(A, bd, kir, holat) {
    const { D, h } = A;
    let q = '';
    const holatOf = p => kir ? p.holatKir : p.holatChiq;
    const royxat = () => D.peremesheniyalar.filter(p => (!kir || p.holatChiq === 'Активированный') && (!holat || holatOf(p) === holat) && (!q || String(p.raqam).includes(q) || (p.izoh || '').toLowerCase().includes(q))).slice().reverse();
    let tanl = royxat()[0] || null;
    const S = p => summa(A, p, kir);
    const vaqt = p => A.sanaVaqt(p.ozgardi || p.yaratildi);
    const ust = [{ n: 'Статус', k: p => belgi(A, holatOf(p)), w: 40 }, { n: 'Док. номер', k: p => p.raqam, o: 'n', w: 64 }, { n: 'Дата', k: p => A.sana(p.sana), w: 74 },
      { n: 'Из филиала', k: p => A.esc(A.filial(p.dan).nom), w: 240 }, { n: 'В филиал', k: p => A.esc(A.filial(p.ga).nom), w: 190 },
      { n: 'Получено в торговой точке', k: p => p.holatKir === 'Активированный' && A.filial(p.ga).tur === 'ТТ' ? A.sanaVaqt(p.ozgardi || p.yaratildi) : '', w: 96 },
      { n: 'Сумма покупная', k: p => dot(S(p).xarid), o: 'n', w: 90, j: r => yig(r, p => S(p).xarid) }, { n: 'Сумма розничная', k: p => dot(S(p).chakana), o: 'n', w: 90, j: r => yig(r, p => S(p).chakana) }]
      .concat(kir ? [] : [{ n: 'Сумма НДС', k: p => dot(S(p).qqs), o: 'n', w: 66, j: r => yig(r, p => S(p).qqs) }])
      .concat([{ n: 'Кол-во позиций', k: p => p.qatorlar.length, o: 'n', w: 82, j: r => r.reduce((s, p) => s + p.qatorlar.length, 0) }, { n: 'Примечание', k: p => A.esc(p.izoh), w: 150 },
        { n: 'Дата создания', k: p => A.sanaVaqt(p.yaratildi), w: 100 }, { n: 'Кем создан', k: () => 'apteka', w: 120 }, { n: 'Дата изменения', k: vaqt, w: 100 }, { n: 'Кем изменен', k: () => 'apteka', w: 120 },
        { n: '', k: () => A.PEN, w: 30 }]);
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const och = p => A.och(kir ? 'peremKir' : 'perem', p.id);
    const tb = jad(A, { cb: true, jami: true, gear: false, ustunlar: ust, qatorlar: royxat(), tanlangan: p => p === tanl, onRow: p => { if (tanl === p) return och(p); tanl = p; tb.qayta(royxat()); pastChiz(); },
      ichki: (tr, p) => { tr.ondblclick = () => och(p); tr.querySelector('.pen').onclick = () => och(p); },
      post: t => { const th = t.querySelectorAll('thead th'); th[th.length - 1].innerHTML = IK.gear; th[th.length - 1].classList.add('pm-g'); } });
    tepa.appendChild(tb);
    function pastChiz() {
      past.innerHTML = `<div style="position:absolute;left:6px;right:6px;top:0;height:22px;font-weight:600;font-size:12px;padding:3px 8px;background:#fff;display:flex;align-items:center;gap:8px">${SV('<path d="M6 9l6 6 6-6"/>', 12, '#4B5563', 2.4)}В документе</div>`;
      past.appendChild(jad(A, { jami: true, inset: '22px 6px 6px 6px', ustunlar: pastUst(A, tanl || {}), qatorlar: tanl ? tanl.qatorlar : [] }));
    }
    pastChiz();
    const tg = [];
    if (!kir) tg.push(A.tugma('Создать', '', () => yangi(A), true));
    tg.push(A.yangilaTugma(), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL', 'w')), ib(A, IK.xls), A.h('span', 'pm-sep'), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(royxat()); }));
    A.sarlavha(kir ? 'Входящее перемещение' : 'Исходящее перемещение', { qm: true, tugmalar: tg });
  }
  AdminSim.sahifa('ishod', (A, bd, holat) => royxatSahifa(A, bd, false, holat));
  AdminSim.sahifa('vhod', (A, bd, holat) => royxatSahifa(A, bd, true, holat));

  // ======================= YANGI (asl 02:31) =======================
  function yangi(A) {
    const { D, h } = A;
    const t = h('div');
    const fil = D.filiallar.map(f => [f.id, A.filNom(f.id)]);
    const sana = A.maydon('Дата документа', 'date', D.bugun), dan = A.maydon('Из филиала', 'select', 'f0', { variantlar: fil }), ga = A.maydon('В филиал', 'select', 'f2', { variantlar: fil });
    sana.style.width = '170px'; sana.classList.add('pm-dw'); sana.appendChild(h('span', 'pm-dx', '×'));
    const izoh = A.maydon('Примечание', 'text', '');
    const b1 = A.belgi('Требуется проверка исходящего перемещения', false), b2 = A.belgi('Требуется проверка входящего перемещения', false);
    const r = h('div', 'row'); r.append(dan, ga);
    t.append(sana, r, izoh, b1, b2);
    const filOz = () => { b1.inp.checked = !!A.filial(dan.inp.value).tekChiq; b2.inp.checked = !!A.filial(ga.inp.value).tekKir; };
    dan.inp.onchange = ga.inp.onchange = filOz; filOz();
    const m = A.modal('Перемещение | Новый', t, { w: 560, tugmalar: [['Сохранить', '', () => {
      if (dan.inp.value === ga.inp.value) { ga.xato('Филиалы должны отличаться'); return false; }
      const p = peremYarat(A, { sana: sana.inp.value, dan: dan.inp.value, ga: ga.inp.value, izoh: izoh.inp.value, tekChiq: b1.inp.checked, tekKir: b2.inp.checked });
      A.saqla(); A.xabar('Успешно'); A.och('peremPodbor', p.id);
    }]] });
    m.el.classList.add('pm-new'); m.el.querySelector('.mh span').innerHTML = 'Перемещение <span style="color:#1F2937;font-size:12px">| Новый</span>';
  }

  // ======================= ПОДБОР ТОВАРОВ (asl 03:11, 05:01) =======================
  AdminSim.sahifa('peremPodbor', (A, bd, id) => {
    const { D, h } = A; const p = D.peremesheniyalar.find(x => x.id === id); if (!p) return A.och('ishod');
    A.toliq(true);
    let tab = 'Все', q = '';
    A.sarlavha('Исходящее перемещение', { orqaga: () => A.och('perem', p.id) });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('afterend', '<span class="pm-sub">| Подбор товаров</span>');
    const ap = h('div', null, null, 'position:absolute;left:6px;right:6px;top:6px;height:38px;background:#fff;display:flex;align-items:center;gap:10px;padding:0 8px');
    const tabs = h('div', null, null, 'display:flex;gap:6px;margin-right:auto;font-size:13px');
    const tabSt = on => 'cursor:pointer;padding:10px 12px;color:' + (on ? '#1F2937;border-bottom:2px solid #2C5BB8' : '#6B7280;border-bottom:2px solid transparent');
    ['Все', 'В документе', 'Не в документе'].forEach(n => { const s = h('span', null, n, tabSt(n === tab)); s.onclick = () => { tab = n; [...tabs.children].forEach(x => x.style.cssText = tabSt(x === s)); tb.qayta(royxat()); }; tabs.appendChild(s); });
    ap.append(tabs, A.tugma('Переместить все', 'lt', () => { royxat().forEach(P => setQ(P, P.dona)); A.saqla(); tb.qayta(royxat()); }), qidir(v => { q = v; tb.qayta(royxat()); }), refT(A), ...filtrT(A));
    bd.appendChild(ap);
    const manba = () => D.partiyalar.filter(P => P.filial === p.dan && P.dona > 0);
    const qd = P => (p.qatorlar.find(x => x.partiya === P.id) || {}).dona || 0;
    const qol = P => P.dona - qd(P);
    const royxat = () => manba().filter(P => (tab === 'Все' || (tab === 'В документе') === (qd(P) > 0)) && (!q || A.tovar(P.tovar).nom.toLowerCase().includes(q)))
      .sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru'));
    function setQ(P, dona) {
      dona = Math.max(0, Math.min(P.dona, Math.round(dona)));
      const r = p.qatorlar.find(x => x.partiya === P.id);
      if (dona <= 0) p.qatorlar = p.qatorlar.filter(x => x !== r); else if (r) r.dona = dona; else p.qatorlar.push({ partiya: P.id, dona });
    }
    const ostF = P => A.qoldiq(P.tovar, p.ga);
    const ARR = SV('<path d="M4 12h15M13 6l6 6-6 6"/>', 13, '#1F2937', 2.2);
    const tb = jad(A, { jami: true, inset: '50px 6px 6px 6px', qatorlar: royxat(), post: t => { t.querySelector('table.g').style.width = 'max-content'; }, ustunlar: [
      { n: 'Наименование', nh: 'Наименование<span style="float:right;color:#1F2937">↑<sup>1</sup></span>', k: P => A.esc(A.tovar(P.tovar).nom), w: 220 }, { n: 'Производитель', k: P => A.esc(A.tovar(P.tovar).ich), w: 140 },
      { n: 'Страна', k: P => strana(A.tovar(P.tovar)), w: 80 }, { n: 'Партия', k: P => pNo(P), o: 'n', w: 42 },
      { n: 'Доступно', k: P => `<span data-all style="cursor:pointer">${A.fmtq(qol(P) / P.qadoqdagi)} ${ARR}</span>`, o: 'n', w: 62, cls: () => 'gbg', j: r => A.fmtq(r.reduce((s, P) => s + qol(P) / P.qadoqdagi, 0)) },
      { n: 'Доступно', k: P => upSht(qol(P), P.qadoqdagi, false), o: 'n x', w: 66, cls: () => 'gbg' },
      { n: 'К перемещению', k: P => `<input class="ci" data-u value="${A.fmtq(Math.floor(qd(P) / P.qadoqdagi))}">`, w: 80, cls: P => 'ybg' + (qd(P) >= P.qadoqdagi ? ' pm-ed' : '') },
      { n: 'К перемещению (шт)', k: P => P.qadoqdagi > 1 ? `<input class="ci" data-s value="${qd(P) % P.qadoqdagi}">` : '', w: 96, cls: P => P.qadoqdagi > 1 ? 'ybg' + (qd(P) % P.qadoqdagi ? ' pm-ed' : '') : '' },
      { n: 'Остаток в филиале', nh: 'Остаток в филиале' + IK.info, k: P => A.fmtq(ostF(P) / P.qadoqdagi), o: 'n', w: 136 },
      { n: 'Остаток в филиале', nh: 'Остаток в филиале' + IK.info, k: P => ostF(P) ? upSht(ostF(P), P.qadoqdagi, false) : '', o: 'n x', w: 108 },
      { n: 'Кол-во в упаковке', k: P => P.qadoqdagi, o: 'n x', w: 86, cls: () => 'kbg' }, { n: 'Срок годности', k: P => A.sana(P.muddat), w: 70 }, { n: 'Серия', k: P => P.seriya, w: 86 },
      { n: 'Покупная цена', k: P => dot(P.xarid), o: 'n', w: 74 }, { n: 'Наценка', k: P => nats(P), o: 'n', w: 54, j: r => { const x = r.reduce((s, P) => s + qd(P) / P.qadoqdagi * P.xarid, 0), c = r.reduce((s, P) => s + qd(P) / P.qadoqdagi * P.chakana, 0); return x ? foiz((c / x - 1) * 100) : foiz(r.reduce((s, P) => s + (P.chakana / P.xarid - 1) * 100, 0) / (r.length || 1)); } },
      { n: 'Розничная цена', k: P => dot(P.chakana), o: 'n', w: 74 }, { n: 'Сумма покупная', k: P => dot(qd(P) / P.qadoqdagi * P.xarid), o: 'n', w: 86, j: r => yig(r, P => qd(P) / P.qadoqdagi * P.xarid) },
      { n: 'Сумма розничная', k: P => dot(qd(P) / P.qadoqdagi * P.chakana), o: 'n', w: 86, j: r => yig(r, P => qd(P) / P.qadoqdagi * P.chakana) },
      { n: 'НДС ставка', k: () => 12, o: 'n', w: 40 }, { n: 'Форма выпуска', k: P => forma(A.tovar(P.tovar)), w: 90 }, { n: '', k: () => '', w: 26 }],
      ichki: (tr, P) => {
        const u = tr.querySelector('[data-u]'), s = tr.querySelector('[data-s]');
        const yoz = () => { const uv = num(u.value); setQ(P, Math.round(uv * P.qadoqdagi) + (s ? num(s.value) : 0)); A.saqla(); tb.qayta(royxat()); };
        u.onchange = yoz; if (s) s.onchange = yoz;
        [u, s].forEach(x => x && (x.onkeydown = e => { if (e.key === 'Enter') { x.blur(); } }));
        tr.querySelector('[data-all]').onclick = () => { setQ(P, P.dona); A.saqla(); tb.qayta(royxat()); };
      } });
    bd.appendChild(tb);
  });

  // ======================= HUJJAT (asl 05:11 chiquvchi, 08:04 kiruvchi, 10:40 / 17:16 tekshiruv bilan) =======================
  function hujjat(A, bd, id, kir) {
    const { D, h } = A; const p = D.peremesheniyalar.find(x => x.id === id); if (!p) return A.och(kir ? 'vhod' : 'ishod');
    A.toliq(true); A.app.querySelectorAll('.pm-dd').forEach(e => e.remove());
    const holat = kir ? p.holatKir : p.holatChiq;
    const akt = holat === 'Активированный';
    const tekKerak = kir ? p.tekKir : p.tekChiq;
    const T = kir ? p.tekKirM : p.tek;
    const tugadi = !!(T && T.tugadi);
    const S = summa(A, p, kir);
    // sarlavha: chiquvchi — Экспорт EXCEL | Печать | Клонировать документ | Удалить; kiruvchi — Экспорт EXCEL | Создать перемещение (qizil)
    const tg = [A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL', 'w')), ib(A, IK.xls)];
    if (kir) tg.push(A.tugma('Создать перемещение', 'rd', klonKir));
    else {
      const pb = A.tugma('Печать', 'gh', e => { e && e.stopPropagation && e.stopPropagation(); pechatMenu(pb); });
      tg.push(A.h('span', 'pm-sep'), pb, ib(A, IK.prn), A.tugma('Клонировать документ', '', klon));
      if (!akt && !tugadi) tg.push(A.tugma('Удалить', 'rd', () => AdminSim.ochirOyna(A, () => { D.peremesheniyalar = D.peremesheniyalar.filter(x => x !== p); A.saqla(); A.och('ishod'); })));
    }
    A.sarlavha(kir ? 'Входящее перемещение' : 'Исходящее перемещение', { orqaga: () => A.och(kir ? 'vhod' : 'ishod'), tugmalar: tg });
    const dc = h('div', 'pm-dc'); bd.appendChild(dc);
    const lft = h('div', 'pm-l');
    const top = h('div', 'pm-top');
    if (!akt) {
      const b = A.tugma('Активировать', '', aktiv); b.style.flex = '1'; top.appendChild(b);
      if (!kir) { const e = A.tugma('Редактировать', 'pm-txt', () => { if (!T) A.och('peremPodbor', p.id); }); e.style.flex = '1'; top.appendChild(e); }
    }
    lft.appendChild(top);
    const crd = h('div', 'pm-crd crd'); crd.style.cssText = 'width:auto;margin:0;overflow:visible';
    if (tekKerak && !akt) crd.appendChild(tugadi ? A.tugma('Отменить проверку', 'rd', bekorTek) : A.tugma('Начать проверку', '', () => A.och('peremTek', p.id + (kir ? '|k' : ''))));
    const f = (l, v, o = {}) => `<div class="pm-f fld"${o.w ? ` style="width:${o.w}"` : ''}><label>${l}</label><div class="v${o.ta ? ' ta' : ''}">${v}</div></div>`;
    const prov = tekKerak ? `<div class="pm-f fld"><label>Проверено</label><div style="display:flex;gap:8px"><div class="v" style="flex:1">${IK.tek}${tekshirildi(T)}%</div>${tugadi ? `<span class="v pm-ob" style="width:48px;justify-content:center;cursor:pointer">${IK.och}</span>` : ''}</div></div>` : '';
    crd.insertAdjacentHTML('beforeend', f('Статус', belgi(A, holat || 'Редактируется', true)) + prov + f('Из филиала', A.esc(A.filial(p.dan).nom)) + f('В филиал', A.esc(A.filial(p.ga).nom))
      + `<div class="pm-f2">${f('Док. номер', p.raqam)}${f('Дата документа', A.sana(p.sana))}</div>` + f('Кол-во позиций', p.qatorlar.length, { w: '50%' })
      + f('Сумма розничная', dot(S.chakana)) + f('Сумма покупная', dot(S.xarid)) + (kir ? '' : f('Сумма НДС', dot(S.qqs)))
      + f('Получено в торговой точке', p.holatKir === 'Активированный' && A.filial(p.ga).tur === 'ТТ' ? A.sanaVaqt(p.ozgardi || p.yaratildi) : '')
      + f('Примечание', A.esc(p.izoh), { ta: true }) + f('Создал', 'apteka (' + A.sanaVaqt(p.yaratildi) + ')') + f('Изменено', 'apteka (' + A.sanaVaqt(p.ozgardi || p.yaratildi) + ')'));
    const ob = crd.querySelector('.pm-ob'); if (ob) ob.onclick = () => A.och('peremTek', p.id + (kir ? '|k' : ''));
    lft.appendChild(crd);
    const dr = h('div', 'dr'); dc.append(lft, dr);
    const ap = h('div', 'pm-ap');
    ap.appendChild(ib(A, IK.yig, null, 'pm-yg'));
    ap.append(qidir(), refT(A));
    if (!kir && !akt && !T) { const b = A.tugma('Подбор товаров', 'gr pm-pd', () => A.och('peremPodbor', p.id)); b.insertAdjacentHTML('beforeend', `<span class="pm-pdi">${IK.pod}</span>`); ap.appendChild(b); }
    dr.appendChild(ap);
    dr.appendChild(jad(A, { cb: !kir, jami: true, inset: '46px 6px 6px 6px', ustunlar: kir ? qatorUstKir(A, p) : qatorUstChiq(A, p), qatorlar: p.qatorlar,
      post: t => { t.querySelector('table.g').style.width = 'max-content'; t.querySelector('table.g').style.minWidth = '100%'; } }));

    function aktiv() {
      if (!p.qatorlar.length) return A.xabar('В документе нет товаров', 'e');
      if (tekKerak && !tugadi) return ogoh(A, 'Завершите проверку для активации документа.');
      if (kir) {
        return A.modal('Уведомление об активации', '<div>Вы не можете вернуть свое действие</div>', { w: 420, keng: true,
          tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { kirAktiv(A, p); A.saqla(); A.xabar('Успешно'); A.yangila(); }]] });
      }
      // asl 05:16: faqat belgi (standart — belgilangan); qabul qiluvchida tekshiruv kerak bo'lsa — o'chiq
      const t = h('div');
      const b = A.belgi('Активировать входящее перемещение', !p.tekKir); if (p.tekKir) { b.inp.disabled = true; b.style.opacity = .5; } t.appendChild(b);
      A.modal('Уведомление об активации', t, { w: 420, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { peremAktiv(A, p, b.inp.checked && !p.tekKir); A.saqla(); A.xabar('Успешно'); A.yangila(); }]] });
    }
    function klon() {
      const t = h('div'); const ga = A.maydon('В филиал', 'select', p.ga, { variantlar: D.filiallar.filter(x => x.id !== p.dan).map(x => [x.id, A.filNom(x.id)]) }); t.appendChild(ga);
      A.modal('Клонировать документ', t, { w: 380, tugmalar: [['Сохранить', '', () => {
        // nusxa bor qoldiqdan: yetarli bo'lsa shuncha, kam bo'lsa borini
        const q = []; p.qatorlar.forEach(r => { const P0 = pt(A, r.partiya); const P = D.partiyalar.find(x => x.filial === p.dan && x.tovar === P0.tovar && x.dona > 0 && x.kirim === P0.kirim) || D.partiyalar.find(x => x.filial === p.dan && x.tovar === P0.tovar && x.dona > 0); if (P) q.push({ partiya: P.id, dona: Math.min(P.dona, r.dona) }); });
        const n = peremYarat(A, { dan: p.dan, ga: ga.inp.value, izoh: 'Клон №' + p.raqam, qatorlar: q }); A.saqla(); A.xabar('Успешно'); A.och('perem', n.id);
      }]] });
    }
    // asl 08:52: «!», qalin 2 qatorli sarlavha, «В филиал» (prefikssiz, bo'sh), «Отменить» / «Подтвердить»
    function klonKir() {
      const t = h('div'); const ga = A.maydon('В филиал', 'select', '', { variantlar: [['', '']].concat(D.filiallar.filter(x => x.id !== p.ga).map(x => [x.id, A.filNom(x.id)])) }); t.appendChild(ga);
      const m = A.modal('Создать перемещение из текущего документа?', t, { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
        if (!ga.inp.value) { ga.xato(' '); return false; }
        const q = []; p.qatorlar.forEach(r => { const P0 = pt(A, r.partiya); const P = D.partiyalar.find(x => x.filial === p.ga && x.tovar === P0.tovar && x.dona > 0); if (P) q.push({ partiya: P.id, dona: Math.min(P.dona, r.donaKir ?? r.dona) }); });
        const n = peremYarat(A, { dan: p.ga, ga: ga.inp.value, izoh: 'Из входящего №' + p.raqam, qatorlar: q }); A.saqla(); A.xabar('Успешно'); A.och('perem', n.id);
      }]] });
      ogStil(m, 'Создать перемещение из текущего документа?');
    }
    // asl 05:51: «Печать» ostida 3 band
    function pechatMenu(btn) {
      const bor = A.app.querySelector('.pm-dd'); if (bor) { bor.remove(); return; }
      const dd = h('div', 'pm-dd', '<div>Накладная на внутреннее перемещение без покупной цены</div><div>Накладная на внутреннее перемещение</div><div>Сборочный лист</div>');
      const r = btn.getBoundingClientRect(), ar = A.app.getBoundingClientRect();
      dd.style.left = Math.round(r.left - ar.left - 40) + 'px'; dd.style.top = Math.round(r.bottom - ar.top + 4) + 'px';
      dd.children[0].onclick = dd.children[1].onclick = () => { dd.remove(); A.xabar('Накладная', 'w'); };
      dd.children[2].onclick = () => { dd.remove(); sbList(); };
      A.app.appendChild(dd);
      setTimeout(() => A.app.addEventListener('click', function f(e) { if (!dd.contains(e.target)) { dd.remove(); A.app.removeEventListener('click', f); } }), 0);
    }
    // asl 06:06: «Сборочный лист» — hisobot (PDF ko'rinish)
    function sbList() {
      const sn = A.sana(p.sana);
      const rows = p.qatorlar.map((q, i) => { const P = pt(A, q.partiya), t = A.tovar(P.tovar); return `<tr><td class="c">${i + 1}</td><td>${A.esc(t.nom)}</td><td class="n">${q.dona % P.qadoqdagi ? Math.floor(q.dona / P.qadoqdagi) + ' уп.' + (q.dona % P.qadoqdagi) + ' шт.' : q.dona / P.qadoqdagi + ' уп.'}</td><td></td><td class="c">${P.seriya || ''}</td><td class="c">${A.sana(P.muddat)}</td><td>${A.esc(t.ich)}</td><td>${A.esc(P.joy || '')}</td></tr>`; }).join('');
      const jami = A.fmtq(p.qatorlar.reduce((s, q) => s + q.dona / pt(A, q.partiya).qadoqdagi, 0));
      const ov = h('div', 'ov pm-rep', `<div class="pm-rt"><span>|‹</span><span>‹</span><span class="b">1 of 1 ▾</span><span>›</span><span>›|</span><span style="font-size:20px">−</span><span class="b">100% ▾</span><span style="font-size:20px">+</span><span>${IK.prn}</span><span>${SV('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 20, '#5F6368')}</span></div>
        <div class="pm-pg"><div class="pm-sm">Сборочный лист №${p.raqam} от ${sn}г ${A.esc(A.filial(p.ga).nom)}</div><h3>Сборочный лист №${p.raqam} от ${sn}г</h3>
        <div class="pm-pp"><span>Поставщик:</span>${A.esc(A.filial(p.dan).nom)}</div><div class="pm-pp"><span>Получатель:</span><b>${A.esc(A.filial(p.ga).nom)}</b></div>
        <table><thead><tr><th style="width:22px">№</th><th>Наименование товара</th><th style="width:70px">Кол-во</th><th style="width:22px">+/-</th><th style="width:60px">Серия</th><th style="width:80px">Срок годн.</th><th style="width:170px">Производитель</th><th style="width:80px">Место хранения</th></tr></thead>
        <tbody>${rows}<tr><td></td><td>${p.qatorlar.length}</td><td class="n">${jami}</td><td></td><td></td><td></td><td></td><td></td></tr></tbody></table>
        <div class="pm-sum"><span>Сумма:</span><span>${dot(S.chakana)}</span></div></div>`);
      A.app.appendChild(ov);
    }
    function bekorTek() {
      A.modal('Уведомление об отмене проверки', '<div>Вы не можете вернуть свое действие</div>', { w: 400, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
        tekBekor(A, p, kir); A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
    }
  }
  // tekshiruvni bekor qilish: hujjatdagi miqdor tekshiruvdan oldingi holatga qaytadi
  function tekBekor(A, p, kir) {
    const kalit = kir ? 'tekKirM' : 'tek', T = p[kalit];
    if (T && T.asl) T.asl.forEach(([pid, d]) => { const q = p.qatorlar.find(x => x.partiya === pid); if (q) { if (kir) q.donaKir = d; else q.dona = d; } });
    p[kalit] = null; if (kir) p.holatKir = 'Отправленный'; else p.holatChiq = 'Редактируется';
  }
  AdminSim.sahifa('perem', (A, bd, id) => hujjat(A, bd, id, false));
  AdminSim.sahifa('peremKir', (A, bd, id) => hujjat(A, bd, id, true));

  // ======================= TEKSHIRUV (asl 10:46, 14:04, 16:28, 17:10, 20:22) =======================
  AdminSim.sahifa('peremTek', (A, bd, param) => {
    const { D, h } = A; const [id, kk] = String(param).split('|'); const kir = kk === 'k';
    const p = D.peremesheniyalar.find(x => x.id === id); if (!p) return A.och('ishod');
    A.toliq(true);
    const kalit = kir ? 'tekKirM' : 'tek';
    const dn = q => kir ? (q.donaKir ?? q.dona) : q.dona;
    // tekshiruv holati: har partiya uchun dastur bo'yicha va haqiqiy son (dona)
    if (!p[kalit]) p[kalit] = { boshlandi: true, tugadi: false, asl: p.qatorlar.map(q => [q.partiya, dn(q)]), qatorlar: p.qatorlar.map(q => ({ partiya: q.partiya, dastur: dn(q), fakt: 0, qolda: false })) };
    const T = p[kalit];
    if (!kir && p.holatChiq === 'Редактируется') p.holatChiq = 'Процесс проверки';
    if (kir && p.holatKir === 'Отправленный') p.holatKir = 'Процесс проверки';
    A.saqla();
    const fset = new Set(); let tanlT = null, q = '';
    const hl = r => ({ iz: r.fakt > r.dastur, ne: r.fakt < r.dastur, np: !r.qolda, so: r.qolda && r.fakt === r.dastur });
    const FN = { 'Излишки': 'iz', 'Недостачи': 'ne', 'Не проверено': 'np', 'Совпадает': 'so' };
    A.sarlavha(kir ? 'Проверка входящего документа' : 'Проверка исходящего документа', { orqaga: () => A.och(kir ? 'peremKir' : 'perem', p.id),
      tugmalar: T.tugadi ? [refT(A)] : [refT(A), ib(A, IK.sozl + '<span class="pm-dt"></span>', () => A.xabar('Настройки', 'w'), 'pm-sq'), A.tugma('Завершить', '', yakun)] });
    if (T.tugadi) A.app.querySelector('.hd .tt').insertAdjacentHTML('afterend', '<span class="pm-sub">| Просмотр</span>');
    const chap = h('div', 'pm-tk', null, 'left:6px;width:calc(41.6% - 10px)');
    const ong = h('div', 'pm-tk', null, 'right:6px;width:calc(58.4% - 10px)');
    bd.append(chap, h('div', 'pm-tkd', null, 'left:calc(41.6% - 4px)'), ong);   // etalon: ikki panel orasida aniq ajratuvchi
    const ap = h('div', null, null, 'height:42px;display:flex;align-items:center;gap:8px;padding:0 6px;position:relative');
    const fb = h('div', 'pm-fb', 'Все');
    const fl = h('div', 'pm-fl2', '<div>Все</div>' + [['Излишки', '#FFF1B8', '#C9A227'], ['Недостачи', '#FBDADA', '#E06666'], ['Не проверено', '#fff', '#374151'], ['Совпадает', '#DDF3D6', '#22A45D']]
      .map(([n, bg, bc]) => `<div data-f="${n}">${n}<b style="background:${bg};border-color:${bc}"></b></div>`).join(''));
    const filtrOch = v => fl.classList.toggle('op', v ?? !fl.classList.contains('op'));
    const filtrBelgi = n => { if (n === 'Все') fset.clear(); else if (fset.has(n)) fset.delete(n); else fset.add(n); fl.querySelectorAll('[data-f]').forEach(x => { x.querySelector('b').textContent = fset.has(x.dataset.f) ? '✓' : ''; }); fb.textContent = fset.size ? [...fset].join(', ') : 'Все'; ch(); };
    fb.onclick = e => { e.stopPropagation(); filtrOch(); };
    [...fl.children].forEach(x => { x.onclick = e => { e.stopPropagation(); filtrBelgi(x.dataset.f || 'Все'); if (!x.dataset.f) filtrOch(false); }; });
    const qd = qidir(v => { q = v; const t = tovarlar(); if (t.length && !t.includes(tanlT)) tanlT = t[0]; ch(); if (t.length === 1 && /^\d{8,}$/.test(v)) { tanlT = t[0]; ch(); const rs = T.qatorlar.filter(r => pt(A, r.partiya).tovar === tanlT); if (rs.length === 1) kartochka(rs[0]); } });
    qd.style.marginLeft = 'auto'; qd.style.width = '190px';
    ap.append(fb, qd, fl); chap.appendChild(ap);
    const tovarlar = () => [...new Set(T.qatorlar.map(r => pt(A, r.partiya).tovar))].filter(t => (!q || A.tovar(t).nom.toLowerCase().includes(q) || (A.tovar(t).shtrix || '').includes(q))
      && (!fset.size || T.qatorlar.some(r => pt(A, r.partiya).tovar === t && [...fset].some(n => hl(r)[FN[n]]))));
    tanlT = tovarlar()[0] || null;
    const rsOf = t => T.qatorlar.filter(r => pt(A, r.partiya).tovar === t);
    const agg = t => { const rs = rsOf(t); const qd0 = pt(A, rs[0].partiya).qadoqdagi; const s = k => rs.reduce((a, r) => a + r[k], 0) / qd0; const d = s('dastur'), f = s('fakt'); return { d, f, o: Math.max(0, f - d), r: f - d, k: Math.max(0, d - f), tek: rs.some(r => r.qolda), hamma: rs.every(r => r.qolda) }; };
    const uy = (dona, P) => { const u = dona / P.qadoqdagi; return Number.isInteger(u) ? A.fmtq(u) + ' уп' : upSht(dona, P.qadoqdagi); };
    let jl, jo;
    function ch() {
      if (jl) jl.remove(); if (jo) jo.remove();
      jl = jad(A, { inset: '42px 0 0 0', qatorlar: tovarlar(), tanlangan: t => t === tanlT, onRow: t => { tanlT = t; ch(); },
        ichki: (tr, t) => { const a = agg(t); if (a.hamma && !a.o && !a.k) tr.classList.add('pm-ok'); else if (a.tek && a.o > 0) tr.classList.add('pm-iz'); else if (a.tek && a.k > 0) tr.classList.add('pm-ne'); }, ustunlar: [
        { n: 'Наименование', k: t => A.esc(A.tovar(t).nom), w: 220 }, { n: 'Производитель', k: t => A.esc(A.tovar(t).ich), w: 140 },
        { n: 'Кол-во по программе', k: t => A.fmtq(agg(t).d), o: 'n', w: 82, cls: () => 'kbg' }, { n: 'Кол-во по факту', k: t => agg(t).tek ? A.fmtq(agg(t).f) : '', o: 'n', w: 82, cls: () => 'gbg' },
        { n: 'Кол-во излишек', k: t => A.fmtq(agg(t).o), o: 'n', w: 82, cls: () => 'ybg' }, { n: 'Кол-во разницы', k: t => A.fmtq(agg(t).r), o: 'n', w: 82, cls: () => 'bbg' },
        { n: 'Кол-во недостачи', k: t => A.fmtq(agg(t).k), o: 'n', w: 92, cls: () => 'pbg' }, { n: '', k: () => '', w: 26 }],
        post: t => { t.querySelector('table.g').style.width = 'max-content'; } });
      chap.appendChild(jl);
      const rs = tanlT ? rsOf(tanlT) : [];
      const t0 = A.tovar(tanlT), P0 = rs.length ? pt(A, rs[0].partiya) : {};
      ong.innerHTML = '';
      const th = h('div', 'pm-th', tanlT ? `<b>${A.esc(t0.nom)} (${A.esc(t0.ich)}) (${strana(t0)})</b><br>Количество <b>${upSht2(rs.reduce((s, r) => s + r.dastur, 0), P0.qadoqdagi || 1)};</b>&nbsp; Кол-во в упаковке <b>${P0.qadoqdagi || ''}</b>` : '');
      if (!T.tugadi) th.appendChild(ib(A, IK.ok, () => { T.qatorlar.forEach(r => { r.fakt = r.dastur; r.qolda = true; }); A.saqla(); ch(); }, 'pm-sq gr'));
      ong.appendChild(th);
      const P = r => pt(A, r.partiya);
      jo = jad(A, { jami: true, inset: '42px 0 0 0', qatorlar: rs, post: t => { t.querySelector('table.g').style.width = 'max-content'; }, ustunlar: [
        { n: 'Партия', k: r => pNo(P(r)), o: 'n', w: 46 }, { n: 'Срок годности', k: r => A.sana(P(r).muddat), w: 74 }, { n: 'Серия', k: r => P(r).seriya, w: 60 },
        { n: 'Кол-во по программе', k: r => A.fmtq(r.dastur / P(r).qadoqdagi), o: 'n', w: 84, cls: () => 'kbg', j: r => A.fmtq(r.reduce((s, x) => s + x.dastur / P(x).qadoqdagi, 0)) },
        { n: 'Кол-во по программе', k: r => uy(r.dastur, P(r)), o: 'n x', w: 84, cls: () => 'kbg', j: r => r.length ? uy(r.reduce((s, x) => s + x.dastur, 0), P(r[0])) : '' },
        { n: 'Кол-во по факту', k: r => r.qolda ? A.fmtq(r.fakt / P(r).qadoqdagi) : '', o: 'n', w: 84, cls: () => 'gbg', j: r => r.some(x => x.qolda) ? A.fmtq(r.reduce((s, x) => s + x.fakt / P(x).qadoqdagi, 0)) : '' },
        { n: 'Кол-во по факту', k: r => uy(r.fakt, P(r)), o: 'n x', w: 84, cls: () => 'gbg', j: r => r.length ? uy(r.reduce((s, x) => s + x.fakt, 0), P(r[0])) : '' },
        { n: 'Кол-во излишек', k: r => A.fmtq(Math.max(0, r.fakt - r.dastur) / P(r).qadoqdagi), o: 'n', w: 84, cls: () => 'ybg', j: r => A.fmtq(r.reduce((s, x) => s + Math.max(0, x.fakt - x.dastur) / P(x).qadoqdagi, 0)) },
        { n: 'Кол-во излишек', k: r => uy(Math.max(0, r.fakt - r.dastur), P(r)), o: 'n x', w: 84, cls: () => 'ybg', j: r => r.length ? uy(r.reduce((s, x) => s + Math.max(0, x.fakt - x.dastur), 0), P(r[0])) : '' },
        { n: 'Кол-во разницы', k: r => A.fmtq((r.fakt - r.dastur) / P(r).qadoqdagi), o: 'n', w: 84, cls: () => 'bbg', j: r => A.fmtq(r.reduce((s, x) => s + (x.fakt - x.dastur) / P(x).qadoqdagi, 0)) },
        { n: 'Кол-во недостачи', k: r => A.fmtq(Math.max(0, r.dastur - r.fakt) / P(r).qadoqdagi), o: 'n', w: 84, cls: () => 'pbg', j: r => A.fmtq(r.reduce((s, x) => s + Math.max(0, x.dastur - x.fakt) / P(x).qadoqdagi, 0)) },
        { n: 'Кол-во недостачи', k: r => uy(Math.max(0, r.dastur - r.fakt), P(r)), o: 'n x', w: 84, cls: () => 'pbg' },
        { n: 'Покупная цена', k: r => dot(P(r).xarid), o: 'n', w: 70 }, { n: '', k: () => '<a data-v>Выбрать</a>', w: 60 }, { n: '', k: () => '', w: 26 }],
        ichki: (tr, r) => { tr.querySelector('[data-v]').onclick = () => kartochka(r); } });
      ong.appendChild(jo);
    }
    ch();
    A.app.addEventListener('click', () => filtrOch(false));
    // asl 14:04 — partiya kartochkasi
    function kartochka(r) {
      const P = pt(A, r.partiya), t = A.tovar(P.tovar), qq = P.qadoqdagi;
      const qolgan = Math.max(0, r.dastur - r.fakt);
      const tn = h('div', null, `<div><b>${A.esc(t.nom)} (${A.esc(t.ich)}) (${strana(t)})</b></div><div>Серия <b>${P.seriya || '-'}</b> ;</div><div>Срок годности <b>${A.sana(P.muddat)};</b></div><div>Партия <b>${pNo(P)};</b></div>
        <div>Кол-во</div><div class="pm-in">по программе <b>${upSht2(r.dastur, qq)};</b></div><div class="pm-in">по факту <b>${upSht2(r.fakt, qq)};</b></div>
        <div class="pm-in">излишки <b>${upSht2(Math.max(0, r.fakt - r.dastur), qq)};</b></div><div class="pm-in">недостачи <b>${upSht2(Math.max(0, r.dastur - r.fakt), qq)};</b></div>
        <div class="pm-q"><div><label>Количество</label><div class="pm-fl on"><i>уп</i><input data-u value="${Math.floor(qolgan / qq)}"></div></div><div class="pm-pl">+</div>
        <div><label>&nbsp;</label><div class="pm-fl"><i>шт</i><input data-s value="${qolgan % qq}"></div></div><div><label>Кол-во в упаковке</label><div class="pm-ro">${qq}</div></div></div>`);
      const md = A.modal('', tn, { w: 560, tugmalar: [['Отменить', 'rd'], ['Применить', '', () => { r.fakt = Math.max(0, r.fakt + Math.round(num(u.value) * qq + num(s.value))); r.qolda = true; A.saqla(); A.xabar('Успешно'); ch(); }]] });
      md.el.classList.add('pm-km'); md.el.appendChild(h('div', 'pm-iz', 'Для уменьшения кол-ва по факту введите отрицательное число в поле "Количество".'));
      const u = tn.querySelector('[data-u]'), s = tn.querySelector('[data-s]');
      setTimeout(() => { u.focus(); u.select(); }, 30);
      u.onkeydown = e => { if (e.key === 'Enter') md.el.querySelectorAll('.mf .btn')[1].click(); };
      return md;
    }
    // asl 17:10 / 20:22 — «Завершение проверки»
    function yakun() {
      const n = T.qatorlar.filter(r => !r.qolda).length;
      const t = h('div', null, n ? `<div style="font-weight:700;margin-bottom:12px">У вас есть ${n} непроверенных партий товара, выберите действие!</div>
        <label class="rad"><input type="radio" name="yq" value="d" checked><span>Установить количество по программе для непроверенных партий</span></label><label class="rad"><input type="radio" name="yq" value="0"><span>Установить 0 для непроверенных партий</span></label>`
        : '<div style="text-align:center;margin:6px 0 4px">Завершить проверку?</div>');
      const m = A.modal('Завершение проверки', t, { w: 340, tugmalar: [['Применить', '', () => {
        const v = n ? t.querySelector('input[name=yq]:checked').value : 'd';
        T.qatorlar.forEach(r => { if (!r.qolda) r.fakt = v === 'd' ? r.dastur : 0; });
        // hujjatdagi miqdor tekshiruv natijasiga o'zgaradi
        T.qatorlar.forEach(r => { const q = p.qatorlar.find(x => x.partiya === r.partiya); if (!q) return; if (kir) q.donaKir = r.fakt; else { const P = D.partiyalar.find(x => x.id === r.partiya); q.dona = Math.min(r.fakt, P ? P.dona : r.fakt); } });
        T.tugadi = true; if (kir) p.holatKir = 'Проверка завершена'; else p.holatChiq = 'Проверка завершена';
        A.saqla(); A.xabar('Успешно'); A.och(kir ? 'peremKir' : 'perem', p.id);
      }]] });
      m.el.classList.add('pm-yk');
    }
    A.pmTek = { filtrOch, filtrBelgi, fb, fl, tanla: t => { tanlT = t; ch(); }, kartochka, yakun, T };
  });
})();
