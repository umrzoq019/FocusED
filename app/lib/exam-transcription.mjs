import { ExamValidationError, normalizeAnswers, MAX_EXAM_FILES } from './exam-validation.mjs';

const statuses = new Set(['clear', 'uncertain', 'unreadable', 'blank']);
const compact = value => String(value || '').replace(/\s+/g, ' ').trim();
const keyFor = row => row.partLabel ? `${row.questionId}_${row.partLabel}` : row.questionId;

export function transcriptionSlots(questions = null) {
    if (!questions) return [{ questionId: 'paper', partLabel: '' }];
    const slots = questions.flatMap(question => question.parts?.length
        ? question.parts.map(part => ({ questionId: String(question.id), partLabel: String(part.label) }))
        : [{ questionId: String(question.id), partLabel: '' }]);
    if (slots.length > 150 || new Set(slots.map(keyFor)).size !== slots.length) throw new ExamValidationError('Use at most 150 distinct question or part answer fields for document checking.');
    return slots;
}

export function transcriptionOutputSchema(questions = null) {
    const count = transcriptionSlots(questions).length;
    return { type: 'object', required: ['transcriptions'], properties: {
        error: { type: 'string' },
        transcriptions: { type: 'array', minItems: count, maxItems: count, items: {
            type: 'object', required: ['questionId', 'partLabel', 'text', 'status', 'sourceFiles', 'note'], properties: {
                questionId: { type: 'string', maxLength: 80 }, partLabel: { type: 'string', maxLength: 80 },
                text: { type: 'string', maxLength: questions ? 15000 : 40000 }, status: { type: 'string', enum: [...statuses] },
                sourceFiles: { type: 'array', maxItems: MAX_EXAM_FILES, items: { type: 'integer', minimum: 1, maximum: MAX_EXAM_FILES } },
                sourcePages: { type: 'array', maxItems: 20, items: { type: 'object', required: ['fileIndex', 'page'], properties: { fileIndex: { type: 'integer', minimum: 1, maximum: MAX_EXAM_FILES }, page: { type: ['integer', 'null'], minimum: 1, maximum: 1000 } } } },
                note: { type: 'string', maxLength: 500 },
            },
        } },
    } };
}

export function normalizePaperTranscription(data, { questions = null, fileCount }) {
    if (data?.error) throw new ExamValidationError(String(data.error).slice(0, 500), 422);
    const slots = transcriptionSlots(questions), rows = data?.transcriptions;
    if (!Number.isInteger(fileCount) || fileCount < 1 || fileCount > MAX_EXAM_FILES || !Array.isArray(rows) || rows.length !== slots.length) throw new ExamValidationError('The document readback was incomplete. No marks were created; retry with clearer pages or typed answers.', 502);
    const expected = new Map(slots.map(slot => [keyFor(slot), slot])), seen = new Set();
    let totalText = 0;
    const transcriptions = rows.map(row => {
        if (!row || typeof row.questionId !== 'string' || typeof row.partLabel !== 'string' || typeof row.text !== 'string' || row.text.length > (questions ? 15000 : 40000) || !statuses.has(row.status) || typeof row.note !== 'string' || row.note.length > 500 || !Array.isArray(row.sourceFiles) || row.sourceFiles.length > fileCount || new Set(row.sourceFiles).size !== row.sourceFiles.length || row.sourceFiles.some(index => !Number.isInteger(index) || index < 1 || index > fileCount)) throw new ExamValidationError('The document readback has invalid evidence labels. No score was saved.', 502);
        const key = keyFor(row), slot = expected.get(key);
        if (!slot || slot.questionId !== row.questionId || slot.partLabel !== row.partLabel || seen.has(key)) throw new ExamValidationError('The document readback refers to an unknown or duplicate question or part. No score was saved.', 502);
        seen.add(key); totalText += row.text.length;
        if (totalText > 80000 || row.status === 'blank' && row.text.trim() || row.status === 'clear' && (!row.text.trim() || !row.sourceFiles.length)) throw new ExamValidationError('The document readback is inconsistent or too large. No score was saved.', 502);
        const sourcePages = row.sourcePages ?? [];
        if (!Array.isArray(sourcePages) || sourcePages.length > 20 || sourcePages.some(ref => !ref || !row.sourceFiles.includes(ref.fileIndex) || ref.page !== null && (!Number.isInteger(ref.page) || ref.page < 1 || ref.page > 1000))) throw new ExamValidationError('The document readback has an invalid page reference. No score was saved.', 502);
        return { questionId: row.questionId, partLabel: row.partLabel, text: row.text, status: row.status, sourceFiles: [...row.sourceFiles], sourcePages: sourcePages.map(ref => ({ fileIndex: ref.fileIndex, page: ref.page })), note: row.note };
    });
    const byKey = new Map(transcriptions.map(row => [keyFor(row), row]));
    const ordered = slots.map(slot => byKey.get(keyFor(slot)));
    const reviewIssues = ordered.filter(row => ['uncertain', 'unreadable'].includes(row.status) || /\[(?:unclear|illegible|unreadable)\]/i.test(row.text)).map(row => ({ questionId: row.questionId, partLabel: row.partLabel, status: row.status === 'clear' ? 'uncertain' : row.status, reason: row.note || 'This answer could not be read unambiguously. Check the original page and correct the transcription.' }));
    if (!ordered.some(row => row.text.trim())) reviewIssues.push({ questionId: questions ? '' : 'paper', partLabel: '', status: 'unreadable', reason: 'No readable student work was extracted. Supply clearer pages or type the answers; no blank-paper score was inferred.' });
    const extractedAnswers = Object.create(null);
    if (questions) for (const row of ordered) extractedAnswers[keyFor(row)] = row.text;
    return { transcriptions: ordered, extractedAnswers, extractedPaperText: questions ? '' : ordered[0].text, reviewIssues, requiresTranscriptionReview: reviewIssues.length > 0 };
}

