/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * core.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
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
 */
/**
 * Static helpers of java.util.Arrays (and of java.lang.System.arraycopy).
 * Adapted from java.util.Arrays
 */
namespace Arrays {
    /**
     * Copies <code>size</code> elements of <code>srcPts</code> from <code>srcOff</code> to <code>dstPts</code> from <code>dstOff</code>, as
     * Java's <code>System.arraycopy</code> does, also when both are one array and the ranges overlap.
     * Adapted from java.lang.System.arraycopy
     */
    export function arraycopy(srcPts: number[] | Float32Array, srcOff: number, dstPts: number[] | Float32Array, dstOff: number, size: number): void {
        if (srcPts !== dstPts || dstOff >= srcOff + size) {
            while (--size >= 0) {
                dstPts[dstOff++] = srcPts[srcOff++];
            }
        } else {
            // In case copied items overlap
            const tmp = srcPts.slice(srcOff, srcOff + size);
            for (let i = 0; i < size; i++) {
                dstPts[dstOff++] = tmp[i];
            }
        }
    }

    /**
     * Returns <code>true</code> if both arrays are null, or neither is and they hold equal elements in the same order: a number
     * as <code>Float.equals</code> and <code>Double.equals</code> compare it (the bits: NaN equals NaN, 0 and -0 differ), any other
     * element as <code>Objects.equals</code> (null equals only null, else the same object, else its <code>equals</code> method if it
     * has one, a string or a boolean by value).
     * Adapted from java.util.Arrays.equals(float[], float[]), equals(double[], double[]) and equals(Object[], Object[])
     */
    export function equals(a1: ReadonlyArray<unknown> | null, a2: ReadonlyArray<unknown> | null): boolean {
        return equalArrays(a1, a2, false);
    }

    /**
     * Returns <code>true</code> if both arrays are null, or neither is and they hold equal elements in the same order, as
     * <code>Arrays.equals</code> compares them, except that two elements that are both arrays are compared with
     * <code>deepEquals</code> (the rows of a <code>float[][]</code>).
     * Adapted from java.util.Arrays.deepEquals
     */
    export function deepEquals(a1: ReadonlyArray<unknown> | null, a2: ReadonlyArray<unknown> | null): boolean {
        return equalArrays(a1, a2, true);
    }

    /**
     * Returns a copy of the two-dimensional array <code>array</code> and of each of its rows, so that the copy shares no array with it: the
     * <code>deepCopy</code> that Java's <code>Room</code>, <code>Polyline</code> and <code>CatalogPieceOfFurniture</code> each write for a
     * <code>float [][]</code>, with <code>clone</code> on every row. The elements are copied as they are, not rounded. A null array throws a TypeError.
     */
    export function deepCopy<T>(array: ReadonlyArray<ReadonlyArray<T>>): T[][] {
        return array.map((row) => row.slice(0));
    }

    function equalArrays(a1: ReadonlyArray<unknown> | null, a2: ReadonlyArray<unknown> | null, deep: boolean): boolean {
        if (a1 === a2) {
            return true;
        } else if (a1 == null || a2 == null || a1.length !== a2.length) {
            return false;
        }
        for (let i = 0; i < a1.length; i++) {
            const e1 = a1[i];
            const e2 = a2[i];
            if (deep && Array.isArray(e1) && Array.isArray(e2)) {
                if (!equalArrays(e1, e2, true)) {
                    return false;
                }
            } else if (!(typeof e1 === "object" && e1 === e2) && !Objects.equals(e1, e2)) {
                // the same object, or two nulls, is equal first, whatever its equals says (java.util.Objects.equals, which Arrays.equals calls)
                return false;
            }
        }
        return true;
    }
}
