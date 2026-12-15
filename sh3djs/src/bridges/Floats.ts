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
 * The helpers of java.lang.Float: its bits, comparison, text and parse, and the float arrays of the core. A float is a number rounded
 * to the nearest float (<code>Math.fround</code>).
 * Adapted from java.lang.Float
 */
namespace Floats {
    /**
     * The binary format a number is read into: the significand bits, the smallest unit and the largest exponent of the format, the decimal
     * exponent of the first power of ten beyond it (above: Infinity) and below its half unit (under: 0), the same for a hexadecimal
     * number's leading bit, and how the number is rounded to the format (a float is the double's <code>Math.fround</code>).
     */
    export interface BinaryFormat {
        significandBits: number;
        minimumUnit: number;
        maximumExponent: number;
        decimalOverflow: number;
        decimalUnderflow: number;
        binaryOverflow: number;
        binaryUnderflow: number;
        round(value: number): number;
    }

    /**
     * The two binary formats <code>parseNumber</code> reads a number into. They are not members of <code>java.lang.Float</code>:
     * <code>Doubles.parseDouble</code> reads its number with them.
     */
    export const formats: { float: BinaryFormat; double: BinaryFormat } = {
        float: {
            significandBits: 24, minimumUnit: -149, maximumExponent: 127,
            decimalOverflow: 38, decimalUnderflow: -46, binaryOverflow: 128, binaryUnderflow: -151,
            round: (value: number): number => Math.fround(value)
        },
        double: {
            significandBits: 53, minimumUnit: -1074, maximumExponent: 1023,
            decimalOverflow: 308, decimalUnderflow: -325, binaryOverflow: 1024, binaryUnderflow: -1076,
            round: (value: number): number => value
        }
    };

    interface ExactArithmetic {
        zero: bigint;
        one: bigint;
        two: bigint;
        powerOfTen(n: number): bigint;
        powerOfTwo(n: number): bigint;
        bitLength(n: bigint): number;
        roundToBinary(numerator: bigint, denominator: bigint, format: BinaryFormat): number;
    }

    let cachedArithmetic: ExactArithmetic | undefined;

    /** A float and its bits, one on the other: the writes of <code>floatToIntBits</code> and <code>fastDecimal</code> allocate nothing. */
    const floatView = new Float32Array(1);
    const intView = new Int32Array(floatView.buffer);

    /**
     * Returns the exact arithmetic of <code>toString</code> and <code>parseNumber</code>, on BigInts: the powers of ten and of two, and
     * the rounding of a positive fraction to the nearest number of a format. Built at its first call, so that an engine without BigInt
     * (before ES2020) still loads the core and fails only there (docs/TYPING.md).
     */
    function exact(): ExactArithmetic {
        if (cachedArithmetic === undefined) {
            cachedArithmetic = exactArithmetic();
        }
        return cachedArithmetic;
    }

