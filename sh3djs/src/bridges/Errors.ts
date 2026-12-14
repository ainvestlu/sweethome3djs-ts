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
 * A Java exception as the core throws it: an Error whose <code>__classes</code> lists the Java class and its superclasses, as JSweet wrote them
 * (docs/TESTING.md, "Java exceptions in the core"): <code>java.lang.Throwable</code>, the class, then its superclasses. Each error has its own list,
 * which a subclass changes by splicing its class in after Throwable (<code>Objects.checkArrayIndex</code>, <code>JavaString</code>).
 */
interface BridgedError extends Error {
    /** The Java class names: <code>java.lang.Throwable</code> first, then the class, then its superclasses. */
    __classes: string[];
}

/**
 * The constructor <code>errorClass</code> returns: <code>new</code> gives an error of type <code>E</code>, from the arguments <code>A</code>
 * (the message, a string or null, first).
 */
interface BridgedErrorConstructor<E extends BridgedError = BridgedError, A extends [message?: string | null, ...rest: unknown[]] = [message?: string | null]> {
    new (...args: A): E;
    readonly prototype: E;
}

/**
 * Returns the constructor of a bridged Java exception: <code>new</code> gives a JavaScript Error, an instance of the bridge
 * (<code>instanceof</code> the bridge and <code>instanceof Error</code> both hold), whose <code>__classes</code> lists
 * <code>java.lang.Throwable</code>, <code>javaClass</code>, then <code>superclasses</code>. With no message Java's is null: the Error has
 * none of its own (<code>message</code> is Error's empty one); a null message is kept null. <code>init</code>, when given, is called on
 * the new error with the arguments of the call (a <code>ParseError</code>'s offset). The bridge is named <code>name</code>, so that
 * <code>constructor.name</code> is the class's name.
 * @param name the name of the class (a Java simple name with the <code>Error</code> suffix)
 * @param javaClass the Java class
 * @param superclasses the Java superclasses, in JSweet's order (<code>java.lang.Object</code> first)
 * @param init called on each new error with the arguments of the call, as an array (a spread call would add a helper to the global scope)
 */
function errorClass<E extends BridgedError = BridgedError, A extends [message?: string | null, ...rest: unknown[]] = [message?: string | null]>(
        name: string, javaClass: string, superclasses: string[], init?: (error: E, args: A) => void): BridgedErrorConstructor<E, A> {
    const classes = ["java.lang.Throwable", javaClass].concat(superclasses);
    function Bridge(...args: A): E {
        const message = args[0];
        const error = Object.defineProperty(new Error(message == null ? undefined : message), "__classes",
            { configurable: true, value: classes.slice() }) as E;
        // Java's null message is kept null; none at all is Error's empty one
        if (message !== undefined && message == null) {
            (error as { message: string | null }).message = null;
        }
        // an Error made by Error (its stack and its toString unchanged), then given this bridge's prototype, which derives from Error's
        Object.setPrototypeOf(error, Bridge.prototype);
        if (init !== undefined) {
            init(error, args);
        }
        return error;
    }
    Object.defineProperty(Bridge, "name", { configurable: true, value: name });
    Bridge.prototype = Object.create(Error.prototype, { constructor: { configurable: true, writable: true, value: Bridge } });
    return Bridge as unknown as BridgedErrorConstructor<E, A>;
}

/** An IllegalArgumentException (adapted from java.lang.IllegalArgumentException(String)). Its subclass in the core is IllegalHomonymException. */
interface IllegalArgumentError extends BridgedError {
}

