// Primary sources reviewed 21 October 2026. Additive IDs preserve prior facts and administrator edits.
const checked = '2026-10-21T00:21:43.013Z';
const theNews = 'https://www.timeshighereducation.com/news/world-university-rankings-2027-results-announced';
const ethNews = 'https://ethz.ch/de/news-und-veranstaltungen/eth-news/news/2026/09/die-eth-zuerich-gehoert-im-the-ranking-weiterhin-zu-den-besten-universitaeten-der-welt.html';
const rankings = [
    ['uni_oxford', 1], ['uni_mit', 2], ['uni_stanford', 3, true], ['uni_scorecard_186131', 3, true], ['uni_cambridge', 5],
    ['uni_harvard', 6], ['uni_caltech', 7], ['uni_imperial', 8], ['uni_berkeley', 9, true], ['uni_yale', 9, true],
    ['uni_tsinghua', 11], ['uni_peking', 13], ['uni_nus', 15], ['uni_eth', 12, false, ethNews], ['uni_epfl', 36, false, ethNews],
];
export const universityUpdates2026 = rankings.map(([id, rank, tied = false, source = theNews]) => ({
    id: `the_2027_20261021_${id}`, university_id: id, metric: 'ranking', value_text: `${tied ? '=' : '#'}${rank}`,
    numeric_value: rank, unit: 'rank', period: '2027', provider: 'Times Higher Education World University Rankings',
    source_url: source, verified_at: checked, published: true,
    notes: 'Overall institutional world ranking, 2027 edition, published September 2026. A partial set of independently verified profiles, not the complete table. Separate from QS and subject rankings; not a measure of individual admission chances.',
}));
const cost = (id, universityId, metric, valueText, numericValue, source, notes) => ({ id, university_id: universityId, metric, value_text: valueText, numeric_value: numericValue, unit: 'USD', period: '2026–2027 academic year', provider: universityId === 'uni_mit' ? 'MIT Student Financial Services' : 'Harvard College Financial Aid', source_url: source, verified_at: checked, notes, published: true });
universityUpdates2026.push(
    cost('mit_2026_27_tuition_20261021', 'uni_mit', 'tuition', '$66,720 per academic year', 66720, 'https://sfs.mit.edu/cost-of-attendance-class-of-2030/', 'Undergraduate tuition before financial aid; living costs and other expenses are additional.'),
    cost('mit_2026_27_total_20261021', 'uni_mit', 'total_cost', '$92,760 per academic year before aid', 92760, 'https://sfs.mit.edu/cost-of-attendance-class-of-2030/', 'Published undergraduate student budget before financial aid. Travel varies by home location and is additional; confirm health insurance and personal circumstances.'),
    cost('harvard_2026_27_tuition_20261021', 'uni_harvard', 'tuition', '$62,226 per academic year', 62226, 'https://college.harvard.edu/financial-aid/how-aid-works', 'Undergraduate tuition only, before aid. Fees, living expenses, transport and potentially health insurance are additional.'),
    cost('harvard_2026_27_total_20261021', 'uni_harvard', 'total_cost', '$95,134–$100,134 per academic year before aid', null, 'https://college.harvard.edu/financial-aid/how-aid-works', 'Published cost range depends on transport. Required health insurance of $4,954 is additional unless waived. The range is not reduced to a single number for budget matching.'),
);
