// LengthUnit (sh3djs/src/LengthUnit.ts, the page's second file in TypeScript; page-code wave, plan 3, Task 7): the seven units, their conversions, limits, magnetism,
// names, formats and parsers, against what the real LengthUnit of bb90e71 prints on OpenJDK 21 (sh3d/src/com/eteks/sweethome3d/model/LengthUnit.java, cited LU:<line>, with its
// LengthUnit*.properties): tests/unit/fixtures/page/length-unit/java-output.txt, whose "#" lines are the program and the commands that regenerate it.
// Defects fixed (docs/FORK.md): 611 the conversions, the limits and the step in floats (items 43 and 73 (c)), 612 the magnetism in floats (item 61), 613 the formats of
// the inch and the foot and the multiplier of the meter family in floats, 614 the inches of the INCH_FRACTION format grouped as Java's message prints them, 615 the parsers
// in floats, 616 NaN printed with no unit (item 73 (b)), 617 Java's white spaces, 618 the feet typed as an int, 619 no default locale, 620 IntegerFormat.parse (the feet) reads Java's way.
// Differences kept on purpose, asserted as ours with Java's value cited: the foot mark of FOOT_DECIMALS' format with unit, which Java's properties file swallows (ruling
// P3-T7-2, carry item 87), French's grouping separator (Java's U+202F, ours U+00A0: carry item 85) and the error index of a failed parse (Java's is the index where it
// failed, ours stays -1, the bridge's DecimalFormat never sets it: carry item 86). A text with a grouping separator of the locale, an exponent or U+202F is not in the fixture:
// the bridge's DecimalFormat.parse reads them unlike Java (en `1,277.3` cm is 1277.3 in Java, 1 here; carry item 88, ruling P3-T7-8).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';

const view = new DataView(new ArrayBuffer(8));
const floatOf = (bits) => { view.setUint32(0, parseInt(bits, 16)); return view.getFloat32(0); };
const doubleOf = (bits) => { view.setBigUint64(0, BigInt(`0x${bits}`)); return view.getFloat64(0); };
const floatBits = (x) => { view.setFloat32(0, x); return view.getUint32(0).toString(16).padStart(8, '0'); };
const doubleBits = (x) => { view.setFloat64(0, x); return view.getBigUint64(0).toString(16).padStart(16, '0'); };
/** The fixture's escape of a text: a backslash as two, every char below U+0020 and above U+007E as backslash, u and four hex digits. */
const escape = (text) => text.replace(/\\/g, '\\\\').replace(/[\u0000-\u001f\u007f-￿]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
const unescape = (text) => text.replace(/\\(\\|u[0-9a-f]{4})/g, (m, e) => (e === '\\' ? '\\' : String.fromCharCode(parseInt(e.slice(1), 16))));

const ROWS = { U: [], C: [], M: [], F: [], N: [], Q: [], P: [] };
for (const line of readFileSync(new URL('../fixtures/page/length-unit/java-output.txt', import.meta.url), 'utf8').split('\n')) {
  if (line !== '' && !line.startsWith('#') && !line.startsWith('@')) {
    const columns = line.split('\t');
    ROWS[columns[0]].push(columns.slice(1));
  }
}

const page = loadCore();
const { LengthUnit } = page;
const UNITS = ['MILLIMETER', 'CENTIMETER', 'METER', 'INCH', 'INCH_FRACTION', 'INCH_DECIMALS', 'FOOT_DECIMALS'];

/** Sets the default locale of the page: a language (and country), or none at all (the root locale: no browser language either). */
function setLocale(locale) {
  page.window.defaultLocaleLanguageAndCountry = locale === 'root' ? undefined : locale;
  page.navigator = { language: locale === 'root' ? '' : 'en' };
}

/** The format of a unit: f its format, u its format with unit, a its area format. */
function formatOf(name, kind) {
  const unit = LengthUnit[name];
  return kind === 'f' ? unit.getFormat() : kind === 'u' ? unit.getFormatWithUnit() : unit.getAreaFormatWithUnit();
}

/** Java's text of a double in a format (a row of the fixture, its text not unescaped). */
function javaFormat(name, locale, kind, x) {
  const found = ROWS.F.find((r) => r[0] === name && r[1] === locale && r[2] === kind && r[3] === doubleBits(x));
  assert.ok(found, `F ${name} ${locale} ${kind} ${x} is in the fixture`);
  return unescape(found[4]);
}

/** Java's row of a typed length. */
function javaParse(name, locale, kind, start, text) {
  const found = ROWS.P.find((r) => r[0] === name && r[1] === locale && r[2] === kind && r[3] === String(start) && r[4] === escape(text));
  assert.ok(found, `P ${name} ${locale} ${kind} ${start} ${JSON.stringify(text)} is in the fixture`);
  return found.slice(5);
}

/** What the page parses of a typed length, in the columns of a row of the fixture: N, the index and the error index, or V, the double's bits, the index and the error index. */
function parsed(name, locale, kind, start, text) {
  setLocale(locale);
  const position = new page.ParsePosition(start);
  const value = formatOf(name, kind).parseObject(text, position);
  return value === null ? ['N', String(position.getIndex()), String(position.getErrorIndex())]
    : ['V', doubleBits(value), String(position.getIndex()), String(position.getErrorIndex())];
}

test('the fixture holds 28 unit rows, 2574 conversions, 5075 magnetisms, 13104 formats, 224 names, 2 messages and 6116 typed lengths', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(ROWS).map(([kind, rows]) => [kind, rows.length])), { U: 28, C: 2574, M: 5075, F: 13104, N: 224, Q: 2, P: 6116 });
});

