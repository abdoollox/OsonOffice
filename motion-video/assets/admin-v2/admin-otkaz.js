// Admin simulyatsiyasi — «Отказ» (3.7). Kadrlar: «9. Отказ» (ro'yxat + o'ng panel filiallar kesimida, «Действия», «Обработка(по документу)»).
// Holatlar (B.md 09): В ожидании → Подтверждённые / Отменённые; Подтверждённые → Обработанный (qo'lda yoki kirim hujjati bo'yicha avtomatik).
// Ehtiyojga faqat «Подтверждённые» kiradi (admin-m3.js → otkazSoni).
// 02.12 (audit 3-modul, C guruh): etalon a3-otkaz-*.png (+dom) va otajon/o3-otkaz-*.png bo'yicha — «Дата» ustuni, o'ng panel ustunlari/jami/⚙/i,
// bo'sh holat rasmi, «Подтвердить» sarlavhasi, «Обработка(по документу)» — butun ekranli oyna (kirimlar jadvali, filiallar ro'yxati maydoni).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };
  const MAML = { 'Фарм Лаб': 'Узбекистан', 'Медика Плюс': 'Индия', 'Хинон': 'Венгрия', 'Нова Фарм': 'Узбекистан', 'Байэр': 'Германия', 'Эгис': 'Венгрия', 'Реал Фарм': 'Индия', 'Берлин-Хеми': 'Германия',
    'Ипсен': 'Франция', 'Орион': 'Финляндия', 'Сандоз': 'Словения', 'Санофи': 'Франция', 'Джонсон': 'Франция', 'Мерк': 'Германия', 'ГСК': 'Швейцария', 'Ядран': 'Хорватия', 'Биотики': 'Россия',
    'Витафарм': 'Узбекистан', 'Медана': 'Польша', 'Нижфарм': 'Россия', 'Медтекс': 'Узбекистан' };
  const HOL = { 'В ожидании': 'kut', 'Подтверждённые': 'ok', 'Отменённые': 'otm', 'Обработанный': 'obr' };
  AdminSim.submenyu('otkaz', [['otkaz', 'Все'], ['otkaz:В ожидании', 'В ожидании'], ['otkaz:Подтверждённые', 'Подтвержденные'], ['otkaz:Отменённые', 'Отменённые'], ['otkaz:Обработанный', 'Обработанный']]);
  const IK = {
    kut: '<svg viewBox="0 0 24 24" width="16" height="16" fill="#9AA3AF"><path d="M5 3h9l5 5v13H5z"/><path d="M14 3v5h5" fill="#C9CFD8"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="10" fill="#22A45D"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.4" fill="none"/></svg>',
    otm: '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="10" fill="#E5484D"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.4"/></svg>',
    obr: '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="10" fill="#2C5BB8"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.4" fill="none"/></svg>',
  };
  // MDI cog (sarlavhadagi ⚙ — ustunlar sozlamasi), kulrang (etalon o3-otkaz-vse-ong-panel)
  const GEAR = '<svg viewBox="0 0 24 24" width="17" height="17" style="display:block;margin:0 auto"><path fill="#9AA3AF" d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg>';
  const IBEL = '<i data-i style="font-family:Georgia,serif;font-weight:700;font-size:14px;cursor:pointer">i</i>';
  // bo'sh holat (etalon a3-otkaz-canceled: img/empty.svg — ikkita kulrang kartochka + sariq «?» doira, ostida qalin «Пожалуйста, выберите товар!»)
  const BOSH = `<svg viewBox="0 0 226 190" width="226" height="190"><g fill="#fff"><rect x="6" y="6" width="212" height="72" rx="8"/><rect x="6" y="88" width="212" height="72" rx="8"/></g>
    <g fill="none" stroke="#E3E7EC" stroke-width="5" stroke-linecap="round"><path d="M38 52l12-12a7 7 0 0 1 10 10l-12 12a7 7 0 0 1-10-10zM44 46l8 8"/><path d="M38 134l12-12a7 7 0 0 1 10 10l-12 12a7 7 0 0 1-10-10zM44 128l8 8"/></g>
    <g fill="#E3E7EC"><rect x="78" y="26" width="58" height="6" rx="3"/><rect x="78" y="38" width="80" height="6" rx="3"/><rect x="78" y="50" width="30" height="6" rx="3"/>
    <rect x="78" y="108" width="58" height="6" rx="3"/><rect x="78" y="120" width="80" height="6" rx="3"/><rect x="78" y="132" width="30" height="6" rx="3"/></g>
    <circle cx="186" cy="152" r="30" fill="#FFD21F"/><text x="186" y="164" text-anchor="middle" font-size="32" font-family="Arial,sans-serif" fill="#1F2937">?</text></svg>`;
  const vaqt = D => D.bugun + ' ' + new Date().toTimeString().slice(0, 5);
  // kirim summalari (admin-kirim.js → summa bilan bir xil formula)
  const kol = q => q.qadoqSoni + q.dona / q.qadoqdagi;
  const kSum = k => { let x = 0, c = 0, n = 0; k.qatorlar.forEach(q => { const kk = kol(q); x += q.xaridCheg * kk; c += q.chakana * kk; n += (q.xaridCheg - q.xaridCheg / (1 + q.qqs / 100)) * kk; }); return { x, c, n, u: x ? (c / x - 1) * 100 : 0 }; };

  const CSS = `
  .ad .ok-ong { position:absolute; inset:0; }
  .ad .ok-ong .ok-bo { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; padding-top:62px; }
  .ad .ok-ong .ok-bo h5 { margin:22px 0 0; font-size:14.5px; font-weight:700; color:#1A1A1A; }
  .ad table.g tr.jm td { font-weight:700; }
  .ad .md.ok-full { position:absolute; inset:0; width:auto!important; max-height:none; border-radius:0; box-shadow:none; padding:0 18px; }
  .ad .ok-full .ok-h { height:58px; flex:none; display:flex; align-items:center; font-size:17px; color:#1F2937; }
  .ad .ok-full .ok-h .ok-ib { width:30px; height:30px; border:1px solid #3F4A63; border-radius:3px; display:grid; place-items:center; cursor:pointer; margin-left:12px; }
  .ad .ok-full .ok-h .ok-ib:first-of-type { margin-left:auto; }
  .ad .ok-full .ok-lb { font-size:13px; font-weight:700; color:#374151; margin:2px 0 6px; } .ad .ok-full .ok-lb span { color:#E5484D; font-weight:400; font-size:12px; } .ad .ok-full .ok-lb a { color:#E5484D; font-weight:400; font-size:12px; cursor:pointer; }
  .ad .ok-full .ok-q { display:flex; gap:8px; align-items:center; }
  .ad .ok-full .ok-q .srch { flex:1; height:32px; border:1px solid #CBD2DB; border-radius:3px; background:#fff; }
  .ad .ok-full .ok-q .btn { height:32px; width:64px; justify-content:center; position:relative; }
  .ad .ok-full .ok-q .btn i { position:absolute; right:-3px; top:-3px; width:8px; height:8px; border-radius:50%; background:#FF5252; }
  .ad .ok-full .ok-tw { position:relative; height:380px; margin-top:6px; }
  .ad .ok-full .ok-tw .tb { inset:0; }
  .ad .ok-full .ok-ms { position:relative; height:32px; border:1px solid #B9C0C9; border-radius:3px; display:flex; align-items:center; padding:0 34px 0 10px; font-size:13px; color:#1F2937; margin-top:4px; cursor:pointer; }
  .ad .ok-full .ok-ms:after { content:''; position:absolute; right:13px; top:13px; border:5px solid transparent; border-top-color:#555; }
  .ad .ok-full .ok-dt { display:flex; gap:10px; margin-top:12px; }
  .ad .ok-full .ok-dt .fld { width:126px; margin:0; } .ad .ok-full .ok-dt .fld label { font-size:11px; color:#4B5563; }
  .ad .ok-full .ok-dt .fld input { height:30px; }
  .ad .ok-full .ok-sg { display:block; width:126px; text-align:center; font-size:12px; color:#2C6BD6; margin-top:4px; cursor:pointer; }
  .ad .ok-full .ok-pd { display:flex; justify-content:center; margin-top:4px; } .ad .ok-full .ok-pd .btn { width:226px; justify-content:center; background:#2C6BD6; }
  `;
  if (!document.getElementById('ok-css')) { const st = document.createElement('style'); st.id = 'ok-css'; st.textContent = CSS; document.head.appendChild(st); }

  AdminSim.sahifa('otkaz', (A, bd, holat) => {
    const { D, h } = A; AdminM3.tayyorla(D);
    let q = '', tanl = null; const bel = new Set();
    const ruy = () => D.otkazlar.filter(o => (!holat || o.holat === holat) && (!q || A.tovar(o.tovar).nom.toLowerCase().includes(q))).slice().sort((a, b) => b.vaqt.localeCompare(a.vaqt));
    const dm = h('div', null, null, 'position:relative');
    // etalon otkaz-deystviya.png (Vuetify v-menu): menyu tugmaning chap chetidan ochiladi; satr belgilanmagan bo'lsa birinchi 4 band o'chiq (kulrang),
    // «Обработка(по документу)» doim faol. Menyu bandining asl yozuvi — «Потдвердить» (dasturdagi xato, aynan shunday); ochilgan oyna sarlavhasi — «Подтвердить» (o3-otkaz-podtverdit-8)
    const menyuRang = () => [...menyu.children].forEach((it, i) => { const off = i < 4 && !bel.size; it.style.color = off ? 'rgba(0,0,0,.38)' : 'rgba(0,0,0,.87)'; it.dataset.off = off ? '1' : ''; });
    const dB = A.tugma('Действия ⌄', '', () => { menyuRang(); menyu.style.display = menyu.style.display === 'block' ? 'none' : 'block'; });
    const menyu = h('div', null, null, 'display:none;position:absolute;left:0;top:calc(100% + 2px);background:#fff;box-shadow:0 5px 5px -3px rgba(0,0,0,.2),0 8px 10px 1px rgba(0,0,0,.14),0 3px 14px 2px rgba(0,0,0,.12);border-radius:4px;z-index:30;min-width:186px;padding:0;white-space:nowrap');
    ['Ожидание', 'Потдвердить', 'Отменить', 'Обработан', 'Обработка(по документу)'].forEach(m => { const it = h('div', null, m, 'padding:11px 16px;cursor:pointer;font-size:13px;line-height:18px'); it.onmouseenter = () => { if (!it.dataset.off) it.style.background = '#F5F5F5'; }; it.onmouseleave = () => it.style.background = ''; it.onclick = () => { if (it.dataset.off) return; menyu.style.display = 'none'; amal(m); }; menyu.appendChild(it); });
    dm.append(dB, menyu);
    const bd2 = h('span', null, '', 'position:absolute;right:-6px;top:-7px;background:#E31B23;color:#fff;border-radius:9px;font-size:10px;padding:1px 5px;display:none'); dm.appendChild(bd2);
    A.sarlavha('Отказ', { qm: true, tugmalar: [dm, (() => { const b = A.tugma('Экспорт EXCEL', 'gh'); b.disabled = true; b.style.cssText += ';background:#E0E0E0;color:rgba(0,0,0,.26);cursor:default'; return b; })(), A.filtrTugma()] });
    // etalon a3-otkaz-canceled: chap jadval ~65%, o'ng panel ~35% (kulrang fonda, alohida oq quti yo'q)
    const chap = h('div', null, null, 'position:absolute;left:0;top:0;bottom:0;width:65%'), ong = h('div', 'ok-ong', null, 'left:65%');
    bd.append(chap, ong);
    const ap = h('div', null, null, 'position:absolute;left:6px;right:6px;top:6px;height:34px;display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:0 6px');
    const qd = A.qidiruv(v => { q = v; tb.qayta(ruy()); }); qd.style.width = '200px'; qd.style.background = '#fff'; // etalon: qidiruv → yangilash (ko'k) → ustunlar sozlamasi (ko'k chegarali)
    const ust = A.tugma('', ''); ust.style.cssText += ';background:#fff;border:1px solid #2C5BB8;color:#2C5BB8;padding:0 6px'; ust.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h12M3 12h9M3 18h12M16 9l4 3-4 3"/></svg>';
    ap.append(qd, A.tugma('⟳', 'lt', () => A.yangila()), ust); chap.appendChild(ap);
    const sanoq = () => { bd2.textContent = bel.size; bd2.style.display = bel.size ? '' : 'none'; menyuRang(); };
    const tb = A.jadval({ inset: '44px 3px 6px 6px', qatorlar: ruy(), tanlangan: o => o === tanl, onRow: o => { tanl = o; tb.qayta(ruy()); ongCh(); }, ustunlar: [
      { n: '', nh: '<input type="checkbox" data-hamma>', k: o => `<input type="checkbox" data-b${bel.has(o) ? ' checked' : ''}>`, w: 24 }, { n: 'Статус', k: o => IK[HOL[o.holat]], w: 44 },
      { n: 'Филиал', k: o => A.filial(o.filial).nom, w: 90 }, { n: 'Наименование', k: o => A.esc(A.tovar(o.tovar).nom), w: 230 }, { n: 'Производитель', k: o => A.esc(A.tovar(o.tovar).ich), w: 120 },
      { n: 'Страна', k: o => MAML[A.tovar(o.tovar).ich] || '', w: 90 }, { n: 'Кол-во', k: o => o.soni, o: 'n', w: 60 }, { n: 'Кол-во', k: o => o.soni + ' уп.', o: 'n', w: 60 },
      { n: 'Примечание (Касса)', k: o => A.esc(o.izohKassa), w: 120 }, { n: 'Примечание (Админ)', k: o => A.esc(o.izohAdmin), w: 120 },
      // etalon dom/a3-otkaz-canceled: «Примечание (Админ)» dan keyin «Дата» (otkaz sanasi), so'ng «Дата создания»
      { n: 'Дата', k: o => A.sana(o.sana || (o.vaqt || '').slice(0, 10)), w: 80 },
      { n: 'Дата создания', k: o => A.sanaVaqt(o.vaqt), w: 110 }, { n: 'Кем создан', k: o => o.kim, w: 70 }, { n: 'Дата изменения', k: o => A.sanaVaqt(o.ozgardi || o.vaqt), w: 110 }, { n: 'Кем изменен', k: o => o.kimOzg || o.kim, w: 70 },
      { n: '', nh: GEAR, k: () => IBEL, w: 24 }],
      ichki: (tr, o) => { tr.querySelector('[data-b]').onchange = e => { e.target.checked ? bel.add(o) : bel.delete(o); sanoq(); }; tr.querySelector('[data-i]').onclick = () => info(o); } });
    chap.appendChild(tb);
    const hm = tb.querySelector('[data-hamma]'); if (hm) hm.onchange = e => { ruy().forEach(o => e.target.checked ? bel.add(o) : bel.delete(o)); tb.qayta(ruy()); sanoq(); };
    function ongCh() {
      ong.innerHTML = '';
      if (!tanl) { ong.appendChild(h('div', 'ok-bo', BOSH + '<h5>Пожалуйста, выберите товар!</h5>')); return; }
      const t = A.tovar(tanl.tovar), d30 = AdminData.kunQosh(D.bugun, -30), d15 = AdminData.kunQosh(D.bugun, -15);
      const rows = D.filiallar.filter(f => !(window.SIM_TALABA === true && A._okOst) || A._okOst.includes(f.id)).map(f => { const s = (dan) => D.cheklar.filter(c => c.filial === f.id && c.sana >= dan).reduce((a, c) => a + c.qatorlar.filter(x => x.tovar === t.id).reduce((b, x) => b + x.dona, 0), 0) / t.qadoq;
        const pt = D.partiyalar.filter(p => p.filial === f.id && p.tovar === t.id && p.dona > 0); const q0 = pt.reduce((a, p) => a + p.dona, 0) / t.qadoq;
        const mn = pt.length ? Math.min(...pt.map(p => p.chakana)) : 0;
        return { f, q0, s15: s(d15), s30: s(d30), mn }; });
      // o'ng panel tepasida alohida ko'k yangilash tugmasi (o3-otkaz-vse-ong-panel)
      const yb = A.tugma('⟳', 'lt', () => ongCh()); yb.style.cssText += ';position:absolute;right:10px;top:9px;width:30px;padding:0;justify-content:center'; ong.appendChild(yb);
      // ustunlar (o3-otkaz-vse-ong-panel): №, Филиал, Остаток, Брон. кол-во, Дата реф. цен, Продажа за 15 дней, Продажа за 30 дней, Мин роз. цена, ⚙/i; jami — soni, Остаток, Брон., 15, 30
      ong.appendChild(A.jadval({ inset: '44px 6px 6px 3px', jami: ['Остаток', 'Брон. кол-во', 'Продажа за 15 дней', 'Продажа за 30 дней'], qatorlar: rows, ustunlar: [
        { n: 'Филиал', k: r => A.esc(r.f.nom), w: 120 }, { n: 'Остаток', k: r => A.fmtq(r.q0), o: 'n', w: 56 }, { n: 'Брон. кол-во', k: () => 0, o: 'n', w: 56 },
        { n: 'Дата реф. цен', k: () => t.referent ? A.sana(D.bugun) : '', w: 74 },
        { n: 'Продажа за 15 дней', k: r => A.fmtq(r.s15), o: 'n', w: 66 }, { n: 'Продажа за 30 дней', k: r => A.fmtq(r.s30), o: 'n', w: 66 },
        { n: 'Мин роз. цена', k: r => r.mn ? dot(r.mn) : '', o: 'n', w: 74 }, { n: '', nh: GEAR, k: () => IBEL, w: 24 }] }));
    }
    ongCh();
    A.otkazSahifa = { tb, bel, sanoq, ruy, tanla: o => { tanl = o; tb.qayta(ruy()); ongCh(); } };

    function info(o) {
      const t = A.tovar(o.tovar);
      A.modal('Отказ', `<div style="line-height:1.9;font-size:13px">Филиал: <b>${A.esc(A.filial(o.filial).nom)}</b><br>Дата: ${A.sanaVaqt(o.vaqt)}<br>Наименование: <b>${A.esc(t.nom)}</b><br>Кол-во: ${o.soni} уп.<br>
        Производитель: ${A.esc(t.ich)} · Страна: ${MAML[t.ich] || ''}<br>Кем создан: ${o.kim} · Кем изменен: ${o.kimOzg || o.kim}<br>Примечание: ${A.esc(o.izohAdmin || o.izohKassa || '—')}</div>`, { w: 440, tugmalar: [['Закрыть', 'wh']] });
    }
    function amal(m) {
      if (m === 'Обработка(по документу)') return poDoc();
      if (!bel.size) return A.xabar('Выберите строки', 'w');
      const yangi = { 'Ожидание': 'В ожидании', 'Потдвердить': 'Подтверждённые', 'Отменить': 'Отменённые', 'Обработан': 'Обработанный' }[m];
      const t = h('div', null, `<div style="font-size:12px;margin-bottom:14px;font-weight:600">Выбранные: ${bel.size}</div>`); const iz = A.maydon('Примечания', 'textarea', ''); iz.style.marginBottom = '2px'; t.appendChild(iz);   // etalon: textarea va «Сохранить» orasi ~16 px
      // o3-otkaz-podtverdit-8: sarlavha «Подтвердить», «Сохранить» — oyna kengligida (to'liq eni)
      const md = A.modal(m === 'Потдвердить' ? 'Подтвердить' : m, t, { w: 412, keng: true, tugmalar: [['Сохранить', '', () => { bel.forEach(o => { o.holat = yangi; if (iz.inp.value) o.izohAdmin = iz.inp.value; o.ozgardi = vaqt(D); o.kimOzg = D.foydalanuvchi; }); bel.clear(); A.saqla(); A.xabar('Успешно'); A.yangila(); }]] });
      md.el.querySelector('.mf').style.padding = '4px 18px 18px'; md.el.querySelector('.mh').style.cssText += ';height:52px;font-size:15.5px;padding:0 14px 0 18px'; md.mb.style.padding = '4px 18px 10px';
      A.otkazAmal = { el: md.el, iz };
    }
    // «Обработка(по документу)» — butun ekranli oyna (o3-otkaz-obrabotka-po-dok, …-filiallar): yuqorida kirimlar jadvali (belgilash), pastda «Отказы» —
    // «Выбрать все филиалы» + filiallar maydoni (ko'p tanlov), «Дата отказа с / до» («Сегодня»), markazda «Подтвердить»
    function poDoc() {
      const ov = h('div', 'ov'), md = h('div', 'md ok-full'); ov.appendChild(md); A.app.appendChild(ov);
      const yop = () => ov.remove();
      const hd = h('div', 'ok-h', `<span>Обработка(по документу)</span><span style="flex:1"></span><span class="ok-ib">${A.svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 14, '#3F4A63', 2)}</span><span class="ok-ib x">${A.svg(A.IK.x, 15, '#3F4A63', 2.2)}</span>`);
      hd.querySelector('.x').onclick = yop; md.appendChild(hd);
      const kir = D.kirimlar.slice().reverse(); const tanK = new Set();
      const lb = h('div', 'ok-lb'); md.appendChild(lb);
      const lbCh = () => { lb.innerHTML = `Поступление <span>(${tanK.size})</span> <a>Очистить</a>`; lb.querySelector('a').onclick = () => { tanK.clear(); kt.qayta(kir); lbCh(); }; };
      const qr = h('div', 'ok-q'); const qs = A.qidiruv(() => {}); const fb = A.tugma('Фильтр', ''); fb.insertAdjacentHTML('beforeend', '<i></i>'); qr.append(qs, fb); md.appendChild(qr);
      const tw = h('div', 'ok-tw'); md.appendChild(tw);
      const kt = A.jadval({ qatorlar: kir, tanlangan: k => tanK.has(k), ustunlar: [
        { n: '', nh: '<input type="checkbox" data-hamma>', k: k => `<input type="checkbox" data-k${tanK.has(k) ? ' checked' : ''}>`, w: 24 },
        { n: 'Статус', k: k => k.holat === 'Активированный' ? IK.ok : IK.kut, w: 40 }, { n: 'Тип', k: k => k.tur, w: 110 }, { n: 'Док. номер', k: k => dot(k.raqam), o: 'n', w: 54 },
        { n: 'Дата', k: k => A.sana(k.sana), w: 76 }, { n: 'Поставщик', k: k => A.esc(A.post(k.post).nom || ''), w: 190 }, { n: 'Филиал', k: k => A.filial(k.filial).nom, w: 130 },
        { n: 'Сумма покупная', k: k => dot(kSum(k).x), o: 'n', w: 96 }, { n: 'Наценка', k: k => dot(kSum(k).u) + '%', o: 'n', w: 64 }, { n: 'Сумма розничная', k: k => dot(kSum(k).c), o: 'n', w: 96 },
        { n: 'Сумма НДС', k: k => dot(kSum(k).n), o: 'n', w: 90 }, { n: 'Кол-во', k: k => k.qatorlar.length, o: 'n', w: 50 }, { n: 'Примечание', k: k => A.esc(k.izoh), w: 100 },
        { n: 'Номер фактуры', k: k => A.esc(k.fakturaRaqam), w: 84 }, { n: 'Договор', k: k => A.esc((A.post(k.post).shartnomalar || []).find(s => s.id === k.shartnoma)?.raqam || ''), w: 100 },
        { n: 'Дата создания', k: k => A.sanaVaqt(k.yaratildi), w: 104 }, { n: 'Кем создан', k: () => 'apteka', w: 70 }, { n: 'Дата изменения', k: k => A.sanaVaqt(k.yaratildi), w: 104 }, { n: 'Кем изменен', k: () => 'apteka', w: 70 }],
        ichki: (tr, k) => { const c = tr.querySelector('[data-k]'); c.onchange = () => { c.checked ? tanK.add(k) : tanK.delete(k); tr.classList.toggle('sel', c.checked); lbCh(); }; } });
      tw.appendChild(kt); lbCh();
      md.appendChild(h('div', 'ok-lb', 'Отказы', 'margin-top:14px'));
      const hamma = A.belgi('Выбрать все филиалы', true); hamma.style.margin = '4px 0'; md.appendChild(hamma);
      const fils = D.filiallar.filter(f => f.tur === 'ТТ'); const tanF = new Set(fils.map(f => f.id));
      const ms = h('div', 'ok-ms'); md.appendChild(ms);
      const msCh = () => { ms.textContent = fils.filter(f => tanF.has(f.id)).map(f => f.nom).join(', '); };
      hamma.inp.onchange = () => { fils.forEach(f => hamma.inp.checked ? tanF.add(f.id) : tanF.delete(f.id)); msCh(); }; msCh();
      const dr = h('div', 'ok-dt'); const dan = A.maydon('Дата отказа с', 'date', AdminData.kunQosh(D.bugun, -30)), po = A.maydon('Дата отказа до', 'date', D.bugun);
      const c1 = h('div'); const sg = h('a', 'ok-sg', 'Сегодня'); sg.onclick = () => { dan.inp.value = D.bugun; }; c1.append(dan, sg); dr.append(c1, po); md.appendChild(dr);
      const pf = h('div', 'ok-pd'); const pb = A.tugma('Подтвердить', '', () => {
        if (!tanK.size) { A.xabar('Выберите документ поступления', 'w'); return; }
        const tov = new Set([...tanK].flatMap(k => k.qatorlar.map(x => x.tovar)));
        let n = 0; D.otkazlar.forEach(o => { if (o.holat === 'Подтверждённые' && tanF.has(o.filial) && o.sana >= dan.inp.value && o.sana <= po.inp.value && tov.has(o.tovar)) { o.holat = 'Обработанный'; o.ozgardi = vaqt(D); o.kimOzg = D.foydalanuvchi; n++; } });
        yop(); A.saqla(); A.xabar('Кол-во авто. обработка: ' + n); A.yangila();
      }); pf.appendChild(pb); md.appendChild(pf);
      // video uchun: qator(i) — kirim qatori, cb(i) — uning belgisi, belgila(k) — kirimni belgilash
      const qator = i => kt.querySelectorAll('tbody tr')[i], cb = i => qator(i) && qator(i).querySelector('[data-k]');
      A.otkazPoDoc = { el: md, tanK, kl: kt, kt, qator, cb, hamma, ms, dan, po, sg, pb, belgila: i => { const c = cb(i); if (c && !c.checked) { c.checked = true; c.dispatchEvent(new Event('change')); } } };
      return A.otkazPoDoc;
    }
  });
})();
