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
    public static readonly __class: string = "com.eteks.sweethome3d.model.CatalogPieceOfFurniture";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** No criterion (CPF:37). */
    private static readonly EMPTY_CRITERIA: number[][] = [];

    /**
     * java.text.Collator.getInstance() set to PRIMARY strength (CPF:84-85): case and accents ignored (docs/FORK.md, defect 142), the
     * bridge of src/core.js, whose PRIMARY collation keys the filter reads.
     */
    private static readonly COMPARATOR: Collator.Instance = CatalogPieceOfFurniture.createComparator();

    /** The criteria keys of the filters met so far (CPF:86, a weak map in Java; a Map here, docs/FORK.md, defect 143, ruling PR-4). */
    private static readonly recentFilters: Map<string, number[][]> = new Map<string, number[][]>();

    /** Returns the collator of the default locale at the PRIMARY strength (CPF:84-85). */
    private static createComparator(): Collator.Instance {
        const comparator = Collator.getInstance();
        comparator.setStrength(Collator.PRIMARY);
        return comparator;
    }

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private readonly id: string | null;

    private readonly name: string | null;

    private readonly description: string | null;

    private readonly information: string | null;

    private readonly license: string | null;

    private readonly tags: string[] | null;

    private readonly creationDate: number | null;

    private readonly grade: number | null;

    private readonly icon: Content | null;

    private readonly planIcon: Content | null;

    private readonly model: Content | null;

    private readonly width: number;

    private readonly depth: number;

    private readonly height: number;

    private readonly proportional: boolean;

    private readonly elevation: number;

    private readonly dropOnTopElevation: number;

    private readonly movable: boolean;

    private readonly doorOrWindow: boolean;

    private readonly staircaseCutOutShape: string | null;

    private readonly modelRotation: number[][];

    private readonly modelFlags: number;

    private readonly modelSize: number | null;

    private readonly creator: string | null;

    private readonly color: number | null;

    private readonly iconYaw: number;

    private readonly iconPitch: number;

    private readonly iconScale: number;

    private readonly modifiable: boolean;

    private readonly resizable: boolean;

    private readonly deformable: boolean;

    private readonly texturable: boolean;

    private readonly horizontallyRotatable: boolean;

    private readonly price: Big | null;

    private readonly valueAddedTaxPercentage: Big | null;

    private readonly currency: string | null;

    private readonly properties: CatalogPieceOfFurniture.Properties;

    /**
     * The key set of Java's map of the properties and contents, which tells their order: an empty or a singleton map, or the HashMap made as a copy of the properties, then given
     * the contents. A side table, not a field: the recorders neither record nor copy it, and the map never changes (a clone keeps the one of its original).
     */
    private static readonly propertyNames: WeakMap<CatalogPieceOfFurniture, JavaKeySet> = new WeakMap<CatalogPieceOfFurniture, JavaKeySet>();

    private category: FurnitureCategory | null;

    private filterCollationKey: number[] | null;

    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, not a door or window whatever doorOrWindow says.
     * @deprecated As of version 1.7, use the constructor without doorOrWindow: a catalog door or window is a CatalogDoorOrWindow.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,boolean,float[][],java.lang.String,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(...args: CatalogPieceOfFurniture.DoorOrWindowFlagArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, deformable and texturable.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float[][],java.lang.String,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(...args: CatalogPieceOfFurniture.PlanIconArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,float[][],java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal)
     */
    public constructor(...args: CatalogPieceOfFurniture.DeformableArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no model size, horizontally rotatable.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.String,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(...args: CatalogPieceOfFurniture.BackFaceArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no property.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(...args: CatalogPieceOfFurniture.ModelSizeArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, its back face shown or not.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogPieceOfFurniture.BackFacePropertiesArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog, with no license nor content.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogPieceOfFurniture.ModelFlagsPropertiesArguments);
    /**
     * Creates an unmodifiable catalog piece of furniture of the default catalog.
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map)
     */
    public constructor(...args: CatalogPieceOfFurniture.ContentsArguments);
    /**
     * Creates a modifiable catalog piece of furniture, as the furniture import wizard makes them.
     * @java CatalogPieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,java.lang.String,java.lang.Integer,float[][],boolean,java.lang.Long,java.lang.String,float,boolean)
     */
    public constructor(...args: CatalogPieceOfFurniture.ImportedArguments);
    /**
     * Creates a modifiable catalog piece of furniture, as the furniture import wizard makes them.
     * @java CatalogPieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,boolean,java.lang.String,java.lang.Integer,float[][],int,java.lang.Long,java.lang.String,float,float,float,boolean)
     */
    public constructor(...args: CatalogPieceOfFurniture.ImportedIconArguments);
    /**
     * Creates a catalog piece of furniture with all its values (private in Java: the constructor every other one ends in).
     * @java CatalogPieceOfFurniture(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,boolean,java.lang.String,java.lang.Integer,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map,float,float,float,boolean,boolean)
     */
    public constructor(...args: CatalogPieceOfFurniture.AllArguments);
    public constructor(...args: CatalogPieceOfFurniture.Arguments) {
        // Each shape but the private one becomes the private shape's arguments (CPF:778), with the values its Java chain gives, through
        // the helper named after it; TypeScript narrows the union by the number of arguments and the type guards, as the Java
        // compiler picks the shape (docs/AUDIT.md, "A rest parameter and its type guards")
        if (args.length === 16 && CatalogPieceOfFurniture.isImportedArguments(args)) {
            args = CatalogPieceOfFurniture.importedArguments(args);
        } else if (args.length === 16 && CatalogPieceOfFurniture.isDoorOrWindowFlagArguments(args)) {
            args = CatalogPieceOfFurniture.doorOrWindowFlagArguments(args);
        } else if (args.length === 16) {
            args = CatalogPieceOfFurniture.planIconArguments(args);
        } else if (args.length === 18 && CatalogPieceOfFurniture.isImportedIconArguments(args)) {
            args = CatalogPieceOfFurniture.importedIconArguments(args);
        } else if (args.length === 18) {
            args = CatalogPieceOfFurniture.deformableArguments(args);
        } else if (args.length === 26) {
            args = CatalogPieceOfFurniture.backFaceArguments(args);
        } else if (args.length === 28) {
            args = CatalogPieceOfFurniture.modelSizeArguments(args);
        } else if (args.length === 29 && CatalogPieceOfFurniture.isBackFacePropertiesArguments(args)) {
            args = CatalogPieceOfFurniture.backFacePropertiesArguments(args);
        } else if (args.length === 29) {
            args = CatalogPieceOfFurniture.modelFlagsPropertiesArguments(args);
        } else if (args.length === 31) {
            args = CatalogPieceOfFurniture.contentsArguments(args);
        } else {
            // the private 38-argument shape, CPF:778-849: each argument in its place
        }
        const [id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
            elevation, dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color, modelRotation, modelFlags, modelSize,
            creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties,
            contents, iconYaw, iconPitch, iconScale, proportional, modifiable] = args;
        // CPF:794-849, the fields in the order of their declarations
        this.id = id;
        this.name = name;
        this.description = description;
        this.information = information;
        this.license = license;
        this.tags = tags;
        this.creationDate = creationDate;
        // Java's Float and float parameters (CatalogPieceOfFurniture.java:778-870, defect 333)
        this.grade = grade != null ? Math.fround(grade) : null;
        this.icon = icon;
        this.planIcon = planIcon;
        this.model = model;
        this.width = Math.fround(width);
        this.depth = Math.fround(depth);
        this.height = Math.fround(height);
        this.proportional = proportional;
        this.elevation = Math.fround(elevation);
        this.dropOnTopElevation = Math.fround(dropOnTopElevation);
        this.movable = movable;
        this.doorOrWindow = doorOrWindow;
        this.staircaseCutOutShape = staircaseCutOutShape;
        // CPF:834-838: no rotation is the identity, a rotation is copied
        this.modelRotation = modelRotation == null ? PieceOfFurniture.IDENTITY_ROTATION
            : modelRotation.map((row) => row.map((value) => Math.fround(value)));
        this.modelFlags = modelFlags;
        this.modelSize = modelSize;
        this.creator = creator;
        this.color = color;
        this.iconYaw = Math.fround(iconYaw);
        this.iconPitch = Math.fround(iconPitch);
        this.iconScale = Math.fround(iconScale);
        this.modifiable = modifiable;
        this.resizable = resizable;
        this.deformable = deformable;
        this.texturable = texturable;
        this.horizontallyRotatable = horizontallyRotatable;
        this.price = price;
        this.valueAddedTaxPercentage = valueAddedTaxPercentage;
        this.currency = currency;
        this.properties = CatalogPieceOfFurniture.mergeProperties(properties, contents);
        CatalogPieceOfFurniture.propertyNames.set(this, CatalogPieceOfFurniture.keySetOf(properties, contents));
        this.category = null;
        this.filterCollationKey = null;
    }

    /** Returns <code>true</code> for the arguments of the 3D importer's 16-argument shape: a width, a number, fourth (CPF:734). */
    private static isImportedArguments(args: CatalogPieceOfFurniture.ImportedArguments | CatalogPieceOfFurniture.DoorOrWindowFlagArguments
                                             | CatalogPieceOfFurniture.PlanIconArguments): args is CatalogPieceOfFurniture.ImportedArguments {
        return typeof args[3] === 'number';
    }

    /** Returns <code>true</code> for the arguments of the deprecated shape: a width, a number, sixth (CPF:133), where CPF:191 has a model. */
    private static isDoorOrWindowFlagArguments(args: CatalogPieceOfFurniture.DoorOrWindowFlagArguments | CatalogPieceOfFurniture.PlanIconArguments):
            args is CatalogPieceOfFurniture.DoorOrWindowFlagArguments {
        return typeof args[5] === 'number';
    }

    /** Returns <code>true</code> for the arguments of the 3D importer's 18-argument shape: a width, a number, fourth (CPF:768). */
    private static isImportedIconArguments(args: CatalogPieceOfFurniture.ImportedIconArguments | CatalogPieceOfFurniture.DeformableArguments):
            args is CatalogPieceOfFurniture.ImportedIconArguments {
        return typeof args[3] === 'number';
    }

    /** Returns <code>true</code> for the arguments of CPF:502: backFaceShown, a boolean, nineteenth, where CPF:556 has its model flags. */
    private static isBackFacePropertiesArguments(args: CatalogPieceOfFurniture.BackFacePropertiesArguments
                                                       | CatalogPieceOfFurniture.ModelFlagsPropertiesArguments):
            args is CatalogPieceOfFurniture.BackFacePropertiesArguments {
        return typeof args[18] === 'boolean';
    }

    /** CPF:734-743: a piece of the 3D importer, made now, modifiable, with an icon pitch of -PI/16 and a scale of 1. */
    private static importedArguments(args: CatalogPieceOfFurniture.ImportedArguments): CatalogPieceOfFurniture.AllArguments {
        const [name, icon, model, width, depth, height, elevation, movable, staircaseCutOutShape, color, modelRotation, backFaceShown,
            modelSize, creator, iconYaw, proportional] = args;
        return [
            null, name, null, null, null,                                                        // id, name, description, information, license
            [], Date.now(), null, icon, null,                                                    // tags, creationDate, grade, icon, planIcon
            model, width, depth, height, elevation,                                              // model, width, depth, height, elevation
            1, movable, false, staircaseCutOutShape, color,                                      // dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color
            modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator, true, // modelRotation, modelFlags, modelSize, creator, resizable
            true, true, true, null, null,                                                        // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage
            null, null, null, iconYaw, -Math.PI / 16,                                            // currency, properties, contents, iconYaw, iconPitch
            1, proportional, true                                                                // iconScale, proportional, modifiable
        ];
    }

    /** CPF:133-139 drops doorOrWindow, CPF:162-167 no plan icon, then the 16-argument constructor of CPF:191 (planIconArguments). */
    private static doorOrWindowFlagArguments(args: CatalogPieceOfFurniture.DoorOrWindowFlagArguments): CatalogPieceOfFurniture.AllArguments {
        // doorOrWindow is read and dropped (CPF:138-139)
        const [id, name, description, icon, model, width, depth, height, elevation, movable, doorOrWindow, modelRotation, creator,
            resizable, price, valueAddedTaxPercentage] = args;
        return CatalogPieceOfFurniture.planIconArguments([id, name, description, icon, null, model, width, depth, height, elevation,
            movable, modelRotation, creator, resizable, price, valueAddedTaxPercentage]);
    }

    /** CPF:191-197 deformable and texturable, then the 18-argument constructor of CPF:224 (deformableArguments). */
    private static planIconArguments(args: CatalogPieceOfFurniture.PlanIconArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, icon, planIcon, model, width, depth, height, elevation, movable, modelRotation, creator, resizable,
            price, valueAddedTaxPercentage] = args;
        return CatalogPieceOfFurniture.deformableArguments([id, name, description, icon, planIcon, model, width, depth, height, elevation,
            movable, modelRotation, creator, resizable, true, true, price, valueAddedTaxPercentage]);
    }

    /** CPF:768-776: a piece of the 3D importer, made now, modifiable. */
    private static importedIconArguments(args: CatalogPieceOfFurniture.ImportedIconArguments): CatalogPieceOfFurniture.AllArguments {
        const [name, icon, model, width, depth, height, elevation, movable, staircaseCutOutShape, color, modelRotation, modelFlags,
            modelSize, creator, iconYaw, iconPitch, iconScale, proportional] = args;
        return [
            null, name, null, null, null,                                                        // id, name, description, information, license
            [], Date.now(), null, icon, null,                                                    // tags, creationDate, grade, icon, planIcon
            model, width, depth, height, elevation,                                              // model, width, depth, height, elevation
            1, movable, false, staircaseCutOutShape, color,                                      // dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color
            modelRotation, modelFlags, modelSize, creator, true,                                 // modelRotation, modelFlags, modelSize, creator, resizable
            true, true, true, null, null,                                                        // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage
            null, null, null, iconYaw, iconPitch,                                                // currency, properties, contents, iconYaw, iconPitch
            iconScale, proportional, true                                                        // iconScale, proportional, modifiable
        ];
    }

    /**
     * CPF:224-233: no staircase cut-out shape nor currency, CPF:269 no information, no tag, no creation date nor grade, then the
     * private constructor (CPF:313-315): an unmodifiable piece, horizontally rotatable.
     */
    private static deformableArguments(args: CatalogPieceOfFurniture.DeformableArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, icon, planIcon, model, width, depth, height, elevation, movable, modelRotation, creator, resizable,
            deformable, texturable, price, valueAddedTaxPercentage] = args;
        return [
            id, name, description, null, null,                                                   // id, name, description, information, license
            [], null, null, icon, planIcon,                                                      // tags, creationDate, grade, icon, planIcon
            model, width, depth, height, elevation,                                              // model, width, depth, height, elevation
            1, movable, false, null, null,                                                       // dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color
            modelRotation, 0, null, creator, resizable,                                          // modelRotation, modelFlags, modelSize, creator, resizable
            deformable, texturable, true, price, valueAddedTaxPercentage,                        // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage
            null, null, null, Math.PI / 8, 0,                                                    // currency, properties, contents, iconYaw, iconPitch
            1, true, false                                                                       // iconScale, proportional, modifiable
        ];
    }

    /** CPF:399-411: no model size, horizontally rotatable, then CPF:450 (modelSizeArguments). */
    private static backFaceArguments(args: CatalogPieceOfFurniture.BackFaceArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, creator, resizable, deformable, texturable,
            price, valueAddedTaxPercentage, currency] = args;
        return CatalogPieceOfFurniture.modelSizeArguments([id, name, description, information, tags, creationDate, grade, icon, planIcon,
            model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, null,
            creator, resizable, deformable, texturable, true, price, valueAddedTaxPercentage, currency]);
    }

    /** CPF:450-462: no property, then CPF:502 (backFacePropertiesArguments). */
    private static modelSizeArguments(args: CatalogPieceOfFurniture.ModelSizeArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator, resizable, deformable,
            texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency] = args;
        return CatalogPieceOfFurniture.backFacePropertiesArguments([id, name, description, information, tags, creationDate, grade, icon,
            planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation,
            backFaceShown, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
            currency, null]);
    }

    /** CPF:502-516: backFaceShown ? SHOW_BACK_FACE : 0, then CPF:556 (modelFlagsPropertiesArguments). */
    private static backFacePropertiesArguments(args: CatalogPieceOfFurniture.BackFacePropertiesArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator, resizable, deformable,
            texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties] = args;
        return CatalogPieceOfFurniture.modelFlagsPropertiesArguments([id, name, description, information, tags, creationDate, grade, icon,
            planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation,
            backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator, resizable, deformable, texturable,
            horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties]);
    }

    /** CPF:556-570: no license nor content, then CPF:612 (contentsArguments). */
    private static modelFlagsPropertiesArguments(args: CatalogPieceOfFurniture.ModelFlagsPropertiesArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable,
            texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties] = args;
        return CatalogPieceOfFurniture.contentsArguments([id, name, description, information, null, tags, creationDate, grade, icon,
            planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags,
            modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
            properties, null]);
    }

    /**
     * CPF:612-628: not a door or window, no color, the icon yaw (float)Math.PI / 8, pitch 0, scale 1, proportional, not modifiable,
     * then the private constructor (CPF:778).
     */
    private static contentsArguments(args: CatalogPieceOfFurniture.ContentsArguments): CatalogPieceOfFurniture.AllArguments {
        const [id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
            elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable,
            deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents] = args;
        return [
            id, name, description, information, license,                                        // id, name, description, information, license
            tags, creationDate, grade, icon, planIcon,                                           // tags, creationDate, grade, icon, planIcon
            model, width, depth, height, elevation,                                              // model, width, depth, height, elevation
            dropOnTopElevation, movable, false, staircaseCutOutShape, null,                      // dropOnTopElevation, movable, doorOrWindow, staircaseCutOutShape, color
            modelRotation, modelFlags, modelSize, creator, resizable,                            // modelRotation, modelFlags, modelSize, creator, resizable
            deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,       // deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage
            currency, properties, contents, Math.PI / 8, 0,                                      // currency, properties, contents, iconYaw, iconPitch
            1, true, false                                                                       // iconScale, proportional, modifiable
        ];
    }

    /**
     * Returns the properties and the contents in one map (CPF:803-830): Java's empty, singleton or hash map, the properties first, a
     * content replacing a property of its name. Each entry is put under its own key, "__proto__" included (docs/FORK.md, defect 147);
     * the map stays a plain object, as the page's recorders expect.
     */
    private static mergeProperties(properties: { [name: string]: string } | null,
                                   contents: { [name: string]: Content } | null): CatalogPieceOfFurniture.Properties {
        const merged: CatalogPieceOfFurniture.Properties = {};
        const maps: Array<CatalogPieceOfFurniture.Properties | null> = [properties, contents];
        for (const map of maps) {
            if (map != null) {
                for (const key of Object.keys(map)) {
                    Object.defineProperty(merged, key, { value: map[key], enumerable: true, writable: true, configurable: true });
                }
            }
        }
        return merged;
    }

    /**
     * Returns the key set of the map CPF:817-832 makes: an empty map for no property and no content, a singleton map for one of them, else the HashMap
     * <code>new HashMap(properties)</code> (or of the contents when there is no property) given the contents with <code>putAll</code>. The keys of a map are in the order of
     * its iteration, which for the JavaScript object a caller gives is the order of the puts.
     */
    private static keySetOf(properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null): JavaKeySet {
        const propertyKeys = properties != null ? Object.keys(properties) : [];
        const contentKeys = contents != null ? Object.keys(contents) : [];
        if (propertyKeys.length === 0) {
            if (contentKeys.length < 2) {
                return JavaKeySet.of(contentKeys);
            }
            return new JavaHashMapKeys(contentKeys).keySet();
        } else if (propertyKeys.length === 1 && contentKeys.length === 0) {
            return JavaKeySet.of(propertyKeys);
        }
        const names = new JavaHashMapKeys(propertyKeys);
        names.putAll(contentKeys);
        return names.keySet();
    }

    /** Returns the ID of this piece of furniture or <code>null</code>. */
    public getId(): string | null {
        return this.id;
    }

    /** Returns the name of this piece of furniture. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns the description of this piece of furniture. The returned value may be <code>null</code>. */
    public getDescription(): string | null {
        return this.description;
    }

    /** Returns the additional information associated to this piece, or <code>null</code>. */
    public getInformation(): string | null {
        return this.information;
    }

    /** Returns the license associated to this piece, or <code>null</code>. */
    public getLicense(): string | null {
        return this.license;
    }

    /** Returns the tags associated to this piece. */
    public getTags(): string[] | null {
        return this.tags;
    }

    /**
     * Returns the creation date of this piece in milliseconds since the epoch, or <code>null</code> if no date is given to this
     * piece.
     */
    public getCreationDate(): number | null {
        return this.creationDate;
    }

    /** Returns the grade of this piece, or <code>null</code> if no grade is given to this piece. */
    public getGrade(): number | null {
        return this.grade;
    }

    /** Returns the depth of this piece of furniture. */
    public getDepth(): number {
        return this.depth;
    }

    /** Returns the height of this piece of furniture. */
    public getHeight(): number {
        return this.height;
    }

    /** Returns the width of this piece of furniture. */
    public getWidth(): number {
        return this.width;
    }

    /** Returns the elevation of this piece of furniture. */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this piece: a percentage of the height of this piece. A
     * negative value means that the piece should be ignored when an object is dropped on it.
     */
    public getDropOnTopElevation(): number {
        return this.dropOnTopElevation;
    }

    /** Returns <code>true</code> if this piece of furniture is movable. */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window. As this method existed before
     * {@linkplain CatalogDoorOrWindow CatalogDoorOrWindow} class, you shouldn't rely on the value returned by this method to guess if
     * a piece is an instance of <code>DoorOrWindow</code> class.
     */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /** Returns the icon of this piece of furniture. */
    public getIcon(): Content | null {
        return this.icon;
    }

    /** Returns the icon of this piece of furniture displayed in plan or <code>null</code>. */
    public getPlanIcon(): Content | null {
        return this.planIcon;
    }

    /** Returns the 3D model of this piece of furniture. */
    public getModel(): Content | null {
        return this.model;
    }

    /** Returns the flags which should be applied to the 3D model of this piece of furniture. */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /** Returns the size of the 3D model of this piece of furniture. */
    public getModelSize(): number | null {
        return this.modelSize;
    }

    /** Returns the rotation 3 by 3 matrix of this piece of furniture that ensures its model is correctly oriented. */
    public getModelRotation(): number[][] {
        return CatalogPieceOfFurniture.deepClone(this.modelRotation);
    }

    /** Returns a deep copy of the given array (private in Java; HomePieceOfFurniture.ts reads it). */
    static deepClone(array: number[][]): number[][] {
        const clone: number[][] = [];
        for (let i = 0; i < array.length; i++) {
            clone.push(array[i].slice(0));
        }
        return clone;
    }

    /** Returns the shape used to cut out upper levels when they intersect with the piece like a staircase. */
    public getStaircaseCutOutShape(): string | null {
        return this.staircaseCutOutShape;
    }

    /** Returns the creator of this piece. */
    public getCreator(): string | null {
        return this.creator;
    }

    /** Returns <code>true</code> if the back face of the piece of furniture model should be displayed. */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /** Returns the color of this piece of furniture. */
    public getColor(): number | null {
        return this.color;
    }

    /** Returns the yaw angle used to create the piece icon. */
    public getIconYaw(): number {
        return this.iconYaw;
    }

    /** Returns the pitch angle used to create the piece icon. */
    public getIconPitch(): number {
        return this.iconPitch;
    }

    /** Returns the scale used to create the piece icon. */
    public getIconScale(): number {
        return this.iconScale;
    }

    /** Returns <code>true</code> if size proportions should be kept. */
    public isProportional(): boolean {
        return this.proportional;
    }

    /** Returns <code>true</code> if this piece is modifiable (not read from resources). */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /** Returns <code>true</code> if this piece is resizable. */
    public isResizable(): boolean {
        return this.resizable;
    }

    /** Returns <code>true</code> if this piece is deformable. */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /** Returns <code>true</code> if this piece is deformable. */
    public isWidthDepthDeformable(): boolean {
        return this.isDeformable();
    }

    /** Returns <code>false</code> if this piece should always keep the same color or texture. */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /** Returns <code>false</code> if this piece should not rotate around an horizontal axis. */
    public isHorizontallyRotatable(): boolean {
        return this.horizontallyRotatable;
    }

    /** Returns the price of this piece of furniture or <code>null</code>. */
    public getPrice(): Big | null {
        return this.price;
    }

    /** Returns the Value Added Tax percentage applied to the price of this piece of furniture. */
    public getValueAddedTaxPercentage(): Big | null {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code> if it has no price or default currency should be
     * used.
     */
    public getCurrency(): string | null {
        return this.currency;
    }

    /**
     * Returns the value of an additional property <code>name</code> of this piece: the value of the property or <code>null</code> if
     * it doesn't exist or if it's not a string.
     */
    public getProperty(name: string | null): string | null {
        const propertyValue = this.getPropertyValue(name);
        return typeof propertyValue === 'string' ? propertyValue : null;
    }

    /**
     * Returns the names of the additional properties of this piece. The constructor fills the side table for every piece (and `clone()` for every clone), so the
     * lookup always finds its key set: there is no null path to throw on.
     */
    public getPropertyNames(): JavaKeySet {
        return CatalogPieceOfFurniture.propertyNames.get(this) as JavaKeySet;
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
    private static isContent(value: string | Content | null): value is Content {
        if (value == null) {
            return false;
        }
        // No null check of constructor nor of __interfaces (the converted test had both): a String's constructor is String, and every
        // Content of the core and the page is made by a constructor function, whose __interfaces is a list or absent, never null
        const type: Function & { __interfaces?: string[] } = value.constructor;
        const interfaces = type.__interfaces;
        return interfaces !== undefined && interfaces.indexOf("com.eteks.sweethome3d.model.Content") >= 0;
    }

    /**
     * Returns the value of an additional content <code>name</code> associated to this piece: the value of the content or
     * <code>null</code> if it doesn't exist or if it's not a content.
     */
    public getContentProperty(name: string | null): Content | null {
        const propertyValue = this.getPropertyValue(name);
        return CatalogPieceOfFurniture.isContent(propertyValue) ? propertyValue : null;
    }

    /** Returns <code>true</code> if the type of given additional property is a content. */
    public isContentProperty(name: string | null): boolean {
        return CatalogPieceOfFurniture.isContent(this.getPropertyValue(name));
    }

    /** Returns the category of this piece of furniture. */
    public getCategory(): FurnitureCategory | null {
        return this.category;
    }

    /** Sets the category of this piece of furniture (package-private in Java: called by <code>FurnitureCategory.add</code>). */
    setCategory(category: FurnitureCategory): void {
        this.category = category;
    }

    /**
     * Returns <code>true</code> if this piece and the one in parameter are the same objects. Note that, from version 3.6, two pieces
     * of furniture can have the same name.
     */
    public equals(obj: unknown): boolean {
        // Object.equals, the identity (docs/FORK.md, defect 148)
        return this === obj;
    }

    /** Returns default hash code. */
    public hashCode(): number {
        // Object.hashCode, the identity hash (docs/FORK.md, defect 149)
        return System.identityHashCode(this);
    }

    /** Compares the names of this piece and the one in parameter. */
    public compareTo(piece: CatalogPieceOfFurniture): number {
        const nameComparison = CatalogPieceOfFurniture.COMPARATOR.compare(this.name, piece.name);
        if (nameComparison !== 0) {
            return nameComparison;
        } else {
            return this.modifiable === piece.modifiable ? 0 : (this.modifiable ? 1 : -1);
        }
    }

    /**
     * Returns <code>true</code> if this piece matches the given <code>filter</code> text. Each substring of the <code>filter</code> is
     * considered as a search criterion that can match the name, the category name, the creator, the license, the description or the
     * tags of this piece.
     */
    public matchesFilter(filter: string): boolean {
        const filterCriteriaCollationKeys = this.getFilterCollationKeys(filter);
        let checkedCriteria = 0;
        if (filterCriteriaCollationKeys.length > 0) {
            const furnitureCollationKey = this.getPieceOfFurnitureCollationKey();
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

    /** Returns the collation key bytes of each criterion in the given <code>filter</code>. */
    private getFilterCollationKeys(filter: string): number[][] {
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

    /** Returns the collation key bytes used to compare the given <code>piece</code> with filter. */
    private getPieceOfFurnitureCollationKey(): number[] {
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
     * @throws TypeError (Java's NullPointerException) if this piece has no tags
     */
    protected getFilterCriteria(): Array<string | null> {
        const criteria: Array<string | null> = [this.getName()];
        const category = this.getCategory();
        if (category != null) {
            criteria.push(category.getName());
        }
        const creator = this.getCreator();
        if (creator != null) {
            criteria.push(creator);
        }
        const description = this.getDescription();
        if (description != null) {
            criteria.push(description);
        }
        const license = this.getLicense();
        if (license != null) {
            criteria.push(license);
        }
        const tags = this.getTags();
        if (tags == null) {
            // CPF:1332, for (String tag : getTags()): the length of a null array (the message printed by OpenJDK 21)
            throw new TypeError('Cannot read the array length because "<local2>" is null');
        }
        for (const tag of tags) {
            criteria.push(tag);
        }
        return criteria;
    }

    /** Returns <code>true</code> if the given filter collation key is a sub part of the first array collator key. */
    private isSubCollationKey(collationKey: number[], filterCollationKey: number[], start: number): boolean {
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

    /** Returns a clone of this piece. */
    public clone(): CatalogPieceOfFurniture {
        // Object.clone: an object of the same class with a copy of each field, sharing nothing afterwards (ruling P4-D); Java's catch
        // of CloneNotSupportedException is for a class that is not Cloneable, never this one
        const clone: CatalogPieceOfFurniture = Object.create(Object.getPrototypeOf(this));
        Object.assign(clone, this);
        clone.category = null;
        CatalogPieceOfFurniture.propertyNames.set(clone, this.getPropertyNames());
        return clone;
    }
}
CatalogPieceOfFurniture["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture"];

namespace CatalogPieceOfFurniture {
    /** The additional properties and contents of a piece, a string or a content each (the map of CPF:803-830). */
    export type Properties = { [name: string]: string | Content };

    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it as the chain tells them apart

    /** CPF:133, deprecated. */
    export type DoorOrWindowFlagArguments = [id: string | null, name: string | null, description: string | null, icon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, movable: boolean, doorOrWindow: boolean,
        modelRotation: number[][] | null, creator: string | null, resizable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null];

    /** CPF:191. */
    export type PlanIconArguments = [id: string | null, name: string | null, description: string | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number, movable: boolean,
        modelRotation: number[][] | null, creator: string | null, resizable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null];

    /** CPF:224. */
    export type DeformableArguments = [id: string | null, name: string | null, description: string | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number, movable: boolean,
        modelRotation: number[][] | null, creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean,
        price: Big | null, valueAddedTaxPercentage: Big | null];

    /** CPF:399. */
    export type BackFaceArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number,
        movable: boolean, staircaseCutOutShape: string | null, modelRotation: number[][] | null, backFaceShown: boolean,
        creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean, price: Big | null,
        valueAddedTaxPercentage: Big | null, currency: string | null];

    /** CPF:450. */
    export type ModelSizeArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number,
        movable: boolean, staircaseCutOutShape: string | null, modelRotation: number[][] | null, backFaceShown: boolean,
        modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean,
        horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null];

    /** CPF:502. */
    export type BackFacePropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
        backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null, properties: { [name: string]: string } | null];

    /** CPF:556. */
    export type ModelFlagsPropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
        modelFlags: number, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null, properties: { [name: string]: string } | null];

    /** CPF:612, the constructor the page's catalogue reader and HomeXMLHandler call. */
    export type ContentsArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
        modelFlags: number, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null, properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null];

    /** CPF:734, a piece of the 3D importer. */
    export type ImportedArguments = [name: string | null, icon: Content | null, model: Content | null, width: number, depth: number,
        height: number, elevation: number, movable: boolean, staircaseCutOutShape: string | null, color: number | null,
        modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null, creator: string | null, iconYaw: number,
        proportional: boolean];

    /** CPF:768, a piece of the 3D importer with its icon's pitch and scale. */
    export type ImportedIconArguments = [name: string | null, icon: Content | null, model: Content | null, width: number, depth: number,
        height: number, elevation: number, movable: boolean, staircaseCutOutShape: string | null, color: number | null,
        modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null, iconYaw: number,
        iconPitch: number, iconScale: number, proportional: boolean];

    /** CPF:778, private in Java: every value of a piece. */
    export type AllArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, doorOrWindow: boolean, staircaseCutOutShape: string | null, color: number | null,
        modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null, resizable: boolean,
        deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null, properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null,
        iconYaw: number, iconPitch: number, iconScale: number, proportional: boolean, modifiable: boolean];

    /** The arguments of any of the constructors. */
    export type Arguments = DoorOrWindowFlagArguments | PlanIconArguments | DeformableArguments | BackFaceArguments | ModelSizeArguments
        | BackFacePropertiesArguments | ModelFlagsPropertiesArguments | ContentsArguments | ImportedArguments | ImportedIconArguments
        | AllArguments;
}
