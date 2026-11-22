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
 * A piece of furniture.
 * @author Emmanuel Puybaret
 * @class
 */
interface PieceOfFurniture {
    /**
     * Returns the name of this piece of furniture.
     * @return {string}
     */
    getName(): string;

    /**
     * Returns the description of this piece of furniture.
     * @return {string}
     */
    getDescription(): string;

    /**
     * Returns the additional information associated to this piece, or <code>null</code>.
     * @return {string}
     */
    getInformation(): string;

    /**
     * Returns the license of this piece of furniture.
     * @return {string}
     */
    getLicense(): string;

    /**
     * Returns the depth of this piece of furniture.
     * @return {number}
     */
    getDepth(): number;

    /**
     * Returns the height of this piece of furniture.
     * @return {number}
     */
    getHeight(): number;

    /**
     * Returns the width of this piece of furniture.
     * @return {number}
     */
    getWidth(): number;

    /**
     * Returns the elevation of this piece of furniture.
     * @return {number}
     */
    getElevation(): number;

    /**
     * Returns the elevation at which should be placed an object dropped on this piece.
     * @return {number} a percentage of the height of this piece. A negative value means that the piece
     * should be ignored when an object is dropped on it.
     */
    getDropOnTopElevation(): number;

    /**
     * Returns <code>true</code> if this piece of furniture is movable.
     * @return {boolean}
     */
    isMovable(): boolean;

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window.
     * As this method existed before {@linkplain DoorOrWindow DoorOrWindow} interface,
     * you shouldn't rely on the value returned by this method to guess if a piece
     * is an instance of <code>DoorOrWindow</code> class.
     * @return {boolean}
     */
    isDoorOrWindow(): boolean;

    /**
     * Returns the icon of this piece of furniture.
     * @return {Object}
     */
    getIcon(): Content;

    /**
     * Returns the icon of this piece of furniture displayed in plan or <code>null</code>.
     * @return {Object}
     */
    getPlanIcon(): Content;

    /**
     * Returns the 3D model of this piece of furniture.
     * @return {Object}
     */
    getModel(): Content;

    /**
     * Returns flags that should apply on the model of this piece of furniture.
     * @return {number}
     */
    getModelFlags(): number;

    /**
     * Returns the size of the 3D model of this piece of furniture or <code>null</code> if not known.
     * @return {number}
     */
    getModelSize(): number;

    /**
     * Returns the rotation 3 by 3 matrix of this piece of furniture that ensures
     * its model is correctly oriented.
     * @return {float[][]}
     */
    getModelRotation(): number[][];

    /**
     * Returns the shape used to cut out upper levels when they intersect with the piece
     * like a staircase.
     * @return {string}
     */
    getStaircaseCutOutShape(): string;

    /**
     * Returns the creator of this piece or <code>null</code>.
     * @return {string}
     */
    getCreator(): string;

    /**
     * Returns <code>true</code> if the back face of the piece of furniture
     * model should be displayed.
     * @return {boolean}
     */
    isBackFaceShown(): boolean;

    /**
     * Returns the color of this piece of furniture.
     * @return {number}
     */
    getColor(): number;

    /**
     * Returns <code>true</code> if this piece is resizable.
     * @return {boolean}
     */
    isResizable(): boolean;

    /**
     * Returns <code>true</code> if this piece is deformable. The width, depth and height
     * of a deformable piece may change independently from each other.
     * @return {boolean}
     */
    isDeformable(): boolean;

    /**
     * Returns <code>true</code> if the width and depth of this piece may
     * be changed independently from each other.
     * @return {boolean}
     */
    isWidthDepthDeformable(): boolean;

    /**
     * Returns <code>false</code> if this piece should always keep the same color or texture.
     * @return {boolean}
     */
    isTexturable(): boolean;

    /**
     * Returns <code>false</code> if this piece should not rotate around an horizontal axis.
     * @return {boolean}
     */
    isHorizontallyRotatable(): boolean;

    /**
     * Returns the price of this piece of furniture or <code>null</code>.
     * @return {Big}
     */
    getPrice(): Big;

    /**
     * Returns the Value Added Tax percentage applied to the price of this piece of furniture.
     * @return {Big}
     */
    getValueAddedTaxPercentage(): Big;

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code>
     * if it has no price or default currency should be used.
     * @return {string}
     */
    getCurrency(): string;

    /**
     * Returns the value of an additional property <code>name</code> of this piece.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist or if it's not a string.
     * @param {string} name
     */
    getProperty(name: string): string;

    /**
     * Returns the names of the additional properties of this piece.
     * @return {string[]} a collection of all the names of the properties
     */
    getPropertyNames(): Array<string>;

    /**
     * Returns the value of an additional content <code>name</code> associated to this piece.
     * @return {Object} the value of the content or <code>null</code> if it doesn't exist or if it's not a content.
     * @param {string} name
     */
    getContentProperty(name: string): Content;

    /**
     * Returns <code>true</code> if the type of given additional property is a content.
     * @param {string} name
     * @return {boolean}
     */
    isContentProperty(name: string): boolean;
}

namespace PieceOfFurniture {

    /**
     * The default cut out shape that covers a 1 unit wide square.
     */
    export const DEFAULT_CUT_OUT_SHAPE: string = "M0,0 v1 h1 v-1 z";

    /**
     * Identity model rotation matrix.
     */
    export let IDENTITY_ROTATION: number[][]; export function IDENTITY_ROTATION_$LI$(): number[][] { if (PieceOfFurniture.IDENTITY_ROTATION == null) { PieceOfFurniture.IDENTITY_ROTATION = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; }  return PieceOfFurniture.IDENTITY_ROTATION; };

    /**
     * The flag used to specify that the back faces of a 3D model should be shown.
     */
    export const SHOW_BACK_FACE: number = 1;

    /**
     * The flag used to specify that the shapes of a 3D model which uses a material prefixed by "edge_color" should be hidden.
     */
    export const HIDE_EDGE_COLOR_MATERIAL: number = 2;
}


