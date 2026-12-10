import { SAT_DOMAINS, satStudyHref } from '../app/lib/sat-study-links.mjs';
import { drillHref } from '../app/lib/sat-drill.mjs';

const satQuestions = [
  {
    id: "linear-cost",
    skill: "Algebra",
    prompt: "A workshop offers two memberships. Plan A charges a $24 registration fee and $3.50 per session. Plan B charges a $10 registration fee and $5.50 per session. At how many sessions do the total costs equal each other?",
    hint: "Write each total as a fixed cost plus a cost per session.",
    answer: 1,
    choices: [
      ["4","At four sessions the costs are $38 and $32. Compare both the registration fees and the per-session rates."],
      ["7","The registration fees differ by $14 and Plan B costs $2 more per session. At 14 ÷ 2 = 7 sessions, both totals are $48.50."],
      ["12","At twelve sessions the costs are $66 and $76. The $24 registration fee alone does not give the difference between the plans."],
      ["17","Adding the two registration fees compares neither plan’s starting cost with the other. Use the difference, $24 − $10."],
    ],
  },
  {
    id: "quadratic-minimum",
    skill: "Advanced math",
    prompt: "What is the minimum value of f(x) = x² − 8x + 3 for real x?",
    hint: "Complete the square and distinguish the input at the vertex from its output.",
    answer: 0,
    choices: [
      ["−13","f(x) = (x − 4)² − 13. The squared term is at least 0, so the minimum is −13 at x = 4."],
      ["−16","Completing the square produces a −16 adjustment, but the original +3 is still present. The constant becomes −13."],
      ["3","Three is f(0), the y-intercept. The vertex is at x = 4."],
      ["4","Four is the x-coordinate of the vertex. The minimum value is the corresponding output f(4)."],
    ],
  },
  {
    id: "sample-estimate",
    skill: "Problem-solving and data analysis",
    prompt: "A random sample of 240 students from a college found that 72 cycle to campus. If the college has 1,800 students, what is the best estimate of the number who cycle to campus based on the sample?",
    hint: "Find the sample proportion, then apply it to the college population.",
    answer: 2,
    choices: [
      ["300","The sample proportion is 0.30, but 300 is 30% of 1,000. Apply the proportion to 1,800."],
      ["432","This would represent 24% of 1,800. Calculate the rate using 72 out of 240."],
      ["540","The sample proportion is 72 ÷ 240 = 0.30. Applying it to 1,800 gives 540 students."],
      ["1,260","This estimates the 70% who do not cycle. The question asks for those who cycle."],
    ],
  },
  {
    id: "volume-scale",
    skill: "Geometry and trigonometry",
    prompt: "Cylinder B has half the radius of cylinder A and three times the height. What is the ratio of the volume of B to the volume of A?",
    hint: "Cylinder volume is πr²h. The radius factor is squared before it is multiplied by the height factor.",
    answer: 3,
    choices: [
      ["1/4","This is the ratio of base areas alone. Multiply by the height factor of 3."],
      ["1/2","This is the radius ratio alone. Volume depends on the base area and height."],
      ["3/2","This multiplies the radius and height factors directly. Area depends on the square of the radius."],
      ["3/4","Halving the radius quarters the base area. Tripling the height then gives a volume ratio of (1/4) × 3 = 3/4."],
    ],
  },
  {
    id: "qualified-claim",
    skill: "Craft and structure",
    passage: "An early report claimed that the new bus route reduced travel time throughout the city. A follow-up study qualified that claim: passengers near the central station saved time, while those at outer stops saw little change.",
    prompt: "As used in the text, what does “qualified” most nearly mean?",
    hint: "The second study narrows the circumstances in which the first claim applies.",
    answer: 1,
    choices: [
      ["Confirmed without reservation","The follow-up found a benefit in one area and little change elsewhere, which limits the broader claim."],
      ["Limited in scope","The follow-up restricts the reported benefit to passengers near the central station."],
      ["Disproved entirely","The follow-up still found that some passengers saved time."],
      ["Made eligible","This is a different meaning of qualify. The sentence describes a change to a claim, without discussing eligibility."],
    ],
  },
  {
    id: "study-evidence",
    skill: "Information and ideas",
    passage: "A researcher placed identical seedlings in two trays. Both trays received the same light, but one received water daily and the other every third day. After two weeks, the researcher measured their height. The daily-watered seedlings were taller on average. The researcher did not measure root length.",
    prompt: "Which statement is best supported by the text?",
    hint: "Choose a statement about a result that was actually measured.",
    answer: 0,
    choices: [
      ["Daily-watered seedlings in this study were taller on average after two weeks.","This restates the observed difference for the seedlings and period the researcher studied."],
      ["Daily watering produced longer roots.","Root length was not measured, so the study cannot support this comparison."],
      ["All daily-watered seedlings grew taller than every seedling in the other tray.","An average difference does not establish that the two groups had no overlapping heights."],
      ["The two trays received different amounts of light.","The text specifies that both trays received the same light."],
    ],
  },
  {
    id: "sentence-boundaries",
    skill: "Standard English conventions",
    passage: "The first prototype detected sound in a quiet room _____ the revised design detected it beside a busy road.",
    prompt: "Which choice completes the text so that it conforms to the conventions of Standard English?",
    hint: "The text on each side of the blank can stand alone as a sentence.",
    answer: 2,
    choices: [
      [",","A comma alone cannot join these two independent clauses."],
      ["and,","The comma is misplaced after the conjunction. A comma before “and” could join these clauses."],
      [";","The semicolon joins two closely related independent clauses."],
      [", however,","A transition such as “however” cannot join two independent clauses with commas alone. The correct choice joins them with a semicolon."],
    ],
  },
  {
    id: "contrast-transition",
    skill: "Expression of ideas",
    passage: "Most of the archive’s early photographs show formal portraits taken in studios. _____ the collection also contains spontaneous scenes from markets and railway stations.",
    prompt: "Which choice completes the text with the most logical transition?",
    hint: "The second sentence introduces a different kind of photograph within the same collection.",
    answer: 3,
    choices: [
      ["Therefore,","The market scenes do not follow as a consequence of the predominance of formal portraits."],
      ["For example,","Market scenes illustrate spontaneous photographs. They do not exemplify formal studio portraits."],
      ["Similarly,","The descriptions contrast in setting and style."],
      ["However,","The transition signals an exception to the dominant pattern described in the first sentence."],
    ],
  },
];

