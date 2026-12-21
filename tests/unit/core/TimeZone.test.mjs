// Unit tests of the java.util.TimeZone bridge of the page, sh3djs/src/bridges/TimeZone.ts ("Various classes of OpenJDK 8 translated to
// Javascript"): TimeZone.getTimeZone(id) with getID() and getOffset(long), and computeTime, the time a lenient GregorianCalendar of
// the zone computes from the fields Camera.convertTimeToTimeZone sets (Camera.java:291-302 at bb90e71). Every expected value was
// printed by OpenJDK 21 (21.0.13, run with -Duser.timezone=Pacific/Kiritimati: the JVM's own zone plays no part) running:
//
//   for (String id : ids) {                       // each id of the getTimeZone tests below
//     TimeZone zone = TimeZone.getTimeZone(id);
//     System.out.println(zone.getID() + " " + zone.getOffset(1784111696789L) + " " + zone.getOffset(1768476896789L));
//   }
//   TimeZone.getTimeZone((String) null);          // the NullPointerException's message
//   System.out.println(TimeZone.getTimeZone("Europe/Madrid").getOffset(date)); // each instant before 1970
//   Calendar calendar = new GregorianCalendar(TimeZone.getTimeZone(zone));     // each wall time of the computeTime tests
//   calendar.set(Calendar.YEAR, year); calendar.set(Calendar.MONTH, month); calendar.set(Calendar.DAY_OF_MONTH, day);
//   calendar.set(Calendar.HOUR_OF_DAY, hour); calendar.set(Calendar.MINUTE, minute); calendar.set(Calendar.SECOND, second);
//   calendar.set(Calendar.MILLISECOND, millisecond);
//   System.out.println(calendar.getTimeInMillis());
//
// The two instants of getOffset are 2026-07-15T10:34:56.789Z (summer in Madrid) and 2026-01-15T11:34:56.789Z (winter). Each test
// runs twice (tests/unit/support/process-zone.mjs), with the process zone set to UTC and to Pacific/Kiritimati (UTC+14), and gives
// the same values: the bridge never reads the browser's zone.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { loadCore } from '../support/core.mjs';
import { testInZones as testInProcessZones } from '../support/process-zone.mjs';

const page = loadCore();
const { TimeZone } = page;

/** The test `name`, run in each zone of tests/unit/support/process-zone.mjs. */
function testInZones(name, body) {
  testInProcessZones(name, page, body);
}

/** The id and the offsets at the two instants of the header of TimeZone.getTimeZone(id). */
function zoneOf(id) {
  const zone = TimeZone.getTimeZone(id);
  return [zone.getID(), zone.getOffset(1784111696789), zone.getOffset(1768476896789)];
}

testInZones('TimeZone.getTimeZone keeps an id the zone data knows, an alias included (java.util.TimeZone.getTimeZone)', () => {
  assert.deepEqual(zoneOf('Europe/Madrid'), ['Europe/Madrid', 7200000, 3600000]);
  assert.deepEqual(zoneOf('Asia/Calcutta'), ['Asia/Calcutta', 19800000, 19800000]); // an alias of Asia/Kolkata, kept as given
  assert.deepEqual(zoneOf('PST'), ['PST', -25200000, -28800000]); // Java's old three-letter id, Los Angeles' rules
  assert.deepEqual(zoneOf('GMT'), ['GMT', 0, 0]);
  assert.deepEqual(zoneOf('GMT0'), ['GMT0', 0, 0]);
  assert.deepEqual(zoneOf('UTC'), ['UTC', 0, 0]);
  assert.deepEqual(zoneOf('Etc/UTC'), ['Etc/UTC', 0, 0]);
  // ids the browser's zone data spells otherwise (Node 24.16's Intl resolves them to Asia/Calcutta and Europe/Kiev), kept as given
  assert.deepEqual(zoneOf('Asia/Kolkata'), ['Asia/Kolkata', 19800000, 19800000]);
  assert.deepEqual(zoneOf('Europe/Kyiv'), ['Europe/Kyiv', 10800000, 7200000]);
  assert.deepEqual(zoneOf('SystemV/EST5'), ['SystemV/EST5', -18000000, -18000000]);
});

testInZones('TimeZone.getTimeZone gives GMT for an unknown id, a case of its own or an offset (java.util.TimeZone.getTimeZone)', () => {
  for (const id of ['europe/madrid', 'Mars/Olympus', '+02:00', '', 'GMT+', 'gmt+2']) {
    assert.deepEqual(zoneOf(id), ['GMT', 0, 0], id);
  }
});

