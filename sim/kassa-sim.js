// O'quvchi uchun TO'LIQ bosiladigan Oson Kassa (2.0.2.6 ko'rinishida). Asosiy ekran — motion-video/assets/kassa-real.js (video nusxasi),
// oynalar shu uslubda shu faylda chiziladi. Ma'lumot — Admin bilan umumiy D (SIM.D): D.tovarlar, D.kassa.snap[filial] (kassa nusxasi),
// D.kassa.cheklar / smenalar / pul / otkazlar / peremlar. Yangi yozuvlar Admin'ga faqat «Синхронизация» bilan o'tadi (sim-ombor.js → SIM.sinx).
//   const KS = KassaSim.build(mount, { toast, sinxOyna })  ->  KS.app, KS.chiz() (qayta chizish), KS.W, KS.H
// Test uchun elementlarda data-t belgilari bor.
(function () {
  const { h, IK } = KassaReal;
  const css = `
  .kr .ks-list { position:absolute; left:0; right:0; top:0; bottom:44px; overflow:auto; }
  .kr .ks-list .rw, .kr .ks-ck .rw, .kr .ks-an .rw { position:relative; top:auto; width:max-content; min-width:100%; cursor:default; }
  .kr .ks-list .rw.h, .kr .ks-ck .rw.h, .kr .ks-an .rw.h { position:sticky; top:0; z-index:2; }
  .kr .ks-ck { position:absolute; inset:0; overflow:auto; }
  .kr .ks-an { position:absolute; inset:0; overflow:auto; }
  .kr .rw:not(.h):not(.sel):hover { background:#EEF4FC; }
  .kr .rw.ball > div.nm { background:linear-gradient(90deg,#B98AE8,#E7D5FA); }
  .kr .rw.sel.ball > div.nm { background:#fff; }
  .kr .rw .gr100 { background:#7ED47A; } .kr .rw .pk50 { background:#F8ADC0; }
  .kr .rw .dm { cursor:pointer; font-size:13px; }
  .kr .srch input { border:none; outline:none; font:inherit; font-size:20px; width:330px; color:#1E1E1E; background:transparent; }
  .kr .mn span.clk { cursor:pointer; } .kr .mn span.clk:hover { color:#1F6DCB; }
  .kr .lp .b { cursor:pointer; } .kr .lp .b:hover, .kr .lp .sk:hover { background:#CFCFCF; } .kr .lp .sk { cursor:pointer; }
  .kr .tic { cursor:pointer; } .kr .tic.on { outline:2px solid #1F6DCB; outline-offset:-2px; background:#C9E2FA; }
  .kr .tab b { cursor:pointer; }
  .ks-sh { position:absolute; inset:0; background:rgba(40,40,40,.18); }
  .kw { position:absolute; background:#fff; border:1px solid #5C5C5C; box-shadow:0 8px 30px rgba(0,0,0,.35); font-size:17px; display:flex; flex-direction:column; color:#1E1E1E; }
  .kw .ttl { height:30px; background:#3C3D42; color:#fff; font-weight:700; display:flex; align-items:center; gap:8px; padding:0 0 0 10px; flex:none; }
  .kw .ttl .x { margin-left:auto; cursor:pointer; font-weight:400; width:40px; text-align:center; } .kw .ttl .x:hover { background:#E81123; }
  .kw .bd { flex:1; padding:12px 14px; overflow:auto; display:flex; flex-direction:column; gap:10px; min-height:0; }
  .kw .ft { flex:none; padding:8px 12px; border-top:1px solid #D4D4D4; display:flex; gap:10px; justify-content:flex-end; background:#F4F4F4; }
  .kw .rr { display:flex; align-items:center; gap:10px; }
  .kw .rr > label { width:220px; flex:none; color:#333; }
  .kw input, .kw select, .kw textarea { font:inherit; font-size:17px; height:32px; border:1px solid #A8A8A8; padding:0 6px; background:#fff; color:#1E1E1E; box-sizing:border-box; }
  .kw input:focus, .kw select:focus, .kw textarea:focus { outline:none; border-color:#1F6DCB; }
  .kw input[type=checkbox] { width:18px; height:18px; }
  .kw textarea { height:64px; padding:4px 6px; resize:none; }
  .kw .btn { height:32px; background:#F4F4F4; border:1px solid #ACACAC; padding:0 14px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; user-select:none; }
  .kw .btn:hover { background:#E3ECF8; border-color:#7FA6DA; } .kw .btn.pr { background:#DCE8F7; border-color:#7FA6DA; } .kw .btn.off { color:#A0A0A0; }
  .kw .tw { border:1px solid #C9C9C9; overflow:auto; background:#fff; min-height:60px; }
  .kw table.kt { border-collapse:collapse; font-size:16px; width:100%; }
  .kw table.kt th { position:sticky; top:0; background:#F2F2F2; font-weight:400; text-align:left; padding:4px 6px; border-right:1px solid #D5D5D5; border-bottom:1px solid #C9C9C9; white-space:nowrap; }
  .kw table.kt td { padding:0 6px; height:28px; border-right:1px solid #E4E4E4; border-bottom:1px solid #E4E4E4; white-space:nowrap; max-width:420px; overflow:hidden; text-overflow:ellipsis; }
  .kw table.kt td.n { text-align:right; }
  .kw table.kt tr { cursor:default; } .kw table.kt tbody tr:hover td { background:#EEF4FC; }
  .kw table.kt tr.pk td { background:#F7B3C2; } .kw table.kt tr.gr td { background:#B9E6B0; } .kw table.kt tr.yl td { background:#FFF7B0; }
  .kw table.kt tr.sel td { background:#1F6DCB; color:#fff; }
  .kw table.kt tr.jm td { font-weight:700; background:#F7F7F7; }
  .kw .yel { background:#FFF200; font-weight:400; font-size:30px; text-align:right; padding:4px 12px; }
  .kw .box { background:#EDEDED; border:1px solid #D4D4D4; padding:8px 10px; display:flex; flex-direction:column; gap:8px; }
  .kw .box > b { font-size:15px; }
  .kw .big { height:42px; font-size:24px; text-align:right; }
  .kw .red { color:#E2231A; } .kw .grn { color:#1E8E3E; } .kw .mut { color:#777; }
  .kw .tabs2 { display:flex; gap:0; border-bottom:1px solid #C8C8C8; } .kw .tabs2 span { padding:5px 16px; border:1px solid #C8C8C8; border-bottom:none; background:#E9E9E9; cursor:pointer; margin-right:2px; }
  .kw .tabs2 span.on { background:#fff; font-weight:700; }
  .kw .ik { width:46px; height:46px; border-radius:50%; display:grid; place-items:center; font-size:28px; font-weight:700; color:#fff; flex:none; }
  .kw pre.rcp { font-family:Consolas, 'Courier New', monospace; font-size:16px; background:#FFFEF5; border:1px dashed #BBB; padding:10px 14px; margin:0; white-space:pre; }
  .kdd { position:absolute; background:#F0F0F0; border:1px solid #9C9C9C; box-shadow:0 6px 18px rgba(0,0,0,.25); font-size:17px; padding:3px 0; min-width:260px; }
  .kdd div { padding:6px 26px 6px 30px; cursor:pointer; white-space:nowrap; position:relative; } .kdd div:hover { background:#C9E2FA; }
  .kdd div.g { font-weight:700; color:#666; cursor:default; padding-left:12px; font-size:15px; } .kdd div.g:hover { background:none; }
  .kdd div.off { color:#9A9A9A; }
  .kdd div .ck { position:absolute; left:10px; }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const W = 2560, H = 1390;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = s => +String(s).replace(/\s/g, '').replace(',', '.') || 0;

  function build(mount, opt = {}) {
    const { nf, nf2, sanaRu, p2, qatorSum } = SIM;
    const toast = opt.toast || (t => console.log(t));
    const R = KassaReal.build(mount, { prods: [] }); const app = R.app;
    const KS = { app, W, H, R };
    const D = () => SIM.D, K = () => SIM.D.kassa;
    const F = () => K().filial, FIL = id => D().filiallar.find(f => f.id === (id || F())) || {};
    const TV = id => D().tovarlar.find(t => t.id === id) || {};
    const snap = () => K().snap[F()] || { t: {} };
    const qol = tid => (snap().t[tid] || {}).dona || 0;
    const narx = tid => (snap().t[tid] || {}).narx || 0;
    // Admin'dan sinxronizatsiyada keladiganlar (sim-ombor.js snapYangila): faollik, «Мин. кол-во», o'z nomi («Мои варианты»), «Выкладка»
    const nofaol = tid => { const s = snap(); return s.nofaol ? s.nofaol.includes(tid) : TV(tid).faol === false; };
    const minS = t => { const s = snap(); return s.min ? s.min[t.id] || null : t.minSotuv; };
    const kn = t => ((snap().mv || {})[t.id]) || t.nom;
    const vyk = tid => (snap().vykl || {})[tid] || 0;
    const user = () => K().user;
    const saqla = () => SIM.saqla();
    const vaqt = () => new Date().toTimeString().slice(0, 5);
    const fq = (dona, q) => { if (q <= 1) return nf(dona) + ' уп'; const u = Math.floor(dona / q), r = dona - u * q; return r ? `${u} уп. ${r} шт.` : `${u} уп`; };
    const ui = { sel: null, cur: -1, q: '', tez: false, ctx: null };

    // ================= umumiy oyna va menyu yordamchilari =================
    const stack = [];
    function oyna(title, w, hgt, o = {}) {
      const sh = h('div', 'ks-sh'); app.appendChild(sh);
      const el = h('div', 'kw', '', `left:${o.x ?? Math.round((W - w) / 2)}px;top:${o.y ?? Math.round((H - hgt) / 2)}px;width:${w}px;height:${hgt}px`);
      el.dataset.t = 'w-' + title; app.appendChild(el);
      const z = 50 + stack.length * 2; sh.style.zIndex = z; el.style.zIndex = z + 1;
      el.innerHTML = `<div class="ttl"><span style="color:#E2231A">●</span><span class="tt">${esc(title)}</span><span class="x" data-t="x">✕</span></div><div class="bd"></div>`;
      const bd = el.querySelector('.bd');
      const ob = { el, bd, sh, title, yop: () => { el.remove(); sh.remove(); const i = stack.indexOf(ob); if (i >= 0) stack.splice(i, 1); o.yopilsa && o.yopilsa(); },
        ft: null, sarlavha: t => { el.querySelector('.tt').textContent = t; } };
      el.querySelector('.x').onclick = e => { e.stopPropagation(); ob.yop(); };
      sh.onmousedown = e => e.stopPropagation();
      if (o.tugmalar) { const ft = h('div', 'ft'); el.appendChild(ft); ob.ft = ft; o.tugmalar.forEach(t => ft.appendChild(tugma(...t))); }
      stack.push(ob); return ob;
    }
    function tugma(matn, fn, cls = '') { const b = h('span', 'btn ' + cls, esc(matn)); b.dataset.t = 'b-' + matn; b.onclick = e => { e.stopPropagation(); if (!b.classList.contains('off')) fn && fn(e); }; return b; }
    function qator(label, el) { const r = h('div', 'rr'); r.appendChild(h('label', '', esc(label))); r.appendChild(el); return r; }
    function inp(v = '', o = {}) { const i = document.createElement(o.tur === 'area' ? 'textarea' : 'input'); if (o.tur && o.tur !== 'area') i.type = o.tur; i.value = v; if (o.t) i.dataset.t = o.t; if (o.w) i.style.width = o.w + 'px'; if (o.cls) i.className = o.cls; if (o.ro) i.readOnly = true; return i; }
    function sel(opts, v, o = {}) { const s = document.createElement('select'); s.innerHTML = opts.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}">${esc(x[1])}</option>` : `<option>${esc(x)}</option>`).join(''); if (v != null) s.value = v; if (o.t) s.dataset.t = o.t; if (o.w) s.style.width = o.w + 'px'; return s; }
    function jadval(ust, rows, o = {}) {   // ust: [[nom, fn(r,i), cls]]; rows → <table>; o.cls(r) qator sinfi, o.bos(r,i,tr), o.ikki(r)
      const t = h('table', 'kt'); const th = '<thead><tr>' + ust.map(u => `<th>${esc(u[0])}</th>`).join('') + '</tr></thead>';
      t.innerHTML = th + '<tbody>' + rows.map((r, i) => `<tr class="${o.cls ? o.cls(r, i) : ''}">` + ust.map(u => `<td class="${u[2] || ''}">${u[1](r, i)}</td>`).join('') + '</tr>').join('') + (o.jami ? `<tr class="jm">${o.jami.map(x => `<td class="n">${x}</td>`).join('')}</tr>` : '') + '</tbody>';
      [...t.tBodies[0].rows].forEach((tr, i) => { if (i >= rows.length) return; tr.onclick = e => { e.stopPropagation(); [...t.tBodies[0].rows].forEach(x => x.classList.remove('sel')); tr.classList.add('sel'); o.bos && o.bos(rows[i], i, tr); };
        tr.ondblclick = e => { e.stopPropagation(); o.ikki && o.ikki(rows[i], i); }; });
      return t;
    }
    function xato(matn, sar = 'Ошибка', rang = '#E2231A', belgi = '✕') {
      const m = oyna(sar, 760, 230, { tugmalar: [['OK', () => m.yop(), 'pr']] });
      m.bd.style.flexDirection = 'row'; m.bd.style.alignItems = 'center'; m.bd.style.gap = '18px';
      m.bd.innerHTML = `<div class="ik" style="background:${rang}">${belgi}</div><div data-t="xabar">${matn}</div>`; m.el.dataset.t = 'w-' + sar; return m;
    }
    const info = matn => xato(matn, 'Информация', '#1F6DCB', 'i');
    function sorov(sar, matn, ha, yoq, o = {}) {
      const m = oyna(sar, o.w || 760, o.h || 230, { tugmalar: [[o.ha || 'Да', () => { m.yop(); ha && ha(); }, 'pr'], [o.yoq || 'Нет', () => { m.yop(); yoq && yoq(); }]] });
      m.bd.style.flexDirection = 'row'; m.bd.style.alignItems = 'center'; m.bd.style.gap = '18px';
      m.bd.innerHTML = `<div class="ik" style="background:#1F6DCB">?</div><div>${matn}</div>`; return m;
    }
    let ddEl = null;
    function dd(x, y, items) {   // items: [matn, fn, {g, ck, off}]
      ddYop(); ddEl = h('div', 'kdd', '', `left:${x}px;top:${y}px;z-index:200`);
      items.forEach(([t, fn, o = {}]) => { const d = h('div', (o.g ? 'g' : '') + (o.off ? ' off' : ''), (o.ck != null ? `<span class="ck">${o.ck ? '✓' : ''}</span>` : '') + esc(t)); d.dataset.t = 'dd-' + t;
        if (!o.g) d.onclick = e => { e.stopPropagation(); ddYop(); fn && fn(); }; ddEl.appendChild(d); });
      app.appendChild(ddEl);
    }
    const ddYop = () => { if (ddEl) { ddEl.remove(); ddEl = null; } };
    app.addEventListener('mousedown', e => { if (ddEl && !ddEl.contains(e.target)) ddYop(); });
    const yoq = nom => () => toast(`«${nom}» — simulyatsiyada yo'q (kurs vazifalarida kerak emas).`);

    // ================= login (Авторизация) =================
    let loginEl = null;
    function loginChiz() {
      if (loginEl) loginEl.remove(); loginEl = null;
      if (user()) return;
      loginEl = h('div', '', '', 'position:absolute;inset:0;z-index:300;background:linear-gradient(115deg,#F4F6FC 0%,#D9E1F4 38%,#8EA6DE 68%,#3E63C0 100%)'); app.appendChild(loginEl);
      const w = h('div', 'kw', '', `left:${(W - 640) / 2}px;top:${(H - 400) / 2}px;width:640px;height:400px`); loginEl.appendChild(w); w.dataset.t = 'w-Авторизация';
      w.innerHTML = `<div class="ttl"><span style="color:#E2231A">●</span>Авторизация</div><div class="bd"></div>`;
      const bd = w.querySelector('.bd');
      bd.appendChild(h('div', '', `<b style="font-size:22px">OSON KASSA</b><div class="mut" style="margin-top:4px">Торговая точка: <b>${esc(FIL().nom)}</b></div>`));
      const u = inp('', { t: 'login-user', w: 360 }); u.setAttribute('list', 'ks-users');
      const dl = h('datalist'); dl.id = 'ks-users'; dl.innerHTML = loginlar().map(x => `<option value="${x}">`).join(''); bd.appendChild(dl);
      const p = inp('', { tur: 'password', t: 'login-pass', w: 360 });
      bd.append(qator('Пользователь', u), qator('Пароль', p));
      bd.appendChild(h('div', 'mut', 'Simulyatsiya: foydalanuvchilar — ' + loginlar().join(', ') + '; parol — istalgan.', 'font-size:14px'));
      const kir = () => {
        const n = u.value.trim();
        if (!loginlar().includes(n)) return xato('Неверный логин или пароль.');
        if (!p.value) return xato('Введите пароль.');
        K().user = n; saqla(); loginChiz(); chiz(); toast(`Kassaga «${n}» bo'lib kirdingiz (${FIL().nom}).`);
      };
      const ft = h('div', 'ft'); ft.appendChild(tugma('Вход', kir, 'pr')); w.appendChild(ft);
      [u, p].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') kir(); }));
      setTimeout(() => u.focus(), 30);
    }

    // ================= asosiy ekranni moslash =================
    R.lp.style.cursor = 'default';
    const mnSpans = [...R.menu.children].filter(e => e.tagName === 'SPAN');
    const menu = t => mnSpans.find(e => e.textContent.trim() === t);
    const userSpan = mnSpans.find(e => e.textContent.includes('kassir')), syncSpan = mnSpans.find(e => e.textContent.includes('минут')),
      exitSpan = mnSpans.find(e => e.textContent.includes('Выход')), ofSpan = mnSpans.find(e => e.textContent.trim() === 'Офлайн');
    mnSpans.forEach(s => { s.classList.add('clk'); s.dataset.t = 'm-' + s.textContent.trim(); });
    if (ofSpan) { ofSpan.textContent = 'Онлайн'; ofSpan.style.color = '#1E8E3E'; }
    // mahsulotlar ro'yxati
    [...R.pl.children].forEach(c => { if (c !== R.pin && !c.classList.contains('cnt')) c.style.display = 'none'; });
    const list = h('div', 'ks-list'); R.pl.insertBefore(list, R.pl.firstChild); list.appendChild(R.pin); R.pin.style.cssText = 'position:relative;width:max-content;min-width:100%';
    R.pl.querySelector('.cnt').style.bottom = '0';
    const PC = [[26, ''], [440, 'Наименование'], [220, 'Производитель'], [110, 'Цена', 'r'], [110, 'Цена (шт.)', 'r'], [130, 'Кол-во'], [90, 'Выкладка', 'r'], [110, 'Срок годн...'], [200, 'МНН | АТХ'],
      [62, 'Мар...', 'c'], [80, 'Балл', 'r'], [150, 'Страна'], [112, 'Серия'], [110, 'Реф. цена', 'r'], [170, 'Штрих-код']];
    const rowEl = (cols, cells, cls, hgt) => { const r = h('div', 'rw ' + (cls || ''), '', `height:${hgt}px;--lh:${hgt - 1}px`); cells.forEach((c, j) => r.appendChild(h('div', cols[j][2] || '', c, `width:${cols[j][0]}px`))); return r; };
    const CBX = on => `<span class="cb">${on ? '✓' : ''}</span>`;
    // chek jadvali
    [...R.ck.children].forEach(c => c.remove());
    const ckBox = h('div', 'ks-ck'); R.ck.appendChild(ckBox);
    const CC = [[43, '№', 'r'], [55, 'Мар...', 'c'], [70, 'Мар. %', 'c'], [40, 'М', 'c'], [440, 'Наименование'], [120, 'Цена розни...', 'r'], [130, 'Кол-во'], [110, 'Срок год...'],
      [100, 'Скидка', 'r'], [130, 'Сумма розни...', 'r'], [70, 'НДС', 'r'], [180, 'Производитель'], [130, 'Серия']];
    // analog paneli
    [...R.an.children].forEach(c => c.remove());
    const anBox = h('div', 'ks-an'); R.an.appendChild(anBox);
    const AC = [[24, ''], [300, 'Наименование'], [105, 'Срок годн...'], [140, 'Кол-во'], [119, 'Цена', 'r'], [160, 'Производитель']];
    // qidiruv
    R.search.innerHTML = '<input data-t="qidiruv" placeholder="Поиск [Esc]"><b>⌕</b>';
    const qi = R.search.querySelector('input');
    qi.addEventListener('input', () => { ui.q = qi.value; if (/^01\d{14}21/.test(ui.q.trim())) return; listChiz(); const v = korin(); tanla(v.length ? v[0].id : null); });
    qi.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation();
        const s = qi.value.trim(); if (/^01\d{14}21/.test(s)) { kodSkan(s); qi.value = ''; ui.q = ''; listChiz(); return; }
        if (ui.sel) { if (e.ctrlKey) hammasi(ui.sel); else qoshOyna(ui.sel); } return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); siljit(e.key === 'ArrowDown' ? 1 : -1); return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (qi.value) { qi.value = ''; ui.q = ''; listChiz(); } else qi.blur(); return; }
      if (['F7', 'F9', 'F10', 'F11', 'F12', 'Insert'].includes(e.key)) return;   // umumiy tugmalarga
      e.stopPropagation();
    });

    // ================= mahsulotlar ro'yxati =================
    const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    const lat = s => [...s.toLowerCase()].map(c => TR[c] ?? c).join('').replace(/h/g, 'x');
    const ballOf = tid => (K().ball || []).find(b => b.tovar === tid && (!b.filial || b.filial === F()) && (!b.dan || b.dan <= D().bugun) && (!b.gacha || b.gacha >= D().bugun));
    function korin() {
      const q = ui.q.trim().toLowerCase();
      const mos = n => n.toLowerCase().includes(q) || lat(n).includes(lat(q));
      return D().tovarlar.filter(t => qol(t.id) > 0 && !nofaol(t.id) && (!ui.tez || (K().tez[F()] || []).includes(t.id))
        && (!q || mos(kn(t)) || mos(t.nom) || (t.shtrix || '').includes(q))).sort((a, b) => kn(a).localeCompare(kn(b), 'ru'));
    }
    function listChiz() {
      R.pin.innerHTML = '';
      R.pin.appendChild(rowEl(PC, PC.map(c => c[1]), 'h', 29));
      const v = korin();
      v.forEach(t => {
        const s = snap().t[t.id], b = ballOf(t.id), red = t.referent && s.narx > t.referent;
        const vk = vyk(t.id);
        const r = rowEl(PC, ['', esc(kn(t)), esc(t.ich), nf(s.narx), nf(Math.round(s.narx / t.qadoq)), fq(s.dona, t.qadoq), vk ? nf(vk) : '', sanaRu(s.muddat), `${esc(t.atx || '')}`, CBX(t.markirovka),
          b ? (b.tur === 'Процент' ? b.qiymat + ' %' : nf(b.qiymat)) : '', esc(t.mamlakat || ''), esc(s.seriya || ''), t.referent ? nf(t.referent) : '', t.shtrix], (b ? 'ball ' : '') + (ui.sel === t.id ? 'sel' : ''), 25);
        r.children[1].classList.add('nm'); if (red) r.children[13].classList.add('red');
        if (vk && s.dona < vk) r.children[6].classList.add('red');   // qoldiq vitrinadagi miqdordan kam (belgilash — TAXMIN)
        if (ui.sel === t.id) r.children[0].innerHTML = '<span class="arw">→</span>';
        r.dataset.t = 'p-' + t.nom;
        r.onclick = e => { e.stopPropagation(); tanla(t.id); };
        r.ondblclick = e => { e.stopPropagation(); qoshOyna(t.id); };
        r.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); tanla(t.id); const p = nuqta(e);
          const tz = (K().tez[F()] || []).includes(t.id);
          dd(p[0], p[1], [['Быстрый продукт', () => tezAlmash(t.id), { ck: tz }], ['Отказ (INSERT)', () => otkazOyna(t.id)], ['Поиск по филиалам', () => filialQidir(t.nom)]]); };
        R.pin.appendChild(r);
      });
      R.pl.querySelector('.cnt').textContent = v.length + (ui.tez ? '  (Быстрый продукт)' : '');
      if (ui.sel && !v.some(t => t.id === ui.sel)) { ui.sel = null; anChiz(); }
    }
    const nuqta = e => { const a = app.getBoundingClientRect(), s = a.width / W; return [(e.clientX - a.left) / s, (e.clientY - a.top) / s]; };
    function tanla(id) { ui.sel = id; listChiz(); anChiz(); const r = R.pin.querySelector('.rw.sel'); if (r) r.scrollIntoView({ block: 'nearest' }); }
    function siljit(k) { const v = korin(); if (!v.length) return; const i = v.findIndex(t => t.id === ui.sel); tanla(v[Math.max(0, Math.min(v.length - 1, i < 0 ? 0 : i + k))].id); }
    function tezAlmash(tid) { const L = K().tez[F()] = K().tez[F()] || []; const i = L.indexOf(tid); if (i >= 0) L.splice(i, 1); else L.push(tid); saqla(); listChiz();
      toast(i >= 0 ? `«${TV(tid).nom}» tezkor ro'yxatdan olindi.` : `«${TV(tid).nom}» tezkor ro'yxatga qo'shildi («Быстрый продукт»).`); }
    function spravBog(tur, tid) {   // Admin «Справочники» → Аналог / Замена (sprav.tv nomlari orqali D.tovarlar ga)
      const sp = D().sprav; if (!sp || !sp[tur] || !sp.tv) return [];
      const nom = id => (sp.tv.find(x => x.id === id) || {}).nom, dt = n => n && D().tovarlar.find(x => x.nom === n || n.startsWith(x.nom) || x.nom.startsWith(n));
      const meniki = TV(tid), out = [];
      Object.entries(sp[tur]).forEach(([k, L]) => { const kt = dt(nom(k)); const lt = (L || []).map(x => dt(nom(x.id))).filter(Boolean);
        if (kt && kt.id === meniki.id) out.push(...lt); else if (lt.some(x => x.id === meniki.id) && kt) out.push(kt); });
      return out.filter(x => x.id !== tid && qol(x.id) > 0 && !nofaol(x.id));
    }
    function analoglar(tid) { const t = TV(tid); const L = t.atx ? D().tovarlar.filter(x => x.id !== tid && x.atx === t.atx && qol(x.id) > 0 && !nofaol(x.id)) : [];
      spravBog('analog', tid).forEach(x => { if (!L.includes(x)) L.push(x); }); return L; }
    function anChiz() {
      anBox.innerHTML = '';
      anBox.appendChild(rowEl(AC, AC.map(c => c[1]), 'h', 29));
      const L = ui.sel ? analoglar(ui.sel) : [];
      const g = h('div', 'gr', '<span class="arw" style="width:24px;text-align:center">→</span><span style="font-size:11px;margin:0 8px 0 10px">⌄</span>Аналог', 'position:relative;height:32px;opacity:' + (L.length ? 1 : 0));
      anBox.appendChild(g);
      const Z = ui.sel ? spravBog('zamena', ui.sel) : [];
      if (Z.length) { anBox.appendChild(h('div', 'gr', '<span style="width:24px"></span><span style="font-size:11px;margin:0 8px 0 10px">⌄</span>Замена', 'position:relative;height:32px'));
        Z.forEach(t => { const s = snap().t[t.id]; const r = rowEl(AC, ['', esc(kn(t)), SIM.sanaRu(s.muddat), fq(s.dona, t.qadoq), '<b>' + nf(s.narx) + '</b>', esc(t.ich)], '', 25); r.dataset.t = 'z-' + t.nom;
          r.ondblclick = e => { e.stopPropagation(); qoshOyna(t.id); }; anBox.appendChild(r); }); }
      L.forEach(t => { const s = snap().t[t.id]; const r = rowEl(AC, ['', esc(kn(t)), sanaRu(s.muddat), fq(s.dona, t.qadoq), `<b>${nf(s.narx)}</b>`, esc(t.ich)], '', 25); r.dataset.t = 'a-' + t.nom;
        r.ondblclick = e => { e.stopPropagation(); qoshOyna(t.id); }; r.onclick = e => e.stopPropagation(); anBox.appendChild(r); });
    }
    function panelKorsat() {
      const on = K().analogPanel !== false || !!(D().m5 && D().m5.analog && D().m5.analog.ochiq);
      R.an.style.display = on ? '' : 'none'; R.pl.style.width = on ? '1671px' : '2547px'; R.tog.classList.toggle('on', !on);
    }

    // ================= joriy chek =================
    const joriy = () => K().joriy || (K().joriy = { qatorlar: [], chekCheg: null, klient: null, vozvrat: null, otlN: null });
    const smena = () => K().smenalar.find(s => s.filial === F() && !s.yopildi);
    const smenaYoq = () => { if (smena()) return false; xato('Открытая смена не найдена.'); return true; };
    const jami = j => (j || joriy()).qatorlar.reduce((a, q) => a + qatorSum(q, TV(q.tovar)), 0);
    const qadoqSoni = q => Math.max(1, Math.ceil(q.dona / TV(q.tovar).qadoq));
    function ckChiz() {
      const j = joriy(); ckBox.innerHTML = '';
      ckBox.appendChild(rowEl(CC, CC.map(c => c[1]), 'h', 31));
      j.qatorlar.forEach((q, i) => {
        const t = TV(q.tovar), pct = t.markirovka ? Math.min(100, Math.round((q.kodlar || []).length / qadoqSoni(q) * 100)) : null, s = qatorSum(q, t);
        const r = rowEl(CC, [String(i + 1), CBX(true), t.markirovka ? pct + '%' : '', t.markirovka ? '<span class="dm" title="Маркировка">▦</span>' : '', esc(kn(t)), nf(q.narx),
          (j.vozvrat ? '-' : '') + fq(q.dona, t.qadoq), sanaRu((snap().t[q.tovar] || {}).muddat), q.cheg ? nf(q.cheg) : '', (j.vozvrat ? '-' : '') + nf(s), nf(Math.round(s * 12 / 112)), esc(t.ich), esc((snap().t[q.tovar] || {}).seriya || '')],
          i === ui.cur ? 'cur' : '', 30);
        if (t.markirovka) r.children[2].classList.add(pct >= 100 ? 'gr100' : 'pk50');
        if (q.cheg) r.children[8].style.background = '#BDE7E3';
        r.dataset.t = 'c-' + t.nom;
        r.onclick = e => { e.stopPropagation(); ui.cur = i; ckChiz(); };
        r.ondblclick = e => { e.stopPropagation(); ui.cur = i; if (e.target.closest('.dm') || [2, 3].includes([...r.children].indexOf(e.target.closest('.rw > div')))) return kodOyna(i); if (!j.vozvrat) qoshOyna(q.tovar, i); else qoshOyna(q.tovar, i, true); };
        if (t.markirovka) r.children[3].onclick = e => { e.stopPropagation(); ui.cur = i; kodOyna(i); };
        ckBox.appendChild(r);
      });
      R.cnt.textContent = j.qatorlar.length;
      const sum = jami();
      R.itogo.textContent = 'ИТОГО:  ' + (j.qatorlar.length ? (j.vozvrat ? '-' : '') + nf(sum) : '');
      R.itogo.dataset.t = 'itogo';
      const n = j.otlN || K().chekN;
      R.tab.innerHTML = j.vozvrat ? `Чек №${n} - Возврат <b data-t="chek-x">⊗</b>` : `Чек №${n}${j.klient ? ' · ' + esc(klient(j.klient).fio) : ''} <b data-t="chek-x">⊗</b>`;
      R.tab.style.background = j.vozvrat ? '#F8ADC0' : '';
      R.tab.querySelector('b').onclick = e => { e.stopPropagation(); if (!j.qatorlar.length && !j.vozvrat) return; sorov('Подтверждение', j.vozvrat ? 'Отменить возврат?' : 'Удалить текущий чек?', () => { K().joriy = null; ui.cur = -1; saqla(); ckChiz(); }); };
    }
    function qoshOyna(tid, idx, vozvrat) {
      const j = joriy();
      if (!vozvrat && j.vozvrat) return xato('Сначала завершите возврат.');
      if (smenaYoq()) return;
      const t = TV(tid), s = snap().t[tid] || { dona: 0, narx: 0 };
      const bor = idx != null ? j.qatorlar[idx] : null;
      const maxD = vozvrat ? (bor.maxDona || bor.dona) : s.dona - j.qatorlar.filter((q, i) => q.tovar === tid && i !== idx).reduce((a, q) => a + q.dona, 0);
      const m = oyna('Добавить товар в чек', 820, 380, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('div', '', `<b>${esc(kn(t))}</b> <span class="mut">${esc(t.ich)}</span>`));
      m.bd.appendChild(h('div', 'mut', `Цена: <b style="color:#1E1E1E">${nf(bor ? bor.narx : s.narx)}</b> сум за упаковку · В упаковке: ${t.qadoq} шт · Остаток: <b style="color:#1E1E1E">${fq(maxD, t.qadoq)}</b>`));
      const zap = D().m5 && D().m5.sozlama && D().m5.sozlama.zapret;
      if (!vozvrat && zap && t.referent && (bor ? bor.narx : s.narx) > t.referent) { m.yop(); return xato(`Продажа выше референтной цены запрещена (${nf(t.referent)}).<br><span class="mut">Admin → Настройки → «Запрет продаж выше референтной цены».</span>`); }
      const birlik = sel(t.qadoq > 1 && !minS(t) ? ['УП', 'ШТ'] : ['УП'], 'УП', { t: 'birlik', w: 100 });
      if (minS(t)) m.bd.appendChild(h('div', 'mut', 'Продажа только целыми упаковками (Мин. кол-во для продажи).'));
      const kol = inp(bor ? String(bor.dona % t.qadoq === 0 ? bor.dona / t.qadoq : bor.dona) : '1', { t: 'kol', w: 160 });
      if (bor && bor.dona % t.qadoq) birlik.value = 'ШТ';
      const r = h('div', 'rr'); r.append(h('label', '', 'Количество'), kol, birlik); m.bd.appendChild(r);
      const sm = h('div', '', ''); m.bd.appendChild(sm);
      const dona = () => Math.round(num(kol.value) * (birlik.value === 'ШТ' ? 1 : t.qadoq));
      const yan = () => { sm.innerHTML = `Сумма: <b>${nf((bor ? bor.narx : s.narx) * dona() / t.qadoq)}</b> сум`; };
      kol.oninput = yan; birlik.onchange = yan; yan();
      function saq() {
        const d = dona();
        if (d <= 0) return xato('Количество должно быть больше нуля.');
        if (d > maxD) return xato(`Недостаточно товара. Остаток: ${fq(maxD, t.qadoq)}`);
        const ch = cheklov(tid); if (!vozvrat && ch && +ch.max > 0 && d > +ch.max * t.qadoq) return xato(`Превышено максимальное количество в чеке: ${ch.max} уп.`);
        m.yop();
        if (bor) { bor.dona = d; if (bor.kodlar && bor.kodlar.length > qadoqSoni(bor)) bor.kodlar = bor.kodlar.slice(0, qadoqSoni(bor)); qayta(); }
        else qosh(tid, d);
      }
      kol.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); if (e.key === 'Escape') m.yop(); });
      setTimeout(() => { kol.focus(); kol.select(); }, 30);
    }
    function cheklov(tid) { const M = D().m3; return M && (M.cheklovlar || []).find(c => c.tovar === tid); }
    function qosh(tid, dona, kod) {
      const j = joriy(), t = TV(tid);
      let i = j.qatorlar.findIndex(q => q.tovar === tid);
      if (i >= 0) j.qatorlar[i].dona += dona; else { j.qatorlar.push({ tovar: tid, dona, narx: narx(tid), cheg: 0, kodlar: [] }); i = j.qatorlar.length - 1; }
      if (kod) j.qatorlar[i].kodlar.push(kod);
      if (j.chekCheg) chegQoll(j.chekCheg.foiz, j.chekCheg.sum);
      ui.cur = i; qayta();
      return t;
    }
    function hammasi(tid) {   // Ctrl+Enter — butun qoldiq
      if (joriy().vozvrat) return xato('Сначала завершите возврат.');
      if (smenaYoq()) return;
      const bor = joriy().qatorlar.filter(q => q.tovar === tid).reduce((a, q) => a + q.dona, 0), d = qol(tid) - bor;
      if (d <= 0) return xato('Недостаточно товара.');
      qosh(tid, d);
    }
    function qayta() { saqla(); ckChiz(); }

    // ---------- markirovka ----------
    function kodTahlil(s) { const m = /^01(\d{14})21(.+)$/.exec(s.trim()); if (!m) return null; const g = m[1].slice(1); const t = D().tovarlar.find(x => x.shtrix === g); return t ? { t, kod: s.trim() } : { t: null, kod: s.trim() }; }
    function kodTekshir(kod, j) {
      if ((K().sotilganKodlar || []).includes(kod)) return 'Этот код маркировки уже продан.';
      if (j.qatorlar.some(q => (q.kodlar || []).includes(kod))) return 'Этот код маркировки уже добавлен в чек.';
      return null;
    }
    function kodSkan(s) {
      if (joriy().vozvrat) return xato('Сначала завершите возврат.');
      if (smenaYoq()) return;
      const r = kodTahlil(s); if (!r || !r.t) return xato('Товар с таким кодом маркировки не найден.');
      if (!r.t.markirovka) return xato('Товар не подлежит маркировке.');
      const e = kodTekshir(r.kod, joriy()); if (e) return xato(e);
      const j = joriy(), q = j.qatorlar.find(x => x.tovar === r.t.id);
      if (q && (q.kodlar || []).length < qadoqSoni(q)) { q.kodlar.push(r.kod); qayta(); toast('Kod qo\'shildi: ' + r.t.nom); return; }
      const bor = j.qatorlar.filter(x => x.tovar === r.t.id).reduce((a, x) => a + x.dona, 0);
      if (qol(r.t.id) - bor < r.t.qadoq) return xato('Недостаточно товара.');
      qosh(r.t.id, r.t.qadoq, r.kod); toast('Skanerlandi: ' + r.t.nom);
    }
    function kodOyna(i) {
      const j = joriy(), q = j.qatorlar[i]; if (!q) return; const t = TV(q.tovar); if (!t.markirovka) return;
      const m = oyna('Список добавленных маркировок', 1000, 520, { tugmalar: [['Закрыть', () => { m.yop(); qayta(); }]] });
      const ki = inp('', { t: 'kod', w: 640 }); ki.placeholder = 'DataMatrix код';
      const r = h('div', 'rr'); r.append(ki, tugma('Добавить', () => add(), 'pr')); m.bd.appendChild(h('div', '', `<b>${esc(t.nom)}</b> — упаковок: ${qadoqSoni(q)}`)); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw); const st = h('div', ''); m.bd.appendChild(st);
      const chiz2 = () => { tw.innerHTML = ''; tw.appendChild(jadval([['№', (x, k) => k + 1, 'n'], ['Маркировка', x => esc(x)], ['', (x, k) => `<span data-t="kod-del-${k}" style="color:#E2231A;cursor:pointer">✕</span>`]], q.kodlar || []));
        tw.querySelectorAll('[data-t^=kod-del]').forEach(e => e.onclick = ev => { ev.stopPropagation(); q.kodlar.splice(+e.dataset.t.slice(8), 1); chiz2(); qayta(); });
        st.innerHTML = (q.kodlar || []).length >= qadoqSoni(q) ? '<b class="grn">Все маркировки отсканированы</b>' : `<span class="red">Отсканировано: ${(q.kodlar || []).length} из ${qadoqSoni(q)}</span>`; };
      function add() {
        const r2 = kodTahlil(ki.value); if (!r2) return xato('Неверный формат кода маркировки.');
        if (r2.t && r2.t.id !== t.id) return xato('Код маркировки не соответствует товару.');
        const e = kodTekshir(r2.kod, j); if (e) return xato(e);
        if ((q.kodlar || []).length >= qadoqSoni(q)) return xato('Нельзя добавить больше маркировок, чем количество упаковок.');
        (q.kodlar = q.kodlar || []).push(r2.kod); ki.value = ''; chiz2(); qayta();
      }
      ki.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') add(); });
      chiz2(); setTimeout(() => ki.focus(), 30);
    }

    // ---------- chegirma ----------
    function chegQoll(foiz, sum) {   // butun chekka: har qatorga foiz (yoki summa ulush bilan)
      const j = joriy(); const T = j.qatorlar.reduce((a, q) => a + q.narx * q.dona / TV(q.tovar).qadoq, 0);
      j.qatorlar.forEach(q => { const s = q.narx * q.dona / TV(q.tovar).qadoq; const nc = (cheklov(q.tovar) || {}).chegirmasiz; q.cheg = nc ? 0 : Math.round(foiz ? s * foiz / 100 : T ? sum * s / T : 0); q.chekdan = true; });
      j.chekCheg = (foiz || sum) ? { foiz, sum } : null;
      if (!j.chekCheg) j.qatorlar.forEach(q => { q.cheg = 0; q.chekdan = false; });
    }
    function chegOyna(tur) {
      const j = joriy(); if (j.vozvrat) return;
      if (!j.qatorlar.length) return xato('Чек пуст.');
      if (tur === 'pos' && j.qatorlar[ui.cur] && (cheklov(j.qatorlar[ui.cur].tovar) || {}).chegirmasiz) return xato('Товар не участвует в скидках (Ограничения на продажу).');
      const q = tur === 'pos' ? j.qatorlar[ui.cur] : null;
      if (tur === 'pos' && !q) return xato('Выберите позицию в чеке.');
      const m = oyna(tur === 'pos' ? 'Скидка на позицию' : 'Скидка на чек', 760, 360, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      const base = tur === 'pos' ? q.narx * q.dona / TV(q.tovar).qadoq : j.qatorlar.reduce((a, x) => a + x.narx * x.dona / TV(x.tovar).qadoq, 0);
      m.bd.appendChild(h('div', '', tur === 'pos' ? `<b>${esc(TV(q.tovar).nom)}</b> — сумма ${nf(base)}` : `Сумма чека: <b>${nf(base)}</b>`));
      const pf = inp(tur === 'pos' ? (q.cheg && !q.chekdan ? '' : '') : (j.chekCheg && j.chekCheg.foiz ? String(j.chekCheg.foiz) : ''), { t: 'cheg-foiz', w: 160 });
      const ps = inp(tur === 'pos' ? (q.cheg && !q.chekdan ? String(q.cheg) : '') : (j.chekCheg && j.chekCheg.sum ? String(j.chekCheg.sum) : ''), { t: 'cheg-sum', w: 160 });
      m.bd.append(qator('Скидка (процент)', pf), qator('Скидка (сумма)', ps));
      const nt = h('div', 'mut', '', 'font-size:15px'); m.bd.appendChild(nt);
      pf.oninput = () => { if (pf.value) ps.value = ''; }; ps.oninput = () => { if (ps.value) pf.value = ''; };
      function saq() {
        const f = num(pf.value), s = num(ps.value);
        if (f < 0 || f > 100 || s < 0 || s > base) return xato('Неверная скидка.');
        if (tur === 'pos') { q.cheg = Math.round(f ? base * f / 100 : s); q.chekdan = false; if (j.chekCheg) { j.chekCheg = null; j.qatorlar.forEach(x => { if (x !== q && x.chekdan) { x.cheg = 0; x.chekdan = false; } }); } }
        else chegQoll(f, s);
        m.yop(); qayta();
      }
      [pf, ps].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      setTimeout(() => (tur === 'pos' ? ps : pf).focus(), 30);
    }

    // ---------- mijoz (klient) ----------
    const klient = id => (D().klientlar || []).find(c => c.id === id) || {};
    const klientTop = s => { const d = String(s).replace(/\D/g, ''); if (d.length < 4) return []; return (D().klientlar || []).filter(c => c.faol !== false).filter(c => c.karta === d || c.tel.replace(/\D/g, '').endsWith(d) || c.tel.replace(/\D/g, '').includes(d)); };
    function klientOyna(rejim, keyin) {   // rejim: 'karta' (Применить карту лояльности) | 'balans' (Проверка баланса)
      const m = oyna(rejim === 'karta' ? 'Применить карту лояльности' : 'Проверка баланса', 900, 560, { tugmalar: rejim === 'karta' ? [['Применить', () => qoll(), 'pr'], ['Отмена', () => m.yop()]] : [['Закрыть', () => m.yop()]] });
      const qq = inp('', { t: 'klient-q', w: 420 }); qq.placeholder = 'Номер карты или телефон';
      const r = h('div', 'rr'); r.append(h('label', '', 'Поиск'), qq, tugma('Поиск', () => izla(), 'pr')); m.bd.appendChild(r);
      const res = h('div', 'box', '<span class="mut">Введите номер карты или телефон клиента.</span>'); m.bd.appendChild(res);
      let top = null;
      function izla() {
        const L = klientTop(qq.value);
        if (!L.length) { top = null; res.innerHTML = '<b class="red" data-t="klient-yoq">Клиент не найден.</b><span class="mut">Поиск — по номеру карты или телефону.</span>'; return; }
        top = L[0];
        res.innerHTML = [['Клиент', top.fio], ['Телефон', top.tel], ['Номер карты', top.karta], ['Скидка', top.skidka + ' %'], ['Кредит лимит', nf(top.limit)],
          [rejim === 'karta' ? 'Баланс' : 'Баланс (требуется интернет)', `<b class="${top.qarz ? 'red' : 'grn'}" data-t="balans">${top.qarz ? '-' + nf(top.qarz) : '0'}</b>`]]
          .map(([a, b]) => `<div class="rr"><label>${a}</label><span>${typeof b === 'string' && !b.startsWith('<') ? esc(b) : b}</span></div>`).join('')
          + (top.tarix && top.tarix.length ? '<div class="mut" style="font-size:15px">' + top.tarix.slice(-4).map(x => esc(x)).join('<br>') + '</div>' : '');
      }
      function qoll() { if (!top) return xato('Сначала найдите клиента.'); m.yop(); keyin && keyin(top); }
      qq.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { if (top && rejim === 'karta' && klientTop(qq.value)[0] === top) qoll(); else izla(); } });
      setTimeout(() => qq.focus(), 30);
    }

    // ---------- to'lov oynasi ----------
    const KARTALAR = ['UzCard', 'HUMO', 'Единый QR', 'Банковский перевод'];
    function tolovOyna(usul) {
      const j = joriy();
      if (smenaYoq()) return;
      if (!j.qatorlar.length) return xato('Чек пуст. Добавьте товар.');
      if (!j.vozvrat) {   // majburiy markirovka (Admin → «Сделать обязательным сканирование…», kassaga sinxronizatsiya bilan keladi)
        const kam = j.qatorlar.find(q => TV(q.tovar).markirovka && (q.kodlar || []).length < qadoqSoni(q));
        if (kam && snap().majMark) {
          return xato(`Оплата невозможна: не отсканированы коды маркировки товара «${esc(TV(kam.tovar).nom)}».<br><span class="mut">To'lov mumkin emas: markirovka kodlari skanerlanmagan.</span>`, 'Предупреждение', '#1F6DCB', 'i');
        }
      }
      const voz = !!j.vozvrat, T = jami();
      const kl = j.klient ? klient(j.klient) : null;
      const m = oyna(voz ? 'Возврат' : 'Оплата', 720, kl && !voz ? 820 : 700, { tugmalar: voz ? [['Возврат', () => yop(), 'pr'], ['Отмена', () => m.yop()]]
        : [['Без чека', () => yop(true), 'pr'], ['Карта лояльности', () => { m.yop(); klientOyna('karta', c => { j.klient = c.id; qayta(); tolovOyna(usul); }); }], ['Оплата', () => yop(), 'pr']] });
      const kSkid = kl && !voz ? Math.round(T * kl.skidka / 100) : 0, KO = T - kSkid;
      const b1 = h('div', 'box', `<b>${voz ? 'К возврату' : 'К оплате'}</b><div class="yel" data-t="k-oplate">${voz ? '-' : ''}${nf(KO)} сум</div>`); m.bd.appendChild(b1);
      if (kl && !voz) m.bd.appendChild(h('div', 'box', `<b>Карта лояльности</b><div class="rr"><label>Покупатель</label><span data-t="pokupatel">${esc(kl.fio)}</span></div>
        <div class="rr"><label>Скидка</label><span data-t="skidka">${kl.skidka} %</span></div><div class="rr"><label>Сумма скидки</label><span data-t="summa-skidki">${nf(kSkid)}</span></div>`));
      const b2 = h('div', 'box', '<b>Способ оплаты</b>'); m.bd.appendChild(b2);
      const kTur = sel(KARTALAR, usul === 'HUMO' ? 'HUMO' : usul === 'QR' ? 'Единый QR' : 'UzCard', { t: 'karta-tur', w: 210 });
      const kS = inp(usul === 'karta' || usul === 'HUMO' || usul === 'QR' ? String(KO) : '', { t: 'karta-sum', cls: 'big', w: 300 });
      const nS = inp(usul === 'nal' || !usul ? String(KO) : '', { t: 'nal-sum', cls: 'big', w: 300 });
      const r1 = h('div', 'rr'); r1.append(kTur, kS); r1.firstChild.style.width = '210px';
      const r2 = h('div', 'rr'); r2.append(h('label', '', 'Наличный', 'width:210px'), nS);
      const sd = h('div', 'rr'); const sdL = h('label', '', 'Сдачи', 'width:210px'), sdV = h('div', 'big', '', 'width:300px;line-height:42px;border:1px solid #DADADA;background:#F4F4F4;padding-right:10px'); sdV.dataset.t = 'sdachi'; sd.append(sdL, sdV);
      b2.append(r1, r2, sd);
      const izoh = inp('', { t: 'primechanie', w: 450 }); m.bd.appendChild(qator('Примечание', izoh));
      const bezCb = inp('', { tur: 'checkbox', t: 'bez-chek' }); if (!voz) m.bd.appendChild(qator('Без чека', bezCb));
      const hisob = () => { const p = num(kS.value) + num(nS.value), d = p - KO;
        if (d >= 0) { sdL.textContent = 'Сдачи'; sdL.style.color = ''; sdV.style.background = '#F4F4F4'; sdV.style.color = '#1E1E1E'; sdV.textContent = nf(d); }
        else { sdL.textContent = 'Недостача'; sdL.style.color = '#E2231A'; sdV.style.background = '#FFF200'; sdV.style.color = '#E2231A'; sdV.textContent = nf(-d); } return d; };
      [kS, nS].forEach(i => { i.oninput = hisob; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') yop(); if (e.key === 'Escape') m.yop(); }); });
      izoh.addEventListener('keydown', e => e.stopPropagation());
      hisob();
      function yop(bez) {
        bez = bez || bezCb.checked;
        const kart = num(kS.value), nal = num(nS.value), d = kart + nal - KO;
        if (kart > KO) return xato('Сумма по карте не может превышать сумму к оплате.');
        if (bez && !voz && K().virtual[F()]) return xato('Касса подключена к виртуальной кассе (ОФД): продажа «Без чека» невозможна. Чек будет фискализирован.<br><span class="mut">Virtual kassaga ulangan kassada «Без чека» ishlamaydi.</span>');
        if (voz) { m.yop(); return vozvratYop({ nal: -Math.max(0, nal + Math.min(0, d)), karta: -kart, kartaTur: kart ? kTur.value : '' }, izoh.value); }
        const tolov = { nal: nal - Math.max(0, d), karta: kart, kartaTur: kart ? kTur.value : '', kredit: 0, qabul: nal, sdacha: Math.max(0, d) };
        if (d < 0) {
          if (!kl) return xato(`Недостаточно средств. Недостача: ${nf(-d)} сум.<br><span class="mut">Qarzga sotish uchun avval mijoz kartasini qo'llang («Карта лояльности»).</span>`);
          if (kl.qarz + (-d) > kl.limit) return xato(`Превышен кредит лимит клиента (${nf(kl.limit)}).`);
          tolov.kredit = -d; tolov.nal = nal;
          return kreditOyna(kl, -d, kun => { tolov.muddat = SIM_kun(kun); tolov.kun = kun; m.yop(); sotuvYop(tolov, izoh.value, bez, kSkid); });
        }
        m.yop(); sotuvYop(tolov, izoh.value, bez, kSkid);
      }
      setTimeout(() => { const f = usul === 'karta' || usul === 'HUMO' || usul === 'QR' ? kS : nS; f.focus(); f.select(); }, 30);
    }
    const SIM_kun = n => AdminData.kunQosh(D().bugun, +n || 0);
    function kreditOyna(kl, summa, ok) {
      const m = oyna('Подтверждение', 820, 400, { tugmalar: [['Продолжить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('div', '', `Недостающая сумма <b class="red">${nf(summa)} сум</b> будет записана в долг клиенту <b>${esc(kl.fio)}</b>.`));
      m.bd.appendChild(h('div', '', '<b>Отсрочка платежа</b>'));
      const kun = inp('0', { t: 'kredit-kun', w: 120 }), sa = h('span', '', sanaRu(D().bugun)); sa.dataset.t = 'kredit-sana';
      m.bd.append(qator('Рассрочка (День)', kun), qator('Дата', sa));
      kun.oninput = () => { sa.textContent = sanaRu(SIM_kun(num(kun.value))); };
      function saq() { const n = num(kun.value); if (n <= 0) return xato('Укажите срок рассрочки (дней).'); m.yop(); ok(n); }
      kun.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); });
      setTimeout(() => { kun.focus(); kun.select(); }, 30);
    }
    function sotuvYop(tolov, izoh, bez, kSkid) {
      const j = joriy(), s = smena();
      const rec = j.otlN ? K().cheklar.find(c => c.n === j.otlN) : null;
      const c = Object.assign(rec || { n: K().chekN++ }, { filial: F(), sana: D().bugun, vaqt: vaqt(), kassir: user(), smena: s.n, tip: 'Продажа', holat: 'Закрыто',
        qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona, narx: q.narx, cheg: q.cheg || 0, kodlar: (q.kodlar || []).slice() })),
        jami: jami(), klientCheg: kSkid || 0, tolov, klient: j.klient, izoh: izoh || '', bezChek: !!bez, sinx: false, qaytdi: {}, nusxa: 0,
        ball: j.qatorlar.reduce((a, q) => { const b = ballOf(q.tovar); return a + (b ? (b.tur === 'Процент' ? Math.round(qatorSum(q, TV(q.tovar)) * b.qiymat / 100) : b.qiymat * qadoqSoni(q)) : 0); }, 0) });
      if (!rec) K().cheklar.push(c);
      c.qatorlar.forEach(q => { const x = snap().t[q.tovar]; if (x) x.dona = Math.max(0, x.dona - q.dona); (K().sotilganKodlar = K().sotilganKodlar || []).push(...q.kodlar); });
      if (tolov.kredit) { const kl = klient(j.klient); kl.qarz += tolov.kredit; kl.tarix = kl.tarix || []; kl.tarix.push(`${sanaRu(D().bugun)} ${vaqt()} — долг +${nf(tolov.kredit)} (чек №${c.n}, срок ${sanaRu(tolov.muddat)})`); c.kredit = { summa: tolov.kredit, muddat: tolov.muddat }; }
      K().joriy = null; ui.cur = -1; saqla(); chiz();
      const tl = [tolov.nal ? `naqd ${nf(tolov.nal)}` : '', tolov.karta ? `${tolov.kartaTur} ${nf(tolov.karta)}` : '', tolov.kredit ? `qarz ${nf(tolov.kredit)}` : ''].filter(Boolean).join(' + ');
      toast(`Chek №${c.n} yopildi: ${nf(c.jami - c.klientCheg)} so'm (${tl})${bez ? ', «Без чека»' : ''}${tolov.sdacha ? '. Qaytim: ' + nf(tolov.sdacha) : ''}.`);
      avtoOtkaz(c);
    }
    function avtoOtkaz(c) {
      if (!K().autoOtkaz) return;
      const ist = new Set([...(K().istisno || []), ...((D().m3 && D().m3.istisnolar) || []).filter(x => !x.filial || x.filial === F()).map(x => x.tovar)]);
      const L = c.qatorlar.map(q => q.tovar).filter((t, i, a) => a.indexOf(t) === i && qol(t) < TV(t).qadoq && !ist.has(t));
      if (!L.length) return;
      const m = oyna('Автоотказ', 1000, 400, { tugmalar: [['Да', () => { L.forEach(t => otkazQosh(t, 1, '', true)); m.yop(); toast('Otkaz yozildi: ' + L.map(t => TV(t).nom).join(', ')); }, 'pr'], ['Нет', () => m.yop()]] });
      m.bd.innerHTML = `<div><b>Добавить в отказ?</b> ${L.map(t => esc(TV(t).nom)).join(', ')}</div>
        <div>1. Если не осталось или осталось менее 1 упаковки.<br>2. Если продано за последние 10 дней.<br>3. Если не входит в «Асортимент исключений».</div>
        <div class="mut">При выполнении всех вышеперечисленных условий товар будет добавлен в отказы. Количество товара будет взято из минимального остатка (Админ → Доп. функции → Мин. / Макс. остаток).</div>`;
    }

    // ---------- kechiktirish (Отложить) ----------
    function otlozhit() {
      const j = joriy(); if (j.vozvrat) return;
      if (!j.qatorlar.length) return xato('Чек пуст.');
      const m = oyna('Подтверждения', 900, 420, { tugmalar: [['Да', () => saq(), 'pr'], ['Нет', () => m.yop()]] });
      m.bd.appendChild(h('div', '', '<b>Отложить текущий чек?</b>'));
      m.bd.appendChild(h('div', 'mut', 'Список товаров: ' + j.qatorlar.map(q => esc(TV(q.tovar).nom)).join(', ')));
      const z = inp('', { tur: 'area', t: 'zametka' }); z.style.width = '100%'; m.bd.append(h('div', '', 'Заметка'), z);
      z.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saq(); } });
      function saq() {
        const s = smena();
        const rec = j.otlN ? K().cheklar.find(c => c.n === j.otlN) : null;
        const c = Object.assign(rec || { n: K().chekN++ }, { filial: F(), sana: D().bugun, vaqt: vaqt(), kassir: user(), smena: s ? s.n : null, tip: 'Продажа', holat: 'Отложено',
          qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona, narx: q.narx, cheg: q.cheg || 0, kodlar: (q.kodlar || []).slice() })), jami: jami(), zametka: z.value, klient: j.klient, sinx: true, tekshirildi: false });
        if (!rec) K().cheklar.push(c);
        m.yop(); K().joriy = null; ui.cur = -1; qayta(); toast(`Chek №${c.n} kechiktirildi («Отложено»)${z.value ? ': ' + z.value : ''}.`);
      }
      setTimeout(() => z.focus(), 30);
    }
    function davomEt(c) {
      const j = joriy();
      if (j.qatorlar.length || j.vozvrat) return xato('Сначала закройте или отложите текущий чек.');
      K().joriy = { qatorlar: c.qatorlar.map(q => Object.assign({}, q, { kodlar: (q.kodlar || []).slice() })), chekCheg: null, klient: c.klient || null, vozvrat: null, otlN: c.n };
      c.holat = 'Продолжено'; ui.cur = -1; qayta(); stack.slice().reverse().forEach(o => o.yop()); toast(`Chek №${c.n} davom ettirildi — to'lovni qabul qiling.`);
    }

    // ---------- qaytarish ----------
    function vozvratBosh(c) {
      if (K().huquq[user()] && K().huquq[user()].vozvrat === false) return xato('У вас нет доступа к возврату. Обратитесь к администратору.<br><span class="mut">Bu foydalanuvchida «Возврат» ruxsati yo\'q.</span>');
      if (smenaYoq()) return;
      const j = joriy(); if (j.qatorlar.length || j.vozvrat) return xato('Сначала закройте или отложите текущий чек.');
      const L = c.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona - ((c.qaytdi || {})[q.tovar] || 0), narx: q.narx, cheg: q.cheg ? Math.round(q.cheg * (q.dona - ((c.qaytdi || {})[q.tovar] || 0)) / q.dona) : 0, kodlar: [] }))
        .filter(q => q.dona > 0).map(q => Object.assign(q, { maxDona: q.dona }));
      if (!L.length) return xato('По этому чеку всё уже возвращено.');
      K().joriy = { qatorlar: L, chekCheg: null, klient: null, vozvrat: { asos: c.n }, otlN: null };
      ui.cur = -1; stack.slice().reverse().forEach(o => o.yop()); qayta();
      toast('Qaytarish cheki ochildi. Qaytarilmaydigan qatorlarni tanlab Delete bilan o\'chiring yoki miqdorini o\'zgartiring, keyin «Наличные (F9)».');
    }
    function vozvratYop(tolov, izoh) {
      const j = joriy(), s = smena(), asos = K().cheklar.find(c => c.n === j.vozvrat.asos);
      const c = { n: K().chekN++, filial: F(), sana: D().bugun, vaqt: vaqt(), kassir: user(), smena: s.n, tip: 'Возврат', holat: 'Закрыто',
        qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona, narx: q.narx, cheg: q.cheg || 0, kodlar: [] })), jami: jami(), klientCheg: 0, tolov, izoh: izoh || '', asos: asos ? asos.n : null, sinx: false };
      K().cheklar.push(c);
      if (asos) { asos.qaytdi = asos.qaytdi || {}; c.qatorlar.forEach(q => { asos.qaytdi[q.tovar] = (asos.qaytdi[q.tovar] || 0) + q.dona; }); }
      c.qatorlar.forEach(q => { const x = snap().t[q.tovar] || (snap().t[q.tovar] = { dona: 0, narx: q.narx, muddat: '', seriya: '' }); x.dona += q.dona; });
      K().joriy = null; ui.cur = -1; saqla(); chiz();
      toast(`Qaytarish cheki №${c.n}: ${nf(c.jami)} so'm mijozga qaytarildi (pushti chek).`);
    }

    // ---------- otkaz ----------
    function otkazQosh(tid, soni, izoh, avto) { K().otkazlar.push({ id: 'o' + Date.now() % 1e7 + K().otkazlar.length, filial: F(), sana: D().bugun, vaqt: vaqt(), tovar: tid, soni, izoh: izoh || '', kim: user(), avto: !!avto, sinx: false }); saqla(); }
    function otkazOyna(tid) {
      const m = oyna('Отказ', 1100, 640, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      let tan = tid || null;
      const q = inp(tid ? TV(tid).nom : '', { t: 'otkaz-q', w: 620 }); q.placeholder = 'Наименование, штрих-код';
      m.bd.appendChild(qator('Наименование', q));
      const tw = h('div', 'tw', '', 'height:260px'); m.bd.appendChild(tw);
      const kol = inp('1', { t: 'otkaz-kol', w: 140 }), iz = inp('', { t: 'otkaz-izoh', w: 620 });
      m.bd.append(qator('Количество', kol), qator('Примечания', iz));
      const ch = () => { const s = q.value.trim().toLowerCase(); const L = D().tovarlar.filter(t => !s || t.nom.toLowerCase().includes(s) || lat(t.nom).includes(lat(s))).slice(0, 40);
        tw.innerHTML = ''; tw.appendChild(jadval([['Наименование', t => esc(t.nom)], ['Производитель', t => esc(t.ich)], ['Остаток', t => fq(qol(t.id), t.qadoq)], ['Штрих-код', t => t.shtrix]], L,
          { cls: t => t.id === tan ? 'sel' : '', bos: t => { tan = t.id; }, ikki: t => { tan = t.id; kol.focus(); kol.select(); } }));
        [...tw.querySelectorAll('tbody tr')].forEach((tr, i) => tr.dataset.t = 'otkaz-' + L[i].nom); };
      q.oninput = () => { tan = null; ch(); };
      function saq() { if (!tan) return xato('Выберите товар из справочника.'); const n = num(kol.value); if (n <= 0) return xato('Укажите количество.'); otkazQosh(tan, n, iz.value); m.yop(); toast(`Otkaz yozildi: ${TV(tan).nom} — ${n}.`); }
      [q, kol, iz].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { if (i === q) { const f = tw.querySelector('tbody tr'); if (f && !tan) f.click(); kol.focus(); kol.select(); } else saq(); } }));
      ch(); setTimeout(() => q.focus(), 30);
    }
    function otkazRoyxat() {
      const m = oyna('Отказы', 1500, 760, { tugmalar: [['Добавить', () => { m.yop(); otkazOyna(); }], ['Закрыть', () => m.yop()]] });
      const L = K().otkazlar.filter(o => o.filial === F()).slice().reverse();
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      tw.appendChild(jadval([['Дата', o => sanaRu(o.sana) + ' ' + o.vaqt], ['Наименование', o => esc(TV(o.tovar).nom)], ['Количество', o => nf(o.soni), 'n'], ['Примечания', o => esc(o.izoh || (o.avto ? 'Автоотказ' : ''))], ['Добавил', o => esc(o.kim)], ['Статус', o => o.sinx ? 'Отправлено' : 'Не синхронизировано']], L));
      if (!L.length) m.bd.appendChild(h('div', 'mut', 'Отказов нет.'));
    }

    // ---------- Cheki ----------
    const tolovMatn = c => { const t = c.tolov || {}; return [t.nal ? 'Наличные' : '', t.karta ? t.kartaTur : '', t.kredit ? 'Кредит' : ''].filter(Boolean).join(' + ') || (c.holat === 'Отложено' ? '' : 'Наличные'); };
    function cheklarOyna(rejim) {
      const m = oyna(rejim === 'otl' ? 'Отложенные чеки' : 'Чеки', 2000, 1150);
      const S = { d1: D().bugun, d2: D().bugun, q: '', hamma: false, sel: null };
      const bar = h('div', 'rr', '', 'flex-wrap:wrap'); m.bd.appendChild(bar);
      const d1 = inp(S.d1, { tur: 'date', t: 'chek-d1', w: 190 }), d2 = inp(S.d2, { tur: 'date', t: 'chek-d2', w: 190 }), qq = inp('', { t: 'chek-q', w: 220 }), all = inp('', { tur: 'checkbox', t: 'chek-vse' });
      if (rejim !== 'otl') { bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2); }
      bar.append(h('span', '', 'Поиск'), qq);
      if (rejim !== 'otl') { const l = h('label', '', '', 'display:flex;align-items:center;gap:6px;cursor:pointer'); l.append(all, document.createTextNode('Все')); bar.appendChild(l); }
      bar.appendChild(tugma('Обновить', () => chiz2()));
      const tw = h('div', 'tw', '', 'flex:1.3'); m.bd.appendChild(tw);
      const tw2 = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw2);
      const ft = h('div', 'ft'); m.el.appendChild(ft);
      const bV = tugma('Возврат', () => S.sel && vozvratBosh(S.sel), 'off'), bP = tugma('Печать', () => S.sel && nusxa(S.sel), 'off'), bD = tugma('Продолжить', () => S.sel && davomEt(S.sel), 'off');
      if (rejim !== 'otl') ft.append(bV, bP); ft.append(bD, tugma('Закрыть', () => m.yop()));
      [d1, d2, qq].forEach(i => { i.onchange = () => chiz2(); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') chiz2(); }); }); all.onchange = () => chiz2();
      function royxat() {
        const s = qq.value.trim().toLowerCase();
        return K().cheklar.filter(c => c.filial === F() && (rejim === 'otl' ? c.holat === 'Отложено' : (c.sana >= d1.value && c.sana <= d2.value && (all.checked || c.kassir === user())))
          && (!s || String(c.n).includes(s) || (c.zametka || '').toLowerCase().includes(s) || c.qatorlar.some(q => TV(q.tovar).nom.toLowerCase().includes(s)))).slice().reverse();
      }
      function chiz2() {
        const L = royxat(); tw.innerHTML = '';
        const ust = rejim === 'otl'
          ? [['Номер', c => c.n, 'n'], ['Дата и время', c => sanaRu(c.sana) + ' ' + c.vaqt], ['Кассир', c => esc(c.kassir)], ['Заметка', c => esc(c.zametka || '')], ['Позиции', c => c.qatorlar.length, 'n'], ['Сумма', c => nf(c.jami), 'n'], ['Проверено', c => CBX(c.tekshirildi).replace('class="cb"', 'class="kc-cb" style="display:inline-grid;width:15px;height:15px;border:1px solid #8D8D8D"')]]
          : [['Номер', c => c.n, 'n'], ['Дата и время', c => sanaRu(c.sana) + ' ' + c.vaqt], ['Статус', c => c.holat], ['Позиции', c => c.qatorlar.length, 'n'], ['Сумма', c => (c.tip === 'Возврат' ? '-' : '') + nf(c.jami - (c.klientCheg || 0)), 'n'],
            ['Сумма скидки', c => nf(c.qatorlar.reduce((a, q) => a + (q.cheg || 0), 0) + (c.klientCheg || 0)), 'n'], ['Сумма НДС', c => nf2((c.jami - (c.klientCheg || 0)) * 12 / 112), 'n'], ['Тип', c => c.tip], ['Способ оплаты', c => esc(tolovMatn(c))],
            ['Кассир', c => esc(c.kassir)], ['Примечание', c => esc(c.izoh || c.zametka || '')], ['Синхр.', c => c.holat === 'Отложено' ? '' : c.sinx ? '✓' : '—']];
        const t = jadval(ust, L, { cls: c => (c.tip === 'Возврат' ? 'pk' : c.holat === 'Отложено' ? 'gr' : '') + (S.sel === c ? ' sel' : ''), bos: c => { S.sel = c; tanCh(); }, ikki: c => { S.sel = c; if (c.holat === 'Отложено') davomEt(c); } });
        [...t.tBodies[0].rows].forEach((tr, i) => { if (L[i]) tr.dataset.t = 'chek-' + L[i].n; });
        tw.appendChild(t); if (!L.includes(S.sel)) S.sel = null; tanCh();
        if (!L.length) tw.appendChild(h('div', 'mut', rejim === 'otl' ? 'Отложенных чеков нет.' : 'За выбранный период чеков нет.', 'padding:10px'));
      }
      function tanCh() {
        const c = S.sel; tw2.innerHTML = '';
        bV.classList.toggle('off', !c || c.tip !== 'Продажа' || c.holat !== 'Закрыто'); bP.classList.toggle('off', !c || c.holat !== 'Закрыто'); bD.classList.toggle('off', !c || c.holat !== 'Отложено');
        if (!c) return;
        tw2.appendChild(jadval([['Наименование', q => esc(TV(q.tovar).nom)], ['Производитель', q => esc(TV(q.tovar).ich)], ['Кол-во', q => (c.tip === 'Возврат' ? '-' : '') + fq(q.dona, TV(q.tovar).qadoq)],
          ['Цена', q => nf(q.narx), 'n'], ['Скидка', q => q.cheg ? nf(q.cheg) : '', 'n'], ['Сумма розничная', q => (c.tip === 'Возврат' ? '-' : '') + nf(qatorSum(q, TV(q.tovar))), 'n'],
          ['Возвращено', q => (c.qaytdi || {})[q.tovar] ? fq(c.qaytdi[q.tovar], TV(q.tovar).qadoq) : ''], ['Маркировка', q => (q.kodlar || []).map(esc).join(', ')]], c.qatorlar));
        if (c.tolov) tw2.appendChild(h('div', '', `<b>Оплата:</b> ${c.tolov.nal ? 'Наличные ' + nf(c.tolov.nal) : ''}${c.tolov.karta ? ' · ' + esc(c.tolov.kartaTur) + ' ' + nf(c.tolov.karta) : ''}${c.tolov.kredit ? ' · Кредит ' + nf(c.tolov.kredit) + ' (до ' + sanaRu(c.tolov.muddat) + ')' : ''}${c.klient ? ' · Клиент: ' + esc(klient(c.klient).fio) : ''}${c.bezChek ? ' · Без чека' : ''}`, 'padding:6px 8px'));
      }
      chiz2();
    }
    function nusxa(c) {
      const L = c.qatorlar.map(q => { const t = TV(q.tovar); return `${t.nom.slice(0, 30).padEnd(30)} ${fq(q.dona, t.qadoq).padStart(8)} ${nf(qatorSum(q, t)).padStart(10)}`; });
      const txt = [`        ${FIL(c.filial).nom}`, '        *** КОПИЯ ЧЕКА ***', `Чек №${c.n}   ${sanaRu(c.sana)} ${c.vaqt}`, `Кассир: ${c.kassir}`, '-'.repeat(52), ...L, '-'.repeat(52),
        `${c.tip === 'Возврат' ? 'ВОЗВРАТ' : 'ИТОГО'}: ${nf(c.jami - (c.klientCheg || 0)).padStart(40)}`, `Оплата: ${tolovMatn(c)}`, `в т.ч. НДС 12%: ${nf2((c.jami - (c.klientCheg || 0)) * 12 / 112)}`].join('\n');
      const m = oyna('Печать — копия чека', 760, 760, { tugmalar: [['Печать', () => { c.nusxa = (c.nusxa || 0) + 1; saqla(); m.yop(); toast(`Chek №${c.n} nusxasi chop etildi (КОПИЯ).`); }, 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('pre', 'rcp', esc(txt)));
    }

    // ---------- smena ----------
    function smenaHisob(s) {
      const ch = K().cheklar.filter(c => c.filial === s.filial && c.smena === s.n && c.holat === 'Закрыто');
      const pul = K().pul.filter(p => p.filial === s.filial && p.smena === s.n);
      const sot = ch.filter(c => c.tip === 'Продажа'), voz = ch.filter(c => c.tip === 'Возврат');
      const S = (L, f) => L.reduce((a, x) => a + (f(x) || 0), 0);
      const kart = {}; sot.forEach(c => { if (c.tolov && c.tolov.karta) kart[c.tolov.kartaTur] = (kart[c.tolov.kartaTur] || 0) + c.tolov.karta; });
      const nalP = p => p.vid === 'Наличные';
      const r = {
        ost: s.ost, sotNal: S(sot, c => c.tolov && c.tolov.nal), kart, kredit: S(sot, c => c.tolov && c.tolov.kredit),
        vozNal: -S(voz, c => c.tolov && c.tolov.nal), vozKart: -S(voz, c => c.tolov && c.tolov.karta),
        prixod: S(pul.filter(p => p.tur === 'prixod' && nalP(p)), p => p.summa), rasxod: S(pul.filter(p => p.tur === 'rasxod' && nalP(p)), p => p.summa),
        post: S(pul.filter(p => p.tur === 'post' && nalP(p)), p => p.summa), kreditTol: S(pul.filter(p => p.tur === 'kredit' && nalP(p)), p => p.summa),
        soni: ch.length, birinchi: ch[0] ? ch[0].n : '', oxirgi: ch.length ? ch[ch.length - 1].n : '', ch, pul,
      };
      r.kassa = r.ost + r.sotNal - r.vozNal + r.prixod - r.rasxod - r.post + r.kreditTol;
      return r;
    }
    function smenaOyna(s0) {
      const s = s0 || smena() || K().smenalar.filter(x => x.filial === F()).slice(-1)[0];
      const m = oyna(s ? `Смена № ${s.n} - ${s.yopildi ? 'закрыта' : 'открыта'}` : 'Смена № 0 - закрыта', 1300, 1100);
      const bd = m.bd;
      const r = s ? smenaHisob(s) : null;
      const f = [['Номер', s ? s.n : 0], ['Начало смены', s ? sanaRu(s.sana) + ' ' + s.ochildi : '01.01.0001 0:00'], ['Конец смены', s && s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi : ''],
        ['Кассир(начало)', s ? s.ochdi : ''], ['Кассир(конец)', s && s.yopdi || ''], ['Остаток на начало', s ? nf2(s.ost) : '0,00'], ['Остаток на конец', s && s.yopildi ? nf2(r.kassa) : ''],
        ['Количество чеков', r ? r.soni : 0], ['Первий чек', r ? r.birinchi : ''], ['Последний чек', r ? r.oxirgi : ''], ['Примечание', s ? esc(s.izoh || '') : '']];
      const g = h('div', '', '', 'display:grid;grid-template-columns:1fr 1fr;gap:6px 24px'); bd.appendChild(g);
      f.forEach(([a, b]) => g.appendChild(h('div', 'rr', `<label style="width:200px">${a}</label><span data-t="sm-${a}">${b}</span>`)));
      const tabs = h('div', 'tabs2', '<span class="on" data-t="tab-obsh">Общий</span><span data-t="tab-kas">Кассир</span>'); bd.appendChild(tabs);
      const tw = h('div', 'tw', '', 'flex:1'); bd.appendChild(tw);
      const obsh = () => {
        if (!r) { tw.innerHTML = '<div class="mut" style="padding:10px">Смена не открыта.</div>'; return; }
        const rows = [['Остаток на начало', r.ost], ['Продажа: Наличные', r.sotNal], ...Object.entries(r.kart).map(([k, v]) => ['Продажа: ' + k, v]), ['Продажа: Кредит', r.kredit],
          ['Возврат: Наличные', -r.vozNal], ['Возврат: Карта', -r.vozKart], ['Денежный поток/приход', r.prixod], ['Денежный поток/расход', -r.rasxod], ['Оплата поставщикам', -r.post], ['Платежи по кредиту (Наличные)', r.kreditTol]];
        tw.innerHTML = ''; const t = jadval([['Способ оплаты', x => x[0]], ['Сумма', x => nf2(x[1]), 'n']], rows, { jami: [] });
        const tb = t.tBodies[0]; tb.lastChild.remove(); const tr = h('tr', 'jm', `<td>В кассе (наличные)</td><td class="n" data-t="v-kasse">${nf2(r.kassa)}</td>`); tb.appendChild(tr);
        [...tb.rows].forEach(x => { x.dataset.t = 'sr-' + x.cells[0].textContent; }); tw.appendChild(t);
        tw.appendChild(h('div', 'mut', 'В кассе = Остаток на начало + Продажа (наличные) − Возврат (наличные) + Приход − Расход − Оплата поставщикам + Платежи по кредиту (наличные)', 'padding:6px 8px;font-size:14px'));
      };
      const kas = () => { if (!r) return obsh(); const by = {}; r.ch.forEach(c => { const x = by[c.kassir] = by[c.kassir] || { sot: 0, voz: 0, n: 0 }; x.n++; if (c.tip === 'Возврат') x.voz += c.jami; else x.sot += c.jami - (c.klientCheg || 0); });
        tw.innerHTML = ''; tw.appendChild(jadval([['Кассир', x => esc(x[0])], ['Чеков', x => x[1].n, 'n'], ['Продажа', x => nf2(x[1].sot), 'n'], ['Возврат', x => nf2(-x[1].voz), 'n'], ['Итого', x => nf2(x[1].sot - x[1].voz), 'n']], Object.entries(by))); };
      tabs.children[0].onclick = () => { tabs.children[0].classList.add('on'); tabs.children[1].classList.remove('on'); obsh(); };
      tabs.children[1].onclick = () => { tabs.children[1].classList.add('on'); tabs.children[0].classList.remove('on'); kas(); };
      obsh();
      const ft = h('div', 'ft'); m.el.appendChild(ft);
      const tarix = !!s0 && s0 !== smena();
      if (!tarix) { ft.append(tugma('Открыть', () => { if (smena()) return info('Смена уже открыта.'); smenaOch(m); }, smena() ? 'off' : 'pr'), tugma('Закрыть', () => { if (!smena()) return info('Открытая смена не найдена.'); smenaYop(m); }, smena() ? '' : 'off')); }
      ft.append(tugma('Печать', () => s && smenaChop(s)), tugma('Инкассация', yoq('Инкассация')), tugma('Закрыть окно', () => m.yop()));
    }
    // Admin «Пользователи» (admin-m5-b.js, D.m5b): faqat faol loginlar; ruxsatlar D.m5b.perm[login]['KASSA/…']
    function loginlar() { const M = D().m5b; return M && M.users ? M.users.filter(u => u.faol !== false).map(u => u.login) : D().xodimlar; }
    function ruxsat(yol) { const M = D().m5b; const P = M && M.perm && M.perm[user()]; return !P || P['KASSA/' + yol] !== false; }
    function smenaOch(win) {
      if (!ruxsat('Касса/Смена/Открыть и закрыть смену')) return xato('Нет доступа: «Открыть и закрыть смену».<br><span class="mut">Admin → Пользователи → Доступы → KASSA → Смена.</span>');
      const m = oyna('Смена', 760, 380, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      const o = inp('0', { t: 'sm-ost', w: 240 }), iz = inp('', { t: 'sm-izoh', w: 400 });
      m.bd.append(qator('Остаток на начало', o), qator('Примечание', iz));
      function saq() { const v = num(o.value); if (v < 0) return xato('Неверная сумма.');
        const s = { n: ++K().smenaN, filial: F(), sana: D().bugun, ochildi: vaqt(), ochdi: user(), ost: v, izoh: iz.value, yopildi: null };
        K().smenalar.push(s); saqla(); m.yop(); if (win) win.yop(); smenaOyna(); info(`Смена успешно открыта.<br>Смена № ${s.n}, остаток на начало: ${nf2(v)}`); }
      [o, iz].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      setTimeout(() => { o.focus(); o.select(); }, 30);
    }
    function smenaYop(win) {
      const j = joriy(); if (j.qatorlar.length) return xato('Сначала закройте текущий чек.');
      sorov('Подтверждение', 'Закрыть смену?', () => {
        const s = smena(); s.yopildi = vaqt(); s.yopSana = D().bugun; s.yopdi = user(); s.ostKon = smenaHisob(s).kassa; saqla(); if (win) win.yop();
        smenaOyna(s); info(`Смена № ${s.n} закрыта. Остаток на конец: ${nf2(s.ostKon)}`);
      });
    }
    function smenaChop(s) {
      const r = smenaHisob(s);
      const txt = [`  ${FIL(s.filial).nom}`, `  ОТЧЕТ ПО СМЕНЕ № ${s.n}`, `Начало: ${sanaRu(s.sana)} ${s.ochildi} (${s.ochdi})`, `Конец:  ${s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi + ' (' + s.yopdi + ')' : '—'}`, '-'.repeat(46),
        `Остаток на начало      ${nf2(r.ost).padStart(20)}`, `Продажа: Наличные      ${nf2(r.sotNal).padStart(20)}`, ...Object.entries(r.kart).map(([k, v]) => `Продажа: ${k.padEnd(14)}${nf2(v).padStart(20)}`),
        `Продажа: Кредит        ${nf2(r.kredit).padStart(20)}`, `Возврат: Наличные      ${nf2(-r.vozNal).padStart(20)}`, `Денежный поток/приход  ${nf2(r.prixod).padStart(20)}`, `Денежный поток/расход  ${nf2(-r.rasxod).padStart(20)}`,
        `Оплата поставщикам     ${nf2(-r.post).padStart(20)}`, `Платежи по кредиту     ${nf2(r.kreditTol).padStart(20)}`, '-'.repeat(46), `В КАССЕ                ${nf2(r.kassa).padStart(20)}`, `Чеков: ${r.soni}`].join('\n');
      const m = oyna('Печать — отчет смены', 760, 860, { tugmalar: [['Печать', () => { s.chop = (s.chop || 0) + 1; saqla(); m.yop(); toast(`Smena №${s.n} hisoboti chop etildi.`); }, 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('pre', 'rcp', esc(txt)));
    }
    function smenaTarix() {
      const m = oyna('История кассовых смен', 1760, 900, { tugmalar: [['Закрыть', () => m.yop()]] });
      const L = K().smenalar.filter(s => s.filial === F()).slice().reverse();
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const t = jadval([['Номер', s => s.n, 'n'], ['Начало смены', s => sanaRu(s.sana) + ' ' + s.ochildi], ['Конец смены', s => s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi : ''], ['Кассир(начало)', s => esc(s.ochdi)],
        ['Кассир(конец)', s => esc(s.yopdi || '')], ['Остаток на начало', s => nf2(s.ost), 'n'], ['Остаток на конец', s => s.yopildi ? nf2(s.ostKon != null ? s.ostKon : smenaHisob(s).kassa) : '', 'n'], ['Количество чеков', s => smenaHisob(s).soni, 'n'],
        ['Статус', s => s.yopildi ? 'закрыта' : 'открыта']], L, { ikki: s => smenaOyna(s) });
      [...t.tBodies[0].rows].forEach((tr, i) => { if (L[i]) tr.dataset.t = 'smena-' + L[i].n; });
      tw.appendChild(t); m.bd.appendChild(h('div', 'mut', 'Smenani ochish uchun qatorni ikki marta bosing.', 'font-size:14px'));
    }

    // ---------- pul operatsiyalari ----------
    const VIDLAR = ['Наличные', 'UzCard', 'HUMO', 'Банковский перевод', 'Единый QR'];
    function pulQosh(o) { const s = smena(); K().pul.push(Object.assign({ id: 'pl' + Date.now() % 1e7 + K().pul.length, filial: F(), smena: s.n, sana: D().bugun, vaqt: vaqt(), kim: user(), sinx: false }, o)); saqla(); }
    function postOplOyna() {
      const m = oyna('Оплата поставщикам', 1700, 820, { tugmalar: [['Новая оплата', () => yangi(), 'pr'], ['Закрыть', () => m.yop()]] });
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && p.tur === 'post').slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Поставщик', p => esc((D().postavshiklar.find(x => x.id === p.post) || {}).nom)], ['Договор', p => esc(p.dogovor || '')], ['Вид оплаты', p => esc(p.vid)],
          ['Сумма', p => nf2(p.summa), 'n'], ['Описание', p => esc(p.opis)], ['Пользователь', p => esc(p.kim)], ['Смена', p => p.smena, 'n']], L)); };
      ch();
      function yangi() {
        if (smenaYoq()) return;
        const n = oyna('Новая оплата', 900, 560, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => n.yop()]] });
        const post = sel([['', '— выберите —'], ...D().postavshiklar.map(p => [p.id, p.nom])], '', { t: 'opl-post', w: 460 });
        const dog = sel([['', '—']], '', { t: 'opl-dog', w: 460 }), vid = sel(VIDLAR, 'Наличные', { t: 'opl-vid', w: 460 }), sm = inp('', { t: 'opl-sum', w: 240 }), op = inp('', { t: 'opl-opis', w: 460 });
        post.onchange = () => { const p = D().postavshiklar.find(x => x.id === post.value); dog.innerHTML = '<option value="">—</option>' + ((p && p.shartnomalar) || []).map(d => `<option>${esc(d.nom)} ${esc(d.raqam)}</option>`).join(''); if (p && p.shartnomalar.length) dog.selectedIndex = 1; };
        n.bd.append(qator('Поставщик', post), qator('Договор', dog), qator('Вид оплаты', vid), qator('Сумма', sm), qator('Описание', op));
        function saq() { if (!post.value) return xato('Выберите поставщика.'); const s = num(sm.value); if (s <= 0) return xato('Укажите сумму.');
          pulQosh({ tur: 'post', post: post.value, dogovor: dog.value, vid: vid.value, summa: s, opis: op.value }); n.yop(); ch(); toast(`Yetkazib beruvchiga to'lov yozildi: ${nf(s)} (${vid.value}).`); }
        [sm, op].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      }
    }
    function pulOqimOyna() {
      const m = oyna('Денежный поток', 1700, 820, { tugmalar: [['Приход', () => yangi('prixod'), 'pr'], ['Расход', () => yangi('rasxod'), 'pr'], ['Закрыть', () => m.yop()]] });
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && (p.tur === 'prixod' || p.tur === 'rasxod')).slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Тип', p => p.tur === 'prixod' ? 'Приход' : 'Расход'], ['Тип операции', p => esc(p.tip)], ['Вид оплаты', p => esc(p.vid)], ['Сумма', p => nf2(p.summa), 'n'], ['Описание', p => esc(p.opis)], ['Пользователь', p => esc(p.kim)]], L,
          { cls: p => p.tur === 'rasxod' ? 'pk' : '' })); };
      ch();
      function yangi(tur) {
        if (smenaYoq()) return;
        const n = oyna(tur === 'prixod' ? 'Приход' : 'Расход', 900, 520, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => n.yop()]] });
        const vid = sel(VIDLAR, 'Наличные', { t: 'dp-vid', w: 460 }), tip = sel(tur === 'prixod' ? ['Прочие приходы', 'Возврат подотчета'] : ['Прочие расходы', 'Хозяйственные расходы', 'Зарплата', 'Аренда'], null, { t: 'dp-tip', w: 460 }),
          sm = inp('', { t: 'dp-sum', w: 240 }), op = inp('', { t: 'dp-opis', w: 460 });
        n.bd.append(qator('Дата', h('span', '', sanaRu(D().bugun))), qator('Вид оплаты', vid), qator('Тип операции', tip), qator('Сумма', sm), qator('Описание', op));
        function saq() { const s = num(sm.value); if (s <= 0) return xato('Укажите сумму.'); pulQosh({ tur, vid: vid.value, tip: tip.value, summa: s, opis: op.value }); n.yop(); ch(); toast(`${tur === 'prixod' ? 'Kirim' : 'Chiqim'} yozildi: ${nf(s)} (${vid.value}).`); }
        [sm, op].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      }
    }
    function kreditTolOyna() {
      const m = oyna('Платежи по кредиту', 1700, 820, { tugmalar: [['Добавить', () => yangi(), 'pr'], ['Закрыть', () => m.yop()]] });
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && p.tur === 'kredit').slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Клиент', p => esc(klient(p.klient).fio)], ['Вид оплаты', p => esc(p.vid)], ['Сумма', p => nf2(p.summa), 'n'], ['Описание', p => esc(p.opis)], ['Пользователь', p => esc(p.kim)]], L)); };
      ch();
      function yangi() {
        if (smenaYoq()) return;
        const n = oyna('Новый платеж по долгу', 900, 560, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => n.yop()]] });
        const kq = inp('', { t: 'np-klient-q', w: 300 }); kq.placeholder = 'Телефон или карта';
        const kl = sel([['', '— клиент —'], ...(D().klientlar || []).map(c => [c.id, `${c.fio} (${c.tel})`])], '', { t: 'np-klient', w: 460 });
        kq.oninput = () => { const L = klientTop(kq.value); if (L[0]) { kl.value = L[0].id; inf(); } };
        const inf = () => { const c = klient(kl.value); bal.innerHTML = c.id ? `Долг клиента: <b class="${c.qarz ? 'red' : 'grn'}">${nf(c.qarz)}</b>` : ''; };
        kl.onchange = inf; const bal = h('div', '');
        const vid = sel(VIDLAR, 'Наличные', { t: 'np-vid', w: 460 }), sm = inp('', { t: 'np-sum', w: 240 }), op = inp('', { t: 'np-opis', w: 460 });
        n.bd.append(qator('Поиск клиента', kq), qator('Клиент', kl), bal, qator('Вид оплаты', vid), qator('Сумма', sm), qator('Описание', op));
        function saq() { const c = klient(kl.value); if (!c.id) return xato('Выберите клиента.'); const s = num(sm.value); if (s <= 0) return xato('Укажите сумму.'); if (s > c.qarz) return xato(`Сумма больше долга клиента (${nf(c.qarz)}).`);
          pulQosh({ tur: 'kredit', klient: c.id, vid: vid.value, summa: s, opis: op.value }); c.qarz -= s; c.tarix = c.tarix || []; c.tarix.push(`${sanaRu(D().bugun)} ${vaqt()} — оплата долга −${nf(s)} (${vid.value})`); saqla(); n.yop(); ch(); toast(`Qarz to'lovi qabul qilindi: ${c.fio} — ${nf(s)}. Qoldiq qarz: ${nf(c.qarz)}.`); }
        [kq, sm, op].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && i !== kq) saq(); }));
      }
    }

    // ---------- filiallar bo'yicha qidiruv va ko'chirish ----------
    function filialQidir(q0) {
      const m = oyna('Поиск по филиалам', 2000, 860, { tugmalar: [['Закрыть', () => m.yop()]] });
      const q = inp(q0 || '', { t: 'fq', w: 600 }); q.placeholder = 'Наименование';
      const r = h('div', 'rr'); r.append(h('label', '', 'Наименование', 'width:140px'), q, tugma('Поиск', () => ch(), 'pr')); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const s = q.value.trim().toLowerCase(); tw.innerHTML = ''; if (s.length < 2) { tw.appendChild(h('div', 'mut', 'Введите минимум 2 символа.', 'padding:10px')); return; }
        const fl = D().filiallar.filter(f => (f.tur === 'ТТ' || f.tur === 'С') && f.qidiruv);
        const rows = [];
        D().tovarlar.filter(t => t.nom.toLowerCase().includes(s) || lat(t.nom).includes(lat(s))).forEach(t => fl.forEach(f => {
          const ps = D().partiyalar.filter(p => p.filial === f.id && p.tovar === t.id && p.dona > 0); const d = ps.reduce((a, p) => a + p.dona, 0);
          if (d > 0) rows.push({ t, f, d, narx: Math.max(...ps.map(p => p.chakana)), muddat: ps.map(p => p.muddat).sort()[0] }); }));
        const tb = jadval([['Наименование', x => esc(x.t.nom)], ['Страна', x => esc(x.t.mamlakat || '')], ['Филиал', x => esc(x.f.nom)], ['Телефон', x => esc(x.f.rek ? x.f.rek.tel || '' : '+998 71 200-0' + String(x.f.kod || '').slice(-2) + '-0' + String(x.f.kod || '').slice(-1))],
          ['Кол-во', x => fq(x.d, x.t.qadoq)], ['Цена', x => nf(x.narx), 'n'], ['Срок годности', x => sanaRu(x.muddat)], ['Адрес', x => esc(x.f.rek ? x.f.rek.manzil || '' : 'г. Ташкент')], ['Производитель', x => esc(x.t.ich)]], rows);
        [...tb.tBodies[0].rows].forEach((tr, i) => { if (rows[i]) tr.dataset.t = 'fq-' + rows[i].f.nom; }); tw.appendChild(tb);
        if (!rows.length) tw.appendChild(h('div', 'mut', 'Ничего не найдено.', 'padding:10px'));
      }
      q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ch(); });
      ch(); setTimeout(() => q.focus(), 30);
    }
    function peremOyna() {
      const j = joriy(); if (j.vozvrat) return;
      if (smenaYoq()) return;
      if (!j.qatorlar.length) return xato('Добавьте товары для перемещения в чек.');
      const m = oyna('Выберите филиал назначения', 820, 340, { tugmalar: [['OK', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      const f = sel([['', '— филиал —'], ...D().filiallar.filter(x => x.id !== F() && x.tur === 'ТТ').map(x => [x.id, x.nom])], '', { t: 'perem-fil', w: 420 });
      m.bd.append(qator('Филиал', f), h('div', 'mut', 'Товары: ' + j.qatorlar.map(q => `${esc(TV(q.tovar).nom)} — ${fq(q.dona, TV(q.tovar).qadoq)}`).join('; ')));
      function saq() {
        if (!f.value) return xato('Выберите филиал назначения.');
        const p = { n: (K().peremlar.length ? Math.max(...K().peremlar.map(x => x.n)) : 0) + 1, dan: F(), ga: f.value, sana: D().bugun, vaqt: vaqt(), kim: user(), qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona })), sinx: false };
        K().peremlar.push(p); p.qatorlar.forEach(q => { const x = snap().t[q.tovar]; if (x) x.dona = Math.max(0, x.dona - q.dona); });
        K().joriy = null; ui.cur = -1; m.yop(); saqla(); chiz();
        info(`Перемещение № ${p.n} создано: ${esc(FIL(p.ga).nom)}.<br><span class="mut">Admin qismiga va qabul qiluvchi filialga sinxronizatsiyadan keyin boradi.</span>`);
      }
    }
    function peremRoyxat() {
      const m = oyna('Перемещение', 1500, 760, { tugmalar: [['Закрыть', () => m.yop()]] });
      const L = K().peremlar.filter(p => p.dan === F()).slice().reverse();
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      tw.appendChild(jadval([['Номер', p => p.n, 'n'], ['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Получатель', p => esc(FIL(p.ga).nom)], ['Товары', p => p.qatorlar.map(q => `${esc(TV(q.tovar).nom)} — ${fq(q.dona, TV(q.tovar).qadoq)}`).join('; ')],
        ['Пользователь', p => esc(p.kim)], ['Статус', p => p.sinx ? 'Отправлено' + (p.admin ? ' (док. №' + p.admin + ')' : '') : 'Ожидает синхронизации']], L));
      if (!L.length) m.bd.appendChild(h('div', 'mut', 'Перемещений нет. Создаются кнопкой «Перемещение» на левой панели.'));
    }

    // ---------- hisobotlar ----------
    function ballOyna() {
      const m = oyna('Система баллов', 1700, 860, { tugmalar: [['Закрыть', () => m.yop()]] });
      const tabs = h('div', 'tabs2', '<span class="on" data-t="tab-aktiv">Активный</span><span data-t="tab-moi">Мои балы</span>'); m.bd.appendChild(tabs);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const akt = () => { tw.innerHTML = ''; const L = (K().ball || []).filter(b => !b.filial || b.filial === F());
        tw.appendChild(jadval([['Наименование', b => esc(TV(b.tovar).nom)], ['Производитель', b => esc(TV(b.tovar).ich)], ['Тип', b => b.tur], ['Балл', b => b.tur === 'Процент' ? b.qiymat + ' %' : nf(b.qiymat), 'n'], ['Дата с', b => sanaRu(b.dan)], ['по', b => sanaRu(b.gacha)]], L)); };
      const moi = () => { tw.innerHTML = ''; const rows = [];
        K().cheklar.filter(c => c.filial === F() && c.kassir === user() && c.holat === 'Закрыто' && c.tip === 'Продажа').forEach(c => c.qatorlar.forEach(q => { const b = ballOf(q.tovar); if (b) rows.push({ c, q, b, ball: b.tur === 'Процент' ? Math.round(qatorSum(q, TV(q.tovar)) * b.qiymat / 100) : b.qiymat * qadoqSoni(q) }); }));
        const jm = rows.reduce((a, x) => a + x.ball, 0);
        const t = jadval([['Чек номер', x => x.c.n, 'n'], ['Чек дата', x => sanaRu(x.c.sana) + ' ' + x.c.vaqt], ['Наименование', x => esc(TV(x.q.tovar).nom)], ['Количество', x => fq(x.q.dona, TV(x.q.tovar).qadoq)], ['Сумма розничная', x => nf(qatorSum(x.q, TV(x.q.tovar))), 'n'],
          ['Тип', x => x.b.tur], ['Балл', x => nf(x.ball), 'n']], rows, { jami: ['', '', '', '', '', 'ИТОГО', nf(jm)] });
        tw.appendChild(t); tw.dataset.jami = jm; };
      tabs.children[0].onclick = () => { tabs.children[0].classList.add('on'); tabs.children[1].classList.remove('on'); akt(); };
      tabs.children[1].onclick = () => { tabs.children[1].classList.add('on'); tabs.children[0].classList.remove('on'); moi(); };
      akt();
    }
    function kassirSotuv() {
      const m = oyna('Продажа по кассирам', 1700, 860, { tugmalar: [['Экспорт', yoq('Экспорт')], ['Закрыть', () => m.yop()]] });
      const d1 = inp(D().bugun, { tur: 'date', t: 'pk-d1', w: 190 }), d2 = inp(D().bugun, { tur: 'date', t: 'pk-d2', w: 190 }), ks = sel([['', 'Все'], ...D().xodimlar.map(x => [x, x])], user(), { t: 'pk-kassir', w: 200 });
      const bar = h('div', 'rr'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, h('span', '', 'Кассир'), ks, tugma('Обновить', () => ch(), 'pr')); m.bd.appendChild(bar);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const L = K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто' && c.sana >= d1.value && c.sana <= d2.value && (!ks.value || c.kassir === ks.value));
        const by = {}; L.forEach(c => { const k = c.sana + '|' + c.kassir; const x = by[k] = by[k] || { sana: c.sana, kassir: c.kassir, n: 0, sot: 0, voz: 0, nal: 0, kart: 0 }; x.n++;
          const s = c.jami - (c.klientCheg || 0); if (c.tip === 'Возврат') x.voz += s; else { x.sot += s; x.nal += (c.tolov || {}).nal || 0; x.kart += (c.tolov || {}).karta || 0; } });
        const rows = Object.values(by).sort((a, b) => a.sana.localeCompare(b.sana));
        tw.innerHTML = ''; const t = jadval([['Дата', x => sanaRu(x.sana)], ['Кассир', x => esc(x.kassir)], ['Чеков', x => x.n, 'n'], ['Продажа', x => nf2(x.sot), 'n'], ['Наличные', x => nf2(x.nal), 'n'], ['Карта', x => nf2(x.kart), 'n'], ['Возврат', x => nf2(-x.voz), 'n'], ['Итого', x => nf2(x.sot - x.voz), 'n']], rows,
          { jami: ['', 'ИТОГО', rows.reduce((a, x) => a + x.n, 0), nf2(rows.reduce((a, x) => a + x.sot, 0)), '', '', nf2(-rows.reduce((a, x) => a + x.voz, 0)), nf2(rows.reduce((a, x) => a + x.sot - x.voz, 0))] });
        tw.appendChild(t);
      }
      [d1, d2, ks].forEach(i => i.onchange = ch); ch();
    }
    function markTarix() {
      const m = oyna('История маркировки', 2000, 800, { tugmalar: [['Закрыть', () => m.yop()]] });
      const q = inp('', { t: 'mt-q', w: 640 }); q.placeholder = 'Код маркировки';
      const r = h('div', 'rr'); r.append(h('label', '', 'Маркировка', 'width:140px'), q, tugma('Поиск', () => ch(), 'pr')); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const s = q.value.trim(); const rows = [];
        K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто').forEach(c => c.qatorlar.forEach(x => (x.kodlar || []).forEach(k => { if (!s || k.includes(s)) rows.push({ c, x, k }); })));
        tw.innerHTML = ''; const t = jadval([['Чек', y => y.c.n, 'n'], ['Статус', () => 'Закрыто'], ['Дата', y => sanaRu(y.c.sana) + ' ' + y.c.vaqt], ['Кассир', y => esc(y.c.kassir)], ['Наименование', y => esc(TV(y.x.tovar).nom)],
          ['Маркировка', y => esc(y.k)], ['Цена', y => nf(y.x.narx), 'n'], ['Количество', () => '1 уп']], rows.reverse());
        [...t.tBodies[0].rows].forEach((tr, i) => { if (rows[i]) tr.dataset.t = 'mt-' + rows[i].c.n; }); tw.appendChild(t);
        if (!rows.length) tw.appendChild(h('div', 'mut', 'Ничего не найдено.', 'padding:10px'));
      }
      q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ch(); }); ch();
    }
    function sozlamalar() {
      const m = oyna('Настройки', 900, 520, { tugmalar: [['Закрыть', () => m.yop()]] });
      [['Торговая точка', FIL().nom], ['Пользователь', user()], ['Версия', '2.0.2.6 (simulyatsiya)'], ['Виртуальная касса (ОФД)', K().virtual[F()] ? 'Подключена' : 'Не подключена'],
        ['Обязательное сканирование маркировки', snap().majMark ? 'Да' : 'Нет'], ['Последняя синхронизация', K().oxirgiSinx[F()] || '—'], ['Аналог панели', K().analogPanel !== false ? 'Показан' : 'Скрыт']]
        .forEach(([a, b]) => m.bd.appendChild(h('div', 'rr', `<label style="width:380px">${esc(a)}</label><b>${esc(b)}</b>`)));
      m.bd.appendChild(h('div', 'mut', 'Sozlamalar Admin qismidan sinxronizatsiya bilan keladi.', 'font-size:14px'));
    }

    // ================= menyu va tugmalar =================
    const mx = el => KassaReal.build ? R.box(el) : { x: 0, y: 0, h: 0 };
    const tagida = el => { const b = mx(el); return [b.x, 55]; };
    const MENU = {
      'Чеки': el => dd(...tagida(el), [['Чеки', () => cheklarOyna()], ['Отложенные чеки', () => cheklarOyna('otl')]]),
      'Смена': el => dd(...tagida(el), [['Смена', () => smenaOyna()], ['История кассовых смен', smenaTarix]]),
      'Денежные операции': el => dd(...tagida(el), [['Клиенты', null, { g: 1 }], ['Платежи по кредиту', kreditTolOyna], ['Проверка баланса', () => klientOyna('balans')], ['Поставщики', null, { g: 1 }], ['Оплата поставщикам', postOplOyna],
        ['Приход/Расход', null, { g: 1 }], ['Денежный поток', pulOqimOyna]]),
      'Поиск по филиалам': () => filialQidir(ui.sel ? TV(ui.sel).nom : ''),
      'Отчеты': el => dd(...tagida(el), [['Мотивация', yoq('Мотивация'), { off: 1 }], ['Система баллов', ballOyna], ['Движение товара', yoq('Движение товара'), { off: 1 }], ['Детализация', yoq('Детализация'), { off: 1 }],
        ['Продажа по кассирам', kassirSotuv], ['История маркировки', markTarix], ['Рецепты DMED', yoq('Рецепты DMED'), { off: 1 }]]),
      'Отказ': el => dd(...tagida(el), [['Добавить', () => otkazOyna(ui.sel)], ['Список', otkazRoyxat], ['Автоотказ', () => { K().autoOtkaz = !K().autoOtkaz; saqla(); toast('Автоотказ: ' + (K().autoOtkaz ? 'yoqildi' : 'o\'chirildi')); }, { ck: !!K().autoOtkaz }]]),
      'Перемещение': peremRoyxat,
      'Настройки': sozlamalar,
      'Удаленный доступ(бета)': yoq('Удаленный доступ'),
    };
    Object.entries(MENU).forEach(([t, fn]) => { const el = menu(t); if (el) el.onclick = e => { e.stopPropagation(); if (!user()) return; fn(el); }; });
    if (syncSpan) syncSpan.onclick = e => { e.stopPropagation(); opt.sinxOyna && opt.sinxOyna(); };
    if (userSpan) userSpan.onclick = e => { e.stopPropagation(); toast(`Foydalanuvchi: ${user()} · ${FIL().nom}`); };
    if (exitSpan) exitSpan.onclick = e => { e.stopPropagation(); sorov('Выход', 'Выйти из программы?', () => { K().user = null; saqla(); stack.slice().reverse().forEach(o => o.yop()); loginChiz(); }); };
    const LBM = ['nal', 'karta', 'HUMO', 'oplata', 'QR', 'otl', 'pred', 'uds', 'perem', 'strah'];
    R.payBtns.forEach((b, i) => { b.dataset.t = 'lp-' + LBM[i]; b.onclick = e => { e.stopPropagation(); lpBos(LBM[i]); }; });
    function lpBos(k) {
      if (k === 'nal') return tolovOyna('nal');
      if (k === 'karta') return joriy().vozvrat ? tolovOyna('karta') : tolovOyna('karta');
      if (k === 'HUMO') return tolovOyna('HUMO');
      if (k === 'QR') return tolovOyna('QR');
      if (k === 'oplata') return tolovOyna('');
      if (k === 'otl') return otlozhit();
      if (k === 'perem') return peremOyna();
      return yoq({ pred: 'Пред. список', uds: 'UDS', strah: 'Страхование' }[k])();
    }
    const skEl = R.lp.querySelector('.sk'); skEl.dataset.t = 'lp-skidka';
    skEl.onclick = e => { e.stopPropagation(); const b = R.box(skEl); dd(b.x + b.w, b.y, [['Скидка на позицию', () => chegOyna('pos')], ['Скидка на чек', () => chegOyna('chek')]]); };
    R.app.querySelector('.dmed').onclick = e => { e.stopPropagation(); yoq('DMED')(); };
    Object.entries(R.tbIcons).forEach(([n, e]) => { e.dataset.t = 'tb-' + n; e.onclick = ev => { ev.stopPropagation();
      if (n === 'bystry') { ui.tez = !ui.tez; e.classList.toggle('on', ui.tez); listChiz(); toast(ui.tez ? 'Tezkor ro\'yxat («Быстрый продукт»): faqat belgilangan dorilar. Qo\'shish/olish — dori ustida o\'ng tugma.' : 'To\'liq ro\'yxat.'); return; }
      if (n === 'obnovit') { listChiz(); toast('Ro\'yxat yangilandi (kassa nusxasidan). Admin\'dagi o\'zgarishlar uchun — sinxronizatsiya.'); return; }
      if (n === 'analoggr') { if (ui.sel) { K().analogPanel = true; saqla(); panelKorsat(); anChiz(); } return; }
      yoq('Asboblar paneli: ' + n)(); }; });
    R.tog.dataset.t = 'tb-analogpanel';
    R.tog.onclick = e => { e.stopPropagation(); K().analogPanel = K().analogPanel === false; saqla(); panelKorsat(); toast(K().analogPanel ? '«Аналог» paneli ochildi.' : '«Аналог» paneli yopildi.'); };

    // ================= klaviatura =================
    KS.klaviatura = e => {
      if (!user() || loginEl) return;
      const tgt = e.target, inInput = tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT') && tgt !== qi;
      if (e.key === 'Escape') { if (ddEl) return ddYop(); if (stack.length) { stack[stack.length - 1].yop(); return; } qi.focus(); qi.select(); e.preventDefault(); return; }
      if (inInput || stack.length) return;
      const FK = { F9: 'nal', F10: 'HUMO', F11: 'karta', F12: 'oplata', F7: 'otl' };
      if (FK[e.key]) { e.preventDefault(); lpBos(FK[e.key]); return; }
      if (e.key === 'Insert') { e.preventDefault(); otkazOyna(ui.sel); return; }
      if (tgt === qi) return;
      if (e.key === 'Delete' && ui.cur >= 0) { const j = joriy(); j.qatorlar.splice(ui.cur, 1); ui.cur = Math.min(ui.cur, j.qatorlar.length - 1); if (!j.qatorlar.length && j.vozvrat) { K().joriy = null; } qayta(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); siljit(e.key === 'ArrowDown' ? 1 : -1); return; }
      if (e.key === 'Enter' && ui.sel) { e.preventDefault(); if (e.ctrlKey) hammasi(ui.sel); else qoshOyna(ui.sel); return; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { qi.focus(); }
    };

    // ================= umumiy chizish =================
    function chiz() {
      R.app.querySelector('.tb span').textContent = `OSON KASSA - 2.0.2.6 - [progress | ${FIL().nom} | AB]`;
      if (userSpan) userSpan.querySelector('span').lastChild.textContent = user() || '—';
      if (syncSpan) { const t = K().oxirgiSinx[F()]; const min = t ? Math.max(0, Math.round((Date.now() - new Date(t.replace(' ', 'T')).getTime()) / 60000)) : 0;
        syncSpan.querySelector('span').lastChild.textContent = t ? (t.slice(0, 10) === D().bugun ? t.slice(11, 16) : sanaRu(t.slice(0, 10))) : '—'; syncSpan.title = 'Oxirgi sinxronizatsiya: ' + (t || '—'); }
      panelKorsat(); listChiz(); anChiz(); ckChiz(); loginChiz();
    }
    KS.chiz = chiz;
    KS.yopHammasi = () => { ddYop(); stack.slice().reverse().forEach(o => o.yop()); };
    KS.api = { tolovOyna, cheklarOyna, smenaOyna, filialQidir, otkazOyna, kodSkan, klientOyna };
    app.addEventListener('click', () => ddYop());
    chiz();
    return KS;
  }
  window.KassaSim = { build, W, H };
})();
