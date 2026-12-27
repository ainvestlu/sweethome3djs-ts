// Unit tests of the formats of the page, sh3djs/src/bridges/Format.ts, ParsePosition.ts, NumberFormat.ts, DecimalFormat.ts and IntegerFormat.ts (page-code wave, plan 3, Task 6):
// DecimalFormat.format rounds half even on the double's exact value, as java.text.DecimalFormat does (items 72 and 73 (a), defects 603 and 604), prints NaN and the
// infinities with no fraction digits (defect 606) and with no default locale prints the separators of Locale.ROOT (defect 605).
// Expected values: OpenJDK 21, tests/unit/fixtures/decimal-format/java-output.txt (the "#" lines are the program): every pattern the page builds (LengthUnit.js,
// HomeFurnitureDialog.ts), with grouping off and on, in the locales en, fr, de and the root locale, over doubles at exact ties, either side of them, powers of ten,
// subnormals, NaN and the infinities; NumberFormat.getIntegerInstance; a negative maximum of fraction digits and a maximum of 313.
// Two differences from Java are kept, plus one class of large doubles, asserted as ours with Java's value cited (ruling P3-T6-2, carry item 85): the grouping separator of
// French (Java's CLDR narrow no-break space U+202F, ours U+00A0), the positive prefix of +0 (Java prints "N 0.000", ours "0.000") and a double between 2^53 and 2^63 whose
// shortest digits are not the digits Java takes from FloatingDecimal's long path (50144348174390968 in Java, 50144348174390970 here).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const view = new DataView(new ArrayBuffer(8));
const bitsOf = (x) => { view.setFloat64(0, x); return view.getBigUint64(0).toString(16).padStart(16, '0'); };
const doubleOf = (bits) => { view.setBigUint64(0, BigInt(`0x${bits}`)); return view.getFloat64(0); };

