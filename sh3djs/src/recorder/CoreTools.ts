/*
 * Converted from Sweet Home 3D JS 7.5.2's CoreTools.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * CoreTools.js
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
 * Tools for application.
 * @author Renaud Pawlak
 * @author Emmanuel Puybaret
 */
namespace CoreTools {
    /**
     * A resource bundle: the JSON object of a localization or catalogue file, whose values are strings as the entries of a Java properties file.
     */
    export interface ResourceBundle {
        [key: string]: string | undefined;
    }

    /**
     * A key of an object map: anything, but a string is the property of the map itself; another key is found by <code>equals</code> when it has one
     * (and by identity otherwise), after a comparison of <code>hashCode</code> results when it has one.
     */
    export interface HashedKey {
        hashCode?(): number;
        equals?(other: unknown): boolean;
    }

    /**
     * An entry of the list a map object keeps for its keys that aren't strings.
     */
    export interface MapEntry {
        key: HashedKey;
        keyHashCode?: number;
        value: unknown;
        getKey(): HashedKey;
        getValue(): unknown;
    }

    /**
     * An object used as a map: its own properties are the values of the string keys, and <code>entries</code> holds those of the other keys.
     */
    export interface ObjectMap {
        entries?: MapEntry[];
        [key: string]: unknown;
    }

    /**
     * A comparator object, or the comparison function itself.
     */
    export interface Comparator<T> {
        compare(first: T, second: T): number;
    }

    /** The URLs of the JSON resources that couldn't be read, which are not requested again. */
    const unavailableResources: string[] = [];

    /**
     * Loads synchronously a JSON resource from the given <code>url</code>.
     * @param url the url of the JSON resource to be loaded (relative to the scripts folder when it has no slash at its start nor scheme)
     * @return the object matching the loaded JSON, <code>undefined</code> if the resource can't be read or parsed
     */
    function loadJSON(url: string): unknown {
        if (url.indexOf("/") !== 0 && url.indexOf("://") < 0) {
            // Relative URLs based on scripts folder
            url = ZIPTools.getScriptFolder() + url;
        }
        if (unavailableResources.indexOf(url) < 0) {
            try {
                const request = new XMLHttpRequest();
                request.open("GET", url, false);
                request.send();
                return JSON.parse(request.responseText);
            } catch (ex) {
                unavailableResources.push(url);
            }
        }
        return undefined;
    }

    /**
     * Formats a string with the given <code>args</code>.
     * @param formatString a string containing optional place holders (%s, %d)
     * @param args the arguments to be applied to formatString
     * @return the formatted string
     */
    export function format(formatString: string, ...args: unknown[]): string {
        return formatList(formatString, args);
    }

    /**
     * Formats a string with the given list of arguments.
     */
    function formatList(formatString: string, args: unknown[]): string {
        // No argument means no formatting (SwingTools.java:382-386, UserPreferences.java:494-495); an empty text or null is an argument
        // (a sole undefined is how the empty varargs of Java arrive from ResourceAction and UserPreferences)
        if (args.length === 0 || (args.length === 1 && args[0] === undefined)) {
            return formatString;
        }
        return substitute(formatString, args);
    }

    /**
     * Formats a string with the given list of values.
     */
    function substitute(formatString: string, values: unknown[]): string {
        const placeHolders = /%%|%08X|%s|%d|%\d+\$s|%\d+\$d/g;
        let result = "";
        let currentIndex = 0;
        let currentValueIndex = 0;
        let matchResult: RegExpExecArray | null;

        while ((matchResult = placeHolders.exec(formatString)) != null) {
            result += formatString.slice(currentIndex, placeHolders.lastIndex - matchResult[0].length);
            const placeHolder = matchResult[0];
            const numbered = /^%(\d+)\$[sd]$/.exec(placeHolder);
            if (placeHolder === "%%") {
                result += "%";
            } else if (numbered != null) {
                result += values[parseInt(numbered[1]) - 1];
            } else if (currentValueIndex < values.length) {
                if (placeHolder === "%08X") {
                    let n = Number(values[currentValueIndex]);
                    if (n < 0) {
                        n = 0xFFFFFFFF + n + 1;
                    }
                    result += ("00000000" + n.toString(16).toUpperCase()).slice(-Math.max(8, n.toString(16).length));
                } else {
                    result += values[currentValueIndex];
                }
                currentValueIndex++;
            }
            currentIndex = placeHolders.lastIndex;
        }
        return result + formatString.slice(currentIndex);
    }

