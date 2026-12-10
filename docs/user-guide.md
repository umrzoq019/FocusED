# FocusED user guide

How to find your way around FocusED and use each part of the workspace. This guide describes what the platform does today, including its limits. For engineering and release detail see the [project map](project-map.md); for what the content covers see the [published unit/topic map](international-curriculum.md).

Live site: <https://focused-edu.vercel.app/>

## Quick start by role

**Learner**
1. Register, choose the student role and sign in.
2. Pick a **focus** in the sidebar (for example SAT, IELTS or AS / A level) so the menu shows only what you need.
3. Open **My courses**, enrol in a course and start the first lesson. Your place is saved.
4. Use **Exam preparation** to practise a topic, then **Flashcards** and the **Mistake log** to review.

**Teacher**
1. Register with the teacher role and enter your school name.
2. Create or join a class under **Classrooms**.
3. Build a paper in **Exam creator**, publish it to the class and decide when results are released.
4. Schedule sessions with an external meeting link.

**Parent**
1. Request access from the **Parent portal**.
2. Ask your child to approve the request from their profile.
3. Follow course progress and released classroom results.

## Signing up, signing in and language

- **Register** at `/register`. Choose your role. Teachers must enter a school name.
- **Sign in** at `/login`. Use **Forgot password** if needed; the reset link returns you to `/reset-password`. Reset email depends on the project's mail delivery. If it does not arrive, use **Contact**.
- Google and phone sign-in are not active yet. Use the sign-in methods shown on the page.
- The interface is available in English, Uzbek, Russian, Korean and Chinese. Lessons are taught in English, so a translated menu does not mean a translated lesson.
- The status line in the sidebar shows **Cloud connected**, **Loading cloud data…** or **Connection needs attention**. If you see the last one, check your connection and reload.

## The sidebar

The sidebar groups the workspace. What you see depends on your role, your permissions and your selected focus, so a missing item usually means it does not apply to you.

| Section | Items |
| --- | --- |
| Core | Dashboard. Administrators also see Admin Hub; parents see Parent portal. |
| Learning (shown as **Teaching** for teachers) | My courses, Classrooms, Exam creator and Exam checker, Exam preparation, Study plans, Flashcards, Study room, Notes, AI assistant. |
| Community | University, Community, Notices, Messages. |
| Progress | My metrics, Archive, Mistake log (not shown to teachers). |
| Settings | Contact, Premium. Your profile is at the bottom of the sidebar. |

**Focus selector.** Choose All learning, SAT, IELTS, AS / A level, AP, IGCSE, IB, BMB / DTM, Classrooms or University preparation. The choice is remembered for your account. For example, Classrooms appears under All learning and Classrooms; University appears under All learning and University preparation; Exam preparation, Study plans and Flashcards appear only where the focus has courses. Teachers do not see Exam preparation, Study plans or Flashcards.

On a phone, open the menu with the menu button; keyboard focus stays inside the open menu until you close it.

## Learning

**My courses.** Search the course list, enrol, and continue where you stopped. Lesson progress is saved to your account.

**Lessons.** Each lesson separates teaching, worked examples and recall practice. Mathematics is typeset. Guided mode walks through a lesson in parts and lets you check answers as you go. Try each example before opening its steps.

**Exam preparation.** Choose a qualification, then a subject and unit. Each topic offers **Study**, **Practise** and **Create worksheet**. Official past papers and specimen papers are links to publisher sites, labelled separately from FocusED's own practice. FocusED does not host them and does not provide every paper.

**SAT and IELTS rooms.** SAT practice is fixed module practice with raw marks, not an adaptive score. IELTS includes Reading practice, short Listening drills, Task 1 charts and tables, and Writing models. None of these predicts a band or score. A draft you are working on is recovered in the same tab for up to 24 hours.

**Mock report generator.** Teachers and learning centres can open [Mock exam report generator](/mock-exams/report), paste an answer key and their students' answers, and get marks, weak topics and a one-page report for each student, plus a short message for parents in English, Uzbek or Russian. It runs in the browser, uploads nothing and keeps nothing after the page is closed. Results are raw marks from one test, not a predicted score.

**Class report for an assigned summative.** Teachers can open the **Reports** tab of a classroom, or any summative in it, and choose **Class report**. It uses the marks already saved there, including partial marks, so it works after the summative has been assigned, submitted and marked. It shows the class overview, each student's topic, subtopic and knowledge-versus-application results, their rank in the class, a printable page and a parent message in English, Uzbek or Russian. Provisional AI marks are included and labelled until the teacher confirms them. Students who have not submitted are listed separately and are not counted as zero. Newly generated exams tag every question with a subtopic and skill; for older exams, tags can be added on the report page and are kept on the teacher's device. Students never see the class report.

