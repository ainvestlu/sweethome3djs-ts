/*
 * Copyright (c) 1997, 2021, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.CubicCurve2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A cubic curve segment: a start, two control points and an end. Only the <code>Float</code> form is written (the page makes no other), with the
 * members the callers reach: <code>setCurve</code> of its eight coordinates and the <code>Shape</code> interface; the statics of the flatness and
 * the subdivision of a curve held in an array are those <code>FlatteningPathIterator</code> calls.
 */
namespace java.awt.geom {
    export abstract class CubicCurve2D implements java.awt.Shape {
        public static readonly __class: string = "java.awt.geom.CubicCurve2D";

        public static readonly __interfaces: string[] = ["java.awt.Shape", "java.lang.Cloneable"];

        /** Returns the X coordinate of the start point. */
        public abstract getX1(): number;

        /** Returns the Y coordinate of the start point. */
        public abstract getY1(): number;

        /** Returns the X coordinate of the first control point. */
        public abstract getCtrlX1(): number;

        /** Returns the Y coordinate of the first control point. */
        public abstract getCtrlY1(): number;

        /** Returns the X coordinate of the second control point. */
        public abstract getCtrlX2(): number;

        /** Returns the Y coordinate of the second control point. */
        public abstract getCtrlY2(): number;

        /** Returns the X coordinate of the end point. */
        public abstract getX2(): number;

        /** Returns the Y coordinate of the end point. */
        public abstract getY2(): number;

        /** Sets the start, control and end points of this curve. */
        public abstract setCurve(x1: number, y1: number, ctrlx1: number, ctrly1: number, ctrlx2: number, ctrly2: number, x2: number, y2: number): void;

        /**
         * Returns the square of the flatness of the curve whose points are at <code>offset</code> of <code>coords</code>: the start point, the two control
         * points, then the end point, the larger of the squared distances of the control points from the chord.
         */
        public static getFlatnessSq(coords: number[], offset: number): number {
            return Math.max(Line2D.ptSegDistSq(coords[offset + 0], coords[offset + 1], coords[offset + 6], coords[offset + 7], coords[offset + 2], coords[offset + 3]),
                Line2D.ptSegDistSq(coords[offset + 0], coords[offset + 1], coords[offset + 6], coords[offset + 7], coords[offset + 4], coords[offset + 5]));
        }

        /**
         * Subdivides the curve at <code>srcoff</code> of <code>src</code> into the curves stored at <code>leftoff</code> of <code>left</code> and at
         * <code>rightoff</code> of <code>right</code>; the arrays may be the same, the source being read before anything is written over it.
         */
        public static subdivide(src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
            let x1 = src[srcoff + 0];
            let y1 = src[srcoff + 1];
            let ctrlx1 = src[srcoff + 2];
            let ctrly1 = src[srcoff + 3];
            let ctrlx2 = src[srcoff + 4];
            let ctrly2 = src[srcoff + 5];
            let x2 = src[srcoff + 6];
            let y2 = src[srcoff + 7];
            left[leftoff + 0] = x1;
            left[leftoff + 1] = y1;
            right[rightoff + 6] = x2;
            right[rightoff + 7] = y2;
            x1 = (x1 + ctrlx1) / 2.0;
            y1 = (y1 + ctrly1) / 2.0;
            x2 = (x2 + ctrlx2) / 2.0;
            y2 = (y2 + ctrly2) / 2.0;
            let centerx = (ctrlx1 + ctrlx2) / 2.0;
            let centery = (ctrly1 + ctrly2) / 2.0;
            ctrlx1 = (x1 + centerx) / 2.0;
            ctrly1 = (y1 + centery) / 2.0;
            ctrlx2 = (x2 + centerx) / 2.0;
            ctrly2 = (y2 + centery) / 2.0;
            centerx = (ctrlx1 + ctrlx2) / 2.0;
            centery = (ctrly1 + ctrly2) / 2.0;
            left[leftoff + 2] = x1;
            left[leftoff + 3] = y1;
            left[leftoff + 4] = ctrlx1;
            left[leftoff + 5] = ctrly1;
            left[leftoff + 6] = centerx;
            left[leftoff + 7] = centery;
            right[rightoff + 0] = centerx;
            right[rightoff + 1] = centery;
            right[rightoff + 2] = ctrlx2;
            right[rightoff + 3] = ctrly2;
            right[rightoff + 4] = x2;
            right[rightoff + 5] = y2;
        }

        /** Tells whether the point is inside the shape: the area between the curve and the line from its start to its end, by the even-odd rule. */
        public contains(...args: [number, number] | [Point2D] | [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 2) {
                return this.containsPoint(args[0], args[1]);
            }
            if (args.length === 4) {
                return this.containsRectangle(args[0], args[1], args[2], args[3]);
            }
            const area = args[0];
            return area instanceof Point2D ? this.containsPoint(area.getX(), area.getY())
                : this.containsRectangle(area.getX(), area.getY(), area.getWidth(), area.getHeight());
        }

