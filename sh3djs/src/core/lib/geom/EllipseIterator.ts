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
// java.awt.geom.EllipseIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The iterator over the outline of an ellipse: a move to, four cubic segments and a close. Java's class has no public name;
 * <code>Ellipse2D.getPathIterator</code> makes it.
 */
namespace java.awt.geom {
    export class EllipseIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.EllipseIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        /** The control value of the cubic curves that approximate a quarter of an ellipse. */
        public static readonly CtrlVal: number = 0.5522847498307933;

        private static readonly pcv: number = 0.5 + EllipseIterator.CtrlVal * 0.5;

        private static readonly ncv: number = 0.5 - EllipseIterator.CtrlVal * 0.5;

        private static readonly ctrlpts: number[][] = [
            [1.0, EllipseIterator.pcv, EllipseIterator.pcv, 1.0, 0.5, 1.0],
            [EllipseIterator.ncv, 1.0, 0.0, EllipseIterator.pcv, 0.0, 0.5],
            [0.0, EllipseIterator.ncv, EllipseIterator.ncv, 0.0, 0.5, 0.0],
            [EllipseIterator.pcv, 0.0, 1.0, EllipseIterator.ncv, 1.0, 0.5]
        ];

        private readonly x: number;

        private readonly y: number;

        private readonly w: number;

        private readonly h: number;

        private readonly affine: AffineTransform | null;

        private index: number = 0;

        public constructor(e: Ellipse2D, at: AffineTransform | null) {
            this.x = e.getX();
            this.y = e.getY();
            this.w = e.getWidth();
            this.h = e.getHeight();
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

        /** Stores the current segment in <code>coords</code>: a Float32Array holds it rounded to floats, as Java's float[] version stores it. */
        public currentSegment(coords: PathCoordinates): number {
            if (this.isDone()) {
                throw new NoSuchElementException("ellipse iterator out of bounds");
            }
            if (this.index === 5) {
                return PathIterator.SEG_CLOSE;
            }
            if (this.index === 0) {
                const ctrls = EllipseIterator.ctrlpts[3];
                coords[0] = this.x + ctrls[4] * this.w;
                coords[1] = this.y + ctrls[5] * this.h;
                if (this.affine != null) {
                    this.affine.transform(coords, 0, coords, 0, 1);
                }
                return PathIterator.SEG_MOVETO;
            }
            const ctrls = EllipseIterator.ctrlpts[this.index - 1];
            coords[0] = this.x + ctrls[0] * this.w;
            coords[1] = this.y + ctrls[1] * this.h;
            coords[2] = this.x + ctrls[2] * this.w;
            coords[3] = this.y + ctrls[3] * this.h;
            coords[4] = this.x + ctrls[4] * this.w;
            coords[5] = this.y + ctrls[5] * this.h;
            if (this.affine != null) {
                this.affine.transform(coords, 0, coords, 0, 3);
            }
            return PathIterator.SEG_CUBICTO;
        }
    }
}
