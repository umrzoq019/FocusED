// Original FocusED sample lessons within existing published curriculum topics.
// These public guides do not change course, unit or cloud-content counts.
import { scienceStudyGuides } from './public-study-guides-sciences.mjs';
import { scienceStudyGuides2 } from './public-study-guides-sciences-2.mjs';

import { ibQuadraticGuide } from './public-study-guide-ib-maths.mjs';

const originalGuides = [
  {
    slug: 'linear-equations',
    title: 'Make linear equations make sense',
    shortTitle: 'Linear equations',
    subject: 'SAT Mathematics',
    category: 'Mathematics',
    minutes: 15,
    updatedAt: '2026-10-16',
    summary: 'Turn a situation into an equation, keep both sides balanced, and check what your answer means.',
    prerequisites: 'Add, subtract, multiply and divide signed numbers.',
    outcomes: ['Build an equation from a fixed amount and a changing amount.', 'Solve equations with brackets and variables on both sides.', 'Recognise one solution, no solution and infinitely many solutions.'],
    introduction: 'An equation says that two expressions have the same value. Solving it means finding every value of the variable that makes that statement true. Start with the meaning of the quantities, then use operations that preserve equality. You do not need a different trick for every question: the same balance idea works for a simple shopping total, a comparison of two plans and an equation with brackets.',
    sections: [
      {
        id: 'build-the-model', title: '1. Give each quantity a job',
        paragraphs: [
          'Before calculating, name the unknown and its unit. If a workshop charges a fixed booking fee plus an amount for each participant, the total consists of two different parts. The fixed fee appears once. The participant charge is multiplied by the number of participants. Writing that distinction in words first helps prevent an equation that looks plausible but describes the wrong situation.',
          'Suppose a workshop charges 18 credits for a booking and 7 credits per participant. If n is the number of participants and the bill is 67 credits, the model is 18 + 7n = 67. All three terms represent credits. By contrast, 18n + 7 would multiply the booking fee by the group size, changing the meaning of the pricing rule.',
          'A mathematical answer must also fit the context. A participant count must be a nonnegative whole number. A negative answer or a fractional participant should prompt a check of the model and the stated conditions. Do not round a solution automatically: rounding can make the original equality false.',
        ],
        takeaway: 'Define the variable, attach units, and distinguish the fixed amount from the rate.',
      },
      {
        id: 'keep-balance', title: '2. Preserve the balance',
        paragraphs: [
          'Adding or subtracting the same expression on both sides preserves equality. Multiplying or dividing both sides by the same nonzero constant does too. The familiar instruction to “move a term across” is shorthand for one of these operations; understanding the operation keeps signs from becoming guesswork.',
          'When brackets are present, multiply every term inside the brackets. For example, 3(2x − 5) becomes 6x − 15. It does not become 6x − 5. After expanding, collect variable terms on one side and constants on the other. Either side can work; choose the arrangement that makes the arithmetic comfortable.',
          'Check by substituting into the original equation, before any rearrangement. If the two sides match, you have evidence that the answer satisfies the problem as written. Checking only the final rearranged line can miss an earlier sign or distribution error. For a word problem, also write a short sentence with the correct unit.',
        ],
        takeaway: 'Write what you do to both sides. Substitute back into the original statement.',
      },
      {
        id: 'solution-types', title: '3. Notice when the variable disappears',
        paragraphs: [
          'A linear equation does not always have one solution. After collecting terms, an equation such as 4x + 3 = 4x + 9 reduces to 3 = 9. That statement is false for every x, so the original equation has no solution. The matching coefficients mean both expressions change at the same rate, but their fixed amounts never match.',
          'An equation such as 2(x + 4) = 2x + 8 reduces to 8 = 8. This is true for every real value of x, so the equation has infinitely many solutions over the real numbers. It does not mean x = 0. If a context restricts the domain, report the allowed values in that domain instead.',
          'When a nonzero coefficient remains, isolate the variable to obtain one solution. These three outcomes are useful diagnostic checks: a false constant statement means no solution; a true constant statement means every permitted value works; and a nonzero multiple of x equal to a constant gives one value.',
        ],
        takeaway: 'A disappearing variable is information. Decide whether the remaining statement is true or false.',
      },
    ],
    examples: [
      {
        title: 'A fixed fee and a group size',
        prompt: 'A workshop charges 18 credits per booking plus 7 credits per participant. The total is 67 credits. How many participants are there?',
        steps: ['Let n be the number of participants. Build the model: 18 + 7n = 67.', 'Subtract 18 from both sides: 7n = 49.', 'Divide both sides by 7: n = 7.', 'Check the original bill: 18 + 7 × 7 = 67. The whole-number count fits the context.'],
        answer: 'There are 7 participants.',
        reflection: 'The fixed booking fee is subtracted once; it is not divided among the variable terms before the equation is formed.',
      },
      {
        title: 'Brackets and variables on both sides',
        prompt: 'Solve 3(2x − 5) = 4x + 9.',
        steps: ['Distribute 3 to both terms: 6x − 15 = 4x + 9.', 'Subtract 4x from both sides: 2x − 15 = 9.', 'Add 15 to both sides, then divide by 2: 2x = 24, so x = 12.', 'Substitute into the original equation: 3(24 − 5) = 57 and 48 + 9 = 57.'],
        answer: 'x = 12.',
        reflection: 'The product 3 × (−5) is −15. Distributing to only the x-term would produce a different equation.',
      },
    ],
    misconception: { claim: '“If the x terms cancel, the answer must be zero.”', correction: 'Cancellation removes x from the statement; it does not set x to zero. Compare the remaining constants to decide whether no value works or every permitted value works.' },
    questions: [
      { id: 'model', prompt: 'A bike hire costs 12 credits plus 5 credits for each hour. The total is 42 credits. If h is the number of hours, which equation models the cost?', hint: 'The fixed charge appears once. The hourly charge is multiplied by h.', answer: 'c', choices: [
        { id: 'a', text: '12h + 5 = 42', feedback: 'This treats 12 as the hourly rate, but 12 is the one-time charge.' },
        { id: 'b', text: '5(h + 12) = 42', feedback: 'This multiplies the fixed charge by 5 as well. The fixed and hourly parts must be added separately.' },
        { id: 'c', text: '12 + 5h = 42', feedback: 'The fixed 12 credits and the hourly amount 5h add to 42 credits. Solving gives h = 6 hours.' },
      ] },
      { id: 'solve', prompt: 'Solve 4(x − 2) = 2x + 10.', hint: 'Expand 4(x − 2) first. Then subtract 2x from both sides.', answer: 'b', choices: [
        { id: 'a', text: 'x = 6', feedback: 'At x = 6, the original sides are 16 and 22. Remember that 4 × (−2) = −8.' },
        { id: 'b', text: 'x = 9', feedback: '4x − 8 = 2x + 10 gives 2x = 18 and x = 9. Both original sides equal 28.' },
        { id: 'c', text: 'x = 1', feedback: 'At x = 1, the original sides are −4 and 12. Add 8 to both sides after collecting x terms.' },
      ] },
      { id: 'no-solution', prompt: 'How many real solutions does 5x + 2 = 5x − 4 have?', hint: 'Subtract 5x from both sides and inspect what is left.', answer: 'a', choices: [
        { id: 'a', text: 'No solutions', feedback: 'Subtracting 5x gives 2 = −4, a false statement. No value of x can make the equation true.' },
        { id: 'b', text: 'Exactly one solution: x = 0', feedback: 'At x = 0, the two sides are 2 and −4. The cancellation of x does not imply x = 0.' },
        { id: 'c', text: 'Infinitely many solutions', feedback: 'Infinitely many solutions require a true remaining statement. Here the constants are unequal.' },
      ] },
      { id: 'identity', prompt: 'Which statement describes 2(3x + 1) = 6x + 2 over the real numbers?', hint: 'Expand the left side, then compare the complete expressions.', answer: 'c', choices: [
        { id: 'a', text: 'Only x = 1 works', feedback: 'x = 1 works, but so do other values. Both sides simplify to the same expression for every real x.' },
        { id: 'b', text: 'No value works', feedback: 'The left side expands to 6x + 2, which is identical to the right side.' },
        { id: 'c', text: 'Every real value of x works', feedback: 'Both sides are 6x + 2, so subtracting them leaves the true statement 0 = 0. There are infinitely many real solutions.' },
      ] },
    ],
    next: { label: 'Continue with SAT algebra', href: '/exam-prep/sat?subject=focused-international-v1-subject-sat-mathematics&unit=focused-international-v1-unit-sat-mathematics-algebra&view=study' },
  },
  {
    slug: 'reading-evidence',
    title: 'Find the evidence before the answer',
    shortTitle: 'Reading evidence',
    subject: 'IELTS Academic Reading',
    category: 'English',
    minutes: 15,
    updatedAt: '2026-10-16',
    summary: 'Separate what a passage confirms, what it contradicts, and what it never tells you.',
    prerequisites: 'Read a short factual paragraph in English.',
    outcomes: ['Match a claim to an exact piece of evidence.', 'Distinguish False from Not Given without using outside knowledge.', 'Check qualifiers, dates and comparisons before choosing an answer.'],
    introduction: 'A reading question asks what the passage supports. A claim may sound sensible, or even be true in the real world, and still be unsupported by the text. The skill is to compare two meanings carefully: what the question claims and what the writer actually says. These short original passages let you practise that decision before you move to longer reading tasks.',
    sections: [
      {
        id: 'evidence-first', title: '1. Match meaning, not just words',
        paragraphs: [
          'First identify the subject of the claim and the particular fact being asserted. A statement about the opening date of a library requires evidence about when it opened. A sentence about the library’s popularity is not enough, even if it repeats the same name. Use names, dates and distinctive nouns to locate the relevant sentence, then read the surrounding sentences for context.',
          'The passage and the question often express the same idea in different words. “The trial ran for six weeks” can support “The experiment lasted six weeks.” However, a similar word does not guarantee the same meaning: “visits increased” does not necessarily mean “more individual people visited,” because the same person may visit more often.',
          'Before answering, make a brief evidence note: the exact words that support or contradict the whole claim. If you can only locate evidence for part of a statement, keep reading. One unsupported detail can change the classification of the complete statement.',
        ],
        takeaway: 'Find the relevant evidence, then compare the whole claim with it.',
      },
      {
        id: 'three-decisions', title: '2. Make one of three decisions',
        paragraphs: [
          'For True / False / Not Given questions, True means the passage agrees with the statement. False means the passage supplies information that contradicts it. Not Given means the text does not give enough information to establish agreement or contradiction. A missing fact is not automatically false.',
          'Suppose a passage says a museum opened in 2018. “The museum opened in 2018” is True, while “The museum opened in 2020” is False. “The museum was the first in its region” is Not Given if nothing describes other museums. Knowing about the region from your own experience does not change the textual evidence.',
          'Keep the task’s requested labels. Questions about a writer’s views or claims can use Yes / No / Not Given instead. The core discipline of agreement, contradiction and missing information still helps, but you must decide whether the passage states the relevant view and use the labels in the instructions. This guide’s checks all use True / False / Not Given.',
        ],
        takeaway: 'False needs conflicting evidence. Not Given means the required comparison cannot be made.',
      },
      {
        id: 'check-qualifiers', title: '3. Check the small words that change a claim',
        paragraphs: [
          'Words such as all, only, some, always and first affect how strong a claim is. “Some students cycle” does not establish that all students cycle, and it does not by itself establish that some do not. To contradict “all students cycle,” you need evidence of at least one student who does not. Avoid assuming that a stronger claim is false merely because the passage makes a weaker one.',
          'Comparisons also require both the correct quantities and the correct groups. A 20 percent increase in weekend visits says nothing by itself about weekday visits. More items borrowed does not show that each visitor borrowed more. Check the base, the time period and the unit before accepting a paraphrase.',
          'Finally, distinguish a result from its explanation. If visits rose after a timetable changed, the text may report both facts without establishing that the timetable caused the rise. A question claiming causation needs evidence of that relationship. When you are unsure, articulate the missing fact instead of filling it in with a likely story.',
        ],
        takeaway: 'Track scope, time, quantity and cause. A plausible extra detail is still an extra detail.',
      },
    ],
    examples: [
      {
        title: 'Contradiction is different from missing information',
        passage: 'At the start of March, Northbank Library extended its Saturday closing time from 4 pm to 6 pm. Its weekday opening hours stayed the same. The library did not collect information about visitors’ ages.',
        prompt: 'Classify: “The library changed its weekday opening hours” and “Most visitors were under 25.”',
        steps: ['Locate the first claim’s exact scope: weekday opening hours.', 'The passage says those hours “stayed the same,” directly contradicting “changed.” The first claim is False.', 'For the second claim, the required information is visitors’ ages and their distribution.', 'The passage says age information was not collected and supplies no age breakdown. The second claim is Not Given.'],
        answer: 'First statement: False. Second statement: Not Given.',
        reflection: 'The lack of an age survey does not prove the visitors were older. It means the passage cannot settle the claim.',
      },
      {
        title: 'One number does not answer every comparison',
        passage: 'During a six-week trial, Eastfield Museum recorded 900 weekend visits, compared with 750 in the preceding six weeks. Weekday visits were not included in the report. Visitors could enter more than once.',
        prompt: 'Classify: “Weekend visits increased by 20 percent” and “The trial attracted 900 different visitors.”',
        steps: ['The visit increase is 900 − 750 = 150. Relative to the original 750 visits, 150 ÷ 750 = 0.20, or 20 percent.', 'Both quantities refer to weekend visits over six-week periods. The first claim is True.', 'The report counts visits, not unique people. A person could make several visits.', 'There is no unique-visitor total. The second claim is Not Given; repeat entry being possible does not prove it occurred.'],
        answer: 'First statement: True. Second statement: Not Given.',
        reflection: 'Read the unit as carefully as the number. Visits and different visitors measure different things.',
      },
    ],
    misconception: { claim: '“If I cannot find the statement, it must be False.”', correction: 'Look for evidence of the opposite meaning before choosing False. If the relevant fact is missing, choose Not Given. A failed keyword search alone does not decide the answer.' },
    practiceContext: 'In April, Riverton College opened a study room that students could book without a fee. It offered 24 seats and was available from 8 am to 8 pm on weekdays only. During its first month, 60 students completed a voluntary feedback form. Of these respondents, 45 said the room helped them concentrate. The other 15 described the seating without commenting on concentration. The college did not ask respondents how they travelled to campus.',
    questions: [
      { id: 'opening', prompt: 'The study room was available on Saturdays.', hint: 'Locate the words that restrict the opening days.', answer: 'false', choices: [
        { id: 'true', text: 'True', feedback: 'The text says “weekdays only.” Saturday is not included in those opening days.' },
        { id: 'false', text: 'False', feedback: '“Weekdays only” directly contradicts availability on Saturday. This is conflicting evidence, not a missing detail.' },
        { id: 'not-given', text: 'Not Given', feedback: 'The restriction “weekdays only” supplies enough information to rule out Saturday.' },
      ] },
      { id: 'proportion', prompt: 'Three quarters of the feedback respondents said the room helped them concentrate.', hint: 'Use the number of respondents, not the number of seats, as the denominator.', answer: 'true', choices: [
        { id: 'true', text: 'True', feedback: '45 of 60 respondents reported this benefit. 45 ÷ 60 = 3/4, so the claim agrees with the passage.' },
        { id: 'false', text: 'False', feedback: 'The stated fraction is correct: 45 out of 60 equals three quarters.' },
        { id: 'not-given', text: 'Not Given', feedback: 'The passage gives both numbers needed for the comparison: 45 and 60.' },
      ] },
      { id: 'travel', prompt: 'Most respondents travelled to campus by bus.', hint: 'Does the passage provide transport information, or evidence against bus travel?', answer: 'not-given', choices: [
        { id: 'true', text: 'True', feedback: 'Bus travel might be plausible, but the text provides no transport breakdown.' },
        { id: 'false', text: 'False', feedback: 'Not asking about travel does not establish that respondents did not travel by bus.' },
        { id: 'not-given', text: 'Not Given', feedback: 'The passage supplies no transport data, so it neither confirms nor contradicts a bus-travel majority.' },
      ] },
      { id: 'sample-scope', prompt: 'Every student at the college found the study room helpful for concentration.', hint: 'The passage describes voluntary respondents. Is that the same group as every student?', answer: 'not-given', choices: [
        { id: 'true', text: 'True', feedback: 'The positive responses come from 45 volunteers; they cannot establish the views of every student.' },
        { id: 'false', text: 'False', feedback: 'The passage does not state the views of the other 15 respondents or the rest of the college. Not reporting a positive response does not prove a negative view.' },
        { id: 'not-given', text: 'Not Given', feedback: 'Only 45 positive reports are specified. No explicit negative view or complete survey is provided, so the universal claim cannot be settled.' },
      ] },
    ],
    next: { label: 'Continue with IELTS reading', href: '/exam-prep/ielts?subject=focused-international-v1-subject-ielts-academic-reading&unit=focused-international-v1-unit-ielts-academic-reading-reading-evidence&view=study' },
  },
  {
    slug: 'rates-of-change',
    title: 'Understand what a derivative tells you',
    shortTitle: 'Rates of change',
    subject: 'AP Calculus AB',
    category: 'Mathematics',
    minutes: 18,
    updatedAt: '2026-10-16',
    summary: 'Connect average change, instantaneous change and a useful local prediction, with units at every step.',
    prerequisites: 'Evaluate a function, expand a square and find the slope between two points.',
    outcomes: ['Calculate and interpret an average rate of change.', 'Find a simple derivative using the limit of a difference quotient.', 'Use a tangent line as a local approximation and state its limits.'],
    introduction: 'A function describes a quantity. Its derivative describes how that quantity changes with its input at a particular point. Keeping those roles separate is the key: the water in a tank is measured in litres, but its rate of change is measured in litres per minute. This guide develops the derivative from familiar slopes so that the notation has a clear meaning before you use rules.',
    sections: [
      {
        id: 'average-change', title: '1. Average change belongs to an interval',
        paragraphs: [
          'To find average rate of change, divide the change in output by the change in input. For a function f on an interval from a to b, with a ≠ b, this is (f(b) − f(a)) ÷ (b − a). On a graph it is the slope of the line through the two endpoint points, called a secant line. The subtraction order must match in numerator and denominator.',
          'If position is measured in metres and time in seconds, the quotient is metres per second. This is average velocity: it uses displacement, which can be negative. Average speed instead uses total distance travelled and is nonnegative. They coincide in magnitude when motion does not reverse, but they are not interchangeable in general.',
          'An average rate summarises the full interval. It does not show that the rate stayed constant. A car can have an average velocity of 10 metres per second over an interval while travelling at different velocities within it. Name the interval in your interpretation so that the number is not mistaken for a rate at one instant.',
        ],
        takeaway: 'Average rate = change in output ÷ change in input. Include the interval and units.',
      },
      {
        id: 'instantaneous-change', title: '2. Shrink the interval to find a local rate',
        paragraphs: [
          'To examine change at a particular input a, compare f(a + h) with f(a) and divide by h, where h is nonzero. Then ask what value the quotient approaches as h approaches zero from both sides. If a finite common limit exists, it is the derivative f′(a). The nearby secant slopes approach the slope of a tangent line.',
          'Do not put h = 0 into the unsimplified quotient. That produces 0/0, which is not a number and does not establish a derivative. Instead, simplify for h ≠ 0 and then take the limit. Cancelling a common factor of h is valid on those nearby inputs even though the original quotient is undefined at h = 0.',
          'Not every graph has a derivative at every point. A corner can have different slopes from the left and right; a jump is another obstruction. For the smooth polynomial examples here the limit exists. A positive derivative describes increasing output locally; it says nothing by itself about whether the output value is positive.',
        ],
        formula: String.raw`f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}`,
        takeaway: 'The derivative is a limiting slope at a point, with output units per input unit.',
      },
      {
        id: 'local-prediction', title: '3. Use the tangent line with care',
        paragraphs: [
          'Near an input a where a function is differentiable, the tangent line gives the approximation f(a + h) ≈ f(a) + f′(a)h. Begin at the known output, then add rate multiplied by the small input change. The units check: an output-per-input rate multiplied by an input change gives an output change.',
          'This is a local approximation, not a promise that the function keeps the same rate everywhere. For f(x) = x² at a = 3, the tangent estimate at 3 + h is 9 + 6h. The exact value is 9 + 6h + h². The missing h² term is small when h is small, and it shows that this tangent estimate underestimates the square for every nonzero h.',
          'The direction and size of an error depend on the function and interval. The underestimation just described should not be applied to every function. State the reference point and use an approximation symbol. Where an exact value is available, compare it with the estimate to see how the error changes as the step grows.',
        ],
        formula: String.raw`f(a+h)\approx f(a)+f'(a)h`,
        takeaway: 'A tangent line predicts nearby values. Label the result as an approximation.',
      },
    ],
    examples: [
      {
        title: 'Average velocity and velocity at an instant',
        prompt: 'A particle has position s(t) = t² + 2t metres at time t seconds. Find its average velocity from t = 1 to t = 3, and its instantaneous velocity at t = 1.',
        steps: ['Evaluate the endpoints: s(1) = 3 m and s(3) = 15 m. The average velocity is (15 − 3) ÷ (3 − 1) = 6 m/s.', 'For the instantaneous rate, expand s(t + h) = t² + 2th + h² + 2t + 2h.', 'Subtract s(t) and divide by h ≠ 0: (s(t + h) − s(t)) ÷ h = 2t + h + 2.', 'Take the limit as h approaches zero: s′(t) = 2t + 2. At t = 1, the instantaneous velocity is 4 m/s.'],
        answer: 'Average velocity on [1, 3]: 6 m/s. Instantaneous velocity at t = 1: 4 m/s.',
        reflection: 'These values describe different things: one covers a two-second interval, while the other describes change at a single instant.',
      },
      {
        title: 'A small change predicted by a tangent',
        prompt: 'Use the tangent line to f(x) = x² at x = 3 to estimate f(3.1). Compare it with the exact value.',
        steps: ['At the reference point, f(3) = 9 and f′(3) = 6.', 'The input step is h = 3.1 − 3 = 0.1.', 'The tangent estimate is 9 + 6 × 0.1 = 9.6.', 'The exact value is 3.1² = 9.61. The estimate is low by 0.01, equal to h².'],
        answer: 'f(3.1) ≈ 9.6 using the tangent line; the exact value is 9.61.',
        reflection: 'The rate 6 is multiplied by the input change 0.1, not by the final input 3.1.',
      },
    ],
    misconception: { claim: '“A negative derivative means the function value is negative.”', correction: 'The derivative describes change, not the current amount. A tank can contain 80 litres while losing water at 3 litres per minute. Its volume is positive, and its rate of change is negative.' },
    questions: [
      { id: 'average', prompt: 'For f(x) = x², what is the average rate of change from x = 2 to x = 5?', hint: 'Calculate f(5) − f(2), then divide by 5 − 2.', answer: 'b', choices: [
        { id: 'a', text: '21', feedback: '21 is the output change, 25 − 4. Divide by the input change of 3 to get a rate.' },
        { id: 'b', text: '7', feedback: '(25 − 4) ÷ (5 − 2) = 21 ÷ 3 = 7. This is the secant slope on [2, 5].' },
        { id: 'c', text: '10', feedback: '10 is the derivative 2x evaluated at x = 5. The average over the whole interval is 7.' },
      ] },
      { id: 'limit', prompt: 'For f(x) = x² at x = 4, the difference quotient simplifies to 8 + h for h ≠ 0. What is f′(4)?', hint: 'Ask what 8 + h approaches as h approaches zero.', answer: 'a', choices: [
        { id: 'a', text: '8', feedback: 'The limit of 8 + h as h approaches zero is 8. The simplified expression establishes the limiting slope.' },
        { id: 'b', text: '16', feedback: '16 is f(4), the function value. The derivative measures rate of change instead.' },
        { id: 'c', text: 'Undefined because the original quotient divides by h', feedback: 'The quotient need not be defined at h = 0 for its limit to exist. Its nearby values approach 8.' },
      ] },
      { id: 'units', prompt: 'A tank has volume V(5) = 80 litres and V′(5) = −3 litres per minute. What does V′(5) mean?', hint: 'Separate the current amount from the rate at that instant.', answer: 'c', choices: [
        { id: 'a', text: 'The tank contains −3 litres at 5 minutes.', feedback: 'The amount is V(5) = 80 litres. V′(5) describes how that amount is changing.' },
        { id: 'b', text: 'Exactly 3 litres are lost in every following minute.', feedback: 'A derivative at one instant does not establish that the rate remains constant over later intervals.' },
        { id: 'c', text: 'At 5 minutes, volume is decreasing at 3 litres per minute.', feedback: 'The negative sign indicates decreasing volume, and litres per minute are rate units. The tank still contains 80 litres at that instant.' },
      ] },
      { id: 'estimate', prompt: 'Given f(2) = 5 and f′(2) = 3, what tangent-line estimate would you use for f(2.1)?', hint: 'Start at 5 and add the rate times the input step, 0.1.', answer: 'b', choices: [
        { id: 'a', text: '5.03', feedback: 'The input step is 0.1, so the estimated output change is 3 × 0.1 = 0.3.' },
        { id: 'b', text: '5.3', feedback: 'f(2.1) ≈ f(2) + f′(2) × 0.1 = 5 + 0.3 = 5.3. This is an estimate; the exact error needs more information about f.' },
        { id: 'c', text: '11.3', feedback: 'Multiply the derivative by the change 2.1 − 2, not by the final input 2.1.' },
      ] },
    ],
    next: { label: 'Continue with AP derivative foundations', href: '/exam-prep/ap?subject=focused-international-v1-subject-calculus-ab&unit=focused-international-v1-unit-calculus-ab-derivative-foundations&view=study' },
  },
];

export const publicStudyGuides = [...originalGuides, ...scienceStudyGuides, ...scienceStudyGuides2, ibQuadraticGuide];

export function getPublicStudyGuide(slug) {
  return publicStudyGuides.find(guide => guide.slug === slug) || null;
}

