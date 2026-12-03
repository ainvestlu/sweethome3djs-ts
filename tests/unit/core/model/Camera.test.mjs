// Unit tests of the core's Camera and ObserverCamera constructors (sh3djs/src/core/model/Camera.ts, ObserverCamera.ts), and of
// Camera's setters and their events, setCamera, convertTimeToTimeZone and clone (ObserverCamera's methods: ObserverCamera.test.mjs).
// Expected values: Camera.java and ObserverCamera.java at bb90e71 (`git show bb90e71:sh3d/src/com/eteks/sweethome3d/model/Camera.java`),
// cited CA:<line> and OC:<line>, and their superclass HomeObject.java at bb90e71, cited HO:<line>. The values marked "printed by
// OpenJDK 21" were checked by running Camera.java and HomeObject.java of bb90e71 (Ruling L). Camera's coordinates and angles are Java
// floats; the values below are floats already, so they compare equal as they are.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadCore } from '../../support/core.mjs';
import { testInZones } from '../../support/process-zone.mjs';

const page = loadCore();
const { Camera, ObserverCamera, IllegalArgumentException } = page;
const { Lens } = Camera;
const DAY = 24 * 3600 * 1000;

/**
 * CA:107-113 midday(): today, 12:00:00.000 UTC, whatever the browser's zone (defect 46; the tests "(defect 46)" below run it in
 * two process zones).
 */
function assertMidday(time) {
  assert.equal(time % DAY, 12 * 3600 * 1000, 'noon UTC');
  assert.ok(Math.abs(time - Date.now()) < DAY, 'today');
}

/** CA:93-101 stores the six values (getters CA:214, 232, 250, 158, 177, 196). */
function assertValues(camera) {
  assert.deepEqual(
    [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw(), camera.getPitch(), camera.getFieldOfView()],
    [1, 2, 3, 4, 5, 6]);
}

test('Camera(6 floats) takes the time at midday and a pinhole lens', () => {
  // CA:65-67: this(x, y, z, yaw, pitch, fieldOfView, midday(), Lens.PINHOLE); CA:81-84 makes the id createId("camera")
  const camera = new Camera(1, 2, 3, 4, 5, 6);
  assertValues(camera);
  assertMidday(camera.getTime()); // CA:270
  assert.equal(camera.getLens(), Lens.PINHOLE);
  assert.match(camera.getId(), /^camera-/);
});

test('Camera(String, 6 floats) keeps the id and takes the time at midday and a pinhole lens', () => {
  // CA:73-75: this(id, x, y, z, yaw, pitch, fieldOfView, midday(), Lens.PINHOLE)
  const camera = new Camera('cam-1', 1, 2, 3, 4, 5, 6);
  assert.equal(camera.getId(), 'cam-1');
  assertValues(camera);
  assertMidday(camera.getTime());
  assert.equal(camera.getLens(), Lens.PINHOLE);
});

test('Camera(6 floats, long, Lens) keeps the time and the lens and makes the id', () => {
  // CA:81-84: this(createId("camera"), x, y, z, yaw, pitch, fieldOfView, time, lens); CA:91-102 stores time and lens
  const camera = new Camera(1, 2, 3, 4, 5, 6, 123456789, Lens.FISHEYE);
  assertValues(camera);
  assert.equal(camera.getTime(), 123456789);
  assert.equal(camera.getLens(), Lens.FISHEYE);
  assert.match(camera.getId(), /^camera-/);
});

test('Camera(String, 6 floats, long, Lens) keeps the id, the time and the lens', () => {
  // CA:91-102
  const camera = new Camera('cam-2', 1, 2, 3, 4, 5, 6, 987654321, Lens.SPHERICAL);
  assert.equal(camera.getId(), 'cam-2');
  assertValues(camera);
  assert.equal(camera.getTime(), 987654321);
  assert.equal(camera.getLens(), Lens.SPHERICAL);
});

test('ObserverCamera(6 floats) keeps the values and makes the id observerCamera', () => {
  // OC:54-56: this(createId("observerCamera"), x, y, z, yaw, pitch, fieldOfView); OC:62-64 super(id, ...) = Camera(String, 6 floats)
  const camera = new ObserverCamera(1, 2, 3, 4, 5, 6);
  assertValues(camera);
  assert.match(camera.getId(), /^observerCamera-/);
  assertMidday(camera.getTime()); // Camera(String, 6 floats), CA:73-75
  assert.equal(camera.getLens(), Lens.PINHOLE);
  assert.equal(camera.isFixedSize(), false); // OC:98, never set by the constructors
});

