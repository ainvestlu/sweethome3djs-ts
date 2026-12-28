/*
 * SurfaceRelief.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the relief and the shine of the Poly Haven textures, their normal and roughness maps, on any surface of the home
 * (docs/superpowers/specs/2026-12-27-realistic-materials-design.md; it began as the relief of the natural ground alone, the lighting design, section 10).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The normal and roughness maps of the textures of one home's view, by catalogue id: two files beside the colour map of that id in the page's textures catalogue,
 * loaded once, the first time a surface shows the texture. The id finds them, not the image a surface shows, so a home read from its own zip or from a host keeps
 * its relief.
 */
class SurfaceRelief {
    /** What is known of each id asked for: its two images as they come, its maps once both are there. */
    private readonly records = new Map<string, SurfaceRelief.Loading>();
    private readonly catalog: TexturesCatalog | null;
    private readonly loaded: (id: string) => void;

    /** Makes the relief of a view; <code>loaded</code> is told the id of a texture once its two maps are there. */
    public constructor(catalog: TexturesCatalog | null, loaded: (id: string) => void) {
        this.catalog = catalog;
        this.loaded = loaded;
    }

    /**
     * Returns the maps of the texture of catalogue id <code>id</code>: <code>null</code> when it has none, while they load (the first call asks for them), or when one
     * of them could not be loaded.
     */
    public mapsOf(id: string): SurfaceRelief.Maps | null {
        const known = this.records.get(id);
        if (known !== undefined) {
            return known.maps;
        }
        const loading: SurfaceRelief.Loading = {normal: null, roughness: null, maps: null};
        this.records.set(id, loading);
        const urls = SurfaceRelief.urlsOf(id, this.catalog);
        if (urls != null) {
            const done = (): void => {
                // a map that failed stays null: the texture then has no maps, and they are not asked again
                if (loading.normal != null && loading.roughness != null) {
                    loading.maps = {normal: loading.normal, roughness: loading.roughness};
                    this.loaded(id);
                }
            };
            SurfaceRelief.load(urls.normal, (image: TextureManager.TextureImage | null): void => {
                loading.normal = image;
                done();
            });
            SurfaceRelief.load(urls.roughness, (image: TextureManager.TextureImage | null): void => {
                loading.roughness = image;
                done();
            });
        }
        return loading.maps;
    }

    /**
     * Returns the URLs of the maps of the texture <code>id</code> of <code>catalog</code>, <code>null</code> when it is not a Poly Haven or ambientCG texture of the catalogue whose
     * image is a file: <code>oak.jpg</code> has <code>oak-normal.jpg</code> and <code>oak-roughness.jpg</code>.
     */
    public static urlsOf(id: string, catalog: TexturesCatalog | null): SurfaceRelief.Urls | null {
        const parts = catalog != null && SurfaceRelief.LIBRARIES.test(id) ? /^(.*)(\.[^./]+)$/.exec(SurfaceRelief.imageUrlOf(id, catalog)) : null;
        return parts != null ? {normal: parts[1] + "-normal" + parts[2], roughness: parts[1] + "-roughness" + parts[2]} : null;
    }

    /** Returns the URL of the image of the texture <code>id</code> of <code>catalog</code>, or an empty string when none has it or its image has no URL. */
    private static imageUrlOf(id: string, catalog: TexturesCatalog): string {
        for (const category of catalog.getCategories()) {
            for (const texture of category.getTextures()) {
                const image = texture.getImage();
                if (texture.getId() === id && image instanceof URLContent) {
                    return image.getURL();
                }
            }
        }
        return "";
    }
}

namespace SurfaceRelief {
    /** What the catalogue ids of the textures that have maps begin with. */
    export const LIBRARIES = /^(polyhaven|ambientcg)#/;

    /**
     * Loads the image at <code>url</code> and tells <code>done</code> with it, or with <code>null</code> when it cannot be loaded: through the page's texture manager
     * (replaced by the unit tests).
     */
    export let load = (url: string, done: (image: TextureManager.TextureImage | null) => void): void => {
        TextureManager.getInstance().loadTexture(URLContent.fromURL(url), {
            textureUpdated: (image: TextureManager.TextureImage): void => {
                done(image);
            },
            textureError: (): void => {
                done(null);
            }
        });
    };

    /** The URLs of the two maps of a texture. */
    export interface Urls {
        normal: string;
        roughness: string;
    }

    /** The loaded maps of a texture. */
    export interface Maps {
        normal: Appearance3D.TextureImage;
        roughness: Appearance3D.TextureImage;
    }

    /** The maps of an id: each image once it is there (<code>null</code> while it loads, or for good when it failed), and the maps once both are there. */
    export interface Loading {
        normal: TextureManager.TextureImage | null;
        roughness: TextureManager.TextureImage | null;
        maps: Maps | null;
    }
}
