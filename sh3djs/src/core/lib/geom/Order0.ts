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
// sun.awt.geom.Order0: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A curve of order 0: a single point, which Area makes from a move to.
 */
namespace sun.awt.geom {
    export class Order0 extends Curve {
        public static readonly __class: string = "sun.awt.geom.Order0";

        private readonly x: number;

        private readonly y: number;

        public constructor(x: number, y: number) {
            super(Curve.INCREASING);
            this.x = x;
            this.y = y;
        }

        public getOrder(): number {
            return 0;
        }

        public getXTop(): number {
            return this.x;
        }

        public getYTop(): number {
            return this.y;
        }

        public getXBot(): number {
            return this.x;
        }

        public getYBot(): number {
            return this.y;
        }

        public getXMin(): number {
            return this.x;
        }

        public getXMax(): number {
            return this.x;
        }

        public getX0(): number {
            return this.x;
        }

        public getY0(): number {
            return this.y;
        }

        public getX1(): number {
            return this.x;
        }

        public getY1(): number {
            return this.y;
        }

        public XforY(y: number): number {
            return y;
        }

        public TforY(): number {
            return 0;
        }

        public XforT(): number {
            return this.x;
        }

        public YforT(): number {
            return this.y;
        }

        public nextVertical(t0: number, t1: number): number {
            return t1;
        }

        public crossingsFor(): number {
            return 0;
        }

        /** Tells whether the point is strictly inside the rectangle <code>c</code> stands for: then the curve enters it. */
        public accumulateCrossings(c: Crossings): boolean {
            return this.x > c.getXLo() && this.x < c.getXHi() && this.y > c.getYLo() && this.y < c.getYHi();
        }

        public enlarge(r: java.awt.geom.Rectangle2D): void {
            r.add(this.x, this.y);
        }

        public getSubCurve(): Curve {
            return this;
        }

        public getReversedCurve(): Curve {
            return this;
        }

        public getSegment(coords: number[]): number {
            coords[0] = this.x;
            coords[1] = this.y;
            return java.awt.geom.PathIterator.SEG_MOVETO;
        }
    }
}
