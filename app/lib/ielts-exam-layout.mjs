// Keep authored text and response identity intact when placing an answer in a
// question. Splitting only the first intentional blank prevents replacement of
// punctuation, mathematics or later blanks in future authored material.
export function inlineAnswerParts(prompt) {
    const text = typeof prompt === 'string' ? prompt : '';
    const blank = /_{3,}/.exec(text);
    return blank ? { before: text.slice(0, blank.index), after: text.slice(blank.index + blank[0].length), hasBlank: true } : { before: text, after: '', hasBlank: false };
}

export function readingResponseKind(question) {
    if (question.type !== 'choice') return inlineAnswerParts(question.prompt).hasBlank ? 'completion' : 'short';
    if (question.domain === 'Matching headings') return 'heading';
    if (question.options?.length === 3 && question.options.every(option => /^(true|false|not given|yes|no)$/i.test(option.trim()))) return 'judgement';
    return 'choice';
}

export function readingQuestionGroups(exam, passageId) {
    const groups = [];
    exam.questions.forEach((question, index) => {
        if (question.passageId !== passageId) return;
        const kind = readingResponseKind(question);
        const key = JSON.stringify([kind, question.answerInstructions || '', kind === 'heading' ? question.options : []]);
        let group = groups.at(-1);
        if (!group || group.key !== key || group.to !== index) {
            group = { key, kind, from: index + 1, to: index + 1, instructions: question.answerInstructions || (kind === 'judgement' ? 'Decide whether each statement agrees with the passage. Select one response for each statement.' : kind === 'choice' ? 'Choose ONE answer for each question.' : 'Answer each question using words from the passage.'), options: kind === 'heading' ? question.options : [], items: [] };
            groups.push(group);
        }
        group.to = index + 1;
        group.items.push({ question, index });
    });
    return groups;
}
