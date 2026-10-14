/* Original FocusED teaching material. Official sources establish scope and format;
   examples, explanations and practice below are authored for this platform. */
const verified = '2026-10-13';
const satStructure = { title: 'College Board: current digital SAT structure', url: 'https://satsuite.collegeboard.org/sat/whats-on-the-test/structure' };
const satDomains = { title: 'College Board: Reading and Writing content domains', url: 'https://satsuite.collegeboard.org/higher-ed-professionals/sat-validity/content-domains' };
const ieltsBase = 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-';
const original = 'Original FocusED explanations and worked practice, not official examination questions, a full-length test, an accredited course or a score prediction. Format and syllabus sources checked ' + verified + '. Study in the listed order, complete the self-checks, then use official timed practice.';

const mathematics = { key: 'sat-mathematics', examType: 'SAT', name: 'Digital SAT Mathematics', board: 'College Board', code: 'Digital SAT Math', years: 'Current digital SAT format; checked 13 October 2026', sources: [satStructure, { title: 'College Board: SAT mathematics domains', url: 'https://satsuite.collegeboard.org/sat/whats-on-the-test/math/types' }], scope: 'All four published mathematics domains mapped into a sequential teaching course. This is domain-level instruction rather than an exhaustive bank for every subskill and difficulty. Lessons explain methods and include worked examples; continued official timed practice is needed for readiness. ' + original, units: [] };
const readingWriting = { key: 'sat-reading-writing', examType: 'SAT', name: 'Digital SAT Reading and Writing', board: 'College Board', code: 'Digital SAT Reading and Writing', years: 'Current digital SAT format; checked 13 October 2026', sources: [satStructure, satDomains, { title: 'College Board: Reading and Writing section', url: 'https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing' }], scope: 'All four published Reading and Writing domains, with original short passages, evidence analysis, rhetorical revision and grammar practice. This domain-level sequence needs further practice across text types and difficulties. The practice is instructional rather than an adaptive simulation. ' + original, units: [] };
function ieltsSubject(key, name, section, scope) { return { key, examType: 'IELTS', name, board: 'IELTS Partners: British Council, IDP and Cambridge', code: 'IELTS Academic ' + section, years: 'Current IELTS Academic format; checked 13 October 2026', sources: [{ title: 'IELTS: official Academic ' + section + ' format', url: ieltsBase + section.toLowerCase() }, { title: 'IELTS: official Academic sample questions', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test' }], scope: scope + ' ' + original, units: [] }; }
const listening = ieltsSubject('ielts-academic-listening', 'IELTS Academic Listening', 'Listening', 'Covers prediction, paraphrase, correction, selection, completion and map/lecture techniques. Text transcripts are learning drills, not substitutes for listening to audio; use the linked official recordings after each lesson.');
const reading = ieltsSubject('ielts-academic-reading', 'IELTS Academic Reading', 'Reading', 'Covers locating and verifying evidence, True/False/Not Given, Yes/No/Not Given, headings, matching and completion. Short original passages teach decisions; they do not reproduce full test length.');
const writing = ieltsSubject('ielts-academic-writing', 'IELTS Academic Writing', 'Writing', 'Separate ordered lessons for Task 1 data, Task 1 processes/maps, and Task 2 argument. Includes original full-length model responses and editing practice; models are not promised band scores.');
const speaking = ieltsSubject('ielts-academic-speaking', 'IELTS Academic Speaking', 'Speaking', 'Separate lessons for Part 1 and Parts 2–3, with original answers, note plans and pronunciation practice. Recordings and pronunciation require human review; written models cannot demonstrate an IELTS speaking band.');

mathematics.units.push({
    key: 'algebra', name: '1. Algebra: linear models, equations and inequalities', order: 1,
    topics: ['Linear equations in one variable: distribution, equivalent equations and number of solutions', 'Linear functions: slope, intercepts and interpretation of parameters', 'Linear equations in two variables and coordinate representations', 'Systems of two linear equations: substitution, elimination and intersections', 'Linear inequalities in one or two variables: solution sets, boundaries and context'],
    lessons: [{ key: 'linear-reasoning', title: 'Build and solve linear models', body: `Learning outcomes
Translate a situation into a linear relationship, solve equations and systems, distinguish the three possible solution counts, and interpret inequalities. This domain is about relationships, not merely rearranging symbols. Complete the examples without a calculator first, then check numerically or with a graph.

1. Preserve equality
An equation states that two expressions have the same value. Adding the same quantity to both sides, or multiplying both sides by the same nonzero quantity, preserves its solutions. Distribution means multiplying every term inside brackets: 3(x − 4) = 3x − 12. Combining unlike terms is not allowed: x + 4 remains x + 4, not 5x. Clear fractions using a common denominator before collecting terms, and keep negative signs attached to their terms.

Worked example 1: solve 3(x − 4) + 2 = 2x + 9. Distribute to get 3x − 12 + 2 = 2x + 9. Combine the constants: 3x − 10 = 2x + 9. Subtract 2x: x − 10 = 9. Add 10: x = 19. Substitute into the original: the left side is 3(15) + 2 = 47 and the right side is 38 + 9 = 47. The agreement checks the answer and catches a sign mistake.

After simplification, a statement such as 2x + 3 = 2x + 7 becomes 3 = 7, so it has no solution. A statement such as 2(x + 3) = 2x + 6 becomes 6 = 6, so every real x works. Do not write x = 0 when the variable disappears; decide whether the remaining statement is true or false.

2. Interpret a linear function
In y = mx + b, the slope m is the change in y for each unit increase in x, and b is y when x = 0. Between two distinct points, m = (y₂ − y₁)/(x₂ − x₁). A vertical line has a fixed x-coordinate and no finite slope. A horizontal line has slope zero. If a line is written Ax + By = C with B ≠ 0, isolate y to read its slope and intercept. The x-intercept is found by setting y = 0; the y-intercept by setting x = 0.

Worked example 2: a club pays a fixed room charge of 24 dollars and 8 dollars per attendee. Its cost is C(n) = 8n + 24. The slope has units dollars per attendee; the intercept is the cost before anyone attends. For 7 attendees, C(7) = 56 + 24 = 80. If the budget is 120, the inequality 8n + 24 ≤ 120 gives n ≤ 12. Since attendees are whole people, the largest feasible number is 12. The context supplies the restriction n ≥ 0 and integer, even though the algebra describes real values.

3. Solve two conditions together
A solution to a system must satisfy both equations. Substitution is convenient when one equation isolates a variable. Elimination is convenient when coefficients can cancel. Graphically, the solution is the intersection, so parallel distinct lines have none and coincident lines have infinitely many.

Worked example 3: x + y = 11 and 2x + 3y = 28. Multiply the first equation by 2: 2x + 2y = 22. Subtract it from the second: y = 6. Substitute into x + y = 11 to obtain x = 5. Check: 2(5) + 3(6) = 28. For ax + by = c systems, proportional left sides do not alone imply infinite solutions; the constants must have the same proportion too.

4. Work with inequalities
Solving an inequality follows the equation rules except that multiplying or dividing by a negative reverses the sign. Thus −2x < 6 gives x > −3. For a two-variable inequality, first draw the boundary equation. Use a solid boundary for ≤ or ≥ and a dashed one for < or >. Test a point not on the boundary, often (0,0), to identify the shaded side. A system of inequalities requires the overlap of all allowed regions.

Common errors and a checking routine
Distributing a negative incorrectly, reversing a positive division, confusing an intercept with a slope, and answering for the wrong variable are distinct errors. Label the unknown and its units before solving. Keep one equivalent statement per line. Finally substitute, check the context and reread the question. A graph is a useful check, but a rounded intersection may hide an exact fraction.

Self-check
A. Solve 5x − 7 = 3x + 9. B. A line goes through (1,4) and (3,10); find its equation. C. Solve −3x + 6 ≥ 15.
Answers: A: 2x = 16, so x = 8. B: slope is 6/2 = 3 and 4 = 3(1) + b gives b = 1, so y = 3x + 1. C: −3x ≥ 9, hence x ≤ −3. Explain the reversal aloud before moving to the next unit.` }],
    questions: [
        { question: 'Solve 4(2x − 3) = 3x + 18.', answer: 'Distribute: 8x − 12 = 3x + 18. Subtract 3x and add 12: 5x = 30, so x = 6. Check both sides: 4(12 − 3) = 36 and 18 + 18 = 36.' },
        { question: 'The line through (2,7) and (6,19) has equation y = mx + b. Find m and b.', answer: 'm = (19 − 7)/(6 − 2) = 12/4 = 3. Use (2,7): 7 = 3(2) + b, so b = 1. Therefore y = 3x + 1.' },
        { question: 'Solve x + y = 9 and 3x + 2y = 23.', answer: 'Double the first equation: 2x + 2y = 18. Subtract from the second to obtain x = 5. Then y = 9 − 5 = 4. Both original equations are satisfied.' },
        { question: 'A taxi charges 6 dollars plus 2.5 dollars per kilometre. With a 26-dollar budget, what is the greatest distance?', answer: 'Let d be kilometres. Solve 6 + 2.5d ≤ 26: 2.5d ≤ 20, so d ≤ 8. The maximum distance is 8 km; the fixed charge is included rather than divided as part of a per-kilometre rate.' },
    ],
    flashcards: [{ front: 'What happens to an inequality when dividing by a negative?', back: 'Reverse its direction. Example: −2x ≤ 8 becomes x ≥ −4.' }, { front: 'What does the slope mean in a contextual linear function?', back: 'The change in output for each one-unit increase in input, with units output per input.' }, { front: 'How do you distinguish no solutions from infinitely many?', back: 'After simplification, a false constant statement means none; a true identity means every permitted value is a solution.' }],
});

mathematics.units.push({
    key: 'advanced-math', name: '2. Advanced Math: equivalent forms and nonlinear relationships', order: 2,
    topics: ['Equivalent expressions: factoring, exponent rules and rational expressions', 'Quadratics: roots, vertex form, discriminant and parameter interpretation', 'Polynomial, rational, radical and absolute-value equations with domain restrictions', 'Exponential functions: initial value, growth factors and decay factors', 'Nonlinear systems, function notation and graphical intersections'],
    lessons: [{ key: 'nonlinear-methods', title: 'Choose a useful form and verify every solution', body: `Learning outcomes
Recognise when an expression should be factored, expanded or rewritten; solve nonlinear equations while respecting domains; interpret quadratic and exponential models; and solve a linear–quadratic system. Algebra from the preceding unit is a prerequisite. The key question is: which form reveals what the problem asks for?

1. Equivalent forms expose different information
The distributive law gives (x + a)(x + b) = x² + (a + b)x + ab. Factoring reverses this operation. A common factor should be removed first. The difference of squares a² − b² equals (a − b)(a + b). For nonzero bases, xᵐxⁿ = xᵐ⁺ⁿ and xᵐ/xⁿ = xᵐ⁻ⁿ. A negative exponent means a reciprocal, not a negative value: x⁻² = 1/x². Fractional exponents connect powers and roots, subject to the real-number domain.

Worked example 1: simplify (x² − 9)/(x − 3). Factor the numerator as (x − 3)(x + 3), then cancel the common nonzero factor to get x + 3. The original expression still excludes x = 3. Cancellation changes the written form, not the original domain. Substituting x = 4 gives 7 in both forms; substituting x = 3 is invalid in the fraction even though x + 3 is defined there.

2. Read a quadratic in the right form
For ax² + bx + c with a ≠ 0, factored form a(x − r)(x − s) displays roots. Vertex form a(x − h)² + k displays the vertex (h,k). The standard-form constant c is the y-intercept. A positive a opens upward; a negative a opens downward. Completing the square rewrites x² − 6x + 5 as (x − 3)² − 4, because x² − 6x + 9 − 4 restores the original constant.

Worked example 2: solve x² − 6x + 5 = 0. Factor to (x − 1)(x − 5) = 0. A product is zero when at least one factor is zero, so x = 1 or 5. In vertex form, the equation is (x − 3)² = 4, giving x − 3 = ±2 and the same roots. The vertex is (3,−4). If factoring is not convenient, use x = [−b ± √(b² − 4ac)]/(2a). The discriminant decides whether a real quadratic has two distinct, one repeated or no real roots.

3. Transform equations without admitting false answers
Squaring both sides can introduce an extraneous candidate. Multiplying by a variable denominator requires excluding its zeros. The square root symbol denotes the nonnegative root: √9 = 3, whereas x² = 9 has two solutions. For |u| = k with k ≥ 0, solve u = k or u = −k; if k < 0 there is no solution.

Worked example 3: solve √(x + 2) = x. The left side is nonnegative, so x must be at least zero; also x + 2 must be nonnegative. Squaring gives x + 2 = x², or (x − 2)(x + 1) = 0. Candidates are 2 and −1. Check the original: √4 = 2 works, but √1 ≠ −1. The solution is only x = 2. The check is a mathematical requirement, not an optional tidying step.

For a rational equation such as 1/(x − 1) = 2, record x ≠ 1, multiply to get 1 = 2(x − 1), and solve x = 1.5. With polynomials of higher degree, factor common terms and recognise repeated factors before using a graph. Function notation f(3) means substitute 3 into the input; it does not mean multiply f by 3.

4. Interpret models and intersections
An exponential model P(t) = P₀bᵗ has initial value P₀ and multiplier b for each input unit. A 6% increase uses 1.06; a 6% decrease uses 0.94. After two equal periods the factor is b², not 2b. By contrast, a linear model adds the same amount each period.

Worked example 4: a population model is P(t) = 200(1.1)ᵗ. At t = 0 it predicts 200, and at t = 2 it predicts 200 × 1.21 = 242. To solve y = x² and y = x + 2 simultaneously, equate outputs: x² = x + 2. Factor x² − x − 2 = (x − 2)(x + 1), yielding points (2,4) and (−1,1). Verify both equations for each point.

Common errors
Do not apply the zero-product rule to a sum, cancel terms across addition, forget the ± when solving a square equation, or call every graph intersection exact. Before submitting an answer, check its domain, original equation and requested quantity. If a graphing calculator is used, inspect an appropriate viewing window and distinguish a root from the vertex.

Self-check
A. Factor x² + x − 12. B. Solve |2x − 1| = 5. C. Find the vertex of (x + 4)² + 7.
Answers: A: (x + 4)(x − 3). B: 2x − 1 = ±5 gives x = 3 or −2. C: (−4,7), since x + 4 = x − (−4).` }],
    questions: [
        { question: 'Solve x² − 7x + 12 = 0.', answer: 'Find numbers with product 12 and sum −7: −3 and −4. Thus (x − 3)(x − 4) = 0, so x = 3 or 4. Substitution gives zero in both cases.' },
        { question: 'Simplify (x² − 16)/(x + 4), retaining the domain restriction.', answer: 'Factor x² − 16 = (x − 4)(x + 4). For x ≠ −4, cancel x + 4 to obtain x − 4. The original expression remains undefined at x = −4.' },
        { question: 'Solve √(x + 6) = x, over the real numbers.', answer: 'The right side must be nonnegative. Squaring gives x + 6 = x², so (x − 3)(x + 2) = 0. Candidate −2 fails the original and nonnegative condition; 3 works because √9 = 3. Only x = 3.' },
        { question: 'An item worth 500 dollars loses 20% of its current value each year. Model its value and find the value after 2 years.', answer: 'A 20% decrease multiplies by 0.8 each year. V(t) = 500(0.8)ᵗ. V(2) = 500 × 0.64 = 320 dollars. Subtracting 100 twice would incorrectly assume linear depreciation.' },
    ],
    flashcards: [{ front: 'Which quadratic form immediately shows the vertex?', back: 'a(x − h)² + k; its vertex is (h,k).' }, { front: 'Why check candidates after squaring an equation?', back: 'Squaring can make a false original equality true, introducing extraneous solutions.' }, { front: 'What multiplier models a 12% decrease each period?', back: '1 − 0.12 = 0.88, so an initial quantity A becomes A(0.88)ᵗ.' }],
});

mathematics.units.push({
    key: 'problem-solving-data', name: '3. Problem-Solving and Data Analysis', order: 3,
    topics: ['Ratios, rates, unit conversions and proportional relationships', 'Percentages, percent change and successive percentage changes', 'One-variable data: mean, median, range and standard-deviation comparisons', 'Two-variable data: scatterplots, linear/exponential models and association', 'Probability, conditional probability and two-way tables', 'Sample inference, margin of error and limits of observational studies versus experiments'],
    lessons: [{ key: 'quantitative-evidence', title: 'Use units, data and probability to make valid conclusions', body: `Learning outcomes
Translate ratios and percentages into equations, choose the correct denominator, summarise data, interpret associations and judge what a study can establish. Data questions combine arithmetic with the meaning of the result. Write the quantity you are finding before choosing an operation.

1. Rates and ratios need a reference quantity
A ratio a:b compares quantities in the same setting. If a recipe has flour:sugar = 3:2 and uses 250 grams of sugar, one ratio part is 250/2 = 125 grams, so flour is 3 × 125 = 375 grams. A unit rate is an amount per one unit. In a conversion, arrange the factor so unwanted units cancel: 72 kilometres/hour × 1000 metres/kilometre × 1 hour/3600 seconds = 20 metres/second. Converting an area requires squaring a length conversion; one square metre is 10,000 square centimetres, not 100.

Worked example 1: a printer makes 180 pages in 6 minutes at a constant rate. Its rate is 180/6 = 30 pages per minute. To make 450 pages it needs 450/30 = 15 minutes. The proportional equation p = 30t passes through the origin. If setup takes 2 additional minutes, the total time is 17 minutes; the setup delay is not part of the production rate.

2. Percent change uses the original value
A percentage is a fraction with denominator 100. Percent change is (new − old)/old × 100%. For a positive percentage increase r, multiply by 1 + r/100; for a decrease, by 1 − r/100. To recover an original value, divide by the multiplier rather than subtracting the same percentage from the new value.

Worked example 2: a price of 80 dollars increases 25% and then decreases 20%. The first price is 80 × 1.25 = 100. The second is 100 × 0.8 = 80. Here the factors happen to multiply to 1. A 20% increase followed by a 20% decrease would multiply by 1.2 × 0.8 = 0.96, a 4% overall decrease. Equal percentage changes do not generally cancel because their bases differ.

3. Summarise the shape and centre of a data set
The mean is the sum divided by the number of observations. The median is the middle after sorting, or the average of the two middle values for an even count. The range is maximum minus minimum. Standard deviation measures spread around the mean; compare tightly clustered and dispersed distributions without assuming that equal means imply equal spread. Adding the same constant to every observation shifts the mean and median by that constant but leaves the spread unchanged. Multiplying all values by a positive factor multiplies both centre and spread by it.

Worked example 3: for 2, 3, 3, 4, 18, the mean is 30/5 = 6 and the median is 3. The large value pulls the mean upwards, while the median stays near the cluster. Replace 18 by 5: the mean becomes 17/5 = 3.4, the median remains 3 and the range drops from 16 to 3. This is why an outlier can change both the centre and the spread. Describe the data before choosing which centre communicates it best.

4. Use the right population in probability
For equally likely outcomes, probability is favourable outcomes divided by all allowed outcomes. A conditional probability restricts the denominator to the group named after “given”. In a two-way table, use the relevant row or column subtotal, not automatically the grand total. Independent events do not change each other's probability; mutually exclusive events cannot occur together. These terms are different.

Worked example 4: a group has 40 cyclists, of whom 12 own helmets, and 60 non-cyclists, of whom 18 own helmets. Given that a randomly chosen person is a cyclist, the probability that they own a helmet is 12/40 = 0.3. The probability that a random person is a cyclist who owns a helmet is 12/100 = 0.12. The words “given a cyclist” are responsible for the different denominator.

5. A model is not a causal explanation
A scatterplot can show positive, negative or little association. A fitted line predicts an output from an input within a relevant range; its slope has units and its intercept may have no practical interpretation outside that range. A residual is observed value minus predicted value. If a model predicts 24 and the observation is 29, the residual is +5. Do not extend a trend far beyond the observed inputs without recognising uncertainty.

A representative random sample supports inference to its sampled population. A larger well-designed sample generally lowers sampling uncertainty, but cannot repair a biased sampling method. A margin of error accompanies an estimate: 52% ± 3 percentage points gives an interval from 49% to 55%, not a guarantee about each individual. Random assignment in a controlled experiment supports a causal comparison; merely observing two variables does not rule out a third explanation.

Common errors and self-check
Check whether the question asks for percentage points or relative percent change, whether a probability is conditional, and whether an axis has been truncated. Practice: A. 30% of 240? B. Median of 2,8,10,14? C. A model y = 4x + 3 predicts what at x = 5?
Answers: A: 0.3 × 240 = 72. B: (8 + 10)/2 = 9. C: 23. Explain what the 4 and 3 would mean in a real context before continuing.` }],
    questions: [
        { question: 'A 150-dollar item is discounted by 18%. Find the sale price.', answer: 'The retained fraction is 1 − 0.18 = 0.82. Multiply: 150 × 0.82 = 123 dollars. The discount itself is 27 dollars; the question asks for the remaining price.' },
        { question: 'Find the mean and median of 3, 5, 5, 7, 20.', answer: 'The sum is 40, so the mean is 40/5 = 8. The ordered middle value is 5, so the median is 5. The high outlier raises the mean more strongly than the median.' },
        { question: 'Of 50 students taking art, 20 also take music. There are 120 students overall. Given a student takes art, what is the probability they also take music?', answer: 'Restrict the sample space to the 50 art students. The probability is 20/50 = 0.4. Dividing by 120 would answer the different question of being an art-and-music student in the entire school.' },
        { question: 'An observational survey finds people who exercise more report better sleep. Does it establish that exercise caused better sleep? Explain.', answer: 'No. It establishes an association in the observed data, but factors such as health, work schedules or age might affect both. A suitably designed controlled experiment with random assignment would better support a causal comparison.' },
    ],
    flashcards: [{ front: 'What is the denominator in percent change?', back: 'The original value: (new − original)/original × 100%.' }, { front: 'How does “given B” change a probability?', back: 'Only outcomes in B form the denominator; compute favourable outcomes within B divided by the total in B.' }, { front: 'Does correlation establish causation?', back: 'No. A third variable or another explanation may produce an observed association.' }],
});

mathematics.units.push({
    key: 'geometry-trigonometry', name: '4. Geometry and Trigonometry', order: 4,
    topics: ['Perimeter, area, surface/volume interpretation and dimensional scaling', 'Lines, parallel-line angles, triangle angle sums and similarity', 'Right triangles, Pythagorean theorem, special triangles and sine/cosine/tangent', 'Circles: centre, radius, coordinate equation, arcs and sectors', 'Degree–radian conversion and angle proportions'],
    lessons: [{ key: 'geometry-methods', title: 'Turn diagrams into equations and proportional relationships', body: `Learning outcomes
Identify the relevant geometric structure, choose a formula with matching units, use similarity and right-triangle ratios, and connect circles to coordinates and angle measures. A diagram helps you organise information; unless scale is explicitly specified, its appearance is not numerical evidence.

1. Match the formula to the quantity
Perimeter is a boundary length, area measures a two-dimensional region and volume measures a three-dimensional solid. A rectangle has area lw; a triangle has area bh/2, where h is perpendicular to the base. A circle has circumference 2πr and area πr². A rectangular prism has volume lwh, and a cylinder has volume πr²h. Radius and diameter are not interchangeable: d = 2r. Convert all lengths to consistent units before multiplying.

Worked example 1: a cylindrical container has radius 3 cm and height 10 cm. Its volume is π × 3² × 10 = 90π cm³. If the radius alone doubles, volume becomes π × 6² × 10 = 360π, four times as large. If every length doubles, volume becomes eight times as large. Similar figures with length factor k have area factor k² and volume factor k³. These powers come from how many lengths are multiplied, not from a formula to memorise without explanation.

2. Derive angles and similar-triangle relationships
Angles on a straight line sum to 180°, and angles around a point sum to 360°. A triangle's interior angles sum to 180°. When a transversal crosses parallel lines, corresponding and alternate interior angles are equal. State the parallel condition before using those equalities. Similar triangles have equal corresponding angles and proportional corresponding sides; label the correspondence so that ratios do not mix unrelated sides.

Worked example 2: a 1.5-metre pole casts a 2-metre shadow while a nearby tree casts an 8-metre shadow on level ground under the same sunlight. The triangles are similar, so height/shadow is constant: h/8 = 1.5/2. Multiply by 8 to get h = 6 metres. This assumes vertical objects, level ground and the same sun angle. Do not assume triangles are similar merely because they look alike; a valid angle or side criterion is needed.

3. Use right-triangle tools
For a right triangle, a² + b² = c², with c opposite the right angle. For an acute angle θ, sin θ = opposite/hypotenuse, cos θ = adjacent/hypotenuse and tan θ = opposite/adjacent. The “opposite” and “adjacent” sides change with the chosen angle; the hypotenuse does not. In a 45°–45°–90° triangle, side lengths are x, x and x√2. In a 30°–60°–90° triangle they are x, x√3 and 2x opposite those angles respectively.

Worked example 3: in a 5–12–13 right triangle, choose θ opposite the side of length 5. Then sin θ = 5/13, cos θ = 12/13 and tan θ = 5/12. The angle's complement is opposite the 12-side, so its sine is 12/13. If a ladder of length 10 metres makes a 60° angle with the ground, the vertical height is 10 sin 60° = 5√3 metres. Multiplying by cosine would instead find the horizontal distance.

4. Read circle equations and angle fractions
A circle centred at (h,k) with radius r has equation (x − h)² + (y − k)² = r². Keep the signs inside brackets in mind. The equation (x + 2)² + (y − 3)² = 25 has centre (−2,3) and radius 5, not 25. If an equation is expanded, completing the square can recover this form.

Worked example 4: a radius-6 circle has a central angle of 60°. The angle is 60/360 = 1/6 of a full turn. Arc length is (1/6)(2π × 6) = 2π. Sector area is (1/6)(π × 6²) = 6π. The units are length and square units respectively. In radians, 60° = π/3; the same answers follow from arc length rθ and sector area r²θ/2. These two formulas require θ in radians. Convert degrees to radians by multiplying by π/180.

Checking diagrams and avoiding traps
When a region is shaded, decide whether its area is a total or a difference. For a rectangle with a circular hole, subtract the circle's area only if the shapes' dimensions justify that interpretation. If a problem asks for a diameter, double the radius found from the equation. For a solid, check whether the height is perpendicular rather than slanted. In a calculator, make sure its angle mode matches the numerical input. Never apply the Pythagorean theorem to a triangle without a right angle.

Self-check
A. A triangle has base 12 and perpendicular height 5; find its area. B. A right triangle has legs 8 and 15; find the hypotenuse. C. Find centre and radius of (x − 4)² + (y + 1)² = 9. D. Convert 150° to radians.
Answers: A: 12 × 5/2 = 30 square units. B: √(64 + 225) = 17. C: centre (4,−1), radius 3. D: 150π/180 = 5π/6. State the units and the defining condition for each method before starting a timed mixed set.` }],
    questions: [
        { question: 'A right triangle has legs 9 and 12. Find the hypotenuse and the sine of the angle opposite the 9-side.', answer: 'c = √(9² + 12²) = √225 = 15. For the angle opposite 9, sine is opposite/hypotenuse = 9/15 = 3/5.' },
        { question: 'Find the centre and radius of (x + 3)² + (y − 2)² = 49.', answer: 'Compare with (x − h)² + (y − k)² = r². The centre is (−3,2) and radius is √49 = 7. The plus sign inside x + 3 means a negative centre coordinate.' },
        { question: 'A circle has radius 4 and a central angle of 90°. Find the arc length and sector area.', answer: '90/360 = 1/4 of a circle. Arc length = (1/4)(2π × 4) = 2π length units. Sector area = (1/4)(π × 16) = 4π square units.' },
        { question: 'Two similar triangles have corresponding lengths in ratio 2:5. If the smaller triangle has area 24, find the larger area.', answer: 'The length scale factor from small to large is 5/2. The area factor is (5/2)² = 25/4. Larger area = 24 × 25/4 = 150 square units.' },
    ],
    flashcards: [{ front: 'How do area and volume scale when all lengths scale by k?', back: 'Area scales by k² and volume by k³.' }, { front: 'Which side is the hypotenuse?', back: 'The side opposite the right angle; it is the longest side of a right triangle.' }, { front: 'When can arc length be written rθ?', back: 'When θ is the central angle measured in radians.' }],
});

readingWriting.units.push({
    key: 'information-ideas', name: '1. Information and Ideas: claims, evidence and inference', order: 1,
    topics: ['Central ideas and significant details', 'Textual evidence that supports, weakens or illustrates a claim', 'Quantitative evidence from tables and graphs', 'Inferences constrained by the passage', 'Scope, comparisons, uncertainty and unsupported conclusions'],
    lessons: [{ key: 'evidence-led-reading', title: 'Choose what the passage can actually support', body: `Learning outcomes
State a central idea without making it broader than the passage, use a detail as evidence, read quantitative evidence precisely and distinguish an inference from speculation. The digital SAT uses short texts with a question attached. Treat the question as a task: summarising, finding evidence and completing an inference require different decisions.

1. Separate topic, central idea and detail
A topic is what a text is about: urban trees, for example. A central idea states what the author explains or argues about that topic. A detail supports or qualifies the idea. Read for relationships: a contrast may change the author's conclusion, and a qualification such as “in these conditions” limits it. Before inspecting answers, write a brief prediction in plain language. Then compare the answer's subject, claim and scope with your prediction.

Worked example 1 — central idea
Original passage: “In a neighbourhood study, shaded bus stops were cooler at midday than stops in direct sunlight. Yet shade from buildings disappeared at some stops as the sun moved. Trees provided more consistent afternoon shade, although their effect depended on canopy size. The researchers therefore recommended choosing shade sources according to the hours when each stop was busiest.”
Step 1: identify the topic, shade at bus stops. Step 2: track the qualification, different sources work differently over time. Step 3: identify the recommendation, match shade to use. A suitable central idea is: effective bus-stop shade planning should consider both shade source and time of demand. “Trees always outperform buildings” is too strong; the passage specifies canopy size and does not compare every time or location.

2. Evidence must answer the exact claim
If a question asks what would support a claim, first express the claim as a relationship. Evidence of popularity does not necessarily support a claim about efficiency. Evidence that two things occur together does not automatically show that one causes the other. To weaken a claim, identify the assumption connecting evidence to conclusion, then look for a counterexample or a plausible alternative explanation. Distinguish a detail that merely repeats the topic from one that changes the claim's credibility.

For the bus-stop recommendation, records showing that passenger numbers peak at different hours across stops would be relevant. A fact that residents enjoy trees is related to the topic but does not directly justify matching shade to demand. This distinction helps with distractors that contain familiar words but fulfil the wrong function.

3. Read data before drawing a conclusion
For a table or graph, check the title, quantities, units, categories, scale and any baseline. Then restate the proposed claim. If the claim compares two groups, use the same measurement and time period for both. If it claims an increase over time, compare values for the same group across time. A single large value cannot establish a trend, and percentages require a known denominator when you are comparing totals.

Worked example 2 — quantitative evidence
An original experiment reports seedling heights after four weeks: treatment A has mean 12 cm, treatment B 16 cm, and the untreated control 11 cm. The claim is that B produced a greater average height than A under the experiment's conditions. Step 1: locate the two relevant values, 16 and 12. Step 2: compute the difference, 4 cm. Step 3: limit the conclusion to the measured average and conditions. “Every B seedling was taller than every A seedling” is not supported by means alone; individual distributions could overlap. “B improved long-term survival” is also unsupported because survival was not measured.

4. An inference bridges stated facts carefully
An inference is a conclusion reasonably supported by the passage, even when not expressed in the same words. It should require a small logical step. Use contrast, cause, chronology or conditions to determine that step. An answer can be true in the real world yet wrong here because the passage does not establish it. Words such as all, never, proved and only often overreach a qualified text; reject them because of evidence, not because strong wording is automatically forbidden.

Worked example 3 — inference
Original passage: “Museum visitors who received a map reached more galleries on average, but they spent no more total time in the building than visitors without a map.” More galleries within equal total time suggests less average time per gallery or less time spent navigating, but it does not identify which mechanism caused the difference. A supported conclusion is that map use was associated with broader gallery coverage during a visit of similar length. It would be speculation to claim that visitors learned more or preferred the maps.

An elimination routine
Mark the specific phrase or value that supports your choice. For each rejected choice, identify whether it reverses a relationship, adds an unsupported cause, describes a minor detail as the whole point, or makes the scope too broad. When two choices seem plausible, compare their qualifiers. The best answer usually preserves more of the passage's reasoning while adding fewer assumptions.

Self-check
A. A study finds a benefit only in dry soil. Can its result establish the same benefit in wet soil? B. Group X has mean score 70 and group Y 75. Must every Y participant outscore every X participant? C. A text says a method is promising but needs larger trials. Is its central idea that the method is conclusively effective?
Answers: A: no, the tested condition limits inference. B: no, averages do not determine every individual's score. C: no, retain both promise and uncertainty. Record which kind of overreach caused each incorrect inference.` }],
    questions: [
        { question: 'Original text: “A library introduced evening opening hours. Attendance rose mainly among people who worked during the day; weekend attendance changed little.” State the central idea.', answer: 'Evening hours expanded library use especially for daytime workers. The unchanged weekends qualify the result; the passage does not establish increased attendance equally across all times or groups.' },
        { question: 'A study claims a coating slows heat loss. Which measurement would directly support it: users liking the colour, or coated containers retaining more heat than identical uncoated containers under the same conditions? Explain.', answer: 'The heat-retention comparison directly tests the claim while holding other conditions similar. Colour preference concerns popularity, not the rate of heat loss.' },
        { question: 'An original table gives average daily water use: site A 120 litres, site B 90 litres, site C 110 litres. Is B lower than A by 30 litres, and does this prove B serves fewer people?', answer: 'The numerical difference is 120 − 90 = 30 litres. The population conclusion is unsupported: use per person, activities and other conditions could differ, and the table contains no population count.' },
        { question: 'Original text: “Two routes took the same total time, but Route A covered a greater distance.” What can be inferred about average speed?', answer: 'Average speed is total distance divided by total time. With equal times and a greater distance, Route A had a greater average speed. This does not establish which route had the highest speed at any individual moment.' },
    ],
    flashcards: [{ front: 'How is a central idea different from a topic?', back: 'A topic names the subject; a central idea states what the passage explains or argues about that subject.' }, { front: 'What must supporting evidence connect to?', back: 'The exact claim and its relationship, not merely the same topic or vocabulary.' }, { front: 'Why can an answer be true but still incorrect?', back: 'The question requires support from this passage; outside knowledge or an added assumption may exceed its evidence.' }],
});

readingWriting.units.push({
    key: 'craft-structure', name: '2. Craft and Structure: meaning, purpose and connections', order: 2,
    topics: ['Words and phrases in context: precision, tone and contrast', 'Text structure and the function of a sentence or detail', 'Author purpose and rhetorical relationships', 'Cross-text agreement, disagreement and qualification', 'Paraphrase without changing scope or certainty'],
    lessons: [{ key: 'rhetorical-reading', title: 'Read vocabulary and structure as parts of an argument', body: `Learning outcomes
Infer a word's precise meaning from context, identify how a sentence contributes to a passage, and compare two authors' claims. A dictionary meaning is a starting point; the correct interpretation must fit the particular sentence and the text's logic. This unit builds on evidence discipline from Unit 1.

1. Predict meaning before looking for a synonym
Read the sentence around the word, including its contrast or explanation. Ask what role the word plays: does it describe a degree, a method, an attitude or a change? Replace it mentally with a plain phrase, then test that phrase in the sentence. Some common words have academic meanings distinct from their everyday sense. “Account for” may mean explain, not calculate a bill. “Qualified” may mean limited by conditions, not certified for a job.

Worked example 1 — a context-dependent meaning
Original sentence: “The new filter produced a modest reduction in smoke particles, so engineers retained it as one component rather than treating it as a complete solution.” Step 1: the result was insufficient to solve the whole problem. Step 2: predict “limited” or “not very large” for modest. Step 3: test it: a limited reduction explains using the filter as one component. “Shy” is a familiar meaning but describes a person's behaviour, not the magnitude of a measured change. “Unreliable” also adds a criticism the sentence does not state.

For an unfamiliar word, use syntax to locate its job. A word modifying a noun must have an appropriate descriptive sense; a verb must preserve the action and its direction. A positive or negative tone can help, but tone alone rarely distinguishes precise alternatives. Avoid a synonym that is close in general meaning but changes intensity, such as replacing “suggests” with “proves”.

2. Describe a sentence's function, not only its content
The content is what a sentence says. The function is what it does within the passage: introducing an explanation, illustrating a claim, challenging an assumption, presenting a method, reporting a result or acknowledging a limitation. Read the preceding and following sentences before deciding. A sentence about an experiment might establish a method rather than demonstrate its success.

Worked example 2 — structure and purpose
Original passage: “Some historians dated the settlement using pottery styles. A newly discovered timber beam has now been radiocarbon dated to a later period. This finding does not establish when the settlement began, since the beam may have been replaced, but it complicates the earlier interpretation.” The final sentence's function is to qualify the new evidence while explaining its significance for an earlier view. It does not reject radiocarbon dating; it limits what this particular dated object can prove. A strong function description captures both the caution and the connection to the prior interpretation.

To analyse a whole passage, give each sentence a short label and connect the labels: old view → new evidence → qualification. This often reveals the main purpose. An answer saying only “discusses history” is too vague; one claiming “proves the old dating was false” overstates the evidence.

3. Compare claims rather than shared subjects
Two texts can discuss the same topic while making different claims. Summarise each independently before comparing them. Track certainty and conditions. Ask where they agree, where they differ, and whether the second author challenges the first author's evidence, inference or scope. Do not attribute every statement mentioned in a passage to the author: an author may report another scholar's view before criticising it.

Worked example 3 — cross-text reasoning
Text A: “Workers using adjustable desks reported less discomfort. Providing these desks should therefore reduce discomfort across workplaces.” Text B: “The desk study involved volunteers who also attended posture sessions. It cannot distinguish the effect of the desks from the sessions, and workplaces differ in the tasks they require.” Step 1: A generalises from an association to a broad recommendation. Step 2: B identifies a confounding intervention and a scope problem. Step 3: infer B's response: more controlled evidence is needed before attributing the improvement to the desks and applying it widely. B does not assert that adjustable desks never help.

4. Match a paraphrase to the author's strength of claim
“May contribute” is weaker than “is the sole cause”. “In the tested population” is narrower than “for all people”. “Previously overlooked” does not mean “newly created”. In cross-text questions, keep the authors' labels clear in your notes, such as A: benefit claim; B: method limitation. Then answer the requested direction: what B would say to A is not necessarily what A would say to B.

Common errors and a practical routine
Do not choose vocabulary only because it sounds sophisticated. Do not confuse an example with the argument it supports, a reported claim with the author's own position, or criticism of one study with rejection of an entire field. First predict a meaning or function, then locate a phrase that confirms it. For two texts, write a one-line summary of each and a single relation: agree, qualify, challenge or extend.

Self-check
A. In “the result was striking, despite a small sample”, does striking mean physically hitting? B. What is the function of “however, the experiment did not measure long-term effects” after a positive result? C. If B says A's data are insufficient, must B believe A's conclusion is false?
Answers: A: no, it means notably impressive or surprising in context. B: it states a limitation. C: no, lack of sufficient evidence differs from proof of falsity. Practise explaining these distinctions in your own words.` }],
    questions: [
        { question: 'In “The proposal was tentative, pending further measurements,” what does tentative mean and which context establishes it?', answer: 'Provisional or not yet settled. The phrase “pending further measurements” shows the proposal remains open to change; it does not describe a physical attempt or a final decision.' },
        { question: 'Original text: “The team believed the signal was caused by heat. They cooled the equipment; the signal persisted. This prompted them to test other explanations.” What is the function of the middle sentence?', answer: 'It reports evidence that challenges the heat explanation. The persistence after cooling motivates testing alternatives; it does not by itself identify the true cause.' },
        { question: 'A argues a museum display increased visitor interest. B says attendance also rose at museums without the display during a city festival. How does B qualify A?', answer: 'B supplies an alternative explanation: the festival may account for the increase. A needs evidence separating the display effect from the broader festival effect before assigning cause.' },
        { question: 'An author writes “The material may be useful in some dry environments.” Is “The material is universally useful” an accurate paraphrase?', answer: 'No. “May” is tentative and “some dry environments” restricts scope. The proposed paraphrase removes both limits and turns a qualified claim into a universal assertion.' },
    ],
    flashcards: [{ front: 'What is a sentence’s rhetorical function?', back: 'Its contribution to the argument or explanation, such as giving evidence, illustrating, qualifying or challenging a claim.' }, { front: 'What should you do before comparing two texts?', back: 'Summarise each author’s main claim independently, including its certainty and conditions.' }, { front: 'Does an unsupported conclusion necessarily mean a false conclusion?', back: 'No. The available evidence may be insufficient without demonstrating that the conclusion is wrong.' }],
});

readingWriting.units.push({
    key: 'expression-ideas', name: '3. Expression of Ideas: synthesis and transitions', order: 3,
    topics: ['Rhetorical synthesis from notes for a specified goal', 'Selecting relevant details and excluding distracting information', 'Comparison, emphasis, sequence and generalisation', 'Transitions expressing addition, contrast, concession, example and consequence', 'Reference words and coherence across sentence boundaries'],
    lessons: [{ key: 'purposeful-revision', title: 'Choose information and connections that serve the task', body: `Learning outcomes
Build a sentence from notes that meets a stated rhetorical goal and choose a transition that accurately describes the relationship between ideas. The writing task is not to include every note or to select the most impressive vocabulary. It is to satisfy a particular purpose without changing the facts.

1. Let the goal control selection
Read the task before the notes. Underline its action: introduce, compare, emphasise a difference, illustrate, explain a sequence, or describe a finding. Identify which notes directly contribute to that action. A relevant fact can still be unnecessary if it does not help accomplish this specific goal. A synthesis sentence should combine facts accurately, preserving which measurement belongs to which subject and whether the note expresses a result, a method or a hypothesis.

Worked example 1 — compare two designs
Original notes: Design A holds 12 litres and weighs 3 kg. Design B holds 18 litres and weighs 4 kg. Both designs were tested outdoors. The researcher is named Lila Chen. Goal: emphasise the difference in capacity. Step 1: choose the two capacity values. Step 2: express the contrast explicitly. Step 3: remove details about weight, setting and researcher because this goal concerns capacity. A suitable sentence is: “Design B holds 18 litres, compared with Design A's 12 litres.” A sentence naming the researcher and saying both designs were tested outdoors uses true facts but misses the requested difference.

A different goal requires a different selection. To compare capacity per kilogram, calculate A: 12/3 = 4 litres/kg and B: 18/4 = 4.5 litres/kg, then state that B has the higher ratio. Do not invent this comparison when the task asks only for total capacity. Revision starts with purpose.

2. State only relationships supported by the notes
Notes can identify that one event followed another without establishing causation. “After” is a time relation; “because” is a cause relation. A summary can combine facts from several notes, but cannot add a result absent from them. For a study's findings, report measured outcomes rather than suggesting why they happened unless the notes supply that explanation.

Worked example 2 — describe a finding
Original notes: Thirty students used a spaced-revision schedule. Thirty used one long session. Both groups studied the same material. On a test one week later, the spaced group averaged 82 and the single-session group 74. Goal: present the study's outcome. A concise answer is: “One week later, students using spaced revision averaged 82, while those using a single session averaged 74.” It directly compares the measured results. “Spaced revision permanently improved memory for all students” extends the duration, population and measurement beyond the notes.

3. A transition names an existing logical relationship
Read both complete ideas with the transition blank omitted. Decide what the second sentence does in relation to the first. It may add a similar point, introduce an example, contrast with an expectation, explain a result or give the next step in a sequence. Only then choose a transition. “Moreover” adds another point in the same direction. “For example” introduces a specific instance. “However” marks contrast. “Therefore” presents a consequence or conclusion that the preceding idea supports. “Nevertheless” often highlights that something remains true despite an obstacle.

Worked example 3 — contrast versus consequence
“The first prototype was inexpensive to manufacture. ___, its fragile joints made it unsuitable for field use.” Low cost is an advantage, while fragility is a limitation. The second idea contrasts with an implied benefit, so “However” fits. “Therefore” incorrectly suggests that low cost itself causes unsuitability; the passage identifies fragile joints as the problem. A transition must match the relationship, not merely make a grammatically possible sentence.

Worked example 4 — an example relationship
“Some plants conserve moisture by limiting exposed leaf area. ___, the narrow leaves of this species reduce the surface available for water loss.” The second sentence supplies a specific instance of the general claim. “For example” fits. “In contrast” would misrepresent a supporting illustration as opposition.

4. Track referents and sequence
Words such as “this”, “these” and “such” must refer to a clear earlier idea. A transition can be correct in general but fail because the sentence's subject refers to the wrong thing. In process descriptions, use temporal transitions only when the stages really occur in that order. “Previously” describes an earlier state; “subsequently” a later one. In a comparison, keep the same basis on both sides: capacity with capacity, year with year, or method with method.

Common errors
Using every note makes a sentence cluttered and often misses the task. Importing outside knowledge can make the answer inaccurate. Choosing “therefore” whenever two facts are adjacent creates unsupported causation. Choosing “however” simply because it sounds academic ignores the actual relationship. Verify factual accuracy first, then relevance, then connection.

Self-check
A. Notes list two writers' birthplaces, publication dates and genres. The goal asks for a shared genre. Which facts matter? B. “The roads were icy. ___, the buses arrived on time.” Which relation is present? C. Can “after the renovation” automatically be replaced with “because of the renovation”?
Answers: A: the genre notes. B: concession despite an obstacle; “Nevertheless” fits. C: no, sequence does not establish cause. Write an accurate sentence for each goal before checking alternatives.` }],
    questions: [
        { question: 'Notes: Rover A travels 5 km per charge; Rover B travels 8 km. Both use solar panels. Goal: emphasise range difference. Write one sentence.', answer: 'Rover B travels 8 km per charge, compared with Rover A’s 5 km. This selects the two relevant range values and expresses the difference; the shared power source is not necessary for this goal.' },
        { question: 'Choose and explain a transition: “The material resists heat. ___, it remains flexible at low temperatures.”', answer: '“Moreover” or “In addition” fits because the second sentence adds another property rather than contradicting or resulting from the first. It is an addition relationship.' },
        { question: 'Choose and explain a transition: “The team reduced the wall thickness. ___, the structure became lighter.” Assume this reduction caused the change.', answer: '“Consequently” or “As a result” fits the stated cause-and-effect relationship: reducing thickness led to lower weight. The question explicitly provides causation; adjacent facts alone would not establish it.' },
        { question: 'Notes say attendance increased after a new exhibition opened. Is “The exhibition caused attendance to rise” a justified synthesis?', answer: 'Not from those notes alone. They establish timing but not the cause. A faithful sentence is “Attendance increased after the new exhibition opened,” unless additional evidence establishes causation.' },
    ],
    flashcards: [{ front: 'What controls which notes belong in a synthesis sentence?', back: 'The specific rhetorical goal stated in the question.' }, { front: 'What relationship does “for example” express?', back: 'A specific instance illustrating a preceding general point.' }, { front: 'Why can “therefore” be wrong between two true statements?', back: 'It claims a consequence or inference that the first statement may not support.' }],
});

readingWriting.units.push({
    key: 'standard-english', name: '4. Standard English Conventions', order: 4,
    topics: ['Independent and dependent clauses; sentence boundaries and comma splices', 'Periods, semicolons, coordinating conjunctions and colons', 'Essential and nonessential information; punctuation of interruptions', 'Subject–verb agreement, pronoun reference and consistent verb forms', 'Modifier placement, parallel structure and grammatical word choice'],
    lessons: [{ key: 'sentence-accuracy', title: 'Edit sentence structure before judging what sounds right', body: `Learning outcomes
Identify complete clauses, choose boundaries, punctuate modifying information and correct agreement, tense, reference and parallelism. Grammar questions reward structural analysis. A sentence can sound familiar and still contain a boundary error; conversely, a valid construction may be unfamiliar but precise.

1. Locate the core clause
An independent clause contains a subject and a finite verb and can stand alone as a sentence. “The team completed the survey” is independent. “Although the team completed the survey” is dependent because although leaves a relationship unfinished. A phrase such as “after completing the survey” lacks a finite main verb. Before comparing punctuation choices, identify how many complete clauses the sentence contains and what connects them.

Two independent clauses can be separated by a period or semicolon. They can also be joined with a comma followed by a coordinating conjunction, such as and, but or so. A comma alone generally creates a comma splice. A transitional adverb such as however is not a coordinating conjunction: write “The survey ended; however, analysis continued” or use a period before however.

Worked example 1 — repair the boundary
Original: “The first trial was inconclusive, the researchers repeated it.” Step 1: identify the first clause, subject trial and verb was. Step 2: identify the second, subject researchers and verb repeated. Step 3: the comma has no conjunction, so it improperly joins two complete clauses. Valid repairs include “The first trial was inconclusive; the researchers repeated it” and “The first trial was inconclusive, so the researchers repeated it.” The latter explicitly expresses a consequence. “Although the first trial was inconclusive, the researchers repeated it” changes the relationship to concession, so choose wording that suits the intended meaning.

2. A colon needs a complete lead-in
A colon can introduce an explanation, example or list after a complete clause. “The study measured three outcomes: accuracy, speed and retention” has a complete left side. “The outcomes were: accuracy, speed and retention” interrupts the verb's complement unnecessarily. Test the words before the colon independently. A semicolon, unlike a colon, normally links complete clauses on both sides when used as a sentence boundary.

3. Decide whether information is essential
Nonessential information can be removed without changing which person or thing the sentence identifies; surround it with paired commas, dashes or parentheses as appropriate. Essential identifying information should not be set off. “The researcher who led the survey arrived” identifies which researcher. “Dr Ramos, who led the survey, arrived” adds information about an already identified person. Do not leave an opening comma without its closing partner, and do not put a comma between a subject and its verb simply because the subject is long.

Worked example 2 — agreement through an interruption
“The collection of coastal maps, including several rare charts, is stored upstairs.” The grammatical subject is collection, which is singular. Maps and charts are inside modifying phrases and do not control the verb. Removing the modifiers leaves “The collection is stored upstairs.” Choosing are because it is nearer to charts would be an agreement error. By contrast, “The maps in the collection are stored upstairs” has the plural subject maps.

4. Match forms and keep meaning clear
Tense must match the passage's time relationships. A completed event in 2019 generally needs a past form; a continuing present relationship may require a present form. Do not make every verb the same tense if events occur at different times. A pronoun should point to a clear antecedent and match its required number. When two potential nouns make “it” ambiguous, use a precise noun instead.

An introductory modifier should describe the subject immediately following it. “After examining the samples, the chemist recorded the results” correctly assigns the examination to the chemist. “After examining the samples, the results were recorded” incorrectly makes results the implied examiner. Parallel structure keeps items grammatically aligned: “to measure, compare and evaluate” or “measuring, comparing and evaluating”, rather than a mixture of these forms.

Worked example 3 — repair parallelism
Original: “The course teaches students to observe carefully, recording data, and to evaluate evidence.” The first and third actions are infinitives, while recording is an -ing form. Rewrite: “The course teaches students to observe carefully, record data and evaluate evidence.” One initial to can govern the three coordinated base verbs. The revision preserves all actions and their order without adding information.

Word choice also has a grammatical function. An adjective describes a noun; an adverb often describes an action or an adjective. “The instrument measured accurately” requires accurately, while “an accurate measurement” requires accurate. A possessive shows ownership and differs from a plural; verify the noun's number before choosing an apostrophe.

Checking routine and self-check
Strip away interruptions to find subject and verb. Label complete clauses before choosing a boundary. Restore the modifiers and check paired punctuation, reference and meaning. Practice: A. Repair “The samples arrived, testing began.” B. Choose “Each of the reports is/are complete.” C. Repair “To compare the results, the table was examined by Nia.”
Answers: A: “The samples arrived; testing began” is one valid repair. B: is, because each is singular. C: “To compare the results, Nia examined the table.” Explain the clause or agreement rule, rather than saying the repair merely sounds better.` }],
    questions: [
        { question: 'Repair the comma splice: “The rain stopped, the match resumed.” Give two valid alternatives.', answer: '“The rain stopped; the match resumed.” Or “The rain stopped, and the match resumed.” Both clauses are independent, so a semicolon or comma plus coordinating conjunction supplies a valid boundary.' },
        { question: 'Choose the verb: “The list of required documents is/are available online.” Explain.', answer: 'Use “is”. The singular subject is list; “of required documents” modifies it and does not determine agreement. The core clause is “The list is available.”' },
        { question: 'Repair the modifier: “Walking across the campus, the library came into Maya’s view.”', answer: '“Walking across the campus, Maya saw the library.” The introductory phrase describes the person walking, so Maya must be the following subject; the library cannot perform that action.' },
        { question: 'Choose the valid colon construction: “The kit contains: a lens and a sensor” or “The kit contains two components: a lens and a sensor.” Explain.', answer: 'The second is valid. “The kit contains two components” forms a complete clause before the colon. The first puts a colon between contains and its required object.' },
    ],
    flashcards: [{ front: 'What makes a comma splice?', back: 'Joining two independent clauses with only a comma.' }, { front: 'How can you find agreement in a long subject phrase?', back: 'Remove modifiers and identify the head subject; its number controls the verb.' }, { front: 'What should follow an introductory participial modifier?', back: 'The subject that actually performs or experiences the action described.' }],
});

listening.units.push({
    key: 'listening-evidence', name: '1. Listening: prediction, corrections, maps and academic notes', order: 1,
    topics: ['Predicting answer type from instructions and grammar', 'Form, note, table, flow-chart and sentence completion', 'Multiple choice and matching through paraphrase and correction', 'Plan, map and diagram labels: orientation and route tracking', 'Academic conversations and lectures: signposting, agreement and short answers'],
    lessons: [{ key: 'listen-for-decisions', title: 'Follow meaning and identify the final answer', body: `Learning outcomes
Predict what an answer must contain, distinguish a final decision from a rejected option, track locations, and record concise academic information. The official listening section has four parts and 40 questions, with recordings heard once. This lesson uses original written transcripts to expose the reasoning. After understanding each method, practise it with the official audio linked above; reading these examples does not test your listening speed or sound recognition.

1. Read the gap before listening
An answer type is the kind of information the blank requires: a person's name, a place, a date, a price or an object. In “The workshop begins at ___”, expect a time. In “Bring a ___”, expect a singular countable noun. Read the word-and-number limit exactly. An accurate fact can lose the mark if the answer exceeds that limit or does not fit the sentence. Do not add a unit already printed after the blank. Predicting a category helps attention; predicting a particular answer without evidence creates bias.

Worked example 1 — form completion and correction
Original transcript: “Our introductory workshop was planned for Tuesday, but the room is unavailable. We have moved it to Thursday. Doors open at 9:15 and the teaching starts at 9:30. Please bring a notebook; we supply pens.” The form asks “Workshop day: ___; teaching begins: ___; bring: ___”, with ONE WORD AND/OR A NUMBER for each gap. Step 1: classify the blanks as day, time and object. Step 2: listen for the change from planned to final day. Thursday replaces Tuesday. Step 3: distinguish the purpose of each time; 9:15 is admission, while 9:30 answers teaching begins. Step 4: distinguish a required object from one provided. The answers are Thursday, 9:30 and notebook. “A notebook” exceeds a one-word limit and repeats the article if one is already in the question.

2. Expect paraphrase rather than an identical keyword
A question about cost may be answered with “fee”; a question about the main difficulty may use “the biggest problem”. Underline what is being asked, not just an attractive noun. In multiple choice, several alternatives may appear in the recording, but only one may meet the exact condition. In matching, write a short label beside each option and track who holds which view. A suggestion by one speaker is not automatically the group's agreed conclusion.

Worked example 2 — educational discussion
Original transcript: “Mina: We could interview thirty residents. Omar: That would be useful, but we cannot arrange enough appointments this week. Mina: What about an online survey? Omar: I would prefer that if we already had a contact list. We do not. Let's observe the park at fixed times instead. Mina: Agreed; we can begin tomorrow.” Question: Which method do they finally choose: interviews, an online survey or observation? Step 1: interviews are proposed and rejected for scheduling reasons. Step 2: the survey is conditional on a list they lack, so it is not selected. Step 3: Omar proposes observation and Mina explicitly agrees. Answer: observation. The reason for rejecting interviews is insufficient time to arrange appointments, not lack of a contact list; that belongs to the survey.

3. Orient a map before following a route
Identify the entrance, compass direction if provided, and fixed landmarks. A speaker's left and right depend on their direction of travel; they are not always the page's left and right. “Opposite” means across from a landmark, “beyond” farther along the route, and “between” requires two bounding locations. Trace each movement rather than jumping to a label when its name is first mentioned.

Worked example 3 — route tracking
Imagine a straight corridor running north from a south entrance. A café occupies the first room on the east side; a reading room is directly opposite on the west side. The second room on the west side is the studio. Transcript: “Enter from the south, walk past the café, then take the next room on your left.” Walking north puts west on the traveller's left. The room beyond the café on that side is the studio, not the reading room opposite the café. Sketch this arrangement and explain each directional step before choosing a label.

4. Academic notes need relationships
Lecture signposts indicate structure: “first” begins an item, “in contrast” introduces a difference, and “the main reason” identifies a cause. Note-completion gaps often target the content after a signpost. Write the necessary word, not a whole sentence. For a flow chart, keep the stages in order; for short answers, count how many items are requested. If you miss one answer, move to the current question instead of losing several later answers while trying to remember it.

Common mistakes and self-check
Avoid recording the first number heard, ignoring a correction, choosing an option only because its word is mentioned, and exceeding the stated limit. Check singular/plural forms and spelling. A. “The fee is sixty, though members pay forty.” What do members pay? B. “Samples are cooled before they are labelled.” Which action comes first? C. Does a correct transcript answer prove listening readiness?
Answers: A: forty, because the question's group controls the answer. B: cooling. C: no; repeat the task with audio, once only, and review whether the error came from sound recognition, vocabulary, attention or reasoning.` }],
    questions: [
        { question: 'Transcript: “We first booked room 12, but the class will meet in room 18. Room 12 is being painted.” Complete “Classroom number: ___” with A NUMBER.', answer: '18. Room 12 is the earlier booking, explicitly replaced by room 18; the painting explains the correction.' },
        { question: 'Transcript: “The tour starts at ten; arrive fifteen minutes earlier to collect your ticket.” What time should participants arrive?', answer: '9:45. Subtract fifteen minutes from the 10:00 start. Arrival and tour-start times answer different questions.' },
        { question: 'Transcript: “We supply gloves and goggles, but you must bring sturdy boots.” Complete “Participants bring ___” with NO MORE THAN TWO WORDS.', answer: 'sturdy boots. Gloves and goggles are supplied, whereas sturdy boots are the required personal item. The two-word phrase meets the limit.' },
        { question: 'Transcript: “The researchers expected temperature to be the main factor. Their results showed that moisture mattered more.” What was the more important measured factor?', answer: 'moisture. The question asks about the finding, so the reported result takes precedence over the earlier temperature hypothesis.' },
    ],
    flashcards: [{ front: 'Why classify a listening gap before hearing the answer?', back: 'Its grammar and context predict the answer type, directing attention without inventing the answer.' }, { front: 'What makes a mentioned option a distractor?', back: 'It may be proposed, rejected, corrected or linked to a different condition than the question asks.' }, { front: 'What should you do after missing one listening answer?', back: 'Return attention to the current question so one missed item does not cause several more.' }],
});

reading.units.push({
    key: 'reading-evidence', name: '1. Reading: evidence, claims, headings and completion', order: 1,
    topics: ['Skimming paragraph purpose and scanning precise evidence', 'True/False/Not Given and Yes/No/Not Given decisions', 'Matching headings, information, features and sentence endings', 'Multiple choice: scope, qualifiers, inference and distractors', 'Summary, note, table, flow-chart, diagram and sentence completion; short answers'],
    lessons: [{ key: 'read-and-prove', title: 'Make every reading answer traceable to evidence', body: `Learning outcomes
Locate an answer efficiently, compare the whole claim with evidence, distinguish contradiction from silence, and choose a paragraph heading. Academic Reading has three sections, 40 questions and 60 minutes; manage reading and answer entry within that time. The original short passages below teach the decision process. They are not full-length test passages or a prediction of a band score.

1. Skim for structure, scan for evidence
Skimming means reading quickly to identify topic and paragraph purpose. Scanning means searching for a specific detail such as a name, date or distinctive concept. Neither replaces close reading of the sentence containing an answer and its surrounding context. Create a brief mental map: paragraph A introduces a problem; B describes an experiment; C evaluates its limitations. Questions do not all follow identical order rules, so use instructions and the task type rather than assuming every next answer lies below the last one.

Before searching, reduce a statement to its essential claim: subject, action or relationship, and qualifier. “All participants preferred the new method” contains a stronger qualifier than “some participants”. Underline dates and comparisons. Recognise paraphrase: “reduced expenditure” can correspond to “cost less”, but “cost less” cannot alone establish that quality improved.

Worked example 1 — three evidence decisions
Original passage: “A library tested extended evening hours during April. Fifty students answered a survey afterwards. Thirty supported retaining the longer hours, while twenty preferred the earlier closing time. The report did not investigate the effect on staff costs.” Statement A: “Most surveyed students supported longer hours.” Thirty out of fifty is 60%, more than half, so the statement agrees: True. Statement B: “Every surveyed student supported longer hours.” Twenty preferred the earlier time, directly contradicting every: False. Statement C: “The new hours increased staff costs.” The passage supplies no cost result; saying the issue was not investigated neither proves an increase nor a decrease: Not Given.

False requires contrary evidence. Not Given means that the necessary relationship is missing, even if the topic is mentioned. Do not use your experience that later opening usually requires more wages to answer C. Your answer concerns this passage's information, not a plausible real-world prediction.

2. Separate information from the writer's view
True/False/Not Given tasks concern information. Yes/No/Not Given tasks concern the writer's claims or views. A passage can report another person's opinion without endorsing it. Track phrases such as “critics argue”, “the author concludes” and “the evidence is insufficient”. A proposed explanation is weaker than an established finding; a claim about one location is weaker than a universal claim.

Worked example 2 — attribution and qualification
Original passage: “Some commentators describe all remote courses as ineffective. This conclusion is too broad: outcomes depend on feedback, subject matter and students' access to equipment. Carefully supported online instruction can be useful, although it cannot replace every practical activity.” Statement: “The writer believes that no online course can be useful.” The writer explicitly says supported online instruction can be useful, contradicting no course: No. Statement: “The writer considers feedback relevant to outcomes.” Feedback is expressly listed, so Yes. Statement: “The writer prefers online courses to classroom courses.” No overall preference is stated, so Not Given.

3. Headings express purpose, not one vivid detail
After reading a paragraph, summarise what it mainly does in one sentence before looking at headings. A paragraph describing a promising method and then explaining its limitations is not simply “A successful invention”. Matching information is different: it asks where a specific example, reason or comparison appears. Matching features asks which person, period or category owns a particular claim. For sentence endings, check both meaning and grammar; a grammatically possible ending can still contradict the passage.

Worked example 3 — selecting a heading
Original paragraph: “Rooftop gardens may cool buildings and provide habitat. However, older structures may need reinforcement before soil and water can be added. Installation costs and maintenance requirements also vary considerably.” Candidate headings: “The benefits and practical constraints of rooftop gardens”; “How all gardens eliminate building costs”; “The history of roof construction”. The first covers both the advantages and qualifications. The second uses all and eliminate without support; the third introduces a historical purpose absent from the paragraph.

4. Completion answers must fit the evidence and the gap
Read the maximum word count and whether words must come from the passage or an option list. For “The experiment used ___ to measure heat”, a noun phrase is expected. Copy the precise required words when instructed; do not replace them with a synonym just because the meaning seems similar. Confirm singular/plural agreement, spelling and any units already printed. Diagram labels need both spatial evidence and vocabulary. In multiple choice, justify the best option and identify why alternatives are too broad, reversed or unsupported.

Common mistakes and self-check
Repeated keywords do not prove a match. Do not convert may into always, a correlation into a cause, or an earlier proposal into a final result. A. A passage says “Some seedlings survived.” Does it prove all survived? B. A scientist's view is quoted and then criticised. Is it necessarily the writer's view? C. A summary permits ONE WORD and the text names a microscope. Should you enter “a microscope”?
Answers: A: no; without evidence about the rest, all is not established or contradicted. B: no, identify attribution and evaluation. C: enter microscope, respecting the limit and the gap's grammar. Keep an error log with the evidence sentence and the exact mistaken inference.` }],
    questions: [
        { question: 'Passage: “The pilot included 40 households; 24 reduced water use and 16 did not.” Classify “More than half reduced water use” as True, False or Not Given.', answer: 'True. Twenty-four of forty is 60%, so the explicit figures support more than half. The claim concerns this pilot, not every household.' },
        { question: 'Passage: “The museum opened in 1998. Its visitor totals were not recorded until 2002.” Classify “The museum had 10,000 visitors in 1999.”', answer: 'Not Given. The passage gives opening and recording dates but no 1999 visitor number. Lack of a record does not show that the figure is false.' },
        { question: 'Writer: “Cars remain necessary in some rural areas, but cities should improve alternatives to private driving.” Classify the writer’s view “Private cars should be banned everywhere” using Yes, No or Not Given.', answer: 'No. The writer explicitly recognises a continuing need for cars in some rural areas, contradicting a ban everywhere.' },
        { question: 'Passage: “The team collected rainwater in covered tanks. These prevented debris entering the supply.” Complete “Rainwater was stored in ___” using NO MORE THAN TWO WORDS from the text.', answer: 'covered tanks. The phrase identifies the storage and uses exactly two words. “Covered containers” changes wording when words from the text are required.' },
    ],
    flashcards: [{ front: 'What separates False from Not Given?', back: 'False has evidence contradicting the claim; Not Given lacks evidence that establishes or contradicts it.' }, { front: 'How does a heading differ from matching information?', back: 'A heading captures the paragraph’s main purpose; matching information locates a particular detail.' }, { front: 'What must you track in Yes/No/Not Given tasks?', back: 'The writer’s own claim or view, distinguishing it from opinions merely attributed to other people.' }],
});

writing.units.push({
    key: 'task-one-data', name: '1. Academic Writing Task 1: graphs, charts and tables', order: 1,
    topics: ['Selecting an overview: dominant patterns, extremes and changes', 'Grouping comparisons rather than listing every figure', 'Percentages, percentage points, proportions and units', 'Static comparisons, time-series descriptions and multiple visuals', 'Writing and checking an original connected report of at least 150 words'],
    lessons: [{ key: 'describe-data', title: 'Turn visual data into a precise report', body: `Learning outcomes
Identify what a visual measures, select its main patterns, support an overview with comparisons, and write an accurate connected report. Academic Task 1 asks for at least 150 words; a practical allocation is about 20 minutes within the 60-minute Writing section. A report describes the supplied evidence. It does not invent causes, recommend policy or require an opinion. The examples below are original teaching datasets, not official IELTS tasks.

1. Inspect before writing
Read the title, axes, legend, dates, units and population. Establish whether values are counts, money, percentages or rates. A line graph with time supports change vocabulary; a chart comparing places in a single year usually needs static comparison. If two visuals are supplied, identify their shared subject and any differences in units. Do not assume that a percentage of respondents is a percentage of the whole population.

Write a neutral introduction by restating what is measured. Then prepare an overview that captures the most important pattern without trying to include every number. For changing data, consider the largest increase, largest decrease, highest or lowest category and any reversal. For static data, consider ranking and clusters. An overview is a summary of findings, not “The graph has many interesting changes”. Group the detailed paragraphs by a sensible relationship, such as rising versus falling categories.

Worked example 1 — classify and calculate
Original table: main commuting method in a surveyed town, percentages of commuters. In 2010: car 60%, bus 25%, bicycle 15%. In 2020: car 45%, bus 30%, bicycle 25%. Step 1: confirm that each year's categories total 100%. Step 2: car remains the largest category but falls by 15 percentage points. Its relative decline is 15/60 × 100 = 25%, a different measure. Step 3: bus rises by 5 percentage points and bicycle by 10. Step 4: the combined bus-and-bicycle share grows from 40% to 55%, overtaking cars collectively. These are supported comparisons. The table does not establish why people changed their habits.

Original model report — more than 150 words
The table compares the percentages of commuters in a town who used cars, buses and bicycles as their main means of travelling to work in 2010 and 2020.

Overall, cars remained the most common individual mode in both years, although their share declined. Bus and bicycle use both became more prevalent, and together these alternatives accounted for a majority of commuters by the end of the period.

In 2010, 60% of those surveyed travelled mainly by car, considerably more than the 25% who used buses and the 15% who cycled. Ten years later, the proportion using cars had fallen to 45%, a decrease of 15 percentage points. Despite this reduction, it was still higher than the share for either of the other methods considered separately.

The percentage taking buses increased modestly to 30%, while cycling rose more substantially to 25%. Consequently, the combined share for these two methods reached 55% in 2020, compared with 40% in 2010. The gap between car use and cycling also narrowed, from 45 to 20 percentage points.

2. Check the model's organisation
The introduction identifies the subject and dates. The overview states the main changes and final collective majority. The first detail paragraph groups the dominant category and its decline; the second compares the increases. Every numerical claim can be checked against the table. “Consequently” here connects arithmetic proportions, rather than inventing a behavioural cause. Vocabulary varies modestly: share, percentage and proportion all retain the same meaning.

Worked example 2 — avoid a misleading trend claim
Original line-graph points for library visits, in thousands: 2018 = 20, 2019 = 35, 2020 = 25, 2021 = 40. Step 1: the endpoint rises from 20 to 40, so the total doubles. Step 2: the sequence includes a fall between 2019 and 2020. Step 3: an accurate sentence is “Visits increased overall, despite a temporary decline in 2020.” “Visits rose steadily throughout” is false because steadily implies a consistent movement absent from the values. The graph shows annual totals, so it does not justify a claim that every month followed the same direction.

3. Use grammar to preserve the data
Use past forms for completed past periods, present forms for a diagram's general operation, and appropriately qualified wording for a projection. “Rose to 30” gives the final level; “rose by 5” gives the change. “Twice as high” expresses a ratio of two, while “two percentage points higher” expresses a subtraction. Do not add a currency symbol to a percentage or confuse thousands with individual units. Approximation is useful when a graph cannot be read precisely, but a table's exact value need not become an invented estimate.

Common errors and self-check
Avoid a figure-by-figure list, unsupported explanations, incorrect units and an overview that merely repeats the introduction. Leave time to check articles, comparisons and agreement. A. A rate rises from 10% to 15%; is that a five-percent relative rise? B. A chart compares two countries in 2024; can it prove a long-term trend? C. Is “reached by 40” correct for a final total?
Answers: A: no, it is five percentage points or a 50% relative increase. B: no, it supplies a snapshot. C: write “reached 40” or “increased by 40”, according to meaning. Now draft the commuting report independently before comparing it with the model.` }],
    questions: [
        { question: 'A share falls from 80% to 60%. Calculate the percentage-point drop and the relative percentage decline.', answer: 'The drop is 80 − 60 = 20 percentage points. Relative decline is 20/80 × 100 = 25%. These quantities use different denominators and should not be interchanged.' },
        { question: 'An annual total is 12, 18, 15 and 21 thousand. Is “It increased steadily” accurate? Write a precise alternative.', answer: 'No: the third total falls from 18 to 15. “The total increased overall from 12 to 21 thousand, despite a decline in the third year” preserves both the endpoint change and the fluctuation.' },
        { question: 'A pie chart gives smartphone brands in one city in one year. Should the overview discuss a rise over the decade?', answer: 'No. A single-year distribution supports rankings and proportions, not a time trend. An overview could identify the largest brand and any similarly sized smaller shares, using the actual chart.' },
        { question: 'Correct this sentence for a final value of 50 after a starting value of 35: “The figure rose by 50.”', answer: '“The figure rose to 50,” or “The figure rose by 15.” “To” marks the endpoint; “by” marks the difference, calculated as 50 − 35.' },
    ],
    flashcards: [{ front: 'What should a Task 1 data overview communicate?', back: 'The principal patterns, extremes or changes across the supplied visual, rather than every figure.' }, { front: 'What is the difference between “rose to” and “rose by”?', back: '“To” gives the final level; “by” gives the amount of change.' }, { front: 'Why avoid explanations for a chart’s changes?', back: 'Unless supplied, causes are invented information rather than a description of the visual evidence.' }],
});

writing.units.push({
    key: 'task-one-process-map', name: '2. Academic Writing Task 1: processes and maps', order: 2,
    topics: ['Linear processes, cycles, inputs, outputs and branching stages', 'Present passive and active voice where the actor matters', 'Map orientation, relative location and before/after grouping', 'Distinguishing replacement, removal, expansion and unchanged features', 'Original process and map model reports; checking sequence and spatial accuracy'],
    lessons: [{ key: 'describe-process-location', title: 'Describe stages and spatial change without inventing details', body: `Learning outcomes
Organise a process by its stages, organise a map by location or type of change, and choose precise tense and voice. These are Academic Task 1 tasks, so the response remains a connected description of at least 150 words. Unlike numerical charts, a process may have no figures to compare. The overview then identifies the broad sequence, beginning and end, or a repeating cycle. A map overview highlights the principal transformation and major features retained.

1. Trace a process from input to output
Find arrows, stage labels, optional branches and anything returning to an earlier stage. Count distinct actions, not decorative objects. A linear process ends at an output; a cycle repeats and may have no unique starting point. Use sequence language only where the diagram supports an order. The present passive suits manufacturing when the operator is unimportant: “The beans are dried.” Active voice suits a natural agent: “The roots absorb water.” Do not force passive constructions into every sentence.

Worked example 1 — plan a manufacturing description
Original diagram description: used glass bottles are collected; sorted by colour; washed; crushed; melted in a furnace; shaped in moulds; cooled; then sent to shops as new bottles. Step 1: identify the input, used bottles, and the output, newly formed bottles. Step 2: group preparation (collection, sorting, washing) separately from transformation (crushing, melting, shaping, cooling) and distribution. Step 3: describe melting without adding an unsupported temperature. Step 4: do not call this a complete closed cycle: the supplied stages end at shops and show no arrow back to collection.

Original process model — more than 150 words
The diagram shows how used glass bottles are processed to produce new bottles for sale in shops.

Overall, the procedure involves a sequence of preparation, transformation and distribution stages. It begins with the collection of discarded bottles and ends with newly formed containers being sent to retailers. The main material changes occur after the bottles have been cleaned, when the glass is broken down, melted and reshaped.

First, the used bottles are collected and separated according to colour. They are then washed before being crushed into smaller pieces. This preliminary phase prepares the glass for the subsequent manufacturing stages, rather than producing a finished container immediately.

Next, the crushed material is melted in a furnace. The molten glass is shaped in moulds, which give the new bottles their form. After shaping, the bottles are allowed to cool. Finally, the completed containers are transported to shops. Although the input and output are both bottles, the diagram indicates that the original containers are transformed into new ones rather than simply being washed and returned unchanged.

2. Read a map's frame before describing change
Establish the compass orientation, boundaries, entrance and dates. “North of” differs from “in the northern part of”; one relates two features, the other locates a feature within an area. Decide whether a feature was removed, replaced, relocated or extended. “Replaced” requires a new use at the earlier location. “Relocated” requires evidence that the same feature moved. Never assume a larger-looking building has doubled in area unless dimensions establish that ratio.

Worked example 2 — organise a before-and-after map
Original maps: a rectangular park has its entrance on the south edge and a central pond in both 2005 and 2025. In 2005, a playground stands west of the pond and a garden east of it. In 2025, a café occupies the former playground site; the garden remains and is larger. A new playground stands north of the pond. A path now connects the southern entrance, café, pond and playground. Step 1: list retained features: entrance and pond. Step 2: list changed features: café replacement, northern playground, eastern garden expansion and connecting path. Step 3: group west/north changes together and east/access changes together.

Original map model — more than 150 words
The maps compare the layout of a park in 2005 and 2025, showing changes to its facilities and the routes between them.

Overall, the park gained a café and a connecting path, while its playground changed location and its garden expanded. The central pond and the entrance on the southern boundary remained in place throughout the period.

In 2005, the playground was situated to the west of the pond. By 2025, this site had been occupied by a café, and a playground was shown in a new position to the north of the pond. The later layout therefore placed the recreational area in the northern part of the park, while introducing a refreshment facility on its western side.

On the opposite side of the pond, the garden was retained but enlarged. The 2025 map also shows a path linking the southern entrance with the café, pond and northern playground. These additions altered the connections between the main facilities without changing the position of the park's central water feature or its point of entry.

3. Edit for evidence and language
Use completed past forms for two past maps, and distinguish a proposed plan from a completed redevelopment. Processes often use a general present form. Each sentence should match a visible action or feature. Avoid claiming that a café increased visitor numbers or that washing removed a named chemical when the visual provides neither result. Sequence markers and location phrases earn their place by making relationships clear.

Common mistakes and self-check
A. Does “the pond was preserved” mean it moved? B. Can the glass process specify 1,000 degrees without a labelled temperature? C. Does a cyclical diagram need “finally” for a permanent end?
Answers: A: no, the feature remains. B: no, omit that invented figure. C: usually describe the return to an earlier stage instead. Reconstruct each example from your report; if your wording produces a different route, order or location, revise it.` }],
    questions: [
        { question: 'A diagram shows seeds planted, plants growing, flowers producing seeds, and seeds returning to planting. Is this a linear process or a cycle? Give an overview.', answer: 'It is a cycle because the output seeds return to the starting stage. “The cycle proceeds from seed planting through growth and flowering to the production of seeds that begin the process again” describes that recurrence.' },
        { question: 'A factory diagram does not identify workers. Rewrite “People wash the bottles and people crush them” concisely.', answer: '“The bottles are washed and then crushed.” Passive voice centres the material and preserves the stage order without inventing a specific operator.' },
        { question: 'An old library site becomes a car park, and no new library appears on the later map. Should you say the library was relocated?', answer: 'No. The library was replaced by a car park at that site. Relocation would require evidence of the library at a new location.' },
        { question: 'A proposed 2030 map adds a bridge north of the current station. Write a sentence that distinguishes the proposal from an existing feature.', answer: '“The plan proposes a new bridge to the north of the station.” Or “A bridge is planned to the north of the station.” Both preserve the future/proposed status rather than claiming construction is already complete.' },
    ],
    flashcards: [{ front: 'When is passive voice useful in a process description?', back: 'When the material and action matter more than an unspecified operator: “The glass is melted.”' }, { front: 'What distinguishes relocation from replacement?', back: 'Relocation moves the same feature to another place; replacement gives its earlier site a different feature or use.' }, { front: 'What should a process overview identify?', back: 'The broad sequence or cycle, principal phases, and the starting input and final output when present.' }],
});

writing.units.push({
    key: 'task-two-argument', name: '3. Academic Writing Task 2: argument and supported conclusions', order: 3,
    topics: ['Interpreting opinion, discussion, advantages, problem/solution and two-part prompts', 'A consistent position and coverage of every requested task', 'Developing a paragraph with a claim, explanation, illustration and link', 'Relevant examples, qualification and counterargument without fabricated statistics', 'Original model essay; revision for coherence, vocabulary and grammatical accuracy'],
    lessons: [{ key: 'build-argument', title: 'Answer the exact question with developed reasoning', body: `Learning outcomes
Identify what a prompt requires, choose a defensible position, develop reasons and maintain it through the conclusion. Task 2 requires at least 250 words and contributes twice as much as Task 1 to the Writing score. A practical allocation is about 40 minutes. The model is original teaching material; it is not an examiner-awarded band response or a script to memorise.

1. Unpack the instruction
Separate the topic from the task. “Discuss both views and give your opinion” requires both positions and your own judgment. “What are the causes and what solutions could address them?” requires both explanation and remedies. An advantages/disadvantages question may or may not additionally ask which outweighs the other. An opinion question permits complete or qualified agreement, but the qualification must remain clear. Do not replace a specific question about university transport with an essay about environmental protection in general.

Plan with brief notes before writing: position; first reason; second reason or counterargument; relevant illustrations; conclusion. A useful paragraph pattern is claim, explanation of how or why, a concrete example, and the implication for your position. This is a reasoning aid, not a rule that every paragraph must have exactly four sentences. Examples may be hypothetical or based on experience; do not fabricate a named study or an impressive percentage.

Worked example 1 — turn a claim into an argument
Original prompt: “Universities should replace all face-to-face lectures with online lessons. To what extent do you agree or disagree?” A weak plan says online is convenient and repeats convenience three times. A stronger qualified position is that online provision is valuable but replacing every lecture is excessive. Reason one: recordings can support flexible review and access. Explain the mechanism: a commuter can review material after work rather than miss a single fixed session. Reason two: some learning depends on immediate discussion and shared physical resources. Explain the limitation: a laboratory demonstration or live debate is not equivalent to passively watching a recording. These reasons address all, the prompt's decisive qualifier.

Original model essay — more than 250 words
Online lessons offer universities useful ways to widen access and support revision. However, I disagree that they should replace all face-to-face lectures. A flexible combination can retain the benefits of digital delivery while protecting forms of interaction that are difficult to reproduce through recordings alone.

One advantage of online teaching is that students can revisit difficult material at a suitable pace. Someone who works part time or travels a long distance may struggle to attend every session, yet still be able to watch a recording and complete associated exercises. Digital provision can also make a concise explanation available before a classroom meeting, allowing the meeting itself to focus on questions. These benefits justify expanding online options, particularly for content that students need to review repeatedly.

Nevertheless, removing all in-person lectures would ignore differences between subjects and learners. In a discussion-based class, the lecturer can notice confusion, ask a follow-up question and adapt an explanation immediately. Students also hear alternative interpretations and practise responding to them. Although well-designed online meetings can provide some of this interaction, a recording alone cannot. Subjects involving physical equipment present a further limitation: seeing a procedure on screen is different from examining the apparatus and discussing its operation in the room.

A sensible policy would therefore consider the purpose of each session. Universities could provide recordings for revision, retain interactive meetings where discussion is central, and ensure that students who rely on remote access receive appropriate support. This approach requires planning, rather than merely uploading existing lectures and assuming that everyone can learn independently.

In conclusion, online lessons should complement and sometimes replace particular sessions, but a universal replacement policy is too rigid. The choice should depend on the learning activity and the needs of the students involved.

2. Analyse what the model proves
The introduction rejects universal replacement while accepting selected online delivery. The first body paragraph explains flexibility rather than merely naming it. The second identifies specific interaction and equipment limitations, while acknowledging that live online meetings differ from recordings. The policy paragraph resolves the argument through a purpose-based choice. The conclusion preserves the original position; it does not suddenly claim online teaching is useless.

Worked example 2 — respond to a two-part prompt
Prompt: “Why do some students postpone difficult assignments, and what can schools do to help?” Step 1: identify two tasks, causes and school responses. Step 2: select linked causes: unclear starting steps and fear of producing weak work. Step 3: connect each remedy to its cause: break the assignment into milestones and provide early feedback on a small draft. A developed sentence is “When an assignment feels too large to begin, a short outline deadline gives students an achievable first step.” Advice about banning phones could be relevant only if distraction is actually part of the argument; a generic solution list does not explain the selected causes.

3. Revise meaning before decoration
Check that each paragraph serves the question, the position stays consistent and pronouns refer clearly. A linking phrase must describe the real relationship: however marks contrast, for example illustrates, and therefore needs a supported conclusion. Accurate ordinary vocabulary is better than a rare word used incorrectly. Mix sentence structures where the argument needs them, then check agreement, tense, articles and punctuation. Long sentences are not automatically sophisticated; divide one if its logic becomes unclear.

Common mistakes and self-check
Avoid memorised introductions unrelated to the task, unsupported universal claims and lists of undeveloped ideas. A. Does discussing both views automatically answer a request for your opinion? B. Can an invented survey establish your reason? C. Should a conclusion introduce a new principal argument?
Answers: A: no, make your judgment clear. B: no, use explained reasoning or an honest hypothetical illustration. C: usually no; synthesise the developed argument. Practise planning a different prompt, then write and revise your own connected essay rather than copying the model.` }],
    questions: [
        { question: 'A prompt asks “Discuss both views and give your own opinion.” Your essay explains only the view you support. What requirement is missing?', answer: 'It has not discussed the opposing view, so it does not fully answer the task. Add a fair explanation of that view and evaluate it while maintaining an explicit personal position.' },
        { question: 'Improve the undeveloped claim “Public libraries are useful” with a specific explanation and honest example.', answer: '“Public libraries give people access to materials they may be unable to buy. For example, a student can consult several reference books for one project without purchasing each volume.” The explanation identifies a mechanism and the example illustrates it without inventing a study.' },
        { question: 'A causes-and-solutions essay identifies unclear instructions as a cause of delay. Give a remedy that directly responds to that cause.', answer: 'Teachers can provide a clear task checklist and a brief example of an acceptable first step. This reduces uncertainty about how to begin; explain that connection rather than simply listing unrelated advice.' },
        { question: 'A qualified-agreement essay supports remote work for some tasks but stresses the need for in-person collaboration. Is “All workplaces must be fully remote” a consistent conclusion?', answer: 'No. That universal conclusion contradicts the qualification developed in the body. A consistent conclusion would support remote options where suitable while retaining in-person collaboration when the task requires it.' },
    ],
    flashcards: [{ front: 'What separates a topic from a Task 2 instruction?', back: 'The topic names the subject; the instruction specifies the judgments, comparisons or explanations the essay must provide.' }, { front: 'How do you develop a reason?', back: 'Explain how or why it supports the position, illustrate it concretely, and show its relevance to the question.' }, { front: 'What should the conclusion preserve?', back: 'The position and qualifications established through the essay’s developed argument.' }],
});

speaking.units.push({
    key: 'part-one-interview', name: '1. Speaking Part 1: natural interview answers', order: 1,
    topics: ['Answering familiar questions directly with relevant development', 'Present routines, past changes and future intentions', 'Precise everyday vocabulary and paraphrase when a word is missing', 'Connected speech: thought groups, sentence stress and intelligibility', 'Recording, reviewing and correcting without memorising scripts'],
    lessons: [{ key: 'natural-answers', title: 'Give clear personal answers and develop them naturally', body: `Learning outcomes
Respond to familiar questions with a direct answer and useful detail, choose tense from meaning, and review your own speech. Part 1 is an interview on everyday topics and usually lasts 4–5 minutes. Speaking assessment concerns fluency and coherence, vocabulary, grammar and pronunciation throughout the test. There is no required accent or fixed number of sentences per answer. Written models below show organisation, but they cannot demonstrate pronunciation or establish a speaking band.

1. Answer the question before expanding
Identify whether the question asks about a preference, routine, reason, past experience or future plan. Begin with a response that addresses it. Add a relevant reason, detail or short example rather than changing the topic. A yes/no question normally invites useful development, but a long rehearsed speech about an unrelated subject can obscure the answer. A short factual question may need less development than a question asking why. Do not count sentences while speaking; judge whether your listener understands the answer and its reason.

Worked example 1 — preference with development
Question: “Do you prefer studying alone or with other people?” Weak answer: “Alone. It is good.” This answers the preference but gives little meaning. Step 1: choose the actual preference: usually alone. Step 2: give its reason: control over pace. Step 3: add a genuine exception or example. Original model: “I usually study alone because I can spend longer on topics I find difficult. For example, when I revise mathematics, I often repeat a problem without feeling that I am slowing anyone down. But before an exam, I sometimes compare answers with a friend to check whether I have missed another method.” The exception does not contradict the usual preference; it makes it more precise.

2. Choose tense from the time reference
Use the present simple for regular routines: “I take the bus most mornings.” Use the past simple for a completed change: “I moved here two years ago.” Use an appropriate future expression for an intention or expectation: “I am planning to join a study group.” A question about how your habits have changed may require both past and present. Variety should come from the information you need to express, not from inserting a difficult tense without a reason.

Worked example 2 — contrast a past and present routine
Question: “Has the way you travel to school changed?” Step 1: state whether it changed. Step 2: establish the former routine and the current one. Step 3: explain the reason. Original model: “Yes, it has. I used to go by car with my father, but now I take the bus because our schedules are different. It takes a little longer, though I use the journey to read. If the weather is pleasant, I sometimes walk home.” Used to describes the earlier habit, take describes the current routine, and the final condition supplies a relevant detail. A memorised answer about favourite holidays would not address the travel change.

3. Vocabulary should carry a precise meaning
Use familiar combinations accurately: make progress, take a break, meet a deadline. Do not insert an idiom unless you understand its register and meaning. If you cannot recall a noun, describe its function or features: “the device that measures temperature” can communicate thermometer. This is paraphrase, not a failure to answer. Avoid repeating the question verbatim several times while searching for an idea. A brief natural pause is preferable to rushing into a sentence you cannot complete.

Worked example 3 — repair a missing word
Question: “What equipment do you use for studying?” Suppose you cannot remember highlighter. First identify the object: a coloured pen. Then explain its function: marking important lines. Model: “I use a coloured pen to mark the key parts of my notes, especially definitions I need to review later.” The listener receives the intended meaning even without the precise noun. If the word later returns, continue naturally; restarting the entire answer is unnecessary.

4. Make speech understandable
Break longer ideas into thought groups rather than pronouncing a paragraph as one breath. In “I USUALLY study ALONE / because I can control my PACE”, emphasis helps the listener hear the preference and reason. Stress changes with meaning: “I study alone” contrasts the speaker; “I study alone” with stress on alone contrasts the setting. Practise the contrast aloud. Pay attention to meaningful endings such as plural -s and past -ed, but do not exaggerate every syllable. Aim for a comfortable pace and clear contrasts rather than imitating a particular national accent.

5. Record and review a short set
Choose three unfamiliar everyday questions. Answer them aloud without reading a script, then listen to the recording. Check whether you answered immediately, developed relevant details, used the intended time references and remained understandable. Transcribe one answer to notice repeated filler phrases, unfinished clauses or unclear pronouns. Correct one recurring issue and record again with new details. A human teacher can identify pronunciation issues that a written transcript or automated grammar check may miss.

Common mistakes and self-check
Avoid one-word answers to open questions, overlong memorised speeches, invented complex vocabulary and repeated self-interruption over a minor error. A. “What did you enjoy as a child?” mainly needs which time reference? B. Is one accent inherently required? C. What can you do when you forget the word for an object?
Answers: A: a past reference, while a present comparison may add context. B: no; focus on intelligibility. C: describe its use or characteristics. Now answer the two worked questions with your own truthful details and listen to the recording; the models are examples of development, not words to reproduce.` }],
    questions: [
        { question: 'Develop “Do you enjoy cooking?” beyond “Yes” with a relevant reason and example.', answer: 'One possible answer: “Yes, especially when I have time at the weekend. I like adjusting a simple recipe and sharing the result with my family. Last Sunday I tried a vegetable soup and changed the spices.” It answers directly and develops the same topic; personalise it rather than memorising it.' },
        { question: 'Correct the time reference: “When I was a child, I play football every day.”', answer: '“When I was a child, I played football every day,” or “I used to play football every day.” The childhood time reference calls for a past habit rather than the present simple.' },
        { question: 'You cannot recall “calculator” while answering a question about study equipment. Give a clear paraphrase.', answer: '“I use a small device for checking arithmetic calculations.” This describes the function and allows communication to continue. If relevant, add that it helps you verify rather than replace your written method.' },
        { question: 'An answer to “Why do you like your neighbourhood?” lists three unrelated countries you want to visit. What should you change?', answer: 'Return to a reason about the neighbourhood and support it with a local detail, such as a nearby library or a quiet walking route. Relevant development matters more than a lengthy unrelated answer.' },
    ],
    flashcards: [{ front: 'How can a Part 1 answer be developed naturally?', back: 'Give a direct response, then a relevant reason, detail or example; let the question determine the length.' }, { front: 'What should control the tense in an answer?', back: 'The intended time reference: current routine, completed past experience, change or future plan.' }, { front: 'How can you communicate a forgotten word?', back: 'Paraphrase its function or characteristics rather than stopping or abandoning the answer.' }],
});

speaking.units.push({
    key: 'long-turn-discussion', name: '2. Speaking Parts 2–3: long turn and analytical discussion', order: 2,
    topics: ['A one-minute note plan for a coherent Part 2 long turn', 'Relevant details, sequence, reflection and sustained explanation', 'Part 3 generalisation beyond a personal anecdote', 'Reasons, comparisons, qualification, speculation and counterexamples', 'Timed recording and review of coherence, vocabulary, grammar and pronunciation'],
    lessons: [{ key: 'sustain-and-analyse', title: 'Sustain a story, then analyse the wider issue', body: `Learning outcomes
Prepare a compact plan for a long turn, explain an experience coherently, and shift from personal detail to general discussion. In Part 2, the examiner supplies a topic card and one minute for preparation; you speak for up to two minutes. Part 3 develops related issues more generally and usually lasts 4–5 minutes. Practise with a timer and recordings. The original written answers here illustrate organisation and reasoning, without claiming an assessed speaking band.

1. Use the preparation minute for a route, not a script
Read every point on the card, including the final request to explain significance or feelings. Choose an experience you can describe comfortably. Write short prompts for setting, people, actions and reflection. A full script takes too long and encourages reading rather than speaking. The prompts should help you move from one idea to the next if memory stalls. Useful specific details include what you saw, what someone did, what changed and why it mattered. Do not force an unrelated prepared story onto the card.

Worked example 1 — from card to plan and talk
Original card: “Describe a skill you learned from another person. Say what the skill was, who helped you, how you learned it, and explain why it was useful.” A one-minute note plan might be: cousin; bicycle puncture; Saturday courtyard; remove wheel—locate hole—patch—test; first mistake rushing; independent travel. These prompts cover all points and provide a sequence. Keep the card's main focus, learning a skill, rather than talking only about your cousin's personality.

Original long-turn model — practise aloud at your natural pace
I would like to describe learning how to repair a bicycle puncture. My older cousin taught me one Saturday when I was visiting her, because I had recently started cycling to classes and was worried about getting stuck on the way.

We worked in the courtyard behind her house. First, she showed me how to remove the wheel safely and take the inner tube out. Then we put a little air into it and used water to find the escaping bubbles. That made the hole much easier to locate than simply looking at the rubber. She demonstrated how to prepare the area and apply a patch, and then asked me to repeat the steps myself.

My first attempt was not perfect. I was impatient and wanted to put everything back immediately, so she reminded me to follow the patch instructions and check the repair before replacing the tube. After I had tested it, we fitted the wheel again and took a short ride to make sure it worked. I liked the fact that she explained the reason for each step instead of only telling me what to do.

The skill was useful because it made me more confident about travelling independently. I still carry a repair kit, and I no longer assume that every small problem requires a visit to a shop. More generally, the experience taught me that practical skills become easier when someone demonstrates a process and then gives you time to try it yourself.

2. Review the model's route
The opening identifies the skill and teacher. The middle follows the learning actions, adds a small difficulty and explains how it was resolved. The closing answers why the skill was useful, rather than merely saying “It was very useful” repeatedly. This model's word count does not guarantee two minutes: pace differs between speakers. Record it once to understand its route, then replace it with your own experience and adjust the detail to the available time.

3. Move from personal evidence to general reasoning
Part 3 asks broader questions. An anecdote can illustrate a reason, but should not be the entire answer. Identify the group or issue being discussed, give a view, explain a mechanism and qualify it where needed. Compare cases using the same basis. If a question asks why adults sometimes hesitate to learn new skills, discuss possible causes, not only which skill you personally prefer. Speculation should sound appropriately uncertain: may, might and could mark possibilities rather than established facts.

Worked example 2 — analytical answer
Question: “Why might some adults be reluctant to learn a practical skill?” Step 1: propose a reason: fear of visible mistakes. Step 2: explain how it affects behaviour: people accustomed to being competent may avoid beginner situations. Step 3: add another relevant condition, time. Step 4: avoid claiming all adults behave identically. Original model: “One reason may be that adults are less comfortable making mistakes in front of other people. If someone is experienced in their job, being a beginner again can feel frustrating. Time is another factor: work and family commitments may make regular practice difficult. However, a short course with patient feedback can reduce these barriers, so I would not say that age alone prevents learning.” This answers why and develops two plausible mechanisms with a qualification.

4. Handle comparisons and follow-up challenges
For “Is learning from a person better than learning from a video?”, distinguish purposes: a video is replayable, while a teacher can respond to a learner's particular mistake. A balanced answer can still state a preference for one situation. If challenged, explain the boundary of your claim rather than abandoning it automatically. For predictions, name a plausible driver and a limitation; do not present an invented future as certain.

Common mistakes and self-check
Avoid writing a complete speech during preparation, exhausting the topic after twenty seconds, drifting away from the card, or using only personal anecdotes in abstract discussion. A. What should preparation notes contain? B. Does one person learning easily prove all adults learn easily? C. How should a prediction be framed?
Answers: A: brief content prompts and a logical route. B: no; use it as an illustration with appropriate limits. C: explain a plausible reason and signal uncertainty. Record a long turn and two discussion answers, then check relevance, sequence, intelligibility and whether every main claim has a reason.` }],
    questions: [
        { question: 'A card asks for a memorable place, when you visited, what you did there and why it mattered. Give a compact preparation plan.', answer: 'One possible plan: “local science museum; last winter; sister; optics exhibit—mirror experiment—asked guide; understood classroom physics.” These prompts cover the location, time, activities and significance without writing a full script.' },
        { question: 'Develop a Part 3 comparison between learning from a video and learning from a teacher.', answer: 'A possible answer: “A video is useful when learners need to replay a demonstration, but a teacher can notice and correct an individual mistake. For a familiar procedure I might choose a video; for a new practical task I would prefer feedback from a person.” It compares the same learning purpose and explains the qualification.' },
        { question: 'Improve the unsupported prediction “In ten years, nobody will attend physical classes.”', answer: '“More learners may use online classes because access is becoming more convenient, but physical classes are likely to remain useful for practical work and direct interaction.” The revision gives a plausible reason, marks uncertainty and avoids an unsupported universal claim.' },
        { question: 'You finish the required card points too quickly. What relevant detail can sustain the long turn without changing its topic?', answer: 'Explain one action in more detail, a small difficulty and its resolution, or why the experience mattered. For a learned skill, describe the first attempt and feedback. Add relevant development rather than repeating “It was interesting” or moving to another topic.' },
    ],
    flashcards: [{ front: 'What is the purpose of one-minute Part 2 notes?', back: 'To organise a route through the card’s points with brief prompts, rather than compose a script.' }, { front: 'How should Part 3 differ from a personal long turn?', back: 'Analyse the wider issue with reasons, comparisons and qualification; anecdotes can illustrate but should not replace the analysis.' }, { front: 'What makes a prediction appropriately cautious?', back: 'A plausible supporting reason, uncertainty language, and acknowledgment of relevant limits or exceptions.' }],
});

export const SAT_IELTS_SUBJECTS = [mathematics, readingWriting, listening, reading, writing, speaking];
