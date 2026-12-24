// ShadowLinesModel (sh3djs/src/three/ShadowLinesModel.ts: the logic of the windows' shadow lines (beta), with no DOM and no Three.js; the design
// docs/superpowers/specs/2026-12-23-shadow-lines-design.md and the brief of 2026-12-24).
// The solar noon is pinned to NOAA's (tests/unit/support/noaa-sun.mjs, noaaSolarNoon: 720 - 4 longitude - the equation of time, the audit's noaa.py solar_noon_utc) within 5 s,
// the sun to NOAA's calculator within 0.05 degrees (refraction included at these heights); the profile angle to its definition, tan(omega) = tan(elevation) / cos(gamma);
// the column search and the share in shade to hand-made shadows whose edge is known.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';
import { noaaSun, noaaSolarNoon } from '../support/noaa-sun.mjs';

const page = loadCore({ three: true });
import { readFileSync } from 'node:fs';
const { ShadowLinesModel, Compass, TimeZone, Home, LightingBarModel } = page;
const RADIANS = Math.PI / 180;

function compassAt(latitude, longitude, zone, north = 0) {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(Math.fround(latitude * RADIANS));
  compass.setLongitude(Math.fround(longitude * RADIANS));
  compass.setTimeZone(zone);
  compass.setNorthDirection(Math.fround(north));
  return compass;
}
const PLACES = [[49.6, 6.13, 'Europe/Luxembourg'], [-33.9, 151.2, 'Australia/Sydney'], [40.4, -3.7, 'Europe/Madrid'], [64.1, -21.9, 'Atlantic/Reykjavik'], [10, 100, 'Asia/Bangkok'],
  [-54.8, -68.3, 'America/Argentina/Ushuaia'], [0.5, 30, 'Africa/Kampala']];

test('the solar noon is NOAA\'s within 5 s at the solstices and the equinox, in the northern and the southern hemisphere, from the tropics to 65 degrees', () => {
  for (const [latitude, longitude, zone] of PLACES) {
    const compass = compassAt(latitude, longitude, zone);
    for (const [month, day] of [[5, 21], [11, 21], [2, 20]]) {
      const got = ShadowLinesModel.solarNoon(compass, 2026, month, day);
      const want = noaaSolarNoon(2026, month, day, Math.fround(longitude * RADIANS) / RADIANS);
      assert.ok(Math.abs(got - want) <= 5000, `${zone} ${month}/${day}: ${new Date(got).toISOString()} against NOAA ${new Date(want).toISOString()}`);
    }
  }
});

test('Luxembourg: the summer noon is 13:37:18 on the clock, the sun 63.8 degrees high due south, the winter noon 12:33 at 17.0 degrees, the equinox 12:43 at 40.4', () => {
  const compass = compassAt(49.6, 6.13, 'Europe/Luxembourg');
  const summer = ShadowLinesModel.seasonInstant(compass, 'summer', 2026);
  const winter = ShadowLinesModel.seasonInstant(compass, 'winter', 2026);
  const equinox = ShadowLinesModel.equinoxInstant(compass, 2026);
  const clock = (i) => new Date(i.cameraTime).toISOString().slice(0, 19);
  assert.ok(Math.abs(Date.parse(clock(summer) + 'Z') - Date.parse('2026-06-21T13:37:18Z')) <= 30000, clock(summer));
  assert.ok(Math.abs(Date.parse(clock(winter) + 'Z') - Date.parse('2026-12-21T12:33:33Z')) <= 30000, clock(winter));
  assert.ok(Math.abs(Date.parse(clock(equinox) + 'Z') - Date.parse('2026-03-20T12:42:55Z')) <= 30000, clock(equinox));
  assert.deepEqual([summer.season, winter.season], ['summer', 'winter']);
  for (const [instant, elevation] of [[summer, 63.84], [winter, 16.99], [equinox, 40.4]]) {
    assert.ok(Math.abs(instant.sun.elevation / RADIANS - elevation) <= 0.1, `${instant.sun.elevation / RADIANS} against ${elevation}`);
    assert.ok(Math.abs(instant.sun.azimuth / RADIANS - 180) <= 0.1, 'due south at the noon');
    const noaa = noaaSun(instant.utc, 49.6, 6.13);
    assert.ok(Math.abs(instant.sun.elevation / RADIANS - noaa.elevation) <= 0.08, 'the sun is NOAA\'s (the editor\'s is refracted: up to 0.06 degree at 17)');
    assert.ok(Math.abs(instant.sun.azimuth / RADIANS - noaa.azimuth) <= 0.05);
  }
  // the camera's time is the wall clock of the home's zone: UTC fields 13:37 in CEST
  assert.equal(new Date(summer.cameraTime).getUTCHours(), 13);
  assert.equal(summer.cameraTime - summer.utc, TimeZone.getTimeZone('Europe/Luxembourg').getOffset(summer.utc));
  // the unit direction toward the sun is the light's: elevation and azimuth give back its components
  const d = summer.sun.direction;
  assert.ok(Math.abs(Math.hypot(d[0], d[1], d[2]) - 1) < 1e-6);
  assert.ok(Math.abs(Math.asin(d[1]) - summer.sun.elevation) < 1e-9);
});

