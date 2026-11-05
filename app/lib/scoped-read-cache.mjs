const GROUP_ACCESS = ['community_groups', 'community_group_members', 'classes', 'class_students', 'class_teachers'];
const ACCESS_CHANGES = new Set([...GROUP_ACCESS, 'parent_student_links', 'user_courses', 'course_prep_subjects']);
export function dataReadDependencies(table) {
    if (table === 'prep_flashcards' || table === 'flashcard_progress') return [table, 'user_courses', 'course_prep_subjects', 'prep_units'];
    if (['classes', 'class_students', 'class_teachers'].includes(table)) return ['classes', 'class_students', 'class_teachers', 'parent_student_links'];
    if (['messages', 'uni_posts', 'post_comments', 'community_groups', 'community_group_members'].includes(table)) return [...new Set([table, ...GROUP_ACCESS])];
    return [table];
}

// This cache lives inside one mounted provider. It never persists credentials or
// records, and its caller includes the verified account/permissions in every key.
export function createScopedReadCache({ maxAge = 45_000, now = Date.now } = {}) {
    const entries = new Map(), pending = new Map();
    let generation = 0;
    const current = (key, request) => generation === request.generation && pending.get(key) === request;
    return {
        peek(key) { return entries.get(key)?.value; },
        clear() { generation++; entries.clear(); pending.clear(); },
        invalidate(tables) {
            const changed = tables && new Set(tables);
            const accessChanged = changed && [...changed].some(table => ACCESS_CHANGES.has(table));
            const matches = entry => !changed || entry.dependencies.some(table => changed.has(table));
            for (const [key, entry] of entries) if (matches(entry)) {
                // After membership/enrollment changes, a failed refresh must not
                // restore data whose visibility may have been revoked.
                if (accessChanged) entries.delete(key);
                else entry.valid = false;
            }
            // A change received during a read must start a fresh read; the old
            // response can finish for its caller but cannot refill this cache.
            for (const [key, request] of pending) if (matches(request)) pending.delete(key);
        },
        delete(key) { entries.delete(key); pending.delete(key); },
        read(key, dependencies, loader) {
            const saved = entries.get(key);
            if (saved?.valid && now() - saved.time < maxAge) return Promise.resolve(saved.value);
            if (pending.has(key)) return pending.get(key).promise;
            const request = { generation, dependencies: [...dependencies] };
            request.promise = Promise.resolve().then(loader).then(value => {
                if (current(key, request)) entries.set(key, { value, time: now(), valid: true, dependencies: request.dependencies });
                return value;
            }).finally(() => { if (current(key, request)) pending.delete(key); });
            pending.set(key, request);
            return request.promise;
        },
    };
}
