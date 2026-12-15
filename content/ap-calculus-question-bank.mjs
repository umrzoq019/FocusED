// AP Calculus AB and BC had 7 to 10 practice questions per unit. Add six exam-style questions with
// worked answers to each of units 1–8 (shared by both courses), and eight to the BC-only units 9 and 10.
// Every numerical answer was recomputed.
const AB = 'focused-international-v1-unit-calculus-ab-';
const BC = 'focused-international-v1-unit-calculus-bc-';

const SHARED = [
    ['limits-continuity', '1. Limits and Continuity', [
        ['Find lim_(x→0) sin(3x)/x.', 'Write it as 3 · sin(3x)/(3x). Since sin u/u → 1 as u → 0, the limit is 3.'],
        ['Find the one-sided limits of 1/(x − 2) as x → 2 and describe the graph there.', 'As x → 2⁻ the limit is −∞; as x → 2⁺ it is +∞. The two-sided limit does not exist and x = 2 is a vertical asymptote.'],
        ['Find all horizontal asymptotes of f(x) = (3x − 1)/√(x² + 4).', 'For large positive x, √(x² + 4) ≈ x, so f → 3. For large negative x, √(x² + 4) ≈ −x, so f → −3. Asymptotes y = 3 and y = −3.'],
        ['f(x) = x² + k for x < 1 and f(x) = 3x − 1 for x ≥ 1. Find k so that f is continuous.', 'The left limit is 1 + k and the right limit and f(1) are 2. So 1 + k = 2 and k = 1.'],
        ['Classify the discontinuity of f(x) = (x² − x − 6)/(x − 3) at x = 3.', 'f(x) = (x − 3)(x + 2)/(x − 3) = x + 2 for x ≠ 3, so the limit is 5 but f(3) is undefined: a removable discontinuity. Defining f(3) = 5 makes it continuous.'],
        ['Describe the end behaviour of (2x³ − x)/(5x² + 1).', 'The numerator has higher degree, so the function grows without bound: → ∞ as x → ∞ and → −∞ as x → −∞. There is no horizontal asymptote (the slant asymptote is y = 0.4x).'],
    ]],
    ['derivative-foundations', '2. Differentiation: Definition and Fundamental Properties', [
        ['Use the limit definition to find f′(x) for f(x) = x².', 'f′(x) = lim_(h→0) [(x + h)² − x²]/h = lim (2xh + h²)/h = lim (2x + h) = 2x.'],
        ['Evaluate lim_(h→0) [(2 + h)³ − 8]/h by recognising it as a derivative.', 'It is f′(2) for f(x) = x³. f′(x) = 3x², so the limit is 12.'],
        ['Differentiate y = (3x + 1)/(x − 2).', 'Quotient rule: [3(x − 2) − (3x + 1)(1)]/(x − 2)² = −7/(x − 2)².'],
        ['Find the equation of the tangent line to y = x³ − 2x at x = 1.', 'y(1) = −1 and y′ = 3x² − 2, so the slope is 1. Tangent: y = x − 2.'],
        ['Differentiate eˣ sin x.', 'Product rule: eˣ sin x + eˣ cos x = eˣ(sin x + cos x).'],
        ['Where is f(x) = |x − 3| not differentiable, and why?', 'At x = 3 there is a corner: the derivative from the left is −1 and from the right is +1, so f′(3) does not exist, although f is continuous there.'],
    ]],
    ['composite-implicit-inverse', '3. Differentiation: Composite, Implicit, and Inverse Functions', [
        ['Differentiate sin(e^(2x)).', 'Chain rule twice: cos(e^(2x)) · 2e^(2x).'],
        ['Differentiate ln(x² + 1).', '2x/(x² + 1).'],
        ['Differentiate arctan(3x).', '3/(1 + 9x²).'],
        ['For xy = 6, find dy/dx at (2, 3).', 'y + x dy/dx = 0, so dy/dx = −y/x = −3/2.'],
        ['h(x) = f(g(x)) with g(1) = 4, g′(1) = −2 and f′(4) = 5. Find h′(1).', 'h′(1) = f′(g(1)) · g′(1) = 5 · (−2) = −10.'],
        ['Differentiate 2ˣ and log₂x.', 'd/dx 2ˣ = 2ˣ ln 2; d/dx log₂x = 1/(x ln 2).'],
    ]],
    ['contextual-differentiation', '4. Contextual Applications of Differentiation', [
        ['A 10 ft ladder leans against a wall. The bottom slides away at 2 ft/s. How fast is the top sliding down when the bottom is 6 ft from the wall?', 'x² + y² = 100, so y = 8 when x = 6. Differentiating: 2x dx/dt + 2y dy/dt = 0, so 6(2) + 8 dy/dt = 0 and dy/dt = −1.5. The top slides down at 1.5 ft/s.'],
        ['Use L\'Hospital\'s rule to find lim_(x→∞) x²/eˣ.', '∞/∞ form: apply it twice, 2x/eˣ then 2/eˣ, which → 0.'],
        ['Find lim_(x→0) (eˣ − 1 − x)/x².', '0/0 form: (eˣ − 1)/(2x) is still 0/0, then eˣ/2 → 1/2.'],
        ['A particle has v(t) = t² − 6t + 8 for 0 ≤ t ≤ 5. When is it speeding up?', 'v = (t − 2)(t − 4) and a = 2t − 6. Speeding up when v and a have the same sign: on 2 < t < 3 (both negative) and 4 < t < 5 (both positive).'],
        ['Use a tangent line approximation to estimate √4.1. Is it an over- or underestimate?', 'f(x) = √x, f(4) = 2, f′(4) = 1/4. √4.1 ≈ 2 + 0.1/4 = 2.025. √x is concave down, so the tangent lies above the curve: an overestimate.'],
        ['T(t) is a temperature in °C, t in minutes, and T′(5) = −2. Interpret this.', 'At t = 5 minutes, the temperature is decreasing at a rate of 2 °C per minute.'],
    ]],
    ['analytical-differentiation', '5. Analytical Applications of Differentiation', [
        ['Find and classify the critical points of f(x) = x³ − 3x² − 9x + 5.', 'f′(x) = 3(x − 3)(x + 1). f′ changes from + to − at x = −1, a local maximum f(−1) = 10; from − to + at x = 3, a local minimum f(3) = −22.'],
        ['Find the point of inflection of f(x) = x³ − 3x² − 9x + 5.', 'f″(x) = 6x − 6 changes sign at x = 1, so the inflection point is (1, −6).'],
        ['Show that Rolle\'s theorem applies to f(x) = x² − 4x + 1 on [0, 4] and find c.', 'f is a polynomial, so continuous and differentiable, and f(0) = f(4) = 1. f′(c) = 2c − 4 = 0 gives c = 2.'],
        ['f′(x) = (x − 1)²(x + 2). Where does f have local extrema?', 'f′ changes from − to + at x = −2, so there is a local minimum there. At x = 1, f′ does not change sign (it is ≥ 0 on both sides), so there is no extremum.'],
        ['f′(2) = 0 and f″(2) = −3. What can you conclude?', 'By the second derivative test, f has a local maximum at x = 2 (the graph is concave down there).'],
        ['Squares of side x are cut from the corners of a 12 by 12 sheet and the sides folded up to make an open box. Find the greatest volume.', 'V = x(12 − 2x)², 0 < x < 6. V′ = (12 − 2x)(12 − 6x) = 0 gives x = 2 (x = 6 gives V = 0). V(2) = 2 × 64 = 128 cubic units.'],
    ]],
    ['integration-accumulation', '6. Integration and Accumulation of Change', [
        ['Find ∫ (3x² − 4/x + eˣ) dx.', 'x³ − 4 ln|x| + eˣ + C.'],
        ['Find ∫ x/(x² + 1) dx.', 'Let u = x² + 1, du = 2x dx: ½ ln(x² + 1) + C.'],
        ['∫₀⁵ f(x) dx = 8 and ∫₀² f(x) dx = 3. Find ∫₂⁵ f(x) dx and ∫₅² 2f(x) dx.', '∫₂⁵ f = 8 − 3 = 5. Reversing the limits changes the sign: ∫₅² 2f = −2(5) = −10.'],
        ['Use a left Riemann sum with 4 equal subintervals to estimate ∫₀² x² dx. Is it an over- or underestimate?', 'Width 0.5: 0.5(0 + 0.25 + 1 + 2.25) = 1.75. x² is increasing on [0, 2], so a left sum is an underestimate (the exact value is 8/3).'],
        ['g(x) = ∫₁ˣ (t² − 4) dt. Where does g have a local minimum for x > 0?', 'g′(x) = x² − 4, which changes from − to + at x = 2. So g has a local minimum at x = 2.'],
        ['Evaluate ∫₀^(π/2) sin x cos x dx.', 'With u = sin x: [sin²x/2]₀^(π/2) = 1/2.'],
    ]],
    ['differential-equations', '7. Differential Equations', [
        ['Solve dy/dx = xy with y(0) = 2.', 'Separate: dy/y = x dx, so ln|y| = x²/2 + C. y(0) = 2 gives y = 2e^(x²/2).'],
        ['Verify that y = e^(2x) is a solution of y″ − 4y = 0.', 'y″ = 4e^(2x), so y″ − 4y = 4e^(2x) − 4e^(2x) = 0.'],
        ['Solve dy/dx = y² with y(0) = 1 and state where the solution is valid.', '−1/y = x + C, and y(0) = 1 gives C = −1. y = 1/(1 − x), valid for x < 1, the interval containing x = 0.'],
        ['A drink cools by Newton\'s law: dT/dt = −k(T − 20), with T(0) = 90 °C. Write T(t).', 'Separating gives T − 20 = Ae^(−kt). T(0) = 90 gives A = 70, so T = 20 + 70e^(−kt).'],
        ['Describe the slope field of dy/dx = x − y.', 'Slopes are zero along the line y = x, positive below it and negative above it. Along y = x − 1 every slope is 1, so that line is itself a solution.'],
        ['For dy/dx = x + y, find d²y/dx² at (1, 2) and describe the concavity there.', 'd²y/dx² = 1 + dy/dx = 1 + (1 + 2) = 4 > 0, so the solution curve is concave up at (1, 2).'],
    ]],
    ['applications-integration', '8. Applications of Integration', [
        ['Find the area between y = x and y = x² on [0, 1].', 'x ≥ x² there, so A = ∫₀¹ (x − x²) dx = 1/2 − 1/3 = 1/6.'],
        ['The region under y = √x for 0 ≤ x ≤ 4 is rotated about the x-axis. Find the volume.', 'Discs: V = π∫₀⁴ x dx = 8π.'],
        ['The region between y = x and y = x² is rotated about the x-axis. Find the volume.', 'Washers: V = π∫₀¹ (x² − x⁴) dx = π(1/3 − 1/5) = 2π/15.'],
        ['The base of a solid is the region under y = √x for 0 ≤ x ≤ 4. Cross-sections perpendicular to the x-axis are squares. Find the volume.', 'Each square has side √x, so area x. V = ∫₀⁴ x dx = 8.'],
        ['A particle has v(t) = 3t² − 12 and x(0) = 5. Find x(3) and the total distance travelled on [0, 3].', 'x(3) = 5 + [t³ − 12t]₀³ = 5 − 9 = −4. v = 0 at t = 2. Distance = |∫₀² v| + |∫₂³ v| = 16 + 7 = 23.'],
        ['Water flows into a tank at r(t) = 20e^(−0.1t) litres per minute. How much enters in the first 10 minutes?', '∫₀¹⁰ 20e^(−0.1t) dt = 200(1 − e⁻¹) ≈ 126.4 litres.'],
    ]],
];

