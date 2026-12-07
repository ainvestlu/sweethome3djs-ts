/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */
/**
 * A bridge to the JavaScript implementation of java.lang.IllegalArgumentException(String) (src/core.js): <code>new</code> gives an Error, an instance of this bridge, with
 * the Java classes in <code>__classes</code>; its message is empty when none was given (Java's null), and null when null was given.
 * @private
 */
declare class IllegalArgumentException extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    public __classes: string[];
    public constructor(message?: string | null);
}

/**
 * A bridge to the JavaScript implementation of java.lang.IllegalStateException(String) (src/core.js): <code>new</code> gives an Error, an instance of this bridge, with
 * the Java classes in <code>__classes</code>; its message is empty when none was given (Java's null).
 * @private
 */
declare class IllegalStateException extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    public __classes: string[];
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.UnsupportedOperationException(String) (src/core.js): <code>new</code> gives an Error, an instance of this bridge, with
 * the Java classes in <code>__classes</code>; its message is empty when none was given (Java's null).
 * @private
 */
declare class UnsupportedOperationException extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    public __classes: string[];
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.util.NoSuchElementException (src/core.js): <code>new</code> gives an Error (its message is empty when none was
 * given, Java's null), an instance of this bridge, with the Java classes in <code>__classes</code>.
 * @private
 */
declare class NoSuchElementException extends Error {
    /** The Java class, then its superclasses: java.lang.Throwable, java.util.NoSuchElementException, java.lang.Object, ... */
    public __classes: string[];
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.IndexOutOfBoundsException(String) (src/core.js): <code>new</code> gives an
 * Error, an instance of this bridge, with the Java classes in <code>__classes</code>; a subclass (ArrayIndexOutOfBoundsException,
 * StringIndexOutOfBoundsException) is made from it with its class spliced in after Throwable, and is told by <code>__classes</code>.
 * @private
 */
declare class IndexOutOfBoundsException extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    public __classes: string[];
    public constructor(message: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.NumberFormatException(String) (src/core.js), which
 * <code>Float.parseFloat</code> throws: <code>new</code> gives an Error, an instance of this bridge, with the Java classes in
 * <code>__classes</code> (IllegalArgumentException's, NumberFormatException after Throwable). Not an instance of the
 * IllegalArgumentException bridge.
 * @private
 */
declare class NumberFormatException extends Error {
    /** The Java class, then its superclasses: java.lang.Throwable, java.lang.NumberFormatException, java.lang.IllegalArgumentException, ... */
    public __classes: string[];
    public constructor(message: string);
}

/**
 * A bridge to the JavaScript implementation of java.util.EmptyStackException() (src/core.js), which
 * <code>XMLWriter.writeEndElement</code> throws when no element is open: <code>new</code> gives an Error with no message (Java's
 * is null), an instance of this bridge, with the Java classes in <code>__classes</code>.
 * @private
 */
declare class EmptyStackException extends Error {
    /** The Java class, then its superclasses: java.lang.Throwable, java.util.EmptyStackException, java.lang.Object, ... */
    public __classes: string[];
    public constructor();
}

/**
 * A bridge to the JavaScript implementation of java.util.ConcurrentModificationException() (src/core.js), which the iterator of a
 * <code>JavaKeySet</code> throws: <code>new</code> gives an Error with no message (Java's is null), an instance of this bridge, with the Java
 * classes in <code>__classes</code>.
 * @private
 */
declare class ConcurrentModificationException extends Error {
    /** The Java class, then its superclasses: java.lang.Throwable, java.util.ConcurrentModificationException, java.lang.Object, ... */
    public __classes: string[];
    public constructor();
}

/**
 * A bridge of src/core.js: the keys of a <code>java.util.HashMap&lt;String, ?&gt;</code> as far as they tell the order of its iterator (the table of bins and the trees of
 * HashMap and HashMap.TreeNode without the values: the order of the puts in a bin, the doublings, the trees, the table a copy gets) and its key set. The values stay in a Map of the caller.
 * @private
 */
declare class JavaHashMapKeys {
    /** A new HashMap, or <code>new HashMap(map)</code> of a map whose keys, in iteration order, are <code>copiedKeys</code>. */
    public constructor(copiedKeys?: Array<string | null>);
    /** The number of structural changes (a new key, a remove). */
    public modCount: number;
    public has(key: string | null): boolean;
    public size(): number;
    /** Puts the key: nothing for a key already there; returns whether it is new. */
    public put(key: string | null): boolean;
    /** Puts the keys of another map, in its iteration order, as HashMap.putAll does: the table first doubles while that map has more entries than its threshold. */
    public putAll(keys: ReadonlyArray<string | null>): void;
    /** Removes the key; returns whether it was there. */
    public remove(key: string | null): boolean;
    /** The keys in the order the iterator of the map lists them. */
    public order(): Array<string | null>;
    /** The keys put one by one in a new HashMap, in the order its iterator lists them. */
    public static orderOf(keys: Array<string | null>): Array<string | null>;
    /** <code>keySet()</code>: the live key set of this map. */
    public keySet(): JavaKeySet;
}

/** The iterator of a {@link JavaKeySet}: fail-fast, as HashMap.HashIterator (a ConcurrentModificationException when the map changed its structure, a NoSuchElementException when the keys are all given). */
interface JavaKeyIterator {
    hasNext(): boolean;
    next(): string | null;
}

/**
 * A bridge of src/core.js: a <code>java.util.Set&lt;String&gt;</code> that is the key set of a map, as <code>HashMap.keySet()</code> is: <code>size</code>, <code>isEmpty</code>,
 * <code>contains</code> and <code>toArray</code> read the map as it is, <code>iterator</code> is fail-fast. Java's for-each over it is
 * <code>for (const it = set.iterator(); it.hasNext();) { const key = it.next(); ... }</code> (the core is compiled to ES5: no for-of over an iterable).
 * @private
 */
declare class JavaKeySet {
    /** The key set of a map that never changes, listing the keys in this order. */
    public static of(keys: ReadonlyArray<string | null>): JavaKeySet;
    public size(): number;
    public isEmpty(): boolean;
    public contains(key: string | null): boolean;
    /** A new array of the keys now, in the order of the iterator. */
    public toArray(): Array<string | null>;
    public iterator(): JavaKeyIterator;
}

/**
 * A bridge to the JavaScript implementation of java.lang.ClassCastException(String) (src/core.js): <code>new</code> gives an Error
 * with the message, an instance of this bridge, with the Java classes in <code>__classes</code>.
 * @private
 */
declare class ClassCastException extends Error {
    /** The Java class, then its superclasses: java.lang.Throwable, java.lang.ClassCastException, java.lang.Object, ... */
    public __classes: string[];
    public constructor(message: string);
    /**
     * Returns the exception of a cast of an object of the Java class <code>fromClass</code> to <code>toClass</code>, with OpenJDK 21's
     * message for two classes of the application.
     */
    static cannotCast(fromClass: string, toClass: string): ClassCastException;
}

/**
 * A bridge to the JavaScript implementation of java.lang.System (src/core.js).
 * @private
 */
declare namespace System {
    /** Returns the identity hash code of <code>x</code> (an object), 0 for null: an int, the same at every call on the same object. */
    function identityHashCode(x: object | null): number;
}

/**
 * A bridge to the JavaScript implementation of java.util.Objects (src/core.js).
 * @private
 */
declare namespace Objects {
    /** Returns <code>index</code> when it is within [0, <code>length</code>), else throws Java's IndexOutOfBoundsException. */
    function checkIndex(index: number, length: number): number;
    /**
     * Returns <code>index</code> when it is within [0, <code>length</code>), else throws the ArrayIndexOutOfBoundsException of a
     * Java array access (not a method of java.util.Objects).
     */
    function checkArrayIndex(index: number, length: number): number;
    /**
     * Returns <code>true</code> when <code>value</code> is not null and its class lists the Java interface named
     * <code>interfaceName</code>: Java's <code>value instanceof T</code>, for the interface <code>T</code> (not a method of
     * java.util.Objects). A type guard: name the type with <code>implementsInterface&lt;T&gt;(value, name)</code>.
     */
    function implementsInterface<T>(value: unknown, interfaceName: string): value is T;
    /**
     * Returns <code>true</code> when both values are null, or the first is not and <code>value1.equals(value2)</code>: Java's
     * <code>Object.equals</code> dispatch. A number compares as <code>Float.equals</code> does (the bits).
     */
    function equals(value1: unknown, value2: unknown): boolean;
    /**
     * Throws what Java throws when a method is invoked on a null, a NullPointerException (a TypeError) with OpenJDK 21's helpful message
     * <code>Cannot invoke "<i>invocation</i>" because "<i>name</i>" is null</code>, when <code>value</code> is null or undefined
     * (not a method of java.util.Objects).
     */
    function requireTarget(value: unknown, invocation: string, name: string): asserts value is NonNullable<typeof value>;
    /**
     * Returns the name of <code>object.getClass().getName()</code>: the Java name of a class of the core, else its constructor's name,
     * <code>java.lang.Object</code> for an object without a constructor (not a method of java.util.Objects).
     */
    function getClassName(object: unknown): string;
}

/**
 * The java.lang.Boolean bridge of src/core.js added to the browser's Boolean.
 * @private
 */
interface BooleanConstructor {
    /**
     * Returns <code>value</code> as Java unboxes a <code>Boolean</code>: a null one throws OpenJDK 21's NullPointerException,
     * <code>because</code> being what its message names (<code>the return value of "C.m()"</code>).
     */
    unbox(value: boolean | null, because: string): boolean;
}

/**
 * The stroke of lib/stroke.min.js (OpenJDK 8's java.awt.BasicStroke, converted by JSweet), as the core uses it.
 * @private
 */
declare namespace java.awt {
    class BasicStroke {
        /** Creates a solid stroke of the given width, with square caps and mitered joins: Java's <code>BasicStroke(float)</code>. */
        public constructor(width: number);
        /** Returns the outline of <code>shape</code> drawn with this stroke. */
        public createStrokedShape(shape: java.awt.Shape): java.awt.Shape;
    }
}

/**
 * A bridge to the JavaScript implementation of java.util.Arrays (src/core.js).
 * @private
 */
declare namespace Arrays {
    /**
     * Returns <code>true</code> if both arrays are null, or neither is and their elements are equal in order: numbers as
     * <code>Float.equals</code> (NaN equals NaN, 0 and -0 differ), other elements as <code>Objects.equals</code>.
     */
    function equals(a1: ReadonlyArray<unknown> | null, a2: ReadonlyArray<unknown> | null): boolean;
    /** Returns <code>true</code> if both arrays are null, or neither is and they are equal as Arrays.equals says, nested arrays deeply. */
    function deepEquals(a1: ReadonlyArray<unknown> | null, a2: ReadonlyArray<unknown> | null): boolean;
    /** Returns a copy of a two-dimensional array and of each of its rows, the elements as they are (the private <code>deepCopy</code> of Java's classes). */
    function deepCopy<T>(array: ReadonlyArray<ReadonlyArray<T>>): T[][];
}

/**
 * A bridge to the JavaScript implementation of java.util.Collections (src/core.js).
 * @private
 */
declare namespace Collections {
    /** Returns the index of <code>key</code> in <code>list</code> sorted by its elements' compareTo, else -(insertion point) - 1. */
    function binarySearch<T extends { compareTo(other: K): number }, K>(list: Array<T>, key: K): number;
    /**
     * Returns the index of <code>key</code> in <code>list</code> sorted in the order of <code>comparator</code> (asked
     * <code>compare(element, key)</code>), else -(insertion point) - 1: Java's <code>Collections.binarySearch(List, Object,
     * Comparator)</code>. A null comparator searches by the elements' compareTo, as Java's does.
     */
    function binarySearch<T>(list: Array<T>, key: T, comparator: Collections.Comparator<T>): number;
    /** A java.util.Comparator: an object with a <code>compare</code> method, or a function (a converted lambda). */
    type Comparator<T> = { compare(o1: T, o2: T): number } | ((o1: T, o2: T) => number);
}

/**
 * A bridge to the JavaScript implementation of java.text.Collator (src/core.js): the collator of the default locale at the
 * strengths PRIMARY, SECONDARY and TERTIARY, on the browser's Intl.Collator (OpenJDK 21's order for letters, accents and case; not
 * Java's RuleBasedCollator table for every text: docs/FORK.md, "Findings left unfixed").
 * @private
 */
declare namespace Collator {
    /** The strength at which only the letters count (a, A and á are equal): Java's <code>Collator.PRIMARY</code>, 0. */
    const PRIMARY: number;
    /** The strength at which the letters and their accents count: Java's <code>Collator.SECONDARY</code>, 1. */
    const SECONDARY: number;
    /** The strength at which the letters, their accents and their case count: Java's <code>Collator.TERTIARY</code>, 2. */
    const TERTIARY: number;
    /** Java's <code>Collator.IDENTICAL</code>, 3, not bridged: <code>setStrength</code> refuses it (UnsupportedOperationException). */
    const IDENTICAL: number;
    /**
     * Returns a new collator of the default locale at its default strength, TERTIARY (letters, accents and case count): Java's
     * <code>Collator.getInstance()</code>. A null string given to its methods throws Java's NullPointerException (a TypeError).
     */
    function getInstance(): Collator.Instance;
    /**
     * A collator: <code>compare</code> returns -1, 0 or 1 at its strength, <code>equals</code> whether it returns 0;
     * <code>setStrength</code> takes PRIMARY, SECONDARY or TERTIARY (another value throws Java's IllegalArgumentException, Java's
     * IDENTICAL an UnsupportedOperationException: not bridged); <code>getCollationKey</code> the key of a string at that strength,
     * null for a null string.
     */
    interface Instance {
        compare(source: string | null, target: string | null): number;
        equals(source: string | null, target: string | null): boolean;
        getStrength(): number;
        setStrength(newStrength: number): void;
        getCollationKey(source: string): Collator.CollationKey;
        getCollationKey(source: string | null): Collator.CollationKey | null;
    }
    /**
     * A collation key: <code>compareTo</code> returns -1, 0 or 1 as its collator compared the two strings at the strength the key
     * was made at (a null target throws Java's NullPointerException, a TypeError; a target key of another strength is compared at
     * this key's strength, not as Java compares the raw keys: no caller mixes them); <code>toByteArray</code> the bytes of a PRIMARY
     * key, whose criterion part of a name's key is a part of it when the criterion is, case and accents apart, a part of the name
     * (another strength throws UnsupportedOperationException).
     */
    interface CollationKey {
        compareTo(target: Collator.CollationKey | null): number;
        toByteArray(): number[];
    }
}

/**
 * A bridge to the JavaScript implementation of the java.lang.String methods a JavaScript string lacks (src/core.js).
 * @private
 */
declare namespace JavaString {
    /** Returns Java's <code>value.trim()</code>: the characters up to U+0020 removed at both ends, and no other. */
    function trim(value: string): string;
    /** Returns the hash code of <code>value</code>, java.lang.String.hashCode (an int). */
    function hashCode(value: string): number;
    /**
     * Returns <code>value.substring(beginIndex, endIndex)</code> as Java does (to the end when <code>endIndex</code> is omitted): a
     * range outside the string throws Java's StringIndexOutOfBoundsException.
     */
    function substring(value: string, beginIndex: number, endIndex?: number): string;
    /** Returns <code>value.charAt(index)</code> as Java does: an index out of range throws Java's StringIndexOutOfBoundsException. */
    function charAt(value: string, index: number): string;
    /**
     * Returns Java's <code>String.valueOf(data, offset, count)</code> of a char[] (an array of one-character strings): a range
     * outside the array throws Java's StringIndexOutOfBoundsException.
     */
    function valueOf(data: string[], offset: number, count: number): string;
    /**
     * Returns <code>value.split(regex, limit)</code> as Java's <code>String.split</code> does for a regex of one character that is not
     * a metacharacter (the only kind supported): at most <code>limit</code> parts when it is positive, the empty parts at the end
     * left out when it is 0 (the default).
     */
    function split(value: string, regex: string, limit?: number): string[];
}

/**
 * A bridge to the JavaScript implementation of java.lang.Enum (src/core.js), on the TypeScript numeric enums.
 * @private
 */
declare namespace Enum {
    /**
     * Returns the constant of <code>enumType</code> (a numeric enum) named <code>name</code>: Java's
     * <code>Enum.valueOf(Class, String)</code>. Any other name throws Java's IllegalArgumentException ("No enum constant
     * <code>className</code>.<code>name</code>", <code>className</code> the canonical name of the Java enum), a null name Java's
     * NullPointerException (a TypeError).
     */
    function valueOf(enumType: object, className: string, name: string | null): number;
}

/**
 * A bridge to the JavaScript implementation of java.lang.StringBuilder (src/core.js).
 * @private
 */
declare class StringBuilder {
    public constructor();
    /** Appends <code>value</code> ("null" for null) and returns this builder. */
    public append(value: string | null): StringBuilder;
    public toString(): string;
    /** Returns the number of characters (UTF-16 code units) appended to this builder. */
    public length(): number;
    /**
     * Cuts this builder to <code>newLength</code> characters, or pads it with '\u0000'; a negative length throws Java's
     * StringIndexOutOfBoundsException (the IndexOutOfBoundsException bridge).
     */
    public setLength(newLength: number): void;
}

/**
 * A bridge to the JavaScript implementation of java.lang.Integer.parseInt (src/core.js).
 * @private
 */
declare namespace Integer {
    /**
     * Returns the int Java's <code>Integer.parseInt(text, radix)</code> reads (radix 10 when omitted), or throws its
     * NumberFormatException with Java's message.
     */
    function parseInt(text: string, radix?: number): number;
    /** Returns <code>value</code> as Java unboxes an <code>Integer</code>: a null one throws OpenJDK 21's NullPointerException, <code>because</code> being what its message names. */
    function unbox(value: number | null, because: string): number;
}

/**
 * The browser's ES2020 BigInt, which the ES5 library the core is compiled with does not declare: the exact Java longs of
 * <code>Math.roundToLong</code> (src/core.js) and their arithmetic.
 */
declare function BigInt(value: number): bigint;
declare namespace BigInt {
    /** Returns <code>value</code> wrapped to a signed integer of <code>bits</code> bits: Java's long overflow for 64. */
    function asIntN(bits: number, value: bigint): bigint;
}

/**
 * A bridge to the JavaScript implementation of java.lang.Long.parseLong (src/core.js).
 * @private
 */
declare namespace Long {
    /**
     * Returns the long Java's <code>Long.parseLong(text, radix)</code> reads (radix 10 when omitted), the nearest double beyond 2^53,
     * or throws its NumberFormatException with Java's message.
     */
    function parseLong(text: string, radix?: number): number;
    /** Returns <code>(int)Long.parseLong(text, radix)</code>, the low 32 bits of the long, exact, or throws as parseLong. */
    function parseLongToInt(text: string, radix?: number): number;
}

/**
 * A bridge to the JavaScript implementation of java.math.BigDecimal(String) (src/core.js).
 * @private
 */
declare namespace BigDecimal {
    /**
     * Returns the value of <code>new BigDecimal(text)</code> as a Big (which keeps no scale), or throws Java's NumberFormatException
     * with its message.
     */
    function parse(text: string): Big;
}

/**
 * A bridge to the JavaScript implementation of java.lang.Float (src/core.js).
 * @private
 */
declare namespace Float {
    /** Returns the IEEE 754 single-precision bits of <code>value</code> as a signed int, every NaN as 0x7fc00000. */
    function floatToIntBits(value: number): number;
    /** Returns -1, 0 or 1 as the floats compare in Java's <code>Float.compare</code>: -0 before 0, NaN after every other value. */
    function compare(value1: number, value2: number): number;
    /**
     * Returns <code>true</code> when both boxed values are null, or neither is and their bits are the same, as <code>Float.equals</code> and
     * <code>Double.equals</code> say: NaN equals NaN, 0 and -0 differ.
     */
    function equals(value1: number | null, value2: number | null): boolean;
    /**
     * Returns what Java's <code>Float.toString</code> prints for the float nearest <code>value</code> (OpenJDK 19 and later): the
     * shortest decimal that reads back to the float, plain from 10^-3 up to 10^7 (<code>0.001</code>, <code>9999999.0</code>), else in
     * computerized scientific notation (<code>1.0E-5</code>, <code>1.0E7</code>); <code>NaN</code>, <code>Infinity</code>,
     * <code>-0.0</code>.
     */
    function toString(value: number): string;
    /**
     * Returns the float Java's <code>Float.parseFloat</code> reads from <code>text</code> (rounded once to the nearest float), or throws
     * its NumberFormatException with Java's message; a null text throws Java's NullPointerException, a TypeError.
     */
    function parseFloat(text: string): number;
    /**
     * Returns <code>values</code> as the floats Java's <code>float []</code> holds: the array itself when every element already is a
     * float, else a copy of the rounded elements. A null array throws a TypeError.
     */
    function toFloatArray(values: number[]): number[];
    /** As <code>toFloatArray</code>, for Java's <code>float [][]</code> (the rows of a rounded copy are copied too). */
    function toFloatArray2D(values: number[][]): number[][];
    /** Returns a new array of the elements of <code>values</code> rounded to floats: a copy of Java's <code>float []</code>. */
    function copyOf(values: ReadonlyArray<number>): number[];
    /** As <code>copyOf</code>, for Java's <code>float [][]</code> (new rows). */
    function copyOf2D(values: ReadonlyArray<ReadonlyArray<number>>): number[][];
    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code>: a null one throws OpenJDK 21's NullPointerException,
     * <code>because</code> being what its message names (<code>"this.x"</code>, <code>the return value of "C.m()"</code>).
     */
    function unbox(value: number | null, because: string): number;
}

/**
 * A bridge of src/core.js: <code>java.lang.Double.compare</code>, which an arrow comparing doubles by subtraction is not (a difference of
 * zeros, -0 and 0, is 0).
 * @private
 */
declare namespace Double {
    /** Returns -1, 0 or 1 as <code>value1</code> is less than, equal to or greater than <code>value2</code>: -0 is less than 0, NaN greater than every number. */
    function compare(value1: number, value2: number): number;
    /**
     * Returns the double Java's <code>Double.parseDouble</code> reads from <code>text</code> (rounded once to the nearest double, the grammar of
     * <code>Float.parseFloat</code>), or throws its NumberFormatException with Java's message; a null text throws Java's NullPointerException, a TypeError.
     */
    function parseDouble(text: string): number;
}

/**
 * A bridge of src/core.js: <code>java.util.Currency</code>, as far as the default fraction digits of a currency code (OpenJDK 21's table of ISO 4217 codes).
 * @private
 */
declare namespace Currency {
    /**
     * Returns the currency of <code>currencyCode</code>, or throws what Java's <code>getInstance</code> throws: a NullPointerException (as a TypeError) for null,
     * an IllegalArgumentException for a code of another length than 3, one whose first two characters are not upper case letters, or one the table does not hold.
     */
    function getInstance(currencyCode: string | null): { getDefaultFractionDigits(): number };
}

/**
 * A bridge of src/core.js: the paths Java builds by appending a Rectangle2D.Float or an Ellipse2D.Float through its path iterator,
 * transformed or not (null), to a GeneralPath, each point a float as java.awt.geom's iterators and Path2D.Float give it, the
 * Rectangle2D.Float Java builds from two corners, and a float path turned as Path2D.Float.createTransformedShape turns it.
 * @private
 */
declare namespace Path2DFloat {
    /**
     * Returns the x, y pairs of the float array <code>coordinates</code> turned in place by <code>transform</code> (left as they are when it is
     * null), each rounded to a float, as <code>AffineTransform.transform(float[], int, float[], int, int)</code> stores them; the array is returned.
     */
    function transformed(coordinates: number[], transform: java.awt.geom.AffineTransform | null): number[];
    /** Returns the path of <code>new Rectangle2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>. */
    function rectangle(x: number, y: number, width: number, height: number, transform: java.awt.geom.AffineTransform | null): java.awt.geom.GeneralPath;
    /** Returns the path of <code>new Ellipse2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>. */
    function ellipse(x: number, y: number, width: number, height: number, transform: java.awt.geom.AffineTransform | null): java.awt.geom.GeneralPath;
    /**
     * Returns the rectangle of <code>new Rectangle2D.Float(x0, y0, 0, 0)</code> after <code>add(x1, y1)</code>: its corner, width and
     * height floats, as Java stores them.
     */
    function spanningRectangle(x0: number, y0: number, x1: number, y1: number): java.awt.geom.Rectangle2D.Float;
    /**
     * Returns <code>path.createTransformedShape(transform)</code> as Java's Path2D.Float gives it (each turned point a float, the
     * segments and the winding rule kept); <code>path</code> is unchanged.
     */
    function createTransformedShape(path: java.awt.geom.GeneralPath, transform: java.awt.geom.AffineTransform | null): java.awt.geom.GeneralPath;
}

/**
 * The java.lang.Math methods the bridges of src/core.js add to the browser's Math, and the ES2015 Math methods the browser has
 * that the ES5 library the core is compiled with lacks (fround).
 * @private
 */
interface Math {
    /**
     * Returns the int closest to the float <code>value</code>, ties rounded up: Java's <code>Math.round(float)</code>, which gives 0 for
     * NaN and saturates at <code>Integer.MAX_VALUE</code> and <code>Integer.MIN_VALUE</code>.
     */
    roundToInt(value: number): number;
    /**
     * Returns the long closest to the double <code>value</code>, ties rounded up: Java's <code>Math.round(double)</code>, which gives 0 for
     * NaN and saturates at <code>Long.MAX_VALUE</code> and <code>Long.MIN_VALUE</code>; a BigInt, exact, for Java's long arithmetic.
     */
    roundToLong(value: number): bigint;
    /**
     * Returns Java's <code>(int)Math.round(value)</code> for a double: the low 32 bits of <code>roundToLong(value)</code>, so a value of
     * 2^63 or more gives -1 and one of -2^63 or less gives 0.
     */
    roundToLongAsInt(value: number): number;
    /** Returns 1 for a positive value, -1 for a negative one, and the value itself for 0, -0 and NaN: Java's <code>Math.signum</code>. */
    signum(value: number): number;
    /** Returns <code>angdeg</code> in degrees in radians: Java's <code>Math.toRadians</code> (one multiplication by PI / 180). */
    toRadians(angdeg: number): number;
    /** Returns <code>angrad</code> in radians in degrees: Java's <code>Math.toDegrees</code> (one multiplication by 180 / PI). */
    toDegrees(angrad: number): number;
    /**
     * Returns the float nearest to <code>x</code>, as Java's <code>(float)</code> cast: the browser's own ES2015
     * <code>Math.fround</code>, which the ES5 library the core is compiled with does not declare (no bridge in src/core.js).
     */
    fround(x: number): number;
}

/**
 * The ES2015 Object methods the browser has that the ES5 library the core is compiled with lacks.
 * @private
 */
interface ObjectConstructor {
    /**
     * Returns <code>true</code> if both values are the same value: on two numbers, Java's <code>Float.equals</code> and
     * <code>Double.equals</code> (NaN equals NaN, 0 and -0 differ). The browser's own ES2015 <code>Object.is</code> (no bridge in
     * src/core.js).
     */
    is(value1: unknown, value2: unknown): boolean;
    /**
     * Copies the own enumerable properties of <code>source</code> to <code>target</code>, in their order, and returns
     * <code>target</code>: the browser's own ES2015 <code>Object.assign</code> (no bridge in src/core.js). Java's
     * <code>Object.clone</code> copies the fields of an object into a new one of its class this way (ruling P4-D).
     */
    assign<T extends object, U>(target: T, source: U): T & U;
}

/**
 * The ES2015 Map the browser has, which the ES5 library the core is compiled with lacks: the members the core uses (no bridge in
 * src/core.js). Keys compare as <code>Object.is</code> does, except that 0 and -0 are one key; any string is a key of its own,
 * the names of Object.prototype's members included.
 * @private
 */
interface Map<K, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): this;
    has(key: K): boolean;
    delete(key: K): boolean;
    /** Removes every entry. */
    clear(): void;
    /** Calls <code>callback</code> with each value and key, in the order the keys were first set. */
    forEach(callback: (value: V, key: K, map: Map<K, V>) => void): void;
    readonly size: number;
}

/** The constructor of the ES2015 Map. @private */
interface MapConstructor {
    new <K, V>(): Map<K, V>;
}

declare var Map: MapConstructor;

/** The ES2015 WeakMap, as far as the core uses it: a side table of an object that is not a field of it (neither recorded nor copied). @private */
interface WeakMap<K extends object, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): this;
    has(key: K): boolean;
}

/** The constructor of the ES2015 WeakMap. @private */
interface WeakMapConstructor {
    new <K extends object, V>(): WeakMap<K, V>;
}

declare var WeakMap: WeakMapConstructor;

/**
 * A bridge to the JavaScript implementation of java.util.TimeZone and of the wall time computation of a lenient
 * java.util.GregorianCalendar (src/core.js), on the browser's zone data (Intl.DateTimeFormat), never the browser's own zone.
 * @private
 */
declare class TimeZone {
    /**
     * Returns the zone of <code>id</code> as Java's <code>TimeZone.getTimeZone(String)</code>: an id OpenJDK 21 knows, in its spelling
     * and case, kept as given, a custom <code>GMT±h[h][[:]mm[:ss]]</code> id as a fixed offset named as Java prints it ("GMT+02:00"),
     * anything else "GMT"; a null id throws Java's NullPointerException (a TypeError).
     */
    public static getTimeZone(id: string): TimeZone;
    private constructor();
    /** Returns the id of this zone, java.util.TimeZone.getID. */
    public getID(): string;
    /** Returns the offset in milliseconds of this zone from UTC at <code>date</code>, java.util.TimeZone.getOffset(long). */
    public getOffset(date: number): number;
    /**
     * Returns the milliseconds since the Epoch of a wall time of this zone (<code>month</code> 0-11), as a lenient
     * GregorianCalendar of this zone computes it from these fields: out-of-range fields carried, a time in a daylight saving gap
     * moved forward by the gap, a time in an overlap the later instant.
     */
    public computeTime(year: number, month: number, dayOfMonth: number, hourOfDay: number, minute: number, second: number,
                       millisecond: number): number;
}

/**
 * A bridge to the JavaScript implementation of EventObject.
 * @author Renaud Pawlak
 * @param {Object} source
 * @class
 * @private
 */
declare class EventObject {
    public constructor(source: any);

    public getSource(): any;
}

interface PropertyChangeListener {
    propertyChange(event: PropertyChangeEvent);
}

/**
 * A bridge to the JavaScript implementation of java.beans.PropertyChangeListenerProxy (src/core.js): a listener added for a property
 * name, as <code>PropertyChangeSupport.getPropertyChangeListeners()</code> lists it.
 * @private
 */
declare class PropertyChangeListenerProxy implements PropertyChangeListener {
    public constructor(propertyName: string, listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void));

    public getPropertyName(): string;

    public getListener(): PropertyChangeListener | ((event: PropertyChangeEvent) => void);

    public propertyChange(event: PropertyChangeEvent): void;
}

