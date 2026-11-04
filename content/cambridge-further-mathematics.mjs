// Original FocusED teaching: scope checked against Cambridge 9231, 2026–27 v3.
// No official questions, mark schemes or textbook passages are reproduced.
export const FURTHER_MATH_KEY = 'cambridge-9231-further-mathematics';
export const FURTHER_MATH_SOURCES = [
  { title: 'Cambridge 9231 official 2026–2027 syllabus, version 3', url: 'https://www.cambridgeinternational.org/Images/697357-2026-2027-syllabus.pdf' },
  { title: 'Cambridge 9231 official syllabus update, August 2025', url: 'https://www.cambridgeinternational.org/Images/729291-2026-2027-syllabus-update.pdf' },
  { title: 'Cambridge 9231 official specimen and past-paper access', url: 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-further-9231/past-papers/' },
];
export const FURTHER_MATH_PAPERS = [
  { paper: 1, name: 'Further Pure Mathematics 1', minutes: 120, marks: 75, asWeight: 60, aLevelWeight: 30, topics: 7, prerequisite: '9709 Pure Mathematics 1 and 3' },
  { paper: 2, name: 'Further Pure Mathematics 2', minutes: 120, marks: 75, asWeight: null, aLevelWeight: 30, topics: 6, prerequisite: '9709 Pure Mathematics 1 and 3, plus 9231 Paper 1' },
  { paper: 3, name: 'Further Mechanics', minutes: 90, marks: 50, asWeight: 40, aLevelWeight: 20, topics: 6, prerequisite: '9709 Pure Mathematics 1 and 3 and Mechanics Paper 4' },
  { paper: 4, name: 'Further Probability & Statistics', minutes: 90, marks: 50, asWeight: 40, aLevelWeight: 20, topics: 5, prerequisite: '9709 Pure Mathematics 1 and 3 and Statistics Papers 5 and 6' },
];
const q = (question, answer) => ({ question, answer });
const card = (front, back) => ({ front, back });
const chart = (title, categoryLabel, unit, maximum, categories, name, values, caption, kind = 'line') => ({ type: 'data-chart', kind, title, categoryLabel, unit, maximum, categories, series: [{ name, values }], caption });
export const FURTHER_MATH_FIGURES = {
  'fp1-rational-graphs': chart('Positive branch of y=x+1/x', 'x', 'y', 3, ['0.5', '1', '1.5', '2', '2.5'], 'x+1/x', [2.5, 2, 13/6, 2.5, 2.9], 'Selected values joined as a visual guide, not an exact curve plot. The exact minimum is (1,2); this small positive-x window does not display the asymptotes or negative branch. Reconstruct those from the lesson.'),
  'fp1-matrices': { type: 'flow', title: 'Stretch first, then rotate: RS acts on a column', steps: [{ label: '(1,1)', detail: 'Original position column.' }, { label: 'S: horizontal stretch', detail: 'diag(2,1) sends (1,1) to (2,1).' }, { label: 'R: 90° anticlockwise', detail: 'R sends (2,1) to (−1,2), so the product is RS.' }], caption: 'Read the actions from left to right, while the corresponding matrix product acts from the right: RSv.' },
  'fp1-induction': { type: 'flow', title: 'The induction chain', steps: [{ label: 'Verify P(n₀)', detail: 'Establish the first stated integer case.' }, { label: 'Assume P(k)', detail: 'Let k be an arbitrary permitted integer.' }, { label: 'Prove P(k+1)', detail: 'Use the assumption to establish the implication.' }, { label: 'Conclude all n≥n₀', detail: 'Base case plus implication covers the whole integer chain.' }], caption: 'Several numerical checks cannot replace the implication.' },
  'fp2-hyperbolic': chart('Cosh on a non-negative input interval', 'x', 'cosh x', 4, ['0', '0.5', '1', '1.5', '2'], 'cosh x', [1, Math.cosh(.5), Math.cosh(1), Math.cosh(1.5), Math.cosh(2)], 'Selected exponential-definition values, joined as a guide. The full graph is even: reflect these values in the vertical axis. Its minimum is 1, not 0.'),
  'fp2-differential-equations': { type: 'flow', title: 'Choose a differential-equation method', steps: [{ label: 'Normalise and classify', detail: 'Record excluded points and whether the equation is first or second order.' }, { label: 'Build the general solution', detail: 'Integrating factor for first-order linear; CF plus PI for constant-coefficient forcing.' }, { label: 'Use the initial conditions', detail: 'Determine each arbitrary constant after adding the whole solution.' }, { label: 'Substitute back', detail: 'Verify the original equation, initial conditions and model interval.' }], caption: 'The initial conditions do not replace checking the differential equation itself.' },
  'mechanics-projectiles': chart('Height samples for vertical initial speed 14 m/s', 'Time t (s)', 'Height y (m)', 11, ['0', '0.5', '1', '1.5', '2', '2.5'], '14t−4.9t²', [0, 5.775, 9.1, 9.975, 8.4, 4.375], 'Samples of y=14t−4.9t² are joined as a guide, not straight-line physical motion. The exact maximum is 10 m at t=10/7 s; the sample at 1.5 s lies just below it. This graph shows height against time, not the trajectory in space.'),
  'mechanics-elasticity': chart('Hooke string force versus extension', 'Extension x (m)', 'Tension T (N)', 4, ['0', '0.05', '0.10', '0.15', '0.20'], 'T=19.6x', [0, .98, 1.96, 2.94, 3.92], 'For l=0.8 m and λ=15.68 N the gradient is λ/l=19.6 N/m. The triangular area from 0 to 0.2 m is stored elastic energy 0.392 J. Extension is measured from natural length.'),
  'statistics-continuous': chart('CDF for density f(x)=x/2 on (0,2)', 'x', 'F(x)', 1, ['0', '0.5', '1', '1.5', '2'], 'F(x)=x²/4', [0, .0625, .25, .5625, 1], 'Selected CDF values joined as a guide. The exact CDF is quadratic between 0 and 2, zero to the left and one to the right. Its height gives cumulative probability; this is not the density graph.'),
  'statistics-inference': { type: 'flow', title: 'Choose a mean-comparison design', steps: [{ label: 'Define the parameter', detail: 'One mean, paired mean difference, or difference between independent population means.' }, { label: 'Check assumptions', detail: 'Identify pairing, independence, normality and whether variances are known or can be pooled.' }, { label: 'Fix the alternative and level', detail: 'Choose the one- or two-sided tail before examining the statistic.' }, { label: 'Calculate and interpret', detail: 'Use the matching standard error, degrees of freedom and contextual conclusion.' }], caption: 'A paired design is analysed through differences; two independent samples use a different standard error.' },
  'statistics-pgf': chart('Probabilities encoded by (1+2t+3t²)/6', 'Value of X', 'Probability', .6, ['0', '1', '2'], 'P(X=x)', [1/6, 1/3, 1/2], 'The bars display the coefficients of the PGF, not the values of G(t). Their probabilities add to 1. The mean is 4/3 and variance 5/9.', 'grouped-bars'),
};
const figure = key => FURTHER_MATH_FIGURES[key] ? '\n\n```diagram\n' + JSON.stringify(FURTHER_MATH_FIGURES[key]) + '\n```\n' : '';
const paperGuide = {
  1: 'Paper 1 is compulsory for either AS route and for the full A Level. Its prerequisite is the Pure 1 and Pure 3 content of 9709; AS in Further Mathematics does not mean that ordinary AS Mathematics alone supplies every prerequisite. Work symbolically before using a calculator. Sketch or substitute a simple case to check a derived expression, but distinguish a check from a proof. In a structured answer, retain exact roots, fractions and multiples of π until a numerical approximation is requested. Record restrictions beside a substitution so that cancelled factors and transformed roots do not silently change the problem.',
  2: 'Paper 2 is required for the full A Level and is not an AS component. It assumes Paper 1 as well as 9709 Pure 1 and Pure 3. Connect a new method to a familiar one: matrix powers to eigenvectors, hyperbolic functions to exponentials, and differential equations to substitution and integration. Check an antiderivative by differentiation and a differential-equation solution in both the equation and its initial conditions. Keep arbitrary constants until conditions determine them. A numerical calculator check can expose an error, but a question asking you to derive or prove a result requires a visible mathematical argument.',
  3: 'Paper 3 can accompany Paper 1 for AS; all four papers are required for A Level. It assumes 9709 Pure 1 and Pure 3 and Mechanics Paper 4. Start every model with a labelled diagram, the body being considered, a positive direction and the forces acting on that body. Use the stated gravitational acceleration; g=9.8 m s⁻² is used in the examples unless another value is given. Keep vector components distinct from magnitudes. State where the model changes: a string can become slack, contact can be lost, or a collision can end one phase of motion and begin another.',
  4: 'Paper 4 can accompany Paper 1 for AS; the full A Level requires all four papers. It assumes 9709 Pure 1 and Pure 3 and Statistics Papers 5 and 6. Define the population quantity before stating hypotheses. Identify whether observations are independent or paired, whether a model is continuous or discrete, and which assumptions justify a distribution. Choose the tail of a test from its alternative hypothesis before looking at the data. A non-significant result is insufficient evidence against the null hypothesis, not proof that it is true. Interpret every statistical result in the context of the original population.',
};
function unit(paper, section, key, name, topics, body, questions, flashcards) {
  const number = Number(section.split('.')[1]);
  const order = [0, 0, 7, 13, 19][paper] + number;
  return { key, name: `Paper ${paper} · ${section} ${name}`, order,
    topics: topics.map(topic => `9231 ${section}: ${topic}`),
    lessons: [{ key: `${key}-core`, title: `${section} ${name}: methods, examples and checks`, body: `# ${name}\n\n## Route and prerequisites\n${paperGuide[paper]}\n\n${body}${figure(key)}\n\n## Independent practice with worked answers\n${questions.map((row, index) => `${index + 1}. ${row.question}\n\nAnswer: ${row.answer}`).join('\n\n')}\n\n## Retrieval prompts\n${flashcards.map(row => `- ${row.front} ${row.back}`).join('\n')}\n\n## Check your learning\nAttempt the questions before opening their answers. Mark the first incorrect line, explain why it fails, then reconstruct the solution without copying. Repeat with altered data and check the original conditions. This lesson gives a core treatment of the named syllabus topic; the original practice is not a complete past-paper bank or an official prediction of a grade.` }], questions, flashcards };
}
const pure1 = [
unit(1, '1.1', 'fp1-polynomial-roots', 'Roots of polynomial equations', ['coefficient relations for degrees 2–4', 'symmetric expressions and transformed roots'], `
## Coefficients encode relationships
For a monic cubic x³−s₁x²+s₂x−s₃ with roots α, β, γ, expansion gives s₁=α+β+γ, s₂=αβ+βγ+γα and s₃=αβγ. Divide a non-monic equation by its leading coefficient first. For a monic quartic the signs alternate: sum of roots, sum of pairwise products, sum of triple products and product are −b, c, −d and e in x⁴+bx³+cx²+dx+e. These identities count roots with multiplicity and remain valid for complex roots. You often need relationships between roots without finding any individual root.

Useful symmetric expressions can be rewritten using these sums. In a cubic, α²+β²+γ²=s₁²−2s₂. If no root is zero, 1/α+1/β+1/γ=s₂/s₃. Derive such identities by expanding instead of inventing a rule from a numerical pattern. A requested expression that is not symmetric may require additional information to identify a particular root.

## Worked example 1: information without solving
Suppose α, β, γ satisfy x³−4x²+x+6=0. Then s₁=4, s₂=1 and s₃=−6. Consequently α²+β²+γ²=4²−2=14 and the reciprocal sum is −1/6. For a check only, the polynomial factors as (x+1)(x−2)(x−3), whose roots give 1+4+9=14. Factoring is unnecessary for the coefficient method, and a less friendly cubic would be handled in the same way.

## Worked example 2: transform the variable
Find an equation with roots α+2, β+2, γ+2 for that cubic. Write y=x+2, so the original root is x=y−2. Substitute the entire expression: (y−2)³−4(y−2)²+(y−2)+6=0. Expansion gives y³−10y²+29y−20=0. Its sum of roots is 10, matching (α+β+γ)+6=10. Do not substitute y+2: that reverses the requested shift.

For reciprocal roots, put x=1/y and clear the denominator only after noting y≠0. Here 1/y³−4/y²+1/y+6=0 gives 6y³+y²−4y+1=0. No original root is zero because the constant term is nonzero. For squared roots, express the new elementary sums in terms of the old ones; for example their sum is s₁²−2s₂ and their product is s₃². Check whether distinct old roots can produce a repeated new root.

## Decisions and common errors
Choose coefficient identities for symmetric totals and substitution for a simple explicit change in each root. A polynomial equation can be multiplied by any nonzero constant without changing its roots, so a non-monic final equation is valid. A substitution involving reciprocals needs a nonzero-root condition. Keep the alternating signs consistent and do not replace α²+β² by (α+β)². If a parameter appears, use every independent coefficient relation before attempting numerical root finding.`, [
q('The roots of x³−3x²−4x+2=0 are a,b,c. Find a²+b²+c².', 'The sum is 3 and the pair sum is −4. Thus a²+b²+c²=3²−2(−4)=17; no root approximation is needed.'),
q('For x³−3x²−4x+2=0, find 1/a+1/b+1/c.', 'The root product is −2, so the reciprocal sum is (−4)/(−2)=2. The nonzero constant term ensures each reciprocal exists.'),
q('Find an equation whose roots are twice the roots of x²−5x+3=0.', 'Set x=y/2: y²/4−5y/2+3=0. Multiply by 4 to obtain y²−10y+12=0; the new sum is 10 and product 12.'),
q('Find the sum and product of all four roots of 2x⁴−6x³+x²+5x−8=0.', 'Divide by 2. The root sum is 3 and product is −4. The quartic constant has the same sign as its product.')
], [card('When can you use reciprocal-root identities?', 'Only after checking that no root is zero.'), card('How do you shift every root by h?', 'Set y=x+h, then substitute x=y−h in the old equation.'), card('Why do root identities work without real roots?', 'They follow algebraically by expanding the factorisation, including multiplicities.')]),
unit(1, '1.2', 'fp1-rational-graphs', 'Rational functions and graphs', ['asymptotes, turning points and range', 'reciprocal, square and modulus graph relationships'], `
## Separate the features before sketching
A rational function is a quotient of polynomials. Exclude zeros of its original denominator. A common factor that cancels creates a missing point rather than restoring that input. Polynomial division reveals end behaviour: a proper remainder tends to zero as |x| grows. A remaining denominator zero normally produces a vertical asymptote; the quotient supplies a horizontal or oblique asymptote. Check the limit on each side separately, because opposite sides can tend to different infinities.

Find axis intercepts from the original domain, and stationary points by differentiating. A range question asks which y-values have at least one permitted x. Rewrite y=f(x) as an equation in x; if it is quadratic, a non-negative discriminant is necessary for a real solution. Then check exceptional values that remove the quadratic term and any excluded original inputs. A graph can cross a horizontal or oblique asymptote; an asymptote describes limiting behaviour, not an impenetrable barrier.

## Worked example 1: an oblique asymptote and a gap in the range
For f(x)=(x²+1)/x, division gives f(x)=x+1/x with x≠0. Thus x=0 and y=x are asymptotes. The derivative is 1−1/x², so stationary points occur at x=±1: (1,2) is a minimum on the positive branch and (−1,−2) a maximum on the negative branch. There is no x-intercept since x²+1>0 and no y-intercept since x=0 is excluded. Alternatively yx=x²+1 gives x²−yx+1=0. Its discriminant y²−4≥0 implies y≤−2 or y≥2, exactly the range found from the turning points.

## Worked example 2: graph transformations by reasoning
Let f(x)=x²−1. The graph of y=1/f(x) has vertical asymptotes at x=±1, horizontal asymptote y=0, and passes through (0,−1). It is positive outside [−1,1] and negative inside; never replace it by the inverse function f⁻¹. For y²=f(x), real y exists only where x²−1≥0. There are upper and lower branches y=±√(x²−1), so the result is a relation rather than a single-valued function of x.

For y=|f(x)|, reflect portions below the x-axis upwards and retain portions above it. For y=f(|x|), keep the right-hand half and reflect that half across the y-axis. These operations are different. With f(x)=x−2, the first gives |x−2| with vertex (2,0), while the second gives |x|−2 with vertex (0,−2).

## Read inequalities from the permitted intervals
Solve (x²+1)/x>2 by writing (x−1)²/x>0. The numerator is non-negative, zero only at x=1; the denominator changes sign at zero. Hence x>0 excluding x=1. This excludes the asymptote and the strict-equality point. Multiplying by x without splitting its sign would lose or invent intervals. Label significant points and asymptotes before drawing smooth branches.`, [
q('Find the asymptotes of (x²+2x+3)/(x+1).', 'Division gives x+1+2/(x+1), so x=−1 is vertical and y=x+1 is oblique.'),
q('Find the range of x+4/x for x>0.', 'Differentiate: 1−4/x²=0 gives x=2 and value 4. The function tends to +∞ at both ends, so its range is y≥4.'),
q('Where is y²=x−3 real, and how many branches are there?', 'Require x≥3. Then y=±√(x−3); the branches meet at (3,0). Keeping only the positive root omits half the relation.'),
q('Describe the difference between |x−1| and |x|−1.', 'The first reflects negative outputs of x−1 and has vertex (1,0). The second reflects the right-hand input half of x−1 and has vertex (0,−1).')
], [card('Does cancelling restore a forbidden input?', 'No; keep the original domain restriction and mark the hole.'), card('How can a discriminant give a range?', 'Require the equation in x to have a permitted real solution for each candidate y.'), card('What is y=1/f(x)?', 'The reciprocal of the output, not the inverse function.')]),
unit(1, '1.3', 'fp1-summation', 'Summation of series', ['power sums and polynomial sums', 'partial fractions and telescoping finite/infinite series'], `
## A sum has limits and an index
The symbol Σ from r=1 to n means adding the stated expression at each integer in that inclusive range. Keep n fixed while r changes. Linearity allows constants and sums to be separated. The standard results are Σr=n(n+1)/2, Σr²=n(n+1)(2n+1)/6 and Σr³=[n(n+1)/2]². If the lower limit is not 1, subtract an initial sum rather than casually replacing n. For an expression (r+1)², either expand in r or shift the index and adjust both limits.

## Worked example 1: a polynomial total
Evaluate Σ from r=1 to n of (2r−1)². Expanding gives 4Σr²−4Σr+Σ1. Substitution yields 4n(n+1)(2n+1)/6−2n(n+1)+n. Put over a common denominator and simplify to n(4n²−1)/3. At n=2 the original sum is 1²+3²=10; the formula gives 2(16−1)/3=10. The check catches many index errors but does not establish the general result independently of the derivation.

## Telescoping means cancellation, not approximation
Partial fractions can turn a complicated term into a difference. If u_r=v_r−v_(r+1), the finite sum collapses to v_1−v_(n+1). Write the first three terms and the last two terms to show exactly what survives. When the shift is two or more, more than one boundary term survives at each end. The terms in the middle cancel because they are equal with opposite signs, not because they are small.

## Worked example 2: two terms survive at each end
Consider S_n=Σ from r=1 to n of 1/[r(r+2)]. Partial fractions give 1/[r(r+2)]=(1/2)(1/r−1/(r+2)). Therefore S_n=(1/2)[1+1/2−1/(n+1)−1/(n+2)]=3/4−1/[2(n+1)]−1/[2(n+2)]. The first term is 1/3 and substitution n=1 gives 3/4−1/4−1/6=1/3. As n→∞, both remaining fractions tend to zero, so the infinite series converges to 3/4. Do not omit the second surviving term at either boundary.

## Limits and convergence
An infinite series is the limit of its finite partial sums, if that limit is finite. A term tending to zero is necessary but not sufficient for convergence: the harmonic series is a counterexample. In a telescoping problem, derive S_n first and then take its limit. For Σ[1/(r+1)−1/(r+3)], the first retained terms are 1/2 and 1/3, not 1 and 1/2. An error at the lower boundary persists even after taking an infinite limit.

When deriving a new summation formula from an identity, write the identity at successive integers and sum both sides. For example, (r+1)³−r³=3r²+3r+1 links a telescoping cube difference to known lower-power sums. This approach explains why sum-of-squares formulas exist rather than treating them as unrelated facts. In an examination, show enough boundary terms that a reader can audit your cancellation.`, [
q('Evaluate Σ from r=1 to 5 of (3r²−r).', 'Use Σr²=55 and Σr=15, giving 3(55)−15=150.'),
q('Find Σ from r=3 to n of r, for integer n≥3.', 'Subtract the terms r=1,2 from the standard total: n(n+1)/2−3.'),
q('Find Σ from r=1 to n of 1/[r(r+1)].', 'Since 1/[r(r+1)]=1/r−1/(r+1), cancellation gives 1−1/(n+1)=n/(n+1).'),
q('Find the infinite sum of 1/[(r+1)(r+2)] for r=1,2,… .', 'The term is 1/(r+1)−1/(r+2). The finite sum is 1/2−1/(n+2), whose limit is 1/2.')
], [card('What should you find before an infinite sum?', 'A formula for the finite partial sum, followed by its limit.'), card('How do you change a lower summation limit?', 'Subtract the unwanted initial terms or shift the index and both endpoints.'), card('Does u_r→0 guarantee convergence?', 'No; it is a necessary condition, not a sufficient one.')]),
unit(1, '1.4', 'fp1-matrices', 'Matrices and transformations', ['matrix algebra, determinants and inverses up to order 3', 'plane transformations, composition and invariant features'], `
## Dimensions determine which operations exist
A matrix with m rows and n columns is m×n. Addition requires the same dimensions. For AB, the number of columns of A must equal the number of rows of B; each entry is a row-column dot product. Multiplication is associative but generally not commutative. A square identity matrix leaves compatible matrices unchanged under multiplication. The zero matrix is not a scalar zero that can be cancelled from every equation.

For A=[[a,b],[c,d]], det A=ad−bc. If this is nonzero, A⁻¹=(1/det A)[[d,−b],[−c,a]]. A determinant of zero makes A singular, so no two-sided inverse exists. For a 3×3 matrix, expansion by cofactors gives its determinant; the transpose of its cofactor matrix is its adjugate and A⁻¹=adj(A)/det A when non-singular. Verify a computed inverse by multiplying, preferably in both orders. Also (AB)⁻¹=B⁻¹A⁻¹: reversing the product requires reversing the operations.

## Worked example 1: invert and check
For A=[[2,1],[1,1]], the determinant is 2−1=1, so A⁻¹=[[1,−1],[−1,2]]. The product AA⁻¹ has first row (2−1,−2+2)=(1,0) and second row (1−1,−1+2)=(0,1). Thus it is the identity. Applied to a column vector (x,y), A sends it to (2x+y,x+y). The inverse retrieves the unique original point; a singular matrix would collapse at least one nonzero direction and could not retrieve every input.

## Transformation matrices act on columns
The columns of a transformation matrix are the images of (1,0) and (0,1). A rotation through θ anticlockwise is [[cosθ,−sinθ],[sinθ,cosθ]]. Reflection in the x-axis is diag(1,−1); reflection in y=x swaps coordinates. A shear parallel to the x-axis is [[1,k],[0,1]]. The magnitude of a determinant is the area scale factor; a negative determinant reverses orientation. Translation is not represented by a 2×2 matrix acting on ordinary position columns.

## Worked example 2: composition order
Let R=[[0,−1],[1,0]] rotate 90° anticlockwise and S=[[2,0],[0,1]] stretch horizontally by factor 2. Stretch first, then rotate: RS=[[0,−1],[2,0]]. The point (1,1) goes to (2,1), then (−1,2), agreeing with RS(1,1). In the reverse order SR=[[0,−2],[1,0]] gives (−2,1). The two results show why a verbal instruction must be translated into the correct product order.

## Fixed points and invariant lines
A fixed point satisfies Av=v, so solve (A−I)v=0. For the shear [[1,2],[0,1]], this requires y=0, so every point on the x-axis is fixed. An invariant line is mapped onto itself as a set; its points need not remain fixed. To test y=mx+c, substitute a general point (x,mx+c) into the transformation and require its image to satisfy that same equation for all x. Distinguish the image of one special point from an entire line.`, [
q('Find det [[3,2],[4,3]] and its inverse.', 'The determinant is 9−8=1, so the inverse is [[3,−2],[−4,3]]. Multiplication gives the identity.'),
q('A transformation has determinant −6. What happens to area?', 'Area is multiplied by 6, and orientation reverses. A negative area is not a geometric area.'),
q('Find the image of (2,−1) under [[1,3],[0,1]].', 'The image column is (2+3(−1),−1)=(−1,−1), an x-direction shear.'),
q('Find the fixed points of [[2,0],[0,1]].', 'Solve (2x,y)=(x,y), giving x=0 with y arbitrary: every point on the y-axis is fixed.')
], [card('Which transformation acts first in ABv?', 'B acts first, followed by A.'), card('What distinguishes invariant from fixed?', 'An invariant set maps onto itself; a fixed point keeps its own position.'), card('What does det A=0 mean?', 'A is singular and has no matrix inverse.')]),
unit(1, '1.5', 'fp1-polar', 'Polar coordinates', ['Cartesian/polar conversion and curve sketches', 'areas enclosed by polar curves'], `
## A point is located by distance and direction
With pole O and initial line along the positive x-axis, polar coordinates use r and θ, related by x=r cosθ, y=r sinθ and r²=x²+y². Angles in calculus are measured in radians. Different angle values can describe the same point after a full turn. If a formula gives negative r, interpret it using the stated convention: it lies on the opposite ray from θ. When a question uses a non-negative-radius convention, split or restrict intervals accordingly instead of drawing negative distances as though they were positive.

A sketch needs more than a memorised curve name. Check symmetry by replacing θ with −θ, π−θ or θ+π; find where r=0 and any maximum radius. Plot a few characteristic angles with their actual coordinates. An intersection of two curves may occur at the pole even when their zero radii occur at different angles. For non-pole intersections using r=f(θ)=g(θ), confirm that you have not lost a representation with a different polar angle.

## Worked example 1: recognise and trace a circle
For r=4 cosθ, multiply by r to get r²=4r cosθ. Thus x²+y²=4x, or (x−2)²+y²=4, a circle centred at (2,0) of radius 2. Taking −π/2≤θ≤π/2 keeps r≥0 and traces the circle once. At θ=0 the point is (4,0), while both endpoints reach the pole. This interval is a geometric choice; using an interval twice as long without considering retracing can double an area calculation.

## Sector areas become an integral
A thin sector of angle dθ and radius r has area approximately (1/2)r²dθ. Therefore an area traced once between rays θ=a and θ=b is (1/2)∫ from a to b of r² dθ. Between two curves over an interval with a consistent outer and inner curve, integrate (1/2)(r_outer²−r_inner²). Determine which curve is outer on every subinterval before subtracting. The square removes a sign in r but does not correct a curve traced twice.

## Worked example 2: area with a repeated-angle trap
For r=2(1+cosθ), −π≤θ≤π traces one cardioid with r≥0. Its area is (1/2)∫4(1+2cosθ+cos²θ)dθ. Use cos²θ=(1+cos2θ)/2. The odd or periodic cosine contributions integrate to zero over these limits, leaving 2(2π+π)=6π. Symmetry also permits twice the area over 0≤θ≤π. Merely using one quarter of the interval because a picture looks symmetric would be unjustified: this curve is symmetric about the initial line but not about the y-axis.

## Check before integrating
Write the interval, identify what part of the curve it traces and mark the boundary rays on the sketch. For intersections, solve the radius equations and check the pole separately. For areas between curves, test a midpoint in each interval to choose the outer curve. Keep exact trigonometric values at special angles. A correct antiderivative with incorrect geometric limits is still the wrong area.`, [
q('Convert polar (r,θ)=(6,π/3) to Cartesian coordinates.', 'x=6(1/2)=3 and y=6(√3/2)=3√3, so the point is (3,3√3).'),
q('Convert x²+y²=6y to a polar equation.', 'Use r²=6r sinθ. The circle is represented by r=6 sinθ, including the pole by continuity.'),
q('Find the area of r=3 for 0≤θ≤π/4.', 'Area=(1/2)∫₀^(π/4)9 dθ=9π/8, agreeing with an ordinary circular sector.'),
q('Find the non-pole intersection angle of r=2 and r=4cosθ in 0≤θ≤π/2.', 'Set 2=4cosθ, giving cosθ=1/2 and θ=π/3; here r=2 is nonzero.')
], [card('What is the polar area formula?', 'One half the integral of r² with respect to θ over a once-traced interval.'), card('Why check the pole separately?', 'Two curves can reach it at different angle values.'), card('How do you identify an outer polar curve?', 'Compare radii on each interval after finding intersections.')]),
unit(1, '1.6', 'fp1-vectors', 'Vectors, lines and planes', ['cross products and scalar triple products', 'planes, intersections, angles and shortest distances'], `
## Products answer different geometric questions
The dot product a·b=|a||b|cosθ is a scalar and detects perpendicularity. The cross product a×b is perpendicular to both vectors, has magnitude |a||b|sinθ and follows the right-hand orientation. Reversing the order changes its sign. For a=(a₁,a₂,a₃) and b=(b₁,b₂,b₃), the cross product is (a₂b₃−a₃b₂,a₃b₁−a₁b₃,a₁b₂−a₂b₁). Its magnitude is a parallelogram area, so a triangle area is half that magnitude. The scalar triple product a·(b×c) is an oriented volume; its absolute value gives the volume of the parallelepiped, and zero means the vectors are coplanar.

A plane through position a with normal n has equation (r−a)·n=0, equivalently r·n=a·n. A line r=p+td intersects that plane when (p+td)·n equals the plane constant. If d·n=0, it is parallel to the plane: test the constant to decide whether the whole line lies in it or never meets it.

## Worked example 1: a plane and a perpendicular foot
Take points A=(1,0,0), B=(1,2,0), C=(1,0,3). Direction vectors AB=(0,2,0), AC=(0,0,3) have cross product (6,0,0), so a normal is (1,0,0) and the plane is x=1. For P=(4,2,−1), a perpendicular through P has direction (1,0,0). Its intersection with x=1 is H=(1,2,−1), giving PH=3. In general, for n·r=d, the signed displacement along n is (n·P−d)/|n| and the unsigned distance is its absolute value.

## Worked example 2: skew lines
Let L₁ have r=(t,0,0) and L₂ have r=(0,s,2). Their directions a=(1,0,0), b=(0,1,0) have cross product (0,0,1). They are not parallel and never intersect because their z-coordinates differ. The shortest distance is |(q−p)·(a×b)|/|a×b|=|(0,0,2)·(0,0,1)|=2. The closest points are (0,0,0) and (0,0,2), and their connecting vector is perpendicular to both lines. In a general problem, write points p+ta and q+sb, then require their difference to have zero dot product with both a and b; solve the two equations for t and s.

## Angles and intersection lines
For two planes, use the acute angle between their normals: cosθ=|n₁·n₂|/(|n₁||n₂|). For a line and plane, sinφ=|d·n|/(|d||n|), because φ is complementary to the angle with the normal. To find a plane-plane intersection line, use direction n₁×n₂ and solve the two plane equations for one convenient point. Parallel normals require separate consistency checks.

Distances are non-negative, and a common perpendicular must connect points actually on the respective lines. A sketch helps classify the geometry but cannot prove that two lines intersect in three dimensions.`, [
q('Find (1,2,0)×(0,1,3).', 'The components are (2·3−0,0−1·3,1·1−2·0)=(6,−3,1). Its dot product with either original vector is zero.'),
q('Find the plane through (2,0,1) with normal (1,−2,3).', 'r·n=(2,0,1)·(1,−2,3)=5, so x−2y+3z=5.'),
q('Find the distance from (1,2,3) to x+2y+2z=2.', 'The numerator is |1+4+6−2|=9 and the normal magnitude is 3, so the distance is 3.'),
q('Find the angle between a line with direction (1,0,1) and the plane z=0.', 'The unit normal is (0,0,1), so sinφ=1/√2 and the acute angle is 45°. This is a line-plane angle, not a plane-plane angle.')
], [card('What does a scalar triple product measure?', 'Signed parallelepiped volume; its absolute value is geometric volume.'), card('What is perpendicular to both line directions?', 'Their nonzero cross product, useful for skew-line distance.'), card('How does a line-plane angle differ from a normal angle?', 'They are complementary, so use sine for the line-plane angle.')]),
unit(1, '1.7', 'fp1-induction', 'Proof by induction', ['base case and inductive implication', 'series, divisibility, recurrences and matrix statements'], `
## Induction proves a chain of implications
Let P(n) be a statement about integers n≥n₀. First prove P(n₀). Next suppose P(k) holds for an arbitrary integer k≥n₀ and use that assumption to prove P(k+1). State the conclusion for all permitted integers. Checking several values suggests a conjecture but does not prove it. Assuming P(k) in the inductive step is legitimate because you prove an implication; assuming P(k+1), or silently using the desired conclusion, makes the argument circular.

## Worked example 1: a summation identity
Prove that the sum of the first n positive odd numbers is n². At n=1, 1=1². Assume 1+3+…+(2k−1)=k². The next sum is the assumed sum plus its next term, 2(k+1)−1=2k+1. It therefore equals k²+2k+1=(k+1)². The base case and this implication establish the result for every positive integer. Notice that the next term is not 2k−1 again; writing the changed upper limit explicitly prevents that common error.

## Worked example 2: divisibility needs an integer expression
Prove that 5ⁿ−1 is divisible by 4 for n≥1. The base value is 4. Suppose 5ᵏ−1=4m for an integer m. Then 5^(k+1)−1=5(5ᵏ−1)+4=20m+4=4(5m+1). Since 5m+1 is an integer, the next expression is divisible by 4. Writing “it looks like a multiple of 4” is weaker than exhibiting that integer multiple. The same technique often subtracts a suitable multiple of the assumed expression from the next one.

## Recurrences: identify what changes
For u₁=2 and u_(n+1)=3u_n+2, testing gives 2,8,26, suggesting u_n=3ⁿ−1. The base case is 3−1=2. Assuming u_k=3ᵏ−1, the recurrence gives u_(k+1)=3(3ᵏ−1)+2=3^(k+1)−1. Both the recurrence and the original starting value are essential: the formula 2·3ⁿ−1 obeys the same recurrence but has the wrong initial term.

## Matrix and derivative statements
For a matrix identity Aⁿ=B(n), multiply the inductive assumption by A on the appropriate side, then show the product equals B(k+1). Preserve multiplication order; matrices cannot usually be commuted. A derivative pattern similarly uses one differentiation to go from the kth to the (k+1)th derivative. For f(x)=xeˣ, the pattern f^(n)(x)=(x+n)eˣ follows from the product rule: differentiating (x+k)eˣ gives (x+k+1)eˣ. Its natural base is n=0 or n=1, provided the chosen starting statement is stated correctly.

## Write a proof that can be audited
Separate the assumption from what you must establish. In a sum, isolate the new term; in a recurrence, substitute into the defining recurrence; in a divisibility argument, display the integer factor; in a matrix argument, carry out the product. End by connecting the base case and the implication. A result proved only for even integers does not automatically apply to odd integers: the step size and all needed starting cases must match.`, [
q('What is the base case for a statement asserted for every integer n≥3?', 'Check P(3), not P(1), unless a stronger statement is deliberately being proved.'),
q('Prove 1+2+…+n=n(n+1)/2 by the inductive step.', 'Assume the sum to k is k(k+1)/2. Add k+1 to get [k(k+1)+2(k+1)]/2=(k+1)(k+2)/2, the required formula at k+1; the separate base case n=1 also holds.'),
q('For u₁=1 and u_(n+1)=2u_n+1, prove u_n=2ⁿ−1.', 'At n=1 the formula gives 1. If u_k=2ᵏ−1, then u_(k+1)=2(2ᵏ−1)+1=2^(k+1)−1. Induction completes the proof.'),
q('Why is testing n=1,2,3 insufficient to prove a formula for every positive integer?', 'Those checks establish three cases only. Infinitely many later integers remain; an argument establishing the general implication or another valid proof is needed.')
], [card('What are the essential induction stages?', 'Base case, arbitrary inductive assumption, proof of the next case, general conclusion.'), card('What is a divisibility proof trying to exhibit?', 'The expression as the divisor multiplied by an integer.'), card('Can numerical trials prove an infinite statement?', 'No; they can suggest a conjecture and expose counterexamples.')]),
];
const pure2 = [
unit(2, '2.1', 'fp2-hyperbolic', 'Hyperbolic functions', ['exponential definitions, identities and graphs', 'inverse functions and logarithmic forms'], `
## Start with exponentials, not a trigonometric analogy
Define sinh x=(eˣ−e⁻ˣ)/2 and cosh x=(eˣ+e⁻ˣ)/2. Then tanh x=sinh x/cosh x; sech, cosech and coth are the corresponding reciprocals. Since cosh x>0 for every real x, tanh is always defined, whereas cosech and coth exclude x=0. The graph of sinh is odd, increasing and passes through the origin. Cosh is even with minimum 1 at x=0. Tanh is odd, increasing and approaches horizontal asymptotes ±1. Hyperbolic functions do not repeat periodically like sine and cosine.

Expanding the definitions proves cosh²x−sinh²x=1. Division by cosh²x gives 1−tanh²x=sech²x. Replacing x by 2x and expanding gives sinh2x=2sinh x cosh x and cosh2x=cosh²x+sinh²x. Signs differ from the circular identities: confusing a plus with a minus can invalidate every later line. A reliable fallback is to return to the exponential definitions.

## Worked example 1: an exact equation
Solve 3cosh x−sinh x=3. Substitution of the definitions gives [3(eˣ+e⁻ˣ)−(eˣ−e⁻ˣ)]/2=3, so eˣ+2e⁻ˣ=3. Put u=eˣ, where u>0. Multiplying by u gives u²−3u+2=0, hence u=1 or 2. Both are positive, so x=0 or ln2. Checking x=0 gives 3; checking x=ln2 uses cosh x=5/4 and sinh x=3/4, again giving 3. A negative quadratic solution for u would have to be rejected.

## Inverses require a chosen branch
Sinh is one-to-one on the real line, so sinh⁻¹x exists for every real x. Cosh must be restricted to non-negative inputs to define its usual inverse; cosh⁻¹x has domain x≥1 and range y≥0. Tanh⁻¹x has domain −1<x<1. The superscript −1 here means inverse function, not reciprocal. Derive logarithmic forms by writing y as the inverse, using the exponential definition, solving a quadratic in eʸ and selecting the root compatible with positivity and the chosen branch.

## Worked example 2: derive an inverse
Let y=sinh⁻¹x. Then 2x=eʸ−e⁻ʸ, so with u=eʸ>0, u²−2xu−1=0. Its roots are x±√(x²+1). The minus choice is negative for every real x and cannot equal eʸ. Therefore sinh⁻¹x=ln(x+√(x²+1)). Similarly cosh⁻¹x=ln(x+√(x²−1)) for x≥1, and tanh⁻¹x=(1/2)ln[(1+x)/(1−x)] for |x|<1. Check the domains before using these forms.

To solve tanh x=1/2, the inverse form gives x=(1/2)ln3. A sketch confirms one real solution because tanh is strictly increasing. An equation tanh x=2 has no real solution, although careless logarithm manipulation may produce an expression with an invalid argument.`, [
q('Find sinh(ln3) and cosh(ln3).', 'Use e^(ln3)=3 and e^(−ln3)=1/3: sinh=4/3 and cosh=5/3. Their squared difference is 1.'),
q('Solve cosh x=5/4 over the real numbers.', 'Set u=eˣ>0. Then u²−(5/2)u+1=0, whose roots are 2 and 1/2; x=±ln2.'),
q('State the real domain of tanh⁻¹x.', '−1<x<1, since tanh has range (−1,1). The endpoints are not included.'),
q('Express cosh2x using cosh x only.', 'Use sinh²x=cosh²x−1 in cosh²x+sinh²x, giving cosh2x=2cosh²x−1.')
], [card('What fundamental hyperbolic identity replaces sin²+cos²=1?', 'cosh²x−sinh²x=1.'), card('What is the standard inverse-cosh branch?', 'cosh restricted to input y≥0, so cosh⁻¹x has x≥1.'), card('Is sech x an inverse function?', 'No; sech x=1/cosh x, a reciprocal.')]),
unit(2, '2.2', 'fp2-eigenvalues', 'Matrices, systems and eigenvalues', ['consistency of three-variable systems', 'eigenvectors, diagonalisation and characteristic identities'], `
## A matrix equation represents simultaneous constraints
Write three linear equations in three unknowns as Ax=b, keeping the same variable order in every row. If det A≠0, the system has exactly one solution, x=A⁻¹b. If det A=0, no inverse exists; the system can be inconsistent or have infinitely many solutions. Row reduction distinguishes these cases. A row 0=c with c≠0 proves inconsistency; a zero row with a free variable can lead to a line or plane of solutions. Geometrically the three equations describe planes, so singularity alone does not say whether they share points.

## Worked example 1: singular does not mean no solution
Consider x+y+z=3, 2x+2y+2z=6 and x−y=1. The second equation repeats twice the first. Set z=t; solving x+y=3−t and x−y=1 gives x=2−t/2, y=1−t/2, z=t, a line of solutions. If the second right-hand side were 7 instead of 6, subtracting twice the first equation would give 0=1, so there would be no solution. Both coefficient matrices are singular, but their consistency differs.

## Eigenvalues identify preserved directions
A nonzero vector v is an eigenvector of A with eigenvalue λ when Av=λv. Thus (A−λI)v=0 requires det(A−λI)=0, the characteristic equation. Find λ first and solve the corresponding homogeneous system for a nonzero direction. Any nonzero scalar multiple is also an eigenvector. The zero vector is excluded because it would satisfy the equation for every λ and identify no direction.

## Worked example 2: diagonalise and take a power
For A=[[3,1],[0,2]], the characteristic equation is (3−λ)(2−λ)=0, so λ=3 or 2. At λ=3 an eigenvector is (1,0); at λ=2 one is (−1,1). Put these columns in Q=[[1,−1],[0,1]] and place matching eigenvalues in D=diag(3,2). Then A=QDQ⁻¹ and Aⁿ=QDⁿQ⁻¹. Multiplication gives Aⁿ=[[3ⁿ,3ⁿ−2ⁿ],[0,2ⁿ]]. At n=1 this returns A, and at n=0 it returns the identity. If the eigenvectors are reordered, reorder D to match them.

## The characteristic equation also constrains A
For this example, λ²−5λ+6=0. The Cayley–Hamilton result gives A²−5A+6I=0, hence A²=5A−6I. Multiplying by A repeatedly reduces higher powers to combinations of A and I. Since det A=6≠0, multiply the identity by A⁻¹ to obtain A⁻¹=(5I−A)/6, agreeing with the ordinary inverse formula.

The same ideas apply to 3×3 matrices in this course, with real distinct eigenvalues in the assessed eigenvalue problems. A diagonal 3×3 matrix has its diagonal entries as eigenvalues; a triangular matrix has the same property because its characteristic determinant is a product. For non-triangular cases, factor the cubic characteristic polynomial and solve three linear systems. Always check Av=λv for each chosen column before using diagonalisation.`, [
q('Find the eigenvalues of [[4,2],[0,1]].', 'The characteristic determinant is (4−λ)(1−λ), so the eigenvalues are 4 and 1.'),
q('Find an eigenvector for eigenvalue 1 of [[4,2],[0,1]].', 'Solve 3x+2y=0; one nonzero choice is (−2,3). Multiplication gives (−2,3), confirming the eigenvalue.'),
q('A has characteristic polynomial λ²−4λ+3. Express A² in terms of A and I.', 'Cayley–Hamilton gives A²−4A+3I=0, so A²=4A−3I.'),
q('Does det A=0 establish that Ax=b is inconsistent?', 'No. It establishes that the coefficient matrix is singular. Row reduction with the actual b distinguishes infinitely many solutions from no solutions.')
], [card('Can the zero vector be an eigenvector?', 'No; an eigenvector must give a nonzero direction.'), card('What must align in Q and D?', 'Each eigenvector column of Q must correspond to the eigenvalue in the same diagonal position of D.'), card('What does Cayley–Hamilton state?', 'A square matrix satisfies its own characteristic polynomial with scalar constants replaced by multiples of I.')]),
unit(2, '2.3', 'fp2-differentiation', 'Differentiation and Maclaurin series', ['inverse/hyperbolic derivatives', 'second derivatives in implicit and parametric forms', 'derivation of finite Maclaurin expansions'], `
## New derivatives still follow the chain rule
Differentiating exponential definitions gives (sinh x)′=cosh x, (cosh x)′=sinh x and (tanh x)′=sech²x. For inverse functions, implicit differentiation or a logarithmic form gives (arcsin x)′=1/√(1−x²), (arccos x)′=−1/√(1−x²), (sinh⁻¹x)′=1/√(1+x²), (cosh⁻¹x)′=1/√(x²−1) and (tanh⁻¹x)′=1/(1−x²), on their differentiable real domains. Composing with u(x) requires multiplying by u′. A formula at an interior point need not define a finite derivative at a domain endpoint.

## Worked example 1: a second derivative with a parameter
Let x=t² and y=t³ with t>0. Then dy/dx=(dy/dt)/(dx/dt)=3t²/(2t)=3t/2. To differentiate this with respect to x, first differentiate with respect to t, then divide by dx/dt again: d²y/dx²=(3/2)/(2t)=3/(4t). Simply taking d/dt of dy/dx would give a derivative with respect to the wrong variable. Since y=x^(3/2) for x>0, direct differentiation gives 3/(4√x), an independent check.

Implicit second derivatives require product and chain rules throughout. From x²+y²=25, obtain 2x+2yy′=0, so y′=−x/y where y≠0. Differentiate again: 2+2(y′)²+2yy″=0. Substituting the first derivative gives y″=−(x²+y²)/y³=−25/y³. Treating y as a constant in the second differentiation would lose the (y′)² term.

## Maclaurin coefficients are derivatives at zero
For a sufficiently differentiable function near zero, the first terms are f(0)+f′(0)x+f″(0)x²/2!+f‴(0)x³/3!+… . Each factorial belongs to its own derivative. Derive only as many terms as needed, and state a local approximation when truncating. A polynomial in powers of x is not automatically a valid global approximation; domains and nearby singularities matter.

## Worked example 2: derive rather than quote tan x
Let y=tan x. Then y′=1+y², y″=2yy′ and y‴=2(y′)²+2yy″. At x=0, y=0, y′=1, y″=0 and y‴=2. Therefore tan x=x+x³/3+terms of higher order near zero. For a short approximation at x=0.1 radians this gives 0.100333…, close to the calculator value. Using degrees would destroy these derivative coefficients.

Parity can check the algebra: sinh and tan are odd, so their Maclaurin series have no even powers; cosh and cosine are even. For a composition such as sinh(2x), either substitute 2x into its series or derive the coefficients with the chain rule. For a quotient, multiply a proposed series back by the denominator and match coefficients. Show the derivatives or coefficient relations requested in a derivation question.`, [
q('Differentiate sinh(3x²).', 'By the chain rule the derivative is 6x cosh(3x²). The inner derivative is essential.'),
q('Differentiate tanh⁻¹(2x) and state its real domain.', 'The derivative is 2/(1−4x²), valid on −1/2<x<1/2, the domain of the original real inverse function.'),
q('For x=eᵗ and y=t², find d²y/dx².', 'dy/dx=2te⁻ᵗ. Differentiate in t to obtain 2(1−t)e⁻ᵗ, then divide by dx/dt=eᵗ: d²y/dx²=2(1−t)e⁻²ᵗ.'),
q('Find the Maclaurin terms through x⁴ for cosh x.', 'The derivatives alternate cosh and sinh; at zero their values are 1,0,1,0,1. Thus cosh x=1+x²/2+x⁴/24+… .')
], [card('How do you find a parametric second derivative?', 'Differentiate dy/dx with respect to the parameter, then divide by dx/dt.'), card('What is the x³ Maclaurin coefficient?', 'f‴(0)/3!, not f‴(0) alone.'), card('Which angle measure is used in derivative series?', 'Radians.')]),
unit(2, '2.4', 'fp2-integration', 'Integration, bounds and curve measurements', ['inverse/hyperbolic substitutions and reduction', 'integral bounds and limiting sums', 'Cartesian, parametric and polar arc length; surfaces of revolution'], `
## Recognise the square before choosing a substitution
For a>0, integrals containing √(a²−x²), √(x²+a²) or √(x²−a²) often simplify with x=a sin u, x=a sinh u or x=a cosh u on suitable intervals. Complete the square first when a linear x term is present. Keep track of dx and of the sign of a square root; √(cos²u)=|cos u|, not automatically cos u. Definite-integral limits must change to match the new variable, or the final expression must be converted back before using old limits.

## Worked example 1: an inverse hyperbolic integral
Evaluate ∫ from 0 to 3 of dx/√(x²+4). Put x=2sinh u, so dx=2cosh u du and √(x²+4)=2cosh u because cosh u>0. The integrand becomes 1. Limits are u=0 and u=sinh⁻¹(3/2). The integral is therefore ln[(3+√13)/2]. Differentiating sinh⁻¹(x/2) gives 1/√(x²+4), verifying the antiderivative.

## Reduction formulae retain boundary terms
Let I_n=∫₀^(π/2) sinⁿx dx. Write sinⁿx=sin^(n−1)x sin x and integrate by parts. For n>1 the boundary product −sin^(n−1)x cos x vanishes. This gives I_n=(n−1)∫sin^(n−2)x cos²x dx=(n−1)(I_(n−2)−I_n). Hence I_n=(n−1)I_(n−2)/n. Start from I₀=π/2 or I₁=1 according to parity. For example I₄=(3/4)(1/2)(π/2)=3π/16. A different interval can leave nonzero boundary terms, so do not transfer the recurrence blindly.

## Rectangles give inequalities as well as estimates
For an increasing function on [a,b], equal-width left-endpoint rectangles underestimate its integral and right-endpoint rectangles overestimate it. With width Δx, keep the factor Δx in each total. Thus (1/n)Σ from r=1 to n of (r/n)² tends to ∫₀¹x²dx=1/3. For decreasing 1/x on positive intervals, the inequalities reverse. Draw one rectangle to decide direction before asserting an upper or lower bound.

## Worked example 2: length and surface area are different integrals
For y=x on 0≤x≤1, ds=√(1+(dy/dx)²)dx=√2 dx, so arc length is √2. Rotating this segment about the x-axis gives curved area ∫2πy ds=2π√2∫₀¹x dx=π√2. This is a cone's lateral area; no base disk is included unless requested. Radius is the perpendicular distance to the rotation axis, so about the y-axis use 2π|x|ds instead.

For x=x(t), y=y(t), ds=√[(dx/dt)²+(dy/dt)²]dt on a correctly oriented interval. For r=r(θ), polar length uses ds=√[r²+(dr/dθ)²]dθ. These are length elements, unlike the polar area element (1/2)r²dθ. Surface areas here are required for Cartesian or parametric curves, not polar surface-area formulae. Check dimensions and tracing to avoid counting a curve twice.`, [
q('Find ∫ dx/√(9−x²) for |x|<3.', 'It is arcsin(x/3)+C. Differentiating gives (1/3)/√(1−x²/9)=1/√(9−x²).'),
q('Using I_n=(n−1)I_(n−2)/n, find ∫₀^(π/2)sin³x dx.', 'The odd-index recurrence ends at I₁=∫₀^(π/2)sin x dx=1. Thus I₃=(2/3)I₁=2/3; the even-index base I₀ is not used.'),
q('Find the length of x=3t,y=4t for 0≤t≤2.', 'The speed along the curve is √(3²+4²)=5, so the length is ∫₀²5 dt=10.'),
q('Identify the limit of (1/n)Σ from r=1 to n of [1+(r/n)] as n→∞.', 'This is a right-endpoint Riemann sum for ∫₀¹(1+x)dx=3/2. The interval width is 1/n.')
], [card('What must change in a definite-integral substitution?', 'Both dx and the limits, unless converting back before evaluation.'), card('What distinguishes surface area from arc length?', 'Multiply the length element by the circumference 2π times the distance to the rotation axis.'), card('Why can reduction formulas have extra terms?', 'Integration by parts can leave nonzero boundary products.')]),
unit(2, '2.5', 'fp2-complex', 'Complex numbers and de Moivre', ['integer powers and all roots', 'trigonometric identities, roots of unity and complex series'], `
## Multiplication adds arguments
Write z=r(cosθ+i sinθ)=re^(iθ), with r≥0. Multiplying complex numbers multiplies their moduli and adds their arguments. De Moivre's theorem gives [r(cosθ+i sinθ)]ⁿ=rⁿ(cos nθ+i sin nθ) for integer n. Negative powers require z≠0. For positive integers, induction uses the angle-addition formulas in the inductive step. A fractional-power notation needs care because a nonzero complex number has several distinct nth roots; a calculator's principal value returns only one.

## Worked example 1: all cube roots
Solve z³=8i. The right-hand side has modulus 8 and arguments π/2+2kπ. Therefore each root has modulus 2 and argument π/6+2kπ/3, for k=0,1,2. The roots are √3+i, −√3+i and −2i. Cubing each gives 8i, and their equal angular spacing is 2π/3. Using only θ/3=π/6 would omit two solutions. Repeating k=3 gives the first root again, so exactly three consecutive k-values suffice.

Roots of unity solve zⁿ=1: e^(2πik/n), k=0,…,n−1. They sit on a regular n-gon centred at the origin. Their sum is zero when n>1, from the geometric series or the x^(n−1) coefficient of zⁿ−1. If ω is a non-real cube root of unity, 1+ω+ω²=0 and ω³=1. These relations reduce high powers and simplify symmetric products.

## Worked example 2: derive a multiple-angle identity
Expand (cosθ+i sinθ)³ and compare its real part with cos3θ. This gives cos3θ=cos³θ−3cosθ sin²θ=4cos³θ−3cosθ. Comparing imaginary parts similarly gives sin3θ=3sinθ−4sin³θ. Reversing the first identity yields cos³θ=(cos3θ+3cosθ)/4, useful for integration. A proof should display the expansion and comparison, not simply quote the final identity.

## Real and imaginary parts can sum a series
Let C=Σ from r=0 to n of cos(rθ) and S the corresponding sine sum. Then C+iS=Σe^(irθ)=[1−e^(i(n+1)θ)]/[1−e^(iθ)] when e^(iθ)≠1. Multiply numerator and denominator by appropriate half-angle factors or a conjugate to separate parts. At θ a multiple of 2π, use the original sum: C=n+1 and S=0, because the quotient formula has a zero denominator. Weighted or binomial-coefficient sums can instead arise by expanding (1+e^(iθ))ⁿ and taking real or imaginary parts.

## Check completeness and geometry
List every root once and state its modulus and permitted argument convention. A negative real number has argument π or −π depending on the chosen range; either can generate the same complete root set with all k-values. Do not distribute a principal square root over a product as a universal complex identity. When a real-valued final result comes from a complex method, explain why the imaginary part vanishes or is being deliberately selected.`, [
q('Write (1+i)⁴ in exact Cartesian form using its modulus and argument.', '1+i=√2 e^(iπ/4), so its fourth power is 4e^(iπ)=−4.'),
q('Find all fourth roots of 16.', 'Their modulus is 2 and arguments are kπ/2 for k=0,1,2,3: 2,2i,−2,−2i.'),
q('If ω³=1 and ω≠1, simplify 1+ω+ω².', 'Factor ω³−1=(ω−1)(ω²+ω+1). Since ω−1≠0, the requested sum is zero.'),
q('Express sin³θ using sinθ and sin3θ.', 'From sin3θ=3sinθ−4sin³θ, rearrange to sin³θ=(3sinθ−sin3θ)/4.')
], [card('How many nth roots does a nonzero complex number have?', 'Exactly n distinct roots, equally spaced in argument by 2π/n.'), card('What does a negative exponent require?', 'The original complex number must be nonzero.'), card('Why check a complex-series denominator?', 'A quotient derivation may exclude an angle that must instead be evaluated in the original sum.')]),
unit(2, '2.6', 'fp2-differential-equations', 'Differential equations', ['integrating factors', 'complementary functions and particular integrals', 'substitution, initial conditions and model interpretation'], `
## First-order linear equations have a product-rule structure
Put the equation in the form y′+P(x)y=Q(x). An integrating factor is μ=e^(∫P dx) on an interval where the coefficients are defined. Multiplication gives (μy)′=μQ, so integrate and divide by μ. A constant multiplier in μ is unnecessary because it is absorbed into the arbitrary integration constant. If the original coefficient of y′ is not 1, divide before finding the integrating factor and record any excluded points.

## Worked example 1: applying one initial condition
Solve y′+2y=eˣ with y(0)=1. The integrating factor is e²ˣ. Then (e²ˣy)′=e³ˣ and e²ˣy=e³ˣ/3+C. Hence y=eˣ/3+Ce⁻²ˣ. At zero, 1=1/3+C, so C=2/3. Substituting gives y′+2y=eˣ as required. Integrating Q alone would miss the product-rule transformation and give an incorrect solution.

## Second-order constant coefficients
For ay″+by′+cy=f(x), the complementary function solves the homogeneous equation. Its auxiliary equation am²+bm+c=0 gives: distinct real roots m₁,m₂, so C₁e^(m₁x)+C₂e^(m₂x); a repeated root m, so (C₁+C₂x)e^(mx); or roots α±iβ, so e^(αx)(C₁cosβx+C₂sinβx). A particular integral is any one solution with the stated forcing. The general solution is the complementary function plus that particular integral.

## Worked example 2: forcing that overlaps the complementary function
Solve y″−3y′+2y=eˣ. The auxiliary roots are 1 and 2, giving C₁eˣ+C₂e²ˣ. A trial Aeˣ fails because it is already a homogeneous solution; try A x eˣ. Its derivatives are A(x+1)eˣ and A(x+2)eˣ. Substitution gives A[(x+2)−3(x+1)+2x]eˣ=−Aeˣ. Thus A=−1 and y=C₁eˣ+C₂e²ˣ−xeˣ. Two independent initial conditions would determine the two constants. Multiplying by x resolves a single overlap; a repeated overlap can require x².

For polynomial forcing, try a polynomial of appropriate degree, allowing for overlap with homogeneous constant terms. For sine/cosine forcing, include both A cos(px)+B sin(px), since differentiation mixes them. If a suitable trial is supplied, substitute it and compare coefficients rather than treating its parameter as a new arbitrary constant.

## Substitutions change derivatives as well as variables
If x=eᵗ, then dy/dx=(1/x)dy/dt and x²d²y/dx²=d²y/dt²−dy/dt. Thus x²y″+xy′−y=0 becomes y_tt−y=0, giving y=C₁x+C₂/x on x>0. If y=ux, the derivative is y′=u+xu′, not xu′ alone. After solving the transformed equation, return to the original variables and conditions. A model solution should also respect physical restrictions such as non-negative populations or the time interval in which the original assumptions apply.`, [
q('Find an integrating factor for y′−(3/x)y=x² on x>0.', 'P=−3/x, so μ=e^(−3lnx)=x⁻³. Multiplication gives (x⁻³y)′=x⁻¹.'),
q('Find the complementary function of y″−4y′+4y=0.', 'The auxiliary equation is (m−2)²=0, so y=(C₁+C₂x)e²ˣ. Two identical exponential terms alone would supply only one independent constant.'),
q('Find the complementary function of y″+4y=0.', 'The roots are ±2i, so y=C₁cos2x+C₂sin2x.'),
q('Solve y′+y=2 with y(0)=5.', 'The general solution is y=2+Ce⁻ˣ. The initial condition gives C=3, so y=2+3e⁻ˣ; substitution verifies the equation.')
], [card('What is the first-order integrating factor?', 'e to the integral of P after writing y′+Py=Q.'), card('What is the full second-order linear solution?', 'Complementary function plus one particular integral.'), card('Why multiply a trial particular integral by x?', 'To remove overlap with a homogeneous solution; repeated overlap can require a higher power.')]),
];
const mechanics = [
unit(3, '3.1', 'mechanics-projectiles', 'Motion of a projectile', ['horizontal/vertical equations and trajectory', 'range, height, velocity and modelling assumptions'], `
## Resolve the motion, then reconnect it through time
Model the projectile as a particle, ignore air resistance and use constant vertical acceleration −g. With initial speed u at angle α above the horizontal, horizontal speed stays u cosα while vertical speed is u sinα−gt. Taking the launch point as origin gives x=u cosα·t and y=u sinα·t−(1/2)gt². The horizontal and vertical motions share the same time even though their accelerations differ. A wind or drag model would require different equations and is outside this simple model.

If cosα≠0, eliminate t to obtain y=x tanα−gx²/(2u²cos²α). This trajectory equation relates positions; velocity still requires differentiation or the component equations. At the greatest height, the vertical velocity is zero, not the entire velocity. The speed there is |u cosα| unless the motion is purely vertical.

## Worked example 1: same-level landing
A particle is launched at 20 m s⁻¹ and angle 30° from a horizontal surface. Its vertical initial component is 10 and its horizontal component is 10√3. Setting y=0 gives t(10−4.9t)=0. Discard t=0 for the later landing, giving T=100/49≈2.04 s. The range is 10√3·100/49=1000√3/49≈35.3 m. The maximum height is (10²)/(2·9.8)=250/49≈5.10 m, reached at 50/49 s. These values apply to landing at the launch level; a lower or higher landing surface requires its own y condition.

## Worked example 2: a target with unknown angle
A particle launched at 14 m s⁻¹ must pass through (10,0), with g=9.8. Put T=tanα and use sec²α=1+T² in the trajectory equation. Then 0=10T−[9.8·100/(2·196)](1+T²)=10T−2.5(1+T²). Hence T²−4T+1=0 and T=2±√3. The two launch angles are 15° and 75°, giving low and high trajectories with the same range. Both need positive flight times, which they have. Not every target produces two physical solutions; a quadratic discriminant can indicate one or none, but each candidate must still satisfy the model and geometry.

## Velocity at a position
Find t from the horizontal coordinate, then calculate v_x and v_y. Speed is √(v_x²+v_y²). The direction uses both the tangent ratio and the signs of the components: a negative v_y with positive v_x means below the horizontal. For the first example, at t=1 s the components are (10√3,0.2), so the particle is still rising very slightly. The maximum is just later than one second.

## Model checks
Draw the launch and landing levels separately, define whether an angle is above or below a horizontal line, and retain all geometrically possible roots until tested. The familiar u²sin2α/g range formula assumes equal launch and landing heights and unobstructed motion. It cannot replace solving y=−h for a projectile launched from a cliff.`, [
q('A projectile is launched horizontally at 12 m s⁻¹ from height 19.6 m. Find its flight time and horizontal range.', 'The vertical drop gives 19.6=(1/2)(9.8)t², so t=2 s. The horizontal range is 12·2=24 m.'),
q('For initial components (8,6) m s⁻¹, find velocity at t=0.5 s.', 'Horizontal velocity remains 8. Vertical velocity is 6−9.8(0.5)=1.1, so the velocity components are (8,1.1) m s⁻¹.'),
q('For initial vertical component 14 m s⁻¹, find maximum height above launch.', 'Use v_y²=u_y²−2gh with v_y=0: h=196/19.6=10 m.'),
q('Why is acceleration nonzero at the highest point?', 'Only the vertical velocity is momentarily zero. Gravity still produces downward acceleration g throughout the flight.')
], [card('What connects the component equations?', 'The same elapsed time t.'), card('When does the standard range formula apply?', 'For landing at the launch height under the constant-g, no-drag particle model.'), card('What vanishes at the highest point?', 'Vertical velocity, not generally speed or acceleration.')]),
unit(3, '3.2', 'mechanics-equilibrium', 'Equilibrium of a rigid body', ['moments, composite centres of mass and force balance', 'friction, sliding and toppling conditions'], `
## A rigid body can translate and rotate
For coplanar equilibrium, resolve forces in two independent directions and set their sums to zero; also set the sum of moments about a chosen point to zero. A force moment is its magnitude multiplied by the perpendicular distance from the point to its line of action. Choose clockwise or anticlockwise as positive and keep it consistent. Taking moments about a support eliminates forces acting through that support, often simplifying the equations.

The body's weight can be represented by a single force through its centre of mass. Symmetry locates the centre of a uniform rectangle, rod or sphere. For particles or uniform composite pieces, x̄=Σm_ix_i/Σm_i and similarly for ȳ. For a lamina of constant thickness and density, masses are proportional to areas; for a uniform wire, to lengths. A removed section can be treated as negative mass relative to the whole, provided the same reference axes are used for every piece.

## Worked example 1: reactions on a loaded beam
A uniform horizontal beam of length 4 m and weight 80 N rests on supports at both ends. A 120 N load acts 1 m from the left end. Let upward reactions be R_A and R_B. Vertical balance gives R_A+R_B=200. Moments about A give 4R_B=80(2)+120(1)=280, hence R_B=70 N and R_A=130 N. Both are positive, so both supports remain in contact under this idealised model. A negative reaction at a simple support would signal that the assumed contact cannot occur.

## Worked example 2: a composite centre
Join a uniform 3×1 rectangle occupying 0≤x≤3, 0≤y≤1 to a uniform 1×2 rectangle occupying 0≤x≤1, 1≤y≤3. Their areas are 3 and 2; their centres are (1.5,0.5) and (0.5,2). The composite centre is x̄=[3(1.5)+2(0.5)]/5=1.1 and ȳ=[3(0.5)+2(2)]/5=1.1. The pieces do not overlap, so their areas can be added directly. Counting an overlap twice would give the wrong mass and moment.

## Sliding and toppling are different limits
Static friction satisfies |F|≤μR. Use F=μR only at impending sliding, not in every equilibrium situation. At impending toppling the resultant ground reaction acts at the edge of the contact region: take moments about that edge. A uniform block with base width b and height h on an inclined plane topples when the vertical through its centre reaches the downhill edge. Geometry gives tanθ=b/h. Sliding begins at tanθ=μ if no other forces act. Compare the two threshold angles to determine which occurs first.

For example, b=0.6 m, h=1.2 m gives a toppling threshold tanθ=0.5. With μ=0.3 it slides first; with μ=0.8 it reaches toppling before sliding under the stated slow-tilt model. Include forces from ropes or pushes explicitly; these can change both thresholds. Equilibrium is a model of zero resultant and zero resultant moment, not merely an object appearing motionless in a sketch.`, [
q('A 30 N force acts 0.4 m perpendicularly from a pivot. Find its moment magnitude.', 'Moment=30·0.4=12 N m. Use the perpendicular distance, not an arbitrary distance along the body.'),
q('Two particles of masses 2 kg and 3 kg lie at x=0 and x=5 m. Find their centre of mass.', 'x̄=[2(0)+3(5)]/(2+3)=3 m from the origin.'),
q('A body has normal reaction 50 N and μ=0.4. Is static friction necessarily 20 N?', 'No. Its maximum available magnitude is 20 N. The actual friction is whatever equilibrium requires within that bound.'),
q('A uniform block has base width 0.8 m and height 2 m. Find its toppling slope angle.', 'At the limiting position tanθ=b/h=0.4, so θ=arctan0.4≈21.8°. This assumes no earlier sliding or additional forces.')
], [card('What distance belongs in a moment?', 'The perpendicular distance to the force line of action.'), card('When is F=μR justified?', 'At limiting equilibrium for impending sliding.'), card('Where is the reaction at impending toppling?', 'At the relevant edge of the support region.')]),
unit(3, '3.3', 'mechanics-circular', 'Circular motion', ['angular speed and inward resultant force', 'horizontal circles and vertical-circle energy/contact'], `
## Centripetal describes the resultant, not an extra force
For radius r and angular speed ω in radians per second, speed v=rω and inward acceleration is v²/r=rω². The actual forces must provide a radial resultant mv²/r. Do not draw a separate “centripetal force” in addition to tension, weight and contact forces. A constant speed still involves acceleration because the velocity direction changes continuously. For nonuniform speed, a tangential component can also occur; a radial equation alone does not describe every component of motion.

## Worked example 1: a conical pendulum
A particle of mass 0.5 kg moves in a horizontal circle on a taut light string of length 1 m, at 60° to the vertical. The radius is sin60°=√3/2 m, not the full string length. Vertical balance gives Tcos60°=mg=4.9, so T=9.8 N. Horizontally, Tsin60°=mv²/r. Therefore v²=(9.8sin60°)(√3/2)/0.5=14.7 and v≈3.83 m s⁻¹. The angular speed is v/r≈4.43 rad s⁻¹. There is no vertical acceleration in this horizontal circle.

## Energy links positions in a vertical circle
For smooth constrained motion with no energy loss, kinetic plus gravitational potential energy is constant. If a particle rises by h, its squared speed decreases by 2gh. At each position, resolve forces towards the centre separately. In a vertical circle, the weight's radial component varies with the angle, so tension is generally not constant. A string pulls but cannot push; a smooth contact force also acts only in its physically allowed direction. A negative computed tension or contact force means the assumed constraint has failed.

## Worked example 2: a complete string circle
A particle on a light string of length r passes the lowest point with speed u. The top is 2r higher, so v_top²=u²−4gr. At the top, both weight and tension act inward: T+mg=mv_top²/r. For the string to remain taut there, require T≥0, hence v_top²≥gr and u²≥5gr. At the limiting case u=√(5gr), the top tension is zero and the bottom tension follows T_bottom−mg=mu²/r, giving T_bottom=6mg. The minimum bottom speed is not merely √(4gr): reaching the height with zero speed is insufficient to maintain circular motion at the top.

## Locate constraint failure
At angle θ from the downward vertical, height gained is r(1−cosθ), giving v²=u²−2gr(1−cosθ). The inward component of weight is −mg cosθ, so T−mg cosθ=mv²/r and T=m(u²/r−2g+3gcosθ). Set T=0 to find a possible slackening angle, then check that the particle reaches it with non-negative speed and within the stated motion interval. After slackening, its path is a projectile until another event changes the motion; continuing the circle equations would be invalid.

For a particle on a rigid rod, the rod can push or pull, so the string's non-negative-tension condition does not automatically apply. Read the constraint description before selecting a completion condition.`, [
q('A particle moves at 6 m s⁻¹ in a circle of radius 2 m. Find its acceleration magnitude.', 'v²/r=36/2=18 m s⁻², directed towards the centre.'),
q('Find speed when r=0.8 m and ω=5 rad s⁻¹.', 'v=rω=4 m s⁻¹. The inward acceleration is rω²=20 m s⁻².'),
q('At the top of a vertical string circle, v²=2gr. Find tension in terms of mg.', 'T+mg=mv²/r=2mg, so T=mg. The string remains taut there.'),
q('Find the minimum bottom speed for a complete vertical circle on a string of length 2 m.', 'Require u²≥5gr=5(9.8)(2)=98. The limiting speed is √98=7√2≈9.90 m s⁻¹ under the ideal string model.')
], [card('Is centripetal force an additional force?', 'No; it is the inward resultant of the actual forces.'), card('What condition applies to string tension?', 'It cannot be negative; zero can mark the start of slackness.'), card('Why combine energy with radial equations?', 'Energy relates speeds at different heights; the radial equation determines the constraint force.')]),
unit(3, '3.4', 'mechanics-elasticity', 'Hooke’s law and elastic energy', ['natural length, modulus and extension', 'equilibrium and energy with strings or springs'], `
## Extension is measured from natural length
For an elastic string with natural length l, modulus λ and positive extension x, tension is T=λx/l. The modulus has units of force. A spring with stiffness k uses force magnitude k|x| with direction towards its natural-length configuration; its stiffness is k=λ/l when that notation is used. A string becomes slack when its length is less than its natural length, while a spring can act in compression. Read which physical object is modelled before extending the algebra to negative x.

Elastic potential energy relative to the natural length is λx²/(2l)=(1/2)kx² while the elastic model is active. This follows from the area under a linear force-extension graph, so it is not Tx: force varies during stretching. The model assumes a light elastic object obeying Hooke's law within its elastic range. A real string can have a limiting extension or nonlinear response; extrapolating indefinitely is a modelling assumption.

## Worked example 1: static extension
A 0.4 kg particle hangs at rest from a light elastic string with natural length 0.8 m and modulus 15.68 N. Vertical equilibrium requires T=mg=3.92 N. Thus 15.68x/0.8=3.92, giving x=0.2 m. Its string length is 1.0 m, not 0.2 m. The stored elastic energy is 15.68(0.2)²/(2·0.8)=0.392 J. It is half the final tension multiplied by the extension because tension increased linearly from zero during stretching.

## Worked example 2: a particle released at natural length
A mass m is released from rest while a vertical light elastic string of natural length l is just taut and unstretched. Let x be its downward extension. At a later point, loss in gravitational potential energy is mgx and gain in elastic energy is λx²/(2l). Conservation gives (1/2)mv²=mgx−λx²/(2l). At the first lowest point v=0 and x>0, so x=2mgl/λ. This is twice the static extension mgl/λ. At the static-equilibrium position the falling particle usually has its greatest speed, not zero speed, because the net force changes sign there.

For m=0.5 kg, l=1 m and λ=19.6 N, static extension is 0.25 m and the first maximum extension is 0.5 m. Substituting x=0.25 into the energy equation gives kinetic energy 1.225−0.6125=0.6125 J, hence v²=2.45 and v≈1.57 m s⁻¹. At x=0.5, both sides balance with zero kinetic energy.

## More than one elastic object
Draw each force separately and calculate each extension from its own geometry and natural length. If two springs are stretched, include both elastic-energy terms in an energy equation; do not add their moduli unless the arrangement justifies an equivalent stiffness. On a rough incline, gravity's component along the plane and work against friction also matter. In a conical-pendulum problem, the circle radius uses the stretched length l+x, and tension must simultaneously satisfy Hooke's law and the vertical/radial equations. Never assume the dynamic extension equals its static value unless the equations show this.`, [
q('A string has λ=30 N, l=1.5 m and extension 0.2 m. Find tension.', 'Hooke’s string law gives T=λx/l=30(0.2)/1.5=4 N. The formula uses the 0.2 m extension, not the 1.7 m stretched length.'),
q('For the same string, find stored elastic energy.', 'E=λx²/(2l)=30(0.04)/3=0.4 J. Equivalently, the area under the linear force-extension graph is (1/2)(4)(0.2)=0.4 J.'),
q('A vertical spring of stiffness 98 N m⁻¹ supports 2 kg at rest. Find extension.', 'kx=mg gives x=19.6/98=0.2 m. This is extension, not total length.'),
q('Why can a string not exert the negative tension obtained from T=λx/l when x<0?', 'The Hooke string formula applies in extension. For a shorter-than-natural string the physical model is slack with zero tension; a string cannot push.')
], [card('What is extension?', 'Actual length minus natural length, with the active model checked.'), card('Why is elastic energy not Tx?', 'The elastic force changes linearly with extension; integrate it or use the triangular force-extension area.'), card('Does static equilibrium mean a moving mass stops there?', 'No; net force can be zero while its velocity is nonzero.')]),
unit(3, '3.5', 'mechanics-variable-force', 'Linear motion under a variable force', ['choice of dv/dt or v dv/dx', 'separable differential equations and physical domains'], `
## Match the derivative to the force dependence
Newton's second law gives m dv/dt=F, where F is the resultant force in the chosen positive direction. If F is given in terms of time, integrate with respect to time. If it depends on speed, the equation may be separable in v and t. If F depends on position, use acceleration a=v dv/dx and integrate with respect to x. The chain-rule identity follows from dv/dt=(dv/dx)(dx/dt), with dx/dt=v. Applying constant-acceleration formulas to a force that varies generally gives the wrong result.

Separate variables only on intervals where divisions are valid, and consider constant-speed or equilibrium solutions before dividing by a factor that could be zero. Initial conditions fix the integration constant and identify the physical branch. A speed is non-negative; a signed velocity can change sign. The derivative choice does not remove this distinction.

## Worked example 1: linear resistance
A particle of mass 2 kg moves horizontally with initial speed 6 m s⁻¹ under a resistive resultant force −4v N. Newton's law gives 2dv/dt=−4v, so dv/v=−2dt for v>0. Integration yields ln v=−2t+C, and the initial condition gives v=6e⁻²ᵗ. Integrating dx/dt with x(0)=0 gives x=3(1−e⁻²ᵗ) m. Speed tends to zero but never equals zero at a finite positive time under this model; the limiting distance is 3 m. That asymptotic conclusion is a feature of the ideal resistance law.

## Worked example 2: a position-dependent force
A 1 kg particle starts at x=0 with velocity 4 m s⁻¹ and experiences resultant F=−2x N. Use v dv/dx=−2x. Integrating gives (1/2)v²=−x²+C, and the initial data give C=8. Thus v²=16−2x². The particle first stops at x=2√2 m. Up to that point choose v=+√(16−2x²), because it is initially moving in the positive direction. Past the turning point the negative branch describes its return, if the force law continues to apply. Stopping instantaneously does not mean the force has disappeared: there F=−4√2 N and acceleration is negative.

## Gravity and terminal speed
For downward motion with linear upward resistance kv, the equation is m dv/dt=mg−kv. The equilibrium velocity is v_T=mg/k. If released from rest, separation gives v=v_T(1−e^(−kt/m)). The speed approaches v_T from below, so terminal velocity is a limiting speed rather than a finite-time switch. With quadratic resistance, m dv/dt=mg−kv² gives a different separated integral and terminal speed √(mg/k). Use the stated resistance law rather than mixing the two formulas.

## Audit the physical result
Differentiate the proposed v(t) or v²(x) and substitute into the original equation. Check units in exponents: kt/m must be dimensionless. Apply the initial condition in the original variables. Restrict square roots to non-negative radicands and explain the chosen sign. If solving for time, reject negative times only when time zero is explicitly the start of the physical motion; do not discard a mathematical branch without stating the modelling reason.`, [
q('For m=3 kg and resultant F=6t N, find v(t) given v(0)=2 m s⁻¹.', '3dv/dt=6t, so dv/dt=2t and v=t²+C. The initial condition gives v=t²+2 m s⁻¹.'),
q('A 2 kg particle experiences F=−8v N. Find v(t) if v(0)=5.', 'dv/dt=−4v, giving v=5e⁻⁴ᵗ. The negative force is opposite its initially positive velocity.'),
q('For m=1, F=4x and v=2 at x=0, find v² as a function of x.', 'v dv/dx=4x gives v²/2=2x²+C. The initial condition gives C=2, so v²=4x²+4.'),
q('A falling mass is 0.6 kg with linear resistance 1.2v N. Find its terminal speed.', 'Balance mg=1.2v_T: v_T=0.6(9.8)/1.2=4.9 m s⁻¹ downward. This is a limiting speed in the ideal model.')
], [card('When is a=v dv/dx useful?', 'When the resultant force is expressed as a function of position.'), card('What can be lost by dividing by v?', 'An equilibrium or zero-velocity solution that must be checked separately.'), card('How do you verify a motion solution?', 'Differentiate, substitute into Newton’s law and check the initial conditions and physical interval.')]),
unit(3, '3.6', 'mechanics-momentum', 'Momentum and collisions', ['direct and oblique impact of smooth spheres', 'restitution, impulses and fixed surfaces'], `
## Choose the system and the line of impact
During a short collision, momentum is conserved in a direction with negligible external impulse on the system. For two smooth spheres the impulsive force acts along the line joining their centres at contact, called the line of impact. Perpendicular velocity components are unchanged because smooth contact supplies no tangential impulse. Newton's restitution law applies to the relative normal components: speed of separation equals e times speed of approach, with 0≤e≤1 in this model. It does not apply to each whole oblique velocity vector.

For direct one-dimensional impact, choose a positive direction. If u_A>u_B before impact with A approaching B, then v_B−v_A=e(u_A−u_B). Combine this with m_Au_A+m_Bu_B=m_Av_A+m_Bv_B. Signed velocities are essential: a rebounding particle has a negative component if the original forward direction was positive. A perfectly elastic collision has e=1; e=0 means zero relative normal separation speed, not necessarily that the system stops.

## Worked example 1: two spheres in direct impact
A sphere of mass 2 kg moving at 5 m s⁻¹ strikes a stationary smooth sphere of mass 3 kg; e=1/2. Momentum gives 10=2v_A+3v_B. Restitution gives v_B−v_A=2.5. Substituting v_B=v_A+2.5 gives 10=5v_A+7.5, hence v_A=0.5 and v_B=3 m s⁻¹. They separate because v_B>v_A. The initial kinetic energy is 25 J and the final energy is (1/2)(2)(0.5²)+(1/2)(3)(3²)=13.75 J, so 11.25 J is lost. Momentum conservation does not imply kinetic-energy conservation.

## Worked example 2: oblique impact with a wall
A smooth vertical wall has a horizontal normal. A particle approaches it with velocity components (4,3) m s⁻¹, where the first component points towards the wall. If e=0.75, the normal component reverses and becomes −3 while the tangential component remains 3. Its speed after impact is √18=3√2 m s⁻¹. Before impact the speed was 5; multiplying the whole speed by e would give 3.75 and be wrong. The wall provides external impulse to the particle, so the particle's own normal momentum is not conserved.

## Impulse and energy checks
Impulse on a particle is its momentum change m(v−u). The other sphere receives the equal and opposite impulse in an isolated two-body collision. For a fixed smooth surface, the tangential impulse is zero; the normal impulse can be large even over a very short time. Kinetic energy cannot increase when 0≤e≤1 under the stated smooth collision model, so an increase is a useful alarm for a sign or component error.

For two obliquely colliding spheres, resolve both initial velocities along the line of centres and perpendicular to it. Solve the two direct-impact equations for the normal components, retain each tangential component, and recombine to obtain speed and direction. Subsequent motion may need gravity or another collision; use the outgoing velocities as the new initial conditions rather than continuing to apply the impact equations indefinitely.`, [
q('Two equal smooth spheres collide directly with velocities 6 and 0 m s⁻¹ and e=1. Find their final velocities.', 'Momentum gives v_A+v_B=6 and restitution gives v_B−v_A=6. Thus v_A=0 and v_B=6: the normal velocities exchange.'),
q('A particle approaches a fixed wall normally at 8 m s⁻¹ and rebounds at 5 m s⁻¹. Find e.', 'e=speed of separation/speed of approach=5/8. Use positive speed magnitudes in this ratio, with the rebound sign handled in velocity equations.'),
q('A 0.2 kg particle changes velocity from +4 to −3 m s⁻¹. Find its impulse.', 'Impulse=m(v−u)=0.2(−3−4)=−1.4 N s, opposite the initial positive direction.'),
q('In an oblique impact against a smooth fixed surface, which velocity component is unchanged?', 'The component parallel to the surface is unchanged. Only the normal component reverses and is multiplied in magnitude by e.')
], [card('Where does restitution apply?', 'Along the line of impact, to relative separation and approach speeds.'), card('Is kinetic energy always conserved in a collision?', 'No; that requires a perfectly elastic collision under the model.'), card('What does smooth contact imply during impact?', 'No tangential impulse, so each tangential velocity component is unchanged.')]),
];
const statistics = [
unit(4, '4.1', 'statistics-continuous', 'Continuous random variables', ['piecewise densities and cumulative distributions', 'expectations, percentiles and transformed variables'], `
## A density assigns area, not point probability
A probability density f(x) must be non-negative on its support and have total integral 1. For a continuous variable, P(a<X<b)=∫ₐᵇf(x)dx and P(X=c)=0. A density value can exceed 1 because it is an area, not a height, that is a probability. If the density is defined in pieces, integrate each relevant piece over its own interval and sum. A function can integrate to 1 yet fail as a density because it becomes negative somewhere.

The cumulative distribution F(x)=P(X≤x) is the integral of the density from the lower end of the support to x. It is non-decreasing, continuous for an ordinary continuous density, starts at 0 and ends at 1. Where differentiable, F′(x)=f(x). At a boundary between pieces, use the accumulated area from all earlier pieces; starting every branch's integral at zero can make the CDF discontinuous or decrease.

## Worked example 1: normalise, then find a percentile
Let f(x)=kx for 0<x<2 and zero otherwise. Normalisation gives k∫₀²x dx=2k=1, so k=1/2. Thus F(x)=0 for x≤0, x²/4 for 0<x<2, and 1 for x≥2. The median m satisfies F(m)=1/2, so m=√2, using the positive root inside the support. P(0.5<X<1.5)=(1.5²−0.5²)/4=1/2. Notice that the interval's length alone would not supply its probability because the density is not uniform.

## Expectations of functions
For a function g, E[g(X)]=∫g(x)f(x)dx over the support. Hence E(X)=∫xf(x)dx and Var(X)=E(X²)−[E(X)]². It is generally false that E[g(X)]=g(E[X]); nonlinear transformations do not commute with averaging. In the previous example, E(X)=(1/2)∫₀²x²dx=4/3 and E(X²)=(1/2)∫₀²x³dx=2. Therefore Var(X)=2−16/9=2/9.

## Worked example 2: transform through a CDF
Let Y=X² for the same non-negative X. Its support is 0<y<4. Because squaring is increasing there, P(Y≤y)=P(X≤√y)=F_X(√y)=y/4. Differentiating gives f_Y(y)=1/4 on (0,4), so Y is uniform on that interval. Its mean is 2, agreeing with E(X²). Using f_X(√y) as the new density without a derivative factor would incorrectly give √y/2 and would not integrate to 1.

If a transformation is decreasing, reverse the inequality when solving g(X)≤y. If it is not one-to-one, split the event into all relevant support intervals before taking probabilities. For Y=X² with X allowed to be positive or negative, both −√y and +√y can contribute. Check the final CDF endpoints, differentiate by pieces, verify non-negativity and integrate the transformed density to 1. These checks expose omitted branches and wrong support intervals.`, [
q('Find k if f(x)=k for 1<x<5 is a density.', 'The total area is 4k=1, so k=1/4; the density is zero outside the stated interval.'),
q('For f(x)=2x on 0<x<1, find E(X) and Var(X).', 'E(X)=∫₀¹2x²dx=2/3. E(X²)=∫₀¹2x³dx=1/2, hence Var(X)=1/2−4/9=1/18.'),
q('For F(x)=x³ on 0<x<1, find the upper quartile.', 'Solve F(q)=0.75, giving q=(3/4)^(1/3). It lies in the correct support.'),
q('If X is uniform on (0,1) and Y=1−X, find F_Y(y) for 0<y<1.', 'P(Y≤y)=P(X≥1−y)=1−F_X(1−y)=y. Thus Y is also uniform on (0,1).')
], [card('Can a density exceed 1?', 'Yes; only probabilities, obtained as areas, must lie between 0 and 1.'), card('How do you find a transformed density safely?', 'Find the transformed support and CDF from an event inequality, then differentiate.'), card('What is E[g(X)]?', 'The integral of g(x)f(x), generally not g(E[X]).')]),
unit(4, '4.2', 'statistics-inference', 'Inference using normal and t-distributions', ['one-sample, paired and pooled two-sample tests', 'normal comparisons and confidence intervals'], `
## Choose the design before the formula
An independent sample of n observations from a normal population with unknown variance gives T=(X̄−μ₀)/(S/√n), which has t-distribution with n−1 degrees of freedom under H₀:μ=μ₀. Here S²=Σ(x_i−x̄)²/(n−1) is the unbiased sample variance. A small sample does not justify a normal approximation just because a calculator can compute one. State the alternative hypothesis and use its one or two tails consistently.

For paired observations, first calculate one difference per pair and perform a one-sample t-test on those differences. Normality concerns the differences; treating the two paired lists as independent discards the design. For two independent normal populations with a common unknown variance, pool their sample variances: s_p²=[(n₁−1)s₁²+(n₂−1)s₂²]/(n₁+n₂−2). The standard error of the difference is s_p√(1/n₁+1/n₂), with n₁+n₂−2 degrees of freedom. The equal-variance assumption must be justified or stated; pooling is not a universal rule.

## Worked example 1: a one-sample test and interval
A random sample of 9 measurements from a normal population has mean 52 and sample standard deviation 3. Test H₀:μ=50 against H₁:μ>50 at 5%. The statistic is t=(52−50)/(3/√9)=2 with 8 degrees of freedom. The one-tailed critical value is approximately 1.860, so reject H₀: the data provide evidence that the mean exceeds 50. A 95% two-sided confidence interval instead uses t_(8,0.975)≈2.306, giving 52±2.306(1)=[49.694,54.306]. Different tail allocations explain why that two-sided interval can contain 50 while the one-sided test rejects.

## Worked example 2: a pooled standard error
Two independent normal samples have n₁=10, n₂=15, means 12 and 10, and sample variances 4 and 9. Assuming equal population variances, s_p²=[9(4)+14(9)]/23=162/23. The standard error is √[(162/23)(1/10+1/15)]=√(27/23)≈1.083. For a null difference of zero, t=2/√(27/23)≈1.846 with 23 degrees of freedom. A two-sided 5% critical value is about 2.069, so there is insufficient evidence of a difference. The corresponding 95% interval is 2±2.069√(27/23), approximately [−0.242,4.242].

## Known variances and interpretation
With known population variances and independent normal samples, use a normal statistic with standard error √(σ₁²/n₁+σ₂²/n₂); large-sample normal approximations require their stated conditions. Confidence intervals use the estimate ± critical value times its standard error. A 95% procedure covers the fixed parameter in 95% of repeated samples under its assumptions; it does not mean 95% of individuals lie inside the mean interval.

Report the test statistic, reference distribution, tail, critical comparison or p-value, and contextual conclusion. Keep the significance level chosen before inspecting the result. A p-value is a probability of a result at least as extreme under the null model, not the probability that the null hypothesis is true.`, [
q('A normal sample has n=16, x̄=10.5 and s=2. Test statistic for H₀:μ=10?', 't=(10.5−10)/(2/√16)=1, with 15 degrees of freedom. A conclusion also needs the alternative and significance level.'),
q('Eight paired differences have mean 1.5 and sample SD 2. Find the t statistic against zero mean difference.', 't=1.5/(2/√8)=3√2/2≈2.121 with 7 degrees of freedom. The analysis uses the eight differences, not sixteen independent observations.'),
q('Find a pooled variance for n₁=6,s₁²=4,n₂=8,s₂²=9.', 's_p²=[5(4)+7(9)]/(6+8−2)=83/12. The weights are degrees of freedom, not sample sizes themselves.'),
q('With x̄=20, SE=0.5 and an appropriate critical value 2.1, find a confidence interval.', '20±2.1(0.5)=20±1.05, giving [18.95,21.05]. The interval concerns the stated population parameter.')
], [card('What is analysed in a paired t-test?', 'One difference per pair, with assumptions applied to those differences.'), card('When is a pooled t-test appropriate?', 'For independent normal samples with a justified common unknown population variance.'), card('What does failing to reject H₀ mean?', 'There is insufficient evidence against it at the chosen level; it has not been proved true.')]),
unit(4, '4.3', 'statistics-chi-square', 'Chi-squared tests', ['goodness of fit and fitted distributions', 'contingency-table independence and degrees of freedom'], `
## Compare counts with a specified model
For mutually exclusive exhaustive categories, a goodness-of-fit test compares observed counts O_i with expected counts E_i under H₀. The statistic χ²=Σ(O_i−E_i)²/E_i is non-negative; larger values indicate a larger discrepancy. Use counts, not percentages alone, because sample size affects the evidence. Categories should be arranged so expected counts are at least 5. If grouping is needed, combine suitable categories and recalculate both the statistic and degrees of freedom.

With k final categories and p distribution parameters estimated from the same data, degrees of freedom are k−1−p. Subtract one for the fixed total and one for each independently fitted parameter. A fully specified distribution has p=0. Estimating a Poisson mean from the observations, for example, normally uses p=1. Compute theoretical probabilities for all final categories, including any tail group, then multiply by the total sample size.

## Worked example 1: equal category probabilities
Four categories are hypothesised equally likely. In 100 independent observations, counts are 18,22,27,33. Each expected count is 25. The contributions are 49/25,9/25,4/25,64/25, so χ²=126/25=5.04. There are 4−1=3 degrees of freedom. The upper-tail 5% critical value is approximately 7.815. Since 5.04<7.815, there is insufficient evidence against equal category probabilities. This does not prove exact equality or show that a single future observation has a 95% chance of following the model.

## Independence uses row and column totals
For a contingency table under H₀ that the two classifications are independent, E_(ij)=(row total_i)(column total_j)/(grand total). Sum the same cell contributions over the whole table. Degrees of freedom are (r−1)(c−1) after any valid grouping, assuming the usual fixed-total formulation. The alternative is that an association exists; it does not by itself establish a causal effect.

## Worked example 2: a 2×2 table
Two independent groups each contain 50 people. The first has counts 30 and 20 in two response categories; the second has counts 20 and 30. Column totals are both 50 and the grand total is 100, so every expected count is 25. The statistic is four times 25/25=4, with (2−1)(2−1)=1 degree of freedom. The uncorrected 5% critical value is about 3.841, so reject independence at that level. The 9231 syllabus does not require Yates' correction; introducing it here would change the requested test.

## Assumptions and transparent grouping
Observations should be sampled independently and each should enter exactly one category. Repeated measurements from the same person cannot automatically be treated as independent counts. Check expected counts, not merely observed ones, against the minimum. Combine groups using a defensible classification rule and show the final expected table. If an expected count is zero, the usual χ² expression is not defined and the model/categories need examination. State the fitted parameters, final category count and resulting degrees of freedom rather than selecting a table row by habit.`, [
q('For O=(12,18) and E=(15,15), calculate χ².', 'χ²=(−3)²/15+3²/15=18/15=1.2. With fully specified probabilities there is 1 degree of freedom.'),
q('A goodness-of-fit test has 7 final categories and one parameter fitted from the sample. Find degrees of freedom.', 'df=7−1−1=5. Use the category count after any grouping.'),
q('A contingency cell has row total 40, column total 30 and grand total 120. Find its expected frequency.', 'E=40·30/120=10 under the independence hypothesis.'),
q('Find degrees of freedom for a 3×4 independence table.', '(3−1)(4−1)=6, assuming no further structural constraints and adequate expected counts.')
], [card('Which tail is used in a standard χ² discrepancy test?', 'The upper tail: unusually large discrepancies oppose the model.'), card('Which counts need to be at least 5 here?', 'Expected counts after defensible grouping.'), card('Does association prove causation?', 'No; the test assesses a statistical association under its sampling assumptions.')]),
unit(4, '4.4', 'statistics-nonparametric', 'Non-parametric tests', ['sign and Wilcoxon signed-rank tests', 'matched pairs, rank-sum tests and normal approximations'], `
## Less distributional structure still requires assumptions
A non-parametric test can be useful when a normal population model is not appropriate. It is not assumption-free. A sign test uses only whether observations lie above or below a proposed median, or whether paired differences are positive or negative. Under a continuous null distribution with the stated median and no ties, the number of positive signs has Bin(n,1/2) distribution. The syllabus's assessed rank questions avoid tied ranks, values exactly at the hypothesised median and zero paired differences. Real data with these features require additional handling rather than silent deletion.

## Worked example 1: exact sign test
Eight independent observations all exceed a hypothesised population median m₀. Test H₀:m=m₀ against H₁:m>m₀. Under H₀, X, the count above m₀, is Bin(8,1/2). The one-sided probability P(X≥8)=1/256≈0.00391. At 5% reject H₀: there is evidence of a higher median. A two-sided alternative would include both extreme directions and yield 2/256 here. Tail choice follows the research question, not whichever gives a smaller p-value.

## Signed ranks use magnitudes as well as directions
For a one-sample Wilcoxon signed-rank test, subtract the hypothesised median; for matched pairs, calculate the specified within-pair difference. Rank the absolute nonzero differences from smallest to largest, then add ranks separately for positive and negative differences. Under the relevant symmetric null distribution, unusually small signed-rank totals indicate a shift. The symmetry assumption matters: signed-rank and sign tests are not interchangeable merely because both refer to a central value.

## Worked example 2: construct signed-rank sums
Suppose paired differences are −1,2,−3,5,8. Absolute values are already in increasing order, so their ranks are 1,2,3,4,5. The positive rank sum is 2+4+5=11 and the negative sum is 1+3=4. They total 15=n(n+1)/2, a useful check. For a two-sided test, a small value of the smaller sum can be compared with the appropriate exact table; the computed sums alone do not constitute a rejection without a significance level and critical comparison.

## Independent groups use rank sums
For the Wilcoxon rank-sum test, combine both independent samples, rank all observations together and sum ranks in one sample. If the sample sizes are m and n, that sample's rank sum has null mean m(m+n+1)/2 and variance mn(m+n+1)/12 with no ties. The total of all pooled ranks is (m+n)(m+n+1)/2. Use this method for independent samples, not matched pairs. Under the syllabus's symmetric distribution assumptions, it can test whether the populations are the same; a location-only interpretation additionally needs compatible shapes.

## Large samples and approximations
For a signed positive-rank sum with n untied differences, the null mean is n(n+1)/4 and variance n(n+1)(2n+1)/24. A normal approximation can be used when appropriate, with a continuity correction respecting the inclusive discrete tail. The sign count likewise has mean n/2 and variance n/4. Before using an approximation, identify the actual statistic and its tail; mixing a rank sum's variance with a sign count produces meaningless results. Report the assumptions and a contextual conclusion, not merely “non-parametric is safer”.`, [
q('Six observations all exceed m₀. Find the one-sided exact sign-test p-value for a higher median.', 'Under H₀, X~Bin(6,1/2), so P(X≥6)=1/64≈0.0156. For a prechosen 5% one-sided test, reject H₀.'),
q('For differences −2,1,4,−7, find positive and negative signed-rank sums.', 'Absolute values in rank order are 1,2,4,7. Positive ranks are 1 and 3, giving 4; negative ranks are 2 and 4, giving 6. The total is 10.'),
q('For a rank-sum test with sample sizes m=4,n=6, find the mean and variance of the first sample’s rank sum.', 'Mean=4(11)/2=22. Variance=4·6·11/12=22, assuming no ties and the null exchangeability conditions.'),
q('Which test structure fits before-and-after measurements on the same people?', 'A paired-sample method: apply a sign test or, when its symmetry assumptions hold, a matched-pairs signed-rank test to the differences. An independent rank-sum test ignores the pairing.')
], [card('What does a sign test discard?', 'Magnitude information; it uses the directions relative to the hypothesised centre.'), card('What is ranked in a signed-rank test?', 'Absolute nonzero differences, with their original signs restored when summing ranks.'), card('When do you pool and rank both samples?', 'For a rank-sum test of two independent groups, not a paired test.')]),
unit(4, '4.5', 'statistics-pgf', 'Probability generating functions', ['constructing PGFs and recovering probabilities', 'factorial moments, variance and sums of independent variables'], `
## A PGF encodes a non-negative integer distribution
For X taking values 0,1,2,…, define G_X(t)=E(t^X)=Σp_rtʳ wherever the series converges. The coefficient of tʳ is P(X=r). Since probabilities sum to 1, G_X(1)=1 when evaluating the distribution's PGF; G_X(0)=P(X=0), with the constant term interpreted directly. A polynomial proposed as a PGF must have non-negative coefficients and coefficient sum 1. Negative integer values of X would require a different generating representation rather than silently fitting this definition.

Differentiate term by term where justified: G′(1)=E(X), while G″(1)=E[X(X−1)]. Therefore Var(X)=G″(1)+G′(1)−[G′(1)]². The second derivative is a factorial moment, not E(X²) itself. Higher derivatives can similarly retrieve factorial moments or coefficients at zero, but this course's core calculations focus on mean, variance and distributions of sums.

## Worked example 1: extract the distribution and moments
Suppose G(t)=(1+2t+3t²)/6. Its probabilities at 0,1,2 are 1/6,1/3,1/2. Differentiate: G′(t)=(2+6t)/6 and G″(t)=1. Hence E(X)=4/3 and Var(X)=1+4/3−16/9=5/9. Directly E(X²)=0+1/3+4(1/2)=7/3, giving the same variance after subtracting 16/9. This independent check confirms the factorial-moment correction.

## Standard distributions have recognisable PGFs
For Bin(n,p), independence of Bernoulli trials gives G(t)=(1−p+pt)ⁿ. For Poisson(λ), summing e^(−λ)(λt)ʳ/r! gives e^[λ(t−1)]. A geometric variable counting the trial number of the first success, with support 1,2,…, has G(t)=pt/[1−(1−p)t]. If instead X counts failures before the first success, support begins at zero and the numerator is p. Define the convention before differentiating. A discrete uniform variable on 0,…,n has G(t)=(1+t+…+tⁿ)/(n+1), with the value at t=1 evaluated by its sum or a limit if using a quotient form.

## Worked example 2: sum independent variables
Let X~Poisson(2) and Y~Poisson(3), independently. Then E[t^(X+Y)]=E(t^Xt^Y)=E(t^X)E(t^Y), so G_(X+Y)(t)=e^[2(t−1)]e^[3(t−1)]=e^[5(t−1)]. Recognising the PGF shows X+Y~Poisson(5), with mean and variance 5. Independence is what permits the factorisation. Without it, multiplying marginal PGFs is generally invalid.

## Recognise shifted and combined distributions
For Y=X+c with non-negative integer c, G_Y(t)=tᶜG_X(t). For Y=kX with positive integer k, G_Y(t)=G_X(tᵏ). These are different operations: adding one shifts every exponent by one, while doubling X doubles each exponent. For two independent binomials, their sum is binomial when their success probabilities match; different p values normally leave a product that is not one binomial PGF. To find an individual probability of a sum, expand only the coefficient needed rather than unnecessarily expanding a large polynomial.`, [
q('For G(t)=0.2+0.5t+0.3t², find P(X=0) and E(X).', 'The constant coefficient gives P(X=0)=0.2. G′(t)=0.5+0.6t, so E(X)=1.1.'),
q('Write the PGF of Bin(4,0.3).', 'Each Bernoulli trial has PGF 0.7+0.3t, so four independent trials give (0.7+0.3t)⁴.'),
q('If G′(1)=3 and G″(1)=10, find Var(X).', 'Var(X)=10+3−3²=4. Using G″(1)−[G′(1)]² would incorrectly give 1.'),
q('Independent X~Bin(2,1/2) and Y~Bin(3,1/2). Find the distribution of X+Y.', 'Multiply PGFs: [(1+t)/2]²[(1+t)/2]³=[(1+t)/2]⁵, so X+Y~Bin(5,1/2).')
], [card('What is G″(1)?', 'E[X(X−1)], a factorial moment.'), card('Why multiply PGFs for a sum?', 'Independence factors E(t^Xt^Y) into the product of expectations.'), card('Why specify a geometric convention?', 'Counting trials starts at 1; counting failures starts at 0, producing different PGFs and means.')]),
];

// Keep syllabus identifiers and authored records stable while offering the
// requested textbook-led teaching sequence. A combined unit is not a book chapter.
export const FURTHER_MATH_SYLLABUS_UNITS = [...pure1, ...pure2, ...mechanics, ...statistics];
export const FURTHER_MATH_STUDY_KEYS = [
  'fp1-matrices', 'fp1-summation', 'fp1-induction', 'fp1-polynomial-roots',
  'fp1-rational-graphs', 'fp1-polar', 'fp1-vectors',
  ...pure2.map(row => row.key), ...mechanics.map(row => row.key), ...statistics.map(row => row.key),
];
export const FURTHER_MATH_STUDY_NOTE = 'Teaching order follows the first introduction of topics in the Hodder Education Cambridge 9231 series (2018), with FocusED units consolidated. For Further Pure 1, start with matrices, then summation and induction, polynomial roots, rational graphs, polar coordinates and vectors. Our matrices unit combines the book\'s chapters 1 and 6: study matrix operations and transformations first, then return to determinants and inverses after polar coordinates. Summation and induction share book chapter 2 but remain separate FocusED units. Further Mechanics keeps moments and centre of mass together in the equilibrium unit. Other components keep their existing relative order. Labels such as 1.4 are official syllabus references, not the position in this teaching sequence. All lessons, examples and questions remain original FocusED material; no textbook content is reproduced.';

export const FURTHER_MATH_SUBJECT = {
  key: FURTHER_MATH_KEY, examType: 'A-level', name: 'Further Mathematics 9231 · AS & A Level',
  board: 'Cambridge International', code: '9231', years: '2026–2027 (syllabus version 3)', sources: FURTHER_MATH_SOURCES,
  scope: 'All 24 numbered topic domains are ordered by component: seven Further Pure 1, six Further Pure 2, six Further Mechanics and five Further Probability & Statistics. Each has an original core lesson, worked examples, four answered practice questions and three retrieval cards. This is core teaching across the syllabus domains, not exhaustive teaching of every sub-objective, a complete official paper bank or a claim of exam readiness. AS candidates take Paper 1 with either Paper 3 or Paper 4; the full A Level takes all four papers. Paper 2 is not an AS option. Papers 1 and 2 last 2 hours and carry 75 marks each; Papers 3 and 4 last 90 minutes and carry 50 marks each. AS weighting is 60% Pure 1 plus 40% the chosen applied paper; full A Level weighting is 30%,30%,20%,20%. Papers 1 and 2 assume 9709 Pure 1 and Pure 3, with Paper 2 also assuming 9231 Paper 1. Mechanics additionally assumes 9709 Mechanics; Statistics additionally assumes 9709 Statistics 1 and 2. Use the official current syllabus, permitted calculator rules, MF19 formulae/tables and official papers with these original lessons. Graphing/CAS calculators are not a substitute for the permitted scientific calculator. Current scope is 2026–2027; students sitting in 2028 or later must use the separately published syllabus for their year.',
  // The existing overview/resources remain attached to their original unit.
  overviewUnitKey: 'fp1-polynomial-roots',
  studyOrderNote: FURTHER_MATH_STUDY_NOTE,
  units: FURTHER_MATH_STUDY_KEYS.map((key, index) => ({ ...FURTHER_MATH_SYLLABUS_UNITS.find(row => row.key === key), order: index + 1 })),
};
export const FURTHER_MATH_SUBJECTS = [FURTHER_MATH_SUBJECT];
