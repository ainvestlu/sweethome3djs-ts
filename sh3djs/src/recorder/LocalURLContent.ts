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
 * The observer of <code>getBlob</code> of the local contents: <code>blobReady</code> is called, possibly asynchronously, once the blob is
 * available, <code>blobError</code> if reading it fails (a status or an error, and a message). A content that cannot tell its URL
 * is not its kind reports it with <code>urlError</code>.
 */
interface BlobObserver {
    blobReady(blob: Blob): void;
    blobError?(status: unknown, error: string): void;
    urlError?(status: unknown, error: string): void;
}

/**
 * The observer of <code>writeBlob</code>: <code>blobSaved</code> is called when the content is saved, <code>blobError</code> if writing fails.
 */
interface WriteBlobObserver {
    blobSaved(content: LocalURLContent, blobName: string): void;
    blobError?(status: unknown, error: string): void;
}

/**
 * An operation of <code>writeBlob</code> that can be aborted: a transaction or a request.
 */
interface AbortableOperation {
    abort(): void;
}

/**
 * Content read from local data.
 * Abstract base class for blobs, files, local storage and indexedDB content.
 * @author Emmanuel Puybaret
 */
abstract class LocalURLContent extends URLContent {
    private savedContent: URLContent | null = null;

    /**
     * Returns the content saved on server.
     * @return content on server or <code>null</code> if not saved on server yet
     */
    public getSavedContent(): URLContent | null {
        return this.savedContent;
    }

    /**
     * Sets the content saved on server.
     * @param savedContent content on server
     */
    public setSavedContent(savedContent: URLContent | null): void {
        this.savedContent = savedContent;
    }

    /**
     * Returns the blob stored by this content, possibly asynchronously if <code>observer</code> parameter is given.
     * @param observer optional observer which blobReady function will be called asynchronously once blob is available.
     * @return blob content
     */
    public abstract getBlob(observer?: BlobObserver): Blob | null;

    /**
     * Writes the blob bound to this content with the request matching <code>writeBlobUrl</code>.
     * @param writeBlobUrl the URL used to save the blob
     *            (containing possibly %s which will be replaced by <code>blobName</code>)
     * @param blobName the name or path used to save the blob,
     *            or an array of values used to format <code>writeBlobUrl</code> including blob name
     * @param observer called when content is saved or if writing fails
     * @param requestHeaders optional headers of the request a server write sends (the CSRF header of a backend)
     * @return an object containing <code>abort</code> method to abort the write operation
     */
    public writeBlob(writeBlobUrl: string, blobName: string | string[], observer: WriteBlobObserver, requestHeaders?: Record<string, string>): AbortableOperation {
        const abortableOperations: AbortableOperation[] = [];
        this.getBlob({
            blobReady: (blob: Blob): void => {
                // The URL template, then the encoded names that fill its place holders
                const formatArguments: [string, ...string[]] = [writeBlobUrl.replace(/(%[^s^\d])/g, "%$1")];
                let savedName: string;
                if (Array.isArray(blobName)) {
                    for (let i = 0; i < blobName.length; i++) {
                        formatArguments.push(encodeURIComponent(blobName[i]));
                    }
                    savedName = blobName[0];
                } else {
                    formatArguments.push(encodeURIComponent(blobName));
                    savedName = blobName;
                }
                const url = CoreTools.format.apply(null, formatArguments);
                if (StorageURLs.isLocalStorage(url)) {
                    this.writeToLocalStorage(url, blob, savedName, observer);
                } else if (StorageURLs.isIndexedDB(url)) {
                    this.writeToIndexedDB(url, blob, savedName, observer, abortableOperations);
                } else {
                    this.writeToServer(url, blob, savedName, observer, abortableOperations, requestHeaders === undefined ? {} : requestHeaders);
                }
            },
            blobError: (status: unknown, error: string): void => {
                if (observer.blobError !== undefined) {
                    observer.blobError(status, error);
                }
            }
        });

        return {
            abort(): void {
                for (let i = 0; i < abortableOperations.length; i++) {
                    abortableOperations[i].abort();
                }
            }
        };
    }

