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
 * Format is a base class for formatting locale-sensitive
 * information such as dates, messages, and numbers.
 * Adapted from java.text.Format.
 */
class Format {
    /** Returns the text of <code>object</code>. */
    public format(object: unknown): string {
        return "" + object;
    }

    /**
     * Returns the object parsed from the given string and updates optional parse position.
     * @param position where to start and where the parsing ended
     * @return the parsed object or if the string can't be parsed, <code>null</code> when position is given
     *              or throws a ParseError if position isn't given
     */
    public parseObject(string: string, position?: ParsePosition): number | null {
        const exactParsing = position === undefined;
        const parsePosition = position === undefined ? new ParsePosition(0) : position;
        const value = this.parse(string, parsePosition);
        if (exactParsing && parsePosition.getIndex() !== string.length) {
            throw new ParseError(string, parsePosition.getIndex());
        }
        return value;
    }

    /**
     * Returns the date or number parsed from the given string and updates optional parse position.
     * @param string a date or number with English notation
     * @param position where to start and where the parsing ended
     * @return the parsed date or number or if the string can't be parsed, <code>null</code> when position is given
     *              or throws a ParseError if position isn't given
     */
    public parse(string: string, position?: ParsePosition): number | null {
        const s = position === undefined
            ? string
            : string.substring(position.getIndex());
        let value = Date.parse(s);
        if (isNaN(value)) {
            value = parseInt(s);
            if (isNaN(value)) {
                value = parseFloat(s);
                if (isNaN(value)) {
                    if (position === undefined) {
                        throw new ParseError(s, 0);
                    } else {
                        return null;
                    }
                }
            }
        }
        if (position !== undefined) {
            position.setIndex(string.length);
        }
        return value;
    }

    /** Returns a copy of this format: an object with this one as prototype and the same own attributes. */
    public clone(): this {
        const clone: this = Object.create(this);
        for (const attribute in this) {
            if (Object.prototype.hasOwnProperty.call(this, attribute)) {
                clone[attribute] = this[attribute];
            }
        }
        return clone;
    }
}
