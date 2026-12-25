// Pure Uzbek script normalization & transliteration module.
// Supports standard Latin (o', g', sh, ch), Cyrillic, and 2027 reformed Latin (Ö, Ğ, Ş, Ç).

const APOSTROPHES = /[\u2018\u2019\u02BB\u02BC\u0060\u00B4]/g;

const LATIN_TO_2027 = [
  [/O'/g, 'Ö'], [/o'/g, 'ö'],
  [/G'/g, 'Ğ'], [/g'/g, 'ğ'],
  [/Sh/g, 'Ş'], [/SH/g, 'Ş'], [/sh/g, 'ş'],
  [/Ch/g, 'Ç'], [/CH/g, 'Ç'], [/ch/g, 'ç'],
];

const REFORM_2027_TO_LATIN = [
  [/Ö/g, "O'"], [/ö/g, "o'"],
  [/Ğ/g, "G'"], [/ğ/g, "g'"],
  [/Ş/g, 'Sh'], [/ş/g, 'sh'],
  [/Ç/g, 'Ch'], [/ç/g, 'ch'],
];

const LATIN_DIGRAPHS_TO_CYR = [
  [/O'/g, 'Ў'], [/o'/g, 'ў'],
  [/G'/g, 'Ғ'], [/g'/g, 'ғ'],
  [/Sh/g, 'Ш'], [/SH/g, 'Ш'], [/sh/g, 'ш'],
  [/Ch/g, 'Ч'], [/CH/g, 'Ч'], [/ch/g, 'ч'],
  [/Ng/g, 'Нг'], [/NG/g, 'НГ'], [/ng/g, 'нг'],
  [/Ya/g, 'Я'], [/YA/g, 'Я'], [/ya/g, 'я'],
  [/Yu/g, 'Ю'], [/YU/g, 'Ю'], [/yu/g, 'ю'],
  [/Yo/g, 'Ё'], [/YO/g, 'Ё'], [/yo/g, 'ё'],
  [/Ye/g, 'Е'], [/YE/g, 'Е'], [/ye/g, 'е'],
];

const LATIN_CHAR_TO_CYR = {
  A: 'А', a: 'а', B: 'Б', b: 'б', D: 'Д', d: 'д', E: 'Е', e: 'е',
  F: 'Ф', f: 'ф', G: 'Г', g: 'г', H: 'Ҳ', h: 'ҳ', I: 'И', i: 'и',
  J: 'Ж', j: 'ж', K: 'К', k: 'к', L: 'Л', l: 'л', M: 'М', m: 'м',
  N: 'Н', n: 'н', O: 'О', o: 'о', P: 'П', p: 'п', Q: 'Қ', q: 'қ',
  R: 'Р', r: 'р', S: 'С', s: 'с', T: 'Т', t: 'т', U: 'У', u: 'у',
  V: 'В', v: 'в', X: 'Х', x: 'х', Y: 'Й', y: 'й', Z: 'З', z: 'з',
  "'": 'ъ',
};

const CYR_TO_LATIN = {
  А: 'A', а: 'a', Б: 'B', б: 'b', В: 'V', в: 'v', Г: 'G', г: 'g',
  Д: 'D', д: 'd', Е: 'E', е: 'e', Ё: 'Yo', ё: 'yo', Ж: 'J', ж: 'j',
  З: 'Z', з: 'z', И: 'I', и: 'i', Й: 'Y', й: 'y', К: 'K', к: 'k',
  Л: 'L', л: 'l', М: 'M', м: 'm', Н: 'N', н: 'n', О: 'O', о: 'o',
  П: 'P', п: 'p', Р: 'R', р: 'r', С: 'S', с: 's', Т: 'T', т: 't',
  У: 'U', у: 'u', Ф: 'F', ф: 'f', Х: 'X', х: 'x', Ц: 'Ts', ц: 'ts',
  Ч: 'Ch', ч: 'ch', Ш: 'Sh', ш: 'sh', Ъ: "'", ъ: "'", Ь: '', ь: '',
  Э: 'E', э: 'e', Ю: 'Yu', ю: 'yu', Я: 'Ya', я: 'ya',
  Ў: "O'", ў: "o'", Қ: 'Q', қ: 'q', Ғ: "G'", ғ: "g'", Ҳ: 'H', ҳ: 'h',
};

export function normalizeApostrophes(input = '') {
  return String(input).replace(APOSTROPHES, "'");
}

export function detectUzScript(input = '') {
  const text = String(input);
  if (/[\u0400-\u04FF]/.test(text)) return 'cyrillic';
  if (/[ÖöĞğŞşÇç]/.test(text)) return 'latin-2027';
  return 'latin';
}

export function latinTo2027(input = '') {
  let out = normalizeApostrophes(input);
  for (const [pattern, replacement] of LATIN_TO_2027) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function reform2027ToLatin(input = '') {
  let out = String(input);
  for (const [pattern, replacement] of REFORM_2027_TO_LATIN) {
    out = out.replace(pattern, replacement);
  }
  return normalizeApostrophes(out);
}

export function cyrillicToLatin(input = '') {
  const text = String(input);
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    out += CYR_TO_LATIN[ch] !== undefined ? CYR_TO_LATIN[ch] : ch;
  }
  return out;
}

export function latinToCyrillic(input = '') {
  let text = reform2027ToLatin(input);
  for (const [pattern, replacement] of LATIN_DIGRAPHS_TO_CYR) {
    text = text.replace(pattern, replacement);
  }
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    out += LATIN_CHAR_TO_CYR[ch] !== undefined ? LATIN_CHAR_TO_CYR[ch] : ch;
  }
  return out;
}

export function convertUzScript(input = '', target = 'latin') {
  const source = detectUzScript(input);
  if (target === 'cyrillic') return source === 'cyrillic' ? String(input) : latinToCyrillic(input);
  if (target === 'latin-2027') {
    const base = source === 'cyrillic' ? cyrillicToLatin(input) : input;
    return latinTo2027(base);
  }
  if (source === 'cyrillic') return cyrillicToLatin(input);
  if (source === 'latin-2027') return reform2027ToLatin(input);
  return normalizeApostrophes(input);
}
