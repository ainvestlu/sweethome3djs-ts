/*
 * Copyright (c) 1997, 2011, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.RectangularShape: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The base of the shapes defined by a rectangular frame. Java overloads <code>contains</code> and <code>intersects</code> for a point,
 * a rectangle and their coordinates, the subclass giving the coordinates' versions; here the one method of each name takes all of them
 * and asks the subclass for the coordinates' versions (<code>containsPoint</code>, <code>containsRectangle</code> and
 * <code>intersectsRectangle</code>, the Java methods taking doubles).
 */
namespace java.awt.geom {
    export abstract class RectangularShape implements java.awt.Shape {
        public static readonly __interfaces: string[] = ["java.awt.Shape", "java.lang.Cloneable"];

        /** Returns the X coordinate of the upper-left corner of the frame. */
        public abstract getX(): number;

        /** Returns the Y coordinate of the upper-left corner of the frame. */
        public abstract getY(): number;

        /** Returns the width of the frame. */
        public abstract getWidth(): number;

        /** Returns the height of the frame. */
        public abstract getHeight(): number;

        /** Tells whether the frame is empty. */
        public abstract isEmpty(): boolean;

        /** Sets the location and size of the frame. */
        public abstract setFrame(x: number, y: number, w: number, h: number): void;

        /** Returns the bounding box of this shape. */
        public abstract getBounds2D(): Rectangle2D;

        /** Tells whether the point (x, y) is inside the shape. */
        protected abstract containsPoint(x: number, y: number): boolean;

        /** Tells whether the rectangle is entirely inside the shape. */
        protected abstract containsRectangle(x: number, y: number, w: number, h: number): boolean;

        /** Tells whether the interior of the shape meets the interior of the rectangle. */
        protected abstract intersectsRectangle(x: number, y: number, w: number, h: number): boolean;

        /** Returns an iterator over the outline of the shape. */
        public abstract getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator;

        /** Returns the smallest X coordinate of the frame. */
        public getMinX(): number {
            return this.getX();
        }

        /** Returns the smallest Y coordinate of the frame. */
        public getMinY(): number {
            return this.getY();
        }

        /** Returns the largest X coordinate of the frame. */
        public getMaxX(): number {
            return this.getX() + this.getWidth();
        }

        /** Returns the largest Y coordinate of the frame. */
        public getMaxY(): number {
            return this.getY() + this.getHeight();
        }

        /** Returns the X coordinate of the center of the frame. */
        public getCenterX(): number {
            return this.getX() + this.getWidth() / 2.0;
        }

        /** Returns the Y coordinate of the center of the frame. */
        public getCenterY(): number {
            return this.getY() + this.getHeight() / 2.0;
        }

        /** Sets the frame to the rectangle with the given opposite corners, in any order. */
        public setFrameFromDiagonal(x1: number, y1: number, x2: number, y2: number): void {
            if (x2 < x1) {
                const t = x1;
                x1 = x2;
                x2 = t;
            }
            if (y2 < y1) {
                const t = y1;
                y1 = y2;
                y2 = t;
            }
            this.setFrame(x1, y1, x2 - x1, y2 - y1);
        }

        /** Tells whether the point is inside the shape. */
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

        /** Tells whether the interior of the shape meets the interior of the rectangle. */
        public intersects(...args: [number, number, number, number] | [Rectangle2D]): boolean {
            if (args.length === 4) {
                return this.intersectsRectangle(args[0], args[1], args[2], args[3]);
            }
            const rectangle = args[0];
            return this.intersectsRectangle(rectangle.getX(), rectangle.getY(), rectangle.getWidth(), rectangle.getHeight());
        }

        /** Returns a copy of this shape, of the same class. */
        public clone(): RectangularShape {
            const clone: RectangularShape = Object.create(Object.getPrototypeOf(this));
            Object.assign(clone, this);
            return clone;
        }
    }
}
