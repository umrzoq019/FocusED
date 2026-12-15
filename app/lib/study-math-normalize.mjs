const FUNCTIONS = new Set(['sin','cos','tan','sec','csc','cot','arcsin','arccos','arctan','log','ln','exp']);
const GREEK = { theta: '\\theta', Theta: '\\Theta', alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', delta: '\\delta', Delta: '\\Delta', lambda: '\\lambda', mu: '\\mu', pi: '\\pi', sigma: '\\sigma', Sigma: '\\Sigma', omega: '\\omega' };
const SUPERSCRIPTS = { '⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+','ⁿ':'n','ⁱ':'i' };
const SUBSCRIPTS = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','₊':'+','₋':'-','ₐ':'a','ₑ':'e','ₒ':'o','ₓ':'x','ₙ':'n','ᵢ':'i','ₘ':'m','ₖ':'k','ₜ':'t','ₚ':'p','ᵣ':'r','ₛ':'s' };
const SCRIPT_RUN = /^(?:\\[A-Za-z]+|[A-Za-z]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿⁱ]+|[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₙᵢₘₖₜₚᵣₛ]+)/u;
const OPERATORS = { '−':'-', '×':'\\times ', '·':'\\cdot ', '÷':'\\div ', '≤':'\\le ', '≥':'\\ge ', '≠':'\\ne ', '±':'\\pm ', '∞':'\\infty ', '→':'\\to ' };

function tokenAt(source, position) {
    const rest = source.slice(position);
    const space = rest.match(/^[ \t]+/); if (space) return { kind:'space', value:space[0] };
    const number = rest.match(/^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/);
    if (number) {
        const scientific = number[0].match(/^(.+)[eE]([+-]?\d+)$/);
        return { kind:'atom', value:scientific?`${scientific[1]}\\times10^{${scientific[2]}}`:number[0], raw:number[0] };
    }
    const command = rest.match(/^\\([A-Za-z]+)/);
    if (command) {
        const name=command[1];
        if (FUNCTIONS.has(name) || GREEK[name] || ['frac','sqrt','infty','pi','theta'].includes(name)) return { kind:name==='frac'?'fraction':name==='sqrt'?'root':'atom', value:'\\'+name, function:FUNCTIONS.has(name) };
        return null;
    }
    const word = rest.match(/^[A-Za-z]+/);
    if (word) {
        if (word[0].length===1) return {kind:'atom',value:word[0]};
        if (FUNCTIONS.has(word[0])) return {kind:'atom',value:'\\'+word[0],function:true};
        if (GREEK[word[0]]) return {kind:'atom',value:GREEK[word[0]]};
        if (word[0]==='sqrt') return {kind:'root',value:'\\sqrt'};
        return null;
    }
    if (/^[α-ωΑ-Ω∞]/u.test(rest)) return {kind:'atom',value:rest[0]==='∞'?'\\infty':rest[0],raw:rest[0]};
    if(rest[0]==='√')return {kind:'root',value:'\\sqrt',raw:'√'};
    const superMatch = rest.match(/^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿⁱ]+/u); if (superMatch) return {kind:'super',value:[...superMatch[0]].map(character=>SUPERSCRIPTS[character]).join(''),raw:superMatch[0]};
    const subMatch = rest.match(/^[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₙᵢₘₖₜₚᵣₛ]+/u); if (subMatch) return {kind:'sub',value:[...subMatch[0]].map(character=>SUBSCRIPTS[character]).join(''),raw:subMatch[0]};
    const wordSub = rest.match(/^_([A-Za-z]{2,})(?![A-Za-z])/); if (wordSub) return {kind:'sub',value:`\\mathrm{${wordSub[1]}}`,raw:wordSub[0]};
    if ('+-*/=^_<>−×·÷≤≥≠±'.includes(rest[0]||'\0')) return {kind:'operator',value:rest[0]};
    if ('([{'.includes(rest[0]||'\0')) return {kind:'open',value:rest[0]};
    if (')]}'.includes(rest[0]||'\0')) return {kind:'close',value:rest[0]};
    if (rest[0]==='°') return {kind:'degree',value:'°'};
    return null;
}

