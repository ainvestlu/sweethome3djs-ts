/*
 * Converted from Sweet Home 3D JS 7.5.2's LengthUnit.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * LengthUnit.js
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
 * Unit used for lengths: an abstract class with the seven units of Java's enum as constants (<code>LengthUnit.INCH</code>), and the
 * lengths and the conversions in Java's floats (<code>float</code>: every parameter and every result goes through <code>Math.fround</code>).
 * Adapted from LengthUnit.java
 * @author Emmanuel Puybaret
 */
abstract class LengthUnit {
    /** Java's <code>2.54f</code>. */
    private static readonly CENTIMETERS_PER_INCH: number = Math.fround(2.54);

    private readonly enumName: string;
    private formatLocale: string | null | undefined;
    private formats: LengthUnit.Formats | undefined;

    protected constructor(enumName: string) {
        this.enumName = enumName;
    }

    /**
     * Returns the <code>length</code> given in centimeters converted to inches.
     */
    public static centimeterToInch(length: number): number {
        return Math.fround(Math.fround(length) / LengthUnit.CENTIMETERS_PER_INCH);
    }

    /**
     * Returns the <code>length</code> given in centimeters converted to feet.
     */
    public static centimeterToFoot(length: number): number {
        return Math.fround(Math.fround(Math.fround(length) / LengthUnit.CENTIMETERS_PER_INCH) / 12);
    }

    /**
     * Returns the <code>length</code> given in inches converted to centimeters.
     */
    public static inchToCentimeter(length: number): number {
        return Math.fround(Math.fround(length) * LengthUnit.CENTIMETERS_PER_INCH);
    }

    /**
     * Returns the <code>length</code> given in feet converted to centimeters.
     */
    public static footToCentimeter(length: number): number {
        return Math.fround(Math.fround(Math.fround(length) * LengthUnit.CENTIMETERS_PER_INCH) * 12);
    }

    /**
     * Returns the value close to the given length under magnetism for meter units.
     */
    protected static getMagnetizedMeterLength(length: number, maxDelta: number): number {
        // Use a maximum precision of 1 mm depending on maxDelta
        const delta = Math.fround(Math.fround(maxDelta) * 2);
        let precision = Math.fround(1 / 10);
        if (delta > 100) {
            precision = 100;
        } else if (delta > 10) {
            precision = 10;
        } else if (delta > 5) {
            precision = 5;
        } else if (delta > 1) {
            precision = 1;
        } else if (delta > 0.5) {
            precision = 0.5;
        }
        const magnetizedLength = Math.fround(Math.fround(Rounding.roundToInt(Math.fround(Math.fround(length) / precision))) * precision);
        if (magnetizedLength === 0 && length > 0) {
            return Math.fround(length);
        } else {
            return magnetizedLength;
        }
    }

    /**
     * Returns the value close to the given length under magnetism for inch units.
     */
    protected static getMagnetizedInchLength(length: number, maxDelta: number): number {
        // Use a maximum precision of 1/8 inch depending on maxDelta
        const delta = Math.fround(LengthUnit.centimeterToInch(maxDelta) * 2);
        let precision = Math.fround(1 / 8);
        if (delta > 6) {
            precision = 6;
        } else if (delta > 3) {
            precision = 3;
        } else if (delta > 1) {
            precision = 1;
        } else if (delta > 0.5) {
            precision = 0.5;
        } else if (delta > 0.25) {
            precision = 0.25;
        }
        const magnetizedLength = LengthUnit.inchToCentimeter(Math.fround(
            Math.fround(Rounding.roundToInt(Math.fround(LengthUnit.centimeterToInch(length) / precision))) * precision));
        if (magnetizedLength === 0 && length > 0) {
            return Math.fround(length);
        } else {
            return magnetizedLength;
        }
    }

    /**
     * Returns the name of this unit in the enum, <code>"CENTIMETER"</code> for the centimeter: it is not the name of the
     * unit in the default locale, <code>"cm"</code>, which <code>getName</code> returns.
     */
    public name(): string {
        return this.enumName;
    }

