// Starter mathematics subjects (Presidential schools, DTM/BMB and IB Mathematics AA SL foundations)
// had four questions per unit. Add six worked questions and three flashcards per unit, in the same
// language as each course. Units also get a proper order (they were all ord 0 in the local tracks).
const unit = (id, ord, slug, name, questions, cards) => ({ id, ord, slug, name, questions, cards });

export const PRESIDENTIAL_MATHS_BANK_PACK = {
    subjectId: 'focused-local-prep-v1-subject-presidential-mathematics',
    idPrefix: 'focused-presmath-bank',
    questionsOnly: true,
    summary: 'Presidential school starter mathematics had four questions per unit. Add six worked questions and three flashcards per unit in Uzbek, and order the units.',
    units: [
        unit('focused-local-prep-v1-unit-presidential-numbers', 1, 'numbers', '1. Sonlar va kasrlar bilan ishlash', [
            ['Hisoblang: 2/5 + 1/10.', '1/2. Umumiy maxraj 10: 4/10 + 1/10 = 5/10 = 1/2.'],
            ['3,6 × 100 nechaga teng?', '360. 100 ga ko‘paytirganda vergul ikki xona o‘ngga suriladi.'],
            ['72 ning 25 foizini toping.', '18. 25% = 1/4, 72 ÷ 4 = 18.'],
            ['Qaysi biri katta: 0,7 yoki 2/3?', '0,7. 2/3 ≈ 0,667, demak 0,7 katta.'],
            ['Hisoblang: (15 − 3) × 2 − 4 ÷ 2.', '22. Qavs ichi 12, 12 × 2 = 24, 4 ÷ 2 = 2, 24 − 2 = 22.'],
            ['84 va 60 sonlarining eng katta umumiy bo‘luvchisini toping.', '12. 84 = 2² × 3 × 7, 60 = 2² × 3 × 5; umumiy ko‘paytuvchilar 2² × 3 = 12.'],
        ], [
            ['Amallar tartibi', 'Avval qavslar, keyin ko‘paytirish va bo‘lish (chapdan o‘ngga), so‘ng qo‘shish va ayirish.'],
            ['Kasrni o‘nli kasrga aylantirish', 'Suratni maxrajga bo‘lamiz: 3/4 = 3 ÷ 4 = 0,75.'],
            ['10 foizni tez topish', 'Sonni 10 ga bo‘lamiz: 350 ning 10% i 35.'],
        ]),
        unit('focused-local-prep-v1-unit-presidential-word-problems', 2, 'word-problems', '2. Noma’lum son va matnli masalalar', [
            ['Ali Validan 3 baravar ko‘p yong‘oq terdi. Ikkalasi birga 48 ta terdi. Ali nechta terdi?', '36 ta. Vali x, Ali 3x; 4x = 48, x = 12, Ali 3 × 12 = 36.'],
            ['Poyezd 3 soatda 240 km yurdi. Uning tezligi qancha?', '80 km/soat. Tezlik = masofa ÷ vaqt = 240 ÷ 3.'],
            ['Bir son 7 ga bo‘lindi va 4 ayirildi, natija 5 chiqdi. Sonni toping.', '63. Teskari: (5 + 4) × 7 = 63.'],
            ['Kitob 120 betdan iborat. O‘quvchi kuniga 15 betdan o‘qisa, necha kunda tugatadi?', '8 kunda. 120 ÷ 15 = 8.'],
            ['Ota 40 yoshda, o‘g‘li 10 yoshda. Necha yildan keyin ota o‘g‘lidan 3 baravar katta bo‘ladi?', '5 yildan keyin. 40 + x = 3(10 + x), 40 + x = 30 + 3x, x = 5. Tekshirish: 45 = 3 × 15.'],
            ['Ketma-ketlik: 2, 6, 18, 54, ... Keyingi son qaysi?', '162. Har bir son oldingisidan 3 baravar katta.'],
        ], [
            ['Masofa, tezlik va vaqt formulasi', 'Masofa = tezlik × vaqt.'],
            ['“3 baravar ko‘p” masalasini qanday yozamiz?', 'Kichik miqdorni x desak, kattasi 3x bo‘ladi.'],
            ['Javobni tekshirish', 'Topilgan sonni masala shartiga qo‘yib, hamma shart bajarilishini ko‘ramiz.'],
        ]),
        unit('focused-local-prep-v1-unit-presidential-shapes-data', 3, 'shapes-data', '3. Shakllar, o‘lchash va ma’lumotlar', [
            ['Uchburchakning ikki burchagi 50° va 70°. Uchinchi burchagi necha gradus?', '60°. Uchburchak burchaklari yig‘indisi 180°: 180 − 50 − 70 = 60.'],
            ['Kubning qirrasi 3 cm. Hajmini toping.', '27 cm³. V = 3 × 3 × 3.'],
            ['2 km 350 m necha metr?', '2 350 m. 1 km = 1 000 m.'],
            ['5, 8, 8, 10, 14 sonlarining medianasi va modasini toping.', 'Mediana 8 (o‘rtadagi son), moda 8 (eng ko‘p uchragan son).'],
            ['Asosi 10 cm, balandligi 6 cm bo‘lgan uchburchak yuzini toping.', '30 cm². S = (1/2) × 10 × 6.'],
            ['Soat 15:00 da soat millari orasidagi burchak qancha?', '90°. Soat millari 3 ga, minut mili 12 ga qaraydi; har bir soat oralig‘i 30°, 3 × 30 = 90.'],
        ], [
            ['Uchburchak burchaklari yig‘indisi', '180°.'],
            ['Kub hajmi formulasi', 'V = a³, bu yerda a – qirra uzunligi.'],
            ['Mediana', 'Sonlar tartiblanganda o‘rtada turgan qiymat.'],
        ]),
    ],
};

