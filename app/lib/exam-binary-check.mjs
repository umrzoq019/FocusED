// A deliberately narrow check for unambiguous unsigned decimal-to-binary
// conversion prompts. Unsupported wording or answer formats remain unverified;
// this is not a general-purpose mathematical or educational accuracy check.
const labelKey = label => String(label || '').replace(/[()\s.]/g, '').toLowerCase();

function conversionPrompt(text) {
    const match = String(text || '').match(/^\s*convert\b[^.?!;]{0,120}\b(?:denary|decimal)(?:\s+(?:number|value|integer))?\s+(\d+)\s+(?:in)?to\s+an?\s+(\d{1,3})[- ]bit\s+unsigned\s+binary\b/i);
    if (!match) return null;
    const width = Number(match[2]);
    if (width < 1 || width > 256 || match[1].length > 80) return null;
    const value = BigInt(match[1]);
    if (value >= (1n << BigInt(width))) return null;
    return { width, expected: value.toString(2).padStart(width, '0') };
}

function answerForPart(answers, label) {
    if (!label) return String(answers || '');
    const target = labelKey(label);
    if (!/^[a-z]$/.test(target)) return '';
    const entries = [...String(answers || '').matchAll(/(?:^|\s)\(([a-z])\)\s*/gi)];
    const index = entries.findIndex(entry => entry[1].toLowerCase() === target);
    if (index < 0) return '';
    const start = entries[index].index + entries[index][0].length;
    return String(answers).slice(start, entries[index + 1]?.index ?? undefined);
}

function assertedFinalWords(text, width, fromCriterion = false) {
    const raw = String(text || '');
    // Multiple width-sized words may be steps rather than final answers. Never
    // infer which is final: defer these cases to the teacher.
    const allWords = [...raw.matchAll(new RegExp(`(?<![0-9])[01]{${width}}(?![0-9])`, 'g'))];
    if (allWords.length !== 1) return [];
    const word = `([01]{${width}})`;
    const patterns = [
        new RegExp(`\\b${word}\\b\\s+(?:in|as)\\s+(?:an?\\s+)?${width}[- ]bit\\b`, 'gi'),
        new RegExp(`^\\s*(?:0b)?${word}\\s*[.!]?\\s*$`, 'gi'),
    ];
    if (fromCriterion && /\b(?:correct|final)\b[^.]{0,80}\b(?:binary|word|representation)\b/i.test(raw)) {
        patterns.push(new RegExp(`\\((?:0b)?${word}\\)`, 'gi'));
    }
    return patterns.flatMap(pattern => [...raw.matchAll(pattern)].map(match => match[1]));
}

// Return the first independently proven mismatch; null does not mean verified.
export function findUnsignedBinaryKeyMismatch(questions, markScheme) {
    for (const question of questions || []) {
        const scheme = (markScheme || []).find(row => String(row.questionId) === String(question.id));
        if (!scheme) continue;
        const parts = question.parts?.length ? question.parts : [{ label: '', text: question.text }];
        for (const part of parts) {
            const conversion = conversionPrompt(part.text);
            if (!conversion) continue;
            const answers = assertedFinalWords(answerForPart(scheme.answers, part.label), conversion.width);
            const criteria = (scheme.criteria || []).filter(row => labelKey(row.partLabel) === labelKey(part.label));
            const words = [...answers, ...criteria.flatMap(row => assertedFinalWords(row.description, conversion.width, true))];
            if (words.some(word => word !== conversion.expected)) return { questionId: question.id, partLabel: part.label || '' };
        }
    }
    return null;
}