    function exactArithmetic(): ExactArithmetic {
        const zero = BigInt(0);
        const one = BigInt(1);
        const two = BigInt(2);
        const tens = [one];
        const powerOfTen = (n: number): bigint => {
            while (tens.length <= n) {
                tens.push(tens[tens.length - 1] * BigInt(10));
            }
            return tens[n];
        };
        const powerOfTwo = (n: number): bigint => one << BigInt(n);
        const bitLength = (n: bigint): number => n.toString(2).length;
        /**
         * Returns the number of <code>format</code> nearest <code>numerator / denominator</code> (positive BigInts), half to even, subnormals included
         * and Infinity from the first power of two beyond the format, as IEEE 754 and Java's FloatingDecimal round a decimal to a float or a double,
         * in one rounding.
         */
        const roundToBinary = (numerator: bigint, denominator: bigint, format: BinaryFormat): number => {
            // the exponent b of the leading bit: 2^b <= numerator / denominator < 2^(b + 1)
            let b = bitLength(numerator) - bitLength(denominator);
            if (numerator * powerOfTwo(Math.max(-b, 0)) < denominator * powerOfTwo(Math.max(b, 0))) {
                b--;
            }
            if (b > format.maximumExponent) {
                return Infinity;
            }
            // the exponent of the last significand bit: all the significand bits for a normal number, a subnormal's last bit is the smallest unit
            const unit = Math.max(b - (format.significandBits - 1), format.minimumUnit);
            const scaledNumerator = numerator * powerOfTwo(Math.max(-unit, 0));
            const scaledDenominator = denominator * powerOfTwo(Math.max(unit, 0));
            let significand = scaledNumerator / scaledDenominator;
            const twiceRemainder = (scaledNumerator - significand * scaledDenominator) * two;
            if (twiceRemainder > scaledDenominator || twiceRemainder === scaledDenominator && significand % two === one) {
                significand += one;
            }
            // at most 2^(significand bits) times 2^unit, exact in a double; one power beyond the format becomes Infinity
            return format.round(Number(significand) * Math.pow(2, unit));
        };
        return { zero, one, two, powerOfTen, powerOfTwo, bitLength, roundToBinary };
    }

    /**
     * Returns the IEEE 754 single-precision bits of the given value as a signed int, every NaN as 0x7fc00000.
     * Adapted from java.lang.Float.floatToIntBits
     */
    export function floatToIntBits(value: number): number {
        if (value !== value) {
            // NaN: Java collapses every NaN to the canonical one
            return 0x7fc00000;
        }
        floatView[0] = value;
        return intView[0];
    }

    /**
     * Returns -1, 0 or 1 as the float <code>value1</code> is less than, equal to or greater than <code>value2</code>, -0 less than 0
     * and NaN greater than every other value and equal to itself. Each argument is a Java float: a number is rounded to the nearest
     * float first, as Java's (float) cast does.
     * Adapted from java.lang.Float.compare
     */
    export function compare(value1: number, value2: number): number {
        const float1 = Math.fround(value1);
        const float2 = Math.fround(value2);
        if (float1 < float2) {
            return -1;
        } else if (float1 > float2) {
            return 1;
        } else {
            const bits1 = floatToIntBits(float1);
            const bits2 = floatToIntBits(float2);
            return bits1 === bits2 ? 0 : (bits1 < bits2 ? -1 : 1);
        }
    }

    /**
     * Returns <code>true</code> when both boxed values are null, or neither is and <code>value1.equals(value2)</code>: the bits of the two
     * numbers are the same, so NaN equals NaN and 0 and -0 differ. It is the test of Java's <code>value != this.value && (value == null ||
     * !value.equals(this.value))</code> on a <code>Float</code> (<code>Float.equals</code>), and the same on a <code>Double</code>
     * (<code>Double.equals</code>: a float is a double here, so one function serves both). A number is compared as it is, not rounded.
     * Adapted from java.lang.Float.equals and java.lang.Double.equals
     */
    export function equals(value1: number | null, value2: number | null): boolean {
        return value1 == null ? value2 == null : value2 != null && Object.is(value1, value2);
    }

    /** The digits of a decimal (no trailing zero but a lone one) and the position of its point: the decimal is 0.<code>digits</code> times 10^<code>point</code>. */
    interface Decimal {
        digits: string;
        point: number;
    }

