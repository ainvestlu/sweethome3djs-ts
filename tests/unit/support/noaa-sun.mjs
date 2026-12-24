// tests/unit/support/noaa-sun.mjs: an independent implementation of the NOAA solar calculator (the formulas of NOAA's spreadsheet, after Meeus's
// Astronomical Algorithms: chapters 7, 22, 25, 28), the reference of the sun tests (sun accuracy, 2026-12-24). It shares no code with the editor.
// It is itself pinned to the 18 cases of tests/unit/fixtures/compass/sun-noaa-cases.json (CompassSunNoaa.test.mjs), which were computed by the
// audit's Python version of the same formulas, validated on Meeus's examples 25.a (declination -7.78507) and 28.b (equation of time 13 min 42.7 s).
const rad = (d) => d * Math.PI / 180;
const deg = (r) => r * 180 / Math.PI;

/** The Julian day of the instant `utc` in milliseconds since the Epoch. */
export function julianDay(utc) {
  return utc / 86400000 + 2440587.5;
}

/** The sun at the instant `utc` (ms) seen from the latitude and longitude in degrees (east positive): { elevation, azimuth } in degrees, geometric, azimuth from north clockwise. */
export function noaaSun(utc, latitude, longitude) {
  const jc = (julianDay(utc) - 2451545) / 36525;
  const l0 = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
  const m = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  const c = Math.sin(rad(m)) * (1.914602 - jc * (0.004817 + 0.000014 * jc)) + Math.sin(rad(2 * m)) * (0.019993 - 0.000101 * jc) + Math.sin(rad(3 * m)) * 0.000289;
  const omega = 125.04 - 1934.136 * jc;
  const apparentLongitude = l0 + c - 0.00569 - 0.00478 * Math.sin(rad(omega));
  const eps0 = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(rad(omega));
  const declination = deg(Math.asin(Math.sin(rad(eps)) * Math.sin(rad(apparentLongitude))));
  const y = Math.tan(rad(eps / 2)) ** 2;
  const equationOfTime = 4 * deg(y * Math.sin(2 * rad(l0)) - 2 * e * Math.sin(rad(m)) + 4 * e * y * Math.sin(rad(m)) * Math.cos(2 * rad(l0))
    - 0.5 * y * y * Math.sin(4 * rad(l0)) - 1.25 * e * e * Math.sin(2 * rad(m)));
  const minutes = (((utc % 86400000) + 86400000) % 86400000) / 60000;
  const trueSolarTime = (((minutes + equationOfTime + 4 * longitude) % 1440) + 1440) % 1440;
  const hourAngle = trueSolarTime / 4 - 180;
  const cosZenith = Math.sin(rad(latitude)) * Math.sin(rad(declination)) + Math.cos(rad(latitude)) * Math.cos(rad(declination)) * Math.cos(rad(hourAngle));
  const elevation = 90 - deg(Math.acos(Math.max(-1, Math.min(1, cosZenith))));
  const azimuth = (deg(Math.atan2(Math.sin(rad(hourAngle)), Math.cos(rad(hourAngle)) * Math.sin(rad(latitude)) - Math.tan(rad(declination)) * Math.cos(rad(latitude)))) + 180 + 360) % 360;
  return { elevation, azimuth };
}

/** The equation of time in minutes at the instant `utc` (ms): NOAA's formula, as noaaSun uses it. */
function equationOfTime(utc) {
  const jc = (julianDay(utc) - 2451545) / 36525;
  const l0 = (280.46646 + jc * (36000.76983 + jc * 0.0003032)) % 360;
  const m = 357.52911 + jc * (35999.05029 - 0.0001537 * jc);
  const e = 0.016708634 - jc * (0.000042037 + 0.0000001267 * jc);
  const eps0 = 23 + (26 + (21.448 - jc * (46.815 + jc * (0.00059 - jc * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(rad(125.04 - 1934.136 * jc));
  const y = Math.tan(rad(eps / 2)) ** 2;
  return 4 * deg(y * Math.sin(2 * rad(l0)) - 2 * e * Math.sin(rad(m)) + 4 * e * y * Math.sin(rad(m)) * Math.cos(2 * rad(l0))
    - 0.5 * y * y * Math.sin(4 * rad(l0)) - 1.25 * e * e * Math.sin(2 * rad(m)));
}

/** The instant (ms) of the solar noon of the UTC day `year`, `month` (0 to 11), `day` at the longitude `longitude` (degrees, east positive): NOAA's 720 - 4 longitude - equation of time (minutes), iterated three times as the audit's noaa.py solar_noon_utc does. */
export function noaaSolarNoon(year, month, day, longitude) {
  const start = Date.UTC(year, month, day);
  let t = start + 12 * 3600000;
  for (let i = 0; i < 3; i++) {
    t = start + (720 - 4 * longitude - equationOfTime(t)) * 60000;
  }
  return Math.round(t);
}
