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
 * Content manager.
 * @author Emmanuel Puybaret
 * @class
 */
interface ContentManager {
    /**
     * Returns a {@link Content} object that references a given content location.
     * @param {string} contentLocation
     * @return {Object}
     */
    getContent(contentLocation: string): Content;

    /**
     * Returns a human readable string for a given content location.
     * @param {string} contentLocation
     * @param {ContentManager.ContentType} contentType
     * @return {string}
     */
    getPresentationName(contentLocation: string, contentType: ContentManager.ContentType): string;

    /**
     * Returns <code>true</code> if the content location in parameter is accepted
     * for <code>contentType</code>.
     * @param {string} contentLocation
     * @param {ContentManager.ContentType} contentType
     * @return {boolean}
     */
    isAcceptable(contentLocation: string, contentType: ContentManager.ContentType): boolean;

    /**
     * Returns the content location chosen by user with an open content dialog.
     * @return {string} the chosen content location or <code>null</code> if user canceled its choice.
     * @param {Object} parentView
     * @param {string} dialogTitle
     * @param {ContentManager.ContentType} contentType
     */
    showOpenDialog(parentView: View, dialogTitle: string, contentType: ContentManager.ContentType): string | null;

    /**
     * Returns the content location chosen by user with a save content dialog.
     * If the returned location already exists, this method should have confirmed
     * if the user wants to overwrite it before return.
     * @return {string} the chosen content location or <code>null</code> if user canceled its choice.
     * @param {Object} parentView
     * @param {string} dialogTitle
     * @param {ContentManager.ContentType} contentType
     * @param {string} location
     */
    showSaveDialog(parentView: View, dialogTitle: string, contentType: ContentManager.ContentType, location: string): string | null;
}

namespace ContentManager {

    export enum ContentType {
        SWEET_HOME_3D, MODEL, IMAGE, CSV, SVG, OBJ, PNG, JPEG, MOV, PDF, LANGUAGE_LIBRARY, TEXTURES_LIBRARY, FURNITURE_LIBRARY, PLUGIN, PHOTOS_DIRECTORY, USER_DEFINED
    }
}


