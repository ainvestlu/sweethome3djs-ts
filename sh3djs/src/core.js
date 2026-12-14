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
        throw new UnsupportedOperationError("Collator.IDENTICAL is not bridged");
      } else if (newStrength !== Collator.PRIMARY && newStrength !== Collator.SECONDARY && newStrength !== Collator.TERTIARY) {
        throw new IllegalArgumentError("Incorrect comparison level.");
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
    throw new UnsupportedOperationError("Only the bytes of a PRIMARY collation key are bridged");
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
    throw new IllegalArgumentError('The input currency code: "' + currencyCode + '" must have a length of 3 characters');
  }
  if (!/^[A-Z][A-Z]/.test(currencyCode)) {
    throw new IllegalArgumentError('The country code: "' + currencyCode.substring(0, 2) + '" is not a valid ISO 3166 code');
  }
  for (var i = 0; i < Currency.fractionDigits.length; i++) {
    var entry = Currency.fractionDigits[i];
    var colon = entry.indexOf(":");
    if ((" " + entry.substring(colon + 1) + " ").indexOf(" " + currencyCode + " ") >= 0) {
      var fractionDigits = parseInt(entry.substring(0, colon), 10);
      return { getDefaultFractionDigits: function() { return fractionDigits; } };
    }
  }
  throw new IllegalArgumentError('The input currency code: "' + currencyCode + '" is not a valid ISO 4217 code');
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
  var trimmed = Strings.trim(text);
  if (trimmed.length === 0) {
    throw new NumberFormatError("empty String");
  }
  var invalid = function() {
    return new NumberFormatError("For input string: \"" + trimmed + "\"");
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
    throw new NumberFormatError("multiple points");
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
 * Returns the BigInt Java's <code>Integer.parseInt(text, radix)</code> or <code>Long.parseLong(text, radix)</code> reads from
 * <code>text</code>, when it lies within [<code>min</code>, <code>max</code>]: an optional sign, then at least one digit
 * (Chars.digit, so a decimal digit of any script). Anything else throws Java's NumberFormatException, <code>For input string:
 * "&lt;text&gt;"</code> followed by <code>under radix &lt;radix&gt;</code> when the radix is not 10.
 * @ignore
 */
function parseJavaInteger(text, radix, min, max) {
  if (text == null) {
    throw new NumberFormatError("Cannot parse null string: null");
  }
  var negative = text.charAt(0) === "-";
  var start = negative || text.charAt(0) === "+" ? 1 : 0;
  var value = BigInt(0);
  var bigRadix = BigInt(radix);
  for (var i = start; i < text.length; i++) {
    var digit = Chars.digit(text.charAt(i), radix);
    if (digit < 0) {
      break;
    }
    value = value * bigRadix + BigInt(digit);
  }
  value = negative ? -value : value;
  if (start === text.length || i < text.length || value < min || value > max) {
    throw new NumberFormatError("For input string: \"" + text + "\"" + (radix === 10 ? "" : " under radix " + radix));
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
 * The paths Java builds by appending a <code>Rectangle2D.Float</code> or an <code>Ellipse2D.Float</code> through its path iterator,
 * transformed or not, to a <code>GeneralPath</code>: java.awt.geom's <code>RectIterator</code> and <code>EllipseIterator</code> compute
 * each point of their segments as a float (<code>currentSegment(float[])</code>: the corner plus the size, in floats, for a rectangle;
 * <code>(float)(x + ctrl * w)</code> for an ellipse's curves) before the transform, the transform's result is a float again, and the
 * <code>GeneralPath</code>, a <code>Path2D.Float</code>, stores floats. the page's old geom.js (deleted at the switch) did all three in doubles; our <code>GeomPath2D.Float</code> now does them as Java does, and this bridge
 * reproduces the same until the page-code wave. Each returns a <code>GeneralPath</code> holding Java's float points, an empty one for a negative width or height (the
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
 * @param {AffineTransform} transform  or null
 * @return {number[]}
 */
Path2DFloat.transformed = function(coordinates, transform) {
  if (transform != null) {
    transform.transform(coordinates, 0, coordinates, 0, coordinates.length / 2);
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
 * @param {AffineTransform} transform  or null
 * @return {GeneralPath}
 */
Path2DFloat.rectangle = function(x, y, width, height, transform) {
  var w = Math.fround(width);
  var h = Math.fround(height);
  if (w < 0 || h < 0) {
    // RectIterator: index = 6, no segment
    return new GeneralPath();
  }
  var left = Math.fround(x);
  var top = Math.fround(y);
  var right = Math.fround(left + w);
  var bottom = Math.fround(top + h);
  var points = Path2DFloat.transformed([left, top, right, top, right, bottom, left, bottom, left, top], transform);
  var path = new GeneralPath();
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
 * the height are rounded to floats and the far sides may differ from the corner given. the old geom.js's <code>setRect</code> stored the doubles.
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 * @return {Rectangle2D.Float}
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
  return new Rectangle2D.Float(Math.fround(minX), Math.fround(minY), Math.fround(maxX - minX), Math.fround(maxY - minY));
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
 * @param {AffineTransform} transform  or null
 * @return {GeneralPath}
 */
Path2DFloat.ellipse = function(x, y, width, height, transform) {
  var w = Math.fround(width);
  var h = Math.fround(height);
  if (w < 0 || h < 0) {
    // EllipseIterator: index = 6, no segment
    return new GeneralPath();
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
  var path = new GeneralPath();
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
 * the old geom.js's own <code>createTransformedShape</code> kept the doubles. <code>path</code> is unchanged.
 * Adapted from java.awt.geom.Path2D.createTransformedShape and Path2D.Float.transform (OpenJDK 21)
 * @param {GeneralPath} path
 * @param {AffineTransform} transform  or null
 * @return {GeneralPath}
 */
Path2DFloat.createTransformedShape = function(path, transform) {
  var result = new GeneralPath(path.getWindingRule());
  var coordinates = [0, 0, 0, 0, 0, 0];
  for (var it = path.getPathIterator(null); !it.isDone(); it.next()) {
    var type = it.currentSegment(coordinates);
    // the point count of each segment type: SEG_MOVETO, SEG_LINETO, SEG_QUADTO, SEG_CUBICTO, SEG_CLOSE
    var points = Path2DFloat.transformed(coordinates.slice(0, 2 * [1, 1, 2, 3, 0][type]), transform);
    if (type === PathIterator.SEG_MOVETO) {
      result.moveTo(points[0], points[1]);
    } else if (type === PathIterator.SEG_LINETO) {
      result.lineTo(points[0], points[1]);
    } else if (type === PathIterator.SEG_QUADTO) {
      result.quadTo(points[0], points[1], points[2], points[3]);
    } else if (type === PathIterator.SEG_CUBICTO) {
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
    throw new IllegalArgumentError("null source");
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
  var hash = key === null ? 0 : Strings.hashCode(key);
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
 * <code>tieBreakOrder</code>, which for two distinct keys is reached only with a null one (<code>Objects.identityHashCode(null)</code> is 0) and puts null first.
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
          throw new ConcurrentModificationError();
        }
        if (index >= keys.length) {
          throw new NoSuchElementError();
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
 *              or throws a ParseError if position isn't given
 */
Format.prototype.parseObject = function(string, position) {
  var exactParsing = position === undefined;
  if (position === undefined) {
    position = new ParsePosition(0);
  }
  var value = this.parse(string, position);
  if (exactParsing && position.getIndex() !== string.length) {
    throw new ParseError(string, position.getIndex());
  }
  return value;
}

/**
 * Returns the date or number parsed from the given string and updates optional parse position.
 * @param {string} string a date or number with English notation
 * @param {ParsePosition} [parsePosition]
 * @return the parsed date or number or if the string can't be parsed, <code>null</code> when position is given
 *              or throws a ParseError if position isn't given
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
          throw new ParseError(s, 0);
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
  if (Locales.getDefault() != this.formatLocale) {
    this.formatLocale = Locales.getDefault();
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
    var priceFormat = new Intl.NumberFormat(Locales.getDefault().replace('_', '-'), {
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

    var formatLocale = Locales.getDefault();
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
