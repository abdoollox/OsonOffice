// Admin simulyatsiyasi — «Отчеты» ro'yxati va «10. Потребность» (3.10–3.11).
// Etalon (haqiqiy Admin 1.1.7, 01.12): oson-kassa-kurs/admin/etalon/hisobot-royxat.png, ehtiyoj-filtr.png, ehtiyoj-jadval.png (+ dom/*.html).
//   «Отчеты» — sarlavha + «?» + «Поиск (F2)»; yorliqlar «Основной отчет | Дополнительный отчет»; raqamli ro'yxat (qalin nom, o'ngda «ochish» belgisi).
//   «Потребность» — «‹» + sarlavha + «?»; «Экспорт EXCEL», «Отправить в OsonPrice», «Поиск (F2)», «Обновить», «Фильтр».
//   Ustunlar (DOM): Oson ID, Наименование, Производитель, Страна, Отказ (N), Потребность (N), Текущий остаток, Розничная цена (Максимальная),
//   Присутствие в остатке/день, Продажа/день, Продажа, Продажи за последние 30 дней, В пути, Форма выпуска, Кол-во в упаковке, Мин. / Макс. остаток.
//   «Фильтр» (DOM): Торговая точка (для анализа продаж) [Выбрать все филиалы + ko'p tanlovli], Склад/Торговая точка (для анализа остатков) [ko'p tanlovli],
//   Продажа от / по, Учитывать мин/макс, Округление количества (Без округления | Вверх | Вниз), Дни планирования, Учитывать отказы за последние (день),
//   Порог автоскрытия потребности (i), A/B/C/D, Скрыть товары с нулевой потребностью, Сбросить | Применить.
// Hisob — AdminM3.ehtiyoj (12.1). Bir necha filial — har biri alohida hisoblanib qo'shiladi (22.2 [20:26]).
// «Порог автоскрытия потребности» — Otajon aka videosida yo'q: qiymati saqlanadi, hisobga ta'sir qilmaydi (ma'nosi aniqlanmagan).
// Video uchun: A.eht = { tt, sk } (ko'p tanlovli maydonlar: och(bool), qator(id), tanla(ids), fl, ls), A.ehtQator(n) — «Отчеты» ro'yxatidagi n-qator.
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const TT = A => A.D.filiallar.filter(f => f.tur === 'ТТ');
  const FORMA = n => /спрей/i.test(n) ? 'спрей' : /капли/i.test(n) ? 'капли' : /сироп|мл\b/i.test(n) ? 'раствор' : /гель|мазь|г\b/i.test(n) ? 'гель' : /пак/i.test(n) ? 'порошок' : /№/.test(n) ? 'таблетки' : 'штука';
  const OCH = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
  const HISOBOTLAR = ['Текущие остатки', 'Остатки на дату', 'Остатки по товарам', 'Отчет по кассирам', 'Детализация', 'Продажа за период по партии', 'Общий отчет по продажам',
    'Материальный отчет по партии', 'Материальный отчет по наименованию', 'Потребность', 'ABCDE-XYZ', 'ABCDE-XYZ по группе товаров', 'Отчет для представителя',
    'Отчет для представителя на дату поставки', 'Отчет для представителя по наименованию', 'Денежный поток филиалов', 'Потребность по минимальной остатки',
    'Сводный отчет по наименованию', 'Сводный отчет по наименованию c учетом Отказы', 'Ключевые показатели аптек', 'Продажа с маркировкой', 'Отчёт о доходах и расходах',
    'Оперативный отчет по ключевым показателях', 'Уровень сервиса матрицы', 'Контроль потерь при снижении референтных цен (01.03.2026 СТАРЫЙ)',
    'Контроль потерь при снижении референтных цен (01.09.2026 НОВЫЙ)', 'Контроль потерь при снижении референтных цен (Сводный по сети, 01.09.2026 НОВЫЙ)',
    'Сравнение аптек по ключевым показателям', 'Отчет продаж по страховым компаниям', 'Контроль рисков списания товаров по срокам годности'];

  const GEAR = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#9AA6B8" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg>';
  const IBTN = '<span style="font:italic 700 15px Georgia,serif;color:#111">i</span>';
  AdminSim.GEAR3 = GEAR;
  const css = document.createElement('style');
  css.textContent = `
.ad .ot-w { position:absolute; inset:0; overflow:auto; padding:10px 14px 10px 14px; }
.ad .ot-tabs { display:flex; height:38px; margin:0 0 6px 6px; }
.ad .ot-tabs span { padding:12px 18px 0; font-size:13px; letter-spacing:.6px; color:#6B7280; cursor:pointer; }
.ad .ot-tabs span.on { color:#2F6BCE; border-bottom:2px solid #2F6BCE; }
.ad .ot-ls { background:#fff; padding:0 8px; }
.ad .ot-r { height:47px; display:flex; align-items:center; padding:0 14px 0 10px; border-top:1px solid #E3E7EC; font-size:12.5px; font-weight:700; color:#1F2937; cursor:pointer; }
.ad .ot-r:last-child { border-bottom:1px solid #E3E7EC; }
.ad .ot-r .o { margin-left:auto; line-height:0; }
.ad .btn.ehx { background:#fff; color:#1F2937; border:1px solid #C9CED6; letter-spacing:.6px; font-weight:400; }
.ad .md.eh-md .mb { padding:2px 20px 8px; }
.ad .eh-l { font-size:12px; color:#4B5563; margin:6px 0 5px; }
.ad .eh-l.f { display:flex; align-items:center; gap:6px; }
.ad .eh-l i { color:#2F6BCE; font-weight:700; font-family:Georgia,serif; font-size:15px; }
.ad .eh-fs { margin-bottom:6px; }
.ad .eh-fs label.chk { display:flex; margin:0 0 6px; font-size:12.5px; color:#1F2937; }
.ad .eh-fs .gf-f { min-height:34px; padding:7px 52px 7px 9px; }
.ad .eh-fs label.gf-r { display:flex; margin:0; font-size:11.5px; color:#1F2937; }
.ad .eh-fs .gf-r.dis { opacity:.45; pointer-events:none; }
.ad .eh-rad { display:flex; gap:20px; margin:2px 0 8px; } .ad .eh-rad .rad { margin:0; font-size:12.5px; }
.ad .eh-md .fld label { font-size:12px; color:#4B5563; }
.ad .eh-md .fld input { height:32px; }
.ad .eh-md .chk { font-size:12.5px; color:#1F2937; }
.ad .eh-half { width:calc(50% - 5px); }
.ad table.g th .so { font-size:12px; color:#1F2937; margin-left:4px; font-weight:700; } .ad table.g th .so sub { font-size:8px; vertical-align:super; margin-left:1px; }
.ad table.g th.eh-stk, .ad table.g td.eh-stk { position:sticky; right:0; width:30px; min-width:30px; text-align:center; background:#fff; box-shadow:-1px 0 0 #E3E7EC; z-index:1; }
.ad table.g th.eh-stk { z-index:2; }
.ad .srch.eh-ol { width:190px; height:30px; border:1px solid #9AA0A8; border-radius:3px; padding:0 8px; justify-content:space-between; }
.ad .eh-md .fld.eh-dis label { color:#9AA3AF; } .ad .eh-md .fld.eh-dis input { background:#F2F3F5; color:#9AA3AF; border-color:#DADDE2; }`;
  document.head.appendChild(css);

  const soz = (D, Mm) => Mm.ehtSoz || (Mm.ehtSoz = { filial: ['f2'], analiz: [], dan: AdminData.kunQosh(D.bugun, -30), gacha: D.bugun, minmax: false, yaxlit: 'Без округления', kunlar: 10, otkazKun: 10, porog: 0, abc: [80, 95, 99, 99.99999], nolYashir: true, tartib: 'nom' });
  const filArr = S => [].concat(S.filial || []).filter(Boolean);

  // ======================= ОТЧЕТЫ =======================
  AdminSim.sahifa('otchet', (A, bd) => {
    const { h } = A;
    A.sarlavha('Отчеты', { qm: true, tugmalar: [A.qidiruv(() => {})] });
    const w = h('div', 'ot-w');
    const tb = h('div', 'ot-tabs', '<span class="on">Основной отчет</span><span>Дополнительный отчет</span>');
    tb.lastChild.onclick = () => A.xabar('Дополнительный отчет: simulyatsiyada 4-modulda qo\'shiladi', 'w');
    const ls = h('div', 'ot-ls'); const qat = [];
    HISOBOTLAR.forEach((n, i) => {
      const r = h('div', 'ot-r', `<b>${i + 1}. ${A.esc(n)}</b><span class="o">${OCH}</span>`); r.dataset.n = i + 1;
      // asl: hisobot ochilganda «Фильтр» o'zi chiqadi (etalon ehtiyoj-jadval.png — jadval bo'sh, oyna ochiq)
      r.onclick = () => n === 'Потребность' ? (A.och('otchet-ehtiyoj'), A.ehtFiltr && A.ehtFiltr()) : A.xabar(n + ': simulyatsiyada 4-modulda qo\'shiladi', 'w');
      ls.appendChild(r); qat.push(r);
    });
    w.append(tb, ls); bd.appendChild(w);
    A.ehtQator = n => qat[n - 1];
  });

  // ko'p tanlovli maydon (asl v-select multi): tanlanganlar vergul bilan, bosilsa belgili ro'yxat
  function kopTanlov(A, royxat, tanl, o = {}) {
    const { h } = A;
    const wrap = h('div', 'gf-w'), fl = h('div', 'gf-f'), tx = h('div', 'gf-t');
    const ar = h('span', 'gf-a', '<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4z" fill="#4B5563"/></svg>');
    fl.append(tx, ar);
    const ls = h('div', 'gf-ls');
    const rows = royxat.map(([id, nom]) => { const r = h('label', 'gf-r', `<input type="checkbox"><span>${A.esc(nom)}</span>`); r.dataset.id = id; r.inp = r.querySelector('input');
      r.inp.onchange = () => { if (r.inp.checked) tanl.add(id); else tanl.delete(id); yangi(); o.ozgar && o.ozgar(); }; ls.appendChild(r); return r; });
    wrap.append(fl, ls);
    function yangi() {
      tx.textContent = royxat.filter(([id]) => tanl.has(id)).map(([, n]) => n).join(', ');
      rows.forEach(r => { const on = tanl.has(r.dataset.id); r.inp.checked = on; r.classList.toggle('on', on); r.classList.toggle('dis', !!(o.ochiq && o.ochiq(r.dataset.id))); });
    }
    const och = v => { const op = v ?? !wrap.classList.contains('op'); wrap.classList.toggle('op', op); fl.classList.toggle('fk', op); };
    fl.onclick = () => och();
    yangi();
    return { wrap, fl, ls, och, yangi, qator: id => rows.find(r => r.dataset.id === id), tanla: ids => { tanl.clear(); ids.forEach(i => tanl.add(i)); yangi(); o.ozgar && o.ozgar(); } };
  }

  // ======================= ПОТРЕБНОСТЬ =======================
  AdminSim.sahifa('otchet-ehtiyoj', (A, bd) => {
    const { D, h } = A; const Mm = AdminM3.tayyorla(D);
    const S = soz(D, Mm);
    const exB = A.tugma('Экспорт EXCEL', 'ehx', () => A.excel());
    const opB = A.tugma('Отправить в OsonPrice', 'ehx', () => A.xabar('Отправить в OsonPrice: simulyatsiyada yuborilmaydi', 'w'));
    // asl: «Фильтр» — faqat matn, qizil nuqta tugmaning o'zida; yonida alohida voronka belgisi yo'q (etalon ehtiyoj-jadval.png)
    const fT = A.filtrTugma(filtr); if (!window.SIM_ASL) fT.querySelectorAll('svg,.fsep').forEach(e => e.remove());
    A.sarlavha('Потребность', { orqaga: () => A.och('otchet'), qm: true, tugmalar: [exB, opB, (() => { const s = A.qidiruv(() => {}); s.classList.add('eh-ol'); return s; })(), A.yangilaTugma(), fT] });   // asl: «Поиск (F2)» — chegarali maydon
    const fls = filArr(S);
    const o0 = { dan: S.dan, gacha: S.gacha, kunlar: S.kunlar, otkazKun: S.otkazKun, minmax: S.minmax, yaxlit: S.yaxlit, abc: S.abc, analizFil: S.analiz };
    const jam = {};
    fls.forEach(f => AdminM3.ehtiyoj(D, { ...o0, filial: f, nolYashir: false }).forEach(z => {
      const s30 = (AdminM3.sotuv(D, f, AdminData.kunQosh(D.bugun, -30), D.bugun)[z.tovar] || 0) / A.tovar(z.tovar).qadoq;
      const mm = Mm.minmax.find(m => m.tovar === z.tovar && m.filial === f);
      const j = jam[z.tovar] || (jam[z.tovar] = { tovar: z.tovar, sotuv: 0, qoldiq: 0, yolda: 0, otkaz: 0, kunlar: 0, ehtiyoj: 0, s30: 0, mm: null });
      j.sotuv += z.sotuv; j.qoldiq += z.qoldiq; j.yolda += z.yolda; j.otkaz += z.otkaz; j.kunlar = Math.max(j.kunlar, z.kunlar); j.ehtiyoj += z.ehtiyoj; j.s30 += s30;
      if (mm && (mm.min || mm.max)) j.mm = mm;
    }));
    let r = Object.values(jam).filter(z => !S.nolYashir || z.ehtiyoj);
    r.sort(S.tartib === 'kun' ? (a, b) => a.kunlar - b.kunlar : (a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru'));
    const narx = t => Math.max(0, ...D.partiyalar.filter(p => p.tovar === t && fls.includes(p.filial)).map(p => p.chakana || 0)) || A.tovar(t).referent || '';
    // asl: saralash belgisi — strelka + tartib raqami («↑ 1», dom «Наименование 1»); 3.11 da «Присутствие…» bo'yicha tartib
    const so = k => S.tartib === k ? '<span class="so">↑<sub>1</sub></span>' : '';
    // asl (etalon a3-potreb-jadval): «Потребность (N)» va «Текущий остаток» — juft (son | «N уп»), «Потребность до автоскрытия» (мин/макс o'chiq bo'lsa),
    // oxirida «i» ustuni (o'ngda qotgan) va sarlavhada ⚙; jadval ostida qalin qatorlar soni; Oson ID minglari bo'shliq bilan
    const up = (v, t) => { const q = A.tovar(t).qadoq || 1, b = Math.floor(v + 1e-9), s = Math.round((v - b) * q); return b + ' уп' + (s > 0 ? ' ' + s + ' шт' : ''); };
    bd.appendChild(A.jadval({ jami: [], qatorlar: r, ustunlar: [
      { n: 'Oson ID', k: z => dot(120000 + parseInt(z.tovar.slice(1)) * 37), o: 'n', w: 62 },
      { n: 'Наименование', nh: 'Наименование' + so('nom'), k: z => A.esc(A.tovar(z.tovar).nom), w: 220 },
      { n: 'Производитель', k: z => A.esc(A.tovar(z.tovar).ich), w: 110 },
      { n: 'Страна', k: z => (AdminSim.MAML && AdminSim.MAML[A.tovar(z.tovar).ich]) || '', w: 84 },
      { n: `Отказ (${S.otkazKun || 0})`, k: z => dot(z.otkaz), o: 'n', w: 62 },
      { n: `Потребность (${S.kunlar})`, k: z => dot(z.ehtiyoj), o: 'n', w: 92 },
      { n: `Потребность (${S.kunlar}) `, nh: `Потребность (${S.kunlar})`, k: z => up(z.ehtiyoj, z.tovar), o: 'n', w: 92 },
      { n: 'Текущий остаток', k: z => dot(z.qoldiq), o: 'n', w: 74 },
      { n: 'Текущий остаток ', nh: 'Текущий остаток', k: z => up(z.qoldiq, z.tovar), o: 'n', w: 74 },
      { n: 'Розничная цена (Максимальная)', k: z => dot(narx(z.tovar)), o: 'n', w: 98 },
      { n: 'Присутствие в остатке/день', nh: 'Присутствие в остатке/день' + so('kun'), k: z => z.kunlar, o: 'n', w: 92 },
      { n: AdminSim.talaba && AdminSim.talaba() ? 'Продажи/день' : 'Продажа/день', k: z => dot(z.kunlar ? z.sotuv / z.kunlar : 0), o: 'n', w: 70 },
      { n: 'Продажа', k: z => dot(z.sotuv), o: 'n', w: 62 },
      { n: 'Продажи за последние 30 дней', k: z => dot(z.s30), o: 'n', w: 92 },
      { n: 'В пути', k: z => dot(z.yolda), o: 'n', w: 56 }]
      .concat(S.minmax || (AdminSim.talaba && AdminSim.talaba()) ? [] : [{ n: 'Потребность до автоскрытия', k: z => dot(z.ehtiyoj), o: 'n', w: 92 }])   // asl: мин/макс belgilansa bu ustun yo'q (a3-potreb-jadval-minmax); o'quvchi rejimi — 1.1.8 (14.12 haqiqiy: мин/макс o'chiq, «Порог автоскрытия» 0 ham, 5 ham — etalon-1.1.8/potreb-porog5.png) — ustun hech qachon yo'q
      .concat([
      { n: 'Форма выпуска', k: z => FORMA(A.tovar(z.tovar).nom), w: 80 },
      { n: 'Кол-во в упаковке', k: z => A.tovar(z.tovar).qadoq, o: 'n', w: 74 },
      { n: 'Мин. / Макс. остаток', k: z => z.mm ? `${z.mm.min} / ${z.mm.max}` : '', o: 'n', w: 86 },
      { n: '', nh: GEAR, k: () => IBTN, o: 'eh-stk' }]) }));
    bd.querySelectorAll('.tw').forEach(tw => tw.classList.add('eh-tw'));

    A.ehtFiltr = filtr;
    function filtr() {
      const t = h('div', 'eh-f');
      const ttT = new Set(filArr(S)), skT = new Set(S.analiz || []);
      // Торговая точка (для анализа продаж)
      const f1 = h('div', 'fld eh-fs'); f1.appendChild(h('label', null, 'Торговая точка (для анализа продаж)'));
      const hamma = A.belgi('Выбрать все филиалы', false); f1.appendChild(hamma);
      let tt, sk;
      tt = kopTanlov(A, TT(A).map(f => [f.id, A.filNom(f.id)]), ttT, { ozgar: () => { hamma.inp.checked = ttT.size === TT(A).length; [...ttT].forEach(id => skT.delete(id)); sk && sk.yangi(); } });
      f1.appendChild(tt.wrap); hamma.inp.checked = ttT.size === TT(A).length;
      hamma.inp.onchange = () => tt.tanla(hamma.inp.checked ? TT(A).map(f => f.id) : []);
      // Склад/Торговая точка (для анализа остатков) — tanlangan filialning o'zi tanlanmaydi (12.1 [01:57])
      const f2 = h('div', 'fld eh-fs'); f2.appendChild(h('label', null, 'Склад/Торговая точка (для анализа остатков)'));
      sk = kopTanlov(A, D.filiallar.map(f => [f.id, A.filNom(f.id)]), skT, { ochiq: id => ttT.has(id), ozgar: () => { if (h2) h2.inp.checked = skT.size > 0 && skT.size === skR().length; } });
      const skR = () => D.filiallar.map(f => f.id).filter(id => !ttT.has(id)); const h2 = window.SIM_ASL ? A.belgi('Выбрать все филиалы', false) : null;
      if (h2) { h2.inp.checked = skT.size > 0 && skT.size === skR().length; h2.inp.onchange = () => sk.tanla(h2.inp.checked ? skR() : []); f2.appendChild(h2); } f2.appendChild(sk.wrap);
      t.append(f1, f2);
      const r1 = h('div', 'row'); const d1 = A.maydon('Продажа от', 'date', S.dan), d2 = A.maydon('Продажа по', 'date', S.gacha); r1.append(d1, d2); t.appendChild(r1);
      const mm = A.belgi('Учитывать мин/макс', S.minmax); t.appendChild(mm);
      t.appendChild(h('div', 'eh-l', 'Округление количества'));
      const rd = h('div', 'eh-rad', ['Без округления', 'Вверх', 'Вниз'].map(v => `<label class="rad"><input type="radio" name="ey" value="${v}"${S.yaxlit === v ? ' checked' : ''}>${v}</label>`).join('')); t.appendChild(rd);
      const r2 = h('div', 'row'); const kn = A.maydon('Дни планирования', 'number', S.kunlar, { n: true }), ok = A.maydon('Учитывать отказы за последние (день)', 'number', S.otkazKun || '', { n: true }); r2.append(kn, ok); t.appendChild(r2);
      const pr = A.maydon('Порог автоскрытия потребности', 'number', S.porog ?? 0, { n: true }); pr.classList.add('eh-half');
      pr.querySelector('label').insertAdjacentHTML('beforeend', ' <i style="color:#2F6BCE;font-weight:700;font-style:italic;font-family:Georgia,serif;font-size:14px;margin-left:8px">i</i>');
      t.appendChild(pr);
      // asl: «Учитывать мин/макс» belgilansa «Порог автоскрытия потребности» o'chadi (etalon a3-potreb-minmax)
      const prDis = () => { pr.classList.toggle('eh-dis', mm.inp.checked); pr.inp.disabled = mm.inp.checked; };
      mm.inp.addEventListener('change', prDis); prDis(); pr.prDis = prDis;
      // asl: A–D matn maydoni, kasr — nuqta bilan («99.99999», dom val=99.99999)
      const r3 = h('div', 'row'); const ab = ['A', 'B', 'C', 'D'].map((n, i) => A.maydon(n, 'text', String(S.abc[i]), { n: true })); ab.forEach(z => r3.appendChild(z)); t.appendChild(r3);
      const nl = A.belgi('Скрыть товары с нулевой потребностью', S.nolYashir); t.appendChild(nl);
      const m = A.modal('Фильтр', t, { w: 560, keng: true, tugmalar: [['Сбросить', 'rd', () => { Mm.ehtSoz = null; A.saqla(); A.yangila(); }], ['Применить', '', () => {
        Object.assign(S, { filial: [...ttT], analiz: [...skT].filter(id => !ttT.has(id)), dan: d1.inp.value, gacha: d2.inp.value, minmax: mm.inp.checked,
          yaxlit: t.querySelector('input[name=ey]:checked').value, kunlar: num(kn.inp.value) || 10, otkazKun: num(ok.inp.value), porog: num(pr.inp.value), abc: ab.map(z => num(z.inp.value)), nolYashir: nl.inp.checked });
        A.saqla(); A.yangila();
      }]] });
      m.el.classList.add('gf-md', 'eh-md');
      m.el.addEventListener('click', e => { if (!e.target.closest('.gf-w')) { tt.och(false); sk.och(false); } });
      A.eht = { m, tt, sk, hamma };
    }
  });
})();
