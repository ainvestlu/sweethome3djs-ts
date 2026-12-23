// Astronomy (sh3djs/src/three/Astronomy.ts: the sun's direction as Java computes it, the moon's place and phase; the lighting plan, Task 1;
// docs/superpowers/specs/2026-12-21-lighting-design.md, sections 4.1 and 4.2).
// The sun: the places and times of tests/unit/fixtures/compass/sun-java-output.txt (printed by OpenJDK 21 running Compass.java) and NOAA's calculator
// (tests/unit/support/noaa-sun.mjs): sunDirection is the direction of AbstractPhotoRenderer.getSunDirection (AbstractPhotoRenderer.java:278-285 at bb90e71, a copy of its
// formula pinned by the "direction" test) built from NOAA's elevation and azimuth, within 0.1 degrees (sun accuracy, 2026-12-24: Java's hour angle is up to 1.47
// degrees off, so Java's floats are no longer the sun's).
// The moon: the published values of Meeus, Astronomical Algorithms (2nd edition), examples 47.a (the moon on 1992-04-12 0h TD), 48.a (its
// illuminated fraction) and 13.b (Venus at Washington: elevation and azimuth from right ascension and declination), and the instants of the
// phases printed by the U.S. Naval Observatory (ruling P-F2: the angle between the ecliptic longitudes of the moon and the sun).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore } from '../support/core.mjs';
import { noaaSun } from '../support/noaa-sun.mjs';

const page = loadCore({ three: true });
const { Astronomy, Compass } = page;
const DEGREES = 180 / Math.PI;

const view = new DataView(new ArrayBuffer(4));
const floatOf = (bits) => { view.setInt32(0, bits); return view.getFloat32(0); };
const bitsOf = (value) => { view.setFloat32(0, value); const b = view.getInt32(0); return b < 0 ? -(b & 0x7fffffff) : b; };
/** True when two floats are the same or neighbours. */
const withinOneFloat = (actual, expected) => actual === expected || Math.abs(bitsOf(actual) - bitsOf(expected)) <= 1;

/** A compass at a place (degrees) in a zone, north direction `north`. */
function compassAt(latitude, longitude, zone, north = 0) {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(Math.fround(latitude * Math.PI / 180));
  compass.setLongitude(Math.fround(longitude * Math.PI / 180));
  compass.setTimeZone(zone);
  compass.setNorthDirection(Math.fround(north));
  return compass;
}

const HOUR = 3600000;
const lines = readFileSync(new URL('../fixtures/compass/sun-java-output.txt', import.meta.url), 'utf8')
  .split('\n').filter((line) => line !== '' && !line.startsWith('#')).map((line) => {
    const f = line.split(' ');
    return { zone: f[2], time: Number(f[3]), latitude: floatOf(Number(f[4])), longitude: floatOf(Number(f[5])), elevation: floatOf(Number(f[6])), azimuth: floatOf(Number(f[7])),
      // Java's own sun is the port's where Java's whole-hour offset (current raw + DST_OFFSET) is the real one (CompassSun.test.mjs)
      javaIsReal: Number(f[16]) % HOUR === 0 && Number(f[17]) % HOUR === 0 && Number(f[16]) + Number(f[17]) === Number(f[18]),
      north0: f.slice(8, 11).map((b) => floatOf(Number(b))), north12: f.slice(11, 14).map((b) => floatOf(Number(b))) };
  });

/** A camera's time that is `utc` (a real instant) in `zone`: the UTC fields of the result are the wall time of the zone. */
function cameraTimeOf(zone, utc) {
  const offset = page.TimeZone.getTimeZone(zone).getOffset(utc);
  return utc + offset;
}

