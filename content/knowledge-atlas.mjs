// The FocusED knowledge atlas: what a student learns, arranged by subject and strand rather than by exam.
// An exam is a lens over the atlas: it lists which concepts that exam tests. One concept is learned once
// and counts toward every exam that tests it. The exam mappings are broad syllabus coverage, checked
// against each board's published content outline; they are not a statement of question weighting.

export const ATLAS_VERSION = 'atlas-2026-12-14';

/** Exam lenses: id, short label, and where its preparation library lives. */
export const ATLAS_EXAMS = [
    { id: 'sat', label: 'SAT', href: '/exam-prep/sat' },
    { id: 'ielts', label: 'IELTS', href: '/exam-prep/ielts' },
    { id: 'dtm', label: 'DTM', href: '/exam-prep/dtm' },
    { id: 'igcse', label: 'IGCSE', href: '/exam-prep/igcse' },
    { id: 'a-level', label: 'A Level', href: '/exam-prep/a-level' },
    { id: 'ap', label: 'AP', href: '/exam-prep/ap' },
    { id: 'ib', label: 'IB', href: '/exam-prep/ib' },
];

const c = (id, name, can, exams, guide = null) => ({ id, name, can, exams: exams.split(' '), guide });

/** Subjects, each with strands of concepts. `can` says what the student can do once they know it. */
export const ATLAS_SUBJECTS = [
    {
        id: 'mathematics', name: 'Mathematics', strands: [
            { name: 'Algebra', concepts: [
                c('linear-equations', 'Linear equations', 'Solve for an unknown and check the answer makes sense.', 'sat dtm igcse ib', 'linear-equations'),
                c('simultaneous-equations', 'Simultaneous equations', 'Find where two conditions are both true.', 'sat dtm igcse a-level'),
                c('quadratics', 'Quadratics', 'Factorise, complete the square and read a parabola.', 'sat dtm igcse a-level ib', 'ib-aa-quadratic-graphs'),
                c('functions', 'Functions and graphs', 'Move between a rule, a table and a graph.', 'sat dtm igcse a-level ap ib'),
                c('exponentials', 'Exponentials and logarithms', 'Model growth and decay, and undo it with logs.', 'sat dtm igcse a-level ib'),
            ] },
            { name: 'Ratio, data and chance', concepts: [
                c('ratio-percent', 'Ratio and percentage', 'Scale quantities and compare changes fairly.', 'sat dtm igcse'),
                c('statistics', 'Statistics', 'Summarise data and say what a spread means.', 'sat igcse a-level ap ib'),
                c('probability', 'Probability', 'Count outcomes and combine chances.', 'sat dtm igcse a-level ib'),
            ] },
            { name: 'Geometry and trigonometry', concepts: [
                c('shape-measure', 'Shape, area and volume', 'Measure plane and solid figures.', 'sat dtm igcse'),
                c('trigonometry', 'Trigonometry', 'Find lengths and angles in any triangle.', 'sat dtm igcse a-level ap ib'),
                c('vectors', 'Vectors', 'Describe movement and position with direction.', 'dtm igcse a-level ib'),
            ] },
            { name: 'Calculus', concepts: [
                c('limits', 'Limits and continuity', 'Say what a function approaches, even where it is undefined.', 'ap ib'),
                c('differentiation', 'Rates of change', 'Find how fast one quantity changes with another.', 'a-level ap ib', 'rates-of-change'),
                c('integration', 'Integration', 'Add up a changing quantity to find a total.', 'a-level ap ib'),
            ] },
        ],
    },
    {
        id: 'english', name: 'English', strands: [
            { name: 'Reading', concepts: [
                c('reading-evidence', 'Reading for evidence', 'Point to the exact words that support an answer.', 'sat ielts', 'reading-evidence'),
                c('words-in-context', 'Words in context', 'Work out what a word means in the sentence it sits in.', 'sat ielts'),
                c('text-structure', 'Text structure and purpose', 'Say why a writer put a paragraph where it is.', 'sat ielts'),
            ] },
            { name: 'Writing', concepts: [
                c('sentence-boundaries', 'Sentence boundaries and punctuation', 'Join and separate clauses correctly.', 'sat ielts'),
                c('describing-data', 'Describing data', 'Report the main trends in a chart without listing every number.', 'ielts'),
                c('argument-essay', 'Building an argument', 'State a position and support it paragraph by paragraph.', 'ielts'),
            ] },
            { name: 'Listening and speaking', concepts: [
                c('listening-detail', 'Listening for detail', 'Catch names, numbers and corrections the first time.', 'ielts'),
                c('extended-speaking', 'Speaking at length', 'Talk for two minutes with a clear structure.', 'ielts'),
            ] },
        ],
    },
    {
        id: 'physics', name: 'Physics', strands: [
            { name: 'Mechanics', concepts: [
                c('forces-pressure', 'Forces, density and pressure', 'Explain why things float, sink and stay still.', 'dtm igcse a-level ap ib', 'forces-density-pressure'),
                c('kinematics', 'Motion and kinematics', 'Use displacement, velocity and acceleration graphs.', 'dtm igcse a-level ap ib'),
                c('circular-motion', 'Motion in a circle', 'Find the force that keeps something turning.', 'a-level ap ib', 'motion-in-a-circle'),
                c('energy-power', 'Energy, work and power', 'Track where energy goes in a system.', 'dtm igcse a-level ap ib'),
            ] },
            { name: 'Fields and waves', concepts: [
                c('electric-circuits', 'Electric circuits', 'Predict current and voltage in series and parallel.', 'dtm igcse a-level ap ib'),
                c('waves', 'Waves', 'Relate speed, frequency and wavelength.', 'dtm igcse a-level ib'),
            ] },
        ],
    },
    {
        id: 'chemistry', name: 'Chemistry', strands: [
            { name: 'Quantitative chemistry', concepts: [
                c('moles', 'Moles and stoichiometry', 'Turn a balanced equation into masses you can weigh.', 'dtm igcse a-level ap ib', 'moles-and-equations'),
                c('equilibrium', 'Equilibrium and Kc', 'Predict which way a reversible reaction shifts.', 'a-level ap ib', 'equilibrium-constant-kc'),
                c('reaction-rates', 'Rates of reaction', 'Explain what speeds a reaction up.', 'dtm igcse a-level ap ib'),
            ] },
            { name: 'Structure', concepts: [
                c('bonding', 'Bonding and structure', 'Link how atoms bond to how a substance behaves.', 'dtm igcse a-level ap ib'),
                c('periodic-table', 'The periodic table', 'Read trends across periods and down groups.', 'dtm igcse a-level ap ib'),
            ] },
        ],
    },
    {
        id: 'biology', name: 'Biology', strands: [
            { name: 'Cells', concepts: [
                c('membranes', 'Membranes and transport', 'Explain how substances cross into and out of cells.', 'dtm igcse a-level ap ib', 'membranes-and-transport'),
                c('enzymes', 'Enzymes', 'Predict how temperature and pH change a reaction rate.', 'dtm igcse a-level ap ib', 'enzymes-and-reaction-rate'),
            ] },
            { name: 'Inheritance', concepts: [
                c('genetics', 'Genetics and inheritance', 'Predict offspring from parent genotypes.', 'dtm igcse a-level ap ib'),
                c('dna-protein', 'DNA and protein synthesis', 'Follow a gene from DNA to a working protein.', 'dtm igcse a-level ap ib'),
            ] },
        ],
    },
    {
        id: 'computing', name: 'Computer science', strands: [
            { name: 'Thinking like a programmer', concepts: [
                c('algorithms', 'Algorithms and pseudocode', 'Write steps a computer can follow, then trace them.', 'igcse a-level ap'),
                c('data-representation', 'Data representation', 'Convert between binary, hexadecimal and text.', 'igcse a-level ap'),
                c('programming', 'Programming fundamentals', 'Use variables, loops and functions to solve a problem.', 'igcse a-level ap'),
            ] },
        ],
    },
];

/** Every concept, flattened, with its subject and strand attached. */
export const ATLAS_CONCEPTS = ATLAS_SUBJECTS.flatMap(subject => subject.strands.flatMap(strand => strand.concepts.map(concept => ({ ...concept, subject: subject.name, subjectId: subject.id, strand: strand.name }))));

export const atlasExam = id => ATLAS_EXAMS.find(exam => exam.id === id) || null;

/** Concepts a given exam tests, in atlas order. */
export const conceptsForExam = examId => ATLAS_CONCEPTS.filter(concept => concept.exams.includes(examId));

/** Where a learner studies a concept: its lesson when there is one, otherwise the exam's preparation library. */
export function conceptHref(concept, examId = concept.exams[0]) {
    if (concept.guide) return '/learn/' + concept.guide;
    return (atlasExam(examId) || atlasExam(concept.exams[0]))?.href || '/exam-prep';
}
