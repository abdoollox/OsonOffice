// Admin simulyatsiyasi — «Переоценка» (qayta baholash): reyestr, «Переоценка | Новый», hujjat, «Подбор товаров» (filiallar → ishlab chiqaruvchilar → tovarlar),
// «Редактирование цен» («Изменение розничных цен», «Изменение наценки»), «Переоценка в EXCEL», «Пересчитать», faollashtirish, «Переоценка | По филиалам».
// Manba: qismlar/B.md → 13; ko'rinish — asl «13. Переоценка» kadrlari (00:03, 00:51, 01:06, 01:15–01:36, 02:15, 04:15, 05:21–05:51, 06:27–06:57, 07:30, 09:57, 10:12, 10:27; audit 2026-11-26).
// Formula (videoda aytilmagan, mantiqiy): ustama % = (chakana / xarid − 1) × 100; dona narxi = chakana / qadoqdagi; bittasi o'zgarsa qolgani qayta hisoblanadi.
// Taxmin (asl videoda ko'rinmagan): «Товары» yorlig'i ustunlari, «Округлить» qoidasi (100 so'mgacha), «Реф. цена» yonidagi «i» qachon chiqishi, filial hujjatlari raqami,
// mamlakatlar (ma'lumot o'ylab topilgan), faollashtirilgandan keyingi kartochka.
(function () {
  const CSS = `
.ad .pe-bb { padding-right:0; gap:0; position:relative; }
.ad .pe-bi { display:grid; place-items:center; width:30px; height:28px; margin-left:12px; border-left:1px solid rgba(255,255,255,.35); }
.ad .pe-bi b { width:15px; height:15px; border-radius:3px; background:#fff; display:grid; place-items:center; font-size:13px; line-height:1; font-weight:700; }
.ad .btn.gr .pe-bi b { color:#22A45D; } .ad .btn .pe-bi b { color:#2C5BB8; }
.ad .btn.or.pe-bb .pe-bi { background:transparent; }
.ad .pe-ex { display:inline-flex; align-items:center; gap:10px; height:28px; padding:0 0 0 10px; color:#1F2937; font-size:13px; cursor:pointer; }
.ad .pe-ex.off { color:#B9C0CA; }
.ad .pe-ex i { width:28px; height:28px; display:grid; place-items:center; border-left:1px solid #E3E7EC; }
.ad .pe-ps { width:30px; height:28px; border-radius:3px; background:#E5484D; display:grid; place-items:center; cursor:pointer; }
.ad .pe-ref { width:30px; height:28px; border-radius:3px; background:#6E98E3; display:grid; place-items:center; cursor:pointer; flex:none; }
.ad .pe-bdg { position:absolute; right:-6px; top:-8px; min-width:16px; height:16px; padding:0 4px; border-radius:8px; background:#E31B23; color:#fff; font-size:10px; line-height:16px; text-align:center; }
.ad .pe-sr { width:190px; height:28px; display:flex; align-items:center; gap:6px; padding:0 8px; border:1px solid #E3E7EC; border-radius:3px; color:#9AA3AF; background:#fff; }
.ad .pe-sr input { border:none; outline:none; width:100%; background:transparent; font-size:12px; }
.ad .pe-bt { display:flex; align-items:center; gap:10px; padding:6px 6px 6px 0; }
.ad .pe-bt .btn.pe-k { width:130px; justify-content:center; }
.ad .btn.pe-wb { background:transparent; color:#1F2937; }
.ad .pe-clp { width:26px; height:26px; border:1px solid #CBD2DB; border-radius:3px; display:grid; place-items:center; cursor:pointer; background:#fff; }
.ad .pe-trs { width:28px; height:26px; border-radius:3px; background:#E5484D; display:grid; place-items:center; cursor:pointer; position:relative; }
.ad .pe-crd { width:262px; flex:none; background:#fff; margin:0 0 6px 6px; padding:0 10px 10px; overflow:auto; }
.ad .pe-crd .fld { margin-bottom:6px; } .ad .pe-crd .fld label { color:#374151; margin-bottom:2px; }
.ad .pe-crd .fld input, .ad .pe-crd .fld .pe-v { height:30px; background:#fff !important; color:#111827 !important; border:1px solid #CBD2DB; border-radius:3px; display:flex; align-items:center; padding:0 8px; font-size:12.5px; width:100%; }
.ad .pe-crd .fld[style*="246, 177, 0"] .pe-v, .ad .pe-crd .fld[style*="246, 177, 0"] input { background:rgba(246,177,0,.32) !important; border-color:#E0A100; }
.ad .pe-crd .fld .pe-v.ta { height:42px; align-items:flex-start; padding-top:6px; }
.ad .pe-crd .row { gap:6px; }
.ad table.g td .pe-tr { display:inline-block; width:12px; height:14px; vertical-align:middle; cursor:pointer; }
.ad table.g td.pe-red { color:#E31B23; }
.ad .pe-ed { display:flex; align-items:center; justify-content:flex-end; gap:5px; }
.ad table.g input.ci.pe-ci { border:none; background:transparent !important; height:18px; padding:0 1px; width:100%; min-width:40px; }
.ad table.g input.ci.pe-ci:focus { background:#DCE8FA !important; outline:none; }
.ad .pe-rm { flex:none; width:5px; height:10px; background:#D4183D; border-radius:1px; }
.ad .pe-i { font-style:italic; font-family:Georgia, serif; color:#6B7280; margin-left:6px; }
.ad .md.pe-md .mh { height:50px; padding:6px 14px 0 18px; font-size:16px; color:#1F2937; }
.ad .md.pe-md .mh small { font-size:12px; color:#374151; }
.ad .md.pe-md .mh .x { width:30px; height:30px; border-color:#8D96A3; }
.ad .md.pe-md .mb { padding:4px 18px 10px; }
.ad .md.pe-md .mf .btn { min-width:0; width:225px; height:28px; justify-content:center; }
.ad .md.pe-md .mf .btn:not(.rd):not(.pe-or) { background:#3270D0; }
.ad .md.pe-md .fld select { background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 0h10L5 6z' fill='%23555'/%3E%3C/svg%3E") no-repeat right 10px center / 9px 6px; }
.ad .md.pe-md .mf .btn.rd { background:#E8253A; }
.ad .pe-tabs { display:flex; align-items:flex-end; gap:30px; font-size:12px; border-bottom:1px solid #EEF0F3; margin-bottom:10px; }
.ad .pe-tabs span { position:relative; padding:8px 12px; color:#6B7280; }
.ad .pe-tabs span.on { color:#1F2937; border-bottom:2px solid #2C5BB8; }
.ad .pe-tabs span em { position:absolute; right:-8px; top:-4px; min-width:15px; height:15px; border-radius:8px; background:#E31B23; color:#fff; font-size:9.5px; font-style:normal; line-height:15px; text-align:center; }
.ad .pe-tabs .pe-sr { margin-left:auto; margin-bottom:4px; }
.ad .pe-ls { flex:1; overflow:auto; border:1px solid #EEF0F3; display:flex; flex-direction:column; }
.ad .pe-lh, .ad .pe-lr { display:flex; align-items:center; font-size:12px; }
.ad .pe-lh { font-size:10px; color:#4B5563; font-weight:600; height:22px; border-bottom:1px solid #EEF0F3; }
.ad .pe-lr { height:19.5px; border-bottom:1px solid #F3F4F6; cursor:pointer; color:#1F2937; }
.ad .pe-lh > *, .ad .pe-lr > * { padding:0 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ad .pe-lh > :first-child, .ad .pe-lr > :first-child { width:26px; flex:none; display:grid; place-items:center; padding:0; }
.ad .pe-lr input { width:13px; height:13px; margin:0; accent-color:#2C5BB8; }
.ad .pe-lh .c1, .ad .pe-lr .c1 { flex:1; border-right:1px solid #EEF0F3; } .ad .pe-lh .c2, .ad .pe-lr .c2 { width:235px; flex:none; border-right:1px solid #EEF0F3; }
.ad .pe-lh .c3, .ad .pe-lr .c3 { width:80px; flex:none; text-align:right; }
.ad .pe-lf { margin-top:auto; height:26px; display:flex; align-items:center; justify-content:flex-end; gap:14px; padding:0 8px; font-size:10px; color:#4B5563; border-top:1px solid #EEF0F3; }
.ad .pe-pb .chk { font-size:12px; color:#374151; margin:12px 0 10px; }
.ad .pe-pb .pe-war { font-size:10.5px; color:#E31B23; }
.ad .md.pe-md .mf.pe-pf .btn { width:175px; }
.ad .btn.pe-or { background:#F08C2B; }
.ad .pe-sel { font-size:11px; color:#4B5563; } .ad .pe-sel b { display:block; font-size:11px; color:#1F2937; margin-top:6px; font-weight:700; }
.ad .pe-hr { border-top:1px solid #E3E7EC; margin:18px 0 16px; }
.ad .pe-g2 { display:grid; grid-template-columns:1fr 1fr; gap:0 18px; }
.ad .pe-ok { display:flex; align-items:center; gap:14px; font-size:11px; color:#4B5563; margin:6px 0 18px; } .ad .pe-ok input { width:14px; height:14px; margin:0; }
.ad .md.pe-imd .mh { height:36px; } .ad .md.pe-imd .mh span:first-child { display:none; }
.ad .md.pe-imd .mb { padding:0 18px 6px; font-size:14px; color:#4B5563; }
.ad .md.pe-imd .mf .btn { width:190px; min-width:0; background:#3270D0; }
.ad .pe-dd { position:absolute; z-index:40; background:#fff; border-radius:3px; box-shadow:0 6px 18px rgba(0,0,0,.16); padding:6px 0; font-size:12.5px; color:#1F2937; }
.ad .pe-dd div { padding:9px 12px; white-space:nowrap; cursor:pointer; } .ad .pe-dd div:hover { background:#E8F0FE; }
.ad .pe-gear { display:grid; place-items:center; cursor:pointer; }
.ad .pe-tt small { font-size:11.5px; font-weight:600; color:#1F2937; }
`;
  function cssQoy() { if (document.getElementById('pe-css')) return; const s = document.createElement('style'); s.id = 'pe-css'; s.textContent = CSS; document.head.appendChild(s); }
  cssQoy();

  // --- formatlar
  const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const neg = r < 0; const [a, b] = String(Math.abs(r)).split('.'); return (neg ? '-' : '') + grp(a) + (b ? ',' + b : ''); };
  const nuq = (n, d = 2) => dot(n, d).replace(',', '.');                       // kartochkada: «2 717 478 828.72»
  const farq = n => (Math.round(n * 100) / 100 > 0 ? '+' : '') + dot(n);        // «+479 462,5», «-5 120»
  const foiz = n => dot(n, 2) + '%';                                              // «21,65%»
  const ustN = n => String(Math.round(n * 10) / 10);                              // «Наценка новая»: «21.6», «25»
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const P = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const kol = p => p.dona / (p.qadoqdagi || 1);
  const upsht = p => { const q = p.qadoqdagi || 1, u = Math.floor(p.dona / q + 1e-9), s = Math.round(p.dona - u * q); return u && s ? `${u} уп. ${s} шт.` : u ? `${u} уп.` : `${s} шт.`; };
  const MAML = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Узбекистан', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Узбекистан',
    'Берлин-Хеми': 'Германия', 'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Швейцария', 'Санофи': 'Франция', 'Джонсон': 'США', 'Мерк': 'Германия', 'ГСК': 'Великобритания',
    'Ядран': 'Хорватия', 'Биотики': 'Россия', 'Витафарм': 'Россия', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };
  const ust = (y, x) => x ? (y / x - 1) * 100 : 0;
  function summa(A, r) {
    let e = 0, y = 0; const fil = new Set();
    r.qatorlar.forEach(q => { const p = P(A, q.partiya); const k = kol(p); e += k * q.eski; y += k * q.yangi; fil.add(p.filial); });
    return { eski: e, yangi: y, farq: y - e, fil: fil.size, soni: r.qatorlar.length };
  }
  const ortUst = (A, rows, f) => { const v = rows.map(q => ust(f(q), P(A, q.partiya).xarid)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const yig = (rows, f) => rows.reduce((s, q) => s + f(q), 0);

  // --- ikonkalar
  const GEAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#6B7280"><path d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z"/><circle cx="12" cy="12" r="3.3" fill="#fff"/></svg>';
  const XLS = '<svg viewBox="0 0 24 24" width="17" height="17"><rect x="2" y="2" width="20" height="20" rx="3" fill="#1E7145"/><rect x="5" y="5" width="14" height="14" rx="1" fill="#fff"/><path d="M8.5 8l7 8M15.5 8l-7 8" stroke="#1E7145" stroke-width="2.2"/></svg>';
  const EXD = '<svg viewBox="0 0 24 24" width="16" height="16" fill="#5F6B7A"><path d="M6 2h8l5 5v15H6z"/><path fill="#fff" d="M9 12h7v1.6H9zM9 15.5h7v1.6H9z"/></svg>';
  const PSCH = '<svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M6 2h8l5 5v15H6z"/><path fill="#E5484D" d="M9 11h7v1.6H9zM9 14.5h7v1.6H9zM9 18h4v1.6H9z"/></svg>';
  const REF = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M19 3v4.5h-4.5M5 21v-4.5h4.5"/></svg>';
  const TRASH = '<svg class="pe-tr" viewBox="0 0 24 24" fill="#E31B23"><path d="M9 2h6l1 2h4v2H4V4h4z"/><path d="M5.5 7.5h13L17 22H7z"/></svg>';
  const TRASHW = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#fff"><path d="M9 2h6l1 2h4v2H4V4h4z"/><path d="M5.5 7.5h13L17 22H7z"/></svg>';
  const CLP = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#2C5BB8" stroke-width="2" stroke-linecap="round"><path d="M4 6h9M4 12h6M4 18h9M20 8l-4 4 4 4"/></svg>';
  const LUPA = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';

  // tugma + o'ng tomonda ikonka qismi (› yoki Excel)
  const ikB = (A, matn, cls, fn, ich) => { const b = A.tugma(matn, cls, fn); b.classList.add('pe-bb'); b.appendChild(A.h('span', 'pe-bi', ich || '<b>›</b>')); return b; };
  const qid = (A, fn) => { const s = A.h('label', 'pe-sr', `<input placeholder="Поиск (F2)">${LUPA}`); const i = s.querySelector('input'); i.oninput = () => fn && fn(i.value.trim().toLowerCase()); return s; };
  const refB = (A, fn) => { const b = A.h('span', 'pe-ref', REF); b.onclick = () => { fn ? fn() : A.yangila(); }; return b; };
  const exB = (A, off) => { const b = A.h('span', 'pe-ex' + (off ? ' off' : ''), `Экспорт EXCEL<i>${EXD}</i>`); return b; };
  // modal sarlavhasi: «Переоценка | <small>Новый</small>»
  const mdSar = (m, a, b) => { m.el.classList.add('pe-md'); m.el.querySelector('.mh span').innerHTML = A_esc(a) + (b ? ' | <small>' + A_esc(b) + '</small>' : ''); };
  const A_esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // jadval + asl jami qatori (har ustunning o'z `j` funksiyasi bilan)
  function jad(A, o) {
    const tb = A.jadval(Object.assign({}, o, { jami: false }));
    const jq = rows => { if (!rows.length) return; const tbody = tb.querySelector('tbody'); const nth = tb.querySelectorAll('thead th').length;
      const tds = ['<td class="n">' + rows.length + '</td>'].concat(o.ustunlar.map(u => `<td class="${u.o || ''}">${u.j ? u.j(rows) : ''}</td>`));
      while (tds.length < nth) tds.push('<td></td>');
      tbody.appendChild(A.h('tr', 'jm', tds.join(''))); };
    const q0 = tb.qayta; tb.qayta = rows => { q0(rows); jq(rows); }; jq(o.qatorlar);
    return tb;
  }
  const sanaVaqt = (A, s) => A.sanaVaqt(s);

  // ======================= REYESTR =======================
  AdminSim.sahifa('pereots', (A, bd, holat) => {
    const { D, h } = A;
    let tanl = null, q = '';
    const royxat = () => D.pereotsenkalar.filter(r => (!holat || r.holat === holat) && (!q || String(r.raqam).includes(q) || (r.izoh || '').toLowerCase().includes(q))).slice().reverse();
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const S = r => summa(A, r);
    const tb = jad(A, { qatorlar: royxat(), tanlangan: r => r === tanl, onRow: r => { if (tanl === r) return A.och('pereotsDoc', r.id); tanl = r; tb.qayta(royxat()); pastChiz(); }, ustunlar: [
      { n: 'Статус', k: r => `<span class="st ${r.holat === 'Активированный' ? 'ak' : 'ed'}"><i></i></span>`, w: 40 },
      { n: 'Док. номер', k: r => r.raqam, o: 'n', w: 64 }, { n: 'Дата переоценки', k: r => A.sana(r.sana), w: 92 }, { n: 'Кол-во филиалов', k: r => S(r).fil, o: 'n', w: 92 },
      { n: 'Кол-во позиций', k: r => r.qatorlar.length, o: 'n', w: 86 }, { n: 'Старая сумма', k: r => dot(S(r).eski), o: 'n', w: 96, j: rs => dot(yig(rs, r => S(r).eski)) },
      { n: 'Новая сумма', k: r => dot(S(r).yangi), o: 'n', w: 96, j: rs => dot(yig(rs, r => S(r).yangi)) },
      { n: 'Разница в сумме', k: r => dot(S(r).farq), o: 'n', w: 96, j: rs => dot(yig(rs, r => S(r).farq)) }, { n: 'Примечание', k: r => A.esc(r.izoh), w: 160 },
      { n: 'Дата создания', k: r => A.sanaVaqt(r.yaratildi), w: 104 }, { n: 'Кем создан', k: () => 'apteka', w: 380 },
      { n: 'Дата изменения', k: r => A.sanaVaqt(r.ozgardi || r.yaratildi), w: 104 }, { n: 'Кем изменен', k: () => 'apteka' }, { n: '', nh: `<span class="pe-gear">${GEAR}</span>`, k: () => A.PEN, w: 34 }],
      ichki: (tr, r) => { tr.ondblclick = () => A.och('pereotsDoc', r.id); } });
    tepa.appendChild(tb);
    function pastChiz() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:22px;font-weight:600;font-size:12px;padding:3px 8px;background:#fff">⌄ В документе</div>';
      past.appendChild(jad(A, { inset: '22px 6px 6px 6px', ustunlar: royxatUst(A), qatorlar: tanl ? tanl.qatorlar : [] }));
    }
    pastChiz();
    const ex = exB(A); ex.onclick = () => {};
    A.sarlavha('Переоценка', { qm: true, tugmalar: [A.tugma('Создать', '', yangi, true), A.yangilaTugma(), ex, A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(royxat()); })] });
    function yangi() {
      const t = h('div'); const s = A.maydon('Дата', 'date', D.bugun), iz = A.maydon('Примечание', 'textarea', ''); s.style.width = '50%'; t.append(s, iz);
      const m = A.modal('Переоценка | Новый', t, { w: 450, tugmalar: [['Сохранить', '', () => {
        if (!s.inp.value || s.inp.value > D.bugun || s.inp.value < AdminData.kunQosh(D.bugun, -10)) { s.xato('Дату можно указать не ранее чем за 10 дней'); return false; }
        const r = { id: 'r' + (++D.sanoq.pereots) + '_' + Date.now() % 10000, raqam: D.sanoq.pereots, sana: s.inp.value, izoh: iz.inp.value, holat: 'Редактируется', qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
        D.pereotsenkalar.push(r); A.saqla(); A.xabar('Успешно'); A.och('pereotsDoc', r.id);
      }]] });
      mdSar(m, 'Переоценка', 'Новый');
    }
  });

  // reyestr pastidagi «В документе» (asl 00:03)
  function royxatUst(A) {
    const t = q => A.tovar(P(A, q.partiya).tovar), p = q => P(A, q.partiya);
    return [
      { n: 'Филиал', k: q => A.filial(p(q).filial).nom, w: 80 }, { n: 'Наименование', k: q => A.esc(t(q).nom), w: 210 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 140 },
      { n: 'Кол-во', k: q => A.fmtq(kol(p(q))), o: 'n', w: 70, j: rs => A.fmtq(yig(rs, q => kol(p(q)))) }, { n: 'Покупная цена', k: q => dot(p(q).xarid), o: 'n', w: 80 },
      { n: 'Старая наценка', k: q => foiz(ust(q.eski, p(q).xarid)), o: 'n', w: 64, j: rs => foiz(ortUst(A, rs, q => q.eski)) }, { n: 'Старая розничная цена', k: q => dot(q.eski), o: 'n', w: 80 },
      { n: 'Новая наценка', k: q => foiz(ust(q.yangi, p(q).xarid)), o: 'n', w: 64, j: rs => foiz(ortUst(A, rs, q => q.yangi)) }, { n: 'Новая розничная цена', k: q => dot(q.yangi), o: 'n', w: 80 },
      { n: 'Сумма розничная', k: q => dot(kol(p(q)) * q.eski), o: 'n', w: 84, j: rs => dot(yig(rs, q => kol(p(q)) * q.eski)) },
      { n: 'Новая розничная сумма', k: q => dot(kol(p(q)) * q.yangi), o: 'n', w: 84, j: rs => dot(yig(rs, q => kol(p(q)) * q.yangi)) },
      { n: 'Сумма розн. разницы', k: q => dot(kol(p(q)) * (q.yangi - q.eski)), o: 'n', w: 84, j: rs => dot(yig(rs, q => kol(p(q)) * (q.yangi - q.eski))) },
      { n: 'ставка НДС', k: () => 12, o: 'n', w: 40 }, { n: 'Серия', k: q => p(q).seriya, w: 60 }, { n: 'Срок годности', k: q => A.sana(p(q).muddat), w: 76 },
      { n: 'Дата создания', k: q => A.sanaVaqt(q.yaratildi || ''), w: 104 }, { n: 'Кем создан', k: () => 'apteka', w: 50 }, { n: 'Дата изменения', k: q => A.sanaVaqt(q.yaratildi || ''), w: 104 },
      { n: 'Кем изменен', k: () => 'apteka', w: 50 }, { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 70 }, { n: '', nh: `<span class="pe-gear">${GEAR}</span>`, k: () => '', w: 30 },
    ];
  }

  // ======================= HUJJAT (asl 01:06, 06:27, 06:57) =======================
  AdminSim.sahifa('pereotsDoc', (A, bd, id) => {
    const { D, h } = A; const r = D.pereotsenkalar.find(x => x.id === id); if (!r) return A.och('pereots');
    A.toliq(true);
    const akt = r.holat === 'Активированный'; const S = summa(A, r);
    const bel = A.peBel && A.peBel.id === r.id ? A.peBel.set : new Set(); A.peBel = { id: r.id, set: bel };
    [...bel].forEach(x => { if (!r.qatorlar.includes(x)) bel.delete(x); });
    const xlB = ikB(A, 'Переоценка в EXCEL', 'or', e => excelMenyu(A, r, xlB), XLS);
    const ex = exB(A, !r.qatorlar.length); ex.onclick = () => {};
    const ps = A.h('span', 'pe-ps', PSCH); ps.title = 'Пересчитать'; ps.onclick = () => pereschitat(A, r);
    const udl = A.tugma('Удалить', 'rd', () => A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { D.pereotsenkalar = D.pereotsenkalar.filter(x => x !== r); A.saqla(); A.och('pereots'); }]] }));
    A.sarlavha('Переоценка', { orqaga: () => A.och('pereots'), tugmalar: (akt && window.SIM_TALABA === true ? [nds118()] : []).concat([xlB, ex], akt ? [] : [udl, ps]) });
    // o'quvchi rejimi — haqiqiy 1.1.8 (solishtirish-admin.md 13-band): aktiv hujjatda qizil «Сделать ставку НДС как в поступлений».
    //   14.12 haqiqiy Admin'dan (etalon-1.1.8/pereots-nds-tasdiq.jpg; tugma faqat tasdiq oynasini ochadi): «!» · «Хотите ли вы, сделать ставку НДС как в поступлений?» ·
    //   qizil «Вы не можете вернуть свое действие» · Отменить | Подтвердить. Подтвердить → server yangi Переоценка hujjatini yaratadi (ставка НДС — kirimdagidek;
    //   Обновление 1.0.106), «Успешно» va yangi hujjat yangi oynada ochiladi. Yangi hujjatning holati/ko'rinishi ETALONSIZ — simulyatsiyada yaratilmaydi (xabar chiqadi).
    function nds118() {
      return A.tugma('Сделать ставку НДС как в поступлений', 'rd', () => {
        const m = A.modal('Уведомление об', '<div>Вы не можете вернуть свое действие</div>', { w: 500, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
          A.xabar('Подтвердить: в программе создаётся новый документ Переоценки со ставкой НДС как в поступлении (в симуляции не создаётся)', 'w'); }]] });
        const tt = m.el.querySelector('.og-t'); if (tt) { tt.textContent = 'Хотите ли вы, сделать ставку НДС как в поступлений?'; tt.style.fontSize = '22px'; }
        A.peNds = m; return m;
      });
    }
    const wrap = h('div', null, null, 'position:absolute;inset:0;display:flex;flex-direction:column'); bd.appendChild(wrap);
    // yuqori qator: Активировать | Редактировать | yig'ish | (savat) ............ Поиск ⟳ Подбор товаров › Редактировать цены ›
    const ap = h('div', 'pe-bt', null, 'height:40px;padding:6px 6px 0 6px;background:#fff;margin:0 6px 0 6px');
    let q = '';
    const clp = h('span', 'pe-clp', CLP);
    const trs = h('span', 'pe-trs', TRASHW + '<span class="pe-bdg"></span>'); trs.onclick = () => ochirTanlangan();
    if (!akt) ap.append(A.tugma('Активировать', 'pe-k', aktiv), A.tugma('Редактировать', 'pe-wb pe-k', tahrir));
    ap.append(clp, trs);
    ap.appendChild(h('span', null, null, 'flex:1'));
    ap.append(qid(A, v => { q = v; tb.qayta(rows()); }), refB(A));
    if (!akt) ap.append(ikB(A, 'Подбор товаров', 'gr', () => podbor(A, r)), ikB(A, 'Редактировать цены', '', () => A.och('pereotsNarx', r.id)));
    wrap.appendChild(ap);
    const dc = h('div', null, null, 'flex:1;position:relative;display:flex;margin-top:6px'); wrap.appendChild(dc);
    const crd = h('div', 'pe-crd');
    const f = (l, v, cls) => `<div class="fld"><label>${l}</label><div class="pe-v ${cls || ''}">${A.esc(v)}</div></div>`;
    crd.innerHTML = `<div class="fld"><label>Статус</label><div class="pe-v">${A.holat(r.holat)}</div></div>
      <div class="row">${f('Дата', A.sana(r.sana))}${f('Док. номер', r.raqam)}</div>${f('Старая сумма', nuq(S.eski))}${f('Новая сумма', nuq(S.yangi))}${f('Разница', farq(S.farq))}
      <div class="row">${f('Кол-во филиалов', S.fil)}${f('Кол-во позиций', S.soni)}</div>${f('Примечание', r.izoh || '', 'ta')}${f('Создано', 'apteka (' + A.sanaVaqt(r.yaratildi) + ')')}${f('Изменено', 'apteka (' + A.sanaVaqt(r.ozgardi || r.yaratildi) + ')')}`;
    const dr = h('div', 'dr'); dc.append(crd, dr);
    clp.onclick = () => { crd.style.display = crd.style.display === 'none' ? '' : 'none'; };
    const rows = () => r.qatorlar.filter(x => !q || A.tovar(P(A, x.partiya).tovar).nom.toLowerCase().includes(q));
    const ustlar = [{ n: '', nh: '<input type="checkbox" class="pe-all">', k: x => `<input type="checkbox" data-b${bel.has(x) ? ' checked' : ''}>`, w: 22 }].concat(hujjatUst(A))
      .concat([{ n: '', nh: `<span class="pe-gear">${GEAR}</span>`, k: () => akt ? '' : TRASH, w: 24 }]);
    const tb = jad(A, { inset: '0 6px 6px 6px', ustunlar: ustlar, qatorlar: rows(), ichki: (tr, x) => {
      tr.querySelector('[data-b]').onchange = e => { e.target.checked ? bel.add(x) : bel.delete(x); belChiz(); };
      const t = tr.querySelector('.pe-tr'); if (t) t.onclick = () => A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { r.qatorlar = r.qatorlar.filter(z => z !== x); bel.delete(x); A.saqla(); A.yangila(); }]] });
    } });
    dr.appendChild(tb);
    function belChiz() {
      trs.style.display = bel.size && !akt ? '' : 'none'; trs.querySelector('.pe-bdg').textContent = bel.size;
      const all = tb.querySelector('.pe-all'); if (all) { all.checked = !!bel.size && bel.size === r.qatorlar.length; all.onchange = () => { if (all.checked) r.qatorlar.forEach(x => bel.add(x)); else bel.clear(); tb.qayta(rows()); belChiz(); }; }
      tb.querySelectorAll('tbody tr').forEach(tr => tr.classList.remove('sel'));
    }
    const q0 = tb.qayta; tb.qayta = x => { q0(x); belChiz(); }; belChiz();
    A.peDoc = { r, tb, bel, belChiz, trs, crd, ps };
    function ochirTanlangan() {
      A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => { r.qatorlar = r.qatorlar.filter(z => !bel.has(z)); bel.clear(); A.saqla(); A.yangila(); }]] });
    }
    function tahrir() {
      const t = h('div'); const s = A.maydon('Дата', 'date', r.sana), iz = A.maydon('Примечание', 'textarea', r.izoh || ''); s.style.width = '50%'; t.append(s, iz);
      const m = A.modal('Переоценка | Редактирование', t, { w: 450, tugmalar: [['Сохранить', '', () => {
        if (!s.inp.value || s.inp.value > D.bugun || s.inp.value < AdminData.kunQosh(D.bugun, -10)) { s.xato('Дату можно указать не ранее чем за 10 дней'); return false; }
        r.sana = s.inp.value; r.izoh = iz.inp.value; A.saqla(); A.xabar('Успешно'); A.yangila(); }]] });
      mdSar(m, 'Переоценка', 'Редактирование');
    }
    function aktiv() {
      if (!r.qatorlar.length) return A.xabar('В документе нет товаров', 'e');
      A.modal('Уведомление об активации', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
        r.qatorlar.forEach(q => { const p = A.D.partiyalar.find(x => x.id === q.partiya); if (p) p.chakana = q.yangi; });
        r.holat = 'Активированный'; r.olindi = {}; r.ozgardi = D.bugun + ' ' + new Date().toTimeString().slice(0, 5); A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
    }
  });

  // hujjat ustunlari (asl 01:06 sarlavha, 06:27 qiymatlar)
  function hujjatUst(A) {
    const t = q => A.tovar(P(A, q.partiya).tovar), p = q => P(A, q.partiya);
    const post = q => A.post((A.D.kirimlar.find(k => k.id === p(q).kirim) || {}).post).nom || '';
    return [
      { n: 'Филиал', k: q => A.filial(p(q).filial).nom, w: 74 }, { n: 'Наименование', k: q => A.esc(t(q).nom), w: 200 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 130 },
      { n: 'Кол-во', k: q => A.fmtq(kol(p(q))), o: 'n', w: 70, j: rs => A.fmtq(yig(rs, q => kol(p(q)))) }, { n: 'Кол-во уп. шт.', k: q => upsht(p(q)), o: 'n', w: 80 },
      { n: 'Покупная цена', k: q => dot(p(q).xarid), o: 'n', w: 74 }, { n: 'Старая наценка', k: q => foiz(ust(q.eski, p(q).xarid)), o: 'n', w: 60, j: rs => foiz(ortUst(A, rs, q => q.eski)) },
      { n: 'Старая цена', k: q => dot(q.eski), o: 'n', w: 70 }, { n: 'Старая цена за шт.', k: q => dot(q.eski / (p(q).qadoqdagi || 1)), o: 'n', w: 74 },
      { n: 'Реф. цена', k: q => t(q).referent ? dot(t(q).referent) : '', o: 'n', w: 70 }, { n: 'Дата реф. цен', k: q => t(q).referent ? A.sana(refSana(A)) : '', w: 70 },
      { n: 'Новая наценка', k: q => foiz(ust(q.yangi, p(q).xarid)), o: 'n', w: 60, j: rs => foiz(ortUst(A, rs, q => q.yangi)) }, { n: 'Новая цена', k: q => dot(q.yangi), o: 'n', w: 70 },
      { n: 'Новая цена за шт.', k: q => dot(q.yangi / (p(q).qadoqdagi || 1)), o: 'n', w: 74 },
      { n: 'Сумма розничная', k: q => dot(kol(p(q)) * q.eski), o: 'n', w: 84, j: rs => dot(yig(rs, q => kol(p(q)) * q.eski)) },
      { n: 'Новая розничная сумма', k: q => dot(kol(p(q)) * q.yangi), o: 'n', w: 84, j: rs => dot(yig(rs, q => kol(p(q)) * q.yangi)) },
      { n: 'Сумма розн. разницы', k: q => dot(kol(p(q)) * (q.yangi - q.eski)), o: 'n', w: 80, j: rs => dot(yig(rs, q => kol(p(q)) * (q.yangi - q.eski))) },
      { n: 'ставка НДС', k: () => 12, o: 'n', w: 40 }, { n: 'Сумма НДС', k: q => dot(kol(p(q)) * q.yangi * 12 / 112), o: 'n', w: 70 }, { n: 'Серия', k: q => p(q).seriya, w: 60 },
      { n: 'Срок годности', k: q => A.sana(p(q).muddat), w: 74 }, { n: 'Поставщик', k: q => A.esc(post(q)), w: 120 }, { n: 'Дата поставки', k: q => A.sana(p(q).kirimSana), w: 74 },
    ];
  }
  const refSana = A => AdminData.kunQosh(A.D.bugun, -7);

  // «Пересчитать» (asl 06:42–06:57): narxi o'zgarmagan qatorlar olib tashlanadi, qolganlari belgilangan bo'lib qoladi
  function pereschitat(A, r) {
    A.modal('Уведомление об удалении', '<div>Вы не можете вернуть свое действие</div>', { w: 380, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
      r.qatorlar = r.qatorlar.filter(q => q.yangi !== q.eski); A.saqla();
      A.peBel = { id: r.id, set: new Set(r.qatorlar) }; A.yangila();
    }]] });
  }

  // ======================= ПЕРЕОЦЕНКА В EXCEL → Экспорт / Импорт (asl 06:27, 09:57; faylda faqat yashil «Новая цена» o'zgartiriladi) =======================
  function excelMenyu(A, r, btn) {
    const old = A.app.querySelector('.pe-dd'); if (old) { old.remove(); return; }
    const b = btn.getBoundingClientRect(), a = A.app.getBoundingClientRect();
    const m = A.h('div', 'pe-dd', null, `right:${a.right - b.right}px;top:${b.bottom - a.top + 2}px;width:${b.width}px`);
    const it = (n, fn) => { const x = A.h('div', null, n); x.onclick = () => { m.remove(); fn(); }; m.appendChild(x); return x; };
    it('Экспорт', () => {});
    it('Импорт', () => excelImport(A, r));
    A.app.appendChild(m); A.peDD = m;
    setTimeout(() => A.app.ownerDocument.addEventListener('click', e => { if (!m.contains(e.target)) m.remove(); }, { once: true }), 0);
    return m;
  }
  function excelImport(A, r) {
    // simulyatsiya: fayl tanlangan deb hisoblanadi — har qatorga +5 % (100 so'mgacha yaxlitlab)
    let n = 0; if (r.holat !== 'Активированный') r.qatorlar.forEach(q => { const y = Math.round(q.eski * 1.05 / 100) * 100; if (y !== q.yangi) { q.yangi = y; n++; } });
    A.saqla();
    return excelNatija(A, n, () => A.yangila());
  }
  function excelNatija(A, n, keyin) {
    const m = A.modal('', `<div>Изменение переоценка : ${n}</div>`, { w: 300, tugmalar: [['Закрыть', '', () => { keyin && keyin(); }]] });
    m.el.classList.add('pe-imd'); return m;
  }
  AdminSim.pereotsExcel = { menyu: excelMenyu, natija: excelNatija };   // video uchun

  // ======================= ПОДБОР ТОВАРОВ (asl 01:15–01:45) =======================
  function podbor(A, r) {
    const { D, h } = A;
    const tan = { fil: new Set(), ich: new Set(), tov: new Set() };
    let bosqich = 0, qs = ''; const nomlar = ['Выбор филиалов', 'Производители', 'Товары'];
    const t = h('div', 'pe-pb', null, 'height:540px;display:flex;flex-direction:column');
    const tabs = h('div', 'pe-tabs'); const lst = h('div', 'pe-ls');
    const sr = qid(A, v => { qs = v; chiz(); });
    const turli = A.belgi('Выбрать только товары с разными розничными ценами', false);
    t.append(tabs, lst, turli, h('div', 'pe-war', 'Если вы не выберете, будет выбрано все'));
    const filOk = p => !tan.fil.size || tan.fil.has(p.filial);
    const qol = f => A.fmtq(D.partiyalar.filter(p => p.dona > 0 && filOk(p) && f(p)).reduce((s, p) => s + kol(p), 0));
    const ichlar = () => [...new Set(D.partiyalar.filter(p => p.dona > 0 && filOk(p)).map(p => A.tovar(p.tovar).ich))].sort((a, b) => a.localeCompare(b));
    const turliMi = x => new Set(D.partiyalar.filter(p => p.tovar === x.id && p.dona > 0 && filOk(p)).map(p => p.chakana)).size > 1;
    const tovs = () => D.tovarlar.filter(x => (!tan.ich.size || tan.ich.has(x.ich)) && D.partiyalar.some(p => p.tovar === x.id && p.dona > 0 && filOk(p)) && (!turli.inp.checked || turliMi(x)));
    const mf = h('div', 'mf pe-pf');
    // etalon (test admin 1.1.7, pereotsenka-podbor-*.jpg): 1–2-yorliq — «Завершить» (qizil) [+ «Назад»] + «Следующий»; 3-yorliq «Товары» — «Назад» + «Применить» (ko'k)
    const zav = A.tugma('Завершить', 'rd', () => yakun());
    const prm = A.tugma('Применить', '', () => yakun());
    const naz = A.tugma('Назад', 'pe-or', () => { if (bosqich > 0) { bosqich--; chiz(); } });
    const nxt = A.tugma('Следующий', '', () => { if (bosqich < 2) { bosqich++; chiz(); } });
    function chiz() {
      tabs.innerHTML = ''; nomlar.forEach((n, i) => { const s = h('span', i === bosqich ? 'on' : '', A.esc(n)); const k = [tan.fil, tan.ich, tan.tov][i].size; if (k) s.appendChild(h('em', null, String(k))); s.onclick = () => { bosqich = i; chiz(); }; tabs.appendChild(s); });
      tabs.appendChild(sr);
      const qq = x => !qs || String(x).toLowerCase().includes(qs);
      const sat = bosqich === 0 ? D.filiallar.filter(f => qq(f.nom)).map(f => [f.id, f.nom, f.tur === 'С' ? 'Склад' : 'Торговая точка'])
        : bosqich === 1 ? ichlar().filter(qq).map(i => [i, i, MAML[i] || 'Узбекистан', qol(p => A.tovar(p.tovar).ich === i)])
        : tovs().filter(x => qq(x.nom)).map(x => [x.id, x.nom, x.ich, qol(p => p.tovar === x.id)]);
      const to = [tan.fil, tan.ich, tan.tov][bosqich];
      const hd = bosqich === 0 ? ['Наименование', 'Тип'] : bosqich === 1 ? ['Наименование', 'Страна', 'Остаток'] : ['Наименование', 'Производитель', 'Остаток'];
      lst.innerHTML = `<div class="pe-lh"><span></span><span class="c1">${hd[0]}</span><span class="${bosqich ? 'c2' : 'c1'}" style="${bosqich ? '' : 'flex:none;width:235px;border-right:none'}">${hd[1]}</span>${hd[2] ? `<span class="c3">${hd[2]}</span>` : ''}</div>`;
      sat.forEach(([v, n, b, c]) => {
        const l = h('label', 'pe-lr', `<span><input type="checkbox"${to.has(v) ? ' checked' : ''}></span><span class="c1">${A.esc(n)}</span><span class="${bosqich ? 'c2' : 'c1'}" style="${bosqich ? '' : 'flex:none;width:235px;border-right:none'}">${A.esc(b)}</span>${bosqich ? `<span class="c3">${c}</span>` : ''}`);
        l.dataset.v = v; l.querySelector('input').onchange = e => { e.target.checked ? to.add(v) : to.delete(v); chiz(); }; lst.appendChild(l);
      });
      if (bosqich) lst.appendChild(h('div', 'pe-lf', `Строк: <select><option>50</option></select><span>1 - ${sat.length} из ${sat.length}</span><span style="letter-spacing:6px;opacity:.6">|‹ ‹ <b style="letter-spacing:0">1</b> › ›|</span>`));
      mf.innerHTML = ''; if (bosqich < 2) mf.append(zav); if (bosqich > 0) mf.append(naz); mf.append(bosqich < 2 ? nxt : prm);
      A.podborForma && (A.podborForma.bosqich = bosqich);
    }
    function yakun() {
      const fil = tan.fil.size ? tan.fil : null;
      let tl = tovs(); if (tan.tov.size) tl = tl.filter(x => tan.tov.has(x.id));
      let pts = D.partiyalar.filter(p => p.dona > 0 && tl.some(x => x.id === p.tovar) && (!fil || fil.has(p.filial)));
      if (turli.inp.checked) pts = pts.filter(p => new Set(D.partiyalar.filter(x => x.tovar === p.tovar && x.dona > 0 && (!fil || fil.has(x.filial))).map(x => x.chakana)).size > 1);
      pts.forEach(p => { if (!r.qatorlar.some(q => q.partiya === p.id)) r.qatorlar.push({ partiya: p.id, eski: p.chakana, yangi: p.chakana }); });
      // asl: ro'yxat nomi bo'yicha (alifbo), bir nom ichida — filial
      const kal = q => { const p = P(A, q.partiya); return [A.tovar(p.tovar).nom, A.filial(p.filial).nom, p.kirimSana || '']; };
      r.qatorlar.sort((a, b) => { const x = kal(a), y = kal(b); for (let i = 0; i < 3; i++) { const c = x[i].localeCompare(y[i]); if (c) return c; } return 0; });
      A.saqla(); md.yop(); A.och('pereotsNarx', r.id); A.xabar('Успешно');
    }
    const md = A.modal('Переоценка | Подбор товаров', t, { w: 620 }); mdSar(md, 'Переоценка', 'Подбор товаров');
    md.el.appendChild(mf);
    A.podborForma = { md, turli, nxt, zav, prm, naz, bk: zav, lst, tabs, chiz, tan, qator: v => [...lst.querySelectorAll('.pe-lr')].find(l => l.dataset.v === v || l.textContent.includes(v)) };   // video uchun (2.16/2.17)
    chiz();
    return A.podborForma;
  }

  // ======================= REDAKTIROVANIE CEN (asl 02:15, 04:15, 05:21) =======================
  AdminSim.sahifa('pereotsNarx', (A, bd, id) => {
    const { D, h } = A; const r = D.pereotsenkalar.find(x => x.id === id); if (!r) return A.och('pereots');
    A.toliq(true);
    const bel = A.peNarxBel && A.peNarxBel.id === r.id ? A.peNarxBel.set : new Set(); A.peNarxBel = { id: r.id, set: bel };
    let q = '';
    A.sarlavha('Переоценка № ' + r.raqam, { orqaga: () => A.och('pereotsDoc', r.id) });
    const tt = A.app.querySelector('.hd .tt'); tt.classList.add('pe-tt'); tt.insertAdjacentHTML('beforeend', ' | <small>Редактирование цен</small>');
    const ap = h('div', null, null, 'position:absolute;left:6px;right:6px;top:6px;height:36px;display:flex;align-items:center;gap:8px;background:#fff;padding:0 6px');
    const bdg = b => { b.appendChild(h('span', 'pe-bdg')); return b; };
    const bIzm = bdg(A.tugma('Изменить розничные цены', 'lt', () => ozgartir('c'))), bUst = bdg(A.tugma('Изменить наценку', 'lt', () => ozgartir('u')));
    [bIzm, bUst].forEach(b => { b.style.position = 'relative'; });
    const pb = ikB(A, 'Подбор товаров', 'gr', () => podbor(A, r));
    const qd = qid(A, v => { q = v; tb.qayta(royxat()); }); qd.style.marginLeft = 'auto';
    ap.append(pb, qd, refB(A), bIzm, bUst, A.filtrTugma()); bd.appendChild(ap);
    const royxat = () => r.qatorlar.filter(x => !q || A.tovar(P(A, x.partiya).tovar).nom.toLowerCase().includes(q));
    const t = x => A.tovar(P(A, x.partiya).tovar), p = x => P(A, x.partiya);
    const ed = (data, v) => `<span class="pe-ed"><input class="ci pe-ci" data-${data} value="${v}"><i class="pe-rm"></i></span>`;
    const yuqori = x => t(x).referent && x.eski > t(x).referent;
    const ust = [{ n: '', nh: '<input type="checkbox" class="pe-all">', k: x => `<input type="checkbox" data-b${bel.has(x) ? ' checked' : ''}>`, w: 22 },
      { n: 'Филиал', k: x => A.filial(p(x).filial).nom, w: 70 }, { n: 'Наименование', k: x => A.esc(t(x).nom), w: 200 },
      { n: 'Кол-во', k: x => A.fmtq(kol(p(x))), o: 'n', w: 70, j: rs => A.fmtq(yig(rs, x => kol(p(x)))) }, { n: 'Срок годн.', k: x => A.sana(p(x).muddat), w: 74 },
      { n: 'Покупная цена', k: x => dot(p(x).xarid), o: 'n', w: 76 }, { n: 'Наценка', k: x => foiz(ust_(x.eski, x)), o: 'n', w: 62, j: rs => foiz(ortUst(A, rs, x => x.eski)) },
      { n: 'Цена за шт.', k: x => dot(x.eski / (p(x).qadoqdagi || 1)), o: 'n', w: 74 },
      { n: 'Розничная цена', k: x => dot(x.eski), o: 'n', w: 80, cls: x => yuqori(x) ? 'pe-red' : '' },
      { n: 'Наценка новая', k: x => ed('u', ustN(ust_(x.yangi, x))), o: 'n', w: 62, j: rs => foiz(ortUst(A, rs, x => x.yangi)) },
      { n: 'Цена за шт. новая', k: x => ed('s', dot(x.yangi / (p(x).qadoqdagi || 1))), o: 'n', w: 96 },
      { n: 'Розничная цена новая', k: x => ed('c', dot(x.yangi)), o: 'n', w: 100 },
      { n: 'Сумма розничная', k: x => dot(kol(p(x)) * x.eski), o: 'n', w: 96, j: rs => dot(yig(rs, x => kol(p(x)) * x.eski)) },
      { n: 'Новая розничная сумма', k: x => dot(kol(p(x)) * x.yangi), o: 'n', w: 96, j: rs => dot(yig(rs, x => kol(p(x)) * x.yangi)) },
      { n: 'Реф. цена', k: x => t(x).referent ? dot(t(x).referent) + (yuqori(x) ? '<span class="pe-i">i</span>' : '') : '', o: 'n', w: 92 },
      { n: 'Дата реф. цен', k: x => t(x).referent ? A.sana(refSana(A)) : '', w: 72 }, { n: 'Производитель', k: x => A.esc(t(x).ich), w: 120 },
      { n: 'Поставщик', k: x => A.esc(A.post((A.D.kirimlar.find(k => k.id === p(x).kirim) || {}).post).nom || ''), w: 120 },
      { n: 'Дата поставки', k: x => A.sana(p(x).kirimSana), w: 74 }, { n: 'НДС ставка', k: () => 12, o: 'n', w: 44 }, { n: 'Серия', k: x => p(x).seriya, w: 60 },
      { n: '', nh: `<span class="pe-gear">${GEAR}</span>`, k: () => '', w: 26 }];
    function ust_(v, x) { return ust__(v, p(x).xarid); }
    const tb = jad(A, { inset: '48px 6px 6px 6px', qatorlar: royxat(), ustunlar: ust, ichki: (tr, x) => {
      const pp = p(x);
      tr.querySelector('[data-b]').onchange = e => { e.target.checked ? bel.add(x) : bel.delete(x); holatTug(); };
      const qo = (sel, fn) => { const i = tr.querySelector(sel); i.onchange = () => { x.yangi = Math.max(0, Math.round(fn(num(i.value)) * 100) / 100); r.ozgardi = D.bugun + ' ' + new Date().toTimeString().slice(0, 5); A.saqla(); tb.qayta(royxat()); };
        i.onkeydown = e => { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); i.dispatchEvent(new Event('change')); setTimeout(() => { const all = [...tb.querySelectorAll(sel)]; const ix = royxat().indexOf(x); (all[ix + 1] || all[ix])?.focus(); all[ix + 1]?.select?.(); }, 0); } }; };
      qo('[data-c]', v => v); qo('[data-s]', v => v * pp.qadoqdagi); qo('[data-u]', v => pp.xarid * (1 + v / 100));
    } });
    bd.appendChild(tb);
    const holatTug = () => {
      [bIzm, bUst].forEach(b => { b.classList.toggle('lt', !bel.size); const s = b.querySelector('.pe-bdg'); s.textContent = bel.size; s.style.display = bel.size ? '' : 'none'; });
      const all = tb.querySelector('.pe-all'); if (all) { all.checked = !!bel.size && bel.size === r.qatorlar.length; all.onchange = () => { if (all.checked) r.qatorlar.forEach(x => bel.add(x)); else bel.clear(); tb.qayta(royxat()); }; }
    };
    const q0 = tb.qayta; tb.qayta = x => { q0(x); holatTug(); }; holatTug();
    A.peNarx = { r, tb, bel, holatTug, bIzm, bUst };
    function ozgartir(tur) {
      if (!bel.size) return;
      const sel = [...bel]; const tovN = new Set(sel.map(x => p(x).tovar)).size;
      const t2 = h('div');
      let m, kc, ok;
      if (tur === 'c') {
        const ortU = sel.reduce((s, x) => s + ust_(x.yangi, x), 0) / sel.length, ortN = sel.reduce((s, x) => s + x.yangi, 0) / sel.length;
        t2.innerHTML = `<div class="pe-g2"><div class="pe-sel">Выбрано<b>${sel.length} позиций</b></div><div class="pe-sel">&nbsp;<b>${tovN} Товары</b></div></div><div class="pe-hr"></div>
          <div class="pe-g2" style="margin-bottom:16px"><div class="pe-sel">Средняя наценка<b>${dot(ortU)} %</b></div><div class="pe-sel">Сред. розн. цена<b>${dot(ortN, 0)}</b></div></div>`;
        m = A.maydon('Новая розничная цена', 'text', '', { n: false }); t2.appendChild(m);
      } else {
        t2.innerHTML = `<div class="pe-sel">Выбрано<b>${sel.length} товаров</b></div><div class="pe-hr"></div>`;
        const g = h('div', 'pe-g2'); m = A.maydon('Новая наценка %', 'text', ''); kc = A.maydon('К цене', 'select', '', { variantlar: [['', ''], ['xarid', 'Покупная цена'], ['chakana', 'Розничная цена']] });
        g.append(m, kc); t2.appendChild(g);
        ok = h('label', 'pe-ok', 'Округлить <input type="checkbox">'); ok.inp = ok.querySelector('input'); t2.appendChild(ok);
      }
      const md = A.modal(tur === 'c' ? 'Изменение розничных цен' : 'Изменение наценки', t2, { w: 450, tugmalar: [['Сохранить', '', () => {
        const v = num(m.inp.value); if (!m.inp.value) { m.xato('Обязательное поле'); return false; }
        if (tur === 'u' && !kc.inp.value) { kc.xato('Обязательное поле'); return false; }
        bel.forEach(x => { const pp = p(x); let y = tur === 'c' ? v : (kc.inp.value === 'xarid' ? pp.xarid : x.eski) * (1 + v / 100); if (tur === 'u' && ok.inp.checked) y = Math.round(y / 100) * 100; x.yangi = Math.max(0, Math.round(y * 100) / 100); });
        r.ozgardi = D.bugun + ' ' + new Date().toTimeString().slice(0, 5); A.saqla(); A.xabar('Успешно'); tb.qayta(royxat());
      }]] });
      md.el.classList.add('pe-md');
      A.peOzg = { md, m, kc, ok, tur };
      return A.peOzg;
    }
  });
  const ust__ = (y, x) => ust(y, x);

  // ======================= ПЕРЕОЦЕНКА | ПО ФИЛИАЛАМ (asl 10:27–10:30) =======================
  // faollashtirilgan har hujjat → har filialga alohida hujjat; kassa sinxronizatsiyadan keyin olgani — «Получено в торговой точке»
  function filQatorlar(A) {
    const out = [];
    A.D.pereotsenkalar.filter(r => r.holat === 'Активированный').forEach(r => {
      const fl = [...new Set(r.qatorlar.map(q => P(A, q.partiya).filial))];
      fl.forEach(f => {
        const ix = A.D.filiallar.findIndex(x => x.id === f);
        const olindi = r.olindi === undefined ? r.sana : r.olindi[f];
        out.push({ r, f, raqam: r.raqam * 100 + ix, olindi, qatorlar: r.qatorlar.filter(q => P(A, q.partiya).filial === f) });
      });
    });
    return out.reverse();
  }
  AdminSim.pereotsBal = D => ({ ed: D.pereotsenkalar.filter(r => r.holat === 'Редактируется').length,
    fil: D.pereotsenkalar.filter(r => r.holat === 'Активированный' && r.olindi).reduce((s, r) => { const A = { D }; const fl = new Set(r.qatorlar.map(q => P(A, q.partiya).filial)); return s + [...fl].filter(f => !r.olindi[f]).length; }, 0) });
  AdminSim.sahifa('pereotsFil', (A, bd) => {
    const { h } = A;
    let tanl = null, q = '';
    const royxat = () => filQatorlar(A).filter(x => !q || String(x.raqam).includes(q) || A.filial(x.f).nom.toLowerCase().includes(q));
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const S = x => summa(A, x);
    const tb = jad(A, { qatorlar: royxat(), tanlangan: x => tanl && x.raqam === tanl.raqam, onRow: x => { tanl = x; tb.qayta(royxat()); pastChiz(); }, ustunlar: [
      { n: 'Статус', k: x => x.olindi ? '<span class="st ak" title="Полученные"><i></i></span>' : '<span class="st ot" title="Отправленные"><i></i></span>', w: 40 },
      { n: 'Филиал', k: x => A.filial(x.f).nom, w: 280 }, { n: 'Док. номер', k: x => x.raqam, o: 'n', w: 70 }, { n: 'Дата переоценки', k: x => A.sana(x.r.sana), w: 80 },
      { n: 'Получено в торговой точке', k: x => x.olindi ? A.sana(x.olindi) : '', w: 96 }, { n: 'Кол-во позиций', k: x => x.qatorlar.length, o: 'n', w: 56 },
      { n: 'Старая сумма', k: x => dot(S(x).eski), o: 'n', w: 100, j: rs => dot(yig(rs, x => S(x).eski)) }, { n: 'Новая сумма', k: x => dot(S(x).yangi), o: 'n', w: 100, j: rs => dot(yig(rs, x => S(x).yangi)) },
      { n: 'Разница', k: x => dot(S(x).farq), o: 'n', w: 90, j: rs => dot(yig(rs, x => S(x).farq)) }, { n: 'Примечание', k: x => 'Multy #' + x.r.raqam, w: 130 },
      { n: 'Дата создания', k: x => A.sanaVaqt(x.r.ozgardi || x.r.yaratildi), w: 104 }, { n: 'Кем создан', k: () => 'apteka', w: 170 },
      { n: 'Дата изменения', k: x => A.sanaVaqt(x.r.ozgardi || x.r.yaratildi), w: 104 }, { n: 'Кем изменен', k: () => 'apteka' }, { n: '', nh: `<span class="pe-gear">${GEAR}</span>`, k: () => A.PEN, w: 34 }] });
    tepa.appendChild(tb);
    function pastChiz() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:22px;font-weight:600;font-size:12px;padding:3px 8px;background:#fff">⌄ В документе</div>';
      const t = x => A.tovar(P(A, x.partiya).tovar), p = x => P(A, x.partiya);
      past.appendChild(jad(A, { inset: '22px 6px 6px 6px', qatorlar: tanl ? tanl.qatorlar : [], ustunlar: [
        { n: 'Наименование', k: x => A.esc(t(x).nom), w: 200 }, { n: 'Производитель', k: x => A.esc(t(x).ich), w: 130 }, { n: 'Страна', k: x => MAML[t(x).ich] || 'Узбекистан', w: 80 },
        { n: 'Остаток', k: x => A.fmtq(kol(p(x))), o: 'n', w: 64, j: rs => A.fmtq(yig(rs, x => kol(p(x)))) }, { n: 'Покупная цена', k: x => dot(p(x).xarid), o: 'n', w: 74 },
        { n: 'Старая наценка', k: x => foiz(ust(x.eski, p(x).xarid)), o: 'n', w: 60, j: rs => foiz(ortUst(A, rs, x => x.eski)) }, { n: 'Цена за шт.', k: x => dot(x.eski / (p(x).qadoqdagi || 1)), o: 'n', w: 64 },
        { n: 'Старая розничная цена', k: x => dot(x.eski), o: 'n', w: 74 }, { n: 'Сумма покупная', k: x => dot(kol(p(x)) * p(x).xarid), o: 'n', w: 84, j: rs => dot(yig(rs, x => kol(p(x)) * p(x).xarid)) },
        { n: 'Сумма розничная', k: x => dot(kol(p(x)) * x.eski), o: 'n', w: 84, j: rs => dot(yig(rs, x => kol(p(x)) * x.eski)) },
        { n: 'Сумма НДС', k: x => dot(kol(p(x)) * x.eski * 12 / 112), o: 'n', w: 70, j: rs => dot(yig(rs, x => kol(p(x)) * x.eski * 12 / 112)) },
        { n: 'Новая наценка', k: x => foiz(ust(x.yangi, p(x).xarid)), o: 'n', w: 60, j: rs => foiz(ortUst(A, rs, x => x.yangi)) }, { n: 'Цена за шт. новая', k: x => dot(x.yangi / (p(x).qadoqdagi || 1)), o: 'n', w: 64 },
        { n: 'Новая розничная цена', k: x => dot(x.yangi), o: 'n', w: 74 }, { n: 'Сумма розн. разницы', k: x => dot(kol(p(x)) * (x.yangi - x.eski)), o: 'n', w: 80, j: rs => dot(yig(rs, x => kol(p(x)) * (x.yangi - x.eski))) },
        { n: 'Новая сумма', k: x => dot(kol(p(x)) * x.yangi), o: 'n', w: 84, j: rs => dot(yig(rs, x => kol(p(x)) * x.yangi)) }, { n: 'Срок годности', k: x => A.sana(p(x).muddat), w: 74 },
        { n: 'Серия', k: x => p(x).seriya, w: 60 }, { n: 'ставка НДС', k: () => 12, o: 'n', w: 40 }] }));
    }
    pastChiz();
    const ex = exB(A); ex.onclick = () => {};
    // «Обновить» — kassalar sinxronizatsiya qilgan deb hisoblanadi (yuborilganlar «получено» bo'ladi)
    A.sarlavha('Переоценка', { qm: true, tugmalar: [A.yangilaTugma(() => { A.D.pereotsenkalar.forEach(r => { if (r.olindi) [...new Set(r.qatorlar.map(q => P(A, q.partiya).filial))].forEach(f => { if (!r.olindi[f]) r.olindi[f] = A.D.bugun; }); }); A.saqla(); A.yangila(); }), ex, A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(royxat()); })] });
    const tt = A.app.querySelector('.hd .tt'); tt.classList.add('pe-tt'); tt.insertAdjacentHTML('beforeend', ' | <small>По филиалам</small>');
    A.peFil = { tb, royxat };
  });
})();
