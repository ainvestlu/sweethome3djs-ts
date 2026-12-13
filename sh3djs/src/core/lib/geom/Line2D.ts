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
// java.awt.geom.Line2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A line segment in (x, y) coordinate space. Its two concrete forms store the end points as floats or as doubles. A line encloses no
 * area: it contains no point and no rectangle.
 */
namespace java.awt.geom {
    export abstract class Line2D implements java.awt.Shape {
        public static readonly __class: string = "java.awt.geom.Line2D";

        public static readonly __interfaces: string[] = ["java.awt.Shape", "java.lang.Cloneable"];

        /**
         * Returns whether the point (px, py) is on the left of, on the right of or on the segment from (x1, y1) to (x2, y2) (a
         * collinear point beyond an end is counted on the side of the end it is nearer to): -1 when the segment must turn clockwise to
         * reach it, 1 when counter-clockwise, 0 when it is on the segment.
         */
        public static relativeCCW(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
            x2 -= x1;
            y2 -= y1;
            px -= x1;
            py -= y1;
            let ccw = px * y2 - py * x2;
            if (ccw === 0.0) {
                ccw = px * x2 + py * y2;
                if (ccw > 0.0) {
                    px -= x2;
                    py -= y2;
                    ccw = px * x2 + py * y2;
                    if (ccw < 0.0) {
                        ccw = 0.0;
                    }
                }
            }
            return ccw < 0.0 ? -1 : ccw > 0.0 ? 1 : 0;
        }

        /** Tells whether the segment from (x1, y1) to (x2, y2) meets the segment from (x3, y3) to (x4, y4). */
        public static linesIntersect(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number): boolean {
            return Line2D.relativeCCW(x1, y1, x2, y2, x3, y3) * Line2D.relativeCCW(x1, y1, x2, y2, x4, y4) <= 0
                && Line2D.relativeCCW(x3, y3, x4, y4, x1, y1) * Line2D.relativeCCW(x3, y3, x4, y4, x2, y2) <= 0;
        }

        /** Returns the squared distance from the point (px, py) to the segment from (x1, y1) to (x2, y2). */
        public static ptSegDistSq(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
            x2 -= x1;
            y2 -= y1;
            px -= x1;
            py -= y1;
            let dotprod = px * x2 + py * y2;
            let projlenSq: number;
            if (dotprod <= 0.0) {
                projlenSq = 0.0;
            } else {
                px = x2 - px;
                py = y2 - py;
                dotprod = px * x2 + py * y2;
                if (dotprod <= 0.0) {
                    projlenSq = 0.0;
                } else {
                    projlenSq = dotprod * dotprod / (x2 * x2 + y2 * y2);
                }
            }
            let lenSq = px * px + py * py - projlenSq;
            if (lenSq < 0) {
                lenSq = 0;
            }
            return lenSq;
        }

        /** Returns the distance from the point (px, py) to the segment from (x1, y1) to (x2, y2). */
        public static ptSegDist(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
            return Math.sqrt(Line2D.ptSegDistSq(x1, y1, x2, y2, px, py));
        }

        /** Returns the squared distance from the point (px, py) to the infinite line through (x1, y1) and (x2, y2). */
        public static ptLineDistSq(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
            x2 -= x1;
            y2 -= y1;
            px -= x1;
            py -= y1;
            const dotprod = px * x2 + py * y2;
            const projlenSq = dotprod * dotprod / (x2 * x2 + y2 * y2);
            let lenSq = px * px + py * py - projlenSq;
            if (lenSq < 0) {
                lenSq = 0;
            }
            return lenSq;
        }

        /** Returns the distance from the point (px, py) to the infinite line through (x1, y1) and (x2, y2). */
        public static ptLineDist(x1: number, y1: number, x2: number, y2: number, px: number, py: number): number {
            return Math.sqrt(Line2D.ptLineDistSq(x1, y1, x2, y2, px, py));
        }

        /** Returns the X coordinate of the start point. */
        public abstract getX1(): number;

        /** Returns the Y coordinate of the start point. */
        public abstract getY1(): number;

        /** Returns the start point. */
        public abstract getP1(): Point2D;

        /** Returns the X coordinate of the end point. */
        public abstract getX2(): number;

        /** Returns the Y coordinate of the end point. */
        public abstract getY2(): number;

        /** Returns the end point. */
        public abstract getP2(): Point2D;

        /** Returns the bounding box of this line. */
        public abstract getBounds2D(): Rectangle2D;

