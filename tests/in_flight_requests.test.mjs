import test from 'node:test';
import assert from 'node:assert/strict';
import { InFlightRequests } from '../src/shared/api/in_flight_requests.ts';

test('100 concurrent identical requests use one factory', async () => {
  const requests = new InFlightRequests();
  let calls = 0;

  const factory = async () => {
    calls++;
    return [{ id: 1, name: 'Open' }];
  };

  const results = await Promise.all(
    Array.from({ length: 100 }, () =>
      requests.run('session-a:statuses', factory)
    )
  );

  assert.equal(calls, 1);

  for (const result of results) {
    assert.deepEqual(result, [{ id: 1, name: 'Open' }]);
  }
});

test('different keys are isolated', async () => {
  const requests = new InFlightRequests();
  let calls = 0;

  const factory = async () => ++calls;

  const results = await Promise.all([
    requests.run('session-a:categories', factory),
    requests.run('session-b:categories', factory),
    requests.run('session-a:statuses', factory),
  ]);

  assert.equal(calls, 3);
  assert.deepEqual(results, [1, 2, 3]);
});

test('completed responses are not cached', async () => {
  const requests = new InFlightRequests();
  let calls = 0;
  const factory = async () => ++calls;

  assert.equal(await requests.run('key', factory), 1);
  assert.equal(await requests.run('key', factory), 2);
});

test('failed requests can be retried', async () => {
  const requests = new InFlightRequests();

  await assert.rejects(
    requests.run('key', async () => {
      throw new Error('Network failure');
    }),
    /Network failure/
  );

  assert.equal(
    await requests.run('key', async () => 'success'),
    'success'
  );
});

test('clear prevents reuse of an older pending request', async () => {
  const requests = new InFlightRequests();

  let finishOld;
  let finishNew;

  const oldRequest = requests.run('key', () =>
    new Promise(resolve => { finishOld = resolve; })
  );

  await Promise.resolve();

  requests.clear();

  const newRequest = requests.run('key', () =>
    new Promise(resolve => { finishNew = resolve; })
  );

  await Promise.resolve();

  finishOld('old');
  assert.equal(await oldRequest, 'old');

  const joined = requests.run('key', async () => 'unexpected');

  assert.equal(joined, newRequest);

  finishNew('new');

  assert.equal(await newRequest, 'new');
  assert.equal(await joined, 'new');
});

test('synchronous factory failure does not poison the key', async () => {
  const requests = new InFlightRequests();

  await assert.rejects(
    requests.run('key', () => {
      throw new Error('Failure');
    }),
    /Failure/
  );

  assert.equal(await requests.run('key', async () => 42), 42);
});
