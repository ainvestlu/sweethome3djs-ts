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
// java.awt.geom.AreaIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The iterator over the outline of an area: each of its curves as a segment, a move to where a curve does not continue the one before it,
 * and a close at the end of each contour. Java's class has no public name (it is in <code>Area</code>'s file); <code>Area.getPathIterator</code>
 * makes it.
 */
namespace java.awt.geom {
    export class AreaIterator implements PathIterator {
        public static readonly __class: string = "java.awt.geom.AreaIterator";

        public static readonly __interfaces: string[] = ["java.awt.geom.PathIterator"];

        private readonly transform: AffineTransform | null;

        private readonly curves: sun.awt.geom.Curve[];

        private index: number = 0;

        private prevcurve: sun.awt.geom.Curve | null = null;

        private thiscurve: sun.awt.geom.Curve | null = null;

        public constructor(curves: sun.awt.geom.Curve[], at: AffineTransform | null) {
            this.curves = curves;
            this.transform = at;
            if (curves.length >= 1) {
                this.thiscurve = curves[0];
            }
        }

        public getWindingRule(): number {
            // REMIND: Which is better, EVEN_ODD or NON_ZERO?
            //         The paths calculated could be classified either way.
            return PathIterator.WIND_NON_ZERO;
        }

        public isDone(): boolean {
            return this.prevcurve == null && this.thiscurve == null;
        }

        public next(): void {
            if (this.prevcurve != null) {
                this.prevcurve = null;
            } else {
                this.prevcurve = this.thiscurve;
                this.index++;
                if (this.index < this.curves.length) {
                    this.thiscurve = this.curves[this.index];
                    if (this.thiscurve.getOrder() !== 0 && this.prevcurve!.getX1() === this.thiscurve.getX0() && this.prevcurve!.getY1() === this.thiscurve.getY0()) {
                        this.prevcurve = null;
                    }
                } else {
                    this.thiscurve = null;
                }
            }
        }

        /**
         * Stores the coordinates of the current segment in <code>coords</code> and returns its type. A Float32Array gets them rounded to
         * floats, as Java's float[] version stores them (it computes the segment in doubles first, then rounds).
         */
        public currentSegment(coords: PathCoordinates): number {
            if (coords instanceof Float32Array) {
                const dcoords: number[] = [0, 0, 0, 0, 0, 0];
                const segtype = this.currentSegment(dcoords);
                const numpoints = segtype === PathIterator.SEG_CLOSE ? 0 : segtype === PathIterator.SEG_QUADTO ? 2 : segtype === PathIterator.SEG_CUBICTO ? 3 : 1;
                for (let i = 0; i < numpoints * 2; i++) {
                    coords[i] = dcoords[i];
                }
                return segtype;
            }
            let segtype: number;
            let numpoints: number;
            if (this.prevcurve != null) {
                // Need to finish off junction between curves
                if (this.thiscurve == null || this.thiscurve.getOrder() === 0) {
                    return PathIterator.SEG_CLOSE;
                }
                coords[0] = this.thiscurve.getX0();
                coords[1] = this.thiscurve.getY0();
                segtype = PathIterator.SEG_LINETO;
                numpoints = 1;
            } else if (this.thiscurve == null) {
                throw new NoSuchElementException("area iterator out of bounds");
            } else {
                segtype = this.thiscurve.getSegment(coords);
                numpoints = this.thiscurve.getOrder();
                if (numpoints === 0) {
                    numpoints = 1;
                }
            }
            if (this.transform != null) {
                this.transform.transform(coords, 0, coords, 0, numpoints);
            }
            return segtype;
        }
    }
}
