/*
 * Our own TypeScript implementation of java.math.BigDecimal, for sweethome3djs-ts (libraries wave, plan 1, Task 6; docs/FORK.md).
 * It replaces big.js, which keeps no scale. The value is an unscaled integer (a BigInt) and a scale, as Java's: unscaled * 10^-scale.
 * References: OpenJDK 21's java.math.BigDecimal, whose results tests/unit/fixtures/decimal/ holds. BigInt is reached at call time only,
 * never when the script loads (docs/TYPING.md: the runtime floor); no BigInt literal.
 */
namespace java {
    export namespace math {
        /**
         * Immutable, arbitrary-precision signed decimal numbers, with the members of java.math.BigDecimal the core and the page reach
         * (a price's and a VAT percentage's parse, the VAT arithmetic of a piece and a group, the percentage spinner, a price's scale in
         * its currency, the XML and preferences texts). The value is an unscaled integer (a BigInt) and a scale, as Java's.
         */
        export class BigDecimal {
            public static readonly __class: string = "java.math.BigDecimal";

            private static readonly MAX_SCALE: number = 2147483647;

            private static readonly MIN_SCALE: number = -2147483648;

            private unscaled: bigint;

            private scaleValue: number;

            /**
             * Creates a BigDecimal from its decimal text, as <code>new BigDecimal(String)</code> reads it (the char[] constructor of OpenJDK
             * 21): an optional sign, digits (ASCII or of any script, <code>Character.isDigit</code>) with at most one point, then an
             * optional exponent (<code>e</code> or <code>E</code>, an optional sign, digits) whose scale stays within an int. Anything
             * else throws Java's NumberFormatException with its message: up to 18 characters after the sign, a character that is not a
             * digit, a point or an exponent mark is named in the message, beyond it is not; a text that ends inside the exponent, or is
             * empty, gives Java's NumberFormatException without a message, whose cause is the ArrayIndexOutOfBoundsException of its array
             * read. Zero has no sign.
             */
            public constructor(text: string) {
                const parsed = BigDecimal.parse(text);
                this.unscaled = parsed.unscaled;
                this.scaleValue = parsed.scale;
            }

            /** Returns the number <code>unscaled * 10^-scale</code> (Java's BigDecimal(BigInteger, int), which only the arithmetic here needs). */
            private static of(unscaled: bigint, scale: number): BigDecimal {
                const value = new BigDecimal("0");
                value.unscaled = unscaled;
                value.scaleValue = scale;
                return value;
            }

