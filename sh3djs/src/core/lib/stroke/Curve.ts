/*
 * Copyright (c) 2007, 2011, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied this code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License version
 * 2 along with this work; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin St, Fifth Floor, Boston, MA 02110-1301 USA.
 *
 * Please contact Oracle, 500 Oracle Parkway, Redwood Shores, CA 94065 USA
 * or visit www.oracle.com if you need additional information or have any
 * questions.
 */
// sun.java2d.pisces.Curve: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * A cubic or quadratic Bézier curve in polynomial form (ax t^3 + bx t^2 + cx t + dx, and the same for y), with its first derivative's
 * coefficients, as the stroker uses it to find where to cut a curve before it offsets it. The arithmetic is double (ruling L2-C).
 */
namespace sun.java2d.pisces {
    export class Curve {
        public ax: number = 0;

        public ay: number = 0;

        public bx: number = 0;

        public by: number = 0;

        public cx: number = 0;

        public cy: number = 0;

        public dx: number = 0;

        public dy: number = 0;

        public dax: number = 0;

        public day: number = 0;

        public dbx: number = 0;

        public dby: number = 0;

        /** Sets this curve to the cubic with the end points (x1, y1) and (x4, y4) and the control points (x2, y2) and (x3, y3). */
        public setCubic(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number): void {
            this.ax = 3 * (x2 - x3) + x4 - x1;
            this.ay = 3 * (y2 - y3) + y4 - y1;
            this.bx = 3 * (x1 - 2 * x2 + x3);
            this.by = 3 * (y1 - 2 * y2 + y3);
            this.cx = 3 * (x2 - x1);
            this.cy = 3 * (y2 - y1);
            this.dx = x1;
            this.dy = y1;
            this.dax = 3 * this.ax;
            this.day = 3 * this.ay;
            this.dbx = 2 * this.bx;
            this.dby = 2 * this.by;
        }

        /** Sets this curve to the quadratic with the end points (x1, y1) and (x3, y3) and the control point (x2, y2). */
        public setQuad(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
            this.ax = this.ay = 0;
            this.bx = x1 - 2 * x2 + x3;
            this.by = y1 - 2 * y2 + y3;
            this.cx = 2 * (x2 - x1);
            this.cy = 2 * (y2 - y1);
            this.dx = x1;
            this.dy = y1;
            this.dax = 0;
            this.day = 0;
            this.dbx = 2 * this.bx;
            this.dby = 2 * this.by;
        }

        /** Sets this curve to the cubic (type 8) or quadratic (type 6) whose coordinates are the first of <code>points</code>. */
        public setPoints(points: number[], type: number): void {
            if (type === 8) {
                this.setCubic(points[0], points[1], points[2], points[3], points[4], points[5], points[6], points[7]);
            } else {
                this.setQuad(points[0], points[1], points[2], points[3], points[4], points[5]);
            }
        }

        /** Puts the roots of the derivative of x(t) in <code>roots</code> from <code>off</code> and returns how many. */
        public dxRoots(roots: number[], off: number): number {
            return Helpers.quadraticRoots(this.dax, this.dbx, this.cx, roots, off);
        }

        /** Puts the roots of the derivative of y(t) in <code>roots</code> from <code>off</code> and returns how many. */
        public dyRoots(roots: number[], off: number): number {
            return Helpers.quadraticRoots(this.day, this.dby, this.cy, roots, off);
        }

        /** Puts the inflection points of the curve (the roots of x'(t) y''(t) - y'(t) x''(t)) in <code>pts</code> from <code>off</code> and returns how many. */
        public infPoints(pts: number[], off: number): number {
            const a = this.dax * this.dby - this.dbx * this.day;
            const b = 2 * (this.cy * this.dax - this.day * this.cx);
            const c = this.cy * this.dbx - this.cx * this.dby;
            return Helpers.quadraticRoots(a, b, c, pts, off);
        }

        private perpendiculardfddf(pts: number[], off: number): number {
            const a = 2 * (this.dax * this.dax + this.day * this.day);
            const b = 3 * (this.dax * this.dbx + this.day * this.dby);
            const c = 2 * (this.dax * this.cx + this.day * this.cy) + this.dbx * this.dbx + this.dby * this.dby;
            const d = this.dbx * this.cx + this.dby * this.cy;
            return Helpers.cubicRootsInAB(a, b, c, d, pts, off, 0, 1);
        }

