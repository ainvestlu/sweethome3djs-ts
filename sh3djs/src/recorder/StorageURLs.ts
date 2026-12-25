/*
 * Written for sweethome3djs-ts on 2026-12-15 (docs/FORK.md): the URLs of the browser's storage, which the contents, the preferences and the
 * home recorders each parsed their own way.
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
 * The place an <code>indexeddb://</code> URL names: the database, the object store and the field that holds the key of its records
 * (<code>null</code>: the keys are not in the records).
 */
interface IndexedDBLocation {
    databaseName: string;
    objectStore: string;
    keyPathField: string | null;
}

/**
 * What an <code>indexeddb://</code> URL says, before its form is known: the database and the object store, the part of its path after the
 * object store, and the parameters of its query as they are written.
 */
interface IndexedDBTarget {
    databaseName: string;
    objectStore: string;
    /** The part of the path after the object store (<code>indexeddb://database/objectstore/field?...</code>), else <code>null</code>. */
    contentField: string | null;
    /** The parameters of the query in order, the values as they are written (not decoded). */
    parameters: IndexedDBParameter[];
}

interface IndexedDBParameter {
    name: string;
    value: string;
}

/**
 * What a URL of the writing form says: where to put a record, and the record.
 */
interface IndexedDBWrite {
    location: IndexedDBLocation;
    /** The field that holds the content. */
    contentField: string;
    /** The field that receives the time of the write, or <code>null</code>. */
    dateField: string | null;
    /** The key of the record, decoded, <code>null</code> if no parameter has the name of the key field. */
    key: string | null;
    /** The other parameters, decoded: fields of the record whose names don't end with "Field". */
    otherFields: Record<string, string>;
}

/**
 * The URLs of the browser's storage: <code>localstorage://key</code> (the key of an item of <code>localStorage</code>, or a regular
 * expression that selects keys) and <code>indexeddb://database/objectstore...</code> (see <code>IndexedDBTarget</code>). A key is the URL
 * decoded; a query after a <code>?</code> of a <code>localstorage://</code> URL is ignored.
 */
namespace StorageURLs {
    export const LOCAL_STORAGE_PREFIX: string = "localstorage://";
    export const INDEXED_DB_PREFIX: string = "indexeddb://";

    /**
     * Returns <code>true</code> if <code>url</code> is the URL of an item or of the items of <code>localStorage</code>.
     */
    export function isLocalStorage(url: string): boolean {
        return url.indexOf(LOCAL_STORAGE_PREFIX) === 0;
    }

    /**
     * Returns <code>true</code> if <code>url</code> is the URL of a record or of the records of an IndexedDB object store.
     */
    export function isIndexedDB(url: string): boolean {
        return url.indexOf(INDEXED_DB_PREFIX) === 0;
    }

    /**
     * Returns the part of a <code>localstorage://</code> URL after its prefix, without its query.
     */
    function localStoragePath(url: string): string {
        const path = url.substring(LOCAL_STORAGE_PREFIX.length);
        return path.indexOf("?") > 0 ? path.substring(0, path.indexOf("?")) : path;
    }

    /**
     * Returns the part of a <code>localstorage://</code> URL after its prefix, whole and as written: the key under which the preferences
     * keep their document since the JS edition (neither decoded nor cut at a <code>?</code>, which <code>localStorageKey</code> does for the contents).
     */
    export function localStorageItem(url: string): string {
        return url.substring(LOCAL_STORAGE_PREFIX.length);
    }

    /**
     * Returns the key of the item a <code>localstorage://key</code> URL names.
     * @throws URIError if the key is not well encoded
     */
    export function localStorageKey(url: string): string {
        return decodeURIComponent(localStoragePath(url));
    }

    /**
     * Returns the regular expression of a <code>localstorage://regExp</code> URL, the keys of the items it selects.
     * @throws SyntaxError if the expression is not valid
     */
    export function localStoragePattern(url: string): RegExp {
        return new RegExp(localStoragePath(url));
    }

