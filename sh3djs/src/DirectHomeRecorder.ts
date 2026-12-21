/*
 * Converted from Sweet Home 3D JS 7.5.2's DirectHomeRecorder.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * DirectHomeRecorder.js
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
 * The configuration of a <code>DirectHomeRecorder</code>. Each URL is a server URL, a <code>localstorage://</code> URL or an
 * <code>indexeddb://</code> URL (see <code>StorageURLs</code>), and may hold a <code>%s</code> place holder for the name it is given; an empty URL is absent.
 */
interface DirectHomeRecorderConfiguration extends HomeRecorderConfiguration {
    /** Where a home is read, with a place holder for its name: when it is missing, the name given to <code>readHome</code> is the URL of the home. */
    readHomeURL?: string;
    /** Where a saved home is written, with a place holder for its name. */
    writeHomeURL?: string;
    /** Where the contents of a saved home are written, with a place holder for the name of each; without it the contents stay where they are. */
    writeResourceURL?: string;
    /** Where a content written to <code>writeResourceURL</code> is read, with a place holder for its name. */
    readResourceURL?: string;
    /** Where the names of the homes are listed: a server URL, <code>localstorage://regExp</code> or <code>indexeddb://database/objectstore?keyPathField=regExp</code>. */
    listHomesURL?: string;
    /** Where a home is deleted (a server is asked with a GET), with a place holder for its name. */
    deleteHomeURL?: string;
    /** The name of the object store of IndexedDB that holds the data of the homes recovered after a failure (<code>Recovery</code> by default). */
    autoRecoveryObjectstore?: string;
}

/** The observer of <code>getAvailableHomes</code>: <code>availableHomes</code> is called with the names, <code>homesError</code> with a status and a message. */
interface AvailableHomesObserver {
    availableHomes(homes: string[]): void;
    homesError?(status: unknown, error: string): void;
}

/** The observer of <code>deleteHome</code>. */
interface HomeDeletionObserver {
    homeDeleted(homeName: string): void;
    homeError?(status: unknown, error: string): void;
}

/** The observer of <code>writeHome</code>: <code>homeSaved</code> is called with the saved home, <code>homeError</code> once if the writing fails. */
interface DirectHomeWriteObserver {
    homeSaved?(home: Home, data: HomeZipData): void;
    homeError?(status: unknown, error: string): void;
}

/** What <code>saveContents</code> tells: the names the saved contents are known by (by the URL of each), or the first error. */
interface ContentsObserver {
    contentsSaved(savedContentNames: Record<string, string>): void;
    contentsError(status: unknown, error: string): void;
}

/** A local content of a home (the content itself, or the entry of a local content that it is) and the local content it is read from. */
interface LocalContentEntry {
    content: URLContent;
    local: LocalURLContent;
}

/**
 * Creates a home recorder able to save homes and its resources directly on server,
 * in local storage or in indexedDB.
 * @param configuration the recorder configuration
 * @author Emmanuel Puybaret
 */
class DirectHomeRecorder extends HomeRecorder {
    declare public configuration: DirectHomeRecorderConfiguration;

    public constructor(configuration?: DirectHomeRecorderConfiguration) {
        super(configuration);
    }

    /**
     * Reads a home with this recorder.
     * @param homeName the home name on the server
     *                 or the URL of the home if <code>readHomeURL</code> service is missing
     * @param observer callbacks used to follow the reading of the home
     */
    public readHome(homeName: string, observer: HomeReadObserver): void {
        const readHomeURL = this.configuration.readHomeURL;
        if (DirectHomeRecorder.isSet(readHomeURL)) {
            const readHomeUrl = DirectHomeRecorder.expand(readHomeURL, homeName);
            homeName = readHomeUrl + (readHomeUrl.indexOf("?") !== -1 ? "&" : "?") + "editionId=" + HomeObject.createId("home");
        }
        super.readHome(homeName, observer);
    }