test('summer is the June solstice north of the equator and the December one at or south of it; the year is the one asked', () => {
  const north = compassAt(49.6, 6.13, 'Europe/Luxembourg');
  const south = compassAt(-33.9, 151.2, 'Australia/Sydney');
  const days = (compass) => JSON.stringify([ShadowLinesModel.solsticeDay(compass, 'summer'), ShadowLinesModel.solsticeDay(compass, 'winter')]);
  assert.equal(days(north), '[[5,21],[11,21]]');
  assert.equal(days(south), '[[11,21],[5,21]]');
  assert.equal(days(compassAt(0, 0, 'UTC')), '[[5,21],[11,21]]');
  const sydney = ShadowLinesModel.seasonInstant(south, 'summer', 2031);
  assert.deepEqual([new Date(sydney.cameraTime).getUTCFullYear(), new Date(sydney.cameraTime).getUTCMonth(), new Date(sydney.cameraTime).getUTCDate()], [2031, 11, 21]);
  // the sun at Sydney's summer noon is high in the north: azimuth about 0 or 360
  const az = sydney.sun.azimuth / RADIANS;
  assert.ok(az < 5 || az > 355, String(az));
  // the 21st is within a day of the solstice: the declination moves under 0.01 degree around it
  const c = compassAt(49.6, 6.13, 'UTC');
  const a = noaaSun(ShadowLinesModel.solarNoon(c, 2026, 5, 21), 49.6, 6.13).elevation;
  const b = noaaSun(ShadowLinesModel.solarNoon(c, 2026, 5, 22), 49.6, 6.13).elevation;
  assert.ok(Math.abs(a - b) < 0.01, `${a} ${b}`);
});

test('a compass that finds no azimuth (the sun at the zenith or a pole) reads azimuth 0', () => {
  const compass = compassAt(49.6, 6.13, 'UTC');
  compass.getSunAzimuth = () => NaN;
  assert.equal(ShadowLinesModel.sunAt(compass, Date.UTC(2026, 5, 21, 12)).azimuth, 0);
});

test('the sun at the zenith (azimuth NaN in Java) reads 0; an azimuth below 0 is not produced', () => {
  const sun = ShadowLinesModel.sunAt(compassAt(0, 0, 'UTC'), Date.parse('2026-03-20T12:07:00Z'));
  assert.ok(sun.azimuth >= 0 && sun.azimuth <= 2 * Math.PI);
  assert.ok(sun.elevation > 1.5);
  const pole = ShadowLinesModel.sunAt(compassAt(90, 0, 'UTC'), Date.parse('2026-06-21T12:00:00Z'));
  assert.ok(Number.isFinite(pole.azimuth));
});

