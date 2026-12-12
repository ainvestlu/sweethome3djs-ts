/*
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

// Various classes of OpenJDK 8 translated to Javascript

/**
 * Returns the constructor of a bridged Java exception: <code>new</code> gives a JavaScript Error, an instance of the bridge
 * (<code>instanceof</code> the bridge and <code>instanceof Error</code> both hold), whose <code>__classes</code> lists the Java
 * class and its superclasses, as JSweet wrote them (docs/TESTING.md, "Java exceptions in the core"): <code>java.lang.Throwable</code>,
 * <code>javaClass</code>, then <code>superclasses</code>. Each exception has its own list, which a subclass changes by splicing its
 * class in after Throwable (<code>Objects.checkArrayIndex</code>, <code>JavaString</code>). With no message Java's is null: the
 * Error has none of its own (<code>message</code> is Error's empty one); a null message is kept null. <code>init</code>, when given,
 * is called on the new exception with the arguments of the call (a <code>ParseException</code>'s offset).
 * The bridge is named <code>name</code>, so that <code>constructor.name</code> is the class's simple name.
 * @param {string} name the simple name of the Java class
 * @param {string} javaClass the Java class
 * @param {string[]} superclasses the Java superclasses, in JSweet's order (<code>java.lang.Object</code> first)
 * @param {function(...*)} [init]
 * @return {function(string=)}
 */
function javaException(name, javaClass, superclasses, init) {
  var classes = ["java.lang.Throwable", javaClass].concat(superclasses);
  function Bridge(message) {
    var exception = Object.defineProperty(new Error(message === null ? undefined : message), "__classes",
        { configurable: true, value: classes.slice() });
    if (message === null) {
      exception.message = null;
    }
    // an Error made by Error (its stack and its toString unchanged), then given this bridge's prototype, which derives from Error's
    Object.setPrototypeOf(exception, Bridge.prototype);
    if (init !== undefined) {
      init.apply(exception, arguments);
    }
    return exception;
  }
  Object.defineProperty(Bridge, "name", { configurable: true, value: name });
  Bridge.prototype = Object.create(Error.prototype,
      { constructor: { configurable: true, writable: true, value: Bridge } });
  return Bridge;
}

var RUNTIME_EXCEPTION = ["java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"];

/**
 * Creates an IllegalArgumentException instance. Its subclass in the core is IllegalHomonymException.
 * Adapted from java.lang.IllegalArgumentException(String)
 * @constructor
 */
var IllegalArgumentException = javaException("IllegalArgumentException", "java.lang.IllegalArgumentException", RUNTIME_EXCEPTION);

/**
 * Creates an ArithmeticException instance, as <code>java.math.BigDecimal</code> throws it (a division by zero, an exact division with no
 * exact quotient, a scale out of an int).
 * Adapted from java.lang.ArithmeticException(String)
 * @constructor
 */
var ArithmeticException = javaException("ArithmeticException", "java.lang.ArithmeticException", RUNTIME_EXCEPTION);

/**
 * Creates an IllegalStateException instance.
 * Adapted from java.lang.IllegalStateException(String)
 * @constructor
 */
var IllegalStateException = javaException("IllegalStateException", "java.lang.IllegalStateException", RUNTIME_EXCEPTION);

/**
 * Creates an UnsupportedOperationException instance.
 * Adapted from java.lang.UnsupportedOperationException(String)
 * @constructor
 */
var UnsupportedOperationException = javaException("UnsupportedOperationException", "java.lang.UnsupportedOperationException",
    RUNTIME_EXCEPTION);

/**
 * Creates a ParseException instance, as <code>Format.parseObject</code> throws it: <code>errorOffset</code> is its
 * <code>getErrorOffset()</code>.
 * Adapted from java.text.ParseException(String, int)
 * @constructor
 */
var ParseException = javaException("ParseException", "java.text.ParseException", ["java.lang.Object", "java.lang.Exception"],
    function(message, errorOffset) {
      this.errorOffset = errorOffset;
    });

/**
 * Creates a NoSuchElementException instance. Users: <code>Compass.getPoints</code> and the iterator of <code>JavaKeySet</code>.
 * Adapted from java.util.NoSuchElementException(String)
 * @constructor
 */
var NoSuchElementException = javaException("NoSuchElementException", "java.util.NoSuchElementException", RUNTIME_EXCEPTION);

/**
 * Creates an IndexOutOfBoundsException instance, as every IndexOutOfBoundsException of the core is. The subclasses the core makes
 * from it (<code>Objects.checkArrayIndex</code>'s ArrayIndexOutOfBoundsException, <code>JavaString</code>'s
 * StringIndexOutOfBoundsException) are instances of this bridge, which only their <code>__classes</code> tell apart.
 * Adapted from java.lang.IndexOutOfBoundsException(String)
 * @constructor
 */
var IndexOutOfBoundsException = javaException("IndexOutOfBoundsException", "java.lang.IndexOutOfBoundsException", RUNTIME_EXCEPTION);

/**
 * Creates a NumberFormatException instance, as <code>Float.parseFloat</code> throws it: the class of an IllegalArgumentException with
 * NumberFormatException added after Throwable. It is not an instance of the IllegalArgumentException bridge: only its
 * <code>__classes</code> names that class.
 * Adapted from java.lang.NumberFormatException(String)
 * @constructor
 */
var NumberFormatException = javaException("NumberFormatException", "java.lang.NumberFormatException",
    ["java.lang.IllegalArgumentException"].concat(RUNTIME_EXCEPTION));

/**
 * Creates an EmptyStackException instance, as <code>XMLWriter.writeEndElement</code> throws it when no element is open
 * (<code>java.util.Stack.pop</code>); Java's message is null.
 * Adapted from java.util.EmptyStackException()
 * @constructor
 */
var EmptyStackException = javaException("EmptyStackException", "java.util.EmptyStackException", RUNTIME_EXCEPTION);

/**
 * Creates a ConcurrentModificationException instance, as the iterator of a <code>java.util.HashMap</code> key set throws it
 * (<code>JavaHashMapKeys.keySet</code>); Java's message is null.
 * Adapted from java.util.ConcurrentModificationException()
 * @constructor
 */
var ConcurrentModificationException = javaException("ConcurrentModificationException", "java.util.ConcurrentModificationException",
    RUNTIME_EXCEPTION);

/**
 * Creates a ClassCastException instance, as a Java cast of an object to a class it is not an instance of throws it.
 * <code>ClassCastException.cannotCast(fromClass, toClass)</code> makes the one of a cast from the object of class
 * <code>fromClass</code> to <code>toClass</code> (two Java class names), with the message OpenJDK 21 gives for two classes of the
 * application (the unnamed module of the class loader 'app').
 * Adapted from java.lang.ClassCastException(String) and the message of SharedRuntime::generate_class_cast_message (OpenJDK 21)
 * @constructor
 */
var ClassCastException = javaException("ClassCastException", "java.lang.ClassCastException", RUNTIME_EXCEPTION);

ClassCastException.cannotCast = function(fromClass, toClass) {
  return new ClassCastException("class " + fromClass + " cannot be cast to class " + toClass + " (" + fromClass + " and "
      + toClass + " are in unnamed module of loader 'app')");
}


/**
 * System class.
 * @class
 * @ignore
 */
var System = {}

System.arraycopy = function(srcPts, srcOff, dstPts, dstOff, size) {
  if (srcPts !== dstPts
    || dstOff >= srcOff + size) {
    while (--size >= 0) {
      dstPts[dstOff++] = srcPts[srcOff++];
    }
  } else {
    // In case copied items overlap
    var tmp = srcPts.slice(srcOff, srcOff + size);
    for (var i = 0; i < size; i++) {
      dstPts[dstOff++] = tmp[i];
    }
  }
}

/**
 * Returns the identity hash code of the given object, 0 for null: an int, the same at every call on the same object, whatever
 * its own hashCode method. Java leaves the value unspecified; here each object gets the next value of a counter at its first call.
 * Adapted from java.lang.System.identityHashCode
 * @param {Object} x an object or null
 * @return {number}
 */
System.identityHashCode = (function() {
  var hashes = new WeakMap();
  var lastHash = 0;
  return function(x) {
    if (x == null) {
      return 0;
    }
    var hash = hashes.get(x);
    if (hash === undefined) {
      lastHash = (lastHash + 1) | 0;
      hash = lastHash;
      hashes.set(x, hash);
    }
    return hash;
  };
})();


/**
 * Objects class.
 * Adapted from java.util.Objects
 * @class
 * @ignore
 */
var Objects = {}

/**
 * Returns <code>index</code> when it is within [0, <code>length</code>), else throws Java's IndexOutOfBoundsException
 * ("Index <index> out of bounds for length <length>"), the check of java.util.ArrayList.get.
 * Adapted from java.util.Objects.checkIndex
 * @param {number} index
 * @param {number} length
 * @return {number}
 */
Objects.checkIndex = function(index, length) {
  if (index < 0 || index >= length) {
    throw new IndexOutOfBoundsException("Index " + index + " out of bounds for length " + length);
  }
  return index;
}

/**
 * Returns <code>index</code> when it is within [0, <code>length</code>), else throws the ArrayIndexOutOfBoundsException a Java
 * array access throws ("Index <index> out of bounds for length <length>", as OpenJDK words it). Not a method of
 * java.util.Objects: the bounds check of the JVM's array load and store, for the code that reads a Java array.
 * Adapted from java.lang.ArrayIndexOutOfBoundsException
 * @param {number} index
 * @param {number} length
 * @return {number}
 */
Objects.checkArrayIndex = function(index, length) {
  if (index < 0 || index >= length) {
    var exception = new IndexOutOfBoundsException("Index " + index + " out of bounds for length " + length);
    // its own list (each exception has one): the subclass after Throwable, as the core lists an array's exception
    exception.__classes.splice(1, 0, "java.lang.ArrayIndexOutOfBoundsException");
    throw exception;
  }
  return index;
}

/**
 * Returns <code>true</code> when <code>value</code> is not null and its class lists the Java interface named <code>interfaceName</code>
 * (JSweet's <code>__interfaces</code> marker): Java's <code>value instanceof Interface</code>. Not a method of java.util.Objects: the
 * run time test of an interface, for the code that reads what a class implements.
 * Adapted from java.lang.Class.isInstance
 * @param {*} value
 * @param {string} interfaceName
 * @return {boolean}
 */