export function transcriptionSourceConflicts(studentAnswers, questions, transcription) {
    normalizeAnswers(studentAnswers, questions);
    const typed = Object.assign(Object.create(null), Object.fromEntries(Array.isArray(studentAnswers) ? studentAnswers.map(row => [String(row.questionId), row.answer]) : Object.entries(studentAnswers)));
    return transcription.transcriptions.filter(row => {
        if (!row.text.trim()) return false;
        const sameField = typed[keyFor(row)] || '';
        if (sameField.trim() && compact(sameField) !== compact(row.text)) return true;
        if (row.partLabel) {
            const whole = typed[row.questionId] || '';
            return whole.trim() && compact(whole) !== compact(row.text);
        }
        const question = questions.find(item => String(item.id) === row.questionId);
        return (question?.parts || []).some(part => String(typed[`${row.questionId}_${part.label}`] || '').trim());
    }).map(row => ({ questionId: row.questionId, partLabel: row.partLabel, status: 'uncertain', reason: 'Typed and scanned work overlap with different text. Compare both sources and provide one confirmed answer; no semantic conflict was inferred automatically.' }));
}

export function mergeTranscribedAnswers(studentAnswers, questions, transcription) {
    normalizeAnswers(studentAnswers, questions);
    const entries = Array.isArray(studentAnswers) ? studentAnswers.map(row => [String(row.questionId), row.answer]) : Object.entries(studentAnswers);
    const answers = Object.assign(Object.create(null), Object.fromEntries(entries));
    for (const [key, text] of Object.entries(transcription.extractedAnswers)) {
        const typed = answers[key] || '';
        if (!text.trim() || compact(typed) === compact(text)) continue;
        answers[key] = typed.trim() ? `${typed}\n\nTranscribed student work:\n${text}` : text;
        if (answers[key].length > 15000) throw new ExamValidationError('Combined typed and transcribed work exceeds 15,000 characters for one answer. Shorten the typed answer or use a smaller upload.');
    }
    normalizeAnswers(answers, questions);
    return answers;
}

export function transcriptionReviewResponse(transcription, totalAvailable, teacherOnly = false) {
    return { ...transcription, requiresTranscriptionReview: true, totalAvailable, reviewRequired: true,
        message: teacherOnly ? 'A classroom teacher must review the document readback before marks can be suggested. The original submission is unchanged.' : 'Check the original pages and correct the document readback before requesting marks. No score or checker allowance was charged.',
        teacherReviewRequired: teacherOnly,
    };
}

// Bound bytes while reading, before JSON.parse allocates a second full object.
export async function readGradingRequest(req, limit = 4_300_000) {
    const declared = Number(req.headers?.get?.('content-length'));
    if (Number.isFinite(declared) && declared > limit) throw new ExamValidationError('This request is too large. Use smaller or fewer scans.', 413);
    if (!req.body?.getReader) {
        try { return await req.json(); } catch { throw new ExamValidationError('Provide a valid JSON request.'); }
    }
    const reader = req.body.getReader(), decoder = new TextDecoder('utf-8', { fatal: true }), parts = [];
    let bytes = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > limit) { await reader.cancel().catch(() => {}); throw new ExamValidationError('This request is too large. Use smaller or fewer scans.', 413); }
            parts.push(decoder.decode(value, { stream: true }));
        }
        parts.push(decoder.decode());
        return JSON.parse(parts.join(''));
    } catch (error) {
        if (error instanceof ExamValidationError) throw error;
        throw new ExamValidationError('Provide a valid JSON request.');
    } finally { reader.releaseLock(); }
}
