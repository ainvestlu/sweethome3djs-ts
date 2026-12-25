// ColorChooserModel (sh3djs/src/ui/ColorChooserModel.ts: what the page's colour button and chooser decide with no DOM; the page-code wave, plan 6, Task 11, ruling P6-B), against the
// base's ColorButton.js (git show 78d70cf7:sh3djs/src/ColorButton.js): the input listener of the hexadecimal field (`initCustomColorEditor` :186-196: the test `colorHex.match(/#[0-9a-fA-F]{3,6}/)`
// on '#' + the text, then `ColorTools.hexadecimalStringToInteger`), the preview's colour text (`ColorTools.integerToHexadecimalString`: `#RRGGBB` in upper case, the alpha dropped) and the list of
// recent colours (`openColorDialog` :104-119: the colour moves to the front, or enters at the front with the list cut to 13). The values are worked out from those lines by hand.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const { ColorChooserModel } = loadCore();
const recent = (list, color, max) => [...ColorChooserModel.addRecent(list, color, max)];

test('hex in and out', () => {
  // six digits: the colour, whatever the case of the digits
  assert.equal(ColorChooserModel.parseHex('FF8000'), 0xFF8000);
  assert.equal(ColorChooserModel.parseHex('ff8000'), 0xFF8000);
  assert.equal(ColorChooserModel.parseHex('000000'), 0);
  // eight digits: the first six count (`hexadecimalStringToInteger` reads an RRGGBBAA text)
  assert.equal(ColorChooserModel.parseHex('12345678'), 0x123456);
  // three to five digits pass the test and the value is -1 (the base set that -1 as the chooser's colour: a text of any length but 6 or 8 digits is not a colour for the reader)
  assert.equal(ColorChooserModel.parseHex('abc'), -1);
  assert.equal(ColorChooserModel.parseHex('12345'), -1);
  // seven digits: the test passes, the reader needs 6 or 8
  assert.equal(ColorChooserModel.parseHex('1234567'), -1);
  // not yet a colour: nothing changes in the chooser
  assert.equal(ColorChooserModel.parseHex(''), null);
  assert.equal(ColorChooserModel.parseHex('ab'), null);
  assert.equal(ColorChooserModel.parseHex('xyz123'), null);
  assert.equal(ColorChooserModel.parseHex('#'), null);
  // the base's test looks for '#abc' anywhere in '#' + the text, so a '#' typed inside the text counts, and the reader then takes the text's characters as they come:
  // '#zz#abc' is 7 long, 'zz' and '#a' read as 0 and 'bc' as 188
  assert.equal(ColorChooserModel.parseHex('zz#abc'), 188);
  // a colour as text: # and six digits in upper case, with no alpha
  assert.equal(ColorChooserModel.toHex(0xFF8000), '#FF8000');
  assert.equal(ColorChooserModel.toHex(0), '#000000');
  assert.equal(ColorChooserModel.toHex(5), '#000005');
  assert.equal(ColorChooserModel.toHex(0xAB), '#0000AB');
  // a colour with its alpha (0xFF000000 | rgb, a negative int, as the button stores it) loses the alpha
  assert.equal(ColorChooserModel.toHex(0xFF336699 | 0), '#336699');
});

test('recent colours keep the newest first, without duplicates, up to the max', () => {
  // the first colour
  assert.deepEqual(recent([], 7, 14), [7]);
  // a new colour enters at the front, the others keep their order
  assert.deepEqual(recent([1, 2, 3], 9, 14), [9, 1, 2, 3]);
  // a colour already in the list moves to the front: no duplicate, nothing else moves
  assert.deepEqual(recent([1, 2, 3], 3, 14), [3, 1, 2]);
  assert.deepEqual(recent([1, 2, 3], 2, 14), [2, 1, 3]);
  // the front colour again: the same list comes back (nothing to store)
  const front = [1, 2, 3];
  assert.equal(ColorChooserModel.addRecent(front, 1, 14), front);
  // a full list loses its oldest colour for a new one, and keeps its length when the colour was in it
  const full = Array.from({ length: 14 }, (value, index) => index + 1);
  assert.deepEqual(recent(full, 99, 14), [99, ...full.slice(0, 13)]);
  assert.deepEqual(recent(full, 14, 14), [14, ...full.slice(0, 13)]);
  assert.equal(recent(full, 99, 14).length, 14);
  // a smaller max cuts further, and a list longer than the max is cut to it
  assert.deepEqual(recent([1, 2, 3], 9, 3), [9, 1, 2]);
  assert.deepEqual(recent([1, 2, 3, 4, 5], 9, 3), [9, 1, 2]);
  // the list given is not changed
  assert.deepEqual(full, Array.from({ length: 14 }, (value, index) => index + 1));
  // colours with their alpha (negative ints) are compared as numbers
  assert.deepEqual(recent([-16711936, 5], 5, 14), [5, -16711936]);
});
