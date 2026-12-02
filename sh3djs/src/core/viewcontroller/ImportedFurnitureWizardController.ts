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
 * Creates a controller that edits a new imported home piece of furniture
 * with a given <code>modelName</code>.
 * @param {Home} home
 * @param {string} modelName
 * @param {UserPreferences} preferences
 * @param {FurnitureController} furnitureController
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @extends WizardController
 * @author Emmanuel Puybaret
 * @ignore
 */
class ImportedFurnitureWizardController extends WizardController implements Controller {
    /*private*/ home: Home;

    /*private*/ piece: CatalogPieceOfFurniture;

    /*private*/ modelName: string;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences: any;

    /*private*/ furnitureController: FurnitureController;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ furnitureModelStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    /*private*/ furnitureOrientationStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    /*private*/ furnitureAttributesStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    /*private*/ furnitureIconStepState: ImportedFurnitureWizardController.ImportedFurnitureWizardStepState;

    /*private*/ stepsView: ImportedFurnitureWizardStepsView;

    /*private*/ step: ImportedFurnitureWizardController.Step;

    /*private*/ name: string;

    /*private*/ creator: string;

    /*private*/ model: Content;

    /*private*/ width: number;

    /*private*/ proportionalWidth: number;

    /*private*/ depth: number;

    /*private*/ proportionalDepth: number;

    /*private*/ height: number;

    /*private*/ proportionalHeight: number;

    /*private*/ elevation: number;

    /*private*/ movable: boolean;

    /*private*/ doorOrWindow: boolean;

    /*private*/ staircaseCutOutShape: string;

    /*private*/ color: number;

    /*private*/ category: FurnitureCategory;

    /*private*/ modelSize: number;

    /*private*/ modelRotation: number[][];

    /*private*/ edgeColorMaterialHidden: boolean;

    /*private*/ backFaceShown: boolean;

    /*private*/ iconYaw: number;

    /*private*/ iconPitch: number;

    /*private*/ iconScale: number;

    /*private*/ proportional: boolean;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory: ViewFactory;