test('angles: wrap into (-PI, PI], the azimuth of a plan direction turned by the north direction, gamma and the profile angle tan(omega) = tan(elevation) / cos(gamma)', () => {
  const wrap = ShadowLinesModel.wrap;
  assert.equal(wrap(0), 0);
  assert.ok(Math.abs(wrap(3 * Math.PI / 2) + Math.PI / 2) < 1e-12);
  assert.ok(Math.abs(wrap(-3 * Math.PI / 2) - Math.PI / 2) < 1e-12);
  assert.equal(wrap(Math.PI), Math.PI);
  assert.equal(wrap(-Math.PI), Math.PI);
  // plan y grows south when north is up: a wall whose outward normal is (0, 1) looks south (180), (1, 0) east (90), (0, -1) north, (-1, 0) west (270)
  const deg = (r) => ((r / RADIANS) % 360 + 360) % 360;
  assert.ok(Math.abs(deg(ShadowLinesModel.azimuthOf(0, 1, 0)) - 180) < 1e-9);
  assert.ok(Math.abs(deg(ShadowLinesModel.azimuthOf(1, 0, 0)) - 90) < 1e-9);
  assert.ok(Math.abs(deg(ShadowLinesModel.azimuthOf(0, -1, 0))) < 1e-9 || Math.abs(deg(ShadowLinesModel.azimuthOf(0, -1, 0)) - 360) < 1e-9);
  assert.ok(Math.abs(deg(ShadowLinesModel.azimuthOf(-1, 0, 0)) - 270) < 1e-9);
  // a home whose north is turned a quarter turn (north direction PI / 2): the plan's "east" is north there... azimuth 90 - 90 = 0
  assert.ok(Math.abs(deg(ShadowLinesModel.azimuthOf(1, 0, Math.PI / 2))) < 1e-9);
  assert.ok(Math.abs(ShadowLinesModel.gammaOf(210 * RADIANS, 180 * RADIANS) - 30 * RADIANS) < 1e-12);
  assert.ok(Math.abs(ShadowLinesModel.gammaOf(10 * RADIANS, 350 * RADIANS) - 20 * RADIANS) < 1e-12, 'across north');
  const omega = ShadowLinesModel.profileAngle(63.84 * RADIANS, 30 * RADIANS);
  assert.ok(Math.abs(Math.tan(omega) - Math.tan(63.84 * RADIANS) / Math.cos(30 * RADIANS)) < 1e-12);
  assert.ok(Math.abs(ShadowLinesModel.profileAngle(17 * RADIANS, 0) - 17 * RADIANS) < 1e-12, 'facing the sun: the profile angle is the elevation');
  assert.equal(ShadowLinesModel.profileAngle(40 * RADIANS, 90 * RADIANS), null, 'the sun in the wall\'s plane: no direct sun');
  assert.equal(ShadowLinesModel.profileAngle(40 * RADIANS, 120 * RADIANS), null, 'behind the wall');
  assert.equal(ShadowLinesModel.profileAngle(40 * RADIANS, -100 * RADIANS), null);
  assert.equal(ShadowLinesModel.profileAngle(0, 0), null, 'the sun on the horizon');
  assert.equal(ShadowLinesModel.profileAngle(-5 * RADIANS, 0), null, 'below it');
});

