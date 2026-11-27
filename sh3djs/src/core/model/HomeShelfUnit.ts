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
 * A shelf unit in {@linkplain Home home}.
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeShelfUnit extends HomePieceOfFurniture implements ShelfUnit {
    /*private*/ shelfElevations: number[];

    /*private*/ shelfBoxes: BoxBounds[];

    /**
     * Creates a shelf unit from an existing one. No additional properties will be copied.
     * @java HomeShelfUnit(com.eteks.sweethome3d.model.ShelfUnit)
     */
    public constructor(shelfUnit: ShelfUnit);
    /**
     * Creates a shelf unit from an existing one, with the additional properties named in <code>copiedProperties</code>, or all of
     * them if it is <code>null</code>.
     * @java HomeShelfUnit(com.eteks.sweethome3d.model.ShelfUnit,java.lang.String[])
     */
    public constructor(shelfUnit: ShelfUnit, copiedProperties: string[] | null);
    /**
     * Creates a shelf unit of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeShelfUnit(java.lang.String,com.eteks.sweethome3d.model.ShelfUnit)
     */
    public constructor(id: string | null, shelfUnit: ShelfUnit);
    /**
     * Creates a shelf unit of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeShelfUnit(java.lang.String,com.eteks.sweethome3d.model.ShelfUnit,java.lang.String[])
     */
    public constructor(id: string | null, shelfUnit: ShelfUnit, copiedProperties: string[] | null);
    public constructor(id?: any, shelfUnit?: any, copiedProperties?: any) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HS:79-83). The
        // parameters are named after it; each other branch moves its arguments to their places, with its chain's defaults.
        if (arguments.length === 1) {
            // (shelfUnit), HS:46-48: this(shelfUnit, EMPTY_PROPERTY_ARRAY), then HS:57-59: this(createId("shelfUnit"), ...)
            [shelfUnit, copiedProperties] = [id, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY];
            super(HomeObject.createId("shelfUnit"), shelfUnit, copiedProperties);
        } else if (arguments.length === 2 && (shelfUnit instanceof Array || shelfUnit === null)) {
            // (shelfUnit, copiedProperties), HS:57-59: this(createId("shelfUnit"), shelfUnit, copiedProperties)
            [shelfUnit, copiedProperties] = [id, shelfUnit];
            super(HomeObject.createId("shelfUnit"), shelfUnit, copiedProperties);
        } else if (arguments.length === 2) {
            // (id, shelfUnit), HS:67-69: this(id, shelfUnit, EMPTY_PROPERTY_ARRAY)
            copiedProperties = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY;
            super(id, shelfUnit, copiedProperties);
        } else {
            // (id, shelfUnit, copiedProperties), HS:79-80
            super(id, shelfUnit, copiedProperties);
        }
        this.shelfElevations = shelfUnit.getShelfElevations();
        this.shelfBoxes = shelfUnit.getShelfBoxes();
    }

    /**
     * Returns the elevation(s) at which other objects can be placed on this shelf unit.
     * @return {float[]}
     */
    public getShelfElevations(): number[] {
        return this.shelfElevations != null ? /* clone */this.shelfElevations.slice(0) : null;
    }

    /**
     * Sets the elevation(s) at which other objects can be placed on this shelf unit.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param {float[]} shelfElevations elevation of the shelves
     */
    public setShelfElevations(shelfElevations: number[]) {
        if (!Arrays.equals(shelfElevations, this.shelfElevations)){
            const oldShelfElevations: number[] = this.shelfElevations.length === 0 ? this.shelfElevations : /* clone */this.shelfElevations.slice(0);
            this.shelfElevations = shelfElevations.length === 0 ? shelfElevations : /* clone */shelfElevations.slice(0);
            this.firePropertyChange(/* name */"SHELF_ELEVATIONS", oldShelfElevations, shelfElevations);
        }
    }

    /**
     * Returns the coordinates of the shelf box(es) in which other objects can be placed in this shelf unit.
     * @return {com.eteks.sweethome3d.model.BoxBounds[]}
     */
    public getShelfBoxes(): BoxBounds[] {
        return /* clone */this.shelfBoxes.slice(0);
    }

    /**
     * Sets the coordinates of the shelf box(es) in which other objects can be placed in this shelf.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param shelfElevations elevation of the shelves
     * @param {com.eteks.sweethome3d.model.BoxBounds[]} shelfBoxes
     */
    public setShelfBoxes(shelfBoxes: BoxBounds[]) {
        if (!Arrays.equals(shelfBoxes, this.shelfBoxes)){
            const oldShelfBoxes: BoxBounds[] = this.shelfBoxes.length === 0 ? this.shelfBoxes : /* clone */this.shelfBoxes.slice(0);
            this.shelfBoxes = shelfBoxes.length === 0 ? shelfBoxes : /* clone */shelfBoxes.slice(0);
            this.firePropertyChange(/* name */"SHELF_BOXES", oldShelfBoxes, shelfBoxes);
        }
    }

    /**
     * Returns a clone of this shelf unit.
     * @return {HomeShelfUnit}
     */
    public clone(): HomeShelfUnit {
        return <HomeShelfUnit>super.clone();
    }
}
HomeShelfUnit["__class"] = "com.eteks.sweethome3d.model.HomeShelfUnit";
HomeShelfUnit["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.ShelfUnit","com.eteks.sweethome3d.model.Elevatable"];

HomeShelfUnit['__transients'] = ['shapeCache', 'propertyChangeSupport'];

