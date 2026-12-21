// AVTOMATIK yasalgan (vazifalar-yasash.mjs) — qo'lda o'zgartirmang. Manba: oson-kassa-kurs/baholash/N-modul.json + simulyatsiya/vazifalar-qosh.json
window.SIM_VAZIFALAR = {
 "1.2-xodim": {
  "nom": "1.1 Oson Kassa qanday qismlardan iborat",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» mudirasi): «Kassada ertalabdan 3 ta chek urildi, men admin qismida bittasini ham ko'rmayapman. Kassirlar chek urmayaptimi?»",
  "vazifa": "Sababini toping va hal qiling: cheklar admin qismida ko'rinsin.",
  "top": [
   "1-rasm: «Обмен данных» oynasi — yangi sinxronizatsiya qatorlari.",
   "2-rasm: admin qismi «Главная» — bugungi cheklar soni 3.",
   "Gap: mijozga javob (2–3 gap): sabab nima edi va keyingi safar nimaga qarash kerak."
  ]
 },
 "1.3-mijoz": {
  "nom": "1.2 Sinxronizatsiya qanday ishlaydi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Mijoz: «Bolamga Смекта kerak, 2 qadoq.» Qidiruvda Смекта chiqmayapti. Mudira esa: «Kecha 5 qadoq kirim qilib, sizga yubordim» deyapti. Mijoz kutib turibdi.",
  "vazifa": "Смектани kassaga olib keling va mijozga 2 qadoq soting.",
  "top": [
   "1-rasm: «Обмен данных» oynasi — jurnalda yangi sinxronizatsiya qatorlari.",
   "2-rasm: «Чеки» oynasi — Смекта 2 qadoq sotilgan chek.",
   "Gap: Смекта nega qidiruvda chiqmagan edi?"
  ]
 },
 "1.3-xodim": {
  "nom": "1.2 Sinxronizatsiya qanday ishlaydi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Ertalab Но-шпа narxini oshirdik. Tushlik bo'ldi — kassa hali ham eski narxda sotyapti, zarar qilyapmiz. Bizda 3 ta kassa bor.»",
  "vazifa": "Sababini toping va hal qiling: kassa Но-шпани yangi narxda sotsin.",
  "top": [
   "1-rasm: kassadagi ro'yxat — Но-шпа yangi narx bilan.",
   "2-rasm: admin qismida «Переоценка» hujjati — yashil galochka.",
   "Gap: mijozga javob (2–3 gap): sabab va bir necha kassali dorixona uchun tavsiya."
  ]
 },
 "1.4-mijoz": {
  "nom": "1.3 Kassaga kirish va smenani ochish",
  "rol": "mijoz",
  "keys": "«Аптека №1», ertalab soat 8:00. Kassada 150 000 so'm naqd bor. Birinchi mijoz «Парацетамол 500мг №10» dan 1 qadoq so'radi — dori chekka qo'shilmayapti, «Открытая смена не найдена» chiqdi.",
  "vazifa": "Kassani savdoga tayyorlang va mijozga Парацетамолни soting.",
  "top": [
   "1-rasm: «Смена» oynasi — smena ochiq: raqami, ochilgan vaqti, kim ochgani va boshlang'ich pul.",
   "2-rasm: «Чеки» oynasi — Парацетамол 1 qadoq sotilgan chek.",
   "Gap: boshlang'ich pulni nega aniq sanab yozish kerak?"
  ]
 },
 "1.4-xodim": {
  "nom": "1.3 Kassaga kirish va smenani ochish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri farm2), soat 9:10: «Birorta ham dori sotolmayapmiz, «Открытая смена не найдена» chiqyapti. Kassada 100 000 so'm naqd bor. Mijozlar navbatda!»",
  "vazifa": "Sababini toping va hal qiling: kassada sotuv o'tsin.",
  "top": [
   "1-rasm: «Смена» oynasi — smena ochiq, boshlang'ich pul ko'rinadi.",
   "2-rasm: kassada bitta dori chekka xatosiz qo'shilgan.",
   "Gap: mijozga javob (2–3 gap): sabab va har kuni ertalab nimadan boshlash kerak."
  ]
 },
 "1.5-mijoz": {
  "nom": "1.4 Mahsulotni qidirish va chekka qo'shish",
  "rol": "mijoz",
  "keys": "«Аптека №1», navbat katta. Mijoz: «Амброксол 30мг №20 — bitta; «Лоратадин 10мг №10» — 2 qadoq; «Регидрон пак. №20» nechta qolgan bo'lsa, hammasini.» Bundan tashqari Смекта har kuni so'raladi — har safar qidirib vaqt ketyapti.",
  "vazifa": "Uchala dorini bitta chekka kerakli miqdorda yig'ing va Смектани tezkor ro'yxatga chiqaring.",
  "top": [
   "1-rasm: to'lovdan oldingi chek — Амброксол, Лоратадин va Регидрон miqdori, ИТОГО ko'rinsin.",
   "2-rasm: tezkor ro'yxatda Смекта.",
   "Gap: Регидронни butun qoldig'i bilan qaysi tugma bir yo'la qo'shadi?"
  ]
 },
 "1.5-xodim": {
  "nom": "1.4 Mahsulotni qidirish va chekka qo'shish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Mijoz 1 qadoq Регидрон so'radi — chekka birdan 14 qadoq tushdi! Yana Смекта tezkor ro'yxatdan yo'qolibdi, har safar qidiryapmiz.»",
  "vazifa": "Ikkala muammoni hal qiling: chekda Регидрон 1 qadoq bo'lsin, Смекта tezkor ro'yxatda chiqsin.",
  "top": [
   "1-rasm: chek — Регидрон 1 qadoq.",
   "2-rasm: tezkor ro'yxatda Смекта.",
   "Gap: mijozga javob (2–3 gap): nega 14 qadoq tushgan va Смектани ro'yxatga qanday qaytarish mumkin."
  ]
 },
 "1.6-mijoz": {
  "nom": "1.5 Analog dorini topish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Mijoz Декстанол (25 mg tabletka) so'radi, narxini eshitib: «Qimmat ekan, xuddi shunaqasidan arzonrog'i yo'qmi?» dedi. Dozasi va shakli bir xil muqobilga rozi.",
  "vazifa": "Mijozga dozasi va shakli bir xil, arzonroq analogni toping va 1 qadoq soting.",
  "top": [
   "1-rasm: Декстанол tanlangan, o'ngdagi «Аналог» panelida analog — narxi va qoldig'i bilan.",
   "2-rasm: «Чеки» oynasi — analog dori 1 qadoq sotilgan chek.",
   "Gap: dastur bu ikki dorini nega analog deb ko'rsatdi?"
  ]
 },
 "1.6-xodim": {
  "nom": "1.5 Analog dorini topish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Kecha ekranning o'ng tomonida analoglar chiqib turardi, bugun yo'q. Mijoz Декстанолнинг arzonrog'ini so'rayapti, topolmayapman.»",
  "vazifa": "Sababini toping va hal qiling: Декстанол tanlanganda analoglari ko'rinsin.",
  "top": [
   "1-rasm: «Аналог» paneli ochiq — Декстанол tanlangan, panelda uning analogi.",
   "Gap: mijozga javob (2–3 gap): sabab nima edi va panel qachon bo'sh bo'lishi mumkin (2 holat)."
  ]
 },
 "1.7-mijoz": {
  "nom": "1.6 Boshqa filiallardan qidirish",
  "rol": "mijoz",
  "keys": "Siz «Аптека №2» dasiz. «Аптека №1» dan qo'ng'iroq: «Mijozimizga Аквамарис спрей kerak, bizda tugagan. Sizda bormi? Bo'lsa, 2 qadoq yuboring.»",
  "vazifa": "Аквамарис qaysi filialda qancha borligini aniqlang va 2 qadog'ini «Аптека №1» ga yuboring.",
  "top": [
   "1-rasm: «Поиск по филиалам» — Аквамарис qoldig'i filiallar bo'yicha.",
   "2-rasm: yaratilgan ko'chirish — Аквамарис 2 qadoq, qabul qiluvchi «Аптека №1».",
   "Gap: Аквамарис «Аптека №1» qoldig'iga qachon qo'shiladi?"
  ]
 },
 "1.7-xodim": {
  "nom": "1.6 Boshqa filiallardan qidirish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Аквамарисни boshqa filiallardan qidiryapman — «Аптека №3» umuman chiqmayapti. Ular esa telefonda: «Bizda 3 ta bor» deyapti.»",
  "vazifa": "Sababini toping va hal qiling: «Аптека №3» qidiruv natijasida chiqsin.",
  "top": [
   "1-rasm: admin qismida «Аптека №3» lupa belgisi yoqilgan.",
   "2-rasm: «Аптека №1» kassasida «Поиск по филиалам» — Аквамарис «Аптека №3» da 3 qadoq.",
   "Gap: mijozga javob (2–3 gap): sabab va buni kim, qayerda yoqadi."
  ]
 },
 "1.8-mijoz": {
  "nom": "1.7 To'lov turlari va chekni yopish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Mijoz «Но-шпа 40мг №24» 1 qadoq va «Омепразол 20мг №30» 1 qadoq oldi. Hamyonida 20 000 so'm naqd bor, qolganini UzCard bilan to'lamoqchi. Bitta xarid — bitta chek bo'lishi kerak.",
  "vazifa": "Chekni bitta to'lovda yoping: 20 000 naqd, qolgani UzCard.",
  "top": [
   "1-rasm: to'lov oynasi — naqd 20 000 va UzCard qismi yozilgan, «Примечание» da ismingiz.",
   "2-rasm: «Чеки» oynasida shu chek — to'lov turi ko'rinsin.",
   "Gap: kassa virtual kassaga ulangan bo'lsa va mijoz «chek kerak emas» desa, nima qilasiz?"
  ]
 },
 "1.8-xodim": {
  "nom": "1.7 To'lov turlari va chekni yopish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Mijoz 20 000 naqd beryapti, qolganini HUMO bilan to'lamoqchi. Qanday qilishni bilmayapman, «Без чека» ham ishlamayapti — mijoz kutyapti.»",
  "vazifa": "Chekni bitta to'lovda yoping: 20 000 naqd, qolgani HUMO.",
  "top": [
   "1-rasm: «Чеки» oynasida yopilgan chek — to'lov turlari (naqd + HUMO).",
   "Gap: mijozga javob (2–3 gap): aralash to'lov qanday qilinadi va «Без чека» nega ishlamaydi."
  ]
 },
 "1.9-mijoz": {
  "nom": "1.8 Chegirma va ball tizimi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Mijoz «Вольтарен эмульгель 50г», «Диклофенак гель 1% 40г», «Бинт стерильный 7м x 14см» va «Шприц 5мл №1» oldi va chegirma so'radi. Mudira faqat Вольтаренга 5 000 so'm chegirmaga ruxsat berdi.",
  "vazifa": "Chegirmani faqat Вольтаренга bering va chekni yoping.",
  "top": [
   "1-rasm: to'lovdan oldingi chek — Вольтарен qatorida chegirma, boshqa qatorlar o'zgarmagan, ИТОГО ko'rinsin.",
   "2-rasm: «Чеки» oynasida shu chek — chegirma summasi.",
   "Gap: mudira butun xaridga 5 % desa, qaysi turni tanlardingiz va chekda nima o'zgarardi?"
  ]
 },
 "1.9-xodim": {
  "nom": "1.8 Chegirma va ball tizimi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Mudira faqat Лозартанга 5 % chegirma bering degan edi. Chegirma bersam, hamma dori arzonlashib ketdi. Chek hali yopilmagan, mijoz kutyapti.»",
  "vazifa": "Chekni to'g'rilang: chegirma faqat Лозартанда qolsin, keyin chekni yoping.",
  "top": [
   "1-rasm: to'lovdan oldingi chek — faqat Лозартан qatorida chegirma.",
   "2-rasm: «Чеки» da yopilgan chek — chegirma summasi.",
   "Gap: mijozga javob (2–3 gap): qayerda xato qilingan va qaysi holatda qaysi tur tanlanadi."
  ]
 },
 "1.10-mijoz": {
  "nom": "1.9 Mijoz kartochkasi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Doimiy mijoz Дилноза Каримова «Лоратадин 10мг №10» va «Цетиризин 10мг №10» dan 1 qadoqdan oldi. Kartasi uyda qolgan: «Telefonim oxiri 4567, menda chegirma bor edi» deyapti.",
  "vazifa": "Mijozni dasturdan toping va chekni uning chegirmasi bilan yoping.",
  "top": [
   "1-rasm: «Оплата» oynasi — karta qo'llangan: mijoz, «Скидка», «Сумма скидки», «К оплате»; «Примечание» da ismingiz.",
   "2-rasm: «Чеки» da yopilgan chek.",
   "Gap: mijoz kartani olib kelmasa, uni kassada nima bilan topasiz?"
  ]
 },
 "1.10-xodim": {
  "nom": "1.9 Mijoz kartochkasi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Doimiy mijozimiz Каримова chegirma so'rayapti, kartasi yo'q. Ismini qidiruvga yozdim — hech narsa chiqmadi. Mijoz kutyapti.»",
  "vazifa": "Mijozni toping va chekni uning chegirmasi bilan yoping.",
  "top": [
   "1-rasm: «Оплата» oynasi — Каримова kartasi qo'llangan, «Скидка» va «К оплате».",
   "Gap: mijozga javob (2–3 gap): ism bilan nega topilmadi va mijoz qayerda, nima bilan qidiriladi."
  ]
 },
 "1.11-mijoz": {
  "nom": "1.10 Qarzga sotish va qarzni undirish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Tanish mijoz Дилноза Каримова «Аторвастатин 20мг №30» va «Бисопролол 5мг №30» dan 1 qadoqdan oldi. 20 000 so'm to'ladi: «Qolganini 5 kundan keyin olib kelaman.» 5 kundan keyin u qarzini to'liq naqd olib keldi.",
  "vazifa": "Qarzni mijoz nomiga 5 kunlik muddat bilan yozing, keyin to'lovni qabul qilib qarzni yoping.",
  "top": [
   "1-rasm: «Проверка баланса» — sotuvdan keyin Каримова qarzi.",
   "2-rasm: «Проверка баланса» — to'lovdan keyin qarz 0.",
   "Gap: qarz muddati qayerda belgilandi?"
  ]
 },
 "1.11-xodim": {
  "nom": "1.10 Qarzga sotish va qarzni undirish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Каримова kecha 40 000 qarzini to'liq to'ladi, pul kassada. Bugun yana qarzga olmoqchi — dastur esa eski qarzini ko'rsatyapti. Mijoz xafa.»",
  "vazifa": "Sababini toping va hal qiling: Каримова balansi to'g'ri bo'lsin.",
  "top": [
   "1-rasm: «Новый платеж по долгу» — to'ldirilgan, saqlashdan oldin.",
   "2-rasm: «Проверка баланса» — Каримова qarzi 0.",
   "Gap: mijozga javob (2–3 gap): sabab va keyingi safar qarz to'lovini qayerga kiritish kerak."
  ]
 },
 "1.12-mijoz": {
  "nom": "1.11 Chekni kechiktirish va davom ettirish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Birinchi mijoz «Магне B6 №50» va «Аскорутин №50» ni yig'dirdi, keyin: «Hamyonim mashinada qoldi, 5 daqiqada kelaman» dedi. Orqasidagi mijoz «Валидол 60мг №10» 1 qadoq olib, naqd to'ladi. Keyin birinchi mijoz qaytib keldi va naqd to'ladi.",
  "vazifa": "Navbatni to'xtatmasdan, chekni qayta yig'masdan ikkala mijozga soting.",
  "top": [
   "1-rasm: kechiktirish oynasi — «Заметка» da mijoz haqida izoh.",
   "2-rasm: «Чеки» oynasi — ikkala chek yopilgan.",
   "Gap: chekni o'chirib, keyin qayta yig'ish o'rniga kechiktirish nima beradi?"
  ]
 },
 "1.12-xodim": {
  "nom": "1.11 Chekni kechiktirish va davom ettirish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Kecha farmatsevt ikki mijozga dorini yig'ib qo'ygan edi — cheklar yo'qolib qoldi! Азиз aka hozir keldi, dorisini kutyapti.»",
  "vazifa": "Cheklarni toping va Азиз akaning chekini naqd bilan yoping; ikkinchi chek o'chirilmasin.",
  "top": [
   "1-rasm: «Отложенные чеки» oynasi — ikkala chek «Заметка» bilan.",
   "2-rasm: «Чеки» oynasi — Азиз akaning cheki yopilgan.",
   "Gap: mijozga javob (2–3 gap): cheklar qayerda edi va keyingi safar qanday topiladi."
  ]
 },
 "1.13-mijoz": {
  "nom": "1.12 Markirovkali mahsulotni sotish",
  "rol": "mijoz",
  "keys": "«Аптека №1», kechqurun. Mijoz «Магне B6 №50» dan 2 qadoq so'radi: «Tezroq, taksi kutyapti!» Javonda 3 quti bor. Kecha farm1 shoshib bitta qutini sotgan, lekin boshqa qutining kodini skanerlab yuborgan — shuning uchun javondagi qutilardan birining kodi dasturda «sotilgan» bo'lib turibdi. Kodsiz yoki boshqa qutining kodi bilan sotish — katta jarima.",
  "vazifa": "Mijozga 2 qadoqni o'z kodlari bilan soting — kassa qabul qilmagan qutini bermang. So'ng mudiraga aytish uchun o'sha kod kecha qaysi chekda sotilganini toping va chek raqamini «Vazifani topshirish» oynasiga yozing.",
  "top": [
   "1-rasm: to'lovdan oldingi chek — markirovka ustunida yashil «100%».",
   "2-rasm: «История маркировки» — kecha «sotilgan» kod: chek, sana va kassir.",
   "Gap: faqat bitta qutining kodi o'qitilsa nima bo'lardi?"
  ]
 },
 "1.13-xodim": {
  "nom": "1.12 Markirovkali mahsulotni sotish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Tekshiruvdan qo'rqaman: kassirlar Магне B6 ni kod skanerlamasdan sotib yuboryapti, kassa to'xtatmayapti. Boshqa filialimizda esa kodsiz chek yopilmaydi.»",
  "vazifa": "Sababini toping va hal qiling: «Аптека №2» kassasi markirovkali dorini kodsiz sotmasin.",
  "top": [
   "1-rasm: admin qismida «Аптека №2» — majburiy skanerlash belgisi yoqilgan.",
   "2-rasm: «Аптека №2» kassasida Магне B6 ni kodsiz to'lashga urinish — «Оплата невозможна».",
   "Gap: mijozga javob (2–3 gap): sabab va belgini yoqqandan keyin nima qilish kerak."
  ]
 },
 "1.14-mijoz": {
  "nom": "1.13 Mahsulotni qaytarish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Mijoz kecha Магне B6 forte va Биодент olgan edi. Bugun Магне B6 forteni ochilmagan holda qaytarib keldi: «Shifokor boshqa dori yozdi.» Mudira qabul qilishga ruxsat berdi.",
  "vazifa": "Faqat Магне B6 forteni dasturda qaytaring — pul ham, qoldiq ham to'g'ri bo'lsin.",
  "top": [
   "1-rasm: qaytarish oynasi — faqat Магне B6 forte, summa minus bilan.",
   "2-rasm: «Чеки» oynasi — pushti qaytarish cheki.",
   "Gap: pulni kassadan qo'lda qaytarsangiz, kechqurun nima bo'lardi?"
  ]
 },
 "1.14-xodim": {
  "nom": "1.13 Mahsulotni qaytarish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Bugun bir mijoz Цетиризинни qaytardi, kassir pulini kassadan berdi. Endi smenada pul kam ko'rinyapti, Цетиризин javonda bor, dasturda esa yo'q.»",
  "vazifa": "Sababini toping va hal qiling: pul va qoldiq dastur bilan mos kelsin.",
  "top": [
   "1-rasm: «Чеки» — pushti qaytarish cheki, faqat Цетиризин.",
   "Gap: mijozga javob (2–3 gap): sabab va keyingi safar qaytarish qanday qilinadi (kassir «Возврат» ni bosa olmasa nima qilinadi)."
  ]
 },
 "1.15-xodim": {
  "nom": "1.14 Cheklar tarixi va chek nusxasi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri): «Mijoz kechagi Вольтарен chekining nusxasini so'rayapti. Чеки da yo'q — dastur o'chirib yuboribdi!»",
  "vazifa": "Chekni toping va nusxasini chop eting.",
  "top": [
   "1-rasm: «Чеки» — kechagi sana, «Все» tanlangan, Вольтарен cheki tanlangan.",
   "Gap: mijozga javob (2–3 gap): chek nega ko'rinmagan va qanday topiladi."
  ]
 },
 "1.16-mijoz": {
  "nom": "1.15 Otkaz yozish — mahsulot bo'lmaganda",
  "rol": "mijoz",
  "keys": "«Аптека №1», kun davomida: bir mijoz «Гексорал спрей 40мл» dan 2 qadoq, boshqasi «Регидрон пак. №20» dan 1 qadoq so'radi. Ikkalasi ham qolmagan — mijozlar boshqa dorixonaga ketdi, bu talab hech qayerda qolmadi.",
  "vazifa": "Bu talabni dasturda qoldiring — xaridchi keyingi buyurtmada ko'rsin.",
  "top": [
   "1-rasm: menyudagi «Отказ» ro'yxati — Гексорал 2 va Регидрон 1.",
   "Gap: «Автоотказ» yoqilgan bo'lsa, kassa qachon o'zi otkaz yozadi (3 shart)?"
  ]
 },
 "1.16-xodim": {
  "nom": "1.15 Otkaz yozish — mahsulot bo'lmaganda",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Смекта bir haftadan beri yo'q, xaridchi buyurtmaga qo'shmabdi — «otkaz yo'q edi» deydi. Boshqa filialda dori tugasa otkaz o'zi yoziladi, bizda nega yozilmaydi?»",
  "vazifa": "Sababini toping va hal qiling: Смектага bo'lgan talab xaridchiga yetib borsin, keyin tugagan dorilar otkazga o'zi tushsin.",
  "top": [
   "1-rasm: «Отказ» menyusi — «Автоотказ» ✓ belgisi bilan.",
   "2-rasm: «Отказ» ro'yxati — Смекта otkazi.",
   "Gap: mijozga javob (2–3 gap): otkaz nega yozilmagan va endi qanday ishlaydi."
  ]
 },
 "1.17-mijoz": {
  "nom": "1.16 Pul operatsiyalari: kirim va chiqim",
  "rol": "mijoz",
  "keys": "«Аптека №1», smena ochiq. Kunduzi «Фарм Альянс» vakili keldi — mudira kassadan 300 000 so'm naqd to'ladi (asosiy shartnoma). Tushda xo'jalik mollari uchun yana 50 000 so'm olindi. Hech biri dasturda yozilmagan — kechqurun kassa 350 000 kam chiqadi.",
  "vazifa": "Ikkala summani dasturda to'g'ri yozing — smenadagi kassada bo'lishi kerak summa haqiqiy pulga mos kelsin.",
  "top": [
   "1-rasm: «Новая оплата» — «Фарм Альянс», «Наличные», 300 000, «Описание» da ismingiz.",
   "2-rasm: «Смена» oynasi — «Оплата поставщикам» 300 000 va «Денежный поток/расход» 50 000.",
   "Gap: firmaga to'lovni «Расход» bilan yozsangiz nima noto'g'ri bo'ladi?"
  ]
 },
 "1.17-xodim": {
  "nom": "1.16 Pul operatsiyalari: kirim va chiqim",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Kechqurun sanasak, kassada dasturdagidan 350 000 kam. Kunduzi firmaga 300 000 bergan edik, xo'jalikka ham 50 000 oldik. Kassir o'g'irlaganmi?»",
  "vazifa": "Sababini toping va hal qiling: smenadagi summa haqiqiy pulga mos kelsin.",
  "top": [
   "1-rasm: «Смена» oynasi — «Оплата поставщикам» 300 000 va «Денежный поток/расход» 50 000.",
   "Gap: mijozga javob (2–3 gap): kamomad sababi va kassadan pul olinganda nima qilish kerak."
  ]
 },
 "1.18-xodim": {
  "nom": "1.17 Kassadagi hisobotlar",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» farmatsevti farm1): «Bugun 2 marta Магне B6 sotdim — ballik dori. Chekda ball umuman yo'q edi. Ballarim yo'qolyaptimi? Mudira esa bugungi savdomni so'rayapti.»",
  "vazifa": "Farmatsevtning ikkala savoliga dasturdan javob toping: ballari va bugungi savdosi.",
  "top": [
   "1-rasm: «Мои балы» — Магне B6 sotilgan ikki chek va ballar.",
   "2-rasm: «Продажа по кассирам» — bugun, farm1.",
   "Gap: mijozga javob (2–3 gap): chekda ball nega ko'rinmadi va ballarni qayerdan ko'radi."
  ]
 },
 "1.19-mijoz": {
  "nom": "1.18 Smenani yopish va kassa hisoboti",
  "rol": "mijoz",
  "keys": "«Аптека №1», kun oxiri. Kassadagi naqd pulni sanadingiz: 1 250 000 so'm. Dastur esa boshqa summa ko'rsatyapti. Tushda mudira xo'jalik uchun kassadan 100 000 so'm olganini aytdi.",
  "vazifa": "Farqni toping va bartaraf eting, so'ng smenani yopib, hisobotni chop eting.",
  "top": [
   "1-rasm: «Общий» yorlig'i — «Денежный поток/расход» −100 000 va jami 1 050 000 (+ «Остаток на начало» 200 000 = 1 250 000).",
   "2-rasm: «История кассовых смен» — smena yopilgan.",
   "Gap: dastur kassadagi summani qanday hisoblaydi (formula)?"
  ]
 },
 "1.19-xodim": {
  "nom": "1.18 Smenani yopish va kassa hisoboti",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» kassiri), kun oxiri: «Kassada dasturdagidan kam pul chiqdi — aynan bitta Аквадетрим narxicha. Tushda mijoz Аквадетримни qaytargan edi, pulini kassadan berdim. Dastur xato hisoblayapti, smenani yopolmayapman.»",
  "vazifa": "Sababini toping va hal qiling: smenadagi summa haqiqiy pulga teng bo'lsin, keyin smenani yoping.",
  "top": [
   "1-rasm: «Чеки» — Аквадетрим qaytarish cheki (pushti).",
   "2-rasm: «Общий» — «Возврат» → «Наличные» qatori va jami summa (yopishdan oldin).",
   "Gap: mijozga javob (2–3 gap): dastur xato qilmagan — farq qayerdan chiqdi."
  ]
 },
 "2.2-xodim": {
  "nom": "2.1 Bosh sahifa: kunlik ko'rsatkichlar",
  "rol": "xodim",
  "keys": "Mijoz (mudira): «Egam hamma filiallarning bugungi savdosini so'rayapti. Bosh sahifani ochsam — hamma raqam 0, «Нет данных» chiqyapti. Kecha hammasi bor edi. Dastur buzildimi?»",
  "vazifa": "Sababini toping va bosh sahifada hamma filiallarning bugungi ko'rsatkichlarini qaytaring.",
  "top": [
   "1-rasm: «Главная» — hamma filial tanlangan, «Пользователь» bo'sh, davr «День»; kartalarda raqamlar ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — nega 0 chiqqan va keyingi safar nimaga qarash kerak."
  ]
 },
 "2.3-mijoz": {
  "nom": "2.2 Bildirishnomalar va obuna holati",
  "rol": "mijoz",
  "keys": "«Аптека №1» va «Аптека №2». Buxgalter obunaga pul o'tkazmoqchi: «O'tgan safar to'lov maqsadini o'zim yozgandim — obuna ikki kun yoqilmay turdi. Bu safar tayyor matn bering.» Dorixona INN'i — 305123456. Yana: farmatsevt farm1 ning GPP sertifikati 28.12.2026 da tugaydi, buni hech kim eslab qolmaydi.",
  "vazifa": "Buxgalterga ikkala filial uchun tayyor to'lov maqsadi matnini oling va dastur farm1 sertifikati haqida ogohlantiradigan qiling.",
  "top": [
   "1-rasm: «Пользователи» — farm1 qatorida «Срок действия сертификата GPP» 28.12.2026.",
   "2-rasm: «Информация о подписке» — «Аптека №1» va «Аптека №2» tanlangan, pastda to'lov maqsadi matni ko'rinsin.",
   "Gap: buxgalterga yuboriladigan tayyor to'lov maqsadi matni (INN bilan)."
  ]
 },
 "2.3-xodim": {
  "nom": "2.2 Bildirishnomalar va obuna holati",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №3»): «Farmatsevtimiz farm3 ning GPP sertifikati 20.12.2026 da tugaydi. Boshqa xodimlar haqida dastur eslatadi, farm3 haqida esa jim. Tekshiruv kelsa jarima bo'ladi.»",
  "vazifa": "Sababini toping va dastur farm3 sertifikati haqida ogohlantiradigan qiling.",
  "top": [
   "1-rasm: «Пользователи» — farm3 qatorida «Срок действия сертификата GPP» 20.12.2026.",
   "2-rasm: «Уведомления» — farm3 haqidagi ogohlantirish ochilgan (login va qolgan kun ko'rinsin).",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va yangi xodim kelganda nima qilish kerak."
  ]
 },
 "2.4-mijoz": {
  "nom": "2.3 Yetkazib beruvchi yaratish",
  "rol": "mijoz",
  "keys": "«Гранд Фарм Сервис» bilan bugun shartnoma imzolandi: № GF-07/26, 01.12.2026 dan 01.12.2027 gacha, 30 kunlik rassrochka. Firmaning INN'i — 301000104. Dasturda firma faqat nomi bilan turibdi: shartnoma yo'q, farmatsevtlar kirimni shartnomasiz qilib, qarz muddati adashyapti.",
  "vazifa": "Dasturda shu firma bilan kelishuv to'liq ko'rinsin: INN, 30 kunlik shartnoma, va bu firmadan shartnomasiz kirim qilib bo'lmasin.",
  "top": [
   "1-rasm: «Поставщик | Договор(а)» — «Гранд Фарм Сервис» sahifasi: chapda INN 301000104 va «Обязательный» — «Да», «Примечание» da ismingiz.",
   "2-rasm: shartnomalar jadvali — GF-07/26, sanalar, «Рассрочка (день)» 30.",
   "Gap: shu firmadan 10-dekabrda qilingan kirim «Взаиморасчеты» da qachon qarz bo'lib ko'rinadi?"
  ]
 },
 "2.4-xodim": {
  "nom": "2.3 Yetkazib beruvchi yaratish",
  "rol": "xodim",
  "keys": "Mijoz: «Медлайн dan dori keldi. Ular bilan shartnomamiz yo'q, har safar faqat nakladnoy bilan ishlaymiz. Kirim yaratsam «Номер договора» qizil bo'lib, hujjat saqlanmayapti. Dori kassaga chiqishi kerak!»",
  "vazifa": "Sababini toping va «Медлайн Дистрибьюшн» dan shartnomasiz kirim saqlanadigan qiling.",
  "top": [
   "1-rasm: «Медлайн Дистрибьюшн» sahifasi — «Обязательный» — «Нет».",
   "2-rasm: «Медлайн Дистрибьюшн» dan saqlangan kirim hujjati — «Редактируется», «Договор» bo'sh, «Примечание» da ismingiz.",
   "Gap: mijozga javob (2–3 gap) — sabab va «Обязательный» qachon yoqiladi."
  ]
 },
 "2.5-mijoz": {
  "nom": "2.4 Kirim hujjatini yaratish",
  "rol": "mijoz",
  "keys": "«Шифо Трейд» uch kun oldin nakladnoy berdi: hisob-faktura № ST-2310, sanasi — o'sha kun. Shartnoma — «Договор поставки» (ST-114). Kelishuv: hamma dori 18 % ustama bilan sotiladi, firma umumiy 250 000 so'm chegirma berdi. Farmatsevt kirimni bugungi sana bilan, ustamani esa har doriga qo'lda yozmoqchi.",
  "vazifa": "Shu nakladnoy uchun kirim hujjatini to'g'ri tur, sana, ustama va chegirma bilan yarating (dorilar hali kiritilmaydi).",
  "top": [
   "1-rasm: saqlangan hujjat kartochkasi — «Тип поступления», «Дата», «Наценка», «Сумма скидки», «Поставщик», «Номер договора», faktura raqami, «Статус», «Филиал» va «Примечание» da ismingiz ko'rinsin.",
   "Gap: kirimning jami summasi 6 000 000 so'm chiqsa, firmaga qancha to'lanadi va nega?"
  ]
 },
 "2.5-xodim": {
  "nom": "2.4 Kirim hujjatini yaratish",
  "rol": "xodim",
  "keys": "Mijoz: «Гранд Фарм Сервис dan tovar keldi, nakladnoy № GF-118. Kirim yaratdim — firma tanlaydigan joy yo'q, «Накладная» degan narsa ham chiqmayapti. Qarzimiz to'g'ri yozilishi kerak!»",
  "vazifa": "Sababini toping va «Гранд Фарм Сервис» nakladnoyi uchun to'g'ri kirim hujjatini yarating.",
  "top": [
   "1-rasm: yangi kirim hujjati kartochkasi — «Тип поступления» «Приход», «Поставщик» «Гранд Фарм Сервис», faktura GF-118, «Примечание» da ismingiz.",
   "Gap: mijozga javob (2–3 gap) — nega firma tanlanmagan va «Оприходование» qachon ishlatiladi."
  ]
 },
 "2.6-mijoz": {
  "nom": "2.5 Mahsulotlarni qo'lda kiritish",
  "rol": "mijoz",
  "keys": "«Медлайн Дистрибьюшн» dan dori keldi (nakladnoy № ML-131). «Лозартан 50мг №30» — 4 qadoq, kirim narxi QQS siz 17 500 so'm, QQS 12 %, muddati qutida «09.28». «Амлодипин 5мг №30» — 2 qadoq va 15 dona, kirim narxi QQS siz 11 100 so'm, QQS 12 %, muddati «04.28». Hujjat ustamasi — 20 %. Oldingi safar hamkasbingiz narxni kalkulyatorda QQS siz hisoblagan va Лозартан 21 000 ga sotilgan.",
  "vazifa": "Ikkala dorini kirim hujjatiga kiriting: QQS li narx va chakana narxni dastur hisoblasin, narx yaxlit bo'lsin, hujjatda qizil katak qolmasin.",
  "top": [
   "1-rasm: hujjat jadvali — ikkala dori: miqdor, QQS li kirim narxi, chakana narx, muddat; qizil katak yo'q.",
   "2-rasm: hujjat kartochkasi — «Поставщик» «Медлайн Дистрибьюшн», «Наценка» 20, «Примечание» da ismingiz.",
   "Gap: Лозартан qadog'i qanchaga sotiladi va nega 21 000 emas?"
  ]
 },
 "2.6-xodim": {
  "nom": "2.5 Mahsulotlarni qo'lda kiritish",
  "rol": "xodim",
  "keys": "Mijoz: «Ибупрофен ni 9 500 dan sotmoqchi edik. Buxgalter aytdi: fakturada QQS bilan 9 800 ekan — zarar ko'ramiz. Kirim hali faollashtirilmagan. Qayerda xato qildik?»",
  "vazifa": "Sababini toping va Ибупрофен qatorini to'g'rilang: kirim narxi QQS bilan, chakana narx hujjat ustamasi bo'yicha va yaxlit bo'lsin.",
  "top": [
   "1-rasm: Ибупрофен kiritish oynasi — «Ставка НДС» 12, «Покупная цена с НДС» 9 800, «Розничная цена» ko'rinsin.",
   "2-rasm: hujjat jadvali — Ибупрофен qatorida qizil yo'q.",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi safar nimaga qarash kerak."
  ]
 },
 "2.7-mijoz": {
  "nom": "2.6 Kirimni tasdiqlash (aktivatsiya)",
  "rol": "mijoz",
  "keys": "«Аптека №3» da Амлодипин, Бисопролол va Лозартан tugagan, mijozlar so'rab turibdi. Farmatsevt kirimni kiritib qo'ygan, lekin dorilar kassada yo'q. Hujjatda bitta narx qizil turibdi.",
  "vazifa": "Kirimdagi hamma tovar «Аптека №3» ga yetib borsin, narxlar to'g'ri bo'lsin.",
  "top": [
   "1-rasm: kirim hujjati — «Статус: Активированный», jadvalda qizil katak yo'q, «Примечание» da ismingiz.",
   "2-rasm: «Исходящее перемещение» → «Активированные» — dastur yaratgan hujjat (izohida «Supply» va kirim raqami), «В филиал» — «Аптека №3».",
   "Gap: kassir «dori qidiruvda yo'q» desa — nima qilinadi?"
  ]
 },
 "2.7-xodim": {
  "nom": "2.6 Kirimni tasdiqlash (aktivatsiya)",
  "rol": "xodim",
  "keys": "Mijoz: «Kirimni faollashtirib qo'ydim, keyin ko'rsam Цетиризин narxi kirim narxidan past turibdi — zarariga sotamiz. Hali hech qayerga jo'natmadim. Bu tovar «Аптека №1» ga borishi kerak.»",
  "vazifa": "Narxni to'g'rilang va kirimdagi tovar «Аптека №1» ga ketsin.",
  "top": [
   "1-rasm: kirim hujjati — «Активированный», Цетиризин narxi to'g'ri, qizil katak yo'q.",
   "2-rasm: «Исходящее перемещение» — «Supply» izohli hujjat, «В филиал» — «Аптека №1».",
   "Gap: mijozga javob (2–3 gap) — narxni qanday tuzatdingiz va qachon bunday tuzatib bo'lmaydi."
  ]
 },
 "2.8-mijoz": {
  "nom": "2.7 Hujjatni tahrirlash va jadval sozlamalari",
  "rol": "mijoz",
  "keys": "Farmatsevt «Фарм Альянс» kirimini kiritib bo'ldi, lekin uchta dorining muddatini yozmagan va hujjat sanasini kechagi nakladnoy o'rniga bugungi qilib qo'ygan. Qutilarda: Азитромицин — «03.28», Омепразол — «11.27», Смекта — «07.28».",
  "vazifa": "Hujjatni faollashtirishga tayyorlang: muddatlar to'ldirilsin, sana nakladnoydagidek (kecha) bo'lsin.",
  "top": [
   "1-rasm: hujjat jadvali — uchala dorida muddat bor, undov belgisida kamchilik yo'q.",
   "2-rasm: hujjat kartochkasi — «Дата» kechagi kun, «Примечание» da ismingiz.",
   "Gap: muddatni qaysi «Редактировать» da, sanani qaysi «Редактировать» da tuzatdingiz?"
  ]
 },
 "2.8-xodim": {
  "nom": "2.7 Hujjatni tahrirlash va jadval sozlamalari",
  "rol": "xodim",
  "keys": "Mijoz: «Hamkasbim kecha kirimda nimadir bosgan. Endi kartochkada sana, ustama, kirim turi ko'rinmaydi, jadvalda esa muddat ustuni yo'q — dorilarning muddatini tekshirolmayapman.»",
  "vazifa": "Kartochka va jadvalni ish holatiga qaytaring: sana, ustama, kirim turi va «Срок годн.» ko'rinsin.",
  "top": [
   "1-rasm: hujjat kartochkasi — «Тип поступления», «Дата / Док. номер», «Наценка» ko'rinadi.",
   "2-rasm: hujjat jadvali — «Срок годн.» ustuni ko'rinadi.",
   "Gap: mijozga javob (2–3 gap) — nima bo'lgan edi va o'zi qanday qaytaradi."
  ]
 },
 "2.9-mijoz": {
  "nom": "2.8 Excel orqali import qilish",
  "rol": "mijoz",
  "keys": "«Фарм Альянс» hisob-fakturani Excel'da yubordi: «faktura FA-0412.xlsx» (6 dori). Fayldagi narx ustuni — qatorning jami summasi. Shartnoma — «Основной договор». Hamkasbingiz o'tgan safar shunday faylni yuklagan, narxlar soniga ko'payib ketgan. Fakturadagi «ЭНТЕРОЖЕЛЬ ПАСТА 225Г» bazada yo'q — uni keyin alohida hal qilasiz.",
  "vazifa": "Faylni kirim hujjatiga yuklang: bazadagi 5 dori to'g'ri bir qadoq narxi bilan tushsin, Энтерожель shu hujjatga tushmasin, lekin yo'qolib ham ketmasin.",
  "top": [
   "1-rasm: «Определение Excel» — narx ustunida «Сумма поставки» tanlangan.",
   "2-rasm: kirim hujjati jadvali — 5 dori va har birining narxi, kartochkada «Примечание» da ismingiz.",
   "Gap: Энтерожель bilan nima qildingiz va nega?"
  ]
 },
 "2.9-xodim": {
  "nom": "2.8 Excel orqali import qilish",
  "rol": "xodim",
  "keys": "Mijoz: «Фарм Альянс Excel'ini yukladim — Но-шпа 144 500 bo'lib qoldi, fakturada 28 900! Boshqalari ham shunaqa. Hali faollashtirmadim, xayriyat.»",
  "vazifa": "Sababini toping va hujjatda to'g'ri bir qadoq narxlari bo'lsin.",
  "top": [
   "1-rasm: qayta importdagi «Определение Excel» — narx ustunida «Сумма поставки».",
   "2-rasm: hujjat jadvali — Но-шпа 28 900 va boshqa narxlar to'g'ri, eski xato qatorlar qolmagan.",
   "Gap: mijozga javob (2–3 gap) — sabab va narx ustunini qanday tanlash kerak."
  ]
 },
 "2.10-mijoz": {
  "nom": "2.9 Elektron hisob-faktura orqali kirim",
  "rol": "mijoz",
  "keys": "«Фарм Альянс» Didox'ga «FA-0412» hisob-fakturasini yubordi (imzolangan), shartnoma — «Основной договор». Farmatsevt qog'oz nakladnoydan qo'lda kiritmoqchi — nom va IKPU xato bo'ladi. Fakturadagi «ЭНТЕРОЖЕЛЬ ПАСТА 225Г» bazada yo'q.",
  "vazifa": "Hisob-fakturani EDO'dan kirim hujjatiga yuklang: faktura raqami va sanasi o'zi to'lsin, bazadagi dorilarda muddat bo'sh qolmasin, partiyalar EDO'dagi IKPU bilan sotilsin.",
  "top": [
   "1-rasm: kirim kartochkasi — «Поставщик» «Фарм Альянс», «Номер факт.» FA-0412 va sanasi to'lgan, «Примечание» da ismingiz.",
   "2-rasm: hujjat jadvali — dorilar, «Срок годн.» bo'sh emas; yoki bitta dori qatori oynasida «Использовать мой ИКПУ (МХИК) для этой партии» yoqilgan.",
   "Gap: Энтерожель bilan nima qildingiz?"
  ]
 },
 "2.10-xodim": {
  "nom": "2.9 Elektron hisob-faktura orqali kirim",
  "rol": "xodim",
  "keys": "Mijoz: «Didox'dan fakturani yukladim — seriya ham, muddat ham bo'sh, IKPU ham fakturadagi emas, o'zimizniki turibdi. Hammasini qo'lda yozib chiqaymi? 6 ta dori bor.»",
  "vazifa": "Sababini toping va hujjatdagi dorilarda seriya, muddat va EDO'dagi IKPU bo'lsin.",
  "top": [
   "1-rasm: hujjat jadvali — «Серия» va «Срок годн.» to'lgan, eski bo'sh qatorlar qolmagan.",
   "2-rasm: bitta dori qatori oynasi — «Использовать мой ИКПУ (МХИК) для этой партии» yoqilgan.",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi importda nima qilish kerak."
  ]
 },
 "2.11-mijoz": {
  "nom": "2.10 Asl Belgisi va markirovkali tovar kirimi",
  "rol": "mijoz",
  "keys": "Asl belgisi ulanmagan: seriya va muddat qo'lda yozilyapti. Asl belgisi saytida kalit yaratildi: korxona INN'i — 301000999, API kalit — «aslb-7Q2W-X9KM-55TR» (90 kun). Markirovkali «Супрастин 25мг №20» 4 qadoq keldi — qutilardagi kodlar fakturadagisi bilan solishtirilmagan.",
  "vazifa": "Asl belgisini ulang (kalit o'zi yangilanib tursin) va Супрастин kirimini hamma kodi tekshirilgan holda faollashtiring.",
  "top": [
   "1-rasm: «Настройки» — Asl belgisi: INN, «Проверить» natijasi (tugash sanasi) va «Автообновление» belgilangan.",
   "2-rasm: kirim kartochkasi — «Маркировка: Вс 4 · Пр 4 · Н/пр 0», «Активированный», «Примечание» da ismingiz.",
   "Gap: kalitni saytda nega darhol nusxalash kerak?"
  ]
 },
 "2.11-xodim": {
  "nom": "2.10 Asl Belgisi va markirovkali tovar kirimi",
  "rol": "xodim",
  "keys": "Mijoz: «Ибупрофен kirimini faollashtirsam, «2 ta kod tekshirilmagan» chiqyapti va hujjat faollashmayapti. Qutilar hammasi javonda, kassir sotmoqchi.»",
  "vazifa": "Sababini toping va kirimni hamma kodi tekshirilgan holda faollashtiring.",
  "top": [
   "1-rasm: «Проверка маркировок» — Ибупрофен ning 10 kodi «Проверено».",
   "2-rasm: kirim kartochkasi — «Маркировка: Вс 10 · Пр 10 · Н/пр 0», «Активированный».",
   "Gap: mijozga javob (2–3 gap) — sabab va nega «Вы согласны?» bilan o'tkazib yubormaslik kerak."
  ]
 },
 "2.12-mijoz": {
  "nom": "2.11 Shartnoma biriktirish",
  "rol": "mijoz",
  "keys": "«Шифо Трейд» bilan «Договор поставки» (ST-114) bo'yicha 15 kunlik rassrochka bor. 3 kun oldingi kirim shartnomasiz faollashtirilgan — «Взаиморасчеты» da darhol qarz bo'lib turibdi, buxgalter «to'lov muddati o'tib ketgan» deb pul o'tkazmoqchi.",
  "vazifa": "Kirimga shartnomani biriktiring — qarz rassrochka bo'yicha to'g'ri ko'rinsin.",
  "top": [
   "1-rasm: kirim kartochkasi — «Договор» «Договор поставки», «Номер договора» ST-114, «Статус: Активированный».",
   "2-rasm: «Взаиморасчеты» — bugungi sanada «Шифо Трейд» qatori (shartnoma, «Рассрочка (день)» 15).",
   "Gap: buxgalterga — bu kirim uchun qaysi kungacha to'lash kerak?"
  ]
 },
 "2.12-xodim": {
  "nom": "2.11 Shartnoma biriktirish",
  "rol": "xodim",
  "keys": "Mijoz: «Фарм Альянс bilan 30 kunlik rassrochkamiz bor. Bugungi kirim esa darhol qarz bo'lib turibdi — direktor «nega to'lamayapsiz» deyapti. Shartnomani tanlagan edim-ku!»",
  "vazifa": "Sababini toping va kirim qarzi 30 kunlik rassrochka bo'yicha ko'rinsin.",
  "top": [
   "1-rasm: kirim kartochkasi — «Договор» «Основной договор», «Номер договора» FA-01/26.",
   "2-rasm: «Взаиморасчеты» — sana bugundan 30 kun keyinga qo'yilgan: «Фарм Альянс» qarzida shu kirim bor.",
   "Gap: mijozga javob (2–3 gap) — sabab va direktorga nima deyish kerak."
  ]
 },
 "2.13-mijoz": {
  "nom": "2.12 Chiquvchi ko'chirish",
  "rol": "mijoz",
  "keys": "«Аптека №1» da dorilar tugayapti, «Склад поступления» da bor. Mudira ro'yxat berdi: «Смекта пак. №10» — 3 qadoq, «Амлодипин 5мг №30» — 15 dona, «Но-шпа 40мг №24» — 2 qadoq. Odatda telefon bilan aytilardi va qoldiqlar adashardi.",
  "vazifa": "Dorilarni ombordan «Аптека №1» ga hujjat bilan jo'nating; filial tovarni o'zi tekshirib qabul qilsin.",
  "top": [
   "1-rasm: hujjat jadvali — uchala dori va miqdori (Амлодипин 0,5 qadoq), «Из филиала» va «В филиал» ko'rinsin.",
   "2-rasm: «Исходящее перемещение» → «Активированные» — hujjatingiz, «Примечание» da ismingiz.",
   "Gap: «Аптека №1» da tovar qachon qoldiqqa tushadi?"
  ]
 },
 "2.13-xodim": {
  "nom": "2.12 Chiquvchi ko'chirish",
  "rol": "xodim",
  "keys": "Mijoz (omborchi): «Kecha Смекта ni 5 qadoq «Аптека №2» ga jo'natdim — hujjat qildim, «Завершить» ham bosdim. Filial «bizga hech narsa kelmagan» deyapti, qutilar esa u yerda.»",
  "vazifa": "Sababini toping va hujjat «Аптека №2» ga yetib borsin.",
  "top": [
   "1-rasm: «Исходящее перемещение» → «Активированные» — Смекта 5 qadoq, «Аптека №2».",
   "2-rasm: «Входящее перемещение» — «Аптека №2» uchun shu hujjat («Отправленный»).",
   "Gap: mijozga javob (2–3 gap) — sabab va hujjat qaysi bosqichda filialga ketadi."
  ]
 },
 "2.14-mijoz": {
  "nom": "2.13 Kiruvchi ko'chirish va qabul qilish",
  "rol": "mijoz",
  "keys": "«Аптека №1» ga ombordan qutilar keldi: Ибупрофен 6, Лоратадин 4, Цетиризин 3 qadoq — hujjat bilan mos. Kassada esa bu dorilar nol. Yana: «Аптека №3» dan qo'ng'iroq — ularga 2 qadoq Лоратадин kerak.",
  "vazifa": "Tovarni «Аптека №1» da qabul qiling va 2 qadoq Лоратадин ni «Аптека №3» ga hujjat bilan jo'nating.",
  "top": [
   "1-rasm: kiruvchi hujjat — «Активированный» (yashil).",
   "2-rasm: yangi chiquvchi ko'chirish — «Аптека №1» → «Аптека №3», Лоратадин 2 qadoq, «Активированные» da, «Примечание» da ismingiz.",
   "Gap: «Аптека №3» da bu hujjat o'zi qabul qilinadimi? Nega?"
  ]
 },
 "2.14-xodim": {
  "nom": "2.13 Kiruvchi ko'chirish va qabul qilish",
  "rol": "xodim",
  "keys": "Mijoz (Аптека №1 mudirasi): «Ertalab ombor Смекта ni 5 qadoq yubordi, qutilar keldi — kassada hali ham nol, mijozlar kutyapti. Har safar shunaqa: kimdir nimanidir bosishi kerak ekan. Ombordan kelgani o'zi tushsin.»",
  "vazifa": "Smekta «Аптека №1» qoldig'iga tushsin va ombordan keladigan keyingi ko'chirishlar o'zi qabul qilinsin.",
  "top": [
   "1-rasm: kiruvchi hujjat — «Активированный».",
   "2-rasm: «Управления» → «Торговые точки» → «Аптека №1» — «Авто-активация документа входящих перемещений с основного склада» belgilangan.",
   "Gap: mijozga javob (2–3 gap) — nima uchun nol edi va endi nima o'zgardi."
  ]
 },
 "2.15-mijoz": {
  "nom": "2.14 Ko'chirishda tekshiruv rejimi",
  "rol": "mijoz",
  "keys": "«Аптека №2» ga ombordan jo'natish: «Ибупрофен 400мг №20» — 10 qadoq, «Аскорутин №50» — 6 qadoq. Omborchi javondan sanab oldi: Ибупрофен 10, Аскорутин esa 5 qadoq. O'tgan oy shu filial bilan «kim kam yubordi» deb tortishuv bo'lgan.",
  "vazifa": "Ko'chirishni jo'natishda ham, qabulda ham sanaladigan qilib yuboring; hujjatda haqiqatda jo'natilgan miqdor bo'lsin.",
  "top": [
   "1-rasm: «Проверка исходящего документа» — ikkala dori, «Кол-во по факту» va Аскорутин «Кол-во недостачи» 1.",
   "2-rasm: hujjat kartochkasi — «Проверка завершена» yoki «Активированный», Аскорутин 5, «Примечание» da ismingiz.",
   "Gap: «Аптека №2» da qabul qiluvchi nima qiladi?"
  ]
 },
 "2.15-xodim": {
  "nom": "2.14 Ko'chirishda tekshiruv rejimi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Ombordan Смекта keldi, hujjatda 6 qadoq, qutida esa 5 ta. Faollashtirsam xato chiqyapti. 6 ta deb qabul qilib qo'yaymi? Keyin kamomad menga yoziladi-ku.»",
  "vazifa": "Sababini toping va tovarni haqiqatda kelgan miqdor bilan qabul qiling — kamomad hujjatda ko'rinsin.",
  "top": [
   "1-rasm: «Проверка входящего документа» — Смекта «Кол-во по факту» 5, «Кол-во недостачи» 1.",
   "2-rasm: kiruvchi hujjat — «Активированный», Смекта 5.",
   "Gap: mijozga javob (2–3 gap) — nega xato chiqqan va kamomad qayerda ko'rinadi."
  ]
 },
 "2.16-mijoz": {
  "nom": "2.15 Qayta baholash (pereotsenka)",
  "rol": "mijoz",
  "keys": "«Медлайн Дистрибьюшн» xarid narxlarini oshirdi. Rahbar «Аптека №1» va «Аптека №2» uchun yangi chakana narxlarni berdi: «Амлодипин 5мг №30» — 15 500, «Лозартан 50мг №30» — 24 500, «Аторвастатин 20мг №30» — 36 000. Boshqa filiallarda narx o'zgarmaydi.",
  "vazifa": "Shu uch dorining narxini ikki filialda bitta hujjat bilan o'zgartiring; kassaga referentdan qimmat narx ketmasin.",
  "top": [
   "1-rasm: «Редактирование цен» — uchala dori yangi narxi bilan, qizil katak yo'q.",
   "2-rasm: hujjat kartochkasi — «Активированный», 2 filial, «Старая сумма», «Новая сумма», «Разница», «Примечание» da ismingiz.",
   "Gap: Аторвастатин ga qanday narx qo'ydingiz va nega rahbar aytgan 36 000 emas?"
  ]
 },
 "2.16-xodim": {
  "nom": "2.15 Qayta baholash (pereotsenka)",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Смекта kassada ikki xil narxda chiqyapti: 52 000 va 48 000. Xaridor «nega qimmatini berdingiz» deb janjal qildi. Hammasi 48 000 bo'lishi kerak.»",
  "vazifa": "Sababini toping va «Аптека №1» da Смекта bitta narxda — 48 000 dan sotilsin.",
  "top": [
   "1-rasm: «Редактирование цен» — Смекта ning 52 000 lik partiyasi, «Розничная цена новая» 48 000.",
   "2-rasm: qayta baholash kartochkasi — «Активированный», «Примечание» da ismingiz.",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi kirimda nima belgilash kerak."
  ]
 },
 "2.17-mijoz": {
  "nom": "2.16 Narxlar farqini topish va ommaviy o'zgartirish",
  "rol": "mijoz",
  "keys": "Xaridor shikoyat qildi: «Аптека №3 da Лоратадин arzon, sizlarda qimmat!» Rahbar: «Filiallarda narxi har xil hamma dorini toping va tenglang: Лоратадин — 8 000, Цетиризин — 9 200, hamma filialda.»",
  "vazifa": "Narxi filiallarda har xil dorilarni dastur yordamida toping va hamma filialda bitta narxga keltiring; o'zgarmaydigan qatorlar hujjatda qolmasin.",
  "top": [
   "1-rasm: «Подбор товаров» — uchala filial va «Выбрать только товары с разными розничными ценами» belgilangan, ro'yxatda Лоратадин va Цетиризин.",
   "2-rasm: qayta baholash kartochkasi va jadvali — «Активированный», faqat narxi o'zgargan qatorlar, «Примечание» da ismingiz.",
   "Gap: nega Каптоприл ro'yxatga tushmadi?"
  ]
 },
 "2.17-xodim": {
  "nom": "2.16 Narxlar farqini topish va ommaviy o'zgartirish",
  "rol": "xodim",
  "keys": "Mijoz: «Pereotsenka qildim — 12 qator, ko'pi o'zgarmagan narxlar bilan to'lib ketdi. Но-шпа qatori qizil. Faollashtirsam bo'ladimi yoki hammasini boshidan qilaymi?»",
  "vazifa": "Hujjatni tartibga keltiring va faollashtiring: ortiqcha qatorlar qolmasin, referentdan qimmat narx ketmasin.",
  "top": [
   "1-rasm: «Редактирование цен» — faqat o'zgargan qatorlar, Но-шпа ≤ 36 800, qizil yo'q.",
   "2-rasm: hujjat kartochkasi — «Активированный».",
   "Gap: mijozga javob (2–3 gap) — qanday tozaladingiz va qizil nimani bildiradi."
  ]
 },
 "3.2-mijoz": {
  "nom": "3.1 Hisobdan chiqarish (spisaniye)",
  "rol": "mijoz",
  "keys": "«Аптека №1». Ertalab javonni ko'zdan kechirdingiz: «Ибупрофен 400мг №20» ning 2 qadog'i namlangan, «Супрастин 25мг №20» ning 1 qadog'i va ochiq qadoqdan yana 5 donasi ezilgan. Sotib bo'lmaydi, javondan oldingiz. Lekin dasturda ular hali qoldiqda: kassir sotishga urinadi, oy oxiridagi inventarizatsiyada esa «kamomad» chiqadi.",
  "vazifa": "Shu dorilarni dasturdan chiqaring — qoldiq javondagi bilan bir xil bo'lsin.",
  "top": [
   "1-rasm: hujjatning «Подбор товаров» oynasi, «В документе» yorlig'i — ikkala dori va miqdori ko'rinsin.",
   "2-rasm: «Списание» ro'yxati — hujjatingiz «В ожидании» yoki «Активированные» da, «Примечание» da ismingiz va sabab.",
   "Gap: dori kassada qachon sotuvdan chiqadi?"
  ]
 },
 "3.2-xodim": {
  "nom": "3.1 Hisobdan chiqarish (spisaniye)",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Ezilgan 2 qadoq Цитрамонни spisaniye qildim, «Подтвердить» ham bosdim. Ikki soat o'tdi — hujjat «В ожидании» da, kassada Цитрамон hali sotuvda. Kassir sotib yubormasin deb qo'rqyapman.»",
  "vazifa": "Sababini toping va muammoni hal qiling: Цитрамон qoldiqdan chiqsin, hujjat yakunlansin.",
  "top": [
   "1-rasm: hujjat «Активированные» ro'yxatida.",
   "2-rasm: «Аптека №2» da Цитрамон qoldig'i 2 qadoqqa kamaygani.",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va keyingi safar nimaga qarash kerak."
  ]
 },
 "3.3-mijoz": {
  "nom": "3.2 Yetkazib beruvchiga qaytarish",
  "rol": "mijoz",
  "keys": "«Аптека №1». «Фарм Альянс» buyurtmadan tashqari 4 qadoq «Лоратадин 10мг №10» yubordi, u kirim qilindi. Agent ertaga tovarni olib ketadi va summasini qarzingizdan ayirishga rozi. Hozir esa Лоратадин dasturda qoldiqda, «Фарм Альянс» ga qarz esa shu 4 qadoqni ham o'z ichiga oladi.",
  "vazifa": "Tovarni firmaga qaytaring: Лоратадин qoldiqdan chiqsin, «Фарм Альянс» oldidagi qarz kamaysin.",
  "top": [
   "1-rasm: hujjatning «Подбор товаров» oynasi, «В документе» yorlig'i — Лоратадин va miqdori; «Примечание» da ismingiz.",
   "2-rasm: «Акт сверки с: Фарм Альянс» — qaytarish qatori «Дебет» ustunida.",
   "Gap: nega bu yerda «Списание» to'g'ri kelmaydi?"
  ]
 },
 "3.3-xodim": {
  "nom": "3.2 Yetkazib beruvchiga qaytarish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Ortiqcha kelgan 3 qadoq Цетиризинни qaytarmoqchiman, agent kutib turibdi. Vozvrat ochdim, «Медлайн» ni tanladim — «Подбор товаров» bo'sh, Цетиризин esa javonda turibdi.»",
  "vazifa": "Sababini toping va tovarni u kelgan firmaga qaytaring: Цетиризин qoldiqdan chiqsin, o'sha firma oldidagi qarz kamaysin.",
  "top": [
   "1-rasm: «Текущие остатки» — Цетиризин qatori, «Поставщик» ustuni ko'rinsin.",
   "2-rasm: faollashtirilgan «Возврат поставщику» — firma va Цетиризин 3 qadoq.",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi safar nimaga qarash kerak."
  ]
 },
 "3.4-mijoz": {
  "nom": "3.3 Inventarizatsiya: tayyorgarlik va rejimlar",
  "rol": "mijoz",
  "keys": "«Аптека №3». Rahbar: «Bugun kechqurun javondagi hamma dorini sanaymiz — dasturdagi qoldiq javon bilan bir xilmi, bilishimiz kerak.» Partiyalarda adashish bo'lmagan, odatdagi sanash.",
  "vazifa": "Inventarizatsiyani boshlang — hujjat sanashga tayyor holatga o'tsin.",
  "top": [
   "1-rasm: hujjat — filial, rejim va «Примечание» (ismingiz) ko'rinsin.",
   "2-rasm: «Инвентаризация» ro'yxati — hujjatingiz «В процессе» da.",
   "Gap: sanash paytida kassada sotuv bo'ladimi va nega?"
  ]
 },
 "3.4-xodim": {
  "nom": "3.3 Inventarizatsiya: tayyorgarlik va rejimlar",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Inventarizatsiya yaratdim, bir soatdan beri «В ожидании» da. Kassada sinxronizatsiya bosdim — bir xabar chiqdi, tushunmadim. Xodimlar sanashni boshlay olmayapti.»",
  "vazifa": "Sababini toping va hujjatni sanashga tayyor holatga olib chiqing.",
  "top": [
   "1-rasm: kassadagi sinxronizatsiya xabari (chek yopilishidan oldin).",
   "2-rasm: «Инвентаризация» ro'yxati — hujjat «В процессе».",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi safar nima qilish kerak."
  ]
 },
 "3.5-mijoz": {
  "nom": "3.4 Inventarizatsiyani o'tkazish",
  "rol": "mijoz",
  "keys": "«Аптека №2», inventarizatsiya boshlangan. Javonlarni sanadingiz: «Но-шпа 40мг №24» — 4 qadoq va ochiq qadoqda 12 dona; «Смекта пак. №10» — vitrinada 3 qadoq, omborchada yana 2; «Лоперамид 2мг №10» — 6 qadoq. Oldin qog'ozga yozib, kechqurun hammasini qayta kiritardingiz — ikki baravar ish.",
  "vazifa": "Sanaganingizni dasturga kiriting va sanashni yakunlang — qaysi dorida kamomad, qaysida ortiqcha ekani ko'rinsin.",
  "top": [
   "1-rasm: «Подбор товаров» — uchala dori, haqiqiy miqdor, kamomad/ortiqcha; pastda «Сводка по инвентаризации».",
   "2-rasm: «Инвентаризация» ro'yxati — hujjat «Завершен».",
   "Gap: Смектани qanday kiritdingiz va hujjatda nechta qator bo'ldi?"
  ]
 },
 "3.5-xodim": {
  "nom": "3.4 Inventarizatsiyani o'tkazish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Inventarizatsiyani yakunladim — Глицин va Валидол to'liq kamomad bo'lib chiqdi! Javonda esa turibdi: Глицин 4 qadoq, Валидол 7 qadoq. Hali faollashtirmadim, nima qilay?»",
  "vazifa": "Sababini toping va hujjatni to'g'rilang: ikkala dori javondagi miqdor bilan tursin, hujjat yana yakunlangan holatda bo'lsin.",
  "top": [
   "1-rasm: hujjat — Глицин 4 va Валидол 7 haqiqiy miqdor bilan, kamomad yo'q.",
   "2-rasm: ro'yxat — hujjat «Завершен».",
   "Gap: mijozga javob (2–3 gap) — sabab va keyingi safar nimaga qarash kerak."
  ]
 },
 "3.6-mijoz": {
  "nom": "3.5 Kamomad va ortiqcha bilan ishlash",
  "rol": "mijoz",
  "keys": "«Аптека №3». Sanash tugadi: «Аспирин Кардио 100мг №28» 2 qadoq kam, «Глицин 100мг №50» 2 qadoq ortiqcha. Hujjat yakunlangan, lekin qoldiq hali eski — kassada Аспирин 6 qadoq deb turibdi, ya'ni yo'q dorini sotishga urinish mumkin.",
  "vazifa": "Farqni hujjatlar bilan yoping — dasturdagi qoldiq javondagi bilan bir xil bo'lsin.",
  "top": [
   "1-rasm: inventarizatsiya «Активированный», «Список документов» — ikki hujjat.",
   "2-rasm: kirim («Оприходование») va hisobdan chiqarish hujjatlari faollashtirilgan.",
   "Gap: nega qoldiqni qo'lda tuzatib qo'ymadingiz?"
  ]
 },
 "3.6-xodim": {
  "nom": "3.5 Kamomad va ortiqcha bilan ishlash",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Inventarizatsiyani faollashtirdim, kamomad va ortiqcha uchun hujjat ham yaratdim. Lekin qoldiq hali eski: Мезим 3 qadoq ortiq, Регидрон 1 qadoq kam turibdi. Kassir yo'q Мезимни sotmoqchi bo'lyapti.»",
  "vazifa": "Sababini toping va qoldiqni javondagiga tenglashtiring.",
  "top": [
   "1-rasm: inventarizatsiyaning «Список документов» — ikkala hujjat.",
   "2-rasm: ikkala hujjat faollashtirilgan (holati ko'rinsin).",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.7-mijoz": {
  "nom": "3.6 Inventarizatsiya (v2): savdoni to'xtatmasdan",
  "rol": "mijoz",
  "keys": "«Аптека №1», kun o'rtasi, navbatda mijozlar. Farmatsevt: «Dasturda 5 ta Но-шпа, javonda 4 ta. Смекта bilan Лоратадин ham shubhali.» Javonda: Но-шпа — 4, Смекта — 6, Лоратадин — 3. Kassani yopib butun dorixonani sanashga vaqt yo'q.",
  "vazifa": "Savdoni to'xtatmasdan faqat shu uch dorini tekshiring va farqni qoldiqqa tushiring.",
  "top": [
   "1-rasm: hujjat — uch dori, dastur bo'yicha va haqiqiy miqdor, farq.",
   "2-rasm: «Инвентаризация (v2)» ro'yxati — hujjat «Активированные» da.",
   "Gap: sanash paytida kassada nima bo'ldi va nega bu muhim?"
  ]
 },
 "3.7-xodim": {
  "nom": "3.6 Inventarizatsiya (v2): savdoni to'xtatmasdan",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Kecha ikki dorini tekshirish uchun inventarizatsiya (v2) yaratdim. Bugun sanashni boshlay olmayapman — kassada hech narsa ko'rinmayapti. Javonda Амлодипин 7, Бисопролол 5 ta turibdi.»",
  "vazifa": "Sababini toping, sanashni boshlang va ikki dorini javondagi miqdor bilan kiritib, hujjatni yakunlang.",
  "top": [
   "1-rasm: hujjatning «Статус» maydoni — «В процессе» yoki keyingi holat.",
   "2-rasm: sanoq natijasi — Амлодипин 7, Бисопролол 5; hujjat «Завершен».",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.8-mijoz": {
  "nom": "3.7 Otkazlarni kuzatish va yopish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Bir hafta kassada 5 ta otkaz yozildi, admin ularni ko'rmagan — dorilar buyurtmaga tushmayapti. Амоксициллин otkazi xato: dori javonda bor. Смекта va Регидрон esa bugun «Фарм Альянс» kirimi bilan keldi.",
  "vazifa": "Otkazlarni tartibga keltiring: yo'q dorilar buyurtmaga tushsin, xatosi chiqib ketsin, kelgan dorilarning otkazi yopilsin.",
  "top": [
   "1-rasm: «Подтвержденные» — Аквадетрим va Магне B6.",
   "2-rasm: «Обработанный» — Смекта va Регидрон; «Отменённые» — Амоксициллин (ikkita rasm bo'lsa ham bo'ladi).",
   "Gap: «Обработка(по документу)» oynasida nimani tanladingiz?"
  ]
 },
 "3.8-xodim": {
  "nom": "3.7 Otkazlarni kuzatish va yopish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №3»): «Oson Price buyurtmasida Компливит, Пантенол, Вольтарен yo'q, kassir esa bir haftadan beri ularga otkaz yozyapti. Цефтриаксон bilan Аторвастатин esa keldi-ku, lekin otkazi hamon ochiq turibdi.»",
  "vazifa": "Ikkala muammoning sababini toping va hal qiling.",
  "top": [
   "1-rasm: «Подтвержденные» — Компливит, Пантенол, Вольтарен.",
   "2-rasm: «Обработанный» — Цефтриаксон va Аторвастатин.",
   "Gap: mijozga javob (2–3 gap) — ikkala sabab."
  ]
 },
 "3.9-xodim": {
  "nom": "3.8 Min-Maks nima va qanday hisoblanadi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Min-Maks oynasida «Спрос» hamma dorida juda kichik: Лозартан oyiga 20 ta sotiladi, «Спрос» esa 1. Shunga qarab min-maks qo'ysam, dori tugab qoladi-ku!»",
  "vazifa": "Sababini toping va «Спрос» to'g'ri hisoblanadigan qiling.",
  "top": [
   "1-rasm: «Настройки расчета» — tuzatilgan qiymat.",
   "2-rasm: Лозартан qatori — sotuv, qoldiqda bo'lgan kunlar, «Спрос».",
   "Gap: mijozga javob (2–3 gap) — «Спрос» qanday hisoblanadi va nima o'zgardi."
  ]
 },
 "3.10-mijoz": {
  "nom": "3.9 Min-Maks qiymatlarini o'rnatish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Омепразол, Амлодипин va Метформин tez-tez tugab qoladi — buyurtma chamalab berilyapti. Dastur hisoblagan «Спрос»: Омепразол 9, Амлодипин 6, Метформин 13.",
  "vazifa": "Shu uch dori uchun min va maksni sotuvdan hisoblab qo'ying.",
  "top": [
   "1-rasm: filtr «Показать только, если есть значения мин./макс» — uch dori: min, maks, «Дата изменения», «Кем изменен».",
   "Gap: har dori uchun min va maks qanday hisoblandi?"
  ]
 },
 "3.10-xodim": {
  "nom": "3.9 Min-Maks qiymatlarini o'rnatish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №3»): «Аторвастатин va Каптоприлга min-maks qo'yganmiz, lekin ikkalasi ham har hafta tugab qoladi. Dastur buyurtmaga bittadan chiqaradi.»",
  "vazifa": "Sababini toping va ikki dorining min/maksini sotuvga mos qiling.",
  "top": [
   "1-rasm: «Мин. / Макс. остаток» — ikki dori: «Спрос», min, maks, «Дата изменения».",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.11-xodim": {
  "nom": "3.10 Ehtiyoj (potrebnost) formulasi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Амлодипинга min 5, maks 15 qo'ydim, qoldiq 3 ta. Ehtiyoj hisobotida esa boshqa son chiqyapti — maksgacha to'ldirmayapti. Min-maks qo'yganimdan foyda yo'qmi?»",
  "vazifa": "Sababini toping va ehtiyoj hisobotida min/maks hisobga olinadigan qiling.",
  "top": [
   "1-rasm: «Потребность» filtri — «Учитывать мин/макс» belgilangan.",
   "2-rasm: Амлодипин qatori — qoldiq 3 va ehtiyoj.",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.12-xodim": {
  "nom": "3.11 Ehtiyojni hisobotdan o'qish",
  "rol": "xodim",
  "keys": "Mijoz: «Ehtiyoj hisobotida «Аптека №1» ga Анальгин 15 qadoq chiqyapti, omborimizda esa 20 qadoq yotibdi. Ustiga ro'yxat 500 qator — yarmida ehtiyoj 0.»",
  "vazifa": "Filtrni to'g'ri sozlang: ombordagi qoldiq hisobga olinsin, ro'yxatda faqat ehtiyoji bor dorilar qolsin.",
  "top": [
   "1-rasm: filtr — «Склад хранения» va «Скрыть товары с нулевой потребностью» belgilangan.",
   "2-rasm: natija — Анальгин ro'yxatda yo'q yoki ehtiyoji 0, qatorlar soni kamaygan.",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.13-mijoz": {
  "nom": "3.12 Distribusiya: skladdan filiallarga taqsimlash",
  "rol": "mijoz",
  "keys": "Omborga 60 qadoq Амоксициллин keldi. Oldin teng bo'lib berardingiz — 20 tadan: «Аптека №1» da yotib qolardi, «Аптека №3» da tez tugardi. Har filialga ko'chirishni alohida yozish esa yarim kun olardi.",
  "vazifa": "Амоксициллинни filiallarga ehtiyojiga qarab taqsimlang — har filial uchun ko'chirish tayyor bo'lsin.",
  "top": [
   "1-rasm: «Подбор товаров» — Амоксициллин, har filialga «К перемещению».",
   "2-rasm: «Исходящее перемещение» ro'yxati — 3 filialga 3 hujjat, izohida distribusiya raqami.",
   "Gap: omborda qancha qoldi va nega?"
  ]
 },
 "3.13-xodim": {
  "nom": "3.12 Distribusiya: skladdan filiallarga taqsimlash",
  "rol": "xodim",
  "keys": "Mijoz: «Omborga kelgan Лазолванни distribusiya qildik, «Автоподбор» ham qildik — lekin filiallarga hech narsa ketmadi, hujjat bo'sh turibdi.»",
  "vazifa": "Sababini toping va Лазолванни filiallarga jo'nating.",
  "top": [
   "1-rasm: distribusiya hujjati — har filialga Лазолван qatori va soni.",
   "2-rasm: «Исходящее перемещение» — 3 filial hujjati.",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "3.14-mijoz": {
  "nom": "3.13 Distribusiyada prioritet va koeffitsient",
  "rol": "mijoz",
  "keys": "Omborga 100 dona taqchil «Аквадетрим капли 10мл» keldi. Ehtiyoj: «Аптека №1» — 40, «Аптека №2» — 25, «Аптека №3» — 70 (jami 135). Rahbar: «Avval №1, keyin №2 to'liq olsin, qolgani №3 ga.» Ulush bo'yicha bo'linsa, №1 ham, №2 ham kam oladi.",
  "vazifa": "Tovarni rahbar aytgan tartibda taqsimlang va filiallarga jo'nating.",
  "top": [
   "1-rasm: «Филиалы» yorlig'i — «Приоритет» ustuni.",
   "2-rasm: «К перемещению» natijasi yoki faollashtirilgan hujjat qatorlari.",
   "Gap: «по доли» tanlanganda «Аптека №1» taxminan qancha olardi?"
  ]
 },
 "3.14-xodim": {
  "nom": "3.13 Distribusiyada prioritet va koeffitsient",
  "rol": "xodim",
  "keys": "Mijoz: «Супрастин kam keldi — 60 qadoq. Markaziy «Аптека №1» ga to'liq 30 tasi kerak edi, men unga koeffitsient 3 yozdim. Baribir 20 ta oldi, «Аптека №3» esa 27! Avval №1 to'liq olsin, keyin №2, qolgani №3 ga.»",
  "vazifa": "Taqsimotni mijoz xohlagandek qiling.",
  "top": [
   "1-rasm: «Филиалы» — «Приоритет» ustuni.",
   "2-rasm: «К перемещению» — har filialga ketadigan son.",
   "Gap: mijozga javob (2–3 gap), koeffitsient haqida ham."
  ]
 },
 "3.15-mijoz": {
  "nom": "3.14 Sotuvga cheklov qo'yish",
  "rol": "mijoz",
  "keys": "«Регидрон пак. №20» taqchil bo'ldi. Kecha bir xaridor 15 qadoqni birdan olib ketdi — ertalab kelgan onalarga qolmadi, ular boshqa dorixonaga ketdi. Rahbar: «Bitta chekda 3 tadan ko'p bermang, aksiyaga ham tushmasin.»",
  "vazifa": "Регидронni bitta chekda 3 qadoqdan ko'p sotib bo'lmaydigan va chegirmaga tushmaydigan qiling.",
  "top": [
   "1-rasm: «Ограничения на продажу» ro'yxati — Регидрон qatori: maksimal miqdor, chegirma, kim va qachon yaratgani.",
   "Gap: kassada cheklov qachondan ishlay boshlaydi?"
  ]
 },
 "3.15-xodim": {
  "nom": "3.14 Sotuvga cheklov qo'yish",
  "rol": "xodim",
  "keys": "Mijoz: «Регидронга 5 ta cheklov qo'ydim, kassir bitta chekda 12 ta sotdi. Ustiga aksiyada chegirma bilan ham ketyapti. Cheklov ishlamayapti!»",
  "vazifa": "Sababini toping va cheklovni rahbar aytgandek ishlaydigan qiling: bitta chekda 5 tadan ko'p emas, chegirmasiz.",
  "top": [
   "1-rasm: «Ограничения на продажу» — Регидрон qatori: maksimal miqdor, chegirma belgisi.",
   "Gap: mijozga javob (2–3 gap)."
  ]
 },
 "4.2-xodim": {
  "nom": "4.1 Hisobotlar bo'limi qanday tuzilgan",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» mudirasi): «Rahbarga joriy qoldiqni Excel'da yubordim — u «bizda bunchalik dori yo'q» dedi. Jadvalda qandaydir omborlar ham turibdi. Faqat bizning dorixonaniki kerak.»",
  "vazifa": "Sababini toping va mijozga kerakli natijani chiqaring: faqat «Аптека №1» qoldig'i.",
  "top": [
   "1-rasm: filtr — «Филиалы» da faqat «Аптека №1».",
   "2-rasm: jadval — «Филиал» ustunida faqat «Аптека №1», «Экспорт EXCEL» tugmasi ko'rinadi.",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va keyingi safar nimani belgilash kerak."
  ]
 },
 "4.3-xodim": {
  "nom": "4.2 Joriy qoldiq hisoboti",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Soliq 84 ta umumiy MXIK kodini nofaol qiladi deb eshitdik. Filtr qo'ydim — ro'yxat bo'sh chiqdi. Demak bizda bunday tovar yo'qmi? Yoki filtr ishlamayaptimi?»",
  "vazifa": "Ro'yxat nega bo'sh chiqqanini toping va «Аптека №1» dagi umumiy MXIK kodli tovarlarning to'liq ro'yxatini ko'rsating.",
  "top": [
   "1-rasm: to'g'rilangan filtr — «Аптека №1» va faqat «МХИК заканчивается на 000000».",
   "2-rasm: jadval — kodlari 000000 bilan tugaydigan tovarlar, «Источник МХИК» ustuni bilan.",
   "Gap: mijozga javob (2–3 gap) — nega bo'sh chiqqan edi va bu tovarlar bilan endi nima qilish kerak."
  ]
 },
 "4.4-xodim": {
  "nom": "4.3 Savdo hisobotlari",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Цитрамон qoldig'i kecha 3 qadoqqa kamaydi. Kassirlar «sotmadik» deyishyapti, cheklarda ham yo'q. Qayerga ketdi?»",
  "vazifa": "Цитрамон qoldig'i qaysi hujjat bilan, kim tomonidan va qachon kamayganini toping.",
  "top": [
   "1-rasm: «Детализация» — «Аптека №1», kechagi sana, chapda Цитрамон tanlangan.",
   "2-rasm: 3 qadoq chiqqan qator — «Тип документа», «Док. номер», «Дата и время», «Кем изменен», «Изъятия» ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — dori qayerga ketgani va buni o'zi qanday tekshirishi."
  ]
 },
 "4.5-xodim": {
  "nom": "4.4 Foyda va marja hisoboti",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» egasi): «Hisobotda eng ko'p sotilgan dorim — tepada. Demak u eng foydalisi. Keyingi oy shuni ikki baravar ko'p buyurtma qilaman.»",
  "vazifa": "O'tgan oy «Аптека №1» da eng ko'p foyda (ustama so'mda) keltirgan 3 dorini toping va eng ko'p sotilgan dori bilan solishtiring.",
  "top": [
   "1-rasm: jadval «Наценка в сумах» bo'yicha kamayish tartibida.",
   "2-rasm: jadval «Продажи Кол-во» bo'yicha — eng ko'p sotilgan dori va uning «Наценка в сумах» si.",
   "Gap: mijozga javob (2–3 gap) — foyda bo'yicha top-3 va nega eng ko'p sotilgani eng foydalisi emas."
  ]
 },
 "4.6-xodim": {
  "nom": "4.5 ABC va XYZ tahlili",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «ABC-XYZ hisobotida hamma dorilar Z, birorta X yoki Y yo'q. Hisobot buzildimi? Rahbarga barqaror sotiladigan foydali dorilar ro'yxati kerak.»",
  "vazifa": "Sababini toping va «Аптека №1» da AX va AY dorilarni ko'rsating.",
  "top": [
   "1-rasm: sahifa tepasidagi chegaralar — to'g'rilangan holatda.",
   "2-rasm: jadval — «ABCDE-XYZ» ustunida AX / AY (yashil) dorilar ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — nega hammasi Z edi va chegaralar nima uchun kerak."
  ]
 },
 "4.7-xodim": {
  "nom": "4.6 Pul oqimi hisoboti",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Kuryerga 50 000 berdik, kassir kassada yozdi. Men ham adashib admin paneldan qo'shib qo'ydim — endi chiqim 100 000. Birini o'chirmoqchiman, bittasi o'chmayapti.»",
  "vazifa": "Ortiqcha yozuvni o'chiring: bugungi chiqim 50 000 so'm qolsin.",
  "top": [
   "1-rasm: o'chirishdan oldin — ikki yozuv, «Источник» ustuni ko'rinsin.",
   "2-rasm: o'chirgandan keyin — bitta «POS» yozuv, «Сумма исходящая» 50 000.",
   "Gap: mijozga javob (2–3 gap) — qaysi yozuv o'chirildi va nega ikkinchisi o'chmaydi."
  ]
 },
 "4.8-xodim": {
  "nom": "4.7 Minimal qoldiq va ehtiyoj hisoboti",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Аспирин Кардиога minimal 5, maksimal 10 qo'ydik, javonda 4 ta. Hisobot 6 ta buyurtma qil deyapti — 1 ta yetmaydimi? Servis darajasi degan ham bor, u nima?»",
  "vazifa": "Shu dori bo'yicha ehtiyoj va servis darajasini hisobotlarda toping va to'g'ri ekanini raqam bilan tekshiring.",
  "top": [
   "1-rasm: 17-hisobot — Аспирин Кардио qatori: minimal, maksimal, qoldiq, «Потребность».",
   "2-rasm: 24-hisobot — shu dorining «Уровень сервиса».",
   "Gap: mijozga javob (2–3 gap) — 6 va servis foizi qanday chiqqani."
  ]
 },
 "4.9-xodim": {
  "nom": "4.8 Markirovka bo'yicha hisobotlar",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Kassir 10 kunlar oldin klaviatura ruscha turganda markirovkali dorini skanerlab sotganini aytdi. «Проблемные маркировки» ni yoqdim — hech narsa chiqmadi. Demak hammasi joyidami?»",
  "vazifa": "Shu sotuvni toping: chek raqami, sanasi, sotuvchi va kod bilan.",
  "top": [
   "1-rasm: filtr — kengaytirilgan sana oralig'i va «Проблемные маркировки».",
   "2-rasm: topilgan qator — «№ чека», «Дата чека», «Продавец», «Маркировка» ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — nega bo'sh chiqqan edi va topilgan chek."
  ]
 },
 "4.10-mijoz": {
  "nom": "4.9 Markirovka kodlari bo'yicha tafsilot",
  "rol": "mijoz",
  "keys": "Markirovka tekshiruvi: «Ибупрофен 400мг №20 ning bitta kodi kirimidan ko'p sotilgan. Qaysi chekda xato bo'lganini ko'rsating.» Javob bugun kerak, aks holda jarima.",
  "vazifa": "Ortiqcha sotilgan kodni va xato urilgan chekni toping.",
  "top": [
   "1-rasm: «Детализация товаров по кодам маркировки» — Ибупрофен tanlangan, o'ngda kod qatori: «Приход», «Продажа», «Остаток».",
   "2-rasm: shu kodning «i» oynasi — chek raqami, sana, kassir va «Не соответствует».",
   "Gap: kod qancha kirgan, qancha sotilgan; xato chek raqami, sanasi va kassiri."
  ]
 },
 "4.10-xodim": {
  "nom": "4.9 Markirovka kodlari bo'yicha tafsilot",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Tekshiruvchi Ибупрофен 400мг №20 ning bitta kodi kirimidan ko'p sotilgan dedi. Kirim hujjatida hammasi joyida, sotuvni alohida qidirib topolmadim. Qaysi chek, qaysi kassir?»",
  "vazifa": "Ortiqcha sotilgan kodni, xato chekni va kassirni toping.",
  "top": [
   "1-rasm: «Детализация товаров по кодам маркировки» — Ибупрофен, kodning «Продажа» si «Приход» dan ko'p.",
   "2-rasm: shu kodning «i» oynasi — «Не соответствует» sotuv: chek raqami, sana, kassir.",
   "Gap: mijozga javob (2–3 gap) — qaysi chek va kassir, nimani tekshirish kerak va keyingi safar qayerdan qarash."
  ]
 },
 "4.11-xodim": {
  "nom": "4.10 Muddat va likvid bo'lmagan qoldiq",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Rahbar 90 kundan beri sotilmagan dorilar ro'yxatini so'radi. Filtr qo'ydim — ro'yxatda kecha sotilgan dorilar ham chiqyapti. Hisobot noto'g'ri ishlayapti.»",
  "vazifa": "Sababini toping va 90 kundan beri sotilmagan dorilarning to'g'ri ro'yxatini ko'rsating.",
  "top": [
   "1-rasm: to'g'rilangan filtr.",
   "2-rasm: jadval — «Дни без продаж» ustunida hammasi 90 dan ko'p.",
   "Gap: mijozga javob (2–3 gap) — ikki filtrning farqi va keyingi safar qaysi birini tanlash."
  ]
 },
 "4.12-xodim": {
  "nom": "4.11 Xodimlar samaradorligi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» egasi): «Ko'rsatkichlar hisobotida 30 kunda cheklar soni juda kam chiqyapti, o'rtacha chek ham boshqacha. Biz kuniga yuzlab chek uramiz. Hisobot xato.»",
  "vazifa": "Sababini toping va «Аптека №1» ning butun dorixona bo'yicha cheklar soni, «Заполняемость» va «Средний чек» ini ko'rsating.",
  "top": [
   "1-rasm: to'g'rilangan filtr — «Кем создан» bo'sh.",
   "2-rasm: jadval — «Чеки», «Количество товаров», «Заполняемость», «Сумма розничная», «Средний чек».",
   "Gap: mijozga javob (2–3 gap) — sabab va bitta farmatsevtni qanday alohida ko'rish."
  ]
 },
 "4.13-xodim": {
  "nom": "4.12 Dorixonalarni ko'rsatkichlar bo'yicha solishtirish",
  "rol": "xodim",
  "keys": "Mijoz (tarmoq rahbari): «Uchala filialni solishtirdim, lekin o'tgan oyga nisbatan nima o'zgargani ko'rinmayapti. Qaysi filial namuna va qolganlari nimada orqada?»",
  "vazifa": "Har ko'rsatkichning oldingi davrga nisbatan o'zgarishini chiqaring va etalon filialni aniqlang.",
  "top": [
   "1-rasm: filtr — «Показать динамику» yoqilgan, solishtirish davri berilgan.",
   "2-rasm: jadval — «Разница» ustunlari, «Индекс эффективности».",
   "Gap: mijozga javob (2–3 gap) — etalon filial, indeksi va qolganlarini nimaga qarab tenglashtirish."
  ]
 },
 "4.14-xodim": {
  "nom": "4.13 Qo'shimcha hisobotlar: savdo hisobotlari",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Потери продаж ni ochdim — faqat bitta dori chiqyapti. Holbuki bu oy kamida 5–6 dori javonda bo'lmagan. Rahbar qaysi dori ko'proq zarar qilganini so'rayapti.»",
  "vazifa": "Sababini toping va «Аптека №1» bo'yicha qo'ldan ketgan savdosi eng katta dorini aniqlang.",
  "top": [
   "1-rasm: to'g'rilangan filtr — «Товар» bo'sh.",
   "2-rasm: jadval — hamma dorilar, «Упущенные продажи, сум» ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — sabab va eng ko'p yo'qotilgan dori, summasi bilan."
  ]
 },
 "4.15-xodim": {
  "nom": "4.14 Qo'shimcha hisobotlar: «Аналитика склада»",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» mudirasi): «Ombor kecha Цитрамон yubordim deyapti. Bizda qoldiqda yo'q — omborchi adashyaptimi yoki dori yo'qoldimi?»",
  "vazifa": "Dori qayerda turganini toping: qaysi hujjat, qayerdan, qayerga va qancha.",
  "top": [
   "1-rasm: «Товары в пути по наименование» — Цитрамон qatori: «Количество», «Из филиала», «В филиал», «Док. номер».",
   "2-rasm: «Остатки по товарам» — Цитрамон, «В пути» ustuni.",
   "Gap: mijozga javob (2–3 gap) — dori qayerda va qoldiqqa qachon o'tadi."
  ]
 },
 "4.16-xodim": {
  "nom": "4.15 Qaysi savolga qaysi hisobot javob beradi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Rahbar Анальгин bo'yicha oy boshidagi qoldiq, sotuv va oy oxiridagi qoldiqni bitta qatorda so'radi. 8-hisobotni ochdim — partiyalarga bo'linib ketgan, qo'shib chiqolmayapman.»",
  "vazifa": "Анальгин bo'yicha bitta qatorda davr boshi, sotuv va oxirgi qoldiqni ko'rsating va oxirgi qoldiq to'g'riligini tekshiring.",
  "top": [
   "1-rasm: 9. «Материальный отчет по наименованию» — Анальгин bitta qatorda: «Сальдо на начало», «Розничная продажа», «Сальдо на конец».",
   "2-rasm: filtr — «Аптека №1», davr, tovar.",
   "Gap: mijozga javob (2–3 gap) — qaysi hisobot kerak va oxirgi qoldiq qanday hisoblanadi."
  ]
 },
 "5.2-xodim": {
  "nom": "5.1 Admin qismi va filiallar tuzilishi",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №3» mudirasi): «Kecha 10 qadoq Амоксициллин kirim qildik, kirim faollashgan. Bugun kassada qidirsak — yo'q. Kassani bir necha marta sinxronlab ko'rdik, foydasi yo'q.»",
  "vazifa": "Sababini toping va muammoni hal qiling: Амоксициллин «Аптека №3» kassasiga yetib borsin.",
  "top": [
   "1-rasm: «Склад поступления» dan «Аптека №3» ga ko'chirma — Амоксициллин 10 qadoq, hujjat faollashtirilgan.",
   "2-rasm: «Торговые точки» — «Аптека №3» qatori, «Дата синхронизации» ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va dori kassada qachon chiqadi."
  ]
 },
 "5.3-mijoz": {
  "nom": "5.2 Skladlar: yaratish va sozlash",
  "rol": "mijoz",
  "keys": "«Аптека №1» yonida ikkinchi ombor xonasi ochildi — muzlatgichdagi dorilar shu yerda saqlanadi. Dasturda esa hamma dori bitta omborda. Firmalar bu ombordan yuborilgan yuk xatida manzil va telefon so'raydi, mudira esa bu ombordan chiqadigan har ko'chirma tekshirilishini xohlaydi. Rekvizitlar: rasmiy nomi — «Shifo Farm» MChJ, manzil — Toshkent sh., Chilonzor tumani, 9-kvartal, 12-uy, telefon — +998 71 200-12-12, INN — 305 123 456.",
  "vazifa": "Dasturda «Ombor 2 — muzlatgich» omborini oching: yuk xatida rekvizitlar to'liq chiqsin, undan chiqadigan har ko'chirma tekshirilsin, qoldig'i kassadagi «Поиск по филиалам» da ko'rinsin.",
  "top": [
   "1-rasm: «Склад | Редактировать» — «Ombor 2 — muzlatgich»: rekvizitlar va «Требуется проверка исходящего перемещения» ko'rinsin.",
   "2-rasm: shu ombor lupasi oynasi — «Показать остатки в поиске по филиалам».",
   "Gap: bu ombor kelajakda kerak bo'lmay qolsa, nima qilasiz va nega?"
  ]
 },
 "5.3-xodim": {
  "nom": "5.2 Skladlar: yaratish va sozlash",
  "rol": "xodim",
  "keys": "Mijoz: «Yunusobod omborimizdan «Аптека №2» ga yuborilgan yuk xatida faqat ombor nomi va INN bor — firma manzil va telefon so'rayapti. Yana: kassada «Поиск по филиалам» da Регидрон faqat filiallarda chiqadi, ombordagi 15 qadoq ko'rinmaydi.» Ombor manzili — Toshkent sh., Yunusobod tumani, 4-mavze, 7-uy; telefon — +998 71 234-56-78.",
  "vazifa": "Ikkala muammoni hal qiling: yuk xatida ombor manzili va telefoni chiqsin, ombor qoldig'i kassadagi «Поиск по филиалам» da ko'rinsin.",
  "top": [
   "1-rasm: «Склад | Редактировать» — «Склад Юнусабад»: manzil va telefon kiritilgan.",
   "2-rasm: shu ombor lupasi — «Показать остатки в поиске по филиалам» yoqilgan.",
   "Gap: mijozga javob (2–3 gap) — ikkala sabab nima edi va endi nima o'zgaradi."
  ]
 },
 "5.4-mijoz": {
  "nom": "5.3 Savdo nuqtalari (torgovie tochki)",
  "rol": "mijoz",
  "keys": "«Аптека №3» yangi ochildi. Xaridorga dori shu filialda borligini aytdingiz — u manzilni so'radi, kassadagi «Поиск по филиалам» da esa manzil bo'sh. Ombordan kelgan ko'chirmalar filialda tekshirilmay qabul qilinyapti — kecha 2 qadoq kam kelgani sezilmay qoldi. Rekvizitlar: manzil — Toshkent sh., Mirzo Ulug'bek tumani, Buyuk Ipak yo'li ko'chasi, 25-uy; telefon — +998 71 268-00-03.",
  "vazifa": "«Аптека №3» ni sozlang: manzil va telefon kassadagi «Поиск по филиалам» da chiqsin, filialga kiruvchi har ko'chirma tekshirilsin.",
  "top": [
   "1-rasm: «Торговая точка | Редактировать» — «Аптека №3»: manzil, telefon va «Требуется проверка входящего перемещения» ko'rinsin.",
   "2-rasm: «Торговые точки» ro'yxati — «Аптека №3» qatori.",
   "Gap: bu sozlamalar filial kassasida qachon ishlay boshlaydi?"
  ]
 },
 "5.4-xodim": {
  "nom": "5.3 Savdo nuqtalari (torgovie tochki)",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» kassiri): «Xaridor so'ragan «Омепразол 20мг №30» bizda tugadi. «Поиск по филиалам» ni ochsam, «Аптека №2» umuman yo'q — u yerda bormi, bilolmayapman. Avval chiqardi. Xaridorga filial telefonini ham aytib bo'lmayapti.» «Аптека №2» telefoni — +998 71 268-00-02.",
  "vazifa": "Sababini toping va hal qiling: «Аптека №2» kassadagi «Поиск по филиалам» da qatnashsin va telefoni ko'rinsin.",
  "top": [
   "1-rasm: «Аптека №2» lupa oynasi — «Показать остатки в поиске по филиалам» yoqilgan.",
   "2-rasm: «Торговая точка | Редактировать» — «Аптека №2» telefoni kiritilgan.",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va kassada qachon ko'rinadi."
  ]
 },
 "5.5-mijoz": {
  "nom": "5.4 Foydalanuvchi yaratish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Bugun yangi farmatsevt Qodirova Sevara ishga chiqdi (telefon +998 90 111-22-33, GPP sertifikati 2027-yil 20-noyabrgacha). Mudira unga «kassir» loginini bermoqchi — shunda qaysi chekni kim urgani bilinmaydi. Farmatsevt Yusupov Bekzod (login farm2) esa kecha ishdan ketdi, uning logini hali ochiq.",
  "vazifa": "Sevara dasturga o'z logini bilan kirsin va GPP muddati dasturda tursin; Bekzod endi kira olmasin, lekin uning cheklari va hujjatlari tarixda qolsin.",
  "top": [
   "1-rasm: «Пользователи» — Sevara qatori: FIO, «Логин», telefon, «Срок действия сертификата GPP».",
   "2-rasm: «Пользователи», «Фильтр» da «Только активные» olingan — Bekzod nofaol holatda ko'rinadi.",
   "Gap: nega Bekzodni o'chirib tashlamadingiz?"
  ]
 },
 "5.5-xodim": {
  "nom": "5.4 Foydalanuvchi yaratish",
  "rol": "xodim",
  "keys": "Mijoz: «Farmatsevtimiz Bekzod 2 oy oldin ketgan edi, bugun qaytib ishga keldi. Ro'yxatda u umuman yo'q — yangi login ochaymi? GPP sertifikatini ham yangilatdi, endi 2027-yil 1-dekabrgacha.»",
  "vazifa": "Bekzod o'zining eski logini bilan yana ishlay olsin va GPP muddati dasturda yangilansin.",
  "top": [
   "1-rasm: «Пользователи» — Bekzod qatori faol, «Срок действия сертификата GPP» — 01.12.2027, «Кем изменен» ko'rinsin.",
   "Gap: mijozga javob (2–3 gap) — nega u ro'yxatda ko'rinmagan va nega yangi login ochish kerak emas."
  ]
 },
 "5.6-mijoz": {
  "nom": "5.5 Huquqlarni boshqarish",
  "rol": "mijoz",
  "keys": "Yangi farmatsevt Aliyeva Nodira (login farm3) «Аптека №2» da ishlaydi. Unga to'liq huquq berib qo'yilgan: kecha u faollashtirilgan kirimni o'chirib yubordi, ko'chirmalarda esa boshqa filiallar hujjatlarini ham ko'ryapti.",
  "vazifa": "Nodiraning huquqlarini to'g'rilang: u faqat «Аптека №2» hujjatlarini ko'rsin, kirim yarata olsin, lekin uni o'chira ham, orqaga qaytara ham olmasin.",
  "top": [
   "1-rasm: Nodiraning «Доступ | Редактировать» oynasi — faqat «Аптека №2» belgilangan.",
   "2-rasm: Nodiraning «Доступы» oynasi, «ADMIN» → «Поступление» ochiq.",
   "Gap: «Поступление» da qaysi ruxsatlarni oldingiz va ular nima qilar edi?"
  ]
 },
 "5.6-xodim": {
  "nom": "5.5 Huquqlarni boshqarish",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1»): «Ertalab kassirimiz Jasur kassaga kirdi, lekin smena ocholmayapti — navbatda xaridorlar turibdi. Kecha ham shunday bo'ldi, mudira o'z logini bilan ochib berdi.»",
  "vazifa": "Sababini toping va hal qiling: Jasur smenani o'zi ochib-yopa olsin.",
  "top": [
   "1-rasm: Jasurning «Доступы» oynasi, «KASSA» → «Смена» — «Открыть и закрыть смену» belgilangan.",
   "2-rasm: «Пользователи» → «Фильтр» da «Открыть и закрыть смену» bo'yicha natija — Jasur ro'yxatda.",
   "Gap: mijozga javob (2–3 gap) — sabab va Jasur kassada nima qilishi kerak."
  ]
 },
 "5.7-mijoz": {
  "nom": "5.6 Tovarlar bazasi va qadoq birliklari",
  "rol": "mijoz",
  "keys": "«Аптека №1». Xaridorlar «Ибупрофен 400мг №20» dan 3–5 donalab so'rayapti: blister qirqilib, qolgan qismida seriya ham, muddat ham qolmayapti. Mudira qaror qildi: faqat butun blister (10 dona) bilan sotiladi. Yana: shifokorlar «Азитромицин 250мг №6» yozyapti — bazada faqat «Азитромицин 500мг №3» bor, kirim qilib bo'lmayapti.",
  "vazifa": "Ибупрофен kassada faqat butun blister bilan (10, 20, 30 dona) sotilsin; «Азитромицин 250мг №6» dorixona bazasida paydo bo'lsin.",
  "top": [
   "1-rasm: «Товары» — Ибупрофен qatori, «Мин. кол-во для продажи» — 10.",
   "2-rasm: «Товары» — yangi «Азитромицин 250мг №6» qatori, «Oson ID» ko'rinsin.",
   "Gap: xaridor Ибупрофен'dan 15 dona so'rasa, kassa nima qiladi?"
  ]
 },
 "5.7-xodim": {
  "nom": "5.6 Tovarlar bazasi va qadoq birliklari",
  "rol": "xodim",
  "keys": "Mijoz: «Firmadan 20 qadoq Смекта keldi. Kirimda qidirsak — yo'q. «Товары» ro'yxatida ham topolmadik, lekin kassada eski partiyadan 12 qadoq qoldig'i turibdi. Dori bazadan o'chib ketdimi?»",
  "vazifa": "Sababini toping va hal qiling: Смекта yana kirimda chiqsin.",
  "top": [
   "1-rasm: «Товары» — Смекта qatori, yoqish-o'chirish tugmasi yoqilgan (faol).",
   "Gap: mijozga javob (2–3 gap) — nega kirimda chiqmadi, nega ro'yxatda ko'rinmadi va o'zgarish kassada qachon ishlaydi."
  ]
 },
 "5.8-mijoz": {
  "nom": "5.7 Spravochniklar: ishlab chiqaruvchi va guruhlar",
  "rol": "mijoz",
  "keys": "«Аптека №1». Kecha «Лоратадин 10мг №10» tugadi — farmatsevt xaridorga nima taklif qilishni bilmay, uni qaytarib yubordi; uning o'rnini «Цетиризин 10мг №10» bosadi. Yana: farmatsevtlar «Но-шпа 40мг №24» ni «Дротаверин 40мг (Но-шпа)» deb biladi va kassada shu nom bilan ko'rishni xohlaydi.",
  "vazifa": "Лоратадин tugaganda kassada o'rniga Цетиризин taklif qilinsin; Но-шпа kassada dorixonangizdagi nom bilan chiqsin.",
  "top": [
   "1-rasm: «Замена препаратов» — chapda Лоратадин tanlangan, o'ngda yuqorida Цетиризин.",
   "2-rasm: «Мои варианты наименований товаров» — Но-шпа qatori yangi nom bilan.",
   "Gap: ikkala o'zgarish kassada qachon ko'rinadi?"
  ]
 },
 "5.8-xodim": {
  "nom": "5.7 Spravochniklar: ishlab chiqaruvchi va guruhlar",
  "rol": "xodim",
  "keys": "Mijoz: «Firma har hafta Excel faktura yuboradi. Unda «Ибупрофен 200мг №50» ham, «Ибупрофен 400мг №20» ham bor. Har importda 200 mg lisi ham bizning 400 mg li Ибупрофен'ga tushyapti — qoldiq va narx buzilyapti. Bir marta qo'lda adashib bog'lagan edik.»",
  "vazifa": "Sababini toping va tuzating: keyingi importda «Ибупрофен 200мг №50» 400 mg li dori bilan bog'lanmasin.",
  "top": [
   "1-rasm: «Мои товары, привязанные к товарам в системе» — chapda «Ибупрофен 400мг №20», o'ngda «Вариант» ro'yxati (200 mg li nom yo'q).",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va keyingi importda nima o'zgaradi."
  ]
 },
 "5.9-mijoz": {
  "nom": "5.8 Umumiy sozlamalar",
  "rol": "mijoz",
  "keys": "Tarmoqda uchta filial. «Аптека №1» — markaziy, eng ko'p savdo shu yerda: taqsimlashda tovar avval unga, keyin «Аптека №2» ga, oxirida «Аптека №3» ga berilishi kerak. Hozir buni har distribusiya hujjatida qaytadan yozyapsiz. Yana: rahbar talab qildi — narxi maksimal referent narxdan oshgan dori kassada sotilmasin.",
  "vazifa": "Taqsimlash tartibini dasturga bir marta yozing va referent narxdan qimmat sotishni taqiqlang.",
  "top": [
   "1-rasm: «Настройки распределения» — «Приоритет»: «Аптека №1» — 1, «Аптека №2» — 2, «Аптека №3» — 3.",
   "2-rasm: «Запрет продаж выше референтной цены» — tanlangan «Тип цены».",
   "Gap: dorining referent narxi 89 000–101 000 so'm. Kassada 92 000 va 105 000 so'mlik narx bilan sotiladimi?"
  ]
 },
 "5.9-xodim": {
  "nom": "5.8 Umumiy sozlamalar",
  "rol": "xodim",
  "keys": "Mijoz: «Farmatsevtlarimiz shikoyat qilyapti: kassada dori tanlashi bilan analoglar oynasi yopilib qoladi, keyingi xaridorga analog taklif qilish uchun uni har safar qayta ochishadi. Oyna doim ochiq tursin.»",
  "vazifa": "Sozlamani toping va to'g'rilang: kassada analoglar oynasi doim ochiq tursin va dori tanlangach yopilmasin.",
  "top": [
   "1-rasm: «Касса — Настройки окна аналогов» — «Окно аналога всегда открыто» va «Не закрывать» yoqilgan.",
   "Gap: mijozga javob (2–3 gap) — nima o'zgartirildi va kassada qachon ishlaydi."
  ]
 },
 "5.10-mijoz": {
  "nom": "5.9 Qo'shimcha funksiyalar",
  "rol": "mijoz",
  "keys": "«Аптека №1». Distribyutor bilan kelishuv: «Смекта пак. №10» vitrinada doim kamida 5 dona tursin — kecha 3 tasi qolgani sezilmay qoldi. Yana: omborda «Аквадетрим капли 10мл» ko'p turibdi — dekabr oxirigacha (01.12–31.12.2026) har sotuvdan farmatsevtga narxning 5 % i ball bo'lib yozilsin.",
  "vazifa": "Ikkala kelishuvni dasturga yozing: vitrina miqdori kassada ko'rinsin, farmatsevt Аквадетрим sotganda ball olsin.",
  "top": [
   "1-rasm: «Выкладка» ro'yxati — Смекта, «Аптека №1», «Кол-во» 5.",
   "2-rasm: «Система баллов», «Активные» yorlig'i — Аквадетрим, «Процент» 5, muddat 01.12–31.12.2026.",
   "Gap: Аквадетрим 60 000 so'mga sotilsa, farmatsevtga necha ball yoziladi va u ballarini qayerda ko'radi?"
  ]
 },
 "5.10-xodim": {
  "nom": "5.9 Qo'shimcha funksiyalar",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №1» mudirasi): «Dekabr uchun farmatsevtlarga Магне B6 sotuviga 3 % ball qo'ygan edik. Kassada qatori binafsha emas, farmatsevtlar «Система баллов» da ball ko'rmayapti.»",
  "vazifa": "Sababini toping va hal qiling: dekabr davomida «Аптека №1» da Магне B6 sotilganda farmatsevtga 3 % ball yozilsin.",
  "top": [
   "1-rasm: «Система баллов», «Активные» — Магне B6: filial «Аптека №1» (yoki bo'sh), «Процент» 3, 01.12–31.12.2026.",
   "Gap: mijozga javob (2–3 gap) — ikkala xato nima edi va kassada qachon binafsha bo'ladi."
  ]
 },
 "5.11-mijoz": {
  "nom": "5.10 Motivatsiya: dorixona uchun plan",
  "rol": "mijoz",
  "keys": "Rahbar: «Dekabrdan «Аптека №2» ga oylik plan qo'yamiz: 150 mln so'm savdo, bajarilsa — 3 mln so'm bonus. Bonus shunday to'lanadi: 80–94,99 % — yarmi, 95–99,95 % — 75 %, 99,96–120 % — to'liq.» Hozir plan qog'ozda, oy davomida qancha bajarilgani noma'lum.",
  "vazifa": "Planni dasturga qo'ying va bonus jadvalini yarating — hisobot uni o'zi tanlasin.",
  "top": [
   "1-rasm: «План» → «Аптеки» jadvali — «Аптека №2»: plan, bonus, «Бонус %», oy.",
   "2-rasm: «Градация» — yangi gradatsiya («По умолчанию» belgisi bilan) va uning 3 elementi.",
   "Gap: oy o'rtasida «Прогноз выполнения» 97 % bo'lsa, filialga qancha bonus to'lanadi?"
  ]
 },
 "5.11-xodim": {
  "nom": "5.10 Motivatsiya: dorixona uchun plan",
  "rol": "xodim",
  "keys": "Mijoz: «Hisobotni har ochganimda gradatsiya «Sinov» bo'lib turadi va «Аптека №2» ga 97 % uchun to'liq bonus chiqadi. Bizning kelishuv — «Asosiy» jadval, uni har safar qo'lda almashtiryapman. Bir marta to'g'rilab bo'lmaydimi?»",
  "vazifa": "Sababini toping va to'g'rilang: hisobot har ochilganda «Asosiy» gradatsiya o'zi tanlansin.",
  "top": [
   "1-rasm: «Градация» ro'yxati — «Asosiy» da «По умолчанию».",
   "2-rasm: «Отчет выполнения плана по аптекам» — filtrda «Asosiy» o'zi turibdi, «Аптека №2» qatori.",
   "Gap: mijozga javob (2–3 gap) — sabab nima edi va 97 % da filialga qancha bonus to'lanadi."
  ]
 },
 "5.12-mijoz": {
  "nom": "5.11 Motivatsiya: xodimlar uchun plan",
  "rol": "mijoz",
  "keys": "«Аптека №1» ning dekabr plani 100 mln, bonus 2 mln. Farmatsevtlar so'rayapti: «Menga qanchasi tegadi?» Mudira kelishdi: Toshmatova Malika — plan 40 mln, bonus 800 ming; Yusupov Bekzod — 35 mln, 700 ming; Aliyeva Nodira — 25 mln, 500 ming. Hammaning okladi — 4 mln.",
  "vazifa": "Filial planini xodimlarga bo'ling: har farmatsevtning plani va bonusi dasturda tursin, butun plan taqsimlansin.",
  "top": [
   "1-rasm: «Сотрудники аптеки» jadvali — 3 xodim: oklad, plan, «План продаж (% от общего)», bonus va pastdagi jami qator.",
   "Gap: Malikaning prognozi 98 % (gradatsiya: 95–99,95 % → 75 %). Uning «Итого к выплате» si qancha bo'ladi?"
  ]
 },
 "5.12-xodim": {
  "nom": "5.11 Motivatsiya: xodimlar uchun plan",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2»): «Bekzod oy boshidan to'liq stavkaga o'tdi — uning plani 60 mln, bonusi 1,2 mln bo'lishi kerak edi, adashib 40 mln yozib qo'yibmiz. Endi jami 80 % chiqyapti, 20 mln plan hech kimga bo'linmagan.»",
  "vazifa": "Bekzodning planini to'g'rilang — filial plani to'liq taqsimlansin.",
  "top": [
   "1-rasm: «Сотрудник» yorlig'i — Bekzod qatori: 60 000 000, 60 %, bonus 1 200 000.",
   "2-rasm: «Сотрудники аптеки» jadvali — jami 100 000 000 (100 %), bonus 2 000 000.",
   "Gap: mijozga javob (2–3 gap) — nima o'zgartirildi va xodim planini keyin qayerdan tuzatish mumkin."
  ]
 },
 "5.13-xodim": {
  "nom": "5.12 Cheklar bo'limi va kassa nazorati",
  "rol": "xodim",
  "keys": "Mijoz («Аптека №2» mudirasi): «Xaridor 12-dekabr kechqurun 85 000 so'mlik dori oldi, chek olmadim deyapti. Kassir Jasur urganman deydi, lekin kassadagi cheklar tarixida bu chek yo'q. Kim haq?»",
  "vazifa": "Chekni toping: u urilganmi, kim, qachon, qaysi smenada urgan va hozir qanday holatda.",
  "top": [
   "1-rasm: «Чеки» — filtr «Только удаленные чеки», 12.12.2026: 85 000 so'mlik chek qatori («Кем создан», «Дата», «Смена» ko'rinsin).",
   "2-rasm: o'sha chek tanlangan — pastda «В документе» tarkibi.",
   "Gap: mijozga javob (2–3 gap) — chek urilganmi, kim va qachon, hozir qanday holatda va buni o'zi qayerdan ko'radi."
  ]
 },
 "2.2-mijoz": {
  "nom": "2.1 Bosh sahifa: kunlik ko'rsatkichlar",
  "rol": "mijoz",
  "keys": "«Аптека №1». Egasi kechqurun yozdi: «Bugun filialimiz qanday ishladi? Nechta chek urildi, o'rtacha chek qancha?» Bosh sahifa esa hozir butun tarmoqning oylik ko'rsatkichini ko'rsatyapti.",
  "vazifa": "Bosh sahifadan «Аптека №1» ning bugungi cheklar sonini va o'rtacha chekini toping.",
  "top": [
   "Exode'dagi savolga: cheklar soni va o'rtacha chek (so'm)."
  ]
 },
 "3.9-mijoz": {
  "nom": "3.8 Min-Maks nima va qanday hisoblanadi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Лозартан tez-tez tugab qoladi. Mudira min-maksni dastur hisoblagan «Спрос» bo'yicha qo'ymoqchi: min — «Спрос» ning yarmi, maks — «Спрос».",
  "vazifa": "«Мин. / Макс. остаток» oynasidan Лозартаннинг «Спрос» i va qoldig'ini toping. Shunday min-maks qo'yilsa, hozir nechta qadoq buyurtma qilish kerakligini hisoblang.",
  "top": [
   "Exode'dagi savolga: Лозартан «Спрос» i va buyurtma soni (qadoq)."
  ]
 },
 "3.11-mijoz": {
  "nom": "3.10 Ehtiyoj (potrebnost) formulasi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Амлодипинга min 5, maks 15 qo'yilgan, qoldiq 3 qadoq. Mudira dastur hisobiga ishonishdan oldin uni tekshirmoqchi: ehtiyoj hisobotida Амлодипин uchun juda kichik son chiqyapti.",
  "vazifa": "«Потребность» hisobotida Амлодипин ehtiyoji min-maks bo'yicha hisoblanadigan qiling va natijani qo'lda tekshiring.",
  "top": [
   "Exode'dagi savolga: Амлодипин ehtiyoji (qadoq)."
  ]
 },
 "3.12-mijoz": {
  "nom": "3.11 Ehtiyojni hisobotdan o'qish",
  "rol": "mijoz",
  "keys": "«Аптека №1». Buyurtma kuni. Ehtiyoj hisoboti 500 qator chiqaryapti — yarmida ehtiyoj 0. Анальгинга 15 qadoq ehtiyoj chiqyapti, «Склад хранения» da esa 20 qadoq Анальгин yotibdi.",
  "vazifa": "Ehtiyoj hisobotini buyurtma uchun sozlang: ombordagi qoldiq hisobga olinsin, ro'yxatda faqat ehtiyoji bor dorilar qolsin.",
  "top": [
   "Vazifani bajarib, «Vazifani topshirish» ni bosing.",
   "«Tasdiqlandi» chiqsa — berilgan kodni Exode'dagi savolga yozing."
  ]
 },
 "4.2-mijoz": {
  "nom": "4.1 Hisobotlar bo'limi qanday tuzilgan",
  "rol": "mijoz",
  "keys": "Rahbar so'radi: «Faqat «Аптека №1» ning joriy qoldig'ini Excel'da yuboring — omborlarniki kerak emas.»",
  "vazifa": "«Текущие остатки» hisobotida faqat «Аптека №1» qoldig'ini chiqaring — Excel'ga eksport qilishga tayyor bo'lsin.",
  "top": [
   "Vazifani bajarib, «Vazifani topshirish» ni bosing.",
   "«Tasdiqlandi» chiqsa — berilgan kodni Exode'dagi savolga yozing."
  ]
 },
 "4.3-mijoz": {
  "nom": "4.2 Joriy qoldiq hisoboti",
  "rol": "mijoz",
  "keys": "Soliq qo'mitasi e'loni: 2026-yil 11-dekabrdan majburiy markirovkalanadigan mahsulotlarning 84 ta umumiy MXIK kodi nofaol bo'ladi. Rahbar: «Bizda oxiri olti nol (000000) bilan tugaydigan umumiy kodli tovar nechta?»",
  "vazifa": "«Аптека №1» qoldig'ida umumiy MXIK kodli (oxiri 000000) tovarlar sonini toping.",
  "top": [
   "Exode'dagi savolga: tovarlar soni."
  ]
 },
 "4.4-mijoz": {
  "nom": "4.3 Savdo hisobotlari",
  "rol": "mijoz",
  "keys": "Ertalab rahbar kechagi (11-dekabr) savdoni so'radi: jami va naqd pul. Odatda buni kassirlarning cheklaridan qo'lda qo'shasiz — 20 daqiqa ketadi va xato chiqadi.",
  "vazifa": "«Аптека №1» ning 11-dekabrdagi jami chakana savdosini va naqd tushumini hisobotdan toping.",
  "top": [
   "Exode'dagi savolga: jami chakana savdo va naqd (so'm)."
  ]
 },
 "4.5-mijoz": {
  "nom": "4.4 Foyda va marja hisoboti",
  "rol": "mijoz",
  "keys": "Rahbar ishonadi: «Eng ko'p sotiladigan dorimiz — eng foydalisi ham.» Shunga qarab keyingi oy buyurtmani ko'paytirmoqchi. Buni raqam bilan tekshirish kerak.",
  "vazifa": "Noyabr oyi bo'yicha «Аптека №1» da eng ko'p foyda (ustama, so'mda) keltirgan dorini toping.",
  "top": [
   "Exode'dagi savolga: shu dorining noyabrdagi ustamasi (so'm)."
  ]
 },
 "4.6-mijoz": {
  "nom": "4.5 ABC va XYZ tahlili",
  "rol": "mijoz",
  "keys": "Foydaning asosiy qismini beradigan dorilar vaqti-vaqti bilan tugab qolyapti, lekin qaysilari ekani aniq emas — javondagi hamma dori bir xil kuzatiladi.",
  "vazifa": "ABCDE-XYZ hisobotidan (standart chegaralar bilan) A guruhiga kirgan dorilar sonini toping.",
  "top": [
   "Exode'dagi savolga: A guruhidagi dorilar soni."
  ]
 },
 "4.7-mijoz": {
  "nom": "4.6 Pul oqimi hisoboti",
  "rol": "mijoz",
  "keys": "«Аптека №1». Hafta oxirida kassadagi pul hisobdagidan kam chiqdi. Kassirlar «kimdir kuryerga yoki xo'jalik uchun bergan bo'lsa kerak» deyishyapti, lekin hech kim aniq eslamaydi.",
  "vazifa": "7–12-dekabr kunlari «Аптека №1» kassasidan chiqqan pullarni toping: nechta yozuv va jami qancha.",
  "top": [
   "Exode'dagi savolga: yozuvlar soni va jami summa (so'm)."
  ]
 },
 "4.8-mijoz": {
  "nom": "4.7 Minimal qoldiq va ehtiyoj hisoboti",
  "rol": "mijoz",
  "keys": "«Аптека №1». Kassirlar tez-tez «bu dori yo'q» deyapti, holbuki minimal va maksimal qoldiq qo'yilgan. Bugun buyurtma berish kerak.",
  "vazifa": "Minimaldan tushgan dorini toping: unga nechta qadoq buyurtma kerak va uning matritsa servis darajasi (%) qancha.",
  "top": [
   "Exode'dagi savolga: buyurtma soni (qadoq) va servis darajasi (%)."
  ]
 },
 "4.9-mijoz": {
  "nom": "4.8 Markirovka bo'yicha hisobotlar",
  "rol": "mijoz",
  "keys": "Markirovka tekshiruvi kelishi mumkin: markirovkali tovarni xato sotish — katta jarima. Rahbar: «Oxirgi 3 oyda «Аптека №1» da markirovkada xato bormi? Bo'lsa — qaysi chekda?»",
  "vazifa": "Oxirgi 3 oyda «Аптека №1» da muammoli markirovka kodi bilan qilingan sotuvni toping.",
  "top": [
   "Exode'dagi savolga: chek raqami."
  ]
 },
 "4.11-mijoz": {
  "nom": "4.10 Muddat va likvid bo'lmagan qoldiq",
  "rol": "mijoz",
  "keys": "«Аптека №1». Javonda oylab sotilmay turgan dorilar bor — pul «muzlab» turibdi. Rahbar: «Qaysi dorilar 90 kundan beri sotilmayapti?»",
  "vazifa": "«Аптека №1» da 90 kundan ortiq sotilmagan dorilar sonini toping.",
  "top": [
   "Exode'dagi savolga: dorilar soni."
  ]
 },
 "4.12-mijoz": {
  "nom": "4.11 Xodimlar samaradorligi",
  "rol": "mijoz",
  "keys": "«Аптека №1». Ikki farmatsevt — farm1 va farm2 orasida tortishuv: har biri «men ko'proq sotaman» deydi. Rahbar oylik mukofotni taxmin bilan emas, raqam bilan bermoqchi.",
  "vazifa": "Oxirgi 30 kun bo'yicha farm1 va farm2 ning «Аптека №1» dagi cheklar sonini toping.",
  "top": [
   "Exode'dagi savolga: farm1 cheklari soni va farm2 cheklari soni."
  ]
 },
 "4.13-mijoz": {
  "nom": "4.12 Dorixonalarni ko'rsatkichlar bo'yicha solishtirish",
  "rol": "mijoz",
  "keys": "Rahbar filialni faqat savdo summasiga qarab baholaydi: «Savdo o'smoqda — demak hammasi yaxshi.» Lekin ustama, aylanish, muzlagan qoldiq ham bor — ularni bitta ko'rsatkich jamlaydi.",
  "vazifa": "Noyabr oyi bo'yicha «Аптека №1» ning «Индекс эффективности» ini toping.",
  "top": [
   "Exode'dagi savolga: «Индекс эффективности»."
  ]
 },
 "4.14-mijoz": {
  "nom": "4.13 Qo'shimcha hisobotlar: savdo hisobotlari",
  "rol": "mijoz",
  "keys": "«Аптека №1». Dekabrda ba'zi dorilar bir necha kun javonda bo'lmadi. Rahbar: «Qaysi dori yo'qligi bizga eng qimmatga tushdi? Ta'minotni shunga qarab qayta ko'ramiz.»",
  "vazifa": "Dekabr bo'yicha «Аптека №1» da yo'qligi eng ko'p savdoni (so'mda) olib ketgan dorini toping.",
  "top": [
   "Exode'dagi savolga: shu dori bo'yicha qo'ldan ketgan savdo (so'm)."
  ]
 },
 "4.15-mijoz": {
  "nom": "4.14 Qo'shimcha hisobotlar: «Аналитика склада»",
  "rol": "mijoz",
  "keys": "«Аптека №1» mudirasi: «Ombor kecha Цитрамон yubordim deyapti. Bizda qoldiqda yo'q — omborchi adashyaptimi yoki dori yo'qoldimi?»",
  "vazifa": "Цитрамон qayerda turganini toping: qaysi ombordan, qaysi filialga va nechta qadoq.",
  "top": [
   "Exode'dagi savolga: yo'ldagi Цитрамон soni (qadoq)."
  ]
 },
 "4.16-mijoz": {
  "nom": "4.15 Qaysi savolga qaysi hisobot javob beradi",
  "rol": "mijoz",
  "keys": "Ertalabki yig'ilishda rahbar so'radi: «10-dekabr kuni butun tarmoq xarajatlardan keyin qancha foyda qildi?» Javob 10 daqiqada kerak.",
  "vazifa": "Mos hisobotni tanlang va 10-dekabr kuni butun tarmoqning xarajatlardan keyingi foydasini toping.",
  "top": [
   "Exode'dagi savolga: foyda (so'm; zarar bo'lsa — minus bilan)."
  ]
 },
 "5.2-mijoz": {
  "nom": "5.1 Admin qismi va filiallar tuzilishi",
  "rol": "mijoz",
  "keys": "«Аптека №3» mudirasi: «Kecha 10 qadoq Амоксициллин kirim qildik, kirim faollashgan. Bugun kassada qidirsak — yo'q. Kassani bir necha marta sinxronlab ko'rdik, foydasi yo'q.»",
  "vazifa": "Dori qayerda qolganini toping va muammoni hal qiling: Амоксициллин «Аптека №3» kassasiga yetib borsin.",
  "top": [
   "Vazifani bajarib, «Vazifani topshirish» ni bosing.",
   "«Tasdiqlandi» chiqsa — berilgan kodni Exode'dagi savolga yozing."
  ]
 },
 "5.13-mijoz": {
  "nom": "5.12 Cheklar bo'limi va kassa nazorati",
  "rol": "mijoz",
  "keys": "«Аптека №2». Xaridor 12-dekabr kechqurun 85 000 so'mlik dori oldi va «chek olmadim» deyapti. Kassir «urdim» deydi, lekin kassadagi cheklar tarixida bu chek yo'q.",
  "vazifa": "Admin'da shu chekni toping: u urilganmi va hozir qanday holatda.",
  "top": [
   "Exode'dagi savolga: chek raqami."
  ]
 }
};
