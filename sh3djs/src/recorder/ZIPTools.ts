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
 * The observer of <code>ZIPTools.getZIP</code>: <code>zipReady</code> is called with the archive once it is read,
 * <code>zipError</code> if it can't be, <code>progression</code> while it is requested. An observer that also reads a file which is no archive
 * (a model stored alone) gives <code>loneFileName</code>: it gets such a file as an archive of one entry with that name.
 */
interface ZipObserver {
    loneFileName?: string;
    zipReady(zip: ZipArchive): void;
    zipError?(error: unknown): void;
    progression?(part: string, info: string, percentage: number): void;
}

/**
 * ZIP reading utilities.
 * @author Emmanuel Puybaret
 */
namespace ZIPTools {
    export const READING = "Reading";

    /**
     * The longest an asynchronous request for an archive may take, in milliseconds (the limit of the backend's transport, <code>BackendSession</code>):
     * a server that never answers ends in a reported error, never in a wait without end (Review Focus 4 of plan 6).
     */
    export const REQUEST_TIMEOUT: number = 120000;

    let openedZips: Record<string, ZipArchive> = {};
    /** The files that are no archive, each as an archive of one entry: apart from the archives, whose readers must be told that these are none. */
    let openedLoneFiles: Record<string, ZipArchive> = {};
    const runningRequests: XMLHttpRequest[] = [];

    /**
     * Reads the ZIP data in the given URL.
     * @param url the URL of a zip file containing an OBJ entry that will be loaded
     *            or an URL noted as jar:url!/objEntry where objEntry will be loaded.
     * @param synchronous optional parameter equal to false by default
     * @param zipObserver an observer containing zipReady(zip), zipError(error), progression(part, info, percentage) methods
     *            that will called at various phases.
     * @throws IllegalStateError if <code>synchronous</code> is true and the URL isn't available at once
     */
    export function getZIP(url: string, zipObserver: ZipObserver): void;
    export function getZIP(url: string, synchronous: boolean, zipObserver: ZipObserver): void;
    export function getZIP(url: string, synchronousOrObserver: boolean | ZipObserver, observer?: ZipObserver): void {
        const zipObserver = observer !== undefined ? observer : synchronousOrObserver;
        if (typeof zipObserver === "boolean") {
            throw new TypeError("getZIP needs an observer");
        }
        const synchronous = observer !== undefined && synchronousOrObserver === true;
        if (url in openedZips) {
            zipObserver.zipReady(openedZips[url]);
        } else if (zipObserver.loneFileName !== undefined && url in openedLoneFiles) {
            zipObserver.zipReady(openedLoneFiles[url]);
        } else {
            const urlContent = URLContent.fromURL(url);
            if (synchronous
                    && !urlContent.isStreamURLReady()) {
                throw new IllegalStateError("Can't run synchronously with unavailable URL");
            }
            urlContent.getStreamURL({
                urlReady(streamUrl: string): void {
                    try {
                        const request = new XMLHttpRequest();
                        request.open("GET", streamUrl, !synchronous);
                        request.responseType = "arraybuffer";
                        request.withCredentials = true;
                        request.overrideMimeType("application/octet-stream");
                        if (!synchronous) {
                            // A synchronous request of a document has no timeout (the browser refuses it); the timeout ends the request with status 0, which the handler below reports
                            request.timeout = REQUEST_TIMEOUT;
                        }
                        request.addEventListener("readystatechange", () => {
                            if (request.readyState === XMLHttpRequest.DONE) {
                                if ((request.status === 200 || request.status === 0)
                                        && request.response != null) {
                                    try {
                                        runningRequests.splice(runningRequests.indexOf(request), 1);
                                        const data = new Uint8Array(request.response);
                                        if (zipObserver.loneFileName !== undefined && isLoneFile(data)) {
                                            openedLoneFiles[url] = ZipArchive.ofFile(zipObserver.loneFileName, data);
                                            zipObserver.zipReady(openedLoneFiles[url]);
                                        } else {
                                            openedZips[url] = ZipArchive.read(data);
                                            zipObserver.zipReady(openedZips[url]);
                                        }
                                    } catch (ex) {
                                        reportError(zipObserver, ex);
                                    }
                                } else {
                                    // Report error for requests that weren't aborted
                                    const index = runningRequests.indexOf(request);
                                    if (index >= 0) {
                                        runningRequests.splice(index, 1);
                                        reportError(zipObserver, new Error(request.status + " while requesting " + url));
                                    }
                                }
                            }
                        });
                        request.addEventListener("progress", (ev) => {
                            if (ev.lengthComputable
                                    && zipObserver.progression !== undefined) {
                                zipObserver.progression(READING, url, ev.loaded / ev.total);
                            }
                        });
                        request.send();
                        runningRequests.push(request);
                    } catch (ex) {
                        reportError(zipObserver, ex);
                    }
                },
                urlError(status: number, error: string): void {
                    reportError(zipObserver, error);
                }
            });
        }
    }

