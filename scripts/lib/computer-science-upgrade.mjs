import legacy from '../../content/cambridge-computer-science-legacy.json' with { type: 'json' };

// Only the original seeded name/scope guide may change. Lesson/question/card
// edits and learner-owned records are outside this upgrade's write surface.
const fields = {
    prep_subjects:['name'], courses:['name','description','metadata'],
    prep_materials:['url'], course_lectures:['content'],
};
export function computerScienceUpgradeChanges(tables) {
    const changes=[];
    for (const [table,rows] of Object.entries(legacy)) {
        for (const row of rows) {
            const next=tables[table].find(value=>value.id===row.id);
            if (!next) continue;
            // Independent fields preserve an administrator's custom name while
            // still refreshing an otherwise untouched old scope guide.
            for (const field of fields[table]) {
                if (JSON.stringify(row[field])===JSON.stringify(next[field])) continue;
                changes.push({table,id:row.id,previous:{[field]:row[field]},next:{[field]:next[field]}});
            }
        }
    }
    return changes;
}
