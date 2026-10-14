'use client';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { interfaceCopy } from '../locales/interface.mjs';
import { validLanguage } from '../lib/appearance.mjs';

const LanguageContext = createContext(null);

export const translations = {
    en: {
        welcome: 'Welcome back',
        heroTitle_p1: 'Learn Smarter',
        heroTitle_p2: 'Achieve More',
        heroSubtitle: 'Prepare for SAT, IELTS, AS and A levels, AP and IGCSE. Connect structured study, classroom learning and university applications.',
        getStarted: 'Get Started Free',
        signIn: 'Sign In',
        dashboard: 'Dashboard',
        settings: 'Settings',
        profile: 'Profile',
        logout: 'Sign Out',
        visionMode: 'Vision Mode',
        language: 'Language',
        firstName: 'First Name',
        surname: 'Surname',
        username: 'Username',
        email: 'Email',
        save: 'Save Changes',
        editing: 'Editing Profile',
        accountDetails: 'Account Details',
        memberSince: 'Member since',
        forStudents: 'For Students',
        forTeachers: 'For Teachers',
        joinStudent: 'Join as Student',
        joinTeacher: 'Join as Teacher',
        everythingYouNeed: 'Everything you need in',
        onePlatform: 'one platform',
        sixPowerfulTools: 'Six powerful tools built for students and teachers, all working together.',
        tryPaperMarking: 'Try Paper Marking —',
        noAccountNeeded: 'No Account Needed',
        uploadFiles: 'Upload Files',
        pasteText: 'Paste Text',
        markScheme: 'Mark Scheme',
        studentPaper: 'Student Paper',
        checkPaper: 'Check Paper',
        readyToLevelUp: 'Ready to level up your learning?',
        myClasses: 'My Classes',
        createClass: 'Create Class',
        joinClass: 'Join Class',
        noClassesYet: 'No classes yet',
        yourEnrolledCourses: 'Your enrolled courses',
        manageTeaching: 'Manage your teaching and learning',
        createOrJoin: 'Create or join a classroom',
        manageTeachingOrLearn: 'Manage your teaching or learn from others',
        enterCode: 'Enter a code from your teacher to join a class',
        examCreator: 'Exam Creator',
        examPrep: 'Exam Prep',
        uniHub: 'Uni Hub',
        admin: 'Admin Panel',
        aiAssistant: 'AI Assistant'
    },
    uz: {
        welcome: 'Xush kelibsiz',
        heroTitle_p1: 'Aqlliroq oʻrganing',
        heroTitle_p2: 'Koʻproq natijaga erishing',
        heroSubtitle: 'SAT, IELTS, AS va A level, AP hamda IGCSE imtihonlariga tayyorlaning. Tartibli oʻqish, sinfdagi taʼlim va universitet arizalarini birlashtiring.',
        getStarted: 'Bepul boshlash',
        signIn: 'Kirish',
        dashboard: 'Boshqaruv paneli',
        settings: 'Sozlamalar',
        profile: 'Profil',
        logout: 'Chiqish',
        visionMode: 'Koʻrinish rejimi',
        language: 'Til',
        firstName: 'Ism',
        surname: 'Familiya',
        username: 'Foydalanuvchi nomi',
        email: 'Elektron pochta',
        save: 'Saqlash',
        editing: 'Profilni tahrirlash',
        accountDetails: 'Hisob tafsilotlari',
        memberSince: 'Roʻyxatdan oʻtgan sana',
        forStudents: 'Talabalar uchun',
        forTeachers: 'Oʻqituvchilar uchun',
        joinStudent: 'Talaba sifatida qoʻshiling',
        joinTeacher: 'Oʻqituvchi sifatida qoʻshiling',
        everythingYouNeed: 'Sizga kerak boʻlgan hamma narsa',
        onePlatform: 'yagona platformada',
        sixPowerfulTools: 'Talabalar va oʻqituvchilar uchun yaratilgan oltita kuchli vosita, barchasi birgalikda ishlaydi.',
        tryPaperMarking: 'Qogʻozni tekshirishni sinab koʻring —',
        noAccountNeeded: 'Roʻyxatdan oʻtish shart emas',
        uploadFiles: 'Fayllarni yuklash',
        pasteText: 'Matnni joylash',
        markScheme: 'Baholash sxemasi',
        studentPaper: 'Talaba ishi',
        checkPaper: 'Tekshirish',
        readyToLevelUp: 'Oʻrganish darajangizni oshirishga tayyormisiz?',
        myClasses: 'Mening sinflarim',
        createClass: 'Sinf yaratish',
        joinClass: 'Sinfga qoʻshilish',
        noClassesYet: 'Hozircha sinflar yoʻq',
        yourEnrolledCourses: 'Siz aʼzo boʻlgan kurslar',
        manageTeaching: 'Oʻqitish va oʻrganishni boshqaring',
        createOrJoin: 'Sinf yarating yoki unga qoʻshiling',
        manageTeachingOrLearn: 'Oʻqitishni boshqaring yoki boshqalardan oʻrganing',
        enterCode: 'Sinfga qoʻshilish uchun oʻqituvchingizdan kodni oling',
        examCreator: 'Imtihon yaratuvchi',
        examPrep: 'Imtihon tayyorgarligi',
        uniHub: 'Uni Hub',
        admin: 'Admin paneli',
        aiAssistant: 'AI Yordamchi'
    },
    ru: {
        welcome: 'С возвращением',
        heroTitle_p1: 'Учитесь умнее',
        heroTitle_p2: 'Добейтесь большего',
        heroSubtitle: 'Готовьтесь к SAT, IELTS, AS и A level, AP и IGCSE. Объединяйте последовательное обучение, занятия в классе и поступление в университет.',
        getStarted: 'Начать бесплатно',
        signIn: 'Войти',
        dashboard: 'Панель управления',
        settings: 'Настройки',
        profile: 'Профиль',
        logout: 'Выйти',
        visionMode: 'Режим зрения',
        language: 'Язык',
        firstName: 'Имя',
        surname: 'Фамилия',
        username: 'Имя пользователя',
        email: 'Электронная почта',
        save: 'Сохранить изменения',
        editing: 'Редактирование профиля',
        accountDetails: 'Детали аккаунта',
        memberSince: 'На сайте с',
        forStudents: 'Для студентов',
        forTeachers: 'Для учителей',
        joinStudent: 'Присоединиться как студент',
        joinTeacher: 'Присоединиться как учитель',
        everythingYouNeed: 'Все, что вам нужно, в',
        onePlatform: 'одной платформе',
        sixPowerfulTools: 'Шесть мощных инструментов, созданных для учеников и учителей, работающих вместе.',
        tryPaperMarking: 'Попробуйте проверку работ —',
        noAccountNeeded: 'Аккаунт не требуется',
        uploadFiles: 'Загрузить файлы',
        pasteText: 'Вставить текст',
        markScheme: 'Критерии оценки',
        studentPaper: 'Работа студента',
        checkPaper: 'Проверить работу',
        readyToLevelUp: 'Готовы повысить уровень своего обучения?',
        myClasses: 'Мои классы',
        createClass: 'Создать класс',
        joinClass: 'Присоединиться',
        noClassesYet: 'Классов пока нет',
        yourEnrolledCourses: 'Ваши курсы',
        manageTeaching: 'Управляйте обучением и преподаванием',
        createOrJoin: 'Создать или войти в класс',
        manageTeachingOrLearn: 'Преподавайте или учитесь у других',
        enterCode: 'Введите код от учителя, чтобы войти в класс',
        examCreator: 'Создание экзаменов',
        examPrep: 'Подготовка к экзаменам',
        uniHub: 'Uni Hub',
        admin: 'Панель админа',
        aiAssistant: 'ИИ-Помощник'
    }
};