    /**
     * Returns a format able to format lengths with their localized unit.
     */
    public getFormatWithUnit(): NumberFormat {
        return this.checkLocaleChange().lengthWithUnit;
    }

    /**
     * Returns a format able to format lengths.
     */
    public getFormat(): NumberFormat {
        return this.checkLocaleChange().length;
    }

    /**
     * Returns a format able to format areas with their localized unit.
     */
    public getAreaFormatWithUnit(): NumberFormat {
        return this.checkLocaleChange().area;
    }

    /**
     * Returns a localized name of this unit.
     */
    public getName(): string {
        return this.checkLocaleChange().name;
    }

    /**
     * Returns the formats of this unit, instantiated again if the default locale changed.
     */
    private checkLocaleChange(): LengthUnit.Formats {
        const locale = Locales.getDefault();
        if (this.formats === undefined || locale !== this.formatLocale) {
            this.formatLocale = locale;
            this.formats = this.createFormats();
        }
        return this.formats;
    }

    /**
     * Returns the name and the formats of this unit for the default locale.
     */
    protected abstract createFormats(): LengthUnit.Formats;

    /**
     * Returns the value close to the given <code>length</code> in centimeter under magnetism.
     */
    public abstract getMagnetizedLength(length: number, maxDelta: number): number;

    /**
     * Returns the minimum value for length in centimeter.
     */
    public abstract getMinimumLength(): number;

    /**
     * Returns the maximum value for length in centimeter.
     */
    public abstract getMaximumLength(): number;

    /**
     * Returns the preferred step value for length in centimeter.
     */
    public abstract getStepSize(): number;

    /**
     * Returns the maximum value for elevation in centimeter.
     */
    public getMaximumElevation(): number {
        return Math.fround(this.getMaximumLength() / 10);
    }

    /**
     * Returns the <code>length</code> given in centimeters converted to a value expressed in this unit.
     */
    public abstract centimeterToUnit(length: number): number;

    /**
     * Returns the <code>length</code> given in this unit converted to a value expressed in centimeter.
     */
    public abstract unitToCentimeter(length: number): number;

    /**
     * Returns <code>true</code> if this unit belongs to Metric system.
     */
    public isMetric(): boolean {
        return false;
    }
}

namespace LengthUnit {
    /** The name of a unit in the default locale and its formats. */
    export interface Formats {
        name: string;
        length: NumberFormat;
        lengthWithUnit: NumberFormat;
        area: NumberFormat;
    }

