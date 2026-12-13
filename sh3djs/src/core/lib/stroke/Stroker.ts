/*
 * Copyright (c) 2007, 2015, Oracle and/or its affiliates. All rights reserved.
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
// sun.java2d.pisces.Stroker: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * The stroker: a path consumer that receives the segments of a path and gives its consumer the outline of the path stroked with a pen of the
 * given width, cap and join (the offset curves of both sides, the joins and the caps). The arithmetic is double, as stroke.min.js's (ruling L2-C),
 * where Java's is float.
 */
namespace sun.java2d.pisces {
    /** The curves of the reverse side of the outline, kept as they are made and replayed backwards. */
    class PolyStack {
        private curves: number[] = [];

        private end: number = 0;

        private curveTypes: number[] = [];

        private numCurves: number = 0;

        public isEmpty(): boolean {
            return this.numCurves === 0;
        }

        public pushCubic(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number): void {
            this.curveTypes[this.numCurves++] = 8;
            this.curves[this.end++] = x2;
            this.curves[this.end++] = y2;
            this.curves[this.end++] = x1;
            this.curves[this.end++] = y1;
            this.curves[this.end++] = x0;
            this.curves[this.end++] = y0;
        }

        public pushQuad(x0: number, y0: number, x1: number, y1: number): void {
            this.curveTypes[this.numCurves++] = 6;
            this.curves[this.end++] = x1;
            this.curves[this.end++] = y1;
            this.curves[this.end++] = x0;
            this.curves[this.end++] = y0;
        }

        public pushLine(x: number, y: number): void {
            this.curveTypes[this.numCurves++] = 4;
            this.curves[this.end++] = x;
            this.curves[this.end++] = y;
        }

        /** Gives the last pushed curve to <code>io</code> and removes it. */
        public pop(io: sun.awt.geom.PathConsumer2D): void {
            this.numCurves--;
            const type = this.curveTypes[this.numCurves];
            this.end -= type - 2;
            const end = this.end;
            switch (type) {
            case 8:
                io.curveTo(this.curves[end + 0], this.curves[end + 1], this.curves[end + 2], this.curves[end + 3], this.curves[end + 4], this.curves[end + 5]);
                break;
            case 6:
                io.quadTo(this.curves[end + 0], this.curves[end + 1], this.curves[end + 2], this.curves[end + 3]);
                break;
            default:
                io.lineTo(this.curves[end], this.curves[end + 1]);
            }
        }
    }

    export class Stroker implements sun.awt.geom.PathConsumer2D {
        /** Joins segments with the outer edges extended until they meet (up to the miter limit, else bevelled). */
        public static readonly JOIN_MITER: number = 0;

        /** Joins segments with a circular arc. */
        public static readonly JOIN_ROUND: number = 1;

        /** Joins segments with a straight line between the outer corners. */
        public static readonly JOIN_BEVEL: number = 2;

        /** Ends the open subpaths flat at their end points. */
        public static readonly CAP_BUTT: number = 0;

        /** Ends the open subpaths with a semicircle. */
        public static readonly CAP_ROUND: number = 1;

        /** Ends the open subpaths with a square that extends half the width past the end points. */
        public static readonly CAP_SQUARE: number = 2;

        private static readonly MOVE_TO: number = 0;

        /** A curve, a line or a quadratic. */
        private static readonly DRAWING_OP_TO: number = 1;

        private static readonly CLOSE: number = 2;

        /** The square of the distance between the two offsets of a join below which no round join is drawn: (1000 / 65536). */
        private static readonly ROUND_JOIN_THRESHOLD: number = 1000 / 65536;

        /** The curve whose special points findSubdivPoints looks for, shared by every stroker. */
        private static readonly c: Curve = new Curve();

        private readonly out: sun.awt.geom.PathConsumer2D;

        private readonly capStyle: number;

        private readonly joinStyle: number;

        private readonly lineWidth2: number;

        private readonly offset: number[][] = [[0, 0], [0, 0], [0, 0]];

        private readonly miter: number[] = [0, 0];

        private readonly miterLimitSq: number;

        private prev: number;

        private sx0: number = 0;

        private sy0: number = 0;

        private sdx: number = 0;

        private sdy: number = 0;

        private cx0: number = 0;

        private cy0: number = 0;

        private cdx: number = 0;

