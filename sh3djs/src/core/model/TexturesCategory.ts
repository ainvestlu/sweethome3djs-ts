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
class TexturesCategory {
    /*private*/ name: string;

    /*private*/ textures: Array<CatalogTexture>;

    static COMPARATOR: any; public static COMPARATOR_$LI$(): any { if (TexturesCategory.COMPARATOR == null) { TexturesCategory.COMPARATOR = /* getInstance */{ compare: (o1, o2) => o1.toString().localeCompare(o2.toString()), equals: (o1, o2) => o1.toString().localeCompare(o2.toString()) === 0 }; }  return TexturesCategory.COMPARATOR; }

    public constructor(name: string) {
        if (this.name === undefined) { this.name = null; }
        if (this.textures === undefined) { this.textures = null; }
        this.name = name;
        this.textures = <any>([]);
    }

    /**
     * Returns the name of this category.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the textures list of this category sorted by name.
     * @return {CatalogTexture[]} a list of furniture.
     */
    public getTextures(): Array<CatalogTexture> {
        return /* unmodifiableList */this.textures.slice(0);
    }

    /**
     * Returns the count of textures in this category.
     * @return {number}
     */
    public getTexturesCount(): number {
        return /* size */(<number>this.textures.length);
    }

    /**
     * Returns the texture at a given <code>index</code>.
     * @param {number} index
     * @return {CatalogTexture}
     */
    public getTexture(index: number): CatalogTexture {
        return /* get */this.textures[Objects.checkIndex(index, this.textures.length)];
    }

    /**
     * Returns the index of the given <code>texture</code>.
     * @param {CatalogTexture} texture
     * @return {number}
     */
    public getIndexOfTexture(texture: CatalogTexture): number {
        return this.textures.indexOf(texture);
    }

    /**
     * Adds a texture to this category.
     * @param {CatalogTexture} texture the texture to add.
     * @private
     */
    add(texture: CatalogTexture) {
        texture.setCategory(this);
        let index: number = /* binarySearch */((l, key) => { let comp = (a,b)=> {if(a.compareTo) return (<number>a.compareTo(b)); else return a.localeCompare(b);}; let low = 0; let high = l.length-1; while (low <= high) { let mid = (low + high) >>> 1; let midVal = l[mid]; let cmp = comp(midVal, key); if (cmp < 0) low = mid + 1; else if (cmp > 0) high = mid - 1; else return mid; } return -(low + 1); })(this.textures, texture);
        if (index < 0){
            index = -index - 1;
        }
        /* add */this.textures.splice(index, 0, texture);
    }

    /**
     * Deletes a texture from this category.
     * @param {CatalogTexture} texture the texture to remove.
     * @throws IllegalArgumentException if the texture doesn't exist in this category.
     * @private
     */
    delete(texture: CatalogTexture) {
        const textureIndex: number = this.textures.indexOf(texture);
        if (textureIndex === -1){
            throw new IllegalArgumentException(this.name + " doesn\'t contain texture " + texture.getName());
        }
        this.textures = <any>(this.textures.slice(0));
        /* remove */this.textures.splice(textureIndex, 1)[0];
    }

    /**
     * Returns true if this category and the one in parameter have the same name.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        return (obj != null && obj instanceof <any>TexturesCategory) && TexturesCategory.COMPARATOR_$LI$().equals(this.name, (<TexturesCategory>obj).name);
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
     * @param {TexturesCategory} category
     * @return {number}
     */
    public compareTo(category: TexturesCategory): number {
        return TexturesCategory.COMPARATOR_$LI$().compare(this.name, category.name);
    }
}
TexturesCategory["__class"] = "com.eteks.sweethome3d.model.TexturesCategory";


