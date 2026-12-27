/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createUserPreferencesView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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

/** The names the preferences dialog shows for the currencies and the languages. */
namespace PreferenceNames {
    /** The currencies, each with its code and its name, in the order they're listed. */
    export const CURRENCIES: readonly (readonly [string, string])[] = [
        ["EUR", "EUR €"],
        ["AED", "AED AED"],
        ["AFN", "AFN ؋"],
        ["ALL", "ALL Lekë"],
        ["AMD", "AMD ֏"],
        ["ANG", "ANG NAf."],
        ["AOA", "AOA Kz"],
        ["ARS", "ARS $"],
        ["AUD", "AUD $"],
        ["AWG", "AWG Afl."],
        ["AZN", "AZN ₼"],
        ["BAM", "BAM KM"],
        ["BBD", "BBD $"],
        ["BDT", "BDT ৳"],
        ["BGN", "BGN лв."],
        ["BHD", "BHD د.ب.‏"],
        ["BIF", "BIF FBu"],
        ["BMD", "BMD $"],
        ["BND", "BND $"],
        ["BOB", "BOB Bs"],
        ["BRL", "BRL R$"],
        ["BSD", "BSD $"],
        ["BTN", "BTN Nu."],
        ["BWP", "BWP P"],
        ["BYN", "BYN Br"],
        ["BZD", "BZD $"],
        ["CAD", "CAD $"],
        ["CDF", "CDF FC"],
        ["CHF", "CHF CHF"],
        ["CLP", "CLP $"],
        ["CNY", "CNY ￥"],
        ["COP", "COP $"],
        ["CRC", "CRC ₡"],
        ["CSD", "CSD CSD"],
        ["CUP", "CUP $"],
        ["CVE", "CVE ​"],
        ["CZK", "CZK Kč"],
        ["DJF", "DJF Fdj"],
        ["DKK", "DKK kr"],
        ["DOP", "DOP RD$"],
        ["DZD", "DZD DA"],
        ["EGP", "EGP ج.م.‏"],
        ["ERN", "ERN Nfk"],
        ["ETB", "ETB Br"],
        ["FJD", "FJD $"],
        ["FKP", "FKP £"],
        ["GBP", "GBP £"],
        ["GEL", "GEL ₾"],
        ["GHS", "GHS GH₵"],
        ["GIP", "GIP £"],
        ["GMD", "GMD D"],
        ["GNF", "GNF FG"],
        ["GTQ", "GTQ Q"],
        ["GYD", "GYD $"],
        ["HKD", "HKD HK$"],
        ["HNL", "HNL L"],
        ["HRK", "HRK HRK"],
        ["HTG", "HTG G"],
        ["HUF", "HUF Ft"],
        ["IDR", "IDR Rp"],
        ["ILS", "ILS ₪"],
        ["INR", "INR ₹"],
        ["IQD", "IQD د.ع.‏"],
        ["IRR", "IRR IRR"],
        ["ISK", "ISK ISK"],
        ["JMD", "JMD $"],
        ["JOD", "JOD د.أ.‏"],
        ["JPY", "JPY ￥"],
        ["KES", "KES Ksh"],
        ["KGS", "KGS сом"],
        ["KHR", "KHR ៛"],
        ["KMF", "KMF CF"],
        ["KPW", "KPW KPW"],
        ["KRW", "KRW ₩"],
        ["KWD", "KWD د.ك.‏"],
        ["KYD", "KYD $"],
        ["KZT", "KZT ₸"],
        ["LAK", "LAK ₭"],
        ["LBP", "LBP ل.ل.‏"],
        ["LKR", "LKR Rs."],
        ["LRD", "LRD $"],
        ["LSL", "LSL LSL"],
        ["LYD", "LYD د.ل.‏"],
        ["MAD", "MAD MAD"],
        ["MDL", "MDL L"],
        ["MGA", "MGA Ar"],
        ["MKD", "MKD den"],
        ["MMK", "MMK K"],
        ["MNT", "MNT ₮"],
        ["MOP", "MOP MOP$"],
        ["MRU", "MRU UM"],
        ["MUR", "MUR Rs"],
        ["MWK", "MWK MK"],
        ["MXN", "MXN $"],
        ["MYR", "MYR RM"],
        ["MZN", "MZN MTn"],
        ["NAD", "NAD $"],
        ["NGN", "NGN ₦"],
        ["NIO", "NIO C$"],
        ["NOK", "NOK kr"],
        ["NPR", "NPR नेरू"],
        ["NZD", "NZD $"],
        ["OMR", "OMR ر.ع.‏"],
        ["PAB", "PAB B/."],
        ["PEN", "PEN S/"],
        ["PGK", "PGK K"],
        ["PHP", "PHP ₱"],
        ["PKR", "PKR ر"],
        ["PLN", "PLN zł"],
        ["PYG", "PYG Gs."],
        ["QAR", "QAR ر.ق.‏"],
        ["RON", "RON RON"],
        ["RSD", "RSD RSD"],
        ["RUB", "RUB ₽"],
        ["RWF", "RWF RF"],
        ["SAR", "SAR ر.س.‏"],
        ["SBD", "SBD $"],
        ["SCR", "SCR SR"],
        ["SDG", "SDG SDG"],
        ["SEK", "SEK kr"],
        ["SGD", "SGD $"],
        ["SHP", "SHP £"],
        ["SLL", "SLL Le"],
        ["SOS", "SOS S"],
        ["SRD", "SRD $"],
        ["SSP", "SSP £"],
        ["STN", "STN Db"],
        ["SVC", "SVC C"],
        ["SYP", "SYP LS"],
        ["SZL", "SZL E"],
        ["THB", "THB ฿"],
        ["TJS", "TJS сом."],
        ["TMT", "TMT TMT"],
        ["TND", "TND DT"],
        ["TOP", "TOP T$"],
        ["TRY", "TRY ₺"],
        ["TTD", "TTD $"],
        ["TWD", "TWD $"],
        ["TZS", "TZS TSh"],
        ["UAH", "UAH ₴"],
        ["UGX", "UGX USh"],
        ["USD", "USD $"],
        ["UYU", "UYU $"],
        ["UZS", "UZS сўм"],
        ["VES", "VES Bs.S"],
        ["VND", "VND ₫"],
        ["VUV", "VUV VT"],
        ["WST", "WST WS$"],
        ["XAF", "XAF FCFA"],
        ["XCD", "XCD $"],
        ["XOF", "XOF CFA"],
        ["XPF", "XPF FCFP"],
        ["YER", "YER ر.ي.‏"],
        ["ZAR", "ZAR R"],
        ["ZMW", "ZMW K"],
        ["ZWL", "ZWL ZWL"]
    ];

