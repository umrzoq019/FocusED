// IELTS General Training had seven empty units. Listening, Speaking and Writing Task 2 are the
// same as in Academic, which already has full subjects for them. So this subject keeps only the
// two parts that differ, General Training Reading and the Task 1 letter, each with a lesson,
// self-check practice and flashcards.
export const IELTS_GT_PACK = {
    subjectId: 'sub_1772034855286k7l1qd',
    subjectName: 'IELTS General Training · Reading and Letter Writing',
    idPrefix: 'focused-ieltsgt',
    summary: 'IELTS General Training had seven empty units. Keep the two parts that differ from Academic (Reading and the Task 1 letter), add a lesson, practice and flashcards to each, and remove the five empty units that repeat the Academic subjects.',
    removeEmptyUnits: [
        'unit_177209601206964z1zt', // Listening: same test as Academic
        'unit_17720959913546p47oa', // Speaking 1
        'unit_1772095996143h0ppa8', // Speaking 2
        'unit_1772095999175023hbz', // Speaking 3
        'unit_1772096004398iv634d', // Writing 2: same essay task as Academic
    ],
    units: [
        { id: 'unit_1772096008421cg1r8q', slug: 'reading', name: 'General Training Reading',
            lesson: `# General Training Reading

You have 60 minutes for 40 questions. There is no extra time to copy answers onto the answer sheet.

## How the test is built
- Section 1: two or three short everyday texts, such as notices, adverts and timetables.
- Section 2: two workplace texts, such as job descriptions, contracts and staff guidance.
- Section 3: one longer passage on a topic of general interest.
The texts get harder as you go, so aim to finish Sections 1 and 2 in about 35 minutes.

## True, False or Not Given
- True: the text says the same thing.
- False: the text says the opposite.
- Not Given: the text does not say either way.
Don't use your own knowledge. Answer only from the text.

## Word limits
"NO MORE THAN TWO WORDS" means one or two words copied from the text. Writing three words makes the answer wrong, even if they are correct.

## Listening, Speaking and Writing Task 2
These are the same for General Training and Academic. Practise them with the IELTS Academic Listening, Speaking and Writing subjects.`,
            questions: [
                ['Notice: "The pool closes for cleaning on the first Monday of each month. On those days members may use the gym free of charge." True, False or Not Given: members pay to use the gym when the pool is closed.', 'False. The notice says the gym is free of charge on those days.'],
                ['Same notice. True, False or Not Given: the pool is closed every Monday.', 'False. It is closed only on the first Monday of each month.'],
                ['Same notice. True, False or Not Given: the gym opens earlier on cleaning days.', 'Not Given. The notice does not mention opening times.'],
                ['Staff guidance: "Employees must submit holiday requests at least two weeks in advance using the online form." Complete the sentence with NO MORE THAN TWO WORDS: holiday requests must be made using the ______.', 'online form'],
            ],
            cards: [
                ['False or Not Given?', 'False: the text says the opposite. Not Given: the text does not say either way.'],
                ['What breaks a word limit?', 'Writing more words than allowed. "NO MORE THAN TWO WORDS" means one or two words from the text.'],
                ['What is in each General Training Reading section?', 'Section 1: everyday texts. Section 2: workplace texts. Section 3: one longer general-interest passage.'],
            ] },
        { id: 'unit_1772096002156akd285', slug: 'letter', name: 'Writing Task 1: Letters',
            lesson: `# Writing Task 1: Letters

Write at least 150 words in about 20 minutes. The task describes a situation and gives three bullet points.

## Choose the tone first
- Formal: to a company or someone you don't know. Open "Dear Sir or Madam," and close "Yours faithfully,".
- Semi-formal: to a named person you know only slightly, such as a landlord or manager. Open "Dear Mr Patel," and close "Yours sincerely,".
- Informal: to a friend. Open "Dear Sam," and close "Best wishes," or "See you soon,".

## A plan that works
1. First sentence: say why you are writing.
2. One paragraph for each bullet point, in the order given.
3. A closing line that says what you want to happen next.
4. Sign off with your name (first name only for an informal letter).

## Make the tone match
Formal: "I would be grateful if you could arrange a repair as soon as possible."
Informal: "Could you sort it out soon?"

## Common mistakes
- Leaving out a bullet point. That limits your Task Achievement score.
- Mixing tones, such as "Dear Sir or Madam" and then "Cheers".`,
            questions: [
                ['You are writing to your landlord, Mr Smith, about a broken heater. How should you open and close the letter?', 'It is semi-formal and you know his name: "Dear Mr Smith," and "Yours sincerely,".'],
                ['What are the minimum word count and recommended time for General Training Task 1?', 'At least 150 words, in about 20 minutes.'],
                ['Rewrite more formally: "I want you to fix it ASAP."', '"I would be grateful if you could arrange for it to be repaired as soon as possible."'],
                ['The task gives three bullet points and you answer only two. What happens?', 'Your Task Achievement score is limited. Cover every bullet point, usually one paragraph each.'],
            ],
            cards: [
                ['Opening and closing a formal letter to an unknown reader?', '"Dear Sir or Madam," and "Yours faithfully,".'],
                ['Opening and closing a letter to a named person?', '"Dear Ms Lee," and "Yours sincerely,".'],
                ['What should the first sentence of a letter do?', 'Say why you are writing.'],
            ] },
    ],
};
