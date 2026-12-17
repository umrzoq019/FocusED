'use client';
import { recordPracticeRecall } from '../../lib/practice-recall.mjs';
import { classifyStudyMaterials } from '../../lib/study-materials.mjs';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { usePrepUnit } from '../../lib/use-prep-unit';
import OfficialPapersPanel from '../../components/OfficialPapersPanel';
import PreparationPracticeTools from '../../components/PreparationPracticeTools';
import { ProductIcon } from '../../components/AppIcons';
import AskFocusedAI from '../../components/AskFocusedAI';
import { officialPaperCatalog } from '../../../content/official-paper-catalog.mjs';
import { papersForScope, practiceProvenance } from '../../lib/official-papers.mjs';
import { prepHref, parsePrepLocation, resolvePrepLocation } from '../../lib/prep-navigation.mjs';
import { groupPreparationSubjects } from '../../lib/prep-catalog.mjs';
import { bankRevision } from '../../lib/practice-bank.mjs';
import { studyAssessmentHref } from '../../lib/study-assessment-link.mjs';
import { isPseudocodeBlock } from '../../lib/pseudocode-block.mjs';
import { lessonResumeKey, restoredLessonId, practiceReviewSummary } from '../../lib/study-session.mjs';
import styles from './prep.module.css';
import ExamBlueprint, { UnitWeight } from './ExamBlueprint';
import { subjectAccess, previewUnit } from '../../lib/subject-access.mjs';
import SubjectAccessNotice from './SubjectAccessNotice';
import { BLUEPRINTS_REVIEWED, blueprintFor } from '../../../content/exam-blueprints.mjs';
import PrepLocationSync from './PrepLocationSync';

// Catalog browsing does not need the lesson editor or the formula renderer.
const LessonReader = dynamic(() => import('../../components/LessonReader'), { loading: () => <p role="status">Opening lesson…</p> });
const StudyMath = dynamic(() => import('../../components/StudyMath'));
// A question is paragraphs split by blank lines; a paragraph of pseudocode, assembly, BNF or Prolog keeps its
// line breaks and indentation in a fixed-width block, because a trace question cannot be read without them.
function promptBlocks(text) {
    return String(text || '').split(/\n\s*\n/).map((paragraph, position) => isPseudocodeBlock(paragraph)
        ? <pre key={position} className={styles.promptCode} lang="en">{paragraph}</pre>
        : <p key={position}><StudyMath text={paragraph}/></p>);
}

