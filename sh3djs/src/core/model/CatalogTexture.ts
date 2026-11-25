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
 * A texture in textures catalog.
 * @author Emmanuel Puybaret
 */
class CatalogTexture implements TextureImage, CatalogItem {
    public static readonly __class: string = "com.eteks.sweethome3d.model.CatalogTexture";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    private static readonly EMPTY_CRITERIA: number[][] = [];

    /**
     * java.text.Collator.getInstance() set to PRIMARY strength (CT:52-53): case and accents ignored, the 'base' sensitivity of
     * localeCompare (docs/FORK.md, defect 26). A null string throws, as RuleBasedCollator.compare does (a NullPointerException).
     */
    private static readonly COMPARATOR = {
        compare(source: string | null, target: string | null): number {
            if (source == null || target == null) {
                throw new TypeError("Collator.compare: a null string");
            }
            return source.localeCompare(target, undefined, { sensitivity: "base" });
        },
        equals(source: string | null, target: string | null): boolean {
            return CatalogTexture.COMPARATOR.compare(source, target) === 0;
        },
        /**
         * The PRIMARY collation key of <code>text</code>: letters without accents or case, 2 bytes per UTF-16 unit, then 4 bytes
         * isSubCollationKey ignores. The bytes are not Java's collation weights; only what PRIMARY guarantees is relied on
         * (docs/FORK.md, "Defects fixed after the conversion", defect 1).
         */
        getCollationKey(text: string): { toByteArray(): number[] } {
            return {
                toByteArray: (): number[] => {
                    // String.normalize is ES2015, missing from the ES5 library the core is typed with
                    const primary = (<{ normalize(form: string): string }><unknown>text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
                    const bytes: number[] = [];
                    for (let i = 0; i < primary.length; i++) {
                        bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255);
                    }
                    bytes.push(0, 0, 0, 0);
                    return bytes;
                }
            };
        }
    };

    /**
     * The criteria keys of the filters met so far (CT:49, a weak map in Java). A plain object, as the conversion made it: see
     * docs/FORK.md, "Findings left unfixed", for the filters named like an Object.prototype property.
     */
    private static readonly recentFilters: { [filter: string]: number[][] } = {};

    private readonly id: string | null;

    private readonly name: string | null;

    private readonly image: Content | null;

    private readonly width: number;

    private readonly height: number;

    private readonly creator: string | null;

    private readonly modifiable: boolean;

    private category: TexturesCategory | null = null;

    private filterCollationKey: number[] | null = null;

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
     * Creates an unmodifiable catalog texture.
     * @param id the id of the texture
     * @param creator the creator of this texture
     * @java CatalogTexture(java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,float,float,java.lang.String)
     */
    public constructor(id: string | null, name: string | null, image: Content | null, width: number, height: number, creator: string | null);
    /**
     * Creates a catalog texture without id nor creator.
     * @param modifiable <code>true</code> if this texture can be modified
     * @java CatalogTexture(java.lang.String,com.eteks.sweethome3d.model.Content,float,float,boolean)
     */
    public constructor(name: string | null, image: Content | null, width: number, height: number, modifiable: boolean);
    /**
     * Creates a catalog texture.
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
            this.name = idOrName;
            this.image = <Content | null>nameOrImage;
            this.width = imageOrWidth;
            this.height = widthOrHeight;
            this.creator = null;
            this.modifiable = heightOrModifiable === undefined ? false : <boolean>heightOrModifiable;
        } else {
            // CT:77-82 and CT:107-119: this(id, name, image, width, height, creator[, modifiable]), modifiable false by default
            this.id = idOrName;
            this.name = <string | null>nameOrImage;
            this.image = imageOrWidth;
            this.width = widthOrHeight;
            this.height = <number>heightOrModifiable;
            this.creator = <string | null>creator;
            this.modifiable = modifiable;
        }
    }

    /** Returns the ID of this texture or <code>null</code>. */
    public getId(): string | null {
        return this.id;
    }

    /** Returns the name of this texture. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns the content of the image used for this texture. */
    public getImage(): Content | null {
        return this.image;
    }

    /** Returns the icon of this texture: its image. */
    public getIcon(): Content | null {
        return this.getImage();
    }

    /** Returns the width of the image in centimeters. */
    public getWidth(): number {
        return this.width;
    }

    /** Returns the height of the image in centimeters. */
    public getHeight(): number {
        return this.height;
    }

    /** Returns the creator of this texture or <code>null</code>. */
    public getCreator(): string | null {
        return this.creator;
    }

    /** Returns <code>true</code> if this texture is modifiable (not read from resources). */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /** Returns the category of this texture. */
    public getCategory(): TexturesCategory | null {
        return this.category;
    }

