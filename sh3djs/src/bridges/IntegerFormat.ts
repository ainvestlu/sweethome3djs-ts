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
 * A format for integer numbers.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class IntegerFormat extends NumberFormat {
    /** Returns the text of <code>number</code> rounded half even to an integer, as <code>NumberFormat.getIntegerInstance().format</code> does, without grouping. */
    public format(number: number | null): string {
        if (number == null) {
            return "";
        }
        return NumberFormat.formatDigits(number, "", false, "", {minimumFractionDigits: 0, maximumFractionDigits: 0});
    }

    public parse(text: string, parsePosition: ParsePosition): number | null {
        // Java's NumberFormat.getIntegerInstance().parse reads from the position: an optional minus sign and digits, no skipped space, and null with no digit
        // (the position unchanged); it stops at a decimal separator (defect 620)
        const digits = /^-?\d+/.exec(text.substring(parsePosition.getIndex()));
        if (digits == null) {
            return null;
        }
        parsePosition.setIndex(parsePosition.getIndex() + digits[0].length);
        return parseInt(digits[0], 10);
    }
}
