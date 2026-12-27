// Defects 595-600 of the libraries wave, plan 2, Task 6 (the switch from geom.js and the old stroke script to our classes): what the core and the page
// reach and the old scripts got wrong. Expected values: OpenJDK 21, printed by it (java P2.java: a GeneralPath(moveTo(10, 20),
// curveTo(80, -30, -20, 90, 60, 40)) and its Area, an Ellipse2D.Float(1.1f, 2.2f, 3.3f, 4.4f)). Defect 594 (the stroked outline is a
// GeomPath2D.Double) is in stroke.test.mjs, next to the stroker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore, pageArray } from '../../support/core.mjs';

const page = loadCore();
const { GeneralPath, Area, Ellipse2D, Rectangle2D, Arc2D } = page;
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

// GeomPath2D.Double (added at the switch for defect 594): a path of doubles. Expected values printed by OpenJDK 21 (java P3.java: one GeomPath2D.Double
// of a move, line, quad, cubic, close and a second subpath, read back with currentSegment(double[]), turned, cloned, copied, built from a shape,
// hit-tested and appended to).
const { GeomPath2D, AffineTransform, Line2D, Point2D } = page;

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
  const p = new GeomPath2D.Double(GeomPath2D.WIND_EVEN_ODD, 1); // one segment of room: the arrays grow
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

test('GeomPath2D.Double keeps its coordinates as doubles through the iterator, the winding rule and the current point', () => {
  const p = sample();
  assert.equal(dumped(p), SAMPLE);
  assert.equal(p.getWindingRule(), GeomPath2D.WIND_EVEN_ODD);
  assert.deepEqual([p.getCurrentPoint().getX(), p.getCurrentPoint().getY()], [30.25, 30.75]);
  assert.equal(dumped(p, AffineTransform.getRotateInstance(0.3, 1.5, 2.5)),
    '0,0.8422253905452326,-0.11100221431476906 1,10.438897476295747,3.3809721381936972 2,10.828662226745807,8.211922711249336,6.287106841323012,11.726787528157264 '
    + '3,4.5565402279637635,13.598989225818682,-2.0737528275927097,12.699425999892009,-0.7625029853496584,6.091807378087511 4 '
    + '0,14.332029573482403,25.310940730826356 1,23.64656034245706,28.192262745774418 1,20.61747822417833,37.984461759311884');
  const bounds = p.getBounds2D();
  assert.deepEqual([bounds.getX(), bounds.getY(), bounds.getWidth(), bounds.getHeight()], [0.1, 0.2, 30.15, 30.55]);
});

test('GeomPath2D.Double clones, copies, is built from a shape and is turned as Java does', () => {
  const p = sample();
  const clone = p.clone();
  assert.ok(clone instanceof GeomPath2D.Double);
  clone.moveTo(5.5, 5.5);
  assert.equal(dumped(clone), SAMPLE + ' 0,5.5,5.5');
  assert.equal(dumped(p), SAMPLE);
  assert.equal(dumped(new GeomPath2D.Double(p)), SAMPLE);
  assert.equal(dumped(new GeomPath2D.Double(new Rectangle2D.Double(0.1, 0.2, 3.3, 4.4))),
    '0,0.1,0.2 1,3.4,0.2 1,3.4,4.6000000000000005 1,0.1,4.6000000000000005 1,0.1,0.2 4');
  assert.equal(dumped(p.createTransformedShape(AffineTransform.getTranslateInstance(0.1, 0.3))),
    '0,0.2,0.5 1,10.4,1 2,12.2,5.5,8.9,10.200000000000001 3,7.8,12.5,1.2000000000000002,13.600000000000001,0.5,6.8999999999999995 4 0,20.6,20.8 1,30.35,20.8 1,30.35,31.05');
});

test('GeomPath2D.Double contains and intersects as Java does', () => {
  const p = sample();
  assert.deepEqual([p.contains(5.0, 5.0), p.contains(0.05, 0.05), p.contains(2.0, 2.0, 1.5, 1.5), p.intersects(9.0, 9.0, 1.0, 1.0),
    p.intersects(-5.0, -5.0, 1.0, 1.0), p.contains(new Point2D.Double(5, 5))], [true, false, true, true, false, true]);
});