    /** The localized names of the units, by locale: the unit names missing from a locale are those of the language, then of the root locale. */
    const UNITS_LOCALIZATION: { [locale: string]: { [unit: string]: string | undefined } | undefined } = {
      "":   {"meterUnit": "m",
             "centimeterUnit": "cm",
             "millimeterUnit": "mm",
             "inchUnit": "inch",
             "footUnit": "ft",
             "squareMeterUnit": "m\u00b2",
             "squareFootUnit": "sq ft"},
      "ar": {"meterUnit": "\u0645",
             "centimeterUnit": "\u0633\u0645",
             "millimeterUnit": "\u0645\u0645",
             "inchUnit": "\u0627\u0646\u0634",
             "squareMeterUnit": "\u0645\u062a\u0631 \u0645\u0631\u0628\u0639",
             "squareFootUnit": "\u0642\u062f\u0645 \u0645\u0631\u0628\u0639"},
      "bg": {"inchUnit": "inch"},
      "cs": {"inchUnit": "palce",
             "squareFootUnit": "ft\u00b2"},
      "de": {"inchUnit": "inch",
             "footUnit": "ft",
             "squareFootUnit": "ft\u00b2"},
      "el": {"inchUnit": "\u03af\u03bd\u03c4\u03c3\u03b1",
             "squareMeterUnit": "m\u00b2",
             "squareFootUnit": "\u03c4\u03b5\u03c4\u03c1\u03b1\u03b3\u03c9\u03bd\u03b9\u03ba\u03cc \u03c0\u03cc\u03b4\u03b9"},
      "es": {"inchUnit": "pulgada",
             "squareFootUnit": "ft\u00b2"},
      "eu": {"inchUnit": "hazbete",
             "squareFootUnit": "sq ft"},
      "fi": {"inchUnit": "\"",
             "squareFootUnit": "ft\u00b2"},
      "fr": {"inchUnit": "pouce",
             "footUnit": "pied",
             "squareFootUnit": "ft\u00b2"},
      "hu": {"inchUnit": "inch",
             "squareFootUnit": "ft\u00b2"},
      "in": {"inchUnit": "inci",
             "squareFootUnit": "ft\u00b2"},
      "it": {"inchUnit": "pollice",
             "squareFootUnit": "ft\u00b2"},
      "ja": {"inchUnit": "inch",
             "squareFootUnit": "sq ft"},
      "nl": {"inchUnit": "inch",
             "squareFootUnit": "vt\u00b2"},
      "pl": {"inchUnit": "cal",
             "squareFootUnit": "ft\u00b2"},
      "pt_BR": {"inchUnit": "pol",
                "squareFootUnit": "ft\u00b2"},
      "pt": {"inchUnit": "pol",
             "squareFootUnit": "p\u00e9\u00b2"},
      "ru": {"meterUnit": "\u043c",
             "centimeterUnit": "\u0441\u043c",
             "millimeterUnit": "\u043c\u043c",
             "inchUnit": "\u0434\u044e\u0439\u043c",
             "squareMeterUnit": "\u043c\u00b2",
             "squareFootUnit": "ft\u00b2"},
      "sl": {"inchUnit": "in\u010d",
             "squareFootUnit": "kv \u010dl"},
      "sr": {"inchUnit": "inch",
             "squareFootUnit": "sq ft"},
      "sv": {"inchUnit": "tum",
             "squareFootUnit": "ft\u00b2"},
      "th": {"meterUnit": "\u0e21.",
              "centimeterUnit": "\u0e0b\u0e21.",
              "millimeterUnit": "\u0e21\u0e21.",
              "inchUnit": "\u0e19\u0e34\u0e49\u0e27",
              "squareMeterUnit": "\u0e21.\u00b2",
              "squareFootUnit": "\u0e15\u0e32\u0e23\u0e32\u0e07\u0e1f\u0e38\u0e15"},
      "tr": {"inchUnit": "in\u00e7",
             "squareFootUnit": "kare ft "},
      "uk": {"meterUnit": "\u043c",
             "centimeterUnit": "\u0441\u043c",
             "millimeterUnit": "\u043c\u043c",
             "inchUnit": "\u0434\u044e\u0439\u043c",
             "squareMeterUnit": "\u043c\u00b2",
             "squareFootUnit": "\u043a\u0432. \u0444\u0442"},
      "vi": {"inchUnit": "inch",
             "squareFootUnit": "sq ft"},
      "zh_CN": {"centimeterUnit": "\u5398\u7c73",
                "inchUnit": "\u82f1\u5bf8",
                "millimeterUnit": "\u6beb\u7c73",
                "meterUnit": "\u7c73",
                "squareMeterUnit": "m\u00b2",
                "squareFootUnit": "\u5e73\u65b9\u82f1\u5c3a"},
      "zh_TW": {"centimeterUnit": "\u516c\u5206",
                "inchUnit": "\u82f1\u540b",
                "millimeterUnit": "\u516c\u91d0",
                "meterUnit": "\u516c\u5c3a",
                "squareMeterUnit": "m\u00b2",
                "squareFootUnit": "ft\u00b2"}
    };

