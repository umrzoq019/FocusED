// Original FocusED practice for the Yagona Davlat Imtihoni (YaDI / DTM test).
// Mandatory block: Ona tili va adabiyot, Matematika, O‘zbekiston tarixi,
// 10 questions each at 1.1 points (33 points). Not official DTM material.
import { yadiMathematicsMajor, yadiPhysicsMajor } from './yadi-majors.mjs';

const q = (id, domain, prompt, options, answer, explanation) => ({ id, domain, prompt, type: 'choice', options, answers: [answer], explanation, points: 1.1 });
const ONA = 'Ona tili va adabiyot', MAT = 'Matematika', TAR = 'O‘zbekiston tarixi';

export const yadiMandatoryMock = {
    slug: 'yadi-majburiy-blok-1',
    title: 'YaDI · Majburiy fanlar bloki 1',
    qualification: 'YaDI (DTM)', kind: 'topic', minutes: 45, lang: 'uz', weighted: true,
    authorLabel: 'FocusED original mashqi',
    description: 'Ona tili va adabiyot, matematika va O‘zbekiston tarixidan 30 ta savol: har bir to‘g‘ri javob 1,1 ball, jami 33 ball.',
    scope: 'Bu FocusED tomonidan tuzilgan mashq testi; DTM ning rasmiy materiali emas. Natija ball ko‘rinishida chiqadi, lekin kirish balini bashorat qilmaydi.',
    resultNote: 'Ball YaDI majburiy bloki vaznlari bo‘yicha hisoblandi (har bir savol 1,1 ball). Bu rasmiy natija emas.',
    instructions: [
        'Har bir savolda bitta to‘g‘ri javobni tanlang. Noto‘g‘ri javob uchun ball ayirilmaydi.',
        'Vaqtli rejimda 45 daqiqa beriladi. Sahifadan chiqsangiz ham vaqt to‘xtamaydi.',
        'Istalgan savolga qaytishingiz va uni belgilashingiz mumkin. Javoblar va izohlar yakunlagandan so‘ng ochiladi.',
    ],
    questions: [
        q('yadi-m1-ona-01', ONA, '“Kitobim” so‘zidagi qaysi qo‘shimcha egalik qo‘shimchasi?', ['-im', '-lar', '-ni', '-da'], '-im', '-im I shaxs birlikdagi egalik qo‘shimchasi: kitob + im. -lar ko‘plik, -ni va -da kelishik qo‘shimchalari.'),
        q('yadi-m1-ona-02', ONA, 'O‘zbek adabiy tilida nechta unli tovush bor?', ['5', '6', '8', '10'], '6', 'O‘zbek tilida oltita unli tovush bor: a, o, u, o‘, i, e. Qolgan harflar undosh tovushlarni bildiradi.'),
        q('yadi-m1-ona-03', ONA, 'Gapning bosh bo‘laklarini ko‘rsating.', ['ega va kesim', 'to‘ldiruvchi va hol', 'aniqlovchi va ega', 'kesim va hol'], 'ega va kesim', 'Ega va kesim gapning grammatik asosini tashkil etadi; to‘ldiruvchi, aniqlovchi va hol ikkinchi darajali bo‘laklar.'),
        q('yadi-m1-ona-04', ONA, '“Chiroyli” so‘zi qaysi so‘z turkumiga kiradi?', ['ot', 'sifat', 'ravish', 'fe’l'], 'sifat', '“Chiroyli” predmetning belgisini bildiradi va “qanday?” so‘rog‘iga javob beradi, shuning uchun sifat.'),
        q('yadi-m1-ona-05', ONA, 'Qaysi juftlik sinonimlardan iborat?', ['katta — kichik', 'katta — ulkan', 'issiq — sovuq', 'kun — tun'], 'katta — ulkan', 'Sinonimlar ma’nosi yaqin so‘zlar: katta va ulkan. Qolgan juftliklar zid ma’noli, ya’ni antonimlar.'),
        q('yadi-m1-ona-06', ONA, '“O‘tkan kunlar” romanining muallifi kim?', ['Abdulla Qodiriy', 'Cho‘lpon', 'G‘afur G‘ulom', 'Oybek'], 'Abdulla Qodiriy', '“O‘tkan kunlar” — Abdulla Qodiriyning romani, o‘zbek adabiyotidagi ilk yirik romanlardan biri.'),
        q('yadi-m1-ona-07', ONA, '“Xamsa” asarini kim yozgan?', ['Alisher Navoiy', 'Zahiriddin Muhammad Bobur', 'Lutfiy', 'Atoyi'], 'Alisher Navoiy', '“Xamsa” besh dostondan iborat bo‘lib, uni Alisher Navoiy turkiy tilda yaratgan.'),
        q('yadi-m1-ona-08', ONA, '“Shum bola” qissasining muallifi kim?', ['G‘afur G‘ulom', 'Abdulla Qahhor', 'Said Ahmad', 'Hamid Olimjon'], 'G‘afur G‘ulom', '“Shum bola” — G‘afur G‘ulomning hajviy ruhdagi mashhur qissasi; u keyinchalik filmga ham aylantirilgan.'),
        q('yadi-m1-ona-09', ONA, '“O‘qimoq” so‘zi qaysi so‘z turkumiga kiradi?', ['ot', 'sifat', 'fe’l', 'son'], 'fe’l', '“O‘qimoq” harakatni bildiradi; -moq qo‘shimchasi fe’lning noaniq shaklini hosil qiladi.'),
        q('yadi-m1-ona-10', ONA, '“Boburnoma” asarining muallifi kim?', ['Zahiriddin Muhammad Bobur', 'Alisher Navoiy', 'Abdulla Avloniy', 'Muhammad Solih'], 'Zahiriddin Muhammad Bobur', '“Boburnoma” — Boburning hayoti va davri haqidagi memuar asari.'),

        q('yadi-m1-mat-01', MAT, '2x + 5 = 17 tenglamani yeching. x nimaga teng?', ['4', '6', '8', '11'], '6', 'Avval 5 ni o‘ng tomonga o‘tkazamiz: 2x = 17 − 5 = 12. Ikkala tomonni 2 ga bo‘lamiz: x = 6.'),
        q('yadi-m1-mat-02', MAT, '240 sonining 15 foizini toping.', ['24', '30', '36', '48'], '36', '15% = 0,15. Demak 240 × 0,15 = 36. Tekshirish: 10% = 24, 5% = 12, jami 36.'),
        q('yadi-m1-mat-03', MAT, '√144 + √81 ifodaning qiymatini hisoblang.', ['15', '21', '25', '225'], '21', '√144 = 12, chunki 12² = 144; √81 = 9, chunki 9² = 81. Yig‘indisi 12 + 9 = 21.'),
        q('yadi-m1-mat-04', MAT, 'Arifmetik progressiyada a₁ = 3 va d = 4. a₁₀ ni toping.', ['36', '39', '40', '43'], '39', 'n-hadning formulasi: aₙ = a₁ + (n − 1)d. Demak a₁₀ = 3 + 9 · 4 = 3 + 36 = 39.'),
        q('yadi-m1-mat-05', MAT, 'x² − 5x + 6 = 0 tenglama ildizlarining yig‘indisini toping.', ['−5', '5', '6', '−6'], '5', 'Viyet teoremasi bo‘yicha x₁ + x₂ = 5 (ildizlar 2 va 3).'),
        q('yadi-m1-mat-06', MAT, 'To‘g‘ri burchakli uchburchakning katetlari 6 va 8 ga teng. Gipotenuzani toping.', ['10', '12', '14', '48'], '10', 'Pifagor teoremasi: c² = a² + b² = 36 + 64 = 100, demak gipotenuza c = √100 = 10.'),
        q('yadi-m1-mat-07', MAT, 'log₂ 32 ifodaning qiymatini hisoblang.', ['4', '5', '6', '16'], '5', 'log₂ 32 — 2 ni qaysi darajaga ko‘tarsak 32 hosil bo‘lishini so‘raydi. 2⁵ = 32, demak javob 5.'),
        q('yadi-m1-mat-08', MAT, '3/4 + 5/6 yig‘indini hisoblang.', ['8/10', '19/12', '15/24', '4/3'], '19/12', '4 va 6 ning eng kichik umumiy karralisi 12: 3/4 = 9/12, 5/6 = 10/12. Yig‘indisi 19/12.'),
        q('yadi-m1-mat-09', MAT, 'Radiusi 5 ga teng doiraning yuzini toping.', ['10π', '25π', '5π', '100π'], '25π', 'Doira yuzi formulasi S = πr². r = 5 bo‘lsa, S = π · 5² = 25π.'),
        q('yadi-m1-mat-10', MAT, 'Narxi 500 so‘m bo‘lgan mahsulot avval 20% qimmatlashdi, keyin 20% arzonlashdi. Yangi narx qancha?', ['480 so‘m', '500 so‘m', '520 so‘m', '400 so‘m'], '480 so‘m', '500 × 1,2 = 600; 600 × 0,8 = 480. Foizlar bir xil asosdan hisoblanmagani uchun narx qaytmaydi.'),

        q('yadi-m1-tar-01', TAR, 'O‘zbekiston Respublikasining Mustaqillik kuni qaysi sanada nishonlanadi?', ['1-sentabr', '8-dekabr', '9-may', '21-mart'], '1-sentabr', '1991-yil 31-avgustda davlat mustaqilligi e’lon qilingan; Mustaqillik kuni 1-sentabrda nishonlanadi.'),
        q('yadi-m1-tar-02', TAR, 'O‘zbekiston Respublikasi Konstitutsiyasi qachon qabul qilingan?', ['1991-yil 31-avgust', '1992-yil 8-dekabr', '1991-yil 18-noyabr', '1993-yil 1-sentabr'], '1992-yil 8-dekabr', 'Konstitutsiya 1992-yil 8-dekabrda qabul qilingan; shu kun Konstitutsiya kuni.'),
        q('yadi-m1-tar-03', TAR, 'Amir Temur qaysi yilda tug‘ilgan?', ['1336', '1370', '1405', '1220'], '1336', 'Amir Temur 1336-yilda Kesh yaqinidagi Xo‘ja Ilg‘or qishlog‘ida tug‘ilgan.'),
        q('yadi-m1-tar-04', TAR, 'Amir Temur davlatining poytaxti qaysi shahar edi?', ['Buxoro', 'Samarqand', 'Hirot', 'Xiva'], 'Samarqand', 'Amir Temur Samarqandni poytaxt qilib, uni yirik qurilishlar bilan obod qilgan.'),
        q('yadi-m1-tar-05', TAR, 'Mirzo Ulug‘bek rasadxonasi qaysi shaharda qurilgan?', ['Samarqand', 'Toshkent', 'Termiz', 'Qo‘qon'], 'Samarqand', 'Ulug‘bek rasadxonasi XV asrda Samarqandda qurilgan.'),
        q('yadi-m1-tar-06', TAR, '“Avesto” qaysi dinning muqaddas kitobi?', ['buddaviylik', 'zardushtiylik', 'moniylik', 'xristianlik'], 'zardushtiylik', '“Avesto” — zardushtiylik dinining muqaddas kitobi; uning qadimgi qismlari Markaziy Osiyo bilan bog‘liq.'),
        q('yadi-m1-tar-07', TAR, 'Muhammad al-Xorazmiy qaysi fanning asoschilaridan biri hisoblanadi?', ['algebra', 'kimyo', 'tibbiyot', 'tarixshunoslik'], 'algebra', '“Algebra” atamasi al-Xorazmiy asari nomidagi “al-jabr” so‘zidan kelib chiqqan.'),
        q('yadi-m1-tar-08', TAR, '“Tib qonunlari” asarining muallifi kim?', ['Abu Rayhon Beruniy', 'Abu Ali ibn Sino', 'Abu Nasr Forobiy', 'Ahmad Farg‘oniy'], 'Abu Ali ibn Sino', '“Tib qonunlari” — Ibn Sinoning tibbiyotga oid qomusiy asari.'),
        q('yadi-m1-tar-09', TAR, 'Zahiriddin Muhammad Bobur Hindistonda qaysi sulola davlatiga asos solgan?', ['Temuriylar', 'Boburiylar', 'Shayboniylar', 'Ashtarxoniylar'], 'Boburiylar', 'Bobur 1526-yilda Panipat jangidan so‘ng Hindistonda Boburiylar davlatiga asos solgan.'),
        q('yadi-m1-tar-10', TAR, 'O‘zbekiston Respublikasining Davlat bayrog‘i qachon qabul qilingan?', ['1991-yil 18-noyabr', '1992-yil 2-iyul', '1992-yil 8-dekabr', '1991-yil 1-sentabr'], '1991-yil 18-noyabr', 'Davlat bayrog‘i to‘g‘risidagi qonun 1991-yil 18-noyabrda qabul qilingan.'),
    ],
};