    /**
     * Returns the given <code>string</code> without accents. For example, <code>éèâ</code>
     * returns <code>eea</code>.
     * @param string a string containing accents
     * @return the string with all the accentuated characters substituted with the corresponding
     *          un-accentuated characters
     */
    export function removeAccents(string: string): string;
    export function removeAccents(string: null | undefined): null | undefined;
    export function removeAccents(string: string | null | undefined): string | null | undefined {
        if (string == null) {
            return string;
        }
        // The combining diacritical marks, U+0300 to U+036F, are dropped one UTF-16 unit at a time: a regular expression of that range would put raw
        // non-ASCII characters in the minified script, which esbuild cannot escape inside a regular expression
        const decomposed = string.normalize("NFD");
        let result = "";
        for (let i = 0; i < decomposed.length; i++) {
            const code = decomposed.charCodeAt(i);
            if (code < 0x0300 || code > 0x036F) {
                result += decomposed.charAt(i);
            }
        }
        return result;
    }

    /**
     * Returns resource bundles loaded from a given base URL and a given language.
     * @param baseURL the base URL of the localized resource to be loaded
     * @param language the language to be loaded (Java conventions)
     * @param noCache force refresh content
     * @return an array of bundle objects, starting with the most specific localization to the default
     */
    export function loadResourceBundles(baseURL: string, language?: string | null, noCache?: boolean): (ResourceBundle | undefined)[] {
        const queryString = noCache === true ? "?requestId=" + Uuids.randomUUID() : "";

        const resourceBundles: (ResourceBundle | undefined)[] = [];
        if (language != null && language !== "") {
            resourceBundles.push(loadBundle(baseURL + "_" + language + ".json" + queryString));
            if (language.indexOf("_") > 0) {
                resourceBundles.push(loadBundle(baseURL + "_" + language.split("_")[0] + ".json" + queryString));
            }
        }

        resourceBundles.push(loadBundle(baseURL + ".json" + queryString));
        return resourceBundles;
    }

    /**
     * Loads the resource bundle of a JSON file, <code>undefined</code> when it can't be read.
     */
    function loadBundle(url: string): ResourceBundle | undefined {
        return loadJSON(url) as ResourceBundle | undefined;
    }

    /**
     * Returns the string associated with the given key from an array of resource bundles, starting with the first bundle.
     * @param resourceBundles an array of bundle objects to look up the key into.
     * @param key the key to lookup
     * @param parameters parameters for the formatting of the key
     * @return the value associated with the key (in the first bundle object that contains it)
     */
    export function getStringFromKey(resourceBundles: (ResourceBundle | null | undefined)[], key: string, ...parameters: unknown[]): string {
        for (let i = 0; i < resourceBundles.length; i++) {
            const resourceBundle = resourceBundles[i];
            const value = resourceBundle != null ? resourceBundle[key] : undefined;
            if (value !== undefined) {
                const first = parameters[0];
                // One array is the list of the parameters (UserPreferences.getLocalizedString(family, key, [a, b]))
                if (Array.isArray(first)) {
                    return first.length === 0 ? value : substitute(value, first);
                }
                return formatList(value, parameters);
            }
        }
        throw new IllegalArgumentError("Can't find resource bundle for " + key);
    }

    /**
     * Returns all the keys from an array of resource bundles.
     * @param resourceBundles an array of bundle objects to look up the keys into.
     * @return the list of keys found in the bundle
     */
    export function getKeys(resourceBundles: (ResourceBundle | null | undefined)[]): string[] {
        const keys: Record<string, unknown> = {};
        for (let i = 0; i < resourceBundles.length; i++) {
            const resourceBundle = resourceBundles[i];
            if (resourceBundle != null) {
                merge(keys, resourceBundle);
            }
        }
        return Object.getOwnPropertyNames(keys);
    }

