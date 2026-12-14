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
 * The iterator of a {@link HashMapKeySet}: fail-fast, as HashMap.HashIterator (a ConcurrentModificationException when the map changed its structure,
 * a NoSuchElementException when the keys are all given).
 */
interface HashMapKeyIterator {
    hasNext(): boolean;
    next(): string | null;
}

/**
 * A <code>java.util.Set&lt;String&gt;</code> that is the key set of a map, as <code>HashMap.keySet()</code> is: <code>size()</code>, <code>isEmpty()</code>,
 * <code>contains(key)</code> and <code>toArray()</code> read the map as it is, and <code>iterator()</code> is fail-fast (<code>HashMap.HashIterator</code>: it lists the keys the map
 * had when it was made, <code>hasNext()</code> does not look again, and <code>next()</code> throws a ConcurrentModificationException when the map changed its structure since,
 * a NoSuchElementException when the keys are all given). Java's for-each over it is
 * <code>for (const it = set.iterator(); it.hasNext();) { const key = it.next(); ... }</code> (the core is compiled to ES5: no for-of over an iterable).
 * Adapted from java.util.HashMap.KeySet (OpenJDK 21)
 */
class HashMapKeySet {
    private readonly map: HashMapKeySet.Source;

    /** Creates the key set of <code>map</code>: a {@link HashMapKeys}, or the object of {@link HashMapKeySet.of}. */
    public constructor(map: HashMapKeySet.Source) {
        this.map = map;
    }

    /** Returns the key set of a map that never changes (a singleton or an empty map, <code>Collections.unmodifiableSet</code> of fixed keys), listing <code>keys</code> in that order. */
    public static of(keys: readonly (string | null)[]): HashMapKeySet {
        const fixed = keys.slice(0);
        return new HashMapKeySet({
            modCount: 0,
            size: (): number => fixed.length,
            has: (key: string | null): boolean => fixed.indexOf(key) >= 0,
            order: (): (string | null)[] => fixed.slice(0)
        });
    }

    /** Returns the number of keys the map has now. */
    public size(): number {
        return this.map.size();
    }

    /** Returns <code>true</code> if the map has no key now. */
    public isEmpty(): boolean {
        return this.map.size() === 0;
    }

    /** Returns <code>true</code> if the map has <code>key</code> now. */
    public contains(key: string | null): boolean {
        return this.map.has(key);
    }

    /** Returns a new array of the keys the map has now, in the order of its iterator. */
    public toArray(): (string | null)[] {
        return this.map.order();
    }

    /** Returns an iterator over the keys the map has now: fail-fast, as HashMap.HashIterator. */
    public iterator(): HashMapKeyIterator {
        const map = this.map;
        const expectedModCount = map.modCount;
        const keys = map.order();
        let index = 0;
        return {
            hasNext: (): boolean => index < keys.length,
            next: (): string | null => {
                if (map.modCount !== expectedModCount) {
                    throw new ConcurrentModificationError();
                }
                if (index >= keys.length) {
                    throw new NoSuchElementError();
                }
                return keys[index++];
            }
        };
    }
}

namespace HashMapKeySet {
    /** The keys a {@link HashMapKeySet} reads: their count, whether it holds one, their order and the number of structural changes so far. */
    export interface Source {
        modCount: number;
        size(): number;
        has(key: string | null): boolean;
        order(): (string | null)[];
    }
}
