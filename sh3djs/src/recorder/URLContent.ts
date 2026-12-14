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
 * The observer of <code>URLContent.getStreamURL</code>: <code>urlReady</code> is called once an URL usable by JavaScript functions
 * is available, <code>urlError</code> if none can be made.
 */
interface StreamURLObserver {
    urlReady(url: string): void;
    urlError?(status: unknown, error: string): void;
}

/**
 * Content wrapper for strings used as URLs.
 * @author Emmanuel Puybaret
 */
class URLContent {
    public static readonly __class: string = "com.eteks.sweethome3d.tools.URLContent";
    public static readonly __interfaces: string[] = [
        "com.eteks.sweethome3d.model.Content"
    ];

    /** The contents already made by <code>fromURL</code> (and the blob contents of URLContent.js), by URL. */
    public static readonly urlContents: Record<string, URLContent | undefined> = {};

    /** The URL this content is read from, as given at creation time (<code>getURL()</code> may adjust its scheme and port). */
    public readonly url: string;

    /**
     * @param url the URL from which this content will be read
     */
    public constructor(url: string) {
        this.url = url;
    }

    /**
     * Returns an instance of <code>URLContent</code> matching the given <code>url</code>.
     */
    public static fromURL(url: string): URLContent {
        let urlContent = URLContent.urlContents[url];
        if (urlContent == null) {
            if (url.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) === 0) {
                urlContent = new LocalStorageURLContent(url);
            } else if (url.indexOf(IndexedDBURLContent.INDEXED_DB_PREFIX) === 0) {
                urlContent = new IndexedDBURLContent(url);
            } else {
                urlContent = new URLContent(url);
            }
            // Keep content in cache
            URLContent.urlContents[url] = urlContent;
        }
        return urlContent;
    }

    /**
     * Returns the URL of this content.
     */
    public getURL(): string {
        if (typeof document !== "undefined") {
            const httpsSchemeIndex = this.url.indexOf("https://");
            const httpSchemeIndex = this.url.indexOf("http://");
            if (httpsSchemeIndex !== -1
                    || httpSchemeIndex !== -1) {
                const scripts = document.getElementsByTagName("script");
                if (scripts.length > 0) {
                    const scriptUrl = scripts[0].src;
                    const scriptColonSlashIndex = scriptUrl.indexOf("://");
                    const scriptScheme = scriptUrl.substring(0, scriptColonSlashIndex);
                    const scheme = httpsSchemeIndex !== -1 ? "https" : "http";
                    // If scheme is different from script one, replace scheme and port with script ones to avoid CORS issues
                    if (scriptScheme !== scheme) {
                        let scriptServer = scriptUrl.substring(scriptColonSlashIndex + "://".length, scriptUrl.indexOf("/", scriptColonSlashIndex + "://".length));
                        let scriptPort = "";
                        const colonIndex = scriptServer.indexOf(":");
                        if (colonIndex > 0) {
                            scriptPort = scriptServer.substring(colonIndex);
                            scriptServer = scriptServer.substring(0, colonIndex);
                        }
                        const schemeIndex = httpsSchemeIndex !== -1 ? httpsSchemeIndex : httpSchemeIndex;
                        const colonSlashIndex = this.url.indexOf("://", schemeIndex);
                        const fileIndex = this.url.indexOf("/", colonSlashIndex + "://".length);
                        let server = this.url.substring(colonSlashIndex + "://".length, fileIndex);
                        if (server.indexOf(":") > 0) {
                            server = server.substring(0, server.indexOf(":"));
                        }
                        if (scriptServer === server) {
                            return this.url.substring(0, schemeIndex) + scriptScheme + "://" + scriptServer + scriptPort + this.url.substring(fileIndex);
                        }
                    }
                }
            }
        }
        return this.url;
    }

    /**
     * Retrieves asynchronously an URL of this content usable for JavaScript functions with URL parameter.
     * @param observer the observer which <code>urlReady</code> function will be called once URL is available
     */
    public getStreamURL(observer: StreamURLObserver): void {
        observer.urlReady(this.getURL());
    }

    /**
     * Returns <code>true</code> if this content URL is available to be read.
     */
    public isStreamURLReady(): boolean {
        return true;
    }

    /**
     * Returns <code>true</code> if the URL stored by this content
     * references an entry in a JAR.
     */
    public isJAREntry(): boolean {
        return this.url.indexOf("jar:") === 0 && this.url.indexOf("!/") !== -1;
    }

    /**
     * Returns the URL base of a JAR entry.
     * @throws IllegalStateError if the URL of this content doesn't reference an entry in a JAR URL.
     */
    public getJAREntryURL(): string {
        if (!this.isJAREntry()) {
            throw new IllegalStateError("Content isn't a JAR entry");
        }
        // Use URL returned by getURL() rather that this.url to get adjusted URL
        const url = this.getURL();
        return url.substring("jar:".length, url.indexOf("!/"));
    }

    /**
     * Returns the name of a JAR entry.
     * If the JAR entry in the URL given at creation time was encoded in application/x-www-form-urlencoded format,
     * this method will return it unchanged and not decoded.
     * @throws IllegalStateError if the URL of this content doesn't reference an entry in a JAR URL.
     */
    public getJAREntryName(): string {
        if (!this.isJAREntry()) {
            throw new IllegalStateError("Content isn't a JAR entry");
        }
        return this.url.substring(this.url.indexOf("!/") + 2);
    }

    /**
     * Returns <code>true</code> if the object in parameter is an URL content
     * that references the same URL as this object.
     */
    public equals(obj: unknown): boolean {
        if (obj === this) {
            return true;
        } else if (obj instanceof URLContent) {
            return obj.url === this.url;
        } else {
            return false;
        }
    }

    /**
     * Returns a hash code for this object: Java's <code>String.hashCode</code> of its URL.
     */
    public hashCode(): number {
        let hash = 0;
        for (let i = 0; i < this.url.length; i++) {
            hash = (hash << 5) - hash + this.url.charCodeAt(i) | 0;
        }
        return hash;
    }
}
