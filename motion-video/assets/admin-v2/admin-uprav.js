// Admin simulyatsiyasi — «Управления»: «Склады» va «Торговые точки» (ro'yxat, lupa → «Торговая точка» oynasi «Показать остатки в поиске по филиалам»,
// qalamcha → «Склад/Торговая точка | Редактировать», «i» → «Доп. инфо», omborni faollashtirish/o'chirish). Qolgan bandlar — qisqa yozuv.
// Manba: oson-kassa-kurs/admin/qismlar/C.md → 4; ko'rinish — «19-20. Управления, Настройки пользователя» video kadrlari (00:10–02:40).
// Video skripti uchun:  A.och('sklady') / A.och('tochki');  A.uprav.lupa(i) — joriy ro'yxatdagi i-qator (0 dan) lupasi;
//   A.uprav.lupaOch(i) -> modal; A.uprav.belgi() — modal belgisi (input), A.uprav.belgiQoy(true|false), A.uprav.saqlaTugma(), A.uprav.saqla(), A.uprav.lupaYop()
(function () {
  const RQ = [['rasmiy', 'Официальное наименование'], ['manzil', 'Адрес'], ['tel', 'Номер телефона'], ['inn', 'ИНН'], ['okonx', 'ОКОНХ'], ['oked', 'ОКЕД'],
    ['qqsKod', 'Рег. код плательщика НДС'], ['rs', 'Р/С'], ['bank', 'Банк'], ['mfo', 'МФО'], ['bankManzil', 'Адрес банка']];
  const SINX = ['10:40', '10:31', '10:39', '10:28', '17:26']; // savdo nuqtalari oxirgi sinxronizatsiyasi (namuna)

  // eski saqlangan bazada yangi maydonlar bo'lmasligi mumkin — shu yerda to'ldiriladi
  function tayyorla(A) {
    A.D.filiallar.forEach((f, i) => {
      if (f.faol == null) f.faol = true;
      if (f.qidiruv == null) f.qidiruv = f.id !== 'f4'; // Аптека №3 — «Поиск по филиалам» da ko'rinmaydi (dars uchun)
      if (f.tur === 'ТТ') {
        if (f.sinx == null) f.sinx = AdminData.kunQosh(A.D.bugun, i === 4 ? -1 : 0) + ' ' + SINX[i % SINX.length];
        if (f.qqs0 == null) f.qqs0 = false;
        if (f.majMark == null) f.majMark = false;
      }
      if (!f.tarix) f.tarix = [];
    });
  }
  const tizimOmbori = f => f.id === 'f0' || f.id === 'f1' || !!f.tizim; // «Склад поступления», «Склад хранения» (va «Возврат от аптек») — nomi o'zgarmaydi (asl: readOnly), o'chirib bo'lmaydi
  // «Код» — domen#filial kodi (asl a5-tochki: «testabdullox#AAAAA», 5 belgi); domen o'ylab topilgan — dorixona.osonkassa.uz (5.2)
  const kod = f => 'dorixona#AP' + String(f.kod || '').slice(-3);

  // 5-modul (05.12): oynalar asl 1.1.7 o'lchamida (etalon a5-sklady, a5-sklad-yangi, a5-sklad-red-tizim, a5-sklad-lupa, a5-sklad-info,
  // a5-tochki, a5-tochka-red, a5-tochka-lupa, a5-tochka-info; o'lchamlar 2560 px oynada ×0,8). admin.css ga tegmaslik uchun uslub shu yerda.
  const CHK = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5' fill='none' stroke='%23fff' stroke-width='3'/%3E%3C/svg%3E\")";
  const CSS5 = `
.ad .md.ui5m .mh { height:46px; padding:9px 10px 0 19px; font-size:16px; color:rgba(0,0,0,.87); align-items:flex-start; }
.ad .md.ui5m .mh span:first-child { padding-top:5px; }
.ad .md.ui5m .mh small { font-size:12.8px; }
.ad .md.ui5m .mh .x { width:32px; height:29px; border:1px solid #676B92; border-radius:4px; }
.ad .md.ui5m .mb { padding:0 19px; }
.ad .md.ui5m .mf { padding:17px 19px 15px; justify-content:center; }
.ad .md.ui5m .mf .btn { width:240px; height:29px; font-size:11.2px; font-weight:500; background:#3873D3; border-color:#3873D3; justify-content:center; letter-spacing:.3px; }
.ad .ui5 .u5f input { display:block; width:100%; height:32px; box-sizing:border-box; border:1px solid rgba(0,0,0,.38); border-radius:4px; padding:0 10px; font:12.8px Roboto, 'Segoe UI', sans-serif; color:rgba(0,0,0,.87); background:#fff; outline:none; }
.ad .ui5 .u5f.u5fo input { border:2px solid #3873D3; padding:0 9px; }
.ad .ui5 .u5g { display:grid; grid-template-columns:1fr 1fr; column-gap:20px; }
.ad .ui5 .u5hr { border-top:1px solid rgba(0,0,0,.12); height:0; }
.ad .ui5 .chk { display:flex; align-items:center; gap:0; height:22px; margin:0; font-size:12.8px; color:rgba(0,0,0,.6); }
.ad .ui5 .chk input { appearance:none; -webkit-appearance:none; width:14px; height:14px; margin:0 13px 0 2.5px; border:2px solid rgba(0,0,0,.54); border-radius:2px; background:#fff; flex:none; }
.ad .ui5 .chk input:checked { background:#3873D3 ${CHK} center/12px no-repeat; border-color:#3873D3; }
/* «Склад | Новый/Редактировать» — yorliq maydon ustida */
.ad .ui5s { padding-top:0; }
.ad .ui5s .u5f label { display:block; height:14px; line-height:14px; margin:0 0 3px -9px; font-size:11.2px; color:rgba(0,0,0,.6); }
.ad .ui5s .u5f { margin-bottom:10px; }
.ad .ui5s .u5hr { margin:10px 0 9px; }
.ad .ui5s .chks { margin-top:10px; }
/* «Торговая точка | Редактировать» — yorliq maydon ichida (to'ldirilsa/faol bo'lsa chegaraga ko'tariladi) */
.ad .ui5t { padding-top:8px; }
.ad .ui5t .u5g { column-gap:6px; }
.ad .ui5t .u5f { position:relative; margin-bottom:6.5px; }
.ad .ui5t .u5f label { position:absolute; left:10px; top:8px; line-height:16px; font-size:12.8px; color:rgba(0,0,0,.6); pointer-events:none; white-space:nowrap; }
.ad .ui5t .u5f.u5v label, .ad .ui5t .u5f.u5fo label { top:-6px; left:8px; padding:0 3px; line-height:12px; font-size:9.6px; background:#fff; }
.ad .ui5t .u5f.u5fo label { color:#3873D3; }
.ad .ui5t .u5hr { margin:0.5px 0 7px; }
.ad .ui5t .chks { margin-top:4px; }
.ad .ui5t .chks .chk { height:22.3px; }
/* «Доп. инфо» (savdo nuqtasi) */
.ad .ui5i { padding:4px 10px 0; }
.ad .ui5i .u5f label { display:block; height:14px; line-height:14px; margin:0 0 3px; font-size:11.2px; color:rgba(0,0,0,.6); }
.ad .ui5i .u5f { margin-bottom:17px; }
.ad .ui5i .u5f.u5tok { position:relative; }
.ad .ui5i .u5f.u5tok input { border:2px solid #3873D3; padding-right:34px; }
.ad .ui5i .u5cp { position:absolute; right:10px; bottom:6px; width:19px; height:19px; }
.ad .ui5i .u5w { width:202px; }
.ad .md.ui5m .ui5j .tb { position:relative; inset:auto; height:238px; border:1px solid rgba(0,0,0,.12); }
.ad .md.ui5m .ui5j .tb .ft { display:none; }
.ad .md.ui5m .ui5j .tw { bottom:0; }
.ad .md.ui5m .ui5j th { white-space:nowrap; font-weight:700; height:20px; }
/* ro'yxat: saralangan ustun sarlavhasi qalin (asl a5-sklady) */
.ad .tb.ui-tb table.g th.u5b { font-weight:700; color:#111; }
`;
  function uslub(A) { const d = A.app.ownerDocument; if (d.getElementById('ui5-css')) return; const s = d.createElement('style'); s.id = 'ui5-css'; s.textContent = CSS5; d.head.appendChild(s); }
  const hozir = A => A.D.bugun + ' ' + new Date().toTimeString().slice(0, 5);

  const IKON = {
    lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="#4B5058" stroke-width="2.2" stroke-linecap="round"><circle cx="10" cy="10" r="6.2"/><path d="M14.6 14.6L20.5 20.5"/></svg>',
    info: '<b>i</b>',
    pen: '<svg viewBox="0 0 24 24" fill="#8A9099"><path d="M15.6 3.6a2.4 2.4 0 0 1 3.4 0l1.4 1.4a2.4 2.4 0 0 1 0 3.4L9.2 19.6 3.4 21l1.4-5.8z"/></svg>',
    yoq: '<svg viewBox="0 0 24 24" fill="none" stroke="#2C5BB8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="7" r="3.6"/><path d="M3 20.5c0-3.6 2.8-6 6.5-6.2M3 20.5h8.5M13.5 17.5l2.6 2.6 5-5.2"/></svg>',
    ochir: '<svg viewBox="0 0 24 24"><circle cx="10" cy="7" r="4" fill="#D9383C"/><path d="M2.5 21c0-4.2 3.3-7.2 7.5-7.2 1.2 0 2.3.2 3.3.7A6 6 0 0 0 12 21z" fill="#D9383C"/>'
      + '<circle cx="18" cy="18" r="4.4" fill="#fff" stroke="#D9383C" stroke-width="1.9"/><path d="M15 21l6-6" stroke="#D9383C" stroke-width="1.9"/></svg>',
  };
  const ikonlar = (f, ombor) => `<span class="ui-ik"><span class="ui-lupa">${IKON.lupa}</span><span class="ui-info">${IKON.info}</span><span class="ui-pen">${IKON.pen}</span>`
    + (ombor ? `<span class="ui-tg">${f.faol ? IKON.ochir : IKON.yoq}</span>` : '') + '</span>';

  // modal (sarlavhasi kattaroq — kadrlardagidek)
  function modal(A, tt, tana, w, saqla, ost, tugmaNom) {
    uslub(A);
    const m = A.modal(tt, tana, { w, tugmalar: saqla ? [[tugmaNom || 'Сохранить', 'ui-sq', saqla]] : null });
    m.el.classList.add('ui-md', 'ui5m');
    if (ost) { const s = m.el.querySelector('.mh span'); s.innerHTML = A.esc(tt) + ' <small>| ' + A.esc(ost) + '</small>'; }
    return m;
  }

  // lupa → «Торговая точка»: «Показать остатки в поиске по филиалам (<nom>)»
  function lupaOyna(A, f, keyin) {
    const b = A.belgi(`Показать остатки в поиске по филиалам (${f.nom})`, f.qidiruv);
    b.classList.add('ui-qb');
    const bw = A.h('div', 'ui5'); bw.style.padding = '12px 0 4px 10px'; bw.appendChild(b);
    const m = modal(A, 'Торговая точка', bw, 480, () => { f.qidiruv = b.inp.checked; A.saqla(); A.xabar('Успешно'); keyin && keyin(); });
    m.belgi = b.inp; m.saqlaTugma = m.el.querySelector('.mf .btn');
    A.uprav.modal = m;
    return m;
  }

  // qalamcha → «Склад | Редактировать» / «Торговая точка | Редактировать» (yangi ombor — «Склад | Новый»)
  // Asl 1.1.7 (a5-sklad-yangi, a5-sklad-red-tizim, a5-tochka-red): ombor — 480 px, yorliq maydon ustida; savdo nuqtasi — 560 px, yorliq maydon ichida,
  // «Наименование» yarim kenglikda. Tizim omborlarida nom maydoni faqat o'qish uchun (readOnly), lekin ko'rinishi oddiy.
  // Video uchun: A.uprav.forma = { el, nom, F: {rasmiy, manzil, tel, inn, ...}, B: {qqs0, avtoAkt, tekChiq, tekKir, majMark}, saqlaTugma, yop }
  function fld(A, k, l, v, ro) {
    const d = A.h('div', 'u5f' + (v ? ' u5v' : ''));
    d.innerHTML = `<label>${A.esc(l)}</label><input type="text">`;
    const i = d.querySelector('input'); i.value = v || ''; if (ro) i.readOnly = true;
    i.addEventListener('input', () => d.classList.toggle('u5v', !!i.value));
    d.inp = i; d.dataset.k = k;
    d.qiymat = s => { i.value = s; d.classList.toggle('u5v', !!s); };
    d.faol = v2 => d.classList.toggle('u5fo', v2 !== false);
    d.xato = m => { i.style.borderColor = m ? '#E53935' : ''; };
    return d;
  }
  function forma(A, f, ombor, keyin) {
    const { D, h } = A;
    const t = h('div', 'ui5 ' + (ombor ? 'ui5s' : 'ui5t'));
    const nom = fld(A, 'nom', 'Наименование', f ? f.nom : '', f && tizimOmbori(f));
    nom.faol();
    if (ombor) t.appendChild(nom); else { const r = h('div', 'u5g'); r.appendChild(nom); t.appendChild(r); }
    t.appendChild(h('div', 'u5hr'));
    const F = {}; const g = h('div', 'u5g');
    RQ.forEach(([k, l]) => { F[k] = fld(A, k, l, f && f.rek ? f.rek[k] : ''); g.appendChild(F[k]); });
    t.appendChild(g);
    const B = {}; const cw = h('div', 'chks'); t.appendChild(cw);
    const bel = (k, matn) => { B[k] = A.belgi(matn, f && f[k]); B[k].dataset.k = k; cw.appendChild(B[k]); };
    if (!ombor) { bel('qqs0', 'ставка НДС 0 при продаже'); bel('avtoAkt', 'Авто-активация документа входящих перемещений с основного склада'); }
    bel('tekChiq', 'Требуется проверка исходящего перемещения'); bel('tekKir', 'Требуется проверка входящего перемещения');
    if (!ombor) bel('majMark', 'Сделать обязательным сканирование кода маркировки при продаже');
    const m = modal(A, ombor ? 'Склад' : 'Торговая точка', t, ombor ? 480 : 560, () => {
      const n = nom.inp.value.trim();
      if (!n) { nom.xato('Обязательное поле'); return false; }
      let ob = f;
      if (!ob) {
        const i = D.filiallar.length;
        ob = { id: 'f' + i + '_' + Date.now() % 10000, nom: n, tur: 'С', kod: String(100200 + i), faol: true, qidiruv: false, tarix: [{ amal: 'Activated', izoh: '', sana: hozir(A), kim: D.foydalanuvchi }] };
        D.filiallar.push(ob);
      }
      if (!tizimOmbori(ob)) ob.nom = n;
      ob.rek = {}; RQ.forEach(([k]) => { ob.rek[k] = F[k].inp.value.trim(); });
      Object.keys(B).forEach(k => { ob[k] = B[k].inp.checked; });
      A.saqla(); A.xabar('Успешно'); keyin && keyin();
    }, f ? 'Редактировать' : 'Новый');
    const fm = { el: m.el, yop: m.yop, nom, F, B, saqlaTugma: m.el.querySelector('.mf .btn') };
    if (A.uprav) A.uprav.forma = fm;
    return fm;
  }

  // «i» → «Доп. инфо». Ombor: jadval (№, Действие, Примечание, Дата изменения, Кем изменен), 480 px (a5-sklad-info; tizim omborida — «Отсутствуют данные»).
  // Savdo nuqtasi (a5-tochka-info): Токен (nusxa belgisi bilan), Hardware ID, Дата синхронизации, Версия КАССы ПО в филиале, «Закрыть».
  // Token va Hardware ID — o'ylab topilgan (haqiqiy emas).
  const TOKEN = ['3f9c1a7e-52d4-4b8e-9a61-7c2e0d4b8f15', 'a2d74c09-1e8b-4f36-b5c2-90e1f7a4d3b8', '6b1e8f42-d9a0-47c5-8e13-2f5c7a9b0d64', 'c0e5a913-7b2f-4d81-a6e4-53b9f1c2d870'];
  const HWID = ['B4F2-91C7-D3AE-6F08-2214', '7C1D-E5A0-42B9-8F36-0917', 'E9A3-06BC-5D71-C248-3B60', '2F8E-B417-9C05-D6A3-7E21'];
  function info(A, f, ombor) {
    const { h } = A;
    if (ombor) {
      const t = h('div', 'ui5j');
      const qator = tizimOmbori(f) ? [] : (f.tarix || []);
      const tb = A.jadval({ ustunlar: [{ n: 'Действие', k: r => r.amal, w: 82 }, { n: 'Примечание', k: r => A.esc(r.izoh), w: 96 }, { n: 'Дата изменения', k: r => A.sanaVaqt(r.sana), w: 122 }, { n: 'Кем изменен', k: r => r.kim }], qatorlar: qator });
      tb.classList.add('ui-tb');
      t.appendChild(tb);
      const m = modal(A, 'Доп. инфо', t, 480);
      m.el.querySelector('.mb').style.paddingBottom = '16px';
      if (A.uprav) A.uprav.infoM = { el: m.el, yop: m.yop, jadval: tb };
      return m;
    }
    const n = Math.max(0, A.D.filiallar.filter(x => x.tur === 'ТТ').indexOf(f));
    const t = h('div', 'ui5 ui5i');
    const tok = fld(A, 'token', 'Токен', TOKEN[n % TOKEN.length], true); tok.classList.add('u5tok');
    tok.insertAdjacentHTML('beforeend', '<svg class="u5cp" viewBox="0 0 24 24" fill="#3873D3"><path d="M19 21H8V7h11m0-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2m-3-4H4a2 2 0 0 0-2 2v14h2V3h12V1z"/></svg>');
    const hw = fld(A, 'hw', 'Hardware ID', HWID[n % HWID.length], true); hw.classList.add('u5w');
    const g = h('div', 'u5g'); g.style.columnGap = '19px';
    const ds = fld(A, 'sinx', 'Дата синхронизации', f.sinx ? A.sanaVaqt(f.sinx) : '', true), vr = fld(A, 'ver', 'Версия КАССы ПО в филиале', '', true);
    g.append(ds, vr); t.append(tok, hw, g);
    const m = modal(A, 'Доп. инфо', t, 480, () => {}, null, 'Закрыть');
    m.el.querySelector('.mf').style.paddingTop = '0';
    if (A.uprav) A.uprav.infoM = { el: m.el, yop: m.yop, token: tok, hw, sinx: ds, ver: vr };
    return m;
  }

  // jadval: ikonlar ustuni (sinf ui-ik — kenglik CSS'da), «Наименование» sarlavhasida saralash belgisi ↑1
  function royxat(A, bd, ombor) {
    const { D } = A;
    tayyorla(A);
    const qatorlar = () => D.filiallar.filter(f => ombor ? f.tur === 'С' : f.tur === 'ТТ').slice().sort((a, b) => a.nom.localeCompare(b.nom, 'ru'));
    const yn = v => v ? 'Да' : 'Нет';
    const ust = ombor ? [
      { n: 'Статус', k: f => f.faol ? 'Активный' : 'Неактивный', w: 547 }, { n: 'Наименование', k: f => A.esc(f.nom), w: 240, o: 'u5b' }, { n: 'Дата синхронизации', k: () => '' },
      { n: '', k: f => ikonlar(f, true), o: 'ui-ikc' },
    ] : [
      { n: 'Статус', k: f => f.faol ? 'Активный' : 'Неактивный', w: 80 }, { n: 'Наименование', k: f => A.esc(f.nom), o: 'u5b' },   // asl 1.1.7 (a5-tochki): nom ustuni qolgan joyni egallaydi, belgilar o'ngda
      { n: 'Дата синхронизации', k: f => A.sanaVaqt(f.sinx), w: 106 }, { n: 'Код', k: f => A.esc(kod(f)), w: 125 },
      { n: 'ставка НДС 0 при продаже', k: f => yn(f.qqs0), w: 56, o: 'ui-c' }, { n: 'Авто-активация входящих перемещений', k: f => yn(f.avtoAkt), w: 82, o: 'ui-c' },
      { n: 'Обязательная маркировка', k: f => yn(f.majMark), w: 75, o: 'ui-c' }, { n: '', k: f => ikonlar(f, false), o: 'ui-ikc ui-ikc3' },
    ];
    const qayta = () => { tb.qayta(qatorlar()); bezak(); };
    uslub(A);
    const tb = A.jadval({ ustunlar: ust, qatorlar: qatorlar(), ichki: (tr, f, i) => {
      tr.dataset.i = i;
      tr.querySelector('.ui-lupa').onclick = () => lupaOyna(A, f, qayta);
      tr.querySelector('.ui-pen').onclick = () => forma(A, f, ombor, qayta);
      tr.querySelector('.ui-info').onclick = () => info(A, f, ombor);
      const tg = tr.querySelector('.ui-tg');
      if (tg) tg.onclick = () => {
        if (tizimOmbori(f)) return A.xabar('Основной склад нельзя деактивировать', 'e');
        const yangi = !f.faol;
        A.modal(yangi ? 'Активировать' : 'Деактивировать', `<div>${yangi ? 'Активировать' : 'Деактивировать'} склад «${A.esc(f.nom)}»?</div>`, { w: 360, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
          f.faol = yangi; f.tarix.push({ amal: yangi ? 'Activated' : 'Deactivated', izoh: '', sana: hozir(A), kim: D.foydalanuvchi }); A.saqla(); A.xabar('Успешно'); qayta();
        }]] });
      };
    } });
    tb.classList.add('ui-tb'); if (!ombor) tb.classList.add('ui-tt');
    const bezak = () => { const th = tb.querySelectorAll('thead th')[2]; if (th) th.insertAdjacentHTML('beforeend', '<span class="ui-sr">↑<sup>1</sup></span>'); };
    bezak();
    bd.appendChild(tb);
    const tug = [A.yangilaTugma(qayta)];
    if (ombor) tug.unshift(A.tugma('Создать', '', () => forma(A, null, true, qayta), true));
    A.sarlavha(ombor ? 'Склады' : 'Торговые точки', { tugmalar: tug });
    menyuPast(A);
  }

  // «Управления» — sahifa emas: A.och('uprav') faqat ichki menyuni ochadi (admin.js, asl «19-20» 00:10)
  AdminSim.sahifa('sklady', (A, bd) => { ulash(A); royxat(A, bd, true); });
  AdminSim.sahifa('tochki', (A, bd) => { ulash(A); royxat(A, bd, false); });
  // «Пользователи» (C.md → F; 02 «Уведомления» 04:16): ФИО, Логин, Номер телефона, Срок действия сертификата GPP, ... ; qalamcha → «Пользователь | Редактировать»
  // GPP muddati 30 kundan kam qolsa «Уведомления»da ogohlantirish chiqadi (gppXabar). Video uchun: A.polz.qator(login), A.polz.gpp(login), A.polz.qalam(login), A.polz.forma
  const TEL = { kassir: '+998 90 111 00 01', farm1: '+998 90 111 00 02', farm2: '+998 90 000 00 00' };
  const FIO = { apteka: 'Rahimova Dilnoza', kassir: 'Karimov Jasur', farm1: 'Toshmatova Malika', farm2: 'Yusupov Bekzod', farm3: 'Aliyeva Nodira' };
  function foydalanuvchilar(A) {
    const D = A.D;
    if (!D.foydalanuvchilar) D.foydalanuvchilar = D.xodimlar.filter(l => l !== 'farm3').map((l, i) => ({ login: l, fio: l, tel: TEL[l] || '', gpp: l === 'farm2' ? AdminData.kunQosh(D.bugun, 4) : (i > 1 ? AdminData.kunQosh(D.bugun, 120 + i * 37) : ''),
      faol: true, yaratildi: AdminData.kunQosh(D.bugun, -300 + i * 9) + ' 10:0' + i, kim: 'apteka', ozgartirildi: AdminData.kunQosh(D.bugun, -20 + i) + ' 15:1' + i }));
    return D.foydalanuvchilar;
  }
  function gppXabar(A) {
    const D = A.D; const L = foydalanuvchilar(A);
    D.bildirishnomalar = (D.bildirishnomalar || []).filter(b => !String(b.id).startsWith('gpp-'));
    L.filter(u => u.gpp).forEach(u => { const q = Math.round((new Date(u.gpp + 'T00:00:00') - new Date(D.bugun + 'T00:00:00')) / 864e5); if (q >= 0 && q <= 30)
      D.bildirishnomalar.unshift({ id: 'gpp-' + u.login, sarlavha: 'Срок действия сертификата GPP истекает', matn: 'У сотрудника ' + u.login + ' (' + (u.tel || '—') + ') осталось ' + q + ' дн. Дата окончания: ' + A.sana(u.gpp), sana: D.bugun, qizil: true }); });
    D.bildirishnomalar = D.bildirishnomalar.filter((b, i, a) => !(b.id === 'b1' && a.some(x => x.id === 'gpp-farm2')));
  }
  AdminSim.sahifa('polz', (A, bd) => {
    ulash(A); menyuPast(A);
    const L = foydalanuvchilar(A);
    const ust = [{ n: 'ФИО', k: u => A.esc(u.fio), w: 210 }, { n: 'Логин', k: u => A.esc(u.login), w: 110 }, { n: 'Номер телефона', k: u => A.esc(u.tel), w: 150, cls: () => 'pz-tel' },
      { n: 'Срок действия сертификата GPP', k: u => u.gpp ? A.sana(u.gpp) : '', w: 220, cls: () => 'pz-gpp' }, { n: 'Дата создания', k: u => A.sanaVaqt(u.yaratildi), w: 130 }, { n: 'Кем создан', k: u => u.kim, w: 90 },
      { n: 'Дата изменения', k: u => A.sanaVaqt(u.ozgartirildi), w: 130 }, { n: 'Кем изменен', k: u => u.kim, w: 90 }, { n: '', k: u => PZIK(u), w: 150 }];
    const tb = A.jadval({ ustunlar: ust, qatorlar: L.slice().sort((a, b) => a.login.localeCompare(b.login)), ichki: (tr, u) => { tr.dataset.login = u.login; tr.querySelector('.ui-pen').onclick = () => polzForma(A, u, () => A.och('polz', null, true)); } });
    tb.classList.add('ui-tb'); A.sarlavha('Пользователи', { tugmalar: [A.tugma('Создать', '', () => A.xabar("Yangi foydalanuvchi: simulyatsiyada yo'q", "w"), true), A.yangilaTugma(() => A.och('polz', null, true)), A.filtrTugma(), A.qidiruv()] });
    // «Логин» — qalin sarlavha, o'ngda saralash belgisi ↑1 (asl 03:20)
    const lth = tb.querySelectorAll('thead th')[2]; if (lth) { lth.style.fontWeight = '700'; lth.style.position = 'relative'; lth.insertAdjacentHTML('beforeend', '<span class="ui-sr">↑<sup>1</sup></span>'); }
    bd.appendChild(tb);
  });
  // «Пользователь (login)» oynasi — haqiqiy dasturdagidek (2. Уведомления 04:16 kadri): 2 ustunli forma, pastda «Распечатать штрих-код» va «Сохранить»
  // qator oxiri: tumbler + 4 belgi — foydalanuvchi, ruxsatlar, qalamcha, nusxa (asl «2. Уведомления» 03:20)
  const PZIK = u => '<span class="pz-ik"><span class="tg' + (u.faol === false ? ' off' : '') + '"></span>'
    + '<span title="Пользователь"><svg viewBox="0 0 24 24" fill="#8A9099"><circle cx="12" cy="6.5" r="3.6"/><path d="M5 21v-2.5a7 7 0 0 1 14 0V21z"/></svg></span>'
    + '<span title="Права"><svg viewBox="0 0 24 24" fill="#8A9099"><circle cx="14" cy="7" r="3.4"/><path d="M8 20a6 6 0 0 1 12 0z"/><circle cx="4.5" cy="13" r="1.8"/><path d="M6.2 13H10M2 18h6" stroke="#8A9099" stroke-width="1.6"/></svg></span>'
    + '<span class="ui-pen">' + IKON.pen + '</span>'
    + '<span title="Копировать"><svg viewBox="0 0 24 24" fill="none" stroke="#8A9099" stroke-width="1.8"><rect x="8" y="7" width="12" height="14" rx="1.5"/><path d="M5 17V4.5A1.5 1.5 0 0 1 6.5 3H15"/></svg></span></span>';
  function polzForma(A, u, keyin) {
    const { h } = A;
    const ov = h('div', 'ov'), md = h('div', 'md rm pz-md'); md.style.width = '600px';
    md.innerHTML = `<div class="rm-h"><span>Пользователь (${A.esc(u.login)})</span><span class="rm-x"><svg viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></span></div>
      <div class="pz-g">
        <div><label>Аватарка</label><div class="pz-av">Загрузить<br>аватарку</div></div>
        <div><label>ПИН-код</label><div class="pz-row"><input class="pz-in" value="1779259453" disabled><span class="pz-lk" style="display:grid;place-items:center"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"><path d="M18.5 9A7 7 0 1 0 19 14"/><path d="M19 4v5h-5"/><circle cx="12" cy="12" r="2.2" fill="#111" stroke="none"/></svg></span></div></div>
        <div><label>ФИО</label><input class="pz-in pz-fio" value="${A.esc(u.fio)}"></div>
        <div><label>Номер телефона</label><input class="pz-in pz-tel" value="${A.esc(u.tel || '')}"></div>
        <div><label>Максимальный процент скидки</label><input class="pz-in"></div>
        <div><label>Срок действия сертификата GPP</label><div class="pz-dw"><input class="pz-in pz-gpp" placeholder="дд.мм.гггг" value="${u.gpp ? A.sana(u.gpp) : ''}"><span class="pz-c"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#374151" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span></div></div>
        <div><label>Новый пароль</label><span class="pz-key">⚿</span></div>
        <div><label>Статус</label><label class="pz-chk"><input type="checkbox" ${u.faol ? 'checked' : ''}> Активный</label></div>
      </div>
      <div class="pz-ft"><button class="btn rm-yop">Распечатать штрих-код</button><button class="btn rm-yop pz-sq">Сохранить</button></div>`;
    ov.appendChild(md); A.app.appendChild(ov);
    const yop = () => ov.remove(); md.querySelector('.rm-x').onclick = yop;
    const tel = md.querySelector('.pz-tel'), gpp = md.querySelector('.pz-gpp'), sq = md.querySelector('.pz-sq');
    sq.onclick = () => { u.tel = tel.value; u.fio = md.querySelector('.pz-fio').value; u.ozgartirildi = hozir(A); A.saqla(); A.xabar('Успешно'); yop(); keyin && keyin(); };
    const m = { el: md, yop, tel, gpp, saqlaTugma: sq }; A.polz.forma = m; return m;
  }
  AdminSim.gppXabar = gppXabar;
  [['tipopl', 'Тип оплаты'], ['nastr', 'Настройки'], ['dmed', 'DMED']].forEach(([id, nom]) => AdminSim.sahifa(id, (A, bd) => {
    ulash(A); A.sarlavha(nom); menyuPast(A);
    bd.appendChild(A.h('div', 'nd', `<div style="text-align:center;line-height:1.7"><b style="color:#4B5563">${nom}</b><br>Bu oyna simulyatsiyada hali yo'q — kerak bo'lganda qo'shiladi.</div>`));
  }));

  // menyu pastga suriladi — «Управления» bandlari ko'rinsin (videodagidek)
  function menyuPast(A) { setTimeout(() => { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; }, 0); }

  // video skripti uchun API (A.uprav)
  function ulash(A) {
    if (!A.polz) {
    const pq = l => A.app.querySelector('.ui-tb tbody tr[data-login="' + l + '"]');
    A.polz = { forma: null, qator: pq, gpp: l => { const r = pq(l); return r && r.querySelector('.pz-gpp'); }, tel: l => { const r = pq(l); return r && r.querySelector('.pz-tel'); },
      qalam: l => { const r = pq(l); return r && r.querySelector('.ui-pen'); }, royxat: () => foydalanuvchilar(A) };
    }
    if (A.uprav) return;
    const qator = i => A.app.querySelectorAll('.ui-tb tbody tr')[i];
    const el = (i, s) => { const r = qator(i); return r ? r.querySelector(s) : null; };
    A.uprav = {
      modal: null,
      qator, lupa: i => el(i, '.ui-lupa'), qalam: i => el(i, '.ui-pen'), info: i => el(i, '.ui-info'), tugma: i => el(i, '.ui-tg'),
      // nom bo'yicha qator raqami: A.uprav.indeks('Аптека №3')
      indeks: nom => [...A.app.querySelectorAll('.ui-tb tbody tr')].findIndex(r => r.textContent.includes(nom)),
      lupaOch: i => { const e = el(i, '.ui-lupa'); if (e) e.click(); return A.uprav.modal; },
      belgi: () => A.uprav.modal && A.uprav.modal.belgi,
      belgiQoy: v => { const b = A.uprav.belgi(); if (b) b.checked = !!v; return b; },
      saqlaTugma: () => A.uprav.modal && A.uprav.modal.saqlaTugma,
      saqla: () => { const b = A.uprav.saqlaTugma(); if (b) b.click(); },
      lupaYop: () => { if (A.uprav.modal) A.uprav.modal.yop(); },
      // qalamcha / «i» oynalari (5-modul): A.uprav.formaOch(i) -> A.uprav.forma; A.uprav.infoOch(i) -> A.uprav.infoM; A.uprav.yangi() — «Склад | Новый»
      forma: null, infoM: null,
      formaOch: i => { const e = el(i, '.ui-pen'); if (e) e.click(); return A.uprav.forma; },
      infoOch: i => { const e = el(i, '.ui-info'); if (e) e.click(); return A.uprav.infoM; },
      yangi: () => { const b = [...A.app.querySelectorAll('.hd .btn')].find(x => x.textContent.trim() === 'Создать'); if (b) b.click(); return A.uprav.forma; },
      // sichqoncha ustida turganda chiqadigan izoh (asl: faollik belgisi ustida «Деактивация»): A.uprav.izoh(el, matn) / A.uprav.izoh(null)
      izoh: (e, matn) => { A.app.querySelectorAll('.u5tip').forEach(x => x.remove()); if (!e) return; const r0 = A.app.getBoundingClientRect(), r = e.getBoundingClientRect(), k = r0.width / A.app.offsetWidth || 1;
        const t = A.h('div', 'u5tip', A.esc(matn)); t.style.cssText = 'position:absolute;z-index:50;background:rgba(97,97,97,.92);color:#fff;font-size:11.2px;line-height:18px;padding:2px 8px;border-radius:3px;white-space:nowrap;pointer-events:none';
        A.app.appendChild(t); t.style.left = Math.min(A.app.offsetWidth - t.offsetWidth - 6, (r.left + r.width / 2 - r0.left) / k - t.offsetWidth / 2) + 'px'; t.style.top = ((r.bottom - r0.top) / k + 6) + 'px'; return t; },
      // kassadagi «Поиск по филиалам» da ko'rinadigan filiallar
      qidiruvda: () => { tayyorla(A); return A.D.filiallar.filter(f => f.faol && f.qidiruv); },
    };

  }
})();
