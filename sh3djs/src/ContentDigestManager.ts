/*
 * Converted from Sweet Home 3D JS 7.5.2's ContentDigestManager.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ContentDigestManager.js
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
 * The observer of <code>ContentDigestManager.getContentDigest</code>: <code>digestReady</code> is called with the content and its digest once it is known,
 * <code>digestError</code> if it can't be computed (an error status or an error, and a message).
 */
interface DigestObserver {
    digestReady(content: URLContent, digest: string): void;
    digestError(status: unknown, error: string): void;
}

/**
 * Manager able to store and compute content digest to compare content data faster.
 * @author Emmanuel Puybaret
 */
class ContentDigestManager {
    // The singleton: a static field holding a value that changes is not allowed, so the holder is the constant
    private static readonly shared: { instance: ContentDigestManager | null } = { instance: null };

    private readonly contentDigestsCache: Record<string, string | undefined> = {};
    private readonly permanentContents: Record<string, URLContent | undefined> = {};

    /**
     * Returns an instance of this singleton.
     */
    public static getInstance(): ContentDigestManager {
        if (ContentDigestManager.shared.instance == null) {
            ContentDigestManager.shared.instance = new ContentDigestManager();
        }
        return ContentDigestManager.shared.instance;
    }

    /**
     * Returns <code>true</code> if the contents in parameter contains the same data,
     * comparing their digest. If the digest of the contents was not
     * {@linkplain #setContentDigest(Content, byte[]) set} directly or in cache,
     * it will return <code>false</code>.
     */
    public equals(content1: URLContent, content2: URLContent): boolean {
        const content1Digest = this.contentDigestsCache[content1.getURL()];
        if (content1Digest == null) {
            return false;
        } else {
            return content1Digest === this.contentDigestsCache[content2.getURL()];
        }
    }

    /**
     * Sets the SHA-1 digest of the given <code>content</code>.
     * It should be used for permanent contents like the ones coming for preferences.
     * @param digest the digest in Base64
     */
    public setContentDigest(content: URLContent, digest: string): void {
        this.contentDigestsCache[content.getURL()] = digest;
        this.permanentContents[digest] = content;
    }

    /**
     * Returns the permanent content which matches the given <code>content</code>
     * or <code>null</code> if doesn't exist.
     * @param content  a content with its digest already computed
     */
    public getPermanentContentDigest(content: URLContent): URLContent | null {
        const contentDigest = this.contentDigestsCache[content.getURL()];
        if (contentDigest !== undefined) {
            const permanentContent = this.permanentContents[contentDigest];
            if (permanentContent !== undefined) {
                return permanentContent;
            }
        }
        return null;
    }

    /**
     * Returns asynchronously the SHA-1 digest of the given content, in Base64.
     * Its digest is told to <code>digestObserver</code>, or the error that stopped it: the observer is always told, once.
     */
    public getContentDigest(content: URLContent, digestObserver: DigestObserver): void {
        const contentDigest = this.contentDigestsCache[content.getURL()];
        if (contentDigest === undefined) {
            if (content.isJAREntry()) {
                this.getZipContentDigest(content, digestObserver);
            } else if (content instanceof LocalURLContent) {
                content.getBlob({
                    blobReady: (blob: Blob): void => {
                        if (blob.type === "application/zip") {
                            this.getZipContentDigest(content, digestObserver);
                        } else {
                            this.getURLContentDigest(content, digestObserver);
                        }
                    },
                    blobError: (status: unknown, error: string): void => {
                        digestObserver.digestError(status, error);
                    },
                    urlError: (status: unknown, error: string): void => {
                        digestObserver.digestError(status, error);
                    }
                });
            } else {
                this.getURLContentDigest(content, digestObserver);
            }
        } else {
            digestObserver.digestReady(content, contentDigest);
        }
    }

    /**
     * Returns asynchronously the SHA-1 digest of the given content.
     * @param content content containing zipped data
     */
    private getZipContentDigest(content: URLContent, digestObserver: DigestObserver): void {
        ZIPTools.getZIP(content.isJAREntry() ? content.getJAREntryURL() : content.getURL(), false, {
            zipReady: (zip: ZipArchive): void => {
                let contentData: Uint8Array;
                try {
                    contentData = this.getZipEntriesData(content, zip);
                } catch (ex) {
                    digestObserver.digestError(ex, ContentDigestManager.messageOf(ex));
                    return;
                }
                this.computeContentDigest(content, contentData, digestObserver);
            },
            zipError: (error: unknown): void => {
                digestObserver.digestError(error, ContentDigestManager.messageOf(error));
            }
        });
    }

