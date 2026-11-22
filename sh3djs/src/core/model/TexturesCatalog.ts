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
        return /* get */this.categories[index];
    }

    /**
     * Adds the texture <code>listener</code> in parameter to this catalog.
     * @param {Object} listener
     */
    public addTexturesListener(listener: CollectionListener<CatalogTexture>) {
        this.texturesChangeSupport.addCollectionListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(listener)));
    }

    /**
     * Removes the texture <code>listener</code> in parameter from this catalog.
     * @param {Object} listener
     */
    public removeTexturesListener(listener: CollectionListener<CatalogTexture>) {
        this.texturesChangeSupport.removeCollectionListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(listener)));
    }

    /**
     * Adds <code>texture</code> of a given <code>category</code> to this catalog.
     * Once the <code>texture</code> is added, texture listeners added to this catalog will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged} notification.
     * @param {TexturesCategory} category the category of the texture.
     * @param {CatalogTexture} texture  a texture.
     */
    public add(category: TexturesCategory, texture: CatalogTexture) {
        const index: number = /* binarySearch */((l, key) => { let comp = (a,b)=> {if(a.compareTo) return (<number>a.compareTo(b)); else return a.localeCompare(b);}; let low = 0; let high = l.length-1; while (low <= high) { let mid = (low + high) >>> 1; let midVal = l[mid]; let cmp = comp(midVal, key); if (cmp < 0) low = mid + 1; else if (cmp > 0) high = mid - 1; else return mid; } return -(low + 1); })(this.categories, category);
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
                    /* remove */(a => { let index = a.indexOf(category); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.categories);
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
    }
}
TexturesCatalog["__class"] = "com.eteks.sweethome3d.model.TexturesCatalog";


