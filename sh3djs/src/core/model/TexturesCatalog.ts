/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * Textures catalog.
 * @author Emmanuel Puybaret
 * @class
 */
class TexturesCatalog {
    /*private*/ categories: Array<TexturesCategory>;

    /*private*/ texturesChangeSupport: CollectionChangeSupport<CatalogTexture>;

    /*private*/ texturesListenerWrappers: Array<{ listener: any, wrapper: CollectionListener<CatalogTexture>, count: number }>;

    /**
     * Returns the categories list sorted by name.
     * @return {TexturesCategory[]} a list of categories.
     */
    public getCategories(): Array<TexturesCategory> {
        return /* unmodifiableList */this.categories.slice(0);
    }

    /**
     * Returns the count of categories in this catalog.
     * @return {number}
     */
    public getCategoriesCount(): number {
        return /* size */(<number>this.categories.length);
    }

    /**
     * Returns the category at a given <code>index</code>.
     * @param {number} index
     * @return {TexturesCategory}
     */
    public getCategory(index: number): TexturesCategory {
        return /* get */this.categories[Objects.checkIndex(index, this.categories.length)];
    }

    /**
     * Adds the texture <code>listener</code> in parameter to this catalog.
     * @param {Object} listener
     */
    public addTexturesListener(listener: CollectionListener<CatalogTexture>) {
        this.texturesChangeSupport.addCollectionListener(this.texturesListenerFunction(listener, true));
    }

    /**
     * Removes the texture <code>listener</code> in parameter from this catalog.
     * @param {Object} listener
     */
    public removeTexturesListener(listener: CollectionListener<CatalogTexture>) {
        const listenerFunction = this.texturesListenerFunction(listener, false);
        if (listenerFunction !== undefined) {
            this.texturesChangeSupport.removeCollectionListener(listenerFunction);
        }
    }

    /**
     * Returns the function given to the change support for <code>listener</code>: a function or null as it is, and for a listener
     * object (Java's CollectionListener) the same function at each call while the object is added, so that removing the object
     * removes what adding it added (docs/FORK.md, defect 28).
     * @private
     */
    /*private*/ texturesListenerFunction(listener: any, adding: boolean): CollectionListener<CatalogTexture> {
        if (listener == null || typeof listener === 'function') {
            return listener;
        }
        const wrappers = this.texturesListenerWrappers;
        let index = 0;
        while (index < wrappers.length && wrappers[index].listener !== listener) {
            index++;
        }
        if (index === wrappers.length) {
            if (!adding) {
                return undefined; // never added: nothing to remove (a null added before stays)
            }
            wrappers.push({ listener: listener, wrapper: (ev: CollectionEvent<CatalogTexture>) => listener.collectionChanged(ev), count: 0 });
        }
        const entry = wrappers[index];
        entry.count += adding ? 1 : -1;
        if (entry.count === 0) {
            wrappers.splice(index, 1);
        }
        return entry.wrapper;
    }

    /**
     * Adds <code>texture</code> of a given <code>category</code> to this catalog.
     * Once the <code>texture</code> is added, texture listeners added to this catalog will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged} notification.
     * @param {TexturesCategory} category the category of the texture.
     * @param {CatalogTexture} texture  a texture.
     */
    public add(category: TexturesCategory, texture: CatalogTexture) {
        const index: number = Collections.binarySearch(this.categories, category);
        if (index < 0){
            category = new TexturesCategory(category.getName());
            /* add */this.categories.splice(-index - 1, 0, category);
        } else {
            category = /* get */this.categories[index];
        }
        category.add(texture);
        this.texturesChangeSupport.fireCollectionChanged(texture, category.getIndexOfTexture(texture), CollectionEvent.Type.ADD);
    }

    /**
     * Deletes the <code>texture</code> from this catalog.
     * If then texture category is empty, it will be removed from the categories of this catalog.
     * Once the <code>texture</code> is deleted, texture listeners added to this catalog will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged} notification.
     * @param {CatalogTexture} texture a texture.
     */
    public delete(texture: CatalogTexture) {
        const category: TexturesCategory = texture.getCategory();
        if (category != null){
            const textureIndex: number = category.getIndexOfTexture(texture);
            if (textureIndex >= 0){
                category.delete(texture);
                if (category.getTexturesCount() === 0){
                    this.categories = <any>(this.categories.slice(0));
                    // Java: categories.remove(category), List.remove(Object): the first category equal to it (same name, TexturesCategory.equals)
                    for (let i = 0; i < this.categories.length; i++) {
                        if (category.equals(this.categories[i])) {
                            this.categories.splice(i, 1);
                            break;
                        }
                    }
                }
                this.texturesChangeSupport.fireCollectionChanged(texture, textureIndex, CollectionEvent.Type.DELETE);
                return;
            }
        }
        throw new IllegalArgumentException("catalog doesn\'t contain texture " + texture.getName());
    }

    constructor() {
        this.categories = <any>([]);
        this.texturesChangeSupport = <any>(new CollectionChangeSupport<CatalogTexture>(this));
        this.texturesListenerWrappers = [];
    }
}
TexturesCatalog["__class"] = "com.eteks.sweethome3d.model.TexturesCatalog";


