import { buildCourseContinuationLinks } from './lib/course-continuation-import.mjs';
import { buildNationalFoundationLinks } from './lib/national-course-import.mjs';
import { buildSeededAlevelCoursePrepRows, buildSeededAlevelPrepLinks } from './lib/seeded-alevel-prep-links.mjs';
import { focusCourses } from '../app/lib/workspace-focus.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { prepHref, parsePrepLocation, resolvePrepLocation, coursePrepHref, courseStudyProgress } from '../app/lib/prep-navigation.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { PREP_LESSON_ORDER } from '../app/lib/prep-lesson-order.mjs';
import { orderedStudyMaterials } from '../app/lib/study-materials.mjs';
import { curriculumUUID } from './lib/international-prep-import.mjs';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';

const subjects=[{id:'ielts-reading',examType:'IELTS'},{id:'ielts-writing',examType:'IELTS'},{id:'calc-ab',examType:'AP'}];
const units=[{id:'reading-second',subjectId:'ielts-reading',ord:2},{id:'reading-first',subjectId:'ielts-reading',ord:1},{id:'writing-first',subjectId:'ielts-writing',ord:1},{id:'limits',subjectId:'calc-ab',ord:1}];
const context={subjects,units};

test('Preparation links retain explicit topic/view and encode identifiers within a known local route',()=>{
    const href=prepHref('ielts','ielts&other=value','unit/?#id','practice'),url=new URL(href,'https://focused.example');
    assert.equal(url.origin,'https://focused.example');assert.equal(url.pathname,'/exam-prep/ielts');
    assert.deepEqual(parsePrepLocation(url.search),{subjectId:'ielts&other=value',unitId:'unit/?#id',view:'practice'});
    assert.equal(prepHref('//external.example','x','y'),'/exam-prep');
    assert.equal(prepHref('__proto__','x','y'),'/exam-prep');
    assert.equal(prepHref('ap',null,'orphan-unit','papers'),'/exam-prep/ap');
});

test('Reloading a valid preparation link restores the exact qualification, subject, unit and tab',()=>{
    for(const view of ['study','practice','flashcards','papers']) {
        const request=parsePrepLocation(new URL(prepHref('ielts','ielts-reading','reading-second',view),'https://focused.example').search);
        assert.deepEqual(resolvePrepLocation('ielts',request,context),{subjectId:'ielts-reading',unitId:'reading-second',view});
    }
});

test('A foreign qualification or subject cannot load through a forged saved-topic URL',()=>{
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'calc-ab',unitId:'limits',view:'practice'},context),{subjectId:null,unitId:null,view:'study',error:'subject'});
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',unitId:'writing-first',view:'practice'},context),{subjectId:'ielts-reading',unitId:null,view:'study',error:'unit'});
    assert.deepEqual(resolvePrepLocation('missing',{subjectId:'calc-ab',unitId:'limits'},context),{subjectId:null,unitId:null,view:'study',error:'type'});
    assert.deepEqual(resolvePrepLocation('ielts',{unitId:'reading-first'},context),{subjectId:null,unitId:null,view:'study',error:'subject'});
});

test('A subject practice shortcut uses its first actual ordered unit without mutating native metadata',()=>{
    const before=structuredClone(context);
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',view:'practice'},context),{subjectId:'ielts-reading',unitId:'reading-first',view:'practice'});
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',view:'study'},context),{subjectId:'ielts-reading',unitId:null,view:'study'});
    assert.deepEqual(context,before);
});

test('Unknown tabs and unavailable topics offer scoped selection instead of activating arbitrary content',()=>{
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',unitId:'removed',view:'papers'},context),{subjectId:'ielts-reading',unitId:null,view:'study',error:'unit'});
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',unitId:'reading-first',view:'admin'},context),{subjectId:'ielts-reading',unitId:'reading-first',view:'study',error:'view'});
    assert.deepEqual(resolvePrepLocation('ielts',{subjectId:'ielts-reading',view:'papers'},{subjects,units:[]}),{subjectId:'ielts-reading',unitId:null,view:'study'});
});