test('the seven units are the constants of Java\'s enum, each with its enum name, and the inch formats with and without unit are one (LU:39-681, :302-304 and :379-381)', () => {
  assert.deepEqual(UNITS.map((name) => LengthUnit[name].name()), UNITS);
  assert.deepEqual(UNITS.map((name) => LengthUnit[name].isMetric()), [true, true, true, false, false, false, false]);
  setLocale('en');
  assert.equal(LengthUnit.INCH.getFormat(), LengthUnit.INCH.getFormatWithUnit());
  assert.equal(LengthUnit.INCH_FRACTION.getFormat(), LengthUnit.INCH_FRACTION.getFormatWithUnit());
  assert.notEqual(LengthUnit.INCH_DECIMALS.getFormat(), LengthUnit.INCH_DECIMALS.getFormatWithUnit());
});

test('a unit instantiates its formats again when the default locale changes, not before (LU:70-80)', () => {
  setLocale('en');
  const english = LengthUnit.METER.getFormat();
  assert.equal(LengthUnit.METER.getFormat(), english);
  setLocale('fr');
  const french = LengthUnit.METER.getFormat();
  assert.notEqual(french, english);
  assert.equal(french.format(1234.5), '12,345');
  setLocale('en');
  assert.equal(LengthUnit.METER.getFormat().format(1234.5), '12.345');
});

test('the private classes of the units are not globals (ruling P3-I, as ruling P2-T3-2 did)', () => {
  for (const name of ['MeterFamilyFormat', 'SquareMeterAreaFormatWithUnit', 'InchFractionFormat', 'SquareFootAreaFormatWithUnit', 'InchDecimalsFormat', 'FootDecimalsFormat',
    'MeterFamilyUnit', 'InchFamilyUnit', 'InchFractionUnit', 'InchDecimalsUnit', 'FootDecimalsUnit', 'UNITS_LOCALIZATION']) {
    assert.equal(Reflect.get(page, name), undefined, name);
    assert.equal(Reflect.get(LengthUnit, name), undefined, `LengthUnit.${name}`);
  }
});

