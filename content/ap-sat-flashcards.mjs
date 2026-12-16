// AP Physics 1, AP Computer Science A, AP Statistics and the Digital SAT: six more recall flashcards
// per unit. Each unit had three cards; these add the core equations, rules and strategies.
const pack = (subject, idPrefix, title, unitPrefix, units) => ({
    subjectId: `focused-international-v1-subject-${subject}`,
    idPrefix,
    cardsOnly: true,
    summary: `${title} had three flashcards per unit. Add six recall cards per unit covering core rules, equations and strategies.`,
    units: units.map(([slug, ord, name, cards]) => ({ id: `focused-international-v1-unit-${unitPrefix}-${slug}`, ord, slug, name, questions: [], cards })),
});

export const AP_PHYSICS_1_FLASHCARDS_PACK = pack('physics-1', 'focused-apphys1-cards', 'AP Physics 1', 'physics-1', [
    ['kinematics', 1, '1. Kinematics', [
        ['Constant-acceleration equations', 'v = v₀ + at; x = x₀ + v₀t + ½at²; v² = v₀² + 2a(x − x₀).'],
        ['Slope of a position–time graph', 'Velocity.'],
        ['Slope of a velocity–time graph', 'Acceleration.'],
        ['Horizontal launch', 'Horizontal velocity is constant; vertical motion starts from rest with a = −g.'],
        ['Relative velocity', 'Velocity of A relative to B = v_A − v_B (as vectors).'],
        ['Free fall acceleration', 'About 9.8 m/s² downward (10 m/s² is accepted on the AP exam).'],
    ]],
    ['force-translational-dynamics', 2, '2. Force and Translational Dynamics', [
        ['Newton’s second law', 'Net force = ma (the vector sum of all forces).'],
        ['Kinetic friction', 'f_k = μ_k N, opposing the relative sliding.'],
        ['Normal force on an incline with no other perpendicular forces', 'N = mg cos θ.'],
        ['Apparent weight in an elevator accelerating upward', 'N = m(g + a).'],
        ['Universal gravitation', 'F = Gm₁m₂ ÷ r².'],
        ['Free-body diagram rule', 'Draw only forces acting on the chosen object, each from a real interaction.'],
    ]],
    ['work-energy-power', 3, '3. Work, Energy, and Power', [
        ['Work done by a constant force', 'W = Fd cos θ.'],
        ['Kinetic energy', 'K = ½mv².'],
        ['Gravitational potential energy near Earth', 'U = mgh.'],
        ['Power', 'P = W ÷ t = Fv.'],
        ['Hooke’s law', 'F = −kx.'],
        ['Work done by friction', 'Converts mechanical energy into internal (thermal) energy: −f d.'],
    ]],
    ['linear-momentum', 4, '4. Linear Momentum', [
        ['Momentum', 'p = mv (a vector).'],
        ['Impulse from a force–time graph', 'The area under the graph.'],
        ['Perfectly inelastic collision', 'Objects stick together; momentum conserved, kinetic energy is not.'],
        ['Centre-of-mass velocity of an isolated system', 'Constant.'],
        ['Explosion from rest', 'Total momentum stays zero, so the pieces move in opposite directions.'],
        ['Impulse–momentum theorem', 'FΔt = Δp.'],
    ]],
    ['torque-rotational-dynamics', 5, '5. Torque and Rotational Dynamics', [
        ['Rotational form of Newton’s second law', 'Net torque = Iα.'],
        ['Rotational kinematics', 'ω = ω₀ + αt; θ = ω₀t + ½αt²; ω² = ω₀² + 2αθ.'],
        ['Linking linear and angular quantities', 'v = rω; a_t = rα.'],
        ['Moment of inertia and mass distribution', 'Mass farther from the axis gives a larger moment of inertia.'],
        ['Parallel axis theorem', 'I = I_cm + Md².'],
        ['Lever arm', 'The perpendicular distance from the axis to the line of action of the force.'],
    ]],
    ['rotational-energy-momentum', 6, '6. Energy and Momentum of Rotating Systems', [
        ['Angular momentum of a rigid body', 'L = Iω.'],
        ['Angular momentum of a point mass', 'L = mvr (perpendicular distance).'],
        ['Angular impulse', 'Torque × time = change in angular momentum.'],
        ['Skater pulling in arms', 'I decreases, so ω increases to keep L constant.'],
        ['Total kinetic energy of a rolling object', '½mv² + ½Iω².'],
        ['Work done by a torque', 'W = τΔθ.'],
    ]],
    ['oscillations', 7, '7. Oscillations', [
        ['Period and frequency', 'T = 1/f.'],
        ['Energy in a spring–mass oscillator', 'Total E = ½kA², shared between kinetic and elastic energy.'],
        ['Maximum speed in SHM', 'At the equilibrium position.'],
        ['Maximum acceleration in SHM', 'At the maximum displacement (amplitude).'],
        ['Does the pendulum period depend on mass?', 'No; T = 2π√(L/g) for small angles.'],
        ['Position in SHM', 'x = A cos(2πft).'],
    ]],
    ['fluids', 8, '8. Fluids', [
        ['Density', 'ρ = m ÷ V.'],
        ['Pressure', 'P = F ÷ A.'],
        ['Absolute pressure at depth h', 'P = P₀ + ρgh.'],
        ['Archimedes’ principle', 'The buoyant force equals the weight of fluid displaced: F_b = ρ_fluid V g.'],
        ['Bernoulli’s equation', 'P + ½ρv² + ρgy is constant along a streamline.'],
        ['Floating object', 'Buoyant force equals its weight.'],
    ]],
]);