test('GeomPath2D.Double appends shapes, joining the first move to; resets; and refuses a line with no move to before it', () => {
  const u = new GeomPath2D.Double();
  u.moveTo(1.1, 1.1);
  u.append(new Line2D.Double(1.1, 1.1, 2.2, 3.3), true);
  u.append(new Line2D.Double(5.5, 5.5, 6.6, 7.7), true);
  u.closePath();
  u.append(new Rectangle2D.Double(0.5, 0.5, 1.5, 2.5), true);
  assert.equal(dumped(u), '0,1.1,1.1 1,2.2,3.3 1,5.5,5.5 1,6.6,7.7 4 1,0.5,0.5 1,2,0.5 1,2,3 1,0.5,3 1,0.5,0.5 4');
  u.reset();
  assert.equal(u.getCurrentPoint(), null);
  assert.throws(() => new GeomPath2D.Double().lineTo(1, 1), (e) => e.message === 'missing initial moveto in path definition');
  const grown = new GeomPath2D.Double(GeomPath2D.WIND_NON_ZERO, 1);
  for (let i = 0; i < 6; i++) { if (i === 0) grown.moveTo(0.1, 0.1); else grown.lineTo(i * 1.1, i * 0.7); }
  assert.equal(dumped(grown), '0,0.1,0.1 1,1.1,0.7 1,2.2,1.4 1,3.3000000000000003,2.0999999999999996 1,4.4,2.8 1,5.5,3.5');
});

test('GeomPath2D.Double: a move to after a move to replaces it, open subpaths are judged as Java does, an empty path holds nothing, quads and cubics append', () => {
  // printed by OpenJDK 21 (java P5.java)
  const m = new GeomPath2D.Double();
  m.moveTo(1.5, 1.5);
  m.moveTo(2.5, 3.5);
  assert.equal(dumped(m), '0,2.5,3.5');
  const o = new GeomPath2D.Double();
  o.moveTo(0, 0);
  o.lineTo(10, 0);
  o.lineTo(10, 10);
  o.moveTo(20, 20);
  o.lineTo(30, 20);
  o.lineTo(30, 30);
  assert.deepEqual([o.contains(9.0, 1.0), o.contains(1.0, 9.0), o.contains(29.0, 21.0), o.contains(21.0, 29.0), o.contains(9.0, 0.5, 0.5, 0.25),
    o.contains(21.0, 28.0, 0.5, 0.5), o.intersects(4.0, 0.5, 1.0, 1.0), o.intersects(1.0, 8.0, 1.0, 1.0), o.intersects(24.0, 19.0, 1.0, 3.0),
    o.intersects(22.0, 28.0, 1.0, 1.0)], [true, false, true, false, true, false, true, false, true, false]);
  const e = new GeomPath2D.Double();
  assert.deepEqual([e.contains(0.0, 0.0), e.contains(0.0, 0.0, 1.0, 1.0), e.intersects(0.0, 0.0, 1.0, 1.0)], [false, false, false]);
  const src = new GeomPath2D.Double();
  src.moveTo(0.1, 0.2);
  src.quadTo(1.1, 2.2, 3.3, 4.4);
  src.curveTo(5.5, 6.6, 7.7, 8.8, 9.9, 10.1);
  const d = new GeomPath2D.Double();
  d.append(src, false);
  assert.equal(dumped(d), '0,0.1,0.2 2,1.1,2.2,3.3,4.4 3,5.5,6.6,7.7,8.8,9.9,10.1');
});

