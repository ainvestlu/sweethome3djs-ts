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

    public static readonly INDEXED_DB_PREFIX: string = StorageURLs.INDEXED_DB_PREFIX;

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
                },
                urlError: (status: unknown, error: string): void => {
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
                if (StorageURLs.isIndexedDB(url)) {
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
        const target = StorageURLs.indexedDBTarget(url);
        if (target == null || target.contentField == null) {
            if (observer.urlError !== undefined) {
                observer.urlError(1, url + " not an indexedDB url");
            }
            return;
        }
        const contentField = target.contentField;
        const location = StorageURLs.indexedDBLocation(target);
        const key = StorageURLs.indexedDBKey(target);
        IndexedDBStore.get(location, key, {
            found: (result: Record<string, unknown>): void => {
                const stored = result[contentField];
                if (!(stored instanceof Blob)) {
                    if (observer.blobError !== undefined) {
                        observer.blobError(undefined, "Record with key " + key + " has no blob in " + contentField);
                    }
                    return;
                }
                const blob = stored as StoredBlob;
                this.blob = blob;
                // Store other properties in blob properties
                for (const name in result) {
                    if (name !== location.keyPathField
                            && name !== contentField
                            && blob[name] === undefined) {
                        blob[name] = result[name];
                    }
                }
                this.blobUrl = URL.createObjectURL(blob);
                if (observer.blobReady !== undefined) {
                    observer.blobReady(blob);
                }
            },
            missing: (): void => {
                if (observer.blobError !== undefined) {
                    observer.blobError(-1, "Blob with key " + key + " not found");
                }
            },
            error: (status: unknown, error: string): void => {
                if (observer.blobError !== undefined) {
                    observer.blobError(status, error);
                }
            }
        });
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
