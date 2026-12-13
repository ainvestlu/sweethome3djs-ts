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
// java.awt.geom.QuadCurve2D: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A quadratic curve segment. Only the statics that the path iterators call are written: the quadratic solver of the curves of sun.awt.geom, and the
 * flatness and the subdivision of a curve held in an array, which <code>FlatteningPathIterator</code> uses. The class itself, with its
 * <code>Float</code> and <code>Double</code> forms, is not written: nothing makes a quadratic curve.
 */
namespace java.awt.geom {
    export abstract class QuadCurve2D {
        public static readonly __class: string = "java.awt.geom.QuadCurve2D";

        /**
         * Solves the quadratic <code>eqn[2] x^2 + eqn[1] x + eqn[0] = 0</code> and stores its real roots in <code>res</code>, returning their number, or -1 when the
         * equation is a constant (always or never 0).
         */
        public static solveQuadratic(eqn: number[], res: number[]): number {
            const a = eqn[2];
            const b = eqn[1];
            const c = eqn[0];
            let roots = 0;
            if (a === 0.0) {
                if (b === 0.0) {
                    return -1;
                }
                res[roots++] = -c / b;
            } else {
                let d = b * b - 4.0 * a * c;
                if (d < 0.0) {
                    return 0;
                }
                d = Math.sqrt(d);
                if (b < 0.0) {
                    d = -d;
                }
                const q = (b + d) / -2.0;
                res[roots++] = q / a;
                if (q !== 0.0) {
                    res[roots++] = c / q;
                }
            }
            return roots;
        }

        /** Returns the square of the flatness of the curve whose points are at <code>offset</code> of <code>coords</code>: the end points, then the control point. */
        public static getFlatnessSq(coords: number[], offset: number): number {
            return Line2D.ptSegDistSq(coords[offset + 0], coords[offset + 1], coords[offset + 4], coords[offset + 5], coords[offset + 2], coords[offset + 3]);
        }

        /**
         * Subdivides the curve at <code>srcoff</code> of <code>src</code> into the curves stored at <code>leftoff</code> of <code>left</code> and at
         * <code>rightoff</code> of <code>right</code>; the arrays may be the same, the source being read before anything is written.
         */
        public static subdivide(src: number[], srcoff: number, left: number[], leftoff: number, right: number[], rightoff: number): void {
            let x1 = src[srcoff + 0];
            let y1 = src[srcoff + 1];
            let ctrlx = src[srcoff + 2];
            let ctrly = src[srcoff + 3];
            let x2 = src[srcoff + 4];
            let y2 = src[srcoff + 5];
            left[leftoff + 0] = x1;
            left[leftoff + 1] = y1;
            right[rightoff + 4] = x2;
            right[rightoff + 5] = y2;
            x1 = (x1 + ctrlx) / 2.0;
            y1 = (y1 + ctrly) / 2.0;
            x2 = (x2 + ctrlx) / 2.0;
            y2 = (y2 + ctrly) / 2.0;
            ctrlx = (x1 + x2) / 2.0;
            ctrly = (y1 + y2) / 2.0;
            left[leftoff + 2] = x1;
            left[leftoff + 3] = y1;
            left[leftoff + 4] = ctrlx;
            left[leftoff + 5] = ctrly;
            right[rightoff + 0] = ctrlx;
            right[rightoff + 1] = ctrly;
            right[rightoff + 2] = x2;
            right[rightoff + 3] = y2;
        }
    }
}
