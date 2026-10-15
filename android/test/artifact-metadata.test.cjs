const test = require('node:test');
const assert = require('node:assert/strict');
const { verifySdkMetadata } = require('../artifact-metadata.cjs');

test('Build Tools 36 minSdkVersion metadata verifies the actual tested Android targets', () => {
    assert.deepEqual(verifySdkMetadata("package: name='education.focused.android' compileSdkVersion='36'\nminSdkVersion:'24'\ntargetSdkVersion:'36'\n"), { minSdk: 24, targetSdk: 36 });
});
test('legacy aapt2 sdkVersion spelling verifies the same exact targets', () => {
    assert.deepEqual(verifySdkMetadata("sdkVersion:'24'\r\ntargetSdkVersion:'36'\r\n"), { minSdk: 24, targetSdk: 36 });
});
test('wrong, absent, malformed and contradictory Android SDK fields fail closed', () => {
    for (const value of ["minSdkVersion:'23'\ntargetSdkVersion:'36'", "minSdkVersion:'24'\ntargetSdkVersion:'35'", "compileSdkVersion:'36'", "minSdkVersion:'24foo'\ntargetSdkVersion:'36'", "minSdkVersion:'24'\nsdkVersion:'23'\ntargetSdkVersion:'36'", "minSdkVersion:'24'\ntargetSdkVersion:'36'\ntargetSdkVersion:'35'"]) assert.throws(() => verifySdkMetadata(value));
});
