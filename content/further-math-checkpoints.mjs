// Original FocusED practice, mapped to the existing Cambridge 9231 topics.
// These questions are not Cambridge past-paper questions.
const check = (question, options, correctIndex, explanation) => ({ type: 'mcq', question, options, correctIndex, explanation });
const ORIGINAL_CHECKPOINTS = {
  'fp1-polynomial-roots': [check('The roots of x³ − 5x² + 6x − 2 = 0 are a, b and c. What is a² + b² + c²?', ['13', '19', '25', '37'], 0, 'The root sum is 5 and the pairwise-product sum is 6. Therefore a²+b²+c² = 5² − 2(6) = 13.')],
  'fp1-rational-graphs': [check('What is the range of y = x + 1/x for x > 0?', ['y ≥ 2', 'y > 0', 'y ≤ −2 or y ≥ 2', 'all real y'], 0, 'The positive branch has its minimum at x=1, where y=2. The negative branch is excluded by x>0.')],
  'fp1-summation': [check('What is the finite sum Σ from r=1 to n of 1/[r(r+1)]?', ['1 − 1/(n+1)', '1/(n+1)', '1 − 1/n', 'n/(n+2)'], 0, 'Write each term as 1/r − 1/(r+1). Every interior term cancels, leaving 1 − 1/(n+1).')],
  'fp1-matrices': [check('A column vector v is first transformed by S and then by R. Which product represents the result?', ['RSv', 'SRv', 'vRS', 'R+Sv'], 0, 'The matrix nearest the column acts first: S sends v to Sv, and R then sends it to R(Sv).')],
  'fp1-polar': [check('What is the area of the full circle r=2 described for 0 ≤ θ ≤ 2π?', ['4π', '2π', '8π', 'π'], 0, 'The polar-area formula is ½ ∫ r² dθ. Here it is ½ × 4 × 2π = 4π.')],
  'fp1-vectors': [check('Which vector is perpendicular to both (1,0,0) and (0,1,0)?', ['(0,0,1)', '(1,1,0)', '(1,0,0)', '(0,1,1)'], 0, 'A vector perpendicular to both has dot product zero with each. Their cross product is (0,0,1).')],
  'fp1-induction': [check('After proving P(1), what is the next essential part of an induction proof?', ['Assume P(k) for an arbitrary permitted k and prove P(k+1)', 'Verify P(2) and P(3)', 'Assume P(k+1) is true', 'Verify the result with a calculator for many integers'], 0, 'The inductive implication links every case to the next. The base case and this implication together establish the result for all integers in the stated range.')],
  'fp2-hyperbolic': [check('Which identity holds for every real x?', ['cosh²x − sinh²x = 1', 'cosh²x + sinh²x = 1', 'cosh x = sinh x', 'cosh x − sinh x = 1'], 0, 'Use cosh x=(eˣ+e⁻ˣ)/2 and sinh x=(eˣ−e⁻ˣ)/2. The difference of their squares is 1.')],
  'fp2-eigenvalues': [check('If Av = 3v for a nonzero vector v, what is A²v?', ['9v', '6v', '3v', 'v'], 0, 'Apply A again: A²v=A(3v)=3Av=9v. The nonzero condition is required for an eigenvector.')],
  'fp2-differentiation': [check('What is the coefficient of x² in the Maclaurin series of eˣ?', ['1/2', '1', '2', '0'], 0, 'The coefficient is f″(0)/2!. Since every derivative of eˣ equals 1 at zero, it is 1/2.')],
  'fp2-integration': [check('Which integral gives the length of y=f(x) from x=a to x=b?', ['∫ₐᵇ √(1 + [f′(x)]²) dx', '∫ₐᵇ f(x) dx', '∫ₐᵇ [f′(x)]² dx', 'π∫ₐᵇ [f(x)]² dx'], 0, 'For a small segment, ds²=dx²+dy². Thus ds=√(1+(dy/dx)²) dx and integrating gives arc length.')],
  'fp2-complex': [check('How many distinct complex solutions does z⁴=1 have?', ['4', '2', '1', '8'], 0, 'Their arguments are 2πk/4 for k=0,1,2,3. These four equally spaced points are distinct before the arguments repeat.')],
  'fp2-differential-equations': [check('For y′ + 2y = eˣ, which integrating factor is appropriate?', ['e²ˣ', 'eˣ', '2eˣ', 'e⁻²ˣ'], 0, 'For y′+P(x)y=Q(x), use exp(∫P(x)dx). With P=2, multiplying by e²ˣ makes the left side the derivative of e²ˣy.')],
  'mechanics-projectiles': [check('Ignoring air resistance, a projectile has initial horizontal speed 6 m/s. What is its horizontal speed after 2 seconds?', ['6 m/s', '0 m/s', '3 m/s', '25.6 m/s'], 0, 'Gravity acts vertically in this model, so horizontal acceleration is zero and horizontal velocity remains 6 m/s.')],
  'mechanics-equilibrium': [check('A 10 N force acts perpendicular to a 0.4 m lever arm. What is its moment about the pivot?', ['4 N m', '25 N m', '10.4 N m', '0.04 N m'], 0, 'Moment is force multiplied by perpendicular distance from the pivot: 10 × 0.4 = 4 N m. Direction must also be stated when balancing moments.')],
  'mechanics-circular': [check('A 2 kg particle moves at 3 m/s in a horizontal circle of radius 3 m. What is the inward resultant force?', ['6 N', '2 N', '18 N', '9 N'], 0, 'The required inward resultant is mv²/r = 2 × 3² / 3 = 6 N. This is a resultant, not an extra independent force.')],
  'mechanics-elasticity': [check('A spring of natural length 2 m and modulus 12 N is extended by 0.5 m. What is its tension under Hooke’s law?', ['3 N', '6 N', '12 N', '24 N'], 0, 'Tension is λx/l = 12 × 0.5 / 2 = 3 N. Use extension from natural length, not the total length.')],
  'mechanics-variable-force': [check('When velocity v is expressed as a function of position x, how can acceleration be written?', ['v dv/dx', 'dv/dx', 'x dv/dx', 'v dx/dt²'], 0, 'By the chain rule, dv/dt=(dv/dx)(dx/dt)=v dv/dx. This is useful when the force is given in terms of position.')],
  'mechanics-momentum': [check('Two bodies collide in an isolated system. Which quantity is conserved through the collision?', ['Total linear momentum', 'Total kinetic energy in every collision', 'Velocity of each body', 'Coefficient of restitution of each body'], 0, 'With negligible external impulse, total momentum before equals total momentum after. Kinetic energy is generally lost in an inelastic collision.')],
  'statistics-continuous': [check('A continuous random variable has density f(x)=1/2 for 0<x<2. What is P(X<1)?', ['1/2', '1', '0', '1/4'], 0, 'Integrate the density from 0 to 1: ∫₀¹ 1/2 dx=1/2. For a continuous variable, including the endpoint does not change the probability.')],
  'statistics-inference': [check('Measurements are taken from the same people before and after a course. What is the natural quantity for a paired t-test?', ['Each person’s before–after difference', 'All before and after measurements treated as independent', 'The larger measurement from each pair', 'Only the overall sample size'], 0, 'Pairing is preserved by forming one difference per person. The test concerns the population mean difference, subject to its assumptions.')],
  'statistics-chi-square': [check('For a 3 × 4 contingency table with no fitted constraints beyond row and column totals, how many degrees of freedom are used for a chi-squared independence test?', ['6', '12', '7', '11'], 0, 'For independence, degrees of freedom are (rows−1)(columns−1) = (3−1)(4−1) = 6, assuming the usual test conditions hold.')],
  'statistics-nonparametric': [check('Which paired test uses only the signs of nonzero differences, ignoring their magnitudes?', ['Sign test', 'Paired t-test', 'Chi-squared independence test', 'Pearson correlation test'], 0, 'The sign test counts positive and negative nonzero paired differences. Its null distribution depends on the stated hypothesis and assumptions.')],
  'statistics-pgf': [check('For G(t)=1/4 + t/2 + t²/4, what is E(X)?', ['1', '1/2', '3/4', '2'], 0, 'The PGF coefficients give P(X=0)=1/4, P(X=1)=1/2 and P(X=2)=1/4. The mean is 0(1/4)+1(1/2)+2(1/4)=1, equivalently G′(1).')],
};

// Rotate the answer position across lessons rather than teaching a predictable
// answer pattern. The explanation remains attached to the same correct answer.
export const FURTHER_MATH_CHECKPOINTS = Object.fromEntries(Object.entries(ORIGINAL_CHECKPOINTS).map(([key, activities], unitIndex) => [key, activities.map(activity => {
  const shift = unitIndex % activity.options.length;
  return { ...activity, options: [...activity.options.slice(shift), ...activity.options.slice(0, shift)], correctIndex: (activity.correctIndex - shift + activity.options.length) % activity.options.length };
})]));

export function checkpointBody(unitKey) {
  const activities = FURTHER_MATH_CHECKPOINTS[unitKey];
  if (!activities) throw new Error(`No checkpoint for ${unitKey}`);
  return '# Interactive checkpoint\n\nChoose an answer, then check the explanation. Revisit the worked lesson if you are unsure.\n\n' + activities.map(activity => '```activity\n' + JSON.stringify(activity) + '\n```').join('\n\n');
}