function tokenize(source) {
    const tokens=[];let position=0;
    while(position<source.length && tokens.length<150) {
        const token=tokenAt(source,position);if(!token)return null;
        const width=token.raw?.length||token.value.length;
        // Normalized command names can be longer than their authored word.
        const raw=source.slice(position).match(SCRIPT_RUN)?.[0];
        const length=raw?.length||width;
        if(token.kind!=='space')tokens.push({...token,start:position,end:position+length});
        position+=length;
    }
    return position===source.length?tokens:null;
}

/** A bounded presentation grammar. It never evaluates arithmetic or code. */
export function legacyMathToTex(source) {
    if(typeof source!=='string'||!source.trim()||source.length>500)return null;
    const tokens=tokenize(source);if(!tokens?.length)return null;
    let position=0,depth=0;
    const peek=()=>tokens[position];
    const stripGroup=node=>node.kind==='group'?node.inner:node.tex;
    const primary=()=>{
        if(++depth>24)throw Error('Depth');
        const token=tokens[position++];if(!token)throw Error('Operand');
        let node;
        if(token.kind==='atom')node={kind:'atom',tex:token.value,function:token.function};
        else if(token.kind==='open'){
            const end={'(':')','[':']','{':'}'}[token.value],inner=relation();
            if(tokens[position++]?.value!==end)throw Error('Delimiter');
            node={kind:'group',inner:inner.tex,tex:token.value==='{'?`{${inner.tex}}`:`\\left${token.value}${inner.tex}\\right${end}`};
        } else if(token.kind==='root'){
            const argument=primary();node={kind:'root',tex:`\\sqrt{${stripGroup(argument)}}`};
        } else if(token.kind==='fraction'){
            const numerator=primary(),denominator=primary();
            node={kind:'fraction',tex:`\\frac{${stripGroup(numerator)}}{${stripGroup(denominator)}}`};
        } else throw Error('Operand');
        depth--;return node;
    };
    const power=()=>{
        let node=primary();
        while(peek()?.kind==='super'||peek()?.kind==='sub'||peek()?.kind==='degree'||['^','_'].includes(peek()?.value)){
            const op=tokens[position++];
            if(op.kind==='degree')node={kind:'power',tex:node.tex+'^{\\circ}'};
            else if(op.kind==='sub')node={kind:'power',tex:node.tex+`_{${op.value}}`};
            else if(op.kind==='super')node={kind:'power',tex:node.tex+`^{${op.value}}`};
            else {const argument=unary();node={kind:'power',tex:node.tex+op.value+`{${stripGroup(argument)}}`};}
        }
        return node;
    };
    const unary=()=>{if(['+','-','−'].includes(peek()?.value)){const sign=tokens[position++].value;return {kind:'unary',tex:(sign==='−'?'-':sign)+unary().tex};}return power();};
    const product=()=>{
        let left=unary();
        while(peek()){
            const op=peek();
            if(['*','/','×','·','÷'].includes(op.value)){
                position++;let right=unary();
                if(op.value==='/'){
                    // A contiguous product after a slash ("Q/4πε₀r") is the whole denominator.
                    while(peek()&&['atom','open','root'].includes(peek().kind)&&peek().start===tokens[position-1].end){
                        const factor=power();right={kind:'product',tex:right.tex+'\\,'+factor.tex};
                    }
                }
                left={kind:'product',tex:op.value==='/'?`\\frac{${stripGroup(left)}}{${stripGroup(right)}}`:left.tex+(OPERATORS[op.value]||'\\cdot ')+right.tex};
            }else if(['atom','open','root','fraction'].includes(op.kind)){
                const right=unary();left={kind:'product',tex:left.tex+'\\,'+right.tex};
            }else break;
        }
        return left;
    };
    const sum=()=>{let left=product();while(['+','-','−','±'].includes(peek()?.value)){const op=tokens[position++].value;left={kind:'sum',tex:left.tex+(OPERATORS[op]||op)+product().tex};}return left;};
    const relation=()=>{let left=sum();while(['=','<','>','≤','≥','≠'].includes(peek()?.value)){const op=tokens[position++].value;left={kind:'relation',tex:left.tex+(OPERATORS[op]||op)+sum().tex};}return left;};
    try{const result=relation();return position===tokens.length?result.tex:null;}catch{return null;}
}

