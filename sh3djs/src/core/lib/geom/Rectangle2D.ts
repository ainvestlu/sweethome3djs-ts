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
// java.awt.geom.Rectangle2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A rectangle given by its upper-left corner, its width and its height. Its two concrete forms store them as floats or as doubles.
 */
namespace java.awt.geom {
    export abstract class Rectangle2D extends RectangularShape {
        public static readonly __class: string = "java.awt.geom.Rectangle2D";

        /** The bitmask of outcode: the point is to the left of the rectangle. */
        public static readonly OUT_LEFT: number = 1;

        /** The bitmask of outcode: the point is above the rectangle. */
        public static readonly OUT_TOP: number = 2;

        /** The bitmask of outcode: the point is to the right of the rectangle. */
        public static readonly OUT_RIGHT: number = 4;

        /** The bitmask of outcode: the point is below the rectangle. */
        public static readonly OUT_BOTTOM: number = 8;

        /** Sets <code>dest</code> to the intersection of two rectangles (a negative size when they do not meet). */
        public static intersect(src1: Rectangle2D, src2: Rectangle2D, dest: Rectangle2D): void {
            const x1 = Math.max(src1.getMinX(), src2.getMinX());
            const y1 = Math.max(src1.getMinY(), src2.getMinY());
            const x2 = Math.min(src1.getMaxX(), src2.getMaxX());
            const y2 = Math.min(src1.getMaxY(), src2.getMaxY());
            dest.setFrame(x1, y1, x2 - x1, y2 - y1);
        }

        /** Sets <code>dest</code> to the union of two rectangles. */
        public static union(src1: Rectangle2D, src2: Rectangle2D, dest: Rectangle2D): void {
            const x1 = Math.min(src1.getMinX(), src2.getMinX());
            const y1 = Math.min(src1.getMinY(), src2.getMinY());
            const x2 = Math.max(src1.getMaxX(), src2.getMaxX());
            const y2 = Math.max(src1.getMaxY(), src2.getMaxY());
            dest.setFrameFromDiagonal(x1, y1, x2, y2);
        }

        /** Sets the location and size of this rectangle, from its coordinates or from another rectangle. */
        public abstract setRect(...args: [number, number, number, number] | [Rectangle2D]): void;

        /** Returns a new rectangle, the intersection of this one and <code>r</code>. */
        public abstract createIntersection(r: Rectangle2D): Rectangle2D;

        /** Returns a new rectangle, the union of this one and <code>r</code>. */
        public abstract createUnion(r: Rectangle2D): Rectangle2D;

        /** Tells whether the line from (x1, y1) to (x2, y2), or a line, meets the interior of this rectangle or its border. */
        public intersectsLine(...args: [number, number, number, number] | [Line2D]): boolean {
            let x1: number;
            let y1: number;
            let x2: number;
            let y2: number;
            if (args.length === 4) {
                [x1, y1, x2, y2] = args;
            } else {
                x1 = args[0].getX1();
                y1 = args[0].getY1();
                x2 = args[0].getX2();
                y2 = args[0].getY2();
            }
            let out1: number;
            const out2 = this.outcode(x2, y2);
            if (out2 === 0) {
                return true;
            }
            while ((out1 = this.outcode(x1, y1)) !== 0) {
                if ((out1 & out2) !== 0) {
                    return false;
                }
                if ((out1 & (Rectangle2D.OUT_LEFT | Rectangle2D.OUT_RIGHT)) !== 0) {
                    let x = this.getX();
                    if ((out1 & Rectangle2D.OUT_RIGHT) !== 0) {
                        x += this.getWidth();
                    }
                    y1 = y1 + (x - x1) * (y2 - y1) / (x2 - x1);
                    x1 = x;
                } else {
                    let y = this.getY();
                    if ((out1 & Rectangle2D.OUT_BOTTOM) !== 0) {
                        y += this.getHeight();
                    }
                    x1 = x1 + (y - y1) * (x2 - x1) / (y2 - y1);
                    y1 = y;
                }
            }
            return true;
        }