    /**
     * Returns the unit name in default locale (with no default locale, in the root locale's).
     */
    function getLocalizedUnit(unit: string): string {
        const locale = Locales.getDefault();
        const language = locale == null ? "" : locale;
        let localizedUnits = UNITS_LOCALIZATION[language];
        if (localizedUnits !== undefined) {
            const localizedUnit = localizedUnits[unit];
            if (localizedUnit !== undefined) {
                return localizedUnit;
            }
        }
        if (language.indexOf("_") > 0) {
            localizedUnits = UNITS_LOCALIZATION[language.substring(0, language.indexOf("_"))];
            if (localizedUnits !== undefined) {
                const localizedUnit = localizedUnits[unit];
                if (localizedUnit !== undefined) {
                    return localizedUnit;
                }
            }
        }
        return (UNITS_LOCALIZATION[""] as { [unit: string]: string })[unit];
    }

    /**
     * Returns true if <code>character</code> is a white space for Java (<code>Character.isWhitespace</code>): a space separator that is
     * not no-break (U+00A0, U+2007 and U+202F are not), the line and paragraph separators and the controls U+0009 to U+000D and U+001C to U+001F.
     */
    function isWhitespace(character: string): boolean {
        return /^[\t-\r\x1c-\x1f \u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]$/.test(character);
    }

    /**
     * Increases the index of <code>fieldPosition</code> to skip white spaces.
     */
    function skipWhiteSpaces(text: string, fieldPosition: ParsePosition): void {
        while (fieldPosition.getIndex() < text.length && isWhitespace(text.charAt(fieldPosition.getIndex()))) {
            fieldPosition.setIndex(fieldPosition.getIndex() + 1);
        }
    }

    /**
     * Returns Java's <code>intValue()</code> of the Long or the Double that <code>DecimalFormat.parse</code> returned for
     * <code>number</code>: a long wraps to an int, a double beyond the longs saturates.
     */
    function intValue(number: number): number {
        if (Math.abs(number) >= 9223372036854775808) {
            return number > 0 ? 2147483647 : -2147483648;
        }
        return number | 0;
    }

    /**
     * Returns the text of a number followed by a suffix, or the number alone when it is NaN, as a <code>java.text.DecimalFormat</code>
     * with the suffix in its pattern prints it.
     */
    function withSuffix(formattedNumber: string, number: number, suffix: string): string {
        return number !== number ? formattedNumber : formattedNumber + suffix;
    }

    /**
     * A decimal format for meter family units.
     */
    class MeterFamilyFormat extends DecimalFormat {
        private readonly unitMultiplier: number;
        private readonly unit: string | undefined;

        public constructor(pattern: string, unitMultiplier: number, unit?: string) {
            super(pattern);
            this.setGroupingUsed(true);
            this.unitMultiplier = Math.fround(unitMultiplier);
            this.unit = unit;
        }

        public format(number: number): string {
            // Convert centimeter to millimeter
            const unitNumber = number * this.unitMultiplier;
            return withSuffix(super.format(unitNumber), unitNumber, this.unit != null ? " " + this.unit : "");
        }

        public parse(text: string, parsePosition: ParsePosition): number | null {
            const number = super.parse(text, parsePosition);
            if (number == null) {
                return null;
            } else {
                return Math.fround(Math.fround(number) / this.unitMultiplier);
            }
        }
    }

    /**
     * A decimal format for square meter.
     */
    class SquareMeterAreaFormatWithUnit extends DecimalFormat {
        private readonly squareMeterUnit: string;

        public constructor(squareMeterUnit: string) {
            super("0.##");
            this.setGroupingUsed(true);
            this.squareMeterUnit = squareMeterUnit;
        }

        public format(number: number): string {
            // Convert square centimeter to square meter
            return withSuffix(super.format(number / 10000), number, " " + this.squareMeterUnit);
        }
    }

