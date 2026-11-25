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
 * A catalog of texture images used as patterns to fill plan areas.
 * @author Emmanuel Puybaret
 */
class PatternsCatalog {
    public static readonly __class: string = "com.eteks.sweethome3d.model.PatternsCatalog";

    private readonly patterns: TextureImage[];

    /** Creates a patterns catalog holding a copy of <code>patterns</code>. */
    public constructor(patterns: TextureImage[]) {
        this.patterns = patterns.slice(0);
    }

    /** Returns a copy of the patterns list (Java: an unmodifiable view). */
    public getPatterns(): TextureImage[] {
        return this.patterns.slice(0);
    }

    /** Returns the count of patterns in this catalog. */
    public getPatternsCount(): number {
        return this.patterns.length;
    }

    /**
     * Returns the pattern at a given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is out of range
     * @java getPattern(int)
     */
    public getPattern(index: number): TextureImage;
    /**
     * Returns the pattern with a given <code>name</code>.
     * @throws IllegalArgumentException if no pattern with the given <code>name</code> exists
     * @java getPattern(java.lang.String)
     */
    public getPattern(name: string | null): TextureImage;
    public getPattern(indexOrName: number | string | null): TextureImage {
        if (typeof indexOrName === 'number') {
            return this.patterns[Objects.checkIndex(indexOrName, this.patterns.length)];
        } else {
            for (const pattern of this.patterns) {
                if (indexOrName == null) {
                    // Java: name.equals(pattern.getName()) dereferences the name
                    throw new TypeError('Cannot invoke "String.equals(Object)" because "name" is null');
                }
                if (indexOrName === pattern.getName()) {
                    return pattern;
                }
            }
            throw new IllegalArgumentException("No pattern with name " + indexOrName);
        }
    }
}