        private cdy: number = 0;

        private smx: number = 0;

        private smy: number = 0;

        private cmx: number = 0;

        private cmy: number = 0;

        private readonly reverse: PolyStack = new PolyStack();

        private readonly middle: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        private readonly lp: number[] = [0, 0, 0, 0, 0, 0, 0, 0];

        private readonly rp: number[] = [0, 0, 0, 0, 0, 0, 0, 0];

        /** The cut parameters of a curve: at most 10 (the number of pieces, at most 11, less one). */
        private readonly subdivTs: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        /**
         * Creates a stroker that gives the outline to <code>pc2d</code>.
         * @param lineWidth the width of the pen
         * @param capStyle CAP_BUTT, CAP_ROUND or CAP_SQUARE
         * @param joinStyle JOIN_MITER, JOIN_ROUND or JOIN_BEVEL
         * @param miterLimit the miter length over half the width above which a miter join is bevelled
         */
        public constructor(pc2d: sun.awt.geom.PathConsumer2D, lineWidth: number, capStyle: number, joinStyle: number, miterLimit: number) {
            this.out = pc2d;
            this.lineWidth2 = lineWidth / 2;
            this.capStyle = capStyle;
            this.joinStyle = joinStyle;
            const limit = miterLimit * this.lineWidth2;
            this.miterLimitSq = limit * limit;
            this.prev = Stroker.CLOSE;
        }

        /** Puts in <code>m</code> the offset of length <code>w</code> perpendicular to the direction (lx, ly). */
        private static computeOffset(lx: number, ly: number, w: number, m: number[]): void {
            const len = Math.sqrt(lx * lx + ly * ly);
            if (len === 0) {
                m[0] = m[1] = 0;
            } else {
                m[0] = (ly * w) / len;
                m[1] = -(lx * w) / len;
            }
        }

        /** Tells whether the turn from the direction (dx1, dy1) to (dx2, dy2) is clockwise. */
        private static isCW(dx1: number, dy1: number, dx2: number, dy2: number): boolean {
            return dx1 * dy2 <= dy1 * dx2;
        }

        /**
         * Draws the arc of a round join at (x, y) from the offset (omx, omy) to (mx, my), unless the two are too close for a join to show.
         * <code>rev</code> tells that the arc goes the other way, and is drawn on the reverse side.
         */
        private drawRoundJoin(x: number, y: number, omx: number, omy: number, mx: number, my: number, rev: boolean): void {
            if ((omx === 0 && omy === 0) || (mx === 0 && my === 0)) {
                return;
            }
            const domx = omx - mx;
            const domy = omy - my;
            const len = domx * domx + domy * domy;
            if (len < Stroker.ROUND_JOIN_THRESHOLD) {
                return;
            }
            if (rev) {
                omx = -omx;
                omy = -omy;
                mx = -mx;
                my = -my;
            }
            const cosext = omx * mx + omy * my;
            if (cosext >= 0) {
                this.drawBezApproxForArc(x, y, omx, omy, mx, my, rev);
            } else {
                const nx = my - omy;
                const ny = omx - mx;
                const nlen = Math.sqrt(nx * nx + ny * ny);
                const scale = this.lineWidth2 / nlen;
                let mmx = nx * scale;
                let mmy = ny * scale;
                if (rev) {
                    mmx = -mmx;
                    mmy = -mmy;
                }
                this.drawBezApproxForArc(x, y, omx, omy, mmx, mmy, rev);
                this.drawBezApproxForArc(x, y, mmx, mmy, mx, my, rev);
            }
        }

        /**
         * Draws the Bézier curve that approximates the arc around (cx, cy) from the offset (omx, omy) to (mx, my), at most a quarter circle. Java
         * returns without drawing when the cosine of the half angle reaches 0.5; stroke.min.js has no such test (ruling L2-T5-2).
         */
        private drawBezApproxForArc(cx: number, cy: number, omx: number, omy: number, mx: number, my: number, rev: boolean): void {
            const cosext2 = (omx * mx + omy * my) / (2 * this.lineWidth2 * this.lineWidth2);
            let cv = (4 / 3) * Math.sqrt(0.5 - cosext2) / (1 + Math.sqrt(cosext2 + 0.5));
            if (rev) {
                cv = -cv;
            }
            const x1 = cx + omx;
            const y1 = cy + omy;
            const x2 = x1 - cv * omy;
            const y2 = y1 + cv * omx;
            const x4 = cx + mx;
            const y4 = cy + my;
            const x3 = x4 + cv * my;
            const y3 = y4 - cv * mx;
            this.emitCurveTo(x1, y1, x2, y2, x3, y3, x4, y4, rev);
        }