const EXAM_TYPE_MAP = { 'a-level': 'A-level', ap: 'AP', ib: 'IB', igcse: 'IGCSE', ielts: 'IELTS', sat: 'SAT', duolingo: 'Duolingo', dtm: 'DTM', presidential: 'Presidential' };
const COPY = {
    en: {
        queue: 'Choose your practice', allQuestions: 'All questions', unreviewed: 'To review', reviewQueue: 'Revisit', queueHint: 'Choose questions using your own review marks. Your current answer stays open until you move on.', queueUpdated: 'Your review mark updated the queue. Your current answer stays open.', queueEmpty: 'No questions in this queue', queueEmptyHint: 'Choose all questions to keep practicing or return to the lesson.', switchUnit: 'Move to a unit',
        practiceNotes: 'About this practice', locationUnavailable:'That saved topic is unavailable here. Choose a topic from this qualification.', papers:'Official papers', topicSearch:'Find a topic', noTopics:'No topics match your search.', sourceOriginal:'Original FocusED practice', sourcePractice:'Practice question',
        cardsSignInHint: 'Sign in to use flashcards. You can study materials and practice questions without an account.', cardsSignInAction: 'Sign in for flashcards',
        prep: 'Preparation', backPrep: 'All exam preparation', chooseSubject: 'Choose your subject', subjectIntro: 'Follow the units in order, then practice what you have learned.', noSubjects: 'No subjects are available yet.', units: 'Units', chooseUnit: 'Choose a unit', backSubjects: 'All subjects', noUnits: 'No units are available yet.', unit: 'Unit', study: 'Study', practice: 'Practice', cards: 'Flashcards', resources: 'Study materials', open: 'Open resource', read: 'Read material', emptyMaterial: 'This resource has no content yet.', noMaterials: 'No study materials are available yet.', loading: 'Loading preparation content…', loadingUnit: 'Loading lessons and practice…', errorTitle: 'This unit could not be opened', retry: 'Retry unit', notFound: 'Exam type not found', subject: 'Subject', backUnits: 'All units', unitOverview: 'Unit overview', practiceIntro: 'Work through one question at a time. Write your answer, compare the method, then decide what to revisit.', startPractice: 'Start practice', resumePractice: 'Open practice', questionCount: 'questions', cardCount: 'cards', resourceCount: 'resources', noQuestions: 'No practice questions are available yet.', noCards: 'No flashcards are available yet.', question: 'Question', of: 'of', selfCheck: 'Self-check practice', yourAnswer: 'Your answer and working', answerHint: 'Write the answer, explain your method, or make notes before opening the solution.', placeholder: 'Start your answer here…', compare: 'Compare with solution', reveal: 'Show solution without an answer', solution: 'Worked answer', compareHint: 'Compare each step with your working. Choose your own review status below.', missingSolution: 'A worked answer has not been added for this question yet.', understood: 'I understand this', revisit: 'Revisit this question', previous: 'Previous', next: 'Next question', reviewed: 'reviewed', answered: 'answers written', navigator: 'Questions in this unit', unanswered: 'Not started', draft: 'Answer drafted', viewed: 'Solution opened', confident: 'Understood', flagged: 'Revisit', localSaved: 'Your answers and review status are saved for your account on this browser.', memoryOnly: 'Your answers stay in this session. Browser storage is unavailable.', guestDraft: 'Your answers stay in this session. Sign in to save practice on this browser.', reviewedAll: 'You have reviewed this set', reviewedAllHint: 'You can change an answer or revisit a method at any time.', revisitAction: 'Review flagged questions', continueStudy: 'Back to study materials', noScore: 'Review progress records your own self-check, rather than an exam score.', flip: 'Flip card', front: 'Prompt', back: 'Answer', flipHint: 'Select the card to reveal its answer.', previousCard: 'Previous card', nextCard: 'Next card', unavailable: 'This content is not available.', englishContent: 'Lesson and practice content is in English.',
    },
    uz: {
        queue: 'Mashqlarni tanlang', allQuestions: 'Barcha savollar', unreviewed: 'Tekshirish kerak', reviewQueue: 'Takrorlash', queueHint: 'Savollarni o‘z belgilaringiz asosida tanlang. Boshqa savolga o‘tmaguncha joriy javob ochiq qoladi.', queueUpdated: 'Belgingiz ro‘yxatni yangiladi. Joriy javob ochiq qoladi.', queueEmpty: 'Bu ro‘yxatda savol yo‘q', queueEmptyHint: 'Davom etish uchun barcha savollarni tanlang yoki darsga qayting.', switchUnit: 'Bo‘limga o‘tish',
        practiceNotes: 'Mashq haqida', locationUnavailable:'Saqlangan mavzu bu yerda mavjud emas. Shu malakadan mavzuni tanlang.', papers:'Rasmiy imtihonlar', topicSearch:'Mavzuni izlash', noTopics:'Mos mavzu topilmadi.', sourceOriginal:'FocusED original mashqlari', sourcePractice:'Mashq savoli',
        cardsSignInHint: 'Kartochkalardan foydalanish uchun tizimga kiring. Hisobsiz ham materiallarni o‘rganish va savollarni mashq qilish mumkin.', cardsSignInAction: 'Kartochkalar uchun tizimga kirish',
        prep: 'Tayyorgarlik', backPrep: 'Barcha imtihon tayyorgarligi', chooseSubject: 'Fanni tanlang', subjectIntro: 'Bo‘limlarni ketma-ket o‘rganing, keyin mashq qiling.', noSubjects: 'Hozircha fanlar mavjud emas.', units: 'Bo‘limlar', chooseUnit: 'Bo‘limni tanlang', backSubjects: 'Barcha fanlar', noUnits: 'Hozircha bo‘limlar mavjud emas.', unit: 'Bo‘lim', study: 'O‘rganish', practice: 'Mashq', cards: 'Kartochkalar', resources: 'O‘quv materiallari', open: 'Manbani ochish', read: 'Materialni o‘qish', emptyMaterial: 'Bu manbada hali matn yo‘q.', noMaterials: 'Hozircha o‘quv materiallari mavjud emas.', loading: 'Tayyorgarlik materiallari yuklanmoqda…', loadingUnit: 'Darslar va mashqlar yuklanmoqda…', errorTitle: 'Bu bo‘limni ochib bo‘lmadi', retry: 'Qayta urinish', notFound: 'Imtihon turi topilmadi', subject: 'Fan', backUnits: 'Barcha bo‘limlar', unitOverview: 'Bo‘lim haqida', practiceIntro: 'Savollarni bittadan ishlang. Javobingizni yozing, yechim bilan solishtiring va qaysi savolga qaytishni belgilang.', startPractice: 'Mashqni boshlash', resumePractice: 'Mashqni ochish', questionCount: 'savol', cardCount: 'kartochka', resourceCount: 'manba', noQuestions: 'Hozircha mashq savollari mavjud emas.', noCards: 'Hozircha kartochkalar mavjud emas.', question: 'Savol', of: '/', selfCheck: 'O‘zini tekshirish mashqi', yourAnswer: 'Javobingiz va yechimingiz', answerHint: 'Yechimni ochishdan oldin javob, usul yoki qaydlaringizni yozing.', placeholder: 'Javobingizni shu yerda boshlang…', compare: 'Yechim bilan solishtirish', reveal: 'Javob yozmasdan yechimni ko‘rish', solution: 'Yechim va javob', compareHint: 'Har bir qadamni tekshiring. Quyida holatni o‘zingiz belgilang.', missingSolution: 'Bu savol uchun hali yechim kiritilmagan.', understood: 'Tushundim', revisit: 'Bu savolga qaytish', previous: 'Oldingi', next: 'Keyingi savol', reviewed: 'tekshirildi', answered: 'javob yozildi', navigator: 'Bo‘lim savollari', unanswered: 'Boshlanmagan', draft: 'Javob yozilgan', viewed: 'Yechim ochilgan', confident: 'Tushunildi', flagged: 'Qaytish kerak', localSaved: 'Javoblar va holat shu brauzerda hisobingiz uchun saqlanadi.', memoryOnly: 'Javoblar shu seansda turadi. Brauzer xotirasi mavjud emas.', guestDraft: 'Javoblar shu seansda turadi. Brauzerda saqlash uchun tizimga kiring.', reviewedAll: 'Bu mashqlarni tekshirib chiqdingiz', reviewedAllHint: 'Javobni o‘zgartirish yoki yechimga qaytish mumkin.', revisitAction: 'Belgilangan savollarni takrorlash', continueStudy: 'O‘quv materiallariga qaytish', noScore: 'Bu taraqqiyot o‘zingiz tekshirgan holatni ko‘rsatadi, imtihon balini emas.', flip: 'Kartochkani aylantirish', front: 'Savol', back: 'Javob', flipHint: 'Javobni ko‘rish uchun kartochkani bosing.', previousCard: 'Oldingi kartochka', nextCard: 'Keyingi kartochka', unavailable: 'Bu material mavjud emas.', englishContent: 'Darslar va mashq matnlari ingliz tilida.',
    },
    ru: {
        queue: 'Выберите практику', allQuestions: 'Все вопросы', unreviewed: 'Для проверки', reviewQueue: 'Повторить', queueHint: 'Выбирайте вопросы по своим отметкам. Текущий ответ остаётся открытым до перехода к другому вопросу.', queueUpdated: 'Ваша отметка обновила подборку. Текущий ответ остаётся открытым.', queueEmpty: 'В этой подборке нет вопросов', queueEmptyHint: 'Выберите все вопросы, чтобы продолжить, или вернитесь к уроку.', switchUnit: 'Перейти к разделу',
        practiceNotes: 'Об этой практике', locationUnavailable:'Сохранённая тема здесь недоступна. Выберите тему этой квалификации.', papers:'Официальные работы', topicSearch:'Найти тему', noTopics:'Нет тем по этому запросу.', sourceOriginal:'Оригинальные задания FocusED', sourcePractice:'Практическое задание',
        cardsSignInHint: 'Войдите, чтобы использовать карточки. Материалы и практические вопросы доступны без аккаунта.', cardsSignInAction: 'Войти для работы с карточками',
        prep: 'Подготовка', backPrep: 'Вся подготовка к экзаменам', chooseSubject: 'Выберите предмет', subjectIntro: 'Изучайте разделы по порядку и закрепляйте материал практикой.', noSubjects: 'Предметы пока не добавлены.', units: 'Разделы', chooseUnit: 'Выберите раздел', backSubjects: 'Все предметы', noUnits: 'Разделы пока не добавлены.', unit: 'Раздел', study: 'Материалы', practice: 'Практика', cards: 'Карточки', resources: 'Учебные материалы', open: 'Открыть источник', read: 'Читать материал', emptyMaterial: 'Материал пока не содержит текста.', noMaterials: 'Учебных материалов пока нет.', loading: 'Загрузка материалов…', loadingUnit: 'Загрузка уроков и практики…', errorTitle: 'Не удалось открыть раздел', retry: 'Повторить загрузку', notFound: 'Тип экзамена не найден', subject: 'Предмет', backUnits: 'Все разделы', unitOverview: 'Обзор раздела', practiceIntro: 'Решайте по одному вопросу. Запишите ответ, сравните ход решения и отметьте, что нужно повторить.', startPractice: 'Начать практику', resumePractice: 'Открыть практику', questionCount: 'вопросов', cardCount: 'карточек', resourceCount: 'материалов', noQuestions: 'Практических вопросов пока нет.', noCards: 'Карточек пока нет.', question: 'Вопрос', of: 'из', selfCheck: 'Самопроверка', yourAnswer: 'Ваш ответ и решение', answerHint: 'Запишите ответ, объяснение или заметки перед просмотром решения.', placeholder: 'Начните свой ответ здесь…', compare: 'Сравнить с решением', reveal: 'Показать решение без ответа', solution: 'Ответ с объяснением', compareHint: 'Сравните каждый шаг со своим решением и выберите статус ниже.', missingSolution: 'Объяснение для этого вопроса пока не добавлено.', understood: 'Я понимаю решение', revisit: 'Повторить этот вопрос', previous: 'Назад', next: 'Следующий вопрос', reviewed: 'проверено', answered: 'ответов записано', navigator: 'Вопросы раздела', unanswered: 'Не начат', draft: 'Ответ записан', viewed: 'Решение открыто', confident: 'Понятно', flagged: 'Повторить', localSaved: 'Ответы и статусы сохраняются для вашего аккаунта в этом браузере.', memoryOnly: 'Ответы доступны в этой сессии. Хранилище браузера недоступно.', guestDraft: 'Ответы доступны в этой сессии. Войдите, чтобы сохранять их в браузере.', reviewedAll: 'Вы проверили этот набор', reviewedAllHint: 'Ответ или статус можно изменить в любое время.', revisitAction: 'Повторить отмеченные вопросы', continueStudy: 'Вернуться к материалам', noScore: 'Прогресс отражает вашу самопроверку, а не экзаменационный балл.', flip: 'Перевернуть карточку', front: 'Вопрос', back: 'Ответ', flipHint: 'Выберите карточку, чтобы увидеть ответ.', previousCard: 'Предыдущая карточка', nextCard: 'Следующая карточка', unavailable: 'Этот материал недоступен.', englishContent: 'Тексты уроков и практики представлены на английском.',
    },
    ko: {
        queue: '연습할 문제 선택', allQuestions: '모든 문제', unreviewed: '점검할 문제', reviewQueue: '다시 보기', queueHint: '내 점검 상태로 문제를 선택하세요. 다른 문제로 이동할 때까지 현재 답은 열려 있어요.', queueUpdated: '점검 상태에 따라 목록이 갱신됐어요. 현재 답은 계속 열려 있어요.', queueEmpty: '이 목록에 문제가 없습니다', queueEmptyHint: '계속 연습하려면 모든 문제를 선택하거나 수업으로 돌아가세요.', switchUnit: '단원 이동',
        practiceNotes: '연습 안내', locationUnavailable:'저장된 주제를 열 수 없습니다. 이 자격의 주제를 선택하세요.', papers:'공식 기출 및 샘플', topicSearch:'주제 찾기', noTopics:'검색과 일치하는 주제가 없습니다.', sourceOriginal:'FocusED 자체 제작 연습', sourcePractice:'연습 문제',
        cardsSignInHint: '학습 카드를 사용하려면 로그인하세요. 계정 없이도 자료를 읽고 문제를 풀 수 있어요.', cardsSignInAction: '로그인하고 학습 카드 사용',
        prep: '시험 준비', backPrep: '모든 시험 준비', chooseSubject: '과목 선택', subjectIntro: '단원을 순서대로 학습한 뒤 연습하세요.', noSubjects: '아직 과목이 없습니다.', units: '단원', chooseUnit: '단원 선택', backSubjects: '모든 과목', noUnits: '아직 단원이 없습니다.', unit: '단원', study: '학습', practice: '연습', cards: '학습 카드', resources: '학습 자료', open: '자료 열기', read: '자료 읽기', emptyMaterial: '아직 내용이 없습니다.', noMaterials: '아직 학습 자료가 없습니다.', loading: '자료를 불러오는 중…', loadingUnit: '수업과 연습을 불러오는 중…', errorTitle: '단원을 열 수 없습니다', retry: '다시 시도', notFound: '시험 유형을 찾을 수 없습니다', subject: '과목', backUnits: '모든 단원', unitOverview: '단원 개요', practiceIntro: '한 문제씩 풀어 보세요. 답을 쓰고 풀이와 비교한 뒤 다시 볼 문제를 표시하세요.', startPractice: '연습 시작', resumePractice: '연습 열기', questionCount: '문제', cardCount: '카드', resourceCount: '자료', noQuestions: '아직 연습 문제가 없습니다.', noCards: '아직 카드가 없습니다.', question: '문제', of: '/', selfCheck: '자가 점검 연습', yourAnswer: '내 답과 풀이', answerHint: '풀이를 보기 전에 답, 접근 방법 또는 메모를 작성하세요.', placeholder: '여기에 답을 작성하세요…', compare: '풀이와 비교', reveal: '답 없이 풀이 보기', solution: '답과 풀이', compareHint: '내 풀이와 각 단계를 비교한 뒤 아래에서 상태를 선택하세요.', missingSolution: '아직 이 문제의 풀이가 없습니다.', understood: '이해했어요', revisit: '다시 볼 문제', previous: '이전', next: '다음 문제', reviewed: '점검 완료', answered: '답 작성', navigator: '단원 문제', unanswered: '시작 전', draft: '답 작성됨', viewed: '풀이 열람', confident: '이해함', flagged: '복습 필요', localSaved: '답과 점검 상태가 이 브라우저의 내 계정에 저장됩니다.', memoryOnly: '이 세션에서만 답을 유지합니다. 브라우저 저장 공간을 사용할 수 없습니다.', guestDraft: '이 세션에서만 답을 유지합니다. 브라우저에 저장하려면 로그인하세요.', reviewedAll: '이 문제들을 점검했어요', reviewedAllHint: '언제든 답을 수정하거나 풀이를 다시 볼 수 있습니다.', revisitAction: '표시한 문제 복습', continueStudy: '학습 자료로 돌아가기', noScore: '진행 상태는 자가 점검 기록이며 시험 점수가 아닙니다.', flip: '카드 뒤집기', front: '질문', back: '답', flipHint: '카드를 선택하면 답이 보입니다.', previousCard: '이전 카드', nextCard: '다음 카드', unavailable: '자료를 사용할 수 없습니다.', englishContent: '수업과 연습 내용은 영어로 제공됩니다.',
    },
    zh: {
        queue: '选择练习范围', allQuestions: '全部题目', unreviewed: '待自查', reviewQueue: '需要复习', queueHint: '根据自己的自查标记选择题目。当前答案会保持打开，直到你选择另一道题。', queueUpdated: '自查标记已更新列表。当前答案仍保持打开。', queueEmpty: '此列表中没有题目', queueEmptyHint: '选择全部题目继续练习，或返回课程。', switchUnit: '切换单元',
        practiceNotes: '练习说明', locationUnavailable:'此处无法打开已保存的主题。请选择该考试的主题。', papers:'官方真题与样题', topicSearch:'查找主题', noTopics:'没有符合搜索条件的主题。', sourceOriginal:'FocusED 原创练习', sourcePractice:'练习题',
        cardsSignInHint: '登录后可使用学习卡片。无需账户也能阅读资料和练习题目。', cardsSignInAction: '登录使用学习卡片',
        prep: '考试准备', backPrep: '全部考试准备', chooseSubject: '选择科目', subjectIntro: '按顺序学习各单元，再进行练习。', noSubjects: '暂无科目。', units: '单元', chooseUnit: '选择单元', backSubjects: '全部科目', noUnits: '暂无单元。', unit: '单元', study: '学习', practice: '练习', cards: '学习卡片', resources: '学习资料', open: '打开资料', read: '阅读资料', emptyMaterial: '此资料暂无内容。', noMaterials: '暂无学习资料。', loading: '正在加载资料…', loadingUnit: '正在加载课程和练习…', errorTitle: '无法打开此单元', retry: '重试', notFound: '未找到考试类型', subject: '科目', backUnits: '全部单元', unitOverview: '单元概览', practiceIntro: '每次完成一道题。写下答案，与解析比较，再标记需要复习的题。', startPractice: '开始练习', resumePractice: '打开练习', questionCount: '道题', cardCount: '张卡片', resourceCount: '份资料', noQuestions: '暂无练习题。', noCards: '暂无卡片。', question: '题目', of: '/', selfCheck: '自查练习', yourAnswer: '我的答案和解题过程', answerHint: '查看解析前，写下答案、思路或笔记。', placeholder: '在这里开始作答…', compare: '与解析比较', reveal: '直接查看解析', solution: '答案与解析', compareHint: '逐步比较你的解题过程，然后选择下方的自查状态。', missingSolution: '此题暂无解析。', understood: '我理解了', revisit: '稍后复习此题', previous: '上一题', next: '下一题', reviewed: '已自查', answered: '已作答', navigator: '本单元题目', unanswered: '未开始', draft: '已写答案', viewed: '已查看解析', confident: '已理解', flagged: '需要复习', localSaved: '答案和自查状态会保存在此浏览器中，按你的账户区分。', memoryOnly: '答案仅保留在本次会话中，浏览器存储不可用。', guestDraft: '答案仅保留在本次会话中。登录后可在此浏览器中保存。', reviewedAll: '你已自查这组题目', reviewedAllHint: '随时可以修改答案或再次查看解析。', revisitAction: '复习标记的题目', continueStudy: '返回学习资料', noScore: '进度记录的是你的自查状态，并非考试分数。', flip: '翻转卡片', front: '题面', back: '答案', flipHint: '选择卡片即可查看答案。', previousCard: '上一张卡片', nextCard: '下一张卡片', unavailable: '此内容不可用。', englishContent: '课程与练习内容为英文。',
    },
};

