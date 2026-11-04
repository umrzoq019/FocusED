// Client-safe inventory only. Prompts and answer keys are loaded from the CMS.
export const SAT_MODULE_VERSION='focused-sat-module-v1';
const math=['algebra','algebra','problem-solving-data','geometry-trigonometry','advanced-math','algebra','problem-solving-data','geometry-trigonometry','advanced-math','algebra','problem-solving-data','geometry-trigonometry','advanced-math','algebra','problem-solving-data','advanced-math','geometry-trigonometry','problem-solving-data','advanced-math','algebra','advanced-math','geometry-trigonometry'];
const reading=[...Array(7).fill('information-ideas'),...Array(7).fill('craft-structure'),...Array(6).fill('expression-ideas'),...Array(7).fill('standard-english')];
export const SAT_MODULE_MANIFEST=[...math.map((unitKey,index)=>({section:'math',unitKey,index})),...reading.map((unitKey,index)=>({section:'reading-writing',unitKey,index}))].map(({section,unitKey,index})=>{
    const subjectKey=section==='math'?'sat-mathematics':'sat-reading-writing';
    return{id:`${SAT_MODULE_VERSION}-${section==='math'?'m':'r'}${String(index+1).padStart(2,'0')}`,section,unitId:`focused-international-v1-unit-${subjectKey}-${unitKey}`,unitKey,subjectKey};
});
