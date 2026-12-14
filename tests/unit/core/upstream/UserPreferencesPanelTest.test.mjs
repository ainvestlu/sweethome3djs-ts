/*
 * UserPreferencesPanelTest.java 23 sept. 2006
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

// Port of one scenario of upstream's test/com/eteks/sweethome3d/junit/UserPreferencesPanelTest.java (Sweet Home 3D 7.5; the original
// is committed under tests/unit/upstream-junit/): testLengthUnit, with upstream's expected values, in upstream's order; the GPL notice
// above is the one of the Java file. testUserPreferencesPanel and testLanguageChange are not ported (they drive a Swing
// UserPreferencesPanel and its dialog: docs/FORK.md, "Upstream JUnit tests").
//
// LengthUnit is a hand-written JS file of upstream's JS edition (sh3djs/src/LengthUnit.js), not converted core: the formats of the
// JS edition are the Java ones for the French locale the test sets. What differs from the Java test: a Java Format.format(Object)
// and parseObject(String) are the same names on the JS formats; a float compared with a delta is rounded to a float on both sides
// (Math.fround), as Java holds it; the failed-parse cases are the exceptions the JS parseObject throws.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const page = loadCore({ application: ['LengthUnit.js'] });
const { LengthUnit, ParsePosition } = page;

// assertEquals(float expected, float actual, delta) of JUnit 3
const assertNear = (message, expected, actual, delta) => {
  assert.ok(Math.abs(Math.fround(expected) - Math.fround(actual)) <= delta, `${message}: ${actual} against ${expected}`);
};
// Either of the two no-break spaces upstream accepts, "depending on Java version" (UserPreferencesPanelTest.java:231-238)
const assertThousands = (expected, actual) => {
  assert.ok(actual === expected.replace('~', ' ') || actual === expected.replace('~', ' '), `Wrong conversion: ${JSON.stringify(actual)}`);
};

// UserPreferencesPanelTest.java:224-368 (testLengthUnit)
test('testLengthUnit', () => {
  page.Locales.setDefault('fr_FR');
  // Test formats without unit
  assert.equal(LengthUnit.CENTIMETER.getFormat().format(102), '102', 'Wrong conversion');
  assert.equal(LengthUnit.METER.getFormat().format(102), '1,02', 'Wrong conversion');
  //   and   are a no-break spaces and are different depending on Java version
  assertThousands('1~020', LengthUnit.MILLIMETER.getFormat().format(102));
  assert.equal(LengthUnit.INCH.getFormat().format(LengthUnit.inchToCentimeter(11)), '0\'11"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12)), '1\'11"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12 + 0.125)), '1\'11⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-(11 + 12 + 0.125))), '-1\'11⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-(11 + 0.125))), '-0\'11⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-0.125)), '-0\'0⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-12)), "-1'", 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormat().format(LengthUnit.inchToCentimeter(11)), '11"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12)), '23"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12 + 0.125)), '23⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-(11 + 12 + 0.125))), '-23⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-(11 + 0.125))), '-11⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-0.125)), '-0⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-12)), '-12"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-12 - 0.05)), '-12"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(-12 + 0.05)), '-12"', 'Wrong conversion');

  // Test formats with unit
  assert.equal(LengthUnit.CENTIMETER.getFormatWithUnit().format(102), '102 cm', 'Wrong conversion');
  assert.equal(LengthUnit.METER.getFormatWithUnit().format(102), '1,02 m', 'Wrong conversion');
  //   and   are a no-break spaces
  assertThousands('1~020 mm', LengthUnit.MILLIMETER.getFormatWithUnit().format(102));
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11)), '0\'11"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12)), '1\'11"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11 + 12 + 0.125)), '1\'11⅛"', 'Wrong conversion');
  assert.equal(LengthUnit.INCH_FRACTION.getFormatWithUnit().format(LengthUnit.inchToCentimeter(11)), '11"', 'Wrong conversion');

  // Test parsing
  assert.equal(LengthUnit.CENTIMETER.getFormat().parseObject('102'), 102, 'Wrong parsing');
  assert.equal(LengthUnit.METER.getFormat().parseObject('1,02'), 102, 'Wrong parsing');
  assert.equal(LengthUnit.MILLIMETER.getFormat().parseObject('1020'), 102, 'Wrong parsing');
  const inch = (text) => Number(LengthUnit.INCH.getFormat().parseObject(text));
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(0.125), Number(LengthUnit.INCH_DECIMALS.getFormat().parseObject('0,125')), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(0.125), Number(LengthUnit.INCH_DECIMALS.getFormat().parseObject('0,125"')), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(0.125), Number(LengthUnit.FOOT_DECIMALS.getFormat().parseObject('0,0104167')), 1E-5);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(0.125), Number(LengthUnit.FOOT_DECIMALS.getFormat().parseObject("0,0104167'")), 1E-5);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(11), inch('0\'11"'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(10 + 12), inch('1 \' 10 "'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(24), inch("2'"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(11), inch('11"'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(11), inch('11'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(11.125), inch('11,125'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(12 + 11 + 3 * 0.125), inch('1\'11⅜"'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(12 + 11 + 3 * 0.125), inch('1\'11 3/8"'), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(12 + 11 + 3 * 0.125), inch("1' 11 ⅜"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(12 + 11 + 3 * 0.125)), inch("-1' 11 ⅜"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(12 + 11 + 3 * 0.125)), inch("-1'11⅜"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(12 + 11 + 3 * 0.125)), inch("-1'11 3/8"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(12 + 3 * 0.125)), inch("-1'0⅜"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(12 + 3 * 0.125)), inch("-1'0 3/8"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(11 + 3 * 0.125)), inch("-0'11⅜"), 1E-4);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(11 + 3 * 0.125)), inch("-0'11 3/8"), 1E-4);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(3 * 0.125)), inch("-0'0⅜"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-(3 * 0.125)), inch("-0' 0 ⅜\""), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-0.125), inch("-0'0,125"), 1E-10);
  assertNear('Wrong conversion', LengthUnit.inchToCentimeter(-0.125), inch('-0,125'), 1E-10);
  assertNear('Wrong conversion', 0, inch("-0'0"), 1E-10);
  // "' not a number", "\" not a number", "10,2' not a number" (fraction part only for inches): a failure is expected
  assert.throws(() => LengthUnit.INCH.getFormat().parseObject("'"), undefined, "' not a number");
  assert.throws(() => LengthUnit.INCH.getFormat().parseObject('"'), undefined, '" not a number');
  assert.throws(() => LengthUnit.INCH.getFormat().parseObject("10,2'"), undefined, "10,2' not a number");
  let parsePosition = new ParsePosition(0);
  LengthUnit.INCH.getFormat().parseObject("10A'", parsePosition);
  assert.equal(parsePosition.getIndex(), "10A'".indexOf('A'), 'Wrong parse position');
  parsePosition = new ParsePosition(0);
  LengthUnit.INCH.getFormat().parseObject('10\'2A', parsePosition);
  assert.equal(parsePosition.getIndex(), "10'2A".indexOf('A'), 'Wrong parse position');
  parsePosition = new ParsePosition(0);
  LengthUnit.INCH.getFormat().parseObject('0,03/8', parsePosition);
  assert.equal(parsePosition.getIndex(), '0,03/8'.indexOf('/'), 'Wrong parse position');
});
