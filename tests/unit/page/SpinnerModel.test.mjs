// SpinnerModel (sh3djs/src/ui/SpinnerModel.ts: what the page's spinner decides with no DOM; the page-code wave, plan 6, Task 10, ruling P6-B), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSSpinner :1479-1905) and Java:
//  - what a typed length means is what LengthUnit's formats parse in Java: the rows "P <unit> en f 0 <text>" of tests/unit/fixtures/page/length-unit/java-output.txt (OpenJDK 21, the
//    program and the commands that print it are the "#" lines of that file), the whole text read being a value and a text read in part (`12abc`, `12cm`) a red one on input and its
//    leading value on blur (the base's `pos.getIndex() != text.length` in the input listener, no check in the blur listener);
//  - a step is Java's `javax.swing.SpinnerNumberModel` (OpenJDK 21: `new SpinnerNumberModel(value, 0.0, 10.0, step).getNextValue()` / `.getPreviousValue()`, run once with
//    `java -Djava.awt.headless=true S.java`, S printing `m.getNextValue()` and `m.getPreviousValue()` for each case below): the double sum `value + stepSize * dir`. Java answers null beyond
//    a limit (the buttons do nothing); the page keeps the limit, as the base's setValue clamped (the cases marked "null" below).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const page = loadCore();
const { SpinnerModel, LengthUnit, DecimalFormat, Format, BigDecimal } = page;

const view = new DataView(new ArrayBuffer(8));
const doubleOf = (bits) => { view.setBigUint64(0, BigInt(`0x${bits}`)); return view.getFloat64(0); };
const unescape = (text) => text.replace(/\\(\\|u[0-9a-f]{4})/g, (m, e) => (e === '\\' ? '\\' : String.fromCharCode(parseInt(e.slice(1), 16))));

/** The rows of the typed lengths of the four units the spinners of the page use, each from its start 0: [unit, text, Java's result N or V, the double's bits, Java's index]. */
const TYPED = readFileSync(new URL('../fixtures/page/length-unit/java-output.txt', import.meta.url), 'utf8').split('\n')
  .filter((line) => line.startsWith('P\t'))
  .map((line) => line.split('\t').slice(1))
  .filter(([unit, locale, kind, start]) => ['MILLIMETER', 'CENTIMETER', 'METER', 'INCH'].includes(unit) && locale === 'en' && kind === 'f' && start === '0')
  .map(([unit, , , , text, result, bits, index]) => ({ unit, text: unescape(text), result, bits, index: Number(result === 'N' ? bits : index) }));

function setEnglish() {
  page.window.defaultLocaleLanguageAndCountry = 'en';
  page.navigator = { language: 'en' };
}

