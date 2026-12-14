// Oson Kassa (desktop, 2.0.2.6) — haqiqiy dasturning HTML nusxasi. Manba: «7. Касса тулик.mp4» (55 daqiqa, 2560x1440 ekran yozuvi).
// O'lcham, joylashuv, ranglar va ustun kengliklari kadrdan piksel bo'yicha o'lchangan; ikonkalar haqiqiy ekrandan kesilgan (assets/kassa-real/).
// Interfeys ruscha (haqiqiysidek). Kanvas 2560x1390 (Windows vazifalar paneli kirmaydi).
//   const K = KassaReal.build(mount)  ->  K.app, K.rows[], K.ckRows[], K.anGroup, K.anRows[], K.mnn[], K.pl, K.an, K.tog, K.cur, K.rip …
//   K.setChek([...]), K.setAnalog(key | null), K.selectRow(i), K.scrollList(px), K.at(el, dx, dy) — elementning kanvasdagi nuqtasi
(function () {
  const base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '') + 'kassa-real/';
  const IK = n => `<img src="${base}${n}.png" draggable="false">`;
  const h = (tag, cls, html, css) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (css) e.style.cssText = css; return e; };
  const css = `
  .kr { position:absolute; left:0; top:0; width:2560px; height:1390px; background:#F2F2F2; overflow:hidden; font-family:'Segoe UI', Tahoma, sans-serif; font-size:16px; color:#1E1E1E; transform-origin:0 0; }
  .kr * { box-sizing:border-box; }
  .kr img { display:block; }
  .kr .tb { position:absolute; left:0; top:0; width:2560px; height:23px; background:#454750; color:#fff; font-weight:700; font-size:17px; word-spacing:3px; display:flex; align-items:center; gap:6px; padding-left:2px; }
  .kr .tb .wc { position:absolute; top:0; height:23px; width:36px; display:grid; place-items:center; font-weight:400; font-size:14px; }
  .kr .mn { position:absolute; left:0; top:23px; width:2560px; height:32px; background:#DEDEDE; }
  .kr .mn span { position:absolute; top:6px; white-space:nowrap; }
  .kr .mn i { position:absolute; top:7px; width:1px; height:18px; background:#B9B9B9; }
  .kr .tabs { position:absolute; left:0; top:55px; width:2560px; height:30px; background:#DEDEDE; border-bottom:1px solid #C8C8C8; }
  .kr .tab { position:absolute; left:2px; top:3px; height:28px; padding:0 8px; background:#F7F7F7; border:1px solid #C8C8C8; border-bottom:none; font-weight:700; font-size:17px; display:flex; align-items:center; gap:10px; }
  .kr .tab b { font-weight:400; color:#777; font-size:14px; }
  .kr .lp { position:absolute; left:0; top:86px; width:149px; height:790px; background:#DEDEDE; border-right:1px solid #C8C8C8; }
  .kr .lp .b { position:absolute; left:0; width:149px; display:flex; flex-direction:column; align-items:center; gap:0; font-size:16px; color:#2A2A2A; }
  .kr .lp .b img { height:36px; }
  .kr .lp .sk { position:absolute; left:4px; width:141px; height:34px; border-top:1px solid #C4C4C4; border-bottom:1px solid #C4C4C4; display:flex; align-items:center; gap:6px; padding-left:6px; }
  .kr .grid { position:absolute; background:#fff; border:1px solid #BDBDBD; overflow:hidden; }
  .kr .gin { position:absolute; left:0; top:0; }
  .kr .rw { position:absolute; left:0; display:flex; white-space:nowrap; background:#fff; }
  .kr .rw > div { flex:none; height:100%; padding:0 5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:block; line-height:var(--lh); border-right:1px solid #E6E6E6; border-bottom:1px solid #E6E6E6; }
  .kr .rw > div.r { text-align:right; }
  .kr .rw > div.c { text-align:center; } .kr .rw .cb { display:inline-grid; vertical-align:middle; } .kr .rw.sel > div.nm { background:#fff; color:#1E1E1E; outline:1px dotted #444; outline-offset:-2px; }
  .kr .rw.h { background:#F2F2F2; color:#333; } .kr .rw.h > div { text-align:left; } .kr .rw.sel > div:first-child { background:#fff; }
  .kr .rw.h > div { border-right-color:#D5D5D5; border-bottom-color:#C9C9C9; }
  .kr .rw.sel { background:#1F6DCB; color:#fff; }
  .kr .rw.sel > div { border-right-color:#1F6DCB; border-bottom-color:#1F6DCB; }
  .kr .rw.cur { background:#DFDFDF; }
  .kr .rw .red { background:#7C0000; color:#fff; }
  .kr .rw .pk { background:#F8ADC0; }
  .kr .gr { position:absolute; left:0; right:0; background:#DEDEDE; font-weight:700; font-size:17px; display:flex; align-items:center; }
  .kr .cb { width:15px; height:15px; border:1px solid #8D8D8D; background:#fff; display:grid; place-items:center; font-size:12px; line-height:1; color:#222; }
  .kr .rw.sel .cb { border-color:#fff; color:#222; }
  .kr .arw { color:#1F6DCB; font-size:13px; }
  .kr .tot { position:absolute; left:150px; width:2392px; top:841px; height:34px; background:#F4F2F3; border:1px solid #C8C8C8; }
  .kr .itogo { position:absolute; left:762px; top:6px; height:24px; padding:0 6px; background:#FFF200; font-weight:700; font-size:20px; display:flex; align-items:center; white-space:pre; }
  .kr .dmed { position:absolute; right:7px; top:3px; height:27px; padding:0 8px; border:1px solid #BDBDBD; background:#FFF; display:flex; align-items:center; gap:7px; font-size:17px; }
  .kr .tbar { position:absolute; left:0; top:876px; width:2560px; height:57px; background:#F2F2F2; }
  .kr .tbar .row { position:absolute; left:0; top:17px; width:2560px; height:36px; background:#DDDDDD; }
  .kr .srch { position:absolute; left:57px; top:3px; width:373px; height:30px; background:#fff; border:1px solid #A8A8A8; color:#9A9A9A; font-size:20px; display:flex; align-items:center; padding-left:6px; }
  .kr .srch b { position:absolute; right:6px; font-weight:400; font-size:16px; color:#555; }
  .kr .tic { position:absolute; top:1px; height:34px; }
  .kr .tsep { position:absolute; top:6px; width:1px; height:24px; background:#BFBFBF; }
  .kr .pill { position:absolute; left:518px; top:9px; width:72px; height:18px; border-radius:9px; background:#D0D0D0; }
  .kr .pill i { position:absolute; left:8px; top:5px; width:8px; height:8px; border-radius:50%; background:#1F6DCB; }
  .kr .cnt { position:absolute; left:0; right:0; bottom:17px; height:27px; background:#fff; font-weight:700; font-size:17px; padding-left:30px; display:flex; align-items:center; border-top:1px solid #E6E6E6; }
  .kr .hs { position:absolute; left:0; right:0; bottom:0; height:16px; background:#F0F0F0; }
  .kr .hs i { position:absolute; top:3px; height:10px; background:#C1E1FA; border-radius:2px; }
  .kr .vs { position:absolute; right:0; width:16px; background:#F0F0F0; }
  .kr .vs i { position:absolute; left:4px; width:8px; background:#C9C9C9; border-radius:2px; }
  .kr-cur { position:absolute; left:0; top:0; width:30px; z-index:30; filter:drop-shadow(0 3px 5px rgba(0,0,0,.35)); transform-origin:5px 3px; }
  .kr-rip { position:absolute; left:0; top:0; width:50px; height:50px; margin:-25px 0 0 -25px; border-radius:50%; border:3px solid #1F6DCB; opacity:0; z-index:29; }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const CB = on => `<span class="cb">${on ? '✓' : ''}</span>`;
  // 15 ta dori — videodagi ro'yxatdan (k0004 / k0103 kadrlari)
  // [nomi, ishlab chiqaruvchi, narx, narx(dona), soni, muddat, МНН|АТХ|АТХ-полный, [По,Мар,Сил], mamlakat, saqlash joyi, harorat, seriya, ref.narx, shtrix]
  const PRODS0 = [
    ['L-лизина эсцинат р-р д/ин. 1мг/мл 5мл №10', 'Артериум', '216 000', '21 600', '1 уп', '30.04.2027', ' | C05CX | Прочие препараты, снижающие проницаемость капилляров', [1, 1, 0], 'Украина', '', '', '330525', '277 683', '4823003706539'],
    ['L-лизина эсцинат р-р д/ин. 1мг/мл 5мл №10', 'Артериум', '216 000', '21 600', '1 уп', '30.04.2027', ' | C05CX | Прочие препараты, снижающие проницаемость капилляров', [1, 1, 0], 'Украина', '', '', '330525', '277 683', '4823003706539'],
    ['Ампициллина тригидрат таб. 500мг №20', 'Radiks', '15 200', '760', '1 уп', '01.03.2027', ' | J01CA01 | Ампициллин (Ampicillin)', [1, 1, 0], 'Узбекистан', '', 'От 15°C до 25°C', '2060225', '30 912', '4780000370112'],
    ['Ампициллина тригидрат таб. 500мг №20', 'Radiks', '15 200', '760', '1 уп', '01.03.2027', ' | J01CA01 | Ампициллин (Ampicillin)', [1, 1, 0], 'Узбекистан', '', 'От 15°C до 25°C', '2060225', '30 912', '4780000370112'],
    ['Биодент Стронг р-р 100мл №1', 'Strong Bio Pharm', '45 000', '45 000', '1 уп', '01.02.2027', ' |  | ', [0, 0, 0], 'Узбекистан', '', '', '', '', '4780094520017'],
    ['Биодент Стронг р-р 100мл №1', 'Strong Bio Pharm', '45 000', '45 000', '1 уп', '01.02.2027', ' |  | ', [0, 0, 0], 'Узбекистан', '', '', '', '', '4780094520017'],
    ['Битексим пор. д/сусп. 60мл №1', 'Harasha Pharma', '28 700', '28 700', '1 уп', '31.08.2028', ' | J01DD08 | Цефиксим (Cefixime)', [1, 1, 0], 'Индия', '', 'При температуре не выше 25°C', 'HPMR25009', '29 977,3', '8410175011220'],
    ['Витазор-Омега3+Вит.Минер.капс.№30', 'Softech Pharma Pvt', '108 000', '3 600', '0 уп. 15 шт.', '01.03.2027', ' | OABDB14 | БАД – источники поливитаминов', [0, 0, 0], 'Индия', '', '', '', '', '8748900310214'],
    ['Витазор-Омега3+Вит.Минер.капс.№30', 'Softech Pharma Pvt', '108 000', '3 600', '0 уп. 15 шт.', '01.03.2027', ' | OABDB14 | БАД – источники поливитаминов', [0, 0, 0], 'Индия', '', '', '', '', '8748900310214'],
    ['Декстанол таб. п/о 25мг №10', 'Nobel', '70 000', '7 000', '10 уп', '01.02.2029', ' | M01AE17 | Декскетопрофен (dexketoprofen)', [0, 1, 0], 'Узбекистан', '', 'При температуре не выше 25°C', '', '', '4780067270351'],
    ['Зумм-25 таб. п/о 25мг №10', 'GMP', '53 000', '5 300', '4 уп', '01.02.2028', 'Dexketoprofen Декскетопрофен | M01AE17 | Декскетопрофен (dexketoprofen)', [1, 1, 0], 'Грузия', '', 'При температуре не выше 25°C', '417040723', '51 419,3', '4860103470231'],
    ['Карбамазепин таб. 200мг №50', 'Синтез', '30 700', '614', '2 уп', '31.12.2030', 'Carbamazepine Карбамазепин | N03AF01 | Карбамазепин (Carbamazepine)', [1, 1, 0], 'Россия', '', 'При температуре не выше 25°C', '551225', '33 519,3', '4602565015517'],
    ['Магне B6 форте таб. п/о №40', 'Sanofi', '144 000', '3 600', '10 уп', '01.02.2028', ' | A11JB | Комбинации витаминов с минералами', [0, 1, 0], 'Франция', '', 'При температуре не выше 25°C', '', '', '3582910051043'],
    ['Одестон таб. 200мг №50', 'Adamed', '124 000', '2 480', '5 уп', '01.06.2027', 'Hymecromone Гимекромон | A05AX02 | Гимекромон (Hymecromone)', [0, 1, 0], 'Польша', '', '', '12844515', '', '5904573050093'],
    ['Рексетин таб. п/о 20мг №30', 'Gedeon Richter', '63 000', '2 100', '20 уп', '01.02.2030', 'Paroxetine Пароксетин | N06AB05 | Пароксетин (Paroxetine)', [1, 1, 0], 'Венгрия', '', 'При температуре не выше 25°C', '', '72 270', '5997001352717'],
  ];
  const IDX = { dek: 9, zumm: 10, bio: 4 };

  function build(mount, opt = {}) {
    const PRODS = opt.prods || PRODS0; // opt.prods — dars uchun boshqa ro'yxat (asl ro'yxat o'zgarmaydi)
    const app = h('div', 'kr'); mount.appendChild(app); const R = { app, PRODS, IDX };
    // sarlavha
    const tb = h('div', 'tb', `${IK('logo')}<span>OSON KASSA - 2.0.2.6 - [progress | Торговая точка | AB]</span>`); app.appendChild(tb);
    [['–', 2453], ['❐', 2489], ['✕', 2525]].forEach(([t, x]) => tb.appendChild(h('span', 'wc', t, `left:${x}px`)));
    // menyu
    const mn = h('div', 'mn'); app.appendChild(mn); R.menu = mn;
    [['Чеки', 10], ['Смена', 66], ['Денежные операции', 132], ['Поиск по филиалам', 308], ['Отчеты', 481], ['Отказ', 558], ['Перемещение', 621], ['Настройки', 749]]
      .forEach(([t, x]) => mn.appendChild(h('span', '', t, `left:${x}px`)));
    [292, 468, 736, 840].forEach(x => mn.appendChild(h('i', '', '', `left:${x}px`)));
    mn.appendChild(h('span', '', IK('flag'), `left:850px;top:5px`));
    mn.appendChild(h('span', '', 'Офлайн', `left:890px;color:#E2231A`));
    mn.appendChild(h('span', '', 'Удаленный доступ(бета)', `left:960px`));
    mn.appendChild(h('span', '', `<span style="display:flex;align-items:center;gap:4px">${IK('sync')}2 минут</span>`, `left:2298px;top:4px`));
    mn.appendChild(h('span', '', `<span style="display:flex;align-items:center;gap:4px">${IK('user')}kassir</span>`, `left:2390px;top:0;height:32px;width:82px;padding-left:9px;display:flex;align-items:center;background:#F5A88E`));
    mn.appendChild(h('span', '', `<span style="display:flex;align-items:center;gap:4px">${IK('vyhod')}Выход</span>`, `left:2481px;top:5px`));
    // yorliq
    const tabs = h('div', 'tabs', '<div class="tab">Чек №1 <b>⊗</b></div>'); app.appendChild(tabs); R.tab = tabs.firstChild;
    // chap panel
    const lp = h('div', 'lp'); app.appendChild(lp); R.lp = lp;
    const LB = [['nalichnye', 'Наличные (F9)', 1], ['uzcard', 'UzCard (F11)', 68], ['humo', 'HUMO (F10)', 133], ['oplata', 'Оплата (F12)', 198], ['qr', 'Единый QR', 266], ['otlozhit', 'Отложить (F7)', 332],
      ['predspisok', 'Пред. список (F6)', 437], ['uds', 'UDS', 503], ['peremeshenie', 'Перемещение', 573], ['strahovanie', 'Страхование', 641]];
    R.payBtns = LB.map(([ic, t, y]) => { const b = h('div', 'b', `${IK(ic)}<span style="margin-top:3px">${t}</span>`, `top:${y}px`); lp.appendChild(b); return b; });
    lp.appendChild(h('div', 'sk', `${IK('skidka')}Скидка<span style="margin-left:auto;margin-right:6px;font-size:10px">▾</span>`, 'top:397px'));
    // chek jadvali
    const ck = h('div', 'grid', '', 'left:150px;top:86px;width:2392px;height:755px'); app.appendChild(ck); R.ck = ck;
    const CC = [[43, '№'], [55, 'Мар...'], [55, 'Мар...'], [412, 'Наименование'], [116, 'Цена розни...', 'r'], [113, 'Кол-во'], [98, 'Срок год...'], [124, 'Сумма розни...', 'r'], [56, 'НДС', 'r'], [165, 'Производитель'], [128, 'Место хранен...']];
    const crow = (cells, top, cls, hgt = 29) => { const r = h('div', 'rw ' + (cls || ''), '', `top:${top}px;height:${hgt}px;--lh:${hgt - 1}px`); cells.forEach((c, j) => r.appendChild(h('div', CC[j][2] || '', c, `width:${CC[j][0]}px`))); ck.appendChild(r); return r; };
    crow(CC.map(c => c[1]), 0, 'h', 31);
    R.ckRows = [];
    R.setChek = list => { R.ckRows.forEach(r => r.remove()); R.ckRows = list.map((it, i) => { const p = PRODS[it.i];
      const r = crow([`<div style="text-align:right">${i + 1}</div>`, CB(it.mar !== false), '', p[0], p[2], it.qty || '1 уп', p[5], p[2], '12', p[1], ''], 31 + i * 30, i === list.length - 1 ? 'cur' : '');
      r.children[1].classList.add('c'); if (it.mark) r.children[2].classList.add('pk'); if (it.red) r.children[4].classList.add('red'); return r; });
      R.cnt.textContent = list.length; R.itogo.textContent = 'ИТОГО:  ' + (list.length ? list.map(it => +PRODS[it.i][2].replace(/\s/g, '')).reduce((a, b) => a + b, 0).toLocaleString('ru-RU').replace(/,/g, ' ') : ''); };
    R.ckVs = h('div', 'vs', '', 'top:0;bottom:0;right:-18px');
    // jami qatori
    const tot = h('div', 'tot'); app.appendChild(tot);
    R.cnt = h('span', '', '0', 'position:absolute;left:28px;top:6px;font-weight:700;font-size:17px'); tot.appendChild(R.cnt);
    R.itogo = h('div', 'itogo', 'ИТОГО:  '); tot.appendChild(R.itogo);
    tot.appendChild(h('div', 'dmed', `${IK('dmed')}DMED (Ctrl+D , F2)`));
    // asboblar qatori
    const tbar = h('div', 'tbar'); app.appendChild(tbar); const row = h('div', 'row'); tbar.appendChild(row);
    row.appendChild(h('span', 'cb', '', 'position:absolute;left:10px;top:10px;width:16px;height:16px'));
    R.search = h('div', 'srch', 'Поиск [Esc]<b>⌕</b>'); row.appendChild(R.search);
    row.appendChild(h('span', '', 'РУС', 'position:absolute;left:443px;top:7px;font-size:17px'));
    row.appendChild(h('span', '', '▾', 'position:absolute;left:487px;top:9px;font-size:11px;color:#555'));
    row.appendChild(h('div', 'pill', '<i></i>'));
    const T = [['obnovit', 590], ['spisok', 626], ['bystry', 663], ['analoggr', 700], ['cennik', 739], ['zakaz', 771], ['kalendar', 802], ['etiketka', 834], ['istoriya', 865], ['osonapteka', 903], ['chrome', 935], ['telegram', 971], ['grafik', 1006]];
    R.tbIcons = Object.fromEntries(T.map(([n, x]) => { const e = h('div', 'tic', IK('tb-' + n), `left:${x}px`); row.appendChild(e); return [n, e]; }));
    [624, 698, 737, 897, 970, 1003].forEach(x => row.appendChild(h('i', 'tsep', '', `left:${x}px`)));
    R.tog = h('div', 'tic', IK('tb-analogpanel'), 'left:2522px'); row.appendChild(R.tog);
    // mahsulotlar ro'yxati
    const pl = h('div', 'grid', '', 'left:5px;top:934px;width:1671px;height:450px'); app.appendChild(pl); R.pl = pl;
    const pin = h('div', 'gin', '', 'width:2200px;height:456px'); pl.appendChild(pin); R.pin = pin;
    const PC = [[26, ''], [400, 'Наименование'], [250, 'Производитель'], [102, 'Цена', 'r'], [110, 'Цена (шт.)', 'r'], [95, 'Кол-во'], [102, 'Срок годн...'], [133, 'МНН | АТХ | А...'], [59, 'По ...', 'c'], [59, 'Мар...', 'c'], [54, 'Сил...', 'c'], [150, 'Страна'], [104, 'Место хра...'], [120, 'Температур...'], [112, 'Серия'], [108, 'Реф. цена ...', 'r'], [170, 'Штрих...']];
    R.PC = PC;
    const prow = (cells, top, cls, hgt = 25) => { const r = h('div', 'rw ' + (cls || ''), '', `top:${top}px;height:${hgt}px;--lh:${hgt - 1}px`); cells.forEach((c, j) => r.appendChild(h('div', PC[j][2] || '', c, `width:${PC[j][0]}px`))); pin.appendChild(r); return r; };
    R.pHead = prow(PC.map(c => c[1]), 0, 'h', 29);
    R.rows = PRODS.map((p, i) => prow(['', p[0], p[1], p[2], p[3], p[4], p[5], p[6], ...p[7].map(CB), p[8], p[9], p[10], p[11], p[12], p[13]], 30 + i * 25));
    if (R.rows[IDX.zumm]) R.rows[IDX.zumm].children[15].classList.add('red'); R.rows.forEach(r => r.children[1].classList.add('nm'));
    R.mnn = [R.pHead, ...R.rows].map(r => r.children[7]);
    pl.appendChild(h('div', 'vs', '<i style="top:4px;height:330px"></i>', 'top:30px;height:375px'));
    pl.appendChild(h('div', 'cnt', String(PRODS.length)));
    pl.appendChild(h('div', 'hs', '<i style="left:24px;width:1240px"></i>'));
    R.selectRow = i => { R.rows.forEach((r, j) => { r.classList.toggle('sel', j === i); r.children[0].innerHTML = j === i ? '<span class="arw">→</span>' : ''; }); };
    R.scrollList = x => { pin.style.transform = `translateX(${-x}px)`; };
    // Аналог paneli
    const an = h('div', 'grid', '', 'left:1693px;top:934px;width:859px;height:450px'); app.appendChild(an); R.an = an;
    const AC = [[24, ''], [289, 'Наименование'], [105, 'Срок годн...'], [167, 'Кол-во'], [119, 'Цена', 'r'], [155, 'Производитель']];
    const arow = (cells, top, cls, hgt = 25) => { const r = h('div', 'rw ' + (cls || ''), '', `top:${top}px;height:${hgt}px;--lh:${hgt - 1}px`); cells.forEach((c, j) => r.appendChild(h('div', AC[j][2] || '', c, `width:${AC[j][0]}px`))); an.appendChild(r); return r; };
    arow(AC.map(c => c[1]), 0, 'h', 29);
    R.anGroup = h('div', 'gr', '<span class="arw" style="width:24px;text-align:center">→</span><span style="font-size:11px;margin:0 8px 0 10px">⌄</span>Аналог', 'top:30px;height:32px'); an.appendChild(R.anGroup);
    R.anRows = [];
    R.setAnalog = key => { R.anRows.forEach(r => r.remove()); R.anRows = [];
      const list = key == null ? [] : [].concat(key).map(k => typeof k === 'number' ? k : IDX[k]);
      R.anGroup.style.opacity = list.length ? 1 : 0;
      list.forEach((i, n) => { const p = PRODS[i]; const r = arow(['', p[0], p[5], p[4], `<b>${p[2]}</b>`, p[1]], 63 + n * 25); r.style.width = '100%'; R.anRows.push(r); }); };
    an.appendChild(h('div', 'hs', '<i style="left:14px;width:690px"></i>'));
    R.setAnalog(null);
    // kursor
    R.cur = h('div', '', '<svg class="kr-cur" viewBox="0 0 24 24"><path d="M4 2.5l15 10.2-6.6 1.1 3.9 7.3-2.9 1.5-3.9-7.4L4.6 20z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>').firstChild;
    R.cur.style.opacity = 0; R.rip = h('div', 'kr-rip'); app.appendChild(R.rip); app.appendChild(R.cur);
    // element nuqtasi (kanvas koordinatasi, transformdan qat'i nazar)
    R.at = (el, dx = 0.5, dy = 0.5) => { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width / 2560; return [(r.left - a.left + r.width * dx) / s, (r.top - a.top + r.height * dy) / s]; };
    R.box = el => { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), s = a.width / 2560; return { x: (r.left - a.left) / s, y: (r.top - a.top) / s, w: r.width / s, h: r.height / s }; };
    return R;
  }
  window.KassaReal = { build, W: 2560, H: 1390, PRODS: PRODS0, h, IK };
})();
