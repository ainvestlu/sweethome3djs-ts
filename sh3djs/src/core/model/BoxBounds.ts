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
 * Bounds of a box.
 * @author Emmanuel Puybaret
 */
class BoxBounds {
    public static readonly __class: string = "com.eteks.sweethome3d.model.BoxBounds";

    private readonly xLower: number;

    private readonly yLower: number;

    private readonly zLower: number;

    private readonly xUpper: number;

    private readonly yUpper: number;

    private readonly zUpper: number;

    /** Creates the bounds of a box from the coordinates of its lower and upper corners. */
    public constructor(xLower: number, yLower: number, zLower: number, xUpper: number, yUpper: number, zUpper: number) {
        // Java's float parameters (BX:42-43): a double that is not a float is its float (docs/FORK.md, defect 405)
        this.xLower = Math.fround(xLower);
        this.yLower = Math.fround(yLower);
        this.zLower = Math.fround(zLower);
        this.xUpper = Math.fround(xUpper);
        this.yUpper = Math.fround(yUpper);
        this.zUpper = Math.fround(zUpper);
    }

    /** Returns the abscissa of the lower corner of these bounds. */
    public getXLower(): number {
        return this.xLower;
    }

    /** Returns the ordinate of the lower corner of these bounds. */
    public getYLower(): number {
        return this.yLower;
    }

    /** Returns the elevation of the lower corner of these bounds. */
    public getZLower(): number {
        return this.zLower;
    }

    /** Returns the abscissa of the upper corner of these bounds. */
    public getXUpper(): number {
        return this.xUpper;
    }

    /** Returns the ordinate of the upper corner of these bounds. */
    public getYUpper(): number {
        return this.yUpper;
    }

    /** Returns the elevation of the upper corner of these bounds. */
    public getZUpper(): number {
        return this.zUpper;
    }

    /** Returns <code>true</code> if <code>object</code> is bounds with the same six coordinates. */
    public equals(object: unknown): boolean {
        return object instanceof BoxBounds
            && object.xLower === this.xLower
            && object.yLower === this.yLower
            && object.zLower === this.zLower
            && object.xUpper === this.xUpper
            && object.yUpper === this.yUpper
            && object.zUpper === this.zUpper;
    }

    /**
     * Returns a hash code for these bounds: the <code>Float.floatToIntBits</code> of the lower coordinates, plus 31 times
     * those of the upper ones, in Java's int arithmetic (docs/FORK.md, defect 19).
     */
    public hashCode(): number {
        const lower = (Floats.floatToIntBits(this.xLower) + Floats.floatToIntBits(this.yLower) + Floats.floatToIntBits(this.zLower)) | 0;
        const upper = (Floats.floatToIntBits(this.xUpper) + Floats.floatToIntBits(this.yUpper) + Floats.floatToIntBits(this.zUpper)) | 0;
        return (lower + 31 * upper) | 0;
    }
}
