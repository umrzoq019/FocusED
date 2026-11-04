import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { requiresWorkspaceAuth } from '../app/lib/workspace-routes.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
for (const path of ['app/university/community/page.js', 'app/community/archive/page.js']) {
    const { code } = await swc.transform(readFileSync(path, 'utf8'), { filename: 'page.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } });
    test(`${path} redirects directly to the sole community interface`, () => {
        const module = { exports: {} }, redirects = [];
        vm.runInNewContext(code, { module, exports: module.exports, require: name => {
            if (name === 'next/navigation') return { redirect: url => redirects.push(url) };
            throw Error('Retired community route must not load data or its former UI: ' + name);
        } });
        module.exports.default(); assert.deepEqual(redirects, ['/community']);
    });
}

test('Community redirects are public and do not force guests through an unrelated sign-in screen', () => {
    for (const path of ['/community', '/community/archive', '/university/community']) assert.equal(requiresWorkspaceAuth(path), false);
    assert.equal(requiresWorkspaceAuth('/classroom/private-class'), true);
    assert.equal(requiresWorkspaceAuth('/messages'), true);
});

const { code } = await swc.transform(readFileSync('app/lib/features.js', 'utf8'), { filename: 'features.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } });
const module = { exports: {} }; vm.runInNewContext(code, { module, exports: module.exports });
test('All community entry routes share the community feature policy', () => {
    const user = { id: 'member', role: 'student' };
    for (const enabled of [true, false]) {
        const permissions = [{ role: 'student', feature_key: 'access_community', enabled }, { role: 'student', feature_key: 'access_university_hub', enabled: !enabled }];
        for (const path of ['/community', '/community/archive', '/university/community']) assert.equal(module.exports.canAccess(user, permissions, path), enabled);
    }
});

test('The old feed is removed and classroom links use private messages', () => {
    assert.equal(existsSync('app/university/community/LegacyCommunity.js'), false);
    assert.equal(readFileSync('app/community/page.js', 'utf8').includes('/community/archive'), false);
    const classroom = readFileSync('app/classroom/[classId]/page.js', 'utf8');
    assert.ok(classroom.includes('href="/messages"'));
    assert.equal(classroom.includes('/community/archive'), false);
    assert.ok(classroom.includes('Classroom conversations stay private'));
});
