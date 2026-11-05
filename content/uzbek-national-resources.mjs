// Link catalog only. Edition years come from the document itself, never its upload path.
export const NATIONAL_LIBRARY_CHECKED_AT = '2026-11-04';
export const NATIONAL_RESOURCE_CATEGORIES = {
    textbook: 'Maktab darsliklari',
    admissions: 'BMB / DTM qabul',
    'national-certificate': 'Milliy sertifikat',
    cefr: 'CEFR / Multilevel',
};

const specsSource = 'https://gov.uz/oz/uzbmb/sections/view/49468';
const cefrSource = 'https://gov.uz/oz/uzbmb/sections/view/49531';
const admissionsSource = 'https://gov.uz/oz/edu/news/view/142572';
const official = { sourceType: 'official', sourceName: 'Bilim va malakalarni baholash agentligi', checkedAt: NATIONAL_LIBRARY_CHECKED_AT };

function textbook({ id, title, subject, grades, year, file, summary, yearEvidence }) {
    return {
        id, title, subject, grades, year, summary, category: 'textbook', format: 'PDF', yearLabel: `${year}-yil nashri`,
        sourceType: 'mirror', sourceName: 'Oliygoh.uz — tashqi nusxa', checkedAt: NATIONAL_LIBRARY_CHECKED_AT,
        url: `https://static.oliygoh.uz/uploads/darsliklar/${grades[0]}/${file}.pdf`,
        sourceUrl: `https://oliygoh.uz/post/${grades[0]}-sinf-darsliklari`,
        yearEvidence: yearEvidence || `PDFning titul yoki bibliografik sahifasida ${year}-yil nashri ko‘rsatilgan.`,
        tags: ['darslik', 'maktab', 'o‘zbekcha', 'textbook'],
    };
}

function specification(id, subject, file, summary, evidence) {
    return {
        ...official, id, title: `${subject}: milliy sertifikat spetsifikatsiyasi`, subject,
        category: 'national-certificate', format: 'PDF', grades: [], year: null,
        url: `https://api-portal.gov.uz/uploads/165/${file}`, sourceUrl: specsSource, summary,
        yearEvidence: evidence || 'Rasmiy spetsifikatsiya sahifasidan olindi. Hujjatda nashr yili ko‘rsatilmagan; yuklash sanasi nashr yili hisoblanmadi.',
        tags: ['BMB', 'DTM', 'milliy sertifikat', 'spetsifikatsiya', 'imtihon'],
    };
}