    /**
     * Returns -1, 0 or 1 as the decimal <code>digits</code> times 10 to the power <code>decimalAt</code> minus their count is below, equal to or above
     * the exact value of <code>magnitude</code>, a finite positive double, by the exact arithmetic (<code>DecimalFormat</code> asks it where the shortest
     * digits of a double end on a tie of the fraction it keeps).
     */
    export function compareDecimal(digits: string, decimalAt: number, magnitude: number): number {
        const arithmetic = exact();
        const view = new DataView(new ArrayBuffer(8));
        view.setFloat64(0, magnitude);
        const high = view.getUint32(0);
        const biasedExponent = (high >>> 20) & 0x7ff;
        let significand = (high & 0xfffff) * 4294967296 + view.getUint32(4);
        let exponent = -1074;
        if (biasedExponent > 0) {
            significand += 4503599627370496;
            exponent = biasedExponent - 1075;
        }
        const tens = decimalAt - digits.length;
        const decimal = BigInt(digits) * arithmetic.powerOfTen(Math.max(tens, 0)) * arithmetic.powerOfTwo(Math.max(-exponent, 0));
        const binary = BigInt(significand) * arithmetic.powerOfTen(Math.max(-tens, 0)) * arithmetic.powerOfTwo(Math.max(exponent, 0));
        return decimal < binary ? -1 : decimal > binary ? 1 : 0;
    }

    /** The digits without their trailing zeros, but for the first digit ("100" is "1", "0" is "0"). */
    function withoutTrailingZeros(digits: string): string {
        return digits.replace(/([^0])0+$/, "$1");
    }