    /**
     * Returns the data of the entries which make <code>content</code>, sorted by name: the significant entries of the archive,
     * of the directory of a home content, or the one entry of a content that depends on no other (a home content at the top of the archive,
     * a <code>SimpleURLContent</code>), whatever its name.
     */
    private getZipEntriesData(content: URLContent, zip: ZipArchive): Uint8Array {
        const entryName = content.isJAREntry() ? content.getJAREntryName() : "";
        let entries: ZipEntry[];
        const slashIndex = content instanceof HomeURLContent
            ? entryName.indexOf("/")
            : -1;
        if (slashIndex > 0 || !(content instanceof HomeURLContent || content instanceof SimpleURLContent)) {
            const entryDirectory = entryName.substring(0, slashIndex + 1);
            entries = zip.entriesStartingWith(entryDirectory)
                .filter((zipEntry: ZipEntry): boolean => zipEntry.name !== entryDirectory && this.isSignificant(zipEntry.name))
                .sort((entry1: ZipEntry, entry2: ZipEntry): number => entry1.name < entry2.name ? -1 : +(entry1.name > entry2.name));
        } else {
            const zipEntry = zip.entry(entryName);
            if (zipEntry == null) {
                throw new Error("Entry " + entryName + " not found in " + content.getJAREntryURL());
            }
            entries = [zipEntry];
        }
        const entriesData = entries.map((zipEntry: ZipEntry): Uint8Array => zipEntry.bytes());
        let length = 0;
        for (const entryData of entriesData) {
            length += entryData.length;
        }
        const contentData = new Uint8Array(length);
        let offset = 0;
        for (const entryData of entriesData) {
            contentData.set(entryData, offset);
            offset += entryData.length;
        }
        return contentData;
    }

    /**
     * Returns asynchronously the SHA-1 digest of the given content.
     * @param content content containing no zipped data
     */
    private getURLContentDigest(content: URLContent, digestObserver: DigestObserver): void {
        content.getStreamURL({
            urlReady: (url: string): void => {
                try {
                    const request = new XMLHttpRequest();
                    request.open("GET", url, true);
                    request.responseType = "arraybuffer";
                    request.addEventListener("load", (): void => {
                        if ((request.status === 200 || request.status === 0)
                                && request.response != null) {
                            this.computeContentDigest(content, request.response, digestObserver);
                        } else {
                            digestObserver.digestError(request.status, request.status + " while requesting " + url);
                        }
                    });
                    request.addEventListener("error", (): void => {
                        digestObserver.digestError(request.status, "Error while requesting " + url);
                    });
                    request.send();
                } catch (ex) {
                    digestObserver.digestError(ex, ContentDigestManager.messageOf(ex));
                }
            },
            urlError: (status: unknown, error: string): void => {
                digestObserver.digestError(status, error);
            }
        });
    }

    /**
     * Computes the digest of the given data, keeps it for <code>content</code> and tells it to <code>digestObserver</code>,
     * or tells the observer why it can't be computed: no <code>crypto.subtle</code> (a page that is not served over HTTPS),
     * or a digest the browser refuses. SHA-256 is tried if SHA-1 is refused, even if secured hash is not needed here.
     * @param contentData the data, as an <code>ArrayBuffer</code> or a view of one
     */
    private computeContentDigest(content: URLContent, contentData: BufferSource, digestObserver: DigestObserver): void {
        const cryptoApi: Crypto | undefined = window.crypto;
        const subtle = cryptoApi == null ? undefined : cryptoApi.subtle;
        if (subtle == null) {
            digestObserver.digestError(null, "No crypto.subtle to compute the digest of " + content.getURL() + ": the page needs a secure context");
            return;
        }
        const algorithms = ["SHA-1", "SHA-256"];
        const attempt = (index: number): void => {
            const failed = (reason: unknown): void => {
                if (index + 1 < algorithms.length) {
                    attempt(index + 1);
                } else {
                    digestObserver.digestError(reason, ContentDigestManager.messageOf(reason));
                }
            };
            let pending: Promise<ArrayBuffer>;
            try {
                pending = subtle.digest(algorithms[index], contentData);
            } catch (ex) {
                failed(ex);
                return;
            }
            pending.then((hash: ArrayBuffer): void => {
                const hashData = new Uint8Array(hash);
                let binary = "";
                for (let i = 0; i < hashData.length; i++) {
                    binary += String.fromCharCode(hashData[i]);
                }
                const digest = btoa(binary);
                this.contentDigestsCache[content.getURL()] = digest;
                digestObserver.digestReady(content, digest);
            }, failed);
        };
        attempt(0);
    }

    /**
     * Returns <code>true</code> if entry name is significant to distinguish
     * the data of a content from an other one.
     */
    private isSignificant(entryName: string): boolean {
        // Ignore LICENSE.TXT files
        const entryNameUpperCase = entryName.toUpperCase();
        return entryNameUpperCase !== "LICENSE.TXT"
            && entryNameUpperCase.indexOf("/LICENSE.TXT", entryNameUpperCase.length - "/LICENSE.TXT".length) === -1;
    }

    /**
     * Returns the text that tells what went wrong.
     */
    private static messageOf(error: unknown): string {
        return error instanceof Error ? error.message : String(error);
    }
}
