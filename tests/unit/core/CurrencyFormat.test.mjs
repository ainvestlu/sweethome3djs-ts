// Unit test of the fallback of the page's CurrencyFormat (sh3djs/src/bridges/CurrencyFormat.ts), used when Intl cannot format a currency: its fraction digits are those of
// java.util.Currency through the Currency bridge (viewcontroller wave, plan 3, Task 6 fix round 1), not a list of two codes.
// Expected values: tests/unit/fixtures/currency/fraction-digits.txt (OpenJDK 21): JPY 0, KRW 0, KWD 3, EUR 2, XAU and XXX -1 (a pseudo-currency, shown with two digits as Intl and Java's DecimalFormat.setCurrency, which leaves the digits alone, show them:
// OpenJDK 21 prints XAU1,234.57 with minimum = maximum = 2); an unknown code shows two.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

test('CurrencyFormat falls back to the fraction digits of Currency when Intl refuses the currency', () => {
  const page = loadCore();
  page.Locales.setDefault('en');
  // an engine whose Intl.NumberFormat refuses every currency
  page.Intl = { NumberFormat: function () { throw new RangeError('Invalid currency code'); } };
  const text = (code) => {
    const format = page.NumberFormat.getCurrencyInstance();
    format.setCurrency(code);
    return format.format(1234.5678);
  };
  assert.equal(text('JPY'), 'JPY1,235');
  assert.equal(text('KRW'), 'KRW1,235');
  assert.equal(text('KWD'), 'KWD1,234.568');
  assert.equal(text('EUR'), 'EUR1,234.57');
  assert.equal(text('XAU'), 'XAU1,234.57');
  assert.equal(text('XXX'), 'XXX1,234.57');
  assert.equal(text('ZZ'), 'ZZ1,234.57');
});