test('name, minimum, maximum, maximum elevation, step and isMetric of each unit equal Java\'s floats in en, fr, de and the root locale (LU:89-101, :337-349, defects 611 and 619)', () => {
  for (const [name, locale, unitName, minimum, maximum, elevation, step, metric] of ROWS.U) {
    setLocale(locale);
    const unit = LengthUnit[name];
    assert.deepEqual([unit.getName(), floatBits(unit.getMinimumLength()), floatBits(unit.getMaximumLength()), floatBits(unit.getMaximumElevation()), floatBits(unit.getStepSize()),
      String(unit.isMetric())], [unescape(unitName), minimum, maximum, elevation, step, metric], `${name} ${locale}`);
  }
});

test('the names of the units and the unit of the areas are the ones of the properties files, in 32 locales: the language of an underscore locale and then the root are the fallbacks (LU:74-79 and the 28 LengthUnit*.properties)', () => {
  for (const [name, locale, unitName, areaUnit] of ROWS.N) {
    setLocale(locale);
    const unit = LengthUnit[name];
    assert.equal(unit.getName(), unescape(unitName), `${name} ${locale}`);
    assert.equal(unit.getAreaFormatWithUnit().format(10000).replace(/^[^\p{L}\p{S}]*/u, ''), unescape(areaUnit), `${name} ${locale} area`);
  }
});

test('with no default locale the units answer the root locale\'s names and formats, where they answered undefined (and getLocalizedUnit threw on the null) (LU:72-79, defect 619)', () => {
  setLocale('root');
  assert.equal(page.Locales.getDefault(), null);
  assert.deepEqual(UNITS.map((name) => LengthUnit[name].getName()), ['mm', 'cm', 'm', 'inch', 'inch', 'inch', 'ft']);
  assert.equal(LengthUnit.CENTIMETER.getFormatWithUnit().format(1234.5), '1,234.5 cm');
  assert.equal(LengthUnit.INCH.getAreaFormatWithUnit().format(Math.fround(929.0304)), '1 sq ft');
  assert.equal(javaFormat('CENTIMETER', 'root', 'u', 1234.5), '1,234.5 cm');
  assert.equal(javaFormat('INCH', 'root', 'a', Math.fround(929.0304)), '1 sq ft');
});

test('the inch limits are Java\'s floats: INCH.getMaximumLength() is 99974.41 (not the double 99974.40000000001) and its elevation 9997.441 (LU:343 and :1104, items 43 and 73 (c), defect 611)', () => {
  const [, , , , maximum, elevation] = ROWS.U.find((r) => r[0] === 'INCH' && r[1] === 'en');
  assert.equal(maximum, '47c34334');
  assert.equal(floatOf(maximum), Math.fround(99974.41));
  assert.equal(LengthUnit.INCH.getMaximumLength(), Math.fround(99974.41));
  assert.equal(LengthUnit.INCH.getMaximumElevation(), floatOf(elevation));
  assert.equal(floatOf(elevation), Math.fround(Math.fround(99974.41) / 10), 'Java: getMaximumLength() / 10');
});

test('the conversions, the four statics and each unit\'s centimeterToUnit and unitToCentimeter, equal Java\'s floats bit for bit (LU:104-111, :352-358, :687-710, items 43 and 73 (c), defect 611)', () => {
  for (const [name, input, output] of ROWS.C) {
    const x = floatOf(input);
    const [unit, method] = name.includes('.') ? name.split('.') : [null, name];
    const got = unit === null ? LengthUnit[method](x) : LengthUnit[unit][method](x);
    assert.equal(floatBits(got), output, `${name}(${x}): ${got}`);
  }
});

test('INCH.unitToCentimeter(3.5) is 8.889999 and FOOT_DECIMALS.unitToCentimeter(118.125) is 3600.4502, as Java prints them (LU:357-359 and :678-680, item 43, defect 611)', () => {
  assert.equal(ROWS.C.find((r) => r[0] === 'INCH.unitToCentimeter' && r[1] === floatBits(3.5))[2], floatBits(Math.fround(8.889999)));
  assert.equal(ROWS.C.find((r) => r[0] === 'FOOT_DECIMALS.unitToCentimeter' && r[1] === floatBits(118.125))[2], floatBits(Math.fround(3600.4502)));
  assert.equal(LengthUnit.INCH.unitToCentimeter(3.5), Math.fround(8.889999));
  assert.equal(LengthUnit.FOOT_DECIMALS.unitToCentimeter(118.125), Math.fround(3600.4502));
});

