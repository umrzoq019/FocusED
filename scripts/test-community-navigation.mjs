import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { requiresWorkspaceAuth } from '../app/lib/workspace-routes.mjs';

const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const source = readFileSync('app/university/community/page.js', 'utf8');
const { code } = await swc.transform(source, { filename: 'page.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });

for (const [search, hash] of [['?join=private-group', ''], ['', '#post-old-post'], ['?join=abc%2D123', '#post-old-post'], ['', '']]) {
  test(`Old discussion link preserves query and fragment ${search}${hash}`, () => {
    const effects = [], redirects = [], module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, window: { location: { search, hash } }, require: name => {
      if (name === 'react') return { useEffect: fn => effects.push(fn) };
      if (name === 'next/navigation') return { useRouter: () => ({ replace: url => redirects.push(url) }) };
      if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }) };
      throw new Error(`Unexpected import: ${name}`);
    } });
    module.exports.default(); effects.forEach(effect => effect());
    assert.deepEqual(redirects, [`/community/archive${search}${hash}`]);
  });
}
test('Earlier discussions require a signed-in workspace', () => {
  assert.equal(requiresWorkspaceAuth('/community/archive'), true);
  assert.equal(requiresWorkspaceAuth('/community'), false);
});

const featureSource = readFileSync('app/lib/features.js', 'utf8');
const compiledFeatures = await swc.transform(featureSource, { filename: 'features.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } });
const featureModule = { exports: {} };
vm.runInNewContext(compiledFeatures.code, { module: featureModule, exports: featureModule.exports });
const { canAccess } = featureModule.exports;
test('Earlier discussion routes retain their previous university access policy', () => {
  const member = { id: 'u', role: 'student' };
  for (const universityEnabled of [true, false]) for (const communityEnabled of [true, false]) {
    const permissions = [
      { role:'student', feature_key:'access_university_hub', enabled: universityEnabled },
      { role:'student', feature_key:'access_community', enabled: communityEnabled },
    ];
    assert.equal(canAccess(member, permissions, '/university/community'), universityEnabled);
    assert.equal(canAccess(member, permissions, '/community/archive'), universityEnabled);
    assert.equal(canAccess(member, permissions, '/community'), communityEnabled);
  }
});
test('Only existing classroom groups can start legacy discussions', async () => {
  const { canStartLegacyDiscussion } = await import('../app/lib/legacy-community.mjs');
  assert.equal(canStartLegacyDiscussion(null), false);
  assert.equal(canStartLegacyDiscussion(''), false);
  assert.equal(canStartLegacyDiscussion('   '), false);
  assert.equal(canStartLegacyDiscussion('classroom-123'), true);
});
