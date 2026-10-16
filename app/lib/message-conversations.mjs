export function exactMessageUsername(value) {
    const username = typeof value === 'string' ? value.trim().replace(/^@/, '') : '';
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) throw new Error('Enter the full username, using 3–20 letters, numbers or underscores.');
    return username;
}

export function visibleConversations(conversations, hiddenRows, selectedId) {
    const hidden = new Map(hiddenRows.map(row => [row.conversation_id, row.hidden_through]));
    return conversations.filter(conversation => {
        if (conversation.userId === selectedId) return true;
        const through = hidden.get(conversation.userId);
        return !through || new Date(conversation.lastMessage?.timestamp || 0).getTime() > new Date(through).getTime();
    });
}

export function messageAttachmentName(file) {
    if (!file || !file.name || !Number.isFinite(file.size) || file.size <= 0 || file.size > 10 * 1024 * 1024) throw new Error('Choose a file between 1 byte and 10 MB.');
    if (!/\.(pdf|docx?|pptx?|txt|csv|png|jpe?g|webp)$/i.test(file.name)) throw new Error('Attach a PDF, Office document, text file, CSV or image.');
    return file.name;
}
