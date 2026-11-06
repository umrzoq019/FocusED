const plain=value=>value&&typeof value==='object'&&!Array.isArray(value);
const finite=(value,min,max)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
const text=(value,max)=>typeof value==='string'&&value.trim()&&value.length<=max;
export const LESSON_VISUAL_TYPES=['fraction','linear-function','right-triangle','derivative','accumulation'];

/** Declarative examples only: no formulas, HTML, scripts or remote resources. */
export function parseLessonVisual(source) {
    if(typeof source!=='string'||source.length>6000)return null;
    let value;try{value=JSON.parse(source);}catch{return null;}
    if(!plain(value)||!LESSON_VISUAL_TYPES.includes(value.type)||!text(value.title,160)||value.caption!==undefined&&!text(value.caption,700))return null;
    const result={type:value.type,title:value.title.trim(),caption:value.caption?.trim()||''};
    const field=(key,fallback,min,max,integer=false)=>{
        const candidate=Object.hasOwn(value,key)?value[key]:fallback;
        if(!finite(candidate,min,max)||integer&&!Number.isInteger(candidate))throw Error('Invalid visual value');
        result[key]=candidate;
    };
    try{
        if(value.type==='fraction'){field('denominator',4,1,12,true);field('numerator',3,0,result.denominator*2,true);}
        if(value.type==='linear-function'){field('slope',2,-4,4);field('intercept',1,-4,4);}
        if(value.type==='right-triangle')field('angle',30,10,80);
        if(value.type==='derivative')field('x',1,-3,3);
        if(value.type==='accumulation'){field('upper',2,.5,4.5);field('strips',4,2,12,true);}
    }catch{return null;}
    return result;
}

export function lessonVisualSuggestions(document,title='') {
    if(document.blocks?.some(block=>block.type==='visual'))return [];
    const clues=[title,...(document.blocks||[]).filter(block=>block.type==='heading').slice(0,5).map(block=>block.text)].join('\n').toLocaleLowerCase();
    const models=[];
    const add=(type,title,values)=>models.push({type,title,caption:'A supplementary original example. Change a control, predict the result, then compare the diagram and mathematics.',...values});
    if(/\b(fractions?|kasr(?:lar)?)\b/u.test(clues))add('fraction','See a fraction as part of a whole',{numerator:3,denominator:4});
    if(/\b(straight.?lines?|linear (?:functions?|graphs?|equations?)|coordinate geometry|gradients?|slopes?|functions and inverses|chiziqli funksiya)\b/u.test(clues))add('linear-function','Connect a linear rule to its graph',{slope:2,intercept:1});
    if(/\b(differentiation|derivatives?|tangents?|rates of change|hosila|urinma)\b/u.test(clues))add('derivative','Watch a tangent follow a quadratic',{x:1});
    if(/\b(integration|integrals?|accumulation|area under|integral)\b/u.test(clues))add('accumulation','Build an area from thin strips',{upper:2,strips:4});
    if(/\b(trigonometry|trigonometric|right.angled|trig ratios|trigonometriya)\b/u.test(clues))add('right-triangle','Connect an angle to its side ratios',{angle:30});
    return models.slice(0,2);
}

export function visualNumber(value) { return Number(value.toFixed(6)).toString(); }
export function linearVisualValues(slope,intercept,xs=[-2,-1,0,1,2]) { return xs.map(x=>({x,y:slope*x+intercept})); }
export function triangleVisualValues(angle,hypotenuse=5) {const radians=angle*Math.PI/180;return {angle,hypotenuse,opposite:hypotenuse*Math.sin(radians),adjacent:hypotenuse*Math.cos(radians),sine:Math.sin(radians),cosine:Math.cos(radians)};}
export function derivativeVisualValues(x) {return {x,y:x*x,slope:2*x,tangent:y=>2*x*(y-x)+x*x};}
export function accumulationVisualValues(upper,strips) {const width=upper/strips,exact=upper*upper/2,bars=Array.from({length:strips},(_,index)=>({left:index*width,width,height:(index+1)*width}));return {width,exact,bars,estimate:bars.reduce((sum,bar)=>sum+bar.width*bar.height,0)};}
