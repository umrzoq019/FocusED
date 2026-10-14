'use strict';
const { PLATFORM_URL } = require('./policy.cjs');
function verifiedRelease(record, now = Date.now()) {
    const fields = ['deploymentVerified', 'platformUrl', 'deploymentId', 'webBuildId', 'verifiedAt'];
    if (!record || typeof record !== 'object' || Array.isArray(record) || Object.keys(record).some(key => !fields.includes(key))) return false;
    const verifiedAt = Date.parse(record.verifiedAt);
    return record.deploymentVerified === true && record.platformUrl === PLATFORM_URL && typeof record.deploymentId === 'string' && record.deploymentId.length > 0 && record.deploymentId.length <= 200 && typeof record.webBuildId === 'string' && record.webBuildId.length > 0 && record.webBuildId.length <= 120 && Number.isFinite(verifiedAt) && verifiedAt <= now + 300000 && verifiedAt >= now - 7 * 86400000;
}
module.exports = { verifiedRelease };
