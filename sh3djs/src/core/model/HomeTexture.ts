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
 * Creates a home texture from an existing one with customized parameters.
 * @param {Object} texture the texture from which data are copied
 * @param {number} xOffset the offset applied to the texture along X axis in percentage of its width
 * @param {number} yOffset the offset applied to the texture along Y axis in percentage of its height
 * @param {number} angle   the rotation angle applied to the texture
 * @param {number} scale   the scale applied to the texture
 * @param {boolean} fittingArea if <code>true</code> the texture will fit at its best the area to which it's applied
 * @param {boolean} leftToRightOriented orientation used on the texture when applied on objects seen from front
 * @class
 * @author Emmanuel Puybaret
 */
class HomeTexture implements TextureImage {
    /*private*/ catalogId: string;

    /*private*/ name: string;

    /*private*/ creator: string;

    /*private*/ image: Content;

    /*private*/ width: number;

    /*private*/ height: number;

    /*private*/ xOffset: number;

    /*private*/ yOffset: number;

    /*private*/ angle: number;

    /*private*/ scale: number;

    /*private*/ fittingArea: boolean;

    /*private*/ leftToRightOriented: boolean;

    /**
     * Creates a home texture from an existing one, not turned, at scale 1, left to right oriented.
     * @param texture the texture from which data are copied
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage)
     */
    public constructor(texture: TextureImage);
    /**
     * Creates a home texture from an existing one with a customized angle, left to right oriented.
     * @param angle the rotation angle applied to the texture
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage,float)
     */
    public constructor(texture: TextureImage, angle: number);
    /**
     * Creates a home texture from an existing one with a customized angle and orientation.
     * @param leftToRightOriented orientation used on the texture when applied on objects seen from front
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage,float,boolean)
     */
    public constructor(texture: TextureImage, angle: number, leftToRightOriented: boolean);
    /**
     * Creates a home texture from an existing one with a customized angle, scale and orientation.
     * @param scale the scale applied to the texture
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage,float,float,boolean)
     */
    public constructor(texture: TextureImage, angle: number, scale: number, leftToRightOriented: boolean);
    /**
     * Creates a home texture from an existing one with customized offsets, angle, scale and orientation.
     * @param xOffset the offset applied to the texture along X axis in percentage of its width
     * @param yOffset the offset applied to the texture along Y axis in percentage of its height
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage,float,float,float,float,boolean)
     */
    public constructor(texture: TextureImage, xOffset: number, yOffset: number, angle: number, scale: number, leftToRightOriented: boolean);
    /**
     * Creates a home texture from an existing one with customized parameters.
     * @param fittingArea if <code>true</code> the texture will fit at its best the area to which it's applied
     * @java HomeTexture(com.eteks.sweethome3d.model.TextureImage,float,float,float,float,boolean,boolean)
     */
    public constructor(texture: TextureImage, xOffset: number, yOffset: number, angle: number, scale: number, fittingArea: boolean,
                       leftToRightOriented: boolean);
    public constructor(texture: TextureImage, xOffset?: number, yOffset?: number | boolean, angle?: number | boolean, scale?: number,
                       fittingArea?: boolean, leftToRightOriented?: boolean) {
        // The parameters are those of the 7-argument shape; a shorter shape's arguments are moved to their places with the
        // defaults its this(...) call gives (HT:50-101)
        if (arguments.length <= 3) {
            // (texture[, angle[, leftToRightOriented]]), HT:50-75: this(texture, 0, 0, angle, 1, false, leftToRightOriented), the
            // angle 0 and left to right by default
            leftToRightOriented = yOffset === undefined ? true : <boolean>yOffset;
            angle = xOffset === undefined ? 0 : xOffset;
            xOffset = 0;
            yOffset = 0;
            scale = 1;
            fittingArea = false;
        } else if (arguments.length === 4) {
            // (texture, angle, scale, leftToRightOriented), HT:85-87: this(texture, 0, 0, angle, scale, false, leftToRightOriented)
            leftToRightOriented = <boolean>angle;
            angle = xOffset;
            scale = <number>yOffset;
            xOffset = 0;
            yOffset = 0;
            fittingArea = false;
        } else if (arguments.length === 6) {
            // (texture, xOffset, yOffset, angle, scale, leftToRightOriented), HT:99-101: fittingArea false
            leftToRightOriented = fittingArea;
            fittingArea = false;
        } else {
            // (texture, xOffset, yOffset, angle, scale, fittingArea, leftToRightOriented), HT:114: each argument in its place
        }
        // HT:115-132; the catalog id first, the order of the fields of the instance (a null texture throws at getName, as Java's
        // NullPointerException)
        if (texture instanceof HomeTexture) {
            this.catalogId = texture.getCatalogId();
        } else if (texture instanceof CatalogTexture) {
            this.catalogId = texture.getId();
        } else {
            this.catalogId = null;
        }
        this.name = texture.getName();
        this.creator = texture.getCreator();
        this.image = texture.getImage();
        this.width = texture.getWidth();
        this.height = texture.getHeight();
        this.xOffset = <number>xOffset;
        this.yOffset = <number>yOffset;
        this.angle = <number>angle;
        this.scale = <number>scale;
        this.fittingArea = <boolean>fittingArea;
        this.leftToRightOriented = <boolean>leftToRightOriented;
    }