        /**
         * Returns the combination of OUT_ bits that tells where the point lies relative to this rectangle. Java's two forms, one for each
         * way the rectangle stores its coordinates, give the same answers: a float is a double.
         */
        public outcode(...args: [number, number] | [Point2D]): number {
            let x: number;
            let y: number;
            if (args.length === 2) {
                [x, y] = args;
            } else {
                x = args[0].getX();
                y = args[0].getY();
            }
            let out = 0;
            if (this.getWidth() <= 0) {
                out |= Rectangle2D.OUT_LEFT | Rectangle2D.OUT_RIGHT;
            } else if (x < this.getX()) {
                out |= Rectangle2D.OUT_LEFT;
            } else if (x > this.getX() + this.getWidth()) {
                out |= Rectangle2D.OUT_RIGHT;
            }
            if (this.getHeight() <= 0) {
                out |= Rectangle2D.OUT_TOP | Rectangle2D.OUT_BOTTOM;
            } else if (y < this.getY()) {
                out |= Rectangle2D.OUT_TOP;
            } else if (y > this.getY() + this.getHeight()) {
                out |= Rectangle2D.OUT_BOTTOM;
            }
            return out;
        }

        /** Sets the location and size of this rectangle. */
        public setFrame(x: number, y: number, w: number, h: number): void {
            this.setRect(x, y, w, h);
        }

        protected containsPoint(x: number, y: number): boolean {
            const x0 = this.getX();
            const y0 = this.getY();
            return x >= x0 && y >= y0 && x < x0 + this.getWidth() && y < y0 + this.getHeight();
        }

        protected intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (this.isEmpty() || w <= 0 || h <= 0) {
                return false;
            }
            const x0 = this.getX();
            const y0 = this.getY();
            return x + w > x0 && y + h > y0 && x < x0 + this.getWidth() && y < y0 + this.getHeight();
        }