        /** Tells where the point lies relative to this line, as the static <code>relativeCCW</code> does. */
        public relativeCCW(...args: [number, number] | [Point2D]): number {
            return args.length === 2 ? Line2D.relativeCCW(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0], args[1])
                : Line2D.relativeCCW(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0].getX(), args[0].getY());
        }

        /** Tells whether the segment from (x1, y1) to (x2, y2), or a line, meets this line. */
        public intersectsLine(...args: [number, number, number, number] | [Line2D]): boolean {
            return args.length === 4
                ? Line2D.linesIntersect(args[0], args[1], args[2], args[3], this.getX1(), this.getY1(), this.getX2(), this.getY2())
                : Line2D.linesIntersect(args[0].getX1(), args[0].getY1(), args[0].getX2(), args[0].getY2(),
                    this.getX1(), this.getY1(), this.getX2(), this.getY2());
        }

        /** Returns the squared distance from the point to this line segment. */
        public ptSegDistSq(...args: [number, number] | [Point2D]): number {
            return args.length === 2 ? Line2D.ptSegDistSq(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0], args[1])
                : Line2D.ptSegDistSq(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0].getX(), args[0].getY());
        }

        /** Returns the distance from the point to this line segment. */
        public ptSegDist(...args: [number, number] | [Point2D]): number {
            return args.length === 2 ? Line2D.ptSegDist(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0], args[1])
                : Line2D.ptSegDist(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0].getX(), args[0].getY());
        }

        /** Returns the squared distance from the point to the infinite line through this segment. */
        public ptLineDistSq(...args: [number, number] | [Point2D]): number {
            return args.length === 2 ? Line2D.ptLineDistSq(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0], args[1])
                : Line2D.ptLineDistSq(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0].getX(), args[0].getY());
        }

        /** Returns the distance from the point to the infinite line through this segment. */
        public ptLineDist(...args: [number, number] | [Point2D]): number {
            return args.length === 2 ? Line2D.ptLineDist(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0], args[1])
                : Line2D.ptLineDist(this.getX1(), this.getY1(), this.getX2(), this.getY2(), args[0].getX(), args[0].getY());
        }

        /** A line contains no point and no rectangle: always false. */
        public contains(...args: [number, number] | [Point2D] | [number, number, number, number] | [Rectangle2D]): boolean {
            return false;
        }

        /** Tells whether the rectangle meets this line. */
        public intersects(...args: [number, number, number, number] | [Rectangle2D]): boolean {
            const rectangle = args.length === 4 ? new Rectangle2D.Double(args[0], args[1], args[2], args[3]) : args[0];
            return rectangle.intersectsLine(this.getX1(), this.getY1(), this.getX2(), this.getY2());
        }

        /** Returns an iterator over the outline of this line: a move to its start, a line to its end. */
        public getPathIterator(at: AffineTransform | null, flatness?: number): PathIterator {
            return new LineIterator(this, at);
        }

        /** Returns a copy of this line, of the same class. */
        public clone(): Line2D {
            const clone: Line2D = Object.create(Object.getPrototypeOf(this));
            Object.assign(clone, this);
            return clone;
        }
    }

    export namespace Line2D {
        /** A line whose end points are floats. */
        export class Float extends Line2D {
            public static readonly __class: string = "java.awt.geom.Line2D.Float";

            public x1: number;

            public y1: number;

            public x2: number;

            public y2: number;

            /** Creates a line from its end points, in coordinates or as points, each coordinate rounded to a float; with no argument, the line from (0, 0) to (0, 0). */
            public constructor(...args: [] | [number, number, number, number] | [Point2D, Point2D]) {
                super();
                if (args.length === 0) {
                    this.x1 = this.y1 = this.x2 = this.y2 = 0;
                } else if (args.length === 4) {
                    this.x1 = Math.fround(args[0]);
                    this.y1 = Math.fround(args[1]);
                    this.x2 = Math.fround(args[2]);
                    this.y2 = Math.fround(args[3]);
                } else {
                    this.x1 = Math.fround(args[0].getX());
                    this.y1 = Math.fround(args[0].getY());
                    this.x2 = Math.fround(args[1].getX());
                    this.y2 = Math.fround(args[1].getY());
                }
            }

            public getX1(): number {
                return this.x1;
            }

            public getY1(): number {
                return this.y1;
            }

            public getP1(): Point2D {
                return new Point2D.Float(this.x1, this.y1);
            }

            public getX2(): number {
                return this.x2;
            }

            public getY2(): number {
                return this.y2;
            }

            public getP2(): Point2D {
                return new Point2D.Float(this.x2, this.y2);
            }

            public getBounds2D(): Rectangle2D {
                const x = this.x1 < this.x2 ? this.x1 : this.x2;
                const y = this.y1 < this.y2 ? this.y1 : this.y2;
                const w = this.x1 < this.x2 ? this.x2 - this.x1 : this.x1 - this.x2;
                const h = this.y1 < this.y2 ? this.y2 - this.y1 : this.y1 - this.y2;
                return new Rectangle2D.Float(x, y, w, h);
            }
        }

        /** A line whose end points are doubles. */
        export class Double extends Line2D {
            public static readonly __class: string = "java.awt.geom.Line2D.Double";

            public x1: number;

            public y1: number;

            public x2: number;

            public y2: number;

            /** Creates a line from its end points, in coordinates or as points; with no argument, the line from (0, 0) to (0, 0). */
            public constructor(...args: [] | [number, number, number, number] | [Point2D, Point2D]) {
                super();
                if (args.length === 0) {
                    this.x1 = this.y1 = this.x2 = this.y2 = 0;
                } else if (args.length === 4) {
                    this.x1 = args[0];
                    this.y1 = args[1];
                    this.x2 = args[2];
                    this.y2 = args[3];
                } else {
                    this.x1 = args[0].getX();
                    this.y1 = args[0].getY();
                    this.x2 = args[1].getX();
                    this.y2 = args[1].getY();
                }
            }

            public getX1(): number {
                return this.x1;
            }

            public getY1(): number {
                return this.y1;
            }

            public getP1(): Point2D {
                return new Point2D.Double(this.x1, this.y1);
            }

            public getX2(): number {
                return this.x2;
            }

            public getY2(): number {
                return this.y2;
            }

            public getP2(): Point2D {
                return new Point2D.Double(this.x2, this.y2);
            }

            public getBounds2D(): Rectangle2D {
                const x = this.x1 < this.x2 ? this.x1 : this.x2;
                const y = this.y1 < this.y2 ? this.y1 : this.y2;
                const w = this.x1 < this.x2 ? this.x2 - this.x1 : this.x1 - this.x2;
                const h = this.y1 < this.y2 ? this.y2 - this.y1 : this.y1 - this.y2;
                return new Rectangle2D.Double(x, y, w, h);
            }
        }
    }
}
