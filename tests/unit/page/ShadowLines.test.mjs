// ShadowLines (sh3djs/src/three/ShadowLines.ts: the shadow lines of the windows (beta), the design docs/superpowers/specs/2026-12-23-shadow-lines-design.md), on real
// Three.js meshes (hand-made boxes) and a home with a real compass, and a host of its own: the lighting's seams (entries, frame, clock, timers, labels) are injected.
// Every expected height is the owner's formula worked by hand: the shadow of an overhang of depth L (cm from the glass plane) whose underside is at U ends at
// U - L tan(omega) on the glass, omega the profile angle tan(omega) = tan(elevation) / cos(gamma); the summer noon of Luxembourg (49.6 N) is 63.84 degrees high,
// the winter one 17.0. The browser's side (the real wall hole, the real glass, the rendered shadow) is tests/e2e/shadow-lines.spec.ts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../support/core.mjs';

const page = loadCore({ three: true });
const { Three, Home, Wall, Room, Level, HomeDoorOrWindow, HomePieceOfFurniture, HomeFurnitureGroup, CatalogDoorOrWindow, CatalogPieceOfFurniture, ShadowLines, ShadowLinesModel } = page;
const RADIANS = Math.PI / 180;

/** A box geometry from (x0, y0, z0) to (x1, y1, z1) in world units: 8 corners and the 12 triangles of its faces. */
function boxGeometry([x0, y0, z0], [x1, y1, z1]) {
  const geometry = new Three.BufferGeometry();
  const corners = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  geometry.setAttribute('position', new Three.BufferAttribute(new Float32Array(corners.flat()), 3));
  geometry.setIndex([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 6, 2, 3, 7, 6, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5]);
  return geometry;
}
/** A mesh of the box, of `material`, casting a shadow or not, in the scene (`parent`) so that its matrices are the world's. */
function boxMesh(min, max, { cast = true, transparent = false, side = Three.DoubleSide } = {}) {
  const material = new Three.MeshBasicMaterial({ side, transparent });
  const mesh = new Three.Mesh(boxGeometry(min, max), material);
  mesh.castShadow = cast;
  return mesh;
}
/** A window piece at (x, y) at `angle`, in `home` (and on `level`). */
function windowAt(home, x, y, angle, level = null) {
  const piece = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 100, 20, 120, 0, true, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false));
  piece.setX(x);
  piece.setY(y);
  piece.setAngle(angle);
  home.addPieceOfFurniture(piece);
  // adding a piece gives it the selected level: the level asked for is set after
  piece.setLevel(level);
  return piece;
}
/** A home in Luxembourg (49.6 N 6.13 E) at 12:00 of 21 June 2026. */
function homeInLuxembourg(latitude = 49.6) {
  const home = new Home();
  const compass = home.getCompass();
  compass.setLatitude(Math.fround(latitude * RADIANS));
  compass.setLongitude(Math.fround(6.13 * RADIANS));
  compass.setTimeZone('Europe/Luxembourg');
  home.getTopCamera().setTime(Date.UTC(2026, 5, 21, 12));
  home.getObserverCamera().setTime(Date.UTC(2026, 5, 21, 12));
  return home;
}
/** The host: its entries, a clock, timers that wait to be fired, labels that are plain textures (or none), a count of the frames asked. */
function hostOf(entries, { labels = true } = {}) {
  const host = {
    list: entries, frames: 0, clock: 0, timers: [], cancelled: [], labelled: [],
    entries() { return host.list; },
    changed() { host.frames++; },
    now() { host.clock += 7; return host.clock; },
    schedule(callback, delay) { host.timers.push({ callback, delay }); return host.timers.length; },
    cancel(handle) { host.cancelled.push(handle); },
    label(text, color) { host.labelled.push([text, color]); return labels ? { texture: new Three.Texture(), aspect: 4 } : null; },
  };
  return host;
}
/** The standard case: a glass 100 wide (x -50 to 50), y 100 to 200, at world z -4 to -3 of a window turned PI (outside to the south), an overhang 98 cm deep beyond the glass, its underside at 210. */
function formula({ angle = Math.PI, overhang = true, labels = true } = {}) {
  const home = homeInLuxembourg();
  const piece = windowAt(home, 0, 0, angle);
  const scene = new Three.Scene();
  const glass = boxMesh([-50, 100, -4], [50, 200, -3], { cast: false, transparent: true });
  const entries = [{ mesh: glass, item: piece }];
  scene.add(glass);
  if (overhang) {
    const roof = boxMesh([-300, 210, -3], [300, 220, 95]);
    scene.add(roof);
    entries.push({ mesh: roof, item: null });
  }
  const host = hostOf(entries, { labels });
  const lines = new ShadowLines(home, host, 'en');
  lines.attach(scene);
  return { home, piece, scene, glass, host, lines, entries };
}
const names = (group) => Array.from(group.children, (o) => o.name);
const compassDegrees = (radians) => ((radians / RADIANS) % 360 + 360) % 360;
const near = (actual, expected, epsilon, message) => assert.ok(Math.abs(actual - expected) <= epsilon, `${message}: ${actual} against ${expected}`);

test('the owner\'s formula: an overhang 98 cm deep over a south window at 49.6 N: the summer line is under the sill (100 % shaded), the winter one 98 tan(17.0) = 30 cm under the underside', () => {
  const { lines, host, home } = formula();
  lines.compute();
  const results = lines.getResults();
  assert.equal(results.length, 1);
  const [summer, winter] = results[0].seasons;
  assert.equal(summer.season + winter.season, 'summerwinter');
  near(compassDegrees(results[0].normalAzimuth), 180, 1e-4, 'a window turned PI looks south');
  // the frame: 100 wide, 100 high from 100, the outer face at the glass's south face
  const frame = results[0].frame;
  assert.equal(frame.side, -1);
  for (const [got, want] of [[frame.width, 100], [frame.height, 100], [frame.bottom, 100]]) near(got, want, 1e-4, 'frame');
  near(frame.depth, 3, 1e-5, 'depth');
  // summer: the sun 63.84 degrees high: the underside's shadow edge is at 210 - 98 tan(63.84) = 9.7, under the sill: the whole glass is shaded
  near(summer.share, 1, 1e-12, 'all shaded');
  assert.equal(summer.label, 'Summer 100 % shaded ?');
  assert.ok(summer.columns.every((c) => c.height === 0 && c.shaded === 100));
  near(summer.profile / RADIANS, 63.84, 0.02, 'summer profile angle');
  // winter: 17.02 degrees: the edge at 210 - 98 tan(17.02) = 180.0, that is 80 up the glass: 20 cm of 100 shaded
  const edge = 210 - 98 * Math.tan(winter.profile);
  near(edge, 180, 0.2, 'the formula');
  assert.ok(winter.columns.length >= 9, `${winter.columns.length} columns`);
  for (const column of winter.columns) near(column.height + 100, edge, 0.6, 'the winter line (the bisection leaves 0.5 cm)');
  near(winter.share, 0.2, 0.006, 'the winter share');
  assert.equal(winter.label, 'Winter 20 % shaded ?');
  assert.match(winter.detail, /^Winter 12:3\d · sun 17\.0° · az 18[01]\.\d° · profile 17\.0° · 20 % shaded$/);
  assert.match(summer.detail, /^Summer 13:3\d · sun 63\.8° · az 18[01]\.\d° · profile 63\.8° · 100 % shaded$/);
  // columns: the first and the last sit 1 cm in from the ends, evenly
  near(winter.columns[0].x, 1, 1e-4, 'first column');
  near(winter.columns[winter.columns.length - 1].x, 99, 1e-3, 'last column');
  // drawn: an outline and a coloured ribbon per season, a label each; the host was asked for a frame once
  assert.deepEqual(names(lines.group), ['shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-label', 'shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-label']);
  assert.deepEqual(host.labelled.map((l) => l[0]), ['Summer 100 % shaded ?', 'Winter 20 % shaded ?']);
  assert.deepEqual(host.labelled.map((l) => l[1]), [ShadowLinesModel.SUMMER_COLOR, ShadowLinesModel.WINTER_COLOR]);
  assert.equal(host.frames, 1);
  assert.ok(lines.getComputeMillis() > 0);
  assert.equal(lines.isPending(), false);
  // the ribbon is 2 mm in front of the glass (to the south), at the line's height
  const ribbon = lines.group.children[1].geometry.getAttribute('position');
  near(ribbon.getZ(0), -3 + 0.2, 1e-4, 'in front of the outer face');
  near((ribbon.getY(0) + ribbon.getY(1)) / 2, 100, 1e-4, 'the summer ribbon sits on the sill');
  assert.ok(home.getFurniture().length === 1);
});

