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
// sun.awt.geom.Order2: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A curve of order 2: a quadratic Bezier curve whose Y grows from (x0, y0) to (x1, y1), with the control point (cx0, cy0).
 */
namespace sun.awt.geom {
    export class Order2 extends Curve {
        public static readonly __class: string = "sun.awt.geom.Order2";

        private readonly x0: number;

        private readonly y0: number;

        private readonly cx0: number;

        private readonly cy0: number;

        private readonly x1: number;

        private readonly y1: number;

        private readonly xmin: number;

        private readonly xmax: number;

        private readonly xcoeff0: number;

        private readonly xcoeff1: number;

        private readonly xcoeff2: number;

        private readonly ycoeff0: number;

        private readonly ycoeff1: number;

        private readonly ycoeff2: number;

        /**
         * Adds the quadratic curve to the list as one curve, or as two when it has a horizontal tangent inside (<code>tmp</code>, at
         * least 6 elements, is overwritten); a horizontal piece is not added.
         */
        public static insert(curves: Curve[], tmp: number[], x0: number, y0: number, cx0: number, cy0: number, x1: number, y1: number,
                             direction: number): void {
            const numparams = Order2.getHorizontalParams(y0, cy0, y1, tmp);
            if (numparams === 0) {
                Order2.addInstance(curves, x0, y0, cx0, cy0, x1, y1, direction);
                return;
            }
            const t = tmp[0];
            tmp[0] = x0;
            tmp[1] = y0;
            tmp[2] = cx0;
            tmp[3] = cy0;
            tmp[4] = x1;
            tmp[5] = y1;
            Order2.split(tmp, 0, t);
            const i0 = direction === Curve.INCREASING ? 0 : 4;
            const i1 = 4 - i0;
            Order2.addInstance(curves, tmp[i0], tmp[i0 + 1], tmp[i0 + 2], tmp[i0 + 3], tmp[i0 + 4], tmp[i0 + 5], direction);
            Order2.addInstance(curves, tmp[i1], tmp[i1 + 1], tmp[i1 + 2], tmp[i1 + 3], tmp[i1 + 4], tmp[i1 + 5], direction);
        }

        /** Adds the curve to the list, with its end points ordered by Y; a horizontal one is not added. */
        public static addInstance(curves: Curve[], x0: number, y0: number, cx0: number, cy0: number, x1: number, y1: number, direction: number): void {
            if (y0 > y1) {
                curves.push(new Order2(x1, y1, cx0, cy0, x0, y0, -direction));
            } else if (y1 > y0) {
                curves.push(new Order2(x0, y0, cx0, cy0, x1, y1, direction));
            }
        }

        /**
         * Returns the number of horizontal tangents strictly inside the curve whose Y values are c0, cp (control) and c1 (0 or 1), and
         * stores the parameter in <code>ret[0]</code>. A curve that is a line is always or never horizontal: it counts none.
         */
        public static getHorizontalParams(c0: number, cp: number, c1: number, ret: number[]): number {
            if (c0 <= cp && cp <= c1) {
                return 0;
            }
            c0 -= cp;
            c1 -= cp;
            const denom = c0 + c1;
            if (denom === 0) {
                return 0;
            }
            const t = c0 / denom;
            if (t <= 0 || t >= 1) {
                return 0;
            }
            ret[0] = t;
            return 1;
        }

        /**
         * Splits the quadratic curve stored at <code>coords[pos...pos+5]</code> at the parameter t into two: the first part is stored at
         * <code>coords[pos...pos+5]</code> and the second at <code>coords[pos+4...pos+9]</code>.
         */
        public static split(coords: number[], pos: number, t: number): void {
            let x0: number;
            let y0: number;
            let cx: number;
            let cy: number;
            let x1: number;
            let y1: number;
            coords[pos + 8] = x1 = coords[pos + 4];
            coords[pos + 9] = y1 = coords[pos + 5];
            cx = coords[pos + 2];
            cy = coords[pos + 3];
            x1 = cx + (x1 - cx) * t;
            y1 = cy + (y1 - cy) * t;
            x0 = coords[pos + 0];
            y0 = coords[pos + 1];
            x0 = x0 + (cx - x0) * t;
            y0 = y0 + (cy - y0) * t;
            cx = x0 + (x1 - x0) * t;
            cy = y0 + (y1 - y0) * t;
            coords[pos + 2] = x0;
            coords[pos + 3] = y0;
            coords[pos + 4] = cx;
            coords[pos + 5] = cy;
            coords[pos + 6] = x1;
            coords[pos + 7] = y1;
        }

        /**
         * Returns the parameter in [0, 1] where the polynomial ycoeff2 t^2 + ycoeff1 t + ycoeff0 reaches y: the first root in range, else 0
         * or 1 as y is nearer to the top or to the bottom of the curve.
         */
        public static TforY(y: number, ycoeff0: number, ycoeff1: number, ycoeff2: number): number {
            ycoeff0 -= y;
            if (ycoeff2 === 0.0) {
                const root = -ycoeff0 / ycoeff1;
                if (root >= 0 && root <= 1) {
                    return root;
                }
            } else {
                let d = ycoeff1 * ycoeff1 - 4.0 * ycoeff2 * ycoeff0;
                if (d >= 0.0) {
                    d = Math.sqrt(d);
                    if (ycoeff1 < 0.0) {
                        d = -d;
                    }
                    const q = (ycoeff1 + d) / -2.0;
                    let root = q / ycoeff2;
                    if (root >= 0 && root <= 1) {
                        return root;
                    }
                    if (q !== 0.0) {
                        root = ycoeff0 / q;
                        if (root >= 0 && root <= 1) {
                            return root;
                        }
                    }
                }
            }
            // No root in [0, 1]: y is a few bits off the top or the bottom of the curve, so it is collapsed onto the nearer of the two.
            const y0 = ycoeff0;
            const y1 = ycoeff0 + ycoeff1 + ycoeff2;
            return 0 < (y0 + y1) / 2 ? 0.0 : 1.0;
        }

