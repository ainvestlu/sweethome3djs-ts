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
 * The view that displays the 3D view of a home.
 * @author Emmanuel Puybaret
 * @class
 */
interface View3D extends View {
    /**
     * Returns the closest {@link Selectable} object at component coordinates (x, y),
     * or <code>null</code> if not found.
     * @param {number} x
     * @param {number} y
     * @return {Object}
     */
    getClosestSelectableItemAt(x: number, y: number): Selectable | null;

    /**
     * Returns the coordinates of the 3D point matching the point (x, y) in component coordinates space.
     * @param {number} x
     * @param {number} y
     * @return {float[]}
     */
    convertPixelLocationToVirtualWorld(x: number, y: number): number[];

    /**
     * Returns the coordinates of the 3D point intersecting the plane at the given <code>elevation</code>
     * in the direction joining camera location and component coordinates (x, y).
     * @param {number} x
     * @param {number} y
     * @param {number} elevation
     * @return {float[]}
     */
    getVirtualWorldPointAt(x: number, y: number, elevation: number): number[];
}

