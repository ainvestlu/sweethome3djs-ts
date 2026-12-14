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
 * Content read from the URL of a <code>Blob</code> instance.
 * Note that this class may also handle a <code>File</code> instance which is a sub type of <code>Blob</code>.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class BlobURLContent extends LocalURLContent {
    public static readonly __class: string = "com.eteks.sweethome3d.tools.BlobURLContent";
    public static readonly __interfaces: string[] = [
        "com.eteks.sweethome3d.model.Content"
    ];

    public static readonly BLOB_PREFIX: string = "blob:";

    private readonly blob: Blob;

    /**
     * @param blob the blob read by this content
     */
    public constructor(blob: Blob) {
        super(URL.createObjectURL(blob));
        this.blob = blob;
    }

    /**
     * Returns an instance of <code>BlobURLContent</code> for the given <code>blob</code>.
     */
    public static fromBlob(blob: Blob): BlobURLContent {
        // Check blob content is in cache
        for (const url in URLContent.urlContents) {
            const cached = URLContent.urlContents[url];
            if (cached instanceof BlobURLContent
                    && cached.blob === blob) {
                return cached;
            }
        }
        const content = new BlobURLContent(blob);
        URLContent.urlContents[content.getURL()] = content;
        return content;
    }

    /**
     * Generates a BlobURLContent instance from an image.
     * @param image the image to be used as content source
     * @param imageType resulting image blob mime type
     * @param observer callback called when content is ready, with content instance as only parameter
     */
    public static fromImage(image: HTMLImageElement, imageType: string, observer: (content: BlobURLContent) => void): void {
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (context == null) {
            throw new TypeError("The canvas has no 2D context");
        }
        canvas.width = image.width;
        canvas.height = image.height;
        context.drawImage(image, 0, 0, image.width, image.height);
        canvas.toBlob((blob: Blob | null): void => {
            if (blob == null) {
                throw new TypeError("The canvas has no blob");
            }
            observer(BlobURLContent.fromBlob(blob));
        }, imageType, 0.7);
    }

    /**
     * Retrieves asynchronously an URL of this content usable for JavaScript functions with URL paramater.
     * @param observer observer which <code>urlReady</code> function will be called once URL is available.
     */
    public getStreamURL(observer: StreamURLObserver): void {
        observer.urlReady(this.getURL());
    }

    /**
     * Returns the blob stored by this content, possibly asynchronously if <code>observer</code> parameter is given.
     * @param observer optional observer which blobReady function will be called asynchronously once blob is available.
     * @return blob content
     */
    public getBlob(observer?: BlobObserver): Blob {
        if (observer !== undefined) {
            observer.blobReady(this.blob);
        }
        return this.blob;
    }
}
