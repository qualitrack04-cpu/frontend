import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parsePagedResponse,
  extractListItems,
  buildPaginationParams,
  getAllPages,
} from '../src/shared/api/pagination.ts';

test('pagination reads case-insensitive headers', () => {
  const result = parsePagedResponse({
    data: [{ id: 1 }],
    headers: {
      'X-Total-Count': '21',
      'X-Total-Pages': '3',
      'X-Current-Page': '2',
      'X-Page-Size': '10',
    },
  });

  assert.deepEqual(result, {
    items: [{ id: 1 }],
    totalCount: 21,
    totalPages: 3,
    currentPage: 2,
    pageSize: 10,
  });
});

test('pagination supports wrapped responses', () => {
  const result = parsePagedResponse({
    data: { total: 25, data: [{ id: 1 }] },
    headers: {},
  }, 2, 10);

  assert.equal(result.totalCount, 25);
  assert.equal(result.totalPages, 3);
  assert.equal(result.currentPage, 2);
});

test('empty pagination remains valid', () => {
  const result = parsePagedResponse({
    data: [],
    headers: { 'x-total-count': '0' },
  });

  assert.equal(result.totalCount, 0);
  assert.equal(result.totalPages, 0);
  assert.deepEqual(result.items, []);
});

test('missing metadata fails explicitly', () => {
  assert.throws(
    () => parsePagedResponse({ data: [], headers: {} }),
    /Pagination metadata/
  );
});

test('legacy response extraction remains compatible', () => {
  const items = [{ id: 1 }];

  assert.deepEqual(extractListItems(items), items);
  assert.deepEqual(extractListItems({ data: items }), items);
  assert.deepEqual(extractListItems({ items }), items);
});

test('pagination parameters remain optional', () => {
  assert.deepEqual(buildPaginationParams(), {});
  assert.deepEqual(
    buildPaginationParams({ pageNumber: 2, pageSize: 10 }),
    { pageNumber: 2, pageSize: 10 }
  );
});

test('getAllPages preserves order and deduplicates IDs', async () => {
  const calls = [];

  const result = await getAllPages(async (page, size) => {
    calls.push([page, size]);

    return {
      items: page === 1
        ? [{ id: 1 }, { id: 2 }]
        : [{ id: 2 }, { id: 3 }],
      totalCount: 3,
      totalPages: 2,
      currentPage: page,
      pageSize: size,
    };
  }, { pageSize: 2 });

  assert.deepEqual(calls, [[1, 2], [2, 2]]);
  assert.deepEqual(result.items, [
    { id: 1 }, { id: 2 }, { id: 3 },
  ]);
  assert.equal(result.totalCount, 3);
});

test('getAllPages respects backend page size limit', async () => {
  await getAllPages(async (page, size) => {
    assert.equal(size, 100);

    return {
      items: [],
      totalCount: 0,
      totalPages: 0,
      currentPage: page,
      pageSize: size,
    };
  }, { pageSize: 500 });
});

test('getAllPages rejects excessive pagination', async () => {
  await assert.rejects(
    getAllPages(async (page, size) => ({
      items: [{ id: page }],
      totalCount: 1000,
      totalPages: 1000,
      currentPage: page,
      pageSize: size,
    }), { maxPages: 2 }),
    /Too many pages/
  );
});
