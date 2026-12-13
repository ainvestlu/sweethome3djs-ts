/*
 * Copyright (c) 1997, 2018, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.FlatteningPathIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * Flattens the curves of a path iterator: each quadratic or cubic segment is subdivided, at most 10 levels deep, until its control points
 * are within the flatness of the chord, and returned as lines. Java's second constructor, with a recursion limit, and the accessors of the
 * flatness and the limit are not ported: nothing passes a limit or reads them.
 */
namespace java.awt.geom {
    export class FlatteningPathIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.FlatteningPathIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        /** The multiple of the size of a cubic and of a quadratic curve by which the cache of interpolated coordinates grows. */
        private static readonly GROW_SIZE: number = 24;

        /** The maximum number of recursion levels (Java's default limit). */
        private static readonly LIMIT: number = 10;

        private readonly src: PathIterator;

        private readonly squareflat: number;

        /** The cache of interpolated coordinates. */
        private hold: number[] = FlatteningPathIterator.zeros(14);

        private curx: number = 0;

        private cury: number = 0;

        private movx: number = 0;

        private movy: number = 0;

        /** The type of the curve being held. */
        private holdType: number = 0;

        /** The index of the last curve segment being held for interpolation. */
        private holdEnd: number = 0;

        /** The index of the curve segment that was last interpolated. */
        private holdIndex: number = 0;

        /** The recursion level at which each curve being held in storage was generated. */
        private readonly levels: number[] = FlatteningPathIterator.zeros(FlatteningPathIterator.LIMIT + 1);

        /** The index of the entry in the levels array of the curve segment at the holdIndex. */
        private levelIndex: number = 0;

        private done: boolean = false;

        public constructor(src: PathIterator, flatness: number) {
            if (flatness < 0.0) {
                throw new IllegalArgumentException("flatness must be >= 0");
            }
            this.src = src;
            this.squareflat = flatness * flatness;
            this.advance(false);
        }

        private static zeros(count: number): number[] {
            const zeros: number[] = [];
            for (let i = 0; i < count; i++) {
                zeros.push(0);
            }
            return zeros;
        }

        public getWindingRule(): number {
            return this.src.getWindingRule();
        }

        public isDone(): boolean {
            return this.done;
        }

        /** Makes room in the cache for <code>want</code> more coordinates below the hold index, growing it by GROW_SIZE when it has none. */
        private ensureHoldCapacity(want: number): void {
            if (this.holdIndex - want < 0) {
                const have = this.hold.length - this.holdIndex;
                const newsize = this.hold.length + FlatteningPathIterator.GROW_SIZE;
                const newhold: number[] = FlatteningPathIterator.zeros(newsize);
                System.arraycopy(this.hold, this.holdIndex, newhold, this.holdIndex + FlatteningPathIterator.GROW_SIZE, have);
                this.hold = newhold;
                this.holdIndex += FlatteningPathIterator.GROW_SIZE;
                this.holdEnd += FlatteningPathIterator.GROW_SIZE;
            }
        }

        public next(): void {
            this.advance(true);
        }

