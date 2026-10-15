import { ImageResponse } from 'next/og';

export const alt = 'FocusED: a clearer way to study, practise and plan your next step';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function UpdateImage() {
    return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', background: '#f7f9ff', color: '#13203e', padding: '64px', fontFamily: 'sans-serif', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><svg width="58" height="58" viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="11" fill="#385bcb" /><path d="M9 12.5h5.4c2.1 0 4.1.7 5.6 2.2 1.5-1.5 3.5-2.2 5.6-2.2H31v17h-5.4c-2.1 0-4.1.7-5.6 2.2-1.5-1.5-3.5-2.2-5.6-2.2H9v-17Z" stroke="white" strokeWidth="2" strokeLinejoin="round" /><path d="M20 15v16M12.5 18h3.5M12.5 22h3.5M24 23.5v-5m0 0 2 2m-2-2-2 2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg><span style={{ display: 'flex', fontSize: '34px', fontWeight: 700 }}>Focus<span style={{ color: '#385bcb' }}>ED</span></span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}><div style={{ display: 'flex', flexDirection: 'column', fontSize: '66px', lineHeight: 1.08, letterSpacing: '-3px', fontWeight: 700, maxWidth: '960px' }}><span>A clearer way to study.</span><span>A connected next step.</span></div><div style={{ display: 'flex', fontSize: '25px', color: '#53627c' }}>A-level Mathematics · IELTS · AP Calculus AB/BC</div></div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #dbe2f1', paddingTop: '24px' }}><div style={{ display: 'flex', gap: '28px', fontSize: '21px', color: '#385bcb' }}><span>Read</span><span>Examples</span><span>Practise</span></div><span style={{ fontSize: '23px', fontWeight: 600 }}>focused-edu.vercel.app</span></div>
    </div>, { ...size });
}
