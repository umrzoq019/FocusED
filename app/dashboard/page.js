'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import NextPracticeCard from '../components/NextPracticeCard';
import TodayPlan from '../components/TodayPlan';
import { readGoal } from '../lib/study-goal.mjs';
import DailyQuestion from '../components/DailyQuestion';
import AdaptiveSummaryCard from '../components/AdaptiveSummaryCard';
import { useLanguage } from '../contexts/LanguageContext';
import { canAccess } from '../lib/features';
import { DASHBOARD_COPY } from '../lib/dashboard-copy.mjs';
import { courseHref, dashboardAssignments, dashboardCourses } from '../lib/learning-navigation.mjs';
import styles from './dashboard.module.css';

function Progress({ value, label }) {
    return <div className={styles.progress} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{ width: value + '%' }} /></div>;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { language } = useLanguage();
    const copy = DASHBOARD_COPY[language] || DASHBOARD_COPY.en;
    const { getMyClasses, studySessions, courses, userCourses, systemSettings, rolePermissions, loading, dataReady } = useData();
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(timer); }, []);
    // null while unknown, so nothing flashes away on load.
    const [hasGoal, setHasGoal] = useState(null);
    useEffect(() => {
        if (!user?.id || typeof window === 'undefined') return;
        const check = () => { try { setHasGoal(Boolean(readGoal(window.localStorage, user.id))); } catch { setHasGoal(null); } };
        check();
        window.addEventListener('focused:goal-saved', check);
        return () => window.removeEventListener('focused:goal-saved', check);
    }, [user?.id]);
    if (!user) return null;
    const text = (key, values = {}) => Object.entries(values).reduce((value, [name, replacement]) => value.replaceAll('{' + name + '}', replacement), copy[key]);
    const allowed = path => canAccess(user, rolePermissions, path);
    const ready = dataReady && !loading;
    const teaching = ['teacher', 'admin'].includes(user.role), parent = user.role === 'parent';
    const classes = getMyClasses();
    const enrollments = dashboardCourses(courses, userCourses, user.id);
    const primaryCourse = enrollments[0];
    const assignments = dashboardAssignments(classes, user.id, now);
    const announcement = systemSettings.find(row => row.key === 'announcement')?.value;
    const greeting = systemSettings.find(row => row.key === 'welcome_message')?.value;
    const minutes = studySessions.filter(row => row.userId === user.id).reduce((sum, row) => sum + Math.max(0, Number(row.minutes) || 0), 0);
    const questions = studySessions.filter(row => row.userId === user.id).reduce((sum, row) => sum + Math.max(0, Number(row.questionsCount) || 0), 0);
    const date = value => new Date(value).toLocaleString({ uz: 'uz-UZ', ru: 'ru-RU', ko: 'ko-KR', zh: 'zh-CN', en: 'en-GB' }[language], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', ...(new Date(value).getFullYear() !== new Date(now).getFullYear() ? { year: 'numeric' } : {}) });
    const primaryPath = user.role === 'admin' ? '/admin' : parent ? '/parent' : teaching ? '/classes' : primaryCourse ? courseHref(primaryCourse.courseId) : '/courses?tab=catalog';
    const primaryLabel = user.role === 'admin' ? copy.admin : parent ? copy.parentPortal : teaching ? copy.manageClasses : primaryCourse ? copy.resume : copy.catalog;
    const tools = [
        ['/exam-prep', '01', copy.prep, copy.prepDetail],
        ['/exam-creator', '02', copy.papers, copy.papersDetail],
        ['/study-plans', '03', copy.planning, copy.planningDetail],
    ].filter(([href]) => allowed(href));
    const coursePanel = <section className={styles.panel} aria-labelledby="dashboard-courses-title">
        <div className={styles.sectionHead}><h2 id="dashboard-courses-title">{copy.courses}</h2>{allowed('/courses') && <Link href="/courses">{copy.allCourses} <span aria-hidden="true">↗</span></Link>}</div>
        {!ready ? <p className={styles.placeholder} role="status">{copy.loading}</p> : !allowed('/courses') ? <p className={styles.placeholder}>{copy.coursesUnavailable}</p> : primaryCourse ? <>
            <div className={styles.featuredCourse}>
                <p className={styles.kicker}>{primaryCourse.progress >= 100 ? copy.review : copy.resume}</p>
                <h3>{primaryCourse.course.title}</h3>
                <p className={styles.detail}>{primaryCourse.progress >= 100 ? copy.noLessons : copy.nextLesson}</p>
                <div className={styles.progressLabel}><span>{text('percent', { value: primaryCourse.progress })}</span><span>{copy.lessonsComplete}: {primaryCourse.completedLectures?.length || 0}</span></div>
                <Progress value={primaryCourse.progress} label={primaryCourse.course.title} />
                <Link className="btn btn-primary" href={courseHref(primaryCourse.courseId)} data-testid="dashboard-resume">{primaryCourse.progress >= 100 ? copy.review : copy.resume} <span aria-hidden="true">→</span></Link>
            </div>
            {enrollments.slice(1, 4).map(row => <Link key={row.courseId} href={courseHref(row.courseId)} className={styles.courseRow}><div><strong>{row.course.title}</strong><span>{text('percent', { value: row.progress })}</span></div><span aria-hidden="true">→</span></Link>)}
        </> : <div className={styles.firstStep}><span className={styles.pathIcon} aria-hidden="true">01</span><h3>{copy.noCoursesTitle}</h3><p className={styles.detail}>{copy.noCoursesDetail}</p><Link className="btn btn-primary" href="/courses?tab=catalog">{copy.catalog} <span aria-hidden="true">→</span></Link></div>}
    </section>;
    const classroomPanel = <section className={styles.panel} aria-labelledby="dashboard-classrooms-title">
        <div className={styles.sectionHead}><h2 id="dashboard-classrooms-title">{copy.classroom}</h2>{allowed('/classes') && <Link href="/classes">{copy.openClasses} <span aria-hidden="true">↗</span></Link>}</div>
        {!ready ? <p className={styles.placeholder} role="status">{copy.loading}</p> : classes.length ? classes.slice(0, 4).map(cls => <Link className={styles.courseRow} key={cls.id} href={'/classroom/' + encodeURIComponent(cls.id)}><div><strong>{cls.name}</strong><span>{text('students', { count: cls.students.length })} · {text('assignmentCount', { count: cls.summatives.length })}</span></div><span aria-hidden="true">→</span></Link>) : <p className={styles.placeholder}>{copy.emptyTeaching}</p>}
        {ready && allowed('/classes') && <Link className="btn btn-primary" href="/classes">{copy.manageClasses} <span aria-hidden="true">→</span></Link>}
    </section>;
    return <div className={styles.page}>
        <header className={styles.header}>
            <div><p className={styles.kicker}>FocusED · {parent ? copy.familyWorkspace : teaching ? copy.teachingWorkspace : copy.learningWorkspace}</p><h1>{text('welcome', { name: user.firstName || user.username })}</h1><p>{greeting || (parent ? copy.familyIntro : teaching ? copy.teachingIntro : copy.intro)}</p></div>
            {ready && allowed(primaryPath) && (teaching || parent || primaryCourse) && <Link className="btn btn-outline" href={primaryPath}>{primaryLabel} <span aria-hidden="true">→</span></Link>}
        </header>
        {announcement && <div className={styles.announcement} role="status">{announcement}</div>}
        {!parent && !teaching && <TodayPlan />}
        {/* Until a new student picks an exam, keep the page to that one choice. */}
        {!parent && !teaching && hasGoal !== false && <NextPracticeCard />}
        {!parent && !teaching && hasGoal !== false && <DailyQuestion />}
        {!parent && !teaching && <AdaptiveSummaryCard userId={user.id} />}
        <div className={styles.priorityGrid}>
            {parent ? <section className={`${styles.panel} ${styles.firstStep}`}><p className={styles.kicker}>{copy.familyWorkspace}</p><h2>{copy.parentTitle}</h2><p className={styles.detail}>{copy.parentDetail}</p><Link className="btn btn-primary" href="/parent">{copy.parentPortal} <span aria-hidden="true">→</span></Link></section> : teaching ? allowed('/classes') && classroomPanel : coursePanel}
            {parent ? <section className={styles.panel}><p className={styles.kicker}>{copy.notices}</p><h2>{copy.community}</h2><p className={styles.detail}>{copy.communityDetail}</p><div className={styles.actionLinks}><Link href="/notices">{copy.notices} →</Link>{allowed('/community') && <Link href="/community">{copy.groups} →</Link>}</div></section> : teaching ? coursePanel : <section className={styles.panel} aria-labelledby="dashboard-assignments-title">
                <div className={styles.sectionHead}><h2 id="dashboard-assignments-title">{copy.assignments}</h2>{allowed('/classes') && <Link href="/classes">{copy.classroom} ↗</Link>}</div>
                {!ready ? <p className={styles.placeholder} role="status">{copy.loading}</p> : allowed('/classes') ? <>
                    {assignments.ready.slice(0, 4).map(item => <Link className={styles.assignmentRow} key={item.id} href={'/classroom/' + encodeURIComponent(item.classId) + '/summative/' + encodeURIComponent(item.id)}><div><strong>{item.name}</strong><span>{item.className}</span>{item.availableUntil && <small>{text('due', { date: date(item.availableUntil) })}</small>}</div><span aria-hidden="true">→</span></Link>)}
                    {!assignments.ready.length && <p className={styles.placeholder}>{copy.noAssignments}{!classes.length && <span>{copy.noClasses}</span>}</p>}
                    {!!assignments.upcoming.length && <div className={styles.upcoming}><h3>{copy.upcoming}</h3>{assignments.upcoming.slice(0, 2).map(item => <div key={item.id}><strong>{item.name}</strong><span>{text('opens', { date: date(item.availableFrom) })} · {item.className}</span></div>)}</div>}
                </> : <p className={styles.placeholder}>{copy.noAssignments}</p>}
            </section>}
        </div>
        <div className={styles.connections}>
            {!parent && allowed('/university') && <section className={`${styles.panel} ${styles.admissions}`} aria-labelledby="dashboard-admission-title"><p className={styles.kicker}>{copy.university}</p><h2 id="dashboard-admission-title">{copy.roadmap}</h2><p className={styles.detail}>{copy.universityDetail}</p><div className={styles.actionLinks}><Link href="/university?tab=roadmap">{copy.roadmap} →</Link><Link href="/university?tab=workspace">{copy.application} →</Link><Link href="/university">{copy.explore} →</Link></div></section>}
            {!parent && <section className={styles.panel}><p className={styles.kicker}>{copy.community}</p><h2>{copy.groups}</h2><p className={styles.detail}>{copy.communityDetail}</p><div className={styles.actionLinks}>{allowed('/community') && <Link href="/community">{copy.groups} →</Link>}<Link href="/notices">{copy.notices} →</Link>{allowed('/messages') && <Link href="/messages">{copy.messages} →</Link>}</div></section>}
            <section className={`${styles.panel} ${styles.help}`}><h2>{copy.help}</h2><p className={styles.detail}>{copy.helpDetail}</p><Link href="/contact">{copy.contact} <span aria-hidden="true">→</span></Link></section>
        </div>
        {!parent && <>
            {(!ready || minutes || questions || enrollments.length || classes.length) ? <div className={styles.summary} aria-label={copy.learningWorkspace}>{[
                [copy.studyTime, minutes >= 60 ? (minutes / 60).toFixed(1) + ' ' + copy.hourUnit : minutes + ' ' + copy.minuteUnit],
                [copy.questions, questions], [copy.courseCount, enrollments.length], [copy.classCount, classes.length],
            ].map(([label, value]) => <div key={label}><strong>{ready ? value : '…'}</strong><span>{label}</span></div>)}<Link href="/study-archive">{copy.archive} ↗</Link></div> : null}
            {!!tools.length && <section aria-labelledby="dashboard-tools-title"><h2 className={styles.toolsTitle} id="dashboard-tools-title">{copy.tools}</h2><div className={styles.tools}>{tools.map(([href, number, title, description]) => <Link className={styles.tool} href={href} key={href}><span className={styles.pathIcon} aria-hidden="true">{number}</span><div><h3>{title}</h3><p>{description}</p></div><span className={styles.toolArrow} aria-hidden="true">↗</span></Link>)}</div></section>}
        </>}
    </div>;
}
