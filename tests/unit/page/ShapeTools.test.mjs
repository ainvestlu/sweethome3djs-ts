// ShapeTools (sh3djs/src/ShapeTools.ts, the page's first file in TypeScript; page-code wave, plan 1, Task 1): the members the page calls,
// getStroke, getPolylineShape and getShape (points, and an SVG path text), against what the real ShapeTools of bb90e71 prints on OpenJDK 21
// (sh3d/src/com/eteks/sweethome3d/j3d/ShapeTools.java, with the vendored Batik for the SVG paths): tests/unit/fixtures/page/shapetools.txt, whose
// "#" lines are the program and the commands that regenerate it. Every coordinate is compared as raw float bits. The members of ShapeTools.java
// that the page does not call (the private constructor, the private SVGPathSupport) have no JavaScript counterpart.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadCore, pageArray, plain } from '../support/core.mjs';

const page = loadCore();
const { ShapeTools, Polyline } = page;
const AffineTransform = page.AffineTransform;

const view = new DataView(new ArrayBuffer(8));
/** A float as Float.floatToRawIntBits prints it in the fixture (8 hex digits). */
function bits(value) {
  view.setFloat32(0, value);
  return view.getUint32(0).toString(16).padStart(8, '0');
}
/** The float the 8 hex digits are the raw bits of. */
function float(hex) {
  view.setUint32(0, parseInt(hex, 16));
  return view.getFloat32(0);
}
/** The double the 16 hex digits are the raw bits of. */
function double(hex) {
  view.setBigUint64(0, BigInt(`0x${hex}`));
  return view.getFloat64(0);
}

/** The rows of the fixture by section: { stroke, polyline, shape, svg }, each row [input, answer]. */
function readFixture() {
  const sections = { stroke: [], polyline: [], shape: [], svg: [] };
  let rows = null;
  for (const line of readFileSync(new URL('../fixtures/page/shapetools.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('@ ')) {
      rows = sections[line.slice(2)];
    } else if (line !== '' && !line.startsWith('#')) {
      const tab = line.indexOf('\t');
      rows.push([line.slice(0, tab), line.slice(tab + 1)]);
    }
  }
  return sections;
}
const FIXTURE = readFixture();

/** The segments of a shape as the fixture prints them: "W<rule> M:00000000,3f800000 ...". */
function segments(shape) {
  const iterator = shape.getPathIterator(null);
  const result = [`W${iterator.getWindingRule()}`];
  for (; !iterator.isDone(); iterator.next()) {
    const coordinates = pageArray(page, [0, 0, 0, 0, 0, 0]);
    const type = iterator.currentSegment(coordinates);
    result.push(`${'MLQCZ'[type]}:${plain(coordinates).slice(0, [2, 2, 4, 6, 0][type]).map(bits).join(',')}`);
  }
  return result.join(' ');
}

/** The points of a fixture row, "<x>:<y>,<x>:<y>", as an array of the page. */
function points(text) {
  return pageArray(page, text.split(',').map((point) => point.split(':').map(float)));
}

test('the fixture holds the rows the tests below read', () => {
  assert.deepEqual(Object.values(FIXTURE).map((rows) => rows.length), [3026, 1500, 1500, 11]);
});

test('getStroke gives the cap, the join, the dashes scaled by the thickness and the dash phase of the Java ShapeTools, in floats (ShapeTools.java:59-96; P1-T1, defect 601)', () => {
  for (const [input, java] of FIXTURE.stroke) {
    const [thickness, cap, join, dash, offset] = input.split(' ');
    let answer;
    try {
      const stroke = ShapeTools.getStroke(float(thickness), Polyline.CapStyle[cap], Polyline.JoinStyle[join],
        dash === '-' ? null : pageArray(page, dash === '' ? [] : dash.split(';').map(float)), float(offset));
      const array = stroke.getDashArray();
      answer = [bits(stroke.getLineWidth()), stroke.getEndCap(), stroke.getLineJoin(), bits(stroke.getMiterLimit()), bits(stroke.getDashPhase()),
        array === null ? '-' : plain(array).map(bits).join(';')].join(' ');
    } catch (ex) {
      // the Java program prints the class's simple name: a bridge lists its Java class in __classes
      answer = `ERR ${ex.__classes === undefined ? ex.constructor.name : ex.__classes[1].split('.').pop()}: ${ex.message}`;
    }
    assert.equal(answer, java, input);
  }
});

test('getStroke leaves the dash pattern it is given as it was (ShapeTools.java:87 clones it)', () => {
  const pattern = pageArray(page, [1, 3]);
  ShapeTools.getStroke(2, Polyline.CapStyle.BUTT, Polyline.JoinStyle.MITER, pattern, 0.5);
  assert.deepEqual(plain(pattern), [1, 3]);
});

test('getPolylineShape draws a straight polyline through the points and a curved one through cubic curves, open or closed, with the control points in floats (ShapeTools.java:101-124; P1-T1, defect 602)', () => {
  for (const [input, java] of FIXTURE.polyline) {
    const [curved, closed, list] = input.split(' ');
    assert.equal(segments(ShapeTools.getPolylineShape(points(list), curved === '1', closed === '1')), java, input);
  }
});

test('getShape of points makes a path of floats, closed or not, with the transform applied (ShapeTools.java:132-145)', () => {
  for (const [input, java] of FIXTURE.shape) {
    const [closed, transform, list] = input.split(' ');
    const matrix = transform === '-' ? null : transform.split(';').map(double);
    const shape = ShapeTools.getShape(points(list), closed === '1', matrix === null ? null : new AffineTransform(...matrix));
    assert.equal(segments(shape), java, input);
  }
});

test('getShape of points without a transform argument is the same as with a null one', () => {
  const list = points('3f800000:40000000,40400000:40800000,40a00000:40c00000');
  assert.equal(segments(ShapeTools.getShape(list, true)), segments(ShapeTools.getShape(list, true, null)));
});

test('getShape of an SVG path text gives Batik\'s shape, and the default square for a text Batik cannot parse (ShapeTools.java:148-180); the square also stands for the texts where Java lets Batik\'s exception out (ruling P1-T1-2)', () => {
  for (const [input, java] of FIXTURE.svg) {
    const text = JSON.parse(input);
    const shape = ShapeTools.getShape(text);
    assert.equal(segments(shape), java.startsWith('ERR ') ? segments(new page.Rectangle2D.Float(0, 0, 1, 1)) : java, input);
    assert.equal(ShapeTools.getShape(text), shape, `${input} is cached`);
  }
});
