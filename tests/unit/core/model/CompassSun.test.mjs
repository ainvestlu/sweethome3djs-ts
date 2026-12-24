// Unit tests of Compass.getSunElevation and Compass.getSunAzimuth (sh3djs/src/core/model/Compass.ts), ported from
// Compass.java:327-413 at bb90e71 (updateSunLocation, computeJulianDay), with the hour angle of Meeus 12.4 instead of Java's (sun accuracy, 2026-12-24:
// Java's is up to 1.47 degrees off; CompassSunNoaa.test.mjs pins the 18 reference cases and the 1 728-case grid of NOAA's calculator).
// The places, zones and times: the fixture tests/unit/fixtures/compass/sun-java-output.txt, printed by OpenJDK 21 running Compass.java of bb90e71 (its "#" lines
// are the program and the commands that regenerate it): the elevation and azimuth as Float.floatToRawIntBits, then those of a copy of updateSunLocation
// that reads the date's own ZONE_OFFSET and DST_OFFSET in fractional hours (the corrected formula, defect 849), then Java's getRawOffset(), DST_OFFSET and the real
// offset of the instant. Java reads the zone's current raw offset for every date and the offsets as whole hours, which put the Sun of a zone with a fractional
// offset (India, Nepal, Newfoundland, Adelaide) minutes off: the port reads the date's real offset in fractional hours. The port's values are no longer Java's
// (the hour angle is not), so each line is compared with NOAA's calculator, tests/unit/support/noaa-sun.mjs, within 0.05 degrees: a zone read wrongly by an
// hour is 15 degrees off, so the fixture's zones and DST days still prove the offsets. Java's own columns are kept for the two tests of the defect 849 below.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../../support/core.mjs';
import { noaaSun } from '../../support/noaa-sun.mjs';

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

const HOUR = 3600000;
/** The fixture's lines: the places and times, Java's floats, the corrected floats and the offsets. */
const lines = readFileSync(new URL('../../fixtures/compass/sun-java-output.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const f = line.split(' ');
    const line1 = {
      zone: f[2], time: Number(f[3]), latitude: floatOf(Number(f[4])), longitude: floatOf(Number(f[5])),
      elevation: floatOf(Number(f[6])), azimuth: floatOf(Number(f[7])),
      correctedElevation: floatOf(Number(f[14])), correctedAzimuth: floatOf(Number(f[15])),
      raw: Number(f[16]), saving: Number(f[17]), real: Number(f[18]),
    };
    // Java's own sun is the port's where its whole-hour offset is the real one
    line1.javaIsReal = line1.raw % HOUR === 0 && line1.saving % HOUR === 0 && line1.raw + line1.saving === line1.real;
    return line1;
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

const DST_PLACES = ['Europe/Madrid', 'America/New_York', 'Australia/Sydney', 'Europe/Oslo', 'America/St_Johns', 'Australia/Adelaide'];
const ZONES = [...DST_PLACES, 'Atlantic/Reykjavik', 'Asia/Kolkata', 'America/Guayaquil', 'UTC', 'Asia/Kathmandu'];

test('the fixture holds every place and time of Task 1: 4 fixed days, and the two DST change days of a DST place, at 8 hours each, and 200 random times per place', () => {
  assert.equal(lines.length, 2648);
  assert.deepEqual([...new Set(lines.map((l) => l.zone))].sort(), [...ZONES].sort());
  for (const zone of ZONES) {
    // the fixed days come first in each place's lines: 8 hours a day
    const count = lines.filter((l) => l.zone === zone).length;
    assert.equal(count, (DST_PLACES.includes(zone) ? 6 : 4) * 8 + 200, zone);
  }
});

test('getSunElevation and getSunAzimuth are NOAA\'s within 0.05 degrees at every place, zone and time of the fixture (Java\'s offsets and the real ones, fractional hours and DST days included)', () => {
  let worstElevation = 0;
  let worstAzimuth = 0;
  for (const line of lines) {
    const compass = compassOf(line);
    const reference = noaaSun(line.time, line.latitude * 180 / Math.PI, line.longitude * 180 / Math.PI);
    const elevation = compass.getSunElevation(line.time) * 180 / Math.PI;
    const azimuth = compass.getSunAzimuth(line.time) * 180 / Math.PI;
    worstElevation = Math.max(worstElevation, Math.abs(elevation - reference.elevation));
    assert.ok(!Number.isNaN(azimuth), `${line.zone} ${line.time}: NaN azimuth`);
    if (Math.abs(reference.elevation) < 85) {
      const d = Math.abs(azimuth - reference.azimuth) % 360;
      worstAzimuth = Math.max(worstAzimuth, d > 180 ? 360 - d : d);
    }
  }
  assert.equal(lines.length, 2648);
  assert.ok(worstElevation < 0.05, `elevation ${worstElevation}`);
  assert.ok(worstAzimuth < 0.05, `azimuth ${worstAzimuth}`);
});

test('Java\'s truncated offsets differ from the corrected ones on every line whose real offset is not whole hours (the defect 849 is real)', () => {
  const others = lines.filter((l) => !l.javaIsReal);
  assert.ok(others.length >= 900, String(others.length)); // Kolkata, Kathmandu, St. John's and Adelaide, and the dates of a changed raw offset
  const fractional = others.filter((l) => l.real % HOUR !== 0);
  assert.ok(fractional.length >= 900, String(fractional.length));
  assert.ok(fractional.every((l) => l.elevation !== l.correctedElevation || l.azimuth !== l.correctedAzimuth),
    'Java\'s truncated values differ from the corrected ones on every such line');
});

test('where Java\'s offset is the real one the corrected columns are Java\'s own', () => {
  // the corrected formula changes nothing for whole hours (within one float)
  const values = [];
  for (const line of lines.filter((l) => l.javaIsReal)) {
    values.push([line.correctedElevation, line.elevation, `${line.zone} ${line.time} elevation`]);
    values.push([line.correctedAzimuth, line.azimuth, `${line.zone} ${line.time} azimuth`]);
  }
  compare(values, 'corrected against Java');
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
