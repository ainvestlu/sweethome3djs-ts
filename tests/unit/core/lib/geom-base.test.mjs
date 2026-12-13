// Unit tests of the base classes of java.awt.geom in our own TypeScript, sh3djs/src/core/lib/geom/ (libraries wave, plan 2, Task 1):
// Point2D, Line2D, Rectangle2D with their iterators and AffineTransform (without createTransformedShape, Task 2) and their exceptions.
// The expected values are what OpenJDK 21 prints: tests/unit/fixtures/geom/base.txt, whose "#" lines are the Java program
// (docs/TESTING.md, "The OpenJDK 21 harness"). play() below plays the same program on the staged TypeScript classes (loadGeom(): the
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

/**
 * Plays the Java program of the fixture on the classes of <code>ns</code> (a java.awt.geom namespace) and returns the lines of each section.
 * <code>arrays</code> makes the page's float[] and double[] (the old library takes plain arrays of its own realm).
 */
function play(ns, arrays) {
  const { AffineTransform, Line2D, PathIterator, Point2D, Rectangle2D, IllegalPathStateException } = ns;
  const { f32, zeros, tf, arr } = arrays;
  const P = (q) => `${kind(q)} ${d(q.getX())} ${d(q.getY())}`;
  const R = (r) => `${kind(r)} ${d(r.getX())} ${d(r.getY())} ${d(r.getWidth())} ${d(r.getHeight())}`;
  const L = (l) => `${kind(l)} ${d(l.getX1())} ${d(l.getY1())} ${d(l.getX2())} ${d(l.getY2())}`;
  const M = (t) => [t.getScaleX(), t.getShearY(), t.getShearX(), t.getScaleY(), t.getTranslateX(), t.getTranslateY()].map(d).join(' ');
  const S = (t) => `${M(t)} | ${P(t.transform(new Point2D.Double(1.5, -2.5), null))}`;
  const f = (a) => Array.from(a, d).join(' ');

  /** What the call returns, or `[X: message]` when it throws (L2-E records a throw as that call's result, the section goes on). */
function callOrThrows(run) {
  try {
    return run();
  } catch (ex) {
    return `[${ex.constructor.name}: ${ex.message}]`;
  }
}

function thrown(run) {
    try {
      run();
      return 'nothing';
    } catch (ex) {
      return `${ex.__classes ? ex.__classes[1] : ex.constructor.name}: ${ex.message}`;
    }
  }

  const V = [[0.1, 0.2], [1 / 3.0, -2.5], [1e40, -1e-50], [NaN, 0], [-0.0, 0.0]];
  const pf = (v) => new Point2D.Float(v[0], v[1]);
  const pd = (v) => new Point2D.Double(v[0], v[1]);
  const rf = (r) => new Rectangle2D.Float(r[0], r[1], r[2], r[3]);
  const rd = (r) => new Rectangle2D.Double(r[0], r[1], r[2], r[3]);

  const out = new Map();
  let cur = [];
  /** Runs one section: its lines go to out; an exception it throws is recorded as a line of the section (a staged class never throws one). */
  const section = (name, run) => {
    cur = [];
    out.set(name, cur);
    try {
      run();
    } catch (ex) {
      cur.push(`THROWS ${ex.constructor.name}: ${ex.message}`);
    }
  };
  const p = (line) => cur.push(line);

  const SEGMENTS = [[0, 0, 4, 2], [1, 1, 1, 1], [4, 2, 0, 0]];
  const POINTS = [[2, 1], [0, 0], [4, 2], [-2, -1], [6, 3], [2, 3], [2, -1], [1, 1], [1, 1.5], [5, 5], [0.1, 0.2]];
  let tr;
  try {
    tr = AffineTransform.getTranslateInstance(1.5, -2);
  } catch (ex) {
    // the sections that need it record their own failure
  }
  let ro;
  try {
    ro = AffineTransform.getRotateInstance(0.5, 1, 1);
  } catch (ex) {
    // the sections that need it record their own failure
  }
  let iteratorRows;
  try {
    iteratorRows = (shapes, transforms) => {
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
  } catch (ex) {
    // the sections that need it record their own failure
  }
  const RECTS = [[0.1, 0.2, 0.3, 0.4], [1, 2, 3, 4], [-5.5, 7.25, 1e-3, 2e5], [0, 0, 0, 0], [1, 2, -1, 4], [1, 2, 3, -4], [1, 2, NaN, 4]];
  let subjects;
  try {
    subjects = [new Rectangle2D.Float(1, 2, 3, 4), new Rectangle2D.Double(1, 2, 3, 4), new Rectangle2D.Double(1, 2, 0, 4), new Rectangle2D.Float(1, 2, 3, -4)];
  } catch (ex) {
    // the sections that need it record their own failure
  }
  let bases;
  try {
    bases = () => [new AffineTransform(), AffineTransform.getTranslateInstance(2.5, -3), AffineTransform.getScaleInstance(2, 3),
      new AffineTransform(2.0, 0.0, 0.0, 4.0, 6.0, 8.0), new AffineTransform(0.0, 2.0, -3.0, 0.0, 0.0, 0.0), new AffineTransform(0.0, 2.0, -2.0, 0.0, 6.0, 8.0),
      AffineTransform.getRotateInstance(0.5), new AffineTransform(1.0, 2.0, 3.0, 4.0, 5.0, 6.0),
      new AffineTransform(1e200, 1e-300, 1e-300, 1e200, 0.0, 0.0), new AffineTransform(1e200, 1e-300, 1e-300, 1e200, 1.0, 1.0),
      new AffineTransform(0.0, 1.0, -1.0, 0.0, 0.0, 0.0), new AffineTransform(0.0, -1.0, 1.0, 0.0, 0.0, 0.0), AffineTransform.getScaleInstance(-1, -1)];
  } catch (ex) {
    // the sections that need it record their own failure
  }
  let fresh;
  try {
    fresh = (i) => bases()[i];
  } catch (ex) {
    // the sections that need it record their own failure
  }

  section('constants', () => {
    p(`WIND_EVEN_ODD=${PathIterator.WIND_EVEN_ODD} WIND_NON_ZERO=${PathIterator.WIND_NON_ZERO}`);
    p(`SEG_MOVETO=${PathIterator.SEG_MOVETO} SEG_LINETO=${PathIterator.SEG_LINETO} SEG_QUADTO=${PathIterator.SEG_QUADTO} SEG_CUBICTO=${PathIterator.SEG_CUBICTO} SEG_CLOSE=${PathIterator.SEG_CLOSE}`);
    p(`OUT_LEFT=${Rectangle2D.OUT_LEFT} OUT_TOP=${Rectangle2D.OUT_TOP} OUT_RIGHT=${Rectangle2D.OUT_RIGHT} OUT_BOTTOM=${Rectangle2D.OUT_BOTTOM}`);

  });

  section('point2d-construct', () => {
    for (const v of V) {
      p(`float ${P(pf(v))}`);
      p(`double ${P(pd(v))}`);
    }
    p(`float default ${P(new Point2D.Float())}`);
    p(`double default ${P(new Point2D.Double())}`);
  });

  section('point2d-setLocation', () => {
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
  });

  section('point2d-distance', () => {
    for (const a of V) {
      for (const b of V) {
        p(`${d(Point2D.distanceSq(a[0], a[1], b[0], b[1]))} ${d(Point2D.distance(a[0], a[1], b[0], b[1]))}`);
      }
    }
  });

  section('point2d-equals', () => {
    const points = [new Point2D.Float(0.1, 0.2), new Point2D.Double(Math.fround(0.1), Math.fround(0.2)), new Point2D.Double(0.1, 0.2), new Point2D.Float(NaN, 0),
      new Point2D.Double(NaN, 0), new Point2D.Float(-0, 0), new Point2D.Double(0.0, 0.0), null, 'a string'];
    for (const a of points) {
      if (!(a instanceof Point2D)) {
        continue;
      }
      p(points.map((b) => callOrThrows(() => tb(a.equals(b)))).join(''));
    }
  });

  section('point2d-clone', () => {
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

  });

  section('line2d-construct', () => {
    p(`${L(new Line2D.Float())} | ${L(new Line2D.Double())}`);
    for (const v of V) {
      p(`${L(new Line2D.Float(v[0], v[1], v[1], v[0]))} | ${L(new Line2D.Double(v[0], v[1], v[1], v[0]))} | ${L(new Line2D.Float(pd(v), pf(v)))} | ${L(new Line2D.Double(pf(v), pd(v)))}`);
    }
  });

  section('line2d-points-bounds', () => {
    for (const e of [[1.1, 2.2, 3.3, 4.4], [3.3, 4.4, 1.1, 2.2], [1.1, 4.4, 3.3, 2.2], [3.3, 2.2, 1.1, 4.4], [1.1, 2.2, 1.1, 2.2]]) {
      const a = new Line2D.Float(e[0], e[1], e[2], e[3]);
      const b = new Line2D.Double(e[0], e[1], e[2], e[3]);
      p(`${R(a.getBounds2D())} | ${R(b.getBounds2D())} | ${d(a.getX1())} ${d(a.getY1())} ${d(a.getX2())} ${d(a.getY2())}`);
    }
  });

  section('line2d-relativeCCW', () => {
    for (const s of SEGMENTS) {
      const l = new Line2D.Double(s[0], s[1], s[2], s[3]);
      for (const q of POINTS) {
        p(`${Line2D.relativeCCW(s[0], s[1], s[2], s[3], q[0], q[1])} ${l.relativeCCW(q[0], q[1])} ${l.relativeCCW(pd(q))}`);
      }
    }
  });

  section('line2d-distances', () => {
    for (const s of SEGMENTS) {
      const l = new Line2D.Float(s[0], s[1], s[2], s[3]);
      for (const q of POINTS) {
        p(`${d(Line2D.ptSegDistSq(s[0], s[1], s[2], s[3], q[0], q[1]))} ${d(Line2D.ptSegDist(s[0], s[1], s[2], s[3], q[0], q[1]))}`
          + ` ${d(Line2D.ptLineDistSq(s[0], s[1], s[2], s[3], q[0], q[1]))} ${d(Line2D.ptLineDist(s[0], s[1], s[2], s[3], q[0], q[1]))}`
          + ` | ${d(l.ptSegDistSq(q[0], q[1]))} ${d(l.ptSegDist(q[0], q[1]))} ${d(l.ptLineDistSq(q[0], q[1]))} ${d(l.ptLineDist(q[0], q[1]))}`
          + ` | ${d(l.ptSegDistSq(pd(q)))} ${d(l.ptSegDist(pd(q)))} ${d(l.ptLineDistSq(pd(q)))} ${d(l.ptLineDist(pd(q)))}`);
      }
    }
  });

  section('line2d-rounding', () => {
    for (const r of [[0.1, 0.2, 2.1915196388386593, 8.298737106999784, 0.8195060077421672, 2.9860556006284145],
      [0.1, 0.2, 1.179270139352958, 2.2718673869509756, 0.8099665285359157, 1.5629178114593514]]) {
      p(`${d(Line2D.ptSegDistSq(r[0], r[1], r[2], r[3], r[4], r[5]))} ${d(Line2D.ptLineDistSq(r[0], r[1], r[2], r[3], r[4], r[5]))}`);
    }
  });

  section('line2d-shape', () => {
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
  });

  section('line2d-iterator', () => {
    iteratorRows([new Line2D.Double(0.1, 0.2, 3.3, 4.4), new Line2D.Float(0.1, 0.2, 3.3, 4.4)], [null, tr, ro]);
  });

  section('line2d-clone', () => {
    const cf = new Line2D.Float(1.5, 2.5, 3.5, 4.5);
    const cc = cf.clone();
    p(`${L(cc)} ${cc !== cf}`);
    cf.x1 = 9;
    p(`${L(cf)} | ${L(cc)}`);

  });

  section('rect2d-construct', () => {
    p(`${R(new Rectangle2D.Float())} | ${R(new Rectangle2D.Double())}`);
    const geometry = (a) => `${R(a)} ${a.isEmpty()} ${d(a.getMinX())} ${d(a.getMinY())} ${d(a.getMaxX())} ${d(a.getMaxY())} ${d(a.getCenterX())} ${d(a.getCenterY())}`;
    for (const r of RECTS) {
      p(`${geometry(rf(r))} | ${geometry(rd(r))}`);
    }
  });

  section('rect2d-set', () => {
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
  });

  section('rect2d-contains', () => {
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
  });

  section('rect2d-outcode', () => {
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
  });

  section('rect2d-intersectsLine', () => {
    const segs = [[0, 3, 2, 1], [2, 3, 3, 4], [0, 0, 5, 7], [-1, 3, 0, 4], [0, 0, 0, 9], [2, 0, 2, 9], [0, 3, 9, 3], [1, 2, 1, 2], [0, 0, 1, 2], [5, 8, 8, 5],
      [4, 6, 5, 7], [0, 6, 1, 7], [0, 7, 9, 2], [5, 3, 2.5, 9], [1, 0, 1, 9], [4, 0, 4, 9], [0, 2, 9, 2]];
    for (const s of subjects) {
      let row = `${kind(s)} `;
      for (const g of segs) {
        row += tb(s.intersectsLine(g[0], g[1], g[2], g[3]));
      }
      p(row);
    }
  });

  section('rect2d-add', () => {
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
  });

  section('rect2d-equals-clone-bounds', () => {
    const same = [rf(RECTS[0]), rd(RECTS[0]), new Rectangle2D.Double(Math.fround(0.1), Math.fround(0.2), Math.fround(0.3), Math.fround(0.4)), rf(RECTS[1]), rd(RECTS[1]), rf(RECTS[6]), rd(RECTS[6])];
    for (const a of same) {
      p(same.map((b) => tb(a.equals(b))).join('') + tb(a.equals(null)) + tb(a.equals('a')) + tb(a.equals(a)));
    }
    const rcf = rf(RECTS[0]);
    const rcl = rcf.clone();
    p(`${R(rcl)} ${rcl !== rcf} ${rcl.equals(rcf)}`);
    rcf.x = 9;
    p(`${R(rcf)} | ${R(rcl)} | ${R(rcf.getBounds2D())} | ${R(rd(RECTS[2]).getBounds2D())}`);
  });

  section('rect2d-iterator', () => {
    iteratorRows([rf(RECTS[0]), rd(RECTS[0]), rd(RECTS[1]), rf(RECTS[4]), rd(RECTS[5]), rd(RECTS[3])], [null, tr, ro, AffineTransform.getScaleInstance(2, 3)]);

  });

  section('affine-construct', () => {
    for (const t of bases()) {
      p(S(t));
      p(S(new AffineTransform(t)));
    }
    p(S(new AffineTransform(Math.fround(1.5), 0, 0, Math.fround(1.5), Math.fround(0.1), Math.fround(0.2))));
    p(`${S(new AffineTransform(1.0, 0.0, 0.0, 1.0, 5.0, 6.0))} | ${S(new AffineTransform(1.0, 0.0, 0.0, 1.0, 0.0, 0.0))} | ${S(new AffineTransform(2.0, 0.0, 0.0, 3.0, 0.0, 0.0))}`
      + ` | ${S(new AffineTransform(2.0, 0.0, 0.0, 3.0, 5.0, 6.0))} | ${S(new AffineTransform(0.0, 1.0, 1.0, 0.0, 0.0, 0.0))} | ${S(new AffineTransform(0.0, 1.0, 1.0, 0.0, 5.0, 6.0))}`
      + ` | ${S(new AffineTransform(1.0, 1.0, 1.0, 1.0, 0.0, 0.0))}`);
  });

  section('affine-instances', () => {
    const thetas = [0, Math.PI / 2, -Math.PI / 2, Math.PI, 2 * Math.PI, 0.5, -0.7, 3 * Math.PI / 2, 1e-17];
    for (const th of thetas) {
      p(`${S(AffineTransform.getRotateInstance(th))} || ${S(AffineTransform.getRotateInstance(th, 1.5, -2))} || ${S(AffineTransform.getRotateInstance(th, 0, 0))}`);
    }
    p(`${S(AffineTransform.getTranslateInstance(0, 0))} || ${S(AffineTransform.getTranslateInstance(1.5, -2))} || ${S(AffineTransform.getTranslateInstance(0, 3))}`);
    p(`${S(AffineTransform.getScaleInstance(1, 1))} || ${S(AffineTransform.getScaleInstance(2, 3))} || ${S(AffineTransform.getScaleInstance(0, 0))} || ${S(AffineTransform.getScaleInstance(-1, -1))}`);

  });

  section('affine-ops', () => {
    const CANCEL = [[0, 0], [-2.5, 3], [0, 0], [-3, -2], [0, 0], [-4, 3], [0, 0], [1, -2], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
    const opThetas = [0, Math.PI / 2, -Math.PI / 2, Math.PI, 2 * Math.PI, 0.7];
    {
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
          const t = fresh(bi);
          op(t);
          p(`${bi} ${name} ${S(t)}`);
        }
        for (let k = 0; k < opThetas.length; k++) {
          const th = opThetas[k];
          const a = fresh(bi);
          a.rotate(th);
          const b = fresh(bi);
          b.rotate(th, 1.5, -2);
          const c = fresh(bi);
          c.setToRotation(th);
          const e = fresh(bi);
          e.setToRotation(th, 1.5, -2);
          const g = fresh(bi);
          g.setToRotation(th, 0, 0);
          p(`${bi} rotate ${k} ${S(a)} || ${S(b)} || ${S(c)} || ${S(e)} || ${S(g)}`);
        }
      }
    }
  });

  section('affine-rotate-cycle', () => {
    {
      for (let i = 0; i < NB; i++) {
        [Math.PI / 2, -Math.PI / 2, Math.PI].forEach((turn, k) => {
          const t = fresh(i);
          let row = `${i} ${k}`;
          for (let n = 0; n < 4; n++) {
            t.rotate(turn);
            row += ` | ${S(t)}`;
          }
          p(row);
        });
      }
    }
  });

  section('affine-concatenate', () => {
    {
      for (let i = 0; i < NB; i++) {
        for (let j = 0; j < NB; j++) {
          const t = fresh(i);
          t.concatenate(fresh(j));
          p(`${i} ${j} ${S(t)}`);
        }
      }
    }
    let ct = AffineTransform.getScaleInstance(2, 4);
    ct.concatenate(AffineTransform.getScaleInstance(0.5, 0.25));
    p(S(ct));
    ct = AffineTransform.getTranslateInstance(1, 2);
    ct.concatenate(AffineTransform.getTranslateInstance(-1, -2));
    p(S(ct));
  });

  section('affine-transform-points', () => {
    for (let i = 0; i < NB; i++) {
      const t = fresh(i);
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
  });

  section('affine-transform-arrays', () => {
    const src = arr([0.1, 0.2, 1.7, -2.3, 142.857, 5.5, -0.0, 1e-300]);
    const srcF = tf(src);
    for (let i = 0; i < NB; i++) {
      const t = fresh(i);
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
      const self = arr(src);
      t.transform(self, 0, self, 0, 4);
      const over = arr(src);
      t.transform(over, 0, over, 2, 3);
      const back = arr(src);
      t.transform(back, 2, back, 0, 3);
      const selfF = tf(srcF);
      t.transform(selfF, 0, selfF, 0, 4);
      const overF = tf(srcF);
      t.transform(overF, 0, overF, 2, 3);
      p(`${i} ${f(self)} | ${f(over)} | ${f(back)} | ${f(selfF)} | ${f(overF)}`);
    }
  });

  section('affine-clone', () => {
    for (let i = 0; i < NB; i++) {
      const t = fresh(i);
      const copy = t.clone();
      copy.translate(1, 1);
      p(`${i} ${S(copy)} ${M(t)}`);
    }
  });

  section('exceptions', () => {
    const ips = new IllegalPathStateException(null);
    p(`${ips.message} ${new IllegalPathStateException('a path').message} ${ips.__classes.includes('java.lang.RuntimeException')}`);
  });

  return out;
}

const played = play(page.java.awt.geom, {
  f32: (n) => new Float32(n),
  zeros: (n) => new Array(n).fill(0),
  tf: (a) => Float32.from(a),
  arr: (a) => Array.from(a),
});
const fixture = fixtureSections();

test('the fixture and the played program have the same sections', () => {
  assert.deepEqual([...played.keys()], [...fixture.keys()]);
});

for (const [name, lines] of fixture) {
  test(`java.awt.geom ${name}`, () => {
    assert.deepEqual(played.get(name), lines);
  });
}


// L2-E: the same program, played on the vendored geom.js (the library the page loads today; loadOldGeom()), diffed against the fixture.
// It only records: it never asserts what geom.js returns. The differences (section, line, Java's line, geom.js's line) are printed as the
// test's diagnostic summary and, when L2E_OUT names a file, written there in full (the task report quotes them). A section the old library
// cannot finish ends with a line `THROWS <class>: <message>` (a method or an overload geom.js lacks). The old library takes plain arrays
// of its own realm for float[] and double[] and has no Float32Array: float[] values are made with Math.fround so that they are floats.
test('L2-E: where geom.js differs from OpenJDK 21 (recording only, never fails)', (t) => {
  const old = loadOldGeom();
  const makeArray = vm.runInContext('(function (n) { return new Array(n).fill(0); })', old);
  const fromArray = vm.runInContext('(function (a) { return Array.from(a); })', old);
  const recorded = play(old.java.awt.geom, {
    f32: makeArray,
    zeros: makeArray,
    tf: (a) => fromArray(Array.from(a, Math.fround)),
    arr: fromArray,
  });
  const rows = [];
  const summary = [];
  for (const [name, lines] of fixture) {
    const other = recorded.get(name) ?? [];
    let different = 0;
    for (let i = 0; i < Math.max(lines.length, other.length); i++) {
      if (lines[i] !== other[i]) {
        different++;
        rows.push(`${name} line ${i + 1}\n  java:    ${lines[i]}\n  geom.js: ${other[i]}`);
      }
    }
    summary.push(`${name}: ${different} of ${lines.length} lines differ`);
  }
  t.diagnostic(summary.join('\n'));
  if (process.env.L2E_OUT) {
    fs.writeFileSync(process.env.L2E_OUT, `${summary.join('\n')}\n\n${rows.join('\n')}\n`);
  }
});
