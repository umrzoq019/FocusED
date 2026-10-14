import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
const postcss = require('postcss');
function files(directory) {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);
}
await swc.loadBindings();
let scripts = 0, styles = 0;
for (const file of files('app')) {
    if (/\.(?:js|mjs)$/.test(file)) {
        await swc.transform(readFileSync(file, 'utf8'), { filename: file, jsc: { parser: { syntax: 'ecmascript', jsx: true } }, module: { type: 'es6' } });
        scripts++;
    } else if (file.endsWith('.css')) { postcss.parse(readFileSync(file, 'utf8'), { from: file }); styles++; }
}
console.log(`Syntax checked: ${scripts} JavaScript modules and ${styles} stylesheets.`);
