/*
 * ThreeTextures.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the textures of the 3D drawing, which HTMLCanvas3D.js made with WebGL calls (prepareTexture, bindTexture),
 * as Three.js textures.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The Three.js textures of the images that appearances show: one texture for an image (two images with the same URL are one), a clone of it for each
 * texture transformation, which shares the image, counted by use and disposed at the last one.
 */
class ThreeTextures {
    private readonly repaint: () => void;
    private readonly anisotropy: () => number;
    private entries: ThreeTextures.Entry[] = [];
    private loadingCount = 0;
    private loadListener: ((texture: ThreeTypes.Texture) => void) | null = null;

    /**
     * Creates the textures of a drawing, which asks <code>repaint</code> once each time an image that was loading is ready. A texture is filtered
     * anisotropically at the level <code>anisotropy</code> gives when it is made (1: none).
     */
    public constructor(repaint: () => void, anisotropy: () => number = (): number => 1) {
        this.repaint = repaint;
        this.anisotropy = anisotropy;
    }

    /**
     * Returns the texture of <code>image</code> (the transformation is that of a texture, a 3 x 3 matrix in the column-major order of the page's matrices), in sRGB,
     * or linear when <code>linear</code> is true (an image that holds data, not colours: the normal and roughness maps of the natural ground, the lighting design,
     * section 10). Each call must be paired with a {@link #release(Texture)}.
     */
    public acquire(image: Appearance3D.TextureImage, transform: ArrayLike<number> | undefined, linear = false): ThreeTypes.Texture {
        let entry = this.entryOf(image);
        if (entry == null) {
            entry = this.createEntry(image);
        }
        for (let i = 0; i < entry.uses.length; i++) {
            if (entry.uses[i].linear === linear && ThreeTextures.sameTransform(entry.uses[i].transform, transform)) {
                entry.uses[i].count++;
                return entry.uses[i].texture;
            }
        }
        const texture = entry.uses.length === 0
            ? new Three.Texture(entry.image)
            : entry.uses[0].texture.clone();
        texture.wrapS = Three.RepeatWrapping;
        texture.wrapT = Three.RepeatWrapping;
        texture.magFilter = Three.LinearFilter;
        texture.minFilter = Three.LinearMipmapLinearFilter;
        texture.anisotropy = this.anisotropy();
        texture.flipY = true;
        texture.colorSpace = linear ? Three.NoColorSpace : Three.SRGBColorSpace;
        texture.matrixAutoUpdate = false;
        if (transform !== undefined) {
            texture.matrix.fromArray(transform);
        } else {
            // A clone has the matrix of the texture it was made from
            texture.matrix.identity();
        }
        if (entry.image.width !== 0) {
            texture.needsUpdate = true;
        } else {
            // A clone is marked to be uploaded, an image with no width cannot be: it is uploaded when it loads, if it does
            texture.version = 0;
        }
        entry.uses.push({texture: texture, transform: transform === undefined ? null : Array.prototype.slice.call(transform), linear: linear, count: 1});
        return texture;
    }

    /**
     * Ends one use of <code>texture</code>: the last one disposes it, and the last use of the image forgets the image.
     */
    public release(texture: ThreeTypes.Texture): void {
        for (let i = 0; i < this.entries.length; i++) {
            const entry = this.entries[i];
            for (let j = 0; j < entry.uses.length; j++) {
                if (entry.uses[j].texture === texture) {
                    if (--entry.uses[j].count === 0) {
                        texture.dispose();
                        entry.uses.splice(j, 1);
                        if (entry.uses.length === 0) {
                            this.forget(entry);
                            this.entries.splice(i, 1);
                        }
                    }
                    return;
                }
            }
        }
    }

    /**
     * Sets the function told with each texture of an image that was loading, when the image is there (before the repaint is asked).
     */
    public setLoadListener(listener: ((texture: ThreeTypes.Texture) => void) | null): void {
        this.loadListener = listener;
    }

    /**
     * Returns <code>false</code> while the image of <code>texture</code> is loading: a shape that shows it is then drawn with its colour, as the base did
     * (HTMLCanvas3D.js 1266-1269, 1320-1322), the texture being empty.
     */
    public isReady(texture: ThreeTypes.Texture): boolean {
        for (const entry of this.entries) {
            for (const use of entry.uses) {
                if (use.texture === texture) {
                    return !entry.loading && !entry.failed;
                }
            }
        }
        return true;
    }

    /**
     * Returns <code>true</code> if <code>texture</code> is a cutout (the lighting design, section 5.2; ruling L-R): its image, which the texture manager marked
     * transparent, has a binary alpha, 95 % of its alpha values below 0.1 or above 0.9, measured once per image on a 64 x 64 copy of it. An image not marked
     * transparent is not one (ruling P-F24: it is not measured), nor an image still loading (measured once it is there), nor one the page may not read back
     * (a canvas the browser refuses to read).
     */
    public isCutout(texture: ThreeTypes.Texture): boolean {
        for (const entry of this.entries) {
            for (const use of entry.uses) {
                if (use.texture === texture) {
                    if (entry.loading || !("transparent" in entry.image && entry.image.transparent === true)) {
                        return false;
                    }
                    if (entry.cutout == null) {
                        entry.cutout = ThreeTextures.measureCutout(entry.image);
                    }
                    return entry.cutout;
                }
            }
        }
        return false;
    }

    /** The side of the copy of an image whose alpha values are measured. */
    public static readonly CUTOUT_SIZE: number = 64;