test('a spinner parses the formats of `LengthUnit` and refuses junk', () => {
  setEnglish();
  assert.ok(TYPED.length > 100, 'the fixture holds the typed lengths of the four units');
  for (const unit of ['MILLIMETER', 'CENTIMETER', 'METER', 'INCH']) {
    assert.ok(TYPED.filter((row) => row.unit === unit).length > 20, unit);
  }
  let whole = 0;
  let partial = 0;
  let junk = 0;
  for (const { unit, text, result, bits, index } of TYPED) {
    const format = LengthUnit[unit].getFormat();
    const label = `${unit} ${JSON.stringify(text)}`;
    const typed = result === 'N' ? null : doubleOf(bits);
    if (text === '') {
      // nothing typed: no value for a nullable spinner, and not a value for the others (which keep theirs: `read`)
      assert.equal(SpinnerModel.parse(text, format, true), null, label);
      assert.equal(SpinnerModel.parse(text, format, false), 'invalid', label);
    } else if (typed !== null && index === text.length) {
      whole++;
      assert.equal(SpinnerModel.parse(text, format, false), typed, label);
      assert.equal(SpinnerModel.parse(text, format, true), typed, label);
    } else {
      // Java read none of the text, or stopped before its end: red, whatever the spinner
      typed === null ? junk++ : partial++;
      assert.equal(SpinnerModel.parse(text, format, false), 'invalid', label);
      assert.equal(SpinnerModel.parse(text, format, true), 'invalid', label);
    }
    // on blur the base took what Java read at the start of the text, even when some text followed
    assert.equal(SpinnerModel.parseLeading(text, format), typed, `${label} (leading)`);
  }
  assert.ok(whole > 50 && partial > 10 && junk > 10, `${whole} whole, ${partial} partial, ${junk} junk`);
  // the cases the page's users type, written out: 12 cm, 1.5 m, 12 mm, 12 inches (30.48 cm as a float), a unit after the number, spaces, a sign alone
  const cm = LengthUnit.CENTIMETER.getFormat();
  assert.equal(SpinnerModel.parse('12.5', cm, false), 12.5);
  assert.equal(SpinnerModel.parse('-3', cm, false), -3);
  assert.equal(SpinnerModel.parse('12 cm', cm, false), 'invalid');
  assert.equal(SpinnerModel.parse('12abc', cm, false), 'invalid');
  assert.equal(SpinnerModel.parse('abc', cm, true), 'invalid');
  assert.equal(SpinnerModel.parse('   ', cm, true), 'invalid', 'spaces are not nothing: the base showed them in red');
  assert.equal(SpinnerModel.parse('-', cm, false), 'invalid');
  assert.equal(SpinnerModel.parseLeading('   ', cm), null);
  assert.equal(SpinnerModel.parseLeading('12abc', cm), 12);
  assert.equal(SpinnerModel.parseLeading('abc', cm), null);
  assert.equal(SpinnerModel.parse('12', LengthUnit.INCH.getFormat(), false), Math.fround(30.48));
});

test('a step stays within min and max, in floats', () => {
  // Java's `value + stepSize * dir` for each case, as OpenJDK 21's SpinnerNumberModel(value, 0.0, 10.0, stepSize) prints it (the header says how)
  const javaNext = [[0.1, 0.2, 0.30000000000000004], [0.7, 0.1, 0.7999999999999999], [1.1, 0.1, 1.2000000000000002], [2.5, 0.25, 2.75], [0.3, 0.1, 0.4],
    [9.9, 0.1, 10], [0.05, 0.1, 0.15000000000000002]];
  const javaPrevious = [[0.7, 0.1, 0.6], [1.1, 0.1, 1.0], [2.5, 0.25, 2.25], [0.3, 0.1, 0.19999999999999998], [9.9, 0.1, 9.8]];
  for (const [value, size, expected] of javaNext) {
    assert.equal(SpinnerModel.step(value, 1, 0, 10, size), expected, `${value} + ${size}`);
  }
  for (const [value, size, expected] of javaPrevious) {
    assert.equal(SpinnerModel.step(value, -1, 0, 10, size), expected, `${value} - ${size}`);
  }
  // Java answers null for these, where the page keeps the limit (the base's setValue clamped the sum)
  assert.equal(SpinnerModel.step(0.1, -1, 0, 10, 0.2), 0, 'below the minimum: the minimum');
  assert.equal(SpinnerModel.step(0.05, -1, 0, 10, 0.1), 0);
  assert.equal(SpinnerModel.step(9.95, 1, 0, 10, 0.1), 10, 'above the maximum: the maximum');
  assert.equal(SpinnerModel.step(10, 1, 0, 10, 1), 10);
  assert.equal(SpinnerModel.step(0, -1, 0, 10, 1), 0);
  // limits that are absent or null do not clamp
  assert.equal(SpinnerModel.step(5, 1, undefined, undefined, 2), 7);
  assert.equal(SpinnerModel.step(5, -1, null, null, 2), 3);
  assert.equal(SpinnerModel.step(-5, -1, undefined, 10, 2), -7);
  assert.equal(SpinnerModel.step(5, 1, 0, undefined, 1e6), 1000005);
  // a spinner with no value (or NaN) starts from its default value: 0 within the limits
  assert.equal(SpinnerModel.step(null, 1, undefined, undefined, 1), 1);
  assert.equal(SpinnerModel.step(undefined, -1, undefined, undefined, 1), -1);
  assert.equal(SpinnerModel.step(NaN, 1, 5, 10, 1), 6, 'the default value of a spinner whose minimum is 5 is 5');
  assert.equal(SpinnerModel.step(null, 1, -10, -5, 1), -5, 'and of one whose maximum is -5 is -5, which a step cannot pass');
  assert.equal(SpinnerModel.defaultValue(undefined, undefined), 0);
  assert.equal(SpinnerModel.defaultValue(2, undefined), 2);
  assert.equal(SpinnerModel.defaultValue(undefined, -2), -2);
  assert.equal(SpinnerModel.defaultValue(-3, 3), 0);
  assert.equal(SpinnerModel.clamp(11, 0, 10), 10);
  assert.equal(SpinnerModel.clamp(-1, 0, 10), 0);
  assert.equal(SpinnerModel.clamp(5, 0, 10), 5);
  assert.equal(SpinnerModel.clamp(5, undefined, undefined), 5);
});

