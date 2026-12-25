import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { validatePackManifest, verifyPackBytes } from '../app/lib/offline-packs.mjs';
import { COMMAND_ITEMS } from '../app/lib/command-items.mjs';

test('Local offline pack manifest validates and matches actual SHA-256 on disk', async () => {
  const manifest = JSON.parse(fs.readFileSync('public/mock-packs/manifest.json', 'utf8'));
  assert.ok(Array.isArray(manifest.packs) && manifest.packs.length >= 1);
  for (const raw of manifest.packs) {
    const result = validatePackManifest(raw);
    assert.equal(result.valid, true, result.error);
    const localPath = path.join('public', raw.url.replace(/^\//, ''));
    const bytes = fs.readFileSync(localPath);
    assert.equal(await verifyPackBytes(bytes, result.pack.sha256), true);
  }
  assert.ok(COMMAND_ITEMS.some(item => item.href === '/offline-packs'));
});