    /** The languages of the application, for a browser that can't name them. */
    const LANGUAGES: Readonly<Record<string, string | undefined>> = {
        bg: "Български",
        cs: "Čeština",
        de: "Deutsch",
        el: "Ελληνικά",
        en: "English",
        es: "Español",
        fr: "Français",
        it: "Italiano",
        ja: "日本語",
        hu: "Magyar",
        nl: "Nederlands",
        pl: "Polski",
        pt: "Português",
        "pt-BR": "Português (Brasil)",
        ru: "Русский",
        sv: "Svenska",
        vi: "Tiếng Việt",
        "zh-CN": "中文（中国）",
        "zh-TW": "中文（台灣）"
    };

    /** Returns the name of <code>language</code> (as <code>pt_BR</code>) in that language, or its code when nothing names it. */
    export function language(language: string): string {
        const code = language.replace("_", "-");
        const named = nameInBrowser(code);
        if (named != null && named !== code) {
            return named.charAt(0).toUpperCase() + named.slice(1);
        }
        const known = LANGUAGES[code];
        return known === undefined ? code : known;
    }

    function nameInBrowser(code: string): string | null {
        try {
            const name = new Intl.DisplayNames([code, "en"], { type: "language" }).of(code);
            return name === undefined ? null : name;
        } catch {
            return null;
        }
    }
}
