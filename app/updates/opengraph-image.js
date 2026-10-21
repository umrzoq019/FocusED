import { ImageResponse } from 'next/og';
import BrandMark from '../components/BrandMark';

export const alt = 'FocusED: a clearer way to study, practise and plan your next step';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function UpdateImage() {
    return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', background: '#f7f9ff', color: '#13203e', padding: '64px', fontFamily: 'sans-serif', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}><BrandMark size={58} /><span style={{ display: 'flex', fontSize: '34px', fontWeight: 700 }}>Focus<span style={{ color: '#385bcb' }}>ED</span></span></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}><div style={{ display: 'flex', flexDirection: 'column', fontSize: '66px', lineHeight: 1.08, letterSpacing: '-3px', fontWeight: 700, maxWidth: '960px' }}><span>A clearer way to study.</span><span>A connected next step.</span></div><div style={{ display: 'flex', fontSize: '25px', color: '#53627c' }}>A-level Mathematics · IELTS · AP Calculus AB/BC</div></div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #dbe2f1', paddingTop: '24px' }}><div style={{ display: 'flex', gap: '28px', fontSize: '21px', color: '#385bcb' }}><span>Read</span><span>Examples</span><span>Practise</span></div><span style={{ fontSize: '23px', fontWeight: 600 }}>focused-edu.vercel.app</span></div>
    </div>, { ...size });
}
