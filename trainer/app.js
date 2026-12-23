// Oson Trainer WebApp (Telegram) — https://office.osonacademy.uz/trainer/. Har kim o'z rolidagi ko'rinishni oladi (rolni server initData'dan aniqlaydi):
//   admin — hammasi + odamlar; HR — hamma buyurtma va ariza, tugmalar (Joylash, Rad etish, nomzodni rad etish); rahbar — o'z buyurtmalari;
//   nomzod — o'z arizasi holati va ochiq vakansiyalar. Tugma bosilsa amal VPS navbatiga tushadi, bot (Abdulloh kompyuteri) bir necha soniyada bajaradi.
// Ko'rinish (23.12) — platforma: chap menyu (telefonda pastki menyu), bosh sahifa, vakansiyalar, nomzodlar, doska, suhbatlar, hisobot, jamoa.
// Kalendar (18.12): suhbatlar hafta/oy ko'rinishida (HR va rahbar); arizadan «Suhbatga taklif» — sana, soat, joy → nomzodga botda taklif.
// To'g'ridan-to'g'ri ochish: bot xabaridagi «Panelda ochish» — ?ochish=a_A-001 | b_B-001 | kalendar va boshqa bo'lim nomi (shaxsiy chat) yoki startapp (guruh).
// Brauzerda ko'rish: ?namuna=admin|hr|rahbar|nomzod (namuna.js).
import { IK } from './ikonlar.js?v=20261223a';

