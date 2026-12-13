// Unit tests of sun.awt.geom.Curve and its orders (Order0 to Order3), and of the quadratic solver they call, in our own TypeScript,
// sh3djs/src/core/lib/geom/ (libraries wave, plan 2, Task 2). The expected values are what OpenJDK 21 prints:
// tests/unit/fixtures/geom/curve.txt, whose "#" lines are the Java program (docs/TESTING.md, "The OpenJDK 21 harness"). playAll() below plays
// the same program on the staged TypeScript classes (loadGeom(): the build of sh3djs/tsconfig.geom.json, ruling L2-A), section by section, and
// each test compares one section with the fixture's. The Java program is the reference, line by line: where this file and the Java disagree,
// the Java is right. Doubles are compared as their bits (Double.doubleToLongBits); a big grid compares a SHA-256 prefix of its full text.
// Java reaches the orders by reflection (they are not public); here they are plain classes of the namespace.
//
// Not played, because nothing reaches them (ruling L2-T2-1): Curve.toString and controlPointString, round, signeddiffbits, diffbits, prev,
// next; dXforT everywhere and dYforT of the orders 0 to 2 and its derivatives other than the first; Order2.getCX0/getCY0 and
// Order3.getCX0..getCY1; accumulateCrossings (Task 4, with Crossings); the unread parameters of refine, refineTforY and findIntersect; the
// one-argument solveQuadratic. Ruling L2-T2-2: compareTo's try/catch, the "no s/t progress" errors, refine's `if (false && ...)` block and the
// debugging prints cannot run or print nothing the callers see, and are not ported.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import { loadGeom, loadOldGeom } from '../../support/geom.mjs';

const page = loadGeom();

const bits = new DataView(new ArrayBuffer(8));

/** Double.doubleToLongBits as the 16 hex digits Java's %016x prints (a NaN is always 7ff8000000000000). */
function d(v) {
  if (Number.isNaN(v)) {
    return '7ff8000000000000';
  }
  bits.setFloat64(0, v);
  return bits.getBigUint64(0).toString(16).padStart(16, '0');
}

const hex = (...a) => a.flat().map(d).join(' ');
const sha = (text) => createHash('sha256').update(text, 'utf8').digest('hex').slice(0, 16);
const zeros = (n) => new Array(n).fill(0);

/** The text of a thrown error: its class and its message with every number replaced by # (Java and JavaScript print numbers differently). */
function thrown(run) {
  try {
    run();
    return 'nothing';
  } catch (ex) {
    const cls = ex.__classes ? ex.__classes[1] : ex.name;
    return `${cls}: ${String(ex.message).replace(/-?[0-9]+(\.[0-9]+)?(E-?[0-9]+)?/g, '#')}`;
  }
}

const ORDERV = [0.0, -0.0, 1.0, -1.0, NaN, Infinity, -Infinity, Number.MIN_VALUE];

const PATHS = [
  ['empty', ''], ['nomove', 'L 1 1 L 2 2'], ['square', 'M 0 0 L 4 0 L 4 4 L 0 4 Z'], ['triangle', 'M 0 0 L 4 1 L 2 5'],
  ['two', 'M 0 0 L 4 0 L 4 4 M 6 6 L 8 6 L 8 8 Z'], ['quadblob', 'M 0 2 Q 2 0 4 2 Q 2 4 0 2 Z'],
  ['cubicblob', 'M 0 2 C 0 -1 4 -1 4 2 C 4 5 0 5 0 2 Z'], ['mixed', 'M 1 1 L 5 1 Q 7 3 5 5 C 4 7 2 7 1 5 Z'],
  ['multi', 'M 0 0 L 3 0 L 3 3 Z M 1 1 L 2 1 L 2 2 Z M 5 5'], ['nanq', 'M 0 0 Q NaN 2 4 4 Z'], ['nanc', 'M 0 0 C 1 NaN 3 3 4 4 Z'],
  ['infq', 'M -Infinity 0 Q Infinity 2 4 4 Z'], ['infc', 'M -Infinity 0 C Infinity 2 3 3 4 4 Z'], ['flat', 'M 0 0 L 5 0 L 9 0 Z'],
  ['diagq', 'M 0 0 Q 2 2 4 4 L 4 0 Z'], ['diagc', 'M 0 0 C 1 1 3 3 4 4 L 4 0 Z'], ['wind', 'M 0 0 L 4 4 L 4 0 L 0 4 Z'],
  ['moveonly', 'M 3 3'], ['closeonly', 'M 3 3 Z'], ['openmove', 'M 0 0 L 2 2 M 5 5 L 6 5'],
  ['diagq2', 'M 0 4 Q 2 2 4 0 L 4 4 Z'], ['diagc2', 'M 0 4 C 1 3 3 1 4 0 L 4 4 Z'], ['bigq', 'M 0 0 Q 8 -4 0 8 L 6 8 Z']
];
const PX = [-1, 0, 1, 2, 3, 4, 5, 7];
const PY = [-1, 0, 1, 2, 2.5, 3, 4, 5, 6, 8];
const RECTS = [
  [1, 1, 3, 3], [2, 1, 3, 3], [3, 1, 5, 3], [5, 1, 7, 3], [-2, 1, 0, 3], [1, 3, 3, 5], [1, -2, 3, 0], [0, 0, 4, 4], [0, 0, 1, 1],
  [4, 4, 6, 6], [1, 1, 1, 3], [3, 3, 1, 1], [2, 2, 4, 4], [1.5, 1.5, 2.5, 2.5], [0, 1, 8, 2], [4, 0, 9, 9], [-5, -5, 10, 10],
  [2, -1, 3, 6], [1, 2, 6, 2.5], [3.5, 0, 4.5, 6], [0.5, 0.5, 1.5, 5], [2, 3, 4, 5], [6, 6, 8, 8], [5, 4, 9, 10]
];
const P6 = [[2, 2], [1, 3], [3, 1], [0, 2], [5, 2], [2.5, 2.5]];
const R4 = [[1, 1, 3, 3], [2, 0, 5, 5], [0, 2, 2, 4], [1, 1, 1, 3]];

