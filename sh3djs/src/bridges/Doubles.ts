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
 * The comparison and the parse of java.lang.Double.
 * Adapted from java.lang.Double
 */
namespace Doubles {
    /**
     * Returns -1, 0 or 1 as the double <code>value1</code> is less than, equal to or greater than <code>value2</code>, -0 less than 0
     * and NaN greater than every other value (+Infinity included) and equal to itself. The arguments are doubles: nothing is rounded.
     * Adapted from java.lang.Double.compare
     */
    export function compare(value1: number, value2: number): number {
        if (value1 < value2) {
            return -1;
        } else if (value1 > value2) {
            return 1;
        } else if (value1 === value2) {
            // equal numbers: only the zeros differ, -0 being the lesser
            return value1 !== 0 || Object.is(value1, value2) ? 0 : (Object.is(value1, -0) ? -1 : 1);
        } else {
            // at least one NaN: it is greater than any number and equal to another NaN
            const nan1 = value1 !== value1;
            const nan2 = value2 !== value2;
            return nan1 === nan2 ? 0 : (nan1 ? 1 : -1);
        }
    }

    /**
     * Returns the double Java's <code>Double.parseDouble</code> reads from <code>text</code>, the same grammar as <code>Floats.parseFloat</code> and
     * rounded once to the nearest double: Java's NumberFormatException for a text that is not a number, Java's NullPointerException (a TypeError) for a
     * null one.
     * Adapted from java.lang.Double.parseDouble(String)
     */
    export function parseDouble(text: string): number {
        return Floats.parseNumber(text, Floats.formats.double);
    }
}
