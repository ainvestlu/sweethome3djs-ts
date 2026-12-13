/*
 * Copyright (c) 1997, 2022, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.Arc2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * An arc of an ellipse: its frame, a start angle, an angle extent and a closure type (OPEN, CHORD or PIE). The <code>Float</code> and
 * <code>Double</code> forms are written with the members the callers reach: the getters, <code>setArc</code> of its seven values,
 * <code>setFrame</code>, <code>setArcType</code>, the start and end points, <code>containsAngle</code>, the bounds, the containment tests and the path
 * iterator. The other constructors and setters, <code>setArcByCenter</code>, <code>setArcByTangent</code>, <code>setAngles</code>, <code>hashCode</code>
 * and <code>equals</code> are not written.
 */
namespace java.awt.geom {
    export abstract class Arc2D extends RectangularShape {
        public static readonly __class: string = "java.awt.geom.Arc2D";

        /** The closure type for an open arc with no path segments connecting the two ends of the arc segment. */
        public static readonly OPEN: number = 0;

        /** The closure type for an arc closed by drawing a straight line segment from the start of the arc segment to the end of the arc segment. */
        public static readonly CHORD: number = 1;

        /** The closure type for an arc closed by drawing straight line segments from the start of the arc segment to the center of the full ellipse and from that point to the end of the arc segment. */
        public static readonly PIE: number = 2;

        private type: number = 0;

        protected constructor(type: number) {
            super();
            this.setArcType(type);
        }

        /** Returns the starting angle of the arc, in degrees. */
        public abstract getAngleStart(): number;

        /** Returns the angular extent of the arc, in degrees. */
        public abstract getAngleExtent(): number;

        /** Sets the location, size, angular extents and closure type of this arc. */
        public abstract setArc(x: number, y: number, w: number, h: number, angSt: number, angExt: number, closure: number): void;

        /** Constructs a rectangle of this arc's precision: floats or doubles. */
        protected abstract makeBounds(x: number, y: number, w: number, h: number): Rectangle2D;

        /** Returns the arc closure type of the arc: OPEN, CHORD, or PIE. */
        public getArcType(): number {
            return this.type;
        }

        /** Returns the starting point of the arc. */
        public getStartPoint(): Point2D {
            const angle = Math.toRadians(-this.getAngleStart());
            const x = this.getX() + (Math.cos(angle) * 0.5 + 0.5) * this.getWidth();
            const y = this.getY() + (Math.sin(angle) * 0.5 + 0.5) * this.getHeight();
            return new Point2D.Double(x, y);
        }

        /** Returns the ending point of the arc. */
        public getEndPoint(): Point2D {
            const angle = Math.toRadians(-this.getAngleStart() - this.getAngleExtent());
            const x = this.getX() + (Math.cos(angle) * 0.5 + 0.5) * this.getWidth();
            const y = this.getY() + (Math.sin(angle) * 0.5 + 0.5) * this.getHeight();
            return new Point2D.Double(x, y);
        }

        /** Sets the closure type of this arc to the specified value: OPEN, CHORD, or PIE. */
        public setArcType(type: number): void {
            if (type < Arc2D.OPEN || type > Arc2D.PIE) {
                throw new IllegalArgumentException("invalid type for Arc: " + type);
            }
            this.type = type;
        }

        /** Sets the location and size of the framing rectangle of this arc, keeping its angles and closure type. */
        public setFrame(x: number, y: number, w: number, h: number): void {
            this.setArc(x, y, w, h, this.getAngleStart(), this.getAngleExtent(), this.type);
        }

        /** Returns the high-precision framing rectangle of the arc: the part of the frame the arc covers (the center too for a PIE). */
        public getBounds2D(): Rectangle2D {
            if (this.isEmpty()) {
                return this.makeBounds(this.getX(), this.getY(), this.getWidth(), this.getHeight());
            }
            let x1: number;
            let y1: number;
            let x2: number;
            let y2: number;
            if (this.getArcType() === Arc2D.PIE) {
                x1 = y1 = x2 = y2 = 0.0;
            } else {
                x1 = y1 = 1.0;
                x2 = y2 = -1.0;
            }
            let angle = 0.0;
            for (let i = 0; i < 6; i++) {
                if (i < 4) {
                    // 0-3 are the four quadrants
                    angle += 90.0;
                    if (!this.containsAngle(angle)) {
                        continue;
                    }
                } else if (i === 4) {
                    // 4 is the starting angle
                    angle = this.getAngleStart();
                } else {
                    // 5 is the ending angle
                    angle += this.getAngleExtent();
                }
                const rads = Math.toRadians(-angle);
                const xe = Math.cos(rads);
                const ye = Math.sin(rads);
                x1 = Math.min(x1, xe);
                y1 = Math.min(y1, ye);
                x2 = Math.max(x2, xe);
                y2 = Math.max(y2, ye);
            }
            const w = this.getWidth();
            const h = this.getHeight();
            x2 = (x2 - x1) * 0.5 * w;
            y2 = (y2 - y1) * 0.5 * h;
            x1 = this.getX() + (x1 * 0.5 + 0.5) * w;
            y1 = this.getY() + (y1 * 0.5 + 0.5) * h;
            return this.makeBounds(x1, y1, x2, y2);
        }

