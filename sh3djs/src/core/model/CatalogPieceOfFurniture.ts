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
 * Creates a catalog piece of furniture of the default catalog.
 * <br>Caution: The constructor of <code>CatalogPieceOfFurniture</code> was modified in version 5.5 with incompatible changes with previous versions and might require some changes in your program.
 * @param {string} id    the id of the new piece or <code>null</code>
 * @param {string} name  the name of the new piece
 * @param {string} description the description of the new piece
 * @param {string} information additional information associated to the new piece
 * @param {string} license license of the new piece
 * @param {java.lang.String[]} tags tags associated to the new piece
 * @param {number} creationDate creation date of the new piece in milliseconds since the epoch
 * @param {number} grade grade of the piece of furniture or <code>null</code>
 * @param {Object} icon content of the icon of the new piece
 * @param {Object} planIcon content of the icon of the new piece displayed in plan
 * @param {Object} model content of the 3D model of the new piece
 * @param {number} width  the width in centimeters of the new piece
 * @param {number} depth  the depth in centimeters of the new piece
 * @param {number} height  the height in centimeters of the new piece
 * @param {number} elevation  the elevation in centimeters of the new piece
 * @param {number} dropOnTopElevation  a percentage of the height at which should be placed
 * an object dropped on the new piece
 * @param {boolean} movable if <code>true</code>, the new piece is movable
 * @param {string} staircaseCutOutShape the shape used to cut out upper levels when they intersect
 * with the piece like a staircase
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the piece model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the new piece
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the new piece may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the new piece may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture
 * @param {boolean} horizontallyRotatable if <code>false</code> this piece
 * should not rotate around an horizontal axis
 * @param {Big} price the price of the new piece or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the new piece or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @author Emmanuel Puybaret
 */
class CatalogPieceOfFurniture implements PieceOfFurniture, CatalogItem {
    /** No criterion (CPF:37). */
    static EMPTY_CRITERIA: number[][] = [];

    /**
     * java.text.Collator.getInstance() set to PRIMARY strength (CPF:84-85): case and accents ignored (docs/FORK.md, defect 142), the
     * bridge of src/core.js, whose PRIMARY collation keys the filter reads.
     */
    static COMPARATOR: Collator.Instance = CatalogPieceOfFurniture.createComparator();

    /** The criteria keys of the filters met so far (CPF:86, a weak map in Java; a Map here, docs/FORK.md, defect 143, ruling PR-4). */
    static recentFilters: Map<string, number[][]> = new Map<string, number[][]>();

    /** Returns the collator of the default locale at the PRIMARY strength (CPF:84-85). */
    private static createComparator(): Collator.Instance {
        const comparator = Collator.getInstance();
        comparator.setStrength(Collator.PRIMARY);
        return comparator;
    }

    /*private*/ id: string;

    /*private*/ name: string;

    /*private*/ description: string;

    /*private*/ information: string;

    /*private*/ license: string;

    /*private*/ tags: string[];

    /*private*/ creationDate: number;

    /*private*/ grade: number;

    /*private*/ icon: Content;

    /*private*/ planIcon: Content;

    /*private*/ model: Content;

    /*private*/ width: number;

    /*private*/ depth: number;

    /*private*/ height: number;

    /*private*/ proportional: boolean;

    /*private*/ elevation: number;

    /*private*/ dropOnTopElevation: number;

    /*private*/ movable: boolean;

    /*private*/ doorOrWindow: boolean;

    /*private*/ staircaseCutOutShape: string;

    /*private*/ modelRotation: number[][];

    /*private*/ modelFlags: number;

    /*private*/ modelSize: number;

    /*private*/ creator: string;

    /*private*/ color: number;

    /*private*/ iconYaw: number;

    /*private*/ iconPitch: number;

    /*private*/ iconScale: number;

    /*private*/ modifiable: boolean;

    /*private*/ resizable: boolean;

    /*private*/ deformable: boolean;

    /*private*/ texturable: boolean;

