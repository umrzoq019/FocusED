import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { packSql } from './build-prep-pack-sql.mjs';
import { MECHANICS_PACK } from '../content/alevel-mechanics-practice.mjs';
import { IELTS_GT_PACK } from '../content/ielts-general-training-practice.mjs';
import { IGCSE_CHEMISTRY_91_PACK } from '../content/igcse-chemistry-91-practice.mjs';
import { IGCSE_BIOLOGY_91_PACK } from '../content/igcse-biology-91-practice.mjs';
import { BIOLOGY_9700_AS_PACK } from '../content/alevel-biology-9700-as-practice.mjs';
import { BIOLOGY_9700_A2_PACK } from '../content/alevel-biology-9700-a2-practice.mjs';
import { PHYSICS_9702_AS_LESSONS_PACK } from '../content/alevel-physics-9702-as-lessons.mjs';
import { PHYSICS_9702_A2_PACK } from '../content/alevel-physics-9702-a2-lessons.mjs';
import { CS_9618_EXAM_PRACTICE_PACK } from '../content/alevel-cs-9618-exam-practice.mjs';
import { PHYSICS_9702_AS_EXAM_PRACTICE_PACK } from '../content/alevel-physics-9702-as-exam-practice.mjs';
import { CHEMISTRY_9701_LESSONS_PACK } from '../content/alevel-chemistry-9701-lessons.mjs';
import { PHYSICS_9702_A2_EXAM_PRACTICE_PACK } from '../content/alevel-physics-9702-a2-exam-practice.mjs';
import { CS_9618_QUESTION_BANK_PACK } from '../content/alevel-cs-9618-question-bank.mjs';
import { PHYSICS_9702_A2_QUESTION_BANK_PACK } from '../content/alevel-physics-9702-a2-question-bank.mjs';
import { CS_9618_CHAPTER1_EXAM_PRACTICE_PACK } from '../content/alevel-cs-9618-chapter1-exam-practice.mjs';
import { IGCSE_MATHS_91_LESSONS_PACK } from '../content/igcse-maths-91-lessons.mjs';
import { BIOLOGY_9700_QUESTION_BANK_PACK } from '../content/alevel-biology-9700-question-bank.mjs';
import { FURTHER_MATHS_9231_QUESTION_BANK_PACK } from '../content/alevel-further-maths-9231-question-bank.mjs';
import { MATHS_9709_MECHANICS_QUESTION_BANK_PACK } from '../content/alevel-maths-9709-mechanics-question-bank.mjs';
import { MATHS_9709_AS_QUESTION_BANK_PACK } from '../content/alevel-maths-9709-as-question-bank.mjs';
import { MATHS_9709_A2_QUESTION_BANK_PACK } from '../content/alevel-maths-9709-a2-question-bank.mjs';
import { PHYSICS_9702_A2_QUESTION_BANK_2_PACK } from '../content/alevel-physics-9702-a2-question-bank-2.mjs';
import { CHEMISTRY_9701_QUESTION_BANK_PACK } from '../content/alevel-chemistry-9701-question-bank.mjs';
import { CS_9618_QUESTION_BANK_2_PACK } from '../content/alevel-cs-9618-question-bank-2.mjs';
import { CS_9618_A2_QUESTION_BANK_2_PACK } from '../content/alevel-cs-9618-a2-question-bank-2.mjs';
import { PHYSICS_9702_AS_QUESTION_BANK_2_PACK } from '../content/alevel-physics-9702-as-question-bank-2.mjs';
import { IGCSE_MATHS_0580_QUESTION_BANK_PACK } from '../content/igcse-maths-0580-question-bank.mjs';
import { AP_PHYSICS_1_QUESTION_BANK_PACK } from '../content/ap-physics-1-question-bank.mjs';
import { AP_STATISTICS_QUESTION_BANK_PACK } from '../content/ap-statistics-question-bank.mjs';
import { AP_CSA_QUESTION_BANK_PACK } from '../content/ap-csa-question-bank.mjs';
import { IGCSE_BIOLOGY_91_QUESTION_BANK_PACK } from '../content/igcse-biology-91-question-bank.mjs';
import { IGCSE_CHEMISTRY_91_QUESTION_BANK_PACK } from '../content/igcse-chemistry-91-question-bank.mjs';
import { PHYSICS_9702_AS_DEEPER_STUDY_PACK } from '../content/alevel-physics-9702-as-deeper-study.mjs';
import { PHYSICS_9702_A2_DEEPER_STUDY_1_PACK } from '../content/alevel-physics-9702-a2-deeper-study-1.mjs';
import { PHYSICS_9702_A2_DEEPER_STUDY_2_PACK } from '../content/alevel-physics-9702-a2-deeper-study-2.mjs';
import { CS_9618_FLASHCARDS_PACK } from '../content/alevel-cs-9618-flashcards.mjs';
import { PHYSICS_9702_A2_FLASHCARDS_PACK } from '../content/alevel-physics-9702-a2-flashcards.mjs';
import { CS_9618_QUESTION_BANK_3_PACK } from '../content/alevel-cs-9618-question-bank-3.mjs';
import { BIOLOGY_9700_QUESTION_BANK_2_PACK } from '../content/alevel-biology-9700-question-bank-2.mjs';
import { FURTHER_MATHS_9231_QUESTION_BANK_2_PACK } from '../content/alevel-further-maths-9231-question-bank-2.mjs';
import { CALCULUS_AB_QUESTION_BANK_PACK, CALCULUS_BC_QUESTION_BANK_PACK } from '../content/ap-calculus-question-bank.mjs';
import { MATHS_91_QUESTION_BANK_PACK } from '../content/igcse-maths-91-question-bank.mjs';
import { PHYSICS_9702_A2_QUESTION_BANK_3_PACK } from '../content/alevel-physics-9702-a2-question-bank-3.mjs';
import { CS_9618_QUESTION_BANK_4_PACK } from '../content/alevel-cs-9618-question-bank-4.mjs';
import { CS_9618_QUESTION_BANK_5_PACK } from '../content/alevel-cs-9618-question-bank-5.mjs';
import { BIOLOGY_9700_FLASHCARDS_PACK } from '../content/alevel-biology-9700-flashcards.mjs';
import { PHYSICS_9702_AS_DEFINITIONS_PACK } from '../content/alevel-physics-9702-as-definitions.mjs';
import { CS_9618_AS_KEY_TERMS_PACK } from '../content/alevel-cs-9618-as-key-terms.mjs';
import { PHYSICS_9702_A2_DEFINITIONS_PACK } from '../content/alevel-physics-9702-a2-definitions.mjs';
import { CS_9618_A2_KEY_TERMS_PACK } from '../content/alevel-cs-9618-a2-key-terms.mjs';
import { MATHS_9709_AS_FLASHCARDS_PACK, MATHS_9709_A2_FLASHCARDS_PACK, MATHS_9709_MECHANICS_FLASHCARDS_PACK } from '../content/alevel-maths-9709-flashcards.mjs';
import { FURTHER_MATHS_9231_FLASHCARDS_PACK } from '../content/alevel-further-maths-9231-flashcards.mjs';
import { CALCULUS_AB_FLASHCARDS_PACK, CALCULUS_BC_FLASHCARDS_PACK } from '../content/ap-calculus-flashcards.mjs';
import { MATHS_0580_FLASHCARDS_PACK } from '../content/igcse-maths-0580-flashcards.mjs';
import { AP_PHYSICS_1_FLASHCARDS_PACK, AP_CSA_FLASHCARDS_PACK, AP_STATISTICS_FLASHCARDS_PACK, SAT_MATHS_FLASHCARDS_PACK, SAT_READING_WRITING_FLASHCARDS_PACK } from '../content/ap-sat-flashcards.mjs';
import { IGCSE_BIOLOGY_91_FLASHCARDS_PACK, IGCSE_CHEMISTRY_91_FLASHCARDS_PACK } from '../content/igcse-science-91-flashcards.mjs';
import { IELTS_LISTENING_FLASHCARDS_PACK, IELTS_READING_FLASHCARDS_PACK, IELTS_SPEAKING_FLASHCARDS_PACK, IELTS_WRITING_FLASHCARDS_PACK, IELTS_GT_FLASHCARDS_PACK, IELTS_QUESTION_BANK_PACK_SPEAKING, IELTS_QUESTION_BANK_PACK_WRITING, IELTS_QUESTION_BANK_PACK_GT } from '../content/ielts-flashcards-and-bank.mjs';
import { PRESIDENTIAL_MATHS_BANK_PACK, DTM_MATHS_BANK_PACK, IB_AA_SL_BANK_PACK } from '../content/starter-maths-question-bank.mjs';
import { CS_9618_TRACE_AND_WRITE_PACK } from '../content/alevel-cs-9618-trace-and-write.mjs';
import { PHYSICS_9702_AS_EXAM_QUESTIONS_PACK } from '../content/alevel-physics-9702-as-exam-questions.mjs';
import { BIOLOGY_9700_PAPER_STYLE_PACK } from '../content/alevel-biology-9700-paper-style.mjs';
import { CHEMISTRY_9701_PAPER_STYLE_PACK } from '../content/alevel-chemistry-9701-paper-style.mjs';
import { IGCSE_BIOLOGY_PAPER_STYLE_PACK } from '../content/igcse-biology-91-paper-style.mjs';
import { IGCSE_CHEMISTRY_PAPER_STYLE_PACK } from '../content/igcse-chemistry-91-paper-style.mjs';
import { IGCSE_PHYSICS_0625_PACK } from '../content/igcse-physics-0625.mjs';