test('a window of several glass meshes (two panes) is one glass: the extent of them all', () => {
  const { lines, scene, entries } = formula({ overhang: false });
  const second = boxMesh([50, 100, -4], [150, 200, -3], { cast: false, transparent: true });
  scene.add(second);
  entries.push({ mesh: second, item: entries[0].item });
  lines.compute();
  const frame = lines.getResults()[0].frame;
  near(frame.width, 200, 1e-4, 'two panes of 100');
  near(frame.left, -150, 1e-3, 'the window is turned PI: its left is the world\'s +x end, the second pane');
});

test('the window piece itself does not block, glass never blocks; a piece without an overhang has no shade at all', () => {
  const { lines } = formula({ overhang: false });
  lines.compute();
  const [summer, winter] = lines.getResults()[0].seasons;
  assert.equal(summer.share, 0);
  assert.equal(winter.share, 0);
  assert.ok(summer.columns.every((c) => c.height === 100 && c.shaded === 0), 'the line is at the head');
  assert.equal(winter.label, 'Winter 0 % shaded ?');
  // the window's own frame meshes cast (they are casters of the piece) and are ignored
  const own = formula({ overhang: false });
  const frame = boxMesh([-60, 190, -4], [60, 230, 20]);
  own.entries.push({ mesh: frame, item: own.piece });
  own.scene.add(frame);
  own.lines.compute();
  assert.equal(own.lines.getResults()[0].seasons[0].share, 0, 'the piece\'s own meshes are not blockers');
});

test('a wall turned 30 degrees off south: the profile angle is tan(omega) = tan(elevation) / cos(30), and the winter line follows it (L tan(omega) under the underside)', () => {
  const angle = Math.PI + 30 * RADIANS;
  const home = homeInLuxembourg();
  const piece = windowAt(home, 0, 0, angle);
  // the pieces are modelled in the window's own frame (x along its width, z along its front) and the group turns them with it
  const turned = new Three.Group();
  turned.rotation.y = -angle;
  const glass = boxMesh([-50, 100, 3], [50, 200, 4], { cast: false, transparent: true });
  const roof = boxMesh([-300, 210, -95], [300, 220, 3]);
  turned.add(glass, roof);
  const scene = new Three.Scene();
  scene.add(turned);
  const lines = new ShadowLines(home, hostOf([{ mesh: glass, item: piece }, { mesh: roof, item: null }]), 'en');
  lines.attach(scene);
  lines.compute();
  const [summer, winter] = lines.getResults()[0].seasons;
  near(compassDegrees(lines.getResults()[0].normalAzimuth), 210, 1e-3, 'the wall looks south-west');
  near(Math.abs(winter.gamma) / RADIANS, 30, 0.01, 'gamma');
  const omega = Math.atan(Math.tan(winter.instant.sun.elevation) / Math.cos(30 * RADIANS));
  near(winter.profile, omega, 1e-4, 'tan(omega) = tan(elevation) / cos(gamma)');
  const edge = 210 - 98 * Math.tan(omega);
  near(edge, 210 - 98 * 0.3061 / 0.8660, 0.3, 'by hand: 98 x 0.3061 / 0.866');
  for (const column of winter.columns) near(column.height + 100, edge, 0.6, 'the winter line');
  near(summer.share, 1, 1e-12, 'summer: 98 tan(69.2) is beyond the glass');
  // the profile angle is steeper than the elevation off the perpendicular, so the line is higher than it would be facing the sun
  assert.ok(winter.profile > winter.instant.sun.elevation);
});

test('no direct sun: a window whose wall looks away from the sun reads "no direct sun" and draws no line; |gamma| of 90 degrees or more', () => {
  const { lines, host } = formula({ angle: 0, overhang: false });
  lines.compute();
  const [summer, winter] = lines.getResults()[0].seasons;
  assert.equal(summer.profile, null);
  assert.equal(summer.share, null);
  assert.equal(summer.columns.length, 0);
  assert.equal(summer.label, 'Summer: no direct sun ?');
  assert.match(summer.detail, / · no direct sun$/);
  assert.equal(winter.label, 'Winter: no direct sun ?');
  near(Math.abs(summer.gamma) / RADIANS, 180, 0.1, 'gamma');
  // a label each, no ribbon
  assert.deepEqual(names(lines.group), ['shadow-lines-label', 'shadow-lines-label']);
  assert.equal(host.labelled.length, 2);
});

test('labels need the page\'s canvas: a host that gives none draws the ribbons without them', () => {
  const { lines } = formula({ labels: false });
  lines.compute();
  assert.deepEqual(names(lines.group), ['shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-ribbon']);
});

