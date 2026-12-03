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
 * Creates a catalog shelf unit of the default catalog.
 * @param {string} id    the id of the shelf unit or <code>null</code>
 * @param {string} name  the name of the shelf unit
 * @param {string} description the description of the shelf unit
 * @param {string} information additional information associated to the shelf unit
 * @param {string} license license of the shelf unit
 * @param {java.lang.String[]} tags tags associated to the shelf unit
 * @param {number} creationDate creation date of the shelf unit in milliseconds since the epoch
 * @param {number} grade grade of the piece of furniture or <code>null</code>
 * @param {Object} icon content of the icon of the shelf unit
 * @param {Object} planIcon content of the icon of the shelf unit displayed in plan
 * @param {Object} model content of the 3D model of the shelf unit
 * @param {number} width  the width in centimeters of the shelf unit
 * @param {number} depth  the depth in centimeters of the shelf unit
 * @param {number} height  the height in centimeters of the shelf unit
 * @param {number} elevation  the elevation in centimeters of the shelf unit
 * @param {number} dropOnTopElevation  a percentage of the height at which should be placed
 * an object dropped on the shelf unit
 * @param {float[]} shelfElevations shelf elevation(s) at which other objects can be placed on the shelf unit
 * @param {com.eteks.sweethome3d.model.BoxBounds[]} shelfBoxes coordinates of the shelf box(es) in which other objects can be placed in the shelf unit
 * @param {boolean} movable if <code>true</code>, the shelf unit is movable
 * @param {string} staircaseCutOutShape the shape used to cut out upper levels when they intersect
 * with the piece like a staircase
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the piece model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the shelf unit
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the shelf unit may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the shelf unit may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture
 * @param {boolean} horizontallyRotatable if <code>false</code> this piece
 * should not rotate around an horizontal axis
 * @param {Big} price the price of the shelf unit or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the shelf unit or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @extends CatalogPieceOfFurniture
 * @author Emmanuel Puybaret
 */
class CatalogShelfUnit extends CatalogPieceOfFurniture implements ShelfUnit {
    public static readonly __class: string = "com.eteks.sweethome3d.model.CatalogShelfUnit";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** No shelf elevation (CS:31). */
    private static readonly EMPTY_SHELF_ELEVATIONS: number[] = [];

    /** No shelf box (CS:32). */
    private static readonly EMPTY_SHELF_BOXES: BoxBounds[] = [];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private readonly shelfElevations: number[];

    private readonly shelfBoxes: BoxBounds[];

    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null,
                       icon: Content | null, planIcon: Content | null, model: Content | null, width: number, depth: number,
                       height: number, elevation: number, dropOnTopElevation: number, shelfElevations: number[] | null,
                       shelfBoxes: BoxBounds[] | null, movable: boolean, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null,
                       resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null,
                       contents: { [name: string]: Content } | null) {
        super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
            elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable,
            deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
        // CS:94-99: a copy of each array, or the shared empty one; the elevations are the floats of Java's float [] parameter (defect 335)
        this.shelfElevations = shelfElevations != null && shelfElevations.length > 0 ? shelfElevations.map((value) => Math.fround(value)) : CatalogShelfUnit.EMPTY_SHELF_ELEVATIONS;
        this.shelfBoxes = shelfBoxes != null && shelfBoxes.length > 0 ? shelfBoxes.slice(0) : CatalogShelfUnit.EMPTY_SHELF_BOXES;
    }

    /** Returns the elevation(s) at which other objects can be placed on this shelf unit. */
    public getShelfElevations(): number[] {
        // CS:105-109 returns null for a null array, Java's own guard on a final field the only constructor sets to a non-null array
        // (the class is not Serializable): no object has it null, so the copy is all that is left (as ruling PR-9)
        return this.shelfElevations.slice(0);
    }

    /** Returns the coordinates of the shelf box(es) in which other objects can be placed in this shelf unit. */
    public getShelfBoxes(): BoxBounds[] {
        return this.shelfBoxes.slice(0);
    }
}
CatalogShelfUnit["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.ShelfUnit"];
