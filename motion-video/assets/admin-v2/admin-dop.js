// Admin simulyatsiyasi — «Доп. функции»: kartochkalar sahifasi, «Ограничения на продажу» (3.14), «Мин. / Макс. остаток» (3.8–3.9),
// «Ассортиментное исключение», «Выкладка». Kadrlar: «18.1. Доп функции», «18.2. Доп функции - Мин Макс». Qoidalar: C.md 18.1, 18.2.
// «Спрос» = ehtiyoj formulasi, lekin joriy qoldiq va «в пути» ayirilmaydi (admin-m3.js → spros).
(function () {
  const M = A => AdminM3.tayyorla(A.D);
  const vaqt = D => D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const KARTA = [['cheklov', 'Ограничения на продажу', '<path d="M5 4h14M5 9h14M5 14h9M5 19h6"/>'], ['ball', 'Система баллов', '<path d="M4 20V10M4 20h16M8 16l4-5 3 3 5-7"/>'],
    ['minmax', 'Мин. / Макс. остаток', '<path d="M5 6h7M5 12h5M5 18h3M17 5v14M14 16l3 3 3-3"/>'], ['yashir', 'Не показывать товары в справочнике "Oson Apteka"', '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>'],
    ['istisno', 'Ассортиментное исключение', '<path d="M5 19l5-14 5 14M7 14h6M16 5h4"/>'], ['vakil', 'Представитель товаров', '<rect x="5" y="4" width="14" height="16" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17c1-2 7-2 8 0"/>'],
    ['pul', 'Типы денежных потоков', '<rect x="3" y="7" width="18" height="11" rx="2"/><circle cx="12" cy="12.5" r="2.5"/>'], ['vitrina', 'Выкладка', '<rect x="4" y="5" width="16" height="4"/><rect x="4" y="11" width="16" height="4"/><path d="M4 18h16"/>'],
    ['skidka', 'Система скидок', '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>']];   // v2 (1.1.7)

  // 02.12 (audit 3.8 №2, 3.14 №2): etalon a3-dopfunk.png + dom — karta 150×134 (v-card outlined, ma-2), ikonka 44 px och quti ichida (asl MDI, #3873D3),
  // nom ko'k qalin, 3 qatordan oshsa «…»; 1366 px kenglikda 6 + 3 (simulyatsiya 2048 px — qator 6 ta karta bilan cheklanadi)
  const DOPK_CSS = `.ad .dop-w { position:absolute; left:8px; top:8px; width:${6 * 166}px; display:flex; flex-wrap:wrap; }
  .ad .dop-k { width:150px; height:134px; margin:8px; box-sizing:border-box; background:#fff; border:1px solid #E3E8EF; border-radius:8px; padding:16px 10px 0; text-align:center; cursor:pointer; }
  .ad .dop-k .ic { width:44px; height:44px; border-radius:6px; background:#F2F6FA; display:grid; place-items:center; margin:0 auto 12px; }
  .ad .dop-k .nm { font-size:13.5px; font-weight:700; color:#3873D3; line-height:21px; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }`;
  { const st = document.createElement('style'); st.textContent = DOPK_CSS; document.head.appendChild(st); }
  const KIK = { cheklov: 'M15 18V20H23V18H15M13.26 20.74L12 22L10.5 20.5L9 22L7.5 20.5L6 22L4.5 20.5L3 22V2L4.5 3.5L6 2L7.5 3.5L9 2L10.5 3.5L12 2L13.5 3.5L15 2L16.5 3.5L18 2L19.5 3.5L21 2V13.35C20.37 13.13 19.7 13 19 13V5H5V19H13C13 19.57 13.1 20.22 13.26 20.74M14.54 15C14 15.58 13.61 16.25 13.35 17H6V15H14.54M6 11H18V13H6V11M6 7H18V9H6V7Z',
    ball: 'M17.45,15.18L22,7.31V19L22,21H2V3H4V15.54L9.5,6L16,9.78L20.24,2.45L21.97,3.45L16.74,12.5L10.23,8.75L4.31,19H6.57L10.96,11.44L17.45,15.18Z',
    minmax: 'M19 17H22L18 21L14 17H17V3H19M2 17H12V19H2M6 5V7H2V5M2 11H9V13H2V11Z',
    yashir: 'M6,15H8V17H6M11,13H18V15H11M11,9H18V11H11M6,7H8V13H6M5,3C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3H5Z',
    istisno: 'M10.5,7H8.5L3,21H5.2L6.3,18H12.5L13.6,21H16L10.5,7M7.1,16L9.5,9.7L11.9,16H7.1M22,7H14V5H22V7Z',
    vakil: 'M6,17C6,15 10,13.9 12,13.9C14,13.9 18,15 18,17V18H6M15,9A3,3 0 0,1 12,12A3,3 0 0,1 9,9A3,3 0 0,1 12,6A3,3 0 0,1 15,9M3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3H5C3.89,3 3,3.9 3,5Z',
    pul: 'M5,6H23V18H5V6M14,9A3,3 0 0,1 17,12A3,3 0 0,1 14,15A3,3 0 0,1 11,12A3,3 0 0,1 14,9M9,8A2,2 0 0,1 7,10V14A2,2 0 0,1 9,16H19A2,2 0 0,1 21,14V10A2,2 0 0,1 19,8H9M1,10H3V20H19V22H1V10Z',
    vitrina: 'M5.06 3C4.63 3 4.22 3.14 3.84 3.42C3.46 3.7 3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.92 2.69 11.73C2.81 11.85 2.93 11.97 3.04 12.07C3.63 12.64 4.28 13 5.22 13C6.16 13 6.91 12.59 7.47 12.05C8.1 12.67 8.86 13 9.8 13C10.64 13 11.44 12.63 12 12.07C12.68 12.7 13.45 13 14.3 13C15.17 13 15.91 12.67 16.54 12.05C17.11 12.62 17.86 13 18.81 13C19.76 13 20.43 12.65 21 12.06C21.09 11.97 21.18 11.87 21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59C8.61 10.3 8.5 10 8.5 9.66V9.5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7M3 14.03V19C3 20.11 3.89 21 5 21C9.67 21 14.33 21 19 21C20.1 21 21 20.11 21 19V14.05C20.45 14.63 19.75 14.96 19 15C18 15.03 17.25 14.74 16.54 14.05C15.94 14.65 15.14 15 14.3 15C13.4 15 12.6 14.64 12 14.07C11.43 14.64 10.65 15 9.78 15C8.87 15 8.07 14.65 7.47 14.05C6.89 14.64 6.1 15 5.23 15C4.33 15 3.66 14.65 3 14.03Z',
    skidka: 'M14.8 8L16 9.2L9.2 16L8 14.8L14.8 8M4 4H20C21.11 4 22 4.89 22 6V10C20.9 10 20 10.9 20 12C20 13.11 20.9 14 22 14V18C22 19.11 21.11 20 20 20H4C2.9 20 2 19.11 2 18V14C3.11 14 4 13.11 4 12C4 10.9 3.11 10 2 10V6C2 4.89 2.9 4 4 4M4 6V8.54C5.24 9.26 6 10.57 6 12C6 13.43 5.24 14.75 4 15.46V18H20V15.46C18.76 14.75 18 13.43 18 12C18 10.57 18.76 9.26 20 8.54V6H4M9.5 8C10.330 8 11 8.67 11 9.5C11 10.33 10.33 11 9.5 11C8.67 11 8 10.33 8 9.5C8 8.67 8.67 8 9.5 8M14.5 13C15.33 13 16 13.670 16 14.5C16 15.33 15.33 16 14.5 16C13.67 16 13 15.33 13 14.5C13 13.67 13.67 13 14.5 13Z' };
  AdminSim.sahifa('dop', (A, bd) => {
    const { h } = A;
    A.sarlavha('Дополнительные функции');
    const w = h('div', 'dop-w');
    KARTA.forEach(([id, nom]) => {
      const k = h('div', 'dop-k', `<div class="ic"><svg viewBox="0 0 24 24" width="24" height="24"><path fill="#3873D3" d="${KIK[id]}"/></svg></div><div class="nm">${nom}</div>`);
      k.title = nom;
      k.dataset.id = id; k.onclick = () => (['cheklov', 'minmax', 'istisno', 'vitrina', 'ball', 'pul', 'yashir', 'vakil', 'skidka'].includes(id) ? A.och('dop-' + id) : A.xabar(nom + ': simulyatsiyada 5-modulda qo\'shiladi', 'w'));
      w.appendChild(k);
    });
    bd.appendChild(w);
  });

  // bo'sh jadvalda ham jami qatori «0» (etalon a3-cheklov-royxat, minmax-sozlama fonida)
  function jamiNol(A, tb) { const t = tb.querySelector('tbody'); if (!t || t.querySelector('tr.jm') || !t.querySelector('.em')) return; const n = tb.querySelectorAll('thead th').length; t.insertAdjacentHTML('beforeend', '<tr class="jm"><td class="n">0</td>' + '<td></td>'.repeat(n - 1) + '</tr>'); }
  // tovar tanlash bloki (qidiruv + belgilash jadvali) — «Товар(ы) (N) Очистить»
  // 02.12 (audit 3.14 №4–6, №8–10): etalon a3-cheklov-*.png (+dom) — saralash belgilari «↑1», «↑2» (sarlavha o'ng tomonida), qalin sarlavhalar,
  // ichki jadvalda umumiy belgi (qisman tanlovda «−»), sahifalash; «Товар(ы)» — tanlanmagan bo'lsa faqat matn; ro'yxatda jami (soni), qator oxirida qizil 🗑,
  // «Скидка» ✕ — qizil; faol «Удалить» — qizil (rgb 230,20,58), ustida tanlanganlar soni
  const CH_CSS = `.ad table.g th.s1, .ad table.g th.s2, .ad table.g th.s0 { position:relative; padding-right:22px; }
  .ad table.g th.s1:after, .ad table.g th.s2:after, .ad table.g th.s0:after { position:absolute; right:5px; top:3px; font-size:12px; font-weight:700; color:#1F2937; letter-spacing:1px; }
  .ad table.g th.s1:after { content:'↑1'; } .ad table.g th.s2:after { content:'↑2'; } .ad table.g th.s0:after { content:'↑'; color:#9AA3AF; font-weight:400; }
  .ad .ch-tb table.g th { font-weight:700; color:#374151; } .ad .ch-tb table.g tr.jm td { background:#F8F8F8; }
  .ad .ch-x { color:#FF5252; font-size:17px; line-height:1; } .ad .ch-ok { color:#22A45D; font-size:15px; }
  .ad .ch-tr { width:15px; height:17px; display:inline-block; cursor:pointer; }
  .ad .btn.ch-ud { position:relative; } .ad .btn.ch-ud b { position:absolute; right:-7px; top:-9px; min-width:18px; height:18px; border-radius:9px; background:#FF5252; color:#fff; font-size:11px; font-weight:400; line-height:18px; text-align:center; padding:0 4px; }
  .ad .md.ch-md .mh { height:66px; padding:0 22px 0 24px; font-size:18px; color:#1F2937; } .ad .md.ch-md .mh small { font-size:14px; color:#374151; }
  .ad .md.ch-md .mh .x { width:40px; height:36px; border-color:#3F4A63; }
  .ad .md.ch-md .mb { padding:4px 24px 6px; } .ad .md.ch-md .mf { padding:8px 24px 22px; } .ad .md.ch-md .mf .btn { width:300px; height:36px; justify-content:center; background:#3270D0; font-size:13.5px; }
  .ad .ch-lb { font-size:13px; font-weight:700; color:#374151; margin:8px 0 8px; } .ad .ch-lb span, .ad .ch-lb a { color:#FF5252; font-weight:400; }
  .ad .ch-q { width:100%; border:1px solid #9AA3AF!important; border-radius:3px; height:40px!important; color:#1F2937; padding:0 10px!important; background:#fff; } .ad .ch-q input { font-size:14.5px; }
  .ad .ch-ls { border:1px solid #E3E7EC; margin-top:8px; } .ad .ch-ls .ch-sc { height:166px; overflow:auto; }
  .ad .ch-ls table.g th { font-weight:700; color:#374151; } .ad .ch-ls table.g td { font-size:14px; height:26px; }
  .ad .ch-ls .ft { border-top:none; }
  .ad .ch-cb { width:17px; height:17px; border:2px solid #757575; border-radius:2px; display:inline-grid; place-items:center; vertical-align:middle; }
  .ad .ch-cb.mx { border-color:#757575; background:#757575; } .ad .ch-cb.mx:after { content:''; width:9px; height:2px; background:#fff; }
  .ad .ch-cb.on { border-color:#3874D8; background:#3874D8; } .ad .ch-cb.on:after { content:''; width:4px; height:8px; border:solid #fff; border-width:0 2px 2px 0; transform:rotate(45deg) translate(-1px,-1px); }`;
  { const st = document.createElement('style'); st.textContent = CH_CSS; document.head.appendChild(st); }
  const SAVAT = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#E6143A" d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/></svg>';
  function tovarTanlash(A, tanl) {
    const { D, h } = A; const w = h('div');
    const lb = h('div', 'ch-lb', '');
    const yangilaLb = () => { lb.innerHTML = tanl.size ? `Товар(ы) <span>(${tanl.size})</span> <a style="cursor:pointer">Очистить</a>` : 'Товар(ы)'; const a = lb.querySelector('a'); if (a) a.onclick = () => { tanl.clear(); yangilaLb(); ch(); }; };
    const q = h('label', 'srch ch-q', `<input placeholder="Поиск (F2)">${A.svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 20, '#555')}`);
    const lst = h('div', 'ch-ls'); const sc = h('div', 'ch-sc'); const ft = h('div', 'ft'); lst.append(sc, ft);
    w.append(lb, q, lst);
    const ch = () => {
      const v = q.querySelector('input').value.trim().toLowerCase();
      const ruy = D.tovarlar.filter(t => !v || t.nom.toLowerCase().includes(v));
      const nb = ruy.filter(t => tanl.has(t.id)).length, hcb = nb && nb === ruy.length ? 'on' : nb ? 'mx' : '';
      sc.innerHTML = `<table class="g"><thead><tr><th style="width:24px">№</th><th style="width:28px"><span class="ch-cb ${hcb}" data-hm></span></th><th class="s1">Наименование</th><th class="s2">Производитель</th></tr></thead><tbody></tbody></table>`;
      const tb = sc.querySelector('tbody');
      ruy.forEach((t, i) => { const tr = h('tr', 'r' + (tanl.has(t.id) ? ' sel' : ''), `<td>${i + 1}</td><td><input type="checkbox"${tanl.has(t.id) ? ' checked' : ''}></td><td>${A.esc(t.nom)}</td><td>${A.esc(t.ich)}</td>`);
        tr.onclick = e => { if (e.target.tagName !== 'INPUT') tr.querySelector('input').checked = !tr.querySelector('input').checked; tr.querySelector('input').checked ? tanl.add(t.id) : tanl.delete(t.id); tr.classList.toggle('sel', tanl.has(t.id)); yangilaLb(); hmCh(); }; tb.appendChild(tr); });
      const hmCh = () => { const k = ruy.filter(t => tanl.has(t.id)).length; sc.querySelector('[data-hm]').className = 'ch-cb ' + (k && k === ruy.length ? 'on' : k ? 'mx' : ''); };
      ft.innerHTML = `Строк: <select><option>50</option></select><span>1 - ${Math.min(50, ruy.length)} из ${ruy.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`;
    };
    q.querySelector('input').oninput = ch; yangilaLb(); ch();
    w.qidir = s => { q.querySelector('input').value = s; ch(); };
    return w;
  }

  // ======================= ОГРАНИЧЕНИЯ НА ПРОДАЖУ =======================
  AdminSim.sahifa('dop-cheklov', (A, bd) => {
    const { D, h } = A; const Mm = M(A); const bel = new Set();
    // etalon cheklov-royxat.png: hech narsa belgilanmaganda «Удалить» nofaol (kulrang, v-btn--disabled), belgilansa faol
    const udl = A.tugma('Удалить', 'lt', () => { if (!bel.size) return; A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { Mm.cheklovlar = Mm.cheklovlar.filter(c => !bel.has(c)); A.saqla(); A.yangila(); }]] }); });
    udl.classList.add('ch-ud');
    const udlH = () => { const on = bel.size > 0; udl.style.background = on ? '#E6143A' : 'rgba(0,0,0,.12)'; udl.style.color = on ? '#fff' : 'rgba(0,0,0,.26)'; udl.style.cursor = on ? '' : 'default';
      const b = udl.querySelector('b'); if (b) b.remove(); if (on) udl.insertAdjacentHTML('beforeend', `<b>${bel.size}</b>`); };
    A.sarlavha('Ограничения на продажу', { orqaga: () => A.och('dop'), tugmalar: [udl, A.tugma('Создать', '', yangi, true), A.yangilaTugma(), A.filtrTugma(), A.qidiruv(() => {})] });
    // etalon cheklov-royxat.png: sarlavha yonida «Система скидок» havolasi (asl: a._discount-system-link, ml-3)
    { const fb = A.app.querySelector('.hd .flt'); if (fb) { fb.querySelectorAll('svg,.fsep').forEach(e => e.remove()); fb.style.padding = '0 12px'; } }   // etalon: voronka belgisi yo'q, qizil nuqta «Фильтр» tugmasining o'zida
    { const tt = A.app.querySelector('.hd .tt'); if (tt) tt.after(h('a', null, 'Система скидок', 'margin-left:12px;color:#1976D2;text-decoration:underline;font-size:14px;cursor:pointer;white-space:nowrap')); }
    udlH();
    const ochir = c => A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { Mm.cheklovlar = Mm.cheklovlar.filter(x => x !== c); A.saqla(); A.yangila(); }]] });
    const jt = A.jadval({ jami: [], qatorlar: Mm.cheklovlar, ustunlar: [{ n: '', nh: '<input type="checkbox">', k: () => '<input type="checkbox" data-b>', w: 24 }, { n: 'Товар', k: c => A.esc(A.tovar(c.tovar).nom), w: 320, o: 's1' },
      { n: 'Производитель', k: c => A.esc(A.tovar(c.tovar).ich), w: 360, o: 's2' }, { n: 'Скидка', k: c => c.chegirmasiz ? '<span class="ch-x">✕</span>' : '<span class="ch-ok">✓</span>', w: 44 }, { n: 'Макс. кол-во в товарном чеке', k: c => c.max, o: 'n', w: 110 },
      { n: 'Дата создания', k: c => A.sanaVaqt(c.vaqt), w: 120 }, { n: 'Кем создан', k: () => 'apteka', w: 100 }, { n: 'Дата изменения', k: c => A.sanaVaqt(c.vaqt), w: 120 }, { n: 'Кем изменен', k: () => 'apteka', w: 100 },
      { n: '', k: () => `<span class="ch-tr" data-d>${SAVAT}</span>`, w: 26 }],
      ichki: (tr, c) => { tr.querySelector('[data-b]').onchange = e => { e.target.checked ? bel.add(c) : bel.delete(c); udlH(); }; tr.querySelector('[data-d]').onclick = () => ochir(c); } });
    jt.classList.add('ch-tb'); bd.appendChild(jt); jamiNol(A, jt);
    function yangi() {
      const tanl = new Set(); const t = h('div');
      const tt = tovarTanlash(A, tanl); t.appendChild(tt);
      const mx = A.maydon('Макс. кол-во в товарном чеке', 'number', '', { n: true }); mx.style.cssText = 'width:200px;margin-top:22px'; mx.inp.style.height = '40px'; t.appendChild(mx);
      const ch = A.belgi('Не участвует в скидках', false); ch.style.cssText = 'margin:16px 0 4px;font-size:14.5px;color:#374151;gap:12px'; t.appendChild(ch);
      const md = A.modal('Ограничения на продажу | Новый', t, { w: 720, tugmalar: [['Сохранить', '', () => {
        if (!tanl.size) { A.xabar('Выберите товар', 'e'); return false; } if (!num(mx.inp.value) && !ch.inp.checked) { mx.xato('Укажите количество'); return false; }
        tanl.forEach(id => { const o = Mm.cheklovlar.find(c => c.tovar === id) || (Mm.cheklovlar.push({ tovar: id }), Mm.cheklovlar[Mm.cheklovlar.length - 1]); Object.assign(o, { max: num(mx.inp.value) || '', chegirmasiz: ch.inp.checked, vaqt: vaqt(D) }); });
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
      md.el.classList.add('ch-md'); md.el.querySelector('.mh span').innerHTML = 'Ограничения на продажу | <small>Новый</small>';
      A.cheklovForma = { el: md.el, tt, mx, ch, tanl };
    }
  });

  // ======================= МИН. / МАКС. ОСТАТОК =======================
  // 01.12 — haqiqiy Admin (1.1.7) etaloni bo'yicha: oson-kassa-kurs/admin/etalon/minmax-royxat|filtr|sozlama|tahrir.png (+ dom/*.html).
  // Asboblar paneli (chapdan o'ngga): ✎ (o'chiq), 🗑 (o'chiq), «Поиск (F2)», ⟳ (och ko'k), «Фильтр» (oq, kontur, qizil nuqta),
  // «Настройки расчета» (kalkulyator, ko'k, qizil nuqta), sehrli tayoqcha (ko'k; vazifasi etalonda yo'q — simulyatsiyada xabar),
  // «›» — «Редактирование» sahifasi (asl: <a href=".../product-minimums/edit">), «Мин. / Макс. в EXCEL» (to'q sariq, menyuli), «Удалить по фильтру» (o'chiq).
  const MDI = {
    qalam: 'M14.06,9L15,9.94L5.92,19H5V18.08L14.06,9M17.66,3C17.41,3 17.15,3.1 16.96,3.29L15.13,5.12L18.88,8.87L20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18.17,3.09 17.92,3 17.66,3M14.06,6.19L3,17.25V21H6.75L17.81,9.94L14.06,6.19Z',
    savat: 'M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19M8,9H16V19H8V9M15.5,4L14.5,3H9.5L8.5,4H5V6H19V4H15.5Z',
    yangi: 'M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z',
    kalk: 'M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M19 19H5V5H19V19M6.2 7.7H11.2V9.2H6.2V7.7M13 15.8H18V17.3H13V15.8M13 13.2H18V14.7H13V13.2M8 18H9.5V16H11.5V14.5H9.5V12.5H8V14.5H6V16H8V18M14.1 10.9L15.5 9.5L16.9 10.9L18 9.9L16.6 8.5L18 7.1L16.9 6L15.5 7.4L14.1 6L13 7.1L14.4 8.5L13 9.9L14.1 10.9Z',
    tayoq: 'M7.5,5.6L5,7L6.4,4.5L5,2L7.5,3.4L10,2L8.6,4.5L10,7L7.5,5.6M19.5,15.4L22,14L20.6,16.5L22,19L19.5,17.6L17,19L18.4,16.5L17,14L19.5,15.4M22,2L20.6,4.5L22,7L19.5,5.6L17,7L18.4,4.5L17,2L19.5,3.4L22,2M13.34,12.78L15.78,10.34L13.66,8.22L11.22,10.66L13.34,12.78M14.37,7.29L16.71,9.63C17.1,10 17.1,10.65 16.71,11.04L5.04,22.71C4.65,23.1 4,23.1 3.63,22.71L1.29,20.37C0.9,20 0.9,19.35 1.29,18.96L12.96,7.29C13.35,6.9 14,6.9 14.37,7.29Z',
    filtrOch: 'M15 17H23V19H15V17M13 19.88C13.04 20.18 12.94 20.5 12.72 20.71C12.32 21.1 11.69 21.1 11.3 20.71L7.29 16.7C7.06 16.47 6.96 16.16 7 15.87V10.75L2.21 4.62C1.87 4.19 1.95 3.56 2.38 3.22C2.57 3.08 2.78 3 3 3V3H17V3C17.22 3 17.43 3.08 17.62 3.22C18.05 3.56 18.13 4.19 17.79 4.62L13 10.75V19.88M5.04 5L9 10.07V15.58L11 17.58V10.05L14.96 5H5.04Z',
    qidir: 'M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z',
  };
  const mdi = (d, s, c) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="${d}" fill="${c}"/></svg>`;
  const MM_CSS = `
  .ad .mm-ib { position:relative; width:30px; height:30px; border-radius:4px; display:grid; place-items:center; cursor:pointer; flex:none; background:#1976D2; box-shadow:0 1px 3px rgba(0,0,0,.18); }
  .ad .mm-ib.of { background:#E0E0E0; box-shadow:none; cursor:default; }
  .ad .mm-ib.lt { background:#6CA4FF; }
  .ad .mm-ib.wh { background:#fff; border:1px solid #D0D5DC; box-shadow:none; }
  .ad .mm-ib.or { background:#FF9800; }
  .ad .mm-ib.dl { background:#fff; border:1px solid #F3C9CB; box-shadow:none; cursor:default; }
  .ad .mm-ib .nq { position:absolute; right:-3px; top:-3px; width:8px; height:8px; border-radius:50%; background:#FF5252; }
  .ad .mm-ib .px { width:17px; height:17px; border-radius:3px; background:#fff; display:grid; place-items:center; }
  .ad .mm-ib .xl { width:18px; height:18px; display:grid; place-items:center; background:#fff; border-radius:2px; color:#1E7145; font:800 11px/1 'Segoe UI',sans-serif; }
  /* «Мин. / Макс. в EXCEL» — asl tugma (etalon/dom a3-minmax: excel-upload ikonkasi + «Мин. / Макс. в EXCEL» + menyu belgisi ⌄; Humoyun 03.12 — to'liq yozuv bilan) */
  .ad .mm-ib.mm-xlb { width:auto; padding:0 8px 0 6px; gap:7px; display:flex; align-items:center; }
  .ad .mm-ib.mm-xlb .xlt { color:#fff; font-size:13px; font-weight:500; letter-spacing:.2px; white-space:nowrap; }
  .ad .hd .srch.mm-q { width:190px; height:30px; background:#fff; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,.14); padding:0 8px 0 10px; margin:0 4px 0 8px; }
  .ad .hd .tt small { font-size:12px; color:#1F2937; margin-left:4px; }
  .ad .mm-dd { position:absolute; z-index:25; background:#fff; border-radius:4px; box-shadow:0 5px 18px rgba(0,0,0,.22); padding:4px 0; min-width:150px; }
  .ad .mm-dd div { height:32px; line-height:32px; padding:0 14px; font-size:13px; color:#1F2937; cursor:pointer; } .ad .mm-dd div:hover { background:#F1F4F9; }
  .ad .md.mm-md .mh { font-size:17px; height:52px; padding:0 14px 0 18px; }
  .ad .md.mm-md .mh .x { width:30px; height:30px; border-color:#3F4A63; }
  .ad .md.mm-md .mb { padding:6px 18px 10px; }
  .ad .md.mm-md .fld { margin-bottom:14px; } .ad .md.mm-md .fld label { font-size:12px; color:#4B5563; margin-bottom:5px; }
  .ad .md.mm-md .fld input, .ad .md.mm-md .fld select { height:34px; border-color:#B9C0C9; }
  .ad .md.mm-md .fld select { -webkit-appearance:none; appearance:none; background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 0h10L5 5z' fill='%23424242'/%3E%3C/svg%3E") right 14px center/10px 5px no-repeat; padding-right:34px; }   /* etalon minmax-filtr: har select o'ngida ▼ */
  .ad .md.mm-md .mf { padding:4px 25px 18px; gap:16px; } .ad .md.mm-md .mf .btn { height:34px; font-size:13px; font-weight:600; letter-spacing:.3px; }
  .ad .md.mm-md .mf .btn.rd { background:#FF5252; } .ad .md.mm-md .mf .btn.bl { background:#3874D8; }
  .ad .md.mm-md .row { display:flex; gap:20px; } .ad .md.mm-md .row > * { flex:1; }
  .ad .md.mm-md .rad { display:inline-flex; margin:2px 22px 4px 0; font-size:13px; color:#374151; }`;
  { const st = document.createElement('style'); st.textContent = MM_CSS; document.head.appendChild(st); }
  const mmS = (A) => { const { D } = A; const Mm = M(A); return Mm.mmSoz || (Mm.mmSoz = { dan: AdminData.kunQosh(D.bugun, -30), gacha: D.bugun, kunlar: 10, avto: '', qolda: '', yaxlit: 'Вверх', shart: 'qiymat', tovar: '', ich: '', fil: '', kat: '' }); };
  // jadval qatorlari (ro'yxat va «Редактирование» uchun umumiy)
  function mmQatorlar(A, q) {
    const { D } = A; const Mm = M(A); const S = mmS(A); const r = [];
    const fils = S.fil ? [S.fil] : D.filiallar.filter(f => f.tur === 'ТТ' || f.id === 'f0').map(f => f.id);
    fils.forEach(fil => { D.tovarlar.forEach(t => {
      const mm = Mm.minmax.find(m => m.tovar === t.id && m.filial === fil); const vt = Mm.vitrina.find(m => m.tovar === t.id && m.filial === fil);
      if (S.tovar && t.id !== S.tovar) return; if (S.ich && t.ich !== S.ich) return; if (S.kat && rxTur(t) !== S.kat) return;
      if (q && !t.nom.toLowerCase().includes(q) && !String(120000 + parseInt(t.id.slice(1)) * 37).includes(q)) return;
      const sot = (AdminM3.sotuv(D, fil, S.dan, S.gacha)[t.id] || 0) / t.qadoq, qol = AdminM3.qoldiq(D, t.id, fil) / t.qadoq;
      if (S.shart === 'qiymat' && !mm) return; if (S.shart === 'oborot' && !sot && !qol) return; if (S.shart === 'vitrina' && !vt) return;
      const ot = k => D.otkazlar.filter(o => o.tovar === t.id && o.filial === fil && o.avto === k && S[k ? 'avto' : 'qolda'] && o.sana >= AdminData.kunQosh(D.bugun, -num(S[k ? 'avto' : 'qolda']))).reduce((a, o) => a + (o.soni || 1), 0);
      r.push({ t, fil, mm, vt, sot, qol, qo: ot(false), av: ot(true), kat: RX[rxTur(t)] || '', kun: AdminM3.qoldiqKunlar(D, t.id, fil, S.dan, S.gacha), spros: AdminM3.spros(D, t.id, fil, { dan: S.dan, gacha: S.gacha, kunlar: num(S.kunlar), yaxlit: S.yaxlit }) });
    }); });
    return r;
  }
  // «Категория» ustuni — dori toifasi: «Rx (Рецептурные)» / «OTC (Безрецептурные)» / bo'sh (etalon dom/a3-minmax-oborot; ABCDE-XYZ kategoriyasi emas).
  // Simulyatsiya tovarlarida bu belgi yo'q — t.rx berilmagan bo'lsa tovar raqami bo'yicha (test ma'lumoti)
  const RX = { Rx: 'Rx (Рецептурные)', OTC: 'OTC (Безрецептурные)' };
  const rxTur = t => t.rx !== undefined ? t.rx : ['Rx', 'OTC', ''][(parseInt(String(t.id).slice(1)) || 0) % 3];
  AdminSim.rxTur = rxTur;
  const GEAR = '<svg viewBox="0 0 24 24" width="19" height="19" style="display:block;margin:0 auto"><path fill="#9AA3AF" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg>';
  const IBEL = '<i style="font-family:Georgia,serif;font-weight:700;font-size:15px">i</i>';
  const mmUst = (A, tahrir) => [{ n: 'Oson ID', k: r => 120000 + parseInt(r.t.id.slice(1)) * 37, o: 'n', w: 60 },
    { n: 'Товар', k: r => A.esc(r.t.nom), w: 230 }, { n: 'Производитель', k: r => A.esc(r.t.ich), w: 130 }, { n: 'Филиал', k: r => A.filial(r.fil).nom, w: 140 },
    { n: 'Продажи кол-во', k: r => A.fmtq(r.sot), o: 'n', w: 80 }, { n: 'Ручные отказы', k: r => r.qo, o: 'n', w: 70 }, { n: 'Авто отказы', k: r => r.av, o: 'n', w: 70 },
    { n: 'Присутствие в остатке/день', k: r => r.kun, o: 'n', w: 90 }, { n: 'Остатки', k: r => A.fmtq(r.qol), o: 'n', w: 70 }, { n: 'Спрос', k: r => A.fmtq(r.spros), o: 'n', w: 70 },
    { n: 'Мин. остаток', k: r => tahrir ? `<input class="ci mm-ci" data-mn value="${r.mm ? r.mm.min : 0}">` : (r.mm ? r.mm.min : 0), o: 'n', w: 80, cls: () => tahrir ? 'mm-tc' : '' },
    { n: 'Макс. остаток', k: r => tahrir ? `<input class="ci mm-ci" data-mx value="${r.mm ? r.mm.max : 0}">` : (r.mm ? r.mm.max : 0), o: 'n', w: 80, cls: () => tahrir ? 'mm-tc' : '' },
    { n: 'Выкладка', k: r => r.vt ? r.vt.soni : 0, o: 'n', w: 70 }, { n: 'Дата изменения', k: r => r.mm ? A.sanaVaqt(r.mm.sana) : '', w: 120, o: tahrir ? 's0' : '' }, { n: 'Кем изменен', k: r => r.mm ? r.mm.kim : '', w: 80 }]
    .concat(tahrir ? [] : [{ n: 'Категория', k: r => r.kat, w: 80 }]);
  const CX = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#1976D2" d="M12,2C17.53,2 22,6.47 22,12C22,17.53 17.53,22 12,22C6.47,22 2,17.53 2,12C2,6.47 6.47,2 12,2M15.59,7L12,10.59L8.41,7L7,8.41L10.59,12L7,15.59L8.41,17L12,13.41L15.59,17L17,15.59L13.41,12L17,8.41L15.59,7Z"/></svg>';
  const MM2_CSS = `.ad .md.mm-md .fld .mm-cx { display:none; position:absolute; right:38px; bottom:7px; }
  .ad .md.mm-md .fld.mm-on .mm-cx { display:block; } .ad .md.mm-md .fld.mm-dt .mm-cx { right:34px; }
  .ad .md.mm-md .fld.mm-on input, .ad .md.mm-md .fld.mm-on select, .ad .md.mm-md .fld.mm-op select { border:2px solid #1976D2; }
  .ad .md.mm-md .fld.mm-op select { background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 5h10L5 0z' fill='%231976D2'/%3E%3C/svg%3E"); }
  .ad .mm-dl { position:fixed; z-index:80; background:#fff; border-radius:4px; box-shadow:0 5px 5px -3px rgba(0,0,0,.2),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12); padding:6px 0; max-height:320px; overflow:hidden; }
  .ad .mm-dl > div { height:40px; display:flex; align-items:center; padding:0 16px; font-size:13px; color:#1F2937; cursor:pointer; white-space:nowrap; }
  .ad .mm-dl > div.on { background:#E3EDFB; color:#1976D2; } .ad .mm-dl > div.hv { background:#F1F4F9; }
  .ad .mm-dl.fil > div { height:52px; gap:36px; padding-left:18px; } .ad .mm-dl.fil > div.on { background:#fff; color:#1F2937; }
  .ad .mm-dl.fil .cb { width:18px; height:18px; border:2px solid #757575; border-radius:2px; flex:none; display:grid; place-items:center; }
  .ad .mm-dl.fil > div.on .cb { background:#1976D2; border-color:#1976D2; } .ad .mm-dl.fil > div.on .cb:after { content:''; width:5px; height:10px; border:solid #fff; border-width:0 2px 2px 0; transform:rotate(45deg) translate(-1px,-1px); }
  .ad table.g td.mm-tc { padding:3px 4px; } .ad table.g td.mm-tc input.mm-ci { height:26px; background:#F5F8FB; border:1px solid #E3E8EF; border-radius:2px; font-size:12px; }
  .ad table.g td.mm-tc input.mm-ci.ed { border:2px solid #4CAF50; background:#fff; } .ad table.g td.mm-tc input.mm-ci.cur { border:2px solid #E31B23; background:#fff; }
  .ad table.g tr.mm-ed td { background:#F2F2F2; } .ad table.g td .mm-del { display:inline-block; width:17px; height:17px; }`;
  { const st = document.createElement('style'); st.textContent = MM2_CSS; document.head.appendChild(st); }
  const tilOl = A => { const t = A.app.querySelector('.hd .til'); if (t) t.remove(); A.app.querySelectorAll('.mm-dd').forEach(e => e.remove()); };   // etalonda sarlavhada til tugmalari yo'q (ular chap menyuda)

  AdminSim.sahifa('dop-minmax', (A, bd) => {
    const { D, h } = A; const Mm = M(A); const S = mmS(A);
    let q = '';
    const ib = (cls, ich, t, fn, nuqta) => { const b = h('span', 'mm-ib ' + cls, ich + (nuqta ? '<i class="nq"></i>' : '')); b.title = t; if (fn) b.onclick = fn; return b; };
    const bQalam = ib('of', mdi(MDI.qalam, 18, 'rgba(0,0,0,.26)'), 'Редактировать'), bSavat = ib('of', mdi(MDI.savat, 18, 'rgba(0,0,0,.26)'), 'Удалить');
    const qd = A.qidiruv(v => { q = v; chiz(); }); qd.classList.add('mm-q');
    const yan = ib('lt', mdi(MDI.yangi, 19, '#fff'), 'Обновить', () => A.yangila());
    const bFiltr = ib('wh', '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" fill="#455A64"/></svg>', 'Фильтр', filtr, true); bFiltr.classList.add('flt');
    const bNastr = ib('', mdi(MDI.kalk, 19, '#fff'), 'Настройки расчета', sozlama, true);
    const bTayoq = ib('', mdi(MDI.tayoq, 18, '#fff'), 'Автозаполнение', () => avtoTol(A));
    const bTahrir = ib('', '<span class="px"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M9 5l7 7-7 7" fill="none" stroke="#1976D2" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>', 'Редактирование', () => A.och('dop-minmax-red'));
    const exB = ib('or mm-xlb', '<svg viewBox="0 0 24 24" width="22" height="22"><rect width="24" height="24" rx="5" fill="#fff"/><path d="M12.6 6.6h5.8v10.8h-5.8z" fill="#21A366"/><path d="M13.9 8.8h3.3M13.9 11h3.3M13.9 13.2h3.3M13.9 15.4h3.3" stroke="#fff" stroke-width="1.1"/><path d="M5.2 6.4l8.2-1.6v14.4l-8.2-1.6z" fill="#1E9E57"/><path d="M7.3 9.3l3.5 5.4M10.8 9.3l-3.5 5.4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg><span class="xlt">Мин. / Макс. в EXCEL</span><svg viewBox="0 0 24 24" width="18" height="18"><path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z" fill="#fff"/></svg>', 'Мин. / Макс. в EXCEL', () => xlMenyu());
    const bOch = ib('dl', mdi(MDI.filtrOch, 18, 'rgba(229,72,77,.45)'), 'Удалить по фильтру');
    A.sarlavha('Мин. / Макс. остаток', { orqaga: () => A.och('dop'), tugmalar: [bQalam, bSavat, qd, yan, bFiltr, bNastr, bTayoq, bTahrir, exB, bOch] });
    tilOl(A);
    const w = h('div'); bd.appendChild(w);
    const qatorlar = () => mmQatorlar(A, q);
    let tb;
    function chiz() {
      if (tb) tb.remove();
      tb = A.jadval({ jami: [], qatorlar: qatorlar(), ustunlar: [{ n: '', nh: '<input type="checkbox">', k: () => '<input type="checkbox">', w: 24 }].concat(mmUst(A, false)).concat([{ n: '', nh: GEAR, k: () => IBEL, w: 30 }]) });
      w.appendChild(tb); jamiNol(A, tb); A.mmJadval = tb;
    }
    chiz();
    // Excel tugmasi menyusi — asl tugmada menyu belgisi bor (aria-haspopup, «excel-menu-chevron»), lekin menyu ichi etalonda olinmagan:
    // band nomlari TAXMIN («Экспорт» — 18.2 [04:14], «Импорт» — 18.2 [17:00]). Etalon olinsa almashtiriladi.
    function xlMenyu() {
      const old = A.app.querySelector('.mm-dd'); if (old) { old.remove(); return null; }
      const r = exB.getBoundingClientRect(), ar = A.app.getBoundingClientRect(), sk = ar.width / A.app.offsetWidth || 1;
      const dd = h('div', 'mm-dd', '<div data-k="ex">Экспорт</div><div data-k="im">Импорт</div>');
      dd.style.left = ((r.right - ar.left) / sk - 150) + 'px'; dd.style.top = ((r.bottom - ar.top) / sk + 4) + 'px';
      dd.querySelector('[data-k=ex]').onclick = () => { dd.remove(); eksport(); };
      dd.querySelector('[data-k=im]').onclick = () => { dd.remove(); importOyna(A, () => chiz()); };
      A.app.appendChild(dd); A.mmMenyu = dd; return dd;
    }
    function eksport() { Mm.mmFayl = faylYasa(A, qatorlar()); A.saqla(); return xlOyna(A); }
    const SHART = [['qiymat', 'Показать только, если есть значения мин./макс'], ['oborot', 'Показать только товары в обороте'], ['hammasi', 'Показать вес справочник товары'], ['vitrina', 'Показать только товары с выкладкой']];
    // «Фильтр» (etalon minmax-filtr): Товар, Производитель, Филиал, Категория — select; «Условия отображения» — select; Сбросить (qizil) / Применить (ko'k)
    // «Условия отображения» variantlari: 1-si etalondan; qolganlari 18.2 [00:17] dan («Показать все товары справочника» — matni taxmin)
    function filtr() {
      const t = h('div');
      const tv = A.maydon('Товар', 'select', S.tovar, { variantlar: [['', '']].concat(D.tovarlar.map(x => [x.id, x.nom])) }), ich = A.maydon('Производитель', 'select', S.ich, { variantlar: [['', '']].concat([...new Set(D.tovarlar.map(x => x.ich))].map(x => [x, x])) });
      const fl = A.maydon('Филиал', 'select', S.fil, { variantlar: [['', '']].concat(D.filiallar.map(x => [x.id, A.filNom(x.id)])) });
      const kt = A.maydon('Категория', 'select', S.kat || '', { variantlar: [['', ''], ['Rx', RX.Rx], ['OTC', RX.OTC]] });
      const sh = A.maydon('Условия отображения', 'select', S.shart, { variantlar: SHART });
      t.append(tv, ich, fl, kt, sh);
      // ochiladigan ro'yxatlar (etalon a3-minmax-filtr-filial, a3-minmax-usloviya): «Филиал» — belgili ro'yxat maydon ostida; «Условия отображения» — ro'yxat maydon ustida,
      // tanlangani ko'k fonda; tanlangan filial maydoni — ko'k ramka va ko'k ⊗ (a3-minmax-filtr-oborot)
      [tv, ich, fl, kt, sh].forEach(x => { x.style.position = 'relative'; x.insertAdjacentHTML('beforeend', '<span class="mm-cx">' + CX + '</span>'); });
      const holat = () => fl.classList.toggle('mm-on', !!fl.inp.value);
      fl.tanla = v => { fl.inp.value = v; ddYop(); holat(); }; sh.tanla = v => { sh.inp.value = v; ddYop(); };
      fl.och = () => { ddYop(); fl.classList.add('mm-op'); const r = fl.inp.getBoundingClientRect(); const m = h('div', 'mm-dl fil');
        D.filiallar.forEach(x => { const d = h('div', x.id === fl.inp.value ? 'on' : '', `<span class="cb"></span><span>${A.esc(A.filNom(x.id))}</span>`); d.dataset.v = x.id; d.onclick = () => fl.tanla(x.id); m.appendChild(d); });
        m.style.cssText = `left:${r.left}px;top:${r.bottom + 2}px;width:${r.width}px`; A.app.appendChild(m); m.band = v => m.querySelector(`[data-v="${v}"]`); return m; };
      sh.och = () => { ddYop(); const r = sh.inp.getBoundingClientRect(); const m = h('div', 'mm-dl');
        SHART.forEach(([v, n]) => { const d = h('div', v === sh.inp.value ? 'on' : '', A.esc(n)); d.dataset.v = v; d.onclick = () => sh.tanla(v); m.appendChild(d); });
        m.style.cssText = `left:${r.left}px;top:${r.top + 4}px;width:${r.width}px`; A.app.appendChild(m); m.band = v => m.querySelector(`[data-v="${v}"]`); return m; };
      const ddYop = () => { A.app.querySelectorAll('.mm-dl').forEach(x => x.remove()); fl.classList.remove('mm-op'); };
      fl.inp.onmousedown = e => { e.preventDefault(); fl.och(); }; sh.inp.onmousedown = e => { e.preventDefault(); sh.och(); };
      holat();
      const md = A.modal('Фильтр', t, { w: 680, keng: true, tugmalar: [['Сбросить', 'rd', () => { Object.assign(S, { tovar: '', ich: '', fil: '', kat: '', shart: 'qiymat' }); A.saqla(); chiz(); }],
        ['Применить', 'bl', () => { Object.assign(S, { tovar: tv.inp.value, ich: ich.inp.value, fil: fl.inp.value, kat: kt.inp.value, shart: sh.inp.value }); A.saqla(); chiz(); }]] });
      md.el.classList.add('mm-md');
      A.mmFiltr = { el: md.el, tv, ich, fl, kt, sh, yop: ddYop }; return A.mmFiltr;
    }
    // «Настройки расчета» (etalon minmax-sozlama): Дата с (+ «Сегодня») | Дата до; Дни планирования | Учитывать авто отказы…; Учитывать ручные отказы…; Округление (radio)
    function sozlama() {
      const t = h('div');
      const dan = A.maydon('Дата с', 'date', S.dan), gacha = A.maydon('Дата до', 'date', S.gacha);
      const bug = h('a', null, 'Сегодня', 'display:block;text-align:right;font-size:13px;color:#2C6BD6;cursor:pointer;margin:-10px 0 8px'); bug.onclick = () => { dan.inp.value = D.bugun; };
      dan.style.position = 'relative'; dan.classList.add('mm-on', 'mm-dt'); dan.insertAdjacentHTML('beforeend', '<span class="mm-cx">' + CX + '</span>');
      const r1 = h('div', 'row'); const c1 = h('div'); c1.append(dan, bug); r1.append(c1, gacha);
      const kn = A.maydon('Дни планирования', 'number', S.kunlar, { n: true }), av = A.maydon('Учитывать авто отказы за последние (день)', 'number', S.avto, { n: true }), qo = A.maydon('Учитывать ручные отказы за последние (день)', 'number', S.qolda, { n: true });
      const r2 = h('div', 'row'); r2.append(kn, av); const r3 = h('div', 'row'); r3.append(qo, h('div'));
      const yl = h('div', null, 'Округление количества (вверх/вниз)', 'font-size:12px;color:#4B5563;margin:8px 0 4px');
      const yx = h('div', null, [['Без округления', 'Не округлять'], ['Вверх', 'Вверх'], ['Вниз', 'Вниз']].map(([v, n]) => `<label class="rad"><input type="radio" name="mmy" value="${v}"${S.yaxlit === v ? ' checked' : ''}>${n}</label>`).join(''));
      const yw = h('div'); yw.append(yl, yx);
      t.append(r1, r2, r3, yw);
      const md = A.modal('Настройки расчета', t, { w: 680, keng: true, tugmalar: [['Сбросить', 'rd', () => { Mm.mmSoz = null; A.saqla(); A.yangila(); }],
        ['Применить', 'bl', () => { Object.assign(S, { dan: dan.inp.value, gacha: gacha.inp.value, kunlar: num(kn.inp.value) || 10, avto: av.inp.value, qolda: qo.inp.value, yaxlit: yx.querySelector('input:checked').value }); A.saqla(); chiz(); }]] });
      md.el.classList.add('mm-md');
      A.mmSoz = { el: md.el, dan, gacha, bug, kn, av, qo, yx, yw }; return A.mmSoz;
    }
    A.minmaxSahifa = { chiz, sozlama, filtr, qatorlar, bTahrir, bNastr, bFiltr, exB, xlMenyu, eksport, yan, qd };
  });

  // «Мин. / Макс. остаток | Редактирование» (etalon minmax-tahrir): alohida sahifa, chap menyusiz; tepada faqat «Поиск (F2)» va ⟳.
  // Ustunlar ro'yxatdagidek, lekin belgilash katakchasi va «Категория» yo'q. Saqlash tugmasi yo'q: 18.2 [04:04] — Enter bosilganda kursor min ↔ maks va pastga o'tadi,
  // saqlangach «Дата изменения» / «Кем изменен» to'ladi. Simulyatsiyada qiymat Enter (yoki katakdan chiqish) bilan saqlanadi — asl dasturdagi aniq mexanizm etalonda ko'rinmagan (bo'sh jadval).
  AdminSim.sahifa('dop-minmax-red', (A, bd) => {
    const { D, h } = A; const Mm = M(A);
    A.toliq(true);
    let q = '';
    const qd = A.qidiruv(v => { q = v; chiz(); }); qd.classList.add('mm-q');
    const yan = h('span', 'mm-ib lt', mdi(MDI.yangi, 19, '#fff')); yan.title = 'Обновить'; yan.onclick = () => chiz();
    A.sarlavha('Мин. / Макс. остаток', { orqaga: () => A.och('dop-minmax'), tugmalar: [qd, yan] });
    tilOl(A);
    const tt = A.app.querySelector('.hd .tt'); tt.insertAdjacentHTML('beforeend', '<small>| Редактирование</small>');
    const w = h('div'); bd.appendChild(w);
    let tb;
    function chiz() {
      if (tb) tb.remove();
      tb = A.jadval({ jami: [], qatorlar: mmQatorlar(A, q), ustunlar: mmUst(A, true).concat([{ n: '', nh: GEAR, k: () => '<span class="mm-del" data-d></span>', w: 30 }]),
        ichki: (tr, r) => {
          const mn = tr.querySelector('[data-mn]'), mx = tr.querySelector('[data-mx]'); if (!mn) return;
          const yoz = () => { const a = num(mn.value), b = num(mx.value); let m = Mm.minmax.find(x => x.tovar === r.t.id && x.filial === r.fil);
            if (!a && !b) { Mm.minmax = Mm.minmax.filter(x => x !== m); } else { if (!m) { m = { tovar: r.t.id, filial: r.fil }; Mm.minmax.push(m); } Object.assign(m, { min: a, max: b, sana: vaqt(D), kim: D.foydalanuvchi }); }
            A.saqla(); r.mm = m && (a || b) ? m : null;
            const ths = [...tb.querySelectorAll('thead th')].map(x => x.textContent.trim());
            tr.children[ths.indexOf('Дата изменения')].textContent = r.mm ? A.sanaVaqt(r.mm.sana) : ''; tr.children[ths.indexOf('Кем изменен')].textContent = r.mm ? r.mm.kim : ''; };
          // o'zgartirilgan katak — yashil ramka, qator kulrang, oxirida qizil 🗑; faol katak — qizil ramka (o3-mm-tahrir-qiymat, a3-minmax-tahrir)
          const ozg = () => { [mn, mx].forEach(x => x.classList.toggle('ed', x.value !== x.defaultValue)); const e = mn.classList.contains('ed') || mx.classList.contains('ed'); tr.classList.toggle('mm-ed', e); tr.querySelector('[data-d]').innerHTML = e ? SAVAT : ''; };
          mn.oninput = mx.oninput = ozg; tr.ozg = ozg;
          tr.cur = el => { tb.querySelectorAll('.mm-ci.cur').forEach(x => x.classList.remove('cur')); if (el) el.classList.add('cur'); };
          mn.onchange = mx.onchange = yoz;
          mn.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); yoz(); mx.focus(); mx.select(); } };
          mx.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); yoz(); const nx = tr.nextElementSibling && tr.nextElementSibling.querySelector('[data-mn]'); if (nx) { nx.focus(); nx.select(); } } };
          tr.yoz = yoz;
        } });
      w.appendChild(tb); jamiNol(A, tb); A.mmJadval = tb;
    }
    chiz();
    A.minmaxTahrir = { chiz, qd, yan };
  });


  // ======================= 3.9 (30.11): МИН. / МАКС. В EXCEL va ИМПОРТ =======================
  // Asl «18.2» 04:14–19:44 (C.md 3.2 E, 3.3): faylda jadval ustunlari, boshida qizil «ID филиала», «ID товара» (o'chirilmaydi);
  // spiker misoli 15:20: min = ОКРУГЛВВЕРХ(Спрос/2;0), maks = Спрос; import 17:18: min = 0 bo'lgan qatorlar xato (aniq matn kadrda o'qilmagan — taxmin).
  const XL_U = ['ID филиала', 'ID товара', 'Oson ID', 'Товар', 'Производитель', 'Филиал', 'Продажи кол-во', 'Ручные отказы', 'Авто отказы', 'Присутствие в остатке/день', 'Остатки', 'Спрос',
    'Минимальный остаток', 'Максимальный остаток', 'Выкладка', 'Дата изменения', 'Кем изменен'];
  const XL_W = [70, 70, 64, 230, 120, 96, 76, 70, 64, 104, 64, 58, 104, 108, 66, 116, 76];
  const HARF = i => String.fromCharCode(65 + i);
  function faylYasa(A, rows) {
    const yx = n => Math.round(n * 100) / 100;
    return { nom: 'Мин. Макс. остаток.xlsx', formula: false, qatorlar: rows.map(r => ({ fil: r.fil, tovar: r.t.id, filId: 100 + (parseInt(r.fil.slice(1)) || 0), tovId: 5000 + parseInt(r.t.id.slice(1)), oson: 120000 + parseInt(r.t.id.slice(1)) * 37,
      nom: r.t.nom, ich: r.t.ich, filNom: A.filial(r.fil).nom, sot: yx(r.sot), qo: r.qo, av: r.av, kun: r.kun, qol: yx(r.qol), spros: r.spros, min: r.mm ? r.mm.min : 0, max: r.mm ? r.mm.max : 0,
      vit: r.vt ? r.vt.soni : 0, sana: r.mm ? A.sanaVaqt(r.mm.sana) : '', kim: r.mm ? r.mm.kim : '' })) };
  }
  // formulani qo'llash (min = ОКРУГЛВВЕРХ(L/2;0), maks = L) — fayl ichida
  function xlFormula(F) { F.formula = true; F.qatorlar.forEach(q => { q.min = Math.ceil(q.spros / 2 - 1e-9); q.max = q.spros; }); }
  const XL_CSS = `
  .ad .mm-xl { position:absolute; inset:0; background:#fff; z-index:22; display:flex !important; flex-direction:column; place-items:stretch; font-family:Calibri,'Segoe UI',sans-serif; font-size:13px; color:#111; }
  .ad .mm-xl .x1 { height:34px; flex:none; background:#1E7145; color:#fff; display:flex; align-items:center; gap:10px; padding:0 12px; font-family:'Segoe UI',sans-serif; font-size:13px; }
  .ad .mm-xl .x1 b { width:22px; height:22px; background:#fff; color:#1E7145; border-radius:3px; display:grid; place-items:center; font-weight:800; }
  .ad .mm-xl .x1 .w { margin-left:auto; letter-spacing:22px; }
  .ad .mm-xl .x2 { height:30px; flex:none; background:#F3F3F3; display:flex; align-items:center; gap:22px; padding:0 14px; color:#333; font-family:'Segoe UI',sans-serif; font-size:12px; border-bottom:1px solid #DADADA; }
  .ad .mm-xl .x2 .on { color:#1E7145; font-weight:600; border-bottom:2px solid #1E7145; padding-bottom:3px; }
  .ad .mm-xl .x3 { height:30px; flex:none; display:flex; align-items:center; border-bottom:1px solid #DADADA; font-size:13px; }
  .ad .mm-xl .x3 .nb { width:90px; height:22px; border:1px solid #C8C8C8; margin:0 8px; padding:0 6px; display:flex; align-items:center; }
  .ad .mm-xl .x3 .fx { color:#777; font-style:italic; padding:0 10px; border-left:1px solid #DADADA; border-right:1px solid #DADADA; }
  .ad .mm-xl .x3 .fm { padding-left:10px; }
  .ad .mm-xl .xg { flex:1; overflow:hidden; }
  .ad .mm-xl table { border-collapse:collapse; table-layout:fixed; }
  .ad .mm-xl td { border:1px solid #D4D4D4; height:22px; padding:0 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ad .mm-xl td.n { text-align:right; } .ad .mm-xl td.rn, .ad .mm-xl tr.cl td { background:#F2F2F2; color:#555; text-align:center; }
  .ad .mm-xl tr.th td { font-weight:700; white-space:normal; line-height:1.15; height:34px; text-align:center; font-size:12px; }
  .ad .mm-xl tr.th td.qz { background:#FF0000; color:#fff; }
  .ad .mm-xl td.sel { outline:2px solid #1E7145; outline-offset:-2px; }
  .ad .mm-xl .x4 { height:26px; flex:none; background:#F3F3F3; border-top:1px solid #DADADA; display:flex; align-items:center; padding:0 10px; gap:12px; font-family:'Segoe UI',sans-serif; font-size:12px; }
  .ad .mm-xl .x4 .sh { background:#fff; color:#1E7145; font-weight:600; padding:3px 14px; border-bottom:2px solid #1E7145; }
  .ad .mm-er { line-height:1.7; font-size:13px; max-height:260px; overflow:auto; } .ad .mm-er div { color:#E31B23; }`;
  { const st = document.createElement('style'); st.textContent = XL_CSS; document.head.appendChild(st); }
  function xlOyna(A) {
    const { h } = A; const Mm = M(A); const F = Mm.mmFayl; if (!F) return null;
    const old = A.app.querySelector('.mm-xl'); if (old) old.remove();
    const ov = h('div', 'ov mm-xl');   // .ov — A.och() yopadi
    ov.innerHTML = `<div class="x1"><b>X</b>${A.esc(F.nom)} — Excel<span class="w">–□✕</span></div>
      <div class="x2"><span>Файл</span><span class="on">Главная</span><span>Вставка</span><span>Разметка страницы</span><span>Формулы</span><span>Данные</span><span>Рецензирование</span><span>Вид</span></div>
      <div class="x3"><span class="nb" data-nb>A1</span><span class="fx">fx</span><span class="fm" data-fm></span></div><div class="xg"></div>
      <div class="x4"><span class="sh">Мин. Макс. остаток</span><span>+</span><span style="margin-left:auto">Готово</span></div>`;
    const g = ov.querySelector('.xg');
    const chiz = () => {
      const v = (q, j) => [q.filId, q.tovId, q.oson, A.esc(q.nom), A.esc(q.ich), A.esc(q.filNom), A.fmtq(q.sot), q.qo, q.av, q.kun, A.fmtq(q.qol), A.fmtq(q.spros), A.fmtq(q.min), A.fmtq(q.max), q.vit, q.sana, q.kim][j];
      let s = `<table style="width:${34 + XL_W.reduce((a, b) => a + b, 0)}px"><colgroup><col style="width:34px">${XL_W.map(w => `<col style="width:${w}px">`).join('')}</colgroup>`;
      s += '<tr class="cl"><td class="rn"></td>' + XL_U.map((u, j) => `<td>${HARF(j)}</td>`).join('') + '</tr>';
      s += '<tr class="th"><td class="rn">1</td>' + XL_U.map((u, j) => `<td class="${j < 2 ? 'qz' : ''}" data-u="${j}">${u}</td>`).join('') + '</tr>';
      F.qatorlar.forEach((q, i) => { s += `<tr data-i="${i}"><td class="rn">${i + 2}</td>` + XL_U.map((u, j) => `<td class="${j < 3 || j > 5 ? 'n' : ''}" data-u="${j}">${v(q, j)}</td>`).join('') + '</tr>'; });
      g.innerHTML = s + '</table>';
    };
    chiz();
    A.app.appendChild(ov);
    const uI = nom => XL_U.indexOf(nom);
    const api = {
      el: ov, chiz,
      kat: (i, nom) => { const tr = ov.querySelector(`tr[data-i="${i}"]`); return tr ? tr.querySelector(`[data-u="${uI(nom)}"]`) : null; },
      sarlavha: nom => ov.querySelector(`tr.th [data-u="${uI(nom)}"]`),
      ustun: nom => [...ov.querySelectorAll(`[data-u="${uI(nom)}"]`)],
      qator: i => ov.querySelector(`tr[data-i="${i}"]`),
      // katakni tanlash: nom maydoni va formula qatori (min/maks ustunida formula matni)
      tanla: (i, nom) => { ov.querySelectorAll('td.sel').forEach(x => x.classList.remove('sel')); const td = api.kat(i, nom); if (!td) return null; td.classList.add('sel');
        const L = HARF(uI('Спрос')), r = i + 2, j = uI(nom); ov.querySelector('[data-nb]').textContent = HARF(j) + r;
        ov.querySelector('[data-fm]').textContent = F.formula && nom === 'Минимальный остаток' ? `=ОКРУГЛВВЕРХ(${L}${r}/2;0)` : F.formula && nom === 'Максимальный остаток' ? `=${L}${r}` : td.textContent; return td; },
      formula: () => { xlFormula(F); A.saqla(); chiz(); },
      nollar: () => F.qatorlar.map((q, i) => q.min <= 0 ? i : -1).filter(i => i >= 0),
      nolOchir: () => { F.qatorlar = F.qatorlar.filter(q => q.min > 0); A.saqla(); chiz(); },
      yop: () => ov.remove(),
    };
    A.mmXl = api; return api;
  }
  function importQil(A, keyin) {
    const { D } = A; const Mm = M(A); const F = Mm.mmFayl;
    if (!F) { A.xabar('Файл не выбран', 'e'); return; }
    const xato = F.qatorlar.map((q, i) => q.min <= 0 ? i + 2 : 0).filter(Boolean);
    if (xato.length) {
      const md = A.modal('Ошибка импорта', `<div class="mm-er">${xato.map(r => `<div>Строка ${r}: Минимальный остаток должен быть больше 0</div>`).join('')}</div>`, { w: 460, tugmalar: [['Закрыть', '', null]] });
      A.mmImportXato = md; return md;
    }
    const sana = D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
    F.qatorlar.forEach(q => { let m = Mm.minmax.find(x => x.tovar === q.tovar && x.filial === q.fil); if (!m) { m = { tovar: q.tovar, filial: q.fil }; Mm.minmax.push(m); } Object.assign(m, { min: q.min, max: q.max, sana, kim: D.foydalanuvchi }); });
    A.saqla(); A.xabar('Успешно'); if (keyin) keyin();
  }
  // fayl tanlash — brauzerning klassik «Открытие» oynasi (otajon/o3-mm-import-fayl.png): sarlavha, manzil «Загрузки», «Упорядочить ▾ · Новая папка»,
  // chapda papkalar, o'ngda «Имя · Дата изменения · Тип · Размер» («Сегодня» guruhi), pastda «Имя файла», fayl turi, «Открыть» / «Отмена». Oyna — ekranning chap yuqorisida
  const FD_CSS = `.ad .mm-fdo { background:transparent; display:block; }
  .ad .mm-fd { position:absolute; left:10px; top:6px; width:930px; height:556px; background:#fff; border:1px solid #8C8C8C; box-shadow:0 8px 30px rgba(0,0,0,.35); font:12px 'Segoe UI',sans-serif; color:#1A1A1A; display:flex; flex-direction:column; }
  .ad .mm-fd .f1 { height:30px; display:flex; align-items:center; gap:8px; padding:0 10px; } .ad .mm-fd .f1 .x { margin-left:auto; font-size:14px; }
  .ad .mm-fd .f2 { height:36px; display:flex; align-items:center; gap:14px; padding:0 12px; color:#555; }
  .ad .mm-fd .f2 .ad1 { flex:1; height:24px; border:1px solid #D9D9D9; display:flex; align-items:center; padding:0 8px; color:#1A1A1A; } .ad .mm-fd .f2 .ad2 { width:150px; height:24px; border:1px solid #D9D9D9; display:flex; align-items:center; padding:0 8px; color:#777; }
  .ad .mm-fd .f3 { height:30px; display:flex; align-items:center; gap:22px; padding:0 14px; border-bottom:1px solid #EEE; }
  .ad .mm-fd .fb { flex:1; display:flex; min-height:0; } .ad .mm-fd .nv { width:118px; border-right:1px solid #EEE; padding:6px 0; } .ad .mm-fd .nv div { height:25px; display:flex; align-items:center; padding-left:14px; white-space:nowrap; overflow:hidden; }
  .ad .mm-fd .nv div.on { background:#CCE4F7; } .ad .mm-fd .ls { flex:1; padding:0 6px; overflow:hidden; }
  .ad .mm-fd .hr, .ad .mm-fd .r { display:grid; grid-template-columns:200px 112px 92px 60px; height:22px; align-items:center; } .ad .mm-fd .hr { color:#4C607A; height:26px; padding-left:20px; }
  .ad .mm-fd .r { padding-left:20px; cursor:default; } .ad .mm-fd .r span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .ad .mm-fd .r span:last-child { text-align:right; }
  .ad .mm-fd .r.on { background:#CCE4F7; } .ad .mm-fd .g { height:24px; display:flex; align-items:center; color:#1E3A6E; font-size:13px; padding-left:6px; }
  .ad .mm-fd .ke-xi2 { display:inline-block; width:12px; height:14px; background:#1E7145; border-radius:2px; margin-right:6px; vertical-align:-2px; }
  .ad .mm-fd .f4 { height:34px; display:flex; align-items:center; gap:8px; padding:0 12px; } .ad .mm-fd .f4 .nm { flex:1; height:22px; border:1px solid #7A9CC6; display:flex; align-items:center; padding:0 6px; }
  .ad .mm-fd .f4 .tp { width:140px; height:22px; border:1px solid #D9D9D9; display:flex; align-items:center; padding:0 6px; white-space:nowrap; overflow:hidden; }
  .ad .mm-fd .f5 { height:36px; display:flex; align-items:center; justify-content:flex-end; gap:10px; padding:0 12px; }
  .ad .mm-fd .f5 span { width:64px; height:22px; border:1px solid #CCC; display:grid; place-items:center; } .ad .mm-fd .f5 span.ok { border:2px solid #0067C0; }`;
  { const st = document.createElement('style'); st.textContent = FD_CSS; document.head.appendChild(st); }
  function importOyna(A, keyin) {
    const { D, h } = A; const Mm = M(A);
    const ov = h('div', 'ov mm-fdo'); const md = h('div', 'md mm-fd'); ov.appendChild(md);
    const fl = [[(Mm.mmFayl || {}).nom || 'Мин. Макс. остаток.xlsx', '12:41', '24 КБ'], ['Ҳисоб-фактура БУХ0095259.xlsx', '10:12', '18 КБ']];
    md.innerHTML = `<div class="f1"><span style="color:#1A73E8">●</span><span>Открытие</span><span class="x" data-x>✕</span></div>
      <div class="f2"><span>←</span><span>→</span><span>⌄</span><span>↑</span><span class="ad1"><span style="color:#1E7145;margin-right:6px">⬇</span>›  Загрузки</span><span>⌄</span><span>↻</span><span class="ad2">Поиск в: Загрузки</span></div>
      <div class="f3"><span>Упорядочить ▾</span><span>Новая папка</span><span style="margin-left:auto">☰ ▾</span><span>◫</span><span style="color:#1A73E8">?</span></div>
      <div class="fb"><div class="nv"><div class="on">⌂ Главная</div><div>▣ Галерея</div><div style="margin-top:8px">▭ Рабочий стол</div><div>⬇ Загрузки</div><div>▤ Документы</div><div>▨ Изображения</div><div>♫ Музыка</div><div>▶ Видео</div><div style="margin-top:8px">▭ Этот компьютер</div><div>◎ Сеть</div></div>
        <div class="ls"><div class="hr"><span>Имя</span><span>Дата изменения</span><span>Тип</span><span>Размер</span></div><div class="g">⌄ Сегодня</div>
        ${fl.map(([n, t, k], i) => `<div class="r" data-f="${i}"><span><i class="ke-xi2"></i>${A.esc(n)}</span><span>${A.sana(D.bugun)} ${t}</span><span>Лист Microsoft Ex...</span><span>${k}</span></div>`).join('')}
        <div class="r"><span>📁 Telegram Desktop</span><span>${A.sana(D.bugun)} 09:36</span><span>Папка с файлами</span><span></span></div></div></div>
      <div class="f4"><span>Имя файла:</span><span class="nm" data-nm></span><span class="tp">Пользовательские файлы (*.x ▾</span></div>
      <div class="f5"><span class="ok">Открыть ▾</span><span>Отмена</span></div>`;
    md.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { ov.remove(); if (r.dataset.f === '0') importQil(A, keyin); else A.xabar('Неверный формат файла', 'e'); });
    md.querySelector('[data-x]').onclick = () => ov.remove();
    A.app.appendChild(ov);
    A.mmImport = { el: md, yop: () => ov.remove(), tanla: i => { md.querySelectorAll('.r').forEach(x => x.classList.remove('on')); const r = md.querySelector(`[data-f="${i}"]`); if (r) { r.classList.add('on'); md.querySelector('[data-nm]').textContent = fl[i][0]; } return r; } };
    return A.mmImport;
  }
  // «Мин. / Макс. остаток | Автозаполнение» — haqiqiy test Admin 1.1.8 (16.12): chapda «Филиал(ы)» (Поиск (F2), hamma filiallar), o'ngda «Филиал(ы)»
  //   (Поиск (F4), faqat omborlar — «С»), pastda «Проценты», «Применить». Hisoblash qoidasi manbada yo'q — «Применить» faqat tekshiradi va xabar beradi (❓ Humoyunga).
  function avtoTol(A) {
    const { h } = A; const t = h('div'); t.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:18px';
    const tanL = new Set(), tanO = new Set();
    const pan = (fl, tan, ph, k) => { const p = h('div'); let q = '';
      const qi = h('input'); qi.placeholder = ph; qi.setAttribute('data-t', 'av-q-' + k); qi.style.cssText = 'width:100%;box-sizing:border-box;height:30px;border:1px solid #CBD2DB;border-radius:4px;padding:0 8px;margin:6px 0';
      const w = h('div'); w.style.cssText = 'height:420px;overflow:auto;border:1px solid #E0E4EA;font-size:12px';
      const chiz = () => { const r = fl.filter(f => !q || A.filNom(f.id).toLowerCase().includes(q));
        w.innerHTML = '<table style="width:100%;border-collapse:collapse"><thead><tr style="background:#F5F7FA"><th style="width:26px">№</th><th style="width:26px"><input type="checkbox"></th><th style="text-align:left">Наименование</th></tr></thead><tbody>' +
          r.map((f, i) => `<tr><td>${i + 1}</td><td><input type="checkbox" data-t="av-${k}-${A.esc(A.filNom(f.id))}" data-f="${A.esc(f.id)}"${tan.has(f.id) ? ' checked' : ''}></td><td>${A.esc(A.filNom(f.id))}</td></tr>`).join('') + '</tbody></table>';
        w.querySelectorAll('[data-f]').forEach(c => c.onchange = () => c.checked ? tan.add(c.dataset.f) : tan.delete(c.dataset.f));
        w.querySelector('thead input').onchange = e => { r.forEach(f => e.target.checked ? tan.add(f.id) : tan.delete(f.id)); chiz(); }; };
      qi.oninput = () => { q = qi.value.trim().toLowerCase(); chiz(); };
      p.append(h('div', null, '<b style="font-size:12px">Филиал(ы)</b>'), qi, w); chiz(); return p; };
    t.append(pan(A.D.filiallar.slice().sort((x, y) => (x.tur === 'С') - (y.tur === 'С')), tanL, 'Поиск (F2)', 'l'), pan(A.D.filiallar.filter(f => f.tur === 'С'), tanO, 'Поиск (F4)', 'o'));
    const pr = h('div', null, '<div style="font-size:12px;color:#555;margin-top:10px">Проценты</div><input data-t="av-foiz" type="number" style="width:128px;height:28px;border:1px solid #888;border-radius:4px;padding:0 6px">'); t.appendChild(pr);
    return U().modal(A, 'Мин. / Макс. остаток', 'Автозаполнение', t, 785, [['Применить', '', () => {
      if (!tanL.size || !tanO.size) { A.xabar('Выберите филиалы', 'w'); return false; }
      if (!pr.querySelector('input').value) { A.xabar('Укажите проценты', 'w'); return false; }
      A.xabar('Автозаполнение: hisoblash qoidasi simulyatsiyada hali yo\'q', 'w'); return false;
    }]]);
  }
  AdminSim.minmaxExcel = { faylYasa, xlFormula, xlOyna, importOyna, importQil };   // 3.9 (30.11): video uchun

  // ======================= АССОРТИМЕНТНОЕ ИСКЛЮЧЕНИЕ va ВЫКЛАДКА =======================
  function oddiyRoyxat(A, bd, tur) {
    const { D, h } = A; const Mm = M(A);
    const ist = tur === 'istisno', ruy = ist ? Mm.istisnolar : Mm.vitrina;
    const nom = ist ? 'Ассортиментное исключение' : 'Выкладка';
    A.sarlavha(nom, { orqaga: () => A.och('dop'), tugmalar: [A.tugma(ist ? 'Создать' : 'Добавить', '', yangi, true)].concat(ist ? [] : [A.tugma('Экспорт EXCEL', 'gh', () => A.excel())]).concat([A.qidiruv(() => {})]) });
    bd.appendChild(A.jadval({ qatorlar: ruy, ustunlar: [{ n: 'Наименование', k: r => A.esc(A.tovar(r.tovar).nom), w: 320 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.tovar).ich), w: 180 }, { n: 'Филиал', k: r => A.filial(r.filial).nom, w: 160 }]
      .concat(ist ? [{ n: 'Кем создан', k: () => 'apteka', w: 90 }, { n: 'Дата создания', k: r => A.sanaVaqt(r.vaqt), w: 120 }, { n: '', k: () => '<span data-d style="color:#E31B23;cursor:pointer">▮</span>', w: 24 }] : [{ n: 'Кол-во', k: r => r.soni, o: 'n', w: 80 }]),
      ichki: (tr, r) => { const d = tr.querySelector('[data-d]'); if (d) d.onclick = () => A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 340, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { Mm.istisnolar = Mm.istisnolar.filter(x => x !== r); A.saqla(); A.yangila(); }]] }); } }));
    function yangi() {
      const tanl = new Set(); const t = h('div'); t.appendChild(tovarTanlash(A, tanl));
      const fl = A.maydon('Филиал', 'select', 'f2', { variantlar: D.filiallar.map(x => [x.id, A.filNom(x.id)]) }); t.appendChild(fl);
      const sn = ist ? null : A.maydon('Кол-во', 'number', '', { n: true }); if (sn) t.appendChild(sn);
      A.modal(nom + ' | Новый', t, { w: 560, tugmalar: [['Сохранить', '', () => {
        if (!tanl.size) { A.xabar('Выберите товар', 'e'); return false; }
        tanl.forEach(id => ruy.push(ist ? { tovar: id, filial: fl.inp.value, vaqt: vaqt(D) } : { tovar: id, filial: fl.inp.value, soni: num(sn.inp.value) || 1 }));
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
    }
  }
  // ======================= 5.10 (05.12): «Выкладка», «Ассортиментное исключение», «Система баллов», «Типы денежных потоков», «Не показывать…», «Добавить балл по партиям» =======================
  // Etalon (test Admin 1.1.7, 05.12): oson-kassa-kurs/admin/etalon/a5-vykladka(-yangi), a5-istisno(-yangi), a5-ball(-yangi), a5-pul-turlari, a5-pul-yangi(-yonalish), a5-yashir,
  //   a5-ostatki-deystviya, a5-ostatki-ball-partiya; tuzilma — Otajon aka «18.1. Доп функции» (C.md 2). Umumiy qismlar — admin-m5-d.js (AdminSim.m5: jadval, fld, modal …).
  //   Video uchun: A.dop5 = { jadval, forma, … } — har sahifa ochilganda to'ladi. Hech narsa saqlanmaydi (forma faqat ko'rsatiladi), darsda «Сохранить» bosilmaydi.
  const U = () => AdminSim.m5;
  const sanaV = (A, kun) => AdminData.kunQosh(A.D.bugun, kun || 0).split('-').reverse().join('.');
  const delB = (A, matn) => { const b = A.h('span', 'm5-btn dis', matn || 'Удалить'); return b; };
  function tovarRoy(A, lbl) {
    const tanl = new Set(); const w = tovarTanlash(A, tanl); w.tanl = tanl;
    const lb = w.querySelector('.ch-lb'); if (lb && lbl) { const yan = () => { lb.innerHTML = tanl.size ? `${lbl} <span>(${tanl.size})</span>` : lbl; }; yan(); w.yan = yan; }
    w.belgila = (id, on = true) => { const t = A.D.tovarlar.find(x => x.id === id); w.qidir(''); const tr = [...w.querySelectorAll('tbody tr')].find(r => r.children[2] && r.children[2].textContent === (t || {}).nom); on ? tanl.add(id) : tanl.delete(id); if (tr) { tr.querySelector('input').checked = on; tr.classList.toggle('sel', on); } w.yan && w.yan(); return tr; };
    w.qator = id => { const t = A.D.tovarlar.find(x => x.id === id); return [...w.querySelectorAll('tbody tr')].find(r => r.children[2] && r.children[2].textContent === (t || {}).nom); };
    return w;
  }
  const filVar = A => A.D.filiallar.filter(f => f.tur === 'ТТ').map(f => `(ТТ) ${f.nom}`);
  // «Выкладка» (etalon a5-vykladka): ← · Добавить · Поиск (F2) · ⟳ · Фильтр · Экспорт EXCEL (xira); № Наименование Производитель Филиал Кол-во Дата создания Кем создан Дата изменения Кем изменен
  AdminSim.sahifa('dop-vitrina', (A, bd) => {
    const { jadval, btn, syncB, fltB, exB, qB, fld, modal, PEN } = U(); const Mm = M(A);
    const bD = btn(A, 'Добавить', '', () => forma());
    A.sarlavha('Выкладка', { orqaga: () => A.och('dop'), tugmalar: [bD, qB(A), syncB(A), fltB(A), exB(A, true)] });
    const tb = jadval(A, { toliq: 1, rows: Mm.vitrina, jami: () => ({}), jamiBosh: 1, ust: [{ n: 'Наименование', k: r => A.esc(A.tovar(r.tovar).nom), w: 260 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.tovar).ich), w: 170 },
      { n: 'Филиал', k: r => A.filial(r.filial).nom, w: 160 }, { n: 'Кол-во', k: r => r.soni, o: 'n', w: 120 }, { n: 'Дата создания', k: () => sanaV(A, -3) + ' 12:37', w: 130 }, { n: 'Кем создан', k: () => 'apteka', w: 100 },
      { n: 'Дата изменения', k: () => sanaV(A, -3) + ' 12:37', w: 130 }, { n: 'Кем изменен', k: () => 'apteka', w: 100 }], ik: () => PEN + U().SAV, ikW: 64 });
    bd.appendChild(tb);
    // «Выкладка | Новая» (etalon a5-vykladka-yangi: 1100×572): Товары (qidiruv + belgilash ro'yxati), Филиал, Кол-во, «Сохранить»
    function forma() {
      const t = A.h('div'); const tr = tovarRoy(A, 'Товары'); const F = { tr, fil: fld(A, 'Филиал', 'sel', '', { variantlar: filVar(A) }), soni: fld(A, 'Кол-во', 'num', '') };
      F.fil.style.marginTop = '14px'; F.soni.style.width = '200px'; t.append(tr, F.fil, F.soni);
      const m = modal(A, 'Выкладка', 'Новая', t, 1100, [['Сохранить', '', () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; }]]);
      Object.assign(F, { el: m.el, yop: m.yop }); A.dop5.vf = F; return F;
    }
    A.dop5 = { jadval: tb, dobavit: bD, forma };
  });
  // «Ассортиментное исключение» (etalon a5-istisno): ← · Удалить (o'chiq) · Создать · Обновить · Фильтр · Поиск; № ☐ Наименование ↑1 Производитель ↑2 Филиал Дата создания Кем создан Дата изменения Кем изменен
  AdminSim.sahifa('dop-istisno', (A, bd) => {
    const { jadval, btn, fltB, qB, fld, modal } = U(); const Mm = M(A);
    const bC = btn(A, 'Создать', '', () => forma());
    A.sarlavha('Ассортиментное исключение', { orqaga: () => A.och('dop'), tugmalar: [delB(A), bC, btn(A, 'Обновить', 'lt'), fltB(A), qB(A)] });
    const CBX = '<span class="ch-cb"></span>';
    const tb = jadval(A, { toliq: 1, rows: Mm.istisnolar, jami: () => ({}), jamiBosh: 1, ust: [{ n: '', nh: CBX, k: () => CBX, w: 30 }, { n: 'Наименование', sa: 1, k: r => A.esc(A.tovar(r.tovar).nom), w: 270 },
      { n: 'Производитель', sa: 2, k: r => A.esc(A.tovar(r.tovar).ich), w: 180 }, { n: 'Филиал', k: r => A.filial(r.filial).nom, w: 150 }, { n: 'Дата создания', k: r => A.sanaVaqt(r.vaqt), w: 130 }, { n: 'Кем создан', k: () => 'apteka', w: 100 },
      { n: 'Дата изменения', k: r => A.sanaVaqt(r.vaqt), w: 130 }, { n: 'Кем изменен', k: () => 'apteka', w: 100 }], ik: () => U().SAV, ikW: 40 });   // 09.12 (a5-dop-istisno): qator oxirida qizil 🗑
    bd.appendChild(tb);
    // «Ассортиментное исключение | Новый» (etalon a5-istisno-yangi: 720): Товар(ы), Филиал; «Сохранить/Продолжить» · «Сохранить»
    function forma() {
      const t = A.h('div'); const tr = tovarRoy(A, 'Товар(ы)'); const F = { tr, fil: fld(A, 'Филиал', 'sel', '', { variantlar: filVar(A) }) }; F.fil.style.marginTop = '14px'; t.append(tr, F.fil);
      const no = () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; };
      const m = modal(A, 'Ассортиментное исключение', 'Новый', t, 720, [['Сохранить/Продолжить', 'f1', no], ['Сохранить', 'f1', no]]); m.el.querySelector('.mf').style.gap = '16px';
      Object.assign(F, { el: m.el, yop: m.yop }); A.dop5.if = F; return F;
    }
    A.dop5 = { jadval: tb, sozdat: bC, forma };
  });
  // «Система баллов» (etalon a5-ball): yorliqlar Все | Активные | Прошедшие; ← · Удалить(Отменить) (o'chiq) · Создать · ⟳ · Экспорт · Импорт/Экспорт (to'q sariq) · Фильтр · Поиск
  AdminSim.sahifa('dop-ball', (A, bd) => {
    const { jadval, btn, syncB, fltB, qB, fld, modal } = U(); const { h } = A;
    const bC = btn(A, 'Создать', '', () => forma());
    const bE = A.h('span', 'm5-ex', 'Экспорт'); bE.style.border = 'none';
    A.sarlavha('Система баллов', { orqaga: () => A.och('dop'), tugmalar: [delB(A, 'Удалить(Отменить)'), bC, syncB(A), bE, U().ieBtn(A, 'Система баллов'), fltB(A), qB(A)] });
    const box = h('div', 'm5-part'); box.style.cssText = 'top:6px;bottom:6px';
    const tabs = h('div', 'm5-tabs', '<span>Все</span><span class="on" style="color:#22A45D;border-bottom-color:#22A45D">Активные</span><span style="color:#E5484D">Прошедшие</span>');
    const CBX = '<span class="ch-cb"></span>';
    const t0 = A.D.tovarlar[3] || {};
    const rows = [{ fil: 'Аптека №2', oid: '104 765', nom: t0.nom, ich: t0.ich, ball: '500', tip: 'Фиксированный', lvl: 'Партия', d1: sanaV(A, -3), d2: sanaV(A, 10), post: 'Фарм Альянс', srok: '01.01.2028', ser: '', part: '169' }];
    const tb = jadval(A, { toliq: 1, rows, ust: [{ n: '', nh: CBX, k: () => CBX, w: 30 }, { n: 'Филиал', sa: 1, k: r => r.fil, w: 120 }, { n: 'Oson ID', k: r => r.oid, w: 70, o: 'n' }, { n: 'Наименование', sa: 2, k: r => A.esc(r.nom), w: 230 },
      { n: 'Производитель', sa: 3, k: r => A.esc(r.ich), w: 160 }, { n: 'Балл', k: r => r.ball, o: 'n', w: 70 }, { n: 'Тип (балл)', k: r => r.tip, w: 110 },
      { n: 'Уровень (балл)', k: r => `<span style="background:#4CAF50;color:#fff;padding:2px 6px;border-radius:2px">${r.lvl}</span>`, w: 90 }, { n: 'Дата с', k: r => r.d1, w: 90 }, { n: 'По', k: r => r.d2, w: 90 },
      { n: 'Поставщик', k: r => r.post, w: 120 }, { n: 'Срок годности', k: r => r.srok, w: 100 }, { n: 'Серия', k: r => r.ser, w: 70 }, { n: 'Партия', k: r => r.part, w: 70, o: 'n' }] });
    tb.querySelector('tbody tr').firstElementChild.textContent = '';
    box.append(tabs, tb); bd.appendChild(box);
    // «Система баллов | Новый» (etalon a5-ball-yangi: 600×503): Филиал · Наименование · Дата с | По (+ qizil izoh) · Тип | Балл (Фиксированный|Процент) · «Сохранить»
    function forma() {
      const t = h('div'); const F = {};
      F.fil = fld(A, 'Филиал', 'sel', '', { variantlar: filVar(A) }); F.nom = fld(A, 'Наименование', 'sel', '', { variantlar: A.D.tovarlar.slice(0, 6).map(x => x.nom) });
      const r1 = h('div', 'm5-row'); F.d1 = fld(A, 'Дата с', 'sana', sanaV(A)); F.d2 = fld(A, 'По', 'sana', ''); F.d2.hint('«Дата» должна быть больше, чем «' + A.D.bugun + '»'); r1.append(F.d1, F.d2);
      const r2 = h('div', 'm5-row'); F.tip = fld(A, 'Тип', 'sel', 'Фиксированный', { variantlar: ['Фиксированный', 'Процент'], ozg: v => F.tipQoy(v) }); F.ball = fld(A, 'Балл (Фиксированный)', 'num', ''); r2.append(F.tip, F.ball);
      F.tipQoy = v => { F.tip.qiy(v); F.ball.querySelector('label').textContent = 'Балл (' + v + ')'; };
      t.append(F.fil, F.nom, r1, r2);
      const m = modal(A, 'Система баллов', 'Новый', t, 600, [['Сохранить', '', () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; }]]);
      Object.assign(F, { el: m.el, yop: m.yop }); A.dop5.bf = F; return F;
    }
    A.dop5 = { jadval: tb, sozdat: bC, tabs, forma };
  });
  // «Типы денежных потоков» (etalon a5-pul-turlari): ← · Добавить · Обновить · Фильтр; № Наименование Направление Дата создания Кем создан Дата изменения Кем изменен (+ yoqish, qalamcha)
  AdminSim.sahifa('dop-pul', (A, bd) => {
    const { jadval, btn, fltB, fld, modal, PEN } = U();
    const bD = btn(A, 'Добавить', '', () => forma());
    A.sarlavha('Типы денежных потоков', { orqaga: () => A.och('dop'), tugmalar: [bD, btn(A, 'Обновить', 'lt'), fltB(A)] });
    const rows = [['Инкассация', 'Расход'], ['Прочие приходы', 'Приход'], ['Прочие расходы', 'Расход']];
    const tb = jadval(A, { toliq: 1, rows, ust: [{ n: 'Наименование', k: r => r[0] }, { n: 'Направление', k: r => r[1], w: 90 }, { n: 'Дата создания', k: () => '25.04.2024 00:21', w: 130 }, { n: 'Кем создан', k: () => 'db', w: 60 },
      { n: 'Дата изменения', k: () => '25.04.2024 00:21', w: 130 }, { n: 'Кем изменен', k: () => 'db', w: 60 }], ik: () => '<span class="m5-sw"></span>' + PEN, ikW: 80 });
    bd.appendChild(tb);
    // «Тип денежных потоков | Новый» (etalon a5-pul-yangi: 500×284): Название, Направление (Приход | Расход), «Сохранить»
    function forma() {
      const t = A.h('div'); const F = { nom: fld(A, 'Название', 'text', ''), yon: fld(A, 'Направление', 'sel', '', { variantlar: ['Приход', 'Расход'] }) }; t.append(F.nom, F.yon);
      const m = modal(A, 'Тип денежных потоков', 'Новый', t, 500, [['Сохранить', '', () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; }]]);
      Object.assign(F, { el: m.el, yop: m.yop }); A.dop5.pf = F; return F;
    }
    A.dop5 = { jadval: tb, dobavit: bD, forma };
  });

  // ===== o'quvchi rejimi (16.12, haqiqiy test Admin 1.1.8 da ko'rildi): tovar tanlash oynasi — Поиск (F2) · № ☐ Наименование ↑1 Производитель ↑2 · «Строк 50 … из N»
  const TL5 = () => AdminSim.talaba && AdminSim.talaba();
  const vaqt5 = A => A.D.bugun + 'T' + new Date().toTimeString().slice(0, 8);
  function tovarTanla(A, tt, kichik, tugmalar, o = {}) {
    const { h } = A; const t = h('div'); let q = ''; const tan = new Set();
    const qi = h('input'); qi.placeholder = 'Поиск (F2)'; qi.setAttribute('data-t', 'tt-q'); qi.style.cssText = 'width:100%;box-sizing:border-box;height:32px;border:1px solid #CBD2DB;border-radius:4px;padding:0 8px;margin-bottom:8px';
    const w = h('div'); w.style.cssText = 'height:430px;overflow:auto;border:1px solid #E0E4EA';
    const ro = () => A.D.tovarlar.filter(x => x.faol !== false && !(o.chiqar || []).includes(x.id) && (!q || (x.nom + ' ' + (x.ich || '')).toLowerCase().includes(q))).sort((a, b) => a.nom.localeCompare(b.nom, 'ru'));
    const chiz = () => { const r = ro();
      w.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#F5F7FA"><th style="width:30px">№</th><th style="width:26px"><input type="checkbox" data-t="tt-hammasi"></th><th style="text-align:left">Наименование <sup>↑1</sup></th><th style="text-align:left;width:220px">Производитель <sup>↑2</sup></th></tr></thead><tbody>` +
        r.map((x, i) => `<tr data-id="${A.esc(x.id)}"><td>${i + 1}</td><td><input type="checkbox" data-t="tt-${A.esc(x.nom)}"${tan.has(x.id) ? ' checked' : ''}></td><td>${A.esc(x.nom)}</td><td>${A.esc(x.ich || '')}</td></tr>`).join('') + '</tbody></table>' +
        (r.length ? '' : '<div style="text-align:center;color:#999;padding:8px">Отсутствуют данные</div>');
      w.querySelectorAll('tbody tr').forEach(tr => { const c = tr.querySelector('input'); c.onchange = () => c.checked ? tan.add(tr.dataset.id) : tan.delete(tr.dataset.id); });
      const ha = w.querySelector('[data-t=tt-hammasi]'); ha.onchange = () => { r.forEach(x => ha.checked ? tan.add(x.id) : tan.delete(x.id)); chiz(); };
    };
    qi.oninput = () => { q = qi.value.trim().toLowerCase(); chiz(); };
    const ft = h('div'); ft.style.cssText = 'font-size:12px;color:#555;text-align:right;margin-top:6px'; ft.textContent = `Строк: 50   1 - 50 из ${A.D.tovarlar.length}`;
    if (o.sarlavha) t.appendChild(h('div', null, `<b style="font-size:12px">${A.esc(o.sarlavha)}</b>`));
    t.append(qi, w, ft); chiz();
    const m = U().modal(A, tt, kichik, t, o.w || 620, tugmalar.map(([n, cls, fn]) => [n, cls, () => { if (!tan.size) { A.xabar('Выберите товар', 'w'); return false; } return fn([...tan], () => { tan.clear(); chiz(); }); }]));
    return Object.assign(m, { tanla: id => { tan.add(id); chiz(); } });
  }
  // «Не показывать товары в справочнике "Oson Apteka"» (etalon a5-yashir): ← · Удалить (o'chiq) · Добавить · ⟳ · Поиск; № ☐ Наименование ↑1 Производитель ↑2 Дата создания Кем создан Дата изменения Кем изменен
  AdminSim.sahifa('dop-yashir', (A, bd) => {
    const { jadval, btn, syncB, qB } = U();
    const YS = () => A.D.yashirin || (A.D.yashirin = []);
    const bD = btn(A, 'Добавить', '', () => !TL5() ? A.xabar('Добавить: simulyatsiyada forma yo\'q', 'w') : tovarTanla(A, 'Не показывать товары в справочнике "Oson Apteka"', 'Новый', [['Добавить', '', ids => {
      ids.forEach(id => YS().push({ tovar: id, yaratildi: vaqt5(A), kim: 'apteka' })); A.saqla(); A.xabar('Успешно'); A.yangila(); }]], { sarlavha: 'Товар(ы)', chiqar: YS().map(x => x.tovar) }));
    A.sarlavha('Не показывать товары в справочнике "Oson Apteka"', { orqaga: () => A.och('dop'), tugmalar: [delB(A), bD, syncB(A), qB(A)] });
    const CBX = '<span class="ch-cb"></span>';
    const tv = r => A.D.tovarlar.find(x => x.id === r.tovar) || {};
    const tb = jadval(A, { toliq: 1, rows: TL5() ? YS() : [], jami: () => ({}), jamiBosh: 1, ust: [{ n: '', nh: CBX, k: () => CBX, w: 30 }, { n: 'Наименование', sa: 1, k: r => A.esc(tv(r).nom || ''), w: 300 }, { n: 'Производитель', sa: 2, k: r => A.esc(tv(r).ich || ''), w: 300 },
      { n: 'Дата создания', k: r => r.yaratildi ? A.sanaVaqt(r.yaratildi) : '', w: 130 }, { n: 'Кем создан', k: r => r.kim || '', w: 90 }, { n: 'Дата изменения', k: r => r.yaratildi ? A.sanaVaqt(r.yaratildi) : '', w: 130 }, { n: 'Кем изменен', k: r => r.kim || '', w: 90 }] });
    bd.appendChild(tb); A.dop5 = { jadval: tb, dobavit: bD };
  });
  // ======================= 09.12 (5.10, fidbek 315): «Представитель товаров», «Система скидок» =======================
  // Etalon: oson-kassa-kurs/admin/etalon/dom/a5-predstavitel.html, a5-skidka.html, a5-skidka-yangi.html (test Admin 1.1.7, faqat ko'rildi)
  const IK_SYNC = '<svg viewBox="0 0 24 24" width="19" height="19"><path fill="#fff" d="M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z"/></svg>';
  const IK_PLUS = '<svg viewBox="0 0 24 24" width="19" height="19"><path fill="#fff" d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"/></svg>';
  const IK_FLT = '<svg viewBox="0 0 24 24" width="19" height="19"><path d="M20.6 4.1V6.3C20.6 7.1 20.1 8.1 19.6 8.6L15.3 12.4C14.7 12.9 14.3 13.9 14.3 14.7V19C14.3 19.6 13.9 20.4 13.4 20.7L12 21.6C10.7 22.4 8.9 21.5 8.9 19.9V14.6C8.9 13.9 8.5 13 8.1 12.5L7.63 12.01C7.32 11.68 7.26 11.18 7.51 10.79L12.63 2.57C12.81 2.28 13.13 2.1 13.48 2.1H18.6C19.7 2.1 20.6 3 20.6 4.1Z" fill="#676B92"/><path d="M10.35 3.63L6.8 9.32C6.46 9.87 5.68 9.95 5.23 9.48L4.3 8.5C3.8 8 3.4 7.1 3.4 6.5V4.2C3.4 3 4.3 2.1 5.4 2.1H9.5C10.28 2.1 10.76 2.96 10.35 3.63Z" fill="#676B92"/></svg>';
  // «Представитель товаров» (a5-predstavitel): sarlavha faqat ← va nom; chapda tor panel (col-4): Поиск (F2) · ⟳ (och ko'k) · voronka (qizil nuqta) · + (och ko'k);
  //   jadval № · Ф.И.О · Описание · Дата создания · Кем создан · Дата изменения · Кем изменен; bo'sh — «Отсутствуют данные»
  AdminSim.sahifa('dop-vakil', (A, bd) => {
    const { jadval, qB, fld, modal } = U(); const { h } = A;
    A.sarlavha('Представитель товаров', { orqaga: () => A.och('dop') });
    const box = h('div', 'm5-part'); box.style.cssText = 'left:7px;right:auto;width:604px;top:0;bottom:8px';
    const tl = h('div'); tl.style.cssText = 'height:40px;flex:none;display:flex;align-items:center;justify-content:flex-end;gap:6px';
    const kv = (html, bg) => { const b = h('span', null, html); b.style.cssText = `width:32px;height:29px;border-radius:4px;display:grid;place-items:center;background:${bg};position:relative;cursor:pointer`; return b; };
    const q = qB(A); const fl = kv(IK_FLT, '#fff'); fl.insertAdjacentHTML('beforeend', '<i style="position:absolute;right:-1px;top:-1px;width:7px;height:7px;border-radius:50%;background:#FF5252"></i>');
    const bP = kv(IK_PLUS, '#6CA4FF'); bP.setAttribute('data-t', 'vk-plus'); bP.onclick = () => TL5() ? vForma() : A.xabar('Добавить: simulyatsiyada forma yo\'q', 'w');
    tl.append(q, kv(IK_SYNC, '#6CA4FF'), fl, bP);
    const tb = jadval(A, { rows: [], ust: [{ n: 'Ф.И.О', k: () => '', w: 58 }, { n: 'Описание', k: () => '', w: 88 }, { n: 'Дата создания', k: () => '', w: 105 }, { n: 'Кем создан', k: () => '', w: 102 },
      { n: 'Дата изменения', k: () => '', w: 105 }, { n: 'Кем изменен', k: () => '', w: 110 }] });
    tb.querySelector('table').style.width = '100%';
    box.append(tl, tb); bd.appendChild(box);
    A.dop5 = { jadval: tb, dobavit: bP };
    if (!TL5()) return;
    // o'quvchi rejimi (16.12, haqiqiy test Admin 1.1.8): «Представитель товаров | Новый» — Ф.И.О, Описание, «Сохранить»; qatorda faollik va ✎;
    //   qator tanlansa o'ngda «Товары» paneli (Поиск (F4) · ⟳ · +): № · Наименование · Дата создания · Кем создан · Дата изменения · Кем изменен;
    //   «+» — vakil nomi sarlavhali tovar tanlash oynasi: «Сохранить / Продолжать» va «Сохранить». Ma'lumot D.vakillar ga yoziladi — 13-hisobot shundan o'qiydi.
    const VK = () => A.D.vakillar || (A.D.vakillar = []);
    let tanV = null, q2 = '';
    const tvN = id => A.D.tovarlar.find(x => x.id === id) || {};
    const chizL = () => {
      tbL.qayta(VK());
      tbL.querySelectorAll('tbody tr.r').forEach((tr, i) => { const v = VK()[i]; tr.setAttribute('data-t', 'vk-' + v.fio); if (v.id === tanV) tr.classList.add('sel');
        tr.onclick = e => { if (e.target.closest('[data-sw]')) { v.faol = v.faol === false; A.saqla(); return chizL(); } if (e.target.closest('[data-pen]')) return vForma(v); tanV = v.id; chizL(); chizO(); }; });
    };
    const ust0 = [{ n: 'Ф.И.О', k: v => A.esc(v.fio), w: 90 }, { n: 'Описание', k: v => A.esc(v.izoh || ''), w: 88 }, { n: 'Дата создания', k: v => A.sanaVaqt(v.yaratildi), w: 105 }, { n: 'Кем создан', k: () => 'apteka', w: 70 },
      { n: 'Дата изменения', k: v => A.sanaVaqt(v.ozgardi || v.yaratildi), w: 105 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 },
      { n: '', k: v => '<span data-sw class="m5-sw' + (v.faol === false ? ' off' : '') + '"></span><span data-pen style="cursor:pointer;margin-left:6px">✎</span>', w: 64 }];
    const tbL = jadval(A, { rows: VK(), ust: ust0 }); tb.replaceWith(tbL); A.dop5.jadval = tbL;
    tbL.querySelector('table').style.width = '100%';
    const box2 = h('div', 'm5-part'); box2.style.cssText = 'left:622px;right:7px;top:0;bottom:8px;display:flex;flex-direction:column'; bd.appendChild(box2);
    function chizO() {
      box2.innerHTML = ''; const v = VK().find(x => x.id === tanV);
      const tl2 = h('div'); tl2.style.cssText = 'height:40px;flex:none;display:flex;align-items:center;gap:6px';
      const ttl = h('span', null, 'Товары'); ttl.style.cssText = 'font-size:16px;margin-right:auto';
      const qi = h('input'); qi.placeholder = 'Поиск (F4)'; qi.value = q2; qi.style.cssText = 'width:170px;height:28px;border:1px solid #CBD2DB;border-radius:4px;padding:0 8px';
      qi.oninput = () => { q2 = qi.value.trim().toLowerCase(); jd(); };
      const p2 = kv(IK_PLUS, '#6CA4FF'); p2.setAttribute('data-t', 'vk-tovar-plus');
      p2.onclick = () => { if (!v) return A.xabar('Выберите представителя', 'w');
        const qo = (ids, tozala) => { v.tovarlar = [...new Set((v.tovarlar || []).concat(ids))]; v.tvSana = Object.assign(v.tvSana || {}, Object.fromEntries(ids.map(i => [i, vaqt5(A)]))); A.saqla(); A.xabar('Успешно'); tozala(); jd(); };
        tovarTanla(A, v.fio, '', [['Сохранить / Продолжать', '', (ids, t) => { qo(ids, t); return false; }], ['Сохранить', '', (ids, t) => { qo(ids, t); }]], { sarlavha: 'Товары', chiqar: v.tovarlar || [], w: 700 }); };
      tl2.append(ttl, qi, kv(IK_SYNC, '#6CA4FF'), p2);
      const w2 = h('div'); w2.style.cssText = 'flex:1;min-height:0'; box2.append(tl2, w2);
      function jd() { w2.innerHTML = ''; const rows = v ? (v.tovarlar || []).filter(id => !q2 || (tvN(id).nom || '').toLowerCase().includes(q2)) : [];
        const t3 = jadval(A, { rows, ust: [{ n: 'Наименование', k: id => A.esc(tvN(id).nom || ''), w: 300 }, { n: 'Дата создания', k: id => A.sanaVaqt((v.tvSana || {})[id] || ''), w: 120 }, { n: 'Кем создан', k: () => 'apteka', w: 90 },
          { n: 'Дата изменения', k: id => A.sanaVaqt((v.tvSana || {})[id] || ''), w: 120 }, { n: 'Кем изменен', k: () => 'apteka', w: 90 }] }); t3.querySelector('table').style.width = '100%'; w2.appendChild(t3); }
      jd();
    }
    function vForma(v) {
      const t = A.h('div'); const F = { fio: fld(A, 'Ф.И.О', 'text', v ? v.fio : ''), izoh: fld(A, 'Описание', 'ta', v ? v.izoh || '' : '') }; t.append(F.fio, F.izoh);
      F.fio.querySelector('.v').setAttribute('data-t', 'vk-fio'); F.izoh.querySelector('.v').setAttribute('data-t', 'vk-izoh');
      modal(A, 'Представитель товаров', v ? 'Редактировать' : 'Новый', t, 400, [['Сохранить', '', () => {
        const fio = String(F.fio.v || '').trim(); if (!fio) { F.fio.hint('Обязательное поле'); return false; }
        if (v) Object.assign(v, { fio, izoh: String(F.izoh.v || '').trim(), ozgardi: vaqt5(A) });
        else VK().push({ id: 'vk' + Date.now(), fio, izoh: String(F.izoh.v || '').trim(), tovarlar: [], yaratildi: vaqt5(A), faol: true });
        A.saqla(); A.xabar('Успешно'); chizL(); }]]);
    }
    chizL(); chizO();
    A.dop5.vForma = vForma;
  });
  // «Система скидок» (a5-skidka): yorliqlar Все | Активные | Прошедшие | Проблемные позиции; ← · Удалить(Отменить) (o'chiq) · Создать · ⟳ · Экспорт (o'chiq) · Импорт/Экспорт · Фильтр · Поиск
  AdminSim.sahifa('dop-skidka', (A, bd) => {
    const { jadval, btn, syncB, fltB, qB, fld, modal } = U(); const { h } = A;
    const bC = btn(A, 'Создать', '', () => forma());
    const bE = A.h('span', 'm5-ex', 'Экспорт'); bE.style.cssText = 'border:none;color:rgba(0,0,0,.26);background:rgba(0,0,0,.12)';
    A.sarlavha('Система скидок', { orqaga: () => A.och('dop'), tugmalar: [delB(A, 'Удалить(Отменить)'), bC, syncB(A), bE, U().ieBtn(A, 'Система скидок'), fltB(A), qB(A)] });
    const box = h('div', 'm5-part'); box.style.cssText = 'top:5px;bottom:6px';
    const tabs = h('div', 'm5-tabs', '<span style="color:#3873D3">Все</span><span class="on" style="color:#22A45D;border-bottom-color:#22A45D">Активные</span><span style="color:#E5484D">Прошедшие</span><span style="color:#E5484D">Проблемные позиции</span>');
    const CBX = '<span class="ch-cb"></span>';
    const t0 = A.D.tovarlar[3] || {};
    const rows = [{ fil: 'Аптека №1', oid: '104 765', nom: t0.nom, ich: t0.ich, tip: 'Процентная', lvl: 'Партия', narx: '52 000', foiz: '10', sum: '5 200', yangi: '46 800', d1: sanaV(A, -2), d2: sanaV(A, 28), post: 'Фарм Альянс', srok: '01.03.2027', ser: '', part: '169' }];
    const tb = jadval(A, { toliq: 1, rows, ust: [{ n: '', nh: CBX, k: () => CBX, w: 30 }, { n: 'Филиал', sa: 1, k: r => r.fil, w: 110 }, { n: 'Oson ID', k: r => r.oid, w: 55, o: 'n' }, { n: 'Наименование', sa: 2, k: r => A.esc(r.nom), w: 240 },
      { n: 'Производитель', sa: 3, k: r => A.esc(r.ich), w: 160 }, { n: 'Категория', k: () => '', w: 110 }, { n: 'АТХ', k: () => '', w: 95 }, { n: 'Тип (скидка)', k: r => r.tip, w: 95 },
      { n: 'Уровень (скидка)', k: r => `<span style="background:#4CAF50;color:#fff;padding:2px 6px;border-radius:2px">${r.lvl}</span>`, w: 64 }, { n: 'Цена (текущая/ средняя)', k: r => r.narx, o: 'n', w: 95 },
      { n: 'Скидка, %', k: r => r.foiz, o: 'n', w: 88 }, { n: 'Скидка, сумма', k: r => r.sum, o: 'n', w: 96 }, { n: 'Цена со скидкой (текущая/средняя)', k: r => r.yangi, o: 'n', w: 96 },
      { n: 'Дата с', k: r => r.d1, w: 78 }, { n: 'Дата по', k: r => r.d2, w: 78 }, { n: 'Поставщик', k: r => r.post, w: 112 }, { n: 'Срок годности', k: r => r.srok, w: 78 }, { n: 'Серия', k: r => r.ser, w: 36 }, { n: 'Код партии', k: r => r.part, w: 64, o: 'n' }] });
    tb.querySelector('tbody tr').firstElementChild.textContent = '';
    box.append(tabs, tb); bd.appendChild(box);
    // «Система скидок | Новый» (a5-skidka-yangi: 600): Наименование · Филиал · Партии (Филиал, Код партии, Серия, Срок годности, Остаток, Розничная цена) ·
    //   Дата с | Дата по (+ qizil izoh) · Тип скидки («Процентная») | Скидка (Процентная) · «Сохранить»
    function forma() {
      const t = h('div'); const F = {};
      F.nom = fld(A, 'Наименование', 'sel', '', { variantlar: A.D.tovarlar.slice(0, 6).map(x => x.nom) }); F.fil = fld(A, 'Филиал', 'sel', '', { variantlar: filVar(A) });
      const pl = h('div', 'm5-f', '<label>Партии</label>'); const pw = h('div'); pw.style.cssText = 'position:relative;height:240px;border:1px solid rgba(0,0,0,.12);border-radius:4px';
      const PU2 = [{ n: 'Филиал', k: r => r[0], w: 70 }, { n: 'Код партии', k: r => r[1], w: 95 }, { n: 'Серия', k: r => r[2], w: 55 }, { n: 'Срок годности', k: r => r[3], w: 120 }, { n: 'Остаток', k: r => r[4], w: 70, o: 'n' }, { n: 'Розничная цена', k: r => r[5], o: 'n' }];
      const pt = jadval(A, { rows: [], ust: PU2 }); pt.style.inset = '0'; pt.querySelector('.ft').style.display = 'none';
      const ptQ = rows => { pt.qayta(rows); const tt = pt.querySelector('table'); tt.style.width = '100%'; tt.querySelector('col').style.width = '12px'; tt.querySelectorAll('tr > :first-child').forEach(c => { if (!c.classList.contains('em')) c.textContent = ''; }); };
      ptQ([]); pw.appendChild(pt); pl.appendChild(pw);
      const r1 = h('div', 'm5-row'); F.d1 = fld(A, 'Дата с', 'sana', ''); F.d2 = fld(A, 'Дата по', 'sana', ''); F.d2.hint('«Дата» должна быть больше, чем «' + A.D.bugun + '»'); r1.append(F.d1, F.d2);
      const r2 = h('div', 'm5-row'); F.tip = fld(A, 'Тип скидки', 'sel', 'Процентная', { variantlar: ['Процентная'] }); F.sk = fld(A, 'Скидка (Процентная)', 'num', ''); r2.append(F.tip, F.sk);
      t.append(F.nom, F.fil, pl, r1, r2);
      const m = modal(A, 'Система скидок', 'Новый', t, 600, [['Сохранить', '', () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; }]]);
      Object.assign(F, { el: m.el, yop: m.yop, partiya: pl, ptab: pt, partiyalar: ptQ }); A.dop5.sf = F; return F;
    }
    A.dop5 = { jadval: tb, sozdat: bC, tabs, forma };
  });
  // «Текущие остатки» → partiya belgilanadi → «Действия» (faollashadi, ustida soni) → «Добавить балл по партиям» (etalon a5-ostatki-deystviya, a5-ostatki-ball-partiya: 600)
  //   Sahifaning o'zi admin-hisobot.js da; bu yerda faqat tashqi ilgak (A.ost bo'lishi kerak): AdminSim.ostBall(A).belgila(n) / .menyu(on) / .oyna()
  const DEY = ['Ограничения на продажу', 'Добавить балл по партиям', 'Добавить балл по товарам', 'Добавить скидку по партиям', 'Добавить скидку по товарам', 'Добавить место хранения',
    'Добавить мин. кол-во для продажи', 'Печать штрих-кодов', 'Изменить ИКПУ (МХИК) для выбранной партии во всех филиалах'];
  AdminSim.ostBall = A => {
    const dey = A.app.querySelector('.hd .hb-dey'); const api = {};
    api.dey = dey;
    api.belgila = n => { const tr = A.ost.qator(n); const cb = tr.querySelector('.hb-cb'); cb.classList.add('on'); const hcb = A.ost.jadval.querySelector('thead .hb-cb'); if (hcb) hcb.style.cssText = 'background:#6E6E6E;box-shadow:inset 0 0 0 2px #fff,inset 0 0 0 7px #6E6E6E'; 
      dey.style.cssText = 'background:#3873D3;color:#fff;cursor:pointer;position:relative'; dey.querySelector('svg path').style.fill = '#fff';
      if (!dey.querySelector('b')) dey.insertAdjacentHTML('beforeend', '<b style="position:absolute;right:-6px;top:-8px;min-width:16px;height:16px;border-radius:8px;background:#FF5252;color:#fff;font-size:10px;font-weight:400;line-height:16px;text-align:center">1</b>');
      return cb; };
    api.menyu = (on = true) => { let dd = A.app.querySelector('.m5-dey'); if (dd) dd.remove(); if (!on) return null;
      const r = dey.getBoundingClientRect(), ar = A.app.getBoundingClientRect(), k = ar.width / A.app.offsetWidth;
      dd = A.h('div', 'm5-dey', DEY.map(x => `<div>${x}</div>`).join(''));
      dd.style.cssText = `position:absolute;left:${(r.left - ar.left) / k}px;top:${(r.bottom - ar.top) / k + 2}px;background:#fff;box-shadow:0 5px 14px rgba(0,0,0,.25);z-index:20;font-size:12px;color:#1F2937;padding:4px 0`;
      [...dd.children].forEach(d => { d.style.cssText = 'padding:9px 16px;white-space:nowrap'; }); A.app.appendChild(dd); api.dd = dd; api.band = i => dd.children[i]; return dd; };
    api.oyna = () => { api.menyu(false); const { fld, modal } = U(); const t = A.h('div'); const F = {};
      t.appendChild(A.h('div', null, 'Партия(ий): <b>1</b>')).style.cssText = 'font-size:16px;color:#4B5563;margin:0 0 14px';
      const r1 = A.h('div', 'm5-row'); F.d1 = fld(A, 'Дата с', 'sana', sanaV(A)); F.d2 = fld(A, 'По', 'sana', ''); F.d2.hint('«Дата» должна быть больше, чем «' + sanaV(A) + '»'); r1.append(F.d1, F.d2);
      const r2 = A.h('div', 'm5-row'); F.tip = fld(A, 'Тип', 'sel', 'Фиксированный', { variantlar: ['Фиксированный', 'Процент'] }); F.ball = fld(A, 'Балл (Фиксированный)', 'num', ''); r2.append(F.tip, F.ball);
      t.append(r1, r2);
      const m = modal(A, 'Добавить балл по партиям', '', t, 600, [['Применить', '', () => { A.xabar('Сохранение в видео не выполняется', 'w'); return false; }]]);
      Object.assign(F, { el: m.el, yop: m.yop }); api.F = F; return F; };
    return api;
  };
})();
