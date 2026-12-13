/*
 * Copyright (c) 1998, 2022, Oracle and/or its affiliates. All rights reserved.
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
// sun.awt.geom.Edge: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * A curve of one of the two operands of an area operation, with the side it comes from, how the operation classified it in the current
 * band and, for the sort of the active edges, the result of its last comparison.
 */
namespace sun.awt.geom {
    export class Edge {
        public static readonly __class: string = "sun.awt.geom.Edge";

        private readonly curve: Curve;

        private readonly ctag: number;

        private etag: number = AreaOp.ETAG_IGNORE;

        private activey: number = 0;

        private equivalence: number = 0;

        private lastEdge: Edge | null = null;

        private lastResult: number = 0;

        private lastLimit: number = 0;

        public constructor(c: Curve, ctag: number) {
            this.curve = c;
            this.ctag = ctag;
        }

        public getCurve(): Curve {
            return this.curve;
        }

        /** Returns the side of the operation this edge comes from: <code>AreaOp.CTAG_LEFT</code> or <code>AreaOp.CTAG_RIGHT</code>. */
        public getCurveTag(): number {
            return this.ctag;
        }

        /** Returns the number that groups the edges of a band that are equal (0: this one is alone). */
        public getEquivalence(): number {
            return this.equivalence;
        }

        public setEquivalence(eq: number): void {
            this.equivalence = eq;
        }

        /**
         * Compares this edge to another over the Y range, shrinking the range to where the answer holds; the answer of the last comparison
         * of the two edges is kept as long as the range starts before its limit.
         */
        public compareTo(other: Edge, yrange: number[]): number {
            if (other === this.lastEdge && yrange[0] < this.lastLimit) {
                if (yrange[1] > this.lastLimit) {
                    yrange[1] = this.lastLimit;
                }
                return this.lastResult;
            }
            if (this === other.lastEdge && yrange[0] < other.lastLimit) {
                if (yrange[1] > other.lastLimit) {
                    yrange[1] = other.lastLimit;
                }
                return 0 - other.lastResult;
            }
            const ret = this.curve.compareTo(other.curve, yrange);
            this.lastEdge = other;
            this.lastLimit = yrange[1];
            this.lastResult = ret;
            return ret;
        }

        /** Records how far down the band the edge was classified, and with which tag. */
        public record(yend: number, etag: number): void {
            this.activey = yend;
            this.etag = etag;
        }

        /** Tells whether the edge was classified with that tag and is active down to at least <code>y</code>. */
        public isActiveFor(y: number, etag: number): boolean {
            return this.etag === etag && this.activey >= y;
        }
    }
}
