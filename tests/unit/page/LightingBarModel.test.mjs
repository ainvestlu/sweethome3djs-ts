// LightingBarModel (sh3djs/src/three/LightingBarModel.ts: the logic of the time and season bar, with no DOM; the lighting plan, Task 4, ruling P-F16), against the
// lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md: section 3 (the camera's time is a UTC instant whose UTC fields are the wall-clock time at the
// plot; the sliders set both cameras, not undoably, the home modified at the end of a drag), section 9 (S9: the time slider 0 to 1435 minutes, step 5, its label
// "14:30"; the date slider day 1 to 365, or 366 in a leap year, of the camera's year, its label "21 Jun" from Intl.DateTimeFormat in the page language, day and short
// month, UTC fields (ruling P-F15: "en" is en-GB); labels in English, Spanish and French, else English; the time track's gradient a stop each hour coloured by the sky
// model's horizon at the sun's elevation for that hour of that date and place; the date track from #6f8fb8 (January) to #f0c070 (July) and back, mirrored south of
// the equator; one update per animation frame; the settings quality Auto/Low/Medium/High, tone mapping Neutral/ACES, sky Realistic sky/Plain colour) and section 5.1
// (the light is the sun's from -4 degrees).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const page = loadCore({ three: true });
const { LightingBarModel, SkyModel, Astronomy, Home, Compass } = page;

const at = (iso) => Date.parse(`${iso}Z`);
const T = at('2026-06-21T14:30');

/** A compass at a place in degrees. */
const compassAt = (latitude, longitude, zone) => {
  const compass = new Compass(0, 0, 100);
  compass.setLatitude(latitude * Math.PI / 180);
  compass.setLongitude(longitude * Math.PI / 180);
  compass.setTimeZone(zone);
  compass.setNorthDirection(0);
  return compass;
};
const MADRID = compassAt(40.4168, -3.7038, 'Europe/Madrid');
const SYDNEY = compassAt(-33.8688, 151.2093, 'Australia/Sydney');

test('S9: the minutes of the time, the day of the year, a time with other minutes, a time on another day (hours and minutes kept) on 2026-06-21 14:30', () => {
  assert.equal(LightingBarModel.minutesOf(T), 14 * 60 + 30);
  assert.equal(LightingBarModel.dayOf(T), 172);
  assert.equal(LightingBarModel.withMinutes(T, 21 * 60 + 30), at('2026-06-21T21:30'));
  assert.equal(LightingBarModel.withMinutes(T, 0), at('2026-06-21T00:00'));
  assert.equal(LightingBarModel.withDay(T, 1), at('2026-01-01T14:30'));
  assert.equal(LightingBarModel.withDay(T, 172), T);
  assert.equal(LightingBarModel.withDay(T, 355), at('2026-12-21T14:30'));
  // seconds and milliseconds: withDay keeps them, withMinutes sets the time of the day
  assert.equal(LightingBarModel.withDay(T + 12345, 1), at('2026-01-01T14:30') + 12345);
  assert.equal(LightingBarModel.withMinutes(T + 12345, 870), T);
});

test('S9: 31 December of a leap year is day 366; withDay(t, 366) in 2026 is 31 December (365); day 0 is day 1; the minutes are clamped to the day', () => {
  assert.equal(LightingBarModel.dayOf(at('2024-12-31T23:59')), 366);
  assert.equal(LightingBarModel.daysInYear(at('2024-03-01T00:00')), 366);
  assert.equal(LightingBarModel.daysInYear(T), 365);
  assert.equal(LightingBarModel.withDay(T, 366), at('2026-12-31T14:30'));
  assert.equal(LightingBarModel.dayOf(LightingBarModel.withDay(T, 366)), 365);
  assert.equal(LightingBarModel.withDay(at('2024-01-10T08:05'), 366), at('2024-12-31T08:05'));
  assert.equal(LightingBarModel.withDay(T, 0), at('2026-01-01T14:30'));
  assert.equal(LightingBarModel.withMinutes(T, 1440), at('2026-06-21T23:59'));
  assert.equal(LightingBarModel.withMinutes(T, -5), at('2026-06-21T00:00'));
  assert.equal(LightingBarModel.dayOf(at('2026-01-01T00:00')), 1);
});

