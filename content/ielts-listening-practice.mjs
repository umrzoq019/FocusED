// Original short skill practices; not complete official IELTS recordings or mocks.
export const IELTS_LISTENING_VERSION = 'focused-ielts-audio-v1';
export const IELTS_LISTENING_UNIT = 'focused-international-v1-unit-ielts-academic-listening-listening-evidence';
export const IELTS_LISTENING_SETS = [
    { key: 'visitor-booking', title: 'Visitor booking: corrections and precise details', level: 'Foundation → developing', type: 'completion',
        instructions: 'Complete the booking notes. Write ONE WORD AND/OR A NUMBER for each answer. A hyphenated word counts as one word. Listen for corrected information.',
        audio: '/audio/ielts-listening/visitor-booking.mp3',
        transcript: `Hello, this is the coordinator of the Riverside Study Centre, returning your message about a group visit. I have entered your booking, but please check these details before you arrive.

The visit is on the nineteenth of November. Your original email mentioned the eighteenth, but the laboratories are closed that day, so we agreed on the nineteenth instead. We had planned to start at ten fifteen. The guide has another appointment, however, so your confirmed start time is ten forty-five. Please arrive ten minutes before that, rather than at the old time.

Your group should use the west entrance. The main entrance faces the bus station, but it is being repaired. The west entrance is beside the bicycle stands, and a member of staff will meet you there. The meeting room is called Willow. That is W, I, L, L, O, W. We previously used the Maple room for visits; that room is now a staff office.

We charge six pounds per visitor. I know our older leaflet says eight pounds, but the new student rate is six. You can pay for the whole group on arrival. There is no additional charge for the workshop or the printed activity booklet.

Please bring a notebook. Pens and safety glasses will be provided, so you do not need to purchase either. Bags can remain in the meeting room during the laboratory tour. Finally, if a visitor has a food allergy, please send that information before Friday. I look forward to welcoming your group.`,
        questions: [
            { key: 'date', prompt: 'Visit date: ____ November', answers: ['19', '19th', 'nineteenth'], explanation: 'The eighteenth is rejected because the laboratories are closed. The agreed date is the nineteenth.' },
            { key: 'time', prompt: 'Confirmed start time: ____', answers: ['10:45', '10.45', '10 45', '1045'], explanation: '10:15 is the old plan; the confirmed start is 10:45. Arriving ten minutes early does not change the start time.' },
            { key: 'entrance', prompt: 'Entrance to use: ____', answers: ['west'], explanation: 'Use the west entrance beside the bicycle stands. The main entrance is being repaired.' },
            { key: 'room', prompt: 'Meeting room name: ____', answers: ['willow'], explanation: 'Willow is spelled aloud. Maple is now an office, so it is a distractor.' },
            { key: 'cost', prompt: 'Cost per visitor: £____', answers: ['6', 'six'], explanation: 'The current student price is six pounds; eight pounds appears only in the older leaflet.' },
            { key: 'bring', prompt: 'Item visitors must bring: ____', answers: ['notebook'], explanation: 'Visitors bring a notebook. Pens and safety glasses are supplied.' },
        ] },
    { key: 'campus-map', title: 'Campus tour: position and direction', level: 'Developing → confident', type: 'map',
        instructions: 'Match each place to a letter A–F on the map. Each letter is used once. The accessible location table contains exactly the same map positions. North is at the top.',
        audio: '/audio/ielts-listening/campus-map.mp3',
        transcript: `Welcome to the Northfield learning campus. Before you explore, let me describe the plan. Imagine you are standing at the south gate, looking north. A straight path runs north from the gate to the central fountain, then continues to the north gate. The fountain is the fixed point for all the directions I will give.

First, the information office is on your left before you reach the fountain. In other words, it is west of the main path and south of the fountain. Collect your visitor badge there. Do not confuse it with the building directly north of the fountain, which I will describe shortly.

If you need the café, turn right at the fountain and follow the short path east. The café is directly east of the fountain, not down by the south gate. Outdoor seating is on its far side, but it is not a separate building on this plan.

The library is in the north-west corner. From the fountain, go north and then left. It is west of the path and north of the fountain. The science block is the building directly north of the fountain, between the fountain and the north gate. Those two buildings are therefore close, but the library is farther west.

The sports hall is east of the main path and south of the fountain. It is opposite the information office across the southern part of the main path. Finally, the art studio is directly west of the fountain. If you walk west from the fountain, you reach the studio without first walking north or south.

That completes the six locations. Please keep the main path clear for other visitors and return to the south gate at the end of your tour.`,
        locations: [
            { letter: 'A', label: 'North-west: west of the path, north of the fountain', x: 100, y: 55 },
            { letter: 'B', label: 'Directly north of the fountain, on the main path', x: 270, y: 55 },
            { letter: 'C', label: 'Directly west of the fountain', x: 100, y: 150 },
            { letter: 'D', label: 'Directly east of the fountain', x: 440, y: 150 },
            { letter: 'E', label: 'South-west: west of the path, south of the fountain', x: 100, y: 245 },
            { letter: 'F', label: 'South-east: east of the path, south of the fountain', x: 440, y: 245 },
        ],
        questions: [
            { key: 'information', prompt: 'Information office', answers: ['e'], explanation: 'It is left when facing north before reaching the fountain: south-west, position E.' },
            { key: 'cafe', prompt: 'Café', answers: ['d'], explanation: 'Turn east directly from the fountain: position D.' },
            { key: 'library', prompt: 'Library', answers: ['a'], explanation: 'The library is in the north-west corner, position A, not the building directly north.' },
            { key: 'science', prompt: 'Science block', answers: ['b'], explanation: 'It is directly north of the fountain between it and the north gate: position B.' },
            { key: 'sport', prompt: 'Sports hall', answers: ['f'], explanation: 'It is south-east, opposite the information office across the southern main path: position F.' },
            { key: 'art', prompt: 'Art studio', answers: ['c'], explanation: 'Walking directly west from the fountain reaches position C.' },
        ] },
    { key: 'irrigation-lecture', title: 'Research lecture: evidence and limitations', level: 'Confident → advanced', type: 'choice',
        instructions: 'Choose ONE answer, A, B or C, for each question. Distinguish the researcher’s conclusion from a possible explanation and a limitation.',
        audio: '/audio/ielts-listening/irrigation-lecture.mp3',
        transcript: `Today I will discuss a small irrigation study carried out in a university greenhouse. The project compared watering methods for tomato plants. Its main purpose was to test whether a sensor controlled system could reduce water use while maintaining crop yield. It was not designed to find the best tasting tomato variety or to replace all farm workers.

The researchers placed twenty-four plants into two groups of twelve. Every plant came from the same variety, and both groups received the same light, soil mixture and fertiliser. One group was watered manually on a fixed schedule. The other received water when a soil sensor indicated that moisture had fallen below a set threshold. The team recorded water use every day for eight weeks.

The sensor group used eighteen per cent less water. Average fruit weight was almost the same in the two groups. This does not prove that sensors will always produce identical yields, but it suggests that lower water consumption did not reduce yield in this particular experiment. Notice that the study measured fruit weight, not flavour or consumer preference.

There was also a practical problem. During the first week, one sensor gave an incorrect reading because it had been placed too close to the edge of its container. The team moved the sensor and checked its readings against a handheld meter. The problem was placement, not an empty battery or a break in the water pipe.

The strongest limitation is the setting. All the plants grew in one controlled greenhouse. Rainfall, different soils and changing outdoor temperatures might affect results on farms. The next step should therefore be trials at several outdoor sites. Buying a larger greenhouse would not directly test that question.

For now, the evidence supports a cautious conclusion: sensor guided watering can save water under the tested conditions. A recommendation for widespread use requires further field evidence and an assessment of installation and maintenance costs.`,
        questions: [
            { key: 'aim', prompt: 'What was the study’s main aim?', options: ['To improve the flavour of tomatoes', 'To reduce water use without lowering yield', 'To replace farm workers'], answers: ['b'], explanation: 'The opening states the aim: water saving while maintaining crop yield. Flavour and worker replacement are explicitly excluded.' },
            { key: 'controlled', prompt: 'Which factor was kept the same in both groups?', options: ['The watering schedule', 'The amount of water used', 'The soil mixture'], answers: ['c'], explanation: 'Light, soil mixture and fertiliser were controlled. The watering method differed and water use was an outcome.' },
            { key: 'result', prompt: 'What result did the researchers report?', options: ['Lower water use with similar average fruit weight', 'Larger fruit in every sensor-controlled plant', 'Better taste and lower installation costs'], answers: ['a'], explanation: 'The sensor group used 18% less water with almost the same average fruit weight. The study does not claim every plant improved or measure taste/cost savings.' },
            { key: 'fault', prompt: 'Why was one sensor’s reading incorrect?', options: ['Its battery had run out', 'A water pipe was broken', 'It was positioned badly'], answers: ['c'], explanation: 'The sensor was too close to the container edge. Moving it and checking against a handheld meter addressed the placement problem.' },
            { key: 'next', prompt: 'What is the recommended next research step?', options: ['Build a larger controlled greenhouse', 'Run trials at several outdoor sites', 'Measure only the flavour of the crop'], answers: ['b'], explanation: 'Outdoor multi-site trials would test whether greenhouse results generalise to rainfall, soils and temperature changes.' },
            { key: 'conclusion', prompt: 'Which conclusion best matches the evidence?', options: ['Water savings are possible under the conditions tested', 'All farms should immediately install sensors', 'Sensor watering always gives identical yields'], answers: ['a'], explanation: 'The conclusion is conditional. Broader recommendations need field evidence and cost assessment; “all” and “always” overstate this small study.' },
        ] },
];

export const listeningQuestionId = (setKey, questionKey) => `${IELTS_LISTENING_VERSION}-${setKey}-${questionKey}`;
export function listeningQuestionRows() {
    return IELTS_LISTENING_SETS.flatMap(set => set.questions.map(question => ({ id: listeningQuestionId(set.key, question.key), unit_id: IELTS_LISTENING_UNIT,
        question: `${set.title}\n${set.instructions}\n\n${question.prompt}${question.options ? '\n' + question.options.map((option, index) => `${String.fromCharCode(65 + index)}. ${option}`).join('\n') : ''}`,
        answer: `Answer: ${question.answers.join(' | ')}\n\n${question.explanation}` })));
}
