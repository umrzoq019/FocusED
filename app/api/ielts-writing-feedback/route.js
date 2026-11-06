import { NextResponse } from 'next/server';
import { requireAuth, requireFeature, assertAICredits, consumeAICredit, authErrorResponse } from '../../lib/serverAuth';
import { reserveAssessment, finishAssessment } from '../../lib/serverMonetization';
import { generateExamJSON } from '../../lib/exam-ai';
import { createLimiter } from '../../lib/rate-limit';
import { readGradingRequest } from '../../lib/exam-grading.mjs';
import { runWritingFeedback } from '../../lib/ielts-writing-feedback-service.mjs';
import { ExamValidationError } from '../../lib/exam-validation.mjs';

export const maxDuration = 75;
export const dynamic = 'force-dynamic';
const limiter = createLimiter(3, 60_000);
export async function POST(req) {
    try {
        const feedback = await runWritingFeedback(req, { requireAuth, requireFeature, assertAICredits, consumeAICredit, reserveAssessment, finishAssessment, generate: generateExamJSON, limiter, readBody: request => readGradingRequest(request, 64_000) });
        return NextResponse.json(feedback, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        if (error?.name === 'WritingError' || error instanceof ExamValidationError) return NextResponse.json({ error: error.message }, { status: error.status || 400, headers: { 'Cache-Control': 'no-store' } });
        if (error?.status) return authErrorResponse(error);
        return NextResponse.json({ error: 'Writing feedback could not be completed. Your responses are preserved; use the self-check rubric or retry later.' }, { status: 502 });
    }
}