        /**
         * Draws a round cap around (cx, cy) from the offset (mx, my) through a half turn. The constant is the float 0.55228475 that stroke.min.js
         * has, where Java's literal has more digits (ruling L2-T5-5).
         */
        private drawRoundCap(cx: number, cy: number, mx: number, my: number): void {
            const C = 0.5522848;
            this.emitCurveTo(cx + mx, cy + my, cx + mx - C * my, cy + my + C * mx, cx - my + C * mx, cy + mx + C * my, cx - my, cy + mx, false);
            this.emitCurveTo(cx - my, cy + mx, cx - my - C * mx, cy + mx - C * my, cx - mx - C * my, cy - my + C * mx, cx - mx, cy - my, false);
        }

        /** Puts in <code>m</code>, at <code>off</code>, the intersection of the line (x0, y0)-(x1, y1) with the line (x0p, y0p)-(x1p, y1p). */
        private computeIntersection(x0: number, y0: number, x1: number, y1: number, x0p: number, y0p: number, x1p: number, y1p: number, m: number[],
                                    off: number): void {
            const x10 = x1 - x0;
            const y10 = y1 - y0;
            const x10p = x1p - x0p;
            const y10p = y1p - y0p;
            const den = x10 * y10p - x10p * y10;
            let t = x10p * (y0 - y0p) - y10p * (x0 - x0p);
            t /= den;
            m[off++] = x0 + t * x10;
            m[off] = y0 + t * y10;
        }

        /** Draws the miter of the join at (x0, y0) when it is no longer than the miter limit; the bevel is drawn by the caller. */
        private drawMiter(pdx: number, pdy: number, x0: number, y0: number, dx: number, dy: number, omx: number, omy: number, mx: number, my: number,
                          rev: boolean): void {
            if ((mx === omx && my === omy) || (pdx === 0 && pdy === 0) || (dx === 0 && dy === 0)) {
                return;
            }
            if (rev) {
                omx = -omx;
                omy = -omy;
                mx = -mx;
                my = -my;
            }
            this.computeIntersection((x0 - pdx) + omx, (y0 - pdy) + omy, x0 + omx, y0 + omy, (dx + x0) + mx, (dy + y0) + my, x0 + mx, y0 + my, this.miter, 0);
            const lenSq = (this.miter[0] - x0) * (this.miter[0] - x0) + (this.miter[1] - y0) * (this.miter[1] - y0);
            if (lenSq < this.miterLimitSq) {
                this.emitLineTo(this.miter[0], this.miter[1], rev);
            }
        }

        public moveTo(x0: number, y0: number): void {
            if (this.prev === Stroker.DRAWING_OP_TO) {
                this.finish();
            }
            this.sx0 = this.cx0 = x0;
            this.sy0 = this.cy0 = y0;
            this.cdx = this.sdx = 1;
            this.cdy = this.sdy = 0;
            this.prev = Stroker.MOVE_TO;
        }

        public lineTo(x1: number, y1: number): void {
            let dx = x1 - this.cx0;
            let dy = y1 - this.cy0;
            if (dx === 0 && dy === 0) {
                dx = 1;
            }
            Stroker.computeOffset(dx, dy, this.lineWidth2, this.offset[0]);
            const mx = this.offset[0][0];
            const my = this.offset[0][1];
            this.drawJoin(this.cdx, this.cdy, this.cx0, this.cy0, dx, dy, this.cmx, this.cmy, mx, my);
            this.emitLineTo(this.cx0 + mx, this.cy0 + my);
            this.emitLineTo(x1 + mx, y1 + my);
            this.emitLineTo(this.cx0 - mx, this.cy0 - my, true);
            this.emitLineTo(x1 - mx, y1 - my, true);
            this.cmx = mx;
            this.cmy = my;
            this.cdx = dx;
            this.cdy = dy;
            this.cx0 = x1;
            this.cy0 = y1;
            this.prev = Stroker.DRAWING_OP_TO;
        }

