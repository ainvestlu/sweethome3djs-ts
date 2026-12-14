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
     * Returns the default locale: the one set by <code>setDefault</code>, else the browser's language.
     * @return an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code; null when the browser has no usable language
     */
    export function getDefault(): string | null {
        const set = window.defaultLocaleLanguageAndCountry;
        if (set != null && set !== "") {
            return set;
        }
        const language = navigator.language;
        if (language != null && language.indexOf("-") >= 0) {
            const locale = language.split("-");
            return locale[0] + "_" + locale[1].toUpperCase();
        } else if (language != null && language.length === 2) {
            return language;
        } else {
            return null;
        }
    }

    /**
     * Sets the default locale.
     * @param language an ISO 639 language code, possibly followed by a underscore and an ISO 3166 country code
     */
    export function setDefault(language: string): void {
        window.defaultLocaleLanguageAndCountry = language;
    }
}