function literalTexRanges(source) {
    const ranges=[],commands=/\\(text|operatorname|mathrm|url|href)\*?\s*\{/g;
    for(const match of source.matchAll(commands)){
        if(ranges.some(([start,end])=>match.index>=start&&match.index<end))continue;
        let end=match.index+match[0].length-1,valid=true;
        for(let group=0;group<(match[1]==='href'?2:1);group++){
            while(/\s/.test(source[end]||'')&&end<source.length)end++;
            if(source[end]!=='{'){valid=false;break;}
            let depth=1;end++;
            while(end<source.length&&depth){
                if(source[end]==='\\'){end+=2;continue;}
                if(source[end]==='{')depth++;else if(source[end]==='}')depth--;
                end++;
            }
            if(depth){valid=false;break;}
        }
        if(valid)ranges.push([match.index,end]);
    }
    return ranges;
}

export function normalizeStudyMath(source) {
    if(typeof source!=='string')return '';
    const parsed=legacyMathToTex(source);if(parsed)return parsed;
    const normalize=value=>value.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿⁱ]+/gu,value=>`^{${[...value].map(character=>SUPERSCRIPTS[character]).join('')}}`)
        .replace(/[₀₁₂₃₄₅₆₇₈₉₊₋ₐₑₒₓₙᵢₘₖₜₚᵣₛ]+/gu,value=>`_{${[...value].map(character=>SUBSCRIPTS[character]).join('')}}`)
        .replace(/(?<![\\A-Za-z])(?:theta|Theta|sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|log|ln|exp)\b/g,value=>GREEK[value]||'\\'+value)
        .replace(/[−×·÷≤≥≠±∞→]/gu,value=>OPERATORS[value]);
    let result='',cursor=0;
    for(const [start,end]of literalTexRanges(source)){result+=normalize(source.slice(cursor,start))+source.slice(start,end);cursor=end;}
    result+=normalize(source.slice(cursor));
    // Existing authored TeX remains authoritative. Only balanced, unscaled
    // parentheses around mathematics are enlarged; text command arguments stay.
    if(!/\\(?:left|right|text|operatorname|mathrm|url|href)\b/.test(result)){
        const stack=[];let balanced=true;
        for(let index=0;index<result.length;index++){if(result[index]==='\\'){index++;continue;}if(result[index]==='(')stack.push('(');else if(result[index]===')'&&!stack.pop())balanced=false;}
        if(balanced&&!stack.length)result=result.replace(/(?<!\\)\(/g,'\\left(').replace(/(?<!\\)\)/g,'\\right)');
    }
    return result;
}

function looksMathematical(raw) {
    if(/^(?:19|20)\d{2}\s*\/\s*\d{2,4}$/.test(raw)||/^\d{1,4}\/\d{1,2}\/\d{1,4}$/.test(raw)||/^\+?\d{2,4}(?:[- ]\d{2,4}){2,}$/.test(raw))return false;
    return /[=+*/^_×·÷≤≥≠±²³⁴⁵⁶⁷⁸⁹⁰⁻ⁿⁱθΘ√]/u.test(raw)||/\b(?:theta|sin|cos|tan|sqrt)\b|\\(?:frac|theta|sqrt)\b/.test(raw)||/\d\s*[−-]\s*\d/.test(raw);
}