        public closePath(): void {
            if (this.prev !== Stroker.DRAWING_OP_TO) {
                if (this.prev === Stroker.CLOSE) {
                    return;
                }
                this.emitMoveTo(this.cx0, this.cy0 - this.lineWidth2);
                this.cmx = this.smx = 0;
                this.cmy = this.smy = -this.lineWidth2;
                this.cdx = this.sdx = 1;
                this.cdy = this.sdy = 0;
                this.finish();
                return;
            }
            if (this.cx0 !== this.sx0 || this.cy0 !== this.sy0) {
                this.lineTo(this.sx0, this.sy0);
            }
            this.drawJoin(this.cdx, this.cdy, this.cx0, this.cy0, this.sdx, this.sdy, this.cmx, this.cmy, this.smx, this.smy);
            this.emitLineTo(this.sx0 + this.smx, this.sy0 + this.smy);
            this.emitMoveTo(this.sx0 - this.smx, this.sy0 - this.smy);
            this.emitReverse();
            this.prev = Stroker.CLOSE;
            this.emitClose();
        }

        private emitReverse(): void {
            while (!this.reverse.isEmpty()) {
                this.reverse.pop(this.out);
            }
        }

        public pathDone(): void {
            if (this.prev === Stroker.DRAWING_OP_TO) {
                this.finish();
            }
            this.out.pathDone();
            this.prev = Stroker.CLOSE;
        }

        /** Ends an open subpath: the end cap, the reverse side, the start cap and the close. */
        private finish(): void {
            if (this.capStyle === Stroker.CAP_ROUND) {
                this.drawRoundCap(this.cx0, this.cy0, this.cmx, this.cmy);
            } else if (this.capStyle === Stroker.CAP_SQUARE) {
                this.emitLineTo(this.cx0 - this.cmy + this.cmx, this.cy0 + this.cmx + this.cmy);
                this.emitLineTo(this.cx0 - this.cmy - this.cmx, this.cy0 + this.cmx - this.cmy);
            }
            this.emitReverse();
            if (this.capStyle === Stroker.CAP_ROUND) {
                this.drawRoundCap(this.sx0, this.sy0, -this.smx, -this.smy);
            } else if (this.capStyle === Stroker.CAP_SQUARE) {
                this.emitLineTo(this.sx0 + this.smy - this.smx, this.sy0 - this.smx - this.smy);
                this.emitLineTo(this.sx0 + this.smy + this.smx, this.sy0 - this.smx + this.smy);
            }
            this.emitClose();
        }

        private emitMoveTo(x0: number, y0: number): void {
            this.out.moveTo(x0, y0);
        }

        /** Gives the line to the consumer, or, when <code>rev</code> is set, keeps it for the reverse side. */
        private emitLineTo(x1: number, y1: number, rev: boolean = false): void {
            if (rev) {
                this.reverse.pushLine(x1, y1);
            } else {
                this.out.lineTo(x1, y1);
            }
        }

        private emitQuadTo(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, rev: boolean): void {
            if (rev) {
                this.reverse.pushQuad(x0, y0, x1, y1);
            } else {
                this.out.quadTo(x1, y1, x2, y2);
            }
        }

        private emitCurveTo(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, rev: boolean): void {
            if (rev) {
                this.reverse.pushCubic(x0, y0, x1, y1, x2, y2);
            } else {
                this.out.curveTo(x1, y1, x2, y2, x3, y3);
            }
        }

        private emitClose(): void {
            this.out.closePath();
        }

        /** Draws the join at (x0, y0) between the segment that came in (direction (pdx, pdy), offset (omx, omy)) and the one that goes out. */
        private drawJoin(pdx: number, pdy: number, x0: number, y0: number, dx: number, dy: number, omx: number, omy: number, mx: number, my: number): void {
            if (this.prev !== Stroker.DRAWING_OP_TO) {
                this.emitMoveTo(x0 + mx, y0 + my);
                this.sdx = dx;
                this.sdy = dy;
                this.smx = mx;
                this.smy = my;
            } else {
                const cw = Stroker.isCW(pdx, pdy, dx, dy);
                if (this.joinStyle === Stroker.JOIN_MITER) {
                    this.drawMiter(pdx, pdy, x0, y0, dx, dy, omx, omy, mx, my, cw);
                } else if (this.joinStyle === Stroker.JOIN_ROUND) {
                    this.drawRoundJoin(x0, y0, omx, omy, mx, my, cw);
                }
                this.emitLineTo(x0, y0, !cw);
            }
            this.prev = Stroker.DRAWING_OP_TO;
        }

