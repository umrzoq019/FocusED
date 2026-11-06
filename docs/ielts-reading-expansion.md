# Additional Academic Reading rehearsals

The continuation adds two original, complete Reading-format papers, exported as the serializable array `ieltsReadingExpansion` from `content/ielts-reading-expansion.mjs`. Each has three passages, 40 questions in a 13/13/14 split, a continuous 60-minute clock and raw one-mark-per-answer scoring. They use the existing runner contract, not a separate grading or storage implementation.

| Paper | Passage | Words | Main context |
| --- | --- | ---: | --- |
| Full-length practice 2 | The orchard’s second map | 746 | Seasonal observation, sampling and practical access |
| Full-length practice 2 | What the harbour model leaves out | 727 | Physical models, calibration and limits of interpretation |
| Full-length practice 2 | When an explanation feels familiar | 840 | Recognition, independent reasoning and useful feedback |
| Full-length practice 3 | An archive that can be heard | 715 | Oral history, transcription, context and permissions |
| Full-length practice 3 | Borrowing the night sky | 750 | Lighting trials, access and interpretation of observations |
| Full-length practice 3 | Teaching a machine when to be uncertain | 835 | Confidence, error costs and human review procedures |

All institutions, projects, participants and observations are fictional. Prose, questions, keys and explanations are original FocusED material. These are uncalibrated format rehearsals, not official papers, IELTS-endorsed products or band-score predictions. They add 80 questions and six passages; no full Listening, Writing or Speaking coverage is implied by these Reading sets.

Each paper includes matching headings, True/False/Not given, sentence completion, short-answer questions and multiple choice. The completion and short-answer prompts state a maximum of two words; two-word technical names are explicitly requested where a shortened answer would otherwise be ambiguous. Every answer has an exact paragraph quotation and an explanation. Not-given explanations identify the missing information rather than treating an unrelated nearby quotation as proof of absence.

Manual author review checked every key against its paragraph, the distinction between an absent fact and a contradiction, unique heading matches, the word limits and plausible multiple-choice distractors. A separate editorial reviewer subsequently checked all 80 keys against all six passages and found no answer-key correction necessary. The review expanded eight terse explanations and corrected the task labels to sentence completion and short-answer questions; the accepted answers, passage text and exact evidence were preserved. True/False/Not given outcomes are varied within each paper. Accepted multiple-choice positions are varied in a fixed authoring order, identical across attempts; this is not adaptive question selection.

`node scripts/test-ielts-reading-expansion.mjs` passes five groups covering complete format and substantial passage lengths, globally distinct IDs, all 80 verbatim evidence references, accepted completion text, unused/unique headings, task variety, all 40-answer scoring and omissions, continuous original deadlines, draft recovery and rejection after bank changes.

Integration belongs in the existing central mock registry: import `ieltsReadingExpansion` and spread its two exam objects into `mockExams`. Existing static route generation and sitemap logic then consume the same registry. No cloud writes, new accounts, copied textbooks or database schema changes are needed for these authored public sets.
