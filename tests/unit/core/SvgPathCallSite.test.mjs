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

test('the curves of an arc have the floats Java computes, to the last bit (defect 586)', () => {
  const curves = (list) => list.filter((segment) => segment[0] === 'C');
  const arcs = ROWS.filter(([text]) => text.startsWith('M0,1 a0.5,0.997') || text.startsWith('M0.71077'));
  assert.equal(arcs.length, 2);
  for (const [text, java] of arcs) {
    assert.deepEqual(curves(segments(text)), curves(java), text);
  }
});