testInZones('TimeZone.getTimeZone knows an id only in Java\'s spelling, and only the ids Java knows (java.util.TimeZone.getTimeZone)', () => {
  // the browser's zone data reads these in any case or knows them (US/Pacific-New, removed from tzdb in 2020); Java gives GMT
  for (const id of ['utc', 'gmt', 'Utc', 'etc/utc', 'asia/kolkata', 'us/pacific', 'US/Pacific-New']) {
    assert.deepEqual(zoneOf(id), ['GMT', 0, 0], id);
  }
  // names of Object.prototype are no ids
  for (const id of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    assert.deepEqual(zoneOf(id), ['GMT', 0, 0], id);
  }
});

testInZones('TimeZone.getTimeZone reads a custom GMT id as a fixed offset named as Java prints it (TimeZone.parseCustomTimeZone)', () => {
  assert.deepEqual(zoneOf('GMT+2'), ['GMT+02:00', 7200000, 7200000]);
  assert.deepEqual(zoneOf('GMT-2'), ['GMT-02:00', -7200000, -7200000]);
  assert.deepEqual(zoneOf('GMT+0200'), ['GMT+02:00', 7200000, 7200000]);
  assert.deepEqual(zoneOf('GMT+230'), ['GMT+02:30', 9000000, 9000000]);
  assert.deepEqual(zoneOf('GMT+2:00'), ['GMT+02:00', 7200000, 7200000]);
  assert.deepEqual(zoneOf('GMT+02:00'), ['GMT+02:00', 7200000, 7200000]);
  assert.deepEqual(zoneOf('GMT-12:30'), ['GMT-12:30', -45000000, -45000000]);
  assert.deepEqual(zoneOf('GMT+1:2:03'), ['GMT+01:02:03', 3723000, 3723000]); // seconds: one minute digit is enough then
  assert.deepEqual(zoneOf('GMT+1:30:00'), ['GMT+01:30', 5400000, 5400000]); // no seconds in the name when they are 0
  assert.deepEqual(zoneOf('GMT+23:59:59'), ['GMT+23:59:59', 86399000, 86399000]);
  assert.deepEqual(zoneOf('GMT+0'), ['GMT+00:00', 0, 0]); // custom in Java, though the IANA data has a GMT+0 link
  assert.deepEqual(zoneOf('GMT-0'), ['GMT-00:00', 0, 0]);
});

testInZones('TimeZone.getTimeZone gives GMT for a custom id out of range or badly formed (TimeZone.parseCustomTimeZone)', () => {
  // 'GMT00' and 'GMTx00': a fourth character that is no sign (printed by OpenJDK 21: id GMT, offset 0)
  for (const id of ['GMT+24', 'GMT+1:60', 'GMT+01:3', 'GMT+:30', 'GMT+12345', 'GMT+1:2', 'GMT+1:2:3:4', 'GMT+00:00:60', 'GMT+01:30x', 'GMT00', 'GMTx00']) {
    assert.deepEqual(zoneOf(id), ['GMT', 0, 0], id);
  }
});

testInZones('TimeZone.getTimeZone(null) throws Java\'s NullPointerException', () => {
  assert.throws(() => TimeZone.getTimeZone(null), (e) => e instanceof vm.runInContext('TypeError', page)
    && e.message === 'Cannot invoke "String.length()" because "id" is null');
});

// Bridge behaviour, not Java's: a Java id the browser's zone data lacks (none in Node 24.16's, so the engine is made to refuse one here) is read as GMT, where Java has
// the zone's own offsets (docs/FORK.md, "The zone bridge": the bridge keeps the browser's zone data, ICU).
testInZones('TimeZone.getTimeZone reads a Java id the browser\'s zone data lacks as GMT (a bridge limit; Java knows the zone)', () => {
  const lacking = loadCore({
    prepare: (context) => vm.runInContext(`(function () {
      var Native = Intl.DateTimeFormat;
      Intl.DateTimeFormat = function (locale, options) {
        if (options.timeZone === 'Asia/Dili') {
          throw new RangeError('Invalid time zone specified: Asia/Dili');
        }
        return new Native(locale, options);
      };
      Intl.DateTimeFormat.prototype = Native.prototype;
    })()`, context),
  });
  for (let call = 0; call < 2; call++) {
    const zone = lacking.TimeZone.getTimeZone('Asia/Dili');
    assert.deepEqual([zone.getID(), zone.getOffset(1784111696789)], ['GMT', 0]);
  }
  assert.equal(lacking.TimeZone.getTimeZone('Europe/Madrid').getOffset(1784111696789), 7200000);
});

