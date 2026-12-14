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
 * Static helpers of java.util.Collections.
 * Adapted from java.util.Collections
 */
namespace Collections {
    /** A java.util.Comparator: an object with a <code>compare</code> method, or a function (a converted lambda). */
    export type Comparator<T> = { compare(o1: T, o2: T): number } | ((o1: T, o2: T) => number);

    /**
     * Returns the index of <code>key</code> in <code>list</code>, sorted in the order of its elements' <code>compareTo</code>, or
     * -(insertion point) - 1 when no element compares equal to it.
     */
    export function binarySearch<T extends { compareTo(other: K): number }, K>(list: T[], key: K): number;
    /**
     * Returns the index of <code>key</code> in <code>list</code>, sorted in the order of <code>comparator</code> (asked
     * <code>compare(element, key)</code>), or of its elements' <code>compareTo</code> without a comparator (null or missing), or
     * -(insertion point) - 1 when no element compares equal to it. Each step compares <code>comparator.compare(list[mid], key)</code>, or
     * <code>list[mid].compareTo(key)</code>. A comparator is a Java Comparator (an object with a <code>compare</code> method) or a function, as the
     * core's converted lambdas are.
     * Adapted from java.util.Collections.binarySearch(List, Object) and binarySearch(List, Object, Comparator) (indexedBinarySearch)
     */
    export function binarySearch<T>(list: T[], key: T, comparator: Comparator<T>): number;
    export function binarySearch(list: unknown[], key: unknown, comparator?: Comparator<unknown> | null): number {
        let compare: (element: unknown, key: unknown) => number;
        if (comparator == null) {
            compare = (element, key) => (element as { compareTo(other: unknown): number }).compareTo(key);
        } else if (typeof comparator === "function") {
            compare = comparator;
        } else {
            compare = (element, key) => comparator.compare(element, key);
        }
        let low = 0;
        let high = list.length - 1;
        while (low <= high) {
            const mid = (low + high) >>> 1;
            const cmp = compare(list[mid], key);
            if (cmp < 0) {
                low = mid + 1;
            } else if (cmp > 0) {
                high = mid - 1;
            } else {
                return mid;
            }
        }
        return -(low + 1);
    }
}
