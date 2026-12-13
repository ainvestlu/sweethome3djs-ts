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
// sun.java2d.pisces.Dasher: our TypeScript port of OpenJDK 8's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/stroke/strokes.txt: stroke.min.js).
/**
 * The dasher: a path consumer that receives the segments of a path and gives its consumer the pieces of them that fall on the dashes of a pattern
 * (the lengths of the dashes and of the gaps, cycled, starting at a phase). The first dash of a closed subpath is held back until its end so that
 * it can be joined to the last one. The arithmetic is double, as stroke.min.js's (ruling L2-C), where Java's is float.
 */
namespace sun.java2d.pisces {
    /**
     * Walks along a curve by length: its leaves are the pieces of the curve (found by cutting it in halves up to four times) that are flat enough to
     * measure as a polyline, and it tells at which parameter a given length is reached.
     */
    class LengthIterator {
        /** The recursion depth of the subdivision. */
        private readonly limit: number;

        private readonly ERR: number;

        private readonly minTincrement: number;

        /** The curve and its left halves down to the current leaf, one row per level. */
        private readonly recCurveStack: number[][];

        /** Whether the right half of the level has been entered (else its left half). */
        private readonly right: boolean[];

        private curveType: number = 0;

        private nextT: number = 0;

        private lenAtNextT: number = 0;

        private lastT: number = 0;

        private lenAtLastT: number = 0;

        private lenAtLastSplit: number = 0;

        private lastSegLenValue: number = 0;

        private recLevel: number = 0;

        private done: boolean = true;

        private readonly curLeafCtrlPolyLengths: number[] = [0, 0, 0];

        private cachedHaveLowAcceleration: number = -1;

        private readonly nextRoots: number[] = [0, 0, 0, 0];

        private readonly flatLeafCoefCache: number[] = [0, 0, -1, 0];

        public constructor(reclimit: number, err: number) {
            this.limit = reclimit;
            this.minTincrement = 1 / (1 << this.limit);
            this.ERR = err;
            this.recCurveStack = [];
            for (let i = 0; i <= reclimit; i++) {
                this.recCurveStack.push([0, 0, 0, 0, 0, 0, 0, 0]);
            }
            this.right = [];
            for (let i = 0; i < reclimit; i++) {
                this.right.push(false);
            }
        }

        /** Starts the walk on the curve at the start of <code>pts</code> (a quadratic for <code>type</code> 6, a cubic for 8). */
        public initializeIterationOnCurve(pts: number[], type: number): void {
            for (let i = 0; i < type; i++) {
                this.recCurveStack[0][i] = pts[i];
            }
            this.curveType = type;
            this.recLevel = 0;
            this.lastT = 0;
            this.lenAtLastT = 0;
            this.nextT = 0;
            this.lenAtNextT = 0;
            this.goLeft();
            this.lenAtLastSplit = 0;
            this.done = this.recLevel === 0;
            this.right[0] = this.done;
            this.lastSegLenValue = 0;
        }

        private haveLowAcceleration(err: number): boolean {
            if (this.cachedHaveLowAcceleration === -1) {
                const len1 = this.curLeafCtrlPolyLengths[0];
                const len2 = this.curLeafCtrlPolyLengths[1];
                if (!Helpers.within(len1, len2, err * len2)) {
                    this.cachedHaveLowAcceleration = 0;
                    return false;
                }
                if (this.curveType === 8) {
                    const len3 = this.curLeafCtrlPolyLengths[2];
                    if (!(Helpers.within(len2, len3, err * len3) && Helpers.within(len1, len3, err * len3))) {
                        this.cachedHaveLowAcceleration = 0;
                        return false;
                    }
                }
                this.cachedHaveLowAcceleration = 1;
                return true;
            }
            return this.cachedHaveLowAcceleration === 1;
        }

