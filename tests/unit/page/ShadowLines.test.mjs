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
  assert.equal(summer.label, 'Summer 100 % shaded');
  assert.ok(summer.columns.every((c) => c.height === 0 && c.shaded === 100));
  near(summer.profile / RADIANS, 63.84, 0.02, 'summer profile angle');
  // winter: 17.02 degrees: the edge at 210 - 98 tan(17.02) = 180.0, that is 80 up the glass: 20 cm of 100 shaded
  const edge = 210 - 98 * Math.tan(winter.profile);
  near(edge, 180, 0.2, 'the formula');
  assert.ok(winter.columns.length >= 9, `${winter.columns.length} columns`);
  for (const column of winter.columns) near(column.height + 100, edge, 0.6, 'the winter line (the bisection leaves 0.5 cm)');
  near(winter.share, 0.2, 0.006, 'the winter share');
  assert.equal(winter.label, 'Winter 20 % shaded');
  assert.match(winter.detail, /^Winter 12:3\d · sun 17\.0° · az 18[01]\.\d° · profile 17\.0° · 20 % shaded$/);
  assert.match(summer.detail, /^Summer 13:3\d · sun 63\.8° · az 18[01]\.\d° · profile 63\.8° · 100 % shaded$/);
  // columns: the first and the last sit 1 cm in from the ends, evenly
  near(winter.columns[0].x, 1, 1e-4, 'first column');
  near(winter.columns[winter.columns.length - 1].x, 99, 1e-3, 'last column');
  // drawn: an outline and a coloured ribbon per season, a label each; the host was asked for a frame once
  assert.deepEqual(names(lines.group), ['shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-label', 'shadow-lines-ribbon', 'shadow-lines-ribbon', 'shadow-lines-label']);
  assert.deepEqual(host.labelled.map((l) => l[0]), ['Summer 100 % shaded', 'Winter 20 % shaded']);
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
  assert.equal(winter.label, 'Winter 0 % shaded');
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
  assert.equal(summer.label, 'Summer: no direct sun');
  assert.match(summer.detail, / · no direct sun$/);
  assert.equal(winter.label, 'Winter: no direct sun');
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

test('shadowSides: the casters are cast by the side the sun\'s shadow camera draws them with, and put back; a material shared by two meshes is changed once', () => {
  const front = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  const back = new Three.MeshBasicMaterial({ side: Three.BackSide });
  const both = new Three.MeshBasicMaterial({ side: Three.DoubleSide });
  const explicit = new Three.MeshBasicMaterial({ side: Three.FrontSide });
  explicit.shadowSide = Three.DoubleSide;
  const meshes = [new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), front), new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), front), new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), [back, both]),
    new Three.Mesh(boxGeometry([0, 0, 0], [1, 1, 1]), explicit)];
  const casters = meshes.map((mesh) => ({ entry: { mesh, item: null }, box: new Three.Box3() }));
  const restore = ShadowLines.shadowSides(casters);
  assert.equal([front.side, back.side, both.side, explicit.side].join(), [Three.BackSide, Three.FrontSide, Three.DoubleSide, Three.DoubleSide].join());
  restore();
  assert.equal([front.side, back.side, both.side, explicit.side].join(), [Three.FrontSide, Three.BackSide, Three.DoubleSide, Three.FrontSide].join());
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