export const AP_CSA_FLASHCARDS_PACK = pack('computer-science-a', 'focused-apcsa-cards', 'AP Computer Science A', 'computer-science-a', [
    ['objects-methods', 1, '1. Using Objects and Methods', [
        ['String comparison in Java', 'Use equals() for content; == compares references.'],
        ['Casting a double to an int', '(int) 7.9 gives 7: the decimal part is truncated.'],
        ['Math.random() range', '0.0 inclusive to 1.0 exclusive.'],
        ['Random integer from a to b inclusive', '(int) (Math.random() * (b − a + 1)) + a.'],
        ['String indexOf when not found', 'Returns −1.'],
        ['Integer.MAX_VALUE + 1', 'Overflows to Integer.MIN_VALUE.'],
    ]],
    ['selection-iteration', 2, '2. Selection and Iteration', [
        ['De Morgan’s laws in Java', '!(a && b) is !a || !b; !(a || b) is !a && !b.'],
        ['Modulus to test even numbers', 'n % 2 == 0.'],
        ['Number of iterations of for (int i = 0; i < n; i++)', 'n.'],
        ['Off-by-one error', 'A loop runs one time too many or too few, often from < versus <=.'],
        ['Nested loop iterations', 'Outer iterations × inner iterations (for fixed bounds).'],
        ['Extracting digits of an integer', 'n % 10 gives the last digit; n / 10 removes it.'],
    ]],
    ['class-creation', 3, '3. Class Creation', [
        ['Encapsulation in Java', 'Instance variables are private; access is through public methods.'],
        ['Accessor and mutator', 'An accessor returns a value without changing state; a mutator changes the object’s state.'],
        ['Method overloading', 'Same method name with different parameter lists.'],
        ['Default value of an uninitialised object reference field', 'null.'],
        ['Passing an object to a method', 'The reference is copied, so the method can change the object’s state.'],
        ['toString method', 'Returns a String representation; called automatically by print.'],
    ]],
    ['data-collections', 4, '4. Data Collections', [
        ['Removing items from an ArrayList while looping forward', 'Decrement the index after remove, or loop backwards, to avoid skipping elements.'],
        ['Enhanced for loop limitation', 'It cannot change which object or value is stored in the array element.'],
        ['2D array rows and columns', 'arr.length is the number of rows; arr[0].length the number of columns.'],
        ['Selection sort', 'Repeatedly find the minimum of the unsorted part and swap it into place.'],
        ['Insertion sort', 'Insert each element into its place in the sorted part to its left.'],
        ['Base case in recursion', 'The condition that returns without a recursive call.'],
    ]],
]);

