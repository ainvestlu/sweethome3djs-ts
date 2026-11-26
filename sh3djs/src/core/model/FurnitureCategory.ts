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
 * Create a category.
 * @param {string} name the name of the category.
 * @class
 * @author Emmanuel Puybaret
 */
class FurnitureCategory {
    /*private*/ name: string;

    /*private*/ furniture: Array<CatalogPieceOfFurniture>;

    static COMPARATOR: any; public static COMPARATOR_$LI$(): any { if (FurnitureCategory.COMPARATOR == null) { FurnitureCategory.COMPARATOR = /* getInstance */{ compare: (o1, o2) => o1.toString().localeCompare(o2.toString()), equals: (o1, o2) => o1.toString().localeCompare(o2.toString()) === 0 }; }  return FurnitureCategory.COMPARATOR; }

    public constructor(name: string) {
        if (this.name === undefined) { this.name = null; }
        if (this.furniture === undefined) { this.furniture = null; }
        this.name = name;
        this.furniture = <any>([]);
    }

    /**
     * Returns the name of this category.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the furniture list of this category sorted by name.
     * @return {CatalogPieceOfFurniture[]} a list of furniture.
     */
    public getFurniture(): Array<CatalogPieceOfFurniture> {
        return /* unmodifiableList */this.furniture.slice(0);
    }

    /**
     * Returns the count of furniture in this category.
     * @return {number}
     */
    public getFurnitureCount(): number {
        return /* size */(<number>this.furniture.length);
    }

    /**
     * Returns the piece of furniture at a given <code>index</code>.
     * @param {number} index
     * @return {CatalogPieceOfFurniture}
     */
    public getPieceOfFurniture(index: number): CatalogPieceOfFurniture {
        return this.furniture[Objects.checkIndex(index, this.furniture.length)];
    }

    /**
     * Returns the index of the given <code>piece</code> of furniture.
     * @param {CatalogPieceOfFurniture} piece
     * @return {number}
     */
    public getIndexOfPieceOfFurniture(piece: CatalogPieceOfFurniture): number {
        return this.furniture.indexOf(piece);
    }

    /**
     * Adds a piece of furniture to this category.
     * @param {CatalogPieceOfFurniture} piece the piece to add.
     * @private
     */
    add(piece: CatalogPieceOfFurniture) {
        piece.setCategory(this);
        let index: number = /* binarySearch */((l, key) => { let comp = (a,b)=> {if(a.compareTo) return (<number>a.compareTo(b)); else return a.localeCompare(b);}; let low = 0; let high = l.length-1; while (low <= high) { let mid = (low + high) >>> 1; let midVal = l[mid]; let cmp = comp(midVal, key); if (cmp < 0) low = mid + 1; else if (cmp > 0) high = mid - 1; else return mid; } return -(low + 1); })(this.furniture, piece);
        if (index < 0){
            index = -index - 1;
        }
        /* add */this.furniture.splice(index, 0, piece);
    }

    /**
     * Deletes a piece of furniture from this category.
     * @param {CatalogPieceOfFurniture} piece the piece to remove.
     * @throws IllegalArgumentException if the piece doesn't exist in this category.
     * @private
     */
    delete(piece: CatalogPieceOfFurniture) {
        const pieceIndex: number = this.furniture.indexOf(piece);
        if (pieceIndex === -1){
            throw new IllegalArgumentException(this.name + " doesn\'t contain piece " + piece.getName());
        }
        this.furniture = <any>(this.furniture.slice(0));
        /* remove */this.furniture.splice(pieceIndex, 1)[0];
    }

    /**
     * Returns <code>true</code> if this category and the one in parameter have the same name.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        return (obj != null && obj instanceof <any>FurnitureCategory) && FurnitureCategory.COMPARATOR_$LI$().equals(this.name, (<FurnitureCategory>obj).name);
    }

    /**
     * 
     * @return {number}
     */
    public hashCode(): number {
        return /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.name));
    }

    /**
     * Compares the names of this category and the one in parameter.
     * @param {FurnitureCategory} category
     * @return {number}
     */
    public compareTo(category: FurnitureCategory): number {
        return FurnitureCategory.COMPARATOR_$LI$().compare(this.name, category.name);
    }
}
FurnitureCategory["__class"] = "com.eteks.sweethome3d.model.FurnitureCategory";