    /**
     * Returns <code>true</code> if the data is a file that is no archive: not empty, and without the "PK" every archive starts with (a damaged archive stays one).
     */
    function isLoneFile(data: Uint8Array): boolean {
        return data.length > 0 && !(data[0] === 0x50 && data[1] === 0x4B);
    }

    /**
     * Tells the observer of a failed read, if it listens to errors.
     */
    function reportError(zipObserver: ZipObserver, error: unknown): void {
        if (zipObserver.zipError !== undefined) {
            zipObserver.zipError(error);
        }
    }

    /**
     * Clears cache and aborts running requests.
     */
    export function clear(): void {
        openedZips = {};
        openedLoneFiles = {};
        // Abort running requests
        while (runningRequests.length > 0) {
            const request = runningRequests[runningRequests.length - 1];
            runningRequests.splice(runningRequests.length - 1, 1);
            request.abort();
        }
    }

    /**
     * Removes from cache the content matching the given <code>url</code>.
     */
    export function disposeZIP(url: string): void {
        delete openedZips[url];
        delete openedLoneFiles[url];
    }

    /**
     * Returns the code of the byte at <code>index</code> of image data in text or bytes.
     */
    function byteAt(imageData: string | Uint8Array, index: number): number {
        return typeof imageData === "string" ? imageData.charCodeAt(index) : imageData[index];
    }

    /**
     * Returns true if the given image data describes a GIF file.
     */
    export function isGIFImage(imageData: string | Uint8Array): boolean {
        return imageData.length > 6
            && byteAt(imageData, 0) === 0x47
            && byteAt(imageData, 1) === 0x49
            && byteAt(imageData, 2) === 0x46
            && byteAt(imageData, 3) === 0x38
            && (byteAt(imageData, 4) === 0x37 || byteAt(imageData, 4) === 0x39)
            && byteAt(imageData, 5) === 0x61;
    }

    /**
     * Returns true if the given image data describes a BMP file.
     */
    export function isBMPImage(imageData: string | Uint8Array): boolean {
        return imageData.length > 2
            && byteAt(imageData, 0) === 0x42
            && byteAt(imageData, 1) === 0x4D;
    }

    /**
     * Returns true if the given image data describes a JPEG file.
     */
    export function isJPEGImage(imageData: string | Uint8Array): boolean {
        return imageData.length > 3
            && byteAt(imageData, 0) === 0xFF
            && (byteAt(imageData, 1) === 0xD8 || byteAt(imageData, 1) === 0x4F)
            && byteAt(imageData, 2) === 0xFF;
    }

    /**
     * Returns true if the given image data describes a PNG file.
     */
    export function isPNGImage(imageData: string | Uint8Array): boolean {
        return imageData.length > 8
            && byteAt(imageData, 0) === 0x89
            && byteAt(imageData, 1) === 0x50
            && byteAt(imageData, 2) === 0x4E
            && byteAt(imageData, 3) === 0x47
            && byteAt(imageData, 4) === 0x0D
            && byteAt(imageData, 5) === 0x0A
            && byteAt(imageData, 6) === 0x1A
            && byteAt(imageData, 7) === 0x0A;
    }

    /**
     * Returns true if the given image data holds the four characters of <code>chunk</code>.
     */
    function containsChunk(imageData: string | Uint8Array, chunk: string): boolean {
        if (typeof imageData === "string") {
            return imageData.indexOf(chunk) !== -1;
        }
        for (let i = 0; i < imageData.length; i++) {
            if (imageData[i] === chunk.charCodeAt(0)
                    && imageData[i + 1] === chunk.charCodeAt(1)
                    && imageData[i + 2] === chunk.charCodeAt(2)
                    && imageData[i + 3] === chunk.charCodeAt(3)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns true if the given image data describes a transparent PNG file.
     */
    export function isTransparentImage(imageData: string | Uint8Array): boolean {
        return imageData.length > 26
            && (byteAt(imageData, 25) === 4
                || byteAt(imageData, 25) === 6
                // Search if imageData contains PLTE and tRNS
                || (containsChunk(imageData, "PLTE") && containsChunk(imageData, "tRNS")));
    }

    /**
     * Returns the folder where a given Javascript .js file was read from.
     * @param script the URL of a script used in the program
     */
    export function getScriptFolder(script?: string | RegExp): string {
        if (script === undefined) {
            // Consider this script is always here because ZIPTools itself is in it
            script = "recorderworker.min.js";
        }
        // Search the base URL of this script
        if (typeof document !== "undefined") {
            const scripts = document.getElementsByTagName("script");
            for (let i = 0; i < scripts.length; i++) {
                if (script instanceof RegExp && scripts[i].src.match(script) != null
                        || typeof script === "string" && scripts[i].src.indexOf(script) !== -1) {
                    return scripts[i].src.substring(0, scripts[i].src.lastIndexOf("/") + 1);
                }
            }
            if (scripts.length > 0) {
                return scripts[0].src.substring(0, scripts[0].src.lastIndexOf("/") + 1);
            }
        }
        return "https://www.sweethome3d.com/libjs/";
    }
}
