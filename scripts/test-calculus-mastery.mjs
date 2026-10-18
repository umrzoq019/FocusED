import assert from 'node:assert/strict';
import { CALCULUS_MASTERY_WORKSHOPS } from '../content/focused-mastery-calculus.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { lessonRecallCards, parseLessonContent } from '../app/lib/lesson-reading.mjs';
import { renderStudyMath, splitStudyMath } from '../app/lib/study-math.mjs';

// Exact rational arithmetic checks the original expressions, not rounded table estimates.
const gcd = (a,b) => b ? gcd(b,a%b) : a < 0n ? -a : a;
function rational(n,d=1n) {
 n=BigInt(n); d=BigInt(d); assert.notEqual(d,0n);
 if (d<0n) { n=-n; d=-d; }
 const factor=gcd(n,d); return [n/factor,d/factor];
}
const add = ([a,b],[c,d]) => rational(a*d+c*b,b*d);
const sub = ([a,b],[c,d]) => rational(a*d-c*b,b*d);
const mul = ([a,b],[c,d]) => rational(a*c,b*d);
const div = ([a,b],[c,d]) => rational(a*d,b*c);
const number = ([a,b]) => Number(a)/Number(b);
const value = n => rational(n);
const polynomial = (coefficients,x) => coefficients.reduce((total,c)=>add(mul(total,x),value(c)),value(0));
const equal = (actual,n,d=1) => assert.deepEqual(actual,rational(n,d));
const close = (actual,expected,tolerance=1e-10) => assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} differs from ${expected}`);

assert.equal(CALCULUS_MASTERY_WORKSHOPS.length,2);
assert.deepEqual(CALCULUS_MASTERY_WORKSHOPS.map(w=>w.subjectKey).sort(),['calculus-ab','calculus-bc']);
const keys = new Set();
for (const workshop of CALCULUS_MASTERY_WORKSHOPS) {
 const subject=AP_SUBJECTS.find(s=>s.key===workshop.subjectKey);
 assert.ok(subject);
 const firstUnit=[...subject.units].sort((a,b)=>a.order-b.order)[0];
 assert.equal(workshop.unitKey,firstUnit.key);
 assert.equal(workshop.order,1);
 assert.ok(!keys.has(workshop.key)); keys.add(workshop.key);
 const document=parseLessonContent(workshop.body);
 assert.ok(document.wordCount>=900&&document.wordCount<=1400);
 assert.equal(document.blocks.filter(b=>b.type==='heading'&&b.kind==='example').length,3);
 const formulas=document.blocks.filter(block=>block.type==='math');
 const delimited=splitStudyMath(workshop.body).filter(segment=>segment.type==='math');
 assert.equal(formulas.length,3);
 assert.equal(workshop.body.split('$$').length,7);
 assert.equal(delimited.length,formulas.length);
 assert.ok(delimited.every(segment=>segment.display));
 assert.deepEqual(delimited.map(segment=>segment.text.trim()),formulas.map(block=>block.text.trim()));
 for (const formula of formulas) {
  const rendered=renderStudyMath(formula.text,true);
  assert.ok(rendered,'Every display formula must pass the strict untrusted TeX renderer.');
  assert.match(rendered,/class="katex-display"/);
  assert.match(rendered,/<math\s/);
  assert.match(rendered,/<annotation encoding="application\/x-tex">/);
  assert.ok(!rendered.includes('katex-error'));
 }
 const checks=lessonRecallCards(document);
 assert.equal(checks.length,3);
 assert.deepEqual(checks.map(check=>check.marker),['1.','2.','3.']);
 for (const check of checks) {
  assert.ok(check.question.endsWith('?'));
  assert.ok(!check.question.includes('Answer:'));
  assert.ok(check.answer.trim().length>35);
  assert.ok(!check.answer.includes('Answer:'));
  assert.ok(!check.answer.includes('##'));
 }
 assert.ok(document.outline.some(item=>item.kind==='check'));
 assert.ok(document.blocks.every(b=>b.raw===document.source.slice(b.sourceStart,b.sourceEnd)));
 assert.equal(workshop.questions.length,3);
 for (const question of workshop.questions) {
  assert.ok(!keys.has(question.key)); keys.add(question.key);
  for (const field of ['skill','question','answer']) assert.ok(question[field].trim());
  assert.ok(question.minutes>=2&&question.minutes<=40);
  assert.match(question.question,/\(a\)/);
  assert.match(question.question,/\(b\)/);
  assert.match(question.answer,/\(a\)/);
  assert.match(question.answer,/\(b\)/);
 }
}

// AB worked example 1 and question 1: verify factor cancellation on both sides,
// including the refined quotient, using the original polynomials.
for (const x of [rational(2),rational(29,10),rational(31,10),rational(4)]) {
 const p=div(polynomial([1,-1,-6],x),sub(x,value(3)));
 assert.deepEqual(p,add(x,value(2)));
}
for (const x of [rational(4),rational(49,10),rational(51,10),rational(6)]) {
 const f=div(polynomial([1,-4,-5],x),sub(x,value(5)));
 assert.deepEqual(f,add(x,value(1)));
 equal(div(sub(f,value(6)),sub(x,value(5))),1);
}

// Rationalization is checked against unsimplified radicals; convergence checks
// then use the stable conjugate form so subtraction error cannot fake a limit.
for (const x of [-1,-0.1,-0.001]) {
 close((Math.sqrt(9+6*x)-3)/x,6/(Math.sqrt(9+6*x)+3),1e-10);
 close((Math.sqrt(16+x)-4)/x,1/(Math.sqrt(16+x)+4),1e-10);
}
close(6/(Math.sqrt(9-6e-8)+3),1,2e-9);
close(1/(Math.sqrt(16-1e-7)+4),1/8,3e-10);
equal(add(mul(rational(1,2),value(2)),rational(1,8)),9,8);
equal(add(mul(value(1),value(0)),sub(mul(value(2),value(1)),value(1))),1);

// IVT brackets are verified with exact arithmetic, independent of decimal rounding.
equal(polynomial([1,0,1,-5],rational(3,2)),-1,8);
equal(polynomial([1,0,1,-5],rational(8,5)),87,125);
equal(polynomial([1,0,-1,-1],rational(5,4)),-19,64);
equal(polynomial([1,0,-1,-1],rational(4,3)),1,27);
for (const x of [rational(0),rational(1,2),rational(3,2),rational(2)]) {
 const r=div(polynomial([1,0,-1],x),sub(x,value(1)));
 assert.deepEqual(r,add(x,value(1)));
 assert.deepEqual(sub(r,value(2)),sub(x,value(1)));
}
equal(add(rational(3,2),value(1)),5,2);

// BC rational identities preserve the original missing inputs. The sign checks
// lie on opposite sides of the uncanceled pole, not near the removable hole.
for (const x of [rational(1),rational(19,10),rational(21,10),rational(39,10),rational(41,10)]) {
 const r=div(polynomial([1,-5,6],x),mul(sub(x,value(2)),sub(x,value(4))));
 assert.deepEqual(r,div(sub(x,value(3)),sub(x,value(4))));
 if (number(x)>3&&number(x)<4) assert.ok(number(r)<0);
 if (number(x)>4) assert.ok(number(r)>0);
}
equal(div(sub(value(2),value(3)),sub(value(2),value(4))),1,2);
for (const x of [rational(-11,10),rational(-9,10),rational(29,10),rational(31,10),rational(4)]) {
 const a=div(polynomial([1,-1,-6],x),mul(sub(x,value(3)),add(x,value(1))));
 assert.deepEqual(a,div(add(x,value(2)),add(x,value(1))));
 assert.deepEqual(div(sub(a,rational(5,4)),sub(x,value(3))),div(value(-1),mul(value(4),add(x,value(1)))));
 if (number(x)<-1) assert.ok(number(a)<0);
 if (number(x)>-1&&number(x)<0) assert.ok(number(a)>0);
}
equal(div(add(value(3),value(2)),add(value(3),value(1))),5,4);
equal(div(value(-1),mul(value(4),add(value(3),value(1)))),-1,16);
for (const x of [-1e6,1e6]) {
 close((x-3)/(x-4),1,2e-6);
 close((x+2)/(x+1),1,2e-6);
}

// Signed conjugates at negative infinity: compare the original radical sums
// with stable expressions at moderate inputs, then inspect both far tails.
for (const x of [-1,-10,-100]) {
 close(Math.sqrt(4*x*x-3*x)+2*x,3/(Math.sqrt(4-3/x)+2),1e-10);
 close(Math.sqrt(9*x*x+6*x)+3*x,-6/(Math.sqrt(9+6/x)+3),1e-10);
 close(Math.sqrt(9*x*x+6*x)/x,-Math.sqrt(9+6/x),1e-10);
}
for (const x of [1,10,100]) close(Math.sqrt(9*x*x+6*x)-3*x,6/(Math.sqrt(9+6/x)+3),1e-10);
close(3/(Math.sqrt(4+3e-8)+2),3/4,2e-9);
close(-6/(Math.sqrt(9-6e-8)+3),-1,2e-9);
close(6/(Math.sqrt(9+6e-8)+3),1,2e-9);
for (const x of [-100,-1,-2/3,0,1,100]) assert.ok(9*x*x+6*x>=-1e-12);
for (const x of [-0.6,-0.1]) assert.ok(9*x*x+6*x<0);
for (const x of [1,10,100]) assert.ok(Math.sqrt(9*x*x+6*x)+3*x>=3*x);

// Check squeeze bounds on both sides, plus the exact trigonometric endpoint
// substitutions used for IVT. Numerical samples supplement, not replace, bounds.
for (const t of [-0.7,-0.2,-0.01,0.01,0.2,0.7]) {
 const g=2+t*Math.cos(1/t),w=3+t*t*Math.sin(1/t);
 assert.ok(g>=2-Math.abs(t)-1e-14&&g<=2+Math.abs(t)+1e-14);
 assert.ok(w>=3-t*t-1e-14&&w<=3+t*t+1e-14);
}
const ga=1/(2*Math.PI),gb=1/Math.PI;
assert.ok(ga>0&&ga<gb);
close(2+ga*Math.cos(1/ga),2+1/(2*Math.PI));
close(2+gb*Math.cos(1/gb),2-1/Math.PI);
const wa=2/(3*Math.PI),wb=2/Math.PI;
assert.ok(wa>0&&wa<wb);
const targetDifference=t=>t*t*(Math.sin(1/t)-1/2);
close(targetDifference(wa),-2/(3*Math.PI**2));
close(targetDifference(wb),2/Math.PI**2);
assert.ok(targetDifference(wa)<0&&targetDifference(wb)>0);

console.log('Calculus mastery workshops: reader/schema checks, exact rational identities, continuity parameters, IVT brackets, signed radical limits, and squeeze/IVT endpoints passed.');