        /**
         * Returns the parameter of the curve at which <code>len</code> more of length has been walked since the last split, or 1 when the curve ends
         * first (then <code>lastSegLen()</code> is the length that is left).
         */
        public next(len: number): number {
            const targetLength = this.lenAtLastSplit + len;
            while (this.lenAtNextT < targetLength) {
                if (this.done) {
                    this.lastSegLenValue = this.lenAtNextT - this.lenAtLastSplit;
                    return 1;
                }
                this.goToNextLeaf();
            }
            this.lenAtLastSplit = targetLength;
            const leaflen = this.lenAtNextT - this.lenAtLastT;
            let t = (targetLength - this.lenAtLastT) / leaflen;
            if (!this.haveLowAcceleration(0.05)) {
                if (this.flatLeafCoefCache[2] < 0) {
                    const x = 0 + this.curLeafCtrlPolyLengths[0];
                    const y = x + this.curLeafCtrlPolyLengths[1];
                    if (this.curveType === 8) {
                        const z = y + this.curLeafCtrlPolyLengths[2];
                        this.flatLeafCoefCache[0] = 3 * (x - y) + z;
                        this.flatLeafCoefCache[1] = 3 * (y - 2 * x);
                        this.flatLeafCoefCache[2] = 3 * x;
                        this.flatLeafCoefCache[3] = -z;
                    } else {
                        this.flatLeafCoefCache[0] = 0;
                        this.flatLeafCoefCache[1] = y - 2 * x;
                        this.flatLeafCoefCache[2] = 2 * x;
                        this.flatLeafCoefCache[3] = -y;
                    }
                }
                const a = this.flatLeafCoefCache[0];
                const b = this.flatLeafCoefCache[1];
                const c = this.flatLeafCoefCache[2];
                const d = t * this.flatLeafCoefCache[3];
                const n = Helpers.cubicRootsInAB(a, b, c, d, this.nextRoots, 0, 0, 1);
                if (n === 1 && !isNaN(this.nextRoots[0])) {
                    t = this.nextRoots[0];
                }
            }
            t = t * (this.nextT - this.lastT) + this.lastT;
            if (t >= 1) {
                t = 1;
                this.done = true;
            }
            this.lastSegLenValue = len;
            return t;
        }

        /** Returns the length walked after the last parameter <code>next</code> returned, when it returned 1; else the length asked for. */
        public lastSegLen(): number {
            return this.lastSegLenValue;
        }

        private goToNextLeaf(): void {
            this.recLevel--;
            while (this.right[this.recLevel]) {
                if (this.recLevel === 0) {
                    this.done = true;
                    return;
                }
                this.recLevel--;
            }
            this.right[this.recLevel] = true;
            for (let i = 0; i < this.curveType; i++) {
                this.recCurveStack[this.recLevel + 1][i] = this.recCurveStack[this.recLevel][i];
            }
            this.recLevel++;
            this.goLeft();
        }

        /** Goes down to the leftmost leaf below the current curve, cutting it in halves until one is flat enough to be measured. */
        private goLeft(): void {
            const len = this.onLeaf();
            if (len >= 0) {
                this.lastT = this.nextT;
                this.lenAtLastT = this.lenAtNextT;
                this.nextT += (1 << (this.limit - this.recLevel)) * this.minTincrement;
                this.lenAtNextT += len;
                this.flatLeafCoefCache[2] = -1;
                this.cachedHaveLowAcceleration = -1;
            } else {
                Helpers.subdivide(this.recCurveStack[this.recLevel], 0, this.recCurveStack[this.recLevel + 1], 0, this.recCurveStack[this.recLevel], 0,
                    this.curveType);
                this.right[this.recLevel] = false;
                this.recLevel++;
                this.goLeft();
            }
        }

        /** Returns the length of the current curve if it is a leaf (flat enough, or at the deepest level), else -1. */
        private onLeaf(): number {
            const curve = this.recCurveStack[this.recLevel];
            let polyLen = 0;
            let x0 = curve[0];
            let y0 = curve[1];
            for (let i = 2; i < this.curveType; i += 2) {
                const x1 = curve[i];
                const y1 = curve[i + 1];
                const len = Helpers.linelen(x0, y0, x1, y1);
                polyLen += len;
                this.curLeafCtrlPolyLengths[i / 2 - 1] = len;
                x0 = x1;
                y0 = y1;
            }
            const lineLen = Helpers.linelen(curve[0], curve[1], curve[this.curveType - 2], curve[this.curveType - 1]);
            if (polyLen - lineLen < this.ERR || this.recLevel === this.limit) {
                return (polyLen + lineLen) / 2;
            }
            return -1;
        }
    }

