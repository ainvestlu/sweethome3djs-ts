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
});

test('T4-E: the texts in English, Spanish and French, else English', () => {
  assert.deepEqual({ ...LocationModel.textsOf('en') }, { location: 'Location', latitude: 'Latitude', longitude: 'Longitude', timeZone: 'Time zone' });
  assert.deepEqual({ ...LocationModel.textsOf('es') }, { location: 'Ubicación', latitude: 'Latitud', longitude: 'Longitud', timeZone: 'Zona horaria' });
  assert.deepEqual({ ...LocationModel.textsOf('fr_FR') }, { location: 'Emplacement', latitude: 'Latitude', longitude: 'Longitude', timeZone: 'Fuseau horaire' });
  assert.deepEqual({ ...LocationModel.textsOf('de') }, { ...LocationModel.textsOf('en') });
});
