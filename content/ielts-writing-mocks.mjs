// Original FocusED Academic Writing papers. All data describe fictional studies.
export const IELTS_WRITING_REFERENCE = 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing';
export const ieltsWritingMocks = [
    {
        id: 'academic-writing-1', title: 'Academic Writing · Practice paper 1', minutes: 60,
        description: 'Compare changes in commuting, then discuss a city transport policy.',
        task1: {
            title: 'How students travelled to Westhaven College', minimumWords: 150, suggestedMinutes: 20,
            prompt: 'The bar chart shows the proportions of students using four main forms of transport to reach a fictional college in 2005 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
            visual: { type: 'bar', title: 'Main form of transport to college', unit: 'Percentage of students', categories: ['Bus', 'Car', 'Bicycle', 'Walking'], series: [{ name: '2005', values: [42, 36, 14, 8] }, { name: '2025', values: [28, 24, 30, 18] }] },
            review: ['Give an overview of the broad shift from motorised travel towards cycling and walking.', 'Compare the largest and smallest shares and support the changes with selected figures.', 'Distinguish a percentage-point change from a percentage change; do not invent reasons for the pattern.'],
        },
        task2: {
            title: 'Planning city transport', minimumWords: 250, suggestedMinutes: 40,
            prompt: 'Some people believe that city governments should spend more money making public transport reliable than building new roads. To what extent do you agree or disagree? Give reasons for your answer and include relevant examples from your own knowledge or experience.',
            review: ['Make your degree of agreement clear and keep it consistent throughout the essay.', 'Develop reasons about transport reliability and road investment, rather than only listing advantages.', 'Use relevant examples and acknowledge a reasonable limitation or alternative when it strengthens your argument.'],
        },
    },
    {
        id: 'academic-writing-2', title: 'Academic Writing · Practice paper 2', minutes: 60,
        description: 'Report a library’s changing use, then consider the purpose of university study.',
        task1: {
            title: 'Use of a local library and its website', minimumWords: 150, suggestedMinutes: 20,
            prompt: 'The line graph shows annual visits to a fictional town library and its website in five selected years. Figures are given in thousands of visits. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
            visual: { type: 'line', title: 'Annual library visits', unit: 'Thousands of visits', categories: ['2015', '2017', '2019', '2021', '2023'], series: [{ name: 'Library building', values: [18, 22, 25, 15, 31] }, { name: 'Library website', values: [12, 19, 29, 42, 54] }] },
            review: ['Contrast the continuous rise in website visits with the building’s dip and later recovery.', 'Notice that the website overtakes the building between the 2017 and 2019 observations.', 'Describe the figures as visits, not unique visitors, and avoid assigning a cause not shown in the data.'],
        },
        task2: {
            title: 'What should universities teach?', minimumWords: 250, suggestedMinutes: 40,
            prompt: 'Some people think universities should concentrate on academic knowledge, while others believe they should give students more practical skills for employment. Discuss both views and give your own opinion. Give reasons for your answer and include relevant examples from your own knowledge or experience.',
            review: ['Discuss a reasoned case for each view and state your own position.', 'Explain how academic understanding and employment skills can support or compete with each other.', 'Develop a small number of connected arguments; avoid relying on unsupported claims about every university or employer.'],
        },
    },
    {
        id: 'academic-writing-3', title: 'Academic Writing · Practice paper 3', minutes: 60,
        description: 'Compare household budgets, then evaluate the growth of remote working.',
        task1: {
            title: 'Changes in household spending', minimumWords: 150, suggestedMinutes: 20,
            prompt: 'The table shows how households in a fictional region divided their total spending among five categories in 2010 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
            visual: { type: 'table', title: 'Share of total household spending', unit: 'Percentage of total spending', categories: ['Housing', 'Food', 'Transport', 'Leisure', 'Other'], series: [{ name: '2010', values: [30, 25, 15, 12, 18] }, { name: '2025', values: [34, 18, 16, 14, 18] }] },
            review: ['Identify housing as the largest category in both years and food as the largest decline.', 'Group increases and unchanged categories rather than writing an isolated sentence for every cell.', 'The table shows budget shares, so it cannot establish whether the amount of money spent increased.'],
        },
        task2: {
            title: 'Working away from the office', minimumWords: 250, suggestedMinutes: 40,
            prompt: 'More people now work from home for at least part of the week. Do the advantages of this change outweigh the disadvantages? Give reasons for your answer and include relevant examples from your own knowledge or experience.',
            review: ['Give a clear judgement about the balance of advantages and disadvantages.', 'Develop consequences for people and organisations using specific, relevant examples.', 'Address a genuine disadvantage as well as a benefit, and explain how you weigh them.'],
        },
    },
];

export const findWritingMock = id => ieltsWritingMocks.find(mock => mock.id === id);
export const writingRubric = [
    { id: 'task', label: 'Task achievement / response', detail: 'Task 1: accurate selection, overview and comparisons. Task 2: a clear position with relevant, developed support.' },
    { id: 'coherence', label: 'Coherence and cohesion', detail: 'Logical progression, purposeful paragraphs and clear connections between ideas.' },
    { id: 'lexical', label: 'Lexical resource', detail: 'Appropriate, precise vocabulary with control of word choice, spelling and word formation.' },
    { id: 'grammar', label: 'Grammatical range and accuracy', detail: 'A suitable range of sentence structures, accurate grammar and controlled punctuation.' },
];
