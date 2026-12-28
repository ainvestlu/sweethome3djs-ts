// LightingBar (sh3djs/src/three/LightingBar.ts: the time and season bar over the home's 3D view and its light settings menu; the lighting plan, Task 4), against the
// lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md, sections 3 (the sliders set both cameras, not undoably; the home modified at the end of a
// drag; a home whose cameras differ shows the current camera's time until a slider moves) and 9 (S9: a glyph, the time slider 0 to 1435 step 5 and its label, the
// date slider 1 to 365 or 366 step 1 and its label, a settings button with the quality, the tone mapping and the sky; one update per animation frame; no inline style:
// the tracks' colours are CSS custom properties), and section 8 (the settings kept in local storage, taken by the lighting without a new view).
// Ruling P-F16: the logic is LightingBarModel's (its own suite); the browser's behaviour (layout, the real drag, the keyboard, the look) is checked in Chromium by
// tests/e2e/lighting-bar.spec.ts. This suite runs the DOM code on a minimal document of its own (the pattern of ComputerFiles.test.mjs) to check what the bar
// builds and how it is wired to the home, its cameras, the lighting and the document; no browser stub is added (tests/unit/support/browser-stubs.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';
import { testPreferences } from '../support/controller-doubles.mjs';

/** A minimal element: its tag, attributes, properties set by the bar, children, listeners and style properties. */
function fakeElement(document, tag, namespace = null) {
  const element = {
    tagName: tag.toUpperCase(), namespaceURI: namespace, ownerDocument: document, parentNode: null, children: [], attributes: {}, listeners: {},
    properties: {}, textContent: '', hidden: false, focused: 0,
    style: { setProperty(name, value) { element.properties[name] = value; }, getPropertyValue(name) { return element.properties[name] ?? ''; } },
    setAttribute(name, value) { element.attributes[name] = String(value); },
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(element.attributes, name) ? element.attributes[name] : null; },
    appendChild(child) { child.parentNode = element; element.children.push(child); return child; },
    removeChild(child) { element.children.splice(element.children.indexOf(child), 1); child.parentNode = null; return child; },
    addEventListener(type, listener) { (element.listeners[type] ??= []).push(listener); },
    removeEventListener(type, listener) { element.listeners[type] = (element.listeners[type] ?? []).filter((l) => l !== listener); },
    contains(node) { for (let n = node; n != null; n = n.parentNode) if (n === element) return true; return false; },
    focus() { element.focused++; },
    get firstChild() { return element.children[0] ?? null; },
  };
  return element;
}

function fakeDocument() {
  const document = {
    listeners: {},
    createElement(tag) { return fakeElement(document, tag); },
    createElementNS(namespace, tag) { return fakeElement(document, tag, namespace); },
    addEventListener(type, listener) { (document.listeners[type] ??= []).push(listener); },
    removeEventListener(type, listener) { document.listeners[type] = (document.listeners[type] ?? []).filter((l) => l !== listener); },
  };
  return document;
}

/** Fires the event `type` on `target` (its listeners), with `fields` on the event. */
const fire = (target, type, fields = {}) => {
  const event = { type, target, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopped: false, stopPropagation() { this.stopped = true; }, ...fields };
  for (const listener of [...(target.listeners[type] ?? [])]) listener(event);
  return event;
};
/** Every element under `root`, root included, in document order. */
const all = (root) => [root, ...root.children.flatMap(all)];
const byClass = (root, name) => all(root).filter((e) => (e.className ?? e.attributes.class ?? '').split(' ').includes(name));
const one = (root, name) => { const found = byClass(root, name); assert.equal(found.length, 1, `one .${name}`); return found[0]; };

/** Animation frames run by hand: the bar asks them of the page's requestAnimationFrame. */
const frames = { pending: new Map(), next: 1 };
const page = loadCore({
  three: true,
  prepare: (context) => {
    context.requestAnimationFrame = (callback) => { frames.pending.set(frames.next, callback); return frames.next++; };
    context.cancelAnimationFrame = (handle) => { frames.pending.delete(handle); };
  },
});
const runFrames = () => { const due = [...frames.pending.values()]; frames.pending.clear(); due.forEach((callback) => callback()); return due.length; };
const { LightingBar, LightingBarModel, LocationModel, HomeLighting, LightingSettings, Home, CompassController, UndoableEditSupport, UndoManager } = page;

const at = (iso) => Date.parse(`${iso}Z`);
const SVG = 'http://www.w3.org/2000/svg';

/** A storage that keeps strings, as localStorage does. */
const keeping = () => { const map = new Map(); return { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => { map.set(k, String(v)); }, removeItem: (k) => { map.delete(k); }, map }; };

/** A home in Madrid at `iso` on both cameras, its lighting, a container in a document, and the bar over it. */
function barOf({ iso = '2026-06-21T14:30', language = 'en', storage = keeping(), latitude = 40.4168 } = {}) {
  frames.pending.clear();
  const home = new Home();
  const compass = home.getCompass();
  compass.setLatitude(latitude * Math.PI / 180);
  compass.setLongitude(-3.7038 * Math.PI / 180);
  compass.setTimeZone('Europe/Madrid');
  home.getTopCamera().setTime(at(iso));
  home.getObserverCamera().setTime(at(iso));
  const lighting = new HomeLighting(home, storage);
  const document = fakeDocument();
  const container = fakeElement(document, 'div');
  const bar = new LightingBar(home, lighting, container, language);
  const element = bar.getElement();
  return {
    home, lighting, storage, document, container, bar, element,
    time: one(element, 'lighting-bar-time'), date: one(element, 'lighting-bar-date'),
    timeLabel: one(element, 'lighting-bar-time-label'), dateLabel: one(element, 'lighting-bar-date-label'),
    glyph: one(element, 'lighting-bar-glyph'), button: one(element, 'lighting-bar-settings'),
    menu: byClass(element, 'lighting-bar-menu').filter((e) => !byClass(e, 'lighting-bar-location-panel').length)[0],
    // the lighting settings' radios; the vegetation group's are `vegetation.radios` (the home's property, not the lighting's settings)
    radios: all(element).filter((e) => e.type === 'radio' && !e.name.endsWith('-vegetation')),
    allRadios: all(element).filter((e) => e.type === 'radio'),
    vegetation: { fieldset: one(element, 'lighting-bar-vegetation'), radios: all(element).filter((e) => e.type === 'radio' && e.name.endsWith('-vegetation')), newLayout: one(element, 'lighting-bar-new-layout'), woody: one(element, 'lighting-bar-woody') },
    pin: one(element, 'lighting-bar-location'), place: one(element, 'lighting-bar-place'), panel: one(element, 'lighting-bar-location-panel'),
    latitude: one(element, 'lighting-bar-latitude'), longitude: one(element, 'lighting-bar-longitude'),
    zone: one(element, 'lighting-bar-time-zone'), north: one(element, 'lighting-bar-north'),
  };
}