    export class Dasher implements sun.awt.geom.PathConsumer2D {
        private readonly out: sun.awt.geom.PathConsumer2D;

        private readonly dash: number[];

        private readonly startPhase: number;

        private readonly startDashOn: boolean;

        private readonly startIdx: number;

        private starting: boolean;

        private needsMoveTo: boolean = false;

        private idx: number = 0;

        private dashOn: boolean = true;

        private phase: number = 0;

        private sx: number = 0;

        private sy: number = 0;

        private x0: number = 0;

        private y0: number = 0;

        private readonly curCurvepts: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

        /** The segments of the first dash of the subpath, each as its type (4, 6 or 8) then its coordinates, held until the subpath is done. */
        private readonly firstSegmentsBuffer: number[] = [];

        private firstSegidx: number = 0;

        private li: LengthIterator | null = null;

        /** The length of one turn of the pattern. */
        private readonly cycleLen: number;

        /**
         * The most turns of the pattern a phase or a segment may span before the dasher stops walking the pattern (ruling L2-T5-11): a NaN or an
         * infinite length, or a phase that no longer changes when a dash is taken off it, would loop for ever in the script (and did, in the page).
         * The value and the phase reset are those of Marlin's <code>Dasher.MAX_CYCLES</code> (<code>Dasher.java:52-56</code> of OpenJDK 21,
         * jdk-21.0.13.1-ga); the limit on the length of a segment or a curve is ours: Marlin has none (OpenJDK 21 returns on a NaN or infinite point because
         * <code>DMarlinRenderingEngine.pathToLoop</code> drops it before the stroker), and both Pisces references of OpenJDK 8 and the script have no limit at all.
         */
        private static readonly MAX_CYCLES: number = 16000000;

        /**
         * Creates a dasher that gives the dashes to <code>out</code>.
         * @param dash the lengths of the dashes and the gaps, in turn, starting with a dash; at least one is above 0 (BasicStroke checks)
         * @param phase the distance already walked along the pattern, not below 0 (BasicStroke checks)
         */
        public constructor(out: sun.awt.geom.PathConsumer2D, dash: number[], phase: number) {
            this.out = out;
            let cycleLen = 0;
            for (let i = 0; i < dash.length; i++) {
                cycleLen += dash[i];
            }
            this.cycleLen = cycleLen;
            if (!(phase / cycleLen < Dasher.MAX_CYCLES)) {
                // NaN, infinite, or more cycles than the walk below can take: the pattern starts at its beginning (ruling L2-T5-11)
                phase = 0;
            }
            let idx = 0;
            let dashOn = true;
            if (phase > 0) {
                // the whole turns but the first one, off at once, so that the walk below is two turns at most (ruling L2-T5-11): Marlin's Dasher.java:176-186
                // takes all of them, which stops where the script's walk may stop just short of the last turn (a dash of 7e-15 at a dash offset of 100 %)
                const fullcycles = Math.max(0, Math.floor(phase / cycleLen) - 1);
                if ((fullcycles & dash.length & 1) !== 0) {
                    dashOn = !dashOn;
                }
                phase -= fullcycles * cycleLen;
            }
            let d: number;
            while (phase >= (d = dash[idx])) {
                phase -= d;
                idx = (idx + 1) % dash.length;
                dashOn = !dashOn;
            }
            this.dash = dash;
            this.startPhase = this.phase = phase;
            this.dashOn = this.startDashOn = dashOn;
            this.startIdx = idx;
            this.starting = true;
        }

        public moveTo(x0: number, y0: number): void {
            if (this.firstSegidx > 0) {
                this.out.moveTo(this.sx, this.sy);
                this.emitFirstSegments();
            }
            this.needsMoveTo = true;
            this.idx = this.startIdx;
            this.dashOn = this.startDashOn;
            this.phase = this.startPhase;
            this.sx = this.x0 = x0;
            this.sy = this.y0 = y0;
            this.starting = true;
        }

