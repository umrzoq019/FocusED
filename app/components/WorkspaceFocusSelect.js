'use client';
import { WORKSPACE_FOCUSES, focusLabels, workspaceFocusLabel } from '../lib/workspace-focus.mjs';

export default function WorkspaceFocusSelect({ focus, selectFocus, language = 'en', id = 'course-workspace-focus' }) {
    const copy = focusLabels[language] || focusLabels.en;
    // The sidebar already carries this choice on wide screens; the page copy is for phones,
    // where the sidebar is tucked away.
    return <label htmlFor={id} className="page-focus-select">{copy.label} <select id={id} className="form-input" value={focus.id} onChange={event => selectFocus(event.target.value)}>
        {WORKSPACE_FOCUSES.map(row => <option key={row.id} value={row.id}>{workspaceFocusLabel(row, language)}</option>)}
    </select></label>;
}
