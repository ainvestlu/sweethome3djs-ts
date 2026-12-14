/*
 * Converted from Sweet Home 3D JS 7.5.2's CoreTools.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * CoreTools.js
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
 * Utilities for images.
 * @author Louis Grignon
 */
namespace ImageTools {
    /**
     * Returns the 2D context of a canvas.
     */
    function context2D(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
        const context = canvas.getContext("2d");
        if (context == null) {
            throw new TypeError("The canvas has no 2D context");
        }
        return context;
    }

    /**
     * @param image
     * @return true if image has alpha channel
     */
    export function isImageWithAlpha(image: HTMLImageElement): boolean {
        const canvas = document.createElement("canvas");
        const context = context2D(canvas);
        canvas.width = image.width;
        canvas.height = image.height;
        context.drawImage(image, 0, 0, image.width, image.height);
        const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let hasAlphaPixels = false;
        for (let i = 3, n = data.length; i < n; i += 4) {
            if (data[i] < 255) {
                hasAlphaPixels = true;
                break;
            }
        }
        return hasAlphaPixels;
    }

    /**
     * @param image
     * @param targetWidth
     * @param targetHeight
     * @param onsuccess called when resize succeeded, with resized image as a parameter
     * @param imageType target image mime type, defaults to image/png
     */
    export function resize(image: HTMLImageElement, targetWidth: number, targetHeight: number, onsuccess: (resizedImage: HTMLImageElement) => void, imageType?: string): void {
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        context2D(canvas).drawImage(image, 0, 0, targetWidth, targetHeight);

        const resizedImage = new Image();
        resizedImage.addEventListener("load", () => {
            onsuccess(resizedImage);
        });
        resizedImage.src = canvas.toDataURL(imageType !== undefined && imageType !== "" ? imageType : "image/png");
    }
}