/**
 * Plays the Java program of the fixture on the classes of one library: the new one (loadGeom) or, for ruling L2-E's record, the old one
 * (loadOldGeom, `old` true). Every printed line is a function: a throw while computing it becomes the line `threw <name>: <message>`, so that
 * one missing member of the old library costs one line, not a section.
 */
function playAll(lib, old) {
  const { Curve, Order0, Order1, Order2, Order3 } = lib.sun.awt.geom;
  const { QuadCurve2D, PathIterator, Rectangle2D } = lib.java.awt.geom;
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
      cur.push(`threw ${ex.name}: ${ex.message}`);
    }
  };
  const list = () => {
    const v = [];
    if (old) {
      v.add = (c) => v.push(c);
    }
    return v;
  };
  const refineTforY = (c, t0, y0) => (old ? c.refineTforY(t0, 0.0, y0) : c.refineTforY(t0, y0));
  const refine = (c, target, t) => (old ? c.refine(0.0, 0.0, 0.0, target, t) : c.refine(target, t));
  const o0 = (x, y) => new Order0(x, y);
  const o1 = (x0, y0, x1, y1, dir) => new Order1(x0, y0, x1, y1, dir);
  const o2 = (x0, y0, cx, cy, x1, y1, dir) => new Order2(x0, y0, cx, cy, x1, y1, dir);
  const o3 = (x0, y0, cx0, cy0, cx1, cy1, x1, y1, dir) => new Order3(x0, y0, cx0, cy0, cx1, cy1, x1, y1, dir);
  const D = (c) => {
    const seg = zeros(6);
    const type = c.getSegment(seg);
    return `${c.constructor.__class} ${c.getOrder()} ${c.getDirection()} `
      + `${hex(c.getXTop(), c.getYTop(), c.getXBot(), c.getYBot(), c.getXMin(), c.getXMax(), c.getX0(), c.getY0(), c.getX1(), c.getY1())}`
      + ` | ${type} ${hex(seg)}`;
  };
  const DL = (curves) => `${curves.length}${curves.map((c) => ` ; ${D(c)}`).join('')}`;
  const ii = (v) => (v === Curve.RECT_INTERSECTS ? 'I' : String(v));

  class TestPath {
    constructor(spec) {
      this.types = [];
      this.coords = [];
      this.index = 0;
      const tokens = spec.trim() === '' ? [] : spec.trim().split(/ +/);
      let k = 0;
      while (k < tokens.length) {
        const t = tokens[k++];
        const n = t === 'M' || t === 'L' ? 2 : t === 'Q' ? 4 : t === 'C' ? 6 : 0;
        const c = [];
        for (let j = 0; j < n; j++) {
          c.push(Number(tokens[k++]));
        }
        this.types.push(t === 'M' ? PathIterator.SEG_MOVETO : t === 'L' ? PathIterator.SEG_LINETO : t === 'Q' ? PathIterator.SEG_QUADTO
          : t === 'C' ? PathIterator.SEG_CUBICTO : PathIterator.SEG_CLOSE);
        this.coords.push(c);
      }
    }

    getWindingRule() {
      return PathIterator.WIND_NON_ZERO;
    }

    isDone() {
      return this.index >= this.types.length;
    }

    next() {
      this.index++;
    }

    // geom.js calls the overload of a double[] by the name JSweet gives it
    currentSegment$double_A(c) {
      return this.currentSegment(c);
    }

    currentSegment(c) {
      const s = this.coords[this.index];
      for (let j = 0; j < s.length; j++) {
        c[j] = s[j];
      }
      return this.types[this.index];
    }
  }

  section('constants');
  p(() => `${Curve.INCREASING} ${Curve.DECREASING} ${d(Curve.TMIN)} ${Curve.RECT_INTERSECTS}`);

  section('orderof');
  for (const a of ORDERV) {
    p(() => `${d(a)} ${ORDERV.map((b) => `${Curve.orderof(a, b)}`).join(' ')}`);
  }

  section('solveQuadratic');
  {
    const vs = [-4, -2, 0, 1, 3];
    const triples = [];
    for (const c of vs) {
      for (const b of vs) {
        for (const a of vs) {
          triples.push([c, b, a]);
        }
      }
    }
    triples.push([1, 2, 1], [0, 0, 1], [NaN, 1, 1], [1, NaN, 1], [1, 1, NaN], [1e308, 1e308, 1e308], [1e200, 1e200, 1e-200], [-1, 0, 1e-300],
      [0, -0.0, 0], [Infinity, 1, 1], [0.1, -0.3, 0.7], [-0.0, -0.0, 1]);
    let n = 0;
    for (const t of triples) {
      p(() => {
        const eqn = t.slice();
        const res = zeros(3).fill(7);
        const n1 = QuadCurve2D.solveQuadratic(eqn, res);
        return `${n++} ${n1} ${hex(res)} ${hex(eqn)}`;
      });
    }
  }

  section('extrema-quad');
  {
    const vs = [0, 1, 5, -3, 10];
    let n = 0;
    for (const x1 of vs) {
      for (const c of vs) {
        for (const x2 of vs) {
          p(() => {
            let s = '';
            const bs = [[Math.min(x1, x2), Math.max(x1, x2)], [-100, 100]];
            for (const bnd of bs) {
              const bounds = bnd.slice();
              const coeff = [9, 9, 9, 9];
              const deriv = [8, 8, 8];
              Curve.accumulateExtremaBoundsForQuad(bounds, 0, x1, c, x2, coeff, deriv);
              s += `${hex(bounds)} ; ${hex(coeff)} ; ${hex(deriv)} | `;
            }
            return `${n++} ${s}`;
          });
        }
      }
    }
    p(() => {
      const off = [5, 0, 1, 9, 9];
      Curve.accumulateExtremaBoundsForQuad(off, 1, 0, 10, 0, zeros(3), zeros(2));
      return `offset ${hex(off)}`;
    });
  }

  section('extrema-cubic');
  {
    const vs = [0, 3, -2, 6];
    let n = 0;
    for (const x1 of vs) {
      for (const c1 of vs) {
        for (const c2 of vs) {
          for (const x2 of vs) {
            p(() => {
              let s = '';
              const bs = [[Math.min(x1, x2), Math.max(x1, x2)], [-100, 100]];
              for (const bnd of bs) {
                const bounds = bnd.slice();
                const coeff = [9, 9, 9, 9];
                const deriv = [8, 8, 8];
                Curve.accumulateExtremaBoundsForCubic(bounds, 0, x1, c1, c2, x2, coeff, deriv);
                s += `${hex(bounds)} ; ${hex(coeff)} ; ${hex(deriv)} | `;
              }
              return `${n++} ${sha(s)}`;
            });
          }
        }
      }
    }
    p(() => {
      const off = [5, 0, 1, 9, 9];
      Curve.accumulateExtremaBoundsForCubic(off, 2, 0, 10, 10, 0, zeros(4), zeros(3));
      return `offset ${hex(off)}`;
    });
  }

  section('extrema-margin');
  {
    const cs = [0, Number.MIN_VALUE, 1.0e-310, 1.0e-308, 2.2250738585072014E-308, 1.0e-300, 0.1, 1, 3, 1.5, 100.1, 1e10, 1e100, 1e300, 1e307, 4.5e307,
      Number.MAX_VALUE, Infinity, NaN, -1, -3.7];
    let up = 1.5;
    for (let k = 0; k < 44; k++) {
      up *= 8388608.0;
      cs.push(up);
    }
    let down = 1.5;
    for (let k = 0; k < 47; k++) {
      down /= 8388608.0;
      cs.push(down);
    }
    for (const c of cs) {
      p(() => {
        const bq = [Infinity, -Infinity];
        Curve.accumulateExtremaBoundsForQuad(bq, 0, 0, c, 0, zeros(3), zeros(2));
        const bc = [Infinity, -Infinity];
        Curve.accumulateExtremaBoundsForCubic(bc, 0, 0, c, c, 0, zeros(4), zeros(3));
        return `${d(c)} ${hex(bq)} | ${hex(bc)}`;
      });
    }
  }

  section('insert');
  {
    const lines = [[0, 0, 1, 2], [1, 2, 0, 0], [3, 3, 7, 3], [0, 1, 2, 1 + 1e-9], [0, NaN, 1, 1], [5, 5, 5, 9], [5, 9, 5, 5]];
    for (const l of lines) {
      p(() => {
        const v = list();
        Curve.insertMove(v, l[0], l[1]);
        Curve.insertLine(v, l[0], l[1], l[2], l[3]);
        return `line ${hex(l)} : ${DL(v)}`;
      });
    }
    const quads = [[0, 0, 1, 1, 2, 2], [2, 2, 1, 1, 0, 0], [0, 5, 3, 5, 6, 5], [0, 5, 3, 9, 6, 5], [0, 10, 5, -5, 10, 0],
      [0, 0, 5, 20, 10, 10], [0, 0, 3, 0, 6, 4], [0, 4, 3, 4, 6, 0], [1, 1, 2, 5, 3, 1], [1, 1, 2, -5, 3, 1], [0, 0, 8, 12, 0, 6]];
    for (const q of quads) {
      p(() => {
        const v = list();
        const coords = zeros(23);
        coords[0] = q[2];
        coords[1] = q[3];
        coords[2] = q[4];
        coords[3] = q[5];
        Curve.insertQuad(v, q[0], q[1], coords);
        return `quad ${hex(q)} : ${DL(v)} | ${hex(coords)}`;
      });
    }
    const ys = [0, 10, -5, 15, 4];
    let n = 0;
    for (const y0 of ys) {
      for (const cy0 of ys) {
        for (const cy1 of ys) {
          for (const y1 of ys) {
            p(() => {
              const v = list();
              const coords = zeros(23);
              coords[0] = 1;
              coords[1] = cy0;
              coords[2] = 2;
              coords[3] = cy1;
              coords[4] = 3;
              coords[5] = y1;
              Curve.insertCubic(v, 0, y0, coords);
              return `cubic ${n++} ${d(y0)} ${d(cy0)} ${d(cy1)} ${d(y1)} : ${sha(`${DL(v)} | ${hex(coords)}`)} ${v.length}`;
            });
          }
        }
      }
    }
    const cubics = [[0, 0, 3, 5, 6, 10, 9, 15], [0, 15, 3, 5, 6, 10, 9, 0], [0, 5, 1, 10, 2, -5, 3, 5], [0, 0, 1, 20, 2, -10, 3, 8],
      [0, 8, 1, -10, 2, 20, 3, 0], [0, 3, 1, 3, 2, 3, 3, 3], [0, 3, 1, 3, 2, 4, 3, 3], [2, 0, 3, 0, 4, 0, 5, 7]];
    for (const c of cubics) {
      p(() => {
        const v = list();
        const coords = zeros(23);
        for (let j = 0; j < 6; j++) {
          coords[j] = c[2 + j];
        }
        Curve.insertCubic(v, c[0], c[1], coords);
        return `cubic* ${hex(c)} : ${DL(v)} | ${hex(coords)}`;
      });
    }
  }

  section('order2-statics');
  {
    const vs = [-5, 0, 3, 10];
    let n = 0;
    for (const c0 of vs) {
      for (const cp of vs) {
        for (const c1 of vs) {
          p(() => {
            const ret = [7, 7];
            const k = Order2.getHorizontalParams(c0, cp, c1, ret);
            return `hp ${n++} ${k} ${hex(ret)}`;
          });
        }
      }
    }
    const hp = [[10, 5, 0], [0, 5, 10], [5, 0, -10], [10, 0, -5], [0, 4, 0], [NaN, 1, 2], [0, NaN, 4]];
    for (const h of hp) {
      p(() => {
        const ret = [7, 7];
        const k = Order2.getHorizontalParams(h[0], h[1], h[2], ret);
        return `hp* ${hex(h)} ${k} ${hex(ret)}`;
      });
    }
    const sp = [[0, 0, 2, 3, 4, 6], [1, 2, 3, 4, 5, 7], [0, 0, 8, 3, 2, 6]];
    const ts = [0, 0.25, 0.5, 1, 1.5, -0.5];
    for (const s of sp) {
      for (const pos of [0, 2]) {
        for (const t of ts) {
          p(() => {
            const coords = zeros(12);
            for (let j = 0; j < 6; j++) {
              coords[pos + j] = s[j];
            }
            Order2.split(coords, pos, t);
            return `split ${hex(s)} ${pos} ${d(t)} ${hex(coords)}`;
          });
        }
      }
    }
    const cs = [-2, -1, 0, 1, 2];
    const yv = [0, 0.5, 1, 2, -1, 1e-300];
    n = 0;
    for (const c0 of cs) {
      for (const c1 of cs) {
        for (const c2 of cs) {
          p(() => `TforY ${n++} ${yv.map((y) => `${d(Order2.TforY(y, c0, c1, c2))}`).join(' ')}`);
        }
      }
    }
    const ai = [[0, 0, 1, 1, 2, 2, 1], [0, 5, 1, 1, 2, 0, 1], [0, 3, 1, 1, 2, 3, -1], [0, 5, 1, 1, 2, 0, -1]];
    for (const a of ai) {
      p(() => {
        const v = list();
        Order2.addInstance(v, a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
        return `addInstance ${hex(a)} : ${DL(v)}`;
      });
    }
  }

  section('order3-statics');
  {
    const vs = [-2, 0, 1, 4];
    let n = 0;
    for (const c0 of vs) {
      for (const cp0 of vs) {
        for (const cp1 of vs) {
          for (const c1 of vs) {
            p(() => {
              const ret = [7, 7, 7];
              const k = Order3.getHorizontalParams(c0, cp0, cp1, c1, ret);
              return `hp ${n++} ${k} ${hex(ret)}`;
            });
          }
        }
      }
    }
    const hp = [[0, 10, -10, 5], [0, -10, 10, 5], [3, 1, 1, 3], [NaN, 1, 2, 3], [0, 3, 3, 3], [5, 0, 0, 5], [0, 12, -2, 10]];
    for (const h of hp) {
      p(() => {
        const ret = [7, 7, 7];
        const k = Order3.getHorizontalParams(h[0], h[1], h[2], h[3], ret);
        return `hp* ${hex(h)} ${k} ${hex(ret)}`;
      });
    }
    const sp = [[0, 0, 2, 3, 4, 6, 6, 9], [1, 2, 3, 4, 5, 7, 9, 3]];
    const ts = [0, 0.25, 0.5, 1, 1.5, -0.5];
    for (const s of sp) {
      for (const pos of [0, 3]) {
        for (const t of ts) {
          p(() => {
            const coords = zeros(20);
            for (let j = 0; j < 8; j++) {
              coords[pos + j] = s[j];
            }
            Order3.split(coords, pos, t);
            return `split ${hex(s)} ${pos} ${d(t)} ${hex(coords)}`;
          });
        }
      }
    }
    const ai = [[0, 0, 1, 1, 2, 2, 3, 3, 1], [0, 5, 1, 1, 2, 2, 3, 0, 1], [0, 3, 1, 1, 2, 2, 3, 3, -1], [0, 5, 1, 1, 2, 2, 3, 0, -1]];
    for (const a of ai) {
      p(() => {
        const v = list();
        Order3.addInstance(v, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]);
        return `addInstance ${hex(a)} : ${DL(v)}`;
      });
    }
  }

  const names = ['o0', 'o1down', 'o1up', 'o1vert', 'o1vertup', 'o1steep', 'o2line', 'o2hump', 'o2clampLow', 'o2clampHigh', 'o2up', 'o2left',
    'o3a', 'o3smooth', 'o3cardano', 'o3inflect', 'o3line', 'o3quad', 'o3dec', 'o3s', 'o3wide', 'o3vert'];
  const curves = [
    o0(3, 4),
    o1(0, 0, 4, 8, 1), o1(4, 0, 0, 8, -1), o1(3, 0, 3, 6, 1), o1(3, 1, 3, 9, -1), o1(1, 0, 1.5, 100, 1),
    o2(0, 0, 2, 3, 4, 6, 1), o2(0, 0, 8, 3, 2, 6, 1), o2(0, 0, 4, -3, 8, 6, 1), o2(0, 0, 4, 9, 8, 6, 1), o2(1, 2, 5, 4, 3, 10, -1), o2(6, 0, 1, 7, 2, 10, 1),
    o3(0, 0, 2, 2, 6, 8, 8, 10, 1), o3(0, 0, 1, 0, 4, 10, 8, 10, 1), o3(0, 0, 3, 0, 5, 0, 8, 10, 1), o3(0, 0, 2, 10, 6, 0, 8, 10, 1),
    o3(0, 0, 2, 2, 4, 4, 6, 6, 1), o3(0, 0, 1, 0, 3, 3, 6, 9, 1), o3(8, 2, 6, 4, 1, 9, 0, 11, -1), o3(0, 0, 8, 3, 2, 7, 6, 10, 1),
    o3(-4, 3, 12, 5, -9, 8, 3, 15, 1), o3(2, 0, 2, 4, 2, 8, 2, 12, 1)
  ];

  section('curve-members');
  for (let k = 0; k < curves.length; k++) {
    const c = curves[k];
    p(() => `${names[k]} ${D(c)}`);
    const top = c.getYTop();
    const h = c.getYBot() - top;
    const fr = [-0.1, 0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 1, 1.1];
    p(() => {
      let s = '';
      for (const f of fr) {
        const y = top + f * h;
        s += `${d(y)} ${d(c.XforY(y))} ${d(c.TforY(y))} | `;
      }
      for (const f of fr) {
        const y = top + f * h;
        s += `${d(c.XforY(y))} ${d(c.TforY(y))} | `;
      }
      return `${names[k]} Y ${s}`;
    });
    p(() => {
      let s = '';
      for (const t of [0, 0.25, 0.5, 0.75, 1, -0.5, 1.5, 1e-9]) {
        s += `${d(t)} ${d(c.XforT(t))} ${d(c.YforT(t))} | `;
      }
      return `${names[k]} T ${s}`;
    });
    p(() => {
      let s = '';
      for (const v of [[0, 1], [0.3, 0.7], [0.5, 1], [0, 0.5], [0.6, 0.4], [0, 0.1], [0.2, 0.9], [0.99, 1]]) {
        s += `${d(c.nextVertical(v[0], v[1]))} `;
      }
      return `${names[k]} V ${s.trim()}`;
    });
    p(() => {
      const r = new Rectangle2D.Double(1, 1, 1, 1);
      c.enlarge(r);
      const r2 = new Rectangle2D.Double(-50, -50, 200, 200);
      c.enlarge(r2);
      return `${names[k]} E ${hex(r.getX(), r.getY(), r.getWidth(), r.getHeight())} | ${hex(r2.getX(), r2.getY(), r2.getWidth(), r2.getHeight())}`;
    });
    p(() => {
      let s = '';
      const cx = [c.getXMin() - 1, c.getXMin(), (c.getXMin() + c.getXMax()) / 2, c.getXMax(), c.getXMax() + 1];
      for (const x of cx) {
        for (const f of [-1, 0, 0.3, 0.5, 1, 1.2]) {
          s += `${c.crossingsFor(x, top + f * h)}`;
        }
        s += ' ';
      }
      return `${names[k]} X ${s.trim()}`;
    });
    p(() => `${names[k]} R ${D(c.getReversedCurve())} | ${D(c.getWithDirection(1))} | ${D(c.getWithDirection(-1))}`);
  }

  section('curve-subcurve');
  for (let k = 0; k < curves.length; k++) {
    const c = curves[k];
    const top = c.getYTop();
    const h = c.getYBot() - top;
    const fp = [[0, 1], [-0.2, 1.3], [0, 0.5], [0.5, 1], [0.2, 0.8], [0.8, 0.2], [0.4, 0.4], [0.3, 0.3000001], [0.1, 0.11], [0.9, 0.95], [0, 0.999999], [1e-9, 1]];
    for (const f of fp) {
      const ys = top + f[0] * h;
      const ye = top + f[1] * h;
      p(() => `${names[k]} ${d(ys)} ${d(ye)} : ${D(c.getSubCurve(ys, ye))} | ${D(c.getSubCurve(ys, ye, 1))} | ${D(c.getSubCurve(ys, ye, -1))}`);
    }
  }

  section('order3-tfory');
  {
    const cs = [o3(0, 0, 2, 2, 6, 8, 8, 10, 1), o3(0, 0, 1, 0, 4, 10, 8, 10, 1), o3(0, 0, 0, 0, 0, 10, 0, 10, 1), o3(0, 0, 0, 10, 0, 10, 0, 10, 1),
      o3(0, 0, 0, 10, 0, 0, 0, 10, 1), o3(0, 0, 2, 2, 4, 4, 6, 6, 1), o3(0, 0, 1, 0, 3, 3, 6, 9, 1), o3(0, 0, 8, 12, 2, 20, 6, 10, 1),
      o3(0, 0, 4, 1e10, 2, -1e10, 6, 10, 1), o3(0, 0, 1, 1e-5, 2, 5e-6, 3, 1e-5, 1), o3(0, 1e15, 1, 1e15 + 8, 2, 1e15 + 8, 3, 1e15 + 10, 1), o3(0, 0, 1, 0, 2, 1, 3, 3 + 4.440892098500626E-16, 1)];
    let n = 0;
    for (const c of cs) {
      p(() => {
        let s = '';
        const top = c.getYTop();
        const h = c.getYBot() - top;
        for (let k = 1; k < 80; k++) {
          const y = top + h * k / 80.0;
          s += `${d(c.TforY(y))} `;
          if (k % 7 === 0) {
            s += `${d(c.TforY(y))} `;
          }
          if (k % 11 === 0) {
            s += `${d(c.TforY(top + h * (k - 1) / 80.0))} ${d(c.TforY(top + h * (k - 2) / 80.0))} `;
          }
        }
        return `${n++} ${D(c)} : ${sha(s)} ${d(c.TforY(top + h * 0.5))} ${d(c.TforY(top + h * 0.5))}`;
      });
    }
    const c = o3(0, 0, 2, 2, 6, 8, 8, 10, 1);
    for (const t of [-1, 0, 0.3, 0.7, 1.2]) {
      p(() => `dYforT ${d(t)} ${d(old ? c.dYforT(t, 1) : c.dYforT(t))}`);
    }
    const rf = [[5, 0.5], [5, -0.5], [5, 1.2], [5, 0.4999], [0.001, 0.0001], [9.99, 0.99], [5, 0], [5, 1], [10, 1.0000001], [0, 0], [5, NaN]];
    for (const r of rf) {
      p(() => `refine ${hex(r)} ${d(refine(c, r[0], r[1]))} ${d(refine(o3(0, 0, 0, 10, 0, 10, 0, 10, 1), r[0], r[1]))}`);
    }
  }

  section('curve-refine-close');
  for (let k = 0; k < curves.length; k++) {
    const c = curves[k];
    p(() => {
      const top = c.getYTop();
      const h = c.getYBot() - top;
      let s = '';
      for (const a of [[0, 0.3], [0, 0.5], [0.4, 0.6], [0.9, 0.2], [0.5, 0.5]]) {
        s += `${d(refineTforY(c, a[0], top + a[1] * h))} `;
      }
      const fcv = [0, 1, 1.0000001, 1.00000001, 1.0000000001, -1, 1e-9, 100, NaN];
      let f = '';
      for (const a of fcv) {
        for (const b of fcv) {
          f += c.fairlyClose(a, b) ? 't' : 'f';
        }
        f += ' ';
      }
      return `${names[k]} ${s.trim()} | ${f.trim()}`;
    });
  }

  section('compareTo');
  {
    const n2 = ['a1', 'a2', 'a3', 'a4', 'a5', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
    const c2 = [
      o1(4, 0, 0, 10, 1), o1(4, 0, 8, 10, 1), o1(0, 0, 8, 10, -1), o1(0, 0, 0, 10, 1), o1(5, 3, 5, 8, 1),
      o2(4, 0, 0, 5, 4, 10, 1), o2(4, 0, 8, 5, 4, 10, 1), o2(0, 0, 8, 5, 0, 10, 1), o2(3, 2, 9, 6, 3, 9, -1), o2(4, 0, 4, 5, 4, 10, 1), o2(0, 0, 10, 10, 0, 10, 1),
      o3(4, 0, 0, 3, 8, 7, 4, 10, 1), o3(4, 0, 8, 3, 0, 7, 4, 10, 1), o3(0, 0, 8, 2, 0, 8, 8, 10, 1), o3(2, 1, 6, 4, 2, 6, 6, 9, 1), o3(4, 0, 4, 3, 4, 7, 4, 10, 1),
      o3(0, 0, 10, 0, 10, 10, 0, 10, 1), o3(4, 0, 4.00000001, 5, 4, 10, 4, 10, 1), o3(1, 0, 3, 0, 5, 10, 9, 10, 1)
    ];
    let n = 0;
    for (let a = 0; a < c2.length; a++) {
      for (let b = 0; b < c2.length; b++) {
        const x = c2[a];
        const y = c2[b];
        const lo = Math.max(x.getYTop(), y.getYTop());
        const hi = Math.min(x.getYBot(), y.getYBot());
        if (lo >= hi) {
          continue;
        }
        p(() => {
          let s = '';
          for (const r of [[lo, hi], [lo, 1e9], [lo, lo + (hi - lo) / 3]]) {
            const yrange = r.slice();
            const cmp = x.compareTo(y, yrange);
            s += `${cmp} ${d(yrange[1])} | `;
          }
          return `${n++} ${n2[a]} ${n2[b]} ${s.trim()}`;
        });
      }
    }
  }

  section('compareTo-cases');
  {
    const pairs = [
      [o1(-2.9821865544571478, 4, 6.171871488993929, 8, 1), o2(1.8692278898643462, 2, -3.1991257654498915, 2, 11.484744437730289, 6, 1)],
      [o3(4.552505498077956, 3, -3.347110747055668, 3.291607292039137, 10.0989081934555, 0.7662795785657501, 9.903403587594351, 10, 1),
        o1(-2.263923166442627, 1, -5.597844064048418, 6, 1)],
      [o3(9.905192621008117, 2, -2.2290437203967217, 3.1757490356339835, 11.95163441540284, 4.401668074262174, 11.349446304770861, 7, 1),
        o3(-1.1214088774851572, 2, 9.309961087680405, 2, 0.7382733853246428, 0.11052358202194967, 0.24524528078979113, 5, 1)],
      [o3(11.418976672654495, 0, 3.6227231070505095, 3.049666645959796, 1.7519917524196167, -0.03702807288478516, 11.112308987002965, 3, 1),
        o3(0.8512845071271453, 2, 1.926588538999943, 2, 7.498683041659502, 4.025107505277315, 4.045780424981277, 9, 1)],
      [o2(-5.554479718000851, 1, 6.913926003926399, 1, -2.282082257923708, 3, 1),
        o2(6.145523076944762, 0, 11.666805275560733, 3.8664245628129805, 1.2133827243062587, 6, 1)],
      [o3(6.892260795874643, 0, -3.8612687577778795, 0.13943535235684124, -5.27183818783231, -1.789000212582294, 5.672938233089139, 4, 1),
        o2(-3.2083691941613184, 3, 7.220203763442209, 5.380990029955743, 10.242582328730535, 6, 1)],
      [o1(5.53249669612036, 3, 11.154913195015357, 10, 1),
        o3(9.355060822961416, 0, 8.149852044018848, 1.187595011753773, 3.9754078434665736, -2.1101983781485814, 9.620681591155325, 7, 1)]
    ];
    const yrs = [[4, 1e9], [3, 6], [2, 1e9], [2, 3], [1, 3], [3.420853615003104, 3.4208536150031046], [3, 3.000000000000001]];
    for (let k = 0; k < pairs.length; k++) {
      p(() => {
        const y1 = yrs[k].slice();
        const r1 = pairs[k][0].compareTo(pairs[k][1], y1);
        const y2 = yrs[k].slice();
        const r2 = pairs[k][1].compareTo(pairs[k][0], y2);
        return `${k} ${r1} ${d(y1[1])} | ${r2} ${d(y2[1])}`;
      });
    }
  }

  section('compareTo-errors');
  {
    const a1 = o1(4, 0, 0, 10, 1);
    const a2 = o1(0, 0, 8, 10, 1);
    const q = o2(4, 0, 0, 5, 4, 10, 1);
    const q2 = o2(1, 0, 4, 5, 1, 10, 1);
    const c = o3(4, 0, 0, 3, 8, 7, 4, 10, 1);
    p(() => `1 ${thrown(() => a1.compareTo(a2, [5, 5]))}`);
    p(() => `2 ${thrown(() => a1.compareTo(a2, [5, 3]))}`);
    p(() => `3 ${thrown(() => a1.compareTo(a2, [12, 14]))}`);
    p(() => `4 ${thrown(() => a1.compareTo(a2, [3, 14]))}`);
    p(() => `5 ${thrown(() => q.compareTo(q2, [5, 5]))}`);
    p(() => `6 ${thrown(() => q.compareTo(q2, [11, 12]))}`);
    p(() => `7 ${thrown(() => a1.compareTo(q, [5, 5]))}`);
    p(() => `8 ${thrown(() => c.compareTo(a1, [20, 30]))}`);
    const yr = [1, 5];
    p(() => `10 ${a1.compareTo(q, yr)} ${d(yr[1])}`);
    const yr2 = [1, 5];
    p(() => `11 ${q.compareTo(a1, yr2)} ${d(yr2[1])}`);
    const yr3 = [0, 1e9];
    p(() => `12 ${c.compareTo(q, yr3)} ${d(yr3[1])}`);
    const inf1 = o2(1, 0, 2, 5, 1, Infinity, 1);
    const inf2 = o3(1, 0, 0, 3, 2, 7, 1, Infinity, 1);
    const yr4 = [0, Infinity];
    // geom.js never leaves its search when a curve ends at Infinity: the record notes that instead of running it
    const hangs = (run) => (old ? 'old library: does not return (not run)' : run());
    p(() => hangs(() => `13 ${inf1.compareTo(inf2, yr4)} ${d(yr4[1])}`));
    const yr5 = [Infinity, Infinity];
    p(() => hangs(() => `14 ${thrown(() => inf1.compareTo(inf2, yr5))}`));
  }

  section('path-crossings');
  const illegal = (run) => {
    try {
      return run();
    } catch (ex) {
      if (ex.__classes && ex.__classes[1] === 'java.awt.geom.IllegalPathStateException') {
        return `IllegalPathStateException: ${ex.message}`;
      }
      throw ex;
    }
  };
  for (const ps of PATHS) {
    p(() => {
      const s = illegal(() => {
        let t = '';
        for (const y of PY) {
          for (const x of PX) {
            t += `${Curve.pointCrossingsForPath(new TestPath(ps[1]), x, y)},`;
          }
        }
        return t;
      });
      return `point ${ps[0]} ${s}`;
    });
    p(() => {
      const s = illegal(() => {
        let t = '';
        for (const r of RECTS) {
          t += `${ii(Curve.rectCrossingsForPath(new TestPath(ps[1]), r[0], r[1], r[2], r[3]))},`;
        }
        t += `${ii(Curve.rectCrossingsForPath(new TestPath(ps[1]), 0, 0, NaN, 5))},`;
        t += ii(Curve.rectCrossingsForPath(new TestPath(ps[1]), 0, NaN, 5, 5));
        return t;
      });
      return `rect ${ps[0]} ${s}`;
    });
  }

  section('crossings-line');
  {
    const vs = [0, 1, 3, 4];
    let n = 0;
    for (const x0 of vs) {
      for (const y0 of vs) {
        for (const x1 of vs) {
          for (const y1 of vs) {
            p(() => {
              let s = '';
              for (const pt of P6) {
                s += `${Curve.pointCrossingsForLine(pt[0], pt[1], x0, y0, x1, y1)},`;
              }
              for (const r of R4) {
                s += `${ii(Curve.rectCrossingsForLine(0, r[0], r[1], r[2], r[3], x0, y0, x1, y1))},`;
              }
              s += ii(Curve.rectCrossingsForLine(7, 1, 1, 3, 3, x0, y0, x1, y1));
              return `${n++} ${s}`;
            });
          }
        }
      }
    }
  }

  section('crossings-quad');
  {
    const vs = [0, 2, 5];
    let n = 0;
    for (const x0 of vs) {
      for (const y0 of vs) {
        for (const xc of vs) {
          for (const yc of vs) {
            for (const x1 of vs) {
              for (const y1 of vs) {
                p(() => {
                  let s = '';
                  for (const pt of P6) {
                    s += `${Curve.pointCrossingsForQuad(pt[0], pt[1], x0, y0, xc, yc, x1, y1, 0)},`;
                  }
                  for (const r of R4) {
                    s += `${ii(Curve.rectCrossingsForQuad(0, r[0], r[1], r[2], r[3], x0, y0, xc, yc, x1, y1, 0))},`;
                  }
                  s += ii(Curve.rectCrossingsForQuad(7, 1, 1, 3, 3, x0, y0, xc, yc, x1, y1, 0));
                  return `${n++} ${s}`;
                });
              }
            }
          }
        }
      }
    }
  }

  section('crossings-cubic');
  {
    const vs = [0, 2, 5];
    let n = 0;
    for (const st0 of [[1, 0], [4, 5]]) {
      for (const xc0 of vs) {
        for (const yc0 of vs) {
          for (const xc1 of vs) {
            for (const yc1 of vs) {
              for (const x1 of vs) {
                for (const y1 of vs) {
                  p(() => {
                    let s = '';
                    for (const pt of P6) {
                      s += `${Curve.pointCrossingsForCubic(pt[0], pt[1], st0[0], st0[1], xc0, yc0, xc1, yc1, x1, y1, 0)},`;
                    }
                    for (const r of R4) {
                      s += `${ii(Curve.rectCrossingsForCubic(0, r[0], r[1], r[2], r[3], st0[0], st0[1], xc0, yc0, xc1, yc1, x1, y1, 0))},`;
                    }
                    s += ii(Curve.rectCrossingsForCubic(7, 1, 1, 3, 3, st0[0], st0[1], xc0, yc0, xc1, yc1, x1, y1, 0));
                    return `${n++} ${s}`;
                  });
                }
              }
            }
          }
        }
      }
    }
  }

  section('crossings-levels');
  for (const level of [0, 1, 52, 53, 60]) {
    p(() => `${level} ${Curve.pointCrossingsForQuad(2, 2, 0, 0, 2, 2, 4, 4, level)} ${Curve.pointCrossingsForQuad(2.5, 1, 0, 0, 5, 2, 0, 4, level)}`
      + ` ${Curve.pointCrossingsForCubic(2, 2, 0, 0, 1, 1, 3, 3, 4, 4, level)} ${Curve.pointCrossingsForCubic(2.5, 1, 0, 0, 5, 2, 5, 3, 0, 4, level)}`
      + ` ${ii(Curve.rectCrossingsForQuad(0, 1, 1, 3, 3, 0, 0, 2, 2, 4, 4, level))} ${ii(Curve.rectCrossingsForQuad(0, 2, 2, 4, 4, 0, 4, 2, 2, 4, 0, level))}`
      + ` ${ii(Curve.rectCrossingsForCubic(0, 1, 1, 3, 3, 0, 0, 1, 1, 3, 3, 4, 4, level))} ${ii(Curve.rectCrossingsForCubic(0, 2, 2, 4, 4, 0, 4, 1, 3, 3, 1, 4, 0, level))}`);
  }

  return out;
}

