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
 * Creates a material instance from parameters.
 * @param {string} name
 * @param {string} key
 * @param {number} color
 * @param {HomeTexture} texture
 * @param {number} shininess
 * @class
 * @author Emmanuel Puybaret
 */
class HomeMaterial {
    /*private*/ name: string;

    /*private*/ key: string;

    /*private*/ color: number;

    /*private*/ texture: HomeTexture;

    /*private*/ shininess: number;

    public constructor(name?: any, key?: any, color?: any, texture?: any, shininess?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof key === 'string') || key === null) && ((typeof color === 'number') || color === null) && ((texture != null && texture instanceof <any>HomeTexture) || texture === null) && ((typeof shininess === 'number') || shininess === null)) {
            let __args = arguments;
            if (this.name === undefined) { this.name = null; } 
            if (this.key === undefined) { this.key = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            this.name = name;
            this.key = key;
            this.color = color;
            this.texture = texture;
            this.shininess = shininess;
        } else if (((typeof name === 'string') || name === null) && ((typeof key === 'number') || key === null) && ((color != null && color instanceof <any>HomeTexture) || color === null) && ((typeof texture === 'number') || texture === null) && shininess === undefined) {
            let __args = arguments;
            let color: any = __args[1];
            let texture: any = __args[2];
            let shininess: any = __args[3];
            {
                let __args = arguments;
                let key: any = null;
                if (this.name === undefined) { this.name = null; } 
                if (this.key === undefined) { this.key = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                if (this.shininess === undefined) { this.shininess = null; } 
                this.name = name;
                this.key = key;
                this.color = color;
                this.texture = texture;
                this.shininess = shininess;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.key === undefined) { this.key = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the name of this material.
     * @return {string} the name of the material or <code>null</code> if material has no name.
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the key of this material. If not <code>null</code>, this key should be used
     * as the unique identifier to find this material among the ones available on a model,
     * rather than the name of this material.
     * @return {string} the key of the material or <code>null</code> if material has no key.
     */
    public getKey(): string {
        return this.key;
    }

    /**
     * Returns the color of this material.
     * @return {number} the color of the material as RGB code or <code>null</code> if material color is unchanged.
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Returns the texture of this material.
     * @return {HomeTexture} the texture of the material or <code>null</code> if material texture is unchanged.
     */
    public getTexture(): HomeTexture {
        return this.texture;
    }

    /**
     * Returns the shininess of this material.
     * @return {number} a value between 0 (matt) and 1 (very shiny) or <code>null</code> if material shininess is unchanged.
     */
    public getShininess(): number {
        return this.shininess;
    }

    /**
     * Returns <code>true</code> if this material is equal to <code>object</code>.
     * @param {Object} object
     * @return {boolean}
     */
    public equals(object: any): boolean {
        if (object != null && object instanceof <any>HomeMaterial){
            const material: HomeMaterial = <HomeMaterial>object;
            return (material.name === this.name || (material.name != null && (material.name === this.name))) && (material.key === this.key || (material.key != null && (material.key === this.name))) && (material.color === this.color || (material.color != null && (material.color === this.color))) && (material.texture === this.texture || (material.texture != null && material.texture.equals(this.texture))) && (material.shininess === this.shininess || (material.shininess != null && (material.shininess === this.shininess)));
        }
        return false;
    }

    /**
     * Returns a hash code for this material.
     * @return {number}
     */
    public hashCode(): number {
        let hashCode: number = 0;
        if (this.name != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.name));
        }
        if (this.key != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.key));
        }
        if (this.color != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.color));
        }
        if (this.texture != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.texture));
        }
        if (this.shininess != null){
            hashCode += /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.shininess));
        }
        return hashCode;
    }
}
HomeMaterial["__class"] = "com.eteks.sweethome3d.model.HomeMaterial";