    /**
     * Returns the catalog ID of this texture or <code>null</code> if it doesn't exist.
     * @return {string}
     */
    public getCatalogId(): string {
        return this.catalogId;
    }

    /**
     * Returns the name of this texture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the creator of this texture.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Returns the content of the image used for this texture.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Returns the width of the image in centimeters.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the height of the image in centimeters.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the offset applied to the texture along X axis in percentage of its width.
     * @return {number}
     */
    public getXOffset(): number {
        return this.xOffset;
    }

    /**
     * Returns the offset applied to the texture along Y axis in percentage of its height.
     * @return {number}
     */
    public getYOffset(): number {
        return this.yOffset;
    }

    /**
     * Returns the angle of rotation in radians applied to this texture.
     * @return {number}
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Returns the scale applied to this texture.
     * @return {number}
     */
    public getScale(): number {
        return this.scale;
    }

    /**
     * Returns <code>true</code> the texture should fit the area to which it's applied.
     * @return {boolean}
     */
    public isFittingArea(): boolean {
        return this.fittingArea;
    }

    /**
     * Sets whether the texture should fit the area to which it's applied.
     * @param {boolean} fittingArea
     */
    public setFittingArea(fittingArea: boolean) {
        this.fittingArea = fittingArea;
    }

    /**
     * Returns <code>true</code> if the objects using this texture should take into account
     * the orientation of the texture.
     * @return {boolean}
     */
    public isLeftToRightOriented(): boolean {
        return this.leftToRightOriented;
    }

    /**
     * Returns <code>true</code> if the object in parameter is equal to this texture.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        if (obj === this){
            return true;
        } else if (obj != null && obj instanceof <any>HomeTexture){
            const texture: HomeTexture = <HomeTexture>obj;
            return (texture.name === this.name || texture.name != null && (texture.name === this.name)) && (texture.image === this.image || texture.image != null && /* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(texture.image,this.image))) && texture.width === this.width && texture.height === this.height && texture.xOffset === this.xOffset && texture.yOffset === this.yOffset && texture.fittingArea === this.fittingArea && texture.leftToRightOriented === this.leftToRightOriented && texture.angle === this.angle && texture.scale === this.scale;
        } else {
            return false;
        }
    }

    /**
     * Returns a hash code for this texture.
     * @return {number}
     */
    public hashCode(): number {
        // HT:276-283, every sum wrapped to Java's int (docs/FORK.md, defect 40)
        return ((this.name != null ? JavaString.hashCode(this.name) : 0)
            + (this.image != null ? /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.image)) : 0)
            + Float.floatToIntBits(this.width)
            + Float.floatToIntBits(this.height)
            + Float.floatToIntBits(this.xOffset)
            + Float.floatToIntBits(this.yOffset)
            + Float.floatToIntBits(this.angle)
            + Float.floatToIntBits(this.scale)) | 0;
    }
}
HomeTexture["__class"] = "com.eteks.sweethome3d.model.HomeTexture";
HomeTexture["__interfaces"] = ["com.eteks.sweethome3d.model.TextureImage"];