/**
 * A bridge to the JavaScript implementation of PropertyChangeSupport.
 * @author Renaud Pawlak
 * @param {Object} source
 * @class
 * @private
 */
declare class PropertyChangeSupport {
    public constructor(source: any);

    public addPropertyChangeListener(listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null);

    public addPropertyChangeListener(propertyName: string | null, listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null);

    public removePropertyChangeListener(listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null);

    public removePropertyChangeListener(propertyName: string | null, listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null);

    /** Returns the listeners added for <code>propertyName</code>, in the order added (none for null). */
    public getPropertyChangeListeners(propertyName: string | null): Array<PropertyChangeListener | ((event: PropertyChangeEvent) => void)>;

    /**
     * Returns the listeners added for every property, then a {@link PropertyChangeListenerProxy} of each listener added for a name,
     * in Java's order.
     */
    public getPropertyChangeListeners(): Array<PropertyChangeListener | ((event: PropertyChangeEvent) => void)>;

    public firePropertyChange(propertyName: string | null, oldValue: any, newValue: any);
}

/**
 * A bridge to the JavaScript implementation of StringWriter.
 * @class
 * @private
 */
declare class StringWriter {
    public write(string: string);
}

/**
 * A bridge to the JavaScript implementation of UUID.
 * @class
 * @private
 */
