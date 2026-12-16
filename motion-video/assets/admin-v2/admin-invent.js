// Admin simulyatsiyasi — «Инвентаризация» (3.4–3.6). Kadrlar: «21. Инвентаризация» (ro'yxat, «Инвентаризация | Новый», «Подбор товаров»,
// «Сводка по инвентаризации», hujjat). Holatlar (C.md 21): В ожидании → (sinxronizatsiya) В процессе → Завершен → Активировать → Отправленные →
// (sinxronizatsiya) Активированный → «Создать оприходование» / «Создать списание». Sinxronizatsiya simulyatsiyada: hujjatdagi «Обновить» yoki 20 s.
// Qayta kiritilgan miqdor oldingisiga QO'SHILADI («В документе» da alohida qator).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const M = A => AdminM3.tayyorla(A.D);
  const P = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const MAML = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Индия', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Индия',
    'Берлин-Хеми': 'Германия', 'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Словения', 'Санофи': 'Франция', 'Джонсон': 'Франция', 'Мерк': 'Германия', 'ГСК': 'Швейцария',
    'Ядран': 'Хорватия', 'Биотики': 'Россия', 'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };   // admin-kirim.js MAMLAKAT nusxasi
  const HOL = ['В ожидании','В процессе', 'Завершен', 'Отправленные', 'Активированный'];
  AdminSim.submenyu('invent', [['invent', 'Все'], ['invent:В ожидании', 'В ожидании'], ['invent:В процессе', 'В процессе'], ['invent:Завершен', 'Завершен'],
    ['invent:Отправленные', 'Отправленные'], ['invent:Активированный', 'Активированные']]);

  const fakt = q => q.yozuvlar.reduce((s, y) => s + y.dona, 0);
  const tekshirildi = q => q.yozuvlar.length > 0;
  const holatQ = q => !tekshirildi(q) ? 'Не проверено' : fakt(q) > q.dastur ? 'Излишки' : fakt(q) < q.dastur ? 'Недостачи' : 'Совпадает';
  function summa(A, v) {
    const s = { xp: 0, rp: 0, xf: 0, rf: 0, xo: 0, ro: 0, xk: 0, rk: 0 };
    if (v.holat === 'В ожидании') { s.farq = 0; return s; }   // asl: kassa sinxronizatsiyasigacha hujjat bo'sh (a3-inv-hujjat)
    v.qatorlar.forEach(q => { const p = P(A, q.partiya), k = p.qadoqdagi || 1, d = q.dastur / k, f = fakt(q) / k, o = Math.max(0, f - d), m = Math.max(0, d - f);
      s.xp += d * p.xarid; s.rp += d * p.chakana; s.xf += f * p.xarid; s.rf += f * p.chakana; s.xo += o * p.xarid; s.ro += o * p.chakana; s.xk += m * p.xarid; s.rk += m * p.chakana; });
    s.farq = s.rf - s.rp; return s;
  }
  // sinxronizatsiya: kutayotgan holatlarni keyingisiga o'tkazish
  // O'quvchi simulyatsiyasida (window.SIM_TALABA) faqat kassadagi «Синхронизация» (majburiy === 'kassa') o'tkazadi
  function sinx(A, v, majburiy) {
    if (window.SIM_TALABA && majburiy !== 'kassa') return false;
    if (!majburiy && Date.now() - (v.yuborildi || 0) < 20000) return false;
    if (v.holat === 'В ожидании') { v.holat = 'В процессе'; v.qatorlar.forEach(q => { q.dastur = P(A, q.partiya).dona || 0; }); return true; }
    if (v.holat === 'Отправленные') { v.holat = 'Активированный'; v.qabul = A.D.bugun; return true; }
    return false;
  }
  const sinxHamma = A => { let n = 0; M(A).inventlar.forEach(v => { if (sinx(A, v)) n++; }); if (n) A.saqla(); };

  // 02.12 (audit 3-modul B): eski «Инвентаризация» hujjati asl kadrlar bo'yicha qayta qurildi (o3-inv-hujjat-*, a3-inv-*, o3-inv-podbor*, o3-inv-kolichestvo,
  //   o3-inv-*-dialog, o3-inv-spisok-dokumentov). «Инвентаризация (v2)» elementlari (По наименованию/По партии, Все, Печать, Статус ustuni) olib tashlandi.
  //   Bu sahifalarga xos uslublar shu yerda (umumiy admin.css o'zgarmaydi).
  (function uslub() {
    if (document.getElementById('iv-uslub')) return;
    const s = document.createElement('style'); s.id = 'iv-uslub';
    s.textContent = `
.ad table.g td.iv-k{background:#CBCBCB}.ad table.g td.iv-g{background:#DBE7C9}.ad table.g td.iv-y{background:#FFF9CD}.ad table.g td.iv-p{background:#FFD6CE}
.ad table.g tr.iv-sar:not(.sel) td{background:#EAEACB}
.ad table.g tr.iv-o:not(.sel) td:not(.iv-k):not(.iv-g):not(.iv-y):not(.iv-p){background:#FFF9CF}
.ad table.g tr.iv-n:not(.sel) td:not(.iv-k):not(.iv-g):not(.iv-y):not(.iv-p){background:#FCDEE0}
.ad table.g tr.iv-s:not(.sel) td:not(.iv-k):not(.iv-g):not(.iv-y):not(.iv-p){background:#DEF6DF}
.ad table.g td.iv-bc,.ad table.g th.iv-bc{position:sticky;right:0;background:#fff;z-index:1;text-align:center;padding:0 2px}
.ad table.g th .iv-gr{display:grid;place-items:center;cursor:pointer}
.ad .iv-hi{width:34px;height:30px;padding:0;justify-content:center;border-left:1px solid #E3E7EC}
.ad .iv-ib{position:relative;width:32px;height:30px;border-radius:3px;background:#6CA4FF;display:grid;place-items:center;cursor:pointer}
.ad .iv-ib b{position:absolute;right:-3px;top:-3px;width:8px;height:8px;border-radius:50%;background:#E31B23}
.ad .iv-pr{flex:none;width:44px;height:32px;border:1.5px solid #2C5BB8;border-radius:3px;display:grid;place-items:center;cursor:pointer;background:#fff}
.ad .kr-lt .btn.iv-oz{white-space:nowrap;overflow:hidden}
.ad .iv-fs{width:118px;height:32px;background:#fff;border:1px solid #CBD2DB;border-radius:3px;display:flex;align-items:center;padding:0 6px 0 10px;font-size:14px;cursor:pointer;flex:none}
.ad .iv-fs svg{margin-left:auto}
.ad .iv-dd{position:absolute;z-index:20;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.22);border-radius:3px;padding:4px 0;min-width:122px}
.ad .iv-dd div{height:34px;display:flex;align-items:center;gap:14px;padding:0 12px;font-size:12.5px;cursor:pointer;color:#1F2937}
.ad .iv-dd div.on{color:#2C5BB8;background:#F1F5FC}
.ad .iv-dd i{margin-left:auto;width:14px;height:14px;border:1.4px solid #374151;display:inline-block}
.ad .iv-bos{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:44px;font-size:12px;font-weight:700;color:#111827}
.ad .iv-sd{position:absolute;left:6px;height:30px;display:flex;align-items:center;gap:8px;padding:0 12px;background:#fff;font-size:13.5px;color:#1F2937;cursor:pointer}
.ad .iv-km .mh span{display:none}.ad .iv-km .mh{height:36px}.ad .iv-km .mh .x{width:30px;height:30px;border-color:#6B7280}
.ad .iv-km .mb{display:grid;grid-template-columns:330px 1fr;gap:22px;padding:0 18px 18px}
.ad .iv-km .iv-inf{font-size:12px;line-height:1.45;color:#1F2937}.ad .iv-km .iv-inf .iv-ich{padding-left:10px}
.ad .iv-km .iv-q{display:flex;align-items:flex-end;gap:8px;margin-top:16px}
.ad .iv-km .iv-q label{display:block;font-size:11.5px;color:#4B5563;margin-bottom:3px}
.ad .iv-km .iv-q input{width:100%;height:32px;border:1px solid #CBD2DB;border-radius:3px;padding:0 8px;font-size:13px;outline:none}
.ad .iv-km .iv-q input[readonly]{color:#9AA3AF;background:#fff}
.ad .iv-km .iv-tg{display:flex;justify-content:center;gap:14px;margin-top:20px}.ad .iv-km .iv-tg .btn{width:122px;height:28px;justify-content:center}
.ad .iv-km .iv-iz{font-size:11.5px;color:#4B5563;margin-top:26px;line-height:1.45}
.ad .iv-sv{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px 18px}
.ad .iv-sv > div{padding:8px 12px;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.ad .iv-sv b{font-size:12px;display:block}.ad .iv-sv span{font-size:10.5px;color:#6B7280}
`;
    document.head.appendChild(s);
  })();

  const GEAR = '<span class="iv-gr"><svg viewBox="0 0 24 24" width="17" height="17"><path fill="#7B8594" d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z"/><circle fill="#fff" cx="12" cy="12" r="3.2"/></svg></span>';
  const SHTRIX = '<svg viewBox="0 0 24 16" width="20" height="13"><path fill="#1F2937" d="M1 1h2v14H1zM4 1h1v14H4zM6 1h2v14H6zM9 1h1v14H9zM11 1h3v14h-3zM15 1h1v14h-1zM17 1h2v14h-2zM20 1h1v14h-1zM22 1h1v14h-1z"/></svg>';
  const STRELKA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#2C5BB8" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
  // hujjat holati belgilari (asl: В ожидании — to'q sariq aylanuvchi nuqtalar; В процессе — «☑≡»; Завершен — kulrang uchburchak; Отправленные; Активированный — yashil ✓)
  const HIK = {
    'В ожидании': '<svg viewBox="0 0 24 24" width="20" height="20">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<circle cx="${(12 + 8 * Math.cos(a)).toFixed(1)}" cy="${(12 + 8 * Math.sin(a)).toFixed(1)}" r="1.9" fill="#F08C2B" opacity="${(0.35 + i * 0.09).toFixed(2)}"/>`; }).join('') + '</svg>',
    'В процессе': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#1F2937" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5l2 2 3.5-4.5M2.5 15.5l2 2 3.5-4.5M11 7h10M11 12h10M11 17h10"/></svg>',
    'Завершен': '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 2L1 21h22z" fill="#9CA3AF"/><path d="M12 9v5M12 17v.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    'Отправленные': '<span class="st ot"><i></i></span>',
    'Активированный': '<span class="st ak"><i></i></span>',
  };
  // asl tasdiq oynasi: sarlavhasiz, (!) belgisi, markazda qalin savol, (qizil ogohlantirish), «Отменить» yashil / «Подтвердить» qizil kontur
  function ogOyna(A, savol, qizil, ok) {
    const md = A.modal(savol, qizil ? '<div class="og-r">Вы не можете вернуть свое действие</div>' : '', { w: 400, tugmalar: [['Отменить', 'og-no'], ['Подтвердить', 'og-ok', ok]] });
    md.el.classList.add('og-wrap'); md.el.parentNode.classList.add('og-ov');
    md.mb.insertAdjacentHTML('afterbegin', `<div class="og-i">!</div><div class="og-t"${qizil ? '' : ' style="margin-bottom:0"'}>${A.esc(savol)}</div>`);
    const mf = md.el.querySelector('.mf'); mf.classList.add('og-f'); mf.querySelectorAll('.btn').forEach(b => { b.style.flex = ''; });
    return md;
  }
  // bo'sh jadval (asl: bitta bo'sh qator va jami «0»)
  function bosJami(tb, ustunlar, nollar) {
    const tbody = tb.querySelector('tbody'); const ust = [{ n: '№' }].concat(ustunlar);
    const thlar = tb.querySelectorAll('thead th').length;
    tb.querySelector('table').style.minWidth = ust.reduce((s, u) => s + (u.w || 26), 0) + 'px';   // ustunlar siqilmasin (asl: gorizontal aylantirish)
    tbody.innerHTML = `<tr><td colspan="${thlar}" style="height:29px"></td></tr><tr class="jm">` + [...Array(thlar)].map((_, j) => `<td class="n">${j === 0 || (ust[j] && nollar.includes(ust[j].n)) ? '0' : ''}</td>`).join('') + '</tr>';
  }
  // jadval ustunlari siqilmasin — asl kabi kengligi saqlanadi, sig'masa gorizontal aylantiriladi
  const keng = tb => { const t = tb.querySelector('table'); if (t) t.style.minWidth = [...t.querySelectorAll('thead th')].reduce((s, th) => s + (parseInt(th.style.width) || 26), 0) + 'px'; return tb; };
  const SUMMA8 = ['Сумма покупная по программе', 'Сумма покупная по факту', 'Сумма покупная излишек', 'Сумма покупная недостачи', 'Сумма розничная по программе', 'Сумма розничная по факту', 'Сумма розничная излишек', 'Сумма розничная недостачи'];

  // ======================= RO'YXAT =======================
  AdminSim.sahifa('invent', (A, bd, holat) => {
    const { D, h } = A; sinxHamma(A);
    let tanl = null, q = '';
    const ruy = () => M(A).inventlar.filter(v => (!holat || v.holat === holat) && (!q || String(v.raqam).includes(q))).slice().reverse();
    const belgi = s => `<span style="display:inline-grid;place-items:center;width:100%">${HIK[s] || ''}</span>`;
    const sm = v => summa(A, v);
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    tanl = ruy()[0] || null;   // asl: birinchi qator tanlangan, pastda uning tovarlari (o3-inv-royxat-aktiv)
    // ustunlar — etalon a3-inv-pending (DOM), «Получено в торговом точке» asldagidek
    const tb = A.jadval({ jami: true, qatorlar: ruy(), tanlangan: v => v === tanl, onRow: v => { if (tanl === v) return A.och('invDoc', v.id); tanl = v; tb.qayta(ruy()); pastCh(); }, ustunlar: [
      { n: 'Статус', k: v => belgi(v.holat), w: 44 }, { n: 'Филиал', k: v => A.filial(v.filial).nom, w: 140 }, { n: 'Док. номер', k: v => v.raqam, o: 'n', w: 70 }, { n: 'Дата', k: v => A.sana(v.sana), w: 80 },
      { n: 'Кол-во позиций', k: v => pozSoni(v), o: 'n', w: 80 }, { n: 'Сумма покупная по программе', k: v => dot(sm(v).xp), o: 'n', w: 110 }, { n: 'Сумма НДС', k: v => dot(sm(v).xp - sm(v).xp / 1.12), o: 'n', w: 80 },
      { n: 'Сумма покупная по факту', k: v => dot(sm(v).xf), o: 'n', w: 100 }, { n: 'Сумма покупная излишек', k: v => dot(sm(v).xo), o: 'n', w: 100 }, { n: 'Сумма покупная недостачи', k: v => dot(sm(v).xk), o: 'n', w: 100 },
      { n: 'Сумма розничная по программе', k: v => dot(sm(v).rp), o: 'n', w: 110 }, { n: 'Сумма розничная по факту', k: v => dot(sm(v).rf), o: 'n', w: 100 }, { n: 'Сумма розничная излишек', k: v => dot(sm(v).ro), o: 'n', w: 100 },
      { n: 'Сумма розничная недостачи', k: v => dot(sm(v).rk), o: 'n', w: 100 }, { n: 'Получено в торговом точке', k: v => v.qabul ? A.sana(v.qabul) : '', w: 90 }, { n: 'Примечание', k: v => A.esc(v.izoh), w: 110 },
      { n: 'Дата создания', k: v => A.sanaVaqt(v.yaratildi), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 70 }, { n: 'Дата изменения', k: v => A.sanaVaqt(v.ozgardi || v.yaratildi), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 },
      { n: '', nh: GEAR, k: () => A.PEN, w: 30 }],
      ichki: (tr, v) => { tr.ondblclick = () => A.och('invDoc', v.id); tr.querySelector('.pen').onclick = () => A.och('invDoc', v.id); } });
    tepa.appendChild(keng(tb));
    function pastCh() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:24px;font-weight:600;font-size:13px;padding:3px 8px;background:#fff">⌄ В документе</div>';
      const qt = tanl && tanl.holat !== 'В ожидании' ? tanl.qatorlar : [];
      const ust = docUst(A, true);
      const jd = A.jadval({ inset: '24px 6px 6px 6px', ustunlar: ust, qatorlar: qt, jami: ['Кол-во по программе'].concat(SUMMA8) });
      past.appendChild(keng(jd));
      if (!qt.length) bosJami(jd, ust, ['Кол-во по программе']);
    }
    pastCh();
    A.sarlavha('Инвентаризация', { qm: true, tugmalar: [A.tugma('Создать', '', () => yangi(A), true), A.yangilaTugma(() => { sinxHamma(A); A.yangila(); }), A.tugma('Экспорт EXCEL', 'gh', () => A.excel()), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
  });
  const pozSoni = v => v.holat === 'В ожидании' ? 0 : v.qatorlar.length;

  function yangi(A) {
    const { D, h } = A; const t = h('div');
    // «Филиал» — asl: dastlab bo'sh, ▼ belgisi, ochiladigan ro'yxat: (С) Возврат от аптек, (С) Склад поступления, (С) Склад хранения, (ТТ) … (a3-inv-filial)
    const sana = A.maydon('Дата', 'date', D.bugun), fil = A.maydon('Филиал', 'select', '', { variantlar: [['', '']].concat(D.filiallar.map(f => [f.id, A.filNom(f.id)])) });
    fil.style.position = 'relative'; fil.inp.style.appearance = 'none'; fil.inp.style.webkitAppearance = 'none';
    fil.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="18" height="18" style="position:absolute;right:8px;bottom:6px;pointer-events:none"><path d="M7 10l5 5 5-5z" fill="#4B5563"/></svg>');
    const r = h('div', 'row'); r.append(sana, fil); t.appendChild(r);
    const I = ' <i style="color:#2C5BB8;font-weight:700;font-family:Georgia,serif">i</i>';
    t.insertAdjacentHTML('beforeend', `<div style="margin:10px 0"><label class="rad" style="white-space:nowrap"><input type="radio" name="ir" value="1" checked>Партии товаров, которые есть в наличии${I}</label>
      <label class="rad" style="white-space:nowrap"><input type="radio" name="ir" value="2">Выберите интервал для добавления партий товаров, которые есть в наличии${I}</label>
      <label class="rad" style="white-space:nowrap"><input type="radio" name="ir" value="3">Выберите интервал для добавления партий товаров в документ${I}</label></div>`);
    const dan = A.maydon('Дата с', 'date', ''), po = A.maydon('По', 'date', ''); const r2 = h('div', 'row'); r2.append(dan, po); t.appendChild(r2);
    const izoh = A.maydon('Примечание', 'textarea', ''); t.appendChild(izoh);
    const md = A.modal('Инвентаризация | Новый', t, { w: 640, tugmalar: [['Сохранить', '', () => {
      const rej = +t.querySelector('input[name=ir]:checked').value;
      if (!fil.inp.value) { fil.xato('Обязательное поле'); return false; }
      if (rej > 1 && (!dan.inp.value || !po.inp.value)) { dan.xato('Укажите интервал'); return false; }
      const bron = AdminSim.bronlar(A, fil.inp.value); if (bron.length) { AdminSim.bronOyna(A, bron); return false; }   // v2 (1.1.7)
      const Mm = M(A); const v = { id: 'inv' + (++Mm.sanoq.inv) + '_' + Date.now() % 10000, raqam: Mm.sanoq.inv, sana: sana.inp.value, filial: fil.inp.value, rejim: rej, dan: dan.inp.value, gacha: po.inp.value,
        izoh: izoh.inp.value, holat: 'В ожидании', yuborildi: Date.now(), qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
      // partiyalar: 1 — hozir qoldiqdagi; 2 — oraliqda qoldiqda bo'lgan tovarlarning hamma partiyalari; 3 — oraliqda ishtirok etgan hamma partiyalar
      const pts = D.partiyalar.filter(p => p.filial === v.filial && (rej === 3 ? true : rej === 2 ? D.partiyalar.some(x => x.filial === v.filial && x.tovar === p.tovar && x.dona > 0) : p.dona > 0));
      pts.forEach(p => v.qatorlar.push({ partiya: p.id, dastur: p.dona, yozuvlar: [] }));
      Mm.inventlar.push(v); A.saqla(); A.xabar('Успешно'); A.och('invDoc', v.id);
    }]] });
    md.el.querySelector('.mh span').innerHTML = 'Инвентаризация <small>| Новый</small>';
    // ochiladigan ro'yxat (video darsda ochiq holati ko'rsatiladi)
    let dd = null;
    const yop = () => { if (dd) { dd.remove(); dd = null; } };
    const och = () => {
      if (dd) return yop();
      const mr = md.el.getBoundingClientRect(), fr = fil.inp.getBoundingClientRect(), sk = mr.width / (md.el.offsetWidth || mr.width) || 1;
      dd = h('div', 'iv-dd'); dd.style.left = ((fr.left - mr.left) / sk) + 'px'; dd.style.top = ((fr.bottom - mr.top) / sk + 2) + 'px'; dd.style.width = (fr.width / sk) + 'px';
      D.filiallar.forEach(f => { const it = h('div', fil.inp.value === f.id ? 'on' : '', A.esc(A.filNom(f.id))); it.dataset.id = f.id; it.onclick = e => { e.stopPropagation(); fil.inp.value = f.id; fil.xato(''); yop(); }; dd.appendChild(it); });
      md.el.style.position = 'relative'; md.el.appendChild(dd); F.dd = dd;
    };
    fil.inp.onmousedown = e => { e.preventDefault(); och(); };
    const F = { el: md.el, sana, fil, dan, po, izoh, filOch: och, filYop: yop, filTanla: id => { fil.inp.value = id; fil.xato(''); yop(); } };
    A.invForma = F;
  }
  // v2 (1.1.7): filialdagi tahrirlanayotgan hujjatlarda band qilingan partiyalar (ko'chirma, hisobdan chiqarish, qaytarish)
  AdminSim.bronlar = (A, fil) => {
    const { D } = A; const Mm = M(A); const r = [];
    const qosh = (tur, x, sana) => (x.qatorlar || []).forEach(q => { const p = P(A, q.partiya); if (p && p.filial === fil && q.dona > 0) r.push({ p, tur, raqam: x.raqam, sana, dona: q.dona, x }); });
    D.peremesheniyalar.filter(x => x.dan === fil && x.holatChiq === 'Редактируется').forEach(x => qosh('Исходящее перемещение', x, x.sana));
    (Mm.spisaniyalar || []).filter(x => x.filial === fil && x.holat === 'Редактируется').forEach(x => qosh('Списание', x, x.sana));
    (Mm.vozvratlar || []).filter(x => x.filial === fil && x.holat === 'Редактируется').forEach(x => qosh('Возврат поставщику', x, x.sana));
    return r;
  };
  AdminSim.bronOyna = (A, bron) => {
    const { h } = A; const t = h('div', null, null, 'height:420px;position:relative');
    const och = { 'Исходящее перемещение': 'perem', 'Списание': 'spisDoc', 'Возврат поставщику': 'vozDoc' };
    const dot = n => A.fmt(n, 2);
    t.appendChild(A.jadval({ inset: '0', qatorlar: bron, ustunlar: [
      { n: 'Наименование', k: r => A.esc(A.tovar(r.p.tovar).nom), w: 200 }, { n: 'Производитель', k: r => A.esc(A.tovar(r.p.tovar).ich), w: 110 }, { n: 'Страна', k: () => '', w: 70 },
      { n: 'Партия', k: r => r.p.id.slice(2), o: 'n', w: 55 }, { n: 'Тип документа', k: r => r.tur, w: 150 }, { n: 'Док. номер', k: r => r.raqam, o: 'n', w: 70 }, { n: 'Дата', k: r => A.sana(r.sana), w: 80 },
      { n: 'Брон. кол-во', k: r => A.fmtq(r.dona / r.p.qadoqdagi), o: 'n', w: 70 }, { n: 'Брон. дата', k: r => A.sana(r.sana), w: 80 },
      { n: 'Сумма покупная', k: r => dot(r.dona / r.p.qadoqdagi * r.p.xarid), o: 'n', w: 100 }, { n: 'Сумма розничная', k: r => dot(r.dona / r.p.qadoqdagi * r.p.chakana), o: 'n', w: 100 },
      { n: '', k: () => '<span data-o style="cursor:pointer"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#6B7280" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg></span>', w: 28 }],
      ichki: (tr, r) => { tr.querySelector('[data-o]').onclick = () => A.och(och[r.tur], r.x.id); } }));
    const m = A.modal('Список партий, находящихся в брони', t, { w: 1240 });
    A.bron = { el: m.el, bron, yop: m.yop };
    return m;
  };

  // hujjat va «В документе» jadvali — etalon a3-inv-hujjat (DOM): № · Наименование · Производитель · Страна · Партия · Кол-во … · 8 summa · НДС ставка · sanalar · Порядковый номер ввода
  function docUst(A) {
    const p = q => P(A, q.partiya), t = q => A.tovar(p(q).tovar), k = q => p(q).qadoqdagi || 1;
    const d = q => q.dastur / k(q), f = q => fakt(q) / k(q), o = q => Math.max(0, f(q) - d(q)), m = q => Math.max(0, d(q) - f(q));
    return [{ n: 'Наименование', k: q => A.esc(t(q).nom), w: 220 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 130 }, { n: 'Страна', k: q => MAML[t(q).ich] || '', w: 90 },
      { n: 'Партия', k: q => q.partiya.replace(/^pt/, ''), o: 'n', w: 50 }, { n: 'Кол-во по программе', k: q => A.fmtq(d(q)), o: 'n', w: 80 },
      { n: 'Кол-во по факту', k: q => tekshirildi(q) ? A.fmtq(f(q)) : '', o: 'n', w: 80 }, { n: 'Кол-во по излишкам', k: q => A.fmtq(o(q)), o: 'n', w: 80 },
      { n: 'Кол-во недостачи', k: q => A.fmtq(m(q)), o: 'n', w: 80 }, { n: 'Кол-во в упаковке', k: q => k(q), o: 'n', w: 80 }, { n: 'Срок годности', k: q => A.sana(p(q).muddat), w: 80 },
      { n: 'Серия', k: q => p(q).seriya, w: 75 }, { n: 'Покупная цена', k: q => dot(p(q).xarid), o: 'n', w: 80 }, { n: 'Наценка', k: q => dot((p(q).chakana / p(q).xarid - 1) * 100) + '%', o: 'n', w: 60 },
      { n: 'Розничная цена', k: q => dot(p(q).chakana), o: 'n', w: 80 },
      { n: 'Сумма покупная по программе', k: q => dot(d(q) * p(q).xarid), o: 'n', w: 100 }, { n: 'Сумма покупная по факту', k: q => dot(f(q) * p(q).xarid), o: 'n', w: 100 },
      { n: 'Сумма покупная излишек', k: q => dot(o(q) * p(q).xarid), o: 'n', w: 100 }, { n: 'Сумма покупная недостачи', k: q => dot(m(q) * p(q).xarid), o: 'n', w: 100 },
      { n: 'Сумма розничная по программе', k: q => dot(d(q) * p(q).chakana), o: 'n', w: 100 }, { n: 'Сумма розничная по факту', k: q => dot(f(q) * p(q).chakana), o: 'n', w: 100 },
      { n: 'Сумма розничная излишек', k: q => dot(o(q) * p(q).chakana), o: 'n', w: 100 }, { n: 'Сумма розничная недостачи', k: q => dot(m(q) * p(q).chakana), o: 'n', w: 100 },
      { n: 'НДС ставка', k: () => 12, o: 'n', w: 50 }, { n: 'Дата создания', k: q => A.sanaVaqt(q.yozuvlar[0] ? q.yozuvlar[0].vaqt : ''), w: 110 }, { n: 'Кем создан', k: q => q.yozuvlar[0] ? q.yozuvlar[0].kim : '', w: 70 },
      { n: 'Дата изменения', k: q => A.sanaVaqt(q.yozuvlar.length ? q.yozuvlar[q.yozuvlar.length - 1].vaqt : ''), w: 110 }, { n: 'Кем изменен', k: q => q.yozuvlar.length ? q.yozuvlar[q.yozuvlar.length - 1].kim : '', w: 70 },
      { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 90 }];
  }
  const JAMI_DOC = ['Кол-во по программе'].concat(SUMMA8);

  // ======================= HUJJAT =======================
  AdminSim.sahifa('invDoc', (A, bd, id) => {
    const { D, h } = A; const v = M(A).inventlar.find(x => x.id === id); if (!v) return A.och('invent');
    if (sinx(A, v)) A.saqla();
    A.toliq(true);
    const S = summa(A, v), kut = v.holat === 'В ожидании', akt = v.holat === 'Активированный';
    // sarlavha: «Экспорт EXCEL» + belgi-tugma (o3-inv-hujjat-*; a3 «В ожидании» — faqat «Экспорт EXCEL»); «Активированный» — o'ngda «Создать оприходование», «Создать списание»
    const ht = [A.tugma('Экспорт EXCEL', 'kr-wb', eksport)];
    if (!kut) { const ib = h('button', 'btn kr-wb iv-hi', '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="4" fill="#4B5563"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'); ib.onclick = () => A.xabar('Печать: simulyatsiyada chop etilmaydi', 'w'); ht.push(ib); }
    if (akt) ht.push(A.tugma('Создать оприходование', '', oprYarat), A.tugma('Создать списание', '', spisYarat));
    A.sarlavha('Инвентаризация', { orqaga: () => A.och('invent'), tugmalar: ht });
    const ust0 = h('div', 'kr-top'); bd.appendChild(ust0);
    const tg = h('div', 'kr-lt');
    if (v.holat === 'В процессе') tg.append(A.tugma('Завершить', '', zavershit), A.tugma('Редактировать', 'kr-wb', tahrir));
    else if (v.holat === 'Завершен') { const o = A.tugma('Отменить зав...', 'rd iv-oz', otmena); o.title = 'Отменить завершение'; tg.append(A.tugma('Активировать', '', aktiv), o); }
    else tg.appendChild(h('span', null, null, 'width:298px;flex:none'));
    tg.appendChild(h('span', 'kr-yig', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h12M4 12h9M4 18h12M20 8l-4 4 4 4"/></svg>'));
    ust0.appendChild(tg);
    const dc = h('div', 'dc kr-dc'); bd.appendChild(dc);
    const crd = h('div', 'crd kr-crd');
    const f = (l, x) => `<div class="fld"><label>${l}</label><input readonly value="${A.esc(x)}"></div>`;
    const prBor = ['Завершен', 'Отправленные', 'Активированный'].includes(v.holat);
    // kartochka — o3-inv-hujjat-vprocesse / a3-inv-hujjat: покупная va розничная summalar juft, «Кол-во позиций», «Получено в торговой точке»; ↗ — «Просмотр»
    crd.insertAdjacentHTML('beforeend', `<div class="fld"><label>Статус</label><div style="display:flex;gap:8px"><div class="kr-st" style="flex:1">${HIK[v.holat] || ''}${v.holat}</div>${prBor ? `<span class="iv-pr" data-pr title="Просмотр">${STRELKA}</span>` : ''}</div></div>
      ${f('Филиал', A.filial(v.filial).nom)}${f('Дата', A.sana(v.sana))}${f('Док. номер', v.raqam)}
      ${f('Сумма покупная по программе', dot(S.xp))}${f('Сумма розничная по программе', dot(S.rp))}${f('Сумма покупная по факту', dot(S.xf))}${f('Сумма розничная по факту', dot(S.rf))}
      ${f('Сумма покупная излишек', dot(S.xo))}${f('Сумма розничная излишек', dot(S.ro))}${f('Сумма покупная недостачи', dot(S.xk))}${f('Сумма розничная недостачи', dot(S.rk))}
      ${f('Кол-во позиций', pozSoni(v))}${f('Получено в торговой точке', v.qabul ? A.sana(v.qabul) : '')}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(v.izoh || '')}</textarea></div>${f('Создано', 'apteka ' + A.sanaVaqt(v.yaratildi))}${f('Изменено', 'apteka ' + A.sanaVaqt(v.ozgardi || v.yaratildi))}`);
    if (prBor) crd.querySelector('[data-pr]').onclick = () => A.och('invPodbor', v.id);
    const dr = h('div', 'dr'); dc.append(crd, dr);
    const ap = h('div', 'kr-ap');
    let qq = '';
    const qd = A.qidiruv(x => { qq = x; jad.qayta(qat()); }); qd.classList.add('kr-q');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.title = 'Обновить'; yan.style.background = '#6CA4FF'; yan.style.width = '40px'; yan.onclick = () => { if (sinx(A, v, true)) { A.saqla(); A.xabar('Обновлено'); } A.yangila(); };
    ap.append(qd, yan);
    if (v.holat === 'В процессе') { const b = A.tugma('Подбор товаров', 'gr kr-bb', () => A.och('invPodbor', v.id)); b.appendChild(h('span', 'kr-bi', '<svg viewBox="0 0 24 24" width="14" height="14"><rect x="2" y="2" width="20" height="20" rx="4" fill="#fff"/><path d="M10 7l5 5-5 5" stroke="#1F2937" stroke-width="2.6" fill="none"/></svg>')); ap.appendChild(b); }
    ust0.appendChild(ap);
    const qat = () => kut ? [] : v.qatorlar.filter(q => !qq || A.tovar(P(A, q.partiya).tovar).nom.toLowerCase().includes(qq));
    const ust = docUst(A).concat([{ n: '', nh: GEAR, k: () => '', w: 30 }]);
    let tanl = qat()[0] || null;
    const jad = A.jadval({ inset: akt ? '6px 6px 42% 6px' : '6px', ustunlar: ust, qatorlar: qat(), jami: JAMI_DOC, tanlangan: q => q === tanl, onRow: q => { tanl = q; jad.qayta(qat()); },
      ichki: tr => { if (!akt) tr.classList.add('iv-sar'); } });
    dr.appendChild(keng(jad));
    if (kut) bosJami(jad, ust, ['Кол-во по программе']);
    A.invDoc = { v, jad };
    // «Активированный»: jadval ostida yig'iladigan «Список документов» — yaratilgan kirim (Поступление) va hisobdan chiqarish (Списание) (o3-inv-spisok-dokumentov)
    if (akt) {
      const sd = h('div', 'iv-sd', 'Список документов <svg viewBox="0 0 24 24" width="16" height="16"><path d="M6 9l6 6 6-6" fill="none" stroke="#374151" stroke-width="2.4"/></svg>');
      sd.style.top = 'calc(58% + 4px)'; sd.dataset.k = 'sd'; dr.appendChild(sd);
      const docs = [];
      const k = D.kirimlar.find(x => x.id === v.opr), s = (M(A).spisaniyalar || []).find(x => x.id === v.spis);
      if (k) { const xs = k.qatorlar.reduce((a, r) => a + (r.qadoqSoni + r.dona / r.qadoqdagi) * r.xaridQqs, 0), cs = k.qatorlar.reduce((a, r) => a + (r.qadoqSoni + r.dona / r.qadoqdagi) * r.chakana, 0);
        docs.push({ tur: 'Поступление', x: k, sahifa: 'kirim', hol: k.holat, fil: k.filial, xs, cs, nds: xs - xs / 1.12 }); }
      if (s) { const xs = s.qatorlar.reduce((a, r) => { const p = P(A, r.partiya); return a + r.dona / (p.qadoqdagi || 1) * p.xarid; }, 0), cs = s.qatorlar.reduce((a, r) => { const p = P(A, r.partiya); return a + r.dona / (p.qadoqdagi || 1) * p.chakana; }, 0);
        docs.push({ tur: 'Списание', x: s, sahifa: 'spisDoc', hol: s.holat, fil: s.filial, xs, cs, nds: xs - xs / 1.12 }); }
      const hb = x => x === 'Активированный' ? HIK['Активированный'] : x === 'В ожидании' ? HIK['В ожидании'] : '<svg viewBox="0 0 24 24" width="16" height="18" fill="#9AA3AF"><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5" fill="#C9CFD8"/></svg>';
      const sj = A.jadval({ inset: 'calc(58% + 40px) 6px 6px 6px', qatorlar: docs, ustunlar: [
        { n: 'Статус', k: r => `<span style="display:inline-grid;place-items:center;width:100%">${hb(r.hol)}</span>`, w: 46 }, { n: 'Тип документа', k: r => r.tur, w: 110 }, { n: 'Филиал', k: r => A.filial(r.fil).nom, w: 130 },
        { n: 'Док. номер', k: r => r.x.raqam, w: 75 }, { n: 'Дата', k: r => A.sana(r.x.sana), w: 80 }, { n: 'Кол-во позиций', k: r => r.x.qatorlar.length, w: 90 },
        { n: 'Сумма покупная', k: r => dot(r.xs), w: 95 }, { n: 'Сумма розничная', k: r => dot(r.cs), w: 95 }, { n: 'Сумма НДС', k: () => '', w: 80 }, { n: 'Получено в торговой точке', k: r => r.x.qabul ? A.sana(r.x.qabul) : '', w: 150 },
        { n: 'Примечание', k: r => A.esc(r.x.izoh || ''), w: 95 }, { n: 'Дата создания', k: r => A.sanaVaqt(r.x.yaratildi), w: 105 }, { n: 'Кем создан', k: () => 'apteka', w: 65 },
        { n: 'Дата изменения', k: r => A.sanaVaqt(r.x.ozgardi || r.x.yaratildi), w: 105 }, { n: 'Кем изменен', k: () => 'apteka', w: 65 },
        { n: '', nh: GEAR, k: () => '<a data-o style="color:#2C5BB8;cursor:pointer">Перейти</a>', w: 60 }],
        ichki: (tr, r) => { tr.dataset.tur = r.tur; tr.querySelector('[data-o]').onclick = () => A.och(r.sahifa, r.x.id); } });
      sj.dataset.k = 'sdj'; dr.appendChild(keng(sj));
    }

    function zavershit() { ogOyna(A, 'Завершить инвентаризацию?', true, () => { v.holat = 'Завершен'; v.ozgardi = D.bugun + ' ' + new Date().toTimeString().slice(0, 5); A.saqla(); A.xabar('Успешно'); A.yangila(); }); }
    function otmena() { ogOyna(A, 'Отменить завершенную инвентаризацию?', true, () => { v.holat = 'В процессе'; A.saqla(); A.yangila(); }); }
    // «Уведомление об …» — admin.js o'zi asl uslubda chizadi (×siz)
    function aktiv() { A.modal('Уведомление об активации', '<div>Вы не можете вернуть свое действие</div>', { w: 400, tugmalar: [['Отменить', 'wh'], ['Подтвердить', 'wh', () => { v.holat = 'Отправленные'; v.yuborildi = Date.now(); v.ozgardi = D.bugun + ' ' + new Date().toTimeString().slice(0, 5); A.saqla(); A.xabar('Успешно'); A.yangila(); }]] }); }
    function tahrir() {
      if (v.holat === 'Активированный' || v.holat === 'Отправленные') return A.xabar('Статус документа активирован, изменить нельзя', 'e');
      const t = h('div'); const iz = A.maydon('Примечание', 'textarea', v.izoh || ''); t.appendChild(iz);
      A.modal('Инвентаризация | Редактировать', t, { w: 400, tugmalar: [['Сохранить', '', () => { v.izoh = iz.inp.value; A.saqla(); A.yangila(); }]] });
    }
    // ortiqcha → «Поступление» (Оприходование, izoh «Inventory #N/1»), yangi partiya; kamomad → «Списание» (o3-inv-sozdat-*-dialog, o3-inv-spisok-dokumentov)
    function oprYarat() {
      if (v.opr) return A.xabar('Документ уже создан', 'w');
      const ort = v.qatorlar.filter(q => fakt(q) > q.dastur); if (!ort.length) return A.xabar('Излишков нет', 'w');
      ogOyna(A, 'Создать оприходование?', false, () => {
        const k = { id: 'k' + (++D.sanoq.kirim) + '_' + Date.now() % 10000, raqam: D.sanoq.kirim, tur: 'Оприходование', sana: D.bugun, filial: v.filial, ustama: 0, chegirma: 0, post: '', shartnoma: '', fakturaRaqam: '', fakturaSana: '',
          holat: 'Редактируется', izoh: 'Inventory #' + v.raqam + '/1', qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
        ort.forEach(q => { const p = P(A, q.partiya), d = fakt(q) - q.dastur; k.qatorlar.push({ tovar: p.tovar, qadoqdagi: p.qadoqdagi, qadoqSoni: Math.floor(d / p.qadoqdagi), dona: d % p.qadoqdagi, xaridNarx: p.xarid / 1.12, qqs: 12, xaridQqs: p.xarid, chegirma: 0, xaridCheg: p.xarid, chakana: p.chakana, seriya: p.seriya, muddat: p.muddat }); });
        D.kirimlar.push(k); v.opr = k.id; A.saqla(); A.xabar('Успешно'); A.yangila();
      });
    }
    function spisYarat() {
      if (v.spis) return A.xabar('Документ уже создан', 'w');
      const kam = v.qatorlar.filter(q => fakt(q) < q.dastur); if (!kam.length) return A.xabar('Недостачи нет', 'w');
      ogOyna(A, 'Создать списание?', false, () => {
        const Mm = M(A); const s = { id: 'spis' + (++Mm.sanoq.spis) + '_' + Date.now() % 10000, raqam: 400 + Mm.sanoq.spis, sana: D.bugun, filial: v.filial, izoh: 'Inventory #' + v.raqam + '/1', holat: 'Редактируется',
          qatorlar: kam.map(q => ({ partiya: q.partiya, dona: q.dastur - fakt(q), vaqt: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) })), yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
        Mm.spisaniyalar.push(s); v.spis = s.id; A.saqla(); A.xabar('Успешно'); A.yangila();
      });
    }
    // 21 [10:39–11:13]: «Экспорт EXCEL» — ochiluvchi ro'yxat: «Экспорт отчет» (jadvalning o'zi) va «Экспорт сводный отчет» (umumlashtirilgan); fayl yuklanmaydi (Excel etaloni yo'q) — 3.5 fidbek (02.12)
    function eksport(e) {
      const btn = (e && e.currentTarget) || [...A.app.querySelectorAll('.hd .btn')].find(b => b.textContent.trim() === 'Экспорт EXCEL');
      A.app.querySelectorAll('.kr-eks').forEach(x => x.remove());
      const ar = A.app.getBoundingClientRect(), sk = ar.width / (A.app.offsetWidth || ar.width) || 1, r = btn.getBoundingClientRect();
      const m = h('div', 'kr-dd kr-edm kr-eks'), b1 = h('div', null, 'Экспорт отчет'), b2 = h('div', null, 'Экспорт сводный отчет');
      [b1, b2].forEach(b => { b.style.display = 'flex'; b.style.alignItems = 'center'; b.onclick = ev => { ev.stopPropagation(); m.remove(); A.excel.nom = (A.app.querySelector('.hd .tt') || {}).textContent + (b === b2 ? ' (сводный)' : ''); A.excel(); }; });   // сводный — jadvalning o'zi (umumlashtirilgan shakli etalonda yo'q)
      m.append(b1, b2); A.app.appendChild(m);
      const w = Math.max(r.width / sk, 190); m.style.minWidth = w + 'px';
      m.style.left = ((r.right - ar.left) / sk - w) + 'px'; m.style.top = ((r.bottom - ar.top) / sk + 2) + 'px';
      const yop = ev => { if (!m.contains(ev.target) && ev.target !== btn) { m.remove(); document.removeEventListener('mousedown', yop, true); } };
      setTimeout(() => document.addEventListener('mousedown', yop, true), 0);
      A.invEks = { el: m, b1, b2 };
      return A.invEks;
    }
  });

  function sozlama(A) {
    const S = A.D.m3.invSoz || (A.D.m3.invSoz = { avto: true, fokus: true, svodka: true });
    const t = A.h('div'); const b = [A.belgi('При поиске по штрих-коду, если найдена только одна товарная позиция, автоматически открыть карточку', S.avto), A.belgi('Автофокус на поле поиска', S.fokus), A.belgi('Сводка по инвентаризации', S.svodka)];
    b.forEach(x => t.appendChild(x));
    A.modal('Настройки', t, { w: 460, keng: true, tugmalar: [['Сбросить', 'rd', () => { A.D.m3.invSoz = null; A.saqla(); A.yangila(); }], ['Применить', '', () => { Object.assign(S, { avto: b[0].inp.checked, fokus: b[1].inp.checked, svodka: b[2].inp.checked }); A.saqla(); A.yangila(); }]] });
  }

  // ======================= ПОДБОР ТОВАРОВ (sanash) / ПРОСМОТР =======================
  // o3-inv-podbor, o3-inv-podbor-ustunlar, o3-inv-filtr-*, o3-inv-svodka; «Завершен» va keyingi holatlarda — «| Просмотр» (o3-inv-prosmotr), miqdor kiritilmaydi
  const RANG = { 'Излишки': '#FFF9CF', 'Недостачи': '#FCDEE0', 'Не проверено': '#fff', 'Совпадает': '#DEF6DF' };
  const qatorKl = hol => ({ 'Излишки': 'iv-o', 'Недостачи': 'iv-n', 'Совпадает': 'iv-s' }[hol] || '');
  const upSh = (dona, k) => `${Math.floor(dona / k)} уп. ${dona % k} шт.;`;
  AdminSim.sahifa('invPodbor', (A, bd, id) => {
    const { D, h } = A; const v = M(A).inventlar.find(x => x.id === id); if (!v) return A.och('invent');
    A.toliq(true);
    if (v.holat === 'В ожидании') { A.och('invDoc', v.id, true); return A.xabar('Инвентаризация ещё не началась — нужна синхронизация кассы', 'e'); }
    const korish = v.holat !== 'В процессе';
    const S0 = D.m3.invSoz || { avto: true, fokus: true, svodka: true };
    let filtr = 'Все', q = '', tanlT = null;
    const soz = h('span', 'iv-ib', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="4" width="16" height="14" rx="1.5"/><path d="M3 9h16M9 9v9"/><circle cx="18" cy="17" r="3.2" fill="#6CA4FF"/></svg><b></b>');
    soz.dataset.k = 'soz'; soz.title = 'Настройки'; soz.onclick = () => sozlama(A);
    const yan = h('span', 'iv-ib', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.onclick = () => A.yangila();
    A.sarlavha('Инвентаризация', { orqaga: () => A.och('invDoc', v.id), tugmalar: [soz, yan, A.tugma('Завершить', '', () => A.och('invDoc', v.id))] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ` <span style="font-size:12px;font-weight:600">| ${korish ? 'Просмотр' : 'Подбор товаров'}</span>`);
    const svH = S0.svodka ? 250 : 34;
    const chap = h('div', null, null, `position:absolute;left:6px;top:6px;bottom:${svH}px;width:calc(50% - 9px);background:#fff`);
    const ong = h('div', null, null, 'position:absolute;right:6px;top:6px;bottom:6px;width:calc(50% - 3px);background:#fff');
    const sv = h('div', null, null, `position:absolute;left:6px;bottom:6px;height:${svH - 12}px;width:calc(50% - 9px)`);
    bd.append(chap, ong, sv);
    const ap = h('div', null, null, 'height:40px;display:flex;align-items:center;gap:8px;padding:0 6px');
    // filtr — ochiladigan ro'yxat, har bandda rangli kvadrat (o3-inv-filtr-royxat)
    const fs = h('span', 'iv-fs', `<span>${filtr}</span><svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 10l5 5 5-5z" fill="#4B5563"/></svg>`); fs.dataset.k = 'fs';
    let fdd = null;
    const fYop = () => { if (fdd) { fdd.remove(); fdd = null; } };
    const fTanla = x => { filtr = x; fs.firstChild.textContent = x; fYop(); ch(); };
    const fOch = () => {
      fYop(); fdd = h('div', 'iv-dd'); fdd.style.left = '6px'; fdd.style.top = '6px'; fdd.dataset.k = 'fdd';
      ['Все', 'Излишки', 'Недостачи', 'Не проверено', 'Совпадает'].forEach(x => { const it = h('div', x === filtr ? 'on' : '', A.esc(x) + (x === 'Все' ? '' : `<i style="background:${RANG[x]}"></i>`)); it.dataset.f = x; it.onclick = e => { e.stopPropagation(); fTanla(x); }; fdd.appendChild(it); });
      chap.appendChild(fdd);
    };
    fs.onclick = () => (fdd ? fYop() : fOch());
    const qd = A.qidiruv(x => { q = x; ch(); const tl = tovarlar(); if (!korish && S0.avto && tl.length === 1 && /^\d{8,}$/.test(x)) { tanlT = tl[0]; ch(); const rs = qr(tanlT); if (rs.length === 1) kiritish(rs[0]); } });
    qd.style.marginLeft = 'auto'; qd.style.width = '200px'; qd.style.background = '#fff'; ap.append(fs, qd); chap.appendChild(ap);
    const tovar = q2 => P(A, q2.partiya).tovar;
    const qr = t => v.qatorlar.filter(x => tovar(x) === t);
    const agg = t => { const rs = qr(t), k = P(A, rs[0].partiya).qadoqdagi || 1; const d = rs.reduce((s, x) => s + x.dastur, 0) / k, f = rs.reduce((s, x) => s + fakt(x), 0) / k, chk = rs.some(tekshirildi);
      const hol = !chk ? 'Не проверено' : f > d ? 'Излишки' : f < d ? 'Недостачи' : 'Совпадает'; return { d, f, o: Math.max(0, f - d), r: f - d, k: Math.max(0, d - f), hol, chk, narx: rs.reduce((s, x) => s + P(A, x.partiya).chakana, 0) / rs.length }; };
    const tovarlar = () => [...new Set(v.qatorlar.map(tovar))].filter(t => (!q || A.tovar(t).nom.toLowerCase().includes(q) || A.tovar(t).shtrix.includes(q)) && (filtr === 'Все' || agg(t).hol === filtr));
    const uy = (dona, k) => Math.floor(dona / k) + ' уп' + (dona % k ? ' ' + dona % k + ' шт' : '');
    let jl, jo, jd;
    function ch() {
      [jl, jo, jd].forEach(x => x && x.remove());
      // chap jadval: miqdor ustunlari rangli (summalar oq), «Выкладка» yo'q, oxirida qotirilgan shtrix-kod belgisi va ⚙ (o3-inv-podbor-ustunlar)
      jl = A.jadval({ inset: '40px 0 0 0', qatorlar: tovarlar(), tanlangan: t => t === tanlT, onRow: t => { tanlT = t; ch(); }, ustunlar: [
        { n: 'Наименование', k: t => A.esc(A.tovar(t).nom), w: 220 }, { n: 'Производитель', k: t => A.esc(A.tovar(t).ich), w: 120 }, { n: 'Сред. Розничная цена', k: t => dot(agg(t).narx), o: 'n', w: 82 },
        { n: 'Кол-во по программе', k: t => A.fmtq(agg(t).d), o: 'n', w: 82, cls: () => 'iv-k' }, { n: 'Кол-во по факту', k: t => agg(t).chk ? A.fmtq(agg(t).f) : '', o: 'n', w: 82, cls: () => 'iv-g' },
        { n: 'Кол-во излишек', k: t => A.fmtq(agg(t).o), o: 'n', w: 82, cls: () => 'iv-y' }, { n: 'Кол-во разницы', k: t => A.fmtq(agg(t).r), o: 'n', w: 82 },
        { n: 'Кол-во недостачи', k: t => A.fmtq(agg(t).k), o: 'n', w: 82, cls: () => 'iv-p' },
        { n: 'Сумма розничная по программе', k: t => dot(agg(t).d * agg(t).narx), o: 'n', w: 95 }, { n: 'Сумма разницы', k: t => dot(agg(t).r * agg(t).narx), o: 'n', w: 90 },
        { n: 'Сумма розничная по факту', k: t => dot(agg(t).f * agg(t).narx), o: 'n', w: 95 }, { n: 'Сумма розничная излишек', k: t => dot(agg(t).o * agg(t).narx), o: 'n', w: 95 },
        { n: 'Сумма розничная недостачи', k: t => dot(agg(t).k * agg(t).narx), o: 'n', w: 95 }, { n: 'Штрих-код', k: t => A.tovar(t).shtrix, w: 110 },
        { n: 'Место хранения', k: t => A.esc((qr(t).map(x => P(A, x.partiya).joy).find(Boolean)) || ''), w: 70 }, { n: 'Страна', k: t => MAML[A.tovar(t).ich] || '', w: 90 },
        { n: '', nh: '<span data-bc>' + GEAR + '</span>', k: () => '<span data-sh style="cursor:pointer">' + SHTRIX + '</span>', w: 30, cls: () => 'iv-bc' }],
        ichki: (tr, t) => { const c = qatorKl(agg(t).hol); if (c) tr.classList.add(c); tr.querySelector('[data-sh]').onclick = e => { e.stopPropagation(); A.modal('Штрих-коды', `<div style="font-size:12px;padding:6px 0 10px">${A.tovar(t).shtrix}</div>`, { w: 470 }); }; } });
      const bth = jl.querySelector('[data-bc]'); if (bth) bth.parentNode.classList.add('iv-bc');
      chap.appendChild(keng(jl));
      if (fdd) chap.appendChild(fdd);
      const T = tanlT ? A.tovar(tanlT) : null, rs = tanlT ? qr(tanlT) : [];
      ong.innerHTML = '';
      if (!T) {   // tovar tanlanmagan — asl: rasm va «Пожалуйста, выберите товар!»
        ong.innerHTML = `<div class="iv-bos" data-k="bos"><svg viewBox="0 0 200 150" width="200" height="150"><rect x="10" y="6" width="166" height="54" rx="6" fill="#fff" stroke="#EEF0F3" stroke-width="2"/><rect x="10" y="70" width="166" height="54" rx="6" fill="#fff" stroke="#EEF0F3" stroke-width="2"/>
          <circle cx="36" cy="33" r="11" fill="none" stroke="#D5D9DF" stroke-width="3"/><circle cx="36" cy="97" r="11" fill="none" stroke="#D5D9DF" stroke-width="3"/>
          <path d="M60 25h64M60 33h50M60 41h40M60 89h64M60 97h50M60 105h40" stroke="#D5D9DF" stroke-width="4" stroke-linecap="round"/><circle cx="158" cy="116" r="24" fill="#FFCF10"/><text x="158" y="125" text-anchor="middle" font-size="26" font-family="Arial" fill="#1F2937">?</text></svg>
          <div style="margin-top:10px">Пожалуйста, выберите товар!</div></div>`;
        jo = jd = null; svodka(); A.invPodbor = Object.assign(A.invPodbor || {}, { fs, fOch, fYop, fTanla, fdd: () => fdd }); return;
      }
      const a = agg(tanlT);
      const vk = (D.m3.vitrina.find(x => x.tovar === T.id && x.filial === v.filial) || {}).soni || '-';
      ong.innerHTML = `<div data-k="ongTop" style="padding:6px 8px;font-size:12.5px;line-height:1.5"><b>${A.esc(T.nom)} (${A.esc(T.ich)}) (${MAML[T.ich] || ''})</b><br>Количество <b>${upSh(Math.round(a.d * T.qadoq), T.qadoq)}</b> Кол-во в упаковке <b>${T.qadoq}</b> Место хранения - Выкладка ${vk}</div>`;
      // partiyalar: miqdorlar ikkitadan (son va «уп»), ⚙, jami qatori (o3-inv-podbor)
      const k = x => P(A, x.partiya).qadoqdagi || 1;
      jo = A.jadval({ inset: '48px 0 45% 0', qatorlar: rs, jami: ['Кол-во по программе', 'Кол-во по факту', 'Кол-во излишек', 'Кол-во разницы', 'Кол-во недостачи'], ustunlar: [
        { n: 'Партия', k: x => x.partiya.replace(/^pt/, ''), o: 'n', w: 46 }, { n: 'Срок годности', k: x => A.sana(P(A, x.partiya).muddat), w: 82 }, { n: 'Серия', k: x => P(A, x.partiya).seriya, w: 66 },
        { n: 'Кол-во по программе', k: x => A.fmtq(x.dastur / k(x)), o: 'n', w: 80, cls: () => 'iv-k' }, { n: 'Кол-во по программе ', nh: 'Кол-во по программе', k: x => uy(x.dastur, k(x)), o: 'n', w: 80, cls: () => 'iv-k' },
        { n: 'Кол-во по факту', k: x => tekshirildi(x) ? A.fmtq(fakt(x) / k(x)) : '', o: 'n', w: 80, cls: () => 'iv-g' }, { n: 'Кол-во по факту ', nh: 'Кол-во по факту', k: x => uy(fakt(x), k(x)), o: 'n', w: 80, cls: () => 'iv-g' },
        { n: 'Кол-во излишек', k: x => A.fmtq(Math.max(0, fakt(x) - x.dastur) / k(x)), o: 'n', w: 80, cls: () => 'iv-y' }, { n: 'Кол-во излишек ', nh: 'Кол-во излишек', k: x => uy(Math.max(0, fakt(x) - x.dastur), k(x)), o: 'n', w: 80, cls: () => 'iv-y' },
        { n: 'Кол-во разницы', k: x => A.fmtq((fakt(x) - x.dastur) / k(x)), o: 'n', w: 80 }, { n: 'Кол-во недостачи', k: x => A.fmtq(Math.max(0, x.dastur - fakt(x)) / k(x)), o: 'n', w: 80, cls: () => 'iv-p' },
        { n: '', nh: GEAR, k: () => korish ? '' : '<a data-v style="color:#2C5BB8;cursor:pointer">Выбрать</a>', w: 60 }], ichki: (tr, x) => { const b = tr.querySelector('[data-v]'); if (b) b.onclick = () => kiritish(x); } });
      // jami qatoridagi «уп» ustunlari
      const jm = jo.querySelector('tr.jm'); if (jm) { const sum = fn => rs.reduce((s, x) => s + fn(x), 0); const tds = jm.children; const kk = k(rs[0]);
        [[5, uy(sum(x => x.dastur), kk)], [7, uy(sum(fakt), kk)], [9, uy(sum(x => Math.max(0, fakt(x) - x.dastur)), kk)]].forEach(([i, t]) => { if (tds[i]) tds[i].textContent = t; }); }
      ong.appendChild(jo);
      const yoz = []; rs.forEach(x => x.yozuvlar.forEach(y => yoz.push({ ...y, k: k(x) })));
      const dh = h('div', null, '⌄ В документе', 'position:absolute;left:0;right:0;top:55%;height:30px;padding:6px 8px;font-weight:600;font-size:13px;border-top:1px solid #E3E7EC');
      ong.appendChild(dh);
      jd = A.jadval({ inset: 'calc(55% + 30px) 0 0 0', qatorlar: yoz, ustunlar: [{ n: 'Кол-во по факту', k: y => A.fmtq(y.dona / y.k), o: 'n', w: 150, cls: () => 'iv-g' }, { n: 'Кол-во по факту', k: y => uy(y.dona, y.k), o: 'n', w: 150, cls: () => 'iv-g' },
        { n: 'Дата создания', k: y => A.sanaVaqt(y.vaqt), w: 190 }, { n: 'Кем создан', k: y => y.kim, w: 140 }, { n: '', nh: GEAR, k: () => '', w: 30 }] });
      ong.appendChild(jd);
      svodka();
      A.invPodbor = Object.assign(A.invPodbor || {}, { fs, fOch, fYop, fTanla, fdd: () => fdd });
    }
    function svodka() {
      const S = summa(A, v);
      if (!S0.svodka) { sv.innerHTML = '<b style="font-size:13px;display:block;margin:8px 6px">Сводка по инвентаризации</b>'; return; }
      const k = (x, l, bg) => `<div style="background:${bg}"><b>${dot(x)} сум</b><span>${l}</span></div>`;
      sv.innerHTML = `<b style="font-size:13px;display:block;margin:4px 6px 8px">Сводка по инвентаризации</b><div class="iv-sv">
        ${k(S.rp, 'Сумма розничная по программе', '#CBCBCB')}${k(S.rf, 'Сумма розничная по факту', '#DBE7CB')}${k(S.farq, 'Разница Сумма розничная', '#fff')}
        ${k(S.xp, 'Сумма покупная по программе', '#CBCBCB')}${k(S.xf, 'Сумма покупная по факту', '#DBE7CB')}${k(S.xo, 'Сумма покупная излишек', '#FFF9CD')}
        ${k(S.xk, 'Сумма покупная недостачи', '#FEDCDF')}${k(S.rk, 'Сумма розничная недостачи', '#FEDCDF')}${k(S.ro, 'Сумма розничная излишек', '#FFF9CD')}</div>`;
    }
    A.invPodbor = { v, tanla: t => { tanlT = t; ch(); }, kiritish };
    ch();
    if (S0.fokus) setTimeout(() => qd.querySelector('input').focus(), 50);
    // «Количество» — keng, ikki ustunli (o3-inv-kolichestvo): chapda ma'lumot va maydonlar, o'ngda shu partiya yozuvlari
    function kiritish(x) {
      if (korish) return A.xabar('Статус документа активирован, изменить нельзя', 'e');
      const p = P(A, x.partiya), t = A.tovar(p.tovar), kq = p.qadoqdagi || 1;
      const ch1 = h('div');
      ch1.innerHTML = `<div class="iv-inf"><span data-k="top"><b>${A.esc(t.nom)} (${A.esc(t.ich)}) (${MAML[t.ich] || ''})</b><br>Серия <b>${p.seriya || ''};</b><br>Срок годности <b>${A.sana(p.muddat)};</b><br>Партия <b>${x.partiya.replace(/^pt/, '')};</b></span><br>Кол-во
        <div class="iv-ich"><span data-k="pp">по программе <b>${upSh(x.dastur, kq)}</b></span><br><span data-k="pf">по факту <b>${upSh(fakt(x), kq)}</b></span><br>
        <span data-k="iz">излишки <b>${upSh(Math.max(0, fakt(x) - x.dastur), kq)}</b><br>недостачи <b>${upSh(Math.max(0, x.dastur - fakt(x)), kq)}</b></span></div></div>`;
      const qr2 = h('div', 'iv-q');
      const inp = (ph, ro, val) => { const w2 = h('span', null, null, 'display:block;flex:1'); const i = h('input'); i.placeholder = ph; if (ro) { i.readOnly = true; i.value = val; } else { i.type = 'number'; } w2.appendChild(i); w2.inp = i; return w2; };
      const u = inp('уп'), s = inp('шт'), k2 = inp('', true, kq);
      const g1 = h('div', null, '<label>Количество</label>', 'flex:2'); const gq = h('div', null, null, 'display:flex;align-items:center;gap:4px'); gq.append(u, h('span', null, '+', 'color:#9AA3AF;font-size:11px'), s); g1.appendChild(gq);
      const g2 = h('div', null, '<label>Кол-во в упаковке</label>', 'flex:1'); g2.appendChild(k2);
      qr2.append(g1, g2); ch1.appendChild(qr2);
      const tg = h('div', 'iv-tg'); const bO = A.tugma('Отменить', 'rd'), bP = A.tugma('Применить', ''); tg.append(bO, bP); ch1.appendChild(tg);
      ch1.insertAdjacentHTML('beforeend', '<div class="iv-iz">Для уменьшения кол-ва по факту введите отрицательное число в поле "Количество".</div>');
      const ch2 = h('div', null, null, 'position:relative;height:340px;border:1px solid #E3E7EC');
      const k = kq;
      ch2.appendChild(A.jadval({ inset: '0', qatorlar: x.yozuvlar, ustunlar: [{ n: 'Кол-во по факту', k: y => A.fmtq(y.dona / k), o: 'n', w: 110, cls: () => 'iv-g' }, { n: 'Кол-во по факту', k: y => uy(y.dona, k), o: 'n', w: 110, cls: () => 'iv-g' },
        { n: 'Дата создания', k: y => A.sanaVaqt(String(y.vaqt).slice(0, 16)), w: 110 }, { n: 'Кем создан', k: y => y.kim, w: 80 }, { n: '', nh: GEAR, k: () => '', w: 30 }] }));
      const tana = h('div'); tana.style.display = 'contents'; tana.append(ch1, ch2);
      const md = A.modal('Количество', tana, { w: 900 }); md.el.classList.add('iv-km');
      const ok = () => {
        const d = Math.round(num(u.inp.value) * kq + num(s.inp.value)); if (!d) { u.inp.style.borderColor = '#E31B23'; return; }
        x.yozuvlar.push({ dona: d, vaqt: D.bugun + ' ' + new Date().toTimeString().slice(0, 8), kim: D.foydalanuvchi }); md.yop(); A.saqla(); A.xabar('Успешно'); ch();
      };
      bO.onclick = () => md.yop(); bP.onclick = ok;
      setTimeout(() => u.inp.focus(), 30);
      u.inp.onkeydown = s.inp.onkeydown = e => { if (e.key === 'Enter') ok(); };
      A.invKirit = { el: md.el, u, s };
    }
  });

  AdminSim.invSinx = A => { let n = 0; M(A).inventlar.forEach(v => { if (sinx(A, v, true)) n++; }); A.saqla(); A.yangila(); return n; };
  window.AdminInv = { summa, fakt, holatQ };
  // kassa sinxronizatsiyasi: ochiq chek bo'lsa inventarizatsiya boshlanmaydi (sinxronizator jurnalida qizil xabar)
  (AdminSim.kassaSinxlar = AdminSim.kassaSinxlar || []).push((A, c) => {
    const L = M(A).inventlar.filter(v => v.filial === c.filial && (v.holat === 'В ожидании' || v.holat === 'Отправленные'));
    if (c.ochiqChek && L.some(v => v.holat === 'В ожидании')) return { xato: 'Для продолжения инвентаризации закройте все чеки' };
    let n = 0; L.forEach(v => { if (sinx(A, v, 'kassa')) n++; }); if (n) A.saqla(); return { 'инвентаризация': n };
  });
})();
