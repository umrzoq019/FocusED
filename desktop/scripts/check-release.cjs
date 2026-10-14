'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { verifiedRelease } = require('../release.cjs');
const file = path.join(__dirname, '..', 'release-ready.json');
let record;
try { record = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* Fail closed before dependency installation or packaging. */ }
if (!verifiedRelease(record)) {
    console.error('Desktop packaging is gated: add a current release-ready.json after verifying the intended web deployment.');
    process.exitCode = 1;
} else console.log('Verified web-release marker accepted for unsigned desktop preview packaging.');