        /** Moves to the next segment, <code>doNext</code> telling whether the source iterator moves on first (it does not for the first segment). */
        private advance(doNext: boolean): void {
            if (this.holdIndex >= this.holdEnd) {
                if (doNext) {
                    this.src.next();
                }
                if (this.src.isDone()) {
                    this.done = true;
                    return;
                }
                this.holdType = this.src.currentSegment(this.hold);
                this.levelIndex = 0;
                this.levels[0] = 0;
            }
            let level: number;
            switch (this.holdType) {
            case PathIterator.SEG_MOVETO:
            case PathIterator.SEG_LINETO:
                this.curx = this.hold[0];
                this.cury = this.hold[1];
                if (this.holdType === PathIterator.SEG_MOVETO) {
                    this.movx = this.curx;
                    this.movy = this.cury;
                }
                this.holdIndex = 0;
                this.holdEnd = 0;
                break;
            case PathIterator.SEG_CLOSE:
                this.curx = this.movx;
                this.cury = this.movy;
                this.holdIndex = 0;
                this.holdEnd = 0;
                break;
            case PathIterator.SEG_QUADTO:
                if (this.holdIndex >= this.holdEnd) {
                    // Move the coordinates to the end of the array.
                    this.holdIndex = this.hold.length - 6;
                    this.holdEnd = this.hold.length - 2;
                    this.hold[this.holdIndex + 0] = this.curx;
                    this.hold[this.holdIndex + 1] = this.cury;
                    this.hold[this.holdIndex + 2] = this.hold[0];
                    this.hold[this.holdIndex + 3] = this.hold[1];
                    this.hold[this.holdIndex + 4] = this.curx = this.hold[2];
                    this.hold[this.holdIndex + 5] = this.cury = this.hold[3];
                }
                level = this.levels[this.levelIndex];
                while (level < FlatteningPathIterator.LIMIT) {
                    if (QuadCurve2D.getFlatnessSq(this.hold, this.holdIndex) < this.squareflat) {
                        break;
                    }
                    this.ensureHoldCapacity(4);
                    QuadCurve2D.subdivide(this.hold, this.holdIndex, this.hold, this.holdIndex - 4, this.hold, this.holdIndex);
                    this.holdIndex -= 4;
                    // Now that we have subdivided, we have constructed two curves of one depth lower than the original curve. One of those curves is in the hold
                    // array at the indices holdIndex through holdIndex + 5 and the other curve is at the indices holdIndex + 4 through holdIndex + 9.
                    level++;
                    this.levels[this.levelIndex] = level;
                    this.levelIndex++;
                    this.levels[this.levelIndex] = level;
                }
                // This curve segment is flat enough, or it is too deep. Since the end point of the curve is in the same place in the array, we can return it.
                this.holdIndex += 4;
                this.levelIndex--;
                break;
            case PathIterator.SEG_CUBICTO:
                if (this.holdIndex >= this.holdEnd) {
                    // Move the coordinates to the end of the array.
                    this.holdIndex = this.hold.length - 8;
                    this.holdEnd = this.hold.length - 2;
                    this.hold[this.holdIndex + 0] = this.curx;
                    this.hold[this.holdIndex + 1] = this.cury;
                    this.hold[this.holdIndex + 2] = this.hold[0];
                    this.hold[this.holdIndex + 3] = this.hold[1];
                    this.hold[this.holdIndex + 4] = this.hold[2];
                    this.hold[this.holdIndex + 5] = this.hold[3];
                    this.hold[this.holdIndex + 6] = this.curx = this.hold[4];
                    this.hold[this.holdIndex + 7] = this.cury = this.hold[5];
                }
                level = this.levels[this.levelIndex];
                while (level < FlatteningPathIterator.LIMIT) {
                    if (CubicCurve2D.getFlatnessSq(this.hold, this.holdIndex) < this.squareflat) {
                        break;
                    }
                    this.ensureHoldCapacity(6);
                    CubicCurve2D.subdivide(this.hold, this.holdIndex, this.hold, this.holdIndex - 6, this.hold, this.holdIndex);
                    this.holdIndex -= 6;
                    // Now that we have subdivided, we have constructed two curves of one depth lower than the original curve. One of those curves is in the hold
                    // array at the indices holdIndex through holdIndex + 7 and the other curve is at the indices holdIndex + 6 through holdIndex + 13.
                    level++;
                    this.levels[this.levelIndex] = level;
                    this.levelIndex++;
                    this.levels[this.levelIndex] = level;
                }
                // This curve segment is flat enough, or it is too deep. Since the end point of the curve is in the same place in the array, we can return it.
                this.holdIndex += 6;
                this.levelIndex--;
                break;
            }
        }

        /**
         * Stores the current segment in <code>coords</code>: the point of a move to or a line to, the end point of a curve returned as a line to.
         * A <code>Float32Array</code> holds it rounded to floats, as Java's float[] version stores it.
         */
        public currentSegment(coords: PathCoordinates): number {
            if (this.isDone()) {
                throw new NoSuchElementException("flattening iterator out of bounds");
            }
            let type = this.holdType;
            if (type !== PathIterator.SEG_CLOSE) {
                coords[0] = this.hold[this.holdIndex + 0];
                coords[1] = this.hold[this.holdIndex + 1];
                if (type !== PathIterator.SEG_MOVETO) {
                    type = PathIterator.SEG_LINETO;
                }
            }
            return type;
        }
    }
}