    /**
     * A decimal format for inch lengths with fraction.
     */
    class InchFractionFormat extends DecimalFormat {
        private static readonly INCH_FRACTION_CHARACTERS: string[] = [
            "\u215b", // 1/8
            "\u00bc", // 1/4
            "\u215c", // 3/8
            "\u00bd", // 1/2
            "\u215d", // 5/8
            "\u00be", // 3/4
            "\u215e"]; // 7/8
        private static readonly INCH_FRACTION_STRINGS: string[] = ["1/8", "1/4", "3/8", "1/2", "5/8", "3/4", "7/8"];

        private readonly footInch: boolean;
        private readonly footNumberFormat: NumberFormat = NumberFormat.getIntegerInstance();

        public constructor(footInch: boolean) {
            super("0.###");
            this.setGroupingUsed(true);
            this.footInch = footInch;
        }

        public format(number: number): string {
            const absoluteValue = Math.fround(Math.abs(Math.fround(number)));
            let feet = Math.floor(LengthUnit.centimeterToFoot(absoluteValue));
            let remainingInches = LengthUnit.centimeterToInch(Math.fround(absoluteValue - LengthUnit.footToCentimeter(feet)));
            if (remainingInches >= 11.9375) {
                feet++;
                remainingInches = Math.fround(remainingInches - 12);
            }
            let result = number >= 0 ? "" : "-";
            const feetText = super.format(feet);
            // Format remaining inches only if it's larger that 0.0005
            if (remainingInches >= Math.fround(0.0005)) {
                // Try to format decimals with 1/8, 1/4, 1/2 fractions first
                const integerPart = Math.floor(remainingInches);
                const fractionPart = Math.fround(remainingInches - integerPart);
                const eighth = Rounding.roundToInt(Math.fround(fractionPart * 8));
                const roundedInches = Rounding.roundToInt(Math.fround(remainingInches * 8)) / 8;
                if (this.footInch) {
                    result += feetText + "'";
                    if (eighth === 0 || eighth === 8) {
                        result += super.format(roundedInches);
                    } else {
                        result += super.format(integerPart) + InchFractionFormat.INCH_FRACTION_CHARACTERS[eighth - 1];
                    }
                } else {
                    if (eighth === 0 || eighth === 8) {
                        result += super.format(feet * 12 + roundedInches);
                    } else {
                        result += super.format(feet * 12 + integerPart) + InchFractionFormat.INCH_FRACTION_CHARACTERS[eighth - 1];
                    }
                }
                result += "\"";
            } else if (this.footInch) {
                result += feetText + "'";
            } else {
                result += super.format(feet * 12) + "\"";
            }
            return result;
        }

