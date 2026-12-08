// Runs every scripts/test-*.mjs file, one after the other, and stops at the first failure.
// New tests are picked up by name, so adding one never means editing package.json.
// Tests that need a browser (they import playwright or chromium) are skipped here; they
// have their own npm script, for example `npm run test:print`.
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const needsBrowser = source => /playwright|chromium/i.test(source);

export function discoverTests(folder = dir) {
    const all = readdirSync(folder).filter(name => /^test-.+\.mjs$/.test(name)).sort();
    const run = [], skipped = [];
    for (const name of all) (needsBrowser(readFileSync(path.join(folder, name), 'utf8')) ? skipped : run).push(name);
    return { run, skipped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { run, skipped } = discoverTests();
    if (run.length === 0) { console.error('No test files found in scripts/.'); process.exit(1); }
    if (skipped.length) console.log(`Skipping ${skipped.length} browser test${skipped.length === 1 ? '' : 's'}: ${skipped.join(', ')}`);
    for (const [index, name] of run.entries()) {
        console.log(`\n[${index + 1}/${run.length}] ${name}`);
        const result = spawnSync(process.execPath, [path.join(dir, name)], { stdio: 'inherit' });
        if (result.status !== 0) {
            console.error(`\nFAILED: ${name} (${result.signal ? 'signal ' + result.signal : 'exit ' + result.status})`);
            process.exit(result.status || 1);
        }
    }
    console.log(`\nAll ${run.length} test files passed.`);
}