declare class UUID {
    public static randomUUID(): string;
}

declare class CoreTools {
    public static format(formatString: string, ...args: any[]): string;
}

/**
 * A bridge to the JavaScript implementation of PropertyChangeEvent.
 * @author Renaud Pawlak
 * @param {Object} source
 * @param {string} propertyName
 * @param {Object} oldValue
 * @param {Object} newValue
 * @class
 * @extends EventObject
 * @private
 */
declare class PropertyChangeEvent extends EventObject {
    public constructor(source: any, propertyName: string, oldValue: any, newValue: any);

    public getNewValue(): any;

    public getOldValue(): any;

    public getPropertyName(): string;
}

declare class DefaultHandler {}

interface Attributes {
    getIndex(qName: string): number;

    getIndex(uri: string, localName: string): number;

    getLength(): number;

    getLocalName(index: number): string;

    getQName(index: number): string;

    getType(index: number): string;

    getType(qName: string): string;

    getType(uri: string, localName: string): string;

    getURI(index: number): string;

    getValue(index: number): string;

    getValue(qName: string): string;

    getValue(uri: string, localName: string): string;
}

declare class SAXException extends Error {
    public constructor(message: string);

    public constructor(message: string, cause: Error);
}

/**
 * Data of a vector storing 2 values.
 * @class
 * @private
 */
