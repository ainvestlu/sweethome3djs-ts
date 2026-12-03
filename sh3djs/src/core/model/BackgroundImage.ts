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
 * The image displayed in background of the plan.
 * @author Emmanuel Puybaret
 */
class BackgroundImage {
    public static readonly __class: string = "com.eteks.sweethome3d.model.BackgroundImage";

    private readonly image: Content | null;

    private readonly scaleDistance: number;

    private readonly scaleDistanceXStart: number;

    private readonly scaleDistanceYStart: number;

    private readonly scaleDistanceXEnd: number;

    private readonly scaleDistanceYEnd: number;

    private readonly xOrigin: number;

    private readonly yOrigin: number;

    /** An invisible field rather than a visible one, so that images created before version 1.8 read false (BackgroundImage.java:69-70). */
    private readonly invisible: boolean;

    /**
     * Creates a background image, visible unless <code>visible</code> is false (the 8-argument shape passes true,
     * BackgroundImage.java:49-50).
     * @java BackgroundImage(com.eteks.sweethome3d.model.Content,float,float,float,float,float,float,float)
     * @java BackgroundImage(com.eteks.sweethome3d.model.Content,float,float,float,float,float,float,float,boolean)
     */
    public constructor(image: Content | null, scaleDistance: number, scaleDistanceXStart: number, scaleDistanceYStart: number,
                       scaleDistanceXEnd: number, scaleDistanceYEnd: number, xOrigin: number, yOrigin: number, visible: boolean = true) {
        // Java's float parameters (BI:45-48, :57-60): a double that is not a float is its float (docs/FORK.md, defect 403)
        this.image = image;
        this.scaleDistance = Math.fround(scaleDistance);
        this.scaleDistanceXStart = Math.fround(scaleDistanceXStart);
        this.scaleDistanceYStart = Math.fround(scaleDistanceYStart);
        this.scaleDistanceXEnd = Math.fround(scaleDistanceXEnd);
        this.scaleDistanceYEnd = Math.fround(scaleDistanceYEnd);
        this.xOrigin = Math.fround(xOrigin);
        this.yOrigin = Math.fround(yOrigin);
        this.invisible = !visible;
    }

    /** Returns the image content of this background image. */
    public getImage(): Content | null {
        return this.image;
    }

    /** Returns the distance used to compute the scale of this image. */
    public getScaleDistance(): number {
        return this.scaleDistance;
    }

    /** Returns the abscissa of the start point used to compute the scale of this image. */
    public getScaleDistanceXStart(): number {
        return this.scaleDistanceXStart;
    }

    /** Returns the ordinate of the start point used to compute the scale of this image. */
    public getScaleDistanceYStart(): number {
        return this.scaleDistanceYStart;
    }

    /** Returns the abscissa of the end point used to compute the scale of this image. */
    public getScaleDistanceXEnd(): number {
        return this.scaleDistanceXEnd;
    }

    /** Returns the ordinate of the end point used to compute the scale of this image. */
    public getScaleDistanceYEnd(): number {
        return this.scaleDistanceYEnd;
    }

    /** Returns the scale of this image. */
    public getScale(): number {
        return BackgroundImage.getScale(this.scaleDistance, this.scaleDistanceXStart, this.scaleDistanceYStart,
            this.scaleDistanceXEnd, this.scaleDistanceYEnd);
    }

    /**
     * Returns the scale equal to <code>scaleDistance</code> divided by the distance between the points
     * (<code>scaleDistanceXStart</code>, <code>scaleDistanceYStart</code>) and (<code>scaleDistanceXEnd</code>,
     * <code>scaleDistanceYEnd</code>). Java casts the double quotient to a float (BackgroundImage.java:138); the core keeps the
     * double, a float result compared as a float (ruling P3-C): it rounds to floats only where Java's float changes an integer, a
     * boolean or a stored value (ruling PR-5) and in the hash codes (<code>Float.floatToIntBits</code>).
     */
    public static getScale(scaleDistance: number, scaleDistanceXStart: number, scaleDistanceYStart: number,
                           scaleDistanceXEnd: number, scaleDistanceYEnd: number): number {
        return scaleDistance / java.awt.geom.Point2D.distance(scaleDistanceXStart, scaleDistanceYStart, scaleDistanceXEnd, scaleDistanceYEnd);
    }

    /** Returns the origin abscissa of this image. */
    public getXOrigin(): number {
        return this.xOrigin;
    }

    /** Returns the origin ordinate of this image. */
    public getYOrigin(): number {
        return this.yOrigin;
    }

    /** Returns <code>true</code> if this image is visible in plan. */
    public isVisible(): boolean {
        return !this.invisible;
    }
}
