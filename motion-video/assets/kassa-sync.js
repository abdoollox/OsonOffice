// Oson Kassa nusxasiga (kassa-real.js) qo'shimcha: sinxronizatsiya dasturi — «OSON APTEKA - Обмен данных» oynasi
// va ish stoli (uchta yorliq: «Admin OsonKassa», «SyncOsonApteka», «KassaOsonApteka» — haqiqiy belgilar assets/kassa/yorliq-*.png — 00:03 kadridan asl piksel bilan kesilgan).
// Manba: «1. Админ Синх Касса.mp4» 00:02 (ish stoli), 04:05 (bo'sh oyna); «4.1. Поступления.mp4» 29:18–29:26 (jurnal qatorlari, ranglari).
// O'lcham va joylashuv 2560x1440 kadrdan (oyna: 1504,301 — 624x472). Jurnalning oxirgi qatori «операции с партиями» — 21-videodagi
// tavsifdan (kadrda ko'rinmagan, shuning uchun aynan yozilishi taxminiy); qizil xabar — 21-video 03:20 matni.
//   const SY = KassaSync.attach(K)
//   SY.desk (ish stoli qatlami), SY.icAdmin, SY.icSync, SY.icKassa — yorliqlar
//   SY.win, SY.bSync («Синхронизация»), SY.bSet («Настройки»), SY.logBox, SY.status
//   SY.mkLog('09:14:05', '25.11.2026', { part: 4, err: false }) -> qatorlar ro'yxati; SY.setLog(list, n) — dastlabki n qatorni ko'rsatadi
(function () {
  const KBASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '') + 'kassa/';
  const css = `
  .ks-desk { position:absolute; left:0; top:0; width:2560px; height:1390px; z-index:20; overflow:hidden;
    background:linear-gradient(115deg, #F4F6FC 0%, #D9E1F4 38%, #8EA6DE 68%, #3E63C0 100%); }
  .ks-ic { position:absolute; width:96px; display:flex; flex-direction:column; align-items:center; gap:4px; padding:6px 2px; border:1px solid transparent; border-radius:4px;
    font-family:'Segoe UI', Tahoma, sans-serif; font-size:15px; line-height:17px; color:#1E1E1E; text-align:center; }
  .ks-ic .im { position:relative; width:58px; height:58px; }
  .ks-ic .im img { position:absolute; left:-2px; top:-1px; width:62px; height:60px; }
  .ks-ic .ar { position:absolute; left:-2px; bottom:-2px; width:16px; height:16px; background:#fff; border:1px solid #9AA; font-size:11px; line-height:14px; text-align:center; color:#1F6DCB; }
  .ks-win { position:absolute; left:1504px; top:301px; width:624px; height:472px; background:#F0F0F0; border:1px solid #9C9C9C; box-shadow:0 10px 36px rgba(0,0,0,.30);
    font-family:'Segoe UI', Tahoma, sans-serif; font-size:13px; color:#1E1E1E; z-index:25; }
  .ks-win .tt { position:absolute; left:0; right:0; top:0; height:30px; background:#FAFAFA; display:flex; align-items:center; gap:7px; padding-left:8px; font-size:13px; }
  .ks-win .tt .lg { width:15px; height:15px; border-radius:50%; border:2px solid #2F6BD8; display:grid; place-items:center; color:#E2231A; font-size:11px; font-weight:700; line-height:1; background:#fff; }
  .ks-win .tt .wc { position:absolute; top:0; height:30px; width:40px; display:grid; place-items:center; font-size:14px; color:#333; }
  .ks-win .bt { position:absolute; top:44px; height:22px; background:#FDFDFD; border:1px solid #ADADAD; border-radius:3px; display:flex; align-items:center; justify-content:center; font-size:12.5px; }
  .ks-win .lb { position:absolute; left:17px; top:72px; width:600px; height:366px; background:#fff; border:1px solid #828790; overflow:hidden; }
  .ks-win .lb .in { position:absolute; left:3px; right:16px; top:2px; font-size:12.5px; line-height:13.1px; white-space:nowrap; }
  .ks-win .lb .vs { position:absolute; right:0; top:0; bottom:0; width:15px; background:#F7F7F7; }
  .ks-win .lb .vs i { position:absolute; left:6px; width:3px; background:#8A8A8A; border-radius:2px; }
  .ks-win .st { position:absolute; left:0; right:0; bottom:0; height:22px; display:flex; align-items:center; padding-left:6px; font-size:12.5px; border-top:1px solid #E2E2E2; }
  .ks-b { color:#0000CD; } .ks-g { color:#2E8B00; } .ks-o { color:#F39A1D; } .ks-r { color:#E00000; font-weight:700; }`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));


  // jurnal jadvallari — videodagi tartibda (4.1, 29:18–29:26); «Филиал», «DMED», «тип оплаты» dagi sonlar ham kadrdan
  const TABLES = [['Филиал', 4], ['DMED', 1], ['бренд', 0], ['категория', 0], ['страна', 0], ['МНН', 0], ['производитель', 0], ['фармгруппа', 0], ['продукт', 0],
    ['uzpharminfo', 0], ['продукт группа', 0], ['продукт группа комбинации', 0], ['выкладка', 0], ['температурни режим', 0], ['минимальный остаток', 0], ['замена', 0],
    ['рекомендация', 0], ['рекомендация инфо', 0], ['аналог', 0], ['штрихкод', 0], ['местохранения', 0], ['тип оплаты', 12], ['тип оплаты денежный поток', 0], ['денежный поток', 0]];

  function attach(K) {
    const { h } = KassaReal, SY = {};
    // ---- ish stoli
    const D = h('div', 'ks-desk'); K.app.appendChild(D); SY.desk = D;
    const icon = (x, label, badge) => { const e = h('div', 'ks-ic', `<div class="im"><img src="${KBASE}yorliq-${badge}.png" draggable="false"></div><span>${label}</span>`, `left:${x}px;top:684px`); D.appendChild(e); return e; };
    SY.icAdmin = icon(1050, 'Admin<br>OsonKassa', 'admin');
    SY.icSync = icon(1132 + 0, 'SyncOson<br>Apteka', 'sync');
    SY.icKassa = icon(1214, 'KassaOson<br>Apteka', 'kassa');
    D.style.opacity = 0; D.style.visibility = 'hidden';

    // ---- «OSON APTEKA - Обмен данных»
    const W = h('div', 'ks-win'); K.app.appendChild(W); SY.win = W;
    SY.ttl = h('div', 'tt', '<span class="lg">+</span>OSON APTEKA - Обмен данных - [ progress | Торговая точка | AB]'); W.appendChild(SY.ttl);
    [['–', 504], ['☐', 544], ['✕', 584]].forEach(([t, x]) => SY.ttl.appendChild(h('span', 'wc', t, `left:${x}px`)));
    SY.bSync = h('div', 'bt', 'Синхронизация', 'left:18px;width:117px'); W.appendChild(SY.bSync);
    SY.bSet = h('div', 'bt', 'Настройки', 'left:513px;width:102px'); W.appendChild(SY.bSet);
    SY.logBox = h('div', 'lb'); W.appendChild(SY.logBox);
    const inn = h('div', 'in'); SY.logBox.appendChild(inn); SY.logIn = inn;
    const vs = h('div', 'vs', '<i style="top:4px;height:60px"></i>'); SY.logBox.appendChild(vs); const thumb = vs.firstChild;
    SY.status = h('div', 'st', 'Версия:&nbsp; 1.0.2.6&nbsp; |&nbsp; База:&nbsp; OsonAptekaKassa&nbsp; |&nbsp; Статус:&nbsp; <span style="color:#E00000">Отключено</span>'); W.appendChild(SY.status);
    W.style.opacity = 0; W.style.visibility = 'hidden';

    // qatorlar: [vaqt, matn, rang] — rang: b ko'k, g yashil, o to'q sariq, r qizil
    SY.mkLog = (time = '09:14:05', date = '25.11.2026', o = {}) => {
      const [hh, mm, ss] = time.split(':').map(Number), tm = d => { const s = ss + d; return `${String(hh).padStart(2, '0')}:${String(mm + Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
      const L = [[tm(0), `ntp server time ${date} ${time} +05:00`, 'b'], [tm(0), `Синхронизация ${date} ${time}`, 'g'], [tm(0), 'osonapteka.uz', 'o'], [tm(1), 'количество: 0', 'g']];
      TABLES.forEach(([t, n], i) => { const d = i < 8 ? 1 : 2; L.push([tm(d), t, 'b'], [tm(d), `количество: ${n}`, 'g']); });
      L.push([tm(3), 'операции с партиями', 'b']);
      if (o.err) L.push([tm(3), 'Для продолжения инвентаризации закройте все чеки', 'r']);
      else L.push([tm(3), `количество: ${o.part ?? 0}`, 'g']);
      return L;
    };
    SY.LH = 13.1; const ROWS = 27;
    SY.setLog = (list, n = list.length) => {
      const L = list.slice(0, n);
      inn.innerHTML = L.map(([t, s, c]) => `<div class="ks-${c}">${t} ${s}</div>`).join('');
      const over = Math.max(0, L.length - ROWS); inn.style.top = (2 - over * SY.LH) + 'px';
      const all = Math.max(L.length, ROWS), th = Math.max(30, 362 * ROWS / all); thumb.style.height = th + 'px'; thumb.style.top = (4 + (362 - th - 4) * (all > ROWS ? over / (all - ROWS) : 0)) + 'px';
      thumb.style.display = L.length > ROWS ? '' : 'none';
    };
    SY.setLog([[`09:12:40`, '', 'b']]);
    return SY;
  }
  window.KassaSync = { attach };
})();
