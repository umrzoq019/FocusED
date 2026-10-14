import {CAMBRIDGE_DEPTH_PACKS} from './focused-depth-cambridge.mjs';
import {CALCULUS_DEPTH_PACKS} from './focused-depth-calculus.mjs';
import {IELTS_DEPTH_PACKS} from './focused-depth-ielts.mjs';
import {DEPTH_FORMULAE} from './focused-depth-formulae.mjs';

export const FOCUSED_DEPTH_VERSION='focused-depth-v1';
export const FOCUSED_DEPTH_VERIFIED_ON='2026-10-14';
export const FOCUSED_DEPTH_PACKS=[...CAMBRIDGE_DEPTH_PACKS,...CALCULUS_DEPTH_PACKS,...IELTS_DEPTH_PACKS].map(pack=>{
    const formula=DEPTH_FORMULAE[`${pack.subjectKey}/${pack.unitKey}`];
    return formula?{...pack,studyNotes:pack.studyNotes+'\n\nKey relationship\n'+formula}:pack;
});
export const FOCUSED_DEPTH_SCOPE='Original topic-wise practice and worked workshops inside the existing Cambridge 9709 AS/A2, IELTS Academic and AP Calculus AB/BC units. No new subjects or syllabus units. Official past papers are linked separately and are not copied, adapted or automatically graded.';
