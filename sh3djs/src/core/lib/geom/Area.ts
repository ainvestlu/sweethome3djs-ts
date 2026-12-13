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
// java.awt.geom.Area: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * An area made from the interior of a shape, to which the interiors of other areas are added, from which they are subtracted, and which
 * they are intersected with or exclusive-ored with. It keeps its outline as a list of monotonic curves (<code>sun.awt.geom.Curve</code>),
 * the first of each contour an order 0 move to; the list of an area is never changed in place, so a copy of an area can share it.
 */
namespace java.awt.geom {
    import AreaOp = sun.awt.geom.AreaOp;
    import Crossings = sun.awt.geom.Crossings;
    import Curve = sun.awt.geom.Curve;

    export class Area implements java.awt.Shape {
        public static readonly __class: string = "java.awt.geom.Area";

        public static readonly __interfaces: string[] = ["java.awt.Shape", "java.lang.Cloneable"];

        private static readonly EmptyCurves: Curve[] = [];

        private curves: Curve[];

        private cachedBounds: Rectangle2D | null = null;

        /** Creates an empty area, or the area of the interior of a shape, read through its path iterator and its winding rule. */
        public constructor(s?: java.awt.Shape) {
            if (s === undefined) {
                this.curves = Area.EmptyCurves;
            } else if (s instanceof Area) {
                this.curves = s.curves;
            } else {
                this.curves = Area.pathToCurves(s.getPathIterator(null));
            }
        }

        private static pathToCurves(pi: PathIterator): Curve[] {
            const curves: Curve[] = [];
            const windingRule = pi.getWindingRule();
            // coords array is big enough for holding:
            //     coordinates returned from currentSegment (6)
            //     OR
            //         two subdivided quadratic curves (2+4+4=10)
            //         AND
            //             0-1 horizontal splitting parameters
            //             OR
            //             2 parametric equation derivative coefficients
            //     OR
            //         three subdivided cubic curves (2+6+6+6=20)
            //         AND
            //             0-2 horizontal splitting parameters
            //             OR
            //             3 parametric equation derivative coefficients
            const coords: number[] = [];
            for (let i = 0; i < 23; i++) {
                coords.push(0);
            }
            let movx = 0;
            let movy = 0;
            let curx = 0;
            let cury = 0;
            let newx: number;
            let newy: number;
            while (!pi.isDone()) {
                switch (pi.currentSegment(coords)) {
                    case PathIterator.SEG_MOVETO:
                        Curve.insertLine(curves, curx, cury, movx, movy);
                        curx = movx = coords[0];
                        cury = movy = coords[1];
                        Curve.insertMove(curves, movx, movy);
                        break;
                    case PathIterator.SEG_LINETO:
                        newx = coords[0];
                        newy = coords[1];
                        Curve.insertLine(curves, curx, cury, newx, newy);
                        curx = newx;
                        cury = newy;
                        break;
                    case PathIterator.SEG_QUADTO:
                        newx = coords[2];
                        newy = coords[3];
                        Curve.insertQuad(curves, curx, cury, coords);
                        curx = newx;
                        cury = newy;
                        break;
                    case PathIterator.SEG_CUBICTO:
                        newx = coords[4];
                        newy = coords[5];
                        Curve.insertCubic(curves, curx, cury, coords);
                        curx = newx;
                        cury = newy;
                        break;
                    case PathIterator.SEG_CLOSE:
                        Curve.insertLine(curves, curx, cury, movx, movy);
                        curx = movx;
                        cury = movy;
                        break;
                }
                pi.next();
            }
            Curve.insertLine(curves, curx, cury, movx, movy);
            const operator: AreaOp = windingRule === PathIterator.WIND_EVEN_ODD ? new AreaOp.EOWindOp() : new AreaOp.NZWindOp();
            return operator.calculate(curves, Area.EmptyCurves);
        }

        /** Adds the shape of the area to this one: this area becomes the union of both. */
        public add(rhs: Area): void {
            this.curves = new AreaOp.AddOp().calculate(this.curves, rhs.curves);
            this.invalidateBounds();
        }

        /** Subtracts the shape of the area from this one: this area keeps what is not in the other. */
        public subtract(rhs: Area): void {
            this.curves = new AreaOp.SubOp().calculate(this.curves, rhs.curves);
            this.invalidateBounds();
        }