export const nationalResources = [
    textbook({ id: 'math-7-2026', title: 'Matematika. Tadqiqot va kashfiyot — 7-sinf, I qism', subject: 'Matematika', grades: [7], year: 2026, file: 'matematika-7-sinf-uz-1-qism', summary: 'Sonlar, algebra, geometriya hamda statistika bo‘yicha tushunchalar va amaliy mashqlar. Darslikning birinchi qismi.', yearEvidence: 'Titul va bibliografik sahifalarda «Toshkent — 2026», «Novda Edutainment, 2026» deb ko‘rsatilgan.' }),
    textbook({ id: 'biology-7-2026', title: 'Biologiya — 7-sinf', subject: 'Biologiya', grades: [7], year: 2026, file: 'biologiya-7-sinf-uz', summary: 'Ho Pek Leng muallifligidagi o‘zbekchaga tarjima qilingan va mahalliylashtirilgan biologiya darsligi.', yearEvidence: 'Titul va bibliografik sahifalarda «Toshkent — 2026», «Novda Edutainment, 2026» va 168 bet deb ko‘rsatilgan.' }),
    textbook({ id: 'physics-7-2026', title: 'Fizika — 7-sinf', subject: 'Fizika', grades: [7], year: 2026, file: 'fizika-7-sinf-uz', summary: 'Ho Pek Leng muallifligidagi o‘zbekchaga tarjima qilingan va mahalliylashtirilgan fizika darsligi.', yearEvidence: 'Titul va bibliografik sahifalarda «Toshkent — 2026», «Novda Edutainment, 2026» va 160 bet deb ko‘rsatilgan.' }),
    textbook({ id: 'chemistry-7-2026', title: 'Kimyo — 7-sinf', subject: 'Kimyo', grades: [7], year: 2026, file: 'kimyo-7-sinf-uz', summary: 'Ho Pek Leng muallifligidagi o‘zbekchaga tarjima qilingan va mahalliylashtirilgan kimyo darsligi.', yearEvidence: 'Titul va bibliografik sahifalarda «Toshkent — 2026», «Novda Edutainment, 2026» va 124 bet deb ko‘rsatilgan.' }),
    textbook({ id: 'ict-7-2023', title: 'Informatika va axborot texnologiyalari — 7-sinf', subject: 'Informatika', grades: [7], year: 2023, file: 'informatika-7-sinf-uz', summary: 'O‘zbek tilidagi informatika darsligi. Raqamli vositalar bilan ishlashni o‘rganish va amaliy topshiriqlar uchun.', yearEvidence: 'O‘zbekcha darslikning titul sahifasida «Toshkent — 2023». Asliyatning mualliflik sanalari alohida keltirilgan.' }),
    textbook({ id: 'ict-10-11-2023', title: 'Informatika va axborot texnologiyalari — 10–11-sinf', subject: 'Informatika', grades: [10, 11], year: 2023, file: 'informatika-10-sinf-uz', summary: 'Ma’lumotlar bazasi, tarmoqlar, elektron jadvallar va veb dasturlash mavzulari. Muqovada 10–11-sinf deb belgilangan.', yearEvidence: 'Titul sahifasida «10–11-sinf» va «Toshkent — 2023». Katalog fayl nomidagi 10-sinf butun qamrovni ifodalamaydi.' }),
    textbook({ id: 'algebra-7-2022', title: 'Algebra — 7-sinf', subject: 'Matematika', grades: [7], year: 2022, file: 'algebra-7-sinf-uz', summary: 'Algebraik ifodalar, qisqa ko‘paytirish formulalari, kasrlar va chiziqli tenglamalar bo‘yicha darslik.' }),
    textbook({ id: 'geometry-7-2022', title: 'Geometriya — 7-sinf', subject: 'Matematika', grades: [7], year: 2022, file: 'geometriya-7-sinf-uz', summary: 'Geometrik tushunchalar, teoremalar va masalalar. Chizma bilan ishlash hamda mantiqiy dalillash uchun.' }),
    textbook({ id: 'geography-7-2022', title: 'Geografiya — 7-sinf', subject: 'Geografiya', grades: [7], year: 2022, file: 'geografiya-7-sinf-uz', summary: 'Geografik xaritalar, koordinatalar, geografik qobiq, materiklar va okeanlar haqida darslik.' }),
    textbook({ id: 'uzbek-7-2022', title: 'Ona tili — 7-sinf', subject: 'Ona tili va adabiyot', grades: [7], year: 2022, file: 'ona-tili-7-sinf-uz', summary: 'Matnlarni tushunish, til qoidalari va yozma nutq ustida ishlash uchun o‘zbekcha darslik.' }),
    textbook({ id: 'algebra-10-2022', title: 'Algebra — 10-sinf', subject: 'Matematika', grades: [10], year: 2022, file: 'algebra-10-sinf-uz', summary: 'Funksiyalar, ratsional tenglama va tengsizliklar, irratsional tenglamalarni takrorlash va chuqurlashtirish.' }),
    textbook({ id: 'literature-10-2022', title: 'Adabiyot — 10-sinf', subject: 'Ona tili va adabiyot', grades: [10], year: 2022, file: 'adabiyot-10-sinf-uz', summary: 'Badiiy tahlil metodlari, o‘zbek va jahon adabiyotini o‘qish hamda muhokama qilish uchun darslik.' }),
    textbook({ id: 'uzbek-10-2022', title: 'Ona tili — 10-sinf', subject: 'Ona tili va adabiyot', grades: [10], year: 2022, file: 'ona-tili-10-sinf-uz', summary: 'Nutq uslublari, argumentli esse, imlo va uslubiy tahlilni mavzuli matnlar orqali mashq qilish.' }),
    specification('certificate-math', 'Matematika', '2025/04/28/09b16d41-dca4-4d1d-2ba1-9c053525b9cf_media_.pdf', 'Milliy sertifikat uchun tekshiriladigan matematik mazmun, ko‘nikmalar va test tuzilishini rejalashtirish manbasi.'),
    specification('certificate-uzbek', 'Ona tili va adabiyot', '2025/12/12/4c14ca4d-3a55-dea7-c097-e8b6d073f9b2_media_.pdf', 'Til bo‘limlari, adabiyot tarixi va nazariyasi, ochiq topshiriqlar hamda mustaqil o‘qish uchun asarlar ro‘yxati.', 'Asarlar ro‘yxatlari 2026-yil 1-aprelga qadar va undan so‘nggi davrga ajratilgan. Bu amal qilish sanasi; nashr yili ko‘rsatilmagan.'),
    specification('certificate-chemistry', 'Kimyo', '2025/04/28/f4bf0451-d5d2-48e4-6b81-cc17f4f7a3f5_media_.pdf', 'Kimyo milliy sertifikatida baholanadigan mazmun va topshiriq turlarini ko‘rib, mavzular bo‘yicha tayyorgarlikni belgilang.'),
    specification('certificate-biology', 'Biologiya', '2025/04/28/74cc6d5e-d4e4-2af1-14f1-c0d5e8901485_media_.pdf', 'Biologiya bo‘yicha tekshiriladigan bilimlar, ko‘nikmalar va test tuzilishining rasmiy tavsifi.'),
    specification('certificate-physics', 'Fizika', '2025/04/28/44fc92b7-694b-f917-2a2d-fd41e2dbaeab_media_.pdf', 'Fizika milliy sertifikati mazmuni va baholanadigan ko‘nikmalar. Takrorlash rejasini rasmiy spetsifikatsiyaga solishtiring.'),
    specification('certificate-geography', 'Geografiya', '2025/04/28/123c89f9-a572-baec-73f6-4a79a6d93303_media_.pdf', 'Geografiya milliy sertifikati uchun mazmun sohalari va topshiriq tuzilishini ko‘rsatadigan rasmiy hujjat.'),
    specification('certificate-history', 'Tarix', '2025/04/28/ac6d0e88-1ffd-9789-64bf-7b29ae261959_media_.pdf', 'Tarix milliy sertifikatida tekshiriladigan mazmun va ko‘nikmalarni aniqlash uchun rasmiy spetsifikatsiya.'),
    {
        ...official, id: 'cefr-writing-criteria', title: 'Multilevel: yangi formatdagi yozish mezonlari', subject: 'Ingliz tili', category: 'cefr', format: 'PDF', grades: [], year: null,
        url: 'https://api-portal.gov.uz/uploads/165/2025/10/13/b260e792-2fc6-630d-5bfe-399a2a0e55b6_media_.pdf', sourceUrl: cefrSource,
        summary: 'Yozma javoblarni rasmiy baholash mezonlari bilan tekshiring. Manbada «yangi format» sifatida berilgan hujjat.',
        yearEvidence: 'Rasmiy sahifa hujjatni yangi format deb belgilaydi. PDFda nashr yili yo‘q; URLdagi 2025 sana nashr dalili emas.', tags: ['CEFR', 'multilevel', 'writing', 'yozish', 'milliy sertifikat'],
    },
    {
        ...official, id: 'cefr-writing-tasks', title: 'Multilevel: yangi yozish topshiriqlari tafsilotlari', subject: 'Ingliz tili', category: 'cefr', format: 'PDF', grades: [], year: null,
        url: 'https://api-portal.gov.uz/uploads/165/2025/10/13/99dfbb36-0f1d-2c70-8a4e-e1382a5f255b_media_.pdf', sourceUrl: cefrSource,
        summary: 'Norasmiy va rasmiy xat, blog yoki forum javobi kabi yozish vazifalarining tuzilishi. So‘z chegaralari va topshiriq talablarini hujjatdan tekshiring.',
        yearEvidence: 'Rasmiy baholash sahifasida yangi format sifatida berilgan; hujjatning o‘zida nashr yili ko‘rsatilmagan.', tags: ['CEFR', 'multilevel', 'writing', 'yozish', 'format', 'milliy sertifikat'],
    },
    {
        ...official, id: 'cefr-speaking-index', title: 'Multilevel: gapirish formati va baholash mezonlari', subject: 'Ingliz tili', category: 'cefr', format: 'Rasmiy sahifa', grades: [], year: null,
        url: cefrSource, sourceUrl: cefrSource,
        summary: 'Gapirishning yangi formati, o‘zbekcha va ruscha mezonlar hamda reyting shkalasiga rasmiy havolalar. Shu sahifadan kerakli hujjatni tanlang.',
        yearEvidence: 'Nashr yili tasdiqlanmagan. Ayrim uzbmb.uz PDF havolalari tekshiruvda vaqtincha ochilmadi; rasmiy hujjatlar sahifasi berildi.', tags: ['CEFR', 'multilevel', 'speaking', 'gapirish', 'milliy sertifikat'],
    },
    {
        ...official, sourceName: 'Oliy ta’lim, fan va innovatsiyalar vazirligi', id: 'admissions-format-2026', title: '2026/2027 qabul: test soni va baholash mezonlari', subject: 'Qabul va umumiy ma’lumot', category: 'admissions', format: 'Rasmiy sahifa', grades: [], year: 2026, yearLabel: '2026/2027 qabul',
        url: admissionsSource, sourceUrl: admissionsSource,
        summary: 'Bakalavriat qabuli uchun 90 ta topshiriq va maksimal 189 ball. Majburiy hamda yo‘nalishga mos fanlar bo‘yicha savollar soni va ballar.',
        yearEvidence: 'Rasmiy xabar 2026-yil 13-martda e’lon qilingan; sarlavha va matnda 2026/2027 qabul yili aniq yozilgan.', tags: ['DTM', 'BMB', 'qabul', 'bakalavriat', 'imtihon', 'ball'],
    },
    {
        ...official, sourceName: 'Oliy ta’lim, fan va innovatsiyalar vazirligi', id: 'admissions-subjects-2026', title: '2026/2027 qabul: yo‘nalishlar va fanlar majmuasi', subject: 'Qabul va umumiy ma’lumot', category: 'admissions', format: 'PDF', grades: [], year: 2026, yearLabel: '2026/2027 qabul',
        url: 'https://api-portal.gov.uz/uploads/7/2026/02/06/dce15004-a615-22cc-280a-ed288d9707ba_media_.pdf', sourceUrl: admissionsSource,
        summary: 'Tanlagan bakalavriat yo‘nalishingizga qaysi fanlar mos kelishini rasmiy jadvaldan tekshiring.',
        yearEvidence: 'PDF sarlavhasida 2026/2027-o‘quv yili qabuli ko‘rsatilgan; havola 2026-yil 13-martdagi rasmiy xabarda berilgan.', tags: ['DTM', 'BMB', 'qabul', 'bakalavriat', 'fanlar majmuasi', 'yo‘nalish'],
    },
    {
        ...official, sourceName: 'Oliy ta’lim, fan va innovatsiyalar vazirligi', id: 'admissions-answer-sheet-2026', title: '2026/2027 qabul: javoblar varaqasi namunasi', subject: 'Qabul va umumiy ma’lumot', category: 'admissions', format: 'JPG', grades: [], year: 2026, yearLabel: '2026/2027 qabul',
        url: 'https://api-portal.gov.uz/uploads/7/2026/03/13/16dbd7ce-2c85-01d4-5dec-f485487838e0_media_.jpg', sourceUrl: admissionsSource,
        summary: 'Javoblarni belgilash tartibi bilan tanishish uchun rasmiy xabarga biriktirilgan javoblar varaqasi tasviri.',
        yearEvidence: 'Namuna 2026/2027 qabuli haqidagi 2026-yil 13-martdagi rasmiy xabarda havola qilingan. Yil konteksti shu xabardan olindi.', tags: ['DTM', 'BMB', 'qabul', 'javoblar varaqasi', 'namuna', 'mock'],
    },
];