        private containsPoint(x: number, y: number): boolean {
            if (x * 0.0 + y * 0.0 !== 0.0) {
                // fast-reject for infinities and NaNs
                return false;
            }
            const x1 = this.getX1();
            const y1 = this.getY1();
            const x2 = this.getX2();
            const y2 = this.getY2();
            const crossings = sun.awt.geom.Curve.pointCrossingsForLine(x, y, x1, y1, x2, y2)
                + sun.awt.geom.Curve.pointCrossingsForCubic(x, y, x1, y1, this.getCtrlX1(), this.getCtrlY1(), this.getCtrlX2(), this.getCtrlY2(), x2, y2, 0);
            return (crossings & 1) === 1;
        }

        /** Tells whether the interior of the shape meets the interior of the rectangle. */
        public intersects(...args: [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 4) {
                return this.intersectsRectangle(args[0], args[1], args[2], args[3]);
            }
            const rectangle = args[0];
            return this.intersectsRectangle(rectangle.getX(), rectangle.getY(), rectangle.getWidth(), rectangle.getHeight());
        }

        private intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (w <= 0 || h <= 0) {
                return false;
            }
            const numCrossings = this.rectCrossings(x, y, w, h);
            return numCrossings !== 0;
        }

        private containsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (w <= 0 || h <= 0) {
                return false;
            }
            const numCrossings = this.rectCrossings(x, y, w, h);
            // the intersection of the rectangle with the shape is not the rectangle itself, or the rectangle is outside
            return !(numCrossings === 0 || numCrossings === sun.awt.geom.Curve.RECT_INTERSECTS);
        }

        private rectCrossings(x: number, y: number, w: number, h: number): number {
            let crossings = 0;
            if (!(this.getX1() === this.getX2() && this.getY1() === this.getY2())) {
                crossings = sun.awt.geom.Curve.rectCrossingsForLine(crossings, x, y, x + w, y + h, this.getX1(), this.getY1(), this.getX2(), this.getY2());
                if (crossings === sun.awt.geom.Curve.RECT_INTERSECTS) {
                    return crossings;
                }
            }
            // we have to check the cubic curve after the line, in the reverse direction
            return sun.awt.geom.Curve.rectCrossingsForCubic(crossings, x, y, x + w, y + h, this.getX2(), this.getY2(), this.getCtrlX2(), this.getCtrlY2(),
                this.getCtrlX1(), this.getCtrlY1(), this.getX1(), this.getY1(), 0);
        }

        /** Returns the bounding box of the curve, tight around the curve (OpenJDK 19 and later). */
        public getBounds2D(): Rectangle2D {
            return Path2D.getBounds2D(this.getPathIterator(null));
        }

        /** Returns an iterator over the outline of this curve, flattened to <code>flatness</code> when it is given. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            const iterator = new CubicIterator(this, at);
            return flatness === undefined ? iterator : new FlatteningPathIterator(iterator, flatness);
        }
    }

    export namespace CubicCurve2D {
        /** A cubic curve whose coordinates are floats. */
        export class Float extends CubicCurve2D {
            public static readonly __class: string = "java.awt.geom.CubicCurve2D.Float";

            public x1: number = 0;

            public y1: number = 0;

            public ctrlx1: number = 0;

            public ctrly1: number = 0;

            public ctrlx2: number = 0;

            public ctrly2: number = 0;

            public x2: number = 0;

            public y2: number = 0;

            public getX1(): number {
                return this.x1;
            }

            public getY1(): number {
                return this.y1;
            }

            public getCtrlX1(): number {
                return this.ctrlx1;
            }

            public getCtrlY1(): number {
                return this.ctrly1;
            }

            public getCtrlX2(): number {
                return this.ctrlx2;
            }

            public getCtrlY2(): number {
                return this.ctrly2;
            }

            public getX2(): number {
                return this.x2;
            }

            public getY2(): number {
                return this.y2;
            }

            /** Sets the start, control and end points of this curve, each coordinate rounded to a float. */
            public setCurve(x1: number, y1: number, ctrlx1: number, ctrly1: number, ctrlx2: number, ctrly2: number, x2: number, y2: number): void {
                this.x1 = Math.fround(x1);
                this.y1 = Math.fround(y1);
                this.ctrlx1 = Math.fround(ctrlx1);
                this.ctrly1 = Math.fround(ctrly1);
                this.ctrlx2 = Math.fround(ctrlx2);
                this.ctrly2 = Math.fround(ctrly2);
                this.x2 = Math.fround(x2);
                this.y2 = Math.fround(y2);
            }
        }
    }
}
