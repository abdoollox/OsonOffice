// Oson Trainer WebApp (Telegram) — https://office.osonacademy.uz/trainer/. Har kim o'z rolidagi ko'rinishni oladi (rolni server initData'dan aniqlaydi):
//   admin — hammasi + odamlar; HR — hamma buyurtma va ariza, tugmalar (Joylash, Rad etish, nomzodni rad etish); rahbar — o'z buyurtmalari;
//   nomzod — o'z arizasi holati va ochiq vakansiyalar. Tugma bosilsa amal VPS navbatiga tushadi, bot (Abdulloh kompyuteri) bir necha soniyada bajaradi.
// Kalendar (18.12): suhbatlar haftalik ko'rinishda (HR va rahbar); arizadan «Suhbatga taklif» — sana, soat, joy → nomzodga botda taklif.
// To'g'ridan-to'g'ri ochish: bot xabaridagi «Panelda ochish» — ?ochish=a_A-001 | b_B-001 | kalendar (shaxsiy chat) yoki startapp (guruh).
// Brauzerda ko'rish: ?namuna=admin|hr|rahbar|nomzod (namuna.js).
import { IK } from './ikonlar.js?v=20261219a';

const API = 'https://updater-api.osonacademy.uz/trainer-api';
const tg = window.Telegram?.WebApp;
const INIT = tg?.initData || '';
const NAMUNA = new URLSearchParams(location.search).get('namuna');
let BOSHLASH = tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('ochish');
const ilova = document.getElementById('ilova');
const ik = (n, c = '') => `<svg class="ik ${c}" viewBox="0 0 24 24" aria-hidden="true">${IK[n] || ''}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function mavzu() {
  document.documentElement.dataset.theme = tg?.colorScheme === 'dark' ? 'dark' : 'light';
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim();
  try { tg?.setHeaderColor(bg); tg?.setBackgroundColor(bg); } catch {}
}
tg?.ready(); tg?.expand(); mavzu(); tg?.onEvent?.('themeChanged', mavzu);

// To'liq ekran (Abdulloh, 18.12: «xohishga qarab»): sarlavhadagi tugma; tanlov Telegram bulutida eslab qolinadi (CloudStorage — har qurilmada bir xil)
// va panel keyingi safar o'sha holatda ochiladi. Telegram 8.0+ kerak; eskisida tugma ko'rinmaydi.
const TOLA = !!tg?.isVersionAtLeast?.('8.0') && typeof tg.requestFullscreen === 'function';
const tolaBelgila = () => document.documentElement.classList.toggle('tola', !!tg?.isFullscreen);
function tolaAlmashtir() {
  if (!TOLA) return;
  const yoq = !tg.isFullscreen;
  yoq ? tg.requestFullscreen() : tg.exitFullscreen();
  try { tg.CloudStorage?.setItem('tolaekran', yoq ? '1' : '0'); } catch {}
}
if (TOLA) {
  tg.onEvent('fullscreenChanged', () => { tolaBelgila(); chiz(); });
  tg.onEvent('fullscreenFailed', (e) => { if (e?.error !== 'ALREADY_FULLSCREEN') xabarcha("Bu qurilmada to'liq ekran ishlamaydi", true); });
  tolaBelgila();
  try { tg.CloudStorage?.getItem('tolaekran', (x, v) => { if (!x && v === '1' && !tg.isFullscreen) tg.requestFullscreen(); }); } catch {}
}
const tolaTugma = () => (TOLA ? `<button class="tola-tugma" data-tola aria-label="${tg.isFullscreen ? "To'liq ekrandan chiqish" : "To'liq ekran"}" title="${tg.isFullscreen ? "To'liq ekrandan chiqish" : "To'liq ekran"}">${ik(tg.isFullscreen ? 'minimize-2' : 'maximize-2')}</button>` : '');

const S = { d: null, tab: 'jarayon', ekran: null, xato: null };
const ROL = { admin: 'Admin', hr: 'HR', rahbar: "Bo'lim rahbari", nomzod: 'Nomzod' };
const HR = () => ['admin', 'hr'].includes(S.d?.rol);
// suhbatni o'tkazadigan odam vaqtini o'zi belgilaydi (Abdulloh, 18.12): HR yoki vakansiya rahbari (rahbar faqat o'z vakansiyalarini ko'radi)
const SUHBATCHI = () => HR() || S.d?.rol === 'rahbar';
const meniki = (a) => String(a.suhbat?.kim) === String(S.d?.id);

// ── ma'lumot ──
async function yukla() {
  if (NAMUNA) { S.d = structuredClone((await import('./namuna.js?v=20261219a')).NAMUNA[NAMUNA] || {}); chiz(); return boshlashOch(); }
  if (!INIT) { S.xato = "Bu panel Telegram'da, Oson Trainer botidagi «Panel» tugmasi orqali ochiladi."; return chiz(); }
  try {
    const r = await fetch(`${API}/men`, { cache: 'no-store', headers: { 'X-Init-Data': INIT } });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).xato || r.status);
    S.d = await r.json(); S.xato = null;
  } catch (e) { S.xato = `Ma'lumotni olib bo'lmadi: ${e.message}`; }
  chiz(); boshlashOch();
}
// bot xabaridagi «Panelda ochish» — kerakli sahifa (bir marta)
function boshlashOch() {
  if (!BOSHLASH || !S.d) return;
  const x = BOSHLASH; BOSHLASH = null;
  if (x === 'kalendar') { S.tab = 'kalendar'; return chiz(); }
  const m = x.match(/^([ab])_([AB]-\d+)$/);
  if (m) ochish(m[1] === 'a' ? { a: m[2] } : { b: m[2] });
}

function xabarcha(matn, xato) {
  document.querySelector('.xabarcha')?.remove();
  const x = Object.assign(document.createElement('div'), { className: `xabarcha${xato ? ' xato' : ''}`, textContent: matn, role: 'status' });
  document.body.append(x); setTimeout(() => x.remove(), 4500);
}
const tasdiq = (matn) => new Promise((ok) => (tg?.showConfirm ? tg.showConfirm(matn, ok) : ok(confirm(matn))));

async function amal(tur, id, qosh = {}, { kutish = 60, matn = 'Bajarilmoqda…' } = {}) {
  if (NAMUNA) { xabarcha("Namuna rejimi — amal bajarilmaydi"); return; }
  tg?.HapticFeedback?.impactOccurred?.('light');
  xabarcha(matn);
  try {
    const r = await fetch(`${API}/amal`, { method: 'POST', headers: { 'X-Init-Data': INIT, 'content-type': 'application/json' }, body: JSON.stringify({ tur, id, ...qosh }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.xato || r.status);
    for (let i = 0; i < kutish / 1.5; i++) {
      await new Promise((t) => setTimeout(t, 1500));
      const n = await (await fetch(`${API}/amal?n=${j.n}`, { cache: 'no-store', headers: { 'X-Init-Data': INIT } })).json();
      if (n.holat === 'ok') { xabarcha(n.xabar.split('\n')[0]); tg?.HapticFeedback?.notificationOccurred?.('success'); return yukla(); }
      if (n.holat === 'xato') throw new Error(n.xabar.split('\n')[0]);
    }
    throw new Error("bot javob bermadi — Abdulloh kompyuteri o'chiq bo'lishi mumkin. Amal navbatda turibdi, bot yoqilgach bajariladi.");
  } catch (e) { xabarcha(e.message, true); tg?.HapticFeedback?.notificationOccurred?.('error'); }
}

function sababSora(sarlavha, izoh) {
  return new Promise((ok) => {
    const p = Object.assign(document.createElement('div'), { className: 'parda' });
    p.innerHTML = `<div class="oyna" role="dialog" aria-modal="true" aria-labelledby="oyna-s"><h2 id="oyna-s">${esc(sarlavha)}</h2><p>${esc(izoh)}</p>
      <textarea maxlength="500" aria-label="Sabab"></textarea><div class="tugmalar"><button class="tugma oddiy" data-y>Bekor qilish</button><button class="tugma" data-h>Yuborish</button></div></div>`;
    const yop = (v) => { p.remove(); ok(v); };
    p.addEventListener('click', (e) => { if (e.target === p || e.target.closest('[data-y]')) yop(null); if (e.target.closest('[data-h]')) yop(p.querySelector('textarea').value.trim() || null); });
    document.body.append(p); p.querySelector('textarea').focus();
  });
}

// ── yordamchilar ──
const buyurtma = (id) => S.d.buyurtmalar?.find((b) => b.id === id);
const arizalari = (bid) => (S.d.arizalar || []).filter((a) => a.vakansiya === bid).sort((a, b) => (b.baho?.ball || 0) - (a.baho?.ball || 0));
const ballK = (n) => (n >= 8 ? 'y' : n >= 5 ? 'o' : 'p');
const ball = (a) => (a.baho ? `<span class="ball ${ballK(a.baho.ball)}" aria-label="Baho ${a.baho.ball} / 10">${a.baho.ball}</span>` : `<span class="ball" aria-label="Bahosiz">—</span>`);
const sana = (v) => (v ? String(v).slice(5, 16).replace(/^(\d\d)-(\d\d)/, '$2.$1') : '');
// sanalar — Toshkent vaqti, 'YYYY-MM-DD'
const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const KUNLAR = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const KUNQ = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
const bugunT = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const kunQosh = (k, n) => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const hKun = (k) => new Date(k + 'T00:00:00Z').getUTCDay();
const sanaUz = (k) => `${+k.slice(8, 10)}-${OYLAR[+k.slice(5, 7) - 1]}, ${KUNLAR[hKun(k)]}`;
// suhbat holati: matn va rang (kut — ko'k, tayyor — yashil, xato — qizil)
const SUHBAT = { taklif: ['Javob kutilmoqda', 'kut'], tasdiq: ['Keladi', 'tayyor'], 'boshqa-vaqt': ["Boshqa vaqt so'radi", 'xato'], bekor: ['Bekor qilindi', 'xato'] };
// nomzod yo'li (platforma, 19.12): bosqichlar — doska ustunlari; manba — nomzod qayerdan kelgani
const BOSQ = [['yangi', 'Yangi'], ['saralandi', 'Saralandi'], ['suhbat', 'Suhbat'], ['test', 'Test'], ['taklif', 'Ish taklifi'], ['stajirovka', 'Stajirovka'],
  ['qabul', 'Qabul qilindi'], ['zaxira', 'Zaxira'], ['rad', 'Rad etildi']];
const BOSQ_N = Object.fromEntries(BOSQ);
const MANBA = { bot: 'Telegram bot', hh: 'hh.uz', telegram: 'Telegram kanal', tavsiya: 'Tavsiya', boshqa: 'Boshqa' };
const faol = (a) => (a.suhbat && a.suhbat.holat !== 'bekor' ? a.suhbat : null);
const suhbatlar = () => (S.d.arizalar || []).filter(faol).filter((a) => !S.meniki || meniki(a)).sort((p, q) => p.suhbat.vaqt.localeCompare(q.suhbat.vaqt));
function jonli() {
  const v = S.d?.vaqt ? new Date(S.d.vaqt.replace(' ', 'T') + '+05:00') : null;
  const daq = v ? Math.round((Date.now() - v) / 60000) : null;
  const eski = daq == null || daq > 12;
  return `<span class="jonli${eski ? ' eski' : ''}" title="Bot oxirgi marta ${esc(S.d?.vaqt || '—')} da yangiladi"><i></i>${eski ? 'bot jim' : 'bot ishlayapti'}</span>`;
}
// buyurtma yo'li: buyurtma → HR → e'lon → arizalar → suhbat → ishga
function yol(b) {
  const n = arizalari(b.id).length;
  const q = [
    { nom: 'Buyurtma', ik: 'clipboard-list', h: 't' },
    { nom: 'HR', ik: 'user-check', h: b.holat === 'hr-da' ? 'h' : b.holat === 'rad' ? 'x' : 't' },
    { nom: "E'lon", ik: 'megaphone', h: b.holat === 'elon-qilindi' ? (n ? 't' : 'h') : '' },
    { nom: n ? `Ariza: ${n}` : 'Arizalar', ik: 'inbox', h: b.holat === 'elon-qilindi' && n ? 'h' : '' },
    { nom: 'Suhbat', ik: 'calendar', h: arizalari(b.id).some(faol) ? 'h' : '' },
    { nom: 'Ishga', ik: 'trophy', h: '' },
  ];
  return `<ol class="belgilar" aria-label="Bosqichlar">${q.map((x) => `<li class="${x.h}"><span class="b-ik">${ik(x.h === 't' ? 'check' : x.h === 'x' ? 'x' : x.ik)}</span><span class="b-nom">${esc(x.nom)}</span></li>`).join('')}</ol>`;
}
function bHolat(b) {
  const n = arizalari(b.id).length;
  if (b.holat === 'hr-da') return { k: 'kut', m: HR() ? 'Sizning qaroringizni kutyapti' : "HR ko'rib chiqmoqda" };
  if (b.holat === 'rad') return { k: 'xato', m: `HR: hozir aktual emas${b.tarix?.at(-1)?.izoh ? ` — ${b.tarix.at(-1).izoh}` : ''}` };
  if (b.holat === 'elon-qilindi') return { k: n ? 'kut' : '', m: n ? `${n} ta ariza${HR() ? ` · ${arizalari(b.id).filter((a) => a.holat === 'yangi').length} tasi ko'rilmagan` : ''}` : "E'lon qilindi, ariza kutilmoqda" };
  return { k: '', m: b.holat };
}
const bQator = (b) => { const h = bHolat(b); return `<button class="qator ${h.k}" data-b="${esc(b.id)}"><span class="chiziq"></span><span>
  <span class="q-nom">${esc(b.lavozim)}</span> <span class="q-ost">${esc(b.id)} · ${esc(b.bolim || '')}</span>
  <p class="q-holat">${esc(h.m)}</p>${yol(b)}</span>${ik('chevron-right')}</button>`; };
const aQator = (a) => `<button class="qator ariza ${a.holat === 'rad' ? 'xato' : ''}" data-a="${esc(a.id)}"><span class="chiziq"></span>${ball(a)}<span>
  <span class="q-nom">${esc(a.ism)}</span>${a.holat === 'rad' ? '<span class="yorliq-rad">rad etildi</span>' : a.holat && !['yangi', 'suhbat'].includes(a.holat) ? `<span class="yorliq-bosq">${esc(BOSQ_N[a.holat] || a.holat)}</span>` : ''}${faol(a) ? `<span class="yorliq-suhbat ${SUHBAT[a.suhbat.holat][1]}">${ik('calendar')}${esc(sana(a.suhbat.vaqt))}</span>` : ''}
  <p class="q-ost">${esc(a.id)} · ${esc(a.joy)} · ${esc(sana(a.vaqt))}</p></span>${ik('chevron-right')}</button>`;

// ── ekranlar ──
function bosh() {
  const d = S.d;
  const head = `<header class="bosh"><h1>Oson Trainer</h1><span class="rol">${esc(ROL[d.rol] || d.rol)}</span><span class="o-ng">${d.rol !== 'nomzod' ? jonli() : ''}${tolaTugma()}</span></header>`;
  if (d.rol === 'nomzod') return head + nomzodBosh();
  if (d.rol === 'rahbar') {
    const t = ['kalendar', 'doska'].includes(S.tab) ? S.tab : 'jarayon';
    return head + `<nav class="tablar" aria-label="Bo'limlar"><button data-tab="jarayon" aria-pressed="${t === 'jarayon'}">Buyurtmalarim<b>${d.buyurtmalar.length}</b></button>` +
      `<button data-tab="doska" aria-pressed="${t === 'doska'}">Doska${(d.arizalar || []).length ? `<b>${d.arizalar.length}</b>` : ''}</button>` +
      `<button data-tab="kalendar" aria-pressed="${t === 'kalendar'}">Kalendar${kelgusi().length ? `<b>${kelgusi().length}</b>` : ''}</button></nav>` +
      (t === 'kalendar' ? kalendar() : t === 'doska' ? doska() : d.buyurtmalar.length ? `<div class="royxat">${d.buyurtmalar.map(bQator).join('')}</div>` : `<p class="bosh-yoq">Hali buyurtma yo'q. Xodim kerak bo'lsa — botga yozing.</p>`);
  }
  const bm = d.buyurtmalar || [], ar = d.arizalar || [];
  const kut = bm.filter((b) => b.holat === 'hr-da');
  const tablar = [['jarayon', 'Jarayon'], ['doska', 'Doska'], ['kalendar', 'Kalendar', kelgusi().length || null], ['buyurtmalar', 'Buyurtmalar', bm.length], ['arizalar', 'Nomzodlar', ar.length], ...(d.rol === 'admin' ? [['odamlar', 'Odamlar']] : [])];
  let ich = '';
  if (S.tab === 'jarayon') {
    const yangi = ar.filter((a) => a.holat === 'yangi');
    ich = `<div class="voronka">
      <div class="vq${kut.length ? ' kut' : ''}"><b>${kut.length}</b><span>qaror kutyapti</span></div>
      <div class="vq"><b>${bm.filter((b) => b.holat === 'elon-qilindi').length}</b><span>e'londa</span></div>
      <div class="vq"><b>${ar.length}</b><span>ariza</span></div>
      <div class="vq"><b>${ar.filter((a) => a.baho?.ball >= 8).length}</b><span>8+ ball</span></div>
      <div class="vq${kelgusi().length ? ' kut' : ''}"><b>${kelgusi().length}</b><span>suhbat oldinda</span></div>
      <div class="vq"><b>${ar.filter((a) => a.holat === 'rad').length}</b><span>rad etilgan</span></div></div>` +
      `<div class="ikki"><section><h2 class="bolim">Qaroringizni kutyapti</h2>${kut.length ? kut.map(bQator).join('') : `<p class="bosh-yoq">Qaror kutayotgan buyurtma yo'q.</p>`}</section>` +
      `<section><h2 class="bolim">Ko'rilmagan arizalar (bahosi bo'yicha)</h2>` +
      (yangi.length ? yangi.sort((a, b) => (b.baho?.ball || 0) - (a.baho?.ball || 0)).slice(0, 8).map(aQator).join('') : `<p class="bosh-yoq">Yangi ariza yo'q.</p>`) + `</section></div>` +
      (kelgusi().length ? `<h2 class="bolim">Yaqin suhbatlar</h2><div class="royxat">${kelgusi().slice(0, 6).map((a) => hodisa(a)).join('')}</div>` : '');
  } else if (S.tab === 'kalendar') {
    ich = kalendar();
  } else if (S.tab === 'buyurtmalar') {
    ich = bm.length ? `<div class="royxat">${[...bm].reverse().map(bQator).join('')}</div>` : `<p class="bosh-yoq">Hali buyurtma yo'q.</p>`;
  } else if (S.tab === 'doska') {
    ich = doska();
  } else if (S.tab === 'arizalar') {
    ich = (HR() ? `<div class="asbob"><button class="tugma" data-yangi-nomzod>${ik('user-plus')}Nomzod qo'shish</button></div>` : '') + (ar.length ? `<div class="royxat">${[...ar].sort((a, b) => (b.baho?.ball || 0) - (a.baho?.ball || 0)).map(aQator).join('')}</div>` : `<p class="bosh-yoq">Hali ariza yo'q.</p>`);
  } else if (S.tab === 'odamlar') {
    const o = Object.entries(d.odamlar || {});
    ich = `<ul class="quti ro royxat-odam">${o.map(([id, x]) => `<li><b>${esc(x.ism)}</b> <span class="rol">${esc(ROL[x.rol] || x.rol)}</span><p class="q-ost">Telegram ID: ${esc(id)}</p></li>`).join('')}</ul>
      <p class="q-ost">Qo'shish va chiqarish — botda: /ruxsat &lt;id&gt; &lt;hr|rahbar&gt; &lt;ism&gt;, /ochir &lt;id&gt;.</p>`;
  }
  return head + `<nav class="tablar" aria-label="Bo'limlar">${tablar.map(([k, n, s]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${n}${s != null ? `<b>${s}</b>` : ''}</button>`).join('')}</nav>` + ich;
}

const kelgusi = () => suhbatlar().filter((a) => a.suhbat.vaqt.slice(0, 10) >= bugunT());
const hodisa = (a, qisqa) => { const s = a.suhbat, [m, k] = SUHBAT[s.holat];
  return `<button class="hodisa ${k}" data-a="${esc(a.id)}"><b class="h-vaqt">${qisqa ? '' : `<small>${esc(sana(s.vaqt).slice(0, 5))}</small>`}${esc(s.vaqt.slice(11, 16))}</b>
    <span class="h-nom">${esc(a.ism)}</span><span class="h-ost">${esc(buyurtma(a.vakansiya)?.lavozim || a.vakansiya)}</span>
    ${s.ism ? `<span class="h-ost h-kim">${ik('user')}${meniki(a) ? 'siz' : esc(s.ism)}</span>` : ''}<span class="h-holat">${esc(m)}</span></button>`; };
// haftalik kalendar: telefonda — kunlar ro'yxati (bo'sh kun ixcham), kompyuterda — 7 ustun
function kalendar() {
  const bugun = bugunT();
  const dush = kunQosh(bugun, -((hKun(bugun) + 6) % 7) + 7 * (S.hafta || 0));
  const kunlar = Array.from({ length: 7 }, (_, i) => kunQosh(dush, i));
  const sb = suhbatlar();
  const oy = (k) => OYLAR[+k.slice(5, 7) - 1];
  const oraliq = `${+kunlar[0].slice(8)}${oy(kunlar[0]) !== oy(kunlar[6]) ? `-${oy(kunlar[0])}` : ''} – ${+kunlar[6].slice(8)}-${oy(kunlar[6])}`;
  const shu = sb.filter((a) => kunlar.includes(a.suhbat.vaqt.slice(0, 10)));
  return `<div class="kal-bosh"><button class="kal-t" data-hafta="-1" aria-label="Oldingi hafta">${ik('chevron-left')}</button>
      <h2>${esc(oraliq)}</h2><button class="kal-t" data-hafta="1" aria-label="Keyingi hafta">${ik('chevron-right')}</button>
      ${S.hafta ? `<button class="kal-bugun" data-hafta="0">Bugun</button>` : ''}
      ${(S.d.arizalar || []).some((a) => faol(a) && !meniki(a)) || S.meniki ? `<button class="kal-bugun" data-meniki aria-pressed="${!!S.meniki}">${S.meniki ? 'Hammasi' : 'Faqat meniki'}</button>` : ''}<span class="kal-son">${shu.length ? `${shu.length} ta suhbat` : 'suhbat yo\'q'}</span></div>
    <div class="kal">${kunlar.map((k) => {
      const bu = sb.filter((a) => a.suhbat.vaqt.startsWith(k));
      return `<section class="kun${k === bugun ? ' bugun' : ''}${k < bugun ? ' otgan' : ''}${bu.length ? '' : ' bosh'}" aria-label="${esc(sanaUz(k))}">
        <h3><span>${KUNQ[hKun(k)]}</span>${+k.slice(8)}</h3>${bu.length ? bu.map((a) => hodisa(a, true)).join('') : `<p class="kun-yoq">—</p>`}</section>`;
    }).join('')}</div>
    ${sb.length ? '' : `<p class="q-ost kal-izoh">Suhbat belgilash: arizani oching → «Suhbatga taklif». Nomzodga botda taklif boradi, javobi shu yerda ko'rinadi.</p>`}`;
}

// ── Doska (kanban): ustun — bosqich; kompyuterda sudrab o'tkaziladi (HR), telefonda — gorizontal aylantirish, o'tkazish — nomzod sahifasida ──
function doska() {
  const ar = S.d.arizalar || [], bm = S.d.buyurtmalar || [];
  const vk = bm.filter((b) => ar.some((a) => a.vakansiya === b.id));
  const f = ar.filter((a) => (!S.dv || a.vakansiya === S.dv) && (!S.dm || (a.manba || 'bot') === S.dm));
  const sud = HR() && matchMedia('(hover: hover)').matches;
  return `<div class="asbob"><select data-filtr="dv" aria-label="Vakansiya"><option value="">Hamma vakansiyalar</option>${vk.map((b) => `<option value="${esc(b.id)}"${S.dv === b.id ? ' selected' : ''}>${esc(b.id)} ${esc(b.lavozim)}</option>`).join('')}</select>
      <select data-filtr="dm" aria-label="Manba"><option value="">Hamma manbalar</option>${Object.entries(MANBA).map(([k, n]) => `<option value="${k}"${S.dm === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
      ${HR() ? `<button class="tugma" data-yangi-nomzod>${ik('user-plus')}Nomzod qo'shish</button>` : ''}</div>
    ${ar.length ? '' : `<p class="bosh-yoq">Hali nomzod yo'q. Kanaldagi e'londan ariza kelsa yoki HR qo'lda qo'shsa, shu yerda bosqichma-bosqich ko'rinadi.</p>`}
    <div class="doska">${BOSQ.map(([k, n]) => { const x = f.filter((a) => (a.holat || 'yangi') === k).sort((p, q) => (q.baho?.ball || 0) - (p.baho?.ball || 0));
      return `<section class="ustun${k === 'rad' ? ' rad' : ''}" data-ustun="${k}"><h3>${esc(n)}<b>${x.length}</b></h3>${x.map((a) => dKarta(a, sud)).join('') || '<p class="ustun-bosh">—</p>'}</section>`; }).join('')}</div>
    ${sud ? `<p class="q-ost kal-izoh">Nomzodni sudrab boshqa ustunga o'tkazing. «Rad etildi»ga o'tkazilsa — nomzodga muloyim xabar ketadi.</p>` : ''}`;
}
const dKarta = (a, sud) => { const b = buyurtma(a.vakansiya);
  return `<button class="dk" data-a="${esc(a.id)}"${sud ? ' draggable="true"' : ''}>${ball(a)}<span class="dk-m"><b>${esc(a.ism)}</b>
    ${S.dv ? '' : `<span class="dk-o">${esc(b?.lavozim || a.vakansiya)}</span>`}<span class="dk-o">${esc(MANBA[a.manba || 'bot'] || a.manba)} · ${esc(sana(a.vaqt).slice(0, 5))}</span>
    ${faol(a) ? `<span class="yorliq-suhbat ${SUHBAT[a.suhbat.holat][1]}">${ik('calendar')}${esc(sana(a.suhbat.vaqt))}</span>` : ''}</span></button>`; };

// bosqichga o'tkazish (doska yoki nomzod sahifasi): rad — tasdiq bilan rad-ariza, suhbat (vaqti yo'q bo'lsa) — suhbat oynasi
async function otkaz(id, k) {
  const a = S.d.arizalar.find((x) => x.id === id); if (!a || (a.holat || 'yangi') === k) return;
  if (a.holat === 'rad') return xabarcha("Rad etilgan nomzod — qaytarib bo'lmaydi", true);
  if (k === 'rad') { if (await tasdiq(`${a.ism} (${a.id}) ga muloyim rad xabari yuboriladi. Qaytarib bo'lmaydi. Davom etamizmi?`)) amal('rad-ariza', a.id); return; }
  if (k === 'suhbat' && !faol(a)) { const r = await suhbatSora(a); if (r) amal('suhbat', a.id, r); return; }
  amal('bosqich', a.id, { bosqich: k });
}

// qo'lda nomzod qo'shish (HH, boshqa kanal, tavsiya): forma + rezyume fayli; AI rezyumeni o'qib bo'sh maydonlarni to'ldiradi va baholaydi
function nomzodSora() {
  const bm = (S.d.buyurtmalar || []).filter((b) => b.holat !== 'rad');
  if (!bm.length) return xabarcha("Avval buyurtma kerak — vakansiya yo'q", true);
  const p = Object.assign(document.createElement('div'), { className: 'parda' });
  p.innerHTML = `<form class="oyna keng-oyna" role="dialog" aria-modal="true" aria-labelledby="oyna-n"><h2 id="oyna-n">Nomzod qo'shish</h2>
    <p>Boshqa manbadan kelgan nomzod. Rezyume yuklasangiz, AI uni o'qib bo'sh maydonlarni to'ldiradi va 10 ballik baho qo'yadi (1–2 daqiqa).</p>
    <div class="maydonlar"><label>Vakansiya<select name="v" required>${bm.map((b) => `<option value="${esc(b.id)}"${S.dv === b.id ? ' selected' : ''}>${esc(b.id)} ${esc(b.lavozim)}</option>`).join('')}</select></label>
      <label>Manba<select name="manba">${Object.entries(MANBA).filter(([k]) => k !== 'bot').map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
    <label class="maydon">Rezyume (PDF, Word yoki rasm, 5 MB gacha)<input type="file" name="fayl" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt"></label>
    <div class="maydonlar"><label>Ism familiya<input name="ism" maxlength="80" placeholder="rezyumedan olinadi"></label><label>Telefon<input name="telefon" maxlength="20" inputmode="tel" placeholder="+998 …"></label></div>
    <label class="maydon">Yashash joyi<input name="joy" maxlength="120"></label>
    <label class="maydon">Tajriba<textarea name="tajriba" maxlength="1500" rows="3"></textarea></label>
    <label class="maydon">Izoh (ichki)<input name="izoh" maxlength="300" placeholder="Masalan: HH'da javob bergan, Chilonzorda yashaydi"></label>
    <p class="band" aria-live="polite"></p>
    <div class="tugmalar"><button type="button" class="tugma oddiy" data-y>Bekor qilish</button><button class="tugma">${ik('user-plus')}Qo'shish</button></div></form>`;
  const f = p.querySelector('form'), band = p.querySelector('.band');
  const yop = () => p.remove();
  p.addEventListener('click', (e) => { if (e.target === p || e.target.closest('[data-y]')) yop(); });
  p.addEventListener('keydown', (e) => { if (e.key === 'Escape') yop(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fl = f.fayl.files[0];
    if (!f.ism.value.trim() && !fl) { band.textContent = 'Ism yoki rezyume kerak.'; return; }
    if (fl && fl.size > 5 << 20) { band.textContent = 'Fayl 5 MB dan oshmasin.'; return; }
    const fayl = fl ? { nomi: fl.name, data: await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(fl); }) } : null;
    yop();
    amal('nomzod', f.v.value, { ism: f.ism.value, telefon: f.telefon.value, joy: f.joy.value, tajriba: f.tajriba.value, izoh: f.izoh.value, manba: f.manba.value, fayl },
      { kutish: 300, matn: fl ? "Qo'shilmoqda — AI rezyumeni o'qiyapti (1–2 daqiqa)…" : "Qo'shilmoqda — baho qo'yilyapti…" });
  });
  document.body.append(p); f.v.focus();
}

