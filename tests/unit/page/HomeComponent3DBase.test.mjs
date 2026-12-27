// The 3D view (sh3djs/src/ui/HomeComponent3D.ts and the View3D*.ts, HomeObjects3D.ts, HomeExtent.ts and Gestures.ts it uses; page-code wave, plan 7, step 3) beside the base's class: every scene of
// view3d-scenes.mjs gives the base's lines. Two differences are told here: the keys the base listed in an order no event has (item 83), and numbers that differ by the rounding of a float.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import zlib from 'node:zlib';
import { SCENES, sceneLines } from '../support/view3d-scenes.mjs';
import { view3DPage } from '../support/view3d-page.mjs';

const page = view3DPage();
const base = new Map();
let lines = [];
for (const line of zlib.gunzipSync(fs.readFileSync(new URL('../fixtures/page/view-3d/base-output.txt.gz', import.meta.url))).toString().trimEnd().split('\n')) {
  if (line.startsWith('# ')) base.set(line.slice(2), lines = []);
  lines.push(line);
}

/** The strokes that did nothing at the base, whose list wrote their modifiers in another order (item 83, 16 keys), with what they do. */
const DUPLICATION = ['ctrl meta keydown 17: setDuplicationActivated(true)', 'ctrl shift keydown 17: setDuplicationActivated(true)', 'meta shift keyup 17: setDuplicationActivated(false)',
  'ctrl meta shift keydown 17: setDuplicationActivated(true)'];
const MAGNETISM = ['alt shift keydown 18: toggleMagnetism(true)', 'ctrl alt shift keydown 18: toggleMagnetism(true)'];
const CORRECTED = {
  'the keys in linux': [...DUPLICATION, ...MAGNETISM, 'alt shift keydown 27: escape()'],
  'the keys in windows': [...DUPLICATION, 'ctrl shift keyup 18: toggleMagnetism(false)', ...MAGNETISM],
  'the keys in mac': ['alt meta keydown 18: setDuplicationActivated(true)', 'alt shift keydown 18: setDuplicationActivated(true)', 'meta shift keyup 18: setDuplicationActivated(false)',
    'alt meta shift keydown 18: setDuplicationActivated(true)', 'alt shift keyup 91: toggleMagnetism(false)', 'meta shift keydown 91: toggleMagnetism(true)',
    'alt meta shift keydown 91: toggleMagnetism(true)'],
};

/** Whether two lines are the same but for the last digits of the float a number was kept in. */
function same(line, expected) {
  if (line === expected) return true;
  const number = /-?\d+(?:\.\d+)?/g;
  const [ours, theirs] = [line, expected ?? ''].map((text) => (text.match(number) ?? []).map(Number));
  return line.replace(number, '#') === (expected ?? '').replace(number, '#') && ours.every((value, index) => Math.abs(value - theirs[index]) <= 1e-6 * Math.max(1, Math.abs(theirs[index])));
}

test('the fixture holds every scene, none empty', () => {
  assert.deepEqual([...base.keys()], SCENES.map(({ name }) => name));
  for (const [name, calls] of base) assert.ok(calls.length > 30, `${name}: ${calls.length} lines`);
});

for (const scene of SCENES) {
  test(`as at the base: ${scene.name}`, () => {
    const corrected = (CORRECTED[scene.name] ?? []).map((stroke) => `${stroke} ${stroke.includes('keydown') ? 'keydown' : 'keyup'} stopped`);
    const all = sceneLines(page, scene);
    assert.deepEqual(all.filter((line) => corrected.includes(line)).sort(), corrected.sort(), 'the strokes the base missed');
    const drawn = all.filter((line) => !corrected.includes(line));
    const expected = base.get(scene.name);
    const at = drawn.findIndex((line, index) => !same(line, expected[index]));
    assert.equal(at, -1, `line ${at}: ${drawn[at]} where the base has ${expected[at]}`);
    assert.equal(drawn.length, expected.length);
  });
}
