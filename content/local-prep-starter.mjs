// Original FocusED practice, authored for a small starter library.
// Official links establish the exam context; none of the exercises are past-paper copies.
export const LOCAL_PREP_NAMESPACE = 'focused-local-prep-v1';
export const LOCAL_PREP_SCOPE = {
    version: 1,
    checkedOn: '2026-10-12',
    author: 'FocusED',
    coverage: 'Starter practice only: DTM/BMB mathematics; Presidential mathematics, English and thinking skills. This is not a complete syllabus or an official exam paper.',
    languages: ['uz', 'en'],
    officialSources: [
        { key: 'bmb-admission', title: 'BMB: Qabul-2026 (2026/27)', url: 'https://uzbmb.uz/page/qabul2026_2027', verifiedBy: 'Official page indexed with the 2026/27 admission resources; direct fetching can be temporarily unavailable.' },
        { key: 'piima-admission', title: 'PIIMA: Prezident maktablariga qabul qilish tartibi', url: 'https://ariza.piima.uz/admission?type=president' },
        { key: 'piima-specifications', title: 'PIIMA: 2026/27 imtihon materiallari spetsifikatsiyasi', url: 'https://ariza.piima.uz/imtihon-materiallari-spetsifikatsiyasi' },
        { key: 'ministry-announcement', title: 'Vazirlik/Agentlik: qabul-2026 spetsifikatsiyalari', url: 'https://gov.uz/oz/ima/news/view/159907' },
        { key: 'presidential-mathematics', title: '2026/27 qabul sahifasidagi Presidential Mathematics Specification (PDF)', url: 'https://api-portal.gov.uz/uploads/152/2026/04/30/1a757c52-43ab-0b21-fbb8-3bba295e3453_media_.pdf' },
        { key: 'presidential-english', title: '2026/27 qabul sahifasidagi Presidential English Specification (PDF)', url: 'https://api-portal.gov.uz/uploads/152/2026/04/30/e62b3d92-b72c-4839-1a1d-0a51b458482f_media_.pdf' },
        { key: 'presidential-thinking', title: '2026/27 qabul sahifasidagi Presidential Thinking Skills Specification (PDF)', url: 'https://api-portal.gov.uz/uploads/152/2026/04/30/fb201eb4-cae1-fc4a-e52b-34461b67443c_media_.pdf' },
    ],
};

const starterNotice = `FocusED boshlang‘ich mashqlari / Starter practice
Bu konspekt va mashqlar FocusED uchun mustaqil tuzilgan. Ular rasmiy imtihon savollaridan ko‘chirilmagan va to‘liq dastur qamrovini va’da qilmaydi. Joriy qabul talablari uchun yonidagi rasmiy manbani tekshiring.
Mashq tartibi: konspektni o‘qing, 4 savolni javobni ochmasdan yeching, keyin izoh bilan tekshiring va 3 kartochkani takrorlang.`;

export const LOCAL_PREP_SUBJECTS = [
    { key: 'dtm-mathematics', examType: 'DTM', name: 'Matematika — boshlang‘ich mashqlar (DTM/BMB)' },
    { key: 'presidential-mathematics', examType: 'Presidential', name: 'Matematika — boshlang‘ich mashqlar' },
    { key: 'presidential-english', examType: 'Presidential', name: 'English — starter practice / Ingliz tili' },
    { key: 'presidential-thinking', examType: 'Presidential', name: 'Fikrlash ko‘nikmalari — boshlang‘ich mashqlar' },
];