test('the lines are computed in a timer after a frame that follows a change, once, never per frame; place and year changes invalidate, the other times do not', () => {
  const { lines, host, home } = formula();
  assert.equal(lines.isPending(), true, 'attached: waits');
  lines.frameDone();
  assert.equal(host.timers.length, 1);
  assert.equal(host.timers[0].delay, ShadowLines.DELAY);
  lines.frameDone();
  assert.equal(host.timers.length, 1, 'one timer at a time');
  host.timers[0].callback();
  assert.equal(lines.isPending(), false);
  assert.equal(lines.getResults().length, 1);
  assert.equal(host.frames, 1);
  lines.frameDone();
  assert.equal(host.timers.length, 1, 'nothing changed: no timer');
  lines.compute();
  assert.equal(host.frames, 1, 'nothing pending: nothing computed');
  // another time of the same year (the sliders) moves nothing; another year, or the place, does
  home.getTopCamera().setTime(Date.UTC(2026, 11, 21, 9));
  assert.equal(lines.isPending(), false);
  home.getTopCamera().setTime(Date.UTC(2027, 0, 5, 9));
  assert.equal(lines.isPending(), true, 'a new year');
  lines.compute();
  home.getCompass().setLatitude(Math.fround(10 * RADIANS));
  assert.equal(lines.isPending(), true, 'the latitude');
  lines.compute();
  for (const change of [(c) => c.setLongitude(Math.fround(20 * RADIANS)), (c) => c.setTimeZone('Europe/Madrid'), (c) => c.setNorthDirection(Math.fround(0.5))]) {
    lines.compute();
    change(home.getCompass());
    assert.equal(lines.isPending(), true);
  }
  lines.invalidate();
  assert.equal(lines.isPending(), true);
  // the home's camera replaced (the observer): the year is read again
  home.setCamera(home.getObserverCamera());
  lines.compute();
  assert.equal(lines.isPending(), false);
  home.getObserverCamera().setTime(Date.UTC(2030, 5, 1, 9));
  assert.equal(lines.isPending(), true);
});

test('dispose: the timer is cancelled, the listeners go, the group leaves the scene and its geometries and materials are freed; a late compute does nothing', () => {
  const { lines, host, home, scene } = formula();
  lines.compute();
  assert.ok(scene.children.includes(lines.group));
  const freed = [];
  const geometry = lines.group.children[0].geometry;
  geometry.addEventListener('dispose', () => freed.push('geometry'));
  lines.invalidate();
  lines.frameDone();
  assert.equal(host.timers.length, 1);
  lines.dispose();
  assert.deepEqual(host.cancelled, [1]);
  assert.equal(scene.children.includes(lines.group), false);
  assert.equal(lines.group.children.length, 0);
  assert.deepEqual(freed, ['geometry']);
  lines.dispose();
  assert.deepEqual(host.cancelled, [1], 'twice: nothing more');
  host.timers[0].callback();
  lines.compute();
  assert.equal(lines.getResults().length, 0);
  home.getCompass().setLatitude(Math.fround(10 * RADIANS));
  lines.frameDone();
  assert.equal(host.timers.length, 1, 'no timer after dispose');
  // a lines never attached (or taken out of its scene) computes nothing and draws no frame timer
  const lone = new ShadowLines(homeInLuxembourg(), hostOf([]), 'en');
  lone.frameDone();
  lone.compute();
  assert.equal(lone.getResults().length, 0);
  lone.dispose();
});

test('the windows that count: visible, on a viewable and visible level, the groups\' too; a hidden level\'s window shows no lines; a mesh with no vertex none', () => {
  const home = homeInLuxembourg();
  const scene = new Three.Scene();
  const entries = [];
  const add = (piece, hidden = false) => {
    const glass = boxMesh([-50, 100, -4], [50, 200, -3], { cast: false, transparent: true });
    scene.add(glass);
    entries.push({ mesh: glass, item: piece });
    return glass;
  };
  const shown = windowAt(home, 0, 0, Math.PI);
  add(shown);
  const hidden = windowAt(home, 300, 0, Math.PI);
  hidden.setVisible(false);
  add(hidden);
  const level = new Level('Upstairs', 250, 12, 250);
  home.addLevel(level);
  const high = windowAt(home, 600, 0, Math.PI, level);
  add(high);
  level.setViewable(false);
  const level2 = new Level('Garage', 0, 12, 250);
  home.addLevel(level2);
  const onLevel = windowAt(home, 900, 0, Math.PI, level2);
  add(onLevel);
  // a window in a group
  const inGroup = new HomeDoorOrWindow(new CatalogDoorOrWindow('Window', null, null, 100, 20, 120, 0, true, 1, 0, pageArray(page, []), null, null, 0, null, null, 0, 0, 1, false));
  inGroup.setX(1200);
  inGroup.setY(0);
  inGroup.setAngle(Math.PI);
  const chair = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Chair', null, null, null, null, null, null, null, null, 40, 40, 80, 0, false, true, null, null, false, null, null, true, true, true, true, null, null, null, null));
  const group = new HomeFurnitureGroup([inGroup, chair], 'Group');
  home.addPieceOfFurniture(group);
  add(inGroup);
  // a window with an empty mesh, and one with no glass at all
  const empty = windowAt(home, 1500, 0, Math.PI);
  const emptyMesh = new Three.Mesh(new Three.BufferGeometry(), new Three.MeshBasicMaterial({ transparent: true }));
  emptyMesh.geometry.setAttribute('position', new Three.BufferAttribute(new Float32Array(0), 3));
  scene.add(emptyMesh);
  entries.push({ mesh: emptyMesh, item: empty });
  windowAt(home, 1800, 0, Math.PI);
  // an invisible glass (a hidden mesh) and an opaque mesh of a window are no glass; a chair's glass is none of a window's
  const opaque = boxMesh([-50, 100, -4], [50, 200, -3], { cast: false });
  const veiled = windowAt(home, 2100, 0, Math.PI);
  scene.add(opaque);
  entries.push({ mesh: opaque, item: veiled });
  const lines = new ShadowLines(home, hostOf(entries), 'en');
  lines.attach(scene);
  lines.compute();
  assert.deepEqual(Array.from(lines.getResults(), (r) => r.piece.getId()), [shown, onLevel, inGroup].map((q) => q.getId()));
});

test('the glass hidden behind a casting mesh of its own level is no blocker; a mesh that is not shown (a hidden parent) casts nothing', () => {
  const { lines, scene, entries, piece } = formula({ overhang: false });
  const hiddenRoof = boxMesh([-300, 210, -3], [300, 220, 95]);
  const parent = new Three.Group();
  parent.visible = false;
  parent.add(hiddenRoof);
  scene.add(parent);
  entries.push({ mesh: hiddenRoof, item: null });
  lines.compute();
  assert.equal(lines.getResults()[0].seasons[1].share, 0);
  parent.visible = true;
  lines.invalidate();
  lines.compute();
  assert.ok(lines.getResults()[0].seasons[1].share > 0.19);
  assert.ok(piece != null);
});