test('S9: the bar is appended to the container: a glyph, the time slider 0/1435/5 and its label, the date slider 1/365/1 and its label, the no shade switch, the settings button and its menu', () => {
  const { container, element, time, date, timeLabel, dateLabel, glyph, button, menu, pin, panel } = barOf();
  assert.deepEqual(container.children, [element]);
  assert.equal(element.className, 'lighting-bar');
  assert.equal(element.tagName, 'DIV');
  // in order, left to right
  assert.deepEqual(element.children.slice(0, 10), [glyph, time, timeLabel, date, dateLabel, pin, one(element, 'lighting-bar-no-shade'), button, menu, panel]);
  assert.equal(element.children.length, 11, 'and the shadow lines\' detail, hidden');
  assert.equal(element.children[10].className, 'lighting-bar-shadow-detail');
  assert.equal(element.children[10].hidden, true);
  assert.equal(glyph.namespaceURI, SVG);
  assert.equal(glyph.tagName, 'SVG');
  assert.equal(glyph.getAttribute('aria-hidden'), 'true');
  assert.ok(byClass(glyph, 'lighting-bar-sun').length === 1 && byClass(glyph, 'lighting-bar-moon').length === 1, 'the sun and the moon, one shown by the CSS');
  for (const [input, min, max, step, label] of [[time, '0', '1435', '5', 'Time of day'], [date, '1', '365', '1', 'Date']]) {
    assert.equal(input.tagName, 'INPUT');
    assert.equal(input.type, 'range');
    assert.deepEqual([input.min, input.max, input.step], [min, max, step]);
    assert.equal(input.getAttribute('aria-label'), label);
  }
  assert.equal(time.value, '870');
  assert.equal(date.value, '172');
  for (const [output, input, text] of [[timeLabel, time, '14:30'], [dateLabel, date, '21 Jun']]) {
    assert.equal(output.tagName, 'OUTPUT');
    assert.equal(output.textContent, text);
    assert.equal(output.getAttribute('for'), input.id);
    assert.equal(input.getAttribute('aria-valuetext'), text, 'read by a screen reader');
    assert.equal(output.getAttribute('aria-hidden'), 'true', 'the slider tells it: the label is not announced twice');
  }
  assert.notEqual(time.id, date.id);
  assert.equal(button.tagName, 'BUTTON');
  assert.equal(button.type, 'button');
  assert.equal(button.getAttribute('aria-label'), 'Light settings');
  assert.equal(button.getAttribute('title'), 'Light settings');
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.equal(button.getAttribute('aria-controls'), menu.id);
  assert.equal(menu.hidden, true);
  assert.ok(all(element).every((e) => !('innerHTML' in e)), 'no innerHTML');
});

test('S9: the menu holds four radio groups, quality, tone mapping, sky and vegetation, labelled, the settings\' values checked', () => {
  const { menu, radios, allRadios } = barOf();
  const groups = menu.children;
  assert.deepEqual(groups.map((g) => g.tagName), ['FIELDSET', 'FIELDSET', 'FIELDSET', 'FIELDSET']);
  assert.deepEqual(groups.map((g) => g.children[0].tagName + ':' + g.children[0].textContent), ['LEGEND:Quality', 'LEGEND:Tone mapping', 'LEGEND:Sky', 'LEGEND:Vegetation']);
  const options = groups.map((g) => g.children.slice(1).filter((label) => label.tagName === 'LABEL').map((label) => `${label.children[0].type === 'checkbox' ? 'checkbox' : label.children[0].value}:${label.children[1].textContent}`));
  assert.deepEqual(options, [['auto:Auto', 'low:Low', 'medium:Medium', 'high:High'], ['neutral:Neutral', 'aces:ACES'], ['realistic:Realistic sky', 'plain:Plain colour'],
    ['off:None', 'sparse:Sparse', 'normal:Normal', 'dense:Dense', 'checkbox:Trees and bushes']]);
  assert.equal(radios.length, 8);
  assert.equal(allRadios.length, 12);
  assert.deepEqual(radios.filter((r) => r.checked).map((r) => r.value), ['auto', 'neutral', 'realistic']);
  // one name per group, not shared with another bar's
  const names = [...new Set(allRadios.map((r) => r.name))];
  assert.equal(names.length, 4);
  const other = barOf();
  assert.ok(other.allRadios.every((r) => !names.includes(r.name)));
});

test('S9: the labels in the page language: es "21 jun", fr "21 juin"', () => {
  const es = barOf({ language: 'es' });
  assert.equal(es.dateLabel.textContent, '21 jun');
  assert.equal(es.time.getAttribute('aria-label'), 'Hora del día');
  assert.equal(es.button.getAttribute('aria-label'), 'Ajustes de la luz');
  const fr = barOf({ language: 'fr' });
  assert.equal(fr.dateLabel.textContent, '21 juin');
  assert.equal(fr.menu.children[2].children[2].children[1].textContent, 'Couleur unie');
});

test('the height of the 3D view goes to the stylesheet, which keeps the location panel under its top', () => {
  const { bar, element } = barOf();
  bar.setViewHeight(258);
  assert.equal(element.style.getPropertyValue('--lighting-bar-view-height'), '258px');
});

test('S9: a leap year\'s date slider ends at 366', () => {
  const { date, dateLabel } = barOf({ iso: '2024-12-31T09:00' });
  assert.equal(date.max, '366');
  assert.equal(date.value, '366');
  assert.equal(dateLabel.textContent, '31 Dec');
});

test('S9 and section 3: moving the time slider shows its label at once and sets both cameras\' time once per animation frame; change marks the home modified', () => {
  const { home, time, timeLabel } = barOf();
  assert.equal(home.isModified(), false);
  for (const value of ['900', '1000', '1290']) {
    time.value = value;
    fire(time, 'input');
  }
  assert.equal(timeLabel.textContent, '21:30');
  assert.equal(time.getAttribute('aria-valuetext'), '21:30');
  assert.equal(home.getTopCamera().getTime(), at('2026-06-21T14:30'), 'not before the frame');
  const writes = [];
  home.getTopCamera().addPropertyChangeListener('TIME', (ev) => writes.push(ev.getNewValue()));
  assert.equal(runFrames(), 1, 'one frame asked for the three moves');
  assert.deepEqual(writes, [at('2026-06-21T21:30')], 'one write');
  assert.equal(home.getObserverCamera().getTime(), at('2026-06-21T21:30'));
  assert.equal(home.isModified(), false, 'not during the drag');
  time.value = '1295';
  fire(time, 'input');
  fire(time, 'change');
  assert.equal(home.getTopCamera().getTime(), at('2026-06-21T21:35'), 'the end of the drag is written at once');
  assert.equal(runFrames(), 0, 'and its frame cancelled');
  assert.equal(home.isModified(), true);
  // not undoable (section 3)
  assert.equal(writes.length, 2);
});

