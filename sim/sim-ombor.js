// O'quvchi simulyatsiyasi — umumiy ombor (Admin + Kassa bitta D obyektida), boshlang'ich baza va sinxronizatsiya.
// Admin skriptlari (../../motion-video/assets/admin-v2/*.js) dan KEYIN, kassa-sim.js va holatlar.js dan OLDIN ulanadi.
//   - Saqlash kaliti: localStorage 'oson-sim-talaba' (video uchun Admin nusxasining 'oson-admin-sim-v2' kalitiga tegmaydi).
//     AdminData.saqla/ol/tozala shu sahifada shu kalitga yo'naltiriladi — admin.js/data.js o'zgarmaydi.
//   - window.SIM_TALABA = true: Admin modullaridagi soxta «20 soniyada sinxronizatsiya» o'chadi, hujjatlar faqat kassadagi
//     «Синхронизация» bosilganda o'tadi (AdminSim.kassaSinxlar ro'yxati orqali).
//   - Kassa ma'lumoti D.kassa da: kassaning o'z nusxasi (D.kassa.snap[filial] — oxirgi sinxronizatsiyadagi qoldiq va narx),
//     cheklar, smenalar, pul operatsiyalari, otkazlar. Yangi yozuvlar sinx:false — «Синхронизация» gacha Admin'ga bormaydi.
(function () {
  const KALIT = 'oson-sim-talaba', BUGUN = '2026-12-12';
  window.SIM_TALABA = true;
  const AD = window.AdminData;
  AD.saqla = D => { try { localStorage.setItem(KALIT, JSON.stringify(D)); } catch (e) {} };
  AD.ol = () => { try { const s = localStorage.getItem(KALIT); if (s) { const D = JSON.parse(s); if (D.versiya === 2 && D.kassa) return D; } } catch (e) {} return null; };
  AD.tozala = () => { try { localStorage.removeItem(KALIT); } catch (e) {} };

  const p2 = n => String(n).padStart(2, '0');
  const nf = n => (n < 0 ? '-' : '') + Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const nf2 = n => { const a = Math.abs(n), i = Math.floor(a + 1e-9), d = Math.round((a - i) * 100); return (n < 0 ? '-' : '') + nf(i) + ',' + p2(d); };
  const sanaRu = s => s ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : '';
  const soat = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };

  // ---------- kassaga xos tovarlar (video kassasidagi nomlar: 1.6, 1.14 vazifalari) va ATX ----------
  const QOSH = [
    // [nom, ishlab chiqaruvchi, qadoqdagi dona, xarid (1 qadoq), chakana (1 qadoq), referent, markirovka, atx, mamlakat]
    ['Декстанол таб. п/о 25мг №10', 'Nobel', 10, 56000, 70000, 0, true, 'M01AE17', 'Узбекистан'],
    ['Зумм-25 таб. п/о 25мг №10', 'GMP', 10, 42000, 53000, 51400, true, 'M01AE17', 'Грузия'],
    ['Магне B6 форте таб. п/о №40', 'Sanofi', 40, 115000, 144000, 0, true, 'A11JB', 'Франция'],
    ['Биодент Стронг р-р 100мл №1', 'Strong Bio Pharm', 1, 36000, 45000, 0, false, '', 'Узбекистан'],
  ];
  const ATX = { 'Парацетамол': 'N02BE01', 'Ибупрофен': 'M01AE01', 'Цитрамон': 'N02BE51', 'Но-шпа': 'A03AD02', 'Анальгин': 'N02BB02', 'Аспирин': 'B01AC06',
    'Лоратадин': 'R06AX13', 'Супрастин': 'R06AC03', 'Цетиризин': 'R06AE07', 'Омепразол': 'A02BC01', 'Смекта': 'A07BC05', 'Регидрон': 'A07CA',
    'Амлодипин': 'C08CA01', 'Лозартан': 'C09CA01', 'Бисопролол': 'C07AB07', 'Аторвастатин': 'C10AA05', 'Магне B6 №50': 'A11JB', 'Диклофенак': 'M02AA15', 'Вольтарен': 'M02AA15' };

  function qoshTovarlar(D) {
    const k = { id: 'k' + (++D.sanoq.kirim), raqam: D.sanoq.kirim, tur: 'Приход', sana: AD.kunQosh(D.bugun, -20), filial: 'f0', ustama: 25, chegirma: 0, post: 'p1', shartnoma: 'd1',
      fakturaRaqam: '', fakturaSana: '', holat: 'Активированный', izoh: '', qatorlar: [], yaratildi: AD.kunQosh(D.bugun, -20) + ' 10:15' };
    QOSH.forEach((t, i) => {
      const tv = { id: 't' + (D.tovarlar.length + 1), nom: t[0], ich: t[1], qadoq: t[2], xarid: t[3], referent: t[5], markirovka: t[6], atx: t[7], mamlakat: t[8],
        shtrix: '478' + p2(9000000000 + i * 7919).slice(-10), ikpu: '0' + (3009000 + i * 37) + '0010010' };
      D.tovarlar.push(tv);
      const q = { tovar: tv.id, qadoqSoni: 30, dona: 0, qadoqdagi: tv.qadoq, xaridNarx: Math.round(tv.xarid / 1.12), qqs: 12, chegirma: 0, xaridQqs: tv.xarid, xaridCheg: tv.xarid,
        ustama: 25, chakana: t[4], seriya: 'K' + (51200 + i * 13), muddat: '2028-02-01' };
      k.qatorlar.push(q);
      [['f0', 6], ['f2', 10], ['f3', 8], ['f4', 6]].forEach(([f, n]) => AD.partiyaQosh(D, q, k, f, n * tv.qadoq));
    });
    D.kirimlar.push(k);
    D.tovarlar.forEach(tv => { if (!tv.atx) { const k2 = Object.keys(ATX).find(x => tv.nom.startsWith(x)); tv.atx = k2 ? ATX[k2] : ''; } if (!tv.mamlakat) tv.mamlakat = 'Узбекистан'; });
  }

  // ---------- kassa nusxasi (snapshot): filialdagi qoldiq (dona) va narx — oxirgi sinxronizatsiyadagi ----------
  function snapYangila(D, f, vaqt) {
    const t = {};
    D.partiyalar.filter(p => p.filial === f && p.dona > 0).forEach(p => {
      const x = t[p.tovar] || (t[p.tovar] = { dona: 0, narx: 0, sana: '', muddat: p.muddat, seriya: p.seriya });
      x.dona += p.dona;
      if ((p.kirimSana || '') >= x.sana) { x.sana = p.kirimSana || ''; x.narx = p.chakana; x.muddat = p.muddat; x.seriya = p.seriya; }
    });
    const fl = D.filiallar.find(x => x.id === f) || {};
    // Admin «Справочники»: tovar faolligi va «Мин. кол-во для продажи», «Мои варианты наименований» (D.sprav.mv), «Выкладка» (D.m3.vitrina) —
    // kassaga faqat sinxronizatsiyada keladi (kassa shu nusxadan o'qiydi)
    const nofaol = D.tovarlar.filter(x => x.faol === false).map(x => x.id), min = {}, mv = {}, vykl = {};
    D.tovarlar.forEach(x => { if (x.minSotuv) min[x.id] = x.minSotuv; });
    const sp = D.sprav;
    if (sp && Array.isArray(sp.mv) && Array.isArray(sp.tv)) sp.mv.forEach(m => { const s = sp.tv.find(y => y.id === m.id); const tv = s && D.tovarlar.find(x => x.nom === s.nom); if (tv && m.nom) mv[tv.id] = m.nom; });
    ((D.m3 && D.m3.vitrina) || []).filter(v => v.filial === f && v.soni > 0).forEach(v => { vykl[v.tovar] = v.soni; });
    // kutilayotgan kiruvchi ko'chirishlar (Admin'da «Отправленный», filialda hali qabul qilinmagan) — kassa «Перемещение» menyusi miltillashi uchun [T7 38:23]
    const kirKut = (D.peremesheniyalar || []).filter(p => p.ga === f && p.holatKir === 'Отправленный').length;
    D.kassa.snap[f] = { vaqt: vaqt || D.bugun + ' ' + soat(), t, majMark: !!fl.majMark, nofaol, min, mv, vykl, kirKut, adm: admSnap(D, f) };
  }

  // ---------- Admin sozlamalarining kassadagi nusxasi (snap[f].adm) — faqat «Синхронизация» bilan yangilanadi ----------
  // Haqiqiysida Admin'dagi har o'zgarish kassaga sinxronizatsiyadan keyin keladi [T7 06:27, 17:07, 28:11, 33:43; T1 04:33]:
  //   loginlar va kassa ruxsatlari (D.m5b; ruxsat qayta kirishda o'qiladi), mijozlar (D.klientlar — qarzsiz: balans onlayn so'raladi),
  //   Справочники → Аналог/Замена (D.sprav), analog oynasi va referent taqiq (D.m5), «Ограничения на продажу» / «Ассортимент исключений» /
  //   «Мин. / Макс. остаток» (D.m3), filiallar (lupa, rekvizitlar) va ularning qoldig'i («Поиск по филиалам»), «Типы денежных потоков».
  const PUL_TURLARI = [{ nom: 'Инкассация', yon: 'Расход' }, { nom: 'Прочие приходы', yon: 'Приход' }, { nom: 'Прочие расходы', yon: 'Расход' }];
  function admSnap(D, f) {
    const J = x => x == null ? null : JSON.parse(JSON.stringify(x));
    const M = D.m5b, sp = D.sprav, M3 = D.m3 || {};
    const tid = n => { if (!n) return null; const t = D.tovarlar.find(x => x.nom === n || n.startsWith(x.nom) || x.nom.startsWith(n)); return t ? t.id : null; };
    const bog = { analog: [], zamena: [] };
    if (sp && sp.tv) ['analog', 'zamena'].forEach(tur => { const nom = id => (sp.tv.find(x => x.id === id) || {}).nom;
      Object.entries(sp[tur] || {}).forEach(([k, L]) => { const kt = tid(nom(k)), lt = (L || []).map(x => tid(nom(x.id))).filter(Boolean); if (kt && lt.length) bog[tur].push([kt, lt]); }); });
    const qol = {};
    D.partiyalar.filter(p => p.dona > 0).forEach(p => { const fl = D.filiallar.find(x => x.id === p.filial);
      if (!fl || !fl.qidiruv || !(fl.tur === 'ТТ' || fl.tur === 'С')) return;
      const a = qol[p.filial] = qol[p.filial] || {}, x = a[p.tovar] = a[p.tovar] || { dona: 0, narx: 0, muddat: '' };
      x.dona += p.dona; x.narx = Math.max(x.narx, p.chakana || 0); if (!x.muddat || (p.muddat && p.muddat < x.muddat)) x.muddat = p.muddat; });
    return {
      users: M && M.users ? M.users.map(u => ({ login: u.login, faol: u.faol !== false })) : null,
      perm: M && M.perm ? J(M.perm) : null,
      klientlar: (D.klientlar || []).map(c => ({ id: c.id, fio: c.fio, tel: c.tel, karta: c.karta, skidka: c.skidka, limit: c.limit, rassrochka: c.rassrochka || 0, tug: c.tug || '', faol: c.faol !== false })),
      bog, m5: { analogOchiq: !!(D.m5 && D.m5.analog && D.m5.analog.ochiq), zapret: (D.m5 && D.m5.sozlama && D.m5.sozlama.zapret) || '' },
      cheklovlar: J(M3.cheklovlar || []), istisnolar: J((M3.istisnolar || []).filter(x => !x.filial || x.filial === f)), minmax: J((M3.minmax || []).filter(x => x.filial === f)),
      filiallar: D.filiallar.map(x => ({ id: x.id, nom: x.nom, tur: x.tur, kod: x.kod, qidiruv: !!x.qidiruv, rek: J(x.rek) })), qol,
      pulTurlari: J(Array.isArray(D.pulTurlari) && D.pulTurlari.length ? D.pulTurlari : PUL_TURLARI),
    };
  }
  // holat tayyorlangach (Admin qurilgan, D.m5b bor): kassa nusxasidagi Admin sozlamalari va kirgan foydalanuvchi ruxsatlari holatdagi qiymatga tenglanadi
  function admYangila(D) {
    Object.keys(D.kassa.snap).forEach(f => { D.kassa.snap[f].adm = admSnap(D, f); });
    const a = (D.kassa.snap[D.kassa.filial] || {}).adm;
    D.kassa.perm = D.kassa.user && a && a.perm && a.perm[D.kassa.user] ? JSON.parse(JSON.stringify(a.perm[D.kassa.user])) : null;
  }

  function baza(bugun) {
    const D = AD.yangi(bugun || BUGUN);
    qoshTovarlar(D);
    D.filiallar.forEach(f => { if (f.tur === 'ТТ') f.qidiruv = true; });
    // mijozlar — Admin «Клиенты» (admin-yangi.js, AdminSim.mijozlar) bilan bitta ro'yxat
    if (window.AdminSim && AdminSim.mijozlar) AdminSim.mijozlar(D); else D.klientlar = [];
    D.kassa = {
      // autoOtkaz — «Отказ» → «Автоотказ» (✓); boshlang'ich qiymati ETALONSIZ (o'chiq). perm — kirgan foydalanuvchining ruxsatlari (kirish paytidagi nusxadan).
      // ikkinchi — «Возврат» yorlig'i ochilganda yonida turgan sotuv cheki (yoki aksincha). chekKim — «Чеки» dagi ro'yxat ('' — «Все»).
      filial: 'f2', user: null, perm: null, smenalar: [], smenaN: 40, cheklar: [], chekN: 1200, otkazlar: [], pul: [], peremlar: [], snap: {},
      tez: {}, analogPanel: true, autoOtkaz: false, istisno: [], ball: [], virtual: {}, jurnal: [], sotilganKodlar: [], joriy: null, ikkinchi: null, chekKim: '', oxirgiSinx: {},
    };
    D.sim = { vazifa: null, kodlar: [], oyna: 'kassa' };
    D.filiallar.filter(f => f.tur === 'ТТ').forEach(f => { snapYangila(D, f.id, D.bugun + ' 08:00'); D.kassa.oxirgiSinx[f.id] = D.bugun + ' 08:00'; D.kassa.tez[f.id] = []; });
    return D;
  }

  // ---------- sinxronizatsiya (kassa «Синхронизация» tugmasi) ----------
  // 1) kassadan Admin'ga: cheklar (qoldiq kamayadi/qaytadi, «Главная» da ko'rinadi), otkazlar, pul operatsiyalari, kassadan ko'chirishlar;
  // 2) Admin'dan kassaga: kiruvchi ko'chirishlar (filialda qabul), pereotsenka («Получено в торговой точке»), Списание/Инвентаризация (AdminSim.kassaSinxlar);
  // 3) kassa nusxasi (narx, qoldiq, majburiy markirovka) yangilanadi.
  // «Инвентаризация (v2)» «В процессе»/«Пересчет»: sanash paytidagi kassa sotuvi partiya qatorining «Кол-во продаж» (z.sotuv) iga yoziladi
  function inv2Sotuv(D, f, pid, d) {
    ((D.inv2 && D.inv2.hujjatlar) || []).filter(v => v.filial === f && (v.holat === 'В процессе' || v.holat === 'Пересчет')).forEach(v =>
      v.qatorlar.forEach(q => (q.pt || []).forEach(z => { if (z.partiya === pid) z.sotuv = (z.sotuv || 0) + d; })));
  }
  function partiyaDan(D, f, tid, dona) {   // FIFO (muddati yaqin partiyadan) — xarid summasini qaytaradi
    let qoldi = dona, xarid = 0;
    D.partiyalar.filter(p => p.filial === f && p.tovar === tid && p.dona > 0).sort((a, b) => (a.muddat || '').localeCompare(b.muddat || '')).forEach(p => {
      if (qoldi <= 0) return; const d = Math.min(p.dona, qoldi); p.dona -= d; qoldi -= d; xarid += d / p.qadoqdagi * p.xarid; inv2Sotuv(D, f, p.id, d); });
    if (qoldi > 0) { const tv = D.tovarlar.find(t => t.id === tid); xarid += qoldi / tv.qadoq * tv.xarid; }
    return Math.round(xarid);
  }
  function partiyaGa(D, f, tid, dona) {
    const p = D.partiyalar.filter(x => x.filial === f && x.tovar === tid).sort((a, b) => (b.kirimSana || '').localeCompare(a.kirimSana || ''))[0];
    if (p) { p.dona += dona; return Math.round(dona / p.qadoqdagi * p.xarid); }
    const src = D.partiyalar.find(x => x.tovar === tid);
    if (src) D.partiyalar.push(Object.assign({}, src, { id: 'pt' + (++D.sanoq.partiya), filial: f, dona }));
    const tv = D.tovarlar.find(t => t.id === tid); return Math.round(dona / tv.qadoq * tv.xarid);
  }
  const qatorSum = (q, tv) => Math.round(q.narx * q.dona / tv.qadoq - (q.cheg || 0));

  // kassa smenalari → Admin «Торговые точки (Касса)» → «Смены» (D.m5b.sm) — sinxronizatsiyada [T7 26:46 «smena ma'lumotida ham ko'rinadi»;
  // etalon admin/etalon/otajon/o5-smeny-vdok.png]: Филиал, Док. номер, Дата открытия, Кем открыта, Дата закрытия, Кем закрыта, Остаток на начало / на конец,
  // Инкассация, Кол-во чеков, Примечание; «В документе» — guruhlar (Продажа, Возврат, Платеже по кредиту, Оплата поставщикам, Денежный поток: приход / расход)
  // va to'lov turlari, Приход | Расход ustunlari (qaytarish — Приход'da minus). Bo'sh guruh chiqadimi — ETALONSIZ (kadrda hammasi to'la): faqat to'la guruhlar.
  // «Инкассация» — 0 (kassa inkassatsiyasi ETALONSIZ).
  const VID_ADM = v => ({ UzCard: 'Uzcard', HUMO: 'Humo' }[v] || v);
  function smenaAdmin(D, f, log) {
    const K = D.kassa, M = D.m5b; if (!M || !Array.isArray(M.sm)) return;
    K.smenalar.filter(s => s.filial === f).forEach(s => {
      const ch = K.cheklar.filter(c => c.filial === f && c.smena === s.n && c.holat === 'Закрыто'), pul = K.pul.filter(p => p.filial === f && p.smena === s.n);
      const G = [], qo = (g, n, pr, ra) => { if (!pr && !ra) return; let x = G.find(y => y[0] === g); if (!x) G.push(x = [g, []]); let r = x[1].find(y => y[0] === n); if (!r) x[1].push(r = [n, 0, 0]); r[1] += pr; r[2] += ra; };
      ch.forEach(c => { const t = c.tolov || {}, voz = c.tip === 'Возврат', g = voz ? 'Возврат' : 'Продажа', z = voz ? -1 : 1;
        qo(g, 'Наличные', z * Math.abs(t.nal || 0), 0); if (t.karta) qo(g, VID_ADM(t.kartaTur || 'UzCard'), z * Math.abs(t.karta), 0); if (t.kredit) qo(g, 'Кредит', z * Math.abs(t.kredit), 0); });
      pul.forEach(p => { const v = VID_ADM(p.vid);
        if (p.tur === 'kredit') qo('Платеже по кредиту', v, p.summa, 0); else if (p.tur === 'post') qo('Оплата поставщикам', v, 0, p.summa);
        else if (p.tur === 'prixod') qo('Денежный поток: приход', v, p.summa, 0); else if (p.tur === 'rasxod') qo('Денежный поток: расход', v, 0, p.summa); });
      const TART = ['Продажа', 'Возврат', 'Платеже по кредиту', 'Оплата поставщикам', 'Денежный поток: приход', 'Денежный поток: расход'];
      G.sort((a, b) => TART.indexOf(a[0]) - TART.indexOf(b[0]));
      const yoz = { fil: f, raqam: s.n, och: s.sana + ' ' + s.ochildi, ochKim: s.ochdi, yop: s.yopildi ? (s.yopSana || s.sana) + ' ' + s.yopildi : '', yopKim: s.yopdi || '',
        bosh: s.ost, oxir: s.yopildi ? (s.ostKon || 0) : 0, inkas: 0, chekSoni: ch.length, izoh: s.izoh || '', ochiq: !s.yopildi, doc: G, kassadan: true };
      const i = M.sm.findIndex(x => x.kassadan && x.fil === f && x.raqam === s.n);
      if (i >= 0) M.sm[i] = yoz; else M.sm.push(yoz);
      log.smena = (log.smena || 0) + 1;
    });
  }

  function sinx(f, A) {
    const D = SIM.D; A = A || SIM.A; const K = D.kassa; f = f || K.filial;
    const vaqt = D.bugun + ' ' + new Date().toTimeString().slice(0, 8);
    const log = { cheklar: 0, otkaz: 0, pul: 0, perem: 0, kirPerem: 0, pereots: 0, boshqa: {}, xato: [] };
    // 1) kassadan
    K.cheklar.filter(c => c.filial === f && !c.sinx && c.holat === 'Закрыто').forEach(c => {
      const voz = c.tip === 'Возврат';
      const qatorlar = c.qatorlar.map(q => { const tv = D.tovarlar.find(t => t.id === q.tovar); const s = qatorSum(q, tv);
        const xarid = voz ? partiyaGa(D, f, q.tovar, q.dona) : partiyaDan(D, f, q.tovar, q.dona);
        return { tovar: q.tovar, dona: voz ? -q.dona : q.dona, summa: voz ? -s : s, xarid: voz ? -xarid : xarid, kodlar: (q.kodlar || []).slice() }; });
      if (c.klientCheg && qatorlar.length) qatorlar[0].summa -= voz ? -c.klientCheg : c.klientCheg;
      D.cheklar.push({ sana: c.sana, soat: +c.vaqt.slice(0, 2), filial: f, kassir: c.kassir, qatorlar, kassaChek: c.n, tip: c.tip });
      // qarzga sotish — mijoz qarzi Admin'da faqat shu yerda (sinxronizatsiyada) ko'payadi [T7 25:53, 32:14]
      if (c.kredit && c.klient) { const kl = (D.klientlar || []).find(x => x.id === c.klient);
        if (kl) { kl.qarz = (kl.qarz || 0) + c.kredit.summa; (kl.tarix = kl.tarix || []).push(`${sanaRu(c.sana)} ${c.vaqt} — долг +${nf(c.kredit.summa)} (чек №${c.n}, срок ${sanaRu(c.kredit.muddat)})`); } }
      c.sinx = true; log.cheklar++;
    });
    K.otkazlar.filter(o => o.filial === f && !o.sinx).forEach(o => { D.otkazlar.push({ sana: o.sana, filial: f, tovar: o.tovar, sabab: o.avto ? 'Автоотказ' : 'Нет в наличии', soni: o.soni, kassir: o.kim, izoh: o.izoh || '' }); o.sinx = true; log.otkaz++; });
    D.kassaPul = D.kassaPul || [];
    K.pul.filter(p => p.filial === f && !p.sinx).forEach(p => { D.kassaPul.push(Object.assign({}, p, { sinx: true })); p.sinx = true; log.pul++;
      // «Платежи по кредиту» — mijoz qarzi Admin'da sinxronizatsiyadan keyin yopiladi [T7 32:14]
      if (p.tur === 'kredit') { const kl = (D.klientlar || []).find(x => x.id === p.klient);
        if (kl) { kl.qarz = Math.max(0, (kl.qarz || 0) - p.summa); (kl.tarix = kl.tarix || []).push(`${sanaRu(p.sana)} ${p.vaqt} — оплата долга −${nf(p.summa)} (${p.vid})`); } } });
    K.peremlar.filter(p => p.dan === f && !p.sinx).forEach(p => {
      if (A && AdminSim.peremYarat) {
        const qatorlar = [];
        p.qatorlar.forEach(q => { let qoldi = q.dona; D.partiyalar.filter(x => x.filial === f && x.tovar === q.tovar && x.dona > 0).forEach(x => { if (qoldi <= 0) return; const d = Math.min(qoldi, x.dona); qatorlar.push({ partiya: x.id, dona: d }); qoldi -= d; }); });
        const pr = AdminSim.peremYarat(A, { dan: f, ga: p.ga, izoh: `Касса: перемещение №${p.n} (${p.kim})`, qatorlar });
        AdminSim.peremAktiv(A, pr); pr.kassadan = p.n; p.admin = pr.raqam;
      }
      p.sinx = true; log.perem++;
    });
    smenaAdmin(D, f, log);
    // 2) Admin'dan
    D.peremesheniyalar.filter(p => p.ga === f && p.holatKir === 'Отправленный' && !p.tekKir).forEach(p => {
      p.qatorlar.forEach(q => { const T = (D.tranzit || []).find(x => x.id === q.tPartiya); if (!T) return;
        const dona = q.donaKir != null ? q.donaKir : T.dona;
        const bor = D.partiyalar.find(x => x.filial === p.ga && x.tovar === T.tovar && x.kirim === T.kirim && x.seriya === T.seriya && x.chakana === T.chakana);
        if (bor) bor.dona += dona; else D.partiyalar.push(Object.assign({}, T, { id: 'pt' + (++D.sanoq.partiya), filial: p.ga, dona }));
        D.tranzit = D.tranzit.filter(x => x !== T); });
      p.holatKir = 'Активированный'; p.ozgardi = vaqt.slice(0, 16); log.kirPerem++;
    });
    D.pereotsenkalar.filter(r => r.holat === 'Активированный' && r.olindi).forEach(r => {
      const bor = r.qatorlar.some(q => { const p = D.partiyalar.find(x => x.id === q.partiya); return p && p.filial === f; });
      if (bor && !r.olindi[f]) { r.olindi[f] = D.bugun; log.pereots++; }
    });
    const ochiqChek = !!(K.joriy && K.joriy.qatorlar.length);
    (AdminSim.kassaSinxlar || []).forEach(fn => { try { const r = A ? fn(A, { filial: f, ochiqChek }) : null; if (r) Object.entries(r).forEach(([k, v]) => {
      if (k === 'xato') log.xato.push(v); else log.boshqa[k] = (log.boshqa[k] || 0) + v; }); } catch (e) { console.error(e); } });
    // 3) kassa nusxasi
    snapYangila(D, f, vaqt.slice(0, 16));
    K.oxirgiSinx[f] = vaqt.slice(0, 16);
    K.jurnal.push({ vaqt, filial: f, log });
    AD.saqla(D);
    return log;
  }

  window.SIM = window.SIM || {};
  Object.assign(window.SIM, { KALIT, BUGUN, baza, snapYangila, admSnap, admYangila, PUL_TURLARI, sinx, nf, nf2, p2, sanaRu, soat, qatorSum, D: null, A: null, HOLATLAR: window.SIM && window.SIM.HOLATLAR || {},
    saqla: () => SIM.D && AD.saqla(SIM.D),
    tovar: (D, nom) => D.tovarlar.find(t => t.nom === nom) || D.tovarlar.find(t => t.nom.startsWith(nom)) });
})();
