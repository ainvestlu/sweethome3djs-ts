/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeRecorder.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeRecorder.js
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

/** The configuration of a home recorder. */
interface HomeRecorderConfiguration {
    /** Where a content is written in the cache of contents: a <code>localstorage://</code>, <code>indexeddb://</code> or server URL with a place holder for its name and digest. */
    writeCacheResourceURL?: string;
    /** Where a cached content is read: the URL, with a place holder for its name. */
    readCacheResourceURL?: string;
    /** Where the contents of the cache are listed: a <code>localstorage://regExp</code>, <code>indexeddb://database/objectstore?keyPathField=regExp</code> or server URL. */
    listCacheResourcesURL?: string;
    /** The compression level of the entries of a saved home, 0 to 9 (1 by default). */
    compressionLevel?: number;
    /** <code>false</code> to leave out of a saved home the contents that are not local (<code>true</code> by default). */
    includeAllContent?: boolean;
    /** The data a saved home is given as: blob (the default), base64, array, uint8array or arraybuffer. */
    writeDataType?: string;
    /** <code>true</code> to write the zip of a saved home in a worker. */
    writeHomeWithWorker?: boolean;
}

/** The observer of the reading of a home; only <code>homeLoaded</code> is mandatory. */
interface HomeReadObserver {
    homeLoaded(home: Home): void;
    homeError?(error: unknown): void;
    progression?(part: string, info: string, percentage: number): void;
}

/** The observer of the writing of a home. <code>homeSaved</code> receives the data containing the saved home with the resources it needs. */
interface HomeWriteObserver {
    homeSaved(home: Home, data: HomeZipData): void;
    homeError?(status: unknown, error: string): void;
}

/**
 * Creates a home recorder able to read homes from URLs.
 * @param configuration the recorder configuration
 * @author Emmanuel Puybaret
 */
class HomeRecorder {
    public static readonly READING_HOME: string = "Reading home";
    public static readonly PARSING_HOME: string = "Parsing home";

    // Whether the cache of contents was listed, which a page does once: the holder, as a static field holding a changing value is not allowed
    private static readonly cache: {listed: boolean} = {listed: false};

    public configuration: HomeRecorderConfiguration;

    // Unset until the first save with a worker
    private writeHomeWorker: Worker | undefined;
    // The saves of this recorder that wait for the worker's reply, and the number of the last request it was sent (item 97: the replies of saves in flight are told apart by it)
    private writesInFlight: number = 0;
    private lastWriteRequestId: number = 0;

    public constructor(configuration?: HomeRecorderConfiguration) {
        this.configuration = configuration !== undefined ? configuration : {};
    }

    /**
     * Returns <code>true</code> if a URL of the configuration is given: an empty one is absent.
     */
    protected static isSet(url: string | undefined): url is string {
        return url !== undefined && url !== "";
    }

    /**
     * Reads a home instance from its <code>url</code>.
     * @param url URL of the read home, or <code>jar:url!/entryName</code> to read the home from another entry than <code>Home.xml</code>
     * @param observer The callbacks used to follow the reading of the home (only <code>homeLoaded</code> is mandatory)
     */
    public readHome(url: string, observer: HomeReadObserver): void {
        if (observer.progression !== undefined) {
            observer.progression(HomeRecorder.READING_HOME, url, 0);
        }
        // XML entry where home data is stored is Home.xml, except if url starts with jar: to specify another entry name
        let homeEntryName = "Home.xml";
        if (url.indexOf("jar:") === 0) {
            const entrySeparatorIndex = url.indexOf("!/");
            homeEntryName = url.substring(entrySeparatorIndex + 2);
            url = url.substring(4, entrySeparatorIndex);
        }
        const zipUrl = url;
        const zipError = (error: unknown): void => {
            if (observer.homeError !== undefined) {
                observer.homeError(error);
            }
        };

        ZIPTools.getZIP(zipUrl, {
            zipReady: (zip: ZipArchive): void => {
                try {
                    const homeXmlEntry = zip.entry(homeEntryName);
                    if (homeXmlEntry != null) {
                        // An observer which will replace home contents by permanent content or content in cache if it exists
                        this.parseHomeXMLEntry(homeXmlEntry, zipUrl, {
                            homeLoaded: (home: Home): void => {
                                this.replaceHomeContents(home, zipUrl, observer);
                            },
                            homeError: zipError,
                            progression: (part: string, info: string, percentage: number): void => {
                                if (observer.progression !== undefined) {
                                    observer.progression(part, info, percentage);
                                }
                            }
                        });
                    } else {
                        zipError(new Error("No " + homeEntryName + " entry in " + zipUrl));
                    }
                } catch (ex) {
                    zipError(ex);
                }
            },
            zipError: zipError,
            progression: (part: string, info: string, percentage: number): void => {
                if (observer.progression !== undefined) {
                    observer.progression(HomeRecorder.READING_HOME, zipUrl, percentage);
                }
            }
        });
    }

