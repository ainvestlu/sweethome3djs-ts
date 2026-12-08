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
 * A light source of a {@link Light light}.
 * @author Emmanuel Puybaret
 */
class LightSource {
    public static readonly __class: string = "com.eteks.sweethome3d.model.LightSource";

    private readonly x: number;

    private readonly y: number;

    private readonly z: number;

    private readonly color: number;

    private readonly diameter: number | null;

    /**
     * Creates a new light source. LightSource.java:40-42 gives the 4-argument shape a null diameter
     * (`this(x, y, z, color, null)`).
     * @java LightSource(float,float,float,int)
     * @java LightSource(float,float,float,int,java.lang.Float)
     */
    public constructor(x: number, y: number, z: number, color: number, diameter: number | null = null) {
        // Java's float and Float parameters (LS:40, :48): a double that is not a float is its float (docs/FORK.md, defect 404)
        this.x = Math.fround(x);
        this.y = Math.fround(y);
        this.z = Math.fround(z);
        this.color = color;
        this.diameter = diameter != null ? Math.fround(diameter) : null;
    }

    /** Returns the abscissa of this source. */
    public getX(): number {
        return this.x;
    }

    /** Returns the ordinate of this source. */
    public getY(): number {
        return this.y;
    }

    /** Returns the elevation of this source. */
    public getZ(): number {
        return this.z;
    }

    /** Returns the RGB color code of this source. */
    public getColor(): number {
        return this.color;
    }

    /** Returns the diameter of this source or <code>null</code> if it's not defined. */
    public getDiameter(): number | null {
        return this.diameter;
    }
}
