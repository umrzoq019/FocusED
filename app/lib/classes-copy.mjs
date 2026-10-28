import { isPaperSubmitted } from './exam-validation.mjs';

export const classesCopy = {
    en: {
        eyebrow: 'YOUR CLASSROOMS', title: 'My classes', introduction: 'Learn with your teachers, keep up with assignments and meet your class in one place.', teachingIntroduction: 'Open a classroom to manage assignments, resources and live sessions.',
        join: 'Join class', create: 'Create class', search: 'Search classes', searchPlaceholder: 'Class, subject or teacher', subject: 'Subject', allSubjects: 'All subjects', all: 'All classes', teaching: 'Teaching', joined: 'Enrolled',
        classrooms: 'classrooms', students: 'students', assignments: 'assignments', ready: 'ready to complete', upcoming: 'upcoming', teacher: 'Teacher', you: 'You', noTeacher: 'Teacher not listed', open: 'Open classroom', code: 'Class code', copyCode: 'Copy class code', copied: 'Class code copied.', copyFailed: 'Select the code and copy it from your browser.',
        nextDue: 'Next due', classTools: 'Resources, assignments and live sessions', noAssignments: 'No open assignments', readyTeacher: 'open now',
        emptyTitle: 'Your classroom starts here', emptyLearner: 'Have a class code? Join to find your teacher’s assignments, shared resources and live lessons.', emptyTeacher: 'Create a classroom, then share its code with your students. You can also join another teacher’s class.', emptyParent: 'Use a class code if you have been invited. Follow linked learners from the parent portal.', parentPortal: 'Parent portal',
        noMatches: 'No matching classes', noMatchesHint: 'Try another class name, subject or teacher, or clear your filters.', clear: 'Clear filters', showing: 'Showing {shown} of {total} classes', loading: 'Loading your classrooms…', loadError: 'Some classroom information could not be loaded. Refresh to check your latest records.', retry: 'Refresh classes', refreshing: 'Refreshing…',
        createTitle: 'Create a classroom', createHint: 'Give your class a clear name and subject. You will get an invitation code after it is created.', name: 'Class name', namePlaceholder: 'For example, Saturday SAT Mathematics', subjectPlaceholder: 'For example, SAT Mathematics', createSubmit: 'Create classroom', creating: 'Creating…',
        joinTitle: 'Join a classroom', joinHint: 'Enter the six-character code shared by your teacher. You will open the classroom after joining.', codePlaceholder: 'ABC123', codeHint: 'Letters and numbers; uppercase or lowercase both work.', joinSubmit: 'Join classroom', joining: 'Joining…', cancel: 'Cancel', close: 'Close dialog', required: 'Enter both a class name and a subject.', invalidCode: 'Enter a six-character class code using letters and numbers.', failed: 'This action could not be completed. Please try again.',
    },
    uz: {
        eyebrow: 'SIZNING SINFLARINGIZ', title: 'Mening sinflarim', introduction: 'Oʻqituvchilaringiz bilan oʻqing, topshiriqlarni bajaring va sinfdoshlaringiz bilan bir joyda uchrashing.', teachingIntroduction: 'Topshiriqlar, materiallar va jonli darslarni boshqarish uchun sinfni oching.',
        join: 'Sinfga qoʻshilish', create: 'Sinf yaratish', search: 'Sinflarni qidirish', searchPlaceholder: 'Sinf, fan yoki oʻqituvchi', subject: 'Fan', allSubjects: 'Barcha fanlar', all: 'Barcha sinflar', teaching: 'Dars beraman', joined: 'Aʼzo boʻlganman',
        classrooms: 'ta sinf', students: 'ta oʻquvchi', assignments: 'ta topshiriq', ready: 'ta bajarishga tayyor', upcoming: 'ta yaqinlashayotgan', teacher: 'Oʻqituvchi', you: 'Siz', noTeacher: 'Oʻqituvchi koʻrsatilmagan', open: 'Sinfni ochish', code: 'Sinf kodi', copyCode: 'Sinf kodini nusxalash', copied: 'Sinf kodi nusxalandi.', copyFailed: 'Kodni belgilang va brauzer orqali nusxalang.',
        nextDue: 'Keyingi muddat', classTools: 'Materiallar, topshiriqlar va jonli darslar', noAssignments: 'Ochiq topshiriqlar yoʻq', readyTeacher: 'ta hozir ochiq',
        emptyTitle: 'Sinflaringiz shu yerdan boshlanadi', emptyLearner: 'Sinf kodingiz bormi? Oʻqituvchining topshiriqlari, materiallari va jonli darslarini olish uchun qoʻshiling.', emptyTeacher: 'Sinf yarating, soʻng kodni oʻquvchilaringizga ulashing. Boshqa oʻqituvchining sinfiga ham qoʻshilishingiz mumkin.', emptyParent: 'Taklif qilingan boʻlsangiz, sinf kodidan foydalaning. Bogʻlangan oʻquvchilarni ota-ona sahifasidan kuzating.', parentPortal: 'Ota-ona sahifasi',
        noMatches: 'Mos sinflar topilmadi', noMatchesHint: 'Boshqa sinf nomi, fan yoki oʻqituvchini qidiring yoki filtrlarni tozalang.', clear: 'Filtrlarni tozalash', showing: '{total} ta sinfdan {shown} tasi koʻrsatilmoqda', loading: 'Sinflaringiz yuklanmoqda…', loadError: 'Baʼzi sinf maʼlumotlari yuklanmadi. Eng soʻnggi yozuvlarni tekshirish uchun yangilang.', retry: 'Sinflarni yangilash', refreshing: 'Yangilanmoqda…',
        createTitle: 'Sinf yaratish', createHint: 'Sinfga tushunarli nom va fan kiriting. Yaratilgandan keyin taklif kodi beriladi.', name: 'Sinf nomi', namePlaceholder: 'Masalan, Shanba SAT matematika', subjectPlaceholder: 'Masalan, SAT matematika', createSubmit: 'Sinf yaratish', creating: 'Yaratilmoqda…',
        joinTitle: 'Sinfga qoʻshilish', joinHint: 'Oʻqituvchingiz ulashgan olti belgili kodni kiriting. Qoʻshilgandan keyin sinf ochiladi.', codePlaceholder: 'ABC123', codeHint: 'Harflar va raqamlar; katta yoki kichik harflar mos keladi.', joinSubmit: 'Sinfga qoʻshilish', joining: 'Qoʻshilmoqda…', cancel: 'Bekor qilish', close: 'Oynani yopish', required: 'Sinf nomi va fanni kiriting.', invalidCode: 'Harflar va raqamlardan iborat olti belgili sinf kodini kiriting.', failed: 'Amal bajarilmadi. Qayta urinib koʻring.',
    },
    ru: {
        eyebrow: 'ВАШИ КЛАССЫ', title: 'Мои классы', introduction: 'Учитесь с преподавателями, выполняйте задания и встречайтесь с классом в одном месте.', teachingIntroduction: 'Откройте класс, чтобы управлять заданиями, материалами и онлайн-занятиями.',
        join: 'Вступить в класс', create: 'Создать класс', search: 'Поиск классов', searchPlaceholder: 'Класс, предмет или преподаватель', subject: 'Предмет', allSubjects: 'Все предметы', all: 'Все классы', teaching: 'Преподаю', joined: 'Участвую',
        classrooms: 'классов', students: 'учащихся', assignments: 'заданий', ready: 'доступно для выполнения', upcoming: 'предстоящих', teacher: 'Преподаватель', you: 'Вы', noTeacher: 'Преподаватель не указан', open: 'Открыть класс', code: 'Код класса', copyCode: 'Скопировать код класса', copied: 'Код класса скопирован.', copyFailed: 'Выделите код и скопируйте его через браузер.',
        nextDue: 'Ближайший срок', classTools: 'Материалы, задания и онлайн-занятия', noAssignments: 'Нет открытых заданий', readyTeacher: 'сейчас открыто',
        emptyTitle: 'Ваше обучение в классе начинается здесь', emptyLearner: 'Есть код класса? Вступите, чтобы получить задания, материалы и доступ к онлайн-занятиям преподавателя.', emptyTeacher: 'Создайте класс и поделитесь его кодом с учащимися. Вы также можете вступить в класс другого преподавателя.', emptyParent: 'Используйте код класса, если вас пригласили. Следите за связанными учениками в разделе для родителей.', parentPortal: 'Раздел для родителей',
        noMatches: 'Подходящих классов нет', noMatchesHint: 'Попробуйте другое название, предмет или преподавателя либо сбросьте фильтры.', clear: 'Сбросить фильтры', showing: 'Показано {shown} из {total} классов', loading: 'Загружаем ваши классы…', loadError: 'Часть данных класса не загрузилась. Обновите страницу, чтобы проверить актуальные записи.', retry: 'Обновить классы', refreshing: 'Обновляем…',
        createTitle: 'Создать класс', createHint: 'Укажите понятное название класса и предмет. После создания вы получите код приглашения.', name: 'Название класса', namePlaceholder: 'Например, SAT: математика по субботам', subjectPlaceholder: 'Например, SAT: математика', createSubmit: 'Создать класс', creating: 'Создаём…',
        joinTitle: 'Вступить в класс', joinHint: 'Введите код из шести символов, полученный от преподавателя. После вступления откроется класс.', codePlaceholder: 'ABC123', codeHint: 'Буквы и цифры; регистр букв не имеет значения.', joinSubmit: 'Вступить в класс', joining: 'Вступаем…', cancel: 'Отмена', close: 'Закрыть окно', required: 'Введите название класса и предмет.', invalidCode: 'Введите код класса из шести букв и цифр.', failed: 'Не удалось выполнить действие. Попробуйте ещё раз.',
    },
    ko: {
        eyebrow: '내 교실', title: '내 수업', introduction: '선생님과 함께 배우고, 과제를 확인하고, 한곳에서 수업에 참여하세요.', teachingIntroduction: '교실을 열어 과제, 자료, 실시간 수업을 관리하세요.',
        join: '수업 참여', create: '수업 만들기', search: '수업 검색', searchPlaceholder: '수업, 과목 또는 선생님', subject: '과목', allSubjects: '모든 과목', all: '모든 수업', teaching: '내가 가르치는 수업', joined: '참여한 수업',
        classrooms: '개 수업', students: '명 학생', assignments: '개 과제', ready: '개 수행 가능', upcoming: '개 예정', teacher: '선생님', you: '나', noTeacher: '선생님 정보 없음', open: '교실 열기', code: '수업 코드', copyCode: '수업 코드 복사', copied: '수업 코드를 복사했습니다.', copyFailed: '코드를 선택한 뒤 브라우저에서 복사하세요.',
        nextDue: '다음 마감', classTools: '자료, 과제 및 실시간 수업', noAssignments: '열린 과제 없음', readyTeacher: '개 현재 열림',
        emptyTitle: '여기에서 수업을 시작하세요', emptyLearner: '수업 코드가 있나요? 참여하면 선생님의 과제, 자료 및 실시간 수업을 이용할 수 있습니다.', emptyTeacher: '교실을 만들고 학생들에게 코드를 공유하세요. 다른 선생님의 수업에도 참여할 수 있습니다.', emptyParent: '초대받았다면 수업 코드를 사용하세요. 학부모 페이지에서 연결된 학생을 확인할 수 있습니다.', parentPortal: '학부모 페이지',
        noMatches: '일치하는 수업이 없습니다', noMatchesHint: '다른 수업 이름, 과목 또는 선생님으로 검색하거나 필터를 지우세요.', clear: '필터 지우기', showing: '전체 {total}개 중 {shown}개 수업 표시', loading: '내 수업을 불러오는 중…', loadError: '일부 수업 정보를 불러오지 못했습니다. 새로고침하여 최신 기록을 확인하세요.', retry: '수업 새로고침', refreshing: '새로고침 중…',
        createTitle: '교실 만들기', createHint: '알기 쉬운 수업 이름과 과목을 입력하세요. 교실을 만들면 초대 코드가 발급됩니다.', name: '수업 이름', namePlaceholder: '예: 토요일 SAT 수학', subjectPlaceholder: '예: SAT 수학', createSubmit: '교실 만들기', creating: '만드는 중…',
        joinTitle: '교실 참여', joinHint: '선생님이 공유한 여섯 자리 코드를 입력하세요. 참여 후 교실이 열립니다.', codePlaceholder: 'ABC123', codeHint: '영문과 숫자를 사용하세요. 대소문자는 구분하지 않습니다.', joinSubmit: '교실 참여', joining: '참여 중…', cancel: '취소', close: '창 닫기', required: '수업 이름과 과목을 모두 입력하세요.', invalidCode: '영문과 숫자로 된 여섯 자리 수업 코드를 입력하세요.', failed: '작업을 완료하지 못했습니다. 다시 시도하세요.',
    },
    zh: {
        eyebrow: '你的课堂', title: '我的班级', introduction: '与老师一起学习、跟进作业，并在同一个地方参加课堂。', teachingIntroduction: '打开课堂，管理作业、学习资料和实时课程。',
        join: '加入班级', create: '创建班级', search: '搜索班级', searchPlaceholder: '班级、科目或老师', subject: '科目', allSubjects: '全部科目', all: '全部班级', teaching: '我教授的班级', joined: '已加入',
        classrooms: '个班级', students: '名学生', assignments: '项作业', ready: '项可完成', upcoming: '项即将开始', teacher: '老师', you: '你', noTeacher: '未列出老师', open: '打开课堂', code: '班级代码', copyCode: '复制班级代码', copied: '班级代码已复制。', copyFailed: '请选择代码并通过浏览器复制。',
        nextDue: '下次截止', classTools: '资料、作业与实时课程', noAssignments: '暂无开放作业', readyTeacher: '项当前开放',
        emptyTitle: '从这里开始你的课堂', emptyLearner: '有班级代码吗？加入后即可查看老师的作业、学习资料和实时课程。', emptyTeacher: '创建课堂，然后向学生分享班级代码。你也可以加入其他老师的班级。', emptyParent: '如果收到邀请，请使用班级代码。你可以在家长页面查看关联学生。', parentPortal: '家长页面',
        noMatches: '没有匹配的班级', noMatchesHint: '请尝试其他班级名称、科目或老师，或清除筛选条件。', clear: '清除筛选', showing: '显示 {total} 个班级中的 {shown} 个', loading: '正在加载你的课堂…', loadError: '部分课堂信息无法加载。请刷新以查看最新记录。', retry: '刷新班级', refreshing: '正在刷新…',
        createTitle: '创建课堂', createHint: '请填写清晰的班级名称和科目。创建后，你将获得邀请码。', name: '班级名称', namePlaceholder: '例如，周六 SAT 数学', subjectPlaceholder: '例如，SAT 数学', createSubmit: '创建课堂', creating: '正在创建…',
        joinTitle: '加入课堂', joinHint: '输入老师分享的六位代码。加入后将打开课堂。', codePlaceholder: 'ABC123', codeHint: '使用字母和数字；不区分大小写。', joinSubmit: '加入课堂', joining: '正在加入…', cancel: '取消', close: '关闭窗口', required: '请填写班级名称和科目。', invalidCode: '请输入由六个字母和数字组成的班级代码。', failed: '无法完成此操作。请重试。',
    },
};