    /**
     * Parses the content of the given entry to create the home object it contains.
     */
    private parseHomeXMLEntry(homeXmlEntry: ZipEntry, zipUrl: string, observer: HomeReadObserver): void {
        const xmlContent = homeXmlEntry.text();
        if (observer.progression !== undefined) {
            observer.progression(HomeRecorder.READING_HOME, homeXmlEntry.name, 1);
            observer.progression(HomeRecorder.PARSING_HOME, homeXmlEntry.name, 0);
        }

        const handler = this.getHomeXMLHandler();
        // The handler needs the zip URL for creating the right content URL (see HomeXMLHandler#parseContent)
        handler.homeUrl = zipUrl;
        try {
            XmlReader.parse(xmlContent, handler);
            const home = handler.getHome();
            if (home == null) {
                throw new Error("No home in " + homeXmlEntry.name + " of " + zipUrl);
            }
            observer.homeLoaded(home);
        } catch (ex) {
            if (observer.homeError !== undefined) {
                observer.homeError(ex);
            }
        }

        if (observer.progression !== undefined) {
            observer.progression(HomeRecorder.PARSING_HOME, homeXmlEntry.name, 1);
        }
    }

    /**
     * Returns a SAX XML handler able to interpret the information contained in the
     * <code>Home.xml</code> entry.
     */
    protected getHomeXMLHandler(): HomeXMLHandler {
        return new HomeXMLHandler();
    }

    /**
     * Replaces home contents by permanent content or content in cache if it exists,
     * then call <code>homeLoaded</code> method of the given <code>observer</code>.
     */
    private replaceHomeContents(home: Home, homeUrl: string, observer: HomeReadObserver): void {
        const listCacheResourcesURL = this.configuration.listCacheResourcesURL;
        if (!HomeRecorder.cache.listed
                && HomeRecorder.isSet(listCacheResourcesURL)
                && HomeRecorder.isSet(this.configuration.readCacheResourceURL)) {
            const opened = (complete: boolean): void => {
                if (complete) {
                    HomeRecorder.cache.listed = true;
                }
                this.replaceOrExtractHomeContents(home, homeUrl, observer);
            };
            if (StorageURLs.isLocalStorage(listCacheResourcesURL)) {
                this.listLocalStorageCache(listCacheResourcesURL, opened, (error: Error): void => {
                    if (observer.homeError !== undefined) {
                        observer.homeError(error);
                    }
                });
            } else if (StorageURLs.isIndexedDB(listCacheResourcesURL)) {
                this.listIndexedDBCache(listCacheResourcesURL, opened);
            } else {
                this.listServerCache(listCacheResourcesURL, opened);
            }
        } else {
            this.replaceOrExtractHomeContents(home, homeUrl, observer);
        }
    }

    /**
     * Returns the content of the cache named <code>name</code>.
     */
    private cacheContentOf(name: string): URLContent {
        // The place holders of the URL that are not %s are escaped
        const readCacheResourceURL = String(this.configuration.readCacheResourceURL);
        return URLContent.fromURL(CoreTools.format(readCacheResourceURL.replace(/(%[^s])/g, "%$1"), encodeURIComponent(name)));
    }