export const AP_STATISTICS_FLASHCARDS_PACK = pack('statistics', 'focused-apstat-cards', 'AP Statistics', 'statistics', [
    ['one-variable-data-collection', 1, '1. Exploring One-Variable Data and Collecting Data', [
        ['Describing a distribution', 'Shape, centre, spread and unusual features (outliers), in context.'],
        ['1.5 × IQR rule', 'Outliers are below Q1 − 1.5·IQR or above Q3 + 1.5·IQR.'],
        ['z-score', 'z = (x − mean) ÷ standard deviation.'],
        ['Stratified random sample', 'Divide the population into similar groups (strata) and take a random sample from each.'],
        ['Cluster sample', 'Randomly select whole groups and sample everyone in them.'],
        ['Principles of experimental design', 'Comparison, random assignment, control and replication.'],
    ]],
    ['probability-distributions', 2, '2. Probability, Random Variables, and Probability Distributions', [
        ['General addition rule', 'P(A or B) = P(A) + P(B) − P(A and B).'],
        ['Independence check', 'P(A | B) = P(A).'],
        ['Mean and SD of a binomial variable', 'μ = np; σ = √(np(1 − p)).'],
        ['Mean of a geometric variable', '1/p.'],
        ['Variance of a sum of independent random variables', 'Var(X + Y) = Var(X) + Var(Y).'],
        ['Mean and SD of the sampling distribution of p̂', 'Mean p; SD √(p(1 − p)/n).'],
    ]],
    ['categorical-inference', 3, '3. Inference for Categorical Data: Proportions', [
        ['Conditions for a one-proportion z interval', 'Random sample, 10% condition, and at least 10 successes and failures.'],
        ['Confidence interval form', 'Statistic ± critical value × standard error.'],
        ['Interpreting a 95% confidence level', 'About 95% of intervals from repeated samples capture the true parameter.'],
        ['Type I error', 'Rejecting H₀ when it is true; its probability is α.'],
        ['Power of a test', 'The probability of correctly rejecting a false H₀; it increases with sample size.'],
        ['Degrees of freedom for a chi-square goodness-of-fit test', 'Number of categories − 1.'],
    ]],
    ['mean-inference', 4, '4. Inference for Quantitative Data: Means', [
        ['When to use t instead of z for means', 'When the population standard deviation is unknown and estimated by s.'],
        ['Degrees of freedom for a one-sample t procedure', 'n − 1.'],
        ['Normal condition for t procedures', 'Population normal, or n ≥ 30, or no strong skew or outliers in a small sample.'],
        ['Margin of error and sample size', 'A larger sample gives a smaller margin of error (it shrinks with √n).'],
        ['Conclusion for a small p-value (below α)', 'Reject H₀: there is convincing evidence for Hₐ, stated in context.'],
        ['Conclusion for a large p-value (above α)', 'Fail to reject H₀: there is not convincing evidence for Hₐ (this does not prove H₀).'],
    ]],
    ['regression-analysis', 5, '5. Regression Analysis', [
        ['Correlation r', 'Measures the strength and direction of a linear relationship, from −1 to 1.'],
        ['Residual', 'Actual y − predicted ŷ.'],
        ['Residual plot for a good linear model', 'Random scatter with no pattern.'],
        ['Interpreting the slope', 'For each one-unit increase in x, the predicted y changes by b, in context.'],
        ['Extrapolation', 'Predicting outside the range of the data; unreliable.'],
        ['Inference for the slope', 't = (b − 0) ÷ SE_b with n − 2 degrees of freedom.'],
    ]],
]);

