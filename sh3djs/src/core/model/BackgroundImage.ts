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
 * Creates a background image.
 * @param {Object} image
 * @param {number} scaleDistance
 * @param {number} scaleDistanceXStart
 * @param {number} scaleDistanceYStart
 * @param {number} scaleDistanceXEnd
 * @param {number} scaleDistanceYEnd
 * @param {number} xOrigin
 * @param {number} yOrigin
 * @param {boolean} visible
 * @class
 * @author Emmanuel Puybaret
 */
class BackgroundImage {
    /*private*/ image: Content;

    /*private*/ scaleDistance: number;

    /*private*/ scaleDistanceXStart: number;

    /*private*/ scaleDistanceYStart: number;

    /*private*/ scaleDistanceXEnd: number;

    /*private*/ scaleDistanceYEnd: number;

    /*private*/ xOrigin: number;

    /*private*/ yOrigin: number;

    /*private*/ invisible: boolean;

    public constructor(image?: any, scaleDistance?: any, scaleDistanceXStart?: any, scaleDistanceYStart?: any, scaleDistanceXEnd?: any, scaleDistanceYEnd?: any, xOrigin?: any, yOrigin?: any, visible?: any) {
        if (((image != null && (image.constructor != null && image.constructor["__interfaces"] != null && image.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || image === null) && ((typeof scaleDistance === 'number') || scaleDistance === null) && ((typeof scaleDistanceXStart === 'number') || scaleDistanceXStart === null) && ((typeof scaleDistanceYStart === 'number') || scaleDistanceYStart === null) && ((typeof scaleDistanceXEnd === 'number') || scaleDistanceXEnd === null) && ((typeof scaleDistanceYEnd === 'number') || scaleDistanceYEnd === null) && ((typeof xOrigin === 'number') || xOrigin === null) && ((typeof yOrigin === 'number') || yOrigin === null) && ((typeof visible === 'boolean') || visible === null)) {
            let __args = arguments;
            if (this.image === undefined) { this.image = null; } 
            if (this.scaleDistance === undefined) { this.scaleDistance = 0; } 
            if (this.scaleDistanceXStart === undefined) { this.scaleDistanceXStart = 0; } 
            if (this.scaleDistanceYStart === undefined) { this.scaleDistanceYStart = 0; } 
            if (this.scaleDistanceXEnd === undefined) { this.scaleDistanceXEnd = 0; } 
            if (this.scaleDistanceYEnd === undefined) { this.scaleDistanceYEnd = 0; } 
            if (this.xOrigin === undefined) { this.xOrigin = 0; } 
            if (this.yOrigin === undefined) { this.yOrigin = 0; } 
            if (this.invisible === undefined) { this.invisible = false; } 
            this.image = image;
            this.scaleDistance = scaleDistance;
            this.scaleDistanceXStart = scaleDistanceXStart;
            this.scaleDistanceYStart = scaleDistanceYStart;
            this.scaleDistanceXEnd = scaleDistanceXEnd;
            this.scaleDistanceYEnd = scaleDistanceYEnd;
            this.xOrigin = xOrigin;
            this.yOrigin = yOrigin;
            this.invisible = !visible;
        } else if (((image != null && (image.constructor != null && image.constructor["__interfaces"] != null && image.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || image === null) && ((typeof scaleDistance === 'number') || scaleDistance === null) && ((typeof scaleDistanceXStart === 'number') || scaleDistanceXStart === null) && ((typeof scaleDistanceYStart === 'number') || scaleDistanceYStart === null) && ((typeof scaleDistanceXEnd === 'number') || scaleDistanceXEnd === null) && ((typeof scaleDistanceYEnd === 'number') || scaleDistanceYEnd === null) && ((typeof xOrigin === 'number') || xOrigin === null) && ((typeof yOrigin === 'number') || yOrigin === null) && visible === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let visible: any = true;
                if (this.image === undefined) { this.image = null; } 
                if (this.scaleDistance === undefined) { this.scaleDistance = 0; } 
                if (this.scaleDistanceXStart === undefined) { this.scaleDistanceXStart = 0; } 
                if (this.scaleDistanceYStart === undefined) { this.scaleDistanceYStart = 0; } 
                if (this.scaleDistanceXEnd === undefined) { this.scaleDistanceXEnd = 0; } 
                if (this.scaleDistanceYEnd === undefined) { this.scaleDistanceYEnd = 0; } 
                if (this.xOrigin === undefined) { this.xOrigin = 0; } 
                if (this.yOrigin === undefined) { this.yOrigin = 0; } 
                if (this.invisible === undefined) { this.invisible = false; } 
                this.image = image;
                this.scaleDistance = scaleDistance;
                this.scaleDistanceXStart = scaleDistanceXStart;
                this.scaleDistanceYStart = scaleDistanceYStart;
                this.scaleDistanceXEnd = scaleDistanceXEnd;
                this.scaleDistanceYEnd = scaleDistanceYEnd;
                this.xOrigin = xOrigin;
                this.yOrigin = yOrigin;
                this.invisible = !visible;
            }
            if (this.image === undefined) { this.image = null; } 
            if (this.scaleDistance === undefined) { this.scaleDistance = 0; } 
            if (this.scaleDistanceXStart === undefined) { this.scaleDistanceXStart = 0; } 
            if (this.scaleDistanceYStart === undefined) { this.scaleDistanceYStart = 0; } 
            if (this.scaleDistanceXEnd === undefined) { this.scaleDistanceXEnd = 0; } 
            if (this.scaleDistanceYEnd === undefined) { this.scaleDistanceYEnd = 0; } 
            if (this.xOrigin === undefined) { this.xOrigin = 0; } 
            if (this.yOrigin === undefined) { this.yOrigin = 0; } 
            if (this.invisible === undefined) { this.invisible = false; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the image content of this background image.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Returns the distance used to compute the scale of this image.
     * @return {number}
     */
    public getScaleDistance(): number {
        return this.scaleDistance;
    }

    /**
     * Returns the abscissa of the start point used to compute
     * the scale of this image.
     * @return {number}
     */
    public getScaleDistanceXStart(): number {
        return this.scaleDistanceXStart;
    }

    /**
     * Returns the ordinate of the start point used to compute
     * the scale of this image.
     * @return {number}
     */
    public getScaleDistanceYStart(): number {
        return this.scaleDistanceYStart;
    }

    /**
     * Returns the abscissa of the end point used to compute
     * the scale of this image.
     * @return {number}
     */
    public getScaleDistanceXEnd(): number {
        return this.scaleDistanceXEnd;
    }

    /**
     * Returns the ordinate of the end point used to compute
     * the scale of this image.
     * @return {number}
     */
    public getScaleDistanceYEnd(): number {
        return this.scaleDistanceYEnd;
    }

    /**
     * Returns the scale of this image.
     * @return {number}
     */
    public getScale(): number {
        return BackgroundImage.getScale(this.scaleDistance, this.scaleDistanceXStart, this.scaleDistanceYStart, this.scaleDistanceXEnd, this.scaleDistanceYEnd);
    }

    /**
     * Returns the scale equal to <code>scaleDistance</code> divided
     * by the distance between the points
     * (<code>scaleDistanceXStart</code>, <code>scaleDistanceYStart</code>)
     * and (<code>scaleDistanceXEnd</code>, <code>scaleDistanceYEnd</code>).
     * @param {number} scaleDistance
     * @param {number} scaleDistanceXStart
     * @param {number} scaleDistanceYStart
     * @param {number} scaleDistanceXEnd
     * @param {number} scaleDistanceYEnd
     * @return {number}
     */
    public static getScale(scaleDistance: number, scaleDistanceXStart: number, scaleDistanceYStart: number, scaleDistanceXEnd: number, scaleDistanceYEnd: number): number {
        return <number>(scaleDistance / java.awt.geom.Point2D.distance(scaleDistanceXStart, scaleDistanceYStart, scaleDistanceXEnd, scaleDistanceYEnd));
    }

    /**
     * Returns the origin abscissa of this image.
     * @return {number}
     */
    public getXOrigin(): number {
        return this.xOrigin;
    }

    /**
     * Returns the origin ordinate of this image.
     * @return {number}
     */
    public getYOrigin(): number {
        return this.yOrigin;
    }

    /**
     * Returns <code>true</code> if this image is visible in plan.
     * @return {boolean}
     */
    public isVisible(): boolean {
        return !this.invisible;
    }
}
BackgroundImage["__class"] = "com.eteks.sweethome3d.model.BackgroundImage";


