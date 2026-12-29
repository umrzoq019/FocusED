// Original FocusED digital-SAT-style Math practice, module 7.
// Independently authored teaching questions; not College Board items and not a calibrated form.
const choice = (id, domain, prompt, options, answer, explanation) => ({ id, domain, prompt, type: 'choice', options, answers: [answer], explanation });
const numeric = (id, domain, prompt, answer, explanation) => ({ id, domain, prompt, type: 'numeric', answers: [String(answer)], explanation });
const A = 'Algebra', M = 'Advanced math', D = 'Problem-solving and data analysis', G = 'Geometry and trigonometry';

export const satMathModule7 = {
  slug: 'sat-math-module-7',
  title: 'SAT Math · Practice module 7',
  qualification: 'Digital SAT', kind: 'math', minutes: 35,
  description: 'A seventh set of 22 original questions covering linear equations and systems, inequalities, quadratics, exponential models, radical equations, percentages, probability, circles and right-triangle trigonometry.',
  scope: 'One fixed, uncalibrated 22-question math module. This is not a complete adaptive SAT or an official College Board test.',
  instructions: [
    'Choose one answer for multiple-choice questions. For numeric responses, enter an integer, decimal or fraction, such as 3/5. Do not enter units.',
    'You may use a calculator throughout this module. Have your calculator and scratch paper ready before starting.',
    'Timed mode allows 35 minutes. The clock continues while this tab is hidden. Untimed mode uses the same questions without a deadline.',
    'You can return to any question and mark it for review. Answers and explanations appear only after submission or time expiry.',
  ],
  questions: [
    // Algebra (7)
    choice('sm7-01', A, 'If 3x + 11 = 5x − 9, what is the value of x?', ['4', '10', '20', '−10'], '10', 'Subtract 3x from both sides and add 9: 20 = 2x, so x = 10. Reporting 20 forgets the final division by 2; −10 comes from a sign slip when moving the 9.'),
    numeric('sm7-02', A, 'A gym charges a $30 joining fee and $22 for each month of membership. After how many months will a member have paid a total of $272?', 11, 'Total paid is 30 + 22m. Setting 30 + 22m = 272 gives 22m = 242, so m = 11. Check: 30 + 22 × 11 = 30 + 242 = 272.'),
    choice('sm7-03', A, 'A line in the xy-plane passes through the points (1, 4) and (5, 12). Which equation represents this line?', ['y = 2x + 2', 'y = 2x + 4', 'y = 8x − 4', 'y = 0.5x + 3.5'], 'y = 2x + 2', 'The slope is (12 − 4)/(5 − 1) = 8/4 = 2. Substitute (1, 4): 4 = 2(1) + b, so b = 2. Check with (5, 12): 2(5) + 2 = 12. The choice y = 0.5x + 3.5 uses the reciprocal of the slope.'),
    numeric('sm7-04', A, '3x + 2y = 24\nx + 2y = 12\nIf (x, y) is the solution to the system of equations above, what is the value of x?', 6, 'Subtract the second equation from the first: (3x − x) + (2y − 2y) = 24 − 12, so 2x = 12 and x = 6. Then 6 + 2y = 12 gives y = 3, and 3(6) + 2(3) = 24 confirms it.'),
    choice('sm7-05', A, 'A delivery van can carry at most 1,200 kilograms. The driver weighs 80 kilograms, and each box weighs 35 kilograms. What is the greatest number of boxes the van can carry with the driver on board?', ['31', '32', '33', '34'], '32', 'The condition is 80 + 35b ≤ 1,200, so 35b ≤ 1,120 and b ≤ 32. With 32 boxes the load is exactly 80 + 1,120 = 1,200 kilograms; a 33rd box would exceed the limit.'),
    numeric('sm7-06', A, '4x − 6y = 10\n2x + ky = 5\nIn the system of equations above, k is a constant. For what value of k does the system have infinitely many solutions?', -3, 'Infinitely many solutions means the equations describe the same line. Multiplying the second equation by 2 gives 4x + 2ky = 10, which matches the first when 2k = −6, so k = −3.'),
    choice('sm7-07', A, 'For a linear function f, f(2) = 7 and f(6) = 19. What is the value of f(10)?', ['27', '31', '35', '43'], '31', 'The slope is (19 − 7)/(6 − 2) = 3, so f increases by 3 for each unit of x. From x = 2 to x = 10 is 8 units, so f(10) = 7 + 3 × 8 = 31.'),
    // Advanced math (7)
    choice('sm7-08', M, 'Which expression is equivalent to (x + 5)² − 3x?', ['x² + 7x + 25', 'x² + 2x + 25', 'x² − 3x + 25', 'x² + 7x + 10'], 'x² + 7x + 25', 'Expand (x + 5)² = x² + 10x + 25, then subtract 3x: x² + 7x + 25. Writing (x + 5)² as x² + 25 and forgetting the middle term 10x gives x² − 3x + 25.'),
    numeric('sm7-09', M, 'What is the greater of the two solutions to the equation x² − 8x + 12 = 0?', 6, 'Factor: x² − 8x + 12 = (x − 2)(x − 6), so x = 2 or x = 6. The greater solution is 6.'),
    choice('sm7-10', M, 'The function f is defined by f(x) = 2^x + 3. What is the value of f(4)?', ['11', '16', '19', '35'], '19', 'f(4) = 2⁴ + 3 = 16 + 3 = 19. Computing 2 × 4 + 3 = 11 treats the exponent as multiplication, and 16 forgets to add 3.'),
    choice('sm7-11', M, 'A culture starts with 500 bacteria, and the number of bacteria triples every 4 hours. Which function gives the number of bacteria, P(t), after t hours?', ['P(t) = 500(3)^(t/4)', 'P(t) = 500(3)^(4t)', 'P(t) = 500(4)^(t/3)', 'P(t) = 500 + 3(t/4)'], 'P(t) = 500(3)^(t/4)', 'Tripling means a growth factor of 3, and it happens once every 4 hours, so the number of triplings after t hours is t/4. Check: P(4) = 500 × 3 = 1,500 and P(8) = 500 × 9 = 4,500. The last choice is linear, not exponential.'),
    numeric('sm7-12', M, 'The function g is defined by g(x) = x² − 4x. If g(a) = 21 and a > 0, what is the value of a?', 7, 'Solve a² − 4a = 21, or a² − 4a − 21 = 0, which factors as (a − 7)(a + 3) = 0. So a = 7 or a = −3, and since a > 0, a = 7. Check: 49 − 28 = 21.'),
    choice('sm7-13', M, 'What is the minimum value of the function y = x² + 6x + 4?', ['−5', '−3', '4', '13'], '−5', 'Complete the square: x² + 6x + 4 = (x + 3)² − 9 + 4 = (x + 3)² − 5. The square is never negative, so the minimum is −5, reached at x = −3. The choice −3 is the x-coordinate of the vertex, not the minimum value.'),
    numeric('sm7-14', M, 'What is the solution to the equation √(2x + 10) = x + 1?', 3, 'Square both sides: 2x + 10 = x² + 2x + 1, so x² = 9 and x = 3 or x = −3. Check both: x = 3 gives √16 = 4 = 3 + 1, which works; x = −3 gives √4 = 2 but −3 + 1 = −2, so it is extraneous. The only solution is 3.'),
    // Problem-solving and data analysis (4)
    choice('sm7-15', D, 'After a 25% discount, a jacket costs $120. What was the original price of the jacket, in dollars?', ['90', '145', '150', '160'], '160', 'After a 25% discount the customer pays 75% of the original price, so 0.75p = 120 and p = 160. Adding 25% of $120 to $120 gives $150, which is the most common mistake; $90 takes 25% off $120 again.'),
    numeric('sm7-16', D, 'In a class of 30 students, 18 play a sport. Of the students who play a sport, 12 also play a musical instrument. Of the students who do not play a sport, 3 play a musical instrument. If one of the students who plays an instrument is chosen at random, what is the probability that the student also plays a sport?', '4/5', 'Only students who play an instrument count: 12 + 3 = 15. Of these, 12 play a sport, so the probability is 12/15 = 4/5. Dividing by all 30 students (12/30) answers a different question.'),
    choice('sm7-17', D, 'What is the median of the data set 4, 9, 2, 7, 12, 9, 5?', ['5', '6.86', '7', '9'], '7', 'Order the values: 2, 4, 5, 7, 9, 9, 12. With seven values the median is the fourth, 7. The mean is 48/7 ≈ 6.86, and 9 is the mode.'),
    numeric('sm7-18', D, 'A train travels 150 kilometers in 2.5 hours. At the same average speed, how many kilometers will it travel in 4 hours?', 240, 'The speed is 150 ÷ 2.5 = 60 kilometers per hour, so in 4 hours the train travels 60 × 4 = 240 kilometers.'),
    // Geometry and trigonometry (4)
    choice('sm7-19', G, 'The equation of a circle in the xy-plane is x² + y² + 4x − 12y = 60. What is the center of the circle?', ['(−2, 6)', '(2, −6)', '(−4, 12)', '(2, 6)'], '(−2, 6)', 'Group the x-terms and y-terms and complete the square: (x² + 4x + 4) + (y² − 12y + 36) = 60 + 4 + 36, so (x + 2)² + (y − 6)² = 100. In the form (x − h)² + (y − k)² = r², the center (h, k) is (−2, 6) and the radius is 10.'),
    numeric('sm7-20', G, 'The equation x² + y² − 6x + 8y = 11 defines a circle in the xy-plane. What is the radius of the circle?', 6, 'Complete the square in x and in y: (x² − 6x + 9) + (y² + 8y + 16) = 11 + 9 + 16, so (x − 3)² + (y + 4)² = 36. The radius is √36 = 6. Forgetting to add 9 and 16 to the right side gives √11.'),
    choice('sm7-21', G, 'The measures of the three angles of a triangle are in the ratio 2:3:4. What is the measure, in degrees, of the largest angle?', ['40', '60', '80', '90'], '80', 'The parts add to 2 + 3 + 4 = 9, and the angles add to 180°, so one part is 20°. The largest angle is 4 × 20° = 80°.'),
    numeric('sm7-22', G, 'In right triangle PQR, the hypotenuse PR has length 15, and sin P = 3/5. What is the length of side QR, which is opposite angle P?', 9, 'Sine is opposite over hypotenuse, so QR/15 = 3/5 and QR = 15 × 3/5 = 9. The remaining leg is 12, giving the familiar 9-12-15 triangle.'),
  ],
};