test('section 3: a time before 1970 (a negative instant) has its own UTC fields', () => {
  const t = at('1950-03-04T05:06');
  assert.ok(t < 0);
  assert.equal(LightingBarModel.minutesOf(t), 5 * 60 + 6);
  assert.equal(LightingBarModel.dayOf(t), 31 + 28 + 4);
  assert.equal(LightingBarModel.withMinutes(t, 0), at('1950-03-04T00:00'));
  assert.equal(LightingBarModel.withDay(t, 1), at('1950-01-01T05:06'));
});

test('S9: the sliders\' ranges: time 0 to 1435 step 5, date 1 to 365 (366 in a leap year) step 1', () => {
  assert.deepEqual([LightingBarModel.TIME_MIN, LightingBarModel.TIME_MAX, LightingBarModel.TIME_STEP], [0, 1435, 5]);
  assert.deepEqual([LightingBarModel.DAY_MIN, LightingBarModel.DAY_STEP], [1, 1]);
});

test('S9: the time label "14:30", two digits each', () => {
  assert.equal(LightingBarModel.timeLabel(870), '14:30');
  assert.equal(LightingBarModel.timeLabel(5), '00:05');
  assert.equal(LightingBarModel.timeLabel(0), '00:00');
  assert.equal(LightingBarModel.timeLabel(1439), '23:59');
});

test('S9 and ruling P-F15: the date label, day and short month of the UTC fields: en "21 Jun", es "21 jun", fr "21 juin", another language English', () => {
  assert.equal(LightingBarModel.dateLabel(T, 'en'), '21 Jun');
  assert.equal(LightingBarModel.dateLabel(T, 'es'), '21 jun');
  assert.equal(LightingBarModel.dateLabel(T, 'fr'), '21 juin');
  assert.equal(LightingBarModel.dateLabel(T, 'de'), '21 Jun');
  assert.equal(LightingBarModel.dateLabel(T, 'es_ES'), '21 jun');
  assert.equal(LightingBarModel.dateLabel(T, 'fr-CA'), '21 juin');
  // UTC fields: 23:59 UTC is still the 21st whatever the machine's zone
  assert.equal(LightingBarModel.dateLabel(at('2026-06-21T23:59'), 'en'), '21 Jun');
  assert.equal(LightingBarModel.localeOf('en'), 'en-GB');
  assert.equal(LightingBarModel.localeOf('pt_BR'), 'en-GB');
  assert.equal(LightingBarModel.localeOf(''), 'en-GB');
});

test('S9: the labels in English, Spanish and French, else English', () => {
  const en = LightingBarModel.textsOf('en');
  assert.equal(en.time, 'Time of day');
  assert.equal(en.date, 'Date');
  assert.equal(en.settings, 'Light settings');
  assert.deepEqual([en.quality, en.auto, en.low, en.medium, en.high], ['Quality', 'Auto', 'Low', 'Medium', 'High']);
  assert.deepEqual([en.toneMapping, en.neutral, en.aces], ['Tone mapping', 'Neutral', 'ACES']);
  assert.deepEqual([en.sky, en.realistic, en.plain], ['Sky', 'Realistic sky', 'Plain colour']);
  const es = LightingBarModel.textsOf('es');
  assert.deepEqual([es.time, es.date, es.settings, es.quality, es.low, es.medium, es.high, es.realistic, es.plain],
    ['Hora del día', 'Fecha', 'Ajustes de la luz', 'Calidad', 'Baja', 'Media', 'Alta', 'Cielo realista', 'Color liso']);
  const fr = LightingBarModel.textsOf('fr_FR');
  assert.deepEqual([fr.time, fr.date, fr.settings, fr.quality, fr.low, fr.medium, fr.high, fr.realistic, fr.plain],
    ['Heure du jour', 'Date', 'Réglages de la lumière', 'Qualité', 'Basse', 'Moyenne', 'Haute', 'Ciel réaliste', 'Couleur unie']);
  assert.deepEqual(LightingBarModel.textsOf('de'), en);
});

