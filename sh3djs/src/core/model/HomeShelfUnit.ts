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
 * @author Emmanuel Puybaret
 */
class HomeShelfUnit extends HomePieceOfFurniture implements ShelfUnit {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeShelfUnit";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** The fields the page's recorder does not send (Java's transient ones and the cache). */
    public static readonly __transients: string[] = ['shapeCache', 'propertyChangeSupport'];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private shelfElevations: number[] | null;

    private shelfBoxes: BoxBounds[];

    /**
     * Creates a shelf unit from an existing one. No additional properties will be copied.
     * @java HomeShelfUnit(com.eteks.sweethome3d.model.ShelfUnit)
     */
    public constructor(...args: HomeShelfUnit.ShelfUnitArguments);
    /**
     * Creates a shelf unit from an existing one, with the additional properties named in <code>copiedProperties</code>, or all of
     * them if it is <code>null</code>.
     * @java HomeShelfUnit(com.eteks.sweethome3d.model.ShelfUnit,java.lang.String[])
     */
    public constructor(...args: HomeShelfUnit.ShelfUnitPropertiesArguments);
    /**
     * Creates a shelf unit of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeShelfUnit(java.lang.String,com.eteks.sweethome3d.model.ShelfUnit)
     */
    public constructor(...args: HomeShelfUnit.IdArguments);
    /**
     * Creates a shelf unit of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeShelfUnit(java.lang.String,com.eteks.sweethome3d.model.ShelfUnit,java.lang.String[])
     */
    public constructor(...args: HomeShelfUnit.IdPropertiesArguments);
    public constructor(...args: HomeShelfUnit.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HS:79-83), which
        // calls HomePieceOfFurniture's (HPF:409). Each branch takes the shelf unit and the names to copy from its shape, with its chain's
        // defaults; TypeScript narrows the union of the shapes by the number of arguments and the type guard (docs/AUDIT.md, "A rest
        // parameter and its type guards").
        let shelfUnit: ShelfUnit;
        if (args.length === 1) {
            // (shelfUnit), HS:46-48: this(shelfUnit, EMPTY_PROPERTY_ARRAY), then HS:57-59: this(createId("shelfUnit"), ...)
            shelfUnit = args[0];
            super(HomeObject.createId("shelfUnit"), shelfUnit, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else if (args.length === 2 && HomeShelfUnit.isShelfUnitPropertiesArguments(args)) {
            // (shelfUnit, copiedProperties), HS:57-59: this(createId("shelfUnit"), shelfUnit, copiedProperties)
            shelfUnit = args[0];
            super(HomeObject.createId("shelfUnit"), shelfUnit, args[1]);
        } else if (args.length === 2) {
            // (id, shelfUnit), HS:67-69: this(id, shelfUnit, EMPTY_PROPERTY_ARRAY)
            shelfUnit = args[1];
            super(args[0], shelfUnit, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else {
            // (id, shelfUnit, copiedProperties), HS:79-83
            shelfUnit = args[1];
            super(args[0], shelfUnit, args[2]);
        }
        this.shelfElevations = shelfUnit.getShelfElevations();
        this.shelfBoxes = shelfUnit.getShelfBoxes();
    }

    /**
     * Returns <code>true</code> for the arguments of the (shelfUnit, copiedProperties) shape: an array or null second, where the (id,
     * shelfUnit) shape has a shelf unit (HS:57-59, HS:67-69).
     */
    private static isShelfUnitPropertiesArguments(args: HomeShelfUnit.ShelfUnitPropertiesArguments | HomeShelfUnit.IdArguments):
            args is HomeShelfUnit.ShelfUnitPropertiesArguments {
        return args[1] instanceof Array || args[1] === null;
    }

    /**
     * Returns the elevation(s) at which other objects can be placed on this shelf unit.
     */
    public getShelfElevations(): number[] | null {
        return this.shelfElevations != null ? this.shelfElevations.slice(0) : null;
    }

    /**
     * Sets the elevation(s) at which other objects can be placed on this shelf unit.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param shelfElevations elevation of the shelves
     */
    public setShelfElevations(shelfElevations: number[] | null): void {
        // Java's float [] parameter holds floats (HS:99, docs/FORK.md, defect 398): a double that is not a float is rounded in a copy (V1-T7-1)
        if (shelfElevations != null) {
            shelfElevations = Float.toFloatArray(shelfElevations);
        }
        if (!Arrays.equals(shelfElevations, this.shelfElevations)) {
            // Java's NullPointerExceptions at HS:101 and HS:104 (messages printed by OpenJDK 21, compiled with -g: the parameter's name)
            if (this.shelfElevations == null) {
                throw new TypeError('Cannot read the array length because "this.shelfElevations" is null');
            }
            const oldShelfElevations = this.shelfElevations.length === 0 ? this.shelfElevations : this.shelfElevations.slice(0);
            if (shelfElevations == null) {
                throw new TypeError('Cannot read the array length because "shelfElevations" is null');
            }
            this.shelfElevations = shelfElevations.length === 0 ? shelfElevations : shelfElevations.slice(0);
            this.firePropertyChange("SHELF_ELEVATIONS", oldShelfElevations, shelfElevations);
        }
    }

    /**
     * Returns the coordinates of the shelf box(es) in which other objects can be placed in this shelf unit.
     */
    public getShelfBoxes(): BoxBounds[] {
        return this.shelfBoxes.slice(0);
    }

    /**
     * Sets the coordinates of the shelf box(es) in which other objects can be placed in this shelf.
     * Once this light is updated, listeners added to this light will receive a change notification.
     * @param shelfElevations elevation of the shelves
     */
    public setShelfBoxes(shelfBoxes: BoxBounds[]): void {
        if (!Arrays.equals(shelfBoxes, this.shelfBoxes)) {
            const oldShelfBoxes = this.shelfBoxes.length === 0 ? this.shelfBoxes : this.shelfBoxes.slice(0);
            this.shelfBoxes = shelfBoxes.length === 0 ? shelfBoxes : shelfBoxes.slice(0);
            this.firePropertyChange("SHELF_BOXES", oldShelfBoxes, shelfBoxes);
        }
    }

    /**
     * Returns a clone of this shelf unit.
     */
    public clone(): HomeShelfUnit {
        return super.clone() as HomeShelfUnit;
    }
}
HomeShelfUnit["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.PieceOfFurniture",
    "com.eteks.sweethome3d.model.ShelfUnit", "com.eteks.sweethome3d.model.Elevatable"];

namespace HomeShelfUnit {
    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number and the type guard

    /** HS:46-48. */
    export type ShelfUnitArguments = [shelfUnit: ShelfUnit];

    /** HS:57-59. */
    export type ShelfUnitPropertiesArguments = [shelfUnit: ShelfUnit, copiedProperties: string[] | null];

    /** HS:67-69. */
    export type IdArguments = [id: string | null, shelfUnit: ShelfUnit];

    /** HS:79-83, the shape every other one ends in. */
    export type IdPropertiesArguments = [id: string | null, shelfUnit: ShelfUnit, copiedProperties: string[] | null];

    /** The arguments of any of the constructors. */
    export type Arguments = ShelfUnitArguments | ShelfUnitPropertiesArguments | IdArguments | IdPropertiesArguments;
}