const OUTLINE_COPY = {
    en: { heading: 'Subjects without listed preparation materials', note: 'These subjects have unit outlines but no preparation materials listed yet. Practice questions, courses or other resources may still be available.', noLessons: 'No preparation materials are listed for this subject yet. Practice questions, courses or other resources may still be available.' },
    uz: { heading: 'Tayyorgarlik materiallari ro‘yxatga kiritilmagan fanlar', note: 'Bu fanlarda bo‘limlar ro‘yxati bor, ammo tayyorgarlik materiallari hali kiritilmagan. Mashq savollari, kurslar yoki boshqa manbalar mavjud bo‘lishi mumkin.', noLessons: 'Bu fan uchun tayyorgarlik materiallari hali ro‘yxatga kiritilmagan. Mashq savollari, kurslar yoki boshqa manbalar mavjud bo‘lishi mumkin.' },
    ru: { heading: 'Предметы без материалов для подготовки', note: 'Для этих предметов есть список разделов, но материалы для подготовки ещё не добавлены. Вопросы, курсы или другие ресурсы могут быть доступны.', noLessons: 'Для этого предмета материалы для подготовки ещё не добавлены. Вопросы, курсы или другие ресурсы могут быть доступны.' },
    ko: { heading: '대비 자료가 아직 등록되지 않은 과목', note: '단원 목록은 있지만 대비 자료는 아직 등록되지 않았습니다. 연습 문제, 강좌 또는 다른 자료는 있을 수 있습니다.', noLessons: '이 과목의 대비 자료는 아직 등록되지 않았습니다. 연습 문제, 강좌 또는 다른 자료는 있을 수 있습니다.' },
    zh: { heading: '尚未列出备考资料的科目', note: '这些科目已有单元目录，但尚未列出备考资料。可能仍有练习题、课程或其他资源。', noLessons: '此科目尚未列出备考资料，可能仍有练习题、课程或其他资源。' },
};

const CATALOG_ERROR_COPY = {
    en: 'Subjects could not be loaded. Check your connection and try again.',
    uz: 'Fanlarni yuklab bo‘lmadi. Ulanishni tekshirib, qayta urinib ko‘ring.',
    ru: 'Не удалось загрузить предметы. Проверьте подключение и повторите попытку.',
    ko: '과목을 불러올 수 없습니다. 연결을 확인하고 다시 시도하세요.',
    zh: '无法加载科目。请检查网络连接后重试。',
};
const CATALOG_RETRY_COPY = {en:'Try again',uz:'Qayta urinish',ru:'Повторить',ko:'다시 시도',zh:'重试'};

const STUDY_COPY = {
    en: { lessons: 'Lessons in this unit', lesson: 'Lesson', previous: 'Previous lesson', next: 'Next lesson', guide: 'Syllabus and study guide', sources: 'Reference sources', choose: 'Choose a lesson', sequence: 'Read the lesson, work through its examples, then try the topic questions.', tools: 'Practice this unit' },
    uz: { lessons: 'Bo‘lim darslari', lesson: 'Dars', previous: 'Oldingi dars', next: 'Keyingi dars', guide: 'Dastur va o‘rganish yo‘riqnomasi', sources: 'Qo‘shimcha manbalar', choose: 'Darsni tanlang', sequence: 'Darsni o‘qing, misollarni yeching, keyin mavzu savollarini ishlang.', tools: 'Bo‘limni mashq qilish' },
    ru: { lessons: 'Уроки раздела', lesson: 'Урок', previous: 'Предыдущий урок', next: 'Следующий урок', guide: 'Программа и порядок изучения', sources: 'Дополнительные источники', choose: 'Выберите урок', sequence: 'Прочитайте урок, разберите примеры, затем решите вопросы по теме.', tools: 'Практика раздела' },
    ko: { lessons: '이 단원의 수업', lesson: '수업', previous: '이전 수업', next: '다음 수업', guide: '교육과정 및 학습 안내', sources: '참고 자료', choose: '수업 선택', sequence: '수업을 읽고 예제를 풀어 본 뒤 주제별 문제에 도전하세요.', tools: '이 단원 연습' },
    zh: { lessons: '本单元课程', lesson: '课程', previous: '上一课', next: '下一课', guide: '大纲与学习指南', sources: '参考资料', choose: '选择课程', sequence: '阅读课程，独立完成例题，然后练习本主题的题目。', tools: '练习本单元' },
};

const studyMaterials = classifyStudyMaterials;

const ENTRY_COPY = {
    en: { worksheet: 'Create worksheet', review: 'Review this practice', reviewTitle: 'Your practice review', continue: 'Continue practice', unreviewed: 'Not self-reviewed', drafted: 'Written answers', understood: 'Marked understood', revisit: 'Marked revisit', reviewUnreviewed: 'Review unreviewed questions', cardsIntro: 'Recall one idea at a time, then return to the lesson or try its questions.' },
    uz: { worksheet: 'Mashq varag‘ini yaratish', review: 'Mashqni ko‘rib chiqish', reviewTitle: 'Mashqingiz yakuni', continue: 'Mashqni davom ettirish', unreviewed: 'O‘zingiz tekshirmagansiz', drafted: 'Yozilgan javoblar', understood: 'Tushunildi deb belgilangan', revisit: 'Takrorlash uchun belgilangan', reviewUnreviewed: 'Tekshirilmagan savollarni ko‘rish', cardsIntro: 'Har safar bitta tushunchani eslang, keyin darsga yoki savollarga qayting.' },
    ru: { worksheet: 'Создать лист заданий', review: 'Обзор этой практики', reviewTitle: 'Обзор вашей практики', continue: 'Продолжить практику', unreviewed: 'Без самопроверки', drafted: 'Записанные ответы', understood: 'Отмечено как понятное', revisit: 'Отмечено для повторения', reviewUnreviewed: 'Открыть непроверенные вопросы', cardsIntro: 'Вспоминайте по одной идее, затем вернитесь к уроку или его вопросам.' },
    ko: { worksheet: '문제지 만들기', review: '이번 연습 돌아보기', reviewTitle: '내 연습 돌아보기', continue: '연습 계속하기', unreviewed: '아직 자가 점검 안 함', drafted: '작성한 답', understood: '이해함으로 표시', revisit: '복습으로 표시', reviewUnreviewed: '미점검 문제 보기', cardsIntro: '한 번에 하나의 개념을 떠올린 뒤 수업이나 문제로 돌아가세요.' },
    zh: { worksheet: '创建练习卷', review: '查看本次练习', reviewTitle: '我的练习回顾', continue: '继续练习', unreviewed: '尚未自查', drafted: '已写答案', understood: '已标记理解', revisit: '已标记复习', reviewUnreviewed: '查看未自查题目', cardsIntro: '每次回忆一个概念，然后返回课程或练习相关题目。' },
};

