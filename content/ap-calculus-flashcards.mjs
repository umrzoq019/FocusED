// AP Calculus AB and BC: six more recall flashcards per unit. Units 1 to 8 are shared by both
// courses and get the same cards; BC units 9 and 10 get their own. Each unit had three cards.
const SHARED = [
    ['limits-continuity', 1, '1. Limits and Continuity', [
        ['Three conditions for f to be continuous at x = a', 'f(a) is defined, the limit of f(x) as x → a exists, and that limit equals f(a).'],
        ['Limit of sin x ÷ x as x → 0', '1 (x in radians).'],
        ['Limit of (1 − cos x) ÷ x as x → 0', '0.'],
        ['Squeeze theorem', 'If g(x) ≤ f(x) ≤ h(x) near a and g and h have the same limit L at a, then f has limit L at a.'],
        ['Intermediate Value Theorem', 'If f is continuous on [a, b] and k is between f(a) and f(b), then f(c) = k for some c in [a, b].'],
        ['Horizontal asymptote of a rational function with equal degrees', 'y = ratio of the leading coefficients.'],
    ]],
    ['derivative-foundations', 2, '2. Differentiation: Definition and Fundamental Properties', [
        ['Quotient rule', '(u/v)′ = (u′v − uv′) ÷ v².'],
        ['Derivatives of sin x and cos x', '(sin x)′ = cos x; (cos x)′ = −sin x.'],
        ['Derivatives of tan x and sec x', '(tan x)′ = sec²x; (sec x)′ = sec x tan x.'],
        ['Derivatives of eˣ and ln x', '(eˣ)′ = eˣ; (ln x)′ = 1/x.'],
        ['Where a function is not differentiable', 'At corners, cusps, vertical tangents and discontinuities.'],
        ['Power rule', '(xⁿ)′ = n xⁿ⁻¹.'],
    ]],
    ['composite-implicit-inverse', 3, '3. Differentiation: Composite, Implicit, and Inverse Functions', [
        ['Derivative of arcsin x', '1 ÷ √(1 − x²).'],
        ['Derivative of arctan x', '1 ÷ (1 + x²).'],
        ['Derivative of aˣ', 'aˣ ln a.'],
        ['Derivative of logₐ x', '1 ÷ (x ln a).'],
        ['Second derivative by implicit differentiation', 'Differentiate y′ again, then substitute the expression for y′.'],
        ['Chain rule in Leibniz form', 'dy/dx = (dy/du)(du/dx).'],
    ]],
    ['contextual-differentiation', 4, '4. Contextual Applications of Differentiation', [
        ['Velocity and acceleration from position s(t)', 'v(t) = s′(t); a(t) = v′(t) = s″(t).'],
        ['Particle at rest', 'v(t) = 0.'],
        ['Particle changing direction', 'v(t) changes sign.'],
        ['L’Hôpital’s rule', 'For 0/0 or ∞/∞ forms, lim f/g = lim f′/g′ if the latter exists.'],
        ['Units of a derivative', 'Units of the output per unit of the input.'],
        ['Interpreting f′(5) = −2 in context', 'At input 5 the quantity is decreasing at 2 output units per input unit.'],
    ]],
    ['analytical-differentiation', 5, '5. Analytical Applications of Differentiation', [
        ['Mean Value Theorem', 'If f is continuous on [a, b] and differentiable on (a, b), then f′(c) = [f(b) − f(a)] ÷ (b − a) for some c in (a, b).'],
        ['Extreme Value Theorem', 'A function continuous on a closed interval attains an absolute maximum and minimum there.'],
        ['First derivative test for a relative maximum', 'f′ changes from positive to negative at the critical point.'],
        ['Second derivative test', 'f′(c) = 0 and f″(c) < 0 gives a relative maximum; f″(c) > 0 gives a relative minimum.'],
        ['Concave up', 'f′ is increasing, equivalently f″ > 0.'],
        ['Justifying an inflection point', 'f″ changes sign there (f″ = 0 alone is not enough).'],
    ]],
    ['integration-accumulation', 6, '6. Integration and Accumulation of Change', [
        ['Fundamental Theorem, derivative form', 'd/dx ∫ from a to x of f(t) dt = f(x).'],
        ['Derivative of ∫ from a to g(x) of f(t) dt', 'f(g(x)) g′(x).'],
        ['Right Riemann sum with n equal subintervals', 'Δx Σ f(xᵢ) using right endpoints, Δx = (b − a)/n.'],
        ['Trapezoidal sum', 'Average the left and right Riemann sums; ½Δx[f(x₀) + 2f(x₁) + … + 2f(xₙ₋₁) + f(xₙ)].'],
        ['∫ 1/x dx', 'ln|x| + C.'],
        ['Reversing limits of a definite integral', '∫ from b to a = −∫ from a to b.'],
    ]],
    ['differential-equations', 7, '7. Differential Equations', [
        ['Slope field', 'Short segments with slope dy/dx at each point, showing the shape of solution curves.'],
        ['Separation of variables', 'Write as g(y) dy = f(x) dx, integrate both sides, add C, then use the initial condition.'],
        ['Solution of dy/dt = ky', 'y = y₀ e^(kt).'],
        ['Euler’s method step', 'yₙ₊₁ = yₙ + h × (dy/dx at (xₙ, yₙ)).'],
        ['Verifying a solution of a differential equation', 'Differentiate the proposed function and substitute into the equation.'],
        ['Logistic growth dP/dt = kP(1 − P/L)', 'P approaches the carrying capacity L; growth is fastest when P = L/2.'],
    ]],
    ['applications-integration', 8, '8. Applications of Integration', [
        ['Area between curves', '∫ (top − bottom) dx, or ∫ (right − left) dy.'],
        ['Volume by discs about the x-axis', 'π ∫ [R(x)]² dx.'],
        ['Volume with known cross-sections', '∫ A(x) dx, where A(x) is the area of a cross-section.'],
        ['Position from velocity and an initial position', 's(t) = s(0) + ∫ from 0 to t of v(u) du.'],
        ['Total distance travelled', '∫ |v(t)| dt.'],
        ['Area of a square cross-section with side s', 's²; for a semicircle on diameter s, (π/8)s².'],
    ]],
];
const toPack = (course) => ({
    subjectId: `focused-international-v1-subject-calculus-${course}`,
    idPrefix: `focused-calc${course}-cards`,
    cardsOnly: true,
    summary: `AP Calculus ${course.toUpperCase()} had three flashcards per unit. Add six recall cards per unit covering theorems, standard derivatives and integrals, and method steps.`,
    units: SHARED.map(([slug, ord, name, cards]) => ({ id: `focused-international-v1-unit-calculus-${course}-${slug}`, ord, slug, name, questions: [], cards })),
});