declare class vec2 {
    static create(): vec2;
}

/**
 * Data of a vector storing 3 values.
 * @class
 * @private
 */
declare class vec3 {
    static create(): vec3;
}

/**
 * Data of a vector storing 4 values.
 * @class
 * @private
 */
declare class vec4 {
    static create(): vec4;
}

/**
 * Data of a matrix storing 4x4 values.
 * @class
 * @private
 */
declare class mat4 {
    static create(): vec4;
}

/**
 * Creates an abstract 3D node.
 * @author Emmanuel Puybaret
 * @class
 * @private
 */
declare abstract class Node3D {
    public setCapability(capability: number);

    public getCapability(capability: number): boolean;

    public getParent(): Group3D;

    public getUserData(): any;

    public setUserData(userData: any);

    public getName(): string;

    public setName(name: string);

    public clone(): Node3D;
}

/**
 * Creates an appearance to store material attributes, transparency and texture.
 * @author Emmanuel Puybaret
 * @param {string} name
 * @class
 * @private
 */
declare class Appearance3D {
    public static CULL_NONE: number;

    public static CULL_BACK: number;

    public static CULL_FRONT: number;

    public constructor(name: string);

    public setName(name: string);

    public getName(): string;

    public setAmbientColor(ambientColor: vec3);

