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
 * Content read from local storage stored in a blob encoded in Base 64.
 * @author Emmanuel Puybaret
 */
class LocalStorageURLContent extends LocalURLContent {
    public static readonly __class: string = "com.eteks.sweethome3d.tools.LocalStorageURLContent";
    public static readonly __interfaces: string[] = [
        "com.eteks.sweethome3d.model.Content"
    ];

    public static readonly LOCAL_STORAGE_PREFIX: string = "localstorage://";

    private blob: Blob | null = null;
    private blobUrl: string | null = null;

    /**
     * @param url an URL of the form <code>localstorage://key</code>
     *            where <code>key</code> is the key of the blob to read from local storage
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
     * Returns the blob stored by this content.
     * @param observer optional observer which blobReady function will be called asynchronously once blob is available.
     * @return blob content
     */
    public getBlob(observer?: BlobObserver): Blob | null {
        if (this.blob == null) {
            const url = this.getURL();
            if (url.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) === 0) {
                const path = url.substring(url.indexOf(LocalStorageURLContent.LOCAL_STORAGE_PREFIX) + LocalStorageURLContent.LOCAL_STORAGE_PREFIX.length);
                const key = decodeURIComponent(path.indexOf("?") > 0 ? path.substring(0, path.indexOf("?")) : path);
                const data = localStorage.getItem(key);
                if (data != null) {
                    const contentType = data.substring("data:".length, data.indexOf(";"));
                    const chars = atob(data.substring(data.indexOf(",") + 1));
                    const byteArray = new Uint8Array(chars.length);
                    for (let i = 0; i < byteArray.length; i++) {
                        byteArray[i] = chars.charCodeAt(i);
                    }
                    this.blob = new Blob([byteArray], {type: contentType});
                    this.blobUrl = URL.createObjectURL(this.blob);
                } else if (observer !== undefined && observer.urlError !== undefined) {
                    observer.urlError(1, "No key '" + key + "' in localStorage");
                }
            } else if (observer !== undefined && observer.urlError !== undefined) {
                observer.urlError(1, url + " not a local storage url");
            }
        }
        if (observer !== undefined
                && observer.blobReady !== undefined
                && this.blob != null) {
            observer.blobReady(this.blob);
        }
        return this.blob;
    }
}
