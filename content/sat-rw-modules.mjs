// Playable Reading and Writing practice modules, built from the original item banks.
// Each item is a short text with its own question, so the exam room shows the text on the
// left and the answer choices on the right, like the digital SAT layout.
import { satRwModule2Questions } from './sat-rw-module-2.mjs';
import { satRwModule3Questions } from './sat-rw-module-3.mjs';
import { satRwModule4Questions } from './sat-rw-module-4.mjs';
import { satRwModule5Questions } from './sat-rw-module-5.mjs';
import { satRwModule6Questions } from './sat-rw-module-6.mjs';
import { satRwModule7Questions } from './sat-rw-module-7.mjs';
import { satRwModule8Questions } from './sat-rw-module-8.mjs';

const instructions = [
  'Each question has a short text and four answer choices. Choose the best answer; only one is correct.',
  'Timed mode allows 32 minutes for 27 questions. Untimed mode uses the same questions without a deadline.',
  'You can move between questions, mark any question for review and highlight text. Cross out choices you have ruled out.',
  'Answers, explanations and the skill behind each question appear only after you submit or time runs out.',
];

function build(number, bank) {
  const passages = bank.map(item => ({ id: 'p-' + item.id, title: item.skill, paragraphs: [{ label: 'text', text: item.text }] }));
  const questions = bank.map(item => ({
    id: item.id, passageId: 'p-' + item.id, domain: item.domain, skill: item.skill, difficulty: item.difficulty,
    prompt: item.prompt, type: 'choice', options: item.options, answers: [item.answer], explanation: item.explanation,
  }));
  return {
    slug: 'sat-rw-module-' + number,
    title: 'SAT Reading and Writing · Practice module ' + number,
    qualification: 'Digital SAT', kind: 'rw', minutes: 32,
    description: '27 original short-text questions covering craft and structure, information and ideas, Standard English conventions and expression of ideas.',
    scope: 'One fixed, uncalibrated 27-question module. This is not a complete adaptive SAT or an official College Board test.',
    instructions, passages, questions,
  };
}

export const satRwModules = [build(2, satRwModule2Questions), build(3, satRwModule3Questions), build(4, satRwModule4Questions), build(5, satRwModule5Questions), build(6, satRwModule6Questions), build(7, satRwModule7Questions), build(8, satRwModule8Questions)];
