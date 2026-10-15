const fs = require('node:fs');
const path = require('node:path');
const { verifyLiveRelease } = require('../release.cjs');
const root = path.resolve(__dirname, '..');
const identity = JSON.parse(fs.readFileSync(path.join(root, 'signing-identity.json'), 'utf8'));

(async () => {
    const marker = JSON.parse(fs.readFileSync(path.join(root, 'release-ready.json'), 'utf8'));
    await verifyLiveRelease(marker, identity);
    console.log('Android release gate passed: verified production deployment and matching public signing association.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
