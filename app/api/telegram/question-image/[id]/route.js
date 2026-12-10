import { ImageResponse } from 'next/og';
import BrandMark from '../../../../components/BrandMark';
import { quizImageContent } from '../../../../lib/telegram-daily.mjs';

export async function GET(_request, { params }) {
    const { id } = await params;
    const question = quizImageContent(id);
    if (!question) return new Response('Question not found', { status: 404 });

    return new ImageResponse(
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: '56px 66px', borderTop: '14px solid #385bcb', background: '#f4f7ff', color: '#172340' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 36, fontWeight: 700 }}>
                    <BrandMark size={58} />
                    FocusED
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: 27, color: '#385bcb' }}>
                    <span>{question.title}</span>
                    <span style={{ fontSize: 22 }}>{question.domain}</span>
                </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                <span style={{ color: '#385bcb', fontSize: 28, fontWeight: 700 }}>Daily question</span>
                <span style={{ fontSize: question.prompt.length > 110 ? 46 : 55, lineHeight: 1.17, fontWeight: 700 }}>{question.prompt}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #cbd5ea', paddingTop: 24, fontSize: 25 }}>
                <span>Vote in the quiz</span><span>focused-edu.vercel.app</span>
            </div>
        </div>,
        { width: 1080, height: 600, headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' } },
    );
}