**SAT skills map.** On the [SAT practice centre](/mock-exams/sat), each finished module updates a map of the eight official SAT domains. Every domain shows a level (Not started, Attempted, Familiar, Proficient or Mastered), how many answers it is based on, a link to the lesson and one suggested next step. Levels use the six most recent modules in each domain and count unanswered questions as incorrect. The map is saved in the browser only, for the account or as a guest, and "Clear saved results" removes it. It describes recent practice, not a predicted SAT score. Each domain also links to a short drill: about eight original questions on that one domain, in two to four sets. The map offers the first set not finished yet.

**Weekly SAT study plan.** Under the skills map on the [SAT practice centre](/mock-exams/sat), enter your test date (optional) and how many sessions you can do each week, from one to seven. FocusED lists this week's sessions, weakest domains first: a session is one drill or one module. Finished sessions are ticked off and the list starts again each Monday. In the last week before the test it puts one timed module first and no new topics. The plan is a schedule, not a score prediction, it does not know your real test date, and it is saved in the browser only.

**Try one question.** The [home page](/) shows one SAT Math question with four answers. Pick one to see whether it is right and read the worked explanation. It needs no account, nothing is saved, and the question changes each day (Tashkent time). "Another question" shows the next one, and "Practise SAT Math" opens the SAT practice centre.

**SAT mistakes review.** Questions answered wrongly or left blank in a SAT module or drill are saved in the browser, for the account or as a guest. The mistakes review on the [SAT practice centre](/mock-exams/sat) lets you retake up to eight of them for Math or for Reading and Writing, the most-missed first. A question leaves the list when it is answered correctly. Only questions from the fixed practice modules and drills are saved: Module 1 of each section comes from the question bank and is not. Written-answer questions are not saved. "Clear saved results" removes the list.

**Find practice.** The [practice hub](/mock-exams) has a search box. Type a topic or skill, such as quadratics, commas, listening or speaking, and it lists the matching SAT lesson, SAT drill, SAT module, IELTS paper or teacher tool. Every word typed has to match, and each result opens the page directly.

**Study plans.** The AI Study Planner suggests a study plan for you. Treat it as a starting point and check it against your own deadlines.

**Flashcards.** Cards from the courses you are enrolled in. Unenrolling removes access to those cards.

**Study room.** A focused timer with editable durations. Settings are remembered per account and browser. An expired session you left is not credited automatically.

**Notes.** Private notes, with file sharing.

**AI assistant.** Ask questions about what you are studying. Read [Responsible AI](https://focused-edu.vercel.app/responsible-ai) for how to use it carefully. AI answers can be wrong, so check them against your lesson or a teacher.

**Mistake log, My metrics, Archive.** The Mistake log keeps track of questions you got wrong so you can revisit them, My metrics shows your study activity, and Archive keeps your earlier study records.

## Teaching

**Classrooms.** Teachers and authorised administrators create classes, manage members and post messages and assignments. They schedule sessions with an external meeting link and can edit, cancel or delete them. Enrolled learners see the schedule, join available sessions and review session history. FocusED does not host live video; the meeting provider handles the call and its own entry rules. A local **Lesson board** helps a teacher present a lesson.

**Exam creator.** Build a paper by hand with multiple-choice, short-answer and structured questions, editable marks and rubrics. You can generate a draft with AI, then review it: AI drafts have contained mistakes, so read every question and the mark scheme before use. Save copies, print or export student and mark-scheme versions separately, and publish a paper to a class.

**Exam checker.** Open it from the sidebar. Exact multiple-choice answers are marked without an AI request. Subjective answers can get an AI mark that is **provisional**: it uses the stored rubric and the submitted work, and a failed response never produces a guessed score. Typed or scanned answers are read first and flagged for review if the reading is unclear. Teachers confirm results and control when learners see them. AI use can cost credits, shown on screen.

## Community and planning

**Community and Notices.** Study discussion and announcements. There is one public community; private groups use invite codes. Creating groups and some public posts need administrator approval.

**Messages.** Message other members.

**University.** A paginated catalogue of university profiles with sourced facts, an admissions roadmap, saved choices and a place for your own application records. Always check requirements and statistics with the institution. The catalogue does not guarantee admission or show which university is best for you.

## Parent portal

A parent requests access to a student. The student approves or revokes it from their profile. Once approved, the parent sees course progress and classroom results that the teacher has released.

## Premium, installing and help

- **Premium** shows plan information and contact links, and promo codes can be redeemed. Check the page for current prices and limits. The interface does not promise purchases that it cannot process.
- **Install** explains how to add FocusED to your device. Desktop packages are previews that need an internet connection.
- **Watch** has a narrated and subtitled tour of the platform.
- **Updates** lists what changed recently.
- **Contact** reaches the team. Include the page you were on and what you expected.

## Administrators

Administrators work from **Admin Hub**. What each administrator can change depends on their permissions. See the "Administration and learning" section of the [README](../README.md) for the full list. Administrators cannot disable, demote or restrict themselves.

## What FocusED does not do

- Host live video calls.
- Issue externally accredited certificates.
- Predict an official exam score or band.
- Offer a complete mock library for every qualification. Coverage differs by course; see the [coverage map](international-curriculum.md) and the [development priorities](development-priorities.md) for open gaps.