export const DTM_MATHS_BANK_PACK = {
    subjectId: 'focused-local-prep-v1-subject-dtm-mathematics',
    idPrefix: 'focused-dtmmath-bank',
    questionsOnly: true,
    summary: 'DTM/BMB starter mathematics had four questions per unit. Add six worked questions and three flashcards per unit in Uzbek, and order the units.',
    units: [
        unit('focused-local-prep-v1-unit-dtm-numbers', 1, 'numbers', '1. Sonlar, kasrlar, nisbat va foiz', [
            ['Hisoblang: 2⁵ − 3³.', '5. 2⁵ = 32, 3³ = 27, 32 − 27 = 5.'],
            ['√72 ni soddalashtiring.', '6√2. 72 = 36 × 2, √36 = 6.'],
            ['Bir sonning 40% i 56 ga teng. Sonni toping.', '140. 0,4N = 56, N = 56 ÷ 0,4 = 140.'],
            ['Omonat yiliga 20% foiz bilan 2 yil turdi (murakkab foiz). 1 000 000 so‘m qancha bo‘ladi?', '1 440 000 so‘m. 1 000 000 × 1,2² = 1 440 000.'],
            ['0,(3) davriy kasrni oddiy kasrga aylantiring.', '1/3. x = 0,333..., 10x = 3,333..., 9x = 3, x = 1/3.'],
            ['18 va 24 ning eng kichik umumiy karralisini toping.', '72. 18 = 2 × 3², 24 = 2³ × 3; EKUK = 2³ × 3² = 72.'],
        ], [
            ['Murakkab foiz formulasi', 'S = S₀(1 + p/100)ⁿ.'],
            ['Darajalar ko‘paytmasi', 'aᵐ × aⁿ = aᵐ⁺ⁿ.'],
            ['Ildizni soddalashtirish', 'Ildiz ostidagi sonni to‘liq kvadrat va qolgan ko‘paytuvchiga ajratamiz: √50 = 5√2.'],
        ]),
        unit('focused-local-prep-v1-unit-dtm-algebra', 2, 'algebra', '2. Tenglamalar, ifodalar va funksiyalar', [
            ['Tenglamalar sistemasini yeching: 2x + y = 7, x − y = 2.', 'x = 3, y = 1. Qo‘shamiz: 3x = 9, x = 3; y = 7 − 6 = 1.'],
            ['x² − 5x + 6 < 0 tengsizlikni yeching.', '2 < x < 3. Ildizlar 2 va 3; parabola tarmoqlari yuqoriga, ildizlar orasida manfiy.'],
            ['(a + b)² − (a − b)² ifodani soddalashtiring.', '4ab. a² + 2ab + b² − (a² − 2ab + b²) = 4ab.'],
            ['f(x) = 3x − 2 funksiyaga teskari funksiyani toping.', 'f⁻¹(x) = (x + 2)/3. y = 3x − 2 dan x = (y + 2)/3.'],
            ['Viyet teoremasi bo‘yicha x² − 8x + 15 = 0 ildizlari yig‘indisi va ko‘paytmasi?', 'Yig‘indi 8, ko‘paytma 15 (ildizlar 3 va 5).'],
            ['y = x² − 4x + 1 parabolaning uchini toping.', '(2; −3). x = −b/2a = 4/2 = 2, y = 4 − 8 + 1 = −3.'],
        ], [
            ['Kvadrat tenglama diskriminanti', 'D = b² − 4ac; D > 0 ikki ildiz, D = 0 bitta ildiz, D < 0 haqiqiy ildiz yo‘q.'],
            ['Viyet teoremasi (x² + px + q = 0)', 'x₁ + x₂ = −p, x₁ × x₂ = q.'],
            ['Parabola uchining abssissasi', 'x = −b ÷ 2a.'],
        ]),
        unit('focused-local-prep-v1-unit-dtm-geometry', 3, 'geometry', '3. Geometriya va o‘lchov birliklari', [
            ['Muntazam oltiburchakning har bir ichki burchagi necha gradus?', '120°. Ichki burchaklar yig‘indisi (6 − 2) × 180 = 720, 720 ÷ 6 = 120.'],
            ['Silindrning radiusi 2 cm, balandligi 5 cm. Hajmini π orqali toping.', '20π cm³. V = πr²h = π × 4 × 5.'],
            ['Uchburchak tomonlari 7, 8, 9. Bu uchburchak o‘tkir, to‘g‘ri yoki o‘tmas burchaklimi?', 'O‘tkir burchakli. Eng katta tomon kvadrati 81, qolganlar kvadratlari yig‘indisi 49 + 64 = 113 > 81.'],
            ['Romb diagonallari 10 cm va 24 cm. Yuzini va tomonini toping.', 'Yuza 120 cm², tomon 13 cm. S = d₁d₂/2; tomon √(5² + 12²) = 13.'],
            ['Doiraning yuzi 49π cm². Uning uzunligi (aylana uzunligi) qancha?', '14π cm. r² = 49, r = 7, C = 2πr = 14π.'],
            ['1 litr necha cm³?', '1 000 cm³. 1 l = 1 dm³ = 10³ cm³.'],
        ], [
            ['n burchakli qavariq ko‘pburchak ichki burchaklari yig‘indisi', '(n − 2) × 180°.'],
            ['Romb yuzi', 'Diagonallar ko‘paytmasining yarmi: S = d₁d₂/2.'],
            ['Silindr hajmi', 'V = πr²h.'],
        ]),
    ],
};

