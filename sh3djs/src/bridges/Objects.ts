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
 * Static helpers of java.util.Objects, and the few Java runtime checks the core shares with it (each marked "not a method of java.util.Objects").
 * Adapted from java.util.Objects
 */
namespace Objects {
    /**
     * Returns <code>index</code> when it is within [0, <code>length</code>), else throws Java's IndexOutOfBoundsException
     * ("Index <index> out of bounds for length <length>"), the check of java.util.ArrayList.get.
     * Adapted from java.util.Objects.checkIndex
     */
    export function checkIndex(index: number, length: number): number {
        if (index < 0 || index >= length) {
            throw new IndexOutOfBoundsError("Index " + index + " out of bounds for length " + length);
        }
        return index;
    }

    /**
     * Returns <code>index</code> when it is within [0, <code>length</code>), else throws the ArrayIndexOutOfBoundsException a Java
     * array access throws ("Index <index> out of bounds for length <length>", as OpenJDK words it). Not a method of
     * java.util.Objects: the bounds check of the JVM's array load and store, for the code that reads a Java array.
     * Adapted from java.lang.ArrayIndexOutOfBoundsException
     */
    export function checkArrayIndex(index: number, length: number): number {
        if (index < 0 || index >= length) {
            const exception = new IndexOutOfBoundsError("Index " + index + " out of bounds for length " + length);
            // its own list (each exception has one): the subclass after Throwable, as the core lists an array's exception
            exception.__classes.splice(1, 0, "java.lang.ArrayIndexOutOfBoundsException");
            throw exception;
        }
        return index;
    }

    /**
     * Returns <code>true</code> when <code>value</code> is not null and its class lists the Java interface named <code>interfaceName</code>
     * (JSweet's <code>__interfaces</code> marker): Java's <code>value instanceof Interface</code>. Not a method of java.util.Objects: the
     * run time test of an interface, for the code that reads what a class implements. A type guard: name the type with
     * <code>implementsInterface&lt;T&gt;(value, name)</code>.
     * Adapted from java.lang.Class.isInstance
     */
    export function implementsInterface<T>(value: unknown, interfaceName: string): value is T {
        if (value == null) {
            return false;
        }
        const type = (value as { constructor?: { __interfaces?: string[] } | null }).constructor;
        return type != null && type.__interfaces != null && type.__interfaces.indexOf(interfaceName) >= 0;
    }

    /**
     * Returns <code>true</code> when both values are null, or the first is not and <code>value1.equals(value2)</code>: Java's <code>Object.equals</code>
     * dispatch, as <code>java.beans.PropertyChangeSupport</code> and <code>content.equals(other)</code> call it. An object with an <code>equals</code> method
     * is asked (the content's own, a texture's, a material's), any other object is equal to itself only, a string or a boolean by value, and a number
     * compares as <code>Float.equals</code> and <code>Double.equals</code> do (the bits: NaN equals NaN, 0 and -0 differ; a JavaScript number does not
     * tell a <code>Float</code> from a <code>Double</code> or an <code>Integer</code>, so the one comparison serves all three). Unlike
     * <code>java.util.Objects.equals</code> it does not answer true for the same object first, so an <code>equals</code> that denies itself is heard
     * (<code>Arrays.equals</code> keeps that shortcut).
     * Adapted from Object.equals, as java.beans.PropertyChangeSupport.firePropertyChange(String, Object, Object) calls it
     */
    export function equals(value1: unknown, value2: unknown): boolean {
        if (value1 == null) {
            return value2 == null;
        } else if (typeof value1 === "object" || typeof value1 === "function") {
            const withEquals = value1 as { equals?: (other: unknown) => boolean };
            return typeof withEquals.equals === "function" ? withEquals.equals(value2) : value1 === value2;
        } else {
            return Object.is(value1, value2);
        }
    }

    /**
     * Throws what Java throws when a method is invoked on a null: a NullPointerException, a TypeError, with the helpful message of OpenJDK 21
     * (<code>Cannot invoke "String.equals(Object)" because "name" is null</code>), when <code>value</code> is null or undefined.
     * Not a method of java.util.Objects
     * @param value what the invocation is made on
     * @param invocation the method as OpenJDK prints it: <code>Class.method(ParameterTypes)</code>
     * @param name the variable or field holding <code>value</code>
     */
    export function requireTarget(value: unknown, invocation: string, name: string): asserts value is NonNullable<typeof value> {
        if (value == null) {
            throw new TypeError("Cannot invoke \"" + invocation + "\" because \"" + name + "\" is null");
        }
    }

    /**
     * Returns the name Java's <code>object.getClass().getName()</code> gives: the Java name a class of the core holds (<code>__class</code>), else the
     * name of its constructor, <code>java.lang.Object</code> for an object without one.
     * Not a method of java.util.Objects
     */
    export function getClassName(object: NonNullable<unknown>): string {
        const type = (object as { constructor?: { __class?: string | null, name: string } | null }).constructor;
        if (type == null) {
            return "java.lang.Object";
        }
        return type.__class != null ? type.__class : type.name;
    }

    const identityHashes = new WeakMap<object, number>();
    let lastIdentityHash = 0;

    /**
     * Returns the identity hash code of the given object, 0 for null: an int, the same at every call on the same object, whatever
     * its own hashCode method. Java leaves the value unspecified; here each object gets the next value of a counter at its first call.
     * Adapted from java.lang.System.identityHashCode
     */
    export function identityHashCode(x: object | null): number {
        if (x == null) {
            return 0;
        }
        let hash = identityHashes.get(x);
        if (hash === undefined) {
            lastIdentityHash = (lastIdentityHash + 1) | 0;
            hash = lastIdentityHash;
            identityHashes.set(x, hash);
        }
        return hash;
    }
}
