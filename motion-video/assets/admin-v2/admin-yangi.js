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
  // ETALONSIZ (haqiqiy Admin'dan surat olinmagan). Manba — Otajon akaning «7. Касса тулик» videosi transkripti (15:51–17:07: «Клиенты» → «Клиенты» → «Создать» →
  //   «Клиент | Новый»: Скидочная карта (+ kod yaratish tugmasi), Ф.И.О клиента, Активный статус, Дата рождения, Пол, Номер телефона, Процент скидки, Кредит лимит,
  //   Рассрочка (День); 29:16–30:27: «Клиенты» → «Взаиморасчеты» yorliqlari «Должники кассиры», «Задолженность кассиров по клиентам», «Должники клиенты»).
  //   Ro'yxat ustunlari, tartibi, joylashuvi va «Взаиморасчеты» ustunlari — TAXMIN (shu nusxaning boshqa ro'yxatlari uslubida).
  // MA'LUMOT — kassa simulyatsiyasi bilan umumiy D.klientlar (oson-kassa-kurs/simulyatsiya/sim-ombor.js, kassa-sim.js):
  //   [{ id, fio, tel:'+998 90 123-45-67', karta, skidka:3 (%), limit:1000000 (so'm), qarz:0 (so'm, musbat — qarz), tarix:[matn],
  //      + shu sahifa qo'shadi: faol, tug:'YYYY-MM-DD', jins:'Мужской'|'Женский'|'', rassrochka (kun), yaratildi, kim, ozg, ozgKim }]
  //   Kreditli cheklar — D.kassa.cheklar (tolov.kredit, tolov.muddat, klient, kassir), qarz to'lovlari — D.kassa.pul (tur 'kredit', klient, kim, summa).
  AdminSim.talaba = AdminSim.talaba || (() => window.SIM_TALABA === true);
  function mijozlar(D) {
    if (Array.isArray(D.klientlar)) return D.klientlar;
    const k = AdminData.kunQosh, b = D.bugun;
    const M = (id, karta, fio, tel, tug, jins, skidka, limit, rassrochka, kun) => ({ id, fio, tel, karta, skidka, limit, qarz: 0, tarix: [], faol: true, tug, jins, rassrochka,
      yaratildi: k(b, kun) + ' 10:2' + id.slice(-1), kim: 'apteka', ozg: k(b, kun) + ' 10:2' + id.slice(-1), ozgKim: 'apteka' });
    D.klientlar = [M('c1', '2000000004567', 'Каримова Дилноза', '+998 90 123-45-67', '1986-04-12', 'Женский', 3, 1000000, 5, -64),
      M('c2', '2000000001234', 'Юсупов Азиз', '+998 93 555-12-34', '1979-09-30', 'Мужской', 5, 500000, 10, -120),
      M('c3', '2000000008899', 'Рахимова Малика', '+998 97 700-88-99', '1992-01-25', 'Женский', 2, 0, 0, -45)];
    return D.klientlar;
  }
  const raqamlar = s => String(s || '').replace(/\D/g, '');
  AdminSim.mijozlar = mijozlar;
  AdminSim.submenyu('klient', [['klient', 'Клиенты'], ['klient-vz', 'Взаиморасчеты']]);
  const SWI = on => `<span class="tg${on ? '' : ' off'}" style="cursor:pointer"></span>`;
  AdminSim.sahifa('klient', (A, bd) => {
    const { D } = A; const L = mijozlar(D);
    let q = A._klQ || '';
    const ruy = () => L.filter(m => !q || [m.fio, m.tel, m.karta].join(' ').toLowerCase().includes(q) || (raqamlar(q).length >= 3 && raqamlar(m.tel).includes(raqamlar(q))));
    const tb = A.jadval({ qatorlar: ruy(), onRow: m => klientForma(A, m), ustunlar: [
      { n: 'Скидочная карта', k: m => A.esc(m.karta || ''), w: 120 }, { n: 'Ф.И.О клиента', k: m => A.esc(m.fio), w: 210 }, { n: 'Номер телефона', k: m => A.esc(m.tel || ''), w: 140 },
      { n: 'Дата рождения', k: m => m.tug ? A.sana(m.tug) : '', w: 100 }, { n: 'Пол', k: m => A.esc(m.jins || ''), w: 80 },
      { n: 'Процент скидки', k: m => dot(m.skidka || 0), o: 'n', w: 100 }, { n: 'Кредит лимит', k: m => dot(m.limit || 0), o: 'n', w: 110 }, { n: 'Рассрочка (День)', k: m => m.rassrochka || 0, o: 'n', w: 100 },
      { n: 'Баланс', k: m => `<span style="color:${(m.qarz || 0) > 0 ? '#E31B23' : 'inherit'}">${dot(-(m.qarz || 0))}</span>`, o: 'n', w: 110 },
      { n: 'Дата создания', k: m => m.yaratildi ? A.sanaVaqt(m.yaratildi) : '', w: 130 }, { n: 'Кем создан', k: m => m.kim || 'apteka', w: 80 }, { n: 'Дата изменения', k: m => m.ozg ? A.sanaVaqt(m.ozg) : '', w: 130 }, { n: 'Кем изменен', k: m => m.ozgKim || 'apteka', w: 80 },
      { n: '', k: m => `<span style="display:inline-flex;gap:10px;align-items:center">${SWI(m.faol !== false)}${A.PEN}</span>`, w: 80 }],
      ichki: (tr, m) => { tr.dataset.id = m.id; const pen = tr.querySelector('.pen'); if (pen) pen.onclick = e => { e.stopPropagation(); klientForma(A, m); };
        tr.querySelector('.tg').onclick = e => { e.stopPropagation(); m.faol = m.faol === false; m.ozg = vaqt(D); m.ozgKim = D.foydalanuvchi; A.saqla(); tb.qayta(ruy()); A.xabar('Успешно'); }; } });
    bd.appendChild(tb);
    const qd = A.qidiruv(v => { q = A._klQ = v; tb.qayta(ruy()); }); qd.querySelector('input').value = q;
    A.sarlavha('Клиенты', { tugmalar: [A.tugma('Создать', '', () => klientForma(A, null)), A.yangilaTugma(), A.filtrTugma(), qd] });
    A.kl = { jadval: tb, qator: id => tb.querySelector(`tbody tr[data-id="${id}"]`), yangi: () => klientForma(A, null), forma: null };
  });
  // «Клиент | Новый» / «Клиент | Редактировать» — maydonlar transkriptdagi tartibda; ikki ustunli joylashuv — TAXMIN
  function klientForma(A, m) {
    const { D, h } = A; const t = h('div');
    const F = { karta: A.maydon('Скидочная карта', 'text', m ? m.karta : ''), fio: A.maydon('Ф.И.О клиента', 'text', m ? m.fio : ''),
      tug: A.maydon('Дата рождения', 'date', m ? m.tug || '' : ''), jins: A.maydon('Пол', 'select', m ? m.jins || '' : '', { variantlar: [['', ''], ['Мужской', 'Мужской'], ['Женский', 'Женский']] }),
      tel: A.maydon('Номер телефона', 'text', m ? m.tel : '+998 '), skidka: A.maydon('Процент скидки', 'text', m ? String(m.skidka || 0) : '0', { n: true }),
      limit: A.maydon('Кредит лимит', 'text', m ? String(m.limit || 0) : '0', { n: true }), ras: A.maydon('Рассрочка (День)', 'text', m ? String(m.rassrochka || 0) : '0', { n: true }) };
    // karta kodini yaratish tugmasi (transkript: «yonidagi tugma bilan karta kodini generatsiya qilish mumkin») — ko'rinishi TAXMIN
    const gen = h('button', 'btn wh', '⟳'); gen.title = 'Сгенерировать'; gen.style.cssText = 'margin-left:6px;height:30px;min-width:34px;justify-content:center';
    gen.onclick = e => { e.preventDefault(); F.karta.inp.value = '2' + String(Date.now()).slice(-11).padStart(11, '0') + '7'; };
    const kr = h('div', null, null, 'display:flex;align-items:flex-end'); F.karta.style.flex = '1'; kr.append(F.karta, gen);
    const akt = A.belgi('Активный статус', m ? m.faol !== false : true);
    const g = (a, b) => { const r = h('div', 'row', null, 'display:flex;gap:12px'); a.style.flex = b.style.flex = '1'; r.append(a, b); return r; };
    t.append(kr, F.fio, akt, g(F.tug, F.jins), F.tel, g(F.skidka, F.limit), F.ras);
    const md = A.modal('Клиент', t, { w: 560, keng: true, tugmalar: [['Сохранить', '', () => {
      const tel = F.tel.inp.value.trim(), karta = F.karta.inp.value.trim();
      if (!karta && raqamlar(tel).length < 9) { F.tel.xato('Укажите номер телефона или скидочную карту'); return false; }
      const sk = parseFloat(F.skidka.inp.value.replace(',', '.')) || 0; if (sk < 0 || sk > 100) { F.skidka.xato('0 – 100'); return false; }
      const L = mijozlar(D);
      const x = m || { id: 'c' + (L.reduce((n, c) => Math.max(n, parseInt(String(c.id).replace(/\D/g, ''), 10) || 0), 0) + 1), qarz: 0, tarix: [], yaratildi: vaqt(D), kim: D.foydalanuvchi };
      Object.assign(x, { karta, fio: F.fio.inp.value.trim(), faol: akt.inp.checked, tug: F.tug.inp.value, jins: F.jins.inp.value, tel, skidka: sk,
        limit: num(F.limit.inp.value), rassrochka: Math.round(num(F.ras.inp.value)), ozg: vaqt(D), ozgKim: D.foydalanuvchi });
      if (!m) L.push(x);
      A.saqla(); A.xabar('Успешно'); A.yangila();
    }]] });
    md.el.querySelector('.mh span').innerHTML = `Клиент <small>| ${m ? 'Редактировать' : 'Новый'}</small>`;
    if (A.kl) A.kl.forma = Object.assign({ el: md.el, yop: md.yop, akt, gen }, F);
    return md;
  }
  // «Взаиморасчеты» (mijozlar bilan): uch yorliq; qarz — qarzga bergan kassir nomiga yoziladi (transkript 29:16–30:27). Ustunlar — TAXMIN.
  //   Manba: D.kassa.cheklar (tolov.kredit > 0) va D.kassa.pul (tur 'kredit' — qarz to'lovi); «Должники клиенты» — D.klientlar[].qarz.
  AdminSim.sahifa('klient-vz', (A, bd) => {
    const { D, h } = A; const L = mijozlar(D); const tab = A._klVz || 0; const K = D.kassa || {};
    A.sarlavha('Взаиморасчеты', { tugmalar: [A.yangilaTugma(), A.filtrTugma(), A.qidiruv()] });
    const tabs = h('div', 'rm-t', ['Должники кассиры', 'Задолженность кассиров по клиентам', 'Должники клиенты'].map((x, i) => `<span class="${i === tab ? 'on' : ''}">${x}</span>`).join(''));
    tabs.style.cssText = 'position:absolute;left:8px;top:6px;right:8px'; [...tabs.children].forEach((s, i) => { s.onclick = () => { A._klVz = i; A.yangila(); }; });
    const kreditlar = (K.cheklar || []).filter(c => c.tolov && c.tolov.kredit > 0 && c.klient);
    const oxirgi = id => kreditlar.filter(c => c.klient === id).sort((a, b) => (b.sana + b.vaqt).localeCompare(a.sana + a.vaqt))[0];
    let rows, ust;
    if (tab === 2) { rows = L.filter(m => (m.qarz || 0) > 0); ust = [{ n: 'Ф.И.О клиента', k: m => A.esc(m.fio), w: 220 }, { n: 'Номер телефона', k: m => A.esc(m.tel || ''), w: 150 },
      { n: 'Баланс', k: m => dot(-m.qarz), o: 'n', w: 120 }, { n: 'Кредит лимит', k: m => dot(m.limit || 0), o: 'n', w: 120 },
      { n: 'Дата последней покупки', k: m => { const c = oxirgi(m.id); return c ? A.sana(c.sana) : ''; }, w: 140 }, { n: 'Сумма последней покупки', k: m => { const c = oxirgi(m.id); return c ? dot(c.tolov.kredit) : ''; }, o: 'n', w: 140 },
      { n: 'Срок оплаты', k: m => { const c = oxirgi(m.id); return c && c.tolov.muddat ? A.sana(c.tolov.muddat) : ''; }, w: 110 }]; }
    else {
      const ag = {}; const kalit = (kas, kl) => tab === 0 ? kas : kas + '|' + kl;
      kreditlar.forEach(c => { const z = ag[kalit(c.kassir, c.klient)] || (ag[kalit(c.kassir, c.klient)] = { kas: c.kassir, m: L.find(x => x.id === c.klient) || { fio: '', tel: '' }, qarz: 0, tol: 0, sana: '', summa: 0 });
        z.qarz += c.tolov.kredit; if (c.sana >= z.sana) { z.sana = c.sana; z.summa = c.tolov.kredit; } });
      (K.pul || []).filter(p => p.tur === 'kredit').forEach(p => { const z = ag[kalit(p.kim, p.klient)]; if (z) z.tol += p.summa || 0; });
      rows = Object.values(ag).map(z => Object.assign(z, { bal: z.tol - z.qarz })).filter(z => z.bal < 0);
      ust = [{ n: 'Кассир', k: z => A.esc(z.kas), w: 120 }].concat(tab === 1 ? [{ n: 'Ф.И.О клиента', k: z => A.esc(z.m.fio), w: 220 }, { n: 'Номер телефона', k: z => A.esc(z.m.tel || ''), w: 150 }] : [])
        .concat([{ n: 'Баланс', k: z => dot(z.bal), o: 'n', w: 120 }, { n: 'Дата последней покупки', k: z => z.sana ? A.sana(z.sana) : '', w: 140 }, { n: 'Сумма последней покупки', k: z => dot(z.summa), o: 'n', w: 140 }]);
    }
    const tb = A.jadval({ qatorlar: rows, ustunlar: ust }); tb.style.top = '44px'; bd.append(tabs, tb);
  });

  // ======================= ДОКУМЕНТЫ GPP (2.3) =======================
  // ETALONSIZ — butun sahifa TAXMIN (haqiqiy oynaning surati yo'q). Xodimlarning GPP sertifikati muddati: «Управления → Пользователи» dagi «Срок действия сертификата GPP»
  //   maydonidan o'qiladi (o'quvchi rejimida — yagona ro'yxat D.m5b.users, AdminSim.polzBaza); 30 kundan kam qolgani — qizil. Tahrirlash — «Пользователи» da.
  AdminSim.sahifa('gpp', (A, bd) => {
    const { D } = A;
    const L = (AdminSim.talaba() && AdminSim.polzBaza ? AdminSim.polzBaza(A).users : (D.foydalanuvchilar || (D.m5b && D.m5b.users) || [])).filter(u => u.faol !== false);
    const kun = u => u.gpp ? Math.round((new Date(u.gpp + 'T00:00:00') - new Date(D.bugun + 'T00:00:00')) / 864e5) : null;
    const holat = u => { const k = kun(u); return k == null ? 'Не указан' : k < 0 ? 'Истёк' : k <= 30 ? 'Истекает' : 'Действует'; };
    const rang = u => { const k = kun(u); return k != null && k <= 30 ? '#E31B23' : 'inherit'; };
    const rows = L.slice().sort((a, b) => (a.gpp || '9999').localeCompare(b.gpp || '9999'));
    A.sarlavha('Документы GPP', { tugmalar: [A.yangilaTugma(), A.qidiruv()] });
    bd.appendChild(A.jadval({ qatorlar: rows, ustunlar: [{ n: 'ФИО', k: u => A.esc(u.fio), w: 240 }, { n: 'Логин', k: u => A.esc(u.login), w: 100 }, { n: 'Номер телефона', k: u => A.esc(u.tel || ''), w: 150 },
      { n: 'Срок действия сертификата GPP', k: u => `<span style="color:${rang(u)}">${u.gpp ? A.sana(u.gpp) : ''}</span>`, w: 200 },
      { n: 'Осталось дней', k: u => kun(u) == null ? '' : `<span style="color:${rang(u)}">${kun(u)}</span>`, o: 'n', w: 110 }, { n: 'Статус', k: u => `<span style="color:${rang(u)}">${holat(u)}</span>`, w: 120 }],
      ichki: (tr, u) => { tr.dataset.login = u.login; } }));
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
    A.sarlavha('Оплата поставщикам', { tugmalar: [A.tugma('Создать', '', () => forma(A, null, () => tb.qayta(ruy())), true), A.yangilaTugma(), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w')), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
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