test('a nullable spinner accepts empty', () => {
  const format = new DecimalFormat();
  assert.equal(SpinnerModel.parse('', format, true), null);
  assert.equal(SpinnerModel.parse('', format, false), 'invalid');
  // on input, a non nullable spinner reads its own value for an empty text: neither red nor a change (the base's parseValueFromInput returned `this.value`)
  assert.equal(SpinnerModel.read('', format, false, 7), 7);
  assert.equal(SpinnerModel.read('', format, true, 7), null);
  assert.equal(SpinnerModel.read('3', format, false, 7), 3);
  assert.equal(SpinnerModel.read('x', format, true, 7), 'invalid');
  assert.equal(SpinnerModel.isValid(null, true, undefined, undefined), true, 'nothing is a value of a nullable spinner');
  assert.equal(SpinnerModel.isValid(null, false, undefined, undefined), false, 'and not of the others');
  assert.equal(SpinnerModel.isValid(undefined, false, undefined, undefined), false);
  assert.equal(SpinnerModel.isValid(undefined, true, undefined, undefined), true);
  assert.equal(SpinnerModel.isValid('invalid', true, undefined, undefined), false);
  assert.equal(SpinnerModel.isValid(5, false, 0, 10), true);
  assert.equal(SpinnerModel.isValid(11, false, 0, 10), false, 'above the maximum');
  assert.equal(SpinnerModel.isValid(-1, true, 0, 10), false, 'below the minimum');
  // no value is compared as 0, as the base's `inputValue < minimum` did with null: an empty nullable spinner whose minimum is above 0 is red, one whose maximum is below 0 too
  assert.equal(SpinnerModel.withinLimits(null, 0, 10), true);
  assert.equal(SpinnerModel.withinLimits(null, 1, 10), false);
  assert.equal(SpinnerModel.withinLimits(null, undefined, -1), false);
  assert.equal(SpinnerModel.withinLimits(NaN, 0, 10), true, 'NaN compares false with both limits');
  assert.equal(SpinnerModel.withinLimits(0, 0, 0), true, 'the limits are included');
  // what a nullable spinner shows for no value, and what it shows for a value
  assert.equal(SpinnerModel.format(null, format), '');
  assert.equal(SpinnerModel.format(undefined, format), '');
  setEnglish();
  assert.equal(SpinnerModel.format(1234.5, LengthUnit.CENTIMETER.getFormat()), '1,234.5');
  assert.equal(SpinnerModel.format(1234.5, format), '1234.5');
  assert.equal(SpinnerModel.valueOrDefault(null, 3, 9), 3);
  assert.equal(SpinnerModel.valueOrDefault(undefined, undefined, undefined), 0);
  assert.equal(SpinnerModel.valueOrDefault(4, 3, 9), 4);
});