    public constructor(home?: any, piece?: any, modelName?: any, preferences?: any, furnitureController?: any, viewFactory?: any, contentManager?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((piece != null && piece instanceof <any>CatalogPieceOfFurniture) || piece === null) && ((typeof modelName === 'string') || modelName === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((furnitureController != null && furnitureController instanceof <any>FurnitureController) || furnitureController === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            super(preferences, viewFactory);
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
            this.home = home;
            this.piece = piece;
            this.modelName = modelName;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
            this.furnitureController = furnitureController;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.contentManager = contentManager;
            /* Use propertyChangeSupport defined in super class */;
            this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
            this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
            this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
            this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
            this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
            this.setStepState(this.furnitureModelStepState);
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((typeof piece === 'string') || piece === null) && ((modelName != null && modelName instanceof <any>UserPreferences) || modelName === null) && ((preferences != null && preferences instanceof <any>FurnitureController) || preferences === null) && ((furnitureController != null && (furnitureController.constructor != null && furnitureController.constructor["__interfaces"] != null && furnitureController.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || furnitureController === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && ((contentManager != null && contentManager instanceof <any>javax.swing.undo.UndoableEditSupport) || contentManager === null) && undoSupport === undefined) {
            let __args = arguments;
            let modelName: any = __args[1];
            let preferences: any = __args[2];
            let furnitureController: any = __args[3];
            let viewFactory: any = __args[4];
            let contentManager: any = __args[5];
            let undoSupport: any = __args[6];
            {
                let __args = arguments;
                let piece: any = null;
                super(preferences, viewFactory);
                if (this.home === undefined) { this.home = null; } 
                if (this.piece === undefined) { this.piece = null; } 
                if (this.modelName === undefined) { this.modelName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
                if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
                if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
                if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.modelSize === undefined) { this.modelSize = 0; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
                this.home = home;
                this.piece = piece;
                this.modelName = modelName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
                this.furnitureController = furnitureController;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
                this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
                this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
                this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
                this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
                this.setStepState(this.furnitureModelStepState);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((piece != null && piece instanceof <any>UserPreferences) || piece === null) && ((modelName != null && modelName instanceof <any>FurnitureController) || modelName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((furnitureController != null && (furnitureController.constructor != null && furnitureController.constructor["__interfaces"] != null && furnitureController.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || furnitureController === null) && ((viewFactory != null && viewFactory instanceof <any>javax.swing.undo.UndoableEditSupport) || viewFactory === null) && contentManager === undefined && undoSupport === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let furnitureController: any = __args[2];
            let viewFactory: any = __args[3];
            let contentManager: any = __args[4];
            let undoSupport: any = __args[5];
            {
                let __args = arguments;
                let piece: any = null;
                let modelName: any = null;
                super(preferences, viewFactory);
                if (this.home === undefined) { this.home = null; } 
                if (this.piece === undefined) { this.piece = null; } 
                if (this.modelName === undefined) { this.modelName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
                if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
                if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
                if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.modelSize === undefined) { this.modelSize = 0; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
                this.home = home;
                this.piece = piece;
                this.modelName = modelName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
                this.furnitureController = furnitureController;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
                this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
                this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
                this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
                this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
                this.setStepState(this.furnitureModelStepState);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
        } else if (((typeof home === 'string') || home === null) && ((piece != null && piece instanceof <any>UserPreferences) || piece === null) && ((modelName != null && (modelName.constructor != null && modelName.constructor["__interfaces"] != null && modelName.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || modelName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || preferences === null) && furnitureController === undefined && viewFactory === undefined && contentManager === undefined && undoSupport === undefined) {
            let __args = arguments;
            let modelName: any = __args[0];
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let home: any = null;
                let piece: any = null;
                let furnitureController: any = null;
                let undoSupport: any = null;
                super(preferences, viewFactory);
                if (this.home === undefined) { this.home = null; } 
                if (this.piece === undefined) { this.piece = null; } 
                if (this.modelName === undefined) { this.modelName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
                if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
                if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
                if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.modelSize === undefined) { this.modelSize = 0; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
                this.home = home;
                this.piece = piece;
                this.modelName = modelName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
                this.furnitureController = furnitureController;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
                this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
                this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
                this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
                this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
                this.setStepState(this.furnitureModelStepState);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
        } else if (((home != null && home instanceof <any>CatalogPieceOfFurniture) || home === null) && ((piece != null && piece instanceof <any>UserPreferences) || piece === null) && ((modelName != null && (modelName.constructor != null && modelName.constructor["__interfaces"] != null && modelName.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || modelName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || preferences === null) && furnitureController === undefined && viewFactory === undefined && contentManager === undefined && undoSupport === undefined) {
            let __args = arguments;
            let piece: any = __args[0];
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let home: any = null;
                let modelName: any = null;
                let furnitureController: any = null;
                let undoSupport: any = null;
                super(preferences, viewFactory);
                if (this.home === undefined) { this.home = null; } 
                if (this.piece === undefined) { this.piece = null; } 
                if (this.modelName === undefined) { this.modelName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
                if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
                if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
                if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.modelSize === undefined) { this.modelSize = 0; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
                this.home = home;
                this.piece = piece;
                this.modelName = modelName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
                this.furnitureController = furnitureController;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
                this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
                this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
                this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
                this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
                this.setStepState(this.furnitureModelStepState);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
        } else if (((home != null && home instanceof <any>UserPreferences) || home === null) && ((piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || piece === null) && ((modelName != null && (modelName.constructor != null && modelName.constructor["__interfaces"] != null && modelName.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || modelName === null) && preferences === undefined && furnitureController === undefined && viewFactory === undefined && contentManager === undefined && undoSupport === undefined) {
            let __args = arguments;
            let preferences: any = __args[0];
            let viewFactory: any = __args[1];
            let contentManager: any = __args[2];
            {
                let __args = arguments;
                let home: any = null;
                let piece: any = null;
                let modelName: any = null;
                let furnitureController: any = null;
                let undoSupport: any = null;
                super(preferences, viewFactory);
                if (this.home === undefined) { this.home = null; } 
                if (this.piece === undefined) { this.piece = null; } 
                if (this.modelName === undefined) { this.modelName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
                if (this.furnitureController === undefined) { this.furnitureController = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
                if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
                if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
                if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.modelSize === undefined) { this.modelSize = 0; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
                this.home = home;
                this.piece = piece;
                this.modelName = modelName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = preferences;
                this.furnitureController = furnitureController;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = viewFactory;
                this.undoSupport = undoSupport;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getLocalizedString(ImportedFurnitureWizardController, piece == null ? "importFurnitureWizard.title" : "modifyFurnitureWizard.title"));
                this.furnitureModelStepState = new ImportedFurnitureWizardController.FurnitureModelStepState(this);
                this.furnitureOrientationStepState = new ImportedFurnitureWizardController.FurnitureOrientationStepState(this);
                this.furnitureAttributesStepState = new ImportedFurnitureWizardController.FurnitureAttributesStepState(this);
                this.furnitureIconStepState = new ImportedFurnitureWizardController.FurnitureIconStepState(this);
                this.setStepState(this.furnitureModelStepState);
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.piece === undefined) { this.piece = null; } 
            if (this.modelName === undefined) { this.modelName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences = null; } 
            if (this.furnitureController === undefined) { this.furnitureController = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.furnitureModelStepState === undefined) { this.furnitureModelStepState = null; } 
            if (this.furnitureOrientationStepState === undefined) { this.furnitureOrientationStepState = null; } 
            if (this.furnitureAttributesStepState === undefined) { this.furnitureAttributesStepState = null; } 
            if (this.furnitureIconStepState === undefined) { this.furnitureIconStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.modelSize === undefined) { this.modelSize = 0; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.edgeColorMaterialHidden === undefined) { this.edgeColorMaterialHidden = false; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Imports piece in catalog and/or home and posts an undoable operation.
     */
    public finish() {
        let newPiece: CatalogPieceOfFurniture;
        const modelFlags: number = (this.isBackFaceShown() ? PieceOfFurniture.SHOW_BACK_FACE : 0) | (this.isEdgeColorMaterialHidden() ? PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL : 0);
        if (this.isDoorOrWindow()){
            newPiece = new CatalogDoorOrWindow(this.getName(), this.getIcon(), this.getModel(), this.getWidth(), this.getDepth(), this.getHeight(), this.getElevation(), this.isMovable(), 1, 0, [], this.getColor(), this.getModelRotation(), modelFlags, this.getModelSize(), this.getCreator(), this.getIconYaw(), this.getIconPitch(), this.getIconScale(), this.isProportional());
        } else {
            newPiece = new CatalogPieceOfFurniture(this.getName(), this.getIcon(), this.getModel(), this.getWidth(), this.getDepth(), this.getHeight(), this.getElevation(), this.isMovable(), this.getStaircaseCutOutShape(), this.getColor(), this.getModelRotation(), modelFlags, this.getModelSize(), this.getCreator(), this.getIconYaw(), this.getIconPitch(), this.getIconScale(), this.isProportional());
        }
        if (this.home != null){
            this.addPieceOfFurniture(this.furnitureController.createHomePieceOfFurniture(newPiece));
        }
        const catalog: FurnitureCatalog = this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences.getFurnitureCatalog();
        if (this.piece != null){
            catalog.delete(this.piece);
        }
        if (this.category != null){
            catalog.add(this.category, newPiece);
        }
    }

    /**
     * Controls new piece added to home.
     * Once added the furniture will be selected in view
     * and undo support will receive a new undoable edit.
     * @param {HomePieceOfFurniture} piece the piece of furniture to add.
     */
    public addPieceOfFurniture(piece: HomePieceOfFurniture) {
        const basePlanLocked: boolean = this.home.isBasePlanLocked();
        const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const pieceIndex: number = /* size */(<number>this.home.getFurniture().length);
        this.home.addPieceOfFurniture(piece, pieceIndex);
        this.home.setSelectedItems(/* asList */[piece]);
        if (!piece.isMovable() && basePlanLocked){
            this.home.setBasePlanLocked(false);
        }
        this.home.setAllLevelsSelection(false);
        if (this.undoSupport != null){
            const undoableEdit: javax.swing.undo.UndoableEdit = new ImportedFurnitureWizardController.PieceOfFurnitureImportationUndoableEdit(this.home, this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences, /* toArray */oldSelection.slice(0), basePlanLocked, allLevelsSelection, piece, pieceIndex);
            this.undoSupport.postEdit(undoableEdit);
        }
    }

    /**
     * Returns the content manager of this controller.
     * @return {Object}
     */
    public getContentManager(): ContentManager {
        return this.contentManager;
    }

    /**
     * Returns the current step state.
     * @return {ImportedFurnitureWizardController.ImportedFurnitureWizardStepState}
     */
    getStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return <ImportedFurnitureWizardController.ImportedFurnitureWizardStepState>super.getStepState();
    }

    /**
     * Returns the furniture choice step state.
     * @return {ImportedFurnitureWizardController.ImportedFurnitureWizardStepState}
     */
    getFurnitureModelStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureModelStepState;
    }

    /**
     * Returns the furniture orientation step state.
     * @return {ImportedFurnitureWizardController.ImportedFurnitureWizardStepState}
     */
    getFurnitureOrientationStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureOrientationStepState;
    }

    /**
     * Returns the furniture attributes step state.
     * @return {ImportedFurnitureWizardController.ImportedFurnitureWizardStepState}
     */
    getFurnitureAttributesStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureAttributesStepState;
    }

    /**
     * Returns the furniture icon step state.
     * @return {ImportedFurnitureWizardController.ImportedFurnitureWizardStepState}
     */
    getFurnitureIconStepState(): ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        return this.furnitureIconStepState;
    }

    /**
     * Returns the unique wizard view used for all steps.
     * @return {Object}
     */
    getStepsView(): ImportedFurnitureWizardStepsView {
        if (this.stepsView == null){
            this.stepsView = this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_viewFactory.createImportedFurnitureWizardStepsView(this.piece, this.modelName, this.home != null, this.__com_eteks_sweethome3d_viewcontroller_ImportedFurnitureWizardController_preferences, this);
        }
        return this.stepsView;
    }

    /**
     * Switch in the wizard view to the given <code>step</code>.
     * @param {ImportedFurnitureWizardController.Step} step
     */
    setStep(step: ImportedFurnitureWizardController.Step) {
        if (step !== this.step){
            const oldStep: ImportedFurnitureWizardController.Step = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange(/* name */"STEP", oldStep, step);
        }
    }

    /**
     * Returns the current step in wizard view.
     * @return {ImportedFurnitureWizardController.Step}
     */
    public getStep(): ImportedFurnitureWizardController.Step {
        return this.step;
    }

    /**
     * Returns the model content of the imported piece.
     * @return {Object}
     */
    public getModel(): Content {
        return this.model;
    }

    /**
     * Sets the model content of the imported piece.
     * @param {Object} model
     */
    public setModel(model: Content) {
        if (model !== this.model){
            const oldModel: Content = this.model;
            this.model = model;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL", oldModel, model);
        }
    }

    /**
     * Returns <code>true</code> if imported piece back face should be shown.
     * @return {boolean}
     */
    public isBackFaceShown(): boolean {
        return this.backFaceShown;
    }

    /**
     * Sets whether imported piece back face should be shown.
     * @param {boolean} backFaceShown
     */
    public setBackFaceShown(backFaceShown: boolean) {
        if (backFaceShown !== this.backFaceShown){
            this.backFaceShown = backFaceShown;
            this.propertyChangeSupport.firePropertyChange(/* name */"BACK_FACE_SHOWN", !backFaceShown, backFaceShown);
        }
    }

    /**
     * Returns the model size of the imported piece.
     * @return {number}
     */
    public getModelSize(): number {
        return this.modelSize;
    }

    /**
     * Sets the model size of the content of the imported piece.
     * @param {number} modelSize
     */
    public setModelSize(modelSize: number) {
        if (modelSize !== this.modelSize){
            const oldModelSize: number = this.modelSize;
            this.modelSize = modelSize;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL_SIZE", oldModelSize, modelSize);
        }
    }

    /**
     * Returns the pitch angle of the imported piece model.
     * @return {float[][]}
     */
    public getModelRotation(): number[][] {
        return this.modelRotation;
    }

    /**
     * Sets the orientation pitch angle of the imported piece model.
     * @param {float[][]} modelRotation
     */
    public setModelRotation(modelRotation: number[][]) {
        if (modelRotation !== this.modelRotation){
            const oldModelRotation: number[][] = this.modelRotation;
            this.modelRotation = modelRotation;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL_ROTATION", oldModelRotation, modelRotation);
        }
    }

    /**
     * Returns <code>true</code> if edge color materials should be hidden.
     * @return {boolean}
     */
    public isEdgeColorMaterialHidden(): boolean {
        return this.edgeColorMaterialHidden;
    }

    /**
     * Sets whether edge color materials should be hidden or not.
     * @param {boolean} edgeColorMaterialHidden
     */
    public setEdgeColorMaterialHidden(edgeColorMaterialHidden: boolean) {
        if (edgeColorMaterialHidden !== this.edgeColorMaterialHidden){
            this.edgeColorMaterialHidden = edgeColorMaterialHidden;
            this.propertyChangeSupport.firePropertyChange(/* name */"EDGE_COLOR_MATERIAL_HIDDEN", !edgeColorMaterialHidden, edgeColorMaterialHidden);
        }
    }

    /**
     * Returns the name of the imported piece.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of the imported piece.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name){
            const oldName: string = this.name;
            this.name = name;
            if (this.propertyChangeSupport != null){
                this.propertyChangeSupport.firePropertyChange(/* name */"NAME", oldName, name);
            }
        }
    }

    /**
     * Returns the creator of the imported piece.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Sets the creator of the imported piece.
     * @param {string} creator
     */
    public setCreator(creator: string) {
        if (creator !== this.creator){
            const oldCreator: string = this.creator;
            this.creator = creator;
            if (this.propertyChangeSupport != null){
                this.propertyChangeSupport.firePropertyChange(/* name */"CREATOR", oldCreator, creator);
            }
        }
    }

    /**
     * Returns the width.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    public setWidth$float(width: number) {
        this.setWidth$float$boolean(width, false);
    }

    public setWidth$float$boolean(width: number, keepProportionalWidthUnchanged: boolean) {
        width = Math.fround(width);
        const adjustedWidth: number = Math.max(width, Math.fround(0.001));
        if (adjustedWidth === width || !keepProportionalWidthUnchanged){
            this.proportionalWidth = width;
        }
        if (adjustedWidth !== this.width){
            const oldWidth: number = this.width;
            this.width = adjustedWidth;
            this.propertyChangeSupport.firePropertyChange(/* name */"WIDTH", oldWidth, adjustedWidth);
        }
    }

    /**
     * Sets the width of the imported piece.
     * @param {number} width
     * @param {boolean} keepProportionalWidthUnchanged
     * @private
     */
    public setWidth(width?: any, keepProportionalWidthUnchanged?: any) {
        if (((typeof width === 'number') || width === null) && ((typeof keepProportionalWidthUnchanged === 'boolean') || keepProportionalWidthUnchanged === null)) {
            return <any>this.setWidth$float$boolean(width, keepProportionalWidthUnchanged);
        } else if (((typeof width === 'number') || width === null) && keepProportionalWidthUnchanged === undefined) {
            return <any>this.setWidth$float(width);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the depth of the imported piece.
     * @return {number}
     */
    public getDepth(): number {
        return this.depth;
    }

    public setDepth$float(depth: number) {
        this.setDepth$float$boolean(depth, false);
    }

    public setDepth$float$boolean(depth: number, keepProportionalDepthUnchanged: boolean) {
        depth = Math.fround(depth);
        const adjustedDepth: number = Math.max(depth, Math.fround(0.001));
        if (adjustedDepth === depth || !keepProportionalDepthUnchanged){
            this.proportionalDepth = depth;
        }
        if (adjustedDepth !== this.depth){
            const oldDepth: number = this.depth;
            this.depth = adjustedDepth;
            this.propertyChangeSupport.firePropertyChange(/* name */"DEPTH", oldDepth, adjustedDepth);
        }
    }

    /**
     * Sets the depth of the imported piece.
     * @param {number} depth
     * @param {boolean} keepProportionalDepthUnchanged
     * @private
     */
    public setDepth(depth?: any, keepProportionalDepthUnchanged?: any) {
        if (((typeof depth === 'number') || depth === null) && ((typeof keepProportionalDepthUnchanged === 'boolean') || keepProportionalDepthUnchanged === null)) {
            return <any>this.setDepth$float$boolean(depth, keepProportionalDepthUnchanged);
        } else if (((typeof depth === 'number') || depth === null) && keepProportionalDepthUnchanged === undefined) {
            return <any>this.setDepth$float(depth);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the height.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    public setHeight$float(height: number) {
        this.setHeight$float$boolean(height, false);
    }

    public setHeight$float$boolean(height: number, keepProportionalHeightUnchanged: boolean) {
        height = Math.fround(height);
        const adjustedHeight: number = Math.max(height, Math.fround(0.001));
        if (adjustedHeight === height || !keepProportionalHeightUnchanged){
            this.proportionalHeight = height;
        }
        if (adjustedHeight !== this.height){
            const oldHeight: number = this.height;
            this.height = adjustedHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, adjustedHeight);
        }
    }

    /**
     * Sets the size of the imported piece.
     * @param {number} height
     * @param {boolean} keepProportionalHeightUnchanged
     * @private
     */
    public setHeight(height?: any, keepProportionalHeightUnchanged?: any) {
        if (((typeof height === 'number') || height === null) && ((typeof keepProportionalHeightUnchanged === 'boolean') || keepProportionalHeightUnchanged === null)) {
            return <any>this.setHeight$float$boolean(height, keepProportionalHeightUnchanged);
        } else if (((typeof height === 'number') || height === null) && keepProportionalHeightUnchanged === undefined) {
            return <any>this.setHeight$float(height);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the elevation of the imported piece.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Sets the elevation of the imported piece.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        elevation = Math.fround(elevation);
        if (elevation !== this.elevation){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns <code>true</code> if imported piece is movable.
     * @return {boolean}
     */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Sets whether imported piece is movable.
     * @param {boolean} movable
     */
    public setMovable(movable: boolean) {
        if (movable !== this.movable){
            this.movable = movable;
            this.propertyChangeSupport.firePropertyChange(/* name */"MOVABLE", !movable, movable);
        }
    }

    /**
     * Returns <code>true</code> if imported piece is a door or a window.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /**
     * Sets whether imported piece is a door or a window.
     * @param {boolean} doorOrWindow
     */
    public setDoorOrWindow(doorOrWindow: boolean) {
        if (doorOrWindow !== this.doorOrWindow){
            this.doorOrWindow = doorOrWindow;
            this.propertyChangeSupport.firePropertyChange(/* name */"DOOR_OR_WINDOW", !doorOrWindow, doorOrWindow);
            if (doorOrWindow){
                this.setStaircaseCutOutShape(null);
                this.setMovable(false);
            }
        }
    }

    /**
     * Returns the shape used to cut out upper levels at its intersection with a staircase.
     * @return {string}
     */
    public getStaircaseCutOutShape(): string {
        return this.staircaseCutOutShape;
    }

    /**
     * Sets the shape used to cut out upper levels at its intersection with a staircase.
     * @param {string} staircaseCutOutShape
     */
    public setStaircaseCutOutShape(staircaseCutOutShape: string) {
        if (staircaseCutOutShape !== this.staircaseCutOutShape){
            const oldStaircaseCutOutShape: string = this.staircaseCutOutShape;
            this.staircaseCutOutShape = staircaseCutOutShape;
            if (this.propertyChangeSupport != null){
                this.propertyChangeSupport.firePropertyChange(/* name */"STAIRCASE_CUT_OUT_SHAPE", oldStaircaseCutOutShape, staircaseCutOutShape);
            }
            if (this.staircaseCutOutShape != null){
                this.setDoorOrWindow(false);
                this.setMovable(false);
            }
        }
    }

    /**
     * Returns the color of the imported piece.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the color of the imported piece.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the category of the imported piece.
     * @return {FurnitureCategory}
     */
    public getCategory(): FurnitureCategory {
        return this.category;
    }

    /**
     * Sets the category of the imported piece.
     * @param {FurnitureCategory} category
     */
    public setCategory(category: FurnitureCategory) {
        if (category !== this.category){
            const oldCategory: FurnitureCategory = this.category;
            this.category = category;
            this.propertyChangeSupport.firePropertyChange(/* name */"CATEGORY", oldCategory, category);
        }
    }

    /**
     * Returns the icon of the imported piece.
     * @return {Object}
     * @private
     */
    getIcon(): Content {
        return this.getStepsView().getIcon();
    }

    /**
     * Returns the yaw angle of the piece icon.
     * @return {number}
     */
    public getIconYaw(): number {
        return this.iconYaw;
    }

    /**
     * Sets the yaw angle of the piece icon.
     * @param {number} iconYaw
     */
    public setIconYaw(iconYaw: number) {
        iconYaw = Math.fround(iconYaw);
        if (iconYaw !== this.iconYaw){
            const oldIconYaw: number = this.iconYaw;
            this.iconYaw = iconYaw;
            this.propertyChangeSupport.firePropertyChange(/* name */"ICON_YAW", oldIconYaw, iconYaw);
        }
    }

    /**
     * Returns the pitch angle of the piece icon.
     * @return {number}
     */
    public getIconPitch(): number {
        return this.iconPitch;
    }

    /**
     * Sets the pitch angle of the piece icon.
     * @param {number} iconPitch
     */
    public setIconPitch(iconPitch: number) {
        iconPitch = Math.fround(iconPitch);
        if (iconPitch !== this.iconPitch){
            const oldIconPitch: number = this.iconPitch;
            this.iconPitch = iconPitch;
            this.propertyChangeSupport.firePropertyChange(/* name */"ICON_PITCH", oldIconPitch, iconPitch);
        }
    }

    /**
     * Returns the scale of the piece icon.
     * @return {number}
     */
    public getIconScale(): number {
        return this.iconScale;
    }

    /**
     * Sets the scale of the piece icon.
     * @param {number} iconScale
     */
    public setIconScale(iconScale: number) {
        iconScale = Math.fround(iconScale);
        if (iconScale !== this.iconScale){
            const oldIconScale: number = this.iconScale;
            this.iconScale = iconScale;
            this.propertyChangeSupport.firePropertyChange(/* name */"ICON_SCALE", oldIconScale, iconScale);
        }
    }

    /**
     * Returns <code>true</code> if piece proportions should be kept.
     * @return {boolean}
     */
    public isProportional(): boolean {
        return this.proportional;
    }

    /**
     * Sets whether piece proportions should be kept or not.
     * @param {boolean} proportional
     */
    public setProportional(proportional: boolean) {
        if (proportional !== this.proportional){
            this.proportional = proportional;
            this.propertyChangeSupport.firePropertyChange(/* name */"PROPORTIONAL", !proportional, proportional);
        }
    }

    /**
     * Returns <code>true</code> if piece name is valid.
     * @return {boolean}
     */
    public isPieceOfFurnitureNameValid(): boolean {
        return this.name != null && this.name.length > 0;
    }
}
ImportedFurnitureWizardController["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController";
ImportedFurnitureWizardController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace ImportedFurnitureWizardController {

    export enum Step {
        MODEL, ROTATION, ATTRIBUTES, ICON
    }

    /**
     * Undoable edit for piece importation. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class PieceOfFurnitureImportationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        piece: HomePieceOfFurniture;

        pieceIndex: number;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, piece: HomePieceOfFurniture, pieceIndex: number) {
            super(preferences, ImportedFurnitureWizardController, "undoImportFurnitureName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.piece === undefined) { this.piece = null; }
            if (this.pieceIndex === undefined) { this.pieceIndex = 0; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.piece = piece;
            this.pieceIndex = pieceIndex;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.deletePieceOfFurniture(this.piece);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
            this.home.setBasePlanLocked(this.oldBasePlanLocked);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.addPieceOfFurniture(this.piece, this.pieceIndex);
            this.home.setSelectedItems(/* asList */[this.piece]);
            if (!this.piece.isMovable() && this.oldBasePlanLocked){
                this.home.setBasePlanLocked(false);
            }
            this.home.setAllLevelsSelection(false);
        }
    }
    PieceOfFurnitureImportationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.PieceOfFurnitureImportationUndoableEdit";
    PieceOfFurnitureImportationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Step state superclass. All step state share the same step view,
     * that will display a different component depending on their class name.
     * @extends WizardController.WizardControllerStepState
     * @class
     */
    export abstract class ImportedFurnitureWizardStepState extends WizardController.WizardControllerStepState {
        public __parent: any;
        icon: string;

        public abstract getStep(): ImportedFurnitureWizardController.Step;

        /**
         * 
         */
        public enter() {
            this.__parent.setStep(this.getStep());
        }

        /**
         * 
         * @return {Object}
         */
        public getView(): View {
            return this.__parent.getStepsView();
        }

        /**
         * 
         * @return {string}
         */
        public getIcon(): string {
            return this.icon;
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
            this.icon = /* getResource */"resources/importedFurnitureWizard.png";
        }
    }
    ImportedFurnitureWizardStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.ImportedFurnitureWizardStepState";


    /**
     * Furniture model step state (first step).
     * @extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState
     * @class
     */
    export class FurnitureModelStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public __parent: any;
        modelChangeListener: PropertyChangeListener;

        /**
         * 
         */
        public enter() {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getModel() != null);
            this.__parent.addPropertyChangeListener("MODEL", this.modelChangeListener);
        }

        /**
         * 
         * @return {ImportedFurnitureWizardController.Step}
         */
        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.MODEL;
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getFurnitureOrientationStepState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.removePropertyChangeListener("MODEL", this.modelChangeListener);
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            this.modelChangeListener = new FurnitureModelStepState.FurnitureModelStepState$0(this);
        }
    }
    FurnitureModelStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureModelStepState";


    export namespace FurnitureModelStepState {

        export class FurnitureModelStepState$0 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.setNextStepEnabled(this.__parent.__parent.getModel() != null);
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }

    }


    /**
     * Furniture orientation step state (second step).
     * @extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState
     * @class
     */
    export class FurnitureOrientationStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public __parent: any;
        /**
         * 
         */
        public enter() {
            super.enter();
            this.setNextStepEnabled(true);
        }

        /**
         * 
         * @return {ImportedFurnitureWizardController.Step}
         */
        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ROTATION;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getFurnitureModelStepState());
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getFurnitureAttributesStepState());
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
        }
    }
    FurnitureOrientationStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureOrientationStepState";


    /**
     * Furniture attributes step state (third step).
     * @extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState
     * @class
     */
    export class FurnitureAttributesStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public __parent: any;
        widthChangeListener: PropertyChangeListener;

        depthChangeListener: PropertyChangeListener;

        heightChangeListener: PropertyChangeListener;

        nameAndCategoryChangeListener: PropertyChangeListener;

        /**
         * 
         */
        public enter() {
            super.enter();
            this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.addPropertyChangeListener("DEPTH", this.depthChangeListener);
            this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.addPropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.addPropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
            this.checkPieceOfFurnitureNameInCategory();
        }

        checkPieceOfFurnitureNameInCategory() {
            this.setNextStepEnabled(this.__parent.isPieceOfFurnitureNameValid());
        }

        /**
         * 
         * @return {ImportedFurnitureWizardController.Step}
         */
        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ATTRIBUTES;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getFurnitureOrientationStepState());
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getFurnitureIconStepState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.removePropertyChangeListener("DEPTH", this.depthChangeListener);
            this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.removePropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.removePropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            this.widthChangeListener = new FurnitureAttributesStepState.FurnitureAttributesStepState$0(this);
            this.depthChangeListener = new FurnitureAttributesStepState.FurnitureAttributesStepState$1(this);
            this.heightChangeListener = new FurnitureAttributesStepState.FurnitureAttributesStepState$2(this);
            this.nameAndCategoryChangeListener = new FurnitureAttributesStepState.FurnitureAttributesStepState$3(this);
        }
    }
    FurnitureAttributesStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureAttributesStepState";


    export namespace FurnitureAttributesStepState {

        export class FurnitureAttributesStepState$0 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                if (this.__parent.__parent.isProportional()){
                    this.__parent.__parent.removePropertyChangeListener("DEPTH", this.__parent.depthChangeListener);
                    this.__parent.__parent.removePropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
                    const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                    this.__parent.__parent.setDepth(Math.fround(this.__parent.__parent.proportionalDepth * ratio), true);
                    this.__parent.__parent.setHeight(Math.fround(this.__parent.__parent.proportionalHeight * ratio), true);
                    this.__parent.__parent.addPropertyChangeListener("DEPTH", this.__parent.depthChangeListener);
                    this.__parent.__parent.addPropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
                }
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class FurnitureAttributesStepState$1 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                if (this.__parent.__parent.isProportional()){
                    this.__parent.__parent.removePropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
                    this.__parent.__parent.removePropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
                    const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                    this.__parent.__parent.setWidth(Math.fround(this.__parent.__parent.proportionalWidth * ratio), true);
                    this.__parent.__parent.setHeight(Math.fround(this.__parent.__parent.proportionalHeight * ratio), true);
                    this.__parent.__parent.addPropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
                    this.__parent.__parent.addPropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
                }
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class FurnitureAttributesStepState$2 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                if (this.__parent.__parent.isProportional()){
                    this.__parent.__parent.removePropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
                    this.__parent.__parent.removePropertyChangeListener("DEPTH", this.__parent.depthChangeListener);
                    const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                    this.__parent.__parent.setWidth(Math.fround(this.__parent.__parent.proportionalWidth * ratio), true);
                    this.__parent.__parent.setDepth(Math.fround(this.__parent.__parent.proportionalDepth * ratio), true);
                    this.__parent.__parent.addPropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
                    this.__parent.__parent.addPropertyChangeListener("DEPTH", this.__parent.depthChangeListener);
                }
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class FurnitureAttributesStepState$3 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.checkPieceOfFurnitureNameInCategory();
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }

    }


    /**
     * Furniture icon step state (last step).
     * @extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState
     * @class
     */
    export class FurnitureIconStepState extends ImportedFurnitureWizardController.ImportedFurnitureWizardStepState {
        public __parent: any;
        /**
         * 
         */
        public enter() {
            super.enter();
            this.setLastStep(true);
            this.setNextStepEnabled(true);
        }

        /**
         * 
         * @return {ImportedFurnitureWizardController.Step}
         */
        public getStep(): ImportedFurnitureWizardController.Step {
            return ImportedFurnitureWizardController.Step.ICON;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getFurnitureAttributesStepState());
        }

        constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
        }
    }
    FurnitureIconStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedFurnitureWizardController.FurnitureIconStepState";

}


