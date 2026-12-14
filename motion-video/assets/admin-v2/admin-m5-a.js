// Admin simulyatsiyasi — 5-modul (5.2): «Вход» (kirish) sahifasi. Asl 1.1.7: etalon a5-login.png (1366×768) — chapda oq karta 450 px
// (logo «Oson Kassa», «Вход», «Добро пожаловать! / Введите данные, чтобы войти в аккаунт.», «Логин», «Пароль» (ko'z belgisi), «Войти»,
// pastda «OSON APTEKA LLC © 2026. Все права защищены.»), fonda dorixona javoni rasmi (login-fon.jpg — asl sahifadan). O'lchamlar ×0,8 (nusxa shkalasi).
// Video uchun:  const L = A.login.och();  L.login / L.parol (input), L.voyti (tugma), L.yoz('apteka', 3) — loginga dastlabki 3 harf,
//   L.parolYoz(n) — n ta nuqta, L.faol('login'|'parol'|null), L.yop() — sahifa yopiladi (keyin A.och('glavnaya')).
(function () {
  const CSS = `
.ad .lg5 { position:absolute; inset:0; z-index:40; background:#2B4E8F url(../assets/admin-v2/login-fon.jpg) 0 0/cover no-repeat; font-family:Roboto, 'Segoe UI', sans-serif; }
.ad .lg5 .kr { position:absolute; left:19px; top:19px; bottom:19px; width:360px; background:#fff; border:1px solid rgba(0,0,0,.12); border-radius:3px; padding:29px; box-sizing:border-box; display:flex; flex-direction:column; }
.ad .lg5 .lgo { width:160px; height:38px; display:block; }
.ad .lg5 .mid { flex:1; display:flex; flex-direction:column; justify-content:center; }
.ad .lg5 h1 { margin:0 0 5px; font-size:19.2px; font-weight:700; color:rgba(0,0,0,.87); }
.ad .lg5 .sb5 { font-size:12.8px; line-height:19.2px; color:rgba(0,0,0,.87); margin-bottom:26px; }
.ad .lg5 .lb { font-size:12.8px; font-weight:600; color:rgba(0,0,0,.87); margin-bottom:6px; }
.ad .lg5 .in { position:relative; height:45px; border:1px solid rgba(0,0,0,.38); border-radius:3px; margin-bottom:24px; box-sizing:border-box; }
.ad .lg5 .in.fo { border:2px solid #3873D3; }
.ad .lg5 .in input { position:absolute; inset:0; width:100%; border:0; outline:none; background:transparent; padding:0 12px; font:12.8px Roboto, 'Segoe UI', sans-serif; color:rgba(0,0,0,.87); box-sizing:border-box; letter-spacing:.2px; }
.ad .lg5 .in.pw input { padding-right:40px; letter-spacing:2px; }
.ad .lg5 .in .eye { position:absolute; right:11px; top:50%; width:19px; height:19px; margin-top:-9.5px; }
.ad .lg5 .vb { height:38px; margin-top:0; border-radius:3px; background:#3873D3; color:#fff; font-size:11.2px; font-weight:500; letter-spacing:1px; display:grid; place-items:center; cursor:pointer; box-shadow:0 2px 3px rgba(0,0,0,.18); }
.ad .lg5 .ft5 { text-align:center; font-size:11.2px; color:#9AA7C0; padding-bottom:8px; }
`;
  function uslub(A) { const d = A.app.ownerDocument; if (d.getElementById('lg5-css')) return; const s = d.createElement('style'); s.id = 'lg5-css'; s.textContent = CSS; d.head.appendChild(s); }
  const EYE = '<svg class="eye" viewBox="0 0 24 24" fill="#5F6368"><path d="M12 9a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3m0 8a5 5 0 0 1-5-5 5 5 0 0 1 5-5 5 5 0 0 1 5 5 5 5 0 0 1-5 5m0-12.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5z"/></svg>';

  function och(A) {
    uslub(A);
    A.app.querySelectorAll('.lg5').forEach(e => e.remove());
    const el = A.h('div', 'lg5');
    el.innerHTML = `<div class="kr"><img class="lgo" src="../assets/admin-v2/login-logo.svg" alt="">
      <div class="mid"><h1>Вход</h1><div class="sb5">Добро пожаловать!<br>Введите данные, чтобы войти в аккаунт.</div>
        <div class="lb">Логин</div><div class="in lo fo"><input type="text"></div>
        <div class="lb">Пароль</div><div class="in pw"><input type="text">${EYE}</div>
        <div class="vb">Войти</div></div>
      <div class="ft5">OSON APTEKA LLC © 2026. Все права защищены.</div></div>`;
    A.app.appendChild(el);
    const lo = el.querySelector('.in.lo'), pw = el.querySelector('.in.pw');
    const L = {
      el, login: lo.querySelector('input'), parol: pw.querySelector('input'), loginQ: lo, parolQ: pw, voyti: el.querySelector('.vb'),
      lLb: el.querySelectorAll('.lb')[0], pLb: el.querySelectorAll('.lb')[1],
      yoz: (s, n) => { L.login.value = n == null ? s : s.slice(0, n); },
      parolYoz: n => { L.parol.value = '•'.repeat(n); },
      faol: k => { lo.classList.toggle('fo', k === 'login'); pw.classList.toggle('fo', k === 'parol'); },
      yop: () => el.remove(),
    };
    L.voyti.onclick = () => { L.yop(); A.och('glavnaya'); };
    A.login.joriy = L;
    return L;
  }
  // A.login — har build'da ulanadi (AdminSim.build ni o'rab)
  const asl = AdminSim.build;
  AdminSim.build = function (mount, opt) { const A = asl.apply(this, arguments); A.login = { joriy: null, och: () => och(A) }; return A; };
})();
