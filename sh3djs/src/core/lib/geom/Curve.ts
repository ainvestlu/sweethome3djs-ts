/*
 * Copyright (c) 1998, 2025, Oracle and/or its affiliates. All rights reserved.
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
// sun.awt.geom.Curve: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A monotonic piece of the outline of an area: a point (order 0), a line, a quadratic or a cubic curve whose Y never decreases from its
 * top to its bottom, with the direction in which the outline runs along it. The statics insert a path's segments into a list of curves
 * and count how many times a path crosses a point's ray or a rectangle's shadow.
 */
namespace sun.awt.geom {
    import PathIterator = java.awt.geom.PathIterator;
    import Rectangle2D = java.awt.geom.Rectangle2D;

    /** The eight bytes <code>Curve.ulp</code> reads the exponent of a double from. */
    const ULP_BITS = new DataView(new ArrayBuffer(8));

    export abstract class Curve {
        public static readonly __class: string = "sun.awt.geom.Curve";

        /** The direction of a curve the outline runs down (its Y grows from its start to its end). */
        public static readonly INCREASING: number = 1;

        /** The direction of a curve the outline runs up. */
        public static readonly DECREASING: number = -1;

        /**
         * The special count of the rectangle tests: the path enters the rectangle itself (Java's <code>0x80000000</code>, the int
         * that no sum of crossings reaches).
         */
        public static readonly RECT_INTERSECTS: number = -2147483648;

        /** The size of the parameter range below which findIntersect stops subdividing two curves. */
        public static readonly TMIN: number = 1E-3;

        protected direction: number;

        /** Adds the point (x, y) to the list as a curve of order 0. */
        public static insertMove(curves: Curve[], x: number, y: number): void {
            curves.push(new Order0(x, y));
        }

        /** Adds the line from (x0, y0) to (x1, y1) to the list, going down; a horizontal line is not added. */
        public static insertLine(curves: Curve[], x0: number, y0: number, x1: number, y1: number): void {
            if (y0 < y1) {
                curves.push(new Order1(x0, y0, x1, y1, Curve.INCREASING));
            } else if (y0 > y1) {
                curves.push(new Order1(x1, y1, x0, y0, Curve.DECREASING));
            }
        }

        /**
         * Adds the quadratic curve from (x0, y0) with the control point and the end point in <code>coords</code> to the list, split into
         * its monotonic parts; a horizontal one is not added.
         */
        public static insertQuad(curves: Curve[], x0: number, y0: number, coords: number[]): void {
            const y1 = coords[3];
            if (y0 > y1) {
                Order2.insert(curves, coords, coords[2], y1, coords[0], coords[1], x0, y0, Curve.DECREASING);
            } else if (y0 === y1 && y0 === coords[1]) {
                return;
            } else {
                Order2.insert(curves, coords, x0, y0, coords[0], coords[1], coords[2], y1, Curve.INCREASING);
            }
        }

        /**
         * Adds the cubic curve from (x0, y0) with the two control points and the end point in <code>coords</code> to the list, split
         * into its monotonic parts; a horizontal one is not added.
         */
        public static insertCubic(curves: Curve[], x0: number, y0: number, coords: number[]): void {
            const y1 = coords[5];
            if (y0 > y1) {
                Order3.insert(curves, coords, coords[4], y1, coords[2], coords[3], coords[0], coords[1], x0, y0, Curve.DECREASING);
            } else if (y0 === y1 && y0 === coords[1] && y0 === coords[3]) {
                return;
            } else {
                Order3.insert(curves, coords, x0, y0, coords[0], coords[1], coords[2], coords[3], coords[4], y1, Curve.INCREASING);
            }
        }

        /**
         * Returns the sum, over every segment of the path, of the crossings of the ray that extends to the right of (px, py): +1 for a
         * crossing where Y grows, -1 where it shrinks, none where the point is on the path. The path must start with a move to.
         */
        public static pointCrossingsForPath(pi: PathIterator, px: number, py: number): number {
            if (pi.isDone()) {
                return 0;
            }
            const coords: number[] = [0, 0, 0, 0, 0, 0];
            if (pi.currentSegment(coords) !== PathIterator.SEG_MOVETO) {
                throw new java.awt.geom.IllegalPathStateException("missing initial moveto in path definition");
            }
            pi.next();
            let movx = coords[0];
            let movy = coords[1];
            let curx = movx;
            let cury = movy;
            let endx: number;
            let endy: number;
            let crossings = 0;
            while (!pi.isDone()) {
                switch (pi.currentSegment(coords)) {
                case PathIterator.SEG_MOVETO:
                    if (cury !== movy) {
                        crossings += Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                    }
                    movx = curx = coords[0];
                    movy = cury = coords[1];
                    break;
                case PathIterator.SEG_LINETO:
                    endx = coords[0];
                    endy = coords[1];
                    crossings += Curve.pointCrossingsForLine(px, py, curx, cury, endx, endy);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_QUADTO:
                    endx = coords[2];
                    endy = coords[3];
                    crossings += Curve.pointCrossingsForQuad(px, py, curx, cury, coords[0], coords[1], endx, endy, 0);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_CUBICTO:
                    endx = coords[4];
                    endy = coords[5];
                    crossings += Curve.pointCrossingsForCubic(px, py, curx, cury, coords[0], coords[1], coords[2], coords[3], endx, endy, 0);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_CLOSE:
                    if (cury !== movy) {
                        crossings += Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
                    }
                    curx = movx;
                    cury = movy;
                    break;
                }
                pi.next();
            }
            if (cury !== movy) {
                crossings += Curve.pointCrossingsForLine(px, py, curx, cury, movx, movy);
            }
            return crossings;
        }