    /**
     * Returns the index of the entry of a map object whose key is the given one, -1 if there's none.
     */
    function indexOfEntry(entries: MapEntry[], key: HashedKey): number {
        const keyHashCode = typeof key.hashCode === "function" ? key.hashCode() : undefined;
        for (let i = 0; i < entries.length; i++) {
            const entryKey = entries[i].key;
            if ((keyHashCode === undefined || entries[i].keyHashCode === keyHashCode)
                    && entryKey.equals !== undefined
                    && entryKey.equals(key)
                    || entryKey === key) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Returns the object stored in a map object from a key. Note that this implementation is slow if the key object is not a string.
     * @param map the object holding the map
     * @param key the key to associate the value to (can be an object or a string)
     * @return the value associated to the key (null if not found)
     */
    export function getFromMap(map: ObjectMap, key: string | HashedKey): unknown {
        if (typeof key === "string") {
            return map[key] === undefined ? null : map[key];
        } else {
            if (map.entries == null) {
                map.entries = [];
            }
            const index = indexOfEntry(map.entries, key);
            return index >= 0 ? map.entries[index].value : null;
        }
    }

    /**
     * Puts an object in a map object. When the given key is a string, the map object directly holds the
     * key-value. When the given key is not a string, the map object will contain a list of entries (should be optimized).
     * @param map the object holding the map
     * @param key the key to associate the value to (can be an object or a string)
     * @param value the value to be put
     */
    export function putToMap(map: ObjectMap, key: string | HashedKey, value: unknown): void {
        if (typeof key === "string") {
            map[key] = value;
        } else {
            if (map.entries == null) {
                map.entries = [];
            }
            const index = indexOfEntry(map.entries, key);
            if (index >= 0) {
                map.entries[index].value = value;
                return;
            }
            const entry: MapEntry = {
                key: key,
                value: value,
                getKey: function (this: MapEntry): HashedKey { return this.key; },
                getValue: function (this: MapEntry): unknown { return this.value; }
            };
            if (typeof key.hashCode === "function") {
                entry.keyHashCode = key.hashCode();
            }
            map.entries.push(entry);
        }
    }

    /**
     * Removes an object from a map object and returns it. When the given key is a string, the map object directly holds the
     * key-value. When the given key is not a string, the map object will contain a list of entries (should be optimized).
     * @param map the object holding the map
     * @param key the key to associate the value to (can be an object or a string)
     * @return the removed value or <code>null</code> if not found
     */
    export function removeFromMap(map: ObjectMap, key: string | HashedKey): unknown {
        if (typeof key === "string") {
            const value = map[key];
            if (value !== undefined) {
                delete map[key];
            }
            return value !== undefined ? value : null;
        } else {
            const entries = map.entries;
            const index = entries !== undefined ? indexOfEntry(entries, key) : -1;
            if (entries !== undefined && index >= 0) {
                const value = entries[index].value;
                entries.splice(index, 1);
                return value;
            }
            return null;
        }
    }

    /**
     * Returns all the values put in a map object, as an array.
     * @param map the map containing the values
     * @return the values (no specific order)
     */
    export function valuesFromMap(map: ObjectMap): unknown[] {
        const values: unknown[] = [];
        if (map.entries === undefined) {
            Object.getOwnPropertyNames(map).forEach((property) => {
                values.push(map[property]);
            });
        } else {
            map.entries.forEach((entry) => {
                values.push(entry.value);
            });
        }
        return values;
    }

    /**
     * Sorts an array with a comparator object or function. The comparator object must provide a <code>compare(Object, Object)</code>
     * function, otherwise it is expected to be a comparison function.
     * @param array an array to be sorted (in-place sort)
     * @param comparator an object providing a <code>compare(Object, Object)</code>, or simply a function
     */
    export function sortArray<T>(array: T[], comparator: Comparator<T> | ((first: T, second: T) => number)): void {
        if (typeof comparator === "function") {
            array.sort(comparator);
        } else {
            array.sort((e1, e2) => comparator.compare(e1, e2));
        }
    }

    /**
     * Copies all the source object properties into the destination object.
     * It has to be used in replacement of Object.assign that is not supported in IE.
     * @param destination
     * @param source
     */
    export function merge(destination: Record<string, unknown>, source: Record<string, unknown>): void {
        for (const key in source) {
            destination[key] = source[key];
        }
    }

    /**
     * Provides a list of available font names (asynchronously, see callback parameter).
     * Internally uses a fixed list of standard Windows and macOS default fonts, and if FontFaceSet API is available, filter this list
     * @param observer called back when list is available
     */
    export function loadAvailableFontNames(observer: (fontNames: string[]) => void): void {
        const windowsFonts = ["Arial", "Arial Black", "Bahnschrift", "Calibri", "Cambria", "Cambria Math", "Candara", "Comic Sans MS", "Consolas", "Constantia", "Corbel", "Courier New", "Ebrima", "Franklin Gothic Medium", "Gabriola", "Gadugi", "Georgia", "HoloLens MDL2 Assets", "Impact", "Ink Free", "Javanese Text", "Leelawadee UI", "Lucida Console", "Lucida Sans Unicode", "Malgun Gothic", "Marlett", "Microsoft Himalaya", "Microsoft JhengHei", "Microsoft New Tai Lue", "Microsoft PhagsPa", "Microsoft Sans Serif", "Microsoft Tai Le", "Microsoft YaHei", "Microsoft Yi Baiti", "MingLiU-ExtB", "Mongolian Baiti", "MS Gothic", "MV Boli", "Myanmar Text", "Nirmala UI", "Palatino Linotype", "Segoe MDL2 Assets", "Segoe Print", "Segoe Script", "Segoe UI", "Segoe UI Historic", "Segoe UI Emoji", "Segoe UI Symbol", "SimSun", "Sitka", "Sylfaen", "Symbol", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana", "Webdings", "Wingdings", "Yu Gothic"];
        const macosxFonts = ["American Typewriter", "Andale Mono", "Arial", "Arial Black", "Arial Narrow", "Arial Rounded MT Bold", "Arial Unicode MS", "Avenir", "Avenir Next", "Avenir Next Condensed", "Baskerville", "Big Caslon", "Bodoni 72", "Bodoni 72 Oldstyle", "Bodoni 72 Smallcaps", "Bradley Hand", "Brush Script MT", "Chalkboard", "Chalkboard SE", "Chalkduster", "Charter", "Cochin", "Comic Sans MS", "Copperplate", "Courier", "Courier New", "Didot", "DIN Alternate", "DIN Condensed", "Futura", "Geneva", "Georgia", "Gill Sans", "Helvetica", "Helvetica Neue", "Herculanum", "Hoefler Text", "Impact", "Lucida Grande", "Luminari", "Marker Felt", "Menlo", "Microsoft Sans Serif", "Monaco", "Noteworthy", "Optima", "Palatino", "Papyrus", "Phosphate", "Rockwell", "Savoye LET", "SignPainter", "Skia", "Snell Roundhand", "Tahoma", "Times", "Times New Roman", "Trattatello", "Trebuchet MS", "Verdana", "Zapfino"];
        const defaultFonts = ["Arial", "Brush Script MT", "Courier New", "Garamond", "Georgia", "Helvetica", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana"];
        // Check browser supports fonts checking
        if (document.fonts
                && !document.fonts.check("12px '@$#%#$@")) {
            document.fonts.ready.then(() => {
                const availableFonts: string[] = [];
                const allTestedFonts = windowsFonts.concat(macosxFonts);
                for (let i = 0; i < allTestedFonts.length; i++) {
                    const fontName = allTestedFonts[i];
                    if (availableFonts.indexOf(fontName) < 0 && document.fonts.check("12px '" + fontName + "'")) {
                        availableFonts.push(fontName);
                    }
                }
                observer(availableFonts.sort());
            });
        } else if (OperatingSystem.isWindows()) {
            observer(windowsFonts);
        } else if (OperatingSystem.isMacOSX()) {
            observer(macosxFonts);
        } else {
            observer(defaultFonts);
        }
    }
}
