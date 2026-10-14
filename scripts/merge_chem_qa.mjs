import fs from 'fs';
import path from 'path';
import { part1Flashcards, part1Questions } from './build_chem_topics_1_to_5.mjs';
import { part2Flashcards, part2Questions } from './build_chem_topics_6_to_11.mjs';

const allFlashcards = [...part1Flashcards, ...part2Flashcards];
const allQuestions = [...part1Questions, ...part2Questions];

console.log(`Merged Chemistry Content:`);
console.log(`- Total Flashcards: ${allFlashcards.length}`);
console.log(`- Total Questions: ${allQuestions.length}`);

const targetPath = path.resolve('app/lib/chemistry-qa.json');

fs.writeFileSync(targetPath, JSON.stringify({
    flashcards: allFlashcards,
    questions: allQuestions
}, null, 2), 'utf8');

console.log(`Successfully written to ${targetPath}!`);
