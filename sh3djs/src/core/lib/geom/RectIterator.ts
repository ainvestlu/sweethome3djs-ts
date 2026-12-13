/*
 * Copyright (c) 1997, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.RectIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The iterator over the outline of a rectangle: a move to its corner, three lines to the other corners, a line back and a close.
 * Java's class has no public name; <code>Rectangle2D.getPathIterator</code> makes it.
 */
namespace java.awt.geom {
    export class RectIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.RectIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        private readonly x: number;

        private readonly y: number;

        private readonly w: number;

        private readonly h: number;

        private readonly affine: AffineTransform | null;

        private index: number = 0;

        public constructor(r: Rectangle2D, at: AffineTransform | null) {
            this.x = r.getX();
            this.y = r.getY();
            this.w = r.getWidth();
            this.h = r.getHeight();
            this.affine = at;
            if (this.w < 0 || this.h < 0) {
                this.index = 6;
            }
        }

        public getWindingRule(): number {
            return PathIterator.WIND_NON_ZERO;
        }

        public isDone(): boolean {
            return this.index > 5;
        }

        public next(): void {
            this.index++;
        }

        /** Stores the current corner in <code>coords</code>: a Float32Array holds it rounded to floats, as Java's float[] version computes. */
        public currentSegment(coords: PathCoordinates): number {
            if (this.isDone()) {
                throw new NoSuchElementException("rect iterator out of bounds");
            }
            if (this.index === 5) {
                return PathIterator.SEG_CLOSE;
            }
            const toFloat = coords instanceof Float32Array ? Math.fround : RectIterator.identity;
            coords[0] = toFloat(this.x);
            coords[1] = toFloat(this.y);
            if (this.index === 1 || this.index === 2) {
                coords[0] += toFloat(this.w);
            }
            if (this.index === 2 || this.index === 3) {
                coords[1] += toFloat(this.h);
            }
            if (this.affine != null) {
                this.affine.transform(coords, 0, coords, 0, 1);
            }
            return this.index === 0 ? PathIterator.SEG_MOVETO : PathIterator.SEG_LINETO;
        }

        private static identity(value: number): number {
            return value;
        }
    }
}