translations.ko = {
    welcome: '다시 오신 것을 환영합니다', heroTitle_p1: '더 효율적으로 배우고', heroTitle_p2: '더 많은 것을 이루세요', heroSubtitle: 'SAT, IELTS, AS 및 A level, AP, IGCSE를 준비하세요. 체계적인 학습, 교실 수업과 대학 지원을 연결하세요.', getStarted: '무료로 시작하기', signIn: '로그인', dashboard: '대시보드', settings: '설정', profile: '프로필', logout: '로그아웃', visionMode: '화면 설정', language: '언어', firstName: '이름', surname: '성', username: '사용자 이름', email: '이메일', save: '변경사항 저장', editing: '프로필 수정', accountDetails: '계정 정보', memberSince: '가입일', forStudents: '학생을 위한 공간', forTeachers: '선생님을 위한 공간', joinStudent: '학생으로 가입', joinTeacher: '선생님으로 가입', everythingYouNeed: '필요한 모든 것을', onePlatform: '한 플랫폼에서', sixPowerfulTools: '학생과 선생님을 위한 도구가 함께 작동합니다.', tryPaperMarking: '답안 검토를 사용해 보세요 —', noAccountNeeded: '계정 없이 이용 가능', uploadFiles: '파일 업로드', pasteText: '텍스트 붙여넣기', markScheme: '채점 기준', studentPaper: '학생 답안', checkPaper: '답안 검토', readyToLevelUp: '학습의 다음 단계로 나아갈 준비가 되셨나요?', myClasses: '내 교실', createClass: '교실 만들기', joinClass: '교실 참여', noClassesYet: '아직 교실이 없습니다', yourEnrolledCourses: '수강 중인 강좌', manageTeaching: '수업과 학습 관리', createOrJoin: '교실을 만들거나 참여하세요', manageTeachingOrLearn: '수업을 관리하거나 다른 사람에게 배우세요', enterCode: '선생님이 공유한 코드로 교실에 참여하세요', examCreator: '시험 만들기', examPrep: '시험 준비', uniHub: '대학 허브', admin: '관리자 페이지', aiAssistant: 'AI 학습 도우미',
};
translations.zh = {
    welcome: '欢迎回来', heroTitle_p1: '更高效地学习', heroTitle_p2: '取得更多进步', heroSubtitle: '准备 SAT、IELTS、AS 与 A level、AP 和 IGCSE。连接系统学习、课堂和大学申请。', getStarted: '免费开始', signIn: '登录', dashboard: '学习面板', settings: '设置', profile: '个人资料', logout: '退出登录', visionMode: '外观设置', language: '语言', firstName: '名字', surname: '姓氏', username: '用户名', email: '电子邮箱', save: '保存更改', editing: '编辑资料', accountDetails: '账户信息', memberSince: '加入时间', forStudents: '面向学生', forTeachers: '面向老师', joinStudent: '以学生身份加入', joinTeacher: '以老师身份加入', everythingYouNeed: '所需工具尽在', onePlatform: '一个平台', sixPowerfulTools: '为学生与老师提供相互连接的学习工具。', tryPaperMarking: '试用试卷检查 —', noAccountNeeded: '无需账户', uploadFiles: '上传文件', pasteText: '粘贴文本', markScheme: '评分标准', studentPaper: '学生答卷', checkPaper: '检查试卷', readyToLevelUp: '准备迈向下一个学习阶段了吗？', myClasses: '我的课堂', createClass: '创建课堂', joinClass: '加入课堂', noClassesYet: '暂无课堂', yourEnrolledCourses: '已加入的课程', manageTeaching: '管理教学与学习', createOrJoin: '创建或加入课堂', manageTeachingOrLearn: '管理教学或向他人学习', enterCode: '输入老师提供的代码加入课堂', examCreator: '试卷生成', examPrep: '考试准备', uniHub: '大学中心', admin: '管理面板', aiAssistant: 'AI 学习助手',
};

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState('en');
    const [initialised, setInitialised] = useState(false);

    useEffect(() => {
        let storedLang = 'en';
        try { storedLang = validLanguage(localStorage.getItem('focused_lang')); } catch { /* English works without storage. */ }
        setLanguage(storedLang);
        document.documentElement.lang = storedLang;
        setInitialised(true);
        const sync = event => {
            if (event.key !== 'focused_lang' && event.key !== null) return;
            const next = validLanguage(event.newValue);
            setLanguage(next);
            document.documentElement.lang = next;
        };
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    const changeLanguage = useCallback((lang) => {
        const next = validLanguage(lang);
        setLanguage(next);
        document.documentElement.lang = next;
        try { localStorage.setItem('focused_lang', next); } catch { /* Keep the current tab usable. */ }
    }, []);

    const value = useMemo(() => ({ language, changeLanguage, initialised, t: { ...translations.en, ...translations[language] }, ui: interfaceCopy[language] || interfaceCopy.en }), [language, changeLanguage, initialised]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('useLanguage must be used within LanguageProvider');
    return context;
}
