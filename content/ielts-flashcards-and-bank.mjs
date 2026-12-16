// IELTS Academic and General Training: six more recall flashcards per unit, and six more practice
// questions for the thinnest units (Speaking, Writing and General Training). Test facts follow the
// published test format: timings, word counts, task types and the four marking criteria.
const A = 'focused-international-v1-unit-ielts-academic-';
const unit = (id, ord, slug, name, items) => ({ id, ord, slug, name, ...items });
const LISTEN = [A + 'listening-listening-evidence', 1, 'listening', '1. Listening: prediction, corrections, maps and academic notes'];
const READ = [A + 'reading-reading-evidence', 1, 'reading', '1. Reading: evidence, claims, headings and completion'];
const SPEAK1 = [A + 'speaking-part-one-interview', 1, 'speaking-part-one', '1. Speaking Part 1: natural interview answers'];
const SPEAK2 = [A + 'speaking-long-turn-discussion', 2, 'speaking-long-turn', '2. Speaking Parts 2–3: long turn and analytical discussion'];
const W1 = [A + 'writing-task-one-data', 1, 'writing-task-one-data', '1. Academic Writing Task 1: graphs, charts and tables'];
const W2 = [A + 'writing-task-one-process-map', 2, 'writing-task-one-process', '2. Academic Writing Task 1: processes and maps'];
const W3 = [A + 'writing-task-two-argument', 3, 'writing-task-two', '3. Academic Writing Task 2: argument and supported conclusions'];
const GTR = ['unit_1772096008421cg1r8q', 1, 'gt-reading', 'General Training Reading'];
const GTL = ['unit_1772096002156akd285', 2, 'gt-letters', 'Writing Task 1: Letters'];
const cards = (u, c) => unit(...u, { questions: [], cards: c });
const questions = (u, q) => unit(...u, { questions: q, cards: [] });
const subject = (s) => `focused-international-v1-subject-ielts-academic-${s}`;

export const IELTS_LISTENING_FLASHCARDS_PACK = { subjectId: subject('listening'), idPrefix: 'focused-ieltsl-cards', cardsOnly: true, summary: 'IELTS Academic Listening had three flashcards. Add six recall cards on the test format and answer habits.', units: [cards(LISTEN, [
    ['Listening test format', 'Four parts, 40 questions, about 30 minutes of recordings; each recording is heard once.'],
    ['Part 1 and Part 3 setting', 'Part 1: a conversation in an everyday context. Part 3: a conversation in an educational or training context.'],
    ['Part 4 setting', 'A monologue on an academic subject, such as a lecture.'],
    ['Spelling in Listening answers', 'Correct spelling is required; a misspelt answer is marked wrong.'],
    ['Numbers and dates in answers', 'Write them as figures where possible; they count as one word or number.'],
    ['Signposting words in lectures', 'Phrases such as "turning now to" or "the main reason" signal the next answer.'],
])] };

export const IELTS_READING_FLASHCARDS_PACK = { subjectId: subject('reading'), idPrefix: 'focused-ieltsr-cards', cardsOnly: true, summary: 'IELTS Academic Reading had three flashcards. Add six recall cards on the test format and question strategies.', units: [cards(READ, [
    ['Academic Reading test format', 'Three passages, 40 questions, 60 minutes, with no extra transfer time.'],
    ['Skimming', 'Reading quickly for the general idea of each paragraph, before answering.'],
    ['Scanning', 'Searching for a specific word, name or number to locate the answer area.'],
    ['Order of answers in completion and True/False/Not Given tasks', 'Answers usually follow the order of the passage.'],
    ['Synonyms and paraphrase', 'Questions rarely repeat the passage wording; look for the same meaning in different words.'],
    ['Time per passage', 'About 20 minutes each; passage 3 is usually the hardest.'],
])] };