test('S9: moving the date slider keeps the time and changes the date label; a date moved before the time\'s frame keeps the new time', () => {
  const { home, time, date, dateLabel, timeLabel } = barOf();
  date.value = '355';
  fire(date, 'input');
  assert.equal(dateLabel.textContent, '21 Dec');
  assert.equal(date.getAttribute('aria-valuetext'), '21 Dec');
  runFrames();
  assert.equal(home.getTopCamera().getTime(), at('2026-12-21T14:30'));
  assert.equal(home.getObserverCamera().getTime(), at('2026-12-21T14:30'));
  time.value = '600';
  fire(time, 'input');
  date.value = '1';
  fire(date, 'input');
  fire(date, 'change');
  assert.equal(home.getCamera().getTime(), at('2026-01-01T10:00'));
  assert.equal(timeLabel.textContent, '10:00');
  assert.equal(home.isModified(), true);
});

test('Review Focus 2: a home whose cameras differ shows the current camera\'s time; the first move sets both', () => {
  const { home, time, date, timeLabel, dateLabel } = barOf();
  home.getObserverCamera().setTime(at('2026-03-01T07:15'));
  assert.equal(home.getCamera(), home.getTopCamera());
  assert.equal(timeLabel.textContent, '14:30', 'the top camera is the current one');
  home.setCamera(home.getObserverCamera());
  assert.equal(timeLabel.textContent, '07:15', 'the observer camera now');
  assert.equal(dateLabel.textContent, '1 Mar');
  assert.deepEqual([time.value, date.value], ['435', '60']);
  time.value = '480';
  fire(time, 'input');
  runFrames();
  assert.equal(home.getTopCamera().getTime(), at('2026-03-01T08:00'));
  assert.equal(home.getObserverCamera().getTime(), at('2026-03-01T08:00'));
});

test('S9: a camera time changed elsewhere (undo of nothing, a reopened home) moves the sliders and their labels', () => {
  const { home, time, date, timeLabel, dateLabel } = barOf();
  home.getTopCamera().setTime(at('2026-02-03T05:40'));
  assert.deepEqual([time.value, date.value, timeLabel.textContent, dateLabel.textContent], ['340', '34', '05:40', '3 Feb']);
  // a leap year sets the date slider's end
  home.getTopCamera().setTime(at('2028-12-31T05:40'));
  assert.deepEqual([date.max, date.value], ['366', '366']);
});

test('S9: the glyph is the sun by day and the moon by night', () => {
  const { home, glyph } = barOf({ iso: '2026-06-21T12:00' });
  assert.equal(glyph.getAttribute('class'), 'lighting-bar-glyph sun');
  LightingBarModel.setTime(home, at('2026-06-21T02:00'));
  assert.equal(glyph.getAttribute('class'), 'lighting-bar-glyph moon');
});