        private emitSeg(buf: number[], off: number, type: number): void {
            switch (type) {
            case 8:
                this.out.curveTo(buf[off + 0], buf[off + 1], buf[off + 2], buf[off + 3], buf[off + 4], buf[off + 5]);
                break;
            case 6:
                this.out.quadTo(buf[off + 0], buf[off + 1], buf[off + 2], buf[off + 3]);
                break;
            default:
                this.out.lineTo(buf[off], buf[off + 1]);
            }
        }

        private emitFirstSegments(): void {
            for (let i = 0; i < this.firstSegidx; ) {
                this.emitSeg(this.firstSegmentsBuffer, i + 1, this.firstSegmentsBuffer[i]);
                i += this.firstSegmentsBuffer[i] - 1;
            }
            this.firstSegidx = 0;
        }

        /**
         * Goes to the end of the segment (a line, a quadratic or a cubic by <code>type</code> 4, 6 or 8) at <code>pts[off]</code>: draws it when the pen is
         * on a dash (held back in the first dash of the subpath), else lifts the pen.
         */
        private goTo(pts: number[], off: number, type: number): void {
            const x = pts[off + type - 4];
            const y = pts[off + type - 3];
            if (this.dashOn) {
                if (this.starting) {
                    this.firstSegmentsBuffer[this.firstSegidx++] = type;
                    for (let i = 0; i < type - 2; i++) {
                        this.firstSegmentsBuffer[this.firstSegidx + i] = pts[off + i];
                    }
                    this.firstSegidx += type - 2;
                } else {
                    if (this.needsMoveTo) {
                        this.out.moveTo(this.x0, this.y0);
                        this.needsMoveTo = false;
                    }
                    this.emitSeg(pts, off, type);
                }
            } else {
                this.starting = false;
                this.needsMoveTo = true;
            }
            this.x0 = x;
            this.y0 = y;
        }

        public lineTo(x1: number, y1: number): void {
            const dx = x1 - this.x0;
            const dy = y1 - this.y0;
            let len = Math.sqrt(dx * dx + dy * dy);
            if (len === 0) {
                return;
            }
            if (!(len / this.cycleLen < Dasher.MAX_CYCLES)) {
                // NaN, infinite or too many turns of the pattern to walk (ruling L2-T5-11): the segment as one piece, the pattern where it was
                this.curCurvepts[0] = x1;
                this.curCurvepts[1] = y1;
                this.goTo(this.curCurvepts, 0, 4);
                return;
            }
            const cx = dx / len;
            const cy = dy / len;
            while (true) {
                const leftInThisDashSegment = this.dash[this.idx] - this.phase;
                if (len <= leftInThisDashSegment) {
                    this.curCurvepts[0] = x1;
                    this.curCurvepts[1] = y1;
                    this.goTo(this.curCurvepts, 0, 4);
                    this.phase += len;
                    if (len === leftInThisDashSegment) {
                        this.phase = 0;
                        this.idx = (this.idx + 1) % this.dash.length;
                        this.dashOn = !this.dashOn;
                    }
                    return;
                }
                const dashdx = this.dash[this.idx] * cx;
                const dashdy = this.dash[this.idx] * cy;
                if (this.phase === 0) {
                    this.curCurvepts[0] = this.x0 + dashdx;
                    this.curCurvepts[1] = this.y0 + dashdy;
                } else {
                    const p = leftInThisDashSegment / this.dash[this.idx];
                    this.curCurvepts[0] = this.x0 + p * dashdx;
                    this.curCurvepts[1] = this.y0 + p * dashdy;
                }
                this.goTo(this.curCurvepts, 0, 4);
                len -= leftInThisDashSegment;
                this.idx = (this.idx + 1) % this.dash.length;
                this.dashOn = !this.dashOn;
                this.phase = 0;
            }
        }