const ieltsPassage = [
  ["A","Bramley’s first community repair café opened in 2019 in a room behind the public library. Volunteers helped visitors examine broken household items. Visitors were expected to stay and take part where it was safe to do so. The organisers wanted people to leave with enough confidence to attempt a simple repair at home."],
  ["B","The first organisers recorded how many objects came in and how many left working. They initially assumed the second number was the best measure of success. Some repairs, however, depended on parts that had to be ordered. Others ended with volunteers teaching owners how to identify a fault. The organisers later added a question asking visitors what they had learned."],
  ["C","At the original site, every item shared a single queue. A volunteer repairing a radio could spend half an hour on it while somebody with a loose bicycle pedal waited nearby. When a second site opened, volunteers introduced a separate queue for jobs they expected to finish within ten minutes. This helped reduce waits for straightforward jobs."],
  ["D","Six months after the second site opened, the team invited past attendees to complete an online survey. Some respondents reported attempting repairs independently. The team said the survey did not establish how many attendees had changed their habits overall. People who were particularly interested in repair may have been more likely to answer."],
];

const ieltsQuestions = [
  {
    id: "opening-location",
    skill: "True, False, Not Given",
    prompt: "Bramley’s first repair café opened in a room behind the public library.",
    hint: "Find the paragraph that introduces the first site.",
    answer: 0,
    choices: [
      ["True","Paragraph A gives the same location directly."],
      ["False","The passage agrees with the statement. False requires contradictory information."],
      ["Not Given","The first sentence of paragraph A explicitly gives the location."],
    ],
  },
  {
    id: "measure-success",
    skill: "True, False, Not Given",
    prompt: "The organisers initially considered the number of objects brought in the best measure of success.",
    hint: "Paragraph B mentions two counts. Check which count the organisers favoured.",
    answer: 1,
    choices: [
      ["True","Both counts were recorded, but only the number of objects leaving in working order was initially considered the best measure."],
      ["False","Paragraph B calls the second count the best measure in the organisers’ initial view. It counts objects that left working, rather than objects brought in."],
      ["Not Given","Paragraph B states which number the organisers initially favoured, so the comparison can be made."],
    ],
  },
  {
    id: "library-funding",
    skill: "True, False, Not Given",
    prompt: "The public library paid for the replacement parts used at the first repair café.",
    hint: "Check whether the passage connects the library to payment.",
    answer: 2,
    choices: [
      ["True","The library is mentioned as a landmark. The passage does not say who paid for parts."],
      ["False","There is no statement that another organisation paid or that the library did not pay."],
      ["Not Given","The passage mentions the location and parts, but gives no information about payment."],
    ],
  },
  {
    id: "short-queue",
    skill: "Matching information",
    prompt: "Which paragraph describes a change to how visitors waited for help?",
    hint: "Look for a description of how jobs were separated by expected duration.",
    answer: 2,
    choices: [
      ["A","A introduces the original site and what visitors were asked to do."],
      ["B","B describes records and feedback about learning."],
      ["C","C describes replacing one shared queue with a separate queue for short jobs at the second site."],
      ["D","D describes a follow-up survey rather than the way people waited at the sites."],
    ],
  },
  {
    id: "records-change",
    skill: "Matching information",
    prompt: "Which paragraph describes a change to the information the organisers collected during visits?",
    hint: "Look for the point where the team added a learning question to its records.",
    answer: 1,
    choices: [
      ["A","A describes the purpose of visitor participation, without discussing any records."],
      ["B","B says the organisers added a question about what visitors had learned to their original repair counts."],
      ["C","C describes how volunteers organised jobs at the sites."],
      ["D","D describes a survey of former attendees after their visits. The question asks about information collected during visits."],
    ],
  },
  {
    id: "survey-limits",
    skill: "Multiple choice",
    prompt: "Why were the organisers cautious about applying the survey results to all attendees?",
    hint: "Read the last sentence and think about who was likely to respond.",
    answer: 3,
    choices: [
      ["The survey included only people who had failed to repair something.","The passage gives no restriction of that kind."],
      ["The survey asked people to describe the first café only.","Paragraph D does not limit the survey to experiences at the first café."],
      ["The volunteers had no record of how long people waited.","Waiting times are discussed in paragraph C and do not explain the survey concern."],
      ["Respondents may have been more interested in repair than attendees generally.","Paragraph D says people with a strong interest may have been more likely to answer, so responses may not represent all attendees."],
    ],
  },
];

