'use client';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useCourseLesson } from '../lib/use-course-lesson';
import LessonReader from '../components/LessonReader';
import CourseOutline from '../components/CourseOutline';
import { ProductIcon } from '../components/AppIcons';
import { coursePrepHref, courseStudyProgress } from '../lib/prep-navigation.mjs';
import { courseHref, courseLocation, indexCourseLessons, nextIncompleteLesson, resolveCourseLocation } from '../lib/learning-navigation.mjs';
import { courseWorkspaceFocus, focusCourses, focusHasCourses } from '../lib/workspace-focus.mjs';
import { useWorkspaceFocus } from '../lib/use-workspace-focus';
import WorkspaceFocusSelect from '../components/WorkspaceFocusSelect';
import { courseContentSubjects, courseSubjectHref } from '../lib/course-content-links.mjs';
import { courseOutlineSource, prepLessonPracticeHref } from '../lib/course-prep-outline.mjs';
import { subjectAccess, PREVIEW_LESSONS } from '../lib/subject-access.mjs';
import SubjectAccessNotice from '../exam-prep/[type]/SubjectAccessNotice';
import styles from '../components/workspace.module.css';

const CourseContentManager = dynamic(() => import('../components/CourseContentManager'), { loading: () => <p role="status">Loading course management…</p> });