test('searchColumn: the edge of a shadow found to 0.5 cm, the shaded length and the line of every case', () => {
  const T = ShadowLinesModel.TOLERANCE;
  // shaded from the top down to 170 (an overhang), a 200 cm glass
  let column = ShadowLinesModel.searchColumn((h) => h >= 170, 200, 12);
  assert.ok(Math.abs(column.height - 170) <= T / 2 + 0.01, String(column.height));
  assert.ok(Math.abs(column.shaded - 30) <= T, String(column.shaded));
  assert.equal(column.x, 12);
  // everything shaded: the line is the sill, all shaded; nothing shaded: the head, none
  column = ShadowLinesModel.searchColumn(() => true, 200, 0);
  assert.deepEqual([column.height, column.shaded], [0, 200]);
  column = ShadowLinesModel.searchColumn(() => false, 200, 0);
  assert.deepEqual([column.height, column.shaded], [200, 0]);
  assert.equal(column.below, null);
  // shaded from the bottom up to 60 (a parapet in front) and nothing from above: the line stays at the head, the shade from below is the second mark, the share counts it
  column = ShadowLinesModel.searchColumn((h) => h <= 60, 200, 0);
  assert.equal(column.height, 200);
  assert.ok(Math.abs(column.below - 60) <= T, String(column.below));
  assert.ok(Math.abs(column.shaded - 60) <= T);
  // a band in the middle (neither at the head nor on the sill) is no line: the main line stays at the head, the band is a mark of its own
  column = ShadowLinesModel.searchColumn((h) => h >= 80 && h <= 150, 200, 0);
  assert.equal(column.height, 200, 'the line is only from shade that reaches the head');
  assert.equal(column.below, null);
  assert.equal(column.bands.length, 1);
  assert.ok(Math.abs(column.bands[0][0] - 80) <= T && Math.abs(column.bands[0][1] - 150) <= T, String(column.bands[0]));
  assert.ok(Math.abs(column.shaded - 70) <= T, String(column.shaded));
  // a parapet 80 cm high and an overhang whose shade reaches down to 170: the line is the overhang's edge, the parapet's top the second mark, the share is both (80 + 30)
  column = ShadowLinesModel.searchColumn((h) => h <= 80 || h >= 170, 200, 0);
  assert.ok(Math.abs(column.height - 170) <= T, String(column.height));
  assert.ok(Math.abs(column.below - 80) <= T, String(column.below));
  assert.ok(Math.abs(column.shaded - 110) <= 2 * T, String(column.shaded));
  // shade on the sill and a band under the head: the sill's is the second mark, the band a mark of its own, no line (the shade does not reach the head)
  column = ShadowLinesModel.searchColumn((h) => h <= 120 || (h >= 150 && h <= 190), 200, 0);
  assert.ok(column.height === 200 && Math.abs(column.below - 120) <= T && column.bands.length === 1 && Math.abs(column.bands[0][0] - 150) <= T, `${column.height} ${column.below} ${column.bands}`);
  // several bands: the highest first; a rod's line is not at its bottom edge
  column = ShadowLinesModel.searchColumn((h) => (h >= 30 && h <= 40) || (h >= 100 && h <= 110) || h >= 190, 200, 0);
  assert.ok(Math.abs(column.height - 190) <= T && column.below == null && column.bands.length === 2 && column.bands[0][0] > column.bands[1][0], `${column.height} ${column.bands}`);
  // a 3 cm rod (louvre) is not missed: samples every 2 cm
  column = ShadowLinesModel.searchColumn((h) => h >= 98.5 && h <= 101.5, 200, 0);
  assert.ok(column.height === 200 && column.bands.length === 1 && Math.abs(column.shaded - 3) <= 2 * T, `${column.height} ${column.shaded}`);
  // louvres: a 3 cm slat every 10 cm gives 30 % in shade
  column = ShadowLinesModel.searchColumn((h) => h % 10 < 3, 200, 0);
  assert.ok(Math.abs(column.shaded / 200 - 0.3) < 0.03, String(column.shaded));
  // a glass so low that the samples' inset is half of it
  column = ShadowLinesModel.searchColumn((h) => h >= 0.15, 0.2, 0);
  assert.ok(column.shaded <= 0.2 && column.height <= 0.2);
  // the number of rays: a sample each 2 cm and a bisection of log2(2 / 0.5) steps each edge
  let rays = 0;
  ShadowLinesModel.searchColumn((h) => { rays++; return h >= 170; }, 200, 0);
  assert.ok(rays >= 100 && rays <= 100 + 3, `${rays} rays`);
});

test('shadedShare: the trapezoid mean of the columns\' shaded lengths over the glass height; one column stands for the whole glass', () => {
  const col = (x, shaded) => ({ x: x, height: 0, below: null, bands: [], shaded: shaded });
  assert.equal(ShadowLinesModel.shadedShare([col(1, 50), col(99, 50)], 200), 0.25);
  assert.equal(ShadowLinesModel.shadedShare([col(1, 200), col(50, 200), col(99, 200)], 200), 1);
  assert.equal(ShadowLinesModel.shadedShare([col(1, 0), col(99, 0)], 200), 0);
  // a shadow that covers the right half of the glass fully: a linear ramp between two columns, 25 % overall with the ends at 0 and 100 %... (200 at the right end)
  assert.equal(ShadowLinesModel.shadedShare([col(0, 0), col(10, 200)], 200), 0.5);
  assert.equal(ShadowLinesModel.shadedShare([col(5, 100)], 200), 0.5);
  assert.deepEqual([1, 100, 150, 400, 600].map(ShadowLinesModel.columnsFor), [9, 9, 9, 21, 25]);
  assert.equal(ShadowLinesModel.MIN_COLUMNS, 9);
  assert.equal(ShadowLinesModel.INSET, 1);
});

