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
 * Creates a new light source.
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} color
 * @param {number} diameter
 * @class
 * @author Emmanuel Puybaret
 */
class LightSource {
    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ z: number;

    /*private*/ color: number;

    /*private*/ diameter: number;

    public constructor(x?: any, y?: any, z?: any, color?: any, diameter?: any) {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof color === 'number') || color === null) && ((typeof diameter === 'number') || diameter === null)) {
            let __args = arguments;
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.diameter === undefined) { this.diameter = null; } 
            this.x = x;
            this.y = y;
            this.z = z;
            this.color = color;
            this.diameter = diameter;
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof color === 'number') || color === null) && diameter === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let diameter: any = null;
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.z === undefined) { this.z = 0; } 
                if (this.color === undefined) { this.color = 0; } 
                if (this.diameter === undefined) { this.diameter = null; } 
                this.x = x;
                this.y = y;
                this.z = z;
                this.color = color;
                this.diameter = diameter;
            }
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.color === undefined) { this.color = 0; } 
            if (this.diameter === undefined) { this.diameter = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the abscissa of this source.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Returns the ordinate of this source.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Returns the elevation of this source.
     * @return {number}
     */
    public getZ(): number {
        return this.z;
    }

    /**
     * Returns the RGB color code of this source.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Returns the diameter of this source or <code>null</code> if it's not defined.
     * @return {number}
     */
    public getDiameter(): number {
        return this.diameter;
    }
}
LightSource["__class"] = "com.eteks.sweethome3d.model.LightSource";