test('ObserverCamera(String, 6 floats) keeps the id and the values', () => {
  // OC:62-64
  const camera = new ObserverCamera('obs-1', 1, 2, 3, 4, 5, 6);
  assert.equal(camera.getId(), 'obs-1');
  assertValues(camera);
  assert.equal(camera.getLens(), Lens.PINHOLE);
});

/** The events a listener added to <code>camera</code> hears, as [name, old value, new value]. */
function events(camera) {
  const heard = [];
  camera.addPropertyChangeListener((event) => heard.push([event.getPropertyName(), event.getOldValue(), event.getNewValue()]));
  return heard;
}

test('Camera(String, 6 floats, long, Lens) and Camera(6 floats, long, Lens) keep a null lens', () => {
  // CA:83 hands the lens on, CA:101 stores it as given (Lens is an object type); printed by OpenJDK 21: null, null
  assert.equal(new Camera('cam-3', 1, 2, 3, 4, 5, 6, 7, null).getLens(), null);
  assert.equal(new Camera(1, 2, 3, 4, 5, 6, 7, null).getLens(), null);
});

test('Camera refuses a null id', () => {
  // CA:74 and CA:93 super(id); HO:70-72 throws IllegalArgumentException("ID must exist"); printed by OpenJDK 21
  for (const create of [() => new Camera(null, 1, 2, 3, 4, 5, 6), () => new Camera(null, 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL)]) {
    assert.throws(create, (e) => e instanceof IllegalArgumentException && e.message === 'ID must exist');
  }
});

test('Camera leaves the name, the lens name and the renderer null', () => {
  // CA:48, 59, 60: never set by the constructors (CA:91-102); getters CA:138, 343; printed by OpenJDK 21. lensName is the field a
  // saved home keeps the lens in (CA:57-59), read here as the recorders read it
  for (const camera of [new Camera(1, 2, 3, 4, 5, 6), new Camera('c', 1, 2, 3, 4, 5, 6), new Camera(1, 2, 3, 4, 5, 6, 7, Lens.NORMAL),
    new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL)]) {
    assert.equal(camera.getName(), null);
    assert.equal(camera.getRenderer(), null);
    assert.equal(camera.lensName, null);
  }
});

test('Camera.setLens fires LENS and keeps its name when the lens changes, nothing for the same lens', () => {
  // CA:317-324: lens != this.lens, then lensName = lens.name(); printed by OpenJDK 21: [LENS:NORMAL->FISHEYE]
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL);
  const heard = events(camera);
  camera.setLens(Lens.NORMAL);
  assert.equal(camera.lensName, null);
  camera.setLens(Lens.FISHEYE);
  assert.equal(camera.getLens(), Lens.FISHEYE);
  assert.equal(camera.lensName, 'FISHEYE');
  assert.deepEqual(heard, [['LENS', Lens.NORMAL, Lens.FISHEYE]]);
});

test('Camera.setName and setRenderer fire when the value changes, null included, and nothing for an equal string', () => {
  // CA:146-153 and CA:330-337: value != this.value && (value == null || !value.equals(this.value)); printed by OpenJDK 21:
  // [NAME:null->a, NAME:a->null, RENDERER:null->r, RENDERER:r->null]
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6);
  const heard = events(camera);
  camera.setName('a');
  camera.setName(['a'].join(''));
  assert.equal(camera.getName(), 'a');
  camera.setName(null);
  camera.setName(null);
  camera.setRenderer('r');
  camera.setRenderer(['r'].join(''));
  assert.equal(camera.getRenderer(), 'r');
  camera.setRenderer(null);
  assert.equal(camera.getRenderer(), null);
  assert.deepEqual(heard, [['NAME', null, 'a'], ['NAME', 'a', null], ['RENDERER', null, 'r'], ['RENDERER', 'r', null]]);
});

