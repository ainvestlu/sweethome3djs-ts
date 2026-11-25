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
 */
class TexturesCatalog {
    public static readonly __class: string = "com.eteks.sweethome3d.model.TexturesCatalog";

    /** What a null texture listener stands for in the change support: Java keeps null in its list, and an event then throws. */
    private static readonly NULL_LISTENER: CollectionListener<CatalogTexture> = () => {
        throw new TypeError('Cannot invoke "CollectionListener.collectionChanged(CollectionEvent)" because "listener" is null');
    };

    private categories: TexturesCategory[] = [];

    private readonly texturesChangeSupport: CollectionChangeSupport<CatalogTexture> = new CollectionChangeSupport<CatalogTexture>(this);

    /**
     * The listener objects added (Java's CollectionListener, which page code may pass as an object), each with the one function the
     * change support holds for it while it is added, and the count of its additions (docs/FORK.md, defect 28).
     */
    private readonly listenerObjects: TexturesListenerEntry[] = [];

    /** Returns a copy of the categories list, sorted by name (Java: an unmodifiable view). */
    public getCategories(): TexturesCategory[] {
        return this.categories.slice(0);
    }

    /** Returns the count of categories in this catalog. */
    public getCategoriesCount(): number {
        return this.categories.length;
    }

    /**
     * Returns the category at a given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is out of range
     */
    public getCategory(index: number): TexturesCategory {
        return this.categories[Objects.checkIndex(index, this.categories.length)];
    }

    /** Adds the texture <code>listener</code> in parameter to this catalog. */
    public addTexturesListener(listener: CollectionListener<CatalogTexture> | TexturesListenerObject | null): void {
        let listenerFunction: CollectionListener<CatalogTexture>;
        if (listener == null) {
            listenerFunction = TexturesCatalog.NULL_LISTENER;
        } else if (typeof listener === 'function') {
            listenerFunction = listener;
        } else {
            let entry = this.findListenerObject(listener);
            if (entry == null) {
                const listenerObject = listener;
                entry = { listener: listenerObject, wrapper: (ev) => listenerObject.collectionChanged(ev), count: 0 };
                this.listenerObjects.push(entry);
            }
            entry.count++;
            listenerFunction = entry.wrapper;
        }
        this.texturesChangeSupport.addCollectionListener(listenerFunction);
    }

    /** Removes the texture <code>listener</code> in parameter from this catalog; a listener object never added is ignored. */
    public removeTexturesListener(listener: CollectionListener<CatalogTexture> | TexturesListenerObject | null): void {
        if (listener == null) {
            this.texturesChangeSupport.removeCollectionListener(TexturesCatalog.NULL_LISTENER);
        } else if (typeof listener === 'function') {
            this.texturesChangeSupport.removeCollectionListener(listener);
        } else {
            const entry = this.findListenerObject(listener);
            if (entry != null) {
                entry.count--;
                if (entry.count === 0) {
                    this.listenerObjects.splice(this.listenerObjects.indexOf(entry), 1);
                }
                this.texturesChangeSupport.removeCollectionListener(entry.wrapper);
            }
        }
    }

    /** Returns the entry of a listener object while it is added, else null. */
    private findListenerObject(listener: TexturesListenerObject): TexturesListenerEntry | null {
        for (const entry of this.listenerObjects) {
            if (entry.listener === listener) {
                return entry;
            }
        }
        return null;
    }

    /**
     * Adds <code>texture</code> of a given <code>category</code> to this catalog: to the catalog's category of the same name, or to a
     * new one (a copy of <code>category</code>) inserted at its sorted place. Then the texture listeners receive a
     * <code>collectionChanged</code> notification.
     */
    public add(category: TexturesCategory, texture: CatalogTexture): void {
        const index = Collections.binarySearch(this.categories, category);
        let catalogCategory: TexturesCategory;
        if (index < 0) {
            catalogCategory = new TexturesCategory(category.getName());
            this.categories.splice(-index - 1, 0, catalogCategory);
        } else {
            catalogCategory = this.categories[index];
        }
        catalogCategory.add(texture);
        this.texturesChangeSupport.fireCollectionChanged(texture, catalogCategory.getIndexOfTexture(texture), CollectionEvent.Type.ADD);
    }

    /**
     * Deletes the <code>texture</code> from this catalog, and its category once empty. Then the texture listeners receive a
     * <code>collectionChanged</code> notification.
     * @throws IllegalArgumentException if the texture's category does not hold it
     */
    public delete(texture: CatalogTexture): void {
        const category = texture.getCategory();
        if (category != null) {
            const textureIndex = category.getIndexOfTexture(texture);
            if (textureIndex >= 0) {
                category.delete(texture);
                if (category.getTexturesCount() === 0) {
                    // a copy of the list, so that a list returned by getCategories before is not changed
                    this.categories = this.categories.slice(0);
                    // Java: categories.remove(category), List.remove(Object): the first category equal to it, by name (defect 30)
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
        throw new IllegalArgumentException("catalog doesn't contain texture " + texture.getName());
    }
}

/** A texture listener given as an object, Java's <code>CollectionListener&lt;CatalogTexture&gt;</code> implemented by a class. */
interface TexturesListenerObject {
    collectionChanged(ev: CollectionEvent<CatalogTexture>): void;
}

/** A listener object added to a TexturesCatalog, the one function the change support holds for it, and the count of its additions. */
interface TexturesListenerEntry {
    listener: TexturesListenerObject;
    wrapper: CollectionListener<CatalogTexture>;
    count: number;
}