test('S9: the tracks\' gradients are CSS custom properties: the time track\'s 25 stops of that date and place, the date track mirrored south of the equator', () => {
  const north = barOf();
  assert.equal(north.time.style.getPropertyValue('--lighting-bar-track'), LightingBarModel.timeGradient(north.home.getCompass(), at('2026-06-21T14:30')));
  assert.equal((north.time.style.getPropertyValue('--lighting-bar-track').match(/#[0-9a-f]{6} /g) ?? []).length, 25);
  assert.equal(north.date.style.getPropertyValue('--lighting-bar-track'), 'linear-gradient(to right, #6f8fb8 0%, #f0c070 50%, #6f8fb8 100%)');
  const south = barOf({ latitude: -33.8688 });
  assert.equal(south.date.style.getPropertyValue('--lighting-bar-track'), 'linear-gradient(to right, #f0c070 0%, #6f8fb8 50%, #f0c070 100%)');
  // another date gives the time track its own day; another latitude both tracks
  LightingBarModel.setTime(north.home, at('2026-12-21T14:30'));
  assert.equal(north.time.style.getPropertyValue('--lighting-bar-track'), LightingBarModel.timeGradient(north.home.getCompass(), at('2026-12-21T14:30')));
  north.home.getCompass().setLatitude(-0.5);
  assert.equal(north.date.style.getPropertyValue('--lighting-bar-track'), LightingBarModel.dateGradient(-0.5));
  assert.equal(north.time.style.getPropertyValue('--lighting-bar-track'), LightingBarModel.timeGradient(north.home.getCompass(), at('2026-12-21T14:30')));
});

test('S9: the settings button opens and closes the menu; Escape and a press outside the bar close it, a press inside does not', () => {
  const { document, element, button, menu, time } = barOf();
  fire(button, 'click');
  assert.equal(menu.hidden, false);
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  fire(button, 'click');
  assert.equal(menu.hidden, true);
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  fire(button, 'click');
  fire(document, 'pointerdown', { target: time });
  assert.equal(menu.hidden, false, 'inside the bar');
  fire(document, 'pointerdown', { target: fakeElement(document, 'canvas') });
  assert.equal(menu.hidden, true, 'outside');
  fire(button, 'click');
  const other = fire(element, 'keydown', { key: 'a' });
  assert.equal(menu.hidden, false);
  assert.equal(other.defaultPrevented, false);
  const escape = fire(element, 'keydown', { key: 'Escape' });
  assert.equal(menu.hidden, true);
  assert.equal(escape.defaultPrevented, true);
  assert.equal(button.focused, 1, 'the focus back on the button');
  // Escape with the menu closed is left to the page
  assert.equal(fire(element, 'keydown', { key: 'Escape' }).defaultPrevented, false);
});

test('S8 (ruling L-M): a choice in the menu writes the settings to local storage and the lighting takes the quality and the tone mapping at once, without a new view', () => {
  const { lighting, storage, radios } = barOf();
  let frameAsked = 0;
  lighting.addChangeListener(() => frameAsked++);
  const radio = (value) => radios.find((r) => r.value === value);
  radio('high').checked = true;
  fire(radio('high'), 'change');
  assert.equal(lighting.getQuality(), 'high');
  assert.deepEqual(JSON.parse(storage.map.get(LightingSettings.KEY)), { quality: 'high', toneMapping: 'neutral', sky: 'realistic' });
  radio('aces').checked = true;
  fire(radio('aces'), 'change');
  assert.equal(lighting.getToneMapping(), 'aces');
  radio('plain').checked = true;
  fire(radio('plain'), 'change');
  assert.equal(lighting.usesSkyScene(), false);
  assert.deepEqual(JSON.parse(storage.map.get(LightingSettings.KEY)), { quality: 'high', toneMapping: 'aces', sky: 'plain' });
  assert.equal(frameAsked, 3, 'each choice asks a frame of the same view');
  // settings changed elsewhere check their radio
  lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: 'realistic' });
  assert.deepEqual(radios.filter((r) => r.checked).map((r) => r.value), ['low', 'neutral', 'realistic']);
});

test('no shade (2026-12-28): a button named in the page language switches the even light on and off, shows its state, follows a change made elsewhere, and changes neither the home nor the settings kept', () => {
  for (const [language, name] of [['en', 'No shade'], ['es_ES', 'Sin sombras'], ['fr', 'Sans ombres'], ['de', 'No shade']]) {
    const { home, lighting, storage, element } = barOf({ language });
    const button = one(element, 'lighting-bar-no-shade');
    const pressed = () => button.getAttribute('aria-pressed');
    assert.equal(button.textContent, name);
    assert.ok(button.getAttribute('title').length > name.length, 'the title says what it does');
    assert.equal(button.type, 'button');
    assert.equal(pressed(), 'false');
    fire(button, 'click');
    assert.deepEqual([lighting.isEvenLight(), pressed()], [true, 'true']);
    fire(button, 'click');
    assert.deepEqual([lighting.isEvenLight(), pressed()], [false, 'false']);
    lighting.setEvenLight(true);
    assert.equal(pressed(), 'true');
    assert.equal(home.isModified(), false);
    assert.equal(storage.map.get(LightingSettings.KEY), undefined);
  }
});

test('S8: the bar reads the settings kept in local storage', () => {
  const storage = keeping();
  storage.setItem(LightingSettings.KEY, JSON.stringify({ quality: 'medium', toneMapping: 'aces', sky: 'plain' }));
  const { radios } = barOf({ storage });
  assert.deepEqual(radios.filter((r) => r.checked).map((r) => r.value), ['medium', 'aces', 'plain']);
});

test('dispose removes the element and every listener on the home, its cameras, its compass, the lighting and the document, and drops the frame asked', () => {
  const { home, lighting, document, container, bar, time, timeLabel, date, dateLabel, radios } = barOf();
  time.value = '600';
  fire(time, 'input');
  bar.dispose();
  assert.deepEqual(container.children, []);
  assert.equal(runFrames(), 0, 'the frame asked is cancelled');
  assert.equal(home.getTopCamera().getTime(), at('2026-06-21T14:30'));
  assert.deepEqual(document.listeners.pointerdown, []);
  LightingBarModel.setTime(home, at('2026-01-05T03:00'));
  home.setCamera(home.getObserverCamera());
  home.getCompass().setLatitude(-0.5);
  lighting.applySettings({ quality: 'low', toneMapping: 'aces', sky: 'plain' });
  assert.deepEqual([timeLabel.textContent, dateLabel.textContent, date.value], ['10:00', '21 Jun', '172'], 'the labels are left as they were');
  assert.deepEqual(radios.filter((r) => r.checked).map((r) => r.value), ['auto', 'neutral', 'realistic']);
  bar.dispose();
  assert.deepEqual(container.children, [], 'twice is once');
});

/** The bar of barOf given compass controllers as the page gives them: one per change, posting to an undo manager. */
function placedBarOf(options) {
  const kit = barOf(options);
  const support = new UndoableEditSupport();
  const undo = new UndoManager();
  support.addUndoableEditListener(undo);
  const preferences = testPreferences(page);
  const made = { count: 0 };
  kit.bar.setCompassControllers(() => { made.count++; return new CompassController(kit.home, preferences, {}, support); });
  return { ...kit, undo, made };
}
const degrees = (radians) => radians * 180 / Math.PI;

test('T4-E: the location button shows the home\'s place after a pin, once the bar can make compass controllers; its panel holds the latitude, the longitude and the time zone', () => {
  const { bar, pin, place, panel, latitude, longitude, zone, north } = barOf();
  assert.equal(pin.tagName, 'BUTTON');
  assert.equal(pin.type, 'button');
  assert.equal(pin.hidden, true, 'hidden: no way to edit the compass yet');
  bar.setCompassControllers(() => null);
  assert.equal(pin.hidden, false);
  assert.equal(pin.children[0].tagName, 'SVG');
  assert.equal(pin.children[0].namespaceURI, SVG);
  assert.equal(pin.children[0].getAttribute('aria-hidden'), 'true');
  assert.equal(place.textContent, '40.42° N 3.70° W');
  assert.equal(pin.getAttribute('aria-label'), 'Location: 40.42° N 3.70° W');
  assert.equal(pin.getAttribute('title'), 'Location');
  assert.equal(pin.getAttribute('aria-expanded'), 'false');
  assert.equal(pin.getAttribute('aria-controls'), panel.id);
  assert.equal(panel.hidden, true);
  assert.equal(panel.getAttribute('role'), 'group');
  assert.equal(panel.getAttribute('aria-label'), 'Location');
  assert.deepEqual(panel.children.filter((row) => row.tagName === 'LABEL' && row.children[0].className === 'lighting-bar-field-text').map((row) => [row.children[0].textContent, row.children[1]]),
    [['Latitude', latitude], ['Longitude', longitude], ['Time zone', zone], ['Orientation (north, °)', north]]);
  assert.deepEqual(panel.children.map((row) => row.tagName + '.' + row.className.split(' ')[0]), ['OUTPUT.lighting-bar-sun-readout', 'LABEL.lighting-bar-field', 'LABEL.lighting-bar-field', 'P.lighting-bar-warning',
    'LABEL.lighting-bar-field', 'P.lighting-bar-hint', 'LABEL.lighting-bar-field', 'DIV.lighting-bar-noons', 'LABEL.lighting-bar-option']);
  assert.deepEqual([latitude.tagName, latitude.type, latitude.value], ['INPUT', 'text', 'N 40.417']);
  assert.deepEqual([longitude.tagName, longitude.type, longitude.value], ['INPUT', 'text', 'W 3.704']);
  assert.deepEqual([north.tagName, north.type, north.value], ['INPUT', 'number', '0']);
  assert.equal(zone.tagName, 'SELECT');
  assert.deepEqual(zone.children.map((o) => o.value), Array.from(LocationModel.timeZoneIds('Europe/Madrid')));
  assert.deepEqual(zone.children.map((o) => o.textContent), zone.children.map((o) => LocationModel.zoneLabel(o.value)));
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['Europe/Madrid']);
  bar.setCompassControllers(null);
  assert.equal(pin.hidden, true);
  const es = barOf({ language: 'es' });
  assert.equal(es.pin.getAttribute('aria-label'), 'Ubicación: 40.42° N 3.70° W');
  assert.equal(es.panel.children[4].children[0].textContent, 'Zona horaria');
});

test('T4-E: the location button opens and closes its panel, which closes the menu and the menu it; Escape and a press outside close it', () => {
  const { document, element, button, menu, pin, panel, latitude } = placedBarOf();
  fire(pin, 'click');
  assert.equal(panel.hidden, false);
  assert.equal(pin.getAttribute('aria-expanded'), 'true');
  fire(pin, 'click');
  assert.equal(panel.hidden, true);
  assert.equal(pin.getAttribute('aria-expanded'), 'false');
  fire(pin, 'click');
  fire(button, 'click');
  assert.deepEqual([menu.hidden, panel.hidden, pin.getAttribute('aria-expanded'), button.getAttribute('aria-expanded')], [false, true, 'false', 'true']);
  fire(pin, 'click');
  assert.deepEqual([menu.hidden, panel.hidden, pin.getAttribute('aria-expanded'), button.getAttribute('aria-expanded')], [true, false, 'true', 'false']);
  fire(document, 'pointerdown', { target: latitude });
  assert.equal(panel.hidden, false, 'inside the bar');
  fire(document, 'pointerdown', { target: fakeElement(document, 'canvas') });
  assert.equal(panel.hidden, true, 'outside');
  fire(pin, 'click');
  const escape = fire(element, 'keydown', { key: 'Escape' });
  assert.equal(panel.hidden, true);
  assert.equal(escape.defaultPrevented, true);
  assert.equal(pin.focused, 1, 'the focus back on the location button');
  assert.equal(button.focused, 0);
});

