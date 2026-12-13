/*
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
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
// java.awt.geom.PathIterator: our TypeScript port of OpenJDK 21's class for sweethome3djs-ts (libraries wave, plan 2; the reference is tests/unit/fixtures/geom/).
/**
 * The coordinates of a path segment are stored in an array: Java's <code>float[]</code> is a <code>Float32Array</code>, which rounds what
 * it stores, and its <code>double[]</code> a <code>number[]</code>. The iterators and the transform give each the arithmetic Java's
 * overload for that array gives.
 */
namespace java.awt.geom {
    export type PathCoordinates = number[] | Float32Array;

    /** The iterator over the segments of a shape's outline. */
    export interface PathIterator {
        /** Returns the winding rule for the interior of the path: <code>WIND_EVEN_ODD</code> or <code>WIND_NON_ZERO</code>. */
        getWindingRule(): number;

        /** Tells whether all the segments have been read. */
        isDone(): boolean;

        /** Moves to the next segment. */
        next(): void;

        /**
         * Stores the coordinates of the current segment in <code>coords</code> and returns its type, <code>SEG_MOVETO</code> to
         * <code>SEG_CLOSE</code>.
         */
        currentSegment(coords: PathCoordinates): number;
    }

    export namespace PathIterator {
        /** The even-odd winding rule: a point is inside when a ray from it crosses the path an odd number of times. */
        export const WIND_EVEN_ODD: number = 0;

        /** The non-zero winding rule: a point is inside when the crossings do not cancel. */
        export const WIND_NON_ZERO: number = 1;

        /** A segment that moves to a point. */
        export const SEG_MOVETO: number = 0;

        /** A segment that draws a line to a point. */
        export const SEG_LINETO: number = 1;

        /** A segment that draws a quadratic curve. */
        export const SEG_QUADTO: number = 2;

        /** A segment that draws a cubic curve. */
        export const SEG_CUBICTO: number = 3;

        /** A segment that closes the subpath. */
        export const SEG_CLOSE: number = 4;
    }
}
