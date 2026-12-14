// Admin simulyatsiyasi — «Списание» (hisobdan chiqarish) va «Возврат поставщику» (yetkazib beruvchiga qaytarish). 3-modul: 3.2, 3.3.
// Kadrlar: «14-15. Списание, Возврать Поставщику» (ro'yxat, «Списание | Новый», hujjat, «Подбор товаров», «Уведомление об активации»).
// Qoidalar (B.md 14-15): Списание faollashtirilgach «В ожидании» (filialga yuborildi) → sinxronizatsiyadan keyin «Активированный»;
// shu orada partiyadan sotilib qolsa miqdor joriy qoldiqqa kamaytiriladi. Возврат — faqat shu yetkazib beruvchining partiyalari (filtrdan olib tashlasa boshqasi ham);
// faollashtirilsa yetkazib beruvchi balansi kamayadi, «Акт сверки» da «Дебет». Simulyatsiyada sinxronizatsiya: hujjat yuborilgach 20 s o'tib yoki A.m3Sinx() bilan.
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const MAML = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Индия', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Индия', 'Берлин-Хеми': 'Германия',
    'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Словения', 'Санофи': 'Франция', 'Джонсон': 'Франция', 'Мерк': 'Германия', 'ГСК': 'Швейцария', 'Ядран': 'Хорватия', 'Биотики': 'Россия',
    'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };
  const FORMA = n => /спрей/i.test(n) ? 'спрей' : /капли/i.test(n) ? 'капли' : /сироп|мл\b/i.test(n) ? 'раствор' : /гель|мазь|г\b/i.test(n) ? 'гель' : /пак/i.test(n) ? 'порошок' : /№/.test(n) ? 'таблетки' : 'штука';

  // tur: 'spis' | 'voz'
  const KONF = {
    spis: { nom: 'Списание', menyu: 'spisanie', doc: 'spisDoc', podbor: 'spisPodbor', ruy: 'spisaniyalar', sanoq: 'spis', ust: 'К списанию' },
    voz: { nom: 'Возврат поставщику', menyu: 'vozvrat', doc: 'vozDoc', podbor: 'vozPodbor', ruy: 'vozvratlar', sanoq: 'voz', ust: 'В возврат' },
  };
  AdminSim.submenyu('spisanie', [['spisanie', 'Все'], ['spisanie:Редактируется', 'Редактируются'], ['spisanie:В ожидании', 'В ожидании'], ['spisanie:Активированный', 'Активированные']]);
  AdminSim.submenyu('vozvrat', [['vozvrat', 'Все'], ['vozvrat:Редактируется', 'Редактируются'], ['vozvrat:Активированный', 'Активированные']]);

  const M = A => AdminM3.tayyorla(A.D);
  const P = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const kol = (A, q) => q.dona / (P(A, q.partiya).qadoqdagi || 1);
  function summa(A, h) { let x = 0, c = 0; h.qatorlar.forEach(q => { const p = P(A, q.partiya); x += kol(A, q) * p.xarid; c += kol(A, q) * p.chakana; }); return { xarid: x, chakana: c, qqs: x - x / 1.12, soni: h.qatorlar.length }; }
  AdminSim.vozvratSumma = (A, post) => (A.D.m3 ? A.D.m3.vozvratlar : []).filter(v => v.post === post && v.holat === 'Активированный').reduce((s, v) => s + summa(A, v).xarid, 0);

  // «sinxronizatsiya»: yuborilgan Списание filialda qo'llanadi (miqdor joriy qoldiqqa moslanadi)
  // Возврат ham «Подтвердить» dan keyin «В ожидании» (asl o3-vozv-hujjat-vozhidanii) — sinxronizatsiyada qo'llanadi
  const vaqtHoz = A => A.D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
  // O'quvchi simulyatsiyasida (window.SIM_TALABA) taymer va «Обновить» sinxronlamaydi — faqat kassadagi «Синхронизация» (majburiy === 'kassa', filial bo'yicha)
  function sinx(A, majburiy, filial) {
    let n = 0;
    if (window.SIM_TALABA && majburiy !== 'kassa') return 0;
    [].concat(M(A).spisaniyalar, M(A).vozvratlar || []).forEach(s => {
      if (s.holat !== 'В ожидании' || (!majburiy && Date.now() - s.yuborildi < 20000)) return;
      if (filial && s.filial && s.filial !== filial) return;
      s.qatorlar.forEach(q => { const p = P(A, q.partiya); q.dona = Math.min(q.dona, p.dona || 0); p.dona -= q.dona; });
      // «Получено в торговой точке» — sana va vaqt (asl o3-spis-hujjat-aktiv: «20.05.2026 09:16»)
      s.qatorlar = s.qatorlar.filter(q => q.dona > 0); s.holat = 'Активированный'; s.qabul = s.ozgardi && s.ozgardi.length > 10 ? A.D.bugun + ' ' + s.ozgardi.slice(11, 16) : vaqtHoz(A); n++;
    });
    if (n) A.saqla(); return n;
  }

  function royxat(A, bd, tur, holat) {
    const { D, h } = A; const K = KONF[tur]; sinx(A);
    let tanl = null, q = '';
    const ruy = () => M(A)[K.ruy].filter(x => (!holat || x.holat === holat) && (!q || String(x.raqam).includes(q) || (x.izoh || '').toLowerCase().includes(q))).slice().reverse();
    const belgi = s => s === 'Активированный' ? '<span class="st ak"><i style="width:12px;height:12px"></i></span>' : s === 'В ожидании' ? '<span class="st ot"><i style="width:12px;height:12px"></i></span>' : '<span class="st ed"><i style="width:10px;height:12px;border-radius:2px"></i></span>';
    const ust = [{ n: 'Статус', k: x => belgi(x.holat), w: 40 }, { n: 'Док. номер', k: x => x.raqam, o: 'n', w: 70 }, { n: 'Дата', k: x => A.sana(x.sana), w: 80 },
      { n: 'Филиал', k: x => A.filial(x.filial).nom, w: 180 }]
      .concat(tur === 'voz' ? [{ n: 'Поставщик', k: x => A.esc(A.post(x.post).nom || ''), w: 160 }, { n: 'Договор', k: x => A.esc(((A.post(x.post).shartnomalar || []).find(s => s.id === x.shartnoma) || {}).raqam || ''), w: 90 }] : [])
      .concat([{ n: 'Получено в торговой точке', k: x => x.qabul ? A.sanaVaqt(x.qabul) : '', w: 90 }, { n: 'Сумма покупная', k: x => dot(summa(A, x).xarid), o: 'n', w: 110 },
        { n: 'Сумма розничная', k: x => dot(summa(A, x).chakana), o: 'n', w: 110 }, { n: 'Сумма НДС', k: x => dot(summa(A, x).qqs), o: 'n', w: 90 }, { n: 'Кол-во позиций', k: x => x.qatorlar.length, o: 'n', w: 90 },
        { n: 'Примечание', k: x => A.esc(x.izoh), w: 160 }, { n: 'Дата создания', k: x => A.sanaVaqt(x.yaratildi), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 80 },
        { n: 'Дата изменения', k: x => A.sanaVaqt(x.ozgardi || x.yaratildi), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 80 }, { n: '', k: () => A.PEN, w: 30 }]);
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const och = x => A.och(K.doc, x.id);
    // jami (etalon spisanie-royxat / a3-vozvrat-royxat dom): Списание — soni + 3 summa («Кол-во позиций» bo'sh); Возврат — soni + 4 yig'indi; bo'sh ro'yxatda ham «0»
    const tb = A.jadval({ jami: tur === 'spis' ? ['Сумма покупная', 'Сумма розничная', 'Сумма НДС'] : true, jamiBosh: true, ustunlar: ust, qatorlar: ruy(), tanlangan: x => x === tanl, onRow: x => { if (tanl === x) return och(x); tanl = x; tb.qayta(ruy()); pastCh(); },
      ichki: (tr, x) => { tr.ondblclick = () => och(x); tr.querySelector('.pen').onclick = () => och(x); } });
    tepa.appendChild(tb);
    // «В документе» — qator tanlanmaguncha faqat sarlavha (asl spisanie-royxat: «⌄ В документе», jadvalsiz)
    function pastCh() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:22px;font-weight:600;font-size:12px;padding:3px 8px;background:#fff">⌄ В документе</div>';
      if (tanl) past.appendChild(A.jadval({ jami: true, inset: '22px 6px 6px 6px', ustunlar: qatorUst(A, tur, false).slice(0, 9), qatorlar: tanl.qatorlar }));
    }
    pastCh();
    // asl «Списание» ro'yxati (etalon spisanie-royxat, 1.1.7): «Создать» — «+»siz, «Обновить» — och ko'k, belgisiz
    const yng = tur === 'spis' ? A.tugma('Обновить', 'lt', () => { sinx(A); A.yangila(); A.xabar('Обновлено'); }) : A.yangilaTugma(() => { sinx(A); A.yangila(); });
    A.sarlavha(K.nom, { qm: true, tugmalar: [A.tugma('Создать', '', () => yangi(A, tur), tur !== 'spis'), yng, A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w')), A.filtrTugma(), A.qidiruv(v => { q = v; tb.qayta(ruy()); })] });
    A.m3Jadval = tb;
  }
  AdminSim.sahifa('spisanie', (A, bd, holat) => royxat(A, bd, 'spis', holat));
  AdminSim.sahifa('vozvrat', (A, bd, holat) => royxat(A, bd, 'voz', holat));

  // «Списание | Новый» uslubi — asl oyna (etalon/dom/spisanie-yangi.html: dialog 650px, col-4/col-8, tugmalar 48% — qizil rgb(230,20,58), primary ko'k)
  function spUslub(A) {
    const d = A.app.ownerDocument; if (d.getElementById('sp-uslub')) return;
    const st = d.createElement('style'); st.id = 'sp-uslub';
    st.textContent = `.ad .md.sp-md { border-radius:8px; }
.ad .md.sp-md .mh { height:52px; padding:10px 18px 0 20px; font-size:17px; color:#1F2937; }
.ad .md.sp-md .mh small { font-size:13.5px; color:#1F2937; margin-left:2px; }
.ad .md.sp-md .mh .x { width:31px; height:28px; border:1px solid #676B92; border-radius:3px; }
.ad .md.sp-md .mh .x svg { stroke:#676B92; }
.ad .md.sp-md .mb { padding:12px 20px 4px; }
.ad .md.sp-md .sp-row { gap:20px; } .ad .md.sp-md .sp-row .sp-dt { flex:0 0 calc(33.33% - 14px); } .ad .md.sp-md .sp-row .sp-fl { flex:1; }
.ad .md.sp-md .fld { margin-bottom:14px; position:relative; }
.ad .md.sp-md .fld label { font-size:12px; color:#4B5563; margin-bottom:5px; }
.ad .md.sp-md .fld input, .ad .md.sp-md .fld select { height:32px; border-color:#9AA0A8; font-size:13.5px; color:#1F2937; padding:0 10px; }
.ad .md.sp-md .fld input[readonly] { background:#fff; color:#1F2937; }
.ad .md.sp-md .fld select { background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 0h10L5 5z' fill='%23666'/%3E%3C/svg%3E") right 12px center/9px 5px no-repeat; padding-right:30px; }
.ad .md.sp-md .fld textarea { height:44px; border-color:#9AA0A8; }
.ad .md.sp-md .sp-cal { position:absolute; right:8px; bottom:6px; pointer-events:none; line-height:0; }
.ad .md.sp-md .mf { padding:10px 22px 20px; gap:12px; }
.ad .md.sp-md .mf .btn { flex:0 0 48% !important; min-width:0; height:29px; font-size:13px; font-weight:500; letter-spacing:.3px; border-radius:3px; }
.ad .md.sp-md .mf .btn.rd { background:rgb(230,20,58); } .ad .md.sp-md .mf .btn:not(.rd) { background:#3A75D6; }
.ad .md.sp-md .mf.sp-bir { justify-content:center; }
.ad .md.sp-md .sp-row.sp-yarim .sp-dt { flex:1; }
.ad .md.sp-md .fld.sp-fk input, .ad .md.sp-md .fld.sp-fk select { border-color:#2F6BCE; box-shadow:0 0 0 1px #2F6BCE; }
.ad .md.sp-md .sp-clr { position:absolute; bottom:8px; right:30px; display:none; line-height:0; pointer-events:none; }
.ad .md.sp-md .sp-dt .sp-clr { right:36px; }
.ad .md.sp-md .fld.sp-fk.sp-v .sp-clr { display:block; }
.ad .md.sp-md .fld select.kr-up { background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 5h10L5 0z' fill='%23666'/%3E%3C/svg%3E"); }
.ad .md.sp-md .fld .sp-bugun { position:absolute; right:2px; bottom:-17px; font-size:11.5px; color:#2F6BCE; cursor:pointer; }
.ad .md.sp-md .sp-pos { font-size:15px; color:#4B5563; margin:4px 0 8px; }
.ad .md.sp-md.sp-flt .fld { margin-bottom:20px; }
.ad .kr-dd.sp-dd { padding:4px 0; } .ad .kr-dd.sp-dd > div { height:32px; padding:0 14px; font-size:11px; }`;
    d.head.appendChild(st);
  }
  // maydon fokusi (asl MUI): ko'k ramka; qiymat bo'lsa — ko'k ✕ (tozalash) belgisi
  const CLR = '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="10" fill="#2F6BCE"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const CAL = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4B5563" d="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1"/></svg>';
  function fokusla(A, F) {
    const qiy = f => f.classList.toggle('sp-v', !!(f.inp && f.inp.value));
    Object.values(F).forEach(f => { if (f && f.classList && f.inp && f.inp.tagName !== 'TEXTAREA') { f.appendChild(A.h('span', 'sp-clr', CLR)); qiy(f); } });
    return key => { Object.values(F).forEach(f => { if (f && f.classList) { f.classList.remove('sp-fk'); if (f.inp) qiy(f); } }); if (key && F[key]) F[key].classList.add('sp-fk'); };
  }
  // sana maydoni — matn + kalendar belgisi (asl), tanlov ISO qiymatda
  function sanaMaydon(A, lbl, iso) {
    const f = A.maydon(lbl, 'text', iso ? A.sana(iso) : ''); f.inp.readOnly = true; f.inp.iso = iso || ''; f.classList.add('sp-dt');
    f.appendChild(A.h('span', 'sp-cal', CAL)); return f;
  }
  // ochiluvchi ro'yxat — asl MUI: maydondan torroq (≈½), ichkariroqdan boshlanadi, mayda shrift (etalon a3-spis-filial)
  AdminSim.spDd = (A, fld, items, on) => {
    const m = AdminSim.ddOch(A, fld, items, on); const r = (fld.inp || fld).getBoundingClientRect();
    m.classList.add('sp-dd'); m.style.minWidth = '0'; m.style.width = Math.round(r.width * 0.5) + 'px'; m.style.left = Math.round(r.left + r.width * 0.115) + 'px';
    m.style.top = (r.bottom + 6) + 'px';
    [...m.children].forEach(d => { d.onclick = () => { const i = fld.inp; i.value = d.dataset.v; i.dispatchEvent(new (i.ownerDocument.defaultView.Event)('change')); AdminSim.ddYop(A); }; });
    const md = fld.closest('.md'); if (md && md.spFok) md.spFok(fld.spKey);
    return m;
  };

  function yangi(A, tur) {
    const { D, h } = A; const K = KONF[tur]; const t = h('div');
    const fil = D.filiallar.map(f => [f.id, A.filNom(f.id)]);
    const F = {};
    F.sana = sanaMaydon(A, 'Дата', D.bugun);
    // Филиал — bo'sh (asl a3-spis-yangi, a3-vozvrat-yangi)
    F.fil = A.maydon('Филиал', 'select', '', { variantlar: [['', '']].concat(fil) }); F.fil.classList.add('sp-fl');
    if (tur === 'voz') {
      // asl «Возврат поставщику | Новый» (a3-vozvrat-yangi, a3-vozvrat-toldirilgan): Дата | Филиал (teng), Поставщик ▼, Договор ▼ («<nom> №<raqam> от <YYYY-MM-DD>»), Примечание, «Сохранить» markazda
      F.post = A.maydon('Поставщик', 'select', '', { variantlar: [['', '']].concat(D.postavshiklar.filter(p => p.faol).map(p => [p.id, p.nom])) });
      F.shart = A.maydon('Договор', 'select', '', { variantlar: [['', '']] });
      F.post.inp.onchange = (() => { F.shart.inp.innerHTML = '<option value=""></option>' + (A.post(F.post.inp.value).shartnomalar || []).map(s => `<option value="${s.id}">${A.esc(s.nom)} №${A.esc(s.raqam)} от ${s.sana}</option>`).join(''); });
      const r = h('div', 'row sp-row sp-yarim'); r.append(F.sana, F.fil); t.append(r, F.post, F.shart);
    } else {
      // asl «Списание | Новый» (etalon spisanie-yangi + spisanie-novyi-modal): Дата (1/3, kalendar belgisi) | Филиал (2/3, bo'sh, ▼); ostida Примечание
      const r = h('div', 'row sp-row'); r.append(F.sana, F.fil); t.appendChild(r);
    }
    F.izoh = A.maydon('Примечание', 'textarea', ''); t.appendChild(F.izoh);
    Object.entries(F).forEach(([k, f]) => { f.spKey = k; });
    const saqla = (hammasi) => {
      if (tur === 'voz' && !F.post.inp.value) { F.post.xato('Выберите поставщика'); return false; }
      if (tur === 'spis' && !F.fil.inp.value) { F.fil.xato('Выберите филиал'); return false; }
      if (hammasi && !F.izoh.inp.value.trim()) { F.izoh.xato('Примечание обязательно'); return false; }
      const Mm = M(A); const x = { id: tur + (++Mm.sanoq[K.sanoq]) + '_' + Date.now() % 10000, raqam: 400 + Mm.sanoq[K.sanoq], sana: F.sana ? (F.sana.inp.iso || F.sana.inp.value) : D.bugun, filial: F.fil.inp.value,
        post: F.post ? F.post.inp.value : '', shartnoma: F.shart ? F.shart.inp.value : '', izoh: F.izoh.inp.value, holat: 'Редактируется', qatorlar: [], yaratildi: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) };
      if (hammasi) D.partiyalar.filter(p => p.filial === x.filial && p.dona > 0).forEach(p => x.qatorlar.push({ partiya: p.id, dona: p.dona, vaqt: x.yaratildi }));
      // «Сохранить» → avval bo'sh hujjat («Редактируется»), «Подбор товаров» — hujjatdagi tugmadan (asl a3-spis-hujjat, a3-vozvrat-hujjat; T-17)
      Mm[K.ruy].push(x); A.saqla(); A.xabar('Успешно'); A.och(K.doc, x.id);
    };
    const tug = tur === 'spis' ? [['Списать все позиции', 'rd', () => saqla(true)], ['Сохранить', '', () => saqla(false)]] : [['Сохранить', '', () => saqla(false)]];
    const md = A.modal(K.nom + ' | Новый', t, { w: 540, keng: true, tugmalar: tug });
    spUslub(A); md.el.classList.add('sp-md');
    if (tur === 'voz') md.el.querySelector('.mf').classList.add('sp-bir');
    md.el.querySelector('.mh span').innerHTML = `${K.nom} <small>| Новый</small>`;
    const fok = fokusla(A, F); md.el.spFok = fok;
    // tanlov o'zgarsa — o'sha maydon fokusda (✕ bilan); oyna ochilganda — «Дата» (asl: avtofokus)
    [F.fil, F.post, F.shart].forEach(f => { if (!f) return; f.inp.addEventListener('change', () => { AdminSim.ddYop(A); fok(f.spKey); });
      f.inp.onmousedown = e => { e.preventDefault(); AdminSim.spDd(A, f, [...f.inp.options].filter(o => o.value).map(o => [o.value, o.textContent]), f.inp.value); }; });
    fok('sana');
    A.m3Forma = Object.assign({ el: md.el, fok }, F);
  }

  // hujjat qatorlari (etalon a3-spis-hujjat-tovar / a3-vozvrat-hujjat dom): Списание — «Сумма покупная/розничная», «Ставка НДС %»; Возврат — summalarsiz, «НДС ставка»;
  // belgilash (checkbox) ustuni — faqat tahrirlanadigan hujjatda (asl faollashgan hujjatda yo'q, o3-spis-hujjat-aktiv)
  function qatorUst(A, tur, tahrir) {
    const t = q => A.tovar(P(A, q.partiya).tovar);
    return (tahrir ? [{ n: '', nh: '<span class="kr-cb"></span>', k: () => '<span class="kr-cb"></span>', w: 24 }] : []).concat([
      { n: 'Наименование', k: q => A.esc(t(q).nom), w: 230 }, { n: 'Производитель', k: q => A.esc(t(q).ich), w: 120 }, { n: 'Страна', k: q => MAML[t(q).ich] || '', w: 80 },
      { n: 'Кол-во', k: q => A.fmtq(kol(A, q)), o: 'n', w: 60 }, { n: 'Покупная цена', k: q => dot(P(A, q.partiya).xarid), o: 'n', w: 90 }, { n: 'Розничная цена', k: q => dot(P(A, q.partiya).chakana), o: 'n', w: 90 }],
      tur === 'voz' ? [] : [{ n: 'Сумма покупная', k: q => dot(kol(A, q) * P(A, q.partiya).xarid), o: 'n', w: 100 }, { n: 'Сумма розничная', k: q => dot(kol(A, q) * P(A, q.partiya).chakana), o: 'n', w: 100 }], [
      { n: 'Срок годности', k: q => A.sana(P(A, q.partiya).muddat), w: 90 }, { n: 'Серия', k: q => P(A, q.partiya).seriya, w: 70 }, { n: 'Штрих-код', k: q => t(q).shtrix, w: 110 },
      { n: tur === 'voz' ? 'НДС ставка' : 'Ставка НДС %', k: () => 12, o: 'n', w: 50 }, { n: 'Дата создания', k: q => A.sanaVaqt(q.vaqt), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 60 },
      { n: 'Дата изменения', k: q => A.sanaVaqt(q.vaqt), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 60 }, { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 90 }]);
  }
  // qizil savatcha (asl: qatorni o'chirish, «Подбор товаров» katagi)
  const SAVAT = '<svg viewBox="0 0 24 24" width="15" height="15"><path fill="#E31B23" d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6zM19 4h-3.5l-1-1h-5l-1 1H5v2h14z"/></svg>';

  // ======================= HUJJAT =======================
  function hujjat(A, bd, id, tur) {
    const { D, h } = A; const K = KONF[tur]; sinx(A);
    const x = M(A)[K.ruy].find(z => z.id === id); if (!x) return A.och(K.menyu);
    A.toliq(true);
    const tahrir = x.holat === 'Редактируется'; const S = summa(A, x);
    A.sarlavha(K.nom, { orqaga: () => A.och(K.menyu), tugmalar: (tahrir ? [A.tugma('Удалить', 'rd', () => AdminSim.ochirOyna(A, () => { M(A)[K.ruy] = M(A)[K.ruy].filter(z => z !== x); A.saqla(); A.och(K.menyu); }))] : [])
      .concat([A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))]) });
    const ust0 = h('div', 'kr-top'); bd.appendChild(ust0);
    const tg = h('div', 'kr-lt');
    const bAkt = A.tugma('Активировать', '', aktiv), bRed = A.tugma('Редактировать', 'kr-wb', () => tahrir ? tahrirOyna() : A.xabar('Документ активирован', 'w'));
    const bYig = h('span', 'kr-yig', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#2C5BB8" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h12M4 12h9M4 18h12M20 8l-4 4 4 4"/></svg>');
    if (tahrir) tg.append(bAkt, bRed); tg.append(bYig); ust0.appendChild(tg);
    const dc = h('div', 'dc kr-dc'); bd.appendChild(dc);
    const crd = h('div', 'crd kr-crd');
    const f = (l, v) => `<div class="fld"><label>${l}</label><input readonly value="${A.esc(v)}"></div>`;
    const holIk = x.holat === 'Активированный' ? '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="#22A45D"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.2" fill="none"/></svg>'
      : x.holat === 'В ожидании' ? '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="#F08C2B"/><path d="M12 7v5l3 2" stroke="#fff" stroke-width="2.2" fill="none"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="#9AA3AF"><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5" fill="#C9CFD8"/></svg>';
    const sh = ((A.post(x.post).shartnomalar || []).find(s => s.id === x.shartnoma)) || {};
    crd.insertAdjacentHTML('beforeend', `<div class="fld"><label>Статус</label><div class="kr-st">${holIk}${x.holat}</div></div>${f('Филиал', A.filial(x.filial).nom)}
      <div class="row">${f('Док. номер', x.raqam)}${f('Дата', A.sana(x.sana))}</div>
      ${tur === 'voz' ? f('Поставщик', A.post(x.post).nom || '') + f('Договор', sh.nom || '') + f('Номер договора', sh.raqam ? `№${sh.raqam} от ${A.sana(sh.sana)}` : '') + f('Получено в торговой точке', x.qabul ? A.sanaVaqt(x.qabul) : '') : ''}
      ${f('Сумма покупная', dot(S.xarid))}${f('Сумма розничная', dot(S.chakana))}${f('Сумма НДС', dot(S.qqs))}${f('Кол-во позиций', x.qatorlar.length)}
      ${tur === 'spis' ? f('Получено в торговой точке', x.qabul ? A.sanaVaqt(x.qabul) : '') : ''}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(x.izoh || '')}</textarea></div>${f('Создано', 'apteka (' + A.sanaVaqt(x.yaratildi) + ')')}${f('Изменено', 'apteka (' + A.sanaVaqt(x.ozgardi || x.yaratildi) + ')')}`);
    const dr = h('div', 'dr'); dc.append(crd, dr);
    const ap = h('div', 'kr-ap');
    let qq = '';
    const qd = A.qidiruv(v => { qq = v; jad.qayta(qat()); }); qd.classList.add('kr-q');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.onclick = () => { sinx(A); A.yangila(); };
    ap.append(qd, yan);
    if (tahrir) { const b = A.tugma('Подбор товаров', 'gr', () => A.och(K.podbor, x.id)); b.classList.add('kr-bb'); b.appendChild(h('span', 'kr-bi', '<svg viewBox="0 0 24 24" width="14" height="14"><rect x="2" y="2" width="20" height="20" rx="4" fill="#fff"/><path d="M10 7l5 5-5 5" stroke="#1F2937" stroke-width="2.6" fill="none"/></svg>')); ap.appendChild(b); }
    ust0.appendChild(ap);
    const qat = () => x.qatorlar.filter(q => !qq || A.tovar(P(A, q.partiya).tovar).nom.toLowerCase().includes(qq));
    const ust = qatorUst(A, tur, tahrir).concat(tahrir ? [{ n: '', k: () => `<span data-d style="cursor:pointer;line-height:0;display:inline-block">${SAVAT}</span>`, w: 24 }] : []);
    const jad = A.jadval({ jami: true, jamiBosh: true, inset: '6px', ustunlar: ust, qatorlar: qat(), ichki: (tr, q) => { const d = tr.querySelector('[data-d]'); if (d) d.onclick = () => { x.qatorlar = x.qatorlar.filter(z => z !== q); A.saqla(); A.yangila(); }; } });
    dr.appendChild(jad);
    // jami qatori A.jadval({ jami: true }) dan — ikkinchisi qo'shilmaydi (3.6 sifat nazorati, T-01)
    A.m3Doc = { x, jad, bAkt };

    function aktiv() {
      if (!x.qatorlar.length) return A.xabar('В документе нет товаров', 'e');
      // asl «Уведомление об активации» (o3-spis-aktivatsiya-dialog, o3-vozv-aktivatsiya-dialog): ✕ yo'q, «!», sarlavha, qizil matn, Отменить / Подтвердить — dialog ichida
      // (umumiy «Уведомление об …» uslubi — A.modal, 3.14 «Уведомление об удалении» bilan bir xil)
      const md = A.modal('Уведомление об активации', '<div>Вы не можете вернуть свое действие</div>',
      { w: 400, tugmalar: [['Отменить', 'wh'], ['Подтвердить', 'wh', () => {
        x.ozgardi = vaqtHoz(A);
        // Списание ham, Возврат ham → «В ожидании» (filialga yuborildi) + «Успешно»; sinxronizatsiyadan keyin «Активированный»
        x.holat = 'В ожидании'; x.yuborildi = Date.now();
        A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
      md.el.classList.add('akt-md'); const [b1, b2] = md.el.querySelectorAll('.mf .btn');
      A.m3Akt = { el: md.el, b1, b2 };
    }
    function tahrirOyna() {
      const t = h('div'); const izoh = A.maydon('Примечание', 'textarea', x.izoh || ''); t.appendChild(izoh);
      A.modal(K.nom + ' | Редактировать', t, { w: 400, tugmalar: [['Сохранить', '', () => { x.izoh = izoh.inp.value; A.saqla(); A.yangila(); }]] });
    }
  }
  AdminSim.sahifa('spisDoc', (A, bd, id) => hujjat(A, bd, id, 'spis'));
  AdminSim.sahifa('vozDoc', (A, bd, id) => hujjat(A, bd, id, 'voz'));

  // ======================= ПОДБОР ТОВАРОВ =======================
  function podbor(A, bd, id, tur) {
    const { D, h } = A; const K = KONF[tur];
    const x = M(A)[K.ruy].find(z => z.id === id); if (!x) return A.och(K.menyu);
    A.toliq(true);
    let tab = 'Все', q = '', postF = tur === 'voz' ? x.post : '';
    A.sarlavha(K.nom, { orqaga: () => A.och(K.doc, x.id) });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ' <span style="font-size:12px;font-weight:600">| Подбор товаров</span>');
    const ap = h('div', null, null, 'position:absolute;left:6px;right:6px;top:6px;height:36px;background:#fff;display:flex;align-items:center;gap:8px;padding:0 8px');
    const tabs = h('div', null, null, 'display:flex;gap:24px;margin-right:auto');
    ['Все', 'В документе', 'Не в документе'].forEach(n => { const s = h('span', null, n); s.style.cssText = 'cursor:pointer;padding:8px 0;color:' + (n === tab ? '#1F2937;border-bottom:2px solid #2C5BB8' : '#9AA3AF'); s.onclick = () => { tab = n; [...tabs.children].forEach(z => z.style.cssText = 'cursor:pointer;padding:8px 0;color:#9AA3AF'); s.style.cssText = 'cursor:pointer;padding:8px 0;color:#1F2937;border-bottom:2px solid #2C5BB8'; tb.qayta(ruy()); }; tabs.appendChild(s); });
    const qd = A.qidiruv(v => { q = v; const r = ruy(); tb.qayta(r); }); qd.style.width = '220px';
    const yan = A.tugma('⟳', 'lt', () => tb.qayta(ruy()));
    ap.append(tabs, qd, yan, A.filtrTugma(tur === 'voz' ? filtr : null));
    bd.appendChild(ap);
    const kirimPost = p => (D.kirimlar.find(k => k.id === p.kirim) || {}).post;
    const manba = () => D.partiyalar.filter(p => p.filial === x.filial && p.dona > 0 && (!postF || kirimPost(p) === postF));
    const qd0 = p => (x.qatorlar.find(z => z.partiya === p.id) || {}).dona || 0;
    const ruy = () => manba().filter(p => (tab === 'Все' || (tab === 'В документе') === (qd0(p) > 0)) && (!q || A.tovar(p.tovar).nom.toLowerCase().includes(q) || A.tovar(p.tovar).shtrix.includes(q)))
      .sort((a, b) => A.tovar(a.tovar).nom.localeCompare(A.tovar(b.tovar).nom, 'ru'));
    function setQ(p, dona) {
      dona = Math.max(0, Math.min(p.dona, Math.round(dona)));
      const r = x.qatorlar.find(z => z.partiya === p.id);
      if (dona <= 0) x.qatorlar = x.qatorlar.filter(z => z !== r); else if (r) r.dona = dona; else x.qatorlar.push({ partiya: p.id, dona, vaqt: D.bugun + ' ' + new Date().toTimeString().slice(0, 5) });
      A.saqla();
    }
    // «Доступно» — kiritilgan miqdor ayirilgan qoldiq (asl a3-spis-podbor-kiritilgan: 10 → 8); jami — ko'rsatilgan qoldiqlar yig'indisi (asl a3-spis-podbor-vdok: 8)
    const qol = p => p.dona - qd0(p);
    const dost = p => { const d = qol(p), u = Math.floor(d / p.qadoqdagi), s = d % p.qadoqdagi; return (u ? u + ' уп' : '') + (u && s ? '. ' : '') + (s ? s + ' шт.' : '') || '0'; };
    const nats = p => (p.chakana / p.xarid - 1) * 100;
    const ortNats = r => r.length ? dot(r.reduce((s, p) => s + nats(p), 0) / r.length) + '%' : '0%';
    const T = p => A.tovar(p.tovar);
    // ustunlar — etalon dom: Списание (a3-spis-podbor) va Возврат (a3-vozvrat-podbor) tartibi har xil
    const U = {
      nom: { n: 'Наименование', nh: '<b>Наименование</b> <span style="font-size:10px;color:#374151">↑<sup>1</sup></span>', k: p => A.esc(T(p).nom), w: 260 },
      ich: { n: 'Производитель', k: p => A.esc(T(p).ich), w: 160 }, str: { n: 'Страна', k: p => MAML[T(p).ich] || '', w: 90 }, srok: { n: 'Срок годн.', k: p => A.sana(p.muddat), w: 80 },
      d1: { n: 'Доступно', k: p => `<span data-all style="cursor:pointer">${A.fmtq(qol(p) / p.qadoqdagi)} →</span>`, o: 'n', w: 70, cls: () => 'gbg', jm: r => A.fmtq(r.reduce((s, p) => s + qol(p) / p.qadoqdagi, 0)) },
      d2: { n: 'Доступно', k: p => dost(p), o: 'n', w: 70, cls: () => 'gbg' },
      u: { n: K.ust, k: p => { const v = Math.floor(qd0(p) / p.qadoqdagi); return `<span class="sp-ci${qd0(p) > 0 ? ' sp-ok' : ''}"><input class="ci" data-u value="${v}">${qd0(p) > 0 ? `<i data-del>${SAVAT}</i>` : ''}</span>`; }, w: 80, cls: () => 'ybg' },
      s: { n: K.ust + ' (шт)', k: p => p.qadoqdagi > 1 ? `<input class="ci" data-s value="${qd0(p) % p.qadoqdagi}">` : '', w: 80, cls: p => p.qadoqdagi > 1 ? 'ybg' : '' },
      forma: { n: 'Форма выпуска', k: p => FORMA(T(p).nom), w: 90 }, kup: { n: 'Кол-во в упаковке', k: p => p.qadoqdagi, o: 'n', w: 90, cls: () => 'kbg' },
      xar: { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 90 }, nat: { n: 'Наценка', k: p => dot(nats(p)) + '%', o: 'n', w: 60, jm: ortNats },
      cha: { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 90 },
      // «Сумма покупная/розничная» (faqat Возврат) — qaytarilayotgan miqdor × narx (asl etalonda bo'sh ro'yxat; mazmuni — taxmin)
      sx: { n: 'Сумма покупная', k: p => dot(qd0(p) / p.qadoqdagi * p.xarid), o: 'n', w: 100 }, sc: { n: 'Сумма розничная', k: p => dot(qd0(p) / p.qadoqdagi * p.chakana), o: 'n', w: 100 },
      seriya: { n: 'Серия', k: p => p.seriya || '', w: 80 },
    };
    const ustP = tur === 'voz'
      ? [U.nom, U.ich, U.str, U.srok, U.d1, U.d2, U.u, U.s, U.kup, U.xar, U.nat, U.cha, U.sx, U.sc, { n: 'НДС ставка', k: () => 12, o: 'n', w: 60 }, U.forma, U.seriya]
      : [U.nom, U.ich, U.srok, U.d1, U.d2, U.u, U.s, U.forma, U.kup, U.xar, U.nat, U.cha, { n: 'Ставка НДС %', k: () => 12, o: 'n', w: 70 }];
    const tb = A.jadval({ inset: '48px 6px 6px 6px', qatorlar: ruy(), jami: tur === 'voz' ? ['Сумма покупная', 'Сумма розничная'] : [], jamiBosh: true, ustunlar: ustP,
      ichki: (tr, p) => {
        const u = tr.querySelector('[data-u]'), s = tr.querySelector('[data-s]');
        const yoz = () => { setQ(p, Math.round(num(u.value) * p.qadoqdagi) + (s ? num(s.value) : 0)); tb.qayta(ruy()); };
        u.onchange = yoz; if (s) s.onchange = yoz;
        [u, s].forEach(z => z && (z.onkeydown = e => { if (e.key === 'Enter') z.blur(); }));
        tr.querySelector('[data-all]').onclick = () => { setQ(p, p.dona); tb.qayta(ruy()); };
        const dl = tr.querySelector('[data-del]'); if (dl) dl.onclick = () => { setQ(p, 0); tb.qayta(ruy()); };
      } });
    if (!A.app.ownerDocument.getElementById('sp-ci-uslub')) { const st = A.app.ownerDocument.createElement('style'); st.id = 'sp-ci-uslub';
      st.textContent = '.ad .sp-ci{position:relative;display:block}.ad .sp-ci.sp-ok input.ci{border:1.5px solid #22A45D;padding-right:18px}.ad .sp-ci i{position:absolute;right:3px;top:50%;transform:translateY(-50%);line-height:0;cursor:pointer;font-style:normal}'; A.app.ownerDocument.head.appendChild(st); }
    bd.appendChild(tb);
    A.m3Podbor = { tb, setQ, ruy };
    function filtr() {
      // asl «Фильтр» (a3-vozvrat-podbor-filtr, dom): Товар ▼ (bo'sh), Производитель ▼ (bo'sh), Поставщик ▼, «Поступление» (oddiy kulrang), Дата с («Сегодня» ostida) | Дата по; Сбросить | Сохранить
      const t = h('div'); const F = {};
      F.tv = A.maydon('Товар', 'select', '', { variantlar: [['', '']].concat(D.tovarlar.map(z => [z.id, z.nom])) }); F.ich = A.maydon('Производитель', 'select', '', { variantlar: [['', '']].concat([...new Set(D.tovarlar.map(z => z.ich))].map(z => [z, z])) });
      F.ps = A.maydon('Поставщик', 'select', postF, { variantlar: [['', '']].concat(D.postavshiklar.map(z => [z.id, z.nom])) });
      t.append(F.tv, F.ich, F.ps, h('div', 'sp-pos', 'Поступление'));
      F.dan = sanaMaydon(A, 'Дата с', ''); F.gacha = sanaMaydon(A, 'Дата по', '');
      const bug = h('span', 'sp-bugun', 'Сегодня'); bug.onclick = () => { F.dan.inp.value = A.sana(D.bugun); F.dan.inp.iso = D.bugun; }; F.dan.appendChild(bug);
      const r = h('div', 'row sp-row sp-yarim'); r.append(F.dan, F.gacha); t.appendChild(r);
      const md = A.modal('Фильтр', t, { w: 480, keng: true, tugmalar: [['Сбросить', 'rd', () => { postF = ''; tb.qayta(ruy()); }], ['Сохранить', '', () => { postF = F.ps.inp.value; q = F.tv.inp.value ? A.tovar(F.tv.inp.value).nom.toLowerCase() : ''; tb.qayta(ruy()); }]] });
      spUslub(A); md.el.classList.add('sp-md', 'sp-flt');
      const fok = fokusla(A, F); md.el.spFok = fok; Object.entries(F).forEach(([k, f]) => { f.spKey = k; });
      [F.tv, F.ich, F.ps].forEach(f => { f.inp.addEventListener('change', () => { AdminSim.ddYop(A); fok(f.spKey); });
        f.inp.onmousedown = e => { e.preventDefault(); AdminSim.spDd(A, f, [...f.inp.options].filter(o => o.value).map(o => [o.value, o.textContent]), f.inp.value); }; });
      fok('tv'); A.m3Filtr = Object.assign({ el: md.el, fok }, F);
    }
  }
  AdminSim.sahifa('spisPodbor', (A, bd, id) => podbor(A, bd, id, 'spis'));
  AdminSim.sahifa('vozPodbor', (A, bd, id) => podbor(A, bd, id, 'voz'));

  // «Отчеты» → «1. Текущие остатки» (3.3: bo'sh «Подбор» bo'lsa — «Поставщик» ustunidan tovar qaysi firmadan kelganini topish).
  // Ustunlar tartibi — qismlar/D.md → 1 (22.1 [05:51]); «Розничная цена» ustuni — taxmin (videoda «Наценка» dan chiqadi deyilgan). Asl kadr (etalon) yo'q.
  // Filtr soddalashtirilgan: filial — A.ostSoz.filial (standart «Аптека №1»); qidiruv nom bo'yicha. Video uchun: A.ostQidir(v), A.ostSur(ustunNomi).
  AdminSim.sahifa('otchet-ostatki', (A, bd) => {
    const { D, h } = A; const S = A.ostSoz || (A.ostSoz = { filial: 'f2', q: '' });
    const kp = p => (D.kirimlar.find(k => k.id === p.kirim) || {});
    const oid = t => 1000 + D.tovarlar.indexOf(t) * 37 % 9000;
    const ruy = () => D.partiyalar.filter(p => p.dona > 0 && (!S.filial || p.filial === S.filial) && (!S.q || (A.tovar(p.tovar).nom || '').toLowerCase().includes(S.q)))
      .sort((a, b) => (A.tovar(a.tovar).nom || '').localeCompare(A.tovar(b.tovar).nom || '') || (a.muddat || '').localeCompare(b.muddat || ''));
    const T = p => A.tovar(p.tovar), up = p => p.dona / (p.qadoqdagi || 1);
    const upT = (n, qd) => { const u = Math.floor(n / qd), s = n - u * qd; return `${u} уп${s ? '. ' + s + ' шт.' : ''}`; };
    const nats = p => p.xarid ? (p.chakana / p.xarid - 1) * 100 : 0;
    const kq = p => { const q = (kp(p).qatorlar || []).find(z => z.tovar === p.tovar); return q ? q.qadoqSoni : ''; };
    const kat = p => /Амоксициллин|Азитромицин|Цефтриаксон|Аспирин Кардио/.test(T(p).nom || '') ? 'Rx (Рецептурные)' : 'OTC (Безрецептурные)';
    // ustunlar — etalon a3-ostatki-ibuprofen (dom, 1.1.7) tartibida; mazmuni nusxada yo'q ustunlar bo'sh (Мин. остаток, Балл, Место хранения …)
    const ust = [
      { n: '', nh: '<span class="kr-cb"></span>', k: () => '<span class="kr-cb"></span>', w: 24 }, { n: 'Партия', k: p => 300 + D.partiyalar.indexOf(p) % 700, o: 'n', w: 54 },
      { n: 'Oson ID', k: p => dot(oid(T(p)) * 100 + 34, 0), o: 'n', w: 70 },
      { n: 'Наименование', nh: '<b>Наименование</b> <span style="font-size:10px">↑<sup>1</sup></span>', k: p => A.esc(T(p).nom), w: 230 }, { n: 'Производитель', k: p => A.esc(T(p).ich || ''), w: 140 },
      { n: 'Филиал', k: p => A.esc(A.filial(p.filial).nom || ''), w: 120 }, { n: 'Срок годности', k: p => A.sana(p.muddat), w: 84 }, { n: 'Серия', k: p => p.seriya || '', w: 70 },
      { n: 'Остаток', k: p => A.fmtq(up(p)), o: 'n', w: 64, jm: r => A.fmtq(r.reduce((s, p) => s + up(p), 0)) }, { n: 'Остаток', k: p => upT(p.dona, p.qadoqdagi || 1), o: 'n', w: 76 },
      { n: 'Покупная цена', k: p => dot(p.xarid), o: 'n', w: 90 }, { n: 'Мин. остаток', k: () => '', o: 'n', w: 70 },
      { n: 'Наценка', k: p => dot(nats(p)) + '%', o: 'n', w: 64, jm: r => dot(r.length ? r.reduce((s, p) => s + nats(p), 0) / r.length : 0) + '%' }, { n: 'Розничная цена', k: p => dot(p.chakana), o: 'n', w: 90 },
      { n: 'Реф. цена', k: p => T(p).referent ? dot(T(p).referent) : '', o: 'n', w: 74 }, { n: 'Дата реф. цен', k: () => '', w: 80 }, { n: 'ставка НДС', k: () => 12, o: 'n', w: 60 },
      { n: 'Сумма покупная', k: p => dot(p.xarid * up(p)), o: 'n', w: 100 }, { n: 'Сумма розничная', k: p => dot(p.chakana * up(p)), o: 'n', w: 100 },
      { n: 'Балл', k: () => '', w: 50 }, { n: 'Тип (балл)', k: () => '', w: 70 }, { n: 'Уровень (балл)', k: () => '', w: 80 },
      { n: 'Кол-во в упаковке', k: p => p.qadoqdagi, o: 'n', w: 80 }, { n: 'Мин. кол-во для продажи', k: () => '', o: 'n', w: 90 }, { n: 'Штрих-код', k: p => T(p).shtrix || '', w: 110 },
      { n: 'ИКПУ (МХИК)', k: p => T(p).ikpu || '', w: 130 }, { n: 'Временный ИКПУ (МХИК)', k: () => '', w: 110 }, { n: 'Ед. изм. из tasnif', k: () => '', w: 110 },
      { n: 'Кол-во поставки', k: p => kq(p), o: 'n', w: 80 }, { n: 'Кол-во поставки', k: p => kq(p) === '' ? '' : kq(p) + ' уп', o: 'n', w: 80 },
      { n: 'Дата поставки', k: p => A.sana(p.kirimSana || kp(p).sana), w: 84 }, { n: 'Поставщик', k: p => A.esc(A.post(kp(p).post).nom || ''), w: 150 },
      { n: 'Тип поставки', k: p => p.kirim ? 'Приход' : 'Оприходование', w: 100 },
      { n: 'Брон. кол-во', k: () => '0', o: 'n', w: 74, jm: () => '0' }, { n: 'Брон. кол-во', k: () => '0 уп', o: 'n', w: 74 },
      { n: 'Место хранения', k: () => '', w: 90 }, { n: 'Условия хранения', k: () => 'При температуре не выше +25°С.', w: 150 },
      { n: 'Страна', k: p => MAML[T(p).ich] || '', w: 100 }, { n: 'Форма выпуска', k: p => FORMA(T(p).nom || ''), w: 100 }, { n: 'Категория', k: kat, w: 140 },
      { n: '', k: () => `<span style="display:inline-flex;gap:10px;align-items:center"><i style="font-family:Georgia,serif;font-weight:700;font-size:15px;color:#111">i</i>${A.PEN}</span>`, w: 60 },
    ];
    // asboblar (etalon a3-ostatki-postavshik): Действия ▾ (nofaol) | Поиск (F2) | ⟳ (ko'k belgili) | Фильтр (qizil nuqta) | Экспорт EXCEL; «?» yo'q, chap menyusiz
    const fT = A.filtrTugma(() => A.xabar('Фильтр: филиал — ' + A.filNom(S.filial), 'w')); fT.querySelectorAll('svg,.fsep').forEach(e => e.remove());
    const qd = A.qidiruv(v => { S.q = v; tb.qayta(ruy()); });
    const dey = A.tugma('Действия', 'gh'); dey.disabled = true; dey.style.cssText += ';opacity:.55;cursor:default'; dey.insertAdjacentHTML('beforeend', ' <span style="font-size:9px">▾</span>');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>', 'background:#4A8FEA');
    yan.onclick = () => { A.yangila(); A.xabar('Обновлено'); };
    A.toliq(true);
    A.sarlavha('Текущие остатки', { orqaga: () => A.och('otchet'), tugmalar: [dey, qd, yan, fT, A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))] });
    if (S.q) qd.querySelector('input').value = S.q;
    const tb = A.jadval({ jami: ['Сумма покупная', 'Сумма розничная'], ustunlar: ust, qatorlar: ruy() });
    bd.appendChild(tb);
    A.ostQidir = v => { S.q = v.toLowerCase(); qd.querySelector('input').value = v; tb.qayta(ruy()); };
    A.ostSur = nom => { const tw = tb.querySelector('.tw'), th = [...tb.querySelectorAll('thead th')].find(x => x.textContent.trim() === nom); if (tw && th) tw.scrollLeft = Math.max(0, th.offsetLeft - 260); };
  });

  AdminSim.m3Sinx = A => { const n = sinx(A, true); A.yangila(); return n; };
  window.AdminSpis = { summa, sinx };
  (AdminSim.kassaSinxlar = AdminSim.kassaSinxlar || []).push((A, c) => ({ 'списание': sinx(A, 'kassa', c.filial) }));
})();