test('the words: English, French, Spanish and German, else English; the labels "Summer 100 % shaded" and "Winter 15 % shaded", "no direct sun", the detail line', () => {
  const en = ShadowLinesModel.textsOf('en');
  assert.equal(ShadowLinesModel.labelOf(en, 'summer', 1, false), 'Summer 100 % shaded');
  assert.equal(ShadowLinesModel.labelOf(en, 'winter', 0.15, false), 'Winter 15 % shaded');
  assert.equal(ShadowLinesModel.labelOf(en, 'winter', 0.1549, false), 'Winter 15 % shaded');
  assert.equal(ShadowLinesModel.labelOf(en, 'summer', null, false), 'Summer: no direct sun');
  assert.equal(ShadowLinesModel.labelOf(ShadowLinesModel.textsOf('fr_FR'), 'summer', 1, false), '\u00c9t\u00e9 100 % \u00e0 l\u2019ombre');
  assert.equal(ShadowLinesModel.labelOf(ShadowLinesModel.textsOf('es'), 'winter', 0.5, false), 'Invierno 50 % en sombra');
  assert.equal(ShadowLinesModel.labelOf(ShadowLinesModel.textsOf('de'), 'summer', null, false), 'Sommer: keine direkte Sonne');
  assert.equal(ShadowLinesModel.textsOf('de').switchLabel, 'Schattenlinien (Beta)');
  assert.equal(ShadowLinesModel.textsOf('it'), en);
  assert.equal(en.switchLabel, 'Shadow lines (beta)');
  const compass = compassAt(49.6, 6.13, 'Europe/Luxembourg');
  const summer = ShadowLinesModel.seasonInstant(compass, 'summer', 2026);
  assert.match(ShadowLinesModel.detailOf(en, 'summer', summer, 63.8 * RADIANS, 1), /^Summer 13:3\d \u00b7 sun 63\.8\u00b0 \u00b7 az 18[01]\.\d\u00b0 \u00b7 profile 63\.8\u00b0 \u00b7 100 % shaded$/);
  assert.match(ShadowLinesModel.detailOf(en, 'winter', summer, null, null), /^Winter 13:3\d \u00b7 sun 63\.8\u00b0 \u00b7 az 18[01]\.\d\u00b0 \u00b7 no direct sun$/);
  // a negative azimuth is turned into 0..360
  const turned = { ...summer, sun: { ...summer.sun, azimuth: -Math.PI / 2 } };
  assert.match(ShadowLinesModel.detailOf(en, 'summer', turned, null, 0), /az 270\.0\u00b0 \u00b7 0 % shaded$/);
});

test('the setting is a property of the home: on, else off; changing it marks the home modified', () => {
  const home = new Home();
  assert.equal(ShadowLinesModel.isOn(home), false);
  home.setModified(false);
  ShadowLinesModel.setOn(home, true);
  assert.equal(home.getProperty(ShadowLinesModel.PROPERTY), 'on');
  assert.equal(ShadowLinesModel.isOn(home), true);
  assert.equal(home.isModified(), true);
  ShadowLinesModel.setOn(home, false);
  assert.equal(home.getProperty(ShadowLinesModel.PROPERTY), null);
  assert.equal(ShadowLinesModel.isOn(home), false);
  assert.equal(ShadowLinesModel.PROPERTY, 'sweethome3djs-ts.shadow-lines');
});

test('the lines\' colours are the bar\'s date track (LightingBarModel.SUMMER, WINTER) and the Weatherglass chrome', () => {
  assert.equal('#' + ShadowLinesModel.SUMMER_COLOR.toString(16), LightingBarModel.SUMMER);
  assert.equal('#' + ShadowLinesModel.WINTER_COLOR.toString(16), LightingBarModel.WINTER);
  assert.equal(ShadowLinesModel.OUTLINE_COLOR, 0x141a24);
  assert.equal(ShadowLinesModel.LIFT, 0.2, 'the design: 2 mm in front of the glass');
});

