const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { peArchitecture, checkArchiveEntries, checkPackagedSources, removeTemporary, containedRealPath } = require('../scripts/verify-artifacts.cjs');

test('artifact verification rejects truncated and mislabelled Windows executable headers', () => {
    const bytes = Buffer.alloc(128); bytes.write('MZ'); bytes.writeUInt32LE(64, 0x3c); bytes.write('PE\0\0', 64); bytes.writeUInt16LE(0x8664, 68);
    assert.equal(peArchitecture(bytes), 'x64');
    bytes.writeUInt16LE(0x14c, 68); assert.equal(peArchitecture(bytes), 'ia32');
    bytes.writeUInt32LE(4096, 0x3c); assert.throws(() => peArchitecture(bytes));
    assert.throws(() => peArchitecture(Buffer.alloc(10)));
});

test('macOS archives must contain the actual app and reject traversal or unrelated files', () => {
    const entries = ['FocusED.app/Contents/Info.plist', 'FocusED.app/Contents/MacOS/FocusED', 'FocusED.app/Contents/Resources/app.asar'];
    checkArchiveEntries(entries);
    for (const invalid of [[], entries.slice(0, 2), [...entries, '../outside'], [...entries, '/tmp/outside'], [...entries, 'FocusED.app/../outside'], [...entries, 'other.txt'], [...entries, 'FocusED.app\\outside']]) assert.throws(() => checkArchiveEntries(invalid));
});

test('packaged source verification detects altered desktop policy in an actual asar archive', async () => {
    const asar = require('@electron/asar');
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'focused-artifact-test-'));
    try {
        const source = path.join(temporary, 'source'); fs.mkdirSync(source);
        fs.writeFileSync(path.join(source, 'main.cjs'), 'audited main'); fs.writeFileSync(path.join(source, 'policy.cjs'), 'audited policy');
        const bundle = path.join(temporary, 'app.asar'); await asar.createPackage(source, bundle);
        assert.equal(Object.keys(checkPackagedSources(bundle, source)).length, 2);
        fs.writeFileSync(path.join(source, 'policy.cjs'), 'changed policy');
        assert.throws(() => checkPackagedSources(bundle, source), /does not match/);
    } finally { removeTemporary(temporary); }
});

test('app containment accepts a canonical directory alias and rejects a real symlink escape', () => {
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'focused-artifact-test-'));
    try {
        const application = path.join(temporary, 'app'), outside = path.join(temporary, 'outside'), alias = path.join(temporary, 'alias');
        fs.mkdirSync(application); fs.mkdirSync(outside);
        fs.writeFileSync(path.join(application, 'executable'), 'app'); fs.writeFileSync(path.join(outside, 'executable'), 'outside');
        fs.symlinkSync(application, alias, process.platform === 'win32' ? 'junction' : 'dir');
        assert.equal(containedRealPath(alias, path.join(alias, 'executable')), fs.realpathSync(path.join(application, 'executable')));
        const escape = path.join(application, 'escape'); fs.symlinkSync(outside, escape, process.platform === 'win32' ? 'junction' : 'dir');
        assert.throws(() => containedRealPath(application, path.join(escape, 'executable')), /outside the app/);
    } finally { removeTemporary(temporary); }
});
