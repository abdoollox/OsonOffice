// Brauzerda (Telegram'siz) ko'rish uchun namuna ma'lumot: ?namuna=admin|hr|rahbar|nomzod. Ismlar va raqamlar — o'ylab topilgan.
const bm = [
  { id: 'B-001', lavozim: 'Texnik yordam mutaxassisi', bolim: "Texnik bo'lim", soni: 1, sabab: "ish ko'paygan", rahbar: { id: 2, ism: 'Bo\'lim rahbari' },
    vazifalar: ["Dorixonalarga Oson Kassa o'rnatish", "Qo'ng'iroqlarga javob berish", 'Kassa printerini ulash'],
    talablar_majburiy: ["Windows'ni yaxshi bilish", "O'zbek va rus tili"], talablar_afzal: ['Dorixona dasturida tajriba'],
    ish_vaqti: 'Du–Ju, 9:00–18:00', maosh: 'suhbatda aniqlanadi', ish_joyi: 'Toshkent, ofis', muddat: '15-yanvar',
    saralash_savollari: ['Qaysi kassa dasturida ishlagansiz?', 'Printer ulashda qanday muammoga duch kelgansiz?', 'Qachondan ishga chiqa olasiz?'],
    holat: 'elon-qilindi', elon: { havola: 'https://t.me/osonapteka_jobs/2' }, yaratildi: '2026-12-18 17:40',
    vakansiya: "Oson Apteka jamoasiga texnik yordam mutaxassisi kerak\n\n🛠 Vazifalar\n• Dorixonalarga Oson Kassa o'rnatish\n• Qo'ng'iroqlarga javob berish",
    tarix: [{ vaqt: '2026-12-18 17:40', holat: 'hr-da' }, { vaqt: '2026-12-18 17:52', holat: 'elon-qilindi' }] },
  { id: 'B-002', lavozim: 'Call-markaz operatori', bolim: 'Oson Academy', soni: 2, sabab: 'yangi o\'rin', rahbar: { id: 2, ism: 'Bo\'lim rahbari' },
    vazifalar: ["Yangi dorixonalarga qo'ng'iroq qilish", "Kursga yo'naltirish"], talablar_majburiy: ['Ravon nutq', 'Kompyuter savodxonligi'], talablar_afzal: [],
    ish_vaqti: 'Du–Sha, 9:00–18:00', maosh: 'aniqlanmagan', ish_joyi: 'Toshkent, ofis', muddat: '1-fevral',
    saralash_savollari: ["Mijoz bilan qiyin suhbat bo'lganmi?", 'Qachondan ishga chiqa olasiz?'], holat: 'hr-da', yaratildi: '2026-12-18 18:10',
    vakansiya: "Oson Apteka jamoasiga call-markaz operatori kerak\n\n📞 Vazifalar\n• Yangi dorixonalarga qo'ng'iroq qilish", tarix: [{ vaqt: '2026-12-18 18:10', holat: 'hr-da' }] },
];
const j = (s, v) => ({ savol: s, javob: v });
// suhbat sanalari — bugundan nisbatan (kalendarda doim joriy hafta ko'rinsin)
const kun = (n, soat) => `${new Date(Date.now() + 5 * 3600e3 + n * 86400e3).toISOString().slice(0, 10)} ${soat}`;
const ar = [
  { id: 'A-001', vakansiya: 'B-001', ism: 'Aziz Karimov', telefon: '+998901112233', tg: { id: 9, username: 'aziz_k' }, joy: 'Toshkent, Chilonzor',
    tajriba: "2 yil dorixonada kassir, 1 yil kompyuter servisida Windows o'rnatganman", javoblar: [j('Qaysi kassa dasturida ishlagansiz?', 'Oson Kassa va 1C'), j('Printer ulashda qanday muammoga duch kelgansiz?', "Drayver topilmadi — saytdan yuklab o'rnatdim"), j('Qachondan ishga chiqa olasiz?', 'Dushanbadan')],
    rezyume: { nomi: 'Aziz_Karimov_CV.pdf' }, vaqt: '2026-12-18 18:02', holat: 'suhbat', manba: 'bot',
    izohlar: [{ vaqt: '2026-12-18 19:10', ism: 'HR mutaxassisi', matn: "Telefonda gaplashdim — Oson Kassa'ni yaxshi biladi, rus tili o'rtacha." }],
    tarix: [{ vaqt: '2026-12-18 18:40', holat: 'saralandi' }, { vaqt: '2026-12-18 19:05', holat: 'suhbat', izoh: '19.12 15:00' }],
    suhbat: { vaqt: kun(1, '15:00'), joy: 'Ofis, 3-qavat, HR xonasi', holat: 'tasdiq', kim: 3, ism: 'HR mutaxassisi' },
    baho: { ball: 8, sabab: "Windows va Oson Kassa tajribasi bor, dorixona jarayonini biladi.", mos: ['Oson Kassa tajribasi', "Windows o'rnatgan"], xavf: ["Rus tili darajasi noma'lum"] } },
  { id: 'A-002', vakansiya: 'B-001', ism: 'Dilnoza Rahimova', telefon: '+998935554433', tg: { id: 10 }, joy: 'Toshkent, Yunusobod',
    tajriba: 'Universitetni bitiryapman, amaliyotda IT bo\'limida', javoblar: [j('Qaysi kassa dasturida ishlagansiz?', "Ishlamaganman, lekin tez o'rganaman"), j('Qachondan ishga chiqa olasiz?', 'Yanvardan')],
    rezyume: null, vaqt: '2026-12-18 18:20', holat: 'suhbat', manba: 'hh', qoshdi: { ism: 'HR mutaxassisi' },
    suhbat: { vaqt: kun(2, '11:30'), joy: 'Ofis, 3-qavat, HR xonasi', holat: 'boshqa-vaqt', nomzod_izoh: 'Juma kuni 14:00 dan keyin', kim: 2, ism: "Bo'lim rahbari" }, baho: { ball: 5, sabab: 'Tajriba kam, lekin IT amaliyoti bor.', mos: ['IT amaliyoti'], xavf: ['Kassa tajribasi yo\'q'] } },
  { id: 'A-004', vakansiya: 'B-001', ism: 'Jasur Toshmatov', telefon: '+998901234567', tg: { id: 12 }, joy: 'Toshkent, Sergeli', tajriba: '1 yil IT yordam',
    javoblar: [j('Qaysi kassa dasturida ishlagansiz?', 'Oson Kassa')], rezyume: null, vaqt: '2026-12-18 19:05', holat: 'suhbat', manba: 'tavsiya',
    suhbat: { vaqt: kun(0, '17:00'), joy: 'Onlayn: Google Meet', holat: 'taklif', kim: 3, ism: 'HR mutaxassisi' },
    baho: { ball: 7, sabab: 'IT yordam tajribasi bor.', mos: ['Oson Kassa'], xavf: [] } },
  { id: 'A-005', vakansiya: 'B-001', ism: 'Malika Yusupova', telefon: '+998935550011', tg: null, manba: 'hh', joy: 'Toshkent, Mirobod', tajriba: '3 yil IT yordam, 1C',
    javoblar: [], rezyume: { nomi: 'Malika_CV.pdf' }, vaqt: '2026-12-17 11:20', holat: 'taklif', qoshdi: { ism: 'HR mutaxassisi' },
    baho: { ball: 9, sabab: 'Tajribasi va ko\'nikmalari to\'liq mos.', mos: ['3 yil IT yordam'], xavf: [] } },
  { id: 'A-006', vakansiya: 'B-001', ism: 'Bekzod Rasulov', telefon: '+998977001122', tg: { id: 14 }, manba: 'bot', joy: 'Toshkent, Yashnobod', tajriba: '1 yil kassir',
    javoblar: [], rezyume: null, vaqt: '2026-12-18 20:10', holat: 'yangi', baho: { ball: 6, sabab: 'Kassa tajribasi bor, IT tajribasi kam.', mos: ['Kassir'], xavf: ['IT tajriba yo\'q'] } },
  { id: 'A-007', vakansiya: 'B-001', ism: 'Nodira Qodirova', telefon: '+998901230000', tg: null, manba: 'telegram', joy: 'Toshkent, Olmazor', tajriba: '2 yil texnik yordam',
    javoblar: [], rezyume: null, vaqt: '2026-12-16 09:00', holat: 'test', baho: { ball: 7, sabab: 'Texnik yordam tajribasi bor.', mos: [], xavf: [] } },
  { id: 'A-003', vakansiya: 'B-001', ism: 'Sardor Olimov', telefon: '+998977778899', tg: { id: 11 }, joy: 'Samarqand', tajriba: "yo'q",
    javoblar: [j('Qaysi kassa dasturida ishlagansiz?', 'bilmayman')], rezyume: null, vaqt: '2026-12-18 18:31', holat: 'rad', manba: 'bot',
    baho: { ball: 2, sabab: "Tajriba va talablar bo'yicha ma'lumot yo'q.", mos: [], xavf: ['Tajriba yo\'q', 'Samarqandda yashaydi'] } },
];
const odamlar = { 2: { rol: 'rahbar', ism: "Bo'lim rahbari" }, 3: { rol: 'hr', ism: 'HR mutaxassisi' }, 1: { rol: 'admin', ism: 'Abdulloh' } };
const vaqt = '2026-12-18 18:40:00';
export const NAMUNA = {
  bosh: { rol: 'admin', id: 1, ism: 'Abdulloh', vaqt, kanal: '@osonapteka_jobs', buyurtmalar: [], arizalar: [], odamlar }, // hali ish boshlanmagan holat
  admin: { rol: 'admin', id: 1, ism: 'Abdulloh', vaqt, kanal: '@osonapteka_jobs', buyurtmalar: bm, arizalar: ar, odamlar },
  hr: { rol: 'hr', id: 3, ism: 'HR mutaxassisi', vaqt, kanal: '@osonapteka_jobs', buyurtmalar: bm, arizalar: ar },
  rahbar: { rol: 'rahbar', id: 2, ism: "Bo'lim rahbari", vaqt, kanal: '@osonapteka_jobs', buyurtmalar: bm, arizalar: ar },
  nomzod: { rol: 'nomzod', ism: 'Aziz', vaqt, kanal: '@osonapteka_jobs', arizalar: [{ ...ar[0], baho: undefined }],
    ochiq: [{ id: 'B-001', lavozim: 'Texnik yordam mutaxassisi', ish_joyi: 'Toshkent, ofis', havola: 'https://t.me/osonapteka_jobs/2' }] },
};