export const IELTS_SPEAKING_FLASHCARDS_PACK = { subjectId: subject('speaking'), idPrefix: 'focused-ieltss-cards', cardsOnly: true, summary: 'IELTS Academic Speaking had three flashcards per unit. Add six recall cards per unit on format, criteria and useful language.', units: [
    cards(SPEAK1, [
        ['Speaking test length', '11–14 minutes, in three parts, face to face with an examiner.'],
        ['Part 1 format', '4–5 minutes of questions about familiar topics such as home, work or studies.'],
        ['The four speaking criteria', 'Fluency and coherence; lexical resource; grammatical range and accuracy; pronunciation.'],
        ['Ideal length of a Part 1 answer', 'Two or three sentences: an answer, a reason and an example or detail.'],
        ['Buying thinking time naturally', 'Phrases such as "That’s an interesting question" or "Let me think".'],
        ['Memorised answers', 'Examiners notice them; they can lower the fluency and lexical scores.'],
    ]),
    cards(SPEAK2, [
        ['Part 2 timing', 'One minute to prepare notes, then speak for up to two minutes.'],
        ['Part 3 format', '4–5 minutes of discussion of more abstract ideas linked to the Part 2 topic.'],
        ['Covering the cue card', 'Use the prompts as a structure, but extra relevant detail is fine.'],
        ['Speculating in Part 3', '"It’s likely that…", "This might lead to…", "I would imagine…".'],
        ['Comparing past and present', '"Compared with a generation ago…", "These days people tend to…".'],
        ['Giving a balanced view', 'Present one side, then "On the other hand…", then your own view.'],
    ]),
] };

export const IELTS_WRITING_FLASHCARDS_PACK = { subjectId: subject('writing'), idPrefix: 'focused-ieltsw-cards', cardsOnly: true, summary: 'IELTS Academic Writing had three flashcards per unit. Add six recall cards per unit on format, criteria and language.', units: [
    cards(W1, [
        ['Task 1 word count and time', 'At least 150 words in about 20 minutes.'],
        ['Task 1 criteria', 'Task achievement; coherence and cohesion; lexical resource; grammatical range and accuracy.'],
        ['Structure of a Task 1 report', 'Introduction (paraphrase), overview, then two body paragraphs grouping key features.'],
        ['Language for approximation', 'Roughly, approximately, just over, just under, nearly.'],
        ['Comparing figures', '"twice as many as", "a third of", "considerably higher than".'],
        ['Selecting data', 'Report the main trends and notable figures; do not list every number.'],
    ]),
    cards(W2, [
        ['Sequencing words for a process', 'First, next, after that, subsequently, finally.'],
        ['Process overview', 'State the number of stages and the start and end points.'],
        ['Map vocabulary for change', 'Demolished, replaced by, converted into, expanded, extended.'],
        ['Map vocabulary for position', 'To the north of, adjacent to, opposite, in the centre.'],
        ['Tense for a map comparing past and present', 'Past simple or present perfect for changes: "was replaced", "has been built".'],
        ['Natural cycle versus manufacturing process', 'A cycle has no fixed end; describe it from a logical starting point.'],
    ]),
    cards(W3, [
        ['Task 2 word count and time', 'At least 250 words in about 40 minutes; it carries twice the weight of Task 1.'],
        ['Task 2 criteria', 'Task response; coherence and cohesion; lexical resource; grammatical range and accuracy.'],
        ['Common Task 2 question types', 'Opinion (agree or disagree), discussion of two views, problem and solution, advantages and disadvantages.'],
        ['Thesis statement', 'One clear sentence in the introduction giving your position or answer.'],
        ['Topic sentence', 'The first sentence of a body paragraph, stating its main idea.'],
        ['Under-length essays', 'Fewer than 250 words lowers the task response score.'],
    ]),
] };

export const IELTS_GT_FLASHCARDS_PACK = { subjectId: 'sub_1772034855286k7l1qd', idPrefix: 'focused-ieltsgt-cards', cardsOnly: true, summary: 'IELTS General Training had three flashcards per unit. Add six recall cards per unit on format and letter language.', units: [
    cards(GTR, [
        ['General Training Reading format', 'Three sections, 40 questions, 60 minutes.'],
        ['Section 1 texts', 'Short everyday texts such as notices, advertisements and timetables.'],
        ['Section 2 texts', 'Work-related texts such as job descriptions, contracts and training materials.'],
        ['Section 3 text', 'One longer text on a topic of general interest.'],
        ['Word-limit instruction "NO MORE THAN TWO WORDS"', 'Answers of three words are marked wrong, even if the meaning is right.'],
        ['Matching features', 'Match statements to options such as people or places; some options may not be used.'],
    ]),
    cards(GTL, [
        ['Letter word count and time', 'At least 150 words in about 20 minutes.'],
        ['Covering the bullet points', 'Address all three bullet points, each in its own paragraph.'],
        ['Informal letter opening and closing', '"Dear Sam," and "Best wishes," or "Love,".'],
        ['Polite request in a formal letter', '"I would be grateful if you could…".'],
        ['Complaint letter structure', 'State the problem, give details and effects, then the action you want.'],
        ['Tone', 'Match the formality to the reader throughout; avoid contractions in formal letters.'],
    ]),
] };

