// Admin simulyatsiyasi — «Дистрибуция» (3.12–3.13) va «Отчеты → Потребность» (3.10–3.11).
// 01.12 (3.12/3.13 fidbeki): oynalar haqiqiy Admin 1.1.7 etaloni bo'yicha qayta chizildi — oson-kassa-kurs/admin/etalon/distr-royxat, distr-yangi,
//   distr-podbor-filial, distr-podbor-sana, distr-podbor-tovar (+ dom/). «Сохранить» dan keyin hujjat va «Подбор товаров» O'ZI ochiladi.
//   «Подбор товаров»: Филиалы — «Завершить» (qizil) / «Следующий»; Товары — «Назад» (to'q sariq) / «Применить». Производители/Бренды tugmalari — etaloni yo'q (Назад/Следующий, taxmin).
//   «Добавить подбор в док.» → «Дистрибуция | Подбор товаров» sahifasi (12.2 [11:58]: qatorlarni tekshirish/o'zgartirish) → orqaga — hujjat.
//   «Автоподбор», «Подбор товаров | Добавление» va «Уведомление об активации» etaloni yo'q — 12.2 transkripti bo'yicha (B.md 12.2).
// Qoidalar: B.md 12.1, 12.2. Taqsimlash: «по доли» — ehtiyoj ulushi bo'yicha (jami ombordan ko'p bo'lsa), «по приоритету» — ustuvorlik tartibida to'liq.
// Faollashtirilgach har filialga alohida «Исходящее перемещение» (izoh «distribute #N»). Partiya tanlash videoda aytilmagan — muddati yaqini birinchi (taxmin).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const num = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };
  const M = A => AdminM3.tayyorla(A.D);
  const vaqt = D => D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
  AdminSim.submenyu('distr', [['distr', 'Все'], ['distr:Редактируется', 'Редактируются'], ['distr:Активированный', 'Активированные'], ['distr-fil', 'По филиалам']]);
  const MAML = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Индия', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Индия', 'Берлин-Хеми': 'Германия',
    'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Словения', 'Санофи': 'Франция', 'Джонсон': 'Франция', 'Мерк': 'Германия', 'ГСК': 'Швейцария', 'Ядран': 'Хорватия', 'Биотики': 'Россия',
    'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };
  const P = (A, id) => A.D.partiyalar.find(p => p.id === id) || {};
  const kol = (A, q) => q.dona / (A.tovar(q.tovar).qadoq || 1);
  const summa = (A, x) => { let s = 0, c = 0; x.qatorlar.forEach(q => { const p = P(A, q.partiya); s += kol(A, q) * (p.xarid || 0); c += kol(A, q) * (p.chakana || 0); }); return { xarid: s, chakana: c, qqs: s - s / 1.12 }; };
  const KAL = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4B5563" d="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1"/></svg>';
  const QALAM = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#616161" d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"/></svg>';
  const LUPA = '<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#616161" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z"/></svg>';
  const HUJ = '<svg viewBox="0 0 24 24" width="18" height="18" fill="#9AA3AF"><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5" fill="#C9CFD8"/></svg>';
  const OK = '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="9" fill="#22A45D"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2.2" fill="none"/></svg>';
  // 02.12 audit: ⚙ (ustun sozlamasi), qizil 🗑 (mdi-delete), ≡ (Редактировать yonidagi ikonka tugma)
  const GEAR = '<span class="ds-gear"><svg viewBox="0 0 24 24" width="17" height="17"><path fill="#9AA6B8" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg></span>';
  const DEL = '<span class="ds-del"><svg viewBox="0 0 24 24" width="15" height="15"><path fill="#FF1744" d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"/></svg></span>';
  const CLR = '<svg viewBox="0 0 24 24" width="21" height="21"><circle cx="12" cy="12" r="10" fill="#3873D3"/><path d="M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const MENU = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#3873D3" d="M3 6h18v2H3zm0 5h12v2H3zm0 5h18v2H3zm14-4l4-3v6z"/></svg>';
  const olQ = (A, fn) => { const s = A.qidiruv(fn || (() => {})); s.classList.add('ds-ol'); return s; };   // asl: «Поиск (F2)» — chegarali maydon

  // asl oynalar uslubi (etalon/dom: Vuetify dialog — 650px «Новый», 1200px «Подбор товаров», 600px «Дата прихода»; primary #3873D3, error #FF5252, Завершить rgb(254,57,57), orange darken-1 #FB8C00)
  function uslub(A) {
    const d = A.app.ownerDocument; if (d.getElementById('ds-uslub')) return;
    const st = d.createElement('style'); st.id = 'ds-uslub';
    st.textContent = `
.ad .md.ds-v { border-radius:6px; }
.ad .md.ds-v .mh { height:56px; padding:14px 22px 0 24px; font-size:19px; color:#1F2937; }
.ad .md.ds-v .mh small { font-size:15px; color:#1F2937; margin-left:2px; }
.ad .md.ds-v .mh .x { width:38px; height:34px; border:1px solid #676B92; border-radius:3px; display:grid; place-items:center; }
.ad .md.ds-v .mh .x svg { stroke:#676B92; width:18px; height:18px; }
.ad .md.ds-v .mb { padding:14px 24px 6px; }
.ad .md.ds-v .fld { margin-bottom:16px; position:relative; }
.ad .md.ds-v .fld label { font-size:13.5px; color:#4B5563; margin-bottom:6px; }
.ad .md.ds-v .fld input, .ad .md.ds-v .fld select { height:40px; border:1px solid #9AA0A8; border-radius:3px; font-size:15px; color:#1F2937; padding:0 12px; background:#fff; }
.ad .md.ds-v .fld select { background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 5'%3E%3Cpath d='M0 0h10L5 5z' fill='%23666'/%3E%3C/svg%3E") right 14px center/10px 5px no-repeat; padding-right:34px; -webkit-appearance:none; appearance:none; }
.ad .md.ds-v .fld textarea { height:56px; border:1px solid #9AA0A8; border-radius:3px; }
.ad .md.ds-v .ds-row { display:flex; gap:24px; } .ad .md.ds-v .ds-row .ds-dt { flex:0 0 calc(33.33% - 16px); } .ad .md.ds-v .ds-row .ds-fl { flex:1; }
.ad .md.ds-v .ds-clr { position:absolute; right:38px; bottom:10px; line-height:0; cursor:pointer; }
.ad .md.ds-v .fld select:focus { outline:none; border:2px solid #3873D3; padding-left:11px; }
.ad .md.ds-v .ds-cal { position:absolute; right:10px; bottom:9px; pointer-events:none; line-height:0; }
.ad .md.ds-v .mf { padding:6px 24px 22px; display:flex; justify-content:center; gap:16px; }
.ad .md.ds-v .mf .btn { height:36px; font-size:14.5px; font-weight:500; letter-spacing:.5px; border-radius:3px; min-width:0; }
.ad .md.ds-yangi .mf .btn { width:50%; flex:none !important; background:#3873D3; }
.ad .md.ds-pod .mb { padding:0 24px; display:flex; flex-direction:column; height:640px; }
.ad .ds-prx { font-size:13.5px; color:#616161; display:flex; align-items:center; gap:10px; height:30px; }
.ad .ds-prx [data-p] { cursor:pointer; line-height:0; }
.ad .ds-bar { display:flex; align-items:center; height:64px; margin-bottom:10px; }
.ad .ds-tabs { display:flex; height:48px; }
.ad .ds-tab { position:relative; padding:0 24px; display:grid; place-items:center; font-size:14px; letter-spacing:1px; color:#6B7280; cursor:pointer; border-bottom:2px solid transparent; }
.ad .ds-tab.on { color:#1F2937; border-bottom-color:#3873D3; background:rgba(56,115,211,.06); }
.ad .ds-tab .bdg { position:absolute; right:0; top:2px; width:20px; height:20px; border-radius:50%; background:#FF5252; color:#fff; font-size:11px; display:grid; place-items:center; letter-spacing:0; }
.ad .ds-srch { margin-left:auto; width:312px; height:42px; border:1px solid #9AA0A8; border-radius:3px; display:flex; align-items:center; padding:0 12px; font-size:15px; color:#757575; justify-content:space-between; }
.ad .ds-tw { flex:1; border:1px solid #E0E0E0; border-radius:2px; overflow:auto; position:relative; display:flex; flex-direction:column; } .ad .ds-tw table { flex:none; } .ad .ds-tw .pg { margin-top:auto; }
.ad .ds-tw table { width:100%; border-collapse:collapse; }
.ad .ds-tw th { height:30px; font-size:12px; font-weight:700; color:#374151; text-align:left; padding:0 6px; border-bottom:1px solid #E0E0E0; border-right:1px solid #EEEEEE; position:sticky; top:0; background:#fff; }
.ad .ds-tw td { height:27px; font-size:15px; color:#1F2937; padding:0 6px; border-bottom:1px solid #EEEEEE; border-right:1px solid #EEEEEE; white-space:nowrap; }
.ad .ds-tw td.n { text-align:right; }
.ad .ds-tw tr.on td { background:#E8F1FD; }
.ad .ds-tw .cb { width:34px; text-align:center; padding:0; }
.ad .ds-tw .cb input { width:19px; height:19px; accent-color:#3873D3; margin:0; vertical-align:middle; }
.ad .ds-tw td.in { padding:1px 2px; } .ad .ds-tw td.in input { width:100%; height:24px; border:1px solid #E3E7EC; background:#F5F7FA; border-radius:2px; text-align:right; padding:0 6px; font-size:14px; }
.ad .ds-tw .pg { position:sticky; bottom:0; background:#fff; padding:8px 12px; font-size:13px; color:#374151; display:flex; gap:16px; align-items:center; justify-content:flex-end; border-top:1px solid #EEEEEE; }
.ad .ds-note { color:#FF5252; font-size:14px; margin:14px 0 0; height:20px; }
.ad .md.ds-pod .mf { padding:22px 24px 26px; gap:34px; }
.ad .md.ds-pod .mf .btn { width:31%; flex:none !important; height:38px; }
.ad .btn.ds-zav { background:rgb(254,57,57); } .ad .btn.ds-naz { background:#FB8C00; } .ad .btn.ds-pr { background:#3873D3; }
.ad .md.ds-sana .ds-row { gap:28px; } .ad .md.ds-sana .ds-row .fld { flex:1; }
.ad .md.ds-sana .ds-seg { position:absolute; right:0; bottom:-24px; color:#3873D3; font-size:14px; cursor:pointer; }
.ad .md.ds-sana .mb { padding-bottom:22px; }
.ad .md.ds-sana .mf .btn { width:48%; flex:none !important; height:38px; } .ad .md.ds-sana .mf .btn.rd { background:#FF5252; } .ad .md.ds-sana .mf .btn:not(.rd) { background:#3873D3; }
.ad .md.ds-avto .mb { padding-top:6px; }
.ad .md.ds-avto .fld { margin-bottom:10px; }
.ad .md.ds-avto .ds-gr { font-size:13.5px; color:#4B5563; margin:4px 0 6px; }
.ad .md.ds-avto label.rad { font-size:14.5px; margin:3px 0; } .ad .md.ds-avto label.chk { font-size:14.5px; margin:6px 0 10px; }
.ad .md.ds-avto .mf .btn { width:48%; flex:none !important; height:36px; } .ad .md.ds-avto .mf .btn.rd { background:rgb(254,57,57); } .ad .md.ds-avto .mf .btn:not(.rd) { background:#3873D3; }
.ad .ds-split { position:absolute; top:6px; bottom:6px; width:12px; background:#C9D1DB; cursor:col-resize; display:grid; place-items:center; z-index:2; }
.ad .ds-split:before { content:''; position:absolute; left:5px; top:0; bottom:0; width:2px; background:#5B6B84; }
.ad .ds-split i { position:relative; width:8px; height:42px; border-radius:3px; background:#5B6B84; }
.ds-ddl { position:fixed; z-index:60; background:#fff; border:1px solid #9AA3AF; box-shadow:0 4px 14px rgba(0,0,0,.18); font-size:13px; color:#1F2937; }
.ds-ddl .ddv { padding:5px 8px; white-space:nowrap; } .ds-ddl .ddv.cur { background:#E8EEF8; }
/* 02.12 audit (farqlar-d): etalon a3-distr-* bo'yicha qo'shimchalar */
.ad .srch.ds-ol { width:190px; height:30px; border:1px solid #9AA0A8; border-radius:3px; padding:0 8px; justify-content:space-between; }
.ad .btn.ds-off { background:rgba(0,0,0,.12) !important; color:rgba(0,0,0,.26) !important; pointer-events:none; box-shadow:none; }
.ad .ds-tw td.in input.ds-set { border:2px solid #4CAF50; background:#fff; padding-right:22px; }
.ad .ds-tw td.in { position:relative; } .ad .ds-tw td.in .ds-del, .ad table.g td .ds-del { position:absolute; right:4px; top:50%; transform:translateY(-50%); line-height:0; cursor:pointer; }
.ad table.g td.ds-kp { position:relative; padding-right:20px; }
.ad .md.ds-sana input.ds-fk { border:2px solid #3873D3 !important; }
.ad .md.ds-avto .fld.ds-lr { display:flex; align-items:flex-start; gap:12px; margin-bottom:14px; }
.ad .md.ds-avto .fld.ds-lr label { flex:0 0 calc(66.6% - 6px); margin:8px 0 0; font-size:14.5px; color:#1F2937; line-height:1.45; }
.ad .md.ds-avto .fld.ds-lr input { flex:1 1 0; width:0; min-width:0; text-align:right; }
.ad .md.ds-avto .ds-i { font:italic 700 16px Georgia,serif; color:#3873D3; margin-left:14px; }
.ad .md.ds-avto .mf { justify-content:flex-end; gap:16px; } .ad .md.ds-avto .mf .btn { width:30% !important; }
.ad .ds-oh { padding:4px 8px 0; font-size:12px; color:#1F2937; }
.ad .ds-oh .t { font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.ad .ds-oh .g { display:flex; gap:22px; align-items:flex-start; margin-top:2px; }
.ad .ds-oh .g > div { display:flex; flex-direction:column; gap:2px; }
.ad .ds-oh .g input { width:62px; height:20px; border:1px solid #CBD2DB; border-radius:2px; text-align:right; padding:0 4px; font-size:12px; }
.ad .ds-gear { line-height:0; display:flex; justify-content:flex-end; }
.ad .kr-ic.ds-menu { background:#fff; border:1px solid #3873D3; }
.ad .md.ds-pod .mf.ds-3 { gap:20px; } .ad .md.ds-pod .mf.ds-3 .btn { width:30%; }`;
    d.head.appendChild(st);
  }

  // ======================= RO'YXAT (etalon distr-royxat) =======================
  AdminSim.sahifa('distr', (A, bd, holat) => {
    const { D, h } = A; const Mm = M(A); uslub(A);
    if (A.joriy === 'distr' && holat === 'fil') holat = null;
    let tanl = null, q = '';
    const ruy = () => Mm.distrlar.filter(x => (!holat || x.holat === holat) && (!q || String(x.raqam).includes(q) || (x.izoh || '').toLowerCase().includes(q))).slice().reverse();
    const ust = [{ n: 'Статус', k: x => x.holat === 'Активированный' ? OK : HUJ, w: 46 },
      { n: 'Док. номер', k: x => x.raqam, o: 'n', w: 74 }, { n: 'Из филиала', k: x => A.filial(x.dan).nom, w: 140 }, { n: 'Дата', k: x => A.sana(x.sana), w: 100 },
      { n: 'Кол-во позиций', k: x => x.qatorlar.length, o: 'n', w: 110 }, { n: 'Сумма покупная', k: x => dot(summa(A, x).xarid), o: 'n', w: 120 }, { n: 'Сумма розничная', k: x => dot(summa(A, x).chakana), o: 'n', w: 120 },
      { n: 'Сумма НДС', k: x => dot(summa(A, x).qqs), o: 'n', w: 90 }, { n: 'Примечание', k: x => A.esc(x.izoh), w: 200 }, { n: 'Дата создания', k: x => A.sanaVaqt(x.yaratildi), w: 120 },
      { n: 'Кем создан', k: () => 'apteka', w: 80 }, { n: 'Дата изменения', k: x => A.sanaVaqt(x.ozgardi || x.yaratildi), w: 120 }, { n: 'Кем изменен', k: () => 'apteka', w: 80 },
      { n: '', nh: GEAR, k: () => A.PEN, w: 30 }];   // asl (etalon a3-distr): + «Дата изменения», «Кем изменен», ⚙
    const tepa = h('div', null, null, 'position:absolute;left:0;right:0;top:0;height:58%'), past = h('div', null, null, 'position:absolute;left:0;right:0;top:58%;bottom:0');
    bd.append(tepa, past);
    const och = x => A.och('distrDoc', x.id);
    const tb = A.jadval({ jami: true, ustunlar: ust, qatorlar: ruy(), tanlangan: x => x === tanl, onRow: x => { if (tanl === x) return och(x); tanl = x; tb.qayta(ruy()); pastCh(); },
      ichki: (tr, x) => { tr.ondblclick = () => och(x); const p = tr.querySelector('.pen'); if (p) p.onclick = () => och(x); } });
    tepa.appendChild(tb);
    function pastCh() {
      past.innerHTML = '<div style="position:absolute;left:6px;right:6px;top:0;height:26px;font-weight:600;font-size:13px;padding:4px 8px;background:#fff">⌄ В документе</div>';
      // asl (etalon a3-distr «В документе»): hujjat qatorlarining hamma ustunlari — … Сумма покупная/розничная, Срок годности, Серия, НДС ставка, Дата создания/изменения, Кем создан/изменен, Порядковый номер ввода
      past.appendChild(A.jadval({ jami: true, inset: '26px 6px 6px 6px', qatorlar: tanl ? tanl.qatorlar : [], ustunlar: qatorUst(A, tanl || {}, false) }));
    }
    pastCh();
    A.sarlavha('Дистрибуция', { qm: true, tugmalar: [A.tugma('Создать', '', yangi), A.yangilaTugma(), A.filtrTugma(), olQ(A, v => { q = v; tb.qayta(ruy()); })] });
    // «Дистрибуция | Новый» — etalon distr-yangi: dialog 650px; Дата (1/3, kalendar) | Из филиала (2/3, bo'sh ▼); ostida Примечание; faqat «Сохранить» (yarim kenglik, markazda)
    function yangi() {
      const t = h('div');
      const sana = A.maydon('Дата', 'text', A.sana(D.bugun)); sana.inp.readOnly = true; sana.inp.iso = D.bugun; sana.classList.add('ds-dt'); sana.appendChild(h('span', 'ds-cal', KAL));
      const dan = A.maydon('Из филиала', 'select', '', { variantlar: [['', '']].concat(D.filiallar.map(f => [f.id, A.filNom(f.id)])) }); dan.classList.add('ds-fl');
      // etalon a3-distr-yangi-toldirilgan: filial tanlangach maydon ichida ko'k ⓧ (tozalash) ▼ yonida
      const clr = h('span', 'ds-clr', CLR); dan.appendChild(clr);
      const clrY = () => { clr.style.display = dan.inp.value ? '' : 'none'; }; clrY();
      dan.inp.addEventListener('change', clrY); clr.onclick = () => { dan.inp.value = ''; clrY(); };
      const r = h('div', 'ds-row'); r.append(sana, dan); t.appendChild(r);
      const iz = A.maydon('Примечание', 'textarea', ''); t.appendChild(iz);
      const md = A.modal('Дистрибуция | Новый', t, { w: 650, tugmalar: [['Сохранить', '', () => {
        if (!dan.inp.value) { dan.xato ? dan.xato('Выберите филиал') : A.xabar('Выберите филиал', 'e'); return false; }
        const x = { id: 'ds' + (++Mm.sanoq.distr) + '_' + Date.now() % 10000, raqam: Mm.sanoq.distr, sana: sana.inp.iso, dan: dan.inp.value, izoh: iz.inp.value, holat: 'Редактируется', filiallar: [], ichlar: [], tovarlar: [], tanlov: {}, qatorlar: [], yaratildi: vaqt(D) };
        Mm.distrlar.push(x); A.saqla(); A.xabar('Успешно'); A.och('distrDoc', x.id);
        podborBosh(A, x);   // v2 (1.1.7): «Подбор товаров» hujjat yaratilishi bilan o'zi ochiladi (etalon distr-podbor-filial)
      }]] });
      md.el.classList.add('ds-v', 'ds-yangi');
      md.el.querySelector('.mh span').innerHTML = 'Дистрибуция <small>| Новый</small>';
      A.distrForma = { el: md.el, sana, dan, iz };
    }
  });
  AdminSim.sahifa('distr-fil', (A, bd) => {
    const Mm = M(A); A.sarlavha('Дистрибуция — По филиалам');
    const r = []; Mm.distrlar.filter(x => x.holat === 'Активированный').forEach(x => (x.peremlar || []).forEach(pid => { const p = A.D.peremesheniyalar.find(z => z.id === pid); if (p) r.push({ x, p }); }));
    bd.appendChild(A.jadval({ qatorlar: r, ustunlar: [{ n: 'Дистрибуция №', k: z => z.x.raqam, o: 'n', w: 100 }, { n: 'В филиал', k: z => A.filial(z.p.ga).nom, w: 180 },
      { n: 'Перемещение №', k: z => z.p.raqam, o: 'n', w: 110 }, { n: 'Статус', k: z => z.p.holatKir === 'Активированный' ? '<span style="color:#22A45D">✓ Получено</span>' : '<span style="color:#F08C2B">● Отправлено</span>', w: 120 }, { n: 'Позиций', k: z => z.p.qatorlar.length, o: 'n' }] }));
  });

  // hujjat qatorlari ustunlari (etalon dom/distr-hujjat: № В филиал Наименование Производитель Партия Кол-во Покупная цена Наценка Розничная цена Сумма покупная Сумма розничная Срок годности Серия НДС ставка …)
  const qatorUst = (A, x, tahrir) => [{ n: 'В филиал', k: q => A.filial(q.filial).nom, w: 120 }, { n: 'Наименование', k: q => A.esc(A.tovar(q.tovar).nom), w: 230 },
    { n: 'Производитель', k: q => A.esc(A.tovar(q.tovar).ich), w: 120 }, { n: 'Партия', k: q => q.partiya.replace(/^pt/, ''), o: 'n', w: 60 },
    { n: 'Кол-во', k: q => tahrir ? `<input class="ci" data-k value="${A.fmtq(kol(A, q))}" style="width:64px;text-align:right">` : A.fmtq(kol(A, q)), o: 'n', w: 80 },
    { n: 'Покупная цена', k: q => dot(P(A, q.partiya).xarid), o: 'n', w: 90 }, { n: 'Наценка', k: q => { const p = P(A, q.partiya); return p.xarid ? Math.round((p.chakana / p.xarid - 1) * 100) + '%' : ''; }, o: 'n', w: 70 },
    { n: 'Розничная цена', k: q => dot(P(A, q.partiya).chakana), o: 'n', w: 90 }, { n: 'Сумма покупная', k: q => dot(kol(A, q) * (P(A, q.partiya).xarid || 0)), o: 'n', w: 100 },
    { n: 'Сумма розничная', k: q => dot(kol(A, q) * (P(A, q.partiya).chakana || 0)), o: 'n', w: 100 }, { n: 'Срок годности', k: q => A.sana(P(A, q.partiya).muddat), w: 90 },
    { n: 'Серия', k: q => P(A, q.partiya).seriya, w: 70 }, { n: 'НДС ставка', k: () => 12, o: 'n', w: 60 }, { n: 'Дата создания', k: () => A.sanaVaqt(x.yaratildi), w: 110 }, { n: 'Кем создан', k: () => 'apteka', w: 70 },
    { n: 'Дата изменения', k: () => A.sanaVaqt(x.ozgardi || x.yaratildi), w: 110 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 }, { n: 'Порядковый номер ввода', k: (q, i) => i + 1, o: 'n', w: 90 }];

  // ======================= HUJJAT (etalon distr-hujjat — dialog ortida ko'rinadigan qismi + dom) =======================
  AdminSim.sahifa('distrDoc', (A, bd, id) => {
    const { D, h } = A; const x = M(A).distrlar.find(z => z.id === id); if (!x) return A.och('distr');
    uslub(A); A.toliq(true); const tahrir = x.holat === 'Редактируется'; const S = summa(A, x);
    A.sarlavha('Дистрибуция', { orqaga: () => A.och('distr'), tugmalar: [A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))]
      .concat(tahrir ? [A.tugma('Удалить', 'rd', () => AdminSim.ochirOyna(A, () => { M(A).distrlar = M(A).distrlar.filter(z => z !== x); A.saqla(); A.och('distr'); }))]
        : [A.tugma('Показать по филиалам', '', () => A.och('distr-fil'))]) });   // faollashtirilgan (etalon otajon/o3-dis-hujjat-aktiv, 12.2 [13:49]): «Удалить» o'rnida ko'k «Показать по филиалам»
    const ust0 = h('div', 'kr-top'); bd.appendChild(ust0);
    const tg = h('div', 'kr-lt'); if (tahrir) { tg.append(A.tugma('Активировать', '', aktiv), A.tugma('Редактировать', 'kr-wb', tahrirOyna)); tg.appendChild(h('span', 'kr-ic ds-menu', MENU, 'margin-left:6px')); }   // asl: «Редактировать» yonida ≡ ikonka tugma
    else tg.appendChild(h('span', 'kr-ic ds-menu', MENU, 'margin-left:290px'));   // faollashtirilgan (o3-dis-hujjat-aktiv): Активировать/Редактировать yo'q, ≡ o'z joyida qoladi
    ust0.appendChild(tg);
    const dc = h('div', 'dc kr-dc'); bd.appendChild(dc);
    const crd = h('div', 'crd kr-crd');
    const f = (l, v) => `<div class="fld"><label>${l}</label><input readonly value="${A.esc(v)}"></div>`;
    crd.innerHTML = `<div class="fld"><label>Статус</label><div class="kr-st">${x.holat === 'Активированный' ? OK : HUJ}${x.holat}</div></div><div style="display:flex;gap:6px"><div style="flex:1.25">${f('Дата', A.sana(x.sana))}</div><div style="flex:1">${f('Док. номер', x.raqam)}</div></div>${f('Из филиала', A.filial(x.dan).nom)}
      ${f('Сумма покупная', dot(S.xarid))}${f('Сумма розничная', dot(S.chakana))}${f('Сумма НДС', dot(S.qqs))}${f('Кол-во позиций', x.qatorlar.length)}
      <div class="fld"><label>Примечание</label><textarea readonly>${A.esc(x.izoh || '')}</textarea></div>${f('Создано', 'apteka (' + A.sanaVaqt(x.yaratildi) + ')')}${f('Изменено', 'apteka (' + A.sanaVaqt(x.ozgardi || x.yaratildi) + ')')}`;
    const dr = h('div', 'dr'); dc.append(crd, dr);
    const ap = h('div', 'kr-ap');
    const qd = olQ(A); qd.classList.add('kr-q');
    const yan = h('span', 'kr-ic', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>');
    yan.onclick = () => A.yangila(); ap.append(qd, yan);
    if (tahrir) ap.append(A.tugma('Добавить', '', () => A.och('distrQosh', x.id)), A.tugma('Подбор товаров', 'gr', () => podborBosh(A, x)));
    ust0.appendChild(ap);
    // asl (etalon a3-distr-hujjat-qatorlar): № | ☐ | … | Порядковый номер ввода | ⚙
    dr.appendChild(A.jadval({ jami: true, inset: '6px', qatorlar: x.qatorlar, ustunlar: (tahrir ? [{ n: '', nh: '<input type="checkbox" style="width:15px;height:15px;margin:0">', k: () => '<input type="checkbox" style="width:15px;height:15px;margin:0">', w: 26 }] : [])   // faollashtirilganda belgilash ustuni yo'q (o3-dis-hujjat-aktiv)
      .concat(qatorUst(A, x, false), [{ n: '', nh: GEAR, k: () => '' }]) }));
    function aktiv() {
      if (!x.qatorlar.length) return A.xabar('В документе нет товаров', 'e');
      // «Уведомление об активации» (12.2 [12:26]) — asl tasdiq oynasi uslubi (admin.js: «!», qalin sarlavha, Отменить/Подтвердить) + «Активировать исходящее перемещение» belgisi
      // Otajon aka videosida (o3-dis-aktivatsiya-dialog) bu oynada faqat belgi bor — «Вы не можете вернуть свое действие» matni yo'q
      const t = h('div'); const b = A.belgi('Активировать исходящее перемещение', true); b.style.cssText = 'justify-content:center;margin:12px 0 2px;font-size:14px'; t.appendChild(b);
      const md = A.modal('Уведомление об активации', t, { w: 420, keng: true, tugmalar: [['Отменить', 'wh'], ['Подтвердить', '', () => {
        const by = {}; x.qatorlar.forEach(q => { (by[q.filial] = by[q.filial] || []).push({ partiya: q.partiya, dona: q.dona }); });
        x.peremlar = Object.entries(by).map(([fil, qs]) => { const p = AdminSim.peremYarat(A, { dan: x.dan, ga: fil, izoh: 'distribute #' + x.raqam, qatorlar: qs, tekChiq: false, tekKir: false }); if (b.inp.checked) AdminSim.peremAktiv(A, p, false); return p.id; });
        x.holat = 'Активированный'; x.ozgardi = vaqt(D); A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
      A.distrAkt = { el: md.el, b };
    }
    function tahrirOyna() {
      const t = h('div'); const izoh = A.maydon('Примечание', 'textarea', x.izoh || ''); t.appendChild(izoh);
      const md = A.modal('Дистрибуция | Редактировать', t, { w: 650, tugmalar: [['Сохранить', '', () => { x.izoh = izoh.inp.value; A.saqla(); A.yangila(); }]] }); md.el.classList.add('ds-v', 'ds-yangi');
    }
    A.distrDoc = { x };
  });

  // ======================= «ДИСТРИБУЦИЯ | ПОДБОР ТОВАРОВ» (etalon distr-podbor-filial / -sana / -tovar) =======================
  function podborBosh(A, x) {
    const { D, h } = A; uslub(A);
    if (x.tugallanmagan) return A.modal('', '<div style="text-align:center;line-height:1.6"><b>Существует незавершенный подбор товаров. Удалить незавершенный подбор?</b><div style="color:#E31B23;font-size:11px">Вы не можете вернуть свое действие</div></div>',
      { w: 420, keng: true, tugmalar: [['Да, удалить', 'rd', () => { x.tanlov = {}; x.tugallanmagan = false; A.saqla(); setTimeout(() => podborBosh(A, x), 0); }], ['Продолжить подбор', '', () => A.och('distrQosh', x.id)]] });
    const Mm = M(A); let b = 0; const nomlar = ['Филиалы', 'Производители', 'Бренды', 'Товары'];
    const tan = { f: new Set(x.filiallar), i: new Set(x.ichlar), b: new Set(x.brendlar || []), t: new Set(x.tovarlar) };
    const brend = z => z.nom.split(/[\s-]/)[0];
    const t = h('div', null, null, 'display:contents');
    const prx = h('div', 'ds-prx'); const prxCh = () => { prx.innerHTML = `<span>Приход с ${x.kirimDan ? A.sana(x.kirimDan) : '_'} по ${x.kirimGacha ? A.sana(x.kirimGacha) : '_'}</span><span data-p>${QALAM}</span>`; prx.querySelector('[data-p]').onclick = sanaOyna; };
    const bar = h('div', 'ds-bar'), tabs = h('div', 'ds-tabs'), srch = h('div', 'ds-srch', '<span>Поиск (F2)</span>' + LUPA);
    bar.append(tabs, srch);
    const tw = h('div', 'ds-tw'), note = h('div', 'ds-note');
    t.append(prx, bar, tw, note);
    const md = A.modal('Дистрибуция | Подбор товаров', t, { w: 1200 });
    md.el.classList.add('ds-v', 'ds-pod'); md.el.querySelector('.mh span').innerHTML = 'Дистрибуция <small>| Подбор товаров</small>';
    const mf = h('div', 'mf'); md.el.appendChild(mf);
    const tugat = () => {
      x.filiallar = tan.f.size ? [...tan.f] : D.filiallar.filter(f => f.id !== x.dan && f.tur === 'ТТ').map(f => f.id); x.ichlar = [...tan.i]; x.brendlar = [...tan.b];
      x.tovarlar = [...tan.t].length ? [...tan.t] : (tan.b.size ? D.tovarlar.filter(z => tan.b.has(brend(z)) && (!tan.i.size || tan.i.has(z.ich))).map(z => z.id) : []);
      x.tugallanmagan = true; A.saqla(); md.yop(); A.och('distrQosh', x.id);
    };
    const tug = (matn, cls, fn) => { const bt = A.tugma(matn, cls, fn); bt.style.justifyContent = 'center'; return bt; };
    function sanaOyna() {
      const z = h('div'); const a1 = A.maydon('Дата с', 'date', x.kirimDan || ''), a2 = A.maydon('Дата по', 'date', x.kirimGacha || '');
      // asl (etalon distr-podbor-sana): «Дата с» faol (ko'k chegara), bo'sh bo'lsa «дд.мм.гггг»
      if (!x.kirimDan) { a1.inp.type = 'text'; a1.inp.placeholder = 'дд.мм.гггг'; a1.inp.onfocus = () => { a1.inp.type = 'date'; }; } a1.inp.classList.add('ds-fk');
      if (!x.kirimGacha) a2.inp.type = 'text';
      [a1, a2].forEach(a => { if (a.inp.type === 'text') a.appendChild(h('span', 'ds-cal', KAL)); });
      a1.appendChild(h('span', 'ds-seg', 'Сегодня')); a1.querySelector('.ds-seg').onclick = () => { a1.inp.value = D.bugun; };
      const r = h('div', 'ds-row'); r.append(a1, a2); z.appendChild(r);
      const m2 = A.modal('Дата прихода', z, { w: 600, tugmalar: [['Сбросить', 'rd', () => { x.kirimDan = ''; x.kirimGacha = ''; prxCh(); }], ['Применить', '', () => { x.kirimDan = a1.inp.value; x.kirimGacha = a2.inp.value; prxCh(); }]] });
      m2.el.classList.add('ds-v', 'ds-sana'); A.distrSana = { el: m2.el, a1, a2 };
    }
    const tr0 = (cells, on) => `<tr class="${on ? 'on' : ''}">${cells}</tr>`;
    const chiz = () => {
      tabs.innerHTML = '';
      nomlar.forEach((n, i) => { const s = h('span', 'ds-tab' + (i === b ? ' on' : ''), n); s.onclick = () => { b = i; chiz(); }; tabs.appendChild(s);
        const son = [tan.f, tan.i, tan.b, tan.t][i].size; if (son) s.appendChild(h('i', 'bdg', String(son))); });
      let html;
      if (b === 0) {
        html = '<table><thead><tr><th class="cb"></th><th>Наименование &nbsp;↑ 1</th><th style="width:31%">Тип</th><th style="width:13%">Приоритет</th><th style="width:13%">Коэффициент</th></tr></thead><tbody>' +
          D.filiallar.filter(f => f.id !== x.dan).map(f => { const s = Mm.filSozlama[f.id] || (Mm.filSozlama[f.id] = { prioritet: '', koef: '' }); const tt = f.tur === 'ТТ';
            return tr0(`<td class="cb"><label class="chk" data-f="${f.id}" style="margin:0;display:inline-flex"><input type="checkbox"${tan.f.has(f.id) ? ' checked' : ''}><span style="display:none">${A.esc(f.nom)}</span></label></td><td>${A.esc(f.nom)}</td><td>${tt ? 'Торговая точка' : 'Склад'}</td>`
              + (tt ? `<td class="in"><input data-p="${f.id}" value="${s.prioritet}"${s.prioritet !== '' ? ' class="ds-set"' : ''}>${s.prioritet !== '' ? DEL : ''}</td><td class="in"><input data-k="${f.id}" value="${s.koef}"${s.koef !== '' ? ' class="ds-set"' : ''}>${s.koef !== '' ? DEL : ''}</td>` : '<td></td><td></td>'), false); }).join('') + '</tbody></table>';
      } else if (b === 3) {
        const tv = D.tovarlar.filter(z => (!tan.i.size || tan.i.has(z.ich)) && (!tan.b.size || tan.b.has(brend(z))) && A.qoldiq(z.id, x.dan) > 0);
        html = '<table><thead><tr><th class="cb"></th><th>Наименование</th><th style="width:38%">Производитель</th><th style="width:12%">Страна</th><th style="width:8%">Остаток</th></tr></thead><tbody>' +
          tv.map(z => tr0(`<td class="cb"><label class="chk" data-t="${z.id}" style="margin:0;display:inline-flex"><input type="checkbox"${tan.t.has(z.id) ? ' checked' : ''}><span style="display:none">${A.esc(z.nom)}</span></label></td><td>${A.esc(z.nom)}</td><td>${A.esc(z.ich)}</td><td>${MAML[z.ich] || ''}</td><td class="n">${A.fmtq(A.qoldiq(z.id, x.dan) / z.qadoq)}</td>`, false)).join('') +
          `</tbody></table><div class="pg">Строк: <span style="border:1px solid #9AA0A8;border-radius:3px;padding:3px 26px 3px 10px">50 ▾</span><span>1 - ${tv.length} из ${tv.length}</span><span style="letter-spacing:8px;opacity:.6">|‹ ‹ › ›|</span></div>`;
      } else {
        const sat = b === 1 ? [...new Set(D.tovarlar.map(z => z.ich))].sort() : [...new Set(D.tovarlar.filter(z => !tan.i.size || tan.i.has(z.ich)).map(brend))].sort();
        const to = b === 1 ? tan.i : tan.b;
        // asl (etalon a3-distr-podbor-proizv / -brendy): ustunlar «Наименование | Страна | Остаток» + sahifalash; Остаток — ombordagi qoldiq (уп)
        const tv1 = v => D.tovarlar.filter(z => (b === 1 ? z.ich === v : brend(z) === v) && (b === 1 || !tan.i.size || tan.i.has(z.ich)));
        const ost = v => Math.round(tv1(v).reduce((a, z) => a + A.qoldiq(z.id, x.dan) / (z.qadoq || 1), 0));
        const str = v => MAML[(tv1(v)[0] || {}).ich] || '';
        sat.splice(0, sat.length, ...sat.filter(v => ost(v) > 0));   // asl: faqat ombordan qoldig'i borlar
        html = '<table><thead><tr><th class="cb"></th><th>Наименование</th><th style="width:22%">Страна</th><th style="width:12%">Остаток</th></tr></thead><tbody>' + sat.map(v => tr0(`<td class="cb"><label class="chk" data-v="${A.esc(v)}" style="margin:0;display:inline-flex"><input type="checkbox"${to.has(v) ? ' checked' : ''}><span style="display:none">${A.esc(v)}</span></label></td><td>${A.esc(v)}</td><td>${str(v)}</td><td class="n">${ost(v)}</td>`, false)).join('') +
          `</tbody></table><div class="pg">Строк: <span style="border:1px solid #9AA0A8;border-radius:3px;padding:3px 26px 3px 10px">50 ▾</span><span>1 - ${sat.length} из ${sat.length}</span><span style="letter-spacing:8px;opacity:.6">|‹ ‹ › ›|</span></div>`;
      }
      tw.innerHTML = html;
      tw.querySelectorAll('label.chk').forEach(l => { const c = l.querySelector('input'); c.onchange = () => {
        const set = l.dataset.f ? tan.f : l.dataset.t ? tan.t : b === 1 ? tan.i : tan.b, v = l.dataset.f || l.dataset.t || l.dataset.v;
        c.checked ? set.add(v) : set.delete(v); const bd = tabs.children[b].querySelector('.bdg'); const n = set.size;
        if (bd) n ? bd.textContent = n : bd.remove(); else if (n) tabs.children[b].appendChild(h('i', 'bdg', String(n)));
        if (b === 0) tugmalar();
      }; });
      // asl (a3-distr-podbor-prioritet / -koef): qiymat kiritilgan katak — yashil chegara + o'ngda qizil 🗑 (bosilsa tozalanadi)
      const belg = (i, v) => { i.classList.toggle('ds-set', v !== ''); const d0 = i.parentNode.querySelector('.ds-del'); if (v !== '' && !d0) i.insertAdjacentHTML('afterend', DEL); else if (v === '' && d0) d0.remove(); const d1 = i.parentNode.querySelector('.ds-del'); if (d1) d1.onclick = () => { i.value = ''; i.onchange(); }; };
      tw.querySelectorAll('[data-p]').forEach(i => { i.onchange = () => { Mm.filSozlama[i.dataset.p].prioritet = num(i.value) || ''; A.saqla(); belg(i, Mm.filSozlama[i.dataset.p].prioritet); }; belg(i, i.value); });
      tw.querySelectorAll('[data-k]').forEach(i => { i.onchange = () => { Mm.filSozlama[i.dataset.k].koef = num(i.value) || ''; A.saqla(); belg(i, Mm.filSozlama[i.dataset.k].koef); }; belg(i, i.value); });   // koeffitsiyent — eslab qolinadi (12.2 [02:00]), taqsimlashda hali ishlatilmaydi (12.2 [11:27])
      note.textContent = b ? 'Если вы не выберете, будет выбрано все' : '';
      tugmalar();
    };
    // asl (etalon a3-distr-podbor-filial0 / -proizv / -brendy): Филиалы — filial tanlanmaguncha «Завершить» va «Следующий» o'chiq;
    // Производители, Бренды — «Завершить», «Назад», «Следующий»; Товары — «Назад», «Применить»
    function tugmalar() {
      mf.innerHTML = '';
      if (b === 0) { const z = tug('Завершить', 'ds-zav', tugat), s = tug('Следующий', 'ds-pr', () => { b++; chiz(); }); if (!tan.f.size) [z, s].forEach(e => e.classList.add('ds-off')); mf.append(z, s); }
      else if (b < 3) mf.append(tug('Завершить', 'ds-zav', tugat), tug('Назад', 'ds-naz', () => { b--; chiz(); }), tug('Следующий', 'ds-pr', () => { b++; chiz(); }));
      else mf.append(tug('Назад', 'ds-naz', () => { b--; chiz(); }), tug('Применить', 'ds-pr', tugat));
      mf.classList.toggle('ds-3', b === 1 || b === 2);
    }
    prxCh(); chiz();
    A.distrPodbor = { el: md.el, keyingi: () => (b < 3 ? (b++, chiz()) : tugat()), tugat, tab: i => { b = i; chiz(); }, sana: sanaOyna, tan };
  }

  // ======================= ПОДБОР ТОВАРОВ | ДОБАВЛЕНИЕ (etaloni yo'q — 12.2 [02:35], [08:49]–[11:45]) =======================
  AdminSim.sahifa('distrQosh', (A, bd, id) => {
    const { D, h } = A; const Mm = M(A); const x = Mm.distrlar.find(z => z.id === id); if (!x) return A.och('distr');
    uslub(A); A.toliq(true);
    const S = x.avto || (x.avto = { kunlar: 7, sotuvRejim: 'dan', dan: AdminData.kunQosh(D.bugun, -30), minmax: false, usul: 'Распределение по доли', yaxlit: 'Вниз', assort: '', srok: '', otkazKun: 0 });
    let filtr = 'Все', q = '', tanlT = null;
    A.sarlavha('Дистрибуция', { orqaga: () => { A.och('distrDoc', x.id); }, tugmalar: [A.tugma('⟳', 'lt', () => A.yangila()), A.tugma('Автоподбор', 'or', avtoOyna), A.tugma('Добавить подбор в док.', 'gr', qosh)] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ' <span style="font-size:11px;font-weight:600">| Подбор товаров | Добавление</span>');
    const kirimOk = p => { if (!x.kirimDan && !x.kirimGacha) return true; const k = D.kirimlar.find(z => z.id === p.kirim); return k && (!x.kirimDan || k.sana >= x.kirimDan) && (!x.kirimGacha || k.sana <= x.kirimGacha); };
    const manba = t => D.partiyalar.filter(p => p.filial === x.dan && p.tovar === t && p.dona > 0 && kirimOk(p) && (!S.srok || p.muddat > S.srok));
    const tovarlar = D.tovarlar.filter(t => manba(t.id).length && (!x.ichlar.length || x.ichlar.includes(t.ich)) && (!x.tovarlar.length || x.tovarlar.includes(t.id)));
    const EH = {}; x.filiallar.forEach(f => { EH[f] = {}; AdminM3.ehtiyoj(D, { filial: f, dan: S.dan, gacha: D.bugun, kunlar: S.kunlar, otkazKun: S.otkazKun, minmax: S.minmax, yaxlit: 'Без округления' }).forEach(r => { EH[f][r.tovar] = r; }); });
    const ber = (t, f) => (x.tanlov[t] || {})[f] || 0;
    const jamiBer = t => Object.values(x.tanlov[t] || {}).reduce((a, b) => a + b, 0);
    const dostup = t => manba(t).reduce((a, p) => a + p.dona, 0);
    // ikki panel: chap — ombordagi tovarlar, o'ng — tanlangan tovar bo'yicha filiallar; o'rtada aniq ajratuvchi (T-14)
    const CH = 0.42;
    const chap = h('div', null, null, `position:absolute;left:6px;top:6px;bottom:6px;width:calc(${CH * 100}% - 12px);background:#fff`), ong = h('div', null, null, `position:absolute;right:6px;top:6px;bottom:6px;width:calc(${(1 - CH) * 100}% - 12px);background:#fff`);
    const spl = h('div', 'ds-split', '<i></i>'); spl.style.left = `calc(${CH * 100}% - 6px)`;
    bd.append(chap, ong, spl);
    const ap = h('div', null, null, 'height:40px;display:flex;align-items:center;gap:8px;padding:0 6px');
    const fs = h('select', null, ['Все', 'В документе', 'Не в документе'].map(z => `<option>${z}</option>`).join(''), 'height:30px;width:130px;border:1px solid #CBD2DB;border-radius:3px');
    fs.onchange = () => { filtr = fs.value; ch(); };
    const qd = A.qidiruv(v => { q = v; ch(); }); qd.style.marginLeft = 'auto'; qd.style.width = '200px'; ap.append(fs, qd); chap.appendChild(ap);
    let jl, jo;
    function ch() {
      [jl, jo].forEach(z => z && z.remove());
      const ruy = tovarlar.filter(t => (filtr === 'Все' || (filtr === 'В документе') === (jamiBer(t.id) > 0)) && (!q || t.nom.toLowerCase().includes(q)));
      jl = A.jadval({ inset: '40px 0 0 0', qatorlar: ruy, tanlangan: t => t.id === tanlT, onRow: t => { tanlT = t.id; ch(); }, ustunlar: [
        { n: 'Наименование', k: t => A.esc(t.nom), w: 200 }, { n: 'Доступно', k: t => A.fmtq(dostup(t.id) / t.qadoq) + ' уп.', o: 'n', w: 70, cls: () => 'gbg' }, { n: 'Доступно', k: t => A.fmtq(dostup(t.id) / t.qadoq), o: 'n', w: 60, cls: () => 'gbg' },
        { n: 'К перемещению', k: t => jamiBer(t.id) ? A.fmtq(jamiBer(t.id) / t.qadoq) + ' уп.' : '', o: 'n', w: 80, cls: () => 'ybg' }, { n: 'Кол-во в упаковке', k: t => t.qadoq, o: 'n', w: 70, cls: () => 'kbg' },
        { n: 'Производитель', k: t => A.esc(t.ich), w: 120 }, { n: 'Мин. срок годн.', k: t => A.sana(manba(t.id).map(p => p.muddat).sort()[0]), w: 80 },
        // asl (etalon a3-distr-dobavlenie): + «Дата посл. поступления», «Макс. розн. цена», «Страна», ⚙
        { n: 'Дата посл. поступления', k: t => A.sana(manba(t.id).map(p => (D.kirimlar.find(k => k.id === p.kirim) || {}).sana || '').sort().pop()), w: 90 },
        { n: 'Макс. розн. цена', k: t => dot(Math.max(0, ...manba(t.id).map(p => p.chakana || 0))), o: 'n', w: 80 }, { n: 'Страна', k: t => MAML[t.ich] || '', w: 80 }, { n: '', nh: GEAR, k: () => '' }] });
      chap.appendChild(jl);
      const T = tovarlar.find(t => t.id === tanlT);
      // asl (etalon a3-distr-dobavlenie): sarlavha ostida «Дни план.» va «Отказы» — tahrirlanadigan kataklar; «Доступно» / «К перемещению» — «N уп. M шт.»
      const upSht = d => `${Math.floor(d / T.qadoq)} уп. ${d % T.qadoq} шт.`;
      ong.innerHTML = T ? `<div class="ds-oh" style="height:58px"><div class="t">${A.esc(T.nom)} (${A.esc(T.ich)})</div><div class="g"><div>Дни план.:<input data-dk value="${S.kunlar}"></div><div>Отказы<input data-do value="${S.otkazKun}"></div>`
        + `<div>Доступно: <b>${upSht(dostup(T.id))}</b></div><div>К перемещению: <b>${upSht(jamiBer(T.id))}</b>;</div><div>Кол-во в упаковке:<b>${T.qadoq}</b></div></div></div>` : '<div style="height:58px"></div>';
      if (T) { ong.querySelector('[data-dk]').onchange = e => { S.kunlar = num(e.target.value) || S.kunlar; A.saqla(); A.yangila(); }; ong.querySelector('[data-do]').onchange = e => { S.otkazKun = num(e.target.value); A.saqla(); A.yangila(); }; }
      const rows = T ? x.filiallar.map(f => ({ f, r: EH[f][T.id] || { ehtiyoj: 0, qoldiq: AdminM3.qoldiq(D, T.id, f) / T.qadoq, yolda: 0, sotuv: 0, kunlar: 0, kat: '' } })) : [];
      jo = A.jadval({ inset: '58px 0 0 0', qatorlar: rows, ustunlar: [{ n: 'Филиал', nh: 'Филиал <span style="float:right;font-weight:700">↑<sup style="font-size:8px">1</sup></span>', k: z => A.filial(z.f).nom, w: 110 }, { n: 'Кол-во потребности (Сред. продажа)', k: z => A.fmtq(z.r.ehtiyoj), o: 'n', w: 100 },
        { n: 'Потребность до автоскрытия', k: z => z.r.ehtiyoj ? A.fmtq(z.r.ehtiyoj) : '', o: 'n', w: 90 },   // asl: «Кол-во потребности» dan keyin (porog 0 — qiymati bir xil)
        { n: 'К перемещению', k: z => `<input class="ci" data-u value="${A.fmtq(Math.floor(ber(T.id, z.f) / T.qadoq))}">` + (ber(T.id, z.f) ? DEL : ''), w: 80, cls: z => 'ybg' + (ber(T.id, z.f) ? ' ds-kp' : '') },
        { n: 'К перемещению (шт)', k: z => T.qadoq > 1 ? `<input class="ci" data-s value="${ber(T.id, z.f) % T.qadoq}">` : '', w: 80 }, { n: 'Остаток', k: z => A.fmtq(z.r.qoldiq), o: 'n', w: 60, cls: () => 'gbg' },
        { n: 'В пути', k: z => A.fmtq(z.r.yolda), o: 'n', w: 50, cls: () => 'bbg' }, { n: 'Сред. продажа в день', k: z => z.r.kunlar ? A.fmtq(z.r.sotuv / z.r.kunlar) : 0, o: 'n', w: 70 },
        { n: 'Продажи кол-во', k: z => A.fmtq(z.r.sotuv), o: 'n', w: 60 }, { n: 'Присутствие в остатке/день', k: z => z.r.kunlar, o: 'n', w: 80 }, { n: 'ABCDE', k: z => z.r.kat, w: 50 },
        { n: 'Мин. остаток', k: z => (Mm.minmax.find(m => m.tovar === T.id && m.filial === z.f) || {}).min || 0, o: 'n', w: 60 }, { n: 'Макс. остаток', k: z => (Mm.minmax.find(m => m.tovar === T.id && m.filial === z.f) || {}).max || 0, o: 'n', w: 60 },
        { n: 'Учитывать отказы', k: z => A.fmtq(z.r.otkaz || 0), o: 'n', w: 60 }, { n: 'Приоритет', k: z => (Mm.filSozlama[z.f] || {}).prioritet || 0, o: 'n', w: 60 }, { n: 'Коэффициент', k: z => (Mm.filSozlama[z.f] || {}).koef || 0, o: 'n', w: 70 }, { n: '', nh: GEAR, k: () => '' }],
        ichki: (tr, z) => { const u = tr.querySelector('[data-u]'), s = tr.querySelector('[data-s]'); const yoz = () => { (x.tanlov[T.id] = x.tanlov[T.id] || {})[z.f] = Math.max(0, Math.round(num(u.value) * T.qadoq + (s ? num(s.value) : 0))); A.saqla(); ch(); }; u.onchange = yoz; if (s) s.onchange = yoz;
          const dl = tr.querySelector('.ds-del'); if (dl) dl.onclick = () => { u.value = 0; if (s) s.value = 0; yoz(); }; } });
      ong.appendChild(jo);
    }
    ch();
    A.distrQosh = { x, tanla: tid => { tanlT = tid; ch(); }, EH, split: spl };

    // «Автоподбор» (12.2 [03:45]–[08:15]; etaloni yo'q): har katak o'z sarlavhasi bilan, transkriptdagi tartibda
    function avtoOyna() {
      const t = h('div');
      // asl (etalon a3-distr-avtopodbor, -avto-past): «Дни планирования», «Порог…», «Для ассортимента…», «Срок больше», «Учитывать отказы…» — yorliq chapda (2/3), kichik maydon o'ngda (1/3)
      const lr = (lbl, tur, v) => { const f = A.maydon(lbl, tur, v, { n: true }); f.classList.add('ds-lr'); return f; };
      const kn = lr('Дни планирования', 'text', S.kunlar); t.appendChild(kn);
      t.insertAdjacentHTML('beforeend', `<div class="ds-gr">Учитывать продажу для планирования</div>
        <label class="rad"><input type="radio" name="sr" value="qoldiq"${S.sotuvRejim === 'qoldiq' ? ' checked' : ''}>Продажа при присутствии товара остатке</label>
        <label class="rad"><input type="radio" name="sr" value="dan"${S.sotuvRejim === 'dan' ? ' checked' : ''}>Продажа от...</label>`);
      const dn = A.maydon('', 'date', S.dan); dn.style.cssText = 'width:220px;margin-left:26px'; t.appendChild(dn);
      const mm = A.belgi('Учитывать мин/макс', S.minmax); t.appendChild(mm);
      // asl: «Порог автоскрытия потребности» (i) — «Учитывать мин/макс» va «Метод распределения» orasida; qiymati saqlanadi (Otajon aka videosida yo'q — hisobga ta'sir qilmaydi)
      const pr = lr('Порог автоскрытия потребности', 'text', S.porog ?? 0); pr.querySelector('label').insertAdjacentHTML('beforeend', '<span class="ds-i">i</span>'); t.appendChild(pr);
      const us = A.maydon('Метод распределения', 'select', S.usul, { variantlar: [['Распределение по доли', 'Распределение по доли'], ['Распределение по приоритету', 'Распределение по приоритету']] }); t.appendChild(us);
      t.insertAdjacentHTML('beforeend', '<div class="ds-gr">Округление количества</div><div style="margin-bottom:10px">' + [['Без округления', 'Без округления'], ['Вверх', 'Вверх'], ['Вниз', 'Вниз']].map(([v, n]) => `<label class="rad" style="display:inline-flex;margin-right:22px"><input type="radio" name="dy" value="${v}"${S.yaxlit === v ? ' checked' : ''}>${n}</label>`).join('') + '</div>');
      const as = lr('Для ассортимента (уп. если остаток меньше 1 уп.0)', 'text', S.assort), sk = lr('Срок больше', 'date', S.srok), ok = lr('Учитывать отказы за последние (день)', 'text', S.otkazKun);
      t.append(as, sk, ok);
      const md = A.modal('Автоподбор', t, { w: 560, keng: true, tugmalar: [['Отмена', 'rd'], ['Применить', '', () => {
        Object.assign(S, { kunlar: num(kn.inp.value) || 7, sotuvRejim: t.querySelector('input[name=sr]:checked').value, dan: dn.inp.value || S.dan, minmax: mm.inp.checked, usul: us.inp.value,
          yaxlit: t.querySelector('input[name=dy]:checked').value, assort: as.inp.value, srok: sk.inp.value, otkazKun: num(ok.inp.value), porog: num(pr.inp.value) });
        avtoTaqsim(); A.saqla(); A.xabar('Успешно'); A.yangila();
      }]] });
      md.el.classList.add('ds-v', 'ds-avto');
      // «Метод распределения» bosilganda brauzerning ochiq select ro'yxati (video uchun ko'rinadigan nusxa; variant bosilsa tanlanadi)
      const royxat = () => { const sel = us.inp, r = sel.getBoundingClientRect(), dd = sel.ownerDocument; dd.querySelectorAll('.ds-ddl').forEach(e => e.remove());
        const l = h('div', 'ds-ddl'); l.style.cssText = `left:${r.left}px;top:${r.bottom}px;width:${r.width}px`;
        [...sel.options].forEach(o => { const v = h('div', 'ddv' + (o.value === sel.value ? ' cur' : ''), A.esc(o.textContent)); v.onclick = () => { sel.value = o.value; l.remove(); }; l.appendChild(v); });
        dd.body.appendChild(l); return l; };
      A.avtoForma = { el: md.el, kn, dn, mm, pr, us, as, sk, ok, royxat };
    }
    function avtoTaqsim() {
      const EH2 = {}; x.filiallar.forEach(f => { EH2[f] = {}; AdminM3.ehtiyoj(D, { filial: f, dan: S.dan, gacha: D.bugun, kunlar: S.kunlar, otkazKun: S.otkazKun, minmax: S.minmax, yaxlit: 'Без округления' }).forEach(r => { EH2[f][r.tovar] = r; }); });
      x.tanlov = {};
      tovarlar.forEach(t => {
        const ombor = dostup(t.id) / t.qadoq;
        const eh = x.filiallar.map(f => { let e = (EH2[f][t.id] || {}).ehtiyoj || 0; const qol = AdminM3.qoldiq(D, t.id, f) / t.qadoq; if (num(S.assort) && qol < 1 && e < num(S.assort)) e = num(S.assort); return { filial: f, e, prioritet: num((Mm.filSozlama[f] || {}).prioritet) || 99 }; }).filter(z => z.e > 0);
        if (!eh.length || !ombor) return;
        AdminM3.taqsimla(eh, ombor, S.usul).forEach(z => { const b = AdminM3.yaxla(z.ber, S.yaxlit === 'Без округления' ? '' : S.yaxlit); if (b > 0) (x.tanlov[t.id] = x.tanlov[t.id] || {})[z.filial] = Math.round(Math.min(b, ombor) * t.qadoq); });
      });
    }
    // tanlovni hujjatga: har filial uchun kerakli dona — muddati yaqin partiyalardan; so'ng «Дистрибуция | Подбор товаров» sahifasi (12.2 [11:58])
    function qosh() {
      const yangi = [];
      Object.entries(x.tanlov).forEach(([t, fs2]) => {
        const pts = manba(t).slice().sort((a, b) => (a.muddat || '').localeCompare(b.muddat || '')).map(p => ({ p, qol: p.dona }));
        Object.entries(fs2).forEach(([f, dona]) => { let k = dona; pts.forEach(z => { if (k <= 0 || z.qol <= 0) return; const ol = Math.min(k, z.qol); z.qol -= ol; k -= ol; yangi.push({ tovar: t, partiya: z.p.id, filial: f, dona: ol }); }); });
      });
      if (!yangi.length) return A.xabar('Нет товаров для добавления', 'w');
      x.qatorlar = yangi; x.tugallanmagan = false; A.saqla(); A.xabar('Добавлено позиций: ' + yangi.length); A.och('distrTekshir', x.id);
    }
    A.distrQosh.qosh = qosh; A.distrQosh.avto = avtoOyna;
  });

  // ======================= «ДИСТРИБУЦИЯ | ПОДБОР ТОВАРОВ» — hujjatga tushgan qatorlarni tekshirish (12.2 [11:58]–[12:18]; etaloni yo'q) =======================
  AdminSim.sahifa('distrTekshir', (A, bd, id) => {
    const x = M(A).distrlar.find(z => z.id === id); if (!x) return A.och('distr');
    uslub(A); A.toliq(true);
    // asl (etalon a3-distr-podbor-qatorlar): tepada «Поиск (F2)», ⟳, «Фильтр», «Добавить»; ustunlar — На филиал, Наименование ↑1, Производитель, Страна, Партия,
    // Доступно (уп.) | Доступно, К перемещению (🗑) | К перемещению (шт), Кол-во в упаковке, Срок годности, Серия, Покупная цена, Наценка, Розничная цена,
    // Сумма покупная, Сумма розничная, ставка НДС, Дата создания, Кем создан, Дата изменения, Кем изменен, ⚙
    const yan = A.tugma('', 'kr-ic', () => A.yangila()); yan.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>'; yan.style.cssText = 'width:34px;padding:0;justify-content:center';
    const fT = A.filtrTugma(); fT.querySelectorAll('svg,.fsep,.dt').forEach(e => e.remove());
    A.sarlavha('Дистрибуция', { orqaga: () => A.och('distrDoc', x.id), tugmalar: [olQ(A), yan, fT, A.tugma('Добавить', '', () => A.och('distrQosh', x.id))] });
    A.app.querySelector('.hd .tt').insertAdjacentHTML('beforeend', ' <span style="font-size:11px;font-weight:600">| Подбор товаров</span>');
    const D = A.D, qd = q => A.tovar(q.tovar).qadoq || 1, pp = q => P(A, q.partiya);
    // «Доступно» — partiya qoldig'idan hujjatdagi shu partiya qatorlari ayirilgan (etalon: 8 уп. − 2 = 6 уп.)
    const dost = q => Math.max(0, (pp(q).dona || 0) - x.qatorlar.filter(z => z.partiya === q.partiya).reduce((a, z) => a + z.dona, 0)) / qd(q);
    bd.appendChild(A.jadval({ inset: '6px', qatorlar: x.qatorlar, ustunlar: [
      { n: 'На филиал', k: q => A.filial(q.filial).nom, w: 110 }, { n: 'Наименование', nh: 'Наименование <span style="float:right;font-weight:700">↑<sup style="font-size:8px">1</sup></span>', k: q => A.esc(A.tovar(q.tovar).nom), w: 210 },
      { n: 'Производитель', k: q => A.esc(A.tovar(q.tovar).ich), w: 120 }, { n: 'Страна', k: q => MAML[A.tovar(q.tovar).ich] || '', w: 80 }, { n: 'Партия', k: q => q.partiya.replace(/^pt/, ''), o: 'n', w: 50 },
      { n: 'Доступно', k: q => A.fmtq(Math.floor(dost(q))) + ' уп.', o: 'n', w: 70, cls: () => 'gbg' }, { n: 'Доступно ', nh: 'Доступно', k: q => A.fmtq(Math.floor(dost(q))), o: 'n', w: 70, cls: () => 'gbg' },
      { n: 'К перемещению', k: q => `<input class="ci" data-k value="${Math.floor(q.dona / qd(q))}">` + DEL, w: 90, cls: () => 'ybg ds-kp' },
      { n: 'К перемещению (шт)', k: q => `<input class="ci" data-s value="${q.dona % qd(q)}">`, w: 90, cls: () => 'ybg' }, { n: 'Кол-во в упаковке', k: q => qd(q), o: 'n', w: 70, cls: () => 'kbg' },
      { n: 'Срок годности', k: q => A.sana(pp(q).muddat), w: 80 }, { n: 'Серия', k: q => pp(q).seriya, w: 60 }, { n: 'Покупная цена', k: q => dot(pp(q).xarid), o: 'n', w: 80 },
      { n: 'Наценка', k: q => pp(q).xarid ? dot((pp(q).chakana / pp(q).xarid - 1) * 100) + '%' : '', o: 'n', w: 60 }, { n: 'Розничная цена', k: q => dot(pp(q).chakana), o: 'n', w: 80 },
      { n: 'Сумма покупная', k: q => dot(kol(A, q) * (pp(q).xarid || 0)), o: 'n', w: 90 }, { n: 'Сумма розничная', k: q => dot(kol(A, q) * (pp(q).chakana || 0)), o: 'n', w: 90 },
      { n: 'ставка НДС', k: () => 12, o: 'n', w: 50 }, { n: 'Дата создания', k: () => A.sanaVaqt(x.yaratildi), w: 100 }, { n: 'Кем создан', k: () => 'apteka', w: 60 },
      { n: 'Дата изменения', k: () => A.sanaVaqt(x.ozgardi || x.yaratildi), w: 100 }, { n: 'Кем изменен', k: () => 'apteka', w: 60 }, { n: '', nh: GEAR, k: () => '' }],
      ichki: (tr, q) => { const i = tr.querySelector('[data-k]'), s = tr.querySelector('[data-s]'); const yoz = () => { q.dona = Math.max(0, Math.round(num(i.value) * qd(q) + num(s.value))); A.saqla(); };
        if (i) i.onchange = yoz; if (s) s.onchange = yoz; const dl = tr.querySelector('.ds-del'); if (dl) dl.onclick = () => { i.value = 0; s.value = 0; yoz(); }; } }));
    A.distrTekshir = { x };
  });

  // ======================= ОТЧЕТЫ → ПОТРЕБНОСТЬ =======================
  // 01.12: eskirgan — «otchet» va «otchet-ehtiyoj» endi admin-ehtiyoj.js da (etalon bo'yicha), u keyin yuklanib shularni almashtiradi.
  AdminSim.sahifa('otchet', (A, bd) => {
    const { h } = A; A.sarlavha('Отчеты');
    const w = h('div', null, null, 'position:absolute;inset:10px;display:flex;gap:10px;flex-wrap:wrap;align-content:flex-start');
    ['Текущие остатки', 'Потребность', 'ABCDE-XYZ', 'Продажа за период', 'Отчет по кассирам', 'Дополнительный отчет'].forEach(n => {
      const k = h('div', null, n, 'width:180px;height:64px;background:#fff;border-radius:6px;display:grid;place-items:center;font-weight:600;color:#2C5BB8;cursor:pointer;font-size:13px;box-shadow:0 1px 3px rgba(0,0,0,.06)');
      k.onclick = () => n === 'Потребность' ? A.och('otchet-ehtiyoj') : A.xabar(n + ': simulyatsiyada 4-modulda qo\'shiladi', 'w'); w.appendChild(k);
    });
    bd.appendChild(w);
  });
  AdminSim.sahifa('otchet-ehtiyoj', (A, bd) => {
    const { D, h } = A; const Mm = M(A);
    const S = Mm.ehtSoz || (Mm.ehtSoz = { filial: 'f2', analiz: [], dan: AdminData.kunQosh(D.bugun, -30), gacha: D.bugun, minmax: false, yaxlit: 'Вверх', kunlar: 10, otkazKun: 10, abc: [80, 95, 99, 99.99], nolYashir: true });
    A.sarlavha('Потребность', { orqaga: () => A.och('otchet'), tugmalar: [A.filtrTugma(filtr), A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'))] });
    const r = AdminM3.ehtiyoj(D, { filial: S.filial, analizFil: S.analiz, dan: S.dan, gacha: S.gacha, kunlar: S.kunlar, otkazKun: S.otkazKun, minmax: S.minmax, yaxlit: S.yaxlit, abc: S.abc, nolYashir: S.nolYashir }).sort((a, b) => a.nalichie - b.nalichie);
    bd.appendChild(A.jadval({ qatorlar: r, ustunlar: [{ n: 'Oson ID', k: z => 120000 + parseInt(z.tovar.slice(1)) * 37, o: 'n', w: 70 }, { n: 'Наименование', k: z => A.esc(A.tovar(z.tovar).nom), w: 260 },
      { n: 'Производитель', k: z => A.esc(A.tovar(z.tovar).ich), w: 130 }, { n: 'Продажа от ' + A.sana(S.dan), k: z => A.fmtq(z.sotuv), o: 'n', w: 100 }, { n: 'Текущий остаток', k: z => A.fmtq(z.qoldiq), o: 'n', w: 80 },
      { n: 'В пути', k: z => A.fmtq(z.yolda), o: 'n', w: 60 }, { n: `Отказ(${S.otkazKun})`, k: z => A.fmtq(z.otkaz), o: 'n', w: 70 }, { n: 'Присутствие в остатке / день', k: z => z.kunlar, o: 'n', w: 90 },
      { n: 'Наличие %', k: z => Math.round(z.nalichie) + '%', o: 'n', w: 70 }, { n: 'Категория', k: z => z.kat, w: 70 }, { n: 'Потребность', k: z => z.ehtiyoj ? dot(z.ehtiyoj) : '-', o: 'n', w: 90 },
      { n: 'Расчет', k: z => ({ standart: 'стандарт', minmax: 'мин/макс', korrektirovka: 'корректировка' }[z.formula]), w: 100 }] }));
    function filtr() {
      const t = h('div');
      const fl = A.maydon('Торговая точка (для анализа продаж)', 'select', S.filial, { variantlar: TT(A).map(f => [f.id, A.filNom(f.id)]) }); t.appendChild(fl);
      t.appendChild(h('div', null, 'Склад/Торговая точка (для анализа остатков)', 'font-size:11px;color:#6B7280;margin-bottom:3px'));
      const an = D.filiallar.filter(f => f.id !== S.filial).map(f => { const b = A.belgi(A.filNom(f.id), S.analiz.includes(f.id)); b.dataset.id = f.id; b.style.margin = '2px 0'; t.appendChild(b); return b; });
      const r1 = h('div', 'row'); const d1 = A.maydon('Продажа от', 'date', S.dan), d2 = A.maydon('Продажа по', 'date', S.gacha); r1.append(d1, d2); t.appendChild(r1);
      const mm = A.belgi('Учитывать мин/макс', S.minmax); t.appendChild(mm);
      t.insertAdjacentHTML('beforeend', '<div style="font-size:11px;color:#6B7280;margin:6px 0 4px">Округление количества</div>' + ['Вверх', 'Вниз', 'Без округления'].map(v => `<label class="rad" style="display:inline-flex;margin-right:16px"><input type="radio" name="ey" value="${v}"${S.yaxlit === v ? ' checked' : ''}>${v}</label>`).join(''));
      const r2 = h('div', 'row'); const kn = A.maydon('Дни планирования', 'number', S.kunlar, { n: true }), ok = A.maydon('Учитывать отказы за последние (день)', 'number', S.otkazKun, { n: true }); r2.append(kn, ok); t.appendChild(r2);
      const r3 = h('div', 'row'); const ab = ['A', 'B', 'C', 'D'].map((n, i) => A.maydon(n, 'number', S.abc[i], { n: true })); ab.forEach(z => r3.appendChild(z)); t.appendChild(r3);
      const nl = A.belgi('Скрыть товары с нулевой потребностью', S.nolYashir); t.appendChild(nl);
      A.modal('Фильтр', t, { w: 520, keng: true, tugmalar: [['Сбросить', 'rd', () => { Mm.ehtSoz = null; A.saqla(); A.yangila(); }], ['Применить', '', () => {
        Object.assign(S, { filial: fl.inp.value, analiz: an.filter(b => b.inp.checked && b.dataset.id !== fl.inp.value).map(b => b.dataset.id), dan: d1.inp.value, gacha: d2.inp.value, minmax: mm.inp.checked,
          yaxlit: t.querySelector('input[name=ey]:checked').value, kunlar: num(kn.inp.value) || 10, otkazKun: num(ok.inp.value), abc: ab.map(z => num(z.inp.value)), nolYashir: nl.inp.checked });
        A.saqla(); A.yangila();
      }]] });
    }
  });
})();