        /** Returns the crossings (+1, -1 or 0) of the ray to the right of (px, py) with the line from (x0, y0) to (x1, y1). */
        public static pointCrossingsForLine(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
            if (py < y0 && py < y1) {
                return 0;
            }
            if (py >= y0 && py >= y1) {
                return 0;
            }
            if (px >= x0 && px >= x1) {
                return 0;
            }
            if (px < x0 && px < x1) {
                return y0 < y1 ? 1 : -1;
            }
            const xintercept = x0 + (py - y0) * (x1 - x0) / (y1 - y0);
            if (px >= xintercept) {
                return 0;
            }
            return y0 < y1 ? 1 : -1;
        }

        /**
         * Returns the crossings of the ray to the right of (px, py) with the quadratic curve from (x0, y0) to (x1, y1) with the control
         * point (xc, yc); <code>level</code> is 0 at the top and counts the recursion.
         */
        public static pointCrossingsForQuad(px: number, py: number, x0: number, y0: number, xc: number, yc: number, x1: number, y1: number, level: number): number {
            if (py < y0 && py < yc && py < y1) {
                return 0;
            }
            if (py >= y0 && py >= yc && py >= y1) {
                return 0;
            }
            if (px >= x0 && px >= xc && px >= x1) {
                return 0;
            }
            if (px < x0 && px < xc && px < x1) {
                if (py >= y0) {
                    if (py < y1) {
                        return 1;
                    }
                } else {
                    if (py >= y1) {
                        return -1;
                    }
                }
                return 0;
            }
            if (level > 52) {
                return Curve.pointCrossingsForLine(px, py, x0, y0, x1, y1);
            }
            const x0c = (x0 + xc) / 2;
            const y0c = (y0 + yc) / 2;
            const xc1 = (xc + x1) / 2;
            const yc1 = (yc + y1) / 2;
            xc = (x0c + xc1) / 2;
            yc = (y0c + yc1) / 2;
            if (isNaN(xc) || isNaN(yc)) {
                return 0;
            }
            return Curve.pointCrossingsForQuad(px, py, x0, y0, x0c, y0c, xc, yc, level + 1)
                + Curve.pointCrossingsForQuad(px, py, xc, yc, xc1, yc1, x1, y1, level + 1);
        }

        /**
         * Returns the crossings of the ray to the right of (px, py) with the cubic curve from (x0, y0) to (x1, y1) with the control
         * points (xc0, yc0) and (xc1, yc1); <code>level</code> is 0 at the top and counts the recursion.
         */
        public static pointCrossingsForCubic(px: number, py: number, x0: number, y0: number, xc0: number, yc0: number, xc1: number, yc1: number,
                                             x1: number, y1: number, level: number): number {
            if (py < y0 && py < yc0 && py < yc1 && py < y1) {
                return 0;
            }
            if (py >= y0 && py >= yc0 && py >= yc1 && py >= y1) {
                return 0;
            }
            if (px >= x0 && px >= xc0 && px >= xc1 && px >= x1) {
                return 0;
            }
            if (px < x0 && px < xc0 && px < xc1 && px < x1) {
                if (py >= y0) {
                    if (py < y1) {
                        return 1;
                    }
                } else {
                    if (py >= y1) {
                        return -1;
                    }
                }
                return 0;
            }
            if (level > 52) {
                return Curve.pointCrossingsForLine(px, py, x0, y0, x1, y1);
            }
            let xmid = (xc0 + xc1) / 2;
            let ymid = (yc0 + yc1) / 2;
            xc0 = (x0 + xc0) / 2;
            yc0 = (y0 + yc0) / 2;
            xc1 = (xc1 + x1) / 2;
            yc1 = (yc1 + y1) / 2;
            const xc0m = (xc0 + xmid) / 2;
            const yc0m = (yc0 + ymid) / 2;
            const xmc1 = (xmid + xc1) / 2;
            const ymc1 = (ymid + yc1) / 2;
            xmid = (xc0m + xmc1) / 2;
            ymid = (yc0m + ymc1) / 2;
            if (isNaN(xmid) || isNaN(ymid)) {
                return 0;
            }
            return Curve.pointCrossingsForCubic(px, py, x0, y0, xc0, yc0, xc0m, yc0m, xmid, ymid, level + 1)
                + Curve.pointCrossingsForCubic(px, py, xmid, ymid, xmc1, ymc1, xc1, yc1, x1, y1, level + 1);
        }