    public getAmbientColor(): vec3;

    public setEmissiveColor(emissiveColor: vec3);

    public getEmissiveColor(): vec3;

    public setDiffuseColor(diffuseColor: vec3);

    public getDiffuseColor(): vec3;

    public setSpecularColor(specularColor: vec3);

    public getSpecularColor(): vec3;

    public setShininess(shininess: number);

    public getShininess(): number;

    public setTransparency(transparency: number);

    public getTransparency(): number;

    public setIllumination(illumination: number);

    public getIllumination(): number;

    public setTextureImage(textureImage: any);

    public getTextureImage(): any;

    public setTextureCoordinatesGeneration(textureCoordinatesGeneration: any);

    public getTextureCoordinatesGeneration(): any;

    public setTextureTransform(textureTransform: mat4);

    public getTextureTransform(): mat4;

    public setVisible(visible: boolean);

    public isVisible(): boolean;

    public setCullFace(cullFace: number);

    public getCullFace(): number;

    public setBackFaceNormalFlip(backFaceNormalFlip: boolean);

    public getBackFaceNormalFlip(): boolean;

    public isBackFaceNormalFlip(): boolean;

    public clone(): Appearance3D;
}

/**
 * Creates an indexed 3D geometry array.
 * @author Emmanuel Puybaret
 * @param {def.sweethome3d.vec3[]} vertices
 * @param {int[]} vertexIndices
 * @param {def.sweethome3d.vec2[]} textureCoordinates
 * @param {int[]} textureCoordinateIndices
 * @class
 * @private
 */
declare abstract class IndexedGeometryArray3D {
    public constructor(vertices: vec3[], vertexIndices: number[], textureCoordinates: vec2[], textureCoordinateIndices: number[]);
}

/**
 * Creates a 3D bounding box.
 * @author Emmanuel Puybaret
 * @param {vec3} lower
 * @param {vec3} upper
 * @class
 * @private
 */
declare class BoundingBox3D {
    public constructor(lower: vec3, upper: vec3);

    public getLower(p: vec3);

    public getUpper(p: vec3);

    public combine(bounds: BoundingBox3D);

    public transform(transform: mat4);

    public clone(): BoundingBox3D;
}

/**
 * Creates data used to build the geometry of a shape.
 * @author Emmanuel Puybaret
 * @param {number} type
 * @class
 * @private
 */
declare class GeometryInfo3D {
    public static TRIANGLE_ARRAY: number;

    public static TRIANGLE_STRIP_ARRAY: number;

    public static TRIANGLE_FAN_ARRAY: number;

    public static QUAD_ARRAY: number;

    public static POLYGON_ARRAY: number;

    public constructor(type: number);

    public setCoordinates(vertices: vec3[]);

    public setCoordinateIndices(coordinatesIndices: number[]);

    public setNormals(normals: vec3[]);

    public setNormalIndices(normalIndices: number[]);

    public setTextureCoordinates(textureCoordinates: vec2[]);

    public setTextureCoordinateIndices(textureCoordinateIndices: number[]);

    public setStripCounts(stripCounts: number[]);

    public setContourCounts(contourCounts: number[]);

    public setCreaseAngle(creaseAngle: number);

    public setGeneratedNormals(generatedNormals: boolean);

    public getGeometryArray(): IndexedTriangleArray3D;
}

/**
 * Creates an IncorrectFormat3DException instance.
 * @param {string} message
 * @class
 * @extends Error
 * @ignore
 * @private
 */
declare class IncorrectFormat3DException extends Error {
    public constructor(message: string);
}

/**
 * Creates a 3D shape.
 * @author Emmanuel Puybaret
 * @param {IndexedGeometryArray3D} geometry
 * @param {Appearance3D} appearance
 * @class
 * @extends Node3D
 * @private
 */
declare class Shape3D extends Node3D {
    public constructor(geometry: IndexedGeometryArray3D, appearance: Appearance3D);

    public addGeometry(geometry3D: IndexedGeometryArray3D);

    public getBounds(): BoundingBox3D;

    public getGeometries(): IndexedGeometryArray3D[];

    public getAppearance(): Appearance3D;

    public setAppearance(appearance: Appearance3D);

    public setPickable(pickable: boolean);

    public isPickable(): boolean;
}

/**
 * Creates a 3D background.
 * @author Emmanuel Puybaret
 * @param {Node3D} group
 * @class
 * @extends Node3D
 * @private
 */
declare class Background3D extends Node3D {
    public constructor(group: Node3D);

    public getGeometry(): Node3D;
}

/**
 * Creates a 3D light.
 * @author Emmanuel Puybaret
 * @param {vec3} color
 * @class
 * @extends Node3D
 * @private
 */
