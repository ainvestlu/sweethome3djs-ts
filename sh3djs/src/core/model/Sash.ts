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
 * Creates a window sash.
 * @param {number} xAxis
 * @param {number} yAxis
 * @param {number} width
 * @param {number} startAngle
 * @param {number} endAngle
 * @class
 * @author Emmanuel Puybaret
 */
class Sash {
    /*private*/ xAxis: number;

    /*private*/ yAxis: number;

    /*private*/ width: number;

    /*private*/ startAngle: number;

    /*private*/ endAngle: number;

    public constructor(xAxis: number, yAxis: number, width: number, startAngle: number, endAngle: number) {
        if (this.xAxis === undefined) { this.xAxis = 0; }
        if (this.yAxis === undefined) { this.yAxis = 0; }
        if (this.width === undefined) { this.width = 0; }
        if (this.startAngle === undefined) { this.startAngle = 0; }
        if (this.endAngle === undefined) { this.endAngle = 0; }
        this.xAxis = xAxis;
        this.yAxis = yAxis;
        this.width = width;
        this.startAngle = startAngle;
        this.endAngle = endAngle;
    }

    /**
     * Returns the abscissa of the axis around which this sash turns, relatively to
     * the top left corner of the window or the door.
     * @return {number} a value in percentage of the width of the door or the window.
     */
    public getXAxis(): number {
        return this.xAxis;
    }

    /**
     * Returns the ordinate of the axis around which this sash turns, relatively to
     * the top left corner of the window or the door.
     * @return {number} a value in percentage of the depth of the door or the window.
     */
    public getYAxis(): number {
        return this.yAxis;
    }

    /**
     * Returns the width of this sash.
     * @return {number} a value in percentage of the width of the door or the window.
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the opening start angle of this sash.
     * @return {number} an angle in radians.
     */
    public getStartAngle(): number {
        return this.startAngle;
    }

    /**
     * Returns the opening end angle of this sash.
     * @return {number} an angle in radians.
     */
    public getEndAngle(): number {
        return this.endAngle;
    }
}
Sash["__class"] = "com.eteks.sweethome3d.model.Sash";


