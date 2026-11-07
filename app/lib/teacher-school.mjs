export const SCHOOL_NAME_MAX_LENGTH = 160;

// A school name is descriptive profile information, never proof of affiliation
// or a source of permissions. Free text supports schools in every country.
export function normalizeSchoolName(value) {
    return typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ') : '';
}

export function validSchoolName(value) {
    if (typeof value !== 'string' || /[<>\u0000-\u0008\u000e-\u001f\u007f]/u.test(value)) return false;
    const name = normalizeSchoolName(value);
    return name.length >= 2 && name.length <= SCHOOL_NAME_MAX_LENGTH && /[\p{L}\p{N}]/u.test(name);
}

export function profileSchoolName(authUser) {
    const value = authUser?.user_metadata?.school_name;
    return validSchoolName(value) ? normalizeSchoolName(value) : '';
}

export const teacherSchoolCopy = {
    en: { label: 'School or teaching institution', help: 'Enter the full name yourself. Schools in any country are welcome.', error: 'Enter a school name using 2–160 characters.', missing: 'Add your school name in Edit Profile.' },
    uz: { label: 'Maktab yoki ta’lim muassasasi', help: 'To‘liq nomini o‘zingiz kiriting. Istalgan mamlakatdagi muassasa bo‘lishi mumkin.', error: 'Muassasa nomini 2–160 ta belgi bilan kiriting.', missing: 'Profilni tahrirlash bo‘limida maktab nomini kiriting.' },
    ru: { label: 'Школа или учебное заведение', help: 'Введите полное название. Подходит учебное заведение из любой страны.', error: 'Введите название длиной от 2 до 160 символов.', missing: 'Добавьте название школы в настройках профиля.' },
    ko: { label: '학교 또는 교육 기관', help: '전체 이름을 직접 입력하세요. 어느 나라의 학교든 가능합니다.', error: '학교 이름을 2~160자로 입력하세요.', missing: '프로필 수정에서 학교 이름을 추가하세요.' },
    zh: { label: '学校或教学机构', help: '请自行输入全名，支持世界各地的学校。', error: '请输入 2–160 个字符的学校名称。', missing: '请在编辑资料中添加学校名称。' },
};