/** computeTime of the zone `id` for the 7 fields (month 0-11). */
function wall(id, ...fields) {
  return TimeZone.getTimeZone(id).computeTime(...fields);
}

testInZones('TimeZone.computeTime reads a wall time of Europe/Madrid in summer and in winter (GregorianCalendar.computeTime)', () => {
  assert.equal(wall('Europe/Madrid', 2026, 6, 15, 12, 34, 56, 789), 1784111696789); // 10:34:56.789Z, CEST
  assert.equal(wall('Europe/Madrid', 2026, 0, 15, 12, 34, 56, 789), 1768476896789); // 11:34:56.789Z, CET
});

testInZones('TimeZone.computeTime moves a wall time of the March 2026 gap of Europe/Madrid forward by the gap', () => {
  // 2026-03-29: 02:00 CET becomes 03:00 CEST at 01:00Z
  assert.equal(wall('Europe/Madrid', 2026, 2, 29, 1, 59, 59, 999), 1774745999999); // 00:59:59.999Z
  assert.equal(wall('Europe/Madrid', 2026, 2, 29, 2, 0, 0, 0), 1774746000000); // 01:00Z, as 03:00
  assert.equal(wall('Europe/Madrid', 2026, 2, 29, 2, 30, 0, 0), 1774747800000); // 01:30Z, as 03:30
  assert.equal(wall('Europe/Madrid', 2026, 2, 29, 3, 0, 0, 0), 1774746000000); // 01:00Z
});

testInZones('TimeZone.computeTime reads a wall time of the October 2026 overlap of Europe/Madrid as the later instant', () => {
  // 2026-10-25: 03:00 CEST becomes 02:00 CET at 01:00Z, so 02:00 to 02:59 happen twice
  assert.equal(wall('Europe/Madrid', 2026, 9, 25, 1, 59, 59, 999), 1792886399999); // 2026-10-24T23:59:59.999Z, CEST
  assert.equal(wall('Europe/Madrid', 2026, 9, 25, 2, 0, 0, 0), 1792890000000); // 01:00Z, CET (not 00:00Z, CEST)
  assert.equal(wall('Europe/Madrid', 2026, 9, 25, 2, 30, 0, 0), 1792891800000); // 01:30Z, CET
  assert.equal(wall('Europe/Madrid', 2026, 9, 25, 3, 0, 0, 0), 1792893600000); // 02:00Z
});

testInZones('TimeZone.computeTime reads wall times of America/New_York, Asia/Kolkata and Pacific/Chatham', () => {
  assert.equal(wall('America/New_York', 2026, 6, 4, 9, 0, 0, 0), 1783170000000); // 13:00Z, EDT
  assert.equal(wall('America/New_York', 2026, 2, 8, 2, 30, 0, 0), 1772955000000); // in the gap: 07:30Z, as 03:30 EDT
  assert.equal(wall('America/New_York', 2026, 10, 1, 1, 30, 0, 0), 1793514600000); // in the overlap: 06:30Z, EST
  assert.equal(wall('Asia/Kolkata', 2020, 1, 10, 8, 30, 15, 250), 1581303615250); // +05:30: 03:00:15.250Z
  assert.equal(wall('Pacific/Chatham', 2026, 0, 1, 0, 0, 0, 0), 1767176100000); // +13:45: 2025-12-31T10:15Z
  assert.equal(wall('Pacific/Chatham', 2026, 5, 15, 12, 0, 0, 0), 1781478900000); // +12:45: 2026-06-14T23:15Z
  assert.equal(wall('Pacific/Chatham', 2026, 8, 27, 3, 0, 0, 0), 1790432100000); // in the 02:45-03:45 gap: 14:15Z the day before
  assert.equal(wall('Pacific/Chatham', 2026, 3, 5, 2, 45, 0, 0), 1775311200000); // in the 02:45-03:45 overlap: 14:00Z, +12:45
});

testInZones('TimeZone.computeTime reads a wall time of an unknown, a custom and the UTC zone', () => {
  assert.equal(wall('Mars/Olympus', 2026, 6, 15, 12, 34, 56, 789), 1784118896789); // GMT
  assert.equal(wall('GMT+02:00', 2026, 6, 15, 12, 34, 56, 789), 1784111696789);
  assert.equal(wall('GMT-12:30', 2026, 6, 15, 12, 34, 56, 789), 1784163896789);
  assert.equal(wall('UTC', 2026, 6, 15, 12, 34, 56, 789), 1784118896789);
});

