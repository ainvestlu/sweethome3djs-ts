// ColorTools (sh3djs/src/recorder/ColorTools.ts, the recorder project: page-code wave, plan 3b, Task 3). It has no Java original; its reference is the JavaScript at the base
// (`git show e34f276:sh3djs/src/CoreTools.js`, cited CoreTools.js:<line>), upstream's file but for the renames of the waves (ruling P3b-E (3)): integerToHexadecimalString (:412-414),
// styleToHexadecimalString (:421-433), styleToInteger (:440-451), isTransparent (:454-462), hexadecimalStringToInteger (:469-476) and toRGBAStyle (:483-486). Each expected value is the
// arithmetic of those lines written out by hand (a colour is red << 16 + green << 8 + blue, the alpha ignored), never read from the TypeScript.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, loadWorker } from '../support/core.mjs';

const { ColorTools } = loadCore();

test('integerToHexadecimalString writes the 24 low bits of a colour as #RRGGBB in capitals, the alpha ignored (CoreTools.js:412-414)', () => {
  for (const [color, expected] of [[0, '#000000'], [1, '#000001'], [255, '#0000FF'], [0xFF8040, '#FF8040'], [0xABCDEF, '#ABCDEF'], [0xFFFFFF, '#FFFFFF'],
    [-1, '#FFFFFF'], [0x1000000, '#000000'], [0xFF123456 | 0, '#123456'], [-16777216, '#000000']]) {
    assert.equal(ColorTools.integerToHexadecimalString(color), expected, String(color));
  }
});

test('styleToInteger reads rgb(r, g, b) and rgba(r, g, b, a), alpha ignored, and answers -1 for anything else (CoreTools.js:440-451)', () => {
  for (const [style, expected] of [['rgb(255, 128, 64)', 0xFF8040], ['rgb(0,0,0)', 0], ['rgba(1, 2, 3, 0.5)', 66051], ['rgba(0, 0, 0, 0)', 0], ['rgb(10, 20, 30)', 660510],
    ['transparent', -1], ['', -1], ['red', -1], ['#FF8040', -1], ['hsl(0, 100%, 50%)', -1]]) {
    assert.equal(ColorTools.styleToInteger(style), expected, style);
  }
  // an incomplete or garbled component is NaN as parseInt gives it (a computed style never has one)
  assert.ok(Number.isNaN(ColorTools.styleToInteger('rgb(1, 2)')));
  assert.ok(Number.isNaN(ColorTools.styleToInteger('rgb(a, b, c)')));
});

test('styleToHexadecimalString writes the colour of a style as #RRGGBB, an empty string for a style that is not rgb or rgba, and keeps the 24 low bits (CoreTools.js:421-433)', () => {
  for (const [style, expected] of [['rgb(255, 128, 64)', '#FF8040'], ['rgba(1, 2, 3, 0.5)', '#010203'], ['rgb(0, 0, 0)', '#000000'], ['rgb(300, 0, 0)', '#2C0000'],
    ['transparent', ''], ['', ''], ['#FF8040', ''], ['rgb(1, 2)', '#000000']]) {
    assert.equal(ColorTools.styleToHexadecimalString(style), expected, style);
  }
});

test('isTransparent is true for rgba with an alpha of 0 and false for any other style (CoreTools.js:454-462)', () => {
  for (const [style, expected] of [['rgba(0, 0, 0, 0)', true], ['rgba(10, 20, 30, 0.0)', true], ['rgba(0, 0, 0, 0.5)', false], ['rgba(0, 0, 0, 1)', false],
    ['rgba(0, 0, 0)', false], ['rgb(0, 0, 0)', false], ['transparent', false], ['', false]]) {
    assert.equal(ColorTools.isTransparent(style), expected, style);
  }
});

test('hexadecimalStringToInteger reads #RRGGBB and #RRGGBBAA, in either case, and answers -1 for any other text (CoreTools.js:469-476)', () => {
  for (const [text, expected] of [['#FF8040', 0xFF8040], ['#ff8040', 0xFF8040], ['#000000', 0], ['#FFFFFF', 0xFFFFFF], ['#FF804080', 0xFF8040], ['#12345678', 0x123456],
    ['#FFF', -1], ['FF8040', -1], ['', -1], ['#', -1], ['#FF80400', -1], ['rgb(1, 2, 3)', -1]]) {
    assert.equal(ColorTools.hexadecimalStringToInteger(text), expected, text);
  }
  // a digit that is not hexadecimal reads as 0 (parseInt gives NaN, which << turns into 0)
  assert.equal(ColorTools.hexadecimalStringToInteger('#ZZ00FF'), 0xFF);
  // and the two directions agree
  assert.equal(ColorTools.hexadecimalStringToInteger(ColorTools.integerToHexadecimalString(0x123456)), 0x123456);
});

test('toRGBAStyle writes a #RRGGBB colour and an alpha as rgba(r,g,b,a), with no space, and takes white for a text that is no colour (CoreTools.js:483-486)', () => {
  for (const [text, alpha, expected] of [['#FF8040', 0.7, 'rgba(255,128,64,0.7)'], ['#000000', 1, 'rgba(0,0,0,1)'], ['#010203', 0, 'rgba(1,2,3,0)'], ['#ffffff', 0.125, 'rgba(255,255,255,0.125)'],
    ['#FF804080', 0.5, 'rgba(255,128,64,0.5)'], ['red', 0.5, 'rgba(255,255,255,0.5)']]) {
    assert.equal(ColorTools.toRGBAStyle(text, alpha), expected, text);
  }
});

test('ColorTools is a global of the recorder worker too (P3b-C)', () => {
  assert.equal(typeof loadWorker().ColorTools.toRGBAStyle, 'function');
});
