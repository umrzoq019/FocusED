import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { parseAnswerKey, gradeOmrBatch, exportOmrResultsCsv } from '../app/lib/omr-grader.mjs';
import { formatBytes, validatePackManifest, sha256Hex, verifyPackBytes } from '../app/lib/offline-packs.mjs';
import { parsePageRanges, buildWorksheetPdf } from '../app/lib/pdf-splicer.mjs';

test('OMR grader marks batch, tracks weak topics, and neutralizes CSV formulas', () => {
  const key = parseAnswerKey('1:A, 2:B, 3:C, 4:D');
  assert.deepEqual(key, ['A', 'B', 'C', 'D']);

  const csv = [
    'Name,Q1,Q2,Q3,Q4',
    'Ali,A,B,C,D',
    'Dilnoza,A,C,C,',
    '=CMD(),B,B,C,D',
  ].join('\n');

  const report = gradeOmrBatch(key, csv, {
    topicByIndex: ['Kinematics', 'Waves', 'Fields', 'Atomic'],
  });
  assert.equal(report.studentCount, 3);
  assert.equal(report.students[0].name, 'Ali');
  assert.equal(report.students[0].score, 4);
  const dilnoza = report.students.find(s => s.name === 'Dilnoza');
  assert.equal(dilnoza.score, 2);
  assert.deepEqual(dilnoza.missed, [2, 4]);
  const exported = exportOmrResultsCsv(report);
  assert.ok(exported.includes("'=CMD()"));
});

test('Offline pack manifest validates fields, sizes, HTTPS/relative URL, and SHA-256', async () => {
  assert.equal(formatBytes(1536), '1.5 KB');
  const payload = new TextEncoder().encode('focused-original-pack-v1');
  const hash = await sha256Hex(payload);
  const valid = validatePackManifest({
    id: 'physics-9702-mcq',
    title: 'Physics 9702 Original MCQs',
    version: '1.0.0',
    kind: 'mcq',
    compressedBytes: 12000,
    unpackedBytes: 48000,
    sha256: hash,
    url: '/mock-packs/physics-9702-mcq.json',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.pack.compressedLabel, '11.7 KB');
  assert.equal(await verifyPackBytes(payload, hash), true);
  assert.equal(await verifyPackBytes(payload, '0'.repeat(64)), false);
  const badUrl = validatePackManifest({ ...valid.pack, url: 'http://insecure.example/pack.json' });
  assert.equal(badUrl.valid, false);
});

test('PDF splicer builds QMS worksheet with cover page and OMR bubble sheet', async () => {
  assert.deepEqual(parsePageRanges('1-2, 4', 5), [0, 1, 3]);
  const qp = await PDFDocument.create();
  qp.addPage();
  const ms = await PDFDocument.create();
  ms.addPage();
  const qpBytes = await qp.save();
  const msBytes = await ms.save();

  const outBytes = await buildWorksheetPdf({
    items: [{ qpId: 'q1', qpBytes, qpRange: '1', msId: 'm1', msBytes, msRange: '1' }],
    layout: 'QMS',
    title: 'Test Packet',
    includeCover: true,
    includeBubbleSheet: true,
    bubbleCount: 20,
  });
  const outDoc = await PDFDocument.load(outBytes);
  // 1 cover + 1 QP + 1 MS + 1 bubble sheet = 4 pages
  assert.equal(outDoc.getPageCount(), 4);
});