        public constructor(x0: number, y0: number, cx0: number, cy0: number, x1: number, y1: number, direction: number) {
            super(direction);
            if (cy0 < y0) {
                cy0 = y0;
            } else if (cy0 > y1) {
                cy0 = y1;
            }
            this.x0 = x0;
            this.y0 = y0;
            this.cx0 = cx0;
            this.cy0 = cy0;
            this.x1 = x1;
            this.y1 = y1;
            this.xmin = Math.min(Math.min(x0, x1), cx0);
            this.xmax = Math.max(Math.max(x0, x1), cx0);
            this.xcoeff0 = x0;
            this.xcoeff1 = cx0 + cx0 - x0 - x0;
            this.xcoeff2 = x0 - cx0 - cx0 + x1;
            this.ycoeff0 = y0;
            this.ycoeff1 = cy0 + cy0 - y0 - y0;
            this.ycoeff2 = y0 - cy0 - cy0 + y1;
        }

        public getOrder(): number {
            return 2;
        }

        public getXTop(): number {
            return this.x0;
        }

        public getYTop(): number {
            return this.y0;
        }

        public getXBot(): number {
            return this.x1;
        }

        public getYBot(): number {
            return this.y1;
        }

        public getXMin(): number {
            return this.xmin;
        }

        public getXMax(): number {
            return this.xmax;
        }

        public getX0(): number {
            return this.direction === Curve.INCREASING ? this.x0 : this.x1;
        }

        public getY0(): number {
            return this.direction === Curve.INCREASING ? this.y0 : this.y1;
        }

        public getX1(): number {
            return this.direction === Curve.DECREASING ? this.x0 : this.x1;
        }

        public getY1(): number {
            return this.direction === Curve.DECREASING ? this.y0 : this.y1;
        }

        public XforY(y: number): number {
            if (y <= this.y0) {
                return this.x0;
            }
            if (y >= this.y1) {
                return this.x1;
            }
            return this.XforT(this.TforY(y));
        }

        public TforY(y: number): number {
            if (y <= this.y0) {
                return 0;
            }
            if (y >= this.y1) {
                return 1;
            }
            return Order2.TforY(y, this.ycoeff0, this.ycoeff1, this.ycoeff2);
        }

        public XforT(t: number): number {
            return (this.xcoeff2 * t + this.xcoeff1) * t + this.xcoeff0;
        }

        public YforT(t: number): number {
            return (this.ycoeff2 * t + this.ycoeff1) * t + this.ycoeff0;
        }

        public nextVertical(t0: number, t1: number): number {
            const t = -this.xcoeff1 / (2 * this.xcoeff2);
            if (t > t0 && t < t1) {
                return t;
            }
            return t1;
        }

        public enlarge(r: java.awt.geom.Rectangle2D): void {
            r.add(this.x0, this.y0);
            const t = -this.xcoeff1 / (2 * this.xcoeff2);
            if (t > 0 && t < 1) {
                r.add(this.XforT(t), this.YforT(t));
            }
            r.add(this.x1, this.y1);
        }

        public getSubCurve(ystart: number, yend: number, dir: number = this.direction): Curve {
            let t0: number;
            let t1: number;
            if (ystart <= this.y0) {
                if (yend >= this.y1) {
                    return this.getWithDirection(dir);
                }
                t0 = 0;
            } else {
                t0 = Order2.TforY(ystart, this.ycoeff0, this.ycoeff1, this.ycoeff2);
            }
            if (yend >= this.y1) {
                t1 = 1;
            } else {
                t1 = Order2.TforY(yend, this.ycoeff0, this.ycoeff1, this.ycoeff2);
            }
            const eqn: number[] = [this.x0, this.y0, this.cx0, this.cy0, this.x1, this.y1, 0, 0, 0, 0];
            if (t1 < 1) {
                Order2.split(eqn, 0, t1);
            }
            let i: number;
            if (t0 <= 0) {
                i = 0;
            } else {
                Order2.split(eqn, 0, t0 / t1);
                i = 4;
            }
            return new Order2(eqn[i + 0], ystart, eqn[i + 2], eqn[i + 3], eqn[i + 4], yend, dir);
        }

        public getReversedCurve(): Curve {
            return new Order2(this.x0, this.y0, this.cx0, this.cy0, this.x1, this.y1, -this.direction);
        }

        public getSegment(coords: number[]): number {
            coords[0] = this.cx0;
            coords[1] = this.cy0;
            if (this.direction === Curve.INCREASING) {
                coords[2] = this.x1;
                coords[3] = this.y1;
            } else {
                coords[2] = this.x0;
                coords[3] = this.y0;
            }
            return java.awt.geom.PathIterator.SEG_QUADTO;
        }
    }
}
