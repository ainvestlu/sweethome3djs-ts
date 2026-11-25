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
 * Creates a patterns catalog.
 * @param {*[]} patterns
 * @class
 * @author Emmanuel Puybaret
 */
class PatternsCatalog {
    /*private*/ patterns: Array<TextureImage>;

    public constructor(patterns: Array<TextureImage>) {
        if (this.patterns === undefined) { this.patterns = null; }
        this.patterns = <any>(patterns.slice(0));
    }

    /**
     * Returns the patterns list.
     * @return {*[]} a list of furniture.
     */
    public getPatterns(): Array<TextureImage> {
        return /* unmodifiableList */this.patterns.slice(0);
    }

    /**
     * Returns the count of patterns in this category.
     * @return {number}
     */
    public getPatternsCount(): number {
        return /* size */(<number>this.patterns.length);
    }

    public getPattern$int(index: number): TextureImage {
        return /* get */this.patterns[Objects.checkIndex(index, this.patterns.length)];
    }

    public getPattern$java_lang_String(name: string): TextureImage {
        for(let index = 0; index < this.patterns.length; index++) {
            let pattern = this.patterns[index];
            {
                if (name == null) {
                    // Java: name.equals(pattern.getName()) dereferences the name
                    throw new TypeError('Cannot invoke "String.equals(Object)" because "name" is null');
                }
                if (name === pattern.getName()){
                    return pattern;
                }
            }
        }
        throw new IllegalArgumentException("No pattern with name " + name);
    }

    /**
     * Returns the pattern with a given <code>name</code>.
     * @throws IllegalArgumentException if no pattern with the given <code>name</code> exists
     * @param {string} name
     * @return {Object}
     */
    public getPattern(name?: any): TextureImage {
        if (((typeof name === 'string') || name === null)) {
            return <any>this.getPattern$java_lang_String(name);
        } else if (((typeof name === 'number') || name === null)) {
            return <any>this.getPattern$int(name);
        } else throw new Error('invalid overload');
    }
}
PatternsCatalog["__class"] = "com.eteks.sweethome3d.model.PatternsCatalog";


