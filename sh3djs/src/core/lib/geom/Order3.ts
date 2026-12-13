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
// sun.awt.geom.Order3: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A curve of order 3: a cubic Bezier curve whose Y grows from (x0, y0) to (x1, y1), with the control points (cx0, cy0) and (cx1, cy1).
 */
namespace sun.awt.geom {
    export class Order3 extends Curve {
        public static readonly __class: string = "sun.awt.geom.Order3";

        private readonly x0: number;

        private readonly y0: number;

        private readonly cx0: number;

        private readonly cy0: number;

        private readonly cx1: number;

        private readonly cy1: number;

        private readonly x1: number;

        private readonly y1: number;

        private readonly xmin: number;

        private readonly xmax: number;

        private readonly xcoeff0: number;

        private readonly xcoeff1: number;

        private readonly xcoeff2: number;

        private readonly xcoeff3: number;

        private readonly ycoeff0: number;

        private readonly ycoeff1: number;

        private readonly ycoeff2: number;

        private readonly ycoeff3: number;

        /** The last three heights TforY solved and their parameters (a cache: the same height is asked again and again). */
        private TforY1: number = 0;

        private YforT1: number;

        private TforY2: number = 0;

        private YforT2: number;

        private TforY3: number = 0;

        private YforT3: number;

        /**
         * Adds the cubic curve to the list as one curve, or as two or three when it has horizontal tangents inside (<code>tmp</code>, at
         * least 15 elements, is overwritten); a horizontal piece is not added.
         */
        public static insert(curves: Curve[], tmp: number[], x0: number, y0: number, cx0: number, cy0: number, cx1: number, cy1: number, x1: number,
                             y1: number, direction: number): void {
            let numparams = Order3.getHorizontalParams(y0, cy0, cy1, y1, tmp);
            if (numparams === 0) {
                Order3.addInstance(curves, x0, y0, cx0, cy0, cx1, cy1, x1, y1, direction);
                return;
            }
            tmp[3] = x0;
            tmp[4] = y0;
            tmp[5] = cx0;
            tmp[6] = cy0;
            tmp[7] = cx1;
            tmp[8] = cy1;
            tmp[9] = x1;
            tmp[10] = y1;
            let t = tmp[0];
            if (numparams > 1 && t > tmp[1]) {
                tmp[0] = tmp[1];
                tmp[1] = t;
                t = tmp[0];
            }
            Order3.split(tmp, 3, t);
            if (numparams > 1) {
                t = (tmp[1] - t) / (1 - t);
                Order3.split(tmp, 9, t);
            }
            let index = 3;
            if (direction === Curve.DECREASING) {
                index += numparams * 6;
            }
            while (numparams >= 0) {
                Order3.addInstance(curves, tmp[index + 0], tmp[index + 1], tmp[index + 2], tmp[index + 3], tmp[index + 4], tmp[index + 5],
                    tmp[index + 6], tmp[index + 7], direction);
                numparams--;
                if (direction === Curve.INCREASING) {
                    index += 6;
                } else {
                    index -= 6;
                }
            }
        }

        /** Adds the curve to the list, with its end points ordered by Y; a horizontal one is not added. */
        public static addInstance(curves: Curve[], x0: number, y0: number, cx0: number, cy0: number, cx1: number, cy1: number, x1: number, y1: number,
                                  direction: number): void {
            if (y0 > y1) {
                curves.push(new Order3(x1, y1, cx1, cy1, cx0, cy0, x0, y0, -direction));
            } else if (y1 > y0) {
                curves.push(new Order3(x0, y0, cx0, cy0, cx1, cy1, x1, y1, direction));
            }
        }