export const LOCAL_PREP_UNITS = [
    {
        key: 'dtm-numbers', subject: 'dtm-mathematics', name: '1. Sonlar, kasrlar, nisbat va foiz', source: 'bmb-admission',
        notes: `Maqsad: kasr, nisbat va foizni bitta masala ichida to‘g‘ri qo‘llash.
Amallar tartibi: avval qavs, keyin daraja, ko‘paytirish/bo‘lish, oxirida qo‘shish/ayirish. Bir xil darajadagi amallar chapdan o‘ngga bajariladi. Masalan, 18 ÷ 3 × 2 = 12.
Kasrlarni qo‘shishda umumiy maxraj topiladi; surat bilan maxrajni alohida qo‘shish mumkin emas. 2/3 + 1/4 = 8/12 + 3/12 = 11/12. Kasrlarni bo‘lishda ikkinchi kasrning teskarisiga ko‘paytiriladi: (3/5) ÷ (9/10) = (3/5) × (10/9) = 2/3.
p% = p/100. Miqdorning p foizi: miqdor × p/100. 240 ning 15 foizi 36. Ketma-ket foiz o‘zgarishlari boshlang‘ich qiymatga emas, yangi qiymatga qo‘llanadi: 100 avval 20% oshib, keyin 20% kamayganda 96 bo‘ladi.
a:b nisbatda umumiy miqdor a+b qismga bo‘linadi. 84 ni 3:4 nisbatda bo‘lsak, bir qism 12, qismlar 36 va 48.
Tekshirish: javobning taxminiy kattaligini va o‘lchov birligini tekshiring. Chegirmadan keyingi narx asl narxdan kichik bo‘lishi kerak. Teskari foiz masalasida oxirgi narxni qolgan ulushga bo‘ling: 20% chegirmadan keyingi 80 ming so‘m uchun dastlabki narx 80/0,8 = 100 ming so‘m.`,
        questions: [
            ['Hisoblang: 3/4 + 5/6.', '19/12 yoki 1 7/12. Umumiy maxraj 12: 9/12 + 10/12 = 19/12.'],
            ['250 000 so‘mlik sumka 12% chegirma bilan sotildi. Yangi narx qancha?', '220 000 so‘m. Chegirma 250 000 × 0,12 = 30 000; yangi narx 250 000 − 30 000.'],
            ['96 ta daftar 5:3 nisbatda ikki guruhga berildi. Har bir guruh nechta daftar oladi?', '60 va 36 ta. Jami 8 qism, bir qism 96/8 = 12.'],
            ['Narx 10% oshdi, keyin yangi narx 10% kamaydi. Yakuniy narx dastlabki narxning necha foizi?', '99%. Dastlabki narxni 100 deb olsak: 100 × 1,10 × 0,90 = 99.'],
        ],
        cards: [
            ['Kasrlar qo‘shilganda maxrajlar ham qo‘shiladimi?', 'Yo‘q. Avval umumiy maxraj topiladi, keyin suratlar qo‘shiladi.'],
            ['a:b nisbatda birinchi ulush umumiy miqdorning qaysi qismi?', 'a/(a+b). Ikkinchi ulush b/(a+b).'],
            ['p% chegirmadan keyingi qiymat formulasi?', 'Yangi qiymat = eski qiymat × (1 − p/100).'],
        ],
    },
    {
        key: 'dtm-algebra', subject: 'dtm-mathematics', name: '2. Tenglamalar, ifodalar va funksiyalar', source: 'bmb-admission',
        notes: `Maqsad: tenglamani bosqichma-bosqich yechish va funksiyaga qiymat qo‘yish.
Tenglamaning ikkala tomoniga bir xil amal qo‘llansa tenglik saqlanadi. 4x − 7 = 13 uchun ikkala tomonga 7 qo‘shamiz, so‘ng 4 ga bo‘lamiz: x = 5. Javobni boshlang‘ich tenglamaga qayta qo‘yib tekshiring.
Qavsni ochishda tashqaridagi son har bir hadga ko‘payadi: 3(x − 2) = 3x − 6. Bir xil hadlar qo‘shiladi: 2x + 5x − 3 = 7x − 3. Manfiy ishorali qavsda har bir hadning ishorasini tekshiring.
Kvadrat tenglamaning sodda holati ko‘paytuvchilarga ajratish bilan yechiladi. x² − 5x + 6 = (x − 2)(x − 3), shuning uchun ildizlar 2 va 3. Bu birlik to‘liq kvadrat tenglamalar kursi emas; boshqa usullar keyingi mavzularda o‘rganiladi.
f(x) yozuvi x ga bog‘liq qiymatni bildiradi. f(x) = 2x + 1 bo‘lsa, f(−3) = −5. Chiziqli funksiya y = mx + b da m bir qadamdagi o‘zgarishni, b esa x = 0 bo‘lgandagi qiymatni ko‘rsatadi.
Tengsizlikni manfiy songa ko‘paytirish yoki bo‘lishda belgi almashadi: −2x > 6 dan x < −3. Kasr ifodadagi maxraj nol bo‘lmasligi kerak. Ifodani qisqartirishdan oldin taqiqlangan qiymatlarni yozing.
Xatolarni kamaytirish: har qatorda faqat bitta o‘zgarish qiling; oxirida ildiz yoki qiymatni tekshiring.`,
        questions: [
            ['Tenglamani yeching: 3(2x − 1) = 21.', 'x = 4. 6x − 3 = 21, 6x = 24, x = 4. Tekshirish: 3(8 − 1) = 21.'],
            ['f(x) = 2x² − 3 bo‘lsa, f(−2) ni toping.', '5. (−2)² = 4, shuning uchun 2 × 4 − 3 = 5.'],
            ['Tengsizlikni yeching: −4x ≥ 12.', 'x ≤ −3. Manfiy −4 ga bo‘lganda tengsizlik belgisi almashadi.'],
            ['x² − 7x + 12 = 0 tenglamaning ikkala ildizini toping.', 'x = 3 yoki x = 4. (x − 3)(x − 4) = 0.'],
        ],
        cards: [
            ['Manfiy songa bo‘lganda tengsizlik belgisi nima bo‘ladi?', 'Teskari yo‘nalishga almashadi: > o‘rniga <, ≥ o‘rniga ≤.'],
            ['y = mx + b da b nimani bildiradi?', 'x = 0 bo‘lgandagi y qiymati; grafikning y o‘qi bilan kesishish nuqtasi.'],
            ['Tenglama ildizini qanday tekshiramiz?', 'Topilgan qiymatni boshlang‘ich tenglamaga qo‘yib, ikki tomon tengligini tekshiramiz.'],
        ],
    },
    {
        key: 'dtm-geometry', subject: 'dtm-mathematics', name: '3. Geometriya va o‘lchov birliklari', source: 'bmb-admission',
        notes: `Maqsad: shaklning perimetri va yuzini ajratish, o‘lchovlarni bir xil birlikka keltirish.
Perimetr tashqi chegara uzunligi; yuza ichki qism o‘lchami. To‘g‘ri to‘rtburchak uchun P = 2(a+b), S = ab. Uchburchak uchun S = asos × shu asosga perpendikulyar balandlik / 2. Yon tomon har doim balandlik bo‘lavermaydi.
Uchburchakning ichki burchaklari yig‘indisi 180°. Teng yonli uchburchakda asosdagi burchaklar teng. To‘g‘ri burchakli uchburchakda katetlar a,b va gipotenuza c uchun a²+b²=c². Gipotenuza to‘g‘ri burchak qarshisida joylashadi; bu formula ixtiyoriy uchburchakka qo‘llanmaydi.
Aylana uzunligi 2πr, doira yuzi πr². Diametr d = 2r. Agar javob π orqali so‘ralsa, taxminiy o‘nli qiymatga aylantirmang.
1 m = 100 cm, ammo 1 m² = 10 000 cm². Yuza birligini almashtirishda uzunlik koeffitsiyenti kvadratga ko‘tariladi. 2,5 m² = 25 000 cm².
Masalada chizma masshtabga mos bo‘lishi shart emas. Berilgan sonlar va matematik xossalarga tayaning. Birikkan shakllarda yuzalarni qo‘shish mumkin, lekin perimetrda ichki tutash chegara sanalmaydi.
Tekshirish odati: javob yoniga cm, cm² yoki cm³ ni yozing; 3–4–5 uchburchak gipotenuzasi 5 ekanini tekshirish uchun 9+16=25 dan foydalaning.`,
        questions: [
            ['To‘g‘ri to‘rtburchakning tomonlari 7 cm va 12 cm. Perimetri va yuzini toping.', 'P = 38 cm; S = 84 cm². P = 2(7+12), S = 7×12.'],
            ['To‘g‘ri burchakli uchburchakning katetlari 6 cm va 8 cm. Gipotenuzasi qancha?', '10 cm. c² = 6²+8² = 100, c = 10.'],
            ['Radiusi 3 cm bo‘lgan doira yuzini π orqali ifodalang.', '9π cm². S = πr² = π×3².'],
            ['0,8 m² necha cm² ga teng?', '8 000 cm². 1 m² = 100² = 10 000 cm², 0,8×10 000 = 8 000.'],
        ],
        cards: [
            ['Uchburchak yuzini topish formulasi?', 'S = asos × shu asosga perpendikulyar balandlik / 2.'],
            ['Pifagor teoremasi qaysi uchburchak uchun?', 'Faqat to‘g‘ri burchakli uchburchak uchun: a²+b²=c²; c gipotenuza.'],
            ['1 m² necha cm²?', '10 000 cm². Uzunlik koeffitsiyenti 100, yuza koeffitsiyenti 100².'],
        ],
    },
    {
        key: 'presidential-numbers', subject: 'presidential-mathematics', name: '1. Sonlar va kasrlar bilan ishlash', source: 'presidential-mathematics',
        notes: `Maqsad: katta sonlar, amallar tartibi va sodda kasrlardan foydalangan holda masala yechish.
Sonning qiymati raqamning o‘rniga bog‘liq: 4 582 da 5 yuzlikni, ya’ni 500 ni bildiradi. Sonlarni taqqoslashda eng chapdagi turli raqamdan boshlang.
Qavs ichidagi amal birinchi bajariladi. Ko‘paytirish va bo‘lish qo‘shish va ayirishdan oldin keladi. 7 + 4×3 = 19, (7+4)×3 = 33. Hisobni tezlashtirish uchun sonlarni ajratish mumkin: 18×5 = (20−2)×5 = 90.
Kasr butunning teng qismlaridan nechta olinganini bildiradi. Maxraj 4 bo‘lsa, butun to‘rtta teng qismga ajratiladi. 3/4 ni 1/2 bilan taqqoslash uchun 1/2 = 2/4 deb yozish mumkin.
Miqdorning kasrini topish: 36 ning 2/3 qismi uchun 36 ni 3 ga bo‘lib, 2 ga ko‘paytiramiz; natija 24. Aralash son va oddiy kasr bir xil miqdorni turlicha ifodalaydi: 1 1/2 = 3/2.
Qoldiqli bo‘lishda natijani tekshiring: bo‘linuvchi = bo‘luvchi × butun bo‘linma + qoldiq. Qoldiq bo‘luvchidan kichik bo‘lishi kerak.
Masaladagi barcha sonlarni shunchaki qo‘shish o‘rniga nima so‘ralganini aniqlang. Taxminiy hisob aniq javobdagi xatoni sezishga yordam beradi.`,
        questions: [
            ['6 407 sonidagi 4 raqamining qiymati nima?', '400. Raqam yuzliklar xonasida turibdi.'],
            ['Hisoblang: 48 ÷ 6 + 3 × 4.', '20. Avval 48÷6=8 va 3×4=12, keyin 8+12=20.'],
            ['Bir sinfdagi 32 o‘quvchining 3/8 qismi velosipedda keladi. Nechta o‘quvchi?', '12 ta. 32÷8×3=12.'],
            ['47 ta olma 6 tadan qutilarga joylashtirildi. Nechta to‘liq quti va nechta ortiqcha olma bor?', '7 ta to‘liq quti, 5 ta ortiqcha olma. 47 = 6×7+5.'],
        ],
        cards: [
            ['Miqdorning a/b qismini qanday topamiz?', 'Miqdorni b ga bo‘lib, a ga ko‘paytiramiz.'],
            ['Qoldiq bo‘luvchiga teng bo‘lishi mumkinmi?', 'Yo‘q. Qoldiq 0 dan kichik emas va bo‘luvchidan kichik bo‘lishi kerak.'],
            ['1/2 va 3/8 dan qaysi biri katta?', '1/2, chunki 1/2 = 4/8 va 4/8 > 3/8.'],
        ],
    },
    {
        key: 'presidential-word-problems', subject: 'presidential-mathematics', name: '2. Noma’lum son va matnli masalalar', source: 'presidential-mathematics',
        notes: `Maqsad: matnli masalani amallar zanjiri yoki sodda tenglamaga aylantirish.
Avval nima ma’lum, nima noma’lum ekanini alohida yozing. “5 taga ko‘p” qo‘shish, “5 baravar ko‘p” ko‘paytirish bilan bog‘liq. “Qoldi”, “farq” va “jami” so‘zlarining ma’nosini butun gap bilan birga o‘qing.
Noma’lum sonni katakcha yoki x bilan belgilash mumkin. x+18=43 bo‘lsa, x=25. 5×x=45 bo‘lsa, x=9. Tekshirishda topilgan sonni qayta qo‘yib ko‘ring.
Bir nechta bosqichli masalada javobni tartib bilan toping. 3 ta bir xil ruchka va 2 ta bir xil daftar narxi so‘ralganda har bir tur uchun narx × son hisoblanib, keyin yig‘iladi.
Teskari ishlash foydali: sonni 4 ga ko‘paytirib, 7 ayirilganda 29 chiqsa, avval 7 qo‘shamiz, so‘ng 4 ga bo‘lamiz; boshlang‘ich son 9.
Vaqt masalalarida 1 soat = 60 daqiqa. 09:45 dan 10:20 gacha 35 daqiqa o‘tadi; soatdagi “20−45” hisobining o‘zi yetarli emas.
Sonli ketma-ketlikda qoida berilgan bo‘lsa, shu qoidani qo‘llang. Faqat bir nechta son orqali yagona qoida kafolatlanmaydi; taxminiy qonuniyatni kamida bir nechta qadamda tekshiring.`,
        questions: [
            ['Bir son 5 ga ko‘paytirildi va natijaga 8 qo‘shildi. 53 hosil bo‘ldi. Sonni toping.', '9. Teskari ishlaymiz: (53−8)÷5=9.'],
            ['3 ta daftar 4 000 so‘mdan, 2 ta ruchka 3 000 so‘mdan olindi. Jami qancha to‘landi?', '18 000 so‘m. 3×4 000+2×3 000=12 000+6 000.'],
            ['Mashg‘ulot 14:35 da boshlanib, 50 daqiqa davom etdi. Qachon tugadi?', '15:25. 14:35 dan 15:00 gacha 25 daqiqa, yana 25 daqiqa qoladi.'],
            ['Ketma-ketlikdagi har bir keyingi son oldingisidan 6 taga katta: 5, 11, 17, ... . Keyingi ikki sonni yozing.', '23 va 29. Berilgan qoida bo‘yicha har safar 6 qo‘shiladi.'],
        ],
        cards: [
            ['“4 taga ko‘p” va “4 baravar ko‘p” bir xilmi?', 'Yo‘q. Birinchisi 4 qo‘shish, ikkinchisi 4 ga ko‘paytirish.'],
            ['x × 7 = 63 tenglikda x qancha?', '9. 63 ni 7 ga bo‘lamiz; 9×7=63.'],
            ['1 soat 20 daqiqa necha daqiqa?', '80 daqiqa: 60+20.'],
        ],
    },
    {
        key: 'presidential-shapes-data', subject: 'presidential-mathematics', name: '3. Shakllar, o‘lchash va ma’lumotlar', source: 'presidential-mathematics',
        notes: `Maqsad: uzunlik va yuzani hisoblash, jadvaldagi ma’lumotni o‘qish.
Perimetr shaklning tashqi chegarasi bo‘ylab uzunlikdir. Kvadratning to‘rtta tomoni teng: P=4a. To‘g‘ri to‘rtburchakning qarama-qarshi tomonlari teng: P=2(a+b). Yuzasi S=a×b. Birliklar ham farqlanadi: perimetr cm, yuza cm² bilan yoziladi.
Murakkab shaklni sodda bo‘laklarga ajratish mumkin. Ikki bo‘lak orasidagi ichki chiziq tashqi perimetrga qo‘shilmaydi. Natijani tekshirish uchun tashqi chegarani qalam bilan aylanib chiqing.
1 m=100 cm, 1 km=1 000 m, 1 kg=1 000 g. Har xil birlikdagi miqdorlarni qo‘shishdan oldin bir xil birlikka keltiring: 2 m 30 cm + 40 cm = 2 m 70 cm.
Jadval yoki diagrammada sarlavha, ustun nomlari va o‘qdagi birlikni o‘qing. Bir katakcha 5 o‘quvchini bildirsa, 4 katakcha 20 o‘quvchi bo‘ladi. Jami uchun kerakli qiymatlarni qo‘shing; farq uchun katta qiymatdan kichigini ayiring.
Sodda o‘rtacha qiymat yig‘indini qiymatlar soniga bo‘lish bilan topiladi. 6, 8, 10 uchun o‘rtacha 8. O‘rtacha topilganda sonlar nechta ekanini unutmaslik kerak.
Hisobdan oldin javob qanday birlikda bo‘lishini yozib qo‘yish xatolarni kamaytiradi.`,
        questions: [
            ['Tomoni 9 cm bo‘lgan kvadratning perimetri qancha?', '36 cm. To‘rtta teng tomon: 4×9.'],
            ['To‘g‘ri to‘rtburchakning uzunligi 8 cm, eni 5 cm. Yuzini toping.', '40 cm². 8×5=40.'],
            ['Jadvalda dushanba 14, seshanba 18, chorshanba 11 kitob o‘qilgani yozilgan. Uch kunda jami nechta kitob?', '43 ta. 14+18+11=43.'],
            ['4, 7 va 10 sonlarining o‘rtacha qiymatini toping.', '7. Yig‘indi 21, sonlar 3 ta: 21÷3=7.'],
        ],
        cards: [
            ['Kvadrat perimetri va yuzasi formulalari?', 'P=4a, S=a²; perimetr uzunlik birligida, yuza kvadrat birlikda.'],
            ['Diagrammani o‘qishdan oldin nimani tekshiramiz?', 'Sarlavha, o‘q/ustun nomlari, birlik va har bir belgi qiymatini.'],
            ['O‘rtacha qiymat formulasi?', 'Qiymatlar yig‘indisi / qiymatlar soni.'],
        ],
    },
    {
        key: 'presidential-english-grammar', subject: 'presidential-english', name: '1. Everyday English: grammar and vocabulary', source: 'presidential-english',
        notes: `Maqsad / Goal: kundalik gapdagi ma’no va grammatik bog‘lanishni tushunish.
Subject — gapning egasi. Present simple odat va doimiy holat uchun ishlatiladi: I read every day. He/she/it bilan odatda fe’lga -s qo‘shiladi: She reads. Savolda do/does keladi va asosiy fe’l oddiy shaklda turadi: Does she read? She does not read.
Be fe’li: I am, you/we/they are, he/she/it is. “They is” o‘rniga “They are”. A/an birlikdagi sanaladigan ot oldidan keladi; tanlov harfga emas, tovushga bog‘liq: a book, an apple, an hour.
Past simple tugagan o‘tgan voqeani bildiradi: Yesterday we visited our aunt. Ba’zi fe’llar o‘zgaradi: go → went, eat → ate. Did bilan asosiy fe’l oddiy shaklda bo‘ladi: Did you go?
Can imkoniyat yoki ruxsatni bildirishi mumkin; undan keyin fe’lning oddiy shakli keladi: can swim. Buyruq va xabarda maqsadni aniqlang: Please wait here — shu yerda kutish so‘ralmoqda.
Prepositions kontekst bilan o‘rganiladi: in the room, on the table, at 8 o’clock. Har bir bo‘shliq uchun gapni to‘liq o‘qib, egani va vaqtni toping.
Mashq javobini harf bilangina emas, to‘liq gap bilan ayting. Bu yerdagi sodda mashqlar rasmiy ingliz tili imtihonining barcha vazifa turlarini qamramaydi.`,
        questions: [
            ['Choose the correct word: My brother ___ to school by bus every day. A) go B) goes C) going', 'B) goes. “My brother” = he; present simple needs goes. To‘liq gap: My brother goes to school by bus every day.'],
            ['Choose the correct word: There is ___ orange in the bag. A) a B) an C) two', 'B) an. “Orange” starts with a vowel sound and is singular.'],
            ['Choose the correct sentence. A) They is happy. B) They are happy. C) They am happy.', 'B) They are happy. “They” bilan “are” ishlatiladi.'],
            ['Complete: Yesterday I ___ my grandmother. A) visit B) visited C) visiting', 'B) visited. “Yesterday” finished past time; the regular past form is visited.'],
        ],
        cards: [
            ['He/she/it bilan present simple tasdiq gapida fe’l qanday o‘zgaradi?', 'Odatda -s/-es qo‘shiladi: She reads; he watches.'],
            ['Does she goes? gapini to‘g‘rilang.', 'Does she go? “Does” dan keyin asosiy fe’l oddiy shaklda bo‘ladi.'],
            ['A yoki an tanlashda nimaga qaraymiz?', 'Keyingi so‘zning birinchi tovushiga: a book, an apple, an hour.'],
        ],
    },
    {
        key: 'presidential-english-reading', subject: 'presidential-english', name: '2. Careful reading: notices, detail and meaning', source: 'presidential-english',
        notes: `Maqsad / Goal: matnning asosiy xabari va aniq dalilini topish.
Notice — qisqa e’lon yoki ko‘rsatma. “Keep the door closed” eshikni yopiq saqlashni so‘raydi. Tanish bitta so‘zga qarab javob tanlamang: not, only, before, after kabi so‘zlar ma’noni o‘zgartiradi.
Avval savolni o‘qing. Who shaxsni, where joyni, when vaqtni, why sababni, how many sonni so‘raydi. Keyin savolga tegishli gapni toping. Matnda aytilmagan tafsilotni o‘zingiz qo‘shmang.
Original practice text: “Nodira visits the school library on Tuesday and Friday. On Tuesday she reads stories. On Friday she borrows one science book. The library closes at four o’clock, so she arrives at three.”
Bu matn uchun Friday — juma, borrows — vaqtincha foydalanish uchun oladi. Nodira haftada ikki marta boradi; juma kuni ilmiy kitob oladi; kutubxona soat to‘rtda yopiladi. U soat uchda kelishi bilan yopilish vaqti bir xil emas.
Javobni tekshirishda mos gapni yana o‘qing. Agar ikki variant o‘xshasa, vaqt, shaxs va inkor so‘zlarini taqqoslang. Qisqa suhbatda javobning vazifasini ham tekshiring: taklif, minnatdorchilik, uzr yoki iltimos.
Quyidagi mashqlar juda qisqa matnlar bilan boshlanadi. Uzunroq matnlarni tushunish, lug‘at va turli rasmiy vazifa turlari bo‘yicha qo‘shimcha mashq ham kerak bo‘ladi.`,
        questions: [
            ['Notice: “Please return your library book by Friday.” What must the reader do?', 'Return the borrowed book no later than Friday. “By Friday” means Friday is the deadline; kitobni qaytarish kerak.'],
            ['Read: “Aziz takes the bus to school, but he walks home.” How does Aziz travel home?', 'He walks home. “Takes the bus” describes the journey to school, not the journey home.'],
            ['Read: “The art club starts at 3:15 and finishes at 4:00.” How long does the club last?', '45 minutes. 3:15 dan 4:00 gacha 45 daqiqa.'],
            ['Read: “Malika wanted to play outside. It was raining, so she stayed indoors.” Why did Malika stay indoors?', 'Because it was raining. Sabab matnda aniq aytilgan; tashqarida o‘ynashni xohlamagani uchun emas.'],
        ],
        cards: [
            ['“Where?” savoli nimani so‘raydi?', 'Joyni: at school, in the library, at home kabi javoblar.'],
            ['Matndan javob tanlashda eng yaxshi tekshirish usuli?', 'Javobni tasdiqlaydigan gapni topish va shaxs, vaqt, inkorni tekshirish.'],
            ['“Only members may enter” e’lonining ma’nosi?', 'Faqat a’zolarga kirishga ruxsat; hammaga emas.'],
        ],
    },
    {
        key: 'presidential-problem-solving', subject: 'presidential-thinking', name: '1. Muammoni yechish: jadval va shartlar', source: 'presidential-thinking',
        notes: `Maqsad: kerakli ma’lumotni tanlab, bir nechta shartni birga tekshirish.
Masalada maqsadni bitta gapga yozing. So‘ng berilgan miqdorlar va cheklovlarni ajrating. Ba’zi tafsilotlar hisob uchun kerak bo‘lmasligi mumkin.
Jadval tuzish tartibli tekshiruvga yordam beradi. Masalan, uch kishi uch xil kun keladigan bo‘lsa, kishilarni satrga, kunlarni ustunga yozing; mumkin bo‘lmagan juftlarni belgilang. Har bir kishining bitta kuni va har bir kunning bitta kishisi bo‘lishi sharti alohida tekshiriladi.
Narx va jadval masalasida barcha variantlarni ko‘rish kerak. Eng arzon birlik narxi har doim kerakli jami miqdor uchun eng arzon xarid degani emas. Quti soni butun bo‘lishi, ortiqcha mahsulot olishga ruxsat bor-yo‘qligi kabi shartlarni tekshiring.
Teskari ishlash natija ma’lum bo‘lganda foydali. Qadamlar uchun kichik rasm yoki sonli jadval ishlating. “Kamida” minimumni, “ko‘pi bilan” maksimumni bildiradi.
Ketma-ketlik mashqida qoidani matn orqali aniqlashtiring. Bir nechta son turli qoidaga mos kelishi mumkin; berilgan qoida barcha qadamlarda bajarilishi kerak.
Javobdan keyin masalaning har bir shartini yana bir marta tekshiring. Topilgan qiymatga mos kelmagan bitta shart ham javobni rad etishga yetadi. Bu boshlang‘ich mashqlar rasmiy Thinking Skills imtihonining barcha usullarini qamramaydi.`,
        questions: [
            ['12 ta qalam kerak. Bitta qalam 2 000 so‘m, 6 talik quti 10 000 so‘m. Istalgancha quti va alohida qalam olish mumkin. Eng arzon jami xarajat qancha?', '20 000 so‘m: ikkita 6 talik quti. 12 ta alohida qalam 24 000, bitta quti va 6 ta alohida qalam 22 000 bo‘ladi.'],
            ['Ali, Lola va Timur dushanba, seshanba, chorshanba kunlari bittadan navbatchi. Lola dushanba, Ali chorshanba keladi. Timur qaysi kuni?', 'Seshanba. Har kun bitta navbatchi bo‘lsa, qolgan yagona kun seshanba.'],
            ['Avtobus 08:00 dan boshlab har 15 daqiqada jo‘naydi. Siz 08:37 da keldingiz. Keyingi avtobusgacha necha daqiqa kutasiz?', '8 daqiqa. Jo‘nashlar 08:00, 08:15, 08:30, 08:45; 08:37 dan 08:45 gacha 8 daqiqa.'],
            ['Har yangi qatorda oldingidan 3 ta ko‘p belgi bor. Birinchi qatorda 4 ta belgi. To‘rtinchi qatorda nechta belgi bor?', '13 ta. Qatorlar 4, 7, 10, 13; birinchidan to‘rtinchiga uch marta 3 qo‘shiladi.'],
        ],
        cards: [
            ['“Kamida 5” qanday qiymatlarni qamraydi?', '5 va undan kattalarni; minimum 5.'],
            ['Ko‘p shartli masalada jadval nima uchun foydali?', 'Mumkin va mumkin bo‘lmagan variantlarni tartibli belgilash, barcha shartlarni birga tekshirish uchun.'],
            ['Javob topilgandan keyin oxirgi qadam nima?', 'Javob masaladagi har bir shartga mos kelishini tekshirish.'],
        ],
    },
    {
        key: 'presidential-critical-thinking', subject: 'presidential-thinking', name: '2. Dalil, xulosa va taxminni ajratish', source: 'presidential-thinking',
        notes: `Maqsad: aytilgan dalildan qaysi xulosa kelib chiqishini va qaysi qo‘shimcha taxmin kerakligini ajratish.
Dalil — xulosani qo‘llab-quvvatlash uchun berilgan ma’lumot. Xulosa — muallif ishontirmoqchi bo‘lgan fikr. “Kutubxona har kuni gavjum, shuning uchun ko‘proq o‘rindiq kerak” gapida gavjumlik dalil, qo‘shimcha o‘rindiq kerakligi xulosa.
Taxmin — matnda ochiq aytilmagan, ammo dalildan xulosaga o‘tishda kerak bo‘ladigan fikr. Gavjumlik masalasida o‘rindiq yetishmasligi haqida ma’lumot bo‘lmasa, bu xulosaga shoshilmaslik kerak.
“Barcha A lar B” degani A bo‘lsa B ham ekanini bildiradi. Bu “barcha B lar A” degani emas. Barcha olma meva bo‘lsa, har bir meva olma bo‘lib qolmaydi. “Ba’zi” va “barcha” so‘zlari bir-birining o‘rnini bosa olmaydi.
Bir vaqtda yuz bergan ikki hodisa biri ikkinchisiga sabab bo‘lganini o‘zi isbotlamaydi. Masalan, mashq qilgan guruh yaxshi natija olgani mashq foydali ekaniga dalil bo‘lishi mumkin, lekin guruhlarning oldingi tayyorgarligi farq qilgan bo‘lishi ham mumkin.
Fikrni kuchaytiruvchi yoki zaiflashtiruvchi ma’lumot xulosa bilan bevosita bog‘liq bo‘lishi kerak. Shunchaki mavzuga aloqador gap yetarli emas.
Mashqda “albatta kelib chiqadi” va “bo‘lishi mumkin” ni ajrating. Bitta qarshi misol umumiy da’voni tekshirishda foydali.`,
        questions: [
            ['Barcha to‘garak a’zolari ID kartaga ega. Zebo to‘garak a’zosi. Qaysi xulosa albatta to‘g‘ri?', 'Zebo ID kartaga ega. Barcha a’zolar haqidagi qoida Zeboga ham tatbiq qilinadi.'],
            ['Barcha atirgullar gul. Bu ma’lumotdan “barcha gullar atirgul” degan xulosa kelib chiqadimi?', 'Yo‘q. “Atirgul → gul” qoidasini teskari aylantirish mumkin emas; boshqa gullar ham bo‘lishi mumkin.'],
            ['Fikr: “Barcha o‘quvchilar piyoda keladi.” Bitta o‘quvchi avtobusda kelgani tasdiqlandi. Fikr haqida nima deyish mumkin?', 'Umumiy fikr noto‘g‘ri. “Barcha” da’vosini bitta ishonchli qarshi misol rad etadi.'],
            ['“Yangi kitoblar olingandan keyin kutubxonaga tashriflar oshdi; demak o‘sishga faqat yangi kitoblar sabab.” Qaysi ma’lumot xulosani zaiflashtiradi?', 'O‘sha vaqtda kutubxonaning ish soatlari ham uzaygani. Boshqa o‘zgarish ham tashrifga ta’sir qilishi mumkin, shuning uchun “faqat” sababi isbotlanmagan.'],
        ],
        cards: [
            ['Dalil va xulosa o‘rtasidagi farq?', 'Dalil xulosani qo‘llab-quvvatlaydi; xulosa esa asoslanayotgan fikrdir.'],
            ['“Barcha A lar B” dan “barcha B lar A” kelib chiqadimi?', 'Yo‘q. Qoida bir yo‘nalishda; teskari xulosa uchun qo‘shimcha dalil kerak.'],
            ['Ikki hodisa birga yuz bersa, biri ikkinchisining sababi ekanligi isbotlanadimi?', 'Yo‘q. Boshqa sabablar yoki umumiy ta’sir qiluvchi omil ham bo‘lishi mumkin.'],
        ],
    },
];

export function starterNotes(unit) {
    return `${starterNotice}\n\n${unit.name}\n\n${unit.notes}`;
}
