const fs = require('fs');
const path = require('path');

const files = [
    path.join(__dirname, '../supabase/seed_alevel_physics_part1.sql'),
    path.join(__dirname, '../supabase/seed_alevel_physics_part2.sql'),
    path.join(__dirname, '../supabase/seed_alevel_physics_part3.sql'),
];

let allFlashcards = [];
let allQuestions = [];

for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, 'utf8');

    // Parse flashcards
    const fcRegex = /\('([^']+)',\s*'([^']+)',\s*'([^']+)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)'\)/g;
    let match;
    while ((match = fcRegex.exec(content)) !== null) {
        allFlashcards.push({
            id: match[1],
            unitId: match[2],
            subjectId: match[3],
            front: match[4].replace(/''/g, "'"),
            back: match[5].replace(/''/g, "'")
        });
    }

    // Parse questions
    const qRegex = /\('([^']+)',\s*'([^']+)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)'\)/g;
    while ((match = qRegex.exec(content)) !== null) {
        // Skip if it's already captured as a flashcard
        if (allFlashcards.some(f => f.id === match[1])) continue;
        allQuestions.push({
            id: match[1],
            unitId: match[2],
            question: match[3].replace(/''/g, "'"),
            answer: match[4].replace(/''/g, "'")
        });
    }
}

const outPath = path.join(__dirname, '../app/lib/physics-qa.json');
fs.writeFileSync(outPath, JSON.stringify({ flashcards: allFlashcards, questions: allQuestions }, null, 2));
console.log(`Parsed ${allFlashcards.length} flashcards and ${allQuestions.length} questions.`);