// Defects 597 to 599 (fix round 1 of Task 6). Expected values: OpenJDK 21's own output (the bits of each double, `Double.doubleToRawLongBits` of
// the segments of the path iterator; programs Cam.java and Q.java), never from our code.
const HEX = new DataView(new ArrayBuffer(8));
function hexSegments(shape) {
  const out = [];
  const c = [0, 0, 0, 0, 0, 0];
  for (const it = shape.getPathIterator(null); !it.isDone(); it.next()) {
    const type = it.currentSegment(c);
    out.push([type, ...c.slice(0, [2, 2, 4, 6, 0][type]).map((v) => { HEX.setFloat64(0, v); return HEX.getBigUint64(0).toString(16).padStart(16, '0'); })].join(' '));
  }
  return out;
}

// Curve.fairlyClose is 1E-8 in JDK 21 (Curve.java:1045-1065, used by Curve.compareTo when two curves are not lines); the old library had 1E-10.
// The page builds PlanComponent.CAMERA_HUMAN_BODY (PlanShapes.CAMERA_HUMAN_BODY since the conversion; the base's PlanComponent.js:304-308) as the Area of three overlapping Ellipse2D.Float: the sweep compares
// their curves, so the outline moves with the tolerance (12 of its 22 segments in the old library).
const CAMERA_BODY = [
  '0 0000000000000000 bfdb333340000000',
  '3 bfc20ceb45dc4515 bfdb333340000000 bfd12d84838fb91a bfd8062e030ce0f5 bfd6fecd25bc652a bfd2ea5b20f81b14',
  '1 bfd6fecd25b14c4c bfd2ea5b20f81b14',
  '3 bfd76cf732ea2a24 bfd31a3d58ead672 bfd7de46dc8541bf bfd3333340000000 bfd851eb80000000 bfd3333340000000',
  '3 bfdc8fc180000000 bfd3333340000000 bfe0000000000000 bfc5352e20000000 bfe0000000000000 0000000000000000',
  '3 bfe0000000000000 3efd7f81eb6f5219 bfdffffffc8c1daf 3f0d7f6bfc355c08 bfdffffff5a46dd7 3f161f8088a1dec8',
  '1 bfdffffffb02d18f 3f161f8088a1dec8',
  '3 bfdfffb379f69f7f 3fc536acb3ea2f45 bfdc8f924d798cb2 3fd3333340000000 bfd851eb80000000 3fd3333340000000',
  '3 bfd7de46dd6f0571 3fd3333340000000 bfd76cf734b4440c 3fd31a3d594fbfed bfd6fecd284d5db3 3fd2ea5b221a7c75',
  '1 bfd6fecd2471b981 3fd2ea5b221a7c75',
  '3 bfd12d84825acacb 3fd8062e0385394b bfc20ceb44864546 3fdb333340000000 0000000000000000 3fdb333340000000',
  '3 3fc20ceb44864546 3fdb333340000000 3fd12d84825acacb 3fd8062e0385394b 3fd6fecd2471b981 3fd2ea5b221a7c75',
  '1 3fd6fecd284d5db3 3fd2ea5b221a7c75',
  '3 3fd76cf734b4440c 3fd31a3d594fbfed 3fd7de46dd6f0571 3fd3333340000000 3fd851eb80000000 3fd3333340000000',
  '3 3fdc8f924d798cb2 3fd3333340000000 3fdfffb379f69f7f 3fc536acb3ea2f45 3fdffffffb02d18f 3f161f8088a1dec8',
  '1 3fdffffff5a46dd7 3f161f8088a1dec8',
  '3 3fdffffffc8c1daf 3f0d7f6bfc355c08 3fe0000000000000 3efd7f81eb6f5219 3fe0000000000000 0000000000000000',
  '3 3fe0000000000000 bfc5352e20000000 3fdc8fc180000000 bfd3333340000000 3fd851eb80000000 bfd3333340000000',
  '3 3fd7de46dc8541bf bfd3333340000000 3fd76cf732ea2a24 bfd31a3d58ead672 3fd6fecd25b14c4c bfd2ea5b20f81b14',
  '1 3fd6fecd25bc652a bfd2ea5b20f81b14',
  '3 3fd12d84838fb91a bfd8062e030ce0f5 3fc20ceb45dc4515 bfdb333340000000 0000000000000000 bfdb333340000000',
  '4',
];

