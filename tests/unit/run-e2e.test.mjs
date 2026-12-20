// Unit tests of bin/lib/run-e2e.mjs: how the spec files are shared out among the e2e shards, and the two constants it repeats from tests/e2e/support/constants.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { E2E_FIRST_PORT, E2E_SHARDS, SPEC_SECONDS, busyPorts, partitionSpecs } from '../../bin/lib/run-e2e.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SPECS = readdirSync(join(ROOT, 'tests/e2e')).filter((file) => file.endsWith('.spec.ts'));

test('the shard count and the first port are the ones of tests/e2e/support/constants.ts', () => {
  const constants = readFileSync(join(ROOT, 'tests/e2e/support/constants.ts'), 'utf8');
  assert.equal(Number(constants.match(/E2E_FIRST_PORT = (\d+);/)[1]), E2E_FIRST_PORT);
  assert.equal(Number(constants.match(/E2E_SHARDS = (\d+);/)[1]), E2E_SHARDS);
  assert.ok(E2E_FIRST_PORT >= 8320 && E2E_FIRST_PORT + E2E_SHARDS - 1 <= 8323, 'the ports the suite may use are 8320 to 8323');
});

test('partitionSpecs: every file in exactly one list, the longest ones apart, ties and unknown files (5 s) placed the same way every time', () => {
  const lists = partitionSpecs(['a', 'b', 'c', 'd', 'e', 'new'], { a: 10, b: 9, c: 3, d: 3, e: 1 }, 3);
  assert.deepEqual(lists, [['a'], ['b', 'e'], ['c', 'd', 'new']]);
  assert.deepEqual([...lists.flat()].sort(), ['a', 'b', 'c', 'd', 'e', 'new']);
  assert.deepEqual(lists, partitionSpecs(['new', 'e', 'd', 'c', 'b', 'a'], { a: 10, b: 9, c: 3, d: 3, e: 1 }, 3));
  assert.deepEqual(partitionSpecs(['x', 'y'], {}, 4), [['x'], ['y'], [], []]);
});

test('the real spec files: every one is in exactly one shard, no shard is empty, and the table of seconds names no file that is gone', () => {
  assert.ok(SPECS.length >= E2E_SHARDS);
  const lists = partitionSpecs(SPECS, SPEC_SECONDS, E2E_SHARDS);
  assert.deepEqual([...lists.flat()].sort(), [...SPECS].sort());
  assert.ok(lists.every((list) => list.length > 0));
  for (const file of Object.keys(SPEC_SECONDS)) assert.ok(SPECS.includes(file), `${file} is in SPEC_SECONDS and is not a spec file`);
  const totals = lists.map((list) => list.reduce((sum, file) => sum + (SPEC_SECONDS[file] ?? 5), 0));
  assert.ok(Math.max(...totals) - Math.min(...totals) <= 8, `the shards take ${totals.join(', ')} s`);
});

test('busyPorts names the ports something listens on, and only those', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    assert.deepEqual(await busyPorts([port]), [port]);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  assert.deepEqual(await busyPorts([port]), []);
});
