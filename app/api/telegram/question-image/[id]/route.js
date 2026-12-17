import { ImageResponse } from 'next/og';
import BrandMark from '../../../../components/BrandMark';
import { OPTION_LETTERS, quizImageContent } from '../../../../lib/telegram-daily.mjs';

// The daily quiz image shows the whole question as it appears on the test: the passage, the question
// and every option with its letter. The poll under it only repeats the question and the option letters.
const WIDTH = 1080;
const INNER = WIDTH - 2 * 64;

// Rough wrapped-line count for the default sans face: about 0.5 em per character.
const lines = (text, size, width) => String(text).split('\n').reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length * size * 0.5 / width)), 0);
// Paired passages start Text 2 on its own paragraph, as on the test.
const passage = text => text.replace(/\s+(Text 2:)/, '\n\n$1');

function layout(question) {
    const passageSize = question.text.length > 700 ? 27 : 30;
    const promptSize = 32;
    const optionSize = question.options.some(option => option.length > 60) ? 28 : 31;
    let height = 64 + 92 + 36; // padding, header, gap
    if (question.text) height += 2 * 30 + lines(question.text, passageSize, INNER - 60) * passageSize * 1.45 + 36;
    height += lines(question.prompt, promptSize, INNER) * promptSize * 1.35 + 30;
    for (const option of question.options) height += Math.max(60, 2 * 16 + lines(option, optionSize, INNER - 110) * optionSize * 1.35) + 14;
    height += 30 + 70 + 56; // gap, footer, padding
    return { passageSize, promptSize, optionSize, height: Math.min(1900, Math.max(900, Math.ceil(height))) };
}

export async function GET(_request, { params }) {
    const { id } = await params;
    const found = quizImageContent(id);
    if (!found) return new Response('Question not found', { status: 404 });
    const question = { ...found, text: passage(found.text) };
    const { passageSize, promptSize, optionSize, height } = layout(question);

    return new ImageResponse(
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', padding: '64px 64px 56px', borderTop: '14px solid #2b36d1', background: '#f4f7ff', color: '#172340' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 26, borderBottom: '2px solid #cbd5ea' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 700 }}>
                    <BrandMark size={50} />
                    FocusED
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 26, color: '#2b36d1' }}>
                    <span style={{ fontWeight: 700 }}>{question.title}</span>
                    <span style={{ fontSize: 22, color: '#46557a' }}>{question.domain}</span>
                </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1, marginTop: 36 }}>
                {question.text && <div style={{ display: 'flex', padding: '30px', marginBottom: 36, background: '#ffffff', border: '2px solid #d7def0', borderRadius: 14, fontSize: passageSize, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{question.text}</div>}
                <div style={{ display: 'flex', marginBottom: 30, fontSize: promptSize, lineHeight: 1.35, fontWeight: 700 }}>{question.prompt}</div>
                {question.options.map((option, index) => <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 14, padding: '16px 22px', minHeight: 60, background: '#ffffff', border: '2px solid #d7def0', borderRadius: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: 48, height: 48, border: '2.5px solid #172340', borderRadius: 24, fontSize: 26, fontWeight: 700 }}>{OPTION_LETTERS[index]}</div>
                    <div style={{ display: 'flex', fontSize: optionSize, lineHeight: 1.35 }}>{option}</div>
                </div>)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 30, paddingTop: 22, borderTop: '2px solid #cbd5ea', fontSize: 24, color: '#46557a' }}>
                <span>Answer in the quiz below</span><span>focused-edu.vercel.app</span>
            </div>
        </div>,
        { width: WIDTH, height, headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } },
    );
}