test('Camera\'s location, angle and time setters fire when the value changes and nothing when it does not', () => {
  // CA:221-226 X, CA:239-244 Y, CA:257-262 Z, CA:166-171 YAW, CA:185-190 PITCH, CA:203-208 FIELD_OF_VIEW, CA:279-284 TIME; printed
  // by OpenJDK 21: [X:1.0->10.0, Y:2.0->20.0, Z:3.0->30.0, YAW:4.0->40.0, PITCH:5.0->50.0, FIELD_OF_VIEW:6.0->60.0, TIME:7->8]
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL);
  const heard = events(camera);
  camera.setX(1);
  camera.setX(10);
  camera.setY(20);
  camera.setZ(30);
  camera.setYaw(40);
  camera.setPitch(50);
  camera.setFieldOfView(60);
  camera.setTime(7);
  camera.setTime(8);
  assert.deepEqual(
    [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw(), camera.getPitch(), camera.getFieldOfView(), camera.getTime()],
    [10, 20, 30, 40, 50, 60, 8]);
  assert.deepEqual(heard, [['X', 1, 10], ['Y', 2, 20], ['Z', 3, 30], ['YAW', 4, 40], ['PITCH', 5, 50], ['FIELD_OF_VIEW', 6, 60],
    ['TIME', 7, 8]]);
});

test('Camera.setCamera copies the location and the angles, in that order, and nothing else', () => {
  // CA:351-358: setX, setY, setZ, setYaw, setPitch, setFieldOfView of the other camera's values; the time, the lens, the name and the
  // renderer stay; printed by OpenJDK 21
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL);
  const other = new Camera('d', 11, 12, 13, 14, 15, 16, 99, Lens.SPHERICAL);
  other.setName('dn');
  other.setRenderer('dr');
  const heard = events(camera);
  camera.setCamera(other);
  assert.deepEqual(heard, [['X', 1, 11], ['Y', 2, 12], ['Z', 3, 13], ['YAW', 4, 14], ['PITCH', 5, 15], ['FIELD_OF_VIEW', 6, 16]]);
  assert.deepEqual([camera.getTime(), camera.getLens(), camera.getName(), camera.getRenderer(), camera.getId()],
    [7, Lens.NORMAL, null, null, 'c']);
  camera.setCamera(other);
  assert.equal(heard.length, 6);
});

test('Camera.clone keeps the id and every field, and tells none of the original\'s listeners', () => {
  // CA:365-367: (Camera)super.clone(); HO:313-322: a field copy whose propertyChangeSupport is null; printed by OpenJDK 21
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL);
  camera.setName('n');
  camera.setRenderer('r');
  camera.setLens(Lens.FISHEYE);
  const heard = events(camera);
  const clone = camera.clone();
  assert.notEqual(clone, camera);
  assert.ok(clone instanceof Camera);
  assert.deepEqual([clone.getId(), clone.getX(), clone.getY(), clone.getZ(), clone.getYaw(), clone.getPitch(), clone.getFieldOfView(),
    clone.getTime(), clone.getLens(), clone.lensName, clone.getName(), clone.getRenderer()],
  ['c', 1, 2, 3, 4, 5, 6, 7, Lens.FISHEYE, 'FISHEYE', 'n', 'r']);
  clone.setX(1000);
  assert.deepEqual(heard, []);
  assert.equal(camera.getX(), 1);
});

test('Camera.convertTimeToTimeZone gives back a time of the UTC zone unchanged', () => {
  // CA:291-302: the year, month, day, hour, minute, second and millisecond of the time in UTC, set in a calendar of the given zone;
  // for "UTC" the same instant (printed by OpenJDK 21: 1580115612345, 2020-01-27T09:00:12.345Z)
  assert.equal(Camera.convertTimeToTimeZone(1580115612345, 'UTC'), 1580115612345);
});