test('final review B, 1: Escape in the location panel cancels what was typed: the fields and the zone show the compass again before the panel closes (the field\'s change on losing the focus would commit the half-typed place); the compass is not changed', () => {
  const { home, element, pin, panel, latitude, longitude, zone, made, place } = placedBarOf();
  const compass = home.getCompass();
  fire(pin, 'click');
  latitude.value = '12';
  longitude.value = 'E 1';
  zone.children.forEach((option) => { option.selected = option.value === 'UTC'; });
  fire(element, 'keydown', { key: 'Escape' });
  assert.equal(panel.hidden, true);
  assert.deepEqual([latitude.value, longitude.value], ['N 40.417', 'W 3.704'], 'the compass\'s place again');
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['Europe/Madrid'], 'the compass\'s zone again');
  assert.equal(place.textContent, '40.42° N 3.70° W');
  assert.equal(made.count, 0, 'no controller made: the compass is not changed');
  assert.ok(Math.abs(degrees(compass.getLatitude()) - 40.4168) < 1e-3);
  assert.equal(compass.getTimeZone(), 'Europe/Madrid');
});

test('T4-E: a typed latitude, longitude or zone changes the compass through a new CompassController, one undoable edit each, posted as the compass dialog posts it (the editor\'s undo support marks the home modified); the button, the fields and the tracks follow, and undo restores them', () => {
  const kit = placedBarOf();
  const { home, latitude, longitude, zone, place, undo } = kit;
  const compass = home.getCompass();
  const track = kit.date.style.getPropertyValue('--lighting-bar-track');
  latitude.value = '49.61 N';
  fire(latitude, 'change');
  assert.equal(kit.made.count, 1);
  assert.ok(Math.abs(degrees(compass.getLatitude()) - 49.61) < 1e-4);
  assert.equal(place.textContent, '49.61° N 3.70° W');
  assert.equal(latitude.value, 'N 49.610');
  longitude.value = 'E 6,13';
  fire(longitude, 'change');
  assert.equal(kit.made.count, 2);
  assert.ok(Math.abs(degrees(compass.getLongitude()) - 6.13) < 1e-4);
  assert.equal(place.textContent, '49.61° N 6.13° E');
  assert.equal(longitude.value, 'E 6.130');
  zone.value = 'Europe/Luxembourg';
  fire(zone, 'change');
  assert.equal(compass.getTimeZone(), 'Europe/Luxembourg');
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['Europe/Luxembourg']);
  assert.equal(kit.time.style.getPropertyValue('--lighting-bar-track'), LightingBarModel.timeGradient(compass, home.getCamera().getTime()));
  // the other values of the compass are kept
  assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter(), compass.isVisible(), compass.getNorthDirection()], [-100, 50, 100, true, 0]);
  // three edits, undone one by one
  assert.equal(undo.canUndo(), true);
  undo.undo();
  assert.equal(compass.getTimeZone(), 'Europe/Madrid');
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['Europe/Madrid']);
  undo.undo();
  assert.equal(place.textContent, '49.61° N 3.70° W');
  undo.undo();
  assert.equal(place.textContent, '40.42° N 3.70° W');
  assert.equal(latitude.value, 'N 40.417');
  assert.equal(undo.canUndo(), false);
  assert.equal(kit.date.style.getPropertyValue('--lighting-bar-track'), track);
});

test('the orientation: a typed number of degrees turns the compass\'s north, one undoable edit, the rest of the compass kept; the field follows the compass turned elsewhere; no number changes nothing', () => {
  const { home, north, latitude, made, undo } = placedBarOf();
  const compass = home.getCompass();
  north.value = '25';
  fire(north, 'change');
  assert.equal(made.count, 1);
  assert.ok(Math.abs(degrees(compass.getNorthDirection()) - 25) < 1e-4);
  assert.equal(north.value, '25');
  assert.equal(latitude.value, 'N 40.417');
  assert.deepEqual([compass.getX(), compass.getY(), compass.getDiameter(), compass.isVisible(), compass.getTimeZone()], [-100, 50, 100, true, 'Europe/Madrid']);
  north.value = '-25';
  fire(north, 'change');
  assert.equal(north.value, '335');
  undo.undo();
  assert.equal(north.value, '25');
  undo.undo();
  assert.equal(north.value, '0');
  assert.equal(undo.canUndo(), false);
  compass.setNorthDirection(Math.PI / 2);
  assert.equal(north.value, '90', 'turned with the compass dialog or its handle in the plan');
  north.value = '';
  fire(north, 'change');
  assert.equal(made.count, 2);
  assert.equal(north.value, '90');
});

test('T4-E: a typed text that is no latitude or longitude changes nothing and shows the compass again; so does a change before the bar can make controllers', () => {
  const kit = placedBarOf();
  const { latitude, longitude, undo } = kit;
  latitude.value = '91';
  fire(latitude, 'change');
  longitude.value = 'N 6';
  fire(longitude, 'change');
  assert.equal(kit.made.count, 0);
  assert.equal(undo.canUndo(), false);
  assert.deepEqual([latitude.value, longitude.value], ['N 40.417', 'W 3.704']);
  const bare = barOf();
  bare.latitude.value = '10';
  fire(bare.latitude, 'change');
  assert.equal(bare.latitude.value, 'N 40.417');
  bare.zone.value = 'UTC';
  fire(bare.zone, 'change');
  assert.equal(bare.home.getCompass().getTimeZone(), 'Europe/Madrid');
});

test('T4-E: a compass changed elsewhere (the dialog, an undo, a reopened home) shows on the button and in the fields; a zone the list lacks is added to it', () => {
  const { home, place, latitude, longitude, zone } = placedBarOf();
  const compass = home.getCompass();
  compass.setLatitude(-33.8688 * Math.PI / 180);
  assert.equal(place.textContent, '33.87° S 3.70° W');
  assert.equal(latitude.value, 'S 33.869');
  compass.setLongitude(151.2093 * Math.PI / 180);
  assert.equal(longitude.value, 'E 151.209');
  const before = zone.children.length;
  compass.setTimeZone('GMT');
  assert.equal(zone.children.length, before + 1);
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['GMT']);
  assert.deepEqual(zone.children.map((o) => o.value), Array.from(LocationModel.timeZoneIds('GMT')));
  compass.setTimeZone('Australia/Sydney');
  assert.equal(zone.children.length, before + 1, 'kept: the list offers it');
  assert.deepEqual(zone.children.filter((o) => o.selected).map((o) => o.value), ['Australia/Sydney']);
});

