'use strict';
function verifySdkMetadata(badging) {
    // Build Tools 36 reports minSdkVersion; older aapt2 calls it sdkVersion.
    const minimum = [...badging.matchAll(/^(?:minSdkVersion|sdkVersion):\s*'(\d+)'\s*$/gm)].map(row => Number(row[1]));
    const target = [...badging.matchAll(/^targetSdkVersion:\s*'(\d+)'\s*$/gm)].map(row => Number(row[1]));
    if (!minimum.length || minimum.some(value => value !== 24) || target.length !== 1 || target[0] !== 36) {
        throw new Error('APK Android SDK targets differ from the tested release.');
    }
    return { minSdk: minimum[0], targetSdk: target[0] };
}
module.exports = { verifySdkMetadata };
