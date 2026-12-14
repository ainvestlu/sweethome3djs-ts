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
 * The methods of java.lang.String a JavaScript string lacks (named Strings to leave JavaScript's String untouched).
 * Adapted from java.lang.String
 */
namespace Strings {
    /**
     * Returns the hash code of <code>value</code>: s[0]*31^(n-1) + ... + s[n-1] over its UTF-16 code units, in int arithmetic.
     * A null value throws a TypeError, as Java's NullPointerException.
     * Adapted from java.lang.String.hashCode
     */
    export function hashCode(value: string): number {
        let hash = 0;
        for (let i = 0, n = value.length; i < n; i++) {
            hash = (((hash << 5) - hash) + value.charCodeAt(i)) | 0; // 31 * hash + c, wrapped to an int
        }
        return hash;
    }

    /**
     * Returns the part of <code>value</code> from <code>beginIndex</code> to <code>endIndex</code> (excluded), or to its end when
     * <code>endIndex</code> is omitted, checking the range first as Java does: a range outside the string, or ending before it begins,
     * throws Java's StringIndexOutOfBoundsException ("Range [b, e) out of bounds for length n", Preconditions.checkFromToIndex), where
     * JavaScript's substring clamps and swaps the indices. A null value throws a TypeError, as Java's NullPointerException.
     * Adapted from java.lang.String.substring(int, int) and substring(int)
     */
    export function substring(value: string, beginIndex: number, endIndex?: number): string {
        const length = value.length;
        const end = endIndex === undefined ? length : endIndex;
        if (beginIndex < 0 || beginIndex > end || end > length) {
            throw indexOutOfBounds("Range [" + beginIndex + ", " + end + ") out of bounds for length " + length);
        }
        return value.substring(beginIndex, end);
    }

    /**
     * Returns the character of <code>value</code> at <code>index</code>, checking the index first as Java does: out of range it
     * throws Java's StringIndexOutOfBoundsException ("Index i out of bounds for length n"), where JavaScript returns "". A null value
     * throws a TypeError, as Java's NullPointerException.
     * Adapted from java.lang.String.charAt(int)
     */
    export function charAt(value: string, index: number): string {
        if (index < 0 || index >= value.length) {
            throw indexOutOfBounds("Index " + index + " out of bounds for length " + value.length);
        }
        return value.charAt(index);
    }

    /**
     * Returns the string of the <code>count</code> characters of <code>data</code> (a Java char[], an array of one-character
     * strings) from <code>offset</code>, checking the range first as Java does: a range outside the array throws Java's
     * StringIndexOutOfBoundsException ("Range [o, o + c) out of bounds for length n", Preconditions.checkFromIndexSize). A null
     * array throws a TypeError, as Java's NullPointerException.
     * Adapted from java.lang.String.valueOf(char[], int, int) (new String(char[], int, int))
     */
    export function valueOf(data: string[], offset: number, count: number): string {
        const length = data.length;
        if ((length | offset | count) < 0 || count > length - offset) {
            throw indexOutOfBounds("Range [" + offset + ", " + offset + " + " + count + ") out of bounds for length " + length);
        }
        return data.slice(offset, offset + count).join("");
    }

    /**
     * Returns Java's StringIndexOutOfBoundsException with the given message: the IndexOutOfBoundsError bridge with its subclass
     * after Throwable (docs/TESTING.md, "Java exceptions in the core"). Not a method of java.lang.String: the exception
     * <code>StringBuilder.setLength</code> throws too.
     */
    export function indexOutOfBounds(message: string): IndexOutOfBoundsError {
        const exception = new IndexOutOfBoundsError(message);
        exception.__classes.splice(1, 0, "java.lang.StringIndexOutOfBoundsException");
        return exception;
    }

    /**
     * Returns <code>value.split(regex, limit)</code> as Java's <code>String.split</code> does for a regex of one character that is not
     * a regex metacharacter (<code>.$|()[{^?*+\</code>), its fast path: the parts between the occurrences of that character, at most
     * <code>limit</code> of them when it is positive (the last holding the rest of the string); with a limit of 0 (the default, as
     * <code>split(regex)</code>) the empty parts at the end are left out, so <code>" ".split(" ")</code> has no part and
     * <code>"a b ".split(" ")</code> two, where JavaScript's <code>split</code> keeps every part and has no such limit. A string without
     * the character is its only part. Another regex throws an Error: no caller passes one. A null value throws a TypeError, as Java's
     * NullPointerException.
     * Adapted from java.lang.String.split(String, int) (OpenJDK 21)
     */
    export function split(value: string, regex: string, limit = 0): string[] {
        if (regex.length !== 1 || ".$|()[{^?*+\\".indexOf(regex) >= 0) {
            throw new Error("Strings.split: only a one-character regex that is not a metacharacter is supported, not " + regex);
        }
        const length = value.length;
        const parts: string[] = [];
        let offset = 0;
        let next: number;
        while ((next = value.indexOf(regex, offset)) !== -1) {
            if (limit <= 0 || parts.length < limit - 1) {
                parts.push(value.substring(offset, next));
                offset = next + 1;
            } else {
                // the last part: the rest of the string
                parts.push(value.substring(offset, length));
                offset = length;
                break;
            }
        }
        if (offset === 0) {
            return [value];
        }
        if (limit <= 0 || parts.length < limit) {
            parts.push(value.substring(offset, length));
        }
        if (limit === 0) {
            while (parts.length > 0 && parts[parts.length - 1].length === 0) {
                parts.pop();
            }
        }
        return parts;
    }

    /**
     * Returns <code>value.trim()</code> as Java's <code>String.trim</code> does: the characters up to U+0020 are removed at both ends and no
     * other (JavaScript's <code>trim</code> removes the no-break space U+00A0, U+2003, U+2028, U+FEFF and the other Unicode spaces, and keeps
     * the control characters). An all-space string gives the empty one. A null value throws a TypeError, as Java's NullPointerException.
     * Adapted from java.lang.String.trim (OpenJDK 21: StringLatin1.trim and StringUTF16.trim remove the chars <= ' ')
     */
    export function trim(value: string): string {
        return value.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
    }
}
