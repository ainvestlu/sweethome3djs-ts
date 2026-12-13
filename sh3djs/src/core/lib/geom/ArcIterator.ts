/*
 * Copyright (c) 1997, 2003, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.ArcIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The iterator over the outline of an arc: a move to, up to four cubic segments, then the lines that close an arc of type CHORD or PIE. Java's
 * class has no public name; <code>Arc2D.getPathIterator</code> makes it.
 */
namespace java.awt.geom {
    export class ArcIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.ArcIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        private readonly x: number;

        private readonly y: number;

        private readonly w: number;

        private readonly h: number;

        private readonly angStRad: number;

        private increment: number;

        private cv: number;

        private readonly affine: AffineTransform | null;

        private index: number = 0;

        private arcSegs: number;

        private lineSegs: number = 0;

        public constructor(a: Arc2D, at: AffineTransform | null) {
            this.w = a.getWidth() / 2;
            this.h = a.getHeight() / 2;
            this.x = a.getX() + this.w;
            this.y = a.getY() + this.h;
            this.angStRad = -Math.toRadians(a.getAngleStart());
            this.affine = at;
            const ext = -a.getAngleExtent();
            if (ext >= 360.0 || ext <= -360) {
                this.arcSegs = 4;
                this.increment = Math.PI / 2;
                this.cv = 0.5522847498307933;
                if (ext < 0) {
                    this.increment = -this.increment;
                    this.cv = -this.cv;
                }
            } else {
                // Java's (int) cast: a NaN extent gives 0
                this.arcSegs = Math.ceil(Math.abs(ext) / 90.0) | 0;
                this.increment = Math.toRadians(ext / this.arcSegs);
                this.cv = ArcIterator.btan(this.increment);
                if (this.cv === 0) {
                    this.arcSegs = 0;
                }
            }
            switch (a.getArcType()) {
            case Arc2D.OPEN:
                this.lineSegs = 0;
                break;
            case Arc2D.CHORD:
                this.lineSegs = 1;
                break;
            case Arc2D.PIE:
                this.lineSegs = 2;
                break;
            }
            if (this.w < 0 || this.h < 0) {
                this.arcSegs = this.lineSegs = -1;
            }
        }

        public getWindingRule(): number {
            return PathIterator.WIND_NON_ZERO;
        }

        public isDone(): boolean {
            return this.index > this.arcSegs + this.lineSegs;
        }

        public next(): void {
            this.index++;
        }

        /**
         * btan computes the length (k) of the control segments at the beginning and end of a cubic bezier that approximates a segment of an arc with extent less
         * than or equal to 90 degrees.
         */
        private static btan(increment: number): number {
            increment /= 2.0;
            return 4.0 / 3.0 * Math.sin(increment) / (1.0 + Math.cos(increment));
        }

        /** Stores the current segment in <code>coords</code>: a Float32Array holds it rounded to floats, as Java's float[] version stores it. */
        public currentSegment(coords: PathCoordinates): number {
            if (this.isDone()) {
                throw new NoSuchElementException("arc iterator out of bounds");
            }
            let angle = this.angStRad;
            if (this.index === 0) {
                coords[0] = this.x + Math.cos(angle) * this.w;
                coords[1] = this.y + Math.sin(angle) * this.h;
                if (this.affine != null) {
                    this.affine.transform(coords, 0, coords, 0, 1);
                }
                return PathIterator.SEG_MOVETO;
            }
            if (this.index > this.arcSegs) {
                if (this.index === this.arcSegs + this.lineSegs) {
                    return PathIterator.SEG_CLOSE;
                }
                coords[0] = this.x;
                coords[1] = this.y;
                if (this.affine != null) {
                    this.affine.transform(coords, 0, coords, 0, 1);
                }
                return PathIterator.SEG_LINETO;
            }
            angle += this.increment * (this.index - 1);
            let relx = Math.cos(angle);
            let rely = Math.sin(angle);
            coords[0] = this.x + (relx - this.cv * rely) * this.w;
            coords[1] = this.y + (rely + this.cv * relx) * this.h;
            angle += this.increment;
            relx = Math.cos(angle);
            rely = Math.sin(angle);
            coords[2] = this.x + (relx + this.cv * rely) * this.w;
            coords[3] = this.y + (rely - this.cv * relx) * this.h;
            coords[4] = this.x + relx * this.w;
            coords[5] = this.y + rely * this.h;
            if (this.affine != null) {
                this.affine.transform(coords, 0, coords, 0, 3);
            }
            return PathIterator.SEG_CUBICTO;
        }
    }
}