const BC_ONLY = [
    ['parametric-polar-vectors', '9. Parametric Equations, Polar Coordinates, and Vector-Valued Functions', [
        ['A particle moves with x = 3t, y = t². Find its speed at t = 2.', 'Velocity (3, 2t) = (3, 4) at t = 2, so speed = 5.'],
        ['Find the tangent line to x = t², y = t³ at t = 1.', 'dy/dx = 3t²/(2t) = 3/2 at t = 1, through (1, 1): y − 1 = 1.5(x − 1).'],
        ['Find the points where x = t² − 1, y = t³ − 3t has a horizontal tangent.', 'dy/dt = 3t² − 3 = 0 at t = ±1, where dx/dt = 2t ≠ 0. Points (0, −2) at t = 1 and (0, 2) at t = −1.'],
        ['Find dy/dx for the polar curve r = 1 + sin θ at θ = 0.', 'dy/dx = (r′ sin θ + r cos θ)/(r′ cos θ − r sin θ). At θ = 0: r = 1, r′ = cos 0 = 1, so dy/dx = (0 + 1)/(1 − 0) = 1.'],
        ['Find the area enclosed by r = 3 sin θ.', 'One traversal is 0 ≤ θ ≤ π: A = ½∫₀^π 9 sin²θ dθ = 9π/4. (It is a circle of radius 3/2.)'],
        ['r(t) = ⟨t², sin t⟩. Find the velocity and acceleration vectors.', 'v(t) = ⟨2t, cos t⟩ and a(t) = ⟨2, −sin t⟩.'],
        ['v(t) = ⟨2t, 3⟩ and r(0) = ⟨1, −1⟩. Find the position at t = 2.', 'r(t) = ⟨t² + 1, 3t − 1⟩, so r(2) = ⟨5, 5⟩.'],
        ['Find the arc length of x = t², y = (2/3)t³ for 0 ≤ t ≤ 1.', '√((2t)² + (2t²)²) = 2t√(1 + t²). L = ∫₀¹ 2t√(1 + t²) dt = (2/3)(2√2 − 1) ≈ 1.219.'],
    ]],
    ['sequences-series', '10. Infinite Sequences and Series', [
        ['Does Σ n/(n + 1) converge?', 'No. The terms tend to 1, not 0, so the series diverges by the nth-term test.'],
        ['Which converge: Σ 1/n^1.5 and Σ 1/√n?', 'p-series converge when p > 1. Σ 1/n^1.5 converges (p = 1.5); Σ 1/√n diverges (p = 0.5).'],
        ['Use the ratio test on Σ n!/3ⁿ.', 'aₙ₊₁/aₙ = (n + 1)/3 → ∞ > 1, so the series diverges.'],
        ['Use the Maclaurin series for eˣ up to x³ to estimate e^0.1.', '1 + 0.1 + 0.005 + 0.000167 ≈ 1.10517.'],
        ['Find the Maclaurin series of x² cos x up to the x⁶ term.', 'cos x = 1 − x²/2 + x⁴/24 − …, so x² cos x = x² − x⁴/2 + x⁶/24 − … .'],
        ['Write the third-degree Taylor polynomial of ln x about x = 1.', '(x − 1) − (x − 1)²/2 + (x − 1)³/3.'],
        ['Find the interval of convergence of Σ (x − 2)ⁿ/3ⁿ.', 'It is geometric with ratio (x − 2)/3, so it converges for |x − 2| < 3, i.e. −1 < x < 5. At both endpoints the terms are ±1 and do not tend to 0, so they are excluded.'],
        ['Is Σ (−1)ⁿ/n absolutely or conditionally convergent?', 'It converges by the alternating series test (terms decrease to 0), but Σ 1/n diverges. So it is conditionally convergent.'],
    ]],
];

const build = (prefix, rows, ordStart = 1) => rows.map(([slug, name, questions], i) => ({ id: prefix + slug, ord: ordStart + i, slug, name, questions, cards: [] }));

export const CALCULUS_AB_QUESTION_BANK_PACK = {
    subjectId: 'focused-international-v1-subject-calculus-ab',
    idPrefix: 'focused-calcab-bank',
    questionsOnly: true,
    summary: 'AP Calculus AB units had 7 to 10 practice questions. Add six exam-style questions with worked answers to each of the 8 units.',
    units: build(AB, SHARED),
};

export const CALCULUS_BC_QUESTION_BANK_PACK = {
    subjectId: 'focused-international-v1-subject-calculus-bc',
    idPrefix: 'focused-calcbc-bank',
    questionsOnly: true,
    summary: 'AP Calculus BC units had 7 to 10 practice questions. Add six exam-style questions to units 1–8 and eight to the BC-only units 9 and 10.',
    units: [...build(BC, SHARED), ...build(BC, BC_ONLY, 9)],
};
