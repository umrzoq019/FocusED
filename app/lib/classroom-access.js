import { canManageClassroom } from './classroom-controls.mjs';

export async function managesClassroom(auth, classroom) {
    if (canManageClassroom(classroom, auth.profile)) return true;
    const { data, error } = await auth.supabase.from('class_teachers').select('class_id,user_id').eq('class_id', classroom.id).eq('user_id', auth.profile.id).maybeSingle();
    if (error) throw new Error('Classroom teaching access could not be verified.');
    return canManageClassroom({ ...classroom, teachers: data ? [data] : [] }, auth.profile);
}