export function classroomOverview(classroom, user, now = Date.now()) {
    const teaching = classroom.teacherId === user.id || classroom.teachers?.some(member => member.userId === user.id) === true;
    const date = value => { const parsed = Date.parse(value); return Number.isFinite(parsed) ? parsed : null; };
    const assignments = Array.isArray(classroom.summatives) ? classroom.summatives : [];
    const open = assignments.filter(assignment => {
        const deadline = date(assignment.availableUntil ?? assignment.available_until);
        return (deadline === null || deadline > now) && (teaching || !isPaperSubmitted(assignment.studentPapers?.[user.id]));
    });
    const ready = open.filter(assignment => { const starts = date(assignment.availableFrom ?? assignment.available_from); return starts === null || starts <= now; });
    const due = ready.map(assignment => date(assignment.availableUntil ?? assignment.available_until)).filter(value => value !== null).sort((a, b) => a - b)[0] ?? null;
    return {
        ...classroom, teaching, memberCount: Array.isArray(classroom.students) ? classroom.students.length : 0,
        assignmentCount: assignments.length, readyCount: ready.length, upcomingCount: open.length - ready.length, nextDue: due,
        canSeeCode: !!classroom.code && ((teaching && ['student', 'teacher', 'admin'].includes(user.role)) ||
            (user.role === 'admin' && (user.isPrimaryAdmin === true || user.adminPermissions == null || user.adminPermissions.can_manage_classes === true))),
    };
}

export function filterClassrooms(classrooms, { search = '', subject = '', view = 'all' } = {}) {
    const query = search.trim().toLocaleLowerCase();
    return classrooms.filter(classroom => (!subject || classroom.subject === subject) &&
        (view === 'all' || (view === 'teaching' ? classroom.teaching : !classroom.teaching)) &&
        (!query || [classroom.name, classroom.subject, classroom.teacherName].some(value => String(value || '').toLocaleLowerCase().includes(query))))
        .sort((a, b) => b.readyCount - a.readyCount || (a.nextDue ?? Infinity) - (b.nextDue ?? Infinity) || String(a.name).localeCompare(String(b.name)));
}