        private static within(x1: number, y1: number, x2: number, y2: number, err: number): boolean {
            return Helpers.within(x1, x2, err) && Helpers.within(y1, y2, err);
        }

        /** Puts in <code>left</code> and <code>right</code> the two offsets of the line from (x1, y1) to (x2, y2), as line coordinates. */
        private getLineOffsets(x1: number, y1: number, x2: number, y2: number, left: number[], right: number[]): void {
            Stroker.computeOffset(x2 - x1, y2 - y1, this.lineWidth2, this.offset[0]);
            left[0] = x1 + this.offset[0][0];
            left[1] = y1 + this.offset[0][1];
            left[2] = x2 + this.offset[0][0];
            left[3] = y2 + this.offset[0][1];
            right[0] = x1 - this.offset[0][0];
            right[1] = y1 - this.offset[0][1];
            right[2] = x2 - this.offset[0][0];
            right[3] = y2 - this.offset[0][1];
        }

        /**
         * Computes the two offset curves of the cubic at <code>pts[off]</code> into <code>leftOff</code> and <code>rightOff</code> and returns how many
         * coordinates each has: 8 for a cubic, 4 when the curve is a line.
         */
        private computeOffsetCubic(pts: number[], off: number, leftOff: number[], rightOff: number[]): number {
            const x1 = pts[off + 0];
            const y1 = pts[off + 1];
            const x2 = pts[off + 2];
            const y2 = pts[off + 3];
            const x3 = pts[off + 4];
            const y3 = pts[off + 5];
            const x4 = pts[off + 6];
            const y4 = pts[off + 7];
            let dx4 = x4 - x3;
            let dy4 = y4 - y3;
            let dx1 = x2 - x1;
            let dy1 = y2 - y1;
            const p1eqp2 = Stroker.within(x1, y1, x2, y2, 6 * sun.awt.geom.Curve.ulp(y2));
            const p3eqp4 = Stroker.within(x3, y3, x4, y4, 6 * sun.awt.geom.Curve.ulp(y4));
            if (p1eqp2 && p3eqp4) {
                this.getLineOffsets(x1, y1, x4, y4, leftOff, rightOff);
                return 4;
            } else if (p1eqp2) {
                dx1 = x3 - x1;
                dy1 = y3 - y1;
            } else if (p3eqp4) {
                dx4 = x4 - x2;
                dy4 = y4 - y2;
            }
            let dotsq = dx1 * dx4 + dy1 * dy4;
            dotsq = dotsq * dotsq;
            const l1sq = dx1 * dx1 + dy1 * dy1;
            const l4sq = dx4 * dx4 + dy4 * dy4;
            if (Helpers.within(dotsq, l1sq * l4sq, 4 * sun.awt.geom.Curve.ulp(dotsq))) {
                this.getLineOffsets(x1, y1, x4, y4, leftOff, rightOff);
                return 4;
            }
            const x = 0.125 * (x1 + 3 * (x2 + x3) + x4);
            const y = 0.125 * (y1 + 3 * (y2 + y3) + y4);
            const dxm = x3 + x4 - x1 - x2;
            const dym = y3 + y4 - y1 - y2;
            Stroker.computeOffset(dx1, dy1, this.lineWidth2, this.offset[0]);
            Stroker.computeOffset(dxm, dym, this.lineWidth2, this.offset[1]);
            Stroker.computeOffset(dx4, dy4, this.lineWidth2, this.offset[2]);
            let x1p = x1 + this.offset[0][0];
            let y1p = y1 + this.offset[0][1];
            let xi = x + this.offset[1][0];
            let yi = y + this.offset[1][1];
            let x4p = x4 + this.offset[2][0];
            let y4p = y4 + this.offset[2][1];
            const invdet43 = 4 / (3 * (dx1 * dy4 - dy1 * dx4));
            let twoPiMP1MP4x = 2 * xi - x1p - x4p;
            let twoPiMP1MP4y = 2 * yi - y1p - y4p;
            let c1 = invdet43 * (dy4 * twoPiMP1MP4x - dx4 * twoPiMP1MP4y);
            let c2 = invdet43 * (dx1 * twoPiMP1MP4y - dy1 * twoPiMP1MP4x);
            let x2p = x1p + c1 * dx1;
            let y2p = y1p + c1 * dy1;
            let x3p = x4p + c2 * dx4;
            let y3p = y4p + c2 * dy4;
            leftOff[0] = x1p;
            leftOff[1] = y1p;
            leftOff[2] = x2p;
            leftOff[3] = y2p;
            leftOff[4] = x3p;
            leftOff[5] = y3p;
            leftOff[6] = x4p;
            leftOff[7] = y4p;
            x1p = x1 - this.offset[0][0];
            y1p = y1 - this.offset[0][1];
            xi = xi - 2 * this.offset[1][0];
            yi = yi - 2 * this.offset[1][1];
            x4p = x4 - this.offset[2][0];
            y4p = y4 - this.offset[2][1];
            twoPiMP1MP4x = 2 * xi - x1p - x4p;
            twoPiMP1MP4y = 2 * yi - y1p - y4p;
            c1 = invdet43 * (dy4 * twoPiMP1MP4x - dx4 * twoPiMP1MP4y);
            c2 = invdet43 * (dx1 * twoPiMP1MP4y - dy1 * twoPiMP1MP4x);
            x2p = x1p + c1 * dx1;
            y2p = y1p + c1 * dy1;
            x3p = x4p + c2 * dx4;
            y3p = y4p + c2 * dy4;
            rightOff[0] = x1p;
            rightOff[1] = y1p;
            rightOff[2] = x2p;
            rightOff[3] = y2p;
            rightOff[4] = x3p;
            rightOff[5] = y3p;
            rightOff[6] = x4p;
            rightOff[7] = y4p;
            return 8;
        }