test('S9: the menu\'s three radio groups and their values, in order, labelled in the page language', () => {
  const groups = LightingBarModel.menuOf('en');
  assert.deepEqual(Array.from(groups, (g) => [g.name, g.label, Array.from(g.options, (o) => `${o.value}:${o.label}`)]), [
    ['quality', 'Quality', ['auto:Auto', 'low:Low', 'medium:Medium', 'high:High']],
    ['toneMapping', 'Tone mapping', ['neutral:Neutral', 'aces:ACES']],
    ['sky', 'Sky', ['realistic:Realistic sky', 'plain:Plain colour']],
  ]);
  assert.equal(LightingBarModel.menuOf('es')[2].options[1].label, 'Color liso');
});

test('S9 (ruling L-M): a choice of the menu changes its group alone; a value that is not one of the group\'s keeps the settings', () => {
  const values = { quality: 'auto', toneMapping: 'neutral', sky: 'realistic' };
  assert.deepEqual({ ...LightingBarModel.choose(values, 'quality', 'high') }, { quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
  assert.deepEqual({ ...LightingBarModel.choose(values, 'toneMapping', 'aces') }, { quality: 'auto', toneMapping: 'aces', sky: 'realistic' });
  assert.deepEqual({ ...LightingBarModel.choose(values, 'sky', 'plain') }, { quality: 'auto', toneMapping: 'neutral', sky: 'plain' });
  assert.deepEqual({ ...LightingBarModel.choose(values, 'sky', 'cloudy') }, values);
  assert.deepEqual({ ...LightingBarModel.choose(values, 'colour', 'plain') }, values);
  assert.deepEqual(values, { quality: 'auto', toneMapping: 'neutral', sky: 'realistic' }, 'the settings given are not changed');
});

/** The sRGB hex of a linear colour (IEC 61966-2-1), as the design writes colours. */
const hexOf = (linear) => `#${linear.map((l) => {
  const v = l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055;
  return Math.round(255 * Math.max(0, Math.min(1, v))).toString(16).padStart(2, '0');
}).join('')}`;

test('S9: the time track has 25 stops, one each hour from 00:00 to 24:00, coloured by the sky model\'s horizon at the sun\'s elevation of that hour of that date and place', () => {
  const stops = LightingBarModel.timeStops(MADRID, T);
  assert.equal(stops.length, 25);
  for (let hour = 0; hour <= 24; hour++) {
    const time = at('2026-06-21T00:00') + hour * 3600000;
    const elevation = Math.asin(Astronomy.sunDirection(MADRID, time)[1]) * 180 / Math.PI;
    assert.equal(stops[hour], hexOf(SkyModel.at(elevation).horizon), `hour ${hour}`);
  }
  // the day's light: a dark night at 02:00, the light blue horizon of the day at 14:00 (Madrid in June)
  assert.equal(stops[14], '#b4d0f0');
  assert.equal(stops[2], '#060a18');
  const gradient = LightingBarModel.timeGradient(MADRID, T);
  const parts = gradient.replace(/^linear-gradient\(to right, /, '').replace(/\)$/, '').split(', ');
  assert.equal(parts.length, 25);
  parts.forEach((part, hour) => assert.equal(part, `${stops[hour]} ${(hour * 100 / 24).toFixed(2)}%`));
  // the same day at another minute has the same track; another day has its own
  assert.equal(LightingBarModel.timeGradient(MADRID, at('2026-06-21T03:00')), gradient);
  assert.notEqual(LightingBarModel.timeGradient(MADRID, at('2026-12-21T03:00')), gradient);
});

test('S9: the date track goes from #6f8fb8 (January) to #f0c070 (July) and back, mirrored south of the equator', () => {
  assert.equal(LightingBarModel.dateGradient(MADRID.getLatitude()), 'linear-gradient(to right, #6f8fb8 0%, #f0c070 50%, #6f8fb8 100%)');
  assert.equal(LightingBarModel.dateGradient(SYDNEY.getLatitude()), 'linear-gradient(to right, #f0c070 0%, #6f8fb8 50%, #f0c070 100%)');
  assert.equal(LightingBarModel.dateGradient(0), LightingBarModel.dateGradient(MADRID.getLatitude()), 'the equator reads as the north');
});

test('S9 and S5.1: the glyph is the sun while it gives the light (from 0 degrees of apparent elevation), else the moon', () => {
  assert.equal(LightingBarModel.glyphOf(MADRID, at('2026-06-21T12:00')), 'sun');
  assert.equal(LightingBarModel.glyphOf(MADRID, at('2026-06-21T02:00')), 'moon');
  // the minute after 21:00 when the sun goes under the horizon (0 degrees of apparent elevation)
  const elevation = (time) => SkyModel.apparentElevation(Math.asin(Astronomy.sunDirection(MADRID, time)[1]) * 180 / Math.PI);
  let time = at('2026-06-21T21:00');
  while (elevation(time + 60000) >= 0) time += 60000;
  assert.equal(LightingBarModel.glyphOf(MADRID, time), 'sun');
  assert.equal(LightingBarModel.glyphOf(MADRID, time + 60000), 'moon');
});

test('section 3: the time is set on both cameras, the top camera and the observer camera', () => {
  const home = new Home();
  home.getTopCamera().setTime(at('2026-01-01T08:00'));
  LightingBarModel.setTime(home, T);
  assert.equal(home.getTopCamera().getTime(), T);
  assert.equal(home.getObserverCamera().getTime(), T);
});

/** Animation frames the test runs by hand. */
const frames = () => {
  const pending = new Map();
  let next = 1;
  return {
    request: (callback) => { pending.set(next, callback); return next++; },
    cancel: (handle) => { pending.delete(handle); },
    run: () => { const due = [...pending.values()]; pending.clear(); due.forEach((callback) => callback()); return due.length; },
    get count() { return pending.size; },
  };
};

test('S9: one update per animation frame: the moves of a frame write once, the last one; flush writes at once and leaves no frame; dispose drops what waits', () => {
  const clock = frames();
  const written = [];
  const writer = new LightingBarModel.FrameWriter((time) => written.push(time), clock.request, clock.cancel);
  assert.equal(writer.valueOr(7), 7, 'nothing kept: the value written');
  writer.set(1);
  writer.set(2);
  writer.set(3);
  assert.equal(clock.count, 1, 'one frame asked');
  assert.deepEqual(written, []);
  assert.equal(writer.valueOr(7), 3, 'the value kept for the frame');
  assert.equal(clock.run(), 1);
  assert.deepEqual(written, [3]);
  assert.equal(clock.run(), 0, 'nothing more');
  writer.set(4);
  writer.flush();
  assert.deepEqual(written, [3, 4]);
  assert.equal(clock.count, 0, 'the frame asked is cancelled');
  writer.flush();
  assert.deepEqual(written, [3, 4], 'nothing waits');
  writer.set(5);
  writer.dispose();
  assert.equal(clock.count, 0);
  assert.equal(clock.run(), 0);
  writer.flush();
  assert.deepEqual(written, [3, 4]);
});

test('vegetation S2: vegetationMenuOf gives the group\'s label, its four densities (off, sparse, normal, dense) the New layout label and the Trees and bushes label in en, es and fr; another language is English', () => {
  const texts = (menu) => [menu.label, ...menu.options.map((o) => `${o.value}:${o.label}`), menu.newLayout, menu.woody];
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('en')), ['Vegetation', 'off:None', 'sparse:Sparse', 'normal:Normal', 'dense:Dense', 'New layout', 'Trees and bushes']);
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('es')), ['Vegetación', 'off:Ninguna', 'sparse:Escasa', 'normal:Normal', 'dense:Densa', 'Otra disposición', 'Árboles y arbustos']);
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('fr')), ['Végétation', 'off:Aucune', 'sparse:Clairsemée', 'normal:Normale', 'dense:Dense', 'Autre disposition', 'Arbres et arbustes']);
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('de')), texts(LightingBarModel.vegetationMenuOf('en')));
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('es_ES')), texts(LightingBarModel.vegetationMenuOf('es')));
  assert.deepEqual(texts(LightingBarModel.vegetationMenuOf('fr-CA')), texts(LightingBarModel.vegetationMenuOf('fr')));
});
