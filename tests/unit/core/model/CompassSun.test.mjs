// Unit tests of Compass.getSunElevation and Compass.getSunAzimuth (sh3djs/src/core/model/Compass.ts), ported from
// Compass.java:327-413 at bb90e71 (updateSunLocation, computeJulianDay, toSiderealTime). Expected values: the fixture
// tests/unit/fixtures/compass/sun-java-output.txt, printed by OpenJDK 21 running Compass.java of bb90e71 (its "#" lines are the program and
// the commands that regenerate it): the elevation and azimuth as Float.floatToRawIntBits, and for the four zones with a fractional offset
// (Kolkata +5:30, Kathmandu +5:45, St. John's -3:30/-2:30, Adelaide +9:30/+10:30) two more columns: a copy of updateSunLocation whose only
// change is the zone offsets read in fractional hours (defect 849, ruling L-D).
// V8's and the JDK's Math.sin, Math.acos... may round a double differently, so a value may be one float apart from Java's: the test counts
// those and fails above 1 % of the values, or on any other difference.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../../support/core.mjs';

const page = loadCore();
const { Compass } = page;

const view = new DataView(new ArrayBuffer(4));
/** The float of the bits Float.floatToRawIntBits printed. */
function floatOf(bits) {
  view.setInt32(0, bits);
  return view.getFloat32(0);
}
/** The bits of a float, as a number comparable by order within one sign (the float's neighbours differ by 1). */
function orderedBits(value) {
  view.setFloat32(0, value);
  const bits = view.getInt32(0);
  return bits < 0 ? -(bits & 0x7fffffff) : bits;
}

/** The fixture's lines: the places and times, Java's floats. */
const lines = readFileSync(new URL('../../fixtures/compass/sun-java-output.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const f = line.split(' ');
    return {
      zone: f[2], time: Number(f[3]), latitude: floatOf(Number(f[4])), longitude: floatOf(Number(f[5])),
      elevation: floatOf(Number(f[6])), azimuth: floatOf(Number(f[7])),
      fixedElevation: f.length > 14 ? floatOf(Number(f[14])) : null, fixedAzimuth: f.length > 14 ? floatOf(Number(f[15])) : null,
    };
  });

function compassOf(line) {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(line.latitude);
  compass.setLongitude(line.longitude);
  compass.setTimeZone(line.zone);
  return compass;
}

/** 0 when the two floats are the same (NaN included), 1 when neighbours, else 2. */
function distance(actual, expected) {
  if (Number.isNaN(expected)) {
    return Number.isNaN(actual) ? 0 : 2;
  }
  if (actual === expected) {
    return 0;
  }
  return Math.abs(orderedBits(actual) - orderedBits(expected)) === 1 ? 1 : 2;
}

/** Compares `values` (pairs of [actual, expected]) and returns how many were one float apart; fails on any other difference. */
function compare(values, what) {
  let apart = 0;
  for (const [actual, expected, label] of values) {
    const d = distance(actual, expected);
    assert.ok(d < 2, `${what}: ${label}: ${actual} is not Java's ${expected}`);
    apart += d;
  }
  assert.ok(apart <= values.length / 100, `${what}: ${apart} of ${values.length} values are one float apart`);
  return apart;
}

const FRACTIONAL = ['Asia/Kolkata', 'Asia/Kathmandu', 'America/St_Johns', 'Australia/Adelaide'];

test('the fixture holds every place and time of Task 1 (2552 lines, four fractional zones)', () => {
  assert.equal(lines.length, 2552);
  assert.deepEqual([...new Set(lines.filter((l) => l.fixedElevation !== null).map((l) => l.zone))].sort(), [...FRACTIONAL].sort());
  assert.equal(new Set(lines.map((l) => l.zone)).size, 11);
});

test('getSunElevation and getSunAzimuth are Java\'s floats (Compass.java:327-413) in every whole-hour zone', () => {
  const values = [];
  for (const line of lines.filter((l) => l.fixedElevation === null)) {
    const compass = compassOf(line);
    values.push([compass.getSunElevation(line.time), line.elevation, `${line.zone} ${line.time} elevation`]);
    values.push([compass.getSunAzimuth(line.time), line.azimuth, `${line.zone} ${line.time} azimuth`]);
  }
  assert.ok(values.length > 3000);
  compare(values, 'whole-hour zones');
});

test('in a fractional zone the offsets are read in fractional hours: the corrected values of the probe (defect 849)', () => {
  // Compass.java:358-359 truncates getRawOffset() / 3600000 and DST_OFFSET / 3600000 to whole hours (India +5:30 read as +5)
  const values = [];
  const different = [];
  for (const line of lines.filter((l) => l.fixedElevation !== null)) {
    const compass = compassOf(line);
    values.push([compass.getSunElevation(line.time), line.fixedElevation, `${line.zone} ${line.time} elevation`]);
    values.push([compass.getSunAzimuth(line.time), line.fixedAzimuth, `${line.zone} ${line.time} azimuth`]);
    // Java's own columns differ from the corrected ones on every line: the defect is real (the half hour moves the sun by 7.5 degrees)
    different.push(line.elevation !== line.fixedElevation || line.azimuth !== line.fixedAzimuth);
  }
  assert.ok(values.length === 1856);
  assert.ok(different.every(Boolean), 'Java\'s truncated values differ from the corrected ones on every line');
  compare(values, 'fractional zones');
});

test('a result is a float, and a second call with the same date gives the same value', () => {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(Math.fround(0.7));
  compass.setLongitude(Math.fround(-0.06));
  compass.setTimeZone('Europe/Madrid');
  const elevation = compass.getSunElevation(1782036000000);
  assert.equal(elevation, Math.fround(elevation));
  assert.equal(compass.getSunElevation(1782036000000), elevation);
  assert.equal(compass.getSunAzimuth(1782036000000), Math.fround(compass.getSunAzimuth(1782036000000)));
});
