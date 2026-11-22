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
 * Creates the bounds of a box from the coordinates of its lower and upper corners.
 * @param {number} xLower
 * @param {number} yLower
 * @param {number} zLower
 * @param {number} xUpper
 * @param {number} yUpper
 * @param {number} zUpper
 * @class
 * @author Emmanuel Puybaret
 */
class BoxBounds {
    /*private*/ xLower: number;

    /*private*/ yLower: number;

    /*private*/ zLower: number;

    /*private*/ xUpper: number;

    /*private*/ yUpper: number;

    /*private*/ zUpper: number;

    public constructor(xLower: number, yLower: number, zLower: number, xUpper: number, yUpper: number, zUpper: number) {
        if (this.xLower === undefined) { this.xLower = 0; }
        if (this.yLower === undefined) { this.yLower = 0; }
        if (this.zLower === undefined) { this.zLower = 0; }
        if (this.xUpper === undefined) { this.xUpper = 0; }
        if (this.yUpper === undefined) { this.yUpper = 0; }
        if (this.zUpper === undefined) { this.zUpper = 0; }
        this.xLower = xLower;
        this.yLower = yLower;
        this.zLower = zLower;
        this.xUpper = xUpper;
        this.yUpper = yUpper;
        this.zUpper = zUpper;
    }

    /**
     * Returns the abscissa of the lower corner of these bounds.
     * @return {number}
     */
    public getXLower(): number {
        return this.xLower;
    }

    /**
     * Returns the ordinate of the lower corner of these bounds.
     * @return {number}
     */
    public getYLower(): number {
        return this.yLower;
    }

    /**
     * Returns the elevation of the lower corner of these bounds.
     * @return {number}
     */
    public getZLower(): number {
        return this.zLower;
    }

    /**
     * Returns the abscissa of the upper corner of these bounds.
     * @return {number}
     */
    public getXUpper(): number {
        return this.xUpper;
    }

    /**
     * Returns the ordinate of the upper corner of these bounds.
     * @return {number}
     */
    public getYUpper(): number {
        return this.yUpper;
    }

    /**
     * Returns the elevation of the upper corner of these bounds.
     * @return {number}
     */
    public getZUpper(): number {
        return this.zUpper;
    }

    /**
     * Returns <code>true</code> if these bounds are equal to <code>object</code>.
     * @param {Object} object
     * @return {boolean}
     */
    public equals(object: any): boolean {
        if (object != null && object instanceof <any>BoxBounds){
            const bounds: BoxBounds = <BoxBounds>object;
            return bounds.xLower === this.xLower && bounds.yLower === this.yLower && bounds.zLower === this.zLower && bounds.xUpper === this.xUpper && bounds.yUpper === this.yUpper && bounds.zUpper === this.zUpper;
        }
        return false;
    }

    /**
     * Returns a hash code for these bounds.
     * @return {number}
     */
    public hashCode(): number {
        let hashCode: number = /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.xLower) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.yLower) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.zLower);
        hashCode += 31 * (/* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.xUpper) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.yUpper) + /* floatToIntBits */((f) => { let buf = new ArrayBuffer(4); (new Float32Array(buf))[0]=f; return (new Uint32Array(buf))[0]; })(this.zUpper));
        return hashCode;
    }
}
BoxBounds["__class"] = "com.eteks.sweethome3d.model.BoxBounds";


