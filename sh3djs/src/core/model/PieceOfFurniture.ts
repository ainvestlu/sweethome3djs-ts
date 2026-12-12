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
 */
interface PieceOfFurniture {
    /** Returns the name of this piece of furniture, or <code>null</code> (a home piece's name may be set to <code>null</code>). */
    getName(): string | null;

    /** Returns the description of this piece of furniture, or <code>null</code>. */
    getDescription(): string | null;

    /** Returns the additional information associated to this piece, or <code>null</code>. */
    getInformation(): string | null;

    /** Returns the license of this piece of furniture, or <code>null</code>. */
    getLicense(): string | null;

    /** Returns the depth of this piece of furniture. */
    getDepth(): number;

    /** Returns the height of this piece of furniture. */
    getHeight(): number;

    /** Returns the width of this piece of furniture. */
    getWidth(): number;

    /** Returns the elevation of this piece of furniture. */
    getElevation(): number;

    /**
     * Returns the elevation at which should be placed an object dropped on this piece: a percentage of the height of this piece.
     * A negative value means that the piece should be ignored when an object is dropped on it.
     */
    getDropOnTopElevation(): number;

    /** Returns <code>true</code> if this piece of furniture is movable. */
    isMovable(): boolean;

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window. As this method existed before the
     * {@link DoorOrWindow} interface, don't rely on it to guess if a piece implements <code>DoorOrWindow</code>.
     */
    isDoorOrWindow(): boolean;

    /** Returns the icon of this piece of furniture, or <code>null</code> (a furniture group). */
    getIcon(): Content | null;

    /** Returns the icon of this piece of furniture displayed in plan, or <code>null</code>. */
    getPlanIcon(): Content | null;

    /** Returns the 3D model of this piece of furniture, or <code>null</code> (a furniture group). */
    getModel(): Content | null;

    /** Returns the flags that apply on the model of this piece of furniture ({@link PieceOfFurniture.SHOW_BACK_FACE}, ...). */
    getModelFlags(): number;

    /** Returns the size of the 3D model of this piece of furniture, or <code>null</code> if not known. */
    getModelSize(): number | null;

    /** Returns the 3 by 3 rotation matrix of this piece of furniture that ensures its model is correctly oriented. */
    getModelRotation(): number[][];

    /**
     * Returns the shape used to cut out upper levels when they intersect with the piece like a staircase, or <code>null</code>.
     */
    getStaircaseCutOutShape(): string | null;

    /** Returns the creator of this piece, or <code>null</code>. */
    getCreator(): string | null;

    /** Returns <code>true</code> if the back face of the piece of furniture model should be displayed. */
    isBackFaceShown(): boolean;

    /** Returns the color of this piece of furniture, or <code>null</code>. */
    getColor(): number | null;

    /** Returns <code>true</code> if this piece is resizable. */
    isResizable(): boolean;

    /** Returns <code>true</code> if the width, depth and height of this piece may change independently from each other. */
    isDeformable(): boolean;

    /** Returns <code>true</code> if the width and depth of this piece may be changed independently from each other. */
    isWidthDepthDeformable(): boolean;

    /** Returns <code>false</code> if this piece should always keep the same color or texture. */
    isTexturable(): boolean;

    /** Returns <code>false</code> if this piece should not rotate around an horizontal axis. */
    isHorizontallyRotatable(): boolean;

    /** Returns the price of this piece of furniture, or <code>null</code>. */
    getPrice(): java.math.BigDecimal | null;

    /** Returns the Value Added Tax percentage applied to the price of this piece of furniture, or <code>null</code>. */
    getValueAddedTaxPercentage(): java.math.BigDecimal | null;

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code> if it has no price or the default currency
     * should be used.
     */
    getCurrency(): string | null;

    /**
     * Returns the value of the additional property <code>name</code> of this piece, or <code>null</code> if it doesn't exist
     * or if it's not a string.
     */
    getProperty(name: string | null): string | null;

    /** Returns the names of the additional properties of this piece (a home piece may have one named null, HomeObject.java:46). */
    getPropertyNames(): JavaKeySet;

    /**
     * Returns the value of the additional content <code>name</code> associated to this piece, or <code>null</code> if it
     * doesn't exist or if it's not a content.
     */
    getContentProperty(name: string | null): Content | null;

    /** Returns <code>true</code> if the type of the additional property <code>name</code> is a content. */
    isContentProperty(name: string | null): boolean;
}

namespace PieceOfFurniture {
    /** The default cut out shape that covers a 1 unit wide square. */
    export const DEFAULT_CUT_OUT_SHAPE: string = "M0,0 v1 h1 v-1 z";

    /** Identity model rotation matrix. */
    export const IDENTITY_ROTATION: number[][] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

    /** The flag used to specify that the back faces of a 3D model should be shown. */
    export const SHOW_BACK_FACE: number = 1;

    /** The flag used to specify that the shapes of a 3D model which uses a material prefixed by "edge_color" should be hidden. */
    export const HIDE_EDGE_COLOR_MATERIAL: number = 2;
}