    /**
     * Returns <code>true</code> if 95 % of the alpha values of a 64 x 64 copy of <code>image</code> are below 0.1 or above 0.9 (of 255: below 25.5 or above 229.5),
     * <code>false</code> when the copy cannot be made or read.
     */
    private static measureCutout(image: Appearance3D.TextureImage): boolean {
        const size = ThreeTextures.CUTOUT_SIZE;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext("2d");
        if (context == null) {
            return false;
        }
        let alpha: Uint8ClampedArray;
        try {
            context.drawImage(image, 0, 0, size, size);
            alpha = context.getImageData(0, 0, size, size).data;
        } catch (ex) {
            // an image of another origin taints the canvas, which then refuses to be read
            return false;
        }
        let binary = 0;
        for (let i = 3; i < alpha.length; i += 4) {
            if (alpha[i] < 25.5 || alpha[i] > 229.5) {
                binary++;
            }
        }
        return binary >= 0.95 * size * size;
    }

    /**
     * Returns <code>true</code> if every image that textures show is ready to be drawn.
     */
    public isLoadingCompleted(): boolean {
        return this.loadingCount === 0;
    }

    /**
     * Disposes every texture and stops waiting for the images that are loading.
     */
    public dispose(): void {
        for (let i = 0; i < this.entries.length; i++) {
            for (let j = 0; j < this.entries[i].uses.length; j++) {
                this.entries[i].uses[j].texture.dispose();
            }
            this.forget(this.entries[i]);
        }
        this.entries = [];
    }

    private entryOf(image: Appearance3D.TextureImage): ThreeTextures.Entry | null {
        const url = ThreeTextures.urlOf(image);
        for (let i = 0; i < this.entries.length; i++) {
            const entry = this.entries[i];
            if (url !== undefined ? ThreeTextures.urlOf(entry.image) === url : entry.image === image) {
                return entry;
            }
        }
        return null;
    }

    private createEntry(image: Appearance3D.TextureImage): ThreeTextures.Entry {
        const entry: ThreeTextures.Entry = {image: image, uses: [], loading: false, failed: false, waiting: null, cutout: null};
        this.entries.push(entry);
        if (image.width === 0 && ThreeTextures.hasFailed(image)) {
            // An image whose decode already failed (the model cache hands the same image to every later scene, and its `error` fired once, for the first): no event will come, it is ended at once, with no texture (defect 867)
            entry.failed = true;
        } else if (image.width === 0) {
            // The image is still loading (or has no source yet: ModelLoader gives the image to the appearance, then its source): its textures are uploaded once it is there
            entry.loading = true;
            this.loadingCount++;
            const onload = (): void => {
                this.stopWaiting(entry, onload, onerror);
                for (let i = 0; i < entry.uses.length; i++) {
                    entry.uses[i].texture.needsUpdate = true;
                }
                if (this.loadListener != null) {
                    for (let i = 0; i < entry.uses.length; i++) {
                        this.loadListener(entry.uses[i].texture);
                    }
                }
                this.repaint();
            };
            // An image that fails to decode ends the wait too (defect 867): its textures stay empty, as those of an image that has no pixels, and nothing waits for it for ever
            const onerror = (): void => {
                entry.failed = true;
                this.stopWaiting(entry, onload, onerror);
            };
            entry.waiting = {onload: onload, onerror: onerror};
            image.addEventListener("load", onload);
            image.addEventListener("error", onerror);
        }
        return entry;
    }

    /** Stops waiting for the image of <code>entry</code> (it is loaded, or it failed), which was waited for with these two listeners. */
    private stopWaiting(entry: ThreeTextures.Entry, onload: () => void, onerror: () => void): void {
        entry.image.removeEventListener("load", onload);
        entry.image.removeEventListener("error", onerror);
        entry.waiting = null;
        entry.loading = false;
        this.loadingCount--;
    }

    private forget(entry: ThreeTextures.Entry): void {
        if (entry.waiting != null) {
            this.stopWaiting(entry, entry.waiting.onload, entry.waiting.onerror);
        }
    }

    /**
     * Whether the image has finished loading and holds no pixels: the browser's own state of a decode that failed (<code>complete</code> with a <code>naturalWidth</code> of 0), which every
     * scene that gets the image later can read, where an <code>error</code> event is seen only by the listeners of the moment. An image with no source yet is also <code>complete</code>
     * (ModelLoader gives the image to the appearance, then its source), so an empty <code>src</code> is not a failure.
     */
    private static hasFailed(image: Appearance3D.TextureImage): boolean {
        return "complete" in image && "naturalWidth" in image && image.src !== "" && image.complete && image.naturalWidth === 0;
    }

    private static urlOf(image: Appearance3D.TextureImage): string | undefined {
        return "url" in image ? image.url : undefined;
    }

    private static sameTransform(transform: number[] | null, other: ArrayLike<number> | undefined): boolean {
        if (transform == null || other === undefined) {
            return transform == null && other === undefined;
        }
        // A texture transformation is a 3 x 3 matrix
        for (let i = 0; i < 9; i++) {
            if (transform[i] !== other[i]) {
                return false;
            }
        }
        return true;
    }
}

namespace ThreeTextures {
    /** One use of an image with a transformation, in sRGB or linear: its texture and how many times it was acquired. */
    export interface Use {
        texture: ThreeTypes.Texture;
        transform: number[] | null;
        linear: boolean;
        count: number;
    }

    /** What the textures keep of an image: the textures made from it, the listener that waits for it while it loads, and whether it is a cutout. */
    export interface Entry {
        image: Appearance3D.TextureImage;
        uses: Use[];
        loading: boolean;
        /** Whether the image failed to decode: its textures are never shown (they were never uploaded) and nothing waits for it. */
        failed: boolean;
        /** The listeners of the image being waited for (<code>null</code> once it is there, or failed). */
        waiting: {onload: () => void; onerror: () => void} | null;
        /** Whether the image is a cutout, once measured. */
        cutout: boolean | null;
    }
}
