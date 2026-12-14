/*
 * Converted from Sweet Home 3D JS 7.5.2's DefaultTexturesCatalog.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * Default textures catalog read through resources referenced by <code>preferences</code> or
 * from <code>texturesCatalogUrls</code> if created with two parameters.
 * Adapted from DefaultTexturesCatalog.java
 * @author Emmanuel Puybaret
 */
class DefaultTexturesCatalog extends TexturesCatalog {
    /**
     * Creates a default textures catalog read through the resources referenced by <code>preferences</code>.
     */
    public constructor(preferences: UserPreferences);
    /**
     * Creates a default textures catalog read from the resources in <code>texturesCatalogUrls</code>, the URLs of their JSON files.
     * Image URLs will be built from <code>texturesResourcesUrlBase</code>.
     */
    public constructor(texturesCatalogUrls: string[] | null, texturesResourcesUrlBase: string | null);
    public constructor(preferencesOrUrls: UserPreferences | string[] | null, texturesResourcesUrlBase: string | null = null) {
        super();
        const identifiedTextures: string[] = [];
        if (DefaultTexturesCatalog.isUrls(preferencesOrUrls)) {
            // Two parameters: texturesCatalogUrls, texturesResourcesUrlBase
            const texturesCatalogUrls = preferencesOrUrls ?? [];
            for (let i = 0; i < texturesCatalogUrls.length; i++) {
                const catalogUrl = texturesCatalogUrls[i];
                const resourceBundles = CoreTools.loadResourceBundles(
                    catalogUrl.substring(0, catalogUrl.lastIndexOf(".json")), Locales.getDefault());
                this.readTextures(resourceBundles, texturesResourcesUrlBase, identifiedTextures);
            }
        } else {
            // One parameter: preferences
            this.readTextures(preferencesOrUrls.getResourceBundles("DefaultTexturesCatalog"), null, identifiedTextures);
        }
    }

    /**
     * Returns <code>true</code> if the first argument of the constructor is the list of catalogue URLs (or none), not the preferences.
     */
    private static isUrls(preferencesOrUrls: UserPreferences | string[] | null): preferencesOrUrls is string[] | null {
        return preferencesOrUrls == null || Array.isArray(preferencesOrUrls);
    }

    /**
     * Returns the textures libraries at initialization: none, the page loads no plug-in library.
     */
    public getLibraries(): Library[] {
        return [];
    }