test('refineColumns: a step of the shadow (an overhang over half the width) is found along the width, drawn as a step and integrated as one: 50 % within 1 point; a slope is left alone', () => {
  // an overhang whose shade (down to 100 of a 200 cm glass) covers x >= 50 of a 100 cm window: 50 % of the glass in the right half, 25 % overall
  const at = (x) => ShadowLinesModel.searchColumn((h) => x >= 50 && h >= 100, 200, x);
  const count = ShadowLinesModel.columnsFor(100);
  const columns = [];
  for (let i = 0; i < count; i++) columns.push(at(1 + 98 * i / (count - 1)));
  const refined = ShadowLinesModel.refineColumns(columns, at);
  assert.ok(refined.length > columns.length, 'the step added columns');
  const share = ShadowLinesModel.shadedShare(refined, 200);
  assert.ok(Math.abs(share - 0.25) <= 0.01, `share ${share}`);
  // the step is vertical: two neighbours less than 1 cm apart, one at the sill-to-head line and one at 100
  const jump = refined.filter((c, i) => i > 0 && Math.abs(c.height - refined[i - 1].height) > 50);
  assert.equal(jump.length, 1);
  assert.ok(jump[0].x - refined[refined.indexOf(jump[0]) - 1].x <= 0.5 + 1e-9);
  // a slope (the edge falls 20 cm over the whole width): no step is searched
  const slope = (x) => ShadowLinesModel.searchColumn((h) => h >= 150 - x * 0.2, 200, x);
  const ramp = [];
  for (let i = 0; i < count; i++) ramp.push(slope(1 + 98 * i / (count - 1)));
  assert.equal(ShadowLinesModel.refineColumns(ramp, slope).length, ramp.length);
  // a step that moves between two columns but is not there when searched (the neighbours agree on the bisection): nothing added; a shade from below counts as a difference
  const a = { x: 0, height: 200, below: null, bands: [], shaded: 0 };
  const b = { x: 10, height: 200, below: 60, bands: [], shaded: 60 };
  assert.equal(ShadowLinesModel.refineColumns([a, b], (x) => (x < 5 ? { ...a, x: x } : { ...b, x: x })).length, 4, 'found: the columns near the step are put in');
  const c = { x: 10, height: 200, below: 70, bands: [], shaded: 70 };
  const d = { x: 0, height: 200, below: 60, bands: [], shaded: 60 };
  assert.equal(ShadowLinesModel.refineColumns([d, c], (x) => ({ x: x, height: 200, below: 60 + x, bands: [], shaded: 60 + x })).length, 2, 'a slope of the shade from below');
  assert.equal(ShadowLinesModel.refineColumns([d, { x: 10, height: 200, below: 60, bands: [], shaded: 60 }], (x) => ({ ...d, x: x })).length, 2, 'no difference');
});

test('the solar noon crosses the NORTH meridian too (south of the equator and the tropics in their summer): within 5 s of NOAA at 54.8 S on 20 March, at Sydney, and at 10 N in June', () => {
  for (const [latitude, longitude, zone, month, day] of [[-54.8, -68.3, 'America/Argentina/Ushuaia', 2, 20], [-33.9, 151.2, 'Australia/Sydney', 11, 21], [-33.9, 151.2, 'Australia/Sydney', 5, 21],
    [10, 100, 'Asia/Bangkok', 5, 21], [5, 100, 'Asia/Bangkok', 5, 21], [-30, 20, 'Africa/Johannesburg', 11, 21]]) {
    const compass = compassAt(latitude, longitude, zone);
    const got = ShadowLinesModel.solarNoon(compass, 2026, month, day);
    const want = noaaSolarNoon(2026, month, day, Math.fround(longitude * RADIANS) / RADIANS);
    assert.ok(Math.abs(got - want) <= 5000, `${zone} ${month}/${day}: ${new Date(got).toISOString()} against NOAA ${new Date(want).toISOString()}`);
    const azimuth = compass.getSunAzimuth(got) / RADIANS;
    assert.ok(Math.abs(azimuth - 180) < 0.5 || azimuth < 0.5 || azimuth > 359.5, `azimuth ${azimuth}`);
  }
});

