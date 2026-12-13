// Unit tests of the base classes of java.awt.geom in our own TypeScript, sh3djs/src/core/lib/geom/ (libraries wave, plan 2, Task 1):
// Point2D, Line2D, Rectangle2D with their iterators and AffineTransform (without createTransformedShape, Task 2) and their exceptions.
// The expected values are what OpenJDK 21 prints: tests/unit/fixtures/geom/base.txt, whose "#" lines are the Java program
// (docs/TESTING.md, "The OpenJDK 21 harness"). playAll() below plays the same program on the staged TypeScript classes (loadGeom(): the
// build of sh3djs/tsconfig.geom.json, ruling L2-A), section by section, and each test compares one section with the fixture's. The Java
// program is the reference, line by line: where this file and the Java disagree, the Java is right.
// Doubles are compared as their bits (Double.doubleToLongBits); a Java float[] is a Float32Array of the page and a double[] an array.
//
// Not played, because the core reaches none of them: Dimension2D, the Java members of Rectangle2D, RectangularShape, Line2D and
// AffineTransform that no code of the core or of the page calls (setLine, setFrame(Point2D, Dimension2D), setFrameFromCenter, getBounds,
// the AffineTransform float[] constructors, getQuadrantRotateInstance, getShearInstance, preConcatenate, deltaTransform, equals' hashCode).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadGeom, loadOldGeom } from '../../support/geom.mjs';

const page = loadGeom();
const { AffineTransform, Line2D, PathIterator, Point2D, Rectangle2D, IllegalPathStateException, NoninvertibleTransformException } = page.java.awt.geom;
const Float32 = vm.runInContext('Float32Array', page);

const bits = new DataView(new ArrayBuffer(8));

/** Double.doubleToLongBits as the 16 hex digits Java's %016x prints (a NaN is always 7ff8000000000000). */
function d(v) {
  if (Number.isNaN(v)) {
    return '7ff8000000000000';
  }
  bits.setFloat64(0, v);
  return bits.getBigUint64(0).toString(16).padStart(16, '0');
}

const kind = (o) => o.constructor.__class;
const P = (q) => `${kind(q)} ${d(q.getX())} ${d(q.getY())}`;
const R = (r) => `${kind(r)} ${d(r.getX())} ${d(r.getY())} ${d(r.getWidth())} ${d(r.getHeight())}`;
const L = (l) => `${kind(l)} ${d(l.getX1())} ${d(l.getY1())} ${d(l.getX2())} ${d(l.getY2())}`;
const M = (t) => [t.getScaleX(), t.getShearY(), t.getShearX(), t.getScaleY(), t.getTranslateX(), t.getTranslateY()].map(d).join(' ');
const S = (t) => `${M(t)} | ${P(t.transform(new Point2D.Double(1.5, -2.5), null))} | ${t.getType()}`;
const f = (a) => Array.from(a, d).join(' ');
const f32 = (n) => new Float32(n);
const zeros = (n) => new Array(n).fill(0);
const tf = (a) => Float32.from(a);

function thrown(run) {
  try {
    run();
    return 'nothing';
  } catch (ex) {
    return `${ex.__classes[1]}: ${ex.message}`;
  }
}

const V = [[0.1, 0.2], [1 / 3.0, -2.5], [1e40, -1e-50], [NaN, 0], [-0.0, 0.0]];
const pf = (v) => new Point2D.Float(v[0], v[1]);
const pd = (v) => new Point2D.Double(v[0], v[1]);
const rf = (r) => new Rectangle2D.Float(r[0], r[1], r[2], r[3]);
const rd = (r) => new Rectangle2D.Double(r[0], r[1], r[2], r[3]);
const NB = 13;
const tb = (b) => (b ? 't' : 'f');

/** The sections of the fixture: the lines after each "== name" line, the "#" lines (the Java program) left out. */
function fixtureSections() {
  const sections = new Map();
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/geom/base.txt', import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('#') || line === '') {
      continue;
    }
    if (line.startsWith('== ')) {
      current = [];
      sections.set(line.slice(3), current);
    } else {
      current.push(line);
    }
  }
  return sections;
}

