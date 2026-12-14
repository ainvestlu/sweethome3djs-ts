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
interface Window {
    /** The default locale <code>Locales.setDefault</code> set, an ISO 639 language code possibly followed by an underscore and an ISO 3166 country code. */
    defaultLocaleLanguageAndCountry?: string;
}

/**
 * The default locale of the page, as <code>java.util.Locale</code> gives it.
 */
namespace Locales {
    /**
     * Returns the default locale: the one set by <code>setDefault</code>, else the browser's language. The browser's language is read as
     * <code>Locale.forLanguageTag</code> reads a language tag, and only its language and country are kept, as the bundle lookup of
     * Java's <code>UserPreferences</code> uses them (<code>getLanguage()</code> and <code>getCountry()</code>): a script (<code>zh-Hant-TW</code> gives
     * <code>zh_TW</code>) and the other subtags are dropped.
     * @return an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code; null when the browser has no usable language
     */
    export function getDefault(): string | null {
        const set = window.defaultLocaleLanguageAndCountry;
        if (set != null && set !== "") {
            return set;
        }
        const language = navigator.language;
        if (language == null) {
            return null;
        }
        const subtags = language.split("-");
        if (!/^[A-Za-z]{2,3}$/.test(subtags[0])) {
            return null;
        }
        // A script of four letters may come before the region
        const regionIndex = subtags.length > 1 && /^[A-Za-z]{4}$/.test(subtags[1]) ? 2 : 1;
        const region = subtags[regionIndex];
        return region !== undefined && /^([A-Za-z]{2}|[0-9]{3})$/.test(region)
            ? subtags[0].toLowerCase() + "_" + region.toUpperCase()
            : subtags[0].toLowerCase();
    }

    /**
     * Sets the default locale.
     * @param language an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code
     */
    export function setDefault(language: string): void {
        window.defaultLocaleLanguageAndCountry = language;
    }
}
