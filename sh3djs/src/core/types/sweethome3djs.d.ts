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
 */
declare class IllegalArgumentException extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    public __classes: string[];
    public constructor(message?: string | null);
}

/**
 * A bridge to the JavaScript implementation of java.lang.IllegalStateException(String) (src/core.js): <code>new</code> gives an Error, an instance of this bridge, with
 * the Java classes in <code>__classes</code>; its message is empty when none was given (Java's null).
 */
declare class IllegalStateException extends Error {
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.UnsupportedOperationException(String) (src/core.js): <code>new</code> gives an Error, an instance of this bridge, with
 * the Java classes in <code>__classes</code>; its message is empty when none was given (Java's null).
 */
declare class UnsupportedOperationException extends Error {
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.util.NoSuchElementException (src/core.js): <code>new</code> gives an Error (its message is empty when none was
 * given, Java's null), an instance of this bridge, with the Java classes in <code>__classes</code>.
 */
declare class NoSuchElementException extends Error {
    public constructor(message?: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.IndexOutOfBoundsException(String) (src/core.js): <code>new</code> gives an
 * Error, an instance of this bridge, with the Java classes in <code>__classes</code>; a subclass (ArrayIndexOutOfBoundsException,
 * StringIndexOutOfBoundsException) is made from it with its class spliced in after Throwable, and is told by <code>__classes</code>.
 */
declare class IndexOutOfBoundsException extends Error {
    public constructor(message: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.ArithmeticException(String) (src/core.js), which java.math.BigDecimal throws:
 * <code>new</code> gives an Error, an instance of this bridge, with the Java classes in <code>__classes</code>.
 */
declare class ArithmeticException extends Error {
    public constructor(message: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.NumberFormatException(String) (src/core.js), which
 * <code>Float.parseFloat</code> throws: <code>new</code> gives an Error, an instance of this bridge, with the Java classes in
 * <code>__classes</code> (IllegalArgumentException's, NumberFormatException after Throwable). Not an instance of the
 * IllegalArgumentException bridge.
 */
declare class NumberFormatException extends Error {
    public constructor(message?: string);
    /** The exception that caused this one, set by <code>java.math.BigDecimal</code>'s parse (the ArrayIndexOutOfBoundsException of its array read). */
    public cause?: unknown;
}

/**
 * A bridge to the JavaScript implementation of java.util.EmptyStackException() (src/core.js), which
 * <code>XMLWriter.writeEndElement</code> throws when no element is open: <code>new</code> gives an Error with no message (Java's
 * is null), an instance of this bridge, with the Java classes in <code>__classes</code>.
 */
declare class EmptyStackException extends Error {
    public constructor();
}

/**
 * A bridge of src/core.js: the keys of a <code>java.util.HashMap&lt;String, ?&gt;</code> as far as they tell the order of its iterator (the table of bins and the trees of
 * HashMap and HashMap.TreeNode without the values: the order of the puts in a bin, the doublings, the trees, the table a copy gets) and its key set. The values stay in a Map of the caller.
 */
declare class JavaHashMapKeys {
    /** A new HashMap, or <code>new HashMap(map)</code> of a map whose keys, in iteration order, are <code>copiedKeys</code>. */
    public constructor(copiedKeys?: Array<string | null>);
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
 */
declare class JavaKeySet {
    /** The key set of a map that never changes, listing the keys in this order. */
    public static of(keys: ReadonlyArray<string | null>): JavaKeySet;
    public contains(key: string | null): boolean;
    /** A new array of the keys now, in the order of the iterator. */
    public toArray(): Array<string | null>;
    public iterator(): JavaKeyIterator;
}

/**
 * A bridge to the JavaScript implementation of java.lang.ClassCastException(String) (src/core.js): <code>new</code> gives an Error
 * with the message, an instance of this bridge, with the Java classes in <code>__classes</code>.
 */
declare class ClassCastException extends Error {
    /**
     * Returns the exception of a cast of an object of the Java class <code>fromClass</code> to <code>toClass</code>, with OpenJDK 21's
     * message for two classes of the application.
     */
    static cannotCast(fromClass: string, toClass: string): ClassCastException;
    public constructor(message: string);
}

/**
 * A bridge to the JavaScript implementation of java.lang.System (src/core.js).
 */
declare namespace System {
    /** Returns the identity hash code of <code>x</code> (an object), 0 for null: an int, the same at every call on the same object. */
    function identityHashCode(x: object | null): number;
}

/**
 * A bridge to the JavaScript implementation of java.util.Objects (src/core.js).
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
 */
declare namespace Collator {
    /** The strength at which only the letters count (a, A and á are equal): Java's <code>Collator.PRIMARY</code>, 0. */
    const PRIMARY: number;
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
 */
declare class StringBuilder {
    /** Appends <code>value</code> ("null" for null) and returns this builder. */
    public append(value: string | null): StringBuilder;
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
declare function BigInt(value: number | string): bigint;
declare namespace BigInt {
    /** Returns <code>value</code> wrapped to a signed integer of <code>bits</code> bits: Java's long overflow for 64. */
    function asIntN(bits: number, value: bigint): bigint;
}

/**
 * A bridge to the JavaScript implementation of <code>Character.digit(char, int)</code> (src/core.js): the value of the char
 * <code>c</code> (the first one of the string) as a digit of <code>radix</code>, ASCII, full width and the decimal digits of other
 * scripts included, or -1.
 */
declare function characterDigit(c: string, radix: number): number;
declare namespace characterDigit {
    /** Returns <code>true</code> when the char <code>c</code> is a decimal digit of Unicode, as <code>Character.isDigit(char)</code>. */
    function isDecimal(c: string): boolean;
}

/**
 * A bridge to the JavaScript implementation of java.lang.Long.parseLong (src/core.js).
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
 */
interface ObjectConstructor {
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

/** The constructor of the ES2015 Map. */
interface MapConstructor {
    new <K, V>(): Map<K, V>;
}

declare var Map: MapConstructor;

/** The ES2015 WeakMap, as far as the core uses it: a side table of an object that is not a field of it (neither recorded nor copied). */
interface WeakMap<K extends object, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): this;
}

/** The constructor of the ES2015 WeakMap. */
interface WeakMapConstructor {
    new <K extends object, V>(): WeakMap<K, V>;
}

declare var WeakMap: WeakMapConstructor;

/**
 * A bridge to the JavaScript implementation of java.util.TimeZone and of the wall time computation of a lenient
 * java.util.GregorianCalendar (src/core.js), on the browser's zone data (Intl.DateTimeFormat), never the browser's own zone.
 */
declare class TimeZone {
    /**
     * Returns the zone of <code>id</code> as Java's <code>TimeZone.getTimeZone(String)</code>: an id OpenJDK 21 knows, in its spelling
     * and case, kept as given, a custom <code>GMT±h[h][[:]mm[:ss]]</code> id as a fixed offset named as Java prints it ("GMT+02:00"),
     * anything else "GMT"; a null id throws Java's NullPointerException (a TypeError).
     */
    public static getTimeZone(id: string): TimeZone;
    /** Returns the id of this zone, java.util.TimeZone.getID. */
    public getID(): string;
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
 */
declare class EventObject {
    public constructor(source: unknown);

    public getSource(): unknown;
}

interface PropertyChangeListener {
}

/**
 * A bridge to the JavaScript implementation of PropertyChangeSupport.
 * @author Renaud Pawlak
 */
declare class PropertyChangeSupport {
    public constructor(source: unknown);

    public addPropertyChangeListener(listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null): void;

    public addPropertyChangeListener(propertyName: string | null, listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null): void;

    public removePropertyChangeListener(listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null): void;

    public removePropertyChangeListener(propertyName: string | null, listener: PropertyChangeListener | ((event: PropertyChangeEvent) => void) | null): void;

    /**
     * Returns the listeners added for every property, then a proxy of each listener added for a name,
     * in Java's order.
     */
    public getPropertyChangeListeners(): Array<PropertyChangeListener | ((event: PropertyChangeEvent) => void)>;

    public firePropertyChange(propertyName: string | null, oldValue: unknown, newValue: unknown): void;
}

/**
 * A bridge to the JavaScript implementation of StringWriter.
 */
declare class StringWriter {
    public write(string: string): void;
}

/**
 * A bridge to the JavaScript implementation of UUID.
 */
declare class UUID {
    public static randomUUID(): string;
}

declare class CoreTools {
    public static format(formatString: string, ...args: unknown[]): string;
}

/**
 * A bridge to the JavaScript implementation of PropertyChangeEvent.
 * @author Renaud Pawlak
 */
declare class PropertyChangeEvent extends EventObject {
    public getNewValue(): unknown;

    public getOldValue(): unknown;

    public getPropertyName(): string;
}

declare class DefaultHandler {}

interface Attributes {
    getLength(): number;

    getQName(index: number): string;

    getValue(index: number): string;
}

declare class SAXException extends Error {
    public constructor(message: string);

    public constructor(message: string, cause: Error);
}

declare class UserPreferences {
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

    /**
     * Adds the <code>listener</code> in parameter to these preferences.
     * <br>Caution: a user preferences instance generally exists during all the application ;
     * therefore you should take care of not bounding permanently listeners to this
     * object (for example, do not create anonymous listeners on user preferences
     * in classes depending on an edited home).
     */
    public addPropertyChangeListener(listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;
    public addPropertyChangeListener(property: string, listener: PropertyChangeListener | ((ev: PropertyChangeEvent) => void)): void;

    /**
     * Removes the <code>listener</code> in parameter from these preferences.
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
     */
    public getLengthUnit(): LengthUnit;

    /**
     * Changes the unit currently in use, and notifies listeners of this change.
     * @param unit one of the values of Unit.
     */
    public setUnit(unit: LengthUnit | null): void;

    /**
     * Returns the preferred language to display information, noted with an ISO 639 code
     * that may be followed by an underscore and an ISO 3166 code.
     */
    public getLanguage(): string;

    /**
     * If {@linkplain #isLanguageEditable() language can be changed}, sets the preferred language to display information,
     * changes current default locale accordingly and notifies listeners of this change.
     * @param language an ISO 639 code that may be followed by an underscore and an ISO 3166 code
     * (for example fr, de, it, en_US, zh_CN). A null language throws a TypeError (Java's NullPointerException) inside.
     */
    public setLanguage(language: string | null): void;

    /**
     * Returns <code>true</code> if the language in preferences can be set.
     * @return <code>true</code> except if <code>user.language</code> System property isn't writable.
     */
    public isLanguageEditable(): boolean;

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
     */
    public getLocalizedString(resourceFamily: string | ClassOf<Controller>, resourceKey: string, ...resourceParameters: unknown[]): string;

    /**
     * Returns the currency in use, noted with ISO 4217 code, or <code>null</code>
     * if prices aren't used in application.
     */
    public getCurrency(): string | null;

    /**
     * Sets the currency in use.
     */
    public setCurrency(currency: string | null): void;

    /**
     * Returns <code>true</code> if Value Added Tax should be taken in account in prices.
     */
    public isValueAddedTaxEnabled(): boolean;

    /**
     * Sets whether Value Added Tax should be taken in account in prices.
     * @param valueAddedTaxEnabled if <code>true</code> VAT will be added to prices.
     */
    public setValueAddedTaxEnabled(valueAddedTaxEnabled: boolean): void;

    /**
     * Returns the Value Added Tax percentage applied to prices by default, or <code>null</code>
     * if VAT isn't taken into account in the application.
     */
    public getDefaultValueAddedTaxPercentage(): Big;

    /**
     * Sets the Value Added Tax percentage applied to prices by default.
     * @param valueAddedTaxPercentage the default VAT percentage
     */
    public setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage: Big): void;

    /**
     * Returns <code>true</code> if the furniture catalog should be viewed in a tree.
     */
    public isFurnitureCatalogViewedInTree(): boolean;

    /**
     * Sets whether the furniture catalog should be viewed in a tree or a different way.
     */
    public setFurnitureCatalogViewedInTree(furnitureCatalogViewedInTree: boolean): void;

    /**
     * Returns <code>true</code> if the navigation panel should be displayed.
     */
    public isNavigationPanelVisible(): boolean;

    /**
     * Sets whether the navigation panel should be displayed or not.
     */
    public setNavigationPanelVisible(navigationPanelVisible: boolean): void;

    /**
     * Returns whether interactive editing in 3D view is enabled or not.
     */
    public isEditingIn3DViewEnabled(): boolean;

    /**
     * Sets whether interactive editing in 3D view is enabled or not.
     */
    public setEditingIn3DViewEnabled(editingIn3DViewEnabled: boolean): void;

    /**
     * Sets whether aerial view should be centered on selection or not.
     */
    public setAerialViewCenteredOnSelectionEnabled(aerialViewCenteredOnSelectionEnabled: boolean): void;

    /**
     * Returns whether aerial view should be centered on selection or not.
     */
    public isAerialViewCenteredOnSelectionEnabled(): boolean;

    /**
     * Sets whether the observer camera should be selected at each change.
     */
    public setObserverCameraSelectedAtChange(observerCameraSelectedAtChange: boolean): void;

    /**
     * Returns whether the observer camera should be selected at each change.
     */
    public isObserverCameraSelectedAtChange(): boolean;

    /**
     * Returns <code>true</code> if magnetism is enabled.
     * @return <code>true</code> by default.
     */
    public isMagnetismEnabled(): boolean;

    /**
     * Sets whether magnetism is enabled or not, and notifies
     * listeners of this change.
     * @param magnetismEnabled <code>true</code> if magnetism is enabled,
     * <code>false</code> otherwise.
     */
    public setMagnetismEnabled(magnetismEnabled: boolean): void;

    /**
     * Returns <code>true</code> if rulers are visible.
     * @return <code>true</code> by default.
     */
    public isRulersVisible(): boolean;

    /**
     * Sets whether rulers are visible or not, and notifies
     * listeners of this change.
     * @param rulersVisible <code>true</code> if rulers are visible,
     * <code>false</code> otherwise.
     */
    public setRulersVisible(rulersVisible: boolean): void;

    /**
     * Returns <code>true</code> if plan grid visible.
     * @return <code>true</code> by default.
     */
    public isGridVisible(): boolean;

    /**
     * Sets whether plan grid is visible or not, and notifies
     * listeners of this change.
     * @param gridVisible <code>true</code> if grid is visible,
     * <code>false</code> otherwise.
     */
    public setGridVisible(gridVisible: boolean): void;

    /**
     * Returns the name of the font that should be used by default or <code>null</code>
     * if the default font should be the default one in the application.
     */
    public getDefaultFontName(): string | null;

    /**
     * Sets the name of the font that should be used by default.
     */
    public setDefaultFontName(defaultFontName: string | null): void;

    /**
     * Returns <code>true</code> if furniture should be viewed from its top in plan.
     */
    public isFurnitureViewedFromTop(): boolean;

    /**
     * Sets how furniture icon should be displayed in plan, and notifies
     * listeners of this change.
     * @param furnitureViewedFromTop if <code>true</code> the furniture
     * should be viewed from its top.
     */
    public setFurnitureViewedFromTop(furnitureViewedFromTop: boolean): void;

    /**
     * Returns the size used to generate icons of furniture viewed from top.
     */
    public getFurnitureModelIconSize(): number;

    /**
     * Sets the name of the font that should be used by default.
     */
    public setFurnitureModelIconSize(furnitureModelIconSize: number): void;

    /**
     * Returns <code>true</code> if room floors should be rendered with color or texture
     * in plan.
     * @return <code>false</code> by default.
     */
    public isRoomFloorColoredOrTextured(): boolean;

    /**
     * Sets whether room floors should be rendered with color or texture,
     * and notifies listeners of this change.
     * @param roomFloorColoredOrTextured <code>true</code> if floor color
     * or texture is used, <code>false</code> otherwise.
     */
    public setFloorColoredOrTextured(roomFloorColoredOrTextured: boolean): void;

    /**
     * Returns the wall pattern in plan used by default.
     */
    public getWallPattern(): TextureImage | null;

    /**
     * Sets how walls should be displayed in plan by default, and notifies
     * listeners of this change.
     */
    public setWallPattern(wallPattern: TextureImage | null): void;

    /**
     * Returns the pattern used for new walls in plan or <code>null</code> if it's not set.
     */
    public getNewWallPattern(): TextureImage | null;

    /** Returns the default color of new rooms in home (UserPreferences.js), null when none was set. */
    public getNewRoomFloorColor(): number | null;

    /**
     * Sets how new walls should be displayed in plan, and notifies
     * listeners of this change.
     */
    public setNewWallPattern(newWallPattern: TextureImage | null): void;

    /**
     * Returns default thickness of new walls in home.
     */
    public getNewWallThickness(): number;

    /**
     * Sets default thickness of new walls in home, and notifies
     * listeners of this change.
     */
    public setNewWallThickness(newWallThickness: number): void;

    /**
     * Returns default wall height of new home walls.
     */
    public getNewWallHeight(): number;

    /**
     * Sets default wall height of new walls, and notifies
     * listeners of this change.
     */
    public setNewWallHeight(newWallHeight: number): void;

    /**
     * Returns default baseboard thickness of new walls in home.
     */
    public getNewWallBaseboardThickness(): number;

    /**
     * Returns default baseboard height of new home walls.
     */
    public getNewWallBaseboardHeight(): number;

    /**
     * Returns default thickness of the floor of new levels in home.
     */
    public getNewFloorThickness(): number;

    /**
     * Sets default thickness of the floor of new levels in home, and notifies
     * listeners of this change.
     */
    public setNewFloorThickness(newFloorThickness: number): void;

    /**
     * Returns <code>true</code> if updates should be checked.
     */
    public isCheckUpdatesEnabled(): boolean;

    /**
     * Sets whether updates should be checked or not.
     */
    public setCheckUpdatesEnabled(updatesChecked: boolean): void;

    /**
     * Returns the delay between two automatic save operations of homes for recovery purpose.
     * @return a delay in milliseconds or 0 to disable auto save.
     */
    public getAutoSaveDelayForRecovery(): number;

    /**
     * Sets the delay between two automatic save operations of homes for recovery purpose.
     */
    public setAutoSaveDelayForRecovery(autoSaveDelayForRecovery: number): void;

    /**
     * Returns a list of the recent homes.
     */
    public getRecentHomes(): Array<string>;

    /**
     * Sets the recent homes list and notifies listeners of this change.
     */
    public setRecentHomes(recentHomes: Array<string>): void;

    /**
     * Returns the maximum count of stored cameras in homes that should be proposed to the user.
     */
    public getStoredCamerasMaxCount(): number;

    /**
     * Sets which action tip should be ignored.
     * <br>This method should be overridden to store the ignore information.
     * By default it just notifies listeners of this change.
     */
    public setActionTipIgnored(actionKey: string): void;

    /**
     * Returns whether an action tip should be ignored or not.
     * <br>This method should be overridden to return the display information
     * stored in {@link #setActionTipIgnored(String) setActionTipIgnored}.
     * By default it returns <code>true</code>.
     */
    public isActionTipIgnored(actionKey: string): boolean;

    /**
     * Resets the ignore flag of action tips.
     * <br>This method should be overridden to clear all the display flags.
     * By default it just notifies listeners of this change.
     */
    public resetIgnoredActionTips(): void;

    /**
     * Returns the default text style of a class of selectable item (the hand-written UserPreferences.js answers a <code>TextStyle</code> and
     * reads the name of the class it is given: <code>Room</code> has its own, every other class the same one).
     */
    public getDefaultTextStyle(selectableClass: ClassOf<Selectable>): TextStyle;

    /**
     * Adds the given string to the list of the strings used in auto completion of a <code>property</code>
     * and notifies listeners of this change.
     */
    public addAutoCompletionString(property: string, autoCompletionString: string): void;

    /**
     * Returns a list of the recent textures.
     */
    public getRecentTextures(): Array<TextureImage>;

    /**
     * Sets the recent colors list and notifies listeners of this change.
     */
    public setRecentTextures(recentTextures: Array<TextureImage>): void;
}

declare class URLContent {
    public getURL(): string;

    public static fromURL(url: string): URLContent;
}

declare class HomeURLContent {
    public constructor(content: string);
}

/** The java.text.Format of LengthUnit.js (a decimal or a fraction format): <code>format</code> answers the text of a length or an area. */
interface LengthFormat {
    format(value: number): string;
}

declare class LengthUnit {
    public static inchToCentimeter(length: number): number;

    public static footToCentimeter(length: number): number;

    public getFormatWithUnit(): LengthFormat;

    public getAreaFormatWithUnit(): LengthFormat;

    /** Whether this unit is metric (LengthUnit.js). */
    public isMetric(): boolean;

    public getMagnetizedLength(length: number, maxDelta: number): number;

    public getMinimumLength(): number;

    public getMaximumLength(): number;

    public getMaximumElevation(): number;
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
