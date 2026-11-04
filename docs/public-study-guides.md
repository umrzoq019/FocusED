# Public FocusED study guides

The `/learn` area gives a visitor an immediate, account-free study experience with original FocusED content. Its three guides deepen topics already in the preparation library; they do not add subjects, syllabus units, course counts or cloud content records.

| Public route | Existing topic | Teaching sections | Worked examples | Interactive checks |
| --- | --- | ---: | ---: | ---: |
| `/learn/linear-equations` | SAT Mathematics: Algebra | 3 | 2 | 4 |
| `/learn/reading-evidence` | IELTS Academic Reading: Reading evidence | 3 | 2 | 4 |
| `/learn/rates-of-change` | AP Calculus AB: Derivative foundations | 3 | 2 | 4 |

Each guide states prerequisites and learning outcomes, explains a common misconception, provides a hint and specific feedback for every answer choice, and links to its exact existing preparation topic. All explanations, scenarios and questions are original. Teaching is in English. The guides are sample lessons, not complete courses, official questions or score predictions.

The pages and teaching bodies are statically rendered. The small practice component keeps answers only while the page is open; no account progress, browser storage or database writes are involved. Changing an answer clears its previous check so the completion counter does not count an unchecked revision. The final review reports correctness on the latest checks. Learners can skip, return, review and restart without a timer.

The test command is `node scripts/test-public-study-guides.mjs`. It verifies real preparation destinations, static routes and metadata, absent nested main landmarks, valid contents links, empty-submit guidance, wrong-answer explanations, revision invalidation, navigation/draft retention, all three complete review/reset flows, independently recomputed mathematics and reading proportions, and accessible rendering of the derivative formulae. Automated checks support editorial review; they do not establish examiner endorsement or equivalence to a full examination curriculum.