    /**
     * Writes a home instance using <code>writeHomeURL</code> and <code>writeResourceURL</code> URLs in configuration.
     * @param home saved home
     * @param homeName the home name on the server
     * @param observer The callbacks used to follow the writing operation of the home
     * @return an object whose <code>abort</code> method aborts the writing operation if needed
     */
    public writeHome(home: Home, homeName: string, observer?: DirectHomeWriteObserver): AbortableOperation {
        const writeHomeURL = this.configuration.writeHomeURL;
        // The first error ends the writing
        let failed = false;
        const fail = (status: unknown, error: string): void => {
            if (!failed) {
                failed = true;
                if (observer != null && observer.homeError !== undefined) {
                    observer.homeError(status, error);
                }
            }
        };
        if (!DirectHomeRecorder.isSet(writeHomeURL)) {
            fail(1, "No writeHomeURL in the configuration");
            return DirectHomeRecorder.nothingToAbort();
        }

        const abortableOperations: AbortableOperation[] = [];
        const localEntries: LocalContentEntry[] = [];
        const contentsObserver: ContentsObserver = {
            contentsSaved: (savedContentNames: Record<string, string>): void => {
                // Search contents included in home
                const homeContents: URLContent[] = [];
                this.searchContents(home, [], homeContents, (content: URLContent): boolean =>
                    content instanceof HomeURLContent || content instanceof SimpleURLContent);

                let savedContentIndex = 0;
                for (let i = 0; i < homeContents.length; i++) {
                    const content = homeContents[i];
                    if (content instanceof HomeURLContent) {
                        const entry = content.getJAREntryName();
                        if (entry.indexOf("/") < 0) {
                            savedContentNames[content.getURL()] = (++savedContentIndex).toString();
                        } else {
                            savedContentNames[content.getURL()] = (++savedContentIndex) + entry.substring(entry.indexOf("/"));
                        }
                    } else if (content instanceof SimpleURLContent
                               && content.isJAREntry()
                               && URLContent.fromURL(content.getJAREntryURL()) instanceof LocalURLContent) {
                        savedContentNames[content.getURL()] = (++savedContentIndex).toString();
                    }
                }

                abortableOperations.push(this.writeHomeToZip(home, homeName, homeContents, savedContentNames, "blob", {
                    homeSaved: (savedHome: Home, data: HomeZipData): void => {
                        // The zip is asked as a blob
                        const content = new BlobURLContent(data as Blob);
                        const revokeOperation: AbortableOperation = {
                            abort(): void {
                                // Don't keep blob URL in document
                                URL.revokeObjectURL(content.getURL());
                            }
                        };
                        abortableOperations.push(content.writeBlob(writeHomeURL, homeName, {
                            blobSaved: (): void => {
                                revokeOperation.abort();
                                if (observer != null && observer.homeSaved !== undefined) {
                                    observer.homeSaved(savedHome, data);
                                }
                            },
                            blobError: (status: unknown, error: string): void => {
                                revokeOperation.abort();
                                fail(status, error);
                            }
                        }));
                        abortableOperations.push(revokeOperation);
                    },
                    homeError: fail
                }));
            },
            contentsError: fail
        };

        const writeResourceURL = this.configuration.writeResourceURL;
        const readResourceURL = this.configuration.readResourceURL;
        if (DirectHomeRecorder.isSet(writeResourceURL) && DirectHomeRecorder.isSet(readResourceURL)) {
            // Keep only local contents which have to be saved
            const contents: URLContent[] = [];
            this.searchContents(home, [], contents, (content: URLContent): boolean => DirectHomeRecorder.addLocalEntry(localEntries, content));
            const found = localEntries.filter((entry: LocalContentEntry): boolean => contents.indexOf(entry.content) >= 0);
            abortableOperations.push(this.saveContents(found, writeResourceURL, readResourceURL, contentsObserver));
        } else {
            contentsObserver.contentsSaved(Object.create(null) as Record<string, string>);
        }
        return {
            abort(): void {
                for (let i = 0; i < abortableOperations.length; i++) {
                    abortableOperations[i].abort();
                }
            }
        };
    }