        /**
         * Returns the number of times the path crosses the shadow that the rectangle projects to the right, counted at the top and at
         * the bottom of the shadow (so twice the winding count), or <code>RECT_INTERSECTS</code> as soon as the path enters the
         * rectangle. The path must start with a move to.
         */
        public static rectCrossingsForPath(pi: PathIterator, rxmin: number, rymin: number, rxmax: number, rymax: number): number {
            if (rxmax <= rxmin || rymax <= rymin) {
                return 0;
            }
            if (pi.isDone()) {
                return 0;
            }
            const coords: number[] = [0, 0, 0, 0, 0, 0];
            if (pi.currentSegment(coords) !== PathIterator.SEG_MOVETO) {
                throw new java.awt.geom.IllegalPathStateException("missing initial moveto in path definition");
            }
            pi.next();
            let curx: number;
            let cury: number;
            let movx: number;
            let movy: number;
            let endx: number;
            let endy: number;
            curx = movx = coords[0];
            cury = movy = coords[1];
            let crossings = 0;
            while (crossings !== Curve.RECT_INTERSECTS && !pi.isDone()) {
                switch (pi.currentSegment(coords)) {
                case PathIterator.SEG_MOVETO:
                    if (curx !== movx || cury !== movy) {
                        crossings = Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                    }
                    movx = curx = coords[0];
                    movy = cury = coords[1];
                    break;
                case PathIterator.SEG_LINETO:
                    endx = coords[0];
                    endy = coords[1];
                    crossings = Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, endx, endy);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_QUADTO:
                    endx = coords[2];
                    endy = coords[3];
                    crossings = Curve.rectCrossingsForQuad(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[0], coords[1], endx, endy, 0);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_CUBICTO:
                    endx = coords[4];
                    endy = coords[5];
                    crossings = Curve.rectCrossingsForCubic(crossings, rxmin, rymin, rxmax, rymax, curx, cury, coords[0], coords[1], coords[2],
                        coords[3], endx, endy, 0);
                    curx = endx;
                    cury = endy;
                    break;
                case PathIterator.SEG_CLOSE:
                    if (curx !== movx || cury !== movy) {
                        crossings = Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
                    }
                    curx = movx;
                    cury = movy;
                    break;
                }
                pi.next();
            }
            if (crossings !== Curve.RECT_INTERSECTS && (curx !== movx || cury !== movy)) {
                crossings = Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, curx, cury, movx, movy);
            }
            return crossings;
        }

        /** Adds to <code>crossings</code> the crossings of the line from (x0, y0) to (x1, y1) with the rectangle's shadow to the right. */
        public static rectCrossingsForLine(crossings: number, rxmin: number, rymin: number, rxmax: number, rymax: number, x0: number, y0: number,
                                           x1: number, y1: number): number {
            if (y0 >= rymax && y1 >= rymax) {
                return crossings;
            }
            if (y0 <= rymin && y1 <= rymin) {
                return crossings;
            }
            if (x0 <= rxmin && x1 <= rxmin) {
                return crossings;
            }
            if (x0 >= rxmax && x1 >= rxmax) {
                if (y0 < y1) {
                    if (y0 <= rymin) {
                        crossings++;
                    }
                    if (y1 >= rymax) {
                        crossings++;
                    }
                } else if (y1 < y0) {
                    if (y1 <= rymin) {
                        crossings--;
                    }
                    if (y0 >= rymax) {
                        crossings--;
                    }
                }
                return crossings;
            }
            if ((x0 > rxmin && x0 < rxmax && y0 > rymin && y0 < rymax) || (x1 > rxmin && x1 < rxmax && y1 > rymin && y1 < rymax)) {
                return Curve.RECT_INTERSECTS;
            }
            let xi0 = x0;
            if (y0 < rymin) {
                xi0 += ((rymin - y0) * (x1 - x0) / (y1 - y0));
            } else if (y0 > rymax) {
                xi0 += ((rymax - y0) * (x1 - x0) / (y1 - y0));
            }
            let xi1 = x1;
            if (y1 < rymin) {
                xi1 += ((rymin - y1) * (x0 - x1) / (y0 - y1));
            } else if (y1 > rymax) {
                xi1 += ((rymax - y1) * (x0 - x1) / (y0 - y1));
            }
            if (xi0 <= rxmin && xi1 <= rxmin) {
                return crossings;
            }
            if (xi0 >= rxmax && xi1 >= rxmax) {
                if (y0 < y1) {
                    if (y0 <= rymin) {
                        crossings++;
                    }
                    if (y1 >= rymax) {
                        crossings++;
                    }
                } else if (y1 < y0) {
                    if (y1 <= rymin) {
                        crossings--;
                    }
                    if (y0 >= rymax) {
                        crossings--;
                    }
                }
                return crossings;
            }
            return Curve.RECT_INTERSECTS;
        }

        /** Adds to <code>crossings</code> the crossings of the quadratic curve with the rectangle's shadow to the right. */
        public static rectCrossingsForQuad(crossings: number, rxmin: number, rymin: number, rxmax: number, rymax: number, x0: number, y0: number,
                                           xc: number, yc: number, x1: number, y1: number, level: number): number {
            if (y0 >= rymax && yc >= rymax && y1 >= rymax) {
                return crossings;
            }
            if (y0 <= rymin && yc <= rymin && y1 <= rymin) {
                return crossings;
            }
            if (x0 <= rxmin && xc <= rxmin && x1 <= rxmin) {
                return crossings;
            }
            if (x0 >= rxmax && xc >= rxmax && x1 >= rxmax) {
                if (y0 < y1) {
                    if (y0 <= rymin && y1 > rymin) {
                        crossings++;
                    }
                    if (y0 < rymax && y1 >= rymax) {
                        crossings++;
                    }
                } else if (y1 < y0) {
                    if (y1 <= rymin && y0 > rymin) {
                        crossings--;
                    }
                    if (y1 < rymax && y0 >= rymax) {
                        crossings--;
                    }
                }
                return crossings;
            }
            if ((x0 < rxmax && x0 > rxmin && y0 < rymax && y0 > rymin) || (x1 < rxmax && x1 > rxmin && y1 < rymax && y1 > rymin)) {
                return Curve.RECT_INTERSECTS;
            }
            if (level > 52) {
                return Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, x0, y0, x1, y1);
            }
            const x0c = (x0 + xc) / 2;
            const y0c = (y0 + yc) / 2;
            const xc1 = (xc + x1) / 2;
            const yc1 = (yc + y1) / 2;
            xc = (x0c + xc1) / 2;
            yc = (y0c + yc1) / 2;
            if (isNaN(xc) || isNaN(yc)) {
                return 0;
            }
            crossings = Curve.rectCrossingsForQuad(crossings, rxmin, rymin, rxmax, rymax, x0, y0, x0c, y0c, xc, yc, level + 1);
            if (crossings !== Curve.RECT_INTERSECTS) {
                crossings = Curve.rectCrossingsForQuad(crossings, rxmin, rymin, rxmax, rymax, xc, yc, xc1, yc1, x1, y1, level + 1);
            }
            return crossings;
        }

        /** Adds to <code>crossings</code> the crossings of the cubic curve with the rectangle's shadow to the right. */
        public static rectCrossingsForCubic(crossings: number, rxmin: number, rymin: number, rxmax: number, rymax: number, x0: number, y0: number,
                                            xc0: number, yc0: number, xc1: number, yc1: number, x1: number, y1: number, level: number): number {
            if (y0 >= rymax && yc0 >= rymax && yc1 >= rymax && y1 >= rymax) {
                return crossings;
            }
            if (y0 <= rymin && yc0 <= rymin && yc1 <= rymin && y1 <= rymin) {
                return crossings;
            }
            if (x0 <= rxmin && xc0 <= rxmin && xc1 <= rxmin && x1 <= rxmin) {
                return crossings;
            }
            if (x0 >= rxmax && xc0 >= rxmax && xc1 >= rxmax && x1 >= rxmax) {
                if (y0 < y1) {
                    if (y0 <= rymin && y1 > rymin) {
                        crossings++;
                    }
                    if (y0 < rymax && y1 >= rymax) {
                        crossings++;
                    }
                } else if (y1 < y0) {
                    if (y1 <= rymin && y0 > rymin) {
                        crossings--;
                    }
                    if (y1 < rymax && y0 >= rymax) {
                        crossings--;
                    }
                }
                return crossings;
            }
            if ((x0 > rxmin && x0 < rxmax && y0 > rymin && y0 < rymax) || (x1 > rxmin && x1 < rxmax && y1 > rymin && y1 < rymax)) {
                return Curve.RECT_INTERSECTS;
            }
            if (level > 52) {
                return Curve.rectCrossingsForLine(crossings, rxmin, rymin, rxmax, rymax, x0, y0, x1, y1);
            }
            let xmid = (xc0 + xc1) / 2;
            let ymid = (yc0 + yc1) / 2;
            xc0 = (x0 + xc0) / 2;
            yc0 = (y0 + yc0) / 2;
            xc1 = (xc1 + x1) / 2;
            yc1 = (yc1 + y1) / 2;
            const xc0m = (xc0 + xmid) / 2;
            const yc0m = (yc0 + ymid) / 2;
            const xmc1 = (xmid + xc1) / 2;
            const ymc1 = (ymid + yc1) / 2;
            xmid = (xc0m + xmc1) / 2;
            ymid = (yc0m + ymc1) / 2;
            if (isNaN(xmid) || isNaN(ymid)) {
                return 0;
            }
            crossings = Curve.rectCrossingsForCubic(crossings, rxmin, rymin, rxmax, rymax, x0, y0, xc0, yc0, xc0m, yc0m, xmid, ymid, level + 1);
            if (crossings !== Curve.RECT_INTERSECTS) {
                crossings = Curve.rectCrossingsForCubic(crossings, rxmin, rymin, rxmax, rymax, xmid, ymid, xmc1, ymc1, xc1, yc1, x1, y1, level + 1);
            }
            return crossings;
        }

        /**
         * Java's <code>Math.ulp</code>: the distance from the value to the next double of larger magnitude (NaN for NaN, infinity for
         * an infinity, <code>Double.MIN_VALUE</code> up to the smallest normal number).
         */
        private static ulp(value: number): number {
            const v = Math.abs(value);
            if (!isFinite(v)) {
                return v;
            }
            if (v < 2.2250738585072014E-308) {
                return 4.9E-324;
            }
            ULP_BITS.setFloat64(0, v);
            return Math.pow(2, ((ULP_BITS.getUint32(0) >>> 20) & 0x7ff) - 1023 - 52);
        }

        /**
         * Widens <code>bounds</code>, { min, max } of one dimension from <code>boundsOffset</code>, by the extremum of the quadratic
         * Bezier curve from x1 through the control value ctrlX to x2, plus a margin for the error of the evaluation, so that the bounds
         * never come out slightly too small. <code>coeff</code> (3 elements) and <code>derivCoeff</code> (2) are overwritten.
         */
        public static accumulateExtremaBoundsForQuad(bounds: number[], boundsOffset: number, x1: number, ctrlX: number, x2: number, coeff: number[],
                                                     derivCoeff: number[]): void {
            if (ctrlX < bounds[boundsOffset] || ctrlX > bounds[boundsOffset + 1]) {
                const dx21 = ctrlX - x1;
                coeff[2] = (x2 - ctrlX) - dx21;
                coeff[1] = 2.0 * dx21;
                coeff[0] = x1;
                derivCoeff[0] = coeff[1];
                derivCoeff[1] = 2.0 * coeff[2];
                const t = -derivCoeff[0] / derivCoeff[1];
                if (t > 0.0 && t < 1.0) {
                    const v = coeff[0] + t * (coeff[1] + t * coeff[2]);
                    const margin = Curve.ulp(Math.abs(coeff[0]) + Math.abs(coeff[1]) + Math.abs(coeff[2]));
                    if (v - margin < bounds[boundsOffset]) {
                        bounds[boundsOffset] = v - margin;
                    }
                    if (v + margin > bounds[boundsOffset + 1]) {
                        bounds[boundsOffset + 1] = v + margin;
                    }
                }
            }
        }

        /**
         * Widens <code>bounds</code>, { min, max } of one dimension from <code>boundsOffset</code>, by the extrema of the cubic Bezier
         * curve from x1 through the control values ctrlX1 and ctrlX2 to x2, plus a margin for the error of the evaluation.
         * <code>coeff</code> (4 elements) and <code>derivCoeff</code> (3) are overwritten.
         */
        public static accumulateExtremaBoundsForCubic(bounds: number[], boundsOffset: number, x1: number, ctrlX1: number, ctrlX2: number, x2: number,
                                                      coeff: number[], derivCoeff: number[]): void {
            if (ctrlX1 < bounds[boundsOffset] || ctrlX1 > bounds[boundsOffset + 1] || ctrlX2 < bounds[boundsOffset] || ctrlX2 > bounds[boundsOffset + 1]) {
                const dx32 = 3.0 * (ctrlX2 - ctrlX1);
                const dx21 = 3.0 * (ctrlX1 - x1);
                coeff[3] = (x2 - x1) - dx32;
                coeff[2] = (dx32 - dx21);
                coeff[1] = dx21;
                coeff[0] = x1;
                derivCoeff[0] = coeff[1];
                derivCoeff[1] = 2.0 * coeff[2];
                derivCoeff[2] = 3.0 * coeff[3];
                const tExtrema = derivCoeff;
                const tExtremaCount = java.awt.geom.QuadCurve2D.solveQuadratic(derivCoeff, tExtrema);
                if (tExtremaCount > 0) {
                    const margin = Curve.ulp(Math.abs(coeff[0]) + Math.abs(coeff[1]) + Math.abs(coeff[2]) + Math.abs(coeff[3]));
                    for (let i = 0; i < tExtremaCount; i++) {
                        const t = tExtrema[i];
                        if (t > 0.0 && t < 1.0) {
                            const v = coeff[0] + t * (coeff[1] + t * (coeff[2] + t * coeff[3]));
                            if (v - margin < bounds[boundsOffset]) {
                                bounds[boundsOffset] = v - margin;
                            }
                            if (v + margin > bounds[boundsOffset + 1]) {
                                bounds[boundsOffset + 1] = v + margin;
                            }
                        }
                    }
                }
            }
        }

        /** Returns -1, 1 or 0 as x1 is less than, greater than or equal to x2 (a NaN is equal to everything). */
        public static orderof(x1: number, x2: number): number {
            if (x1 < x2) {
                return -1;
            }
            if (x1 > x2) {
                return 1;
            }
            return 0;
        }

        public constructor(direction: number) {
            this.direction = direction;
        }

        /** Returns the direction in which the outline runs along this curve: <code>INCREASING</code> or <code>DECREASING</code>. */
        public getDirection(): number {
            return this.direction;
        }

        /** Returns this curve when it runs in the given direction, else the same curve reversed. */
        public getWithDirection(direction: number): Curve {
            return this.direction === direction ? this : this.getReversedCurve();
        }

        /** Returns the order of this curve: 0 for a point, 1 for a line, 2 for a quadratic, 3 for a cubic. */
        public abstract getOrder(): number;

        /** Returns the X of the top end (the smaller Y). */
        public abstract getXTop(): number;

        /** Returns the Y of the top end. */
        public abstract getYTop(): number;

        /** Returns the X of the bottom end (the larger Y). */
        public abstract getXBot(): number;

        /** Returns the Y of the bottom end. */
        public abstract getYBot(): number;

        /** Returns the smallest X of the curve. */
        public abstract getXMin(): number;

        /** Returns the largest X of the curve. */
        public abstract getXMax(): number;

        /** Returns the X where the outline enters the curve (the top end when it runs down, else the bottom end). */
        public abstract getX0(): number;

        /** Returns the Y where the outline enters the curve. */
        public abstract getY0(): number;

        /** Returns the X where the outline leaves the curve. */
        public abstract getX1(): number;

        /** Returns the Y where the outline leaves the curve. */
        public abstract getY1(): number;

        /** Returns the X of the curve at the height y (the end X outside the curve's Y range). */
        public abstract XforY(y: number): number;

        /** Returns the parameter t, from 0 to 1, of the curve at the height y. */
        public abstract TforY(y: number): number;

        /** Returns the X of the curve at the parameter t. */
        public abstract XforT(t: number): number;

        /** Returns the Y of the curve at the parameter t. */
        public abstract YforT(t: number): number;

        /** Returns the first parameter in (t0, t1) where the curve is vertical, or t1 when there is none. */
        public abstract nextVertical(t0: number, t1: number): number;

        /** Returns 1 when the ray to the right of (x, y) crosses this curve, else 0. */
        public crossingsFor(x: number, y: number): number {
            if (y >= this.getYTop() && y < this.getYBot()) {
                if (x < this.getXMax() && (x < this.getXMin() || x < this.XforY(y))) {
                    return 1;
                }
            }
            return 0;
        }

        /**
         * Records in <code>c</code> the part of this curve that lies to the left of the right side of the rectangle <code>c</code> stands for,
         * and tells whether the curve enters the rectangle itself.
         */
        public accumulateCrossings(c: Crossings): boolean {
            const xhi = c.getXHi();
            if (this.getXMin() >= xhi) {
                return false;
            }
            const xlo = c.getXLo();
            const ylo = c.getYLo();
            const yhi = c.getYHi();
            const y0 = this.getYTop();
            const y1 = this.getYBot();
            let tstart: number;
            let ystart: number;
            let tend: number;
            let yend: number;
            if (y0 < ylo) {
                if (y1 <= ylo) {
                    return false;
                }
                ystart = ylo;
                tstart = this.TforY(ylo);
            } else {
                if (y0 >= yhi) {
                    return false;
                }
                ystart = y0;
                tstart = 0;
            }
            if (y1 > yhi) {
                yend = yhi;
                tend = this.TforY(yhi);
            } else {
                yend = y1;
                tend = 1;
            }
            let hitLo = false;
            let hitHi = false;
            while (true) {
                const x = this.XforT(tstart);
                if (x < xhi) {
                    if (hitHi || x > xlo) {
                        return true;
                    }
                    hitLo = true;
                } else {
                    if (hitLo) {
                        return true;
                    }
                    hitHi = true;
                }
                if (tstart >= tend) {
                    break;
                }
                tstart = this.nextVertical(tstart, tend);
            }
            if (hitLo) {
                c.record(ystart, yend, this.direction);
            }
            return false;
        }

        /** Enlarges the rectangle to hold this curve. */
        public abstract enlarge(r: Rectangle2D): void;

        /** Returns the part of this curve between the heights ystart and yend, running in <code>dir</code> (default: this direction). */
        public abstract getSubCurve(ystart: number, yend: number, dir?: number): Curve;

        /** Returns this curve running the other way. */
        public abstract getReversedCurve(): Curve;

        /**
         * Compares this curve to another from the top of <code>yrange</code>: returns -1 when this one is to the left of that one, 1 when
         * to the right, 0 when they meet there, and narrows <code>yrange[1]</code> to the lowest height at which that answer holds.
         */
        public compareTo(that: Curve, yrange: number[]): number {
            const y0 = yrange[0];
            let y1 = yrange[1];
            y1 = Math.min(Math.min(y1, this.getYBot()), that.getYBot());
            if (y1 <= yrange[0]) {
                throw new java.lang.InternalError("backstepping from " + yrange[0] + " to " + y1);
            }
            yrange[1] = y1;
            if (this.getXMax() <= that.getXMin()) {
                if (this.getXMin() === that.getXMax()) {
                    return 0;
                }
                return -1;
            }
            if (this.getXMin() >= that.getXMax()) {
                return 1;
            }
            let s0 = this.TforY(y0);
            let ys0 = this.YforT(s0);
            if (ys0 < y0) {
                s0 = this.refineTforY(s0, y0);
                ys0 = this.YforT(s0);
            }
            let s1 = this.TforY(y1);
            if (this.YforT(s1) < y0) {
                s1 = this.refineTforY(s1, y0);
            }
            let t0 = that.TforY(y0);
            let yt0 = that.YforT(t0);
            if (yt0 < y0) {
                t0 = that.refineTforY(t0, y0);
                yt0 = that.YforT(t0);
            }
            let t1 = that.TforY(y1);
            if (that.YforT(t1) < y0) {
                t1 = that.refineTforY(t1, y0);
            }
            let xs0 = this.XforT(s0);
            let xt0 = that.XforT(t0);
            const scale = Math.max(Math.abs(y0), Math.abs(y1));
            const ymin = Math.max(scale * 1E-14, 1E-300);
            if (this.fairlyClose(xs0, xt0)) {
                let bump = ymin;
                const maxbump = Math.min(ymin * 1E13, (y1 - y0) * .1);
                let y = y0 + bump;
                if (!isFinite(y1)) {
                    return 0;
                }
                while (y <= y1) {
                    if (this.fairlyClose(this.XforY(y), that.XforY(y))) {
                        if ((bump *= 2) > maxbump) {
                            bump = maxbump;
                        }
                    } else {
                        y -= bump;
                        while (true) {
                            bump /= 2;
                            const newy = y + bump;
                            if (newy <= y) {
                                break;
                            }
                            if (this.fairlyClose(this.XforY(newy), that.XforY(newy))) {
                                y = newy;
                            }
                        }
                        break;
                    }
                    y += bump;
                }
                if (y > y0) {
                    if (y < y1) {
                        yrange[1] = y;
                    }
                    return 0;
                }
            }
            while (s0 < s1 && t0 < t1) {
                const sh = this.nextVertical(s0, s1);
                const xsh = this.XforT(sh);
                const ysh = this.YforT(sh);
                const th = that.nextVertical(t0, t1);
                const xth = that.XforT(th);
                const yth = that.YforT(th);
                if (this.findIntersect(that, yrange, s0, xs0, ys0, sh, xsh, ysh, t0, xt0, yt0, th, xth, yth)) {
                    break;
                }
                if (ysh < yth) {
                    if (ysh > yrange[0]) {
                        if (ysh < yrange[1]) {
                            yrange[1] = ysh;
                        }
                        break;
                    }
                    s0 = sh;
                    xs0 = xsh;
                    ys0 = ysh;
                } else {
                    if (yth > yrange[0]) {
                        if (yth < yrange[1]) {
                            yrange[1] = yth;
                        }
                        break;
                    }
                    t0 = th;
                    xt0 = xth;
                    yt0 = yth;
                }
            }
            const ymid = (yrange[0] + yrange[1]) / 2;
            return Curve.orderof(this.XforY(ymid), that.XforY(ymid));
        }

        /**
         * Looks for the height at which this curve (between the parameters s0 and s1) meets that one (between t0 and t1), by halving the
         * parameter ranges while their bounding boxes meet; when one is found it narrows <code>yrange[1]</code> to it and returns true.
         */
        public findIntersect(that: Curve, yrange: number[], s0: number, xs0: number, ys0: number,
                             s1: number, xs1: number, ys1: number, t0: number, xt0: number, yt0: number, t1: number, xt1: number, yt1: number): boolean {
            if (ys0 > yt1 || yt0 > ys1) {
                return false;
            }
            if (Math.min(xs0, xs1) > Math.max(xt0, xt1) || Math.max(xs0, xs1) < Math.min(xt0, xt1)) {
                return false;
            }
            if (s1 - s0 > Curve.TMIN) {
                const s = (s0 + s1) / 2;
                const xs = this.XforT(s);
                const ys = this.YforT(s);
                if (t1 - t0 > Curve.TMIN) {
                    const t = (t0 + t1) / 2;
                    const xt = that.XforT(t);
                    const yt = that.YforT(t);
                    if (ys >= yt0 && yt >= ys0) {
                        if (this.findIntersect(that, yrange, s0, xs0, ys0, s, xs, ys, t0, xt0, yt0, t, xt, yt)) {
                            return true;
                        }
                    }
                    if (ys >= yt) {
                        if (this.findIntersect(that, yrange, s0, xs0, ys0, s, xs, ys, t, xt, yt, t1, xt1, yt1)) {
                            return true;
                        }
                    }
                    if (yt >= ys) {
                        if (this.findIntersect(that, yrange, s, xs, ys, s1, xs1, ys1, t0, xt0, yt0, t, xt, yt)) {
                            return true;
                        }
                    }
                    if (ys1 >= yt && yt1 >= ys) {
                        if (this.findIntersect(that, yrange, s, xs, ys, s1, xs1, ys1, t, xt, yt, t1, xt1, yt1)) {
                            return true;
                        }
                    }
                } else {
                    if (ys >= yt0) {
                        if (this.findIntersect(that, yrange, s0, xs0, ys0, s, xs, ys, t0, xt0, yt0, t1, xt1, yt1)) {
                            return true;
                        }
                    }
                    if (yt1 >= ys) {
                        if (this.findIntersect(that, yrange, s, xs, ys, s1, xs1, ys1, t0, xt0, yt0, t1, xt1, yt1)) {
                            return true;
                        }
                    }
                }
            } else if (t1 - t0 > Curve.TMIN) {
                const t = (t0 + t1) / 2;
                const xt = that.XforT(t);
                const yt = that.YforT(t);
                if (yt >= ys0) {
                    if (this.findIntersect(that, yrange, s0, xs0, ys0, s1, xs1, ys1, t0, xt0, yt0, t, xt, yt)) {
                        return true;
                    }
                }
                if (ys1 >= yt) {
                    if (this.findIntersect(that, yrange, s0, xs0, ys0, s1, xs1, ys1, t, xt, yt, t1, xt1, yt1)) {
                        return true;
                    }
                }
            } else {
                const xlk = xs1 - xs0;
                const ylk = ys1 - ys0;
                const xnm = xt1 - xt0;
                const ynm = yt1 - yt0;
                const xmk = xt0 - xs0;
                const ymk = yt0 - ys0;
                const det = xnm * ylk - ynm * xlk;
                if (det !== 0) {
                    const detinv = 1 / det;
                    let s = (xnm * ymk - ynm * xmk) * detinv;
                    let t = (xlk * ymk - ylk * xmk) * detinv;
                    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) {
                        s = s0 + s * (s1 - s0);
                        t = t0 + t * (t1 - t0);
                        const y = (this.YforT(s) + that.YforT(t)) / 2;
                        if (y <= yrange[1] && y > yrange[0]) {
                            yrange[1] = y;
                            return true;
                        }
                    }
                }
            }
            return false;
        }

        /** Returns the parameter, from t0 on, where this curve first reaches the height y0, by halving the range (t0, 1). */
        public refineTforY(t0: number, y0: number): number {
            let t1 = 1;
            while (true) {
                const th = (t0 + t1) / 2;
                if (th === t0 || th === t1) {
                    return t1;
                }
                const y = this.YforT(th);
                if (y < y0) {
                    t0 = th;
                } else if (y > y0) {
                    t1 = th;
                } else {
                    return t1;
                }
            }
        }

        /** Tells whether two values differ by less than a hundred-millionth of the larger magnitude. */
        public fairlyClose(v1: number, v2: number): boolean {
            return Math.abs(v1 - v2) < Math.max(Math.abs(v1), Math.abs(v2)) * 1E-8;
        }

        /** Stores the segment that follows the curve's entry point in <code>coords</code> and returns its type. */
        public abstract getSegment(coords: number[]): number;
    }
}