Objects.implementsInterface = function(value, interfaceName) {
  if (value == null) {
    return false;
  }
  var type = value.constructor;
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
 * @param {*} value1
 * @param {*} value2
 * @return {boolean}
 */
Objects.equals = function(value1, value2) {
  if (value1 == null) {
    return value2 == null;
  } else if (typeof value1 === "object" || typeof value1 === "function") {
    return typeof value1.equals === "function" ? value1.equals(value2) : value1 === value2;
  } else {
    return Object.is(value1, value2);
  }
}

/**
 * Throws what Java throws when a method is invoked on a null: a NullPointerException, a TypeError, with the helpful message of OpenJDK 21
 * (<code>Cannot invoke "String.equals(Object)" because "name" is null</code>).
 * Not a method of java.util.Objects
 * @param {*} value what the invocation is made on
 * @param {string} invocation the method as OpenJDK prints it: <code>Class.method(ParameterTypes)</code>
 * @param {string} name the variable or field holding <code>value</code>
 */
Objects.requireTarget = function(value, invocation, name) {
  if (value == null) {
    throw new TypeError('Cannot invoke "' + invocation + '" because "' + name + '" is null');
  }
}

/**
 * Returns the name Java's <code>object.getClass().getName()</code> gives: the Java name a class of the core holds (<code>__class</code>), else the
 * name of its constructor, <code>java.lang.Object</code> for an object without one.
 * Not a method of java.util.Objects
 * @param {Object} object
 * @return {string}
 */
Objects.getClassName = function(object) {
  var type = object.constructor;
  if (type == null) {
    return "java.lang.Object";
  }
  return type.__class != null ? type.__class : type.name;
}

/**
 * Arrays class.
 * Adapted from java.util.Arrays
 * @class
 * @ignore
 */
var Arrays = {}

/**
 * Returns <code>true</code> if both arrays are null, or neither is and they hold equal elements in the same order: a number
 * as <code>Float.equals</code> and <code>Double.equals</code> compare it (the bits: NaN equals NaN, 0 and -0 differ), any other
 * element as <code>Objects.equals</code> (null equals only null, else the same object, else its <code>equals</code> method if it
 * has one, a string or a boolean by value).
 * Adapted from java.util.Arrays.equals(float[], float[]), equals(double[], double[]) and equals(Object[], Object[])
 * @param {Array} a1
 * @param {Array} a2
 * @return {boolean}
 */
Arrays.equals = function(a1, a2) {
  return Arrays.equalArrays(a1, a2, false);
}

/**
 * Returns <code>true</code> if both arrays are null, or neither is and they hold equal elements in the same order, as
 * <code>Arrays.equals</code> compares them, except that two elements that are both arrays are compared with
 * <code>deepEquals</code> (the rows of a <code>float[][]</code>).
 * Adapted from java.util.Arrays.deepEquals
 * @param {Array} a1
 * @param {Array} a2
 * @return {boolean}
 */
Arrays.deepEquals = function(a1, a2) {
  return Arrays.equalArrays(a1, a2, true);
}

/**
 * Returns a copy of the two-dimensional array <code>array</code> and of each of its rows, so that the copy shares no array with it: the
 * <code>deepCopy</code> that Java's <code>Room</code>, <code>Polyline</code> and <code>CatalogPieceOfFurniture</code> each write for a
 * <code>float [][]</code>, with <code>clone</code> on every row. The elements are copied as they are, not rounded. A null array throws a TypeError.
 * @param {Array.<Array>} array
 * @return {Array.<Array>}
 */
Arrays.deepCopy = function(array) {
  return array.map(function(row) {
    return row.slice(0);
  });
}

/**
 * @private
 */
Arrays.equalArrays = function(a1, a2, deep) {
  if (a1 === a2) {
    return true;
  } else if (a1 == null || a2 == null || a1.length !== a2.length) {
    return false;
  }
  for (var i = 0; i < a1.length; i++) {
    var e1 = a1[i];
    var e2 = a2[i];
    if (deep && Array.isArray(e1) && Array.isArray(e2)) {
      if (!Arrays.equalArrays(e1, e2, true)) {
        return false;
      }
    } else if (!(typeof e1 === "object" && e1 === e2) && !Objects.equals(e1, e2)) {
      // the same object, or two nulls, is equal first, whatever its equals says (java.util.Objects.equals, which Arrays.equals calls)
      return false;
    }
  }
  return true;
}


/**
 * Collections class.
 * Adapted from java.util.Collections
 * @class
 * @ignore
 */
var Collections = {}

/**
 * Returns the index of <code>key</code> in <code>list</code>, sorted in the order of <code>comparator</code>, or of its elements'
 * <code>compareTo</code> without a comparator (null or missing), or -(insertion point) - 1 when no element compares equal to it.
 * Each step compares <code>comparator.compare(list[mid], key)</code>, or <code>list[mid].compareTo(key)</code>. A comparator is a
 * Java Comparator (an object with a <code>compare</code> method) or a function, as the core's converted lambdas are.
 * Adapted from java.util.Collections.binarySearch(List, Object) and binarySearch(List, Object, Comparator) (indexedBinarySearch)
 * @param {Object[]} list
 * @param {Object} key
 * @param {{compare: function(Object, Object): number}|function(Object, Object): number} [comparator]
 * @return {number}
 */
Collections.binarySearch = function(list, key, comparator) {
  var compare;
  if (comparator == null) {
    compare = function(element, key) { return element.compareTo(key); };
  } else if (typeof comparator === "function") {
    compare = comparator;
  } else {
    compare = function(element, key) { return comparator.compare(element, key); };
  }
  var low = 0;
  var high = list.length - 1;
  while (low <= high) {
    var mid = (low + high) >>> 1;
    var cmp = compare(list[mid], key);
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


/**
 * Collator class: the collator of the default locale, at the strengths PRIMARY, SECONDARY and TERTIARY, on the browser's
 * <code>Intl.Collator</code> (sensitivities "base", "accent" and "variant"). It gives OpenJDK 21's order for letters, accents
 * and case (tests/unit/core/Collator.test.mjs), not for every text: Java's RuleBasedCollator has its own table, which ignores
 * spaces and hyphens at PRIMARY, orders letters it does not know after the others, and takes ß for ss and Œ for oe at
 * SECONDARY, where the browser's collator does not (docs/FORK.md, "Findings left unfixed").
 * Adapted from java.text.Collator
 * @class
 * @ignore
 */
var Collator = {}

/**
 * The strength at which only the letters count: a, A and á are equal.
 * Adapted from java.text.Collator.PRIMARY
 */
Collator.PRIMARY = 0;

/**
 * The strength at which the letters and their accents count: a and A are equal, á differs.
 * Adapted from java.text.Collator.SECONDARY
 */
Collator.SECONDARY = 1;

/**
 * The strength at which the letters, their accents and their case count, the strength of a new collator.
 * Adapted from java.text.Collator.TERTIARY
 */
Collator.TERTIARY = 2;

/**
 * Java's IDENTICAL strength, which this bridge does not take: <code>setStrength(Collator.IDENTICAL)</code> throws
 * UnsupportedOperationException (no caller of the core uses it; Java accepts it).
 * Adapted from java.text.Collator.IDENTICAL
 * @private
 */
Collator.IDENTICAL = 3;

/**
 * The Intl.Collator of each strength, made at its first use.
 * @private
 */
Collator.intlCollators = [];

/**
 * Returns -1, 0 or 1 as <code>source</code> sorts before, with or after <code>target</code> at <code>strength</code>. A null string
 * throws a TypeError, as RuleBasedCollator.compare throws a NullPointerException.
 * @private
 */
Collator.compareAt = function(source, target, strength) {
  if (source == null || target == null) {
    throw new TypeError("Collator.compare: a null string");
  }
  var collator = Collator.intlCollators[strength];
  if (collator === undefined) {
    collator = new Intl.Collator(undefined, { sensitivity: ["base", "accent", "variant"] [strength] });
    Collator.intlCollators[strength] = collator;
  }
  var result = collator.compare(source, target);
  return result < 0 ? -1 : (result > 0 ? 1 : 0);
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
 * @return {{compare: function(string, string): number, equals: function(string, string): boolean, getStrength: function(): number,
 *           setStrength: function(number), getCollationKey: function(string): Collator.CollationKey}}
 */
Collator.getInstance = function() {
  var strength = Collator.TERTIARY;
  return {
    compare: function(source, target) {
      return Collator.compareAt(source, target, strength);
    },
    equals: function(source, target) {
      return Collator.compareAt(source, target, strength) === 0;
    },
    getStrength: function() {
      return strength;
    },
    setStrength: function(newStrength) {
      if (newStrength === Collator.IDENTICAL) {
        throw new UnsupportedOperationException("Collator.IDENTICAL is not bridged");
      } else if (newStrength !== Collator.PRIMARY && newStrength !== Collator.SECONDARY && newStrength !== Collator.TERTIARY) {
        throw new IllegalArgumentException("Incorrect comparison level.");
      }
      strength = newStrength;
    },
    getCollationKey: function(source) {
      return source == null ? null : new Collator.CollationKey(source, strength);
    }
  };
}

/**
 * Creates the collation key of <code>source</code> at <code>strength</code>, made by a collator's <code>getCollationKey</code>.
 * Adapted from java.text.CollationKey (RuleBasedCollationKey)
 * @constructor
 * @private
 */
Collator.CollationKey = function(source, strength) {
  this.source = source;
  this.strength = strength;
}

/**
 * Returns -1, 0 or 1 as the string of this key sorts before, with or after the one of <code>target</code>, at the strength this key
 * was made at. A null target throws a TypeError, as Java's NullPointerException. Two keys made at different strengths are compared
 * at this key's strength, which is not Java's: Java compares the two raw keys (a PRIMARY key of "e" sorts before a TERTIARY key of
 * "e"), and no caller of the core compares such keys.
 * Adapted from java.text.CollationKey.compareTo(CollationKey)
 * @param {Collator.CollationKey} target
 * @return {number}
 */
Collator.CollationKey.prototype.compareTo = function(target) {
  if (target == null) {
    throw new TypeError('Cannot read field "key" because "target" is null');
  }
  return Collator.compareAt(this.source, target.source, this.strength);
}

/**
 * Returns the bytes of a PRIMARY key: the letters of its string without accents (NFD less the combining marks U+0300 to U+036F),
 * lower-cased, 2 bytes per UTF-16 unit, then 4 bytes 0, where a criterion's key less its last 4 bytes is a part of a name's key
 * when the criterion is, case and accents apart, a part of the name. The bytes are not Java's collation weights: only what PRIMARY
 * guarantees is relied on (docs/FORK.md, defect 1). A key of another strength throws UnsupportedOperationException.
 * Adapted from java.text.CollationKey.toByteArray()
 * @return {number[]}
 */
Collator.CollationKey.prototype.toByteArray = function() {
  if (this.strength !== Collator.PRIMARY) {
    throw new UnsupportedOperationException("Only the bytes of a PRIMARY collation key are bridged");
  }
  var primary = this.source.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  var bytes = [];
  for (var i = 0; i < primary.length; i++) {
    bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255);
  }
  bytes.push(0, 0, 0, 0);
  return bytes;
}

/**
 * The methods of java.lang.String a JavaScript string lacks (named JavaString to leave JavaScript's String untouched).
 * Adapted from java.lang.String
 * @class
 * @ignore
 */
var JavaString = {}

/**
 * Returns the hash code of <code>value</code>: s[0]*31^(n-1) + ... + s[n-1] over its UTF-16 code units, in int arithmetic.
 * A null value throws a TypeError, as Java's NullPointerException.
 * Adapted from java.lang.String.hashCode
 * @param {string} value
 * @return {number}
 */
JavaString.hashCode = function(value) {
  var hash = 0;
  for (var i = 0, n = value.length; i < n; i++) {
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
 * @param {string} value
 * @param {number} beginIndex
 * @param {number} [endIndex]
 * @return {string}
 */
JavaString.substring = function(value, beginIndex, endIndex) {
  var length = value.length;
  if (endIndex === undefined) {
    endIndex = length;
  }
  if (beginIndex < 0 || beginIndex > endIndex || endIndex > length) {
    throw JavaString.indexOutOfBounds("Range [" + beginIndex + ", " + endIndex + ") out of bounds for length " + length);
  }
  return value.substring(beginIndex, endIndex);
}

/**
 * Returns the character of <code>value</code> at <code>index</code>, checking the index first as Java does: out of range it
 * throws Java's StringIndexOutOfBoundsException ("Index i out of bounds for length n"), where JavaScript returns "". A null value
 * throws a TypeError, as Java's NullPointerException.
 * Adapted from java.lang.String.charAt(int)
 * @param {string} value
 * @param {number} index
 * @return {string}
 */
JavaString.charAt = function(value, index) {
  if (index < 0 || index >= value.length) {
    throw JavaString.indexOutOfBounds("Index " + index + " out of bounds for length " + value.length);
  }
  return value.charAt(index);
}

/**
 * Returns the string of the <code>count</code> characters of <code>data</code> (a Java char[], an array of one-character
 * strings) from <code>offset</code>, checking the range first as Java does: a range outside the array throws Java's
 * StringIndexOutOfBoundsException ("Range [o, o + c) out of bounds for length n", Preconditions.checkFromIndexSize). A null
 * array throws a TypeError, as Java's NullPointerException.
 * Adapted from java.lang.String.valueOf(char[], int, int) (new String(char[], int, int))
 * @param {string[]} data
 * @param {number} offset
 * @param {number} count
 * @return {string}
 */
JavaString.valueOf = function(data, offset, count) {
  var length = data.length;
  if ((length | offset | count) < 0 || count > length - offset) {
    throw JavaString.indexOutOfBounds("Range [" + offset + ", " + offset + " + " + count + ") out of bounds for length " + length);
  }
  return data.slice(offset, offset + count).join("");
}

/**
 * Returns Java's StringIndexOutOfBoundsException with the given message: the IndexOutOfBoundsException bridge with its subclass
 * after Throwable (docs/TESTING.md, "Java exceptions in the core").
 * @param {string} message
 * @return {IndexOutOfBoundsException}
 * @private
 */
JavaString.indexOutOfBounds = function(message) {
  var exception = new IndexOutOfBoundsException(message);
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
 * @param {string} value
 * @param {string} regex
 * @param {number} [limit]
 * @return {string[]}
 */
JavaString.split = function(value, regex, limit) {
  if (regex.length !== 1 || ".$|()[{^?*+\\".indexOf(regex) >= 0) {
    throw new Error("JavaString.split: only a one-character regex that is not a metacharacter is supported, not " + regex);
  }
  limit = limit === undefined ? 0 : limit;
  var length = value.length;
  var parts = [];
  var offset = 0;
  var next;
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
 * @param {string} value
 * @return {string}
 */
JavaString.trim = function(value) {
  return value.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
}


/**
 * Enum class: the constants of a TypeScript numeric enum, as those of a Java enum.
 * Adapted from java.lang.Enum
 * @class
 * @ignore
 */
var Enum = {}

/**
 * Returns the constant of <code>enumType</code>, a TypeScript numeric enum, named <code>name</code>. Only a number found under
 * its own key is a constant: neither an ordinal's reverse entry ("0") nor a member of Object.prototype ("constructor") nor
 * another member of a namespace merged with the enum ("__class") is one. Any other name throws Java's
 * IllegalArgumentException ("No enum constant <className>.<name>"), a null name Java's NullPointerException ("Name is null").
 * Adapted from java.lang.Enum.valueOf(Class, String)
 * @param {Object} enumType
 * @param {string} className the canonical name of the Java enum (java.lang.Class.getCanonicalName), for the message
 * @param {string} name
 * @return {number}
 */
Enum.valueOf = function(enumType, className, name) {
  if (name == null) {
    throw new TypeError("Name is null");
  }
  var value = Object.prototype.hasOwnProperty.call(enumType, name) ? enumType[name] : undefined;
  if (typeof value !== "number") {
    throw new IllegalArgumentException("No enum constant " + className + "." + name);
  }
  return value;
}


/**
 * Creates an empty StringBuilder instance.
 * Adapted from java.lang.StringBuilder
 * @constructor
 * @ignore
 */
function StringBuilder() {
  this.str = "";
}

/**
 * Appends <code>value</code> ("null" for null, as Java's append(String)) and returns this builder.
 * @param {string} value
 * @return {StringBuilder}
 */
StringBuilder.prototype.append = function(value) {
  this.str += value;
  return this;
}

/**
 * Returns the characters appended to this builder.
 * @return {string}
 */
StringBuilder.prototype.toString = function() {
  return this.str;
}

/**
 * Returns the number of characters (UTF-16 code units) appended to this builder.
 * Adapted from java.lang.StringBuilder.length()
 * @return {number}
 */
StringBuilder.prototype.length = function() {
  return this.str.length;
}

/**
 * Sets the length of this builder: a shorter length cuts its characters, a longer one appends the character '\u0000' up to it, and
 * a negative one throws Java's StringIndexOutOfBoundsException ("String index out of range: " + newLength), the builder unchanged.
 * Adapted from java.lang.StringBuilder.setLength(int) (AbstractStringBuilder.setLength)
 * @param {number} newLength
 */
StringBuilder.prototype.setLength = function(newLength) {
  if (newLength < 0) {
    throw JavaString.indexOutOfBounds("String index out of range: " + newLength);
  }
  if (newLength < this.str.length) {
    this.str = this.str.substring(0, newLength);
  } else {
    while (this.str.length < newLength) {
      this.str += "\u0000";
    }
  }
}


/**
 * Float class.
 * Adapted from java.lang.Float
 * @class
 * @ignore
 */
var Float = {}

/**
 * Returns the IEEE 754 single-precision bits of the given value as a signed int, every NaN as 0x7fc00000.
 * Adapted from java.lang.Float.floatToIntBits
 * @param {number} value
 * @return {number}
 */
Float.floatToIntBits = function(value) {
  if (value !== value) {
    // NaN: Java collapses every NaN to the canonical one
    return 0x7fc00000;
  }
  var buffer = new ArrayBuffer(4);
  new Float32Array(buffer)[0] = value;
  return new Int32Array(buffer)[0];
}

/**
 * Returns -1, 0 or 1 as the float <code>value1</code> is less than, equal to or greater than <code>value2</code>, -0 less than 0
 * and NaN greater than every other value and equal to itself. Each argument is a Java float: a number is rounded to the nearest
 * float first, as Java's (float) cast does.
 * Adapted from java.lang.Float.compare
 * @param {number} value1
 * @param {number} value2
 * @return {number}
 */
Float.compare = function(value1, value2) {
  var float1 = Math.fround(value1);
  var float2 = Math.fround(value2);
  if (float1 < float2) {
    return -1;
  } else if (float1 > float2) {
    return 1;
  } else {
    var bits1 = Float.floatToIntBits(float1);
    var bits2 = Float.floatToIntBits(float2);
    return bits1 === bits2 ? 0 : (bits1 < bits2 ? -1 : 1);
  }
}

/**
 * Returns <code>true</code> when both boxed values are null, or neither is and <code>value1.equals(value2)</code>: the bits of the two
 * numbers are the same, so NaN equals NaN and 0 and -0 differ. It is the test of Java's <code>value != this.value && (value == null ||
 * !value.equals(this.value))</code> on a <code>Float</code> (<code>Float.equals</code>), and the same on a <code>Double</code>
 * (<code>Double.equals</code>: a float is a double here, so one function serves both). A number is compared as it is, not rounded.
 * Adapted from java.lang.Float.equals and java.lang.Double.equals
 * @param {?number} value1
 * @param {?number} value2
 * @return {boolean}
 */
Float.equals = function(value1, value2) {
  return value1 == null ? value2 == null : value2 != null && Object.is(value1, value2);
}

/**
 * Double class.
 * Adapted from java.lang.Double
 * @class
 * @ignore
 */
var Double = {}

/**
 * Returns -1, 0 or 1 as the double <code>value1</code> is less than, equal to or greater than <code>value2</code>, -0 less than 0
 * and NaN greater than every other value (+Infinity included) and equal to itself. The arguments are doubles: nothing is rounded.
 * Adapted from java.lang.Double.compare
 * @param {number} value1
 * @param {number} value2
 * @return {number}
 */
Double.compare = function(value1, value2) {
  if (value1 < value2) {
    return -1;
  } else if (value1 > value2) {
    return 1;
  } else if (value1 === value2) {
    // equal numbers: only the zeros differ, -0 being the lesser
    return value1 !== 0 || Object.is(value1, value2) ? 0 : (Object.is(value1, -0) ? -1 : 1);
  } else {
    // at least one NaN: it is greater than any number and equal to another NaN
    var nan1 = value1 !== value1;
    var nan2 = value2 !== value2;
    return nan1 === nan2 ? 0 : (nan1 ? 1 : -1);
  }
}

/**
 * Returns the double Java's <code>Double.parseDouble</code> reads from <code>text</code>, the same grammar as <code>Float.parseFloat</code> and
 * rounded once to the nearest double: Java's NumberFormatException for a text that is not a number, Java's NullPointerException (a TypeError) for a
 * null one.
 * Adapted from java.lang.Double.parseDouble(String)
 * @param {string} text
 * @return {number}
 */
Double.parseDouble = function(text) {
  return Float.parseNumber(text, Float.formats.double);
}

/**
 * The bridge of java.util.Currency: <code>getInstance(code)</code> gives an object whose <code>getDefaultFractionDigits()</code> is Java's, or throws the
 * exceptions Java throws: a NullPointerException (as a TypeError, the JDK's message) for null, an IllegalArgumentException, with the JDK's messages, for a code
 * that is not three characters, one whose first two characters are not upper case letters (the country code), and one that is not in the table.
 * Adapted from java.util.Currency.getInstance(String) (OpenJDK 21)
 */
var Currency = {}

/**
 * The currency codes of java.util.Currency (OpenJDK 21) with their default fraction digits: the 233 three-letter codes its
 * <code>getInstance(String)</code> accepts, written by the program of tests/unit/fixtures/currency/fraction-digits.txt (-1 for the pseudo-currencies:
 * XAU, XXX, ...).
 * @private
 */
Currency.fractionDigits = [
      "-1:XAG XAU XBA XBB XBC XBD XDR XFO XFU XPD XPT XSU XTS XUA XXX",
      "0:ADP BEF BIF BYB BYR CLP DJF ESP GNF GRD ISK ITL JPY KMF KRW LUF MGF PTE PYG ROL RWF TPE TRL UGX UYI VND VUV XAF XOF XPF",
      "2:AED AFA AFN ALL AMD ANG AOA ARS ATS AUD AWG AYM AZM AZN BAM BBD BDT BGL BGN BMD BND BOB BOV BRL BSD BTN BWP BYN BZD CAD CDF CHE CHF CHW CNY COP COU CRC CSD CUC CUP CVE CYP CZK DEM DKK DOP DZD EEK EGP ERN ETB EUR FIM FJD FKP FRF GBP GEL GHC GHS GIP GMD GTQ GWP GYD HKD HNL HRK HTG HUF IDR IEP ILS INR IRR JMD KES KGS KHR KPW KYD KZT LAK LBP LKR LRD LSL LTL LVL MAD MDL MGA MKD MMK MNT MOP MRO MRU MTL MUR MVR MWK MXN MXV MYR MZM MZN NAD NGN NIO NLG NOK NPR NZD PAB PEN PGK PHP PKR PLN QAR RON RSD RUB RUR SAR SBD SCR SDD SDG SEK SGD SHP SIT SKK SLE SLL SOS SRD SRG SSP STD STN SVC SYP SZL THB TJS TMM TMT TOP TRY TTD TWD TZS UAH USD USN USS UYU UZS VEB VED VEF VES WST XAD XCD XCG YER YUM ZAR ZMK ZMW ZWD ZWG ZWL ZWN ZWR",
      "3:BHD IQD JOD KWD LYD OMR TND",
      "4:CLF"
    ];

/**
 * @param {string} currencyCode
 * @return {{getDefaultFractionDigits: function(): number}}
 */
Currency.getInstance = function(currencyCode) {
  if (currencyCode === null) {
    throw new TypeError('Cannot invoke "Object.hashCode()" because "key" is null');
  }
  if (currencyCode.length !== 3) {
    throw new IllegalArgumentException('The input currency code: "' + currencyCode + '" must have a length of 3 characters');
  }
  if (!/^[A-Z][A-Z]/.test(currencyCode)) {
    throw new IllegalArgumentException('The country code: "' + currencyCode.substring(0, 2) + '" is not a valid ISO 3166 code');
  }
  for (var i = 0; i < Currency.fractionDigits.length; i++) {
    var entry = Currency.fractionDigits[i];
    var colon = entry.indexOf(":");
    if ((" " + entry.substring(colon + 1) + " ").indexOf(" " + currencyCode + " ") >= 0) {
      var fractionDigits = parseInt(entry.substring(0, colon), 10);
      return { getDefaultFractionDigits: function() { return fractionDigits; } };
    }
  }
  throw new IllegalArgumentException('The input currency code: "' + currencyCode + '" is not a valid ISO 4217 code');
}

/**
 * Returns the exact arithmetic of <code>Float.toString</code> and <code>Float.parseFloat</code>, on BigInts (called as functions, so
 * the script stays ES5 syntax): the powers of ten and of two, and the rounding of a positive fraction to the nearest float. Built at
 * its first call, so that an engine without BigInt (before ES2020) still loads the core and fails only there (docs/TYPING.md).
 * @private
 */
Float.exact = function() {
  if (Float.exact.arithmetic === undefined) {
    Float.exact.arithmetic = Float.exactArithmetic();
  }
  return Float.exact.arithmetic;
}

/** @private */
Float.exactArithmetic = function() {
  var zero = BigInt(0);
  var one = BigInt(1);
  var two = BigInt(2);
  var tens = [one];
  var powerOfTen = function(n) {
    while (tens.length <= n) {
      tens.push(tens[tens.length - 1] * BigInt(10));
    }
    return tens[n];
  };
  var powerOfTwo = function(n) {
    return one << BigInt(n);
  };
  var bitLength = function(n) {
    return n.toString(2).length;
  };
  /**
   * Returns the number of <code>format</code> nearest <code>numerator / denominator</code> (positive BigInts), half to even, subnormals included
   * and Infinity from the first power of two beyond the format, as IEEE 754 and Java's FloatingDecimal round a decimal to a float or a double,
   * in one rounding.
   */
  var roundToBinary = function(numerator, denominator, format) {
    // the exponent b of the leading bit: 2^b <= numerator / denominator < 2^(b + 1)
    var b = bitLength(numerator) - bitLength(denominator);
    if (numerator * powerOfTwo(Math.max(-b, 0)) < denominator * powerOfTwo(Math.max(b, 0))) {
      b--;
    }
    if (b > format.maximumExponent) {
      return Infinity;
    }
    // the exponent of the last significand bit: all the significand bits for a normal number, a subnormal's last bit is the smallest unit
    var unit = Math.max(b - (format.significandBits - 1), format.minimumUnit);
    var scaledNumerator = numerator * powerOfTwo(Math.max(-unit, 0));
    var scaledDenominator = denominator * powerOfTwo(Math.max(unit, 0));
    var significand = scaledNumerator / scaledDenominator;
    var twiceRemainder = (scaledNumerator - significand * scaledDenominator) * two;
    if (twiceRemainder > scaledDenominator || twiceRemainder === scaledDenominator && significand % two === one) {
      significand += one;
    }
    // at most 2^(significand bits) times 2^unit, exact in a double; one power beyond the format becomes Infinity
    return format.round(Number(significand) * Math.pow(2, unit));
  };
  return { zero: zero, one: one, two: two, powerOfTen: powerOfTen, powerOfTwo: powerOfTwo, bitLength: bitLength,
           roundToBinary: roundToBinary };
}

/**
 * The two binary formats <code>Float.parseNumber</code> reads a number into: the significand bits, the smallest unit and the largest exponent
 * of the format, the decimal exponent of the first power of ten beyond it (above: Infinity) and below its half unit (under: 0), the same
 * for a hexadecimal number's leading bit, and how the number is rounded to the format (a float is the double's <code>Math.fround</code>).
 * @private
 */
Float.formats = {
  float: {
    significandBits: 24, minimumUnit: -149, maximumExponent: 127,
    decimalOverflow: 38, decimalUnderflow: -46, binaryOverflow: 128, binaryUnderflow: -151,
    round: function(value) { return Math.fround(value); }
  },
  double: {
    significandBits: 53, minimumUnit: -1074, maximumExponent: 1023,
    decimalOverflow: 308, decimalUnderflow: -325, binaryOverflow: 1024, binaryUnderflow: -1076,
    round: function(value) { return value; }
  }
};

/**
 * Returns the string Java's <code>Float.toString</code> gives for the float nearest <code>value</code>, as OpenJDK 19 and later print
 * it: the decimal <i>d</i> of the fewest digits that rounds to the float (the closest one to the float among them, the even one of two;
 * when one digit is enough, the closest among the decimals of one or two digits), in plain notation from 10^-3 up to but not
 * including 10^7 (<code>100.0</code>, <code>0.001</code>, at least one digit after the point), else in computerized scientific
 * notation (<code>1.0E-5</code>, <code>1.0E7</code>, <code>1.4E-45</code>); <code>NaN</code>, <code>Infinity</code>,
 * <code>-Infinity</code>, <code>0.0</code> and <code>-0.0</code> as they are.
 * Adapted from java.lang.Float.toString(float) (OpenJDK 21, its javadoc) and jdk.internal.math.FloatToDecimal
 * @param {number} value
 * @return {string}
 */
Float.toString = function(value) {
  var x = Math.fround(value);
  if (x !== x) {
    return "NaN";
  } else if (x === Infinity || x === -Infinity) {
    return x > 0 ? "Infinity" : "-Infinity";
  } else if (x === 0) {
    return 1 / x < 0 ? "-0.0" : "0.0";
  }
  var exact = Float.exact();
  var sign = x < 0 ? "-" : "";
  var bits = Float.floatToIntBits(Math.abs(x));
  var biasedExponent = bits >>> 23;
  // x = significand * 2^exponent
  var significand = biasedExponent === 0 ? bits : (bits & 0x7fffff) + 0x800000;
  var exponent = biasedExponent === 0 ? -149 : biasedExponent - 150;
  // The decimals that round to x lie between the midpoints with its two neighbours, counted in units of 2^(exponent - 2): the
  // neighbour below a normal power of two is half as far. A midpoint itself rounds to x when its significand is even
  var center = BigInt(4 * significand);
  var low = BigInt(4 * significand - (significand === 0x800000 && biasedExponent > 1 ? 1 : 2));
  var high = BigInt(4 * significand + 2);
  var inclusive = significand % 2 === 0;
  var unitExponent = exponent - 2;
  // Returns [least, greatest, nearest] multiplier c of 10^q such that c * 10^q rounds to x, nearest the multiplier closest to x
  // (the even one of two); least > greatest when no multiple of 10^q rounds to x
  var multipliers = function(q) {
    var scale = exact.powerOfTen(Math.max(q, 0)) * exact.powerOfTwo(Math.max(-unitExponent, 0));
    var units = exact.powerOfTen(Math.max(-q, 0)) * exact.powerOfTwo(Math.max(unitExponent, 0));
    var lowUnits = low * units;
    var least = lowUnits / scale;
    if (least * scale < lowUnits || !inclusive && least * scale === lowUnits) {
      least += exact.one;
    }
    var highUnits = high * units;
    var greatest = highUnits / scale;
    if (!inclusive && greatest * scale === highUnits) {
      greatest -= exact.one;
    }
    var centerUnits = center * units;
    var nearest = centerUnits / scale;
    var twiceRemainder = (centerUnits - nearest * scale) * exact.two;
    if (twiceRemainder > scale || twiceRemainder === scale && nearest % exact.two === exact.one) {
      nearest += exact.one;
    }
    return [least, greatest, nearest < least ? least : (nearest > greatest ? greatest : nearest)];
  };
  // the greatest q such that a multiple of 10^q rounds to x: its decimals have the fewest digits; Math.log10 may be one off
  var q = Math.floor(Math.log10(Math.abs(x))) + 2;
  var range = multipliers(q);
  while (range[0] > range[1]) {
    range = multipliers(--q);
  }
  var chosen = range[2];
  if (range[1] < BigInt(10)) {
    // One digit is enough: the closest decimal of one or two digits. Those from 10^q up are multiples of 10^(q - 1); when 10^q
    // itself rounds to x, those below it are multiples of 10^(q - 2) less than 100 * 10^(q - 2) (9.8E-45, not 1.0E-44). R never
    // reaches 10^(q + 1), nor 10^(q - 1)
    var tens = multipliers(q - 1);
    var hundreds = multipliers(q - 2);
    var hundredsGreatest = hundreds[1] < BigInt(99) ? hundreds[1] : BigInt(99);
    chosen = tens[2];
    // Compares the distances to x of multiplier * 10^(q - 2 + tensDigit), all times 10^max(2 - q, 0) * 2^max(-unitExponent, 0), which
    // makes them integers
    var xScaled = center * exact.powerOfTwo(Math.max(unitExponent, 0)) * exact.powerOfTen(Math.max(2 - q, 0));
    var distance = function(multiplier, tensDigit) {
      var scaled = multiplier * exact.powerOfTen(tensDigit + Math.max(q - 2, 0)) * exact.powerOfTwo(Math.max(-unitExponent, 0));
      return scaled > xScaled ? scaled - xScaled : xScaled - scaled;
    };
    if (hundreds[0] <= hundredsGreatest) {
      var below = hundreds[2] > hundredsGreatest ? hundredsGreatest : hundreds[2];
      if (distance(below, 0) < distance(tens[2], 1)) {
        chosen = below;
        q -= 2;
      } else {
        q -= 1;
      }
    } else {
      q -= 1;
    }
  }
  var digits = chosen.toString();
  while (digits.length > 1 && digits.charAt(digits.length - 1) === "0") {
    digits = digits.substring(0, digits.length - 1);
    q++;
  }
  // d = 0.digits * 10^(point)
  var point = q + digits.length;
  var zeros = function(count) {
    var text = "";
    while (text.length < count) {
      text += "0";
    }
    return text;
  };
  if (point >= -2 && point <= 7) {
    if (point <= 0) {
      return sign + "0." + zeros(-point) + digits;
    } else if (point >= digits.length) {
      return sign + digits + zeros(point - digits.length) + ".0";
    } else {
      return sign + digits.substring(0, point) + "." + digits.substring(point);
    }
  } else {
    return sign + digits.charAt(0) + "." + (digits.length > 1 ? digits.substring(1) : "0") + "E" + (point - 1);
  }
}

/**
 * Returns the number Java's <code>Float.parseFloat</code> and <code>Double.parseDouble</code> read from <code>text</code>, as the float or the double
 * <code>format</code> says: the text without the characters up to U+0020 at
 * its ends (String.trim), an optional sign, then <code>NaN</code>, <code>Infinity</code>, a decimal number (digits with at most one
 * point, at least one digit, an optional exponent <code>e</code> or <code>E</code> with an optional sign) or a hexadecimal one
 * (<code>0x</code> or <code>0X</code>, hexadecimal digits with at most one point, a binary exponent <code>p</code> or <code>P</code>),
 * then an optional <code>f</code>, <code>F</code>, <code>d</code> or <code>D</code>. The number is rounded once to the nearest number of the
 * format, half to even, as Java rounds it (a float is not rounded to a double first). Anything else throws Java's NumberFormatException: "empty String",
 * "multiple points" for a second point among the digits, else <code>For input string: "&lt;the trimmed text&gt;"</code>; a null text
 * Java's NullPointerException, a TypeError.
 * Adapted from java.lang.Float.parseFloat(String), java.lang.Double.parseDouble(String) and
 * jdk.internal.math.FloatingDecimal.readJavaFormatString and parseHexString (OpenJDK 21)
 * @private
 * @param {string} text
 * @param {Object} format Float.formats.float or Float.formats.double
 * @return {number}
 */
Float.parseNumber = function(text, format) {
  if (text == null) {
    throw new TypeError('Cannot invoke "String.trim()" because "in" is null');
  }
  var exact = Float.exact();
  var trimmed = JavaString.trim(text);
  if (trimmed.length === 0) {
    throw new NumberFormatException("empty String");
  }
  var invalid = function() {
    return new NumberFormatException("For input string: \"" + trimmed + "\"");
  };
  var negative = trimmed.charAt(0) === "-";
  var start = negative || trimmed.charAt(0) === "+" ? 1 : 0;
  var unsigned = trimmed.substring(start);
  var signed = function(magnitude) {
    return negative ? -magnitude : magnitude;
  };
  if (unsigned.charAt(0) === "N" || unsigned.charAt(0) === "I") {
    if (unsigned === "NaN") {
      return NaN;
    } else if (unsigned === "Infinity") {
      return signed(Infinity);
    }
    throw invalid();
  } else if (/^0[xX]/.test(unsigned)) {
    var hexadecimal = /^[+-]?0[xX](?:([0-9a-fA-F]+)\.?|([0-9a-fA-F]*)\.([0-9a-fA-F]+))[pP]([+-]?)([0-9]+)[fFdD]?$/.exec(trimmed);
    if (hexadecimal == null) {
      throw invalid();
    }
    var fraction = hexadecimal[3] !== undefined ? hexadecimal[3] : "";
    var hexadecimalDigits = (hexadecimal[1] !== undefined ? hexadecimal[1] : hexadecimal[2]) + fraction;
    var hexadecimalValue = BigInt("0x" + hexadecimalDigits);
    if (hexadecimalValue === exact.zero) {
      return signed(0);
    }
    var binaryDigits = hexadecimal[5].replace(/^0+(?=.)/, "");
    // an exponent beyond an int (Integer.parseInt refuses it): Infinity or 0, whatever the significand
    if (binaryDigits.length > 10 || Number(binaryDigits) > 2147483647) {
      return signed(hexadecimal[4] === "-" ? 0 : Infinity);
    }
    var binaryExponent = (hexadecimal[4] === "-" ? -Number(binaryDigits) : Number(binaryDigits)) - 4 * fraction.length;
    // the exponent of the leading bit, beyond the format: Infinity above its largest power of two, 0 below its half unit
    var leadingBit = exact.bitLength(hexadecimalValue) - 1 + binaryExponent;
    if (leadingBit > format.binaryOverflow) {
      return signed(Infinity);
    } else if (leadingBit < format.binaryUnderflow) {
      return signed(0);
    }
    return signed(exact.roundToBinary(hexadecimalValue * exact.powerOfTwo(Math.max(binaryExponent, 0)),
        exact.powerOfTwo(Math.max(-binaryExponent, 0)), format));
  }
  // readJavaFormatString reads the digits and points first, and throws at the second point
  var digitsAndPoints = /^[0-9.]*/.exec(unsigned)[0];
  if (digitsAndPoints.indexOf(".") !== digitsAndPoints.lastIndexOf(".")) {
    throw new NumberFormatException("multiple points");
  }
  var decimal = /^([0-9]*)(?:\.([0-9]*))?(?:[eE]([+-]?)([0-9]+))?[fFdD]?$/.exec(unsigned);
  if (decimal == null || decimal[1].length === 0 && (decimal[2] === undefined || decimal[2].length === 0)) {
    throw invalid();
  }
  var fractionDigits = decimal[2] !== undefined ? decimal[2] : "";
  var digits = (decimal[1] + fractionDigits).replace(/^0+/, "");
  if (digits.length === 0) {
    return signed(0);
  }
  var exponentDigits = decimal[4] !== undefined ? decimal[4].replace(/^0+(?=.)/, "") : "0";
  // an exponent of more than 10 digits puts every number Java reads beyond the floats (as readJavaFormatString's expLimit does)
  var decimalExponent = exponentDigits.length > 10 ? 1E10 : Number(exponentDigits);
  // the number is digits * 10^power, its leading digit of weight 10^(power + digits.length - 1)
  var power = (decimal[3] === "-" ? -decimalExponent : decimalExponent) - fractionDigits.length;
  var leadingDigit = power + digits.length - 1;
  if (leadingDigit > format.decimalOverflow) {
    // beyond the largest number of the format and its half unit (10^39 and more for a float): Infinity
    return signed(Infinity);
  } else if (leadingDigit < format.decimalUnderflow) {
    // under half of the smallest number of the format (below 10^-46 for a float): 0
    return signed(0);
  }
  var digitsValue = BigInt(digits);
  return signed(exact.roundToBinary(digitsValue * exact.powerOfTen(Math.max(power, 0)), exact.powerOfTen(Math.max(-power, 0)), format));
}

/**
 * Returns the float Java's <code>Float.parseFloat</code> reads from <code>text</code> (see <code>Float.parseNumber</code>): rounded once to the
 * nearest float, or Java's NumberFormatException for a text that is not a number, Java's NullPointerException (a TypeError) for a null one.
 * Adapted from java.lang.Float.parseFloat(String)
 * @param {string} text
 * @return {number}
 */
Float.parseFloat = function(text) {
  return Float.parseNumber(text, Float.formats.float);
}


/**
 * Returns a copy of <code>values</code> as the floats Java's <code>float []</code> holds: a new array of the elements rounded to floats
 * (<code>-0</code> and <code>NaN</code> are floats and stay), where <code>toFloatArray</code> keeps the array itself when it holds floats
 * already. A null array throws a TypeError, as Java's NullPointerException.
 * @param {number[]} values
 * @return {number[]}
 */
Float.copyOf = function(values) {
  return values.map(function(value) {
    return Math.fround(value);
  });
}

/**
 * Returns a copy of <code>values</code> as the floats Java's <code>float [][]</code> holds: a new array of new rows of the elements rounded to
 * floats, as <code>copyOf</code> does one row. A null array throws a TypeError.
 * @param {number[][]} values
 * @return {number[][]}
 */
Float.copyOf2D = function(values) {
  return values.map(Float.copyOf);
}

/**
 * Returns <code>values</code> as the floats Java's <code>float []</code> holds: the array itself when every element already is a float
 * (Java keeps the caller's reference where it does not copy), otherwise a copy of the elements rounded to floats (<code>-0</code> and
 * <code>NaN</code> are floats and stay). A null array throws a TypeError, as Java's NullPointerException.
 * @param {number[]} values
 * @return {number[]}
 */
Float.toFloatArray = function(values) {
  var rounded = Float.copyOf(values);
  return values.every(function(value, i) {
    return Object.is(value, rounded[i]);
  }) ? values : rounded;
}

/**
 * Returns <code>values</code> as the floats Java's <code>float [][]</code> holds: the array itself when every element already is a
 * float, otherwise a copy of the elements rounded to floats (the rows are copied too). A null array throws a TypeError.
 * @param {number[][]} values
 * @return {number[][]}
 */
Float.toFloatArray2D = function(values) {
  var rounded = Float.copyOf2D(values);
  return values.every(function(row, i) {
    return row.every(function(value, j) {
      return Object.is(value, rounded[i][j]);
    });
  }) ? values : rounded;
}

/**
 * Returns <code>value</code> as Java unboxes a <code>Float</code> (<code>floatValue()</code>): a null one throws the
 * NullPointerException OpenJDK 21 gives, <code>because</code> being what its helpful message names (<code>"this.x"</code>, or
 * <code>the return value of "Class.method()"</code>).
 * @param {number|null} value
 * @param {string} because
 * @return {number}
 */
Float.unbox = function(value, because) {
  if (value == null) {
    throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because ' + because + ' is null');
  }
  return value;
}

/**
 * Returns <code>value</code> as Java unboxes a <code>Boolean</code> (<code>booleanValue()</code>): a null one throws the
 * NullPointerException OpenJDK 21 gives, <code>because</code> being what its helpful message names.
 * @param {boolean|null} value
 * @param {string} because
 * @return {boolean}
 */
Boolean.unbox = function(value, because) {
  if (value == null) {
    throw new TypeError('Cannot invoke "java.lang.Boolean.booleanValue()" because ' + because + ' is null');
  }
  return value;
}


/**
 * The digit of the char <code>c</code> (a one-character string) in the given radix as Java's <code>Character.digit(char, int)</code>
 * gives it, or -1: an ASCII digit or Latin letter (a and A are 10, ...), a fullwidth Latin letter (U+FF21 to U+FF3A, U+FF41 to
 * U+FF5A), or a decimal digit of another script (the general category Nd, its value counted in its run of ten), when below
 * <code>radix</code>. The parse bridges below read their digits with it, as Java's do.
 * Adapted from java.lang.Character.digit(char, int) (OpenJDK 21)
 * @param {string} c
 * @param {number} radix
 * @return {number}
 * @ignore
 */
function characterDigit(c, radix) {
  var code = c.charCodeAt(0);
  var digit = -1;
  if (code >= 0x30 && code <= 0x39) {
    digit = code - 0x30;
  } else if (code >= 0x41 && code <= 0x5A || code >= 0x61 && code <= 0x7A) {
    digit = (code | 0x20) - 0x61 + 10;
  } else if (code >= 0xFF21 && code <= 0xFF3A) {
    digit = code - 0xFF21 + 10;
  } else if (code >= 0xFF41 && code <= 0xFF5A) {
    digit = code - 0xFF41 + 10;
  } else if (characterDigit.isDecimal(c)) {
    // Unicode assigns the decimal digits of a script in runs of ten, from 0 to 9
    var first = code;
    while (characterDigit.isDecimal(String.fromCharCode(first - 1))) {
      first--;
    }
    digit = (code - first) % 10;
  }
  return digit < radix ? digit : -1;
}

/**
 * Returns <code>true</code> when the char <code>c</code> is a decimal digit of Unicode (the general category Nd), as Java's
 * <code>Character.isDigit(char)</code>. Its RegExp, <code>\p{Nd}</code> with the <code>u</code> flag (ES2018), is built at the
 * first call, so that an older engine still parses and loads the core and fails only there (docs/TYPING.md).
 * @param {string} c
 * @return {boolean}
 * @ignore
 */
characterDigit.isDecimal = function(c) {
  if (characterDigit.DECIMAL === undefined) {
    characterDigit.DECIMAL = new RegExp("^\\p{Nd}$", "u");
  }
  return characterDigit.DECIMAL.test(c);
}

/**
 * Returns the BigInt Java's <code>Integer.parseInt(text, radix)</code> or <code>Long.parseLong(text, radix)</code> reads from
 * <code>text</code>, when it lies within [<code>min</code>, <code>max</code>]: an optional sign, then at least one digit
 * (characterDigit, so a decimal digit of any script). Anything else throws Java's NumberFormatException, <code>For input string:
 * "&lt;text&gt;"</code> followed by <code>under radix &lt;radix&gt;</code> when the radix is not 10.
 * @ignore
 */
function parseJavaInteger(text, radix, min, max) {
  if (text == null) {
    throw new NumberFormatException("Cannot parse null string: null");
  }
  var negative = text.charAt(0) === "-";
  var start = negative || text.charAt(0) === "+" ? 1 : 0;
  var value = BigInt(0);
  var bigRadix = BigInt(radix);
  for (var i = start; i < text.length; i++) {
    var digit = characterDigit(text.charAt(i), radix);
    if (digit < 0) {
      break;
    }
    value = value * bigRadix + BigInt(digit);
  }
  value = negative ? -value : value;
  if (start === text.length || i < text.length || value < min || value > max) {
    throw new NumberFormatException("For input string: \"" + text + "\"" + (radix === 10 ? "" : " under radix " + radix));
  }
  return value;
}

/**
 * The parse of java.lang.Integer (src/core.js).
 * @class
 * @ignore
 */
var Integer = {}

/**
 * Returns the int Java's <code>Integer.parseInt(text, radix)</code> reads (radix 10 when omitted): an optional sign, then digits of
 * the radix (ASCII or of any script, as <code>Character.digit</code>), within [-2^31, 2^31 - 1]; anything else, spaces included,
 * throws its NumberFormatException with Java's message, where JavaScript's <code>parseInt</code> reads what it can.
 * Adapted from java.lang.Integer.parseInt(String, int) (OpenJDK 21)
 * @param {string} text
 * @param {number} [radix]
 * @return {number}
 */
Integer.parseInt = function(text, radix) {
  return Number(parseJavaInteger(text, radix === undefined ? 10 : radix, BigInt(-2147483648), BigInt(2147483647)));
}

/**
 * Returns <code>value</code> as Java unboxes an <code>Integer</code> (<code>intValue()</code>): a null one throws the
 * NullPointerException OpenJDK 21 gives, <code>because</code> being what its helpful message names.
 * @param {number|null} value
 * @param {string} because
 * @return {number}
 */
Integer.unbox = function(value, because) {
  if (value == null) {
    throw new TypeError('Cannot invoke "java.lang.Integer.intValue()" because ' + because + ' is null');
  }
  return value;
}

/**
 * The parse of java.lang.Long (src/core.js).
 * @class
 * @ignore
 */
var Long = {}

/**
 * Returns the long Java's <code>Long.parseLong(text, radix)</code> reads (radix 10 when omitted), as Integer.parseInt within
 * [-2^63, 2^63 - 1], as a number: exact up to 2^53, the nearest double beyond, as every Java long the core holds.
 * Adapted from java.lang.Long.parseLong(String, int) (OpenJDK 21)
 * @param {string} text
 * @param {number} [radix]
 * @return {number}
 */
Long.parseLong = function(text, radix) {
  return Number(Long.parse(text, radix));
}

/**
 * Returns <code>(int)Long.parseLong(text, radix)</code>: the low 32 bits of the long, as a signed int, exact whatever the long (a
 * number holds a long exactly only up to 2^53).
 * @param {string} text
 * @param {number} [radix]
 * @return {number}
 */
Long.parseLongToInt = function(text, radix) {
  return Number(BigInt.asIntN(32, Long.parse(text, radix)));
}

/** @ignore */
Long.parse = function(text, radix) {
  return parseJavaInteger(text, radix === undefined ? 10 : radix, -(BigInt(1) << BigInt(63)), (BigInt(1) << BigInt(63)) - BigInt(1));
}

/**
 * The parse of java.math.BigDecimal (src/core.js), whose values the JS edition holds as Big (big.js), which keeps no scale.
 * @class
 * @ignore
 */
var BigDecimal = {}

/**
 * Returns the value of <code>new BigDecimal(text)</code> as a Big, or throws the NumberFormatException Java's constructor throws,
 * with its message: an optional sign, digits (ASCII or of any script, <code>Character.isDigit</code>) with at most one point, then
 * an optional exponent (<code>e</code> or <code>E</code>, an optional sign, digits) whose scale stays within an int, as Java reads
 * them, where Big.js refuses a leading <code>+</code> and the digits of other scripts and throws its own Error. Java's two loops
 * are kept: up to 18 characters after the sign, a character that is not a digit, a point or an exponent mark is named in the
 * message, beyond it is not; a text that ends inside the exponent, or is empty, gives Java's NumberFormatException without a message
 * whose cause is the ArrayIndexOutOfBoundsException of its array read. Zero has no sign, as in Java.
 * Adapted from java.math.BigDecimal(char[], int, int, MathContext) and BigDecimal.parseExp (OpenJDK 21)
 * @param {string} text
 * @return {Big}
 */
BigDecimal.parse = function(text) {
  // Java reads the text as a char[]: past its end, the ArrayIndexOutOfBoundsException becomes the cause of a NumberFormatException
  var arrayRead = function(index) {
    try {
      Objects.checkArrayIndex(index, text.length);
    } catch (ex) {
      var exception = new NumberFormatException();
      exception.cause = ex;
      throw exception;
    }
    return text.charAt(index);
  };
  var offset = 0;
  var length = text.length;
  var negative = arrayRead(0) === "-";
  if (negative || text.charAt(0) === "+") {
    offset++;
    length--;
  }
  var compact = length <= 18;
  var digits = "";
  var scale = 0;
  var point = false;
  var exponent = 0;
  for (; length > 0; offset++, length--) {
    var c = text.charAt(offset);
    var digit = characterDigit.isDecimal(c) ? characterDigit(c, 10) : -1;
    if (digit >= 0) {
      digits += digit;
      scale += point ? 1 : 0;
    } else if (c === ".") {
      if (point) {
        throw new NumberFormatException("Character array contains more than one decimal point.");
      }
      point = true;
    } else if (c === "e" || c === "E") {
      exponent = BigDecimal.parseExponent(text, offset, length, arrayRead);
      break;
    } else if (compact) {
      throw new NumberFormatException("Character " + c + " is neither a decimal digit number, decimal point, nor \"e\" notation exponential mark.");
    } else {
      throw new NumberFormatException("Character array is missing \"e\" notation exponential mark.");
    }
  }
  if (digits.length === 0) {
    throw new NumberFormatException("No digits found.");
  }
  scale -= exponent;
  if (scale > 2147483647 || scale < -2147483648) {
    throw new NumberFormatException("Exponent overflow.");
  }
  var unscaled = digits.replace(/^0+(?=.)/, "");
  return new Big((negative && unscaled !== "0" ? "-" : "") + unscaled + "e" + -scale);
}

/** @ignore */
BigDecimal.parseExponent = function(text, offset, length, arrayRead) {
  offset++;
  var c = arrayRead(offset);
  length--;
  var negative = c === "-";
  if (negative || c === "+") {
    offset++;
    c = arrayRead(offset);
    length--;
  }
  // leading zeros skipped while more than 10 characters are left: 11 digits or more after them are too many
  while (length > 10 && characterDigit(c, 10) === 0) {
    offset++;
    c = arrayRead(offset);
    length--;
  }
  if (length > 10) {
    throw new NumberFormatException("Too many nonzero exponent digits.");
  }
  var exponent = 0;
  for (;; length--) {
    var digit = characterDigit(c, 10);
    if (digit < 0) {
      throw new NumberFormatException("Not a digit.");
    }
    exponent = exponent * 10 + digit;
    if (length === 1) {
      break;
    }
    offset++;
    c = arrayRead(offset);
  }
  return negative ? -exponent : exponent;
}


/**
 * The paths Java builds by appending a <code>Rectangle2D.Float</code> or an <code>Ellipse2D.Float</code> through its path iterator,
 * transformed or not, to a <code>GeneralPath</code>: java.awt.geom's <code>RectIterator</code> and <code>EllipseIterator</code> compute
 * each point of their segments as a float (<code>currentSegment(float[])</code>: the corner plus the size, in floats, for a rectangle;
 * <code>(float)(x + ctrl * w)</code> for an ellipse's curves) before the transform, the transform's result is a float again, and the
 * <code>GeneralPath</code>, a <code>Path2D.Float</code>, stores floats. geom.js (the page library, unchanged) does all three in doubles.
 * Each returns a geom.js <code>GeneralPath</code> holding Java's float points, an empty one for a negative width or height (the
 * iterators are done at once then: <code>w &lt; 0 || h &lt; 0</code>). <code>spanningRectangle</code> returns the
 * <code>Rectangle2D.Float</code> itself that Java builds from two corners, its four fields floats as Java stores them.
 * <code>createTransformedShape</code> turns a path of float points as <code>Path2D.Float.createTransformedShape</code> does.
 * Adapted from java.awt.geom.RectIterator, java.awt.geom.EllipseIterator, java.awt.geom.Path2D.Float.append,
 * java.awt.geom.Rectangle2D.add, java.awt.geom.Rectangle2D.Float.setRect and java.awt.geom.Path2D.createTransformedShape (OpenJDK 21)
 * @class
 * @ignore
 */
var Path2DFloat = {}

/**
 * Returns the float points <code>coordinates</code> (x, y pairs, already floats) through <code>transform</code> (or as they are when it
 * is null), each rounded to a float, as <code>AffineTransform.transform(float[], int, float[], int, int)</code> gives them. The array is
 * changed in place and returned.
 * @param {number[]} coordinates
 * @param {java.awt.geom.AffineTransform} transform  or null
 * @return {number[]}
 */
Path2DFloat.transformed = function(coordinates, transform) {
  if (transform != null) {
    transform.transform$double_A$int$double_A$int$int(coordinates, 0, coordinates, 0, coordinates.length / 2);
  }
  for (var i = 0; i < coordinates.length; i++) {
    coordinates[i] = Math.fround(coordinates[i]);
  }
  return coordinates;
}

/**
 * Returns the path of <code>new Rectangle2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>
 * to a new <code>GeneralPath</code>: a move to the corner, four lines (the last one back to the corner) and a close.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {java.awt.geom.AffineTransform} transform  or null
 * @return {java.awt.geom.GeneralPath}
 */
Path2DFloat.rectangle = function(x, y, width, height, transform) {
  var w = Math.fround(width);
  var h = Math.fround(height);
  if (w < 0 || h < 0) {
    // RectIterator: index = 6, no segment
    return new java.awt.geom.GeneralPath();
  }
  var left = Math.fround(x);
  var top = Math.fround(y);
  var right = Math.fround(left + w);
  var bottom = Math.fround(top + h);
  var points = Path2DFloat.transformed([left, top, right, top, right, bottom, left, bottom, left, top], transform);
  var path = new java.awt.geom.GeneralPath();
  path.moveTo(points[0], points[1]);
  for (var i = 2; i < points.length; i += 2) {
    path.lineTo(points[i], points[i + 1]);
  }
  path.closePath();
  return path;
}

/**
 * Returns the rectangle Java builds from the corners (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>), each a
 * float, as <code>new Rectangle2D.Float(x0, y0, 0, 0)</code> then <code>add(x1, y1)</code>: <code>Rectangle2D.add</code> takes the
 * least and the greatest abscissa and ordinate and calls <code>setRect(x1, y1, x2 - x1, y2 - y1)</code>, and
 * <code>Rectangle2D.Float.setRect(double, double, double, double)</code> stores <code>(float)</code> of each value, so the width and
 * the height are rounded to floats and the far sides may differ from the corner given. geom.js's <code>setRect</code> stores the doubles.
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 * @return {java.awt.geom.Rectangle2D.Float}
 */
Path2DFloat.spanningRectangle = function(x0, y0, x1, y1) {
  // Java's parameters are floats; Math.min and Math.max treat -0 and NaN as Java's do (getMaxX() of the empty rectangle is x0 + 0)
  var left = Math.fround(x0);
  var top = Math.fround(y0);
  var right = Math.fround(x1);
  var bottom = Math.fround(y1);
  var minX = Math.min(left, right);
  var minY = Math.min(top, bottom);
  var maxX = Math.max(left + 0, right);
  var maxY = Math.max(top + 0, bottom);
  return new java.awt.geom.Rectangle2D.Float(Math.fround(minX), Math.fround(minY), Math.fround(maxX - minX), Math.fround(maxY - minY));
}

/**
 * The control points of the four cubic curves of <code>EllipseIterator</code>, as fractions of the width and the height, built from its
 * <code>CtrlVal</code> as OpenJDK 21's <code>pcv</code> and <code>ncv</code> are.
 * @private
 */
Path2DFloat.ELLIPSE_CONTROL_POINTS = (function() {
  var control = 0.5522847498307933;
  var pcv = 0.5 + control * 0.5;
  var ncv = 0.5 - control * 0.5;
  return [[1.0, pcv, pcv, 1.0, 0.5, 1.0], [ncv, 1.0, 0.0, pcv, 0.0, 0.5], [0.0, ncv, ncv, 0.0, 0.5, 0.0], [pcv, 0.0, 1.0, ncv, 1.0, 0.5]];
})();

/**
 * Returns the path of <code>new Ellipse2D.Float(x, y, width, height)</code> appended through <code>getPathIterator(transform)</code>
 * to a new <code>GeneralPath</code>: a move to its right end, four cubic curves and a close.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {java.awt.geom.AffineTransform} transform  or null
 * @return {java.awt.geom.GeneralPath}
 */
Path2DFloat.ellipse = function(x, y, width, height, transform) {
  var w = Math.fround(width);
  var h = Math.fround(height);
  if (w < 0 || h < 0) {
    // EllipseIterator: index = 6, no segment
    return new java.awt.geom.GeneralPath();
  }
  var left = Math.fround(x);
  var top = Math.fround(y);
  var curvePoints = function(fractions) {
    var coordinates = [];
    for (var i = 0; i < fractions.length; i += 2) {
      coordinates.push(Math.fround(left + fractions[i] * w), Math.fround(top + fractions[i + 1] * h));
    }
    return Path2DFloat.transformed(coordinates, transform);
  };
  var controlPoints = Path2DFloat.ELLIPSE_CONTROL_POINTS;
  var path = new java.awt.geom.GeneralPath();
  var start = curvePoints([controlPoints[3][4], controlPoints[3][5]]);
  path.moveTo(start[0], start[1]);
  for (var i = 0; i < controlPoints.length; i++) {
    var points = curvePoints(controlPoints[i]);
    path.curveTo(points[0], points[1], points[2], points[3], points[4], points[5]);
  }
  path.closePath();
  return path;
}

/**
 * Returns <code>path.createTransformedShape(transform)</code> of a <code>GeneralPath</code> whose points are floats, as Java's
 * <code>Path2D.Float</code> gives it: a new path of the same winding rule and segments, each point through <code>transform</code> (or as
 * it is when it is null) rounded to a float, as <code>AffineTransform.transform(float[], int, float[], int, int)</code> stores it.
 * geom.js's own <code>createTransformedShape</code> keeps the doubles. <code>path</code> is unchanged.
 * Adapted from java.awt.geom.Path2D.createTransformedShape and Path2D.Float.transform (OpenJDK 21)
 * @param {java.awt.geom.GeneralPath} path
 * @param {java.awt.geom.AffineTransform} transform  or null
 * @return {java.awt.geom.GeneralPath}
 */
Path2DFloat.createTransformedShape = function(path, transform) {
  var result = new java.awt.geom.GeneralPath(path.getWindingRule());
  var coordinates = [0, 0, 0, 0, 0, 0];
  for (var it = path.getPathIterator(null); !it.isDone(); it.next()) {
    var type = it.currentSegment(coordinates);
    // the point count of each segment type: SEG_MOVETO, SEG_LINETO, SEG_QUADTO, SEG_CUBICTO, SEG_CLOSE
    var points = Path2DFloat.transformed(coordinates.slice(0, 2 * [1, 1, 2, 3, 0][type]), transform);
    if (type === java.awt.geom.PathIterator.SEG_MOVETO) {
      result.moveTo(points[0], points[1]);
    } else if (type === java.awt.geom.PathIterator.SEG_LINETO) {
      result.lineTo(points[0], points[1]);
    } else if (type === java.awt.geom.PathIterator.SEG_QUADTO) {
      result.quadTo(points[0], points[1], points[2], points[3]);
    } else if (type === java.awt.geom.PathIterator.SEG_CUBICTO) {
      result.curveTo(points[0], points[1], points[2], points[3], points[4], points[5]);
    } else {
      result.closePath();
    }
  }
  return result;
}


/**
 * Creates a TimeZone instance: a zone of the browser's zone data (<code>format</code>, an Intl.DateTimeFormat of the zone)
 * or, when <code>format</code> is null, the fixed offset <code>fixedOffset</code> in milliseconds. Use TimeZone.getTimeZone.
 * The zone never depends on the browser's own zone. Java's zone data and the browser's (ICU) may differ (docs/FORK.md, "The zone
 * bridge").
 * Adapted from java.util.TimeZone, sun.util.calendar.ZoneInfo and java.util.GregorianCalendar.computeTime
 * @param {string} id
 * @param {Intl.DateTimeFormat} format
 * @param {number} fixedOffset
 * @constructor
 * @ignore
 */
function TimeZone(id, format, fixedOffset) {
  this.id = id;
  this.format = format;
  this.fixedOffset = fixedOffset;
}

/**
 * The ids OpenJDK 21 knows (21.0.13, tzdb 2026e: TimeZone.getAvailableIDs(), which holds every id of sun.util.calendar.ZoneInfoFile,
 * its aliases and old three-letter mappings included), grouped by their area, in Java's spelling. Java knows an id only in this
 * spelling and case; the browser's zone data reads ids in any case and knows some Java does not (US/Pacific-New), so the bridge
 * asks the browser only for these.
 * @private
 */
TimeZone.JAVA_IDS = {
  "": "ACT AET AGT ART AST BET BST CAT CET CNT CST CST6CDT CTT Cuba EAT ECT EET EST EST5EDT Egypt Eire GB GB-Eire GMT "
      + "GMT0 Greenwich HST Hongkong IET IST Iceland Iran Israel JST Jamaica Japan Kwajalein Libya MET MIT MST MST7MDT "
      + "NET NST NZ NZ-CHAT Navajo PLT PNT PRC PRT PST PST8PDT Poland Portugal ROK SST Singapore Turkey UCT UTC "
      + "Universal VST W-SU WET Zulu",
  "Africa/": "Abidjan Accra Addis_Ababa Algiers Asmara Asmera Bamako Bangui Banjul Bissau Blantyre Brazzaville Bujumbura "
      + "Cairo Casablanca Ceuta Conakry Dakar Dar_es_Salaam Djibouti Douala El_Aaiun Freetown Gaborone Harare "
      + "Johannesburg Juba Kampala Khartoum Kigali Kinshasa Lagos Libreville Lome Luanda Lubumbashi Lusaka Malabo "
      + "Maputo Maseru Mbabane Mogadishu Monrovia Nairobi Ndjamena Niamey Nouakchott Ouagadougou Porto-Novo Sao_Tome "
      + "Timbuktu Tripoli Tunis Windhoek",
  "America/": "Adak Anchorage Anguilla Antigua Araguaina Argentina/Buenos_Aires Argentina/Catamarca Argentina/ComodRivadavia "
      + "Argentina/Cordoba Argentina/Jujuy Argentina/La_Rioja Argentina/Mendoza Argentina/Rio_Gallegos Argentina/Salta "
      + "Argentina/San_Juan Argentina/San_Luis Argentina/Tucuman Argentina/Ushuaia Aruba Asuncion Atikokan Atka Bahia "
      + "Bahia_Banderas Barbados Belem Belize Blanc-Sablon Boa_Vista Bogota Boise Buenos_Aires Cambridge_Bay "
      + "Campo_Grande Cancun Caracas Catamarca Cayenne Cayman Chicago Chihuahua Ciudad_Juarez Coral_Harbour Cordoba "
      + "Costa_Rica Coyhaique Creston Cuiaba Curacao Danmarkshavn Dawson Dawson_Creek Denver Detroit Dominica Edmonton "
      + "Eirunepe El_Salvador Ensenada Fort_Nelson Fort_Wayne Fortaleza Glace_Bay Godthab Goose_Bay Grand_Turk Grenada "
      + "Guadeloupe Guatemala Guayaquil Guyana Halifax Havana Hermosillo Indiana/Indianapolis Indiana/Knox "
      + "Indiana/Marengo Indiana/Petersburg Indiana/Tell_City Indiana/Vevay Indiana/Vincennes Indiana/Winamac "
      + "Indianapolis Inuvik Iqaluit Jamaica Jujuy Juneau Kentucky/Louisville Kentucky/Monticello Knox_IN Kralendijk "
      + "La_Paz Lima Los_Angeles Louisville Lower_Princes Maceio Managua Manaus Marigot Martinique Matamoros Mazatlan "
      + "Mendoza Menominee Merida Metlakatla Mexico_City Miquelon Moncton Monterrey Montevideo Montreal Montserrat "
      + "Nassau New_York Nipigon Nome Noronha North_Dakota/Beulah North_Dakota/Center North_Dakota/New_Salem Nuuk "
      + "Ojinaga Panama Pangnirtung Paramaribo Phoenix Port-au-Prince Port_of_Spain Porto_Acre Porto_Velho Puerto_Rico "
      + "Punta_Arenas Rainy_River Rankin_Inlet Recife Regina Resolute Rio_Branco Rosario Santa_Isabel Santarem Santiago "
      + "Santo_Domingo Sao_Paulo Scoresbysund Shiprock Sitka St_Barthelemy St_Johns St_Kitts St_Lucia St_Thomas "
      + "St_Vincent Swift_Current Tegucigalpa Thule Thunder_Bay Tijuana Toronto Tortola Vancouver Virgin Whitehorse "
      + "Winnipeg Yakutat Yellowknife",
  "Antarctica/": "Casey Davis DumontDUrville Macquarie Mawson McMurdo Palmer Rothera South_Pole Syowa Troll Vostok",
  "Arctic/": "Longyearbyen",
  "Asia/": "Aden Almaty Amman Anadyr Aqtau Aqtobe Ashgabat Ashkhabad Atyrau Baghdad Bahrain Baku Bangkok Barnaul Beirut "
      + "Bishkek Brunei Calcutta Chita Choibalsan Chongqing Chungking Colombo Dacca Damascus Dhaka Dili Dubai Dushanbe "
      + "Famagusta Gaza Harbin Hebron Ho_Chi_Minh Hong_Kong Hovd Irkutsk Istanbul Jakarta Jayapura Jerusalem Kabul "
      + "Kamchatka Karachi Kashgar Kathmandu Katmandu Khandyga Kolkata Krasnoyarsk Kuala_Lumpur Kuching Kuwait Macao "
      + "Macau Magadan Makassar Manila Muscat Nicosia Novokuznetsk Novosibirsk Omsk Oral Phnom_Penh Pontianak Pyongyang "
      + "Qatar Qostanay Qyzylorda Rangoon Riyadh Saigon Sakhalin Samarkand Seoul Shanghai Singapore Srednekolymsk "
      + "Taipei Tashkent Tbilisi Tehran Tel_Aviv Thimbu Thimphu Tokyo Tomsk Ujung_Pandang Ulaanbaatar Ulan_Bator Urumqi "
      + "Ust-Nera Vientiane Vladivostok Yakutsk Yangon Yekaterinburg Yerevan",
  "Atlantic/": "Azores Bermuda Canary Cape_Verde Faeroe Faroe Jan_Mayen Madeira Reykjavik South_Georgia St_Helena Stanley",
  "Australia/": "ACT Adelaide Brisbane Broken_Hill Canberra Currie Darwin Eucla Hobart LHI Lindeman Lord_Howe Melbourne NSW "
      + "North Perth Queensland South Sydney Tasmania Victoria West Yancowinna",
  "Brazil/": "Acre DeNoronha East West",
  "Canada/": "Atlantic Central Eastern Mountain Newfoundland Pacific Saskatchewan Yukon",
  "Chile/": "Continental EasterIsland",
  "Etc/": "GMT GMT+0 GMT+1 GMT+10 GMT+11 GMT+12 GMT+2 GMT+3 GMT+4 GMT+5 GMT+6 GMT+7 GMT+8 GMT+9 GMT-0 GMT-1 GMT-10 GMT-11 "
      + "GMT-12 GMT-13 GMT-14 GMT-2 GMT-3 GMT-4 GMT-5 GMT-6 GMT-7 GMT-8 GMT-9 GMT0 Greenwich UCT UTC Universal Zulu",
  "Europe/": "Amsterdam Andorra Astrakhan Athens Belfast Belgrade Berlin Bratislava Brussels Bucharest Budapest Busingen "
      + "Chisinau Copenhagen Dublin Gibraltar Guernsey Helsinki Isle_of_Man Istanbul Jersey Kaliningrad Kiev Kirov Kyiv "
      + "Lisbon Ljubljana London Luxembourg Madrid Malta Mariehamn Minsk Monaco Moscow Nicosia Oslo Paris Podgorica "
      + "Prague Riga Rome Samara San_Marino Sarajevo Saratov Simferopol Skopje Sofia Stockholm Tallinn Tirane Tiraspol "
      + "Ulyanovsk Uzhgorod Vaduz Vatican Vienna Vilnius Volgograd Warsaw Zagreb Zaporozhye Zurich",
  "Indian/": "Antananarivo Chagos Christmas Cocos Comoro Kerguelen Mahe Maldives Mauritius Mayotte Reunion",
  "Mexico/": "BajaNorte BajaSur General",
  "Pacific/": "Apia Auckland Bougainville Chatham Chuuk Easter Efate Enderbury Fakaofo Fiji Funafuti Galapagos Gambier "
      + "Guadalcanal Guam Honolulu Johnston Kanton Kiritimati Kosrae Kwajalein Majuro Marquesas Midway Nauru Niue "
      + "Norfolk Noumea Pago_Pago Palau Pitcairn Pohnpei Ponape Port_Moresby Rarotonga Saipan Samoa Tahiti Tarawa "
      + "Tongatapu Truk Wake Wallis Yap",
  "SystemV/": "AST4 AST4ADT CST6 CST6CDT EST5 EST5EDT HST10 MST7 MST7MDT PST8 PST8PDT YST9 YST9YDT",
  "US/": "Alaska Aleutian Arizona Central East-Indiana Eastern Hawaii Indiana-Starke Michigan Mountain Pacific Samoa"
};

/**
 * The ids of TimeZone.JAVA_IDS as keys, built at first use.
 * @private
 */
TimeZone.javaIds = null;

/**
 * The Intl.DateTimeFormat of each id of TimeZone.JAVA_IDS asked for (null when the browser's zone data lacks it), at most one per
 * Java id.
 * @private
 */
TimeZone.formats = Object.create(null);

/**
 * Returns the zone of the given id, as Java's TimeZone.getTimeZone(String) does: an id Java knows (TimeZone.JAVA_IDS, in its
 * own spelling and case), kept as given (an alias such as "Asia/Calcutta" included); else a custom id "GMT" followed by a sign
 * and hours, hours and minutes, or hours, minutes and seconds ("GMT+2", "GMT+0230", "GMT-2:30", "GMT+1:2:03"), a fixed offset
 * whose id is normalised as Java prints it ("GMT+02:00", "GMT-02:30", "GMT+01:02:03", "GMT+00:00" for a zero offset); else "GMT".
 * A null id throws Java's NullPointerException (a TypeError). "UTC", "GMT" and the custom ids are fixed offsets that never ask
 * the browser's zone data (Intl), so Camera.midday does not depend on it.
 * Adapted from java.util.TimeZone.getTimeZone(String) and parseCustomTimeZone (OpenJDK 21)
 * @param {string} id
 * @return {TimeZone}
 */
TimeZone.getTimeZone = function(id) {
  if (id == null) {
    throw new TypeError('Cannot invoke "String.length()" because "id" is null');
  }
  if (id === "UTC" || id === "GMT") {
    return new TimeZone(id, null, 0);
  }
  // No id Java knows parses as a custom id ("GMT" and "GMT0" have no sign), so reading it first changes nothing for them
  var custom = TimeZone.parseCustomTimeZone(id);
  if (custom !== null) {
    return custom;
  }
  var format = TimeZone.getZoneFormat(id);
  if (format !== null) {
    return new TimeZone(id, format, 0);
  }
  return new TimeZone("GMT", null, 0);
}

/**
 * Returns the Intl.DateTimeFormat of the zone <code>id</code>, or null when Java does not know the id (TimeZone.JAVA_IDS) or
 * the browser's zone data lacks it.
 * @param {string} id
 * @return {Intl.DateTimeFormat}
 * @private
 */
TimeZone.getZoneFormat = function(id) {
  if (TimeZone.javaIds === null) {
    var javaIds = Object.create(null);
    for (var area in TimeZone.JAVA_IDS) {
      var names = TimeZone.JAVA_IDS[area].split(" ");
      for (var i = 0; i < names.length; i++) {
        javaIds[area + names[i]] = true;
      }
    }
    TimeZone.javaIds = javaIds;
  }
  if (TimeZone.javaIds[id] !== true) {
    return null;
  }
  var format = TimeZone.formats[id];
  if (format === undefined) {
    try {
      format = new Intl.DateTimeFormat("en-US", {timeZone: id, calendar: "gregory", numberingSystem: "latn",
          hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
          hour: "numeric", minute: "numeric", second: "numeric"});
    } catch (ex) {
      // RangeError: a Java id the browser's zone data lacks (none in Node 24.16's): Java's zone, read here as GMT
      format = null;
    }
    TimeZone.formats[id] = format;
  }
  return format;
}

/**
 * Returns the fixed-offset zone of the custom id <code>id</code>, or null when it is not one.
 * Adapted from java.util.TimeZone.parseCustomTimeZone and sun.util.calendar.ZoneInfoFile.toCustomID (OpenJDK 21)
 * @param {string} id
 * @return {TimeZone}
 * @private
 */
TimeZone.parseCustomTimeZone = function(id) {
  var length = id.length;
  if (length < 5 || id.indexOf("GMT") !== 0) {
    return null;
  }
  var index = 3;
  var negative = false;
  var c = id.charAt(index++);
  if (c === "-") {
    negative = true;
  } else if (c !== "+") {
    return null;
  }
  var hours = 0;
  var minutes = 0;
  var num = 0;
  var countDelim = 0;
  var len = 0;
  while (index < length) {
    c = id.charAt(index++);
    if (c === ":") {
      if (countDelim > 1 || len === 0 || len > 2) {
        return null;
      }
      if (countDelim === 0) {
        hours = num;
      } else {
        minutes = num;
      }
      countDelim++;
      num = 0;
      len = 0;
      continue;
    }
    if (c < "0" || c > "9") {
      return null;
    }
    num = num * 10 + (c.charCodeAt(0) - 48);
    len++;
  }
  if (countDelim === 0) {
    if (len <= 2) {
      hours = num;
    } else if (len <= 4) {
      hours = Math.floor(num / 100);
      minutes = num % 100;
    } else {
      return null;
    }
    num = 0;
  } else if (len !== 2) {
    return null;
  } else if (countDelim === 1) {
    minutes = num;
    num = 0;
  }
  if (hours > 23 || minutes > 59 || num > 59) {
    return null;
  }
  var offset = hours * 3600 + minutes * 60 + num;
  var twoDigits = function(value) {
    return (value < 10 ? "0" : "") + value;
  };
  var customId = "GMT" + (negative ? "-" : "+") + twoDigits(hours) + ":" + twoDigits(minutes)
      + (num !== 0 ? ":" + twoDigits(num) : "");
  // 0 - x, not -x: "GMT-00:00" is offset 0, not -0, as Java's int
  return new TimeZone(customId, null, negative ? 0 - offset * 1000 : offset * 1000);
}

/**
 * Returns the milliseconds since the Epoch of the given fields read in the UTC zone, each out of its range carried into the
 * others (a month 12 is January of the next year, a day 0 the last day of the month before).
 * @param {number} year
 * @param {number} month
 * @param {number} dayOfMonth
 * @param {number} hourOfDay
 * @param {number} minute
 * @param {number} second
 * @param {number} millisecond
 * @return {number}
 * @private
 */
TimeZone.getUTCTime = function(year, month, dayOfMonth, hourOfDay, minute, second, millisecond) {
  var date = new Date(0);
  date.setUTCFullYear(year, month, dayOfMonth);
  date.setUTCHours(hourOfDay, minute, second, millisecond);
  return date.getTime();
}

/**
 * Returns the id of this zone.
 * Adapted from java.util.TimeZone.getID
 * @return {string}
 */
TimeZone.prototype.getID = function() {
  return this.id;
}

/**
 * Returns the offset of this zone from UTC at the given time in milliseconds since the Epoch, daylight saving included.
 * Adapted from java.util.TimeZone.getOffset(long)
 * @param {number} date
 * @return {number}
 */
TimeZone.prototype.getOffset = function(date) {
  if (this.format === null) {
    return this.fixedOffset;
  }
  var parts = this.format.formatToParts(date);
  var fields = {};
  for (var i = 0; i < parts.length; i++) {
    fields[parts[i].type] = parseInt(parts[i].value, 10);
  }
  var seconds = date - (((date % 1000) + 1000) % 1000);
  return TimeZone.getUTCTime(fields.year, fields.month - 1, fields.day, fields.hour, fields.minute, fields.second, 0) - seconds;
}

/**
 * Returns the milliseconds since the Epoch of the given wall time of this zone, as a lenient GregorianCalendar of this zone
 * computes it once the year, the month (0-11), the day of month, the hour of day, the minute, the second and the millisecond
 * are set: a field out of its range is carried into the others; a wall time a daylight saving change skips (in the gap) is
 * read with the offset before the change, so it moves forward by the gap, and a wall time it repeats (in the overlap) is read
 * with the offset after it, the later of the two instants. Java's rule: the offset after a change applies from the wall time
 * of the change plus that offset on.
 * Adapted from java.util.GregorianCalendar.computeTime and sun.util.calendar.ZoneInfo.getOffsetsByWall
 * @param {number} year
 * @param {number} month
 * @param {number} dayOfMonth
 * @param {number} hourOfDay
 * @param {number} minute
 * @param {number} second
 * @param {number} millisecond
 * @return {number}
 */
TimeZone.prototype.computeTime = function(year, month, dayOfMonth, hourOfDay, minute, second, millisecond) {
  var wallTime = TimeZone.getUTCTime(year, month, dayOfMonth, hourOfDay, minute, second, millisecond);
  if (this.format === null) {
    return wallTime - this.fixedOffset;
  }
  // An offset is less than a day: the offsets a day before and a day after the wall time read as UTC frame its change, if any
  var day = 24 * 3600 * 1000;
  var offsetAfter = this.getOffset(wallTime + day);
  if (this.getOffset(wallTime - offsetAfter) === offsetAfter) {
    return wallTime - offsetAfter;
  } else {
    return wallTime - this.getOffset(wallTime - day);
  }
}


/**
 * Creates an EventObject instance. A null source throws Java's IllegalArgumentException("null source"); an undefined one (a missing
 * argument included) too: a JavaScript undefined has no Java counterpart, and the core reads it as Java's null everywhere
 * (<code>== null</code>).
 * Adapted from java.util.EventObject
 * @constructor
 */
function EventObject(source) {
  if (source == null) {
    throw new IllegalArgumentException("null source");
  }
  this.source = source;
}

/**
 * Returns the source of this event.
 * @return {Object}
 */
EventObject.prototype.getSource = function() {
  return this.source;
}


/**
 * Creates a PropertyChangeEvent instance.
 * Adapted from java.beans.PropertyChangeEvent
 * @constructor
 */
function PropertyChangeEvent(source, propertyName, oldValue, newValue) {
  EventObject.call(this, source);
  this.propertyName = propertyName;
  this.newValue = newValue;
  this.oldValue = oldValue;
}
PropertyChangeEvent.prototype = Object.create(EventObject.prototype);
PropertyChangeEvent.prototype.constructor = PropertyChangeEvent;

/**
 * Returns the name of the modified property.
 * @return {string}
 */
PropertyChangeEvent.prototype.getPropertyName = function() {
  return this.propertyName;
}

/**
 * Returns the new value of the property.
 */
PropertyChangeEvent.prototype.getNewValue = function() {
  return this.newValue;
}

/**
 * Returns the old value of the property.
 */
PropertyChangeEvent.prototype.getOldValue = function() {
  return this.oldValue;
}


/**
 * Creates a PropertyChangeListenerProxy instance: a listener added for a property name, as
 * <code>PropertyChangeSupport.getPropertyChangeListeners()</code> lists it.
 * Adapted from java.beans.PropertyChangeListenerProxy
 * @constructor
 */
function PropertyChangeListenerProxy(propertyName, listener) {
  this.propertyName = propertyName;
  this.listener = listener;
}

/**
 * Returns the name of the property this proxy's listener was added for.
 * @return {string}
 */
PropertyChangeListenerProxy.prototype.getPropertyName = function() {
  return this.propertyName;
}

/**
 * Returns the listener of this proxy.
 * Adapted from java.util.EventListenerProxy.getListener()
 */
PropertyChangeListenerProxy.prototype.getListener = function() {
  return this.listener;
}

/**
 * Passes <code>event</code> to the listener of this proxy: its <code>propertyChange</code> method, or the listener itself when it
 * is a function (a listener of the page).
 * @param {PropertyChangeEvent} event
 */
PropertyChangeListenerProxy.prototype.propertyChange = function(event) {
  if (typeof (this.listener) === "function") {
    this.listener(event);
  } else {
    this.listener.propertyChange(event);
  }
}


/**
 * The keys of a <code>java.util.HashMap&lt;String, ?&gt;</code> (OpenJDK 21), as far as they tell the order of its iterator: the table of bins and the trees of
 * <code>HashMap</code> and <code>HashMap.TreeNode</code> without the values. A null key is a key (hash 0); the table is made by the first put (16 buckets, or the size
 * the copy constructor gives it); a put of a new key goes at the end of its bin, or, in a tree bin, right after its parent in the chain
 * (<code>putTreeVal</code>); a bin that already holds 8 keys doubles a table of fewer than 64 buckets and is turned into a red-black tree (the root first in the bin)
 * in a bigger one (<code>treeifyBin</code>, <code>treeify</code>, <code>moveRootToFront</code>); the table doubles when the keys outnumber three quarters of it
 * (<code>resize</code>, which splits a tree bin and turns the halves of 6 keys or fewer back into lists); a remove (<code>removeTreeNode</code>) never shrinks the
 * table and turns a tree too small back into a list. The tree orders its keys by hash, then by <code>String.compareTo</code>, then (a null key against another) as
 * <code>tieBreakOrder</code> does. The iterator walks the bins and the chain of each (<code>next</code>).
 * <code>modCount</code> counts the structural changes (a new key, a remove), as HashMap does, so that the key set of <code>keySet()</code> is fail-fast.
 * @param {Array} [copiedKeys] the keys, in iteration order, of the map this one is a copy of (<code>new HashMap(map)</code>), which sizes the table
 * @constructor
 */
function JavaHashMapKeys(copiedKeys) {
  this.table = [];
  this.count = 0;
  this.initialCapacity = 16;
  this.modCount = 0;
  if (copiedKeys !== undefined && copiedKeys.length > 0) {
    // HashMap.putMapEntries (OpenJDK 19 and later): the table of a copy is the power of two from ceil(size / 0.75) (tableSizeFor), then the keys are put one by one
    var wanted = Math.ceil(copiedKeys.length / 0.75);
    var capacity = 1;
    while (capacity < wanted) {
      capacity *= 2;
    }
    this.initialCapacity = capacity;
    for (var i = 0; i < copiedKeys.length; i++) {
      this.put(copiedKeys[i]);
    }
    this.modCount = 0;
  }
}

/**
 * Returns HashMap.hash of <code>key</code>: the String hash code spread (0 for null), as a signed int.
 * @private
 */
JavaHashMapKeys.hash = function(key) {
  var hash = key === null ? 0 : JavaString.hashCode(key);
  return (hash ^ (hash >>> 16)) | 0;
}

/**
 * Returns a node of a bin: a list node, or a tree node (<code>tree</code>) with its links.
 * @private
 */
JavaHashMapKeys.node = function(key, hash, next, tree) {
  return { key: key, hash: hash, next: next, tree: tree, prev: null, left: null, right: null, parent: null, red: false };
}

/**
 * Returns <code>compareComparables</code> of a key against another, or 0 when the tree must break the tie: <code>String.compareTo</code> of two strings,
 * and 0 when one is null (<code>comparableClassFor</code> is null for a null key, and <code>compareComparables</code> is 0 for a null other).
 * @private
 */
JavaHashMapKeys.compare = function(key, other) {
  if (key === null || other === null || key === other) {
    return 0;
  }
  return key < other ? -1 : 1;
}

/**
 * Returns the side of <code>other</code> at which a tree puts <code>key</code> (negative: left, else right): by hash, by compareTo, then
 * <code>tieBreakOrder</code>, which for two distinct keys is reached only with a null one (<code>System.identityHashCode(null)</code> is 0) and puts null first.
 * @private
 */
JavaHashMapKeys.direction = function(key, hash, other) {
  if (other.hash !== hash) {
    return other.hash > hash ? -1 : 1;
  }
  return JavaHashMapKeys.compare(key, other.key) || (key === null ? -1 : 1);
}

/** HashMap.TreeNode.rotateLeft @private */
JavaHashMapKeys.rotateLeft = function(root, p) {
  var r;
  if (p !== null && (r = p.right) !== null) {
    var rl = p.right = r.left;
    if (rl !== null) {
      rl.parent = p;
    }
    var pp = r.parent = p.parent;
    if (pp === null) {
      (root = r).red = false;
    } else if (pp.left === p) {
      pp.left = r;
    } else {
      pp.right = r;
    }
    r.left = p;
    p.parent = r;
  }
  return root;
}

/** HashMap.TreeNode.rotateRight @private */
JavaHashMapKeys.rotateRight = function(root, p) {
  var l;
  if (p !== null && (l = p.left) !== null) {
    var lr = p.left = l.right;
    if (lr !== null) {
      lr.parent = p;
    }
    var pp = l.parent = p.parent;
    if (pp === null) {
      (root = l).red = false;
    } else if (pp.right === p) {
      pp.right = l;
    } else {
      pp.left = l;
    }
    l.right = p;
    p.parent = l;
  }
  return root;
}

/** HashMap.TreeNode.balanceInsertion @private */
JavaHashMapKeys.balanceInsertion = function(root, x) {
  x.red = true;
  for (var xp, xpp, xppl, xppr;;) {
    xp = x.parent;
    if (xp === null) {
      x.red = false;
      return x;
    }
    xpp = xp.parent;
    if (!xp.red || xpp === null) {
      return root;
    }
    xppl = xpp.left;
    if (xp === xppl) {
      xppr = xpp.right;
      if (xppr !== null && xppr.red) {
        xppr.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.right) {
          root = JavaHashMapKeys.rotateLeft(root, x = xp);
          xp = x.parent;
          xpp = xp === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = JavaHashMapKeys.rotateRight(root, xpp);
          }
        }
      }
    } else {
      if (xppl !== null && xppl.red) {
        xppl.red = false;
        xp.red = false;
        xpp.red = true;
        x = xpp;
      } else {
        if (x === xp.left) {
          root = JavaHashMapKeys.rotateRight(root, x = xp);
          xp = x.parent;
          xpp = xp === null ? null : xp.parent;
        }
        if (xp !== null) {
          xp.red = false;
          if (xpp !== null) {
            xpp.red = true;
            root = JavaHashMapKeys.rotateLeft(root, xpp);
          }
        }
      }
    }
  }
}

/** HashMap.TreeNode.balanceDeletion @private */
JavaHashMapKeys.balanceDeletion = function(root, x) {
  for (var xp, xpl, xpr;;) {
    if (x === null || x === root) {
      return root;
    }
    xp = x.parent;
    if (xp === null) {
      x.red = false;
      return x;
    }
    if (x.red) {
      x.red = false;
      return root;
    }
    xpl = xp.left;
    if (xpl === x) {
      xpr = xp.right;
      if (xpr !== null && xpr.red) {
        xpr.red = false;
        xp.red = true;
        root = JavaHashMapKeys.rotateLeft(root, xp);
        xp = x.parent;
        xpr = xp === null ? null : xp.right;
      }
      if (xpr === null) {
        x = xp;
      } else {
        var sl = xpr.left;
        var sr = xpr.right;
        if ((sr === null || !sr.red) && (sl === null || !sl.red)) {
          xpr.red = true;
          x = xp;
        } else {
          if (sr === null || !sr.red) {
            if (sl !== null) {
              sl.red = false;
            }
            xpr.red = true;
            root = JavaHashMapKeys.rotateRight(root, xpr);
            xp = x.parent;
            xpr = xp === null ? null : xp.right;
          }
          if (xpr !== null) {
            xpr.red = xp === null ? false : xp.red;
            sr = xpr.right;
            if (sr !== null) {
              sr.red = false;
            }
          }
          if (xp !== null) {
            xp.red = false;
            root = JavaHashMapKeys.rotateLeft(root, xp);
          }
          x = root;
        }
      }
    } else {
      if (xpl !== null && xpl.red) {
        xpl.red = false;
        xp.red = true;
        root = JavaHashMapKeys.rotateRight(root, xp);
        xp = x.parent;
        xpl = xp === null ? null : xp.left;
      }
      if (xpl === null) {
        x = xp;
      } else {
        var sl2 = xpl.left;
        var sr2 = xpl.right;
        if ((sl2 === null || !sl2.red) && (sr2 === null || !sr2.red)) {
          xpl.red = true;
          x = xp;
        } else {
          if (sl2 === null || !sl2.red) {
            if (sr2 !== null) {
              sr2.red = false;
            }
            xpl.red = true;
            root = JavaHashMapKeys.rotateLeft(root, xpl);
            xp = x.parent;
            xpl = xp === null ? null : xp.left;
          }
          if (xpl !== null) {
            xpl.red = xp === null ? false : xp.red;
            sl2 = xpl.left;
            if (sl2 !== null) {
              sl2.red = false;
            }
          }
          if (xp !== null) {
            xp.red = false;
            root = JavaHashMapKeys.rotateRight(root, xp);
          }
          x = root;
        }
      }
    }
  }
}

/**
 * HashMap.TreeNode.moveRootToFront: the root of the tree becomes the first node of its bin, in the chain.
 * @private
 */
JavaHashMapKeys.prototype.moveRootToFront = function(root) {
  var index = (this.table.length - 1) & root.hash;
  var first = this.table[index];
  if (root !== first) {
    this.table[index] = root;
    var rp = root.prev;
    var rn = root.next;
    if (rn !== null) {
      rn.prev = rp;
    }
    if (rp !== null) {
      rp.next = rn;
    }
    first.prev = root;
    root.next = first;
    root.prev = null;
  }
}

/**
 * HashMap.TreeNode.treeify: builds the tree of the chain that starts at <code>first</code> (inserting its nodes in the chain's order) and moves its root first.
 * @private
 */
JavaHashMapKeys.prototype.treeify = function(first) {
  var root = null;
  for (var x = first, next; x !== null; x = next) {
    next = x.next;
    x.left = x.right = null;
    if (root === null) {
      x.parent = null;
      x.red = false;
      root = x;
    } else {
      for (var p = root;;) {
        var dir = JavaHashMapKeys.direction(x.key, x.hash, p);
        var xp = p;
        p = dir <= 0 ? p.left : p.right;
        if (p === null) {
          x.parent = xp;
          if (dir <= 0) {
            xp.left = x;
          } else {
            xp.right = x;
          }
          root = JavaHashMapKeys.balanceInsertion(root, x);
          break;
        }
      }
    }
  }
  this.moveRootToFront(root);
}

/**
 * HashMap.TreeNode.untreeify: the chain of list nodes in the order of the chain of tree nodes that starts at <code>first</code>.
 * @private
 */
JavaHashMapKeys.untreeify = function(first) {
  var head = null;
  var tail = null;
  for (var q = first; q !== null; q = q.next) {
    var p = JavaHashMapKeys.node(q.key, q.hash, null, false);
    if (tail === null) {
      head = p;
    } else {
      tail.next = p;
    }
    tail = p;
  }
  return head;
}

/**
 * HashMap.resize: the table doubles (or is made, the first time), each bin split in two in order, a tree bin through <code>TreeNode.split</code>.
 * @private
 */
JavaHashMapKeys.prototype.resize = function() {
  var oldTable = this.table;
  var oldCapacity = oldTable.length;
  var capacity = oldCapacity === 0 ? this.initialCapacity : oldCapacity * 2;
  var table = [];
  for (var i = 0; i < capacity; i++) {
    table.push(null);
  }
  this.table = table;
  for (var j = 0; j < oldCapacity; j++) {
    var first = oldTable[j];
    if (first === null) {
      continue;
    }
    var loHead = null, loTail = null, hiHead = null, hiTail = null, loCount = 0, hiCount = 0;
    for (var e = first, next; e !== null; e = next) {
      next = e.next;
      if (first.tree) {
        e.next = null;
      }
      if ((e.hash & oldCapacity) === 0) {
        if (first.tree) {
          e.prev = loTail;
        }
        if (loTail === null) {
          loHead = e;
        } else {
          loTail.next = e;
        }
        loTail = e;
        loCount++;
      } else {
        if (first.tree) {
          e.prev = hiTail;
        }
        if (hiTail === null) {
          hiHead = e;
        } else {
          hiTail.next = e;
        }
        hiTail = e;
        hiCount++;
      }
    }
    if (loTail !== null && !first.tree) {
      loTail.next = null;
    }
    if (hiTail !== null && !first.tree) {
      hiTail.next = null;
    }
    if (!first.tree) {
      table[j] = loHead;
      table[j + oldCapacity] = hiHead;
    } else {
      // TreeNode.split: a half of 6 nodes or fewer is a list again, a bigger one stays the tree it was when the other half is empty, else it is built again
      if (loHead !== null) {
        if (loCount <= 6) {
          table[j] = JavaHashMapKeys.untreeify(loHead);
        } else {
          table[j] = loHead;
          if (hiHead !== null) {
            this.treeify(loHead);
          }
        }
      }
      if (hiHead !== null) {
        if (hiCount <= 6) {
          table[j + oldCapacity] = JavaHashMapKeys.untreeify(hiHead);
        } else {
          table[j + oldCapacity] = hiHead;
          if (loHead !== null) {
            this.treeify(hiHead);
          }
        }
      }
    }
  }
}

/**
 * Returns the node of <code>key</code>, or null.
 * @private
 */
JavaHashMapKeys.prototype.find = function(key) {
  if (this.table.length === 0) {
    return null;
  }
  for (var e = this.table[(this.table.length - 1) & JavaHashMapKeys.hash(key)]; e !== null; e = e.next) {
    if (e.key === key) {
      return e;
    }
  }
  return null;
}

/**
 * Returns <code>true</code> if the map holds <code>key</code>.
 */
JavaHashMapKeys.prototype.has = function(key) {
  return this.find(key) !== null;
}

/**
 * Returns the number of keys.
 */
JavaHashMapKeys.prototype.size = function() {
  return this.count;
}

/**
 * Puts <code>key</code> (HashMap.putVal): nothing for a key that is already there, else a new node goes at the end of its bin, or after its parent in a tree
 * (<code>putTreeVal</code>); a bin that held 8 nodes is treeified (<code>treeifyBin</code>: the table doubles instead when it has fewer than 64 buckets), and the table
 * doubles when the keys outnumber three quarters of it.
 * @return {boolean} <code>true</code> if the key is new
 */
JavaHashMapKeys.prototype.put = function(key) {
  if (this.has(key)) {
    return false;
  }
  if (this.table.length === 0) {
    this.resize();
  }
  var hash = JavaHashMapKeys.hash(key);
  var index = (this.table.length - 1) & hash;
  var first = this.table[index];
  if (first === null) {
    this.table[index] = JavaHashMapKeys.node(key, hash, null, false);
  } else if (first.tree) {
    var root = first;
    while (root.parent !== null) {
      root = root.parent;
    }
    for (var p = root;;) {
      var dir = JavaHashMapKeys.direction(key, hash, p);
      var xp = p;
      p = dir <= 0 ? p.left : p.right;
      if (p === null) {
        var xpn = xp.next;
        var x = JavaHashMapKeys.node(key, hash, xpn, true);
        if (dir <= 0) {
          xp.left = x;
        } else {
          xp.right = x;
        }
        xp.next = x;
        x.parent = x.prev = xp;
        if (xpn !== null) {
          xpn.prev = x;
        }
        this.moveRootToFront(JavaHashMapKeys.balanceInsertion(root, x));
        break;
      }
    }
  } else {
    var binCount = 0;
    var last = first;
    while (last.next !== null) {
      last = last.next;
      binCount++;
    }
    last.next = JavaHashMapKeys.node(key, hash, null, false);
    if (binCount >= 7) {
      this.treeifyBin(index);
    }
  }
  this.modCount++;
  this.count++;
  if (this.count > Math.floor(this.table.length * 0.75)) {
    this.resize();
  }
  return true;
}

/**
 * Puts the <code>keys</code> of another map in order (HashMap.putAll, putMapEntries of a map that has its table): the table first doubles, one resize at a time, while the other
 * map has more entries than the threshold (three quarters of the table), then the keys are put one by one.
 * @param {Array} keys the keys of the other map, in its iteration order
 */
JavaHashMapKeys.prototype.putAll = function(keys) {
  while (keys.length > Math.floor(this.table.length * 0.75)) {
    this.resize();
  }
  for (var i = 0; i < keys.length; i++) {
    this.put(keys[i]);
  }
}

/**
 * HashMap.treeifyBin: a table of fewer than 64 buckets doubles, else the bin becomes a tree.
 * @private
 */
JavaHashMapKeys.prototype.treeifyBin = function(index) {
  if (this.table.length < 64) {
    this.resize();
  } else {
    var head = null;
    var tail = null;
    for (var e = this.table[index]; e !== null; e = e.next) {
      var p = JavaHashMapKeys.node(e.key, e.hash, null, true);
      if (tail === null) {
        head = p;
      } else {
        p.prev = tail;
        tail.next = p;
      }
      tail = p;
    }
    this.table[index] = head;
    this.treeify(head);
  }
}

/**
 * Removes <code>key</code> (HashMap.removeNode); the table keeps its size, and a tree bin goes through <code>removeTreeNode</code>.
 * @return {boolean} <code>true</code> if the key was there
 */
JavaHashMapKeys.prototype.remove = function(key) {
  var node = this.find(key);
  if (node === null) {
    return false;
  }
  var index = (this.table.length - 1) & node.hash;
  if (node.tree) {
    this.removeTreeNode(node, index);
  } else if (this.table[index] === node) {
    this.table[index] = node.next;
  } else {
    var p = this.table[index];
    while (p.next !== node) {
      p = p.next;
    }
    p.next = node.next;
  }
  this.modCount++;
  this.count--;
  return true;
}

/**
 * HashMap.TreeNode.removeTreeNode (movable): the node leaves the chain and the tree; a tree that is too small becomes a list.
 * @private
 */
JavaHashMapKeys.prototype.removeTreeNode = function(node, index) {
  var table = this.table;
  var first = table[index];
  var root = first;
  var succ = node.next;
  var pred = node.prev;
  if (pred === null) {
    table[index] = first = succ;
  } else {
    pred.next = succ;
  }
  if (succ !== null) {
    succ.prev = pred;
  }
  if (first === null) {
    return;
  }
  while (root.parent !== null) {
    root = root.parent;
  }
  var rl;
  if (root.right === null || (rl = root.left) === null || rl.left === null) {
    table[index] = JavaHashMapKeys.untreeify(first);
    return;
  }
  var p = node, pl = node.left, pr = node.right, replacement;
  if (pl !== null && pr !== null) {
    var s = pr, sl;
    while ((sl = s.left) !== null) {
      s = sl;
    }
    var c = s.red;
    s.red = p.red;
    p.red = c;
    var sr = s.right;
    var pp = p.parent;
    if (s === pr) {
      p.parent = s;
      s.right = p;
    } else {
      var sp = s.parent;
      if ((p.parent = sp) !== null) {
        if (s === sp.left) {
          sp.left = p;
        } else {
          sp.right = p;
        }
      }
      if ((s.right = pr) !== null) {
        pr.parent = s;
      }
    }
    p.left = null;
    if ((p.right = sr) !== null) {
      sr.parent = p;
    }
    if ((s.left = pl) !== null) {
      pl.parent = s;
    }
    if ((s.parent = pp) === null) {
      root = s;
    } else if (p === pp.left) {
      pp.left = s;
    } else {
      pp.right = s;
    }
    replacement = sr !== null ? sr : p;
  } else if (pl !== null) {
    replacement = pl;
  } else if (pr !== null) {
    replacement = pr;
  } else {
    replacement = p;
  }
  if (replacement !== p) {
    var parent = replacement.parent = p.parent;
    if (parent === null) {
      (root = replacement).red = false;
    } else if (p === parent.left) {
      parent.left = replacement;
    } else {
      parent.right = replacement;
    }
    p.left = p.right = p.parent = null;
  }
  var r = p.red ? root : JavaHashMapKeys.balanceDeletion(root, replacement);
  if (replacement === p) {
    var detached = p.parent;
    p.parent = null;
    if (detached !== null) {
      if (p === detached.left) {
        detached.left = null;
      } else if (p === detached.right) {
        detached.right = null;
      }
    }
  }
  this.moveRootToFront(r);
}

/**
 * Returns the keys in the order the iterator of the map lists them: the bins in order, the chain (<code>next</code>) of each.
 * @return {Array}
 */
JavaHashMapKeys.prototype.order = function() {
  var keys = [];
  for (var i = 0; i < this.table.length; i++) {
    for (var e = this.table[i]; e !== null; e = e.next) {
      keys.push(e.key);
    }
  }
  return keys;
}

/**
 * Returns the keys put one by one in a new HashMap, in the order its iterator lists them.
 * @param {Array} keys
 * @return {Array}
 */
JavaHashMapKeys.orderOf = function(keys) {
  var map = new JavaHashMapKeys();
  for (var i = 0; i < keys.length; i++) {
    map.put(keys[i]);
  }
  return map.order();
}

/**
 * Returns <code>map.keySet()</code>: a live {@link JavaKeySet} of this map, in the order of its iterator.
 * @return {JavaKeySet}
 */
JavaHashMapKeys.prototype.keySet = function() {
  return new JavaKeySet(this);
}

/**
 * A <code>java.util.Set&lt;String&gt;</code> that is the key set of a map, as <code>HashMap.keySet()</code> is: <code>size()</code>, <code>isEmpty()</code>,
 * <code>contains(key)</code> and <code>toArray()</code> read the map as it is, and <code>iterator()</code> is fail-fast (<code>HashMap.HashIterator</code>: it lists the keys the map
 * had when it was made, <code>hasNext()</code> does not look again, and <code>next()</code> throws a ConcurrentModificationException when the map changed its structure since,
 * a NoSuchElementException when the keys are all given).
 * @param {{modCount: number, size: function(): number, has: function(*): boolean, order: function(): Array}} map the keys: a {@link JavaHashMapKeys}, or the object of {@link JavaKeySet.of}
 * @constructor
 */
function JavaKeySet(map) {
  this.map = map;
}

/**
 * Returns the key set of a map that never changes (a singleton or an empty map, <code>Collections.unmodifiableSet</code> of fixed keys), listing <code>keys</code> in that order.
 * @param {Array} keys
 * @return {JavaKeySet}
 */
JavaKeySet.of = function(keys) {
  var fixed = keys.slice(0);
  return new JavaKeySet({
      modCount: 0,
      size: function() {
        return fixed.length;
      },
      has: function(key) {
        return fixed.indexOf(key) >= 0;
      },
      order: function() {
        return fixed.slice(0);
      }
    });
}

/**
 * Returns the number of keys the map has now.
 * @return {number}
 */
JavaKeySet.prototype.size = function() {
  return this.map.size();
}

/**
 * Returns <code>true</code> if the map has no key now.
 * @return {boolean}
 */
JavaKeySet.prototype.isEmpty = function() {
  return this.map.size() === 0;
}

/**
 * Returns <code>true</code> if the map has <code>key</code> now.
 * @param {string|null} key
 * @return {boolean}
 */
JavaKeySet.prototype.contains = function(key) {
  return this.map.has(key);
}

/**
 * Returns a new array of the keys the map has now, in the order of its iterator.
 * @return {Array}
 */
JavaKeySet.prototype.toArray = function() {
  return this.map.order();
}

/**
 * Returns an iterator over the keys the map has now: fail-fast, as HashMap.HashIterator.
 * @return {{hasNext: function(): boolean, next: function(): (string|null)}}
 */
JavaKeySet.prototype.iterator = function() {
  var map = this.map;
  var expectedModCount = map.modCount;
  var keys = map.order();
  var index = 0;
  return {
      hasNext: function() {
        return index < keys.length;
      },
      next: function() {
        if (map.modCount !== expectedModCount) {
          throw new ConcurrentModificationException();
        }
        if (index >= keys.length) {
          throw new NoSuchElementException();
        }
        return keys[index++];
      }
    };
}

/**
 * Creates a PropertyChangeSupport instance.
 * Adapted from java.beans.PropertyChangeSupport
 * @constructor
 */
function PropertyChangeSupport(source) {
  this.source = source;
  // Java's ChangeListenerMap.map: null while no listener is added, else its HashMap from a property name (null for the listeners
  // of every property) to the listeners added for it, in the order added. Kept as the entries in the order they came and the keys
  // of a JavaHashMapKeys, from which getPropertyChangeListeners() lists the names in the order of Java's HashMap.
  this.map = null;
}

/**
 * Adds the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, a null listener, or a
 * null property name, adds nothing, and a {@link PropertyChangeListenerProxy} (an element of
 * <code>getPropertyChangeListeners()</code>) adds its listener for its property name.
 * @param {string} [propertyName] the name of an optional property to listen
 * @param listener  a callback that will be called with a {@link PropertyChangeEvent} instance
 */
PropertyChangeSupport.prototype.addPropertyChangeListener = function(propertyName, listener) {
  if (listener === undefined) {
    // One parameter
    listener = propertyName;
    if (listener instanceof PropertyChangeListenerProxy) {
      this.addPropertyChangeListener(listener.getPropertyName(), listener.getListener());
    } else if (listener != null) {
      this.addListener(null, listener);
    }
  } else if (propertyName != null && listener != null) {
    listener = PropertyChangeSupport.extract(listener);
    if (listener != null) {
      this.addListener(propertyName, listener);
    }
  }
}

/**
 * Removes the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, one registration of
 * the listener for that property name goes (a listener added twice is still notified once), a null listener or property name
 * removes nothing, and a {@link PropertyChangeListenerProxy} removes its listener for its property name.
 * @param listener the listener to remove. If it doesn't exist, it's simply ignored.
 */
PropertyChangeSupport.prototype.removePropertyChangeListener = function(propertyName, listener) {
  if (listener === undefined) {
    // One parameter
    listener = propertyName;
    if (listener instanceof PropertyChangeListenerProxy) {
      this.removePropertyChangeListener(listener.getPropertyName(), listener.getListener());
    } else if (listener != null) {
      this.removeListener(null, listener);
    }
  } else if (propertyName != null && listener != null) {
    listener = PropertyChangeSupport.extract(listener);
    if (listener != null) {
      this.removeListener(propertyName, listener);
    }
  }
}

/**
 * Returns the listeners added: without a property name, those added for every property, then, for each property name, a
 * {@link PropertyChangeListenerProxy} of each listener added for it, the names in the order of Java's HashMap and each name's
 * listeners in the order added; with a property name, the listeners added for it, in the order added (none for a null name).
 * A new array at each call.
 * Adapted from java.beans.PropertyChangeSupport.getPropertyChangeListeners() and getPropertyChangeListeners(String)
 * @param {string} [propertyName] the name of an optional listened property
 * @return {Array}
 */
PropertyChangeSupport.prototype.getPropertyChangeListeners = function(propertyName) {
  if (arguments.length === 0) {
    var listeners = this.getListeners(null);
    var entries = this.getEntriesInHashMapOrder();
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].name !== null) {
        for (var j = 0; j < entries[i].listeners.length; j++) {
          listeners.push(new PropertyChangeListenerProxy(entries[i].name, entries[i].listeners [j]));
        }
      }
    }
    return listeners;
  } else {
    return propertyName != null ? this.getListeners(propertyName) : [];
  }
}

/**
 * Fires a property change event.
 * @param propertyName {string} the name of the modified property
 * @param oldValue old value
 * @param newValue new value
 */
PropertyChangeSupport.prototype.firePropertyChange = function(propertyName, oldValue, newValue) {
  // As in Java, fires unless both values are non-null and oldValue.equals(newValue)
  if (oldValue == null || newValue == null || !Objects.equals(oldValue, newValue)) {
    var ev = new PropertyChangeEvent(this.source, propertyName, oldValue, newValue);
    // As in Java, the listeners added with no property name, then those added for this name,
    // both lists read before any listener is told
    var listeners = this.getListeners(null).concat(propertyName != null ? this.getListeners(propertyName) : []);
    for (var j = 0; j < listeners.length; j++) {
      if (typeof (listeners[j]) === "function") {
        listeners[j](ev);
      } else {
        listeners[j].propertyChange(ev);
      }
    }
  }
}

/**
 * Returns a copy of the listeners added for <code>name</code> (null: for every property), in the order added.
 * @private
 */
PropertyChangeSupport.prototype.getListeners = function(name) {
  var entry = this.getEntry(name);
  return entry !== null ? entry.listeners.slice(0) : [];
}

/**
 * Returns the entry of <code>name</code> in the map, or null.
 * @private
 */
PropertyChangeSupport.prototype.getEntry = function(name) {
  if (this.map !== null) {
    for (var i = 0; i < this.map.entries.length; i++) {
      if (this.map.entries[i].name === name) {
        return this.map.entries[i];
      }
    }
  }
  return null;
}

/**
 * Adds <code>listener</code> after the listeners of <code>name</code>, as Java's ChangeListenerMap.add puts the name in its
 * HashMap: <code>JavaHashMapKeys.put</code> places the name (the end of its bucket, the doubling of the table, the trees of a
 * long bucket).
 * @private
 */
PropertyChangeSupport.prototype.addListener = function(name, listener) {
  if (this.map === null) {
    this.map = { keys: new JavaHashMapKeys(), entries: [] };
  }
  var entry = this.getEntry(name);
  if (entry !== null) {
    entry.listeners.push(listener);
  } else {
    this.map.keys.put(name);
    this.map.entries.push({ name: name, listeners: [listener] });
  }
}

/**
 * Removes the first registration of <code>listener</code> for <code>name</code>, then the name once it has no listener, then the
 * map once it has no name, as Java's ChangeListenerMap.remove does.
 * @private
 */
PropertyChangeSupport.prototype.removeListener = function(name, listener) {
  var entry = this.getEntry(name);
  if (entry !== null) {
    var index = entry.listeners.indexOf(listener);
    if (index >= 0) {
      entry.listeners.splice(index, 1);
      if (entry.listeners.length === 0) {
        this.map.keys.remove(name);
        this.map.entries.splice(this.map.entries.indexOf(entry), 1);
        if (this.map.entries.length === 0) {
          this.map = null;
        }
      }
    }
  }
}

/**
 * Returns the entries of the map in the order Java's HashMap iterates its keys, which is <code>JavaHashMapKeys.order()</code>:
 * by bucket, and in a bucket in the order the keys came, the trees Java makes of a long bucket included.
 * @private
 */
PropertyChangeSupport.prototype.getEntriesInHashMapOrder = function() {
  if (this.map === null) {
    return [];
  }
  var map = this.map;
  return map.keys.order().map(function(name) {
      return map.entries[map.entries.map(function(entry) {
          return entry.name;
        }).indexOf(name)];
    });
}

/**
 * Returns the listener of <code>listener</code>, unwrapped from its proxies, as Java's ChangeListenerMap.extract.
 * @private
 */
PropertyChangeSupport.extract = function(listener) {
  while (listener instanceof PropertyChangeListenerProxy) {
    listener = listener.getListener();
  }
  return listener;
}

/**
 * Creates an instance of a string buffer in which characters can be added.
 * Adapted from java.io.StringWriter
 * @constructor
 */
function StringWriter() {
  this.buffer = ""
}

/**
 * Appends the given string to the buffer.
 * @param {string} string
 */
StringWriter.prototype.write = function(string) {
  return this.buffer += string;
}

/**
 * Returns the string stored in buffer.
 * @return {string} string
 */
StringWriter.prototype.toString = function() {
  return this.buffer;
}


/**
 * Format is a base class for formatting locale-sensitive
 * information such as dates, messages, and numbers.
 * Adapted from java.text.Format.
 * @constructor
 * @ignore
 */
function Format() {
}

Format.prototype.format = function(object) {
  return "" + object;
}

/**
 * Returns the object parsed from the given string and updates optional parse position.
 * @param {string} string
 * @param {ParsePosition} [parsePosition]
 * @return the parsed object or if the string can't be parsed, <code>null</code> when position is given
 *              or throws a ParseException if position isn't given
 */
Format.prototype.parseObject = function(string, position) {
  var exactParsing = position === undefined;
  if (position === undefined) {
    position = new ParsePosition(0);
  }
  var value = this.parse(string, position);
  if (exactParsing && position.getIndex() !== string.length) {
    throw new ParseException(string, position.getIndex());
  }
  return value;
}

/**
 * Returns the date or number parsed from the given string and updates optional parse position.
 * @param {string} string a date or number with English notation
 * @param {ParsePosition} [parsePosition]
 * @return the parsed date or number or if the string can't be parsed, <code>null</code> when position is given
 *              or throws a ParseException if position isn't given
 */
Format.prototype.parse = function(string, position) {
  var s = position === undefined
      ? string
      : string.substring(position.getIndex());
  var value = Date.parse(s);
  if (isNaN(value)) {
    value = parseInt(s);
    if (isNaN(value)) {
      value = parseFloat(s);
      if (isNaN(value)) {
        if (position === undefined) {
          throw new ParseException(s, 0);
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

Format.prototype.clone = function() {
  var clone = Object.create(this);
  for (var attribute in this) {
    if (this.hasOwnProperty(attribute)) {
      clone[attribute] = this[attribute];
    }
  }
  return clone;
}

/**
 * Parse position used to track current parsing position.
 * Adapted from java.text.ParsePosition.
 * @constructor
 * @ignore
 */
function ParsePosition(index) {
  this.index = index;
  this.errorIndex = -1;
}

ParsePosition.prototype.getIndex = function() {
  return this.index;
}

ParsePosition.prototype.setIndex = function(index) {
  this.index = index;
}

ParsePosition.prototype.getErrorIndex = function() {
  return this.errorIndex;
}

ParsePosition.prototype.setErrorIndex = function(errorIndex) {
  this.errorIndex = errorIndex;
}


/**
 * A format for numbers.
 * Inspired by java.text.NumberFormat
 * @param {string} [pattern] partial support of pattern defined at https://docs.oracle.com/javase/7/docs/api/java/text/DecimalFormat.html
 * @constructor
 * @extends Format
 * @private
 * @ignore
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function NumberFormat() {
  Format.call(this);

  this.groupingUsed = false;
  this.minimumFractionDigits = 0;
  this.maximumFractionDigits = 2;

}
NumberFormat.prototype = Object.create(Format.prototype);
NumberFormat.prototype.constructor = NumberFormat;

NumberFormat.prototype.setGroupingUsed = function(groupingUsed) {
  this.groupingUsed = groupingUsed;
}

NumberFormat.prototype.isGroupingUsed = function() {
  return this.groupingUsed;
}

NumberFormat.prototype.setMinimumFractionDigits = function(minimumFractionDigits) {
  this.minimumFractionDigits = minimumFractionDigits;
}

NumberFormat.prototype.getMinimumFractionDigits = function() {
  return this.minimumFractionDigits;
}

NumberFormat.prototype.setMaximumFractionDigits = function(maximumFractionDigits) {
  this.maximumFractionDigits = maximumFractionDigits;
}

NumberFormat.prototype.getMaximumFractionDigits = function() {
  return this.maximumFractionDigits;
}

/**
 * @return {NumberFormat}
 */
NumberFormat.getIntegerInstance = function() {
  return new IntegerFormat();
}

/**
 * @return {NumberFormat}
 */
NumberFormat.getCurrencyInstance = function() {
  return new CurrencyFormat();
}

/**
 * A format for decimal numbers.
 * Inspired by java.text.DecimalFormat
 * @param {string} [pattern] partial support of pattern defined at https://docs.oracle.com/javase/7/docs/api/java/text/DecimalFormat.html
 * @constructor
 * @extends NumberFormat
 * @ignore
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
function DecimalFormat(pattern) {
  NumberFormat.call(this);
  this.checkLocaleChange();

  var minimumFractionDigits = 0;
  var maximumFractionDigits = 2;
  if (pattern !== undefined && pattern.trim() != "") {
    var patternParts = pattern.split(";");

    var fractionDigitsMatch = patternParts[0].match(/[.]([0]+)([#]*)/);
    if (fractionDigitsMatch == null) {
      minimumFractionDigits = 0;
      fractionDigitsMatch = patternParts[0].match(/[.]([#]*)/);
      if (fractionDigitsMatch == null) {
        maximumFractionDigits = 0;
      } else if (fractionDigitsMatch.length > 1) {
        maximumFractionDigits = fractionDigitsMatch[1].length;
      }
    } else if (fractionDigitsMatch.length > 1) {
      minimumFractionDigits = fractionDigitsMatch[1].length;
      if (fractionDigitsMatch.length > 2 && fractionDigitsMatch[2].length > 0) {
        maximumFractionDigits = minimumFractionDigits + fractionDigitsMatch[2].length;
      }
    }

    if (patternParts.length > 1) {
      var part = patternParts[0].trim();
      this.positivePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
      part = patternParts[1].trim();
      this.negativePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
    } else {
      var part = patternParts[0].trim();
      this.positivePrefix = this.negativePrefix = part.substring(0, Math.min(part.indexOf('#'), part.indexOf('0')));
    }
  }

  if (maximumFractionDigits < minimumFractionDigits) {
    maximumFractionDigits = minimumFractionDigits;
  }

  this.setMinimumFractionDigits(minimumFractionDigits);
  this.setMaximumFractionDigits(maximumFractionDigits);
}
DecimalFormat.prototype = Object.create(NumberFormat.prototype);
DecimalFormat.prototype.constructor = DecimalFormat;

/**
 * @param {number} number
 * @return {string}
 */
DecimalFormat.prototype.format = function(number) {
  if (number == null) {
    return '';
  }
  this.checkLocaleChange();

  var formattedNumber = toLocaleStringUniversal(number, this.groupingSeparator, this.isGroupingUsed(), this.decimalSeparator, {
      minimumFractionDigits: this.getMinimumFractionDigits(),
      maximumFractionDigits: this.getMaximumFractionDigits(),
      positivePrefix: this.positivePrefix,
      negativePrefix: this.negativePrefix,
    });
  return formattedNumber;
}

/**
 * @return {number}
 */
DecimalFormat.prototype.parse = function(text, parsePosition) {
  this.checkLocaleChange();
  var number = parseLocalizedNumber(text, parsePosition, {
      decimalSeparator: this.decimalSeparator,
      positivePrefix: this.positivePrefix,
      negativePrefix: this.negativePrefix
    });
  if (number === null) {
    return null;
  } else {
    return number;
  }
}

/**
 * @private
 */
DecimalFormat.prototype.checkLocaleChange = function() {
  // Instantiate format if locale changed
  if (Locale.getDefault() != this.formatLocale) {
    this.formatLocale = Locale.getDefault();
    this.decimalSeparator = this.formatLocale.match(/(bg|cs|de|el|es|fi|fr|hu|in|it|nl|pl|pt|ru|sl|sr|sv|uk|vi)(_\w\w)?/)
        ? ","
        : this.formatLocale.match(/(ar)(_\w\w)?/)
            ? "٫"
            : ".";
    this.groupingSeparator = this.formatLocale.match(/(bg|cs|fi|fr|hu|pl|ru|sv|uk)(_\w\w)?/)
        ? "\u00a0"
        : this.formatLocale.match(/(de|el|es|in|it|nl|pt|sl|sr|vi)(_\w\w)?/)
            ? "."
            : this.formatLocale.match(/(ar)(_\w\w)?/)
                ? "٬"
                : ",";
  }
}

/**
 * Returns <code>toLocaleString</code> fixed for environments where <code>options</code>
 * are not supported (mainly Safari 8/9).
 * @param {number} number
 * @param {string} groupingSeparator
 * @param {boolean} groupingUsed
 * @param {string} decimalSeparator
 * @param {Object} options
 * @ignore
 */
function toLocaleStringUniversal(number, groupingSeparator, groupingUsed, decimalSeparator, options) {
  if (options.minimumFractionDigits === 0) {
    delete options.minimumFractionDigits;
  }

  var formattedNumber = number.toLocaleString("en", options);
  var decimalSeparatorIndex = formattedNumber.indexOf('.');
  if (decimalSeparatorIndex === -1) {
    decimalSeparatorIndex = formattedNumber.length;
  }

  if (options.maximumFractionDigits === 0) {
    if (decimalSeparatorIndex < formattedNumber.length) {
      // Remove last decimals
      formattedNumber = Math.round(number).toString();
      decimalSeparatorIndex = formattedNumber.length;
    }
  } else if (options.maximumFractionDigits < formattedNumber.length - decimalSeparatorIndex - 1) {
    // Limit decimals to the required maximum using an integer with the right number of digits
    formattedNumber = Math.round(number * Math.pow(10, options.maximumFractionDigits)).toString();
    if (Math.abs(number) < 1) {
      formattedNumber = number > 0
          ? '0.' + formattedNumber
          : '-0.' + formattedNumber.substring(1);
    } else {
      formattedNumber = formattedNumber.substring(0, decimalSeparatorIndex) + '.' + formattedNumber.substring(decimalSeparatorIndex);
    }
  }

  // Add a decimal separator if needed followed by the required number of zeros
  if (options.minimumFractionDigits > 0) {
    if (decimalSeparatorIndex === formattedNumber.length) {
      formattedNumber += '.';
    }
    while (options.minimumFractionDigits > formattedNumber.length - decimalSeparatorIndex - 1) {
      formattedNumber += '0';
    }
  }

  if (decimalSeparatorIndex > 3) {
    if (formattedNumber.indexOf(',') === -1) {
      if (groupingUsed) {
        // Add missing grouping separator
        for (var groupingSeparatorIndex = decimalSeparatorIndex - 3; groupingSeparatorIndex > (number > 0 ? 0 : 1); groupingSeparatorIndex -= 3) {
          formattedNumber = formattedNumber.substring(0, groupingSeparatorIndex) + ',' + formattedNumber.substring(groupingSeparatorIndex);
          decimalSeparatorIndex++;
        }
      }
    } else if (!groupingUsed) {
      // Remove grouping separator
      formattedNumber = formattedNumber.replace(/\,/g, "");
    }
  }

  formattedNumber = formattedNumber.replace(".", "#");
  if (groupingUsed) {
    formattedNumber = formattedNumber.replace(/\,/g, groupingSeparator);
  }
  formattedNumber = formattedNumber.replace("#", decimalSeparator);
  if (options.negativePrefix && options.negativePrefix.length > 0) {
    formattedNumber = formattedNumber.replace("-", options.negativePrefix);
  }
  if (number > 0 && options.positivePrefix && options.positivePrefix.length > 0) {
    formattedNumber = options.positivePrefix + formattedNumber;
  }
  return formattedNumber;
}

/**
 * Returns the number parsed from the given string and updates parse position.
 * @param {string} string
 * @param {ParsePosition} parsePosition
 * @param { { decimalSeparator?: string, positivePrefix?: string, negativePrefix?: string } } options
 *  - decimalSeparator: if omitted the string only integer is parsed
 *  - positivePrefix: optionally specify a prefix before positive numbers which should be ignored for parsing (default: '')
 *  - negativePrefix: optionally specify a prefix before negative numbers which should be ignored for parsing (default: '')
 * @return {number} the parsed number or <code>null</code> if the string can't be parsed
 * @ignore
 */
function parseLocalizedNumber(string, parsePosition, options) {
  var integer = options.decimalSeparator === undefined;
  var decimalSeparator = options.decimalSeparator;
  var positivePrefix = options.positivePrefix ? options.positivePrefix : "";
  var negativePrefix = options.negativePrefix ? options.negativePrefix : "";

  string = string.substring(parsePosition.getIndex(), string.length);

  if (positivePrefix.length > 0 && string.indexOf(positivePrefix) === 0) {
    string = string.substring(positivePrefix.length);
  } else if (negativePrefix.length > 0 && string.indexOf(negativePrefix) === 0) {
    string = string.replace(negativePrefix, "-");
  }

  var numberRegExp = integer
      ? /\d+/g
      : new RegExp("^\\-?"
            + "((\\d+\\" + decimalSeparator + "?\\d*)"
            + "|(\\" + decimalSeparator + "\\d+))", "g"); // Same as /^\-?((\d+\.?\d*)|(\.\d+))/g
  if (numberRegExp.test(string)
      && numberRegExp.lastIndex > 0) {
    string = string.substring(0, numberRegExp.lastIndex);
    var number = integer
        ? parseInt(string)
        : parseFloat(string.replace(decimalSeparator, "."));
    parsePosition.setIndex(parsePosition.getIndex() + numberRegExp.lastIndex);
    return number;
  } else {
    return null;
  }
}

/**
 * A format for integer numbers.
 * @constructor
 * @extends NumberFormat
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 * @ignore
 */
function IntegerFormat() {
  NumberFormat.call(this);
}
IntegerFormat.prototype = Object.create(NumberFormat.prototype);
IntegerFormat.prototype.constructor = IntegerFormat;

/**
 * @param {number} number
 * @return {string}
 */
IntegerFormat.prototype.format = function(number) {
  if (number == null) {
    return '';
  }
  return toLocaleStringUniversal(number, "", false, "", {maximumFractionDigits: 0});
}

/**
 * @return {number}
 */
IntegerFormat.prototype.parse = function(text, parsePosition) {
  return parseLocalizedNumber(text, parsePosition, {}); // No decimal separator to parse integer
}


/**
 * A format for prices.
 * @constructor
 * @extends DecimalFormat
 * @author Emmanuel Puybaret
 * @ignore
 */
function CurrencyFormat() {
  DecimalFormat.call(this);
  this.currency = "USD";
  this.setGroupingUsed(true);
}
CurrencyFormat.prototype = Object.create(DecimalFormat.prototype);
CurrencyFormat.prototype.constructor = CurrencyFormat;

/**
 * @param {number} number
 * @return {string}
 */
CurrencyFormat.prototype.format = function(number) {
  try {
    var priceFormat = new Intl.NumberFormat(Locale.getDefault().replace('_', '-'), {
        style: "currency",
        currency: this.currency});
    return priceFormat.format(number);
  } catch(ex) {
    // the fraction digits of Java's Currency; an unknown code and a pseudo-currency (-1: XAU, XXX), which Intl and a DecimalFormat show with the usual two, take two
    var fractionDigits;
    try {
      fractionDigits = Currency.getInstance(this.currency).getDefaultFractionDigits();
    } catch (ex) {
      fractionDigits = -1;
    }
    if (fractionDigits < 0) {
      fractionDigits = 2;
    }
    this.setMinimumFractionDigits(fractionDigits);
    this.setMaximumFractionDigits(fractionDigits);
    var price = DecimalFormat.prototype.format.call(this, number);

    var formatLocale = Locale.getDefault();
    if (formatLocale === null || formatLocale.indexOf("en") == 0) {
      price = this.currency + price;
    } else {
      price += " " + this.currency;
    }
    return price;
  }
}

/**
 * @param {string} currency
 */
CurrencyFormat.prototype.setCurrency = function(currency) {
  this.currency = currency;
}

/**
 * @return {string}
 */
CurrencyFormat.prototype.getCurrency = function() {
  return this.currency;
}


/**
 * Locale class.
 * @class
 * @ignore
 */
var Locale = {}

/**
 * Returns the default locale.
 * @return {string} an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code
 */
Locale.getDefault = function() {
  if (window && window.defaultLocaleLanguageAndCountry) {
    return window.defaultLocaleLanguageAndCountry;
  } else if (navigator && navigator.language && navigator.language.indexOf('-') >= 0) {
    var locale = navigator.language.split('-');
    return locale[0] + "_" + locale[1].toUpperCase();
  } else if (navigator && navigator.language && navigator.language.length == 2) {
    return navigator.language;
  } else {
    return null;
  }
}

/**
 * Sets the default locale.
 * @param {string} language an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code
 */
Locale.setDefault = function(language) {
  if (window) {
    window.defaultLocaleLanguageAndCountry = language;
  }
}


/**
 * UUID class.
 * @class
 * @ignore
 */
var UUID = {}

/**
 * Returns a randomly generated Universally Unique IDentifier (v4).
 */
UUID.randomUUID = function() {
  if (self.crypto && typeof(self.crypto.randomUUID) === "function") {
    return crypto.randomUUID();
  } else {
    // From https://stackoverflow.com/questions/105034/how-to-create-guid-uuid
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
  }
}


/**
 * Returns the angle <code>angrad</code> in radians in degrees, multiplied by 180 / PI as one constant.
 * Adapted from java.lang.Math.toDegrees(double) (OpenJDK 21: angrad * RADIANS_TO_DEGREES)
 * @param {number} angrad
 * @return {number}
 * @ignore
 */
Math.toDegrees = function (angrad) {
  return angrad * 57.29577951308232;
}

/**
 * Returns the angle <code>angdeg</code> in degrees in radians, multiplied by PI / 180 as one constant.
 * Adapted from java.lang.Math.toRadians(double) (OpenJDK 21: angdeg * DEGREES_TO_RADIANS)
 * @param {number} angdeg
 * @return {number}
 * @ignore
 */
Math.toRadians = function (angdeg) {
  return angdeg * 0.017453292519943295;
}

/**
 * Returns the int closest to the float <code>value</code>, ties rounded up, as <code>java.lang.Math.round(float)</code> does: NaN gives
 * 0, a value of 2^31 or more gives Integer.MAX_VALUE, one of -2^31 or less Integer.MIN_VALUE, and the result is never -0 (an int).
 * Adapted from java.lang.Math.round(float) (OpenJDK 21)
 * @param {number} value
 * @return {number}
 * @ignore
 */
Math.roundToInt = function (value) {
  if (value !== value) {
    return 0;
  }
  var rounded = Math.round(value);
  if (rounded >= 2147483647) {
    return 2147483647;
  }
  if (rounded <= -2147483648) {
    return -2147483648;
  }
  return rounded + 0;
}

/**
 * Returns the long closest to the double <code>value</code>, ties rounded up, as <code>java.lang.Math.round(double)</code> does: NaN gives
 * 0, a value of 2^63 or more gives Long.MAX_VALUE, one of -2^63 or less Long.MIN_VALUE. The long is a BigInt, exact (a number holds a
 * long exactly only up to 2^53), so that its callers do Java's long arithmetic: <code>BigInt.asIntN(64, a + b)</code> for a sum, which
 * wraps as Java's does, and <code>%</code>, which truncates as Java's does.
 * Adapted from java.lang.Math.round(double) (OpenJDK 21)
 * @param {number} value
 * @return {bigint}
 * @ignore
 */
Math.roundToLong = function (value) {
  if (value !== value) {
    return BigInt(0);
  }
  if (value >= 9223372036854775807) {
    return (BigInt(1) << BigInt(63)) - BigInt(1);
  }
  if (value <= -9223372036854775808) {
    return -(BigInt(1) << BigInt(63));
  }
  // an integral double below 2^63 in magnitude, exact as a BigInt
  return BigInt(Math.round(value));
}

/**
 * Returns Java's <code>(int)Math.round(value)</code> for a double: the low 32 bits of <code>Math.roundToLong(value)</code>, which wrap
 * (a value of 2^63 or more gives -1, one of -2^63 or less gives 0, NaN gives 0).
 * Adapted from java.lang.Math.round(double) (OpenJDK 21) and the narrowing of JLS 5.1.3
 * @param {number} value
 * @return {number}
 * @ignore
 */
Math.roundToLongAsInt = function (value) {
  if (value !== value) {
    return 0;
  }
  if (value >= 9223372036854775807) {
    return -1;
  }
  if (value <= -9223372036854775808) {
    return 0;
  }
  // an integral double below 2^63 in magnitude: ToInt32 keeps its low 32 bits
  return Math.round(value) | 0;
}

/**
 * Returns 1 for a positive value, -1 for a negative one, and the value itself for 0, -0 and NaN.
 * Adapted from java.lang.Math.signum(float) and signum(double)
 * @param {number} value
 * @return {number}
 * @ignore
 */
Math.signum = function (value) {
  return value > 0 ? 1 : value < 0 ? -1 : value;
}


/**
 * KeyStroke class.
 * @class
 * @ignore
 */
var KeyStroke = {}

/**
 * Returns a string describing the key event in parameter.
 * @param {KeyboardEvent} ev
 * @param {string} [keyEventType] "keyup", "keydown" or "keypress"
 * @return {string} a string describing the key stroke event
 */
KeyStroke.getKeyStrokeForEvent = function(ev, keyEventType) {
  if (KeyStroke.KEY_CODE_TEXTS === undefined) {
    KeyStroke.KEY_CODE_TEXTS = new Array(223);
    KeyStroke.KEY_CODE_TEXTS[8]  = "BACK_SPACE";
    KeyStroke.KEY_CODE_TEXTS[9]  = "TAB";
    KeyStroke.KEY_CODE_TEXTS[13] = "ENTER";
    KeyStroke.KEY_CODE_TEXTS[16] = "SHIFT";
    KeyStroke.KEY_CODE_TEXTS[17] = "CONTROL";
    KeyStroke.KEY_CODE_TEXTS[18] = "ALT";
    KeyStroke.KEY_CODE_TEXTS[19] = "PAUSE";
    KeyStroke.KEY_CODE_TEXTS[20] = "CAPS_LOCK";
    KeyStroke.KEY_CODE_TEXTS[27] = "ESCAPE";
    KeyStroke.KEY_CODE_TEXTS[33] = "PAGE_UP";
    KeyStroke.KEY_CODE_TEXTS[34] = "PAGE_DOWN";
    KeyStroke.KEY_CODE_TEXTS[35] = "END";
    KeyStroke.KEY_CODE_TEXTS[36] = "HOME";
    KeyStroke.KEY_CODE_TEXTS[37] = "LEFT";
    KeyStroke.KEY_CODE_TEXTS[38] = "UP";
    KeyStroke.KEY_CODE_TEXTS[39] = "RIGHT";
    KeyStroke.KEY_CODE_TEXTS[40] = "DOWN";
    KeyStroke.KEY_CODE_TEXTS[45] = "INSERT";
    KeyStroke.KEY_CODE_TEXTS[46] = "DELETE";
    KeyStroke.KEY_CODE_TEXTS[48] = "0";
    KeyStroke.KEY_CODE_TEXTS[49] = "1";
    KeyStroke.KEY_CODE_TEXTS[50] = "2";
    KeyStroke.KEY_CODE_TEXTS[51] = "3";
    KeyStroke.KEY_CODE_TEXTS[52] = "4";
    KeyStroke.KEY_CODE_TEXTS[53] = "5";
    KeyStroke.KEY_CODE_TEXTS[54] = "6";
    KeyStroke.KEY_CODE_TEXTS[55] = "7";
    KeyStroke.KEY_CODE_TEXTS[56] = "8";
    KeyStroke.KEY_CODE_TEXTS[57] = "9";
    KeyStroke.KEY_CODE_TEXTS[65] = "A";
    KeyStroke.KEY_CODE_TEXTS[66] = "B";
    KeyStroke.KEY_CODE_TEXTS[67] = "C";
    KeyStroke.KEY_CODE_TEXTS[68] = "D";
    KeyStroke.KEY_CODE_TEXTS[69] = "E";
    KeyStroke.KEY_CODE_TEXTS[70] = "F";
    KeyStroke.KEY_CODE_TEXTS[71] = "G";
    KeyStroke.KEY_CODE_TEXTS[72] = "H";
    KeyStroke.KEY_CODE_TEXTS[73] = "I";
    KeyStroke.KEY_CODE_TEXTS[74] = "J";
    KeyStroke.KEY_CODE_TEXTS[75] = "K";
    KeyStroke.KEY_CODE_TEXTS[76] = "L";
    KeyStroke.KEY_CODE_TEXTS[77] = "M";
    KeyStroke.KEY_CODE_TEXTS[78] = "N";
    KeyStroke.KEY_CODE_TEXTS[79] = "O";
    KeyStroke.KEY_CODE_TEXTS[80] = "P";
    KeyStroke.KEY_CODE_TEXTS[81] = "Q";
    KeyStroke.KEY_CODE_TEXTS[82] = "R";
    KeyStroke.KEY_CODE_TEXTS[83] = "S";
    KeyStroke.KEY_CODE_TEXTS[84] = "T";
    KeyStroke.KEY_CODE_TEXTS[85] = "U";
    KeyStroke.KEY_CODE_TEXTS[86] = "V";
    KeyStroke.KEY_CODE_TEXTS[87] = "W";
    KeyStroke.KEY_CODE_TEXTS[88] = "X";
    KeyStroke.KEY_CODE_TEXTS[89] = "Y";
    KeyStroke.KEY_CODE_TEXTS[90] = "Z";
    KeyStroke.KEY_CODE_TEXTS[91] = "META";
    KeyStroke.KEY_CODE_TEXTS[92] = "META";
    KeyStroke.KEY_CODE_TEXTS[96] = "NUMPAD0";
    KeyStroke.KEY_CODE_TEXTS[97] = "NUMPAD1";
    KeyStroke.KEY_CODE_TEXTS[98] = "NUMPAD2";
    KeyStroke.KEY_CODE_TEXTS[99] = "NUMPAD3";
    KeyStroke.KEY_CODE_TEXTS[100] = "NUMPAD4";
    KeyStroke.KEY_CODE_TEXTS[101] = "NUMPAD5";
    KeyStroke.KEY_CODE_TEXTS[102] = "NUMPAD6";
    KeyStroke.KEY_CODE_TEXTS[103] = "NUMPAD7";
    KeyStroke.KEY_CODE_TEXTS[104] = "NUMPAD8";
    KeyStroke.KEY_CODE_TEXTS[105] = "NUMPAD9";
    KeyStroke.KEY_CODE_TEXTS[106] = "MULTIPLY";
    KeyStroke.KEY_CODE_TEXTS[107] = "ADD";
    KeyStroke.KEY_CODE_TEXTS[109] = "VK_SUBTRACT";
    KeyStroke.KEY_CODE_TEXTS[110] = "VK_DECIMAL";
    KeyStroke.KEY_CODE_TEXTS[111] = "VK_DIVIDE";
    KeyStroke.KEY_CODE_TEXTS[112] = "F1";
    KeyStroke.KEY_CODE_TEXTS[113] = "F2";
    KeyStroke.KEY_CODE_TEXTS[114] = "F3";
    KeyStroke.KEY_CODE_TEXTS[115] = "F4";
    KeyStroke.KEY_CODE_TEXTS[116] = "F5";
    KeyStroke.KEY_CODE_TEXTS[117] = "F6";
    KeyStroke.KEY_CODE_TEXTS[118] = "F7";
    KeyStroke.KEY_CODE_TEXTS[119] = "F8";
    KeyStroke.KEY_CODE_TEXTS[120] = "F9";
    KeyStroke.KEY_CODE_TEXTS[121] = "F10";
    KeyStroke.KEY_CODE_TEXTS[122] = "F11";
    KeyStroke.KEY_CODE_TEXTS[123] = "F12";
    KeyStroke.KEY_CODE_TEXTS[144] = "VK_NUM_LOCK";
    KeyStroke.KEY_CODE_TEXTS[145] = "VK_SCROLL_LOCK";
    KeyStroke.KEY_CODE_TEXTS[186] = "VK_SEMICOLON";
    KeyStroke.KEY_CODE_TEXTS[187] = "VK_EQUALS";
    KeyStroke.KEY_CODE_TEXTS[188] = "VK_COMMA";
    KeyStroke.KEY_CODE_TEXTS[190] = "VK_PERIOD";
    KeyStroke.KEY_CODE_TEXTS[191] = "VK_SLASH";
    KeyStroke.KEY_CODE_TEXTS[219] = "VK_OPEN_BRACKET";
    KeyStroke.KEY_CODE_TEXTS[220] = "VK_BACK_SLASH";
    KeyStroke.KEY_CODE_TEXTS[221] = "VK_CLOSE_BRACKET";
    KeyStroke.KEY_CODE_TEXTS[222] = "VK_QUOTE";
  }

  var keyStroke = "";
  var keyName = KeyStroke.KEY_CODE_TEXTS[ev.keyCode];
  if (keyName) {
    if (ev.ctrlKey) {
      keyStroke += "control ";
    }
    if (ev.altKey) {
      keyStroke += "alt ";
    }
    if (ev.metaKey) {
      keyStroke += "meta ";
    }
    if (ev.shiftKey) {
      keyStroke += "shift ";
    }
    var nameWithoutVK = keyName.indexOf('VK_') === 0
        ? keyName.substring(3)
        : keyName;
    if (keyEventType !== undefined) {
      keyStroke += (keyEventType == "keyup" ? "released " : "pressed ");
    }
    keyStroke += nameWithoutVK;
  }
  return keyStroke;
}
