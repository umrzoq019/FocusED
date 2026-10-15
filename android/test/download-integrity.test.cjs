const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

test('the installation link serves the exact APK approved by signed-package verification', async () => {
    const { ANDROID_DOWNLOAD } = await import('../../app/lib/install.mjs');
    assert.equal(ANDROID_DOWNLOAD.url, '/downloads/FocusED-1.0.0-android.apk');
    assert.equal(ANDROID_DOWNLOAD.version, '1.0.0');
    const bytes = fs.readFileSync(path.resolve(__dirname, '../../public' + ANDROID_DOWNLOAD.url));
    assert.equal(bytes.length, ANDROID_DOWNLOAD.bytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), ANDROID_DOWNLOAD.sha256);
    assert.equal(ANDROID_DOWNLOAD.sha256, '1f021912ce867b878c3cbe162a1514e9884e37aeaf0f19bd4f982ce9c1b58cb4');
});