    /*private*/ horizontallyRotatable: boolean;

    /*private*/ price: Big;

    /*private*/ valueAddedTaxPercentage: Big;

    /*private*/ currency: string;

    /*private*/ properties: any;

    /*private*/ category: FurnitureCategory;

    /*private*/ filterCollationKey: number[];

    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, not a door or window whatever doorOrWindow says.
     * @deprecated As of version 1.7, use the constructor without doorOrWindow: a catalog door or window is a CatalogDoorOrWindow.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,boolean,float[][],java.lang.String,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(id: string | null, name: string | null, description: string | null, icon: Content | null, model: Content | null,
                       width: number, depth: number, height: number, elevation: number, movable: boolean, doorOrWindow: boolean,
                       modelRotation: number[][] | null, creator: string | null, resizable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, deformable and texturable.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float[][],java.lang.String,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(id: string | null, name: string | null, description: string | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       movable: boolean, modelRotation: number[][] | null, creator: string | null, resizable: boolean,
                       price: Big | null, valueAddedTaxPercentage: Big | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float[][],java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(id: string | null, name: string | null, description: string | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       movable: boolean, modelRotation: number[][] | null, creator: string | null, resizable: boolean,
                       deformable: boolean, texturable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no model size, horizontally rotatable.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, backFaceShown: boolean, creator: string | null, resizable: boolean,
                       deformable: boolean, texturable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
                       currency: string | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no property.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null, creator: string | null,
                       resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null, currency: string | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, its back face shown or not.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null, creator: string | null,
                       resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no license nor content.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
                       planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
                       dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null,
                       resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null,
                       icon: Content | null, planIcon: Content | null, model: Content | null, width: number, depth: number,
                       height: number, elevation: number, dropOnTopElevation: number, movable: boolean,
                       staircaseCutOutShape: string | null, modelRotation: number[][] | null, modelFlags: number,
                       modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean,
                       horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
                       properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null);
    /**
     * Creates a modifiable catalog piece of furniture, as the furniture import wizard makes them.
     * @java CatalogPieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,java.lang.String,java.lang.Integer,float[][],boolean,java.lang.Long,java.lang.String,float,boolean)
     */
    public constructor(name: string | null, icon: Content | null, model: Content | null, width: number, depth: number, height: number,
                       elevation: number, movable: boolean, staircaseCutOutShape: string | null, color: number | null,
                       modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null, creator: string | null,
                       iconYaw: number, proportional: boolean);
    /**
     * Creates a modifiable catalog piece of furniture, as the furniture import wizard makes them.
     * @java CatalogPieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,java.lang.String,java.lang.Integer,float[][],int,java.lang.Long,java.lang.String,float,float,float,boolean)
     */
    public constructor(name: string | null, icon: Content | null, model: Content | null, width: number, depth: number, height: number,
                       elevation: number, movable: boolean, staircaseCutOutShape: string | null, color: number | null,
                       modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null,
                       iconYaw: number, iconPitch: number, iconScale: number, proportional: boolean);
    /**
     * Creates a catalog piece of furniture with all its values (private in Java: the constructor every other one ends in).
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,boolean,java.lang.String,java.lang.Integer,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map,float,float,float,boolean,boolean)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null,
                       license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null,
                       icon: Content | null, planIcon: Content | null, model: Content | null, width: number, depth: number,
                       height: number, elevation: number, dropOnTopElevation: number, movable: boolean, doorOrWindow: boolean,
                       staircaseCutOutShape: string | null, color: number | null, modelRotation: number[][] | null, modelFlags: number,
                       modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean,
                       horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
                       properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null, iconYaw: number,
                       iconPitch: number, iconScale: number, proportional: boolean, modifiable: boolean);
    public constructor(id?: any, name?: any, description?: any, information?: any, license?: any, tags?: any, creationDate?: any,
                       grade?: any, icon?: any, planIcon?: any, model?: any, width?: any, depth?: any, height?: any, elevation?: any,
                       dropOnTopElevation?: any, movable?: any, doorOrWindow?: any, staircaseCutOutShape?: any, color?: any,
                       modelRotation?: any, modelFlags?: any, modelSize?: any, creator?: any, resizable?: any, deformable?: any,
                       texturable?: any, horizontallyRotatable?: any, price?: any, valueAddedTaxPercentage?: any, currency?: any,
                       properties?: any, contents?: any, iconYaw?: any, iconPitch?: any, iconScale?: any, proportional?: any,
                       modifiable?: any) {
        // The parameters are named after the private 38-argument shape (CPF:778-849), which every other shape ends in; each other
        // branch moves its arguments to their places, with the defaults its Java chain gives, as HomeTexture's constructor does.
        if (arguments.length === 16 && typeof information === 'number') {
            // (name, icon, model, width, depth, height, elevation, movable, staircaseCutOutShape, color, modelRotation, backFaceShown,
            // modelSize, creator, iconYaw, proportional), CPF:734: the values of CPF:739-742
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                null, id, null, null, null,
                [], Date.now(), null, name, null,
                description, information, license, tags, creationDate,
                1, grade, false, icon, planIcon,
                model, width ? PieceOfFurniture.SHOW_BACK_FACE : 0, depth, height, true,
                true, true, true, null, null,
                null, null, null, elevation, <number>(-Math.PI / 16),
                1, dropOnTopElevation, true
            ];
        } else if (arguments.length === 16 && typeof tags === 'number') {
            // (id, name, description, icon, model, width, depth, height, elevation, movable, doorOrWindow, modelRotation, creator,
            // resizable, price, valueAddedTaxPercentage), CPF:133: CPF:138-139 drops doorOrWindow, CPF:166-167 no plan icon, then the
            // 16-argument constructor of CPF:191
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, null, null,
                [], null, null, information, null,
                license, tags, creationDate, grade, icon,
                1, planIcon, false, null, null,
                width, 0, null, depth, height,
                true, true, true, elevation, dropOnTopElevation,
                null, null, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 16) {
            // (id, name, description, icon, planIcon, model, width, depth, height, elevation, movable, modelRotation, creator,
            // resizable, price, valueAddedTaxPercentage), CPF:191: CPF:196-197 deformable and texturable, then the 18-argument
            // constructor of CPF:224
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, null, null,
                [], null, null, information, license,
                tags, creationDate, grade, icon, planIcon,
                1, model, false, null, null,
                width, 0, null, depth, height,
                true, true, true, elevation, dropOnTopElevation,
                null, null, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 18 && typeof information === 'number') {
            // (name, icon, model, width, depth, height, elevation, movable, staircaseCutOutShape, color, modelRotation, modelFlags,
            // modelSize, creator, iconYaw, iconPitch, iconScale, proportional), CPF:768: the values of CPF:773-775
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                null, id, null, null, null,
                [], Date.now(), null, name, null,
                description, information, license, tags, creationDate,
                1, grade, false, icon, planIcon,
                model, width, depth, height, true,
                true, true, true, null, null,
                null, null, null, elevation, dropOnTopElevation,
                movable, doorOrWindow, true
            ];
        } else if (arguments.length === 18) {
            // (id, name, description, icon, planIcon, model, width, depth, height, elevation, movable, modelRotation, creator,
            // resizable, deformable, texturable, price, valueAddedTaxPercentage), CPF:224: CPF:231-232 no staircase cut-out shape nor
            // currency, CPF:269 no information, no tag, no creation date nor grade, then the private constructor (CPF:313-315)
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, null, null,
                [], null, null, information, license,
                tags, creationDate, grade, icon, planIcon,
                1, model, false, null, null,
                width, 0, null, depth, height,
                elevation, dropOnTopElevation, true, movable, doorOrWindow,
                null, null, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 26) {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, creator, resizable, deformable,
            // texturable, price, valueAddedTaxPercentage, currency), CPF:399: CPF:408-410 no model size, horizontally rotatable, then
            // CPF:450, CPF:502 (no property), CPF:556 and CPF:612
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, information, null,
                license, tags, creationDate, grade, icon,
                planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, false, movable, null,
                doorOrWindow, staircaseCutOutShape ? PieceOfFurniture.SHOW_BACK_FACE : 0, null, color, modelRotation,
                modelFlags, modelSize, true, creator, resizable,
                deformable, null, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 28) {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator, resizable,
            // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency), CPF:450: CPF:459-461 no
            // property, then CPF:502, CPF:556 and CPF:612
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, information, null,
                license, tags, creationDate, grade, icon,
                planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, false, movable, null,
                doorOrWindow, staircaseCutOutShape ? PieceOfFurniture.SHOW_BACK_FACE : 0, color, modelRotation, modelFlags,
                modelSize, creator, resizable, deformable, texturable,
                horizontallyRotatable, null, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 29 && typeof staircaseCutOutShape === 'boolean') {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator, resizable,
            // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties), CPF:502:
            // CPF:512-515 backFaceShown ? SHOW_BACK_FACE : 0, then CPF:556 and CPF:612
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, information, null,
                license, tags, creationDate, grade, icon,
                planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, false, movable, null,
                doorOrWindow, staircaseCutOutShape ? PieceOfFurniture.SHOW_BACK_FACE : 0, color, modelRotation, modelFlags,
                modelSize, creator, resizable, deformable, texturable,
                horizontallyRotatable, price, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 29) {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable,
            // texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties), CPF:556: CPF:566-569 no license
            // nor content, then CPF:612
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, information, null,
                license, tags, creationDate, grade, icon,
                planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, false, movable, null,
                doorOrWindow, staircaseCutOutShape, color, modelRotation, modelFlags,
                modelSize, creator, resizable, deformable, texturable,
                horizontallyRotatable, price, null, Math.PI / 8, 0,
                1, true, false
            ];
        } else if (arguments.length === 31) {
            // (id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
            // elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable,
            // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents), CPF:612:
            // CPF:623-627: not a door or window, no color, the icon yaw (float)Math.PI / 8, pitch 0, scale 1, proportional, not
            // modifiable
            [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color,
                modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents, iconYaw, iconPitch,
                iconScale, proportional, modifiable
            ] = [
                id, name, description, information, license,
                tags, creationDate, grade, icon, planIcon,
                model, width, depth, height, elevation,
                dropOnTopElevation, movable, false, doorOrWindow, null,
                staircaseCutOutShape, color, modelRotation, modelFlags, modelSize,
                creator, resizable, deformable, texturable, horizontallyRotatable,
                price, valueAddedTaxPercentage, currency, Math.PI / 8, 0,
                1, true, false
            ];
        } else {
            // the private 38-argument shape, CPF:778-849: each argument in its place
        }
        // CPF:794-849, the fields in the order of their declarations (the keys the page's recorder sends,
        // tests/unit/core/recorder-keys.test.mjs)
        this.id = id;
        this.name = name;
        this.description = description;
        this.information = information;
        this.license = license;
        this.tags = tags;
        this.creationDate = creationDate;
        this.grade = grade;
        this.icon = icon;
        this.planIcon = planIcon;
        this.model = model;
        this.width = width;
        this.depth = depth;
        this.height = height;
        this.proportional = proportional;
        this.elevation = elevation;
        this.dropOnTopElevation = dropOnTopElevation;
        this.movable = movable;
        this.doorOrWindow = doorOrWindow;
        this.staircaseCutOutShape = staircaseCutOutShape;
        // CPF:834-838: no rotation is the identity, a rotation is copied
        this.modelRotation = modelRotation == null ? PieceOfFurniture.IDENTITY_ROTATION : CatalogPieceOfFurniture.deepClone(modelRotation);
        this.modelFlags = modelFlags;
        this.modelSize = modelSize;
        this.creator = creator;
        this.color = color;
        this.iconYaw = iconYaw;
        this.iconPitch = iconPitch;
        this.iconScale = iconScale;
        this.modifiable = modifiable;
        this.resizable = resizable;
        this.deformable = deformable;
        this.texturable = texturable;
        this.horizontallyRotatable = horizontallyRotatable;
        this.price = price;
        this.valueAddedTaxPercentage = valueAddedTaxPercentage;
        this.currency = currency;
        this.properties = CatalogPieceOfFurniture.mergeProperties(properties, contents);
        this.category = null;
        this.filterCollationKey = null;
    }

    /**
     * Returns the properties and the contents in one map (CPF:803-830): Java's empty, singleton or hash map, the properties first, a
     * content replacing a property of its name. Each entry is put under its own key, "__proto__" included (docs/FORK.md, defect 147);
     * the map stays a plain object, as the page's recorders expect.
     */
    private static mergeProperties(properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null): Object {
        const merged = {};
        for (const map of [properties, contents]) {
            if (map != null) {
                for (const key of Object.keys(map)) {
                    Object.defineProperty(merged, key, { value: map[key], enumerable: true, writable: true, configurable: true });
                }
            }
        }
        return merged;
    }

    /**
     * Returns the ID of this piece of furniture or <code>null</code>.
     * @return {string}
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Returns the name of this piece of furniture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the description of this piece of furniture.
     * The returned value may be <code>null</code>.
     * @return {string}
     */
    public getDescription(): string {
        return this.description;
    }

    /**
     * Returns the additional information associated to this piece, or <code>null</code>.
     * @return {string}
     */
    public getInformation(): string {
        return this.information;
    }

    /**
     * Returns the license associated to this piece, or <code>null</code>.
     * @return {string}
     */
    public getLicense(): string {
        return this.license;
    }

    /**
     * Returns the tags associated to this piece.
     * @return {java.lang.String[]}
     */
    public getTags(): string[] {
        return this.tags;
    }

    /**
     * Returns the creation date of this piece in milliseconds since the epoch,
     * or <code>null</code> if no date is given to this piece.
     * @return {number}
     */
    public getCreationDate(): number {
        return this.creationDate;
    }

    /**
     * Returns the grade of this piece, or <code>null</code> if no grade is given to this piece.
     * @return {number}
     */
    public getGrade(): number {
        return this.grade;
    }

    /**
     * Returns the depth of this piece of furniture.
     * @return {number}
     */
    public getDepth(): number {
        return this.depth;
    }

    /**
     * Returns the height of this piece of furniture.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the width of this piece of furniture.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the elevation of this piece of furniture.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this piece.
     * @return {number} a percentage of the height of this piece. A negative value means that the piece
     * should be ignored when an object is dropped on it.
     */
    public getDropOnTopElevation(): number {
        return this.dropOnTopElevation;
    }

    /**
     * Returns <code>true</code> if this piece of furniture is movable.
     * @return {boolean}
     */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window.
     * As this method existed before {@linkplain CatalogDoorOrWindow CatalogDoorOrWindow} class,
     * you shouldn't rely on the value returned by this method to guess if a piece
     * is an instance of <code>DoorOrWindow</code> class.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /**
     * Returns the icon of this piece of furniture.
     * @return {Object}
     */
    public getIcon(): Content {
        return this.icon;
    }

    /**
     * Returns the icon of this piece of furniture displayed in plan or <code>null</code>.
     * @return {Object}
     */
    public getPlanIcon(): Content {
        return this.planIcon;
    }

    /**
     * Returns the 3D model of this piece of furniture.
     * @return {Object}
     */
    public getModel(): Content {
        return this.model;
    }

    /**
     * Returns the flags which should be applied to the 3D model of this piece of furniture.
     * @return {number}
     */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /**
     * Returns the size of the 3D model of this piece of furniture.
     * @return {number}
     */
    public getModelSize(): number {
        return this.modelSize;
    }

    /**
     * Returns the rotation 3 by 3 matrix of this piece of furniture that ensures
     * its model is correctly oriented.
     * @return {float[][]}
     */
    public getModelRotation(): number[][] {
        return CatalogPieceOfFurniture.deepClone(this.modelRotation);
    }

    /**
     * Returns a deep copy of the given array.
     * @param {float[][]} array
     * @return {float[][]}
     * @private
     */
    static deepClone(array: number[][]): number[][] {
        const clone: number[][] = [];
        for (let i = 0; i < array.length; i++) {
            clone.push(array[i].slice(0));
        }
        return clone;
    }

    /**
     * Returns the shape used to cut out upper levels when they intersect with the piece
     * like a staircase.
     * @return {string}
     */
    public getStaircaseCutOutShape(): string {
        return this.staircaseCutOutShape;
    }

    /**
     * Returns the creator of this piece.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Returns <code>true</code> if the back face of the piece of furniture
     * model should be displayed.
     * @return {boolean}
     */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /**
     * Returns the color of this piece of furniture.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Returns the yaw angle used to create the piece icon.
     * @return {number}
     */
    public getIconYaw(): number {
        return this.iconYaw;
    }

    /**
     * Returns the pitch angle used to create the piece icon.
     * @return {number}
     */
    public getIconPitch(): number {
        return this.iconPitch;
    }

    /**
     * Returns the scale used to create the piece icon.
     * @return {number}
     */
    public getIconScale(): number {
        return this.iconScale;
    }

    /**
     * Returns <code>true</code> if size proportions should be kept.
     * @return {boolean}
     */
    public isProportional(): boolean {
        return this.proportional;
    }

    /**
     * Returns <code>true</code> if this piece is modifiable (not read from resources).
     * @return {boolean}
     */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /**
     * Returns <code>true</code> if this piece is resizable.
     * @return {boolean}
     */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     * @return {boolean}
     */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     * @return {boolean}
     */
    public isWidthDepthDeformable(): boolean {
        return this.isDeformable();
    }

    /**
     * Returns <code>false</code> if this piece should always keep the same color or texture.
     * @return {boolean}
     */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /**
     * Returns <code>false</code> if this piece should not rotate around an horizontal axis.
     * @return {boolean}
     */
    public isHorizontallyRotatable(): boolean {
        return this.horizontallyRotatable;
    }

    /**
     * Returns the price of this piece of furniture or <code>null</code>.
     * @return {Big}
     */
    public getPrice(): Big {
        return this.price;
    }

    /**
     * Returns the Value Added Tax percentage applied to the price of this piece of furniture.
     * @return {Big}
     */
    public getValueAddedTaxPercentage(): Big {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code>
     * if it has no price or default currency should be used.
     * @return {string}
     */
    public getCurrency(): string {
        return this.currency;
    }

    /**
     * Returns the value of an additional property <code>name</code> of this piece.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist or if it's not a string.
     * @param {string} name
     */
    public getProperty(name: string): string {
        const propertyValue = this.getPropertyValue(name);
        return typeof propertyValue === 'string' ? propertyValue : null;
    }

    /**
     * Returns the names of the additional properties of this piece.
     * @return {string[]} a collection of all the names of the properties
     */
    public getPropertyNames(): Array<string> {
        return Object.keys(this.properties);
    }

    /**
     * Returns the value of the property or content <code>name</code>, or <code>null</code>: Map.get of an own key of the map, never a
     * member of Object.prototype; a null name reads null, as HashMap.get(null) of a map without a null key (docs/FORK.md, defects 144-146).
     */
    private getPropertyValue(name: string | null): string | Content | null {
        return name != null && Object.prototype.hasOwnProperty.call(this.properties, name) ? this.properties[name] : null;
    }

    /**
     * Returns <code>true</code> if a value of the properties is a content (Java's <code>instanceof Content</code>): a value is a String
     * or a Content (the maps of CPF:612-628), and only a content's class lists the Content interface.
     */
    private static isContent(value: string | Content | null): boolean {
        // No null check of constructor nor of __interfaces (the converted test had both): a String's constructor is String, and every
        // Content of the core and the page is made by a constructor function, whose __interfaces is a list or absent, never null
        const interfaces: string[] | undefined = value == null ? undefined : value.constructor["__interfaces"];
        return interfaces !== undefined && interfaces.indexOf("com.eteks.sweethome3d.model.Content") >= 0;
    }

    /**
     * Returns the value of an additional content <code>name</code> associated to this piece.
     * @return {Object} the value of the content or <code>null</code> if it doesn't exist or if it's not a content.
     * @param {string} name
     */
    public getContentProperty(name: string): Content {
        const propertyValue = this.getPropertyValue(name);
        return CatalogPieceOfFurniture.isContent(propertyValue) ? <Content>propertyValue : null;
    }

    /**
     * Returns <code>true</code> if the type of given additional property is a content.
     * @param {string} name
     * @return {boolean}
     */
    public isContentProperty(name: string): boolean {
        return CatalogPieceOfFurniture.isContent(this.getPropertyValue(name));
    }

    /**
     * Returns the category of this piece of furniture.
     * @return {FurnitureCategory}
     */
    public getCategory(): FurnitureCategory {
        return this.category;
    }

    /**
     * Sets the category of this piece of furniture.
     * @param {FurnitureCategory} category
     * @private
     */
    setCategory(category: FurnitureCategory) {
        this.category = category;
    }

    /**
     * Returns <code>true</code> if this piece and the one in parameter are the same objects.
     * Note that, from version 3.6, two pieces of furniture can have the same name.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        // Object.equals, the identity (docs/FORK.md, defect 148)
        return this === obj;
    }

    /**
     * Returns default hash code.
     * @return {number}
     */
    public hashCode(): number {
        // Object.hashCode, the identity hash (docs/FORK.md, defect 149)
        return System.identityHashCode(this);
    }

    /**
     * Compares the names of this piece and the one in parameter.
     * @param {CatalogPieceOfFurniture} piece
     * @return {number}
     */
    public compareTo(piece: CatalogPieceOfFurniture): number {
        const nameComparison: number = CatalogPieceOfFurniture.COMPARATOR.compare(this.name, piece.name);
        if (nameComparison !== 0){
            return nameComparison;
        } else {
            return this.modifiable === piece.modifiable ? 0 : (this.modifiable ? 1 : -1);
        }
    }

    /**
     * Returns <code>true</code> if this piece matches the given <code>filter</code> text.
     * Each substring of the <code>filter</code> is considered as a search criterion that can match
     * the name, the category name, the creator, the license, the description or the tags of this piece.
     * @param {string} filter
     * @return {boolean}
     */
    public matchesFilter(filter: string): boolean {
        const filterCriteriaCollationKeys: number[][] = this.getFilterCollationKeys(filter);
        let checkedCriteria: number = 0;
        if (filterCriteriaCollationKeys.length > 0){
            const furnitureCollationKey: number[] = this.getPieceOfFurnitureCollationKey();
            for (let i = 0; i < filterCriteriaCollationKeys.length; i++) {
                if (this.isSubCollationKey(furnitureCollationKey, filterCriteriaCollationKeys[i], 0)) {
                    checkedCriteria++;
                } else {
                    break;
                }
            }
        }
        return checkedCriteria === filterCriteriaCollationKeys.length;
    }

    /**
     * Returns the collation key bytes of each criterion in the given <code>filter</code>.
     * @param {string} filter
     * @return {byte[][]}
     * @private
     */
    /*private*/ getFilterCollationKeys(filter: string): number[][] {
        if (filter.length === 0) {
            return CatalogPieceOfFurniture.EMPTY_CRITERIA;
        }
        let filterCollationKeys = CatalogPieceOfFurniture.recentFilters.get(filter);
        if (filterCollationKeys === undefined) {
            // Java: filter.split("\\s|\\p{Punct}|\\|"): [ \t\n\x0B\f\r] or one of the 32 ASCII punctuation characters (docs/FORK.md, "Defects fixed after the conversion")
            const filterCriteriaCollationKeys: number[][] = [];
            for (const criterion of filter.split(/[ \t\n\v\f\r!-\/:-@\[-`{-~]/)) {
                if (criterion.length > 0) {
                    filterCriteriaCollationKeys.push(CatalogPieceOfFurniture.COMPARATOR.getCollationKey(criterion).toByteArray());
                }
            }
            filterCollationKeys = filterCriteriaCollationKeys.length === 0 ? CatalogPieceOfFurniture.EMPTY_CRITERIA : filterCriteriaCollationKeys;
            CatalogPieceOfFurniture.recentFilters.set(filter, filterCollationKeys);
        }
        return filterCollationKeys;
    }

    /**
     * Returns the collation key bytes used to compare the given <code>piece</code> with filter.
     * @return {byte[]}
     * @private
     */
    /*private*/ getPieceOfFurnitureCollationKey(): number[] {
        if (this.filterCollationKey == null) {
            // Prepare filter string collation key: the criteria joined with '|' (a null criterion appended as "null", as
            // StringBuilder.append does)
            let search = "";
            for (const criterion of this.getFilterCriteria()) {
                if (search.length !== 0) {
                    search += '|';
                }
                search += criterion;
            }
            this.filterCollationKey = CatalogPieceOfFurniture.COMPARATOR.getCollationKey(search).toByteArray();
        }
        return this.filterCollationKey;
    }

    /**
     * Returns the strings used as criteria for filtering (name, category, creator, license, description and tags).
     * @see CatalogPieceOfFurniture#matchesFilter(String)
     * @return {java.lang.String[]}
     */
    getFilterCriteria(): string[] {
        const criteria: string[] = [this.getName()];
        if (this.getCategory() != null) {
            criteria.push(this.getCategory().getName());
        }
        if (this.getCreator() != null) {
            criteria.push(this.getCreator());
        }
        if (this.getDescription() != null) {
            criteria.push(this.getDescription());
        }
        if (this.getLicense() != null) {
            criteria.push(this.getLicense());
        }
        for (const tag of this.getTags()) {
            criteria.push(tag);
        }
        return criteria;
    }

    /**
     * Returns <code>true</code> if the given filter collation key is a sub part of the first array collator key.
     * @param {byte[]} collationKey
     * @param {byte[]} filterCollationKey
     * @param {number} start
     * @return {boolean}
     * @private
     */
    /*private*/ isSubCollationKey(collationKey: number[], filterCollationKey: number[], start: number): boolean {
        // Ignore the last 4 bytes of the collator key
        for (let i = start, n = collationKey.length - 4, m = filterCollationKey.length - 4; i < n && i < n - m + 1; i++) {
            if (collationKey[i] === filterCollationKey[0]) {
                for (let j = 1; j < m; j++) {
                    if (collationKey[i + j] !== filterCollationKey[j]) {
                        return this.isSubCollationKey(collationKey, filterCollationKey, i + 1);
                    }
                }
                return true;
            }
        }
        return false;
    }

    /**
     * Returns a clone of this piece.
     * @return {CatalogPieceOfFurniture}
     */
    public clone(): CatalogPieceOfFurniture {
        // Object.clone: an object of the same class with a copy of each field, sharing nothing afterwards (ruling P4-D); Java's catch
        // of CloneNotSupportedException is for a class that is not Cloneable, never this one
        const clone: CatalogPieceOfFurniture = Object.create(Object.getPrototypeOf(this));
        for (const key of Object.keys(this)) {
            clone[key] = this[key];
        }
        clone.category = null;
        return clone;
    }
}
CatalogPieceOfFurniture["__class"] = "com.eteks.sweethome3d.model.CatalogPieceOfFurniture";
CatalogPieceOfFurniture["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture"];



