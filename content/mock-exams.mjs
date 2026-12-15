import { fullIeltsReadingMock } from './ielts-full-reading.mjs';
import { ieltsReadingMocks } from './mock-ielts.mjs';
import { ieltsReadingExpansion } from './ielts-reading-expansion.mjs';
import { satMathModules } from './sat-math-modules.mjs';
import { satRwModules } from './sat-rw-modules.mjs';
import { yadiMocks } from './yadi-mocks.mjs';
import { alevelMocks } from './alevel-pure-mocks.mjs';

const choice = (id, domain, prompt, options, answer, explanation) => ({ id, domain, prompt, type: 'choice', options, answers: [answer], explanation });
const numeric = (id, domain, prompt, answer, explanation) => ({ id, domain, prompt, type: 'numeric', answers: [String(answer)], explanation });

export const satMathMock = {
  slug: 'sat-math-module-2',
  title: 'SAT Math · Practice module 2',
  qualification: 'Digital SAT', kind: 'math', minutes: 35,
  description: 'A fresh set of 22 original questions across algebra, advanced math, data analysis and geometry.',
  scope: 'One fixed, uncalibrated 22-question math module. This is not a complete adaptive SAT or an official College Board test.',
  instructions: [
    'Choose one answer for multiple-choice questions. For numeric responses, enter an integer, decimal or fraction, such as 3/5. Do not enter units.',
    'You may use a calculator throughout this module. Have your calculator and scratch paper ready before starting.',
    'Timed mode allows 35 minutes. The clock continues while this tab is hidden. Untimed mode uses the same questions without a deadline.',
    'You can return to any question and mark it for review. Answers and explanations appear only after submission or time expiry.',
  ],
  questions: [
    choice('sm2-01', 'Algebra', 'If 4(3x − 2) = 5x + 27, what is the value of x?', ['3', '5', '7', '11'], '5', 'Expand the left side: 12x − 8 = 5x + 27. Subtract 5x and add 8 to get 7x = 35, so x = 5.'),
    numeric('sm2-02', 'Algebra', 'A bicycle rental costs a fixed booking fee of $65 plus $18 per day. If the total charge is $191, for how many days was the bicycle rented?', 7, 'Let d be the number of days. Then 65 + 18d = 191, so 18d = 126 and d = 7.'),
    choice('sm2-03', 'Algebra', 'The system 2x + 3y = 19 and x − y = 2 has one solution. What is x + y?', ['3', '5', '8', '12'], '8', 'The second equation gives x = y + 2. Substitute: 2(y + 2) + 3y = 19, so y = 3 and x = 5. Their sum is 8.'),
    choice('sm2-04', 'Advanced math', 'The function P(t) = 480(0.85)^t models the amount of a substance remaining t hours after an experiment begins. Which statement describes the model?', ['The amount decreases by 15% each hour.', 'The amount decreases by 85% each hour.', 'The amount decreases by 15 units each hour.', 'The amount starts at 85 units.'], 'The amount decreases by 15% each hour.', 'Each hour multiplies the amount by 0.85, retaining 85% and losing 15% of the previous amount. The initial amount P(0) is 480.'),
    numeric('sm2-05', 'Advanced math', 'The equation (x − 5)(x + 3) = 0 has two solutions. What is the sum of the solutions?', 2, 'A product is zero when at least one factor is zero. The solutions are 5 and −3; their sum is 2.'),
    numeric('sm2-06', 'Advanced math', 'For x ≠ 4, g(x) = (x² − 16)/(x − 4). What is g(6)?', 10, 'Factor the numerator as (x − 4)(x + 4). Because x ≠ 4, g(x) = x + 4; thus g(6) = 10. Direct substitution also gives 20/2 = 10.'),
    choice('sm2-07', 'Advanced math', 'What is the minimum value of f(x) = x² − 10x + 13 for real x?', ['−25', '−12', '5', '13'], '−12', 'Complete the square: f(x) = (x − 5)² − 12. A square is nonnegative, and at x = 5 the square is zero. The minimum is −12.'),
    choice('sm2-08', 'Advanced math', 'Which value of x satisfies √(x + 6) = x, where √ denotes the nonnegative square root?', ['−2', '2', '3', '6'], '3', 'Squaring gives x + 6 = x², or (x − 3)(x + 2) = 0. The original equation requires x ≥ 0. Check x = 3: √9 = 3. The candidate −2 is extraneous.'),
    choice('sm2-09', 'Algebra', 'In the xy-plane, line ℓ is perpendicular to y = (2/3)x + 7. What is the slope of line ℓ?', ['−3/2', '−2/3', '2/3', '3/2'], '−3/2', 'The slopes of two perpendicular nonvertical lines have product −1. The negative reciprocal of 2/3 is −3/2.'),
    numeric('sm2-10', 'Problem-solving and data analysis', 'A jacket originally costs $240. The price is reduced by 15%, and then the reduced price is increased by 10%. What is the final price, in dollars?', '224.4', 'A 15% reduction multiplies by 0.85, giving $204. A subsequent 10% increase multiplies $204 by 1.10: 240 × 0.85 × 1.10 = 224.4. The percentage changes use different bases.'),
    numeric('sm2-11', 'Problem-solving and data analysis', 'One class of 18 students has a mean test score of 72. Another class of 12 students has a mean test score of 87 on the same test. What is the mean score for all 30 students?', 78, 'The total scores are 18 × 72 = 1296 and 12 × 87 = 1044. The combined mean is (1296 + 1044)/30 = 2340/30 = 78.'),
    choice('sm2-12', 'Problem-solving and data analysis', 'The data set is 5, 7, 8, 8, 10, 16. If 16 is replaced by 28, which statement is true?', ['The mean increases by 2, and the median is unchanged.', 'The mean and median each increase by 2.', 'The mean increases by 12, and the median is unchanged.', 'The median increases by 2, and the mean is unchanged.'], 'The mean increases by 2, and the median is unchanged.', 'The total increases by 28 − 16 = 12 across six values, so the mean increases by 12/6 = 2. The middle two values remain 8 and 8, so the median remains 8.'),
    numeric('sm2-13', 'Problem-solving and data analysis', 'A survey includes 60 women and 60 men. Of these, 36 women and 30 men cycle to work. If one of the people who cycle to work is selected at random, what is the probability that the person is a woman? Enter a fraction or a decimal to at least four decimal places.', '6/11', 'Restrict the sample space to cyclists: 36 + 30 = 66 people. Of them, 36 are women, so the probability is 36/66 = 6/11, approximately 0.54545.'),
    choice('sm2-14', 'Algebra', 'A tank initially contains water. For 0 ≤ t ≤ 20, the amount of water W(t), in liters, is modeled by W(t) = 93 − 4.5t, where t is the number of minutes since draining began. What does 93 represent?', ['The amount of water, in liters, when draining began.', 'The number of liters drained each minute.', 'The number of minutes required to empty the tank.', 'The amount of water, in liters, after one minute.'], 'The amount of water, in liters, when draining began.', 'At the start, t = 0, and W(0) = 93. The coefficient −4.5 describes a decrease of 4.5 liters each minute, not the initial amount.'),
    numeric('sm2-15', 'Geometry and trigonometry', 'A circle has area 81π square centimeters. What is its diameter, in centimeters?', 18, 'Using A = πr² gives r² = 81. The radius is 9 centimeters, and the diameter is 2r = 18 centimeters.'),
    numeric('sm2-16', 'Geometry and trigonometry', 'In a right triangle, the two legs have lengths 9 and 12. Angle A is opposite the leg of length 9. What is sin A?', '3/5', 'The hypotenuse is √(9² + 12²) = √225 = 15. Therefore sin A = opposite/hypotenuse = 9/15 = 3/5 = 0.6.'),
    choice('sm2-17', 'Geometry and trigonometry', 'A right circular cone has radius 3 and height 8. Its volume is V = (1/3)πr²h. What is its volume?', ['8π', '24π', '72π', '96π'], '24π', 'Substitute r = 3 and h = 8: V = (1/3) × π × 9 × 8 = 24π cubic units.'),
    numeric('sm2-18', 'Geometry and trigonometry', 'Two triangles are similar. A side of length 6 in the smaller triangle corresponds to a side of length 15 in the larger triangle. If the smaller triangle has area 24, what is the area of the larger triangle?', 150, 'The linear scale factor is 15/6 = 2.5. Areas scale by the square of the linear factor, so the larger area is 24 × 2.5² = 24 × 6.25 = 150.'),
    choice('sm2-19', 'Advanced math', 'For a positive constant k, the equation x² + kx + 25 = 0 has exactly one distinct real solution. What is k?', ['5', '10', '25', '50'], '10', 'A quadratic has one distinct real solution when its discriminant is zero. Thus k² − 4(1)(25) = 0, so k = ±10. Since k is positive, k = 10.'),
    numeric('sm2-20', 'Advanced math', 'If 3/(x − 2) = 2/(x + 1), with x ≠ 2 and x ≠ −1, what is x?', -7, 'Cross-multiply to get 3(x + 1) = 2(x − 2). Then 3x + 3 = 2x − 4, so x = −7. This value is allowed; both original sides equal −1/3.'),
    choice('sm2-21', 'Advanced math', 'A population follows N(t) = a·b^t, where a and b are positive constants and t is in years. If N(0) = 250 and N(2) = 360, what is N(3)?', ['396', '410', '432', '540'], '432', 'N(0) gives a = 250. Then b² = 360/250 = 1.44, so the positive value of b is 1.2. Therefore N(3) = 360 × 1.2 = 432.'),
    numeric('sm2-22', 'Advanced math', 'In the xy-plane, the line y = 2x − 1 intersects the parabola y = x² − 4x + 7 at two points. What is the sum of the x-coordinates of those points?', 6, 'Equate the expressions for y: x² − 4x + 7 = 2x − 1. This gives x² − 6x + 8 = 0, or (x − 2)(x − 4) = 0. The x-coordinates are 2 and 4, whose sum is 6.'),
  ],
};

export const mockExams = [satMathMock, ...satMathModules, ...satRwModules, ...ieltsReadingMocks, fullIeltsReadingMock, ...ieltsReadingExpansion, ...yadiMocks, ...alevelMocks];
export const findMockExam = slug => mockExams.find(exam => exam.slug === slug);