test('defect 597: the Area of the camera body (three overlapping ellipses) is JDK 21\'s outline to the bit (fairlyClose 1E-8)', () => {
  const body = new GeneralPath();
  body.append(new Ellipse2D.Float(-0.5, -0.425, 1.0, 0.85), false);
  body.append(new Ellipse2D.Float(-0.5, -0.3, 0.24, 0.6), false);
  body.append(new Ellipse2D.Float(0.26, -0.3, 0.24, 0.6), false);
  assert.deepEqual(hexSegments(new Area(body)), CAMERA_BODY);
});

test('defect 598: the Area of a room with a NaN point is empty, as in JDK 21 (the old library threw a TypeError)', () => {
  // A home file can hold NaN in a room point (Float.parseFloat reads it) and Room.getShape feeds new Area(...) (Room.ts, Room3D, Ground3D).
  // JDK 21: new Area(path of (0,0) (4,NaN) (4,4)).isEmpty() is true and its iterator has no segment (AreaOp.pruneEdges returns an empty list).
  const points = pageArray(page, [pageArray(page, [0, 0]), pageArray(page, [4, NaN]), pageArray(page, [4, 4])]);
  const area = new Area(new page.Room(points).getShape());
  assert.equal(area.isEmpty(), true);
  assert.deepEqual(hexSegments(area), []);
});

test('defect 599: an Arc2D takes its angles to radians as JDK 21 does (angle * DEGREES_TO_RADIANS), not as the old library (angle * PI / 180)', () => {
  // The plan (PlanComponent.ts; the base's PlanComponent.js:5710) draws an Arc2D.Double with angles computed in radians and converted to degrees, so any angle comes in.
  assert.deepEqual(hexSegments(new Arc2D.Double(-1.7, -1.7, 3.4, 3.4, 37.3, 211.9, Arc2D.OPEN)), [
  '0 3ff5a30a7b2ae97b bff07b9e5158631c',
  '3 3fed48062b152422 bff9aaae0ee864d9 3fc4df52f7546025 bffd6ef09671b7ba bfe0c01491695270 bff9e0e55b29e7ad',
  '3 bff35bfef053de75 bff652da1fe2179f bffae71780094e00 bfe8719a16fef6ac bffb3105714f70f5 bfa5c5a1384eccc6',
  '3 bffb7af3629593ea 3fe5b8e5eff51d13 bff4739ac9b619b8 3ff553d782bc17bf bfe3515c91e6cab3 3ff96d60ce6e3ab7',
  ]);
});

// AreaOp.MAX_LINK_COUNT (1 024 pending links, AreaOp.java:410-416 in JDK 21) is reached when many shapes are added to one Area, as
// PlanController.getWallsArea and Ground3D do with the walls and pieces of a big home: the sweep consumes its subcurves mid-way and the outline
// is cut into 5 377 segments where the old library (JDK 8, no limit) gives 5 459 (the same region). Printed by OpenJDK 21 (M.java): the count
// and the bits of the sum of all coordinates in iterator order, of the Area of 1 100 pairs of overlapping rectangles added one by one.
test('defect 600: a large union follows JDK 21\'s link limit: its outline has JDK 21\'s segments (MAX_LINK_COUNT 1024)', () => {
  const area = new Area();
  for (let i = 0; i < 1100; i++) {
    const x = (i % 45) * 100;
    const y = Math.floor(i / 45) * 100;
    area.add(new Area(new Rectangle2D.Float(x, y, 105, 12)));
    area.add(new Area(new Rectangle2D.Float(x, y, 12, 105)));
  }
  const c = [0, 0, 0, 0, 0, 0];
  let count = 0;
  let sum = 0;
  for (const it = area.getPathIterator(null); !it.isDone(); it.next()) {
    const type = it.currentSegment(c);
    count++;
    for (let k = 0; k < [2, 2, 4, 6, 0][type]; k++) sum += c[k];
  }
  HEX.setFloat64(0, sum);
  assert.equal(count, 5377);
  assert.equal(HEX.getBigUint64(0).toString(16), '416d201240000000');
});