    /**
     * Adds to <code>entries</code> the entry of <code>content</code>, once, if it is a local content or the entry of one, and returns whether it is.
     */
    private static addLocalEntry(entries: LocalContentEntry[], content: URLContent): boolean {
        const local = content.isJAREntry() ? URLContent.fromURL(content.getJAREntryURL()) : content;
        if (local instanceof LocalURLContent) {
            // A content reached twice (the same icon on two pieces of furniture) is saved once, as the base kept each content once
            if (!entries.some((entry: LocalContentEntry): boolean => entry.content === content)) {
                entries.push({content: content, local: local});
            }
            return true;
        }
        return false;
    }

    /**
     * Saves blob contents which are not saved.
     * @param entries array of possibly unsaved contents
     * @param writeResourceURL where the contents are written
     * @param readResourceURL where a written content is read
     * @param contentsObserver called when contents are saved or if writing fails
     * @return an object containing <code>abort</code> method to abort the write operations
     */
    private saveContents(entries: LocalContentEntry[], writeResourceURL: string, readResourceURL: string,
                         contentsObserver: ContentsObserver): AbortableOperation {
        const abortableOperations = new Map<string, AbortableOperation>();
        const savedContentNames = Object.create(null) as Record<string, string>;
        const autoRecoveryObjectstore = "/" + (this.configuration.autoRecoveryObjectstore !== undefined ? this.configuration.autoRecoveryObjectstore : "Recovery");
        const writesLocalStorage = writeResourceURL.indexOf(StorageURLs.LOCAL_STORAGE_PREFIX) >= 0;
        const writesIndexedDB = writeResourceURL.indexOf(StorageURLs.INDEXED_DB_PREFIX) >= 0;
        const writesAutoRecovery = writeResourceURL.indexOf(autoRecoveryObjectstore) >= 0;
        // Whether a copy in IndexedDB is in a place the resources are not written to
        const isStaleInIndexedDB = (savedUrl: string): boolean => StorageURLs.isIndexedDB(savedUrl)
            && (!writesIndexedDB || !writesAutoRecovery && savedUrl.indexOf(autoRecoveryObjectstore) > 0);
        // Whether the copy of a content, made before this save, is in a place the resources are not written to: it has to be written again
        const isStale = (savedContent: URLContent): boolean => {
            const savedUrl = savedContent.getURL();
            return StorageURLs.isLocalStorage(savedUrl) && !writesLocalStorage || isStaleInIndexedDB(savedUrl);
        };
        // The entries not saved yet
        const pending = entries.slice(0);

        const saveEntry = (entry: LocalContentEntry): void => {
            entry.local.setSavedContent(null); // Prefer to store resource on server if in local storage or indexedDB
            entry.local.getBlob({
                blobReady: (blob: Blob): void => {
                    let extension = "dat";
                    if (blob.type === "image/png") {
                        extension = "png";
                    } else if (blob.type === "image/jpeg") {
                        extension = "jpg";
                    }
                    const contentFileName = Uuids.randomUUID() + "." + extension;
                    abortableOperations.set(contentFileName, entry.local.writeBlob(writeResourceURL, contentFileName, {
                        blobSaved: (content: LocalURLContent): void => {
                            let savedContent = content.getSavedContent();
                            if (savedContent == null || isStaleInIndexedDB(savedContent.getURL())) {
                                savedContent = URLContent.fromURL(DirectHomeRecorder.expand(readResourceURL, contentFileName));
                                content.setSavedContent(savedContent);
                            }
                            savedContentNames[entry.content.getURL()] = DirectHomeRecorder.savedNameOf(entry, savedContent);
                            abortableOperations.delete(contentFileName);
                            pending.splice(pending.indexOf(entry), 1);
                            if (pending.length === 0) {
                                contentsObserver.contentsSaved(savedContentNames);
                            }
                        },
                        blobError: contentsObserver.contentsError
                    }));
                },
                blobError: contentsObserver.contentsError
            });
        };

        for (let i = pending.length - 1; i >= 0; i--) {
            const entry = pending[i];
            const local = entry.local;
            if ((!(local instanceof LocalStorageURLContent) || !writesLocalStorage)
                    && (!(local instanceof IndexedDBURLContent) || !writesIndexedDB)
                || local instanceof IndexedDBURLContent
                    && (!writesIndexedDB || !writesAutoRecovery)
                    && local.getURL().indexOf(autoRecoveryObjectstore) > 0) {
                const savedContent = local.getSavedContent();
                if (savedContent == null || isStale(savedContent)) {
                    saveEntry(entry);
                } else {
                    savedContentNames[entry.content.getURL()] = DirectHomeRecorder.savedNameOf(entry, savedContent);
                    pending.splice(i, 1);
                }
            } else {
                pending.splice(i, 1);
            }
        }

        if (pending.length === 0) {
            contentsObserver.contentsSaved(savedContentNames);
        }
        return {
            abort(): void {
                abortableOperations.forEach((operation: AbortableOperation): void => operation.abort());
            }
        };
    }

