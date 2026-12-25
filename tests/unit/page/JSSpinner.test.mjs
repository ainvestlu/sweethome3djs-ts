// JSSpinner (sh3djs/src/ui/JSSpinner.ts: the number input with its + and - buttons; the page-code wave, plan 6, Task 10), against the base's toolkit.js
// (git show 78d70cf7:sh3djs/src/toolkit.js, JSSpinner :1479-1905): the span's input and two buttons, the value kept within its limits, the text read while it is typed (red when it is
// not a value: now the class `invalid`, drawn in --wg-error by the stylesheet, where the base wrote an inline red), the text read when the focus leaves, the buttons and the Up and Down
// keys that step the value and fire an `input` event, and the held button that repeats. What a text or a step means is SpinnerModel's (SpinnerModel.test.mjs). The DOM is the 'template'
// stub with tests/unit/support/ui-dom.mjs; the e2e suites (ui-dialogs-*.spec.ts) run it in Chromium.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { installUiDom } from '../support/ui-dom.mjs';

const page = loadCore({ stubs: ['document', 'blob', 'template', 'navigator', 'setTimeout'] });
installUiDom(page);
const { JSSpinner, UserPreferences, DecimalFormat, LengthUnit, BigDecimal } = page;
const preferences = new UserPreferences();
page.window.defaultLocaleLanguageAndCountry = 'en';

const span = () => page.document.createElement('span');
const parts = (element) => ({ input: element.childNodes[0], increment: element.childNodes[1], decrement: element.childNodes[2] });
const isInvalid = (input) => input.className.split(' ').includes('invalid');
/** Types `text` in the focused input of a spinner. */
function type(input, text) {
  page.document.activeElement = input;
  input.value = text;
  page.fire(input, 'input', {}, '');
}
const key = (input, keyCode) => page.fire(input, 'keydown', { keyCode, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false }, 'Keyboard');

test('a spinner is a span with an input and two buttons, shows its value in its format, and keeps it within its limits', () => {
  const element = span();
  const spinner = new JSSpinner(preferences, element, { value: 5, minimum: 0, maximum: 10, stepSize: 2 });
  const { input, increment, decrement } = parts(element);
  assert.equal(element.className, 'spinner');
  assert.deepEqual([input.tagName, input.type, increment.tagName, increment.textContent, increment.tabIndex, decrement.textContent, decrement.tabIndex], ['INPUT', 'text', 'BUTTON', '+', -1, '-', -1]);
  assert.equal(increment.hasAttribute('increment'), true);
  assert.equal(decrement.hasAttribute('decrement'), true);
  assert.deepEqual([spinner.getValue(), input.value, spinner.getMinimum(), spinner.getMaximum(), spinner.getStepSize(), spinner.isNullable()], [5, '5', 0, 10, 2, false]);
  spinner.setValue(15);
  assert.deepEqual([spinner.getValue(), input.value], [10, '10']);
  spinner.setValue(-3);
  assert.equal(spinner.getValue(), 0);
  spinner.setValue(new BigDecimal('2.5'));
  assert.equal(spinner.getValue(), 2.5);
  spinner.setValue(null);
  assert.equal(spinner.getValue(), 0, 'a spinner that is not nullable takes its default value for none');
  assert.throws(() => spinner.setValue('3'), /JSSpinner: Expected values of type number/);
  // limits that change, and are refused when crossed
  spinner.setMinimum(1);
  spinner.setMaximum(20);
  assert.deepEqual([spinner.getMinimum(), spinner.getMaximum()], [1, 20]);
  assert.throws(() => spinner.setMinimum(30), /minimum is not below maximum/);
  assert.throws(() => spinner.setMaximum(0), /minimum is not below maximum/);
  spinner.setStepSize(5);
  assert.equal(spinner.getStepSize(), 5);
  // a spinner with no options: no limit, step 1, value 0 in a decimal format
  const plain = new JSSpinner(preferences, span());
  assert.deepEqual([plain.getValue(), plain.getMinimum(), plain.getMaximum(), plain.getStepSize()], [0, undefined, undefined, 1]);
  assert.ok(plain.getFormat() instanceof DecimalFormat);
  // a nullable spinner with no value shows nothing; with a minimum above 0 the default value of the others is that minimum
  const nullable = new JSSpinner(preferences, span(), { nullable: true });
  assert.equal(nullable.getValue(), undefined);
  assert.ok(!nullable.getInputElement().value, 'its text is empty');
  assert.equal(new JSSpinner(preferences, span(), { minimum: 3, maximum: 9 }).getValue(), 3);
  // refused: an element that is not a span, limits the wrong way round
  assert.throws(() => new JSSpinner(preferences, page.document.createElement('div')), /please provide a span for the spinner to work/);
  assert.throws(() => new JSSpinner(preferences, span(), { minimum: 5, maximum: 1 }), /minimum is not below maximum - minimum = 5 maximum = 1/);
  // a limit or a step that is not a number is none
  const odd = new JSSpinner(preferences, span(), { minimum: NaN, stepSize: NaN });
  assert.deepEqual([odd.getMinimum(), odd.getStepSize()], [undefined, 1]);
});