declare class Light3D extends Node3D {
    public constructor(color: vec3);

    public getColor(): vec3;

    public setColor(color: vec3);
}

/**
 * Creates a group, parent of 3D shapes and other groups.
 * @author Emmanuel Puybaret
 * @class
 * @extends Node3D
 * @private
 */
declare class Group3D extends Node3D {
    public static ALLOW_CHILDREN_EXTEND: number;

    public constructor();

    public addChild(child: Node3D);

    public insertChild(child: Node3D, index: number);

    public getChild(index: number): Node3D;

    public getChildren(): Node3D[];

    public removeChild(index: number);

    public removeAllChildren();
}

/**
 * Creates a link that allows to use more than once a shared group in the graph.
 * @author Emmanuel Puybaret
 * @param {SharedGroup3D} sharedGroup
 * @class
 * @extends Node3D
 * @private
 */
declare class Link3D extends Node3D {
    public constructor(sharedGroup: SharedGroup3D);

    public getSharedGroup(): SharedGroup3D;

    public setSharedGroup(sharedGroup: SharedGroup3D);
}

/**
 * Creates the 3D geometry of an indexed line array.
 * @author Emmanuel Puybaret
 * @param {def.sweethome3d.vec3[]} vertices
 * @param {int[]} vertexIndices
 * @param {def.sweethome3d.vec2[]} textureCoordinates
 * @param {int[]} textureCoordinateIndices
 * @class
 * @extends IndexedGeometryArray3D
 * @private
 */
declare abstract class IndexedLineArray3D extends IndexedGeometryArray3D {
    public constructor(vertices: vec3[], vertexIndices: number[], textureCoordinates: vec2[], textureCoordinateIndices: number[]);
}

/**
 * Creates the 3D geometry of an indexed triangle array.
 * @author Emmanuel Puybaret
 * @param {def.sweethome3d.vec3[]} vertices
 * @param {int[]} vertexIndices
 * @param {def.sweethome3d.vec2[]} textureCoordinates
 * @param {int[]} textureCoordinateIndices
 * @param {def.sweethome3d.vec3[]} normals
 * @param {int[]} normalIndices
 * @class
 * @extends IndexedGeometryArray3D
 * @private
 */
declare abstract class IndexedTriangleArray3D extends IndexedGeometryArray3D {
    public constructor(vertices: vec3[], vertexIndices: number[], textureCoordinates: vec2[], textureCoordinateIndices: number[], normals: vec3[], normalIndices: number[]);
}

/**
 * Creates a 3D box shape.
 * @author Emmanuel Puybaret
 * @param {number} xdim
 * @param {number} ydim
 * @param {number} zdim
 * @param {Appearance3D} appearance
 * @class
 * @extends Shape3D
 * @private
 */
declare class Box3D extends Shape3D {
    public constructor(xdim: number, ydim: number, zdim: number, appearance: Appearance3D);
}

/**
 * Creates an ambient light.
 * @author Emmanuel Puybaret
 * @param {vec3} color
 * @class
 * @extends Light3D
 * @private
 */
declare class AmbientLight3D extends Light3D {
    public constructor(color: vec3);
}

/**
 * Creates a directional light.
 * @author Emmanuel Puybaret
 * @param {vec3} color
 * @param {vec3} direction
 * @class
 * @extends Light3D
 * @private
 */
declare class DirectionalLight3D extends Light3D {
    public constructor(color: vec3, direction: vec3);

    public getDirection(): vec3;
}

/**
 * Creates a branch group with a children list that may change once a 3D scene is already live.
 * @author Emmanuel Puybaret
 * @class
 * @extends Group3D
 * @private
 */
declare class BranchGroup3D extends Group3D {
    public constructor();

    public detach();
}

/**
 * Creates a shared group that may have multiple links parents.
 * @author Emmanuel Puybaret
 * @class
 * @extends Group3D
 * @private
 */
declare class SharedGroup3D extends Group3D {
    public constructor();
}

/**
 * Creates a transform group.
 * @param {mat4} transform
 * @constructor
 * @extends Group3D
 * @author Emmanuel Puybaret
 * @param {mat4} transform
 * @class
 * @extends Group3D
 * @private
 */
declare class TransformGroup3D extends Group3D {
    public static ALLOW_TRANSFORM_WRITE: number;

    public constructor(transform: mat4);

    public getTransform(transform: mat4);

    public setTransform(transform: mat4);
}

declare class UserPreferences {
    FURNITURE_LIBRARY_TYPE: string;

    /** Returns the patterns catalog available to fill plan areas (UserPreferences.js), null when none was set. */
    getPatternsCatalog(): PatternsCatalog | null;

    /**
     * Returns the textures catalog (<code>UserPreferences.getTexturesCatalog</code>, UserPreferences.js), which the preferences of the
     * application always set (Java's <code>UserPreferences</code> subclasses do so in their constructors).
     */
    getTexturesCatalog(): TexturesCatalog;

    /**
     * Returns the furniture catalog (<code>UserPreferences.getFurnitureCatalog</code>, UserPreferences.js), which the preferences of the
     * application always set (Java's <code>UserPreferences</code> subclasses do so in their constructors).
     */
    getFurnitureCatalog(): FurnitureCatalog;

    /**
     * Returns the renderer used to create photos, <code>null</code> when none was chosen (<code>UserPreferences.getPhotoRenderer</code>).
     * The hand-written <code>UserPreferences.js</code> does not implement it yet: the photo and video controllers call it
     * (<code>docs/REFACTOR.md</code>, "Next: carried from the viewcontroller wave", item 26).
     */
    getPhotoRenderer(): string | null;

    /** Sets the renderer used to create photos (<code>UserPreferences.setPhotoRenderer</code>; see {@link #getPhotoRenderer()}). */
    setPhotoRenderer(photoRenderer: string | null): void;

    TEXTURES_LIBRARY_TYPE: string;

    LANGUAGE_LIBRARY_TYPE: string;

    /**
     * Adds the <code>listener</code> in parameter to these preferences.
     * <br>Caution: a user preferences instance generally exists during all the application ;
     * therefore you should take care of not bounding permanently listeners to this
     * object (for example, do not create anonymous listeners on user preferences
     * in classes depending on an edited home).
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;
    public addPropertyChangeListener(property: string, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;

    /**
     * Removes the <code>listener</code> in parameter from these preferences.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: string, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;
    /** Writes the preferences (UserPreferences.js; throws a <code>RecorderException</code> when it cannot). */
    public write(): void;
    /** The library methods of Java's abstract UserPreferences (RecordedUserPreferences implements them in UserPreferences.js). */
    public languageLibraryExists(languageLibraryLocation: string | null): boolean;
    public addLanguageLibrary(languageLibraryLocation: string | null): void;
    public furnitureLibraryExists(furnitureLibraryLocation: string | null): boolean;
    public addFurnitureLibrary(furnitureLibraryLocation: string | null): void;
    public texturesLibraryExists(texturesLibraryLocation: string | null): boolean;
    public addTexturesLibrary(texturesLibraryLocation: string | null): void;

    /**
     * Returns the length unit currently in use.
     * @return {LengthUnit}
     */
    public getLengthUnit(): LengthUnit;

    /**
     * Changes the unit currently in use, and notifies listeners of this change.
     * @param {LengthUnit} unit one of the values of Unit.
     */
    public setUnit(unit: LengthUnit | null);

    /**
     * Returns the preferred language to display information, noted with an ISO 639 code
     * that may be followed by an underscore and an ISO 3166 code.
     * @return {string}
     */
    public getLanguage(): string;

    /**
     * If {@linkplain #isLanguageEditable() language can be changed}, sets the preferred language to display information,
     * changes current default locale accordingly and notifies listeners of this change.
     * @param {string} language an ISO 639 code that may be followed by an underscore and an ISO 3166 code
     * (for example fr, de, it, en_US, zh_CN). A null language throws a TypeError (Java's NullPointerException) inside.
     */
    public setLanguage(language: string | null);