test('sunDirection is the direction of NOAA\'s sun, within 0.1 degrees, for the north directions 0 and 1.2, at every place and time of the fixture', () => {
  let compared = 0;
  let overlap = 0;
  let worst = 0;
  for (const line of lines) {
    const cameraTime = cameraTimeOf(line.zone, line.time);
    if (page.Camera.convertTimeToTimeZone(cameraTime, line.zone) !== line.time) {
      overlap++; // a wall time a daylight saving change repeats reads as the later of the two instants
      continue;
    }
    const reference = noaaSun(line.time, line.latitude * DEGREES, line.longitude * DEGREES);
    for (const north of [0, 1.2]) {
      const compass = new Compass(0, 0, 100);
      compass.setLatitude(line.latitude);
      compass.setLongitude(line.longitude);
      compass.setTimeZone(line.zone);
      compass.setNorthDirection(Math.fround(north));
      const actual = page.Astronomy.sunDirection(compass, cameraTime);
      assert.equal(actual.length, 3);
      const wanted = Array.from(page.Astronomy.direction(reference.elevation / DEGREES, reference.azimuth / DEGREES, Math.fround(north)));
      const dot = actual[0] * wanted[0] + actual[1] * wanted[1] + actual[2] * wanted[2];
      worst = Math.max(worst, Math.acos(Math.min(1, dot)) * DEGREES);
      compared++;
    }
  }
  assert.equal(compared + 2 * overlap, 2 * lines.length);
  assert.ok(compared > 5000 && overlap < 20, `${compared} compared, ${overlap} in a repeated hour`);
  assert.ok(worst < 0.1, `worst angle ${worst}`);
});

test('direction is the formula of AbstractPhotoRenderer.getSunDirection (AbstractPhotoRenderer.java:278-285): (cos az cos el, sin el, sin az cos el) at the azimuth turned by the north and a quarter turn, as floats', () => {
  const [x, y, z] = Astronomy.direction(0.4, 1.1, 0.3);
  const turned = Math.fround(1.1 + (0.3 - Math.PI / 2));
  assert.equal(x, Math.fround(Math.cos(turned) * Math.cos(0.4)));
  assert.equal(y, Math.fround(Math.sin(0.4)));
  assert.equal(z, Math.fround(Math.sin(turned) * Math.cos(0.4)));
});

test('sunDirection of a NaN azimuth is the elevation-only vector at azimuth 0 (Java gives NaN there)', () => {
  const compass = new Compass(0, 0, 100);
  compass.setNorthDirection(Math.fround(0.5));
  compass.getSunElevation = () => Math.fround(0.3);
  compass.getSunAzimuth = () => NaN;
  const [x, y, z] = Astronomy.sunDirection(compass, 0);
  const az = Math.fround(Math.fround(0.5) - Math.PI / 2);
  assert.equal(x, Math.fround(Math.cos(az) * Math.cos(Math.fround(0.3))));
  assert.equal(y, Math.fround(Math.sin(Math.fround(0.3))));
  assert.equal(z, Math.fround(Math.sin(az) * Math.cos(Math.fround(0.3))));
});

test('at Tromso on 2026-06-21 at 00:00 (the midnight sun) and at the pole the direction has no NaN, and above the horizon at Tromso', () => {
  const tromso = compassAt(69.6492, 18.9553, 'Europe/Oslo');
  const midnight = Astronomy.sunDirection(tromso, Date.UTC(2026, 5, 21, 0, 0));
  assert.ok(midnight.every((v) => !Number.isNaN(v)));
  assert.ok(midnight[1] > 0, `y ${midnight[1]}`);
  const pole = compassAt(90, 0, 'UTC');
  for (const month of [2, 5, 8, 11]) {
    for (let hour = 0; hour < 24; hour += 3) {
      assert.ok(Astronomy.sunDirection(pole, Date.UTC(2026, month, 21, hour)).every((v) => !Number.isNaN(v)), `${month} ${hour}`);
    }
  }
});

const julianDayToTime = (jd) => Math.round((jd - 2440587.5) * 86400000);
/** The moon at an instant (UTC compass, so the camera's time is the instant). */
const moonAt = (utc, compass = compassAt(0, 0, 'UTC')) => Astronomy.moon(compass, utc);

