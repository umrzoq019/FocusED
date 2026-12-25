export const COMMAND_ITEMS = [
  { id: 'question-bank', group: 'Practice', title: 'Topical Question Bank', subtitle: 'Browse every topic by exam, subject, and paper', href: '/question-bank', keywords: 'topical mcq questions practice syllabus paper' },
  { id: 'past-papers', group: 'Practice', title: 'Past Paper Style Search', subtitle: 'Search Cambridge-style questions by syllabus code', href: '/exam-prep/past-papers', keywords: 'past papers cambridge 9702 9709 9700 9701 9618 search' },
  { id: 'mock-exams', group: 'Practice', title: 'Mock Exams Hub', subtitle: 'Timed practice tests and full simulations', href: '/mock-exams', keywords: 'mock exams timed simulator test' },
  { id: 'topic-practice', group: 'Practice', title: 'Topic Practice Runner', subtitle: 'Focused drill by topic with instant feedback', href: '/mock-exams/topic', keywords: 'topic drill runner mcq practice' },
  { id: 'sat-adaptive', group: 'Exams', title: 'Digital SAT (Adaptive)', subtitle: 'Adaptive SAT practice modules', href: '/mock-exams/sat/adaptive', keywords: 'sat dsat math reading writing adaptive' },
  { id: 'ielts', group: 'Exams', title: 'IELTS Practice', subtitle: 'Listening, reading, writing, and speaking', href: '/mock-exams/ielts', keywords: 'ielts academic general listening reading writing speaking' },
  { id: 'physics-9702', group: 'Exams', title: 'Physics 9702', subtitle: 'AS & A Level Physics exam practice', href: '/mock-exams/physics-9702', keywords: 'physics 9702 a-level as cambridge' },
  { id: 'cs-9618', group: 'Exams', title: 'Computer Science 9618', subtitle: 'AS & A Level CS exam practice', href: '/mock-exams/cs-9618', keywords: 'computer science cs 9618 cambridge binary pseudocode' },
  { id: 'uzbekistan', group: 'Exams', title: 'Uzbekistan National Exams', subtitle: 'Grade 4, 7, 9, 11, DTM & Presidential schools', href: '/mock-exams/uzbekistan', keywords: 'uzbekistan dtm bmb presidential school grade' },
  { id: 'mistake-log', group: 'Review', title: 'Mistake Log', subtitle: 'Track errors, recall drills, and weak topics', href: '/mistake-log', keywords: 'mistake log errors wrong answers taxonomy review' },
  { id: 'flashcards', group: 'Review', title: 'Flashcards', subtitle: 'Spaced repetition decks and key terms', href: '/flashcards', keywords: 'flashcards srs fsrs recall definitions decks' },
  { id: 'notes', group: 'Review', title: 'Study Notes', subtitle: 'Revision notes and saved takeaways', href: '/notes', keywords: 'notes revision summaries' },
  { id: 'study-plans', group: 'Review', title: 'Study Plans', subtitle: 'Structured weekly plans and exam milestones', href: '/study-plans', keywords: 'study plan schedule roadmap' },
  { id: 'study-room', group: 'Focus', title: 'Study Room (Live)', subtitle: 'Synced Pomodoro timer, presence, and chat', href: '/study-room', keywords: 'study room pomodoro timer live focus jitsi' },
  { id: 'assistant', group: 'Focus', title: 'FocusED AI', subtitle: 'Ask questions and get step-by-step explanations', href: '/assistant', keywords: 'ai assistant tutor explain mark scheme' },
  { id: 'national-library', group: 'Library', title: 'National Library', subtitle: 'Curated reference catalog and study links', href: '/national-library', keywords: 'library catalog reference books resources' },
  { id: 'resources', group: 'Library', title: 'Resources & Calculators', subtitle: 'Guides, formulas, and exam calculators', href: '/resources', keywords: 'resources calculators formula guides' },
  { id: 'language-tools', group: 'Library', title: 'STEM Glossary & Uzbek Script', subtitle: 'Bilingual EN/UZ/RU terms and Latin, Cyrillic & 2027 converter', href: '/resources/language-tools', keywords: 'stem glossary uzbek script latin cyrillic 2027 transliteration dictionary russian' },
  { id: 'offline-packs', group: 'Tools', title: 'Offline Subject Packs', subtitle: 'Download SHA-256 verified packs for zero-Wi-Fi study', href: '/offline-packs', keywords: 'offline packs download r2 cache sha256 zero wifi' },
  { id: 'worksheet-maker', group: 'Tools', title: 'Worksheet Maker (Local PDF)', subtitle: 'Splice local PDFs into QMS, QQ, or MS packs', href: '/worksheet-maker', keywords: 'worksheet pdf splicer qms qq ms byo vault local offline' },
  { id: 'exam-creator', group: 'Tools', title: 'Exam Creator', subtitle: 'Build custom quizzes and printable tests', href: '/exam-creator', keywords: 'exam creator teacher worksheet quiz builder' },
  { id: 'classes', group: 'Tools', title: 'Classrooms', subtitle: 'Join or manage classes and assignments', href: '/classes', keywords: 'classrooms classes teacher students b2b' },
  { id: 'university', group: 'Tools', title: 'University Hub', subtitle: 'Explore universities, selectivity, and score ranges', href: '/university', keywords: 'university admissions sat ranges selectivity' },
  { id: 'dashboard', group: 'Account', title: 'Dashboard', subtitle: 'Overview of progress, streaks, and next steps', href: '/dashboard', keywords: 'dashboard home overview progress' },
];

export function filterCommandItems(items = COMMAND_ITEMS, query = '') {
  const tokens = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return items;
  return items.filter(item => {
    const haystack = `${item.title} ${item.subtitle || ''} ${item.group || ''} ${item.keywords || ''}`.toLowerCase();
    return tokens.every(token => haystack.includes(token));
  });
}