test('a conversion rounds a double to a float first, as a Java float parameter does (the page passes doubles)', () => {
  assert.equal(LengthUnit.inchToCentimeter(0.1), Math.fround(Math.fround(0.1) * Math.fround(2.54)));
  assert.equal(LengthUnit.METER.unitToCentimeter(1.005), Math.fround(Math.fround(1.005) * 100));
  assert.equal(LengthUnit.CENTIMETER.centimeterToUnit(0.1), Math.fround(0.1));
});

test('getMagnetizedLength equals Java\'s float for every pair of the fixture (LU:1023-1070, item 61, defect 612)', () => {
  for (const [name, length, delta, magnetized] of ROWS.M) {
    const got = LengthUnit[name].getMagnetizedLength(floatOf(length), floatOf(delta));
    assert.equal(floatBits(got), magnetized, `${name}.getMagnetizedLength(${floatOf(length)}, ${floatOf(delta)}): ${got}`);
  }
});

test('the height 30.33 of a new piece under magnetism is 30.300001, Java\'s 303 * 0.1f, not the double product 30.3 (LU:1038, item 61, defect 612)', () => {
  const [, , , height] = ROWS.M.find((r) => r[0] === 'CENTIMETER' && r[1] === floatBits(30.33) && r[2] === floatBits(0.1));
  assert.equal(floatOf(height), Math.fround(30.300001));
  assert.equal(LengthUnit.CENTIMETER.getMagnetizedLength(Math.fround(30.33), Math.fround(0.1)), Math.fround(30.300001));
});

test('getMagnetizedLength keeps a small positive length that rounds to 0 (LU:1038 and :1064), and a negative one rounds to 0 (the int 0 times the precision)', () => {
  const kept = (name) => floatOf(ROWS.M.find((r) => r[0] === name && r[1] === floatBits(0.04) && r[2] === floatBits(0.1))[3]);
  const negative = (name) => floatOf(ROWS.M.find((r) => r[0] === name && r[1] === floatBits(-0.04) && r[2] === floatBits(0.1))[3]);
  for (const name of ['CENTIMETER', 'INCH']) {
    assert.equal(kept(name), Math.fround(0.04), `Java keeps 0.04 in ${name}`);
    assert.equal(LengthUnit[name].getMagnetizedLength(Math.fround(0.04), Math.fround(0.1)), Math.fround(0.04));
    assert.ok(Object.is(negative(name), 0), `Java: the int 0 times the precision in ${name}`);
    assert.ok(Object.is(LengthUnit[name].getMagnetizedLength(Math.fround(-0.04), Math.fround(0.1)), 0));
  }
});

/** The text the page prints where it differs from Java on purpose: the foot mark of FOOT_DECIMALS' format with unit (ruling P3-T7-2), French's grouping separator (item 85). */
function ours(name, kind, javaText) {
  const text = javaText.replace(/\u202f/g, '\xa0');
  return name === 'FOOT_DECIMALS' && kind === 'u' ? `${text}'` : text;
}

test('getFormat, getFormatWithUnit and getAreaFormatWithUnit print what Java prints for 156 doubles in en, fr, de and the root locale, but the foot mark and French\'s grouping separator (defects 613, 614 and 616)', () => {
  const kept = { mark: 0, french: 0 };
  for (const [name, locale, kind, bits, javaText] of ROWS.F) {
    setLocale(locale);
    const expected = unescape(javaText);
    assert.equal(formatOf(name, kind).format(doubleOf(bits)), ours(name, kind, expected), `${name} ${locale} ${kind} ${doubleOf(bits)}`);
    kept.mark += name === 'FOOT_DECIMALS' && kind === 'u' ? 1 : 0;
    kept.french += expected.includes('\u202f') ? 1 : 0;
  }
  assert.deepEqual(kept, { mark: 624, french: 677 });
});