    /** Sets the category of this texture (package-private in Java: called by <code>TexturesCategory.add</code>). */
    setCategory(category: TexturesCategory): void {
        this.category = category;
    }

    /**
     * Returns true if this texture and the one in parameter are the same objects (Object.equals, the identity).
     * Note that, from version 3.6, two textures can have the same name.
     */
    public equals(obj: unknown): boolean {
        return this === obj;
    }

    /** Returns default hash code: Object.hashCode, the identity hash (docs/FORK.md, defect 25). */
    public hashCode(): number {
        return System.identityHashCode(this);
    }

    /** Compares the names of this texture and the one in parameter, then puts the unmodifiable texture first. */
    public compareTo(texture: CatalogTexture): number {
        const nameComparison = CatalogTexture.COMPARATOR.compare(this.name, texture.name);
        if (nameComparison !== 0) {
            return nameComparison;
        } else {
            return this.modifiable === texture.modifiable ? 0 : (this.modifiable ? 1 : -1);
        }
    }

    /**
     * Returns <code>true</code> if this texture matches the given <code>filter</code> text.
     * Each substring of the <code>filter</code> is considered as a search criterion that can match
     * the name, the category name or the creator of this texture.
     */
    public matchesFilter(filter: string): boolean {
        const filterCriteriaCollationKeys = this.getFilterCollationKeys(filter);
        let checkedCriteria = 0;
        if (filterCriteriaCollationKeys.length > 0) {
            const textureCollationKey = this.getTextureCollationKey();
            for (let i = 0; i < filterCriteriaCollationKeys.length; i++) {
                if (this.isSubCollationKey(textureCollationKey, filterCriteriaCollationKeys[i], 0)) {
                    checkedCriteria++;
                } else {
                    break;
                }
            }
        }
        return checkedCriteria === filterCriteriaCollationKeys.length;
    }

    /** Returns the collation key bytes of each criterion in the given <code>filter</code>. */
    private getFilterCollationKeys(filter: string): number[][] {
        if (filter.length === 0) {
            return CatalogTexture.EMPTY_CRITERIA;
        }
        const recentFilterKeys = CatalogTexture.recentFilters[filter];
        let filterCollationKeys = recentFilterKeys === undefined ? null : recentFilterKeys;
        if (filterCollationKeys == null) {
            // Java: filter.split("\\s|\\p{Punct}|\\|"): [ \t\n\x0B\f\r] or one of the 32 ASCII punctuation characters (docs/FORK.md, "Defects fixed after the conversion")
            const filterCriteria = filter.split(/[ \t\n\v\f\r!-\/:-@\[-`{-~]/);
            const filterCriteriaCollationKeys: number[][] = [];
            for (const criterion of filterCriteria) {
                if (criterion.length > 0) {
                    filterCriteriaCollationKeys.push(CatalogTexture.COMPARATOR.getCollationKey(criterion).toByteArray());
                }
            }
            filterCollationKeys = filterCriteriaCollationKeys.length === 0 ? CatalogTexture.EMPTY_CRITERIA : filterCriteriaCollationKeys;
            CatalogTexture.recentFilters[filter] = filterCollationKeys;
        }
        return filterCollationKeys;
    }

    /** Returns the collation key bytes of the name, category name and creator of this texture, compared with filters. */
    private getTextureCollationKey(): number[] {
        if (this.filterCollationKey == null) {
            const search = new StringBuilder();
            search.append(this.getName());
            search.append('|');
            const category = this.getCategory();
            if (category != null) {
                search.append(category.getName());
                search.append('|');
            }
            const creator = this.getCreator();
            if (creator != null) {
                search.append(creator);
                search.append('|');
            }
            this.filterCollationKey = CatalogTexture.COMPARATOR.getCollationKey(search.toString()).toByteArray();
        }
        return this.filterCollationKey;
    }

    /** Returns <code>true</code> if the given filter collation key is a sub part of the first array collator key. */
    private isSubCollationKey(collationKey: number[], filterCollationKey: number[], start: number): boolean {
        // Ignore the last 4 bytes of the collator key
        for (let i = start, n = collationKey.length - 4, m = filterCollationKey.length - 4; i < n && i < n - m + 1; i++) {
            if (collationKey[i] === filterCollationKey[0]) {
                for (let j = 1; j < m; j++) {
                    if (collationKey[i + j] !== filterCollationKey[j]) {
                        return this.isSubCollationKey(collationKey, filterCollationKey, i + 1);
                    }
                }
                return true;
            }
        }
        return false;
    }
}
CatalogTexture["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem", "com.eteks.sweethome3d.model.TextureImage"];