test('All 16 native courses and 132 unit links match real stable preparation identifiers without browser crypto',()=>{
    const types={'SAT':'sat','IELTS':'ielts','A-level':'a-level','AP':'ap','IGCSE':'igcse'};let total=0;
    for(const subject of [...SAT_IELTS_SUBJECTS,...CAMBRIDGE_SUBJECTS,...AP_SUBJECTS]) {
        const courseId=curriculumUUID('course',subject.key),subjectId='focused-international-v1-subject-'+subject.key;
        assert.equal(COURSE_PREP_LINKS[courseId].subjectId,subjectId);
        for(const unit of subject.units) {
            const topicId=curriculumUUID('unit',subject.key+'-'+unit.key),unitId='focused-international-v1-unit-'+subject.key+'-'+unit.key;
            const url=new URL(coursePrepHref(courseId,topicId),'https://focused.example');
            assert.equal(url.pathname,'/exam-prep/'+types[subject.examType]);
            assert.deepEqual(parsePrepLocation(url.search),{subjectId,unitId,view:'practice'});total++;
        }
    }
    for(const [id,link] of Object.entries(buildCourseContinuationLinks())) assert.deepEqual(COURSE_PREP_LINKS[id],link);
    for(const [id,link] of Object.entries(buildNationalFoundationLinks())) assert.deepEqual(COURSE_PREP_LINKS[id],link);
    assert.equal(Object.keys(COURSE_PREP_LINKS).length,16+Object.keys(buildCourseContinuationLinks()).length+Object.keys(buildNationalFoundationLinks()).length+Object.keys(buildSeededAlevelPrepLinks()).length);assert.equal(total,132);
});

test('Seeded Cambridge Chemistry and Physics lessons stay connected to their existing topic banks',()=>{
    const seeded=buildSeededAlevelPrepLinks();
    assert.deepEqual(Object.keys(seeded).sort(),['f94f8348-791e-4898-aaf2-3ebb0c0d9e42','0a63f241-66fc-44cf-a689-0dcc87f42b22'].sort());
    assert.deepEqual(buildSeededAlevelCoursePrepRows(),[
        {course_id:'f94f8348-791e-4898-aaf2-3ebb0c0d9e42',subject_id:'sub_alevel_chem'},
        {course_id:'0a63f241-66fc-44cf-a689-0dcc87f42b22',subject_id:'sub_alevel_phys'},
    ]);
    const courses=Object.keys(seeded).map(id=>({id}));
    const subjects=[{id:'sub_alevel_chem',examType:'A-level'},{id:'sub_alevel_phys',examType:'A-level'}];
    const catalogLinks=buildSeededAlevelCoursePrepRows().map(row=>({courseId:row.course_id,subjectId:row.subject_id}));
    assert.deepEqual(focusCourses('a-level',courses,subjects,catalogLinks).map(row=>row.id).sort(),Object.keys(seeded).sort());
    for(const [courseId,link] of Object.entries(seeded)){
        assert.equal(link.type,'a-level');
        assert.ok(link.subjectId==='sub_alevel_chem'||link.subjectId==='sub_alevel_phys');
        assert.deepEqual(COURSE_PREP_LINKS[courseId],link);
        for(const [subtopicId,unitId] of Object.entries(link.units)){
            const href=coursePrepHref(courseId,subtopicId),url=new URL(href,'https://focused.example');
            assert.equal(url.pathname,'/exam-prep/a-level');
            const request=parsePrepLocation(url.search);
            assert.deepEqual(request,{subjectId:link.subjectId,unitId,view:'practice'});
        }
    }
    assert.equal(Object.keys(seeded['f94f8348-791e-4898-aaf2-3ebb0c0d9e42'].units).length,9);
    assert.equal(Object.keys(seeded['0a63f241-66fc-44cf-a689-0dcc87f42b22'].units).length,9);
});

test('The final 9618 chapter opens its exact practice route and preserves lesson sequence after reload',()=>{
    const subject=CAMBRIDGE_SUBJECTS.find(row=>row.key==='cambridge-9618-information-representation');
    const unit=subject.units.at(-1),courseId=curriculumUUID('course',subject.key);
    const chapterId=curriculumUUID('unit',subject.key+'-'+unit.key);
    const subjectId='focused-international-v1-subject-'+subject.key;
    const unitId='focused-international-v1-unit-'+subject.key+'-'+unit.key;
    assert.equal(unit.key,'further-programming');assert.equal(unit.lessons.length,3);
    const href=coursePrepHref(courseId,chapterId);
    assert.ok(href);const url=new URL(href,'https://focused.example');
    assert.equal(url.pathname,'/exam-prep/a-level');
    const request=parsePrepLocation(url.search);
    assert.deepEqual(resolvePrepLocation('a-level',request,{subjects:[{id:subjectId,examType:'A-level'}],units:[{id:unitId,subjectId,ord:unit.order}]}),{subjectId,unitId,view:'practice'});
    const materials=unit.lessons.map(lesson=>({id:'focused-international-v1-lesson-'+subject.key+'-'+unit.key+'-'+lesson.key,type:'Text',title:lesson.title}));
    assert.deepEqual(materials.map(row=>PREP_LESSON_ORDER[row.id]),[10,20,30]);
    assert.deepEqual(orderedStudyMaterials([...materials].reverse()).map(row=>row.id),materials.map(row=>row.id));
    const overridden=materials.map(row=>({...row,...(row.id===materials[2].id?{sortOrder:0}:{})}));
    assert.deepEqual(orderedStudyMaterials(overridden).map(row=>row.id),[materials[2].id,materials[0].id,materials[1].id]);
});

