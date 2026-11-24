// Original FocusED Academic Speaking practice tests. All topics, questions and cue cards are newly written.
export const IELTS_SPEAKING_REFERENCE = 'https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking';
export const ieltsSpeakingMocks = [
    {
        id: 'speaking-1', title: 'Speaking · Practice test 1',
        description: 'Home town and handwriting; a teacher who helped you; teaching and lifelong learning.',
        part1: {
            topics: [
                { title: 'Your hometown', questions: ['Where is your hometown, and what is it like?', 'What do people in your hometown usually do at the weekend?', 'Has your hometown changed much since you were a child?', 'Would you like to live there in the future? Why, or why not?'] },
                { title: 'Mornings', questions: ['What time do you usually get up on a normal day?', 'What do you usually have for breakfast?', 'Do you prefer mornings or evenings? Why?', 'Did you have a different morning routine when you were younger?'] },
                { title: 'Handwriting', questions: ['Do you write by hand very often?', 'Is your handwriting easy for other people to read?', 'When do you prefer to write by hand rather than type?', 'Did you practise handwriting a lot at school?'] },
            ],
        },
        part2: {
            prompt: 'Describe a teacher or mentor who helped you learn something important.',
            bullets: ['who this person is and how you met', 'what they helped you to learn', 'how they explained or showed things to you', 'and explain why their help mattered to you'],
            followUp: 'Do you still keep in touch with this person?',
            ideas: ['Say where and when the lessons took place.', 'Describe one specific moment when something became clear to you.', 'Mention the personality or habits that made this person patient or inspiring.', 'Compare how you felt before and after you learned it.', 'Finish with how you use that knowledge today.'],
        },
        part3: {
            theme: 'Teaching and lifelong learning',
            questions: [
                { text: 'What qualities do you think make someone a good teacher?', angle: 'Choose two or three qualities, then explain each with a short example from your own experience.' },
                { text: 'How is learning with a teacher in a room different from learning online by yourself?', angle: 'Compare both ways of learning, then say which one suits different types of learner.' },
                { text: 'Why do some people learn better in a group than alone?', angle: 'Give reasons about motivation and discussion, then admit that it does not apply to everyone.' },
                { text: 'How has the role of teachers changed in recent decades?', angle: 'Compare the past and the present, then give one reason for the change and one example.' },
                { text: 'To what extent should schools teach students how to learn rather than simply give them facts?', angle: 'State how far you agree, support it with one reason, and consider a reasonable opposing point.' },
                { text: 'What are the advantages and disadvantages of continuing to study throughout adult life?', angle: 'Present one or two benefits and one or two difficulties, then give a balanced overall view.' },
            ],
        },
    },
    {
        id: 'speaking-2', title: 'Speaking · Practice test 2',
        description: 'Work and weather; a quiet place to think; public spaces and city life.',
        part1: {
            topics: [
                { title: 'Your work', questions: ['What kind of work do you do, or what would you like to do in the future?', 'What do you enjoy most about it?', 'Is there anything you would like to change about your working day?', 'Why did you choose this type of work?'] },
                { title: 'Weather and seasons', questions: ['What is the weather usually like where you live?', 'Which season do you like best, and why?', 'Does the weather change what you do during the day?', 'Did you enjoy the same season when you were a child?'] },
                { title: 'Plants and flowers', questions: ['Do you have any plants at home?', 'Do people in your country often give flowers as gifts?', 'Have you ever tried to grow something yourself?', 'Would you like to have a garden one day? Why, or why not?'] },
            ],
        },
        part2: {
            prompt: 'Describe a quiet place where you like to spend time on your own.',
            bullets: ['where this place is', 'how you found out about it', 'what you usually do there', 'and explain why it is important to you'],
            followUp: 'Would you ever share this place with other people?',
            ideas: ['Describe the sounds, light and atmosphere.', 'Say how often you go and at what time of day.', 'Explain what kind of thoughts or feelings you have there.', 'Compare it with a busy place you know well.', 'Mention what would be lost if the place changed.'],
        },
        part3: {
            theme: 'Quiet places and public spaces',
            questions: [
                { text: 'What kinds of public places in your country are good for relaxing?', angle: 'Name a few places, then choose one and explain what makes it suitable.' },
                { text: 'Do you think people need more quiet time than they get today?', angle: 'Give your view, then support it with a reason and an example from modern daily life.' },
                { text: 'Why do some people feel uncomfortable when they are alone with nothing to do?', angle: 'Suggest two possible reasons and link them to habits such as constant phone use.' },
                { text: 'How have parks and green areas in cities changed over the past few decades?', angle: 'Compare past and present, then say whether the change has been positive and why.' },
                { text: 'To what extent should city governments protect quiet areas from development?', angle: 'State your position clearly, weigh the needs of residents against growth, and give one example.' },
                { text: 'What are the advantages and disadvantages of living in a very busy city?', angle: 'Balance two benefits against two drawbacks, then say who might prefer each lifestyle.' },
            ],
        },
    },
    {
        id: 'speaking-3', title: 'Speaking · Practice test 3',
        description: 'Home, transport and music; an everyday object you rely on; possessions and technology.',
        part1: {
            topics: [
                { title: 'Your home', questions: ['Do you live in a house or an apartment?', 'Which room do you spend the most time in?', 'What do you like most about the place where you live?', 'Would you like to move to a different kind of home in the future?'] },
                { title: 'Public transport', questions: ['How do you usually travel around your town or city?', 'Do you often use buses, trains or trams?', 'What do you do while you are travelling?', 'Was transport different in your area when you were younger?'] },
                { title: 'Music', questions: ['What kind of music do you enjoy listening to?', 'When do you usually listen to music?', 'Did you learn to play any instrument at school?', 'Do you prefer listening to music alone or with other people?'] },
            ],
        },
        part2: {
            prompt: 'Describe an object that you use almost every day and would find hard to live without.',
            bullets: ['what the object is', 'how long you have had it', 'what you use it for', 'and explain why it is so useful to you'],
            followUp: 'If you lost it, would you buy exactly the same thing again?',
            ideas: ['Describe its size, shape, colour or condition.', 'Say how you got it and whether it was a purchase or a gift.', 'Give an example of a day when it was especially helpful.', 'Mention what you would use instead if you did not have it.', 'Say whether you feel attached to it or only value its usefulness.'],
        },
        part3: {
            theme: 'Possessions, technology and consumer habits',
            questions: [
                { text: 'What kinds of objects do people in your country usually keep for a long time?', angle: 'Give two or three examples and explain why people value them.' },
                { text: 'Do you think people buy more things than they really need these days?', angle: 'Give your opinion, then support it with advertising or fashion as an example.' },
                { text: 'Why do some people prefer to repair old things rather than replace them?', angle: 'Offer practical, emotional and environmental reasons, and choose the strongest one.' },
                { text: 'How has the way people shop changed over the last twenty years?', angle: 'Compare past and present, then explain one cause and one result of the change.' },
                { text: 'To what extent do the things we own show what kind of person we are?', angle: 'Say how far you agree, give an example, and mention a situation where possessions can mislead.' },
                { text: 'What are the advantages and disadvantages of products that are made to be replaced quickly?', angle: 'Explain the benefit for users and makers, then the cost to people and the environment, and give a balanced conclusion.' },
            ],
        },
    },
    {
        id: 'speaking-4', title: 'Speaking · Practice test 4',
        description: 'Neighbourhood, weekends and photos; a trip that did not go to plan; travel and planning.',
        part1: {
            topics: [
                { title: 'Your neighbourhood', questions: ['What is your neighbourhood like?', 'Do you know many of your neighbours?', 'What facilities are there near where you live?', 'Is there anything you would like to improve in your area?'] },
                { title: 'Weekends', questions: ['What do you usually do at the weekend?', 'Do you prefer to plan your weekends or stay flexible?', 'Is there a place you like to visit on days off?', 'How is a weekend different from a weekday for you?'] },
                { title: 'Taking photos', questions: ['Do you like taking photos?', 'What kinds of things do you usually photograph?', 'Do you ever print your photos or do you keep them on a device?', 'Did people in your family take many photos when you were a child?'] },
            ],
        },
        part2: {
            prompt: 'Describe a journey you made when things did not go as planned.',
            bullets: ['where you were going and who you were with', 'what went differently from the plan', 'how you dealt with the problem', 'and say how you felt about the journey afterwards'],
            followUp: 'Has this experience changed the way you plan trips?',
            ideas: ['Set the scene with the purpose and the means of transport.', 'Tell the story in a clear order: before, during and after the problem.', 'Describe one decision you or your companions made quickly.', 'Include how your mood changed during the journey.', 'End with what you learned or what you laugh about now.'],
        },
        part3: {
            theme: 'Travel, planning and the unexpected',
            questions: [
                { text: 'What kinds of problems do people commonly face when they travel?', angle: 'List a few problems, then explain which are the most difficult to solve and why.' },
                { text: 'Do you think it is better to plan a trip carefully or to leave room for surprises?', angle: 'Choose a side or find a middle position, and support it with one personal or general example.' },
                { text: 'Why do some people enjoy travelling to unfamiliar places more than to well-known ones?', angle: 'Give two reasons based on curiosity and personality, then mention a possible risk.' },
                { text: 'How has technology changed the way people organise and experience journeys?', angle: 'Compare earlier methods with current ones, then explain one gain and one loss.' },
                { text: 'To what extent does international tourism benefit the places that receive visitors?', angle: 'Give a position, discuss economic and social effects, and mention a limit to the benefit.' },
                { text: 'What are the advantages and disadvantages of travelling alone instead of with a group?', angle: 'Balance freedom and independence against safety and shared costs, then say who it suits best.' },
            ],
        },
    },
    {
        id: 'speaking-5', title: 'Speaking · Practice test 5',
        description: 'Studies, food and punctuality; a skill you want to learn; skills, work and change.',
        part1: {
            topics: [
                { title: 'Your studies', questions: ['What subject are you studying, or what did you study in the past?', 'Why did you choose that subject?', 'What part of your studies do you find most interesting?', 'Would you like to study something different later in life?'] },
                { title: 'Food and cooking', questions: ['Do you enjoy cooking?', 'Who usually prepares meals in your home?', 'What is a typical meal in your country?', 'Have your eating habits changed since you were younger?'] },
                { title: 'Being on time', questions: ['Are you usually on time for appointments?', 'What do you do to avoid being late?', 'How do people in your country feel about people who arrive late?', 'Do you think you were more or less punctual when you were a child?'] },
            ],
        },
        part2: {
            prompt: 'Describe a skill you would like to learn in the future.',
            bullets: ['what the skill is', 'how you would like to learn it', 'what could make it difficult for you', 'and explain why you want to have this skill'],
            followUp: 'Do you think you will start learning it soon?',
            ideas: ['Say where the interest came from, such as someone you saw or a need you have.', 'Describe the steps or resources you would use to begin.', 'Mention time, money or confidence as possible obstacles.', 'Imagine one situation where you would be using the skill well.', 'Explain how it connects to your goals or your free time.'],
        },
        part3: {
            theme: 'Skills, work and a changing world',
            questions: [
                { text: 'What skills do young people in your country usually learn outside school?', angle: 'Give two or three examples and say who or what teaches them.' },
                { text: 'Why do some people give up learning a new skill before they become good at it?', angle: 'Offer reasons about motivation and difficulty, then suggest how people might keep going.' },
                { text: 'Do you think practical skills are as valuable as academic qualifications?', angle: 'Present your opinion, compare how each is rewarded in work, and give one example.' },
                { text: 'How have the skills that employers want changed over the past few decades?', angle: 'Compare then and now, link the change to technology, and give one example.' },
                { text: 'To what extent will automation reduce the need for human skills in the future?', angle: 'State your view, consider jobs that may change and those that may not, and keep your prediction cautious.' },
                { text: 'What are the advantages and disadvantages of changing career several times in a lifetime?', angle: 'Balance flexibility and variety against stability and experience, then give your overall view.' },
            ],
        },
    },
    {
        id: 'speaking-6', title: 'Speaking · Practice test 6',
        description: 'Daily schedule, reading and colours; a documentary or podcast; media and information.',
        part1: {
            topics: [
                { title: 'Your daily schedule', questions: ['What does a typical weekday look like for you?', 'Which part of the day do you find most productive?', 'Do you prefer to follow a fixed routine or change things often?', 'Would you like to change anything about your daily schedule?'] },
                { title: 'Reading', questions: ['Do you enjoy reading in your free time?', 'What do you usually read: books, articles, messages or something else?', 'Where do you like to read?', 'Did you read more or less when you were a child?'] },
                { title: 'Colours', questions: ['What is your favourite colour?', 'Do you often wear or choose things in that colour?', 'Are there colours that are popular in your country for special occasions?', 'Do colours affect how you feel in a room?'] },
            ],
        },
        part2: {
            prompt: 'Describe a documentary, podcast or video that taught you something new.',
            bullets: ['what it was about and where you found it', 'who made it or who was in it, if you know', 'what you learned from it', 'and explain why you would or would not recommend it to others'],
            followUp: 'Have you looked for more information on the same subject since then?',
            ideas: ['Give the title or a short description and the format.', 'Describe the moment you decided to watch or listen to it.', 'Pick one surprising fact or idea and explain it simply.', 'Say how it changed what you do or think.', 'Say who might enjoy it and who might not.'],
        },
        part3: {
            theme: 'Media, information and trust',
            questions: [
                { text: 'What kinds of programmes or videos are most popular with people in your country?', angle: 'Name a few types and give a likely reason for the popularity of each.' },
                { text: 'Do you think people learn more from video and audio than from reading?', angle: 'Compare the two, give an example of each, and say whether it depends on the person or the subject.' },
                { text: 'Why do some people trust information they find online without checking it?', angle: 'Suggest two reasons, such as convenience or habit, and mention one possible consequence.' },
                { text: 'How has the way people get news and information changed in recent years?', angle: 'Compare past and present sources, then explain one benefit and one problem of the change.' },
                { text: 'To what extent should media companies be responsible for the accuracy of what they publish?', angle: 'Give your position, explain who else shares responsibility, and support it with a reasoned example.' },
                { text: 'What are the advantages and disadvantages of having so much entertainment available at any time?', angle: 'Balance choice and convenience against time loss and reduced attention, then give a brief conclusion.' },
            ],
        },
    },
];
