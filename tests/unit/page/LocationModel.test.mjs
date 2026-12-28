// LocationModel (sh3djs/src/three/LocationModel.ts: the logic of the bar's location panel, with no DOM; the lighting plan, Task 4, the owner's request T4-E), against
// the owner's words ("create the field, default at 0 0 -- the field must be easily reachable!"; the place shown on the bar, e.g. "49.61° N 6.13° E") and the compass
// dialog of desktop Sweet Home 3D (CompassPanel.java at bb90e71: latitude -90..90 shown "N ##0.000;S ##0.000", longitude -180..180 shown "E ##0.000;W ##0.000",
// lines 197-213; the time zones of TimeZone.getAvailableIDs() less the synonyms GMT, GMT0, Etc/GMT0, Etc/GMT-0 and Etc/GMT+0, sorted, lines 250-265).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { LocationModel, TimeZone } = page;

test('T4-E: the button\'s place, 2 decimals with the hemispheres: "49.61° N 6.13° E", "0.00° N 0.00° E" for a new home, south and west', () => {
  assert.equal(LocationModel.placeLabel(49.61, 6.13), '49.61° N 6.13° E');
  assert.equal(LocationModel.placeLabel(0, 0), '0.00° N 0.00° E');
  assert.equal(LocationModel.placeLabel(-33.8688, -70.6693), '33.87° S 70.67° W');
  // a float of the compass (49.61 in radians and back) reads as typed; a value that rounds to 0 has no hemisphere of its own: N and E
  assert.equal(LocationModel.placeLabel(Math.fround(49.61 * Math.PI / 180) * 180 / Math.PI, Math.fround(6.13 * Math.PI / 180) * 180 / Math.PI), '49.61° N 6.13° E');
  assert.equal(LocationModel.placeLabel(-0.004, -0.001), '0.00° N 0.00° E');
  assert.equal(LocationModel.placeLabel(-90, 180), '90.00° S 180.00° E');
});

test('T4-E: the fields\' texts as the compass dialog\'s, 3 decimals: "N 49.610", "S 33.869", "E 6.130", "W 70.669"', () => {
  assert.equal(LocationModel.latitudeText(49.61), 'N 49.610');
  assert.equal(LocationModel.latitudeText(-33.8688), 'S 33.869');
  assert.equal(LocationModel.latitudeText(0), 'N 0.000');
  assert.equal(LocationModel.latitudeText(-0.0001), 'N 0.000');
  assert.equal(LocationModel.longitudeText(6.13), 'E 6.130');
  assert.equal(LocationModel.longitudeText(-70.6693), 'W 70.669');
  assert.equal(LocationModel.longitudeText(-180), 'W 180.000');
});

test('T4-E: a typed latitude reads with its hemisphere before or after, a degree sign, a sign, a comma or a point; out of -90..90 or not a number is null', () => {
  for (const text of ['49.61', '49.61 N', 'N 49.61', ' n49,61 ', '49.61°N', '+49.61', '49.610° n']) {
    assert.equal(LocationModel.parseLatitude(text), 49.61, text);
  }
  for (const text of ['-33.5', '33.5 S', 'S 33.5', 's33,5', '33.5° S']) {
    assert.equal(LocationModel.parseLatitude(text), -33.5, text);
  }
  assert.equal(LocationModel.parseLatitude('90'), 90);
  assert.equal(LocationModel.parseLatitude('S 90'), -90);
  assert.equal(LocationModel.parseLatitude('0'), 0);
  for (const text of ['', ' ', 'N', '90.01', 'S 90.5', '-91', 'abc', '49.61 E', 'N 49.61 S', 'S -33', '- 3', '1e1', '49.6.1', 'Infinity', 'NaN', '0x10']) {
    assert.equal(LocationModel.parseLatitude(text), null, JSON.stringify(text));
  }
});

test('T4-E: a typed longitude reads with E or W before or after; out of -180..180 or not a number is null', () => {
  for (const text of ['6.13', '6.13 E', 'E 6.13', 'e6,13', '6.13° E']) {
    assert.equal(LocationModel.parseLongitude(text), 6.13, text);
  }
  for (const text of ['-70.5', '70.5 W', 'W 70.5', 'w70,5']) {
    assert.equal(LocationModel.parseLongitude(text), -70.5, text);
  }
  assert.equal(LocationModel.parseLongitude('180'), 180);
  assert.equal(LocationModel.parseLongitude('W 180'), -180);
  for (const text of ['', '180.5', '-181', 'N 6', '6 S', 'E', 'x']) {
    assert.equal(LocationModel.parseLongitude(text), null, JSON.stringify(text));
  }
});

