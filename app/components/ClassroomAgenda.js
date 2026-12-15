'use client';
import { uiLocale } from '../lib/ui-locale.mjs';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { classroomAgenda } from '../lib/classroom-agenda.mjs';
import styles from './classroom-agenda.module.css';

const actions = {
    review: 'Review submissions',
    resume: 'Resume assessment',
    open: 'Open assessment',
    upcoming: 'View assessment',
    feedback: 'View feedback',
};

export default function ClassroomAgenda({ classroom, userId, canManage, onOpenSummatives }) {
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const updateClock = () => setNow(Date.now());
        const timer = setInterval(updateClock, 30_000);
        window.addEventListener('focus', updateClock);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', updateClock);
        };
    }, []);
    const agenda = classroomAgenda(classroom, { userId, canManage, now });

    return <section className={styles.agenda} aria-labelledby="classroom-agenda-title">
        <header>
            <h2 id="classroom-agenda-title">{canManage ? 'Submissions to review' : 'Your assessment agenda'}</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={onOpenSummatives}>All summatives</button>
        </header>
        {agenda.length === 0 ? <p>{canManage ? 'No submissions are waiting for review.' : 'No open assessments, scheduled assessments or released marks to review.'}</p> :
            <ul>{agenda.slice(0, 5).map(item => {
                const assessmentUrl = `/classroom/${classroom.id}/summative/${item.id}`;
                const moment = item.at != null ? new Date(item.at) : null;
                const detail = item.status === 'review' ? `${item.count} awaiting review`
                    : item.status === 'feedback' ? 'Results available'
                    : item.status === 'upcoming' ? 'Opens'
                    : moment ? 'Due' : 'No scheduled deadline';
                return <li key={item.id}>
                    <div><strong>{item.name}</strong><p>
                        {detail}{moment && item.status !== 'feedback' && <> <time dateTime={moment.toISOString()}>
                            {moment.toLocaleString(uiLocale(), { dateStyle: 'medium', timeStyle: 'short' })}
                        </time></>}
                    </p></div>
                    <Link aria-label={actions[item.status] + ': ' + item.name} href={item.status === 'feedback' ? assessmentUrl + '/student/' + userId : assessmentUrl}>
                        {actions[item.status]} →
                    </Link>
                </li>;
            })}</ul>}
        {agenda.length > 5 && <p>Showing 5 of {agenda.length}. Open All summatives to see the rest.</p>}
    </section>;
}
