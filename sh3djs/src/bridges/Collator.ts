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
 * The collator of the default locale, at the strengths PRIMARY, SECONDARY and TERTIARY, on the browser's
 * <code>Intl.Collator</code> (sensitivities "base", "accent" and "variant"). It gives OpenJDK 21's order for letters, accents
 * and case (tests/unit/core/Collator.test.mjs), not for every text: Java's RuleBasedCollator has its own table, which ignores
 * spaces and hyphens at PRIMARY, orders letters it does not know after the others, and takes ß for ss and Œ for oe at
 * SECONDARY, where the browser's collator does not (docs/FORK.md, "Findings left unfixed").
 * Adapted from java.text.Collator
 */
namespace Collator {
    /**
     * The strength at which only the letters count: a, A and á are equal.
     * Adapted from java.text.Collator.PRIMARY
     */
    export const PRIMARY = 0;

    /**
     * The strength at which the letters and their accents count: a and A are equal, á differs.
     * Adapted from java.text.Collator.SECONDARY
     */
    export const SECONDARY = 1;

    /**
     * The strength at which the letters, their accents and their case count, the strength of a new collator.
     * Adapted from java.text.Collator.TERTIARY
     */
    export const TERTIARY = 2;

    /**
     * Java's IDENTICAL strength, which this bridge does not take: <code>setStrength(Collator.IDENTICAL)</code> throws
     * UnsupportedOperationException (no caller of the core uses it; Java accepts it).
     * Adapted from java.text.Collator.IDENTICAL
     */
    export const IDENTICAL = 3;

    /** The combining marks U+0300 to U+036F, written with escapes of the escape so that the minified script stays ASCII. */
    const COMBINING_MARKS = new RegExp("[\\u0300-\\u036f]", "g");

    /** The sensitivity of the Intl.Collator of each strength. */
    const SENSITIVITIES: ("base" | "accent" | "variant")[] = ["base", "accent", "variant"];

    /** The Intl.Collator of each strength, made at its first use. */
    const intlCollators: Intl.Collator[] = [];

    /**
     * Returns -1, 0 or 1 as <code>source</code> sorts before, with or after <code>target</code> at <code>strength</code>. A null string
     * throws a TypeError, as RuleBasedCollator.compare throws a NullPointerException.
     */
    function compareAt(source: string | null, target: string | null, strength: number): number {
        if (source == null || target == null) {
            throw new TypeError("Collator.compare: a null string");
        }
        let collator = intlCollators[strength];
        if (collator === undefined) {
            collator = new Intl.Collator(undefined, { sensitivity: SENSITIVITIES[strength] });
            intlCollators[strength] = collator;
        }
        const result = collator.compare(source, target);
        return result < 0 ? -1 : (result > 0 ? 1 : 0);
    }

    /**
     * A collator: <code>compare</code> returns -1, 0 or 1 at its strength, <code>equals</code> whether it returns 0;
     * <code>setStrength</code> takes PRIMARY, SECONDARY or TERTIARY (another value throws Java's IllegalArgumentException, Java's
     * IDENTICAL an UnsupportedOperationException: not bridged); <code>getCollationKey</code> the key of a string at that strength,
     * null for a null string.
     */
    export interface Instance {
        compare(source: string | null, target: string | null): number;
        equals(source: string | null, target: string | null): boolean;
        getStrength(): number;
        setStrength(newStrength: number): void;
        getCollationKey(source: string): CollationKey;
        getCollationKey(source: string | null): CollationKey | null;
    }

    /**
     * A collation key: <code>compareTo</code> returns -1, 0 or 1 as its collator compared the two strings at the strength the key
     * was made at (a null target throws Java's NullPointerException, a TypeError; a target key of another strength is compared at
     * this key's strength, not as Java compares the raw keys: no caller mixes them); <code>toByteArray</code> the bytes of a PRIMARY
     * key, whose criterion part of a name's key is a part of it when the criterion is, case and accents apart, a part of the name
     * (another strength throws UnsupportedOperationException).
     */
    export interface CollationKey {
        compareTo(target: CollationKey | null): number;
        toByteArray(): number[];
    }