    /**
     * Returns the name a saved content is known by: the URL of its copy on server, or the entry of that copy if <code>entry</code> is a JAR entry.
     */
    private static savedNameOf(entry: LocalContentEntry, savedContent: URLContent): string {
        return entry.content.isJAREntry()
            ? "jar:" + savedContent.getURL() + "!/" + entry.content.getJAREntryName()
            : savedContent.getURL();
    }

    /**
     * Returns <code>url</code> where <code>%s</code> is replaced by <code>name</code> encoded; any other <code>%</code> sequence is kept as it is.
     */
    private static expand(url: string, name: string): string {
        return CoreTools.format(url.replace(/(%[^s])/g, "%$1"), encodeURIComponent(name));
    }

    /**
     * Returns an operation that has nothing to abort: the request is already answered.
     */
    private static nothingToAbort(): AbortableOperation {
        return {
            abort(): void {
                // The request is answered at once
            }
        };
    }

    /**
     * Returns what <code>read</code> returns, or <code>null</code> after telling <code>failed</code> what it threw (a URL that cannot be read).
     */
    private static attempt<T>(read: () => T, failed: (status: unknown, error: string) => void): T | null {
        try {
            return read();
        } catch (ex) {
            failed(ex, HomeZipWriter.messageOf(ex));
            return null;
        }
    }

    /**
     * Returns the part of <code>names</code> that matches <code>regExp</code>: the first group it captures, else the whole name.
     */
    private static matchingNames(names: string[], regExp: RegExp): string[] {
        const homes: string[] = [];
        for (let i = 0; i < names.length; i++) {
            const tags = regExp.exec(names[i]);
            if (tags != null) {
                homes.push(tags.length > 1 ? tags[1] : tags[0]);
            }
        }
        return homes;
    }

    /**
     * Returns the names of the homes a server lists, a JSON array of texts.
     * @throws Error if the answer is not an array of texts
     */
    private static homeNamesOf(answer: unknown): string[] {
        if (!Array.isArray(answer) || answer.some((name: unknown): boolean => typeof name !== "string")) {
            throw new Error("not an array of names");
        }
        return answer as string[];
    }