function playAll() {
  const out = new Map();
  let cur = [];
  const section = (name) => {
    cur = [];
    out.set(name, cur);
  };
  const p = (line) => cur.push(line);

  // constants
  section('constants');
  p(`WIND_EVEN_ODD=${PathIterator.WIND_EVEN_ODD} WIND_NON_ZERO=${PathIterator.WIND_NON_ZERO}`);
  p(`SEG_MOVETO=${PathIterator.SEG_MOVETO} SEG_LINETO=${PathIterator.SEG_LINETO} SEG_QUADTO=${PathIterator.SEG_QUADTO} SEG_CUBICTO=${PathIterator.SEG_CUBICTO} SEG_CLOSE=${PathIterator.SEG_CLOSE}`);
  p(`OUT_LEFT=${Rectangle2D.OUT_LEFT} OUT_TOP=${Rectangle2D.OUT_TOP} OUT_RIGHT=${Rectangle2D.OUT_RIGHT} OUT_BOTTOM=${Rectangle2D.OUT_BOTTOM}`);
  p(`TYPE_IDENTITY=${AffineTransform.TYPE_IDENTITY} TYPE_TRANSLATION=${AffineTransform.TYPE_TRANSLATION} TYPE_UNIFORM_SCALE=${AffineTransform.TYPE_UNIFORM_SCALE} TYPE_GENERAL_SCALE=${AffineTransform.TYPE_GENERAL_SCALE} TYPE_FLIP=${AffineTransform.TYPE_FLIP} TYPE_QUADRANT_ROTATION=${AffineTransform.TYPE_QUADRANT_ROTATION} TYPE_GENERAL_ROTATION=${AffineTransform.TYPE_GENERAL_ROTATION} TYPE_GENERAL_TRANSFORM=${AffineTransform.TYPE_GENERAL_TRANSFORM}`);

  // point2d
  section('point2d-construct');
  for (const v of V) {
    p(`float ${P(pf(v))}`);
    p(`double ${P(pd(v))}`);
  }
  p(`float default ${P(new Point2D.Float())}`);
  p(`double default ${P(new Point2D.Double())}`);
  section('point2d-setLocation');
  for (const v of V) {
    const a = new Point2D.Float();
    a.setLocation(v[0], v[1]);
    const b = new Point2D.Double();
    b.setLocation(v[0], v[1]);
    const c = new Point2D.Float();
    c.setLocation(pd(v));
    const e = new Point2D.Double();
    e.setLocation(pf(v));
    p(`${P(a)} | ${P(b)} | ${P(c)} | ${P(e)}`);
  }
  section('point2d-distance');
  for (const a of V) {
    for (const b of V) {
      const fa = pf(a);
      const da = pd(a);
      p(`${d(Point2D.distanceSq(a[0], a[1], b[0], b[1]))} ${d(Point2D.distance(a[0], a[1], b[0], b[1]))}`
        + ` | ${d(fa.distanceSq(b[0], b[1]))} ${d(fa.distance(b[0], b[1]))} ${d(fa.distanceSq(pd(b)))} ${d(fa.distance(pf(b)))}`
        + ` | ${d(da.distanceSq(b[0], b[1]))} ${d(da.distance(b[0], b[1]))} ${d(da.distanceSq(pf(b)))} ${d(da.distance(pd(b)))}`);
    }
  }
  section('point2d-equals');
  const points = [new Point2D.Float(0.1, 0.2), new Point2D.Double(Math.fround(0.1), Math.fround(0.2)), new Point2D.Double(0.1, 0.2), new Point2D.Float(NaN, 0),
    new Point2D.Double(NaN, 0), new Point2D.Float(-0, 0), new Point2D.Double(0.0, 0.0), null, 'a string'];
  for (const a of points) {
    if (!(a instanceof Point2D)) {
      continue;
    }
    p(points.map((b) => tb(a.equals(b))).join(''));
  }
  section('point2d-clone');
  const pc = new Point2D.Float(1.5, -2.5);
  const pcc = pc.clone();
  p(`${P(pcc)} ${pcc !== pc} ${pcc.equals(pc)}`);
  pcc.setLocation(9, 9);
  p(`${P(pc)} | ${P(pcc)}`);
  const pg = new Point2D.Double(1.5, -2.5);
  const ph = pg.clone();
  p(`${P(ph)} ${ph !== pg} ${ph.equals(pg)}`);
  ph.setLocation(9, 9);
  p(`${P(pg)} | ${P(ph)}`);

  // line2d
  const SEGMENTS = [[0, 0, 4, 2], [1, 1, 1, 1], [4, 2, 0, 0]];
  const POINTS = [[2, 1], [0, 0], [4, 2], [-2, -1], [6, 3], [2, 3], [2, -1], [1, 1], [1, 1.5], [5, 5], [0.1, 0.2]];
  section('line2d-construct');
  p(`${L(new Line2D.Float())} | ${L(new Line2D.Double())}`);
  for (const v of V) {
    p(`${L(new Line2D.Float(v[0], v[1], v[1], v[0]))} | ${L(new Line2D.Double(v[0], v[1], v[1], v[0]))} | ${L(new Line2D.Float(pd(v), pf(v)))} | ${L(new Line2D.Double(pf(v), pd(v)))}`);
  }
  section('line2d-points-bounds');
  for (const e of [[1.1, 2.2, 3.3, 4.4], [3.3, 4.4, 1.1, 2.2], [1.1, 4.4, 3.3, 2.2], [3.3, 2.2, 1.1, 4.4], [1.1, 2.2, 1.1, 2.2]]) {
    const a = new Line2D.Float(e[0], e[1], e[2], e[3]);
    const b = new Line2D.Double(e[0], e[1], e[2], e[3]);
    p(`${P(a.getP1())} ${P(a.getP2())} ${R(a.getBounds2D())} | ${P(b.getP1())} ${P(b.getP2())} ${R(b.getBounds2D())} | ${d(a.getX1())} ${d(a.getY1())} ${d(a.getX2())} ${d(a.getY2())}`);
  }
  section('line2d-relativeCCW');
  for (const s of SEGMENTS) {
    const l = new Line2D.Double(s[0], s[1], s[2], s[3]);
    for (const q of POINTS) {
      p(`${Line2D.relativeCCW(s[0], s[1], s[2], s[3], q[0], q[1])} ${l.relativeCCW(q[0], q[1])} ${l.relativeCCW(pd(q))}`);
    }
  }
  section('line2d-distances');
  for (const s of SEGMENTS) {
    const l = new Line2D.Float(s[0], s[1], s[2], s[3]);
    for (const q of POINTS) {
      p(`${d(Line2D.ptSegDistSq(s[0], s[1], s[2], s[3], q[0], q[1]))} ${d(Line2D.ptSegDist(s[0], s[1], s[2], s[3], q[0], q[1]))}`
        + ` ${d(Line2D.ptLineDistSq(s[0], s[1], s[2], s[3], q[0], q[1]))} ${d(Line2D.ptLineDist(s[0], s[1], s[2], s[3], q[0], q[1]))}`
        + ` | ${d(l.ptSegDistSq(q[0], q[1]))} ${d(l.ptSegDist(q[0], q[1]))} ${d(l.ptLineDistSq(q[0], q[1]))} ${d(l.ptLineDist(q[0], q[1]))}`
        + ` | ${d(l.ptSegDistSq(pd(q)))} ${d(l.ptSegDist(pd(q)))} ${d(l.ptLineDistSq(pd(q)))} ${d(l.ptLineDist(pd(q)))}`);
    }
  }
  section('line2d-rounding');
  for (const r of [[0.1, 0.2, 2.1915196388386593, 8.298737106999784, 0.8195060077421672, 2.9860556006284145],
    [0.1, 0.2, 1.179270139352958, 2.2718673869509756, 0.8099665285359157, 1.5629178114593514]]) {
    p(`${d(Line2D.ptSegDistSq(r[0], r[1], r[2], r[3], r[4], r[5]))} ${d(Line2D.ptLineDistSq(r[0], r[1], r[2], r[3], r[4], r[5]))}`);
  }
  section('line2d-intersect');
  for (const q of [[0, 0, 4, 4, 0, 4, 4, 0], [0, 0, 4, 4, 4, 4, 6, 2], [0, 0, 4, 4, 2, 2, 6, 6], [0, 0, 4, 4, 5, 5, 6, 6], [0, 0, 4, 4, 0, 1, 4, 5],
    [0, 0, 4, 4, 4, 4, 4, 4], [0, 0, 4, 4, 2, 2, 2, 2], [0, 0, 4, 0, 2, 1, 2, 3], [0, 0, 4, 0, 2, 0, 2, 3], [0, 0, 0, 0, 0, 0, 0, 0]]) {
    const a = new Line2D.Double(q[0], q[1], q[2], q[3]);
    const b = new Line2D.Float(q[4], q[5], q[6], q[7]);
    p(`${Line2D.linesIntersect(q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7])} ${a.intersectsLine(q[4], q[5], q[6], q[7])} ${a.intersectsLine(b)}`);
  }
  section('line2d-shape');
  const l0 = new Line2D.Double(0, 0, 4, 4);
  p(`${l0.contains(1, 1)} ${l0.contains(new Point2D.Double(1, 1))} ${l0.contains(0, 0, 4, 4)} ${l0.contains(new Rectangle2D.Double(0, 0, 4, 4))}`);
  const lines = [[-2, 2, 0, 0], [-2, 2, 2, -2], [0, 3, 2, 1], [0, 0, 4, 4], [1, 3, 4, 3], [0, 0, 0, 0]];
  for (const r of [[1, 2, 3, 4], [0, 0, 2, 2], [5, 5, 1, 1], [-1, -1, 1, 1], [2, 0, 2, 2], [0, 0, 0, 2], [1, 1, -1, 3], [4, 0, 2, 2]]) {
    let row = '';
    for (const e of lines) {
      const a = new Line2D.Float(e[0], e[1], e[2], e[3]);
      row += tb(a.intersects(r[0], r[1], r[2], r[3])) + tb(a.intersects(rf(r)));
    }
    p(row);
  }
  const tr = AffineTransform.getTranslateInstance(1.5, -2);
  const ro = AffineTransform.getRotateInstance(0.5, 1, 1);
  const iteratorRows = (shapes, transforms) => {
    for (const s of shapes) {
      for (const at of transforms) {
        const its = [s.getPathIterator(at), s.getPathIterator(at, 0.25)];
        for (const it of its) {
          let row = `${kind(s)} rule=${it.getWindingRule()}`;
          while (!it.isDone()) {
            const fc = f32(2);
            const dc = zeros(2);
            const t1 = it.currentSegment(fc);
            const t2 = it.currentSegment(dc);
            row += ` | ${t1}${t2} ${f(fc)} ${f(dc)}`;
            it.next();
          }
          row += ` | ${thrown(() => its[0].currentSegment(f32(2)))} ${thrown(() => its[0].currentSegment(zeros(2)))}`;
          p(row);
        }
      }
    }
  };
  section('line2d-iterator');
  iteratorRows([new Line2D.Double(0.1, 0.2, 3.3, 4.4), new Line2D.Float(0.1, 0.2, 3.3, 4.4)], [null, tr, ro]);
  section('line2d-clone');
  const cf = new Line2D.Float(1.5, 2.5, 3.5, 4.5);
  const cc = cf.clone();
  p(`${L(cc)} ${cc !== cf}`);
  cf.x1 = 9;
  p(`${L(cf)} | ${L(cc)}`);

  // rectangle2d
  const RECTS = [[0.1, 0.2, 0.3, 0.4], [1, 2, 3, 4], [-5.5, 7.25, 1e-3, 2e5], [0, 0, 0, 0], [1, 2, -1, 4], [1, 2, 3, -4], [1, 2, NaN, 4]];
  section('rect2d-construct');
  p(`${R(new Rectangle2D.Float())} | ${R(new Rectangle2D.Double())}`);
  const geometry = (a) => `${R(a)} ${a.isEmpty()} ${d(a.getMinX())} ${d(a.getMinY())} ${d(a.getMaxX())} ${d(a.getMaxY())} ${d(a.getCenterX())} ${d(a.getCenterY())}`;
  for (const r of RECTS) {
    p(`${geometry(rf(r))} | ${geometry(rd(r))}`);
  }
  section('rect2d-set');
  for (const r of RECTS) {
    const a = new Rectangle2D.Float();
    a.setRect(r[0], r[1], r[2], r[3]);
    const b = new Rectangle2D.Double();
    b.setRect(r[0], r[1], r[2], r[3]);
    const c = new Rectangle2D.Float();
    c.setRect(rd(r));
    const e = new Rectangle2D.Double();
    e.setRect(rf(r));
    const g = new Rectangle2D.Float();
    g.setFrame(r[0], r[1], r[2], r[3]);
    const h = new Rectangle2D.Double();
    h.setFrame(r[0], r[1], r[2], r[3]);
    p(`${R(a)} | ${R(b)} | ${R(c)} | ${R(e)} | ${R(g)} | ${R(h)}`);
  }
  section('rect2d-diagonal');
  for (const g of [[1.1, 2.2, 3.3, 4.4], [3.3, 2.2, 1.1, 4.4], [1.1, 4.4, 3.3, 2.2], [3.3, 4.4, 1.1, 2.2]]) {
    const a = new Rectangle2D.Float();
    a.setFrameFromDiagonal(g[0], g[1], g[2], g[3]);
    const b = new Rectangle2D.Double();
    b.setFrameFromDiagonal(g[0], g[1], g[2], g[3]);
    p(`${R(a)} | ${R(b)}`);
  }
  const subjects = [new Rectangle2D.Float(1, 2, 3, 4), new Rectangle2D.Double(1, 2, 3, 4), new Rectangle2D.Double(1, 2, 0, 4), new Rectangle2D.Float(1, 2, 3, -4)];
  section('rect2d-contains');
  for (const s of subjects) {
    let row = `${kind(s)} `;
    for (const y of [1.5, 2, 4, 6, 6.5]) {
      for (const x of [0.5, 1, 2.5, 4, 4.5]) {
        row += tb(s.contains(x, y));
      }
      row += ' ';
    }
    row += `${s.contains(new Point2D.Double(1, 2))}${s.contains(new Point2D.Float(4, 6))}${s.contains(new Point2D.Float(2, 3))}`;
    p(row);
  }
  const others = [[1, 2, 3, 4], [1.5, 2.5, 1, 1], [0, 0, 10, 10], [0, 0, 1, 2], [4, 6, 1, 1], [3.5, 5.5, 1, 1], [1, 2, 0, 1], [1, 2, 1, 0], [-1, 2, 2, 1], [2, 3, 3, 4], [1, 2, 3.0000001, 4]];
  for (const s of subjects) {
    let row = `${kind(s)} `;
    for (const o of others) {
      row += `${tb(s.contains(o[0], o[1], o[2], o[3]))}${tb(s.contains(rd(o)))}${tb(s.intersects(o[0], o[1], o[2], o[3]))}${tb(s.intersects(rf(o)))} `;
    }
    p(row);
  }
  section('rect2d-outcode');
  for (const s of subjects) {
    let row = `${kind(s)} `;
    for (const y of [1.5, 2, 4, 6, 6.5, NaN]) {
      for (const x of [0.5, 1, 2.5, 4, 4.5, NaN]) {
        row += `${s.outcode(x, y)},`;
      }
      row += ' ';
    }
    row += `${s.outcode(new Point2D.Double(0, 0))} ${s.outcode(new Point2D.Float(5, 7))}`;
    p(row);
  }
  section('rect2d-intersectsLine');
  const segs = [[0, 3, 2, 1], [2, 3, 3, 4], [0, 0, 5, 7], [-1, 3, 0, 4], [0, 0, 0, 9], [2, 0, 2, 9], [0, 3, 9, 3], [1, 2, 1, 2], [0, 0, 1, 2], [5, 8, 8, 5],
    [4, 6, 5, 7], [0, 6, 1, 7], [0, 7, 9, 2], [5, 3, 2.5, 9], [1, 0, 1, 9], [4, 0, 4, 9], [0, 2, 9, 2]];
  for (const s of subjects) {
    let row = `${kind(s)} `;
    for (const g of segs) {
      row += tb(s.intersectsLine(g[0], g[1], g[2], g[3])) + tb(s.intersectsLine(new Line2D.Double(g[0], g[1], g[2], g[3])));
    }
    p(row);
  }
  section('rect2d-intersection-union');
  for (const q of [[1, 2, 3, 4, 2, 3, 3, 4], [1, 2, 3, 4, 10, 20, 1, 1], [1, 2, 3, 4, 1, 2, 3, 4], [0.1, 0.2, 0.3, 0.4, 0.2, 0.1, 0.5, 0.25], [1, 2, 0, 0, 1, 2, 3, 4]]) {
    const a = q.slice(0, 4);
    const b = q.slice(4);
    const af = rf(a);
    const bf = rf(b);
    const ad = rd(a);
    const bd = rd(b);
    p(`${R(af.createIntersection(bf))} | ${R(af.createIntersection(bd))} | ${R(ad.createIntersection(bf))} | ${R(ad.createIntersection(bd))}`);
    p(`${R(af.createUnion(bf))} | ${R(af.createUnion(bd))} | ${R(ad.createUnion(bf))} | ${R(ad.createUnion(bd))}`);
    const df = new Rectangle2D.Float();
    const dd = new Rectangle2D.Double();
    Rectangle2D.intersect(af, bd, df);
    Rectangle2D.intersect(ad, bf, dd);
    const uf = new Rectangle2D.Float();
    const ud = new Rectangle2D.Double();
    Rectangle2D.union(af, bd, uf);
    Rectangle2D.union(ad, bf, ud);
    p(`${R(df)} | ${R(dd)} | ${R(uf)} | ${R(ud)}`);
  }
  section('rect2d-add');
  const rfa = new Rectangle2D.Float(1, 2, 0, 0);
  const rda = new Rectangle2D.Double(1, 2, 0, 0);
  for (const a of [[5.5, 6.5], [-1.1, 2], [3, -7.7], [2, 2]]) {
    rfa.add(a[0], a[1]);
    rda.add(a[0], a[1]);
    p(`${R(rfa)} | ${R(rda)}`);
  }
  rfa.add(new Point2D.Double(10.1, 11.1));
  rda.add(new Point2D.Float(10.1, 11.1));
  p(`${R(rfa)} | ${R(rda)}`);
  rfa.add(new Rectangle2D.Double(-20.2, -30.3, 1, 2));
  rda.add(new Rectangle2D.Float(-20.2, -30.3, 1, 2));
  p(`${R(rfa)} | ${R(rda)}`);
  section('rect2d-equals-clone-bounds');
  const same = [rf(RECTS[0]), rd(RECTS[0]), new Rectangle2D.Double(Math.fround(0.1), Math.fround(0.2), Math.fround(0.3), Math.fround(0.4)), rf(RECTS[1]), rd(RECTS[1]), rf(RECTS[6]), rd(RECTS[6])];
  for (const a of same) {
    p(same.map((b) => tb(a.equals(b))).join('') + tb(a.equals(null)) + tb(a.equals('a')) + tb(a.equals(a)));
  }
  const rcf = rf(RECTS[0]);
  const rcl = rcf.clone();
  p(`${R(rcl)} ${rcl !== rcf} ${rcl.equals(rcf)}`);
  rcf.x = 9;
  p(`${R(rcf)} | ${R(rcl)} | ${R(rcf.getBounds2D())} | ${R(rd(RECTS[2]).getBounds2D())}`);
  section('rect2d-iterator');
  iteratorRows([rf(RECTS[0]), rd(RECTS[0]), rd(RECTS[1]), rf(RECTS[4]), rd(RECTS[5]), rd(RECTS[3])], [null, tr, ro, AffineTransform.getScaleInstance(2, 3)]);

  // affine transform
  const bases = () => [new AffineTransform(), AffineTransform.getTranslateInstance(2.5, -3), AffineTransform.getScaleInstance(2, 3),
    new AffineTransform(2.0, 0.0, 0.0, 4.0, 6.0, 8.0), new AffineTransform(0.0, 2.0, -3.0, 0.0, 0.0, 0.0), new AffineTransform(0.0, 2.0, -2.0, 0.0, 6.0, 8.0),
    AffineTransform.getRotateInstance(0.5), new AffineTransform(1.0, 2.0, 3.0, 4.0, 5.0, 6.0),
    new AffineTransform(1e200, 1e-300, 1e-300, 1e200, 0.0, 0.0), new AffineTransform(1e200, 1e-300, 1e-300, 1e200, 1.0, 1.0),
    new AffineTransform(0.0, 1.0, -1.0, 0.0, 0.0, 0.0), new AffineTransform(0.0, -1.0, 1.0, 0.0, 0.0, 0.0), AffineTransform.getScaleInstance(-1, -1)];
  const fresh = (i, typed) => {
    const t = bases()[i];
    if (typed) {
      t.getType();
    }
    return t;
  };
  section('affine-construct');
  for (const t of bases()) {
    p(S(t));
    p(S(new AffineTransform(t)));
  }
  p(S(new AffineTransform(Math.fround(1.5), 0, 0, Math.fround(1.5), Math.fround(0.1), Math.fround(0.2))));
  section('affine-instances');
  const thetas = [0, Math.PI / 2, -Math.PI / 2, Math.PI, 2 * Math.PI, 0.5, -0.7, 3 * Math.PI / 2, 1e-17];
  for (const th of thetas) {
    p(`${S(AffineTransform.getRotateInstance(th))} || ${S(AffineTransform.getRotateInstance(th, 1.5, -2))} || ${S(AffineTransform.getRotateInstance(th, 0, 0))}`);
  }
  p(`${S(AffineTransform.getTranslateInstance(0, 0))} || ${S(AffineTransform.getTranslateInstance(1.5, -2))} || ${S(AffineTransform.getTranslateInstance(0, 3))}`);
  p(`${S(AffineTransform.getScaleInstance(1, 1))} || ${S(AffineTransform.getScaleInstance(2, 3))} || ${S(AffineTransform.getScaleInstance(0, 0))} || ${S(AffineTransform.getScaleInstance(-1, -1))}`);

  section('affine-ops');
  const CANCEL = [[0, 0], [-2.5, 3], [0, 0], [-3, -2], [0, 0], [-4, 3], [0, 0], [1, -2], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
  const opThetas = [0, Math.PI / 2, -Math.PI / 2, Math.PI, 2 * Math.PI, 0.7];
  for (let typed = 0; typed < 2; typed++) {
    for (let bi = 0; bi < NB; bi++) {
      const ops = [
        ['translate0', (t) => t.translate(0, 0)],
        ['translate', (t) => t.translate(1.5, -2)],
        ['translateCancel', (t) => t.translate(CANCEL[bi][0], CANCEL[bi][1])],
        ['scale11', (t) => t.scale(1, 1)],
        ['scale', (t) => t.scale(2, 3)],
        ['scaleHalf', (t) => t.scale(0.5, 0.25)],
        ['scaleThird', (t) => t.scale(0.5, 1 / 3.0)],
        ['scaleZero', (t) => t.scale(0, 0)],
        ['scaleTiny', (t) => t.scale(1e-200, 1e-200)],
        ['shear0', (t) => t.shear(0, 0)],
        ['shear', (t) => t.shear(0.5, 0.25)],
        ['shearX', (t) => t.shear(0.5, 0)],
        ['shearY', (t) => t.shear(0, 0.25)],
        ['setToTranslation0', (t) => t.setToTranslation(0, 0)],
        ['setToTranslation', (t) => t.setToTranslation(1, 2)],
        ['setToScale11', (t) => t.setToScale(1, 1)],
        ['setToScale', (t) => t.setToScale(2, 3)],
        ['setTransform6', (t) => t.setTransform(1.0, 0.0, 0.0, 1.0, 0.0, 0.0)],
        ['setTransform6b', (t) => t.setTransform(1.0, 2.0, 3.0, 4.0, 0.0, 6.0)],
        ['setTransform', (t) => t.setTransform(AffineTransform.getRotateInstance(0.5, 1, 1))],
      ];
      for (const [name, op] of ops) {
        const t = fresh(bi, typed === 1);
        op(t);
        p(`${typed} ${bi} ${name} ${S(t)}`);
      }
      for (let k = 0; k < opThetas.length; k++) {
        const th = opThetas[k];
        const a = fresh(bi, typed === 1);
        a.rotate(th);
        const b = fresh(bi, typed === 1);
        b.rotate(th, 1.5, -2);
        const c = fresh(bi, typed === 1);
        c.setToRotation(th);
        const e = fresh(bi, typed === 1);
        e.setToRotation(th, 1.5, -2);
        const g = fresh(bi, typed === 1);
        g.setToRotation(th, 0, 0);
        p(`${typed} ${bi} rotate ${k} ${S(a)} || ${S(b)} || ${S(c)} || ${S(e)} || ${S(g)}`);
      }
    }
  }
  section('affine-rotate-cycle');
  for (let typed = 0; typed < 2; typed++) {
    for (let i = 0; i < NB; i++) {
      [Math.PI / 2, -Math.PI / 2, Math.PI].forEach((turn, k) => {
        const t = fresh(i, typed === 1);
        let row = `${typed} ${i} ${k}`;
        for (let n = 0; n < 4; n++) {
          t.rotate(turn);
          row += ` | ${S(t)}`;
        }
        p(row);
      });
    }
  }
  section('affine-concatenate');
  for (let typed = 0; typed < 2; typed++) {
    for (let i = 0; i < NB; i++) {
      for (let j = 0; j < NB; j++) {
        const t = fresh(i, typed === 1);
        t.concatenate(fresh(j, typed === 1));
        p(`${typed} ${i} ${j} ${S(t)}`);
      }
    }
  }
  let ct = AffineTransform.getScaleInstance(2, 4);
  ct.concatenate(AffineTransform.getScaleInstance(0.5, 0.25));
  p(`${S(ct)} ${ct.isIdentity()}`);
  ct = AffineTransform.getTranslateInstance(1, 2);
  ct.concatenate(AffineTransform.getTranslateInstance(-1, -2));
  p(`${S(ct)} ${ct.isIdentity()}`);
  section('affine-type');
  const c = 0.7648421872844885;
  const s = 0.644217687237691;
  const ms = [[1, 1, 1, 1], [c, s, -s, c], [2 * c, 2 * s, -2 * s, 2 * c], [c, s, -s, 2 * c], [c, s, s, -c], [2 * c, 2 * s, 2 * s, -2 * c], [c, s, s, -2 * c],
    [c, s, 2 * s, -c], [0, 1, -1, 0], [0, 2, -2, 0], [0, 2, -3, 0], [0, 1, 1, 0], [0, 1, 2, 0], [0, 2, 2, 0], [0, -1, 1, 0], [0, 0, 1, 0], [0, 1, 0, 0],
    [Number.MIN_VALUE, 1.0000000000000002, 1, -Number.MIN_VALUE], [2, 0, 0, 2], [2, 0, 0, 3], [-1, 0, 0, -1], [-2, 0, 0, -2], [-2, 0, 0, -3], [-1, 0, 0, 1], [-2, 0, 0, 2], [-2, 0, 0, 3], [0, 0, 0, 0], [1, 0, 0, 1], [1, 0, 0, 3]];
  ms.forEach((m, k) => {
    p(`${k} ${S(new AffineTransform(m[0], m[1], m[2], m[3], 0.0, 0.0))} || ${S(new AffineTransform(m[0], m[1], m[2], m[3], 3.0, 4.0))}`);
  });
  section('affine-inverse');
  for (let i = 0; i < NB; i++) {
    const inv = fresh(i, false).createInverse();
    const u = fresh(i, false);
    u.invert();
    p(`${i} ${S(inv)} || ${S(u)}`);
  }
  section('affine-noninvertible');
  const MIN = Number.MIN_VALUE;
  for (const m of [[0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 2, 3], [1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 2, 3], [0, 1, 0, 0, 0, 0], [0, 1, 0, 0, 2, 3],
    [0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 2, 3], [1, 2, 2, 4, 0, 0], [1, 2, 2, 4, 5, 6], [1, 0, 1, -0.0, 0, 0], [1, 0, 1, -0.0, 5, 6], [MIN, 0, 1, 1, 0, 0],
    [MIN, 0, 1, 1, 5, 6], [-MIN, 0, 1, 1, 0, 0], [-MIN, 0, 1, 1, 5, 6], [NaN, 0, 1, 1, 0, 0]]) {
    const t = new AffineTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const src = [1, 2, 3, 4];
    p(`${M(t)} | ${thrown(() => t.createInverse())} | ${thrown(() => new AffineTransform(t).invert())} | `
      + `${thrown(() => t.inverseTransform(new Point2D.Double(1, 2), null))} | ${thrown(() => t.inverseTransform(src, 0, zeros(4), 0, 2))}`);
  }
  section('affine-inverseTransform');
  for (let i = 0; i < NB; i++) {
    const t = fresh(i, false);
    const a = t.inverseTransform(new Point2D.Float(Math.fround(1.1), Math.fround(-2.2)), null);
    const b = t.inverseTransform(new Point2D.Double(1.1, -2.2), null);
    const df = new Point2D.Float();
    const dd = new Point2D.Double();
    const c2 = t.inverseTransform(new Point2D.Double(1.1, -2.2), df);
    const e = t.inverseTransform(new Point2D.Float(Math.fround(1.1), Math.fround(-2.2)), dd);
    const src = [0.1, 0.2, 1.7, -2.3, 142.857, 5.5];
    const dst = zeros(8);
    t.inverseTransform(src, 0, dst, 1, 3);
    const self = src.slice();
    t.inverseTransform(self, 0, self, 0, 3);
    const over = [0.1, 0.2, 1.7, -2.3, 142.857, 5.5, 9, 9];
    t.inverseTransform(over, 0, over, 2, 3);
    const back = [0.1, 0.2, 1.7, -2.3, 142.857, 5.5, 9, 9];
    t.inverseTransform(back, 2, back, 0, 3);
    p(`${i} ${P(a)} | ${P(b)} | ${P(c2)} ${c2 === df} | ${P(e)} ${e === dd} | ${f(dst)} | ${f(self)} | ${f(over)} | ${f(back)}`);
  }
  section('affine-transform-points');
  for (let i = 0; i < NB; i++) {
    const t = fresh(i, false);
    const df = new Point2D.Float();
    const dd = new Point2D.Double();
    const a = t.transform(new Point2D.Float(Math.fround(1.1), Math.fround(-2.2)), null);
    const b = t.transform(new Point2D.Double(1.1, -2.2), null);
    const c2 = t.transform(new Point2D.Double(1.1, -2.2), df);
    const e = t.transform(new Point2D.Float(Math.fround(1.1), Math.fround(-2.2)), dd);
    const same2 = new Point2D.Double(0.1, 0.2);
    const g = t.transform(same2, same2);
    p(`${i} ${P(a)} | ${P(b)} | ${P(c2)} ${c2 === df} | ${P(e)} ${e === dd} | ${P(g)} ${g === same2}`);
  }
  section('affine-transform-arrays');
  const src = [0.1, 0.2, 1.7, -2.3, 142.857, 5.5, -0.0, 1e-300];
  const srcF = tf(src);
  for (let i = 0; i < NB; i++) {
    const t = fresh(i, false);
    const ff = f32(8);
    t.transform(srcF, 0, ff, 0, 4);
    const dd = zeros(8);
    t.transform(src, 0, dd, 0, 4);
    const fd = zeros(8);
    t.transform(srcF, 0, fd, 0, 4);
    const df = f32(8);
    t.transform(src, 0, df, 0, 4);
    const part = zeros(8);
    t.transform(src, 2, part, 3, 2);
    p(`${i} ${f(ff)} | ${f(dd)} | ${f(fd)} | ${f(df)} | ${f(part)}`);
    const self = src.slice();
    t.transform(self, 0, self, 0, 4);
    const over = src.slice();
    t.transform(over, 0, over, 2, 3);
    const back = src.slice();
    t.transform(back, 2, back, 0, 3);
    const selfF = srcF.slice();
    t.transform(selfF, 0, selfF, 0, 4);
    const overF = srcF.slice();
    t.transform(overF, 0, overF, 2, 3);
    p(`${i} ${f(self)} | ${f(over)} | ${f(back)} | ${f(selfF)} | ${f(overF)}`);
  }
  section('affine-equals');
  const bs = bases();
  const nan = new AffineTransform(NaN, 0.0, 0.0, 1.0, 0.0, 0.0);
  const negZero = new AffineTransform(1.0, -0.0, -0.0, 1.0, -0.0, 0.0);
  for (const a of bs) {
    p(bs.map((b) => tb(a.equals(b))).join('') + tb(a.equals(new AffineTransform(a))) + tb(a.equals(null)) + tb(a.equals('a')) + tb(a.equals(negZero)));
  }
  p(`${nan.equals(nan)} ${nan.equals(new AffineTransform(NaN, 0.0, 0.0, 1.0, 0.0, 0.0))} ${nan.equals(bs[0])}`);
  section('affine-identity-clone');
  for (let i = 0; i < NB; i++) {
    const t = fresh(i, false);
    const copy = t.clone();
    copy.translate(1, 1);
    p(`${i} ${t.isIdentity()} ${S(copy)} ${M(t)}`);
  }
  const it = AffineTransform.getTranslateInstance(1, 2);
  it.translate(-1, -2);
  p(`${it.isIdentity()} ${S(it)}`);
  section('exceptions');
  const ips = new IllegalPathStateException(null);
  const ntx = new NoninvertibleTransformException('singular');
  p(`${ips.message} ${new IllegalPathStateException('a path').message} ${ips.__classes.includes('java.lang.RuntimeException')}`);
  p(`${ntx.message} ${ntx.__classes.includes('java.lang.RuntimeException')} ${ntx.__classes.includes('java.lang.Exception')}`);
  return out;
}

const played = playAll();
const fixture = fixtureSections();

test('the fixture and the played program have the same sections', () => {
  assert.deepEqual([...played.keys()], [...fixture.keys()]);
});

for (const [name, lines] of fixture) {
  test(`java.awt.geom ${name}`, () => {
    assert.deepEqual(played.get(name), lines);
  });
}

// L2-E: where the vendored geom.js (the library the page loads today) and OpenJDK 21 differ, recorded by the old library's own output.
// Each case names the Java value (the fixture) and what the old library answers; the new library is the Java's.
const old = loadOldGeom();
const oldGeom = old.java.awt.geom;

test('L2-E: the old iterator refuses a float[] (Float32Array); Java stores the coordinates rounded to floats', () => {
  const FloatArray = vm.runInContext('Float32Array', old);
  const oldIt = new oldGeom.Rectangle2D.Double(0.1, 0.2, 0.3, 0.4).getPathIterator(null);
  assert.throws(() => oldIt.currentSegment(new FloatArray(2)), /invalid overload/);
  // Java (fixture, rect2d-iterator: "float[]" then "double[]" of the same segment): the float[] holds float values
  const it = new Rectangle2D.Double(0.1, 0.2, 0.3, 0.4).getPathIterator(null);
  it.next();
  const coords = f32(2);
  it.currentSegment(coords);
  assert.equal(d(coords[0]), d(Math.fround(Math.fround(0.1) + Math.fround(0.3))));
});

test('L2-E: clone of the old library shares its fields through the prototype', () => {
  const original = new oldGeom.Point2D.Double(1.5, -2.5);
  const copy = original.clone();
  copy.setLocation(9, 9);
  assert.equal(original.getX(), 1.5);
  assert.equal(Object.getPrototypeOf(copy), original, 'old clone: Object.create(original), the prototype is the original');
  const fresh2 = new Point2D.Double(1.5, -2.5).clone();
  assert.equal(Object.getPrototypeOf(fresh2), Point2D.Double.prototype);
});

test('L2-E: the old Float classes keep doubles where Java stores floats (Point2D.Float, Rectangle2D.Float, Line2D.Float)', () => {
  assert.equal(new oldGeom.Point2D.Float(0.1, 0.2).getX(), 0.1);
  assert.equal(new oldGeom.Rectangle2D.Float(0.1, 0.2, 0.3, 0.4).getX(), 0.1);
  assert.equal(new oldGeom.Line2D.Float(0.1, 0.2, 3.3, 4.4).getX1(), 0.1);
  // Java (fixture, point2d-construct, rect2d-construct, line2d-construct): 3fb99999a0000000, the float 0.1 widened
  assert.equal(d(new Point2D.Float(0.1, 0.2).getX()), '3fb99999a0000000');
  assert.equal(d(new Rectangle2D.Float(0.1, 0.2, 0.3, 0.4).getX()), '3fb99999a0000000');
  assert.equal(d(new Line2D.Float(0.1, 0.2, 3.3, 4.4).getX1()), '3fb99999a0000000');
});

test('L2-E: the old NoninvertibleTransformException prints JavaScript numbers; Java prints Double.toString', () => {
  const singular = new oldGeom.AffineTransform(Number.MIN_VALUE, 0, 1, 1, 0, 0);
  assert.throws(() => singular.createInverse(), { message: 'Determinant is 5e-324' });
  // Java (fixture, affine-noninvertible): "Determinant is 4.9E-324"
  assert.throws(() => new AffineTransform(Number.MIN_VALUE, 0, 1, 1, 0, 0).createInverse(), { message: 'Determinant is 4.9E-324' });
});

test('L2-E: the old AffineTransform.equals tells a NaN from itself; Java (fixture, affine-equals) does not', () => {
  const nan = new oldGeom.AffineTransform(NaN, 0, 0, 1, 0, 0);
  assert.equal(nan.equals(nan), false);
  assert.equal(new AffineTransform(NaN, 0, 0, 1, 0, 0).equals(new AffineTransform(NaN, 0, 0, 1, 0, 0)), true);
});