    /**
     * Returns <code>true</code> if the language in preferences can be set.
     * @return {boolean} <code>true</code> except if <code>user.language</code> System property isn't writable.
     */
    public isLanguageEditable(): boolean;

    /**
     * Returns the array of default available languages in Sweet Home 3D.
     * @return {java.lang.String[]}
     */
    public getDefaultSupportedLanguages(): string[];

    /**
     * Returns the array of available languages in Sweet Home 3D including languages in libraries.
     * @return {java.lang.String[]}
     */
    public getSupportedLanguages(): string[];

    /**
     * Returns the string matching <code>resourceKey</code> in current language
     * for the given resource family.
     * <code>resourceFamily</code> should match the absolute path of a .properties resource family,
     * shouldn't start by a slash and may contain dots '.' or slash '/' as folder separators.
     * If <code>resourceParameters</code> isn't empty the string is considered
     * as a format string, and the returned string will be formatted with these parameters.
     * This implementation searches the key in a properties file named as
     * <code>resourceFamily</code>.
     * @throws IllegalArgumentException if no string for the given key can be found
     * @param {string} resourceFamily
     * @param {string} resourceKey
     * @param {java.lang.Object[]} resourceParameters
     * @return {string}
     */
    public getLocalizedString(resourceFamily: string | ClassOf<Controller>, resourceKey: string, ...resourceParameters: any[]): string;

    /**
     * Returns the currency in use, noted with ISO 4217 code, or <code>null</code>
     * if prices aren't used in application.
     * @return {string}
     */
    public getCurrency(): string | null;

    /**
     * Sets the currency in use.
     * @param {string} currency
     */
    public setCurrency(currency: string | null);

    /**
     * Returns <code>true</code> if Value Added Tax should be taken in account in prices.
     * @return {boolean}
     */
    public isValueAddedTaxEnabled(): boolean;

    /**
     * Sets whether Value Added Tax should be taken in account in prices.
     * @param {boolean} valueAddedTaxEnabled if <code>true</code> VAT will be added to prices.
     */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean);

    /**
     * Returns the Value Added Tax percentage applied to prices by default, or <code>null</code>
     * if VAT isn't taken into account in the application.
     * @return {Big}
     */
    public getDefaultValueAddedTaxPercentage(): Big;

    /**
     * Sets the Value Added Tax percentage applied to prices by default.
     * @param {Big} valueAddedTaxPercentage the default VAT percentage
     */
    public setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage: Big);

    /**
     * Returns <code>true</code> if the furniture catalog should be viewed in a tree.
     * @return {boolean}
     */
    public isFurnitureCatalogViewedInTree(): boolean;

    /**
     * Sets whether the furniture catalog should be viewed in a tree or a different way.
     * @param {boolean} furnitureCatalogViewedInTree
     */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean);

    /**
     * Returns <code>true</code> if the navigation panel should be displayed.
     * @return {boolean}
     */
    public isNavigationPanelVisible(): boolean;

    /**
     * Sets whether the navigation panel should be displayed or not.
     * @param {boolean} navigationPanelVisible
     */
    public setNavigationPanelVisible(navigationPanelVisible: boolean);

    /**
     * Returns whether interactive editing in 3D view is enabled or not.
     * @return {boolean}
     */
    public isEditingIn3DViewEnabled(): boolean;

    /**
     * Sets whether interactive editing in 3D view is enabled or not.
     * @param {boolean} editingIn3DViewEnabled
     */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean);

    /**
     * Sets whether aerial view should be centered on selection or not.
     * @param {boolean} aerialViewCenteredOnSelectionEnabled
     */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean);

    /**
     * Returns whether aerial view should be centered on selection or not.
     * @return {boolean}
     */
    public isAerialViewCenteredOnSelectionEnabled(): boolean;

    /**
     * Sets whether the observer camera should be selected at each change.
     * @param {boolean} observerCameraSelectedAtChange
     */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean);

    /**
     * Returns whether the observer camera should be selected at each change.
     * @return {boolean}
     */
    public isObserverCameraSelectedAtChange(): boolean;

    /**
     * Returns <code>true</code> if magnetism is enabled.
     * @return {boolean} <code>true</code> by default.
     */
    public isMagnetismEnabled(): boolean;

    /**
     * Sets whether magnetism is enabled or not, and notifies
     * listeners of this change.
     * @param {boolean} magnetismEnabled <code>true</code> if magnetism is enabled,
     * <code>false</code> otherwise.
     */
    public setMagnetismEnabled(magnetismEnabled: boolean);

    /**
     * Returns <code>true</code> if rulers are visible.
     * @return {boolean} <code>true</code> by default.
     */
    public isRulersVisible(): boolean;

    /**
     * Sets whether rulers are visible or not, and notifies
     * listeners of this change.
     * @param {boolean} rulersVisible <code>true</code> if rulers are visible,
     * <code>false</code> otherwise.
     */
    public setRulersVisible(rulersVisible: boolean);

    /**
     * Returns <code>true</code> if plan grid visible.
     * @return {boolean} <code>true</code> by default.
     */
    public isGridVisible(): boolean;

    /**
     * Sets whether plan grid is visible or not, and notifies
     * listeners of this change.
     * @param {boolean} gridVisible <code>true</code> if grid is visible,
     * <code>false</code> otherwise.
     */
    public setGridVisible(gridVisible: boolean);

    /**
     * Returns <code>true</code> is {@link HomeEnvironment#getDrawingMode() drawing mode}
     * should be taken into account.
     * @return {boolean}
     */
    public isDrawingModeEnabled(): boolean;

    /**
     * Returns the name of the font that should be used by default or <code>null</code>
     * if the default font should be the default one in the application.
     * @return {string}
     */
    public getDefaultFontName(): string | null;

    /**
     * Sets the name of the font that should be used by default.
     * @param {string} defaultFontName
     */
    public setDefaultFontName(defaultFontName: string | null);

    /**
     * Returns <code>true</code> if furniture should be viewed from its top in plan.
     * @return {boolean}
     */
    public isFurnitureViewedFromTop(): boolean;

    /**
     * Sets how furniture icon should be displayed in plan, and notifies
     * listeners of this change.
     * @param {boolean} furnitureViewedFromTop if <code>true</code> the furniture
     * should be viewed from its top.
     */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean);

    /**
     * Returns the size used to generate icons of furniture viewed from top.
     * @return {number}
     */
    public getFurnitureModelIconSize(): number;

    /**
     * Sets the name of the font that should be used by default.
     * @param {number} furnitureModelIconSize
     */
    public setFurnitureModelIconSize(furnitureModelIconSize: number);

    /**
     * Returns <code>true</code> if room floors should be rendered with color or texture
     * in plan.
     * @return {boolean} <code>false</code> by default.
     */
    public isRoomFloorColoredOrTextured(): boolean;

    /**
     * Sets whether room floors should be rendered with color or texture,
     * and notifies listeners of this change.
     * @param {boolean} roomFloorColoredOrTextured <code>true</code> if floor color
     * or texture is used, <code>false</code> otherwise.
     */
    public setFloorColoredOrTextured(roomFloorColoredOrTextured: boolean);

    /**
     * Returns the wall pattern in plan used by default.
     * @return {TextureImage}
     */
    public getWallPattern(): TextureImage | null;

    /**
     * Sets how walls should be displayed in plan by default, and notifies
     * listeners of this change.
     * @param {TextureImage} wallPattern
     */
    public setWallPattern(wallPattern: TextureImage | null);

    /**
     * Returns the pattern used for new walls in plan or <code>null</code> if it's not set.
     * @return {TextureImage}
     */
    public getNewWallPattern(): TextureImage | null;

    /** Returns the default color of new rooms in home (UserPreferences.js), null when none was set. */
    public getNewRoomFloorColor(): number | null;

    /**
     * Sets how new walls should be displayed in plan, and notifies
     * listeners of this change.
     * @param {TextureImage} newWallPattern
     */
    public setNewWallPattern(newWallPattern: TextureImage | null);

    /**
     * Returns default thickness of new walls in home.
     * @return {number}
     */
    public getNewWallThickness(): number;

    /**
     * Sets default thickness of new walls in home, and notifies
     * listeners of this change.
     * @param {number} newWallThickness
     */
    public setNewWallThickness(newWallThickness: number);

    /**
     * Returns default wall height of new home walls.
     * @return {number}
     */
    public getNewWallHeight(): number;

    /**
     * Sets default wall height of new walls, and notifies
     * listeners of this change.
     * @param {number} newWallHeight
     */
    public setNewWallHeight(newWallHeight: number);

    /**
     * Returns default baseboard thickness of new walls in home.
     * @return {number}
     */
    public getNewWallBaseboardThickness(): number;

    /**
     * Sets default baseboard thickness of new walls in home, and notifies
     * listeners of this change.
     * @param {number} newWallBaseboardThickness
     */
    public setNewWallBaseboardThickness(newWallBaseboardThickness: number);

    /**
     * Returns default baseboard height of new home walls.
     * @return {number}
     */
    public getNewWallBaseboardHeight(): number;

    /**
     * Sets default baseboard height of new walls, and notifies
     * listeners of this change.
     * @param {number} newWallBaseboardHeight
     */
    public setNewWallBaseboardHeight(newWallBaseboardHeight: number);

    /**
     * Returns default thickness of the floor of new levels in home.
     * @return {number}
     */
    public getNewFloorThickness(): number;

    /**
     * Sets default thickness of the floor of new levels in home, and notifies
     * listeners of this change.
     * @param {number} newFloorThickness
     */
    public setNewFloorThickness(newFloorThickness: number);

    /**
     * Returns <code>true</code> if updates should be checked.
     * @return {boolean}
     */
    public isCheckUpdatesEnabled(): boolean;

    /**
     * Sets whether updates should be checked or not.
     * @param {boolean} updatesChecked
     */
    public setCheckUpdatesEnabled(updatesChecked: boolean);

    /**
     * Returns the minimum date of updates that may interest user.
     * @return {number} the date expressed in millis second since the epoch or <code>null</code> if not defined.
     */
    public getUpdatesMinimumDate(): number;

    /**
     * Sets the minimum date of updates that may interest user, and notifies
     * listeners of this change.
     * @param {number} updatesMinimumDate
     */
    public setUpdatesMinimumDate(updatesMinimumDate: number);

    /**
     * Returns the delay between two automatic save operations of homes for recovery purpose.
     * @return {number} a delay in milliseconds or 0 to disable auto save.
     */
    public getAutoSaveDelayForRecovery(): number;

    /**
     * Sets the delay between two automatic save operations of homes for recovery purpose.
     * @param {number} autoSaveDelayForRecovery
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number);

    /**
     * Returns a list of the recent homes.
     * @return {string[]}
     */
    public getRecentHomes(): Array<string>;

    /**
     * Sets the recent homes list and notifies listeners of this change.
     * @param {string[]} recentHomes
     */
    public setRecentHomes(recentHomes: Array<string>);

    /**
     * Returns the maximum count of homes that should be proposed to the user.
     * @return {number}
     */
    public getRecentHomesMaxCount(): number;

    /**
     * Returns the maximum count of stored cameras in homes that should be proposed to the user.
     * @return {number}
     */
    public getStoredCamerasMaxCount(): number;

    /**
     * Sets which action tip should be ignored.
     * <br>This method should be overridden to store the ignore information.
     * By default it just notifies listeners of this change.
     * @param {string} actionKey
     */
    public setActionTipIgnored(actionKey: string);

    /**
     * Returns whether an action tip should be ignored or not.
     * <br>This method should be overridden to return the display information
     * stored in {@link #setActionTipIgnored(String) setActionTipIgnored}.
     * By default it returns <code>true</code>.
     * @param {string} actionKey
     * @return {boolean}
     */
    public isActionTipIgnored(actionKey: string): boolean;

    /**
     * Resets the ignore flag of action tips.
     * <br>This method should be overridden to clear all the display flags.
     * By default it just notifies listeners of this change.
     */
    public resetIgnoredActionTips();

    /**
     * Returns the default text style of a class of selectable item (the hand-written UserPreferences.js answers a <code>TextStyle</code> and
     * reads the name of the class it is given: <code>Room</code> has its own, every other class the same one).
     * @param {Function} selectableClass
     * @return {TextStyle}
     */
    public getDefaultTextStyle(selectableClass: ClassOf<Selectable>): TextStyle;

    /**
     * Returns the strings that may be used for the auto completion of the given <code>property</code>.
     * @param {string} property
     * @return {string[]}
     */
    public getAutoCompletionStrings(property: string): Array<string>;

    /**
     * Adds the given string to the list of the strings used in auto completion of a <code>property</code>
     * and notifies listeners of this change.
     * @param {string} property
     * @param {string} autoCompletionString
     */
    public addAutoCompletionString(property: string, autoCompletionString: string);

    /**
     * Sets the auto completion strings list of the given <code>property</code> and notifies listeners of this change.
     * @param {string} property
     * @param {string[]} autoCompletionStrings
     */
    public setAutoCompletionStrings(property: string, autoCompletionStrings: Array<string>);

    /**
     * Returns the list of properties with auto completion strings.
     * @return {string[]}
     */
    public getAutoCompletedProperties(): Array<string>;

    /**
     * Returns a list of the recent colors.
     * @return {number[]}
     */
    public getRecentColors(): Array<number>;

    /**
     * Sets the recent colors list and notifies listeners of this change.
     * @param {number[]} recentColors
     */
    public setRecentColors(recentColors: Array<number>);

    /**
     * Returns a list of the recent textures.
     * @return {TextureImage[]}
     */
    public getRecentTextures(): Array<TextureImage>;

    /**
     * Sets the recent colors list and notifies listeners of this change.
     * @param {TextureImage[]} recentTextures
     */
    public setRecentTextures(recentTextures: Array<TextureImage>);
}