function StudyMaterials({ materials, questions, flashcards, flashcardsRequireSignIn, flashcardsSignInHref, actor, unitId, copy, language, onPractice, onCards, active = true }) {
    const labels = STUDY_COPY[language] || STUDY_COPY.en;
    const { lessons, guides, sources } = studyMaterials(materials);
    const readable = [...lessons, ...guides];
    const sessionKey = `${actor}:${unitId}`;
    const [selection, setSelection] = useState({ sessionKey, id: null });
    const activeSession = useRef(sessionKey), headingRef = useRef(null), focusRequested = useRef(false);
    activeSession.current = sessionKey;
    const resumeKey = lessonResumeKey(actor, unitId);
    const readableSignature = JSON.stringify(readable.map(item => item.id));
    useEffect(() => {
        const ids = JSON.parse(readableSignature);
        let restored = null;
        if (resumeKey) { try { restored = restoredLessonId(localStorage.getItem(resumeKey), ids); } catch {} }
        setSelection(current => current.sessionKey === sessionKey && ids.includes(current.id) ? current : { sessionKey, id: restored });
    }, [sessionKey, resumeKey, readableSignature]);
    const selected = readable.find(item => selection.sessionKey === sessionKey && item.id === selection.id) || readable[0];
    const index = lessons.findIndex(item => item.id === selected?.id);
    const choose = id => {
        if (activeSession.current !== sessionKey || !readable.some(item => item.id === id)) return;
        focusRequested.current = true;
        setSelection({ sessionKey, id });
        if (resumeKey) { try { localStorage.setItem(resumeKey, JSON.stringify({ version: 1, lessonId: id })); } catch {} }
    };
    useEffect(() => {
        if (!active) { focusRequested.current = true; return; }
        if (!focusRequested.current) return;
        focusRequested.current = false;
        headingRef.current?.focus({ preventScroll: true });
        headingRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, [selected?.id, sessionKey, active]);
    return <div className={styles.studyLayout}>
        <aside className={styles.studyNavigation} aria-label={labels.lessons}>
            <div className={styles.lessonListHeading}><h2>{labels.lessons}</h2><span>{lessons.length}</span></div>
            <nav aria-label={labels.choose}><ol className={styles.lessonList}>{lessons.map((material, position) => <li key={material.id}><button type="button" aria-current={selected?.id === material.id ? 'step' : undefined} onClick={() => choose(material.id)}><span aria-hidden="true">{position + 1}</span><span>{material.title}</span></button></li>)}</ol></nav>
            {!!guides.length && <div className={styles.guideLinks}><span>{labels.guide}</span>{guides.map(material => <button type="button" key={material.id} aria-current={selected?.id === material.id ? 'page' : undefined} onClick={() => choose(material.id)}>{material.title}</button>)}</div>}
            <section className={styles.studyTools} aria-label={labels.tools}><h3>{labels.tools}</h3><button type="button" disabled={!questions.length} onClick={onPractice}><ProductIcon name="edit" size={18}/><span>{copy.practice}</span><small>{questions.length} {copy.questionCount}</small><span aria-hidden="true">→</span></button>{flashcardsRequireSignIn ? <Link href={flashcardsSignInHref}><ProductIcon name="book" size={18}/><span>{copy.cardsSignInAction}</span><span aria-hidden="true">→</span></Link> : <button type="button" disabled={!flashcards.length} onClick={onCards}><ProductIcon name="book" size={18}/><span>{copy.cards}</span><small>{flashcards.length} {copy.cardCount}</small><span aria-hidden="true">→</span></button>}</section>
            {!!sources.length && <details className={styles.sourceLinks}><summary>{labels.sources} <span>{sources.length}</span></summary><ul>{sources.map(material => <li key={material.id}><a href={material.href} target="_blank" rel="noopener noreferrer">{material.title}<span aria-hidden="true"> ↗</span></a></li>)}</ul></details>}
            {flashcardsRequireSignIn && <p className={styles.sourceLinks}>{copy.cardsSignInHint}</p>}
        </aside>
        <section className={styles.lessonWorkspace} aria-label={copy.study}>
            {!selected ? <p className={styles.empty}>{copy.noMaterials}</p> : <>
                <header className={styles.lessonHeader}><span className={styles.eyebrow}>{index >= 0 ? `${labels.lesson} ${index + 1} ${copy.of} ${lessons.length}` : labels.guide}</span><h2 ref={headingRef} tabIndex={-1}>{selected.title}</h2><p>{labels.sequence}</p></header>
                <LessonReader key={`${sessionKey}:${selected.id}`} content={selected.studyContent || copy.emptyMaterial} title={selected.title} sessionKey={sessionKey}/>
                <footer className={styles.lessonFooter}><button type="button" className="btn btn-outline" disabled={index <= 0} onClick={() => choose(lessons[index - 1].id)}>← {labels.previous}</button>{index >= 0 && index < lessons.length - 1 ? <button type="button" className="btn btn-primary" onClick={() => choose(lessons[index + 1].id)}>{labels.next} →</button> : <button type="button" className="btn btn-primary" disabled={!questions.length} onClick={onPractice}>{copy.startPractice} →</button>}</footer>
            </>}
        </section>
    </div>;
}

function questionStatus(entry, copy) {
    if (entry?.review === 'understood') return copy.confident;
    if (entry?.review === 'revisit') return copy.flagged;
    if (entry?.revealed) return copy.viewed;
    return entry?.draft?.trim() ? copy.draft : copy.unanswered;
}

function practicePositions(questions, entries, filter) {
    return questions.flatMap((question, index) => {
        const review = entries[question.id]?.review;
        if (filter === 'revisit' && review !== 'revisit') return [];
        if (filter === 'unreviewed' && review) return [];
        if (filter === 'starred' && !entries[question.id]?.starred) return [];
        return [index];
    });
}

function PracticeQuestions({ questions, unitId, actor, copy, onStudy, active, language = 'en', subject, topic, exam, initialLayout = 'focus' }) {
    const labels = ENTRY_COPY[language] || ENTRY_COPY.en;
    const sheetCopy = SHEET_COPY[language] || SHEET_COPY.en;
    const [layout, setLayout] = useState(initialLayout);
    // usePrepUnit replaces the question array when fresh bank data arrives.
    // Answer edits must not re-hash every question in the unit.
    const revision = useMemo(() => bankRevision(questions), [questions]);
    const storageKey = `focused_practice_v1:${actor}:${unitId}`;
    const sessionKey = `${storageKey}:${revision}`;
    const [session, setSession] = useState({ key: '', revision: '', entries: {}, index: 0 });
    const [storageAvailable, setStorageAvailable] = useState(false);
    const [queueSelection, setQueueSelection] = useState({ key: sessionKey, filter: 'all', empty: false });
    const [reviewPanel, setReviewPanel] = useState({ key: sessionKey, open: false });
    const reviewHeading = useRef(null);
    const headingRef = useRef(null);
    const activeSession = useRef(sessionKey);
    activeSession.current = sessionKey;
    const ready = session.key === sessionKey;
    const entries = ready ? session.entries : {};
    const filter = queueSelection.key === sessionKey ? queueSelection.filter : 'all';
    const positions = practicePositions(questions, entries, filter);
    const index = ready ? Math.min(session.index, Math.max(0, questions.length - 1)) : 0;
    const question = queueSelection.key === sessionKey && queueSelection.empty ? null : questions[index];
    const entry = entries[question?.id] || { draft: '', revealed: false, review: '' };
    const summary = practiceReviewSummary(questions, entries);
    const { reviewed, drafted: answered, revisit } = summary;
    const reviewing = ready && reviewPanel.key === sessionKey && reviewPanel.open;
    const starredCount = questions.filter(item => entries[item.id]?.starred).length;

    useEffect(() => {
        let next = { key: sessionKey, revision, entries: {}, index: 0 };
        if (actor !== 'guest') {
            try {
                const raw = localStorage.getItem(storageKey);
                const saved = raw && raw.length < 300000 ? JSON.parse(raw) : null;
                if (saved?.revision === revision && saved.entries && typeof saved.entries === 'object') {
                    const cleaned = Object.create(null);
                    for (const item of questions) {
                        const value = saved.entries[item.id];
                        if (!value || typeof value !== 'object') continue;
                        cleaned[item.id] = { draft: typeof value.draft === 'string' ? value.draft.slice(0, 20000) : '', revealed: value.revealed === true, review: value.revealed === true && ['understood', 'revisit'].includes(value.review) ? value.review : '', starred: value.starred === true };
                    }
                    next = { key: sessionKey, revision, entries: cleaned, index: Number.isInteger(saved.index) ? Math.max(0, Math.min(saved.index, questions.length - 1)) : 0 };
                }
                setStorageAvailable(true);
            } catch { setStorageAvailable(false); }
        }
        setSession(next);
    }, [actor, storageKey, revision, sessionKey]);

    useEffect(() => {
        if (!ready || actor === 'guest') return;
        try {
            const payload = JSON.stringify(session);
            // Apply the same size bound on writes and reads; never promise a draft
            // was saved if it would be rejected when the unit is reopened.
            if (payload.length >= 300000) throw new Error('Practice draft exceeds the browser storage budget.');
            localStorage.setItem(storageKey, payload);
            setStorageAvailable(true);
        }
        catch { setStorageAvailable(false); }
    }, [session, ready, actor, storageKey]);

    useEffect(() => { if (ready && active && !reviewing) { headingRef.current?.focus({ preventScroll: true }); headingRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); } }, [index, ready, active, Boolean(question), filter, reviewing]);
    useEffect(() => { if (reviewing && active) { reviewHeading.current?.focus({ preventScroll: true }); reviewHeading.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); } }, [reviewing, active]);
    const updateEntry = patch => setSession(current => {
        if (current.key !== sessionKey) return current;
        return { ...current, entries: { ...current.entries, [question.id]: { ...entry, ...patch } } };
    });
    const go = next => {
        if (activeSession.current !== sessionKey) return;
        setReviewPanel({ key: sessionKey, open: false });
        setSession(current => current.key === sessionKey ? { ...current, index: next } : current);
    };
    const chooseQueue = next => {
        if (activeSession.current !== sessionKey || !ready) return;
        const first = practicePositions(questions, entries, next)[0];
        if (first !== undefined) go(first);
        setQueueSelection({ key: sessionKey, filter: next, empty: first === undefined });
    };
    const previousIndex = [...positions].reverse().find(position => position < index);
    const nextIndex = positions.find(position => position > index) ?? (!positions.includes(index) ? positions[0] : undefined);
    if (!questions.length) return <p className={styles.empty}>{copy.noQuestions}</p>;

    const toolbar = <div className={styles.layoutSwitch} role="group" aria-label={sheetCopy.layout}>{[['focus', sheetCopy.focus], ['sheet', sheetCopy.sheet]].map(([value, label]) => <button key={value} type="button" aria-pressed={layout === value} onClick={() => setLayout(value)}>{label}</button>)}</div>;
    if (layout === 'sheet') return <>{toolbar}<QuestionSheet questions={questions} entries={entries} subject={subject} topic={topic} copy={copy} sheetCopy={sheetCopy} /></>;

    return <>{toolbar}<div className={styles.practiceLayout}>
        <aside className={styles.navigator} aria-label={copy.navigator}>
            <div className={styles.navigatorHeading}><strong>{copy.navigator}</strong><span>{reviewed}/{questions.length} {copy.reviewed}</span></div>
            <progress className={styles.progress} max={questions.length} value={reviewed} aria-label={copy.reviewed} />
            <div className={styles.queueFilters} role="group" aria-label={copy.queue}>{[['all',copy.allQuestions,questions.length],['unreviewed',copy.unreviewed,questions.length-reviewed],['revisit',copy.reviewQueue,revisit],['starred',sheetCopy.starred,starredCount]].map(([value,label,count]) => <button key={value} type="button" disabled={!ready} aria-pressed={filter===value} onClick={() => chooseQueue(value)}><span>{label}</span><span>{count}</span></button>)}</div>
            <p className={styles.queueHint}>{copy.queueHint}</p>
            <div className={styles.questionNumbers}>
                {positions.map(position => {
                    const item = questions[position];
                    const value = entries[item.id];
                    return <button type="button" key={item.id} disabled={!ready} aria-current={position === index ? 'step' : undefined} aria-label={`${copy.question} ${position + 1} — ${questionStatus(value, copy)}`} title={questionStatus(value, copy)} data-review={value?.review || ''} data-draft={Boolean(value?.draft?.trim() || value?.revealed)} onClick={() => go(position)}>{position + 1}{value?.review === 'understood' && <span aria-hidden="true">✓</span>}{value?.review === 'revisit' && <span aria-hidden="true">↻</span>}</button>;
                })}
            </div>
            {!positions.length && <p>{copy.queueEmpty}</p>}
            <div className={styles.legend}><span><i className={styles.understoodDot} />{copy.confident}</span><span><i className={styles.revisitDot} />{copy.flagged}</span></div>
            <p>{answered} {copy.answered}</p>
            <details className={styles.practiceNotes}><summary>{copy.practiceNotes}</summary><p>{actor === 'guest' ? copy.guestDraft : storageAvailable ? copy.localSaved : copy.memoryOnly}</p><p>{copy.noScore}</p></details>
            <button type="button" className={styles.reviewButton} disabled={!ready} aria-expanded={reviewing} aria-controls="practice-review-summary" onClick={() => { if (activeSession.current === sessionKey) setReviewPanel({ key: sessionKey, open: !reviewing }); }}>{labels.review}</button>
        </aside>
        <div className={styles.questionColumn}>
            {reviewing && <section id="practice-review-summary" className={styles.reviewSummary} aria-labelledby="practice-review-title">
                <span className={styles.eyebrow}>{questions.length} {copy.questionCount}</span><h2 id="practice-review-title" ref={reviewHeading} tabIndex={-1}>{labels.reviewTitle}</h2><p>{copy.noScore}</p>
                <dl>{[[labels.drafted,summary.drafted],[labels.unreviewed,summary.unreviewed],[labels.understood,summary.understood],[labels.revisit,summary.revisit]].map(([label,count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
                <div className={styles.buttonRow}><button type="button" className="btn btn-primary" onClick={() => { if (activeSession.current !== sessionKey) return; if (!question) chooseQueue('all'); else setReviewPanel({ key: sessionKey, open: false }); }}>{labels.continue}</button>{summary.unreviewed > 0 && <button type="button" className="btn btn-outline" onClick={() => chooseQueue('unreviewed')}>{labels.reviewUnreviewed} ({summary.unreviewed})</button>}{revisit > 0 && <button type="button" className="btn btn-outline" onClick={() => chooseQueue('revisit')}>{copy.revisitAction} ({revisit})</button>}<button type="button" className="btn btn-outline" onClick={onStudy}>{copy.continueStudy}</button></div>
            </section>}
            {!reviewing && !question && <section className={styles.empty} aria-live="polite"><h2 ref={headingRef} tabIndex={-1} className={styles.questionHeading}>{copy.queueEmpty}</h2><p>{copy.queueEmptyHint}</p><div className={styles.buttonRow}><button type="button" className="btn btn-primary" onClick={() => chooseQueue('all')}>{copy.allQuestions}</button><button type="button" className="btn btn-outline" onClick={onStudy}>{copy.continueStudy}</button></div></section>}
            {!reviewing && reviewed === questions.length && filter === 'all' && <div className={styles.completion} role="status">
                <strong>{copy.reviewedAll}</strong><p>{copy.reviewedAllHint}</p>
                <div className={styles.buttonRow}>{revisit > 0 && <button type="button" className="btn btn-outline btn-sm" onClick={() => chooseQueue('revisit')}>{copy.revisitAction} ({revisit})</button>}<button type="button" className="btn btn-outline btn-sm" onClick={onStudy}>{copy.continueStudy}</button></div>
            </div>}
            {!reviewing && question && <article className={styles.questionCard} aria-labelledby="practice-question-heading" aria-busy={!ready}>
                {!positions.includes(index) && <p className={styles.queueNotice} role="status">{copy.queueUpdated}</p>}
                <div className={styles.questionMeta}><span className={styles.pill}>{copy.selfCheck}</span><span>{copy.question} {index + 1} {copy.of} {questions.length}</span><button type="button" className={styles.starButton} disabled={!ready} aria-pressed={Boolean(entry.starred)} onClick={() => updateEntry({ starred: !entry.starred })}><span aria-hidden="true">{entry.starred ? '★' : '☆'}</span> {entry.starred ? sheetCopy.starredOne : sheetCopy.star}</button></div>
                <p className={styles.sourceLabel}>{practiceProvenance(question.id)==='original' ? copy.sourceOriginal : copy.sourcePractice}</p>
                <h2 id="practice-question-heading" ref={headingRef} tabIndex={-1} className={styles.questionHeading}>{copy.question} {index + 1}</h2>
                <div id="practice-question-text" className={styles.prompt}>{promptBlocks(question.question)}</div>
                <label htmlFor="practice-answer" className={styles.answerLabel}>{copy.yourAnswer}</label>
                <p className={styles.answerHint} id="practice-answer-hint">{copy.answerHint}</p>
                <textarea id="practice-answer" aria-describedby="practice-answer-hint" className={styles.answerInput} value={entry.draft} disabled={!ready} rows={6} maxLength={20000} placeholder={copy.placeholder} onChange={event => updateEntry({ draft: event.target.value, review: '' })} />
                {!entry.revealed ? <div className={styles.answerActions}>
                    <button type="button" className="btn btn-primary" disabled={!ready || !entry.draft.trim()} onClick={() => updateEntry({ revealed: true })}>{copy.compare}</button>
                    <button type="button" className={styles.textButton} disabled={!ready} onClick={() => updateEntry({ revealed: true })}>{copy.reveal}</button>
                </div> : <section className={styles.solution} aria-label={copy.solution}>
                    <h3>{copy.solution}</h3>{isPseudocodeBlock(question.answer) ? <pre className={styles.solutionCode} lang="en">{question.answer}</pre> : <div className={styles.solutionText}><StudyMath text={question.answer || copy.missingSolution}/></div>}
                    {question.answer && <><p className={styles.answerHint}>{copy.compareHint}</p><div className={styles.reviewActions}>
                        <button type="button" className="btn btn-outline" aria-pressed={entry.review === 'understood'} onClick={() => updateEntry({ review: 'understood' })}>✓ {copy.understood}</button>
                        <button type="button" className="btn btn-outline" aria-pressed={entry.review === 'revisit'} onClick={() => {
                            if (!ready || activeSession.current !== sessionKey) return;
                            updateEntry({ review: 'revisit' });
                            try { recordPracticeRecall(localStorage, actor, [{
                                kind: 'topic', unitId, subject, domain: topic, questionId: question.id,
                                question: question.question, answer: entry.draft, solution: question.answer,
                            }]); } catch { /* storage unavailable */ }
                        }}>↻ {copy.revisit}</button>
                    </div></>}
                </section>}
                <AskFocusedAI hintOnly={!entry.revealed} context={{ exam, subject, topic, label: `${copy.question} ${index + 1}`, prompt: question.question, selected: entry.draft, markScheme: entry.revealed ? question.answer : '' }} />
                <footer className={styles.questionFooter}><button type="button" className="btn btn-outline" disabled={!ready || previousIndex === undefined} onClick={() => go(previousIndex)}>← {copy.previous}</button><span>{questionStatus(entry, copy)}</span><button type="button" className="btn btn-primary" disabled={!ready || nextIndex === undefined} onClick={() => go(nextIndex)}>{copy.next} →</button></footer>
            </article>}
        </div>
    </div></>;
}

const SHEET_COPY = {
    en: { layout: 'Question layout', focus: 'One at a time', sheet: 'Worksheet', show: 'Show', q: 'Questions', ms: 'Mark scheme', both: 'Q + MS', starredOnly: 'Starred only', selectAll: 'Select all', clear: 'Clear', selected: n => `${n} selected`, print: 'Print or save as PDF', star: 'Star', starredOne: 'Starred', starred: 'Starred', noAnswer: 'No mark scheme for this question yet.', none: 'Select at least one question to print.', printHint: 'Choose “Save as PDF” in the print dialog to keep a copy.' },
    uz: { layout: 'Savollar ko‘rinishi', focus: 'Bittadan', sheet: 'Ish varag‘i', show: 'Ko‘rsatish', q: 'Savollar', ms: 'Baholash mezoni', both: 'Savol + mezon', starredOnly: 'Faqat yulduzchali', selectAll: 'Hammasini tanlash', clear: 'Tozalash', selected: n => `${n} ta tanlandi`, print: 'Chop etish yoki PDF', star: 'Yulduzcha', starredOne: 'Belgilangan', starred: 'Yulduzchali', noAnswer: 'Bu savol uchun mezon hali yo‘q.', none: 'Chop etish uchun kamida bitta savol tanlang.', printHint: 'Nusxa saqlash uchun chop etish oynasida “PDF sifatida saqlash”ni tanlang.' },
    ru: { layout: 'Вид вопросов', focus: 'По одному', sheet: 'Рабочий лист', show: 'Показать', q: 'Вопросы', ms: 'Критерии', both: 'Вопрос + критерии', starredOnly: 'Только отмеченные', selectAll: 'Выбрать все', clear: 'Сбросить', selected: n => `Выбрано: ${n}`, print: 'Печать или PDF', star: 'Отметить', starredOne: 'Отмечено', starred: 'Отмеченные', noAnswer: 'Критериев для этого вопроса пока нет.', none: 'Выберите хотя бы один вопрос для печати.', printHint: 'Чтобы сохранить копию, выберите «Сохранить как PDF» в окне печати.' },
};

/** All questions of a unit as a worksheet: questions, mark scheme or both, with a selection to print. */
function QuestionSheet({ questions, entries, subject, topic, copy, sheetCopy }) {
    const [show, setShow] = useState('q');
    const [starredOnly, setStarredOnly] = useState(false);
    const [picked, setPicked] = useState(() => new Set(questions.map(item => item.id)));
    const visible = questions.map((item, index) => ({ item, number: index + 1 })).filter(({ item }) => !starredOnly || entries[item.id]?.starred);
    const chosen = visible.filter(({ item }) => picked.has(item.id));
    const toggle = id => setPicked(current => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
    const showQ = show !== 'ms', showMs = show !== 'q';
    return <section className={styles.sheet} aria-label={sheetCopy.sheet}>
        <div className={styles.sheetControls}>
            <div className={styles.segmented} role="radiogroup" aria-label={sheetCopy.show}>{[['q', sheetCopy.q], ['ms', sheetCopy.ms], ['both', sheetCopy.both]].map(([value, label]) => <button key={value} type="button" role="radio" aria-checked={show === value} onClick={() => setShow(value)}>{label}</button>)}</div>
            <label className={styles.check}><input type="checkbox" checked={starredOnly} onChange={event => setStarredOnly(event.target.checked)} /> {sheetCopy.starredOnly}</label>
            <span className={styles.sheetCount}>{sheetCopy.selected(chosen.length)}</span>
            <button type="button" className={styles.textButton} onClick={() => setPicked(new Set(questions.map(item => item.id)))}>{sheetCopy.selectAll}</button>
            <button type="button" className={styles.textButton} onClick={() => setPicked(new Set())}>{sheetCopy.clear}</button>
            <button type="button" className="btn btn-primary btn-sm" disabled={!chosen.length} onClick={() => window.print()}>{sheetCopy.print}</button>
        </div>
        <p className={styles.answerHint}>{chosen.length ? sheetCopy.printHint : sheetCopy.none}</p>
        <ol className={styles.sheetList}>{visible.map(({ item, number }) => <li key={item.id} className={styles.sheetItem} data-print={picked.has(item.id) || undefined}>
            <label className={styles.sheetPick}><input type="checkbox" checked={picked.has(item.id)} onChange={() => toggle(item.id)} aria-label={`${copy.question} ${number}`} /><span>{copy.question} {number}{entries[item.id]?.starred ? ' ★' : ''}</span></label>
            {showQ && <div className={styles.prompt}>{promptBlocks(item.question)}</div>}
            {showMs && <div className={styles.sheetAnswer}><strong>{sheetCopy.ms}</strong>{isPseudocodeBlock(item.answer) ? <pre className={styles.solutionCode} lang="en">{item.answer}</pre> : <StudyMath text={item.answer || sheetCopy.noAnswer}/>}</div>}
        </li>)}</ol>
        <div className={styles.printOnly} data-print-sheet aria-hidden="true">
            <h1>{[subject, topic].filter(Boolean).join(' · ')}</h1>
            <p>{show === 'q' ? sheetCopy.q : show === 'ms' ? sheetCopy.ms : sheetCopy.both} · FocusED</p>
            <ol>{chosen.map(({ item, number }) => <li key={item.id} value={number}>
                {showQ && <div>{promptBlocks(item.question)}</div>}
                {showQ && !showMs && <div className={styles.printLines} />}
                {showMs && <div className={styles.printAnswer}><strong>{sheetCopy.ms}</strong> {isPseudocodeBlock(item.answer) ? <pre className={styles.solutionCode} lang="en">{item.answer}</pre> : <StudyMath text={item.answer || sheetCopy.noAnswer}/>}</div>}
            </li>)}</ol>
        </div>
    </section>;
}

export default function ExamTypePage() {
    const params = useParams();
    const { prepSubjects, prepUnits, prepMaterials=[], userCourses=[], coursePrepSubjects=[], loading, dataReady, dataErrors=[], refreshData, enrollCourse } = useData();
    const { user } = useAuth();
    const { language } = useLanguage();
    const copy = COPY[language] || COPY.en;
    const entryCopy = ENTRY_COPY[language] || ENTRY_COPY.en;
    const actor = user?.id || 'guest';
    const examTypeKey = EXAM_TYPE_MAP[params.type];
    const [selectedSubjectId, setSelectedSubjectId] = useState(null);
    const [selectedUnitId, setSelectedUnitId] = useState(null);
    const [viewMode, setViewMode] = useState('dashboard');
    // Units without a linked course open their questions as a printable sheet instead of the exam creator.
    const [sheetFirst, setSheetFirst] = useState(false);
    const openSheet = id => { setSelectedUnitId(id); setSheetFirst(true); setViewMode('questions'); };
    const [flashcardIndex, setFlashcardIndex] = useState(0);
    const [flashcardFlipped, setFlashcardFlipped] = useState(false);
    const [unitSearch,setUnitSearch] = useState('');
    const [navigationReady,setNavigationReady] = useState(null);
    const [locationError,setLocationError] = useState('');
    const [locationQuery,setLocationQuery] = useState(null);
    // The static shell stays visible while the isolated observer reads this
    // navigation's query. Never canonicalize a deep link from a guessed query.
    const queryString = locationQuery?.type === params.type ? locationQuery.search : null;
    const locationRequest=useRef(null), appliedRequest=useRef(null), ownLocation=useRef(null);
    const flashcardsSignInHref = '/login?next=' + encodeURIComponent(prepHref(params.type,selectedSubjectId,selectedUnitId,'flashcards'));
    const subjectCourseLinks = coursePrepSubjects.filter(link => link.subjectId === selectedSubjectId);
    const flashcardCourseId = (subjectCourseLinks.find(link => userCourses.some(enrollment => enrollment.courseId === link.courseId)) || subjectCourseLinks[0])?.courseId;
    const enrolledForSubject = Boolean(user && subjectCourseLinks.some(link => userCourses.some(enrollment => enrollment.courseId === link.courseId)));
    const unitContent = usePrepUnit(selectedUnitId, { includeFlashcards: enrolledForSubject });
    const [sampleDeck, setSampleDeck] = useState(null);
    const localTrack = examTypeKey === 'DTM' || examTypeKey === 'Presidential';
    useEffect(() => {
        if (!localTrack || !selectedUnitId) return;
        let current = true;
        import('../../lib/local-prep-flashcards.mjs').then(({ localPrepFlashcards }) => {
            if (current) setSampleDeck({ unitId: selectedUnitId, cards: localPrepFlashcards(selectedUnitId) });
        }).catch(() => {});
        return () => { current = false; };
    }, [localTrack, selectedUnitId]);
    const sampleCards = localTrack && sampleDeck?.unitId === selectedUnitId ? sampleDeck.cards : [];
    const { materials: unitMaterials, questions: unitQuestions, flashcards: enrolledCards } = unitContent;
    const flashcards = enrolledCards.length ? enrolledCards : sampleCards;
    const flashcardsRequireEnrollment = Boolean(user && !enrolledForSubject && !sampleCards.length);
    const flashcardsRequireSignIn = unitContent.flashcardsRequireSignIn && !sampleCards.length;
    const flashcardAccessKey = JSON.stringify([userCourses.map(enrollment => enrollment.courseId).sort(), subjectCourseLinks.map(link => link.courseId).sort()]);
    const previousFlashcardAccess = useRef(null);
    useEffect(() => {
        const previous = previousFlashcardAccess.current;
        if (previous?.actor === actor && previous.unitId === selectedUnitId && previous.key !== flashcardAccessKey && selectedUnitId) unitContent.retry();
        previousFlashcardAccess.current = { actor, unitId: selectedUnitId, key: flashcardAccessKey };
    }, [actor, selectedUnitId, flashcardAccessKey]);
    const enrollmentCopy = ({ en: ['Enroll in this course to unlock its topic flashcards. Your personal cards stay available in Flashcards.', 'View course'], uz: ['Mavzu kartochkalarini ochish uchun ushbu kursga yoziling. Shaxsiy kartochkalaringiz Flashcards bo‘limida qoladi.', 'Kursni ko‘rish'], ru: ['Запишитесь на этот курс, чтобы открыть карточки по темам. Личные карточки доступны в разделе Flashcards.', 'Открыть курс'], ko: ['이 과정에 등록하면 주제별 플래시카드를 사용할 수 있습니다. 개인 카드는 플래시카드에서 이용할 수 있습니다.', '과정 보기'], zh: ['注册本课程即可使用按主题整理的抽认卡。个人卡片仍可在抽认卡页面使用。', '查看课程'] })[language] || ['Enroll in this course to unlock its topic flashcards.', 'View course'];
    useEffect(() => {
        if(queryString===null)return;
        const key=actor+':'+params.type+'?'+queryString;
        if(ownLocation.current===key)return;
        locationRequest.current={actor,type:params.type,search:queryString};appliedRequest.current=null;
        setNavigationReady(null);setSelectedSubjectId(null);setSelectedUnitId(null);setViewMode('dashboard');setUnitSearch('');setLocationError('');
    }, [params.type, actor, queryString]);
    useEffect(() => {
        const request=locationRequest.current;
        if(queryString===null||!request||request.actor!==actor||request.type!==params.type||request===appliedRequest.current||!dataReady||loading||dataErrors.some(row=>['prep_subjects','prep_units'].includes(row.table)))return;
        const result=resolvePrepLocation(params.type,parsePrepLocation(request.search),{subjects:prepSubjects,units:prepUnits});
        appliedRequest.current=request;
        setSelectedSubjectId(result.subjectId);setSelectedUnitId(result.unitId);setViewMode(result.view==='study'?'dashboard':result.view==='practice'?'questions':result.view);setLocationError(result.error||'');setNavigationReady(request);
    },[params.type,actor,queryString,prepSubjects,prepUnits,dataReady,loading,dataErrors]);
    useEffect(() => {
        if(queryString===null||!navigationReady||navigationReady!==appliedRequest.current||loading||!dataReady||locationRequest.current?.actor!==actor||locationRequest.current?.type!==params.type)return;
        const view=viewMode==='dashboard'?'study':viewMode==='questions'?'practice':viewMode;
        const href=prepHref(params.type,selectedSubjectId,selectedUnitId,view);
        const search=href.includes('?')?href.slice(href.indexOf('?')+1):'';
        ownLocation.current=actor+':'+params.type+'?'+search;
        if(window.location.pathname+window.location.search!==href)window.history.replaceState(null,'',href);
    },[params.type,actor,queryString,selectedSubjectId,selectedUnitId,viewMode,navigationReady,dataReady,loading]);
    useEffect(() => { setFlashcardIndex(0); setFlashcardFlipped(false); }, [selectedUnitId, actor, flashcards.length]);
    const subjects = prepSubjects.filter(subject => subject.examType === examTypeKey);
    const materialsAvailable = dataReady && !loading && !dataErrors.some(row => row.table === 'prep_materials');
    const { withMaterials, withoutMaterials } = groupPreparationSubjects(subjects, prepUnits, prepMaterials, materialsAvailable);
    const availableSubjects = [...withMaterials, ...withoutMaterials];
    const outlineCopy = OUTLINE_COPY[language] || OUTLINE_COPY.en;
    const units = selectedSubjectId ? prepUnits.filter(unit => unit.subjectId === selectedSubjectId).sort((a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true })) : [];
    const subject = subjects.find(item => item.id === selectedSubjectId);
    // Guests cannot read course links, so a guest always sees the preview and is asked to sign in.
    const accessFor = index => subjectAccess({ user, enrolled: enrolledForSubject, hasCourse: !user || subjectCourseLinks.length > 0, unitIndex: index });
    const access = accessFor(units.findIndex(item => item.id === selectedUnitId));
    const { materials, questions, hiddenMaterials, hiddenQuestions } = previewUnit(access, { materials: unitMaterials, questions: unitQuestions });
    const previewLabel = ({ en: 'Preview', uz: 'Namuna', ru: 'Превью', ko: '미리 보기', zh: '预览' })[language] || 'Preview';
    const cambridgeLevel = examTypeKey === 'IGCSE' ? 'igcse' : 'advanced';
    const cambridgeCode = { sub_alevel_chem: '9701', sub_alevel_phys: '9702' }[selectedSubjectId];
    const topicalHref = '/exam-prep/past-papers?level=' + cambridgeLevel + (cambridgeCode ? '&code=' + cambridgeCode : '');
    const unit = units.find(item => item.id === selectedUnitId);
    const worksheetHref = unit && access.full ? studyAssessmentHref(params.type, selectedSubjectId, selectedUnitId, viewMode === 'questions' ? 'practice' : viewMode === 'dashboard' ? 'study' : viewMode) : null;
    const filteredUnits = units.filter(item=>item.name.toLocaleLowerCase().includes(unitSearch.trim().toLocaleLowerCase()));
    const paperCount = papersForScope(officialPaperCatalog,{examType:examTypeKey,subjectId:selectedSubjectId,unitId:selectedUnitId}).length;
    const card = flashcards[Math.min(flashcardIndex, Math.max(0, flashcards.length - 1))];
    const backToUnits = () => { setSelectedUnitId(null); setViewMode('dashboard'); };
    const blueprint = selectedSubjectId ? blueprintFor(selectedSubjectId, units.length) : null;
    const maxShare = blueprint?.share ? Math.max(...blueprint.share) : 1;
    const openUnit = (item, mode) => { if (!item) return; setSelectedUnitId(item.id); setViewMode(mode); };
    // Catalog data may arrive before the isolated query observer hydrates. Keep
    // selection inert until that initial destination is applied, otherwise an
    // early click can be overwritten by the observer's pending restoration.
    const navigationPending = queryString === null || !navigationReady || navigationReady !== appliedRequest.current || navigationReady.actor !== actor || navigationReady.type !== params.type;
    const catalogLoading = loading || !dataReady;
    const catalogError = !catalogLoading && dataErrors.some(row => ['prep_subjects','prep_units'].includes(row.table));
    const subjectCard = item => <button type="button" key={item.id} disabled={navigationPending} className={styles.subjectCard} onClick={() => {setSelectedSubjectId(item.id);setUnitSearch('');}}><ProductIcon name={examTypeKey==='IELTS'?'headphones':'book'} size={25}/><span className={styles.eyebrow}>{copy.subject}</span><h2>{item.name}</h2><span>{prepUnits.filter(value => value.subjectId === item.id).length} {copy.units.toLowerCase()} <b aria-hidden="true">→</b></span></button>;
    if (!examTypeKey) return <div className={styles.page}><h1>{copy.notFound}</h1><Link href="/exam-prep" className="btn btn-primary">← {copy.backPrep}</Link></div>;

    return <div className={`${styles.page} page-enter`}>
        <PrepLocationSync onChange={setLocationQuery} />
        <nav className={styles.breadcrumbs} aria-label={copy.prep}>
            <Link href="/exam-prep">{copy.backPrep}</Link><span aria-hidden="true">/</span>
            {selectedSubjectId ? <button type="button" onClick={() => { setSelectedSubjectId(null); backToUnits(); }}>{examTypeKey}</button> : <span aria-current="page">{examTypeKey}</span>}
            {subject && <><span aria-hidden="true">/</span>{selectedUnitId ? <button type="button" onClick={backToUnits}>{subject.name}</button> : <span aria-current="page">{subject.name}</span>}</>}
            {unit && <><span aria-hidden="true">/</span><span aria-current="page">{unit.name}</span></>}
        </nav>
        {["A-level", "IGCSE"].includes(examTypeKey) && <p><Link className="btn btn-outline" href={topicalHref}>{({en: "Cambridge topical questions", uz: "Cambridge mavzuli savollari", ru: "Задания Cambridge по темам"})[language] || "Cambridge topical questions"}</Link></p>}
        <header className={styles.header}><div><span className={styles.eyebrow}>{examTypeKey} · {copy.prep}</span><h1>{unit?.name || subject?.name || copy.chooseSubject}</h1><p>{selectedUnitId ? viewMode === 'dashboard' ? (STUDY_COPY[language] || STUDY_COPY.en).sequence : viewMode === 'flashcards' ? entryCopy.cardsIntro : viewMode === 'papers' ? copy.papers : copy.practiceIntro : copy.subjectIntro}</p>{language !== 'en' && <small>{copy.englishContent}</small>}</div></header>
        {params.type === 'a-level' && (!selectedSubjectId || ['sub_alevel_phys', 'focused-international-v1-subject-cambridge-9618-information-representation'].includes(selectedSubjectId)) && <div className={styles.practiceLinks} lang="en">
            {(!selectedSubjectId || selectedSubjectId === 'sub_alevel_phys') && <Link className="btn btn-outline" href="/mock-exams/physics-9702">Practice Cambridge Physics 9702 →</Link>}
            {(!selectedSubjectId || selectedSubjectId === 'focused-international-v1-subject-cambridge-9618-information-representation') && <Link className="btn btn-outline" href="/mock-exams/cs-9618">Practice Cambridge Computer Science 9618 →</Link>}
        </div>}
        {locationError && <p className={styles.error} role="status">{copy.locationUnavailable}</p>}
        {['sat','ielts'].includes(params.type) && <PreparationPracticeTools key={`${params.type}:${actor}`} examType={params.type} actor={actor} language={language} autoOpenListening={viewMode === 'questions' && selectedUnitId === 'focused-international-v1-unit-ielts-academic-listening-listening-evidence'}/>}
        {(catalogLoading || catalogError) && <div className={styles.subjectGrid}>
            {catalogLoading && <div className={styles.catalogLoading} role="status"><span className="spinner"/><p>{copy.loading}</p></div>}
            {catalogError && <div className={styles.error} role="alert"><p>{CATALOG_ERROR_COPY[language] || CATALOG_ERROR_COPY.en}</p><button type="button" className="btn btn-outline" onClick={() => refreshData?.()}>{CATALOG_RETRY_COPY[language] || CATALOG_RETRY_COPY.en}</button></div>}
        </div>}
        {!selectedSubjectId && !catalogLoading && !catalogError && <div className={styles.subjectGrid}>
            {!availableSubjects.length && <p className={styles.empty}>{copy.noSubjects}</p>}
            {withMaterials.map(subjectCard)}
        </div>}
        {!selectedSubjectId && !catalogLoading && !catalogError && withoutMaterials.length > 0 && <details className={styles.outlineSection}>
            <summary>{outlineCopy.heading} ({withoutMaterials.length})</summary>
            <p>{outlineCopy.note}</p>
            <div className={styles.subjectGrid}>{withoutMaterials.map(subjectCard)}</div>
        </details>}
        <div hidden={catalogLoading || catalogError}>
        {selectedSubjectId && !selectedUnitId && <section aria-label={copy.chooseUnit}>
            {withoutMaterials.some(item => item.id === selectedSubjectId) && <p role="status">{outlineCopy.noLessons}</p>}
            <ExamBlueprint blueprint={blueprint} units={units} language={language} reviewed={BLUEPRINTS_REVIEWED} onOpen={openUnit}/>
            <div className={styles.sectionHeading}><h2>{copy.chooseUnit}</h2><button type="button" className={styles.textButton} onClick={() => setSelectedSubjectId(null)}>← {copy.backSubjects}</button></div>
            {units.length>3 && <label className={styles.topicSearch}>{copy.topicSearch}<input type="search" value={unitSearch} onChange={event=>setUnitSearch(event.target.value)} placeholder={copy.topicSearch}/></label>}
            <div className={styles.unitList}>{!units.length && <p className={styles.empty}>{copy.noUnits}</p>}{units.length>0&&!filteredUnits.length&&<p className={styles.empty}>{copy.noTopics}</p>}{filteredUnits.map(item => {
                const worksheet = accessFor(units.indexOf(item)).full ? studyAssessmentHref(params.type, selectedSubjectId, item.id, 'study') : null;
                return <article key={item.id} className={styles.unitRow}>
                    <span className={styles.unitNumber} aria-hidden="true">{units.indexOf(item) + 1}</span>
                    <div className={styles.unitTopic}>{!/^\d/.test(item.name) && <small>{copy.unit} {units.indexOf(item) + 1}</small>}{!accessFor(units.indexOf(item)).full && <small className={styles.previewTag}>{previewLabel}</small>}{blueprint?.weights && <UnitWeight weight={blueprint.weights[units.indexOf(item)]} share={blueprint.share[units.indexOf(item)]} max={maxShare} language={language}/>}<h3><button type="button" aria-label={`${copy.study}: ${item.name}`} onClick={() => { setSelectedUnitId(item.id); setViewMode('dashboard'); }}><strong>{item.name}</strong><span>{copy.study} <span aria-hidden="true">→</span></span></button></h3>
                        <div className={styles.topicActions}><button type="button" aria-label={`${copy.practice}: ${item.name}`} onClick={() => { setSelectedUnitId(item.id); setSheetFirst(false); setViewMode('questions'); }}><ProductIcon name="edit" size={16}/>{copy.practice}</button>{worksheet ? <Link href={worksheet} aria-label={`${entryCopy.worksheet}: ${item.name}`}><ProductIcon name="document" size={16}/>{entryCopy.worksheet}</Link> : <button type="button" aria-label={`${entryCopy.worksheet}: ${item.name}`} onClick={() => openSheet(item.id)}><ProductIcon name="document" size={16}/>{entryCopy.worksheet}</button>}</div>
                    </div>
                </article>;
            })}</div>
            {paperCount>0 && <details className={styles.papersPreview}><summary><ProductIcon name="document" size={18}/> {copy.papers} · {paperCount}</summary><OfficialPapersPanel examType={examTypeKey} subjectId={selectedSubjectId} language={language}/></details>}
        </section>}
        {selectedUnitId && <>
            {units.length > 1 && <label className={styles.unitSwitcher}>{copy.switchUnit}<select value={selectedUnitId} onChange={event => { const next = units.find(item => item.id === event.target.value); if (next) { setSelectedUnitId(next.id); setViewMode('dashboard'); setLocationError(''); } }}>{units.map((item,index) => <option key={item.id} value={item.id}>{/^\d/.test(item.name) ? item.name : `${index + 1}. ${item.name}`}</option>)}</select></label>}
            <div className={styles.unitToolbar}><div className={styles.studyActions}><button type="button" className={styles.textButton} onClick={backToUnits}>← {copy.backUnits}</button>{worksheetHref ? <Link className={styles.worksheetLink} href={worksheetHref}><ProductIcon name="document" size={16}/>{entryCopy.worksheet}</Link> : unit && access.full && questions.length > 0 && <button type="button" className={styles.worksheetLink} onClick={() => openSheet(selectedUnitId)}><ProductIcon name="document" size={16}/>{entryCopy.worksheet}</button>}</div><div className={styles.modeTabs} role="group" aria-label={copy.unitOverview}>{[['dashboard', copy.study], ['questions', copy.practice], ['flashcards', copy.cards], ...(paperCount>0?[['papers',copy.papers]]:[])].map(([mode, label]) => <button type="button" key={mode} disabled={mode!=='papers'&&unitContent.loading} aria-pressed={viewMode === mode} onClick={() => setViewMode(mode)}>{label}</button>)}</div></div>
            {viewMode==='papers' && <OfficialPapersPanel examType={examTypeKey} subjectId={selectedSubjectId} unitId={selectedUnitId} language={language}/>}
            {!access.full && !unitContent.loading && <SubjectAccessNotice access={access} language={language} subjectName={subject?.name} courseId={flashcardCourseId} enroll={enrollCourse} hiddenMaterials={hiddenMaterials} hiddenQuestions={hiddenQuestions} signInHref={'/login?next=' + encodeURIComponent(prepHref(params.type,selectedSubjectId,selectedUnitId,'study'))} />}
            <div hidden={viewMode==='papers'}>{unitContent.loading ? <div className={styles.empty} role="status">{copy.loadingUnit}</div> : unitContent.error ? <div className={styles.error} role="alert"><h2>{copy.errorTitle}</h2><p>{unitContent.error}</p><button type="button" className="btn btn-outline" onClick={unitContent.retry}>{copy.retry}</button></div> : <>
                <div hidden={viewMode !== 'dashboard'}><StudyMaterials key={`${actor}:${selectedUnitId}`} materials={materials} questions={questions} flashcards={flashcards} flashcardsRequireSignIn={flashcardsRequireSignIn} flashcardsSignInHref={flashcardsSignInHref} actor={actor} unitId={selectedUnitId} copy={copy} language={language} active={viewMode === 'dashboard'} onPractice={() => setViewMode('questions')} onCards={() => setViewMode('flashcards')}/></div>
                <div hidden={viewMode !== 'questions'}>{questions.length > 0 && access.full && <p><Link className="btn btn-outline" href={'/mock-exams/topic?unit=' + encodeURIComponent(selectedUnitId)}>{({ en: 'Timed topic practice', uz: 'Vaqtli mavzu mashqi', ru: 'Практика темы на время', ko: '시간제 주제 연습', zh: '限时主题练习' }[language] || 'Timed topic practice')}</Link></p>}<PracticeQuestions key={`${actor}:${selectedUnitId}:${sheetFirst}`} initialLayout={sheetFirst ? 'sheet' : 'focus'} exam={examTypeKey} subject={subject?.name} topic={unit?.name} questions={questions} unitId={selectedUnitId} actor={actor} copy={copy} language={language} active={viewMode === 'questions'} onStudy={() => setViewMode('dashboard')} /></div>
                {viewMode === 'flashcards' && (flashcardsRequireSignIn ? <section className={styles.empty} aria-label={copy.cards}><h2>{copy.cards}</h2><p>{copy.cardsSignInHint}</p><Link className="btn btn-primary" href={flashcardsSignInHref}>{copy.cardsSignInAction}</Link></section> : flashcardsRequireEnrollment ? <section className={styles.empty} aria-label={copy.cards}><h2>{copy.cards}</h2><p>{enrollmentCopy[0]}</p><Link className="btn btn-primary" href={flashcardCourseId ? '/courses?course=' + encodeURIComponent(flashcardCourseId) : '/courses'}>{enrollmentCopy[1]}</Link></section> : !card ? <p className={styles.empty}>{copy.noCards}</p> : <section className={styles.flashcardWorkspace} aria-label={copy.cards}>
                    <div className={styles.questionMeta}><span>{copy.cards}</span><span>{flashcardIndex + 1} {copy.of} {flashcards.length}</span></div><button type="button" className={styles.flashcard} aria-label={copy.flip} onClick={() => setFlashcardFlipped(value => !value)}><small>{flashcardFlipped ? copy.back : copy.front}</small><span>{flashcardFlipped ? card.back : card.front}</span><small>{copy.flipHint}</small></button><div className={styles.questionFooter}><button type="button" className="btn btn-outline" disabled={flashcardIndex === 0} onClick={() => { setFlashcardIndex(index => index - 1); setFlashcardFlipped(false); }}>← {copy.previousCard}</button><button type="button" className="btn btn-primary" disabled={flashcardIndex >= flashcards.length - 1} onClick={() => { setFlashcardIndex(index => index + 1); setFlashcardFlipped(false); }}>{copy.nextCard} →</button></div>
                </section>)}
            </>}</div>
        </>}
        </div>
    </div>;
}