test('T4-E: the time zones offered are the bridge\'s, less Java\'s five synonyms of GMT, sorted; a zone of a home that is not among them is added in its place', () => {
  const all = Array.from(TimeZone.getAvailableIDs());
  const ids = Array.from(LocationModel.timeZoneIds('UTC'));
  assert.equal(ids.length, all.length - 5);
  for (const removed of ['GMT', 'GMT0', 'Etc/GMT0', 'Etc/GMT-0', 'Etc/GMT+0']) {
    assert.equal(ids.includes(removed), false, removed);
  }
  assert.deepEqual(ids, [...ids].sort());
  assert.ok(ids.includes('UTC') && ids.includes('Europe/Luxembourg') && ids.includes('Etc/GMT-1'));
  assert.equal(ids[0], 'ACT');
  // a home saved with "GMT", or with a custom offset Java names "GMT+01:30": offered, in its sorted place
  const withGmt = Array.from(LocationModel.timeZoneIds('GMT'));
  assert.equal(withGmt.length, ids.length + 1);
  assert.deepEqual(withGmt, [...withGmt].sort());
  const custom = Array.from(LocationModel.timeZoneIds('GMT+01:30'));
  assert.ok(custom.includes('GMT+01:30'));
  assert.deepEqual(custom, [...custom].sort());
  // homes of several zones: no zone is added
  assert.deepEqual(Array.from(LocationModel.timeZoneIds(null)), ids);
});

test('T4-E: the texts in English, Spanish, French and German, else English', () => {
  const four = (t) => [t.location, t.latitude, t.longitude, t.timeZone];
  assert.deepEqual(four(LocationModel.textsOf('en')), ['Location', 'Latitude', 'Longitude', 'Time zone']);
  assert.deepEqual(four(LocationModel.textsOf('es')), ['Ubicación', 'Latitud', 'Longitud', 'Zona horaria']);
  assert.deepEqual(four(LocationModel.textsOf('fr_FR')), ['Emplacement', 'Latitude', 'Longitude', 'Fuseau horaire']);
  assert.deepEqual(four(LocationModel.textsOf('de')), ['Standort', 'Breitengrad', 'Längengrad', 'Zeitzone']);
  assert.deepEqual({ ...LocationModel.textsOf('it') }, { ...LocationModel.textsOf('en') });
  assert.deepEqual(['en', 'es', 'fr', 'de'].map((code) => LocationModel.textsOf(code).north), ['Orientation (north, °)', 'Orientación (norte, °)', 'Orientation (nord, °)', 'Ausrichtung (Norden, °)']);
  // the sun's, the noons' and the warning's words: one of each in every language
  for (const code of ['en', 'es', 'fr', 'de']) {
    const t = LocationModel.textsOf(code);
    for (const key of ['sun', 'azimuth', 'summerNoon', 'equinoxNoon', 'winterNoon', 'notSet', 'suggested']) assert.ok(t[key] !== '' && typeof t[key] === 'string', `${code} ${key}`);
  }
  assert.equal(LocationModel.textsOf('en').summerNoon, 'Summer solstice noon');
  assert.equal(LocationModel.textsOf('en').notSet, 'Location not set');
});

test('part B: the sun readout, the unset test, the suggested offset and its hint, the real sign of the Etc/GMT zones', () => {
  const en = LocationModel.textsOf('en');
  assert.equal(LocationModel.sunReadout(en, 63.84 * Math.PI / 180, 180.2 * Math.PI / 180), 'Sun 63.8° · az 180.2°');
  assert.equal(LocationModel.sunReadout(en, -0.55 * Math.PI / 180, -1 * Math.PI / 180), 'Sun -0.6° · az 359.0°', 'a negative azimuth is turned into 0..360');
  assert.equal(LocationModel.sunReadout(LocationModel.textsOf('fr'), 0, 0), 'Soleil 0.0° · az 0.0°');
  assert.equal(LocationModel.isUnset(0, 0), true);
  assert.equal(LocationModel.isUnset(0.1, 0), false);
  assert.equal(LocationModel.isUnset(0, -0.1), false);
  assert.deepEqual([0, 6.13, 7.5, 7.6, 15, -7.4, -7.6, -170, 180].map(LocationModel.suggestedOffset), [0, 0, 1, 1, 1, -0, -1, -11, 12].map((x) => x));
  assert.deepEqual([0, 1, -3, 12].map(LocationModel.utcLabel), ['UTC', 'UTC+1', 'UTC-3', 'UTC+12']);
  assert.equal(LocationModel.suggestion(en, 6.13), 'Suggested: UTC');
  assert.equal(LocationModel.suggestion(en, 15), 'Suggested: UTC+1 (Etc/GMT-1)');
  assert.equal(LocationModel.suggestion(en, -70), 'Suggested: UTC-5 (Etc/GMT+5)');
  assert.equal(LocationModel.zoneLabel('Etc/GMT-1'), 'Etc/GMT-1 (UTC+1)');
  assert.equal(LocationModel.zoneLabel('Etc/GMT+10'), 'Etc/GMT+10 (UTC-10)');
  assert.equal(LocationModel.zoneLabel('Europe/Madrid'), 'Europe/Madrid');
  assert.equal(LocationModel.zoneLabel('Etc/GMT'), 'Etc/GMT');
});

test('the orientation: the compass\'s north in degrees from 0 up to 360, one decimal at most; a typed number is brought into that turn, anything else is null', () => {
  assert.deepEqual([0, 25, 25.000001, 12.34, -25, 360, 359.97, 385, -0.01].map(LocationModel.northText), ['0', '25', '25', '12.3', '335', '0', '0', '25', '0']);
  assert.deepEqual(['0', ' 25 ', '12.5', '12,5', '-25', '360', '385', '-385'].map(LocationModel.parseNorth), [0, 25, 12.5, 12.5, 335, 0, 25, 335]);
  assert.deepEqual(['', ' ', 'north', '1e999', '12.5.1'].map(LocationModel.parseNorth), [null, null, null, null, null]);
});
