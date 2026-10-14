export const INITIAL_UNIVERSITIES = [
    {
        id: 'uni_mit',
        name: 'MIT',
        location: 'Cambridge, MA, USA',
        rank: 1,
        tuition: '$59,750',
        scholarship: '100% need-blind (Full ride)',
        requirements: 'SAT 1540+, TOEFL 100+',
        type: 'Private Research',
        stats: '7.3% Accept Rate',
        tags: ['Engineering', 'CS', 'AI'],
        description: 'World-renowned for research and education in science and technology.'
    },
    {
        id: 'uni_stanford',
        name: 'Stanford University',
        location: 'Stanford, CA, USA',
        rank: 2,
        tuition: '$62,484',
        scholarship: 'Full tuition for <$150k income',
        requirements: 'SAT 1500+, High GPA',
        type: 'Private Research',
        stats: '3.9% Accept Rate',
        tags: ['Tech', 'Entrepreneurship'],
        description: 'Leading research university near Silicon Valley.'
    },
    {
        id: 'uni_oxford',
        name: 'Oxford University',
        location: 'Oxford, UK',
        rank: 3,
        tuition: '£30,000+',
        scholarship: 'Rhodes, Clarendon',
        requirements: 'A*A*A, IELTS 7.5+',
        type: 'Public Research',
        stats: '17% Accept Rate',
        tags: ['Tradition', 'Classic', 'Politics'],
        description: 'The oldest university in the English-speaking world.'
    },
    {
        id: 'uni_harvard',
        name: 'Harvard University',
        location: 'Cambridge, MA, USA',
        rank: 4,
        tuition: '$54,269',
        scholarship: 'Full ride <$85k income',
        requirements: 'SAT 1550+, Holistic Review',
        type: 'Ivy League',
        stats: '3.1% Accept Rate',
        tags: ['Law', 'Business', 'Liberal Arts'],
        description: 'Prestigious Ivy League institution with world-class faculty.'
    },
    {
        id: 'uni_nus',
        name: 'Nat. University of Singapore',
        location: 'Singapore',
        rank: 11,
        tuition: '$30,000 SGD',
        scholarship: 'ASEAN Scholarship, Science & Tech',
        requirements: 'High IB/SAT, IELTS 7.0',
        type: 'Public Research',
        stats: '25% Accept Rate',
        tags: ['Asia', 'Global Hub', 'Business'],
        description: 'Top university in Asia focusing on global perspectives.'
    }
];

export const INITIAL_PREP_SUBJECTS = [
    { id: 'sub_alevel_bio', examType: 'A-level', name: 'Biology' },
    { id: 'sub_alevel_chem', examType: 'A-level', name: 'Chemistry' },
    { id: 'sub_sat_math', examType: 'SAT', name: 'Math (Digital)' },
    { id: 'sub_sat_rw', examType: 'SAT', name: 'Reading & Writing' },
    { id: 'sub_igcse_math', examType: 'IGCSE', name: 'Mathematics (Extended)' },
    { id: 'sub_igcse_phys', examType: 'IGCSE', name: 'Physics' },
    { id: 'sub_ib_math', examType: 'IB', name: 'Mathematics AA SL/HL' },
    { id: 'sub_ib_phys', examType: 'IB', name: 'Physics SL/HL' },
    { id: 'sub_ielts_acad', examType: 'IELTS', name: 'Academic' },
    { id: 'sub_duolingo', examType: 'Duolingo', name: 'English Test' },
    { id: 'sub_ap_calc', examType: 'AP', name: 'Calculus AB/BC' },
    { id: 'sub_ap_phys', examType: 'AP', name: 'Physics 1/C' }
];

export const INITIAL_PREP_UNITS = [
    // A-level Bio
    { id: 'unit_ab_cell', subjectId: 'sub_alevel_bio', name: 'Cell Structure & Organelles' },
    { id: 'unit_ab_mol', subjectId: 'sub_alevel_bio', name: 'Biological Molecules' },
    // SAT Math
    { id: 'unit_sat_alg', subjectId: 'sub_sat_math', name: 'Heart of Algebra' },
    // AP Calc
    { id: 'unit_ap_limits', subjectId: 'sub_ap_calc', name: 'Limits & Continuity' }
];

export const INITIAL_PREP_MATERIALS = [
    { id: 'mat_1', unitId: 'unit_ab_cell', title: 'Cell Organelles Summary Sheet', type: 'PDF' },
    { id: 'mat_2', unitId: 'unit_sat_alg', title: 'Linear Equations Masterclass', type: 'Video' }
];

export const INITIAL_PREP_QUESTIONS = [
    { id: 'q_ab_1', unitId: 'unit_ab_cell', question: 'Which organelle is responsible for the synthesis of lipids?', answer: 'Smooth Endoplasmic Reticulum (SER)' },
    { id: 'q_sat_1', unitId: 'unit_sat_alg', question: 'If 3x + 10 = 25, what is the value of 2x?', answer: '10 (x=5, so 2*5=10)' },
    { id: 'q_ap_1', unitId: 'unit_ap_limits', question: 'What is the limit of (sin x)/x as x approaches 0?', answer: '1' }
];
