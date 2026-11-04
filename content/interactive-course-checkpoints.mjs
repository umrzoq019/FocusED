// Original FocusED checks for existing syllabus units; these are not past papers.
const mcq = (question, options, correctIndex, explanation) => ({ type: 'mcq', question, options, correctIndex, explanation });

export const COURSE_CHECKPOINTS = [
  {
    subject: 'sat-mathematics', examType: 'SAT', unit: 'algebra', title: 'Linear models: interactive checkpoint',
    activities: [
      mcq('A taxi charges a fixed fee of $4 plus $2.50 per kilometre. Which expression gives the total cost C, in dollars, for d kilometres?', ['C = 4d + 2.50', 'C = 2.50d + 4', 'C = 6.50d', 'C = 4 − 2.50d'], 1, 'The fixed fee is the starting value, 4. Each kilometre adds 2.50, so multiply 2.50 by d and add 4.'),
      mcq('A taxi charges a fixed fee of $4 plus $2.50 per kilometre. How many kilometres can be travelled for exactly $19?', ['6', '7.5', '9.5', '15'], 0, 'Solve 2.50d + 4 = 19: subtract 4 and divide 15 by 2.50. The distance is 6 km.')
    ]
  },
  {
    subject: 'ielts-academic-writing', examType: 'IELTS', unit: 'task-one-data', title: 'Task 1 comparisons: interactive checkpoint',
    activities: [
      mcq('A table shows rail journeys rising from 20 million in 2010 to 30 million in 2020, and bus journeys falling from 50 million to 40 million. Which overview accurately describes both trends?', ['Both forms increased by 10 million.', 'Rail rose while bus fell; bus remained higher in both years.', 'Rail overtook bus by 2020.', 'Bus fell by 50 percent while rail rose.'], 1, 'Rail rose by 10 million and bus fell by 10 million. Bus remained higher: 50 > 20 in 2010 and 40 > 30 in 2020. An overview should capture the main patterns without inventing causes.'),
      mcq('Rail journeys rose from 20 to 30 million, while bus journeys fell from 50 to 40 million. Which statement accurately compares the absolute changes?', ['Rail rose by 50 million and bus fell by 20 million.', 'Each changed by 10 million, in opposite directions.', 'Both changed by 50 percent.', 'The data show why passengers changed transport.'], 1, 'Rail changed by +10 million and bus by −10 million. Their percentage changes differ: +50% for rail and −20% for bus. The table does not establish a cause.')
    ]
  },
  {
    subject: 'calculus-ab', examType: 'AP', unit: 'derivative-foundations', title: 'Derivative from first principles: interactive checkpoint',
    activities: [
      mcq('For f(x) = x², which limit defines f′(3)?', ['lim h→0 [(3+h)² − 9]/h', 'lim h→0 [(3+h)² + 9]/h', 'lim h→0 (3+h)²/h', 'lim h→0 [9 − (3+h)²]/h'], 0, 'The derivative at a is the limit of [f(a+h) − f(a)]/h. Here f(3+h) = (3+h)² and f(3) = 9.'),
      mcq('For f(x) = x², what is f′(3)?', ['3', '6', '9', '0'], 1, 'The difference quotient [(3+h)² − 9]/h simplifies to 6+h for h ≠ 0, which approaches 6 as h approaches zero.')
    ]
  },
  {
    subject: 'calculus-bc', examType: 'AP', unit: 'differential-equations', title: 'Separable equations: interactive checkpoint',
    activities: [
      mcq('For dy/dx = xy and y ≠ 0, which separated equation is correct?', ['(1/y) dy = x dx', 'y dy = x dx', '(1/x) dy = y dx', 'dy = (x/y) dx'], 0, 'Divide both sides by y and multiply by dx: dy/y = x dx. The constant solution y=0 must be considered separately because division excludes it.'),
      mcq('If dy/dx = xy and y(0) = 2, what is y(2)?', ['2e²', '2e⁴', 'e²', '4e'], 0, 'Integrating gives ln|y| = x²/2 + C. The initial condition gives y = 2e^(x²/2), so at x = 2 the value is 2e².')
    ]
  },
  {
    subject: 'cambridge-9618-information-representation', examType: 'A-level', unit: 'data-representation', title: 'Signed binary: interactive checkpoint',
    activities: [
      mcq('What decimal value does 1111 1010 represent as an 8-bit two’s-complement integer?', ['−6', '−5', '250', '−122'], 0, 'The leading bit has weight −128; the remaining set bits have weights 64 + 32 + 16 + 8 + 2 = 122. Thus −128 + 122 = −6.'),
      mcq('Using 8-bit two’s-complement arithmetic, adding 0111 1111 and 0000 0001 produces 1000 0000. What happened?', ['Signed overflow: the true sum is 128, outside the range −128 to 127.', 'The correct signed result is −128, with no overflow.', 'The result is 256.', 'Overflow occurs only when a carry leaves the most significant bit.'], 0, '127 + 1 = 128, but the 8-bit signed range ends at 127. Two positive operands produced a negative bit pattern, signalling signed overflow.')
    ]
  }
];

export function courseCheckpointBody(checkpoint) {
  return '# Interactive checkpoint\n\nChoose an answer and check the explanation before moving on. These are original FocusED practice questions.\n\n' + checkpoint.activities.map(activity => '```activity\n' + JSON.stringify(activity) + '\n```').join('\n\n');
}
