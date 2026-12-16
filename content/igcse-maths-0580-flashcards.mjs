// Cambridge IGCSE Mathematics 0580: six more recall flashcards per domain. Each unit had three
// cards about common traps; these add the formulae and facts Core and Extended papers expect.
const P = 'focused-international-v1-unit-cambridge-0580-mathematics-';
const card = (slug, ord, name, cards) => ({ id: P + slug, ord, slug, name, questions: [], cards });

export const MATHS_0580_FLASHCARDS_PACK = {
    subjectId: 'focused-international-v1-subject-cambridge-0580-mathematics',
    idPrefix: 'focused-0580-cards',
    cardsOnly: true,
    summary: 'Cambridge IGCSE Mathematics 0580 had three flashcards per domain. Add six recall cards per domain covering formulae and standard facts.',
    units: [
        card('ig-number', 1, 'IGCSE Domain 1 · Number', [
            ['Standard form', 'A × 10ⁿ with 1 ≤ A < 10 and n an integer.'],
            ['Compound interest', 'Final amount = P(1 + r/100)ⁿ.'],
            ['Simple interest', 'I = PRT ÷ 100.'],
            ['Highest common factor from prime factors', 'Multiply the primes common to both, using the lower power of each.'],
            ['Lowest common multiple from prime factors', 'Multiply every prime that appears, using the higher power of each.'],
            ['Rationalising 1 ÷ √a', 'Multiply top and bottom by √a: √a ÷ a.'],
        ]),
        card('ig-algebra', 2, 'IGCSE Domain 2 · Algebra and graphs', [
            ['Quadratic formula', 'x = [−b ± √(b² − 4ac)] ÷ 2a.'],
            ['Laws of indices', 'aᵐ × aⁿ = aᵐ⁺ⁿ; aᵐ ÷ aⁿ = aᵐ⁻ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1; a⁻ⁿ = 1/aⁿ.'],
            ['Fractional index a^(m/n)', '(ⁿ√a)ᵐ.'],
            ['Difference of two squares', 'a² − b² = (a + b)(a − b).'],
            ['y is inversely proportional to x', 'y = k ÷ x for a constant k.'],
            ['nth term of a linear sequence', 'dn + (first term − d), where d is the common difference.'],
        ]),
        card('ig-coordinate', 3, 'IGCSE Domain 3 · Coordinate geometry', [
            ['Gradient between two points', '(y₂ − y₁) ÷ (x₂ − x₁).'],
            ['Equation of a straight line', 'y = mx + c: m is the gradient, c the y-intercept.'],
            ['Length of a line segment', '√[(x₂ − x₁)² + (y₂ − y₁)²].'],
            ['Gradients of perpendicular lines', 'Their product is −1, so m₂ = −1/m₁.'],
            ['Equation of a horizontal line', 'y = k.'],
            ['Finding where two lines meet', 'Solve their equations simultaneously.'],
        ]),
        card('ig-geometry', 4, 'IGCSE Domain 4 · Geometry', [
            ['Sum of interior angles of an n-sided polygon', '(n − 2) × 180°.'],
            ['Exterior angle of a regular n-sided polygon', '360° ÷ n.'],
            ['Angle at the centre theorem', 'The angle at the centre is twice the angle at the circumference subtended by the same arc.'],
            ['Tangent and radius', 'A tangent meets the radius at 90°.'],
            ['Alternate segment theorem', 'The angle between a tangent and a chord equals the angle in the alternate segment.'],
            ['Volume scale factor for similar solids', 'The cube of the length scale factor.'],
        ]),
        card('ig-mensuration', 5, 'IGCSE Domain 5 · Mensuration', [
            ['Area of a trapezium', '½(a + b)h.'],
            ['Circumference and area of a circle', 'C = 2πr; A = πr².'],
            ['Arc length of a sector of angle θ°', '(θ/360) × 2πr.'],
            ['Volume of a cylinder and a cone', 'Cylinder πr²h; cone ⅓πr²h.'],
            ['Volume and surface area of a sphere', 'V = (4/3)πr³; A = 4πr².'],
            ['Curved surface area of a cone', 'πrl, where l is the slant height.'],
        ]),
        card('ig-trigonometry', 6, 'IGCSE Domain 6 · Trigonometry', [
            ['SOH CAH TOA', 'sin = opp/hyp; cos = adj/hyp; tan = opp/adj.'],
            ['Sine rule', 'a/sin A = b/sin B = c/sin C.'],
            ['Cosine rule for a side', 'a² = b² + c² − 2bc cos A.'],
            ['Area of a triangle using sine', '½ab sin C.'],
            ['Pythagoras’ theorem', 'In a right-angled triangle, hypotenuse² = sum of the squares of the other two sides.'],
            ['Angle of elevation', 'The angle measured upwards from the horizontal to the line of sight.'],
        ]),
        card('ig-transformations', 7, 'IGCSE Domain 7 · Transformations and vectors', [
            ['Describing a translation', 'Give the column vector.'],
            ['Describing a reflection', 'Give the equation of the mirror line.'],
            ['Describing an enlargement', 'Give the scale factor and the centre of enlargement.'],
            ['Magnitude of the column vector (x, y)', '√(x² + y²).'],
            ['Parallel vectors', 'One is a scalar multiple of the other.'],
            ['Vector from A to B using position vectors', 'b − a.'],
        ]),
        card('ig-probability', 8, 'IGCSE Domain 8 · Probability', [
            ['Probability of an event not happening', '1 − P(event).'],
            ['Independent events A and B', 'P(A and B) = P(A) × P(B).'],
            ['Mutually exclusive events A or B', 'P(A or B) = P(A) + P(B).'],
            ['Relative frequency', 'Number of times the event happens ÷ number of trials.'],
            ['Sum of probabilities of all outcomes', '1.'],
            ['Tree diagram rules', 'Multiply along the branches; add the results of different paths.'],
        ]),
        card('ig-statistics', 9, 'IGCSE Domain 9 · Statistics', [
            ['Frequency density', 'Frequency ÷ class width.'],
            ['Interquartile range from a cumulative frequency graph', 'Read the values at ¾ and ¼ of the total frequency and subtract.'],
            ['Median from a cumulative frequency graph', 'Read the value at half the total frequency.'],
            ['Range', 'Largest value − smallest value.'],
            ['Positive correlation', 'As one variable increases, the other tends to increase.'],
            ['Line of best fit', 'A straight line through the mean point following the trend, with points roughly balanced on either side.'],
        ]),
    ],
};