function nomzodBosh() {
  const d = S.d;
  const ar = d.arizalar || [];
  const yollar = ar.map((a) => {
    const b = d.ochiq?.find((x) => x.id === a.vakansiya);
    const rad = a.holat === 'rad', s = faol(a);
    const sMatn = s ? `${sanaUz(s.vaqt.slice(0, 10))}, ${s.vaqt.slice(11, 16)} · ${s.joy || ''}` +
      (s.holat === 'taklif' ? " — botdagi taklifda «Kelaman» yoki «Boshqa vaqt kerak» ni bosing" : s.holat === 'tasdiq' ? ' — kutamiz!' : s.holat === 'boshqa-vaqt' ? ' — yangi vaqtni HR yuboradi' : '') : '';
    return `<section class="quti"><div class="matn" style="padding-bottom:0"><b style="font:600 18px var(--f-head);color:var(--c-fg)">${esc(b?.lavozim || a.vakansiya)}</b><br>${esc(a.id)} · ${esc(sana(a.vaqt))}</div>
      <ol class="yol">
        <li class="yq t"><span class="b-ik">${ik('check')}</span><b>Ariza topshirildi</b><span>${esc(sana(a.vaqt))}</span></li>
        <li class="yq ${rad || s ? 't' : 'h'}"><span class="b-ik">${ik(rad || s ? 'check' : 'clock')}</span><b>HR ko'rib chiqmoqda</b><span>${rad || s ? "Ko'rib chiqildi" : 'Javobni shu botda olasiz'}</span></li>
        <li class="yq ${rad ? 'x' : s ? 'h' : ''}"><span class="b-ik">${ik(rad ? 'x' : 'calendar')}</span><b>${rad ? 'Afsuski, bu safar emas' : s ? 'Suhbatga taklif qilindingiz' : 'Suhbat'}</b><span>${rad ? "Yangi vakansiyalarni kuzatib boring — mos ish chiqsa, yana kutamiz" : s ? esc(sMatn) : "Mos kelsangiz, HR suhbatga taklif qiladi"}</span></li>
      </ol></section>`;
  }).join('');
  const ochiq = (d.ochiq || []).map((b) => `<a class="qator" href="${esc(b.havola || '#')}"><span class="chiziq"></span><span><span class="q-nom">${esc(b.lavozim)}</span><p class="q-ost">${esc(b.ish_joyi || '')}</p></span>${ik('chevron-right')}</a>`).join('');
  return `<div class="ikki"><section><h2 class="bolim">Arizalarim</h2>${yollar || `<p class="bosh-yoq">Siz hali ariza topshirmagansiz. Ochiq vakansiyalar — yonida.</p>`}</section>
    <section><h2 class="bolim">Ochiq vakansiyalar</h2>${ochiq || `<p class="bosh-yoq">Hozir ochiq vakansiya yo'q.</p>`}
    ${d.kanal ? `<a class="tugma keng" href="https://t.me/${esc(d.kanal.replace('@', ''))}">${ik('megaphone')}Kanalga obuna bo'lish</a><p class="q-ost" style="text-align:center;margin-top:var(--s2)">Barcha vakansiyalar — ${esc(d.kanal)}</p>` : ''}</section></div>`;
}

function buyurtmaEkran(id) {
  const b = buyurtma(id);
  if (!b) return `<p class="bosh-yoq">Topilmadi.</p>`;
  const h = bHolat(b), ar = arizalari(b.id);
  const ro = (v) => (Array.isArray(v) ? (v.length ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '—') : esc(v || '—'));
  const qator = (n, v) => `<li><dl style="margin:0"><dt>${n}</dt><dd>${ro(v)}</dd></dl></li>`;
  const tugmalar = HR() && b.holat === 'hr-da'
    ? `<div class="tugmalar"><button class="tugma" data-joyla="${esc(b.id)}">${ik('send')}Joylash</button><button class="tugma ikkinchi" data-radb="${esc(b.id)}">${ik('x')}Aktual emas</button></div>` : '';
  return `<div class="tepa"><button class="orqa" data-orqa aria-label="Orqaga">${ik('arrow-left')}</button><div><span class="chip">${esc(b.id)}</span><h1>${esc(b.lavozim)}</h1></div></div>
    <div class="sahifa"><div class="chap"><section class="hero ${h.k === 'kut' ? 'kut' : h.k === 'xato' ? 'xato' : b.holat === 'elon-qilindi' ? 'tayyor' : ''}">
      <p class="hero-yorliq">${ik(b.holat === 'hr-da' ? 'clock' : b.holat === 'rad' ? 'x' : 'megaphone')}${b.holat === 'hr-da' ? 'HR qarori' : b.holat === 'rad' ? 'Rad etildi' : "E'lon qilindi"}</p>
      <p class="hero-matn">${esc(h.m)}</p>
      ${b.holat === 'hr-da' && HR() ? `<p class="hero-izoh">«Joylash» — e'lon ${esc(S.d.kanal || 'kanal')}ga «Ariza topshirish» tugmasi bilan chiqadi, rahbarga xabar boradi.</p>` : ''}
      ${b.elon?.havola ? `<p class="hero-izoh"><a href="${esc(b.elon.havola)}">Kanaldagi e'lonni ochish</a></p>` : ''}
      ${yol(b)}${tugmalar}</section>
    ${b.holat === 'elon-qilindi' || ar.length ? `<h2 class="bolim">Arizalar (bahosi bo'yicha)</h2>${ar.length ? ar.map(aQator).join('') : `<p class="bosh-yoq">Hali ariza yo'q.</p>`}` : ''}
    </div><div class="ong"><h2 class="bolim">Buyurtma</h2>
    <ul class="quti ro">${qator("Bo'lim · rahbar", `${b.bolim || '—'} · ${b.rahbar?.ism || '—'}`)}${qator('Nega kerak', b.sabab)}${qator('Vazifalar', b.vazifalar)}
      ${qator('Majburiy talablar', b.talablar_majburiy)}${qator('Afzal', b.talablar_afzal)}${qator('Ish vaqti · joyi', `${b.ish_vaqti || '—'} · ${b.ish_joyi || '—'}`)}
      ${qator('Maosh', b.maosh)}${qator("Kerak bo'lgan muddat", b.muddat)}${qator('Nomzodga savollar', b.saralash_savollari)}</ul>
    ${b.vakansiya ? `<details class="quti"><summary>${ik('file-text')}E'lon matni${ik('chevron-right')}</summary><p class="matn">${esc(b.vakansiya)}</p></details>` : ''}</div></div>`;
}

function suhbatBlok(a) {
  const s = faol(a); if (!s) return '';
  const [m, k] = SUHBAT[s.holat];
  return `<section class="hero ${k}"><p class="hero-yorliq">${ik('calendar')}Suhbat · ${esc(m)}</p>
    <p class="hero-matn">${esc(sanaUz(s.vaqt.slice(0, 10)))}, ${esc(s.vaqt.slice(11, 16))}</p>
    <p class="hero-izoh">${esc(s.joy)}${s.ism ? ` · o'tkazadi: <b>${meniki(a) ? 'siz' : esc(s.ism)}</b>` : ''}</p>
    ${s.nomzod_izoh ? `<p class="hero-izoh"><b>Nomzodga qulay vaqt:</b> «${esc(s.nomzod_izoh)}»</p>` : ''}
    ${SUHBATCHI() ? `<div class="tugmalar"><button class="tugma${s.holat === 'boshqa-vaqt' ? '' : ' oddiy'}" data-suhbat="${esc(a.id)}">${ik('calendar')}Vaqtni o'zgartirish</button>
      <button class="tugma ikkinchi" data-sbekor="${esc(a.id)}">${ik('calendar-x')}Bekor qilish</button></div>` : ''}</section>`;
}
// suhbatga taklif oynasi: sana, soat, joy (oxirgi ishlatilgan joy eslab qolinadi); tanlangan kundagi boshqa suhbatlar ko'rinadi
function suhbatSora(a) {
  return new Promise((ok) => {
    const s = faol(a), bugun = bugunT();
    const joy0 = s?.joy || localStorage.getItem('trainer-suhbat-joy') || S.d.suhbat_joyi || suhbatlar().at(-1)?.suhbat?.joy || '';
    const p = Object.assign(document.createElement('div'), { className: 'parda' });
    p.innerHTML = `<form class="oyna" role="dialog" aria-modal="true" aria-labelledby="oyna-s"><h2 id="oyna-s">${s ? "Suhbat vaqtini o'zgartirish" : 'Suhbatga taklif'}</h2>
      <p>Suhbatni <b>siz</b> o'tkazasiz${s?.ism && !meniki(a) ? ` (oldin — ${esc(s.ism)})` : ''} — o'zingizga qulay vaqtni tanlang. ${esc(a.ism)}ga botda taklif boradi,
      u «Kelaman» yoki «Boshqa vaqt kerak» deb javob beradi. 1 soat oldin ikkalangizga eslatma ketadi.</p>
      <div class="maydonlar"><label>Sana<input type="date" name="sana" min="${bugun}" value="${esc(s?.vaqt.slice(0, 10) || kunQosh(bugun, 1))}" required></label>
        <label>Soat<input type="time" name="soat" step="900" value="${esc(s?.vaqt.slice(11, 16) || '10:00')}" required></label></div>
      <label class="maydon">Joy — manzil yoki onlayn havola<input name="joy" maxlength="200" value="${esc(joy0)}" placeholder="Masalan: Ofis, 3-qavat" required></label>
      <p class="band" aria-live="polite"></p>
      <div class="tugmalar"><button type="button" class="tugma oddiy" data-y>Bekor qilish</button><button class="tugma">${ik('send')}Taklif yuborish</button></div></form>`;
    const f = p.querySelector('form');
    const band = () => {
      const k = f.sana.value, x = (S.d.arizalar || []).filter((y) => faol(y) && meniki(y) && y.id !== a.id && y.suhbat.vaqt.startsWith(k));
      p.querySelector('.band').innerHTML = k ? (x.length ? `Shu kuni sizda: ${x.map((y) => `<b>${esc(y.suhbat.vaqt.slice(11, 16))}</b> ${esc(y.ism)}`).join(', ')}` : "Shu kuni sizda boshqa suhbat yo'q.") : '';
    };
    const yop = (v) => { p.remove(); ok(v); };
    f.sana.addEventListener('input', band); band();
    p.addEventListener('click', (e) => { if (e.target === p || e.target.closest('[data-y]')) yop(null); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const vaqt = `${f.sana.value} ${f.soat.value}`, joy = f.joy.value.trim();
      if (new Date(vaqt.replace(' ', 'T') + ':00+05:00') < Date.now() + 10 * 60e3) { p.querySelector('.band').textContent = "O'tgan yoki juda yaqin vaqt — boshqasini tanlang."; return; }
      try { localStorage.setItem('trainer-suhbat-joy', joy); } catch {}
      yop({ vaqt, joy });
    });
    p.addEventListener('keydown', (e) => { if (e.key === 'Escape') yop(null); });
    document.body.append(p); f.sana.focus();
  });
}

function arizaEkran(id) {
  const a = (S.d.arizalar || []).find((x) => x.id === id);
  if (!a) return `<p class="bosh-yoq">Topilmadi.</p>`;
  const b = buyurtma(a.vakansiya);
  const k = a.baho ? ballK(a.baho.ball) : '';
  return `<div class="tepa"><button class="orqa" data-orqa aria-label="Orqaga">${ik('arrow-left')}</button><div><span class="chip">${esc(a.id)} · ${esc(b?.lavozim || a.vakansiya)}</span><h1>${esc(a.ism)}</h1></div></div>
    <div class="sahifa"><div class="chap"><section class="hero ${a.holat === 'rad' ? 'xato' : k === 'y' ? 'tayyor' : 'kut'}">
      <p class="hero-yorliq">${ik(a.holat === 'rad' ? 'user-x' : 'star')}${a.holat === 'rad' ? 'Rad etildi — nomzodga xabar ketgan' : 'Agent bahosi'}</p>
      ${a.baho ? `<div style="display:flex;gap:var(--s3);align-items:center;margin-top:var(--s2)">${ball(a)}<p class="hero-matn" style="margin:0">${esc(a.baho.sabab)}</p></div>
        ${(a.baho.mos || []).map((x) => `<p class="plus">${esc(x)}</p>`).join('')}${(a.baho.xavf || []).map((x) => `<p class="minus">${esc(x)}</p>`).join('')}
        <p class="hero-izoh">Baho — yordam. Qaror HR'da.</p>` : `<p class="hero-matn">Baho yo'q</p>`}
      ${SUHBATCHI() && a.holat !== 'rad' ? `<div class="tugmalar">${faol(a) ? '' : `<button class="tugma" data-suhbat="${esc(a.id)}">${ik('calendar')}Suhbatga taklif</button>`}${HR() ? `<button class="tugma ikkinchi" data-rada="${esc(a.id)}">${ik('user-x')}Rad etish</button>` : ''}</div>` : ''}
    </section>${suhbatBlok(a)}${bosqBlok(a)}
    <div class="aloqa" style="margin-bottom:var(--s4)"><a class="tugma oddiy" href="tel:${esc(a.telefon)}">${ik('phone')}${esc(a.telefon)}</a>
      ${a.tg?.username ? `<a class="tugma oddiy" href="https://t.me/${esc(a.tg.username)}">${ik('send')}@${esc(a.tg.username)}</a>` : ''}</div></div>
    <div class="ong"><ul class="quti ro"><li><dl style="margin:0"><dt>Yashash joyi</dt><dd>${esc(a.joy)}</dd></dl></li><li><dl style="margin:0"><dt>Tajriba</dt><dd>${esc(a.tajriba)}</dd></dl></li>
      ${(a.javoblar || []).map((j) => `<li><dl class="javob" style="margin:0"><dt>${esc(j.savol)}</dt><dd>${esc(j.javob)}</dd></dl></li>`).join('')}
      <li><dl style="margin:0"><dt>Rezyume</dt><dd>${a.rezyume ? `${ik('paperclip')} ${esc(a.rezyume.nomi)} <span class="q-ost">— fayl botdagi ariza xabarida</span>` : "yo'q"}</dd></dl></li>
      <li><dl style="margin:0"><dt>Topshirildi</dt><dd>${esc(a.vaqt)} · ${esc(MANBA[a.manba || 'bot'] || a.manba)}${a.qoshdi ? ` (qo'shdi: ${esc(a.qoshdi.ism)})` : ''}</dd></dl></li></ul>
      ${izohBlok(a)}</div></div>`;
}
// bosqich: hozirgisi va o'tkazish (HR)
function bosqBlok(a) {
  if (a.holat === 'rad') return '';
  const h = a.holat || 'yangi';
  return `<section class="quti bosq"><p class="hero-yorliq">${ik('activity')}Bosqich</p><ol class="bosq-yol">${BOSQ.filter(([k]) => !['rad', 'zaxira'].includes(k)).map(([k, n], i, l) => {
      const j = l.findIndex(([x]) => x === h); return `<li class="${i < j ? 't' : i === j ? 'h' : ''}">${esc(n)}</li>`; }).join('')}${h === 'zaxira' ? '<li class="h">Zaxira</li>' : ''}</ol>
    ${HR() ? `<div class="bosq-otkaz"><select data-bosq-tanla aria-label="Yangi bosqich">${BOSQ.filter(([k]) => k !== h).map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select>
      <button class="tugma oddiy" data-otkaz="${esc(a.id)}">O'tkazish</button></div>` : ''}</section>`;
}
// izohlar va tarix (HR va vakansiya rahbari yozadi)
function izohBlok(a) {
  const q = [...(a.izohlar || []).map((x) => ({ ...x, tur: 'izoh' })), ...(a.tarix || []).map((x) => ({ ...x, tur: 'tarix' }))].sort((p, r) => String(r.vaqt).localeCompare(String(p.vaqt)));
  return `<h2 class="bolim">Izohlar va tarix</h2>
    ${SUHBATCHI() ? `<form class="izoh-forma" data-izoh="${esc(a.id)}"><textarea name="m" rows="2" maxlength="1000" placeholder="Ichki izoh — nomzod ko'rmaydi" aria-label="Izoh"></textarea><button class="tugma">Qo'shish</button></form>` : ''}
    <ul class="quti ro izohlar">${q.map((x) => `<li>${x.tur === 'izoh' ? `<b>${esc(x.ism || '')}</b> <span class="q-ost">${esc(sana(x.vaqt))}</span><p>${esc(x.matn)}</p>`
      : `<span class="q-ost">${esc(sana(x.vaqt))} · ${esc(BOSQ_N[x.holat] || x.holat)}${x.izoh ? ` — ${esc(x.izoh)}` : ''}</span>`}</li>`).join('') || `<li class="q-ost">Hali izoh yo'q.</li>`}
      <li class="q-ost">${esc(sana(a.vaqt))} · ariza tushdi</li></ul>`;
}

function chiz() {
  if (S.xato && !S.d) { ilova.innerHTML = `<main><header class="bosh"><h1>Oson Trainer</h1></header><p class="bosh-yoq">${esc(S.xato)}</p></main>`; return; }
  if (!S.d) { ilova.innerHTML = `<main><p class="bosh-yoq">${ik('loader-circle', 'aylanma')} Yuklanmoqda…</p></main>`; return; }
  const e = S.ekran;
  ilova.innerHTML = `<main>${e?.b ? buyurtmaEkran(e.b) : e?.a ? arizaEkran(e.a) : bosh()}</main>`;
  if (e) { tg?.BackButton?.show(); } else tg?.BackButton?.hide();
}
const ochish = (ekran) => { S.ekran = ekran; S.tarix = [...(S.tarix || []), ekran]; chiz(); scrollTo(0, 0); };
const orqaga = () => { (S.tarix ||= []).pop(); S.ekran = S.tarix.at(-1) || null; chiz(); };
tg?.BackButton?.onClick(orqaga);

ilova.addEventListener('click', async (e) => {
  const t = e.target.closest('button,a'); if (!t) return;
  if (t.dataset.tab) { S.tab = t.dataset.tab; return chiz(); }
  if ('yangiNomzod' in t.dataset) return nomzodSora();
  if (t.dataset.otkaz) return otkaz(t.dataset.otkaz, ilova.querySelector('[data-bosq-tanla]').value);
  if ('meniki' in t.dataset) { S.meniki = !S.meniki; return chiz(); }
  if (t.dataset.hafta) { S.hafta = t.dataset.hafta === '0' ? 0 : (S.hafta || 0) + +t.dataset.hafta; return chiz(); }
  if (t.dataset.suhbat) {
    const a = S.d.arizalar.find((x) => x.id === t.dataset.suhbat);
    const r = await suhbatSora(a);
    if (r) amal('suhbat', a.id, r);
  }
  if (t.dataset.sbekor) {
    const a = S.d.arizalar.find((x) => x.id === t.dataset.sbekor);
    if (await tasdiq(`${a.ism} bilan suhbat bekor qilinsinmi? Nomzodga xabar boradi.`)) amal('suhbat-bekor', a.id);
  }
  if (t.dataset.b) return ochish({ b: t.dataset.b });
  if (t.dataset.a) return ochish({ a: t.dataset.a });
  if ('orqa' in t.dataset) return orqaga();
  if ('tola' in t.dataset) return tolaAlmashtir();
  if (t.dataset.joyla) {
    const b = buyurtma(t.dataset.joyla);
    if (await tasdiq(`«${b.lavozim}» e'loni ${S.d.kanal || 'kanal'}ga joylansinmi?`)) amal('joyla', b.id);
  }
  if (t.dataset.radb) {
    const s = await sababSora('Hozir aktual emas', "Sababini yozing — rahbarga yetkaziladi.");
    if (s) amal('rad', t.dataset.radb, { sabab: s });
  }
  if (t.dataset.rada) {
    const a = S.d.arizalar.find((x) => x.id === t.dataset.rada);
    if (await tasdiq(`${a.ism} (${a.id}) ga muloyim rad xabari yuboriladi. Qaytarib bo'lmaydi. Davom etamizmi?`)) amal('rad-ariza', a.id);
  }
});

