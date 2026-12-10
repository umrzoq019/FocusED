import { ieltsSpeakingMocks } from '../../content/ielts-speaking-mocks.mjs';
import { ExamValidationError } from './exam-validation.mjs';

const rate = 12000;
export const SPEAKING_CRITERIA = {
    fluency: 'Fluency and coherence',
    lexical: 'Lexical resource',
    grammar: 'Grammatical range and accuracy',
    pronunciation: 'Pronunciation',
};

export function readSpeakingFeedbackInput(body) {
    const { testId, prompt, audio } = body || {};
    const test = ieltsSpeakingMocks.find(row => row.id === testId);
    const prompts = test && [
        ...test.part1.topics.flatMap(topic => topic.questions),
        test.part2.prompt,
        test.part2.followUp,
        ...test.part3.questions.map(question => question.text),
    ];
    if (!prompts?.includes(prompt)) throw new ExamValidationError('Choose a recording from this Speaking practice.');
    if (typeof audio !== 'string' || audio.length < 60 || audio.length > 3_840_060 || !/^[A-Za-z0-9+/]+={0,2}$/.test(audio)) {
        throw new ExamValidationError('Choose a valid recording up to 2 minutes.');
    }
    const wav = Buffer.from(audio, 'base64');
    if (wav.length < 44 || wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 16) !== 'WAVEfmt ' ||
        wav.toString('ascii', 36, 40) !== 'data' || wav.readUInt32LE(4) !== wav.length - 8 ||
        wav.readUInt16LE(20) !== 1 || wav.readUInt16LE(22) !== 1 || wav.readUInt16LE(34) !== 16 ||
        wav.readUInt32LE(24) !== rate || wav.readUInt32LE(40) !== wav.length - 44 ||
        (wav.length - 44) % 2 !== 0 || wav.length - 44 < 6 * rate || wav.length - 44 > 240 * rate) {
        throw new ExamValidationError('Choose a valid WAV recording between 3 seconds and 2 minutes.');
    }
    return { prompt, audio };
}

const string = { type: 'string' };
export const speakingFeedbackSchema = {
    type: 'object', additionalProperties: false,
    required: ['assessable', 'reason', 'criteria', 'retry'],
    properties: {
        assessable: { type: 'boolean' }, reason: string, retry: string,
        criteria: {
            type: 'array', maxItems: 4, items: {
                type: 'object', additionalProperties: false, required: ['id', 'observation', 'action'],
                properties: { id: { type: 'string', enum: Object.keys(SPEAKING_CRITERIA) }, observation: string, action: string },
            },
        },
    },
};
export function normalizeSpeakingFeedback(data) {
    const valid = (value, max = 700) => typeof value === 'string' && value.trim() && value.trim().length <= max;
    if (data?.assessable === false) throw new ExamValidationError(
        valid(data.reason, 350) ? data.reason.trim() : 'There was not enough clear speech to review this answer.', 422);
    if (data?.assessable !== true || !Array.isArray(data.criteria) || data.criteria.length !== 4 || !valid(data.retry)) {
        throw new ExamValidationError('The provider did not return usable Speaking feedback.', 502);
    }
    const criteria = Object.entries(SPEAKING_CRITERIA).map(([id, label]) => {
        const matching = data.criteria.filter(row => row?.id === id);
        const [row] = matching;
        if (matching.length !== 1 || !valid(row.observation) || !valid(row.action)) {
            throw new ExamValidationError('The provider did not return usable Speaking feedback.', 502);
        }
        return { id, label, observation: row.observation.trim(), action: row.action.trim() };
    });
    return { criteria, retry: data.retry.trim() };
}
