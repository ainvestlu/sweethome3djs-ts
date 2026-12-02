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
 * A factory that specifies how to create the 3D objects from Sweet Home 3D model objects.
 * @author Emmanuel Puybaret
 * @class
 */
interface Object3DFactory {
    /**
     * Returns the 3D object matching a given <code>item</code>.
     * @param {Home} home           the home of an item, or <code>null</code>
     * @param {Selectable} item           a selectable item of a home
     * @param {boolean} waitForLoading if <code>true</code> all resources used by the returned object should be available
     * @return {Object}
     */
    createObject3D(home: Home | null, item: Selectable, waitForLoading: boolean): unknown;

    /**
     * Returns the 3D object matching a given <code>item</code>.
     * @param {Home} home           the home of an item, or <code>null</code>
     * @param {Selectable} item           a selectable item of a home
     * @param {UserPreferences} preferences    preferences of the application
     * @param {Object} context        context used to distinguish the creation of a 3D object from an other one.
     * @param {boolean} waitForLoading if <code>true</code> all resources used by the returned object should be available
     * @return {Object}
     */
    createObject3D(home: Home | null, item: Selectable, preferences: UserPreferences, context: unknown, waitForLoading: boolean): unknown;
}
