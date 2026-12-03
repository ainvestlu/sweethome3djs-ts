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
 * Creates a catalog door or window of the default catalog.
 * @param {string} id    the id of the new door or window, or <code>null</code>
 * @param {string} name  the name of the new door or window
 * @param {string} description the description of the new door or window
 * @param {string} information additional information associated to the new door or window
 * @param {string} license license of the new door or window
 * @param {java.lang.String[]} tags tags associated to the new door or window
 * @param {number} creationDate creation date of the new door or window in milliseconds since the epoch
 * @param {number} grade grade of the new door or window or <code>null</code>
 * @param {Object} icon content of the icon of the new door or window
 * @param {Object} planIcon content of the icon of the new piece displayed in plan
 * @param {Object} model content of the 3D model of the new door or window
 * @param {number} width  the width in centimeters of the new door or window
 * @param {number} depth  the depth in centimeters of the new door or window
 * @param {number} height  the height in centimeters of the new door or window
 * @param {number} elevation  the elevation in centimeters of the new door or window
 * @param {number} dropOnTopElevation a percentage of the height at which should be placed
 * an object dropped on the new piece
 * @param {boolean} movable if <code>true</code>, the new door or window is movable
 * @param {string} cutOutShape the shape used to cut out walls that intersect the new door or window
 * @param {number} wallThickness a value in percentage of the depth of the new door or window
 * @param {number} wallDistance a distance in percentage of the depth of the new door or window
 * @param {boolean} wallCutOutOnBothSides  if <code>true</code> the new door or window should cut out
 * the both sides of the walls it intersects
 * @param {boolean} widthDepthDeformable if <code>false</code>, the width and depth of the new door or window may
 * not be changed independently from each other
 * @param {com.eteks.sweethome3d.model.Sash[]} sashes the sashes attached to the new door or window
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the door or window model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the new light
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the new door or window may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the new piece may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture.
 * @param {Big} price the price of the new door or window, or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the new door or window or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @extends CatalogPieceOfFurniture
 * @author Emmanuel Puybaret
 */
class CatalogDoorOrWindow extends CatalogPieceOfFurniture implements DoorOrWindow {
    public static readonly __class: string = "com.eteks.sweethome3d.model.CatalogDoorOrWindow";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private readonly wallThickness: number;

    private readonly wallDistance: number;

    private readonly wallCutOutOnBothSides: boolean;

    private readonly widthDepthDeformable: boolean;

    /** Null only when a constructor that keeps the array as given got null (CDW:614): getSashes then throws, as Java does. */
    private readonly sashes: Sash[] | null;

    private readonly cutOutShape: string | null;

