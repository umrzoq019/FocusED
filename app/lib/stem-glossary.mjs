// Original FocusED bilingual STEM glossary for learners studying in English
// who want quick Uzbek (Latin) or Russian technical equivalents.

export const STEM_GLOSSARY = Object.freeze([
  { en: 'velocity', subject: 'Physics', uz: 'tezlik (vektor)', ru: 'скорость (векторная)' },
  { en: 'acceleration', subject: 'Physics', uz: 'tezlanish', ru: 'ускорение' },
  { en: 'momentum', subject: 'Physics', uz: 'impuls', ru: 'импульс' },
  { en: 'electric field', subject: 'Physics', uz: 'elektr maydoni', ru: 'электрическое поле' },
  { en: 'wavelength', subject: 'Physics', uz: "to'lqin uzunligi", ru: 'длина волны' },
  { en: 'equilibrium', subject: 'Physics', uz: 'muvozanat', ru: 'равновесие' },
  { en: 'derivative', subject: 'Mathematics', uz: 'hosila', ru: 'производная' },
  { en: 'integral', subject: 'Mathematics', uz: 'integral', ru: 'интеграл' },
  { en: 'gradient', subject: 'Mathematics', uz: 'burchak koeffitsiyenti / gradient', ru: 'угловой коэффициент / градиент' },
  { en: 'probability', subject: 'Mathematics', uz: 'ehtimollik', ru: 'вероятность' },
  { en: 'variance', subject: 'Mathematics', uz: 'dispersiya', ru: 'дисперсия' },
  { en: 'logarithm', subject: 'Mathematics', uz: 'logarifm', ru: 'логарифм' },
  { en: 'algorithm', subject: 'Computer Science', uz: 'algoritm', ru: 'алгоритм' },
  { en: 'recursion', subject: 'Computer Science', uz: 'rekursiya', ru: 'рекурсия' },
  { en: 'binary search', subject: 'Computer Science', uz: 'ikkilik qidiruv', ru: 'бинарный поиск' },
  { en: 'complexity', subject: 'Computer Science', uz: 'murakkablik', ru: 'сложность' },
  { en: 'enthalpy', subject: 'Chemistry', uz: 'entalpiya', ru: 'энтальпия' },
  { en: 'catalyst', subject: 'Chemistry', uz: 'katalizator', ru: 'катализатор' },
  { en: 'oxidation', subject: 'Chemistry', uz: 'oksidlanish', ru: 'окисление' },
  { en: 'mitosis', subject: 'Biology', uz: 'mitoz', ru: 'митоз' },
  { en: 'osmosis', subject: 'Biology', uz: 'osmos', ru: 'осмос' },
  { en: 'homeostasis', subject: 'Biology', uz: 'gomeostaz', ru: 'гомеостаз' },
]);

export function lookupStemTerm(query = '', targetLang = 'uz') {
  const q = String(query).trim().toLowerCase();
  if (!q) return [];
  const lang = targetLang === 'ru' ? 'ru' : 'uz';
  return STEM_GLOSSARY
    .filter(entry =>
      entry.en.toLowerCase().includes(q) ||
      entry.uz.toLowerCase().includes(q) ||
      entry.ru.toLowerCase().includes(q) ||
      entry.subject.toLowerCase().includes(q)
    )
    .map(entry => ({
      en: entry.en,
      subject: entry.subject,
      translation: entry[lang],
      lang,
    }));
}
