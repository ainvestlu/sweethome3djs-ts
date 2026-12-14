// Unit tests of the java.util.UUID bridge of the page, Uuids of sh3djs/src/bridges/Uuids.ts (page-code wave, plan 3, Task 3): a random version 4 identifier. Expected
// values: OpenJDK 21's UUID.randomUUID() (version 4, variant 2, 36 lowercase hexadecimal characters as 8-4-4-4-12), counted over 1000 identifiers by the
// program in the "#" lines of tests/unit/fixtures/uuid/random-uuid.txt. The identifier is the browser's crypto.randomUUID() when it has one, else made from
// Math.random.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { Uuids } = page;
const java = Object.fromEntries(readFileSync(new URL('../fixtures/uuid/random-uuid.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#')).map((line) => [line.slice(0, line.lastIndexOf(' ')), Number(line.slice(line.lastIndexOf(' ') + 1))]));

/** The counts Java prints for 1000 identifiers, for 1000 identifiers of the bridge. */
const counts = () => {
  const ids = Array.from({ length: 1000 }, () => Uuids.randomUUID());
  return {
    'version 4': ids.filter((id) => id[14] === '4').length,
    'variant 2': ids.filter((id) => '89ab'.includes(id[19])).length,
    'length 36': ids.filter((id) => id.length === 36).length,
    'lowercase hex 8-4-4-4-12': ids.filter((id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)).length,
  };
};

test('Uuids.randomUUID makes version 4, variant 2 identifiers as UUID.randomUUID does (OpenJDK 21), without crypto.randomUUID', () => {
  page.crypto = undefined;
  assert.deepEqual(counts(), java);
  assert.notEqual(Uuids.randomUUID(), Uuids.randomUUID());
});

test('Uuids.randomUUID gives the identifier of crypto.randomUUID when the browser has it, and makes its own when crypto has none or no randomUUID', () => {
  page.crypto = { randomUUID: () => '00000000-0000-4000-8000-000000000001' };
  assert.equal(Uuids.randomUUID(), '00000000-0000-4000-8000-000000000001');
  page.crypto = {};
  assert.deepEqual(counts(), java);
  page.crypto = undefined;
});