    /**
     * Tells the content digest manager the digest of the contents stored in local storage under keys that match the URL
     * <code>localstorage:regExpWithCapturingGroup</code>, then calls <code>listed</code> with <code>true</code> if all the digests are known.
     * A key that is gone when it is read (removed by another tab) stops the listing: <code>failed</code> is told, once, and <code>listed</code> never.
     */
    private listLocalStorageCache(url: string, listed: (complete: boolean) => void, failed: (error: Error) => void): void {
        const regExp = StorageURLs.localStoragePattern(url);
        // The keys that match, with the name of the resource: the group the expression captures, else the whole key
        const resourceKeys: {key: string; name: string}[] = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            const tags = key == null ? null : regExp.exec(key);
            if (key != null && tags != null) {
                resourceKeys.push({key: key, name: tags.length > 1 ? tags[1] : tags[0]});
            }
        }
        if (resourceKeys.length === 0) {
            listed(true);
            return;
        }
        const contentDigestManager = ContentDigestManager.getInstance();
        let remaining = resourceKeys.length;
        let complete = true;
        let stopped = false;
        const digested = (ok: boolean): void => {
            complete = complete && ok;
            remaining--;
            if (remaining === 0 && !stopped) {
                listed(complete);
            }
        };
        // Get resource digest and store it in content digest manager
        for (let i = resourceKeys.length - 1; i >= 0; i--) {
            const data = localStorage.getItem(resourceKeys[i].key);
            if (data == null) {
                stopped = true;
                failed(new Error("The item " + resourceKeys[i].key + " of the local storage is gone"));
                return;
            }
            const contentType = data.substring("data:".length, data.indexOf(";"));
            const chars = atob(data.substring(data.indexOf(",") + 1));
            const numbers: number[] = [];
            for (let j = 0; j < chars.length; j++) {
                numbers.push(chars.charCodeAt(j));
            }
            const blobContentUrl = new BlobURLContent(new Blob([new Uint8Array(numbers)], {type: contentType}));
            contentDigestManager.getContentDigest(blobContentUrl, {
                digestReady: (content: URLContent, digest: string): void => {
                    URL.revokeObjectURL(blobContentUrl.getURL());
                    contentDigestManager.setContentDigest(this.cacheContentOf(resourceKeys[i].name), digest);
                    digested(true);
                },
                digestError: (status: unknown, error: string): void => {
                    URL.revokeObjectURL(blobContentUrl.getURL());
                    console.warn("Can't retrieve cache content digest: " + error);
                    digested(false);
                }
            });
        }
    }

    /**
     * Tells the content digest manager the digest of the records of an object store whose keys match the URL
     * <code>indexeddb://database/objectstore?keyPathField=regExpWithCapturingGroup</code>, then calls <code>listed</code>
     * with <code>true</code> if the store was read.
     */
    private listIndexedDBCache(url: string, listed: (complete: boolean) => void): void {
        const target = StorageURLs.indexedDBTarget(url);
        if (target == null) {
            console.warn("Not an indexedDB url " + url);
            listed(false);
            return;
        }
        const regExp = StorageURLs.indexedDBPattern(target);
        const contentDigestManager = ContentDigestManager.getInstance();
        IndexedDBStore.entries(StorageURLs.indexedDBLocation(target), {
            entry: (key: string, record: Record<string, unknown>): void => {
                const tags = regExp.exec(key);
                if (tags != null && typeof record.digest === "string") {
                    contentDigestManager.setContentDigest(this.cacheContentOf(tags.length > 1 ? tags[1] : tags[0]), record.digest);
                }
            },
            end: (): void => listed(true),
            error: (status: unknown, message: string): void => {
                console.warn(message);
                listed(false);
            }
        });
    }

    /**
     * Tells the content digest manager the digest of the contents a server lists, in a JSON array of objects with a <code>name</code>
     * and a <code>digest</code> property, then calls <code>listed</code> with <code>false</code>: a server may list other contents at the next time.
     */
    private listServerCache(url: string, listed: (complete: boolean) => void): void {
        const request = new XMLHttpRequest();
        const querySeparator = url.indexOf("?") !== -1 ? "&" : "?";
        request.open("GET", url + querySeparator + "requestId=" + Uuids.randomUUID(), true);
        request.addEventListener("load", (): void => {
            if (request.readyState === XMLHttpRequest.DONE
                    && request.status === 200) {
                try {
                    this.setListedDigests(url, JSON.parse(request.responseText));
                } catch (ex) {
                    console.warn("Can't read the list of cache contents of " + url + ": " + HomeZipWriter.messageOf(ex));
                }
            } else {
                console.warn("Error while requesting " + url);
            }
            listed(false);
        });
        const errorListener = (): void => {
            console.warn("Error while requesting " + url);
            listed(false);
        };
        request.addEventListener("error", errorListener);
        request.addEventListener("timeout", errorListener);
        request.send();
    }

    /**
     * Tells the content digest manager the digests of a list of contents a server answered, an array of objects with a name and a digest:
     * an element that is none is told in the log and the others are still recorded.
     */
    private setListedDigests(url: string, availableResources: unknown): void {
        if (!Array.isArray(availableResources)) {
            throw new Error("not an array");
        }
        const contentDigestManager = ContentDigestManager.getInstance();
        for (let i = 0; i < availableResources.length; i++) {
            const resource: unknown = availableResources[i];
            const name = typeof resource === "object" && resource != null ? (resource as Record<string, unknown>).name : undefined;
            const digest = typeof resource === "object" && resource != null ? (resource as Record<string, unknown>).digest : undefined;
            if (typeof name !== "string" || typeof digest !== "string") {
                console.warn("Can't read the list of cache contents of " + url + ": no name and digest in " + JSON.stringify(resource));
                continue;
            }
            contentDigestManager.setContentDigest(this.cacheContentOf(name), digest);
        }
    }

    /**
     * Replaces home contents by permanent content or content in cache if it exists,
     * then call <code>homeLoaded</code> method of the given <code>observer</code>.
     */
    private replaceOrExtractHomeContents(home: Home, homeUrl: string, observer: HomeReadObserver): void {
        const homeContents: URLContent[] = [];
        this.searchContents(home, [], homeContents, (content: URLContent): boolean => content instanceof HomeURLContent);
        // Compute digest for home contents
        if (homeContents.length === 0) {
            observer.homeLoaded(home);
            return;
        }
        const contentDigestManager = ContentDigestManager.getInstance();
        let remaining = homeContents.length;
        for (let i = homeContents.length - 1; i >= 0; i--) {
            contentDigestManager.getContentDigest(homeContents[i], {
                digestReady: (): void => {
                    remaining--;
                    if (remaining === 0) {
                        this.replaceContentsAndExtractOthers(home, homeUrl, homeContents, observer);
                    }
                },
                digestError: (status: unknown, error: string): void => {
                    console.warn("Can't retrieve home content digest: " + error);
                    remaining--;
                    if (remaining === 0) {
                        observer.homeLoaded(home);
                    }
                }
            });
        }
    }

    /**
     * Returns the content that takes the place of <code>content</code>, a content of the home file, once <code>permanentContent</code> is known to hold its data.
     */
    private permanentReplacement(content: URLContent, permanentContent: URLContent): URLContent {
        const permanentUrl = permanentContent.getURL();
        if (permanentUrl.indexOf(".extract", permanentUrl.length - ".extract".length) > 0) {
            return URLContent.fromURL("jar:" + permanentUrl + "!/data");
        } else if (content.isJAREntry() && content.getJAREntryName().indexOf("/") > 0 && !permanentContent.isJAREntry()) {
            return URLContent.fromURL("jar:" + permanentUrl + "!/"
                + content.getJAREntryName().substring(content.getJAREntryName().indexOf("/") + 1));
        } else {
            return permanentContent;
        }
    }

    /**
     * Replaces the contents of <code>home</code> by the permanent contents which exist, and stores the other ones in the cache
     * (if the recorder is able to) to be able to optimize memory by closing home file and not reopening it in workers when saving home.
     */
    private replaceContentsAndExtractOthers(home: Home, homeUrl: string, homeContents: URLContent[], observer: HomeReadObserver): void {
        const contentDigestManager = ContentDigestManager.getInstance();
        // Replace home contents by permanent contents which exist
        const permanentContents: URLContent[] = [];
        const permanentReplacements = new Map<string, URLContent>();
        for (let i = 0; i < homeContents.length; i++) {
            const content = homeContents[i];
            const permanentContent = contentDigestManager.getPermanentContentDigest(content);
            if (permanentContent != null) {
                permanentContents.push(content);
                permanentReplacements.set(content.getURL(), this.permanentReplacement(content, permanentContent));
            }
        }
        this.searchContents(home, [], [],
            (content: URLContent): boolean => content instanceof HomeURLContent,
            (content: URLContent): URLContent | null => {
                const replacement = permanentReplacements.get(content.getURL());
                return replacement !== undefined ? replacement : null;
            });

        let remainingHomeContentCount = homeContents.length - permanentContents.length;
        const writeCacheResourceURL = this.configuration.writeCacheResourceURL;
        if (remainingHomeContentCount > 0
                && HomeRecorder.isSet(this.configuration.readCacheResourceURL)
                && HomeRecorder.isSet(writeCacheResourceURL)) {
            // If some permanent content was found, store remaining home contents in cache
            // to be able to optimize memory by closing home file and not reopening it in workers when saving home
            const compressionLevel = !StorageURLs.isLocalStorage(writeCacheResourceURL) && !StorageURLs.isIndexedDB(writeCacheResourceURL) ? 5 : 0;
            const extractWriter = new HomeZipWriter(compressionLevel);
            const remainingHomeContents = new Map<string, URLContent>();

            const replaceContents = (): void => {
                remainingHomeContentCount--;
                if (remainingHomeContentCount === 0) {
                    ZIPTools.disposeZIP(homeUrl);
                    this.searchContents(home, [], permanentContents,
                        (content: URLContent): boolean => content instanceof HomeURLContent,
                        (content: URLContent): URLContent => {
                            const replacingContent = remainingHomeContents.get(content.getURL());
                            return replacingContent !== undefined ? replacingContent : content;
                        });
                    observer.homeLoaded(home);
                }
            };
            const notExtracted = (error: string): void => {
                console.warn("Can't extract all home data: " + error);
                replaceContents();
            };
            const writeBlob = (homeContent: URLContent, blob: Blob, blobContentEntryName: string | null, extension: string | null): void => {
                let blobName = Uuids.randomUUID();
                if (extension != null) {
                    blobName += extension;
                }
                contentDigestManager.getContentDigest(homeContent, {
                    digestReady: (content: URLContent, digest: string): void => {
                        const blobContent = new BlobURLContent(blob);
                        blobContent.writeBlob(writeCacheResourceURL, [blobName, digest], {
                            blobSaved: (savedContent: LocalURLContent, savedBlobName: string): void => {
                                URL.revokeObjectURL(blobContent.getURL());
                                let url = CoreTools.format(String(this.configuration.readCacheResourceURL).replace(/(%[^s])/g, "%$1"),
                                    encodeURIComponent(savedBlobName));
                                if (blobContentEntryName != null) {
                                    url = "jar:" + url + "!/" + blobContentEntryName;
                                }
                                const cacheContent = URLContent.fromURL(url);
                                remainingHomeContents.set(homeContent.getURL(), cacheContent);
                                // Store content in cache for future use (digest already known since it's an extract of the file)
                                contentDigestManager.setContentDigest(cacheContent, digest);
                                replaceContents();
                            },
                            blobError: (status: unknown, error: string): void => {
                                URL.revokeObjectURL(blobContent.getURL());
                                console.warn("Can't saved all home extracted data: " + error);
                                replaceContents();
                            }
                        });
                    },
                    digestError: (status: unknown, error: string): void => {
                        console.warn("Can't retrieve home content digest: " + error);
                        replaceContents();
                    }
                });
            };

            for (let j = 0; j < homeContents.length; j++) {
                const homeContent = homeContents[j];
                if (permanentContents.indexOf(homeContent) < 0) {
                    if (!homeContent.isJAREntry()) {
                        replaceContents();
                        continue;
                    }
                    const contentEntryName = homeContent.getJAREntryName();
                    const slashIndex = contentEntryName.indexOf("/");
                    if (slashIndex > 0) {
                        const contentZipOut = new ZipWriter();
                        extractWriter.writeHomeZipEntries(contentZipOut, "", homeContent, {
                            contentSaved: (savedContent: URLContent): void => {
                                writeBlob(savedContent, extractWriter.generateZip(contentZipOut, "blob"), contentEntryName.substring(slashIndex + 1), null);
                            },
                            contentError: (status: unknown, error: string): void => notExtracted(error)
                        });
                    } else {
                        this.extractTopLevelContent(homeContent, extractWriter, writeBlob, notExtracted);
                    }
                }
            }
        } else {
            ZIPTools.disposeZIP(homeUrl);
            observer.homeLoaded(home);
        }
    }

    /**
     * Stores an entry of the home file that isn't in a directory: an image as it is, a 3D model and other files in a ZIP file with one entry.
     */
    private extractTopLevelContent(homeContent: URLContent, extractWriter: HomeZipWriter,
                                   writeBlob: (homeContent: URLContent, blob: Blob, blobContentEntryName: string | null, extension: string | null) => void,
                                   notExtracted: (error: string) => void): void {
        const jarUrl = homeContent.getJAREntryURL();
        const contentEntryName = decodeURIComponent(homeContent.getJAREntryName());
        ZIPTools.getZIP(jarUrl, false, {
            zipReady: (zip: ZipArchive): void => {
                const contentEntry = zip.entry(contentEntryName);
                if (contentEntry == null) {
                    notExtracted("No " + contentEntryName + " entry in " + jarUrl);
                    return;
                }
                const entryData = contentEntry.bytes();
                if (ZIPTools.isPNGImage(entryData)
                        || ZIPTools.isGIFImage(entryData)
                        || ZIPTools.isJPEGImage(entryData)
                        || ZIPTools.isBMPImage(entryData)) {
                    writeBlob(homeContent, new Blob([entryData]), null, null);
                } else {
                    // Store 3D model and other files in a ZIP file with one entry containing homeContent
                    const contentZipOut = new ZipWriter();
                    extractWriter.writeZipEntry(contentZipOut, "data", homeContent, {
                        contentSaved: (savedContent: URLContent): void => {
                            writeBlob(savedContent, extractWriter.generateZip(contentZipOut, "blob"), "data", ".extract");
                        },
                        contentError: (status: unknown, error: string): void => notExtracted(error)
                    });
                }
            },
            zipError: (error: unknown): void => notExtracted(HomeZipWriter.messageOf(error))
        });
    }

    /**
     * Writes asynchronously the given <code>home</code> to a new blob
     * (or the data matching the array type set in <code>writeDataType</code> configuration attribute,
     * i.e base64, array, uint8array or arraybuffer).
     * If <code>writeHomeWithWorker</code> configuration attribute is set to <code>true</code>, the data
     * will be generated in a separated worker kept alive between calls to this method.
     * @param home saved home
     * @param homeName the home name on the server
     * @param observer The callbacks used to follow the export operation of the home.
     *           homeSaved will receive in its second parameter the data containing the saved home with the resources it needs.
     * @return a function that will abort writing operation if needed
     */
    public writeHome(home: Home, homeName: string, observer: HomeWriteObserver): AbortableOperation {
        const includeAllContent = this.configuration.includeAllContent !== undefined ? this.configuration.includeAllContent : true;
        const dataType = this.configuration.writeDataType !== undefined ? this.configuration.writeDataType : "blob";
        const contents: URLContent[] = [];
        this.searchContents(home, [], contents);

        let abortedOperation = false;
        let abortableOperation: AbortableOperation | null = null;
        // The names of the entries by the URL of each content, which may be any text, __proto__ included
        const savedContentNames = Object.create(null) as Record<string, string>;
        const writeContents = (): void => {
            if (!abortedOperation) {
                abortableOperation = this.writeHomeToZip(home, homeName, contents, savedContentNames, dataType, observer);
            }
        };
        if (contents.length > 0) {
            let remaining = contents.length;
            const savedContents: URLContent[] = [];
            let savedContentIndex = 0;
            let failed = false;
            const contentDigestManager = ContentDigestManager.getInstance();
            const contentsCopy = contents.slice(0);
            for (let i = contentsCopy.length - 1; i >= 0; i--) {
                const content = contentsCopy[i];
                if (content instanceof LocalURLContent
                        || (content.isJAREntry() && URLContent.fromURL(content.getJAREntryURL()) instanceof LocalURLContent)
                        || content instanceof HomeURLContent
                        || content instanceof SimpleURLContent
                        || includeAllContent) {
                    contentDigestManager.getContentDigest(content, {
                        digestReady: (readyContent: URLContent, digest: string): void => {
                            // Check if duplicated content can be avoided
                            let duplicatedContentFound = false;
                            for (let j = 0; j < savedContents.length; j++) {
                                const savedContent = savedContents[j];
                                if (readyContent.getURL() !== savedContent.getURL()
                                        && contentDigestManager.equals(readyContent, savedContent)) {
                                    savedContentNames[readyContent.getURL()] = savedContentNames[savedContent.getURL()];
                                    contents.splice(contents.indexOf(readyContent), 1);
                                    duplicatedContentFound = true;
                                    break;
                                }
                            }

                            if (!duplicatedContentFound) {
                                let subEntryName = "";
                                if (readyContent.isJAREntry()) {
                                    const entryName = readyContent.getJAREntryName();
                                    if (readyContent instanceof HomeURLContent) {
                                        const slashIndex = entryName.indexOf("/");
                                        // If content comes from a directory of a home file
                                        if (slashIndex > 0) {
                                            // Retrieve entry name in zipped stream without the directory
                                            subEntryName = entryName.substring(slashIndex);
                                        }
                                    } else if (!(readyContent instanceof SimpleURLContent)) {
                                        // Retrieve entry name in zipped stream
                                        subEntryName = "/" + entryName;
                                    }
                                }

                                // Build a relative URL that points to content object
                                savedContentNames[readyContent.getURL()] = savedContentIndex + subEntryName;
                                savedContentIndex++;
                                savedContents.push(readyContent);
                            }

                            remaining--;
                            if (remaining === 0 && !failed) {
                                writeContents();
                            }
                        },
                        digestError: (status: unknown, error: string): void => {
                            // The first error ends the save
                            if (!failed) {
                                failed = true;
                                if (observer.homeError !== undefined) {
                                    observer.homeError(status, error);
                                }
                            }
                        }
                    });
                } else {
                    contents.splice(i, 1);
                    remaining--;
                    if (remaining === 0 && !failed) {
                        writeContents();
                    }
                }
            }
        } else {
            writeContents();
        }

        return {
            abort(): void {
                abortedOperation = true;
                if (abortableOperation != null) {
                    abortableOperation.abort();
                }
            }
        };
    }

    /**
     * Writes home to ZIP data.
     * @param home saved home
     * @param homeName the home name on the server
     * @param homeContents the contents of the home to save
     * @param savedContentNames the names of the entries of the contents
     * @param dataType base64, array, uint8array, arraybuffer or blob
     * @param observer The callbacks used to follow the export operation of the home.
     * @return a function that will abort writing operation if needed
     */
    protected writeHomeToZip(home: Home, homeName: string, homeContents: URLContent[], savedContentNames: Record<string, string>,
                           dataType: string, observer: HomeWriteObserver): AbortableOperation {
        const homeClone = home.clone();
        homeClone.setName(homeName);

        const writer = new StringWriter();
        const exporter = this.getHomeXMLExporter();
        exporter.setSavedContentNames(savedContentNames);
        exporter.writeElement(new XMLWriter(writer), homeClone);
        const homeXmlEntry = writer.toString();

        // The local storage can't be read in a worker
        if (this.configuration.writeHomeWithWorker === true
                && !homeContents.some((content: URLContent): boolean => content instanceof LocalStorageURLContent)) {
            // Generate ZIP file in a separate worker
            const worker = this.getWriteHomeWorker();
            const requestId = ++this.lastWriteRequestId;
            this.writesInFlight++;
            let waiting = true;
            // Ends the wait of this save: its listeners go, and it is no longer counted
            const stopWaiting = (): void => {
                waiting = false;
                this.writesInFlight--;
                worker.removeEventListener("message", workerListener);
                worker.removeEventListener("error", workerErrorListener);
            };
            const workerErrorListener = (ev: Event): void => {
                // The worker threw: nothing else will come from it, and the next save starts another
                stopWaiting();
                worker.terminate();
                this.writeHomeWorker = undefined;
                if (observer.homeError !== undefined) {
                    // A script that failed to load is a plain Event, which has no message
                    const message = (ev as {message?: unknown}).message;
                    observer.homeError("worker", typeof message === "string" ? message : "The worker's script could not be loaded");
                }
            };
            const workerListener = (ev: MessageEvent<HomeZipReply>): void => {
                const reply = ev.data;
                // The reply of another save in flight is not ours
                if (reply.id !== requestId) {
                    return;
                }
                stopWaiting();
                if ("data" in reply) {
                    observer.homeSaved(home, reply.data);
                } else if (reply.error === "indexedDB unavailable") {
                    console.warn("Can't use worker to save home");
                    this.writeHomeToZipWithoutWorker(home, homeXmlEntry, homeContents, savedContentNames, dataType, observer);
                } else if (observer.homeError !== undefined) {
                    observer.homeError(reply.status, reply.error);
                }
            };
            worker.addEventListener("message", workerListener);
            worker.addEventListener("error", workerErrorListener);

            const request: HomeZipRequest = {
                id: requestId,
                homeXmlEntry: homeXmlEntry,
                homeContents: homeContents.map(HomeZipWriter.recordOf),
                savedContentNames: savedContentNames,
                dataType: dataType,
                compressionLevel: this.getCompressionLevel()
            };
            worker.postMessage(request);

            return {
                abort: (): void => {
                    // A save already answered has nothing to stop; the worker is stopped only when no other save of this recorder waits for it
                    if (waiting) {
                        stopWaiting();
                        if (this.writesInFlight === 0) {
                            worker.terminate();
                            this.writeHomeWorker = undefined;
                        }
                    }
                }
            };
        } else {
            return this.writeHomeToZipWithoutWorker(home, homeXmlEntry, homeContents, savedContentNames, dataType, observer);
        }
    }

    /**
     * Returns the worker that writes the zip of a saved home, which is started by the first call and kept alive between saves.
     */
    private getWriteHomeWorker(): Worker {
        if (this.writeHomeWorker === undefined) {
            // The script of the worker is the one the page loads for the recorder (whose element has the id recorder-worker, if it's not named recorderworker.min.js)
            const script = document.getElementById("recorder-worker") as HTMLScriptElement | null;
            this.writeHomeWorker = new Worker(script != null
                ? script.src
                : ZIPTools.getScriptFolder("recorderworker.min.js") + "recorderworker.min.js");
        }
        return this.writeHomeWorker;
    }

    /**
     * Writes home to ZIP data without using a worker.
     * @param homeXmlEntry entry of saved home
     * @param homeContents the contents of the home to save
     * @param savedContentNames the names of the entries of the contents
     * @param dataType base64, array, uint8array, arraybuffer or blob
     * @param observer The callbacks used to follow the export operation of the home.
     * @return a function that will abort writing operation
     */
    private writeHomeToZipWithoutWorker(home: Home, homeXmlEntry: string, homeContents: URLContent[], savedContentNames: Record<string, string>,
                                        dataType: string, observer: HomeWriteObserver): AbortableOperation {
        new HomeZipWriter(this.getCompressionLevel()).generateHomeZip(homeXmlEntry, homeContents, savedContentNames, dataType, {
            homeSaved: (savedHomeXmlEntry: string, data: HomeZipData): void => {
                observer.homeSaved(home, data);
            },
            homeError: (status: unknown, error: string): void => {
                if (observer.homeError !== undefined) {
                    observer.homeError(status, error);
                }
            }
        });

        return {
            abort(): void {
                // The writing is not asynchronous but for the contents, which are written anyway
            }
        };
    }

    /**
     * Returns the compression level (0 to 9) set in the configuration of this recorder, 1 by default.
     */
    private getCompressionLevel(): number {
        return this.configuration.compressionLevel !== undefined ? this.configuration.compressionLevel : 1;
    }

    /**
     * Returns a XML exporter able to generate a XML content.
     */
    protected getHomeXMLExporter(): HomeXMLExporter {
        return new HomeXMLExporter();
    }

    /**
     * Searchs all the contents referenced by the given <code>object</code>.
     * @param object the object root
     * @param homeObjects array used to track already seeked objects
     * @param contents array filed with found contents
     * @param acceptContent a function returning <code>false</code> if its parameter is not an interesting content
     * @param replaceContent a function returning the content that takes the place of its parameter, or <code>null</code> to keep it
     * @return the content that takes the place of <code>object</code>, or <code>null</code>
     */
    protected searchContents(object: unknown, homeObjects: unknown[], contents: URLContent[],
                           acceptContent?: (content: URLContent) => boolean, replaceContent?: (content: URLContent) => URLContent | null): URLContent | null {
        if (Array.isArray(object)) {
            for (let i = 0; i < object.length; i++) {
                const replacingContent = this.searchContents(object[i], homeObjects, contents, acceptContent, replaceContent);
                if (replacingContent != null) {
                    object[i] = replacingContent;
                }
            }
        } else if (object instanceof URLContent
                   && (acceptContent === undefined || acceptContent(object))) {
            let i = 0;
            for (; i < contents.length; i++) {
                if (contents[i].getURL() === object.getURL()) {
                    break;
                }
            }
            if (i === contents.length) {
                contents.push(object);
            }
            if (replaceContent !== undefined) {
                return replaceContent(object);
            } else {
                return null;
            }
        } else if (typeof object === "object"
                   && object != null
                   && !(object instanceof URLContent)
                   && homeObjects.indexOf(object) < 0) {
            homeObjects.push(object);
            const properties = object as Record<string, unknown>;
            const constructor = properties.constructor as unknown as Record<string, unknown> | undefined;
            const transients = constructor === undefined ? undefined : constructor.__transients;
            const propertyNames = Object.getOwnPropertyNames(object);
            for (let j = 0; j < propertyNames.length; j++) {
                const propertyName = propertyNames[j];
                if (propertyName === "object3D"
                        || Array.isArray(transients) && transients.indexOf(propertyName) !== -1) {
                    continue;
                }
                const replacingContent = this.searchContents(properties[propertyName], homeObjects, contents, acceptContent, replaceContent);
                if (replacingContent != null) {
                    properties[propertyName] = replacingContent;
                }
            }
        }
        return null;
    }
}

namespace HomeRecorder {
    /** Recorder type used as a hint to select a home recorder. */
    export enum Type {
        /** The default recorder type. */
        DEFAULT,
        /** A recorder type able to compress home data. */
        COMPRESSED
    }
}