        /**
         * Normalizes an angle to the range (-180, 180]. Java reduces an angle beyond one turn of that range with <code>Math.IEEEremainder(angle, 360.0)</code>
         * and turns a -180 into 180: the remainder of <code>%</code> brought into [-180, 180] is the same number, the tie at 180 included.
         */
        private static normalizeDegrees(angle: number): number {
            if (angle > 180.0) {
                if (angle <= (180.0 + 360.0)) {
                    angle = angle - 360.0;
                } else {
                    angle = Arc2D.remainder360(angle);
                }
            } else if (angle <= -180.0) {
                if (angle > (-180.0 - 360.0)) {
                    angle = angle + 360.0;
                } else {
                    angle = Arc2D.remainder360(angle);
                }
            }
            return angle;
        }

        private static remainder360(angle: number): number {
            let remainder = angle % 360.0;
            if (remainder > 180.0) {
                remainder -= 360.0;
            } else if (remainder < -180.0) {
                remainder += 360.0;
            }
            return remainder === -180.0 ? 180.0 : remainder;
        }

        /** Determines whether the angle is within the angular extents of the arc. */
        public containsAngle(angle: number): boolean {
            let angExt = this.getAngleExtent();
            const backwards = (angExt < 0.0);
            if (backwards) {
                angExt = -angExt;
            }
            if (angExt >= 360.0) {
                return true;
            }
            angle = Arc2D.normalizeDegrees(angle) - Arc2D.normalizeDegrees(this.getAngleStart());
            if (backwards) {
                angle = -angle;
            }
            if (angle < 0.0) {
                angle += 360.0;
            }
            // Now a simple check against the extent will work
            return (angle >= 0.0) && (angle < angExt);
        }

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
            const distSq = (normx * normx + normy * normy);
            if (distSq >= 0.25) {
                return false;
            }
            const angExt = Math.abs(this.getAngleExtent());
            if (angExt >= 360.0) {
                return true;
            }
            const inarc = this.containsAngle(-Math.toDegrees(Math.atan2(normy, normx)));
            if (this.type === Arc2D.PIE) {
                return inarc;
            }
            // CHORD and OPEN behave the same way
            if (inarc) {
                if (angExt >= 180.0) {
                    return true;
                }
                // point must be inside the "pie triangle"
            } else {
                if (angExt <= 180.0) {
                    return false;
                }
                // point must be outside the "pie triangle"
            }
            // The point is inside the pie triangle iff it is on the same side of the line connecting the ends of the arc as the center.
            let angle = Math.toRadians(-this.getAngleStart());
            const x1 = Math.cos(angle);
            const y1 = Math.sin(angle);
            angle += Math.toRadians(-this.getAngleExtent());
            const x2 = Math.cos(angle);
            const y2 = Math.sin(angle);
            const inside = (Line2D.relativeCCW(x1, y1, x2, y2, 2 * normx, 2 * normy) * Line2D.relativeCCW(x1, y1, x2, y2, 0, 0) >= 0);
            return inarc ? !inside : inside;
        }

        protected intersectsRectangle(x: number, y: number, w: number, h: number): boolean {
            const aw = this.getWidth();
            const ah = this.getHeight();
            if (w <= 0 || h <= 0 || aw <= 0 || ah <= 0) {
                return false;
            }
            const ext = this.getAngleExtent();
            if (ext === 0) {
                return false;
            }
            const ax = this.getX();
            const ay = this.getY();
            const axw = ax + aw;
            const ayh = ay + ah;
            const xw = x + w;
            const yh = y + h;
            // Check for the bounding box intersection first.
            if (x >= axw || y >= ayh || xw <= ax || yh <= ay) {
                return false;
            }
            // Check for the center point inside the rectangle, and the start and end points of the arc.
            const axc = this.getCenterX();
            const ayc = this.getCenterY();
            const sp = this.getStartPoint();
            const ep = this.getEndPoint();
            const sx = sp.getX();
            const sy = sp.getY();
            const ex = ep.getX();
            const ey = ep.getY();
            // Check the four extreme points of the ellipse.
            if (ayc >= y && ayc <= yh) {
                // 0 and 180
                if ((sx < xw && ex < xw && axc < xw && axw > x && this.containsAngle(0))
                    || (sx > x && ex > x && axc > x && ax < xw && this.containsAngle(180))) {
                    return true;
                }
            }
            if (axc >= x && axc <= xw) {
                // 90 and 270
                if ((sy > y && ey > y && ayc > y && ay < yh && this.containsAngle(90))
                    || (sy < yh && ey < yh && ayc < yh && ayh > y && this.containsAngle(270))) {
                    return true;
                }
            }
            // Check the radius lines of a pie, or the chord, against the rectangle.
            const rect = new Rectangle2D.Double(x, y, w, h);
            if (this.type === Arc2D.PIE || Math.abs(ext) > 180) {
                if (rect.intersectsLine(axc, ayc, sx, sy) || rect.intersectsLine(axc, ayc, ex, ey)) {
                    return true;
                }
            } else {
                if (rect.intersectsLine(sx, sy, ex, ey)) {
                    return true;
                }
            }
            // Finally, the corners of the rectangle inside the arc.
            return this.containsPoint(x, y) || this.containsPoint(x + w, y) || this.containsPoint(x, y + h) || this.containsPoint(x + w, y + h);
        }

