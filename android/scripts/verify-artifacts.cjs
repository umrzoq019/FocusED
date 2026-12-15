const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { verifySdkMetadata } = require('../artifact-metadata.cjs');
const root = path.resolve(__dirname, '..');
const identity = JSON.parse(fs.readFileSync(path.join(root, 'signing-identity.json'), 'utf8'));
// The expected version comes from the Gradle file that produced the build.
const gradle = fs.readFileSync(path.join(root, 'app/build.gradle'), 'utf8');
const versionCode = Number(gradle.match(/versionCode\s+(\d+)/)?.[1]), versionName = gradle.match(/versionName\s+'([0-9]+\.[0-9]+\.[0-9]+)'/)?.[1];
if (!Number.isInteger(versionCode) || versionCode < 1 || !versionName) throw new Error('app/build.gradle must declare an integer versionCode and a x.y.z versionName.');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if (!sdk) throw new Error('ANDROID_HOME or ANDROID_SDK_ROOT must identify the installed SDK.');
const tools = path.join(sdk, 'build-tools/36.0.0');
const executable = name => path.join(tools, process.platform === 'win32' ? name + (name === 'apksigner' ? '.bat' : '.exe') : name);
const run = (file, args) => execFileSync(file, args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true, shell: process.platform === 'win32' && file.endsWith('.bat') });
const apk = path.join(root, 'app/build/outputs/apk/release/app-release.apk');
const aab = path.join(root, 'app/build/outputs/bundle/release/app-release.aab');
const signature = run(executable('apksigner'), ['verify', '--verbose', '--print-certs', apk]);
const actualCertificate = signature.match(/Signer #1 certificate SHA-256 digest:\s*([a-f0-9]+)/i)?.[1]?.toUpperCase();
if (actualCertificate !== identity.certificateSha256.replaceAll(':', '')) throw new Error('APK signer differs from the public FocusED signing identity.');
if (!/Verified using v2 scheme.*:\s*true/i.test(signature)) throw new Error('APK Signature Scheme v2 verification did not pass.');
const badging = run(executable('aapt2'), ['dump', 'badging', apk]);
console.log('APK SDK metadata:', badging.split(/\r?\n/).filter(line => /sdkVersion|targetSdkVersion|minSdkVersion/i.test(line)).join('; '));
if (!badging.includes(`package: name='${identity.packageName}' versionCode='${versionCode}' versionName='${versionName}'`)) throw new Error('APK application identity/version mismatch.');
const sdkMetadata = verifySdkMetadata(badging);
if (!/launchable-activity: name='education\.focused\.android\.FocusEDLauncherActivity'/.test(badging)) throw new Error('APK is missing the FocusED launcher.');
if (badging.includes('application-debuggable')) throw new Error('A debuggable APK cannot be distributed.');
const permissions = [...badging.matchAll(/uses-permission: name='([^']+)'/g)].map(match => match[1]);
const allowedPermissions = new Set(['android.permission.INTERNET', 'education.focused.android.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION']);
if (permissions.some(permission => !allowedPermissions.has(permission))) throw new Error('APK unexpectedly requests native permissions: ' + permissions.filter(permission => !allowedPermissions.has(permission)).join(', '));
const bundleVerification = run(path.join(process.env.JAVA_HOME || '', 'bin', process.platform === 'win32' ? 'jarsigner.exe' : 'jarsigner'), ['-verify', aab]);
if (!bundleVerification.includes('jar verified.')) throw new Error('Android app bundle signature verification failed.');
const certificate = run(path.join(process.env.JAVA_HOME || '', 'bin', process.platform === 'win32' ? 'keytool.exe' : 'keytool'), ['-J-Duser.language=en', '-printcert', '-jarfile', aab]);
if (!certificate.includes('SHA256: ' + identity.certificateSha256)) throw new Error('App bundle signer differs from the public FocusED identity.');

const output = path.join(root, 'dist');
fs.mkdirSync(output, { recursive: true });
const results = [];
for (const [source, name] of [[apk, `FocusED-${versionName}-android.apk`], [aab, `FocusED-${versionName}-android.aab`]]) {
    const bytes = fs.readFileSync(source);
    if (bytes.length < 10000 || bytes.length > 50 * 1024 * 1024 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error('Invalid Android archive: ' + name);
    fs.copyFileSync(source, path.join(output, name));
    results.push({ name, bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex') });
}
const report = { checkedAt: new Date().toISOString(), packageName: identity.packageName, platformOrigin: identity.platformOrigin, certificateSha256: identity.certificateSha256, ...sdkMetadata, versionCode, versionName, apkSignatureVerified: true, bundleSignatureVerified: true, nativeDeviceSmokeTested: false, files: results };
fs.writeFileSync(path.join(output, 'artifact-verification.json'), JSON.stringify(report, null, 2) + '\n');
fs.writeFileSync(path.join(output, 'SHA256SUMS'), results.map(file => `${file.sha256}  ${file.name}`).join('\n') + '\n');
console.log(JSON.stringify(report, null, 2));
