/*
 * Written for sweethome3djs-ts on 2026-12-14 (docs/FORK.md), after Sweet Home 3D 7.5's ResourceBundleTools.java; the two catalogue readers it serves,
 * DefaultFurnitureCatalog.js and DefaultTexturesCatalog.js, each held a copy of these methods.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's header follows.
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * Tools to read the resource bundles of the default catalogues: a bundle is the JSON object of a catalogue file (<code>CoreTools.ResourceBundle</code>),
 * the bundles of a catalogue being those of its locale and of the default one, the most specific first. A key the bundles don't hold is
 * the <code>IllegalArgumentError</code> of <code>CoreTools.getStringFromKey</code>, which stands for Java's <code>MissingResourceException</code>.
 * @author Emmanuel Puybaret
 */
namespace ResourceBundleTools {
    /**
     * The bundles of a catalogue (a bundle the page could not load is <code>undefined</code>).
     */
    export type Bundles = (CoreTools.ResourceBundle | null | undefined)[];

    /**
     * Returns the key of the property <code>keyPrefix</code> of the piece or texture at the given <code>index</code>.
     */
    export function getKey(keyPrefix: string, index: number): string {
        return keyPrefix + "#" + index;
    }

    /**
     * Returns the value of <code>propertyKey</code> in <code>resource</code>,
     * or <code>null</code> if the property doesn't exist. Only a missing key is meant: any other error is thrown.
     */
    export function getOptionalString(resource: Bundles, propertyKey: string): string | null {
        try {
            return CoreTools.getStringFromKey(resource, propertyKey);
        } catch (ex) {
            if (ex instanceof IllegalArgumentError) {
                return null;
            }
            throw ex;
        }
    }

    /**
     * Returns the float value of <code>propertyKey</code> in <code>resource</code>,
     * or <code>defaultValue</code> if the property doesn't exist.
     * A value that is not a float throws Java's <code>NumberFormatException</code>.
     */
    export function getOptionalFloat(resource: Bundles, propertyKey: string, defaultValue: number): number {
        const value = getOptionalString(resource, propertyKey);
        return value == null ? defaultValue : Floats.parseFloat(value);
    }

    /**
     * Returns the boolean value of <code>propertyKey</code> in <code>resource</code>,
     * or <code>defaultValue</code> if the property doesn't exist.
     */
    export function getOptionalBoolean(resource: Bundles, propertyKey: string, defaultValue: boolean): boolean {
        const value = getOptionalString(resource, propertyKey);
        return value == null ? defaultValue : parseBoolean(value);
    }

    /**
     * Returns <code>true</code> for a text equal to <code>true</code> whatever its case, as <code>Boolean.parseBoolean</code> does.
     */
    export function parseBoolean(text: string): boolean {
        return text.toLowerCase() === "true";
    }

    /**
     * Returns the parts of <code>text</code> between the matches of <code>separator</code>, as <code>String.split(regex, limit)</code> of Java
     * does: the last part holds the rest of the text when <code>limit</code> is positive, and with a limit of 0 the empty parts at the end are
     * left out (<code>"a b ".split(" +")</code> is two parts, where JavaScript's <code>split</code> gives three). A text with no match is its
     * only part. <code>separator</code> must be a global regular expression that matches at least one character.
     */
    export function split(text: string, separator: RegExp, limit: number = 0): string[] {
        const parts: string[] = [];
        let index = 0;
        separator.lastIndex = 0;
        for (let match = separator.exec(text); match != null; match = separator.exec(text)) {
            if (limit <= 0 || parts.length < limit - 1) {
                parts.push(text.substring(index, match.index));
                index = match.index + match[0].length;
            } else if (parts.length === limit - 1) {
                parts.push(text.substring(index));
                index = match.index + match[0].length;
            }
        }
        if (index === 0) {
            return [text];
        }
        if (limit <= 0 || parts.length < limit) {
            parts.push(text.substring(index));
        }
        if (limit === 0) {
            while (parts.length > 0 && parts[parts.length - 1].length === 0) {
                parts.pop();
            }
        }
        return parts;
    }
}
