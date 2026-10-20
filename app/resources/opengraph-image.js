import { ImageResponse } from 'next/og';
export const alt = 'Free FocusED IELTS writing guide and A level Computer Science worksheet';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function ResourceImage() {
    return new ImageResponse(<div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column',justifyContent:'space-between',padding:'58px 68px',background:'#101827',color:'#f8faff',fontFamily:'sans-serif'}}>
        <div style={{display:'flex',alignItems:'center',gap:16,fontSize:30,fontWeight:700}}><div style={{display:'flex',width:42,height:42,alignItems:'center',justifyContent:'center',border:'2px solid #8da8ff',borderRadius:10,color:'#b5c7ff'}}>F</div>FocusED<span style={{fontSize:18,fontWeight:400,color:'#a8b5ce',marginLeft:20}}>FREE STUDY RESOURCES</span></div>
        <div style={{display:'flex',flexDirection:'column',gap:22}}><div style={{display:'flex',flexDirection:'column',fontSize:64,lineHeight:1.12,fontWeight:700,letterSpacing:-2,maxWidth:1050}}><div>IELTS Writing Task 2.</div><div>A level binary practice.</div></div><div style={{fontSize:26,color:'#c0cde2'}}>Worked examples. Practice questions. Answers.</div></div>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',borderTop:'1px solid #34415a',paddingTop:26,fontSize:21,color:'#c0cde2'}}><span>No account needed. Answers included.</span><span style={{color:'#b5c7ff'}}>focused-edu.vercel.app/resources</span></div>
    </div>,size);
}
