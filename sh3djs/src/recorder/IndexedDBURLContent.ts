/*
 * Converted from Sweet Home 3D JS 7.5.2's URLContent.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * URLContent.js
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
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA02111-1307USA
 */

/**
 * Content read from IndexedDB stored in a blob.
 * @author Emmanuel Puybaret
 */
class IndexedDBURLContent extends LocalURLContent {
    public static readonly __class: string = "com.eteks.sweethome3d.tools.IndexedDBURLContent";
    public static readonly __interfaces: string[] = [
        "com.eteks.sweethome3d.model.Content"
    ];

    public static readonly INDEXED_DB_PREFIX: string = "indexeddb://";

    private blob: Blob | null = null;
    private blobUrl: string | null = null;

    /**
     * @param url an URL of the form <code>indexeddb://database/objectstore/field?keyPathField=key</code>
     *            where <code>database</code> is the database name, <code>objectstore</code> the object store where
     *            the blob is stored in the given <code>field</code> and <code>key</code> the key value
     *            of <code>keyPathField</code> used to select the blob. If the database doesn't exist, it will be
     *            created with a keyPath equal to <code>keyPathField</code>.
     */
    public constructor(url: string) {
        super(url);
    }

    /**
     * Retrieves asynchronously an URL of this content usable for JavaScript functions with URL paramater.
     * @param observer observer which <code>urlReady</code> function will be called asynchronously once URL is available.
     */
    public getStreamURL(observer: StreamURLObserver): void {
        if (this.blobUrl == null) {
            this.getBlob({
                blobReady: (): void => {
                    // The blob of this content is read, so its URL is made
                    const blobUrl = this.blobUrl;
                    if (blobUrl == null) {
                        throw new TypeError("The blob is read but has no URL");
                    }
                    observer.urlReady(blobUrl);
                },
                blobError: (status: unknown, error: string): void => {
                    if (observer.urlError !== undefined) {
                        observer.urlError(status, error);
                    }
                }
            });
        } else {
            observer.urlReady(this.blobUrl);
        }
    }

    /**
     * Returns the blob stored by this content, reading it asynchronously.
     * @param observer optional observer which blobReady function will be called asynchronously if blob is not available yet.
     * @return blob content or <code>null</code> if blob wasn't read yet
     */
    public getBlob(observer?: BlobObserver): Blob | null {
        if (observer !== undefined) {
            if (this.blob != null) {
                observer.blobReady(this.blob);
            } else {
                const url = this.getURL();
                if (url.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) >= 0) {
                    this.readBlob(url, observer);
                } else if (observer.urlError !== undefined) {
                    observer.urlError(1, url + " not an indexedDB url");
                }
            }
        }
        return this.blob;
    }

    /**
     * Reads the blob of an URL of the form <code>indexeddb://database/objectstore/field?keyPathField=key</code>.
     */
    private readBlob(url: string, observer: BlobObserver): void {
        const databaseNameIndex = url.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) + IndexedDBURLContent.INDEXED_DB_PREFIX.length;
        const firstPathSlashIndex = url.indexOf("/", databaseNameIndex);
        const secondPathSlashIndex = url.indexOf("/", firstPathSlashIndex + 1);
        const questionMarkIndex = url.indexOf("?", secondPathSlashIndex + 1);
        const equalIndex = url.indexOf("=", questionMarkIndex + 1);
        const ampersandIndex = url.indexOf("&", equalIndex + 1);
        const databaseName = url.substring(databaseNameIndex, firstPathSlashIndex);
        const objectStore = url.substring(firstPathSlashIndex + 1, secondPathSlashIndex);
        const contentField = url.substring(secondPathSlashIndex + 1, questionMarkIndex);
        const keyPathField = url.substring(questionMarkIndex + 1, equalIndex);
        const key = decodeURIComponent(url.substring(equalIndex + 1, ampersandIndex > 0 ? ampersandIndex : url.length));

        const databaseUpgradeNeeded = (request: IDBOpenDBRequest): void => {
            // The object store is missing: a new database has none, and a database is upgraded only to add this one
            request.result.createObjectStore(objectStore, {keyPath: keyPathField});
        };
        const databaseError = (): void => {
            if (observer.blobError !== undefined) {
                // An IDBRequest has no errorCode: the status was always undefined
                observer.blobError(undefined, "Can't connect to database " + databaseName);
            }
        };
        const databaseSuccess = (request: IDBOpenDBRequest): void => {
            const database = request.result;
            try {
                if (!database.objectStoreNames.contains(objectStore)) {
                    // Reopen the database to create missing object store
                    database.close();
                    listen(indexedDB.open(databaseName, database.version + 1));
                } else {
                    const transaction = database.transaction(objectStore, "readonly");
                    const store = transaction.objectStore(objectStore);
                    const query = store.get(key);
                    query.addEventListener("error", (): void => {
                        if (observer.blobError !== undefined) {
                            observer.blobError(undefined, "Can't query in " + objectStore);
                        }
                    });
                    query.addEventListener("success", (): void => {
                        const result: Record<string, unknown> | undefined = query.result;
                        if (result !== undefined) {
                            const blob = result[contentField] as StoredBlob;
                            this.blob = blob;
                            // Store other properties in blob properties
                            for (const name in result) {
                                if (name !== keyPathField
                                        && name !== contentField
                                        && blob[name] === undefined) {
                                    blob[name] = result[name];
                                }
                            }
                            this.blobUrl = URL.createObjectURL(blob);
                            if (observer.blobReady !== undefined) {
                                observer.blobReady(blob);
                            }
                        } else if (observer.blobError !== undefined) {
                            observer.blobError(-1, "Blob with key " + key + " not found");
                        }
                    });
                    transaction.addEventListener("complete", (): void => {
                        database.close();
                    });
                }
            } catch (ex) {
                if (observer.blobError !== undefined) {
                    observer.blobError(ex, LocalURLContent.errorMessage(ex));
                }
            }
        };
        const listen = (request: IDBOpenDBRequest): void => {
            request.addEventListener("upgradeneeded", (): void => databaseUpgradeNeeded(request));
            request.addEventListener("error", databaseError);
            request.addEventListener("success", (): void => databaseSuccess(request));
        };

        if (indexedDB != null) {
            listen(indexedDB.open(databaseName));
        } else if (observer.blobError !== undefined) {
            observer.blobError(new Error("indexedDB"), "indexedDB unavailable");
        }
    }

    /**
     * Returns <code>true</code> if this content URL is available.
     */
    public isStreamURLReady(): boolean {
        return this.blobUrl != null;
    }
}

/**
 * A blob read from IndexedDB, which also holds the other properties of its record.
 */
interface StoredBlob extends Blob {
    [property: string]: unknown;
}
