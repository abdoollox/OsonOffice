// Admin simulyatsiyasi v2 (1.1.7) — test bazada (2026-11-28) ko'rilgan, eski simulyatsiyada yo'q oynalar:
// «Оплата поставщикам» (ro'yxat + «Оплата» oynasi), «Управления → Тип оплаты», «Управления → DMED», «Страхование» (bo'sh oyna).
// Manba: oson-kassa-kurs/admin/test-baza-2026-11-28/ (royxatlar.json, farqlar.md). Ustun va maydon nomlari test bazadagidek; qiymatlar o'ylab topilgan.
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const vaqt = D => D.bugun + ' ' + new Date().toTimeString().slice(0, 5);

  // «Тип оплаты» ro'yxati — test bazadagi tartibda (Очередность). «Тип» ustunining qiymatlari olinmagan — bo'sh qoldirildi.
  const TOLOV_TURLARI = ['Наличные', 'Uzcard', 'Банковская карта', 'Humo', 'Единый QR', 'Click', 'Онлайн-оплата', 'Payme', 'Uzum', 'Xazna', 'Страхование', 'Страховая компания', 'Кредит', 'UDS', 'Банковский перевод'];
  AdminSim.TOLOV_TURLARI = TOLOV_TURLARI;
  const menyuPast = A => setTimeout(() => { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; }, 0);

  AdminSim.sahifa('tipopl', (A, bd) => {
    A.menyuOch = null; A.sarlavha('Тип оплаты', { tugmalar: [A.yangilaTugma()] }); menyuPast(A);
    bd.appendChild(A.jadval({ qatorlar: TOLOV_TURLARI, ustunlar: [{ n: 'Очередность', k: (r, i) => i + 1, o: 'n', w: 110 }, { n: 'Наименование', k: r => A.esc(r), w: 320 }, { n: 'Тип', k: () => '', w: 200 }] }));
  });

  AdminSim.sahifa('dmed', (A, bd) => {
    A.sarlavha('DMED'); menyuPast(A);
    const b = A.tugma('Войти с ЭЦП', '', () => A.xabar('ЭЦП: simulyatsiyada kalit tanlanmaydi', 'w'));
    bd.appendChild(A.h('div', 'nd', '', 'display:grid;place-items:center')).appendChild(b);
    A.dmedTugma = b;
  });

  AdminSim.sahifa('strah', (A, bd) => {
    A.sarlavha('Страхование');
    bd.appendChild(A.h('div', 'nd', `<div style="text-align:center;line-height:1.7"><b style="color:#4B5563">Страхование</b><br>Yangi bo'lim (1.1.7) — test bazada ochilmadi, simulyatsiyada keyin qo'shiladi.</div>`));
  });

  // ======================= КЛИЕНТЫ (1.10, 1.11) =======================
  // Etalon — haqiqiy Admin 1.1.8 (oson-kassa-kurs/admin/etalon/a5-klientlar-1412.md; a5-klientlar.jpg, a5-klient-novyj.jpg, a5-klient-platezhi.jpg, a5-vzaimoraschety.jpg).
  //   Menyu «Клиенты» → Клиенты · Платежи · Взаиморасчеты.
  //   14.12 haqiqiy Admin'dan qo'shimcha (oson-kassa-kurs/admin/etalon-1.1.8/qoshimcha-2026-12-14.md): «Платежи» ustunlari va filtri, «Взаиморасчеты» ning 3 yorlig'i ustunlari.
  //   «Клиент | Редактировать» — 14.12 haqiqiydan (klient-tahrir.jpg). ETALONSIZ: validatsiya matnlari; «Должники кассиры» / «Задолженность…» yorliqlaridagi filtr.
  // MA'LUMOT — kassa simulyatsiyasi bilan umumiy D.klientlar (oson-kassa-kurs/simulyatsiya/sim-ombor.js, kassa-sim.js):
  //   [{ id, fio, tel:'+998 90 123-45-67', karta, skidka:3 (%), limit:1000000 (so'm), qarz:0 (so'm, musbat — qarz), tarix:[matn],
  //      + shu sahifa qo'shadi: faol, tug:'YYYY-MM-DD', jins:'Мужчина'|'Женщина'|'', rassrochka (kun), yaratildi, kim, ozg, ozgKim }]
  //   Kreditli cheklar — D.kassa.cheklar (tolov.kredit, tolov.muddat, klient, kassir; Admin'da faqat sinxronizatsiyadan keyin — c.sinx),
  //   qarz to'lovlari (kassa «Платежи по кредиту») — D.kassaPul (tur 'kredit'; sim-ombor.js sinx() ko'chiradi).
  AdminSim.talaba = AdminSim.talaba || (() => window.SIM_TALABA === true);
  function mijozlar(D) {
    if (Array.isArray(D.klientlar)) return D.klientlar;
    const k = AdminData.kunQosh, b = D.bugun;
    const M = (id, karta, fio, tel, tug, jins, skidka, limit, rassrochka, kun) => ({ id, fio, tel, karta, skidka, limit, qarz: 0, tarix: [], faol: true, tug, jins, rassrochka,
      yaratildi: k(b, kun) + ' 10:2' + id.slice(-1), kim: 'apteka', ozg: k(b, kun) + ' 10:2' + id.slice(-1), ozgKim: 'apteka' });
    D.klientlar = [M('c1', '2000000004567', 'Каримова Дилноза', '+998 90 123-45-67', '1986-04-12', 'Женщина', 3, 1000000, 5, -64),
      M('c2', '2000000001234', 'Юсупов Азиз', '+998 93 555-12-34', '1979-09-30', 'Мужчина', 5, 500000, 10, -120),
      M('c3', '2000000008899', 'Рахимова Малика', '+998 97 700-88-99', '1992-01-25', 'Женщина', 2, 0, 0, -45)];
    return D.klientlar;
  }
  const raqamlar = s => String(s || '').replace(/\D/g, '');
  // asl ko'rinish: «+998 96 547 81 25»
  const telKor = s => { const d = raqamlar(s); return d.length === 12 && d.startsWith('998') ? `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}` : String(s || ''); };
  const jinsKor = j => ({ 'Мужской': 'Мужчина', 'Женский': 'Женщина' })[j] || j || '';
  AdminSim.mijozlar = mijozlar;
  AdminSim.submenyu('klient', [['klient', 'Клиенты'], ['klient-pl', 'Платежи'], ['klient-vz', 'Взаиморасчеты']]);
  const eksport = A => A.tugma('Экспорт EXCEL', 'gh', () => A.excel());
  AdminSim.sahifa('klient', (A, bd) => {
    const { D } = A; const L = mijozlar(D);
    let q = A._klQ || '';
    const ruy = () => L.filter(m => !q || [m.fio, m.tel, m.karta].join(' ').toLowerCase().includes(q) || (raqamlar(q).length >= 3 && raqamlar(m.tel).includes(raqamlar(q))));
    // ustunlar — etalon a5-klientlar: № · Ф.И.О клиента · Номер телефона · Дата рождения · Пол · Скидочная карта · Тип · Процент скидки · Кредит лимит ·
    //   Рассрочка (День) · Дата создания · Кем создан · Дата изменения · Кем изменен; pastda soni va «Кредит лимит» yig'indisi
    const tb = A.jadval({ qatorlar: ruy(), jami: ['Кредит лимит'], onRow: m => klientForma(A, m), ustunlar: [
      { n: 'Ф.И.О клиента', k: m => A.esc(m.fio), w: 300 }, { n: 'Номер телефона', k: m => A.esc(telKor(m.tel)), w: 145 },
      { n: 'Дата рождения', k: m => m.tug ? A.sana(m.tug) : '', w: 145 }, { n: 'Пол', k: m => A.esc(jinsKor(m.jins)), w: 76 },
      { n: 'Скидочная карта', k: m => A.esc(m.karta || ''), w: 125 }, { n: 'Тип', k: m => m.karta ? 'Скидочная карта' : '', w: 120 },
      { n: 'Процент скидки', k: m => dot(m.skidka || 0) + '%', o: 'n', w: 105 }, { n: 'Кредит лимит', k: m => dot(m.limit || 0), o: 'n', w: 110 },
      { n: 'Рассрочка (День)', k: m => m.rassrochka || 0, o: 'n', w: 110 },
      { n: 'Дата создания', k: m => m.yaratildi ? A.sanaVaqt(m.yaratildi) : '', w: 130 }, { n: 'Кем создан', k: m => A.esc(m.kim || 'apteka'), w: 90 },
      { n: 'Дата изменения', k: m => m.ozg ? A.sanaVaqt(m.ozg) : '', w: 130 }, { n: 'Кем изменен', k: m => A.esc(m.ozgKim || 'apteka'), w: 90 }],
      ichki: (tr, m) => { tr.dataset.id = m.id; } });
    bd.appendChild(tb);
    const qd = A.qidiruv(v => { q = A._klQ = v; tb.qayta(ruy()); }); qd.querySelector('input').value = q;
    A.sarlavha('Клиенты', { qm: true, tugmalar: [A.tugma('Создать', '', () => klientForma(A, null)), qd, A.yangilaTugma(), A.filtrTugma(), eksport(A)] });
    A.kl = { jadval: tb, qator: id => tb.querySelector(`tbody tr[data-id="${id}"]`), yangi: () => klientForma(A, null), forma: null };
  });
  // «Клиент | Новый» — etalon a5-klient-novyj: Скидочная карта (+ kulrang ⚙ — raqam yaratish) · Ф.И.О клиента · ☑ Активный статус ·
  //   Дата рождения | Пол · Номер телефона | Процент скидки · Кредит лимит | Рассрочка (День) · «Сохранить» (markazda). «Редактировать» — o'sha shakl, «Активный статус» siz (klient-tahrir.jpg).
  const GEAR = '<svg viewBox="0 0 24 24" width="22" height="22" fill="#B8BEC6"><path d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z"/><circle fill="#fff" cx="12" cy="12" r="3.3"/></svg>';
  function klientForma(A, m) {
    const { D, h } = A; const t = h('div');
    const F = { karta: A.maydon('Скидочная карта', 'text', m ? m.karta : ''), fio: A.maydon('Ф.И.О клиента', 'text', m ? m.fio : ''),
      tug: A.maydon('Дата рождения', 'date', m ? m.tug || '' : ''), jins: A.maydon('Пол', 'select', m ? jinsKor(m.jins) : '', { variantlar: [['', ''], ['Мужчина', 'Мужчина'], ['Женщина', 'Женщина']] }),
      tel: A.maydon('Номер телефона', 'text', m ? telKor(m.tel) : ''), skidka: A.maydon('Процент скидки', 'text', m ? String(m.skidka || 0) : ''),
      limit: A.maydon('Кредит лимит', 'text', m ? String(m.limit || 0) : ''), ras: A.maydon('Рассрочка (День)', 'text', m ? String(m.rassrochka || 0) : '') };
    const gen = h('button', 'btn wh', GEAR); gen.title = 'Сгенерировать';
    gen.style.cssText = 'margin-left:8px;height:30px;width:34px;min-width:34px;padding:0;justify-content:center;background:#F1F2F4;border:none;box-shadow:none';
    gen.onclick = e => { e.preventDefault(); F.karta.inp.value = '27' + String(Date.now()).slice(-10).padStart(10, '0') + '1'; };
    const kr = h('div', null, null, 'display:flex;align-items:flex-end'); F.karta.style.flex = '1'; kr.append(F.karta, gen);
    const akt = A.belgi('Активный статус', m ? m.faol !== false : true); akt.style.cssText = 'display:block;margin:4px 0 12px';
    const g = (a, b) => { const r = h('div', 'row', null, 'display:flex;gap:16px'); a.style.flex = b.style.flex = '1'; r.append(a, b); return r; };
    // «Клиент | Редактировать» — haqiqiy 1.1.8 (14.12, etalon-1.1.8/klient-tahrir.jpg; faqat o'quvchi rejimi): «Активный статус» belgisi YO'Q (u faqat «Новый» da);
    //   karta raqami guruhlab («2 700 000 000 021»), o'ngida ✕ (tozalash); ⚙ (yaratish) xira. Validatsiya — Сохранить ichida (o'quvchi rejimi).
    const tahrir118 = !!m && AdminSim.talaba();
    if (tahrir118) {
      const kInp = F.karta.inp; const guruh = v => String(v || '').replace(/\D/g, '').replace(/(\d)(?=(\d{3})+$)/g, '$1 ');
      kInp.value = guruh(m.karta); kInp.addEventListener('focus', () => { kInp.value = kInp.value.replace(/\s/g, ''); }); kInp.addEventListener('blur', () => { kInp.value = guruh(kInp.value); });
      const x = h('span', null, '✕', 'position:absolute;right:8px;top:50%;transform:translateY(-50%);width:16px;height:16px;border-radius:50%;background:#1E6FD9;color:#fff;font-size:10px;display:grid;place-items:center;cursor:pointer');
      x.className = 'kl-tozala'; x.onclick = () => { kInp.value = ''; kInp.focus(); };
      const box = kInp.parentNode; if (getComputedStyle(box).position === 'static') box.style.position = 'relative'; box.appendChild(x);
      gen.onclick = e => e.preventDefault(); gen.style.opacity = '.6'; gen.style.cursor = 'default';
    }
    t.append(...[kr, F.fio].concat(tahrir118 ? [] : [akt]), g(F.tug, F.jins), g(F.tel, F.skidka), g(F.limit, F.ras));
    const md = A.modal('Клиент', t, { w: 560, tugmalar: [['Сохранить', '', () => {
      const tel = F.tel.inp.value.trim(), karta = tahrir118 ? F.karta.inp.value.replace(/\s/g, '') : F.karta.inp.value.trim();
      if (AdminSim.talaba()) {
        // haqiqiy 1.1.8 (14.12, etalon-1.1.8/klient-yangi-validatsiya-bosh.png, -ism.png): Сохранить bosilganda majburiy maydonlar qizil hoshiyada —
        //   Скидочная карта (ostida «мин. кол-во знач. 3»), Ф.И.О, Дата рождения, Пол, Номер телефона; Процент скидки / Кредит лимит / Рассрочка — majburiy emas; xabar (toast) yo'q.
        F.karta.xato(karta.length < 3 ? 'мин. кол-во знач. 3' : '');
        const hk = F.karta.querySelector('.hint'); if (hk) hk.style.paddingLeft = '10px'; gen.style.marginBottom = hk ? (hk.offsetHeight + 2) + 'px' : '';
        const bosh = [[F.fio, !F.fio.inp.value.trim()], [F.tug, !F.tug.inp.value], [F.jins, !F.jins.inp.value], [F.tel, !raqamlar(tel).length]];
        bosh.forEach(([f, b]) => f.classList.toggle('err', b));
        if (karta.length < 3 || bosh.some(x => x[1])) return false;
      } else if (!karta && raqamlar(tel).length < 9) { F.tel.xato('Укажите номер телефона или скидочную карту'); return false; }
      const sk = parseFloat(F.skidka.inp.value.replace(',', '.')) || 0; if (sk < 0 || sk > 100) { F.skidka.xato('0 – 100'); return false; }
      const L = mijozlar(D);
      const x = m || { id: 'c' + (L.reduce((n, c) => Math.max(n, parseInt(String(c.id).replace(/\D/g, ''), 10) || 0), 0) + 1), qarz: 0, tarix: [], yaratildi: vaqt(D), kim: D.foydalanuvchi };
      Object.assign(x, { karta, fio: F.fio.inp.value.trim(), faol: akt.inp.checked, tug: F.tug.inp.value, jins: F.jins.inp.value, tel, skidka: sk,
        limit: num(F.limit.inp.value), rassrochka: Math.round(num(F.ras.inp.value)), ozg: vaqt(D), ozgKim: D.foydalanuvchi });
      if (!m) L.push(x);
      A.saqla(); A.xabar('Успешно'); A.yangila();
    }]] });
    const sq = md.el.querySelector('.mf .btn'); if (sq) sq.style.cssText += ';width:300px;justify-content:center';
    if (AdminSim.talaba()) md.el.querySelectorAll('.fld input, .fld select').forEach(e => { e.style.backgroundColor = '#fff'; });   // asl: xato maydon foni oq, faqat hoshiya qizil
    md.el.querySelector('.mh span').innerHTML = `Клиент <small>| ${m ? 'Редактировать' : 'Новый'}</small>`;
    if (A.kl) A.kl.forma = Object.assign({ el: md.el, yop: md.yop, akt, gen }, F);
    return md;
  }
  // «Платежи» — etalon a5-klient-platezhi: mijozlarning kredit (qarz) to'lovlari. Manba — kassa «Денежные операции → Платежи по кредиту»,
  //   Admin'ga «Синхронизация» dan keyin keladi (D.kassaPul, tur 'kredit'). Bo'sh: «Отсутствуют данные» va «0 … 0» jami qatori.
  AdminSim.sahifa('klient-pl', (A, bd) => {
    const { D } = A; const L = mijozlar(D);
    const kl = id => L.find(c => c.id === id) || { fio: '', tel: '' };
    const hammasi = (D.kassaPul || []).filter(p => p.tur === 'kredit').map((p, i) => Object.assign({ nomer: i + 1 }, p));
    let q = '';
    const ruy = () => hammasi.filter(p => !q || [kl(p.klient).fio, kl(p.klient).tel, p.opis, p.vid].join(' ').toLowerCase().includes(q)).slice().reverse();
    const tb = A.jadval({ qatorlar: ruy(), jami: ['Сумма'], jamiBosh: true, ustunlar: [
      { n: 'Дата', k: p => A.sana(p.sana), w: 70 }, { n: 'Номер', k: p => p.nomer, o: 'n', w: 48 }, { n: 'Филиал', k: p => A.filNom(p.filial), w: 120 },
      { n: 'Клиент', k: p => A.esc(kl(p.klient).fio), w: 110 }, { n: 'Номер телефона', k: p => A.esc(telKor(kl(p.klient).tel)), w: 110 },
      { n: 'Сумма', k: p => dot(p.summa || 0), o: 'n', w: 120 }, { n: 'Тип оплаты', nh: 'Тип<br>оплаты', k: p => A.esc(p.vid || ''), w: 70 },
      { n: 'Описание', k: p => A.esc(p.opis || ''), w: 160 }, { n: 'Пользователь', k: p => A.esc(p.kim || ''), w: 100 },
      { n: 'Изменен', k: p => p.vaqt ? A.sanaVaqt(String(p.sana).slice(0, 10) + ' ' + p.vaqt) : A.sana(p.sana), w: 120 }] });   // filtr (Филиал · Клиент · Дата с | По · Только активные) — admin-118.js
    bd.appendChild(tb);
    A.sarlavha('Платежи', { tugmalar: [A.qidiruv(v => { q = v; tb.qayta(ruy()); }), A.yangilaTugma(), A.filtrTugma(), eksport(A)] });
  });
  // «Взаиморасчеты» — etalon a5-vzaimoraschety: Обновить · Фильтр · Экспорт EXCEL; yorliqlar «Должники кассиры» · «Задолженность кассиров по клиентам» · «Должники клиенты».
  //   «Должники кассиры» (asl): № · Кассир · Баланс · Дата последней покупки · Сумма последней покупки — hamma kassirlar, qarzsizlari 0; pastda soni va Баланс yig'indisi.
  //   Qarz — qarzga bergan kassir nomiga yoziladi (transkript 29:16–30:27). Hamma yorliqlarda «Сумма последнего платежа»; 2–3-yorliq ustunlari va
  //   «Должники клиенты» filtri (На дату · ☐ Только должники; filtrsiz — hamma mijozlar, qarzsizi 0) — haqiqiy Admin 14.12 (qoshimcha-2026-12-14.md).
  AdminSim.sahifa('klient-vz', (A, bd) => {
    const { D, h } = A; const L = mijozlar(D); const tab = A._klVz || 0; const K = D.kassa || {};
    const FS = A._klVzF || (A._klVzF = { sana: '', qarz: false });
    const filtr = () => { const t = h('div'); const s = A.maydon('На дату', 'date', FS.sana || D.bugun); const q = A.belgi('Только должники', FS.qarz); q.style.display = 'block'; q.style.marginTop = '8px'; t.append(s, q);
      const md = A.modal('Фильтр', t, { w: 420, keng: true, tugmalar: [['Сбросить', 'rd', () => { A._klVzF = { sana: '', qarz: false }; A.yangila(); }], ['Применить', '', () => { A._klVzF = { sana: s.inp.value, qarz: q.inp.checked }; A.yangila(); }]] });
      A.klVzFiltr = { el: md.el, sana: s, qarz: q, qol: () => [...md.el.querySelectorAll('.mf .btn')].pop().click() }; return md; };
    A.sarlavha('Взаиморасчеты', { tugmalar: [A.yangilaTugma(), tab === 2 ? A.filtrTugma(filtr) : A.filtrTugma(), eksport(A)] });
    const tabs = h('div', 'rm-t', ['Должники кассиры', 'Задолженность кассиров по клиентам', 'Должники клиенты'].map((x, i) => `<span class="${i === tab ? 'on' : ''}">${x}</span>`).join(''));
    tabs.style.cssText = 'position:absolute;left:8px;top:6px;right:8px'; [...tabs.children].forEach((s, i) => { s.onclick = () => { A._klVz = i; A.yangila(); }; });
    const kreditlar = (K.cheklar || []).filter(c => c.sinx && c.tolov && c.tolov.kredit > 0 && c.klient);
    const tolovlar = (D.kassaPul || []).filter(p => p.tur === 'kredit');
    const oxirgi = (f) => kreditlar.filter(f).sort((a, b) => (b.sana + b.vaqt).localeCompare(a.sana + a.vaqt))[0];
    const balans = (f, g) => tolovlar.filter(g).reduce((s, p) => s + (p.summa || 0), 0) - kreditlar.filter(f).reduce((s, c) => s + c.tolov.kredit, 0);
    const sanaS = c => c ? A.sana(c.sana) : '', summaS = c => c ? dot(c.tolov.kredit) : '';
    const BAL = { n: 'Баланс', k: z => dot(z.bal), o: 'n', w: 200, jm: r => dot(r.reduce((s, z) => s + z.bal, 0)) };
    const oxTolov = g => tolovlar.filter(g).sort((a, b) => (String(b.sana) + (b.vaqt || '')).localeCompare(String(a.sana) + (a.vaqt || '')))[0];
    const OX = [{ n: 'Дата последней покупки', k: z => sanaS(z.c), w: 170 }, { n: 'Сумма последней покупки', k: z => summaS(z.c), o: 'n', w: 170 }, { n: 'Сумма последнего платежа', k: z => z.p ? dot(z.p.summa || 0) : '', o: 'n', w: 170 }];
    const KL = [{ n: 'Кредит лимит', k: z => dot(z.m.limit || 0), o: 'n', w: 110 }, { n: 'Рассрочка (День)', k: z => z.m.rassrochka || 0, o: 'n', w: 110 }];
    const KARTA = { n: 'Скидочная карта', k: z => A.esc(z.m.karta || ''), w: 130 };
    let rows, ust;
    if (tab === 0) {
      const kassirlar = [...new Set((D.xodimlar || []).concat(kreditlar.map(c => c.kassir)))];
      rows = kassirlar.map(kas => ({ kas, bal: balans(c => c.kassir === kas, p => p.kim === kas), c: oxirgi(c => c.kassir === kas), p: oxTolov(p => p.kim === kas) }));
      ust = [{ n: 'Кассир', k: z => A.esc(z.kas), w: 137 }, BAL].concat(OX);
    } else if (tab === 1) {
      const juft = [...new Set(kreditlar.map(c => c.kassir + '|' + c.klient))].map(s => s.split('|'));
      rows = juft.map(([kas, id]) => ({ kas, m: L.find(x => x.id === id) || { fio: '', tel: '' }, bal: balans(c => c.kassir === kas && c.klient === id, p => p.kim === kas && p.klient === id), c: oxirgi(c => c.kassir === kas && c.klient === id), p: oxTolov(p => p.kim === kas && p.klient === id) }));
      ust = [{ n: 'Кассир', k: z => A.esc(z.kas), w: 137 }, { n: 'Клиент', k: z => A.esc(z.m.fio), w: 200 }, { n: 'Номер телефона', k: z => A.esc(telKor(z.m.tel)), w: 145 }, BAL].concat(KL, OX, [KARTA]);
    } else {   // mijozning qarzi D.klientlar[].qarz dan (kassa bilan umumiy yozuv); «На дату» — TAXMIN: joriy qoldiq (tarixiy qoldiq saqlanmaydi)
      rows = L.filter(m => m.faol !== false && (!FS.qarz || (m.qarz || 0) > 0)).map(m => ({ m, bal: -(m.qarz || 0), c: oxirgi(c => c.klient === m.id), p: oxTolov(p => p.klient === m.id) }));
      ust = [{ n: 'Клиент', k: z => A.esc(z.m.fio), w: 200 }, { n: 'Номер телефона', k: z => A.esc(telKor(z.m.tel)), w: 145 }, BAL].concat(KL, OX, [KARTA]);
    }
    const tb = A.jadval({ qatorlar: rows, ustunlar: ust, jami: ['Баланс'], jamiBosh: true }); tb.style.top = '44px'; bd.append(tabs, tb);
  });

  // ======================= ДОКУМЕНТЫ GPP (2.3) =======================
  // 1.1.9 (haqiqiy testabdullox, 21.12.2026): sarlavhada «Добавить» · «Обновить»; ro'yxat № · Дата создания · Название.
  //   «Добавить» → «Новый документ»: Тип документа (20 ta GPP shabloni), Название (turdan), Филиал ((ТТ)/(С)), turga qarab jadval qatorlari soni; «Сохранить».
  //   GPP muddati — «Управления → Пользователи» dagi «Срок действия сертификата GPP», ogohlantirish — «Уведомления».
  const GPP_TUR = [
    ['Qabul qilish, saqlash va realizatsiya', [['Журнал рецептов', 2]], 1],
    ['SIFAT BOYICHA QO’LLANMA', [['Информация о компании', ''], ['Номер лицензии', ''], ['Организационная структура предприятия', ''], ['Директор', '']], 1],
    ['Chetlanishlar va SARA', [['Журнал исключении', 1], ['Корректирующие и предупредительные действия', 1]], 1],
    ['Harorat, tozalik va zarakunandalarga qarshi kurash', [['Записи температуры, чистоты, вредителей и кварцевых ламп', 6]], 1],
    ['Hujjatlar', [], 1],
    ['Ta’minotchi va autsorserlarni baholash', [], 1],
    ['Shikoyatlar', [['Журнал жалоб', 1]], 1],
    ['Nomuvofiq mahsulot, qaytarish, muomaladan chaqirib olish va yo’q qilish', [['Журнал учета несоответствующей продукции', 1]], 1],
    ['Xodimlarni o’qitish va gigiena', [['Годовая программа обучения', 2], ['Отчет об обучении', 1], ['Отчет об обучении 2', 2]], 1],
    ['O’z-o’zini tekshirish', [['План самопроверки', 1]], 1],
    ['Sifat tizimini baholash va havflarni boshqarish', [['Оценка эффективности системы качества', 2], ['Отчет о плане действий по предотвращению рисков 1', 4], ['Отчет о плане действий по предотвращению рисков 2', 2]], 1],
    ['DORIXONA XONALARIGA BEGONA SHAXSLAR RUXSATSIZ KIRISHINING OLDINI OLISH BO’YICHA CHORA-TADBIRLARNI TASHKILLASHTIRISH', [['План корректирующих и предупреждающих действий', 3]], 2],
    ['DORI PRЕPARATLARI, TIBBIYOTDA QO‘LLANADIGAN BUYUMLARDAN OQILONA FOYDALANISH, SHU JUMLADAN SOG‘LOM TURMUSH TARZI VA KASALLIKLAR PROFILAKTIKASINI TARG‘IB QILISH BO‘YICHA CHORA- TADBIRLARNI TASHKILLASHTIRISH', [['Название компании', ''], ['Таблица', 1], ['Колонки таблицы', 1]], 2],
    ['DORI VOSITALARI, TIBBIY BUYUMLAR VA DORIXONA MAXSULOTLARINI XAVFSIZ SAQLASH', [['Записи форм и ссылающиеся документы', 1], ['Журнал учета просроченных препаратов', 8]], 2],
    ['DORI VOSITALARI, TIBBIYOTDA QO‘LLANADIGAN BUYUMLAR VA DORIXONA ASSORTIMЕNTI MAHSULOTLARINI RЕALIZATSIYA QILISH / TARQATISHNI TASHKILLASHTIRISH', [['Название аптеки', ''], ['Журнал записей с ошибками в рецептах', 1]], 2],
    ['HUJJATLAR VA YOZUVLARNI BOSHQARISH', [['График разработки и обновления документов', 3], ['Реестр копий', 1], ['Реестр копий 2', 3], ['Реестр документов', 2]], 2],
    ['LAVOZIM YOʻRIQNOMALARINI ISHLAB CHIQISH VA BOSHQARISH', [['Образец заголовка для руководства по позициям', 1], ['Образец заголовка для руководства по позициям 2', 1]], 2],
    ['NOMUVOFIQ MAHSULOTLARNI BOSHQARISH', [['Журнал несоответствующих записей о продукции', 5]], 2],
    ["O'Z-O'ZINI INSPEKSIYA QILISHNI TASHKILLASHTIRISH VA O'TKAZISH TARTIBI", [['График самообслуживания', 1], ['Самообслуживание', 3]], 2],
    ["QALBAKILASHTIRILGAN, SIFATSIZ, KONTRAFAKT DORIXONA ASSORTIMENTI MAHSULOTLARINING XARIDORGA TUSHISHIGA YO'L QO'YMASLIK BO'YICHA CHORALARNI TASHKILLASHTIRISH", [], 2],
  ];
  AdminSim.sahifa('gpp', (A, bd) => {
    const { D, h } = A; const L = () => D.gppHujjatlar || (D.gppHujjatlar = []);
    let tb;
    const yangi = () => {
      const t = h('div', 'gpp-f'); t.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px 24px';
      const turF = A.maydon('Тип документа', 'select', '0', { variantlar: GPP_TUR.map((x, i) => [String(i), x[0]]) }); turF.style.gridColumn = '1 / 3'; turF.inp.dataset.t = 'gpp-tur';
      const nomF = A.maydon('Название', 'text', GPP_TUR[0][0]); nomF.style.gridColumn = '1 / 3'; nomF.inp.dataset.t = 'gpp-nom';
      const filF = A.maydon('Филиал', 'select', '', { variantlar: [['', '']].concat(D.filiallar.slice().sort((a, b) => (a.tur === 'ТТ' ? 0 : 1) - (b.tur === 'ТТ' ? 0 : 1) || a.nom.localeCompare(b.nom, 'ru')).map(f => [f.id, `(${f.tur}) ${f.nom}`])) });
      filF.inp.dataset.t = 'gpp-fil';
      t.append(turF, nomF);
      let qism = [];
      const chiz = () => { qism.forEach(x => x.remove()); const [nom, mx, gr] = GPP_TUR[+turF.inp.value];
        const ozn = gr === 1 ? [['Ознакомился с документом', 5], ['Лист регистрации изменений', 4]] : [['Введение', 3]];
        const all = mx.concat(ozn).map(([l, v]) => { const f = A.maydon(typeof v === 'number' ? l + ' (кол-во строк в таблице)' : l, typeof v === 'number' ? 'number' : 'text', v, { n: typeof v === 'number' }); return f; });
        qism = [filF, ...all]; t.append(...qism); nomF.inp.value = nom; };
      turF.inp.onchange = chiz; chiz();
      const m = A.modal('Новый документ', t, { w: 700, keng: true, tugmalar: [['Сохранить', 'pr', () => {
        if (!filF.inp.value) { filF.xato('Выберите филиал'); return false; }
        L().push({ sana: D.bugun + ' ' + new Date().toTimeString().slice(0, 5), nom: nomF.inp.value.trim() || GPP_TUR[+turF.inp.value][0], fil: filF.inp.value }); A.saqla && A.saqla();
        A.xabar('Документ создан', 's'); tb.qayta(L().slice().reverse()); }]] });
      m.el.querySelector('.mf').style.cssText += ';justify-content:center'; m.el.querySelector('.mf .btn').style.cssText += ';flex:0 0 300px;background:#3B78DB;color:#fff';
    };
    A.sarlavha('Документы GPP', { tugmalar: [A.tugma('Добавить', '', yangi, true), A.yangilaTugma(() => tb.qayta(L().slice().reverse()))] });
    tb = A.jadval({ qatorlar: L().slice().reverse(), ustunlar: [{ n: 'Дата создания', k: x => A.sanaVaqt(x.sana), w: 130 }, { n: 'Название', k: x => A.esc(x.nom || '') }] });
    bd.appendChild(tb);
  });

  // ======================= ОПЛАТА ПОСТАВЩИКАМ =======================
  // to'lov yetkazib beruvchi balansiga yoziladi (p.tolov — «Взаиморасчеты» shuni ayiradi)
  AdminSim.sahifa('oplata', (A, bd) => {
    const { D, h } = A; const T = D.tolovlar || (D.tolovlar = []);
    let q = '';
    const ruy = () => T.filter(x => !q || (A.post(x.post).nom || '').toLowerCase().includes(q) || String(x.raqam).includes(q)).slice().reverse();
    const shNom = x => ((A.post(x.post).shartnomalar || []).find(s => s.id === x.shartnoma) || {}).nom || '';
    const tb = A.jadval({ jami: ['Сумма'], qatorlar: ruy(), onRow: x => forma(A, x, () => tb.qayta(ruy())), ustunlar: [
      { n: 'Номер', k: x => x.raqam, o: 'n', w: 70 }, { n: 'Дата', k: x => A.sana(x.sana), w: 90 }, { n: 'Поставщик', k: x => A.esc(A.post(x.post).nom || ''), w: 200 },
      { n: 'Договор', k: x => A.esc(shNom(x)), w: 150 }, { n: 'Сумма', k: x => dot(x.summa), o: 'n', w: 120 }, { n: 'Тип оплаты', k: x => A.esc(x.tur), w: 140 },
      { n: 'Описание', k: x => A.esc(x.izoh), w: 200 }, { n: 'Пользователь', k: x => A.esc(x.kim), w: 100 }, { n: 'Дата и время', k: x => A.sanaVaqt(x.vaqt), w: 130 },
      { n: 'Филиал', k: x => A.filNom(x.filial), w: 180 }] });
    bd.appendChild(tb);
    A.sarlavha('Оплата поставщикам', { tugmalar: [A.tugma('Создать', '', () => forma(A, null, () => tb.qayta(ruy())), true), A.yangilaTugma(), A.tugma('Экспорт EXCEL', 'gh', () => A.excel()), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
    A.oplata = { tb, yangi: () => forma(A, null, () => tb.qayta(ruy())) };
  });

  function forma(A, x, keyin) {
    const { D, h } = A; const t = h('div');
    const post = A.maydon('Поставщик', 'select', x ? x.post : '', { majburiy: true, variantlar: [['', '']].concat(D.postavshiklar.map(p => [p.id, p.nom])) });
    const sana = A.maydon('Дата', 'date', x ? x.sana : D.bugun, { majburiy: true });
    const shart = A.maydon('Договор', 'select', x ? x.shartnoma : '', { variantlar: [['', '']] });
    const sum = A.maydon('Сумма', 'number', x ? x.summa : '', { majburiy: true, n: true });
    const tur = A.maydon('Тип оплаты', 'select', x ? x.tur : 'Банковский перевод', { majburiy: true, variantlar: TOLOV_TURLARI.map(v => [v, v]) });
    const izoh = A.maydon('Описание', 'textarea', x ? x.izoh : '');
    const shartlar = () => { const v = shart.inp.value; shart.inp.innerHTML = ''; [['', '']].concat((A.post(post.inp.value).shartnomalar || []).map(s => [s.id, s.nom + (s.raqam ? ' (' + s.raqam + ')' : '')])).forEach(([id, n]) => { const o = h('option', null, A.esc(n)); o.value = id; shart.inp.appendChild(o); }); shart.inp.value = v; };
    post.inp.onchange = shartlar; shartlar(); if (x) shart.inp.value = x.shartnoma;
    t.append(post, sana, shart, sum, tur, izoh);
    const md = A.modal('Оплата' + (x ? ' | Редактировать' : ''), t, { w: 440, tugmalar: [['Сохранить', '', () => {
      post.xato(post.inp.value ? '' : 'Обязательное поле'); sum.xato(num(sum.inp.value) > 0 ? '' : 'Обязательное поле');
      if (!post.inp.value || !(num(sum.inp.value) > 0)) return false;
      const T = D.tolovlar || (D.tolovlar = []);
      const z = x || { raqam: (T.reduce((m, y) => Math.max(m, y.raqam), 0) || 0) + 1, kim: D.foydalanuvchi, filial: 'f0' };
      const eskiPost = x ? x.post : null, eskiSum = x ? x.summa : 0;
      Object.assign(z, { post: post.inp.value, sana: sana.inp.value, shartnoma: shart.inp.value, summa: num(sum.inp.value), tur: tur.inp.value, izoh: izoh.inp.value, vaqt: vaqt(D) });
      if (eskiPost) { const p0 = A.post(eskiPost); p0.tolov = (p0.tolov || 0) - eskiSum; }
      const p = A.post(z.post); p.tolov = (p.tolov || 0) + z.summa;
      if (!x) T.push(z);
      A.saqla(); A.xabar('Успешно'); keyin && keyin();
    }]] });
    A.oplataForma = { el: md.el, post, sana, shart, sum, tur, izoh };
    return md;
  }
})();