function videoSource(value) {
    try {
        const url = new URL(value);
        if (url.hostname === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/'+url.pathname.slice(1);
        if (['youtube.com','www.youtube.com','www.youtube-nocookie.com'].includes(url.hostname)) {
            const id = url.searchParams.get('v') || url.pathname.split('/').pop();
            return 'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id);
        }
        if (url.hostname === 'vimeo.com') return 'https://player.vimeo.com/video/'+url.pathname.split('/').pop();
        return url.protocol === 'https:' ? url.href : null;
    } catch { return null; }
}

function CoursesWorkspace() {
    const { language } = useLanguage();
    const toolsCopy = ({en:{practice:'Practice this topic',preview:'Preview course',available:'Available course'},uz:{practice:'Ushbu mavzuni mashq qilish',preview:'Kursni koʻrish',available:'Mavjud kurs'},ru:{practice:'Практика по этой теме',preview:'Предпросмотр курса',available:'Доступный курс'},ko:{practice:'이 주제 연습하기',preview:'강좌 미리 보기',available:'수강 가능한 강좌'},zh:{practice:'练习本主题',preview:'预览课程',available:'可选课程'}})[language] || {practice:'Practice this topic',preview:'Preview course',available:'Available course'};
    const searchParams = useSearchParams();
    const queryString = searchParams.toString();
    const { user } = useAuth();
    const { courses, prepSubjects, prepUnits, prepMaterials, coursePrepSubjects, courseSubtopics: legacySubtopics, courseLectures: legacyLectures, userCourses, enrollCourse, dropCourse, updateCourseProgress, loading, dataReady, dataErrors, refreshAll } = useData();
    // One catalogue: courses linked to a preparation subject show that subject's units and lessons.
    const source = useMemo(() => courseOutlineSource({ courses, coursePrepSubjects, prepSubjects, prepUnits, prepMaterials, courseSubtopics: legacySubtopics, courseLectures: legacyLectures }), [courses, coursePrepSubjects, prepSubjects, prepUnits, prepMaterials, legacySubtopics, legacyLectures]);
    const { subtopics: courseSubtopics, lectures: courseLectures, prepLessons } = source;
    const outlines = useMemo(() => indexCourseLessons(courseSubtopics, courseLectures), [courseSubtopics, courseLectures]);
    const { focus, ready: focusReady, selectFocus } = useWorkspaceFocus(user?.id);
    const scopedCourses = focusReady ? focusCourses(focus.id, courses, prepSubjects || [], coursePrepSubjects || []) : [];
    const [tab,setTab] = useState('enrolled'), [search,setSearch] = useState('');
    const [courseId,setCourseId] = useState(null), [lectureId,setLectureId] = useState(null);
    const [busy,setBusy] = useState(false), [message,setMessage] = useState(null);
    const [outlineOpen,setOutlineOpen] = useState(true);
    const [locationRequest,setLocationRequest] = useState(null);
    const appliedLocation = useRef(null), readerHeading = useRef(null), pendingReaderFocus = useRef(null);
    const activeActor = useRef(user?.id), mutationVersion = useRef(0);
    activeActor.current = user?.id;
    useEffect(() => { if (window.matchMedia('(max-width: 1050px)').matches) setOutlineOpen(false); }, []);
    useEffect(() => () => { mutationVersion.current += 1; }, []);
    useEffect(() => {
        mutationVersion.current += 1; setBusy(false);
        setCourseId(null); setLectureId(null); setMessage(null); appliedLocation.current = null; pendingReaderFocus.current = null;
    }, [user?.id]);
    useEffect(() => { appliedLocation.current = null; setLocationRequest({ actor: user?.id, request: courseLocation(queryString) }); }, [user?.id, queryString]);
    useEffect(() => {
        if (!user || !focusReady || !dataReady || loading || !locationRequest || locationRequest.actor !== user.id || appliedLocation.current === locationRequest) return;
        if (dataErrors.some(row => ['courses','course_subtopics','course_lectures','user_courses','prep_subjects','prep_units','prep_materials','course_prep_subjects'].includes(row.table))) return;
        const result = resolveCourseLocation(locationRequest.request, { courses, subtopics: courseSubtopics, lectures: courseLectures, enrollments: userCourses.filter(row => row.userId === user.id) });
        appliedLocation.current = locationRequest;
        if (result.courseId && !focusCourses(focus.id, courses, prepSubjects || [], coursePrepSubjects || []).some(row => row.id === result.courseId)) {
            selectFocus(courseWorkspaceFocus(result.courseId, prepSubjects, coursePrepSubjects, focus.id).id);
        }
        setCourseId(result.courseId); setLectureId(result.lectureId); setTab(result.catalog ? 'catalog' : 'enrolled');
        setMessage(result.error ? { error: true, text: result.error === 'lesson' ? 'This lesson is not part of the selected course. Choose a lesson from its curriculum.' : 'This course is unavailable. Choose another course from the catalog.' } : null);
    }, [user?.id, focusReady, focus.id, selectFocus, dataReady, loading, locationRequest, courses, prepSubjects, coursePrepSubjects, courseSubtopics, courseLectures, userCourses, dataErrors]);
    const lessonBody = useCourseLesson(lectureId, prepLessons.has(lectureId));
    useEffect(() => {
        if (pendingReaderFocus.current !== lectureId || !lectureId || lessonBody.loading || lessonBody.error || !lessonBody.content) return;
        pendingReaderFocus.current = null;
        const frame = requestAnimationFrame(() => { readerHeading.current?.focus({ preventScroll: true }); readerHeading.current?.scrollIntoView({ block: 'start', behavior: 'auto' }); });
        return () => cancelAnimationFrame(frame);
    }, [lectureId, lessonBody.loading, lessonBody.error, lessonBody.content]);
    if (!user) return null;
    const enrollments = userCourses.filter(row => row.userId === user.id && scopedCourses.some(course => course.id === row.courseId));
    const enrolled = new Set(enrollments.map(row => row.courseId));
    const course = scopedCourses.find(row => row.id === courseId);
    const enrollment = enrollments.find(row => row.courseId === courseId);
    const { units, lessons } = outlines.get(courseId) || { units: [], lessons: [] };
    const lecture = lessons.find(row => row.id === lectureId);
    const completed = new Set(enrollment?.completedLectures || []);
    const displayedProgress = courseStudyProgress(enrollment, lessons);
    const prepLesson = lecture ? prepLessons.get(lecture.id) : null;
    const practiceHref = lecture ? (prepLesson ? prepLessonPracticeHref(prepLesson) : coursePrepHref(courseId,lecture.subtopicId)) : null;
    // Same rule as exam preparation: the first unit is open, later units show their first lesson until the course is added.
    const lessonAccess = prepLesson ? subjectAccess({ user, enrolled: Boolean(enrollment), unitIndex: prepLesson.unitIndex }) : { full: true };
    const lessonLocked = Boolean(prepLesson) && !lessonAccess.full && prepLesson.lessonIndex >= PREVIEW_LESSONS;
    const connectedSubjects = courseContentSubjects(courseId, prepSubjects, coursePrepSubjects);
    const courseLoadError = dataErrors.some(row => ['courses','course_subtopics','course_lectures','user_courses','course_prep_subjects','prep_subjects','prep_units','prep_materials'].includes(row.table));
    const metadataReady = focusReady && dataReady && !loading && !courseLoadError;
    const act = async action => {
        const savingActor = user.id, version = ++mutationVersion.current;
        const live = () => activeActor.current === savingActor && mutationVersion.current === version;
        setBusy(true); setMessage(null);
        try { const result = await action(live); if (live() && result?.success === false) throw new Error(result.error); }
        catch (error) { if (live()) setMessage({error:true,text:error.message}); }
        finally { if (live()) setBusy(false); }
    };
    const remember = (id, selectedLesson) => window.history.replaceState(null, '', id ? courseHref(id, selectedLesson) : '/courses');
    const openCourse = id => {
        const selected = id ? nextIncompleteLesson(outlines.get(id)?.lessons || [], enrollments.find(row => row.courseId === id)?.completedLectures)?.id || null : null;
        setCourseId(id); setLectureId(selected); setMessage(null); remember(id, selected);
    };
    const selectLesson = id => {
        pendingReaderFocus.current = id;
        setLectureId(id); remember(courseId, id);
    };
    const completeLesson = () => metadataReady && act(async () => {
        const updated = new Set(completed);
        if (updated.has(lecture.id)) updated.delete(lecture.id); else updated.add(lecture.id);
        const valid = [...updated].filter(id => lessons.some(lesson => lesson.id === id));
        await updateCourseProgress(courseId, lessons.length ? valid.length/lessons.length*100 : 0, valid);
    });
    const visible = scopedCourses.filter(row => (tab === 'enrolled' ? enrolled.has(row.id) : !enrolled.has(row.id)) && (row.title+' '+(row.description||'')).toLowerCase().includes(search.toLowerCase()));
    return <div className={`${styles.page} ${styles.coursePage}`}>
        <WorkspaceFocusSelect focus={focus} selectFocus={selectFocus} language={language}/>
        {message && <div className={`${styles.notice} ${message.error ? styles.error : ''}`} role="status">{message.text}</div>}
        {!dataReady && <p role="status" className={styles.muted}>Loading your course workspace…</p>}
        {courseLoadError && <div className={styles.notice} role="alert">Some course information could not load. <button className="btn btn-outline btn-sm" disabled={loading} onClick={refreshAll}>Retry courses</button></div>}
        {course ? <>
            <button className="btn btn-ghost" style={{justifySelf:'start'}} onClick={()=>openCourse(null)}><ProductIcon name="arrowLeft" size={17}/> All courses</button>
            <header className={styles.header}><div><p className={styles.eyebrow}>{enrollment ? 'Your course' : 'Course preview'}</p><h1>{course.title}</h1>{course.description && <details className={styles.courseAbout}><summary>About this course</summary><p className={styles.muted}>{course.description}</p></details>}</div>{enrollment ? <span className={styles.badge}>{displayedProgress}% complete</span> : <button className="btn btn-primary" disabled={busy || !metadataReady} onClick={()=>act(async()=>{const result=await enrollCourse(course.id);if(!result.success)throw new Error(result.error);})}>{busy ? 'Enrolling…' : 'Enroll in course'}</button>}</header>
            {user.role === 'admin' && <CourseContentManager key={user.id + ':' + course.id} course={course} onSaved={() => lessonBody.retry()}/>}
            {connectedSubjects.some(subject => courseSubjectHref(subject)) && <div className={styles.readerToolbar} aria-label="Course practice subjects">{connectedSubjects.map(subject => courseSubjectHref(subject) && <Link key={subject.id} className="btn btn-outline btn-sm" href={courseSubjectHref(subject)}>Practice {subject.name} <ProductIcon name="arrowRight" size={16}/></Link>)}</div>}
            <div className={styles.readerToolbar}><button type="button" className="btn btn-outline btn-sm" aria-expanded={outlineOpen} aria-controls="course-curriculum" onClick={()=>setOutlineOpen(value=>!value)}>{outlineOpen ? 'Hide course outline' : 'Show course outline'}</button>{lecture && <span className={styles.muted}>Lesson {lessons.indexOf(lecture)+1} of {lessons.length}</span>}</div>
            <div className={`${styles.curriculum} ${!outlineOpen ? styles.readingFocus : ''}`}>
                <CourseOutline key={user.id + ':' + courseId} units={units} lessons={lessons} completed={completed} lessonId={lecture?.id} onSelect={selectLesson} language={language} loading={loading} hidden={!outlineOpen}/>
                <section className={`${styles.card} ${styles.lessonReader}`}>
                    {lecture ? <><div className={styles.lessonTitle}><p className={styles.eyebrow}>{units.find(unit=>unit.id===lecture.subtopicId)?.title}</p><h2 ref={readerHeading} tabIndex={-1}>{lecture.title}</h2></div>
                        {lecture.videoUrl && videoSource(lecture.videoUrl) && <iframe className={styles.video} src={videoSource(lecture.videoUrl)} title={lecture.title} loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
                        {lessonLocked ? <SubjectAccessNotice access={lessonAccess} language={language} courseId={course.id} enroll={enrollCourse} hiddenMaterials={1} hiddenQuestions={0} signInHref="/login?next=/courses"/> : <>
                        {lessonBody.loading && <p role="status">Loading lesson…</p>}
                        {lessonBody.error && <div role="alert"><p>{lessonBody.error}</p><button className="btn btn-outline" onClick={lessonBody.retry}>Retry lesson</button></div>}
                        {lessonBody.content && (/^https:\/\/\S+$/.test(lessonBody.content.trim()) ? <a className="btn btn-outline" href={lessonBody.content.trim()} target="_blank" rel="noopener noreferrer">Open lesson material ↗</a> : <LessonReader key={user.id+':'+lecture.id} content={lessonBody.content} title={lecture.title} sessionKey={user.id+':'+lecture.id} />)}</>}
                        {practiceHref && <div className={styles.practiceBridge}><Link className="btn btn-outline" href={practiceHref}><ProductIcon name="target" size={18}/>{toolsCopy.practice}<ProductIcon name="arrowRight" size={16}/></Link></div>}
                        <div className={styles.readerActions}>
                            <button className="btn btn-ghost" disabled={!metadataReady || lessons.indexOf(lecture)===0} onClick={()=>selectLesson(lessons[lessons.indexOf(lecture)-1]?.id)}><ProductIcon name="arrowLeft" size={17}/> Previous</button>
                            {enrollment && <button className="btn btn-primary" disabled={busy || !metadataReady || lessonLocked || lessonBody.loading || Boolean(lessonBody.error)} onClick={completeLesson}>{busy ? 'Saving…' : completed.has(lecture.id) ? 'Mark as incomplete' : 'Mark lesson complete'}</button>}
                            <button className="btn btn-outline" disabled={!metadataReady || lessons.indexOf(lecture)===lessons.length-1} onClick={()=>selectLesson(lessons[lessons.indexOf(lecture)+1]?.id)}>Next lesson <ProductIcon name="arrowRight" size={17}/></button>
                        </div>
                    </> : <div className={styles.empty}><h2>Ready when you are.</h2><p>Select a lesson from the curriculum to start learning.</p>{lessons.length>0 && <button className="btn btn-primary" onClick={()=>selectLesson(lessons[0].id)}>Start first lesson</button>}</div>}
                </section>
            </div>
        </> : <>
            <header className={styles.header}><div><p className={styles.eyebrow}>{focus.label}</p><h1>{focus.id === 'all' ? 'Course center' : focus.label + ' courses'}</h1><p className={styles.muted}>{focusHasCourses(focus.id) ? 'Choose a subject, follow its lessons, and see your progress grow.' : 'This workspace has its own tools. Choose a qualification above to see its courses.'}</p>{!focusHasCourses(focus.id) && <Link className="btn btn-primary" href={focus.href}>Open {focus.label}</Link>}</div><span className={styles.badge}>{enrollments.length} courses enrolled</span></header>
            <div className={styles.toolbar}><div className="tabs"><button className={`tab ${tab==='enrolled'?'active':''}`} onClick={()=>{setTab('enrolled');window.history.replaceState(null,'','/courses');}}>My courses ({enrollments.length})</button><button className={`tab ${tab==='catalog'?'active':''}`} onClick={()=>{setTab('catalog');window.history.replaceState(null,'','/courses?tab=catalog');}}>Browse catalog</button></div><input className={styles.search} type="search" aria-label="Search courses" placeholder="Search courses…" value={search} onChange={event=>setSearch(event.target.value)}/></div>
            {!focusReady || loading && !courses.length ? <p className={styles.muted} role="status">Loading courses…</p> : !visible.length ? <div className={styles.empty}><h2>{search ? 'No matching courses' : !focusHasCourses(focus.id) ? 'Choose a qualification to study' : tab==='enrolled' ? 'Choose your first course' : 'You are up to date'}</h2><p>{search ? 'Try another subject or course name.' : tab==='enrolled' ? 'Browse the catalog and enroll to follow a complete curriculum.' : 'New courses will appear here when your teachers add them.'}</p>{tab==='enrolled' && focusHasCourses(focus.id) && <button className="btn btn-primary" onClick={()=>setTab('catalog')}>Explore courses</button>}</div> : <div className={styles.grid}>
                {visible.map(row => { const item=enrollments.find(item=>item.courseId===row.id), outline=outlines.get(row.id) || {units:[],lessons:[]}; return <article className={`${styles.card} ${styles.courseCard}`} key={row.id}><div className={styles.courseCardTop}><span className={styles.courseSymbol}><ProductIcon name={/math|calculus|statistics|physics/i.test(row.title)?'calculator':/listening|speaking/i.test(row.title)?'headphones':/writing/i.test(row.title)?'edit':'book'} size={26}/></span><span className={styles.badge}>{item?'Your course':toolsCopy.available}</span></div><h2>{row.title}</h2><p className={`${styles.muted} ${styles.courseDescription}`}>{row.description || 'Explore the lessons in this course.'}</p><p className={styles.courseScope}><ProductIcon name="list" size={15}/>{outline.units.length} units<span>·</span>{outline.lessons.length} lessons</p>
                    {item && <><div className={styles.progress}><span style={{width:courseStudyProgress(item,outline.lessons)+'%'}}/></div><small className={styles.muted}>{courseStudyProgress(item,outline.lessons)}% complete</small></>}
                    <div className={`${styles.row} ${styles.courseCardActions}`} style={{marginTop:'auto'}}>{item ? <><button className="btn btn-primary" disabled={!metadataReady} onClick={()=>openCourse(row.id)}>Continue learning <ProductIcon name="arrowRight" size={17}/></button><button className="btn btn-ghost" disabled={busy || !metadataReady} onClick={()=>{if(window.confirm('Leave this course? Your saved course progress will be removed.'))act(async live=>{const result=await dropCourse(row.id);if(live()&&!result?.stale)setMessage({text:'You left the course.'});});}}>Leave</button></> : <><button className="btn btn-outline" disabled={!metadataReady} onClick={()=>openCourse(row.id)}>{toolsCopy.preview}</button><button className="btn btn-primary" disabled={busy || !metadataReady} onClick={()=>act(async live=>{const result=await enrollCourse(row.id);if(!result.success)throw new Error(result.error);if(live()&&!result.stale){setTab('enrolled');openCourse(row.id);}})}>{busy?'Enrolling…':'Enroll in course'}</button></>}</div>
                </article>; })}
            </div>}
        </>}
    </div>;
}

export default function CoursesPage() {
    return <Suspense fallback={<p className={styles.page} role="status">Loading your course workspace…</p>}><CoursesWorkspace /></Suspense>;
}
