/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeRecorder.js (the zip writing of a save, which the save worker runs) on 2026-12-15, modified for
 * sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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

/** The data a home is saved as: a blob, or what <code>writeDataType</code> asks for. */
type HomeZipData = Blob | Uint8Array | ArrayBuffer | number[] | string;

/** The observer of the writing of a home file: its zip data, or the error that stopped it. */
interface HomeZipObserver {
    homeSaved(homeXmlEntry: string, data: HomeZipData): void;
    homeError(status: unknown, error: string): void;
}

/** The observer of the writing of one content in a zip: called when the content is saved or if writing fails. */
interface ContentZipObserver {
    contentSaved(content: URLContent): void;
    contentError(status: unknown, error: string): void;
}

/**
 * A content as the page sends it to the save worker: plain data, since a message loses the prototype of a class instance.
 * <code>url</code> is the URL the page names the content by (<code>getURL()</code>), the key of the entry names it sends along.
 */
type HomeContentRecord =
    | {readonly kind: "url" | "simple" | "home"; readonly url: string}
    | {readonly kind: "blob"; readonly url: string; readonly blob: Blob};

/** The names of the entries of the contents a home file holds, by the URL of each content. */
type SavedContentNames = Record<string, string | undefined>;

/**
 * Writes a home as ZIP data: <code>Home.xml</code>, then the contents it references, each under the name the XML gives it. It reads only the
 * URL contents and the zip library, so the save worker (<code>HomeZipWorker</code>) runs it as the page does.
 * @author Emmanuel Puybaret
 */
class HomeZipWriter {
    private readonly compressionLevel: number;

    /**
     * @param compressionLevel the compression level of each entry, 0 to 9
     */
    public constructor(compressionLevel: number) {
        this.compressionLevel = compressionLevel;
    }

    /**
     * Returns the data that stands for <code>content</code> in a message to the save worker.
     */
    public static recordOf(content: URLContent): HomeContentRecord {
        if (content instanceof BlobURLContent) {
            return {kind: "blob", url: content.getURL(), blob: content.getBlob()};
        } else if (content instanceof HomeURLContent) {
            return {kind: "home", url: content.getURL()};
        } else if (content instanceof SimpleURLContent) {
            return {kind: "simple", url: content.getURL()};
        } else {
            return {kind: "url", url: content.getURL()};
        }
    }

    /**
     * Returns the content a record of <code>recordOf</code> stands for.
     */
    public static contentOf(record: HomeContentRecord): URLContent {
        switch (record.kind) {
            case "simple":
                return new SimpleURLContent(record.url);
            case "home":
                return new HomeURLContent(record.url);
            case "blob":
                return new BlobURLContent(record.blob);
            default:
                return URLContent.fromURL(record.url);
        }
    }

    /**
     * Returns the message of a thrown value or of an error text.
     */
    public static messageOf(thrown: unknown): string {
        return thrown instanceof Error ? thrown.message : String(thrown);
    }

    /**
     * Generates home ZIP data.
     * @param homeXmlEntry entry of saved home
     * @param homeContents the contents to write, each under the name <code>savedContentNames</code> gives its URL (a content with no name is skipped)
     * @param dataType base64, array, uint8array, arraybuffer or blob
     * @param observer told once: the data, or the first error
     */
    public generateHomeZip(homeXmlEntry: string, homeContents: URLContent[], savedContentNames: SavedContentNames,
                           dataType: string, observer: HomeZipObserver): void {
        const zipOut = new ZipWriter();
        try {
            zipOut.add("Home.xml", homeXmlEntry, this.compressionLevel);
        } catch (ex) {
            // The zip writer refuses what a reader would refuse (ZipException)
            observer.homeError(ex, HomeZipWriter.messageOf(ex));
            return;
        }

        const finish = (): void => {
            let data: HomeZipData;
            try {
                data = this.generateZip(zipOut, dataType);
            } catch (ex) {
                observer.homeError(ex, HomeZipWriter.messageOf(ex));
                return;
            }
            observer.homeSaved(homeXmlEntry, data);
        };
        let remaining = homeContents.length;
        if (remaining === 0) {
            finish();
            return;
        }
        let failed = false;
        const contentObserver: ContentZipObserver = {
            contentSaved: (): void => {
                remaining--;
                if (remaining === 0 && !failed) {
                    finish();
                }
            },
            contentError: (status: unknown, error: string): void => {
                // The first error ends the save; the contents still being written tell nothing more
                if (!failed) {
                    failed = true;
                    observer.homeError(status, error);
                }
            }
        };
        for (let i = 0; i < homeContents.length; i++) {
            const content = homeContents[i];
            let contentEntryName = savedContentNames[content.getURL()];
            if (contentEntryName !== undefined) {
                const slashIndex = contentEntryName.indexOf("/");
                if (slashIndex > 0) {
                    contentEntryName = contentEntryName.substring(0, slashIndex);
                }
                if (!(content instanceof SimpleURLContent)
                        && content.isJAREntry()) {
                    if (content instanceof HomeURLContent) {
                        this.writeHomeZipEntries(zipOut, contentEntryName, content, contentObserver);
                    } else {
                        this.writeZipEntries(zipOut, contentEntryName, content, contentObserver);
                    }
                } else {
                    this.writeZipEntry(zipOut, contentEntryName, content, contentObserver);
                }
            } else {
                contentObserver.contentSaved(content);
            }
        }
    }