const API = 'https://updater-api.osonacademy.uz/trainer-api';
const tg = window.Telegram?.WebApp;
const INIT = tg?.initData || '';
const NAMUNA = new URLSearchParams(location.search).get('namuna');
let BOSHLASH = tg?.initDataUnsafe?.start_param || new URLSearchParams(location.search).get('ochish');
const ilova = document.getElementById('ilova');
const ik = (n, c = '') => `<svg class="ik ${c}" viewBox="0 0 24 24" aria-hidden="true">${IK[n] || ''}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function mavzu() {
  document.documentElement.dataset.theme = (NAMUNA && new URLSearchParams(location.search).get('mavzu')) || (tg?.colorScheme === 'dark' ? 'dark' : 'light');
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

const S = { d: null, tab: 'bosh', ekran: null, xato: null, yigiq: (() => { try { return !!localStorage.getItem('trainer-yigiq'); } catch { return false; } })() };
const ROL = { admin: 'Admin', hr: 'HR', rahbar: "Bo'lim rahbari", nomzod: 'Nomzod' };
const HR = () => ['admin', 'hr'].includes(S.d?.rol);
// suhbatni o'tkazadigan odam vaqtini o'zi belgilaydi (Abdulloh, 18.12): HR yoki vakansiya rahbari (rahbar faqat o'z vakansiyalarini ko'radi)
const SUHBATCHI = () => HR() || S.d?.rol === 'rahbar';
const meniki = (a) => String(a.suhbat?.kim) === String(S.d?.id);

// ── ma'lumot ──
let oxirgiIz = '';
// foydalanuvchi yozayotgan yoki tanlayotgan bo'lsa, fon yangilanishi sahifani qayta chizmaydi (yozgani o'chib ketmasin)
const yozyapti = () => { const f = document.activeElement; return !!f && ilova.contains(f) && (f.tagName === 'SELECT' || (/^(TEXTAREA|INPUT)$/.test(f.tagName) && !!f.value)); };
async function yukla(fon = false) {
  if (NAMUNA) { S.d = structuredClone((await import('./namuna.js?v=20261223a')).NAMUNA[NAMUNA] || {}); chiz(); return boshlashOch(); }
  if (!INIT) { S.xato = "Bu panel Telegram'da, Oson Trainer botidagi «Panel» tugmasi orqali ochiladi."; return chiz(); }
  try {
    const r = await fetch(`${API}/men`, { cache: 'no-store', headers: { 'X-Init-Data': INIT } });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).xato || r.status);
    S.d = await r.json(); S.xato = null;
    const iz = JSON.stringify({ ...S.d, vaqt: 0 });
    if (fon && (iz === oxirgiIz || yozyapti() || sudralgan)) { ilova.querySelectorAll('.jonli').forEach((x) => { x.outerHTML = jonli(); }); return; }
    oxirgiIz = iz;
  } catch (e) { if (fon && S.d) return; S.xato = `Ma'lumotni olib bo'lmadi: ${e.message}`; }
  chiz(); boshlashOch();
}
// bot xabaridagi «Panelda ochish» — kerakli sahifa (bir marta)
function boshlashOch() {
  if (!BOSHLASH || !S.d) return;
  const x = BOSHLASH; BOSHLASH = null;
  if (SAHIFA[x]) { S.tab = x; return chiz(); }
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
    return `<section class="qt"><div class="matn" style="padding-bottom:0"><b style="font:600 18px var(--f-head);color:var(--c-fg)">${esc(b?.lavozim || a.vakansiya)}</b><br>${esc(a.id)} · ${esc(sana(a.vaqt))}</div>
      <ol class="yol">
        <li class="yq t"><span class="b-ik">${ik('check')}</span><b>Ariza topshirildi</b><span>${esc(sana(a.vaqt))}</span></li>
        <li class="yq ${rad || s ? 't' : 'h'}"><span class="b-ik">${ik(rad || s ? 'check' : 'clock')}</span><b>HR ko'rib chiqmoqda</b><span>${rad || s ? "Ko'rib chiqildi" : 'Javobni shu botda olasiz'}</span></li>
        <li class="yq ${rad ? 'x' : s ? 'h' : ''}"><span class="b-ik">${ik(rad ? 'x' : 'calendar')}</span><b>${rad ? 'Afsuski, bu safar emas' : s ? 'Suhbatga taklif qilindingiz' : 'Suhbat'}</b><span>${rad ? "Yangi vakansiyalarni kuzatib boring — mos ish chiqsa, yana kutamiz" : s ? esc(sMatn) : "Mos kelsangiz, HR suhbatga taklif qiladi"}</span></li>
      </ol></section>`;
  }).join('');
  const ochiq = (d.ochiq || []).map((b) => `<a class="qator" href="${esc(b.havola || '#')}"><span class="chiziq"></span><span><span class="q-nom">${esc(b.lavozim)}</span><p class="q-ost">${esc(b.ish_joyi || '')}</p></span>${ik('chevron-right')}</a>`).join('');
  return `<div class="ikki"><section><h2 class="bolim">Arizalarim</h2>${yollar || `<p class="yoq0">Siz hali ariza topshirmagansiz. Ochiq vakansiyalar — yonida.</p>`}</section>
    <section><h2 class="bolim">Ochiq vakansiyalar</h2>${ochiq || `<p class="yoq0">Hozir ochiq vakansiya yo'q.</p>`}
    ${d.kanal ? `<a class="tugma keng" href="https://t.me/${esc(d.kanal.replace('@', ''))}">${ik('megaphone')}Kanalga obuna bo'lish</a><p class="q-ost" style="text-align:center;margin-top:var(--s2)">Barcha vakansiyalar — ${esc(d.kanal)}</p>` : ''}</section></div>`;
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

// ── platforma karkasi (23.12, Abdulloh: «oddiy panel emas — platforma»): kompyuterda chap menyu + yuqori qator, telefonda pastki menyu ──
const KENG = matchMedia('(min-width: 900px)');
KENG.addEventListener('change', () => S.d && chiz());
const yangilar = () => (S.d.arizalar || []).filter((a) => (a.holat || 'yangi') === 'yangi').sort((p, q) => (q.baho?.ball || 0) - (p.baho?.ball || 0));
const hozirT = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
// bo'limlar: faqat ishlaydigan sahifalar; belgi (son) — shu bo'limda kutilayotgan ish
function menyu() {
  const bm = S.d.buyurtmalar || [], rah = S.d.rol === 'rahbar';
  const g = [['', [['bosh', 'Bosh sahifa', 'layout-dashboard']]],
    ['Yollash', [['vakansiya', rah ? 'Buyurtmalarim' : 'Vakansiyalar', 'briefcase', HR() ? bm.filter((b) => b.holat === 'hr-da').length : 0],
      ['nomzod', 'Nomzodlar', 'users', yangilar().length], ['doska', 'Doska', 'square-kanban'],
      ['kalendar', 'Suhbatlar', 'calendar', kelgusi().filter((a) => a.suhbat.vaqt.startsWith(bugunT())).length]]]];
  if (HR()) g.push(['Tahlil', [['hisobot', 'Hisobot', 'chart-column']]]);
  if (S.d.rol === 'admin') g.push(['Boshqaruv', [['jamoa', 'Jamoa', 'shield-user']]]);
  return g;
}
const joriy = () => (S.ekran?.a ? 'nomzod' : S.ekran?.b ? 'vakansiya' : S.tab);
const mTugma = ([k, n, i, s]) => `<button data-tab="${k}"${joriy() === k ? ' aria-current="page"' : ''} title="${esc(n)}">${ik(i)}<span>${esc(n)}</span>${s ? `<b aria-label="${s} ta kutilmoqda">${s}</b>` : ''}</button>`;
function karkas(ich) {
  const d = S.d, g = menyu();
  if (d.rol === 'nomzod') return `<div class="portal"><header class="yuqori"><img src="logo.jpg" alt="" width="32" height="32"><b class="y-nom">Oson Trainer</b><span class="o-ng">${tolaTugma()}</span></header><main>${ich}</main></div>`;
  const hamma = g.flatMap(([gn, x]) => x.map(([k, n, i, son]) => [k, n, i, son || 0, gn]));
  const hoz = hamma.find(([k]) => k === joriy()) || hamma[0];
  const e = S.ekran, uchi = e?.a ? S.d.arizalar?.find((x) => x.id === e.a)?.ism : e?.b ? buyurtma(e.b)?.lavozim : null;
  const past = hamma.length > 5 ? hamma.filter(([k]) => ['bosh', 'nomzod', 'doska', 'kalendar'].includes(k)) : hamma;
  const yana = hamma.filter((x) => !past.includes(x));
  return `<a class="otla" href="#asosiy">Asosiy qismga o'tish</a><div class="karkas${S.yigiq ? ' yigiq' : ''}">
    <aside class="yon"><div class="yon-bosh"><img src="logo.jpg" alt="" width="36" height="36"><span><b>Oson Trainer</b><small>HR platforma</small></span></div>
      <nav aria-label="Asosiy menyu">${g.map(([n, x]) => `${n ? `<p>${esc(n)}</p>` : ''}${x.map(mTugma).join('')}`).join('')}</nav>
      <div class="yon-past">${jonli()}<div class="men"><span class="ava" aria-hidden="true">${esc(bosh2(d.ism || ROL[d.rol]))}</span><span><b>${esc(d.ism || '')}</b><small>${esc(ROL[d.rol] || d.rol)}</small></span></div>
        <button class="yig" data-yig aria-label="${S.yigiq ? 'Menyuni yoyish' : "Menyuni yig'ish"}">${ik(S.yigiq ? 'panel-left-open' : 'panel-left-close')}<span>Menyuni yig'ish</span></button></div></aside>
    <div class="asosiy"><header class="yuqori">
        ${uchi ? `<button class="orqa" data-orqa aria-label="Orqaga">${ik('arrow-left')}</button>` : '<img class="y-logo" src="logo.jpg" alt="" width="32" height="32">'}
        <div class="yol-izi">${hoz[4] ? `<span class="y-guruh">${esc(hoz[4])}</span>` : ''}${uchi ? `<button data-tab="${hoz[0]}">${esc(hoz[1])}</button><b>${esc(KENG.matches ? uchi : hoz[1])}</b>` : `<b>${KENG.matches ? esc(hoz[1]) : 'Oson Trainer'}</b>`}</div>
        <span class="o-ng"><button class="qidir-t" data-qidir-och aria-label="Qidirish">${ik('search')}<span>Nomzod yoki vakansiya</span><kbd>Ctrl K</kbd></button><span class="y-jonli">${jonli()}</span>${tolaTugma()}</span></header>
      <main id="asosiy" tabindex="-1">${ich}</main></div>
    <nav class="past" aria-label="Asosiy menyu">${past.map(([k, n, ...x]) => mTugma([k, k === 'bosh' ? 'Bosh' : n, ...x])).join('')}${yana.length ? `<button data-yana${yana.some(([k]) => k === joriy()) ? ' aria-current="page"' : ''}>${ik('ellipsis')}<span>Yana</span>${yana.some((x) => x[3]) ? `<b>${yana.reduce((s, x) => s + (x[3] || 0), 0)}</b>` : ''}</button>` : ''}</nav></div>`;
}
function yanaOyna() {
  const p = Object.assign(document.createElement('div'), { className: 'parda' });
  p.innerHTML = `<div class="oyna yana" role="dialog" aria-modal="true" aria-label="Boshqa bo'limlar">${menyu().flatMap(([, x]) => x).filter(([k]) => !['bosh', 'nomzod', 'doska', 'kalendar'].includes(k)).map(mTugma).join('')}</div>`;
  p.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t || e.target === p) p.remove(); if (t) otish(t.dataset.tab); });
  document.body.append(p); p.querySelector('button').focus();
}

// ── umumiy bo'laklar ──
const bosh2 = (ism) => String(ism || '?').replace(/[(@].*$/, '').trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?';
const rangi = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 5;
const ava = (ism, c = '') => `<span class="ava r${rangi(ism)} ${c}" aria-hidden="true">${esc(bosh2(ism))}</span>`;
const sarlavha = (nom, izoh, amallar = '') => `<div class="sh"><div><h1>${esc(nom)}</h1>${izoh ? `<p>${izoh}</p>` : ''}</div>${amallar ? `<div class="sh-amal">${amallar}</div>` : ''}</div>`;
const bosh0 = (i, nom, izoh, tugma = '') => `<div class="bosh0">${ik(i)}<b>${nom}</b><p>${izoh}</p>${tugma}</div>`;
const belgi = (k, m) => `<span class="belgi ${k}">${esc(m)}</span>`;
const BOSQ_R = { yangi: 'kut', saralandi: 'kut', suhbat: 'kut', test: 'ora', taklif: 'ora', stajirovka: 'ora', qabul: 'tayyor', zaxira: '', rad: 'xato' };
const bosqBelgi = (a) => belgi(BOSQ_R[a.holat || 'yangi'] ?? '', BOSQ_N[a.holat || 'yangi'] || a.holat);
const vBelgi = (b) => (b.holat === 'hr-da' ? belgi('kut', 'Qaror kutyapti') : b.holat === 'elon-qilindi' ? belgi('tayyor', "E'londa") : b.holat === 'rad' ? belgi('', 'Aktual emas') : belgi('', b.holat));
const buyurtmaT = () => `<button class="tugma" data-bot="Yangi xodim kerak: ">${ik('plus')}Buyurtma berish</button>`;
const nomzodT = (c = 'oddiy') => (HR() ? `<button class="tugma ${c}" data-yangi-nomzod>${ik('user-plus')}Nomzod qo'shish</button>` : '');
const quti = (nom, ich, havola = '') => `<section class="qt"><header><h2>${esc(nom)}</h2>${havola}</header>${ich}</section>`;
const hammasi = (tab, m = 'Hammasi') => `<button class="havola" data-tab="${tab}">${m}${ik('chevron-right')}</button>`;

