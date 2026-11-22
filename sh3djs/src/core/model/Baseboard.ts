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

    static baseboardsCache: Array<Baseboard>; public static baseboardsCache_$LI$(): Array<Baseboard> { if (Baseboard.baseboardsCache == null) { Baseboard.baseboardsCache = []; }  return Baseboard.baseboardsCache; }

    public constructor(thickness?: any, height?: any, color?: any, texture?: any, cached?: any) {
        if (((typeof thickness === 'number') || thickness === null) && ((typeof height === 'number') || height === null) && ((typeof color === 'number') || color === null) && ((texture != null && texture instanceof <any>HomeTexture) || texture === null) && ((typeof cached === 'boolean') || cached === null)) {
            let __args = arguments;
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            this.height = height;
            this.thickness = thickness;
            this.color = color;
            this.texture = texture;
            if (cached){
                /* add */(Baseboard.baseboardsCache_$LI$().push(this)>0);
            }
        } else if (((typeof thickness === 'number') || thickness === null) && ((typeof height === 'number') || height === null) && ((typeof color === 'number') || color === null) && ((texture != null && texture instanceof <any>HomeTexture) || texture === null) && cached === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let thickness: any = __args[1];
                let height: any = __args[0];
                let cached: any = true;
                if (this.thickness === undefined) { this.thickness = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                this.height = height;
                this.thickness = thickness;
                this.color = color;
                this.texture = texture;
                if (cached){
                    /* add */(Baseboard.baseboardsCache_$LI$().push(this)>0);
                }
            }
            if (this.thickness === undefined) { this.thickness = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
        } else throw new Error('invalid overload');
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
        for(let i: number = /* size */(<number>Baseboard.baseboardsCache_$LI$().length) - 1; i >= 0; i--) {{
            const cachedBaseboard: Baseboard = /* get *//* get */Baseboard.baseboardsCache_$LI$()[i];
            if (cachedBaseboard == null){
                /* remove */Baseboard.baseboardsCache_$LI$().splice(i, 1)[0];
            } else if (cachedBaseboard.equals(baseboard)){
                return baseboard;
            }
        };}
        /* add */(Baseboard.baseboardsCache_$LI$().push(baseboard)>0);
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
     * Returns a hash code for this baseboard.
     * @return {number}
     */
    public hashCode(): number {
        let hashCode: number = /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.thickness) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.height);
        if (this.color != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.color));
        }
        if (this.texture != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.texture));
        }
        return hashCode;
    }
}
Baseboard["__class"] = "com.eteks.sweethome3d.model.Baseboard";


