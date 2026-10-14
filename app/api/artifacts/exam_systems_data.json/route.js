export async function GET(req) {
  return Response.json({
    exams: [
      {
        id: 'ielts_academic',
        name: 'IELTS Academic',
        prep_tips: [
          'Practice time management — aim for 60 seconds per question in Reading.',
          'Familiarize yourself with all 11 question types in Reading section.',
          'For Writing Task 1, practice describing charts, graphs, and diagrams accurately.',
          'Writing Task 2: Plan your essay structure (introduction, 2-3 body paragraphs, conclusion) before writing.',
          'Listening: Practice with different English accents (British, Australian, American).',
          'Speaking: Record yourself answering sample questions and review fluency and pronunciation.',
          'Take full practice tests under timed conditions at least 3 times before the exam.'
        ]
      },
      {
        id: 'sat',
        name: 'SAT Digital',
        prep_tips: [
          'Master the digital interface using College Board\'s Bluebook app.',
          'Focus on Reading & Writing: practice evidence-based reading and grammar.',
          'Math: Review algebra, problem-solving, and data analysis topics.',
          'Use the process of elimination for multiple-choice questions.',
          'Practice with a calculator and without — Know which sections allow calculators.',
          'Read questions carefully — many SAT questions include "except" or "NOT" traps.',
          'Aim for consistent timed practice: 33 minutes per Reading & Writing module, 35 minutes per Math module.'
        ]
      },
      {
        id: 'alevel_bio',
        name: 'A-Level Biology',
        prep_tips: [
          'Master key topics: cell biology, biochemistry, genetics, ecology, and evolution.',
          'Practice drawing and labeling diagrams (e.g., cell organelles, heart structure).',
          'Learn command terms: "explain", "describe", "compare", "evaluate" — each requires a different response style.',
          'Use past papers from your exam board (CIE, AQA, Edexcel) for targeted practice.',
          'Memorize key definitions and formulas (e.g., magnification formula).',
          'For 6-mark questions, use the "Point-Evidence-Explain" structure.'
        ]
      },
      {
        id: 'alevel_chem',
        name: 'A-Level Chemistry',
        prep_tips: [
          'Focus on physical chemistry: moles, energetics, kinetics, and equilibrium.',
          'Practice calculations extensively — mole calculations, concentration, and titration.',
          'Organic chemistry: learn functional group reactions and mechanisms.',
          'Use the "ICE" table method for equilibrium calculations.',
          'Practice writing balanced equations for redox reactions.',
          'Review practical skills: titration, distillation, and identification of ions.'
        ]
      },
      {
        id: 'ib_math_aa',
        name: 'IB Mathematics AA',
        prep_tips: [
          'Understand the difference between SL and HL — HL includes additional topics (calculus, proofs).',
          'Practice using the GDC (graphing display calculator) efficiently.',
          'Internal Assessment (IA): Start early, choose a topic that interests you, and focus on mathematical communication.',
          'Master core topics: functions, trigonometry, calculus, statistics, and probability.',
          'Paper 3 (HL only): Practice extended problem-solving under time pressure.',
          'Review the formula booklet regularly so you know what is and isn\'t provided.'
        ]
      },
      {
        id: 'ap_calc_ab',
        name: 'AP Calculus AB',
        prep_tips: [
          'Master limits, derivatives, and integrals — these form 90% of the exam.',
          'Practice Free Response Questions (FRQs) — they count for 50% of your score.',
          'Learn to use your graphing calculator for numerical integration and solving equations.',
          'Review the Fundamental Theorem of Calculus thoroughly.',
          'Practice related rates and optimization problems — these are common FRQ topics.',
          'Take full-length practice exams to build stamina.'
        ]
      }
    ]
  });
}