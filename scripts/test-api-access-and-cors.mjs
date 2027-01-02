// Every API route must verify the caller on the server, or be on this reviewed list of
// intentionally public routes. No response may opt in to cross-origin reads.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const walk = dir => readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
});
const toPosix = value => value.replace(/\\/g, '/');
const routes = walk('app/api').map(toPosix).filter(file => file.endsWith('/route.js'));
assert.ok(routes.length > 30, 'routes found');

// ielts-writing-feedback hands requireAuth to its service, which is checked below.
const guards = /requireAuth[(,]|communityAuth\(|applicantAccess\(/;
const publicRoutes = {
    'auth/providers': 'lists enabled sign-in providers',
    'auth/register': 'creates an account; rate limited and validated',
    'auth/login': 'password sign-in; rate limited',
    'universities': 'published university catalogue, read with the anon key',
    'universities/selectivity': 'published admission-rate facts only, read with the anon key',
    'artifacts/exam_systems_data.json': 'static published reference data',
    'health': 'liveness check; returns status and timestamp only',
    'telegram': 'Telegram webhook, verified with TELEGRAM_WEBHOOK_SECRET',
    'telegram/question-image/[id]': 'renders a public quiz card image',
    'cron/telegram-daily': 'Vercel schedule, verified by handleSchedule',
    'telegram/automation': 'publishing-bot webhook, verified with TELEGRAM_AUTOMATION_WEBHOOK_SECRET and admin ids',
    'telegram/tick': 'pg_cron caller, verified with TELEGRAM_TICK_SECRET',
    'telegram/announce': 'release workflow, verified with a GitHub OIDC token bound to the commit',
};
const unguarded = routes.map(file => toPosix(relative('app/api', file)).replace(/\/route\.js$/, '')).filter(name => !guards.test(readFileSync(join('app/api', name, 'route.js'), 'utf8')));
assert.deepEqual(unguarded.sort(), Object.keys(publicRoutes).sort(), 'Unreviewed API route without a server-side caller check');

for (const name of ['telegram', 'cron/telegram-daily', 'telegram/automation', 'telegram/tick']) {
    const source = readFileSync(join('app/api', name, 'route.js'), 'utf8');
    assert.match(source, /secret|handleSchedule/, name + ' verifies its caller');
}
assert.match(readFileSync('app/api/telegram/announce/route.js', 'utf8'), /verifyGithubOidc\(/, 'announcements verify the workflow token');
assert.match(readFileSync('app/lib/ielts-writing-feedback-service.mjs', 'utf8'), /auth = await requireAuth\(req\)/, 'the writing feedback service verifies the caller first');
const adminRoutes = routes.filter(file => file.includes('/api/admin/'));
assert.ok(adminRoutes.length >= 6);
for (const file of adminRoutes) assert.match(readFileSync(file, 'utf8'), /requireAuth\([^)]*(roles: \['admin'\]|permission:)/, file + ' needs an administrator role or permission');

// Same-origin only: nothing may send CORS allow headers or answer preflight requests.
for (const file of [...walk('app').filter(path => /\.(js|mjs)$/.test(path)), 'next.config.mjs', 'vercel.json']) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /Access-Control-Allow/i, file + ' must not set CORS allow headers');
    assert.doesNotMatch(source, /export (async )?function OPTIONS/, file + ' must not answer cross-origin preflights');
}
console.log('API access: ' + routes.length + ' routes checked, ' + Object.keys(publicRoutes).length + ' reviewed public, no CORS opt-in.');