        /**
         * Returns the number of horizontal tangents strictly inside the curve whose Y values are c0, cp0 and cp1 (the controls) and c1
         * (0, 1 or 2), and stores their parameters in <code>ret</code>. A curve that is a line is always or never horizontal: it counts
         * none.
         */
        public static getHorizontalParams(c0: number, cp0: number, cp1: number, c1: number, ret: number[]): number {
            if (c0 <= cp0 && cp0 <= cp1 && cp1 <= c1) {
                return 0;
            }
            c1 -= cp1;
            cp1 -= cp0;
            cp0 -= c0;
            ret[0] = cp0;
            ret[1] = (cp1 - cp0) * 2;
            ret[2] = c1 - cp1 - cp1 + cp0;
            const numroots = java.awt.geom.QuadCurve2D.solveQuadratic(ret, ret);
            let j = 0;
            for (let i = 0; i < numroots; i++) {
                const t = ret[i];
                if (t > 0 && t < 1) {
                    if (j < i) {
                        ret[j] = t;
                    }
                    j++;
                }
            }
            return j;
        }

        /**
         * Splits the cubic curve stored at <code>coords[pos...pos+7]</code> at the parameter t into two: the first part is stored at
         * <code>coords[pos...pos+7]</code> and the second at <code>coords[pos+6...pos+13]</code>.
         */
        public static split(coords: number[], pos: number, t: number): void {
            let x0: number;
            let y0: number;
            let cx0: number;
            let cy0: number;
            let cx1: number;
            let cy1: number;
            let x1: number;
            let y1: number;
            coords[pos + 12] = x1 = coords[pos + 6];
            coords[pos + 13] = y1 = coords[pos + 7];
            cx1 = coords[pos + 4];
            cy1 = coords[pos + 5];
            x1 = cx1 + (x1 - cx1) * t;
            y1 = cy1 + (y1 - cy1) * t;
            x0 = coords[pos + 0];
            y0 = coords[pos + 1];
            cx0 = coords[pos + 2];
            cy0 = coords[pos + 3];
            x0 = x0 + (cx0 - x0) * t;
            y0 = y0 + (cy0 - y0) * t;
            cx0 = cx0 + (cx1 - cx0) * t;
            cy0 = cy0 + (cy1 - cy0) * t;
            cx1 = cx0 + (x1 - cx0) * t;
            cy1 = cy0 + (y1 - cy0) * t;
            cx0 = x0 + (cx0 - x0) * t;
            cy0 = y0 + (cy0 - y0) * t;
            coords[pos + 2] = x0;
            coords[pos + 3] = y0;
            coords[pos + 4] = cx0;
            coords[pos + 5] = cy0;
            coords[pos + 6] = cx0 + (cx1 - cx0) * t;
            coords[pos + 7] = cy0 + (cy1 - cy0) * t;
            coords[pos + 8] = cx1;
            coords[pos + 9] = cy1;
            coords[pos + 10] = x1;
            coords[pos + 11] = y1;
        }

        public constructor(x0: number, y0: number, cx0: number, cy0: number, cx1: number, cy1: number, x1: number, y1: number, direction: number) {
            super(direction);
            if (cy0 < y0) {
                cy0 = y0;
            }
            if (cy1 > y1) {
                cy1 = y1;
            }
            this.x0 = x0;
            this.y0 = y0;
            this.cx0 = cx0;
            this.cy0 = cy0;
            this.cx1 = cx1;
            this.cy1 = cy1;
            this.x1 = x1;
            this.y1 = y1;
            this.xmin = Math.min(Math.min(x0, x1), Math.min(cx0, cx1));
            this.xmax = Math.max(Math.max(x0, x1), Math.max(cx0, cx1));
            this.xcoeff0 = x0;
            this.xcoeff1 = (cx0 - x0) * 3.0;
            this.xcoeff2 = (cx1 - cx0 - cx0 + x0) * 3.0;
            this.xcoeff3 = x1 - (cx1 - cx0) * 3.0 - x0;
            this.ycoeff0 = y0;
            this.ycoeff1 = (cy0 - y0) * 3.0;
            this.ycoeff2 = (cy1 - cy0 - cy0 + y0) * 3.0;
            this.ycoeff3 = y1 - (cy1 - cy0) * 3.0 - y0;
            this.YforT1 = this.YforT2 = this.YforT3 = y0;
        }

