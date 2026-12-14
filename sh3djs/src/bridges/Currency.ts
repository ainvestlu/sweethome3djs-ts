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
 * The bridge of java.util.Currency: <code>getInstance(code)</code> gives an object whose <code>getDefaultFractionDigits()</code> is Java's, or throws the
 * exceptions Java throws: a NullPointerException (as a TypeError, the JDK's message) for null, an IllegalArgumentException, with the JDK's messages, for a code
 * that is not three characters, one whose first two characters are not upper case letters (the country code), and one that is not in the table.
 * Adapted from java.util.Currency.getInstance(String) (OpenJDK 21)
 */
namespace Currency {
    /**
     * The currency codes of java.util.Currency (OpenJDK 21) with their default fraction digits: the 233 three-letter codes its
     * <code>getInstance(String)</code> accepts, written by the program of tests/unit/fixtures/currency/fraction-digits.txt (-1 for the pseudo-currencies:
     * XAG, XAU, XXX, ...).
     */
    const fractionDigits = [
        "-1:XAG XAU XBA XBB XBC XBD XDR XFO XFU XPD XPT XSU XTS XUA XXX",
        "0:ADP BEF BIF BYB BYR CLP DJF ESP GNF GRD ISK ITL JPY KMF KRW LUF MGF PTE PYG ROL RWF TPE TRL UGX UYI VND VUV XAF XOF XPF",
        "2:AED AFA AFN ALL AMD ANG AOA ARS ATS AUD AWG AYM AZM AZN BAM BBD BDT BGL BGN BMD BND BOB BOV BRL BSD BTN BWP BYN BZD CAD CDF CHE CHF CHW CNY COP COU CRC CSD CUC CUP CVE CYP CZK DEM DKK DOP DZD EEK EGP ERN ETB EUR FIM FJD FKP FRF GBP GEL GHC GHS GIP GMD GTQ GWP GYD HKD HNL HRK HTG HUF IDR IEP ILS INR IRR JMD KES KGS KHR KPW KYD KZT LAK LBP LKR LRD LSL LTL LVL MAD MDL MGA MKD MMK MNT MOP MRO MRU MTL MUR MVR MWK MXN MXV MYR MZM MZN NAD NGN NIO NLG NOK NPR NZD PAB PEN PGK PHP PKR PLN QAR RON RSD RUB RUR SAR SBD SCR SDD SDG SEK SGD SHP SIT SKK SLE SLL SOS SRD SRG SSP STD STN SVC SYP SZL THB TJS TMM TMT TOP TRY TTD TWD TZS UAH USD USN USS UYU UZS VEB VED VEF VES WST XAD XCD XCG YER YUM ZAR ZMK ZMW ZWD ZWG ZWL ZWN ZWR",
        "3:BHD IQD JOD KWD LYD OMR TND",
        "4:CLF"
    ];

    /**
     * Returns the currency of <code>currencyCode</code>, or throws what Java's <code>getInstance</code> throws: a NullPointerException (as a TypeError) for null,
     * an IllegalArgumentException for a code of another length than 3, one whose first two characters are not upper case letters, or one the table does not hold.
     */
    export function getInstance(currencyCode: string | null): { getDefaultFractionDigits(): number } {
        if (currencyCode == null) {
            throw new TypeError("Cannot invoke \"Object.hashCode()\" because \"key\" is null");
        }
        if (currencyCode.length !== 3) {
            throw new IllegalArgumentError("The input currency code: \"" + currencyCode + "\" must have a length of 3 characters");
        }
        if (!/^[A-Z][A-Z]/.test(currencyCode)) {
            throw new IllegalArgumentError("The country code: \"" + currencyCode.substring(0, 2) + "\" is not a valid ISO 3166 code");
        }
        for (let i = 0; i < fractionDigits.length; i++) {
            const entry = fractionDigits[i];
            const colon = entry.indexOf(":");
            if ((" " + entry.substring(colon + 1) + " ").indexOf(" " + currencyCode + " ") >= 0) {
                const digits = parseInt(entry.substring(0, colon), 10);
                return { getDefaultFractionDigits: () => digits };
            }
        }
        throw new IllegalArgumentError("The input currency code: \"" + currencyCode + "\" is not a valid ISO 4217 code");
    }
}
