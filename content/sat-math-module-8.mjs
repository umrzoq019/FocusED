// Original FocusED digital-SAT-style Math practice, module 8.
// Independently authored teaching questions; not College Board items and not a calibrated form.
const choice = (id, domain, prompt, options, answer, explanation) => ({ id, domain, prompt, type: 'choice', options, answers: [answer], explanation });
const numeric = (id, domain, prompt, answer, explanation) => ({ id, domain, prompt, type: 'numeric', answers: [String(answer)], explanation });
const A = 'Algebra', M = 'Advanced math', D = 'Problem-solving and data analysis', G = 'Geometry and trigonometry';

export const satMathModule8 = {
  slug: 'sat-math-module-8',
  title: 'SAT Math · Practice module 8',
  qualification: 'Digital SAT', kind: 'math', minutes: 35,
  description: 'An eighth set of 22 original questions covering linear equations, slope, systems and inequalities, factoring, exponential decay, exponents, percentages, sampling, angles, spheres and trigonometric ratios.',
  scope: 'One fixed, uncalibrated 22-question math module. This is not a complete adaptive SAT or an official College Board test.',
  instructions: [
    'Choose one answer for multiple-choice questions. For numeric responses, enter an integer, decimal or fraction, such as 3/5. Do not enter units.',
    'You may use a calculator throughout this module. Have your calculator and scratch paper ready before starting.',
    'Timed mode allows 35 minutes. The clock continues while this tab is hidden. Untimed mode uses the same questions without a deadline.',
    'You can return to any question and mark it for review. Answers and explanations appear only after submission or time expiry.',
  ],
  questions: [
    // Algebra (7)
    choice('sm8-01', A, 'If 7 − 2x = 3x − 18, what is the value of x?', ['−5', '2.2', '5', '25'], '5', 'Add 2x and 18 to both sides: 25 = 5x, so x = 5. Check: 7 − 10 = −3 and 15 − 18 = −3. The choice 2.2 comes from 11 = 5x, which treats −18 as +18 on the left side.'),
    numeric('sm8-02', A, 'A phone plan costs $18 per month plus $0.05 for each text message sent. One month, the bill was $23.40. How many text messages were sent that month?', 108, 'The bill is 18 + 0.05t. Setting 18 + 0.05t = 23.40 gives 0.05t = 5.40, so t = 5.40 ÷ 0.05 = 108.'),
    choice('sm8-03', A, 'What is the slope of the line with equation 4x − 2y = 10 in the xy-plane?', ['−2', '2', '4', '5'], '2', 'Solve for y: −2y = −4x + 10, so y = 2x − 5. The slope is the coefficient of x, 2. Reading the slope as 4 or −2 without solving for y is the common mistake; −5 is the y-intercept.'),
    numeric('sm8-04', A, '5x − y = 13\n2x + y = 15\nIf (x, y) is the solution to the system of equations above, what is the value of xy?', 28, 'Add the equations to eliminate y: 7x = 28, so x = 4. Then 2(4) + y = 15 gives y = 7, and xy = 4 × 7 = 28. Check: 5(4) − 7 = 13.'),
    choice('sm8-05', A, 'Which of the following values of x satisfies the inequality 3x − 4 > 2x + 5?', ['7', '8', '9', '10'], '10', 'Subtract 2x and add 4: x > 9. Of the choices, only 10 is greater than 9. The choice 9 makes both sides equal (23 = 23), so it does not satisfy a strict inequality.'),
    numeric('sm8-06', A, 'In the xy-plane, the line y = mx + 6 passes through the point (4, 0). What is the value of m?', -1.5, 'Substitute x = 4 and y = 0: 0 = 4m + 6, so m = −6/4 = −1.5. A negative slope makes sense: the line falls from the y-intercept 6 to the x-intercept 4.'),
    choice('sm8-07', A, 'A taxi charges $3.50 to start a trip plus $1.75 for each kilometer traveled. Which equation gives the cost C, in dollars, of a trip of d kilometers?', ['C = 3.50d + 1.75', 'C = 1.75d + 3.50', 'C = 5.25d', 'C = 1.75(d + 3.50)'], 'C = 1.75d + 3.50', 'The per-kilometer rate multiplies d and the fixed charge is added once: C = 1.75d + 3.50. Swapping the two numbers gives the first choice, and C = 5.25d charges the starting fee on every kilometer.'),
    // Advanced math (7)
    choice('sm8-08', M, 'Which expression is equivalent to x² − 49?', ['(x − 7)²', '(x − 7)(x + 7)', '(x + 7)²', '(x − 49)(x + 1)'], '(x − 7)(x + 7)', 'x² − 49 is a difference of squares, a² − b² = (a − b)(a + b) with a = x and b = 7. The squared choices each expand to include a ±14x middle term, which x² − 49 does not have.'),
    numeric('sm8-09', M, 'The function f is defined by f(x) = 3x² − 2x + 1. What is the value of f(−2)?', 17, 'f(−2) = 3(−2)² − 2(−2) + 1 = 3(4) + 4 + 1 = 17. Squaring before multiplying by 3 matters: 3(−2)² is 12, not 36, and −2(−2) is +4.'),
    choice('sm8-10', M, 'A car is worth $24,000 when new, and its value decreases by 15% each year. Which function gives the car’s value V, in dollars, t years after it was new?', ['V = 24,000(0.15)^t', 'V = 24,000(1.15)^t', 'V = 24,000(0.85)^t', 'V = 24,000 − 0.15t'], 'V = 24,000(0.85)^t', 'Losing 15% each year leaves 85% of the previous value, so the yearly factor is 0.85. The factor 0.15 would keep only 15% each year, 1.15 is growth, and the last choice is linear and subtracts only 0.15 dollars a year.'),
    numeric('sm8-11', M, 'For a constant c, the expression x² + 10x + c can be written as (x + k)² for some constant k. What is the value of c?', 25, 'Expanding (x + k)² gives x² + 2kx + k². Matching 2k = 10 gives k = 5, so c = k² = 25.'),
    choice('sm8-12', M, 'For x ≠ 0, which expression is equivalent to (12x⁴ − 8x³)/(4x²)?', ['3x² − 2x', '3x² − 2', '8x² − 4x', '3x⁶ − 2x⁵'], '3x² − 2x', 'Divide each term in the numerator by 4x²: 12x⁴/(4x²) = 3x² and 8x³/(4x²) = 2x. Subtracting gives 3x² − 2x. Dividing only the coefficients or only one term are common errors.'),
    numeric('sm8-13', M, 'The function h is defined by h(x) = −(x − 4)² + 9. What is the greater of the two x-intercepts of the graph of y = h(x)?', 7, 'Set h(x) = 0: (x − 4)² = 9, so x − 4 = 3 or x − 4 = −3, giving x = 7 or x = 1. The greater x-intercept is 7.'),
    choice('sm8-14', M, 'For x > 0, which expression is equivalent to (x⁵ · x³) / x²?', ['x⁶', 'x⁴', 'x^(15/2)', 'x^13'], 'x⁶', 'Multiplying powers adds exponents, x⁵ · x³ = x⁸, and dividing subtracts them, x⁸ / x² = x⁶. Multiplying the exponents (5 × 3 = 15) is the usual error behind the other choices.'),
    // Problem-solving and data analysis (4)
    choice('sm8-15', D, '40 is what percent of 160?', ['4', '25', '40', '400'], '25', '40/160 = 0.25, which is 25%. The choice 400 divides 160 by 40 and converts that to a percent.'),
    numeric('sm8-16', D, 'A recipe uses 3 cups of flour to make 24 cookies. At this rate, how many cups of flour are needed to make 40 cookies?', 5, 'Each cookie uses 3/24 = 1/8 cup of flour, so 40 cookies need 40 × 1/8 = 5 cups. Equivalently, 3/24 = x/40 gives x = 5.'),
    choice('sm8-17', D, 'A school has 1,500 students. In a survey of 200 students selected at random from the school, 64 said they bike to school. Based on the survey, which is the best estimate of the number of students at the school who bike to school?', ['64', '320', '480', '936'], '480', 'The sample proportion is 64/200 = 0.32. Applying it to all 1,500 students gives 0.32 × 1,500 = 480. The sample count 64 describes only the students surveyed.'),
    numeric('sm8-18', D, 'The mean of five test scores is 82. Four of the scores are 78, 85, 90 and 74. What is the fifth score?', 83, 'The five scores total 5 × 82 = 410. The four known scores total 78 + 85 + 90 + 74 = 327, so the fifth is 410 − 327 = 83.'),
    // Geometry and trigonometry (4)
    choice('sm8-19', G, 'A rectangle has an area of 84 square units and a length of 12 units. What is its perimeter, in units?', ['19', '38', '42', '96'], '38', 'The width is 84 ÷ 12 = 7, so the perimeter is 2(12 + 7) = 38. Adding the length and width once gives 19, which is only half the perimeter.'),
    numeric('sm8-20', G, 'Two parallel lines are cut by a transversal. One angle formed has measure (3x + 10)°, and its corresponding angle has measure (5x − 30)°. What is the value of x?', 20, 'Corresponding angles formed by parallel lines are equal, so 3x + 10 = 5x − 30. Then 40 = 2x and x = 20. Both angles measure 70°.'),
    choice('sm8-21', G, 'A sphere has a radius of 3 centimeters. What is the volume of the sphere, in cubic centimeters?', ['12π', '27π', '36π', '108π'], '36π', 'The volume of a sphere is (4/3)πr³ = (4/3)π(27) = 36π. Leaving out the 4/3 gives 27π, and 108π multiplies by 4 without dividing by 3.'),
    numeric('sm8-22', G, 'In a right triangle, one acute angle θ has cos θ = 5/13. What is the value of tan θ?', '12/5', 'With adjacent side 5 and hypotenuse 13, the opposite side is √(13² − 5²) = √144 = 12. So tan θ = opposite/adjacent = 12/5.'),
  ],
};
