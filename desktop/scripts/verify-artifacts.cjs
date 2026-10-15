'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

function peArchitecture(bytes) {
    assert.ok(bytes.length >= 64 && bytes.toString('ascii', 0, 2) === 'MZ', 'Expected a Windows executable.');
    const header = bytes.readUInt32LE(0x3c);
    assert.ok(header >= 64 && header <= bytes.length - 6 && bytes.toString('ascii', header, header + 4) === 'PE\0\0', 'Invalid Windows executable header.');
    const architectures = { 0x14c: 'ia32', 0x8664: 'x64', 0xaa64: 'arm64' };
    assert.ok(architectures[bytes.readUInt16LE(header + 4)], 'Unsupported Windows executable architecture.');
    return architectures[bytes.readUInt16LE(header + 4)];
}

function checkArchiveEntries(entries) {
    assert.ok(entries.length > 0, 'The macOS archive is empty.');
    for (const entry of entries) {
        assert.ok(!entry.includes('\\') && !entry.includes('\0') && !entry.startsWith('/') && !entry.split('/').includes('..'), 'Unsafe archive entry.');
        assert.ok(entry === 'FocusED.app' || entry.startsWith('FocusED.app/'), 'The archive must contain only FocusED.app.');
    }
    assert.ok(entries.includes('FocusED.app/Contents/Info.plist'), 'The ZIP must contain the app metadata.');
    assert.ok(entries.includes('FocusED.app/Contents/MacOS/FocusED'), 'The ZIP must contain the real app executable.');
    assert.ok(entries.includes('FocusED.app/Contents/Resources/app.asar'), 'The ZIP must contain the desktop application bundle.');
}

function checkPackagedSources(bundle, sourceDirectory) {
    const asar = require('@electron/asar');
    const sources = {};
    for (const file of ['main.cjs', 'policy.cjs']) {
        const bytes = asar.extractFile(bundle, file);
        assert.ok(bytes.equals(fs.readFileSync(path.join(sourceDirectory, file))), file + ' in the artifact does not match the audited source.');
        sources[file] = crypto.createHash('sha256').update(bytes).digest('hex');
    }
    for (const file of asar.listPackage(bundle)) assert.ok(!/(?:^|[\\/])\.env(?:[.\\/]|$)|(?:service[_-]?role|credentials|release-ready\.json)/i.test(file), 'Unexpected private configuration in the desktop bundle.');
    return sources;
}

function removeTemporary(directory) {
    const actual = fs.realpathSync(directory);
    assert.equal(path.dirname(actual), fs.realpathSync(os.tmpdir()), 'Refusing to remove a directory outside the temporary root.');
    assert.ok(path.basename(actual).startsWith('focused-artifact-'), 'Refusing to remove an unrelated temporary directory.');
    fs.rmSync(actual, { recursive: true, force: true });
}

function containedRealPath(directory, file) {
    // macOS's temporary root commonly resolves from /var to /private/var.
    const root = fs.realpathSync(directory), actual = fs.realpathSync(file);
    assert.ok(actual.startsWith(root + path.sep), 'Executable resolves outside the app.');
    return actual;
}

function verifyArtifacts(platform, architecture, directory = path.resolve(__dirname, '..')) {
    assert.ok(platform === 'win' && architecture === 'x64' || platform === 'mac' && ['x64', 'arm64'].includes(architecture), 'Choose win/x64, mac/x64 or mac/arm64.');
    assert.equal(process.platform, platform === 'win' ? 'win32' : 'darwin', 'Artifact verification must run on the target operating system.');
    const settings = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));
    const artifactName = `FocusED-${settings.version}-${platform}-${architecture}.${platform === 'win' ? 'exe' : 'zip'}`;
    const artifact = path.join(directory, 'dist', artifactName);
    assert.ok(fs.statSync(artifact).isFile() && fs.statSync(artifact).size > 1024 * 1024, 'The expected distributable is missing or incomplete.');
    let sources, executableArchitecture, temporary;
    try {
        if (platform === 'win') {
            // The portable NSIS launcher can be 32-bit; its extracted Electron runtime must be x64.
            peArchitecture(fs.readFileSync(artifact));
            const runtimeDirectory = path.join(directory, 'dist', 'win-unpacked');
            executableArchitecture = peArchitecture(fs.readFileSync(path.join(runtimeDirectory, 'FocusED.exe')));
            assert.equal(executableArchitecture, architecture, 'The packaged Windows runtime has the wrong architecture.');
            sources = checkPackagedSources(path.join(runtimeDirectory, 'resources', 'app.asar'), directory);
        } else {
            const entries = execFileSync('/usr/bin/unzip', ['-Z1', artifact], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trim().split('\n');
            checkArchiveEntries(entries);
            temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'focused-artifact-'));
            execFileSync('/usr/bin/ditto', ['-x', '-k', artifact, temporary]);
            const application = path.join(temporary, 'FocusED.app');
            assert.ok(fs.lstatSync(application).isDirectory() && !fs.lstatSync(application).isSymbolicLink(), 'Expected a real application bundle.');
            const plist = key => execFileSync('/usr/libexec/PlistBuddy', ['-c', 'Print :' + key, path.join(application, 'Contents', 'Info.plist')], { encoding: 'utf8' }).trim();
            assert.equal(plist('CFBundleIdentifier'), settings.build.appId);
            assert.equal(plist('CFBundleExecutable'), 'FocusED');
            assert.equal(plist('CFBundleShortVersionString'), settings.version);
            for (const relative of ['Contents/MacOS/FocusED', 'Contents/Frameworks/Electron Framework.framework/Electron Framework']) {
                const executable = containedRealPath(application, path.join(application, relative));
                assert.ok(fs.statSync(executable).mode & 0o111, 'The macOS executable is not executable.');
                const actual = execFileSync('/usr/bin/lipo', ['-archs', executable], { encoding: 'utf8' }).trim();
                assert.equal(actual, architecture === 'x64' ? 'x86_64' : 'arm64', 'The macOS executable has the wrong architecture.');
                executableArchitecture = architecture;
            }
            sources = checkPackagedSources(path.join(application, 'Contents/Resources/app.asar'), directory);
        }
        const sha256 = crypto.createHash('sha256').update(fs.readFileSync(artifact)).digest('hex');
        const report = { checkedAt: new Date().toISOString(), artifact: artifactName, bytes: fs.statSync(artifact).size, sha256, platform, executableArchitecture, packagedSources: sources, unsignedPreview: true };
        fs.writeFileSync(path.join(directory, 'dist', 'artifact-verification.json'), JSON.stringify(report, null, 2) + '\n');
        fs.writeFileSync(path.join(directory, 'dist', 'SHA256SUMS'), sha256 + '  ' + artifactName + '\n');
        console.log('Verified ' + artifactName + ': real executable, expected architecture, audited packaged source and SHA-256.');
        return report;
    } finally {
        if (temporary) removeTemporary(temporary);
    }
}

if (require.main === module) {
    try { verifyArtifacts(process.argv[process.argv.indexOf('--platform') + 1], process.argv[process.argv.indexOf('--arch') + 1]); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { peArchitecture, checkArchiveEntries, checkPackagedSources, verifyArtifacts, removeTemporary, containedRealPath };
