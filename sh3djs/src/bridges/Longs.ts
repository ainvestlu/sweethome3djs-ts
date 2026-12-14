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
 * The parse of java.lang.Long.
 * Adapted from java.lang.Long
 */
namespace Longs {
    function parse(text: string, radix: number | undefined): bigint {
        return Ints.parseInRange(text, radix === undefined ? 10 : radix, -(BigInt(1) << BigInt(63)), (BigInt(1) << BigInt(63)) - BigInt(1));
    }

    /**
     * Returns the long Java's <code>Long.parseLong(text, radix)</code> reads (radix 10 when omitted), as Ints.parseInt within
     * [-2^63, 2^63 - 1], as a number: exact up to 2^53, the nearest double beyond, as every Java long the core holds.
     * Adapted from java.lang.Long.parseLong(String, int) (OpenJDK 21)
     */
    export function parseLong(text: string, radix?: number): number {
        return Number(parse(text, radix));
    }

    /**
     * Returns <code>(int)Long.parseLong(text, radix)</code>: the low 32 bits of the long, as a signed int, exact whatever the long (a
     * number holds a long exactly only up to 2^53).
     */
    export function parseLongToInt(text: string, radix?: number): number {
        return Number(BigInt.asIntN(32, parse(text, radix)));
    }
}