        protected containsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (this.isEmpty() || w <= 0 || h <= 0) {
                return false;
            }
            const x0 = this.getX();
            const y0 = this.getY();
            return x >= x0 && y >= y0 && x + w <= x0 + this.getWidth() && y + h <= y0 + this.getHeight();
        }

        /** Adds a point, or a rectangle, to this rectangle: it becomes the smallest rectangle that holds both. */
        public add(...args: [number, number] | [Point2D] | [Rectangle2D]): void {
            if (args.length === 2) {
                const x1 = Math.min(this.getMinX(), args[0]);
                const x2 = Math.max(this.getMaxX(), args[0]);
                const y1 = Math.min(this.getMinY(), args[1]);
                const y2 = Math.max(this.getMaxY(), args[1]);
                this.setRect(x1, y1, x2 - x1, y2 - y1);
            } else if (args[0] instanceof Point2D) {
                this.add(args[0].getX(), args[0].getY());
            } else {
                const r = args[0];
                const x1 = Math.min(this.getMinX(), r.getMinX());
                const x2 = Math.max(this.getMaxX(), r.getMaxX());
                const y1 = Math.min(this.getMinY(), r.getMinY());
                const y2 = Math.max(this.getMaxY(), r.getMaxY());
                this.setRect(x1, y1, x2 - x1, y2 - y1);
            }
        }

        /** Returns an iterator over the outline of this rectangle: a move to, three lines to, a close. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            return new RectIterator(this, at);
        }

        /** Tells whether the object is a rectangle with the same location and size (as <code>==</code> compares doubles). */
        public equals(obj: unknown): boolean {
            return obj === this || (obj instanceof Rectangle2D && this.getX() === obj.getX() && this.getY() === obj.getY()
                && this.getWidth() === obj.getWidth() && this.getHeight() === obj.getHeight());
        }
    }

    export namespace Rectangle2D {
        /** A rectangle whose location and size are floats. */
        export class Float extends Rectangle2D {
            public static readonly __class: string = "java.awt.geom.Rectangle2D.Float";

            public x: number;

            public y: number;

            public width: number;

            public height: number;

            public constructor(x: number = 0, y: number = 0, w: number = 0, h: number = 0) {
                super();
                this.x = Math.fround(x);
                this.y = Math.fround(y);
                this.width = Math.fround(w);
                this.height = Math.fround(h);
            }

            public getX(): number {
                return this.x;
            }

            public getY(): number {
                return this.y;
            }

            public getWidth(): number {
                return this.width;
            }

            public getHeight(): number {
                return this.height;
            }

            public isEmpty(): boolean {
                return this.width <= 0.0 || this.height <= 0.0;
            }

            /** Sets the location and size, each rounded to a float. */
            public setRect(...args: [number, number, number, number] | [Rectangle2D]): void {
                if (args.length === 4) {
                    this.x = Math.fround(args[0]);
                    this.y = Math.fround(args[1]);
                    this.width = Math.fround(args[2]);
                    this.height = Math.fround(args[3]);
                } else {
                    this.x = Math.fround(args[0].getX());
                    this.y = Math.fround(args[0].getY());
                    this.width = Math.fround(args[0].getWidth());
                    this.height = Math.fround(args[0].getHeight());
                }
            }

            public getBounds2D(): Rectangle2D {
                return new Rectangle2D.Float(this.x, this.y, this.width, this.height);
            }

            /** Returns the intersection with <code>r</code>, a float rectangle when <code>r</code> is one, else a double one. */
            public createIntersection(r: Rectangle2D): Rectangle2D {
                const dest = r instanceof Rectangle2D.Float ? new Rectangle2D.Float() : new Rectangle2D.Double();
                Rectangle2D.intersect(this, r, dest);
                return dest;
            }

            /** Returns the union with <code>r</code>, a float rectangle when <code>r</code> is one, else a double one. */
            public createUnion(r: Rectangle2D): Rectangle2D {
                const dest = r instanceof Rectangle2D.Float ? new Rectangle2D.Float() : new Rectangle2D.Double();
                Rectangle2D.union(this, r, dest);
                return dest;
            }
        }

        /** A rectangle whose location and size are doubles. */
        export class Double extends Rectangle2D {
            public static readonly __class: string = "java.awt.geom.Rectangle2D.Double";

            public x: number;

            public y: number;

            public width: number;

            public height: number;

            public constructor(x: number = 0, y: number = 0, w: number = 0, h: number = 0) {
                super();
                this.x = x;
                this.y = y;
                this.width = w;
                this.height = h;
            }

            public getX(): number {
                return this.x;
            }

            public getY(): number {
                return this.y;
            }

            public getWidth(): number {
                return this.width;
            }

            public getHeight(): number {
                return this.height;
            }

            public isEmpty(): boolean {
                return this.width <= 0.0 || this.height <= 0.0;
            }

            /** Sets the location and size. */
            public setRect(...args: [number, number, number, number] | [Rectangle2D]): void {
                if (args.length === 4) {
                    this.x = args[0];
                    this.y = args[1];
                    this.width = args[2];
                    this.height = args[3];
                } else {
                    this.x = args[0].getX();
                    this.y = args[0].getY();
                    this.width = args[0].getWidth();
                    this.height = args[0].getHeight();
                }
            }

            public getBounds2D(): Rectangle2D {
                return new Rectangle2D.Double(this.x, this.y, this.width, this.height);
            }

            /** Returns the intersection with <code>r</code>, a double rectangle. */
            public createIntersection(r: Rectangle2D): Rectangle2D {
                const dest = new Rectangle2D.Double();
                Rectangle2D.intersect(this, r, dest);
                return dest;
            }

            /** Returns the union with <code>r</code>, a double rectangle. */
            public createUnion(r: Rectangle2D): Rectangle2D {
                const dest = new Rectangle2D.Double();
                Rectangle2D.union(this, r, dest);
                return dest;
            }
        }
    }
}
