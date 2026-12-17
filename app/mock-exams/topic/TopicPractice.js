'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { usePrepUnit } from '../../lib/use-prep-unit';
import { buildTopicMock } from '../../lib/topic-mock.mjs';
import { validateMockExam } from '../../lib/mock-exam.mjs';
import MockExam from '../MockExam';
import { useData } from '../../contexts/DataContext';
import { subjectAccess } from '../../lib/subject-access.mjs';
import { prepHref, PREP_EXAM_TYPES } from '../../lib/prep-navigation.mjs';
import SubjectAccessNotice from '../../exam-prep/[type]/SubjectAccessNotice';
import styles from '../mock-exams.module.css';

export default function TopicPractice({ unitId, shortDrill = false }) {
  const { user } = useAuth();
  const { prepUnits = [], userCourses = [], coursePrepSubjects = [], enrollCourse } = useData();
  const actor = user?.id || 'guest';
  const [retry, setRetry] = useState(0);
  const [meta, setMeta] = useState({ key: '', unit: null, subject: null, error: '', loading: Boolean(unitId) });
  const key = actor + ':' + unitId;
  useEffect(() => {
    const controller = new AbortController();
    if (!unitId) return () => controller.abort();
    setMeta({ key, unit: null, subject: null, error: '', loading: true });
    (async () => {
      const result = await supabase.from('prep_units').select('id,name,subject_id').eq('id', unitId).abortSignal(controller.signal).maybeSingle();
      if (controller.signal.aborted) return;
      if (result.error) throw new Error('The topic could not be loaded. Please retry.');
      if (!result.data) throw new Error('This topic is unavailable. Choose a topic from the course preparation library.');
      const subject = await supabase.from('prep_subjects').select('id,name,exam_type').eq('id', result.data.subject_id).abortSignal(controller.signal).maybeSingle();
      if (controller.signal.aborted) return;
      if (subject.error) throw new Error('The subject could not be loaded. Please retry.');
      setMeta({ key, unit: { id: result.data.id, name: result.data.name }, subject: subject.data, error: '', loading: false });
    })().catch(error => { if (!controller.signal.aborted) setMeta({ key, unit: null, subject: null, loading: false, error: error.message }); });
    return () => controller.abort();
  }, [key, unitId, retry]);
  const current = meta.key === key ? meta : { unit: null, subject: null, loading: Boolean(unitId), error: '' };
  const content = usePrepUnit(current.unit?.id || null, { includeFlashcards: false });
  const exam = buildTopicMock({ unit: current.unit, subject: current.subject, questions: content.questions, maxQuestions: shortDrill ? 5 : undefined, minutes: shortDrill ? 10 : 20 });
  const invalid = exam ? validateMockExam(exam) : [];
  if (!unitId) return <div className={styles.page}><h1>Choose a course topic first</h1><p className={styles.lead}>Open a topic in the preparation library, then choose timed topic practice. Topic practice uses the questions currently published by your course administrators.</p><Link className={styles.primary} href="/exam-prep">Choose a course topic</Link><p><Link href="/mock-exams">Browse structured module and reading practice →</Link></p></div>;
  if (current.loading || content.loading) return <div className={styles.page}><p role="status">Loading this topic’s current questions…</p></div>;
  if (current.error || content.error || invalid.length) return <div className={styles.page}><h1>Topic practice could not open</h1><p role="alert">{current.error || content.error || 'Some published questions need an administrator to review their format.'}</p><div className={styles.actions}><button className={styles.primary} onClick={() => { setRetry(value => value + 1); content.retry(); }}>Retry topic</button><Link className={styles.button} href="/exam-prep">Course preparation</Link></div></div>;
  if (!exam) return <div className={styles.page}><h1>No published questions in this topic yet</h1><p className={styles.lead}>A course administrator can add questions to this topic. They become available here when the page is opened again.</p><Link className={styles.primary} href="/exam-prep">Back to course preparation</Link></div>;
  // Timed sets follow the same access as the subject: full access, or the subject's first unit.
  const subjectId = current.subject?.id;
  const siblings = prepUnits.filter(unit => unit.subjectId === subjectId).sort((a, b) => (a.ord || 0) - (b.ord || 0) || a.name.localeCompare(b.name, undefined, { numeric: true }));
  const links = coursePrepSubjects.filter(link => link.subjectId === subjectId);
  const enrolled = Boolean(user && links.some(link => userCourses.some(row => row.courseId === link.courseId)));
  const access = subjectAccess({ user, enrolled, hasCourse: !user || links.length > 0, unitIndex: siblings.findIndex(unit => unit.id === current.unit?.id) });
  if (!access.full) {
    const typeSlug = Object.keys(PREP_EXAM_TYPES).find(slug => PREP_EXAM_TYPES[slug] === current.subject?.exam_type) || 'a-level';
    const studyHref = prepHref(typeSlug, subjectId, current.unit?.id, 'practice');
    return <div className={styles.page}><h1>{current.unit?.name}: timed practice</h1><SubjectAccessNotice access={access} courseId={links[0]?.courseId} enroll={enrollCourse} hiddenMaterials={0} hiddenQuestions={Math.max(0, content.questions.length)} signInHref={'/login?next=' + encodeURIComponent('/mock-exams/topic?unit=' + current.unit?.id)} /><p><Link href={studyHref}>Try the preview questions for this topic →</Link></p></div>;
  }
  return <MockExam key={key} exam={exam} />;
}