    /**
     * Creates an unmodifiable catalog door or window of the default catalog, with no plan icon.
     * @java CatalogDoorOrWindow(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float,float,com.eteks.sweethome3d.model.Sash[],float[][],java.lang.String,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(...args: CatalogDoorOrWindow.NoPlanIconArguments);
    /**
     * Creates an unmodifiable catalog door or window of the default catalog, with no property.
     * @java CatalogDoorOrWindow(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float,float,boolean,boolean,com.eteks.sweethome3d.model.Sash[],float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(...args: CatalogDoorOrWindow.BackFaceArguments);
    /**
     * Creates an unmodifiable catalog door or window of the default catalog, its back face shown or not.
     * @java CatalogDoorOrWindow(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float,float,boolean,boolean,com.eteks.sweethome3d.model.Sash[],float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogDoorOrWindow.BackFacePropertiesArguments);
    /**
     * Creates an unmodifiable catalog door or window of the default catalog, with no license nor content.
     * @java CatalogDoorOrWindow(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float,float,boolean,boolean,com.eteks.sweethome3d.model.Sash[],float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogDoorOrWindow.ModelFlagsPropertiesArguments);
    /**
     * Creates an unmodifiable catalog door or window of the default catalog.
     * @java CatalogDoorOrWindow(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float,float,boolean,boolean,com.eteks.sweethome3d.model.Sash[],float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map)
     */
    public constructor(...args: CatalogDoorOrWindow.ContentsArguments);
    /**
     * Creates a modifiable catalog door or window, with icon pitch 0 and scale 1.
     * @java CatalogDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float,float,com.eteks.sweethome3d.model.Sash[],java.lang.Integer,float[][],boolean,java.lang.Long,java.lang.String,float,boolean)
     */
    public constructor(...args: CatalogDoorOrWindow.ImportedArguments);
    /**
     * Creates a modifiable catalog door or window, as the furniture import wizard makes them.
     * @java CatalogDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float,float,com.eteks.sweethome3d.model.Sash[],java.lang.Integer,float[][],int,java.lang.Long,java.lang.String,float,float,float,boolean)
     */
    public constructor(...args: CatalogDoorOrWindow.ImportedIconArguments);
    public constructor(...args: CatalogDoorOrWindow.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): the unmodifiable shapes end in the 35-argument constructor (CDW:594-615),
        // which calls the 31-argument CatalogPieceOfFurniture one (CPF:612) with no staircase cut-out shape and not horizontally
        // rotatable; the modifiable ones in the 20-argument constructor (CDW:706-722), which calls the 18-argument one (CPF:768).
        // TypeScript narrows the union of the shapes by the number of arguments and the type guards (docs/AUDIT.md, "A rest parameter
        // and its type guards"). The fields are set in the order of their declarations.
        if (args.length === 18 && CatalogDoorOrWindow.isModifiableArguments(args)) {
            // CDW:670-679: backFaceShown ? SHOW_BACK_FACE : 0, icon pitch 0 and scale 1, then the 20-argument constructor
            const [name, icon, model, width, depth, height, elevation, movable, wallThickness, wallDistance, sashes, color, modelRotation,
                backFaceShown, modelSize, creator, iconYaw, proportional] = args;
            super(name, icon, model, width, depth, height, elevation, movable, null, color, modelRotation,
                backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator, iconYaw, 0, 1, proportional);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = CatalogDoorOrWindow.copyOf(sashes);
            this.cutOutShape = null;
        } else if (args.length === 18) {
            // CDW:60-67 down to the 35-argument constructor: no plan icon (CDW:65), deformable and texturable (CDW:99-101), no currency
            // (CDW:138-140), no information, tags, creation date nor grade (CDW:178), no cut-out shape (CDW:223-226), drop on top
            // elevation 1f (CDW:270-272), no back face (CDW:319-321), both wall flags true and no model size (CDW:369-371), no property
            // (CDW:429), no model flag (CDW:484-487), no license nor content (CDW:543-547)
            const [id, name, description, icon, model, width, depth, height, elevation, movable, wallThickness, wallDistance, sashes,
                modelRotation, creator, resizable, price, valueAddedTaxPercentage] = args;
            super(id, name, description, null, null, null, null, null, icon, null, model, width, depth, height, elevation, 1, movable, null,
                modelRotation, 0, null, creator, resizable, true, true, false, price, valueAddedTaxPercentage, null, null, null);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = sashes;
            this.cutOutShape = null;
        } else if (args.length === 20) {
            // CDW:706-722
            const [name, icon, model, width, depth, height, elevation, movable, wallThickness, wallDistance, sashes, color, modelRotation,
                modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional] = args;
            super(name, icon, model, width, depth, height, elevation, movable, null, color, modelRotation, modelFlags, modelSize, creator,
                iconYaw, iconPitch, iconScale, proportional);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = CatalogDoorOrWindow.copyOf(sashes);
            this.cutOutShape = null;
        } else if (args.length === 32) {
            // CDW:416-430: no property (CDW:429), backFaceShown ? SHOW_BACK_FACE : 0 (CDW:484-487), no license nor content (CDW:543-547)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, cutOutShape, wallThickness, wallDistance, wallCutOutOnBothSides, widthDepthDeformable, sashes,
                modelRotation, backFaceShown, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage,
                currency] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, null, modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator,
                resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, null, null);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.widthDepthDeformable = widthDepthDeformable;
            this.sashes = sashes;
            this.cutOutShape = cutOutShape;
        } else if (args.length === 33 && CatalogDoorOrWindow.isBackFaceShownArguments(args)) {
            // CDW:474-489: backFaceShown ? SHOW_BACK_FACE : 0 (CDW:484-487), no license nor content (CDW:543-547)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, cutOutShape, wallThickness, wallDistance, wallCutOutOnBothSides, widthDepthDeformable, sashes,
                modelRotation, backFaceShown, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage,
                currency, properties] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, null, modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator,
                resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, properties, null);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.widthDepthDeformable = widthDepthDeformable;
            this.sashes = sashes;
            this.cutOutShape = cutOutShape;
        } else if (args.length === 33) {
            // CDW:533-548: no license nor content (CDW:543-547)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, cutOutShape, wallThickness, wallDistance, wallCutOutOnBothSides, widthDepthDeformable, sashes,
                modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage, currency,
                properties] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, false,
                price, valueAddedTaxPercentage, currency, properties, null);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.widthDepthDeformable = widthDepthDeformable;
            this.sashes = sashes;
            this.cutOutShape = cutOutShape;
        } else {
            // CDW:594-615: the sashes kept as given (CDW:614)
            const [id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, movable, cutOutShape, wallThickness, wallDistance, wallCutOutOnBothSides, widthDepthDeformable,
                sashes, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage,
                currency, properties, contents] = args;
            super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable,
                texturable, false, price, valueAddedTaxPercentage, currency, properties, contents);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.widthDepthDeformable = widthDepthDeformable;
            this.sashes = sashes;
            this.cutOutShape = cutOutShape;
        }
        // Java's float parameters wallThickness and wallDistance (CatalogDoorOrWindow.java:61-62, defect 334)
        this.wallThickness = Math.fround(this.wallThickness);
        this.wallDistance = Math.fround(this.wallDistance);
    }

    /** Returns <code>true</code> for the arguments of the modifiable 18-argument shape: a width, a number, fourth (CDW:670). */
    private static isModifiableArguments(args: CatalogDoorOrWindow.ImportedArguments | CatalogDoorOrWindow.NoPlanIconArguments):
            args is CatalogDoorOrWindow.ImportedArguments {
        return typeof args[3] === 'number';
    }

    /** Returns <code>true</code> for the arguments of CDW:474: backFaceShown, a boolean, 24th, where CDW:533 has its model flags. */
    private static isBackFaceShownArguments(args: CatalogDoorOrWindow.BackFacePropertiesArguments
                                                       | CatalogDoorOrWindow.ModelFlagsPropertiesArguments):
            args is CatalogDoorOrWindow.BackFacePropertiesArguments {
        return typeof args[23] === 'boolean';
    }

    /** Returns a copy of the given sashes, or the given empty array itself (CDW:719-720). */
    private static copyOf(sashes: Sash[]): Sash[] {
        return sashes.length > 0 ? sashes.slice(0) : sashes;
    }

    /** Returns the default thickness of the wall in which this door or window should be placed: a percentage of its depth. */
    public getWallThickness(): number {
        return this.wallThickness;
    }

    /** Returns the default distance that should lie at the back side of this door or window: a percentage of its depth. */
    public getWallDistance(): number {
        return this.wallDistance;
    }

    /**
     * Returns <code>true</code> if this door or window should cut out the both sides of the walls it intersects, even if its front
     * or back side are within the wall thickness.
     */
    public isWallCutOutOnBothSides(): boolean {
        return this.wallCutOutOnBothSides;
    }

    /** Returns <code>false</code> if the width and depth of this door or window may not be changed independently from each other. */
    public isWidthDepthDeformable(): boolean {
        return this.widthDepthDeformable;
    }

    /** Returns a copy of the sashes attached to this door or window. If no sash is defined an empty array is returned. */
    public getSashes(): Sash[] {
        if (this.sashes == null) {
            // CDW:762-764, this.sashes.length of a null array (the message printed by OpenJDK 21)
            throw new TypeError('Cannot read the array length because "this.sashes" is null');
        }
        if (this.sashes.length === 0) {
            return this.sashes;
        } else {
            return this.sashes.slice(0);
        }
    }

    /** Returns the shape used to cut out walls that intersect this new door or window. */
    public getCutOutShape(): string | null {
        return this.cutOutShape;
    }

    /** Returns always <code>true</code>. */
    public isDoorOrWindow(): boolean {
        return true;
    }

    /** Returns always <code>false</code>. */
    public isHorizontallyRotatable(): boolean {
        return false;
    }
}
CatalogDoorOrWindow["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.DoorOrWindow","com.eteks.sweethome3d.model.PieceOfFurniture"];