    /**
     * Returns the zipped data in the given parameter.
     * @param zip the zip writer containing data
     * @param dataType base64, array, uint8array, arraybuffer or blob
     * @returns the data zipped, dated now.
     */
    public generateZip(zip: ZipWriter, dataType: "blob"): Blob;
    public generateZip(zip: ZipWriter, dataType: string): HomeZipData;
    public generateZip(zip: ZipWriter, dataType: string): HomeZipData {
        const time = new Date();
        if (dataType === "blob") {
            return zip.toBlob(time);
        }
        const bytes = zip.toBytes(time);
        switch (dataType) {
            case "uint8array":
                return bytes;
            case "arraybuffer":
                return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
            case "array":
                return HomeZipWriter.numbersOf(bytes, 0, bytes.length);
            case "base64": {
                let binary = "";
                for (let i = 0; i < bytes.length; i += 8192) {
                    binary += String.fromCharCode.apply(null, HomeZipWriter.numbersOf(bytes, i, Math.min(i + 8192, bytes.length)));
                }
                return btoa(binary);
            }
            default:
                throw new Error("Unknown data type " + dataType);
        }
    }

    private static numbersOf(bytes: Uint8Array, start: number, end: number): number[] {
        const numbers: number[] = [];
        for (let i = start; i < end; i++) {
            numbers.push(bytes[i]);
        }
        return numbers;
    }

    /**
     * Writes in <code>zipOut</code> stream one or more entries matching the content
     * <code>urlContent</code> coming from a home file.
     * @param entryNameOrDirectory the name of the entry, or the directory of the entries when the content is in a directory of the file
     * (empty: the entries are named as in that directory)
     * @param urlContent the content to write
     * @param contentObserver called when content is saved or if writing fails
     */
    public writeHomeZipEntries(zipOut: ZipWriter, entryNameOrDirectory: string, urlContent: URLContent, contentObserver: ContentZipObserver): void {
        const entryName = urlContent.getJAREntryName();
        const slashIndex = entryName.indexOf("/");
        // If content comes from a directory of a home file
        if (slashIndex > 0) {
            const entryDirectory = entryName.substring(0, slashIndex + 1);
            this.writeZipEntriesOf(zipOut, urlContent, (zip: ZipArchive): ZipEntry[] => zip.entriesStartingWith(entryDirectory),
                (zipEntry: ZipEntry): string => entryNameOrDirectory.length > 0
                    ? entryNameOrDirectory + zipEntry.name.substring(slashIndex)
                    : zipEntry.name.substring(slashIndex + 1),
                contentObserver);
        } else {
            this.writeZipEntry(zipOut, entryNameOrDirectory, urlContent, contentObserver);
        }
    }

    /**
     * Writes in <code>zipOut</code> stream all the sibling files of the zipped
     * <code>urlContent</code>.
     * @param directory the directory of the entries
     * @param urlContent a content of the zip whose entries are written
     * @param contentObserver called when content is saved or if writing fails
     */
    public writeZipEntries(zipOut: ZipWriter, directory: string, urlContent: URLContent, contentObserver: ContentZipObserver): void {
        this.writeZipEntriesOf(zipOut, urlContent, (zip: ZipArchive): ZipEntry[] => zip.entries(/.*/),
            (zipEntry: ZipEntry): string => directory + "/" + zipEntry.name, contentObserver);
    }

