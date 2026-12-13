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
// java.awt.geom.Point2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A point in (x, y) coordinate space. Its two concrete forms store the coordinates as floats or as doubles.
 */
namespace java.awt.geom {
    export abstract class Point2D {
        public static readonly __class: string = "java.awt.geom.Point2D";

        public static readonly __interfaces: string[] = ["java.lang.Cloneable"];

        /** Returns the squared distance between two points. */
        public static distanceSq(x1: number, y1: number, x2: number, y2: number): number {
            x1 -= x2;
            y1 -= y2;
            return x1 * x1 + y1 * y1;
        }

        /** Returns the distance between two points. */
        public static distance(x1: number, y1: number, x2: number, y2: number): number {
            x1 -= x2;
            y1 -= y2;
            return Math.sqrt(x1 * x1 + y1 * y1);
        }

        /** Returns the X coordinate of this point. */
        public abstract getX(): number;

        /** Returns the Y coordinate of this point. */
        public abstract getY(): number;

        /** Sets the location of this point to the given coordinates, or to those of another point. */
        public abstract setLocation(...args: [number, number] | [Point2D]): void;

        /** Returns the squared distance from this point to the given coordinates or point. */
        public distanceSq(...args: [number, number] | [Point2D]): number {
            if (args.length === 2) {
                const px = args[0] - this.getX();
                const py = args[1] - this.getY();
                return px * px + py * py;
            }
            const px = args[0].getX() - this.getX();
            const py = args[0].getY() - this.getY();
            return px * px + py * py;
        }

        /** Returns the distance from this point to the given coordinates or point. */
        public distance(...args: [number, number] | [Point2D]): number {
            if (args.length === 2) {
                const px = args[0] - this.getX();
                const py = args[1] - this.getY();
                return Math.sqrt(px * px + py * py);
            }
            const px = args[0].getX() - this.getX();
            const py = args[0].getY() - this.getY();
            return Math.sqrt(px * px + py * py);
        }

        /** Returns a copy of this point, of the same class. */
        public clone(): Point2D {
            const clone: Point2D = Object.create(Object.getPrototypeOf(this));
            Object.assign(clone, this);
            return clone;
        }

        /** Tells whether the object is a point with the same coordinates (as <code>==</code> compares doubles). */
        public equals(obj: unknown): boolean {
            return obj instanceof Point2D && this.getX() === obj.getX() && this.getY() === obj.getY();
        }
    }

    export namespace Point2D {
        /** A point whose coordinates are floats. */
        export class Float extends Point2D {
            public static readonly __class: string = "java.awt.geom.Point2D.Float";

            public x: number;

            public y: number;

            public constructor(x: number = 0, y: number = 0) {
                super();
                this.x = Math.fround(x);
                this.y = Math.fround(y);
            }

            public getX(): number {
                return this.x;
            }

            public getY(): number {
                return this.y;
            }

            /** Sets the location of this point, each coordinate rounded to a float. */
            public setLocation(...args: [number, number] | [Point2D]): void {
                if (args.length === 2) {
                    this.x = Math.fround(args[0]);
                    this.y = Math.fround(args[1]);
                } else {
                    this.x = Math.fround(args[0].getX());
                    this.y = Math.fround(args[0].getY());
                }
            }
        }

        /** A point whose coordinates are doubles. */
        export class Double extends Point2D {
            public static readonly __class: string = "java.awt.geom.Point2D.Double";

            public x: number;

            public y: number;

            public constructor(x: number = 0, y: number = 0) {
                super();
                this.x = x;
                this.y = y;
            }

            public getX(): number {
                return this.x;
            }

            public getY(): number {
                return this.y;
            }

            /** Sets the location of this point. */
            public setLocation(...args: [number, number] | [Point2D]): void {
                if (args.length === 2) {
                    this.x = args[0];
                    this.y = args[1];
                } else {
                    this.x = args[0].getX();
                    this.y = args[0].getY();
                }
            }
        }
    }
}