export function normalizeNationalSearch(value = '') {
    return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('uz').replace(/[‘’ʻʼ`´']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function filterNationalResources(resources = nationalResources, filters = {}) {
    const { query = '', category = '', subject = '', grade = '', year = '', sort = 'newest' } = filters;
    const terms = normalizeNationalSearch(query).split(/\s+/).filter(Boolean);
    const filtered = resources.filter(resource => {
        if (category && resource.category !== category) return false;
        if (subject && resource.subject !== subject) return false;
        if (grade && !resource.grades.includes(Number(grade))) return false;
        if (year === '2022+' && !(resource.year >= 2022)) return false;
        if (year === 'unknown' && resource.year !== null) return false;
        if (year && year !== 'unknown' && year !== '2022+' && resource.year !== Number(year)) return false;
        const haystack = normalizeNationalSearch([resource.title, resource.subject, resource.summary, resource.sourceName, resource.yearLabel, ...resource.tags, ...resource.grades.map(value => `${value} sinf`)].join(' '));
        return terms.every(term => haystack.includes(term));
    });
    return filtered.sort((a, b) => {
        if (sort === 'subject') return a.subject.localeCompare(b.subject, 'uz') || a.title.localeCompare(b.title, 'uz');
        if (sort === 'title') return a.title.localeCompare(b.title, 'uz');
        if (sort === 'official' && a.sourceType !== b.sourceType) return a.sourceType === 'official' ? -1 : 1;
        // Undated official references always follow known editions, including oldest first.
        if (a.year === null && b.year !== null) return 1;
        if (b.year === null && a.year !== null) return -1;
        return (sort === 'oldest' ? a.year - b.year : b.year - a.year) || a.title.localeCompare(b.title, 'uz');
    });
}

export const NATIONAL_LIBRARY_FILTER_KEYS = ['query', 'category', 'subject', 'grade', 'year', 'sort'];
export function parseNationalLibraryFilters(search = '') {
    const params = new URLSearchParams(search);
    const filters = Object.fromEntries(NATIONAL_LIBRARY_FILTER_KEYS.map(key => [key, params.get(key) || (key === 'sort' ? 'newest' : '')]));
    if (!Object.hasOwn(NATIONAL_RESOURCE_CATEGORIES, filters.category)) filters.category = '';
    if (!nationalResources.some(resource => resource.subject === filters.subject)) filters.subject = '';
    if (!nationalResources.some(resource => resource.grades.includes(Number(filters.grade)))) filters.grade = '';
    if (!['', '2022+', 'unknown', ...nationalResources.filter(resource => resource.year !== null).map(resource => String(resource.year))].includes(filters.year)) filters.year = '';
    if (!['newest', 'oldest', 'official', 'subject', 'title'].includes(filters.sort)) filters.sort = 'newest';
    return filters;
}