test('fix round 1 (review of Task 4): a key typed in the bar (the location fields, the zone, the sliders, the radios, the buttons) stays in the bar: it never reaches the editor\'s shortcuts on the document (Delete, Backspace, control Z, the arrows); an Escape the bar does not use is left to the page', () => {
  const { element, button, menu, pin, panel, latitude, longitude, zone, time, date, radios } = placedBarOf();
  /** A keydown at the bar's element from `target`, as it bubbles there; whether it went on to the document. */
  const goesOn = (target, key, fields = {}) => !fire(element, 'keydown', { target, key, ...fields }).stopped;
  fire(pin, 'click');
  for (const [target, key, fields] of [[latitude, 'Delete'], [latitude, 'Backspace'], [longitude, 'z', { ctrlKey: true }], [longitude, 'v', { metaKey: true }],
    [zone, 'ArrowDown'], [time, 'ArrowLeft'], [time, 'Delete'], [date, 'Home'], [radios[0], 'ArrowRight'], [button, 'Delete'], [pin, 'Backspace']]) {
    assert.equal(goesOn(target, key, fields), false, `${key} from ${target.className || target.type}`);
  }
  assert.equal(panel.hidden, false, 'other keys keep the panel open');
  // the Escape that closes a popup is the bar's; with both popups closed it goes on to the page
  assert.equal(goesOn(latitude, 'Escape'), false);
  assert.equal(panel.hidden, true);
  assert.equal(menu.hidden, true);
  assert.equal(goesOn(time, 'Escape'), true);
});

test('the four statics of the interface are LightingBarModel\'s', () => {
  const t = at('2026-06-21T14:30');
  assert.equal(LightingBar.minutesOf(t), 870);
  assert.equal(LightingBar.dayOf(t), 172);
  assert.equal(LightingBar.withMinutes(t, 0), at('2026-06-21T00:00'));
  assert.equal(LightingBar.withDay(t, 366), at('2026-12-31T14:30'));
});

// ----- the vegetation group (the vegetation plan, Task 2; design section 2)

const PROPERTY = page.VegetationLayout.PROPERTY;
const chosen = (radios) => radios.filter((r) => r.checked).map((r) => r.value);

test('vegetation S2: the group lists None, Sparse, Normal and Dense and a New layout button, in the page language, the home\'s density checked (None for a home with no setting, the button then disabled)', () => {
  const none = barOf();
  assert.deepEqual(none.vegetation.radios.map((r) => r.value), ['off', 'sparse', 'normal', 'dense']);
  assert.deepEqual(chosen(none.vegetation.radios), ['off']);
  assert.equal(none.vegetation.newLayout.tagName, 'BUTTON');
  assert.equal(none.vegetation.newLayout.type, 'button');
  assert.equal(none.vegetation.newLayout.textContent, 'New layout');
  assert.equal(none.vegetation.newLayout.disabled, true);
  for (const [language, legend, labels, button] of [['es', 'Vegetación', ['Ninguna', 'Escasa', 'Normal', 'Densa'], 'Otra disposición'], ['fr', 'Végétation', ['Aucune', 'Clairsemée', 'Normale', 'Dense'], 'Autre disposition']]) {
    const bar = barOf({ language });
    assert.equal(bar.vegetation.fieldset.children[0].textContent, legend);
    assert.deepEqual(bar.vegetation.radios.map((r) => r.parentNode.children[1].textContent), labels);
    assert.equal(bar.vegetation.newLayout.textContent, button);
  }
  // a home that holds the setting before its bar is made
  frames.pending.clear();
  const home = new Home();
  home.setProperty(PROPERTY, 'dense 77');
  const document = fakeDocument();
  const bar = new LightingBar(home, new HomeLighting(home, keeping()), fakeElement(document, 'div'), 'en');
  const radios = all(bar.getElement()).filter((e) => e.type === 'radio' && e.name.endsWith('-vegetation'));
  assert.deepEqual(chosen(radios), ['dense']);
  assert.equal(one(bar.getElement(), 'lighting-bar-new-layout').disabled, false);
  bar.dispose();
});

test('vegetation S2: choosing Dense writes "dense <seed>" and marks the home modified; None writes "off <seed>" (the seed kept) and disables New layout; a home with no seed turned on gets one', () => {
  const { home, vegetation } = barOf();
  const radio = (value) => vegetation.radios.find((r) => r.value === value);
  assert.equal(home.getProperty(PROPERTY), null);
  home.setModified(false);
  radio('normal').checked = true;
  fire(radio('normal'), 'change');
  const first = /^normal ([1-9][0-9]*)$/.exec(home.getProperty(PROPERTY));
  assert.ok(first !== null && Number(first[1]) <= 2147483646, 'a seed made: ' + home.getProperty(PROPERTY));
  assert.equal(home.isModified(), true);
  assert.equal(vegetation.newLayout.disabled, false);
  home.setModified(false);
  radio('dense').checked = true;
  fire(radio('dense'), 'change');
  assert.equal(home.getProperty(PROPERTY), `dense ${first[1]}`, 'the seed kept');
  assert.equal(home.isModified(), true);
  radio('off').checked = true;
  fire(radio('off'), 'change');
  assert.equal(home.getProperty(PROPERTY), `off ${first[1]}`);
  assert.equal(vegetation.newLayout.disabled, true);
  radio('sparse').checked = true;
  fire(radio('sparse'), 'change');
  assert.equal(home.getProperty(PROPERTY), `sparse ${first[1]}`);
  // None on a home with no seed leaves no setting at all
  const bare = barOf();
  const none = bare.vegetation.radios.find((r) => r.value === 'off');
  fire(none, 'change');
  assert.equal(bare.home.getProperty(PROPERTY), null);
});

test('vegetation S2: New layout gives the home a new seed with the density kept, and marks it modified; the lighting settings are not touched', () => {
  const { home, vegetation, storage } = barOf();
  home.setProperty(PROPERTY, 'dense 123');
  home.setModified(false);
  fire(vegetation.newLayout, 'click');
  const written = /^dense ([1-9][0-9]*)$/.exec(home.getProperty(PROPERTY));
  assert.ok(written !== null && written[1] !== '123', 'a new seed: ' + home.getProperty(PROPERTY));
  assert.equal(home.isModified(), true);
  assert.equal(storage.map.size, 0, 'nothing written to the lighting\'s storage');
  const asked = home.getProperty(PROPERTY);
  fire(vegetation.newLayout, 'click');
  assert.notEqual(home.getProperty(PROPERTY), asked);
});

test('vegetation S2: a change of the property from elsewhere (a reopened home) checks the right radio and the button; dispose removes the property listener', () => {
  const { home, vegetation, bar } = barOf();
  home.setProperty(PROPERTY, 'sparse 9');
  assert.deepEqual(chosen(vegetation.radios), ['sparse']);
  assert.equal(vegetation.newLayout.disabled, false);
  home.setProperty(PROPERTY, 'off 9');
  assert.deepEqual(chosen(vegetation.radios), ['off']);
  assert.equal(vegetation.newLayout.disabled, true);
  home.setProperty(PROPERTY, 'garbage');
  assert.deepEqual(chosen(vegetation.radios), ['off'], 'a bad value reads as off');
  bar.dispose();
  home.setProperty(PROPERTY, 'dense 9');
  assert.deepEqual(chosen(vegetation.radios), ['off'], 'left as it was');
});

