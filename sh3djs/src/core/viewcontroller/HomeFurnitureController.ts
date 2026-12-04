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
 * A MVC controller for home furniture view.
 * @author Emmanuel Puybaret
 */
class HomeFurnitureController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    /** Java's <code>Collections.emptyList()</code> of the presets of an empty selection, which tells another message from an ArrayList's when it is indexed. */
    private static readonly EMPTY_PRESETS: Array<Transformation[]> = [];

    /** The characters of Java's <code>\s</code>, which are not JavaScript's. */
    private static readonly JAVA_WHITESPACE: RegExp = /[ \t\n\x0B\f\r]+/;

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private textureController: TextureChoiceController | null = null;

    private modelMaterialsController: ModelMaterialsController | null = null;

    private homeFurnitureView: DialogView | null = null;

    private icon: Content | null = null;

    private name: string | null = null;

    private description: string | null = null;

    private additionalProperties: Map<ObjectProperty, string | Content | null> | null = null;

    private priceEditable: boolean = false;

    private price: Big | null = null;

    private valueAddedTaxPercentageEditable: boolean = false;

    private valueAddedTaxPercentage: Big | null = null;

    private nameVisible: boolean | null = null;

    private x: number | null = null;

    private y: number | null = null;

    private elevation: number | null = null;

    private angleInDegrees: number | null = null;

    private angle: number | null = null;

    private rollAndPitchEditable: boolean = false;

    private roll: number | null = null;

    private pitch: number | null = null;

    private horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis | null = null;

    private width: number | null = null;

    private proportionalWidth: number | null = null;

    private depth: number | null = null;

    private proportionalDepth: number | null = null;

    private height: number | null = null;

    private proportionalHeight: number | null = null;

    private proportional: boolean = false;

    private modelTransformations: Transformation[] | null = null;

    private modelPresetTransformationsNames: string[] = [];

    private modelPresetTransformations: Array<Transformation[]> = HomeFurnitureController.EMPTY_PRESETS;

    private color: number | null = null;

    private paint: HomeFurnitureController.FurniturePaint | null = null;

    private shininess: HomeFurnitureController.FurnitureShininess | null = null;

    private visible: boolean | null = null;

    private modelMirrored: boolean | null = null;

    private basePlanItem: boolean | null = null;

    private basePlanItemEnabled: boolean = false;

    private lightPowerEditable: boolean = false;

    private lightPower: number | null = null;

    private resizable: boolean = false;

    private deformable: boolean = false;

    private widthDepthDeformable: boolean = false;

    private texturable: boolean = false;

    private visibleEditable: boolean = false;

    private doorOrWindow: boolean = false;

    private wallThickness: number = 0;

    private wallDistance: number = 0;

    private wallWidth: number = 0;

    private wallLeft: number = 0;

    private wallHeight: number = 0;

    private wallTop: number = 0;

    private sashes: Sash[] = [];

    /**
     * Creates the controller of home furniture view with undo support.
     * @java HomeFurnitureController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport | null);
    /**
     * Creates the controller of home furniture view with undo support.
     * @java HomeFurnitureController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null);
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManagerOrUndoSupport: ContentManager | javax.swing.undo.UndoableEditSupport | null,
                       undoSupport?: javax.swing.undo.UndoableEditSupport | null) {
        if (arguments.length === 4) {
            // this(home, preferences, viewFactory, null, undoSupport)
            this.contentManager = null;
            this.undoSupport = contentManagerOrUndoSupport as javax.swing.undo.UndoableEditSupport | null;
        } else {
            this.contentManager = contentManagerOrUndoSupport as ContentManager | null;
            this.undoSupport = undoSupport as javax.swing.undo.UndoableEditSupport | null;
        }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.propertyChangeSupport = new PropertyChangeSupport(this);

        this.updateProperties();
    }

    /** Returns the texture controller of the piece. */
    public getTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.textureController == null) {
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(HomeFurnitureController, "textureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.textureController.addPropertyChangeListener("TEXTURE", () => this.setPaint(HomeFurnitureController.FurniturePaint.TEXTURED));
        }
        return this.textureController;
    }

    /** Returns the model materials controller of the piece. */
    public getModelMaterialsController(): ModelMaterialsController {
        // Create sub controller lazily only once it's needed
        if (this.modelMaterialsController == null) {
            const modelMaterialsController = new ModelMaterialsController(this.preferences.getLocalizedString(HomeFurnitureController, "modelMaterialsTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.modelMaterialsController = modelMaterialsController;
            modelMaterialsController.addPropertyChangeListener("MATERIALS", () => this.setPaint(HomeFurnitureController.FurniturePaint.MODEL_MATERIALS));

            const sizeChangeListener = (): void => {
                // Update model content size in materials controller
                const width = this.getWidth();
                const depth = this.getDepth();
                const height = this.getHeight();
                if (width != null && depth != null && height != null) {
                    modelMaterialsController.setModelSize(width, depth, height);
                }
            };
            this.addPropertyChangeListener("WIDTH", sizeChangeListener);
            this.addPropertyChangeListener("DEPTH", sizeChangeListener);
            this.addPropertyChangeListener("HEIGHT", sizeChangeListener);
            this.addPropertyChangeListener("MODEL_TRANSFORMATIONS", () => {
                // Update model transformations in materials controller
                const modelTransformations = this.getModelTransformations();
                if (modelTransformations != null) {
                    modelMaterialsController.setModelTransformations(modelTransformations);
                }
            });
        }
        return this.modelMaterialsController;
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.homeFurnitureView == null) {
            this.homeFurnitureView = this.viewFactory.createHomeFurnitureView(this.preferences, this);
        }
        return this.homeFurnitureView;
    }

    /** Returns the content manager associated to this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: HomeFurnitureController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.name()" because "property" is null'); // defect 433
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: HomeFurnitureController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.name()" because "property" is null'); // defect 433
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Returns the value <code>get</code> reads from the first of <code>pieces</code>, or null when another piece has another one: the loops of
     * <code>updateProperties</code> that compare floats and booleans with <code>!=</code> on the unboxed values.
     */
    private static commonValue<T extends number | boolean>(pieces: HomePieceOfFurniture[], get: (piece: HomePieceOfFurniture) => T): T | null {
        const first = get(pieces[0]);
        for (let i = 1; i < pieces.length; i++) {
            if (first !== get(pieces[i])) {
                return null;
            }
        }
        return first;
    }

    /** Updates edited properties from selected furniture in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedFurniture: HomePieceOfFurniture[] = Home.getFurnitureSubList(this.home.getSelectedItems());
        const textureController = this.getTextureController();
        const modelMaterialsController = this.getModelMaterialsController();
        if (selectedFurniture.length === 0) {
            this.setIcon(null);
            this.setName(null); // Nothing to edit
            this.setNameVisible(null);
            this.setDescription(null);
            this.setAdditionalProperties(null);
            this.setPrice(null, false);
            this.priceEditable = false;
            this.setValueAddedTaxPercentage(null);
            this.valueAddedTaxPercentageEditable = false;
            this.setX(null);
            this.setY(null);
            this.setElevation(null);
            this.basePlanItemEnabled = false;
            this.setAngleInDegrees(null);
            this.setRoll(null);
            this.setPitch(null);
            this.setHorizontalAxis(null);
            this.rollAndPitchEditable = false;
            this.setWidthWithUpdateDepth(null, true, false, false);
            this.setDepthWithUpdateWidth(null, true, false, false);
            this.setHeightWithUpdateWidthAndDepth(null, true, false);
            this.setColor(null);
            textureController.setTexture(null);
            modelMaterialsController.setMaterials(null);
            modelMaterialsController.setModel(null);
            modelMaterialsController.setModelCreator(null);
            this.setPaint(null);
            this.setModelTransformations(null);
            this.modelPresetTransformationsNames = [];
            this.modelPresetTransformations = HomeFurnitureController.EMPTY_PRESETS;
            this.doorOrWindow = false;
            this.wallThickness = 1;
            this.wallDistance = 0;
            this.wallWidth = 1;
            this.wallLeft = 0;
            this.wallHeight = 1;
            this.wallTop = 0;
            this.sashes = [];
            this.setShininess(null);
            this.visibleEditable = false;
            this.setVisible(null);
            this.setModelMirrored(null);
            this.lightPowerEditable = false;
            this.setLightPower(null);
            this.setResizable(true);
            this.setDeformable(true);
            this.setTexturable(true);
            this.setProportional(false);
        } else {
            // Search the common properties among selected furniture
            const firstPiece = selectedFurniture[0];
            let icon: Content | null = firstPiece.getIcon();
            if (icon != null) {
                for (let i = 1; i < selectedFurniture.length; i++) {
                    if (!HomeFurnitureController.contentEquals(icon, selectedFurniture[i].getIcon())) {
                        icon = null;
                        break;
                    }
                }
            }
            this.setIcon(icon);

            let name: string | null = firstPiece.getName();
            if (name != null) {
                for (let i = 1; i < selectedFurniture.length; i++) {
                    if (name !== selectedFurniture[i].getName()) {
                        name = null;
                        break;
                    }
                }
            }
            this.setName(name);

            this.setNameVisible(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.isNameVisible()));

            let description: string | null = firstPiece.getDescription();
            if (description != null) {
                for (let i = 1; i < selectedFurniture.length; i++) {
                    if (description !== selectedFurniture[i].getDescription()) {
                        description = null;
                        break;
                    }
                }
            }
            this.setDescription(description);

            if (selectedFurniture.length === 1) {
                const additionalProperties = new Map<ObjectProperty, string | Content | null>();
                for (const property of this.home.getFurnitureAdditionalProperties()) {
                    const propertyName = property.getName();
                    if (property.isModifiable()) {
                        HomeFurnitureController.putAdditionalProperty(additionalProperties, property,
                            firstPiece.isContentProperty(propertyName) ? firstPiece.getContentProperty(propertyName) : firstPiece.getProperty(propertyName));
                    }
                }
                this.setAdditionalProperties(additionalProperties.size > 0 ? additionalProperties : null);
            } else {
                this.setAdditionalProperties(null);
            }

            let priceEditable: boolean = this.preferences.getCurrency() != null;
            if (priceEditable) {
                for (const piece of selectedFurniture) {
                    if (piece instanceof HomeFurnitureGroup) {
                        priceEditable = false;
                        break;
                    }
                }
            }
            this.priceEditable = priceEditable;

            if (priceEditable) {
                let price: Big | null = firstPiece.getPrice();
                if (price != null) {
                    for (let i = 1; i < selectedFurniture.length; i++) {
                        if (!HomeFurnitureController.bigEquals(price, selectedFurniture[i].getPrice())) {
                            price = null;
                            break;
                        }
                    }
                }
                this.setPrice(price, false);

                this.valueAddedTaxPercentageEditable = this.preferences.isValueAddedTaxEnabled();
                let valueAddedTaxPercentage: Big | null = firstPiece.getValueAddedTaxPercentage();
                if (valueAddedTaxPercentage != null) {
                    for (let i = 1; i < selectedFurniture.length; i++) {
                        if (!HomeFurnitureController.bigEquals(valueAddedTaxPercentage, selectedFurniture[i].getValueAddedTaxPercentage())) {
                            valueAddedTaxPercentage = null;
                            break;
                        }
                    }
                }
                this.setValueAddedTaxPercentage(valueAddedTaxPercentage);
            } else {
                this.setPrice(null, false);
                this.setValueAddedTaxPercentage(null);
                this.valueAddedTaxPercentageEditable = false;
            }

            this.setX(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getX()));
            this.setY(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getY()));
            this.setElevation(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getElevation()));

            let basePlanItemEnabled: boolean = !firstPiece.isDoorOrWindow();
            for (let i = 1; !basePlanItemEnabled && i < selectedFurniture.length; i++) {
                if (!selectedFurniture[i].isDoorOrWindow()) {
                    basePlanItemEnabled = true;
                }
            }
            this.basePlanItemEnabled = basePlanItemEnabled;

            this.setBasePlanItem(HomeFurnitureController.commonValue(selectedFurniture, (piece) => !piece.isMovable()));

            this.setAngle(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getAngle()));

            let rollAndPitchEditable = true;
            for (let i = 0; rollAndPitchEditable && i < selectedFurniture.length; i++) {
                const piece = selectedFurniture[i];
                rollAndPitchEditable = piece.isHorizontallyRotatable() && piece.getStaircaseCutOutShape() == null;
            }
            this.rollAndPitchEditable = rollAndPitchEditable;

            if (this.rollAndPitchEditable) {
                const roll = HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getRoll());
                this.setRoll(roll);
                const pitch = HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getPitch());
                this.setPitch(pitch);

                if (roll == null && pitch == null
                    || (roll != null && roll !== 0 && pitch != null && pitch !== 0)
                    || (roll != null && roll === 0 && pitch != null && pitch === 0)) {
                    this.setHorizontalAxis(null);
                } else if (roll == null && pitch != null && pitch === 0
                           || roll != null && roll !== 0) {
                    this.setHorizontalAxis(HomeFurnitureController.FurnitureHorizontalAxis.ROLL);
                } else {
                    this.setHorizontalAxis(HomeFurnitureController.FurnitureHorizontalAxis.PITCH);
                }
            } else {
                this.setRoll(null);
                this.setPitch(null);
                this.setHorizontalAxis(null);
            }

            this.setWidthWithUpdateDepth(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getWidth()), true, false, false);
            this.setDepthWithUpdateWidth(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getDepth()), true, false, false);
            this.setHeightWithUpdateWidthAndDepth(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.getHeight()), true, false);

            const selectedFurnitureWithoutGroups = HomeFurnitureController.getFurnitureWithoutGroups(selectedFurniture);
            const firstPieceExceptGroup = selectedFurnitureWithoutGroups[0];
            let color: number | null = firstPieceExceptGroup.getColor();
            if (color != null) {
                for (let i = 1; i < selectedFurnitureWithoutGroups.length; i++) {
                    if (color !== selectedFurnitureWithoutGroups[i].getColor()) {
                        color = null;
                        break;
                    }
                }
            }
            this.setColor(color);

            let texture: HomeTexture | null = firstPieceExceptGroup.getTexture();
            if (texture != null) {
                for (let i = 1; i < selectedFurnitureWithoutGroups.length; i++) {
                    if (!texture.equals(selectedFurnitureWithoutGroups[i].getTexture())) {
                        texture = null;
                        break;
                    }
                }
            }
            // Texture management available since version 2.3 only
            textureController.setTexture(texture);

            let modelMaterials: HomeMaterial[] | null = firstPieceExceptGroup.getModelMaterials();
            let model: Content | null = firstPieceExceptGroup.getModel();
            let creator: string | null = firstPieceExceptGroup.getCreator();
            if (model != null) {
                for (let i = 1; i < selectedFurnitureWithoutGroups.length; i++) {
                    const piece = selectedFurnitureWithoutGroups[i];
                    if (!Arrays.equals(modelMaterials, piece.getModelMaterials())
                        || model !== piece.getModel()) {
                        modelMaterials = null;
                        model = null;
                        creator = null;
                        break;
                    }
                }
            }
            // Materials management available since version 4.0 only
            modelMaterialsController.setMaterials(modelMaterials);
            modelMaterialsController.setModel(model);
            modelMaterialsController.setModelCreator(creator);
            // Set a default size from the first piece before checking whether the selected pieces have the same size
            modelMaterialsController.setModelSize(firstPieceExceptGroup.getWidth(), firstPieceExceptGroup.getDepth(), firstPieceExceptGroup.getHeight());
            modelMaterialsController.setModelRotation(firstPieceExceptGroup.getModelRotation());
            modelMaterialsController.setModelTransformations(firstPieceExceptGroup.getModelTransformations());
            modelMaterialsController.setModelFlags(firstPieceExceptGroup.getModelFlags());

            let defaultColorsAndTextures = true;
            for (const piece of selectedFurnitureWithoutGroups) {
                if (piece.getColor() != null
                    || piece.getTexture() != null
                    || piece.getModelMaterials() != null) {
                    defaultColorsAndTextures = false;
                    break;
                }
            }

            if (color != null) {
                this.setPaint(HomeFurnitureController.FurniturePaint.COLORED);
            } else if (texture != null) {
                this.setPaint(HomeFurnitureController.FurniturePaint.TEXTURED);
            } else if (modelMaterials != null) {
                this.setPaint(HomeFurnitureController.FurniturePaint.MODEL_MATERIALS);
            } else if (defaultColorsAndTextures) {
                this.setPaint(HomeFurnitureController.FurniturePaint.DEFAULT);
            } else {
                this.setPaint(null);
            }

            // Allow transformation change only on one piece at a time
            let modelTransformations: Transformation[] | null = firstPiece.getModelTransformations();
            if (selectedFurniture.length !== 1
                || firstPiece instanceof HomeFurnitureGroup) {
                modelTransformations = null;
            } else {
                if (modelTransformations == null) {
                    modelTransformations = [];
                }
                if (firstPiece instanceof HomeDoorOrWindow) {
                    this.doorOrWindow = true;
                    this.wallThickness = firstPiece.getWallThickness();
                    this.wallDistance = firstPiece.getWallDistance();
                    this.wallWidth = firstPiece.getWallWidth();
                    this.wallLeft = firstPiece.getWallLeft();
                    this.wallHeight = firstPiece.getWallHeight();
                    this.wallTop = firstPiece.getWallTop();
                    this.sashes = firstPiece.getSashes();
                }
            }
            this.setModelTransformations(modelTransformations);

            this.modelPresetTransformationsNames = [];
            this.modelPresetTransformations = [];
            const catalogId = firstPiece.getCatalogId();
            if (selectedFurniture.length === 1
                && !(firstPiece instanceof HomeFurnitureGroup)
                && catalogId != null) {
                const catalogPiece = this.preferences.getFurnitureCatalog().getPieceOfFurnitureWithId(catalogId);
                if (catalogPiece != null) {
                    let i = 1;
                    // Parse preset transformations from additional properties modelPresetTransformationsName_x and modelPresetTransformations_x stored in catalog only
                    for (let presetTransformationsName = catalogPiece.getProperty("modelPresetTransformationsName_" + i);
                         presetTransformationsName != null;
                         presetTransformationsName = catalogPiece.getProperty("modelPresetTransformationsName_" + ++i)) {
                        const presetTransformations = catalogPiece.getProperty("modelPresetTransformations_" + i);
                        if (presetTransformations != null) {
                            // String.trim and the regex \s of Java (defect 430)
                            const strings = JavaString.trim(presetTransformations).split(HomeFurnitureController.JAVA_WHITESPACE);
                            if (strings.length % 13 === 0) {
                                const transformations: Transformation[] = new Array<Transformation>(strings.length / 13);
                                try {
                                    for (let j = 0; j < strings.length; j += 12) {
                                        const transformationName = strings[j++];
                                        const matrix = [
                                            [Float.parseFloat(strings[j + 0]), Float.parseFloat(strings[j + 1]), Float.parseFloat(strings[j + 2]), Float.parseFloat(strings[j + 3])],
                                            [Float.parseFloat(strings[j + 4]), Float.parseFloat(strings[j + 5]), Float.parseFloat(strings[j + 6]), Float.parseFloat(strings[j + 7])],
                                            [Float.parseFloat(strings[j + 8]), Float.parseFloat(strings[j + 9]), Float.parseFloat(strings[j + 10]), Float.parseFloat(strings[j + 11])]];
                                        transformations[Math.floor(j / 13)] = new Transformation(transformationName, matrix);
                                    }
                                    this.modelPresetTransformationsNames.push(presetTransformationsName);
                                    this.modelPresetTransformations.push(transformations);
                                } catch (ex) {
                                    // Java catches a NumberFormatException only, and prints it with System.out (its toString: the class and the message)
                                    if (!(ex instanceof NumberFormatException)) {
                                        throw ex;
                                    }
                                    console.info("Invalid value in preset transformations matrices for " + catalogId + "\n" + "java.lang.NumberFormatException: " + ex.message);
                                }
                            }
                        }
                    }
                }
            }

            const firstPieceShininess = firstPieceExceptGroup.getShininess();
            let shininess: HomeFurnitureController.FurnitureShininess | null = firstPieceShininess == null
                ? HomeFurnitureController.FurnitureShininess.DEFAULT
                : (firstPieceShininess === 0
                    ? HomeFurnitureController.FurnitureShininess.MATT
                    : HomeFurnitureController.FurnitureShininess.SHINY);
            for (let i = 1; i < selectedFurnitureWithoutGroups.length; i++) {
                // Java compares the two Float boxes with != first, and then with equals: two boxes of the same value are different objects, which
                // a JavaScript number cannot be; the values decide (V3-T6-2)
                if (!Object.is(firstPieceShininess, selectedFurnitureWithoutGroups[i].getShininess())) {
                    shininess = null;
                    break;
                }
            }
            this.setShininess(shininess);

            let visibleEditable = true;
            const homeFurniture = this.home.getFurniture();
            for (const piece of selectedFurniture) {
                if (homeFurniture.indexOf(piece) < 0) {
                    visibleEditable = false;
                    break;
                }
            }
            this.visibleEditable = visibleEditable;

            if (visibleEditable) {
                this.setVisible(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.isVisible()));
            } else {
                this.setVisible(null);
            }

            this.setModelMirrored(HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.isModelMirrored()));

            let lightPowerEditable: boolean = firstPiece instanceof HomeLight;
            for (let i = 1; lightPowerEditable && i < selectedFurniture.length; i++) {
                lightPowerEditable = selectedFurniture[i] instanceof HomeLight;
            }
            this.lightPowerEditable = lightPowerEditable;

            if (lightPowerEditable) {
                this.setLightPower(HomeFurnitureController.commonValue(selectedFurniture, (piece) => (piece as HomeLight).getPower()));
            } else {
                this.setLightPower(null);
            }

            // Enable size components only if all pieces are resizable
            const resizable = HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.isResizable());
            this.setResizable(resizable != null && resizable);

            let deformable = true;
            for (let i = 0; deformable && i < selectedFurniture.length; i++) {
                const piece = selectedFurniture[i];
                if (piece instanceof HomeFurnitureGroup) {
                    for (const childPiece of piece.getAllFurniture()) {
                        if (!childPiece.isDeformable()
                            || childPiece.isHorizontallyRotated()
                            || childPiece.getModelTransformations() != null) {
                            // Make selection not deformable if it contains a group with pieces
                            // which are be deformable or rotated around an horizontal axis
                            deformable = false;
                            break;
                        }
                    }
                } else {
                    deformable = piece.isDeformable()
                        && piece.getModelTransformations() == null;
                }
            }
            this.setDeformable(deformable);
            if (!this.isDeformable()) {
                this.setProportional(true);
            }

            this.widthDepthDeformable = true;
            for (let i = 0; this.widthDepthDeformable && i < selectedFurniture.length; i++) {
                this.widthDepthDeformable = selectedFurniture[i].isWidthDepthDeformable();
            }

            const texturable = HomeFurnitureController.commonValue(selectedFurniture, (piece) => piece.isTexturable());
            this.setTexturable(texturable == null || texturable);
        }
    }

    /** Returns <code>content.equals(other)</code> for a content that is not null: its own <code>equals</code> (a URLContent's compares the URLs). */
    private static contentEquals(content: Content, other: Content | null): boolean {
        const javaObject = content as { equals?(other: Content | null): boolean };
        return javaObject.equals ? javaObject.equals(other) : content === other;
    }

    /**
     * Returns <code>value.equals(other)</code> of two BigDecimals, the first one not null: a Big keeps no scale, so only the numbers are compared
     * (a BigDecimal of another scale is not equal in Java: V3-T6-3).
     */
    private static bigEquals(value: Big, other: Big | null): boolean {
        return other != null && value.eq(other);
    }

    /** Returns all the pieces of the given <code>furniture</code> list except groups. */
    private static getFurnitureWithoutGroups(furniture: HomePieceOfFurniture[]): HomePieceOfFurniture[] {
        const pieces: HomePieceOfFurniture[] = [];
        for (const piece of furniture) {
            if (piece instanceof HomeFurnitureGroup) {
                pieces.push(...HomeFurnitureController.getFurnitureWithoutGroups(piece.getFurniture()));
            } else {
                pieces.push(piece);
            }
        }
        return pieces;
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     */
    public isPropertyEditable(property: HomeFurnitureController.Property): boolean {
        if (property == null) {
            // the switch on an enum reads its ordinal (defect 433)
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.ordinal()" because "property" is null');
        }
        switch (property) {
            case "ADDITIONAL_PROPERTIES":
                return this.getAdditionalProperties() != null;
            case "PRICE":
                return this.isPriceEditable();
            case "VALUE_ADDED_TAX_PERCENTAGE":
                return this.isValueAddedTaxPercentageEditable();
            case "ROLL":
            case "PITCH":
                return this.isRollAndPitchEditable();
            case "MODEL_TRANSFORMATIONS":
                return this.getModelTransformations() != null;
            case "LIGHT_POWER":
                return this.isLightPowerEditable();
            case "VISIBLE":
                return this.visibleEditable;
            default:
                return true;
        }
    }

    /** Sets the edited icon. */
    private setIcon(icon: Content | null): void {
        if (icon !== this.icon) {
            const oldIcon = this.icon;
            this.icon = icon;
            this.propertyChangeSupport.firePropertyChange("ICON", oldIcon, icon);
        }
    }

    /** Returns the edited icon. */
    public getIcon(): Content | null {
        return this.icon;
    }

    /** Sets the edited name. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
        }
    }

    /** Returns the edited name. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets whether furniture name is visible or not. */
    public setNameVisible(nameVisible: boolean | null): void {
        if (nameVisible !== this.nameVisible) {
            const oldNameVisible = this.nameVisible;
            this.nameVisible = nameVisible;
            this.propertyChangeSupport.firePropertyChange("NAME_VISIBLE", oldNameVisible, nameVisible);
        }
    }

    /** Returns whether furniture name should be drawn or not. */
    public getNameVisible(): boolean | null {
        return this.nameVisible;
    }

    /**
     * Sets the edited description.
     * @since 4.0
     */
    public setDescription(description: string | null): void {
        if (description !== this.description) {
            const oldDescription = this.description;
            this.description = description;
            this.propertyChangeSupport.firePropertyChange("DESCRIPTION", oldDescription, description);
        }
    }

    /**
     * Returns the edited description.
     * @since 4.0
     */
    public getDescription(): string | null {
        return this.description;
    }

    /**
     * Sets additional edited properties.
     * @since 7.2
     */
    public setAdditionalProperties(additionalProperties: Map<ObjectProperty, string | Content | null> | null): void {
        if (additionalProperties !== this.additionalProperties
            && (additionalProperties == null || !HomeFurnitureController.additionalPropertiesEqual(additionalProperties, this.additionalProperties))) {
            const oldAdditionalProperties = this.additionalProperties;
            this.additionalProperties = additionalProperties != null ? HomeFurnitureController.copyOf(additionalProperties) : null;
            this.propertyChangeSupport.firePropertyChange("ADDITIONAL_PROPERTIES", oldAdditionalProperties, additionalProperties);
        }
    }

    /**
     * Returns additional edited properties.
     * @since 7.2
     */
    public getAdditionalProperties(): Map<ObjectProperty, string | Content | null> | null {
        return this.additionalProperties;
    }

    /**
     * <code>LinkedHashMap.put</code> with an ObjectProperty key, which is equal to another by its name: a key equal to one already in the map replaces its
     * value and keeps its place.
     */
    private static putAdditionalProperty(map: Map<ObjectProperty, string | Content | null>, key: ObjectProperty, value: string | Content | null): void {
        let existingKey: ObjectProperty | null = null;
        map.forEach((_value, other) => {
            if (existingKey == null && other.equals(key)) {
                existingKey = other;
            }
        });
        map.set(existingKey != null ? existingKey : key, value);
    }

    /** Returns a copy of <code>map</code>, as <code>new LinkedHashMap(map)</code> is. */
    private static copyOf(map: Map<ObjectProperty, string | Content | null>): Map<ObjectProperty, string | Content | null> {
        // new LinkedHashMap(map) puts the entries one by one: a key equal to one already put (the same name) replaces its value and keeps its place
        const copy = new Map<ObjectProperty, string | Content | null>();
        map.forEach((value, key) => {
            HomeFurnitureController.putAdditionalProperty(copy, key, value);
        });
        return copy;
    }

    /**
     * Returns <code>map1.equals(map2)</code> of Java's AbstractMap: the same entries, whatever their order; the keys are compared with ObjectProperty.equals, the values
     * with String.equals or Content.equals; a null <code>map2</code> is not equal to a map.
     */
    private static additionalPropertiesEqual(map1: Map<ObjectProperty, string | Content | null>, map2: Map<ObjectProperty, string | Content | null> | null): boolean {
        if (map2 == null || map1.size !== map2.size) {
            return false;
        }
        let equal = true;
        map1.forEach((value, key) => {
            let found = false;
            map2.forEach((otherValue, otherKey) => {
                if (!found && key.equals(otherKey)) {
                    found = true;
                    if (value == null ? otherValue != null : !(value === otherValue || (typeof value === "object" && HomeFurnitureController.contentEquals(value, otherValue as Content | null)))) {
                        equal = false;
                    }
                }
            });
            if (!found) {
                equal = false;
            }
        });
        return equal;
    }

    /**
     * Sets the edited price.
     * @since 4.0
     * @java setPrice(java.math.BigDecimal)
     */
    public setPrice(price: Big | null, updateCurrencyAndValueAddedTaxPercentage: boolean = true): void {
        if (price !== this.price
            && (price == null || !HomeFurnitureController.bigEquals(price, this.price))) {
            const oldPrice = this.price;
            this.price = price;
            this.propertyChangeSupport.firePropertyChange("PRICE", oldPrice, price);
            if (updateCurrencyAndValueAddedTaxPercentage) {
                if (price != null
                    && this.isValueAddedTaxPercentageEditable()
                    && this.getValueAddedTaxPercentage() == null
                    && Home.getFurnitureSubList(this.home.getSelectedItems()).length === 1) {
                    this.setValueAddedTaxPercentage(this.preferences.getDefaultValueAddedTaxPercentage());
                }
            }
        }
    }

    /**
     * Returns the edited price.
     * @since 4.0
     */
    public getPrice(): Big | null {
        return this.price;
    }

    /**
     * Returns whether the price can be edited or not.
     * @since 6.0
     */
    public isPriceEditable(): boolean {
        return this.priceEditable;
    }

    /**
     * Sets the edited Value Added Tax percentage.
     * @since 6.0
     */
    public setValueAddedTaxPercentage(valueAddedTaxPercentage: Big | null): void {
        if (valueAddedTaxPercentage !== this.valueAddedTaxPercentage
            && (valueAddedTaxPercentage == null || !HomeFurnitureController.bigEquals(valueAddedTaxPercentage, this.valueAddedTaxPercentage))) {
            const oldValueAddedTaxPercentage = this.valueAddedTaxPercentage;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.propertyChangeSupport.firePropertyChange("VALUE_ADDED_TAX_PERCENTAGE", oldValueAddedTaxPercentage, valueAddedTaxPercentage);
        }
    }

    /**
     * Returns edited Value Added Tax percentage.
     * @since 6.0
     */
    public getValueAddedTaxPercentage(): Big | null {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Returns whether the Value Added Tax percentage can be edited or not.
     * @since 6.0
     */
    public isValueAddedTaxPercentageEditable(): boolean {
        return this.valueAddedTaxPercentageEditable;
    }

    /** Sets the edited abscissa, a Java <code>Float</code> (defect 425). */
    public setX(x: number | null): void {
        if (x != null) {
            x = Math.fround(x);
        }
        if (!Object.is(x, this.x)) {
            const oldX = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the edited abscissa. */
    public getX(): number | null {
        return this.x;
    }

    /** Sets the edited ordinate. */
    public setY(y: number | null): void {
        if (y != null) {
            y = Math.fround(y);
        }
        if (!Object.is(y, this.y)) {
            const oldY = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the edited ordinate. */
    public getY(): number | null {
        return this.y;
    }

    /** Sets the edited elevation. */
    public setElevation(elevation: number | null): void {
        if (elevation != null) {
            elevation = Math.fround(elevation);
        }
        if (!Object.is(elevation, this.elevation)) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns the edited elevation. */
    public getElevation(): number | null {
        return this.elevation;
    }

    /**
     * Sets the edited angle in degrees.
     * @java setAngleInDegrees(java.lang.Integer)
     */
    public setAngleInDegrees(angleInDegrees: number | null, updateAngle: boolean = true): void {
        if (angleInDegrees !== this.angleInDegrees) {
            const oldAngleInDegrees = this.angleInDegrees;
            this.angleInDegrees = angleInDegrees;
            this.propertyChangeSupport.firePropertyChange("ANGLE_IN_DEGREES", oldAngleInDegrees, angleInDegrees);
            if (updateAngle) {
                if (angleInDegrees == null) {
                    this.setAngle(null, false);
                } else {
                    // new Float(Math.toRadians(...)), the bridge of Java's constant (item 6: no witness, V3-T6-1)
                    this.setAngle(Math.toRadians(angleInDegrees), false);
                }
            }
        }
    }

    /** Returns the edited angle in degrees. */
    public getAngleInDegrees(): number | null {
        return this.angleInDegrees;
    }

    /**
     * Sets the edited angle in radians.
     * @since 3.6
     * @java setAngle(java.lang.Float)
     * @java setAngle(java.lang.Float,boolean)
     */
    public setAngle(angle: number | null, updateAngleInDegrees: boolean = true): void {
        if (angle != null) {
            angle = Math.fround(angle);
        }
        if (!Object.is(angle, this.angle)) {
            const oldAngle = this.angle;
            this.angle = angle;
            this.propertyChangeSupport.firePropertyChange("ANGLE", oldAngle, angle);
            if (updateAngleInDegrees) {
                if (angle == null) {
                    this.setAngleInDegrees(null, false);
                } else {
                    this.setAngleInDegrees(HomeFurnitureController.degreesOf(angle), false);
                }
            }
        }
    }

    /**
     * Returns Java's <code>(int)(Math.round(Math.toDegrees(angle)) + 360) % 360</code> (HFC:1128): <code>Math.round(double)</code> is a long, NaN
     * rounds to 0 and a value out of the long range saturates, and the int cast keeps the low 32 bits of the sum (defect 427).
     */
    private static degreesOf(angle: number): number {
        const rounded = Math.round(Math.toDegrees(angle));
        let low: number;
        if (rounded !== rounded) {
            low = 360;
        } else if (rounded >= 9223372036854775808) {
            low = 359; // Long.MAX_VALUE + 360 wraps to Long.MIN_VALUE + 359
        } else if (rounded <= -9223372036854775808) {
            low = 360; // Long.MIN_VALUE + 360
        } else {
            low = ((rounded % 4294967296) + 360) | 0;
        }
        return low % 360;
    }

    /**
     * Returns the edited angle in radians.
     * @since 3.6
     */
    public getAngle(): number | null {
        return this.angle;
    }

    /**
     * Returns whether roll and pitch angles can be edited.
     * @since 5.5
     */
    public isRollAndPitchEditable(): boolean {
        return this.rollAndPitchEditable;
    }

    /**
     * Sets the edited roll angle in radians.
     * @since 5.5
     */
    public setRoll(roll: number | null): void {
        if (roll != null) {
            roll = Math.fround(roll);
        }
        if (!Object.is(roll, this.roll)) {
            const oldRoll = this.roll;
            this.roll = roll;
            this.propertyChangeSupport.firePropertyChange("ROLL", oldRoll, roll);
        }
    }

    /**
     * Returns the edited roll angle in radians.
     * @since 5.5
     */
    public getRoll(): number | null {
        return this.roll;
    }

    /**
     * Sets the edited pitch in radians.
     * @since 5.5
     */
    public setPitch(pitch: number | null): void {
        if (pitch != null) {
            pitch = Math.fround(pitch);
        }
        if (!Object.is(pitch, this.pitch)) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange("PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the edited pitch in radians.
     * @since 5.5
     */
    public getPitch(): number | null {
        return this.pitch;
    }

    /**
     * Sets the edited horizontal axis.
     * @since 5.5
     */
    public setHorizontalAxis(horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis | null): void {
        if (horizontalAxis !== this.horizontalAxis) {
            const oldAxis = this.horizontalAxis;
            this.horizontalAxis = horizontalAxis;
            this.propertyChangeSupport.firePropertyChange("HORIZONTAL_AXIS", oldAxis, horizontalAxis);
        }
    }

    /**
     * Returns the edited horizontal axis.
     * @since 5.5
     */
    public getHorizontalAxis(): HomeFurnitureController.FurnitureHorizontalAxis | null {
        return this.horizontalAxis;
    }

    /**
     * Returns <code>true</code> if base plan item is an enabled property.
     * @since 4.0
     */
    public isBasePlanItemEnabled(): boolean {
        return this.basePlanItemEnabled;
    }

    /**
     * Returns <code>true</code> if base plan item is an enabled property.
     * @deprecated the method is wrongly named and should be replaced by <code>isBasePlanItemEnabled</code>.
     */
    public isBasePlanItemEditable(): boolean {
        return this.basePlanItemEnabled;
    }

    /** Sets whether furniture is a base plan item or not. */
    public setBasePlanItem(basePlanItem: boolean | null): void {
        if (basePlanItem !== this.basePlanItem) {
            const oldMovable = this.basePlanItem;
            this.basePlanItem = basePlanItem;
            this.propertyChangeSupport.firePropertyChange("BASE_PLAN_ITEM", oldMovable, basePlanItem);
        }
    }

    /** Returns whether furniture is a base plan item or not. */
    public getBasePlanItem(): boolean | null {
        return this.basePlanItem;
    }

    /** Sets the edited width. */
    public setWidth(width: number | null): void {
        this.setWidthWithUpdateDepth(width, false, this.isProportional() || !this.widthDepthDeformable, this.isProportional());
    }

    /** The private shape of <code>setWidth</code>, a Java <code>Float</code> (defects 425, 426); the sizes it gives the others are floats too. */
    private setWidthWithUpdateDepth(width: number | null, keepProportionalWidthUnchanged: boolean, updateDepth: boolean, updateHeight: boolean): void {
        if (width != null) {
            width = Math.fround(width);
        }
        const adjustedWidth: number | null = width != null
            ? Math.max(width, Math.fround(0.001))
            : null;
        if (adjustedWidth === width
            || adjustedWidth != null && Object.is(adjustedWidth, width)
            || !keepProportionalWidthUnchanged) {
            this.proportionalWidth = width;
        }
        if (adjustedWidth == null && this.width != null
            || adjustedWidth != null && !Object.is(adjustedWidth, this.width)) {
            const oldWidth = this.width;
            this.width = adjustedWidth;
            this.propertyChangeSupport.firePropertyChange("WIDTH", oldWidth, adjustedWidth);
            if (oldWidth != null && adjustedWidth != null) {
                const ratio = Math.fround(adjustedWidth / oldWidth);
                if (updateDepth && this.proportionalDepth != null) {
                    this.setDepthWithUpdateWidth(Math.fround(this.proportionalDepth * ratio), true, false, false);
                }
                if (updateHeight && this.proportionalHeight != null) {
                    this.setHeightWithUpdateWidthAndDepth(Math.fround(this.proportionalHeight * ratio), true, false);
                }
            } else {
                // If dimensions are proportional, nullify existing depth and height to ensure the width criterion will be respected
                if (updateDepth) {
                    this.setDepthWithUpdateWidth(null, false, false, false);
                }
                if (updateHeight) {
                    this.setHeightWithUpdateWidthAndDepth(null, false, false);
                }
            }
        }
    }

    /** Returns the edited width. */
    public getWidth(): number | null {
        return this.width;
    }

    /** Sets the edited depth. */
    public setDepth(depth: number | null): void {
        this.setDepthWithUpdateWidth(depth, false, this.isProportional() || !this.widthDepthDeformable, this.isProportional());
    }

    /** The private shape of <code>setDepth</code> (see <code>setWidthWithUpdateDepth</code>). */
    private setDepthWithUpdateWidth(depth: number | null, keepProportionalDepthUnchanged: boolean, updateWidth: boolean, updateHeight: boolean): void {
        if (depth != null) {
            depth = Math.fround(depth);
        }
        const adjustedDepth: number | null = depth != null
            ? Math.max(depth, Math.fround(0.001))
            : null;
        if (adjustedDepth === depth
            || adjustedDepth != null && Object.is(adjustedDepth, depth)
            || !keepProportionalDepthUnchanged) {
            this.proportionalDepth = depth;
        }
        if (adjustedDepth == null && this.depth != null
            || adjustedDepth != null && !Object.is(adjustedDepth, this.depth)) {
            const oldDepth = this.depth;
            this.depth = adjustedDepth;
            this.propertyChangeSupport.firePropertyChange("DEPTH", oldDepth, adjustedDepth);
            if (oldDepth != null && adjustedDepth != null) {
                const ratio = Math.fround(adjustedDepth / oldDepth);
                if (updateWidth && this.proportionalWidth != null) {
                    this.setWidthWithUpdateDepth(Math.fround(this.proportionalWidth * ratio), true, false, false);
                }
                if (updateHeight && this.proportionalHeight != null) {
                    this.setHeightWithUpdateWidthAndDepth(Math.fround(this.proportionalHeight * ratio), true, false);
                }
            } else {
                // If dimensions are proportional, nullify existing width and height to ensure the depth criterion will be respected
                if (updateWidth) {
                    this.setWidthWithUpdateDepth(null, false, false, false);
                }
                if (updateHeight) {
                    this.setHeightWithUpdateWidthAndDepth(null, false, false);
                }
            }
        }
    }

    /** Returns the edited depth. */
    public getDepth(): number | null {
        return this.depth;
    }

    /** Sets the edited height. */
    public setHeight(height: number | null): void {
        this.setHeightWithUpdateWidthAndDepth(height, false, this.isProportional());
    }

    /** The private shape of <code>setHeight</code> (see <code>setWidthWithUpdateDepth</code>). */
    private setHeightWithUpdateWidthAndDepth(height: number | null, keepProportionalHeightUnchanged: boolean, updateWidthAndDepth: boolean): void {
        if (height != null) {
            height = Math.fround(height);
        }
        const adjustedHeight: number | null = height != null
            ? Math.max(height, Math.fround(0.001))
            : null;
        if (adjustedHeight === height
            || adjustedHeight != null && Object.is(adjustedHeight, height)
            || !keepProportionalHeightUnchanged) {
            this.proportionalHeight = height;
        }
        if (adjustedHeight == null && this.height != null
            || adjustedHeight != null && !Object.is(adjustedHeight, this.height)) {
            const oldHeight = this.height;
            this.height = adjustedHeight;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, adjustedHeight);
            if (updateWidthAndDepth) {
                if (oldHeight != null && adjustedHeight != null) {
                    const ratio = Math.fround(adjustedHeight / oldHeight);
                    if (this.proportionalWidth != null) {
                        this.setWidthWithUpdateDepth(Math.fround(this.proportionalWidth * ratio), true, false, false);
                    }
                    if (this.proportionalDepth != null) {
                        this.setDepthWithUpdateWidth(Math.fround(this.proportionalDepth * ratio), true, false, false);
                    }
                } else {
                    // If dimensions are proportional, nullify existing width and depth to ensure the height criterion will be respected
                    this.setWidthWithUpdateDepth(null, false, false, false);
                    this.setDepthWithUpdateWidth(null, false, false, false);
                }
            }
        }
    }

    /** Returns the edited height. */
    public getHeight(): number | null {
        return this.height;
    }

    /** Sets whether furniture proportions should be kept. */
    public setProportional(proportional: boolean): void {
        if (proportional !== this.proportional) {
            const oldProportional = this.proportional;
            this.proportional = proportional;
            this.propertyChangeSupport.firePropertyChange("PROPORTIONAL", oldProportional, proportional);
        }
    }

    /** Returns whether furniture proportions should be kept or not. */
    public isProportional(): boolean {
        return this.proportional;
    }

    /** Sets the edited color. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the edited color. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets whether the piece is colored, textured, uses customized materials or unknown painted. */
    public setPaint(paint: HomeFurnitureController.FurniturePaint | null): void {
        if (paint !== this.paint) {
            const oldPaint = this.paint;
            this.paint = paint;
            this.propertyChangeSupport.firePropertyChange("PAINT", oldPaint, paint);
        }
    }

    /** Returns whether the piece is colored, textured, uses customized materials or unknown painted. */
    public getPaint(): HomeFurnitureController.FurniturePaint | null {
        return this.paint;
    }

    /**
     * Sets model transformations.
     * @since 6.0
     * @java setModelTransformations(com.eteks.sweethome3d.model.Transformation[])
     */
    public setModelTransformations(modelTransformations: Transformation[] | null): void;
    /**
     * Sets model transformations and updated dimensions of the edited piece.
     * @since 6.0
     * @java setModelTransformations(com.eteks.sweethome3d.model.Transformation[],float,float,float,float,float,float)
     */
    public setModelTransformations(transformations: Transformation[] | null, x: number, y: number, elevation: number, width: number, depth: number, height: number): void;
    public setModelTransformations(transformations: Transformation[] | null, x?: number, y?: number, elevation?: number, width?: number, depth?: number, height?: number): void {
        if (arguments.length === 1) {
            if (!Arrays.equals(transformations, this.modelTransformations)) {
                const oldModelTransformations = this.modelTransformations;
                this.modelTransformations = transformations;
                this.propertyChangeSupport.firePropertyChange("MODEL_TRANSFORMATIONS", oldModelTransformations, transformations);
                this.setDeformable(transformations == null || transformations.length === 0);
                this.setProportional(transformations != null && transformations.length > 0);
            }
        } else {
            this.setModelTransformationsWithLocationAndSize(transformations, x as number, y as number, elevation as number, width as number, depth as number, height as number);
        }
    }

    /** The shape of <code>setModelTransformations</code> with the location and the size, which moves the wall cut-out of a door in Java's floats (defects 425, 428). */
    private setModelTransformationsWithLocationAndSize(transformations: Transformation[] | null, x: number, y: number, elevation: number, width: number, depth: number, height: number): void {
        x = Math.fround(x);
        y = Math.fround(y);
        elevation = Math.fround(elevation);
        width = Math.fround(width);
        depth = Math.fround(depth);
        height = Math.fround(height);
        const f = Math.fround;
        if (this.doorOrWindow) {
            const currentX = Float.unbox(this.getX(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getX()"');
            const currentY = Float.unbox(this.getY(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getY()"');
            const currentElevation = Float.unbox(this.getElevation(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getElevation()"');
            const currentWidth = Float.unbox(this.getWidth(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getWidth()"');
            const currentDepth = Float.unbox(this.getDepth(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getDepth()"');
            const currentHeight = Float.unbox(this.getHeight(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getHeight()"');
            const angle = -Float.unbox(this.getAngle(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getAngle()"');

            const currentXAlongWidth = f(currentX * Math.cos(angle) - currentY * Math.sin(angle));
            const updatedXAlongWidth = f(x * Math.cos(angle) - y * Math.sin(angle));
            const currentWallLeft = f(this.wallLeft * currentWidth);
            // wallWidth and xWallLeft don't change
            const wallWidth = f(this.wallWidth * currentWidth);
            const modelMirrored = this.getModelMirrored();
            if (modelMirrored == null) {
                throw new TypeError('Cannot invoke "java.lang.Boolean.booleanValue()" because the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getModelMirrored()" is null');
            }
            let newWallLeft: number;
            if (modelMirrored) {
                const xWallLeft = f(f(currentWallLeft - currentXAlongWidth) - f(currentWidth / 2));
                newWallLeft = f(f(xWallLeft + updatedXAlongWidth) + f(width / 2));
            } else {
                const xWallLeft = f(f(currentWallLeft + currentXAlongWidth) - f(currentWidth / 2));
                newWallLeft = f(f(xWallLeft - updatedXAlongWidth) + f(width / 2));
            }

            const currentYAlongDepth = f(currentX * Math.sin(angle) + currentY * Math.cos(angle));
            const updatedYAlongDepth = f(x * Math.sin(angle) + y * Math.cos(angle));
            const currentWallDistance = f(this.wallDistance * currentDepth);
            // wallThickness and yWallBack don't change
            const wallThickness = f(this.wallThickness * currentDepth);
            const yWallBack = f(f(currentYAlongDepth - f(currentDepth / 2)) + currentWallDistance);
            const newWallDistance = f(f(yWallBack - updatedYAlongDepth) + f(depth / 2));

            const currentWallTop = f(this.wallTop * currentHeight);
            // elevation don't change
            const wallHeight = f(this.wallHeight * currentHeight);
            const newWallTop = f(f(f(currentWallTop + elevation) + height) - f(currentElevation + currentHeight));

            const sashes = this.sashes;
            for (let i = 0; i < sashes.length; i++) {
                const sash = sashes[i];
                let xAxis = f(sash.getXAxis() * currentWidth);
                xAxis = f(xAxis + f(newWallLeft - currentWallLeft));
                let yAxis = f(sash.getYAxis() * currentDepth);
                yAxis = f(yAxis + f(newWallDistance - currentWallDistance));
                sashes[i] = new Sash(f(xAxis / width), f(yAxis / depth), f(f(sash.getWidth() * currentWidth) / width), sash.getStartAngle(), sash.getEndAngle());
            }
            this.wallThickness = f(wallThickness / depth);
            this.wallDistance = f(newWallDistance / depth);
            this.wallWidth = f(wallWidth / width);
            this.wallLeft = f(newWallLeft / width);
            this.wallHeight = f(wallHeight / height);
            this.wallTop = f(newWallTop / height);
            this.sashes = sashes;
        }
        this.setModelTransformations(transformations);
        this.setX(x);
        this.setY(y);
        this.setWidthWithUpdateDepth(width, false, false, false);
        this.setDepthWithUpdateWidth(depth, false, false, false);
        this.setHeightWithUpdateWidthAndDepth(height, false, false);
    }

    /**
     * Returns model transformations.
     * @since 6.0
     */
    public getModelTransformations(): Transformation[] | null {
        return this.modelTransformations;
    }

    /**
     * Returns the names of the available preset model transformations.
     * @since 7.2
     */
    public getModelPresetTransformationsNames(): string[] {
        return this.modelPresetTransformationsNames.slice(0);
    }

    /**
     * Returns the preset model transformations at the given <code>index</code>.
     * @since 7.2
     */
    public getModelPresetTransformations(index: number): Transformation[] {
        // Collections.emptyList().get(index) of an empty selection says "Index: <index>", an ArrayList's get its length (defect 434)
        if (this.modelPresetTransformations === HomeFurnitureController.EMPTY_PRESETS) {
            throw new IndexOutOfBoundsException("Index: " + index);
        }
        return this.modelPresetTransformations[Objects.checkIndex(index, this.modelPresetTransformations.length)];
    }

    /** Sets whether the piece shininess is the default one, matt, shiny or unknown. */
    public setShininess(shininess: HomeFurnitureController.FurnitureShininess | null): void {
        if (shininess !== this.shininess) {
            const oldShininess = this.shininess;
            this.shininess = shininess;
            this.propertyChangeSupport.firePropertyChange("SHININESS", oldShininess, shininess);
        }
    }

    /** Returns whether the piece is shininess is the default one, matt, shiny or unknown. */
    public getShininess(): HomeFurnitureController.FurnitureShininess | null {
        return this.shininess;
    }

    /** Sets whether furniture is visible or not. */
    public setVisible(visible: boolean | null): void {
        if (visible !== this.visible) {
            const oldVisible = this.visible;
            this.visible = visible;
            this.propertyChangeSupport.firePropertyChange("VISIBLE", oldVisible, visible);
        }
    }

    /** Returns whether furniture is visible or not. */
    public getVisible(): boolean | null {
        return this.visible;
    }

    /** Sets whether furniture model is mirrored or not. */
    public setModelMirrored(modelMirrored: boolean | null): void {
        if (modelMirrored !== this.modelMirrored) {
            const oldModelMirrored = this.modelMirrored;
            this.modelMirrored = modelMirrored;
            this.propertyChangeSupport.firePropertyChange("MODEL_MIRRORED", oldModelMirrored, modelMirrored);
        }
    }

    /** Returns whether furniture model is mirrored or not. */
    public getModelMirrored(): boolean | null {
        return this.modelMirrored;
    }

    /** Returns <code>true</code> if light power is an editable property. */
    public isLightPowerEditable(): boolean {
        return this.lightPowerEditable;
    }

    /** Returns the edited light power. */
    public getLightPower(): number | null {
        return this.lightPower;
    }

    /** Sets the edited light power. */
    public setLightPower(lightPower: number | null): void {
        if (lightPower != null) {
            lightPower = Math.fround(lightPower);
        }
        if (!Object.is(lightPower, this.lightPower)) {
            const oldLightPower = this.lightPower;
            this.lightPower = lightPower;
            this.propertyChangeSupport.firePropertyChange("LIGHT_POWER", oldLightPower, lightPower);
        }
    }

    /** Sets whether furniture model can be resized or not. */
    private setResizable(resizable: boolean): void {
        if (resizable !== this.resizable) {
            const oldResizable = this.resizable;
            this.resizable = resizable;
            this.propertyChangeSupport.firePropertyChange("RESIZABLE", oldResizable, resizable);
        }
    }

    /** Returns whether furniture model can be resized or not. */
    public isResizable(): boolean {
        return this.resizable;
    }

    /** Sets whether furniture model can be deformed or not. */
    private setDeformable(deformable: boolean): void {
        if (deformable !== this.deformable) {
            const oldDeformable = this.deformable;
            this.deformable = deformable;
            this.propertyChangeSupport.firePropertyChange("DEFORMABLE", oldDeformable, deformable);
        }
    }

    /** Returns whether furniture model can be deformed or not. */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /** Sets whether the color or the texture of the furniture model can be changed or not. */
    private setTexturable(texturable: boolean): void {
        if (texturable !== this.texturable) {
            const oldTexturable = this.texturable;
            this.texturable = texturable;
            this.propertyChangeSupport.firePropertyChange("TEXTURABLE", oldTexturable, texturable);
        }
    }

    /** Returns whether the color or the texture of the furniture model can be changed or not. */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /** Controls the modification of selected furniture in the edited home. */
    public modifyFurniture(): void {
        const oldSelection = this.home.getSelectedItems();
        const selectedFurniture = Home.getFurnitureSubList(oldSelection);
        if (selectedFurniture.length > 0) {
            const editedProperties = this.getAdditionalProperties();
            let additionalProperties: Array<[string | null, string | Content | null]> | null;
            if (editedProperties == null) {
                additionalProperties = null;
            } else {
                // a HashMap<String, Object>, whose iteration order the pieces' changes follow (defect 436)
                const properties = new Map<string | null, string | Content | null>();
                const names: Array<string | null> = [];
                editedProperties.forEach((value, property) => {
                    if (!properties.has(property.getName())) {
                        names.push(property.getName());
                    }
                    properties.set(property.getName(), value);
                });
                additionalProperties = JavaHashMapKeys.orderOf(names).map((name): [string | null, string | Content | null] => [name, properties.get(name) as string | Content | null]);
            }
            const price = this.getPrice();
            const valueAddedTaxPercentage = this.getValueAddedTaxPercentage();
            const width = this.getWidth();
            const depth = this.getDepth();
            const height = this.getHeight();
            const paint = this.getPaint();
            let texture: HomeTexture | null;
            if (paint === HomeFurnitureController.FurniturePaint.TEXTURED) {
                texture = this.getTextureController().getTexture();
            } else {
                texture = null;
            }
            let modelMaterials: HomeMaterial[] | null;
            if (paint === HomeFurnitureController.FurniturePaint.MODEL_MATERIALS) {
                modelMaterials = this.getModelMaterialsController().getMaterials();
            } else {
                modelMaterials = null;
            }
            const shininess = this.getShininess();
            const modification: HomeFurnitureController.FurnitureModification = {
                name: this.getName(),
                nameVisible: this.getNameVisible(),
                description: this.getDescription(),
                additionalProperties,
                price,
                removePrice: selectedFurniture.length === 1 && price == null,
                valueAddedTaxPercentage,
                removeValueAddedTaxPercentage: selectedFurniture.length === 1 && valueAddedTaxPercentage == null,
                currency: this.preferences.getCurrency(),
                x: this.getX(),
                y: this.getY(),
                elevation: this.getElevation(),
                angle: this.getAngle(),
                roll: this.getRoll(),
                pitch: this.getPitch(),
                horizontalAxis: this.getHorizontalAxis(),
                basePlanItem: this.getBasePlanItem(),
                width,
                depth,
                height,
                proportional: this.isProportional() && (width == null || depth == null || height == null),
                modelTransformations: this.getModelTransformations(),
                wallThickness: this.wallThickness,
                wallDistance: this.wallDistance,
                wallWidth: this.wallWidth,
                wallLeft: this.wallLeft,
                wallHeight: this.wallHeight,
                wallTop: this.wallTop,
                sashes: this.sashes,
                paint,
                color: paint === HomeFurnitureController.FurniturePaint.COLORED ? this.getColor() : null,
                texture,
                modelMaterials,
                defaultShininess: shininess === HomeFurnitureController.FurnitureShininess.DEFAULT,
                shininess: shininess === HomeFurnitureController.FurnitureShininess.SHINY
                    ? Math.fround(0.5)
                    : (shininess === HomeFurnitureController.FurnitureShininess.MATT ? 0 : null),
                visible: this.getVisible(),
                modelMirrored: this.getModelMirrored(),
                lightPower: this.getLightPower()
            };

            // Create an array of modified furniture with their current properties values
            const modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[] = selectedFurniture.map((piece) => {
                if (piece instanceof HomeLight) {
                    return new HomeFurnitureController.ModifiedLight(piece);
                } else if (piece instanceof HomeDoorOrWindow) {
                    return new HomeFurnitureController.ModifiedDoorOrWindow(piece);
                } else if (piece instanceof HomeFurnitureGroup) {
                    return new HomeFurnitureController.ModifiedFurnitureGroup(piece);
                } else {
                    return new HomeFurnitureController.ModifiedPieceOfFurniture(piece);
                }
            });
            // Apply modification
            HomeFurnitureController.doModifyFurniture(modifiedFurniture, modification);
            if (this.undoSupport != null) {
                const newSelection = this.home.getSelectedItems();
                this.undoSupport.postEdit(new HomeFurnitureController.FurnitureModificationUndoableEdit(this.home, this.preferences,
                    oldSelection.slice(0), newSelection.slice(0), modifiedFurniture, modification));
            }
            if (modification.name != null) {
                this.preferences.addAutoCompletionString("HomePieceOfFurnitureName", modification.name);
            }
            if (modification.description != null) {
                this.preferences.addAutoCompletionString("HomePieceOfFurnitureDescription", modification.description);
            }
            if (valueAddedTaxPercentage != null) {
                this.preferences.setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage);
            }
        }
    }

    /**
     * Modifies furniture properties with the values in parameter.
     * @private
     */
    public static doModifyFurniture(modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[], modification: HomeFurnitureController.FurnitureModification): void {
        let price = modification.price;
        for (const modifiedPiece of modifiedFurniture) {
            const piece = modifiedPiece.getPieceOfFurniture();
            if (modification.name != null) {
                piece.setName(modification.name);
            }
            if (modification.nameVisible != null) {
                piece.setNameVisible(modification.nameVisible);
            }
            if (modification.additionalProperties != null) {
                for (const [name, value] of modification.additionalProperties) {
                    piece.setProperty(name, value);
                }
            }
            if (modifiedFurniture.length === 1
                || modification.description != null) {
                piece.setDescription(modification.description);
            }
            if (!(piece instanceof HomeFurnitureGroup)) {
                if (price != null || modification.removePrice) {
                    if (price !== piece.getPrice()
                        && (price == null || !HomeFurnitureController.bigEquals(price, piece.getPrice()))) {
                        // Update currency when price changes
                        piece.setCurrency(price != null ? modification.currency : null);
                    }
                    if (price != null) {
                        // Update scale according to fraction digits of the currency
                        try {
                            const fractionDigits = Currency.getInstance(modification.currency).getDefaultFractionDigits();
                            // big.js rounds to a number of decimals that is not negative: a pseudo-currency (XAU, XXX: -1) has a scale that rounds to tens (defect 429)
                            price = fractionDigits >= 0 ? price.round(fractionDigits, 1)
                                : price.times(new Big(10).pow(fractionDigits)).round(0, 1).times(new Big(10).pow(-fractionDigits));
                        } catch (ex) {
                            // Unknown currency: Java catches an IllegalArgumentException only, a null currency is its NullPointerException
                            if (!(ex instanceof IllegalArgumentException)) {
                                throw ex;
                            }
                        }
                    }
                    piece.setPrice(price);
                }
                if (modification.valueAddedTaxPercentage != null || modification.removeValueAddedTaxPercentage) {
                    piece.setValueAddedTaxPercentage(modification.valueAddedTaxPercentage);
                }
            }
            if (modification.x != null) {
                piece.setX(modification.x);
            }
            if (modification.y != null) {
                piece.setY(modification.y);
            }
            if (modification.elevation != null) {
                piece.setElevation(modification.elevation);
            }
            if (modification.angle != null) {
                piece.setAngle(modification.angle);
            }
            if (modification.horizontalAxis != null) {
                switch (modification.horizontalAxis) {
                    case HomeFurnitureController.FurnitureHorizontalAxis.ROLL:
                        if (modification.roll != null) {
                            piece.setRoll(modification.roll);
                            piece.setPitch(0);
                        }
                        break;
                    case HomeFurnitureController.FurnitureHorizontalAxis.PITCH:
                        if (modification.pitch != null) {
                            piece.setPitch(modification.pitch);
                            piece.setRoll(0);
                        }
                        break;
                }
            }
            if (modification.basePlanItem != null && !piece.isDoorOrWindow()) {
                piece.setMovable(!modification.basePlanItem);
            }
            if (piece.isResizable()) {
                const oldWidth = piece.getWidth();
                const oldDepth = piece.getDepth();
                const deformable = !modification.proportional && piece.isDeformable();
                if (deformable) {
                    if (modification.width != null) {
                        piece.setWidth(modification.width);
                    } else if (modification.depth != null
                               && !piece.isWidthDepthDeformable()) {
                        piece.setWidth(Math.fround(Math.fround(piece.getWidth() * modification.depth) / oldDepth));
                    }

                    if (modification.depth != null) {
                        piece.setDepth(modification.depth);
                    } else if (modification.width != null
                               && !piece.isWidthDepthDeformable()) {
                        piece.setDepth(Math.fround(Math.fround(piece.getDepth() * modification.width) / oldWidth));
                    }

                    if (modification.height != null) {
                        piece.setHeight(modification.height);
                    }
                } else {
                    if (modification.width != null) {
                        piece.scale(Math.fround(modification.width / piece.getWidth()));
                    } else if (modification.depth != null) {
                        piece.scale(Math.fround(modification.depth / piece.getDepth()));
                    } else if (modification.height != null) {
                        piece.scale(Math.fround(modification.height / piece.getHeight()));
                    }
                }

                if (modification.modelMirrored != null) {
                    piece.setModelMirrored(modification.modelMirrored);
                }

                if (piece instanceof HomeDoorOrWindow
                    && modifiedFurniture.length === 1
                    && !Arrays.deepEquals(piece.getModelTransformations(),
                        modification.modelTransformations != null && modification.modelTransformations.length > 0 ? modification.modelTransformations : null)) {
                    piece.setWallThickness(modification.wallThickness);
                    piece.setWallDistance(modification.wallDistance);
                    piece.setWallWidth(modification.wallWidth);
                    piece.setWallLeft(modification.wallLeft);
                    piece.setWallHeight(modification.wallHeight);
                    piece.setWallTop(modification.wallTop);
                    piece.setSashes(modification.sashes);
                }
            }
            if (piece.isTexturable()) {
                if (modification.paint != null) {
                    switch (modification.paint) {
                        case HomeFurnitureController.FurniturePaint.DEFAULT:
                            piece.setColor(null);
                            piece.setTexture(null);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.COLORED:
                            piece.setColor(modification.color);
                            piece.setTexture(null);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.TEXTURED:
                            piece.setColor(null);
                            piece.setTexture(modification.texture);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.MODEL_MATERIALS:
                            piece.setColor(null);
                            piece.setTexture(null);
                            piece.setModelMaterials(modification.modelMaterials);
                            break;
                    }
                }
                if (modification.defaultShininess) {
                    piece.setShininess(null);
                } else if (modification.shininess != null) {
                    piece.setShininess(modification.shininess);
                }
            }
            if (modification.modelTransformations != null) {
                piece.setModelTransformations(modification.modelTransformations.length > 0 ? modification.modelTransformations : null);
            }
            if (modification.visible != null) {
                piece.setVisible(modification.visible);
            }
            if (modification.lightPower != null) {
                // (HomeLight)piece (HFC:2118): a piece that is not a light is a ClassCastException (defect 435)
                if (!(piece instanceof HomeLight)) {
                    throw ClassCastException.cannotCast((piece.constructor as unknown as { __class: string }).__class, "com.eteks.sweethome3d.model.HomeLight");
                }
                piece.setPower(modification.lightPower);
            }
        }
    }

    /** Restores furniture properties from the values stored in <code>modifiedFurniture</code>. */
    public static undoModifyFurniture(modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[]): void {
        for (const modifiedPiece of modifiedFurniture) {
            modifiedPiece.reset();
        }
    }
}

namespace HomeFurnitureController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "ICON" | "NAME" | "NAME_VISIBLE" | "DESCRIPTION" | "ADDITIONAL_PROPERTIES" | "PRICE" | "VALUE_ADDED_TAX_PERCENTAGE"
        | "X" | "Y" | "ELEVATION" | "BASE_PLAN_ITEM"
        | "ANGLE" | "ANGLE_IN_DEGREES" | "ROLL" | "PITCH" | "HORIZONTAL_AXIS" | "WIDTH" | "DEPTH" | "HEIGHT" | "PROPORTIONAL"
        | "COLOR" | "PAINT" | "SHININESS" | "VISIBLE" | "MODEL_MIRRORED" | "MODEL_TRANSFORMATIONS" | "LIGHT_POWER"
        | "RESIZABLE" | "DEFORMABLE" | "TEXTURABLE";

    /** The possible values for {@linkplain HomeFurnitureController#getPaint() paint type}. */
    export enum FurniturePaint {
        DEFAULT, COLORED, TEXTURED, MODEL_MATERIALS
    }

    /** The possible values for {@linkplain HomeFurnitureController#getShininess() shininess type}. */
    export enum FurnitureShininess {
        DEFAULT, MATT, SHINY
    }

    /**
     * The possible values for {@linkplain HomeFurnitureController#getHorizontalAxis() horizontal axis}.
     * @since 5.5
     */
    export enum FurnitureHorizontalAxis {
        ROLL, PITCH
    }

    /** The values the edited furniture takes: what <code>modifyFurniture</code> reads in the controller, and what its undoable edit applies again (the long parameter list of Java's <code>doModifyFurniture</code>). */
    export interface FurnitureModification {
        readonly name: string | null;
        readonly nameVisible: boolean | null;
        readonly description: string | null;
        /** The edited properties by name, in the order of Java's HashMap<String, Object> that holds them. */
        readonly additionalProperties: Array<[string | null, string | Content | null]> | null;
        readonly price: Big | null;
        readonly removePrice: boolean;
        readonly valueAddedTaxPercentage: Big | null;
        readonly removeValueAddedTaxPercentage: boolean;
        readonly currency: string | null;
        readonly x: number | null;
        readonly y: number | null;
        readonly elevation: number | null;
        readonly angle: number | null;
        readonly roll: number | null;
        readonly pitch: number | null;
        readonly horizontalAxis: FurnitureHorizontalAxis | null;
        readonly basePlanItem: boolean | null;
        readonly width: number | null;
        readonly depth: number | null;
        readonly height: number | null;
        readonly proportional: boolean;
        readonly modelTransformations: Transformation[] | null;
        readonly wallThickness: number;
        readonly wallDistance: number;
        readonly wallWidth: number;
        readonly wallLeft: number;
        readonly wallHeight: number;
        readonly wallTop: number;
        readonly sashes: Sash[];
        readonly paint: FurniturePaint | null;
        readonly color: number | null;
        readonly texture: HomeTexture | null;
        readonly modelMaterials: HomeMaterial[] | null;
        readonly defaultShininess: boolean;
        readonly shininess: number | null;
        readonly visible: boolean | null;
        readonly modelMirrored: boolean | null;
        readonly lightPower: number | null;
    }

    /**
     * Undoable edit for furniture modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class FurnitureModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.FurnitureModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly modifiedFurniture: ModifiedPieceOfFurniture[];

        private readonly oldSelection: Selectable[];

        private readonly newSelection: Selectable[];

        private readonly modification: FurnitureModification;

        private readonly widthsInPlan: number[];

        private readonly depthsInPlan: number[];

        private readonly heightsInPlan: number[];

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], newSelection: Selectable[],
                           modifiedFurniture: ModifiedPieceOfFurniture[], modification: FurnitureModification) {
            super(preferences, HomeFurnitureController, "undoModifyFurnitureName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.newSelection = newSelection;
            this.modifiedFurniture = modifiedFurniture;
            this.modification = modification;
            this.widthsInPlan = [];
            this.depthsInPlan = [];
            this.heightsInPlan = [];

            for (const modifiedPiece of modifiedFurniture) {
                const piece = modifiedPiece.getPieceOfFurniture();
                this.widthsInPlan.push(piece.getWidthInPlan());
                this.depthsInPlan.push(piece.getDepthInPlan());
                this.heightsInPlan.push(piece.getHeightInPlan());
            }
        }

        public undo(): void {
            super.undo();
            HomeFurnitureController.undoModifyFurniture(this.modifiedFurniture);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            HomeFurnitureController.doModifyFurniture(this.modifiedFurniture, this.modification);
            // Force size in plan in case internal size update performed in PlanController can't be done again
            for (let i = 0; i < this.modifiedFurniture.length; i++) {
                const piece = this.modifiedFurniture[i].getPieceOfFurniture();
                piece.setWidthInPlan(this.widthsInPlan[i]);
                piece.setDepthInPlan(this.depthsInPlan[i]);
                piece.setHeightInPlan(this.heightsInPlan[i]);
            }
            this.home.setSelectedItems(this.newSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified piece of furniture. */
    export class ModifiedPieceOfFurniture {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedPieceOfFurniture";

        public static readonly __interfaces: string[] = [];

        private readonly piece: HomePieceOfFurniture;

        private readonly name: string | null;

        private readonly nameVisible: boolean;

        private readonly description: string | null;

        private readonly properties: Map<string | null, string | Content | null>;

        /** The keys of the HashMap Java captures the properties in, which tell the order its entries are read in. */
        private readonly propertyKeys: JavaHashMapKeys;

        private readonly price: Big | null;

        private readonly valueAddedTaxPercentage: Big | null;

        private readonly currency: string | null;

        private readonly x: number;

        private readonly y: number;

        private readonly elevation: number;

        private readonly angle: number;

        private readonly roll: number;

        private readonly pitch: number;

        private readonly movable: boolean;

        private readonly width: number;

        private readonly depth: number;

        private readonly height: number;

        private readonly widthInPlan: number;

        private readonly depthInPlan: number;

        private readonly heightInPlan: number;

        private readonly modelTransformations: Transformation[] | null;

        private readonly color: number | null;

        private readonly texture: HomeTexture | null;

        private readonly modelMaterials: HomeMaterial[] | null;

        private readonly shininess: number | null;

        private readonly visible: boolean;

        private readonly modelMirrored: boolean;

        public constructor(piece: HomePieceOfFurniture) {
            this.piece = piece;
            this.name = piece.getName();
            this.nameVisible = piece.isNameVisible();
            this.description = piece.getDescription();
            // a Map, not an object read with its prototype: a property named toString or __proto__ is a property like another (item 7, defect 432)
            this.properties = new Map<string | null, string | Content | null>();
            this.propertyKeys = new JavaHashMapKeys();
            for (const names = piece.getPropertyNames().iterator(); names.hasNext();) {
                const name = names.next();
                this.properties.set(name, piece.isContentProperty(name) ? piece.getContentProperty(name) : piece.getProperty(name));
                this.propertyKeys.put(name);
            }
            this.price = piece.getPrice();
            this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
            this.currency = piece.getCurrency();
            this.x = piece.getX();
            this.y = piece.getY();
            this.elevation = piece.getElevation();
            this.angle = piece.getAngle();
            this.roll = piece.getRoll();
            this.pitch = piece.getPitch();
            this.movable = piece.isMovable();
            this.width = piece.getWidth();
            this.depth = piece.getDepth();
            this.height = piece.getHeight();
            this.widthInPlan = piece.getWidthInPlan();
            this.depthInPlan = piece.getDepthInPlan();
            this.heightInPlan = piece.getHeightInPlan();
            this.modelTransformations = piece.getModelTransformations();
            this.color = piece.getColor();
            this.texture = piece.getTexture();
            this.modelMaterials = piece.getModelMaterials();
            this.shininess = piece.getShininess();
            this.visible = piece.isVisible();
            this.modelMirrored = piece.isModelMirrored();
        }

        public getPieceOfFurniture(): HomePieceOfFurniture {
            return this.piece;
        }

        public reset(): void {
            this.piece.setName(this.name);
            this.piece.setNameVisible(this.nameVisible);
            this.piece.setDescription(this.description);
            const propertyNames = this.piece.getPropertyNames();
            for (const names = propertyNames.iterator(); names.hasNext();) {
                const name = names.next();
                this.piece.setProperty(name, this.properties.get(name) ?? null);
            }
            // Reset removed properties
            for (const name of this.propertyKeys.order()) {
                if (!propertyNames.contains(name)) {
                    this.piece.setProperty(name, this.properties.get(name) as string | Content | null);
                }
            }
            if (!(this.piece instanceof HomeFurnitureGroup)) {
                this.piece.setPrice(this.price);
                this.piece.setValueAddedTaxPercentage(this.valueAddedTaxPercentage);
                this.piece.setCurrency(this.currency);
            }
            this.piece.setX(this.x);
            this.piece.setY(this.y);
            this.piece.setElevation(this.elevation);
            this.piece.setAngle(this.angle);
            if (this.piece.isHorizontallyRotatable()) {
                this.piece.setRoll(this.roll);
                this.piece.setPitch(this.pitch);
            }
            this.piece.setMovable(this.movable);
            if (this.piece.isResizable()) {
                this.piece.setWidth(this.width);
                this.piece.setDepth(this.depth);
                this.piece.setHeight(this.height);
                this.piece.setModelMirrored(this.modelMirrored);
            }
            this.piece.setWidthInPlan(this.widthInPlan);
            this.piece.setDepthInPlan(this.depthInPlan);
            this.piece.setHeightInPlan(this.heightInPlan);
            this.piece.setModelTransformations(this.modelTransformations);
            if (this.piece.isTexturable()) {
                this.piece.setColor(this.color);
                this.piece.setTexture(this.texture);
                this.piece.setModelMaterials(this.modelMaterials);
                this.piece.setShininess(this.shininess);
            }
            this.piece.setVisible(this.visible);
        }
    }

    /** Stores the current properties values of a modified door or window. */
    export class ModifiedDoorOrWindow extends ModifiedPieceOfFurniture {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedDoorOrWindow";

        private readonly boundToWall: boolean;

        private readonly wallThickness: number;

        private readonly wallDistance: number;

        private readonly wallWidth: number;

        private readonly wallLeft: number;

        private readonly wallHeight: number;

        private readonly wallTop: number;

        private readonly sashes: Sash[];

        public constructor(doorOrWindow: HomeDoorOrWindow) {
            super(doorOrWindow);
            this.boundToWall = doorOrWindow.isBoundToWall();
            this.wallThickness = doorOrWindow.getWallThickness();
            this.wallDistance = doorOrWindow.getWallDistance();
            this.wallWidth = doorOrWindow.getWallWidth();
            this.wallLeft = doorOrWindow.getWallLeft();
            this.wallHeight = doorOrWindow.getWallHeight();
            this.wallTop = doorOrWindow.getWallTop();
            this.sashes = doorOrWindow.getSashes();
        }

        public reset(): void {
            super.reset();
            const doorOrWindow = this.getPieceOfFurniture() as HomeDoorOrWindow;
            doorOrWindow.setBoundToWall(this.boundToWall);
            doorOrWindow.setWallThickness(this.wallThickness);
            doorOrWindow.setWallDistance(this.wallDistance);
            doorOrWindow.setWallWidth(this.wallWidth);
            doorOrWindow.setWallLeft(this.wallLeft);
            doorOrWindow.setWallHeight(this.wallHeight);
            doorOrWindow.setWallTop(this.wallTop);
            doorOrWindow.setSashes(this.sashes);
        }
    }

    /** Stores the current properties values of a modified light. */
    export class ModifiedLight extends ModifiedPieceOfFurniture {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedLight";

        private readonly power: number;

        public constructor(light: HomeLight) {
            super(light);
            this.power = light.getPower();
        }

        public reset(): void {
            super.reset();
            (this.getPieceOfFurniture() as HomeLight).setPower(this.power);
        }
    }

    /** Stores the current properties values of a modified group. */
    export class ModifiedFurnitureGroup extends ModifiedPieceOfFurniture {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedFurnitureGroup";

        private readonly groupFurnitureX: number[];

        private readonly groupFurnitureY: number[];

        private readonly groupFurnitureWidth: number[];

        private readonly groupFurnitureDepth: number[];

        private readonly groupFurnitureColor: Array<number | null>;

        private readonly groupFurnitureTexture: Array<HomeTexture | null>;

        private readonly groupFurnitureModelMaterials: Array<HomeMaterial[] | null>;

        private readonly groupFurnitureShininess: Array<number | null>;

        public constructor(group: HomeFurnitureGroup) {
            super(group);
            const groupFurniture = ModifiedFurnitureGroup.getGroupFurniture(group);
            this.groupFurnitureX = [];
            this.groupFurnitureY = [];
            this.groupFurnitureWidth = [];
            this.groupFurnitureDepth = [];
            // Storing widthInPlan, depthInPlan and heightInPlan is useless
            // because the size of a group containing horizontally rotated furniture can be only proportionally changed
            this.groupFurnitureColor = [];
            this.groupFurnitureTexture = [];
            this.groupFurnitureShininess = [];
            this.groupFurnitureModelMaterials = [];
            for (const groupPiece of groupFurniture) {
                this.groupFurnitureX.push(groupPiece.getX());
                this.groupFurnitureY.push(groupPiece.getY());
                this.groupFurnitureWidth.push(groupPiece.getWidth());
                this.groupFurnitureDepth.push(groupPiece.getDepth());
                this.groupFurnitureColor.push(groupPiece.getColor());
                this.groupFurnitureTexture.push(groupPiece.getTexture());
                this.groupFurnitureShininess.push(groupPiece.getShininess());
                this.groupFurnitureModelMaterials.push(groupPiece.getModelMaterials());
            }
        }

        public reset(): void {
            super.reset();
            const group = this.getPieceOfFurniture() as HomeFurnitureGroup;
            const groupFurniture = ModifiedFurnitureGroup.getGroupFurniture(group);
            for (let i = 0; i < groupFurniture.length; i++) {
                const groupPiece = groupFurniture[i];
                if (group.isResizable()) {
                    // Restore group furniture location and size because resizing a group isn't reversible
                    groupPiece.setX(this.groupFurnitureX[i]);
                    groupPiece.setY(this.groupFurnitureY[i]);
                    groupPiece.setWidth(this.groupFurnitureWidth[i]);
                    groupPiece.setDepth(this.groupFurnitureDepth[i]);
                }
                if (group.isTexturable()
                    && !(groupPiece instanceof HomeFurnitureGroup)) {
                    // Restore group furniture color and texture
                    groupPiece.setColor(this.groupFurnitureColor[i]);
                    groupPiece.setTexture(this.groupFurnitureTexture[i]);
                    groupPiece.setModelMaterials(this.groupFurnitureModelMaterials[i]);
                    groupPiece.setShininess(this.groupFurnitureShininess[i]);
                }
            }
        }

        /** Returns all the children of the given <code>furnitureGroup</code>. */
        private static getGroupFurniture(furnitureGroup: HomeFurnitureGroup): HomePieceOfFurniture[] {
            const pieces: HomePieceOfFurniture[] = [];
            for (const piece of furnitureGroup.getFurniture()) {
                pieces.push(piece);
                if (piece instanceof HomeFurnitureGroup) {
                    pieces.push(...ModifiedFurnitureGroup.getGroupFurniture(piece));
                }
            }
            return pieces;
        }
    }
}