        /** Sets this area to the intersection of both. */
        public intersect(rhs: Area): void {
            this.curves = new AreaOp.IntOp().calculate(this.curves, rhs.curves);
            this.invalidateBounds();
        }

        /** Sets this area to what is in this one or in the other, but not in both. */
        public exclusiveOr(rhs: Area): void {
            this.curves = new AreaOp.XorOp().calculate(this.curves, rhs.curves);
            this.invalidateBounds();
        }

        /** Tells whether this area is empty. */
        public isEmpty(): boolean {
            return this.curves.length === 0;
        }

        /** Tells whether this area is made of one single contour (a hole counts as a second one). */
        public isSingular(): boolean {
            if (this.curves.length < 3) {
                return true;
            }
            // First Order0 "moveto" is skipped
            for (let i = 1; i < this.curves.length; i++) {
                if (this.curves[i].getOrder() === 0) {
                    return false;
                }
            }
            return true;
        }

        private invalidateBounds(): void {
            this.cachedBounds = null;
        }

        private getCachedBounds(): Rectangle2D {
            if (this.cachedBounds != null) {
                return this.cachedBounds;
            }
            const r = new Rectangle2D.Double();
            if (this.curves.length > 0) {
                const c = this.curves[0];
                // First point is always an order 0 curve (moveto)
                r.setRect(c.getX0(), c.getY0(), 0, 0);
                for (let i = 1; i < this.curves.length; i++) {
                    this.curves[i].enlarge(r);
                }
            }
            return (this.cachedBounds = r);
        }

        /** Returns a bounding box of this area, in double precision. */
        public getBounds2D(): Rectangle2D {
            return this.getCachedBounds().getBounds2D();
        }

        /** Returns a copy of this area (it shares the curves, which are never changed in place). */
        public clone(): Area {
            return new Area(this);
        }

        /** Transforms the geometry of this area. */
        public transform(t: AffineTransform): void {
            // REMIND: A simpler operation can be performed for some types
            // of transform.
            this.curves = Area.pathToCurves(this.getPathIterator(t));
            this.invalidateBounds();
        }

        /** Returns a new area made from this one by the transform. */
        public createTransformedArea(t: AffineTransform): Area {
            const a = new Area(this);
            a.transform(t);
            return a;
        }

        /** Tells whether the point, or the rectangle, is inside this area. */
        public contains(...args: [number, number] | [Point2D] | [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 2) {
                return this.containsPoint(args[0], args[1]);
            }
            if (args.length === 4) {
                return this.containsRectangle(args[0], args[1], args[2], args[3]);
            }
            const shape = args[0];
            return shape instanceof Point2D ? this.containsPoint(shape.getX(), shape.getY())
                : this.containsRectangle(shape.getX(), shape.getY(), shape.getWidth(), shape.getHeight());
        }

        private containsPoint(x: number, y: number): boolean {
            if (!this.getCachedBounds().contains(x, y)) {
                return false;
            }
            let crossings = 0;
            for (const c of this.curves) {
                crossings += c.crossingsFor(x, y);
            }
            return (crossings & 1) === 1;
        }

        private containsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (w < 0 || h < 0) {
                return false;
            }
            if (!this.getCachedBounds().contains(x, y, w, h)) {
                return false;
            }
            const c = Crossings.findCrossings(this.curves, x, y, x + w, y + h);
            return c != null && c.covers(y, y + h);
        }

        /** Tells whether the interior of this area meets the interior of the rectangle. */
        public intersects(...args: [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 4) {
                return this.intersectsRectangle(args[0], args[1], args[2], args[3]);
            }
            const r = args[0];
            return this.intersectsRectangle(r.getX(), r.getY(), r.getWidth(), r.getHeight());
        }

        private intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (w < 0 || h < 0) {
                return false;
            }
            if (!this.getCachedBounds().intersects(x, y, w, h)) {
                return false;
            }
            const c = Crossings.findCrossings(this.curves, x, y, x + w, y + h);
            return c == null || !c.isEmpty();
        }

        /** Returns an iterator over the outline of this area, transformed by <code>at</code> when it is not null, and flattened when a flatness is given. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            const iterator = new AreaIterator(this.curves, at);
            return flatness === undefined ? iterator : new FlatteningPathIterator(iterator, flatness);
        }
    }
}
