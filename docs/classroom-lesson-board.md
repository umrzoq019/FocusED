# Classroom lesson board

The classroom already has scheduled meetings, saved assessments, submissions, mark review and member management. The new **Lesson board** fills the in-class facilitation gap: teachers can present a learning goal, current task, success criteria and wrap-up question alongside a focus timer and a fair participation picker. An explicit **Open class assessments** action leads back to the existing workflow when individual responses and results need to be saved.

Only an owner, assigned classroom teacher or permitted administrator can see the tab or render the component. Existing `canManageClassroom` rules determine access. Students receive neither the tool nor a teacher's stored board. The component is loaded only after selecting the tab.

The board is for sharing the teacher's screen or projecting in the classroom. It is not a synchronized student workspace and does not collect answers, publish assessments, change grades, grant credits or write cloud records. The interface states these boundaries. Presentation mode works with browser fullscreen when available and has a contained dialog fallback with keyboard focus trapping, Escape and focus/scroll restoration.

Teaching text and timer state are stored in this browser under the exact classroom and teacher identity. Restore checks scope, format version, bounded text/timer values and a 30-day retention window. A running timer keeps its original absolute deadline through refresh and background intervals; pausing explicitly freezes its remaining time. Storage failure leaves the tool usable with a clear notice. No roster, selected student, grades or credentials are serialized by this feature.

The picker reads only the roster already available to the authorized teacher. Teachers can exclude absent students. Each included pupil is selected at most once per round; starting another round is explicit. Picker state resets when the board is left. No participation or attendance record is inferred or uploaded.

`node scripts/test-lesson-board.mjs` checks timing, complete restore, scope isolation, malformed/expired drafts, roster fairness, membership loss, draft editing and storage failure against the actual helper/component. Existing classroom-control and class-workspace checks also pass. `scripts/verify-lesson-board-ui.mjs` provides an opt-in browser check against a production build with intercepted Auth/REST/API/realtime traffic and all cloud mutations rejected. Its receipt distinguishes the synthetic teacher/student fixtures from real cloud writes.