// ── Bosh sahifa: nima qilish kerak → suhbatlar → vakansiyalar va voronka ──
function kutilmoqda() {
  const bm = S.d.buyurtmalar || [], ar = S.d.arizalar || [], h = hozirT(), men = (a) => HR() || meniki(a), q = [];
  if (HR()) for (const b of bm.filter((x) => x.holat === 'hr-da')) q.push({ i: 'briefcase', m: 'Vakansiya bo\'yicha qaror bering', o: `${b.lavozim} · ${b.rahbar?.ism || b.bolim || ''}`, b: b.id });
  for (const a of ar.filter((x) => faol(x)?.holat === 'boshqa-vaqt' && men(x))) q.push({ i: 'calendar-clock', k: 'xato', m: 'Suhbatga yangi vaqt belgilang', o: `${a.ism}${a.suhbat.nomzod_izoh ? ` — «${a.suhbat.nomzod_izoh}»` : ''}`, a: a.id });
  for (const a of ar.filter((x) => faol(x) && x.holat === 'suhbat' && x.suhbat.holat !== 'boshqa-vaqt' && x.suhbat.vaqt < h && men(x))) q.push({ i: 'list-checks', m: 'Suhbat natijasini belgilang', o: `${a.ism} · ${sana(a.suhbat.vaqt)}`, a: a.id });
  for (const a of yangilar()) q.push({ i: 'inbox', m: "Yangi nomzodni ko'rib chiqing", o: `${a.ism} · ${buyurtma(a.vakansiya)?.lavozim || a.vakansiya}`, a: a.id, ball: a });
  return q;
}
function boshSahifa() {
  const bm = S.d.buyurtmalar || [], ar = S.d.arizalar || [], q = kutilmoqda(), kel = kelgusi(), bugun = bugunT();
  const sh = sarlavha(S.d.ism ? `Assalomu alaykum, ${S.d.ism.split(' ')[0]}` : 'Bosh sahifa', esc(sanaUz(bugun)), (bm.length ? nomzodT() : '') + buyurtmaT());
  if (!bm.length) return sh + `<section class="qt boshla"><header><h2>Yollashni boshlash</h2></header><ol>
      <li><b>Buyurtma bering</b><p>Kim kerakligini botga oddiy gap bilan yozing. Agent savol berib, talablar va e'lon matnini tayyorlaydi.</p></li>
      <li><b>HR tasdiqlaydi</b><p>Tasdiqdan keyin e'lon ${esc(S.d.kanal || 'kanal')}ga «Ariza topshirish» tugmasi bilan chiqadi.</p></li>
      <li><b>Nomzodlar shu yerga tushadi</b><p>Har ariza 10 ballik baho bilan keladi. Suhbat, izoh va keyingi bosqichlar ham shu platformada.</p></li></ol></section>`;
  const hafta = kunQosh(bugun, 7);
  const k = [['briefcase', "E'londagi vakansiya", bm.filter((b) => b.holat === 'elon-qilindi').length, 'vakansiya'],
    ['users', 'Jarayondagi nomzod', ar.filter((a) => !['rad', 'zaxira', 'qabul'].includes(a.holat)).length, 'nomzod'],
    ['calendar', '7 kun ichidagi suhbat', kel.filter((a) => a.suhbat.vaqt.slice(0, 10) < hafta).length, 'kalendar'],
    ['user-check', 'Qabul qilindi', ar.filter((a) => a.holat === 'qabul').length, 'doska']];
  const korsat = S.kutHamma ? q : q.slice(0, 6);
  const ochiq = bm.filter((b) => b.holat !== 'rad');
  return sh + `<div class="kpi">${k.map(([i, n, s, t]) => `<button data-tab="${t}">${ik(i)}<span>${n}</span><b>${s}</b></button>`).join('')}</div>
    <div class="ish"><div>${quti('Sizdan kutilmoqda', q.length ? `<ul class="vazifa">${korsat.map((x) => `<li><button ${x.a ? `data-a="${esc(x.a)}"` : `data-b="${esc(x.b)}"`} class="${x.k || ''}">${x.ball ? ball(x.ball) : `<span class="v-ik">${ik(x.i)}</span>`}<span><b>${esc(x.m)}</b><small>${esc(x.o)}</small></span>${ik('chevron-right')}</button></li>`).join('')}</ul>
        ${q.length > korsat.length ? `<button class="havola keng" data-kut-hamma>Yana ${q.length - korsat.length} ta</button>` : ''}` : bosh0('circle-check', 'Hammasi bajarilgan', 'Hozir sizdan kutilayotgan ish yo\'q.'))}
      ${quti('Vakansiyalar', ochiq.length ? `<ul class="vk">${ochiq.map((b) => { const x = arizalari(b.id); return `<li><button data-b="${esc(b.id)}"><span><b>${esc(b.lavozim)}</b><small>${esc(b.id)} · ${esc(b.bolim || '')}</small></span><span class="vk-son"><b>${x.length}</b> nomzod</span>${vBelgi(b)}</button></li>`; }).join('')}</ul>` : bosh0('briefcase', "Faol vakansiya yo'q", 'Yangi buyurtma bering.'), hammasi('vakansiya'))}</div>
      <div>${quti('Yaqin suhbatlar', kel.length ? `<div class="sb">${kel.slice(0, 5).map((a) => hodisa(a)).join('')}</div>` : bosh0('calendar', "Belgilangan suhbat yo'q", 'Nomzod sahifasida «Suhbatga taklif» ni bosing.'), hammasi('kalendar', 'Kalendar'))}
      ${ar.length ? quti('Voronka', voronkaChiz(ar), HR() ? hammasi('hisobot', 'Hisobot') : '') : ''}</div></div>`;
}

