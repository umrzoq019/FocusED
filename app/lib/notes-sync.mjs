export function normalizeNotes(rows) {
    if (!Array.isArray(rows)) return [];
    return rows.filter(row => row && typeof row === 'object' && row.id != null).map(row => ({
        id: String(row.id), title: typeof row.title === 'string' ? row.title : 'Untitled Note',
        content: typeof row.content === 'string' ? row.content : '', subject: typeof row.subject === 'string' ? row.subject : '',
        date: typeof row.date === 'string' ? row.date : '', updatedAt: row.updatedAt || row.updated_at || row.date || '', pending: row.pending === true,
    }));
}

export function mergeNotes(cloudRows, cachedRows, deletedIds = []) {
    const deleted = new Set(deletedIds.map(String));
    const notes = new Map(normalizeNotes(cloudRows).filter(note => !deleted.has(note.id)).map(note => [note.id, { ...note, pending: false }]));
    for (const note of normalizeNotes(cachedRows)) if (note.pending && !deleted.has(note.id)) notes.set(note.id, note);
    return [...notes.values()].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}