test('ruling GW-1: the "Trees and bushes" box shows the home\'s woody state, is disabled at None, writes the setting with the density and seed kept, and follows a reopened home', () => {
  const { home, vegetation } = barOf();
  const woody = vegetation.woody;
  assert.ok(woody !== undefined && woody.tagName === 'INPUT' && woody.type === 'checkbox');
  assert.equal(woody.parentNode.children[1].textContent, 'Trees and bushes');
  assert.equal(woody.checked, false);
  assert.equal(woody.disabled, true, 'None: disabled');
  home.setProperty(PROPERTY, 'dense 123');
  assert.equal(woody.disabled, false);
  assert.equal(woody.checked, false, 'a home of before the option: grass and flowers only');
  home.setModified(false);
  woody.checked = true;
  fire(woody, 'change');
  assert.equal(home.getProperty(PROPERTY), 'dense 123 woody');
  assert.equal(home.isModified(), true);
  // a density change keeps the box, New layout keeps it and changes the seed
  fire(vegetation.radios.find((r) => r.value === 'sparse'), 'change');
  assert.equal(home.getProperty(PROPERTY), 'sparse 123 woody');
  fire(vegetation.newLayout, 'click');
  assert.match(home.getProperty(PROPERTY), /^sparse [1-9][0-9]* woody$/);
  assert.notEqual(home.getProperty(PROPERTY), 'sparse 123 woody');
  woody.checked = false;
  fire(woody, 'change');
  assert.match(home.getProperty(PROPERTY), /^sparse [1-9][0-9]*$/);
  // a reopened home
  home.setProperty(PROPERTY, 'normal 9 woody');
  assert.equal(woody.checked, true);
  home.setProperty(PROPERTY, 'off 9 woody');
  assert.equal(woody.disabled, true);
});

// Sun readout, solar noon buttons, location warning, zone hint and the shadow lines switch (the shadow lines brief, part B)
const NOAA = await import('../support/noaa-sun.mjs');
const panelOf = (kit) => ({
  readout: one(kit.panel, 'lighting-bar-sun-readout'), warning: one(kit.panel, 'lighting-bar-warning'), hint: one(kit.panel, 'lighting-bar-hint'),
  noons: Object.fromEntries(['summer', 'equinox', 'winter'].map((k) => [k, one(kit.panel, 'lighting-bar-noon-' + k)])), lines: one(kit.panel, 'lighting-bar-lines'),
});

test('part B: the sun readout, "Sun 63.8° · az 180.2°", is the apparent elevation and the azimuth of the camera\'s time, within 0.05 degrees of NOAA, and follows the time and the place', () => {
  const kit = placedBarOf();
  const { readout } = panelOf(kit);
  const read = () => { const m = /^Sun (-?[\d.]+)° · az ([\d.]+)°$/.exec(readout.textContent); assert.ok(m, readout.textContent); return [Number(m[1]), Number(m[2])]; };
  const [elevation, azimuth] = read();
  const noaa = NOAA.noaaSun(at('2026-06-21T12:30'), 40.4168, -3.7038);
  assert.ok(Math.abs(elevation - noaa.elevation) < 0.05, `elevation ${elevation} against NOAA ${noaa.elevation}`);
  assert.ok(Math.abs(azimuth - noaa.azimuth) < 0.05, `azimuth ${azimuth} against NOAA ${noaa.azimuth}`);
  kit.home.getTopCamera().setTime(at('2026-12-21T11:00'));
  const winter = NOAA.noaaSun(at('2026-12-21T10:00'), 40.4168, -3.7038);
  assert.ok(Math.abs(read()[0] - winter.elevation) < 0.06, 'the readout follows the time (refraction is 0.04 degree at 20 degrees)');
  kit.home.getCompass().setLatitude(-33.8688 * Math.PI / 180);
  const south = NOAA.noaaSun(at('2026-12-21T10:00'), -33.8688, -3.7038);
  assert.ok(Math.abs(read()[0] - south.elevation) < 0.06, 'and the place');
  assert.match(panelOf(barOf({ language: 'fr' })).readout.textContent, /^Soleil /);
});

test('part B: the three buttons set the date and the time to the solar noon, the summer one in December south of the equator, in the home\'s zone', () => {
  const kit = placedBarOf();
  const { noons } = panelOf(kit);
  // Madrid: NOAA's solar noons (within 30 s: a search on the compass's own sun)
  const expectations = { summer: [2026, 5, 21], equinox: [2026, 2, 20], winter: [2026, 11, 21] };
  for (const [kind, [year, month, day]] of Object.entries(expectations)) {
    kit.home.setModified(false);
    fire(noons[kind], 'click');
    const camera = kit.home.getTopCamera().getTime();
    assert.equal(kit.home.getObserverCamera().getTime(), camera, 'both cameras');
    assert.equal(kit.home.isModified(), true);
    const wall = new Date(camera);
    assert.deepEqual([wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate()], [year, month, day], kind);
    const utc = NOAA.noaaSolarNoon(year, month, day, -3.7038);
    const offset = page.TimeZone.getTimeZone('Europe/Madrid').getOffset(utc);
    assert.ok(Math.abs(camera - (utc + offset)) <= 30000, `${kind}: ${new Date(camera).toISOString()} against NOAA ${new Date(utc + offset).toISOString()}`);
  }
  kit.home.getCompass().setLatitude(-33.8688 * Math.PI / 180);
  fire(noons.summer, 'click');
  assert.equal(new Date(kit.home.getTopCamera().getTime()).getUTCMonth(), 11, 'summer is December in the south');
  fire(noons.winter, 'click');
  assert.equal(new Date(kit.home.getTopCamera().getTime()).getUTCMonth(), 5);
});

test('part B: "Location not set" shows only while the latitude and the longitude are both 0; the zone hint is round(longitude / 15) and is never applied', () => {
  const kit = placedBarOf();
  const { warning, hint } = panelOf(kit);
  assert.equal(warning.hidden, true);
  assert.equal(warning.textContent, 'Location not set');
  assert.equal(hint.hidden, false);
  assert.equal(hint.textContent, 'Suggested: UTC', 'Madrid, longitude -3.7: round(-0.25) is 0');
  const compass = kit.home.getCompass();
  compass.setLongitude(15.5 * Math.PI / 180);
  assert.equal(hint.textContent, 'Suggested: UTC+1 (Etc/GMT-1)');
  compass.setLongitude(-70.67 * Math.PI / 180);
  assert.equal(hint.textContent, 'Suggested: UTC-5 (Etc/GMT+5)');
  assert.equal(compass.getTimeZone(), 'Europe/Madrid', 'never applied by itself');
  compass.setLatitude(0);
  compass.setLongitude(0);
  assert.equal(warning.hidden, false, 'both 0: not set');
  assert.equal(hint.hidden, true);
  compass.setLatitude(10 * Math.PI / 180);
  assert.equal(warning.hidden, true, 'a latitude alone is a place');
  compass.setLatitude(0);
  compass.setLongitude(1 * Math.PI / 180);
  assert.equal(warning.hidden, true, 'a longitude alone is a place');
  // the raw list's Etc/GMT-1 is UTC+1 (POSIX sign): shown with its real offset, its id kept as the value
  const option = kit.zone.children.find((o) => o.value === 'Etc/GMT-1');
  assert.equal(option.textContent, 'Etc/GMT-1 (UTC+1)');
  assert.equal(kit.zone.children.find((o) => o.value === 'Etc/GMT+5').textContent, 'Etc/GMT+5 (UTC-5)');
});

