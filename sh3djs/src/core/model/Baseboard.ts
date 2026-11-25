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
 * Creates a baseboard.
 * @param {number} thickness
 * @param {number} height
 * @param {number} color
 * @param {HomeTexture} texture
 * @class
 * @author Emmanuel Puybaret
 */
class Baseboard {
    /*private*/ thickness: number;

    /*private*/ height: number;

    /*private*/ color: number;

    /*private*/ texture: HomeTexture;

    static baseboardsCache: Array<Baseboard> = [];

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
        if (cached){
            /* add */(Baseboard.baseboardsCache.push(this)>0);
        }
    }

    /**
     * Returns an instance of this class matching the given parameters.
     * @param {number} thickness
     * @param {number} height
     * @param {number} color
     * @param {HomeTexture} texture
     * @return {Baseboard}
     */
    public static getInstance(thickness: number, height: number, color: number, texture: HomeTexture): Baseboard {
        const baseboard: Baseboard = new Baseboard(thickness, height, color, texture, false);
        for(let i: number = /* size */(<number>Baseboard.baseboardsCache.length) - 1; i >= 0; i--) {{
            const cachedBaseboard: Baseboard = /* get *//* get */Baseboard.baseboardsCache[i];
            if (cachedBaseboard == null){
                /* remove */Baseboard.baseboardsCache.splice(i, 1)[0];
            } else if (cachedBaseboard.equals(baseboard)){
                return baseboard;
            }
        };}
        /* add */(Baseboard.baseboardsCache.push(baseboard)>0);
        return baseboard;
    }

    /**
     * Returns the thickness of this baseboard.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Returns the height of this baseboard.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the color of this baseboard.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Returns the texture of this baseboard.
     * @return {HomeTexture}
     */
    public getTexture(): HomeTexture {
        return this.texture;
    }

    /**
     * Returns <code>true</code> if this baseboard is equal to <code>object</code>.
     * @param {Object} object
     * @return {boolean}
     */
    public equals(object: any): boolean {
        if (object != null && object instanceof <any>Baseboard){
            const baseboard: Baseboard = <Baseboard>object;
            return baseboard.thickness === this.thickness && baseboard.height === this.height && (baseboard.color === this.color || baseboard.color != null && (baseboard.color === this.color)) && (baseboard.texture === this.texture || baseboard.texture != null && baseboard.texture.equals(this.texture));
        }
        return false;
    }

    /**
     * Returns a hash code for this baseboard, in Java's int arithmetic (docs/FORK.md, defect 24).
     * @return {number}
     */
    public hashCode(): number {
        let hashCode: number = (Float.floatToIntBits(this.thickness) + Float.floatToIntBits(this.height)) | 0;
        if (this.color != null){
            // java.lang.Integer.hashCode is the value
            hashCode = (hashCode + this.color) | 0;
        }
        if (this.texture != null){
            hashCode = (hashCode + this.texture.hashCode()) | 0;
        }
        return hashCode;
    }
}
Baseboard["__class"] = "com.eteks.sweethome3d.model.Baseboard";