test('Camera.setLens(null) stores null, then throws a NullPointerException before the lens name and the event (defect 38)', () => {
  // CA:317-324: this.lens = lens, then this.lens.name() throws; printed by OpenJDK 21: NullPointerException 'Cannot invoke
  // "com.eteks.sweethome3d.model.Camera$Lens.name()" because "this.lens" is null', lens now null, no event
  const camera = new Camera('c', 1, 2, 3, 4, 5, 6, 7, Lens.NORMAL);
  camera.setLens(Lens.FISHEYE);
  const heard = events(camera);
  assert.throws(() => camera.setLens(null), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "com.eteks.sweethome3d.model.Camera$Lens.name()" because "this.lens" is null');
  assert.equal(camera.getLens(), null);
  assert.equal(camera.lensName, 'FISHEYE');
  assert.deepEqual(heard, []);
  camera.setLens(null); // null != null is false (CA:318): nothing happens
  assert.deepEqual(heard, []);
});

test('Camera.convertTimeToTimeZone sets the day after the month, whatever day it runs on (defect 39)', () => {
  // CA:291-302: Calendar.set only records each field, and getTimeInMillis computes the time from all of them, so the day of the
  // calendar's creation never moves another field: for "UTC" the same instant (printed by OpenJDK 21: 1581323415250,
  // 2020-02-10T08:30:15.250Z). Run here on January 31 (the 'clock' stub of tests/unit/support/browser-stubs.mjs), a day that
  // February and April do not have
  const clockPage = loadCore({ stubs: ['clock'] });
  clockPage.clock.now = Date.UTC(2026, 0, 31, 10);
  assert.equal(clockPage.Camera.convertTimeToTimeZone(1581323415250, 'UTC'), 1581323415250);
  assert.equal(clockPage.Camera.convertTimeToTimeZone(Date.UTC(2021, 3, 5, 23, 59, 59, 999), 'UTC'), Date.UTC(2021, 3, 5, 23, 59, 59, 999));
});

// Camera time in its zone, not the browser's (defects 46, 47). Each test below runs twice (tests/unit/support/process-zone.mjs),
// with the process zone set to UTC and to Pacific/Kiritimati (UTC+14), and expects the same values. Values printed by OpenJDK 21
// (21.0.13, with -Duser.timezone=Pacific/Kiritimati and UTC alike) running CA:107-114 with the calendar's time set to the clock's
// first (`midday.setTimeInMillis(now)` before the four `set` calls), and CA:291-302 verbatim.

testInZones('Camera(6 floats) and Camera(String, 6 floats) take noon UTC of the UTC date, whatever the browser\'s zone (defect 46)', page, () => {
  // CA:107-114: a calendar of the UTC zone at the current time, set to 12:00:00.000: noon UTC of the current UTC date. With the
  // 'clock' stub of tests/unit/support/browser-stubs.mjs at instants whose date at UTC+14 is the next day
  const clockPage = loadCore({ stubs: ['clock'] });
  for (const [now, midday] of [
    [1784113200000, 1784116800000], // 2026-07-15T11:00Z (the 16th at UTC+14): 2026-07-15T12:00Z
    [1769902200000, 1769860800000], // 2026-01-31T23:30Z (February 1 at UTC+14): 2026-01-31T12:00Z
    [1784160000000, 1784203200000], // 2026-07-16T00:00Z: 2026-07-16T12:00Z
  ]) {
    clockPage.clock.now = now;
    assert.equal(new clockPage.Camera(1, 2, 3, 4, 5, 6).getTime(), midday);
    assert.equal(new clockPage.Camera('c', 1, 2, 3, 4, 5, 6).getTime(), midday);
  }
});

testInZones('Camera.convertTimeToTimeZone reads the UTC fields and sets them in the named zone (defect 47)', page, () => {
  // CA:291-302: the year, month, day, hour, minute, second and millisecond of the time in a UTC calendar, set in a calendar of
  // TimeZone.getTimeZone(timeZone); a time in a gap moves forward by the gap, one in an overlap is the later instant
  for (const [utcTime, timeZone, converted] of [
    [1784118896789, 'Europe/Madrid', 1784111696789], // 2026-07-15 12:34:56.789, CEST
    [1768480496789, 'Europe/Madrid', 1768476896789], // 2026-01-15 12:34:56.789, CET
    [1774749599999, 'Europe/Madrid', 1774745999999], // 2026-03-29 01:59:59.999, before the gap
    [1774749600000, 'Europe/Madrid', 1774746000000], // 02:00, in the gap: as 03:00 CEST
    [1774751400000, 'Europe/Madrid', 1774747800000], // 02:30, in the gap: as 03:30 CEST
    [1774753200000, 'Europe/Madrid', 1774746000000], // 03:00 CEST
    [1792893599999, 'Europe/Madrid', 1792886399999], // 2026-10-25 01:59:59.999, CEST
    [1792893600000, 'Europe/Madrid', 1792890000000], // 02:00, in the overlap: CET
    [1792895400000, 'Europe/Madrid', 1792891800000], // 02:30, in the overlap: CET
    [1792897200000, 'Europe/Madrid', 1792893600000], // 03:00 CET
    [1581323415250, 'Europe/Paris', 1581319815250], // 2020-02-10 08:30:15.250 CET (docs/FORK.md, defect 47)
    [1783155600000, 'America/New_York', 1783170000000], // 2026-07-04 09:00 EDT
    [1772937000000, 'America/New_York', 1772955000000], // 2026-03-08 02:30, in the gap
    [1793496600000, 'America/New_York', 1793514600000], // 2026-11-01 01:30, in the overlap: EST
    [1581323415250, 'Asia/Kolkata', 1581303615250], // +05:30
    [1767225600000, 'Pacific/Chatham', 1767176100000], // +13:45
    [1781524800000, 'Pacific/Chatham', 1781478900000], // +12:45
    [1790478000000, 'Pacific/Chatham', 1790432100000], // 2026-09-27 03:00, in the gap
    [1775357100000, 'Pacific/Chatham', 1775311200000], // 2026-04-05 02:45, in the overlap
    [1784118896789, 'Mars/Olympus', 1784118896789], // an unknown id: GMT
    [1784118896789, 'GMT+02:00', 1784111696789],
    [1784118896789, 'GMT+2', 1784111696789],
    [1784118896789, 'GMT-12:30', 1784163896789],
    [1784118896789, 'UTC', 1784118896789],
  ]) {
    assert.equal(Camera.convertTimeToTimeZone(utcTime, timeZone), converted, `${utcTime} ${timeZone}`);
  }
});

testInZones('Camera.convertTimeToTimeZone(time, null) throws Java\'s NullPointerException (defect 47)', page, () => {
  // CA:294: TimeZone.getTimeZone(null); printed by OpenJDK 21: NullPointerException 'Cannot invoke "String.length()" because "id" is null'
  assert.throws(() => Camera.convertTimeToTimeZone(0, null), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "String.length()" because "id" is null');
});

test('the float parameters of the constructors and the setters take the float of a double (Camera.java:65-103, defect 331)', () => {
  // Camera.java:65-103 float x, y, z, yaw, pitch, fieldOfView of the four constructors, :166 :185 :203 :221 :239 :257 setYaw, setPitch,
  // setFieldOfView, setX, setY, setZ (float). 94.4 as a float is 94.4000015258789 (OpenJDK 21)
  const f = Math.fround;
  assert.equal(f(94.4), 94.4000015258789);
  const D = [94.4, 0.3, 1 / 3, 1e-7, 7.1, 250.7];
  const R = D.map(f);
  const held = (camera) => [camera.getX(), camera.getY(), camera.getZ(), camera.getYaw(), camera.getPitch(), camera.getFieldOfView()];
  for (const camera of [new Camera(...D), new Camera('c', ...D), new Camera(...D, 0, Lens.PINHOLE), new Camera('c', ...D, 0, Lens.PINHOLE)]) {
    assert.deepEqual(held(camera), R);
  }
  const camera = new Camera(1, 2, 3, 4, 5, 6);
  const heard = [];
  camera.addPropertyChangeListener((event) => heard.push(event.getPropertyName()));
  for (const [setter, getter, value, name] of [['setYaw', 'getYaw', 94.4, 'YAW'], ['setPitch', 'getPitch', 0.3, 'PITCH'],
    ['setFieldOfView', 'getFieldOfView', 1 / 3, 'FIELD_OF_VIEW'], ['setX', 'getX', 1e-7, 'X'], ['setY', 'getY', 7.1, 'Y'],
    ['setZ', 'getZ', 250.7, 'Z']]) {
    heard.length = 0;
    camera[setter](value);
    assert.equal(camera[getter](), f(value), setter);
    assert.deepEqual(heard, [name], setter);
    camera[setter](value); // the double rounds to the float held: no change
    camera[setter](f(value));
    assert.equal(heard.length, 1, setter);
  }
});