export const CALCULUS_AB_FLASHCARDS_PACK = toPack('ab');
export const CALCULUS_BC_FLASHCARDS_PACK = toPack('bc');
CALCULUS_BC_FLASHCARDS_PACK.units.push(
    { id: 'focused-international-v1-unit-calculus-bc-parametric-polar-vectors', ord: 9, slug: 'parametric-polar-vectors', name: '9. Parametric Equations, Polar Coordinates, and Vector-Valued Functions', questions: [], cards: [
        ['Slope of a parametric curve', 'dy/dx = (dy/dt) ÷ (dx/dt).'],
        ['Arc length of a parametric curve', '∫ √((dx/dt)² + (dy/dt)²) dt.'],
        ['Velocity vector from position ⟨x(t), y(t)⟩', '⟨x′(t), y′(t)⟩.'],
        ['Polar to Cartesian', 'x = r cos θ; y = r sin θ.'],
        ['Slope of a polar curve r = f(θ)', 'dy/dx = (dy/dθ) ÷ (dx/dθ), with x = r cos θ and y = r sin θ.'],
        ['Area between two polar curves', '½ ∫ (R² − r²) dθ between the intersection angles.'],
    ] },
    { id: 'focused-international-v1-unit-calculus-bc-sequences-series', ord: 10, slug: 'sequences-series', name: '10. Infinite Sequences and Series', questions: [], cards: [
        ['Geometric series sum', 'a ÷ (1 − r) when |r| < 1; diverges otherwise.'],
        ['p-series Σ 1/nᵖ', 'Converges if p > 1; diverges if p ≤ 1.'],
        ['Ratio test', 'If lim |aₙ₊₁/aₙ| < 1 the series converges absolutely; > 1 diverges; = 1 inconclusive.'],
        ['Taylor series of f about x = a', 'Σ f⁽ⁿ⁾(a)(x − a)ⁿ ÷ n!.'],
        ['Maclaurin series for eˣ, sin x, cos x', 'eˣ = Σ xⁿ/n!; sin x = x − x³/3! + …; cos x = 1 − x²/2! + …'],
        ['Lagrange error bound', '|Rₙ(x)| ≤ M|x − a|ⁿ⁺¹ ÷ (n + 1)!, where M bounds |f⁽ⁿ⁺¹⁾| between a and x.'],
    ] },
);
