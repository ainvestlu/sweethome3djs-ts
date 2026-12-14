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
 * A format for numbers.
 * Inspired by java.text.NumberFormat
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class NumberFormat extends Format {
    private groupingUsed = false;
    private minimumFractionDigits = 0;
    private maximumFractionDigits = 2;

    public setGroupingUsed(groupingUsed: boolean): void {
        this.groupingUsed = groupingUsed;
    }

    public isGroupingUsed(): boolean {
        return this.groupingUsed;
    }

    /** Adapted from java.text.NumberFormat.setMinimumFractionDigits (OpenJDK 21): a negative value is 0, and a maximum below the minimum is raised to it (defect 610). */
    public setMinimumFractionDigits(minimumFractionDigits: number): void {
        this.minimumFractionDigits = Math.max(0, minimumFractionDigits);
        if (this.minimumFractionDigits > this.maximumFractionDigits) {
            this.maximumFractionDigits = this.minimumFractionDigits;
        }
    }

    public getMinimumFractionDigits(): number {
        return this.minimumFractionDigits;
    }

    /** Adapted from java.text.NumberFormat.setMaximumFractionDigits (OpenJDK 21): a negative value is 0, and a minimum above the maximum is lowered to it (defect 610). */
    public setMaximumFractionDigits(maximumFractionDigits: number): void {
        this.maximumFractionDigits = Math.max(0, maximumFractionDigits);
        if (this.minimumFractionDigits > this.maximumFractionDigits) {
            this.minimumFractionDigits = this.maximumFractionDigits;
        }
    }

    public getMaximumFractionDigits(): number {
        return this.maximumFractionDigits;
    }

    public static getIntegerInstance(): IntegerFormat {
        return new IntegerFormat();
    }

    public static getCurrencyInstance(): CurrencyFormat {
        return new CurrencyFormat();
    }

    /**
     * Returns the text of <code>number</code> as <code>java.text.DecimalFormat</code> prints it (item 72, 73 (a)): the digits of its shortest decimal,
     * rounded to at most <code>maximumFractionDigits</code> fractions half even on the double's exact value, then padded with zeros to
     * <code>minimumFractionDigits</code>, with the grouping and decimal separators and the prefix of its sign (<code>NaN</code> and the infinities have no fraction).
     * Shared by <code>DecimalFormat</code> and <code>IntegerFormat</code> (ruling P3-T6-1).
     * Adapted from java.text.DecimalFormat.format(double, ...) and java.text.DigitList.set and shouldRoundUp (OpenJDK 21)
     */
    protected static formatDigits(number: number, groupingSeparator: string, groupingUsed: boolean, decimalSeparator: string,
            options: { minimumFractionDigits: number; maximumFractionDigits: number; positivePrefix?: string; negativePrefix?: string }): string {
        if (isNaN(number)) {
            return "NaN";
        }
        let text: string;
        if (isFinite(number)) {
            const rounded = NumberFormat.roundedDigits(Math.abs(number), options.maximumFractionDigits,
                    NumberFormat.isFastPath(Math.abs(number), groupingUsed, options.minimumFractionDigits, options.maximumFractionDigits));
            const digits = rounded.digits;
            const decimalAt = rounded.decimalAt;
            let integer: string;
            let fraction: string;
            if (digits === "") {
                integer = "0";
                fraction = "";
            } else if (decimalAt <= 0) {
                integer = "0";
                fraction = NumberFormat.zeros(-decimalAt) + digits;
            } else if (digits.length <= decimalAt) {
                integer = digits + NumberFormat.zeros(decimalAt - digits.length);
                fraction = "";
            } else {
                integer = digits.substring(0, decimalAt);
                fraction = digits.substring(decimalAt);
            }
            fraction += NumberFormat.zeros(Math.min(options.minimumFractionDigits, NumberFormat.DOUBLE_FRACTION_DIGITS) - fraction.length);
            if (groupingUsed) {
                let grouped = integer.substring(Math.max(0, integer.length - 3));
                for (let end = integer.length - 3; end > 0; end -= 3) {
                    grouped = integer.substring(Math.max(0, end - 3), end) + groupingSeparator + grouped;
                }
                integer = grouped;
            }
            text = fraction.length > 0 ? integer + decimalSeparator + fraction : integer;
        } else {
            text = "\u221e";
        }
        if (number < 0 || number === 0 && 1 / number < 0) {
            text = (options.negativePrefix != null && options.negativePrefix.length > 0 ? options.negativePrefix : "-") + text;
        } else if (number > 0 && options.positivePrefix != null && options.positivePrefix.length > 0) {
            text = options.positivePrefix + text;
        }
        return text;
    }

    /**
     * Returns the number parsed from the given string and updates parse position.
     * @param parsePosition where to start and where the parsing ended
     * @param options
     *  - decimalSeparator: the decimal separator of the locale
     *  - positivePrefix: the prefix before positive numbers which is ignored for parsing ('' for none)
     *  - negativePrefix: the prefix before negative numbers which is replaced by a minus sign for parsing ('' for none)
     * @return the parsed number or <code>null</code> if the string can't be parsed
     */
    protected static parseLocalizedNumber(string: string, parsePosition: ParsePosition,
            options: { decimalSeparator: string; positivePrefix: string; negativePrefix: string }): number | null {
        const decimalSeparator = options.decimalSeparator;
        const positivePrefix = options.positivePrefix;
        const negativePrefix = options.negativePrefix;

        let text = string.substring(parsePosition.getIndex(), string.length);

        if (positivePrefix.length > 0 && text.indexOf(positivePrefix) === 0) {
            text = text.substring(positivePrefix.length);
        } else if (negativePrefix.length > 0 && text.indexOf(negativePrefix) === 0) {
            text = text.replace(negativePrefix, "-");
        }

        const numberRegExp = new RegExp("^\\-?"
            + "((\\d+\\" + decimalSeparator + "?\\d*)"
            + "|(\\" + decimalSeparator + "\\d+))", "g"); // Same as /^\-?((\d+\.?\d*)|(\.\d+))/g
        if (numberRegExp.test(text)
                && numberRegExp.lastIndex > 0) {
            text = text.substring(0, numberRegExp.lastIndex);
            const number = parseFloat(text.replace(decimalSeparator, "."));
            parsePosition.setIndex(parsePosition.getIndex() + numberRegExp.lastIndex);
            return number;
        } else {
            return null;
        }
    }

    /** The most fraction digits a double needs, and the most Java's <code>DecimalFormat</code> prints (its DOUBLE_FRACTION_DIGITS): a larger minimum is stored and read back but printed as this. */
    private static readonly DOUBLE_FRACTION_DIGITS = 340;

    /** Returns <code>count</code> zeros (none for a count below 1). */
    private static zeros(count: number): string {
        return count > 0 ? new Array(count + 1).join("0") : "";
    }

    /**
     * Returns the digits of <code>magnitude</code> (finite, not negative) rounded to <code>maximumFractionDigits</code> fractions, without trailing
     * zeros, and where the decimal point is (<code>0.00123</code> is the digits <code>123</code> and <code>-2</code>, <code>123.4</code> is
     * <code>1234</code> and <code>3</code>). The digits are those of the shortest decimal that reads back as <code>magnitude</code>, as Java's
     * <code>DigitList</code> takes them from FloatingDecimal (but for an integer double from 2^53 to 2^63, whose digits Java takes from FloatingDecimal's long path:
     * ruling P3-T6-2); they are rounded only when they go beyond the last fraction wanted.
     */
    private static roundedDigits(magnitude: number, maximumFractionDigits: number, fastPath: boolean): { digits: string; decimalAt: number } {
        const parts = magnitude.toExponential().split("e");
        let digits = parts[0].replace(".", "");
        let decimalAt = parseInt(parts[1]) + 1;
        const keep = decimalAt + maximumFractionDigits;
        if (keep < digits.length) {
            if (keep < 0) {
                digits = "";
            } else if (NumberFormat.roundsUp(digits, decimalAt, keep, magnitude, fastPath)) {
                let last = keep - 1;
                while (last >= 0 && digits.charAt(last) === "9") {
                    last--;
                }
                if (last < 0) {
                    digits = "1";
                    decimalAt++;
                } else {
                    digits = digits.substring(0, last) + String.fromCharCode(digits.charCodeAt(last) + 1);
                }
            } else {
                digits = digits.substring(0, keep).replace(/0+$/, "");
            }
        }
        return { digits, decimalAt };
    }

    /**
     * Returns whether OpenJDK 21's <code>DecimalFormat.format(double)</code> takes its <code>fastFormat</code> for this format and number, which rounds
     * 0.0005 up by the exact value of the double where <code>DigitList.set</code> rounds it down (defect 609). Measured by reflection on
     * <code>DecimalFormat.isFastPath</code> (after <code>checkAndSetFastPathStatus</code>; the JDK source is not on the machine, so no line numbers): true for a
     * grouped pattern (size 3) whose minimum is 0 and maximum exactly 3 fraction digits, with or without a prefix, a suffix or a negative subpattern; false for a
     * minimum of 1, a maximum of 2, no grouping size or an exponent; the number must not exceed Integer.MAX_VALUE (<code>fastFormat</code> is not taken above it).
     */
    private static isFastPath(magnitude: number, groupingUsed: boolean, minimumFractionDigits: number, maximumFractionDigits: number): boolean {
        return groupingUsed && minimumFractionDigits === 0 && maximumFractionDigits === 3 && magnitude <= 2147483647;
    }

    /**
     * Returns whether the digits are rounded up when only the first <code>keep</code> are kept: above the half of the last kept digit, or on it when
     * the exact value of <code>magnitude</code> is above the decimal of the digits or when the decimal is exactly <code>magnitude</code> and the last
     * kept digit is odd (half even).
     * Adapted from java.text.DigitList.shouldRoundUp, HALF_EVEN (OpenJDK 21)
     */
    private static roundsUp(digits: string, decimalAt: number, keep: number, magnitude: number, fastPath: boolean): boolean {
        const next = digits.charAt(keep);
        if (next !== "5") {
            return next > "5";
        }
        if (keep < digits.length - 1) {
            return true;
        }
        // OpenJDK 21 DigitList.set (fixed point, -decimalAt == maximumDigits) asks shouldRoundUp(0, ...) of the digits of FloatingDecimal.toJavaFormatString(), which
        // writes the single digit 5 of a value below 1e-3 as "5.0E-4": two digits, so HALF_EVEN scans past the 5 for a non-zero digit and finds none (defect 607).
        // In plain notation (0.005) the digits stay one and the exact value decides, below. A format on Java's fast path does not take that branch (defect 609)
        if (keep === 0 && digits.length === 1 && magnitude < 0.001 && !fastPath) {
            return false;
        }
        // the digits end with that 5 (the shortest decimal has no trailing zero): the exact value decides
        const comparison = Floats.compareDecimal(digits, decimalAt, magnitude);
        return comparison < 0 || comparison === 0 && keep > 0 && parseInt(digits.charAt(keep - 1)) % 2 === 1;
    }
}
