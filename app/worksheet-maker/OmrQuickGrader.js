'use client';

import { useState } from 'react';
import { gradeOmrBatch, exportOmrResultsCsv } from '../lib/omr-grader.mjs';
import styles from './worksheet-maker.module.css';

export default function OmrQuickGrader() {
  const [answerKey, setAnswerKey] = useState('');
  const [topics, setTopics] = useState('');
  const [csvInput, setCsvInput] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const handleGrade = () => {
    setError('');
    try {
      const topicByIndex = topics
        .split(/[\n,;]+/)
        .map(t => t.trim());
      const result = gradeOmrBatch(answerKey, csvInput, { topicByIndex });
      if (!result.studentCount) {
        setReport(null);
        setError('Add at least one student row (e.g. Ali, A, B, C, D).');
        return;
      }
      setReport(result);
    } catch (err) {
      setReport(null);
      setError(err?.message || 'Could not grade answers. Check the key and CSV format.');
    }
  };

  const handleDownloadCsv = () => {
    if (!report) return;
    const csv = exportOmrResultsCsv(report);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'focused-omr-results.csv';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className={styles.card}>
      <h2>4. Quick-grade MCQ bubble sheets (local)</h2>
      <div className={styles.row}>
        <label className={styles.field}>
          Answer key (A–D, comma or space separated)
          <input
            className="form-input"
            placeholder="e.g. 1:A, 2:B, 3:C, 4:D"
            value={answerKey}
            onChange={e => setAnswerKey(e.target.value)}
          />
        </label>
        <label className={styles.field}>
          Optional topics (matching question order)
          <input
            className="form-input"
            placeholder="e.g. Kinematics, Waves, Fields"
            value={topics}
            onChange={e => setTopics(e.target.value)}
          />
        </label>
      </div>
      <label className={styles.field}>
        Student responses (one row per student: Name, A, B, C, D…)
        <textarea
          className="form-input"
          rows={5}
          placeholder={'Ali, A, B, C, D\nDilnoza, A, C, C, '}
          value={csvInput}
          onChange={e => setCsvInput(e.target.value)}
        />
      </label>
      <div className={styles.row}>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!answerKey.trim() || !csvInput.trim()}
          onClick={handleGrade}
        >
          Grade batch locally
        </button>
        {report && (
          <button type="button" className="btn btn-secondary" onClick={handleDownloadCsv}>
            Download CSV report
          </button>
        )}
      </div>

      {error && <p className={styles.error} role="alert">{error}</p>}

      {report && (
        <div className={styles.list}>
          <p className={styles.ok} role="status">
            Graded {report.studentCount} student{report.studentCount === 1 ? '' : 's'} · {report.totalQuestions} questions · Class average: {report.averagePercent}%
          </p>
          {report.students.map((student, idx) => (
            <div key={`${student.name}-${idx}`} className={styles.fileRow}>
              <span>
                <strong>#{idx + 1} {student.name}</strong> · {student.score}/{student.total} ({student.percent}%)
                {student.missed.length > 0 ? ` · Missed: Q${student.missed.join(', Q')}` : ' · Perfect'}
                {student.weakTopics.length > 0 ? ` · Weak: ${student.weakTopics.map(t => `${t.topic} (${t.count})`).join(', ')}` : ''}
              </span>
            </div>
          ))}
          {report.hardestQuestions.length > 0 && (
            <p>
              <strong>Hardest questions:</strong>{' '}
              {report.hardestQuestions
                .map(q => `Q${q.number}${q.topic ? ` (${q.topic})` : ''}: ${q.correctCount}/${report.studentCount} correct`)
                .join(' · ')}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
