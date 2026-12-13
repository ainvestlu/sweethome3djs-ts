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
// java.awt.geom.CubicIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The iterator over the outline of a cubic curve: a move to its start and a cubic segment to its end. Java's class has no public name;
 * <code>CubicCurve2D.getPathIterator</code> makes it.
 */
namespace java.awt.geom {
    export class CubicIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.CubicIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        private readonly cubic: CubicCurve2D;

        private readonly affine: AffineTransform | null;

        private index: number = 0;

        public constructor(q: CubicCurve2D, at: AffineTransform | null) {
            this.cubic = q;
            this.affine = at;
        }

        public getWindingRule(): number {
            return PathIterator.WIND_NON_ZERO;
        }

        public isDone(): boolean {
            return this.index > 1;
        }

        public next(): void {
            this.index++;
        }

        /** Stores the current segment in <code>coords</code>: a Float32Array holds it rounded to floats, as Java's float[] version stores it. */
        public currentSegment(coords: PathCoordinates): number {
            if (this.isDone()) {
                throw new NoSuchElementException("cubic iterator iterator out of bounds");
            }
            let type: number;
            if (this.index === 0) {
                coords[0] = this.cubic.getX1();
                coords[1] = this.cubic.getY1();
                type = PathIterator.SEG_MOVETO;
            } else {
                coords[0] = this.cubic.getCtrlX1();
                coords[1] = this.cubic.getCtrlY1();
                coords[2] = this.cubic.getCtrlX2();
                coords[3] = this.cubic.getCtrlY2();
                coords[4] = this.cubic.getX2();
                coords[5] = this.cubic.getY2();
                type = PathIterator.SEG_CUBICTO;
            }
            if (this.affine != null) {
                this.affine.transform(coords, 0, coords, 0, this.index === 0 ? 1 : 3);
            }
            return type;
        }
    }
}