const satSkills = Object.fromEntries(Object.entries(SAT_DOMAINS).flatMap(([section, domains]) =>
  domains.map(({ domain, unit }) => [domain, {
    href: satStudyHref(section, domain),
    label: 'Study the domain',
    practiceHref: drillHref(section, unit, 1),
    practiceLabel: 'Try a domain drill',
  }])
));

const ieltsSkills = {
  'True, False, Not Given': {
    href: '/learn/reading-evidence',
    label: 'Study how to check evidence',
    practiceHref: '/mock-exams/ielts-reading-seed-library',
    practiceLabel: 'Try a Reading set',
  },
  'Matching information': {
    href: '/mock-exams/ielts-reading-seed-library',
    label: 'Practise locating evidence in another passage',
  },
  'Multiple choice': {
    href: '/mock-exams/ielts#reading',
    label: 'Try more Reading questions',
  },
};

function prepareQuestions(questions) {
  return questions.map(({ answer, choices, ...question }) => ({
    ...question,
    answer: String(answer),
    choices: choices.map(([text, feedback], index) => ({ id: String(index), text, feedback })),
  }));
}

export const practiceStarters = {
  sat: {
    title: 'SAT skills check',
    description: 'Try one question from each of the eight SAT domains. See a worked explanation for each answer and get a lesson and drill for skills you missed.',
    source: 'https://satsuite.collegeboard.org/sat/whats-on-the-test',
    next: { href: '/mock-exams/sat', label: 'Choose a timed SAT module' },
    skills: satSkills,
    questions: prepareQuestions(satQuestions),
  },
  'ielts-reading': {
    title: 'IELTS Academic Reading skills check',
    description: 'Read one passage and try six questions on finding information, checking claims and following the writer’s reasoning.',
    source: 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading',
    passage: { title: 'A repair café learns how to measure success', paragraphs: ieltsPassage },
    next: { href: '/mock-exams/ielts#reading', label: 'Choose a timed IELTS Reading paper' },
    skills: ieltsSkills,
    questions: prepareQuestions(ieltsQuestions),
  },
};

export const practiceStarterHref = slug => '/mock-exams/skills-check/' + slug;
