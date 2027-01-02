import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const FALLBACK = 'umrzoqprimqulov48@gmail.com';
const recipient = env => execFileSync(process.execPath, ['--input-type=module', '-e',
    "import('./app/lib/contact.mjs').then(m => process.stdout.write(m.CONTACT_RECIPIENT))"],
    { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });

// The support address is configurable, validated, and never falls back to an unusable value.
assert.equal(recipient({}), FALLBACK, 'with nothing configured the existing mailbox keeps receiving messages');
assert.equal(recipient({ NEXT_PUBLIC_SUPPORT_EMAIL: ' Support@Focused.uz ' }), 'support@focused.uz');
assert.equal(recipient({ NEXT_PUBLIC_SUPPORT_EMAIL: 'not an address' }), FALLBACK);
assert.equal(recipient({ NEXT_PUBLIC_SUPPORT_EMAIL: 'a@b.c\nbcc:x@y.z' }), FALLBACK, 'header injection is rejected');

// The address is written in one place. Every page imports it, so changing the variable changes them all.
const hits = [];
(function walk(dir) {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(js|mjs)$/.test(name) && readFileSync(path, 'utf8').includes(FALLBACK)) hits.push(path.replace(/\\/g, '/'));
    }
})('app');
assert.deepEqual(hits, ['app/lib/contact.mjs']);

// A signed-in learner does not see a Sign in link in the footer.
const footer = readFileSync('app/components/PublicFooter.js', 'utf8');
assert.match(footer, /\{!user && <Link href="\/login">\{ui\.nav\.signIn\}<\/Link>\}/);

// The floating Ask AI button is translated and cannot cover the end of a workspace page.
const chatbot = readFileSync('app/components/Chatbot.js', 'utf8');
assert.match(chatbot, /ASK_AI\[language\]/);
assert.match(readFileSync('app/globals.css', 'utf8'), /body:has\(\.chat-toggle\) \.main-content \{ padding-bottom/);
console.log('support email and chrome tests passed');