const ROWS = readFileSync(new URL('../fixtures/decimal-format/java-output.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line !== '' && !line.startsWith('#'))
  .map((line) => {
    const [pattern, grouping, locale, bits, text] = line.split('\t');
    return { pattern, grouping: grouping === '1', locale, bits, x: doubleOf(bits), java: text.replace(/\\u([0-9a-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16))) };
  });
/** Java's text of a double in a configuration of the fixture. */
function java(pattern, grouping, locale, x) {
  const row = ROWS.find((r) => r.pattern === pattern && r.grouping === grouping && r.locale === locale && r.bits === bitsOf(x));
  assert.ok(row, `${pattern} ${grouping} ${locale} ${x} is in the fixture`);
  return row.java;
}

/** A page whose browser speaks English (the harness has no navigator). */
function loadPage() {
  const page = loadCore();
  page.navigator = { language: 'en' };
  return page;
}

/** The page's format of a configuration: its default locale set (the root locale: none at all) and the pattern, "integer" for IntegerFormat. */
function formatOf(page, pattern, grouping, locale) {
  page.window.defaultLocaleLanguageAndCountry = undefined;
  page.navigator = { language: '' };
  if (locale !== 'root') {
    page.Locales.setDefault(locale);
  }
  if (pattern === 'integer') {
    return page.NumberFormat.getIntegerInstance();
  }
  const format = new page.DecimalFormat(pattern.startsWith('max') ? (pattern === 'max-1' ? '0.##' : '0') : pattern);
  format.setGroupingUsed(grouping);
  if (pattern === 'max-1') format.setMaximumFractionDigits(-1);
  if (pattern === 'max313') format.setMaximumFractionDigits(313);
  return format;
}

/** What the page prints where it differs from Java, or null where it prints Java's text (ruling P3-T6-2). */
function kept(row) {
  const { pattern, grouping, locale, x } = row;
  const kinds = [];
  let ours = row.java;
  if (pattern.includes(';') && Object.is(x, 0)) {
    kinds.push('zero');
    ours = ours.replace(/^[NE] /, '');
  }
  if (grouping && locale === 'fr' && ours.includes('\u202f')) {
    kinds.push('fr');
    ours = ours.replace(/\u202f/g, '\xa0');
  }
  return { kinds, ours };
}

test('the fixture holds 15 800 rows: 60 configurations (7 patterns, grouping off and on, and the integer instance with none, each in 4 locales) of 263 doubles, and the 20 rows of the two maxima', () => {
  assert.equal(ROWS.length, 15800);
  assert.deepEqual([...new Set(ROWS.map((r) => r.pattern))], ['0', '0.#', '0.00#', '0.###', '0.##', 'N ##0.000;S ##0.000', 'E ##0.000;W ##0.000', 'integer', 'max-1', 'max313']);
});

test('DecimalFormat.format and IntegerFormat.format print what java.text.DecimalFormat prints, but the two kept differences (every row of the fixture)', () => {
  const page = loadPage();
  const counts = { fr: 0, zero: 0 };
  for (const row of ROWS) {
    const format = formatOf(page, row.pattern, row.grouping, row.locale);
    const difference = kept(row);
    for (const kind of difference.kinds) counts[kind]++;
    assert.equal(format.format(row.x), difference.ours, `${row.pattern} grouping=${row.grouping} ${row.locale} ${row.x} (Java: ${row.java})`);
  }
  assert.deepEqual(counts, { fr: 728, zero: 16 });
});

test('a double just below a tie of the last digit rounds down, as Java does: 51.235 is 51.23 (item 72, defect 603)', () => {
  const page = loadPage();
  // 51.235, 2.675, 1.005 and 0.045 are a hair below their tie: Java 51.23, 2.67, 1, 0.04 (the digits of the double, 51.2349999999999994..., not of its shortest text)
  const format = formatOf(page, '0.##', false, 'en');
  const texts = [51.235, 2.675, 1.005, 0.045].map((x) => format.format(x));
  assert.deepEqual(texts, ['51.23', '2.67', '1', '0.04']);
  assert.deepEqual(texts, [51.235, 2.675, 1.005, 0.045].map((x) => java('0.##', false, 'en', x)));
  // 1.45 is a hair below its tie (1.4499999999999999556): 1.4; 1.55 is a hair above (1.5500000000000000444): 1.6
  const tenths = formatOf(page, '0.#', false, 'en');
  assert.deepEqual([1.45, 1.55].map((x) => tenths.format(x)), ['1.4', '1.6']);
  assert.deepEqual([1.45, 1.55].map((x) => java('0.#', false, 'en', x)), ['1.4', '1.6']);
});

test('an exact tie rounds to the even digit, as Java does: 100.25 is 100.2, 0.125 is 0.12, 2.5 is 2 (item 73 (a), defect 604)', () => {
  const page = loadPage();
  const cases = [['0.#', 100.25, '100.2'], ['0.#', 100.75, '100.8'], ['0.##', 0.125, '0.12'], ['0.##', 0.375, '0.38'], ['0', 2.5, '2'], ['0', 3.5, '4'], ['0', 0.5, '0'],
    ['0', -2.5, '-2'], ['0.###', 12.0625, '12.062'], ['0.00#', 0.0625, '0.062'], ['N ##0.000;S ##0.000', -0.0625, 'S 0.062']];
  for (const [pattern, x, text] of cases) {
    assert.equal(java(pattern, false, 'en', x), text, `Java: ${pattern} ${x}`);
    assert.equal(formatOf(page, pattern, false, 'en').format(x), text, `${pattern} ${x}`);
  }
  // the integer instance: Java's NumberFormat.getIntegerInstance rounds half even too
  const integer = formatOf(page, 'integer', false, 'en');
  assert.deepEqual([2.5, 3.5, -0.5, 0.5, 1.5].map((x) => integer.format(x)), [2.5, 3.5, -0.5, 0.5, 1.5].map((x) => java('integer', false, 'en', x)));
  assert.deepEqual([2.5, 3.5, -0.5, 0.5, 1.5].map((x) => integer.format(x)), ['2', '4', '-0', '0', '2']);
});

test('NaN and the infinities print with no fraction digits, whatever the minimum: NaN, ∞, -∞ and N ∞ (defect 606)', () => {
  const page = loadPage();
  for (const [pattern, expected] of [['0.00#', ['NaN', '∞', '-∞']], ['N ##0.000;S ##0.000', ['NaN', 'N ∞', 'S ∞']]]) {
    const format = formatOf(page, pattern, false, 'en');
    const texts = [NaN, Infinity, -Infinity].map((x) => format.format(x));
    assert.deepEqual(texts, expected);
    assert.deepEqual(texts, [NaN, Infinity, -Infinity].map((x) => java(pattern, false, 'en', x)));
  }
});

test('with no default locale the separators are those of Locale.ROOT, "." and ",", not the text undefined (defect 605)', () => {
  const page = loadPage();
  const format = formatOf(page, '0.##', true, 'root');
  assert.equal(page.Locales.getDefault(), null);
  assert.equal(format.format(1234567.891), '1,234,567.89');
  assert.equal(java('0.##', true, 'root', 1234567.891), '1,234,567.89');
  // and the locale found again later is used: the format follows the default locale at each call
  page.Locales.setDefault('de');
  assert.equal(format.format(1234567.891), '1.234.567,89');
  page.window.defaultLocaleLanguageAndCountry = undefined;
  assert.equal(format.format(1234567.891), '1,234,567.89');
});

test('a value below 1e-3 whose only digit is 5 rounds down when that digit is the first one beyond the fraction kept, as DigitList.set does: 0.0005 at 3 digits is 0 (defect 607)', () => {
  // OpenJDK 21 DigitList.java, set(boolean, double, int, boolean): for -decimalAt == maximumDigits (fixed point) it calls shouldRoundUp(0, ...) on the digits of
  // FloatingDecimal.toJavaFormatString(), which for 5.0E-4 are "50" (E-notation below 1e-3 writes a digit after the point): the count is 2, so HALF_EVEN does not take the
  // exactness branch of a 5 that is the last digit (maximumDigits == count - 1) but scans for a non-zero digit after the 5, finds none and rounds down. The same digit "5"
  // in plain notation (0.005, count 1) is decided by the exact value of the double
  const page = loadPage();
  const at = (pattern, x) => formatOf(page, pattern, false, 'en').format(x);
  assert.deepEqual([5e-4, 5e-5, 5e-6].map((x) => at('0.###', x)), ['0', '0', '0']);
  assert.deepEqual([[0.0005, '0.###', '0'], [0.00005, '0.####', '0'], [0.005, '0.##', '0.01'], [0.0005001, '0.###', '0.001'], [5.000000000000001e-4, '0.###', '0.001']]
    .map(([x, pattern]) => at(pattern, x)), ['0', '0', '0.01', '0.001', '0.001']);
  // the rows of the fixture that carry it: the doubles 0.0005 and -0.0005 in every pattern with a maximum of 3, all locales; the 8 of the grouped "0.###" are Java's fast path (defect 609, next test)
  const rows = ROWS.filter((r) => Math.abs(r.x) === 0.0005 && /^(0\.00#|0\.###|[NE] ##0\.000;[SW] ##0\.000)$/.test(r.pattern));
  assert.equal(rows.length, 64);
  for (const row of rows) {
    assert.equal(formatOf(page, row.pattern, row.grouping, row.locale).format(row.x), row.java);
  }
});

test('a grouped format of exactly 0 to 3 fraction digits rounds 0.0005 up as Java\'s DecimalFormat.fastFormat does: 0.001, not DigitList.set\'s 0 (defect 609)', () => {
  // OpenJDK 21, DecimalFormat.checkAndSetFastPathStatus (measured: isFastPath by reflection after the first format, java.base/java.text opened): true for "#,##0.###" (also with a
  // prefix, a suffix or a negative subpattern, and "#,###.###"), false for "0.###" (grouping size 0), "#,##0.00#" (minimum 2), "#,##0.##", a minimum of 1 and exponents; its format of
  // 0.0005 is 0.001 and of -0.0005 -0.001, where DigitList.set's is 0 (defect 607). The fast path equals the slow one elsewhere (200 000 random values of a review)
  const page = loadPage();
  const rows = ROWS.filter((r) => Math.abs(r.x) === 0.0005 && r.grouping && r.pattern === '0.###');
  assert.equal(rows.length, 8);
  for (const row of rows) {
    assert.equal(formatOf(page, row.pattern, row.grouping, row.locale).format(row.x), row.java);
  }
  const grouped = formatOf(page, '0.###', true, 'en');
  assert.deepEqual([0.0005, -0.0005, 0.00049, 0.0015, 2147483647.5].map((x) => grouped.format(x)), ['0.001', '-0.001', '0', '0.002', '2,147,483,647.5']);
  // not eligible: ungrouped, a minimum of 1, 2 fraction digits (Java: 0, 0.0 and 0.00)
  assert.equal(formatOf(page, '0.###', false, 'en').format(0.0005), '0');
  const minOne = formatOf(page, '0.###', true, 'en');
  minOne.setMinimumFractionDigits(1);
  assert.equal(minOne.format(0.0005), '0.0');
  assert.equal(formatOf(page, '0.##', true, 'en').format(0.0005), '0');
});

test('an integer double from 2^53 to 2^63 may print other low digits than Java, which takes them from FloatingDecimal\'s long path (kept, ruling P3-T6-2, carry item 85)', () => {
  const page = loadPage();
  const format = formatOf(page, '0.##', false, 'en');
  // Java (OpenJDK 21, DecimalFormat("0.##") on Locale.ROOT): 50144348174390968 and 2^62 is 4611686018427387900; ours are the shortest digits, padded with zeros
  assert.equal(format.format(50144348174390968), '50144348174390970');
  assert.equal(format.format(4611686018427387904), '4611686018427388000');
  // where the long path gives the shortest digits too, Java's text is ours
  assert.deepEqual([9007199254740993, 123456789012345678, 9223372036854775807, 1e17, 3e22].map((x) => format.format(x)),
    ['9007199254740992', '123456789012345680', '9223372036854776000', '100000000000000000', '30000000000000000000000']);
});

test('the default format (no pattern) is Java\'s 0.## with no grouping', () => {
  const page = loadPage();
  page.Locales.setDefault('en');
  const format = new page.DecimalFormat();
  assert.equal(format.isGroupingUsed(), false);
  assert.deepEqual([format.getMinimumFractionDigits(), format.getMaximumFractionDigits()], [0, 2]);
  for (const row of ROWS.filter((r) => r.pattern === '0.##' && !r.grouping && r.locale === 'en')) {
    assert.equal(format.format(row.x), row.java, `${row.x}`);
  }
  assert.equal(format.format(null), '');
  assert.equal(format.format(undefined), '');
  // the integer format too
  assert.equal(page.NumberFormat.getIntegerInstance().format(null), '');
});

test('the separators come from the default locale: bg cs de el es fi fr hu in it nl pl pt ru sl sr sv uk vi, ar, and the others', () => {
  const page = loadPage();
  const format = new page.DecimalFormat('0.##');
  format.setGroupingUsed(true);
  const texts = {};
  for (const locale of ['en', 'en_US', 'fr', 'fr_CA', 'de', 'es', 'ar', 'ar_EG', 'ru', 'pt_BR', 'ja']) {
    page.Locales.setDefault(locale);
    texts[locale] = format.format(1234567.5);
  }
  assert.deepEqual(texts, { en: '1,234,567.5', en_US: '1,234,567.5', fr: '1\xa0234\xa0567,5', fr_CA: '1\xa0234\xa0567,5', de: '1.234.567,5', es: '1.234.567,5',
    ar: '1٬234٬567٫5', ar_EG: '1٬234٬567٫5', ru: '1\xa0234\xa0567,5', pt_BR: '1.234.567,5', ja: '1,234,567.5' });
});

test('grouping puts a separator before each three digits of the integer part, in a negative number and a prefixed one too', () => {
  const page = loadPage();
  page.Locales.setDefault('en');
  const format = new page.DecimalFormat('0.##');
  format.setGroupingUsed(true);
  assert.deepEqual([1, 12, 123, 1234, -1234, 123456, 1234567, -1234567.25, 100000000].map((x) => format.format(x)),
    ['1', '12', '123', '1,234', '-1,234', '123,456', '1,234,567', '-1,234,567.25', '100,000,000']);
  const latitude = new page.DecimalFormat('N ##0.000;S ##0.000');
  latitude.setGroupingUsed(true);
  assert.deepEqual([1234.5, -1234.5].map((x) => latitude.format(x)), ['N 1,234.500', 'S 1,234.500']);
});

test('a negative maximum of fraction digits is read as 0, and a maximum of 313 reaches the subnormals, as Java\'s (OpenJDK 21; both threw a RangeError before: defect 608)', () => {
  const page = loadPage();
  for (const row of ROWS.filter((r) => r.pattern === 'max-1' || r.pattern === 'max313')) {
    assert.equal(formatOf(page, row.pattern, row.grouping, row.locale).format(row.x), row.java, `${row.pattern} ${row.x}`);
  }
});

test('a minimum of fraction digits above the maximum, and a maximum of 1000, print as Java\'s do instead of throwing the RangeError of Intl (defect 608)', () => {
  // OpenJDK 21, DecimalFormat("0.##") on Locale.ROOT: setMinimumFractionDigits(5) then format(1.5) is 1.50000; setMaximumFractionDigits(1) then setMinimumFractionDigits(3) is
  // 1.500; setMaximumFractionDigits(1000) is 1.5 (the getters: defect 610, next test)
  const page = loadPage();
  const make = () => new page.DecimalFormat('0.##');
  const a = make();
  a.setMinimumFractionDigits(5);
  assert.equal(a.format(1.5), '1.50000');
  const b = make();
  b.setMaximumFractionDigits(1);
  b.setMinimumFractionDigits(3);
  assert.equal(b.format(1.5), '1.500');
  const c = make();
  c.setMaximumFractionDigits(1000);
  assert.equal(c.format(1.5), '1.5');
});

test('the fraction-digit setters keep the minimum at or below the maximum and read a negative value as 0, as Java\'s NumberFormat does (defect 610)', () => {
  // OpenJDK 21, DecimalFormat("0.##") on Locale.ROOT, getMinimum / getMaximum after each call: setMinimumFractionDigits(5) 5 5; setMaximumFractionDigits(1) 1 1;
  // setMaximumFractionDigits(-1) 0 0; setMinimumFractionDigits(-3) 0 0; setMaximumFractionDigits(1000) 0 1000. Before: each getter answered the value set (5 2, 5 1, 5 -1, -3 -1, -3 1000)
  const page = loadPage();
  const format = new page.DecimalFormat('0.##');
  const state = () => `${format.getMinimumFractionDigits()} ${format.getMaximumFractionDigits()}`;
  const seen = [];
  format.setMinimumFractionDigits(5);
  seen.push(state());
  format.setMaximumFractionDigits(1);
  seen.push(state());
  format.setMaximumFractionDigits(-1);
  seen.push(state());
  format.setMinimumFractionDigits(-3);
  seen.push(state());
  format.setMaximumFractionDigits(1000);
  seen.push(state());
  assert.deepEqual(seen, ['5 5', '1 1', '0 0', '0 0', '0 1000']);
});

test('a minimum of fraction digits is printed at most 340 times, as Java\'s DecimalFormat caps it, while the getters answer the value set (defect 621)', () => {
  // OpenJDK 21, DecimalFormat("0.##") on Locale.ROOT, setMinimumFractionDigits(n) then format(1.5): n = 339 prints "1." and 339 digits, 340 and 341 and 400 and 1000
  // print "1." and 340 digits (the text is 342 characters), and getMinimum / getMaximumFractionDigits answer n n for each; setMaximumFractionDigits(400) then
  // setMinimumFractionDigits(400) then format(0.25) is 342 characters too; setMinimumFractionDigits(341) then format(-2) is "-2." and 340 zeros (343 characters).
  // Before: n digits (400 for 400)
  const page = loadPage();
  const fractionOf = (text) => text.length - text.indexOf('.') - 1;
  const seen = [];
  for (const n of [339, 340, 341, 400, 1000]) {
    const format = new page.DecimalFormat('0.##');
    format.setMinimumFractionDigits(n);
    const text = format.format(1.5);
    seen.push([n, text.length, fractionOf(text), format.getMinimumFractionDigits(), format.getMaximumFractionDigits()]);
  }
  assert.deepEqual(seen, [[339, 341, 339, 339, 339], [340, 342, 340, 340, 340], [341, 342, 340, 341, 341], [400, 342, 340, 400, 400], [1000, 342, 340, 1000, 1000]]);
  const both = new page.DecimalFormat('0.##');
  both.setMaximumFractionDigits(400);
  both.setMinimumFractionDigits(400);
  assert.equal(both.format(0.25).length, 342);
  const negative = new page.DecimalFormat('0.##');
  negative.setMinimumFractionDigits(341);
  const text = negative.format(-2);
  assert.equal(text.length, 343);
  assert.equal(text, `-2.${'0'.repeat(340)}`);
});

test('the pattern gives the fraction digits and the prefixes: 0 none, 0.# up to one, 0.00# two to three, a minimum above the default maximum raises the maximum', () => {
  const page = loadPage();
  const digits = (pattern) => { const f = new page.DecimalFormat(pattern); return [f.getMinimumFractionDigits(), f.getMaximumFractionDigits()]; };
  assert.deepEqual([digits('0'), digits('0.#'), digits('0.00#'), digits('0.###'), digits('0.##'), digits('0.000'), digits('0.0000'), digits(''), digits('   '), digits()],
    [[0, 0], [0, 1], [2, 3], [0, 3], [0, 2], [3, 3], [4, 4], [0, 2], [0, 2], [0, 2]]);
  // the prefixes of a pattern with two parts, and of one with one part (a lone "-" before the digits is not a prefix: no 0 or # before it)
  const both = new page.DecimalFormat('N ##0.000;S ##0.000');
  const one = new page.DecimalFormat('E ##0.0');
  page.Locales.setDefault('en');
  assert.deepEqual([both.format(5), both.format(-5), one.format(5), one.format(-5)], ['N 5.000', 'S 5.000', 'E 5.0', 'E 5.0']);
});

test('parse reads a number with the separators of the locale and the prefixes of the pattern, and moves the position; IntegerFormat reads digits only', () => {
  const page = loadPage();
  page.Locales.setDefault('en');
  const latitude = new page.DecimalFormat('N ##0.000;S ##0.000');
  const parse = (format, text, start = 0) => { const position = new page.ParsePosition(start); const value = format.parse(text, position); return [value, position.getIndex()]; };
  // the prefix is not counted in the index (ours: Java's index would be 6)
  assert.equal(parse(latitude, 'N 12.5')[0], 12.5);
  assert.equal(parse(latitude, 'S 12.5')[0], -12.5);
  assert.deepEqual(parse(latitude, '-12.5xyz'), [-12.5, 5]);
  assert.deepEqual(parse(latitude, '.5'), [0.5, 2]);
  assert.deepEqual(parse(latitude, 'abc'), [null, 0]);
  assert.deepEqual(parse(latitude, 'x 12', 2), [12, 4]);
  page.Locales.setDefault('fr');
  assert.deepEqual(parse(new page.DecimalFormat('0.##'), '3,25 m'), [3.25, 4]);
  const integer = page.NumberFormat.getIntegerInstance();
  assert.deepEqual(parse(integer, '12.5'), [12, 2]);
  assert.deepEqual(parse(integer, 'x'), [null, 0]);
});

test('Format.parse reads a date, an integer or a float; parseObject needs the whole text unless it is given a position', () => {
  const page = loadPage();
  const format = new page.Format();
  assert.equal(format.format(12.5), '12.5');
  assert.equal(format.parse('2020-01-02'), Date.parse('2020-01-02'));
  const apples = new page.ParsePosition(0);
  assert.equal(format.parse('12 apples', apples), 12);
  assert.equal(apples.getIndex(), 9);
  assert.equal(format.parse('Infinity', new page.ParsePosition(0)), Infinity);
  // from the position: the text before it is not read
  assert.equal(format.parse('x 12 apples', new page.ParsePosition(2)), 12);
  assert.equal(format.parse('xyz', new page.ParsePosition(0)), null);
  assert.throws(() => format.parse('xyz'), (ex) => ex instanceof page.ParseError && ex.errorOffset === 0);
  assert.equal(format.parseObject('2020-01-02'), Date.parse('2020-01-02'));
  assert.equal(format.parseObject('12 apples'), 12);
  assert.equal(format.parseObject('12 apples', new page.ParsePosition(0)), 12);
  // a format that does not read the whole text: no position, a ParseError at the index it stopped; a position, the number and the index
  const decimal = new page.DecimalFormat('0.##');
  assert.equal(decimal.parseObject('12.5'), 12.5);
  assert.throws(() => decimal.parseObject('12.5 m'), (ex) => ex instanceof page.ParseError && ex.errorOffset === 4);
  const position = new page.ParsePosition(0);
  assert.equal(decimal.parseObject('12.5 m', position), 12.5);
  assert.equal(position.getIndex(), 4);
});

test('ParsePosition keeps an index and an error index, -1 at first; NumberFormat keeps its grouping and fraction digits and makes the integer and currency instances; clone copies the settings', () => {
  const page = loadPage();
  const position = new page.ParsePosition(3);
  assert.deepEqual([position.getIndex(), position.getErrorIndex()], [3, -1]);
  position.setIndex(5);
  position.setErrorIndex(2);
  assert.deepEqual([position.getIndex(), position.getErrorIndex()], [5, 2]);
  const format = new page.DecimalFormat('0.##');
  format.setGroupingUsed(true);
  format.setMinimumFractionDigits(1);
  format.setMaximumFractionDigits(4);
  const clone = format.clone();
  format.setMaximumFractionDigits(1);
  assert.deepEqual([clone.isGroupingUsed(), clone.getMinimumFractionDigits(), clone.getMaximumFractionDigits(), clone instanceof page.DecimalFormat], [true, 1, 4, true]);
  assert.ok(page.NumberFormat.getIntegerInstance() instanceof page.IntegerFormat);
  assert.ok(page.NumberFormat.getCurrencyInstance() instanceof page.CurrencyFormat);
});

test('CurrencyFormat uses the browser\'s currency format, and the code beside a DecimalFormat\'s digits where the browser refuses it, before the number in English and after it elsewhere', () => {
  const page = loadPage();
  const currency = page.NumberFormat.getCurrencyInstance();
  assert.equal(currency.getCurrency(), 'USD');
  assert.equal(currency.isGroupingUsed(), true);
  page.Locales.setDefault('en_US');
  assert.equal(currency.format(1234.5), '$1,234.50');
  currency.setCurrency('EUR');
  page.Locales.setDefault('fr_FR');
  assert.equal(currency.format(1234.5), intlText(1234.5, 'fr-FR', 'EUR'));
  // a browser that refuses the currency, or has no default locale
  page.Intl = { NumberFormat: function () { throw new RangeError('Invalid currency code'); } };
  page.Locales.setDefault('fr_FR');
  assert.equal(currency.format(1234.5678), '1\u00a0234,57 EUR');
  page.Locales.setDefault('en_GB');
  assert.equal(currency.format(1234.5), 'EUR1,234.50');
  page.window.defaultLocaleLanguageAndCountry = undefined;
  page.navigator = { language: '' };
  assert.equal(currency.format(1234.5), 'EUR1,234.50');
});

/** What the engine's Intl makes of a price. */
function intlText(number, locale, code) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(number);
}

test('the helpers of NumberFormat, formatDigits (once toLocaleStringUniversal) and parseLocalizedNumber, are members of NumberFormat and no global (P3-T1-3, P3-T6-7)', () => {
  const page = loadPage();
  for (const name of ['toLocaleStringUniversal', 'formatDigits', 'parseLocalizedNumber']) {
    assert.equal(page[name], undefined, name);
  }
  assert.equal(page.NumberFormat.toLocaleStringUniversal, undefined);
  assert.equal(typeof page.NumberFormat.formatDigits, 'function');
  assert.equal(typeof page.NumberFormat.parseLocalizedNumber, 'function');
});

test('Floats.compareDecimal compares a decimal with the exact value of a double: below, equal and above, for normal, subnormal and large doubles', () => {
  const { Floats } = loadPage();
  assert.deepEqual([['5123', 2, 51.235], ['51', 2, 51], ['1', 1, 0.5], ['5', 0, 0.5], ['125', 0, 0.125], ['1', -323, 1e-323], ['1', 22, 1e21], ['1', 22, 1e22]]
    .map(([digits, decimalAt, x]) => Floats.compareDecimal(digits, decimalAt, x)), [-1, 0, 1, 0, 0, -1, 0, -1]);
});