test('the moon at JD 2448724.5 is Meeus example 47.a within 0.15 degrees (longitude, latitude, right ascension, declination, parallax)', () => {
  // Meeus 47.a: 1992 April 12, 0h TD: lambda 133.162655, beta -3.229126, alpha 134.688470, delta 13.768368, pi 0.991990
  const moon = moonAt(julianDayToTime(2448724.5));
  assert.ok(Math.abs(moon.longitude * DEGREES - 133.162655) < 0.15, `lambda ${moon.longitude * DEGREES}`);
  assert.ok(Math.abs(moon.latitude * DEGREES - -3.229126) < 0.15, `beta ${moon.latitude * DEGREES}`);
  assert.ok(Math.abs(moon.rightAscension * DEGREES - 134.688470) < 0.15, `alpha ${moon.rightAscension * DEGREES}`);
  assert.ok(Math.abs(moon.declination * DEGREES - 13.768368) < 0.15, `delta ${moon.declination * DEGREES}`);
  assert.ok(Math.abs(moon.parallax * DEGREES - 0.991990) < 0.15, `pi ${moon.parallax * DEGREES}`);
});

test('the illuminated fraction at JD 2448724.5 is Meeus example 48.a, 0.6786, within 0.002, and the moon is waxing', () => {
  const moon = moonAt(julianDayToTime(2448724.5));
  assert.ok(Math.abs(moon.illuminated - 0.6786) < 0.002, `k ${moon.illuminated}`);
  assert.equal(moon.waxing, true);
  assert.ok(Math.abs(moon.illuminated - (1 - Math.cos(moon.elongation)) / 2) < 1e-12);
});

test('horizontal turns Meeus example 13.b (Venus at Washington, 1987-04-10 19:21 UT) into elevation 15.1249 and azimuth 248.0337 from north, within 0.01 degrees', () => {
  // right ascension 347.3193, declination -6.719892, latitude 38 55 17 N, longitude 77 03 56 W (east positive: minus); Greenwich mean sidereal time 128.7378734 at that instant
  const radians = (degrees) => degrees / DEGREES;
  const latitude = 38 + 55 / 60 + 17 / 3600;
  const longitude = -(77 + 3 / 60 + 56 / 3600);
  const place = Astronomy.horizontal(radians(347.3193), radians(-6.719892), radians(latitude), radians(longitude), Date.UTC(1987, 3, 10, 19, 21));
  assert.ok(Math.abs(place.elevation * DEGREES - 15.1249) < 0.01, `elevation ${place.elevation * DEGREES}`);
  assert.ok(Math.abs(place.azimuth * DEGREES - 248.0337) < 0.01, `azimuth ${place.azimuth * DEGREES}`);
});

test('the phase angle is within 0.5 degrees of 0, 90, 180 and 270 at the six USNO instants, waxing at the first quarter and not at the last', () => {
  // U.S. Naval Observatory, Phases of the Moon (UTC)
  const instants = [
    ['new moon 2000-01-06 18:14', Date.UTC(2000, 0, 6, 18, 14), 0],
    ['new moon 2024-01-11 11:57', Date.UTC(2024, 0, 11, 11, 57), 0],
    ['first quarter 2024-01-18 03:53', Date.UTC(2024, 0, 18, 3, 53), 90],
    ['full moon 2000-01-21 04:40', Date.UTC(2000, 0, 21, 4, 40), 180],
    ['full moon 2024-01-25 17:54', Date.UTC(2024, 0, 25, 17, 54), 180],
    ['last quarter 2024-02-02 23:18', Date.UTC(2024, 1, 2, 23, 18), 270],
  ];
  for (const [name, utc, expected] of instants) {
    const moon = moonAt(utc);
    let difference = Math.abs(moon.phaseAngle * DEGREES - expected);
    difference = Math.min(difference, 360 - difference);
    assert.ok(difference < 0.5, `${name}: phase angle ${moon.phaseAngle * DEGREES}`);
  }
  assert.equal(moonAt(instants[2][1]).waxing, true);
  assert.equal(moonAt(instants[5][1]).waxing, false);
  // the illuminated fraction at the instants: new about 0, quarters about a half, full about 1
  assert.ok(moonAt(instants[0][1]).illuminated < 0.01);
  assert.ok(moonAt(instants[3][1]).illuminated > 0.99);
  assert.ok(Math.abs(moonAt(instants[2][1]).illuminated - 0.5) < 0.02);
});

