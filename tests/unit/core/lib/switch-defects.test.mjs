// Defects 594-596 of the libraries wave, plan 2, Task 6 (the switch from geom.js and stroke.min.js to our classes): what the core and the page
// reach and the old scripts got wrong. Expected values: OpenJDK 21, printed by it (java P2.java: a GeneralPath(moveTo(10, 20),
// curveTo(80, -30, -20, 90, 60, 40)) and its Area, an Ellipse2D.Float(1.1f, 2.2f, 3.3f, 4.4f)). Defect 594 (the stroked outline is a
// Path2D.Double) is in stroke.test.mjs, next to the stroker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../../support/core.mjs';

const { java } = loadCore();
const { GeneralPath, Area, Ellipse2D, Rectangle2D } = java.awt.geom;
const F = Math.fround;

function curve() {
  const path = new GeneralPath();
  path.moveTo(10, 20);
  path.curveTo(80, -30, -20, 90, 60, 40);
  return path;
}

test('defect 595: the bounds of a path are tight around its curves and a Rectangle2D.Double, as JDK 21 gives them (not the box of the control points)', () => {
  // JDK 21: Rectangle2D$Double 10.0 7.5408868228087105 50.0 44.91822635438261; the old library gave the control points' box, 0.. -30..90
  const bounds = curve().getBounds2D();
  assert.ok(bounds instanceof Rectangle2D.Double);
  assert.deepEqual([bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()], [10.0, 7.5408868228087105, 50.0, 44.91822635438261]);
  const areaBounds = new Area(curve()).getBounds2D();
  assert.ok(areaBounds instanceof Rectangle2D.Double);
  assert.deepEqual([areaBounds.getX(), areaBounds.getY(), areaBounds.getWidth(), areaBounds.getHeight()], [10.0, 7.540886822808826, 50.0, 44.918226354382355]);
});

test('defect 596: an Ellipse2D.Float holds floats: its parts read as the rounded values, and its bounds are a Rectangle2D.Float', () => {
  // JDK 21: 1.100000023841858 3.299999952316284; bounds Rectangle2D$Float 1.100000023841858 2.200000047683716 3.299999952316284 4.400000095367432
  const ellipse = new Ellipse2D.Float(1.1, 2.2, 3.3, 4.4);
  assert.equal(ellipse.getX(), F(1.1));
  assert.equal(ellipse.getWidth(), F(3.3));
  const bounds = ellipse.getBounds2D();
  assert.ok(bounds instanceof Rectangle2D.Float);
  assert.deepEqual([bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()], [F(1.1), F(2.2), F(3.3), F(4.4)]);
});

// Path2D.Double (added at the switch for defect 594): a path of doubles. Expected values printed by OpenJDK 21 (java P3.java: one Path2D.Double
// of a move, line, quad, cubic, close and a second subpath, read back with currentSegment(double[]), turned, cloned, copied, built from a shape,
// hit-tested and appended to).
const { Path2D, AffineTransform, Line2D, Point2D } = java.awt.geom;

function dumped(shape, at = null) {
  const out = [];
  const c = [0, 0, 0, 0, 0, 0];
  for (const it = shape.getPathIterator(at); !it.isDone(); it.next()) {
    const type = it.currentSegment(c);
    out.push([type, ...c.slice(0, [2, 2, 4, 6, 0][type])].join(','));
  }
  return out.join(' ');
}

function sample() {
  const p = new Path2D.Double(Path2D.WIND_EVEN_ODD, 1); // one segment of room: the arrays grow
  p.moveTo(0.1, 0.2);
  p.lineTo(10.3, 0.7);
  p.quadTo(12.1, 5.2, 8.8, 9.9);
  p.curveTo(7.7, 12.2, 1.1, 13.3, 0.4, 6.6);
  p.closePath();
  p.moveTo(20.5, 20.5);
  p.lineTo(30.25, 20.5);
  p.lineTo(30.25, 30.75);
  return p;
}
const SAMPLE = '0,0.1,0.2 1,10.3,0.7 2,12.1,5.2,8.8,9.9 3,7.7,12.2,1.1,13.3,0.4,6.6 4 0,20.5,20.5 1,30.25,20.5 1,30.25,30.75';

test('Path2D.Double keeps its coordinates as doubles through the iterator, the winding rule and the current point', () => {
  const p = sample();
  assert.equal(dumped(p), SAMPLE);
  assert.equal(p.getWindingRule(), Path2D.WIND_EVEN_ODD);
  assert.deepEqual([p.getCurrentPoint().getX(), p.getCurrentPoint().getY()], [30.25, 30.75]);
  assert.equal(dumped(p, AffineTransform.getRotateInstance(0.3, 1.5, 2.5)),
    '0,0.8422253905452326,-0.11100221431476906 1,10.438897476295747,3.3809721381936972 2,10.828662226745807,8.211922711249336,6.287106841323012,11.726787528157264 '
    + '3,4.5565402279637635,13.598989225818682,-2.0737528275927097,12.699425999892009,-0.7625029853496584,6.091807378087511 4 '
    + '0,14.332029573482403,25.310940730826356 1,23.64656034245706,28.192262745774418 1,20.61747822417833,37.984461759311884');
  const bounds = p.getBounds2D();
  assert.deepEqual([bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()], [0.1, 0.2, 30.15, 30.55]);
});