        public getOrder(): number {
            return 3;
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

        /** Returns the first parameter in [0, 1] where the curve reaches the height y: the cubic is solved, then each root refined. */
        public TforY(y: number): number {
            if (y <= this.y0) {
                return 0;
            }
            if (y >= this.y1) {
                return 1;
            }
            if (y === this.YforT1) {
                return this.TforY1;
            }
            if (y === this.YforT2) {
                return this.TforY2;
            }
            if (y === this.YforT3) {
                return this.TforY3;
            }
            if (this.ycoeff3 === 0.0) {
                return Order2.TforY(y, this.ycoeff0, this.ycoeff1, this.ycoeff2);
            }
            const a = this.ycoeff2 / this.ycoeff3;
            const b = this.ycoeff1 / this.ycoeff3;
            const c = (this.ycoeff0 - y) / this.ycoeff3;
            let Q = (a * a - 3.0 * b) / 9.0;
            let R = (2.0 * a * a * a - 9.0 * a * b + 27.0 * c) / 54.0;
            const R2 = R * R;
            const Q3 = Q * Q * Q;
            const a3 = a / 3.0;
            let t: number;
            if (R2 < Q3) {
                const theta = Math.acos(R / Math.sqrt(Q3));
                Q = -2.0 * Math.sqrt(Q);
                t = this.refine(y, Q * Math.cos(theta / 3.0) - a3);
                if (t < 0) {
                    t = this.refine(y, Q * Math.cos((theta + Math.PI * 2.0) / 3.0) - a3);
                }
                if (t < 0) {
                    t = this.refine(y, Q * Math.cos((theta - Math.PI * 2.0) / 3.0) - a3);
                }
            } else {
                const neg = R < 0.0;
                const S = Math.sqrt(R2 - Q3);
                if (neg) {
                    R = -R;
                }
                let A = Math.pow(R + S, 1.0 / 3.0);
                if (!neg) {
                    A = -A;
                }
                const B = A === 0.0 ? 0.0 : Q / A;
                t = this.refine(y, (A + B) - a3);
            }
            if (t < 0) {
                let t0 = 0;
                let t1 = 1;
                while (true) {
                    t = (t0 + t1) / 2;
                    if (t === t0 || t === t1) {
                        break;
                    }
                    const yt = this.YforT(t);
                    if (yt < y) {
                        t0 = t;
                    } else if (yt > y) {
                        t1 = t;
                    } else {
                        break;
                    }
                }
            }
            if (t >= 0) {
                this.TforY3 = this.TforY2;
                this.YforT3 = this.YforT2;
                this.TforY2 = this.TforY1;
                this.YforT2 = this.YforT1;
                this.TforY1 = t;
                this.YforT1 = y;
            }
            return t;
        }

        /**
         * Refines the parameter t, a root of the cubic found with rounding error, until the curve is at the target height to the last
         * bit (by the slope while it converges, else by halving the range); returns -1 when t is out of [-0.1, 1.1] or ends past 1.
         */
        public refine(target: number, t: number): number {
            if (t < -0.1 || t > 1.1) {
                return -1;
            }
            let y = this.YforT(t);
            let t0: number;
            let t1: number;
            if (y < target) {
                t0 = t;
                t1 = 1;
            } else {
                t0 = 0;
                t1 = t;
            }
            let useslope = true;
            while (y !== target) {
                if (!useslope) {
                    const t2 = (t0 + t1) / 2;
                    if (t2 === t0 || t2 === t1) {
                        break;
                    }
                    t = t2;
                } else {
                    const slope = this.dYforT(t, 1);
                    if (slope === 0) {
                        useslope = false;
                        continue;
                    }
                    const t2 = t + ((target - y) / slope);
                    if (t2 === t || t2 <= t0 || t2 >= t1) {
                        useslope = false;
                        continue;
                    }
                    t = t2;
                }
                y = this.YforT(t);
                if (y < target) {
                    t0 = t;
                } else if (y > target) {
                    t1 = t;
                } else {
                    break;
                }
            }
            return t > 1 ? -1 : t;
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

        public XforT(t: number): number {
            return (((this.xcoeff3 * t) + this.xcoeff2) * t + this.xcoeff1) * t + this.xcoeff0;
        }

        public YforT(t: number): number {
            return (((this.ycoeff3 * t) + this.ycoeff2) * t + this.ycoeff1) * t + this.ycoeff0;
        }

        /** Returns the derivative of order <code>deriv</code> (0 is the value itself) of Y at the parameter t. */
        public dYforT(t: number, deriv: number): number {
            switch (deriv) {
            case 0:
                return (((this.ycoeff3 * t) + this.ycoeff2) * t + this.ycoeff1) * t + this.ycoeff0;
            case 1:
                return ((3 * this.ycoeff3 * t) + 2 * this.ycoeff2) * t + this.ycoeff1;
            case 2:
                return (6 * this.ycoeff3 * t) + 2 * this.ycoeff2;
            case 3:
                return 6 * this.ycoeff3;
            default:
                return 0;
            }
        }

        public nextVertical(t0: number, t1: number): number {
            const eqn: number[] = [this.xcoeff1, 2 * this.xcoeff2, 3 * this.xcoeff3];
            const numroots = java.awt.geom.QuadCurve2D.solveQuadratic(eqn, eqn);
            for (let i = 0; i < numroots; i++) {
                if (eqn[i] > t0 && eqn[i] < t1) {
                    t1 = eqn[i];
                }
            }
            return t1;
        }

        public enlarge(r: java.awt.geom.Rectangle2D): void {
            r.add(this.x0, this.y0);
            const eqn: number[] = [this.xcoeff1, 2 * this.xcoeff2, 3 * this.xcoeff3];
            const numroots = java.awt.geom.QuadCurve2D.solveQuadratic(eqn, eqn);
            for (let i = 0; i < numroots; i++) {
                const t = eqn[i];
                if (t > 0 && t < 1) {
                    r.add(this.XforT(t), this.YforT(t));
                }
            }
            r.add(this.x1, this.y1);
        }

        public getSubCurve(ystart: number, yend: number, dir: number = this.direction): Curve {
            if (ystart <= this.y0 && yend >= this.y1) {
                return this.getWithDirection(dir);
            }
            const eqn: number[] = [this.x0, this.y0, this.cx0, this.cy0, this.cx1, this.cy1, this.x1, this.y1, 0, 0, 0, 0, 0, 0];
            let t0 = this.TforY(ystart);
            let t1 = this.TforY(yend);
            if (t0 > t1) {
                // Rare: ystart is so near yend that solving for yend stepped lower in t than solving for ystart; the roots are swapped.
                const t = t0;
                t0 = t1;
                t1 = t;
            }
            if (t1 < 1) {
                Order3.split(eqn, 0, t1);
            }
            let i: number;
            if (t0 <= 0) {
                i = 0;
            } else {
                Order3.split(eqn, 0, t0 / t1);
                i = 6;
            }
            return new Order3(eqn[i + 0], ystart, eqn[i + 2], eqn[i + 3], eqn[i + 4], eqn[i + 5], eqn[i + 6], yend, dir);
        }

        public getReversedCurve(): Curve {
            return new Order3(this.x0, this.y0, this.cx0, this.cy0, this.cx1, this.cy1, this.x1, this.y1, -this.direction);
        }

        public getSegment(coords: number[]): number {
            if (this.direction === Curve.INCREASING) {
                coords[0] = this.cx0;
                coords[1] = this.cy0;
                coords[2] = this.cx1;
                coords[3] = this.cy1;
                coords[4] = this.x1;
                coords[5] = this.y1;
            } else {
                coords[0] = this.cx1;
                coords[1] = this.cy1;
                coords[2] = this.cx0;
                coords[3] = this.cy0;
                coords[4] = this.x0;
                coords[5] = this.y0;
            }
            return java.awt.geom.PathIterator.SEG_CUBICTO;
        }
    }
}
