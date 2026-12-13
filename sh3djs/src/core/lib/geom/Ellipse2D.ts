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
// java.awt.geom.Ellipse2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * An ellipse inscribed in a rectangular frame. Only the <code>Float</code> form is written (the page makes no other), with the frame's
 * getters, <code>setFrame</code>, the bounds, the containment tests and the path iterator; <code>hashCode</code> and <code>equals</code> are not.
 */
namespace java.awt.geom {
    export abstract class Ellipse2D extends RectangularShape {
        public static readonly __class: string = "java.awt.geom.Ellipse2D";

        protected containsPoint(x: number, y: number): boolean {
            // Normalize the coordinates compared to the ellipse having a diameter of 1.0 and being centered at 0,0.
            const ellw = this.getWidth();
            if (ellw <= 0.0) {
                return false;
            }
            const normx = (x - this.getX()) / ellw - 0.5;
            const ellh = this.getHeight();
            if (ellh <= 0.0) {
                return false;
            }
            const normy = (y - this.getY()) / ellh - 0.5;
            return (normx * normx + normy * normy) < 0.25;
        }

        protected intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (w <= 0.0 || h <= 0.0) {
                return false;
            }
            // Normalize the rectangular coordinates compared to the ellipse having a diameter of 1.0 and being centered at 0,0.
            const ellw = this.getWidth();
            if (ellw <= 0.0) {
                return false;
            }
            const normx0 = (x - this.getX()) / ellw - 0.5;
            const normx1 = normx0 + w / ellw;
            const ellh = this.getHeight();
            if (ellh <= 0.0) {
                return false;
            }
            const normy0 = (y - this.getY()) / ellh - 0.5;
            const normy1 = normy0 + h / ellh;
            // find nearest x (left edge, right edge, 0.0)
            // find nearest y (top edge, bottom edge, 0.0)
            // if nearest x,y is inside circle of radius 0.5, then the ellipse intersects the rectangle
            let nearx: number;
            let neary: number;
            if (normx0 > 0.0) {
                nearx = normx0;
            } else if (normx1 < 0.0) {
                nearx = normx1;
            } else {
                nearx = 0.0;
            }
            if (normy0 > 0.0) {
                neary = normy0;
            } else if (normy1 < 0.0) {
                neary = normy1;
            } else {
                neary = 0.0;
            }
            return (nearx * nearx + neary * neary) < 0.25;
        }

        protected containsRectangle(x: number, y: number, w: number, h: number): boolean {
            return this.containsPoint(x, y) && this.containsPoint(x + w, y) && this.containsPoint(x, y + h) && this.containsPoint(x + w, y + h);
        }

        /** Returns an iterator over the outline of this ellipse, flattened to <code>flatness</code> when it is given. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            const iterator = new EllipseIterator(this, at);
            return flatness === undefined ? iterator : new FlatteningPathIterator(iterator, flatness);
        }
    }

    export namespace Ellipse2D {
        /** An ellipse whose frame is held in floats. */
        export class Float extends Ellipse2D {
            public static readonly __class: string = "java.awt.geom.Ellipse2D.Float";

            public x: number = 0;

            public y: number = 0;

            public width: number = 0;

            public height: number = 0;

            public constructor(x: number, y: number, w: number, h: number) {
                super();
                this.setFrame(x, y, w, h);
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

            /** Sets the frame of this ellipse, each value rounded to a float. */
            public setFrame(x: number, y: number, w: number, h: number): void {
                this.x = Math.fround(x);
                this.y = Math.fround(y);
                this.width = Math.fround(w);
                this.height = Math.fround(h);
            }

            public getBounds2D(): Rectangle2D {
                return new Rectangle2D.Float(this.x, this.y, this.width, this.height);
            }
        }
    }
}