        /**
         * Computes the two offset curves of the quadratic at <code>pts[off]</code> into <code>leftOff</code> and <code>rightOff</code> and returns how
         * many coordinates each has: 6 for a quadratic, 4 when the offsets do not meet (the curve is a line).
         */
        private computeOffsetQuad(pts: number[], off: number, leftOff: number[], rightOff: number[]): number {
            const x1 = pts[off + 0];
            const y1 = pts[off + 1];
            const x2 = pts[off + 2];
            const y2 = pts[off + 3];
            const x3 = pts[off + 4];
            const y3 = pts[off + 5];
            const dx3 = x3 - x2;
            const dy3 = y3 - y2;
            const dx1 = x2 - x1;
            const dy1 = y2 - y1;
            Stroker.computeOffset(dx1, dy1, this.lineWidth2, this.offset[0]);
            Stroker.computeOffset(dx3, dy3, this.lineWidth2, this.offset[1]);
            leftOff[0] = x1 + this.offset[0][0];
            leftOff[1] = y1 + this.offset[0][1];
            leftOff[4] = x3 + this.offset[1][0];
            leftOff[5] = y3 + this.offset[1][1];
            rightOff[0] = x1 - this.offset[0][0];
            rightOff[1] = y1 - this.offset[0][1];
            rightOff[4] = x3 - this.offset[1][0];
            rightOff[5] = y3 - this.offset[1][1];
            let x1p = leftOff[0];
            let y1p = leftOff[1];
            let x3p = leftOff[4];
            let y3p = leftOff[5];
            this.computeIntersection(x1p, y1p, x1p + dx1, y1p + dy1, x3p, y3p, x3p - dx3, y3p - dy3, leftOff, 2);
            let cx = leftOff[2];
            let cy = leftOff[3];
            if (!(isFinite(cx) && isFinite(cy))) {
                x1p = rightOff[0];
                y1p = rightOff[1];
                x3p = rightOff[4];
                y3p = rightOff[5];
                this.computeIntersection(x1p, y1p, x1p + dx1, y1p + dy1, x3p, y3p, x3p - dx3, y3p - dy3, rightOff, 2);
                cx = rightOff[2];
                cy = rightOff[3];
                if (!(isFinite(cx) && isFinite(cy))) {
                    this.getLineOffsets(x1, y1, x3, y3, leftOff, rightOff);
                    return 4;
                }
                leftOff[2] = 2 * x2 - cx;
                leftOff[3] = 2 * y2 - cy;
                return 6;
            }
            rightOff[2] = 2 * x2 - cx;
            rightOff[3] = 2 * y2 - cy;
            return 6;
        }

