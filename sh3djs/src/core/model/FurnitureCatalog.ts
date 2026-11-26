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
 */
class FurnitureCatalog {
    public static readonly __class: string = "com.eteks.sweethome3d.model.FurnitureCatalog";

    private categories: FurnitureCategory[] = [];

    private readonly furnitureChangeSupport: CollectionChangeSupport<CatalogPieceOfFurniture> =
        new CollectionChangeSupport<CatalogPieceOfFurniture>(this);

    /** Returns a copy of the categories list, sorted by name (Java: an unmodifiable view). */
    public getCategories(): FurnitureCategory[] {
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
    public getCategory(index: number): FurnitureCategory {
        return this.categories[Objects.checkIndex(index, this.categories.length)];
    }

    /**
     * Adds the furniture <code>listener</code> in parameter to this catalog. A listener object is held by the change support, one
     * function per object while it is added (docs/FORK.md, defect 48); null is kept, as Java keeps it, and throws at the next event.
     */
    public addFurnitureListener(
            listener: CollectionListener<CatalogPieceOfFurniture> | CollectionListenerObject<CatalogPieceOfFurniture> | null): void {
        this.furnitureChangeSupport.addCollectionListener(listener);
    }

    /** Removes the furniture <code>listener</code> in parameter from this catalog; a listener never added is ignored. */
    public removeFurnitureListener(
            listener: CollectionListener<CatalogPieceOfFurniture> | CollectionListenerObject<CatalogPieceOfFurniture> | null): void {
        this.furnitureChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Adds <code>piece</code> of a given <code>category</code> to this catalog: to the catalog's category of the same name, or to a
     * new one (a copy of <code>category</code>) inserted at its sorted place. Then the furniture listeners receive a
     * <code>collectionChanged</code> notification.
     */
    public add(category: FurnitureCategory, piece: CatalogPieceOfFurniture): void {
        const index = Collections.binarySearch(this.categories, category);
        let catalogCategory: FurnitureCategory;
        if (index < 0) {
            catalogCategory = new FurnitureCategory(category.getName());
            this.categories.splice(-index - 1, 0, catalogCategory);
        } else {
            catalogCategory = this.categories[index];
        }
        catalogCategory.add(piece);
        this.furnitureChangeSupport.fireCollectionChanged(piece, catalogCategory.getIndexOfPieceOfFurniture(piece),
            CollectionEvent.Type.ADD);
    }

    /**
     * Deletes the <code>piece</code> from this catalog, and its category once empty. Then the furniture listeners receive a
     * <code>collectionChanged</code> notification.
     * @throws IllegalArgumentException if the piece's category does not hold it
     */
    public delete(piece: CatalogPieceOfFurniture): void {
        const category = piece.getCategory();
        if (category != null) {
            const pieceIndex = category.getIndexOfPieceOfFurniture(piece);
            if (pieceIndex >= 0) {
                category.delete(piece);
                if (category.getFurnitureCount() === 0) {
                    // a copy of the list, so that a list returned by getCategories before is not changed
                    this.categories = this.categories.slice(0);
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
        throw new IllegalArgumentException("catalog doesn't contain piece " + piece.getName());
    }

    /**
     * Returns the piece of furniture with the given <code>id</code> if it exists, else null. A null id throws Java's
     * NullPointerException at the first piece (defect 53).
     */
    public getPieceOfFurnitureWithId(id: string | null): CatalogPieceOfFurniture | null {
        for (const category of this.categories) {
            for (const piece of category.getFurniture()) {
                if (id == null) {
                    throw new TypeError('Cannot invoke "String.equals(Object)" because "id" is null');
                }
                if (id === piece.getId()) {
                    return piece;
                }
            }
        }
        return null;
    }
}
