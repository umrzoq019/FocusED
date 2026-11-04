export class ClassroomControlError extends Error {
    constructor(message, status = 400) { super(message); this.status = status; }
}

export function classroomMemberRole(classroom, profile) {
    if (!classroom || !profile || profile.disabled_at || profile.disabledAt) return null;
    const owner = classroom.teacher_id ?? classroom.teacherId;
    if (owner === profile.id && ['teacher', 'admin'].includes(profile.role)) return 'owner';
    const permissions = profile.admin_permissions ?? profile.adminPermissions;
    if (profile.role === 'admin' && (profile.is_primary_admin === true || profile.isPrimaryAdmin === true || permissions == null || permissions.can_manage_classes === true)) return 'administrator';
    if (['student', 'teacher', 'admin'].includes(profile.role) && (classroom.teachers || []).some(member => (member.user_id ?? member.userId) === profile.id)) return 'teacher';
    if ((classroom.students || []).some(member => (member.user_id ?? member.userId) === profile.id)) return 'student';
    return null;
}

export function canManageClassroom(classroom, profile) {
    return ['owner', 'teacher', 'administrator'].includes(classroomMemberRole(classroom, profile));
}

export function classroomControlInput(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new ClassroomControlError('Enter classroom settings.');
    const classId = typeof input.classId === 'string' ? input.classId.trim() : '';
    if (!classId || classId.length > 200 || /[\s\u0000-\u001f\u007f/\\?#]/.test(classId)) throw new ClassroomControlError('Choose a valid classroom.');
    const action = input.action;
    if (!['rename', 'add_member', 'remove_member', 'leave', 'delete'].includes(action)) throw new ClassroomControlError('Choose a classroom action.');
    const details = {};
    if (action === 'rename') {
        for (const [key, limit] of [['name', 100], ['subject', 80]]) {
            const value = input[key];
            if (typeof value !== 'string' || !value.trim() || value.trim().length > limit || /[\u0000-\u001f\u007f]/.test(value)) throw new ClassroomControlError(`Enter a ${key} up to ${limit} characters.`);
            details[key] = value.trim();
        }
    }
    if (action === 'add_member') {
        const username = typeof input.username === 'string' ? input.username.trim().replace(/^@/, '') : '';
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new ClassroomControlError('Enter the exact username, using 3–20 letters, numbers or underscores.');
        if (!['teacher', 'student'].includes(input.role)) throw new ClassroomControlError('Choose Teacher or Student for this classroom.');
        details.username = username;
        details.role = input.role;
    }
    if (action === 'remove_member') {
        if (typeof input.memberId !== 'string' || !input.memberId.trim() || input.memberId.length > 200) throw new ClassroomControlError('Choose a classroom member.');
        details.memberId = input.memberId.trim();
    }
    if (action === 'delete') {
        if (input.confirmation !== 'DELETE') throw new ClassroomControlError('Type DELETE to permanently delete this classroom for everyone.');
        details.confirmation = 'DELETE';
    }
    return { classId, action, details };
}
