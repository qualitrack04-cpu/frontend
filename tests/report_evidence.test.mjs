import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildEvidenceTargets,
  isPdfEvidence,
  loadReportEvidence,
} from '../src/features/audits/hooks/report_evidence.ts';

test('maps PASS evidence and findings to correct checklist', () => {
  const targets = buildEvidenceTargets(
    [
      { id: 'r1', checklistItemId: 'a', isPassed: true },
      { id: 'r2', checklistItemId: 'b', isPassed: false },
    ],
    [
      { id: 'f1', checklistItemId: 'b' },
      { id: 'f2', checklistItemId: 'b' },
      { id: 'f3', checklistItemId: 'outside' },
      { id: 'f4', checklistItemId: null },
    ],
    ['a', 'b'],
  );

  assert.deepEqual(targets, [
    { itemId: 'a', source: 'response', sourceId: 'r1' },
    { itemId: 'b', source: 'finding', sourceId: 'f1' },
    { itemId: 'b', source: 'finding', sourceId: 'f2' },
  ]);
});

test('recognizes PDF names and signed PDF URLs', () => {
  assert.equal(isPdfEvidence({
    fileName: 'Evidence.PDF', url: '/file',
  }), true);

  assert.equal(isPdfEvidence({
    fileName: 'Evidence', url: '/file.pdf?token=abc',
  }), true);

  assert.equal(isPdfEvidence({
    fileName: 'photo.jpg', url: '/photo.jpg',
  }), false);
});

test('partial request failure preserves successful evidence', async () => {
  const targets = [
    { itemId: 'a', source: 'response', sourceId: 'r1' },
    { itemId: 'b', source: 'finding', sourceId: 'f1' },
    { itemId: 'b', source: 'finding', sourceId: 'f2' },
  ];

  const result = await loadReportEvidence(targets, async (target) => {
    if (target.sourceId === 'f1') throw new Error('Network error');

    return [
      { id: 'same', fileName: 'photo.jpg', url: '/photo.jpg' },
      { id: 'same', fileName: 'photo.jpg', url: '/photo.jpg' },
    ];
  });

  assert.equal(result.failed, 1);
  assert.equal(result.byItem.get('a').length, 1);
  assert.equal(result.byItem.get('b').length, 1);

  assert.notEqual(
    result.byItem.get('a')[0].key,
    result.byItem.get('b')[0].key,
  );
});

test('limits concurrent evidence requests to six', async () => {
  let active = 0;
  let peak = 0;

  const targets = Array.from({ length: 20 }, (_, i) => ({
    itemId: String(i),
    source: 'response',
    sourceId: String(i),
  }));

  const result = await loadReportEvidence(targets, async () => {
    active++;
    peak = Math.max(peak, active);

    await new Promise((resolve) => setTimeout(resolve, 5));

    active--;
    return [];
  });

  assert.equal(peak, 6);
  assert.equal(result.failed, 0);
});

test('aborted requests do not start subsequent batches', async () => {
  const controller = new AbortController();
  let calls = 0;

  const targets = Array.from({ length: 12 }, (_, i) => ({
    itemId: String(i),
    source: 'response',
    sourceId: String(i),
  }));

  const result = await loadReportEvidence(
    targets,
    async () => {
      calls++;
      controller.abort();
      return [{ id: '1', url: '/photo.jpg' }];
    },
    controller.signal,
  );

  assert.ok(calls <= 6);
  assert.equal(result.byItem.size, 0);
});

test('empty evidence targets require no requests', async () => {
  const result = await loadReportEvidence([], async () => {
    throw new Error('Unexpected request');
  });

  assert.equal(result.byItem.size, 0);
  assert.equal(result.failed, 0);
});
