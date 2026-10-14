import {
    CHEM_PREP_SUBJECTS,
    CHEM_PREP_UNITS,
    CHEM_PREP_MATERIALS,
    CHEM_PREP_FLASHCARDS,
    CHEM_PREP_QUESTIONS,
    CHEM_COURSES,
    CHEM_COURSE_SUBTOPICS,
    CHEM_COURSE_LECTURES
} from '../app/lib/default-chemistry.js';

console.log('Successfully imported default-chemistry.js:');
console.log('- Subjects:', CHEM_PREP_SUBJECTS.length);
console.log('- Units:', CHEM_PREP_UNITS.length);
console.log('- Flashcards:', CHEM_PREP_FLASHCARDS.length);
console.log('- Questions:', CHEM_PREP_QUESTIONS.length);
console.log('- Courses:', CHEM_COURSES.length);
console.log('- Subtopics:', CHEM_COURSE_SUBTOPICS.length);
console.log('- Lectures:', CHEM_COURSE_LECTURES.length);