test('Java\'s foot mark is lost in the properties file: the message {0,number}\' of footDecimalsFormatWithUnit opens a quote that runs to its end, where {0,number}\'\' prints it (the cause of the kept difference, LengthUnit.properties:footDecimalsFormatWithUnit)', () => {
  assert.deepEqual(ROWS.Q.map(([pattern, text]) => [unescape(pattern), unescape(text)]), [['{0,number}\'', '3.281'], ['{0,number}\'\'', '3.281\'']]);
  setLocale('en');
  assert.equal(LengthUnit.FOOT_DECIMALS.getFormatWithUnit().format(100), '3.281\'');
  assert.equal(javaFormat('FOOT_DECIMALS', 'en', 'u', 100), '3.281', 'Java prints no mark');
  assert.equal(LengthUnit.FOOT_DECIMALS.getFormat().format(100), javaFormat('FOOT_DECIMALS', 'en', 'f', 100));
});

test('NaN prints with no unit where the unit is in the pattern of Java\'s DecimalFormat (the metric lengths with unit and every area, LU:76, :159, :243 and :327) and with it where the unit is in the message (INCH_DECIMALS), item 73 (b), defect 616', () => {
  setLocale('en');
  for (const [name, kind, text] of [['MILLIMETER', 'u', 'NaN'], ['CENTIMETER', 'u', 'NaN'], ['METER', 'u', 'NaN'], ['MILLIMETER', 'a', 'NaN'], ['INCH', 'a', 'NaN'], ['INCH_FRACTION', 'a', 'NaN'],
    ['INCH_DECIMALS', 'a', 'NaN'], ['FOOT_DECIMALS', 'a', 'NaN'], ['INCH_DECIMALS', 'u', 'NaN"'], ['INCH', 'f', '-NaN\''], ['INCH_FRACTION', 'f', '-NaN"']]) {
    assert.equal(javaFormat(name, 'en', kind, NaN), text, `Java prints ${text} for ${name} ${kind}`);
    assert.equal(formatOf(name, kind).format(NaN), text, `${name} ${kind}`);
  }
});

test('the infinities keep the unit and the prefix as Java\'s DecimalFormat prints them (LU:76 and :159)', () => {
  setLocale('en');
  assert.equal(LengthUnit.CENTIMETER.getFormatWithUnit().format(Infinity), javaFormat('CENTIMETER', 'en', 'u', Infinity));
  assert.equal(javaFormat('CENTIMETER', 'en', 'u', Infinity), '∞ cm');
  assert.equal(LengthUnit.INCH_FRACTION.getFormat().format(-Infinity), javaFormat('INCH_FRACTION', 'en', 'f', -Infinity));
});

test('the inches of the INCH_FRACTION format are grouped as Java\'s message {0,number,integer}" prints them (LU:851-858, defect 614), and not grouped when the format is not (the spinner\'s focused format)', () => {
  setLocale('en');
  const format = LengthUnit.INCH_FRACTION.getFormat();
  const inches = (x) => Math.fround(x * 2.54);
  assert.equal(format.format(inches(39360)), '39,360"');
  assert.equal(javaFormat('INCH_FRACTION', 'en', 'f', doubleOf('40f8686680000000')), '39,360"');
  assert.equal(format.format(doubleOf('40dd9fa800000000')), '11,942¾"');
  assert.equal(javaFormat('INCH_FRACTION', 'en', 'f', doubleOf('40dd9fa800000000')), '11,942¾"');
  const focused = format.clone();
  focused.setGroupingUsed(false);
  assert.equal(focused.format(doubleOf('40dd9fa800000000')), '11942¾"', 'not grouped, so that the parser reads it back');
});

