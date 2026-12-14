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
 * A format for decimal numbers.
 * Inspired by java.text.DecimalFormat
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class DecimalFormat extends NumberFormat {
    private positivePrefix: string | undefined;
    private negativePrefix: string | undefined;
    private formatLocale: string | null | undefined;
    /** The decimal separator of the default locale (read by a subclass that scans a text for it, as the page's fraction format of inches does). */
    protected decimalSeparator = ".";
    private groupingSeparator = ",";

    /**
     * Creates a format with the fraction digits and the signs' prefixes of <code>pattern</code>.
     * @param pattern partial support of pattern defined at https://docs.oracle.com/javase/7/docs/api/java/text/DecimalFormat.html
     */
    public constructor(pattern?: string) {
        super();
        this.checkLocaleChange();

        let minimumFractionDigits = 0;
        let maximumFractionDigits = 2;
        if (pattern !== undefined && pattern.trim() !== "") {
            const patternParts = pattern.split(";");

            // each match of a regular expression with groups has one element per group, plus the match
            let fractionDigitsMatch = patternParts[0].match(/[.]([0]+)([#]*)/);
            if (fractionDigitsMatch == null) {
                minimumFractionDigits = 0;
                fractionDigitsMatch = patternParts[0].match(/[.]([#]*)/);
                if (fractionDigitsMatch == null) {
                    maximumFractionDigits = 0;
                } else {
                    maximumFractionDigits = fractionDigitsMatch[1].length;
                }
            } else {
                minimumFractionDigits = fractionDigitsMatch[1].length;
                if (fractionDigitsMatch[2].length > 0) {
                    maximumFractionDigits = minimumFractionDigits + fractionDigitsMatch[2].length;
                }
            }

            const positivePart = patternParts[0].trim();
            this.positivePrefix = positivePart.substring(0, Math.min(positivePart.indexOf("#"), positivePart.indexOf("0")));
            if (patternParts.length > 1) {
                const negativePart = patternParts[1].trim();
                this.negativePrefix = negativePart.substring(0, Math.min(negativePart.indexOf("#"), negativePart.indexOf("0")));
            } else {
                this.negativePrefix = this.positivePrefix;
            }
        }

        if (maximumFractionDigits < minimumFractionDigits) {
            maximumFractionDigits = minimumFractionDigits;
        }

        this.setMinimumFractionDigits(minimumFractionDigits);
        this.setMaximumFractionDigits(maximumFractionDigits);
    }

    /**
     * Returns the text of <code>number</code>, rounded half even as <code>java.text.DecimalFormat</code> does (defects 603 and 604).
     */
    public format(number: number | null): string {
        if (number == null) {
            return "";
        }
        this.checkLocaleChange();

        return NumberFormat.formatDigits(number, this.groupingSeparator, this.isGroupingUsed(), this.decimalSeparator, {
            minimumFractionDigits: this.getMinimumFractionDigits(),
            maximumFractionDigits: this.getMaximumFractionDigits(),
            positivePrefix: this.positivePrefix,
            negativePrefix: this.negativePrefix
        });
    }

    public parse(text: string, parsePosition: ParsePosition): number | null {
        this.checkLocaleChange();
        return NumberFormat.parseLocalizedNumber(text, parsePosition, {
            decimalSeparator: this.decimalSeparator,
            positivePrefix: this.positivePrefix,
            negativePrefix: this.negativePrefix
        });
    }

    /** Instantiates the separators again if the default locale changed (with no default locale, those of Locale.ROOT: defect 605). */
    private checkLocaleChange(): void {
        const locale = Locales.getDefault();
        if (locale !== this.formatLocale) {
            this.formatLocale = locale;
            const language = locale == null ? "" : locale;
            this.decimalSeparator = language.match(/(bg|cs|de|el|es|fi|fr|hu|in|it|nl|pl|pt|ru|sl|sr|sv|uk|vi)(_\w\w)?/) != null
                ? ","
                : language.match(/(ar)(_\w\w)?/) != null
                    ? "\u066b"
                    : ".";
            this.groupingSeparator = language.match(/(bg|cs|fi|fr|hu|pl|ru|sv|uk)(_\w\w)?/) != null
                ? "\xa0"
                : language.match(/(de|el|es|in|it|nl|pt|sl|sr|vi)(_\w\w)?/) != null
                    ? "."
                    : language.match(/(ar)(_\w\w)?/) != null
                        ? "\u066c"
                        : ",";
        }
    }
}