    /**
     * Returns what an <code>indexeddb://database/objectstore[/field]?name=value[&amp;...]</code> URL says, or <code>null</code> if
     * it has not that shape: no database, no object store, no query or a first parameter with no value.
     */
    export function indexedDBTarget(url: string): IndexedDBTarget | null {
        if (!isIndexedDB(url)) {
            return null;
        }
        const databaseNameIndex = INDEXED_DB_PREFIX.length;
        const firstPathSlashIndex = url.indexOf("/", databaseNameIndex);
        const questionMarkIndex = url.indexOf("?", firstPathSlashIndex + 1);
        if (firstPathSlashIndex < 0 || questionMarkIndex < 0) {
            return null;
        }
        const path = url.substring(firstPathSlashIndex + 1, questionMarkIndex);
        const secondPathSlashIndex = path.indexOf("/");
        const objectStore = secondPathSlashIndex < 0 ? path : path.substring(0, secondPathSlashIndex);
        const parameters: IndexedDBParameter[] = [];
        const fields = url.substring(questionMarkIndex + 1).split("&");
        for (let i = 0; i < fields.length; i++) {
            const equalIndex = fields[i].indexOf("=");
            if (equalIndex < 0) {
                if (i === 0) {
                    return null;
                }
            } else {
                parameters.push({name: fields[i].substring(0, equalIndex), value: fields[i].substring(equalIndex + 1)});
            }
        }
        const databaseName = url.substring(databaseNameIndex, firstPathSlashIndex);
        if (databaseName === "" || objectStore === "") {
            return null;
        }
        return {
            databaseName,
            objectStore,
            contentField: secondPathSlashIndex < 0 ? null : path.substring(secondPathSlashIndex + 1),
            parameters
        };
    }

    /**
     * Returns the location of a URL of the reading form: the name of its first parameter is the field that holds the keys.
     */
    export function indexedDBLocation(target: IndexedDBTarget): IndexedDBLocation {
        return {databaseName: target.databaseName, objectStore: target.objectStore, keyPathField: target.parameters[0].name};
    }

    /**
     * Returns the value of the first parameter of <code>target</code>, the key of the record it names, decoded.
     * @throws URIError if the key is not well encoded
     */
    export function indexedDBKey(target: IndexedDBTarget): string {
        return decodeURIComponent(target.parameters[0].value);
    }

    /**
     * Returns the regular expression in the first parameter of <code>target</code>, which selects the keys of the records it names.
     * @throws SyntaxError if the expression is not valid
     */
    export function indexedDBPattern(target: IndexedDBTarget): RegExp {
        return new RegExp(target.parameters[0].value);
    }

    /**
     * Returns what a URL of the writing form says, or <code>null</code> if <code>target</code> does not name the field of the content.
     * @throws URIError if the key or a field is not well encoded
     */
    export function indexedDBWrite(target: IndexedDBTarget): IndexedDBWrite | null {
        const named = (name: string): string | null => {
            for (let i = 0; i < target.parameters.length; i++) {
                if (target.parameters[i].name === name) {
                    return target.parameters[i].value;
                }
            }
            return null;
        };
        const keyPathField = named("keyPathField");
        const contentField = named("contentField");
        if (contentField == null) {
            return null;
        }
        let key: string | null = null;
        const otherFields: Record<string, string> = {};
        for (let i = 0; i < target.parameters.length; i++) {
            const parameter = target.parameters[i];
            if (parameter.name === keyPathField) {
                key = decodeURIComponent(parameter.value);
            } else if (parameter.name.indexOf("Field", parameter.name.length - "Field".length) === -1) {
                otherFields[parameter.name] = decodeURIComponent(parameter.value);
            }
        }
        return {
            location: {databaseName: target.databaseName, objectStore: target.objectStore, keyPathField},
            contentField,
            dateField: named("dateField"),
            key,
            otherFields
        };
    }
}