const round = value => Math.round(value * 10) / 10;
const placed = (prefix, pool, domain, points) => pool.questions.map(({ key, ...question }) => ({ ...question, id: `${prefix}-${key}`, domain, points }));
const reuse = (prefix, questions) => questions.map(question => ({ ...question, id: question.id.replace('yadi-m1-', prefix + '-') }));
const commonInstructions = [
    'Har bir savolda bitta to‘g‘ri javobni tanlang. Noto‘g‘ri javob uchun ball ayirilmaydi.',
    'Istalgan savolga qaytishingiz va uni belgilashingiz mumkin. Javoblar va izohlar yakunlagandan so‘ng ochiladi.',
];

/** A single major-subject block of 30 questions at the given weight. */
function majorBlock(slug, pool, position) {
    const points = position === 1 ? 3.1 : 2.1;
    const questions = placed(slug, pool, `${pool.subject} · ${position}-mutaxassislik fani`, points);
    return {
        slug, title: `YaDI · ${pool.subject} (${position}-mutaxassislik fani)`,
        qualification: 'YaDI (DTM)', kind: 'topic', minutes: 60, lang: 'uz', weighted: true, authorLabel: 'FocusED original mashqi',
        description: `${pool.subject} fanidan 30 ta savol, ${position}-mutaxassislik fani sifatida: har bir to‘g‘ri javob ${String(points).replace('.', ',')} ball, jami ${String(round(points * 30)).replace('.', ',')} ball.`,
        scope: 'Bu FocusED tomonidan tuzilgan mashq bloki; DTM ning rasmiy materiali emas. Ball kirish natijasini bashorat qilmaydi.',
        resultNote: `Ball ${position}-mutaxassislik fani vazni bo‘yicha hisoblandi (har bir savol ${String(points).replace('.', ',')} ball). Bu rasmiy natija emas.`,
        instructions: [...commonInstructions, 'Vaqtli rejimda 60 daqiqa beriladi. Sahifadan chiqsangiz ham vaqt to‘xtamaydi.'],
        questions,
    };
}