    /**
     * Writes <code>blob</code> in local storage as a Base 64 data URL, under the key of a URL of the form <code>localstorage://key</code>.
     */
    private writeToLocalStorage(url: string, blob: Blob, blobName: string, observer: WriteBlobObserver): void {
        const storageKey = StorageURLs.localStorageKey(url);
        LocalURLContent.convertBlobToBase64(blob, (data: string): void => {
            try {
                localStorage.setItem(storageKey, data);
                observer.blobSaved(this, blobName);
            } catch (ex) {
                if (observer.blobError !== undefined) {
                    observer.blobError(ex, LocalURLContent.errorMessage(ex));
                }
            }
        });
    }

    /**
     * Writes <code>blob</code> in IndexedDB, with a URL of the form
     * <code>indexeddb://database/objectstore?keyPathField=name&amp;contentField=content&amp;dateField=date&amp;name=key</code>.
     */
    private writeToIndexedDB(url: string, blob: Blob, blobName: string, observer: WriteBlobObserver, abortableOperations: AbortableOperation[]): void {
        const target = StorageURLs.indexedDBTarget(url);
        const write = target == null ? null : StorageURLs.indexedDBWrite(target);
        if (write == null) {
            if (observer.blobError !== undefined) {
                observer.blobError(1, url + (target == null ? " not an indexedDB url" : " has no contentField"));
            }
            return;
        }
        abortableOperations.push(IndexedDBStore.put(write.location, (): Record<string, unknown> => {
            const storedResource: Record<string, unknown> = {};
            if (write.location.keyPathField != null) {
                storedResource[write.location.keyPathField] = write.key;
            }
            storedResource[write.contentField] = blob;
            if (write.dateField != null) {
                storedResource[write.dateField] = Date.now();
            }
            for (const field in write.otherFields) {
                storedResource[field] = write.otherFields[field];
            }
            return storedResource;
        }, {
            done: (): void => observer.blobSaved(this, blobName),
            error: (status: unknown, error: string): void => {
                if (observer.blobError !== undefined) {
                    observer.blobError(status, error);
                }
            }
        }));
    }

    /**
     * Posts <code>blob</code> to <code>url</code>.
     */
    private writeToServer(url: string, blob: Blob, blobName: string, observer: WriteBlobObserver, abortableOperations: AbortableOperation[],
                          requestHeaders: Record<string, string>): void {
        const request = new XMLHttpRequest();
        request.open("POST", url, true);
        for (const name of Object.keys(requestHeaders)) {
            request.setRequestHeader(name, requestHeaders[name]);
        }
        // The load event comes once the request is done
        request.addEventListener("load", (): void => {
            if (request.status === 200) {
                observer.blobSaved(this, blobName);
            } else if (observer.blobError !== undefined) {
                observer.blobError(request.status, request.responseText);
            }
        });
        const errorListener = (): void => {
            if (observer.blobError !== undefined) {
                observer.blobError(0, "Can't post " + url);
            }
        };
        request.addEventListener("error", errorListener);
        request.addEventListener("timeout", errorListener);
        request.send(blob);
        abortableOperations.push(request);
    }

    /**
     * Converts <code>blob</code> to a Base 64 data URL, given to <code>observer</code> once read.
     */
    private static convertBlobToBase64(blob: Blob, observer: (data: string) => void): void {
        const reader = new FileReader();
        // Use onload rather that addEventListener for Cordova support
        reader.onload = (): void => {
            observer(String(reader.result));
        };
        reader.readAsDataURL(blob);
    }

    /**
     * The message of a thrown value: the one of an error, else the value as a text.
     */
    protected static errorMessage(thrown: unknown): string {
        return thrown instanceof Error ? thrown.message : String(thrown);
    }
}
