// Original FocusED short-answer practice for A Level Mathematics, Pure Mathematics 1
// (topics follow the Cambridge International 9709 Paper 1 syllabus areas). These are
// independently written teaching questions, not past-paper items, and the set is not graded
// like an examination paper.
const numeric = (id, domain, prompt, answer, explanation) => ({ id, domain, prompt, type: 'numeric', answers: [String(answer)], explanation });
const choice = (id, domain, prompt, options, answer, explanation) => ({ id, domain, prompt, type: 'choice', options, answers: [answer], explanation });

export const alevelPure1Practice = {
  slug: 'a-level-pure-1-practice-1',
  title: 'A Level Mathematics · Pure 1 short-answer set 1',
  qualification: 'A Level Mathematics (Pure 1)', kind: 'topic', minutes: 50,
  description: '20 original short-answer questions across Pure 1: quadratics, functions, coordinate geometry, circular measure, trigonometry, series, differentiation and integration.',
  scope: 'A fixed practice set with one final answer per question. It checks method and accuracy topic by topic; it is not a past paper and does not award examination marks or grades.',
  instructions: [
    'Enter each final answer as an integer, a decimal or a fraction such as 3/4. Give exact values where the question asks for them; decimals are accepted to four decimal places.',
    'A calculator is allowed. Angles are in degrees unless the question says radians.',
    'Timed mode allows 50 minutes. Untimed mode uses the same questions without a deadline.',
    'Worked solutions and a topic breakdown appear after you submit.',
  ],
  questions: [
    numeric('p1-01', 'Quadratics', 'The equation x² + kx + 9 = 0, where k is a positive constant, has two equal real roots. Find the value of k.', 6, 'Equal roots mean the discriminant is zero: k² − 4(1)(9) = 0, so k² = 36 and k = ±6. Since k is positive, k = 6, and the equation becomes (x + 3)² = 0.'),
    numeric('p1-02', 'Quadratics', 'Find the minimum value of 2x² − 12x + 23.', 5, 'Complete the square: 2x² − 12x + 23 = 2(x² − 6x) + 23 = 2(x − 3)² − 18 + 23 = 2(x − 3)² + 5. The squared term is never negative, so the minimum value is 5, reached at x = 3.'),
    numeric('p1-03', 'Functions', 'The function f is defined by f(x) = 3x − 2 for x ∈ ℝ. Find the value of f⁻¹(10).', 4, 'f⁻¹(10) is the input that f sends to 10. Solve 3x − 2 = 10: 3x = 12, so x = 4. Alternatively f⁻¹(x) = (x + 2)/3, and f⁻¹(10) = 12/3 = 4.'),
    numeric('p1-04', 'Functions', 'The functions f and g are defined by f(x) = 2x + 1 and g(x) = x² for x ∈ ℝ. Find the value of fg(3).', 19, 'fg(3) means f(g(3)): apply g first. g(3) = 9, then f(9) = 2(9) + 1 = 19. Doing f first would give gf(3) = 7² = 49.'),
    choice('p1-05', 'Functions', 'The function f is defined by f(x) = (x − 2)² + 3 for x ∈ ℝ. Which statement gives the range of f?', ['f(x) ≥ 3', 'f(x) ≥ 2', 'f(x) > 3', 'f(x) ≤ 3'], 'f(x) ≥ 3', '(x − 2)² is at least 0 and equals 0 when x = 2, so f(x) is at least 3 and reaches 3. The range is f(x) ≥ 3. Using the strict inequality > 3 would wrongly exclude the minimum value.'),
    numeric('p1-06', 'Coordinate geometry', 'The points A and B have coordinates (2, 7) and (8, −1). Find the gradient of the perpendicular bisector of AB.', '3/4', 'The gradient of AB is (−1 − 7)/(8 − 2) = −8/6 = −4/3. A perpendicular line has gradient equal to the negative reciprocal, 3/4. (The bisector passes through the midpoint (5, 3), but that does not affect its gradient.)'),
    numeric('p1-07', 'Coordinate geometry', 'Find the distance between the points (1, 2) and (7, 10).', 10, 'The distance is √((7 − 1)² + (10 − 2)²) = √(36 + 64) = √100 = 10.'),
    numeric('p1-08', 'Coordinate geometry', 'A circle has equation x² + y² − 6x + 4y − 12 = 0. Find the radius of the circle.', 5, 'Complete the square in x and y: (x − 3)² − 9 + (y + 2)² − 4 − 12 = 0, so (x − 3)² + (y + 2)² = 25. The centre is (3, −2) and the radius is √25 = 5.'),
    numeric('p1-09', 'Circular measure', 'A sector of a circle has radius 8 cm and angle 0.75 radians. Find the length of the arc of the sector, in cm.', 6, 'With the angle in radians, arc length s = rθ = 8 × 0.75 = 6 cm. Using the degree formula without converting is the usual error.'),
    numeric('p1-10', 'Circular measure', 'A sector of a circle has radius 6 cm and angle 1.2 radians. Find the area of the sector, in cm².', 21.6, 'With the angle in radians, area = ½r²θ = ½ × 36 × 1.2 = 21.6 cm².'),
    numeric('p1-11', 'Trigonometry', 'Solve sin x = 0.5 for 0° ≤ x ≤ 360°. Give the larger solution, in degrees.', 150, 'The principal value is sin⁻¹(0.5) = 30°. Sine is also positive in the second quadrant, so the other solution is 180° − 30° = 150°. The solutions are 30° and 150°, and the larger is 150°.'),
    choice('p1-12', 'Trigonometry', 'Which expression is identically equal to tan²θ + 1?', ['1/cos²θ', '1/sin²θ', 'cos²θ', 'sin²θ − 1'], '1/cos²θ', 'Divide the identity sin²θ + cos²θ ≡ 1 by cos²θ: sin²θ/cos²θ + 1 ≡ 1/cos²θ, which is tan²θ + 1 ≡ 1/cos²θ. Check with θ = 45°: tan² 45° + 1 = 2 and 1/cos² 45° = 1/(1/2) = 2.'),
    numeric('p1-13', 'Series', 'An arithmetic progression has first term 5 and common difference 3. Find the sum of the first 20 terms.', 670, 'Using Sₙ = n/2 [2a + (n − 1)d]: S₂₀ = 20/2 × [2(5) + 19(3)] = 10 × (10 + 57) = 670.'),
    numeric('p1-14', 'Series', 'A geometric progression has first term 12 and common ratio 0.5. Find the sum to infinity.', 24, 'Because |r| = 0.5 < 1, the sum to infinity exists and equals a/(1 − r) = 12/(1 − 0.5) = 12/0.5 = 24.'),
    numeric('p1-15', 'Series', 'Find the coefficient of x² in the expansion of (1 + 2x)⁶.', 60, 'The x² term is ⁶C₂ × 1⁴ × (2x)² = 15 × 4x² = 60x². Forgetting to square the 2 gives 30.'),
    numeric('p1-16', 'Differentiation', 'A curve has equation y = x³ − 4x² + 5. Find the gradient of the curve at the point where x = 2.', -4, 'dy/dx = 3x² − 8x. At x = 2, dy/dx = 3(4) − 8(2) = 12 − 16 = −4.'),
    numeric('p1-17', 'Differentiation', 'A curve has equation y = 2√x for x > 0. Find the gradient of the curve at the point where x = 4.', 0.5, 'Write y = 2x^(1/2). Then dy/dx = 2 × ½ x^(−1/2) = 1/√x. At x = 4 the gradient is 1/2 = 0.5.'),
    numeric('p1-18', 'Differentiation', 'Given y = (2x + 1)⁴, find the value of dy/dx when x = 0.', 8, 'By the chain rule, dy/dx = 4(2x + 1)³ × 2 = 8(2x + 1)³. At x = 0 this is 8 × 1 = 8. Leaving out the factor 2 from differentiating 2x + 1 gives 4.'),
    numeric('p1-19', 'Integration', 'Evaluate the definite integral of (3x² + 2) with respect to x from x = 1 to x = 3.', 30, 'An antiderivative is x³ + 2x. Evaluate: (27 + 6) − (1 + 2) = 33 − 3 = 30.'),
    numeric('p1-20', 'Integration', 'Find the area of the region enclosed by the curve y = 6x − x² and the x-axis.', 36, 'The curve meets the x-axis where x(6 − x) = 0, at x = 0 and x = 6, and lies above the axis between them. The area is the integral of 6x − x² from 0 to 6: [3x² − x³/3] = 108 − 72 = 36.'),
  ],
};

export const alevelMocks = [alevelPure1Practice];
