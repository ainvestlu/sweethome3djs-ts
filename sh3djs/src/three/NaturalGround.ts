/*
 * NaturalGround.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the relief of the natural ground textures, their normal and roughness maps (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 10, ruling L-P; the controller's rulings P-F22 and T5-D of the lighting plan: the maps are found by
 * catalogue id, in the folder of that id's colour map in the loaded textures catalogue).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The normal and roughness maps of the ground of one home's view: when the home's ground texture is one of the natural textures (by its catalogue id,
 * {@link NaturalGround.NATURAL_GROUND}), its two maps, files beside its colour map, are loaded once and given to the ground's material
 * (<code>ThreeMaterials.setGroundMaps</code>); any other ground, or maps that cannot be loaded, has none.
 */
class NaturalGround {
    /** The maps of each colour map asked for, by its URL. */
    private records: Record<string, NaturalGround.Loading> = {};
    /** The loaded textures catalogue, where the maps of an id are found ({@link NaturalGround.urlsOf}); <code>null</code> for none. */
    private readonly catalog: TexturesCatalog | null;

    /** Makes the maps of the grounds of a view; <code>catalog</code> is the page's textures catalogue (ruling T5-D). */
    public constructor(catalog: TexturesCatalog | null = null) {
        this.catalog = catalog;
    }

    /**
     * Returns the maps of the ground shown with <code>texture</code>: <code>null</code> when it is not a natural texture, while its maps load, or when one of them
     * could not be loaded. The first call for a colour map starts loading its two maps, and <code>loaded</code> is told once both are there.
     */
    public mapsOf(texture: HomeTexture | null, loaded: () => void): NaturalGround.Maps | null {
        // the maps of a colour map are asked once, so the catalogue is searched once (at every frame it was, the speed bench of the lighting plan's Task 6)
        const natural = NaturalGround.naturalOf(texture);
        const asked = natural != null ? this.records[natural.color] : undefined;
        if (asked !== undefined) {
            return asked.maps;
        }
        const urls = NaturalGround.urlsOf(texture, this.catalog);
        if (urls == null) {
            return null;
        }
        const loading: NaturalGround.Loading = {normal: null, roughness: null, maps: null};
        this.records[urls.color] = loading;
        const done = (): void => {
            // a map that failed stays null: the ground then has no maps, and they are not asked again
            if (loading.normal != null && loading.roughness != null) {
                loading.maps = {color: urls.color, normal: loading.normal, roughness: loading.roughness};
                loaded();
            }
        };
        NaturalGround.load(urls.normal, (image: TextureManager.TextureImage | null): void => {
            loading.normal = image;
            done();
        });
        NaturalGround.load(urls.roughness, (image: TextureManager.TextureImage | null): void => {
            loading.roughness = image;
            done();
        });
        return loading.maps;
    }

    /**
     * Returns the URLs of the colour map of <code>texture</code> and of its normal and roughness maps, or <code>null</code> when the texture is not a natural one or its
     * image has no URL. The maps are found by catalogue id (ruling T5-D, amending P-F22): the file names of {@link NaturalGround.NATURAL_GROUND} are resolved against
     * the folder of the colour map of the same id in <code>catalog</code> (the shipped <code>lib/resources/textures/natural/</code>), so that a home saved with its
     * contents, whose colour map is an entry of its own zip, keeps its relief; only when the catalogue does not hold the id (or there is none) against the folder of
     * the texture's own image.
     */
    public static urlsOf(texture: HomeTexture | null, catalog: TexturesCatalog | null = null): NaturalGround.Urls | null {
        const natural = NaturalGround.naturalOf(texture);
        if (natural == null) {
            return null;
        }
        const id = natural.id;
        const color = natural.color;
        const files = NaturalGround.NATURAL_GROUND[id];
        const shipped = catalog != null ? NaturalGround.catalogImageOf(catalog, id) : null;
        const base = shipped != null ? shipped : color;
        const folder = base.substring(0, base.lastIndexOf("/") + 1);
        return {color: color, normal: folder + files.normal, roughness: folder + files.roughness};
    }

    /** Returns the catalogue id and the URL of the colour map of <code>texture</code> when it is a natural texture whose image has a URL, else <code>null</code>. */
    private static naturalOf(texture: HomeTexture | null): {id: string; color: string} | null {
        const id = texture != null ? texture.getCatalogId() : null;
        const image = texture != null ? texture.getImage() : null;
        return id != null && Object.prototype.hasOwnProperty.call(NaturalGround.NATURAL_GROUND, id) && image instanceof URLContent ? {id: id, color: image.getURL()} : null;
    }

    /** Returns the URL of the image of the texture of <code>catalog</code> whose id is <code>id</code>, or <code>null</code> when none has it or its image has no URL. */
    private static catalogImageOf(catalog: TexturesCatalog, id: string): string | null {
        for (const category of catalog.getCategories()) {
            for (const texture of category.getTextures()) {
                const image = texture.getImage();
                if (texture.getId() === id && image instanceof URLContent) {
                    return image.getURL();
                }
            }
        }
        return null;
    }
}

namespace NaturalGround {
    /** The file names of the normal and roughness maps of a natural texture. */
    export interface Files {
        normal: string;
        roughness: string;
    }

    /**
     * The natural ground textures of <code>NaturalTexturesCatalog.json</code> by catalogue id, with the files of their maps, beside their colour maps in
     * <code>lib/resources/textures/natural/</code> (section 10).
     */
    export const NATURAL_GROUND: Record<string, Files> = {
        "polyhaven#leafy_grass": {normal: "grass-normal.jpg", roughness: "grass-roughness.jpg"},
        "polyhaven#gravel_floor": {normal: "gravel-normal.jpg", roughness: "gravel-roughness.jpg"},
        "polyhaven#dry_ground_01": {normal: "soil-normal.jpg", roughness: "soil-roughness.jpg"},
        "polyhaven#square_concrete_pavers": {normal: "paving-normal.jpg", roughness: "paving-roughness.jpg"},
        "polyhaven#wood_floor_deck": {normal: "decking-normal.jpg", roughness: "decking-roughness.jpg"}
    };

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

    /** The URLs of a natural texture's colour map and of its two maps. */
    export interface Urls extends Files {
        color: string;
    }

    /** The loaded maps of a natural ground: the URL of the colour map they go with, and their images. */
    export interface Maps {
        color: string;
        normal: Appearance3D.TextureImage;
        roughness: Appearance3D.TextureImage;
    }

    /** The maps of a colour map: each image once it is there (<code>null</code> while it loads, or for good when it failed), and the maps once both are there. */
    export interface Loading {
        normal: TextureManager.TextureImage | null;
        roughness: TextureManager.TextureImage | null;
        maps: Maps | null;
    }
}