        public parse(text: string, parsePosition: ParsePosition): number | null {
            let value = 0;
            let numberPosition = new ParsePosition(parsePosition.getIndex());
            skipWhiteSpaces(text, numberPosition);
            // Parse feet
            const quoteIndex = text.indexOf("'", parsePosition.getIndex());
            const negative = numberPosition.getIndex() < text.length && text.charAt(numberPosition.getIndex()) === "-";
            let footValue = false;
            if (quoteIndex !== -1) {
                const feet = this.footNumberFormat.parse(text, numberPosition);
                if (feet == null) {
                    parsePosition.setErrorIndex(numberPosition.getErrorIndex());
                    return null;
                }
                skipWhiteSpaces(text, numberPosition);
                if (numberPosition.getIndex() === quoteIndex) {
                    value = LengthUnit.footToCentimeter(intValue(feet));
                    footValue = true;
                    numberPosition = new ParsePosition(quoteIndex + 1);
                    skipWhiteSpaces(text, numberPosition);
                    if (numberPosition.getIndex() === text.length) {
                        parsePosition.setIndex(text.length);
                        return value;
                    }
                } else {
                    if (this.decimalSeparator === text.charAt(numberPosition.getIndex())) {
                        const decimalNumberPosition = new ParsePosition(parsePosition.getIndex());
                        if (super.parse(text, decimalNumberPosition) != null
                                && decimalNumberPosition.getIndex() === quoteIndex) {
                            // Don't allow a decimal number in front of a quote
                            parsePosition.setErrorIndex(numberPosition.getErrorIndex());
                            return null;
                        }
                    }
                    // Try to parse beginning as inches
                    numberPosition.setIndex(parsePosition.getIndex());
                }
            }

            // Parse inches
            const inches = super.parse(text, numberPosition);
            if (inches == null) {
                if (footValue) {
                    parsePosition.setIndex(numberPosition.getIndex());
                    return value;
                } else {
                    parsePosition.setErrorIndex(numberPosition.getErrorIndex());
                    return null;
                }
            }
            if (negative) {
                if (quoteIndex === -1) {
                    value = LengthUnit.inchToCentimeter(inches);
                } else {
                    value -= LengthUnit.inchToCentimeter(inches);
                }
            } else {
                value += LengthUnit.inchToCentimeter(inches);
            }
            // Parse fraction
            skipWhiteSpaces(text, numberPosition);
            if (numberPosition.getIndex() === text.length) {
                parsePosition.setIndex(text.length);
                return value;
            }
            if (text.charAt(numberPosition.getIndex()) === "\"") {
                parsePosition.setIndex(numberPosition.getIndex() + 1);
                return value;
            }

            const fractionChar = text.charAt(numberPosition.getIndex());
            const fractionString = text.length - numberPosition.getIndex() >= 3
                ? text.substring(numberPosition.getIndex(), numberPosition.getIndex() + 3)
                : null;
            for (let i = 0; i < InchFractionFormat.INCH_FRACTION_CHARACTERS.length; i++) {
                if (InchFractionFormat.INCH_FRACTION_CHARACTERS[i] === fractionChar
                        || InchFractionFormat.INCH_FRACTION_STRINGS[i] === fractionString) {
                    // Check no decimal fraction was specified
                    const lastDecimalSeparatorIndex = text.lastIndexOf(this.decimalSeparator, numberPosition.getIndex() - 1);
                    if (lastDecimalSeparatorIndex > quoteIndex) {
                        return null;
                    } else {
                        if (negative) {
                            value -= LengthUnit.inchToCentimeter((i + 1) / 8);
                        } else {
                            value += LengthUnit.inchToCentimeter((i + 1) / 8);
                        }
                        parsePosition.setIndex(numberPosition.getIndex()
                            + (InchFractionFormat.INCH_FRACTION_CHARACTERS[i] === fractionChar ? 1 : 3));
                        skipWhiteSpaces(text, parsePosition);
                        if (parsePosition.getIndex() < text.length && text.charAt(parsePosition.getIndex()) === "\"") {
                            parsePosition.setIndex(parsePosition.getIndex() + 1);
                        }
                        return value;
                    }
                }
            }

            parsePosition.setIndex(numberPosition.getIndex());
            return value;
        }
    }

    /**
     * A decimal format for square foot.
     */
    class SquareFootAreaFormatWithUnit extends DecimalFormat {
        private readonly unit: string;

        public constructor(pattern: string, unit: string) {
            super(pattern);
            this.setGroupingUsed(true);
            this.unit = unit;
        }

        public format(number: number): string {
            // Convert square centimeter to square foot
            return withSuffix(super.format(number / 929.0304), number, " " + this.unit);
        }
    }

    /**
     * A decimal format for inches with decimals: the unit is in the message of Java's format, and follows even a NaN.
     */
    class InchDecimalsFormat extends DecimalFormat {
        private readonly unit: string | undefined;

        public constructor(pattern: string, unit?: string) {
            super(pattern);
            this.setGroupingUsed(true);
            this.unit = unit;
        }

        public format(number: number): string {
            return super.format(LengthUnit.centimeterToInch(number)) + (this.unit != null ? this.unit : "");
        }

