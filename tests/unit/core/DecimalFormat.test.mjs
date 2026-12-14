// Unit tests of the formats of the page, sh3djs/src/bridges/Format.ts, ParsePosition.ts, NumberFormat.ts, DecimalFormat.ts and IntegerFormat.ts (page-code wave, plan 3, Task 6):
// DecimalFormat.format rounds half even on the double's exact value, as java.text.DecimalFormat does (items 72 and 73 (a), defects 603 and 604), prints NaN and the
// infinities with no fraction digits (defect 606) and with no default locale prints the separators of Locale.ROOT (defect 605).
// Expected values: OpenJDK 21, tests/unit/fixtures/decimal-format/java-output.txt (the "#" lines are the program): every pattern the page builds (LengthUnit.js,
// JSViewFactory.js), with grouping off and on, in the locales en, fr, de and the root locale, over doubles at exact ties, either side of them, powers of ten,
// subnormals, NaN and the infinities; NumberFormat.getIntegerInstance; a negative maximum of fraction digits and a maximum of 313.
// Three differences from Java are kept, asserted as ours with Java's value cited (ruling P3-T6-2, carry item 85): the grouping separator of French (Java's CLDR
// narrow no-break space U+202F, ours U+00A0), the positive prefix of +0 (Java prints "N 0.000", ours "0.000") and the value 0.0005 at three fraction digits (Java
// prints 0.000 where the double 0.0005 is above the tie: 5.0000000000000001e-4; ours 0.001).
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

const DECIMAL_SEPARATOR = { en: '.', fr: ',', de: ',', root: '.' };
/** What the page prints where it differs from Java, or null where it prints Java's text (ruling P3-T6-2). */
function kept(row) {
  const { pattern, grouping, locale, x } = row;
  const kinds = [];
  let ours = row.java;
  if (pattern.includes(';') && Object.is(x, 0)) {
    kinds.push('zero');
    ours = ours.replace(/^[NE] /, '');
  }
  if (Math.abs(x) === 0.0005 && /^(0\.00#|0\.###|[NE] ##0\.000;[SW] ##0\.000)$/.test(pattern)) {
    kinds.push('half-up');
    const prefix = pattern.includes(';') ? (x > 0 ? pattern[0] : pattern[pattern.indexOf(';') + 1]) + ' ' : (x > 0 ? '' : '-');
    ours = `${prefix}0${DECIMAL_SEPARATOR[locale]}001`;
  }
  if (grouping && locale === 'fr' && ours.includes(' ')) {
    kinds.push('fr');
    ours = ours.replace(/ /g, ' ');
  }
  return { kinds, ours };
}

test('the fixture holds 15 800 rows: 60 configurations (7 patterns, grouping off and on, and the integer instance with none, each in 4 locales) of 263 doubles, and the 20 rows of the two maxima', () => {
  assert.equal(ROWS.length, 15800);
  assert.deepEqual([...new Set(ROWS.map((r) => r.pattern))], ['0', '0.#', '0.00#', '0.###', '0.##', 'N ##0.000;S ##0.000', 'E ##0.000;W ##0.000', 'integer', 'max-1', 'max313']);
});

test('DecimalFormat.format and IntegerFormat.format print what java.text.DecimalFormat prints, but the three kept differences (every row of the fixture)', () => {
  const page = loadPage();
  const counts = { fr: 0, zero: 0, 'half-up': 0 };
  for (const row of ROWS) {
    const format = formatOf(page, row.pattern, row.grouping, row.locale);
    const difference = kept(row);
    for (const kind of difference.kinds) counts[kind]++;
    assert.equal(format.format(row.x), difference.ours, `${row.pattern} grouping=${row.grouping} ${row.locale} ${row.x} (Java: ${row.java})`);
  }
  assert.deepEqual(counts, { fr: 728, zero: 16, 'half-up': 64 });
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
  assert.deepEqual(texts, { en: '1,234,567.5', en_US: '1,234,567.5', fr: '1 234 567,5', fr_CA: '1 234 567,5', de: '1.234.567,5', es: '1.234.567,5',
    ar: '1٬234٬567٫5', ar_EG: '1٬234٬567٫5', ru: '1 234 567,5', pt_BR: '1.234.567,5', ja: '1,234,567.5' });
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

test('a negative maximum of fraction digits is read as 0, and a maximum of 313 reaches the subnormals, as Java\'s (OpenJDK 21)', () => {
  const page = loadPage();
  for (const row of ROWS.filter((r) => r.pattern === 'max-1' || r.pattern === 'max313')) {
    assert.equal(formatOf(page, row.pattern, row.grouping, row.locale).format(row.x), row.java, `${row.pattern} ${row.x}`);
  }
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

test('toLocaleStringUniversal and parseLocalizedNumber are members of NumberFormat and no global (P3-T1-3)', () => {
  const page = loadPage();
  assert.equal(page.toLocaleStringUniversal, undefined);
  assert.equal(page.parseLocalizedNumber, undefined);
  assert.equal(typeof page.NumberFormat.toLocaleStringUniversal, 'function');
  assert.equal(typeof page.NumberFormat.parseLocalizedNumber, 'function');
});