test('a text typed is red (the class `invalid`) until it is a value within the limits, and the value changes only with a valid text', () => {
  const element = span();
  const spinner = new JSSpinner(preferences, element, { value: 5, minimum: 0, maximum: 10, format: LengthUnit.CENTIMETER.getFormat() });
  const { input } = parts(element);
  type(input, '7');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [7, false]);
  type(input, '7abc');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [7, true]);
  type(input, '12');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [7, true], 'above the maximum');
  type(input, '-1');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [7, true], 'below the minimum');
  type(input, '3.5');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [3.5, false]);
  type(input, '');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [3.5, false], 'an empty text of a spinner that is not nullable keeps its value, in no red');
  type(input, '   ');
  assert.deepEqual([spinner.getValue(), isInvalid(input)], [3.5, true], 'spaces are red');
  // an input event of a spinner that has not the focus is not read
  page.document.activeElement = null;
  input.value = 'x';
  page.fire(input, 'input', {}, '');
  assert.equal(spinner.getValue(), 3.5);
  // a nullable spinner takes an empty text as no value
  const nullableElement = span();
  const nullable = new JSSpinner(preferences, nullableElement, { value: 2, nullable: true });
  type(parts(nullableElement).input, '');
  assert.deepEqual([nullable.getValue(), isInvalid(parts(nullableElement).input)], [null, false]);
  // the base wrote `style.color`: no inline style is written any more
  assert.equal(input.styleValues === undefined || input.styleValues.color === undefined, true);
});

test('when the focus leaves, the text is read as far as it goes, the value is restored when there is none, and the red goes', () => {
  const element = span();
  const spinner = new JSSpinner(preferences, element, { value: 5, minimum: 0, maximum: 10, format: LengthUnit.CENTIMETER.getFormat() });
  const { input } = parts(element);
  // the browser fires blur and then focusout; the text is written again by focusout when the value did not change
  const blur = () => { page.document.activeElement = null; page.fire(input, 'blur', {}, ''); page.fire(input, 'focusout', {}, ''); };
  type(input, '8abc');
  assert.equal(isInvalid(input), true);
  blur();
  assert.deepEqual([spinner.getValue(), input.value, isInvalid(input)], [8, '8', false], 'the leading number counts');
  type(input, 'abc');
  blur();
  assert.deepEqual([spinner.getValue(), input.value, isInvalid(input)], [8, '8', false], 'nothing read: the value is restored');
  type(input, '50');
  blur();
  assert.deepEqual([spinner.getValue(), input.value], [10, '10'], 'a value beyond a limit is brought to it');
  // a nullable spinner takes nothing read as no value
  const nullableElement = span();
  const nullable = new JSSpinner(preferences, nullableElement, { value: 4, nullable: true });
  type(parts(nullableElement).input, 'abc');
  page.document.activeElement = null;
  page.fire(parts(nullableElement).input, 'blur', {}, '');
  page.fire(parts(nullableElement).input, 'focusout', {}, '');
  assert.deepEqual([nullable.getValue(), parts(nullableElement).input.value], [null, '']);
  // the text being edited has no grouping separator; when the focus is elsewhere the format groups
  const grouped = span();
  const big = new JSSpinner(preferences, grouped, { value: 1234567, format: LengthUnit.CENTIMETER.getFormat() });
  const bigInput = parts(grouped).input;
  assert.equal(bigInput.value, '1,234,567');
  page.document.activeElement = bigInput;
  page.fire(bigInput, 'focus', {}, '');
  assert.equal(bigInput.value, '1234567');
  page.fire(bigInput, 'focus', {}, '');
  assert.equal(bigInput.value, '1234567', 'the format without grouping is made once');
  page.document.activeElement = null;
  page.fire(bigInput, 'focusout', {}, '');
  assert.equal(bigInput.value, '1,234,567');
  // another format is shown at once
  big.setFormat(new DecimalFormat());
  assert.equal(bigInput.value, '1234567');
  assert.ok(big.getFormat() instanceof DecimalFormat);
});