    /**
     * The collation key of <code>source</code> at <code>strength</code>, made by a collator's <code>getCollationKey</code>.
     * Adapted from java.text.CollationKey (RuleBasedCollationKey)
     */
    class StringCollationKey implements CollationKey {
        public readonly source: string;
        private readonly strength: number;

        public constructor(source: string, strength: number) {
            this.source = source;
            this.strength = strength;
        }

        /**
         * Returns -1, 0 or 1 as the string of this key sorts before, with or after the one of <code>target</code>, at the strength this key
         * was made at. A null target throws a TypeError, as Java's NullPointerException. Two keys made at different strengths are compared
         * at this key's strength, which is not Java's: Java compares the two raw keys (a PRIMARY key of "e" sorts before a TERTIARY key of
         * "e"), and no caller of the core compares such keys.
         * Adapted from java.text.CollationKey.compareTo(CollationKey)
         */
        public compareTo(target: CollationKey | null): number {
            if (target == null) {
                throw new TypeError("Cannot read field \"key\" because \"target\" is null");
            }
            return compareAt(this.source, (target as StringCollationKey).source, this.strength);
        }

        /**
         * Returns the bytes of a PRIMARY key: the letters of its string without accents (NFD less the combining marks U+0300 to U+036F),
         * lower-cased, 2 bytes per UTF-16 unit, then 4 bytes 0, where a criterion's key less its last 4 bytes is a part of a name's key
         * when the criterion is, case and accents apart, a part of the name. The bytes are not Java's collation weights: only what PRIMARY
         * guarantees is relied on (docs/FORK.md, defect 1). A key of another strength throws UnsupportedOperationException.
         * Adapted from java.text.CollationKey.toByteArray()
         */
        public toByteArray(): number[] {
            if (this.strength !== PRIMARY) {
                throw new UnsupportedOperationError("Only the bytes of a PRIMARY collation key are bridged");
            }
            const primary = this.source.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase();
            const bytes: number[] = [];
            for (let i = 0; i < primary.length; i++) {
                bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255);
            }
            bytes.push(0, 0, 0, 0);
            return bytes;
        }
    }

    /**
     * Returns a new collator of the default locale at its default strength, TERTIARY (letters, accents and case count):
     * <code>compare(source, target)</code> returns -1, 0 or 1 and <code>equals(source, target)</code> whether it returns 0, at the
     * strength <code>setStrength</code> sets (PRIMARY, SECONDARY or TERTIARY; Java's IDENTICAL is not bridged), and
     * <code>getCollationKey(source)</code> returns the key of <code>source</code> at that strength, or null for a null source. A null
     * string given to <code>compare</code> or <code>equals</code> throws a TypeError, as RuleBasedCollator.compare throws a
     * NullPointerException.
     * Adapted from java.text.Collator.getInstance(), compare(String, String), equals(String, String), getStrength(), setStrength(int)
     * and getCollationKey(String)
     */
    export function getInstance(): Instance {
        let strength = TERTIARY;
        function getCollationKey(source: string): CollationKey;
        function getCollationKey(source: string | null): CollationKey | null;
        function getCollationKey(source: string | null): CollationKey | null {
            return source == null ? null : new StringCollationKey(source, strength);
        }
        return {
            compare: (source: string | null, target: string | null): number => compareAt(source, target, strength),
            equals: (source: string | null, target: string | null): boolean => compareAt(source, target, strength) === 0,
            getStrength: (): number => strength,
            setStrength: (newStrength: number): void => {
                if (newStrength === IDENTICAL) {
                    throw new UnsupportedOperationError("Collator.IDENTICAL is not bridged");
                } else if (newStrength !== PRIMARY && newStrength !== SECONDARY && newStrength !== TERTIARY) {
                    throw new IllegalArgumentError("Incorrect comparison level.");
                }
                strength = newStrength;
            },
            getCollationKey: getCollationKey
        };
    }
}
