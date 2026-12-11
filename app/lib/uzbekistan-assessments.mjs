const tr = (en, uz, ru) => ({ en, uz, ru });

export const UZBEKISTAN_PRACTICE = '/mock-exams/uzbekistan';
export const UZBEKISTAN_ANNOUNCEMENT = 'https://president.uz/oz/lists/view/9929';

export const assessmentTracks = {
    4: {
        title: tr('Grade 4 skills diagnostic', '4-sinf bilim va ko‘nikmalar diagnostikasi', 'Диагностика навыков для 4-го класса'),
        description: tr('Check foundational skills in mathematics, science, English and reading.', 'Matematika, tabiiy fanlar, ingliz tili va o‘qish savodxonligi bo‘yicha asosiy ko‘nikmalarni tekshiring.', 'Проверьте базовые навыки по математике, естествознанию, английскому языку и чтению.'),
    },
    7: {
        title: tr('Grade 7 reasoning and interests', '7-sinf mantiqiy fikrlash va qiziqishlar', 'Мышление и интересы в 7-м классе'),
        description: tr('Practise data interpretation, planning, spatial thinking and logical reasoning. Reflect on the activities that interest you.', 'Ma’lumotlarni tahlil qilish, rejalash, fazoviy va mantiqiy fikrlashni mashq qiling. Sizni qiziqtirgan faoliyat haqida o‘ylab ko‘ring.', 'Попрактикуйтесь в анализе данных, планировании, пространственном и логическом мышлении. Подумайте, какие занятия вам интересны.'),
    },
    9: {
        title: tr('Grade 9 Basic State Exam readiness', '9-sinf asosiy davlat imtihoniga tayyorgarlik', 'Подготовка к основному госэкзамену в 9-м классе'),
        description: tr('A short maths set on algebra, functions, geometry, data and probability.', 'Algebra, funksiyalar, geometriya, ma’lumotlar va ehtimollik bo‘yicha qisqa matematika mashqi.', 'Короткая тренировка по алгебре, функциям, геометрии, данным и вероятности.'),
    },
    11: {
        title: tr('Grade 11 YaDI readiness', '11-sinf YaDIga tayyorgarlik', 'Подготовка к единому госэкзамену в 11-м классе'),
        description: tr('A short maths set on functions, logarithms, calculus, geometry and probability.', 'Funksiyalar, logarifmlar, matematik analiz, geometriya va ehtimollik bo‘yicha qisqa mashq.', 'Короткая тренировка по функциям, логарифмам, математическому анализу, геометрии и вероятности.'),
    },
};

export const assessmentTopics = {
    number: tr('Number and arithmetic', 'Sonlar va arifmetika', 'Числа и арифметика'),
    measurement: tr('Measurement', 'O‘lchash', 'Измерения'),
    science: tr('Natural science', 'Tabiiy fanlar', 'Естествознание'),
    english: tr('English', 'Ingliz tili', 'Английский язык'),
    reading: tr('Reading literacy', 'O‘qish savodxonligi', 'Читательская грамотность'),
    data: tr('Interpreting data', 'Ma’lumotlarni tahlil qilish', 'Анализ данных'),
    planning: tr('Planning', 'Rejalash', 'Планирование'),
    spatial: tr('Spatial thinking', 'Fazoviy fikrlash', 'Пространственное мышление'),
    reasoning: tr('Logical reasoning', 'Mantiqiy fikrlash', 'Логическое мышление'),
    algebra: tr('Algebra', 'Algebra', 'Алгебра'),
    functions: tr('Functions', 'Funksiyalar', 'Функции'),
    geometry: tr('Geometry', 'Geometriya', 'Геометрия'),
    probability: tr('Probability', 'Ehtimollik', 'Вероятность'),
    calculus: tr('Calculus', 'Matematik analiz', 'Математический анализ'),
};

export const assessmentLanguage = language => ['en', 'uz', 'ru'].includes(language) ? language : 'en';
export const assessmentHref = grade => UZBEKISTAN_PRACTICE + '/' + grade;

export function buildAssessmentExam(grade, { minutes, questions }) {
    const options = ['A', 'B', 'C', 'D'];
    const track = assessmentTracks[grade];
    return {
        slug: 'uzbekistan-' + grade, kind: 'topic', minutes,
        title: track.title.en, description: track.description.en, qualification: 'Uzbekistan',
        scope: 'Original FocusED practice', instructions: ['Choose one answer per question.'],
        questions: questions.map(({ id, domain, correct, prompt, explanation }) => ({
            id, domain, type: 'choice', options, answers: [options[correct]], prompt: prompt.en, explanation: explanation.en,
        })),
    };
}