test('the limits and the step a spinner is given, the numbers it takes, and the format of its text while it is edited', () => {
  // limits: a number is kept; none, null and NaN are no limit (the base ignored what parseFloat read as NaN)
  assert.equal(SpinnerModel.limitOf(4), 4);
  assert.equal(SpinnerModel.limitOf(0), 0);
  assert.equal(SpinnerModel.limitOf(undefined), undefined);
  assert.equal(SpinnerModel.limitOf(null), undefined);
  assert.equal(SpinnerModel.limitOf(NaN), undefined);
  assert.equal(SpinnerModel.stepSizeOf(0.5), 0.5);
  assert.equal(SpinnerModel.stepSizeOf(undefined), 1);
  assert.equal(SpinnerModel.stepSizeOf(null), 1);
  assert.equal(SpinnerModel.stepSizeOf(NaN), 1);
  SpinnerModel.checkLimits(1, 1);
  SpinnerModel.checkLimits(undefined, 1);
  SpinnerModel.checkLimits(5, undefined);
  assert.throws(() => SpinnerModel.checkLimits(2, 1), /JSSpinner: minimum is not below maximum - minimum = 2 maximum = 1/);
  // numbers: a BigDecimal is its double, no value stays none, anything else is refused
  assert.equal(SpinnerModel.toNumber(3.5), 3.5);
  assert.equal(SpinnerModel.toNumber(new BigDecimal('2.5')), 2.5);
  assert.equal(SpinnerModel.toNumber(null), null);
  assert.equal(SpinnerModel.toNumber(undefined), undefined);
  assert.throws(() => SpinnerModel.toNumber('3'), /JSSpinner: Expected values of type number/);
  // grouping: a number being edited has no grouping separator, a copy of the format leaves the format as it was; a format that groups nothing is copied as it is
  setEnglish();
  const grouped = LengthUnit.CENTIMETER.getFormat();
  const edited = SpinnerModel.withoutGrouping(grouped);
  assert.equal(grouped.format(1234567), '1,234,567');
  assert.equal(edited.format(1234567), '1234567');
  assert.equal(grouped.format(1234567), '1,234,567', 'the spinner\'s own format is left as it was');
  assert.notEqual(edited, grouped);
  const bare = new Format();
  assert.equal(SpinnerModel.withoutGrouping(bare).constructor, Format);
});

test('resolve converts, defaults and clamps what a spinner is given, and onBlur says what the focus leaving gives (fix round 1, M-1)', () => {
  assert.equal(SpinnerModel.resolve(5, false, 0, 10), 5);
  assert.equal(SpinnerModel.resolve(15, false, 0, 10), 10);
  assert.equal(SpinnerModel.resolve(-3, true, 0, 10), 0);
  assert.equal(SpinnerModel.resolve(new BigDecimal('2.5'), false, 0, 10), 2.5);
  assert.equal(SpinnerModel.resolve(null, false, 4, 10), 4, 'none: the default value');
  assert.equal(SpinnerModel.resolve(undefined, false, null, -2), -2);
  assert.equal(SpinnerModel.resolve(null, true, 4, 10), null);
  assert.equal(SpinnerModel.resolve(undefined, true, 4, 10), undefined);
  assert.throws(() => SpinnerModel.resolve('7', false, 0, 10), /Expected values of type number/);
  assert.equal(SpinnerModel.onBlur(12, false, 3, 0, 20), 12);
  assert.equal(SpinnerModel.onBlur(null, false, 3, 0, 20), 3, 'no number read: the value stays');
  assert.equal(SpinnerModel.onBlur(null, false, undefined, 5, 20), 5, 'with none, the default');
  assert.equal(SpinnerModel.onBlur(null, true, 3, 0, 20), null, 'a nullable spinner is emptied');
});
