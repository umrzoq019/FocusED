import { ImageResponse } from 'next/og';

export const alt = 'FocusED — Understand. Practise. Move forward.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function SocialImage() {
    return new ImageResponse(
        <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f4f7ff', padding: '64px 76px', flexDirection: 'column', justifyContent: 'space-between', color: '#172340' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 38, fontWeight: 700 }}><div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#385bcb', color: '#fff', borderRadius: 16, width: 62, height: 62 }}>F</div>FocusED</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}><div style={{ fontSize: 70, fontWeight: 700, letterSpacing: -3 }}>Understand. Practise.</div><div style={{ fontSize: 70, fontWeight: 700, letterSpacing: -3, color: '#385bcb' }}>Move forward.</div></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #cbd5ea', paddingTop: 24, fontSize: 24 }}><span>SAT · IELTS · A levels · AP · IGCSE</span><span>focused-edu.vercel.app</span></div>
        </div>, size,
    );
}