        public parse(text: string, parsePosition: ParsePosition): number | null {
            const numberPosition = new ParsePosition(parsePosition.getIndex());
            skipWhiteSpaces(text, numberPosition);
            // Parse inches
            const inches = super.parse(text, numberPosition);
            if (inches == null) {
                parsePosition.setErrorIndex(numberPosition.getErrorIndex());
                return null;
            }
            const value = LengthUnit.inchToCentimeter(inches);
            // Parse "
            skipWhiteSpaces(text, numberPosition);
            if (numberPosition.getIndex() < text.length && text.charAt(numberPosition.getIndex()) === "\"") {
                parsePosition.setIndex(numberPosition.getIndex() + 1);
            } else {
                parsePosition.setIndex(numberPosition.getIndex());
            }
            return value;
        }
    }

    /**
     * A decimal format for feet with decimals: the unit is in the message of Java's format, and follows even a NaN.
     */
    class FootDecimalsFormat extends DecimalFormat {
        private readonly unit: string | undefined;

        public constructor(pattern: string, unit?: string) {
            super(pattern);
            this.setGroupingUsed(true);
            this.unit = unit;
        }

        public format(number: number): string {
            return super.format(LengthUnit.centimeterToFoot(number)) + (this.unit != null ? this.unit : "");
        }

        public parse(text: string, parsePosition: ParsePosition): number | null {
            const numberPosition = new ParsePosition(parsePosition.getIndex());
            skipWhiteSpaces(text, numberPosition);
            // Parse feet
            const feet = super.parse(text, numberPosition);
            if (feet == null) {
                parsePosition.setErrorIndex(numberPosition.getErrorIndex());
                return null;
            }
            const value = LengthUnit.footToCentimeter(feet);
            // Parse '
            skipWhiteSpaces(text, numberPosition);
            if (numberPosition.getIndex() < text.length && text.charAt(numberPosition.getIndex()) === "'") {
                parsePosition.setIndex(numberPosition.getIndex() + 1);
            } else {
                parsePosition.setIndex(numberPosition.getIndex());
            }
            return value;
        }
    }

    /**
     * The units of the meter family: the millimeter, the centimeter and the meter.
     */
    abstract class MeterFamilyUnit extends LengthUnit {
        private readonly unitKey: string;
        private readonly pattern: string;
        private readonly unitMultiplier: number;

        protected constructor(enumName: string, unitKey: string, pattern: string, unitMultiplier: number) {
            super(enumName);
            this.unitKey = unitKey;
            this.pattern = pattern;
            this.unitMultiplier = unitMultiplier;
        }

        protected createFormats(): Formats {
            const name = getLocalizedUnit(this.unitKey);
            return {
                name,
                length: new MeterFamilyFormat(this.pattern, this.unitMultiplier),
                lengthWithUnit: new MeterFamilyFormat(this.pattern, this.unitMultiplier, name),
                area: new SquareMeterAreaFormatWithUnit(getLocalizedUnit("squareMeterUnit"))
            };
        }

        public getMagnetizedLength(length: number, maxDelta: number): number {
            return LengthUnit.getMagnetizedMeterLength(length, maxDelta);
        }

        public getMinimumLength(): number {
            return Math.fround(0.1);
        }

        public getMaximumLength(): number {
            return 100000;
        }

        public getStepSize(): number {
            return 0.5;
        }

        public isMetric(): boolean {
            return true;
        }
    }

    /**
     * The units of the inch family: the inch with fractions, in feet and inches or in inches alone, and the inch and the foot with decimals.
     */
    abstract class InchFamilyUnit extends LengthUnit {
        public getMagnetizedLength(length: number, maxDelta: number): number {
            return LengthUnit.getMagnetizedInchLength(length, maxDelta);
        }

        public getMinimumLength(): number {
            return LengthUnit.inchToCentimeter(0.125);
        }

        public getMaximumLength(): number {
            return LengthUnit.footToCentimeter(3280);
        }

        public getStepSize(): number {
            return LengthUnit.inchToCentimeter(0.125);
        }

        public centimeterToUnit(length: number): number {
            return LengthUnit.centimeterToInch(length);
        }

        public unitToCentimeter(length: number): number {
            return LengthUnit.inchToCentimeter(length);
        }
    }