namespace CatalogDoorOrWindow {
    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it as the chain tells them apart

    /** CDW:60. */
    export type NoPlanIconArguments = [id: string | null, name: string | null, description: string | null, icon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, movable: boolean, wallThickness: number,
        wallDistance: number, sashes: Sash[] | null, modelRotation: number[][] | null, creator: string | null, resizable: boolean,
        price: Big | null, valueAddedTaxPercentage: Big | null];

    /** CDW:416. */
    export type BackFaceArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number,
        movable: boolean, cutOutShape: string | null, wallThickness: number, wallDistance: number, wallCutOutOnBothSides: boolean,
        widthDepthDeformable: boolean, sashes: Sash[] | null, modelRotation: number[][] | null, backFaceShown: boolean,
        modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean, price: Big | null,
        valueAddedTaxPercentage: Big | null, currency: string | null];

    /** CDW:474. */
    export type BackFacePropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, cutOutShape: string | null, wallThickness: number, wallDistance: number,
        wallCutOutOnBothSides: boolean, widthDepthDeformable: boolean, sashes: Sash[] | null, modelRotation: number[][] | null,
        backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
        properties: { [name: string]: string } | null];

    /** CDW:533. */
    export type ModelFlagsPropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, cutOutShape: string | null, wallThickness: number, wallDistance: number,
        wallCutOutOnBothSides: boolean, widthDepthDeformable: boolean, sashes: Sash[] | null, modelRotation: number[][] | null,
        modelFlags: number, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
        properties: { [name: string]: string } | null];

    /** CDW:594, the constructor the page's catalogue reader and HomeXMLHandler call. */
    export type ContentsArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, cutOutShape: string | null, wallThickness: number, wallDistance: number,
        wallCutOutOnBothSides: boolean, widthDepthDeformable: boolean, sashes: Sash[] | null, modelRotation: number[][] | null,
        modelFlags: number, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
        properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null];

    /** CDW:670, modifiable: a null sashes array throws (CDW:719), as Java's NullPointerException. */
    export type ImportedArguments = [name: string | null, icon: Content | null, model: Content | null, width: number, depth: number,
        height: number, elevation: number, movable: boolean, wallThickness: number, wallDistance: number, sashes: Sash[],
        color: number | null, modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null,
        creator: string | null, iconYaw: number, proportional: boolean];

    /** CDW:706, modifiable: a null sashes array throws (CDW:719), as Java's NullPointerException. */
    export type ImportedIconArguments = [name: string | null, icon: Content | null, model: Content | null, width: number, depth: number,
        height: number, elevation: number, movable: boolean, wallThickness: number, wallDistance: number, sashes: Sash[],
        color: number | null, modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null,
        iconYaw: number, iconPitch: number, iconScale: number, proportional: boolean];

    /** The arguments of any of the constructors. */
    export type Arguments = NoPlanIconArguments | BackFaceArguments | BackFacePropertiesArguments | ModelFlagsPropertiesArguments
        | ContentsArguments | ImportedArguments | ImportedIconArguments;
}
