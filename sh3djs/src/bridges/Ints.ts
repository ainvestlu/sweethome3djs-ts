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
 * The parse of java.lang.Integer, and the parse of a bounded integer that Longs shares with it.
 * Adapted from java.lang.Integer
 */
namespace Ints {
    /**
     * Returns the BigInt Java's <code>Integer.parseInt(text, radix)</code> or <code>Long.parseLong(text, radix)</code> reads from
     * <code>text</code>, when it lies within [<code>min</code>, <code>max</code>]: an optional sign, then at least one digit
     * (Chars.digit, so a decimal digit of any script). Anything else throws Java's NumberFormatException, <code>For input string:
     * "&lt;text&gt;"</code> followed by <code>under radix &lt;radix&gt;</code> when the radix is not 10. It is the one parse of
     * <code>parseInt</code> here and of <code>Longs.parseLong</code>; it is not a method of <code>java.lang.Integer</code>.
     */
    export function parseInRange(text: string, radix: number, min: bigint, max: bigint): bigint {
        if (text == null) {
            throw new NumberFormatError("Cannot parse null string: null");
        }
        const negative = text.charAt(0) === "-";
        const start = negative || text.charAt(0) === "+" ? 1 : 0;
        let value = BigInt(0);
        const bigRadix = BigInt(radix);
        let i = start;
        for (; i < text.length; i++) {
            const digit = Chars.digit(text.charAt(i), radix);
            if (digit < 0) {
                break;
            }
            value = value * bigRadix + BigInt(digit);
        }
        value = negative ? -value : value;
        if (start === text.length || i < text.length || value < min || value > max) {
            throw new NumberFormatError("For input string: \"" + text + "\"" + (radix === 10 ? "" : " under radix " + radix));
        }
        return value;
    }

    /**
     * Returns the int Java's <code>Integer.parseInt(text, radix)</code> reads (radix 10 when omitted): an optional sign, then digits of
     * the radix (ASCII or of any script, as <code>Character.digit</code>), within [-2^31, 2^31 - 1]; anything else, spaces included,
     * throws its NumberFormatException with Java's message, where JavaScript's <code>parseInt</code> reads what it can.
     * Adapted from java.lang.Integer.parseInt(String, int) (OpenJDK 21)
     */
    export function parseInt(text: string, radix?: number): number {
        return Number(parseInRange(text, radix === undefined ? 10 : radix, BigInt(-2147483648), BigInt(2147483647)));
    }

    /**
     * Returns <code>value</code> as Java unboxes an <code>Integer</code> (<code>intValue()</code>): a null one throws the
     * NullPointerException OpenJDK 21 gives, <code>because</code> being what its helpful message names.
     */
    export function unbox(value: number | null, because: string): number {
        if (value == null) {
            throw new TypeError("Cannot invoke \"java.lang.Integer.intValue()\" because " + because + " is null");
        }
        return value;
    }
}
