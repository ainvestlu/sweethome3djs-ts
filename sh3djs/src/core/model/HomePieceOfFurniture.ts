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
 * A piece of furniture in {@linkplain Home home}.
 * @author Emmanuel Puybaret
 */
class HomePieceOfFurniture extends HomeObject implements PieceOfFurniture, Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomePieceOfFurniture";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** The fields the page's recorder does not send (Java's transient ones and the cache). */
    public static readonly __transients: string[] = ['shapeCache', 'propertyChangeSupport'];

    // The statics of HPF:45-49 and the comparators of its static initializer (HPF:71-258): plain initializers, none of which reads
    // another class at load but the Collator and Math.toRadians bridges of core.js, loaded first
    private static readonly TWICE_PI: number = 2 * Math.PI;

    private static readonly STRAIGHT_WALL_ANGLE_MARGIN: number = Math.toRadians(1);

    private static readonly ROUND_WALL_ANGLE_MARGIN: number = Math.toRadians(10);

    /** No property name to copy (HPF:49, protected: the subclasses' constructors use it). */
    protected static readonly EMPTY_PROPERTY_ARRAY: string[] = [];

    /** The comparator of each sortable property, by the property's name (the enum's string in the JS edition). */
    private static readonly SORTABLE_PROPERTY_COMPARATORS: Map<string, HomePieceOfFurniture.Comparator> =
        HomePieceOfFurniture.createComparators();

    /**
     * Returns the comparators of the sortable properties, HPF:72-257: the strings compared with the collator of the default locale
     * (HPF:72), a null string first; the numbers, booleans, levels and prices with the private <code>compare</code> methods.
     */
    private static createComparators(): Map<string, HomePieceOfFurniture.Comparator> {
        const collator = Collator.getInstance();
        const comparators = new Map<string, HomePieceOfFurniture.Comparator>();
        /** A comparator of the strings <code>value</code> reads, a null one first. */
        const stringComparator = (value: (piece: HomePieceOfFurniture) => string | null): HomePieceOfFurniture.Comparator =>
            (piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number => {
                const value1 = value(piece1);
                const value2 = value(piece2);
                if (value1 === value2) {
                    return 0;
                } else if (value1 == null) {
                    return -1;
                } else if (value2 == null) {
                    return 1;
                } else {
                    return collator.compare(value1, value2);
                }
            };
        comparators.set("CATALOG_ID", stringComparator((piece) => piece.catalogId)); // HPF:75-87
        comparators.set("NAME", stringComparator((piece) => piece.name)); // HPF:88-100
        comparators.set("DESCRIPTION", stringComparator((piece) => piece.description)); // HPF:101-113
        comparators.set("CREATOR", stringComparator((piece) => piece.creator)); // HPF:114-126
        comparators.set("LICENSE", stringComparator((piece) => piece.license)); // HPF:127-139
        comparators.set("WIDTH", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.width, piece2.width)); // HPF:140-144
        comparators.set("HEIGHT", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.height, piece2.height)); // HPF:145-149
        comparators.set("DEPTH", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.depth, piece2.depth)); // HPF:150-154
        comparators.set("MOVABLE", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.movable, piece2.movable)); // HPF:155-159
        comparators.set("DOOR_OR_WINDOW", (piece1, piece2) => // HPF:160-164
            HomePieceOfFurniture.compare(piece1.doorOrWindow, piece2.doorOrWindow));
        comparators.set("COLOR", (piece1, piece2) => { // HPF:165-177
            if (piece1.color === piece2.color) {
                return 0;
            } else if (piece1.color == null) {
                return -1;
            } else if (piece2.color == null) {
                return 1;
            } else {
                // Java's int subtraction, which wraps (defect 152)
                return (piece1.color - piece2.color) | 0;
            }
        });
        comparators.set("TEXTURE", (piece1, piece2) => { // HPF:178-190
            if (piece1.texture === piece2.texture) {
                return 0;
            } else if (piece1.texture == null) {
                return -1;
            } else if (piece2.texture == null) {
                return 1;
            } else {
                return collator.compare(piece1.texture.getName(), piece2.texture.getName());
            }
        });
        comparators.set("VISIBLE", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.visible, piece2.visible)); // HPF:191-195
        comparators.set("X", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.x, piece2.x)); // HPF:196-200
        comparators.set("Y", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.y, piece2.y)); // HPF:201-205
        comparators.set("ELEVATION", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.elevation, piece2.elevation)); // HPF:206-210
        comparators.set("ANGLE", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.angle, piece2.angle)); // HPF:211-215
        comparators.set("MODEL_SIZE", (piece1, piece2) => { // HPF:216-232
            const piece1ModelSize = HomePieceOfFurniture.getComparableModelSize(piece1);
            const piece2ModelSize = HomePieceOfFurniture.getComparableModelSize(piece2);
            if (piece1ModelSize === piece2ModelSize) {
                // Java compares the two Longs by reference here and by value at HPF:229; a JS number is equal by value at once
                return 0;
            } else if (piece1ModelSize == null) {
                return -1;
            } else if (piece2ModelSize == null) {
                return 1;
            } else {
                return piece1ModelSize < piece2ModelSize ? -1 : 1;
            }
        });
        comparators.set("LEVEL", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.getLevel(), piece2.getLevel())); // HPF:233-237
        comparators.set("PRICE", (piece1, piece2) => HomePieceOfFurniture.compare(piece1.price, piece2.price)); // HPF:238-242
        comparators.set("VALUE_ADDED_TAX_PERCENTAGE", (piece1, piece2) => // HPF:243-247
            HomePieceOfFurniture.compare(piece1.valueAddedTaxPercentage, piece2.valueAddedTaxPercentage));
        comparators.set("VALUE_ADDED_TAX", (piece1, piece2) => // HPF:248-252
            HomePieceOfFurniture.compare(piece1.getValueAddedTax(), piece2.getValueAddedTax()));
        comparators.set("PRICE_VALUE_ADDED_TAX_INCLUDED", (piece1, piece2) => // HPF:253-257
            HomePieceOfFurniture.compare(piece1.getPriceValueAddedTaxIncluded(), piece2.getPriceValueAddedTaxIncluded()));
        return comparators;
    }

    /**
     * Compares two floats as <code>Float.compare</code> does (HPF:260-262).
     * @java compare(float,float)
     */
    private static compare(value1: number, value2: number): number;
    /**
     * Compares two booleans, <code>true</code> first (HPF:264-268).
     * @java compare(boolean,boolean)
     */
    private static compare(value1: boolean, value2: boolean): number;
    /**
     * Compares two prices, a null one first (HPF:270-280).
     * @java compare(java.math.BigDecimal,java.math.BigDecimal)
     */
    private static compare(value1: Big | null, value2: Big | null): number;
    /**
     * Compares two levels by elevation then elevation index, a null one first (HPF:282-297).
     * @java compare(com.eteks.sweethome3d.model.Level,com.eteks.sweethome3d.model.Level)
     */
    private static compare(level1: Level | null, level2: Level | null): number;
    private static compare(value1: number | boolean | Big | Level | null, value2: number | boolean | Big | Level | null): number {
        // the four private shapes, told apart by the kind of their arguments: a null one is a price or a level, as the other one.
        // Each overload takes two values of one kind, which the casts below state for the second one.
        if (typeof value1 === 'number') {
            return Float.compare(value1, value2 as number);
        } else if (typeof value1 === 'boolean') {
            return value1 === value2 ? 0 : (value1 ? -1 : 1);
        } else if (value1 instanceof Level || value2 instanceof Level) {
            const level1 = value1 as Level | null;
            const level2 = value2 as Level | null;
            if (level1 === level2) {
                return 0;
            } else if (level1 == null) {
                return -1;
            } else if (level2 == null) {
                return 1;
            } else {
                const elevationComparison = Float.compare(level1.getElevation(), level2.getElevation());
                if (elevationComparison !== 0) {
                    return elevationComparison;
                } else {
                    return (level1.getElevationIndex() - level2.getElevationIndex()) | 0; // Java's int difference wraps (defect 558)
                }
            }
        } else {
            const price2 = value2 as Big | null;
            if (value1 === price2) {
                return 0;
            } else if (value1 == null) {
                return -1;
            } else if (price2 == null) {
                return 1;
            } else {
                return value1.cmp(price2);
            }
        }
    }

    /** Returns the model size of a piece, or the biggest one of a group's pieces, or <code>null</code> (HPF:299-314). */
    private static getComparableModelSize(piece: HomePieceOfFurniture): number | null {
        if (piece instanceof HomeFurnitureGroup) {
            let biggestModelSize: number | null = null;
            const furniture = piece.getFurniture();
            for (let index = 0; index < furniture.length; index++) {
                const modelSize = HomePieceOfFurniture.getComparableModelSize(furniture[index]);
                if (modelSize != null && (biggestModelSize == null || biggestModelSize < modelSize)) {
                    biggestModelSize = modelSize;
                }
            }
            return biggestModelSize;
        } else {
            return piece.modelSize;
        }
    }

    // The fields of HPF:316-367, in the order of their declarations: the order of the keys the page's recorder sends
    // (tests/unit/core/recorder-keys.test.mjs), which the constructor keeps by setting each first in this order
    private catalogId: string | null;

    private name: string | null;

    private nameVisible: boolean;

    private nameXOffset: number;

    private nameYOffset: number;

    private nameStyle: TextStyle | null;

    private nameAngle: number;

    private description: string | null;

    private information: string | null;

    private creator: string | null;

    private license: string | null;

    private icon: Content | null;

    private planIcon: Content | null;

    private model: Content | null;

    private modelSize: number | null;

    private width: number;

    private widthInPlan: number;

    private depth: number;

    private depthInPlan: number;

    private height: number;

    private heightInPlan: number;

    private elevation: number;

    private dropOnTopElevation: number;

    private movable: boolean;

    private doorOrWindow: boolean;

    private modelMaterials: HomeMaterial[] | null;

    private color: number | null;

    private texture: HomeTexture | null;

    private shininess: number | null;

    private modelRotation: number[][];

    private modelFlags: number;

    private modelCenteredAtOrigin: boolean;

    private modelTransformations: Transformation[] | null;

    private staircaseCutOutShape: string | null;

    /** Kept for the saved homes of older versions: set by <code>setModelFlags</code> only (HPF:351). */
    private backFaceShown: boolean;

    private resizable: boolean;

    private deformable: boolean;

    private texturable: boolean;

    private horizontallyRotatable: boolean;

    private price: Big | null;

    private valueAddedTaxPercentage: Big | null;

    private currency: string | null;

    private visible: boolean;

    private x: number;

    private y: number;

    private angle: number;

    private pitch: number;

    private roll: number;

    private modelMirrored: boolean;

    private level: Level | null;

    private shapeCache: java.awt.Shape | null;

    /**
     * Creates a home piece of furniture from an existing piece. No additional properties will be copied.
     * @java HomePieceOfFurniture(com.eteks.sweethome3d.model.PieceOfFurniture)
     */
    public constructor(...args: HomePieceOfFurniture.PieceArguments);
    /**
     * Creates a home piece of furniture from an existing piece, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomePieceOfFurniture(com.eteks.sweethome3d.model.PieceOfFurniture,java.lang.String[])
     */
    public constructor(...args: HomePieceOfFurniture.PiecePropertiesArguments);
    /**
     * Creates a home piece of furniture of the given <code>id</code> from an existing piece. No additional properties will be copied.
     * @java HomePieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.PieceOfFurniture)
     */
    public constructor(...args: HomePieceOfFurniture.IdArguments);
    /**
     * Creates a home piece of furniture of the given <code>id</code> from an existing piece, with the additional properties named
     * in <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomePieceOfFurniture(java.lang.String,com.eteks.sweethome3d.model.PieceOfFurniture,java.lang.String[])
     */
    public constructor(...args: HomePieceOfFurniture.IdPropertiesArguments);
    public constructor(...args: HomePieceOfFurniture.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HPF:409-490). Each
        // branch takes the piece and the names to copy from its shape, with its chain's defaults; TypeScript narrows the union of the
        // shapes by the number of arguments and the type guard (docs/AUDIT.md, "A rest parameter and its type guards").
        let piece: PieceOfFurniture;
        let copiedProperties: string[] | null;
        if (args.length === 1) {
            // (piece), HPF:375-377: this(piece, EMPTY_PROPERTY_ARRAY), then HPF:386-388: this(createId("pieceOfFurniture"), ...)
            [piece, copiedProperties] = [args[0], HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY];
            super(HomeObject.createId("pieceOfFurniture"));
        } else if (args.length === 2 && HomePieceOfFurniture.isPiecePropertiesArguments(args)) {
            // (piece, copiedProperties), HPF:386-388: this(createId("pieceOfFurniture"), piece, copiedProperties)
            [piece, copiedProperties] = args;
            super(HomeObject.createId("pieceOfFurniture"));
        } else if (args.length === 2) {
            // (id, piece), HPF:397-399: this(id, piece, EMPTY_PROPERTY_ARRAY)
            const id = args[0];
            [piece, copiedProperties] = [args[1], HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY];
            super(id);
        } else {
            // (id, piece, copiedProperties), HPF:409-410
            const id = args[0];
            [piece, copiedProperties] = [args[1], args[2]];
            super(id);
        }
        // Java's default values of the fields (HPF:316-367), in the order of their declarations
        this.catalogId = null;
        this.name = null;
        this.nameVisible = false;
        this.nameXOffset = 0;
        this.nameYOffset = 0;
        this.nameStyle = null;
        this.nameAngle = 0;
        this.description = null;
        this.information = null;
        this.creator = null;
        this.license = null;
        this.icon = null;
        this.planIcon = null;
        this.model = null;
        this.modelSize = null;
        this.width = 0;
        this.widthInPlan = 0;
        this.depth = 0;
        this.depthInPlan = 0;
        this.height = 0;
        this.heightInPlan = 0;
        this.elevation = 0;
        this.dropOnTopElevation = 0;
        this.movable = false;
        this.doorOrWindow = false;
        this.modelMaterials = null;
        this.color = null;
        this.texture = null;
        this.shininess = null;
        // Java's default is null, never seen, as HPF:428 below sets the rotation before the constructor returns: a placeholder of
        // the field's type keeps the place of its key
        this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION;
        this.modelFlags = 0;
        this.modelCenteredAtOrigin = false;
        this.modelTransformations = null;
        this.staircaseCutOutShape = null;
        this.backFaceShown = false;
        this.resizable = false;
        this.deformable = false;
        this.texturable = false;
        this.horizontallyRotatable = false;
        this.price = null;
        this.valueAddedTaxPercentage = null;
        this.currency = null;
        this.visible = false;
        this.x = 0;
        this.y = 0;
        this.angle = 0;
        this.pitch = 0;
        this.roll = 0;
        this.modelMirrored = false;
        this.level = null;
        this.shapeCache = null;
        // HPF:411-488
        this.name = piece.getName();
        this.description = piece.getDescription();
        this.information = piece.getInformation();
        this.creator = piece.getCreator();
        this.license = piece.getLicense();
        this.icon = piece.getIcon();
        this.planIcon = piece.getPlanIcon();
        this.model = piece.getModel();
        this.modelSize = piece.getModelSize();
        this.width = piece.getWidth();
        this.depth = piece.getDepth();
        this.height = piece.getHeight();
        this.elevation = piece.getElevation();
        this.dropOnTopElevation = piece.getDropOnTopElevation();
        this.movable = piece.isMovable();
        this.doorOrWindow = piece.isDoorOrWindow();
        this.color = piece.getColor();
        this.modelRotation = piece.getModelRotation();
        this.staircaseCutOutShape = piece.getStaircaseCutOutShape();
        this.modelFlags = piece.getModelFlags();
        this.resizable = piece.isResizable();
        this.deformable = piece.isDeformable();
        this.texturable = piece.isTexturable();
        this.horizontallyRotatable = piece.isHorizontallyRotatable();
        this.price = piece.getPrice();
        this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
        this.currency = piece.getCurrency();
        if (piece instanceof HomePieceOfFurniture) {
            const homePiece: HomePieceOfFurniture = piece;
            this.catalogId = homePiece.getCatalogId();
            this.nameVisible = homePiece.isNameVisible();
            this.nameXOffset = homePiece.getNameXOffset();
            this.nameYOffset = homePiece.getNameYOffset();
            this.nameAngle = homePiece.getNameAngle();
            this.nameStyle = homePiece.getNameStyle();
            this.visible = homePiece.isVisible();
            this.widthInPlan = homePiece.getWidthInPlan();
            this.depthInPlan = homePiece.getDepthInPlan();
            this.heightInPlan = homePiece.getHeightInPlan();
            this.modelCenteredAtOrigin = homePiece.isModelCenteredAtOrigin();
            this.modelTransformations = homePiece.getModelTransformations();
            this.angle = homePiece.getAngle();
            this.pitch = homePiece.getPitch();
            this.roll = homePiece.getRoll();
            this.x = homePiece.getX();
            this.y = homePiece.getY();
            this.modelMirrored = homePiece.isModelMirrored();
            this.texture = homePiece.getTexture();
            this.shininess = homePiece.getShininess();
            this.modelMaterials = homePiece.getModelMaterials();
            HomePieceOfFurniture.copyProperties(this, homePiece, copiedProperties);
        } else {
            if (piece instanceof CatalogPieceOfFurniture) {
                const catalogPiece: CatalogPieceOfFurniture = piece;
                this.catalogId = catalogPiece.getId();
                HomePieceOfFurniture.copyProperties(this, catalogPiece, copiedProperties);
            }
            this.visible = true;
            this.widthInPlan = this.width;
            this.depthInPlan = this.depth;
            this.heightInPlan = this.height;
            this.modelCenteredAtOrigin = true;
            this.x = this.width / 2;
            this.y = this.depth / 2;
        }
    }

    /**
     * Returns <code>true</code> for the arguments of the (piece, copiedProperties) shape: an array or null second, where the (id,
     * piece) shape has a piece (HPF:386, HPF:397).
     */
    private static isPiecePropertiesArguments(args: HomePieceOfFurniture.PiecePropertiesArguments | HomePieceOfFurniture.IdArguments):
            args is HomePieceOfFurniture.PiecePropertiesArguments {
        return args[1] instanceof Array || args[1] === null;
    }

    /**
     * Sets in <code>target</code> the additional properties named in <code>copiedProperties</code>, or all of them if it is
     * <code>null</code>, which <code>piece</code> gives a value: the loop of HPF:461-468 for a home piece, the same as
     * HPF:473-480's for a catalogue piece. A static helper: Java writes the loop in the constructor, twice.
     */
    private static copyProperties(target: HomePieceOfFurniture, piece: HomePieceOfFurniture | CatalogPieceOfFurniture,
                                  copiedProperties: string[] | null): void {
        const properties: Array<string | null> = copiedProperties != null ? copiedProperties : piece.getPropertyNames().toArray();
        for (let index = 0; index < properties.length; index++) {
            const property = properties[index];
            const value: string | Content | null = piece.isContentProperty(property)
                ? piece.getContentProperty(property)
                : piece.getProperty(property);
            if (value != null) {
                target.setProperty(property, value);
            }
        }
    }

    /**
     * Returns the catalog ID of this piece of furniture or <code>null</code> if it doesn't exist.
     */
    public getCatalogId(): string | null {
        return this.catalogId;
    }

    /**
     * Sets the catalog ID of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setCatalogId(catalogId: string | null): void {
        if (catalogId !== this.catalogId && (catalogId == null || !(catalogId === this.catalogId))) {
            const oldCatalogId = this.catalogId;
            this.catalogId = catalogId;
            this.firePropertyChange("CATALOG_ID", oldCatalogId, catalogId);
        }
    }

    /**
     * Returns the name of this piece of furniture.
     */
    public getName(): string | null {
        return this.name;
    }

    /**
     * Sets the name of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setName(name: string | null): void {
        if (name !== this.name && (name == null || !(name === this.name))) {
            const oldName = this.name;
            this.name = name;
            this.firePropertyChange("NAME", oldName, name);
        }
    }

    /**
     * Returns whether the name of this piece should be drawn or not.
     */
    public isNameVisible(): boolean {
        return this.nameVisible;
    }

    /**
     * Sets whether the name of this piece is visible or not. Once this piece of furniture
     * is updated, listeners added to this piece will receive a change notification.
     */
    public setNameVisible(nameVisible: boolean): void {
        if (nameVisible !== this.nameVisible) {
            this.nameVisible = nameVisible;
            this.firePropertyChange("NAME_VISIBLE", !nameVisible, nameVisible);
        }
    }

    /**
     * Returns the distance along x axis applied to piece abscissa to display piece name.
     */
    public getNameXOffset(): number {
        return this.nameXOffset;
    }

    /**
     * Sets the distance along x axis applied to piece abscissa to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setNameXOffset(nameXOffset: number): void {
        nameXOffset = Math.fround(nameXOffset); // Java's float parameter (defect 290)
        if (nameXOffset !== this.nameXOffset) {
            const oldNameXOffset = this.nameXOffset;
            this.nameXOffset = nameXOffset;
            this.firePropertyChange("NAME_X_OFFSET", oldNameXOffset, nameXOffset);
        }
    }

    /**
     * Returns the distance along y axis applied to piece ordinate
     * to display piece name.
     */
    public getNameYOffset(): number {
        return this.nameYOffset;
    }

    /**
     * Sets the distance along y axis applied to piece ordinate to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setNameYOffset(nameYOffset: number): void {
        nameYOffset = Math.fround(nameYOffset); // Java's float parameter (defect 290)
        if (nameYOffset !== this.nameYOffset) {
            const oldNameYOffset = this.nameYOffset;
            this.nameYOffset = nameYOffset;
            this.firePropertyChange("NAME_Y_OFFSET", oldNameYOffset, nameYOffset);
        }
    }

    /**
     * Returns the text style used to display piece name.
     */
    public getNameStyle(): TextStyle | null {
        return this.nameStyle;
    }

    /**
     * Sets the text style used to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setNameStyle(nameStyle: TextStyle | null): void {
        if (nameStyle !== this.nameStyle) {
            const oldNameStyle = this.nameStyle;
            this.nameStyle = nameStyle;
            this.firePropertyChange("NAME_STYLE", oldNameStyle, nameStyle);
        }
    }

    /**
     * Returns the angle in radians used to display the piece name.
     */
    public getNameAngle(): number {
        return this.nameAngle;
    }

    /**
     * Sets the angle in radians used to display the piece name. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setNameAngle(nameAngle: number): void {
        nameAngle = Math.fround(nameAngle); // Java's float parameter (defect 290)
        nameAngle = HomePieceOfFurniture.toPositiveAngle(nameAngle);
        if (nameAngle !== this.nameAngle) {
            const oldNameAngle = this.nameAngle;
            this.nameAngle = nameAngle;
            this.firePropertyChange("NAME_ANGLE", oldNameAngle, nameAngle);
        }
    }

    /**
     * Returns the description of this piece of furniture.
     * The returned value may be <code>null</code>.
     */
    public getDescription(): string | null {
        return this.description;
    }

    /**
     * Sets the description of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setDescription(description: string | null): void {
        if (description !== this.description && (description == null || !(description === this.description))) {
            const oldDescription = this.description;
            this.description = description;
            this.firePropertyChange("DESCRIPTION", oldDescription, description);
        }
    }

    /**
     * Returns the additional information associated to this piece, or <code>null</code>.
     */
    public getInformation(): string | null {
        return this.information;
    }

    /**
     * Sets the additional information associated to this piece . Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setInformation(information: string | null): void {
        if (information !== this.information && (information == null || !(information === this.information))) {
            const oldInformation = this.information;
            this.information = information;
            this.firePropertyChange("INFORMATION", oldInformation, information);
        }
    }

    /**
     * Returns the creator of this piece.
     */
    public getCreator(): string | null {
        return this.creator;
    }

    /**
     * Sets the creator of this piece. Once this piece is updated, listeners added to this piece
     * will receive a change notification.
     */
    public setCreator(creator: string | null): void {
        if (creator !== this.creator && (creator == null || !(creator === this.creator))) {
            const oldCreator = this.creator;
            this.creator = creator;
            this.firePropertyChange("CREATOR", oldCreator, creator);
        }
    }

    /**
     * Returns the license of this piece, or <code>null</code>.
     */
    public getLicense(): string | null {
        return this.license;
    }

    /**
     * Sets the the license of this piece . Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setLicense(license: string | null): void {
        if (license !== this.license && (license == null || !(license === this.license))) {
            const oldLicense = this.license;
            this.license = license;
            this.firePropertyChange("LICENSE", oldLicense, license);
        }
    }

    /**
     * Returns the depth of this piece of furniture.
     */
    public getDepth(): number {
        return this.depth;
    }

    /**
     * Sets the depth of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     */
    public setDepth(depth: number): void {
        depth = Math.fround(depth); // Java's float parameter (defect 290)
        if (this.isResizable()) {
            if (depth !== this.depth) {
                const oldDepth = this.depth;
                this.depth = depth;
                this.shapeCache = null;
                this.firePropertyChange("DEPTH", oldDepth, depth);
            }
        } else {
            throw new IllegalStateException("Piece isn't resizable");
        }
    }

    /**
     * Returns the depth of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     */
    public getDepthInPlan(): number {
        return this.depthInPlan;
    }

    /**
     * Sets the depth of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * listeners added to this piece will receive a change notification.
     */
    public setDepthInPlan(depthInPlan: number): void {
        depthInPlan = Math.fround(depthInPlan); // Java's float parameter (defect 290)
        if (depthInPlan !== this.depthInPlan) {
            const oldDepth = this.depthInPlan;
            this.depthInPlan = depthInPlan;
            this.shapeCache = null;
            this.firePropertyChange("DEPTH_IN_PLAN", oldDepth, depthInPlan);
        }
    }

    /**
     * Returns the height of this piece of furniture.
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the height of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     */
    public setHeight(height: number): void {
        height = Math.fround(height); // Java's float parameter (defect 290)
        if (this.isResizable()) {
            if (height !== this.height) {
                const oldHeight = this.height;
                this.height = height;
                this.firePropertyChange("HEIGHT", oldHeight, height);
            }
        } else {
            throw new IllegalStateException("Piece isn't resizable");
        }
    }

    /**
     * Returns the height of this piece of furniture from the horizontal plan (after pitch or roll is applied to it).
     */
    public getHeightInPlan(): number {
        return this.heightInPlan;
    }

    /**
     * Sets the height of this piece of furniture from the horizontal plan (after pitch or roll is applied to it).
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setHeightInPlan(heightInPlan: number): void {
        heightInPlan = Math.fround(heightInPlan); // Java's float parameter (defect 290)
        if (heightInPlan !== this.heightInPlan) {
            const oldHeight = this.heightInPlan;
            this.heightInPlan = heightInPlan;
            this.firePropertyChange("HEIGHT_IN_PLAN", oldHeight, heightInPlan);
        }
    }

    /**
     * Returns the width of this piece of furniture.
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Sets the width of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     */
    public setWidth(width: number): void {
        width = Math.fround(width); // Java's float parameter (defect 290)
        if (this.isResizable()) {
            if (width !== this.width) {
                const oldWidth = this.width;
                this.width = width;
                this.shapeCache = null;
                this.firePropertyChange("WIDTH", oldWidth, width);
            }
        } else {
            throw new IllegalStateException("Piece isn't resizable");
        }
    }

    /**
     * Returns the width of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     */
    public getWidthInPlan(): number {
        return this.widthInPlan;
    }

    /**
     * Sets the width of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setWidthInPlan(widthInPlan: number): void {
        widthInPlan = Math.fround(widthInPlan); // Java's float parameter (defect 290)
        if (widthInPlan !== this.widthInPlan) {
            const oldWidth = this.widthInPlan;
            this.widthInPlan = widthInPlan;
            this.shapeCache = null;
            this.firePropertyChange("WIDTH_IN_PLAN", oldWidth, widthInPlan);
        }
    }

    /**
     * Scales this piece of furniture with the given <code>scale</code>: each size times the scale, a float product as Java's
     * (HPF:901-903, defect 267). Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public scale(scale: number): void {
        scale = Math.fround(scale); // Java's float parameter (defect 290)
        this.setWidth(Math.fround(this.getWidth() * scale));
        this.setDepth(Math.fround(this.getDepth() * scale));
        this.setHeight(Math.fround(this.getHeight() * scale));
    }

    /**
     * Returns the elevation of the bottom of this piece of furniture on its level.
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this piece.
     * @return a percentage of the height of this piece. A negative value means that the piece
     * should be ignored when an object is dropped on it.
     */
    public getDropOnTopElevation(): number {
        return this.dropOnTopElevation;
    }

    /**
     * Returns the elevation of the bottom of this piece of furniture
     * from the ground according to the elevation of its level.
     */
    public getGroundElevation(): number {
        if (this.level != null) {
            // a float sum, as Java's (defect 166)
            return Math.fround(this.elevation + this.level.getElevation());
        } else {
            return this.elevation;
        }
    }

    /**
     * Sets the elevation of this piece of furniture on its level. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation); // Java's float parameter (defect 290)
        if (elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is movable.
     */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Sets whether this piece is movable or not.
     */
    public setMovable(movable: boolean): void {
        if (movable !== this.movable) {
            this.movable = movable;
            this.firePropertyChange("MOVABLE", !movable, movable);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window.
     * As this method existed before {@linkplain HomeDoorOrWindow HomeDoorOrWindow} class,
     * you shouldn't rely on the value returned by this method to guess if a piece
     * is an instance of <code>DoorOrWindow</code> class.
     */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /**
     * Returns the icon of this piece of furniture.
     */
    public getIcon(): Content | null {
        return this.icon;
    }

    /**
     * Sets the icon of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setIcon(icon: Content | null): void {
        if (icon !== this.icon && (icon == null || !HomePieceOfFurniture.contentEquals(icon, this.icon))) {
            const oldIcon = this.icon;
            this.icon = icon;
            this.firePropertyChange("ICON", oldIcon, icon);
        }
    }

    /**
     * Returns the icon of this piece of furniture displayed in plan or <code>null</code>.
     */
    public getPlanIcon(): Content | null {
        return this.planIcon;
    }

    /**
     * Sets the plan icon of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setPlanIcon(planIcon: Content | null): void {
        if (planIcon !== this.planIcon && (planIcon == null || !HomePieceOfFurniture.contentEquals(planIcon, this.planIcon))) {
            const oldPlanIcon = this.planIcon;
            this.planIcon = planIcon;
            this.firePropertyChange("PLAN_ICON", oldPlanIcon, planIcon);
        }
    }

    /**
     * Returns the 3D model of this piece of furniture.
     */
    public getModel(): Content | null {
        return this.model;
    }

    /**
     * Sets the 3D model of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setModel(model: Content | null): void {
        if (model !== this.model && (model == null || !HomePieceOfFurniture.contentEquals(model, this.model))) {
            const oldModel = this.model;
            this.model = model;
            this.firePropertyChange("MODEL", oldModel, model);
        }
    }

    /**
     * Returns the size of the 3D model of this piece of furniture.
     */
    public getModelSize(): number | null {
        return this.modelSize;
    }

    /**
     * Sets the size of the 3D model of this piece of furniture.
     * This method should be called only to update a piece created with an older version.
     */
    public setModelSize(modelSize: number | null): void {
        this.modelSize = modelSize;
    }

    /**
     * Returns the materials applied to the 3D model of this piece of furniture.
     * @return the materials of the 3D model or <code>null</code>
     * if the individual materials of the 3D model are not modified.
     */
    public getModelMaterials(): HomeMaterial[] | null {
        if (this.modelMaterials != null) {
            return this.modelMaterials.slice(0);
        } else {
            return null;
        }
    }

    /**
     * Sets the materials of the 3D model of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param modelMaterials the materials of the 3D model or <code>null</code> if they shouldn't be changed
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setModelMaterials(modelMaterials: HomeMaterial[] | null): void {
        if (this.isTexturable()) {
            if (!Arrays.equals(modelMaterials, this.modelMaterials)) {
                const oldModelMaterials = this.modelMaterials;
                this.modelMaterials = modelMaterials != null ? modelMaterials.slice(0) : null;
                this.firePropertyChange("MODEL_MATERIALS", oldModelMaterials, modelMaterials);
            }
        } else {
            throw new IllegalStateException("Piece isn't texturable");
        }
    }

    /**
     * Returns the color of this piece of furniture.
     * @return the color of the piece as RGB code or <code>null</code> if piece color is unchanged.
     */
    public getColor(): number | null {
        return this.color;
    }

    /**
     * Sets the color of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param color the color of this piece of furniture or <code>null</code> if piece color is the default one
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setColor(color: number | null): void {
        if (this.isTexturable()) {
            if (color !== this.color && (color == null || !(color === this.color))) {
                const oldColor = this.color;
                this.color = color;
                this.firePropertyChange("COLOR", oldColor, color);
            }
        } else {
            throw new IllegalStateException("Piece isn't texturable");
        }
    }

    /**
     * Returns the texture of this piece of furniture.
     * @return the texture of the piece or <code>null</code> if piece texture is unchanged.
     */
    public getTexture(): HomeTexture | null {
        return this.texture;
    }

    /**
     * Sets the texture of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param texture the texture of this piece of furniture or <code>null</code> if piece texture is the default one
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setTexture(texture: HomeTexture | null): void {
        if (this.isTexturable()) {
            if (texture !== this.texture && (texture == null || !texture.equals(this.texture))) {
                const oldTexture = this.texture;
                this.texture = texture;
                this.firePropertyChange("TEXTURE", oldTexture, texture);
            }
        } else {
            throw new IllegalStateException("Piece isn't texturable");
        }
    }

    /**
     * Returns the shininess of this piece of furniture.
     * @return a value between 0 (matt) and 1 (very shiny) or <code>null</code> if piece shininess is unchanged.
     */
    public getShininess(): number | null {
        return this.shininess;
    }

    /**
     * Sets the shininess of this piece of furniture or <code>null</code> if piece shininess is unchanged.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setShininess(shininess: number | null): void {
        shininess = shininess != null ? Math.fround(shininess) : null; // Java's float parameter (defect 290)
        if (this.isTexturable()) {
            if (shininess !== this.shininess && (shininess == null || !(shininess === this.shininess))) {
                const oldShininess = this.shininess;
                this.shininess = shininess;
                this.firePropertyChange("SHININESS", oldShininess, shininess);
            }
        } else {
            throw new IllegalStateException("Piece isn't texturable");
        }
    }

    /**
     * Returns <code>true</code> if this piece is resizable.
     */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     */
    public isWidthDepthDeformable(): boolean {
        return this.isDeformable();
    }

    /**
     * Returns <code>false</code> if this piece should always keep the same color or texture.
     */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /**
     * Returns <code>false</code> if this piece should not rotate around an horizontal axis.
     */
    public isHorizontallyRotatable(): boolean {
        return this.horizontallyRotatable;
    }

    /**
     * Returns the price of this piece of furniture or <code>null</code>.
     */
    public getPrice(): Big | null {
        return this.price;
    }

    /**
     * Sets the price of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setPrice(price: Big | null): void {
        if (price !== this.price && (price == null || this.price == null || !price.eq(this.price))) {
            const oldPrice = this.price;
            this.price = price;
            this.firePropertyChange("PRICE", oldPrice, price);
        }
    }

    /**
     * Returns the Value Added Tax percentage applied to the price of this piece of furniture.
     */
    public getValueAddedTaxPercentage(): Big | null {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Sets the Value Added Tax percentage applied to prices.
     */
    public setValueAddedTaxPercentage(valueAddedTaxPercentage: Big | null): void {
        if (valueAddedTaxPercentage !== this.valueAddedTaxPercentage
                && (valueAddedTaxPercentage == null || this.valueAddedTaxPercentage == null
                || !valueAddedTaxPercentage.eq(this.valueAddedTaxPercentage))) {
            const oldValueAddedTaxPercentage = this.valueAddedTaxPercentage;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.firePropertyChange("VALUE_ADDED_TAX_PERCENTAGE", oldValueAddedTaxPercentage, valueAddedTaxPercentage);
        }
    }

    /**
     * Returns the Value Added Tax applied to the price of this piece of furniture.
     */
    public getValueAddedTax(): Big | null {
        if (this.price != null && this.valueAddedTaxPercentage != null) {
            // price.multiply(percentage).setScale(price.scale(), HALF_UP) (HPF:1262-1263): the adapter writes scale() as 2 and setScale
            // as Big's half-up round (docs/FORK.md, "Findings left unfixed"), tested as written
            return this.price.times(this.valueAddedTaxPercentage).round(2);
        } else {
            return null;
        }
    }

    /**
     * Returns the price of this piece of furniture, Value Added Tax included.
     */
    public getPriceValueAddedTaxIncluded(): Big | null {
        if (this.price != null && this.valueAddedTaxPercentage != null) {
            const valueAddedTax = this.getValueAddedTax();
            if (valueAddedTax == null) {
                // BigDecimal.add(null), with the tax of a subclass (defect 175; message printed by OpenJDK 21)
                throw new TypeError('Cannot read field "intCompact" because "augend" is null');
            }
            return this.price.plus(valueAddedTax);
        } else {
            return this.price;
        }
    }

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code>
     * if it has no price or default currency should be used.
     */
    public getCurrency(): string | null {
        return this.currency;
    }

    /**
     * Sets the price currency, noted with ISO 4217 code. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setCurrency(currency: string | null): void {
        if (currency !== this.currency && (currency == null || !(currency === this.currency))) {
            const oldCurrency = this.currency;
            this.currency = currency;
            this.firePropertyChange("CURRENCY", oldCurrency, currency);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is visible.
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this piece of furniture is visible or not. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setVisible(visible: boolean): void {
        if (visible !== this.visible) {
            this.visible = visible;
            this.firePropertyChange("VISIBLE", !visible, visible);
        }
    }

    /**
     * Returns the abscissa of the center of this piece of furniture.
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of the center of this piece. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setX(x: number): void {
        x = Math.fround(x); // Java's float parameter (defect 290)
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.shapeCache = null;
            this.firePropertyChange("X", oldX, x);
        }
    }

    /**
     * Returns the ordinate of the center of this piece of furniture.
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of the center of this piece. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setY(y: number): void {
        y = Math.fround(y); // Java's float parameter (defect 290)
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.shapeCache = null;
            this.firePropertyChange("Y", oldY, y);
        }
    }

    /**
     * Returns the angle in radians of this piece around vertical axis.
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Sets the angle of this piece around vertical axis. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setAngle(angle: number): void {
        angle = Math.fround(angle); // Java's float parameter (defect 290)
        angle = HomePieceOfFurniture.toPositiveAngle(angle);
        if (angle !== this.angle) {
            const oldAngle = this.angle;
            this.angle = angle;
            this.shapeCache = null;
            this.firePropertyChange("ANGLE", oldAngle, angle);
        }
    }

    /**
     * Returns the pitch angle in radians of this piece of furniture.
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the pitch angle in radians of this piece and notifies listeners of this change.
     * Pitch axis is horizontal lateral (or transverse) axis.
     */
    public setPitch(pitch: number): void {
        pitch = Math.fround(pitch); // Java's float parameter (defect 290)
        if (this.isHorizontallyRotatable()) {
            pitch = HomePieceOfFurniture.toPositiveAngle(pitch);
            if (pitch !== this.pitch) {
                const oldPitch = this.pitch;
                this.pitch = pitch;
                this.shapeCache = null;
                this.firePropertyChange("PITCH", oldPitch, pitch);
            }
        } else {
            throw new IllegalStateException("Piece can't be rotated around an horizontal axis");
        }
    }

    /**
     * Returns the roll angle in radians of this piece of furniture.
     */
    public getRoll(): number {
        return this.roll;
    }

    /**
     * Sets the roll angle in radians of this piece and notifies listeners of this change.
     * Roll axis is horizontal longitudinal axis.
     */
    public setRoll(roll: number): void {
        roll = Math.fround(roll); // Java's float parameter (defect 290)
        if (this.isHorizontallyRotatable()) {
            roll = HomePieceOfFurniture.toPositiveAngle(roll);
            if (roll !== this.roll) {
                const oldRoll = this.roll;
                this.roll = roll;
                this.shapeCache = null;
                this.firePropertyChange("ROLL", oldRoll, roll);
            }
        } else {
            throw new IllegalStateException("Piece can't be rotated around an horizontal axis");
        }
    }

    /**
     * Returns <code>true</code> if the pitch or roll angle of this piece is different from 0.
     */
    public isHorizontallyRotated(): boolean {
        return this.roll !== 0 || this.pitch !== 0;
    }

    /**
     * Returns the rotation 3 by 3 matrix of this piece of furniture that ensures
     * its model is correctly oriented.
     */
    public getModelRotation(): number[][] {
        return CatalogPieceOfFurniture.deepClone(this.modelRotation);
    }

    /**
     * Sets the rotation 3 by 3 matrix of this piece of furniture and notifies listeners of this change.
     */
    public setModelRotation(modelRotation: number[][]): void {
        // Java's float [][] parameter holds floats (HPF:1460, docs/FORK.md, defect 399): a double that is not a float is rounded in a copy (V1-T7-1)
        modelRotation = Float.toFloatArray2D(modelRotation);
        if (!Arrays.deepEquals(modelRotation, this.modelRotation)) {
            const oldModelRotation: number[][] = CatalogPieceOfFurniture.deepClone(this.modelRotation);
            this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
            this.firePropertyChange("MODEL_ROTATION", oldModelRotation, modelRotation);
        }
    }

    /**
     * Returns <code>true</code> if the model of this piece should be mirrored.
     */
    public isModelMirrored(): boolean {
        return this.modelMirrored;
    }

    /**
     * Sets whether the model of this piece of furniture is mirrored or not. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     */
    public setModelMirrored(modelMirrored: boolean): void {
        if (this.isResizable()) {
            if (modelMirrored !== this.modelMirrored) {
                this.modelMirrored = modelMirrored;
                this.firePropertyChange("MODEL_MIRRORED", !modelMirrored, modelMirrored);
            }
        } else {
            throw new IllegalStateException("Piece isn't resizable");
        }
    }

    /**
     * Returns <code>true</code> if model center should be always centered at the origin
     * when model rotation isn't <code>null</code>.
     * @return <code>false</code> by default if version < 5.5
     */
    public isModelCenteredAtOrigin(): boolean {
        return this.modelCenteredAtOrigin;
    }

    /**
     * Sets whether model center should be always centered at the origin
     * when model rotation isn't <code>null</code>.
     * This method should be called only to keep unchanged the (wrong) location
     * of a rotated model created with version < 5.5.
     */
    public setModelCenteredAtOrigin(modelCenteredAtOrigin: boolean): void {
        this.modelCenteredAtOrigin = modelCenteredAtOrigin;
    }

    /**
     * Returns <code>true</code> if the back face of the piece of furniture
     * model should be displayed.
     */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /**
     * Sets whether the back face of the piece of furniture model should be displayed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @deprecated Prefer use {@link #setModelFlags} with {@link #SHOW_BACK_FACE} flag.
     */
    public setBackFaceShown(backFaceShown: boolean): void {
        this.setModelFlags((this.getModelFlags() & ~PieceOfFurniture.SHOW_BACK_FACE)
            | (backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0));
    }

    /**
     * Returns the flags applied to the piece of furniture model.
     */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /**
     * Sets the flags applied to the piece of furniture model.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setModelFlags(modelFlags: number): void {
        if (modelFlags !== this.modelFlags) {
            const oldModelFlags = this.modelFlags;
            this.modelFlags = modelFlags;
            this.backFaceShown = (modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
            this.firePropertyChange("MODEL_FLAGS", oldModelFlags, modelFlags);
        }
    }

    /**
     * Returns the transformations applied to the 3D model of this piece of furniture.
     * @return the transformations of the 3D model or <code>null</code>
     * if the 3D model is not transformed.
     */
    public getModelTransformations(): Transformation[] | null {
        if (this.modelTransformations != null) {
            return this.modelTransformations.slice(0);
        } else {
            return null;
        }
    }

    /**
     * Sets the transformations applied to some parts of the 3D model of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param modelTransformations the transformations of the 3D model or <code>null</code> if no transformation shouldn't be applied
     */
    public setModelTransformations(modelTransformations: Transformation[] | null): void {
        if (!Arrays.equals(modelTransformations, this.modelTransformations)) {
            const oldModelTransformations = this.modelTransformations;
            this.modelTransformations = modelTransformations != null && modelTransformations.length > 0
                ? modelTransformations.slice(0)
                : null;
            this.firePropertyChange("MODEL_MATERIALS", oldModelTransformations, modelTransformations);
        }
    }

    /**
     * Returns the shape used to cut out upper levels when they intersect with the piece
     * like a staircase.
     */
    public getStaircaseCutOutShape(): string | null {
        return this.staircaseCutOutShape;
    }

    /**
     * Sets the shape used to cut out upper levels when they intersect with the piece
     * like a staircase. Once this piece is updated, listeners added to this piece
     * will receive a change notification.
     */
    public setStaircaseCutOutShape(staircaseCutOutShape: string | null): void {
        if (staircaseCutOutShape !== this.staircaseCutOutShape
                && (staircaseCutOutShape == null || !(staircaseCutOutShape === this.staircaseCutOutShape))) {
            const oldCutOutShape = this.staircaseCutOutShape;
            this.staircaseCutOutShape = staircaseCutOutShape;
            this.firePropertyChange("STAIRCASE_CUT_OUT_SHAPE", oldCutOutShape, staircaseCutOutShape);
        }
    }

    /**
     * Returns the level which this piece belongs to.
     */
    public getLevel(): Level | null {
        return this.level;
    }

    /**
     * Sets the level of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this piece is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index
     * or if the elevation of its highest point is higher than <code>level</code> elevation.
     */
    public isAtLevel(level: Level | null): boolean {
        const pieceLevel = this.level;
        if (pieceLevel === level) {
            return true;
        } else if (pieceLevel != null && level != null) {
            const pieceLevelElevation = pieceLevel.getElevation();
            const levelElevation = level.getElevation();
            return pieceLevelElevation === levelElevation && pieceLevel.getElevationIndex() < level.getElevationIndex()
                || pieceLevelElevation < levelElevation && this.isTopAtLevel(level, pieceLevel);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the top of this piece is visible at the given level (HPF:1653-1661). Java reads the piece's
     * level, never null there, from its field; <code>isAtLevel</code>, its only caller, passes it.
     */
    private isTopAtLevel(level: Level, pieceLevel: Level): boolean {
        // a float sum of three, as Java's (defect 164)
        const topElevation = Math.fround(Math.fround(pieceLevel.getElevation() + this.elevation) + this.heightInPlan);
        if (this.staircaseCutOutShape != null) {
            return topElevation >= level.getElevation();
        } else {
            return topElevation > level.getElevation();
        }
    }

    /**
     * Returns the points of each corner of a piece.
     * @return an array of the 4 (x,y) coordinates of the piece corners.
     */
    public getPoints(): number[][] {
        // Java's new float [4][2]
        const piecePoints: number[][] = [[0, 0], [0, 0], [0, 0], [0, 0]];
        const it = this.getShape().getPathIterator(null);
        for (let i = 0; i < piecePoints.length; i++) {
            it.currentSegment(piecePoints[i]);
            // read as floats, as Java's float [] (defect 156)
            piecePoints[i][0] = Math.fround(piecePoints[i][0]);
            piecePoints[i][1] = Math.fround(piecePoints[i][1]);
            it.next();
        }
        return piecePoints;
    }

    /**
     * Returns <code>true</code> if this piece intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 210)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this piece contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1694, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (margin === 0) {
            return this.getShape().contains(x, y);
        } else {
            // the square of the margin, float operations as Java's (defect 157)
            return this.getShape().intersects(Math.fround(x - margin), Math.fround(y - margin),
                Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns <code>true</code> if one of the corner of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     */
    public isPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1706, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const points = this.getPoints();
        for (let index = 0; index < points.length; index++) {
            const point = points[index];
            // float differences, as Java's (defect 158)
            if (Math.abs(Math.fround(x - point[0])) <= margin && Math.abs(Math.fround(y - point[1])) <= margin) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if the top left point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top left point than to top right and bottom left points.
     */
    public isTopLeftPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1720, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const points: number[][] = this.getPoints();
        const distanceSquareToTopLeftPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1]);
        // the float square of the margin, as Java's (defect 159)
        return distanceSquareToTopLeftPoint <= Math.fround(margin * margin)
            && distanceSquareToTopLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1])
            && distanceSquareToTopLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
    }

    /**
     * Returns <code>true</code> if the top right point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top right point than to top left and bottom right points.
     */
    public isTopRightPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1733, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const points: number[][] = this.getPoints();
        const distanceSquareToTopRightPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1]);
        // the float square of the margin, as Java's (defect 160)
        return distanceSquareToTopRightPoint <= Math.fround(margin * margin)
            && distanceSquareToTopRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1])
            && distanceSquareToTopRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
    }

    /**
     * Returns <code>true</code> if the bottom left point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to bottom left point than to top left and bottom right points.
     */
    public isBottomLeftPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1746, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const points: number[][] = this.getPoints();
        const distanceSquareToBottomLeftPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
        // the float square of the margin, as Java's (defect 162)
        return distanceSquareToBottomLeftPoint <= Math.fround(margin * margin)
            && distanceSquareToBottomLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1])
            && distanceSquareToBottomLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
    }

    /**
     * Returns <code>true</code> if the bottom right point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top left point than to top right and bottom left points.
     */
    public isBottomRightPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1759, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const points: number[][] = this.getPoints();
        const distanceSquareToBottomRightPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
        // the float square of the margin, as Java's (defect 161)
        return distanceSquareToBottomRightPoint <= Math.fround(margin * margin)
            && distanceSquareToBottomRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1])
            && distanceSquareToBottomRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the name
     * of this piece is equal to the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     */
    public isNameCenterPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (HomePieceOfFurniture.java:1772, defect 487)
        y = Math.fround(y);
        margin = Math.fround(margin);
        // float differences, as Java's (defect 163)
        return Math.abs(Math.fround(Math.fround(x - this.getX()) - this.getNameXOffset())) <= margin
            && Math.abs(Math.fround(Math.fround(y - this.getY()) - this.getNameYOffset())) <= margin;
    }

    /**
     * Returns <code>true</code> if the front side of this piece is parallel to the given <code>wall</code>
     * with a margin.
     */
    public isParallelToWall(wall: Wall): boolean {
        if (wall.getArcExtent() == null) {
            // float differences, as Java's (defect 165)
            const deltaY: number = Math.fround(wall.getYEnd() - wall.getYStart());
            const deltaX: number = Math.fround(wall.getXEnd() - wall.getXStart());
            if (deltaX === 0 && deltaY === 0) {
                return false;
            } else {
                const wallAngle: number = Math.atan2(deltaY, deltaX);
                const pieceWallAngle: number = Math.abs(wallAngle - this.getAngle()) % Math.PI;
                return pieceWallAngle <= HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN
                    || (Math.PI - pieceWallAngle) <= HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN;
            }
        } else {
            // float differences, as Java's (defect 169)
            const tangentAngle = Math.PI / 2 + Math.atan2(Math.fround(wall.getYArcCircleCenter() - this.getY()),
                Math.fround(wall.getXArcCircleCenter() - this.getX()));
            const pieceWallAngle: number = Math.abs(tangentAngle - this.getAngle()) % Math.PI;
            return pieceWallAngle <= HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN
                || (Math.PI - pieceWallAngle) <= HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN;
        }
    }

    /**
     * Returns the shape matching this piece in the horizontal plan.
     */
    private getShape(): java.awt.Shape {
        if (this.shapeCache == null) {
            // the corner, float differences as Java's (defect 155)
            const xLeft = Math.fround(this.getX() - Math.fround(this.getWidthInPlan() / 2));
            const yTop = Math.fround(this.getY() - Math.fround(this.getDepthInPlan() / 2));
            // Java's Rectangle2D.Float(xLeft, yTop, widthInPlan, depthInPlan) appended to a GeneralPath through its turned path iterator:
            // the float sums of RectIterator and the float points of a Path2D.Float, which geom.js computes in doubles (defect 168)
            const rotation = java.awt.geom.AffineTransform.getRotateInstance(this.getAngle(), this.getX(), this.getY());
            this.shapeCache = Path2DFloat.rectangle(xLeft, yTop, this.getWidthInPlan(), this.getDepthInPlan(), rotation);
        }
        return this.shapeCache;
    }

    /**
     * Moves this piece of (<code>dx</code>, <code>dy</code>) units, its location the float sums Java stores (HPF:1828-1831, defect 284).
     */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameter (defect 290)
        dy = Math.fround(dy); // Java's float parameter (defect 290)
        this.setX(Math.fround(this.getX() + dx));
        this.setY(Math.fround(this.getY() + dy));
    }

    /**
     * Returns a clone of this piece.
     */
    public clone(): HomePieceOfFurniture {
        const clone = super.clone() as HomePieceOfFurniture;
        clone.level = null;
        return clone;
    }

    /**
     * Returns a comparator which compares furniture on a given <code>property</code> in ascending order.
     */
    public static getFurnitureComparator(property: string | null): HomePieceOfFurniture.Comparator | null {
        // HashMap.get: null for null or for a name that is no sortable property
        const comparator = property != null ? HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS.get(property) : undefined;
        return comparator !== undefined ? comparator : null;
    }

    /**
     * Returns <code>true</code> if <code>name</code> names a constant of <code>SortableProperty</code> (HPF:66-68): the keys of the
     * comparators' map, one per constant. The enum is strings in the JS edition, with no object of its own: this is the list
     * <code>SortableProperty.valueOf(name)</code> reads, for <code>Home</code> (docs/FORK.md, defects 192-194).
     */
    public static isSortableProperty(name: string): boolean {
        return HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS.has(name);
    }

    /**
     * Returns <code>angle</code> brought between 0 and 2 PI, <code>(float)</code> as Java casts it (HPF:661 the name angle, defect 264;
     * 1374 the angle, defect 263; 1399 the pitch, defect 265; 1427 the roll, defect 266).
     */
    private static toPositiveAngle(angle: number): number {
        return Math.fround((angle % HomePieceOfFurniture.TWICE_PI + HomePieceOfFurniture.TWICE_PI) % HomePieceOfFurniture.TWICE_PI);
    }

    /**
     * Returns <code>content.equals(other)</code>: the content's own <code>equals</code> (every content of the page is a
     * <code>URLContent</code>), else <code>Object.equals</code>, the identity (the adapter's <code>equals</code> macro).
     */
    private static contentEquals(content: Content, other: Content | null): boolean {
        const javaObject: { equals?(object: Content | null): boolean } = content;
        return javaObject.equals ? javaObject.equals(other) : content === other;
    }
}
HomePieceOfFurniture["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.PieceOfFurniture",
    "com.eteks.sweethome3d.model.Elevatable"];

namespace HomePieceOfFurniture {
    /** A comparator of home pieces, as a function (the page calls it, FurnitureTablePanel.js:281-289). */
    export type Comparator = (piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture) => number;

    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number and the type guard

    /** HPF:375. */
    export type PieceArguments = [piece: PieceOfFurniture];

    /** HPF:386. */
    export type PiecePropertiesArguments = [piece: PieceOfFurniture, copiedProperties: string[] | null];

    /** HPF:397. */
    export type IdArguments = [id: string | null, piece: PieceOfFurniture];

    /** HPF:409, the shape every other one ends in. */
    export type IdPropertiesArguments = [id: string | null, piece: PieceOfFurniture, copiedProperties: string[] | null];

    /** The arguments of any of the constructors. */
    export type Arguments = PieceArguments | PiecePropertiesArguments | IdArguments | IdPropertiesArguments;
}

