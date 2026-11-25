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
 * Creates a catalog texture.
 * @param {string} id the ID of this texture
 * @param {string} name the name of this texture
 * @param {Object} image the content of the image used for this texture
 * @param {number} width the width of the texture in centimeters
 * @param {number} height the height of the texture in centimeters
 * @param {boolean} modifiable <code>true</code> if this texture can be modified
 * @param {string} creator
 * @class
 * @author Emmanuel Puybaret
 */
class CatalogTexture implements TextureImage, CatalogItem {
    static EMPTY_CRITERIA: number[][] = [];

    /*private*/ id: string;

    /*private*/ name: string;

    /*private*/ image: Content;

    /*private*/ width: number;

    /*private*/ height: number;

    /*private*/ creator: string;

    /*private*/ modifiable: boolean;

    /*private*/ category: TexturesCategory = null;

    /*private*/ filterCollationKey: number[] = null;

    // Collator PRIMARY strength (Java: setStrength(Collator.PRIMARY)): compare and equals ignore case and accents, the 'base' sensitivity (docs/FORK.md, defect 26)
    static COMPARATOR: any = /* getInstance */{ compare: (o1, o2) => o1.toString().localeCompare(o2.toString(), undefined, { sensitivity: "base" }), equals: (o1, o2) => o1.toString().localeCompare(o2.toString(), undefined, { sensitivity: "base" }) === 0,
        // Collator PRIMARY strength key (Java: setStrength(Collator.PRIMARY)): letters without accents or case; 2 bytes per UTF-16 unit, then 4 bytes isSubCollationKey ignores (docs/FORK.md, "Defects fixed after the conversion")
        getCollationKey: (text: string) => ({ toByteArray: (): number[] => { const primary = (<{ normalize(form: string): string }><unknown>text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); const bytes: number[] = []; for (let i = 0; i < primary.length; i++) { bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255); } bytes.push(0, 0, 0, 0); return bytes; } }) };

    static recentFilters: any = {};

    /**
     * Creates an unmodifiable catalog texture.
     * @param name the name of this texture
     * @param image the content of the image used for this texture
     * @param width the width of the texture in centimeters
     * @param height the height of the texture in centimeters
     * @java CatalogTexture(java.lang.String,com.eteks.sweethome3d.model.Content,float,float)
     */
    public constructor(name: string | null, image: Content | null, width: number, height: number);
    /**
     * Creates a catalog texture.
     * @param id the id of the texture
     * @param name the name of this texture
     * @param image the content of the image used for this texture
     * @param width the width of the texture in centimeters
     * @param height the height of the texture in centimeters
     * @param creator the creator of this texture
     * @java CatalogTexture(java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,float,float,java.lang.String)
     */
    public constructor(id: string | null, name: string | null, image: Content | null, width: number, height: number, creator: string | null);
    /**
     * Creates a catalog texture.
     * @param name the name of this texture
     * @param image the content of the image used for this texture
     * @param width the width of the texture in centimeters
     * @param height the height of the texture in centimeters
     * @param modifiable <code>true</code> if this texture can be modified
     * @java CatalogTexture(java.lang.String,com.eteks.sweethome3d.model.Content,float,float,boolean)
     */
    public constructor(name: string | null, image: Content | null, width: number, height: number, modifiable: boolean);
    /**
     * Creates a catalog texture.
     * @param id the ID of this texture
     * @param name the name of this texture
     * @param image the content of the image used for this texture
     * @param width the width of the texture in centimeters
     * @param height the height of the texture in centimeters
     * @param creator the creator of this texture
     * @param modifiable <code>true</code> if this texture can be modified
     * @java CatalogTexture(java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,float,float,java.lang.String,boolean)
     */
    public constructor(id: string | null, name: string | null, image: Content | null, width: number, height: number, creator: string | null, modifiable: boolean);
    public constructor(idOrName: string | null, nameOrImage: string | Content | null, imageOrWidth: Content | number | null, widthOrHeight: number,
                       heightOrModifiable?: number | boolean, creator?: string | null, modifiable: boolean = false) {
        // The third argument tells the two kinds of shape apart for every Java-legal call: a float (never null) in the
        // (name, image, width, height[, modifiable]) shapes, a Content or null in the (id, name, image, ...) ones. Not the second:
        // a null second argument is Java-legal in both kinds (a null image, a null name), and live (HomeXMLHandler.createTexture
        // passes a null name when the attribute is missing).
        if (typeof imageOrWidth === 'number') {
            // CT:64-66 and CT:92-96: this(null, name, image, width, height, null[, modifiable]), modifiable false by default
            this.id = null;
            this.name = <string>idOrName;
            this.image = <Content>nameOrImage;
            this.width = imageOrWidth;
            this.height = widthOrHeight;
            this.creator = null;
            this.modifiable = heightOrModifiable === undefined ? false : <boolean>heightOrModifiable;
        } else {
            // CT:77-82 and CT:107-119: this(id, name, image, width, height, creator[, modifiable]), modifiable false by default
            this.id = idOrName;
            this.name = <string>nameOrImage;
            this.image = imageOrWidth;
            this.width = widthOrHeight;
            this.height = <number>heightOrModifiable;
            this.creator = creator;
            this.modifiable = modifiable;
        }
    }

    /**
     * Returns the ID of this texture or <code>null</code>.
     * @return {string}
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Returns the name of this texture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the content of the image used for this texture.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Returns the icon of this texture.
     * @return {Object} the image of this texture.
     */
    public getIcon(): Content {
        return this.getImage();
    }

    /**
     * Returns the width of the image in centimeters.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the height of the image in centimeters.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the creator of this texture or <code>null</code>.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Returns <code>true</code> if this texture is modifiable (not read from resources).
     * @return {boolean}
     */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /**
     * Returns the category of this texture.
     * @return {TexturesCategory}
     */
    public getCategory(): TexturesCategory {
        return this.category;
    }

    /**
     * Sets the category of this texture.
     * @param {TexturesCategory} category
     * @private
     */
    setCategory(category: TexturesCategory) {
        this.category = category;
    }

    /**
     * Returns true if this texture and the one in parameter are the same objects.
     * Note that, from version 3.6, two textures can have the same name.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        // Java: super.equals(obj), Object.equals, the identity (JSweet's helper called this very method again)
        return this === obj;
    }

    /**
     * Returns default hash code.
     * @return {number}
     */
    public hashCode(): number {
        // Java: super.hashCode(), Object.hashCode, the identity hash (JSweet's helper called this very method again)
        return System.identityHashCode(this);
    }

    /**
     * Compares the names of this texture and the one in parameter.
     * @param {CatalogTexture} texture
     * @return {number}
     */
    public compareTo(texture: CatalogTexture): number {
        const nameComparison: number = CatalogTexture.COMPARATOR.compare(this.name, texture.name);
        if (nameComparison !== 0){
            return nameComparison;
        } else {
            return this.modifiable === texture.modifiable ? 0 : (this.modifiable ? 1 : -1);
        }
    }

    /**
     * Returns <code>true</code> if this texture matches the given <code>filter</code> text.
     * Each substring of the <code>filter</code> is considered as a search criterion that can match
     * the name, the category name or the creator of this texture.
     * @param {string} filter
     * @return {boolean}
     */
    public matchesFilter(filter: string): boolean {
        const filterCriteriaCollationKeys: number[][] = this.getFilterCollationKeys(filter);
        let checkedCriteria: number = 0;
        if (filterCriteriaCollationKeys.length > 0){
            const furnitureCollationKey: number[] = this.getTextureCollationKey();
            for(let i: number = 0; i < filterCriteriaCollationKeys.length; i++) {{
                if (this.isSubCollationKey(furnitureCollationKey, filterCriteriaCollationKeys[i], 0)){
                    checkedCriteria++;
                } else {
                    break;
                }
            };}
        }
        return checkedCriteria === filterCriteriaCollationKeys.length;
    }

    /**
     * Returns the collation key bytes of each criterion in the given <code>filter</code>.
     * @param {string} filter
     * @return {byte[][]}
     * @private
     */
    /*private*/ getFilterCollationKeys(filter: string): number[][] {
        if (filter.length === 0){
            return CatalogTexture.EMPTY_CRITERIA;
        }
        let filterCollationKeys: number[][] = /* get */((m,k) => m[k]===undefined?null:m[k])(CatalogTexture.recentFilters, filter);
        if (filterCollationKeys == null){
            // Java: filter.split("\\s|\\p{Punct}|\\|"): [ \t\n\x0B\f\r] or one of the 32 ASCII punctuation characters (docs/FORK.md, "Defects fixed after the conversion")
            const filterCriteria: string[] = filter.split(/[ \t\n\v\f\r!-\/:-@\[-`{-~]/);
            const filterCriteriaCollationKeys: Array<number[]> = <any>([]);
            for(let index = 0; index < filterCriteria.length; index++) {
                let criterion = filterCriteria[index];
                {
                    if (criterion.length > 0){
                        /* add */(filterCriteriaCollationKeys.push(CatalogTexture.COMPARATOR.getCollationKey(criterion).toByteArray())>0);
                    }
                }
            }
            if (/* size */(<number>filterCriteriaCollationKeys.length) === 0){
                filterCollationKeys = CatalogTexture.EMPTY_CRITERIA;
            } else {
                filterCollationKeys = /* toArray */filterCriteriaCollationKeys.slice(0);
            }
            /* put */(CatalogTexture.recentFilters[filter] = filterCollationKeys);
        }
        return filterCollationKeys;
    }

    /**
     * Returns the collation key bytes used to compare the given <code>texture</code> with filter.
     * @return {byte[]}
     * @private
     */
    /*private*/ getTextureCollationKey(): number[] {
        if (this.filterCollationKey == null){
            const search: StringBuilder = new StringBuilder();
            search.append(this.getName());
            search.append('|');
            if (this.getCategory() != null){
                search.append(this.getCategory().getName());
                search.append('|');
            }
            if (this.getCreator() != null){
                search.append(this.getCreator());
                search.append('|');
            }
            this.filterCollationKey = CatalogTexture.COMPARATOR.getCollationKey(search.toString()).toByteArray();
        }
        return this.filterCollationKey;
    }

    /**
     * Returns <code>true</code> if the given filter collation key is a sub part of the first array collator key.
     * @param {byte[]} collationKey
     * @param {byte[]} filterCollationKey
     * @param {number} start
     * @return {boolean}
     * @private
     */
    /*private*/ isSubCollationKey(collationKey: number[], filterCollationKey: number[], start: number): boolean {
        for(let i: number = start, n: number = collationKey.length - 4, m: number = filterCollationKey.length - 4; i < n && i < n - m + 1; i++) {{
            if (collationKey[i] === filterCollationKey[0]){
                for(let j: number = 1; j < m; j++) {{
                    if (collationKey[i + j] !== filterCollationKey[j]){
                        return this.isSubCollationKey(collationKey, filterCollationKey, i + 1);
                    }
                };}
                return true;
            }
        };}
        return false;
    }
}
CatalogTexture["__class"] = "com.eteks.sweethome3d.model.CatalogTexture";
CatalogTexture["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.TextureImage"];



