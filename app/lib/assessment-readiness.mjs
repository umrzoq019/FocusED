import { validateDraftExam } from './exam-workspace.mjs';

/** Completeness is structural validation, never a correctness or grade claim. */
export function assessmentReadiness(exam) {
    const questions = Array.isArray(exam?.questions) ? exam.questions : [];
    const schemes = Array.isArray(exam?.markScheme) ? exam.markScheme : [];
    let ready = false, error = '';
    try { validateDraftExam(exam); ready = true; } catch (failure) { error = failure.message; }
    const rows = questions.map((question, index) => {
        const scheme = schemes.find(row => String(row.questionId) === String(question.id));
        const issues = [];
        if (!String(question.text || '').trim()) issues.push('Add the question text.');
        if (!Number.isInteger(Number(question.marks)) || Number(question.marks) < 1 || Number(question.marks) > 100) issues.push('Use 1–100 whole-number marks.');
        if (!String(scheme?.answers || '').trim()) issues.push('Add the expected answer.');
        if (!String(scheme?.markAllocation || '').trim()) issues.push('Explain how the marks are awarded.');
        if (!issues.length) {
            try { validateDraftExam({ title: 'Question review', questions: [question], markScheme: scheme ? [scheme] : [], metadata: {} }); }
            catch (failure) { issues.push(failure.message.replace(/^Question 1:\s*/, '')); }
        }
        return { id: question.id, index, complete: !issues.length, issues, marks: Number(question.marks) || 0, markingPoints: Array.isArray(scheme?.criteria) ? scheme.criteria.length : 0 };
    });
    const allocatedMarks = rows.reduce((sum, row) => sum + row.marks, 0);
    const rawTarget = exam?.metadata?.requestedTotalMarks;
    const targetMarks = rawTarget == null || rawTarget === '' ? null : Number(rawTarget);
    return { ready, error, rows, completeQuestions: rows.filter(row => row.complete).length, totalQuestions: rows.length, allocatedMarks, targetMarks, marksRemaining: Number.isInteger(targetMarks) ? targetMarks - allocatedMarks : null };
}

/** Reports typed coverage only. Attachments may contain otherwise blank work. */
export function assessmentInputSummary(assessment, answers = {}, attachmentCount = 0) {
    const rows = (assessment?.questions || []).map(question => {
        const keys = question.parts?.length ? question.parts.map(part => `${question.id}_${part.label}`) : [String(question.id)];
        const filled = keys.filter(key => typeof answers[key] === 'string' && answers[key].trim()).length;
        return filled === keys.length ? 'complete' : filled ? 'partial' : 'blank';
    });
    return { total: rows.length, complete: rows.filter(value => value === 'complete').length, partial: rows.filter(value => value === 'partial').length, blank: rows.filter(value => value === 'blank').length, attachments: Math.max(0, Number(attachmentCount) || 0) };
}

export const assessmentReviewCopy = {
    en: { typedCoverage: 'Typed answer coverage', complete: 'Complete', partial: 'In progress', blank: 'Not answered', attachments: 'Attachments', coverageHint: 'Counts describe typed responses only. Attached work is reviewed separately; missing typed responses do not mean the file is blank.', criteria: 'How the marks were awarded', evidence: 'Evidence in the submitted work', mixed: 'Answer-key + AI review · 2 credits' },
    uz: { typedCoverage: 'Yozilgan javoblar holati', complete: 'To‘liq', partial: 'Boshlangan', blank: 'Javobsiz', attachments: 'Fayllar', coverageHint: 'Hisob faqat yozilgan javoblarga tegishli. Biriktirilgan ish alohida ko‘riladi; yozma javob yo‘qligi fayl bo‘shligini anglatmaydi.', criteria: 'Ballar qanday berilgan', evidence: 'Topshirilgan ishdagi dalil', mixed: 'Javob kaliti + AI tekshiruvi · 2 kredit' },
    ru: { typedCoverage: 'Заполненные текстовые ответы', complete: 'Заполнено', partial: 'Начато', blank: 'Без ответа', attachments: 'Вложения', coverageHint: 'Счётчики относятся только к введённым ответам. Вложения проверяются отдельно; отсутствие текста не означает пустой файл.', criteria: 'Как начислены баллы', evidence: 'Подтверждение в работе', mixed: 'Ключ + проверка ИИ · 2 кредита' },
    ko: { typedCoverage: '입력한 답안 현황', complete: '작성 완료', partial: '작성 중', blank: '미응답', attachments: '첨부 파일', coverageHint: '입력한 답안만 집계합니다. 첨부한 답안은 별도로 검토하며, 입력란이 비어 있어도 파일이 비어 있다는 뜻은 아닙니다.', criteria: '점수 부여 근거', evidence: '제출한 답안의 근거', mixed: '정답표 + AI 검토 · 2크레딧' },
    zh: { typedCoverage: '已输入答案概览', complete: '已填写', partial: '填写中', blank: '未作答', attachments: '附件', coverageHint: '仅统计输入的答案。附件会单独评阅，输入框为空不代表附件中没有答案。', criteria: '评分依据', evidence: '提交作业中的证据', mixed: '答案核对 + AI 评阅 · 2 积分' },
};