const packs = [
    [MECHANICS_PACK, '20261215110000_mechanics_9709_practice.sql', 5],
    [IELTS_GT_PACK, '20261215110100_ielts_general_training_practice.sql', 2],
    [IGCSE_CHEMISTRY_91_PACK, '20261215130000_igcse_chemistry_91_practice.sql', 6],
    [IGCSE_BIOLOGY_91_PACK, '20261215130100_igcse_biology_91_practice.sql', 7],
    [BIOLOGY_9700_AS_PACK, '20261215140000_biology_9700_as_practice.sql', 8],
    [BIOLOGY_9700_A2_PACK, '20261215150000_biology_9700_a2_practice.sql', 8],
    [PHYSICS_9702_AS_LESSONS_PACK, '20261216110000_physics_9702_as_lessons.sql', 11],
    [PHYSICS_9702_A2_PACK, '20261216120000_physics_9702_a_level_units.sql', 14],
    [CS_9618_EXAM_PRACTICE_PACK, '20261216130000_cs_9618_exam_practice.sql', 19],
    [PHYSICS_9702_AS_EXAM_PRACTICE_PACK, '20261216140000_physics_9702_as_exam_practice.sql', 11],
    [CHEMISTRY_9701_LESSONS_PACK, '20261216150000_chemistry_9701_lessons.sql', 14],
    [PHYSICS_9702_A2_EXAM_PRACTICE_PACK, '20261216160000_physics_9702_a_level_exam_practice.sql', 14],
    [CS_9618_QUESTION_BANK_PACK, '20261216170000_cs_9618_question_bank.sql', 22],
    [PHYSICS_9702_A2_QUESTION_BANK_PACK, '20261216180000_physics_9702_a_level_question_bank.sql', 14],
    [CS_9618_CHAPTER1_EXAM_PRACTICE_PACK, '20261216190000_cs_9618_chapter1_exam_practice.sql', 3],
    [IGCSE_MATHS_91_LESSONS_PACK, '20261216200000_igcse_maths_91_lessons.sql', 17],
    [BIOLOGY_9700_QUESTION_BANK_PACK, '20261216210000_biology_9700_question_bank.sql', 19],
    [FURTHER_MATHS_9231_QUESTION_BANK_PACK, '20261216220000_further_maths_9231_question_bank.sql', 24],
    [MATHS_9709_MECHANICS_QUESTION_BANK_PACK, '20261216230000_maths_9709_mechanics_question_bank.sql', 5],
    [MATHS_9709_AS_QUESTION_BANK_PACK, '20261216230100_maths_9709_as_question_bank.sql', 13],
    [MATHS_9709_A2_QUESTION_BANK_PACK, '20261217000000_maths_9709_a2_question_bank.sql', 14],
    [PHYSICS_9702_A2_QUESTION_BANK_2_PACK, '20261217020000_physics_9702_a_level_question_bank_2.sql', 14],
    [CHEMISTRY_9701_QUESTION_BANK_PACK, '20261217030000_chemistry_9701_question_bank.sql', 3],
    [CS_9618_QUESTION_BANK_2_PACK, '20261217040000_cs_9618_question_bank_2.sql', 11],
    [CS_9618_A2_QUESTION_BANK_2_PACK, '20261217050000_cs_9618_a_level_question_bank_2.sql', 8],
    [PHYSICS_9702_AS_QUESTION_BANK_2_PACK, '20261217060000_physics_9702_as_question_bank_2.sql', 11],
    [IGCSE_MATHS_0580_QUESTION_BANK_PACK, '20261217070000_igcse_maths_0580_question_bank.sql', 9],
    [AP_PHYSICS_1_QUESTION_BANK_PACK, '20261217080000_ap_physics_1_question_bank.sql', 8],
    [AP_STATISTICS_QUESTION_BANK_PACK, '20261217081000_ap_statistics_question_bank.sql', 5],
    [AP_CSA_QUESTION_BANK_PACK, '20261217082000_ap_csa_question_bank.sql', 4],
    [IGCSE_BIOLOGY_91_QUESTION_BANK_PACK, '20261217090000_igcse_biology_91_question_bank.sql', 7],
    [IGCSE_CHEMISTRY_91_QUESTION_BANK_PACK, '20261217091000_igcse_chemistry_91_question_bank.sql', 6],
    [PHYSICS_9702_AS_DEEPER_STUDY_PACK, '20261217100000_physics_9702_as_deeper_study.sql', 11],
    [PHYSICS_9702_A2_DEEPER_STUDY_1_PACK, '20261217110000_physics_9702_a2_deeper_study_1.sql', 7],
    [PHYSICS_9702_A2_DEEPER_STUDY_2_PACK, '20261217111000_physics_9702_a2_deeper_study_2.sql', 7],
    [CS_9618_FLASHCARDS_PACK, '20261217120000_cs_9618_flashcards.sql', 22],
    [PHYSICS_9702_A2_FLASHCARDS_PACK, '20261217131000_physics_9702_a2_flashcards.sql', 14],
    [CS_9618_QUESTION_BANK_3_PACK, '20261217132000_cs_9618_question_bank_3.sql', 2],
    [BIOLOGY_9700_QUESTION_BANK_2_PACK, '20261217140000_biology_9700_question_bank_2.sql', 19],
    [FURTHER_MATHS_9231_QUESTION_BANK_2_PACK, '20261217141000_further_maths_9231_question_bank_2.sql', 24],
    [CALCULUS_AB_QUESTION_BANK_PACK, '20261217142000_calculus_ab_question_bank.sql', 8],
    [CALCULUS_BC_QUESTION_BANK_PACK, '20261217143000_calculus_bc_question_bank.sql', 10],
    [MATHS_91_QUESTION_BANK_PACK, '20261217144000_maths_91_question_bank.sql', 17],
    [PHYSICS_9702_A2_QUESTION_BANK_3_PACK, '20261217145000_physics_9702_a2_question_bank_3.sql', 14],
    [CS_9618_QUESTION_BANK_4_PACK, '20261217150000_cs_9618_question_bank_4.sql', 8],
    [CS_9618_QUESTION_BANK_5_PACK, '20261217151000_cs_9618_question_bank_5.sql', 9],
    [BIOLOGY_9700_FLASHCARDS_PACK, '20261217152000_biology_9700_flashcards.sql', 19],
    [PHYSICS_9702_AS_DEFINITIONS_PACK, '20261217153000_physics_9702_as_definitions.sql', 11],
    [CS_9618_AS_KEY_TERMS_PACK, '20261217154000_cs_9618_as_key_terms.sql', 14],
    [PHYSICS_9702_A2_DEFINITIONS_PACK, '20261217155000_physics_9702_a2_definitions.sql', 14],
    [CS_9618_A2_KEY_TERMS_PACK, '20261217156000_cs_9618_a2_key_terms.sql', 8],
    [MATHS_9709_AS_FLASHCARDS_PACK, '20261217157000_maths_9709_as_flashcards.sql', 13],
    [MATHS_9709_A2_FLASHCARDS_PACK, '20261217157100_maths_9709_a2_flashcards.sql', 14],
    [MATHS_9709_MECHANICS_FLASHCARDS_PACK, '20261217157200_maths_9709_mechanics_flashcards.sql', 5],
    [FURTHER_MATHS_9231_FLASHCARDS_PACK, '20261217158000_further_maths_9231_flashcards.sql', 24],
    [CALCULUS_AB_FLASHCARDS_PACK, '20261217159000_calculus_ab_flashcards.sql', 8],
    [CALCULUS_BC_FLASHCARDS_PACK, '20261217159100_calculus_bc_flashcards.sql', 10],
    [MATHS_0580_FLASHCARDS_PACK, '20261217159200_maths_0580_flashcards.sql', 9],
    [AP_PHYSICS_1_FLASHCARDS_PACK, '20261217160000_ap_physics_1_flashcards.sql', 8],
    [AP_CSA_FLASHCARDS_PACK, '20261217160001_ap_csa_flashcards.sql', 4],
    [AP_STATISTICS_FLASHCARDS_PACK, '20261217160002_ap_statistics_flashcards.sql', 5],
    [SAT_MATHS_FLASHCARDS_PACK, '20261217160003_sat_maths_flashcards.sql', 4],
    [SAT_READING_WRITING_FLASHCARDS_PACK, '20261217160004_sat_reading_writing_flashcards.sql', 4],
    [IGCSE_BIOLOGY_91_FLASHCARDS_PACK, '20261217161000_igcse_biology_91_flashcards.sql', 7],
    [IGCSE_CHEMISTRY_91_FLASHCARDS_PACK, '20261217161001_igcse_chemistry_91_flashcards.sql', 6],
    [IELTS_LISTENING_FLASHCARDS_PACK, '20261217162000_ielts_listening_flashcards.sql', 1],
    [IELTS_READING_FLASHCARDS_PACK, '20261217162001_ielts_reading_flashcards.sql', 1],
    [IELTS_SPEAKING_FLASHCARDS_PACK, '20261217162002_ielts_speaking_flashcards.sql', 2],
    [IELTS_WRITING_FLASHCARDS_PACK, '20261217162003_ielts_writing_flashcards.sql', 3],
    [IELTS_GT_FLASHCARDS_PACK, '20261217162004_ielts_gt_flashcards.sql', 2],
    [IELTS_QUESTION_BANK_PACK_SPEAKING, '20261217162005_ielts_speaking_question_bank.sql', 2],
    [IELTS_QUESTION_BANK_PACK_WRITING, '20261217162006_ielts_writing_question_bank.sql', 3],
    [IELTS_QUESTION_BANK_PACK_GT, '20261217162007_ielts_gt_question_bank.sql', 2],
    [PRESIDENTIAL_MATHS_BANK_PACK, '20261217163000_presidential_maths_bank.sql', 3],
    [DTM_MATHS_BANK_PACK, '20261217163001_dtm_maths_bank.sql', 3],
    [IB_AA_SL_BANK_PACK, '20261217163002_ib_aa_sl_bank.sql', 3],
    [CS_9618_TRACE_AND_WRITE_PACK, '20261217164000_cs_9618_trace_and_write.sql', 8],
    [PHYSICS_9702_AS_EXAM_QUESTIONS_PACK, '20261217165100_physics_9702_as_paper_questions.sql', 11],
    [BIOLOGY_9700_PAPER_STYLE_PACK, '20261217180000_biology_9700_paper_style.sql', 19],
    [CHEMISTRY_9701_PAPER_STYLE_PACK, '20261217181000_chemistry_9701_paper_style.sql', 14],
    [IGCSE_BIOLOGY_PAPER_STYLE_PACK, '20261217200000_igcse_biology_paper_style.sql', 7],
    [IGCSE_CHEMISTRY_PAPER_STYLE_PACK, '20261217200100_igcse_chemistry_paper_style.sql', 6],
    [IGCSE_PHYSICS_0625_PACK, '20261217201000_igcse_physics_0625.sql', 9],
];
// A unit that already had a lesson in the database may add only flashcards; every other unit,
// and every unit the pack creates, needs its own lesson and worked questions.
const keepsOwnLesson = new Set(['unit_17723792049129g401n', 'unit_1773397714604d2gbbb']);
// Inserts use on conflict do nothing, so an id that another pack already generated would be skipped
// without an error. Every lesson, question and card id must be unique across all packs.
const pad2 = (n) => String(n).padStart(2, '0');
const seenIds = new Map();
for (const [pack] of packs) for (const unit of pack.units) {
    const ids = [...(unit.lesson ? [`${pack.idPrefix}-lesson-${unit.slug}`] : []),
        ...unit.questions.map((_, i) => `${pack.idPrefix}-question-${unit.slug}-${pad2(i + 1)}`),
        ...unit.cards.map((_, i) => `${pack.idPrefix}-card-${unit.slug}-${pad2(i + 1)}`)];
    for (const id of ids) {
        assert.ok(!seenIds.has(id), `${id} is generated by both ${seenIds.get(id)} and ${pack.idPrefix} packs`);
        seenIds.set(id, pack.idPrefix);
    }
}
for (const [pack, file, unitCount] of packs) {
    assert.equal(pack.units.length, unitCount, `${pack.idPrefix} covers every kept unit`);
    assert.equal(new Set(pack.units.map((unit) => unit.slug)).size, unitCount, `${pack.idPrefix} slugs are unique`);
    for (const unit of pack.units) {
        if (pack.cardsOnly) {
            // A flashcard set adds recall cards to units that already have lessons and questions.
            assert.ok(!unit.lesson && !unit.create && !unit.questions.length, `${unit.name} adds flashcards only`);
            assert.ok(unit.cards.length >= 6, `${unit.name} adds at least six flashcards`);
        } else if (pack.questionsOnly) {
            // A question bank adds practice to units that already have lessons and flashcards.
            assert.ok(!unit.lesson && !unit.create, `${unit.name} adds questions only`);
            // Paper-style packs hold long multi-part questions, each worth several short ones.
            const minimum = pack.paperStyle ? 2 : 6;
            assert.ok(unit.questions.length >= minimum, `${unit.name} adds at least ${minimum} questions`);
            if (pack.paperStyle) for (const [question, answer] of unit.questions) {
                assert.ok(/\(a\)/.test(question) && /\[\d\]/.test(question), `${unit.name}: paper-style questions have parts and marks`);
                assert.ok(/Common error:/.test(answer), `${unit.name}: paper-style answers name a common error`);
            }
        } else {
            if (!keepsOwnLesson.has(unit.id) || unit.create) {
                assert.ok(unit.lesson?.startsWith('# '), `${unit.name} has a lesson with a heading`);
                assert.ok(unit.questions.length >= 4, `${unit.name} has worked questions`);
            }
            assert.ok(unit.cards.length >= 3, `${unit.name} has flashcards`);
        }
        if (unit.create) assert.ok(unit.id.startsWith(`unit_${pack.idPrefix.replaceAll('-', '_')}_`), `${unit.name} has a stable pack unit id`);
        for (const pair of [...unit.questions, ...unit.cards]) assert.ok(pair.length === 2 && pair.every((text) => text.trim()), `${unit.name} has no empty text`);
        assert.ok(!pack.removeEmptyUnits?.includes(unit.id), `${unit.name} is not also marked for removal`);
    }
    assert.equal(readFileSync(`supabase/migrations/${file}`, 'utf8'), packSql(pack), `${file} matches its content pack; regenerate it after editing`);
}
console.log('Prep content pack checks passed');
