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
 * A StringBuilder: the characters appended to it, kept as one string.
 * Adapted from java.lang.StringBuilder
 */
class StringBuilder {
    private str = "";

    /** Appends <code>value</code> ("null" for null, as Java's append(String)) and returns this builder. */
    public append(value: string | null): StringBuilder {
        this.str += value;
        return this;
    }

    /** Returns the characters appended to this builder. */
    public toString(): string {
        return this.str;
    }

    /**
     * Returns the number of characters (UTF-16 code units) appended to this builder.
     * Adapted from java.lang.StringBuilder.length()
     */
    public length(): number {
        return this.str.length;
    }

    /**
     * Sets the length of this builder: a shorter length cuts its characters, a longer one appends the character '\u0000' up to it, and
     * a negative one throws Java's StringIndexOutOfBoundsException ("String index out of range: " + newLength), the builder unchanged.
     * Adapted from java.lang.StringBuilder.setLength(int) (AbstractStringBuilder.setLength)
     */
    public setLength(newLength: number): void {
        if (newLength < 0) {
            throw Strings.indexOutOfBounds("String index out of range: " + newLength);
        }
        if (newLength < this.str.length) {
            this.str = this.str.substring(0, newLength);
        } else {
            while (this.str.length < newLength) {
                this.str += "\u0000";
            }
        }
    }
}