            /** The unscaled value and the scale of <code>new BigDecimal(text)</code> (java.math.BigDecimal(char[], int, int, MathContext)). */
            private static parse(text: string): { unscaled: bigint; scale: number } {
                // Java reads the text as a char[]: past its end, the ArrayIndexOutOfBoundsException becomes the cause of a NumberFormatException
                const arrayRead = (index: number): string => {
                    try {
                        Objects.checkArrayIndex(index, text.length);
                    } catch (ex) {
                        const exception = new NumberFormatException();
                        exception.cause = ex;
                        throw exception;
                    }
                    return text.charAt(index);
                };
                let offset = 0;
                let length = text.length;
                const negative = arrayRead(0) === "-";
                if (negative || text.charAt(0) === "+") {
                    offset++;
                    length--;
                }
                const compact = length <= 18;
                let digits = "";
                let scale = 0;
                let point = false;
                let exponent = 0;
                for (; length > 0; offset++, length--) {
                    const c = text.charAt(offset);
                    const digit = characterDigit.isDecimal(c) ? characterDigit(c, 10) : -1;
                    if (digit >= 0) {
                        digits += digit;
                        scale += point ? 1 : 0;
                    } else if (c === ".") {
                        if (point) {
                            throw new NumberFormatException("Character array contains more than one decimal point.");
                        }
                        point = true;
                    } else if (c === "e" || c === "E") {
                        exponent = BigDecimal.parseExponent(offset, length, arrayRead);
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
                if (scale > BigDecimal.MAX_SCALE || scale < BigDecimal.MIN_SCALE) {
                    throw new NumberFormatException("Exponent overflow.");
                }
                const unscaled = BigInt(digits);
                return { unscaled: negative ? -unscaled : unscaled, scale };
            }

            /** The exponent of a text whose exponent mark is at <code>offset</code>, <code>length</code> chars from there to the end (BigDecimal.parseExp). */
            private static parseExponent(offset: number, length: number, arrayRead: (index: number) => string): number {
                offset++;
                let c = arrayRead(offset);
                length--;
                const negative = c === "-";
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
                let exponent = 0;
                for (; ; length--) {
                    const digit = characterDigit(c, 10);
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

            /** Returns the absolute value of <code>value</code>. */
            private static abs(value: bigint): bigint {
                return value < BigInt(0) ? -value : value;
            }

            /** Returns 10 to the power <code>exponent</code> (not negative). */
            private static powerOfTen(exponent: number): bigint {
                return BigInt("1" + new Array(exponent + 1).join("0"));
            }

            /** Returns the number of decimal digits of <code>value</code>, 1 for zero (BigDecimal.precision). */
            private static precisionOf(value: bigint): number {
                return String(BigDecimal.abs(value)).length;
            }

            /**
             * Returns <code>scale</code> when it is an int; out of an int, the nearest one when this number is zero, else Java's
             * ArithmeticException of BigDecimal.checkScale ("Underflow" beyond the largest scale, "Overflow" below the smallest).
             */
            private checkScale(scale: number): number {
                if (scale > BigDecimal.MAX_SCALE || scale < BigDecimal.MIN_SCALE) {
                    if (this.unscaled !== BigInt(0)) {
                        throw new ArithmeticException(scale > BigDecimal.MAX_SCALE ? "Underflow" : "Overflow");
                    }
                    return scale > BigDecimal.MAX_SCALE ? BigDecimal.MAX_SCALE : BigDecimal.MIN_SCALE;
                }
                return scale;
            }

            /** Returns <code>dividend / divisor</code> rounded to an integer, ties away from zero (BigDecimal.divideAndRound, HALF_UP). */
            private static divideAndRound(dividend: bigint, divisor: bigint): bigint {
                const quotient = dividend / divisor;
                const remainder = dividend % divisor;
                if (BigDecimal.abs(remainder) * BigInt(2) < BigDecimal.abs(divisor)) {
                    return quotient;
                }
                return (dividend < BigInt(0)) !== (divisor < BigInt(0)) ? quotient - BigInt(1) : quotient + BigInt(1);
            }

            /** Returns the scale of this BigDecimal. */
            public scale(): number {
                return this.scaleValue;
            }

            /** Returns <code>this + augend</code>, its scale the larger of the two scales. */
            public add(augend: BigDecimal): BigDecimal {
                const scale = Math.max(this.scaleValue, augend.scaleValue);
                return BigDecimal.of(this.alignedTo(scale) + augend.alignedTo(scale), scale);
            }

            /** Returns <code>this * multiplicand</code>, its scale the sum of the two scales; one out of an int throws ArithmeticException (except from zero). */
            public multiply(multiplicand: BigDecimal): BigDecimal {
                const scale = this.checkScale(this.scaleValue + multiplicand.scaleValue);
                return BigDecimal.of(this.unscaled * multiplicand.unscaled, scale);
            }

            /**
             * Returns <code>this / divisor</code>, exact: a division by zero throws ArithmeticException ("Division undefined" for 0 / 0), so
             * does a quotient with no exact decimal expansion. The scale is the preferred one, <code>this.scale() - divisor.scale()</code>
             * (an int, saturated), unless the exact quotient needs more digits after the point (BigDecimal.divide(BigDecimal)).
             */
            public divide(divisor: BigDecimal): BigDecimal {
                const zero = BigInt(0);
                if (divisor.unscaled === zero) {
                    throw new ArithmeticException(this.unscaled === zero ? "Division undefined" : "Division by zero");
                }
                const preferredScale = this.scaleValue - divisor.scaleValue;
                if (this.unscaled === zero) {
                    return BigDecimal.of(zero, Math.min(Math.max(preferredScale, BigDecimal.MIN_SCALE), BigDecimal.MAX_SCALE));
                }
                const dividendPrecision = BigDecimal.precisionOf(this.unscaled);
                const divisorPrecision = BigDecimal.precisionOf(divisor.unscaled);
                // divide(BigDecimal, MathContext) with the precision of divide(BigDecimal), computes the quotient at a scale that
                // overflows an int for the extremes: its ArithmeticException becomes the one of a non-terminating expansion
                const precision = dividendPrecision + Math.ceil(10 * divisorPrecision / 3);
                const normalizedDivisorPrecision = divisorPrecision - (BigDecimal.compareNormalized(this.unscaled, dividendPrecision, divisor.unscaled, divisorPrecision) > 0 ? 1 : 0);
                const quotientScale = preferredScale + normalizedDivisorPrecision - dividendPrecision + precision;
                const nonTerminating = "Non-terminating decimal expansion; no exact representable decimal result.";
                if (quotientScale > BigDecimal.MAX_SCALE || quotientScale < BigDecimal.MIN_SCALE) {
                    throw new ArithmeticException(nonTerminating);
                }
                // the exact quotient has digits after the point as long as the reduced divisor holds the factors 2 and 5 only
                let reducedDivisor = BigDecimal.abs(divisor.unscaled) / BigDecimal.gcd(this.unscaled, divisor.unscaled);
                let twos = 0;
                let fives = 0;
                while (reducedDivisor % BigInt(2) === zero) {
                    reducedDivisor = reducedDivisor / BigInt(2);
                    twos++;
                }
                while (reducedDivisor % BigInt(5) === zero) {
                    reducedDivisor = reducedDivisor / BigInt(5);
                    fives++;
                }
                if (reducedDivisor !== BigInt(1)) {
                    throw new ArithmeticException(nonTerminating);
                }
                const extraDigits = Math.max(twos, fives);
                const scale = preferredScale + extraDigits;
                if (scale > BigDecimal.MAX_SCALE || scale < BigDecimal.MIN_SCALE) {
                    throw new ArithmeticException(nonTerminating);
                }
                return BigDecimal.of(this.unscaled * BigDecimal.powerOfTen(extraDigits) / divisor.unscaled, scale);
            }

            /**
             * Returns this number with the scale <code>newScale</code>, its unscaled value multiplied by a power of ten, or divided by one
             * and rounded half up (ties away from zero), as <code>setScale(newScale, RoundingMode.HALF_UP)</code>. Java's signature is kept:
             * RoundingMode holds HALF_UP only, so the result is always rounded half up.
             */
            public setScale(newScale: number, roundingMode: RoundingMode): BigDecimal {
                if (newScale === this.scaleValue) {
                    return this;
                } else if (newScale > this.scaleValue) {
                    return BigDecimal.of(this.unscaled * BigDecimal.powerOfTen(newScale - this.scaleValue), newScale);
                }
                return BigDecimal.of(BigDecimal.divideAndRound(this.unscaled, BigDecimal.powerOfTen(this.scaleValue - newScale)), newScale);
            }

            /**
             * Returns -1, 0 or 1 as this number is numerically less than, equal to or greater than <code>value</code>, whatever their
             * scales (BigDecimal.compareTo).
             */
            public compareTo(value: BigDecimal): number {
                const zero = BigInt(0);
                const thisSign = this.unscaled > zero ? 1 : this.unscaled < zero ? -1 : 0;
                const valueSign = value.unscaled > zero ? 1 : value.unscaled < zero ? -1 : 0;
                if (thisSign !== valueSign) {
                    return thisSign > valueSign ? 1 : -1;
                } else if (thisSign === 0) {
                    return 0;
                }
                // numbers of other magnitudes differ at once; matching their scales (the exponents are within the digits' range) comes last
                const thisExponent = BigDecimal.precisionOf(this.unscaled) - this.scaleValue;
                const valueExponent = BigDecimal.precisionOf(value.unscaled) - value.scaleValue;
                let comparison: number;
                if (thisExponent !== valueExponent) {
                    comparison = thisExponent < valueExponent ? -1 : 1;
                } else {
                    const scale = Math.max(this.scaleValue, value.scaleValue);
                    const thisAligned = BigDecimal.abs(this.alignedTo(scale));
                    const valueAligned = BigDecimal.abs(value.alignedTo(scale));
                    comparison = thisAligned < valueAligned ? -1 : thisAligned > valueAligned ? 1 : 0;
                }
                return thisSign > 0 ? comparison : -comparison;
            }

            /** Returns <code>true</code> when <code>other</code> is a BigDecimal with this one's unscaled value and scale (scale sensitive: 2.0 does not equal 2.00). */
            public equals(other: unknown): boolean {
                return other instanceof BigDecimal && other.scaleValue === this.scaleValue && other.unscaled === this.unscaled;
            }

            /**
             * Returns the string of this number as <code>BigDecimal.toString</code> writes it: plain digits when the scale is not negative
             * and the number is not below 10^-6, else the scientific notation (<code>1.5E-7</code>, <code>1E+3</code>).
             */
            public toString(): string {
                const digits = String(BigDecimal.abs(this.unscaled));
                const sign = this.unscaled < BigInt(0) ? "-" : "";
                if (this.scaleValue === 0) {
                    return sign + digits;
                }
                const adjusted = digits.length - 1 - this.scaleValue;
                if (this.scaleValue > 0 && adjusted >= -6) {
                    const pad = this.scaleValue - digits.length;
                    return pad >= 0
                        ? sign + "0." + new Array(pad + 1).join("0") + digits
                        : sign + digits.substring(0, -pad) + "." + digits.substring(-pad);
                }
                const mantissa = digits.length > 1 ? digits.charAt(0) + "." + digits.substring(1) : digits;
                // Java writes no exponent for an adjusted exponent of 0, which this notation never has (a negative scale or a number below 10^-6)
                return sign + mantissa + "E" + (adjusted > 0 ? "+" : "") + adjusted;
            }

            /**
             * Returns the string of this number with no exponent, as <code>BigDecimal.toPlainString</code> writes it: zeros appended for
             * a negative scale (zero is "0"), the point placed by the scale otherwise.
             */
            public toPlainString(): string {
                const digits = String(BigDecimal.abs(this.unscaled));
                const sign = this.unscaled < BigInt(0) ? "-" : "";
                if (this.scaleValue === 0) {
                    return sign + digits;
                } else if (this.scaleValue < 0) {
                    return this.unscaled === BigInt(0) ? "0" : sign + digits + new Array(1 - this.scaleValue).join("0");
                }
                const padded = new Array(Math.max(0, this.scaleValue + 1 - digits.length) + 1).join("0") + digits;
                return sign + padded.substring(0, padded.length - this.scaleValue) + "." + padded.substring(padded.length - this.scaleValue);
            }

            /** Returns this number as the double nearest to it (rounded once, as Java 21 does): infinite beyond the doubles' range. */
            public doubleValue(): number {
                return Number(this.toString());
            }

            /** Returns the unscaled value of this number at the larger scale <code>scale</code>. */
            private alignedTo(scale: number): bigint {
                return scale === this.scaleValue ? this.unscaled : this.unscaled * BigDecimal.powerOfTen(scale - this.scaleValue);
            }

            /** Returns the greatest common divisor of two nonzero integers, positive. */
            private static gcd(a: bigint, b: bigint): bigint {
                let x = BigDecimal.abs(a);
                let y = BigDecimal.abs(b);
                while (y !== BigInt(0)) {
                    const remainder = x % y;
                    x = y;
                    y = remainder;
                }
                return x;
            }

            /**
             * Compares the magnitudes of two nonzero unscaled values as if both had the same number of digits
             * (BigDecimal.compareMagnitudeNormalized): the one with fewer digits is multiplied by the power of ten that evens them.
             */
            private static compareNormalized(x: bigint, xPrecision: number, y: bigint, yPrecision: number): number {
                const xNormalized = BigDecimal.abs(x) * BigDecimal.powerOfTen(Math.max(0, yPrecision - xPrecision));
                const yNormalized = BigDecimal.abs(y) * BigDecimal.powerOfTen(Math.max(0, xPrecision - yPrecision));
                return xNormalized < yNormalized ? -1 : xNormalized > yNormalized ? 1 : 0;
            }
        }
    }
}
