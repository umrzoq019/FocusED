'use client';
import { WORKSPACE_FOCUSES, focusLabels } from '../lib/workspace-focus.mjs';

export default function WorkspaceFocusSelect({ focus, selectFocus, language = 'en', id = 'course-workspace-focus' }) {
    const copy = focusLabels[language] || focusLabels.en;
    return <label htmlFor={id}>{copy.label} <select id={id} className="form-input" value={focus.id} onChange={event => selectFocus(event.target.value)}>
        {WORKSPACE_FOCUSES.map(row => <option key={row.id} value={row.id}>{row.id === 'all' ? copy.all : row.id === 'university' ? copy.university : row.id === 'classrooms' ? copy.classrooms : row.label}</option>)}
    </select></label>;
}
