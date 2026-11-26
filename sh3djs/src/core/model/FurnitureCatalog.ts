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
 * Furniture catalog.
 * @author Emmanuel Puybaret
 * @class
 */
class FurnitureCatalog {
    /*private*/ categories: Array<FurnitureCategory>;

    /*private*/ furnitureChangeSupport: CollectionChangeSupport<CatalogPieceOfFurniture>;

    /**
     * Returns the categories list sorted by name.
     * @return {FurnitureCategory[]} a list of categories.
     */
    public getCategories(): Array<FurnitureCategory> {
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
     * @return {FurnitureCategory}
     */
    public getCategory(index: number): FurnitureCategory {
        return this.categories[Objects.checkIndex(index, this.categories.length)];
    }

    /**
     * Adds the furniture <code>listener</code> in parameter to this catalog. A listener object is held by the change support, one
     * function per object while it is added (docs/FORK.md, defect 48).
     * @param {Object} listener
     */
    public addFurnitureListener(listener: CollectionListener<CatalogPieceOfFurniture> | CollectionListenerObject<CatalogPieceOfFurniture> | null) {
        this.furnitureChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the furniture <code>listener</code> in parameter from this catalog.
     * @param {Object} listener
     */
    public removeFurnitureListener(listener: CollectionListener<CatalogPieceOfFurniture> | CollectionListenerObject<CatalogPieceOfFurniture> | null) {
        this.furnitureChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Adds <code>piece</code> of a given <code>category</code> to this catalog.
     * Once the <code>piece</code> is added, furniture listeners added to this catalog will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification.
     * @param {FurnitureCategory} category the category of the piece.
     * @param {CatalogPieceOfFurniture} piece    a piece of furniture.
     */
    public add(category: FurnitureCategory, piece: CatalogPieceOfFurniture) {
        const index: number = /* binarySearch */((l, key) => { let comp = (a,b)=> {if(a.compareTo) return (<number>a.compareTo(b)); else return a.localeCompare(b);}; let low = 0; let high = l.length-1; while (low <= high) { let mid = (low + high) >>> 1; let midVal = l[mid]; let cmp = comp(midVal, key); if (cmp < 0) low = mid + 1; else if (cmp > 0) high = mid - 1; else return mid; } return -(low + 1); })(this.categories, category);
        if (index < 0){
            category = new FurnitureCategory(category.getName());
            /* add */this.categories.splice(-index - 1, 0, category);
        } else {
            category = /* get */this.categories[index];
        }
        category.add(piece);
        this.furnitureChangeSupport.fireCollectionChanged(piece, category.getIndexOfPieceOfFurniture(piece), CollectionEvent.Type.ADD);
    }

    /**
     * Deletes the <code>piece</code> from this catalog.
     * If then piece category is empty, it will be removed from the categories of this catalog.
     * Once the <code>piece</code> is deleted, furniture listeners added to this catalog will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification.
     * @param {CatalogPieceOfFurniture} piece a piece of furniture in that category.
     */
    public delete(piece: CatalogPieceOfFurniture) {
        const category: FurnitureCategory = piece.getCategory();
        if (category != null){
            const pieceIndex: number = category.getIndexOfPieceOfFurniture(piece);
            if (pieceIndex >= 0){
                category.delete(piece);
                if (category.getFurnitureCount() === 0){
                    this.categories = <any>(this.categories.slice(0));
                    // Java: categories.remove(category), List.remove(Object): the first category equal to it, by name (defect 52)
                    for (let i = 0; i < this.categories.length; i++) {
                        if (category.equals(this.categories[i])) {
                            this.categories.splice(i, 1);
                            break;
                        }
                    }
                }
                this.furnitureChangeSupport.fireCollectionChanged(piece, pieceIndex, CollectionEvent.Type.DELETE);
                return;
            }
        }
        throw new IllegalArgumentException("catalog doesn\'t contain piece " + piece.getName());
    }

    /**
     * Returns the piece of furniture with the given <code>id</code> if it exists.
     * @param {string} id
     * @return {CatalogPieceOfFurniture}
     */
    public getPieceOfFurnitureWithId(id: string | null): CatalogPieceOfFurniture {
        for(let index = 0; index < this.categories.length; index++) {
            let category = this.categories[index];
            {
                {
                    let array = category.getFurniture();
                    for(let index1 = 0; index1 < array.length; index1++) {
                        let piece = array[index1];
                        {
                            if (id == null) {
                                // Java: id.equals(piece.getId()) with a null id (defect 53)
                                throw new TypeError('Cannot invoke "String.equals(Object)" because "id" is null');
                            }
                            if (id === piece.getId()){
                                return piece;
                            }
                        }
                    }
                }
            }
        }
        return null;
    }

    constructor() {
        this.categories = <any>([]);
        this.furnitureChangeSupport = <any>(new CollectionChangeSupport<CatalogPieceOfFurniture>(this));
    }
}
FurnitureCatalog["__class"] = "com.eteks.sweethome3d.model.FurnitureCatalog";