var IllegalArgumentError = errorClass<IllegalArgumentError>("IllegalArgumentError", "java.lang.IllegalArgumentException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/** An ArithmeticException, as <code>java.math.BigDecimal</code> throws it (adapted from java.lang.ArithmeticException(String)). */
interface ArithmeticError extends BridgedError {
}

var ArithmeticError = errorClass<ArithmeticError>("ArithmeticError", "java.lang.ArithmeticException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/** An IllegalStateException (adapted from java.lang.IllegalStateException(String)). */
interface IllegalStateError extends BridgedError {
}

var IllegalStateError = errorClass<IllegalStateError>("IllegalStateError", "java.lang.IllegalStateException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/** An UnsupportedOperationException (adapted from java.lang.UnsupportedOperationException(String)). */
interface UnsupportedOperationError extends BridgedError {
}

var UnsupportedOperationError = errorClass<UnsupportedOperationError>("UnsupportedOperationError", "java.lang.UnsupportedOperationException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/** A ParseException, as <code>Format.parseObject</code> throws it: <code>errorOffset</code> is its <code>getErrorOffset()</code> (adapted from java.text.ParseException(String, int)). */
interface ParseError extends BridgedError {
    errorOffset: number;
}

var ParseError = errorClass<ParseError, [message: string | null, errorOffset: number]>("ParseError", "java.text.ParseException",
    ["java.lang.Object", "java.lang.Exception"], function (error: ParseError, args: [message: string | null, errorOffset: number]): void {
        error.errorOffset = args[1];
    });

/** A NoSuchElementException. Users: <code>Compass.getPoints</code> and the iterator of <code>JavaKeySet</code> (adapted from java.util.NoSuchElementException(String)). */
interface NoSuchElementError extends BridgedError {
}

var NoSuchElementError = errorClass<NoSuchElementError>("NoSuchElementError", "java.util.NoSuchElementException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/**
 * An IndexOutOfBoundsException, as every IndexOutOfBoundsException of the core is. The subclasses the core makes from it
 * (<code>Objects.checkArrayIndex</code>'s ArrayIndexOutOfBoundsException, <code>JavaString</code>'s StringIndexOutOfBoundsException) are instances
 * of this bridge, which only their <code>__classes</code> tell apart (adapted from java.lang.IndexOutOfBoundsException(String)).
 */
interface IndexOutOfBoundsError extends BridgedError {
}

var IndexOutOfBoundsError = errorClass<IndexOutOfBoundsError>("IndexOutOfBoundsError", "java.lang.IndexOutOfBoundsException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/**
 * A NumberFormatException, as <code>Float.parseFloat</code> throws it: the class of an IllegalArgumentException with NumberFormatException added
 * after Throwable. It is not an instance of the IllegalArgumentError bridge: only its <code>__classes</code> names that class (adapted from
 * java.lang.NumberFormatException(String)). <code>cause</code> is the exception that caused it, set by <code>BigDecimal</code>'s parse.
 */
interface NumberFormatError extends BridgedError {
    cause?: unknown;
}

var NumberFormatError = errorClass<NumberFormatError>("NumberFormatError", "java.lang.NumberFormatException",
    ["java.lang.IllegalArgumentException", "java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/**
 * An EmptyStackException, as <code>XMLWriter.writeEndElement</code> throws it when no element is open (<code>java.util.Stack.pop</code>);
 * Java's message is null (adapted from java.util.EmptyStackException()).
 */
interface EmptyStackError extends BridgedError {
}

var EmptyStackError = errorClass<EmptyStackError>("EmptyStackError", "java.util.EmptyStackException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/**
 * A ConcurrentModificationException, as the iterator of a <code>java.util.HashMap</code> key set throws it (<code>JavaHashMapKeys.keySet</code>);
 * Java's message is null (adapted from java.util.ConcurrentModificationException()).
 */
interface ConcurrentModificationError extends BridgedError {
}

var ConcurrentModificationError = errorClass<ConcurrentModificationError>("ConcurrentModificationError", "java.util.ConcurrentModificationException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]);

/**
 * A ClassCastException, as a Java cast of an object to a class it is not an instance of throws it. <code>ClassCastError.cannotCast(fromClass, toClass)</code>
 * makes the one of a cast from the object of class <code>fromClass</code> to <code>toClass</code> (two Java class names), with the message OpenJDK 21
 * gives for two classes of the application (the unnamed module of the class loader 'app').
 * Adapted from java.lang.ClassCastException(String) and the message of SharedRuntime::generate_class_cast_message (OpenJDK 21).
 */
interface ClassCastError extends BridgedError {
}

interface ClassCastErrorConstructor extends BridgedErrorConstructor<ClassCastError> {
    /** Returns the error of a cast of an object of the Java class <code>fromClass</code> to <code>toClass</code>. */
    cannotCast(fromClass: string, toClass: string): ClassCastError;
}

var ClassCastError = errorClass<ClassCastError>("ClassCastError", "java.lang.ClassCastException",
    ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"]) as ClassCastErrorConstructor;

ClassCastError.cannotCast = function (fromClass: string, toClass: string): ClassCastError {
    return new ClassCastError("class " + fromClass + " cannot be cast to class " + toClass + " (" + fromClass + " and "
        + toClass + " are in unnamed module of loader 'app')");
};
