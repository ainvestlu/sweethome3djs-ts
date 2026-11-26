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
 * Category of furniture.
 * @author Emmanuel Puybaret
 */
class FurnitureCategory {
    public static readonly __class: string = "com.eteks.sweethome3d.model.FurnitureCategory";

    /** The default collator (FurnitureCategory.java:35), TERTIARY: letters, accents and case count; a null string throws. */
    private static readonly COMPARATOR: Collator.Instance = Collator.getInstance();

    private readonly name: string | null;

    private furniture: CatalogPieceOfFurniture[] = [];

    /** Creates a category without furniture. */
    public constructor(name: string | null) {
        this.name = name;
    }

    /** Returns the name of this category. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns a copy of the furniture list of this category, sorted by name (Java: an unmodifiable view). */
    public getFurniture(): CatalogPieceOfFurniture[] {
        return this.furniture.slice(0);
    }

    /** Returns the count of furniture in this category. */
    public getFurnitureCount(): number {
        return this.furniture.length;
    }

    /**
     * Returns the piece of furniture at a given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is out of range
     */
    public getPieceOfFurniture(index: number): CatalogPieceOfFurniture {
        return this.furniture[Objects.checkIndex(index, this.furniture.length)];
    }

    /** Returns the index of the given <code>piece</code> (the same object), or -1 (always for null: the list holds no null). */
    public getIndexOfPieceOfFurniture(piece: CatalogPieceOfFurniture | null): number {
        return piece == null ? -1 : this.furniture.indexOf(piece);
    }

    /**
     * Adds a piece of furniture to this category at its sorted place (package-private in Java: called by
     * <code>FurnitureCatalog.add</code>).
     */
    add(piece: CatalogPieceOfFurniture): void {
        piece.setCategory(this);
        let index = Collections.binarySearch(this.furniture, piece);
        if (index < 0) {
            index = -index - 1;
        }
        this.furniture.splice(index, 0, piece);
    }

    /**
     * Deletes a piece of furniture from this category (package-private in Java: called by <code>FurnitureCatalog.delete</code>).
     * @throws IllegalArgumentException if the piece doesn't exist in this category.
     */
    delete(piece: CatalogPieceOfFurniture): void {
        const pieceIndex = this.furniture.indexOf(piece);
        if (pieceIndex === -1) {
            throw new IllegalArgumentException(this.name + " doesn't contain piece " + piece.getName());
        }
        // a copy of the list, so that a list returned by getFurniture before is not changed
        this.furniture = this.furniture.slice(0);
        this.furniture.splice(pieceIndex, 1);
    }

    /** Returns true if this category and the one in parameter have the same name. */
    public equals(obj: unknown): boolean {
        return obj instanceof FurnitureCategory && FurnitureCategory.COMPARATOR.equals(this.name, obj.name);
    }

    /** Returns the hash code of the name (java.lang.String.hashCode). */
    public hashCode(): number {
        if (this.name == null) {
            throw new TypeError('Cannot invoke "String.hashCode()" because "this.name" is null');
        }
        return JavaString.hashCode(this.name);
    }

    /** Compares the names of this category and the one in parameter. */
    public compareTo(category: FurnitureCategory): number {
        return FurnitureCategory.COMPARATOR.compare(this.name, category.name);
    }
}
