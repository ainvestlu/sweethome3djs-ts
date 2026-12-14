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
 * A format for prices.
 * @author Emmanuel Puybaret
 */
class CurrencyFormat extends DecimalFormat {
    private currency = "USD";

    public constructor() {
        super();
        this.setGroupingUsed(true);
    }

    /**
     * Returns the price in the browser's currency format; where it refuses the currency, the digits of the currency (those of Java's Currency; an unknown
     * code and a pseudo-currency, which Intl and a DecimalFormat show with the usual two, take two) in the format of the default locale, with the code
     * before the number in English and after it elsewhere.
     */
    public format(number: number | null): string {
        const intlPrice = this.formatWithIntl(number);
        if (intlPrice != null) {
            return intlPrice;
        }
        let fractionDigits: number;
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
        const price = super.format(number);

        const formatLocale = Locales.getDefault();
        if (formatLocale == null || formatLocale.indexOf("en") === 0) {
            return this.currency + price;
        } else {
            return price + " " + this.currency;
        }
    }

    public setCurrency(currency: string): void {
        this.currency = currency;
    }

    public getCurrency(): string {
        return this.currency;
    }

    /** Returns the price in the currency format of the default locale, or null when there is no default locale or the browser cannot make it. */
    private formatWithIntl(number: number | null): string | null {
        const locale = Locales.getDefault();
        if (locale == null) {
            return null;
        }
        try {
            return new Intl.NumberFormat(locale.replace("_", "-"), {style: "currency", currency: this.currency}).format(Number(number));
        } catch (ex) {
            return null;
        }
    }
}
