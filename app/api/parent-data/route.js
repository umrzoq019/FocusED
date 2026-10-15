import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse, AuthError } from '../../lib/serverAuth';
import { canViewExamResults } from '../../lib/exam-validation.mjs';
export const dynamic = 'force-dynamic';
export async function GET(req) {
    try {
        const auth = await requireAuth(req);
        if (auth.profile.role !== 'parent') throw new AuthError('Parent access is required.',403);
        const {data:links,error:linkError} = await auth.supabase.from('parent_student_links').select('student_id').eq('parent_id',auth.profile.id).eq('status','approved');
        if(linkError) throw new Error('Student access could not be loaded.');
        const ids = (links || []).map(link=>link.student_id);
        if(!ids.length) return NextResponse.json({students:[]},{headers:{'Cache-Control':'private, no-store'}});
        const query = async request => {const {data,error} = await request;if(error) throw new Error('Student progress could not be loaded.');return data || [];};
        const [students,members,enrollments] = await Promise.all([
            query(auth.admin.from('users').select('id,first_name,surname,username,avatar').in('id',ids).is('disabled_at',null)),
            query(auth.admin.from('class_students').select('class_id,user_id').in('user_id',ids)),
            query(auth.admin.from('user_courses').select('user_id,course_id,progress').in('user_id',ids)),
        ]);
        const classIds=[...new Set(members.map(member=>member.class_id))];
        const courseIds=[...new Set(enrollments.map(row=>row.course_id))];
        const [classes,exams,papers,courses]=await Promise.all([
            classIds.length ? query(auth.admin.from('classes').select('id,name,subject,teacher_name').in('id',classIds)) : [],
            classIds.length ? query(auth.admin.from('summatives').select('id,class_id,name,total_marks,results_visible,results_mode,available_until,exam_type').in('class_id',classIds)) : [],
            classIds.length ? query(auth.admin.from('student_papers').select('student_id,class_id,summative_id,mark,total_marks,submitted_at,is_ai_submission,grading_method:grading_results->>gradingMethod').in('class_id',classIds).in('student_id',ids)) : [],
            courseIds.length ? query(auth.admin.from('courses').select('id,name').in('id',courseIds)) : [],
        ]);
        return NextResponse.json({students:students.map(student=>({
            id:student.id,name:student.first_name+' '+student.surname,username:student.username,avatar:student.avatar,
            classes:classes.filter(cls=>members.some(member=>member.user_id===student.id&&member.class_id===cls.id)),
            courses:enrollments.filter(row=>row.user_id===student.id).map(row=>({id:row.course_id,name:courses.find(course=>course.id===row.course_id)?.name || 'Course',progress:row.progress})),
            exams:papers.filter(paper=>paper.student_id===student.id).map(paper=>{const exam=exams.find(exam=>exam.id===paper.summative_id);return {id:paper.summative_id,name:exam?.name || 'Assessment',className:classes.find(cls=>cls.id===paper.class_id)?.name,submittedAt:paper.submitted_at,totalMarks:exam?.total_marks,mark:canViewExamResults(exam,paper)?paper.mark:null};}),
        }))},{headers:{'Cache-Control':'private, no-store'}});
    } catch(error) {return error?.status ? authErrorResponse(error) : NextResponse.json({error:'Student progress could not be loaded. Please try again.'},{status:503});}
}