    /**
     * Writes the entries <code>entriesOf</code> chooses in the zip of <code>urlContent</code>, each named by <code>nameOf</code>;
     * <code>urlContent</code> is told saved once all of them are.
     */
    private writeZipEntriesOf(zipOut: ZipWriter, urlContent: URLContent, entriesOf: (zip: ZipArchive) => ZipEntry[],
                              nameOf: (zipEntry: ZipEntry) => string, contentObserver: ContentZipObserver): void {
        const zipUrl = urlContent.getJAREntryURL();
        URLContent.fromURL(zipUrl).getStreamURL({
            urlReady: (url: string): void => {
                ZIPTools.getZIP(url, false, {
                    zipReady: (zip: ZipArchive): void => {
                        const entries = entriesOf(zip);
                        let remaining = entries.length;
                        if (remaining === 0) {
                            contentObserver.contentError(null, "No entry of " + urlContent.getURL() + " in " + zipUrl);
                            return;
                        }
                        const entryObserver: ContentZipObserver = {
                            contentSaved: (): void => {
                                remaining--;
                                if (remaining === 0) {
                                    contentObserver.contentSaved(urlContent);
                                }
                            },
                            contentError: (status: unknown, error: string): void => contentObserver.contentError(status, error)
                        };
                        try {
                            for (let i = 0; i < entries.length; i++) {
                                const zipEntry = entries[i];
                                this.writeZipEntry(zipOut, nameOf(zipEntry),
                                    new URLContent("jar:" + zipUrl + "!/" + encodeURIComponent(zipEntry.name)), entryObserver);
                            }
                        } catch (ex) {
                            contentObserver.contentError(ex, HomeZipWriter.messageOf(ex));
                        }
                    },
                    zipError: (error: unknown): void => {
                        contentObserver.contentError(error, HomeZipWriter.messageOf(error));
                    }
                });
            },
            urlError: (status: unknown, error: string): void => {
                contentObserver.contentError(status, error);
            }
        });
    }

    /**
     * Writes in <code>zipOut</code> stream a new entry named <code>entryName</code> that
     * contains a given <code>content</code>.
     * @param entryName the name of the entry
     * @param content the content to write
     * @param contentObserver called when contents is saved or if writing fails
     */
    public writeZipEntry(zipOut: ZipWriter, entryName: string, content: URLContent, contentObserver: ContentZipObserver): void {
        content.getStreamURL({
            urlReady: (url: string): void => {
                if (url.indexOf("jar:") === 0) {
                    const entrySeparatorIndex = url.indexOf("!/");
                    const contentEntryName = decodeURIComponent(url.substring(entrySeparatorIndex + 2));
                    const jarUrl = url.substring(4, entrySeparatorIndex);
                    ZIPTools.getZIP(jarUrl, false, {
                        zipReady: (zip: ZipArchive): void => {
                            const contentEntry = zip.entry(contentEntryName);
                            if (contentEntry == null) {
                                contentObserver.contentError(null, "No " + contentEntryName + " entry in " + jarUrl);
                            } else {
                                this.addEntry(zipOut, entryName, contentEntry.bytes(), content, contentObserver);
                            }
                        },
                        zipError: (error: unknown): void => {
                            contentObserver.contentError(error, HomeZipWriter.messageOf(error));
                        }
                    });
                } else {
                    try {
                        const request = new XMLHttpRequest();
                        request.open("GET", url, true);
                        request.responseType = "arraybuffer";
                        request.addEventListener("load", (): void => {
                            if ((request.status === 200 || request.status === 0)
                                    && request.response != null) {
                                this.addEntry(zipOut, entryName, request.response, content, contentObserver);
                            } else {
                                contentObserver.contentError(request.status, request.status + " while requesting " + url);
                            }
                        });
                        request.addEventListener("error", (): void => {
                            contentObserver.contentError(request.status, "Error while requesting " + url);
                        });
                        request.send();
                    } catch (ex) {
                        contentObserver.contentError(ex, HomeZipWriter.messageOf(ex));
                    }
                }
            },
            urlError: (status: unknown, error: string): void => {
                contentObserver.contentError(status, error);
            }
        });
    }

    /**
     * Adds the data of <code>content</code> to <code>zipOut</code>, and tells the observer, outside the try: what the observer throws is not an error of the zip.
     */
    private addEntry(zipOut: ZipWriter, entryName: string, data: Uint8Array | ArrayBuffer, content: URLContent, contentObserver: ContentZipObserver): void {
        try {
            zipOut.add(entryName, data, this.compressionLevel);
        } catch (ex) {
            contentObserver.contentError(ex, HomeZipWriter.messageOf(ex));
            return;
        }
        contentObserver.contentSaved(content);
    }
}
