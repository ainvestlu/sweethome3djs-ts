/*
 * BackendImageEncoder.ts
 *
 * Written for sweethome3djs-ts (2026-12-25, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, no Java original): the browser's half of the backend recorder, kept
 * out of BackendHomeRecorder.ts so that file holds no DOM. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the texture wizard's choice of PNG or JPEG).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * Re-encodes an image the backend has no kind for (GIF, BMP, WebP...) through a canvas, as the texture wizard does for an image it imports: PNG when the image has
 * transparent pixels, JPEG when it is opaque. Tested by tests/unit/page/BackendHomeRecorder.test.mjs.
 */
namespace BackendImageEncoder {
    const JPEG_QUALITY = 0.92;

    /**
     * Calls <code>done</code> with the PNG or JPEG bytes of the image <code>bytes</code> hold, or null when the browser can't decode them (or has no canvas to draw them on).
     */
    export function encode(bytes: Uint8Array, done: (encoded: Uint8Array | null) => void): void {
        const url = URL.createObjectURL(new Blob([bytes]));
        const finish = (encoded: Uint8Array | null): void => {
            URL.revokeObjectURL(url);
            done(encoded);
        };
        const image = new Image();
        image.addEventListener("error", (): void => finish(null));
        image.addEventListener("load", (): void => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            if (context == null) {
                finish(null);
                return;
            }
            canvas.width = image.width;
            canvas.height = image.height;
            context.drawImage(image, 0, 0, image.width, image.height);
            const type = ImageTools.isImageWithAlpha(image) ? "image/png" : "image/jpeg";
            canvas.toBlob((blob: Blob | null): void => {
                if (blob == null) {
                    finish(null);
                } else {
                    blob.arrayBuffer().then((buffer: ArrayBuffer): void => finish(new Uint8Array(buffer)), (): void => finish(null));
                }
            }, type, JPEG_QUALITY);
        });
        image.src = url;
    }
}
