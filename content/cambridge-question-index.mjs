// Publisher links and independently written topic labels. No question text is hosted here.
const publisher = 'https://www.cambridgeinternational.org/Images/';
const papers = [
    { code: '9709', level: 'as', title: 'AS Mathematics', paper: '11', year: 2024, session: 'May/June',
        file: '567744-june-2024-question-paper-11.pdf', scheme: '567738-june-2024-mark-scheme-paper-11.pdf', topics: [
            [1, 2, 'Completing the square', 'medium', 'quadratic vertex turning point'],
            [3, 4, 'Binomial coefficients', 'medium', 'expansion powers coefficient choose'],
            [5, 6, 'Trigonometric identities', 'hard', 'sine cosine tangent proof'],
            [8, 10, 'Arithmetic progressions', 'medium', 'sequence series common difference'],
            [10, 14, 'Circle and straight-line geometry', 'hard', 'coordinates intersection circle equations gradient'],
        ] },
    { code: '0580', level: 'igcse', title: 'IGCSE Mathematics', paper: '02', year: 2025, session: 'Specimen',
        file: '663664-2025-specimen-paper-2.pdf', topics: [
            [1, 3, 'Powers of decimals', 'easy', 'square indices place value'],
            [2, 3, 'Significant figures', 'easy', 'rounding approximation accuracy'],
            [3, 3, 'Currency conversion', 'easy', 'exchange rate proportion money'],
            [5, 4, 'Area unit conversion', 'easy', 'square metres square centimetres metric'],
            [6, 4, 'Density and units', 'medium', 'mass volume cuboid'],
            [9, 5, 'Number sequences', 'medium', 'patterns nth term progression'],
            [11, 6, 'Fractional indices', 'medium', 'roots powers exponents'],
            [12, 6, 'Standard form', 'medium', 'scientific notation powers ten'],
            [13, 7, 'Angles of regular polygons', 'medium', 'interior exterior angle sides geometry'],
            [14, 7, 'Averages and range', 'hard', 'mode median mean statistics dispersion'],
            [16, 9, 'Grouped data and cumulative frequency', 'hard', 'distribution quartiles median graph'],
            [18, 12, 'Functions and notation', 'hard', 'function composition inverse'],
            [20, 13, 'Proportional relationships', 'medium', 'variation direct inverse'],
            [23, 15, 'Algebraic fractions', 'hard', 'rational expressions common denominator'],
            [24, 16, 'Quadratic in completed-square form', 'hard', 'vertex turning point minimum completing the square'],
        ] },
    { code: '9702', level: 'as', title: 'AS Physics', paper: '02', year: 2022, session: 'Specimen',
        file: '554386-2022-specimen-paper-2.pdf', topics: [
            [1, 3, 'Wave speed and units', 'medium', 'dimensional analysis quantities transverse waves string'],
            [2, 4, 'Projectile motion', 'hard', 'acceleration kinematics velocity trajectory components'],
            [3, 6, 'Forces, spring energy and momentum', 'hard', 'Newton dynamics kinetic elastic work impulse conservation'],
            [4, 10, 'Transverse wave properties', 'medium', 'oscillation wave energy frequency wavelength'],
            [5, 12, 'Polarisation and intensity', 'hard', 'light wave polariser Malus transmission'],
            [6, 14, 'Resistors and circuit power', 'hard', 'potential difference resistance current thermistor series parallel'],
            [7, 16, 'Beta-plus decay', 'medium', 'nuclear physics positron proton particle quarks'],
        ] },
];
export const cambridgeQuestions = papers.flatMap(({ topics, file, scheme, ...paper }) =>
    topics.map(([number, page, topic, difficulty, aliases]) => ({
        ...paper, id: [paper.code, paper.paper, paper.year, number].join('-'), number, topic, difficulty, aliases,
        url: publisher + file + '#page=' + page, schemeUrl: scheme ? publisher + scheme : null,
    })));
