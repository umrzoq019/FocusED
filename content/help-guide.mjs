// Help centre content. Text is plain data so it can be tested; [label](href) marks a link.
// Keep statements to what the platform does today (see docs/user-guide.md).
export const helpUpdated = '6 December 2026';

export const helpRoles = [
    { id: 'learner', title: 'Learner', steps: [
        'Register, choose the student role and sign in.',
        'Pick a **focus** in the sidebar (for example SAT, IELTS or AS / A level) so the menu shows only what you need.',
        'Open **My courses**, enrol in a course and start the first lesson. Your place is saved.',
        'Use **Exam preparation** to practise a topic, then **Flashcards** and the **Mistake log** to review.',
    ] },
    { id: 'teacher', title: 'Teacher', steps: [
        'Register with the teacher role and enter your school name.',
        'Create or join a class under **Classrooms**.',
        'Build a paper in **Exam creator**, publish it to the class and decide when results are released.',
        'Schedule sessions with an external meeting link.',
    ] },
    { id: 'parent', title: 'Parent', steps: [
        'Request access from the **Parent portal**.',
        'Ask your child to approve the request from their profile.',
        'Follow course progress and released classroom results.',
    ] },
];

export const helpQuestions = [
    { q: 'A menu item is missing from my sidebar.', a: 'The sidebar shows only what applies to your role, permissions and selected focus. Change the focus selector (for example to **All learning**) before assuming something is unavailable.' },
    { q: 'The password reset email has not arrived.', a: 'Reset email depends on the project’s mail delivery and is not guaranteed. Check your spam folder, then use [Contact](/contact) and tell us which email address you registered with.' },
    { q: 'The sidebar says “Connection needs attention”.', a: 'Check your internet connection and reload the page. If it stays, contact us with the page you were on.' },
    { q: 'An AI answer or generated question looks wrong.', a: 'AI can make mistakes. Check it against your lesson or a teacher, and read every generated question and mark scheme before using a paper. See [Responsible AI](/responsible-ai).' },
    { q: 'Can I get a predicted SAT score or IELTS band?', a: 'The full adaptive SAT mock shows a FocusED practice estimate. Individual SAT modules show raw marks. IELTS practice does not predict a band.' },
    { q: 'My study timer session was not counted.', a: 'An expired session that you left is not credited automatically. Start a new session in the Study room.' },
];