        /**
         * Puts in <code>roots</code>, from <code>off</code>, the parameters at which the radius of curvature is <code>w</code> (the half width of the
         * stroke, where the offset curve would cusp) and returns how many.
         */
        public rootsOfROCMinusW(roots: number[], off: number, w: number, err: number): number {
            let ret = off;
            let numPerpdfddf = this.perpendiculardfddf(roots, off);
            let t0 = 0;
            let ft0 = this.ROCsq(t0) - w * w;
            roots[off + numPerpdfddf] = 1;
            numPerpdfddf++;
            for (let i = off; i < off + numPerpdfddf; i++) {
                const t1 = roots[i];
                const ft1 = this.ROCsq(t1) - w * w;
                if (ft0 === 0) {
                    roots[ret++] = t0;
                } else if (ft1 * ft0 < 0) {
                    roots[ret++] = this.falsePositionROCsqMinusX(t0, t1, w * w, err);
                }
                t0 = t1;
                ft0 = ft1;
            }
            return ret - off;
        }

        /**
         * Replaces an infinite value by <code>Number.MAX_VALUE</code> (a positive one) or <code>Number.MIN_VALUE</code> (a negative one) as stroke.min.js
         * does, where Java's values are those of a float (ruling L2-T5-4).
         */
        private static eliminateInf(x: number): number {
            return x === Infinity ? Number.MAX_VALUE : (x === -Infinity ? Number.MIN_VALUE : x);
        }

        private falsePositionROCsqMinusX(x0: number, x1: number, x: number, err: number): number {
            const iterLimit = 100;
            let side = 0;
            let t = x1;
            let ft = Curve.eliminateInf(this.ROCsq(t) - x);
            let s = x0;
            let fs = Curve.eliminateInf(this.ROCsq(s) - x);
            let r = s;
            for (let i = 0; i < iterLimit && Math.abs(t - s) > err * Math.abs(t + s); i++) {
                r = (fs * t - ft * s) / (fs - ft);
                const fr = this.ROCsq(r) - x;
                if (Curve.sameSign(fr, ft)) {
                    ft = fr;
                    t = r;
                    if (side < 0) {
                        fs /= (1 << (-side));
                        side--;
                    } else {
                        side = -1;
                    }
                } else if (fr * fs > 0) {
                    fs = fr;
                    s = r;
                    if (side > 0) {
                        ft /= (1 << side);
                        side++;
                    } else {
                        side = 1;
                    }
                } else {
                    break;
                }
            }
            return r;
        }

        private static sameSign(x: number, y: number): boolean {
            return (x < 0 && y < 0) || (x > 0 && y > 0);
        }

        /** Returns the square of the radius of curvature at <code>t</code>. */
        private ROCsq(t: number): number {
            const dx = t * (t * this.dax + this.dbx) + this.cx;
            const dy = t * (t * this.day + this.dby) + this.cy;
            const ddx = 2 * this.dax * t + this.dbx;
            const ddy = 2 * this.day * t + this.dby;
            const dx2dy2 = dx * dx + dy * dy;
            const ddx2ddy2 = ddx * ddx + ddy * ddy;
            const ddxdxddydy = ddx * dx + ddy * dy;
            return dx2dy2 * ((dx2dy2 * dx2dy2) / (dx2dy2 * ddx2ddy2 - ddxdxddydy * ddxdxddydy));
        }

        /**
         * Cuts the curve of <code>pts</code> (a quadratic for <code>type</code> 6, a cubic for 8) at the parameters <code>ts[0, numTs)</code>, in
         * increasing order, and calls <code>visit</code> with the offset in <code>pts</code> of each piece in turn. The pieces are made in place: the
         * piece at offset 0 is the one just cut off, and the last piece is the rest, at offset <code>type</code> (the offset 0 when there is no cut).
         * Java returns an iterator of those offsets; the work and the order are the same.
         */
        public static breakPtsAtTs(pts: number[], type: number, ts: number[], numTs: number, visit: (off: number) => void): void {
            let curCurveOff = 0;
            let prevT = 0;
            for (let i = 0; i <= numTs; i++) {
                if (i < numTs) {
                    const curT = ts[i];
                    const splitT = (curT - prevT) / (1 - prevT);
                    Helpers.subdivideAt(splitT, pts, curCurveOff, pts, 0, pts, type, type);
                    prevT = curT;
                    visit(0);
                    curCurveOff = type;
                } else {
                    visit(curCurveOff);
                }
            }
        }
    }
}
