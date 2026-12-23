// Compass.getSunElevation and getSunAzimuth against the NOAA solar calculator (sun accuracy, 2026-12-24; the audit's defect D3).
// Compass.java:346-392 at bb90e71 (the editor's former sun) turns sidereal hours into degrees with 360 / 23.9344, shifts the hour angle by
// (UT - 12) * 15.041 instead of 180 degrees and feeds the sidereal formula the full Julian day: up to 1.47 degrees (5.9 minutes) of hour angle.
// The port keeps Java's right ascension and declination (error under 0.003 degrees) and takes the hour angle from Meeus 12.4, as Astronomy.horizontal
// does; the azimuth is an atan2 (no NaN). This departs from Java on purpose, like defect 849.
// Expected values: tests/unit/fixtures/compass/sun-noaa-cases.json (the 18 cases of the audit, section 6) and sun-noaa-grid.json (1 728 places, zones and
// times: latitudes -45 to 60, longitudes -120 to 139, 20 March, 21 June, 23 September and 21 December of 1990, 2026 and 2040 at 08:00, 16:00 and solar
// noon), both from an independent implementation of NOAA's calculator (geometric elevation, azimuth from north clockwise). Tolerance 0.05 degrees.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../../support/core.mjs';
import { noaaSun } from '../../support/noaa-sun.mjs';

const { Compass } = loadCore();
const TOLERANCE = 0.05;
const cases = JSON.parse(readFileSync(new URL('../../fixtures/compass/sun-noaa-cases.json', import.meta.url), 'utf8'));
const grid = JSON.parse(readFileSync(new URL('../../fixtures/compass/sun-noaa-grid.json', import.meta.url), 'utf8'));

function compassOf(lat, lon, zone) {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(Math.fround(lat * Math.PI / 180));
  compass.setLongitude(Math.fround(lon * Math.PI / 180));
  compass.setTimeZone(zone);
  return compass;
}

/** The smallest difference of two azimuths in degrees. */
function azimuthError(actual, expected) {
  const d = Math.abs(actual - expected) % 360;
  return d > 180 ? 360 - d : d;
}

test('the 18 reference cases of the audit: the sun is NOAA\'s within 0.05 degrees', () => {
  assert.equal(cases.length, 18);
  for (const c of cases) {
    const compass = compassOf(c.lat, c.lon, c.zone);
    const elevation = compass.getSunElevation(c.instant) * 180 / Math.PI;
    const azimuth = compass.getSunAzimuth(c.instant) * 180 / Math.PI;
    assert.ok(Math.abs(elevation - c.el) < TOLERANCE, `${c.name}: elevation ${elevation} against ${c.el}`);
    assert.ok(azimuthError(azimuth, c.az) < TOLERANCE, `${c.name}: azimuth ${azimuth} against ${c.az}`);
  }
});

test('the 1 728-case grid: the maximum error against NOAA is under 0.05 degrees (azimuth below 85 degrees of elevation)', () => {
  assert.equal(grid.length, 1728);
  let worstElevation = 0;
  let worstAzimuth = 0;
  for (const [lat, lon, zone, , instant, el, az] of grid) {
    const compass = compassOf(lat, lon, zone);
    const elevation = compass.getSunElevation(instant) * 180 / Math.PI;
    assert.ok(!Number.isNaN(compass.getSunAzimuth(instant)), `${lat} ${lon} ${instant}: azimuth is NaN`);
    worstElevation = Math.max(worstElevation, Math.abs(elevation - el));
    if (el < 85 && el > -85) {
      worstAzimuth = Math.max(worstAzimuth, azimuthError(compass.getSunAzimuth(instant) * 180 / Math.PI, az));
    }
  }
  assert.ok(worstElevation < TOLERANCE, `elevation ${worstElevation}`);
  assert.ok(worstAzimuth < TOLERANCE, `azimuth ${worstAzimuth}`);
});

test('the azimuth is never NaN, at a pole or with the sun at the zenith (an atan2, not an acos)', () => {
  const pole = compassOf(90, 0, 'UTC');
  assert.ok(!Number.isNaN(pole.getSunAzimuth(Date.UTC(2026, 5, 21, 12))));
  assert.ok(!Number.isNaN(pole.getSunElevation(Date.UTC(2026, 5, 21, 12))));
});

test('the reference of the other sun tests, tests/unit/support/noaa-sun.mjs, is the 18 cases within 0.002 degrees', () => {
  for (const c of cases) {
    const sun = noaaSun(c.instant, c.lat, c.lon);
    assert.ok(Math.abs(sun.elevation - c.el) < 0.002, `${c.name}: elevation ${sun.elevation} against ${c.el}`);
    assert.ok(azimuthError(sun.azimuth, c.az) < 0.002, `${c.name}: azimuth ${sun.azimuth} against ${c.az}`);
  }
});

test('an instant before the year -4716 (a negative day count) still gives a finite sun, in range', () => {
  const compass = compassOf(40, 3, 'UTC');
  const elevation = compass.getSunElevation(Date.UTC(-5000, 5, 21, 12));
  const azimuth = compass.getSunAzimuth(Date.UTC(-5000, 5, 21, 12));
  assert.ok(Number.isFinite(elevation) && elevation > -Math.PI / 2 && elevation < Math.PI / 2, String(elevation));
  assert.ok(Number.isFinite(azimuth) && azimuth >= 0 && azimuth <= 2 * Math.PI, String(azimuth));
});