/** The full test: mandatory block (33) + first major (93) + second major (63) = 189 points. */
function fullMock(slug, first, second) {
    const questions = [
        ...reuse(slug, yadiMandatoryMock.questions),
        ...placed(`${slug}-a`, first, `${first.subject} · 1-mutaxassislik fani`, 3.1),
        ...placed(`${slug}-b`, second, `${second.subject} · 2-mutaxassislik fani`, 2.1),
    ];
    return {
        slug, title: `YaDI · To‘liq test: ${first.subject} + ${second.subject}`,
        qualification: 'YaDI (DTM)', kind: 'topic', minutes: 180, lang: 'uz', weighted: true, authorLabel: 'FocusED original mashqi',
        description: `90 ta savol: majburiy fanlar (30 × 1,1), ${first.subject} (30 × 3,1) va ${second.subject} (30 × 2,1). Jami 189 ball.`,
        scope: 'Bu FocusED tomonidan tuzilgan to‘liq mashq testi; DTM ning rasmiy materiali emas. Ball kirish natijasini yoki o‘tish balini bashorat qilmaydi.',
        resultNote: 'Ball YaDI vaznlari bo‘yicha hisoblandi: majburiy fanlar 1,1, birinchi mutaxassislik fani 3,1, ikkinchisi 2,1 ball. Bu rasmiy natija emas.',
        instructions: [...commonInstructions, 'Vaqtli rejimda 3 soat beriladi. Sahifadan chiqsangiz ham vaqt to‘xtamaydi.', 'Natijada har bir fan bo‘yicha to‘g‘ri javoblar soni alohida ko‘rsatiladi.'],
        questions,
    };
}

export const yadiMathMajorMock = majorBlock('yadi-matematika-1-fan', yadiMathematicsMajor, 1);
export const yadiPhysicsMajorMock = majorBlock('yadi-fizika-2-fan', yadiPhysicsMajor, 2);
export const yadiFullMathPhysics = fullMock('yadi-toliq-matematika-fizika', yadiMathematicsMajor, yadiPhysicsMajor);

export const yadiMocks = [yadiMandatoryMock, yadiMathMajorMock, yadiPhysicsMajorMock, yadiFullMathPhysics];