export const IB_AA_SL_BANK_PACK = {
    subjectId: 'focused-continuation-v1-subject-ib-maths-aa-sl-foundations',
    idPrefix: 'focused-ibaa-bank',
    questionsOnly: true,
    summary: 'IB Mathematics AA SL foundation lessons had four questions per topic. Add six worked questions and three flashcards per topic.',
    units: [
        unit('focused-continuation-v1-unit-ib-maths-sequences', 1, 'sequences', '1 · Sequences and sums — foundation', [
            ['The 3rd term of an arithmetic sequence is 11 and the 8th term is 31. Find u₁ and d.', 'u₁ + 2d = 11 and u₁ + 7d = 31, so 5d = 20, d = 4, u₁ = 3.'],
            ['Find the number of terms in 5, 9, 13, …, 201.', 'uₙ = 5 + 4(n − 1) = 201, so 4(n − 1) = 196, n = 50.'],
            ['A geometric sequence has u₂ = 6 and u₅ = 162. Find r and u₁.', 'r³ = 162 ÷ 6 = 27, so r = 3 and u₁ = 2.'],
            ['Evaluate the sum from k = 1 to 10 of (2k + 1).', 'Arithmetic: first 3, last 21, 10 terms. Sum = 10(3 + 21)/2 = 120.'],
            ['£2000 is invested at 4% per year compound interest. Find the value after 5 years to the nearest pound.', '2000 × 1.04⁵ = 2433.31…, so £2433.'],
            ['Find the coefficient of x³ in (2 + x)⁵.', '⁵C₃ × 2² × x³ = 10 × 4 = 40.'],
        ], [
            ['Arithmetic series sum', 'Sₙ = n/2 (2u₁ + (n − 1)d) = n/2 (u₁ + uₙ).'],
            ['Compound interest model', 'FV = PV(1 + r/100)ⁿ for n years at r% per year.'],
            ['Binomial coefficient ⁿCᵣ', 'n! ÷ (r!(n − r)!), the number of ways to choose r from n.'],
        ]),
        unit('focused-continuation-v1-unit-ib-maths-functions', 2, 'functions', '2 · Functions and inverse functions — foundation', [
            ['State the range of f(x) = x² − 6x + 10.', 'f(x) = (x − 3)² + 1, so the range is f(x) ≥ 1.'],
            ['Describe the transformation from y = f(x) to y = f(x − 2) + 3.', 'Translation by the vector (2, 3): 2 right and 3 up.'],
            ['Find the vertical and horizontal asymptotes of y = (2x + 1)/(x − 3).', 'Vertical x = 3; horizontal y = 2.'],
            ['Solve f(x) = f⁻¹(x) for f(x) = 2x − 3.', 'For a line, the intersection lies on y = x: 2x − 3 = x, so x = 3.'],
            ['Given f(x) = x + 1 and g(x) = 1/x, solve (g ∘ f)(x) = 1/4.', '1/(x + 1) = 1/4, so x + 1 = 4 and x = 3.'],
            ['Is f(x) = x² on all real numbers one-to-one? How can it be given an inverse?', 'No: f(2) = f(−2). Restrict the domain to x ≥ 0; then f⁻¹(x) = √x.'],
        ], [
            ['Vertex form of a quadratic', 'f(x) = a(x − h)² + k, with vertex (h, k).'],
            ['Graph of an inverse function', 'Reflection of y = f(x) in the line y = x.'],
            ['Horizontal asymptote of (ax + b)/(cx + d)', 'y = a/c.'],
        ]),
        unit('focused-continuation-v1-unit-ib-maths-calculus', 3, 'calculus', '3 · Differentiation and optimisation — foundation', [
            ['Differentiate f(x) = 3/x² + √x.', 'f(x) = 3x⁻² + x^½, so f′(x) = −6x⁻³ + ½x^(−½) = −6/x³ + 1/(2√x).'],
            ['Find the equation of the normal to y = x³ at x = 1.', 'Gradient of tangent 3, so normal gradient −1/3. Point (1, 1): y − 1 = −⅓(x − 1).'],
            ['Find the interval on which f(x) = x³ − 3x is decreasing.', 'f′(x) = 3x² − 3 < 0 when −1 < x < 1.'],
            ['Integrate ∫ (6x² − 4x + 1) dx.', '2x³ − 2x² + x + C.'],
            ['Find the area under y = 3x² from x = 0 to x = 2.', '∫₀² 3x² dx = [x³]₀² = 8 square units.'],
            ['A particle has displacement s = t³ − 6t² + 9t. When is it at rest?', 'v = 3t² − 12t + 9 = 3(t − 1)(t − 3) = 0, so t = 1 and t = 3.'],
        ], [
            ['Gradient of a normal', 'The negative reciprocal of the tangent gradient: −1/f′(a).'],
            ['Increasing and decreasing functions', 'f′(x) > 0 increasing; f′(x) < 0 decreasing.'],
            ['Velocity and acceleration from displacement', 'v = ds/dt; a = dv/dt.'],
        ]),
    ],
};
