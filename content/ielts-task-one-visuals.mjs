// Original illustrations deepen the existing Academic Writing Task 1 data unit.
// These are teaching workshops, not reproduced past papers or calibrated mocks.
export const IELTS_TASK_ONE_VISUAL_VERSION = 'focused-ielts-visual-v1';
export const IELTS_TASK_ONE_VISUAL_SCOPE = Object.freeze({ subjectKey: 'ielts-academic-writing', unitKey: 'task-one-data' });
export const IELTS_TASK_ONE_SOURCES = Object.freeze([
    { title: 'IELTS Academic Writing format', url: 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing' },
    { title: 'IELTS public Writing band descriptors, updated May 2023', url: 'https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf' },
]);
export const TASK_ONE_TRANSPORT_CHART = Object.freeze({ type: 'data-chart', kind: 'grouped-bars',
    title: 'How students travelled to a fictional college, 2015 and 2025', unit: 'Students (%)', categoryLabel: 'Main travel mode', maximum: 60,
    categories: ['Car', 'Bus', 'Bicycle', 'Walking'], series: [{ name: '2015', values: [48, 30, 12, 10] }, { name: '2025', values: [32, 34, 22, 12] }],
    caption: 'Original FocusED illustration. Each year totals 100%; the chart measures shares, not student counts. The exact-value table uses the same data as the bars.' });
export const TASK_ONE_LIBRARY_CHART = Object.freeze({ type: 'data-chart', kind: 'line',
    title: 'Annual visits to a fictional public library, 2018–2021', unit: 'Visits (thousands)', categoryLabel: 'Year', maximum: 50,
    categories: ['2018', '2019', '2020', '2021'], series: [{ name: 'Annual visits', values: [20, 35, 25, 40] }],
    caption: 'Original FocusED illustration. Points show annual totals. The connecting segments indicate the order of the observations; no monthly values or causes are supplied.' });

export const TASK_ONE_TRANSPORT_MODEL = `The bar chart compares the proportions of students using four main forms of transport to reach a college in 2015 and 2025. The figures are expressed as percentages of students in each year.

Overall, travel by car became less common, while all three alternatives gained share. Cars were the leading mode at the start, but buses occupied first place by the end. Walking remained the least common option in both years.

In 2015, 48% of students travelled by car, compared with 30% by bus. This gap of 18 percentage points disappeared over the following decade: the car figure fell to 32%, whereas the bus share reached 34%. Buses therefore finished two percentage points ahead of cars, despite their relatively modest increase.

Cycling recorded the largest rise among the alternatives, increasing from 12% to 22%, a gain of ten percentage points. Walking grew more slightly, from 10% to 12%. Taken together, the three modes other than cars accounted for 52% of journeys in 2015 and 68% in 2025. The chart does not indicate whether the total number of students changed.`;

export const TASK_ONE_LIBRARY_MODEL = `The line graph shows how many visits were made to a public library annually between 2018 and 2021. The data are measured in thousands of visits and cover four consecutive years.

Overall, annual visits doubled over the period, although the increase was interrupted by a fall in 2020. The library recorded its lowest total in the first year and its highest in the final year.

Visits initially rose from 20,000 in 2018 to 35,000 in 2019, an increase of 15,000. This was followed by a decline of 10,000 to 25,000 in 2020. Despite that decrease, the 2020 figure remained 5,000 above the starting level, rather than returning to the original total.

In 2021, attendance recovered and reached 40,000, exceeding the previous high of 35,000. The final annual increase, at 15,000 visits, was equal to the rise between 2018 and 2019. Across the whole period, the net gain was 20,000 visits. These annual figures do not show how attendance varied within each year.`;

const figure = chart => '\n\n```diagram\n' + JSON.stringify(chart) + '\n```\n\n';
const sourceLinks = IELTS_TASK_ONE_SOURCES.map(source => `[${source.title}](${source.url})`).join(' · ');

export const IELTS_TASK_ONE_VISUAL_WORKSHOPS = [
    { key: 'read-compare-report', order: 1, title: 'Task 1 visual workshop: read, compare and report a bar chart', model: TASK_ONE_TRANSPORT_MODEL,
        body: `# Read, compare and report a bar chart

## What you will produce

Write a complete report from an actual chart, then check each claim against its exact-value table. Work through the graphic before reading the model. Your goal is to identify the important story, select evidence and control the language of comparison; describing every bar in its displayed order is not a plan.

Academic Task 1 requires at least 150 words in connected prose. Allocate about 20 minutes within the one-hour Writing test. Task 2 carries twice the weight of Task 1. Use an appropriately neutral style. These format points come from the official IELTS guide linked below; the chart and response here are original FocusED teaching.

## 1. Read the measurement before interpreting the bars
${figure(TASK_ONE_TRANSPORT_CHART)}
The horizontal axis gives four main travel modes. The vertical axis gives percentages, with a zero baseline. Each colour represents one year. A student is counted in one main mode, so the four shares sum to 100% for each year. The chart tells us about a distribution: it does not give the college's total enrolment or the number of individual car journeys.

Check the scale before using visual impressions. The car bar falls from 48 to 32, not from 48 to 16. Read a pair of bars by its legend, not by assuming the left bar always means the later year. The table supplies every exact value; use it to verify comparisons after noticing patterns in the graphic.

## 2. Select a genuine overview

An overview answers what changed most and what stayed distinctive. Here, car use declined; all alternatives rose; buses replaced cars as the leading mode; walking stayed last. Those relationships organise the report. The sentence “There were many changes in transport” identifies none of them.

Try writing two overview sentences without listing all eight numbers. Then ask whether those sentences distinguish this chart from an unrelated transport chart. You may include a number if it makes an important pattern clearer, but the overview is not a second introduction and does not need every figure.

Worked example: choosing between overviews

Weak draft: “The graph shows students in two years. There were four ways of travelling and the figures were different.”

Revision: “Overall, car travel lost share, whereas every alternative became more common. Buses overtook cars as the leading mode, while walking remained the least popular.”

The revision states direction, a change of rank and a stable extreme. It does not invent a cause such as fuel prices. The visual contains no evidence about students' reasons.

## 3. Build two detail groups

Group cars with buses because their ranking reverses. Cars lead by 18 percentage points in 2015, but buses lead by two in 2025. This is more useful than four disconnected sentences saying that each category rose or fell.

Group cycling with walking because both smaller categories grow. Cycling gains ten percentage points, compared with two for walking. The combined non-car share grows from 52% to 68%, which supports the broad move away from cars. Do not describe that as a rise in the number of non-car travellers: the population size is unknown.

## 4. Calculate the comparison you actually mean

| Expression | Calculation | Correct interpretation |
| --- | --- | --- |
| Car decline | 48 − 32 = 16 | A fall of 16 percentage points |
| Relative car decline | 16 ÷ 48 × 100 ≈ 33.3 | A fall of about one third relative to the initial share |
| Cycling increase | 22 − 12 = 10 | A gain of 10 percentage points |
| Final bus lead | 34 − 32 = 2 | Buses led cars by 2 percentage points |

“Fell to 32%” gives the endpoint. “Fell by 16 percentage points” gives the change. “Fell by 16%” would describe a different relative calculation. Choose one precise expression rather than inserting every calculation into the report. Cycling nearly doubled; it did not exactly double, because twice 12 is 24.

## Original model report

${TASK_ONE_TRANSPORT_MODEL}

## 5. Read the model as a sequence of decisions

The introduction names the population, variables, dates and unit without claiming causes. The overview gives the main pattern before the evidence. Paragraph three explains the car–bus reversal using the initial gap, the endpoints and the final gap. Paragraph four covers the two smaller categories and the combined alternatives.

Notice how “whereas” links opposite movements and “therefore” follows directly from the comparison 34 versus 32. “Relatively modest” describes the bus increase against cycling's larger gain. These words perform a job; adding “moreover” to every sentence would not improve the organisation.

## 6. Draft with a twenty-minute budget

Spend roughly three minutes reading axes and selecting features, two minutes grouping and planning, twelve minutes writing, and three minutes checking. This is a suggested practice routine, not an additional IELTS rule. If you cannot finish, reduce repeated detail before increasing your writing speed. A report is complete when it communicates the main features with enough accurate evidence, not when it mentions every possible calculation.

## Self-check: read, calculate and revise

1. Which category leads in 2015 and which leads in 2025? State both final shares in the later year.
2. Explain why “Car use fell by 16%” is not the same as a fall from 48% to 32%.
3. Repair this claim: “Twice as many students cycled in 2025 as in 2015.”
4. Is “Students took buses because fares were cheaper” supported? Give a replacement sentence containing evidence.

## Answers

1. Cars lead in 2015. In 2025, buses lead at 34%, ahead of cars at 32%.
2. The difference is 16 percentage points. Relative to 48%, it is 16/48, or about 33.3%, not 16%.
3. “The share travelling by bicycle rose from 12% to 22%, nearly doubling.” The chart gives shares, not absolute student numbers.
4. No fares or reasons are shown. “The bus share increased from 30% to 34%” stays within the evidence.

## Review before moving on

Read your report once for data and once for language. Underline every numerical claim and find its source in the table. Circle time expressions and check past-tense verbs. Find the noun behind each pronoun: “this figure” must have one clear referent. Finally, delete personal opinions and proposed explanations that the prompt did not supply.

## Official format and criteria references

${sourceLinks}

This dataset, model and exercises are original. They are not an official IELTS paper, examiner assessment or guaranteed band score.`,
        questions: [
            { key: 'transport-overview', skill: 'Overview and evidence', minutes: 7,
                question: 'A fictional college reports main travel-mode shares. In 2015: car 48%, bus 30%, bicycle 12%, walking 10%. In 2025: car 32%, bus 34%, bicycle 22%, walking 12%. Write a two-sentence overview, then one detail sentence explaining the change in the leading mode. Do not invent reasons or student totals.',
                answer: 'One possible overview is: “Overall, car travel became less common, while all three alternatives gained share. Buses overtook cars as the leading mode, and walking remained the least common option.” A supporting detail is: “Cars led buses by 18 percentage points in 2015 (48% versus 30%), but buses led by two points in 2025 (34% versus 32%).” Check the ranking in both years, the contrast and the unit. Other accurate wording is acceptable; a list of all eight values without a main pattern does not perform the same function.' },
            { key: 'transport-precision', skill: 'Percentage comparison accuracy', minutes: 6,
                question: 'The share travelling by car falls from 48% to 32%; the bicycle share rises from 12% to 22%. A report says: “Cars decreased by 16%, and exactly twice as many students cycled.” Identify both numerical or measurement errors and rewrite the statement accurately. The total number of students in each year is unknown.',
                answer: 'The car share falls by 16 percentage points; its relative decline is 16/48 × 100, approximately 33.3%. A 16% relative decline from 48% would instead leave 40.32%. Cycling rises by ten percentage points and nearly doubles in share; exactly double would be 24%. Student counts cannot be inferred when yearly population sizes are unknown. One repair is: “The proportion travelling by car fell by 16 percentage points to 32%, while the cycling share increased from 12% to 22%, nearly doubling.”' },
            { key: 'transport-full-report', skill: 'Complete visual report', minutes: 20,
                question: 'Write at least 150 words reporting a fictional college transport survey. Main mode shares in 2015 and 2025 respectively: car 48% and 32%; bus 30% and 34%; bicycle 12% and 22%; walking 10% and 12%. Summarise the main features and make relevant comparisons. Each year totals 100%. No total student counts or explanations are provided.',
                answer: TASK_ONE_TRANSPORT_MODEL + '\n\nReview: include an overview; support the change of leader with 48/30 and 32/34; compare the smaller categories; distinguish percentage points from relative percentages; use shares rather than unsupported counts. This model illustrates choices rather than predicting a band. Many other well-supported reports are possible.' },
        ] },
    { key: 'trend-criteria-revision', order: 2, title: 'Task 1 revision workshop: trends, four criteria and level differences', model: TASK_ONE_LIBRARY_MODEL,
        body: `# Trends, four criteria and level differences

## Read a changing trend before polishing language

Use this workshop after the bar-chart lesson. You will track a reversal, write a complete line-graph report and revise the same evidence for four different purposes. The graphic is original; every plotted value is also available in the accessible table.
${figure(TASK_ONE_LIBRARY_CHART)}
The unit is thousands of visits, not thousands of library members. A person can visit more than once. “35” on the chart therefore means 35,000 visits, not 35 visitors. The yearly observations do not reveal a monthly pattern. In particular, a line between two annual totals does not prove that visits changed smoothly each month.

## 1. Separate net change from the route taken

Read the points in order: 20, 35, 25 and 40 thousand. The period begins at 20,000 and ends at 40,000, so the total doubles. However, the intervening fall from 35,000 to 25,000 means the increase was not continuous or steady. Your overview needs both the overall direction and the interruption.

Worked example: a claim audit

Draft: “Library visits increased steadily from 20 to 40 visitors because the library improved.”

Repair: “Annual visits doubled from 20,000 to 40,000 overall, despite a decline in 2020.”

The repair fixes three independent problems: “steadily” contradicts the 2020 fall; the units are thousands of visits; and the chart does not supply a reason. Replacing “increased” with a more elaborate synonym would not fix any of those errors.

## 2. Give the reversal enough evidence

An effective detail paragraph explains the first rise and the temporary fall together. Then a second detail paragraph can report the recovery and final peak. The increases in 2018–2019 and 2020–2021 are equal at 15,000. Avoid calling either one uniquely the largest annual increase.

The 2020 figure remains 5,000 above the starting point, although it is 10,000 below the previous year. “Lower” therefore needs a comparator. Write “lower than in 2019”, not an ambiguous “the number was lower”. A sentence may contain true numbers yet still mislead if it hides what is being compared.

## Original model report

${TASK_ONE_LIBRARY_MODEL}

## 3. What the four criteria ask you to control

Task Achievement concerns whether the report fulfils the visual task. For this graph, check whether your overview captures both the net increase and reversal, and whether selected figures support those observations. Coherence and Cohesion concerns the route through the report: a reader should understand why the rise and fall sit together and how references connect sentences.

Lexical Resource concerns accurate word choices. “Visits”, “annual total”, “recovered” and “peak” have different jobs. Grammatical Range and Accuracy concerns sentence forms and their control. Combine evidence with a contrast or subordinate clause when it helps, but keep the dates, verb forms and punctuation correct. These are separate review passes, not four lists of impressive expressions.

## 4. How the public band levels differ

The following short paraphrases summarise selected distinctions in the public Task 1 descriptors. They are not a replacement scoring table. A short extract cannot establish a band; a complete response must be assessed across all criteria.

| Level | Selected features to recognise |
| --- | --- |
| Band 5 | Main features receive weak coverage; detail may be mechanical. Organisation is uneven, vocabulary limited and repetitive structures can produce distracting errors. |
| Band 6 | An overview is attempted and selected features have numerical support. Progression is generally clear, but linking, word precision and complex sentences may be inconsistent. |
| Band 7 | A clear overview groups data and identifies main patterns. Logical organisation, more precise vocabulary and varied sentences support frequent grammatical accuracy. |
| Band 8 | Features are selected and illustrated skilfully. Organisation reads easily, wording is flexible and precise, and most sentences are accurate, with occasional non-systematic lapses. |

These distinctions are paraphrased from the linked IELTS descriptors, updated May 2023. Band 6 does not mean “no overview”: the public wording expects an attempted relevant overview. Nor is a rare word or a long sentence an automatic route to a higher result.

## 5. Practise the differences with original revisions

These versions demonstrate individual writing choices, not scored samples. Treat them as steps in a revision process rather than examples guaranteed to earn Bands 5, 6, 7 or 8.

Worked example: task coverage and organisation

Version A: “In 2018 it was 20. Then it was 35. Then 25. Finally 40. The graph changed a lot.”

This records the sequence but omits units, the main pattern and any meaningful grouping. First add the unit and an overview: “Visits rose overall from 20,000 to 40,000, despite a fall in 2020.” Then group the early rise with the interruption and reserve the recovery for the next paragraph. This repairs coverage and progression before decoration.

Worked example: precision and controlled variety

Version B: “Visits increased a lot, but decreased a lot, and then increased a lot again.”

Revision: “After rising by 15,000 in 2019, visits fell by 10,000 the following year. They then recovered to a new high of 40,000 in 2021.”

The participle opening gives sequence; “they” has a clear noun to refer to; “by” describes a change and “to” describes an endpoint. The numbers replace vague repetition. This is useful variety because it expresses a relationship, not because the sentences are longer.

Worked example: refine an already accurate sentence

Earlier version: “Visits went up from 25,000 in 2020 to 40,000 in 2021, and that was higher than 35,000 in 2019.”

Revision: “A recovery to 40,000 in 2021 took annual visits above the previous peak of 35,000.”

The revision compresses a supported comparison and uses “previous peak” precisely. The earlier sentence is not automatically wrong or low-scoring. A whole report built from clear, accurate language can be more effective than one overloaded with strained alternatives such as “skyrocketed astronomically”.

## Self-check: revise before revealing the answers

1. Write an overview that includes both the net change and the interruption. Do not use “steadily”.
2. Calculate all three year-to-year changes. Is there one uniquely largest rise?
3. Repair “The amount of members reached 40 in 2021.”
4. Which criterion is most directly affected by omitting the overview? Which is affected by an unclear “this figure”? Explain without assigning an overall band.

## Answers

1. One possibility: “Annual library visits doubled over the period, although a fall in 2020 interrupted the rise. The final year recorded the highest total.”
2. Changes are +15,000, −10,000 and +15,000. The two rises are equal, so neither is uniquely largest.
3. “The number of visits reached 40,000 in 2021.” The chart does not measure members and the scale is thousands.
4. Missing the overall pattern directly weakens Task Achievement. An ambiguous reference directly weakens Coherence and Cohesion. A full assessment also considers other evidence across the response; neither error alone establishes the final band.

## 6. Apply four concrete review passes

First, match every trend word and number to the table. Second, label the purpose of each paragraph and check that your overview is visible. Third, replace one vague or inaccurate expression, rather than hunting for synonyms everywhere. Fourth, check agreement and tense in your longest sentence. When writing under time pressure, fix a false main trend before changing a correct common word.

Repeat the complete report in about 20 minutes after a break, using the chart rather than memorising the model. Compare your two attempts against the same four passes. Record a specific next action, such as “state the reversal in my overview”, instead of an unsupported predicted band.

## Official format and criteria references

${sourceLinks}

This workshop uses original fictional data and writing. No model or excerpt has an official examiner score; the public criteria guide revision rather than promise a result.`,
        questions: [
            { key: 'library-trend-audit', skill: 'Trend and scale accuracy', minutes: 6,
                question: 'Annual library visits were 20,000 in 2018, 35,000 in 2019, 25,000 in 2020 and 40,000 in 2021. A draft says: “Visitors rose steadily, and 2021 had the only increase of 15,000.” Identify the unsupported or false parts. Write a replacement overview and compare the two rising intervals.',
                answer: 'The variable is visits, not unique visitors; one person may make several visits. “Steadily” conflicts with the decline from 35,000 to 25,000 in 2020. The increases in 2018–2019 and 2020–2021 are both 15,000. One overview is: “Annual visits doubled overall, despite a temporary fall in 2020, and peaked in the final year.” A detail comparison is: “The final rise of 15,000 matched the increase between 2018 and 2019.” No monthly pattern or explanation is supported by these annual totals.' },
            { key: 'library-criterion-revision', skill: 'Criterion-based report revision', minutes: 8,
                question: 'A library records 20,000, 35,000, 25,000 and 40,000 annual visits in 2018, 2019, 2020 and 2021. Revise this extract: “It was 20. It became 35. This figure dropped. Everything got better because of new books.” Explain one repair for task coverage, one for cohesion, one for vocabulary and one for grammar. Do not give the extract a band score.',
                answer: 'Possible revision: “Annual visits rose from 20,000 in 2018 to 35,000 in 2019 before falling to 25,000 the following year. They recovered to 40,000 in 2021, so the final total was twice the starting figure.” Task coverage: add the scale, missing endpoint and overall comparison; remove the invented cause about books. Cohesion: “they” now refers clearly to visits and the dates establish sequence. Vocabulary: replace vague “everything got better” with the measurable “recovered”. Grammar: use controlled past-tense verbs and a subordinate phrase with “before”. A complete report still needs an introduction, overview and sufficient detail; this excerpt alone cannot establish an overall band.' },
            { key: 'library-full-report', skill: 'Complete trend report', minutes: 20,
                question: 'Write at least 150 words reporting annual visits to a fictional public library: 2018, 20 thousand; 2019, 35 thousand; 2020, 25 thousand; 2021, 40 thousand. Summarise the main features and make relevant comparisons. These are visit totals, not unique people; no monthly data or reasons for the changes are supplied.',
                answer: TASK_ONE_LIBRARY_MODEL + '\n\nReview: overview the net doubling and temporary fall; use thousands correctly; support the reversal with 35,000 and 25,000; identify the final peak; recognise that both rises equal 15,000. Check each criterion separately without converting this original practice into an official band prediction.' },
        ] },
];