testInZones('TimeZone.computeTime carries fields out of their range, as a lenient GregorianCalendar', () => {
  // month 12, day 32, hour 25, minute 61, second 61, millisecond 1001: 2027-02-02 02:02:02.001 CET
  assert.equal(wall('Europe/Madrid', 2026, 12, 32, 25, 61, 61, 1001), 1801530122001);
  // day 0, hour -1, millisecond -1: 2025-12-30 22:59:59.999 CET
  assert.equal(wall('Europe/Madrid', 2026, 0, 0, -1, 0, 0, -1), 1767131999999);
});

testInZones('TimeZone reads times before 1970 (negative milliseconds since the Epoch)', () => {
  const madrid = TimeZone.getTimeZone('Europe/Madrid');
  // getOffset of an instant whose milliseconds are negative, a millisecond before a whole second included
  for (const [date, offset] of [[-1, 3600000], [-3660000, 3600000], [-302446800000, 3600000], [-302446800001, 3600000],
    [-946080000000, 0]]) { // 1940-01-08: Spain was on GMT until March 1940
    assert.equal(madrid.getOffset(date), offset, String(date));
  }
  assert.equal(wall('Europe/Madrid', 1960, 5, 1, 0, 0, 0, 0), -302490000000); // 1960-05-31T23:00Z, CET
  assert.equal(wall('Europe/Madrid', 1969, 11, 31, 23, 59, 0, 0), -3660000);
  assert.equal(wall('Europe/Madrid', 1969, 11, 31, 23, 59, 59, 999), -3600001);
  assert.equal(wall('Europe/Madrid', 1949, 6, 15, 12, 0, 0, 0), -645804000000); // the summer time of 1949: +02:00
});

// getRawOffset(date) and getDSTSavings(date), the two reads of Compass.computeSunLocation (Java's Compass.java:358-359 at bb90e71 reads
// getTimeZone().getRawOffset() and get(Calendar.DST_OFFSET)). Java's getRawOffset() is the raw offset of the zone's last rule, whatever the date
// (ZoneInfo.getRawOffset), so the bridge reads it in a far-future year (2100) as the smaller of the offsets on 1 January and 1 July (ruling P-F1); getDSTSavings(date)
// is getOffset(date) - getRawOffset(date), so the two always add up to the offset the zone had then. The values of the first tests are those OpenJDK 21
// gives (TimeZone.getRawOffset() and Calendar.get(DST_OFFSET)) for the instants named.
const MADRID_SUMMER = Date.UTC(2026, 6, 1, 12);
const MADRID_WINTER = Date.UTC(2026, 0, 15, 12);

testInZones('TimeZone.getRawOffset and getDSTSavings: Madrid is +1 h raw, +1 h saving in summer and none in winter', () => {
  const madrid = TimeZone.getTimeZone('Europe/Madrid');
  assert.deepEqual([madrid.getRawOffset(MADRID_SUMMER), madrid.getDSTSavings(MADRID_SUMMER)], [3600000, 3600000]);
  assert.deepEqual([madrid.getRawOffset(MADRID_WINTER), madrid.getDSTSavings(MADRID_WINTER)], [3600000, 0]);
});

testInZones('TimeZone.getRawOffset and getDSTSavings: Sydney in January is +10 h raw and +1 h saving (the southern summer)', () => {
  const sydney = TimeZone.getTimeZone('Australia/Sydney');
  assert.deepEqual([sydney.getRawOffset(MADRID_WINTER), sydney.getDSTSavings(MADRID_WINTER)], [36000000, 3600000]);
  assert.deepEqual([sydney.getRawOffset(MADRID_SUMMER), sydney.getDSTSavings(MADRID_SUMMER)], [36000000, 0]);
});

