import { NextResponse } from 'next/server';
import { aiCost } from '../../lib/ai-costs.mjs';
import { requireAuth, authErrorResponse, consumeAICredit, assertAICredits } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import { generateExamJSON } from '../../lib/exam-ai';
import {
  ANSWER_KEY_SCHEMA, AnswerKeyError, answerKeyPrompt, answerKeySystemPrompt, validateAnswerKey, validateAnswerKeyRequest,
} from '../../lib/ai-answer-key.mjs';

export const maxDuration = 90;
const keyLimiter = createLimiter(6, 60_000);

// Teachers only: the model suggests answers and the teacher reviews every row before using them.
export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: ['teacher', 'admin'] });
    const limit = keyLimiter(req, auth.profile.id);
    if (!limit.ok) return NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
    let body;
    try { body = await req.json(); } catch { throw new AnswerKeyError('Provide a valid JSON request.'); }
    const input = validateAnswerKeyRequest(body);
    const cost = aiCost('answerKey');
    await assertAICredits(auth, cost);
    const { data, model } = await generateExamJSON({ system: answerKeySystemPrompt(), prompt: answerKeyPrompt(input), schema: ANSWER_KEY_SCHEMA, temperature: 0.1, timeoutMs: 75_000 });
    const items = validateAnswerKey(data);
    await consumeAICredit(auth, cost);
    return NextResponse.json({ success: true, items, model }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof AnswerKeyError || error?.name === 'ExamValidationError') return NextResponse.json({ success: false, error: error.message }, { status: error.status || 400 });
    if (error?.status) return authErrorResponse(error);
    console.error('[mock-answer-key]', error?.name || 'Error');
    return NextResponse.json({ success: false, error: 'The AI could not prepare an answer key. Please try again.' }, { status: 502 });
  }
}
