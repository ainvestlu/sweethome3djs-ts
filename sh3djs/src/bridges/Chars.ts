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
 * Static helpers of java.lang.Character, on the one-character strings the core holds for a Java char.
 * Adapted from java.lang.Character
 */
namespace Chars {
    let decimal: RegExp | undefined;

    /**
     * The digit of the char <code>c</code> (a one-character string) in the given radix as Java's <code>Character.digit(char, int)</code>
     * gives it, or -1: an ASCII digit or Latin letter (a and A are 10, ...), a fullwidth Latin letter (U+FF21 to U+FF3A, U+FF41 to
     * U+FF5A), or a decimal digit of another script (the general category Nd, its value counted in its run of ten), when below
     * <code>radix</code>. The parse bridges read their digits with it, as Java's do.
     * Adapted from java.lang.Character.digit(char, int) (OpenJDK 21)
     */
    export function digit(c: string, radix: number): number {
        const code = c.charCodeAt(0);
        let value = -1;
        if (code >= 0x30 && code <= 0x39) {
            value = code - 0x30;
        } else if (code >= 0x41 && code <= 0x5A || code >= 0x61 && code <= 0x7A) {
            value = (code | 0x20) - 0x61 + 10;
        } else if (code >= 0xFF21 && code <= 0xFF3A) {
            value = code - 0xFF21 + 10;
        } else if (code >= 0xFF41 && code <= 0xFF5A) {
            value = code - 0xFF41 + 10;
        } else if (isDecimal(c)) {
            // Unicode assigns the decimal digits of a script in runs of ten, from 0 to 9
            let first = code;
            while (isDecimal(String.fromCharCode(first - 1))) {
                first--;
            }
            value = (code - first) % 10;
        }
        return value < radix ? value : -1;
    }

    /**
     * Returns <code>true</code> when the char <code>c</code> is a decimal digit of Unicode (the general category Nd), as Java's
     * <code>Character.isDigit(char)</code>. Its RegExp, <code>\p{Nd}</code> with the <code>u</code> flag (ES2018), is built at the
     * first call, so that an older engine still parses and loads the core and fails only there (docs/TYPING.md).
     */
    export function isDecimal(c: string): boolean {
        if (decimal === undefined) {
            decimal = new RegExp("^\\p{Nd}$", "u");
        }
        return decimal.test(c);
    }
}
