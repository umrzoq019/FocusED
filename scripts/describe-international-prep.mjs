import {writeFileSync} from 'node:fs';
import {SAT_IELTS_SUBJECTS} from '../content/sat-ielts-curriculum.mjs';
import {CAMBRIDGE_SUBJECTS} from '../content/cambridge-curriculum.mjs';
import {AP_SUBJECTS} from '../content/ap-curriculum.mjs';
import {validateInternationalSubjects} from './lib/international-prep-import.mjs';
import {CURRICULUM_RELEASE_DATE} from '../content/curriculum-release.mjs';
const subjects=[...SAT_IELTS_SUBJECTS,...CAMBRIDGE_SUBJECTS,...AP_SUBJECTS];
validateInternationalSubjects(subjects);
const units=subjects.flatMap(subject=>subject.units),lessons=units.flatMap(unit=>unit.lessons);
const body=['# FocusED international preparation coverage','',`Published release: ${CURRICULUM_RELEASE_DATE}. ${subjects.length} courses, ${units.length} ordered teaching units, ${lessons.length} detailed lessons, ${units.reduce((n,u)=>n+u.questions.length,0)} answered practice items and ${units.reduce((n,u)=>n+u.flashcards.length,0)} flashcards. Each lesson contains at least 650 teaching words. Course introductions are additional to these lesson counts.`,``,`This document lists the authored release; it does not claim exhaustive coverage of every examination board, subject, sub-objective or question difficulty. Worked examples and practice are original FocusED material. English is the teaching language; the surrounding interface supports English, Uzbek, Russian, Korean and Chinese.`,``,`Open the relevant route in the preparation library, choose a subject and follow the unit order. Each course also appears in the course center with enrollment and saved lesson progress. Administrators can edit library resources and course lessons through their respective CMS views.`,``,...subjects.flatMap(subject=>[
`## ${subject.examType}: ${subject.name}`,``,`${subject.board} · ${subject.code} · ${subject.years}`,``,subject.scope,``,...([...subject.units].sort((a,b)=>a.order-b.order).flatMap(unit=>[`### ${unit.name}`,``,...unit.topics.map(topic=>'- '+topic),``,`Teaching: ${unit.lessons.map(lesson=>lesson.title).join('; ')}. Practice: ${unit.questions.length} answered items; ${unit.flashcards.length} flashcards.`,``])),`Official scope and format references:`,`` ,...subject.sources.map(source=>`- [${source.title}](${source.url})`),``])].join('\n');
writeFileSync('docs/international-curriculum.md',body+'\n');
console.log(`Documented ${subjects.length} courses and ${units.length} units.`);
