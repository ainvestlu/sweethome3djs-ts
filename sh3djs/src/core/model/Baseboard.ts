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
 * A baseboard associated to wall.
 * @author Emmanuel Puybaret
 */
class Baseboard {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Baseboard";

    /**
     * The baseboards made by the public constructor and by <code>getInstance</code> (Baseboard.java:42 keeps weak references; the
     * JS edition holds the baseboards themselves).
     */
    private static readonly baseboardsCache: Baseboard[] = [];

    private readonly thickness: number;

    private readonly height: number;

    private readonly color: number | null;

    private readonly texture: HomeTexture | null;

    /**
     * Creates a baseboard. Baseboard.java:47-49 calls <code>this(height, thickness, color, texture, true)</code> on the private
     * constructor, whose parameters are <code>(thickness, height, ...)</code>: the first argument becomes the height and the
     * second the thickness, as in upstream's Java.
     * @java Baseboard(float,float,java.lang.Integer,com.eteks.sweethome3d.model.HomeTexture)
     */
    public constructor(thickness: number, height: number, color: number | null, texture: HomeTexture | null);
    /**
     * Creates a baseboard added to the cache only when <code>cached</code> is true (private in Java: the uncached baseboards of
     * <code>getInstance</code>).
     * @java Baseboard(float,float,java.lang.Integer,com.eteks.sweethome3d.model.HomeTexture,boolean)
     */
    public constructor(thickness: number, height: number, color: number | null, texture: HomeTexture | null, cached: boolean);
    public constructor(thickness: number, height: number, color: number | null, texture: HomeTexture | null, cached?: boolean) {
        if (cached === undefined) {
            // the public shape: this(height, thickness, color, texture, true)
            this.height = thickness;
            this.thickness = height;
            cached = true;
        } else {
            this.height = height;
            this.thickness = thickness;
        }
        this.color = color;
        this.texture = texture;
        if (cached) {
            Baseboard.baseboardsCache.push(this);
        }
    }

    /**
     * Returns a new baseboard of the given values, added to the cache unless an equal baseboard is there already (Java returns
     * the new instance either way).
     */
    public static getInstance(thickness: number, height: number, color: number | null, texture: HomeTexture | null): Baseboard {
        const baseboard = new Baseboard(thickness, height, color, texture, false);
        const cache = Baseboard.baseboardsCache;
        for (let i = cache.length - 1; i >= 0; i--) {
            const cachedBaseboard = cache[i];
            if (cachedBaseboard == null) {
                // a cleared weak reference in Java: removed
                cache.splice(i, 1);
            } else if (cachedBaseboard.equals(baseboard)) {
                return baseboard;
            }
        }
        cache.push(baseboard);
        return baseboard;
    }

    /** Returns the thickness of this baseboard. */
    public getThickness(): number {
        return this.thickness;
    }

    /** Returns the height of this baseboard. */
    public getHeight(): number {
        return this.height;
    }

    /** Returns the color of this baseboard, or <code>null</code>. */
    public getColor(): number | null {
        return this.color;
    }

    /** Returns the texture of this baseboard, or <code>null</code>. */
    public getTexture(): HomeTexture | null {
        return this.texture;
    }

    /** Returns <code>true</code> if <code>object</code> is a baseboard with the same thickness, height, color and texture. */
    public equals(object: unknown): boolean {
        return object instanceof Baseboard
            && object.thickness === this.thickness
            && object.height === this.height
            && object.color === this.color
            && (object.texture === this.texture || object.texture != null && object.texture.equals(this.texture));
    }

    /** Returns a hash code for this baseboard, in Java's int arithmetic (docs/FORK.md, defect 24). */
    public hashCode(): number {
        let hashCode = (Float.floatToIntBits(this.thickness) + Float.floatToIntBits(this.height)) | 0;
        if (this.color != null) {
            // java.lang.Integer.hashCode is the value
            hashCode = (hashCode + this.color) | 0;
        }
        if (this.texture != null) {
            hashCode = (hashCode + this.texture.hashCode()) | 0;
        }
        return hashCode;
    }
}
