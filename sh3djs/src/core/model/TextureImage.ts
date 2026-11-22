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
 * An image used as texture.
 * @author Emmanuel Puybaret
 * @class
 */
interface TextureImage {
    /**
     * Returns the name of this texture image.
     * @return {string}
     */
    getName(): string;

    /**
     * Returns the creator of this texture.
     * @return {string}
     */
    getCreator(): string;

    /**
     * Returns the content of the image used for this texture.
     * @return {Object}
     */
    getImage(): Content;

    /**
     * Returns the width of the image in centimeters.
     * @return {number}
     */
    getWidth(): number;

    /**
     * Returns the height of the image in centimeters.
     * @return {number}
     */
    getHeight(): number;
}

