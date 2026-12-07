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
 * An image used as texture on home 3D objects.
 * @author Emmanuel Puybaret
 */
class HomeTexture implements TextureImage {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeTexture";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    private readonly catalogId: string | null;

    private readonly name: string | null;

    private readonly creator: string | null;

    private readonly image: Content | null;

    private readonly width: number;

    private readonly height: number;

    private readonly xOffset: number;

    private readonly yOffset: number;

    private readonly angle: number;

    private readonly scale: number;

    private fittingArea: boolean;

    private readonly leftToRightOriented: boolean;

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
            leftToRightOriented = yOffset === undefined ? true : yOffset as boolean;
            angle = xOffset === undefined ? 0 : xOffset;
            xOffset = 0;
            yOffset = 0;
            scale = 1;
            fittingArea = false;
        } else if (arguments.length === 4) {
            // (texture, angle, scale, leftToRightOriented), HT:85-87: this(texture, 0, 0, angle, scale, false, leftToRightOriented)
            leftToRightOriented = angle as boolean;
            angle = xOffset;
            scale = yOffset as number;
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
        // the float parameters of every Java constructor (HT:60-114): a double that is not a float is its float (docs/FORK.md, defect 400)
        this.xOffset = Math.fround(xOffset as number);
        this.yOffset = Math.fround(yOffset as number);
        this.angle = Math.fround(angle as number);
        this.scale = Math.fround(scale as number);
        this.fittingArea = fittingArea as boolean;
        this.leftToRightOriented = leftToRightOriented as boolean;
    }

    /** Returns the catalog ID of this texture or <code>null</code> if it doesn't exist. */
    public getCatalogId(): string | null {
        return this.catalogId;
    }

    /** Returns the name of this texture. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns the creator of this texture. */
    public getCreator(): string | null {
        return this.creator;
    }

    /** Returns the content of the image used for this texture. */
    public getImage(): Content | null {
        return this.image;
    }

    /** Returns the width of the image in centimeters. */
    public getWidth(): number {
        return this.width;
    }

    /** Returns the height of the image in centimeters. */
    public getHeight(): number {
        return this.height;
    }

    /** Returns the offset applied to the texture along X axis in percentage of its width. */
    public getXOffset(): number {
        return this.xOffset;
    }

    /** Returns the offset applied to the texture along Y axis in percentage of its height. */
    public getYOffset(): number {
        return this.yOffset;
    }

    /** Returns the angle of rotation in radians applied to this texture. */
    public getAngle(): number {
        return this.angle;
    }

    /** Returns the scale applied to this texture. */
    public getScale(): number {
        return this.scale;
    }

    /** Returns <code>true</code> the texture should fit the area to which it's applied. */
    public isFittingArea(): boolean {
        return this.fittingArea;
    }

    /** Sets whether the texture should fit the area to which it's applied. */
    public setFittingArea(fittingArea: boolean): void {
        this.fittingArea = fittingArea;
    }

    /** Returns <code>true</code> if the objects using this texture should take into account the orientation of the texture. */
    public isLeftToRightOriented(): boolean {
        return this.leftToRightOriented;
    }

    /**
     * Returns <code>true</code> if the object in parameter is a texture of the same name, image, sizes and placement values (not
     * the catalog ID nor the creator).
     */
    public equals(obj: unknown): boolean {
        if (obj === this) {
            return true;
        } else if (obj instanceof HomeTexture) {
            return obj.name === this.name
                && (obj.image === this.image || obj.image != null && HomeTexture.contentEquals(obj.image, this.image))
                && obj.width === this.width
                && obj.height === this.height
                && obj.xOffset === this.xOffset
                && obj.yOffset === this.yOffset
                && obj.fittingArea === this.fittingArea
                && obj.leftToRightOriented === this.leftToRightOriented
                && obj.angle === this.angle
                && obj.scale === this.scale;
        } else {
            return false;
        }
    }

    /** Returns a hash code for this texture, in Java's int arithmetic (docs/FORK.md, defect 40). */
    public hashCode(): number {
        return ((this.name != null ? JavaString.hashCode(this.name) : 0)
            + (this.image != null ? HomeTexture.contentHashCode(this.image) : 0)
            + Float.floatToIntBits(this.width)
            + Float.floatToIntBits(this.height)
            + Float.floatToIntBits(this.xOffset)
            + Float.floatToIntBits(this.yOffset)
            + Float.floatToIntBits(this.angle)
            + Float.floatToIntBits(this.scale)) | 0;
    }

    /**
     * Returns <code>content.equals(other)</code>: the content's own <code>equals</code> (every content of the page is a
     * <code>URLContent</code>), else <code>Object.equals</code>, the identity.
     */
    private static contentEquals(content: Content, other: Content | null): boolean {
        const javaObject = content as { equals?(object: Content | null): boolean };
        return javaObject.equals ? javaObject.equals(other) : content === other;
    }

    /**
     * Returns <code>content.hashCode()</code>: the content's own <code>hashCode</code>, else Java's <code>Object.hashCode</code>,
     * the identity hash of the bridge <code>System.identityHashCode</code> (docs/FORK.md, defect 109).
     */
    private static contentHashCode(content: Content): number {
        const javaObject = content as { hashCode?(): number };
        return javaObject.hashCode ? javaObject.hashCode() : System.identityHashCode(content);
    }
}
HomeTexture["__interfaces"] = ["com.eteks.sweethome3d.model.TextureImage"];