        protected containsRectangle(x: number, y: number, w: number, h: number): boolean {
            if (!(this.containsPoint(x, y) && this.containsPoint(x + w, y) && this.containsPoint(x, y + h) && this.containsPoint(x + w, y + h))) {
                return false;
            }
            // If the shape is convex then we have a quick answer.
            if (this.type !== Arc2D.PIE || Math.abs(this.getAngleExtent()) <= 180.0) {
                return true;
            }
            // If the shape is not convex then we have to check the rectangle against the two straight edges of the pie.
            const origrect = new Rectangle2D.Double(x, y, w, h);
            const halfW = this.getWidth() / 2.0;
            const halfH = this.getHeight() / 2.0;
            const xc = this.getX() + halfW;
            const yc = this.getY() + halfH;
            let angle = Math.toRadians(-this.getAngleStart());
            let xe = xc + halfW * Math.cos(angle);
            let ye = yc + halfH * Math.sin(angle);
            if (origrect.intersectsLine(xc, yc, xe, ye)) {
                return false;
            }
            angle += Math.toRadians(-this.getAngleExtent());
            xe = xc + halfW * Math.cos(angle);
            ye = yc + halfH * Math.sin(angle);
            return !origrect.intersectsLine(xc, yc, xe, ye);
        }

        /** Returns an iterator over the outline of this arc, flattened to <code>flatness</code> when it is given. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            const iterator = new ArcIterator(this, at);
            return flatness === undefined ? iterator : new FlatteningPathIterator(iterator, flatness);
        }
    }

    export namespace Arc2D {
        /** An arc whose frame and angles are held in floats. */
        export class Float extends Arc2D {
            public static readonly __class: string = "java.awt.geom.Arc2D.Float";

            public x: number;

            public y: number;

            public width: number;

            public height: number;

            public start: number;

            public extent: number;

            public constructor(x: number, y: number, w: number, h: number, start: number, extent: number, type: number) {
                super(type);
                this.x = Math.fround(x);
                this.y = Math.fround(y);
                this.width = Math.fround(w);
                this.height = Math.fround(h);
                this.start = Math.fround(start);
                this.extent = Math.fround(extent);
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

            public getAngleStart(): number {
                return this.start;
            }

            public getAngleExtent(): number {
                return this.extent;
            }

            public isEmpty(): boolean {
                return this.width <= 0.0 || this.height <= 0.0;
            }

            public setArc(x: number, y: number, w: number, h: number, angSt: number, angExt: number, closure: number): void {
                this.setArcType(closure);
                this.x = Math.fround(x);
                this.y = Math.fround(y);
                this.width = Math.fround(w);
                this.height = Math.fround(h);
                this.start = Math.fround(angSt);
                this.extent = Math.fround(angExt);
            }

            protected makeBounds(x: number, y: number, w: number, h: number): Rectangle2D {
                return new Rectangle2D.Float(x, y, w, h);
            }
        }

        /** An arc whose frame and angles are held in doubles. */
        export class Double extends Arc2D {
            public static readonly __class: string = "java.awt.geom.Arc2D.Double";

            public x: number;

            public y: number;

            public width: number;

            public height: number;

            public start: number;

            public extent: number;

            public constructor(x: number, y: number, w: number, h: number, start: number, extent: number, type: number) {
                super(type);
                this.x = x;
                this.y = y;
                this.width = w;
                this.height = h;
                this.start = start;
                this.extent = extent;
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

            public getAngleStart(): number {
                return this.start;
            }

            public getAngleExtent(): number {
                return this.extent;
            }

            public isEmpty(): boolean {
                return this.width <= 0.0 || this.height <= 0.0;
            }

            public setArc(x: number, y: number, w: number, h: number, angSt: number, angExt: number, closure: number): void {
                this.setArcType(closure);
                this.x = x;
                this.y = y;
                this.width = w;
                this.height = h;
                this.start = angSt;
                this.extent = angExt;
            }

            protected makeBounds(x: number, y: number, w: number, h: number): Rectangle2D {
                return new Rectangle2D.Double(x, y, w, h);
            }
        }
    }
}
