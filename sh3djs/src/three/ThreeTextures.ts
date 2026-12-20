/*
 * ThreeTextures.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the textures of the 3D drawing, which HTMLCanvas3D.js made with WebGL calls (prepareTexture, bindTexture),
 * as Three.js textures.
 */

/**
 * The Three.js textures of the images that appearances show: one texture for an image (two images with the same URL are one), a clone of it for each
 * texture transformation, which shares the image, counted by use and disposed at the last one.
 */
class ThreeTextures {
    private readonly repaint: () => void;
    private entries: ThreeTextures.Entry[] = [];
    private loadingCount = 0;

    /**
     * Creates the textures of a drawing, which asks <code>repaint</code> once each time an image that was loading is ready.
     */
    public constructor(repaint: () => void) {
        this.repaint = repaint;
    }

    /**
     * Returns the texture of <code>image</code> (the transformation is that of a texture, a 3 x 3 matrix in the column-major order of the page's matrices).
     * Each call must be paired with a {@link #release(Texture)}.
     */
    public acquire(image: Appearance3D.TextureImage, transform: ArrayLike<number> | undefined): ThreeTypes.Texture {
        let entry = this.entryOf(image);
        if (entry == null) {
            entry = this.createEntry(image);
        }
        for (let i = 0; i < entry.uses.length; i++) {
            if (ThreeTextures.sameTransform(entry.uses[i].transform, transform)) {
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
        texture.minFilter = Three.LinearMipmapNearestFilter;
        texture.flipY = true;
        texture.colorSpace = Three.NoColorSpace;
        texture.matrixAutoUpdate = false;
        if (transform !== undefined) {
            texture.matrix.fromArray(transform);
        }
        if (entry.image.width !== 0) {
            texture.needsUpdate = true;
        } else {
            // A clone is marked to be uploaded, an image with no width cannot be: it is uploaded when it loads, if it does
            texture.version = 0;
        }
        entry.uses.push({texture: texture, transform: transform === undefined ? null : Array.prototype.slice.call(transform), count: 1});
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
     * Returns <code>true</code> if every image that textures show is ready to be drawn (an image without a source is: it never will be more).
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
        const entry: ThreeTextures.Entry = {image: image, uses: [], loading: false, onload: null};
        this.entries.push(entry);
        if (image.width === 0 && ThreeTextures.sourceOf(image) !== "") {
            // The image is still loading: its textures are uploaded once it is there
            entry.loading = true;
            this.loadingCount++;
            const onload = (): void => {
                image.removeEventListener("load", onload);
                entry.onload = null;
                entry.loading = false;
                this.loadingCount--;
                for (let i = 0; i < entry.uses.length; i++) {
                    entry.uses[i].texture.needsUpdate = true;
                }
                this.repaint();
            };
            entry.onload = onload;
            image.addEventListener("load", onload);
        }
        return entry;
    }

    private forget(entry: ThreeTextures.Entry): void {
        if (entry.onload != null) {
            entry.image.removeEventListener("load", entry.onload);
            entry.onload = null;
            entry.loading = false;
            this.loadingCount--;
        }
    }

    private static urlOf(image: Appearance3D.TextureImage): string | undefined {
        return "url" in image ? image.url : undefined;
    }

    private static sourceOf(image: Appearance3D.TextureImage): string {
        return "src" in image ? image.src : "";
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
    /** One use of an image with a transformation: its texture and how many times it was acquired. */
    export interface Use {
        texture: ThreeTypes.Texture;
        transform: number[] | null;
        count: number;
    }

    /** What the textures keep of an image: the textures made from it, and the listener that waits for it while it loads. */
    export interface Entry {
        image: Appearance3D.TextureImage;
        uses: Use[];
        loading: boolean;
        onload: (() => void) | null;
    }
}