export const IELTS_QUESTION_BANK_PACK_SPEAKING = { subjectId: subject('speaking'), idPrefix: 'focused-ieltss-bank', questionsOnly: true, summary: 'IELTS Academic Speaking had seven questions per unit. Add six practice prompts per unit with model answers and notes.', units: [
    questions(SPEAK1, [
        ['Part 1: Do you work or are you a student?', 'Model: "I’m a final-year student at a lyceum, studying physics and maths. I enjoy it, although the workload is heavy before exams." An answer, a detail and a personal comment.'],
        ['Part 1: What do you usually do at weekends?', 'Model: "I usually catch up with friends on Saturday, and on Sunday I try to rest and plan the week. Lately I’ve also started cycling." Uses present simple for habits and present perfect for a recent change.'],
        ['Part 1: Do you prefer reading books or watching films?', 'Model: "Films, mostly, because I can watch them with my family, but I still read before bed because it helps me switch off." Gives a preference, a reason and a contrast.'],
        ['Part 1: How often do you use public transport?', 'Model: "Almost every day: I take the metro to school because it’s quicker than the bus in rush hour." Includes a frequency word and a reason.'],
        ['Part 1: You do not understand a question. What should you say?', 'Ask politely: "Sorry, could you repeat the question?" or "Do you mean…?". Asking once is fine and does not lose marks.'],
        ['Part 1: Is your answer too short? "Yes, I like music."', 'Too short. Extend it: "Yes, especially rock from the 90s. I listen on the way to school because it wakes me up."'],
    ]),
    questions(SPEAK2, [
        ['Part 2 cue card: Describe a skill you learned as a teenager. Plan your notes.', 'Notes: what (coding), when (age 15), how (online course, school club), why it matters (projects, future study). Speak through each point with examples for up to two minutes.'],
        ['Part 3: Why do some people find it hard to learn new skills as adults?', 'Model: "Partly time: adults have jobs and families. There’s also a psychological side — people may fear looking foolish. That said, online courses have made it easier to learn at your own pace."'],
        ['Part 3: Will robots replace teachers in the future?', 'Model: "I doubt they will completely. Technology may take over routine tasks like marking, but students still need someone to motivate and guide them." Uses cautious language.'],
        ['Part 3: How has shopping changed in your country?', 'Model: "Over the last decade, more people have started ordering online, especially for clothes and electronics, whereas markets are still popular for fresh food." Compares past and present with present perfect.'],
        ['Part 2: You finish speaking after one minute. What should you do?', 'Keep going with more detail: add an example, a feeling, or what you would do differently. The examiner will stop you at two minutes.'],
        ['Part 3: Give a balanced answer: Is it better to live in a city or the countryside?', 'Model: "Cities offer jobs and services, but they are noisy and expensive. The countryside is calmer and healthier, but opportunities are limited. For young people I think the city is better, at least for a while."'],
    ]),
] };