test('the Up and Down keys and the buttons step the value and fire an input event; a held button repeats after 400 ms every 80 ms', () => {
  const element = span();
  const spinner = new JSSpinner(preferences, element, { value: 5, minimum: 0, maximum: 7, stepSize: 1 });
  const { input, increment, decrement } = parts(element);
  const told = [];
  spinner.addEventListener('input', () => told.push(spinner.getValue()));
  const up = key(input, 38);
  assert.deepEqual([spinner.getValue(), told, up.stoppedNow], [6, [6], true]);
  key(input, 40);
  key(input, 40);
  assert.deepEqual([spinner.getValue(), told], [4, [6, 5, 4]]);
  const other = key(input, 65);
  assert.deepEqual([spinner.getValue(), other.stoppedNow], [4, false]);
  key(input, 38); key(input, 38); key(input, 38); key(input, 38);
  assert.equal(spinner.getValue(), 7, 'the maximum');
  // a click on a button: the mouse goes down, then the click comes before the 400 ms
  page.timers.splice(0);
  const down = page.fire(decrement, 'mousedown', {});
  assert.equal(down.defaultPrevented, false, 'a spinner without the focus lets the button take it');
  assert.equal(page.timers.length, 1);
  assert.equal(page.timers[0][1], 400);
  page.fire(decrement, 'click', {});
  assert.equal(spinner.getValue(), 6);
  page.fire(decrement, 'click', {});
  assert.equal(spinner.getValue(), 6, 'the click listener was taken away');
  // a held button: after 400 ms it steps, then every 80 ms, until the pointer leaves or the button is released
  page.timers.splice(0);
  page.document.activeElement = input;
  const heldDown = page.fire(increment, 'mousedown', {});
  assert.equal(heldDown.defaultPrevented, true, 'the input keeps the focus');
  const [[hold, holdDelay]] = page.timers.splice(0);
  assert.equal(holdDelay, 400);
  spinner.setValue(0);
  hold();
  assert.equal(spinner.getValue(), 1);
  const [[repeat, repeatDelay]] = page.timers.splice(0);
  assert.equal(repeatDelay, 80);
  repeat();
  assert.equal(spinner.getValue(), 2);
  assert.equal(page.timers.length, 1);
  page.fire(increment, 'mouseup', {});
  page.fire(increment, 'click', {});
  assert.equal(spinner.getValue(), 2, 'released: the click does not step again');
  spinner.removeEventListener('input', () => {});
});

test('a spinner can be disabled, becomes not nullable with a default value, and gives its span\'s width, parent, sibling and style', () => {
  const parent = page.document.createElement('div');
  const label = page.document.createElement('label');
  const element = span();
  parent.appendChild(label);
  parent.appendChild(element);
  const spinner = new JSSpinner(preferences, element, { nullable: true, value: null, minimum: 2 });
  const { input, increment, decrement } = parts(element);
  // a nullable spinner made with no value (`null` is the same as none: the base compared `null != undefined`) has none; one that lost its value has null
  assert.equal(spinner.getValue(), undefined);
  spinner.setValue(5);
  spinner.setValue(null);
  assert.equal(spinner.getValue(), null);
  spinner.setEnabled(false);
  assert.deepEqual([input.disabled, increment.disabled, decrement.disabled], [true, true, true]);
  spinner.setEnabled(true);
  assert.deepEqual([input.disabled, increment.disabled, decrement.disabled], [false, false, false]);
  spinner.setNullable(false);
  assert.deepEqual([spinner.isNullable(), spinner.getValue()], [false, 2]);
  spinner.setNullable(true);
  spinner.setNullable(false);
  assert.equal(spinner.getValue(), 2, 'a value is kept');
  // made not nullable with no value at all (undefined), a spinner keeps none, as the base did (its test was `=== null`): the setValue that follows (every caller makes one) then
  // redraws, also with the default value (fix round 1, I-1: this failed when the default was written at once and setValue(default) saw no change)
  const emptyElement = span();
  const empty = new JSSpinner(preferences, emptyElement, { nullable: true, minimum: 4 });
  assert.equal(empty.getValue(), undefined);
  empty.setNullable(false);
  assert.equal(empty.getValue(), undefined);
  empty.setValue(4);
  assert.deepEqual([empty.getValue(), parts(emptyElement).input.value], [4, '4']);
  // a value that was set to null is made the default at once
  const lost = new JSSpinner(preferences, span(), { nullable: true, value: 7, minimum: 4 });
  lost.setValue(null);
  lost.setNullable(false);
  assert.equal(lost.getValue(), 4);
  spinner.width = '9rem';
  assert.deepEqual([spinner.width, element.style.width], ['9rem', '9rem']);
  assert.equal(spinner.parentElement, parent);
  assert.equal(spinner.previousElementSibling, element.previousElementSibling);
  assert.equal(spinner.style, element.style);
  assert.equal(spinner.getInputElement(), input);
});
