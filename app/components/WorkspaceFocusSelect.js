'use client';
import { WORKSPACE_FOCUSES, focusLabels, workspaceFocusLabel } from '../lib/workspace-focus.mjs';

export default function WorkspaceFocusSelect({ focus, selectFocus, language = 'en', id = 'course-workspace-focus' }) {
    const copy = focusLabels[language] || focusLabels.en;
    // The sidebar already carries this choice on wide screens; the page copy is for phones,
    // where the sidebar is tucked away.
    const primary = WORKSPACE_FOCUSES.filter(row => !row.secondary);
    const secondary = WORKSPACE_FOCUSES.filter(row => row.secondary);
    return <label htmlFor={id} className="page-focus-select">{copy.label} <select id={id} className="form-input" value={focus.id} onChange={event => selectFocus(event.target.value)}>
        {primary.map(row => <option key={row.id} value={row.id}>{workspaceFocusLabel(row, language)}</option>)}
        {secondary.length > 0 && <optgroup label="More tracks (beta)">{secondary.map(row => <option key={row.id} value={row.id}>{workspaceFocusLabel(row, language)}</option>)}</optgroup>}
    </select></label>;
}
