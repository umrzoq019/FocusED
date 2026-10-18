import { IELTS_MASTERY_WORKSHOPS } from './focused-mastery-ielts.mjs';
import { CALCULUS_MASTERY_WORKSHOPS } from './focused-mastery-calculus.mjs';
import { COMPUTING_MASTERY_WORKSHOPS } from './focused-mastery-computing.mjs';

export const FOCUSED_MASTERY_VERSION = 'focused-mastery-v1';
export const FOCUSED_MASTERY_REVIEWED = '2026-10-18';
export const FOCUSED_MASTERY_SCOPE = 'Additional original worked practice inside existing first units: IELTS Academic Reading evidence, AP Calculus AB/BC limits and continuity, and Cambridge 9618 data representation. No new syllabus units or subjects. These are learning workshops, not official papers or calibrated mock examinations.';
export const FOCUSED_MASTERY_WORKSHOPS = [
    ...IELTS_MASTERY_WORKSHOPS,
    ...CALCULUS_MASTERY_WORKSHOPS,
    ...COMPUTING_MASTERY_WORKSHOPS,
];
