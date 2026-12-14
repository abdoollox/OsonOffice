// Admin simulyatsiyasi — 2.10–2.12 uchun: «Настройки» (Asl belgisi oynasi), «Взаиморасчеты» va «Акт сверки», kirim kartochkasidagi
// «Редактировать договор», «Импорт из EDO» da Didox / Faktura.uz tanlovi va ERI so'rovi, mahsulot oynasida «Использовать мой ИКПУ (МХИК) для этой партии».
// Manba kadrlari: «04.1» 03:01–05:00 (Настройки, Asl belgisi), «04.2» 01:56 (Редактировать договор), 03:24 (Didox), 09:00 (ИКПУ); «07» 21:16–22:34 (Взаиморасчеты, Акт сверки).
(function () {
  const dot = (n, d = 2) => { if (n === '' || n == null || isNaN(n)) return ''; const r = Math.round(n * 10 ** d) / 10 ** d; const [a, b] = String(r).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (b ? ',' + b : ''); };

  // ======================= НАСТРОЙКИ =======================
  const SOZ = [['Настройки распределения', 'В этой настройке можно указать приоритет и коэффициенты для распределения товаров по филиалам.'],
    ['Настройки xtrace.aslbelgisi.uz (Asl belgisi)', 'В этой настройке можно указать INN, API ключ, включить автоматическое обновление и проверить валидность API ключа.'],
    ['Корректировка потребности по наличию', 'Если товар был в наличии меньше указанного процента времени, применяется корректировка в зависимости от категории.'],
    ['Порог пикового спроса', 'Определяет уровень, при превышении которого спрос считается пиковым. Рассчитывается на основе среднего и медианного спроса с применением коэффициентов.'],
    // v2 (1.1.7, test baza 2026-11-28)
    ['Касса — Настройки окна аналогов', 'Настройка источников и порядка сортировки.'], ['Ставка НДС при продаже', ''],
    ['Запрет продаж выше референтной цены', 'Запретить продажу, если цена товара выше референтной цены'], ['Настройка мест хранения', 'Источник управления местами хранения']];
  AdminSim.sahifa('nastr', (A, bd) => {
    // asl «4.1» 03:16: har qator o'ng chetida qalam (tahrirlash) belgisi; menyu pastga surilgan («Управления» → «Настройки»)
    A.sarlavha('Настройки');
    setTimeout(() => { const m = A.app.querySelector('.sb .mnu'); if (m) m.scrollTop = m.scrollHeight; }, 0);
    const PENQ = '<span class="pen" style="opacity:1;width:auto;height:auto;margin-left:0;line-height:0"><svg viewBox="0 0 24 24" width="17" height="17" fill="#6B7280"><path d="M15.6 3.6a2.4 2.4 0 0 1 3.4 0l1.4 1.4a2.4 2.4 0 0 1 0 3.4L9.2 19.6 3.4 21l1.4-5.8z"/></svg></span>';
    const tb = A.jadval({ qatorlar: SOZ, ustunlar: [{ n: 'Наименование', k: r => A.esc(r[0]), w: 380 }, { n: 'Описание', k: r => A.esc(r[1]) }, { n: '', k: () => PENQ, w: 40 }],
      ichki: (tr, r, i) => { const p = tr.querySelector('.pen'); if (p) p.onclick = () => (i === 1 ? aslOyna(A) : i === 2 ? korrOyna(A) : A.xabar('Bu sozlama simulyatsiyada ochilmaydi', 'w')); } });
    bd.appendChild(tb);
    A.nastrQator = nom => [...tb.querySelectorAll('tbody tr')].find(tr => tr.textContent.includes(nom));
  });
  // «Корректировка потребности по наличию» — asl «18.2» 07:54 (Otajon aka): sarlavha + o'ngda ko'k ⟳ va ✕ (kontur); «Норматив наличия %» = 25;
  // jadval № | Категория | Корректировка: A 2, B 1, C 1 (qizil savatcha belgisi bilan), D va E — bo'sh; pastda katta bo'sh joy va markazda «Сохранить»
  function korrOyna(A) {
    const { D, h } = A; const K = D.korr || (D.korr = { norm: 25, q: { A: 2, B: 1, C: 1, D: '', E: '' } });
    const QUT = '<svg viewBox="0 0 24 24" width="13" height="13"><path fill="#E5193A" d="M6 7h12l-1 14H7zM9 3h6l1 2h4v2H4V5h4z"/></svg>';
    const t = h('div', null, `<div style="display:flex;align-items:center;gap:14px;margin:2px 0 12px"><span style="font-size:13px;color:#4B5563">Норматив наличия %</span>
      <input data-norm value="${K.norm}" style="width:112px;height:32px;border:2px solid #2C5BB8;border-radius:4px;text-align:right;padding:0 6px;font:inherit;font-size:14px"></div>
      <div style="border:1px solid #E5E7EB;height:560px;overflow:hidden"><table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead><tr style="font-size:11px;font-weight:600;color:#1F2937;text-align:left"><th style="width:28px;padding:7px 6px;border-right:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB">№</th><th style="padding:7px 6px;border-right:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB">Категория</th><th style="width:180px;padding:7px 6px;border-bottom:1px solid #E5E7EB">Корректировка</th></tr></thead>
      <tbody>${['A', 'B', 'C', 'D', 'E'].map((k, i) => `<tr data-k="${k}" style="${i === 0 ? 'background:#E3EEFB' : ''}"><td style="padding:5px 6px;border-right:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB;font-size:14px">${i + 1}</td><td style="padding:5px 6px;border-right:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB;font-size:14px">${k}</td>
        <td data-q style="padding:2px;border-bottom:1px solid #E5E7EB"><div style="display:flex;align-items:center;justify-content:flex-end;gap:6px;height:24px;background:#EEF2F7;border:1px solid #DDE3EA;padding:0 6px;font-size:14px">${K.q[k] === '' ? '' : K.q[k] + ' ' + QUT}</div></td></tr>`).join('')}</tbody></table></div>`);
    const md = A.modal('Корректировка потребности по наличию', t, { w: 560, tugmalar: [['Сохранить', '', () => { K.norm = +t.querySelector('[data-norm]').value || 0; A.saqla(); A.xabar('Успешно'); }]] });
    const mh = md.el.querySelector('.mh'), x = mh.querySelector('.x');
    mh.style.cssText += ';font-size:17px;align-items:center';
    x.style.cssText = 'display:grid;place-items:center;width:34px;height:34px;border:1px solid #4B5563;border-radius:4px;margin-left:8px';
    const yan = h('span', null, '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><path d="M19 8a7.5 7.5 0 0 0-13.4 1M5 16a7.5 7.5 0 0 0 13.4-1"/><path d="M19 3v5h-5M5 21v-5h5"/></svg>', 'display:grid;place-items:center;width:34px;height:34px;background:#6CA4FF;border-radius:4px;margin-left:auto');
    x.before(yan);
    const mf = md.el.querySelector('.mf'); if (mf) { mf.style.justifyContent = 'center'; const b = mf.querySelector('.btn'); b.style.width = '170px'; b.style.justifyContent = 'center'; }
    A.korrForma = { el: md.el, norm: t.querySelector('[data-norm]'), qator: k => t.querySelector(`tr[data-k="${k}"]`), qiymat: k => t.querySelector(`tr[data-k="${k}"] [data-q] div`), saqla: mf && mf.querySelector('.btn') };
    return md;
  }
  AdminSim.korrOyna = korrOyna;
  function aslOyna(A) {
    const { D, h } = A; const S = D.asl || (D.asl = { inn: '', kalit: '', avto: false, tugash: '' });
    const t = h('div');
    const inn = A.maydon('ИНН', 'text', S.inn), kal = A.maydon('API ключ', 'text', S.kalit ? '••••••••-••••-••••-••••-••••••••••••' : '');
    kal.querySelector('label').insertAdjacentHTML('beforeend', '<a style="float:right;color:#2C5BB8;font-size:11px;cursor:pointer">Как получить API ключ?</a>');
    const av = A.belgi('Автообновление', S.avto);
    const tek = h('div', null, '<a style="color:#2C5BB8;text-decoration:underline;cursor:pointer;font-size:12px">Проверить</a><div data-n style="font-size:12px;color:#4B5563;margin-top:6px;line-height:1.6"></div>', 'margin:4px 0 10px');
    const nat = tek.querySelector('[data-n]');
    const yoz = () => { nat.innerHTML = S.tugash || (kal.inp.value && inn.inp.value) ? `Ключ действителен: <span style="color:#22A45D">Да</span><br>Дата истечения: ${A.sana(S.tugash || AdminData.kunQosh(D.bugun, 90))}` : ''; };
    tek.querySelector('a').onclick = () => { if (!inn.inp.value || !kal.inp.value) return A.xabar('Укажите ИНН и API ключ', 'e'); S.tugash = AdminData.kunQosh(D.bugun, 90); yoz(); };
    t.append(inn, kal, av, tek);
    const md = A.modal('Настройки xtrace.aslbelgisi.uz (Asl belgisi)', t, { w: 380, tugmalar: [['Сохранить', '', () => {
      S.inn = inn.inp.value; if (kal.inp.value && !/^•/.test(kal.inp.value)) S.kalit = kal.inp.value; S.avto = av.inp.checked; A.saqla(); A.xabar('Успешно');
    }]] });
    A.aslForma = { el: md.el, inn, kal, av, tek, nat, yoz };
    return md;
  }

  // ======================= ВЗАИМОРАСЧЕТЫ / АКТ СВЕРКИ =======================
  // kirim qarzi: faollashtirilgan «Приход»; rassrochka bo'lsa — kirim sanasi + rassrochka kuni yetganda qarzga qo'shiladi (07 · 22:34)
  const kirimSumma = k => k.qatorlar.reduce((s, q) => s + q.xaridCheg * (q.qadoqSoni + q.dona / q.qadoqdagi), 0) - (k.chegirma || 0);
  const rass = (A, k) => { const p = A.post(k.post); const s = (p.shartnomalar || []).find(x => x.id === k.shartnoma); return s ? +s.rassrochka || 0 : 0; };
  const muddat = (A, k) => AdminData.kunQosh(k.sana, rass(A, k));
  const qarzlar = (A, post, sana) => A.D.kirimlar.filter(k => k.post === post && k.holat === 'Активированный' && muddat(A, k) <= sana);
  AdminSim.sahifa('vzaimo', (A, bd, param) => {
    // asl «7. Касса тулик» 21:32: asboblar — sana (📅) | Обновить ⟳ | Экспорт EXCEL ⬇ | Поиск (F2); yorliqlar Должники (standart) / Все; jami qatori; qatorda «i» + «Акт сверки»
    const { D, h } = A; A.vz = A.vz || { sana: D.bugun, tab: 'Должники' };
    const sana = h('label', 'vz-sana', `<input type="date" value="${A.vz.sana}">`);
    sana.querySelector('input').onchange = e => { A.vz.sana = e.target.value; A.yangila(); };
    const ex = A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'));
    ex.insertAdjacentHTML('beforeend', '<span class="xl"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 2h9l5 5v15H5z" fill="#4B5563"/><path d="M12 9v7M9 13l3 3 3-3" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg></span>');
    A.sarlavha('Взаиморасчеты', { tugmalar: [sana, A.yangilaTugma(() => A.yangila()), ex, A.qidiruv(() => {})] });
    A.vzSana = sana.querySelector('input');
    const tabs = h('div', 'vz-tabs', ['Должники', 'Все'].map(x => `<span data-t="${x}" class="${A.vz.tab === x ? 'on' : ''}">${x}</span>`).join(''));
    tabs.querySelectorAll('[data-t]').forEach(s => s.onclick = () => { A.vz.tab = s.dataset.t; A.yangila(); });
    const rows = D.postavshiklar.map(p => { const ks = qarzlar(A, p.id, A.vz.sana); const sum = ks.reduce((s, k) => s + kirimSumma(k), 0) - (p.tolov || 0) - (AdminSim.vozvratSumma ? AdminSim.vozvratSumma(A, p.id) : 0);
      const okir = D.kirimlar.filter(k => k.post === p.id && k.holat === 'Активированный').sort((a, b) => b.sana.localeCompare(a.sana))[0];
      const sh = okir ? (p.shartnomalar || []).find(x => x.id === okir.shartnoma) : null;
      return { p, balans: -sum, sh, okir }; }).filter(r => A.vz.tab === 'Все' || r.balans < 0);
    const w = h('div', null, null, 'position:absolute;inset:34px 0 0 0'); bd.append(tabs, w);
    const tb = A.jadval({ qatorlar: rows, ustunlar: [{ n: 'Поставщикам', k: r => A.esc(r.p.nom), w: 280 }, { n: 'Ответственное лицо', k: r => A.esc(r.p.masul || ''), w: 150 }, { n: 'Телефон ответственного лица', k: r => A.esc(r.p.masulTel || ''), w: 170 },
      { n: 'Баланс', k: r => dot(r.balans), o: 'n', w: 130 }, { n: 'Договор', k: r => r.sh ? A.esc(r.sh.nom) : '', w: 130 }, { n: 'Рассрочка (день)', k: r => r.sh ? r.sh.rassrochka : '', o: 'n', w: 90 },
      { n: 'Дата последней покупки', k: r => r.okir ? A.sana(r.okir.sana) : '', w: 120 }, { n: 'Сумма последней покупки', k: r => r.okir ? dot(kirimSumma(r.okir)) : '', o: 'n', w: 130 },
      { n: '', nh: '<span style="display:block;text-align:center;line-height:0"><svg viewBox="0 0 24 24" width="17" height="17"><path d="M10.3 2h3.4l.5 2.7 1.6.7 2.3-1.6 2.4 2.4-1.6 2.3.7 1.6 2.7.5v3.4l-2.7.5-.7 1.6 1.6 2.3-2.4 2.4-2.3-1.6-1.6.7-.5 2.7h-3.4l-.5-2.7-1.6-.7-2.3 1.6-2.4-2.4 1.6-2.3-.7-1.6L2 13.7v-3.4l2.7-.5.7-1.6-1.6-2.3 2.4-2.4 2.3 1.6 1.6-.7z" fill="#6B7280"/><circle cx="12" cy="12" r="3.3" fill="#fff"/></svg></span>',
        k: () => '<span class="vz-ik"><span data-i><i style="font-family:Georgia,serif;font-weight:700;font-size:15px;color:#111">i</i></span><span data-akt title="Акт сверки"><svg viewBox="0 0 24 24" width="20" height="18"><circle cx="7" cy="7" r="3" fill="#111"/><path d="M1.5 18a5.5 5.5 0 0 1 11 0z" fill="#111"/><path d="M14 4h8v16h-8z" fill="none" stroke="#111" stroke-width="2"/><path d="M18 4v16" stroke="#111" stroke-width="1.6"/></svg></span></span>', w: 70 }],
      jami: ['Баланс'],
      ichki: (tr, r) => { tr.querySelectorAll('[data-i],[data-akt]').forEach(i => { i.onclick = () => A.och('akt', r.p.id); }); } });
    w.appendChild(tb);
    A.vzaimoJadval = tb;
  });
  AdminSim.sahifa('akt', (A, bd, pid) => {
    // asl 1.1.7 (etalon a3-akt-sverki, dom): Взаиморасчеты ustidagi katta oyna — sarlavha «Акт сверки с: "<nom>"», o'ngda ⤢ va ✕ (‹ yo'q);
    // asboblar: Поиск (F2) | Дата с («Сегодня» ustida) | По | Обновить | Экспорт EXCEL | ustunlar belgisi; jadvalda «Дата и время» + ↗, jami qatori (soni, Дебет, Кредит, Сумма скидки)
    const { D, h } = A; const p = A.post(pid); A.toliq(true);
    const dan = AdminData.kunQosh(A.vz ? A.vz.sana : D.bugun, -30), gacha = A.vz ? A.vz.sana : D.bugun;
    const CAL = '<svg viewBox="0 0 24 24" width="17" height="17"><path fill="#4B5563" d="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1"/></svg>';
    const ikT = h('span', null, '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#6B7280" stroke-width="2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>', 'cursor:pointer;line-height:0;margin-right:6px');
    const yop = h('span', null, '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#374151" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>', 'width:30px;height:30px;border:1px solid #9AA0A8;border-radius:3px;display:grid;place-items:center;cursor:pointer');
    yop.onclick = () => A.och('vzaimo');
    A.sarlavha(`Акт сверки с: "${p.nom}"`, { tugmalar: [ikT, yop] });
    // asboblar qatori
    const sm = (lbl, v, bug) => `<label style="position:relative;display:flex;align-items:center;height:34px;border:1px solid #9AA0A8;border-radius:4px;padding:0 8px;width:150px;font-size:13px;color:#1F2937;justify-content:space-between">
      <span style="position:absolute;top:-8px;left:7px;background:#fff;padding:0 3px;font-size:10px;color:#4B5563">${lbl}</span>${bug ? '<span style="position:absolute;top:-15px;right:2px;font-size:10.5px;color:#2F6BCE">Сегодня</span>' : ''}${v}${CAL}</label>`;
    const ap = h('div', null, null, 'position:absolute;left:10px;right:10px;top:14px;height:40px;display:flex;align-items:center;justify-content:flex-end;gap:10px');
    const qd = A.qidiruv(() => {}); qd.style.width = '240px';
    ap.appendChild(qd); ap.insertAdjacentHTML('beforeend', sm('Дата с', A.sana(dan), true) + sm('По', A.sana(gacha)));
    const ob = A.tugma('Обновить', 'lt', () => { A.yangila(); A.xabar('Обновлено'); }), ex = A.tugma('Экспорт EXCEL', 'gh', () => A.xabar('Экспорт EXCEL: simulyatsiyada fayl yuklanmaydi', 'w'));
    ex.style.border = '1px solid #9AA0A8';
    ap.append(ob, ex, h('span', null, '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#111" stroke-width="1.8"><circle cx="7" cy="7" r="3"/><path d="M2 18a5 5 0 0 1 10 0zM14 4h8v16h-8zM18 4v16"/></svg>', 'width:34px;height:34px;border:1px solid #9AA0A8;border-radius:4px;display:grid;place-items:center'));
    bd.appendChild(ap);
    const ks = qarzlar(A, pid, gacha);
    const kv = k => k.sana + ' ' + (k.vaqt || k.soat || '12:35');
    const rows = [{ sana: dan, vaqt: dan + ' 00:00', mat: 'Сальдо на начало', deb: 0, kre: 0, skd: 0 }].concat(ks.map(k => ({ sana: k.sana, vaqt: kv(k), mat: 'Приход №' + k.raqam, dog: ((p.shartnomalar || []).find(x => x.id === k.shartnoma) || {}).nom || '', deb: 0, kre: kirimSumma(k), skd: k.chegirma || 0, fil: 'Склад поступления', pol: 'apteka', ok: true })));
    // «Возврат поставщику» — «Дебет» (B.md 14-15)
    if (A.D.m3) A.D.m3.vozvratlar.filter(v => v.post === pid && v.holat === 'Активированный').forEach(v => rows.push({ sana: (v.qabul || v.sana).slice(0, 10), vaqt: v.ozgardi || v.qabul || v.sana, mat: 'Возврат поставщику №' + v.raqam, dog: ((p.shartnomalar || []).find(x => x.id === v.shartnoma) || {}).nom || '', deb: window.AdminSpis.summa(A, v).xarid, kre: 0, skd: 0, fil: A.filial(v.filial).nom, pol: 'apteka', ok: true }));
    const jami = rows.reduce((s, r) => s + r.kre - r.deb, 0);
    const OK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#374151" stroke-width="2" stroke-linecap="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>';
    const w = h('div', null, null, 'position:absolute;inset:62px 10px 70px 10px'); bd.appendChild(w);
    w.appendChild(A.jadval({ qatorlar: rows, jami: ['Дебет', 'Кредит', 'Сумма скидки'], ustunlar: [{ n: 'Дата', k: r => A.sana(r.sana), w: 90 }, { n: 'Содержание', k: r => A.esc(r.mat), w: 240 }, { n: 'Договор', k: r => A.esc(r.dog || ''), w: 140 },
      { n: 'Дебет', k: r => dot(r.deb), o: 'n', w: 110 }, { n: 'Кредит', k: r => dot(r.kre), o: 'n', w: 120 }, { n: 'Сумма скидки', k: r => dot(r.skd), o: 'n', w: 100 }, { n: 'Примечания', k: () => '', w: 100 },
      { n: 'Филиал', k: r => r.fil || '', w: 150 }, { n: 'Пользователь', k: r => r.pol || '', w: 100 }, { n: 'Дата и время', k: r => A.sanaVaqt(r.vaqt), w: 120 },
      { n: '', k: r => r.ok ? `<span style="line-height:0;display:inline-block">${OK}</span>` : '', w: 28 }] }));
    bd.appendChild(h('div', null, `<b>Сальдо на конец:</b> <span style="color:#E31B23">${dot(-jami)}</span>`, 'position:absolute;left:10px;bottom:46px;font-size:12px'));
    const z = A.tugma('Закрыть', 'rd', () => A.och('vzaimo')); z.style.cssText += ';position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:220px;justify-content:center'; bd.appendChild(z);
  });

  // ======================= KIRIM: «Редактировать договор», EDO tanlovi, ИКПУ =======================
  AdminSim.dogovorOyna = (A, k) => {
    // asl «4.2» 01:56–02:00: «Договор» — bo'sh avtoto'ldiruv maydoni (▾), bosilsa ro'yxat ochiladi (▴): «<nom> №<raqam> от <YYYY-MM-DD>»; shartnoma yo'q — «Отсутствуют данные»
    const { h } = A; const p = A.post(k.post); const t = h('div');
    const SH = p.shartnomalar || [];
    const nomi = x => `${x.nom} №${x.raqam} от ${x.sana}`;
    let tanl = '';
    const s = h('div', 'fld'); s.innerHTML = '<label>Договор</label>';
    const w = h('div', 'dg-w'), f = h('div', 'dg-f', '<span></span><i></i>'), ls = h('div', 'dg-ls');
    ls.innerHTML = SH.length ? SH.map(x => `<div data-id="${x.id}">${A.esc(nomi(x))}</div>`).join('') : '<div class="em">Отсутствуют данные</div>';
    w.append(f, ls); s.appendChild(w); t.appendChild(s);
    const och = v => w.classList.toggle('op', v ?? !w.classList.contains('op'));
    const tanla = id => { tanl = id || ''; const x = SH.find(z => z.id === tanl); f.firstChild.textContent = x ? nomi(x) : ''; ls.querySelectorAll('[data-id]').forEach(d => d.classList.toggle('on', d.dataset.id === tanl)); och(false); };
    f.onclick = () => och();
    ls.querySelectorAll('[data-id]').forEach(d => { d.onclick = () => tanla(d.dataset.id); });
    s.inp = { get value() { return tanl; }, set value(v) { tanla(v); } }; // eski API: A.dogForma.s.inp.value
    const md = A.modal('Редактировать договор', t, { w: 380, keng: true, tugmalar: [['Отменить', 'rd'], ['Применить', '', () => { k.shartnoma = tanl; A.saqla(); A.xabar('Успешно'); A.yangila(); }]] });
    md.el.classList.add('dg-md');
    A.dogForma = { el: md.el, s, och, tanla, qator: id => ls.querySelector(`[data-id="${id}"]`), maydon: f };
    return md;
  };
  AdminSim.edoTanlov = (A, k) => {
    const { h } = A; const t = h('div', null, '<div style="font-size:12px;color:#4B5563;margin-bottom:10px">Выберите оператора ЭДО</div>');
    const r = h('div', 'row', null, 'gap:10px');
    const kirish = op => { md.yop(); if (A.D.edoKirgan) return A.och('edoVhod', k.id); eriOyna(A, k, op); };
    const b1 = A.tugma('Didox', '', () => kirish('Didox')), b2 = A.tugma('Faktura.uz', 'wh', () => kirish('Faktura.uz'));
    [b1, b2].forEach(b => { b.style.flex = '1'; b.style.justifyContent = 'center'; b.style.height = '40px'; }); r.append(b1, b2); t.appendChild(r);
    const md = A.modal('Импорт из EDO', t, { w: 360 });
    A.edoTanlovOyna = { el: md.el, b1, b2 };
    return md;
  };
  // ERI kirishi — alohida sahifa (K2: admin-edo.js → «eriKirish», asl «4.2» 04:22–04:28); sahifa yo'q bo'lsa — eski oyna
  function eriOyna(A, k, op) {
    if (A.sahifaBor && A.sahifaBor('eriKirish')) return A.och('eriKirish', k.id + '|' + op);
    const { h } = A; const t = h('div');
    const kal = A.maydon('Ключ ЭЦП', 'select', 'k1', { variantlar: [['k1', 'ООО «PHARM APTEKA» · СТИР 3XXXXXXXX']] }), par = A.maydon('Пароль', 'text', '');
    par.inp.type = 'password'; t.append(kal, par);
    const md = A.modal(op + ' — вход по ЭЦП', t, { w: 380, tugmalar: [['Войти', '', () => { A.D.edoKirgan = true; A.och('edoVhod', k.id); }]] });
    A.eriForma = { el: md.el, kal, par };
  }
  window.AdminSim210 = { aslOyna };
})();
