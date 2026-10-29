// Original deterministic QA work. These pen strokes are synthetic, not a
// photograph, real student's work, or evidence of real-world OCR accuracy.
import sharp from 'sharp';

export const CHECKER_QUESTIONS = [{ id: 1, type: 'short', text: 'Solve 2x + 3 = 11. Show your working.', marks: 2 }];
export const CHECKER_SCHEME = [{ questionId: 1, totalMarks: 2, answers: '2x = 8; x = 4.', markAllocation: 'Award one method mark for subtracting 3 from both sides to obtain 2x = 8, and one answer mark for x = 4.', criteria: [
    { id: 'method', description: 'Subtract 3 from both sides to obtain 2x = 8.', marks: 1, partLabel: '' },
    { id: 'answer', description: 'Give x = 4.', marks: 1, partLabel: '' },
] }];
export const CHECKER_TYPED_ANSWER = '2x + 3 = 11\n2x = 8\nx = 4';
const strokes = {
    '1': ['M15 21 L29 8 L29 78', 'M12 79 L47 79'],
    '2': ['M8 24 C12 0 48 0 50 23 C50 42 18 50 8 77 L52 77'],
    '3': ['M8 14 C28 0 56 8 47 28 C44 37 29 39 23 39 C56 36 62 79 29 81 C17 81 10 77 5 71'],
    '4': ['M41 6 L8 56 L53 56', 'M41 6 L41 82'],
    '8': ['M29 41 C-2 34 5 2 31 5 C57 6 55 34 29 41 C-2 48 3 82 31 81 C60 80 59 47 29 41'],
    x: ['M9 23 L48 78', 'M48 23 L8 77'],
    '+': ['M4 43 L52 43', 'M28 18 L28 69'],
    '=': ['M5 32 L51 32', 'M5 53 L51 53'],
    ')': ['M12 6 C43 27 43 58 11 81'],
};
function line(text, y, x = 125) {
    return `<g transform="translate(${x} ${y})">${[...text].map((character, index) => (strokes[character] || []).map(path => `<path d="${path}" transform="translate(${index * 65} 0)"/>`).join('')).join('')}</g>`;
}
export function checkerHandwritingSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="650" viewBox="0 0 1000 650"><rect width="1000" height="650" fill="#fcfbf6"/><g stroke="#dbe2ec" stroke-width="1">${[180,325,470,615].map(y => `<path d="M45 ${y} H950"/>`).join('')}</g><g fill="none" stroke="#214d85" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" transform="rotate(-1 500 325)">${line('1) 2x+3=11',83,78)}${line('2x=8',227,212)}${line('x=4',371,278)}</g></svg>`;
}
export async function checkerImageFixtures() {
    const [handwriting, unreadable] = await Promise.all([
        sharp(Buffer.from(checkerHandwritingSVG())).png().toBuffer(),
        sharp({ create: { width: 1000, height: 650, channels: 3, background: '#fafafa' } }).png().toBuffer(),
    ]);
    const file = (name, bytes) => ({ name, type: 'image/png', base64: bytes.toString('base64') });
    return {
        handwriting: file('synthetic-pen-strokes-original-qa.png', handwriting),
        unreadable: file('blank-original-qa.png', unreadable),
    };
}
