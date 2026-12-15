// Parses the release-announcement block a merged pull request may carry:
//
// <!-- telegram-announce
// path: /exam-prep/igcse
// ---
// Caption for the channel post (English, up to 1000 characters).
// -->
export function parseAnnounceBlock(body) {
    const match = /<!--\s*telegram-announce\s*\n([\s\S]*?)-->/.exec(String(body || ''));
    if (!match) return null;
    const [head, ...rest] = match[1].split(/^---\s*$/m);
    if (!rest.length) return null;
    const path = (/^path:\s*(\S+)\s*$/m.exec(head) || [])[1] || '/';
    const caption = rest.join('---').trim();
    if (!caption || caption.length > 1000 || !path.startsWith('/') || path.startsWith('//')) return null;
    return { path, caption };
}