test('facingOf: which way the window faces and which side is outside, in the four languages; the tilted and below words exist', () => {
  const en = ShadowLinesModel.textsOf('en');
  assert.equal(ShadowLinesModel.facingOf(en, Math.PI, false, false, false), 'faces 180.0\u00b0 \u00b7 outside: back of the piece');
  assert.equal(ShadowLinesModel.facingOf(en, -Math.PI / 2, true, false, false), 'faces 270.0\u00b0 \u00b7 outside: front of the piece');
  for (const language of ['en', 'fr', 'es', 'de']) {
    const texts = ShadowLinesModel.textsOf(language);
    for (const key of ['facing', 'outsideFront', 'outsideBack', 'below', 'tilted']) assert.ok(texts[key].length > 3, language + ' ' + key);
  }
  assert.match(en.note, /Plants and cut-out/);
  // a guess says so, in each language; the label of a guessed window ends with a question mark
  assert.equal(ShadowLinesModel.facingOf(en, Math.PI, false, false, true), 'faces 180.0\u00b0 \u00b7 outside: back of the piece (guessed: check it)');
  assert.equal(ShadowLinesModel.facingOf(en, Math.PI, false, true, true), 'faces 180.0\u00b0 \u00b7 outside: back of the piece (set by hand) (guessed: check it)');
  assert.match(ShadowLinesModel.facingOf(ShadowLinesModel.textsOf('fr'), 0, true, false, true), /\(devin\u00e9\u00a0: \u00e0 v\u00e9rifier\)$/);
  assert.match(ShadowLinesModel.facingOf(ShadowLinesModel.textsOf('es'), 0, true, false, true), /\(supuesto: compru\u00e9balo\)$/);
  assert.match(ShadowLinesModel.facingOf(ShadowLinesModel.textsOf('de'), 0, true, false, true), /\(geraten: bitte pr\u00fcfen\)$/);
  assert.equal(ShadowLinesModel.labelOf(en, 'summer', 1, true), 'Summer 100 % shaded ?');
  assert.equal(ShadowLinesModel.labelOf(en, 'summer', null, true), 'Summer: no direct sun ?');
  // French puts a (no-break) space before a colon
  assert.equal(ShadowLinesModel.labelOf(ShadowLinesModel.textsOf('fr'), 'winter', null, false), 'Hiver\u00a0: pas de soleil direct');
  assert.equal(ShadowLinesModel.textsOf('en').colon, ':');
  assert.equal(ShadowLinesModel.labelOf(ShadowLinesModel.textsOf('fr'), 'winter', 0.5, true), 'Hiver 50 % \u00e0 l\u2019ombre\u00a0?', 'French: a no-break space before the question mark');
});

test('the labels\' plate and ink are the Weatherglass tokens --wg-chrome and --wg-text of the stylesheet', () => {
  const css = readFileSync(new URL('../../../sh3djs/lib/sweethome3djs.css', import.meta.url), 'utf8');
  const token = (name) => new RegExp('--' + name + ':\\s*#([0-9a-f]{6})').exec(css)[1];
  assert.equal(ShadowLinesModel.PLATE_COLOR.toString(16).padStart(6, '0'), token('wg-chrome'));
  assert.equal(ShadowLinesModel.TEXT_COLOR.toString(16).padStart(6, '0'), token('wg-text'));
  assert.equal(ShadowLinesModel.OUTLINE_COLOR, ShadowLinesModel.PLATE_COLOR);
});

test('solarNoon with no meridian crossing within 2 minutes of the highest sun (the sun at the zenith, whose azimuth does not move) keeps the highest sun', () => {
  const real = compassAt(49.6, 6.13, 'Europe/Luxembourg');
  const frozen = { getLongitude: () => real.getLongitude(), getSunElevation: (t) => real.getSunElevation(t), getSunAzimuth: () => Math.PI };
  const got = ShadowLinesModel.solarNoon(frozen, 2026, 5, 21);
  const want = ShadowLinesModel.solarNoon(real, 2026, 5, 21);
  assert.ok(Math.abs(got - want) <= 30000, `${got} against ${want}`);
});

