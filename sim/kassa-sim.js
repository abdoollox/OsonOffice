// O'quvchi uchun TO'LIQ bosiladigan Oson Kassa (2.0.2.16 ko'rinishida; 16.12 gacha 2.0.2.6). Asosiy ekran — motion-video/assets/kassa-real.js (video nusxasi),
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
  .kr .srch input { border:none; outline:none; font:inherit; font-size:21px; width:330px; color:#1E1E1E; background:transparent; } .kr .srch input::placeholder { color:#969696; }
  .kr .mn span.clk { cursor:pointer; z-index:0; } .kr .mn span.clk:hover::before, .kr .mn span.clk.op::before { content:""; position:absolute; left:-10px; right:-10px; top:-6px; height:32px; background:#E3E3E3; z-index:-1; }   /* haqiqiy: ustida/ochiq — #E3E3E3 quti, matn rangi o'zgarmaydi */
  .kr .lp .b { cursor:pointer; } .kr .lp .b:hover, .kr .lp .sk:hover { background:#CFCFCF; } .kr .lp .sk { cursor:pointer; }
  .kr .tic { cursor:pointer; } .kr .tic.on { outline:2px solid #1F6DCB; outline-offset:-2px; background:#C9E2FA; }
  .kr .tab b { cursor:pointer; }
  .ks-sh { position:absolute; inset:0; background:rgba(40,40,40,.18); }
  /* oynalar — haqiqiy kassa 2.0.2.16 (DevExpress «Default» mavzusi, 19.12.2026 o'lchangan): fon #F2F2F2, sarlavha #474747 + Oson belgisi + oq qalin matn, ✕ ingichka;
     tugma oq, #B4B4B4 chegara, ikonka chapda, matn markazda; o'chiq — kulrang; yorliq tanlangani #F2F2F2, qolgani #DEDEDE; o'qish uchun maydon #F2F2F2 + #D2D2D2 chegara */
  .kw { position:absolute; background:#F2F2F2; border:1px solid #8C8C8C; box-shadow:0 4px 18px rgba(0,0,0,.3); font-size:16px; display:flex; flex-direction:column; color:#1E1E1E; }
  .kw .ttl { height:30px; background:#474747; color:#fff; font-weight:700; font-size:17px; display:flex; align-items:center; gap:6px; padding:0 0 0 7px; flex:none; }
  .kw .ttl img.lg16 { width:16px; height:16px; } .kw .ttl .mx { margin-left:auto; width:42px; text-align:center; font-weight:400; font-size:15px; } .kw .ttl .mx + .x { margin-left:0; }
  .kw .ttl .x { margin-left:auto; cursor:pointer; font-weight:400; font-size:14px; width:42px; height:30px; display:grid; place-items:center; } .kw .ttl .x:hover { background:#E81123; }
  .kw .bd { flex:1; padding:6px 8px; overflow:auto; display:flex; flex-direction:column; gap:6px; min-height:0; }
  .kw .ft { flex:none; padding:6px 8px; display:flex; gap:8px; justify-content:flex-end; background:#F2F2F2; }
  .kw .rr { display:flex; align-items:center; gap:10px; }
  .kw .rr > label { width:220px; flex:none; color:#333; }
  .kw input, .kw select, .kw textarea { font:inherit; font-size:16px; height:26px; border:1px solid #B4B4B4; padding:0 5px; background:#fff; color:#1E1E1E; box-sizing:border-box; }
  .kw input:focus, .kw select:focus, .kw textarea:focus { outline:none; border-color:#1F6DCB; } .kw input[readonly] { background:#F2F2F2; border-color:#D2D2D2; } .kw input:disabled, .kw select:disabled { background:#F2F2F2; border-color:#D2D2D2; color:#A0A0A0; }
  .kw input[type=checkbox] { width:16px; height:16px; margin:0; accent-color:#1F6DCB; }
  .kw select { appearance:none; background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 0h8L4 4z' fill='%23666'/%3E%3C/svg%3E") right 8px center no-repeat; padding-right:22px; }
  .kw input[type=date]::-webkit-calendar-picker-indicator { background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 0h8L4 4z' fill='%23666'/%3E%3C/svg%3E") center no-repeat; width:10px; height:10px; padding:0; margin-left:4px; }
  .kw textarea { height:64px; padding:4px 6px; resize:none; }
  .kw .btn { height:26px; background:#fff; border:1px solid #B4B4B4; padding:0 12px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px; white-space:nowrap; user-select:none; position:relative; }
  .kw .btn > img.bi { position:absolute; left:4px; top:4px; width:16px; height:16px; } .kw .btn.bik { padding-left:28px; }
  .kw .btn:hover { background:#D9EBFC; border-color:#8DB8E8; } .kw .btn.pr { outline:1px dotted #444; outline-offset:-4px; } .kw .btn.off { color:#A0A0A0; } .kw .btn.off > img.bi { filter:grayscale(1); opacity:.55; }
  .kw .tw { border:1px solid #B4B4B4; overflow:auto; background:#fff; min-height:60px; }
  .kw table.kt { border-collapse:collapse; font-size:16px; width:100%; }
  .kw table.kt th { position:sticky; top:0; background:#F2F2F2; font-weight:400; text-align:left; padding:5px 6px; border-right:1px solid #D2D2D2; border-bottom:1px solid #D2D2D2; white-space:nowrap; color:#3C3C3C; z-index:1; }
  .kw table.kt td { padding:0 6px; height:28px; border-right:1px solid #E4E4E4; border-bottom:1px solid #E4E4E4; white-space:nowrap; max-width:420px; overflow:hidden; text-overflow:ellipsis; }
  .kw table.kt td.n { text-align:right; }
  .kw table.kt tr { cursor:default; } .kw table.kt tbody tr:hover td { background:#EEF4FC; }
  .kw table.kt tr.pk td { background:#F7B3C2; } .kw table.kt tr.otl td { background:#B9E6B0; } .kw table.kt tr.yl td { background:#FFF7B0; }
  .kw table.kt tr.sel td { background:#1F6DCB; color:#fff; }
  .kw table.kt tr.jm td { font-weight:700; background:#fff; border-top:1px solid #D2D2D2; border-right:none; height:34px; position:sticky; bottom:0; }   /* jami — haqiqiysidek jadval tagida */
  .kw table.kt.jmli { height:100%; } .kw table.kt tr.fill td { height:auto; border:none; padding:0; } .kw table.kt tbody tr.fill:hover td { background:none; }
  .kw table.kt tr.chk td { color:#1E8E3E; }
  .kw.full { border:none; box-shadow:none; }
  .kw .bar { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .kw .bar .btn { height:24px; min-width:118px; }
  .kw label.cbl { display:inline-flex; align-items:center; gap:6px; cursor:pointer; }
  .kr .tab2 { position:absolute; top:3px; height:28px; padding:0 8px; background:#E9E9E9; border:1px solid #C8C8C8; border-bottom:none; font-weight:400; font-size:17px; display:flex; align-items:center; gap:10px; cursor:pointer; }
  .kw .yel { background:#FFF200; font-weight:400; font-size:30px; text-align:right; padding:4px 12px; }
  .kw .box { background:#EDEDED; border:1px solid #D4D4D4; padding:8px 10px; display:flex; flex-direction:column; gap:8px; }
  .kw .box > b { font-size:15px; }
  .kw .big { height:42px; font-size:24px; text-align:right; }
  .kw .red { color:#E2231A; } .kw .grn { color:#1E8E3E; } .kw .mut { color:#777; }
  .kw .tabs2 { display:flex; gap:0; border-bottom:1px solid #B4B4B4; flex:none; } .kw .tabs2 span { padding:4px 10px; border:1px solid #B4B4B4; border-bottom:none; background:#DEDEDE; cursor:pointer; margin:4px -1px -1px 0; color:#3C3C3C; }
  .kw .tabs2 span.on { background:#F2F2F2; margin-top:1px; padding-top:7px; position:relative; z-index:1; border-bottom:1px solid #F2F2F2; }
  .kw .ik { width:46px; height:46px; border-radius:50%; display:grid; place-items:center; font-size:28px; font-weight:700; color:#fff; flex:none; }
  .kw pre.rcp { font-family:Consolas, 'Courier New', monospace; font-size:16px; background:#FFFEF5; border:1px dashed #BBB; padding:10px 14px; margin:0; white-space:pre; }
  /* ochiladigan menyu — haqiqiy kassa 2.0.2.16 (19.12.2026, ekrandan o'lchangan): oq fon, #B4B4B4 chegara, atrofida yumshoq soya, qator 30 px, ikonka 16 px (chapdan 7 px),
     matn chapdan 36 px, ajratgich 1 px #D2D2D2 (chapdan 32 px), ustida turganda #BFE0FF, ichki menyu ota menyuning o'ng chegarasidan ochiladi */
  .kdd { position:absolute; background:#fff; border:1px solid #B4B4B4; box-shadow:0 1px 6px rgba(0,0,0,.2); font-size:16px; padding:1px 0; color:#1E1E1E; }
  .kdd div { height:30px; padding:0 30px 0 36px; cursor:pointer; white-space:nowrap; position:relative; display:flex; align-items:center; } .kdd div:hover { background:#BFE0FF; }
  .kdd div.sep { height:1px; padding:0; margin:1px 2px 1px 32px; background:#D2D2D2; cursor:default; } .kdd div.sep:hover { background:#D2D2D2; }
  .kdd div.g { font-weight:700; color:#666; cursor:default; padding-left:12px; font-size:15px; } .kdd div.g:hover { background:none; }
  .kdd div.off { color:#9A9A9A; } .kdd div.off img.mi { opacity:.45; }
  .kdd div img.mi { position:absolute; left:7px; top:7px; width:16px; height:16px; }
  .kdd div .ck { position:absolute; left:9px; }
  .kdd div .ar { position:absolute; right:9px; font-size:7px; color:#000; } .kdd div.ar-on { padding-right:44px; } .kdd div.on { background:#BFE0FF; }
  .kr .tb { background:#474747; }   /* sarlavha — haqiqiy 2.0.2.16: #474747, oq matn */
  .kr .mn span.blink { animation:ksBlink 1s steps(1) infinite; }
  @keyframes ksBlink { 0% { background:#0000FF; color:#fff; } 50% { background:transparent; color:inherit; } }
  .ks-desk { position:absolute; inset:0; z-index:300; background:radial-gradient(ellipse at 60% 40%, #2C6CB5, #123460 75%); }
  .kw.lg { background:#F0F0F0; } .kw.lg .ttl { height:32px; } .kw.lg .ttl .x { cursor:default; } .kw.lg .ttl .x:hover { background:none; }
  .kw.lg .sep { height:1px; background:#C8C8C8; margin:0 10px; flex:none; }
  .kw .smbar { display:flex; gap:5px; flex:none; padding:0; margin:-4px -6px 0; } .kw .smbar .btn { height:24px; width:120px; }
  .kw .smbox { border:1px solid #B4B4B4; border-top:none; padding:4px; display:flex; flex-direction:column; gap:4px; flex:1; min-height:0; background:#F2F2F2; margin-top:-6px; }
  .kw .cb0 { display:inline-block; width:15px; height:15px; border:1px solid #B4B4B4; background:#fff; vertical-align:middle; } .kw td.c { text-align:center; }
  .kw .smf { display:grid; grid-template-columns:1fr 1fr; gap:4px 14px; }
  .kw .smf .rr > label { width:146px; color:#3C3C3C; } .kw .smf .rr > span { flex:1; height:26px; border:1px solid #D2D2D2; background:#F2F2F2; display:flex; align-items:center; padding:0 5px; }
  .kw .smf .rr > span.n { justify-content:flex-end; } .kw .smf .rr > span i.cmb { margin-left:auto; font-style:normal; font-size:9px; color:#555; }`;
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
    // Admin sozlamalari (loginlar, ruxsatlar, mijozlar, Аналог/Замена, analog/referent sozlamasi, cheklovlar, filiallar va ularning qoldig'i, pul oqimi turlari) —
    // faqat oxirgi sinxronizatsiyadagi nusxadan (sim-ombor.js admSnap). Admin'da o'zgarsa kassaga «Синхронизация» dan keyin keladi.
    const adm = () => { const s = snap(); if (!s.adm && K().snap[F()] && SIM.admSnap) s.adm = SIM.admSnap(D(), F()); return s.adm || {}; };
    const user = () => K().user;
    const saqla = () => SIM.saqla();
    const vaqt = () => new Date().toTimeString().slice(0, 5);
    const fq = (dona, q) => { if (q <= 1) return nf(dona) + ' уп'; const u = Math.floor(dona / q), r = dona - u * q; return r ? `${u} уп. ${r} шт.` : `${u} уп`; };
    const ui = { sel: null, cur: -1, q: '', tez: false, ctx: null };

    // ================= umumiy oyna va menyu yordamchilari =================
    const stack = [];
    function oyna(title, w, hgt, o = {}) {
      const sh = h('div', 'ks-sh'); app.appendChild(sh);
      const el = o.full ? h('div', 'kw full', '', 'left:0;top:32px;width:' + W + 'px;height:' + (H - 32) + 'px') : h('div', 'kw', '', `left:${o.x ?? Math.round((W - w) / 2)}px;top:${o.y ?? Math.round((H - hgt) / 2)}px;width:${w}px;height:${hgt}px`);
      el.dataset.t = 'w-' + title; app.appendChild(el);
      const z = 50 + stack.length * 2; sh.style.zIndex = z; el.style.zIndex = z + 1;
      // yangi ochilgan oyna Windows'dagidek oldinda: sinxronizatsiya oynasi (alohida dastur) orqaga o'tadi, «Синхронизация» tugmasi bosilsa yana oldinga chiqadi
      const syW = app.querySelector('[data-t="w-sync"]'); if (syW) syW.style.zIndex = z - 1;
      el.innerHTML = `<div class="ttl">${o.belgisiz ? '' : IK(o.ikon || 'logo').replace('<img', '<img class="lg16"')}<span class="tt">${esc(title)}</span>${o.max ? '<span class="mx">□</span>' : ''}<span class="x" data-t="x">✕</span></div><div class="bd"></div>`;
      const bd = el.querySelector('.bd');
      const ob = { el, bd, sh, title, yop: () => { el.remove(); sh.remove(); const i = stack.indexOf(ob); if (i >= 0) stack.splice(i, 1); o.yopilsa && o.yopilsa(); },
        ft: null, sarlavha: t => { el.querySelector('.tt').textContent = t; } };
      el.querySelector('.x').onclick = e => { e.stopPropagation(); ob.yop(); };
      sh.onmousedown = e => e.stopPropagation();
      if (o.tugmalar) { const ft = h('div', 'ft'); el.appendChild(ft); ob.ft = ft; o.tugmalar.forEach(t => ft.appendChild(tugma(...t))); }
      stack.push(ob); return ob;
    }
    const bik = (b, ik) => { b.classList.add('bik'); b.insertAdjacentHTML('afterbegin', IK(ik).replace('<img', '<img class="bi"')); return b; };   // tugmaga haqiqiy ikonka (assets/kassa-real/bi-*.png)
    const PFX = [['⟳ ', 'bi-obnovit'], ['🖶 ', 'bi-pechat'], ['▦ ', 'bi-eksport'], ['▷ ', 'bi-davom'], ['↶ ', 'bi-vozvrat'], ['▶ ', 'bi-boshla'], ['☰ ', 'bi-oplata'], ['% ', 'bi-foiz']];   // eski belgi → haqiqiy 2.0.2.16 ikonkasi
    function tugma(matn, fn, cls = '') { const px = PFX.find(([k]) => matn.startsWith(k)); const b = h('span', 'btn ' + cls, esc(px ? matn.slice(px[0].length) : matn)); if (px) bik(b, px[1]); b.dataset.t = 'b-' + matn; b.onclick = e => { e.stopPropagation(); if (!b.classList.contains('off')) fn && fn(e); }; return b; }
    function qator(label, el) { const r = h('div', 'rr'); r.appendChild(h('label', '', esc(label))); r.appendChild(el); return r; }
    function inp(v = '', o = {}) { const i = document.createElement(o.tur === 'area' ? 'textarea' : 'input'); if (o.tur && o.tur !== 'area') i.type = o.tur; i.value = v; if (o.t) i.dataset.t = o.t; if (o.w) i.style.width = o.w + 'px'; if (o.cls) i.className = o.cls; if (o.ro) i.readOnly = true; return i; }
    function sel(opts, v, o = {}) { const s = document.createElement('select'); s.innerHTML = opts.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}">${esc(x[1])}</option>` : `<option>${esc(x)}</option>`).join(''); if (v != null) s.value = v; if (o.t) s.dataset.t = o.t; if (o.w) s.style.width = o.w + 'px'; return s; }
    function jadval(ust, rows, o = {}) {   // ust: [[nom, fn(r,i), cls]]; rows → <table>; o.cls(r) qator sinfi, o.bos(r,i,tr), o.ikki(r)
      const t = h('table', 'kt' + (o.jami ? ' jmli' : '')); const th = '<thead><tr>' + ust.map((u, j) => `<th${o.w && o.w[j] ? ` style="min-width:${o.w[j]}px"` : ''}>${esc(u[0])}</th>`).join('') + '</tr></thead>';   // o.w — ustun kengliklari (haqiqiydan)
      t.innerHTML = th + '<tbody>' + rows.map((r, i) => `<tr class="${o.cls ? o.cls(r, i) : ''}">` + ust.map(u => `<td class="${u[2] || ''}">${u[1](r, i)}</td>`).join('') + '</tr>').join('') + (o.jami ? `<tr class="fill"><td colspan="${ust.length}"></td></tr><tr class="jm">${o.jami.map(x => `<td class="n">${x}</td>`).join('')}</tr>` : '') + '</tbody>';
      [...t.tBodies[0].rows].forEach((tr, i) => { if (i >= rows.length) return; tr.onclick = e => { e.stopPropagation(); [...t.tBodies[0].rows].forEach(x => x.classList.remove('sel')); tr.classList.add('sel'); o.bos && o.bos(rows[i], i, tr); };
        tr.ondblclick = e => { e.stopPropagation(); o.ikki && o.ikki(rows[i], i); }; });
      return t;
    }
    // aniq ustun kengliklari (haqiqiydagidek jadval ustunlar yig'indisi kengligida, o'ngi bo'sh yoki gorizontal aylantirish)
    const kengl = (tb, w) => { tb.style.tableLayout = 'fixed'; tb.style.width = w.reduce((a, b) => a + b, 0) + 'px'; [...tb.tHead.rows[0].cells].forEach((c, j) => { c.style.width = w[j] + 'px'; }); return tb; };
    // xabar oynasi — haqiqiy 2.0.2.16 (19.12.2026): sarlavhada belgi yo'q, chapda 32 px doira-ikonka, matn, pastda markazda «OK» (75 px); o'lchami matnga qarab (eng kichigi 392×154)
    function xato(matn, sar = 'Ошибка', rang = '#E2231A', belgi = '✕', bal) {
      const sof = String(matn).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ''), qat = sof.split('\n'), uz = Math.max(...qat.map(x => x.length));
      const w = Math.min(900, Math.max(392, uz * 8.6 + 140)), satr = qat.reduce((a, x) => a + Math.max(1, Math.ceil(x.length * 8.6 / (w - 140))), 0);
      const m = oyna(sar, Math.round(w), bal || 132 + 22 * satr, { tugmalar: [['OK', () => m.yop(), 'pr']], belgisiz: true });
      m.ft.style.justifyContent = 'center'; m.ft.firstChild.style.minWidth = '75px'; m.ft.style.padding = '4px 8px 10px';
      m.bd.style.flexDirection = 'row'; m.bd.style.alignItems = 'center'; m.bd.style.gap = '10px'; m.bd.style.padding = '8px 18px 4px 30px';
      m.bd.innerHTML = `<div class="ik" style="background:${rang};width:32px;height:32px;font-size:18px">${belgi}</div><div data-t="xabar" style="color:#3C3C3C">${matn}</div>`; m.el.dataset.t = 'w-' + sar; return m;
    }
    const info = matn => xato(matn, 'Информация', '#1F6DCB', 'i');
    function sorov(sar, matn, ha, yoq, o = {}) {
      const m = oyna(sar, o.w || 760, o.h || 230, { tugmalar: [[o.ha || 'Да', () => { m.yop(); ha && ha(); }, 'pr'], [o.yoq || 'Нет', () => { m.yop(); yoq && yoq(); }]] });
      m.bd.style.flexDirection = 'row'; m.bd.style.alignItems = 'center'; m.bd.style.gap = '18px';
      m.bd.innerHTML = `<div class="ik" style="background:#1F6DCB">?</div><div>${matn}</div>`; return m;
    }
    let ddEl = null, ddSub = null, mnOp = null;
    // yuqori menyu bandlarining ikonkalari — haqiqiy kassa 2.0.2.16 dan kesilgan (motion-video/assets/kassa-real/mi-*.png, 19.12.2026)
    const MI = { 'Новый чек': 'novyj-chek', 'История чеков': 'istoriya-chekov', 'Отложенные чеки': 'otlozh-cheki', 'Смена': 'smena', 'История кассовых смен': 'smena-tarix',
      'Клиенты': 'klienty', 'Поставщики': 'postavshiki', 'Приход/Расход': 'prihod-rashod', 'Платежи по кредиту': 'platezhi-kredit', 'Проверка баланса': 'proverka-balansa',
      'Взаиморасчеты': 'vzaimo-klient', 'Оплата поставщикам': 'oplata-post', 'Мотивация': 'motivatsiya', 'Система баллов': 'ballar', 'Движение товара': 'dvij-tovar',
      'Детализация': 'detalizatsiya', 'Продажа по кассирам': 'kassir-sotuv', 'История маркировки': 'mark-tarix', 'Добавить': 'otkaz-dobavit', 'Список': 'otkaz-spisok',
      'Входящие': 'vhod', 'Исходящие': 'ishod', 'Дисплей покупателя': 'displey', 'Реквизиты': 'rekvizit', 'Фискализация': 'fiskal', 'Горячие клавиши': 'klavish',
      'Штрих сканер': 'skaner', 'Шрифт': 'shrift', 'UDS': 'uds', 'Банк терминал': 'bank', 'Показать': 'pokazat', 'Скрыть': 'skryt', 'Определить': 'opredelit',
      'Сбросить': 'sbrosit', 'rahmatPOS': 'rahmatpos' };
    // ikonka faqat yuqori menyularga (kontekst menyularida haqiqiysida boshqacha); ['-'] — ajratgich chiziq
    const ikn = items => items.map(it => it[0] === '-' ? it : [it[0], it[1], Object.assign({ i: MI[it[0]] }, it[2] || {}, it[2] && it[2].sub ? { sub: ikn(it[2].sub) } : {})]);
    // items: [matn, fn, {g, ck, off, sub}] — sub: ichki menyu bandlari («Клиенты ▶», «Поставщики ▶» [B:kassa-pul P.dd/P.sub, kassa-mijoz M.sub])
    function ddQur(x, y, items, ichki) {
      const el = h('div', 'kdd', '', `left:${x}px;top:${y}px;z-index:${ichki ? 201 : 200}`); app.appendChild(el);
      items.forEach(([t, fn, o = {}]) => { if (t === '-') { el.appendChild(h('div', 'sep')); return; }
        const d = h('div', (o.g ? 'g' : '') + (o.off ? ' off' : '') + (o.sub ? ' ar-on' : ''), (o.i && o.ck == null ? KassaReal.IK('mi-' + o.i).replace('<img', '<img class="mi"') : '') + (o.ck != null ? `<span class="ck">${o.ck ? '✓' : ''}</span>` : '') + esc(t) + (o.k ? `<span style="margin-left:auto;padding-left:30px">${o.k}</span>` : '') + (o.sub ? '<span class="ar">▶</span>' : '')); d.dataset.t = 'dd-' + t;
        if (o.sub) { d.dataset.sub = '1'; const ochSub = () => { if (ddSub && ddSub._ota === d) return; subYop(); d.classList.add('on'); ddSub = ddQur(x + el.offsetWidth, y + d.offsetTop + 1, o.sub, true); ddSub._ota = d; };
          d.onmouseenter = ochSub; d.onclick = e => { e.stopPropagation(); ochSub(); }; }
        else { if (!ichki) d.onmouseenter = () => subYop(); if (!o.g) d.onclick = e => { e.stopPropagation(); ddYop(); fn && fn(); }; }
        el.appendChild(d); });
      return el;
    }
    function dd(x, y, items) { ddYop(); ddEl = ddQur(x, y, items, false); }
    const subYop = () => { if (ddSub) { if (ddSub._ota) ddSub._ota.classList.remove('on'); ddSub.remove(); ddSub = null; } };
    const ddYop = () => { subYop(); if (ddEl) { ddEl.remove(); ddEl = null; } if (mnOp) { mnOp.classList.remove('op'); mnOp = null; } };
    app.addEventListener('mousedown', e => { if (ddEl && !ddEl.contains(e.target) && !(ddSub && ddSub.contains(e.target))) ddYop(); });
    // Admin sahifasini ochish (kassadagi «Взаиморасчеты», «Перемещение → Входящие / Исходящие» Admin bo'limini ochadi [T7 15:27, 38:23])
    const adminOch = id => { if (SIM.korsat) SIM.korsat('admin'); if (SIM.A && SIM.A.och) SIM.A.och(id); };
    // «Экспорт» / «MS Excel»: oynadagi birinchi jadval .xlsx bo'lib yuklanadi (haqiqiysida ham Excel fayl saqlanadi; ustunlar — ekrandagidek)
    const eksport = (m, nom) => () => { const tb = m.bd.querySelector('table'); if (!tb || !window.SimExcel) return xato('Нет данных для экспорта.');
      const tx = c => c.textContent.replace(/\s+/g, ' ').trim(); const tr = [...tb.querySelectorAll('tr')]; const bosh = tr.find(r => r.querySelector('th'));
      const ust = bosh ? [...bosh.children].map(tx) : []; const qat = tr.filter(r => r !== bosh && r.querySelector('td')).map(r => [...r.children].map(tx));
      SimExcel.yukla(nom + ' ' + D().bugun + '.xlsx', ust, qat); toast('Файл сохранён: ' + nom + '.xlsx'); };
    const yoq = nom => () => toast(`«${nom}» — simulyatsiyada yo'q (kurs vazifalarida kerak emas).`);

    // ================= login (Авторизация) =================
    let loginEl = null;
    function loginChiz() {
      if (loginEl) loginEl.remove(); loginEl = null;
      if (user()) return;
      // [B:kassa-smena k0084]: ish stoli fonida «OSON APTEKA - KASSA 2.0.2.6» oynasi: «Авторизация» + ⚙, chiziq, Пользователь, Пароль, chiziq, «ООО "OSON APTEKA"» va «Вход».
      // O'lchami kadrdagidan (442x209) kattaroq — simulyatsiyaning boshqa oynalari bilan bir xil shrift va maydon balandligi uchun. Simulyatsiya izohi oynadan tashqarida.
      loginEl = h('div', 'ks-desk'); app.appendChild(loginEl);
      const LW = 620, LH = 300, lx = (W - LW) / 2, ly = (H - LH) / 2;
      const w = h('div', 'kw lg', '', `left:${lx}px;top:${ly}px;width:${LW}px;height:${LH}px`); loginEl.appendChild(w); w.dataset.t = 'w-Авторизация';
      w.innerHTML = `<div class="ttl"><span style="color:#E2231A">●</span>OSON APTEKA - KASSA 2.0.2.16<span class="x">✕</span></div>`
        + `<div style="display:flex;align-items:center;padding:8px 14px 6px;flex:none"><span style="font-size:19px;color:#444">Авторизация</span><span style="margin-left:auto;color:#3873D3;font-size:20px">⚙</span></div><div class="sep"></div><div class="bd" style="gap:8px;justify-content:center"></div><div class="sep"></div>`;
      const bd = w.querySelector('.bd');
      const u = inp('', { t: 'login-user', w: 340 }); u.setAttribute('list', 'ks-users');
      const dl = h('datalist'); dl.id = 'ks-users'; dl.innerHTML = loginlar().map(x => `<option value="${x}">`).join(''); bd.appendChild(dl);
      const p = inp('', { tur: 'password', t: 'login-pass', w: 340 });
      bd.append(qator('Пользователь', u), qator('Пароль', p));
      loginEl.appendChild(h('div', '', 'Simulyatsiya: foydalanuvchilar — ' + esc(loginlar().join(', ')) + '; parol — istalgan.', `position:absolute;left:${lx}px;top:${ly + LH + 14}px;width:${LW}px;color:#DCE6F5;font-size:15px;text-align:center`));
      const kir = () => {
        const n = u.value.trim();
        if (!loginlar().includes(n)) return xato('Неверный логин или пароль.');
        if (!p.value) return xato('Введите пароль.');
        // ruxsatlar kirish paytida (kassa nusxasidan) o'qiladi: Admin'da o'zgarsa — «Синхронизация», «Выход» va qayta kirish [T7 06:27–07:04]
        const P = adm().perm; K().user = n; K().perm = P && P[n] ? JSON.parse(JSON.stringify(P[n])) : null;
        saqla(); loginChiz(); chiz(); toast(`Kassaga «${n}» bo'lib kirdingiz (${FIL().nom}).`);
      };
      const ft = h('div', 'ft', '', 'border-top:none;background:transparent;align-items:center'); ft.append(h('span', '', 'ООО "OSON APTEKA"', 'margin-right:auto;color:#333'), tugma('Вход', kir)); w.appendChild(ft);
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
    if (syncSpan) { syncSpan.style.left = 'auto'; syncSpan.style.right = '182px'; }   // «N минут» o'ngga tekislangan — son uzaysa chapga o'sadi (haqiqiysidek), kassir yozuvini bosmaydi
    // mahsulotlar ro'yxati
    [...R.pl.children].forEach(c => { if (c !== R.pin && !c.classList.contains('cnt')) c.style.display = 'none'; });
    const list = h('div', 'ks-list'); R.pl.insertBefore(list, R.pl.firstChild); list.appendChild(R.pin); R.pin.style.cssText = 'position:relative;width:max-content;min-width:100%';
    R.pl.querySelector('.cnt').style.bottom = '0';
    // ustunlar — 2.0.2.16, haqiqiy kassa (testabdullox, 18.12.2026, standart ko'rinish; sarlavha ustida turganda to'liq nom): Наименование, Производитель, Цена,
    // Цена (шт.), Кол-во, Срок годн…, МНН | АТХ | АТХ - Полный, По рецепту, Маркирован, Сильнодействующее лекарство, Страна, Место хранения, Температурний режим,
    // Серия, Реф. цена с НДС, Штрих-код | Доп. Штрих код, Балл. Qolganlari (Выкладка, Цена со скидкой …) yashirin — sarlavhada o'ng tugma → «Выбор колонок» dan qo'shiladi.
    // (R16 videosidagi tartib — o'sha kompyuterda sozlangan ko'rinish edi.) Bazada yo'q qiymatlar (MNN nomi, ATX to'liq nomi, По…/Сил… belgilari, harorat) bo'sh.
    const PCALL = { '': [26], 'Наименование': [440, '', 'Наименование'], 'Производитель': [220], 'Цена': [110, 'r'], 'Цена (шт.)': [110, 'r'], 'Кол-во': [130], 'Срок годн...': [110, '', 'Срок годности'],
      'МНН | АТХ | А...': [200, '', 'МНН | АТХ | АТХ - Полный'], 'По ...': [59, 'c', 'По рецепту'], 'Мар...': [62, 'c', 'Маркирован'], 'Сил...': [54, 'c', 'Сильнодействующее лекарство'], 'Страна': [150],
      'Место хра...': [130, '', 'Место хранения'], 'Температур...': [120, '', 'Температурний режим'], 'Серия': [112], 'Реф. цена ...': [110, 'r', 'Реф. цена с НДС'], 'Штрих-код ...': [170, '', 'Штрих-код | Доп. Штрих код'],
      'Балл': [80, 'r'], 'Oson ID': [90, 'r'], 'Ассортиментное исключение': [120, 'c'], 'Выкладка': [90, 'r'], 'Ед. изм. ОФД': [190], 'ИКПУ/МХИК': [170], 'Максимальное кол-во в товаре': [120, 'r'],
      'Мин. кол-во продаж': [110, 'r'], 'МНН': [150], 'НДС': [56, 'r'], 'Не продавать по штучно': [120, 'c'], 'Новая реф. цена с НДС': [130, 'r'], 'Поставщик': [150], 'Приход дата': [110],
      'Приход кол-во': [110], 'Реф. цена(Дата с)': [120], 'Скидка': [90, 'r'], 'Условия хранения': [200], 'Цена (шт.) со скидкой': [170, 'r'], 'Цена со скидкой': [130, 'r'] };
    const PC_STD = ['', 'Наименование', 'Производитель', 'Цена', 'Цена (шт.)', 'Кол-во', 'Срок годн...', 'МНН | АТХ | А...', 'По ...', 'Мар...', 'Сил...', 'Страна', 'Место хра...', 'Температур...',
      'Серия', 'Реф. цена ...', 'Штрих-код ...', 'Балл'];
    let PC = [];
    const pcQur = () => { let L = null; try { L = JSON.parse(localStorage.getItem('kassa-ustun') || 'null'); } catch (e) { L = null; }
      if (!Array.isArray(L) || L[0] !== '' || !L.every(n => PCALL[n])) L = PC_STD; PC = L.map(n => [PCALL[n][0], n, PCALL[n][1] || '', PCALL[n][2] || n]); };
    const pcSaqla = L => { localStorage.setItem('kassa-ustun', JSON.stringify(L)); pcQur(); listChiz(); };
    pcQur();
    const PCi = n => PC.findIndex(c => c[1] === n);
    const rowEl = (cols, cells, cls, hgt) => { const r = h('div', 'rw ' + (cls || ''), '', `height:${hgt}px;--lh:${hgt - 1}px`); cells.forEach((c, j) => { const d = h('div', cols[j][2] || '', c, `width:${cols[j][0]}px`); if (cols[j][3] && (cls || '').split(' ').includes('h')) d.title = cols[j][3]; r.appendChild(d); }); return r; };
    const CBX = on => `<span class="cb">${on ? '✓' : ''}</span>`;
    // chek jadvali
    [...R.ck.children].forEach(c => c.remove());
    const ckBox = h('div', 'ks-ck'); R.ck.appendChild(ckBox);
    // chek ustunlari — haqiqiy kassa 2.0.2.16 standart ko'rinishi (18.12.2026): №, Мар… (markirovkali — ✓), Мар… (skanerlangan kod %), Наименование, Цена розни…, Кол-во,
    // Срок год…, Сумма розни…, НДС, Производитель, Место хранен… («Выбор колонок» da yashirin: Ед. изм. ОФД, ИКПУ(МХИК), Маркировка, Серия, Скидка … — R16 dagi ko'rinish sozlangan edi)
    const CC = [[43, '№', 'r'], [55, 'Мар...', 'c'], [55, 'Мар...', 'c'], [412, 'Наименование'], [116, 'Цена розни...', 'r'], [113, 'Кол-во'], [98, 'Срок год...'], [123, 'Сумма розни...', 'r'],
      [57, 'НДС', 'r'], [165, 'Производитель'], [128, 'Место хранен...']];   // kengliklar — haqiqiy 2.0.2.16 dan o'lchangan (19.12.2026)
    // smena yopiq — chek maydoni (yorliq, chap tugmalar, jadval, ИТОГО) o'rnida bo'sh kulrang yuza [haqiqiy kassa, 18.12.2026]
    const bosh = h('div', 'ks-bosh', '', 'position:absolute;left:0;right:0;background:#DCDCDC;z-index:40;display:none'); app.appendChild(bosh); bosh.dataset.t = 'chek-yoq';
    const boshJoy = () => { const t = R.menu.offsetTop + R.menu.offsetHeight, tb = app.querySelector('.tbar'); bosh.style.top = t + 'px'; bosh.style.height = ((tb ? tb.offsetTop : 900) - t) + 'px'; };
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
      if (['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'Insert'].includes(e.key) || (e.ctrlKey && (e.code === 'KeyI' || e.code === 'KeyD'))) return;   // umumiy tugmalarga
      e.stopPropagation();
    });

    // ================= mahsulotlar ro'yxati =================
    const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    const lat = s => [...s.toLowerCase()].map(c => TR[c] ?? c).join('').replace(/h/g, 'x');
    const ballOf = tid => (K().ball || []).find(b => b.tovar === tid && (!b.filial || b.filial === F()) && (!b.dan || b.dan <= D().bugun) && (!b.gacha || b.gacha >= D().bugun));
    function korin() {
      const q = ui.q.trim().toLowerCase();
      const mos = n => n.toLowerCase().includes(q) || lat(n).includes(lat(q));
      const muam = (K().refMenu || {}).muammo;   // «Показывать только позиции с проблемами» — narxi referentdan yuqori (qizil) qatorlar
      return D().tovarlar.filter(t => qol(t.id) > 0 && !nofaol(t.id) && (!muam || (t.referent && snap().t[t.id].narx > t.referent))
        && (!q || mos(kn(t)) || mos(t.nom) || (t.shtrix || '').includes(q))).sort((a, b) => kn(a).localeCompare(kn(b), 'ru'));
    }
    function listChiz() {
      R.pin.innerHTML = '';
      const hr = rowEl(PC, PC.map(c => c[1]), 'h', 29); R.pin.appendChild(hr);
      // sarlavha menyusi — haqiqiy kassa (18.12.2026): Сортировка по возрастанию / убыванию, Группировать по этой колонке, Показать область группировки, Скрыть колонку,
      // Выбор колонок, Подбор ширины, Подбор ширины (все колонки), Конструктор фильтра..., Показать строку авто-фильтра. Ishlaydiganlari: Скрыть колонку, Выбор колонок; qolgani — ETALONSIZ (bosilsa hech narsa).
      hr.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); const p = nuqta(e); const td = e.target.closest('.rw.h > div'); const j = td ? [...hr.children].indexOf(td) : -1; const n = j > 1 ? PC[j][1] : null;
        dd(p[0], p[1], [['Сортировка по возрастанию'], ['Сортировка по убыванию'], ['Группировать по этой колонке'], ['Показать область группировки'],
          ['Скрыть колонку', () => pcSaqla(PC.map(c => c[1]).filter(x => x !== n)), { off: !n }], ['Выбор колонок', () => ustunTanla()], ['Подбор ширины'], ['Подбор ширины (все колонки)'],
          ['Конструктор фильтра...'], ['Показать строку авто-фильтра']]); };
      const v = korin();
      v.forEach(t => {
        const s = snap().t[t.id], b = ballOf(t.id), red = t.referent && s.narx > t.referent;
        const vk = vyk(t.id);
        const V = { '': '', 'Наименование': esc(kn(t)), 'Производитель': esc(t.ich), 'Кол-во': fq(s.dona, t.qadoq), 'Цена': nf(s.narx), 'Цена (шт.)': nf(Math.round(s.narx / t.qadoq)), 'Срок годн...': sanaRu(s.muddat),
          'Цена со скидкой': nf(s.narx), 'Мар...': CBX(t.markirovka), 'Цена (шт.) со скидкой': nf(Math.round(s.narx / t.qadoq)), 'Балл': b ? (b.tur === 'Процент' ? b.qiymat + ' %' : nf(b.qiymat)) : '',
          'МНН | АТХ | А...': ` | ${esc(t.atx || '')} | `, 'По ...': CBX(false), 'Сил...': CBX(false), 'Страна': esc(t.mamlakat || ''), 'Место хра...': esc((K().joy || {})[t.id] || ''), 'Температур...': '', 'Серия': esc(s.seriya || ''),
          'Реф. цена ...': t.referent ? nf(t.referent) : '', 'Штрих-код ...': t.shtrix, 'Выкладка': vk ? nf(vk) : '', 'ИКПУ/МХИК': esc(t.ikpu || ''), 'НДС': t.nds != null ? t.nds : '',
          'Ассортиментное исключение': CBX(false), 'Не продавать по штучно': CBX(false), 'Скидка': '' };
        const r = rowEl(PC, PC.map(c => V[c[1]] ?? ''),
          (b ? 'ball ' : '') + (ui.sel === t.id ? 'sel' : ''), 25);
        r.children[1].classList.add('nm'); if (red && PCi('Реф. цена ...') >= 0) r.children[PCi('Реф. цена ...')].classList.add('red');
        if (vk && s.dona < vk && PCi('Выкладка') >= 0) r.children[PCi('Выкладка')].classList.add('red');   // qoldiq vitrinadagi miqdordan kam (belgilash — TAXMIN)
        if (ui.sel === t.id) r.children[0].innerHTML = '<span class="arw">→</span>';
        r.dataset.t = 'p-' + t.nom;
        r.onclick = e => { e.stopPropagation(); tanla(t.id); };
        r.ondblclick = e => { e.stopPropagation(); qoshOyna(t.id); };
        r.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); tanla(t.id); const p = nuqta(e);
          const tz = (K().tez[F()] || []).includes(t.id);
          void tz; dd(p[0], p[1], [['Карточка товара (Ctrl+I)', () => kartochka(t.id)], ['Отказ (INSERT)', () => otkazOyna(t.id)], ['Поиск по филиалам', () => filialQidir(t.nom)]]); };   // ETALONSIZ menyu
        R.pin.appendChild(r);
      });
      R.pl.querySelector('.cnt').textContent = v.length;
      if (ui.sel && !v.some(t => t.id === ui.sel)) { ui.sel = null; anChiz(); }
    }
    // «Выбор колонок» — haqiqiy kassada o'ng pastda kichik oyna, yashirin ustunlar alifbo tartibida; bandni bossangiz — ustun oxiriga qo'shiladi (haqiqiysida sudrab qo'yiladi)
    function ustunTanla() { const eski = app.querySelector('.ks-ustun'); if (eski) eski.remove();
      const w = h('div', 'ks-ustun', '', 'position:absolute;right:6px;bottom:30px;width:240px;max-height:300px;overflow:auto;background:#fff;border:1px solid #999;z-index:150;font-size:13px');
      w.appendChild(h('div', '', 'Выбор колонок <span data-t="ustun-x" style="float:right;cursor:pointer">×</span>', 'background:#6B6B6B;color:#fff;padding:3px 6px'));
      w.querySelector('[data-t="ustun-x"]').onclick = () => w.remove();
      const bor = PC.map(c => c[1]); Object.keys(PCALL).filter(n => n && !bor.includes(n)).sort((a, b) => a.localeCompare(b, 'ru')).forEach(n => {
        const d = h('div', 'clk', esc(PCALL[n][2] || n), 'padding:3px 6px;border-bottom:1px solid #e3e3e3'); d.dataset.t = 'ustun-' + n;
        d.onclick = () => { pcSaqla([...PC.map(c => c[1]), n]); w.remove(); ustunTanla(); }; w.appendChild(d); });
      app.appendChild(w); }
    const nuqta = e => { const a = app.getBoundingClientRect(), s = a.width / W; return [(e.clientX - a.left) / s, (e.clientY - a.top) / s]; };
    function tanla(id) { ui.sel = id; listChiz(); anChiz(); const r = R.pin.querySelector('.rw.sel'); if (r) r.scrollIntoView({ block: 'nearest' }); }
    function siljit(k) { const v = korin(); if (!v.length) return; const i = v.findIndex(t => t.id === ui.sel); tanla(v[Math.max(0, Math.min(v.length - 1, i < 0 ? 0 : i + k))].id); }
    function tezAlmash(tid, on) { const L = K().tez[F()] = K().tez[F()] || []; const i = L.indexOf(tid); if (on == null) on = i < 0; if (!on && i >= 0) L.splice(i, 1); else if (on && i < 0) L.push(tid); saqla();
      toast(!on ? `«${TV(tid).nom}» tezkor ro'yxatdan olindi.` : `«${TV(tid).nom}» tezkor ro'yxatga qo'shildi («Быстрый продукт», F1).`); }
    // «Карточка товара» (Ctrl+I) — haqiqiy 2.0.2.16 (21.12.2026, Парацетамол-GT): oyna 500×609; yorliqlar Общий / Приход / Система баллов;
    // Общий: Наименование, Производитель, ИКПУ/МХИК (o'qish) + ИКПУ/МХИК (bo'sh, yoziladi), Штрих-код, Серия, АТХ, Срок годности ▾, Цена розничная · НДС, Кол-во (qadoqda, 3 xona);
    // Приход: Дата ▾ (kirimlar), Поставщик, Кол-во; Система баллов: Дата с ▾ по ▾, Балл, Тип ▾, Срок годности ▾.
    // «Редактирование» (hamma yorliqda): Место хранения (o'chiq — Admin'da beriladi), Доп. штрих-код, ☐ Быстрый продукт, ☐ Ассортиментное исключение; pastda osonapteka.uz · Сохранить · Закрыть
    function kartochka(tid) {
      if (!tid) return xato('Выберите товар.');
      const t = TV(tid), s = snap().t[tid] || {};
      const m = oyna('Карточка товара', 500, 609, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Закрыть', () => m.yop()]] });
      m.bd.style.padding = '10px 12px 6px'; m.bd.style.gap = '0';
      m.ft.style.cssText += ';border-top:1px solid #B4B4B4;margin:0 10px;padding:6px 0 8px;gap:4px'; [...m.ft.children].forEach(b => { b.style.width = '118px'; b.style.height = '24px'; });
      const lnk = h('span', '', 'osonapteka.uz', 'margin-right:auto;color:#1A6FC4;text-decoration:underline;cursor:pointer'); m.ft.prepend(lnk);
      const QB = 'border:1px solid #D4D4D4;background:#F4F4F4;height:24px;display:flex;align-items:center;padding:0 5px;overflow:hidden;white-space:nowrap;box-sizing:border-box';
      const tabs = h('div', 'tabs2', '<span class="on" data-t="kt-obsh">Общий</span><span data-t="kt-prixod">Приход</span><span data-t="kt-ball">Система баллов</span>', 'flex:none'); m.bd.appendChild(tabs);
      const pan = h('div', '', '', 'flex:none;height:320px;border:1px solid #C8C8C8;padding:8px 10px;display:grid;grid-template-columns:140px 1fr;gap:6px 8px;align-content:start;box-sizing:border-box'); m.bd.appendChild(pan);
      const lb = x => h('label', '', x, 'color:#3C3C3C;align-self:center');
      const qq = (a, v, o = {}) => { pan.appendChild(lb(a)); pan.appendChild(h('span', '', v, QB + (o.r ? ';justify-content:flex-end' : '') + (o.oq ? ';background:#fff' : ''))); };
      const nf2v = x => nf2(x || 0).replace(/\s/g, '');
      const obsh = () => { pan.innerHTML = '';
        qq('Наименование', esc(kn(t))); qq('Производитель', esc(t.ich || '')); qq('ИКПУ/МХИК', esc(t.ikpu || ''));
        pan.appendChild(lb('ИКПУ/МХИК')); pan.appendChild(inp('', { t: 'kt-ikpu2' }));
        qq('Штрих-код', esc(t.shtrix || '')); qq('Серия', esc(s.seriya || '')); qq('АТХ', esc(t.atx || ''));
        qq('Срок годности', sanaRu(s.muddat) + '<span style="margin-left:auto;font-size:9px">▾</span>', { oq: 1 });
        pan.appendChild(lb('Цена розничная')); const nr = h('div', '', '', 'display:grid;grid-template-columns:1fr auto 120px;gap:8px;align-items:center');
        nr.append(h('span', '', nf2v(s.narx), QB + ';justify-content:flex-end'), lb('НДС'), h('span', '', '12,00', QB + ';justify-content:flex-end')); pan.appendChild(nr);
        qq('Кол-во', ((s.dona || 0) / (t.qadoq || 1)).toFixed(3).replace('.', ','), { r: 1 }); };
      const prixod = () => { pan.innerHTML = '';
        const P = (D().partiyalar || []).filter(p => p.tovar === tid && p.filial === F()).sort((a, b) => (b.kirimSana || '').localeCompare(a.kirimSana || ''));
        const pn = p => { const k = (D().kirimlar || []).find(x => x.id === p.kirim); const ps = k && (D().postavshiklar || []).find(x => x.id === k.post); return ps ? ps.nom : ''; };
        pan.appendChild(lb('Дата')); const ds = sel(P.map((p, i) => [i, sanaRu(p.kirimSana)]), 0, { t: 'kt-pr-sana' }); pan.appendChild(ds);
        const pv = h('span', '', '', QB), kv = h('span', '', '', QB + ';justify-content:flex-end'); pan.append(lb('Поставщик'), pv, lb('Кол-во'), kv);
        const ko = () => { const p = P[+ds.value]; pv.textContent = p ? pn(p) : ''; kv.textContent = p ? nf2v(p.dona / (t.qadoq || 1)) : ''; }; ds.onchange = ko; ko(); };
      const ball = () => { pan.innerHTML = ''; const b = ballOf(tid);
        const dd2 = v => h('span', '', (v || '') + '<span style="margin-left:auto;font-size:9px">▾</span>', QB);
        pan.appendChild(lb('Дата с')); const dr = h('div', '', '', 'display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center'); dr.append(dd2(b && b.dan ? sanaRu(b.dan) : ''), lb('по'), dd2(b && b.gacha ? sanaRu(b.gacha) : '')); pan.appendChild(dr);
        qq('Балл', b ? (b.tur === 'Процент' ? String(b.qiymat) : nf(b.qiymat)) : ''); pan.append(lb('Тип'), dd2(b ? esc(b.tur) : '')); pan.append(lb('Срок годности'), dd2('')); };
      const tz = inp('', { tur: 'checkbox', t: 'kt-tez' }); tz.checked = (K().tez[F()] || []).includes(tid);
      const ai = inp('', { tur: 'checkbox', t: 'kt-istisno' }); ai.checked = (K().istisno || []).includes(tid);
      const joy = inp(K().joy && K().joy[tid] || '', { t: 'kt-joy' }); joy.disabled = true; const dsh = inp('', { t: 'kt-dsh' });
      const red = h('div', '', '', 'flex:none;margin-top:8px;border:1px solid #C8C8C8;box-sizing:border-box'); m.bd.appendChild(red);
      red.appendChild(h('div', '', '<b>Редактирование</b>', 'background:#E6E6E6;padding:4px 8px;font-size:15px;border-bottom:1px solid #C8C8C8'));
      const rg = h('div', '', '', 'display:grid;grid-template-columns:140px 1fr;gap:6px 8px;padding:8px 10px;align-items:center'); red.appendChild(rg);
      rg.append(lb('Место хранения'), joy, lb('Доп. штрих-код'), dsh);
      [[tz, 'Быстрый продукт'], [ai, 'Ассортиментное исключение']].forEach(([c, a]) => { const l = h('label', 'cbl', '', 'grid-column:span 2;flex-direction:row-reverse;justify-content:flex-end;gap:4px'); l.append(c, document.createTextNode(a)); rg.appendChild(l); });
      [obsh, prixod, ball].forEach((f, i) => { tabs.children[i].onclick = () => { [...tabs.children].forEach((x, k) => x.classList.toggle('on', k === i)); f(); }; });
      obsh();
      function saq() { tezAlmash(tid, tz.checked);
        const I = K().istisno = K().istisno || []; const k = I.indexOf(tid); if (ai.checked && k < 0) I.push(tid); if (!ai.checked && k >= 0) I.splice(k, 1);
        saqla(); m.yop(); listChiz(); }
    }
    // «Быстрый продукт» (F1) [T7 13:40; haqiqiy 2.0.2.16, 21.12.2026]: oyna 800×480; yuqorida qidiruv («Введите текст для поиска...» + lupa), «Удалить» (zanjir ikonka),
    // o'ngda ☐ «Автозакрытие»; ustunlar: ·, Наименование, Кол-во, Цена, Срок год..., Мест..., Производитель (gorizontal aylantirish). Ikki marta bosilsa chekka qo'shiladi
    function tezOyna() {
      const m = oyna('Быстрый продукт', 800, 480);
      m.bd.style.padding = '10px 12px 12px'; m.bd.style.gap = '6px';
      const bar = h('div', 'bar', '', 'gap:4px;padding:0'); m.bd.appendChild(bar);
      const qq = inp('', { t: 'tez-q', w: 248 }); qq.placeholder = 'Введите текст для поиска...'; qq.style.paddingRight = '18px';
      qq.style.background = "#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Ccircle cx='6' cy='4' r='3' fill='none' stroke='%23555'/%3E%3Cpath d='M4 6 L1 9' stroke='%23555'/%3E%3C/svg%3E\") no-repeat right 5px center";
      const az = inp('', { tur: 'checkbox', t: 'tez-avto' }); az.checked = K().tezAvto === true; az.onchange = () => { K().tezAvto = az.checked; saqla(); };
      const azl = h('label', 'cbl', '', 'margin-left:auto;flex-direction:row;gap:4px'); azl.append(az, document.createTextNode('Автозакрытие'));
      let tan = null;
      const bU = tugma('Удалить', () => { if (!tan) return xato('Выберите товар.'); tezAlmash(tan, false); tan = null; ch(); }); bU.style.width = '108px';
      bU.insertAdjacentHTML('afterbegin', '<svg width="16" height="16" viewBox="0 0 16 16" style="margin-right:6px"><g fill="none" stroke="#333" stroke-width="1.8"><rect x="1.5" y="7" width="7" height="4" rx="2" transform="rotate(-45 5 9)"/><rect x="7.5" y="5" width="7" height="4" rx="2" transform="rotate(-45 11 7)"/></g></svg>'); bar.append(qq, bU, azl);
      const tw = h('div', 'tw', '', 'flex:1;min-height:0;overflow:auto'); m.bd.appendChild(tw);
      qq.oninput = () => ch();
      function ch() {
        const q = qq.value.trim().toLowerCase();
        const L = (K().tez[F()] || []).map(TV).filter(t => t.id && (!q || kn(t).toLowerCase().includes(q))); tw.innerHTML = '';
        const tb = jadval([['', () => ''], ['Наименование', t => esc(kn(t))], ['Кол-во', t => fq(qol(t.id), t.qadoq)], ['Цена', t => nf(narx(t.id)), 'n'], ['Срок год...', t => sanaRu((snap().t[t.id] || {}).muddat)],
          ['Мест...', t => esc((K().joy || {})[t.id] || '')], ['Производитель', t => esc(t.ich)]], L,
          { bos: t => { tan = t.id; }, ikki: t => { if (az.checked) m.yop(); qoshOyna(t.id); } });
        kengl(tb, [26, 266, 75, 130, 99, 67, 200]);
        [...tb.tBodies[0].rows].forEach((tr, i) => { if (L[i]) tr.dataset.t = 'tez-' + L[i].nom; }); tw.appendChild(tb);
      }
      ch();
    }
    function spravBog(tur, tid) {   // Admin «Справочники» → Аналог / Замена — kassa nusxasidagi bog'lanishlar (adm.bog, sinxronizatsiyada keladi)
      const out = [];
      ((adm().bog || {})[tur] || []).forEach(([kt, lt]) => { if (kt === tid) out.push(...lt); else if (lt.includes(tid)) out.push(kt); });
      return [...new Set(out)].map(TV).filter(x => x.id && x.id !== tid && qol(x.id) > 0 && !nofaol(x.id));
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
      const on = K().analogPanel !== false || !!(adm().m5 && adm().m5.analogOchiq);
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
        const r = rowEl(CC, [String(i + 1), CBX(t.markirovka), t.markirovka ? '<span class="dm" title="Маркировка">' + pct + '%</span>' : '', esc(kn(t)), nf(q.narx),
          (j.vozvrat ? '-' : '') + fq(q.dona, t.qadoq), sanaRu((snap().t[q.tovar] || {}).muddat), (j.vozvrat ? '-' : '') + nf(s), '12', esc(t.ich), esc((K().joy || {})[t.id] || '')],
          i === ui.cur ? 'cur' : '', 30);
        if (t.markirovka) r.children[2].classList.add(pct >= 100 ? 'gr100' : 'pk50');
        if (q.cheg) r.children[7].style.background = '#BDE7E3';   // chegirmali qator — «Сумма розни…» katagi
        r.dataset.t = 'c-' + t.nom;
        r.onclick = e => { e.stopPropagation(); ui.cur = i; ckChiz(); };
        r.ondblclick = e => { e.stopPropagation(); ui.cur = i; if (e.target.closest('.dm') || [2].includes([...r.children].indexOf(e.target.closest('.rw > div')))) return kodOyna(i); if (!j.vozvrat) qoshOyna(q.tovar, i); else qoshOyna(q.tovar, i, true); };
        if (t.markirovka) r.children[2].onclick = e => { e.stopPropagation(); ui.cur = i; kodOyna(i); };
        ckBox.appendChild(r);
      });
      R.cnt.textContent = j.qatorlar.length;
      const sum = jami();
      R.itogo.textContent = 'ИТОГО:  ' + (j.qatorlar.length ? (j.vozvrat ? '-' : '') + nf(sum) : '');
      R.itogo.dataset.t = 'itogo';
      const n = j.otlN || K().chekN, j2 = K().ikkinchi;
      const sotT = (x, nn) => `Чек №${nn}`;   // mijoz qo'llanganda ham yorliqda faqat «Чек №N» [B:kassa-real, kassa-mijoz 1135–1180 s]
      R.tab.innerHTML = j.vozvrat ? `Чек №${j.vozvrat.asos} - Возврат <b data-t="chek-x">⊗</b>` : `${sotT(j, n)} <b data-t="chek-x">⊗</b>`;
      R.tab.style.background = j.vozvrat ? '#F8ADC0' : '';
      boshJoy(); bosh.style.display = smena() || j.qatorlar.length || j.vozvrat ? 'none' : '';
      R.tab.style.left = '2px';
      R.tab.parentNode.querySelectorAll('.tab2').forEach(x => x.remove());
      if (j2) { const t2 = h('div', 'tab2', sotT(j2, j2.otlN || K().chekN), 'left:2px'); t2.dataset.t = 'tab-sotuv'; R.tab.parentNode.appendChild(t2); R.tab2W = t2.offsetWidth + 6 || 170; R.tab.style.left = R.tab2W + 'px';
        t2.onclick = e => { e.stopPropagation(); xato('Сначала завершите или отмените возврат.'); }; }   // ETALONSIZ: yorliqlar orasida almashish
      R.tab.querySelector('b').onclick = e => { e.stopPropagation();
        sorov('Подтверждения', j.vozvrat ? 'Отменить возврат?' : 'Вы уверены, что хотите удалить этот чек?', () => {   // [haqiqiy kassa 18.12.2026 — bo'sh chekda ham so'raydi; o'chgach yangi bo'sh chek]
          if (!j.vozvrat && !j.otlN && smena() && j.qatorlar.length) K().cheklar.push({ n: K().chekN++, filial: F(), sana: D().bugun, vaqt: vaqt(), kassir: user(), smena: smena().n, tip: 'Продажа', holat: 'Удалено',
            qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona, narx: q.narx, cheg: q.cheg || 0, kodlar: [] })), jami: jami(), klientCheg: 0, izoh: '', sinx: true });
          K().joriy = j.vozvrat ? (K().ikkinchi || null) : null; if (j.vozvrat) K().ikkinchi = null; ui.cur = -1; saqla(); ckChiz(); }); };
    }
    function qoshOyna(tid, idx, vozvrat) {
      const j = joriy();
      if (!vozvrat && j.vozvrat) return xato('Сначала завершите возврат.');
      if (smenaYoq()) return;
      const t = TV(tid), s = snap().t[tid] || { dona: 0, narx: 0 };
      const bor = idx != null ? j.qatorlar[idx] : null;
      const maxD = vozvrat ? (bor.maxDona || bor.dona) : s.dona - j.qatorlar.filter((q, i) => q.tovar === tid && i !== idx).reduce((a, q) => a + q.dona, 0);
      // 2.0.2.16 [R16 16-19-59, 0:25]: sariq nom; ramkali maydonlar (Срок годности yonida «Не продавать по штучно», Цена · НДС bitta qatorda);
      // ramkada «Осталось | В упаковке»; ramkada «Количество» + УП (В упаковке > 1 bo'lsa ШТ ham — 2.0.2.6 kadridek, 2.0.2.16 kadri yo'q); sariq «N сум»; Отмена · Добавить
      // o'lchamlar haqiqiy 2.0.2.16 dan (19.12.2026, Бепантен): oyna 527×683, sarlavhada belgi yo'q; yorliq ustuni 125 px, maydonlar 24 px balandlikda 30 px qadam bilan;
      // «Количество» — 110×70 katta raqamli maydon; pastda chiziq va 130 px li «Отмена · Добавить»
      const m = oyna('Добавить товар в чек', 527, 683, { belgisiz: true, tugmalar: [['Отмена', () => m.yop()], ['Добавить', () => saq(), 'pr']] });
      m.bd.style.padding = '10px 10px 4px'; m.bd.style.gap = '6px';
      m.ft.style.cssText += ';border-top:1px solid #B4B4B4;margin:0 10px;padding:3px 0 10px;gap:5px'; [...m.ft.children].forEach(b => { b.style.width = '130px'; b.style.height = '24px'; });
      const nx = bor ? bor.narx : s.narx;
      m.bd.appendChild(h('div', 'yel', esc(kn(t)), 'text-align:left;font-size:20px;font-weight:700;line-height:1.2;height:60px;padding:4px 6px;border:1px solid #C8C8C8;flex:none;box-sizing:border-box;overflow:hidden'));
      m.bd.appendChild(h('div', '', '', 'border-top:1px solid #B4B4B4;flex:none'));
      const nfx = n => { const r = Math.round(n * 100) / 100; return Number.isInteger(r) ? nf(r) : nf2(r); };
      const QB = 'border:1px solid #D4D4D4;background:#F4F4F4;height:24px;display:flex;align-items:center;padding:0 5px;overflow:hidden;white-space:nowrap;box-sizing:border-box';
      const gr = h('div', '', '', 'display:grid;grid-template-columns:119px 146px 56px 1fr;gap:6px 6px;align-items:center;flex:none'); m.bd.appendChild(gr);
      const qator = (lab, val, o = {}) => { gr.appendChild(h('label', '', lab, 'color:#3C3C3C')); gr.appendChild(h('span', '', val, QB + (o.r ? ';justify-content:flex-end;font-weight:700' : '') + (o.span ? ';grid-column:span ' + o.span : ''))); };
      const ncb = inp('', { tur: 'checkbox', t: 'ne-shtuchno' }); ncb.checked = !!minS(t); ncb.style.pointerEvents = 'none';
      qator('Производитель', esc(t.ich), { span: 3 }); qator('Штрих-код', esc(t.shtrix || ''), { span: 3 }); qator('ИКПУ/МХИК', esc(t.ikpu || ''), { span: 3 });
      gr.appendChild(h('label', '', 'Срок годности', 'color:#3C3C3C')); gr.appendChild(h('span', '', sanaRu(s.muddat) + '<span style="margin-left:auto;font-size:9px">▾</span>', QB + ';background:#fff'));
      const nl = h('label', 'cbl', '', 'grid-column:span 2;gap:3px'); nl.append(ncb, document.createTextNode('Не продавать по штучно')); gr.appendChild(nl);
      qator('Серия', esc(s.seriya || ''), { span: 3 });
      qator('Цена', nfx(nx), { r: 1 }); gr.appendChild(h('label', '', 'НДС', 'color:#3C3C3C;padding-left:12px')); gr.appendChild(h('span', '', '12,00', QB + ';justify-content:flex-end'));
      qator('Цена (шт.)', nfx(nx / t.qadoq), { r: 1 }); gr.appendChild(h('span', '', '', 'grid-column:span 2'));
      const fr = h('div', '', '', 'border:1px solid #B4B4B4;padding:6px 6px;display:grid;grid-template-columns:67px 192px 89px 1fr;gap:6px;align-items:center;flex:none'); m.bd.appendChild(fr);
      fr.append(h('label', '', 'Осталось', 'color:#3C3C3C'), h('span', '', fq(maxD, t.qadoq), QB), h('label', '', 'В упаковке', 'color:#3C3C3C;padding-left:10px;white-space:nowrap'), h('span', '', String(t.qadoq), QB + ';justify-content:flex-end'));
      const zap = adm().m5 && adm().m5.zapret;
      if (!vozvrat && zap && t.referent && (bor ? bor.narx : s.narx) > t.referent) { m.yop(); return xato(`Продажа выше референтной цены запрещена (${nf(t.referent)}).<br><span class="mut">Admin → Настройки → «Запрет продаж выше референтной цены».</span>`); }
      const kol = inp(bor ? String(Math.floor(bor.dona / t.qadoq)) : '0', { t: 'kol', cls: 'big', w: 110 }), sht = inp(bor ? String(bor.dona % t.qadoq) : '0', { t: 'kol-sht', cls: 'big', w: 110 });
      kol.type = 'number'; kol.min = '0'; sht.type = 'number'; sht.min = '0';
      [kol, sht].forEach(i => { i.style.height = '70px'; i.style.fontSize = '46px'; i.style.textAlign = 'right'; i.style.padding = '0 4px'; });
      if (ncb.checked) { sht.disabled = true; sht.value = '0'; }
      const r = h('div', '', '', 'border:1px solid #B4B4B4;padding:5px 6px;display:flex;align-items:center;gap:5px;flex:none;height:83px;box-sizing:border-box'); r.append(h('label', '', 'Количество', 'width:159px;color:#3C3C3C'), kol, h('span', '', 'УП'));
      const shL = h('span', '', 'ШТ'); r.append(sht, shL); if (t.qadoq <= 1) { sht.style.display = 'none'; shL.style.display = 'none'; }
      m.bd.appendChild(r);
      const sm = h('div', 'yel', '', 'text-align:center;font-size:44px;height:57px;line-height:57px;padding:0;margin-top:24px;flex:none;border:0'); sm.dataset.t = 'qosh-sum'; m.bd.appendChild(sm);
      const dona = () => Math.round(num(kol.value) * t.qadoq + (t.qadoq > 1 ? num(sht.value) : 0));
      const yan = () => { sm.textContent = nfx(nx * dona() / t.qadoq) + ' сум'; };
      kol.oninput = yan; sht.oninput = yan; yan();
      function saq() {
        const d = dona();
        if (d <= 0) return xato('Количество должно быть больше нуля.');
        if (d > maxD) return xato(`Недостаточно товара. Остаток: ${fq(maxD, t.qadoq)}`);
        const ch = cheklov(tid); if (!vozvrat && ch && +ch.max > 0 && d > +ch.max * t.qadoq) return xato(`Превышено максимальное количество в чеке: ${ch.max} уп.`);
        m.yop();
        if (bor) { bor.dona = d; if (bor.kodlar && bor.kodlar.length > qadoqSoni(bor)) bor.kodlar = bor.kodlar.slice(0, qadoqSoni(bor)); qayta(); }
        else qosh(tid, d);
      }
      [kol, sht].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); if (e.key === 'Escape') m.yop(); }));
      setTimeout(() => { kol.focus(); kol.select(); }, 30);
    }
    function cheklov(tid) { return (adm().cheklovlar || []).find(c => c.tovar === tid); }   // «Ограничения на продажу» — kassa nusxasidan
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
      // «Фискализация → Маркировка товара» [T7 42:23]: belgi o'chiq bo'lsa tekshirilmaydi; «На уровне чека» — faqat shu chek, «Вся история» — sotilganlar ham
      const mt = (K().sozl || {}).markTek; if (mt && !mt.yoq) return null;
      if ((!mt || mt.daraja === 'tarix') && (K().sotilganKodlar || []).includes(kod)) return 'Этот код маркировки уже продан.';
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
      const m = oyna('Список добавленных маркировок', 1000, 720);
      m.bd.appendChild(h('div', 'yel', `${esc(t.nom)}<br>(${esc(t.ich)})`, 'text-align:left;font-size:20px'));
      m.bd.appendChild(h('div', '', `Количество:  ${fq(q.dona, t.qadoq).replace(' уп', '')} (${qadoqSoni(q)} уп)`, 'font-size:20px'));
      const st = h('div', '', '', 'font-size:22px;font-weight:700'); const cbs = h('div', '', '', 'margin-left:auto;display:flex;flex-direction:column;gap:4px');
      const onl = inp('', { tur: 'checkbox', t: 'mk-online' }), avz = inp('', { tur: 'checkbox', t: 'mk-avto' }); avz.checked = K().mkAvto !== false; avz.onchange = () => { K().mkAvto = avz.checked; saqla(); };
      [[onl, 'Онлайн проверка (aslbelgisi.uz)'], [avz, 'Автозакрытие окна']].forEach(([c, a]) => { const l = h('label', 'cbl'); l.append(c, document.createTextNode(a)); cbs.appendChild(l); });
      const sr = h('div', 'rr'); sr.append(st, cbs); m.bd.appendChild(sr);
      const ki = inp('', { t: 'kod', w: 640 });
      const r = h('div', 'rr'); r.append(h('label', '', 'Маркировка', 'width:110px'), ki, tugma('Добавить', () => add(), 'pr')); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const bx = tugma('▦ MS Excel', eksport(m, 'Маркировки')); const fr = h('div', 'bar'); fr.appendChild(bx); m.bd.appendChild(fr);
      const chiz2 = () => { const KL = q.kodlar || []; tw.innerHTML = ''; tw.appendChild(jadval([['Маркировка', x => esc(x)], ['Кол-во тов...', () => '1', 'n'], ['Дата', () => sanaRu(D().bugun) + ' ' + vaqt()], ['', (x, k) => `<span data-t="kod-del-${k}" style="color:#E2231A;cursor:pointer">✕</span>`]], KL,
          { jami: [String(KL.length), String(KL.length), '', ''] }));
        tw.querySelectorAll('[data-t^=kod-del]').forEach(e => e.onclick = ev => { ev.stopPropagation(); q.kodlar.splice(+e.dataset.t.slice(8), 1); chiz2(); qayta(); });
        const all = KL.length >= qadoqSoni(q); st.textContent = all ? 'Все маркировки отсканированы' : 'УПАКОВКА'; st.style.color = all ? '#1A2DC8' : '#2E8B2E';
        [ki, r].forEach(x => { x.style.opacity = all ? .45 : 1; }); if (all && avz.checked && KL.length) setTimeout(() => { if (stack.includes(m)) { m.yop(); qayta(); } }, 400); };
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
      const m = oyna('Скидка', 760, tur === 'pos' ? 620 : 380, { tugmalar: [['Сохранить', () => saq(), 'pr']] });
      const base = tur === 'pos' ? q.narx * q.dona / TV(q.tovar).qadoq : j.qatorlar.reduce((a, x) => a + x.narx * x.dona / TV(x.tovar).qadoq, 0);
      if (tur === 'pos') { const bx = h('div', 'box'); [['Наименование', TV(q.tovar).nom], ['Производитель', TV(q.tovar).ich], ['Кол-во', fq(q.dona, TV(q.tovar).qadoq)]].forEach(([a, b]) => bx.appendChild(h('div', 'rr', `<label>${a}</label><span>${esc(b)}</span>`))); m.bd.appendChild(bx);
        m.bd.append(qator('Цена розничная', h('span', '', nf2(q.narx)))); }
      m.bd.append(qator('Сумма розничная', h('span', '', nf2(base))));
      const pf = inp(tur === 'pos' ? (q.cheg && !q.chekdan ? '' : '') : (j.chekCheg && j.chekCheg.foiz ? String(j.chekCheg.foiz) : ''), { t: 'cheg-foiz', w: 160 });
      const ps = inp(tur === 'pos' ? (q.cheg && !q.chekdan ? String(q.cheg) : '') : (j.chekCheg && j.chekCheg.sum ? String(j.chekCheg.sum) : ''), { t: 'cheg-sum', w: 160 });
      const qs = h('span', ''); qs.dataset.t = 'cheg-qolgan';
      m.bd.append(qator('Скидка (процент)', pf), qator('Скидка (сумма)', ps), qator('Сумма розничная со скидкой', qs));
      const yan = () => { const f = num(pf.value), s2 = num(ps.value); qs.textContent = nf2(base - (f ? base * f / 100 : s2)); };
      pf.oninput = () => { if (pf.value) ps.value = ''; yan(); }; ps.oninput = () => { if (ps.value) pf.value = ''; yan(); }; yan();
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
    // Mijozlar ro'yxati — kassa nusxasidan: Admin'da yaratilgan yoki o'zgargan mijoz kassaga sinxronizatsiyadan keyin keladi [T7 17:07].
    // Qarz (balans) — Admin'dagi qiymat: «Баланс (требуется интернет)» onlayn so'raladi [T7 19:16]; kassadagi qarzga sotuv va
    // «Платежи по кредиту» unga faqat sinxronizatsiyada o'tadi [T7 25:53, 32:14] (sim-ombor.js sinx).
    const klient = id => (adm().klientlar || []).find(c => c.id === id) || {};
    const serverQarz = id => ((D().klientlar || []).find(c => c.id === id) || {}).qarz || 0;
    const kutQarz = id => K().cheklar.filter(c => !c.sinx && c.holat === 'Закрыто' && c.kredit && c.klient === id).reduce((a, c) => a + c.kredit.summa, 0)
      - K().pul.filter(p => !p.sinx && p.tur === 'kredit' && p.klient === id).reduce((a, p) => a + p.summa, 0);
    const qarzJami = id => serverQarz(id) + kutQarz(id);   // kredit limiti va to'lov summasi tekshiruvi uchun (ETALONSIZ: xabar matnlari kadrda yo'q)
    const klientTop = s => { const d = String(s).replace(/\D/g, ''); if (d.length < 4) return []; return (adm().klientlar || []).filter(c => c.faol !== false).filter(c => c.karta === d || c.tel.replace(/\D/g, '').endsWith(d) || c.tel.replace(/\D/g, '').includes(d)); };
    // «Применить карту лояльности» va «Проверка баланса» — bitta oyna [B:kassa-mijoz, T7 18:44–19:42, 31:44]
    function klientOyna(rejim, keyin) {   // rejim: 'karta' | 'balans'
      const karta = rejim === 'karta';
      const m = oyna(karta ? 'Применить карту лояльности' : 'Проверка баланса', karta ? 900 : 1000, 660, { tugmalar: [[karta ? 'Применить карту лояльности' : 'Закрыть', () => (karta ? qoll() : m.yop()), 'pr']] });
      m.bd.appendChild(h('div', '', 'Отсканируйте карту лояльности или введите номер телефона клиента.'));
      const qq = inp('', { t: 'klient-q', w: 560 });
      const r = h('div', 'rr'); r.append(qq, tugma('Поиск', () => izla(), 'pr')); m.bd.appendChild(r);
      const vr = h('div', 'tw', '', 'max-height:150px;min-height:0;display:none'); m.bd.appendChild(vr);   // bir nechta mos mijoz — variantlar [T7 18:44]
      const box = h('div', 'box', '<b>Клиент</b>'); m.bd.appendChild(box);
      const F = {};
      [['Клиент', 'kl'], ['День рождения', 'dr'], ['Телефон', 'tel'], ['Скидка', 'sk'], ['Кредит лимит', 'lim'], ['Рассрочка (День)', 'ras'], ['Баланс (требуется интернет)', 'bal']]
        .forEach(([a, k]) => { F[k] = h('span', ''); if (k === 'bal') F[k].dataset.t = 'balans'; box.appendChild(qator(a, F[k])); });
      const yoqXabar = h('div', 'red', ''); m.bd.appendChild(yoqXabar);
      let top = null;
      const korsat = c => { top = c || null; yoqXabar.innerHTML = '';
        F.kl.textContent = c ? c.fio : ''; F.dr.textContent = c && c.tug ? sanaRu(c.tug) : ''; F.tel.textContent = c ? c.tel : ''; F.sk.textContent = c ? nf2(c.skidka || 0) : '';
        F.lim.textContent = c ? nf2(c.limit || 0) : ''; F.ras.textContent = c ? String(c.rassrochka || 0) : '';
        const q = c ? serverQarz(c.id) : 0; F.bal.textContent = c ? (q ? '-' + nf(q) : '0') : ''; F.bal.className = c && q ? 'red' : ''; };
      function izla() {
        const L = klientTop(qq.value); vr.style.display = 'none'; vr.innerHTML = '';
        if (!L.length) { korsat(null); yoqXabar.innerHTML = '<b data-t="klient-yoq">Клиент не найден.</b>'; return; }   // ETALONSIZ matn
        if (L.length > 1) { vr.style.display = ''; vr.appendChild(jadval([['Клиент', c => esc(c.fio)], ['Телефон', c => esc(c.tel)], ['Скидочная карта', c => esc(c.karta)]], L, { bos: c => korsat(c), ikki: c => { korsat(c); if (karta) qoll(); } })); korsat(null); return; }
        korsat(L[0]);
      }
      function qoll() { if (!top) return xato('Сначала найдите клиента.'); m.yop(); keyin && keyin(top); }
      qq.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { if (top && karta && klientTop(qq.value)[0] === top) qoll(); else izla(); } });
      setTimeout(() => qq.focus(), 30);
    }

    // ---------- to'lov oynasi ----------
    // «Оплата» [B:kassa-cheki kadr 614 s, T7 10:09]: К оплате; Способ оплаты: UzCard ▾ / Наличный / Сдачи (Недостача); Примечание; «Без чека»; Без чека · Карта лояльности · Оплата.
    // F12 (aralash) — haqiqiy 2.0.2.16 dan (19.12.2026), alohida ro'yxatli ko'rinish.
    // «Возврат» [B:kassa-cheki k0140]: К оплате; Способ оплаты: UzCard / Наличный / Излишка; Примечание; «Возврат без чека», «Возврат».
    function tolovOyna(usul, o = {}) {
      const j = joriy();
      if (smenaYoq()) return;
      if (!j.qatorlar.length) return xato('Чек пуст. Добавьте товар.');
      if (!j.vozvrat) {   // majburiy markirovka (Admin → «Сделать обязательным сканирование…», kassaga sinxronizatsiya bilan keladi) [B:kassa-markirovka, R16 16-07-10]
        const kam = j.qatorlar.find(q => TV(q.tovar).markirovka && (q.kodlar || []).length < qadoqSoni(q));
        if (kam && snap().majMark) {
          return xato('<b>RU: ⚠ Предупреждение</b><br>Оплата невозможна!<br>В чеке есть товары с обязательной маркировкой без введённого кода.<br>Перед продолжением введите коды маркировки.'
            + '<br><br><b>UZ: ⚠ Ogohlantirish</b><br>To\'lovni amalga oshirib bo\'lmaydi!<br>Chekda markirovkasi kiritilmagan majburiy tovarlar mavjud.', 'Предупреждение', '#1F6DCB', 'i', 430);
        }
      }
      const voz = !!j.vozvrat, T = jami();
      const kl = j.klient ? klient(j.klient) : null;
      let tolandi = false, qayta2 = false;
      const tug = o.tugadi ? { yopilsa: () => { if (!qayta2) o.tugadi(tolandi); } } : {};
      // haqiqiy 2.0.2.16 (19.12.2026): F9/F10/F11 — 457×490: kulrang sarlavhali «К оплате» (sariq, 32 px), «Способ оплаты» — karta turi yorlig'i + summa, Наличный, Сдачи;
      // F12 (aralash) — 478×529: ro'yxat Наличный / UzCard / HUMO / Единый QR / UDS (har biriga summa), pastida «Недостача/Сдачи»; Примечание, ☐ Без чека; Без чека · Карта лояльности · … Оплата
      const aral = !voz && !usul;
      const m = oyna(voz ? 'Возврат' : 'Оплата', aral ? 478 : 457, (aral ? 529 : 490) + (kl && !voz ? 90 : 0), Object.assign({ tugmalar: voz ? [['Возврат без чека', () => yop(true), 'pr'], ['Возврат', () => yop(), 'pr']]
        : [['Без чека', () => yop(true), 'pr'], ['Карта лояльности', () => { qayta2 = true; m.yop(); klientOyna('karta', c => { j.klient = c.id; qayta(); tolovOyna(usul, o); }); }], ['Оплата', () => yop(), 'pr']] }, tug));
      m.bd.style.cssText += ';padding:5px 4px 4px;gap:6px;font-size:20px;color:#3C3C3C';
      m.ft.style.cssText += ';justify-content:flex-start;border-top:1px solid #B4B4B4;padding:3px 4px 4px;gap:4px';
      [...m.ft.children].forEach((bt, i) => { bt.style.height = '27px'; bt.style.fontSize = '20px'; bt.style.padding = '0 8px'; if (i === m.ft.children.length - 1) { bt.style.marginLeft = 'auto'; bt.style.width = '120px'; } });
      const guruh = sar => { const g = h('div', '', '', 'border:1px solid #C8C8C8;flex:none'); g.appendChild(h('div', '', sar, 'background:#DCDCDC;color:#555;font-weight:700;font-size:15px;height:24px;line-height:24px;padding-left:10px')); return g; };
      const STR = "background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='4'%3E%3Cpath d='M0 0h6L3 4z' fill='%23666'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 5px center;";
      const katta = (i, h0 = 42) => { i.style.cssText += `;height:${h0}px;font-size:32px;text-align:right;padding:0 16px 0 4px;box-sizing:border-box;width:100%;min-width:0;` + STR; return i; };
      const kSkid = kl && !voz ? Math.round(T * (kl.skidka || 0) / 100) : 0, KO = T - kSkid;
      const b1 = guruh('К оплате'); b1.appendChild(h('div', '', `${voz ? '-' : ''}${nf(KO)} сум`, 'background:#FFFF00;height:42px;line-height:42px;font-size:32px;text-align:right;margin:4px 4px 4px 4px;padding-right:2px;color:#000')); b1.lastChild.dataset.t = 'k-oplate'; m.bd.appendChild(b1);
      if (kl && !voz) m.bd.appendChild(h('div', 'box', `<b>Скидка</b><div class="rr"><label>Скидка</label><span data-t="skidka">${nf2(kl.skidka || 0)}</span></div><div class="rr"><label>Сумма скидки</label><span data-t="summa-skidki">${nf(kSkid)}</span></div>`));
      const b2 = guruh('Способ оплаты'); m.bd.appendChild(b2);
      const kTur = sel(voz ? ['UzCard', 'HUMO'] : ['UzCard', 'HUMO', 'Единый QR', 'UDS'], usul === 'HUMO' ? 'HUMO' : usul === 'QR' ? 'Единый QR' : usul === 'UDS' ? 'UDS' : 'UzCard', { t: 'karta-tur' });   // chap paneldagi «UDS» — shu oyna, karta turi UDS (haqiqiy 2.0.2.16, 21.12.2026)
      kTur.style.cssText += ';appearance:none;-webkit-appearance:none;border:0;background:transparent;font-size:20px;color:#3C3C3C;padding:0;width:141px;cursor:pointer';
      const kS = katta(inp(usul === 'karta' || usul === 'HUMO' || usul === 'QR' || usul === 'UDS' ? String(KO) : '', { t: 'karta-sum' }));
      const nS = katta(inp(usul === 'nal' ? String(KO) : '', { t: 'nal-sum' }));
      const sdL = h('label', '', voz ? 'Излишка' : 'Сдачи'), sdV = h('div', '', '', 'height:42px;line-height:42px;font-size:32px;text-align:right;padding-right:16px;border:1px solid #DADADA;background:#F4F4F4;box-sizing:border-box;' + STR); sdV.dataset.t = 'sdachi';
      const QT = {};   // F12 ro'yxatidagi karta summalari
      if (!aral) {
        const gr = h('div', '', '', 'display:grid;grid-template-columns:141px minmax(0,1fr);gap:8px 4px;align-items:center;padding:5px 5px 4px'); b2.appendChild(gr);
        gr.append(kTur, kS, h('label', '', 'Наличный'), nS, sdL, sdV);
      } else {
        const tb = h('div', '', '', 'margin:4px 4px 4px;border:1px solid #C8C8C8;background:#fff'); tb.dataset.t = 'f12-grid'; b2.appendChild(tb);
        [['Наличный', nS], ['UzCard'], ['HUMO'], ['Единый QR'], ['UDS']].forEach(([nom, el], i) => {
          const r = h('div', '', '', 'display:grid;grid-template-columns:211px 1fr;height:39px;border-top:' + (i ? '1px solid #C8C8C8' : '0'));
          const lb = h('div', '', nom, 'font-size:24px;line-height:39px;padding-left:6px;border-right:1px solid #C8C8C8;color:#1E1E1E' + (i ? '' : ';background:#1F6DCB;color:#fff'));
          const inpt = el || inp('', { t: 'f12-' + nom }); if (!el) QT[nom] = inpt;
          inpt.style.cssText += ';height:38px;font-size:24px;text-align:right;border:0;padding:0 6px;background-image:none;width:100%;box-sizing:border-box';
          r.append(lb, inpt); tb.appendChild(r); });
        const nd = h('div', '', '', 'display:grid;grid-template-columns:149px 1fr;align-items:center;padding:4px 4px 4px'); nd.append(sdL, sdV); m.bd.appendChild(nd);
        sdV.style.height = '44px'; sdV.style.lineHeight = '44px'; sdV.style.fontSize = '30px';
      }
      const kartSum = () => aral ? Object.values(QT).reduce((x, i) => x + num(i.value), 0) : num(kS.value);
      const kartTur = () => aral ? (Object.keys(QT).find(k => num(QT[k].value) > 0) || '') : kTur.value;
      const izoh = inp('', { t: 'primechanie' }); izoh.style.cssText += ';flex:1;height:30px;font-size:18px';
      const pr = h('div', '', '', 'display:flex;align-items:center;gap:0;flex:none'); pr.append(h('label', '', 'Примечание', 'width:' + (aral ? 148 : 145) + 'px'), izoh); m.bd.appendChild(pr);
      const bezCb = inp('', { tur: 'checkbox', t: 'bez-chek' }); if (!voz) { const bl = h('label', 'cbl', '', 'gap:2px;flex:none'); bl.append(bezCb, document.createTextNode('Без чека')); m.bd.appendChild(bl); }
      const hisob = () => { const p = kartSum() + num(nS.value), d = p - KO;
        if (d >= 0) { sdL.textContent = voz ? 'Излишка' : 'Сдачи'; sdL.style.color = ''; sdV.style.backgroundColor = '#F4F4F4'; sdV.style.color = '#1E1E1E'; sdV.textContent = d ? nf(d) : ''; }
        else { sdL.textContent = 'Недостача'; sdL.style.color = ''; sdV.style.backgroundColor = '#FFFF00'; sdV.style.color = '#E2231A'; sdV.innerHTML = `-&nbsp;&nbsp; ${nf(-d)}`; } return d; };
      [kS, nS, ...Object.values(QT)].forEach(i => { i.oninput = hisob; i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') yop(); if (e.key === 'Escape') m.yop(); }); });
      izoh.addEventListener('keydown', e => e.stopPropagation());
      hisob();
      function yop(bez) {
        bez = bez || bezCb.checked;
        const kart = kartSum(), nal = num(nS.value), d = kart + nal - KO;
        if (kart > KO) return xato('Сумма по карте не может превышать сумму к оплате.');   // ETALONSIZ matn
        if (bez && !voz && K().virtual[F()]) return xato('Касса подключена к виртуальной кассе (ОФД): продажа «Без чека» невозможна. Чек будет фискализирован.<br><span class="mut">Virtual kassaga ulangan kassada «Без чека» ishlamaydi.</span>');   // ETALONSIZ matn [T7 10:09]
        if (voz) { tolandi = true; m.yop(); return vozvratYop({ nal: -Math.max(0, nal + Math.min(0, d)), karta: -kart, kartaTur: kart ? kartTur() : '' }, izoh.value); }
        const tolov = { nal: nal - Math.max(0, d), karta: kart, kartaTur: kart ? kartTur() : '', kredit: 0, qabul: nal, sdacha: Math.max(0, d) };
        if (d < 0) {
          if (!kl) return xato(`Недостаточно средств. Недостача: ${nf(-d)} сум.<br><span class="mut">Qarzga sotish uchun avval mijoz kartasini qo'llang («Карта лояльности»).</span>`);   // ETALONSIZ
          if (qarzJami(kl.id) + (-d) > (kl.limit || 0)) return xato(`Превышен кредит лимит клиента (${nf(kl.limit || 0)}).`);   // ETALONSIZ
          tolov.kredit = -d; tolov.nal = nal;
          return kreditOyna(kl, KO, kart + nal, kun => { tolov.muddat = SIM_kun(kun); tolov.kun = kun; tolandi = true; m.yop(); sotuvYop(tolov, izoh.value, bez, kSkid); });
        }
        tolandi = true; m.yop(); sotuvYop(tolov, izoh.value, bez, kSkid);
      }
      setTimeout(() => { const f = usul === 'karta' || usul === 'HUMO' || usul === 'QR' || usul === 'UDS' ? kS : nS; f.focus(); f.select(); }, 30);   // F12 da — «Наличный» qatori
    }
    const SIM_kun = n => AdminData.kunQosh(D().bugun, +n || 0);
    // «Подтверждение» (qarz) [B:kassa-mijoz 1240–1255 s, T7 20:36]: uch qator matn, «Отсрочка платежа» — День / Дата (kun mijozning «Рассрочка (День)» idan), Отмена · Продолжить
    function kreditOyna(kl, summa, opl, ok) {
      const m = oyna('Подтверждение', 820, 470, { tugmalar: [['Отмена', () => m.yop()], ['Продолжить', () => saq(), 'pr']] });
      m.bd.appendChild(h('div', 'red', `Сумма по позиции равна ${nf2(summa)}<br>Сумма оплаты равна ${nf2(opl)}<br><br>Сумма недостача ${nf2(opl - summa)} продолжить ?`));
      const g = h('div', 'box', '<b>Отсрочка платежа</b>'); m.bd.appendChild(g);
      const kun = inp(String(kl.rassrochka || 0), { t: 'kredit-kun', w: 200 }), sa = h('span', '', sanaRu(SIM_kun(kl.rassrochka || 0))); sa.dataset.t = 'kredit-sana';
      g.append(qator('День', kun), qator('Дата', sa));
      kun.oninput = () => { sa.textContent = sanaRu(SIM_kun(num(kun.value))); };
      function saq() { const n = Math.max(0, num(kun.value)); m.yop(); ok(n); }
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
      // qarz — Admin'ga (mijoz balansiga) sinxronizatsiyada o'tadi
      if (tolov.kredit) c.kredit = { summa: tolov.kredit, muddat: tolov.muddat };
      K().joriy = K().ikkinchi || null; K().ikkinchi = null; ui.cur = -1; saqla(); chiz();
      const tl = [tolov.nal ? `naqd ${nf(tolov.nal)}` : '', tolov.karta ? `${tolov.kartaTur} ${nf(tolov.karta)}` : '', tolov.kredit ? `qarz ${nf(tolov.kredit)}` : ''].filter(Boolean).join(' + ');
      toast(`Chek №${c.n} yopildi: ${nf(c.jami - c.klientCheg)} so'm (${tl})${bez ? ', «Без чека»' : ''}${tolov.sdacha ? '. Qaytim: ' + nf(tolov.sdacha) : ''}.`);
      avtoOtkaz(c);
    }
    // «Автоотказ» [T7 37:29–38:16; B:kassa-otkaz]: menyuda yoqiladi (shartlar oynasi → «Да» → ✓). Yoqilgan bo'lsa, sotuvdan keyin shartlarga mos tovar
    // otkazga O'ZI yoziladi (so'ramaydi): 1) qolmagan yoki 1 qadoqdan kam; 2) oxirgi 10 kunda sotilgan (hozir sotildi); 3) «Ассортимент исключений» da yo'q.
    // Miqdor — «Мин. / Макс. остаток» dagi minimal qoldiq (qadoq), ko'rsatilmagan bo'lsa — 1 qadoq.
    const AVTO_MATN = ['1. Если не осталось или осталось менее 1 упаковки.', '2. Если продано за последние 10 дней.', '3. Если не входит в «Асортимент исключений».'];
    const AVTO_IZOH = ['При выполнении всех вышеперечисленных условий товар будет добавлен в отказу.', 'Количество товара будет взято из минимального остатка (Админ -> Доп. функции -> Мин. / Макс. остаток).',
      'Если товар не указан в минимальном остатке, количество отказа будет равно одной упаковке.'];
    function avtoOtkazOyna() {
      if (K().autoOtkaz) { K().autoOtkaz = false; saqla(); toast('«Автоотказ» o\'chirildi.'); return; }   // qayta bosilsa belgi yo'qoladi [T7 38:16]
      const m = oyna('Автоотказ', 1000, 420, { tugmalar: [['Да', () => { K().autoOtkaz = true; saqla(); m.yop(); toast('«Автоотказ» yoqildi — menyuda ✓.'); }, 'pr'], ['Нет', () => m.yop()]] });
      m.bd.innerHTML = `<div>${AVTO_MATN.join('<br>')}</div><div>${AVTO_IZOH.join('<br>')}</div>`;
    }
    function avtoOtkaz(c) {
      if (!K().autoOtkaz) return;
      const ist = new Set([...(K().istisno || []), ...(adm().istisnolar || []).map(x => x.tovar)]);
      const mm = tid => (adm().minmax || []).find(x => x.tovar === tid);
      const L = c.qatorlar.map(q => q.tovar).filter((t, i, a) => a.indexOf(t) === i && qol(t) < TV(t).qadoq && !ist.has(t)
        && !K().otkazlar.some(o => o.filial === F() && o.tovar === t && o.avto && !o.sinx));
      if (!L.length) return;
      L.forEach(t => otkazQosh(t, (mm(t) && +mm(t).min) || 1, '', true));
      toast('«Автоотказ»: otkazga yozildi — ' + L.map(t => TV(t).nom).join(', '));
    }

    // ---------- kechiktirish (Отложить) ----------
    function otlozhit() {
      const j = joriy(); if (j.vozvrat) return;
      if (!j.qatorlar.length) return xato('Чек пуст.');
      const m = oyna('Подтверждения', 900, 420, { tugmalar: [['Да', () => saq(), 'pr'], ['Нет', () => m.yop()]] });
      m.bd.appendChild(h('div', '', 'Хотите отложить чек? Найдите его в истории чеков, чтобы продолжить его позже.'));
      // «Штрих-код» / «Список товаров» — chop etiladigan qog'ozchaga nima chiqishi (printer yo'q — faqat belgi saqlanadi)
      const cb1 = inp('', { tur: 'checkbox', t: 'otl-shtrix' }), cb2 = inp('', { tur: 'checkbox', t: 'otl-royxat' }); cb1.checked = true;
      const cr = h('div', 'bar'); [[cb1, 'Штрих-код'], [cb2, 'Список товаров']].forEach(([c, t]) => { const l = h('label', 'cbl'); l.append(c, document.createTextNode(t)); cr.appendChild(l); }); m.bd.appendChild(cr);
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
    function davomEt(c, ichida) {   // ichida — «Отложенные чеки» oynasidagi to'lov tugmasidan (oynalar yopilmaydi)
      const j = joriy();
      if (j.qatorlar.length || j.vozvrat) { xato('Сначала закройте или отложите текущий чек.'); return false; }
      K().joriy = { qatorlar: c.qatorlar.map(q => Object.assign({}, q, { kodlar: (q.kodlar || []).slice() })), chekCheg: null, klient: c.klient || null, vozvrat: null, otlN: c.n };
      c.holat = 'Продолжено'; ui.cur = -1; qayta();
      if (!ichida) { stack.slice().reverse().forEach(o => o.yop()); toast(`Chek №${c.n} davom ettirildi — to'lovni qabul qiling.`); }
      return true;
    }

    // ---------- qaytarish ----------
    function vozvratBosh(c) {
      // ruxsat — Admin → Пользователи → Доступы → KASSA → История чеков → «Возврат от клиента» (kirishdagi nusxa)
      if (!ruxsat('Касса/История чеков/Возврат от клиента')) return xato('У вас нет доступа к возврату. Обратитесь к администратору.<br><span class="mut">Admin → Пользователи → Доступы → KASSA → История чеков → «Возврат от клиента».</span>');   // ETALONSIZ matn
      if (smenaYoq()) return;
      const j = joriy(); if (j.vozvrat) return xato('Сначала завершите текущий возврат.');
      if (K().ikkinchi) return xato('Сначала закройте или отложите текущий чек.');
      // haqiqiysida qaytarish sotuv yorlig'i yonida alohida «Чек №N - Возврат» yorlig'ida ochiladi [B:kassa-cheki k0130]
      if (j.qatorlar.length) K().ikkinchi = j;
      const L = c.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona - ((c.qaytdi || {})[q.tovar] || 0), narx: q.narx, cheg: q.cheg ? Math.round(q.cheg * (q.dona - ((c.qaytdi || {})[q.tovar] || 0)) / q.dona) : 0, kodlar: [] }))
        .filter(q => q.dona > 0).map(q => Object.assign(q, { maxDona: q.dona }));
      if (!L.length) return xato('По этому чеку всё уже возвращено.');
      K().joriy = { qatorlar: L, chekCheg: null, klient: null, vozvrat: { asos: c.n }, otlN: null };
      ui.cur = -1; stack.slice().reverse().forEach(o => o.yop()); qayta();
      toast('«Возврат» yorlig\'i ochildi. Qaytarilmaydigan qatorlarni tanlab Delete bilan o\'chiring yoki miqdorini o\'zgartiring, keyin «Наличные (F9)».');
    }
    function vozvratYop(tolov, izoh) {
      const j = joriy(), s = smena(), asos = K().cheklar.find(c => c.n === j.vozvrat.asos);
      const c = { n: K().chekN++, filial: F(), sana: D().bugun, vaqt: vaqt(), kassir: user(), smena: s.n, tip: 'Возврат', holat: 'Закрыто',
        qatorlar: j.qatorlar.map(q => ({ tovar: q.tovar, dona: q.dona, narx: q.narx, cheg: q.cheg || 0, kodlar: [] })), jami: jami(), klientCheg: 0, tolov, izoh: izoh || '', asos: asos ? asos.n : null, sinx: false };
      K().cheklar.push(c);
      if (asos) { asos.qaytdi = asos.qaytdi || {}; c.qatorlar.forEach(q => { asos.qaytdi[q.tovar] = (asos.qaytdi[q.tovar] || 0) + q.dona; }); }
      c.qatorlar.forEach(q => { const x = snap().t[q.tovar] || (snap().t[q.tovar] = { dona: 0, narx: q.narx, muddat: '', seriya: '' }); x.dona += q.dona; });
      K().joriy = K().ikkinchi || null; K().ikkinchi = null; ui.cur = -1; saqla(); chiz();
      toast(`Qaytarish cheki №${c.n}: ${nf(c.jami)} so'm mijozga qaytarildi (pushti chek).`);
    }

    // ---------- otkaz ----------
    function otkazQosh(tid, soni, izoh, avto) { K().otkazlar.push({ id: 'o' + Date.now() % 1e7 + K().otkazlar.length, filial: F(), sana: D().bugun, vaqt: vaqt(), tovar: tid, soni, izoh: izoh || '', kim: user(), avto: !!avto, sinx: false }); saqla(); }
    function otkazOyna(tid) {
      // haqiqiy 2.0.2.16 (19.12.2026): 649×210, sarlavhada belgi yo'q; «Наименование, штрих-код» ustida, ostida ochiladigan ro'yxat (▾); Количество 0 ▾, Примечания; o'ngda faqat «Сохранить»
      const m = oyna('Отказ', 649, 210, { tugmalar: [['Сохранить', () => saq()]], belgisiz: true });
      m.ft.firstChild.style.minWidth = '100px'; m.bd.style.gap = '3px'; m.bd.style.position = 'relative'; m.bd.style.overflow = 'visible'; m.el.style.overflow = 'visible';
      let tan = tid || null;
      const q = inp(tid ? TV(tid).nom : '', { t: 'otkaz-q' }); q.style.width = '100%'; q.style.boxSizing = 'border-box';
      q.style.background = '#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%278%27 height=%274%27%3E%3Cpath d=%27M0 0h8L4 4z%27 fill=%27%23777%27/%3E%3C/svg%3E") no-repeat right 8px center';
      m.bd.append(h('label', '', 'Наименование, штрих-код', 'color:#333'), q);
      const tw = h('div', 'tw', '', 'position:absolute;left:8px;right:8px;top:58px;height:260px;z-index:5;display:none;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)'); m.bd.appendChild(tw);
      const kol = inp('0', { t: 'otkaz-kol' }), iz = inp('', { t: 'otkaz-izoh' }); kol.style.textAlign = 'right'; kol.style.paddingRight = '22px'; kol.style.background = q.style.background;
      [['Количество', kol], ['Примечания', iz]].forEach(([l, e]) => { const r = qator(l, e); r.firstChild.style.width = '206px'; e.style.flex = '1'; e.style.width = 'auto'; m.bd.appendChild(r); });
      const ch = () => { const s = q.value.trim().toLowerCase(); const L = D().tovarlar.filter(t => !s || t.nom.toLowerCase().includes(s) || lat(t.nom).includes(lat(s))).slice(0, 40);
        tw.innerHTML = ''; tw.appendChild(jadval([['Наименование', t => esc(t.nom)], ['Производитель', t => esc(t.ich)], ['Остаток', t => fq(qol(t.id), t.qadoq)], ['Штрих-код', t => t.shtrix]], L,
          { cls: t => t.id === tan ? 'sel' : '', bos: t => { tan = t.id; q.value = t.nom; tw.style.display = 'none'; }, ikki: t => { tan = t.id; q.value = t.nom; tw.style.display = 'none'; kol.focus(); kol.select(); } }));
        [...tw.querySelectorAll('tbody tr')].forEach((tr, i) => tr.dataset.t = 'otkaz-' + L[i].nom); };
      q.oninput = () => { tan = null; ch(); tw.style.display = ''; };   // ro'yxat yozilganda ochiladi
      function saq() { if (!tan) return xato('Выберите товар из справочника.'); const n = num(kol.value); if (n <= 0) return xato('Укажите количество.'); otkazQosh(tan, n, iz.value); m.yop(); toast(`Otkaz yozildi: ${TV(tan).nom} — ${n}.`); }
      [q, kol, iz].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { if (i === q) { const f = tw.querySelector('tbody tr'); if (f && !tan) f.click(); tw.style.display = 'none'; kol.focus(); kol.select(); } else saq(); } }));
      ch(); setTimeout(() => q.focus(), 30);
    }
    function otkazRoyxat() {
      // haqiqiy 2.0.2.16 (19.12.2026): 1000×480; Дата с (bugundan 7 kun oldin) / по, «Обновить»; pastki tugma va jami yo'q
      const m = oyna('Отказы', 1000, 480);
      const d1 = inp(AdminData.kunQosh(D().bugun, -7), { tur: 'date', t: 'ot-d1', w: 120 }), d2 = inp(D().bugun, { tur: 'date', t: 'ot-d2', w: 120 }), bOb = tugma('⟳ Обновить', () => ch()); bOb.style.minWidth = '120px';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по', 'margin-left:10px'), d2, bOb); m.bd.appendChild(bar); [d1, d2].forEach(i => i.onchange = () => ch());
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().otkazlar.filter(o => o.filial === F() && o.sana >= d1.value && o.sana <= d2.value).slice().reverse(); tw.innerHTML = '';
      tw.appendChild(jadval([['', () => ''], ['Добавлено', o => sanaRu(o.sana) + ' ' + o.vaqt], ['Наименование', o => esc(TV(o.tovar).nom)], ['Кол-во', o => nf(o.soni), 'n'], ['Примечания', o => esc(o.izoh || (o.avto ? 'Автоотказ' : ''))], ['Добавил', o => esc(o.kim)]], L, { w: [24, 155, 354, 75, 157, 175] })); };   // «Статус» ustuni haqiqiysida yo'q (19.12.2026)
      ch();
    }

    // ---------- Cheki ----------
    const tolovMatn = c => { const t = c.tolov || {}; return [t.nal ? 'Наличные' : '', t.karta ? t.kartaTur : '', t.kredit ? 'Кредит' : ''].filter(Boolean).join(' + ') || (c.holat === 'Отложено' ? '' : 'Наличные'); };
    const chSum = c => c.jami - (c.klientCheg || 0), chCheg = c => c.qatorlar.reduce((a, q) => a + (q.cheg || 0), 0) + (c.klientCheg || 0);
    const ishora = c => c.tip === 'Возврат' ? '-' : '';
    // «Чеки» [B:kassa-cheki, T7 49:10–52:40]: Дата с/по, Поиск, «Все ▾» (kassirlar), Обновить, «Удаленные», «▷ Продолжить» (faqat kechiktirilgan), «↶ Возврат»;
    // ustunlar Номер · Фи... · DMED · Смена · Дата и время · Статус · Кассир · Позиции · Сумма розничная · Сумма скидки · Сумма НДС · Тип · Примечан. + jami qatori;
    // pastda «Печать», «Экспорт»; tanlangan chek tovarlari ostki jadvalda. «Фи...»/«DMED» qiymatlari kadrda bo'sh — ETALONSIZ (bo'sh qoladi).
    // To'lov turi ustuni haqiqiy «Чеки» da ko'rinmaydi: tanlangan chek ostida «Оплата» qatori — ETALONSIZ (kurs vazifasi uchun).
    // «Новый чек» (F4; «Чеki» menyusi) — smena yopiq bo'lsa xato; ochiq chek bo'sh bo'lmasa — avval yopish/kechiktirish (bitta yorliq — ETALONSIZ)
    function yangiChek() { if (smenaYoq()) return; const j = joriy(); if (j.qatorlar.length || j.vozvrat) return xato('Сначала закройте или отложите текущий чек.'); K().joriy = null; ui.cur = -1; qayta(); }
    function cheklarOyna() {
      const m = oyna('Чеки', 1366, 768, { max: true });   // o'lcham — haqiqiy 2.0.2.16
      const S = { sel: null };
      const bar = h('div', 'bar'); m.bd.appendChild(bar);
      const d1 = inp(D().bugun, { tur: 'date', t: 'chek-d1', w: 120 }), d2 = inp(D().bugun, { tur: 'date', t: 'chek-d2', w: 120 }), qq = inp('', { t: 'chek-q', w: 200 });   // kengliklar — haqiqiy 2.0.2.16
      // kim — «Все» yoki bitta kassir; «История чеков просмотр» ruxsati bo'lmasa faqat o'z cheklari («История моих чеков»)
      const hamma = ruxsat('Касса/История чеков/История чеков просмотр');
      const kim = sel(hamma ? [['', 'Все'], ...loginlar().map(x => [x, x])] : [[user(), user()]], hamma ? (K().chekKim || '') : user(), { t: 'chek-kim', w: 200 }); bar.style.paddingLeft = '20px'; bar.style.flexWrap = 'nowrap';
      const ud = inp('', { tur: 'checkbox', t: 'chek-ud' }); const udL = h('label', 'cbl'); udL.append(ud, document.createTextNode('Удаленные'));
      const bD = tugma('▷ Продолжить', () => S.sel && davomEt(S.sel), 'off'), bV = tugma('↶ Возврат', () => S.sel && vozvratBosh(S.sel), 'off');
      bD.dataset.t = 'b-Продолжить'; bV.dataset.t = 'b-Возврат';
      const bOb = tugma('⟳ Обновить', () => chiz2()); bOb.dataset.t = 'b-Обновить';
      bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, h('span', '', 'Поиск'), qq, kim, bOb, udL, bD, bV);
      const tw = h('div', 'tw', '', 'flex:1.3'); m.bd.appendChild(tw);
      const bar2 = h('div', 'bar'); m.bd.appendChild(bar2);
      const bP = tugma('🖶 Печать', () => S.sel && nusxa(S.sel), 'off'); bP.dataset.t = 'b-Печать';
      const bE = tugma('▦ Экспорт', eksport(m, 'Чеки')); bE.dataset.t = 'b-Экспорт';
      bar2.append(bP, bE);
      const tw2 = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw2);
      const tl = h('div', '', ''); tl.dataset.t = 'chek-oplata'; m.bd.appendChild(tl);
      [d1, d2, qq].forEach(i => { i.onchange = () => chiz2(); i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') chiz2(); }); });
      kim.onchange = () => { K().chekKim = kim.value; chiz2(); }; ud.onchange = () => chiz2();
      function royxat() {
        const s = qq.value.trim().toLowerCase();
        return K().cheklar.filter(c => c.filial === F() && c.sana >= d1.value && c.sana <= d2.value && (!kim.value || c.kassir === kim.value) && (ud.checked ? c.holat === 'Удалено' : c.holat !== 'Удалено')
          && (!s || String(c.n).includes(s) || (c.zametka || '').toLowerCase().includes(s) || (c.izoh || '').toLowerCase().includes(s) || c.qatorlar.some(q => TV(q.tovar).nom.toLowerCase().includes(s)))).slice().reverse();
      }
      function chiz2() {
        const L = royxat(); tw.innerHTML = '';
        const ust = [['Номер', c => c.n, 'n'], ['Фи...', () => '<span class="cb0"></span>', 'c'], ['DMED', () => '<span class="cb0"></span>', 'c'], ['Смена', c => c.smena || '', 'n'], ['Дата и время', c => sanaRu(c.sana) + ' ' + c.vaqt], ['Статус', c => c.holat], ['Кассир', c => esc(c.kassir)],
          ['Позиции', c => c.qatorlar.length, 'n'], ['Сумма розничная', c => ishora(c) + nf2(chSum(c)), 'n'], ['Сумма скидки', c => nf2(chCheg(c)), 'n'], ['Сумма НДС', c => ishora(c) + nf2(chSum(c) * 12 / 112), 'n'],
          ['Тип', c => c.tip], ['Примечан.', c => esc(c.izoh || c.zametka || '')]];
        const zz = (f) => L.reduce((a, c) => a + (c.tip === 'Возврат' ? -1 : 1) * f(c), 0);
        const t = jadval(ust, L, { cls: c => (c.tip === 'Возврат' ? 'pk' : c.holat === 'Отложено' ? 'otl' : '') + (S.sel === c ? ' sel' : ''), bos: c => { S.sel = c; tanCh(); }, ikki: c => { S.sel = c; if (c.holat === 'Отложено') davomEt(c); },
          jami: [String(L.length), '', '', '', '', '', '', String(L.reduce((a, c) => a + c.qatorlar.length, 0)), nf2(zz(chSum)), nf2(L.reduce((a, c) => a + chCheg(c), 0)), nf2(zz(chSum) * 12 / 112), '', ''] });
        [...t.tBodies[0].rows].forEach((tr, i) => { if (L[i]) tr.dataset.t = 'chek-' + L[i].n; });
        tw.appendChild(t); if (!L.includes(S.sel)) S.sel = null; tanCh();
      }
      function tanCh() {
        const c = S.sel; tw2.innerHTML = ''; tl.innerHTML = '';
        bV.classList.toggle('off', !c || c.tip !== 'Продажа' || c.holat !== 'Закрыто'); bP.classList.toggle('off', !c || c.holat !== 'Закрыто'); bD.classList.toggle('off', !c || c.holat !== 'Отложено');
        const Q = c ? c.qatorlar : [];
        const sm = q => qatorSum(q, TV(q.tovar));
        tw2.appendChild(jadval([['', () => ''], ['№', (q, i) => i + 1, 'n'], ['Наименование', q => esc(TV(q.tovar).nom)], ['Производитель', q => esc(TV(q.tovar).ich)], ['Кол-во', q => ishora(c) + fq(q.dona, TV(q.tovar).qadoq)],
          ['Марк...', q => TV(q.tovar).markirovka ? CBX(true).replace('class="cb"', '') : ''], ['Марки...', q => (q.kodlar || []).length ? (q.kodlar || []).length : ''], ['Цена розни...', q => nf2(q.narx), 'n'],
          ['Серия', q => esc((snap().t[q.tovar] || {}).seriya || '')], ['Срок годн...', q => sanaRu((snap().t[q.tovar] || {}).muddat)], ['Сумма рознич...', q => ishora(c) + nf2(sm(q)), 'n'], ['Сумма скид...', q => nf2(q.cheg || 0), 'n']], Q,
          { jami: ['', '', String(Q.length), '', '', '', '', '', '', '', Q.length ? nf2(Q.reduce((a, q) => a + sm(q), 0)) : '0', Q.length ? nf2(Q.reduce((a, q) => a + (q.cheg || 0), 0)) : '0'] }));   // haqiqiysida bo'sh chekda ham jami qatori (0)
        if (c && c.tolov) tl.innerHTML = `<b>Оплата:</b> ${c.tolov.nal ? 'Наличные ' + nf(Math.abs(c.tolov.nal)) : ''}${c.tolov.karta ? ' · ' + esc(c.tolov.kartaTur) + ' ' + nf(Math.abs(c.tolov.karta)) : ''}${c.tolov.kredit ? ' · Кредит ' + nf(c.tolov.kredit) + ' (до ' + sanaRu(c.tolov.muddat) + ')' : ''}${c.klient ? ' · Клиент: ' + esc(klient(c.klient).fio) : ''}${c.bezChek ? ' · «Без чека»' : ''}${c.nusxa ? ' · копий: ' + c.nusxa : ''}`;
      }
      chiz2();
    }
    // «Отложенные чеки» — to'liq ekran [B:kassa-otlcheki, T7 52:00]: yuqorida «▶ Начать проверку(F7)», «⟳ Обновить (F5)» va to'lov tugmalari;
    // chapda kechiktirilgan cheklar (Смена, Дата и время, Кассир, Позиции, Сумма покупная, Сумма розничная, Сумма скидки + jami);
    // o'ngda yuqorida tekshirilganlar, pastda chek tovarlari; o'rtada Поиск, «Быстрый продукт», ИТОГО, «Отметить всё как проверенное».
    // Tekshiruv: «Начать проверку» dan keyin tovar qidiruvda topilib Enter bosilsa — bir qadoq «tekshirildi»ga o'tadi (mexanikasi ETALONSIZ).
    // «Заметка» ustuni kadrda yo'q — kechiktirish izohi qator ustida (title) va qidiruvda; ETALONSIZ: o'ng tomonda «Заметка» qatori.
    const OTL_CC = q => [['№', (x, i) => i + 1, 'n'], ['Ма...', x => TV(x.tovar).markirovka ? '✓' : ''], ['Мар...', x => (x.kodlar || []).length || ''], ['Наименование', x => esc(TV(x.tovar).nom)], ['Цена розни...', x => nf2(x.narx), 'n'],
      ['Кол-во', x => fq(x.dona, TV(x.tovar).qadoq)], ['Срок год...', x => sanaRu((snap().t[x.tovar] || {}).muddat)], ['Сумма розни...', x => nf2(x.narx * x.dona / TV(x.tovar).qadoq), 'n'], ['Скидка (п...', x => x.cheg ? nf2(x.cheg / (x.narx * x.dona / TV(x.tovar).qadoq) * 100) + '%' : '0,00%', 'n'],
      ['Сумма скидки', x => nf2(x.cheg || 0), 'n'], ['Сумма розни...', x => nf2(qatorSum(x, TV(x.tovar))), 'n'], ['НДС', x => nf2(qatorSum(x, TV(x.tovar)) * 12 / 112), 'n'], ['ИКПУ(МХИК)', x => esc(TV(x.tovar).ikpu || '')], ['Ед. изм. ОФД', () => 'уп'],
      ['Производитель', x => esc(TV(x.tovar).ich)], ['Место ...', x => esc((K().joy || {})[x.tovar] || '')], ['Штрих...', x => esc(TV(x.tovar).shtrix || '')]];   // ustunlar — haqiqiy 2.0.2.16 (19.12.2026)
    function otlCheklarOyna() {
      const m = oyna('Отложенные чеки', W, H - 32, { full: true });
      const S = { sel: null, tekshir: false };
      const bar = h('div', 'bar'); m.bd.appendChild(bar);
      const bT = tugma('▶ Начать проверку(F7)', () => { if (!S.sel) return xato('Выберите чек.'); S.tekshir = true; bT.classList.add('pr'); pq.focus(); }); bT.dataset.t = 'b-Начать проверку';
      const bO = tugma('⟳ Обновить (F5)', () => chiz2()); bO.dataset.t = 'b-Обновить';
      // haqiqiy 2.0.2.16 (19.12.2026): [Начать проверку(F7), Отложить (F7)] | [Обновить (F5), Наличные, UzCard, HUMO, Оплата, UDS, Страхование] | [Скидка на позицию, Скидка на чек]
      const ajr = () => h('i', '', '', 'width:1px;height:24px;background:#B4B4B4;margin:0 3px;flex:none');
      const bOt = bik(tugma('Отложить (F7)', yoq('Отложить (Отложенные чеки)')), 'bi-otlozh');
      bar.style.gap = '3px'; bar.append(bT, bOt, ajr(), bO);
      [['Наличные', 'nal', 'bi-nal'], ['UzCard', 'karta', 'bi-uzcard'], ['HUMO', 'HUMO', 'bi-humo'], ['☰ Оплата', '']].forEach(([t, u, ik]) => { const b = tugma(t, () => tola(u)); if (ik) bik(b, ik); b.dataset.t = 'otl-' + (u || 'oplata'); bar.appendChild(b); });
      bar.append(tugma('UDS', yoq('UDS')), bik(tugma('Страхование', yoq('Страхование')), 'bi-strah'), ajr());
      [['% Скидка на позицию', yoq('Скидка в отложенном чеке')], ['% Скидка на чек', yoq('Скидка в отложенном чеке')]].forEach(([t, f]) => bar.appendChild(tugma(t, f)));
      const body = h('div', '', '', 'flex:1;display:flex;gap:10px;min-height:0'); m.bd.appendChild(body);
      const chap = h('div', 'tw', '', 'width:37%;flex:none'); body.appendChild(chap);
      const ong = h('div', '', '', 'flex:1;display:flex;flex-direction:column;gap:8px;min-width:0'); body.appendChild(ong);
      const yuq = h('div', 'tw', '', 'flex:1'); ong.appendChild(yuq);
      const orta = h('div', 'bar'); ong.appendChild(orta);
      const pq = inp('', { t: 'otl-q', w: 420 }); pq.placeholder = 'Поиск';
      const tezB = tugma('Быстрый продукт', yoq('Быстрый продукт (Отложенные чеки)'));
      const itg = h('b', '', 'ИТОГО: ', 'margin-left:auto;font-size:22px'); itg.dataset.t = 'otl-itogo';
      const hcb = inp('', { tur: 'checkbox', t: 'otl-hammasi' }); const hl = h('label', 'cbl'); hl.append(hcb, document.createTextNode('Отметить всё как проверенное'));
      orta.append(h('span', '', 'Поиск'), pq, tezB, itg, hl);
      const past = h('div', 'tw', '', 'flex:1'); ong.appendChild(past);
      const zam = h('div', 'mut', ''); ong.appendChild(zam);
      const royxat = () => K().cheklar.filter(c => c.filial === F() && c.holat === 'Отложено').slice().reverse();
      function chiz2() {
        const L = royxat(); chap.innerHTML = '';
        const pok = c => c.qatorlar.reduce((a, q) => a + Math.round((((snap().t[q.tovar] || {}).narx || q.narx) * 0.8) * q.dona / TV(q.tovar).qadoq), 0);   // ETALONSIZ: kirim narxi kassada yo'q — 80 %
        const t = jadval([['Смена', c => c.smena || '', 'n'], ['Дата и время', c => sanaRu(c.sana) + ' ' + c.vaqt], ['Кассир', c => esc(c.kassir)], ['Позиции', c => c.qatorlar.length, 'n'], ['Сумма покупная', c => nf2(pok(c)), 'n'],
          ['Сумма розничная', c => nf2(c.jami), 'n'], ['Сумма скидки', c => nf2(chCheg(c)), 'n'], ['Сумма НДС', c => nf2(c.jami * 12 / 112), 'n'], ['Добавил', c => esc(c.kassir)], ['Статус', c => c.tekshirildi ? 'Проверено' : '']], L,   // «Статус» qiymati ETALONSIZ (haqiqiy bazada kechiktirilgan chek yo'q)
          { w: [80, 154, 152, 78, 150, 164, 113, 117, 143, 117], cls: c => (c.tekshirildi ? 'chk' : '') + (S.sel === c ? ' sel' : ''), bos: c => { S.sel = c; S.tekshir = false; bT.classList.remove('pr'); tanCh(); }, ikki: c => davomEt(c),
            jami: [String(L.length), '', '', String(L.reduce((a, c) => a + c.qatorlar.length, 0)), nf2(L.reduce((a, c) => a + pok(c), 0)), nf2(L.reduce((a, c) => a + c.jami, 0)), nf2(L.reduce((a, c) => a + chCheg(c), 0)), nf2(L.reduce((a, c) => a + c.jami * 12 / 112, 0)), '', ''] });
        [...t.tBodies[0].rows].forEach((tr, i) => { if (L[i]) { tr.dataset.t = 'chek-' + L[i].n; tr.title = L[i].zametka ? 'Заметка: ' + L[i].zametka : ''; } });
        chap.appendChild(t); if (!L.includes(S.sel)) S.sel = null; tanCh();
      }
      function tanCh() {
        const c = S.sel; yuq.innerHTML = ''; past.innerHTML = '';
        const tek = c ? (c.tekshirQ = c.tekshirQ || {}) : {};
        const top = c ? c.qatorlar.map(q => Object.assign({}, q, { dona: Math.min(q.dona, tek[q.tovar] || 0) })).filter(q => q.dona > 0) : [];
        const qol2 = c ? c.qatorlar.map(q => Object.assign({}, q, { dona: q.dona - Math.min(q.dona, tek[q.tovar] || 0) })).filter(q => q.dona > 0) : [];
        const jm = L => ['', '', '', String(L.length), '', '', '', nf2(L.reduce((a, x) => a + x.narx * x.dona / TV(x.tovar).qadoq, 0)), '', nf2(L.reduce((a, x) => a + (x.cheg || 0), 0)), nf2(L.reduce((a, x) => a + qatorSum(x, TV(x.tovar)), 0)), '', '', '', '', '', ''];
        yuq.appendChild(jadval(OTL_CC(), top, { jami: jm(top) })); past.appendChild(jadval(OTL_CC(), qol2, { jami: jm(qol2) }));
        [...past.querySelectorAll('tbody tr')].forEach((tr, i) => { if (qol2[i]) tr.dataset.t = 'otl-t-' + TV(qol2[i].tovar).nom; });
        itg.textContent = 'ИТОГО: ' + (c ? nf2(c.jami) : '');
        hcb.checked = !!(c && c.tekshirildi);
        zam.textContent = c && c.zametka ? 'Заметка: ' + c.zametka : '';
      }
      function tekshir(tid, hammasi) {
        const c = S.sel; if (!c) return; const tek = c.tekshirQ = c.tekshirQ || {};
        c.qatorlar.forEach(q => { if (hammasi || q.tovar === tid) tek[q.tovar] = hammasi ? q.dona : Math.min(q.dona, (tek[q.tovar] || 0) + TV(q.tovar).qadoq); });
        c.tekshirildi = c.qatorlar.every(q => (tek[q.tovar] || 0) >= q.dona); saqla(); chiz2();
      }
      hcb.onchange = () => { if (!S.sel) { hcb.checked = false; return xato('Выберите чек.'); } if (hcb.checked) tekshir(null, true); else { S.sel.tekshirQ = {}; S.sel.tekshirildi = false; saqla(); chiz2(); } };
      pq.addEventListener('keydown', e => { e.stopPropagation(); if (e.key !== 'Enter') return; const c = S.sel; if (!c) return xato('Выберите чек.');
        if (!S.tekshir) return xato('Нажмите «Начать проверку (F7)».');
        const s = pq.value.trim().toLowerCase(); const q = c.qatorlar.find(x => { const t = TV(x.tovar); return t.nom.toLowerCase().includes(s) || lat(t.nom).includes(lat(s)) || t.shtrix === s; });
        if (!s || !q) return xato('Товар не найден в чеке.'); pq.value = ''; tekshir(q.tovar); });
      // to'lov — chek kassaga yuklanadi va to'lov oynasi ochiladi; bekor qilinsa yana «Отложено» bo'lib qoladi
      function tola(usul) {
        const c = S.sel; if (!c) return xato('Выберите чек.');
        if (!davomEt(c, true)) return;
        tolovOyna(usul, { tugadi: ok => { if (!ok) { c.holat = 'Отложено'; K().joriy = null; ui.cur = -1; qayta(); } chiz2(); } });
      }
      m.el.addEventListener('keydown', e => { if (e.key === 'F7') { e.preventDefault(); bT.onclick(e); } if (e.key === 'F5') { e.preventDefault(); chiz2(); } });
      chiz2();
    }
    function nusxa(c) {   // ETALONSIZ: chek nusxasi ko'rinishi (kadr yo'q)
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
    // «Общий» jadvali [B:kassa-yopish, yopish-dars]: «Способ оплаты / Сумма», alifbo bo'yicha guruhlar (Возврат, Денежный поток/приход, Денежный поток/расход,
    // Оплата поставщикам, Платежи по кредиту, Продажа) va ichida to'lov turlari (Наличные, UzCard, …, Кредит). Jami qatori — [qatorlar soni, HAMMA qatorlar yig'indisi]
    // (karta va kredit ham kiradi, «Остаток на начало» kirmaydi). «Платежи по кредиту» guruhi kadrda yo'q — ETALONSIZ (mantiqan qo'shilgan).
    function smenaGuruh(r, kassir) {
      const G = {}; const qo = (g, n, s) => { if (!s) return; const x = G[g] = G[g] || {}; x[n] = (x[n] || 0) + s; };
      const vn = v => ({ Uzcard: 'UzCard', Humo: 'HUMO' }[v] || v);
      r.ch.filter(c => !kassir || c.kassir === kassir).forEach(c => { const t = c.tolov || {}, g = c.tip === 'Возврат' ? 'Возврат' : 'Продажа';
        qo(g, 'Наличные', t.nal || 0); if (t.karta) qo(g, vn(t.kartaTur || 'UzCard'), t.karta); if (t.kredit) qo(g, 'Кредит', t.kredit); });
      r.pul.filter(p => !kassir || p.kim === kassir).forEach(p => { const g = { prixod: 'Денежный поток/приход', rasxod: 'Денежный поток/расход', post: 'Оплата поставщикам', kredit: 'Платежи по кредиту' }[p.tur];
        if (g) qo(g, vn(p.vid), p.tur === 'rasxod' || p.tur === 'post' ? -p.summa : p.summa); });
      const rows = [];
      Object.keys(G).sort((a, b) => a.localeCompare(b, 'ru')).forEach(g => { rows.push({ g }); Object.keys(G[g]).sort((a, b) => a === 'Наличные' ? -1 : b === 'Наличные' ? 1 : a === 'Кредит' ? 1 : b === 'Кредит' ? -1 : a.localeCompare(b)).forEach(n => rows.push({ g, n, s: G[g][n] })); });
      const data = rows.filter(x => x.n);
      return { rows, soni: data.length, jami: data.reduce((a, x) => a + x.s, 0) };
    }
    // «Смена» oynasi [B:kassa-smena k0091/k0093, kassa-yopish k813]: yuqorida tugmalar — Открыть, Закрыть, Печать … Инкассация (o'ngda); yorliqlar «Общий» / «Кассир»;
    // «Общий»: chapda Номер, Начало смены, Кассир(начало), Остаток на начало; o'ngda Остаток на конец, Конец смены, Кассир(конец), Количество чеков, Инкассация; Примечание; jadval.
    // «Кассир»: Номер, Первий чек | Количество чеков, Последний чек, Инкассация va o'sha jadval. Oyna ✕ bilan yopiladi («Закрыть окно» tugmasi haqiqiysida yo'q).
    function smenaOyna(s0) {
      const s = s0 || smena() || K().smenalar.filter(x => x.filial === F()).slice(-1)[0];
      const m = oyna(s ? `Смена № ${s.n} - ${s.yopildi ? 'закрыта' : 'открыта'}` : 'Смена № 0 - закрыта', 763, 601);   // o'lcham — haqiqiy 2.0.2.16
      const bd = m.bd; bd.style.gap = '6px'; bd.style.padding = '4px 3px 3px';
      const r = s ? smenaHisob(s) : null;
      const tarix = !!s0 && s0 !== smena();
      const bar = h('div', 'smbar'); bd.appendChild(bar);
      const bO = tugma('Открыть', () => { if (smena()) return info('Смена уже открыта.'); smenaOch(m); }, !tarix && !smena() ? 'pr' : 'off');
      const bZ = tugma('Закрыть', () => { if (!smena()) return info('Открытая смена не найдена.'); smenaYop(m); }, !tarix && smena() ? '' : 'off');
      bik(bO, 'bi-smena-och'); bik(bZ, 'bi-smena-yop');
      const bP = bik(tugma('Печать', () => s && smenaChop(s)), 'bi-pechat');
      const bI = bik(tugma('Инкассация', yoq('Инкассация')), 'bi-inkass'); bI.style.marginLeft = 'auto';
      bar.append(bO, bZ, bP, bI);
      const tabs = h('div', 'tabs2', '<span class="on" data-t="tab-obsh">Общий</span><span data-t="tab-kas">Кассир</span>'); bd.appendChild(tabs);
      const box = h('div', 'smbox'); bd.appendChild(box);
      const kp = h('div', 'smf'); box.appendChild(kp);
      const izR = h('div', 'rr', `<label style="width:146px;color:#3C3C3C">Примечание</label><span data-t="sm-Примечание" style="flex:1;height:26px;border:1px solid #D2D2D2;background:#F2F2F2;display:flex;align-items:center;padding:0 6px">${esc(s && s.izoh || '')}</span>`); box.appendChild(izR);
      const tw = h('div', 'tw', '', 'flex:1'); box.appendChild(tw);
      const maydon = ([a, b, n]) => h('div', 'rr', a ? `<label>${a}</label><span data-t="sm-${a}" class="${n ? 'n' : ''}">${b}</span>` : '');
      const jadv = kassir => {
        if (!r) { tw.innerHTML = ''; tw.appendChild(jadval([['Способ оплаты', () => ''], ['Сумма', () => '', 'n']], [], { jami: ['0', '0,00'] })); return; }   // haqiqiy kassa: yopiq smenada bo'sh jadval, jami 0 / 0,00
        const G = smenaGuruh(r, kassir);
        tw.innerHTML = ''; const t = jadval([['Способ оплаты', x => x.n ? '&nbsp;&nbsp;&nbsp;&nbsp;' + esc(x.n) : '<b>' + esc(x.g) + '</b>'], ['Сумма', x => x.n ? nf2(x.s) : '', 'n']], G.rows, { jami: [String(G.soni), nf2(G.jami)] });
        const tb = t.tBodies[0]; tb.lastChild.dataset.t = 'sm-jami'; tb.lastChild.cells[1].dataset.t = 'sm-jami-sum';
        [...tb.rows].forEach((x, i) => { const y = G.rows[i]; if (y) x.dataset.t = y.n ? `sr-${y.g}: ${y.n}` : 'sg-' + y.g; });
        tw.appendChild(t);
      };
      const obsh = () => { kp.innerHTML = ''; izR.style.display = '';
        const L = [['Номер', s ? s.n : 0, 1], ['Начало смены', (s ? sanaRu(s.sana) + ' ' + s.ochildi : '01.01.0001 0:00') + '<i class="cmb">▾</i>'], ['Кассир(начало)', s ? esc(s.ochdi) : ''], ['Остаток на начало', s ? nf2(s.ost) : '0,00', 1], ['', '']];
        const Rr = [['Остаток на конец', s && s.yopildi ? nf2(s.ostKon != null ? s.ostKon : r.kassa) : '0,00', 1], ['Конец смены', (s && s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi : '') + '<i class="cmb">▾</i>'], ['Кассир(конец)', s && esc(s.yopdi) || ''],
          ['Количество чеков', r ? r.soni : 0, 1], ['Инкассация', '']];
        L.forEach((x, i) => kp.append(maydon(x), maydon(Rr[i]))); jadv(); };
      const kas = () => { kp.innerHTML = ''; izR.style.display = 'none';
        const kim = (s && s.yopdi) || user(), ch = r ? r.ch.filter(c => c.kassir === kim) : [];
        [['Номер', s ? s.n : '', 1], ['Количество чеков', ch.length, 1], ['Первий чек', ch[0] ? ch[0].n : '', 1], ['Последний чек', ch.length ? ch[ch.length - 1].n : '', 1], ['', ''], ['Инкассация', '']].forEach(x => kp.appendChild(maydon(x)));
        jadv(kim); };
      tabs.children[0].onclick = () => { tabs.children[0].classList.add('on'); tabs.children[1].classList.remove('on'); obsh(); };
      tabs.children[1].onclick = () => { tabs.children[1].classList.add('on'); tabs.children[0].classList.remove('on'); kas(); };
      obsh();
    }
    // Admin «Пользователи» (admin-m5-b.js, D.m5b) — kassa nusxasidan (adm.users): faqat faol loginlar.
    // Ruxsatlar — kirgan paytdagi nusxa K().perm ['KASSA/…'] (sinxronizatsiya + qayta kirishdan keyin yangilanadi).
    function loginlar() { const U = adm().users; return U ? U.filter(u => u.faol).map(u => u.login) : D().xodimlar; }
    function ruxsat(yol) { const P = K().perm; return !P || P['KASSA/' + yol] !== false; }
    function smenaOch(win) {
      if (!ruxsat('Касса/Смена/Открыть и закрыть смену')) return xato('Нет доступа: «Открыть и закрыть смену».<br><span class="mut">Admin → Пользователи → Доступы → KASSA → Смена.</span>');   // ETALONSIZ matn
      sorov('Кассовая смена', 'Вы уверены, что хотите открыть смену?', () => smenaOchForma(win));   // [haqiqiy kassa 18.12.2026: «Открыть» → tasdiq → «Да»]
    }
    function smenaOchForma(win) {
      const m = oyna('Смена', 760, 380, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => m.yop()]] });
      const o = inp('0', { t: 'sm-ost', w: 240 }), iz = inp('', { t: 'sm-izoh', w: 400 });
      m.bd.append(qator('Остаток на начало', o), qator('Примечание', iz));
      function saq() { const v = num(o.value); if (v < 0) return xato('Неверная сумма.');
        const s = { n: ++K().smenaN, filial: F(), sana: D().bugun, ochildi: vaqt(), ochdi: user(), ost: v, izoh: iz.value, yopildi: null };
        K().smenalar.push(s); saqla(); m.yop(); if (win) win.yop(); smenaOyna(); info('Смена успешно открыта.'); }
      [o, iz].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      setTimeout(() => { o.focus(); o.select(); }, 30);
    }
    function smenaYop(win) {   // ETALONSIZ: yopish tasdig'i va xabar matni (kadr yo'q)
      const j = joriy(); if (j.qatorlar.length) return xato('Сначала закройте текущий чек.');
      sorov('Подтверждение', 'Закрыть смену?', () => {
        const s = smena(); s.yopildi = vaqt(); s.yopSana = D().bugun; s.yopdi = user(); s.ostKon = smenaHisob(s).kassa; saqla(); if (win) win.yop();
        smenaOyna(s); info(`Смена № ${s.n} закрыта. Остаток на конец: ${nf2(s.ostKon)}`);
      });
    }
    function smenaChop(s) {
      const r = smenaHisob(s);
      const G = smenaGuruh(r);   // chop shakli — ETALONSIZ (kadr yo'q); qatorlar «Общий» jadvalidan
      const txt = [`  ${FIL(s.filial).nom}`, `  ОТЧЕТ ПО СМЕНЕ № ${s.n}`, `Начало: ${sanaRu(s.sana)} ${s.ochildi} (${s.ochdi})`, `Конец:  ${s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi + ' (' + s.yopdi + ')' : '—'}`, '-'.repeat(46),
        `Остаток на начало      ${nf2(r.ost).padStart(20)}`, ...G.rows.map(x => x.n ? `  ${x.n.padEnd(21)}${nf2(x.s).padStart(20)}` : x.g), '-'.repeat(46), `Итого (${G.soni})`.padEnd(23) + nf2(G.jami).padStart(20),
        `Остаток на конец       ${nf2(s.yopildi && s.ostKon != null ? s.ostKon : r.kassa).padStart(20)}`, `Чеков: ${r.soni}`].join('\n');
      const m = oyna('Печать — отчет смены', 760, 860, { tugmalar: [['Печать', () => { s.chop = (s.chop || 0) + 1; saqla(); m.yop(); toast(`Smena №${s.n} hisoboti chop etildi.`); }, 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('pre', 'rcp', esc(txt)));
    }
    function smenaTarix() {
      // [B:kassa-yopish HC]: Дата с/по, Обновить; Номер, Начало смены, Кассир(начало), Конец смены, Кассир(конец), Остаток на начало, Остаток на конец
      const m = oyna('История кассовых смен', 1500, 900, { tugmalar: [['Закрыть', () => m.yop()]] });
      const d1 = inp(AdminData.kunQosh(D().bugun, -7), { tur: 'date', t: 'st-d1', w: 190 }), d2 = inp(D().bugun, { tur: 'date', t: 'st-d2', w: 190 });
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, bOb); m.bd.appendChild(bar);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const L = K().smenalar.filter(s => s.filial === F() && s.sana <= d2.value && (s.yopSana || D().bugun) >= d1.value).slice().reverse(); tw.innerHTML = '';
        const t = jadval([['Номер', s => s.n, 'n'], ['Начало смены', s => sanaRu(s.sana) + ' ' + s.ochildi], ['Кассир(начало)', s => esc(s.ochdi)], ['Конец смены', s => s.yopildi ? sanaRu(s.yopSana || s.sana) + ' ' + s.yopildi : ''],
          ['Кассир(конец)', s => esc(s.yopdi || '')], ['Остаток на начало', s => nf2(s.ost), 'n'], ['Остаток на конец', s => s.yopildi ? nf2(s.ostKon != null ? s.ostKon : smenaHisob(s).kassa) : '', 'n']], L, { ikki: s => smenaOyna(s) });
        [...t.tBodies[0].rows].forEach((tr, i) => { if (L[i]) tr.dataset.t = 'smena-' + L[i].n; });
        tw.appendChild(t);
      }
      [d1, d2].forEach(i => i.onchange = ch); ch();
    }

    // ---------- pul operatsiyalari ----------
    const VIDLAR = ['Наличные', 'Uzcard', 'Humo', 'Единый QR', 'Click', 'Payme', 'Uzum', 'Xazna', 'UDS', 'Банковский перевод'];   // [B:kassa-pul VIDS]
    const pulNomer = p => K().pul.filter(x => x.filial === p.filial && (x.tur === p.tur || (/prixod|rasxod/.test(x.tur) && /prixod|rasxod/.test(p.tur)))).indexOf(p) + 1;
    function pulQosh(o) { const s = smena(); K().pul.push(Object.assign({ id: 'pl' + Date.now() % 1e7 + K().pul.length, filial: F(), smena: s.n, sana: D().bugun, vaqt: vaqt(), kim: user(), sinx: false }, o)); saqla(); }
    function postOplOyna() {
      // [B:kassa-pul «Оплата поставщикам» 1110 s; T7 17:22]: yuqorida Дата с / по, Обновить, o'ngda «+ Добавить»; ustunlar → … Описание; pastda jami
      const m = oyna('Оплата поставщикам', 1700, 820, { tugmalar: [['Закрыть', () => m.yop()]] });
      const d1 = inp(D().bugun, { tur: 'date', t: 'op-d1', w: 190 }), d2 = inp(D().bugun, { tur: 'date', t: 'op-d2', w: 190 });
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить'; const bQ = tugma('+ Добавить', () => yangi(), 'pr'); bQ.dataset.t = 'b-Добавить'; bQ.style.marginLeft = 'auto';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, bOb, bQ); m.bd.appendChild(bar); [d1, d2].forEach(i => i.onchange = () => ch());
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && p.tur === 'post' && p.sana >= d1.value && p.sana <= d2.value).slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['', () => ''], ['Номер', p => pulNomer(p), 'n'], ['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Поставщик', p => esc((D().postavshiklar.find(x => x.id === p.post) || {}).nom)], ['Договор', p => esc(p.dogovor || '')], ['Вид оплаты', p => esc(p.vid)],
          ['Сумма', p => nf2(p.summa), 'n'], ['Кассир', p => esc(p.kim)], ['Смена', p => p.smena, 'n'], ['Описание', p => esc(p.opis)]], L, { jami: [String(L.length), '', '', '', '', '', nf2(L.reduce((a, p) => a + p.summa, 0)), '', '', ''] })); };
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
      // [B:kassa-pul «Денежный поток» 1610/1872 s; T7 26:34]: yuqorida Дата с / по, Обновить, o'ngda «+ Приход», «– Расход»; pastda jami (soni, Приход, Расход)
      const m = oyna('Денежный поток', 1300, 650);   // haqiqiy 2.0.2.16 (19.12.2026): 1300×650, pastki «Закрыть» yo'q — ✕ bilan yopiladi
      const d1 = inp(D().bugun, { tur: 'date', t: 'dp-d1', w: 180 }), d2 = inp(D().bugun, { tur: 'date', t: 'dp-d2', w: 180 });
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить';
      const bP = bik(tugma('Приход', () => yangi('prixod')), 'bi-prihod'); bP.dataset.t = 'b-Приход'; bP.style.marginLeft = 'auto'; bP.style.minWidth = '100px'; const bR = bik(tugma('Расход', () => yangi('rasxod')), 'bi-rashod'); bR.dataset.t = 'b-Расход'; bR.style.minWidth = '100px';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по', 'margin-left:10px'), d2, bOb, bP, bR); bOb.style.minWidth = '0'; bOb.style.paddingRight = '4px'; m.bd.appendChild(bar); [d1, d2].forEach(i => i.onchange = () => ch());
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && (p.tur === 'prixod' || p.tur === 'rasxod') && p.sana >= d1.value && p.sana <= d2.value).slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['', () => ''], ['Номер', p => pulNomer(p), 'n'], ['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Тип', p => esc(p.tip || '')], ['Приход', p => p.tur === 'prixod' ? nf2(p.summa) : '', 'n'], ['Расход', p => p.tur === 'rasxod' ? nf2(p.summa) : '', 'n'],
          ['Вид оплаты', p => esc(p.vid)], ['Описание', p => esc(p.opis)], ['Смена', p => p.smena, 'n'], ['Пользователь', p => esc(p.kim)]], L,
          { w: [24, 74, 102, 354, 130, 124, 130, 132, 100, 120], cls: p => p.tur === 'rasxod' ? 'pk' : '', jami: ['', String(L.length), '', '', nf2(L.filter(p => p.tur === 'prixod').reduce((a, p) => a + p.summa, 0)), nf2(L.filter(p => p.tur === 'rasxod').reduce((a, p) => a + p.summa, 0)), '', '', '', ''] })); };   // soni — «Номер» ustuni tagida (haqiqiysidek)
      ch();
      function yangi(tur) {
        if (smenaYoq()) return;
        // haqiqiy 2.0.2.16 (19.12.2026): 420×300; Дата, Вид оплаты, Тип операции, Сумма (0,00), «Описание» ustida, ko'p qatorli; chiziq; o'ngda faqat «Сохранить»
        const n = oyna(tur === 'prixod' ? 'Приход' : 'Расход', 420, 300, { tugmalar: [['Сохранить', () => saq()]] });
        n.ft.style.borderTop = '1px solid #B4B4B4'; n.ft.style.margin = '0 8px'; n.ft.style.padding = '6px 0'; n.ft.firstChild.style.minWidth = '110px';
        const vid = sel(['', ...VIDLAR], '', { t: 'dp-vid' }), tip = sel(['', ...(adm().pulTurlari || SIM.PUL_TURLARI).map(x => x.nom)], '', { t: 'dp-tip' }),
          sm = inp('', { t: 'dp-sum' }), op = inp('', { tur: 'area', t: 'dp-opis' }); sm.placeholder = '0,00'; sm.style.textAlign = 'right'; op.style.height = '58px';
        const dt = inp(D().bugun, { tur: 'date', ro: true }); dt.style.background = '#fff'; dt.style.borderColor = '#B4B4B4'; n.bd.style.gap = '4px';
        [['Дата', dt], ['Вид оплаты', vid], ['Тип операции', tip], ['Сумма', sm]].forEach(([l, e]) => { const r = qator(l, e); r.firstChild.style.width = '110px'; e.style.flex = '1'; e.style.width = 'auto'; n.bd.appendChild(r); });
        n.bd.append(h('label', '', 'Описание', 'color:#333'), op);
        function saq() { const s = num(sm.value); if (s <= 0) return xato('Укажите сумму.'); pulQosh({ tur, vid: vid.value || 'Наличные', tip: tip.value, summa: s, opis: op.value }); n.yop(); ch(); toast(`${tur === 'prixod' ? 'Kirim' : 'Chiqim'} yozildi: ${nf(s)} (${vid.value}).`); }
        [sm, op].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') saq(); }));
      }
    }
    function kreditTolOyna() {
      const m = oyna('Платежи по кредиту', 1700, 820, { tugmalar: [['Закрыть', () => m.yop()]] });
      const d1 = inp(D().bugun, { tur: 'date', t: 'kp-d1', w: 190 }), d2 = inp(D().bugun, { tur: 'date', t: 'kp-d2', w: 190 });
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить'; const bQ = tugma('+ Добавить', () => yangi(), 'pr'); bQ.dataset.t = 'b-Добавить';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, bOb, bQ); m.bd.appendChild(bar); [d1, d2].forEach(i => i.onchange = () => ch());
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { const L = K().pul.filter(p => p.filial === F() && p.tur === 'kredit' && p.sana >= d1.value && p.sana <= d2.value).slice().reverse(); tw.innerHTML = '';
        tw.appendChild(jadval([['', () => ''], ['Номер', p => pulNomer(p), 'n'], ['Дата', p => sanaRu(p.sana) + ' ' + p.vaqt], ['Покупатель', p => esc(klient(p.klient).fio)], ['Сумма', p => nf2(p.summa), 'n'], ['Вид оплаты', p => esc(p.vid)], ['Смена', p => p.smena, 'n'], ['Описание', p => esc(p.opis)]], L,
          { jami: [String(L.length), '', '', '', nf2(L.reduce((a, p) => a + p.summa, 0)), '', '', ''] })); };
      ch();
      function yangi() {
        if (smenaYoq()) return;
        const n = oyna('Новый платеж по долгу', 900, 560, { tugmalar: [['Сохранить', () => saq(), 'pr'], ['Отмена', () => n.yop()]] });
        const kq = inp('', { t: 'np-klient-q', w: 300 }); kq.placeholder = 'Телефон или карта';
        const kl = sel([['', '— клиент —'], ...(adm().klientlar || []).filter(c => c.faol !== false).map(c => [c.id, `${c.fio} (${c.tel})`])], '', { t: 'np-klient', w: 460 });
        kq.oninput = () => { const L = klientTop(kq.value); if (L[0]) { kl.value = L[0].id; inf(); } };
        const inf = () => { const c = klient(kl.value), q = c.id ? qarzJami(c.id) : 0; bal.innerHTML = c.id ? `Долг клиента: <b class="${q ? 'red' : 'grn'}">${nf(q)}</b>` : ''; };   // ETALONSIZ (yangi to'lov oynasi kadri yo'q)
        kl.onchange = inf; const bal = h('div', '');
        const vid = sel(VIDLAR, 'Наличные', { t: 'np-vid', w: 460 }), sm = inp('', { t: 'np-sum', w: 240 }), op = inp('', { t: 'np-opis', w: 460 });
        n.bd.append(qator('Поиск клиента', kq), qator('Клиент', kl), bal, qator('Вид оплаты', vid), qator('Сумма', sm), qator('Описание', op));
        function saq() { const c = klient(kl.value); if (!c.id) return xato('Выберите клиента.'); const s = num(sm.value); if (s <= 0) return xato('Укажите сумму.'); const qz = qarzJami(c.id); if (s > qz) return xato(`Сумма больше долга клиента (${nf(qz)}).`);   // ETALONSIZ
          // qarz Admin'da (mijoz balansida) sinxronizatsiyadan keyin yopiladi [T7 32:14]
          pulQosh({ tur: 'kredit', klient: c.id, vid: vid.value, summa: s, opis: op.value }); saqla(); n.yop(); ch(); toast(`Qarz to'lovi qabul qilindi: ${c.fio} — ${nf(s)}. Qoldiq qarz: ${nf(c.qarz)}.`); }
        [kq, sm, op].forEach(i => i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && i !== kq) saq(); }));
      }
    }

    // ---------- filiallar bo'yicha qidiruv va ko'chirish ----------
    function filialQidir(q0) {   // haqiqiy 2.0.2.16 (19.12.2026): 1366×700, tugmasiz; «Поиск» + lupali maydon, Enter bilan qidiradi; pastda «Филиал» ostida soni. Ma'lumot — kassa nusxasidan
      // (haqiqiy test bazada qidiruv «Unknown tenant» xatosi beradi — onlayn xizmat; simulyatsiyada natija ko'rsatiladi)
      const m = oyna('Поиск по филиалам', 1366, 700, {});
      m.bd.style.padding = '10px 12px 14px';
      const q = inp(q0 || '', { t: 'fq', w: 348 }); q.placeholder = 'Введите текст для поиска...'; q.style.paddingRight = '18px';
      q.style.background = "#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Ccircle cx='6' cy='4' r='3' fill='none' stroke='%23555'/%3E%3Cpath d='M4 6 L1 9' stroke='%23555'/%3E%3C/svg%3E\") no-repeat right 5px center";
      const r = h('div', 'bar', '', 'gap:12px'); r.append(h('span', '', 'Поиск'), q); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1;min-height:0;overflow-x:scroll'); m.bd.appendChild(tw);
      const UST = [['', () => ''], ['Наименование', x => esc(x.t.nom)], ['Страна', x => esc(x.t.mamlakat || '')], ['Филиал', x => esc(x.f.nom)], ['Телефон', x => esc(x.f.rek ? x.f.rek.tel || '' : '+998 71 200-0' + String(x.f.kod || '').slice(-2) + '-0' + String(x.f.kod || '').slice(-1))],
        ['Кол-во', x => fq(x.d, x.t.qadoq)], ['Цена', x => nf(x.narx), 'n'], ['Срок годно...', x => sanaRu(x.muddat)], ['Адрес', x => esc(x.f.rek ? x.f.rek.manzil || '' : 'г. Ташкент')], ['Производител...', x => esc(x.t.ich)]];
      const WW = [25, 251, 128, 204, 148, 91, 119, 112, 152, 200];
      function ch() {
        const s = q.value.trim().toLowerCase(); tw.innerHTML = ''; const rows = [];
        if (s.length >= 2) { const A = adm(), fl = (A.filiallar || []).filter(f => (f.tur === 'ТТ' || f.tur === 'С') && f.qidiruv);
          D().tovarlar.filter(t => t.nom.toLowerCase().includes(s) || lat(t.nom).includes(lat(s))).forEach(t => fl.forEach(f => {
            const x = ((A.qol || {})[f.id] || {})[t.id];
            if (x && x.dona > 0) rows.push({ t, f, d: x.dona, narx: x.narx, muddat: x.muddat }); })); }
        const tb = kengl(jadval(UST, rows, { jami: ['', '', '', `<b>${rows.length}</b>`, '', '', '', '', '', ''] }), WW);
        [...tb.tBodies[0].rows].forEach((tr, i) => { if (rows[i]) tr.dataset.t = 'fq-' + rows[i].f.nom; }); tw.appendChild(tb);
      }
      q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ch(); });
      ch(); setTimeout(() => q.focus(), 30);
    }
    function peremOyna() {   // ETALONSIZ: «Выберите филиал назначения» ko'rinishi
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
    // ---------- hisobotlar ----------
    // «Отчеты» → «Движение товара» [T7 34:52–35:45, kadr 2098 s]: Дата с / по, «⟳ Обновить», havola «Детализация» → Admin, o'ngda «Экспорт»;
    // Поиск; yuqorida tovarlar (kassa nusxasidan), pastda tanlangan tovar bo'yicha hujjatlar (sotuv/qaytarish cheklari). «Обновить» bosilmaguncha jadval bo'sh (kadrdagidek)
    function dvijOyna() {   // haqiqiy 2.0.2.16 (19.12.2026): butun ekranli oyna (□ ✕), sana qatori; ramkali guruhda «Поиск» (lupa) + tovarlar; pastda alohida ramkada hujjatlar va jami
      const m = oyna('Движение товара', W, H, { x: 0, y: 0, max: true });
      m.bd.style.padding = '10px 12px 12px'; m.bd.style.gap = '10px';
      const yil = (() => { const d = new Date(D().bugun); d.setFullYear(d.getFullYear() - 1); return d.toISOString().slice(0, 10); })();
      const d1 = inp(yil, { tur: 'date', t: 'dv-d1', w: 120 }), d2 = inp(D().bugun, { tur: 'date', t: 'dv-d2', w: 120 });
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить';
      const lnk = h('a', '', 'Для подробной информации воспользуйтесь отчетом "Детализация" на админ портале.', 'color:#0000EE;text-decoration:underline;cursor:pointer'); lnk.dataset.t = 'dv-detal';
      lnk.onclick = e => { e.stopPropagation(); m.yop(); adminOch('otchet-detal'); };
      const bE = tugma('▦ Экспорт', eksport(m, 'Движение товара')); bE.dataset.t = 'b-Экспорт'; bE.style.marginLeft = 'auto';
      const bar = h('div', 'bar', '', 'gap:8px;padding:0 0 0 0'); bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по', 'margin-left:10px'), d2, bOb, lnk, bE); m.bd.appendChild(bar);
      const grp = (fl) => h('div', '', '', `flex:${fl};display:flex;flex-direction:column;border:1px solid #C8C8C8;padding:8px 8px 8px 8px;gap:4px;min-height:0`);
      const g1 = grp(1), g2 = grp(1); m.bd.append(g1, g2); g2.style.padding = '0';
      const qq = inp('', { t: 'dv-q', w: 1025 }); qq.placeholder = 'Введите текст для поиска...'; qq.style.paddingRight = '18px';
      qq.style.background = "#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Ccircle cx='6' cy='4' r='3' fill='none' stroke='%23555'/%3E%3Cpath d='M4 6 L1 9' stroke='%23555'/%3E%3C/svg%3E\") no-repeat right 5px center";
      const bar2 = h('div', 'bar', '', 'gap:14px;padding:0'); bar2.append(h('span', '', 'Поиск'), qq); g1.appendChild(bar2);
      const tw = h('div', 'tw', '', 'flex:1;min-height:0'); g1.appendChild(tw); const tw2 = h('div', 'tw', '', 'flex:1;min-height:0;border:0'); g2.appendChild(tw2);
      const son = (d, qd) => { const x = d / (qd || 1); return Number.isInteger(x) ? String(x) : String(+x.toFixed(3)).replace('.', ','); };
      const WT = [25, 370, 107, 84, 71, 77, 76, 74, 67, 167, 158, 110, 101, 135, 75, 77], WP = [26, 145, 109, 109, 119, 412, 310];
      const USTP = [['', () => ''], ['Дата и время', () => ''], ['№ документа', () => ''], ['Количество', () => ''], ['Кол-во', () => ''], ['Тип документ', () => ''], ['Кассир', () => '']];
      const USTT = [['', () => ''], ['Наименование', r => esc(r.t.nom)], ['Приход дата', r => sanaRu(r.s.sana)], ['Приход...', r => son(r.prix, r.t.qadoq), 'n'], ['Остат...', r => son(r.s.dona, r.t.qadoq), 'n'],
        ['Цена', r => `<b>${nf(r.s.narx)}</b>`, 'n'], ['Срок г...', r => sanaRu(r.s.muddat)], ['Серия', r => esc(r.s.seriya || '')], ['Мест...', r => esc(r.t.joy || '')], ['Производитель', r => esc(r.t.ich)],
        ['Поставщик', r => esc(r.post)], ['ИКПУ/МХИК', r => esc(r.t.ikpu || '')], ['Штрих-код', r => esc(r.t.shtrix || '')], ['Доп. штрих-код', () => ''], ['НДС', () => '12', 'n'], ['Вариа...', () => '']];
      const tor = (t, w) => kengl(t, w);   // haqiqiysida jadval ustunlar kengligida, o'ngi bo'sh
      let L = null;
      const docs = tid => K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто' && c.sana >= d1.value && c.sana <= d2.value && c.qatorlar.some(q => q.tovar === tid))
        .map(c => ({ c, q: c.qatorlar.find(q => q.tovar === tid) }));
      const past = tid => { tw2.innerHTML = ''; const R2 = tid ? docs(tid) : [];
        const jm = R2.reduce((a, x) => a + (x.c.tip === 'Возврат' ? -1 : 1) * x.q.dona / TV(x.q.tovar).qadoq, 0);
        tw2.appendChild(tor(jadval([['', () => ''], ['Дата и время', x => sanaRu(x.c.sana) + ' ' + x.c.vaqt], ['№ документа', x => x.c.n, 'n'], ['Количество', x => ((x.c.tip === 'Возврат' ? -1 : 1) * x.q.dona / TV(x.q.tovar).qadoq).toFixed(6).replace('.', ','), 'n'],
          ['Кол-во', x => fq(x.q.dona, TV(x.q.tovar).qadoq)], ['Тип документ', x => x.c.tip], ['Кассир', x => esc(x.c.kassir)]], R2, { cls: x => x.c.tip === 'Возврат' ? 'voz' : '',
          jami: ['', `<b>${R2.length}</b>`, '', `<b>${son(jm, 1)}</b>`, '', '', ''] }), WP)); };
      function chiz() { tw.innerHTML = ''; const q = qq.value.trim().toLowerCase(); const R = (L || []).filter(r => !q || r.t.nom.toLowerCase().includes(q) || (r.t.shtrix || '').includes(q));
        tw.appendChild(tor(jadval(USTT, R, { bos: r => past(r.t.id) }), WT)); past(null); }
      function ch() {
        const sn = snap().t; const sot = {}; K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто').forEach(c => c.qatorlar.forEach(q => { sot[q.tovar] = (sot[q.tovar] || 0) + (c.tip === 'Возврат' ? -q.dona : q.dona); }));
        L = Object.keys(sn).map(id => ({ t: TV(id), s: sn[id], prix: sn[id].dona + Math.max(0, sot[id] || 0), post: '' })).filter(r => r.t && (!r.s.sana || r.s.sana <= d2.value)).sort((a, b) => a.t.nom.localeCompare(b.t.nom));
        chiz(); }
      qq.oninput = () => L && chiz();
      tw.appendChild(tor(jadval(USTT, []), WT)); past(null);
    }
    // «Отчеты» → «Мотивация» [11-video 11:56–12:39, kadr 740 s]: Месяц ▾ · «⟳ Обновить»; Филиал, План продаж, Факт продаж, Факт выполнения, Прогноз выполнения,
    // Продажи за день (план), Рейтинг в филиале, Рейтинг в сети; pastda jami. Ma'lumot — Admin «Мотивация → План» dagi kassirning shaxsiy plani (D.m5.xplan);
    // fakt/prognoz Admin hisoboti bilan bir xil hisoblanadi (admin-m5-d.js hisobot()), plani bo'lmasa jadval bo'sh (kadrdagidek)
    function motivOyna() {
      const m = oyna('Мотивация', 1740, 600, {}); const OY = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
      const b0 = D().bugun.slice(0, 7); const oylar = []; for (let i = 0; i < 12; i++) { const d = new Date(+b0.slice(0, 4), +b0.slice(5, 7) - 1 - i, 1); oylar.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), OY[d.getMonth()] + ' ' + d.getFullYear()]); }
      const oy = sel(oylar, b0, { t: 'mv-oy', w: 220 }); const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить';
      const bar = h('div', 'bar'); bar.append(h('span', '', 'Месяц'), oy, bOb); m.bd.appendChild(bar); const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const nfd = x => { const r = Math.round(x * 100) / 100; return Number.isInteger(r) ? nf(r) : nf2(r); };
      function ch() { const S0 = D().m5 || {}, S = { planlar: S0.planlar || [], xplan: S0.xplan || [], prog: S0.prog || {} }; const o = oy.value; const K = new Date(+o.slice(0, 4), +o.slice(5, 7), 0).getDate(); const k = o === b0 ? Math.max(1, +D().bugun.slice(8, 10)) : K;
        const hammasi = S.xplan.map(x => ({ x, p: S.planlar.find(q => q.id === x.plan) })).filter(r => r.p && r.p.oy === o).map(r => { const prog = (S.prog || {})[r.x.xodim] || 95;
          const fakt = Math.round(prog / 100 * r.x.plan_ / K * k * 100) / 100; return Object.assign(r, { prog, fakt, fv: Math.round(fakt / r.x.plan_ * 100) }); });
        const rey = L => { const s = L.slice().sort((a, b) => b.prog - a.prog); return r => s.indexOf(r) + 1; }; const rs = rey(hammasi);
        const L = hammasi.filter(r => r.x.xodim === user());
        tw.innerHTML = ''; tw.appendChild(jadval([['', () => ''], ['Филиал', r => esc((D().filiallar.find(f => f.id === r.p.filial) || {}).nom || '')], ['План продаж', r => nf(r.x.plan_), 'n'], ['Факт продаж', r => nfd(r.fakt), 'n'],
          ['Факт выполнен', r => r.fv + '%', 'n'], ['Прогноз выпо...', r => r.prog + '%', 'n'], ['Продажи за день(план)', r => nfd(r.x.plan_ / K), 'n'], ['Рейтинг в фил...', r => rey(hammasi.filter(z => z.p.filial === r.p.filial))(r), 'n'], ['Рейтинг в сети', r => rs(r), 'n']], L,
          { jami: ['', '', nf(L.reduce((a, r) => a + r.x.plan_, 0)), nfd(L.reduce((a, r) => a + r.fakt, 0)), '', '', nf(Math.round(L.reduce((a, r) => a + r.x.plan_ / K, 0))), '', ''] })); }
      ch();
    }
    function ballOyna() {
      const m = oyna('Система баллов', 1024, 600);   // haqiqiy 2.0.2.16 (19.12.2026): 1024×600, pastki tugma yo'q; «Активный» ostida «На дату» + «Обновить»
      const tabs = h('div', 'tabs2', '<span class="on" data-t="tab-aktiv">Активный</span><span data-t="tab-moi">Мои балы</span>'); m.bd.appendChild(tabs);
      const nd = inp(D().bugun, { tur: 'date', t: 'bl-d', w: 140 }), bNd = tugma('⟳ Обновить', () => akt()); bNd.style.minWidth = '0'; const ndBar = h('div', 'bar'); ndBar.append(h('span', '', 'На дату'), nd, bNd); m.bd.appendChild(ndBar);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const akt = () => { tw.innerHTML = ''; const L = (K().ball || []).filter(b => !b.filial || b.filial === F());
        tw.appendChild(jadval([['Наименование', b => esc(TV(b.tovar).nom)], ['Производитель', b => esc(TV(b.tovar).ich)], ['Дата с', b => sanaRu(b.dan)], ['по', b => sanaRu(b.gacha)], ['Балл', b => b.tur === 'Процент' ? nf2(b.qiymat) : nf2(b.qiymat), 'n'], ['Тип', b => b.tur],
          ['Срок годности', b => sanaRu((snap().t[b.tovar] || {}).muddat)]], L, { w: [339, 128, 110, 94, 71, 96, 121], jami: [String(L.length), '', '', '', '', '', ''] })); };
      const moi = () => { tw.innerHTML = ''; const rows = [];
        K().cheklar.filter(c => c.filial === F() && c.kassir === user() && c.holat === 'Закрыто' && c.tip === 'Продажа').forEach(c => c.qatorlar.forEach(q => { const b = ballOf(q.tovar); if (b) rows.push({ c, q, b, ball: b.tur === 'Процент' ? Math.round(qatorSum(q, TV(q.tovar)) * b.qiymat / 100) : b.qiymat * qadoqSoni(q) }); }));
        const jm = rows.reduce((a, x) => a + x.ball, 0);
        const t = jadval([['Чек дата', x => sanaRu(x.c.sana) + ' ' + x.c.vaqt], ['Чек н...', x => x.c.n, 'n'], ['Наименование', x => esc(TV(x.q.tovar).nom)], ['Производите...', x => esc(TV(x.q.tovar).ich)], ['Балл', x => nf2(x.ball), 'n'],
          ['Цена ро...', x => nf2(x.q.narx), 'n'], ['Колич...', x => qadoqSoni(x.q), 'n'], ['Сумма роз...', x => nf2(qatorSum(x.q, TV(x.q.tovar))), 'n'], ['Скид...', x => nf2(x.q.cheg || 0), 'n']], rows,
          { jami: ['', '', String(rows.length), '', nf2(jm), '', '', nf2(rows.reduce((a, x) => a + qatorSum(x.q, TV(x.q.tovar)), 0)), ''] });
        tw.appendChild(t); tw.dataset.jami = jm; };
      tabs.children[0].onclick = () => { tabs.children[0].classList.add('on'); tabs.children[1].classList.remove('on'); ndBar.style.display = ''; akt(); };
      tabs.children[1].onclick = () => { tabs.children[1].classList.add('on'); tabs.children[0].classList.remove('on'); moi(); };
      akt();
    }
    function kassirSotuv() {
      const m = oyna('Продажа по кассирам', 1280, 680);   // haqiqiy 2.0.2.16 (19.12.2026): 1280×680, pastki tugma yo'q, «Экспорт» o'ngda
      const d1 = inp(D().bugun, { tur: 'date', t: 'pk-d1', w: 120 }), d2 = inp(D().bugun, { tur: 'date', t: 'pk-d2', w: 120 }), ks = sel([['', 'Все'], ...loginlar().map(x => [x, x])], '', { t: 'pk-kassir', w: 315 });   // haqiqiysida boshlang'ich qiymat «Все»
      const bOb = tugma('⟳ Обновить', () => ch()); bOb.dataset.t = 'b-Обновить'; const bE = tugma('▦ Экспорт', eksport(m, 'Продажа по кассирам')); bE.dataset.t = 'b-Экспорт'; bE.style.marginLeft = 'auto'; bE.style.minWidth = '100px';
      const bar = h('div', 'bar'); bar.style.paddingLeft = '18px'; bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по', 'margin-left:6px'), d2, h('span', '', 'Кассир', 'margin-left:10px'), ks, bOb, bE); m.bd.appendChild(bar);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const L = K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто' && c.sana >= d1.value && c.sana <= d2.value && (!ks.value || c.kassir === ks.value));
        const VT = { UzCard: 'uz', Uzcard: 'uz', HUMO: 'humo', Humo: 'humo', 'Единый QR': 'qr', Click: 'click', Payme: 'payme', Uzum: 'uzum', Xazna: 'xazna', UDS: 'uds', 'Страхование': 'str' };
        const KEYS = ['nal', 'uz', 'humo', 'qr', 'click', 'payme', 'uzum', 'xazna', 'uds', 'str'];
        const by = {}; L.forEach(c => { const voz = c.tip === 'Возврат', k = c.sana + '|' + c.kassir + '|' + c.tip;
          const x = by[k] = by[k] || { sana: c.sana, kassir: c.kassir, voz, n: 0, pos: 0, sum: 0, sk: 0, last: '' }; x.n++; x.pos += c.qatorlar.length; x.last = sanaRu(c.sana) + ' ' + c.vaqt;
          const z = voz ? -1 : 1, t2 = c.tolov || {}; x.sum += z * (c.jami - (c.klientCheg || 0)); x.sk += chCheg(c);
          x.nal = (x.nal || 0) + (t2.nal || 0); if (t2.karta) { const kk = VT[t2.kartaTur] || 'uz'; x[kk] = (x[kk] || 0) + t2.karta; } });
        const rows = Object.values(by).sort((a, b) => a.sana.localeCompare(b.sana));
        const S = k => rows.reduce((a, x) => a + (x[k] || 0), 0);
        tw.innerHTML = ''; const t = jadval([['Дата', x => sanaRu(x.sana)], ['Кассир', x => esc(x.kassir)], ['Тип', x => x.voz ? 'Возврат' : 'Продажа'], ['Чеки', x => x.n, 'n'], ['Позиции', x => x.pos, 'n'], ['Сумма розничная', x => nf2(x.sum), 'n'],
          ['Сумма скидки', x => nf2(x.sk), 'n'], ['Последний чек', x => x.last], ...[['Наличные', 'nal'], ['UzCARD', 'uz'], ['HUMO', 'humo'], ['Единый QR', 'qr'], ['Click', 'click'], ['Payme', 'payme'], ['Uzum', 'uzum'], ['XAZNA', 'xazna'], ['UDS', 'uds'], ['Страховая п...', 'str']]
            .map(([a, k]) => [a, x => nf2(x[k] || 0), 'n'])], rows,
          { w: [97, 150, 85, 75, 78, 148, 114, 145, 120, 120, 120, 120, 100, 100, 100, 100, 100, 100], cls: x => x.voz ? 'pk' : '', jami: [String(rows.length), '', '', S('n'), S('pos'), nf2(S('sum')), nf2(S('sk')), '', ...KEYS.map(k => nf2(S(k)))] });
        tw.appendChild(t);
      }
      [d1, d2, ks].forEach(i => i.onchange = ch); ch();
    }
    // «Рецепты DMED» — haqiqiy 2.0.2.16 (19.12.2026): 1153×663; Дата с / по, Обновить; o'ngda «Отправить», «Отправить все»; simulyatsiyada DMED retsepti yo'q — ro'yxat bo'sh
    function dmedRetseptOyna() {
      const m = oyna('Рецепты DMED', 1153, 663);
      const d1 = inp(D().bugun, { tur: 'date', t: 'dm-d1', w: 150 }), d2 = inp(D().bugun, { tur: 'date', t: 'dm-d2', w: 150 });
      const bOb = tugma('Обновить', () => ch()); bOb.style.minWidth = '120px'; const bO1 = tugma('Отправить', yoq('Отправить в DMED')), bO2 = tugma('Отправить все', yoq('Отправить в DMED'));
      bO1.style.marginLeft = 'auto'; bO1.style.minWidth = '110px'; bO2.style.minWidth = '135px';
      const bar = h('div', 'bar'); bar.style.paddingLeft = '14px'; bar.append(h('span', '', 'Дата с'), d1, h('span', '', 'по', 'margin-left:14px'), d2, bOb, bO1, bO2); m.bd.appendChild(bar);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      const ch = () => { tw.innerHTML = ''; const t = jadval([['', () => ''], ['Отправ... в DMED', () => ''], ['Дата и время чека', () => ''], ['Ответ от DMED', () => ''], ['Тип рецепта', () => ''], ['Международ... код упаковки', () => ''],
        ['Кто выдал', () => ''], ['ID препарата в системе Фарм.комитета', () => ''], ['сколько выдано', () => ''], ['стоимость', () => ''], ['Серия рецепта', () => '']], [], { w: [24, 100, 143, 133, 100, 140, 104, 149, 112, 110, 110] });
        t.querySelectorAll('th').forEach(x => { x.style.whiteSpace = 'normal'; x.style.verticalAlign = 'middle'; x.style.lineHeight = '19px'; x.style.maxWidth = x.style.minWidth; }); tw.appendChild(t); };
      ch(); m.el.dataset.t = 'w-Рецепты DMED';
    }
    function markTarix() {
      const m = oyna('История маркировки', 1180, 501);   // haqiqiy 2.0.2.16 (19.12.2026): 1180×501, maydon keng, «Поиск» o'ngda, pastki tugma yo'q
      const q = inp('', { t: 'mt-q' }); q.style.flex = '1';
      const bPq = tugma('Поиск', () => ch()); bPq.style.minWidth = '118px';
      const r = h('div', 'bar'); r.append(h('span', '', 'Маркировка', 'margin-right:4px'), q, bPq); m.bd.appendChild(r);
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw);
      function ch() {
        const s = q.value.trim(); const rows = [];
        K().cheklar.filter(c => c.filial === F() && c.holat === 'Закрыто').forEach(c => c.qatorlar.forEach(x => (x.kodlar || []).forEach(k => { if (!s || k.includes(s)) rows.push({ c, x, k }); })));
        rows.reverse(); const ps = y => nf2(qatorSum(Object.assign({}, y.x, { dona: TV(y.x.tovar).qadoq, cheg: y.x.cheg ? y.x.cheg / qadoqSoni(y.x) : 0 }), TV(y.x.tovar)));
        tw.innerHTML = ''; const t = jadval([['Чек', y => y.c.n, 'n'], ['Статус чека', () => 'Закрыто'], ['Дата и время (чек)', y => sanaRu(y.c.sana) + ' ' + y.c.vaqt], ['Кассир', y => esc(y.c.kassir)], ['Наименование', y => esc(TV(y.x.tovar).nom)],
          ['Производитель', y => esc(TV(y.x.tovar).ich)], ['Маркиров...', y => esc(y.k)], ['Дата и время (от...', y => sanaRu(y.c.sana) + ' ' + y.c.vaqt], ['Цена розничн...', y => nf2(y.x.narx), 'n'], ['Кол-во', () => '1 уп'],
          ['Срок год...', y => sanaRu((snap().t[y.x.tovar] || {}).muddat)], ['Сумма розничная', ps, 'n'], ['Скидка (п...', y => y.x.cheg ? nf2(y.x.cheg / (y.x.narx * y.x.dona / TV(y.x.tovar).qadoq) * 100) + '%' : '0,00%', 'n']], rows,
          { w: [75, 118, 155, 151, 337, 132, 105, 150, 130, 90, 110, 150, 110], jami: ['', '', '', '', String(rows.length), '', String(rows.length), '', '', '', 'Итого', '', ''] });
        [...t.tBodies[0].rows].forEach((tr, i) => { if (rows[i]) tr.dataset.t = 'mt-' + rows[i].c.n; }); tw.appendChild(t);
        if (!rows.length) tw.appendChild(h('div', 'mut', 'Ничего не найдено.', 'padding:10px'));
      }
      q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') ch(); }); ch();
    }
    // ===== «Настройки» [T7 38:41–44:14, kadrlar 2320–2640 s]: Дисплей покупателя ▶ (Показать/Скрыть), Реквизиты, Фискализация, Горячие клавиши,
    // Штрих сканер ▶ (Определить/Сбросить), Шрифт, UDS. Sozlamalar shu kompyuterdagi kassada saqlanadi (K().sozl), Admin'ga ketmaydi.
    const SZ = () => K().sozl || (K().sozl = {});
    const qatorSumJ = () => joriy().qatorlar;
    let displey = null;
    function displeyChiz() { if (!displey) return; const tw = displey.tw; const L = qatorSumJ(); tw.innerHTML = '';
      tw.appendChild(kengl(jadval([['№', (q, i) => i + 1, 'n'], ['Наименование', q => esc(TV(q.tovar).nom)], ['Цена розни...', q => nf(q.narx), 'n'], ['Кол-во', q => fq(q.dona, TV(q.tovar).qadoq)],
        ['Сумма розничная ...', q => nf(qatorSum(q, TV(q.tovar))), 'n'], ['Производитель', q => esc(TV(q.tovar).ich)]], L), [43, 412, 116, 113, 158, 165]));   // ustunlar haqiqiydan
      const d = new Date(D().bugun + 'T' + new Date().toTimeString().slice(0, 8)); const kun = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'][d.getDay()];
      displey.it.innerHTML = `<b style="background:#FFFF00;color:#333;padding:0 4px;font-size:32px;line-height:40px">ИТОГО:&nbsp;&nbsp; ${L.length ? nf(jami()) : ''}</b><span style="margin-left:auto;font-size:19px;color:#3C3C3C">${d.toTimeString().slice(0, 8)} ${kun} ${d.getDate()} ${['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'][d.getMonth()]}</span><span style="color:#1F6DCB;font-size:14px;margin-left:5px">⚙</span>`; }
    function displeyOch() { if (displey) return;   // kadrdagidek: «OSON KASSA» sarlavhali alohida oyna, modal emas — kassada ishlash davom etadi
      const m = oyna('OSON KASSA', 1059, 594, { x: 0, y: 0, yopilsa: () => { clearInterval(displey && displey.tm); displey = null; } }); m.sh.remove(); m.el.dataset.t = 'w-displey'; const dx = m.el.querySelector('.ttl .x'); if (dx) dx.style.visibility = 'hidden'; m.bd.style.padding = '12px 12px 6px';   // haqiqiy 2.0.2.16 (19.12.2026): 1043×592, chap yuqorida, sarlavhada ✕ yo'q
      const tw = h('div', 'tw', '', 'flex:1'); m.bd.appendChild(tw); const it = h('div', '', '', 'display:flex;align-items:center;flex:none;height:44px'); m.bd.appendChild(it);
      displey = { m, tw, it, iz: '' }; displey.tm = setInterval(() => { if (!displey) return; const iz = JSON.stringify(qatorSumJ()) + new Date().getSeconds(); if (iz !== displey.iz) { displey.iz = iz; displeyChiz(); } }, 500); displeyChiz(); }
    function rahmatOyna() {   // «rahmatPOS настройки» — haqiqiy 2.0.2.16 (19.12.2026): 498×222; ☐ Включен, ramka ichida Base URL / API Key (o'chiq), «Сохранить»
      const r = SZ().rahmat || {}; const m = oyna('rahmatPOS настройки', 498, 222, {});
      m.bd.style.cssText += ';padding:12px 12px 10px;gap:6px';
      const cb = inp('', { tur: 'checkbox', t: 'rp-on' }); cb.checked = !!r.on; const cl = h('label', 'cbl', '', 'gap:2px'); cl.append(cb, document.createTextNode('Включен')); m.bd.appendChild(cl);
      const fr = h('div', '', '', 'border:1px solid #C8C8C8;padding:10px 10px 0;height:94px;box-sizing:border-box;display:grid;grid-template-columns:80px 1fr;gap:6px 0;align-content:start'); m.bd.appendChild(fr);
      const url = inp(r.url || '', { t: 'rp-url' }), key = inp(r.key || '', { t: 'rp-key' }); url.placeholder = 'http://192.168.1.100:8080';
      const yoq = () => [url, key].forEach(i => { i.disabled = !cb.checked; i.style.width = '100%'; }); cb.onchange = yoq; yoq();
      fr.append(h('label', '', 'Base URL', 'color:#9A9A9A'), url, h('label', '', 'API Key', 'color:#9A9A9A'), key);
      const ft = h('div', '', '', 'display:flex;justify-content:flex-end;margin-top:auto'); const bs = tugma('Сохранить', () => { SZ().rahmat = { on: cb.checked, url: url.value.trim(), key: key.value.trim() }; saqla(); m.yop(); }); bs.style.width = '146px'; ft.appendChild(bs); m.bd.appendChild(ft);
    }
    function rekvOyna() {   // «Реквизиты чека» [T7 39:44, kadr 2405 s]
      const r = SZ().rekv || {}; const m = oyna('Реквизиты чека', 569, 306, { belgisiz: true });   // haqiqiy 2.0.2.16 (19.12.2026): 569×306, sarlavhada belgi yo'q
      const f = {}; const lg = inp(r.logo || '', { t: 'rk-logo', ro: true }); lg.style.background = '#fff'; lg.style.flex = '1';
      const fl = document.createElement('input'); fl.type = 'file'; fl.accept = 'image/*'; fl.style.display = 'none'; fl.onchange = () => { if (fl.files[0]) lg.value = fl.files[0].name; };
      const bx = tugma('✕', () => { lg.value = ''; }); bx.dataset.t = 'b-rk-x'; const bf = tugma('Файл', () => fl.click());
      bx.style.minWidth = bf.style.minWidth = '0'; bx.style.width = '24px'; bx.style.padding = '0'; bx.style.color = '#555'; bf.style.padding = '0 6px';
      const r0 = h('div', 'rr'); r0.append(h('label', '', 'Логотип', 'width:184px'), lg, bx, bf, fl); m.bd.appendChild(r0);
      [['yur', 'Юридический название'], ['sar', 'Заголовок'], ['inn', 'ИНН'], ['adr', 'Адрес'], ['tel', 'Телефон'], ['oxir', 'Текст в конце чека']].forEach(([k, l]) => { f[k] = inp(r[k] || '', { t: 'rk-' + k }); f[k].style.flex = '1'; const q0 = qator(l, f[k]); q0.firstChild.style.width = '184px'; m.bd.appendChild(q0); });
      const ft = h('div', '', '', 'display:flex;justify-content:flex-end;margin-top:auto'); ft.appendChild(tugma('Сохранить', () => { const o = { logo: lg.value }; Object.keys(f).forEach(k => o[k] = f[k].value.trim()); SZ().rekv = o; saqla(); m.yop(); toast('Реквизиты чека сохранены.'); })); m.bd.appendChild(ft);
    }
    // «Фискализация» [T7 40:19–43:09, kadrlar 2450–2506 s]. Integratsiyani texnik bo'lim ulaydi [T7 42:11] — simulyatsiyada ulanish holati Admin/vazifadan (K().virtual)
    function fiskOyna() {
      const s = SZ(); const VAR = [['off', 'Отключить фискализацию'], ['epos', 'ООО "E-POS SYSTEMS" - Виртуальная касса: E-POS'], ['arca', 'ООО "ARCA GROUP" - ОнлайнНКМ: PAX A930'], ['ts', 'Виртуальная касса: TS POS']];
      let tan = s.fisk || (K().virtual[F()] ? 'ts' : 'off'); const mt = Object.assign({ yoq: true, daraja: 'tarix' }, s.markTek || {});
      const m = oyna('Фискализация', 651, 710, {}); const rad = {}, nb = {};   // haqiqiy 2.0.2.16 (19.12.2026): 651×710
      VAR.forEach(([k, l], i) => { const r = h('div', i ? 'box' : 'rr', '', i ? 'flex-direction:row;align-items:center' : ''); const ra = document.createElement('input'); ra.type = 'radio'; ra.name = 'fisk'; ra.dataset.t = 'fk-' + k; rad[k] = ra;
        const lb = h('label', '', '', 'width:auto;flex:1;display:flex;gap:8px;align-items:center;cursor:pointer'); lb.append(ra, document.createTextNode(l)); r.appendChild(lb);
        if (i) { const b = tugma('Настройки', () => xato('Подключение к ' + l.replace(/^.*: /, '') + ' настраивает технический отдел Oson Apteka.', 'Фискализация', '#0F6CBD', 'i')); b.dataset.t = 'b-fk-nastr-' + k; b.style.width = '120px'; b.style.justifyContent = 'center'; nb[k] = b; r.appendChild(b); }
        ra.onchange = () => { tan = k; holat(); if (k !== 'off' && !(k === 'ts' && K().virtual[F()])) xato('Чтобы включить фискализацию, пожалуйста, настройте выбранную виртуальную кассу.', 'Фискализация', '#0F6CBD', 'i'); };
        m.bd.appendChild(r); });
      const pr = h('div', 'rr'); pr.appendChild(h('label', '', 'Привязка фискальных видов оплат к видам оплат программы', 'width:auto;flex:1')); const bp = tugma('Настройки', privOyna); bp.dataset.t = 'b-fk-priv'; bp.style.width = '120px'; bp.style.justifyContent = 'center'; pr.appendChild(bp); m.bd.appendChild(pr);
      const mb = h('div', 'box', '<b>Маркировка товара</b>', 'margin-top:20px'); const ck = document.createElement('input'); ck.type = 'checkbox'; ck.checked = mt.yoq; ck.dataset.t = 'fk-mark';
      const cl = h('label', '', '', 'display:flex;gap:8px;align-items:center;cursor:pointer'); cl.append(ck, document.createTextNode('Учитывать отсканированные маркировки')); mb.appendChild(cl);
      const ich = h('div', '', '', 'background:#fff;border:1px solid #C8C8C8;padding:18px 14px;display:flex;flex-direction:column;gap:40px'); const dr = {};
      [['chek', 'На уровне чека'], ['tarix', 'Вся история']].forEach(([k, l]) => { const ra = document.createElement('input'); ra.type = 'radio'; ra.name = 'fkd'; ra.dataset.t = 'fk-d-' + k; ra.checked = mt.daraja === k; dr[k] = ra;
        const lb = h('label', '', '', 'display:flex;gap:8px;align-items:center;cursor:pointer'); lb.append(ra, document.createTextNode(l)); ich.appendChild(lb); });
      mb.appendChild(ich); m.bd.appendChild(mb);
      const holat = () => { VAR.forEach(([k]) => { rad[k].checked = k === tan; if (nb[k]) nb[k].classList.toggle('off', k !== tan); }); Object.values(dr).forEach(r => r.disabled = !ck.checked); };
      ck.onchange = holat; holat();
      const ft = h('div', '', '', 'display:flex;justify-content:flex-end;margin-top:auto');
      ft.appendChild(tugma('Сохранить', () => { s.fisk = tan; s.markTek = { yoq: ck.checked, daraja: dr.chek.checked ? 'chek' : 'tarix' }; saqla(); m.yop(); toast('Настройки фискализации сохранены.'); })); m.bd.appendChild(ft);
    }
    function privOyna() {   // «Привязка фискальных видов оплат к видам оплат программы» [T7 41:29–42:11]
      const s = SZ(); const BZ = 'Безналичный (Терминал, UzCard, HUMO, Онлайн)'; const VAR = [BZ, 'Наличный', 'Скидка', 'Другой', 'Не фискализировать'];
      const VID = [['Наличные', 'Наличный'], ...['Uzcard', 'Humo', 'Единый QR', 'Click', 'Payme', 'Uzum', 'Xazna'].map(x => [x, BZ]), ...['Insurance', 'Кредит', 'UDS', 'Банковский перевод'].map(x => [x, 'Наличный'])];
      const p = Object.assign({}, s.priv || {}); const m = oyna('Привязка фискальных видов оплат к видам оплат программы', 1000, 620, {});
      const tw = h('div', 'tw', '', 'flex:1'); const t = h('table', 'kt'); t.innerHTML = '<thead><tr><th style="width:45%">OSONKASSA</th><th>Фискализация</th></tr></thead><tbody></tbody>';
      VID.forEach(([v, d]) => { const tr = document.createElement('tr'); tr.innerHTML = `<td>${esc(v)}</td><td></td>`; const sl = sel(VAR, p[v] || d, { t: 'pv-' + v }); sl.style.width = '100%'; sl.onchange = () => { p[v] = sl.value; }; tr.children[1].appendChild(sl); t.tBodies[0].appendChild(tr); });
      tw.appendChild(t); m.bd.appendChild(tw);
      const ft = h('div', '', '', 'display:flex;justify-content:flex-end'); ft.appendChild(tugma('Сохранить', () => { s.priv = p; saqla(); m.yop(); toast('Привязка видов оплат сохранена.'); })); m.bd.appendChild(ft);
    }
    function klavOyna() {   // «Горячие клавиши» [T7 43:19, kadr 2602 s] — faqat ro'yxat
      const m = oyna('Горячие клавиши', 471, 481, {});   // haqiqiy 2.0.2.16 (19.12.2026): 471×481; «Отдожить чек» — haqiqiy dasturdagi yozuv (xatosi bilan)
      const r = (a, b) => `<tr><td style="border:0;padding:3px 0;width:270px">${esc(a)}</td><td style="border:0;padding:3px 0">${esc(b)}</td></tr>`;   // chiziqsiz, haqiqiysidek
      m.bd.appendChild(h('div', 'box', '<b>Оплата</b><table class="kt" style="background:none">' + r('Оплата наличными', 'F9') + r('HUMO Терминал / Оплата картой', 'F10') + r('UzCard Терминал / Оплата картой', 'F11') + '</table>'));
      m.bd.appendChild(h('table', 'kt', [['Новый чек', 'F4'], ['Обновить', 'F5'], ['Карточка товара', 'Ctrl + i'], ['Быстрый продукт', 'F1'], ['Отказ', 'Insert'], ['Аналог / Аналог по группе', 'F8'],
        ['Добавить все количество в чек', 'Ctrl + Enter'], ['Добавить 1 уп.', 'F3'], ['Отдожить чек', 'F7'], ['Pause', 'Выйти']].map(x => r(...x)).join(''), 'background:none'));
    }
    function shriftOyna() {   // «Шрифт» [T7 43:42, kadr 2625 s]: Шрифт (Tahoma), Размер шрифта (12), «Установить по умолчанию», «Закрыть»
      const s = SZ(); const m = oyna('Шрифт', 496, 311, { tugmalar: [['Установить по умолчанию', () => { sh.value = 'Tahoma'; rz.value = 12; qoll(); }], ['Закрыть', () => m.yop()]] });
      m.ft.firstChild.style.marginRight = 'auto';
      const sh = sel(['Tahoma', 'Segoe UI', 'Arial', 'Calibri', 'Verdana', 'Times New Roman'], (s.shrift || {}).nom || 'Tahoma', { t: 'sh-nom' }); sh.style.flex = '1';
      const rz = inp((s.shrift || {}).razmer || 12, { tur: 'number', t: 'sh-razmer', w: 146 }); rz.style.textAlign = 'right'; rz.min = 8; rz.max = 24;
      const r = h('div', 'rr', '', 'align-items:flex-end'); const c1 = h('div', '', '<div>Шрифт</div>', 'flex:1;display:flex;flex-direction:column;gap:4px'); c1.appendChild(sh);
      const c2 = h('div', '', '<div>Размер шрифта</div>', 'display:flex;flex-direction:column;gap:4px'); c2.appendChild(rz); r.append(c1, c2); m.bd.appendChild(r);
      const qoll = () => { s.shrift = { nom: sh.value, razmer: Math.min(24, Math.max(8, +rz.value || 12)) }; saqla(); shriftQoll(); };
      sh.onchange = qoll; rz.onchange = qoll;
    }
    function shriftQoll() { const sr = SZ().shrift; if (!sr) return; R.app.style.fontFamily = `'${sr.nom}', Tahoma, sans-serif`; R.app.style.fontSize = Math.round(16 * sr.razmer / 12) + 'px'; }
    function udsOyna() {   // «Настройки UDS» [T7 43:57, kadr 2640 s]
      const s = SZ(); const u = s.uds || {}; const m = oyna('Настройки UDS', 585, 278, { ikon: 'mi-uds' });   // haqiqiy 2.0.2.16 (19.12.2026): 585×278, sarlavhada UDS belgisi
      const bx = h('div', 'box'); const en = document.createElement('input'); en.type = 'checkbox'; en.checked = !!u.yoq; en.dataset.t = 'uds-enable';
      const el = h('label', '', '', 'display:flex;gap:8px;align-items:center;cursor:pointer'); el.append(en, document.createTextNode('Enable')); bx.appendChild(el);
      const lnk = (t, fn) => { const a = h('a', '', esc(t), 'color:#0F6CBD;text-decoration:underline;cursor:pointer'); a.onclick = e => { e.stopPropagation(); fn(); }; return a; };
      const ni = lnk('Настройки интеграции', () => xato('Интеграцию с UDS подключает технический отдел Oson Apteka.', 'UDS', '#0F6CBD', 'i')); ni.style.alignSelf = 'flex-end'; bx.appendChild(ni);
      const api = inp(u.api || '', { t: 'uds-api' }), cid = inp(u.cid || '', { t: 'uds-cid' }); api.style.flex = cid.style.flex = '1'; const qa = qator('ApiToken', api), qc = qator('CompanyId', cid); qa.firstChild.style.width = qc.firstChild.style.width = '100px'; bx.append(qa, qc); m.bd.appendChild(bx);
      const hol = () => { api.disabled = cid.disabled = !en.checked; [qa.firstChild, qc.firstChild, ni].forEach(x => x.style.color = en.checked ? '' : '#A0A0A0'); }; en.onchange = hol; hol();
      m.bd.appendChild(lnk('Настройка программы лояльности', () => xato('Программа лояльности настраивается в личном кабинете UDS.', 'UDS', '#0F6CBD', 'i')));
      const ft = h('div', '', '', 'display:flex;justify-content:flex-end;margin-top:auto'); ft.appendChild(tugma('Сохранить', () => { s.uds = { yoq: en.checked, api: api.value.trim(), cid: cid.value.trim() }; saqla(); m.yop(); toast('Настройки UDS сохранены.'); })); m.bd.appendChild(ft);
    }
    const nastrMenu = el => dd(...tagida(el), ikn([['Дисплей покупателя', null, { sub: [['Показать', displeyOch], ['Скрыть', () => displey && displey.m.yop()]] }], ['-'], ['Реквизиты', rekvOyna], ['-'], ['Фискализация', fiskOyna], ['-'],
      ['Горячие клавиши', klavOyna], ['-'], ['Штрих сканер', null, { sub: [['Определить', () => toast('Штрих сканер: отсканируйте любой штрих-код — сканер будет определён.')], ['Сбросить', () => toast('Настройки штрих сканера сброшены.')]] }], ['-'],
      ['Шрифт', shriftOyna], ['-'], ['UDS', udsOyna], ['Банк терминал', null, { sub: [['rahmatPOS', rahmatOyna]] }]]));   // «Банк терминал ▶ rahmatPOS» — haqiqiy kassa 18.12.2026; bosilgandagi oyna ETALONSIZ

    // ===== asboblar paneli [T7 46:10–49:41, kadrlar 2765–2985 s] — chapdan: Обновить, Быстрый продукт (F1), Отказ (Insert), Аналог/Замена/Фармгруппа (F8),
    // Карточка товара (Ctrl+I), Добавить все (Ctrl+Enter), Добавить 1 уп. (F3), Ценник, Автообновление, Oson Apteka, Google, Telegram (texnik yordam), referent narx ▾
    function bir1(tid) { if (!tid) return xato('Выберите товар.'); if (joriy().vozvrat) return xato('Сначала завершите возврат.'); if (smenaYoq()) return;
      const t = TV(tid), bor = joriy().qatorlar.filter(q => q.tovar === t.id).reduce((a, q) => a + q.dona, 0); if (qol(t.id) - bor < t.qadoq) return xato('Недостаточно товара.'); qosh(t.id, t.qadoq); }
    // «Аналог/Замена/Фармгруппа товара» [T7 46:54–47:39, kadr 2828 s]: chapda butun spravochnik (qidiruv + Наименование, Производитель), o'ngda qoldiqdagi mos dorilar guruhlab:
    // Аналог (ATX to'liq bir xil + Admin bog'lanishi), Замена (Admin «Замена»), Фармгруппа (ATX ning 4 belgili guruhi bir xil — guruhlash qoidasi taxminiy)
    function anZamOyna(tid) {
      // haqiqiy 2.0.2.16 (21.12.2026): oyna 1215×646; qidiruv bo'sh («Введите текст для поиска...», katta shrift, lupa) — tanlangan tovar oldindan qo'yilmaydi, ro'yxatning birinchi qatori tanlangan
      const m = oyna('Аналог/Замена/Фармгруппа товара', 1215, 646, {}); m.bd.style.padding = '10px 12px 12px'; void tid;
      const qq = inp('', { t: 'az-q' }); qq.placeholder = 'Введите текст для поиска...'; qq.style.cssText += ";height:32px;font-size:20px;padding-right:20px;box-sizing:border-box;background:#fff url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Ccircle cx='6' cy='4' r='3' fill='none' stroke='%23555'/%3E%3Cpath d='M4 6 L1 9' stroke='%23555'/%3E%3C/svg%3E\") no-repeat right 6px center";
      const top = h('div', '', '', 'display:flex;gap:12px;flex:1;min-height:0');
      const ch = h('div', '', '', 'width:487px;display:flex;flex-direction:column;gap:4px'); ch.appendChild(qq); const lw = h('div', 'tw', '', 'flex:1'); ch.appendChild(lw);
      const rw = h('div', 'tw', '', 'flex:1'); top.append(ch, rw); m.bd.appendChild(top);
      const sp = () => { const q = qq.value.trim().toLowerCase(); return D().tovarlar.filter(x => !q || x.nom.toLowerCase().includes(q)).sort((a, b) => a.nom.localeCompare(b.nom, 'ru')).slice(0, 300); };
      const ong = id => { rw.innerHTML = ''; if (!id) { const tb0 = h('table', 'kt'); tb0.innerHTML = '<thead><tr><th></th><th>Наименование</th><th>Срок ...</th><th>Кол-во</th><th>Цена</th><th>Производитель</th></tr></thead><tbody></tbody>'; rw.appendChild(kengl(tb0, [26, 193, 69, 112, 80, 200])); return; } const t = TV(id); const bor = new Set([id]); const gr = [];
        const qo = (nom, L) => { L = L.filter(x => !bor.has(x.id)); L.forEach(x => bor.add(x.id)); if (L.length) gr.push([nom, L]); };
        qo('Аналог', analoglar(id)); qo('Замена', spravBog('zamena', id));
        qo('Фармгруппа', t.atx && t.atx.length >= 4 ? D().tovarlar.filter(x => x.atx && x.atx.slice(0, 4) === t.atx.slice(0, 4) && qol(x.id) > 0 && !nofaol(x.id)) : []);
        const tb = h('table', 'kt'); tb.innerHTML = '<thead><tr><th></th><th>Наименование</th><th>Срок ...</th><th>Кол-во</th><th>Цена</th><th>Производитель</th></tr></thead><tbody></tbody>'; kengl(tb, [26, 193, 69, 112, 80, 200]);
        gr.forEach(([nom, L]) => { tb.tBodies[0].insertAdjacentHTML('beforeend', `<tr><td></td><td colspan="5"><b>⌄ ${nom}</b></td></tr>`);
          L.forEach(x => { const s = snap().t[x.id]; const tr = document.createElement('tr'); tr.dataset.t = 'az-' + x.nom;
            tr.innerHTML = `<td></td><td>${esc(kn(x))}</td><td>${sanaRu(s.muddat)}</td><td>${fq(s.dona, x.qadoq)}</td><td class="n"><b>${nf(s.narx)}</b></td><td>${esc(x.ich)}</td>`;
            tr.ondblclick = e => { e.stopPropagation(); qoshOyna(x.id); }; tb.tBodies[0].appendChild(tr); }); });
        rw.appendChild(tb); };
      const chap = () => { lw.innerHTML = ''; const L = sp(); const jt = jadval([['Наименование', x => esc(x.nom)], ['Производитель', x => esc(x.ich)]], L, { bos: x => ong(x.id) }); kengl(jt, [330, 139]);
        [...jt.tBodies[0].rows].forEach((tr, k) => { if (L[k]) tr.dataset.t = 'azl-' + L[k].nom; }); lw.appendChild(jt);
        if (L.length) { jt.tBodies[0].rows[0].classList.add('sel'); ong(L[0].id); } else ong(null); };
      qq.oninput = chap; qq.addEventListener('keydown', e => e.stopPropagation()); chap();
    }
    function cennikOyna(tid) {   // «Ценник» [T7 48:30] — printerga narx yorlig'i; oynasi kadrda yo'q (ETALONSIZ): yorliq ko'rinishi + «Печать»
      if (!tid) return xato('Выберите товар.'); const t = TV(tid), s = snap().t[tid] || {};
      const m = oyna('Ценник', 640, 420, { tugmalar: [['Печать', () => { m.yop(); toast('Ценник отправлен на принтер: ' + t.nom); }, 'pr'], ['Отмена', () => m.yop()]] });
      m.bd.appendChild(h('div', '', `<div style="font-size:13px">${esc(FIL().nom)}</div><div style="font-size:20px;font-weight:700;margin:6px 0">${esc(t.nom)}</div><div>${esc(t.ich)} · ${esc(t.mamlakat || '')}</div>`
        + `<div style="font-size:44px;font-weight:700;text-align:right">${nf(s.narx)} сум</div><div style="font-size:13px">Срок годности: ${sanaRu(s.muddat)} · ${sanaRu(D().bugun)}</div>`, 'border:2px dashed #888;background:#fff;padding:14px;margin:auto 0'));
    }
    let avtoTm = null;
    function avtoYang(on) { K().avtoYang = on; saqla(); R.tbIcons.istoriya.style.background = on ? '#CCE4F7' : ''; R.tbIcons.istoriya.style.outline = on ? '1px solid #7FA6DA' : '';
      clearInterval(avtoTm); avtoTm = on ? setInterval(() => { if (!stack.length) { listChiz(); anChiz(); } }, 30000) : null; }
    function refMenu(el) { const b = R.box(el); const rm = K().refMenu || (K().refMenu = {});
      dd(b.x, b.y + b.h, [['Контроль потерь при снижении референтных цен', () => { rm.kontrol = !rm.kontrol; saqla(); toast('Контроль потерь при снижении референтных цен: ' + (rm.kontrol ? 'включен' : 'выключен')); }, { ck: !!rm.kontrol }],
        ['Показывать только позиции с проблемами', () => { rm.muammo = !rm.muammo; saqla(); listChiz(); }, { ck: !!rm.muammo }]]); }
    const TBFN = {
      spisok: () => tezOyna(), analoggr: () => anZamOyna(ui.sel), cennik: () => kartochka(ui.sel), zakaz: () => ui.sel ? hammasi(ui.sel) : xato('Выберите товар.'),
      kalendar: () => bir1(ui.sel), etiketka: () => cennikOyna(ui.sel), istoriya: () => avtoYang(!K().avtoYang),
      osonapteka: () => window.open('https://osonapteka.uz/', '_blank'),
      chrome: () => window.open('https://www.google.com/search?q=' + encodeURIComponent('Oson Apteka ' + (ui.sel ? TV(ui.sel).nom : '')), '_blank'),
      telegram: () => xato('Техническая поддержка Oson Apteka — обращение через Telegram.', 'Техническая поддержка', '#0F6CBD', 'i'),
      grafik: el => refMenu(el),
    };
    // ================= menyu va tugmalar =================
    const mx = el => KassaReal.build ? R.box(el) : { x: 0, y: 0, h: 0 };
    const tagida = el => { const b = mx(el); return [b.x - 10, 55]; };   // haqiqiysida menyu band qutisining chap chetidan (matndan 10 px chapda) ochiladi
    const MENU = {
      'Чеки': el => dd(...tagida(el), ikn([['Новый чек', yangiChek, { k: 'F4' }], ['История чеков', () => cheklarOyna()], ['Отложенные чеки', otlCheklarOyna]])),   // haqiqiy kassa 18.12.2026
      'Смена': el => dd(...tagida(el), ikn([['Смена', () => smenaOyna()], ['История кассовых смен', smenaTarix]])),
      // ikki darajali [T7 04:22, 15:27; B:kassa-pul P.dd/P.sub, kassa-mijoz M.sub]: Клиенты ▶ (Платежи по кредиту, Проверка баланса, Взаиморасчеты),
      // Поставщики ▶ (Оплата поставщикам, Взаиморасчеты), Приход/Расход — to'g'ridan-to'g'ri «Денежный поток». «Взаиморасчеты» Admin sahifasini ochadi.
      'Денежные операции': el => dd(...tagida(el), ikn([['Клиенты', null, { sub: [['Платежи по кредиту', kreditTolOyna], ['Проверка баланса', () => klientOyna('balans')], ['-'], ['Взаиморасчеты', () => adminOch('klient-vz')]] }], ['-'],
        ['Поставщики', null, { sub: [['Оплата поставщикам', postOplOyna], ['-'], ['Взаиморасчеты', () => adminOch('vzaimo')]] }], ['Приход/Расход', pulOqimOyna]])),
      'Поиск по филиалам': () => filialQidir(ui.sel ? TV(ui.sel).nom : ''),
      'Отчеты': el => dd(...tagida(el), ikn([['Мотивация', motivOyna], ['Система баллов', ballOyna], ['-'], ['Движение товара', dvijOyna], ['Детализация', () => adminOch('otchet-detal')],
        ['Продажа по кассирам', kassirSotuv], ['-'], ['История маркировки', markTarix], ['-'], ['Рецепты DMED', dmedRetseptOyna]])),   // R16 16-04-58: hech bir band o'chiq emas; «Детализация» — Admin hisobotiga [T7 05:11, 35:45]
      'Отказ': el => dd(...tagida(el), ikn([['Добавить', () => otkazOyna(ui.sel)], ['Список', otkazRoyxat], ['-'], ['Автоотказ', avtoOtkazOyna, { ck: !!K().autoOtkaz }]])),
      // [T7 38:23]: «Входящие» / «Исходящие» — Admin'dagi tegishli bo'limni ochadi; kutilayotgan ko'chirish bo'lsa menyu ko'k miltillaydi (R16 kadrlarida ham ko'k)
      'Перемещение': el => dd(...tagida(el), ikn([['Входящие', () => adminOch('vhod')], ['Исходящие', () => adminOch('ishod')]])),
      'Настройки': nastrMenu,
      'Удаленный доступ(бета)': yoq('Удаленный доступ'),
    };
    shriftQoll();
    Object.entries(MENU).forEach(([t, fn]) => { const el = menu(t); if (el) el.onclick = e => { e.stopPropagation(); if (!user()) return; fn(el); if (ddEl) { el.classList.add('op'); mnOp = el; } }; });
    if (syncSpan) syncSpan.onclick = e => { e.stopPropagation(); opt.sinxOyna && opt.sinxOyna(); };
    if (userSpan) userSpan.onclick = e => { e.stopPropagation(); toast(`Foydalanuvchi: ${user()} · ${FIL().nom}`); };
    // ETALONSIZ: «Выход» tasdig'i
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
      if (k === 'pred') return predSpisok();
      if (k === 'uds') return tolovOyna('UDS');
      if (k === 'strah') return strahOyna();
      return yoq({ pred: 'Пред. список', uds: 'UDS', strah: 'Страхование' }[k])();
    }
    // «Страхование» (chap panel) — haqiqiy 2.0.2.16 (21.12.2026): «Оплата» 883×544; chapda «Страховая компания» (ro'yxat ▾, Номер колл центра, Ответственное лицо, Телефон ответственного лица — o'qish)
    // va «Страховой полис» (№ страхового полиса, Ф.И.О Клиента, Тел номер клиента, Примечание); o'ngda К оплате (sariq), «Способ оплаты» jadvali: Страховая п... (to'liq summa), Наличный, UzCard, HUMO; Сдачи, Примечание, ☐ Без чека
    function strahOyna() {
      const j = joriy(); if (smenaYoq()) return; if (!j.qatorlar.length) return xato('Чек пуст. Добавьте товар.');
      if (j.vozvrat) return xato('Сначала завершите возврат.');
      const KO = jami();
      const m = oyna('Оплата', 883, 544, { tugmalar: [['Без чека', () => yop(true), 'pr'], ['Карта лояльности', () => toast('Карта лояльности: при страховой оплате не применяется.')], ['Оплата', () => yop(), 'pr']] });
      m.bd.style.cssText += ';padding:5px 4px 4px;flex-direction:row;gap:8px;color:#3C3C3C';
      m.ft.style.cssText += ';justify-content:flex-start;padding:3px 4px 4px;gap:4px;margin-left:436px';
      [...m.ft.children].forEach((bt, i) => { bt.style.height = '27px'; bt.style.fontSize = '18px'; bt.style.padding = '0 6px'; if (i === 2) { bt.style.marginLeft = 'auto'; bt.style.width = '120px'; } });
      const guruh = sar => { const g = h('div', '', '', 'border:1px solid #C8C8C8;flex:none'); g.appendChild(h('div', '', sar, 'background:#DCDCDC;color:#3C3C3C;font-weight:700;font-size:15px;height:24px;line-height:24px;padding-left:10px')); return g; };
      const QB = 'height:26px;line-height:26px;border:1px solid #DADADA;background:#F4F4F4;padding:0 6px;box-sizing:border-box;font-size:15px';
      const ch = h('div', '', '', 'width:428px;display:flex;flex-direction:column;gap:4px'), on = h('div', '', '', 'flex:1;display:flex;flex-direction:column;gap:6px;min-width:0'); m.bd.append(ch, on);
      const KOMP = [['1149', '"DAVLAT TIBBIY SUG`URTASI JAMG`ARMASI"', '1149', '', '712410239']];
      const g1 = guruh('Страховая компания'), g1b = h('div', '', '', 'display:flex;flex-direction:column;gap:1px;padding:3px 4px 4px;font-size:15px'); g1.appendChild(g1b); ch.appendChild(g1);
      const ks = sel(KOMP.map(k => [k[0], `(${k[0]}) ${k[1]}`]), '1149', { t: 'strah-komp' }); ks.style.width = '100%';
      const kk = KOMP[0];
      g1b.append(h('label', '', 'Страховая компания'), ks, h('label', '', 'Номер колл центра'), h('div', '', kk[2], QB), h('label', '', 'Ответственное лицо'), h('div', '', kk[3], QB), h('label', '', 'Телефон ответственного лица'), h('div', '', kk[4], QB));
      const g2 = guruh('Страховой полис'), g2b = h('div', '', '', 'display:flex;flex-direction:column;gap:1px;padding:3px 4px 4px;font-size:15px'); g2.appendChild(g2b); ch.appendChild(g2);
      const pol = inp('', { t: 'strah-polis' }), fio = inp('', { t: 'strah-fio' }), tel = inp('', { t: 'strah-tel' }), pizoh = inp('', { t: 'strah-izoh' });
      g2b.append(h('label', '', '№ страхового полиса'), pol, h('label', '', 'Ф.И.О Клиента'), fio, h('label', '', 'Тел номер клиента'), tel, h('label', '', 'Примечание'), pizoh);
      [pol, fio, tel, pizoh].forEach(i => i.addEventListener('keydown', e => e.stopPropagation()));
      const b1 = guruh('К оплате'); b1.appendChild(h('div', '', `${nf(KO)} сум`, 'background:#FFFF00;height:42px;line-height:42px;font-size:32px;text-align:right;margin:4px;padding-right:2px;color:#000')); on.appendChild(b1);
      const b2 = guruh('Способ оплаты'); on.appendChild(b2);
      const tb = h('div', '', '', 'margin:4px;border:1px solid #C8C8C8;background:#fff;height:206px'); b2.appendChild(tb);
      const Q = {};
      [['Страховая п...', 'strah'], ['Наличный', 'nal'], ['UzCard', 'UzCard'], ['HUMO', 'HUMO']].forEach(([nom, k], i) => {
        const r = h('div', '', '', 'display:grid;grid-template-columns:197px 1fr;height:39px;border-bottom:1px solid #C8C8C8');
        const lb = h('div', '', nom, 'font-size:24px;line-height:39px;padding-left:6px;border-right:1px solid #C8C8C8;color:#1E1E1E' + (i ? '' : ';background:#E6E6E6'));
        const q = Q[k] = inp(i ? '' : String(KO), { t: 'strah-' + k }); q.style.cssText += ';height:38px;font-size:24px;text-align:right;border:0;padding:0 6px;width:100%;box-sizing:border-box';
        q.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') yop(); }); q.oninput = hisob; r.append(lb, q); tb.appendChild(r); });
      const sdr = h('div', '', '', 'display:grid;grid-template-columns:230px 1fr;align-items:center;padding:4px 4px 6px'), sdV = h('div', '', '', 'height:42px;line-height:42px;font-size:24px;text-align:right;padding-right:16px;border:1px solid #DADADA;background:#F4F4F4;box-sizing:border-box');
      sdr.append(h('label', '', 'Сдачи', 'font-size:20px'), sdV); b2.appendChild(sdr);
      const izoh = inp('', { t: 'primechanie' }); izoh.style.cssText += ';flex:1;height:30px;font-size:18px'; izoh.addEventListener('keydown', e => e.stopPropagation());
      const pr = h('div', '', '', 'display:flex;align-items:center;flex:none;font-size:20px'); pr.append(h('label', '', 'Примечание', 'width:125px'), izoh); on.appendChild(pr);
      const bezCb = inp('', { tur: 'checkbox', t: 'bez-chek' }); const bl = h('label', 'cbl', '', 'gap:2px;flex:none;font-size:20px'); bl.append(bezCb, document.createTextNode('Без чека')); on.appendChild(bl);
      const S = k => num(Q[k].value);
      function hisob() { const d = S('strah') + S('nal') + S('UzCard') + S('HUMO') - KO; sdV.textContent = d > 0 ? nf(d) : ''; return d; }
      function yop(bez) {
        bez = bez || bezCb.checked;
        if (!pol.value.trim()) return xato('Введите номер страхового полиса.');   // ETALONSIZ matn
        const kart = S('strah') + S('UzCard') + S('HUMO'), nal = S('nal'), d = kart + nal - KO;
        if (kart > KO) return xato('Сумма по карте не может превышать сумму к оплате.');
        if (d < 0) return xato(`Недостаточно средств. Недостача: ${nf(-d)} сум.`);
        const tur = S('strah') ? 'Страхование' : S('HUMO') ? 'HUMO' : 'UzCard';
        m.yop(); sotuvYop({ nal: nal - d, karta: kart, kartaTur: kart ? tur : '', kredit: 0, qabul: nal, sdacha: d, strah: { komp: ks.value, polis: pol.value.trim(), fio: fio.value.trim(), tel: tel.value.trim() } }, izoh.value || pizoh.value, bez, 0);
      }
      hisob(); setTimeout(() => pol.focus(), 30);
    }
    // «Пред. список (F6)» — haqiqiy 2.0.2.16 (21.12.2026): 364×179 «Предварительный список», sariq ⚠, «Это не является настоящим чеком. / Продолжить печать ?», Да · Нет (markazda)
    function predSpisok() {
      const m = oyna('Предварительный список', 364, 179, { belgisiz: true, tugmalar: [['Да', () => { m.yop(); toast('Предварительный список отправлен на принтер.'); }, 'pr'], ['Нет', () => m.yop()]] });
      m.ft.style.justifyContent = 'center'; m.ft.style.padding = '4px 8px 10px'; [...m.ft.children].forEach(b => { b.style.minWidth = '75px'; });
      m.bd.style.flexDirection = 'row'; m.bd.style.alignItems = 'flex-start'; m.bd.style.gap = '14px'; m.bd.style.padding = '18px 20px 6px';
      m.bd.innerHTML = '<svg width="30" height="27" viewBox="0 0 30 27" style="flex:none;margin-top:2px"><path d="M15 1 L29 26 H1 Z" fill="#FFD21F" stroke="#C9A000"/><rect x="13.6" y="8" width="2.8" height="10" fill="#333"/><rect x="13.6" y="20" width="2.8" height="2.8" fill="#333"/></svg>'
        + '<div style="line-height:1.4">Это не является настоящим чеком.<br><br>Продолжить печать ?</div>';
    }
    const skEl = R.lp.querySelector('.sk'); skEl.dataset.t = 'lp-skidka';
    skEl.onclick = e => { e.stopPropagation(); const b = R.box(skEl); dd(b.x + b.w, b.y, [['Скидка на позицию', () => chegOyna('pos')], ['Скидка на весь чек', () => chegOyna('chek')]]); };
    const dmed = () => yoq('DMED')();
    R.app.querySelector('.dmed').dataset.t = 'dmed';
    { const dm = R.app.querySelector('.dmed'); dm.innerHTML = dm.innerHTML.replace('DMED (Ctrl+D , F2)', 'DMED'); dm.title = 'DMED (Ctrl+D , F2)'; }   // 2.0.2.16 tugmasida faqat «DMED» (19.12.2026)
    R.app.querySelector('.dmed').onclick = e => { e.stopPropagation(); dmed(); };
    Object.entries(R.tbIcons).forEach(([n, e]) => { e.dataset.t = 'tb-' + n; e.onclick = ev => { ev.stopPropagation();
      if (n === 'bystry') { otkazOyna(ui.sel); return; }   // «Отказ (INSERT)»
      if (n === 'obnovit') { listChiz(); toast('Ro\'yxat yangilandi (kassa nusxasidan). Admin\'dagi o\'zgarishlar uchun — sinxronizatsiya.'); return; }
      if (TBFN[n]) return TBFN[n](e); }; });
    R.tbIcons.spisok.title = 'Быстрый продукт (F1)'; R.tbIcons.analoggr.title = 'Аналог/Аналог по группе (F8)'; R.tbIcons.cennik.title = 'Карточка товара (Ctrl+I)'; R.tbIcons.zakaz.title = 'Добавить все количество в чек (Ctrl+Enter)';
    R.tbIcons.kalendar.title = 'Добавить 1 уп. (F3)'; R.tbIcons.etiketka.title = 'Ценник'; R.tbIcons.istoriya.title = 'Автообновление'; R.tbIcons.osonapteka.title = 'Oson Apteka'; R.tbIcons.chrome.title = 'Google'; R.tbIcons.telegram.title = 'Техническая поддержка'; if (K().avtoYang) avtoYang(true);
    R.tbIcons.bystry.title = 'Отказ (INSERT)';
    R.tog.dataset.t = 'tb-analogpanel';
    R.tog.onclick = e => { e.stopPropagation(); K().analogPanel = K().analogPanel === false; saqla(); panelKorsat(); toast(K().analogPanel ? '«Аналог» paneli ochildi.' : '«Аналог» paneli yopildi.'); };

    // ===== asboblar paneli — haqiqiy kassa 2.0.2.16 (testabdullox, 19.12.2026, ekrandan piksel bo'yicha): chapda #F2F2F2 ustida ☐ | «Поиск [Esc]» (40–414) | ⚙ «Настройки поиска» | ENG ▾;
    // 531 px dan #DEDEDE: o'tkazgich, Обновить | Быстрый продукт | Отказ | Аналог | Карточка, Добавить все, 1 уп., Ценник, «Ценник ▾» (Товары со скидкой / после переоценки), Автообновление |
    // Oson Apteka, Google | Telegram, referent ▾. Ikonkalar shu kassadan kesilgan: motion-video/assets/kassa-real/tb2-*.png
    {
      const row = R.search.parentNode, tbar = row.parentNode;
      row.style.top = '21px'; row.style.height = '30px'; row.style.background = 'linear-gradient(to right, transparent 531px, #DEDEDE 531px)';
      tbar.appendChild(h('div', '', '', 'position:absolute;left:0;right:0;top:15px;height:1px;background:#B4B4B4'));
      row.appendChild(h('div', '', '', 'position:absolute;left:36px;top:-1px;width:1px;height:32px;background:#B4B4B4'));
      const cb0 = row.querySelector(':scope > .cb'); if (cb0) { cb0.style.left = '9px'; cb0.style.top = '7px'; }
      R.search.style.left = '40px'; R.search.style.top = '-1px'; R.search.style.width = '375px'; R.search.style.height = '32px';
      const til = [...row.children].find(e => e.textContent === 'РУС'), tilU = [...row.children].find(e => e.textContent === '▾');
      if (til) { til.textContent = 'ENG'; til.style.left = '470px'; til.style.top = '3px'; til.dataset.t = 'tb-til'; }
      if (tilU) { tilU.style.left = '514px'; tilU.style.top = '6px'; }
      // klaviatura tili ko'rsatkichi: qidiruvga kirill harf yozilsa — РУС, lotin — ENG (haqiqiysida Windows tili)
      qi.addEventListener('keydown', e => { if (til && e.key && e.key.length === 1) { if (/[а-яё]/i.test(e.key)) til.textContent = 'РУС'; else if (/[a-z]/i.test(e.key)) til.textContent = 'ENG'; } });
      const pill = row.querySelector(':scope > .pill'); if (pill) { pill.style.cssText = 'left:545px;top:4px;width:72px;height:22px;border-radius:11px;background:#D0D0D0;box-shadow:inset 0 0 0 1px #C8C8C8'; pill.firstChild.style.cssText = 'left:9px;top:7px'; }
      row.querySelectorAll(':scope > .tsep').forEach(e => e.remove());
      [652, 689, 726, 763, 969, 1038].forEach(x => row.appendChild(h('i', 'tsep', '', `left:${x}px;top:2px;height:26px;background:#BFBFBF`)));
      const X = { obnovit: 625, spisok: 662, bystry: 699, analoggr: 736, cennik: 774, zakaz: 805, kalendar: 837, etiketka: 869, istoriya: 942, osonapteka: 979, chrome: 1011, telegram: 1048, grafik: 1080 };
      Object.entries(X).forEach(([n, x]) => { const e = R.tbIcons[n]; if (!e) return; e.innerHTML = KassaReal.IK('tb2-' + n); e.style.left = x + 'px'; e.style.top = '0'; e.style.height = '30px'; });
      const yangiIk = (n, x, title, fn) => { const e = h('div', 'tic', KassaReal.IK('tb2-' + n), `left:${x}px;top:0;height:30px;cursor:pointer`); e.dataset.t = 'tb-' + n; e.title = title; e.onclick = ev => { ev.stopPropagation(); fn(e); }; row.appendChild(e); return e; };
      yangiIk('sozlama', 421, 'Настройки поиска', () => qidiruvSozOyna());
      yangiIk('yorliq', 901, 'Ценник', el => { const b = R.box(el); dd(b.x - 7, b.y + b.h + 1, [['Товары со скидкой (онлайн функция)', () => onlaynTovarOyna('skidka'), { i: 'teg' }], ['Товары после переоценки(онлайн функция)', () => onlaynTovarOyna('pereots'), { i: 'teg' }]]); });
    }
    // «Настройки поиска» (⚙) — haqiqiy kassa 2.0.2.16 oynasi (19.12.2026): Стандартный / Умный поиск; «Умный»da Режим поиска, Показать топ, Время отклика (мс) ochiladi;
    // qidiruvda qatnashadigan ustunlar ro'yxati. Saqlanadi, lekin simulyatsiyada qidiruv natijasiga ta'sir qilmaydi (ETALONSIZ: «Умный поиск» natijasi).
    function qidiruvSozOyna() {
      const S = K().qidiruvSoz || { aqlli: false, rejim: 'По началу', top: 20, vaqt: 600, maydon: ['Наименование', 'МНН | АТХ | АТХ - Полный'] };
      const m = oyna('Настройки поиска', 587, 671);
      const r1 = inp('', { tur: 'radio', t: 'qs-standart' }), r2 = inp('', { tur: 'radio', t: 'qs-aqlli' }); r1.name = r2.name = 'qs'; r1.checked = !S.aqlli; r2.checked = !!S.aqlli;
      const L1 = h('label', 'cbl'); L1.append(r1, document.createTextNode('Стандартный поиск')); const L2 = h('label', 'cbl'); L2.append(r2, document.createTextNode('Умный поиск'));
      m.bd.append(L1, L2);
      const box = h('div', 'box', '', 'flex:1;min-height:0;background:#F0F0F0'); m.bd.appendChild(box);
      const rej = sel(['По началу', 'По вхождению'], S.rejim, { t: 'qs-rejim', w: 155 }), top = inp(S.top, { tur: 'number', t: 'qs-top', w: 155 }), vq = inp(S.vaqt, { tur: 'number', t: 'qs-vaqt', w: 155 });
      box.append(qator('Режим поиска', rej), qator('Показать топ', top), qator('Время отклика (мс)', vq));
      const F = ['Наименование', 'Производитель', 'Цена', 'Цена(шт.)', 'Кол-во', 'Срок годности', 'МНН | АТХ | АТХ - Полный', 'Страна', 'Место хранения', 'Температурный режим', 'Серия', 'Реф. Цена', 'Штрих-код', 'Выкладка'];
      box.appendChild(h('div', '', 'Настройка полей, участвующих в поиске', 'font-weight:700;color:#555;background:#E4E4E4;padding:4px 8px'));
      const tw = h('div', 'tw', '', 'flex:1'); box.appendChild(tw);
      tw.innerHTML = '<table class="kt"><thead><tr><th style="width:24px"></th><th>Наименование</th><th style="width:130px">Поиск</th></tr></thead><tbody>' + F.map(f => `<tr><td></td><td>${esc(f)}</td><td style="text-align:center"><input type="checkbox" data-f="${esc(f)}"${S.maydon.includes(f) ? ' checked' : ''}></td></tr>`).join('') + '</tbody></table>';
      const yoqish = () => { const on = r2.checked; [rej, top, vq, ...tw.querySelectorAll('input')].forEach(i => { i.disabled = !on; }); box.style.color = on ? '' : '#A0A0A0'; };
      r1.onchange = r2.onchange = yoqish; yoqish();
      const ft = h('div', '', '', 'display:flex;justify-content:space-between;flex:none');
      ft.append(tugma('Сброс', () => { delete K().qidiruvSoz; saqla(); m.yop(); qidiruvSozOyna(); }), tugma('Сохранить', () => {
        K().qidiruvSoz = { aqlli: r2.checked, rejim: rej.value, top: +top.value || 20, vaqt: +vq.value || 600, maydon: [...tw.querySelectorAll('input:checked')].map(i => i.dataset.f) }; saqla(); m.yop(); toast('Настройки поиска сохранены.'); }));
      m.bd.appendChild(ft);
    }
    // «Товары со скидкой (онлайн функция)» / «Товары после переоценки(онлайн функция)» — haqiqiy kassa 2.0.2.16 (19.12.2026, test bazada bo'sh — 0).
    // Ustunlar haqiqiysidek; simulyatsiyada onlayn ma'lumot yo'q — ro'yxat bo'sh (ETALONSIZ: to'ldirilgan ko'rinish).
    function onlaynTovarOyna(tur) {
      const m = oyna(tur === 'skidka' ? 'Товары со скидкой (онлайн функция)' : 'Товары после переоценки(онлайн функция)', 1280, 640);
      const b1 = h('div', 'bar'); const d1 = inp(D().bugun, { tur: 'date', w: 120 }), d2 = inp(D().bugun, { tur: 'date', w: 120 });
      b1.append(h('span', '', 'Дата с'), d1, h('span', '', 'по'), d2, tugma('⟳ Обновить', () => toast('Нет данных (онлайн функция).')));
      const b2 = h('div', 'bar'); const q = inp('', { w: 310 }); q.placeholder = 'Введите текст для поиска...';
      b2.append(h('span', '', 'Поиск'), q, tugma('🖶 Печать', () => xato('Нет данных для печати.')));
      const ust = tur === 'skidka' ? ['', '☐', 'Oson ID', 'Наименование', 'Производитель', 'Место хранения', 'Цена', 'Цена со скидки', 'Штрих-код | Доп. Ш...'] : ['', '☐', 'Oson ID', 'Наименование', 'Производитель', 'Место хранения', 'Новая цена', 'Штрих-код | Доп. Шт...'];
      const tw = h('div', 'tw', '', 'flex:1'); tw.innerHTML = '<table class="kt"><thead><tr>' + ust.map(u => `<th>${u}</th>`).join('') + '</tr></thead><tbody></tbody></table>';
      m.bd.append(b1, b2, tw, h('div', '', '0', 'font-weight:700;padding:4px 0 0 160px;flex:none'));
    }

    // ================= klaviatura =================
    KS.klaviatura = e => {
      if (!user() || loginEl) return;
      const tgt = e.target, inInput = tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT') && tgt !== qi;
      if (e.key === 'Escape') { if (ddEl) return ddYop(); if (stack.length) { stack[stack.length - 1].yop(); return; } qi.focus(); qi.select(); e.preventDefault(); return; }
      if (inInput || stack.length) return;
      const FK = { F9: 'nal', F10: 'HUMO', F11: 'karta', F12: 'oplata', F7: 'otl' };
      if (FK[e.key]) { e.preventDefault(); lpBos(FK[e.key]); return; }
      if (e.key === 'Insert') { e.preventDefault(); otkazOyna(ui.sel); return; }
      if (e.key === 'F1') { e.preventDefault(); tezOyna(); return; }
      if (e.key === 'F6') { e.preventDefault(); lpBos('pred'); return; }   // «Пред. список (F6)» [B:kassa-real chap panel] — oynasi ETALONSIZ
      if (e.key === 'F2' || (e.ctrlKey && e.code === 'KeyD')) { e.preventDefault(); dmed(); return; }   // «DMED (Ctrl+D , F2)» [B:kassa-real, T7 54:50] — oynasi ETALONSIZ
      if (e.key === 'F4') { e.preventDefault(); yangiChek(); return; }
      if (e.key === 'F5') { e.preventDefault(); listChiz(); anChiz(); toast('Обновлено (kassa nusxasidan).'); return; }
      if (e.key === 'F8') { e.preventDefault(); anZamOyna(ui.sel); return; }   // «Аналог / Аналог по группе» (F8) [T7 43:19, 46:54]
      if ((e.key === 'i' || e.key === 'I' || e.code === 'KeyI') && e.ctrlKey) { e.preventDefault(); kartochka(ui.sel); return; }
      if (e.key === 'F3' && ui.sel) { e.preventDefault(); bir1(ui.sel); return; }
      if (tgt === qi) return;
      if (e.key === 'Delete' && ui.cur >= 0) { const j = joriy(); j.qatorlar.splice(ui.cur, 1); ui.cur = Math.min(ui.cur, j.qatorlar.length - 1); if (!j.qatorlar.length && j.vozvrat) { K().joriy = null; } qayta(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); siljit(e.key === 'ArrowDown' ? 1 : -1); return; }
      if (e.key === 'Enter' && ui.sel) { e.preventDefault(); if (e.ctrlKey) hammasi(ui.sel); else qoshOyna(ui.sel); return; }
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { qi.focus(); }
    };

    // ================= umumiy chizish =================
    function chiz() {
      R.app.querySelector('.tb span').textContent = `OSON KASSA - 2.0.2.16 - [progress | ${FIL().nom} | AB]`;
      if (userSpan) userSpan.querySelector('span').lastChild.textContent = user() || '—';
      if (syncSpan) { const t = K().oxirgiSinx[F()]; const min = t ? Math.max(0, Math.round((Date.now() - new Date(t.replace(' ', 'T')).getTime()) / 60000)) : 0;
        // haqiqiysida — oxirgi sinxronizatsiyadan beri o'tgan vaqt «N минут» [B:kassa-real «2 минут»]
        const hm = x => +x.slice(0, 2) * 60 + +x.slice(3, 5), kun = t ? Math.round((new Date(D().bugun) - new Date(t.slice(0, 10))) / 864e5) : 0;
        const dq = t ? Math.max(0, kun * 1440 + hm(vaqt()) - hm(t.slice(11, 16))) : null; void min;
        syncSpan.querySelector('span').lastChild.textContent = dq == null ? '—' : dq + ' минут'; syncSpan.dataset.t = 'sync-vaqt'; syncSpan.title = 'Oxirgi sinxronizatsiya: ' + (t || '—'); }
      // «Перемещение» menyusi ko'k miltillaydi: kassada yaratilgan, hali yuborilmagan ko'chirish yoki oxirgi sinxronizatsiyada kelgan, qabul qilinmagan kiruvchi ko'chirish bo'lsa
      const pm = menu('Перемещение'); if (pm) pm.classList.toggle('blink', !!user() && (K().peremlar.some(p => p.dan === F() && !p.sinx) || (snap().kirKut || 0) > 0));
      panelKorsat(); listChiz(); anChiz(); ckChiz(); loginChiz();
    }
    KS.chiz = chiz;
    KS.yopHammasi = () => { ddYop(); stack.slice().reverse().forEach(o => o.yop()); };
    KS.api = { tolovOyna, cheklarOyna, otlCheklarOyna, smenaOyna, filialQidir, otkazOyna, kodSkan, klientOyna };
    app.addEventListener('click', () => ddYop());
    chiz();
    return KS;
  }
  window.KassaSim = { build, W, H };
})();
