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
 * A piece of furniture used as a door or a window.
 * @author Emmanuel Puybaret
 */
interface DoorOrWindow extends PieceOfFurniture {
    /** Returns the default thickness of the wall in which this door or window should be placed, in percentage of its depth. */
    getWallThickness(): number;

    /** Returns the default distance that should lie outside of this door or window, in percentage of its depth. */
    getWallDistance(): number;

    /** Returns a copy of the sashes attached to this door or window, an empty array if it has none. */
    getSashes(): Sash[];

    /**
     * Returns the shape used to cut out walls that intersect this door or window, or <code>null</code>: the d attribute of an
     * <a href="http://www.w3.org/TR/SVG/paths.html">SVG path element</a> that fits in a square from (0, 0) to (1, 1), scaled
     * afterwards to the real size of this door or window.
     */
    getCutOutShape(): string | null;

    /**
     * Returns <code>true</code> if this door or window should cut out both sides of the walls it intersects, even if its front
     * or back side are within the wall thickness.
     */
    isWallCutOutOnBothSides(): boolean;

    /**
     * Returns <code>false</code> if the width and depth of this door or window may not be changed independently from each other.
     * When <code>false</code>, this door or window also makes a hole in the wall when it's placed, whatever its depth, if its
     * <code>boundToWall</code> flag is <code>true</code>.
     */
    isWidthDepthDeformable(): boolean;
}