        /** Dashes the quadratic (<code>type</code> 6) or cubic (8) in <code>curCurvepts</code>. */
        private somethingTo(type: number): void {
            if (Dasher.pointCurve(this.curCurvepts, type)) {
                return;
            }
            if (this.tooManyTurns(type)) {
                // a finite curve far longer than the pattern can be walked (ruling L2-T5-11): the curve as one piece, the pattern where it was
                this.goTo(this.curCurvepts, 2, type);
                return;
            }
            if (this.li == null) {
                this.li = new LengthIterator(4, 0.01);
            }
            const li = this.li;
            li.initializeIterationOnCurve(this.curCurvepts, type);
            let curCurveoff = 0;
            let lastSplitT = 0;
            let leftInThisDashSegment = this.dash[this.idx] - this.phase;
            let t = li.next(leftInThisDashSegment);
            while (t < 1) {
                if (t !== 0) {
                    Helpers.subdivideAt((t - lastSplitT) / (1 - lastSplitT), this.curCurvepts, curCurveoff, this.curCurvepts, 0, this.curCurvepts, type, type);
                    lastSplitT = t;
                    this.goTo(this.curCurvepts, 2, type);
                    curCurveoff = type;
                }
                this.idx = (this.idx + 1) % this.dash.length;
                this.dashOn = !this.dashOn;
                this.phase = 0;
                leftInThisDashSegment = this.dash[this.idx];
                t = li.next(leftInThisDashSegment);
            }
            this.goTo(this.curCurvepts, curCurveoff + 2, type);
            this.phase += li.lastSegLen();
            if (this.phase >= this.dash[this.idx]) {
                this.phase = 0;
                this.idx = (this.idx + 1) % this.dash.length;
                this.dashOn = !this.dashOn;
            }
        }

        /**
         * Tells whether the control polygon of the curve in <code>curCurvepts</code> (never shorter than the curve) is finite and spans more turns of
         * the pattern than <code>MAX_CYCLES</code>. A curve with a NaN or infinite point is not told here: it throws in <code>LengthIterator</code>
         * as the script's does (ruling L2-T5-11).
         */
        private tooManyTurns(type: number): boolean {
            let polyLen = 0;
            for (let i = 2; i < type; i += 2) {
                polyLen += Helpers.linelen(this.curCurvepts[i - 2], this.curCurvepts[i - 1], this.curCurvepts[i], this.curCurvepts[i + 1]);
            }
            return isFinite(polyLen) && polyLen / this.cycleLen >= Dasher.MAX_CYCLES;
        }

        /** Tells whether all the points of the curve are the same. */
        private static pointCurve(curve: number[], type: number): boolean {
            for (let i = 2; i < type; i++) {
                if (curve[i] !== curve[i - 2]) {
                    return false;
                }
            }
            return true;
        }

        public curveTo(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): void {
            this.curCurvepts[0] = this.x0;
            this.curCurvepts[1] = this.y0;
            this.curCurvepts[2] = x1;
            this.curCurvepts[3] = y1;
            this.curCurvepts[4] = x2;
            this.curCurvepts[5] = y2;
            this.curCurvepts[6] = x3;
            this.curCurvepts[7] = y3;
            this.somethingTo(8);
        }

        public quadTo(x1: number, y1: number, x2: number, y2: number): void {
            this.curCurvepts[0] = this.x0;
            this.curCurvepts[1] = this.y0;
            this.curCurvepts[2] = x1;
            this.curCurvepts[3] = y1;
            this.curCurvepts[4] = x2;
            this.curCurvepts[5] = y2;
            this.somethingTo(6);
        }

        public closePath(): void {
            this.lineTo(this.sx, this.sy);
            if (this.firstSegidx > 0) {
                if (!this.dashOn || this.needsMoveTo) {
                    this.out.moveTo(this.sx, this.sy);
                }
                this.emitFirstSegments();
            }
            this.moveTo(this.sx, this.sy);
        }

        public pathDone(): void {
            if (this.firstSegidx > 0) {
                this.out.moveTo(this.sx, this.sy);
                this.emitFirstSegments();
            }
            this.out.pathDone();
        }
    }
}
