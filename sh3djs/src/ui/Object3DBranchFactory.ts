/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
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
 * A factory able to create instances of {@link Object3DBranch} class.
 * @author Emmanuel Puybaret
 */
class Object3DBranchFactory {
    private readonly preferences: UserPreferences | null;

    public constructor(preferences: UserPreferences | null = null) {
        this.preferences = preferences;
    }

    /**
     * Returns the 3D object matching a given <code>item</code>: an instance of a subclass of {@link Object3DBranch}, or an empty group for an item that has none.
     * @param home  the home of the item; only a piece of furniture and a label can be made without one
     * @param waitForLoading  whether the resources of a piece must be read at once, or what to call once they are
     */
    public createObject3D(home: Home | null, item: unknown, waitForLoading: HomePieceOfFurniture3D.Wait): Group3D {
        const wait = waitForLoading === true;
        if (item instanceof HomePieceOfFurniture) {
            return new HomePieceOfFurniture3D(item, home, this.preferences, waitForLoading);
        } else if (item instanceof Label) {
            return new Label3D(item, home, this.preferences, wait);
        } else if (home != null) {
            if (item instanceof Wall) {
                return new Wall3D(item, home, this.preferences, wait);
            } else if (item instanceof Room) {
                return new Room3D(item, home, this.preferences, false, wait);
            } else if (item instanceof Polyline) {
                return new Polyline3D(item, home, this.preferences, wait);
            } else if (item instanceof DimensionLine) {
                return new DimensionLine3D(item, home, this.preferences, wait);
            }
        }
        return new Group3D();
    }
}