/** The sections of the fixture: the lines after each "== name" line, the "#" lines (the Java program) left out. */
function fixtureSections() {
  const sections = new Map();
  let current = null;
  for (const line of fs.readFileSync(new URL('../../fixtures/geom/curve.txt', import.meta.url), 'utf8').split('\n')) {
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

const played = playAll(page, false);
const fixture = fixtureSections();

test('the fixture and the played program have the same sections', () => {
  assert.deepEqual([...played.keys()], [...fixture.keys()]);
});

for (const [name, lines] of fixture) {
  test(`sun.awt.geom.Curve ${name}`, () => {
    const mine = played.get(name);
    assert.equal(mine.length, lines.length, `${name}: ${mine.length} lines played, ${lines.length} in the fixture`);
    for (let k = 0; k < lines.length; k++) {
      assert.equal(mine[k], lines[k], `${name} line ${k + 1}`);
    }
  });
}

test('java.lang.InternalError: a bridged exception that lists the Java class first, then Object and its superclasses', () => {
  const error = new page.java.lang.InternalError('backstepping');
  assert.ok(error instanceof page.java.lang.InternalError);
  assert.deepEqual(Array.from(error.__classes), ['java.lang.Throwable', 'java.lang.InternalError', 'java.lang.Object', 'java.lang.VirtualMachineError', 'java.lang.Error']);
  assert.equal(error.message, 'backstepping');
});

test('the orders carry their Java class names, and Curve is their superclass', () => {
  const { Curve, Order0, Order1, Order2, Order3 } = page.sun.awt.geom;
  assert.deepEqual([Curve, Order0, Order1, Order2, Order3].map((c) => c.__class),
    ['sun.awt.geom.Curve', 'sun.awt.geom.Order0', 'sun.awt.geom.Order1', 'sun.awt.geom.Order2', 'sun.awt.geom.Order3']);
  assert.ok(new Order3(0, 0, 1, 1, 2, 2, 3, 3, 1) instanceof Curve);
});

test('QuadCurve2D, the stand-in for the class of Task 3, is abstract in Java: it holds the solver, and a subclass can still be made', () => {
  const { QuadCurve2D } = page.java.awt.geom;
  class Sub extends QuadCurve2D {}
  assert.ok(new Sub() instanceof QuadCurve2D);
  assert.equal(QuadCurve2D.__class, 'java.awt.geom.QuadCurve2D');
});

// L2-E: where the vendored geom.js (the library the page loads today) and OpenJDK 21 differ, recorded section by section by playing every
// line of the fixture on the old library. Nothing here fails: the record is the test's diagnostic (the differing lines, Java then geom.js).
test('L2-E: the old library played on every section of the fixture (a record, never a failure)', (t) => {
  const old = loadOldGeom();
  old.console = { info() {}, error() {}, log() {}, warn() {} };
  // geom.js tells a double[] by `instanceof Array` of its own realm, so the arrays made here (another realm) are refused as an invalid
  // overload: in its realm an Array is whatever Array.isArray says, which is the harness's change, not the library's
  vm.runInContext('Object.defineProperty(Array, Symbol.hasInstance, { value: function (x) { return Array.isArray(x); } })', old);
  const oldPlayed = playAll(old, true);
  let total = 0;
  let different = 0;
  const rows = [];
  for (const [name, lines] of fixture) {
    const theirs = oldPlayed.get(name);
    const diffs = [];
    lines.forEach((line, k) => {
      if (theirs[k] !== line) {
        diffs.push(k);
        rows.push(`${name} line ${k + 1}\n  java: ${line}\n  old : ${theirs[k]}`);
      }
    });
    total += lines.length;
    different += diffs.length;
    const first = diffs.slice(0, 3).map((k) => `    line ${k + 1}\n      java: ${lines[k].slice(0, 220)}\n      old : ${String(theirs[k]).slice(0, 220)}`);
    t.diagnostic(`L2-E ${name}: ${diffs.length} of ${lines.length} lines differ${first.length > 0 ? `\n${first.join('\n')}` : ''}`);
  }
  t.diagnostic(`L2-E total: ${different} of ${total} lines differ`);
  if (process.env.L2E_OUT) {
    fs.writeFileSync(process.env.L2E_OUT, `${rows.join('\n')}\n\ntotal: ${different} of ${total} lines differ\n`);
  }
});