test('moon().direction is the sun\'s direction formula applied to the moon\'s elevation and azimuth, with the compass\'s north', () => {
  const compass = compassAt(40.4168, -3.7038, 'Europe/Madrid', 1.2);
  const cameraTime = Date.UTC(2026, 5, 21, 23, 30);
  const moon = Astronomy.moon(compass, cameraTime);
  const az = Math.fround(moon.azimuth + (Math.fround(1.2) - Math.PI / 2));
  assert.deepEqual(Array.from(moon.direction), [Math.fround(Math.cos(az) * Math.cos(moon.elevation)), Math.fround(Math.sin(moon.elevation)),
    Math.fround(Math.sin(az) * Math.cos(moon.elevation))]);
  assert.deepEqual(Array.from(moon.direction), Array.from(Astronomy.direction(moon.elevation, moon.azimuth, Math.fround(1.2))));
  // the camera's time is read in the compass's zone: 23:30 in Madrid in June is 21:30 UTC
  assert.deepEqual(Array.from(moon.direction), Array.from(moonAt(Date.UTC(2026, 5, 21, 21, 30), compassAt(40.4168, -3.7038, 'UTC', 1.2)).direction));
});

test('the moon\'s elevation is the geometric one less the parallax times the cosine of the elevation, the azimuth the geometric one', () => {
  // Madrid, 2026-06-21: the elevation of the moon over a day stays within the horizon-to-zenith range and is the topocentric one
  const compass = compassAt(40.4168, -3.7038, 'UTC');
  const base = Date.UTC(2026, 5, 21, 0, 0);
  for (let i = 0; i < 48; i++) {
    const moon = moonAt(base + i * 1800000, compass);
    const geometric = Astronomy.horizontal(moon.rightAscension, moon.declination, compass.getLatitude(), compass.getLongitude(), base + i * 1800000);
    assert.ok(Math.abs(moon.elevation - (geometric.elevation - moon.parallax * Math.cos(geometric.elevation))) < 1e-12);
    assert.equal(moon.azimuth, geometric.azimuth);
  }
});

test('siderealAngle is Greenwich mean sidereal time plus the longitude: 2000-01-01 12:00 UTC gives 280.46061837 degrees at Greenwich, and a day later 0.9856 degrees more', () => {
  // Meeus 12.4 at JD 2451545.0: theta0 = 280.46061837 degrees
  const greenwich = compassAt(0, 0, 'UTC');
  assert.ok(Math.abs(Astronomy.siderealAngle(greenwich, Date.UTC(2000, 0, 1, 12)) * DEGREES - 280.46061837) < 1e-9);
  const next = Astronomy.siderealAngle(greenwich, Date.UTC(2000, 0, 2, 12)) * DEGREES;
  assert.ok(Math.abs(next - ((280.46061837 + 360.98564736629) % 360)) < 1e-9);
  // 90 degrees east adds a quarter turn, the sum brought into [0, 360)
  const east = compassAt(90, 90, 'UTC');
  const angle = Astronomy.siderealAngle(east, Date.UTC(2000, 0, 1, 12)) * DEGREES;
  assert.ok(Math.abs(angle - ((280.46061837 + 90) % 360)) < 1e-5, String(angle));
  // before the epoch the angle is still in range
  const before = Astronomy.siderealAngle(greenwich, Date.UTC(1950, 0, 1, 0));
  assert.ok(before >= 0 && before < 2 * Math.PI);
});

test('the moon\'s phase angle stays in [0, 2 PI) and illuminated in [0, 1] over a lunar month, waxing exactly while the angle is under PI', () => {
  let waxing = 0;
  for (let i = 0; i < 60; i++) {
    const moon = moonAt(Date.UTC(2026, 5, 1) + i * 12 * 3600000);
    assert.ok(moon.phaseAngle >= 0 && moon.phaseAngle < 2 * Math.PI);
    assert.ok(moon.illuminated >= 0 && moon.illuminated <= 1);
    assert.equal(moon.waxing, moon.phaseAngle < Math.PI);
    assert.ok(moon.rightAscension >= 0 && moon.rightAscension < 2 * Math.PI);
    waxing += moon.waxing ? 1 : 0;
  }
  assert.ok(waxing > 20 && waxing < 40);
});