test('the outward side: the side that leaves the rooms of the level; the back by default, and when both sides (or none) are in a room', () => {
  const room = (points) => new Room(points);
  const south = [[-400, 1], [400, 1], [400, 400], [-400, 400]];
  const north = [[-400, -400], [400, -400], [400, -1], [-400, -1]];
  const sideWith = (rooms) => {
    const { lines, home } = formula({ overhang: false });
    for (const r of rooms) home.addRoom(r);
    lines.compute();
    return lines.getResults()[0].frame.side;
  };
  assert.equal(sideWith([]), -1, 'no room: the back');
  // the window turned PI has its front to the north (plan y negative) and its back to the south: a room to the south holds the back, so the front is the outside
  assert.equal(sideWith([room(south)]), 1);
  assert.equal(sideWith([room(north)]), -1, 'the room is in front: the back is outside');
  assert.equal(sideWith([room(north), room(south)]), -1, 'a room on both sides: the default');
  const level = new Level('Other', 250, 12, 250);
  const { lines, home } = formula({ overhang: false });
  home.addLevel(level);
  const upstairs = room(south);
  home.addRoom(upstairs);
  upstairs.setLevel(level);
  lines.compute();
  assert.equal(lines.getResults()[0].frame.side, -1, 'a room of another level is not the window\'s');
  // the line is then on the front (the north side): the outer face is the front's, its depth the highest
  const front = formula({ overhang: false });
  front.home.addRoom(room(south));
  front.lines.compute();
  const frame = front.lines.getResults()[0].frame;
  near(frame.depth, 4, 1e-5, 'the front face is the one at the highest depth');
  near(frame.side, 1, 0, 'side');
});

test('openingOf: the glass is cut to the wall\'s hole (80 wide, 160 high in a wall in front of it); a blocked middle or no walls leave it as it is; a hole wider than the glass reaches its ends', () => {
  const { piece, home } = formula({ overhang: false });
  const wall = new Wall(0, 10, 100, 10, 17, 250);
  home.addWall(wall);
  const frameOf = (width = 100, height = 100) => ({ piece, right: [1, 0], front: [0, -1], left: -width / 2, width, depth: 3, bottom: 100, height, side: -1 });
  const wallBox = (min, max) => ({ entry: { mesh: boxMesh(min, max), item: wall }, box: new Three.Box3() });
  for (const caster of []) assert.ok(caster);
  // a wall of four boxes at z 3 to 20 round a hole x -40..40, y 120..180
  const scene = new Three.Scene();
  const casters = [wallBox([-300, 0, 3], [-40, 300, 20]), wallBox([40, 0, 3], [300, 300, 20]), wallBox([-40, 0, 3], [40, 120, 20]), wallBox([-40, 180, 3], [40, 300, 20])];
  for (const c of casters) { scene.add(c.entry.mesh); c.entry.mesh.updateMatrixWorld(true); }
  const cut = ShadowLines.openingOf(frameOf(), casters);
  near(cut.width, 80, 1.01, 'width (0.5 cm at each end)');
  near(cut.height, 60, 1.01, 'height');
  near(cut.left, -40, 0.51, 'left');
  near(cut.bottom, 120, 0.51, 'bottom');
  assert.equal([cut.depth, cut.side].join(), '3,-1');
  assert.equal(cut.piece, piece);
  // no wall of the window's level: unchanged; a caster that is not a wall: unchanged
  const frame = frameOf();
  const bare = ShadowLines.openingOf(frame, []);
  assert.equal([bare.left, bare.width, bare.bottom, bare.height].join(), [frame.left, frame.width, frame.bottom, frame.height].join(), 'no walls: the whole glass');
  assert.equal(ShadowLines.openingOf(frame, [{ entry: { mesh: casters[0].entry.mesh, item: null }, box: casters[0].box }]).width, 100);
  // the middle blocked (a window not set in a wall): as it is
  const full = [wallBox([-300, 0, 3], [300, 300, 20])];
  scene.add(full[0].entry.mesh);
  full[0].entry.mesh.updateMatrixWorld(true);
  assert.equal(ShadowLines.openingOf(frame, full), frame);
  // a hole wider and higher than the glass: the glass keeps its extent
  const wide = ShadowLines.openingOf(frameOf(60, 40), [wallBox([-300, 0, 3], [-200, 300, 20])]);
  assert.equal([wide.width, wide.height].join(), '60,40');
  // a hole whose edge is found by bisection from both sides: the bisection keeps the last clear distance
  const narrow = ShadowLines.openingOf(frameOf(), [wallBox([-300, 0, 3], [-45.3, 300, 20]), wallBox([44.1, 0, 3], [300, 300, 20])]);
  near(narrow.width, 89.4, 1.01, 'a hole 89.4 wide');
  // a wall of another level is not this window's
  const level = new Level('Other', 250, 12, 250);
  const other = new Wall(0, 10, 100, 10, 17, 250);
  other.setLevel(level);
  assert.equal(ShadowLines.openingOf(frame, [{ entry: { mesh: full[0].entry.mesh, item: other }, box: full[0].box }]).width, 100);
});

test('worldOf: the point at u along the width, v along the depth, h high, lifted along the normal', () => {
  const home = homeInLuxembourg();
  const piece = windowAt(home, 10, 20, 0);
  const frame = { piece, right: [1, 0], front: [0, 1], left: 0, width: 0, depth: 0, bottom: 0, height: 0, side: 1 };
  assert.equal(Array.from(ShadowLines.worldOf(frame, 5, 3, 7, [0, 1], 0.2)).map((v) => v.toFixed(6)).join(), '15.000000,7.000000,23.200000');
  const turned = { ...frame, right: [0, 1], front: [-1, 0] };
  assert.equal(Array.from(ShadowLines.worldOf(turned, 5, 3, 7, [-1, 0], 1)).map((v) => v.toFixed(6)).join(), '6.000000,7.000000,25.000000');
});

test('shown, isGlass and boxOf: a mesh is shown when it and every parent are visible; glass is a visible mesh with a transparent material (one of several too); boxOf is the world box, the geometry\'s computed once', () => {
  const group = new Three.Group();
  const mesh = boxMesh([0, 0, 0], [1, 2, 3]);
  group.add(mesh);
  assert.equal(ShadowLines.shown(mesh), true);
  group.visible = false;
  assert.equal(ShadowLines.shown(mesh), false);
  group.visible = true;
  mesh.visible = false;
  assert.equal(ShadowLines.shown(mesh), false);
  mesh.visible = true;
  const clear = new Three.MeshBasicMaterial({ transparent: true });
  const solid = new Three.MeshBasicMaterial();
  assert.equal(ShadowLines.isGlass(mesh), false);
  mesh.material = clear;
  assert.equal(ShadowLines.isGlass(mesh), true);
  mesh.material = [solid, clear];
  assert.equal(ShadowLines.isGlass(mesh), true);
  mesh.material = [solid];
  assert.equal(ShadowLines.isGlass(mesh), false);
  mesh.visible = false;
  mesh.material = clear;
  assert.equal(ShadowLines.isGlass(mesh), false, 'a hidden pane is no glass');
  mesh.visible = true;
  mesh.position.set(10, 0, 0);
  mesh.updateMatrixWorld(true);
  assert.equal(ShadowLines.boxOf(mesh).min.toArray().join(), '10,0,0');
  assert.equal(ShadowLines.boxOf(mesh).max.toArray().join(), '11,2,3');
  assert.notEqual(mesh.geometry.boundingBox, null);
});