test('the formats of the inch and the foot compute in Java\'s floats: 30.32124900817871 cm is 1\' and 12" in feet and inches, 11.938 inches with decimals, not 0\'11⅞", 11⅞" and 11.937 (LU:492-501, :836-858, defect 613)', () => {
  setLocale('en');
  const x = 30.32124900817871;
  assert.deepEqual(['INCH', 'INCH_FRACTION', 'INCH_DECIMALS'].map((name) => LengthUnit[name].getFormat().format(x)), ['1\'', '12"', '11.938']);
  assert.deepEqual(['INCH', 'INCH_FRACTION', 'INCH_DECIMALS'].map((name) => javaFormat(name, 'en', 'f', x)), ['1\'', '12"', '11.938']);
});

test('the meter family multiplies by the float of its multiplier, 0.01f for the meter: 100.75 cm is 1.007 m, not 1.008 (LU:735-742 and :243-244, defect 613)', () => {
  setLocale('en');
  assert.equal(LengthUnit.METER.getFormat().format(100.75), '1.007');
  assert.equal(javaFormat('METER', 'en', 'f', 100.75), '1.007');
  assert.equal(LengthUnit.METER.getFormatWithUnit().format(31.75), '0.317 m');
  assert.equal(javaFormat('METER', 'en', 'u', 31.75), '0.317 m');
});

/** Asserts the page parses a typed length as Java does (Java's error index aside, carry item 86). */
function assertParsedAsJava(name, locale, kind, start, typed) {
  const [result, ...columns] = javaParse(name, locale, kind, start, typed);
  const label = `${name} ${locale} ${kind} ${start} ${JSON.stringify(typed)}`;
  assert.deepEqual(parsed(name, locale, kind, start, typed), result === 'N' ? ['N', columns[0], '-1'] : ['V', ...columns], label);
}

test('parseObject returns Java\'s value, as the double of a float, and leaves the position where Java does, for every typed length of the fixture (LU:748-765, :882-995 and the formats of the inch and the foot, defects 615, 617 and 618)', () => {
  let nulls = 0;
  for (const [name, locale, kind, start, text, result, ...columns] of ROWS.P) {
    const typed = unescape(text);
    const got = parsed(name, locale, kind, Number(start), typed);
    const label = `${name} ${locale} ${kind} ${start} ${JSON.stringify(typed)}`;
    if (result === 'N') {
      nulls++;
      // the error index: Java's is where the parse failed (columns[1]); the bridge's DecimalFormat sets none, so ours is -1 (carry item 86)
      assert.deepEqual(got, ['N', columns[0], '-1'], `${label} (Java's error index: ${columns[1]})`);
    } else {
      assert.deepEqual(got, ['V', ...columns], label);
    }
  }
  assert.equal(nulls, 1139);
});

test('a typed length is read as the float Java reads: 0.1 cm is 0.10000000149011612, 12 m is 12 / 0.01f (LU:753, defect 615)', () => {
  assert.deepEqual(javaParse('CENTIMETER', 'en', 'f', 0, '0.1'), ['V', doubleBits(Math.fround(0.1)), '3', '-1']);
  assert.deepEqual(parsed('CENTIMETER', 'en', 'f', 0, '0.1'), ['V', doubleBits(Math.fround(0.1)), '3', '-1']);
  assert.equal(parsed('METER', 'en', 'f', 0, '12')[1], doubleBits(Math.fround(Math.fround(12) / Math.fround(0.01))));
  assert.equal(javaParse('METER', 'en', 'f', 0, '12')[1], doubleBits(Math.fround(Math.fround(12) / Math.fround(0.01))));
  assert.deepEqual(javaParse('INCH', 'en', 'f', 0, '12'), ['V', doubleBits(Math.fround(30.48)), '2', '-1']);
  assert.deepEqual(parsed('INCH', 'en', 'f', 0, '12'), ['V', doubleBits(Math.fround(30.48)), '2', '-1']);
});