export const IELTS_QUESTION_BANK_PACK_WRITING = { subjectId: subject('writing'), idPrefix: 'focused-ieltsw-bank', questionsOnly: true, summary: 'IELTS Academic Writing had seven to thirteen questions per unit. Add six practice tasks per unit with model sentences and notes.', units: [
    questions(W1, [
        ['Paraphrase: "The graph shows the number of visitors to three museums between 2010 and 2020."', 'Model: "The line graph illustrates how many people visited three museums over a ten-year period from 2010."'],
        ['Write an overview for a chart where car use rose steadily and bus use fell.', 'Model: "Overall, car use increased steadily over the period, while bus use declined, so that cars became the most common form of transport."'],
        ['Correct the error: "The number of students increased to 20%."', 'Use percentage with percentage: "The percentage of students increased to 20%" or give a number: "The number of students rose to 200."'],
        ['Describe a figure that went from 40 to 80.', '"The figure doubled, rising from 40 to 80." Or "rose by 40 to reach 80."'],
        ['Should you include your opinion in Task 1?', 'No. Task 1 asks you to describe and compare the information, not to give opinions or reasons.'],
        ['Group these features for body paragraphs: three countries rising, one falling.', 'Paragraph 1: the three rising countries, compared with each other. Paragraph 2: the falling country, with its start and end figures.'],
    ]),
    questions(W2, [
        ['Write the first sentence of a process overview for making bricks in seven stages.', 'Model: "Overall, brick production involves seven stages, beginning with digging clay and ending with delivery to customers."'],
        ['Rewrite in the passive: "Workers heat the bricks in a kiln."', '"The bricks are heated in a kiln."'],
        ['Describe this map change: a park in 2000 became a car park in 2020.', '"The park was replaced by a car park" or "The park was converted into a car park."'],
        ['Link two process stages with a time clause.', '"Once the clay has been mixed with sand, it is placed into moulds."'],
        ['Write an overview for two maps of a town centre.', 'Model: "Overall, the town centre became more commercial, with several houses demolished to make way for shops and a larger road network."'],
        ['Which tense for a map showing planned changes?', 'Future passive: "A new school will be built to the south of the river."'],
    ]),
    questions(W3, [
        ['Identify the question type: "Some people think university should be free. To what extent do you agree?"', 'An opinion (agree or disagree) essay. Give a clear position in the introduction and keep it throughout.'],
        ['Write a thesis for: "Discuss both views and give your opinion" on working from home.', 'Model: "Although commuting to an office supports teamwork, I believe working from home is better for most employees because it saves time and improves focus."'],
        ['Develop this idea into a supported point: "Exercise is good for students."', 'Model: "Regular exercise improves concentration; for example, students who take a short walk before studying often report that they can focus for longer."'],
        ['Correct the overgeneralisation: "Everyone uses social media all the time."', 'Hedge the claim: "Many young people use social media for several hours a day."'],
        ['Plan a problem–solution essay on traffic congestion.', 'Body 1: causes and problems (more private cars, delays, pollution). Body 2: solutions (better public transport, congestion charges). Conclusion: summarise the main solution.'],
        ['Write a conclusion for an agree essay on banning junk food advertising.', 'Model: "In conclusion, I agree that junk food advertising aimed at children should be banned, as it encourages unhealthy habits that are hard to break later in life."'],
    ]),
] };

export const IELTS_QUESTION_BANK_PACK_GT = { subjectId: 'sub_1772034855286k7l1qd', idPrefix: 'focused-ieltsgt-bank', questionsOnly: true, summary: 'IELTS General Training had four questions per unit. Add six practice questions per unit with answers and notes.', units: [
    questions(GTR, [
        ['A notice says the pool closes at 8 pm on weekdays. Statement: "The pool opens at 8 am." True, False or Not Given?', 'Not Given. The notice gives only the closing time.'],
        ['A job advert says "experience preferred but not essential". Statement: "Applicants must have experience." True, False or Not Given?', 'False. Experience is not essential.'],
        ['Complete with NO MORE THAN TWO WORDS: "Staff must wear ___ in the kitchen." Text: "Protective hats are required in all food areas."', 'protective hats'],
        ['A timetable shows the last bus leaves at 23:10. Question: What time is the last bus?', '23:10 (or 11.10 pm).'],
        ['Why read the questions before the text in Section 1?', 'So you know what details to scan for (times, prices, names) and can find them quickly.'],
        ['Matching headings: the paragraph explains how to request annual leave. Choose: A) Pay rates B) Holiday procedures C) Sick leave.', 'B) Holiday procedures.'],
    ]),
    questions(GTL, [
        ['Write a formal opening sentence: you are complaining about a delayed delivery.', 'Model: "I am writing to complain about the late delivery of a sofa I ordered from your website on 3 March."'],
        ['Write an informal opening: thanking a friend for a visit.', 'Model: "Thanks so much for having me last weekend — I had a brilliant time."'],
        ['Rewrite informally: "I would be grateful if you could inform me of the date."', '"Could you let me know the date?"'],
        ['Write a closing request for a semi-formal letter to your manager about changing shifts.', 'Model: "I would really appreciate it if we could discuss this next week. Thank you for your understanding."'],
        ['A bullet point asks you to "explain what you would like the company to do". Write one sentence.', 'Model: "I would like a full refund or a replacement sent within the next seven days."'],
        ['Your letter is 120 words. What is the problem?', 'It is under 150 words, which lowers the task achievement score; develop each bullet point with more detail.'],
    ]),
] };