// ── jadvallar (kompyuterda jadval, telefonda qatorlar) ──
const mos = (matn) => { const q = (S.q || '').trim().toLowerCase(); return !q || matn.toLowerCase().includes(q); };
const saralash = (k, n) => `<th scope="col" aria-sort="${S.sr?.k === k ? (S.sr.t ? 'ascending' : 'descending') : 'none'}"><button data-sr="${k}">${n}${S.sr?.k === k ? ik(S.sr.t ? 'arrow-up' : 'arrow-down') : ''}</button></th>`;
const tanla = (k, nom, x, v) => `<select data-filtr="${k}" aria-label="${nom}"><option value="">${nom}</option>${x.map(([i, n]) => `<option value="${esc(i)}"${v === i ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
const qidirM = (p) => `<label class="qidir">${ik('search')}<input type="search" data-q placeholder="${p}" aria-label="${p}" value="${esc(S.q || '')}"></label>`;
const tozala = () => (S.q || S.dv || S.dm || S.db || S.dh ? `<button class="havola" data-tozala>${ik('filter-x')}Filtrni tozalash</button>` : '');

function vakansiyaJadval() {
  const x = [...(S.d.buyurtmalar || [])].reverse().filter((b) => (!S.dh || b.holat === S.dh) && mos(`${b.id} ${b.lavozim} ${b.bolim} ${b.rahbar?.ism}`));
  if (!x.length) return bosh0('search', 'Mos vakansiya topilmadi', "Filtr yoki qidiruv so'zini o'zgartiring.", tozala());
  if (!KENG.matches) return `<div class="royxat">${x.map(bQator).join('')}</div>`;
  return `<div class="jd"><table><thead><tr><th scope="col">Vakansiya</th><th scope="col">Bo'lim</th><th scope="col">Rahbar</th><th scope="col">Holat</th><th scope="col" class="son">Nomzod</th><th scope="col" class="son">8+ ball</th><th scope="col">Muddat</th><th scope="col">Yaratildi</th></tr></thead>
    <tbody>${x.map((b) => { const ar = arizalari(b.id); return `<tr data-b="${esc(b.id)}"><td><button class="t-nom" data-b="${esc(b.id)}">${esc(b.lavozim)}</button><small>${esc(b.id)} · ${esc(b.soni || 1)} kishi</small></td><td>${esc(b.bolim || '—')}</td><td>${esc(b.rahbar?.ism || '—')}</td><td>${vBelgi(b)}</td>
      <td class="son">${ar.length}</td><td class="son">${ar.filter((a) => a.baho?.ball >= 8).length}</td><td>${esc(b.muddat || '—')}</td><td>${esc(sana(b.yaratildi).slice(0, 5))}</td></tr>`; }).join('')}</tbody></table></div>`;
}
function vakansiyaSahifa() {
  const bm = S.d.buyurtmalar || [], n = (h) => bm.filter((b) => b.holat === h).length;
  const sh = sarlavha(S.d.rol === 'rahbar' ? 'Buyurtmalarim' : 'Vakansiyalar', "Buyurtmadan e'longacha: talablar, holat va kelgan nomzodlar", buyurtmaT());
  if (!bm.length) return sh + `<section class="qt">${bosh0('briefcase', "Hali vakansiya yo'q", 'Kim kerakligini botga yozing — agent talablar va e\'lon matnini tayyorlaydi.', buyurtmaT())}</section>`;
  return sh + `<div class="qt"><div class="asbob"><div class="seg" role="group" aria-label="Holat">${[['', 'Hammasi', bm.length], ['hr-da', 'Qaror kutyapti', n('hr-da')], ['elon-qilindi', "E'londa", n('elon-qilindi')], ['rad', 'Aktual emas', n('rad')]]
    .map(([k, m, s]) => `<button data-dh="${k}" aria-pressed="${(S.dh || '') === k}">${m}<b>${s}</b></button>`).join('')}</div>${qidirM('Lavozim, bo\'lim yoki rahbar')}</div><div id="jadval">${vakansiyaJadval()}</div></div>`;
}
function nomzodJadval() {
  const sr = S.sr || { k: 'ball', t: false };
  const qiy = { ball: (a) => a.baho?.ball || 0, ism: (a) => a.ism.toLowerCase(), vaqt: (a) => a.vaqt, bosq: (a) => BOSQ.findIndex(([k]) => k === (a.holat || 'yangi')) }[sr.k];
  const x = (S.d.arizalar || []).filter((a) => (!S.dv || a.vakansiya === S.dv) && (!S.dm || (a.manba || 'bot') === S.dm) && (!S.db || (a.holat || 'yangi') === S.db) && mos(`${a.id} ${a.ism} ${a.telefon} ${a.joy} ${a.tg?.username || ''}`))
    .sort((p, q) => { const a = qiy(p), b = qiy(q); return (a < b ? -1 : a > b ? 1 : 0) * (sr.t ? 1 : -1); });
  if (!x.length) return bosh0('search', 'Mos nomzod topilmadi', "Filtr yoki qidiruv so'zini o'zgartiring.", tozala());
  if (!KENG.matches) return `<div class="royxat">${x.map(aQator).join('')}</div>`;
  S.sr ||= sr;
  return `<div class="jd"><table><thead><tr>${saralash('ism', 'Nomzod')}<th scope="col">Vakansiya</th>${saralash('ball', 'Baho')}${saralash('bosq', 'Bosqich')}<th scope="col">Suhbat</th><th scope="col">Manba</th>${saralash('vaqt', 'Tushgan')}</tr></thead>
    <tbody>${x.map((a) => `<tr data-a="${esc(a.id)}"><td><span class="odam">${ava(a.ism)}<span><button class="t-nom" data-a="${esc(a.id)}">${esc(a.ism)}</button><small>${esc(a.telefon)} · ${esc(a.joy)}</small></span></span></td><td>${esc(buyurtma(a.vakansiya)?.lavozim || a.vakansiya)}</td><td>${ball(a)}</td><td>${bosqBelgi(a)}</td>
      <td>${faol(a) ? belgi(SUHBAT[a.suhbat.holat][1], sana(a.suhbat.vaqt)) : '<span class="yoq">—</span>'}</td><td>${esc(MANBA[a.manba || 'bot'] || a.manba)}</td><td>${esc(sana(a.vaqt))}</td></tr>`).join('')}</tbody></table></div><p class="jd-son">${x.length} ta nomzod</p>`;
}
const vkTanlov = () => (S.d.buyurtmalar || []).filter((b) => arizalari(b.id).length).map((b) => [b.id, `${b.id} ${b.lavozim}`]);
function nomzodSahifa() {
  const ar = S.d.arizalar || [];
  const sh = sarlavha('Nomzodlar', "Botdan kelgan va HR qo'shgan hamma nomzodlar", nomzodT(''));
  if (!ar.length) return sh + `<section class="qt">${bosh0('users', "Hali nomzod yo'q", HR() ? "E'londan ariza kelsa, shu yerda ko'rinadi. hh.uz yoki tavsiya orqali kelganini rezyumesi bilan o'zingiz qo'shing." : "Vakansiyangizga ariza kelsa, shu yerda ko'rinadi.", nomzodT(''))}</section>`;
  return sh + `<div class="qt"><div class="asbob">${qidirM('Ism, telefon yoki manzil')}${tanla('dv', 'Vakansiya', vkTanlov(), S.dv)}${tanla('db', 'Bosqich', BOSQ, S.db)}${tanla('dm', 'Manba', Object.entries(MANBA), S.dm)}${tozala()}</div><div id="jadval">${nomzodJadval()}</div></div>`;
}

// ── Doska: kompyuterda ustunlar (HR sudraydi), telefonda bosqich tanlanadi va ro'yxat chiqadi ──
function doska() {
  const ar = S.d.arizalar || [];
  const f = ar.filter((a) => (!S.dv || a.vakansiya === S.dv) && (!S.dm || (a.manba || 'bot') === S.dm));
  const sud = HR() && matchMedia('(hover: hover)').matches;
  const bosq = (k) => f.filter((a) => (a.holat || 'yangi') === k).sort((p, q) => (q.baho?.ball || 0) - (p.baho?.ball || 0));
  const sh = sarlavha('Doska', sud ? "Nomzodni sudrab keyingi bosqichga o'tkazing. «Rad etildi» nomzodga xabar yuboradi." : 'Nomzodlar bosqichlar bo\'yicha', nomzodT(''));
  if (!ar.length) return sh + `<section class="qt">${bosh0('square-kanban', "Doska hozircha bo'sh", "Birinchi nomzod kelishi bilan u «Yangi» ustunida paydo bo'ladi.", nomzodT(''))}</section>`;
  const as = `<div class="asbob">${tanla('dv', 'Vakansiya', vkTanlov(), S.dv)}${tanla('dm', 'Manba', Object.entries(MANBA), S.dm)}${tozala()}</div>`;
  if (!KENG.matches) {
    const k0 = S.du || (BOSQ.find(([k]) => bosq(k).length) || BOSQ[0])[0], x = bosq(k0);
    return sh + as + `<div class="seg aylan" role="group" aria-label="Bosqich">${BOSQ.map(([k, n]) => `<button data-du="${k}" aria-pressed="${k === k0}">${esc(n)}<b>${bosq(k).length}</b></button>`).join('')}</div>${x.length ? x.map(aQator).join('') : `<section class="qt">${bosh0('users', "Bu bosqichda nomzod yo'q", 'Boshqa bosqichni tanlang.')}</section>`}`;
  }
  return sh + as + `<div class="doska">${BOSQ.map(([k, n]) => { const x = bosq(k);
    return `<section class="ustun ${BOSQ_R[k]}" data-ustun="${k}" aria-label="${esc(n)}"><h3>${esc(n)}<b>${x.length}</b></h3>${x.map((a) => dKarta(a, sud)).join('')}</section>`; }).join('')}</div>`;
}
const dKarta = (a, sud) => { const b = buyurtma(a.vakansiya);
  return `<button class="dk" data-a="${esc(a.id)}"${sud ? ' draggable="true"' : ''}><span class="dk-b"><b>${esc(a.ism)}</b>${ball(a)}</span>${S.dv ? '' : `<span class="dk-o">${esc(b?.lavozim || a.vakansiya)}</span>`}
    <span class="dk-p"><span>${esc(MANBA[a.manba || 'bot'] || a.manba)}</span>${faol(a) ? belgi(SUHBAT[a.suhbat.holat][1], sana(a.suhbat.vaqt)) : `<span>${esc(sana(a.vaqt).slice(0, 5))}</span>`}</span></button>`; };

// ── Suhbatlar: hafta (telefon va kompyuter), oy (kompyuter) ──
const kelgusi = () => suhbatlar().filter((a) => a.suhbat.vaqt.slice(0, 10) >= bugunT());
const hodisa = (a, qisqa) => { const s = a.suhbat, [m, k] = SUHBAT[s.holat];
  return `<button class="hodisa ${k}" data-a="${esc(a.id)}"><b class="h-vaqt">${qisqa ? '' : `<small>${esc(sana(s.vaqt).slice(0, 5))}</small>`}${esc(s.vaqt.slice(11, 16))}</b>
    <span class="h-nom">${esc(a.ism)}</span><span class="h-ost">${esc(buyurtma(a.vakansiya)?.lavozim || a.vakansiya)}${s.ism && !qisqa ? ` · o'tkazadi: ${meniki(a) ? 'siz' : esc(s.ism)}` : ''}</span><span class="h-holat">${esc(m)}</span></button>`; };
function kalendar() {
  const bugun = bugunT(), oyK = KENG.matches && S.kk === 'oy', sb = suhbatlar(), oy = (k) => OYLAR[+k.slice(5, 7) - 1];
  let kunlar, nom, shuOy = null;
  if (oyK) {
    const [y, m] = bugun.split('-').map(Number), b1 = new Date(Date.UTC(y, m - 1 + (S.hafta || 0), 1)).toISOString().slice(0, 10);
    shuOy = b1.slice(0, 7); const d0 = kunQosh(b1, -((hKun(b1) + 6) % 7)), son = new Date(Date.UTC(+b1.slice(0, 4), +b1.slice(5, 7), 0)).getUTCDate();
    kunlar = Array.from({ length: Math.ceil(((hKun(b1) + 6) % 7 + son) / 7) * 7 }, (_, i) => kunQosh(d0, i));
    nom = `${oy(b1)[0].toUpperCase()}${oy(b1).slice(1)} ${b1.slice(0, 4)}`;
  } else {
    const dush = kunQosh(bugun, -((hKun(bugun) + 6) % 7) + 7 * (S.hafta || 0));
    kunlar = Array.from({ length: 7 }, (_, i) => kunQosh(dush, i));
    nom = `${+kunlar[0].slice(8)}${oy(kunlar[0]) !== oy(kunlar[6]) ? `-${oy(kunlar[0])}` : ''} – ${+kunlar[6].slice(8)}-${oy(kunlar[6])}`;
  }
  const bosh = (S.d.arizalar || []).some((a) => faol(a) && !meniki(a)) || S.meniki, kel = kelgusi();
  return sarlavha('Suhbatlar', "Vaqtni suhbatni o'tkazadigan odam belgilaydi. 1 soat oldin eslatma boradi.") + `<div class="kal-ish"><div class="qt"><div class="asbob kal-bosh">
      <button class="kv" data-hafta="-1" aria-label="Oldingisi">${ik('chevron-left')}</button><button class="kv" data-hafta="1" aria-label="Keyingisi">${ik('chevron-right')}</button><h2>${esc(nom)}</h2>
      ${S.hafta ? '<button class="havola" data-hafta="0">Bugun</button>' : ''}<span class="o-ng">${bosh ? `<button class="tugma oddiy kichik" data-meniki aria-pressed="${!!S.meniki}">Faqat meniki</button>` : ''}
      ${KENG.matches ? `<div class="seg" role="group" aria-label="Ko'rinish"><button data-kk="hafta" aria-pressed="${!oyK}">Hafta</button><button data-kk="oy" aria-pressed="${oyK}">Oy</button></div>` : ''}</span></div>
    <div class="kal${oyK ? ' oy' : ''}">${oyK ? [1, 2, 3, 4, 5, 6, 0].map((i) => `<p class="kun-q">${KUNQ[i]}</p>`).join('') : ''}${kunlar.map((k) => {
      const bu = sb.filter((a) => a.suhbat.vaqt.startsWith(k));
      return `<section class="kun${k === bugun ? ' bugun' : ''}${k < bugun ? ' otgan' : ''}${bu.length ? '' : ' bosh'}${shuOy && !k.startsWith(shuOy) ? ' tash' : ''}" aria-label="${esc(sanaUz(k))}"><h3>${oyK ? '' : `<span>${KUNQ[hKun(k)]}</span>`}${+k.slice(8)}</h3>
        ${oyK ? bu.slice(0, 3).map((a) => `<button class="hq ${SUHBAT[a.suhbat.holat][1]}" data-a="${esc(a.id)}"><b>${esc(a.suhbat.vaqt.slice(11, 16))}</b> ${esc(a.ism)}</button>`).join('') + (bu.length > 3 ? `<small>yana ${bu.length - 3} ta</small>` : '') : bu.map((a) => hodisa(a, true)).join('') || (KENG.matches ? '' : '<p class="kun-yoq">Suhbat yo\'q</p>')}</section>`;
    }).join('')}</div></div>
    ${quti('Yaqin suhbatlar', kel.length ? `<div class="sb">${kel.slice(0, 6).map((a) => hodisa(a)).join('')}</div>` : bosh0('calendar', "Belgilangan suhbat yo'q", "Nomzod sahifasida «Suhbatga taklif» ni bosing. Nomzod javobi shu yerda ko'rinadi."))}</div>`;
}

// ── Hisobot: voronka (nomzod qaysi bosqichgacha yetgani tarixdan), vakansiya va manba kesimi ──
const VB = ['yangi', 'saralandi', 'suhbat', 'test', 'taklif', 'stajirovka', 'qabul'];
const yetgan = (a) => Math.max(0, ...[a.holat, ...(a.tarix || []).map((t) => t.holat)].map((h) => VB.indexOf(h)));
function voronkaChiz(ar, toliq) {
  const n = VB.map((_, i) => ar.filter((a) => yetgan(a) >= i).length), j = n[0] || 1;
  return `<ol class="vor${toliq ? ' toliq' : ''}">${VB.map((k, i) => `<li><span>${esc(i ? BOSQ_N[k] : 'Nomzod')}</span><i><u style="width:${Math.max(n[i] ? 2 : 0, Math.round(n[i] / j * 100))}%"></u></i><b>${n[i]}</b>${toliq ? `<small>${Math.round(n[i] / j * 100)}%</small>` : ''}</li>`).join('')}</ol>`;
}
function hisobot() {
  const ar = S.d.arizalar || [], bm = S.d.buyurtmalar || [];
  const sh = sarlavha('Hisobot', "Nomzodlar qaysi bosqichgacha yetgani. Foiz — hamma nomzodga nisbatan.");
  if (!ar.length) return sh + `<section class="qt">${bosh0('chart-column', "Hisobot uchun ma'lumot yo'q", "Birinchi nomzodlar kelgach, voronka va manbalar kesimi shu yerda chiqadi.")}</section>`;
  const jad = (nom, q) => quti(nom, `<div class="jd"><table><thead><tr><th scope="col">${nom === 'Manbalar' ? 'Manba' : 'Vakansiya'}</th><th scope="col" class="son">Nomzod</th><th scope="col" class="son">O'rtacha baho</th><th scope="col" class="son">Suhbat</th><th scope="col" class="son">Qabul</th></tr></thead><tbody>${q.filter(([, x]) => x.length).map(([n, x]) => {
    const bh = x.filter((a) => a.baho); return `<tr><td>${esc(n)}</td><td class="son">${x.length}</td><td class="son">${bh.length ? (bh.reduce((s, a) => s + a.baho.ball, 0) / bh.length).toFixed(1) : '—'}</td><td class="son">${x.filter((a) => yetgan(a) >= 2).length}</td><td class="son">${x.filter((a) => a.holat === 'qabul').length}</td></tr>`; }).join('')}</tbody></table></div>`);
  return sh + quti('Voronka', voronkaChiz(ar, true)) + `<div class="ish teng"><div>${jad('Vakansiyalar', bm.map((b) => [b.lavozim, arizalari(b.id)]))}</div><div>${jad('Manbalar', Object.entries(MANBA).map(([k, n]) => [n, ar.filter((a) => (a.manba || 'bot') === k)]))}</div></div>`;
}
function jamoa() {
  const o = Object.entries(S.d.odamlar || {}), T = { admin: 0, hr: 1, rahbar: 2 };
  return sarlavha('Jamoa', "Platformaga kim qaysi rol bilan kiradi", `<button class="tugma oddiy" data-bot="/ruxsat ">${ik('user-plus')}Odam qo'shish</button>`) +
    `<div class="qt"><ul class="jamoa">${o.sort((p, q) => (T[p[1].rol] ?? 9) - (T[q[1].rol] ?? 9)).map(([id, x]) => `<li>${ava(x.ism)}<span><b>${esc(x.ism)}</b><small>Telegram ID: ${esc(id)}</small></span>${belgi(x.rol === 'admin' ? 'kut' : x.rol === 'hr' ? 'tayyor' : 'ora', ROL[x.rol] || x.rol)}</li>`).join('')}</ul>
    <p class="jd-son">Botga yoziladi: <code>/ruxsat &lt;id&gt; &lt;hr|rahbar&gt; &lt;ism&gt;</code>, chiqarish — <code>/ochir &lt;id&gt;</code></p></div>`;
}

// ── Vakansiya sahifasi ──
function buyurtmaEkran(id) {
  const b = buyurtma(id);
  if (!b) return bosh0('search', 'Vakansiya topilmadi', "U o'chirilgan yoki sizga ochiq emas.");
  const ar = arizalari(b.id), h = bHolat(b);
  const ro = (v) => (Array.isArray(v) ? (v.length ? `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '—') : esc(v || '—'));
  const q = (n, v) => `<div><dt>${n}</dt><dd>${ro(v)}</dd></div>`;
  const amallar = (HR() && b.holat === 'hr-da' ? `<button class="tugma xavf" data-radb="${esc(b.id)}">${ik('x')}Aktual emas</button><button class="tugma" data-joyla="${esc(b.id)}">${ik('send')}E'lonni joylash</button>` : '') +
    (b.elon?.havola ? `<a class="tugma oddiy" href="${esc(b.elon.havola)}">${ik('external-link')}Kanaldagi e'lon</a>` : '') + (b.holat === 'elon-qilindi' ? nomzodT() : '');
  return `<div class="sh"><div><div class="sh-meta"><span>${esc(b.id)}</span>${vBelgi(b)}</div><h1>${esc(b.lavozim)}</h1><p>${esc(b.bolim || '')} · ${esc(b.rahbar?.ism || '')} · ${esc(b.soni || 1)} kishi</p></div><div class="sh-amal">${amallar}</div></div>
    <div class="qt yol-q">${yol(b)}${h.k === 'xato' || b.holat === 'hr-da' ? `<p class="${h.k}">${esc(h.m)}${b.holat === 'hr-da' && HR() ? `. Joylansa, e'lon ${esc(S.d.kanal || 'kanal')}ga chiqadi va rahbarga xabar boradi.` : ''}</p>` : ''}</div>
    <div class="ish"><div>${quti(`Nomzodlar${ar.length ? ` (${ar.length})` : ''}`, ar.length ? `<div class="ichki">${ar.map(aQator).join('')}</div>` : bosh0('users', "Hali nomzod yo'q", b.holat === 'elon-qilindi' ? "E'lon kanalda. Arizalar baho bilan shu yerga tushadi." : "Nomzodlar e'lon joylangandan keyin keladi."))}</div>
    <div>${quti("Buyurtma ma'lumoti", `<dl class="malumot">${q('Nega kerak', b.sabab)}${q('Vazifalar', b.vazifalar)}${q('Majburiy talablar', b.talablar_majburiy)}${q('Afzal', b.talablar_afzal)}${q('Ish vaqti', b.ish_vaqti)}${q('Ish joyi', b.ish_joyi)}${q('Maosh', b.maosh)}${q("Kerak bo'lgan muddat", b.muddat)}${q('Nomzodga savollar', b.saralash_savollari)}</dl>`)}
      ${b.vakansiya ? `<details class="qt"><summary>${ik('file-text')}E'lon matni${ik('chevron-right')}</summary><p class="matn">${esc(b.vakansiya)}</p></details>` : ''}</div></div>`;
}

// ── Nomzod sahifasi: kim, qaysi bosqichda, nima qilish mumkin ──
function suhbatBlok(a) {
  const s = faol(a); if (!s) return '';
  const [m, k] = SUHBAT[s.holat];
  return quti('Suhbat', `<div class="suhbat ${k}"><p class="s-vaqt">${esc(sanaUz(s.vaqt.slice(0, 10)))}, <b>${esc(s.vaqt.slice(11, 16))}</b></p><p>${ik('map-pin')}${esc(s.joy)}</p>${s.ism ? `<p>${ik('user')}O'tkazadi: ${meniki(a) ? 'siz' : esc(s.ism)}</p>` : ''}
    ${s.nomzod_izoh ? `<p class="s-izoh">Nomzodga qulay vaqt: «${esc(s.nomzod_izoh)}»</p>` : ''}
    ${SUHBATCHI() ? `<div class="tugmalar"><button class="tugma ${s.holat === 'boshqa-vaqt' ? '' : 'oddiy'} kichik" data-suhbat="${esc(a.id)}">Vaqtni o'zgartirish</button><button class="tugma xavf kichik" data-sbekor="${esc(a.id)}">Bekor qilish</button></div>` : ''}</div>`, belgi(k, m));
}
function bosqBlok(a) {
  const h = a.holat || 'yangi', y = BOSQ.filter(([k]) => !['rad', 'zaxira'].includes(k)), j = y.findIndex(([k]) => k === h);
  const ch = ['rad', 'zaxira'].includes(h);
  return `<div class="qt bosq"><ol>${y.map(([k, n], i) => `<li class="${ch ? '' : i < j ? 't' : i === j ? 'h' : ''}"${i === j ? ' aria-current="step"' : ''}>${esc(n)}</li>`).join('')}</ol>
    ${ch ? `<p class="${h === 'rad' ? 'xato' : ''}">${h === 'rad' ? 'Rad etildi. Nomzodga xabar yuborilgan.' : 'Zaxirada — keyingi vakansiyalar uchun.'}</p>` : ''}
    ${HR() && h !== 'rad' ? `<div class="bosq-otkaz"><select data-bosq-tanla aria-label="Yangi bosqich">${BOSQ.filter(([k]) => k !== h && k !== 'rad').map(([k, n]) => `<option value="${k}"${k === y[j + 1]?.[0] ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select><button class="tugma oddiy" data-otkaz="${esc(a.id)}">O'tkazish</button></div>` : ''}</div>`;
}
function izohBlok(a) {
  const q = [...(a.izohlar || []).map((x) => ({ ...x, tur: 'izoh' })), ...(a.tarix || []).map((x) => ({ ...x, tur: 'tarix' }))].sort((p, r) => String(r.vaqt).localeCompare(String(p.vaqt)));
  return quti('Izohlar va tarix', `${SUHBATCHI() ? `<form class="izoh-forma" data-izoh="${esc(a.id)}"><label for="izoh-m">Ichki izoh (nomzod ko'rmaydi)</label><textarea id="izoh-m" name="m" rows="2" maxlength="1000"></textarea><button class="tugma oddiy kichik">Izoh qo'shish</button></form>` : ''}
    <ol class="lenta">${q.map((x) => (x.tur === 'izoh' ? `<li class="izoh">${ava(x.ism || '?', 'mayda')}<div><b>${esc(x.ism || '')}</b><small>${esc(sana(x.vaqt))}</small><p>${esc(x.matn)}</p></div></li>` : `<li><i></i><div>${esc(BOSQ_N[x.holat] || x.holat)}<small>${esc(sana(x.vaqt))}</small>${x.izoh ? `<p>${esc(x.izoh)}</p>` : ''}</div></li>`)).join('')}
      <li><i></i><div>Ariza tushdi<small>${esc(sana(a.vaqt))}</small></div></li></ol>`);
}
function arizaEkran(id) {
  const a = (S.d.arizalar || []).find((x) => x.id === id);
  if (!a) return bosh0('search', 'Nomzod topilmadi', "U o'chirilgan yoki sizga ochiq emas.");
  const b = buyurtma(a.vakansiya), q = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`, och = a.holat !== 'rad';
  return `<div class="sh nomzod-sh">${ava(a.ism, 'katta')}<div><h1>${esc(a.ism)}</h1><p><button class="havola" data-b="${esc(a.vakansiya)}">${esc(b?.lavozim || a.vakansiya)}</button> · ${esc(a.id)} · ${esc(MANBA[a.manba || 'bot'] || a.manba)}</p></div>
      <div class="sh-amal"><a class="tugma oddiy" href="tel:${esc(a.telefon)}">${ik('phone')}${esc(a.telefon)}</a>${a.tg?.username ? `<a class="tugma oddiy" href="https://t.me/${esc(a.tg.username)}">${ik('send')}Telegram</a>` : ''}
      ${HR() && och ? `<button class="tugma xavf" data-rada="${esc(a.id)}">${ik('user-x')}Rad etish</button>` : ''}${SUHBATCHI() && och && !faol(a) ? `<button class="tugma" data-suhbat="${esc(a.id)}">${ik('calendar')}Suhbatga taklif</button>` : ''}</div></div>
    ${bosqBlok(a)}${KENG.matches ? '' : suhbatBlok(a)}
    <div class="ish"><div>
      ${quti('Agent bahosi', a.baho ? `<div class="baho">${ball(a)}<p>${esc(a.baho.sabab)}</p></div>${(a.baho.mos || []).length || (a.baho.xavf || []).length ? `<div class="mx">${(a.baho.mos || []).length ? `<div><h3>Mos tomonlari</h3><ul class="mos">${a.baho.mos.map((x) => `<li>${ik('check')}${esc(x)}</li>`).join('')}</ul></div>` : ''}${(a.baho.xavf || []).length ? `<div><h3>E'tibor bering</h3><ul class="xavfli">${a.baho.xavf.map((x) => `<li>${ik('circle-exclamation-point')}${esc(x)}</li>`).join('')}</ul></div>` : ''}</div>` : ''}` : bosh0('star', "Baho yo'q", "Agent bu nomzodni baholay olmagan."), '<span class="q-ost">Qaror HR\'da</span>')}
      ${quti("Nomzod haqida", `<dl class="malumot">${q('Yashash joyi', esc(a.joy))}${q('Tajriba', esc(a.tajriba))}${a.rezyume?.xulosa ? q('Rezyume xulosasi (AI)', esc(a.rezyume.xulosa)) : ''}${(a.javoblar || []).map((j) => q(esc(j.savol), esc(j.javob))).join('')}
        ${q('Rezyume', a.rezyume ? `${esc(a.rezyume.nomi)} <span class="q-ost">(fayl guruhdagi ariza xabarida)</span>` : "yo'q")}${q('Topshirildi', `${esc(a.vaqt)}${a.qoshdi ? `, qo'shdi: ${esc(a.qoshdi.ism)}` : ''}`)}</dl>`)}
    </div><div>${KENG.matches ? suhbatBlok(a) : ''}${izohBlok(a)}</div></div>`;
}

// ── tez qidiruv (Ctrl K): nomzod va vakansiya ──
function qidirOyna() {
  if (document.querySelector('.qidir-oyna') || !S.d || S.d.rol === 'nomzod') return;
  const p = Object.assign(document.createElement('div'), { className: 'parda tepada' });
  p.innerHTML = `<div class="oyna qidir-oyna" role="dialog" aria-modal="true" aria-label="Qidirish"><label class="qidir">${ik('search')}<input type="search" placeholder="Ism, telefon, lavozim yoki raqam" aria-label="Qidirish" autocomplete="off"></label><ul></ul></div>`;
  const inp = p.querySelector('input'), ul = p.querySelector('ul'); let i = 0;
  const ko = () => {
    const q = inp.value.trim().toLowerCase(), bor = (s) => s.toLowerCase().includes(q);
    const x = [...(S.d.arizalar || []).filter((a) => bor(`${a.id} ${a.ism} ${a.telefon} ${a.tg?.username || ''}`)).slice(0, 6).map((a) => ({ d: `data-a="${esc(a.id)}"`, h: `${ava(a.ism)}<span><b>${esc(a.ism)}</b><small>${esc(buyurtma(a.vakansiya)?.lavozim || a.vakansiya)} · ${esc(BOSQ_N[a.holat || 'yangi'])}</small></span>` })),
      ...(S.d.buyurtmalar || []).filter((b) => bor(`${b.id} ${b.lavozim} ${b.bolim || ''}`)).slice(0, 5).map((b) => ({ d: `data-b="${esc(b.id)}"`, h: `<span class="v-ik">${ik('briefcase')}</span><span><b>${esc(b.lavozim)}</b><small>${esc(b.id)} · vakansiya</small></span>` }))];
    i = Math.max(0, Math.min(i, x.length - 1));
    ul.innerHTML = x.map((y, n) => `<li><button ${y.d} class="${n === i ? 'tan' : ''}">${y.h}</button></li>`).join('') || '<li class="yoq">Hech narsa topilmadi</li>';
  };
  const yop = () => p.remove();
  inp.addEventListener('input', () => { i = 0; ko(); });
  p.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return yop();
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); i += e.key === 'ArrowDown' ? 1 : -1; ko(); }
    if (e.key === 'Enter' && e.target === inp) ul.querySelector('.tan')?.click();
  });
  p.addEventListener('click', (e) => { const t = e.target.closest('[data-a],[data-b]'); if (t || e.target === p) yop(); if (t) ochish(t.dataset.a ? { a: t.dataset.a } : { b: t.dataset.b }); });
  document.body.append(p); ko(); inp.focus();
}
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); qidirOyna(); } });

const SAHIFA = { bosh: boshSahifa, vakansiya: vakansiyaSahifa, nomzod: nomzodSahifa, doska, kalendar, hisobot, jamoa };
function chiz() {
  if (!S.d) {
    ilova.innerHTML = `<div class="portal"><main>${S.xato ? bosh0('circle-exclamation-point', 'Oson Trainer', esc(S.xato)) : `<p class="yuk">${ik('loader-circle', 'aylanma')}Yuklanmoqda…</p>`}</main></div>`; return;
  }
  const e = S.ekran, dx = ilova.querySelector('.doska')?.scrollLeft || 0;
  if (!menyu().some(([, x]) => x.some(([k]) => k === S.tab))) S.tab = 'bosh';
  ilova.innerHTML = karkas(S.d.rol === 'nomzod' ? nomzodBosh() : e?.b ? buyurtmaEkran(e.b) : e?.a ? arizaEkran(e.a) : SAHIFA[S.tab]());
  const ds = ilova.querySelector('.doska'); if (ds) ds.scrollLeft = dx;
  ilova.querySelector('.seg.aylan [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (e && !KENG.matches) tg?.BackButton?.show(); else tg?.BackButton?.hide(); // kompyuterda orqaga — yuqori qatorda
}
const ochish = (ekran) => { S.ekran = ekran; S.tarix = [...(S.tarix || []), ekran]; chiz(); scrollTo(0, 0); };
const orqaga = () => { (S.tarix ||= []).pop(); S.ekran = S.tarix.at(-1) || null; chiz(); scrollTo(0, 0); };
const otish = (tab) => { S.tab = tab; S.ekran = null; S.tarix = []; S.q = ''; chiz(); scrollTo(0, 0); };
tg?.BackButton?.onClick(orqaga);
const jadvalYangila = () => { const j = ilova.querySelector('#jadval'); if (j) j.innerHTML = S.tab === 'vakansiya' ? vakansiyaJadval() : nomzodJadval(); };


ilova.addEventListener('click', async (e) => {
  const t = e.target.closest('button,a,tr[data-a],tr[data-b]'); if (!t) return;
  const D = t.dataset;
  if (D.tab) return otish(D.tab);
  if ('yana' in D) return yanaOyna();
  if ('qidirOch' in D) return qidirOyna();
  if ('yig' in D) { S.yigiq = !S.yigiq; try { localStorage.setItem('trainer-yigiq', S.yigiq ? '1' : ''); } catch {} return chiz(); }
  if ('bot' in D) { const u = `https://t.me/osontrainer_robot?text=${encodeURIComponent(D.bot)}`; return tg?.openTelegramLink && INIT ? tg.openTelegramLink(u) : void open(u, '_blank', 'noopener'); }
  if ('kutHamma' in D) { S.kutHamma = true; return chiz(); }
  if ('dh' in D) { S.dh = D.dh || null; return chiz(); }
  if (D.du) { S.du = D.du; return chiz(); }
  if (D.kk) { S.kk = D.kk; S.hafta = 0; return chiz(); }
  if (D.sr) { S.sr = { k: D.sr, t: S.sr?.k === D.sr ? !S.sr.t : D.sr === 'ism' }; return jadvalYangila(); }
  if ('tozala' in D) { S.q = ''; S.dv = S.dm = S.db = S.dh = null; return chiz(); }
  if ('yangiNomzod' in D) return nomzodSora();
  if (D.otkaz) return otkaz(D.otkaz, ilova.querySelector('[data-bosq-tanla]').value);
  if ('meniki' in D) { S.meniki = !S.meniki; return chiz(); }
  if (D.hafta) { S.hafta = D.hafta === '0' ? 0 : (S.hafta || 0) + +D.hafta; return chiz(); }
  if (D.suhbat) {
    const a = S.d.arizalar.find((x) => x.id === D.suhbat), r = await suhbatSora(a);
    if (r) amal('suhbat', a.id, r);
    return;
  }
  if (D.sbekor) {
    const a = S.d.arizalar.find((x) => x.id === D.sbekor);
    if (await tasdiq(`${a.ism} bilan suhbat bekor qilinsinmi? Nomzodga xabar boradi.`)) amal('suhbat-bekor', a.id);
    return;
  }
  if (D.b) return ochish({ b: D.b });
  if (D.a) return ochish({ a: D.a });
  if ('orqa' in D) return orqaga();
  if ('tola' in D) return tolaAlmashtir();
  if (D.joyla) {
    const b = buyurtma(D.joyla);
    if (await tasdiq(`«${b.lavozim}» e'loni ${S.d.kanal || 'kanal'}ga joylansinmi?`)) amal('joyla', b.id);
  }
  if (D.radb) { const s = await sababSora('Hozir aktual emas', 'Sababini yozing — rahbarga yetkaziladi.'); if (s) amal('rad', D.radb, { sabab: s }); }
  if (D.rada) {
    const a = S.d.arizalar.find((x) => x.id === D.rada);
    if (await tasdiq(`${a.ism} (${a.id}) ga muloyim rad xabari yuboriladi. Qaytarib bo'lmaydi. Davom etamizmi?`)) amal('rad-ariza', a.id);
  }
});
ilova.addEventListener('input', (e) => { if ('q' in (e.target.dataset || {})) { S.q = e.target.value; jadvalYangila(); } });
ilova.addEventListener('change', (e) => { const f = e.target.dataset?.filtr; if (f) { S[f] = e.target.value || null; chiz(); } });
ilova.addEventListener('submit', (e) => {
  const f = e.target.closest('[data-izoh]'); if (!f) return;
  e.preventDefault();
  const m = f.m.value.trim(); if (!m) return;
  f.m.value = ''; amal('izoh', f.dataset.izoh, { matn: m });
});
// sudrab o'tkazish (doska)
let sudralgan = null;
ilova.addEventListener('dragstart', (e) => { const k = e.target.closest?.('.dk'); if (k) { sudralgan = k.dataset.a; e.dataTransfer.effectAllowed = 'move'; k.classList.add('sudr'); } });
ilova.addEventListener('dragend', () => { sudralgan = null; ilova.querySelectorAll('.sudr,.ustun.ust').forEach((x) => x.classList.remove('sudr', 'ust')); });
ilova.addEventListener('dragover', (e) => { const u = e.target.closest?.('.ustun'); if (u && sudralgan) { e.preventDefault(); ilova.querySelectorAll('.ustun.ust').forEach((x) => x !== u && x.classList.remove('ust')); u.classList.add('ust'); } });
ilova.addEventListener('drop', (e) => { const u = e.target.closest?.('.ustun'); if (u && sudralgan) { e.preventDefault(); const id = sudralgan; sudralgan = null; otkaz(id, u.dataset.ustun); } });

yukla();
setInterval(() => { if (!document.hidden && !NAMUNA) yukla(true); }, 30e3);