test('Every published core lesson has a generated default order including later lessons in new 9618 chapters',()=>{
    let total=0;
    for(const subject of [...SAT_IELTS_SUBJECTS,...CAMBRIDGE_SUBJECTS,...AP_SUBJECTS])for(const unit of subject.units)unit.lessons.forEach((lesson,index)=>{
        const id='focused-international-v1-lesson-'+subject.key+'-'+unit.key+'-'+lesson.key;
        assert.equal(PREP_LESSON_ORDER[id],(index+1)*10,id);total++;
    });
    assert.equal(total,145);
});

test('Custom courses, unknown course units and object-prototype names never receive guessed links',()=>{
    const courseId=Object.keys(COURSE_PREP_LINKS)[0];
    assert.equal(coursePrepHref('custom-course','custom-unit'),null);
    assert.equal(coursePrepHref(courseId,'custom-unit'),null);
    assert.equal(coursePrepHref('toString'),null);
    assert.equal(coursePrepHref('__proto__'),null);
});

test('New workshop lessons lower displayed completion without overwriting saved account progress',()=>{
    const enrollment={progress:100,completedLectures:['old-a','old-b','old-a','removed']},lessons=[{id:'old-a'},{id:'old-b'},{id:'workshop'}],before=structuredClone(enrollment);
    assert.equal(courseStudyProgress(enrollment,lessons),67);assert.deepEqual(enrollment,before);
    assert.equal(courseStudyProgress({progress:100,completedLectures:[]},lessons),0);
    assert.equal(courseStudyProgress({progress:73},lessons),73);
    assert.equal(courseStudyProgress({progress:120}),100);
    assert.equal(courseStudyProgress(null,lessons),0);
});


test('Subject browsing separates outlines without removing them or changing deep links', async () => {
    const {groupPreparationSubjects} = await import('../app/lib/prep-catalog.mjs');
    const list = [{id:'ready'}, {id:'outline'}, {id:'empty'}];
    const topics = [{id:'a',subjectId:'ready'}, {id:'b',subjectId:'outline'}];
    const before = structuredClone({list,topics});
    assert.deepEqual(groupPreparationSubjects(list, topics, [{unitId:'a'}]), {withMaterials:[list[0]],withoutMaterials:[list[1]]});
    assert.deepEqual(groupPreparationSubjects(list, topics, [{unit_id:'b'}]), {withMaterials:[list[1]],withoutMaterials:[list[0]]});
    assert.deepEqual(groupPreparationSubjects(list, topics, [], false), {withMaterials:[list[0],list[1]],withoutMaterials:[]});
    assert.deepEqual({list,topics}, before);
    const location = resolvePrepLocation('ielts',{subjectId:'outline',unitId:'b',view:'practice'}, {subjects:[{id:'outline',examType:'IELTS'}],units:topics});
    assert.deepEqual(location,{subjectId:'outline',unitId:'b',view:'practice'});
});


test('Catalog grouping reports listed preparation metadata rather than claiming content quality', async () => {
    const { groupPreparationSubjects } = await import('../app/lib/prep-catalog.mjs');
    const subject = { id: 's' }, unit = { id:'u', subjectId:'s' };
    assert.deepEqual(groupPreparationSubjects([subject], [unit], [{ unitId:'u', content:'', url:'' }]), {withMaterials:[subject],withoutMaterials:[]});
    assert.deepEqual(groupPreparationSubjects([subject], [unit], [{ unitId:null }]), {withMaterials:[],withoutMaterials:[subject]});
});