test('shadowSides: a ray from the glass toward the sun takes the side the shadow map does NOT skip: the material\'s own side, the opposite of an explicit shadow side; double stays double; put back; a shared material is changed once', () => {
  const front = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  const back = new Three.MeshBasicMaterial({ side: Three.BackSide });
  const both = new Three.MeshBasicMaterial({ side: Three.DoubleSide });
  const explicit = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  explicit.shadowSide = Three.DoubleSide;
  const frontShadow = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  frontShadow.shadowSide = Three.FrontSide;
  const backShadow = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  backShadow.shadowSide = Three.BackSide;
  const meshes = [new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), front), new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), front), new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), [back, both]),
    new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), explicit), new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), [frontShadow, backShadow])];
  const casters = meshes.map((mesh) => ({ entry: { mesh, item: null }, box: new Three.Box3() }));
  const restore = ShadowLines.shadowSides(casters);
  assert.equal([front.side, back.side, both.side, explicit.side, frontShadow.side, backShadow.side].join(),
    [Three.FrontSide, Three.BackSide, Three.DoubleSide, Three.DoubleSide, Three.BackSide, Three.FrontSide].join());
  restore();
  assert.equal([front.side, back.side, both.side, explicit.side, frontShadow.side, backShadow.side].join(), [Three.FrontSide, Three.BackSide, Three.DoubleSide, Three.FrontSide, Three.FrontSide, Three.FrontSide].join());
});