// These literal tokens also protect explicit delimiters inside code and URLs
// in direct exam prompts, before the ordinary TeX splitter runs.
export function studyMathLiteralSpans(source) {
    return [...source.matchAll(/(`+)[\s\S]*?\1|https?:\/\/[^\s]+|www\.[^\s]+/g)].map(match=>({start:match.index,end:match.index+match[0].length,text:match[0]}));
}

/** Find only bounded algebra-like spans; prose, code, URLs and prices stay text. */
const greekWord=/(?:^|[^A-Za-z])(?:sqrt|theta|alpha|beta|gamma|delta|lambda|mu|pi|sigma|omega|phi|rho|tau|epsilon)(?![A-Za-z])/i;
export function needsTypesetting(raw) {
    return /[\/^_√\\]/.test(raw) || greekWord.test(raw);
}

export function splitLegacyStudyMath(source) {
    const segments=[];let cursor=0,index=0;
    // Protect complete non-mathematical tokens, rather than only rejecting a
    // whole candidate. Otherwise a later suffix of a date/phone number could
    // be reconsidered as a fraction or subtraction after its first digit.
    const protectedTokens=/(`+)[\s\S]*?\1|https?:\/\/[^\s]+|www\.[^\s]+|\b\d{1,4}\s*\/\s*\d{1,2}\s*\/\s*\d{1,4}\b|\b(?:19|20)\d{2}\s*\/\s*\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b|\+?\b\d{2,4}(?:[- ]\d{2,4}){2,}\b|\b(?:I\/O|i\/o|N\/A|n\/a|w\/o)\b/g;
    const protectedRanges=[...source.matchAll(protectedTokens)].map(match=>[match.index,match.index+match[0].length]);
    while(index<source.length){
        const protectedRange=protectedRanges.find(([start,end])=>index>=start&&index<end);
        if(protectedRange){index=protectedRange[1];continue;}
        if(!/[A-Za-z\d(\[\\α-ωΑ-Ω√]/u.test(source[index])||index>0&&/[A-Za-z\d_$£€]/.test(source[index-1])){index++;continue;}
        // An English article before a fraction is prose, not an algebraic
        // coefficient: preserve "A 3/4-litre bottle" rather than displaying A
        // inside the numerator. Explicit TeX remains available for ambiguity.
        if(/^[Aa]\s+(?=[\d(\[])/.test(source.slice(index))){index++;continue;}
        const start=index;let end=index,tokenCount=0;
        while(end<source.length&&end-start<350&&tokenCount++<120){
            if(protectedRanges.some(([from,to])=>end>=from&&end<to))break;
            const token=tokenAt(source,end);if(!token)break;
            const raw=source.slice(end).match(SCRIPT_RUN)?.[0];
            end+=raw?.length||token.raw?.length||token.value.length;
        }
        let raw=source.slice(start,end).trimEnd();
        while(raw&&/[+*/=^_<>−×·÷≤≥≠±-]$/.test(raw))raw=raw.slice(0,-1).trimEnd();
        // Unicode arithmetic such as "0.156² ÷ (0.020 × 0.020) = 60.8" already reads correctly in the
        // body font; typesetting it would switch typeface mid-sentence. Only typeset what needs it.
        // A single-letter SI unit after a number ("1.77 × 10⁻¹⁰ F") is a unit, not a variable: keep it upright.
        // Mark-scheme marks ("[1]") stay text.
        raw=raw.replace(/\s*\[\d+\]$/,'');
        // SI units after a number ("1.77 × 10⁻¹⁰ F", "0.435 m s⁻¹") are units, not variables: keep them upright.
        const unit=raw.match(/([\d⁰¹²³⁴⁵⁶⁷⁸⁹)])\s+(m\/s[²]?|(?:[mFNJWVACTKΩs][⁻]?[¹²³]?)(?:\s+[mFNJWVACTKΩs][⁻]?[¹²³]?)*)$/u);
        const body=unit?raw.slice(0,raw.length-unit[2].length).trimEnd():raw;
        let tex=looksMathematical(raw)&&needsTypesetting(raw)?legacyMathToTex(body):null;
        if(tex&&unit)tex+='\\,\\mathrm{'+unit[2].trim().split(/\s+/).map(part=>part.replace('Ω','\\Omega ').replace(/[⁻¹²³]+/gu,value=>`^{${[...value].map(character=>SUPERSCRIPTS[character]).join('')}}`)).join('\\,')+'}';
        if(tex){if(start>cursor)segments.push({type:'text',text:source.slice(cursor,start)});segments.push({type:'math',text:tex,raw,display:false});cursor=start+raw.length;index=cursor;}
        else {const word=source.slice(index).match(/^[A-Za-z]+/);index+=word?.[0].length||1;}
    }
    if(cursor<source.length)segments.push({type:'text',text:source.slice(cursor)});
    return segments;
}