test('the outside chosen by hand: a home property "id=front,id=back", per window; set, changed, dropped; the home is modified only when it changed; a garbled entry is ignored', () => {
  const home = new Home();
  home.setModified(false);
  assert.equal(ShadowLinesModel.outsideOf(home, 'a'), null);
  ShadowLinesModel.setOutside(home, 'a', 'front');
  ShadowLinesModel.setOutside(home, 'b', 'back');
  assert.equal(home.getProperty(ShadowLinesModel.OUTSIDE), 'a=front,b=back');
  assert.equal(home.isModified(), true);
  assert.equal([ShadowLinesModel.outsideOf(home, 'a'), ShadowLinesModel.outsideOf(home, 'b'), ShadowLinesModel.outsideOf(home, 'c')].join(), 'front,back,');
  home.setModified(false);
  ShadowLinesModel.setOutside(home, 'a', 'front');
  assert.equal(home.isModified(), false, 'the same choice changes nothing');
  ShadowLinesModel.setOutside(home, 'a', 'back');
  assert.equal(home.getProperty(ShadowLinesModel.OUTSIDE), 'a=back,b=back', 'a choice changed keeps its place');
  ShadowLinesModel.setOutside(home, 'a', null);
  ShadowLinesModel.setOutside(home, 'b', null);
  assert.equal(home.getProperty(ShadowLinesModel.OUTSIDE), null, 'the last choice dropped: no property');
  home.setProperty(ShadowLinesModel.OUTSIDE, '=front,x=sideways,junk,y=front');
  assert.equal(ShadowLinesModel.outsideOf(home, ''), null, 'an entry with no id is no entry');
  assert.equal(ShadowLinesModel.outsideOf(home, 'x'), null);
  assert.equal(ShadowLinesModel.outsideOf(home, 'y'), 'front');
  ShadowLinesModel.setOutside(home, 'z', null);
  assert.equal(home.getProperty(ShadowLinesModel.OUTSIDE), 'y=front', 'an entry that is no choice is dropped when the property is written');
  const en = ShadowLinesModel.textsOf('en');
  assert.equal(ShadowLinesModel.facingOf(en, Math.PI, false, true, false), 'faces 180.0\u00b0 \u00b7 outside: back of the piece (set by hand)');
  for (const language of ['fr', 'es', 'de']) {
    const texts = ShadowLinesModel.textsOf(language);
    assert.doesNotMatch(texts.outsideFront + texts.outsideBack + texts.frontWord + texts.backWord, /pi\u00e8ce|pieza|Teil/, language + ': "pi\u00e8ce" is a room in French, "pieza" a bedroom in parts of Latin America');
  }
});

test('the outside property holds any id: an id with a comma, an equals sign, a space or a percent sign keeps its own entry and never writes or reads another window\'s', () => {
  const home = new Home();
  const ids = ['a,b=c d', 'a', 'b=c', '100%', 'x y'];
  ids.forEach((id, i) => ShadowLinesModel.setOutside(home, id, i % 2 === 0 ? 'front' : 'back'));
  ids.forEach((id, i) => assert.equal(ShadowLinesModel.outsideOf(home, id), i % 2 === 0 ? 'front' : 'back', id));
  assert.equal(ShadowLinesModel.outsideOf(home, 'a,b'), null);
  assert.equal(ShadowLinesModel.outsideOf(home, 'c d'), null);
  ShadowLinesModel.setOutside(home, 'a,b=c d', null);
  assert.equal(ShadowLinesModel.outsideOf(home, 'a,b=c d'), null);
  assert.equal(ShadowLinesModel.outsideOf(home, 'a'), 'back');
  assert.equal(home.getProperty(ShadowLinesModel.OUTSIDE).split(',').length, 4);
  // an entry that is not percent-encoded text is left out, the others kept
  home.setProperty(ShadowLinesModel.OUTSIDE, '%E0%A4%A=front,ok=back');
  assert.equal(ShadowLinesModel.outsideOf(home, 'ok'), 'back');
  assert.equal(ShadowLinesModel.textsOf('de').more, 'weitere');
  assert.match(ShadowLinesModel.textsOf('en').note, /choose it above/);
  for (const language of ['en', 'fr', 'es', 'de']) assert.ok(ShadowLinesModel.textsOf(language).note.length > 150);
  const fr = ShadowLinesModel.textsOf('fr');
  assert.equal(JSON.stringify(Object.values(fr)).includes("'"), false, 'the French strings use the typographic apostrophe only');
});