test('shadow lines: the box in the location panel switches the home\'s setting; the lighting builds the lines while it is on and frees them when it is off, whoever changes it', () => {
  const kit = placedBarOf();
  const { lines } = panelOf(kit);
  assert.equal(lines.type, 'checkbox');
  assert.equal(lines.checked, false);
  assert.equal(kit.lighting.getShadowLines(), null, 'off: nothing built');
  assert.equal(kit.home.getProperty(page.ShadowLinesModel.PROPERTY), null);
  lines.checked = true;
  fire(lines, 'change');
  assert.equal(kit.home.getProperty(page.ShadowLinesModel.PROPERTY), 'on');
  assert.equal(kit.home.isModified(), true);
  assert.notEqual(kit.lighting.getShadowLines(), null);
  lines.checked = false;
  fire(lines, 'change');
  assert.equal(kit.home.getProperty(page.ShadowLinesModel.PROPERTY), null);
  assert.equal(kit.lighting.getShadowLines(), null);
  // a reopened home, or an undo elsewhere
  kit.home.setProperty(page.ShadowLinesModel.PROPERTY, 'on');
  assert.equal(lines.checked, true);
  kit.home.setProperty(page.ShadowLinesModel.PROPERTY, null);
  assert.equal(lines.checked, false);
  assert.equal(one(kit.panel, 'lighting-bar-lines-row').children[1].textContent, 'Shadow lines (beta)');
  assert.equal(one(panelOf(barOf({ language: 'de' })).lines.parentNode, 'lighting-bar-option-text').textContent, 'Schattenlinien (Beta)');
});

test('shadow lines: the selected window\'s season details and the note show under the bar, only while the lines are on, one item is selected, and no popup is open; the selection moves them', () => {
  const kit = placedBarOf();
  const detail = byClass(kit.element, 'lighting-bar-shadow-detail')[0];
  const made = () => new page.HomeDoorOrWindow(new page.CatalogDoorOrWindow('Window', null, null, 100, 20, 120, 0, true, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false));
  const window = made();
  const other = made();
  kit.home.addPieceOfFurniture(window);
  kit.home.addPieceOfFurniture(other);
  const results = [{ piece: window, frame: {}, notes: ['faces 180.0° · outside: back of the piece'], seasons: [{ detail: 'Summer 13:37 · sun 63.8°' }, { detail: 'Winter 12:33 · sun 17.0°' }] }];
  const shadow = { getResults: () => results };
  let lines = null;
  kit.lighting.getShadowLines = () => lines;
  kit.home.setSelectedItems([window]);
  assert.equal(detail.hidden, true, 'the lines are off');
  lines = shadow;
  kit.home.setSelectedItems([other]);
  assert.equal(detail.hidden, true, 'a window the lines do not know');
  kit.home.setSelectedItems([window]);
  assert.equal(detail.hidden, false);
  const text = () => detail.children.map((row) => row.textContent);
  assert.equal(text().length, 5);
  assert.equal(text()[0], 'faces 180.0° · outside: back of the piece');
  assert.equal(text()[1], 'Summer 13:37 · sun 63.8°');
  assert.equal(text()[2], 'Winter 12:33 · sun 17.0°');
  assert.match(byClass(detail, 'lighting-bar-shadow-outside-label')[0].textContent, /^Outside is /);
  assert.match(text()[4], /window piece itself/i);
  assert.match(text()[4], /Plants and cut-out/);
  // the group that holds the window shows the window's detail too
  // the choice of the outside: a select with auto, front and back, in the detail; a change is the home's property
  const select = byClass(detail, 'lighting-bar-shadow-outside-select')[0];
  assert.equal(select.value, 'auto');
  assert.equal(select.children.map((option) => option.value).join(), 'auto,front,back');
  select.value = 'back';
  fire(select, 'change');
  assert.equal(page.ShadowLinesModel.outsideOf(kit.home, window.getId()), 'back');
  kit.home.setSelectedItems([other]);
  kit.home.setSelectedItems([window]);
  const again = byClass(detail, 'lighting-bar-shadow-outside-select')[0];
  assert.equal(again.value, 'back', 'the detail shows the choice');
  // the focus stays on the select that has it when the detail is built again (the lines were computed again)
  kit.document.activeElement = again;
  results[0].seasons = [{ detail: 'Summer 13:37 · sun 63.8° · again' }, results[0].seasons[1]];
  kit.bar.linesChanged();
  const rebuilt = byClass(detail, 'lighting-bar-shadow-outside-select')[0];
  assert.notEqual(rebuilt, again);
  assert.equal(rebuilt.focused, 1, 'the focus is on the new select');
  results[0].seasons = [{ detail: 'Summer 13:37 · sun 63.8°' }, results[0].seasons[1]];
  kit.document.activeElement = null;
  kit.bar.linesChanged();
  assert.equal(byClass(detail, 'lighting-bar-shadow-outside-select')[0].focused, 0, 'a select without the focus is not given it');
  const last = byClass(detail, 'lighting-bar-shadow-outside-select')[0];
  last.value = 'auto';
  fire(last, 'change');
  assert.equal(page.ShadowLinesModel.outsideOf(kit.home, window.getId()), null);
  // the group that holds windows lists each: a title, its lines and its choice
  results.push({ piece: other, frame: {}, notes: ['faces 0.0° · outside: front of the piece'], seasons: [{ detail: 'Summer 13:37 · other' }, { detail: 'Winter 12:33 · other' }] });
  const group = new page.HomeFurnitureGroup([window, other], 'Group');
  kit.home.setSelectedItems([group]);
  assert.equal(detail.hidden, false, 'a selected group');
  const titles = byClass(detail, 'lighting-bar-shadow-title').map((row) => row.textContent);
  assert.equal(titles.length, 2);
  assert.ok(text().includes('Summer 13:37 · sun 63.8°') && text().includes('Summer 13:37 · other'), 'both windows are listed');
  assert.equal(byClass(detail, 'lighting-bar-shadow-outside-select').length, 2);
  results.pop();
  kit.home.setSelectedItems([window]);
  // the same text again writes nothing
  const first = detail.children[0];
  kit.home.setSelectedItems([window]);
  kit.home.setSelectedItems([window, other]);
  assert.equal(detail.hidden, true, 'two items');
  kit.home.setSelectedItems([window]);
  assert.notEqual(detail.children[0], first, 'built again after it was cleared');
  // a popup open hides it; closing shows it again
  fire(kit.button, 'click');
  assert.equal(detail.hidden, true);
  fire(kit.button, 'click');
  assert.equal(detail.hidden, false);
  fire(kit.pin, 'click');
  assert.equal(detail.hidden, true);
});
