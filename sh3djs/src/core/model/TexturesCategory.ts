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
 * Category of textures.
 * @author Emmanuel Puybaret
 */
class TexturesCategory {
    public static readonly __class: string = "com.eteks.sweethome3d.model.TexturesCategory";

    /**
     * java.text.Collator.getInstance() at its default (TERTIARY) strength: letters, accents and case count. A null string throws,
     * as RuleBasedCollator.compare does (a NullPointerException in Java).
     */
    private static readonly COMPARATOR = {
        compare(source: string | null, target: string | null): number {
            if (source == null || target == null) {
                throw new TypeError("Collator.compare: a null string");
            }
            return source.localeCompare(target);
        },
        equals(source: string | null, target: string | null): boolean {
            return TexturesCategory.COMPARATOR.compare(source, target) === 0;
        }
    };

    private readonly name: string | null;

    private textures: CatalogTexture[];

    /** Creates a category without textures. */
    public constructor(name: string | null) {
        this.name = name;
        this.textures = [];
    }

    /** Returns the name of this category. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns a copy of the textures list of this category, sorted by name (Java: an unmodifiable view). */
    public getTextures(): CatalogTexture[] {
        return this.textures.slice(0);
    }

    /** Returns the count of textures in this category. */
    public getTexturesCount(): number {
        return this.textures.length;
    }

    /**
     * Returns the texture at a given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is out of range
     */
    public getTexture(index: number): CatalogTexture {
        return this.textures[Objects.checkIndex(index, this.textures.length)];
    }

    /** Returns the index of the given <code>texture</code> (the same object), or -1 (always for null: the list holds no null). */
    public getIndexOfTexture(texture: CatalogTexture | null): number {
        return texture == null ? -1 : this.textures.indexOf(texture);
    }

    /** Adds a texture to this category at its sorted place (package-private in Java: called by <code>TexturesCatalog.add</code>). */
    add(texture: CatalogTexture): void {
        texture.setCategory(this);
        let index = Collections.binarySearch(this.textures, texture);
        if (index < 0) {
            index = -index - 1;
        }
        this.textures.splice(index, 0, texture);
    }

    /**
     * Deletes a texture from this category (package-private in Java: called by <code>TexturesCatalog.delete</code>).
     * @throws IllegalArgumentException if the texture doesn't exist in this category.
     */
    delete(texture: CatalogTexture): void {
        const textureIndex = this.textures.indexOf(texture);
        if (textureIndex === -1) {
            throw new IllegalArgumentException(this.name + " doesn't contain texture " + texture.getName());
        }
        // a copy of the list, so that a list returned by getTextures before is not changed
        this.textures = this.textures.slice(0);
        this.textures.splice(textureIndex, 1);
    }

    /** Returns true if this category and the one in parameter have the same name. */
    public equals(obj: unknown): boolean {
        return obj instanceof TexturesCategory && TexturesCategory.COMPARATOR.equals(this.name, obj.name);
    }

    /** Returns the hash code of the name (java.lang.String.hashCode). */
    public hashCode(): number {
        if (this.name == null) {
            throw new TypeError('Cannot invoke "String.hashCode()" because "this.name" is null');
        }
        return JavaString.hashCode(this.name);
    }

    /** Compares the names of this category and the one in parameter. */
    public compareTo(category: TexturesCategory): number {
        return TexturesCategory.COMPARATOR.compare(this.name, category.name);
    }
}
