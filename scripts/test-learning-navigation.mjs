import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canManageClassroom } from '../app/lib/classroom-controls.mjs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { courseHref, courseLocation, indexCourseLessons, orderedCourseLessons, nextIncompleteLesson, resolveCourseLocation, dashboardCourses, dashboardAssignments } from '../app/lib/learning-navigation.mjs';
import { isPaperSubmitted, canViewExamResults, reviewedPaperProjection } from '../app/lib/exam-validation.mjs';
import { DASHBOARD_COPY } from '../app/lib/dashboard-copy.mjs';

const topics = [{id:'second',courseId:'course-a',ord:2},{id:'first',courseId:'course-a',ord:1},{id:'other',courseId:'course-b',ord:0}];
const lectures = [{id:'b',subtopicId:'first',ord:2},{id:'a',subtopicId:'first',ord:1},{id:'c',subtopicId:'second',ord:1},{id:'foreign',subtopicId:'other',ord:1}];
const courses = [{id:'course-a',title:'SAT mathematics'},{id:'course-b',title:'IELTS writing'}];
const enrollments = [{userId:'learner',courseId:'course-a',completedLectures:['a'],joinedAt:'2026-10-12',progress:33}];
const context = {courses,subtopics:topics,lectures,enrollments};
test('Course continuation follows unit order then lesson order without mutating metadata', () => {
    const before=structuredClone({topics,lectures});
    assert.deepEqual(orderedCourseLessons('course-a',topics,lectures).lessons.map(row=>row.id),['a','b','c']);
    assert.deepEqual({topics,lectures},before);
});
test('Indexed outlines match the existing course ordering, omit orphan lessons, and preserve source arrays', () => {
    const units=[...topics,{id:'tie-z',courseId:'course-a',ord:2},{id:'tie-a',courseId:'course-a',ord:2}];
    const items=[...lectures,{id:'x',subtopicId:'tie-a',ord:0},{id:'orphan',subtopicId:'missing',ord:1}];
    const before=structuredClone({units,items});
    const indexed=indexCourseLessons(units,items);
    for (const courseId of ['course-a','course-b']) assert.deepEqual(indexed.get(courseId),orderedCourseLessons(courseId,units,items));
    assert.equal(indexed.has('missing-course'),false);
    assert.deepEqual({units,items},before);
});
test('Next lesson skips completed IDs, ignores obsolete IDs and supports completed-course review', () => {
    const lessons=orderedCourseLessons('course-a',topics,lectures).lessons;
    assert.equal(nextIncompleteLesson(lessons,['obsolete','a']).id,'b');
    assert.equal(nextIncompleteLesson(lessons,['a','b','c']).id,'a');
    assert.equal(nextIncompleteLesson([],['obsolete']),null);
});
test('Dashboard course links reopen the next incomplete lesson from persisted enrollment', () => {
    const request=courseLocation(courseHref('course-a').split('?')[1]);
    assert.deepEqual(resolveCourseLocation(request,context),{courseId:'course-a',lectureId:'b'});
    assert.deepEqual(resolveCourseLocation(courseLocation('?course=course-a&lesson=c'),context),{courseId:'course-a',lectureId:'c'});
});
test('Foreign-course or unavailable lessons cannot load through an arbitrary course link', () => {
    assert.deepEqual(resolveCourseLocation(courseLocation('?course=course-a&lesson=foreign'),context),{courseId:'course-a',lectureId:null,error:'lesson'});
    assert.equal(resolveCourseLocation(courseLocation('?course=missing&resume=1'),context).error,'course');
});
test('Course catalog links open the catalog and encode identifiers within the same origin', () => {
    assert.deepEqual(resolveCourseLocation(courseLocation('?tab=catalog'),context),{courseId:null,lectureId:null,catalog:true});
    const link=courseHref('x&lesson=bad','a/b?c');
    assert.equal(new URL(link,'http://localhost').pathname,'/courses');
    assert.equal(courseLocation(link.split('?')[1]).courseId,'x&lesson=bad');
    assert.equal(courseLocation(link.split('?')[1]).lessonId,'a/b?c');
});
test('Personal dashboard prioritizes unfinished then newest enrollment and excludes other users', () => {
    const saved=[...enrollments,{userId:'other-user',courseId:'course-b',progress:0,joinedAt:'2026-10-13'},{userId:'learner',courseId:'course-b',progress:100,joinedAt:'2026-10-13'}];
    assert.deepEqual(dashboardCourses(courses,saved,'learner').map(row=>row.courseId),['course-a','course-b']);
    saved[2].progress=0;
    assert.equal(dashboardCourses(courses,saved,'learner')[0].courseId,'course-b');
});
const now=Date.parse('2026-10-13T12:00:00Z');
function cls(summatives,students=[{userId:'learner'}]) {return{id:'class-a',name:'Exam preparation',students,summatives};}
test('Actionable assignments exclude future openings, closed exams and uploaded written submissions', () => {
    const rows=[
        {id:'ready',availableUntil:'2026-10-14T00:00:00Z'},
        {id:'upcoming',availableFrom:'2026-10-15T00:00:00Z'},
        {id:'closed',availableUntil:'2026-10-13T11:59:59Z'},
        {id:'uploaded',studentPapers:{learner:{uploaded_at:'2026-10-13T10:00:00Z',files:[{name:'paper.pdf'}]}}},
        {id:'submitted',studentPapers:{learner:{submitted_at:'2026-10-13T10:00:00Z'}}},
    ];
    const result=dashboardAssignments([cls(rows)],'learner',now);
    assert.deepEqual(result.ready.map(row=>row.id),['ready']);
    assert.deepEqual(result.upcoming.map(row=>row.id),['upcoming']);
});
test('Draft uploaded_at defaults remain actionable; summarized written submissions stay complete', () => {
    const rows=[{id:'draft',studentPapers:{learner:{uploaded_at:'2026-10-13',mark:null,is_submitted:false}}},{id:'done',studentPapers:{learner:{uploaded_at:'2026-10-13',mark:null,is_submitted:true}}}];
    assert.deepEqual(dashboardAssignments([cls(rows)],'learner',now).ready.map(row=>row.id),['draft']);
    assert.equal(isPaperSubmitted({is_submitted:'false',uploaded_at:'2026-10-13',mark:null}),false);
});
test('Assignment deadlines and openings update at the exact boundary and only enrolled classes appear', () => {
    const rows=[{id:'opens-now',availableFrom:new Date(now).toISOString()},{id:'closes-now',availableUntil:new Date(now).toISOString()}];
    assert.deepEqual(dashboardAssignments([cls(rows),cls([{id:'unrelated'}],[{userId:'other'}])],'learner',now).ready.map(row=>row.id),['opens-now']);
});
test('All five dashboard languages retain complete keys and interpolation placeholders', () => {
    for(const [language,copy] of Object.entries(DASHBOARD_COPY)) {
        assert.deepEqual(Object.keys(copy).sort(),Object.keys(DASHBOARD_COPY.en).sort(),language);
        for(const key of Object.keys(copy)){assert.ok(copy[key].trim());assert.deepEqual(copy[key].match(/\{\w+\}/g),DASHBOARD_COPY.en[key].match(/\{\w+\}/g),language+':'+key);}
    }
});