    /**
     * Requests the available homes on server.
     * @param observer called with the names of the homes, or with an error
     * @return an object whose <code>abort</code> method aborts the request, or <code>null</code> if no request was performed
     */
    public getAvailableHomes(observer: AvailableHomesObserver): AbortableOperation | null {
        const url = this.configuration.listHomesURL;
        if (!DirectHomeRecorder.isSet(url)) {
            return null;
        }
        const failed = (status: unknown, error: string): void => {
            if (observer.homesError !== undefined) {
                observer.homesError(status, error);
            }
        };
        if (StorageURLs.isLocalStorage(url)) {
            // Parse URL of the form localstorage://regExpWithCapturingGroup
            const regExp = DirectHomeRecorder.attempt((): RegExp => StorageURLs.localStoragePattern(url), failed);
            if (regExp != null) {
                observer.availableHomes(DirectHomeRecorder.matchingNames(Object.getOwnPropertyNames(localStorage), regExp));
            }
            return DirectHomeRecorder.nothingToAbort();
        } else if (StorageURLs.isIndexedDB(url)) {
            // Parse URL of the form indexeddb://database/objectstore?keyPathField=regExpWithCapturingGroup
            const target = StorageURLs.indexedDBTarget(url);
            if (target == null) {
                failed(1, url + " not an indexedDB url");
            } else {
                const regExp = DirectHomeRecorder.attempt((): RegExp => StorageURLs.indexedDBPattern(target), failed);
                if (regExp != null) {
                    IndexedDBStore.keys(StorageURLs.indexedDBLocation(target), {
                        keysReady: (keys: string[]): void => observer.availableHomes(DirectHomeRecorder.matchingNames(keys, regExp)),
                        error: failed
                    });
                }
            }
            return DirectHomeRecorder.nothingToAbort();
        } else {
            const request = new XMLHttpRequest();
            const querySeparator = url.indexOf("?") !== -1 ? "&" : "?";
            request.open("GET", url + querySeparator + "requestId=" + Uuids.randomUUID(), true);
            request.addEventListener("load", (): void => {
                if (request.status === 200) {
                    const homes = DirectHomeRecorder.attempt((): string[] => DirectHomeRecorder.homeNamesOf(JSON.parse(request.responseText)), failed);
                    if (homes != null) {
                        observer.availableHomes(homes);
                    }
                } else {
                    failed(request.status, request.responseText);
                }
            });
            const errorListener = (): void => failed(0, "Can't get " + url);
            request.addEventListener("error", errorListener);
            request.addEventListener("timeout", errorListener);
            request.send();
            return request;
        }
    }

    /**
     * Deletes on server a home from its name.
     * @param homeName the name of the home
     * @param observer called when the home is deleted, or with an error
     * @return an object whose <code>abort</code> method aborts the deletion, or <code>null</code> if no deletion was performed
     */
    public deleteHome(homeName: string, observer: HomeDeletionObserver): AbortableOperation | null {
        const deleteHomeURL = this.configuration.deleteHomeURL;
        if (!DirectHomeRecorder.isSet(deleteHomeURL)) {
            return null;
        }
        let url = DirectHomeRecorder.expand(deleteHomeURL, homeName);
        const failed = (status: unknown, error: string): void => {
            if (observer.homeError !== undefined) {
                observer.homeError(status, error);
            }
        };
        if (StorageURLs.isLocalStorage(url)) {
            // Parse URL of the form localstorage://key
            const storageKey = DirectHomeRecorder.attempt((): string => StorageURLs.localStorageKey(url), failed);
            if (storageKey != null) {
                localStorage.removeItem(storageKey);
                observer.homeDeleted(homeName);
            }
            return DirectHomeRecorder.nothingToAbort();
        } else if (StorageURLs.isIndexedDB(url)) {
            // Parse URL of the form indexeddb://database/objectstore?keyPathField=key
            const target = StorageURLs.indexedDBTarget(url);
            if (target == null) {
                failed(1, url + " not an indexedDB url");
            } else {
                const key = DirectHomeRecorder.attempt((): string => StorageURLs.indexedDBKey(target), failed);
                if (key != null) {
                    IndexedDBStore.remove(StorageURLs.indexedDBLocation(target), key, {
                        done: (): void => observer.homeDeleted(homeName),
                        error: failed
                    });
                }
            }
            return DirectHomeRecorder.nothingToAbort();
        } else {
            if (url.indexOf("?") > 0) {
                url += "&requestId=" + Uuids.randomUUID();
            }
            const request = new XMLHttpRequest();
            request.open("GET", url, true);
            // The dev router (bin/lib/dev-router.php) answers a delete only with this header: a GET an image or a texture makes carries none
            request.setRequestHeader("X-Delete-Home", "1");
            request.addEventListener("load", (): void => {
                if (request.status === 200) {
                    observer.homeDeleted(homeName);
                } else {
                    failed(request.status, request.responseText);
                }
            });
            const errorListener = (): void => failed(0, "Can't get " + url);
            request.addEventListener("error", errorListener);
            request.addEventListener("timeout", errorListener);
            request.send();
            return request;
        }
    }
}
