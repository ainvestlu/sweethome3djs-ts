// Unit tests of the core's Compass constructors (sh3djs/src/core/model/Compass.ts).
// Expected values: Compass.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Compass.java`), cited CO:<line>.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { Compass } = loadCore();

// Greenwich (CO:673-674, key "Etc/GMT"): CO:1024 maps "UTC", the default zone's ID under TZ=UTC, straight to it
// (timeZoneGeographicPoints.put("UTC", greenwich)); the "Etc/GMT" fallback of CO:1066-1069 is not reached. CO:1070-1071: latitude and
// longitude = (float)Math.toRadians(degrees)
const GREENWICH_LATITUDE = 51.466667 * Math.PI / 180;

test('Compass(float, float, float) is visible, in the default time zone, at the geographic point of that zone', () => {
  // CO:71-73: this(createId("compass"), x, y, diameter); CO:82-90
  const compass = new Compass(100, 200, 50);
  assert.equal(compass.getX(), 100); // CO:95
  assert.equal(compass.getY(), 200); // CO:115
  assert.equal(compass.getDiameter(), 50); // CO:135
  assert.equal(compass.isVisible(), true); // CO:87
  assert.equal(compass.getNorthDirection(), 0); // CO:173, never set
  assert.equal(compass.getTimeZone(), 'UTC'); // CO:88 TimeZone.getDefault(), CO:234 getID(); TZ=UTC
  assert.ok(Math.abs(compass.getLatitude() - GREENWICH_LATITUDE) < 1e-6); // CO:1070
  assert.equal(compass.getLongitude(), 0); // CO:1071 of Greenwich's 0f
  assert.match(compass.getId(), /^compass-/);
});

test('Compass(String, float, float, float) keeps the id', () => {
  // CO:82-90
  const compass = new Compass('c-1', 100, 200, 50);
  assert.equal(compass.getId(), 'c-1');
  assert.equal(compass.getX(), 100);
  assert.equal(compass.getY(), 200);
  assert.equal(compass.getDiameter(), 50);
  assert.equal(compass.isVisible(), true);
  assert.equal(compass.getTimeZone(), 'UTC');
});

test('Compass.GeographicPoint(float, float) keeps the latitude then the longitude in degrees', () => {
  // CO:1081-1084 stores latitudeInDegrees then longitudeInDegrees; getters CO:1086, 1090
  const point = new Compass.GeographicPoint(30.05, 31.25);
  assert.equal(point.getLatitudeInDegrees(), 30.05);
  assert.equal(point.getLongitudeInDegrees(), 31.25);
});