const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/api/classroom-data/route.js','utf8'),{filename:'classroom-data.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}});
async function summaryRoute(role='student') {
    const exams=[{id:'exam',class_id:'class-a',name:'Written assignment',results_mode:'manual',results_visible:false}];
    const papers=[
        {id:'owned',summative_id:'exam',class_id:'class-a',student_id:'learner',uploaded_at:'2026-10-13',files:[{bucket:'student_papers',path:'private-owner/path.pdf'}],mark:83,feedback:'private grade'},
        {id:'draft',summative_id:'exam',class_id:'class-a',student_id:'learner',uploaded_at:'2026-10-13',files:[],mark:null},
        {id:'other-paper',summative_id:'exam',class_id:'class-a',student_id:'other',uploaded_at:'2026-10-13',files:[{path:'private-other/path.pdf'}],mark:97},
    ];
    const selections=[];
    const query=table=>({select(columns){selections.push({table,columns});return this;},in(){return this;},then(resolve){return Promise.resolve({data:table==='classes'?[{id:'class-a',teacher_id:'teacher'}]:table==='class_teachers'?[]:table==='summatives'?exams:papers,error:null}).then(resolve);}});
    const auth={profile:{id:role==='teacher'?'teacher':'learner',role},supabase:{from:query},admin:{from:query}};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,URL,Date,Set,require:name=>name==='next/server'?{NextResponse:{json:(body,options)=>({body,...options})}}:name.endsWith('serverAuth')?{requireAuth:async()=>auth,authErrorResponse:()=>({status:401})}:name.endsWith('classroom-controls.mjs')?{canManageClassroom}:{isPaperSubmitted,canViewExamResults,reviewedPaperProjection}});
    return {response:await module.exports.GET({url:'http://localhost/api/classroom-data?summary=1'}),selections};
}
test('Actual classroom summary identifies written submissions while withholding file paths and unreleased grades', async () => {
    const {response,selections}=await summaryRoute();
    assert.equal(response.headers['Cache-Control'],'private, no-store');
    assert.deepEqual(response.body.studentPapers.map(row=>row.id),['owned','draft']);
    assert.equal(response.body.studentPapers[0].is_submitted,true);assert.equal(response.body.studentPapers[0].mark,null);
    assert.equal(response.body.studentPapers[1].is_submitted,false);
    assert.equal(JSON.stringify(response.body).includes('private-owner'),false);
    assert.equal(Object.hasOwn(response.body.studentPapers[0],'files'),false);
    assert.ok(selections.find(row=>row.table==='student_papers').columns.includes('files'));
});
test('Teacher classroom summaries keep permitted grades, omit file paths and identify every submitted paper', async () => {
    const {response}=await summaryRoute('teacher');
    assert.equal(response.body.studentPapers.length,3);assert.equal(response.body.studentPapers[0].mark,83);
    assert.equal(Object.hasOwn(response.body.studentPapers[0],'files'),false);assert.equal(response.body.studentPapers[2].is_submitted,true);
});