export const SAT_MATHS_FLASHCARDS_PACK = pack('sat-mathematics', 'focused-satmath-cards', 'Digital SAT Mathematics', 'sat-mathematics', [
    ['algebra', 1, '1. Algebra: linear models, equations and inequalities', [
        ['Slope from two points', '(y₂ − y₁) ÷ (x₂ − x₁).'],
        ['Parallel and perpendicular slopes', 'Parallel: equal. Perpendicular: negative reciprocals.'],
        ['System with exactly one solution', 'The lines have different slopes.'],
        ['Absolute value equation |x − a| = b', 'x − a = b or x − a = −b (no solution if b < 0).'],
        ['Standard form Ax + By = C: slope', '−A ÷ B.'],
        ['Fastest approach to a system', 'Use elimination when coefficients line up; substitution when one variable is isolated.'],
    ]],
    ['advanced-math', 2, '2. Advanced Math: equivalent forms and nonlinear relationships', [
        ['Sum and product of roots of ax² + bx + c = 0', 'Sum −b/a; product c/a.'],
        ['Discriminant meaning', 'b² − 4ac: positive two real roots, zero one, negative none.'],
        ['Exponential growth model', 'y = a(1 + r)ᵗ, with a the initial value and r the rate.'],
        ['Factored form y = a(x − p)(x − q)', 'x-intercepts p and q; axis of symmetry x = (p + q)/2.'],
        ['Rational exponent', 'x^(m/n) = (ⁿ√x)ᵐ.'],
        ['Function notation f(x + 2)', 'Shifts the graph 2 units left.'],
    ]],
    ['problem-solving-data', 3, '3. Problem-Solving and Data Analysis', [
        ['Percent change', '(new − original) ÷ original × 100%.'],
        ['Mean versus median with an outlier', 'The mean moves toward the outlier; the median barely changes.'],
        ['Margin of error', 'A larger sample gives a smaller margin of error.'],
        ['Unit conversion', 'Multiply by conversion factors arranged so unwanted units cancel.'],
        ['Generalising from a sample', 'Only valid to the population that was randomly sampled.'],
        ['Standard deviation', 'Measures spread; more values far from the mean means a larger SD.'],
    ]],
    ['geometry-trigonometry', 4, '4. Geometry and Trigonometry', [
        ['Special right triangle 30-60-90', 'Sides x, x√3, 2x.'],
        ['Special right triangle 45-45-90', 'Sides x, x, x√2.'],
        ['sin x and cos of its complement', 'sin x° = cos(90 − x)°.'],
        ['Circle equation', '(x − h)² + (y − k)² = r².'],
        ['Converting degrees to radians', 'Multiply by π/180.'],
        ['Sum of interior angles of a polygon', '(n − 2) × 180°.'],
    ]],
]);

export const SAT_READING_WRITING_FLASHCARDS_PACK = pack('sat-reading-writing', 'focused-satrw-cards', 'Digital SAT Reading and Writing', 'sat-reading-writing', [
    ['information-ideas', 1, '1. Information and Ideas: claims, evidence and inference', [
        ['Command of evidence (quantitative)', 'Pick the data point that directly supports the specific claim in the question.'],
        ['Inference questions', 'Choose the conclusion the text most logically supports, without adding outside assumptions.'],
        ['Weakening a claim', 'Look for a finding that contradicts the claim’s key link or prediction.'],
        ['Main idea of a short text', 'What most sentences support; not a detail or a single example.'],
        ['Reading a graph question', 'Check axes, units and the exact groups named before choosing.'],
        ['Strongest support for a hypothesis', 'A result the hypothesis predicts that other explanations would not.'],
    ]],
    ['craft-structure', 2, '2. Craft and Structure: meaning, purpose and connections', [
        ['Words in context', 'Replace the blank with your own word from the context, then match the closest choice.'],
        ['Text structure questions', 'Describe what each part does (claim, example, counterpoint), not just what it says.'],
        ['Cross-text questions', 'Find how author 2 would respond to a specific claim of author 1.'],
        ['Overall purpose', 'Why the author wrote the text, often stated as a verb: to argue, to explain, to challenge.'],
        ['Precise word choice', 'Avoid choices that are too strong or carry the wrong connotation.'],
        ['Tone words', 'Base them on specific words in the text, not on a general impression.'],
    ]],
    ['expression-ideas', 3, '3. Expression of Ideas: synthesis and transitions', [
        ['Contrast transitions', 'However, nevertheless, by contrast, yet.'],
        ['Addition transitions', 'Moreover, furthermore, additionally, similarly.'],
        ['Cause-and-effect transitions', 'Therefore, thus, consequently, as a result.'],
        ['Notes questions', 'Pick the sentence that achieves the stated goal using only the relevant notes.'],
        ['Sequence transitions', 'First, subsequently, finally, meanwhile.'],
        ['Concession transition', 'Admittedly, granted, of course: acknowledges a point before a counterclaim.'],
    ]],
    ['standard-english', 4, '4. Standard English Conventions', [
        ['Semicolon use', 'Joins two independent clauses, or separates items in a list that already contains commas.'],
        ['Colon use', 'Follows an independent clause to introduce a list, an explanation or an example.'],
        ['Possessive its versus it’s', 'Its is possessive; it’s means it is.'],
        ['Non-essential clause punctuation', 'Set off with matching punctuation: two commas, two dashes or two parentheses.'],
        ['Verb tense consistency', 'Keep the tense consistent with the time frame of the surrounding text.'],
        ['Plural possessive', 'Add an apostrophe after the s: the students’ books.'],
    ]],
]);