test('Path2D.Double clones, copies, is built from a shape and is turned as Java does', () => {
  const p = sample();
  const clone = p.clone();
  assert.ok(clone instanceof Path2D.Double);
  clone.moveTo(5.5, 5.5);
  assert.equal(dumped(clone), SAMPLE + ' 0,5.5,5.5');
  assert.equal(dumped(p), SAMPLE);
  assert.equal(dumped(new Path2D.Double(p)), SAMPLE);
  assert.equal(dumped(new Path2D.Double(new java.awt.geom.Rectangle2D.Double(0.1, 0.2, 3.3, 4.4))),
    '0,0.1,0.2 1,3.4,0.2 1,3.4,4.6000000000000005 1,0.1,4.6000000000000005 1,0.1,0.2 4');
  assert.equal(dumped(p.createTransformedShape(AffineTransform.getTranslateInstance(0.1, 0.3))),
    '0,0.2,0.5 1,10.4,1 2,12.2,5.5,8.9,10.200000000000001 3,7.8,12.5,1.2000000000000002,13.600000000000001,0.5,6.8999999999999995 4 0,20.6,20.8 1,30.35,20.8 1,30.35,31.05');
});

test('Path2D.Double contains and intersects as Java does', () => {
  const p = sample();
  assert.deepEqual([p.contains(5.0, 5.0), p.contains(0.05, 0.05), p.contains(2.0, 2.0, 1.5, 1.5), p.intersects(9.0, 9.0, 1.0, 1.0),
    p.intersects(-5.0, -5.0, 1.0, 1.0), p.contains(new Point2D.Double(5, 5))], [true, false, true, true, false, true]);
});

test('Path2D.Double appends shapes, joining the first move to; resets; and refuses a line with no move to before it', () => {
  const u = new Path2D.Double();
  u.moveTo(1.1, 1.1);
  u.append(new Line2D.Double(1.1, 1.1, 2.2, 3.3), true);
  u.append(new Line2D.Double(5.5, 5.5, 6.6, 7.7), true);
  u.closePath();
  u.append(new java.awt.geom.Rectangle2D.Double(0.5, 0.5, 1.5, 2.5), true);
  assert.equal(dumped(u), '0,1.1,1.1 1,2.2,3.3 1,5.5,5.5 1,6.6,7.7 4 1,0.5,0.5 1,2,0.5 1,2,3 1,0.5,3 1,0.5,0.5 4');
  u.reset();
  assert.equal(u.getCurrentPoint(), null);
  assert.throws(() => new Path2D.Double().lineTo(1, 1), (e) => e.message === 'missing initial moveto in path definition');
  const grown = new Path2D.Double(Path2D.WIND_NON_ZERO, 1);
  for (let i = 0; i < 6; i++) { if (i === 0) grown.moveTo(0.1, 0.1); else grown.lineTo(i * 1.1, i * 0.7); }
  assert.equal(dumped(grown), '0,0.1,0.1 1,1.1,0.7 1,2.2,1.4 1,3.3000000000000003,2.0999999999999996 1,4.4,2.8 1,5.5,3.5');
});

test('Path2D.Double: a move to after a move to replaces it, open subpaths are judged as Java does, an empty path holds nothing, quads and cubics append', () => {
  // printed by OpenJDK 21 (java P5.java)
  const m = new Path2D.Double();
  m.moveTo(1.5, 1.5);
  m.moveTo(2.5, 3.5);
  assert.equal(dumped(m), '0,2.5,3.5');
  const o = new Path2D.Double();
  o.moveTo(0, 0);
  o.lineTo(10, 0);
  o.lineTo(10, 10);
  o.moveTo(20, 20);
  o.lineTo(30, 20);
  o.lineTo(30, 30);
  assert.deepEqual([o.contains(9.0, 1.0), o.contains(1.0, 9.0), o.contains(29.0, 21.0), o.contains(21.0, 29.0), o.contains(9.0, 0.5, 0.5, 0.25),
    o.contains(21.0, 28.0, 0.5, 0.5), o.intersects(4.0, 0.5, 1.0, 1.0), o.intersects(1.0, 8.0, 1.0, 1.0), o.intersects(24.0, 19.0, 1.0, 3.0),
    o.intersects(22.0, 28.0, 1.0, 1.0)], [true, false, true, false, true, false, true, false, true, false]);
  const e = new Path2D.Double();
  assert.deepEqual([e.contains(0.0, 0.0), e.contains(0.0, 0.0, 1.0, 1.0), e.intersects(0.0, 0.0, 1.0, 1.0)], [false, false, false]);
  const src = new Path2D.Double();
  src.moveTo(0.1, 0.2);
  src.quadTo(1.1, 2.2, 3.3, 4.4);
  src.curveTo(5.5, 6.6, 7.7, 8.8, 9.9, 10.1);
  const d = new Path2D.Double();
  d.append(src, false);
  assert.equal(dumped(d), '0,0.1,0.2 2,1.1,2.2,3.3,4.4 3,5.5,6.6,7.7,8.8,9.9,10.1');
});
