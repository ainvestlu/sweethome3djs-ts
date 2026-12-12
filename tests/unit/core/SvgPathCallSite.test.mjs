// The call site of SvgPathParser (sh3djs/src/core/lib/svgpath/; libraries wave, plan 1, Task 8, phase C): ShapeTools.getShape, which turns
// the cut-out shape text of a door, a window or a staircase into the shape the page cuts with. It replaced the JSweet conversion of Batik's
// PathParser, which differed from Java on 5 of the 7 catalogue shapes. Expected values: the "catalogue" section of
// tests/unit/fixtures/svgpath/paths.txt, printed by Batik's classes on OpenJDK 21 (the program is in the fixture's "#" lines). Each test
// names the defect the switch fixed (docs/FORK.md, defects 584-586).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray, plain } from '../support/core.mjs';

const page = loadCore({ application: ['ShapeTools.js'] });
const { ShapeTools } = page;

const view = new DataView(new ArrayBuffer(4));
/** A float as Float.floatToRawIntBits prints it in the fixture (8 hex digits). */
function bits(value) {
  view.setFloat32(0, value);
  return view.getUint32(0).toString(16).padStart(8, '0');
}

/** The segments of the shape ShapeTools.getShape makes for a text, as the fixture prints them: "M:00000000,3f800000". */
function segments(text) {
  const iterator = ShapeTools.getShape(text).getPathIterator(null);
  const result = [];
  for (; !iterator.isDone(); iterator.next()) {
    const coordinates = pageArray(page, [0, 0, 0, 0, 0, 0]);
    const type = iterator.currentSegment(coordinates);
    result.push(`${'MLQCZ'[type]}:${plain(coordinates).slice(0, [2, 2, 4, 6, 0][type]).map(bits).join(',')}`);
  }
  return result;
}

/** The catalogue rows of the fixture: [text, Batik's segments]. */
function catalogue() {
  const rows = [];
  let inside = false;
  for (const line of readFileSync(new URL('../fixtures/svgpath/paths.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('@ ')) {
      inside = line === '@ catalogue';
    } else if (inside && line !== '' && !line.startsWith('#')) {
      const tab = line.indexOf('\t');
      rows.push([JSON.parse(line.slice(0, tab)), line.slice(tab + 1).split(' ').slice(2)]);
    }
  }
  return rows;
}
const ROWS = catalogue();

test('the catalogue has 7 shapes, and ShapeTools.getShape draws every one as Batik does', () => {
  assert.equal(ROWS.length, 7);
  for (const [text, java] of ROWS) {
    assert.deepEqual(segments(text), java, text);
  }
});

test('an arc after a move to has no second line to the same point: Batik\'s segments are the move, then the curves (defect 584)', () => {
  for (const [text, java] of ROWS) {
    assert.equal(segments(text).map((segment) => segment[0]).join(''), java.map((segment) => segment[0]).join(''), text);
  }
});

test('a relative coordinate is the float sum of floats: 1 + (-0.8) is 3e4ccccc, not the double\'s rounding (defect 585)', () => {
  for (const [text, java] of ROWS.filter(([text]) => text.includes('v-0.8') || text.includes('v-0.788'))) {
    assert.deepEqual(segments(text).slice(0, 2), java.slice(0, 2), text);
  }
});

test('the parsed numbers of an arc are floats: ry 0.997 and the endpoint 0.71077 give Batik\'s catalogue curves, 3f248ae0 and 3e0809ad (defect 585)', () => {
  const curves = (list) => list.filter((segment) => segment[0] === 'C');
  const arcs = ROWS.filter(([text]) => text.startsWith('M0,1 a0.5,0.997') || text.startsWith('M0.71077'));
  assert.equal(arcs.length, 2);
  for (const [text, java] of arcs) {
    assert.deepEqual(curves(segments(text)), curves(java), text);
  }
});

test('an absolute arc starts where Batik\'s does, to the last bit: the vendored code left about 1e-15 of noise at its start point (defect 586)', () => {
  const rows = ['A 5 5 0 0 0 9 2', 'M 0 0 A 10 5 390 1 1 10 10', 'M 0 0 A 7 7 90 0 0 14 0', 'M 0 0 A 100 100 0 0 0 1 1', 'M 0 0 A 100 100 0 1 1 1 1',
    'M 3 4 A 0 0 0 0 0 3 4', 'M 0 0 A 1e5 1e-5 0 0 0 1 1', 'M 0 0 A 5 3 -45 1 0 8 4', 'M 0 0 A 5 5 0 0 0 10 0.0001'];
  const fixtureRows = new Map();
  let inside = false;
  for (const line of readFileSync(new URL('../fixtures/svgpath/paths.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('@ ')) {
      inside = line === '@ hand';
    } else if (inside && line !== '' && !line.startsWith('#')) {
      const tab = line.indexOf('\t');
      fixtureRows.set(JSON.parse(line.slice(0, tab)), line.slice(tab + 1).split(' ').slice(2));
    }
  }
  for (const text of rows) {
    assert.ok(fixtureRows.has(text), text);
    assert.deepEqual(segments(text), fixtureRows.get(text), text);
  }
});

test('a cut-out shape text named like a member of Object.prototype is a text like any other: the unit square, parsed once (defect 592)', () => {
  // ShapeTools.parsedShapes is a java.util.WeakHashMap keyed by the text (j3d/ShapeTools.java:44, 151, 159 at bb90e71); a plain object answered the
  // inherited function for `constructor`, `toString` and `hasOwnProperty`, and `__proto__` set the prototype: the piece's shape was a
  // function and its cut-out threw a TypeError. None of these texts is a path: Batik's parser refuses each, and the fallback is
  // Rectangle2D.Float(0, 0, 1, 1) (the catch of ShapeTools.getShape).
  for (const text of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'valueOf']) {
    const shape = ShapeTools.getShape(text);
    assert.ok(shape instanceof page.java.awt.geom.Rectangle2D.Float, text);
    assert.deepEqual(segments(text), ['M:00000000,00000000', 'L:3f800000,00000000', 'L:3f800000,3f800000', 'L:00000000,3f800000', 'L:00000000,00000000', 'Z:'], text);
    assert.equal(ShapeTools.getShape(text), shape, `${text} is cached`);
  }
});
