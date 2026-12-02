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
 * The view that displays the furniture of a home.
 * @author Emmanuel Puybaret
 * @class
 */
interface FurnitureView extends TransferableView, ExportableView {
    /**
     * Sets the filter applied to the furniture.
     * @param {Object} furnitureFilter
     */
    setFurnitureFilter(furnitureFilter: FurnitureView.FurnitureFilter): void;

    /**
     * Returns the filter applied to the furniture.
     * @return {Object}
     */
    getFurnitureFilter(): FurnitureView.FurnitureFilter;
}

namespace FurnitureView {

    /**
     * The super type used to specify how furniture should be filtered in viewed furniture.
     * @class
     */
    export interface FurnitureFilter {
        /**
         * Returns <code>true</code> if the given <code>piece</code> should be shown,
         * otherwise returns <code>false</code> if the <code>piece</code> should be hidden.
         * @param {Home} home
         * @param {HomePieceOfFurniture} piece
         * @return {boolean}
         */
        include(home: Home, piece: HomePieceOfFurniture): boolean;
    }
}