    /**
     * Returns the decimal Java's <code>Float.toString</code> picks for the positive float <code>x</code> (a significand of
     * <code>significand</code> times 2^<code>exponent</code>), by the exact arithmetic: the decimal of the fewest digits that rounds to
     * <code>x</code>, the closest to it among them, the even one of two; when one digit is enough, the closest among the decimals of one or
     * two digits.
     */
    function exactDecimal(x: number, significand: number, biasedExponent: number, exponent: number): Decimal {
        const arithmetic = exact();
        // The decimals that round to x lie between the midpoints with its two neighbours, counted in units of 2^(exponent - 2): the
        // neighbour below a normal power of two is half as far. A midpoint itself rounds to x when its significand is even
        const center = BigInt(4 * significand);
        const low = BigInt(4 * significand - (significand === 0x800000 && biasedExponent > 1 ? 1 : 2));
        const high = BigInt(4 * significand + 2);
        const inclusive = significand % 2 === 0;
        const unitExponent = exponent - 2;
        // Returns [least, greatest, nearest] multiplier c of 10^q such that c * 10^q rounds to x, nearest the multiplier closest to x
        // (the even one of two); least > greatest when no multiple of 10^q rounds to x
        const multipliers = (q: number): bigint[] => {
            const scale = arithmetic.powerOfTen(Math.max(q, 0)) * arithmetic.powerOfTwo(Math.max(-unitExponent, 0));
            const units = arithmetic.powerOfTen(Math.max(-q, 0)) * arithmetic.powerOfTwo(Math.max(unitExponent, 0));
            const lowUnits = low * units;
            let least = lowUnits / scale;
            if (least * scale < lowUnits || !inclusive && least * scale === lowUnits) {
                least += arithmetic.one;
            }
            const highUnits = high * units;
            let greatest = highUnits / scale;
            if (!inclusive && greatest * scale === highUnits) {
                greatest -= arithmetic.one;
            }
            const centerUnits = center * units;
            let nearest = centerUnits / scale;
            const twiceRemainder = (centerUnits - nearest * scale) * arithmetic.two;
            if (twiceRemainder > scale || twiceRemainder === scale && nearest % arithmetic.two === arithmetic.one) {
                nearest += arithmetic.one;
            }
            return [least, greatest, nearest < least ? least : (nearest > greatest ? greatest : nearest)];
        };
        // the greatest q such that a multiple of 10^q rounds to x: its decimals have the fewest digits; Math.log10 may be one off
        let q = Math.floor(Math.log10(x)) + 2;
        let range = multipliers(q);
        while (range[0] > range[1]) {
            range = multipliers(--q);
        }
        let chosen = range[2];
        if (range[1] < BigInt(10)) {
            // One digit is enough: the closest decimal of one or two digits. Those from 10^q up are multiples of 10^(q - 1); when 10^q
            // itself rounds to x, those below it are multiples of 10^(q - 2) less than 100 * 10^(q - 2) (9.8E-45, not 1.0E-44). R never
            // reaches 10^(q + 1), nor 10^(q - 1)
            const tens = multipliers(q - 1);
            const hundreds = multipliers(q - 2);
            // the multiples of 10^(q - 2) below 10^q: 99 at most (a multiple of 10^q that rounds to x is 100 multiples of 10^(q - 2), so the greatest one is never below 99)
            const hundredsGreatest = BigInt(99);
            chosen = tens[2];
            // Compares the distances to x of multiplier * 10^(q - 2 + tensDigit), all times 10^max(2 - q, 0) * 2^max(-unitExponent, 0), which
            // makes them integers
            const xScaled = center * arithmetic.powerOfTwo(Math.max(unitExponent, 0)) * arithmetic.powerOfTen(Math.max(2 - q, 0));
            const distance = (multiplier: bigint, tensDigit: number): bigint => {
                const scaled = multiplier * arithmetic.powerOfTen(tensDigit + Math.max(q - 2, 0)) * arithmetic.powerOfTwo(Math.max(-unitExponent, 0));
                return scaled > xScaled ? scaled - xScaled : xScaled - scaled;
            };
            if (hundreds[0] <= hundredsGreatest) {
                const below = hundreds[2] > hundredsGreatest ? hundredsGreatest : hundreds[2];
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
        const printed = chosen.toString();
        const digits = withoutTrailingZeros(printed);
        q += printed.length - digits.length;
        return { digits, point: q + digits.length };
    }

    /** The digits of the text <code>Number.prototype.toExponential</code> gives (<code>d.ddde+x</code>) without the point, and its exponent. */
    function exponentialDigits(text: string): Decimal {
        const e = text.indexOf("e");
        const mantissa = text.substring(0, e).replace(".", "");
        return { digits: mantissa, point: Number(text.substring(e + 1)) + 1 };
    }

    /**
     * Returns the decimal Java's <code>Float.toString</code> picks for the positive float <code>x</code> with the browser's own number
     * printing, or null when it cannot tell that the answer is the same as <code>exactDecimal</code>'s. For each length from 2 digits
     * (Java takes the closest decimal of one or two digits when one is enough, and every one-digit decimal is a two-digit one) to 9, the
     * decimal of that length closest to <code>x</code> (<code>toExponential</code> rounds the exact value of <code>x</code>) is the answer of
     * the length when it reads back to <code>x</code>: the decimals that round to <code>x</code> lie on both sides of it, as far on one as on the other
     * unless its significand is a power of two, so the closest one is among them whenever one is. Null where the browser's text could differ from Java's:
     * a significand that is a power of two (its interval is asymmetric: a farther decimal may be shorter), a decimal that is a midpoint of
     * <code>x</code> and a neighbouring float (the browser would round twice: to a double, then to a float), a tie of two decimals of the length
     * (Java takes the even one, the browser the greater) and the largest exponent.
     */
    function fastDecimal(x: number, bits: number, significand: number, biasedExponent: number): Decimal | null {
        if ((significand & (significand - 1)) === 0 || biasedExponent === 254) {
            return null;
        }
        intView[0] = bits + 1;
        const above = floatView[0];
        intView[0] = bits - 1;
        const below = floatView[0];
        // the midpoints of two floats are exact doubles
        const midAbove = (x + above) / 2;
        const midBelow = (x + below) / 2;
        for (let length = 2; length <= 9; length++) {
            const text = x.toExponential(length - 1);
            const candidate = Number(text);
            if (candidate === midAbove || candidate === midBelow) {
                return null;
            }
            if (Math.fround(candidate) === x) {
                const longer = x.toExponential(length);
                if (longer.charAt(longer.indexOf("e") - 1) === "5" && Number(longer) === x) {
                    return null;
                }
                const decimal = exponentialDigits(text);
                return { digits: withoutTrailingZeros(decimal.digits), point: decimal.point };
            }
        }
        return null;
    }

    function zeros(count: number): string {
        let text = "";
        while (text.length < count) {
            text += "0";
        }
        return text;
    }

    /**
     * Returns the string Java's <code>Float.toString</code> gives for the float nearest <code>value</code>, as OpenJDK 19 and later print
     * it: the decimal <i>d</i> of the fewest digits that rounds to the float (the closest one to the float among them, the even one of two;
     * when one digit is enough, the closest among the decimals of one or two digits), in plain notation from 10^-3 up to but not
     * including 10^7 (<code>100.0</code>, <code>0.001</code>, at least one digit after the point), else in computerized scientific
     * notation (<code>1.0E-5</code>, <code>1.0E7</code>, <code>1.4E-45</code>); <code>NaN</code>, <code>Infinity</code>,
     * <code>-Infinity</code>, <code>0.0</code> and <code>-0.0</code> as they are. The decimal comes from the browser's number printing when that
     * is certain to be Java's (<code>fastDecimal</code>), else from the exact arithmetic.
     * Adapted from java.lang.Float.toString(float) (OpenJDK 21, its javadoc) and jdk.internal.math.FloatToDecimal
     */
    export function toString(value: number): string {
        const x = Math.fround(value);
        if (x !== x) {
            return "NaN";
        } else if (x === Infinity || x === -Infinity) {
            return x > 0 ? "Infinity" : "-Infinity";
        } else if (x === 0) {
            return 1 / x < 0 ? "-0.0" : "0.0";
        }
        const sign = x < 0 ? "-" : "";
        const magnitude = Math.abs(x);
        const bits = floatToIntBits(magnitude);
        const biasedExponent = bits >>> 23;
        // x = significand * 2^exponent
        const significand = biasedExponent === 0 ? bits : (bits & 0x7fffff) + 0x800000;
        const exponent = biasedExponent === 0 ? -149 : biasedExponent - 150;
        const fast = fastDecimal(magnitude, bits, significand, biasedExponent);
        const decimal = fast == null ? exactDecimal(magnitude, significand, biasedExponent, exponent) : fast;
        const digits = decimal.digits;
        // d = 0.digits * 10^(point)
        const point = decimal.point;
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
     * Java's NullPointerException, a TypeError. It is not a method of <code>java.lang.Float</code>: <code>parseFloat</code> and
     * <code>Doubles.parseDouble</code> are its two calls.
     * Adapted from java.lang.Float.parseFloat(String), java.lang.Double.parseDouble(String) and
     * jdk.internal.math.FloatingDecimal.readJavaFormatString and parseHexString (OpenJDK 21)
     */
    export function parseNumber(text: string, format: BinaryFormat): number {
        if (text == null) {
            throw new TypeError("Cannot invoke \"String.trim()\" because \"in\" is null");
        }
        const arithmetic = exact();
        if (format === formats.float && plainDecimal.test(text)) {
            const nearest = fastFloat(text);
            if (nearest === nearest) {
                return nearest;
            }
        }
        const trimmed = Strings.trim(text);
        if (trimmed.length === 0) {
            throw new NumberFormatError("empty String");
        }
        const invalid = (): NumberFormatError => new NumberFormatError("For input string: \"" + trimmed + "\"");
        const negative = trimmed.charAt(0) === "-";
        const start = negative || trimmed.charAt(0) === "+" ? 1 : 0;
        const unsigned = trimmed.substring(start);
        const signed = (magnitude: number): number => negative ? -magnitude : magnitude;
        if (unsigned.charAt(0) === "N" || unsigned.charAt(0) === "I") {
            if (unsigned === "NaN") {
                return NaN;
            } else if (unsigned === "Infinity") {
                return signed(Infinity);
            }
            throw invalid();
        } else if (/^0[xX]/.test(unsigned)) {
            const hexadecimal = /^[+-]?0[xX](?:([0-9a-fA-F]+)\.?|([0-9a-fA-F]*)\.([0-9a-fA-F]+))[pP]([+-]?)([0-9]+)[fFdD]?$/.exec(trimmed);
            if (hexadecimal == null) {
                throw invalid();
            }
            const fraction = hexadecimal[3] !== undefined ? hexadecimal[3] : "";
            const hexadecimalDigits = (hexadecimal[1] !== undefined ? hexadecimal[1] : hexadecimal[2]) + fraction;
            const hexadecimalValue = BigInt("0x" + hexadecimalDigits);
            if (hexadecimalValue === arithmetic.zero) {
                return signed(0);
            }
            const binaryDigits = hexadecimal[5].replace(/^0+(?=.)/, "");
            // an exponent beyond an int (Integer.parseInt refuses it): Infinity or 0, whatever the significand
            if (binaryDigits.length > 10 || Number(binaryDigits) > 2147483647) {
                return signed(hexadecimal[4] === "-" ? 0 : Infinity);
            }
            const binaryExponent = (hexadecimal[4] === "-" ? -Number(binaryDigits) : Number(binaryDigits)) - 4 * fraction.length;
            // the exponent of the leading bit, beyond the format: Infinity above its largest power of two, 0 below its half unit
            const leadingBit = arithmetic.bitLength(hexadecimalValue) - 1 + binaryExponent;
            if (leadingBit > format.binaryOverflow) {
                return signed(Infinity);
            } else if (leadingBit < format.binaryUnderflow) {
                return signed(0);
            }
            return signed(arithmetic.roundToBinary(hexadecimalValue * arithmetic.powerOfTwo(Math.max(binaryExponent, 0)),
                arithmetic.powerOfTwo(Math.max(-binaryExponent, 0)), format));
        }
        // readJavaFormatString reads the digits and points first, and throws at the second point
        const digitsAndPoints = unsigned.replace(/[^0-9.][\s\S]*$/, "");
        if (digitsAndPoints.indexOf(".") !== digitsAndPoints.lastIndexOf(".")) {
            throw new NumberFormatError("multiple points");
        }
        const decimal = /^([0-9]*)(?:\.([0-9]*))?(?:[eE]([+-]?)([0-9]+))?[fFdD]?$/.exec(unsigned);
        if (decimal == null || decimal[1].length === 0 && (decimal[2] === undefined || decimal[2].length === 0)) {
            throw invalid();
        }
        const fractionDigits = decimal[2] !== undefined ? decimal[2] : "";
        const digits = (decimal[1] + fractionDigits).replace(/^0+/, "");
        if (digits.length === 0) {
            return signed(0);
        }
        const exponentDigits = decimal[4] !== undefined ? decimal[4].replace(/^0+(?=.)/, "") : "0";
        // an exponent of more than 10 digits puts every number Java reads beyond the floats (as readJavaFormatString's expLimit does)
        const decimalExponent = exponentDigits.length > 10 ? 1E10 : Number(exponentDigits);
        // the number is digits * 10^power, its leading digit of weight 10^(power + digits.length - 1)
        const power = (decimal[3] === "-" ? -decimalExponent : decimalExponent) - fractionDigits.length;
        const leadingDigit = power + digits.length - 1;
        if (leadingDigit > format.decimalOverflow) {
            // beyond the largest number of the format and its half unit (10^39 and more for a float): Infinity
            return signed(Infinity);
        } else if (leadingDigit < format.decimalUnderflow) {
            // under half of the smallest number of the format (below 10^-46 for a float): 0
            return signed(0);
        }
        const digitsValue = BigInt(digits);
        return signed(arithmetic.roundToBinary(digitsValue * arithmetic.powerOfTen(Math.max(power, 0)), arithmetic.powerOfTen(Math.max(-power, 0)), format));
    }

    /** The decimals the fast path reads: what an OBJ or a number printed by a program looks like, with no space, plus sign or suffix. */
    const plainDecimal = /^-?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;

    /**
     * Returns the float nearest the decimal <code>text</code> (a <code>plainDecimal</code>: an optional minus, digits with an optional point and exponent, no space or suffix) when the browser's
     * own double of it decides it, else NaN (the caller then rounds exactly). The double is the decimal rounded once, and rounding that double to a float
     * is the decimal rounded to a float unless the two roundings differ: the decimal and its double then lie on two sides of a midpoint of two floats, or
     * the double is the midpoint itself. So the answer is taken only when the double is farther than two of its units from both midpoints of its float
     * (a margin over the one unit a rounding moves it), and the float is a normal one below the largest: subnormals, the overflow edge and every near-tie
     * go the exact way.
     */
    function fastFloat(text: string): number {
        const negative = text.charAt(0) === "-";
        const value = Number(negative ? text.substring(1) : text);
        const nearest = Math.fround(value);
        if (!(nearest >= 1.1754943508222875E-38 && nearest < 3.4028234663852886E38)) {
            return NaN;
        }
        const bits = floatToIntBits(nearest);
        intView[0] = bits + 1;
        const upper = (nearest + floatView[0]) / 2;
        intView[0] = bits - 1;
        const lower = (nearest + floatView[0]) / 2;
        const margin = value * 4.440892098500626E-16;
        return Math.abs(value - upper) > margin && Math.abs(value - lower) > margin ? (negative ? -nearest : nearest) : NaN;
    }

    /**
     * Returns the float Java's <code>Float.parseFloat</code> reads from <code>text</code> (see <code>parseNumber</code>): rounded once to the
     * nearest float, or Java's NumberFormatException for a text that is not a number, Java's NullPointerException (a TypeError) for a null one.
     * Adapted from java.lang.Float.parseFloat(String)
     */
    export function parseFloat(text: string): number {
        return parseNumber(text, formats.float);
    }

    /**
     * Returns a copy of <code>values</code> as the floats Java's <code>float []</code> holds: a new array of the elements rounded to floats
     * (<code>-0</code> and <code>NaN</code> are floats and stay), where <code>toFloatArray</code> keeps the array itself when it holds floats
     * already. A null array throws a TypeError, as Java's NullPointerException.
     */
    export function copyOf(values: ReadonlyArray<number>): number[] {
        return values.map((value) => Math.fround(value));
    }

    /**
     * Returns a copy of <code>values</code> as the floats Java's <code>float [][]</code> holds: a new array of new rows of the elements rounded to
     * floats, as <code>copyOf</code> does one row. A null array throws a TypeError.
     */
    export function copyOf2D(values: ReadonlyArray<ReadonlyArray<number>>): number[][] {
        return values.map((row) => copyOf(row));
    }

    /**
     * Returns <code>values</code> as the floats Java's <code>float []</code> holds: the array itself when every element already is a float
     * (Java keeps the caller's reference where it does not copy), otherwise a copy of the elements rounded to floats (<code>-0</code> and
     * <code>NaN</code> are floats and stay). A null array throws a TypeError, as Java's NullPointerException.
     */
    export function toFloatArray(values: number[]): number[] {
        const rounded = copyOf(values);
        return values.every((value, i) => Object.is(value, rounded[i])) ? values : rounded;
    }

    /**
     * Returns <code>values</code> as the floats Java's <code>float [][]</code> holds: the array itself when every element already is a
     * float, otherwise a copy of the elements rounded to floats (the rows are copied too). A null array throws a TypeError.
     */
    export function toFloatArray2D(values: number[][]): number[][] {
        const rounded = copyOf2D(values);
        return values.every((row, i) => row.every((value, j) => Object.is(value, rounded[i][j]))) ? values : rounded;
    }

    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code> (<code>floatValue()</code>): a null one throws the
     * NullPointerException OpenJDK 21 gives, <code>because</code> being what its helpful message names (<code>"this.x"</code>, or
     * <code>the return value of "Class.method()"</code>).
     */
    export function unbox(value: number | null, because: string): number {
        if (value == null) {
            throw new TypeError("Cannot invoke \"java.lang.Float.floatValue()\" because " + because + " is null");
        }
        return value;
    }
}