        /**
         * Puts in <code>ts</code> the parameters at which the curve <code>pts</code> (a quadratic for <code>type</code> 6, a cubic for 8) has to be cut
         * before its offset is computed: the extrema of x and y in the frame of its first segment, the inflection points of a cubic and the points where
         * the radius of curvature is <code>w</code>. They are sorted and in (0.0001, 0.9999); returns how many.
         */
        private static findSubdivPoints(pts: number[], ts: number[], type: number, w: number): number {
            const x12 = pts[2] - pts[0];
            const y12 = pts[3] - pts[1];
            if (y12 !== 0 && x12 !== 0) {
                const hypot = Math.sqrt(x12 * x12 + y12 * y12);
                const cos = x12 / hypot;
                const sin = y12 / hypot;
                const x1 = cos * pts[0] + sin * pts[1];
                const y1 = cos * pts[1] - sin * pts[0];
                const x2 = cos * pts[2] + sin * pts[3];
                const y2 = cos * pts[3] - sin * pts[2];
                const x3 = cos * pts[4] + sin * pts[5];
                const y3 = cos * pts[5] - sin * pts[4];
                if (type === 8) {
                    const x4 = cos * pts[6] + sin * pts[7];
                    const y4 = cos * pts[7] - sin * pts[6];
                    Stroker.c.setCubic(x1, y1, x2, y2, x3, y3, x4, y4);
                } else {
                    Stroker.c.setQuad(x1, y1, x2, y2, x3, y3);
                }
            } else {
                Stroker.c.setPoints(pts, type);
            }
            let ret = 0;
            ret += Stroker.c.dxRoots(ts, ret);
            ret += Stroker.c.dyRoots(ts, ret);
            if (type === 8) {
                ret += Stroker.c.infPoints(ts, ret);
            }
            ret += Stroker.c.rootsOfROCMinusW(ts, ret, w, 1e-4);
            ret = Helpers.filterOutNotInAB(ts, 0, ret, 1e-4, 0.9999);
            Helpers.isort(ts, 0, ret);
            return ret;
        }

        public curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
            const middle = this.middle;
            middle[0] = this.cx0;
            middle[1] = this.cy0;
            middle[2] = x1;
            middle[3] = y1;
            middle[4] = x2;
            middle[5] = y2;
            middle[6] = x3;
            middle[7] = y3;
            const xf = middle[6];
            const yf = middle[7];
            let dxs = middle[2] - middle[0];
            let dys = middle[3] - middle[1];
            let dxf = middle[6] - middle[4];
            let dyf = middle[7] - middle[5];
            const p1eqp2 = dxs === 0 && dys === 0;
            const p3eqp4 = dxf === 0 && dyf === 0;
            if (p1eqp2) {
                dxs = middle[4] - middle[0];
                dys = middle[5] - middle[1];
                if (dxs === 0 && dys === 0) {
                    dxs = middle[6] - middle[0];
                    dys = middle[7] - middle[1];
                }
            }
            if (p3eqp4) {
                dxf = middle[6] - middle[2];
                dyf = middle[7] - middle[3];
                if (dxf === 0 && dyf === 0) {
                    dxf = middle[6] - middle[0];
                    dyf = middle[7] - middle[1];
                }
            }
            if (dxs === 0 && dys === 0) {
                this.lineTo(middle[0], middle[1]);
                return;
            }
            if (Math.abs(dxs) < 0.1 && Math.abs(dys) < 0.1) {
                const len = Math.sqrt(dxs * dxs + dys * dys);
                dxs /= len;
                dys /= len;
            }
            if (Math.abs(dxf) < 0.1 && Math.abs(dyf) < 0.1) {
                const len = Math.sqrt(dxf * dxf + dyf * dyf);
                dxf /= len;
                dyf /= len;
            }
            Stroker.computeOffset(dxs, dys, this.lineWidth2, this.offset[0]);
            const mx = this.offset[0][0];
            const my = this.offset[0][1];
            this.drawJoin(this.cdx, this.cdy, this.cx0, this.cy0, dxs, dys, this.cmx, this.cmy, mx, my);
            const nSplits = Stroker.findSubdivPoints(middle, this.subdivTs, 8, this.lineWidth2);
            let kind = 0;
            Curve.breakPtsAtTs(middle, 8, this.subdivTs, nSplits, (curCurveOff: number): void => {
                kind = this.computeOffsetCubic(middle, curCurveOff, this.lp, this.rp);
                this.emitLineTo(this.lp[0], this.lp[1]);
                if (kind === 8) {
                    this.emitCurveTo(this.lp[0], this.lp[1], this.lp[2], this.lp[3], this.lp[4], this.lp[5], this.lp[6], this.lp[7], false);
                    this.emitCurveTo(this.rp[0], this.rp[1], this.rp[2], this.rp[3], this.rp[4], this.rp[5], this.rp[6], this.rp[7], true);
                } else {
                    this.emitLineTo(this.lp[2], this.lp[3]);
                    this.emitLineTo(this.rp[0], this.rp[1], true);
                }
                this.emitLineTo(this.rp[kind - 2], this.rp[kind - 1], true);
            });
            this.cmx = (this.lp[kind - 2] - this.rp[kind - 2]) / 2;
            this.cmy = (this.lp[kind - 1] - this.rp[kind - 1]) / 2;
            this.cdx = dxf;
            this.cdy = dyf;
            this.cx0 = xf;
            this.cy0 = yf;
            this.prev = Stroker.DRAWING_OP_TO;
        }