test('feet and inches are read as Java reads them, an int of feet that wraps, and fractions that follow (LU:899, defect 618)', () => {
  assertParsedAsJava('INCH', 'en', 'f', 0, '5\'3 1/2"');
  assertParsedAsJava('INCH', 'en', 'f', 0, '-5\'3"');
  assertParsedAsJava('INCH', 'en', 'f', 0, '5\'3½"');
  assertParsedAsJava('INCH', 'en', 'f', 0, '2147483648\'');
  assertParsedAsJava('INCH', 'en', 'f', 0, '99999999999\'');
  assertParsedAsJava('INCH', 'en', 'f', 0, '100000000000000000000\'');
  assertParsedAsJava('INCH', 'en', 'f', 0, '-100000000000000000000\'');
  const feet = (count) => doubleBits(Math.fround(Math.fround(count * Math.fround(2.54)) * 12));
  assert.equal(parsed('INCH', 'en', 'f', 0, '2147483648\'')[1], feet(-2147483648), 'the int of 2147483648 is -2147483648 (Java wraps a long)');
  assert.equal(parsed('INCH', 'en', 'f', 0, '99999999999\'')[1], feet(1215752191));
  assert.equal(parsed('INCH', 'en', 'f', 0, '100000000000000000000\'')[1], feet(2147483647), 'a double beyond the longs saturates');
  assert.equal(parsed('INCH', 'en', 'f', 0, '-100000000000000000000\'')[1], feet(-2147483648));
});

test('the white spaces of a typed length are the ones of Character.isWhitespace: the no-break spaces are not skipped, the controls U+001C to U+001F and the ideographic space are (LU:1077, defect 617)', () => {
  const texts = ['5\'\u00a03"', '5\u2007\'', '5\u3000\'', '\u001f5', '\ufeff5', '5\u000b\'', '5\u2028\'', '5\u2008\'', '5 \u00a0\'', '5\'\u2007 3', '3\u3000\u3000"', '5\'\t 3"'];
  for (const text of texts) {
    for (const name of ['INCH', 'INCH_FRACTION', 'INCH_DECIMALS', 'FOOT_DECIMALS']) {
      assertParsedAsJava(name, 'en', 'f', 0, text);
    }
  }
  assert.deepEqual(javaParse('INCH', 'en', 'f', 0, '5\u3000\''), ['V', doubleBits(Math.fround(Math.fround(5 * Math.fround(2.54)) * 12)), '3', '-1']);
  assert.deepEqual(parsed('INCH', 'en', 'f', 0, '5\u3000\''), ['V', doubleBits(Math.fround(Math.fround(5 * Math.fround(2.54)) * 12)), '3', '-1'], 'the ideographic space is skipped');
  assert.deepEqual(javaParse('INCH', 'en', 'f', 0, '5\u2007\'').slice(0, 2), ['V', doubleBits(Math.fround(Math.fround(5 * Math.fround(2.54)) * 12))].slice(0, 1).concat([javaParse('INCH', 'en', 'f', 0, '5\u2007\'')[1]]));
});

test('the feet of a typed length are read by Java\'s integer parse: from the position, an optional minus and digits, no skipped space, null with no digit; no NaN reaches the int (defect 620)', () => {
  for (const text of ['.5\'', '.5\'3"', '-.5\'', '\u215d9 \'302', '"17\'', '\u00a08\'', 'abc5\'', '.25\' 3"']) {
    for (const name of ['INCH', 'INCH_FRACTION']) {
      assert.equal(javaParse(name, 'en', 'f', 0, text)[0], 'N', `Java refuses ${JSON.stringify(text)}`);
      assertParsedAsJava(name, 'en', 'f', 0, text);
    }
  }
  assert.deepEqual(parsed('INCH', 'en', 'f', 0, '.5\''), ['N', '0', '-1']);
  assert.equal(javaParse('INCH', 'en', 'f', 0, '5\'')[0], 'V');
  setLocale('en');
  const integers = page.NumberFormat.getIntegerInstance();
  const position = new page.ParsePosition(2);
  assert.equal(integers.parseObject('ab-12.5', position), -12);
  assert.equal(position.getIndex(), 5);
  assert.equal(integers.parseObject('x.5', new page.ParsePosition(1)), null);
});
