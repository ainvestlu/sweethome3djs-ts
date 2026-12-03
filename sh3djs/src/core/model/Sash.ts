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
 * A sash (moving part) of a door or a window.
 * @author Emmanuel Puybaret
 */
class Sash {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Sash";

    private readonly xAxis: number;

    private readonly yAxis: number;

    private readonly width: number;

    private readonly startAngle: number;

    private readonly endAngle: number;

    /** Creates a window sash. */
    public constructor(xAxis: number, yAxis: number, width: number, startAngle: number, endAngle: number) {
        // Java's float parameters (Sash.java:41-44, defect 336)
        this.xAxis = Math.fround(xAxis);
        this.yAxis = Math.fround(yAxis);
        this.width = Math.fround(width);
        this.startAngle = Math.fround(startAngle);
        this.endAngle = Math.fround(endAngle);
    }

    /**
     * Returns the abscissa of the axis around which this sash turns, relatively to the top left corner of the window or the door,
     * in percentage of the width of the door or the window.
     */
    public getXAxis(): number {
        return this.xAxis;
    }

    /**
     * Returns the ordinate of the axis around which this sash turns, relatively to the top left corner of the window or the door,
     * in percentage of the depth of the door or the window.
     */
    public getYAxis(): number {
        return this.yAxis;
    }

    /** Returns the width of this sash, in percentage of the width of the door or the window. */
    public getWidth(): number {
        return this.width;
    }

    /** Returns the opening start angle of this sash, in radians. */
    public getStartAngle(): number {
        return this.startAngle;
    }

    /** Returns the opening end angle of this sash, in radians. */
    public getEndAngle(): number {
        return this.endAngle;
    }
}