declare class URLContent {
    public constructor(content: string);

    public getURL(): string;

    public static fromURL(url: string): URLContent;
}

declare class HomeURLContent {
    public constructor(content: string);

    public getURL(): string;
}

/** The java.text.Format of LengthUnit.js (a decimal or a fraction format): <code>format</code> answers the text of a length or an area. */
interface LengthFormat {
    format(value: number): string;
}

declare class LengthUnit {
    public static MILLIMETER: LengthUnit;

    public static CENTIMETER: LengthUnit;

    public static METER: LengthUnit;

    public static INCH: LengthUnit;

    public static INCH_FRACTION: LengthUnit;

    public static INCH_DECIMALS: LengthUnit;

    public static FOOT_DECIMALS: LengthUnit;

    public static centimeterToInch(length: number): number;

    public static centimeterToFoot(length: number): number;

    public static inchToCentimeter(length: number): number;

    public static footToCentimeter(length: number): number;

    public getFormatWithUnit(): LengthFormat;

    public getFormat(): LengthFormat;

    public getAreaFormatWithUnit(): LengthFormat;

    public getName(): string;

    /** Whether this unit is metric (LengthUnit.js). */
    public isMetric(): boolean;

    public getMagnetizedLength(length: number, maxDelta: number): number;

    public getMinimumLength(): number;

    public getMaximumLength(): number;

    public getStepSize(): number;

    public getMaximumElevation(): number;

    public centimeterToUnit(length: number): number;

    public unitToCentimeter(length: number): number;
}

declare class DefaultUserPreferences extends UserPreferences {
    public constructor(readCatalogs: boolean, localizedPreferences: UserPreferences | null);
}



/**
 * The Java <code>Class&lt;? extends T&gt;</code> of the viewcontroller: the constructor of <code>T</code> or of a subclass.
 * <code>UserPreferences.getLocalizedString</code> reads its static <code>__class</code>.
 */
type ClassOf<T> = abstract new (...args: never[]) => T;

/** The controller of a threaded task (<code>ThreadedTaskController</code> of Java), which the fork does not port: only its name is typed. */
interface ThreadedTaskController {}

/** The controller of the print preview (<code>PrintPreviewController</code> of Java), which the fork does not port: only its name is typed. */
interface PrintPreviewController {}
