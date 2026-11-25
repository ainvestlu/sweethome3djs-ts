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
 * An object that is selectable in home.
 * @author Emmanuel Puybaret
 */
interface Selectable {
    /** Returns the points of the shape surrounding this object: an array of the (x,y) coordinates of the rectangle. */
    getPoints(): number[][];

    /**
     * Returns <code>true</code> if this object intersects with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean;

    /** Returns <code>true</code> if this object contains the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>. */
    containsPoint(x: number, y: number, margin: number): boolean;

    /** Moves this object of (<code>dx</code>, <code>dy</code>) units. */
    move(dx: number, dy: number): void;

    /** Returns a clone of this object. */
    clone(): Selectable;
}
