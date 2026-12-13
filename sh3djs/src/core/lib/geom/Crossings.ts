/*
 * Copyright (c) 1998, 2018, Oracle and/or its affiliates. All rights reserved.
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
// sun.awt.geom.Crossings: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The Y ranges of a rectangle's left side that a list of curves covers: <code>Area.contains</code> and <code>intersects</code> of a rectangle
 * ask whether the curves to the left of the rectangle's right side leave it (Java's class has a non-zero version and path scanners too,
 * which nothing here uses).
 */
namespace sun.awt.geom {
    export abstract class Crossings {
        public static readonly __class: string = "sun.awt.geom.Crossings";

        protected limit: number = 0;

        protected yranges: number[] = [];

        private readonly xlo: number;

        private readonly ylo: number;

        private readonly xhi: number;

        private readonly yhi: number;

        public constructor(xlo: number, ylo: number, xhi: number, yhi: number) {
            this.xlo = xlo;
            this.ylo = ylo;
            this.xhi = xhi;
            this.yhi = yhi;
        }

        public getXLo(): number {
            return this.xlo;
        }

        public getYLo(): number {
            return this.ylo;
        }

        public getXHi(): number {
            return this.xhi;
        }

        public getYHi(): number {
            return this.yhi;
        }

        /** Records that the Y range from ystart to yend is crossed in the given direction. */
        public abstract record(ystart: number, yend: number, direction: number): void;

        /** Tells whether no range has been recorded. */
        public isEmpty(): boolean {
            return this.limit === 0;
        }

        /** Tells whether the recorded ranges cover the whole range from ystart to yend. */
        public abstract covers(ystart: number, yend: number): boolean;

        /** Accumulates the crossings of the curves with the rectangle's left side, or returns null when a curve enters the rectangle itself. */
        public static findCrossings(curves: Curve[], xlo: number, ylo: number, xhi: number, yhi: number): Crossings | null {
            const cross: Crossings = new Crossings.EvenOdd(xlo, ylo, xhi, yhi);
            for (const c of curves) {
                if (c.accumulateCrossings(cross)) {
                    return null;
                }
            }
            return cross;
        }
    }

    export namespace Crossings {
        /** The crossings under the even-odd rule: the ranges that are crossed an odd number of times. */
        export class EvenOdd extends Crossings {
            public static readonly __class: string = "sun.awt.geom.Crossings.EvenOdd";

            public covers(ystart: number, yend: number): boolean {
                return this.limit === 2 && this.yranges[0] <= ystart && this.yranges[1] >= yend;
            }

            public record(ystart: number, yend: number, direction: number): void {
                if (ystart >= yend) {
                    return;
                }
                let from = 0;
                // Quickly jump over all pairs that are completely "above"
                while (from < this.limit && ystart > this.yranges[from + 1]) {
                    from += 2;
                }
                let to = from;
                while (from < this.limit) {
                    const yrlo = this.yranges[from++];
                    const yrhi = this.yranges[from++];
                    if (yend < yrlo) {
                        // Quickly handle insertion of the new range
                        this.yranges[to++] = ystart;
                        this.yranges[to++] = yend;
                        ystart = yrlo;
                        yend = yrhi;
                        continue;
                    }
                    // The ranges overlap - sort, collapse, insert, iterate
                    let yll: number;
                    let ylh: number;
                    let yhl: number;
                    let yhh: number;
                    if (ystart < yrlo) {
                        yll = ystart;
                        ylh = yrlo;
                    } else {
                        yll = yrlo;
                        ylh = ystart;
                    }
                    if (yend < yrhi) {
                        yhl = yend;
                        yhh = yrhi;
                    } else {
                        yhl = yrhi;
                        yhh = yend;
                    }
                    if (ylh === yhl) {
                        ystart = yll;
                        yend = yhh;
                    } else {
                        if (yll !== ylh) {
                            this.yranges[to++] = yll;
                            this.yranges[to++] = ylh;
                        }
                        ystart = yhl;
                        yend = yhh;
                    }
                    if (ystart >= yend) {
                        break;
                    }
                }
                if (to < from && from < this.limit) {
                    for (let k = 0; k < this.limit - from; k++) {
                        this.yranges[to + k] = this.yranges[from + k];
                    }
                }
                to += this.limit - from;
                if (ystart < yend) {
                    this.yranges[to++] = ystart;
                    this.yranges[to++] = yend;
                }
                this.limit = to;
            }
        }
    }
}