/** A horizontal one-sided quad at height `y` over x -300..300, z -3..95 (an overhang or a ceiling), facing down or up. */
function quadMesh(y, facing) {
  const geometry = new Three.BufferGeometry();
  geometry.setAttribute('position', new Three.BufferAttribute(new Float32Array([-300, y, -3, 300, y, -3, 300, y, 95, -300, y, 95]), 3));
  geometry.setIndex(facing === 'down' ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
  const mesh = new Three.Mesh(geometry, new Three.MeshBasicMaterial({ side: Three.FrontSide }));
  mesh.castShadow = true;
  return mesh;
}

test('a one-sided ceiling that faces down (Room3D\'s ceiling) blocks the sun as the shadow map does: 100 % in summer and 20 % in winter, as the formula; a plane that faces up is not cast and does not block', () => {
  for (const [facing, summer, winter] of [['down', 1, 0.2], ['up', 0, 0]]) {
    const { lines, scene, entries } = formula({ overhang: false });
    const ceiling = quadMesh(210, facing);
    scene.add(ceiling);
    entries.push({ mesh: ceiling, item: null });
    lines.compute();
    const [first, second] = lines.getResults()[0].seasons;
    near(first.share, summer, 0.006, facing + ' summer');
    near(second.share, winter, 0.006, facing + ' winter');
    assert.equal(ceiling.material.side, Three.FrontSide, 'put back');
  }
});

test('the outward side: the owner\'s choice, then the rooms (exactly one side in a room beyond the wall\'s thickness; both: the one with a displayed ceiling is inside), then a fan of rays: the side where more rays escape is outside, a hit within 60 cm is no wall; else the back', () => {
  const room = (points) => new Room(points);
  const south = [[-400, 4], [400, 4], [400, 400], [-400, 400]];
  const north = [[-400, -400], [400, -400], [400, -4], [-400, -4]];
  /** The window turned PI (front to the north, back to the south): `boxes` are casters (z is the plan's y), `rooms` rooms, `thickness` a wall of that thickness holding it. */
  let lastGuessed = null;
  const sideOf = (boxes, rooms = [], thickness = null, angle = Math.PI, glasses = []) => {
    const { lines, home, scene, entries } = formula({ overhang: false, angle });
    for (const [min, max] of glasses) {
      const other = windowAt(home, 0, -240, Math.PI);
      const pane = boxMesh(min, max, { cast: false, transparent: true });
      pane.material.side = Three.FrontSide;
      if (min[0] < -150) {
        pane.material = [pane.material];
        pane.geometry.addGroup(0, Infinity, 0);
      }
      scene.add(pane);
      entries.push({ mesh: pane, item: other });
    }
    for (const [min, max] of boxes) {
      const mesh = boxMesh(min, max);
      scene.add(mesh);
      entries.push({ mesh, item: null });
    }
    if (thickness != null) {
      const wall = new Wall(-300, 0, 300, 0, thickness, 250);
      home.addWall(wall);
      const far = boxMesh([5000, 0, 5000], [5001, 1, 5001]);
      scene.add(far);
      entries.push({ mesh: far, item: wall });
    }
    for (const r of rooms) home.addRoom(r);
    lines.compute();
    lastGuessed = lines.getResults()[0].guessed;
    return lines.getResults()[0].frame.side;
  };
  const northHouse = [[-400, 0, -500], [400, 250, -400]];
  const southHouse = [[-400, 0, 400], [400, 250, 500]];
  assert.equal(sideOf([]), -1, 'nothing at all: the back');
  assert.equal(sideOf([], [room(south)]), 1, 'a room to the south: the north is outside');
  assert.equal(sideOf([], [room(north)]), -1);
  assert.equal(sideOf([northHouse]), -1, 'no room drawn, a house to the north, open to the south: the back (south) is outside');
  assert.equal(sideOf([southHouse]), 1, 'a house to the south: the front (north) is outside');
  assert.equal(sideOf([southHouse], [room(north), room(south)]), 1, 'rooms on both sides (a terrace drawn as a room): the geometry decides');
  assert.equal(sideOf([northHouse], [room(north), room(south)]), -1);
  // an overhang over the south (met at the head only) or a parapet (at the sill only) is no room's wall: the house to the north still says the south is outside
  assert.equal(sideOf([northHouse, [[-400, 190, 100], [400, 200, 200]]]), -1, 'an overhang 100 cm out is not a wall');
  assert.equal(sideOf([northHouse, [[-400, 0, 100], [400, 60, 110]]]), -1, 'a parapet 100 cm out is not a wall');
  assert.equal(sideOf([southHouse, [[-400, 190, -200], [400, 200, -100]]]), 1, 'an overhang to the north does not make it the inside');
  assert.equal(sideOf([[[-400, 0, 3.5], [400, 250, 20]]]), -1, 'a board 5 cm out is no room: nothing decides, the back');
  // two containers around a patio, 3.5 m apart: the house 6 m deep (walls and a roof) to the north, the other container across the patio to the south; the window turned PI (back outside)
  // or turned 0 (front outside), with no room, with a terrace room, with both rooms
  const container = (z0, z1) => [[[-300, 0, z0], [-290, 250, z1]], [[290, 0, z0], [300, 250, z1]], [[-300, 0, z0], [300, 250, z0 + 10]], [[-300, 0, z1 - 10], [300, 250, z1]], [[-300, 250, z0], [300, 260, z1]]];
  const patio = [...container(-600, 0).slice(0, 3), ...container(-600, 0).slice(4), [[-600, 0, 350], [600, 260, 950]]];
  for (const [angle, outside] of [[Math.PI, -1], [0, 1]]) {
    assert.equal(sideOf(patio, [], null, angle), outside, `patio, no room, angle ${angle}`);
    assert.equal(sideOf(patio, [room(north)], null, angle), outside, `patio, the house's room, angle ${angle}`);
  }
  // a side decided by the horizontal rays is not a guess; one that only the single tilted ray decides (the horizontal counts equal), or a full tie, is: the narrow 150 cm patio with no roof
  assert.equal(sideOf(patio), -1);
  assert.equal(lastGuessed, false, 'the 3.5 m patio: the horizontal escapes differ by 6 or 7, sure');
  assert.equal(sideOf(patio, [], null, 0), 1);
  assert.equal(lastGuessed, false);
  assert.equal(sideOf([[[-400, 0, -705], [400, 250, -700]], [[-400, 0, 400], [400, 250, 405]]]), 1);
  assert.equal(lastGuessed, false, 'walls at 700 and 400: the horizontal rays decide');
  const narrowPatio = [...container(-600, 0).slice(0, 3), ...container(-600, 0).slice(4), [[-600, 0, 150], [600, 250, 160]]];
  for (const angle of [Math.PI, 0]) {
    sideOf(narrowPatio, [], null, angle);
    assert.equal(lastGuessed, true, `the narrow 150 cm patio, no roof, angle ${angle}: flagged`);
  }
  sideOf([northHouse]);
  assert.equal(lastGuessed, false, 'one side walled in: sure');
  sideOf([]);
  assert.equal(lastGuessed, true, 'nothing walled in: a guess');
  // a neighbour's wall 2 m from a thin-walled house: still the neighbour side that is open to the sky
  const neighbour = [...container(-600, 0).slice(0, 3), ...container(-600, 0).slice(4), [[-600, 0, 200], [600, 250, 210]]];
  assert.equal(sideOf(neighbour), -1, 'a wall 2 m away across the way (angle PI)');
  assert.equal(sideOf(neighbour, [], null, 0), 1, 'and the front turned to it (angle 0)');
  // the owner's way of drawing: the house's ceiling hidden to look in, the patio room with the default ceiling: the walls decide (patio, neighbour wall, both angles)
  for (const [angle, outside] of [[Math.PI, -1], [0, 1]]) {
    const hiddenHouse = [(() => { const r = room(north); r.setCeilingVisible(false); return r; })(), room(south)];
    assert.equal(sideOf(patio, hiddenHouse, null, angle), outside, `patio, house ceiling hidden, angle ${angle}`);
    assert.equal(sideOf(neighbour, hiddenHouse, null, angle), outside, `neighbour wall, house ceiling hidden, angle ${angle}`);
  }
  // a container 240 cm deep (the far wall at 240) with a window of 200 or 400 cm in the far wall, and a wing: the glass of that window stops the rays, the inside is not open
  for (const [gap, wing] of [[100, false], [200, false], [100, true], [200, true]]) {
    const far = [[[-300, 0, -240], [-gap, 250, -230]], [[gap, 0, -240], [300, 250, -230]], [[-gap, 0, -240], [gap, 100, -230]], [[-gap, 200, -240], [gap, 250, -230]]];
    const shell = [[[-300, 0, -240], [-290, 250, 0]], [[290, 0, -240], [300, 250, 0]], [[-300, 250, -240], [300, 260, 0]], ...far, ...(wing ? [[[300, 0, 0], [600, 250, 240]], [[-600, 0, 0], [-300, 250, 240]]] : [])];
    const glass = [[[-gap, 100, -236], [gap, 200, -235]]];
    for (const [angle, outside] of [[Math.PI, -1], [0, 1]]) {
      assert.equal(sideOf(shell, [], null, angle, glass), outside, `container 240, window ${gap * 2}, wing ${wing}, angle ${angle}`);
      assert.equal(sideOf(shell, [(() => { const r = room(north); r.setCeilingVisible(false); return r; })(), room(south)], null, angle, glass), outside, `... and rooms, angle ${angle}`);
    }
  }
  // rooms on both sides: the one with a displayed ceiling is the inside whatever the geometry says
  const noCeiling = (points) => { const r = room(points); r.setCeilingVisible(false); return r; };
  assert.equal(sideOf(patio, [room(north), noCeiling(south)]), -1, 'a house room with a ceiling and a terrace without');
  assert.equal(sideOf(patio, [room(north), noCeiling(south)], null, 0), 1);
  assert.equal(sideOf([northHouse], [noCeiling(north), room(south)]), -1, 'the walls come before the ceilings: the house to the north is the inside though its ceiling is hidden');
  assert.equal(sideOf([northHouse], [room(north), room(south)]), -1, 'both with a ceiling: the fan');
  // walled in on both sides as much (400 and 450 cm walls, 800 wide): a tie. The ceilings say nothing (a covered patio and a house with its ceiling hidden look alike): the back, a guess
  const alike = [[[-400, 0, -405], [400, 250, -400]], [[-400, 0, 450], [400, 250, 455]]];
  assert.equal(sideOf(alike, [noCeiling(north), room(south)]), -1, 'a tie: the ceilings do not decide');
  assert.equal(sideOf(alike, [room(north), noCeiling(south)]), -1);
  assert.equal(sideOf(alike, [room(north), room(south)]), -1);
  // 400 cm to one wall and 450 to the other are alike (the back); 400 and 700: the farther side is the outside
  assert.equal(sideOf([[[-400, 0, -405], [400, 250, -400]], [[-400, 0, 450], [400, 250, 455]]]), -1, 'alike: the back');
  assert.equal(sideOf([[[-400, 0, -705], [400, 250, -700]], [[-400, 0, 400], [400, 250, 405]]]), 1, '1.75 times farther to the north than to the south: the north is the outside');
  // a wall 80 thick: a room that starts 33 cm from the glass is beyond the 25 cm probe but inside the wall\'s (half the thickness + 10 = 50)
  assert.equal(sideOf([], [room([[-400, 33], [400, 33], [400, 400], [-400, 400]])]), -1, 'no wall: probe 25 does not reach the room');
  assert.equal(sideOf([], [room([[-400, 33], [400, 33], [400, 400], [-400, 400]])], 80), 1, 'a wall of 80: the probe goes 50 out and finds the room to the south');
  // the level: a room of another level is not the window\'s
  const level = new Level('Other', 250, 12, 250);
  const { lines, home } = formula({ overhang: false });
  home.addLevel(level);
  const upstairs = room(south);
  home.addRoom(upstairs);
  upstairs.setLevel(level);
  lines.compute();
  assert.equal(lines.getResults()[0].frame.side, -1, 'a room of another level is not the window\'s');
  const chosen = formula({ overhang: false });
  chosen.home.addRoom(room(south));
  chosen.lines.compute();
  near(chosen.lines.getResults()[0].frame.depth, 4, 1e-5, 'the front face is the one at the highest depth');
  assert.match(chosen.lines.getResults()[0].notes[0], /^faces 0\.0.* outside: front of the piece$/);
  assert.equal(chosen.lines.getResults()[0].guessed, false, 'a room decided it: not a guess');
  // a guess says so: the flag, the detail line and a "?" on the labels; the owner's choice, a room and a lone walled-in side are not guesses
  const lone = formula({ overhang: false });
  lone.lines.compute();
  const guess = lone.lines.getResults()[0];
  assert.equal(guess.guessed, true, 'a lone window: the back, guessed');
  assert.equal(guess.frame.guessed, true);
  assert.match(guess.notes[0], /^faces 180\.0.* outside: back of the piece \(guessed: check it\)$/);
  assert.ok(guess.seasons.every((x) => x.label.endsWith(' ?')));
  ShadowLinesModel.setOutside(lone.home, lone.piece.getId(), 'back');
  lone.lines.invalidate();
  lone.lines.compute();
  assert.equal(lone.lines.getResults()[0].guessed, false, 'chosen by hand: not a guess');
  assert.ok(lone.lines.getResults()[0].seasons.every((x) => !x.label.endsWith(' ?')));
  const walled = formula({ overhang: false });
  const wallMesh = boxMesh([-3000, 0, -405], [3000, 250, -400]);
  walled.scene.add(wallMesh);
  walled.entries.push({ mesh: wallMesh, item: null });
  walled.lines.compute();
  assert.equal(walled.lines.getResults()[0].frame.side, -1, 'a wall in front of it is the inside: the back is outside');
  assert.equal(walled.lines.getResults()[0].guessed, false);
  const tie = formula({ overhang: false });
  for (const [min, max] of alike) {
    const mesh = boxMesh(min, max);
    tie.scene.add(mesh);
    tie.entries.push({ mesh, item: null });
  }
  tie.lines.compute();
  assert.equal(tie.lines.getResults()[0].guessed, true, 'walled in as much on both sides: a tie, guessed');
});

test('the other windows\' glass is made double-sided for the side fan and put back: panes and windows sharing one pooled material end as they were', () => {
  for (const count of [1, 2, 3]) {
    const { lines, home, scene, entries } = formula({ overhang: false });
    const shared = new Three.MeshBasicMaterial({ transparent: true });
    shared.side = Three.FrontSide;
    for (let i = 0; i < count; i++) {
      const other = windowAt(home, 0, -240 - 20 * i, Math.PI);
      const pane = boxMesh([-100, 100, -236 - 20 * i], [100, 200, -235 - 20 * i], { cast: false, transparent: true });
      pane.material = shared;
      scene.add(pane);
      entries.push({ mesh: pane, item: other });
    }
    lines.compute();
    assert.equal(shared.side, Three.FrontSide, count + ' pane(s) sharing one material: front side after the compute');
  }
});

test('openingOf cuts the glass by the window\'s own wall only: a parapet or another wall 150 cm in front does not shrink it; a wall that holds the piece is found within half its thickness', () => {
  const { piece, home } = formula({ overhang: false });
  const wall = new Wall(0, 10, 100, 10, 17, 250);
  const parapet = new Wall(-300, 155, 300, 155, 10, 100);
  home.addWall(wall);
  home.addWall(parapet);
  const frame = { piece, right: [1, 0], front: [0, -1], left: -50, width: 100, depth: 3, bottom: 100, height: 100, side: -1 };
  const scene = new Three.Scene();
  const caster = (min, max, item) => {
    const mesh = boxMesh(min, max);
    scene.add(mesh);
    mesh.updateMatrixWorld(true);
    return { entry: { mesh, item }, box: new Three.Box3() };
  };
  const casters = [caster([-300, 0, 3], [-40, 300, 20], wall), caster([40, 0, 3], [300, 300, 20], wall), caster([-40, 0, 3], [40, 120, 20], wall), caster([-40, 180, 3], [40, 300, 20], wall),
    caster([-300, 0, 150], [300, 100, 160], parapet)];
  const cut = ShadowLines.openingOf(frame, casters);
  near(cut.width, 80, 1.01, 'the parapet does not cut the width');
  near(cut.height, 60, 1.01, 'the parapet 150 cm out does not cut the height (it was 59.5 high of a 100 glass)');
  assert.equal(ShadowLines.wallOf(piece, casters.map((c) => c.entry.item)), wall);
  assert.equal(ShadowLines.wallOf(piece, [parapet, null]), null, 'a wall that is not at the piece');
  assert.equal(ShadowLines.wallOf(piece, [new Wall(1, 1, 1, 1, 4, 250)]) != null, true, 'a wall of no length is a point');
});

test('the owner\'s choice of the outside overrides the geometry and says so; a slat in mid-glass is a band of its own (two faint marks, a label), not the line; the line stays at the head', () => {
  const { lines, home, piece, scene, entries, host } = formula({ overhang: false });
  for (const [y0, y1] of [[190, 193], [140, 143]]) {
    const slat = boxMesh([-300, y0, -3], [300, y1, 95]);
    scene.add(slat);
    entries.push({ mesh: slat, item: null });
  }
  lines.compute();
  const winter = lines.getResults()[0].seasons[1];
  assert.ok(winter.columns.every((c) => c.height === 100 && c.bands.length === 2), 'the line stays at the head, two bands');
  assert.ok(winter.columns[0].bands[0][0] > winter.columns[0].bands[1][0], 'the highest first');
  assert.ok(host.labelled.some((l) => l[0] === 'Winter: shade band'), host.labelled.join('|'));
  // the ribbons of a season: the line (outline and colour) and two edges for each of the two bands
  assert.equal(names(lines.group).filter((n) => n === 'shadow-lines-ribbon').length >= 6 + 2, true);
  // the choice: the front is the outside whatever the geometry (the back by default), kept per piece, the lines asked again by the home's property
  assert.equal(lines.getResults()[0].frame.side, -1);
  assert.equal(lines.getResults()[0].manual, false);
  ShadowLinesModel.setOutside(home, piece.getId(), 'front');
  lines.invalidate();
  lines.compute();
  assert.equal(lines.getResults()[0].frame.side, 1);
  assert.equal(lines.getResults()[0].manual, true);
  assert.match(lines.getResults()[0].notes[0], /outside: front of the piece \(set by hand\)$/);
  ShadowLinesModel.setOutside(home, piece.getId(), 'back');
  lines.invalidate();
  lines.compute();
  assert.equal(lines.getResults()[0].frame.side, -1);
  assert.match(lines.getResults()[0].notes[0], /\(set by hand\)$/);
});

test('louvres: six slats leave six bands; the four highest are marked and the label says how many more there are', () => {
  const { lines, scene, entries, host } = formula({ overhang: false });
  for (const y of [105, 120, 135, 150, 165, 180]) {
    const slat = boxMesh([-300, y, -3], [300, y + 1, 10]);
    scene.add(slat);
    entries.push({ mesh: slat, item: null });
  }
  lines.compute();
  const winter = lines.getResults()[0].seasons[1];
  assert.equal(winter.columns[0].bands.length, 6);
  assert.ok(host.labelled.some((l) => l[0] === 'Winter: shade band +2 more'), host.labelled.join('|'));
  // each of the four marked bands has its two edges, faint
  assert.ok(names(lines.group).filter((n) => n === 'shadow-lines-ribbon').length >= 2 + 8);
});

test('a window that is tilted (pitch or roll) gets no lines, and says why; the group that holds a window shows it', () => {
  const { lines, piece, home } = formula();
  piece.isHorizontallyRotatable = () => true;
  piece.setPitch(0.3);
  lines.compute();
  const result = lines.getResults()[0];
  assert.equal(result.frame, null);
  assert.equal(result.seasons.length, 0);
  assert.match(result.notes[0], /tilted/);
  assert.equal(lines.group.children.length, 0);
  piece.setPitch(0);
  piece.setRoll(0.2);
  lines.invalidate();
  lines.compute();
  assert.equal(lines.getResults()[0].frame, null);
  const chair = new HomePieceOfFurniture(new CatalogPieceOfFurniture(null, 'Chair', null, null, null, null, null, null, null, null, 40, 40, 80, 0, false, true, null, null, false, null, null, true, true, true, true, null, null, null, null));
  const group = new HomeFurnitureGroup([chair, piece], 'Group');
  assert.equal(ShadowLines.contains(group, piece), true);
  assert.equal(ShadowLines.contains(group, new HomeDoorOrWindow(piece)), false);
  assert.equal(ShadowLines.contains(chair, piece), false);
  assert.ok(home != null);
});

test('the lines of a large home are computed in chunks: with a budget the work stops after the window that goes over it and goes on in a timer; a change meanwhile starts again', () => {
  const home = homeInLuxembourg();
  const scene = new Three.Scene();
  const entries = [];
  for (let i = 0; i < 6; i++) {
    const piece = windowAt(home, i * 200, 0, Math.PI);
    const glass = boxMesh([i * 200 - 50, 100, -4], [i * 200 + 50, 200, -3], { cast: false, transparent: true });
    scene.add(glass);
    entries.push({ mesh: glass, item: piece });
  }
  const host = hostOf(entries);
  const lines = new ShadowLines(home, host, 'en');
  lines.attach(scene);
  lines.compute(10);
  assert.equal(host.timers.length, 1, 'a timer goes on with the rest');
  assert.equal(lines.isPending(), true);
  assert.equal(lines.getResults().length, 0, 'nothing is shown until all are done');
  let turns = 1;
  while (host.timers.length > 0) {
    host.timers.shift().callback();
    turns++;
    assert.ok(turns < 20);
  }
  assert.equal(lines.isPending(), false);
  assert.equal(lines.getResults().length, 6);
  assert.ok(turns >= 3, `${turns} turns`);
  // a change in the middle drops the job: the next compute starts from the first window
  lines.invalidate();
  lines.compute(10);
  lines.invalidate();
  host.timers.length = 0;
  lines.compute();
  assert.equal(lines.getResults().length, 6);
});

test('lines of windows are computed against a level that is hidden too (hidden levels still cast), and against a north direction other than 0: the azimuth is turned, the lines follow the wall', () => {
  const { lines, home, scene, entries } = formula({ overhang: false });
  const roof = boxMesh([-300, 210, -3], [300, 220, 95]);
  roof.castShadow = true;
  scene.add(roof);
  entries.push({ mesh: roof, item: null });
  const level = new Level('Upstairs', 250, 12, 250);
  home.addLevel(level);
  level.setViewable(false);
  lines.compute();
  near(lines.getResults()[0].seasons[1].share, 0.2, 0.006, 'the roof of a hidden level still casts');
  // the roof of a container seen open from above shades nothing in the view: the hours of sun of the windows count it all the same
  roof.castShadow = false;
  entries[entries.length - 1].isWithheld = true;
  lines.invalidate();
  lines.compute();
  near(lines.getResults()[0].seasons[1].share, 0.2, 0.006, 'a withheld roof counts');
  // north turned by 90 degrees: the window whose back looked to the compass south now looks east: the sun is due south, gamma 90, no direct sun
  home.getCompass().setNorthDirection(Math.PI / 2);
  lines.invalidate();
  lines.compute();
  const turned = lines.getResults()[0];
  near(compassDegrees(turned.normalAzimuth), 90, 1e-3, 'the window looks east');
  assert.equal(turned.seasons[0].share, null);
  home.getCompass().setNorthDirection(-Math.PI / 2);
  lines.invalidate();
  lines.compute();
  near(compassDegrees(lines.getResults()[0].normalAzimuth), 270, 1e-3, 'west');
  // a window that looks south with the plan turned: north 180 degrees makes the plan's south the compass north
  home.getCompass().setNorthDirection(Math.PI);
  lines.invalidate();
  lines.compute();
  assert.equal(lines.getResults()[0].seasons[0].share, null, 'the wall now looks north: no direct sun');
});

test('canvasLabel: a texture of the text on a dark plate with a border of the colour, and its aspect; null without a document or a 2D context', () => {
  const calls = [];
  const context = {
    measureText: (text) => ({ width: text.length * 10 }),
    fillRect: (...a) => calls.push(['fillRect', ...a]), strokeRect: (...a) => calls.push(['strokeRect', ...a]), fillText: (...a) => calls.push(['fillText', ...a]),
  };
  const canvas = { width: 0, height: 0, getContext: (kind) => (kind === '2d' ? context : null) };
  const document = { createElement: (tag) => (tag === 'canvas' ? canvas : null) };
  const label = ShadowLines.canvasLabel(document, 'Winter 15 % shaded', 0x6f8fb8);
  assert.equal(canvas.height, ShadowLines.LABEL_PIXELS);
  assert.equal(canvas.width, 18 * 10 + 2 * ShadowLines.LABEL_PADDING);
  assert.equal(label.aspect, canvas.width / canvas.height);
  assert.equal(label.texture.image, canvas);
  assert.equal(label.texture.colorSpace, Three.SRGBColorSpace);
  assert.equal(context.strokeStyle, '#6f8fb8');
  assert.equal(context.fillStyle, '#f2f4f8');
  assert.equal(calls.map((c) => c[0]).join(), 'fillRect,strokeRect,fillText');
  assert.equal(ShadowLines.canvasLabel(null, 'x', 0), null);
  assert.equal(ShadowLines.canvasLabel({ createElement: () => ({ getContext: () => null }) }, 'x', 0), null);
  // a dark colour keeps its six digits
  ShadowLines.canvasLabel(document, 'x', 0x000a0b);
  assert.equal(context.strokeStyle, '#000a0b');
});
