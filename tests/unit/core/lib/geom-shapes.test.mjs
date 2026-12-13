// Unit tests of Path2D (Path2D.Float and GeneralPath), FlatteningPathIterator, Ellipse2D.Float, Arc2D (Float and Double), CubicCurve2D.Float and the
// array statics of QuadCurve2D and CubicCurve2D in our own TypeScript, sh3djs/src/core/lib/geom/ (libraries wave, plan 2, Task 3). The expected values
// are what OpenJDK 21 prints: tests/unit/fixtures/geom/shapes.txt, whose "#" lines are the Java program (docs/TESTING.md, "The OpenJDK 21
// harness"). playAll() below plays the same program on the staged TypeScript classes (loadGeom(): the build of sh3djs/tsconfig.geom.json, ruling
// L2-A), section by section, and each test compares one section with the fixture's. The Java program is the reference, line by line: where this
// file and the Java disagree, the Java is right. Numbers are compared as their raw bits (Double.doubleToRawLongBits, Float.floatToRawIntBits); a
// NaN is printed as NaN. A Java float[] is a Float32Array and a double[] a number[]. Every printed line is a function: a throw while computing it
// becomes the line `threw <class>: <message>` (the numbers of the message as #).
//
// Not played, because nothing reaches them (ruling L2-T3-1): Path2D.Double and its iterators, AffineTransform.createTransformedShape, trimToSize,
// the static contains and intersects over a PathIterator, getBounds, the serialisation, Ellipse2D.Double, the unused constructors and setters of
// Ellipse2D and Arc2D, setArcByCenter, setArcByTangent, setAngleStart(Point2D), setAngles, hashCode and equals of Ellipse2D and Arc2D, the point
// getters, clone, the Point2D and CubicCurve2D forms of setCurve, solveCubic and the CubicCurve2D.Double and QuadCurve2D classes themselves
// (QuadCurve2D holds only its array statics and solveQuadratic), RoundRectangle2D and QuadIterator. A Path2D iterator read past its end is not
// specified (Java reads a stale cell): it is not played.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadGeom, loadOldGeom } from '../../support/geom.mjs';

const page = loadGeom();

const bits = new DataView(new ArrayBuffer(8));

/** Double.doubleToRawLongBits as the 16 hex digits Java's %016x prints; a NaN is printed as NaN. */
function d(v) {
  if (Number.isNaN(v)) {
    return 'NaN';
  }
  bits.setFloat64(0, v);
  return bits.getBigUint64(0).toString(16).padStart(16, '0');
}

/** Float.floatToRawIntBits as 8 hex digits; a NaN is printed as NaN. */
function f(v) {
  if (Number.isNaN(v)) {
    return 'NaN';
  }
  bits.setFloat32(0, v);
  return bits.getUint32(0).toString(16).padStart(8, '0');
}

const ds = (...a) => a.flat().map(d).join(' ');
const dn = (a, n) => Array.from(a).slice(0, n).map(d).join(' ');
const fn = (a, n) => Array.from(a).slice(0, n).map(f).join(' ');
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
const t = (b) => (b ? 't' : 'f');
const mask = (m) => m.replace(/-?[0-9]+(\.[0-9]+)?(E-?[0-9]+)?/g, '#');
const big = (x) => (x.length <= 400 ? x : `${x.length} ${sha(x)}`);
const N = [2, 2, 4, 6, 0];

const KNOWN = ['java.awt.geom.IllegalPathStateException', 'java.lang.IllegalArgumentException', 'java.util.NoSuchElementException'];

/** The Java class of a bridged exception: the first of the classes the program expects that its __classes lists, else its name. */
function className(ex) {
  const classes = ex.__classes ? Array.from(ex.__classes) : [];
  return KNOWN.find((name) => classes.includes(name)) ?? (classes.length > 0 ? classes[1] : ex.name);
}

const PATHS = [
  ['empty', ''], ['moveonly', 'M 3 3'], ['line', 'M 0 0 L 4 2'], ['square', 'M 0 0 L 4 0 L 4 4 L 0 4 Z'], ['triangle', 'M 0 0 L 4 1 L 2 5'],
  ['two', 'M 0 0 L 4 0 L 4 4 M 6 6 L 8 6 L 8 8 Z'], ['quadblob', 'M 0 2 Q 2 0 4 2 Q 2 4 0 2 Z'],
  ['cubicblob', 'M 0 2 C 0 -1 4 -1 4 2 C 4 5 0 5 0 2 Z'], ['mixed', 'M 1 1 L 5 1 Q 7 3 5 5 C 4 7 2 7 1 5 Z'],
  ['multi', 'M 0 0 L 3 0 L 3 3 Z M 1 1 L 2 1 L 2 2 Z M 5 5'], ['wind', 'M 0 0 L 4 4 L 4 0 L 0 4 Z'],
  ['cubicbulge', 'M 0 0 C 8 -6 -4 -6 4 0'], ['quadbulge', 'M 0 0 Q 6 -4 2 5'], ['inexact', 'M 0.1 0.2 L 1e-3 7.7 Q 0.3 0.7 1.1 2.2 L 3.3 1e5'],
  ['overflow', 'M 1e39 -1e39 L 2 3 L 3e38 4'], ['nan', 'M 0 0 L NaN 3 L 4 4'], ['closed', 'M 0 0 L 1 0 Z L 2 2'], ['closetwice', 'M 0 0 L 1 0 Z Z'],
  ['movemove', 'M 1 1 M 2 2 L 3 3 M 4 4 M 5 5'], ['ringcubic', 'M 0 0 C 6 0 6 6 0 6 C -6 6 -6 0 0 0 Z']
];

