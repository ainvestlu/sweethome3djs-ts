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
 * Creates a shelf unit from an existing one.
 * No additional properties will be copied.
 * @param {string} id    the ID of the shelfUnit
 * @param {Object} shelfUnit the shelfUnit from which data are copied
 * @param {java.lang.String[]} copiedProperties the names of the additional properties which should be copied from the existing piece
 * or <code>null</code> if all properties should be copied.
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeShelfUnit extends HomePieceOfFurniture implements ShelfUnit {
    /*private*/ shelfElevations: number[];

    /*private*/ shelfBoxes: BoxBounds[];

    public constructor(id?: any, shelfUnit?: any, copiedProperties?: any) {
        if (((typeof id === 'string') || id === null) && ((shelfUnit != null && (shelfUnit.constructor != null && shelfUnit.constructor["__interfaces"] != null && shelfUnit.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.ShelfUnit") >= 0)) || shelfUnit === null) && ((copiedProperties != null && copiedProperties instanceof <any>Array && (copiedProperties.length == 0 || copiedProperties[0] == null ||(typeof copiedProperties[0] === 'string'))) || copiedProperties === null)) {
            let __args = arguments;
            super(id, shelfUnit, copiedProperties);
            if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
            if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
            this.shelfElevations = shelfUnit.getShelfElevations();
            this.shelfBoxes = shelfUnit.getShelfBoxes();
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.ShelfUnit") >= 0)) || id === null) && ((shelfUnit != null && shelfUnit instanceof <any>Array && (shelfUnit.length == 0 || shelfUnit[0] == null ||(typeof shelfUnit[0] === 'string'))) || shelfUnit === null) && copiedProperties === undefined) {
            let __args = arguments;
            let shelfUnit: any = __args[0];
            let copiedProperties: any = __args[1];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("shelfUnit");
                super(id, shelfUnit, copiedProperties);
                if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
                if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
                this.shelfElevations = shelfUnit.getShelfElevations();
                this.shelfBoxes = shelfUnit.getShelfBoxes();
            }
            if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
            if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
        } else if (((typeof id === 'string') || id === null) && ((shelfUnit != null && (shelfUnit.constructor != null && shelfUnit.constructor["__interfaces"] != null && shelfUnit.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.ShelfUnit") >= 0)) || shelfUnit === null) && copiedProperties === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                super(id, shelfUnit, copiedProperties);
                if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
                if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
                this.shelfElevations = shelfUnit.getShelfElevations();
                this.shelfBoxes = shelfUnit.getShelfBoxes();
            }
            if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
            if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.ShelfUnit") >= 0)) || id === null) && shelfUnit === undefined && copiedProperties === undefined) {
            let __args = arguments;
            let shelfUnit: any = __args[0];
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("shelfUnit");
                    super(id, shelfUnit, copiedProperties);
                    if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
                    if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
                    this.shelfElevations = shelfUnit.getShelfElevations();
                    this.shelfBoxes = shelfUnit.getShelfBoxes();
                }
                if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
                if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
            }
            if (this.shelfElevations === undefined) { this.shelfElevations = null; } 
            if (this.shelfBoxes === undefined) { this.shelfBoxes = null; } 
        } else throw new Error('invalid overload');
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
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(shelfElevations, this.shelfElevations)){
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
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(shelfBoxes, this.shelfBoxes)){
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
        return <HomeShelfUnit>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
    }
}
HomeShelfUnit["__class"] = "com.eteks.sweethome3d.model.HomeShelfUnit";
HomeShelfUnit["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.ShelfUnit","com.eteks.sweethome3d.model.Elevatable"];

HomeShelfUnit['__transients'] = ['shapeCache', 'propertyChangeSupport'];