        public quadTo(x1: number, y1: number, x2: number, y2: number): void {
            const middle = this.middle;
            middle[0] = this.cx0;
            middle[1] = this.cy0;
            middle[2] = x1;
            middle[3] = y1;
            middle[4] = x2;
            middle[5] = y2;
            const xf = middle[4];
            const yf = middle[5];
            let dxs = middle[2] - middle[0];
            let dys = middle[3] - middle[1];
            let dxf = middle[4] - middle[2];
            let dyf = middle[5] - middle[3];
            if ((dxs === 0 && dys === 0) || (dxf === 0 && dyf === 0)) {
                dxs = dxf = middle[4] - middle[0];
                dys = dyf = middle[5] - middle[1];
            }
            if (dxs === 0 && dys === 0) {
                this.lineTo(middle[0], middle[1]);
                return;
            }
            if (Math.abs(dxs) < 0.1 && Math.abs(dys) < 0.1) {
                const len = Math.sqrt(dxs * dxs + dys * dys);
                dxs /= len;
                dys /= len;
            }
            if (Math.abs(dxf) < 0.1 && Math.abs(dyf) < 0.1) {
                const len = Math.sqrt(dxf * dxf + dyf * dyf);
                dxf /= len;
                dyf /= len;
            }
            Stroker.computeOffset(dxs, dys, this.lineWidth2, this.offset[0]);
            const mx = this.offset[0][0];
            const my = this.offset[0][1];
            this.drawJoin(this.cdx, this.cdy, this.cx0, this.cy0, dxs, dys, this.cmx, this.cmy, mx, my);
            const nSplits = Stroker.findSubdivPoints(middle, this.subdivTs, 6, this.lineWidth2);
            let kind = 0;
            Curve.breakPtsAtTs(middle, 6, this.subdivTs, nSplits, (curCurveOff: number): void => {
                kind = this.computeOffsetQuad(middle, curCurveOff, this.lp, this.rp);
                this.emitLineTo(this.lp[0], this.lp[1]);
                if (kind === 6) {
                    this.emitQuadTo(this.lp[0], this.lp[1], this.lp[2], this.lp[3], this.lp[4], this.lp[5], false);
                    this.emitQuadTo(this.rp[0], this.rp[1], this.rp[2], this.rp[3], this.rp[4], this.rp[5], true);
                } else {
                    this.emitLineTo(this.lp[2], this.lp[3]);
                    this.emitLineTo(this.rp[0], this.rp[1], true);
                }
                this.emitLineTo(this.rp[kind - 2], this.rp[kind - 1], true);
            });
            this.cmx = (this.lp[kind - 2] - this.rp[kind - 2]) / 2;
            this.cmy = (this.lp[kind - 1] - this.rp[kind - 1]) / 2;
            this.cdx = dxf;
            this.cdy = dyf;
            this.cx0 = xf;
            this.cy0 = yf;
            this.prev = Stroker.DRAWING_OP_TO;
        }
    }
}
