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
 * A quadratic curve segment. Only the quadratic solver that the curves of sun.awt.geom call is written here; the class itself, with the
 * curve's shape, belongs to the next task of the plan (Task 3) and replaces this file, keeping the solver as it is.
 */
namespace java.awt.geom {
    export abstract class QuadCurve2D {
        public static readonly __class: string = "java.awt.geom.QuadCurve2D";

        /**
         * Solves the quadratic <code>eqn[2] x^2 + eqn[1] x + eqn[0] = 0</code> and stores its real roots in <code>res</code> (by default
         * <code>eqn</code> itself), returning their number, or -1 when the equation is a constant (always or never 0).
         */
        public static solveQuadratic(eqn: number[], res: number[] = eqn): number {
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
    }
}