    /**
     * Foot/Inch unit followed by fraction, or inch unit followed by fraction.
     */
    class InchFractionUnit extends InchFamilyUnit {
        private readonly footInch: boolean;

        public constructor(enumName: string, footInch: boolean) {
            super(enumName);
            this.footInch = footInch;
        }

        protected createFormats(): Formats {
            const lengthFormat = new InchFractionFormat(this.footInch);
            return {
                name: getLocalizedUnit("inchUnit"),
                length: lengthFormat,
                lengthWithUnit: lengthFormat,
                area: new SquareFootAreaFormatWithUnit("0", getLocalizedUnit("squareFootUnit"))
            };
        }
    }

    /**
     * Inch unit with decimals.
     */
    class InchDecimalsUnit extends InchFamilyUnit {
        public constructor() {
            super("INCH_DECIMALS");
        }

        protected createFormats(): Formats {
            return {
                name: getLocalizedUnit("inchUnit"),
                length: new InchDecimalsFormat("0.###"),
                lengthWithUnit: new InchDecimalsFormat("0.###", "\""),
                area: new SquareFootAreaFormatWithUnit("0.##", getLocalizedUnit("squareFootUnit"))
            };
        }
    }

    /**
     * Foot unit with decimals.
     */
    class FootDecimalsUnit extends InchFamilyUnit {
        public constructor() {
            super("FOOT_DECIMALS");
        }

        protected createFormats(): Formats {
            return {
                name: getLocalizedUnit("footUnit"),
                length: new FootDecimalsFormat("0.###"),
                lengthWithUnit: new FootDecimalsFormat("0.###", "'"),
                area: new SquareFootAreaFormatWithUnit("0.##", getLocalizedUnit("squareFootUnit"))
            };
        }

        public centimeterToUnit(length: number): number {
            return LengthUnit.centimeterToFoot(length);
        }

        public unitToCentimeter(length: number): number {
            return LengthUnit.footToCentimeter(length);
        }
    }

    /**
     * Millimeter unit.
     */
    export const MILLIMETER: LengthUnit = new (class MillimeterUnit extends MeterFamilyUnit {
        public constructor() {
            super("MILLIMETER", "millimeterUnit", "0", 10);
        }

        public centimeterToUnit(length: number): number {
            return Math.fround(Math.fround(length) * 10);
        }

        public unitToCentimeter(length: number): number {
            return Math.fround(Math.fround(length) / 10);
        }
    })();

    /**
     * Centimeter unit.
     */
    export const CENTIMETER: LengthUnit = new (class CentimeterUnit extends MeterFamilyUnit {
        public constructor() {
            super("CENTIMETER", "centimeterUnit", "0.#", 1);
        }

        public centimeterToUnit(length: number): number {
            return Math.fround(length);
        }

        public unitToCentimeter(length: number): number {
            return Math.fround(length);
        }
    })();

    /**
     * Meter unit.
     */
    export const METER: LengthUnit = new (class MeterUnit extends MeterFamilyUnit {
        public constructor() {
            super("METER", "meterUnit", "0.00#", 0.01);
        }

        public centimeterToUnit(length: number): number {
            return Math.fround(Math.fround(length) / 100);
        }

        public unitToCentimeter(length: number): number {
            return Math.fround(Math.fround(length) * 100);
        }
    })();

    /**
     * Foot/Inch unit followed by fraction.
     */
    export const INCH: LengthUnit = new InchFractionUnit("INCH", true);

    /**
     * Inch unit followed by fraction.
     */
    export const INCH_FRACTION: LengthUnit = new InchFractionUnit("INCH_FRACTION", false);

    /**
     * Inch unit with decimals.
     */
    export const INCH_DECIMALS: LengthUnit = new InchDecimalsUnit();

    /**
     * Foot unit with decimals.
     */
    export const FOOT_DECIMALS: LengthUnit = new FootDecimalsUnit();
}
