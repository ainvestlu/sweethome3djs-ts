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
 * Wizard controller to manage the import of furniture in the catalog or in a home.
 * @author Emmanuel Puybaret
 */
class ImportedFurnitureWizardController extends WizardController<ImportedFurnitureWizardController.Property,
        ImportedFurnitureWizardController.ImportedFurnitureWizardStepState> {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home | null;

    private readonly piece: CatalogPieceOfFurniture | null;

    private readonly modelName: string | null;

    private readonly furnitureController: FurnitureController | null;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly furnitureModelStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    private readonly furnitureOrientationStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    private readonly furnitureAttributesStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    private readonly furnitureIconStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    private stepsView: ImportedFurnitureWizardStepsView | null;

    private step: ImportedFurnitureWizardController.Step | null;

    private name: string | null;

    private creator: string | null;

    private model: Content | null;

    private width: number;

    /** The width the proportions start from, read by the attributes step nested in this class, as Java's private field is. */
    public proportionalWidth: number;

    private depth: number;

    /** The depth the proportions start from, read by the attributes step nested in this class, as Java's private field is. */
    public proportionalDepth: number;

    private height: number;

    /** The height the proportions start from, read by the attributes step nested in this class, as Java's private field is. */
    public proportionalHeight: number;

    private elevation: number;

    private movable: boolean;

    private doorOrWindow: boolean;

    private staircaseCutOutShape: string | null;

    private color: number | null;

    private category: FurnitureCategory | null;

    private modelSize: number;

    private modelRotation: number[][] | null;

    private edgeColorMaterialHidden: boolean;

    private backFaceShown: boolean;

    private iconYaw: number;

    private iconPitch: number;

    private iconScale: number;

    private proportional: boolean;

    /**
     * Creates a controller that edits a new catalog piece of furniture.
     * @java ImportedFurnitureWizardController(com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedFurnitureWizardController.PreferencesArguments);
    /**
     * Creates a controller that edits a new catalog piece of furniture with a given <code>modelName</code>.
     * @java ImportedFurnitureWizardController(java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedFurnitureWizardController.ModelNameArguments);
    /**
     * Creates a controller that edits <code>piece</code> values.
     * @java ImportedFurnitureWizardController(com.eteks.sweethome3d.model.CatalogPieceOfFurniture,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedFurnitureWizardController.PieceArguments);
    /**
     * Creates a controller that edits a new imported home piece of furniture.
     * @java ImportedFurnitureWizardController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.FurnitureController,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(...args: ImportedFurnitureWizardController.HomeArguments);
    /**
     * Creates a controller that edits a new imported home piece of furniture with a given <code>modelName</code>.
     * @java ImportedFurnitureWizardController(com.eteks.sweethome3d.model.Home,java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.FurnitureController,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(...args: ImportedFurnitureWizardController.HomeModelNameArguments);
    /**
     * Creates a controller that edits <code>piece</code> values, the constructor the others call: private in Java, kept callable
     * (ruling T4-3).
     * @java ImportedFurnitureWizardController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.CatalogPieceOfFurniture,java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.FurnitureController,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager,javax.swing.undo.UndoableEditSupport)
     */
    public constructor(...args: ImportedFurnitureWizardController.AllArguments);
    public constructor(...args: ImportedFurnitureWizardController.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): each public constructor calls the private one, the arguments it lacks
        // null (ImportedFurnitureWizardController.java:102-153), which the fields set in the branches stand for; the last branch is the
        // private constructor itself (IFWC:158-185). TypeScript narrows the union of the shapes by the number of arguments and the
        // guard. A null piece takes the model name's branch, with the same fields (IFWC:116, 126).
        if (args.length === 3) {
            const [preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.home = null;
            this.piece = null;
            this.modelName = null;
            this.furnitureController = null;
            this.contentManager = contentManager;
            this.undoSupport = null;
        } else if (args.length === 4 && ImportedFurnitureWizardController.isPieceArguments(args)) {
            const [piece, preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.home = null;
            this.piece = piece;
            this.modelName = null;
            this.furnitureController = null;
            this.contentManager = contentManager;
            this.undoSupport = null;
        } else if (args.length === 4) {
            const [modelName, preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.home = null;
            this.piece = null;
            this.modelName = modelName;
            this.furnitureController = null;
            this.contentManager = contentManager;
            this.undoSupport = null;
        } else if (args.length === 6) {
            const [home, preferences, furnitureController, viewFactory, contentManager, undoSupport] = args;
            super(preferences, viewFactory);
            this.home = home;
            this.piece = null;
            this.modelName = null;
            this.furnitureController = furnitureController;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
        } else if (args.length === 7) {
            const [home, modelName, preferences, furnitureController, viewFactory, contentManager, undoSupport] = args;
            super(preferences, viewFactory);
            this.home = home;
            this.piece = null;
            this.modelName = modelName;
            this.furnitureController = furnitureController;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
        } else {
            const [home, piece, modelName, preferences, furnitureController, viewFactory, contentManager, undoSupport] = args;
            super(preferences, viewFactory);
            this.home = home;
            this.piece = piece;
            this.modelName = modelName;
            this.furnitureController = furnitureController;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
        }
        // Java's default values (TypeScript refuses initialisers beside a super(...) in branches, TS2401)
        this.stepsView = null;
        this.step = null;
        this.name = null;
        this.creator = null;
        this.model = null;
        this.width = 0;
        this.proportionalWidth = 0;
        this.depth = 0;
        this.proportionalDepth = 0;
        this.height = 0;
        this.proportionalHeight = 0;
        this.elevation = 0;
        this.movable = false;
        this.doorOrWindow = false;
        this.staircaseCutOutShape = null;
        this.color = null;
        this.category = null;
        this.modelSize = 0;
        this.modelRotation = null;
        this.edgeColorMaterialHidden = false;
        this.backFaceShown = false;
        this.iconYaw = 0;
        this.iconPitch = 0;
        this.iconScale = 0;
        this.proportional = false;
        this.setTitle(this.preferences.getLocalizedString(ImportedFurnitureWizardController,
            this.piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
        // Initialize states
        this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
        this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
        this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
        this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
        this.setStepState(this.furnitureModelStepState);
    }

    /** Returns <code>true</code> for the arguments of the piece's shape: a piece first, where the model name's shape has a string. */
    private static isPieceArguments(args: ImportedFurnitureWizardController.ModelNameArguments | ImportedFurnitureWizardController.PieceArguments):
            args is ImportedFurnitureWizardController.PieceArguments {
        return args[0] instanceof CatalogPieceOfFurniture;
    }

    /** Imports piece in catalog and/or home and posts an undoable operation. */
    public finish(): void {
        let newPiece: CatalogPieceOfFurniture;
        const modelFlags = (this.isBackFaceShown() ? PieceOfFurniture.SHOW_BACK_FACE : 0)
            | (this.isEdgeColorMaterialHidden() ? PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL : 0);
        if (this.isDoorOrWindow()) {
            newPiece = new CatalogDoorOrWindow(this.getName(), this.getIcon(), this.getModel(), this.getWidth(), this.getDepth(),
                this.getHeight(), this.getElevation(), this.isMovable(), 1, 0, [], this.getColor(), this.getModelRotation(), modelFlags,
                this.getModelSize(), this.getCreator(), this.getIconYaw(), this.getIconPitch(), this.getIconScale(), this.isProportional());
        } else {
            newPiece = new CatalogPieceOfFurniture(this.getName(), this.getIcon(), this.getModel(), this.getWidth(), this.getDepth(),
                this.getHeight(), this.getElevation(), this.isMovable(), this.getStaircaseCutOutShape(), this.getColor(),
                this.getModelRotation(), modelFlags, this.getModelSize(), this.getCreator(), this.getIconYaw(), this.getIconPitch(),
                this.getIconScale(), this.isProportional());
        }
        if (this.home != null) {
            // Add new piece to home
            if (this.furnitureController == null) {
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.FurnitureController.createHomePieceOfFurniture(com.eteks.sweethome3d.model.PieceOfFurniture)" because "this.furnitureController" is null');
            }
            this.addPieceOfFurniture(this.furnitureController.createHomePieceOfFurniture(newPiece));
        }
        // Remove the edited piece from catalog
        const catalog = this.preferences.getFurnitureCatalog();
        if (this.piece != null) {
            catalog.delete(this.piece);
        }
        // If a category exists, add new piece to catalog
        if (this.category != null) {
            catalog.add(this.category, newPiece);
        }
    }

    /**
     * Controls new piece added to home. Once added the furniture will be selected in view and undo support will receive a new
     * undoable edit.
     * @param piece the piece of furniture to add.
     */
    public addPieceOfFurniture(piece: HomePieceOfFurniture): void {
        // Java reads this.home first (defect 314)
        const home = this.home;
        if (home == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Home.isBasePlanLocked()" because "this.home" is null');
        }
        const basePlanLocked = home.isBasePlanLocked();
        const allLevelsSelection = home.isAllLevelsSelection();
        const oldSelection = home.getSelectedItems();
        // Get index of the piece added to home
        const pieceIndex = home.getFurniture().length;
        home.addPieceOfFurniture(piece, pieceIndex);
        home.setSelectedItems([piece]);
        if (!piece.isMovable() && basePlanLocked) {
            home.setBasePlanLocked(false);
        }
        home.setAllLevelsSelection(false);
        if (this.undoSupport != null) {
            const undoableEdit = new ImportedFurnitureWizardController.PieceOfFurnitureImportationUndoableEdit(home, this.preferences,
                oldSelection.slice(0), basePlanLocked, allLevelsSelection, piece, pieceIndex);
            this.undoSupport.postEdit(undoableEdit);
        }
    }

    /** Returns the content manager of this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /** Returns the furniture choice step state (<code>protected</code> in Java, as the three getters below). */
    public getFurnitureModelStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureModelStepState;
    }

    /** Returns the furniture orientation step state. */
    public getFurnitureOrientationStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureOrientationStepState;
    }

    /** Returns the furniture attributes step state. */
    public getFurnitureAttributesStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureAttributesStepState;
    }

    /** Returns the furniture icon step state. */
    public getFurnitureIconStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureIconStepState;
    }

    /** Returns the unique wizard view used for all steps (<code>protected</code> in Java: the step states call it). */
    public getStepsView(): ImportedFurnitureWizardStepsView {
        // Create view lazily only once it's needed
        if (this.stepsView == null) {
            this.stepsView = this.viewFactory.createImportedFurnitureWizardStepsView(this.piece, this.modelName, this.home != null,
                this.preferences, this);
        }
        return this.stepsView;
    }

    /** Switch in the wizard view to the given <code>step</code> (<code>protected</code> in Java: the step states call it). */
    public setStep(step: ImportedFurnitureWizardController.Step): void {
        if (step !== this.step) {
            const oldStep = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange("STEP", oldStep, step);
        }
    }

    /** Returns the current step in wizard view. */
    public getStep(): ImportedFurnitureWizardController.Step | null {
        return this.step;
    }

    /** Returns the model content of the imported piece. */
    public getModel(): Content | null {
        return this.model;
    }

    /** Sets the model content of the imported piece. */
    public setModel(model: Content | null): void {
        if (model !== this.model) {
            const oldModel = this.model;
            this.model = model;
            this.propertyChangeSupport.firePropertyChange("MODEL", oldModel, model);
        }
    }

    /** Returns <code>true</code> if imported piece back face should be shown. */
    public isBackFaceShown(): boolean {
        return this.backFaceShown;
    }

    /** Sets whether imported piece back face should be shown. */
    public setBackFaceShown(backFaceShown: boolean): void {
        if (backFaceShown !== this.backFaceShown) {
            this.backFaceShown = backFaceShown;
            this.propertyChangeSupport.firePropertyChange("BACK_FACE_SHOWN", !backFaceShown, backFaceShown);
        }
    }

    /** Returns the model size of the imported piece. */
    public getModelSize(): number {
        return this.modelSize;
    }

    /** Sets the model size of the content of the imported piece. */
    public setModelSize(modelSize: number): void {
        if (modelSize !== this.modelSize) {
            const oldModelSize = this.modelSize;
            this.modelSize = modelSize;
            this.propertyChangeSupport.firePropertyChange("MODEL_SIZE", oldModelSize, modelSize);
        }
    }

    /** Returns the pitch angle of the imported piece model. */
    public getModelRotation(): number[][] | null {
        return this.modelRotation;
    }

    /**
     * Sets the orientation pitch angle of the imported piece model, as the floats Java's <code>float [][]</code> holds (defect 339):
     * the array itself when every element already is a float, else a copy of the rounded elements (rulings V1-T7-1, V1-FR-2).
     */
    public setModelRotation(modelRotation: number[][] | null): void {
        modelRotation = ImportedFurnitureWizardController.floatRotation(modelRotation);
        if (modelRotation !== this.modelRotation) {
            const oldModelRotation = this.modelRotation;
            this.modelRotation = modelRotation;
            this.propertyChangeSupport.firePropertyChange("MODEL_ROTATION", oldModelRotation, modelRotation);
        }
    }

    /**
     * Returns <code>rotation</code> as the floats Java's <code>float [][]</code> holds: the array itself when every element already is
     * a float (Java keeps the caller's reference), else a copy of the rounded elements; null stays null (rulings V1-T7-1, V1-FR-2).
     */
    private static floatRotation(rotation: number[][] | null): number[][] | null {
        if (rotation == null) {
            return null;
        }
        const rounded = rotation.map((row) => row.map((value) => Math.fround(value)));
        return rotation.every((row, i) => row.every((value, j) => Object.is(value, rounded[i][j]))) ? rotation : rounded;
    }

    /** Returns <code>true</code> if edge color materials should be hidden. */
    public isEdgeColorMaterialHidden(): boolean {
        return this.edgeColorMaterialHidden;
    }

    /** Sets whether edge color materials should be hidden or not. */
    public setEdgeColorMaterialHidden(edgeColorMaterialHidden: boolean): void {
        if (edgeColorMaterialHidden !== this.edgeColorMaterialHidden) {
            this.edgeColorMaterialHidden = edgeColorMaterialHidden;
            this.propertyChangeSupport.firePropertyChange("EDGE_COLOR_MATERIAL_HIDDEN", !edgeColorMaterialHidden, edgeColorMaterialHidden);
        }
    }

    /** Returns the name of the imported piece. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the name of the imported piece. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            // Java's own test (IFWC:492): the support is never null here
            if (this.propertyChangeSupport != null) {
                this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
            }
        }
    }

    /** Returns the creator of the imported piece. */
    public getCreator(): string | null {
        return this.creator;
    }

    /** Sets the creator of the imported piece. */
    public setCreator(creator: string | null): void {
        if (creator !== this.creator) {
            const oldCreator = this.creator;
            this.creator = creator;
            // Java's own test (IFWC:513): the support is never null here
            if (this.propertyChangeSupport != null) {
                this.propertyChangeSupport.firePropertyChange("CREATOR", oldCreator, creator);
            }
        }
    }

    /** Returns the width. */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Sets the width of the imported piece, a Java <code>float</code> at least <code>0.001f</code> (defects 308-309); the second
     * parameter is the private method's (ImportedFurnitureWizardController.java:537, 566, 595), which the proportions of the
     * attributes step use.
     */
    public setWidth(width: number, keepProportionalWidthUnchanged = false): void {
        width = Math.fround(width);
        const adjustedWidth = Math.max(width, Math.fround(0.001));
        if (adjustedWidth === width || !keepProportionalWidthUnchanged) {
            this.proportionalWidth = width;
        }
        if (adjustedWidth !== this.width) {
            const oldWidth = this.width;
            this.width = adjustedWidth;
            this.propertyChangeSupport.firePropertyChange("WIDTH", oldWidth, adjustedWidth);
        }
    }

    /** Returns the depth of the imported piece. */
    public getDepth(): number {
        return this.depth;
    }

    /** Sets the depth of the imported piece (see {@link #setWidth}). */
    public setDepth(depth: number, keepProportionalDepthUnchanged = false): void {
        depth = Math.fround(depth);
        const adjustedDepth = Math.max(depth, Math.fround(0.001));
        if (adjustedDepth === depth || !keepProportionalDepthUnchanged) {
            this.proportionalDepth = depth;
        }
        if (adjustedDepth !== this.depth) {
            const oldDepth = this.depth;
            this.depth = adjustedDepth;
            this.propertyChangeSupport.firePropertyChange("DEPTH", oldDepth, adjustedDepth);
        }
    }

    /** Returns the height. */
    public getHeight(): number {
        return this.height;
    }

    /** Sets the height of the imported piece (see {@link #setWidth}). */
    public setHeight(height: number, keepProportionalHeightUnchanged = false): void {
        height = Math.fround(height);
        const adjustedHeight = Math.max(height, Math.fround(0.001));
        if (adjustedHeight === height || !keepProportionalHeightUnchanged) {
            this.proportionalHeight = height;
        }
        if (adjustedHeight !== this.height) {
            const oldHeight = this.height;
            this.height = adjustedHeight;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, adjustedHeight);
        }
    }

    /** Returns the elevation of the imported piece. */
    public getElevation(): number {
        return this.elevation;
    }

    /** Sets the elevation of the imported piece; a Java <code>float</code> (defect 308). */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation);
        if (elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns <code>true</code> if imported piece is movable. */
    public isMovable(): boolean {
        return this.movable;
    }

    /** Sets whether imported piece is movable. */
    public setMovable(movable: boolean): void {
        if (movable !== this.movable) {
            this.movable = movable;
            this.propertyChangeSupport.firePropertyChange("MOVABLE", !movable, movable);
        }
    }

    /** Returns <code>true</code> if imported piece is a door or a window. */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /** Sets whether imported piece is a door or a window. */
    public setDoorOrWindow(doorOrWindow: boolean): void {
        if (doorOrWindow !== this.doorOrWindow) {
            this.doorOrWindow = doorOrWindow;
            this.propertyChangeSupport.firePropertyChange("DOOR_OR_WINDOW", !doorOrWindow, doorOrWindow);
            if (doorOrWindow) {
                this.setStaircaseCutOutShape(null);
                this.setMovable(false);
            }
        }
    }

    /** Returns the shape used to cut out upper levels at its intersection with a staircase. */
    public getStaircaseCutOutShape(): string | null {
        return this.staircaseCutOutShape;
    }

    /** Sets the shape used to cut out upper levels at its intersection with a staircase. */
    public setStaircaseCutOutShape(staircaseCutOutShape: string | null): void {
        if (staircaseCutOutShape !== this.staircaseCutOutShape) {
            const oldStaircaseCutOutShape = this.staircaseCutOutShape;
            this.staircaseCutOutShape = staircaseCutOutShape;
            // Java's own test (IFWC:661): the support is never null here
            if (this.propertyChangeSupport != null) {
                this.propertyChangeSupport.firePropertyChange("STAIRCASE_CUT_OUT_SHAPE", oldStaircaseCutOutShape, staircaseCutOutShape);
            }
            if (this.staircaseCutOutShape != null) {
                this.setDoorOrWindow(false);
                this.setMovable(false);
            }
        }
    }

    /** Returns the color of the imported piece. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets the color of the imported piece. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the category of the imported piece. */
    public getCategory(): FurnitureCategory | null {
        return this.category;
    }

    /** Sets the category of the imported piece. */
    public setCategory(category: FurnitureCategory | null): void {
        if (category !== this.category) {
            const oldCategory = this.category;
            this.category = category;
            this.propertyChangeSupport.firePropertyChange("CATEGORY", oldCategory, category);
        }
    }

    /** Returns the icon of the imported piece. */
    private getIcon(): Content {
        return this.getStepsView().getIcon();
    }

    /** Returns the yaw angle of the piece icon. */
    public getIconYaw(): number {
        return this.iconYaw;
    }

    /** Sets the yaw angle of the piece icon; a Java <code>float</code> (defect 308). */
    public setIconYaw(iconYaw: number): void {
        iconYaw = Math.fround(iconYaw);
        if (iconYaw !== this.iconYaw) {
            const oldIconYaw = this.iconYaw;
            this.iconYaw = iconYaw;
            this.propertyChangeSupport.firePropertyChange("ICON_YAW", oldIconYaw, iconYaw);
        }
    }

    /** Returns the pitch angle of the piece icon. */
    public getIconPitch(): number {
        return this.iconPitch;
    }

    /** Sets the pitch angle of the piece icon; a Java <code>float</code> (defect 308). */
    public setIconPitch(iconPitch: number): void {
        iconPitch = Math.fround(iconPitch);
        if (iconPitch !== this.iconPitch) {
            const oldIconPitch = this.iconPitch;
            this.iconPitch = iconPitch;
            this.propertyChangeSupport.firePropertyChange("ICON_PITCH", oldIconPitch, iconPitch);
        }
    }

    /** Returns the scale of the piece icon. */
    public getIconScale(): number {
        return this.iconScale;
    }

    /** Sets the scale of the piece icon; a Java <code>float</code> (defect 308). */
    public setIconScale(iconScale: number): void {
        iconScale = Math.fround(iconScale);
        if (iconScale !== this.iconScale) {
            const oldIconScale = this.iconScale;
            this.iconScale = iconScale;
            this.propertyChangeSupport.firePropertyChange("ICON_SCALE", oldIconScale, iconScale);
        }
    }

    /** Returns <code>true</code> if piece proportions should be kept. */
    public isProportional(): boolean {
        return this.proportional;
    }

    /** Sets whether piece proportions should be kept or not. */
    public setProportional(proportional: boolean): void {
        if (proportional !== this.proportional) {
            this.proportional = proportional;
            this.propertyChangeSupport.firePropertyChange("PROPORTIONAL", !proportional, proportional);
        }
    }

    /** Returns <code>true</code> if piece name is valid. */
    public isPieceOfFurnitureNameValid(): boolean {
        return this.name != null && this.name.length > 0;
    }
}