export const helpSections = [
    { id: 'account', title: 'Signing up, signing in and language', blocks: [
        { type: 'ul', items: [
            '**Register** at [/register](/register). Choose your role. Teachers must enter a school name.',
            '**Sign in** at [/login](/login). Use **Forgot password** if needed; the reset link returns you to the reset page.',
            'Google and phone sign-in are not active yet. Use the sign-in methods shown on the page.',
            'The interface is available in English, Uzbek, Russian, Korean and Chinese. Lessons are taught in English, so a translated menu does not mean a translated lesson.',
            'The sidebar status shows **Cloud connected**, **Loading cloud data…** or **Connection needs attention**.',
        ] },
    ] },
    { id: 'sidebar', title: 'Finding your way: the sidebar', blocks: [
        { type: 'p', text: 'The sidebar groups the workspace. What you see depends on your role, your permissions and your selected focus.' },
        { type: 'table', head: ['Section', 'Items'], rows: [
            ['Core', 'Dashboard. Administrators also see Admin Hub; parents see Parent portal.'],
            ['Learning (Teaching for teachers)', 'My courses, Classrooms, Exam creator and Exam checker, Exam preparation, Study plans, Flashcards, Study room, Notes, AI assistant.'],
            ['Community', 'University, Community, Notices, Messages.'],
            ['Progress', 'My metrics, Archive, Mistake log (not shown to teachers).'],
            ['Settings', 'Contact, Premium. Your profile is at the bottom of the sidebar.'],
        ] },
        { type: 'p', text: '**Focus selector.** Choose All learning, SAT, IELTS, AS / A level, AP, IGCSE, IB, BMB / DTM, Classrooms or University preparation. The choice is remembered for your account. Teachers do not see Exam preparation, Study plans or Flashcards.' },
        { type: 'p', text: 'On a phone, open the menu with the menu button; keyboard focus stays inside the open menu until you close it.' },
    ] },
    { id: 'learning', title: 'Learning', blocks: [
        { type: 'dl', items: [
            ['My courses', 'Search the course list, enrol, and continue where you stopped. Lesson progress is saved to your account.'],
            ['Lessons', 'Each lesson separates teaching, worked examples and recall practice. Guided mode walks through a lesson in parts and lets you check answers as you go. Try each example before opening its steps.'],
            ['Exam preparation', 'Choose a qualification, then a subject and unit. Each topic offers Study, Practise and Create worksheet. Official past papers are links to publisher sites, labelled separately from FocusED’s own practice; FocusED does not host them and does not provide every paper.'],
            ['SAT and IELTS rooms', 'Take the [full adaptive SAT mock](/mock-exams/sat/adaptive) for four timed modules and a FocusED practice estimate. Individual SAT modules show raw marks. IELTS includes Reading practice, short Listening drills, Task 1 charts and tables, and Writing models. A draft you are working on is recovered in the same tab for up to 24 hours.'],
            ['Mock report generator', 'For teachers and learning centres. Open [Mock exam report generator](/mock-exams/report), paste an answer key and your students’ answers, and get marks, weak topics and a one-page report for each student, plus a short message for parents in English, Uzbek or Russian. It runs in your browser, uploads nothing and keeps nothing after you close the page. Results are raw marks from one test, not a predicted score.'],
            ['Class report for an assigned summative', 'Teachers can open the **Reports** tab of a classroom, or any summative in it, and choose **Class report**. It uses the marks already saved there, including partial marks, so it works after the summative has been assigned, submitted and marked. You get the class overview, each student’s topic, subtopic and knowledge-versus-application results, their rank in the class, a printable page and a parent message in English, Uzbek or Russian. Provisional AI marks are included and labelled until you confirm them. Students who have not submitted are listed separately and are not counted as zero. Newly generated exams tag every question with a subtopic and skill; for older exams you can add tags on the report page, which are kept on your device. Students never see the class report.'],
            ['SAT skills map', 'On the [SAT practice centre](/mock-exams/sat), each finished module updates a map of the eight official SAT domains. Every domain shows a level (Not started, Attempted, Familiar, Proficient or Mastered), how many answers it is based on, a link to the lesson and one suggested next step. Levels use your six most recent modules in each domain and count unanswered questions as incorrect. The map is saved in this browser only, for your account or as a guest, and “Clear saved results” removes it. It describes recent practice, not a predicted SAT score. Each domain also links to a short drill: about eight original questions on that one domain, in two to four sets. The map offers the first set you have not finished yet.'],
            ['Weekly SAT study plan', 'Under the skills map on the [SAT practice centre](/mock-exams/sat), enter your test date (optional) and how many sessions you can do each week, from one to seven. FocusED lists this week\'s sessions, weakest domains first: a session is one drill or one module. Sessions you finish are ticked off, and the list starts again each Monday. In the last week before the test it puts one timed module first and no new topics. The plan is a schedule, not a score prediction, it does not know your real test date, and it is saved in this browser only.'],
            ['Try one question', 'The [home page](/) shows one SAT Math question with four answers. Pick one to see whether it is right and read the worked explanation. It needs no account, nothing is saved, and the question changes each day (Tashkent time). “Another question” shows the next one, and “Practise SAT Math” opens the SAT practice centre.'],
            ['SAT mistakes review', 'Questions you get wrong or leave blank in a SAT module or drill are saved in this browser, for your account or as a guest. The mistakes review on the [SAT practice centre](/mock-exams/sat) lets you retake up to eight of them for Math or for Reading and Writing, the most-missed first. A question leaves the list when you answer it correctly. Only questions from the fixed practice modules and drills are saved: Module 1 of each section comes from the question bank and is not. Written-answer questions are not saved. “Clear saved results” removes the list.'],
            ['Find practice', 'The [practice hub](/mock-exams) has a search box. Type a topic or skill, such as quadratics, commas, listening or speaking, and it lists the matching SAT lesson, SAT drill, SAT module, IELTS paper or teacher tool. Every word you type has to match, and each result opens the page directly.'],
            ['Study plans', 'The AI Study Planner suggests a plan. Treat it as a starting point and check it against your own deadlines.'],
            ['Flashcards', 'Cards from the courses you are enrolled in. Unenrolling removes access to those cards.'],
            ['Study room', 'A focused timer with editable durations. Settings are remembered per account and browser.'],
            ['Notes', 'Private notes, with file sharing.'],
            ['AI assistant', 'Ask questions about what you are studying. AI answers can be wrong, so check them against your lesson or a teacher. Read [Responsible AI](/responsible-ai).'],
            ['Mistake log, My metrics, Archive', 'The Mistake log keeps the questions you got wrong so you can revisit them, My metrics shows your study activity, and Archive keeps your earlier study records.'],
        ] },
    ] },
    { id: 'teaching', title: 'Teaching', blocks: [
        { type: 'dl', items: [
            ['Classrooms', 'Teachers and authorised administrators create classes, manage members and post messages and assignments. They schedule sessions with an external meeting link and can edit, cancel or delete them. FocusED does not host live video; the meeting provider handles the call and its own entry rules.'],
            ['Exam creator', 'Build a paper by hand with multiple-choice, short-answer and structured questions, editable marks and rubrics, or generate a draft with AI. AI drafts have contained mistakes, so read every question and the mark scheme before use. Print or export student and mark-scheme versions separately, and publish a paper to a class.'],
            ['Exam checker', 'Exact multiple-choice answers are marked without an AI request. Subjective answers can get an AI mark that is provisional: it uses the stored rubric and the submitted work, and a failed response never produces a guessed score. Teachers confirm results and control when learners see them.'],
        ] },
    ] },
    { id: 'planning', title: 'Community, university and parents', blocks: [
        { type: 'dl', items: [
            ['Community and Notices', 'Study discussion and announcements. There is one public community; private groups use invite codes. Creating groups and some public posts need administrator approval.'],
            ['Messages', 'Message other members.'],
            ['University', 'A paginated catalogue of university profiles with sourced facts, an admissions roadmap, saved choices and a place for your own application records. Always check requirements and statistics with the institution. The catalogue does not guarantee admission.'],
            ['Parent portal', 'A parent requests access to a student. The student approves or revokes it from their profile. Once approved, the parent sees course progress and classroom results that the teacher has released.'],
        ] },
    ] },
    { id: 'more', title: 'Premium, installing and getting in touch', blocks: [
        { type: 'ul', items: [
            '[Premium](/premium) shows current plans, limits and contact links, and promo codes can be redeemed. The interface does not promise purchases that it cannot process.',
            '[Install](/install) explains how to add FocusED to your device. Desktop packages are previews that need an internet connection.',
            '[Watch](/watch) has a narrated and subtitled tour of the platform.',
            '[Updates](/updates) lists what changed recently.',
            '[Contact](/contact) reaches the team. Include the page you were on and what you expected.',
        ] },
    ] },
    { id: 'limits', title: 'What FocusED does not do', blocks: [
        { type: 'ul', items: [
            'Host live video calls.',
            'Issue externally accredited certificates.',
            'Predict an official exam score or band.',
            'Offer a complete mock library for every qualification. Coverage differs by course.',
        ] },
    ] },
];
