// Unit tests of the Currency bridge (sh3djs/src/bridges/Currency.ts) (viewcontroller wave, plan 3, Task 6, defect 429): java.util.Currency.getInstance(String).getDefaultFractionDigits().
// Expected values: tests/unit/fixtures/currency/fraction-digits.txt, printed by OpenJDK 21 (its # lines are the program): the 233 codes from AAA to ZZZ that
// getInstance accepts with their default fraction digits, and what it throws for the probes and for null.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadCore } from '../support/core.mjs';

const { Currency } = loadCore();
const lines = fs.readFileSync(new URL('../fixtures/currency/fraction-digits.txt', import.meta.url), 'utf8').split('\n').filter((line) => !line.startsWith('#') && line !== '');

test('Currency.getInstance gives the default fraction digits of each of the 233 codes OpenJDK 21 accepts, and refuses the 17343 other codes of three upper case letters (java.util.Currency)', () => {
  const codes = lines.filter((line) => /^[A-Z]{3} -?[0-9]+$/.test(line));
  assert.equal(codes.length, 233);
  const valid = new Set();
  for (const line of codes) {
    const [code, digits] = line.split(' ');
    assert.equal(Currency.getInstance(code).getDefaultFractionDigits(), Number(digits), code);
    valid.add(code);
  }
  let refused = 0;
  for (const a of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    for (const b of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        if (!valid.has(a + b + c)) {
          assert.throws(() => Currency.getInstance(a + b + c), (ex) => ex.message === `The input currency code: "${a + b + c}" is not a valid ISO 4217 code`);
          refused++;
        }
      }
    }
  }
  assert.equal(refused, 17343);
});

test('Currency.getInstance throws the exceptions of the probes: a length other than 3, a country code that is not two upper case letters, a code not in the table (java.util.Currency)', () => {
  const probes = lines.filter((line) => line.startsWith("probe '"));
  assert.equal(probes.length, 19);
  for (const line of probes) {
    const match = /^probe '(.*)' (.*)$/.exec(line);
    const code = match[1];
    if (match[2].startsWith('IllegalArgumentException ')) {
      assert.throws(() => Currency.getInstance(code), (ex) => ex.message === match[2].slice('IllegalArgumentException '.length) && ex.constructor.name === 'IllegalArgumentError', code);
    } else {
      assert.equal(Currency.getInstance(code).getDefaultFractionDigits(), Number(match[2]), code);
    }
  }
});

test('Currency.getInstance(null) throws the NullPointerException of OpenJDK 21 (a TypeError in the core)', () => {
  const line = lines.find((l) => l.startsWith('probe null '));
  assert.equal(line, 'probe null NullPointerException Cannot invoke "Object.hashCode()" because "key" is null');
  assert.throws(() => Currency.getInstance(null), (ex) => ex.constructor.name === 'TypeError' && ex.message === 'Cannot invoke "Object.hashCode()" because "key" is null');
});
