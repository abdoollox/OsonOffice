// Admin simulyatsiyasi — «Поступление» (kirim): ro'yxat, «Поступление | Новый», hujjat sahifasi, «Подбор товаров», mahsulot kiritish oynasi,
// faollashtirish/deaktivatsiya, kirimdan qayta baholash. Qoidalar: oson-kassa-kurs/admin/qismlar/A.md → 04.1, 04.2.
(function () {
  const MAMLAKAT = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Индия', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Индия',
    'Берлин-Хеми': 'Германия', 'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Словения', 'Санофи': 'Франция', 'Джонсон': 'Франция', 'Мерк': 'Германия', 'ГСК': 'Швейцария',
    'Ядран': 'Хорватия', 'Биотики': 'Россия', 'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };
  AdminSim.MAML = MAMLAKAT;   // v2: admin-invent2.js uchun
  const kol = q => q.qadoqSoni + q.dona / q.qadoqdagi;               // qadoqlarda
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };

  // hujjat summalari
  function summa(k) {
    let x = 0, c = 0, n = 0;
    k.qatorlar.forEach(q => { const kk = kol(q); x += q.xaridCheg * kk; c += q.chakana * kk; n += (q.xaridCheg - q.xaridCheg / (1 + q.qqs / 100)) * kk; });
    return { xarid: x, chakana: c, qqs: n, ustama: x ? (c / x - 1) * 100 : 0, soni: k.qatorlar.reduce((s, q) => s + kol(q), 0) };
  }
  const qizilMuddat = (A, s) => s && (new Date(s) - new Date(A.D.bugun)) / 864e5 < 90;
  // qizil kataklar (asl «4.1» 18:20–19:26): muddat yo'q yoki < 90 kun; chakana < kirim; chakana > referent. «!» nishoni — shunday qatorlar soni
  const qizilNarx = (A, q) => { const t = A.tovar(q.tovar); return !!((t.referent && q.chakana > t.referent) || q.chakana < q.xaridCheg); };
  const qizilSrok = (A, q) => !q.muddat || !!qizilMuddat(A, q.muddat);
  const kamchilik = (A, q) => qizilNarx(A, q) || qizilSrok(A, q);
  const SHAKL = nom => /капс/i.test(nom) ? 'капсулы' : /р-р|раствор|капли/i.test(nom) ? 'раствор' : /сироп/i.test(nom) ? 'сироп' : /мазь|крем|гель/i.test(nom) ? 'мазь' : /саше|пор/i.test(nom) ? 'порошок' : /п\/о|покр/i.test(nom) ? 'таблетки покрытые оболочкой' : 'таблетки';
  const EDIZM = t => t.qadoq >= 20 && t.qadoq % 10 === 0 ? `упаковка=${t.qadoq / 10} блистер * 10 шт (${/капс/i.test(t.nom) ? 'капсула' : 'таблетка'})` : `упаковка=${t.qadoq} шт`;
  const SH_MATN = s => `${s.nom} №${s.raqam} от ${s.sana}`;   // asl «4.1» 08:10: «Shartnoma №22 №1012562 от 2026-05-20»

  // modul uslublari (admin.css — M agentiniki; bu yerda faqat «kr-» sinflari)
  if (!document.getElementById('kr-css')) {
    const st = document.createElement('style'); st.id = 'kr-css';
    st.textContent = `
.ad .kr-dd { position:fixed; z-index:80; background:#fff; border-radius:4px; box-shadow:0 5px 18px rgba(0,0,0,.22); padding:6px 0; font-size:12.5px; color:#1F2937; }
.ad .kr-dd.kr-edm > div { height:34px; font-size:11.5px; padding:0 14px; color:#1F2937; cursor:pointer; } .ad .kr-dd.kr-edm > div:hover { background:#EEF1F5; }
.ad .kr-dd > div { height:30px; display:flex; align-items:center; padding:0 12px; white-space:nowrap; }
.ad .kr-dd > div.on { background:#E8F0FB; color:#2C5BB8; } .ad .kr-dd > div.hv { background:#EEF1F5; } .ad .kr-dd > div.em { color:#9AA3AF; justify-content:center; }
.ad .md.kn-md .fld.err select { background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 0h10L5 6z' fill='%23555'/%3E%3C/svg%3E") right 9px center/9px 6px no-repeat; }
.ad .fld select.kr-up { background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 6h10L5 0z' fill='%23555'/%3E%3C/svg%3E")!important; background-repeat:no-repeat!important; background-position:right 9px center!important; background-size:9px 6px!important; }
.ad .fld.err select.kr-up { background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 6h10L5 0z' fill='%23E31B23'/%3E%3C/svg%3E")!important; }
.ad .kr-dc table.g tbody tr.kr-ys td:not(.rbg), .ad .kr-et table.g tbody tr.kr-ys td:not(.rbg) { background:#EFF2D2; }
.ad .kr-dc table.g tbody tr.sel td:not(.rbg), .ad .kr-et table.g tbody tr.sel td:not(.rbg) { background:#E3EDFB; }
.ad table.g tr.jm td { font-weight:700; }
.ad .btn.kr-dk { background:#A8143A; width:270px!important; }
.ad .kr-xi { width:30px; height:30px; display:grid; place-items:center; border-left:1px solid #D5DAE1; cursor:pointer; }
.ad .kr-edoL { display:flex; align-items:center; gap:8px; height:40px; cursor:pointer; }
.ad .kr-edoL .edo-i { width:24px; height:26px; } .ad .kr-edoL b { display:block; font-weight:400; font-size:12.5px; color:#111827; } .ad .kr-edoL small { display:block; font-size:10.5px; color:#9AA3AF; }
.ad .kr-edoL .ic { margin-left:auto; display:flex; gap:10px; }
.ad .kr-tw i { background:none!important; width:20px!important; } .ad .kr-tw { color:#4B5563!important; white-space:nowrap; max-width:none!important; } .ad .kr-tw .kx { margin-left:14px; color:#9AA3AF; }
.ad .kr-et td input.ec { font-size:13.5px; }
.ad td input.ec.cur { background:#fff; color:#fff; border:1.5px solid #E31B23; }
.ad td:has(input.ec.cur) { background:#fff!important; }
/* «Уведомление об активации/деактивации» — etalon/postuplenie-aktivatsiya-oyna(-yaqin).jpg: MUI ⓘ (ErrorOutline), qalin sarlavha, och quti ichida faqat ☐ belgi,
   quti tashqarisida «Отправить документ в торговую точку *» + ▼ li ro'yxat, pastda ikkita keng chegarali tugma (butun kenglikda) */
.ad .md.og-wrap.og-akt { padding:50px 37px 28px; }
.ad .og-akt .og-i { width:66px; height:66px; border:none; border-radius:0; margin:0 auto 20px; }
.ad .og-akt .og-i svg { width:66px; height:66px; display:block; }
.ad .og-akt .og-t { font-size:22px; font-weight:700; color:#1A1A1A; margin-bottom:22px; letter-spacing:.1px; }
.ad .og-akt .kr-akq { text-align:left; }
.ad .og-akt .kr-akb { background:#F3F7FC; border:1px solid #DCE4EF; border-radius:6px; height:38px; padding:0 16px; display:flex; align-items:center; }
.ad .md.og-wrap.og-akt .mb .kr-akb .chk { justify-content:flex-start; margin:0; gap:10px; color:#2B2B2B; font-size:13px; }
.ad .og-akt .kr-akb .chk input { width:13px; height:13px; accent-color:#2C5BB8; }
.ad .og-akt .kr-akq .fld { margin:22px 0 0; }
.ad .og-akt .kr-akb + div:not(.fld) { margin-top:14px; } .ad .og-akt .kr-akb + div:not(.fld) + .fld { margin-top:8px; }   /* admin-edo: «У вас не проверены…» bloki */
.ad .og-akt .kr-akq .fld label { font-size:13.5px; color:#2B2B2B; margin-bottom:5px; }
.ad .og-akt .kr-akq .fld label b { color:#E31B23; }
.ad .og-akt .kr-akq .fld select { height:36px; border:1px solid #A3AAB4; border-radius:4px; padding:0 34px 0 12px; font-size:14px; color:#1A1A1A; appearance:none; -webkit-appearance:none;
  background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 0h10L5 5z' fill='%23666'/%3E%3C/svg%3E") right 14px center/10px 5px no-repeat; }
.ad .og-akt .og-f { gap:24px; margin-top:36px; justify-content:space-between; }
.ad .og-akt .og-f .btn { flex:1; width:auto; height:33px; font-size:13px; font-weight:400; letter-spacing:.3px; border-radius:3px; background:#fff; }
.ad .og-akt .btn.og-no { color:#2E9D52; border:1px solid #3DA95F; } .ad .og-akt .btn.og-ok { color:#E5484D; border:1px solid #EC6B6F; }
.ad .kr-ref { font-size:11.5px; color:#E31B23; margin-top:3px; text-align:left; }
.ad .kr-tf .plz { position:absolute; left:calc(115px + 1px); bottom:13px; width:6px; text-align:center; color:#9AA3AF; font-size:11px; }
.ad .soz .sr input[disabled] + span { color:#374151; } .ad .soz .sr input[disabled] { filter:grayscale(1); opacity:.55; }
.ad .soz-md .mb { max-height:560px; overflow-y:auto; }
.ad .soz .sr.sh { font-size:10.5px; color:#6B7280; }
.ad .soz-md .mf .btn.rd { background:#E5484D; }
`;
    document.head.appendChild(st);
  }

  // ochiladigan ro'yxat (asl MUI menyusi): AdminSim.ddOch(A, maydon, [[v, matn]], tanlangan, { ustida }) → menyu elementi
  //   ustida — «Тип поступления» kabi Select: tanlangan band maydon ustiga tushadi; aks holda maydon ostida (Autocomplete)
  AdminSim.ddOch = (A, fld, items, on, o = {}) => {
    AdminSim.ddYop(A);
    const inp = fld.inp || fld.querySelector('select,input') || fld, r = inp.getBoundingClientRect();
    const m = A.h('div', 'kr-dd');
    (items.length ? items : [['', 'Отсутствуют данные']]).forEach(([v, n]) => { const d = A.h('div', items.length ? (String(v) === String(on) ? 'on' : '') : 'em', A.esc(n)); d.dataset.v = v; m.appendChild(d); });
    A.app.appendChild(m);
    const w = Math.max(r.width, o.w || 0); m.style.minWidth = w + 'px'; m.style.left = r.left + 'px';
    const i = Math.max(0, items.findIndex(x => String(x[0]) === String(on)));
    m.style.top = (o.ustida ? r.top - 6 - i * 30 + (r.height - 30) / 2 : r.bottom + 2) + 'px';
    if (!o.ustida && inp.tagName === 'SELECT') inp.classList.add('kr-up');
    m.band = v => [...m.children].find(d => d.dataset.v === String(v));
    m.hv = v => { m.querySelectorAll('.hv').forEach(x => x.classList.remove('hv')); const b = m.band(v); if (b && !b.classList.contains('on')) b.classList.add('hv'); return b; };
    A.ddM = m;
    return m;
  };
  AdminSim.ddYop = A => { A.app.querySelectorAll('.kr-dd').forEach(x => x.remove()); A.app.querySelectorAll('select.kr-up').forEach(x => x.classList.remove('kr-up')); };
  // v2 (1.1.7): «Инструменты» — ochiluvchi ro'yxat: «Скидка», «Автозаполнение цены» (test baza 2026-11-28; ichki oynalar matni taxminiy)
  AdminSim.asbobMenyu = (A, k, btn) => {
    const { D, h } = A;
    A.app.querySelectorAll('.kr-edm').forEach(x => x.remove());
    const r = btn.getBoundingClientRect(), m = h('div', 'kr-dd kr-edm');
    const b1 = h('div', null, 'Скидка'), b2 = h('div', null, 'Автозаполнение цены');
    const qayta = q => { q.xaridCheg = Math.round(q.xaridQqs * (1 - (q.chegirma || 0) / 100) * 100) / 100; q.chakana = Math.round(q.xaridCheg * (1 + (q.ustama ?? k.ustama) / 100) / 100) * 100; };
    b1.onclick = e => { e.stopPropagation(); m.remove();
      const t = h('div'); const f = A.maydon('Скидка %', 'number', '', { n: true }); t.appendChild(f);
      A.modal('Скидка', t, { w: 340, keng: true, tugmalar: [['Применить', '', () => { const v = num(f.inp.value); if (!(v >= 0 && v < 100)) { f.xato('0–99'); return false; }
        k.qatorlar.forEach(q => { q.chegirma = v; qayta(q); }); A.saqla(); A.xabar('Успешно'); A.yangila(); }]] }); };
    b2.onclick = e => { e.stopPropagation(); m.remove(); let n = 0;
      k.qatorlar.forEach(q => { const old = D.kirimlar.filter(x => x !== k && x.holat === 'Активированный').flatMap(x => x.qatorlar.filter(y => y.tovar === q.tovar)).pop();
        if (old) { q.xaridQqs = old.xaridQqs; q.ustama = Math.round((old.chakana / old.xaridCheg - 1) * 10000) / 100; qayta(q); n++; } });
      A.saqla(); A.xabar(n ? 'Успешно' : 'Нет данных для автозаполнения', n ? '' : 'w'); A.yangila(); };
    m.append(b1, b2); A.app.appendChild(m);
    m.style.left = r.left + 'px'; m.style.top = (r.bottom + 2) + 'px'; m.style.minWidth = Math.max(r.width, 160) + 'px';
    const yop = e => { if (!m.contains(e.target) && e.target !== btn) { m.remove(); document.removeEventListener('mousedown', yop, true); } };
    setTimeout(() => document.addEventListener('mousedown', yop, true), 0);
    A.asbobMenyu = { el: m, b1, b2, yop: () => m.remove() };
    return A.asbobMenyu;
  };
  // «Импорт из EDO» — asl dasturda tugma ostida ochiladigan ro'yxat: FAKTURA.UZ, DIDOX.UZ (etalon/postuplenie-import-edo-menyu.jpg)
  AdminSim.edoMenyu = (A, k, btn) => {
    A.app.querySelectorAll('.kr-edm').forEach(x => x.remove());
    const r = btn.getBoundingClientRect(), m = A.h('div', 'kr-dd kr-edm');
    const kirish = op => { m.remove(); if (A.D.edoKirgan) return A.och('edoVhod', k.id); if (A.sahifaBor && A.sahifaBor('eriKirish')) return A.och('eriKirish', k.id + '|' + op); if (AdminSim.edoTanlov) AdminSim.edoTanlov(A, k); else A.och('edoVhod', k.id); };
    const b2 = A.h('div', null, 'FAKTURA.UZ'), b1 = A.h('div', null, 'DIDOX.UZ');
    b2.onclick = e => { e.stopPropagation(); kirish('Faktura.uz'); }; b1.onclick = e => { e.stopPropagation(); kirish('Didox'); };
    m.append(b2, b1); A.app.appendChild(m);
    m.style.left = r.left + 'px'; m.style.top = (r.bottom + 2) + 'px'; m.style.minWidth = Math.max(r.width, 120) + 'px';
    const yop = e => { if (!m.contains(e.target) && e.target !== btn) { m.remove(); document.removeEventListener('mousedown', yop, true); } };
    setTimeout(() => document.addEventListener('mousedown', yop, true), 0);
    A.edoMenyu = { el: m, b1, b2, yop: () => m.remove() };
    return A.edoMenyu;
  };
  // ogohlantirish xabari (asl «4.1» 28:43: sariq ⚠, «generalErrors - …», ✕)
  AdminSim.ogohXabar = (A, matn) => {
    A.xabar(matn, 'w'); const t = A.app.querySelector('.tst > div:last-child'); if (!t) return;
    t.classList.add('kr-tw'); const i = t.querySelector('i'); if (i) i.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="18"><path d="M12 2L1 21h22z" fill="#F5A524"/><path d="M12 9v5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.3" fill="#fff"/></svg>';
    t.insertAdjacentHTML('beforeend', '<span class="kx">✕</span>');
  };

  // ======================= RO'YXAT =======================
  AdminSim.sahifa('postuplenie', (A, bd, holat) => {
    const { D, h } = A;
    let q = '', tanl = null;
    const royxat = () => D.kirimlar.filter(k => (!holat || k.holat === holat) && (!q || String(k.raqam).includes(q) || A.post(k.post).nom?.toLowerCase().includes(q))).slice().reverse();
    const ust = [
      { n: 'Статус', k: k => k.holat === 'Активированный' ? '<span class="st ak"><i style="width:12px;height:12px"></i></span>' : '<span class="st ed"><i style="width:10px;height:12px;border-radius:2px"></i></span>', w: 40 },
      { n: 'ЭДО', k: k => k.edo ? '<span class="edo-i"></span>' : '', w: 36 },
      { n: 'Тип поступления', k: k => k.tur, w: 110 }, { n: 'Док. номер', k: k => k.raqam, o: 'n', w: 70 }, { n: 'Дата', k: k => A.sana(k.sana), w: 80 },
      { n: 'Поставщик', k: k => A.esc(A.post(k.post).nom || ''), w: 150 }, { n: 'Филиал', k: k => A.filial(k.filial).nom, w: 140 },
      { n: 'Сумма скидки', k: k => A.fmt(k.chegirma, 0), o: 'n', w: 90 }, { n: 'Сумма покупная', k: k => dot(summa(k).xarid), o: 'n', w: 110 },
      { n: 'Наценка', k: k => dot(summa(k).ustama) + '%', o: 'n', w: 70 }, { n: 'Сумма розничная', k: k => dot(summa(k).chakana), o: 'n', w: 110 },
      { n: 'Сумма НДС', k: k => dot(summa(k).qqs), o: 'n', w: 90 }, { n: 'Кол-во', k: k => k.qatorlar.length, o: 'n', w: 60 }, { n: 'Примечание', k: k => A.esc(k.izoh), w: 110 },
      { n: 'Дата фактуры', k: k => A.sana(k.fakturaSana), w: 90 }, { n: 'Номер фактуры', k: k => A.esc(k.fakturaRaqam), w: 90 },
      { n: 'Договор', k: k => A.esc((A.post(k.post).shartnomalar || []).find(s => s.id === k.shartnoma)?.raqam || ''), w: 80 },
      { n: 'Дата создания', k: k => A.sanaVaqt(k.yaratildi), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 70 }, { n: '', k: () => A.PEN, w: 30 },
    ];
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%');
    const past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const tb = A.jadval({ jami: true, ustunlar: ust, qatorlar: royxat(), tanlangan: k => k === tanl, onRow: (k) => { if (tanl === k) return A.och('kirim', k.id); tanl = k; tb.qayta(royxat()); pastChiz(); },
      ichki: (tr, k) => { tr.ondblclick = () => A.och('kirim', k.id); tr.querySelector('.pen').onclick = () => A.och('kirim', k.id); } });
    tepa.appendChild(tb);
    function pastChiz() {
      past.innerHTML = '<div style="position:absolute;left:6px;top:0;height:22px;font-weight:600;font-size:12px;padding:3px 8px;background:#fff;right:6px">⌄ В документе</div>';
      const k = tanl; if (!k) return;   // asl «4.1» 05:35: hujjat tanlanmaganda panel bo'sh
      const uu = qatorUstunlar(A, false, { akt: k.holat === 'Активированный', royxat: true }).filter(u => u.n);
      const t2 = A.jadval({ inset: '22px 6px 6px 6px', ustunlar: uu, qatorlar: k.qatorlar });
      jamiQosh(A, t2, uu, k, k.qatorlar);
      past.appendChild(t2);
    }
    pastChiz();
    // ro'yxat jami qatorida «Наценка» — o'rtacha foiz (asl «4.1» 28:43: 16,94%)
    const jmN = () => { const jm = tb.querySelector('tr.jm'); if (!jm) return; const i = ust.findIndex(u => u.n === 'Наценка') + 1; let x = 0, c = 0; royxat().forEach(k => { const s = summa(k); x += s.xarid; c += s.chakana; }); if (jm.children[i]) jm.children[i].textContent = dot(x ? (c / x - 1) * 100 : 0) + '%'; };
    const q0 = tb.qayta; tb.qayta = r => { q0(r); jmN(); }; jmN();
    A.sarlavha('Поступление', { qm: true, tugmalar: [A.tugma('Создать', '', () => yangiKirim(A), true), A.yangilaTugma(), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w')), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(royxat()); })] });
  });

  // hujjat jadvali ustunlari (asl «4.2» 02:24 «Настройки таблицы» tartibi). o.akt — faollashtirilgan: qizil kataklar yo'q, «Реф. цена»/«Дата реф. цен» yo'q (asl 27:51)
  function qatorUstunlar(A, xom, o = {}) {
    const L0 = qatorUstunlar0(A);
    if (o.akt) L0.forEach(u => { if (u.cls) u.cls = () => ''; });
    const L = o.akt ? L0.filter(u => u.n !== 'Реф. цена' && u.n !== 'Дата реф. цен') : L0;
    if (xom) return L;
    const S = A.D.jadSoz; if (!S) return L;
    const t = S.tartib || L.map(u => u.key);
    return L.filter(u => !u.n).concat(t.map(k => L.find(u => u.key === k)).filter(u => u && u.n && !(S.yashirin || []).includes(u.key)));
  }
  // jami qatori (asl «4.1» 18:26: soni, 2-«Кол-во», «Наценка» %, «Сумма НДС», «Сумма покупная», «Сумма розничная»; bo'sh hujjatda — 0)
  function jamiQosh(A, tb, ust, k, qatorlar) {
    const chiz = qs => {
      const tbody = tb.querySelector('tbody'); if (!tbody) return; tbody.querySelectorAll('tr.jm').forEach(x => x.remove());
      const S = summa({ qatorlar: qs }); const kolI = ust.map((u, i) => u.n === 'Кол-во' ? i : -1).filter(i => i >= 0)[1];
      const v = (u, i) => u.n === 'Кол-во' && i === kolI ? A.fmtq(S.soni) : u.n === 'Наценка' ? dot(S.ustama) + '%' : u.n === 'Сумма НДС' ? dot(S.qqs) : u.n === 'Сумма покупная' ? dot(S.xarid) : u.n === 'Сумма розничная' ? dot(S.chakana) : '';
      const tr = A.h('tr', 'jm'); tr.innerHTML = '<td class="n">' + qs.length + '</td>' + ust.map((u, i) => `<td class="n">${v(u, i)}</td>`).join('');
      const nTd = tbody.querySelector('tr').children.length; while (tr.children.length < nTd) tr.appendChild(A.h('td'));
      tbody.appendChild(tr);
    };
    const q0 = tb.qayta; tb.qayta = qs => { q0(qs); chiz(qs); }; chiz(qatorlar);
    // jadval ustunlari siqilmasin: «Срок годн.» gacha kadrda, qolganlari o'ngda gorizontal aylantirish bilan (asl 18:26)
    const tbl = tb.querySelector('table'); if (tbl) tbl.style.minWidth = (26 + ust.reduce((a, u) => a + (u.w || 60), 0)) + 'px';
  }
  function qatorUstunlar0(A) {
    const L = [
      { n: '', nh: '<span class="kr-cb"></span>', k: () => '<span class="kr-cb"></span>', w: 24 }, { n: 'Oson ID', k: q => 120000 + parseInt(q.tovar.slice(1)) * 37, o: 'n', w: 58 },
      { n: 'Наименование', k: q => A.esc(A.tovar(q.tovar).nom), w: 210 }, { n: 'Производитель', k: q => A.esc(A.tovar(q.tovar).ich), w: 110 },
      { n: 'Страна', k: q => MAMLAKAT[A.tovar(q.tovar).ich] || '', w: 80 },
      { n: 'Кол-во', k: q => (q.qadoqSoni ? q.qadoqSoni + ' уп' : '') + (q.dona ? ' ' + q.dona + ' шт' : ''), o: 'n', w: 56 }, { n: 'Кол-во', k: q => A.fmtq(kol(q)), o: 'n', w: 44 },
      { n: 'Покупная цена (без скидки)', k: q => dot(q.xaridQqs), o: 'n', w: 86 }, { n: 'Скидка %', k: q => (q.chegirma || 0) + '%', o: 'n', w: 56 },
      { n: 'Покупная цена', k: q => dot(q.xaridCheg), o: 'n', w: 80 }, { n: 'Наценка', k: q => dot((q.chakana / q.xaridCheg - 1) * 100) + '%', o: 'n', w: 64 },
      { n: 'Розничная цена', k: q => dot(q.chakana), o: 'n', w: 84, cls: q => { const t = A.tovar(q.tovar); return (t.referent && q.chakana > t.referent) || q.chakana < q.xaridCheg ? 'rbg' : ''; } },
      { n: 'Цена за шт.', k: q => dot(q.chakana / q.qadoqdagi), o: 'n', w: 74 }, { n: 'Реф. цена', k: q => A.tovar(q.tovar).referent ? dot(A.tovar(q.tovar).referent) : '', o: 'n', w: 72 }, { n: 'Дата реф. цен', k: q => A.tovar(q.tovar).referent ? A.sana(A.D.bugun) : '', w: 86 },
      { n: 'Сумма НДС', k: q => dot((q.xaridCheg - q.xaridCheg / (1 + q.qqs / 100)) * kol(q)), o: 'n', w: 86 }, { n: 'ставка НДС', k: q => q.qqs, o: 'n', w: 46 },
      { n: 'Серия', k: q => A.esc(q.seriya), w: 76 }, { n: 'Срок годн.', k: q => A.sana(q.muddat), w: 92, cls: q => qizilSrok(A, q) ? 'rbg' : '' },
      { n: 'Форма выпуска', k: q => SHAKL(A.tovar(q.tovar).nom), w: 110 }, { n: 'Сумма покупная', k: q => dot(q.xaridCheg * kol(q)), o: 'n', w: 100 },
      { n: 'Сумма розничная', k: q => dot(q.chakana * kol(q)), o: 'n', w: 100 }, { n: 'Условия хранения', k: () => '', w: 110 }, { n: 'Дата создания', k: () => '', w: 110 },
      { n: 'Кем создан', k: () => 'apteka', w: 80 }, { n: 'Дата изменения', k: () => '', w: 110 }, { n: 'Кем изменен', k: () => '', w: 80 }, { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 90 },
    ];
    L.forEach(u => { if (u.n === 'Розничная цена') u.cls = q => qizilNarx(A, q) ? 'rbg' : ''; });
    L.forEach((u, i) => { u.key = u.n + '#' + i; });
    return L;
  }
  // «Настройки таблицы» / «Настройки карточки»: belgi, ↑↓, sudrash; «Сбросить», «Применить»
  function sozlamaOyna(A, tt, items, qoll, tozala) {
    const { h } = A; const t = h('div', 'soz');
    // asl «4.2» 01:28, 02:24: sarlavha qatori «Столбец», o'zgarmas bandlar (№, Селект бокс / ЭДО, Маркировка, Статус) — kulrang belgi
    const ro = it => { const r = h('div', 'sr' + (it.fix ? ' fx' : ''), `<label class="chk"><input type="checkbox"${it.on || it.fix ? ' checked' : ''}${it.fix ? ' disabled' : ''}><span>${A.esc(it.nom)}</span></label><i>⌃</i><i>⌄</i><b>✥</b>`); r.dataset.k = it.key; return r; };
    t.innerHTML = '<div class="sr sh"><label class="chk"><input type="checkbox" checked><span>Столбец</span></label></div>';
    const rows = {}; items.forEach(it => { const r = ro(it); rows[it.key] = r; t.appendChild(r); });
    t.querySelectorAll('.sr:not(.sh):not(.fx)').forEach(r => { const [up, dn] = r.querySelectorAll('i'); up.onclick = () => { const p = r.previousElementSibling; if (p && !p.classList.contains('sh') && !p.classList.contains('fx')) r.parentNode.insertBefore(r, p); }; dn.onclick = () => { if (r.nextElementSibling) r.parentNode.insertBefore(r.nextElementSibling, r); }; });
    const holat = () => [...t.querySelectorAll('.sr:not(.sh):not(.fx)')].map(r => ({ key: r.dataset.k, on: r.querySelector('input').checked }));
    const md = A.modal(tt, t, { w: 376, tugmalar: [['Сбросить', 'rd', () => { tozala(); A.yangila(); }], ['Применить', '', () => { qoll(holat()); A.yangila(); }]] });
    md.el.classList.add('soz-md');
    A.sozOyna = { el: md.el, rows, holat, t };
    return md;
  }
  const GEAR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#6B7280" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  const XLS = '<svg viewBox="0 0 24 24" width="16" height="16"><rect x="2" y="2" width="20" height="20" rx="3" fill="#1E7145"/><path d="M8 7l8 10M16 7L8 17" stroke="#fff" stroke-width="2.4"/></svg>';
  const DOCI = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 2h10l4 4v16H5z" fill="#4B5563"/><path d="M8 13h8M12 9v8" stroke="#fff" stroke-width="2"/></svg>';
  const PRINT = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>';
  const CHEVB = '<svg viewBox="0 0 24 24" width="14" height="14"><rect x="2" y="2" width="20" height="20" rx="4" fill="#fff"/><path d="M10 7l5 5-5 5" stroke="#1F2937" stroke-width="2.6" fill="none"/></svg>';
  function jadSozOyna(A) {
    const D = A.D; const L = qatorUstunlar(A, true); const S = D.jadSoz || {};
    const tartib = (S.tartib || L.map(u => u.key)).map(k => L.find(u => u.key === k)).filter(Boolean);
    sozlamaOyna(A, 'Настройки таблицы', [{ key: '№', nom: '№', fix: true }, { key: 'sb', nom: 'Селект бокс', fix: true }].concat(tartib.filter(u => u.n).map(u => ({ key: u.key, nom: u.n, on: !(S.yashirin || []).includes(u.key) }))),
      h => { D.jadSoz = { tartib: h.map(x => x.key), yashirin: h.filter(x => !x.on).map(x => x.key) }; A.saqla(); }, () => { D.jadSoz = null; A.saqla(); });
  }
  const KARTA = ['ЭДО', 'Маркировка', 'Статус', 'Тип поступления', 'Дата / Док. номер', 'Филиал', 'Наценка', 'Поставщик', 'Дата факт. / Номер факт.', 'Договор', 'Номер договора', 'Кол-во позиций', 'Сумма покупная', 'Сумма розничная', 'Сумма НДС', 'Сумма скидки', 'Примечание', 'Получено в торговой точке', 'Кем создан', 'Кем изменен'];
  const KARTA_FIX = ['ЭДО', 'Маркировка', 'Статус'];
  function kartaSozOyna(A) {
    const D = A.D; const S = D.kartaSoz || {};
    sozlamaOyna(A, 'Настройки карточки', KARTA.map(n => ({ key: n, nom: n, fix: KARTA_FIX.includes(n), on: !(S.yashirin || []).includes(n) })),
      h => { D.kartaSoz = { yashirin: h.filter(x => !x.on).map(x => x.key) }; A.saqla(); }, () => { D.kartaSoz = null; A.saqla(); });
  }
  // «Поступление | Редактировать» — hujjat sarlavhasi
  function sarlavhaTahrir(A, k) {
    const { D, h } = A; const t = h('div');
    const sana = A.maydon('Дата', 'date', k.sana), ust = A.maydon('Наценка', 'number', k.ustama, { n: true }), skd = A.maydon('Сумма скидки', 'number', k.chegirma, { n: true });
    const r0 = h('div', 'row'); r0.append(sana, ust); const r1 = h('div', 'row'); r1.append(skd, h('div')); t.append(r0, r1);
    const nak = h('div', null, null, 'border-top:1px solid #E3E7EC;padding-top:4px'); nak.appendChild(h('div', null, 'Накладная', 'font-weight:600;margin:6px 0 8px'));
    const post = A.maydon('Поставщик', 'select', k.post, { variantlar: [['', '']].concat(D.postavshiklar.filter(x => x.faol).map(x => [x.id, x.nom])) });
    const fr = A.maydon('Номер фактуры', 'text', k.fakturaRaqam), fs = A.maydon('Дата фактуры', 'date', k.fakturaSana);
    const r2 = h('div', 'row'); r2.append(fr, fs);
    const sh = (A.post(k.post).shartnomalar || []);
    const shart = A.maydon('Номер договора', 'select', k.shartnoma, { variantlar: [['', '']].concat(sh.map(x => [x.id, SH_MATN(x)])) });
    const r3 = h('div', 'row'); r3.append(shart, h('div'));
    nak.append(post, r2, r3); t.append(nak, A.maydon('Примечание', 'text', k.izoh || ''));
    const md = A.modal('Поступление | Редактировать', t, { w: 470, tugmalar: [['Сохранить', '', () => {
      Object.assign(k, { sana: sana.inp.value, ustama: num(ust.inp.value), chegirma: num(skd.inp.value), post: post.inp.value, fakturaRaqam: fr.inp.value, fakturaSana: fs.inp.value, shartnoma: shart.inp.value });
      A.saqla(); A.xabar('Успешно'); A.yangila();
    }]] });
    md.el.classList.add('pf-md', 'kn-md'); md.el.querySelector('.mh span').innerHTML = 'Поступление <small>| Редактировать</small>';
    post.classList.add('plus'); post.appendChild(h('span', 'pl', '+'));
    A.sarForma = { el: md.el, sana, ust, skd, post, fr, fs, shart };
  }

  // ======================= YANGI KIRIM =======================
  function yangiKirim(A) {
    const { D, h } = A;
    const t = h('div');
    const turM = A.maydon('Тип поступления', 'select', 'Приход', { variantlar: [['Оприходование', 'Оприходование'], ['Приход', 'Приход']] });   // asl 06:00 tartibi
    // «Наценка»: «4.1» 06:40 — bo'sh, qizil ramka; «4.2» 03:16 — standart ustama (15) yozilgan. D.kirimUstama berilsa — shu qiymat
    const sana = A.maydon('Дата', 'date', D.bugun), ust = A.maydon('Наценка', 'number', D.kirimUstama ?? '', { n: true }), skd = A.maydon('Сумма скидки', 'number', '', { n: true });
    const r0 = h('div', 'row'); r0.append(turM, sana); const r1 = h('div', 'row'); r1.append(ust, skd); t.append(r0, r1);
    const nak = h('div', null, null, 'border-top:1px solid #E3E7EC;padding-top:4px'); nak.appendChild(h('div', null, 'Накладная', 'font-weight:600;margin:6px 0 8px'));
    const post = A.maydon('Поставщик', 'select', '', { variantlar: [['', '']].concat(D.postavshiklar.filter(p => p.faol).map(p => [p.id, p.nom])) });
    const shart = A.maydon('Номер договора', 'select', '', { variantlar: [['', '']] });
    const fr = A.maydon('Номер фактуры', 'text', ''), fs = A.maydon('Дата фактуры', 'date', '');
    const r2 = h('div', 'row'); r2.append(fr, fs); const r3 = h('div', 'row'); r3.append(shart, h('div'));
    const izoh = A.maydon('Примечание', 'text', '');
    nak.append(post, r2, r3); t.append(nak, izoh);
    turM.inp.onchange = () => { nak.style.display = turM.inp.value === 'Оприходование' ? 'none' : ''; };
    post.inp.onchange = () => {
      const p = A.post(post.inp.value);
      shart.inp.innerHTML = '<option value=""></option>' + (p.shartnomalar || []).map(s => `<option value="${s.id}">${A.esc(SH_MATN(s))}</option>`).join('');
      shart.classList.toggle('err', !!p.majburiy);   // asl 08:05: yulduzchasiz, faqat qizil ramka
    };
    shart.inp.addEventListener('change', () => { if (shart.inp.value) shart.classList.remove('err'); });
    const km = A.modal('Поступление | Новый', t, { w: 470, tugmalar: [['Сохранить', '', () => {
      const tr = turM.inp.value;
      const s = sana.inp.value;
      if (!s || s > D.bugun || s < AdminData.kunQosh(D.bugun, -10)) { sana.xato('Дату можно указать не ранее чем за 10 дней'); return false; }
      if (tr === 'Приход') {
        const p = A.post(post.inp.value);
        if (!p.id) { post.xato('Выберите поставщика'); return false; }
        if (p.majburiy && !shart.inp.value) { shart.xato('Для этого поставщика договор обязателен'); return false; }
      }
      const k = { id: 'k' + (++D.sanoq.kirim) + '_' + Date.now() % 10000, raqam: D.sanoq.kirim, tur: tr, sana: s, filial: 'f0', ustama: num(ust.inp.value), chegirma: num(skd.inp.value), ustamaBer: ust.inp.value !== '',
        post: tr === 'Приход' ? post.inp.value : '', shartnoma: tr === 'Приход' ? shart.inp.value : '', fakturaRaqam: fr.inp.value, fakturaSana: fs.inp.value,
        holat: 'Редактируется', izoh: izoh.inp.value, qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
      D.kirimlar.push(k); A.saqla(); A.xabar('Успешно');
      A.och('podbor', k.id);
    }]] });
    // asl oyna («4.1» 06:40): sarlavha «Поступление | Новый», bo'sh «Наценка» qizil ramkada, «Поставщик» o'ngida «+»
    km.el.classList.add('pf-md', 'kn-md'); km.el.querySelector('.mh span').innerHTML = 'Поступление <small>| Новый</small>';
    const ustQ = () => ust.classList.toggle('err', ust.inp.value === ''); ust.inp.addEventListener('input', ustQ); ustQ();
    post.classList.add('plus'); post.appendChild(h('span', 'pl', '+'));
    // ochiq ro'yxatlar (asl 06:00 — Select ustida; 07:50, 08:05 — maydon ostida)
    const turOch = () => AdminSim.ddOch(A, turM, [['Оприходование', 'Оприходование'], ['Приход', 'Приход']], turM.inp.value, { ustida: true });
    const postOch = () => AdminSim.ddOch(A, post, D.postavshiklar.filter(p => p.faol).map(p => [p.id, p.nom]), post.inp.value);
    const shartOch = () => AdminSim.ddOch(A, shart, (A.post(post.inp.value).shartnomalar || []).map(s => [s.id, SH_MATN(s)]), shart.inp.value, { w: 300 });
    A.kirimForma = { el: km.el, turM, sana, ust, skd, post, shart, fr, fs, izoh, turOch, postOch, shartOch, yop: () => AdminSim.ddYop(A) };
  }

  // ======================= HUJJAT SAHIFASI =======================
  AdminSim.sahifa('kirim', (A, bd, id) => {
    const { D, h } = A; const k = D.kirimlar.find(x => x.id === id); if (!k) return A.och('postuplenie');
    A.toliq(true);
    const akt = k.holat === 'Активированный';
    const S = summa(k);
    const exl = () => A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'));
    // asl 18:26 / 27:51: «Экспорт EXCEL» yonida kichik hujjat belgisi; faollashtirilganda «Активировать» qatori yo'q, sarlavhada «?» yo'q
    A.sarlavha('Поступление', { orqaga: () => A.och('postuplenie'), qm: !akt, tugmalar: akt
      ? [A.tugma('Создать перемещение', '', () => A.och('ishod', null) || A.xabar("Ko'chirish «Исходящее перемещение → Создать» orqali", 'w')),
         A.tugma('Создать переоценку', '', () => pereotsKirimdan(A, k, D.partiyalar.filter(p => p.kirim === k.id && p.dona > 0).map(p => p.id), () => A.yangila())),   // v2 (1.1.7)
         exl(), h('span', 'kr-xi', DOCI)]
      : [...(k.tur === 'Оприходование' ? [] : [(b => (b.onclick = () => AdminSim.edoMenyu(A, k, b), b))(A.tugma('Импорт из EDO', ''))]), exl(), h('span', 'kr-xi', DOCI), A.tugma('Удалить', 'rd', () => ochir())] });   // Оприходование: «Импорт из EDO» yo'q (o3-inv-kirim-oprixodovanie)
    // asl «04.1» 18:20 kadri bo'yicha (1600 css): sarlavha ostida bitta qator — chapda «Активировать», «Редактировать», yig'ish tugmasi; o'ngda asboblar paneli
    const ust0 = h('div', 'kr-top'); bd.appendChild(ust0);
    const tg = h('div', 'kr-lt');
    const bAkt = A.tugma(akt ? 'Деактивировать' : 'Активировать', akt ? 'kr-dk' : '', akt ? deakt : aktOyna), bRed = A.tugma('Редактировать', 'kr-wb', () => akt ? A.xabar('Документ активирован', 'w') : sarlavhaTahrir(A, k));
    const bYig = h('span', 'kr-yig', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h12M4 12h9M4 18h12M20 8l-4 4 4 4"/></svg>');
    if (akt) { tg.append(bAkt, bYig); } else tg.append(bAkt, bRed, bYig); ust0.appendChild(tg);
    const dc = h('div', 'dc kr-dc'); bd.appendChild(dc);
    // chap kartochka
    const crd = h('div', 'crd kr-crd');
    const f = (l, v) => `<div class="fld"><label>${l}</label><input readonly value="${A.esc(v)}"></div>`;
    const post = A.post(k.post), shart = (post.shartnomalar || []).find(s => s.id === k.shartnoma);
    const MK = AdminSim.markHisob ? AdminSim.markHisob(k) : { v: 0, p: 0, n: 0 };
    const EDO = (A.D.edo || []).find(x => x.id === k.edo);
    const holIk = akt ? '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="#22A45D"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.2" fill="none"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="#9AA3AF"><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5" fill="#C9CFD8"/></svg>';
    // ЭДО (asl «4.2» 08:34, «4.1» 26:51): biriktirilgan — Didox belgisi, «Didox», ostida kulrang holat, o'ngda ↗ va uzish; yo'q — ko'k «Привязка»
    const OUT = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#2C5BB8" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
    const UNL = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#2C5BB8" stroke-width="2"><path d="M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 3.5 8.5M8 12h3M3 3l18 18"/></svg>';
    const edoH = EDO ? `<div class="kr-edoL" data-edo><span class="edo-i"></span><div><b>Didox</b><small>${EDO.holat === 'Подписан' ? 'Подписан' : 'Ожидает вашей подписи'}</small></div><span class="ic"><span data-edo-och>${OUT}</span><span data-edo-uz>${UNL}</span></span></div>`
      : '<button class="btn kr-edo" data-edo title="Привязать на документ ЭДО">Привязка</button>';
    // «Маркировка» (asl «4.2» 08:34, 09:24): ЭДО ostida, faqat markirovkali tovar bo'lsa — «Вс:18 | Пр:0 | Н/пр:18» ↗
    const mkH = MK.v ? `<div class="fld"><label>Маркировка</label><div data-mk class="kr-st" style="gap:5px;cursor:pointer;border:none;padding:0 2px;font-size:12px"><b>Вс:${MK.v}</b><span style="color:#9AA3AF">|</span><span style="color:#22A45D">Пр:${MK.p}</span><span style="color:#9AA3AF">|</span><span style="color:#E31B23">Н/пр:${MK.n}</span><span style="margin-left:auto">${OUT}</span></div></div>` : '';
    // Оприходование (inventarizatsiya ortiqchasi) — asl o3-inv-kirim-oprixodovanie: ЭДО, Маркировка va «Накладная» bloki yo'q; tartib Статус → Дата / Док. номер →
    // Тип поступления → Филиал (Склад поступления) → Наценка → … → Кем создан, Кем изменен
    if (k.tur === 'Оприходование') crd.insertAdjacentHTML('beforeend', `<div class="fld"><label>Статус</label><div class="kr-st">${holIk}${k.holat}</div></div>
      <div class="row">${f('Дата', A.sana(k.sana))}${f('Док. номер', k.raqam)}</div>${f('Тип поступления', k.tur)}${f('Филиал', A.filial(k.filial).nom)}${f('Наценка', k.ustama)}<div class="kr-sep"></div>
      ${f('Кол-во позиций', k.qatorlar.length)}${f('Сумма покупная', dot(S.xarid))}${f('Сумма розничная', dot(S.chakana))}${f('Сумма НДС', dot(S.qqs))}${f('Сумма скидки', k.chegirma || '')}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(k.izoh || '')}</textarea></div>
      ${f('Кем создан', 'apteka (' + A.sanaVaqt(k.yaratildi) + ')')}${f('Кем изменен', 'apteka (' + A.sanaVaqt(k.ozgardi || k.yaratildi) + ')')}`);
    else crd.insertAdjacentHTML('beforeend', `<div class="fld"><label>ЭДО</label>${edoH}</div>${mkH}
      <div class="fld"><label>Статус</label><div class="kr-st">${holIk}${k.holat}</div></div>
      ${f('Тип поступления', k.tur)}<div class="row">${f('Дата', A.sana(k.sana))}${f('Док. номер', k.raqam)}</div>${f('Филиал', A.filial(k.filial).nom)}${f('Наценка', k.ustama)}
      <div class="kr-h">Накладная</div>${f('Поставщик', post.nom || '')}<div class="row">${f('Дата факт.', A.sana(k.fakturaSana))}${f('Номер факт.', k.fakturaRaqam)}</div>
      ${f('Договор', shart ? shart.nom : '')}${f('Номер договора', shart ? shart.raqam : '')}<div class="kr-sep"></div>
      ${f('Кол-во позиций', k.qatorlar.length)}${f('Сумма покупная', dot(S.xarid))}${f('Сумма розничная', dot(S.chakana))}${f('Сумма НДС', dot(S.qqs))}${f('Сумма скидки', k.chegirma)}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(k.izoh || '')}</textarea></div>
      ${f('Кем создан', 'apteka (' + A.sanaVaqt(k.yaratildi) + ')')}`);
    { const e = crd.querySelector('[data-edo]'); if (e) e.onclick = () => AdminSim.privyazka && AdminSim.privyazka(A, k, e);
      const uz = crd.querySelector('[data-edo-uz]'); if (uz) uz.onclick = ev => { ev.stopPropagation(); k.edo = null; A.saqla(); A.yangila(); }; }
    { // «Договор» — qalamcha maydon tashqarisida, o'ngda (asl «04.2» 01:56; faollashtirilgandan keyin ham)
      const df = [...crd.querySelectorAll('.fld')].find(x => x.querySelector('label') && x.querySelector('label').textContent.trim() === 'Договор');
      if (df && AdminSim.dogovorOyna) { df.classList.add('kr-dog'); const pn = h('span', 'pen dog-pen', '<svg viewBox="0 0 24 24" width="18" height="18" fill="#4B5563"><path d="M4 20l1-5 10-10 4 4-10 10zM14 6l4 4"/></svg>'); df.appendChild(pn); pn.onclick = () => AdminSim.dogovorOyna(A, k); A.dogPen = pn; }
    }
    { // «Настройки карточки»: tishli belgi (kartochka o'ng yuqorisida) va yashirin maydonlar
      const g = h('span', 'gear kr-gear', GEAR); crd.prepend(g); g.onclick = () => kartaSozOyna(A); A.kartaGear = g;
      const yash = (D.kartaSoz || {}).yashirin || [];
      const nomlar = { 'Дата / Док. номер': ['Дата', 'Док. номер'], 'Дата факт. / Номер факт.': ['Дата факт.', 'Номер факт.'] };
      yash.forEach(n => (nomlar[n] || [n]).forEach(l => crd.querySelectorAll('.fld').forEach(x => { const lb = x.querySelector('label'); if (lb && lb.textContent.trim() === l) x.style.display = 'none'; })));
    }
    if (crd.querySelector('[data-mk]')) crd.querySelector('[data-mk]').onclick = () => A.och('markirovka', k.id);
    const dr = h('div', 'dr'); dc.append(crd, dr);
    // o'ng: asboblar paneli (sarlavha ostidagi qatorda)
    const kam = k.qatorlar.filter(q => kamchilik(A, q)).length;
    const ap = h('div', 'kr-ap');
    const tgl = h('span', 'kr-tgl', '<i></i>');
    const ogoh = h('span', 'kr-og' + (kam ? '' : ' off'), `<span title="Показать позиции с недостаточной информацией"><svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M6 3h8l4 4v14H6z" opacity=".95"/><path d="M3 21L21 3" stroke="#E31B23" stroke-width="2.4"/></svg>${kam ? `<b>${kam}</b>` : ''}</span>`);
    let faqatKam = false;
    ogoh.onclick = () => { faqatKam = !faqatKam; ogoh.classList.toggle('on', faqatKam); jad.qayta(qatorlar()); };
    const qd = A.qidiruv(v => { qq = v; jad.qayta(qatorlar()); }); qd.classList.add('kr-q');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.onclick = () => A.yangila();
    const ik = (b, ich) => { const s = h('span', 'kr-bi', ich); b.appendChild(s); b.classList.add('kr-bb'); return b; };
    const CHEV = '<svg viewBox="0 0 24 24" width="14" height="14"><rect x="2" y="2" width="20" height="20" rx="4" fill="#fff"/><path d="M10 7l5 5-5 5" stroke="#1F2937" stroke-width="2.6" fill="none"/></svg>';
    ap.append(tgl, ogoh, qd, yan);
    if (!akt) ap.append((b => (b.onclick = () => AdminSim.asbobMenyu(A, k, b), b))(A.tugma('Инструменты', '')), ik(A.tugma('Подбор товаров', 'gr', () => A.och('podbor', k.id)), CHEV),
      ik(A.tugma('Редактировать', '', () => A.och('kirimTahrir', k.id)), CHEV), ik(A.tugma('Импорт', 'or', () => AdminSim.excelImport(A, k)), XLS));
    else ap.replaceChildren(qd, yan, A.tugma('Печать штрих-кодов', 'lt', () => A.xabar('Печать штрих-кодов: simulyatsiyada chop etilmaydi', 'w')), h('span', 'kr-ic', PRINT));
    ust0.appendChild(ap);
    let qq = '', tanl = null;
    const qatorlar = () => k.qatorlar.filter(q => (!faqatKam || kamchilik(A, q)) && (!qq || A.tovar(q.tovar).nom.toLowerCase().includes(qq)));
    const ust = qatorUstunlar(A, false, { akt }).concat([{ n: '', k: () => akt ? '' : A.PEN, w: 26 }]);
    // qatorlar: tahrirlanayotgan hujjatda tanlanmagan qatorlar och sariq-yashil (asl 18:26, «4.2» 02:24); faollashtirilganda oq (27:51)
    const jad = A.jadval({ inset: '6px 6px 40% 6px', ustunlar: ust, qatorlar: qatorlar(), tanlangan: q => q === tanl, onRow: q => { tanl = q; jad.qayta(qatorlar()); qoldiqChiz(); },
      ichki: (tr, q) => { if (!akt) tr.classList.add('kr-ys'); const p = tr.querySelector('.pen'); if (p) p.onclick = () => tovarOyna(A, k, q.tovar, q); } });
    jamiQosh(A, jad, ust, k, qatorlar());
    dr.appendChild(jad);
    { const g = h('span', 'gear', GEAR, 'position:absolute;right:12px;top:12px;cursor:pointer;z-index:2;background:#fff'); dr.appendChild(g); g.onclick = () => jadSozOyna(A); A.jadGear = g; }
    // pastda: Текущий остаток по аптекам
    const past = h('div', null, null, 'position:absolute;left:6px;right:6px;bottom:6px;height:calc(40% - 12px);background:#fff;display:flex;flex-direction:column');
    dr.appendChild(past);
    const tanlP = new Set();
    function qoldiqChiz() {
      const t = tanl ? A.tovar(tanl.tovar) : null;
      past.innerHTML = `<div style="height:30px;display:flex;align-items:center;gap:14px;padding:0 8px;font-size:12px"><b>⌄ Текущий остаток по аптекам</b>
        ${akt ? '' : `<a data-p style="color:${tanlP.size ? '#2C5BB8' : '#9AA3AF'};cursor:pointer">Переоценка (все Alt+Z)</a><a data-d style="color:#2C5BB8;cursor:pointer">Документ переоценки</a>`}<b>${t ? A.esc(t.nom) + ' (' + A.esc(t.ich) + ')' : ''}</b></div>`;
      const pts = t ? D.partiyalar.filter(p => p.tovar === t.id && p.dona > 0) : [];
      const tb = A.jadval({ inset: '30px 0 0 0', qatorlar: pts, ustunlar: [
        { n: '', k: p => `<input type="checkbox" data-id="${p.id}"${tanlP.has(p.id) ? ' checked' : ''}>`, w: 24 },
        { n: 'Партия', k: p => p.id.slice(2), o: 'n', w: 60 }, { n: 'Филиал', k: p => A.filNom(p.filial), w: 180 }, { n: 'Дата поступления', k: p => A.sana(p.kirimSana), w: 110 },
        { n: 'Остаток', k: p => A.fmtq(p.dona / p.qadoqdagi), o: 'n', w: 70 }, { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 100 },
        { n: 'Наценка', k: p => dot((p.chakana / p.xarid - 1) * 100) + '%', o: 'n', w: 70 }, { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 100 },
        { n: 'Реф. цена', k: () => t.referent ? dot(t.referent) : '', o: 'n', w: 80 }, { n: 'Дата реф. цен', k: () => t.referent ? A.sana(D.bugun) : '', w: 90 }, { n: 'Продажа/день', k: () => '', w: 90 },
        { n: 'Срок годн.', k: p => A.sana(p.muddat), cls: p => qizilMuddat(A, p.muddat) ? 'rbg' : '' }] });
      past.appendChild(tb);
      tb.querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = () => { c.checked ? tanlP.add(c.dataset.id) : tanlP.delete(c.dataset.id); qoldiqChiz(); });
      if (!akt) past.querySelector('[data-p]').onclick = () => { if (tanlP.size) pereotsKirimdan(A, k, [...tanlP], () => { tanlP.clear(); qoldiqChiz(); }); else A.xabar('Avval partiyalarni belgilang', 'w'); };
      if (!akt) past.querySelector('[data-d]').onclick = () => { const p = D.pereotsenkalar.find(x => x.izoh === 'Supply #' + k.raqam); if (p) A.och('pereotsDoc', p.id); else A.xabar('Bu kirim uchun qayta baholash hujjati yo\'q', 'w'); };
    }
    qoldiqChiz();

    // asl «04.1» 26:48–28:26 kadrlari: katta «!», qalin sarlavha, ochiluvchi ro'yxat, «Отменить» (yashil) / «Подтвердить» (qizil) — chegara chiziqli tugmalar
    function aktOyna() {
      if (!k.qatorlar.length) return A.xabar('В документе нет товаров', 'e');
      if (AdminSim.kirimTekshir && !aktOyna.ok) return AdminSim.kirimTekshir(A, k, () => { aktOyna.ok = true; aktOyna(); aktOyna.ok = false; });
      // yangi asl oyna (Humoyun skrinshoti, 26.11): «!», sarlavha, och-ko'k quti ichida ☐ «Переоценка текущего остатка», ostida majburiy
      // «Отправить документ в торговую точку *» — «Не отправлять - только активировать», savdo nuqtalari nomlari, «Склад хранения»; alohida filial maydoni yo'q
      const t = h('div', 'kr-akq');
      const VAR = [['', 'Не отправлять - только активировать']].concat(D.filiallar.filter(x => x.tur === 'ТТ').map(x => [x.id, x.nom]), [['f1', 'Склад хранения']]);
      const pr = A.belgi('Переоценка текущего остатка', false); pr.classList.add('kr-pr');
      const qb = h('div', 'kr-akb'); qb.append(pr);   // och quti — faqat belgi; ro'yxat quti tashqarisida (etalon)
      const sel = A.maydon('Отправить документ в торговую точку', 'select', '', { majburiy: true, variantlar: VAR });
      sel.style.textAlign = 'left'; sel.inp.onchange = () => {};
      t.append(qb, sel);
      const m = AdminSim.ogohOyna(A, 'Уведомление об активации', t, () => { AdminSim.ddYop(A); faollashtir(A, k, sel.inp.value, pr.inp.checked); });
      A.aktForma = { el: m.el, sel, tt: sel, pr, ok: m.ok, no: m.no, och: v => AdminSim.ddOch(A, sel, VAR, v == null ? sel.inp.value : v), yop: () => AdminSim.ddYop(A) };
    }
    function deakt() {
      const ptl = D.partiyalar.filter(p => p.kirim === k.id);
      const harakat = D.peremesheniyalar.some(p => p.qatorlar.some(q => ptl.some(x => x.id === q.partiya))) || D.pereotsenkalar.some(p => p.holat === 'Активированный' && p.qatorlar.some(q => ptl.some(x => x.id === q.partiya)));
      if (harakat) return AdminSim.ogohXabar(A, "generalErrors - Can't deactivate Supply, items have batch operations");
      const m = AdminSim.ogohOyna(A, 'Уведомление об деактивации', null, () => { D.partiyalar = D.partiyalar.filter(p => p.kirim !== k.id); k.holat = 'Редактируется'; A.saqla(); A.xabar('Успешно'); A.yangila(); });
      A.deaktForma = m;
    }
    function ochir() {
      AdminSim.ochirOyna(A, () => { D.kirimlar = D.kirimlar.filter(x => x !== k); A.saqla(); A.xabar('Успешно'); A.och('postuplenie'); });
    }
  });

  // faollashtirish: partiyalar «Склад поступления» ga; filial tanlansa — avtomatik chiquvchi+kiruvchi ko'chirish (izoh «Supply #N»)
  function faollashtir(A, k, qayerga, pereots) {
    const { D } = A;
    // «Переоценка текущего остатка»: ombor va filiallardagi oldingi qoldiq ham yangi chakana narxga o'tadi
    if (pereots) k.qatorlar.forEach(q => D.partiyalar.filter(p => p.tovar === q.tovar && p.dona > 0).forEach(p => { p.chakana = q.chakana * (p.qadoqdagi / q.qadoqdagi); }));
    const yangi = [];
    k.qatorlar.forEach(q => {
      const n0 = D.partiyalar.length;
      AdminData.partiyaQosh(D, { tovar: q.tovar, qadoqdagi: q.qadoqdagi, xaridQqs: q.xaridCheg, chakana: q.chakana, seriya: q.seriya, muddat: q.muddat }, k, k.invFilial || k.filial || 'f0', Math.round(kol(q) * q.qadoqdagi));   // Оприходование: hujjat filiali «Склад поступления», partiya — inventarizatsiya filialiga (invFilial)
      yangi.push(D.partiyalar[n0]);
    });
    k.holat = 'Активированный';
    if (qayerga) {
      const p = AdminSim.peremYarat ? AdminSim.peremYarat(A, { dan: 'f0', ga: qayerga, izoh: 'Supply #' + k.raqam, qatorlar: yangi.map(x => ({ partiya: x.id, dona: x.dona })) }) : null;
      if (p) AdminSim.peremAktiv(A, p, A.filial(qayerga).avtoAkt || qayerga === 'f1');
    }
    A.saqla(); A.xabar('Успешно'); A.yangila();
  }

  function pereotsKirimdan(A, k, ids, keyin) {
    const { D, h } = A;
    const t = h('div'); const m = A.maydon('Новая розничная цена', 'number', '', { n: true }); t.appendChild(m);
    A.modal('Переоценка', t, { w: 340, keng: true, tugmalar: [['Сохранить', '', () => {
      const v = num(m.inp.value); if (!v) { m.xato('Укажите цену'); return false; }
      let doc = D.pereotsenkalar.find(p => p.izoh === 'Supply #' + k.raqam && p.holat === 'Редактируется');
      if (!doc) { doc = { id: 'r' + (++D.sanoq.pereots) + '_' + Date.now() % 10000, raqam: D.sanoq.pereots, sana: D.bugun, izoh: 'Supply #' + k.raqam, holat: 'Редактируется', qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) }; D.pereotsenkalar.push(doc); }
      ids.forEach(id => { const p = D.partiyalar.find(x => x.id === id); const old = doc.qatorlar.find(q => q.partiya === id); if (old) old.yangi = v; else doc.qatorlar.push({ partiya: id, eski: p.chakana, yangi: v }); });
      A.saqla(); A.xabar('Добавлено в документ переоценки №' + doc.raqam); keyin && keyin();
    }]] });
  }

  // ======================= ПОСТУПЛЕНИЕ / РЕДАКТИРОВАНИЕ (kadr: 4.1 [20:21]) =======================
  // tahrirlanadigan kataklar (qizil belgi bilan): «Покупная цена», «Наценка», «Розничная цена», «Цена за шт.», «Срок годн.»; Enter — keyingi qator; o'zgargani yashil ramka
  AdminSim.sahifa('kirimTahrir', (A, bd, id) => {
    const { D, h } = A; const k = D.kirimlar.find(x => x.id === id); if (!k) return A.och('postuplenie');
    A.toliq(true);
    // asl 20:42 asboblar paneli: «!» (nishonli), «Поиск (F2)», ko'k yangilash belgisi, yashil «Подбор товаров» ›, «Экспорт EXCEL» + belgi; chap kartochka yo'q
    const kamS = () => k.qatorlar.filter(q => kamchilik(A, q)).length;
    const og = h('span', 'kr-og' + (kamS() ? '' : ' off'), `<span title="Показать позиции с недостаточной информацией"><svg viewBox="0 0 24 24" width="16" height="16" fill="#fff"><path d="M6 3h8l4 4v14H6z" opacity=".95"/><path d="M3 21L21 3" stroke="#E31B23" stroke-width="2.4"/></svg>${kamS() ? `<b>${kamS()}</b>` : ''}</span>`);
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>'); yan.onclick = () => A.yangila();
    const pb = A.tugma('Подбор товаров', 'gr kr-bb', () => A.och('podbor', k.id)); pb.appendChild(h('span', 'kr-bi', CHEVB));
    const qd = A.qidiruv(() => {}); qd.classList.add('kr-q');
    A.sarlavha('Поступление / Редактирование', { orqaga: () => A.och('kirim', k.id), tugmalar: [og, qd, yan, pb, A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w')), h('span', 'kr-xi', DOCI)] });
    k._ozg = k._ozg || [];
    const MAY = { 'Покупная цена': 'x', 'Наценка': 'u', 'Розничная цена': 'c', 'Цена за шт.': 's', 'Срок годн.': 'm' };
    const qiy = (q, f) => f === 'x' ? dot(q.xaridCheg) : f === 'u' ? dot((q.chakana / q.xaridCheg - 1) * 100) : f === 'c' ? dot(q.chakana) : f === 's' ? dot(q.chakana / q.qadoqdagi) : A.sana(q.muddat);
    const ust0 = qatorUstunlar(A); const iSht = ust0.findIndex(u => u.n === 'Цена за шт.');
    if (iSht >= 0) ust0.splice(iSht + 1, 0, { n: 'Кол-во в уп.', k: q => q.qadoqdagi, o: 'n', w: 46 });   // asl 20:42: tahrirda «Кол-во в уп.»
    const ust = ust0.map(u => MAY[u.n] ? Object.assign({}, u, { w: u.w + 18, k: (q, i) => `<input class="ec" data-f="${MAY[u.n]}" data-i="${i}" value="${qiy(q, MAY[u.n])}"><i class="mk"></i>`,
      cls: q => (u.cls ? u.cls(q) : '') + (k._ozg.includes(k.qatorlar.indexOf(q) + '|' + MAY[u.n]) ? ' ed' : '') }) : u).concat([{ n: '', k: () => A.PEN, w: 26 }]);
    const w = h('div', 'kr-et', null, 'position:absolute;left:6px;right:6px;top:6px;bottom:40%'); bd.appendChild(w);
    // pastda «Текущий остаток по аптекам» (asl 20:42 — tanlanmaganda bo'sh)
    const past = h('div', null, null, 'position:absolute;left:6px;right:6px;bottom:6px;height:calc(40% - 12px);background:#fff'); bd.appendChild(past);
    past.innerHTML = '<div style="height:30px;display:flex;align-items:center;gap:14px;padding:0 8px;font-size:12px"><b>⌄ Текущий остаток по аптекам</b><a style="color:#9AA3AF">Переоценка (все Alt+Z)</a><a style="color:#2C5BB8">Документ переоценки</a></div>';
    past.appendChild(A.jadval({ inset: '30px 0 0 0', qatorlar: [], ustunlar: ['', 'Партия', 'Филиал', 'Дата поступления', 'Остаток', 'Покупная цена', 'Наценка', 'Розничная цена', 'Реф. цена', 'Дата реф. цен', 'Продажа/день', 'Срок годн.'].map((n, i) => ({ n, nh: i ? undefined : '<span class="kr-cb"></span>', k: () => '', w: [24, 90, 200, 100, 80, 100, 80, 200, 90, 100, 100, 90][i] })) }));
    let jad;
    function yoz(i, f, v) {
      const q = k.qatorlar[i]; if (!q) return;
      if (f === 'x') { q.xaridCheg = num(v); q.xaridQqs = q.xaridCheg; }
      if (f === 'u') q.chakana = q.xaridCheg * (1 + num(v) / 100);
      if (f === 'c') q.chakana = num(v);
      if (f === 's') q.chakana = num(v) * q.qadoqdagi;
      if (f === 'm') { const s = String(v).trim(); let m = s.match(/^(\d{1,2})[.\/](\d{2,4})$/); if (m) q.muddat = `${m[2].length === 2 ? '20' + m[2] : m[2]}-${m[1].padStart(2, '0')}-01`; else { m = s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/); if (m) q.muddat = `${m[3]}-${m[2]}-${m[1]}`; } }
      const key = i + '|' + f; if (!k._ozg.includes(key)) k._ozg.push(key);
      A.saqla(); chiz();
    }
    function chiz() {
      if (jad) jad.remove();
      jad = A.jadval({ ustunlar: ust, qatorlar: k.qatorlar, ichki: tr => { tr.classList.add('kr-ys'); tr.querySelectorAll('input.ec').forEach(inp => {
        inp.onchange = () => yoz(+inp.dataset.i, inp.dataset.f, inp.value);
        inp.onkeydown = e => { if (e.key === 'Enter') { inp.onchange(); const nx = w.querySelector(`input.ec[data-f="${inp.dataset.f}"][data-i="${+inp.dataset.i + 1}"]`); if (nx) { nx.focus(); nx.select(); } } };
      }); } });
      jamiQosh(A, jad, ust, k, k.qatorlar);
      w.appendChild(jad);
      const g = h('span', 'gear', GEAR, 'position:absolute;right:6px;top:6px;cursor:pointer;z-index:2;background:#fff'); w.appendChild(g); g.onclick = () => jadSozOyna(A);
      og.querySelector('b') && (og.querySelector('b').textContent = kamS()); og.classList.toggle('off', !kamS());
    }
    chiz();
    const kat = (i, f) => w.querySelector(`input.ec[data-f="${f}"][data-i="${i}"]`);
    // tahrirlanayotgan katak (asl 20:42): qizil ramka, matn belgilangan (ko'k fon, oq yozuv)
    const tanla = (i, f) => {
      w.querySelectorAll('input.ec.cur').forEach(x => { x.classList.remove('cur'); x.style.background = ''; });
      const inp = kat(i, f); if (!inp) return null; inp.classList.add('cur');
      const cs = getComputedStyle(inp), c = document.createElement('canvas').getContext('2d'); c.font = cs.font;
      const tw = c.measureText(inp.value).width, pr = parseFloat(cs.paddingRight) || 0;
      inp.style.background = `linear-gradient(to left, #fff 0 ${pr}px, #3874CB ${pr}px ${pr + tw + 2}px, #fff ${pr + tw + 2}px)`;
      return inp;
    };
    A.kTahrir = { yoz, kat, tanla, el: w };
  });

  // ======================= ПОДБОР ТОВАРОВ (kadr: 4.1 [10:45]) =======================
  AdminSim.sahifa('podbor', (A, bd, id) => {
    const { D, h } = A; const k = D.kirimlar.find(x => x.id === id); if (!k) return A.och('postuplenie');
    A.toliq(true);
    let q = '', az = false, shtrix = true;
    const sh = h('span', 'tg', null, 'margin-right:6px'); sh.title = 'При поиске по штрих-коду, если найдена только одна товарная позиция, автоматически открыть окно прихода';
    const qd = h('label', 'srch', `<input placeholder="(F2) Наименование, производитель, штрих-код">${A.svg('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>', 16, '#6B7280')}`, 'width:300px');
    const inp = qd.querySelector('input');
    const azB = A.tugma('A-Я', '', () => { az = !az; azB.classList.toggle('lt', !az); tb.qayta(royxat()); }); azB.classList.add('lt');
    A.sarlavha('Поступление', { orqaga: () => A.och('kirim', k.id), qm: true, tugmalar: [sh, qd, azB, A.tugma('⟳', '', () => tb.qayta(royxat())),
      A.tugma('Создать товар', '', () => A.xabar('Yangi tovar yaratish — «Справочники → Товары» (5-modul)', 'w'), true),
      (b => { b.classList.add('kr-bb'); b.appendChild(h('span', 'kr-bi', XLS)); return b; })(A.tugma('Импорт', 'or', () => AdminSim.excelImport(A, k))), (b => (b.onclick = () => AdminSim.edoMenyu(A, k, b), b))(A.tugma('Импорт из EDO', ''))] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ' <span style="background:#2C5BB8;color:#fff;font-size:11px;padding:1px 4px">Подбор товаров</span>');
    sh.onclick = () => { shtrix = !shtrix; sh.classList.toggle('off', !shtrix); inp.focus(); };
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:56%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:56%;bottom:0');
    bd.append(tepa, past);
    // o'quvchi rejimi: «Справочники → Товары» da o'chirilgan tovar (faol === false) kirimda qidiruvda chiqmaydi (5.7)
    const royxat = () => { const r = D.tovarlar.filter(t => !(window.SIM_TALABA === true && t.faol === false)).filter(t => !q || t.nom.toLowerCase().includes(q) || t.ich.toLowerCase().includes(q) || t.shtrix.includes(q)); return az ? r.slice().sort((a, b) => a.nom.localeCompare(b.nom, 'ru')) : r; };
    const tb = A.jadval({ qatorlar: royxat(), onRow: t => tovarOyna(A, k, t.id), ustunlar: [
      { n: 'Oson ID', k: t => 120000 + parseInt(t.id.slice(1)) * 37, o: 'n', w: 60 }, { n: 'Наименование', k: t => A.esc(t.nom), w: 300 }, { n: 'Производитель', k: t => A.esc(t.ich), w: 150 },
      { n: 'Страна', k: t => MAMLAKAT[t.ich] || '', w: 100 }, { n: 'ИКПУ', k: t => t.ikpu, w: 140 }, { n: 'Кол-во в упаковке', k: t => t.qadoq, o: 'n', w: 110 },
      { n: 'Опт. реф. цена', k: t => t.referent ? dot(t.referent / 1.15) : '', o: 'n', w: 100 }, { n: 'Рецептурный', k: () => '✕', w: 80 }, { n: 'Сильно действующий', k: () => '✕', w: 110 }, { n: 'Мин. кол-во для продажи', k: t => t.minSotuv || '', o: 'n', w: 120 },   // v2 (1.1.7)
      // asl 10:50: qator oxirida «Выбрать», qalam va «ochish» belgisi; sarlavhada tishli g'ildirak
      { n: '', nh: `<span style="display:flex;justify-content:flex-end">${GEAR}</span>`, k: () => `<span style="display:flex;align-items:center;gap:12px"><a style="color:#2C5BB8">Выбрать</a>${A.PEN}<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#6B7280" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg></span>`, w: 140 }] });
    tepa.appendChild(tb);
    qd.querySelector('input').style.color = '#111827';
    past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:24px;font-weight:600;font-size:12px;padding:4px 8px;background:#fff">⌄ В документе</div>';
    { const uu = qatorUstunlar(A); const t3 = A.jadval({ inset: '24px 6px 6px 6px', ustunlar: uu, qatorlar: k.qatorlar, onRow: (r) => tovarOyna(A, k, r.tovar, r) }); jamiQosh(A, t3, uu, k, k.qatorlar); past.appendChild(t3); }
    setTimeout(() => inp.focus(), 50);
    inp.oninput = () => { q = inp.value.trim().toLowerCase(); const r = royxat(); tb.qayta(r); if (shtrix && r.length === 1 && /^d{8,}$/.test(q)) { inp.value = ''; q = ''; tovarOyna(A, k, r[0].id); } };
  });

  // ======================= MAHSULOT KIRITISH OYNASI («Новый») =======================
  function tovarOyna(A, k, tid, eski) {
    const { D, h } = A; const t = A.tovar(tid);
    const ov = h('div', 'ov', null, 'place-items:stretch;background:#fff'); A.app.appendChild(ov);
    const box = h('div', null, null, 'position:absolute;inset:0;display:flex;flex-direction:column;background:#fff');
    ov.appendChild(box);
    box.innerHTML = `<div style="height:44px;display:flex;align-items:center;padding:0 14px;font-size:15px">${eski ? 'Редактировать' : 'Новый'}<span data-x style="margin-left:auto;width:26px;height:26px;border:1px solid #CBD2DB;border-radius:3px;display:grid;place-items:center;cursor:pointer">✕</span></div>
      <div style="flex:1;display:flex;min-height:0"><div data-l style="width:400px;padding:0 8px 0 8px;overflow:auto"></div><div data-r style="flex:1;padding:0 10px;display:flex;flex-direction:column;gap:12px"></div></div>`;
    const L = box.querySelector('[data-l]'), R = box.querySelector('[data-r]');
    const yop = () => ov.remove(); box.querySelector('[data-x]').onclick = yop;
    // asl 12:40: «Основное» o'ngida «≡» belgisi, «Автозаполнение» yonida ko'k yangilash belgisi
    L.innerHTML = `<div style="font-weight:600;font-size:12px">${A.esc(t.nom)} (${A.esc(t.ich)})</div><div style="font-weight:600;margin:4px 0 8px;display:flex;align-items:center">Основное<svg style="margin-left:auto" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#4B5563" stroke-width="2"><path d="M9 6h12M9 12h12M9 18h12M3 9l3 3-3 3"/></svg></div>
      <div style="display:flex;align-items:center;gap:10px"><label class="chk" style="margin:4px 0"><input type="checkbox" data-az> Автозаполнение</label><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2.4" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg></div>`;
    box.classList.add('kr-tf');
    const fl = (lbl, val, o = {}) => { const f = A.maydon(lbl, 'text', val, { n: true, ro: o.ro }); f.style.marginBottom = '6px'; return f; };
    const F = {
      kol: fl('Количество', eski ? eski.qadoqSoni : ''), dona: fl(' ', eski ? eski.dona || '' : ''), qad: fl('Кол-во в упаковке', t.qadoq, { ro: true }),
      xn: fl('Покупная цена', ''), qqs: fl('Ставка НДС %', eski ? eski.qqs : 12), xq: fl('Покупная цена с НДС (без скидки)', ''), ch: fl('Скидка %', eski ? eski.chegirma : 0), xc: fl('Покупная цена с НДС (со скидкой)', ''),
      u0: fl('Наценка %', k.ustama, { ro: true }), c0: fl('Розничная цена', '', { ro: true }), u: fl('Наценка %', eski ? '' : k.ustama), c: fl('Розничная цена', ''), sht: fl('Цена за шт.', eski ? '' : '0'),
      ser: A.maydon('Серия', 'text', eski ? eski.seriya : ''), mud: A.maydon('Срок годности', 'text', eski && eski.muddat ? A.sana(eski.muddat) : ''),
    };
    F.ser.style.marginBottom = F.mud.style.marginBottom = '6px'; F.mud.style.position = 'relative'; F.mud.appendChild(h('i', null, 'i', 'position:absolute;right:10px;bottom:7px;font-family:Georgia,serif;color:#374151;pointer-events:none'));
    const row = (...a) => { const r = h('div', 'row', null, 'gap:6px'); a.forEach(x => r.appendChild(x)); return r; };
    // asl oyna («4.1» 14:30): Количество + (bo'sh) | Кол-во в упаковке; NDS va Скидка — tor ustun, yonida keng narx maydoni
    const nis = (r, ...w) => { [...r.children].forEach((c, i) => { c.style.flex = w[i]; }); return r; };
    const kr = nis(row(F.kol, F.dona, F.qad), '0 0 115px', '0 0 78px', '1'); kr.style.position = 'relative'; kr.appendChild(h('span', 'plz', '+'));   // asl: «Количество» maydonlari orasida «+»
    L.append(kr, F.xn, nis(row(F.qqs, F.xq), '0 0 74px', '1'), nis(row(F.ch, F.xc), '0 0 74px', '1'));
    L.appendChild(h('div', null, 'Розничная цена', 'font-weight:600;margin:10px 0 6px;border-top:1px solid #E3E7EC;padding-top:8px'));
    const ok = (f, fn) => { const a = h('a', null, 'округлить', 'position:absolute;right:0;top:0;font-size:11px;color:#2C5BB8;cursor:pointer'); f.style.position = 'relative'; f.appendChild(a); a.onclick = fn; };
    L.append(row(F.u0, F.c0), row(F.u, F.c), row(F.sht, h('div')));
    L.append(row(F.ser, F.mud));
    const ref = h('div', null, '', 'font-size:12px;font-weight:700;color:#374151;margin:8px 0 4px;min-height:16px'); L.appendChild(ref);
    // referentdan oshsa — «Розничная цена» ostida kichik qizil «Реф. цена: …» (asl 14:55)
    const refH = h('div', 'kr-ref', ''); F.c.appendChild(refH);
    const tg = row(A.tugma('Сохранить', '', saqla), A.tugma('О товаре', 'wh', () => A.xabar(`${t.nom}: ${t.ich}, ${t.qadoq} шт в упаковке, ИКПУ ${t.ikpu}`, 'w')));
    [...tg.children].forEach(b => b.style.justifyContent = 'center'); tg.style.margin = '6px 0 10px'; L.appendChild(tg);
    if (eski && eski.ikpuEdo) { const b = A.belgi('Использовать мой ИКПУ (МХИК) для этой партии', true); b.style.margin = '4px 0 6px'; L.appendChild(b); A.ikpuBelgi = b; }
    const ikM = A.maydon('ИКПУ (МХИК)', 'text', eski && eski.ikpuEdo ? eski.ikpuEdo : t.ikpu); ikM.style.position = 'relative';
    ikM.appendChild(h('span', null, '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>', 'position:absolute;right:8px;bottom:7px'));
    // «Ед. изм. из tasnif» — ochiluvchi ro'yxat, to'liq matn (asl 12:40: «упаковка=5 блистер * 10 шт (таблетка (200 мг))»)
    const ed = A.maydon('Ед. изм. из tasnif', 'select', 'u', { variantlar: [['u', EDIZM(t)]] });
    L.append(ikM, ed, A.belgi('Маркируется', t.markirovka));
    // tarix va qoldiq jadvallari
    const tarix = []; D.kirimlar.filter(x => x.holat === 'Активированный').forEach(x => x.qatorlar.filter(q => q.tovar === tid).forEach(q => tarix.push({ x, q })));
    const t1 = h('div', null, '<b style="font-size:13px">История прихода по поставщикам</b>', 'flex:1;position:relative;min-height:0');
    t1.appendChild(A.jadval({ inset: '22px 0 0 0', qatorlar: tarix, ustunlar: [{ n: 'Поставщик', k: r => A.esc(A.post(r.x.post).nom || '—'), w: 200 }, { n: 'Дата прихода', k: r => A.sana(r.x.sana), w: 110 },
      { n: 'Срок годн.', k: r => A.sana(r.q.muddat), w: 100 }, { n: 'Серия', k: r => r.q.seriya, w: 90 }, { n: 'Покупная цена', k: r => dot(r.q.xaridCheg), o: 'n', w: 110 },
      { n: 'Наценка', k: r => dot((r.q.chakana / r.q.xaridCheg - 1) * 100) + '%', o: 'n', w: 80 }, { n: 'Розничная цена', k: r => dot(r.q.chakana), o: 'n', w: 110 }, { n: 'Кол-во', k: r => (r.q.qadoqSoni ? r.q.qadoqSoni + ' уп' : '') + (r.q.dona ? ' ' + r.q.dona + ' шт' : ''), o: 'n', w: 90 }, { n: 'Кол-во', k: r => A.fmtq(kol(r.q)), o: 'n' }] }));
    const pts = D.partiyalar.filter(p => p.tovar === tid && p.dona > 0);
    const t2 = h('div', null, '<b style="font-size:13px">Текущий остаток по аптекам</b>', 'flex:1;position:relative;min-height:0');
    t2.appendChild(A.jadval({ inset: '22px 0 0 0', qatorlar: pts, ustunlar: [{ n: 'Партия', k: p => p.id.slice(2), o: 'n', w: 60 }, { n: 'Филиал', k: p => A.filNom(p.filial), w: 190 },
      { n: 'Остаток', k: p => Math.floor(p.dona / p.qadoqdagi) + ' уп' + (p.dona % p.qadoqdagi ? ' ' + (p.dona % p.qadoqdagi) + ' шт' : ''), o: 'n', w: 80 }, { n: 'Остаток', k: p => A.fmtq(p.dona / p.qadoqdagi), o: 'n', w: 70 },
      { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 110 }, { n: 'Наценка', k: p => dot((p.chakana / p.xarid - 1) * 100) + '%', o: 'n', w: 80 },
      { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 110 }, { n: 'Реф. цена', k: () => t.referent ? dot(t.referent) : '', o: 'n', w: 90 }, { n: 'Дата реф. цен', k: () => t.referent ? A.sana(D.bugun) : '', w: 100 },
      { n: 'Продажа/день', k: () => '', w: 100 }, { n: 'Срок годн.', k: p => A.sana(p.muddat) }] }));
    R.append(t1, t2);
    A.tovarForma = { el: ov, F, ref, refH, ed, L, R, t1, t2, hisob: n => hisob(n), saqla: () => saqla() };

    // hisob-kitob (A.md 04.1: QQS, chegirma, ustama)
    const g = f => num(f.inp.value), s = (f, v, d = 2) => { f.inp.value = v === '' ? '' : dot(v, d); };
    function hisob(dan) {
      const qqs = g(F.qqs) / 100;
      if (dan === 'xn' || dan === 'qqs') s(F.xq, g(F.xn) * (1 + qqs));
      if (dan === 'xq') s(F.xn, g(F.xq) / (1 + qqs));
      if (dan === 'xc') { const xq = g(F.xq); s(F.ch, xq ? (1 - g(F.xc) / xq) * 100 : 0); }
      else s(F.xc, g(F.xq) * (1 - g(F.ch) / 100));
      const xc = g(F.xc);
      s(F.c0, xc * (1 + k.ustama / 100));
      if (dan === 'c') s(F.u, xc ? (g(F.c) / xc - 1) * 100 : 0);
      else if (dan === 'sht') { s(F.c, g(F.sht) * t.qadoq); s(F.u, xc ? (g(F.c) / xc - 1) * 100 : 0); }
      else if (dan !== 'u' && !F.u.inp.value) { s(F.u, k.ustama); s(F.c, xc * (1 + k.ustama / 100)); }
      else if (dan !== 'u' || true) s(F.c, xc * (1 + g(F.u) / 100));
      if (dan !== 'sht') s(F.sht, g(F.c) / t.qadoq);
      const c = g(F.c);
      ref.textContent = t.referent ? `Реф. цена: ${dot(t.referent)}` : '';
      refH.textContent = t.referent && c > t.referent ? `Реф. цена: ${dot(t.referent)}` : '';
    }
    ['xn', 'qqs', 'xq', 'ch', 'xc', 'u', 'c', 'sht'].forEach(n => F[n].inp.oninput = () => { hisob(n); F.c.classList.toggle('err', !g(F.c)); });
    ['xn', 'xq', 'xc', 'c', 'sht'].forEach(n => F[n].inp.onblur = () => { F[n].inp.value = dot(num(F[n].inp.value)); });
    ok(F.c, () => { s(F.c, Math.round(g(F.c) / 100) * 100); hisob('c'); });
    ok(F.sht, () => { s(F.sht, Math.round(g(F.sht) / 100) * 100); hisob('sht'); });
    F.mud.inp.onkeydown = e => { if (e.key === 'Enter') { const m = F.mud.inp.value.trim().match(/^(\d{1,2})[.\/](\d{2,4})$/); if (m) F.mud.inp.value = `01.${m[1].padStart(2, '0')}.${m[2].length === 2 ? '20' + m[2] : m[2]}`; } };
    L.querySelector('[data-az]').onchange = e => { if (e.target.checked && tarix.length) { const r = tarix[tarix.length - 1].q; s(F.xq, r.xaridQqs); hisob('xq'); s(F.u, (r.chakana / r.xaridCheg - 1) * 100); hisob('u'); } };
    if (eski) { s(F.xq, eski.xaridQqs); hisob('xq'); s(F.u, (eski.chakana / eski.xaridCheg - 1) * 100); s(F.c, eski.chakana); hisob('c'); }
    setTimeout(() => F.kol.inp.focus(), 30);

    function saqla() {
      const qs = Math.floor(g(F.kol)), dn = Math.floor(g(F.dona));
      if (qs <= 0 && dn <= 0) return A.xabar('Укажите количество', 'e');
      if (!g(F.xc)) return A.xabar('Укажите покупную цену', 'e');
      F.c.classList.toggle('err', !g(F.c));   // v2 (1.1.7): bo'sh chakana narx — qizil ramka, saqlanmaydi
      if (!g(F.c)) return A.xabar('Укажите розничную цену', 'e');
      let mud = ''; const m = F.mud.inp.value.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/); if (m) mud = `${m[3]}-${m[2]}-${m[1]}`;
      const q = eski || { tovar: tid, qadoqdagi: t.qadoq };
      Object.assign(q, { qadoqSoni: Math.max(0, qs), dona: Math.max(0, dn), xaridNarx: g(F.xn), qqs: g(F.qqs), xaridQqs: g(F.xq), chegirma: g(F.ch), xaridCheg: g(F.xc), chakana: g(F.c), seriya: F.ser.inp.value.trim(), muddat: mud });
      if (!eski) k.qatorlar.push(q);
      A.saqla(); A.xabar('Успешно'); yop(); A.yangila();
    }
  }

  // «Уведомление об …» oynasi (asl uslub): katta «!» belgisi, qalin sarlavha, ichki maydonlar, «Отменить» / «Подтвердить»
  AdminSim.ogohOyna = (A, tt, tana, ok) => {
    const { h } = A; const t = h('div', 'og-md');
    const akt = /^Уведомление/.test(tt);   // aktivatsiya/deaktivatsiya — asl MUI ⓘ belgisi (etalon)
    const ik = akt ? '<svg viewBox="2 2 20 20"><path fill="#6E6E6E" d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>' : '!';
    t.innerHTML = '<div class="og-i">' + ik + '</div><div class="og-t">' + A.esc(tt) + '</div>'; if (tana) t.appendChild(tana);
    const f = h('div', 'og-f'); const no = A.tugma('Отменить', 'og-no'), yes = A.tugma('Подтвердить', 'og-ok'); f.append(no, yes); t.appendChild(f);
    const m = A.modal('', t, { w: 460 }); m.el.classList.add('og-wrap'); if (akt) m.el.classList.add('og-akt');
    no.onclick = () => m.yop(); yes.onclick = () => { if (ok && ok() === false) return; m.yop(); };
    return { el: m.el, ok: yes, no, yop: m.yop };
  };
  // v2 (1.1.7): hujjatni o'chirish tasdig'i (test baza 2026-11-28)
  AdminSim.ochirOyna = (A, ok) => {
    const b = A.belgi('Удалить все товарные позиции из документа', false); b.style.margin = '6px 0 0';
    const o = AdminSim.ogohOyna(A, 'Уведомление об удалении документа', b, () => ok(b.inp.checked));
    A.ochirTasdiq = Object.assign(o, { belgi: b });
    return o;
  };
  window.AdminKirim = { summa, kol };
})();