testInZones('TimeZone.getRawOffset and getDSTSavings: fractional and fixed zones, and the zone\'s last rule whatever the date', () => {
  const kolkata = TimeZone.getTimeZone('Asia/Kolkata');
  assert.deepEqual([kolkata.getRawOffset(MADRID_SUMMER), kolkata.getDSTSavings(MADRID_SUMMER)], [19800000, 0]);
  const fixed = TimeZone.getTimeZone('GMT+02:30');
  assert.deepEqual([fixed.getRawOffset(MADRID_SUMMER), fixed.getDSTSavings(MADRID_SUMMER)], [9000000, 0]);
  assert.deepEqual([TimeZone.getTimeZone('UTC').getRawOffset(0), TimeZone.getTimeZone('UTC').getDSTSavings(0)], [0, 0]);
  // Istanbul keeps +3 all year since 2016: raw +3 h, no saving (the raw offset of its last rule)
  const istanbul = TimeZone.getTimeZone('Europe/Istanbul');
  assert.deepEqual([istanbul.getRawOffset(MADRID_SUMMER), istanbul.getDSTSavings(MADRID_SUMMER)], [10800000, 0]);
  // St. John's, -3:30 raw and +1 h in summer; the raw offset does not depend on the date asked, 1950 included
  const johns = TimeZone.getTimeZone('America/St_Johns');
  assert.deepEqual([johns.getRawOffset(MADRID_SUMMER), johns.getDSTSavings(MADRID_SUMMER)], [-12600000, 3600000]);
  assert.equal(TimeZone.getTimeZone('Europe/Madrid').getRawOffset(Date.UTC(1950, 0, 1)), 3600000);
  assert.equal(TimeZone.getTimeZone('Europe/Madrid').getDSTSavings(Date.UTC(1950, 6, 1)), 0); // Spain had no summer time in 1950
});

testInZones('TimeZone.getRawOffset plus getDSTSavings is the offset of the instant where the standard offset changed or the saving is no summer hour', () => {
  // Java's DST_OFFSET differs there (the browser's zone data has no daylight saving flag); the offset does not. Printed by OpenJDK 21 (getRawOffset, DST_OFFSET,
  // getOffset) at 12:00 UTC: Moscow 2014-11-15 10800000, 0, 10800000; Samoa 2011-12-31 46800000, 3600000, 50400000; Moscow 2011-06-01 10800000, 0, 14400000.
  const cases = [
    ['Europe/Moscow', 1416052800000, 10800000, 0, 10800000], // the 2014 return to +3 h: no negative saving
    ['Pacific/Apia', 1325332800000, 46800000, 3600000, 50400000], // +14 h summer time, one hour, never 25 hours
    ['Europe/Moscow', 1306929600000, 10800000, 3600000, 14400000], // +4 h all year since March 2011
    ['Africa/Casablanca', 1906545600000, 3600000, 0, 3600000], // the browser's data (+1 h); OpenJDK 21's reads 0 on that day (docs/FORK.md, "The zone bridge")
  ];
  for (const [id, date, raw, saving, offset] of cases) {
    const zone = TimeZone.getTimeZone(id);
    assert.deepEqual([zone.getRawOffset(date), zone.getDSTSavings(date), zone.getOffset(date)], [raw, saving, offset], `${id} ${date}`);
    assert.equal(zone.getRawOffset(date) + zone.getDSTSavings(date), zone.getOffset(date));
  }
  // Kathmandu in 1979 (+5:30 then, +5:45 since 1986): the last rule's raw offset and the saving that makes up the difference
  const kathmandu = TimeZone.getTimeZone('Asia/Kathmandu');
  assert.deepEqual([kathmandu.getRawOffset(288026790498), kathmandu.getDSTSavings(288026790498)], [20700000, -900000]);
});

testInZones('TimeZone.getAvailableIDs gives the 632 ids OpenJDK 21 knows, each a zone of its own id (java.util.TimeZone.getAvailableIDs; the lighting plan, T4-E)', () => {
  // OpenJDK 21.0.13 printed TimeZone.getAvailableIDs().length (632) and the SHA-256 of the ids, sorted with Arrays.sort and joined by ","; Java's own order is not
  // sorted (Arrays.equals with the sorted copy printed false), and the bridge gives the ids sorted: a caller sorts them anyway, as CompassPanel.java:265 does
  const ids = Array.from(TimeZone.getAvailableIDs());
  assert.equal(ids.length, 632);
  assert.deepEqual(ids, [...ids].sort());
  assert.equal(createHash('sha256').update(ids.join(','), 'utf8').digest('hex'), '6e9b0bed906bad599ef7987168fc9ab90ce81210408a2359cc44de9de9880c7f');
  assert.equal(ids[0], 'ACT');
  assert.equal(ids[ids.length - 1], 'Zulu');
  // each id is a zone of its own id: getTimeZone keeps it, so none falls back to GMT (the id of an unknown one, and of an id the zone data lacks) but GMT itself
  // (final review B, 3: the title said so, the test did not check it)
  const fallen = ids.filter((id) => TimeZone.getTimeZone(id).getID() !== id);
  assert.deepEqual(fallen, [], 'the ids whose zone is not of their own id');
  // each call gives a copy
  ids.length = 0;
  assert.equal(TimeZone.getAvailableIDs().length, 632);
});