const XS = [-1, 0, 0.5, 1, 2, 2.5, 3, 4, 5, 7];
const YS = [-1, 0, 1, 2, 2.5, 3, 4, 5, 6, 8];
const RECTS = [
  [1, 1, 2, 2], [2, 1, 1, 2], [3, 1, 2, 2], [5, 1, 2, 2], [-2, 1, 2, 2], [1, 3, 2, 2], [1, -2, 2, 2], [0, 0, 4, 4], [0, 0, 1, 1], [4, 4, 2, 2],
  [1, 1, 0, 2], [3, 3, -2, -2], [2, 2, 2, 2], [1.5, 1.5, 1, 1], [0, 1, 8, 1], [-5, -5, 15, 15], [2, -1, 1, 7], [1, 2, 5, 0.5], [3.5, 0, 1, 6],
  [1, 2, NaN, 1]
];

/**
 * Plays the Java program of the fixture on the classes of one library: the new one (loadGeom) or, for ruling L2-E's record, the old one
 * (loadOldGeom, `old` true). `arrays` makes the page's float[] and double[] of the library's realm.
 */
function playAll(lib, old, arrays) {
  const { AffineTransform, Arc2D, CubicCurve2D, Ellipse2D, FlatteningPathIterator, GeneralPath, Line2D, Path2D, PathIterator, Point2D, QuadCurve2D, Rectangle2D } = lib.java.awt.geom;
  const { f32, zeros } = arrays;
  const out = new Map();
  let cur = [];
  const section = (name) => {
    cur = [];
    out.set(name, cur);
  };
  const p = (line) => {
    try {
      cur.push(line());
    } catch (ex) {
      cur.push(`threw ${className(ex)}: ${mask(String(ex.message))}`);
    }
  };
  const kind = (o) => o.constructor.__class;
  const R = (r) => `${kind(r)} ${ds(r.getX(), r.getY(), r.getWidth(), r.getHeight())}`;
  const P = (q) => (q === null ? 'null' : `${kind(q)} ${ds(q.getX(), q.getY())}`);

  /** The segments of an iterator, each read as a float[] then as a double[]. */
  const it = (pi) => {
    let s = `rule=${pi.getWindingRule()}`;
    while (!pi.isDone()) {
      const fc = f32(6);
      const dc = zeros(6);
      const t1 = pi.currentSegment(fc);
      const t2 = pi.currentSegment(dc);
      s += ` | ${t1}${t2 === t1 ? '' : `!${t2}`} F ${fn(fc, N[t1])} D ${dn(dc, N[t2])}`;
      pi.next();
    }
    return s;
  };
  const readPast = (pi) => {
    while (!pi.isDone()) {
      pi.next();
    }
    const attempt = (array) => {
      try {
        pi.currentSegment(array);
        return 'nothing';
      } catch (ex) {
        return `${className(ex)}: ${ex.message}`;
      }
    };
    return `${attempt(f32(6))} | ${attempt(zeros(6))}`;
  };

  const path = (spec, rule, general) => {
    const pa = general ? new GeneralPath(rule) : new Path2D.Float(rule);
    const tok = spec.trim() === '' ? [] : spec.trim().split(/ +/);
    let k = 0;
    while (k < tok.length) {
      const op = tok[k++];
      const n = op === 'M' || op === 'L' ? 2 : op === 'Q' ? 4 : op === 'C' ? 6 : 0;
      const c = [];
      for (let j = 0; j < n; j++) {
        c.push(Number(tok[k++]));
      }
      if (op === 'M') {
        pa.moveTo(c[0], c[1]);
      } else if (op === 'L') {
        pa.lineTo(c[0], c[1]);
      } else if (op === 'Q') {
        pa.quadTo(c[0], c[1], c[2], c[3]);
      } else if (op === 'C') {
        pa.curveTo(c[0], c[1], c[2], c[3], c[4], c[5]);
      } else {
        pa.closePath();
      }
    }
    return pa;
  };

  const TR = () => [null, AffineTransform.getTranslateInstance(1.5, -2), AffineTransform.getRotateInstance(0.5, 1, 1), AffineTransform.getScaleInstance(2, 3),
    new AffineTransform(1, 2, 3, 4, 5, 6), AffineTransform.getRotateInstance(Math.PI / 2), new AffineTransform(0.1, 0.2, -0.3, 0.4, 1e-3, 7.7)];

  const grid = (s) => {
    let b = '';
    for (const y of YS) {
      for (const x of XS) {
        b += t(s.contains(x, y));
      }
    }
    return b;
  };
  const rects = (s, form) => {
    let b = '';
    for (const r of RECTS) {
      const inside = form === 0 ? s.contains(r[0], r[1], r[2], r[3]) : s.contains(new Rectangle2D.Double(r[0], r[1], r[2], r[3]));
      const hits = form === 0 ? s.intersects(r[0], r[1], r[2], r[3]) : s.intersects(new Rectangle2D.Double(r[0], r[1], r[2], r[3]));
      b += t(inside) + t(hits);
    }
    return b;
  };
  const hit = (s) => `${grid(s)} ${rects(s, 0)} ${rects(s, 1)} ${t(s.contains(new Point2D.Double(2, 2)))}${t(s.contains(new Point2D.Float(0, 0)))}`
    + `${t(s.contains(NaN, 1))}${t(s.contains(1, Infinity))}${t(s.contains(-Infinity, NaN))}`;

  /** A hand-made PathIterator: what `append` reads from an iterator that is no shape's. */
  class Seq {
    constructor(rule, types, coords) {
      this.rule = rule;
      this.types = types;
      this.coords = coords;
      this.i = 0;
      this.c = 0;
    }

    getWindingRule() {
      return this.rule;
    }

    isDone() {
      return this.i >= this.types.length;
    }

    next() {
      this.c += N[this.types[this.i]];
      this.i++;
    }

    currentSegment(array) {
      for (let j = 0; j < N[this.types[this.i]]; j++) {
        array[j] = this.coords[this.c + j];
      }
      return this.types[this.i];
    }
  }
  Seq.__interfaces = ['java.awt.geom.PathIterator'];
  Seq.prototype['currentSegment$float_A'] = Seq.prototype.currentSegment;
  Seq.prototype['currentSegment$double_A'] = Seq.prototype.currentSegment;

  const arc = (fl, x, y, w, h, st, ex, type) => (fl ? new Arc2D.Float(x, y, w, h, st, ex, type) : new Arc2D.Double(x, y, w, h, st, ex, type));
  const ell = (x, y, w, h) => new Ellipse2D.Float(x, y, w, h);
  const cub = (c) => {
    const q = new CubicCurve2D.Float();
    q.setCurve(c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
    return q;
  };
  /** A shape, or null when its class cannot be made (the line that uses it then records the failure). */
  const safe = (make) => {
    try {
      return make();
    } catch (ex) {
      return null;
    }
  };
  const shapes = () => [
    ['rect-float', safe(() => new Rectangle2D.Float(1, 2, 3, 4))], ['rect-double', safe(() => new Rectangle2D.Double(0.1, 0.2, 0.3, 0.4))],
    ['line-float', safe(() => new Line2D.Float(1.1, 2.2, 3, 4))], ['line-double', safe(() => new Line2D.Double(0, 0, 4, 2))], ['ellipse', safe(() => ell(0.1, 0.2, 3.3, 4.4))],
    ['arc-open', safe(() => arc(true, 1, 2, 30, 40, 15, 200, Arc2D.OPEN))], ['arc-chord-d', safe(() => arc(false, 1, 2, 30, 40, 15, 200, Arc2D.CHORD))],
    ['arc-pie', safe(() => arc(true, 1, 2, 30, 40, -15, -250, Arc2D.PIE))], ['arc-full', safe(() => arc(false, 1, 2, 30, 40, 0, 360, Arc2D.PIE))],
    ['cubic', safe(() => cub([0, 0, 1, 3, 4, -3, 5, 5]))], ['path-nonzero', safe(() => path('M 0 0 L 4 0 L 4 4 L 0 4 Z', 1, false))],
    ['path-evenodd', safe(() => path('M 0 0 Q 4 0 4 4 C 0 4 0 2 2 2 Z', 0, true))]
  ];

  section('constants');
  p(() => `WIND_EVEN_ODD=${Path2D.WIND_EVEN_ODD} WIND_NON_ZERO=${Path2D.WIND_NON_ZERO}`);
  p(() => `OPEN=${Arc2D.OPEN} CHORD=${Arc2D.CHORD} PIE=${Arc2D.PIE}`);

  section('class-names');
  p(() => `${kind(new Path2D.Float())} ${kind(new GeneralPath())} ${kind(ell(0, 0, 1, 1))} ${kind(arc(true, 0, 0, 1, 1, 0, 90, 0))} `
    + `${kind(arc(false, 0, 0, 1, 1, 0, 90, 0))} ${kind(new CubicCurve2D.Float())}`);
  p(() => `${new GeneralPath() instanceof Path2D.Float} ${new GeneralPath() instanceof Path2D} ${new Path2D.Float() instanceof GeneralPath} `
    + `${ell(0, 0, 1, 1) instanceof lib.java.awt.geom.RectangularShape} ${arc(true, 0, 0, 1, 1, 0, 90, 0) instanceof lib.java.awt.geom.RectangularShape}`);

  section('path-iterator');
  const TRS = TR();
  for (const ps of PATHS) {
    for (let rule = 0; rule < 2; rule++) {
      for (let g = 0; g < 2; g++) {
        for (let i = 0; i < TRS.length; i++) {
          p(() => `${ps[0]} ${rule} ${g === 1 ? 'G' : 'P'} ${i} ${it(path(ps[1], rule, g === 1).getPathIterator(TRS[i]))}`);
        }
      }
    }
  }

  section('path-state');
  for (const ps of PATHS) {
    for (let rule = 0; rule < 2; rule++) {
      p(() => {
        const pa = path(ps[1], rule, rule === 1);
        return `${ps[0]} ${pa.getWindingRule()} ${P(pa.getCurrentPoint())} | ${R(pa.getBounds2D())}`;
      });
    }
  }

  section('path-errors');
  p(() => { const pa = new Path2D.Float(); pa.lineTo(1, 1); return 'x'; });
  p(() => { const pa = new Path2D.Float(); pa.quadTo(1, 1, 2, 2); return 'x'; });
  p(() => { const pa = new Path2D.Float(); pa.curveTo(1, 1, 2, 2, 3, 3); return 'x'; });
  p(() => { const pa = new Path2D.Float(); pa.closePath(); return 'x'; });
  p(() => { const pa = new GeneralPath(); pa.lineTo(1, 1); return 'x'; });
  p(() => { new Path2D.Float(2); return 'x'; });
  p(() => { new Path2D.Float(-1, 5); return 'x'; });
  p(() => { new GeneralPath(7); return 'x'; });
  p(() => { const pa = new GeneralPath(1, 3); pa.setWindingRule(2); return 'x'; });
  p(() => { const pa = new GeneralPath(); pa.setWindingRule(0); const a = pa.getWindingRule(); pa.setWindingRule(1); return `${a} ${pa.getWindingRule()}`; });
  p(() => { const pa = new Path2D.Float(); pa.moveTo(1, 1); pa.lineTo(2, 2); pa.reset(); pa.lineTo(1, 1); return 'x'; });
  p(() => { const pa = new Path2D.Float(); pa.closePath(); return 'x'; });

  section('path-growth');
  for (const cap of [0, 1, 3, 20, 600]) {
    p(() => {
      const pa = new Path2D.Float(1, cap);
      pa.moveTo(0, 0);
      for (let i = 1; i <= 1500; i++) {
        switch (i % 4) {
          case 0: pa.lineTo(i * 0.5, -i); break;
          case 1: pa.quadTo(i, 1.5, i + 1, 2); break;
          case 2: pa.curveTo(i, 1, i + 1, 2, i + 2, 3); break;
          default: pa.moveTo(i, i * 1.1);
        }
      }
      return `${cap} ${sha(it(pa.getPathIterator(null)))} ${sha(it(pa.getPathIterator(AffineTransform.getScaleInstance(0.5, 3))))} ${R(pa.getBounds2D())}`;
    });
  }
  p(() => {
    const pa = new GeneralPath(0, 1);
    for (let i = 0; i < 5000; i++) {
      if (i % 3 === 0) {
        pa.moveTo(i, 0);
      } else {
        pa.lineTo(i, i % 7);
      }
      if (i % 97 === 0) {
        pa.closePath();
      }
    }
    return sha(it(pa.getPathIterator(null)));
  });

  section('path-moveto');
  p(() => { const pa = new Path2D.Float(); pa.moveTo(1, 2); pa.moveTo(3.3, 4.4); return `${it(pa.getPathIterator(null))} | ${P(pa.getCurrentPoint())}`; });
  p(() => { const pa = new Path2D.Float(); pa.moveTo(1, 2); pa.lineTo(3, 4); pa.moveTo(5, 6); pa.moveTo(7, 8); pa.lineTo(9, 9); return it(pa.getPathIterator(null)); });
  p(() => { const pa = new Path2D.Float(); pa.moveTo(1, 2); pa.lineTo(3, 4); pa.closePath(); pa.closePath(); pa.moveTo(5, 6); pa.closePath(); return it(pa.getPathIterator(null)); });
  p(() => { const pa = path('M 0 0 L 4 0 L 4 4 Z', 1, true); pa.reset(); return `${it(pa.getPathIterator(null))} | ${P(pa.getCurrentPoint())} | ${R(pa.getBounds2D())}`; });
  p(() => { const pa = path('M 0 0 L 4 0 L 4 4 Z', 1, true); pa.reset(); pa.moveTo(7, 7); pa.lineTo(8, 9); return it(pa.getPathIterator(null)); });
  p(() => { const pa = path('M 0 0 L 4 0 L 4 4 Z', 1, true); pa.reset(); pa.lineTo(1, 1); return 'x'; });
  for (const spec of ['M 1 1 L 5 1 L 5 5 Z', 'M 1 1 L 5 1 L 5 5 Z M 7 7', 'M 1 1 L 5 1 L 5 5 Z L 9 9', 'M 1 1 L 5 1 L 5 5 Z M 7 7 L 8 8 Z', 'M 1 1 Q 5 1 5 5 C 1 1 2 2 3 4 Z',
    'M 1 1 L 2 2 M 3 3 L 4 4 Z L 7 7 L 8 8 Z', 'M 1 1 L 2 2 Z M 3 3 Z L 5 5']) {
    p(() => `${spec} | ${P(path(spec, 1, false).getCurrentPoint())}`);
  }

  section('path-append');
  const bases = ['', 'M 0 0 L 1 1', 'M 0 0 L 1 1 Z', 'M 0 0 L 1 1 M 5 5', 'M 0 0 L 4 0 L 4 4 Z M 6 6 L 7 7', 'M 2 3'];
  for (const base of bases) {
    for (const sh of shapes()) {
      for (let c = 0; c < 2; c++) {
        p(() => {
          const pa = path(base, 1, false);
          pa.append(sh[1], c === 1);
          return `[${base}] ${sh[0]} ${c === 1} ${it(pa.getPathIterator(null))}`;
        });
      }
    }
  }
  const seqs = [
    [0, [0, 1, 2, 3, 4, 0, 1], [1, 1, 2, 2, 3, 1.5, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9]],
    [1, [1, 1, 4], [3, 3, 4, 4]],
    [1, [0, 4, 0, 4], [5, 5, 6, 6]],
    [0, [], []],
    [1, [0, 2, 0], [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]],
    [1, [0, 1], [0, 0, 1, 1]]
  ];
  for (let s = 0; s < seqs.length; s++) {
    for (const base of bases) {
      for (let c = 0; c < 2; c++) {
        p(() => {
          const pa = path(base, 0, true);
          pa.append(new Seq(seqs[s][0], seqs[s][1], seqs[s][2]), c === 1);
          return `${s} [${base}] ${c === 1} ${pa.getWindingRule()} ${it(pa.getPathIterator(null))}`;
        });
      }
    }
  }

  section('path-copy');
  for (const sh of shapes()) {
    p(() => `${sh[0]} ${kind(new GeneralPath(sh[1]))} ${it(new GeneralPath(sh[1]).getPathIterator(null))}`);
    p(() => `${sh[0]} ${kind(new Path2D.Float(sh[1]))} ${it(new Path2D.Float(sh[1]).getPathIterator(null))}`);
  }
  p(() => {
    const a = new GeneralPath(path('M 0 0 L 4 0 L 4 4 Z', 0, false));
    const b = a.clone();
    const c = new Path2D.Float(a);
    const e = path('M 1 2 L 3 4', 1, false).clone();
    b.lineTo(9, 9);
    c.moveTo(8, 8);
    return `${kind(a)} ${a.getWindingRule()} ${kind(b)} ${b.getWindingRule()} ${kind(c)} ${c.getWindingRule()} ${kind(e)} | `
      + `${it(a.getPathIterator(null))} | ${it(b.getPathIterator(null))} | ${it(c.getPathIterator(null))} | ${it(e.getPathIterator(null))}`;
  });
  p(() => { const a = new GeneralPath(path('M 1 2 L 3 4', 1, false)); a.setWindingRule(0); const b = new GeneralPath(a); return `${b.getWindingRule()} ${a.getWindingRule()}`; });

  section('path-transform');
  for (const ps of PATHS) {
    for (let i = 0; i < TRS.length; i++) {
      p(() => {
        const pa = path(ps[1], 1, true);
        const sh = pa.createTransformedShape(TRS[i]);
        const inPlace = path(ps[1], 1, true);
        if (TRS[i] !== null) {
          inPlace.transform(TRS[i]);
        }
        return `${ps[0]} ${i} ${kind(sh)} ${sh === pa} ${it(sh.getPathIterator(null))} | ${it(inPlace.getPathIterator(null))} | ${it(pa.getPathIterator(null))}`;
      });
    }
  }
  p(() => { const pa = path('M 1 1 L 2 2', 1, false); const sh = pa.createTransformedShape(AffineTransform.getScaleInstance(2, 2)); return `${kind(sh)} ${it(pa.getPathIterator(null))}`; });

  section('path-bounds');
  for (const ps of PATHS) {
    for (let rule = 0; rule < 2; rule++) {
      p(() => `${ps[0]} ${rule} ${R(path(ps[1], rule, false).getBounds2D())}`);
    }
  }
  for (const sh of shapes()) {
    p(() => `${sh[0]} ${R(new GeneralPath(sh[1]).getBounds2D())} | ${R(sh[1].getBounds2D())}`);
  }
  for (const at of TRS) {
    p(() => R(path('M 0 0 C 8 -6 -4 -6 4 0 Q 9 9 -3 7 L 1 1', 1, false).createTransformedShape(at === null ? new AffineTransform() : at).getBounds2D()));
  }

  section('path-hit');
  for (const ps of PATHS) {
    for (let rule = 0; rule < 2; rule++) {
      p(() => `${ps[0]} ${rule} ${hit(path(ps[1], rule, rule === 0))}`);
    }
  }

  section('path-flatten');
  const flats = [0.01, 0.1, 0.5, 1, 100, 0, 1e-6, NaN];
  for (const ps of PATHS) {
    for (const fl of flats) {
      for (let i = 0; i < 3; i++) {
        p(() => `${ps[0]} ${d(fl)} ${i} ${big(it(path(ps[1], 0, false).getPathIterator(TRS[i], fl)))}`);
      }
    }
  }
  p(() => it(path('M 0 0 L 1 1', 1, false).getPathIterator(null, -0.5)));
  p(() => it(path('', 1, false).getPathIterator(null, -1e-300)));
  p(() => {
    const pa = path('M 0 0 C 1e5 1e5 -1e5 1e5 1 0 Q 1e5 -1e5 7 7', 1, false);
    return `${sha(it(pa.getPathIterator(null, 1e-6)))} ${sha(it(pa.getPathIterator(AffineTransform.getRotateInstance(1), 1e-9)))}`;
  });

  section('flattening-iterator');
  for (const sh of shapes()) {
    for (const fl of [0.1, 1, 1e-4, 0]) {
      p(() => `${sh[0]} ${d(fl)} ${big(it(new FlatteningPathIterator(sh[1].getPathIterator(AffineTransform.getScaleInstance(10, 10)), fl)))}`);
    }
  }
  p(() => { new FlatteningPathIterator(new Rectangle2D.Float(0, 0, 1, 1).getPathIterator(null), -1); return 'x'; });
  p(() => readPast(new FlatteningPathIterator(new Rectangle2D.Float(0, 0, 1, 1).getPathIterator(null), 1)));
  p(() => readPast(new FlatteningPathIterator(cub([0, 0, 1, 3, 4, -3, 5, 5]).getPathIterator(null), 0.5)));
  p(() => {
    const fi = new FlatteningPathIterator(path('M 0 0 Q 3 4 6 0 C 1 5 2 6 3 7 Z', 0, false).getPathIterator(null), 0.2);
    return `${fi.getWindingRule()} ${new FlatteningPathIterator(path('M 0 0 L 1 1', 1, false).getPathIterator(null), 0.2).getWindingRule()}`;
  });

  section('ellipse');
  const frames = [[0.1, 0.2, 0.3, 0.4], [1, 2, 3, 4], [-5.5, 7.25, 1e-3, 2e5], [0, 0, 0, 0], [1, 2, -1, 4], [1, 2, 3, -4], [1, 2, NaN, 4], [1e39, 2, 3, 4], [2, 2, 4, 2]];
  for (const fr of frames) {
    p(() => {
      const e = ell(fr[0], fr[1], fr[2], fr[3]);
      return `${ds(fr)} | ${ds(e.getX(), e.getY(), e.getWidth(), e.getHeight(), e.getMinX(), e.getMaxX(), e.getCenterX(), e.getCenterY())} ${t(e.isEmpty())} ${R(e.getBounds2D())}`;
    });
    for (let i = 0; i < TRS.length; i++) {
      p(() => {
        const e = ell(fr[0], fr[1], fr[2], fr[3]);
        return `${ds(fr)} ${i} ${it(e.getPathIterator(TRS[i]))} | ${big(it(e.getPathIterator(TRS[i], 0.25)))}`;
      });
    }
    p(() => hit(ell(fr[0], fr[1], fr[2], fr[3])));
  }
  p(() => {
    const e = new Ellipse2D.Float(1, 2, 3, 4);
    e.setFrame(0.1, 0.2, 5, 6);
    const g = new Ellipse2D.Float(0, 0, 1, 1);
    return `${ds(e.getX(), e.getY(), e.getWidth(), e.getHeight())} ${ds(g.getX())}`;
  });
  p(() => readPast(ell(0, 0, 2, 2).getPathIterator(null)));
  p(() => readPast(ell(0, 0, -2, 2).getPathIterator(null)));
  for (const c of [[1, 1, 3, 3], [1.5, 1.5, 0.1, 0.1], [0, 0, 4, 4], [4, 2, 1, 1], [1, 2, 2, 0.01]]) {
    p(() => {
      const e = new Ellipse2D.Float(0, 0, 4, 4);
      return `${ds(c)} ${t(e.contains(c[0], c[1], c[2], c[3]))}${t(e.intersects(c[0], c[1], c[2], c[3]))}`;
    });
  }

  section('arc');
  const starts = [0, 45, -30, 400, 725.5, 180];
  const exts = [90, 180, 270, 360, 400, -90, -360, -400, 0, 45.5, 720, 1e-5, -0.0, 179.999, 90.0001, 3e-322, -3e-322];
  for (let type = 0; type < 3; type++) {
    for (const st of starts) {
      for (const ex of exts) {
        p(() => `${type} ${d(st)} ${d(ex)} ${it(arc(false, 10, 20, 80, 20, st, ex, type).getPathIterator(null))}`);
      }
    }
  }
  for (let type = 0; type < 3; type++) {
    for (let i = 0; i < TRS.length; i++) {
      p(() => `${type} ${i} ${it(arc(true, 0.1, 0.2, 0.3, 0.4, 33.3, 77.7, type).getPathIterator(TRS[i]))} | `
        + `${big(it(arc(true, 0.1, 0.2, 0.3, 0.4, 33.3, 77.7, type).getPathIterator(TRS[i], 0.01)))} | ${it(arc(false, 0.1, 0.2, 0.3, 0.4, 33.3, 277.7, type).getPathIterator(TRS[i]))}`);
    }
  }
  const aframes = [[0, 0, 0, 10], [1, 2, -3, 4], [1, 2, 3, -4], [0, 0, 0, 0], [1, 2, NaN, 4], [1, 2, 3, 4]];
  for (const fr of aframes) {
    for (let type = 0; type < 3; type++) {
      for (const ex of [90, 360, NaN]) {
        p(() => `${ds(fr)} ${type} ${d(ex)} ${it(arc(false, fr[0], fr[1], fr[2], fr[3], 10, ex, type).getPathIterator(null))}`);
      }
    }
  }
  p(() => { arc(true, 0, 0, 1, 1, 0, 90, 3); return 'x'; });
  p(() => { arc(false, 0, 0, 1, 1, 0, 90, -1); return 'x'; });
  p(() => readPast(arc(true, 0, 0, 1, 1, 0, 90, 2).getPathIterator(null)));
  p(() => readPast(arc(false, 0, 0, 1, 1, 0, 400, 0).getPathIterator(null)));
  p(() => {
    const a = arc(true, 1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 1);
    return `${ds(a.getX(), a.getY(), a.getWidth(), a.getHeight(), a.getAngleStart(), a.getAngleExtent())} ${a.getArcType()} ${t(a.isEmpty())} ${t(arc(false, 0, 0, 0, 1, 0, 1, 0).isEmpty())}`;
  });
  p(() => {
    const a = arc(true, 1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 1);
    a.setFrame(0.1, 0.2, 0.3, 0.4);
    return `${ds(a.getX(), a.getY(), a.getWidth(), a.getHeight(), a.getAngleStart(), a.getAngleExtent())} ${a.getArcType()}`;
  });
  p(() => {
    const a = arc(false, 1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 1);
    a.setFrame(0.1, 0.2, 0.3, 0.4);
    return `${ds(a.getX(), a.getY(), a.getWidth(), a.getHeight(), a.getAngleStart(), a.getAngleExtent())} ${a.getArcType()}`;
  });
  p(() => { const a = arc(true, 1, 2, 3, 4, 5, 6, 1); a.setArcType(2); a.getArcType(); a.setArcType(7); return 'x'; });
  p(() => { const a = arc(true, 1, 2, 3, 4, 5, 6, 1); a.setArcType(-1); return 'x'; });
  for (let type = 0; type < 3; type++) {
    for (const st of [0, 45, -30, 400, 100]) {
      for (const ex of [90, 180, 270, 360, -90, -270, 400, 0]) {
        p(() => {
          const a = arc(false, 10, 20, 80, 20, st, ex, type);
          let g = '';
          for (let j = 0; j < 8; j++) {
            for (let i = 0; i < 12; i++) {
              g += t(a.contains(8 + i * 8.5, 18 + j * 3.2));
            }
          }
          let h = '';
          for (const r of [[12, 22, 5, 5], [45, 25, 10, 5], [80, 30, 10, 5], [10, 20, 80, 20], [0, 0, 200, 200], [30, 28, 2, 2], [85, 38, 10, 10], [50, 10, 2, 40], [60, 25, 0.5, 0.5], [100, 20, 5, 5], [-20, 25, 5, 5]]) {
            h += t(a.contains(r[0], r[1], r[2], r[3])) + t(a.intersects(r[0], r[1], r[2], r[3])) + t(a.contains(new Rectangle2D.Double(r[0], r[1], r[2], r[3])))
              + t(a.intersects(new Rectangle2D.Double(r[0], r[1], r[2], r[3])));
          }
          return `${type} ${d(st)} ${d(ex)} ${R(a.getBounds2D())} ${P(a.getStartPoint())} ${P(a.getEndPoint())} ${g} ${h}`;
        });
      }
    }
  }
  for (const an of [0, 90, 180, 270, 360, -90, -180, 540, 541, -540, -541, 719.5, 720, 1e10, -1e10, 180.5, -180.5, 359.9999, 1e300, NaN, Infinity, 900, -900, 1260, 1620.5]) {
    p(() => {
      let b = d(an);
      for (const st of [0, 45, 180, -180, 400, 725.5, -541, 1e10]) {
        for (const ex of [90, -90, 360, 180, -400, 0]) {
          b += ` ${t(arc(false, 0, 0, 10, 10, st, ex, 0).containsAngle(an))}`;
        }
      }
      return b;
    });
  }
  p(() => `${R(arc(true, 0.1, 0.2, 0.3, 0.4, 10, 20, 0).getBounds2D())} | ${R(arc(false, 0.1, 0.2, 0.3, 0.4, 10, 20, 0).getBounds2D())} | `
    + `${R(arc(true, 1, 2, 0, 4, 10, 20, 2).getBounds2D())} | ${R(arc(false, 1, 2, 3, -4, 10, 20, 2).getBounds2D())}`);
  for (const a of [() => arc(false, 0, 0, 0, 10, 0, 90, 2), () => arc(false, 0, 0, 10, 0, 0, 90, 2), () => arc(false, 0, 0, 10, 10, 0, 0, 2)]) {
    p(() => hit(a()));
  }

  section('cubic');
  const curves = [[0, 0, 1, 3, 4, -3, 5, 5], [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], [0, 0, 0, 0, 0, 0, 0, 0], [1e39, 0, 1, 1, 2, 2, 3, 3], [0, 0, 8, -6, -4, -6, 4, 0],
    [1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 2, 2, 4, 4, 6, 6], [0, 0, 6, 0, 6, 6, 0, 6], [0, 2, 0, -1, 4, -1, 4, 2], [5, 5, 0, 0, 5, 0, 0, 5], [0, 0, NaN, 1, 2, 2, 3, 3]];
  for (const c of curves) {
    p(() => {
      const q = cub(c);
      return `${ds(c)} | ${ds(q.getX1(), q.getY1(), q.getCtrlX1(), q.getCtrlY1(), q.getCtrlX2(), q.getCtrlY2(), q.getX2(), q.getY2())} | ${R(q.getBounds2D())}`;
    });
    for (let i = 0; i < TRS.length; i++) {
      p(() => {
        const q = cub(c);
        return `${ds(c)} ${i} ${it(q.getPathIterator(TRS[i]))} | ${big(it(q.getPathIterator(TRS[i], 0.1)))} | ${big(it(q.getPathIterator(TRS[i], 1e-3)))}`;
      });
    }
    p(() => hit(cub(c)));
    p(() => {
      const a = new Array(10).fill(0);
      c.forEach((v, k) => { a[1 + k] = v; });
      return ds(CubicCurve2D.getFlatnessSq(a, 1), CubicCurve2D.getFlatnessSq(c, 0));
    });
    p(() => {
      const src = new Array(16).fill(0);
      c.forEach((v, k) => { src[2 + k] = v; });
      const left = new Array(10).fill(0);
      const right = new Array(11).fill(0);
      CubicCurve2D.subdivide(src, 2, left, 1, right, 3);
      const same = src.slice();
      CubicCurve2D.subdivide(same, 2, same, 0, same, 4);
      const over = src.slice();
      CubicCurve2D.subdivide(over, 2, over, 2, over, 6);
      const over2 = src.slice();
      CubicCurve2D.subdivide(over2, 2, over2, 4, over2, 0);
      return `${dn(left, 10)} | ${dn(right, 11)} | ${dn(same, 16)} | ${dn(over, 16)} | ${dn(over2, 16)}`;
    });
  }
  p(() => { const q = new CubicCurve2D.Float(); return `${ds(q.getX1(), q.getY2())} ${it(q.getPathIterator(null))}`; });
  p(() => readPast(cub([0, 0, 1, 1, 2, 2, 3, 3]).getPathIterator(null)));
  p(() => {
    const q = cub([0, 0, 1, 1, 2, 2, 3, 3]);
    q.setCurve(9.9, 8.8, 7.7, 6.6, 5.5, 4.4, 3.3, 2.2);
    return ds(q.getX1(), q.getY1(), q.getCtrlX1(), q.getCtrlY1(), q.getCtrlX2(), q.getCtrlY2(), q.getX2(), q.getY2());
  });

  section('quad-statics');
  const quads = [[0, 0, 2, 3, 4, 0], [0, 0, 1, 1, 2, 2], [1, 1, 1, 1, 1, 1], [0.1, 0.2, 0.3, 0.4, 0.5, 0.6], [0, 0, NaN, 1, 2, 2], [5, 5, 0, 0, 5, 0], [0, 0, 1e300, 1e300, 1, 1]];
  for (const c of quads) {
    p(() => {
      const a = new Array(9).fill(0);
      c.forEach((v, k) => { a[2 + k] = v; });
      return ds(QuadCurve2D.getFlatnessSq(a, 2), QuadCurve2D.getFlatnessSq(c, 0));
    });
    p(() => {
      const src = new Array(14).fill(0);
      c.forEach((v, k) => { src[2 + k] = v; });
      const left = new Array(8).fill(0);
      const right = new Array(9).fill(0);
      QuadCurve2D.subdivide(src, 2, left, 1, right, 3);
      const same = src.slice();
      QuadCurve2D.subdivide(same, 2, same, 0, same, 4);
      const over = src.slice();
      QuadCurve2D.subdivide(over, 2, over, 2, over, 5);
      const over2 = src.slice();
      QuadCurve2D.subdivide(over2, 2, over2, 4, over2, 0);
      return `${dn(left, 8)} | ${dn(right, 9)} | ${dn(same, 14)} | ${dn(over, 14)} | ${dn(over2, 14)}`;
    });
  }

  return out;
}

/** The sections of the fixture: the lines after each "== name" line, the "#" lines (the Java program) left out. */
function fixtureSections() {
  const sections = new Map();
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/geom/shapes.txt', import.meta.url), 'utf8').split('\n')) {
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

const Float32 = vm.runInContext('Float32Array', page);
const played = playAll(page, false, { f32: (n) => new Float32(n), zeros: (n) => new Array(n).fill(0) });
const fixture = fixtureSections();

test('the fixture and the played program have the same sections', () => {
  assert.deepEqual([...played.keys()], [...fixture.keys()]);
});

for (const [name, lines] of fixture) {
  test(`java.awt.geom shapes ${name}`, () => {
    const mine = played.get(name);
    assert.equal(mine.length, lines.length, `${name}: ${mine.length} lines played, ${lines.length} in the fixture`);
    for (let k = 0; k < lines.length; k++) {
      assert.equal(mine[k], lines[k], `${name} line ${k + 1}`);
    }
  });
}

// L2-E: where the vendored geom.js (the library the page loads today) and OpenJDK 21 differ, recorded section by section by playing every
// line of the fixture on the old library. Nothing here fails: the record is the test's diagnostic (the differing lines, Java then geom.js).
test('L2-E: the old library played on every section of the fixture (a record, never a failure)', (t2) => {
  const old = loadOldGeom();
  old.console = { info() {}, error() {}, log() {}, warn() {} };
  // geom.js tells a double[] by `instanceof Array` of its own realm, so the arrays made here (another realm) are refused as an invalid
  // overload: in its realm an Array is whatever Array.isArray says, which is the harness's change, not the library's
  vm.runInContext('Object.defineProperty(Array, Symbol.hasInstance, { value: function (x) { return Array.isArray(x); } })', old);
  const oldArray = vm.runInContext('(function (n) { return new Array(n).fill(0); })', old);
  const oldPlayed = playAll(old, true, { f32: oldArray, zeros: oldArray });
  let total = 0;
  let different = 0;
  const rows = [];
  for (const [name, lines] of fixture) {
    const theirs = oldPlayed.get(name);
    const diffs = [];
    lines.forEach((line, k) => {
      if (theirs[k] !== line) {
        diffs.push(k);
        rows.push(`${name} line ${k + 1}\n  java: ${line.slice(0, 600)}\n  old : ${String(theirs[k]).slice(0, 600)}`);
      }
    });
    total += lines.length;
    different += diffs.length;
    t2.diagnostic(`L2-E ${name}: ${diffs.length} of ${lines.length} lines differ`);
  }
  t2.diagnostic(`L2-E total: ${different} of ${total} lines differ`);
  if (process.env.L2E_OUT) {
    fs.writeFileSync(process.env.L2E_OUT, `${rows.join('\n')}\n\ntotal: ${different} of ${total} lines differ\n`);
  }
});
