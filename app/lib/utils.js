export const parseCSV = (text, type) => {
    const rows = text.split('\n').filter(row => row.trim());
    if (rows.length < 2) return [];

    const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
    return rows.slice(1).map(row => {
        const values = row.split(',').map(v => v.trim());
        const obj = {};
        headers.forEach((h, i) => {
            if (h === 'tags') {
                obj[h] = values[i] ? values[i].split(';').map(t => t.trim()) : [];
            } else {
                obj[h] = values[i];
            }
        });
        return obj;
    });
};