yukla();
setInterval(() => { if (!document.hidden && !NAMUNA) yukla(); }, 30e3);

// doska filtrlari, izoh formasi, sudrab o'tkazish
ilova.addEventListener('change', (e) => { const f = e.target.dataset?.filtr; if (f) { S[f] = e.target.value || null; chiz(); } });
ilova.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-izoh]'); if (!f) return;
  e.preventDefault();
  const m = f.m.value.trim(); if (!m) return;
  amal('izoh', f.dataset.izoh, { matn: m });
});
let sudralgan = null;
ilova.addEventListener('dragstart', (e) => { const k = e.target.closest?.('.dk'); if (k) { sudralgan = k.dataset.a; e.dataTransfer.effectAllowed = 'move'; k.classList.add('sudr'); } });
ilova.addEventListener('dragend', () => { sudralgan = null; ilova.querySelectorAll('.sudr,.ustun.ust').forEach((x) => x.classList.remove('sudr', 'ust')); });
ilova.addEventListener('dragover', (e) => { const u = e.target.closest?.('.ustun'); if (u && sudralgan) { e.preventDefault(); ilova.querySelectorAll('.ustun.ust').forEach((x) => x !== u && x.classList.remove('ust')); u.classList.add('ust'); } });
ilova.addEventListener('drop', (e) => { const u = e.target.closest?.('.ustun'); if (u && sudralgan) { e.preventDefault(); const id = sudralgan; sudralgan = null; otkaz(id, u.dataset.ustun); } });
