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
 * Java's rounding of a float or a double to an int or a long, which JavaScript's Math.round does not give at the limits.
 * Adapted from java.lang.Math.round(float) and java.lang.Math.round(double)
 */
namespace Rounding {
    /**
     * Returns the int closest to the float <code>value</code>, ties rounded up, as <code>java.lang.Math.round(float)</code> does: NaN gives
     * 0, a value of 2^31 or more gives Integer.MAX_VALUE, one of -2^31 or less Integer.MIN_VALUE, and the result is never -0 (an int).
     * Adapted from java.lang.Math.round(float) (OpenJDK 21)
     */
    export function roundToInt(value: number): number {
        if (value !== value) {
            return 0;
        }
        const rounded = Math.round(value);
        if (rounded >= 2147483647) {
            return 2147483647;
        }
        if (rounded <= -2147483648) {
            return -2147483648;
        }
        return rounded + 0;
    }

    /**
     * Returns the long closest to the double <code>value</code>, ties rounded up, as <code>java.lang.Math.round(double)</code> does: NaN gives
     * 0, a value of 2^63 or more gives Long.MAX_VALUE, one of -2^63 or less Long.MIN_VALUE. The long is a BigInt, exact (a number holds a
     * long exactly only up to 2^53), so that its callers do Java's long arithmetic: <code>BigInt.asIntN(64, a + b)</code> for a sum, which
     * wraps as Java's does, and <code>%</code>, which truncates as Java's does.
     * Adapted from java.lang.Math.round(double) (OpenJDK 21)
     */
    export function roundToLong(value: number): bigint {
        if (value !== value) {
            return BigInt(0);
        }
        if (value >= 9223372036854775807) {
            return (BigInt(1) << BigInt(63)) - BigInt(1);
        }
        if (value <= -9223372036854775808) {
            return -(BigInt(1) << BigInt(63));
        }
        // an integral double below 2^63 in magnitude, exact as a BigInt
        return BigInt(Math.round(value));
    }

    /**
     * Returns Java's <code>(int)Math.round(value)</code> for a double: the low 32 bits of <code>Rounding.roundToLong(value)</code>, which wrap
     * (a value of 2^63 or more gives -1, one of -2^63 or less gives 0, NaN gives 0).
     * Adapted from java.lang.Math.round(double) (OpenJDK 21) and the narrowing of JLS 5.1.3
     */
    export function roundToLongAsInt(value: number): number {
        if (value !== value) {
            return 0;
        }
        if (value >= 9223372036854775807) {
            return -1;
        }
        if (value <= -9223372036854775808) {
            return 0;
        }
        // an integral double below 2^63 in magnitude: ToInt32 keeps its low 32 bits
        return Math.round(value) | 0;
    }
}