    /**
     * Reads each texture described in <code>resource</code> bundle.
     * Resources described in texture properties will be loaded relative to <code>texturesResourcesUrlBase</code>
     * if it isn't <code>null</code>.
     */
    private readTextures(resource: ResourceBundleTools.Bundles, texturesResourcesUrlBase: string | null, identifiedTextures: string[]): void {
        let index = 0;
        while (true) {
            // Ignore texture with a key ignored# set at true
            const ignored = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey("ignored", ++index));
            if (ignored == null || !ResourceBundleTools.parseBoolean(ignored)) {
                const texture = ignored == null ? this.readTexture(resource, index, texturesResourcesUrlBase) : null;
                if (texture == null) {
                    // Read textures until no data is found at current index
                    break;
                } else {
                    const id = texture.getId();
                    if (id != null) {
                        // Take into account only textures that have an ID
                        if (identifiedTextures.indexOf(id) !== -1) {
                            continue;
                        }
                        identifiedTextures.push(id);
                    }
                    this.add(this.readTexturesCategory(resource, index), texture);
                }
            } else {
                // Read image content to store its digest if it exists
                this.getContent(resource, index, texturesResourcesUrlBase, true);
            }
        }
    }

    /**
     * Returns the texture at the given <code>index</code> of a
     * localized <code>resource</code> bundle.
     * @param resource a resource bundle
     * @param index the index of the read texture
     * @param texturesResourcesUrlBase the URL used as a base to build the URL to texture resources
     * @return the read texture or <code>null</code> if the texture at the given index doesn't exist.
     * @throws IllegalArgumentError if mandatory keys are not defined.
     */
    protected readTexture(resource: ResourceBundleTools.Bundles, index: number, texturesResourcesUrlBase: string | null): CatalogTexture | null {
        const name = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.NAME, index));
        if (name == null) {
            // Return null if key name# doesn't exist
            return null;
        }
        const image = this.getContent(resource, index, texturesResourcesUrlBase, false);
        const width = Floats.parseFloat(CoreTools.getStringFromKey(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.WIDTH, index)));
        const height = Floats.parseFloat(CoreTools.getStringFromKey(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.HEIGHT, index)));
        const creator = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.CREATOR, index));
        const id = ResourceBundleTools.getOptionalString(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.ID, index));
        return new CatalogTexture(id, name, image, width, height, creator);
    }

    /**
     * Returns the category of a texture at the given <code>index</code> of a
     * localized <code>resource</code> bundle.
     * @throws IllegalArgumentError if mandatory keys are not defined.
     */
    protected readTexturesCategory(resource: ResourceBundleTools.Bundles, index: number): TexturesCategory {
        const category = CoreTools.getStringFromKey(resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.CATEGORY, index));
        return new TexturesCategory(category);
    }

    /**
     * Returns the content of the image of the texture at the given <code>index</code>, from the resource file or URL value of its key,
     * and stores its digest if the texture gives one.
     * @param resourceUrlBase the URL used as a base to build the URL to the content file
     * @param optional if <code>true</code> a missing key gives <code>null</code>
     */
    private getContent(resource: ResourceBundleTools.Bundles, index: number, resourceUrlBase: string | null, optional: true): URLContent | null;
    private getContent(resource: ResourceBundleTools.Bundles, index: number, resourceUrlBase: string | null, optional: false): URLContent;
    private getContent(resource: ResourceBundleTools.Bundles, index: number, resourceUrlBase: string | null,
                       optional: boolean): URLContent | null {
        const key = ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.IMAGE, index);
        const contentFile = optional ? ResourceBundleTools.getOptionalString(resource, key) : CoreTools.getStringFromKey(resource, key);
        if (contentFile == null) {
            return null;
        }
        const content = URLContent.fromURL(resourceUrlBase != null ? resourceUrlBase + contentFile : contentFile);
        const contentDigest = ResourceBundleTools.getOptionalString(
            resource, ResourceBundleTools.getKey(DefaultTexturesCatalog.PropertyKey.IMAGE_DIGEST, index));
        if (contentDigest != null && contentDigest.length > 0) {
            ContentDigestManager.getInstance().setContentDigest(content, contentDigest);
        }
        return content;
    }
}

namespace DefaultTexturesCatalog {
    /**
     * The keys of the properties values read in bundles.
     */
    export enum PropertyKey {
        /**
         * The key for the ID of a texture (optional).
         * Two textures read in a textures catalog can't have the same ID
         * and the second one will be ignored.
         */
        ID = "id",
        /**
         * The key for the name of a texture (mandatory).
         */
        NAME = "name",
        /**
         * The key for the category's name of a texture (mandatory).
         * A new category with this name will be created if it doesn't exist.
         */
        CATEGORY = "category",
        /**
         * The key for the image file of a texture (mandatory).
         * This image file can be either the path to an image relative to classpath
         * or an absolute URL. It should be encoded in application/x-www-form-urlencoded
         * format if needed.
         */
        IMAGE = "image",
        /**
         * The key for the SHA-1 digest of the image file of a texture (optional).
         * This property is used to compare faster catalog resources with the ones of a read home,
         * and should be encoded in Base64.
         */
        IMAGE_DIGEST = "imageDigest",
        /**
         * The key for the width in centimeters of a texture (mandatory).
         */
        WIDTH = "width",
        /**
         * The key for the height in centimeters of a texture (mandatory).
         */
        HEIGHT = "height",
        /**
         * The key for the creator of a texture (optional).
         */
        CREATOR = "creator"
    }
}