namespace ImportedFurnitureWizardController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "STEP" | "NAME" | "CREATOR" | "MODEL" | "WIDTH" | "DEPTH" | "HEIGHT" | "ELEVATION" | "MOVABLE"
        | "DOOR_OR_WINDOW" | "COLOR" | "CATEGORY" | "BACK_FACE_SHOWN" | "EDGE_COLOR_MATERIAL_HIDDEN" | "MODEL_SIZE" | "MODEL_ROTATION"
        | "STAIRCASE_CUT_OUT_SHAPE" | "ICON_YAW" | "ICON_PITCH" | "ICON_SCALE" | "PROPORTIONAL";

    export enum Step {
        MODEL, ROTATION, ATTRIBUTES, ICON
    }

    /** IFWC:102. */
    export type PreferencesArguments = [preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null];

    /** IFWC:112. */
    export type ModelNameArguments = [modelName: string | null, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** IFWC:122. */
    export type PieceArguments = [piece: CatalogPieceOfFurniture, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** IFWC:132. */
    export type HomeArguments = [home: Home | null, preferences: UserPreferences, furnitureController: FurnitureController | null,
        viewFactory: ViewFactory, contentManager: ContentManager | null, undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** IFWC:145. */
    export type HomeModelNameArguments = [home: Home | null, modelName: string | null, preferences: UserPreferences,
        furnitureController: FurnitureController | null, viewFactory: ViewFactory, contentManager: ContentManager | null,
        undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** IFWC:158, the private constructor every other one calls. */
    export type AllArguments = [home: Home | null, piece: CatalogPieceOfFurniture | null, modelName: string | null,
        preferences: UserPreferences, furnitureController: FurnitureController | null, viewFactory: ViewFactory,
        contentManager: ContentManager | null, undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** The arguments of any of the constructors. */
    export type Arguments = PreferencesArguments | ModelNameArguments | PieceArguments | HomeArguments | HomeModelNameArguments
        | AllArguments;

    /** Undoable edit for piece importation. This class isn't anonymous to avoid being bound to controller and its view. */
    export class PieceOfFurnitureImportationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.PieceOfFurnitureImportationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly oldBasePlanLocked: boolean;

        private readonly oldAllLevelsSelection: boolean;

        private readonly piece: HomePieceOfFurniture;

        private readonly pieceIndex: number;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldBasePlanLocked: boolean,
                           oldAllLevelsSelection: boolean, piece: HomePieceOfFurniture, pieceIndex: number) {
            super(preferences, ImportedFurnitureWizardController, "undoImportFurnitureName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.piece = piece;
            this.pieceIndex = pieceIndex;
        }

        public undo(): void {
            super.undo();
            this.home.deletePieceOfFurniture(this.piece);
            this.home.setSelectedItems(this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
            this.home.setBasePlanLocked(this.oldBasePlanLocked);
        }

        public redo(): void {
            super.redo();
            this.home.addPieceOfFurniture(this.piece, this.pieceIndex);
            this.home.setSelectedItems([this.piece]);
            if (!this.piece.isMovable() && this.oldBasePlanLocked) {
                this.home.setBasePlanLocked(false);
            }
            this.home.setAllLevelsSelection(false);
        }
    }

    /**
     * Step state superclass. All step state share the same step view, that will display a different component depending on their
     * class name. <code>__parent</code> is the enclosing controller, Java's <code>ImportedFurnitureWizardController.this</code>.
     */
    export abstract class ImportedFurnitureWizardStepState extends WizardController.WizardControllerStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.ImportedFurnitureWizardStepState";

        protected readonly __parent: ImportedFurnitureWizardController;

        private readonly icon: string = "resources/importedFurnitureWizard.png";

        public constructor(__parent: ImportedFurnitureWizardController) {
            super();
            this.__parent = __parent;
        }

        public abstract getStep(): ImportedFurnitureWizardController.Step;

        public enter(): void {
            this.__parent.setStep(this.getStep());
        }

        public getView(): View {
            return this.__parent.getStepsView();
        }

        public getIcon(): string {
            return this.icon;
        }
    }

    /** Furniture model step state (first step). */
    export class FurnitureModelStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureModelStepState";

        private readonly modelChangeListener: (ev: PropertyChangeEvent) => void;

        public constructor(__parent: ImportedFurnitureWizardController) {
            super(__parent);
            this.modelChangeListener = (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getModel() != null);
            };
        }

        public enter(): void {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getModel() != null);
            this.__parent.addPropertyChangeListener("MODEL", this.modelChangeListener);
        }

        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.MODEL;
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureOrientationStepState());
        }

        public exit(): void {
            this.__parent.removePropertyChangeListener("MODEL", this.modelChangeListener);
        }
    }

    /** Furniture orientation step state (second step). */
    export class FurnitureOrientationStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureOrientationStepState";

        public enter(): void {
            super.enter();
            // Step always valid by default
            this.setNextStepEnabled(true);
        }

        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ROTATION;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureModelStepState());
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureAttributesStepState());
        }
    }

    /** Furniture attributes step state (third step). */
    export class FurnitureAttributesStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureAttributesStepState";

        private readonly widthChangeListener: (ev: PropertyChangeEvent) => void;

        private readonly depthChangeListener: (ev: PropertyChangeEvent) => void;

        private readonly heightChangeListener: (ev: PropertyChangeEvent) => void;

        private readonly nameAndCategoryChangeListener: (ev: PropertyChangeEvent) => void;

        public constructor(__parent: ImportedFurnitureWizardController) {
            super(__parent);
            // If proportions should be kept, the two other sizes follow: the ratio a float quotient of two Floats, each product a
            // float (defect 310)
            this.widthChangeListener = (ev: PropertyChangeEvent) => {
                if (this.__parent.isProportional()) {
                    this.__parent.removePropertyChangeListener("DEPTH", this.depthChangeListener);
                    this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
                    const ratio = this.ratio(ev);
                    this.__parent.setDepth(Math.fround(this.__parent.proportionalDepth * ratio), true);
                    this.__parent.setHeight(Math.fround(this.__parent.proportionalHeight * ratio), true);
                    this.__parent.addPropertyChangeListener("DEPTH", this.depthChangeListener);
                    this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
                }
            };
            this.depthChangeListener = (ev: PropertyChangeEvent) => {
                if (this.__parent.isProportional()) {
                    this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
                    this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
                    const ratio = this.ratio(ev);
                    this.__parent.setWidth(Math.fround(this.__parent.proportionalWidth * ratio), true);
                    this.__parent.setHeight(Math.fround(this.__parent.proportionalHeight * ratio), true);
                    this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
                    this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
                }
            };
            this.heightChangeListener = (ev: PropertyChangeEvent) => {
                if (this.__parent.isProportional()) {
                    this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
                    this.__parent.removePropertyChangeListener("DEPTH", this.depthChangeListener);
                    const ratio = this.ratio(ev);
                    this.__parent.setWidth(Math.fround(this.__parent.proportionalWidth * ratio), true);
                    this.__parent.setDepth(Math.fround(this.__parent.proportionalDepth * ratio), true);
                    this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
                    this.__parent.addPropertyChangeListener("DEPTH", this.depthChangeListener);
                }
            };
            this.nameAndCategoryChangeListener = (ev: PropertyChangeEvent) => {
                this.checkPieceOfFurnitureNameInCategory();
            };
        }

        /** Java's <code>(Float)ev.getNewValue() / (Float)ev.getOldValue()</code>: the float quotient of the new size and the old one. */
        private ratio(ev: PropertyChangeEvent): number {
            const newSize: number = ev.getNewValue();
            const oldSize: number = ev.getOldValue();
            return Math.fround(newSize / oldSize);
        }

        public enter(): void {
            super.enter();
            this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.addPropertyChangeListener("DEPTH", this.depthChangeListener);
            this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.addPropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.addPropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
            this.checkPieceOfFurnitureNameInCategory();
        }

        private checkPieceOfFurnitureNameInCategory(): void {
            this.setNextStepEnabled(this.__parent.isPieceOfFurnitureNameValid());
        }

        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ATTRIBUTES;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureOrientationStepState());
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureIconStepState());
        }

        public exit(): void {
            this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.removePropertyChangeListener("DEPTH", this.depthChangeListener);
            this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.removePropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.removePropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
        }
    }

    /** Furniture icon step state (last step). */
    export class FurnitureIconStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureIconStepState";

        public enter(): void {
            super.enter();
            this.setLastStep(true);
            // Step always valid by default
            this.setNextStepEnabled(true);
        }

        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ICON;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getFurnitureAttributesStepState());
        }
    }
}
