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
 * Creates the controller of home furniture view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class HomeFurnitureController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ textureController: TextureChoiceController;

    /*private*/ modelMaterialsController: ModelMaterialsController;

    /*private*/ homeFurnitureView: DialogView;

    /*private*/ icon: Content;

    /*private*/ name: string;

    /*private*/ description: string;

    /*private*/ additionalProperties: any;

    /*private*/ priceEditable: boolean;

    /*private*/ price: Big;

    /*private*/ valueAddedTaxPercentageEditable: boolean;

    /*private*/ valueAddedTaxPercentage: Big;

    /*private*/ nameVisible: boolean;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ elevation: number;

    /*private*/ angleInDegrees: number;

    /*private*/ angle: number;

    /*private*/ rollAndPitchEditable: boolean;

    /*private*/ roll: number;

    /*private*/ pitch: number;

    /*private*/ horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis;

    /*private*/ width: number;

    /*private*/ proportionalWidth: number;

    /*private*/ depth: number;

    /*private*/ proportionalDepth: number;

    /*private*/ height: number;

    /*private*/ proportionalHeight: number;

    /*private*/ proportional: boolean;

    /*private*/ modelTransformations: Transformation[];

    /*private*/ modelPresetTransformationsNames: Array<string>;

    /*private*/ modelPresetTransformations: Array<Transformation[]>;

    /*private*/ color: number;

    /*private*/ paint: HomeFurnitureController.FurniturePaint;

    /*private*/ shininess: HomeFurnitureController.FurnitureShininess;

    /*private*/ visible: boolean;

    /*private*/ modelMirrored: boolean;

    /*private*/ basePlanItem: boolean;

    /*private*/ basePlanItemEnabled: boolean;

    /*private*/ lightPowerEditable: boolean;

    /*private*/ lightPower: number;

    /*private*/ resizable: boolean;

    /*private*/ deformable: boolean;

    /*private*/ widthDepthDeformable: boolean;

    /*private*/ texturable: boolean;

    /*private*/ visibleEditable: boolean;

    /*private*/ doorOrWindow: boolean;

    /*private*/ wallThickness: number;

    /*private*/ wallDistance: number;

    /*private*/ wallWidth: number;

    /*private*/ wallLeft: number;

    /*private*/ wallHeight: number;

    /*private*/ wallTop: number;

    /*private*/ sashes: Sash[];

    /** Java's Collections.emptyList() of the presets of an empty selection, which tells another message from an ArrayList's when it is indexed. */
    static readonly EMPTY_PRESETS: Array<Transformation[]> = [];

    public constructor(home?: any, preferences?: any, viewFactory?: any, contentManager?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.textureController === undefined) { this.textureController = null; } 
            if (this.modelMaterialsController === undefined) { this.modelMaterialsController = null; } 
            if (this.homeFurnitureView === undefined) { this.homeFurnitureView = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.additionalProperties === undefined) { this.additionalProperties = null; } 
            if (this.priceEditable === undefined) { this.priceEditable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentageEditable === undefined) { this.valueAddedTaxPercentageEditable = false; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = null; } 
            if (this.x === undefined) { this.x = null; } 
            if (this.y === undefined) { this.y = null; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.angleInDegrees === undefined) { this.angleInDegrees = null; } 
            if (this.angle === undefined) { this.angle = null; } 
            if (this.rollAndPitchEditable === undefined) { this.rollAndPitchEditable = false; } 
            if (this.roll === undefined) { this.roll = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.horizontalAxis === undefined) { this.horizontalAxis = null; } 
            if (this.width === undefined) { this.width = null; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = null; } 
            if (this.depth === undefined) { this.depth = null; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = null; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = null; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.modelPresetTransformationsNames === undefined) { this.modelPresetTransformationsNames = null; } 
            if (this.modelPresetTransformations === undefined) { this.modelPresetTransformations = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.paint === undefined) { this.paint = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.visible === undefined) { this.visible = null; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = null; } 
            if (this.basePlanItem === undefined) { this.basePlanItem = null; } 
            if (this.basePlanItemEnabled === undefined) { this.basePlanItemEnabled = false; } 
            if (this.lightPowerEditable === undefined) { this.lightPowerEditable = false; } 
            if (this.lightPower === undefined) { this.lightPower = null; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.visibleEditable === undefined) { this.visibleEditable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallWidth === undefined) { this.wallWidth = 0; } 
            if (this.wallLeft === undefined) { this.wallLeft = 0; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.wallTop === undefined) { this.wallTop = 0; } 
            if (this.sashes === undefined) { this.sashes = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.contentManager = contentManager;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.updateProperties();
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && contentManager instanceof <any>javax.swing.undo.UndoableEditSupport) || contentManager === null) && undoSupport === undefined) {
            let __args = arguments;
            let undoSupport: any = __args[3];
            {
                let __args = arguments;
                let contentManager: any = null;
                if (this.home === undefined) { this.home = null; } 
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.viewFactory === undefined) { this.viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.undoSupport === undefined) { this.undoSupport = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.textureController === undefined) { this.textureController = null; } 
                if (this.modelMaterialsController === undefined) { this.modelMaterialsController = null; } 
                if (this.homeFurnitureView === undefined) { this.homeFurnitureView = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.additionalProperties === undefined) { this.additionalProperties = null; } 
                if (this.priceEditable === undefined) { this.priceEditable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentageEditable === undefined) { this.valueAddedTaxPercentageEditable = false; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.nameVisible === undefined) { this.nameVisible = null; } 
                if (this.x === undefined) { this.x = null; } 
                if (this.y === undefined) { this.y = null; } 
                if (this.elevation === undefined) { this.elevation = null; } 
                if (this.angleInDegrees === undefined) { this.angleInDegrees = null; } 
                if (this.angle === undefined) { this.angle = null; } 
                if (this.rollAndPitchEditable === undefined) { this.rollAndPitchEditable = false; } 
                if (this.roll === undefined) { this.roll = null; } 
                if (this.pitch === undefined) { this.pitch = null; } 
                if (this.horizontalAxis === undefined) { this.horizontalAxis = null; } 
                if (this.width === undefined) { this.width = null; } 
                if (this.proportionalWidth === undefined) { this.proportionalWidth = null; } 
                if (this.depth === undefined) { this.depth = null; } 
                if (this.proportionalDepth === undefined) { this.proportionalDepth = null; } 
                if (this.height === undefined) { this.height = null; } 
                if (this.proportionalHeight === undefined) { this.proportionalHeight = null; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
                if (this.modelPresetTransformationsNames === undefined) { this.modelPresetTransformationsNames = null; } 
                if (this.modelPresetTransformations === undefined) { this.modelPresetTransformations = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.paint === undefined) { this.paint = null; } 
                if (this.shininess === undefined) { this.shininess = null; } 
                if (this.visible === undefined) { this.visible = null; } 
                if (this.modelMirrored === undefined) { this.modelMirrored = null; } 
                if (this.basePlanItem === undefined) { this.basePlanItem = null; } 
                if (this.basePlanItemEnabled === undefined) { this.basePlanItemEnabled = false; } 
                if (this.lightPowerEditable === undefined) { this.lightPowerEditable = false; } 
                if (this.lightPower === undefined) { this.lightPower = null; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.visibleEditable === undefined) { this.visibleEditable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                if (this.wallWidth === undefined) { this.wallWidth = 0; } 
                if (this.wallLeft === undefined) { this.wallLeft = 0; } 
                if (this.wallHeight === undefined) { this.wallHeight = 0; } 
                if (this.wallTop === undefined) { this.wallTop = 0; } 
                if (this.sashes === undefined) { this.sashes = null; } 
                this.home = home;
                this.preferences = preferences;
                this.viewFactory = viewFactory;
                this.contentManager = contentManager;
                this.undoSupport = undoSupport;
                this.propertyChangeSupport = new PropertyChangeSupport(this);
                this.updateProperties();
            }
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.textureController === undefined) { this.textureController = null; } 
            if (this.modelMaterialsController === undefined) { this.modelMaterialsController = null; } 
            if (this.homeFurnitureView === undefined) { this.homeFurnitureView = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.additionalProperties === undefined) { this.additionalProperties = null; } 
            if (this.priceEditable === undefined) { this.priceEditable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentageEditable === undefined) { this.valueAddedTaxPercentageEditable = false; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = null; } 
            if (this.x === undefined) { this.x = null; } 
            if (this.y === undefined) { this.y = null; } 
            if (this.elevation === undefined) { this.elevation = null; } 
            if (this.angleInDegrees === undefined) { this.angleInDegrees = null; } 
            if (this.angle === undefined) { this.angle = null; } 
            if (this.rollAndPitchEditable === undefined) { this.rollAndPitchEditable = false; } 
            if (this.roll === undefined) { this.roll = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            if (this.horizontalAxis === undefined) { this.horizontalAxis = null; } 
            if (this.width === undefined) { this.width = null; } 
            if (this.proportionalWidth === undefined) { this.proportionalWidth = null; } 
            if (this.depth === undefined) { this.depth = null; } 
            if (this.proportionalDepth === undefined) { this.proportionalDepth = null; } 
            if (this.height === undefined) { this.height = null; } 
            if (this.proportionalHeight === undefined) { this.proportionalHeight = null; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.modelPresetTransformationsNames === undefined) { this.modelPresetTransformationsNames = null; } 
            if (this.modelPresetTransformations === undefined) { this.modelPresetTransformations = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.paint === undefined) { this.paint = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.visible === undefined) { this.visible = null; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = null; } 
            if (this.basePlanItem === undefined) { this.basePlanItem = null; } 
            if (this.basePlanItemEnabled === undefined) { this.basePlanItemEnabled = false; } 
            if (this.lightPowerEditable === undefined) { this.lightPowerEditable = false; } 
            if (this.lightPower === undefined) { this.lightPower = null; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.visibleEditable === undefined) { this.visibleEditable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallWidth === undefined) { this.wallWidth = 0; } 
            if (this.wallLeft === undefined) { this.wallLeft = 0; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.wallTop === undefined) { this.wallTop = 0; } 
            if (this.sashes === undefined) { this.sashes = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the texture controller of the piece.
     * @return {TextureChoiceController}
     */
    public getTextureController(): TextureChoiceController {
        if (this.textureController == null){
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(HomeFurnitureController, "textureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.textureController.addPropertyChangeListener("TEXTURE", new HomeFurnitureController.HomeFurnitureController$0(this));
        }
        return this.textureController;
    }

    /**
     * Returns the model materials controller of the piece.
     * @return {ModelMaterialsController}
     */
    public getModelMaterialsController(): ModelMaterialsController {
        if (this.modelMaterialsController == null){
            this.modelMaterialsController = new ModelMaterialsController(this.preferences.getLocalizedString(HomeFurnitureController, "modelMaterialsTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.modelMaterialsController.addPropertyChangeListener("MATERIALS", new HomeFurnitureController.HomeFurnitureController$1(this));
            const sizeChangeListener: PropertyChangeListener = new HomeFurnitureController.HomeFurnitureController$2(this);
            this.addPropertyChangeListener("WIDTH", sizeChangeListener);
            this.addPropertyChangeListener("DEPTH", sizeChangeListener);
            this.addPropertyChangeListener("HEIGHT", sizeChangeListener);
            this.addPropertyChangeListener("MODEL_TRANSFORMATIONS", new HomeFurnitureController.HomeFurnitureController$3(this));
        }
        return this.modelMaterialsController;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.homeFurnitureView == null){
            this.homeFurnitureView = this.viewFactory.createHomeFurnitureView(this.preferences, this);
        }
        return this.homeFurnitureView;
    }

    /**
     * Returns the content manager associated to this controller.
     * @return {Object}
     */
    public getContentManager(): ContentManager {
        return this.contentManager;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.name()" because "property" is null'); // defect 433
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.name()" because "property" is null'); // defect 433
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from selected furniture in the home edited by this controller.
     */
    updateProperties() {
        const selectedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(this.home.getSelectedItems());
        const textureController: TextureChoiceController = this.getTextureController();
        const modelMaterialsController: ModelMaterialsController = this.getModelMaterialsController();
        if (/* isEmpty */(selectedFurniture.length == 0)){
            this.setIcon(null);
            this.setName(null);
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
            this.setWidth$java_lang_Float$boolean$boolean$boolean(null, true, false, false);
            this.setDepth$java_lang_Float$boolean$boolean$boolean(null, true, false, false);
            this.setHeight$java_lang_Float$boolean$boolean(null, true, false);
            this.setColor(null);
            if (textureController != null){
                textureController.setTexture(null);
            }
            if (modelMaterialsController != null){
                modelMaterialsController.setMaterials(null);
                modelMaterialsController.setModel(null);
                modelMaterialsController.setModelCreator(null);
            }
            this.setPaint(null);
            this.setModelTransformations$com_eteks_sweethome3d_model_Transformation_A(null);
            this.modelPresetTransformationsNames = /* emptyList */[];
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
            const firstPiece: HomePieceOfFurniture = /* get */selectedFurniture[0];
            let icon: Content = firstPiece.getIcon();
            if (icon != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (!/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(icon,/* get */selectedFurniture[i].getIcon()))){
                        icon = null;
                        break;
                    }
                };}
            }
            this.setIcon(icon);
            let name: string = firstPiece.getName();
            if (name != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (!(name === /* get */selectedFurniture[i].getName())){
                        name = null;
                        break;
                    }
                };}
            }
            this.setName(name);
            let nameVisible: boolean = firstPiece.isNameVisible();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (nameVisible !== /* get */selectedFurniture[i].isNameVisible()){
                    nameVisible = null;
                    break;
                }
            };}
            this.setNameVisible(nameVisible);
            let description: string = firstPiece.getDescription();
            if (description != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (!(description === /* get */selectedFurniture[i].getDescription())){
                        description = null;
                        break;
                    }
                };}
            }
            this.setDescription(description);
            if (/* size */(<number>selectedFurniture.length) === 1){
                const additionalProperties: Map<ObjectProperty, string | Content | null> = new Map();
                for (const property of this.home.getFurnitureAdditionalProperties()) {
                    const propertyName: string = property.getName();
                    if (property.isModifiable()){
                        HomeFurnitureController.putAdditionalProperty(additionalProperties, property,
                            firstPiece.isContentProperty(propertyName) ? firstPiece.getContentProperty(propertyName) : firstPiece.getProperty(propertyName));
                    }
                }
                this.setAdditionalProperties(additionalProperties.size > 0 ? additionalProperties : null);
            } else {
                this.setAdditionalProperties(null);
            }
            let priceEditable: boolean = this.preferences.getCurrency() != null;
            if (priceEditable){
                for(let i: number = 0; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (/* get */selectedFurniture[i] != null && /* get */selectedFurniture[i] instanceof <any>HomeFurnitureGroup){
                        priceEditable = false;
                        break;
                    }
                };}
            }
            this.priceEditable = priceEditable;
            if (priceEditable){
                let price: Big = firstPiece.getPrice();
                if (price != null){
                    for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                        if (!/* equals */((/* get */selectedFurniture[i].getPrice()) != null ? price.eq(/* get */selectedFurniture[i].getPrice()) : (price === (/* get */selectedFurniture[i].getPrice())))){
                            price = null;
                            break;
                        }
                    };}
                }
                this.setPrice(price, false);
                this.valueAddedTaxPercentageEditable = this.preferences.isValueAddedTaxEnabled();
                let valueAddedTaxPercentage: Big = firstPiece.getValueAddedTaxPercentage();
                if (valueAddedTaxPercentage != null){
                    for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                        if (!/* equals */((/* get */selectedFurniture[i].getValueAddedTaxPercentage()) != null ? valueAddedTaxPercentage.eq(/* get */selectedFurniture[i].getValueAddedTaxPercentage()) : (valueAddedTaxPercentage === (/* get */selectedFurniture[i].getValueAddedTaxPercentage())))){
                            valueAddedTaxPercentage = null;
                            break;
                        }
                    };}
                }
                this.setValueAddedTaxPercentage(valueAddedTaxPercentage);
            } else {
                this.setPrice(null, false);
                this.setValueAddedTaxPercentage(null);
                this.valueAddedTaxPercentageEditable = false;
            }
            let x: number = firstPiece.getX();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */x !== /* get */selectedFurniture[i].getX()){
                    x = null;
                    break;
                }
            };}
            this.setX(x);
            let y: number = firstPiece.getY();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */y !== /* get */selectedFurniture[i].getY()){
                    y = null;
                    break;
                }
            };}
            this.setY(y);
            let elevation: number = firstPiece.getElevation();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */elevation !== /* get */selectedFurniture[i].getElevation()){
                    elevation = null;
                    break;
                }
            };}
            this.setElevation(elevation);
            let basePlanItemEnabled: boolean = !firstPiece.isDoorOrWindow();
            for(let i: number = 1; !basePlanItemEnabled && i < /* size */(<number>selectedFurniture.length); i++) {{
                if (!/* get */selectedFurniture[i].isDoorOrWindow()){
                    basePlanItemEnabled = true;
                }
            };}
            this.basePlanItemEnabled = basePlanItemEnabled;
            let basePlanItem: boolean = !firstPiece.isMovable();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* booleanValue */basePlanItem !== !/* get */selectedFurniture[i].isMovable()){
                    basePlanItem = null;
                    break;
                }
            };}
            this.setBasePlanItem(basePlanItem);
            let angle: number = firstPiece.getAngle();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */angle !== /* get */selectedFurniture[i].getAngle()){
                    angle = null;
                    break;
                }
            };}
            this.setAngle(angle);
            let rollAndPitchEditable: boolean = true;
            for(let i: number = 0; rollAndPitchEditable && i < /* size */(<number>selectedFurniture.length); i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurniture[i];
                rollAndPitchEditable = piece.isHorizontallyRotatable() && piece.getStaircaseCutOutShape() == null;
            };}
            this.rollAndPitchEditable = rollAndPitchEditable;
            if (this.rollAndPitchEditable){
                let roll: number = firstPiece.getRoll();
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (/* floatValue */roll !== /* get */selectedFurniture[i].getRoll()){
                        roll = null;
                        break;
                    }
                };}
                this.setRoll(roll);
                let pitch: number = firstPiece.getPitch();
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (/* floatValue */pitch !== /* get */selectedFurniture[i].getPitch()){
                        pitch = null;
                        break;
                    }
                };}
                this.setPitch(pitch);
                if (roll == null && pitch == null || (roll != null && roll !== 0 && pitch != null && pitch !== 0) || (roll != null && roll === 0 && pitch != null && pitch === 0)){
                    this.setHorizontalAxis(null);
                } else if (roll == null && pitch != null && pitch === 0 || roll != null && roll !== 0){
                    this.setHorizontalAxis(HomeFurnitureController.FurnitureHorizontalAxis.ROLL);
                } else {
                    this.setHorizontalAxis(HomeFurnitureController.FurnitureHorizontalAxis.PITCH);
                }
            } else {
                this.setRoll(null);
                this.setPitch(null);
                this.setHorizontalAxis(null);
            }
            let width: number = firstPiece.getWidth();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */width !== /* get */selectedFurniture[i].getWidth()){
                    width = null;
                    break;
                }
            };}
            this.setWidth$java_lang_Float$boolean$boolean$boolean(width, true, false, false);
            let depth: number = firstPiece.getDepth();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */depth !== /* get */selectedFurniture[i].getDepth()){
                    depth = null;
                    break;
                }
            };}
            this.setDepth$java_lang_Float$boolean$boolean$boolean(depth, true, false, false);
            let height: number = firstPiece.getHeight();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* floatValue */height !== /* get */selectedFurniture[i].getHeight()){
                    height = null;
                    break;
                }
            };}
            this.setHeight$java_lang_Float$boolean$boolean(height, true, false);
            const selectedFurnitureWithoutGroups: Array<HomePieceOfFurniture> = this.getFurnitureWithoutGroups(selectedFurniture);
            const firstPieceExceptGroup: HomePieceOfFurniture = /* get */selectedFurnitureWithoutGroups[0];
            let color: number = firstPieceExceptGroup.getColor();
            if (color != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurnitureWithoutGroups.length); i++) {{
                    if (!(color === /* get */selectedFurnitureWithoutGroups[i].getColor())){
                        color = null;
                        break;
                    }
                };}
            }
            this.setColor(color);
            let texture: HomeTexture = firstPieceExceptGroup.getTexture();
            if (texture != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurnitureWithoutGroups.length); i++) {{
                    if (!texture.equals(/* get */selectedFurnitureWithoutGroups[i].getTexture())){
                        texture = null;
                        break;
                    }
                };}
            }
            if (textureController != null){
                textureController.setTexture(texture);
            }
            let modelMaterials: HomeMaterial[] = firstPieceExceptGroup.getModelMaterials();
            let model: Content = firstPieceExceptGroup.getModel();
            let creator: string = firstPieceExceptGroup.getCreator();
            if (model != null){
                for(let i: number = 1; i < /* size */(<number>selectedFurnitureWithoutGroups.length); i++) {{
                    const piece: HomePieceOfFurniture = /* get */selectedFurnitureWithoutGroups[i];
                    if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(modelMaterials, piece.getModelMaterials()) || model !== piece.getModel()){
                        modelMaterials = null;
                        model = null;
                        creator = null;
                        break;
                    }
                };}
            }
            if (modelMaterialsController != null){
                modelMaterialsController.setMaterials(modelMaterials);
                modelMaterialsController.setModel(model);
                modelMaterialsController.setModelCreator(creator);
                modelMaterialsController.setModelSize(firstPieceExceptGroup.getWidth(), firstPieceExceptGroup.getDepth(), firstPieceExceptGroup.getHeight());
                modelMaterialsController.setModelRotation(firstPieceExceptGroup.getModelRotation());
                modelMaterialsController.setModelTransformations(firstPieceExceptGroup.getModelTransformations());
                modelMaterialsController.setModelFlags(firstPieceExceptGroup.getModelFlags());
            }
            let defaultColorsAndTextures: boolean = true;
            for(let i: number = 0; i < /* size */(<number>selectedFurnitureWithoutGroups.length); i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurnitureWithoutGroups[i];
                if (piece.getColor() != null || piece.getTexture() != null || piece.getModelMaterials() != null){
                    defaultColorsAndTextures = false;
                    break;
                }
            };}
            if (color != null){
                this.setPaint(HomeFurnitureController.FurniturePaint.COLORED);
            } else if (texture != null){
                this.setPaint(HomeFurnitureController.FurniturePaint.TEXTURED);
            } else if (modelMaterials != null){
                this.setPaint(HomeFurnitureController.FurniturePaint.MODEL_MATERIALS);
            } else if (defaultColorsAndTextures){
                this.setPaint(HomeFurnitureController.FurniturePaint.DEFAULT);
            } else {
                this.setPaint(null);
            }
            let modelTransformations: Transformation[] = firstPiece.getModelTransformations();
            if (/* size */(<number>selectedFurniture.length) !== 1 || (firstPiece != null && firstPiece instanceof <any>HomeFurnitureGroup)){
                modelTransformations = null;
            } else {
                if (modelTransformations == null){
                    modelTransformations = [];
                }
                if (firstPiece != null && firstPiece instanceof <any>HomeDoorOrWindow){
                    const editedDoorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>firstPiece;
                    this.doorOrWindow = true;
                    this.wallThickness = editedDoorOrWindow.getWallThickness();
                    this.wallDistance = editedDoorOrWindow.getWallDistance();
                    this.wallWidth = editedDoorOrWindow.getWallWidth();
                    this.wallLeft = editedDoorOrWindow.getWallLeft();
                    this.wallHeight = editedDoorOrWindow.getWallHeight();
                    this.wallTop = editedDoorOrWindow.getWallTop();
                    this.sashes = editedDoorOrWindow.getSashes();
                }
            }
            this.setModelTransformations$com_eteks_sweethome3d_model_Transformation_A(modelTransformations);
            this.modelPresetTransformationsNames = <any>([]);
            this.modelPresetTransformations = <any>([]);
            if (/* size */(<number>selectedFurniture.length) === 1 && !(firstPiece != null && firstPiece instanceof <any>HomeFurnitureGroup) && firstPiece.getCatalogId() != null){
                const catalogPiece: CatalogPieceOfFurniture = this.preferences.getFurnitureCatalog().getPieceOfFurnitureWithId(firstPiece.getCatalogId());
                if (catalogPiece != null){
                    let i: number = 1;
                    for(let presetTransformationsName: string = catalogPiece.getProperty("modelPresetTransformationsName_" + i); presetTransformationsName != null; presetTransformationsName = catalogPiece.getProperty("modelPresetTransformationsName_" + ++i)) {{
                        const presetTransformations: string = catalogPiece.getProperty("modelPresetTransformations_" + i);
                        if (presetTransformations != null){
                            const strings: string[] = JavaString.trim(presetTransformations).split(/[ \t\n\x0B\f\r]+/); // String.trim and the regex \s of Java (defect 430)
                            if (strings.length % 13 === 0){
                                const transformations: Transformation[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })((strings.length / 13|0));
                                try {
                                    for(let j: number = 0; j < strings.length; j += 12) {{
                                        const transformationName: string = strings[j++];
                                        const matrix: number[][] = [[Float.parseFloat(strings[j + 0]), Float.parseFloat(strings[j + 1]), Float.parseFloat(strings[j + 2]), Float.parseFloat(strings[j + 3])], [Float.parseFloat(strings[j + 4]), Float.parseFloat(strings[j + 5]), Float.parseFloat(strings[j + 6]), Float.parseFloat(strings[j + 7])], [Float.parseFloat(strings[j + 8]), Float.parseFloat(strings[j + 9]), Float.parseFloat(strings[j + 10]), Float.parseFloat(strings[j + 11])]];
                                        transformations[(j / 13|0)] = new Transformation(transformationName, matrix);
                                    };}
                                    /* add */(this.modelPresetTransformationsNames.push(presetTransformationsName)>0);
                                    /* add */(this.modelPresetTransformations.push(transformations)>0);
                                } catch(ex) {
                                    // Java catches a NumberFormatException only and prints it with System.out (its toString: the class and the message)
                                    if (!(ex instanceof NumberFormatException)) {
                                        throw ex;
                                    }
                                    console.info("Invalid value in preset transformations matrices for " + firstPiece.getCatalogId() + "\n" + "java.lang.NumberFormatException: " + ex.message);
                                }
                            }
                        }
                    };}
                }
            }
            const firstPieceShininess: number = firstPieceExceptGroup.getShininess();
            let shininess: HomeFurnitureController.FurnitureShininess = firstPieceShininess == null ? HomeFurnitureController.FurnitureShininess.DEFAULT : (/* floatValue */firstPieceShininess === 0 ? HomeFurnitureController.FurnitureShininess.MATT : HomeFurnitureController.FurnitureShininess.SHINY);
            for(let i: number = 1; i < /* size */(<number>selectedFurnitureWithoutGroups.length); i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurnitureWithoutGroups[i];
                if (firstPieceShininess !== piece.getShininess() || (firstPieceShininess != null && !(firstPieceShininess === piece.getShininess()))){
                    shininess = null;
                    break;
                }
            };}
            this.setShininess(shininess);
            let visibleEditable: boolean = true;
            const homeFurniture: Array<HomePieceOfFurniture> = this.home.getFurniture();
            for(let index = 0; index < selectedFurniture.length; index++) {
                let piece = selectedFurniture[index];
                {
                    if (!/* contains */(homeFurniture.indexOf(<any>(piece)) >= 0)){
                        visibleEditable = false;
                        break;
                    }
                }
            }
            this.visibleEditable = visibleEditable;
            if (visibleEditable){
                let visible: boolean = firstPiece.isVisible();
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (visible !== /* get */selectedFurniture[i].isVisible()){
                        visible = null;
                        break;
                    }
                };}
                this.setVisible(visible);
            } else {
                this.setVisible(null);
            }
            let modelMirrored: boolean = firstPiece.isModelMirrored();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (modelMirrored !== /* get */selectedFurniture[i].isModelMirrored()){
                    modelMirrored = null;
                    break;
                }
            };}
            this.setModelMirrored(modelMirrored);
            let lightPowerEditable: boolean = (firstPiece != null && firstPiece instanceof <any>HomeLight);
            for(let i: number = 1; lightPowerEditable && i < /* size */(<number>selectedFurniture.length); i++) {{
                lightPowerEditable = (/* get */selectedFurniture[i] != null && /* get */selectedFurniture[i] instanceof <any>HomeLight);
            };}
            this.lightPowerEditable = lightPowerEditable;
            if (lightPowerEditable){
                let lightPower: number = (<HomeLight>firstPiece).getPower();
                for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                    if (/* floatValue */lightPower !== (<HomeLight>/* get */selectedFurniture[i]).getPower()){
                        lightPower = null;
                        break;
                    }
                };}
                this.setLightPower(lightPower);
            } else {
                this.setLightPower(null);
            }
            let resizable: boolean = firstPiece.isResizable();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* booleanValue */resizable !== /* get */selectedFurniture[i].isResizable()){
                    resizable = null;
                    break;
                }
            };}
            this.setResizable(resizable != null && /* booleanValue */resizable);
            let deformable: boolean = true;
            for(let i: number = 0; deformable && i < /* size */(<number>selectedFurniture.length); i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurniture[i];
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    {
                        let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                        for(let index = 0; index < array.length; index++) {
                            let childPiece = array[index];
                            {
                                if (!childPiece.isDeformable() || childPiece.isHorizontallyRotated() || childPiece.getModelTransformations() != null){
                                    deformable = false;
                                    break;
                                }
                            }
                        }
                    }
                } else {
                    deformable = piece.isDeformable() && piece.getModelTransformations() == null;
                }
            };}
            this.setDeformable(deformable);
            if (!this.isDeformable()){
                this.setProportional(true);
            }
            this.widthDepthDeformable = true;
            for(let i: number = 0; this.widthDepthDeformable && i < /* size */(<number>selectedFurniture.length); i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurniture[i];
                this.widthDepthDeformable = piece.isWidthDepthDeformable();
            };}
            let texturable: boolean = firstPiece.isTexturable();
            for(let i: number = 1; i < /* size */(<number>selectedFurniture.length); i++) {{
                if (/* booleanValue */texturable !== /* get */selectedFurniture[i].isTexturable()){
                    texturable = null;
                    break;
                }
            };}
            this.setTexturable(texturable == null || /* booleanValue */texturable);
        }
    }

    /**
     * Returns all the pieces of the given <code>furniture</code> list except groups.
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    getFurnitureWithoutGroups(furniture: Array<HomePieceOfFurniture>): Array<HomePieceOfFurniture> {
        const pieces: Array<HomePieceOfFurniture> = <any>([]);
        for(let index = 0; index < furniture.length; index++) {
            let piece = furniture[index];
            {
                if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    /* addAll */((l1, l2) => l1.push.apply(l1, l2))(pieces, this.getFurnitureWithoutGroups((<HomeFurnitureGroup>piece).getFurniture()));
                } else {
                    /* add */(pieces.push(piece)>0);
                }
            }
        }
        return pieces;
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is editable.
     * Depending on whether a property is editable or not, the view associated to this controller
     * may render it differently.
     * @param {string} property
     * @return {boolean}
     */
    public isPropertyEditable(property: any): boolean {
        if (property == null) {
            // the switch on an enum reads its ordinal (defect 433)
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController$Property.ordinal()" because "property" is null');
        }
        switch((property)) {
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

    /**
     * Sets the edited icon.
     * @param {Object} icon
     * @private
     */
    setIcon(icon: Content) {
        if (icon !== this.icon){
            const oldIcon: Content = this.icon;
            this.icon = icon;
            this.propertyChangeSupport.firePropertyChange(/* name */"ICON", oldIcon, icon);
        }
    }

    /**
     * Returns the edited icon.
     * @return {Object}
     */
    public getIcon(): Content {
        return this.icon;
    }

    /**
     * Sets the edited name.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name){
            const oldName: string = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns the edited name.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets whether furniture name is visible or not.
     * @param {boolean} nameVisible
     */
    public setNameVisible(nameVisible: boolean) {
        if (nameVisible !== this.nameVisible){
            const oldNameVisible: boolean = this.nameVisible;
            this.nameVisible = nameVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAME_VISIBLE", oldNameVisible, nameVisible);
        }
    }

    /**
     * Returns whether furniture name should be drawn or not.
     * @return {boolean}
     */
    public getNameVisible(): boolean {
        return this.nameVisible;
    }

    /**
     * Sets the edited description.
     * @param {string} description
     */
    public setDescription(description: string) {
        if (description !== this.description){
            const oldDescription: string = this.description;
            this.description = description;
            this.propertyChangeSupport.firePropertyChange(/* name */"DESCRIPTION", oldDescription, description);
        }
    }

    /**
     * Returns the edited description.
     * @return {string}
     */
    public getDescription(): string {
        return this.description;
    }

    /**
     * Sets additional edited properties.
     * @param {Object} additionalProperties
     */
    public setAdditionalProperties(additionalProperties: any) {
        if (additionalProperties !== this.additionalProperties && (additionalProperties == null || !HomeFurnitureController.additionalPropertiesEqual(additionalProperties, this.additionalProperties))){
            const oldAdditionalProperties: any = this.additionalProperties;
            this.additionalProperties = additionalProperties != null ? HomeFurnitureController.copyOf(additionalProperties) : null;
            this.propertyChangeSupport.firePropertyChange(/* name */"ADDITIONAL_PROPERTIES", oldAdditionalProperties, additionalProperties);
        }
    }

    /**
     * LinkedHashMap.put with an ObjectProperty key, equal to another by its name: a key equal to one already in the map replaces its value and keeps its place.
     * @private
     */
    static putAdditionalProperty(map: Map<ObjectProperty, string | Content | null>, key: ObjectProperty, value: string | Content | null) {
        let existingKey: ObjectProperty | null = null;
        map.forEach((_value, other) => {
            if (existingKey == null && other.equals(key)) {
                existingKey = other;
            }
        });
        map.set(existingKey != null ? existingKey : key, value);
    }

    /**
     * Returns a copy of <code>map</code>, as <code>new LinkedHashMap(map)</code> is.
     * @private
     */
    static copyOf<K, V>(map: Map<K, V>): Map<K, V> {
        const copy = new Map<K, V>();
        map.forEach((value, key) => {
            copy.set(key, value);
        });
        return copy;
    }

    /**
     * Returns <code>map1.equals(map2)</code> of Java's AbstractMap: the same entries, whatever their order; the keys are compared with ObjectProperty.equals, the values
     * with String.equals or Content.equals; a null <code>map2</code> is not equal to a map.
     * @private
     */
    static additionalPropertiesEqual(map1: Map<ObjectProperty, string | Content | null>, map2: Map<ObjectProperty, string | Content | null> | null): boolean {
        if (map2 == null || map1.size !== map2.size) {
            return false;
        }
        let equal = true;
        map1.forEach((value, key) => {
            let found = false;
            map2.forEach((otherValue, otherKey) => {
                if (!found && key.equals(otherKey)) {
                    found = true;
                    if (value == null ? otherValue != null : !(value === otherValue || (typeof value === "object" && (<{ equals(other: unknown): boolean }><unknown>value).equals(otherValue)))) {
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
     * Returns the entries of <code>map</code> in the order Java's <code>HashMap&lt;String, ...&gt;</code> iterates them after the puts of the entries in the order of
     * the map: by bucket of its table (16, doubled while the entries outnumber three quarters of it), a bucket in the order its entries came. A bucket of 8 names or more,
     * which Java may treeify, is not reproduced (defect 436).
     * @private
     */
    static inJavaHashMapOrder<V>(map: Map<string | null, V>): Array<[string | null, V]> {
        let capacity = 16;
        while (map.size > capacity * 0.75) {
            capacity *= 2;
        }
        const entries: Array<{ entry: [string | null, V], bucket: number, index: number }> = [];
        map.forEach((value, name) => {
            const hash: number = name === null ? 0 : JavaString.hashCode(name);
            entries.push({ entry: [name, value], bucket: (capacity - 1) & (hash ^ (hash >>> 16)), index: entries.length });
        });
        return entries.sort((a, b) => a.bucket - b.bucket || a.index - b.index).map((e) => e.entry);
    }

    /**
     * Returns additional edited properties.
     * @return {Object}
     */
    public getAdditionalProperties(): any {
        return this.additionalProperties;
    }

    public setPrice(price: Big, updateCurrencyAndValueAddedTaxPercentage: boolean = true) {
        if (price !== this.price && (price == null || !/* equals */((this.price) != null ? price.eq(this.price) : (price === (this.price))))){
            const oldPrice: Big = this.price;
            this.price = price;
            this.propertyChangeSupport.firePropertyChange(/* name */"PRICE", oldPrice, price);
            if (updateCurrencyAndValueAddedTaxPercentage){
                if (price != null && this.isValueAddedTaxPercentageEditable() && this.getValueAddedTaxPercentage() == null && /* size */(<number>Home.getFurnitureSubList(this.home.getSelectedItems()).length) === 1){
                    this.setValueAddedTaxPercentage(this.preferences.getDefaultValueAddedTaxPercentage());
                }
            }
        }
    }

    /**
     * Returns the edited price.
     * @return {Big}
     */
    public getPrice(): Big {
        return this.price;
    }

    /**
     * Returns whether the price can be edited or not.
     * @return {boolean}
     */
    public isPriceEditable(): boolean {
        return this.priceEditable;
    }

    /**
     * Sets the edited Value Added Tax percentage.
     * @param {Big} valueAddedTaxPercentage
     */
    public setValueAddedTaxPercentage(valueAddedTaxPercentage: Big) {
        if (valueAddedTaxPercentage !== this.valueAddedTaxPercentage && (valueAddedTaxPercentage == null || !/* equals */((this.valueAddedTaxPercentage) != null ? valueAddedTaxPercentage.eq(this.valueAddedTaxPercentage) : (valueAddedTaxPercentage === (this.valueAddedTaxPercentage))))){
            const oldValueAddedTaxPercentage: Big = this.valueAddedTaxPercentage;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.propertyChangeSupport.firePropertyChange(/* name */"VALUE_ADDED_TAX_PERCENTAGE", oldValueAddedTaxPercentage, valueAddedTaxPercentage);
        }
    }

    /**
     * Returns edited Value Added Tax percentage.
     * @return {Big}
     */
    public getValueAddedTaxPercentage(): Big {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Returns whether the Value Added Tax percentage can be edited or not.
     * @return {boolean}
     */
    public isValueAddedTaxPercentageEditable(): boolean {
        return this.valueAddedTaxPercentageEditable;
    }

    /**
     * Sets the edited abscissa.
     * @param {number} x
     */
    public setX(x: number) {
        if (x != null) {
            x = Math.fround(x); // a Java Float (defect 425)
        }
        if (!Object.is(x, this.x)){
            const oldX: number = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the edited abscissa.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the edited ordinate.
     * @param {number} y
     */
    public setY(y: number) {
        if (y != null) {
            y = Math.fround(y); // a Java Float (defect 425)
        }
        if (!Object.is(y, this.y)){
            const oldY: number = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the edited ordinate.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the edited elevation.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation != null) {
            elevation = Math.fround(elevation); // a Java Float (defect 425)
        }
        if (!Object.is(elevation, this.elevation)){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns the edited elevation.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    public setAngleInDegrees(angleInDegrees: number, updateAngle: boolean = true) {
        if (angleInDegrees !== this.angleInDegrees){
            const oldAngleInDegrees: number = this.angleInDegrees;
            this.angleInDegrees = angleInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"ANGLE_IN_DEGREES", oldAngleInDegrees, angleInDegrees);
            if (updateAngle){
                if (this.angleInDegrees == null){
                    this.setAngle(null, false);
                } else {
                    this.setAngle(Math.fround(Math.toRadians(this.angleInDegrees)), false); // new Float(Math.toRadians(...)), the bridge of Java's constant (item 6, no witness: V3-T6-1)
                }
            }
        }
    }

    /**
     * Returns the edited angle in degrees.
     * @return {number}
     */
    public getAngleInDegrees(): number {
        return this.angleInDegrees;
    }

    public setAngle(angle: number, updateAngleInDegrees: boolean = true) {
        if (angle != null) {
            angle = Math.fround(angle); // a Java Float (defect 425)
        }
        if (!Object.is(angle, this.angle)){
            const oldAngle: number = this.angle;
            this.angle = angle;
            this.propertyChangeSupport.firePropertyChange(/* name */"ANGLE", oldAngle, angle);
            if (updateAngleInDegrees){
                if (angle == null){
                    this.setAngleInDegrees(null, false);
                } else {
                    this.setAngleInDegrees(HomeFurnitureController.degreesOf(angle), false);
                }
            }
        }
    }

    /**
     * Returns Java's <code>(int)(Math.round(Math.toDegrees(angle)) + 360) % 360</code> (HFC:1128): <code>Math.round(double)</code> is a long, NaN
     * rounds to 0 and a value out of the long range saturates, and the int cast keeps the low 32 bits of the sum.
     * @param {number} angle
     * @return {number}
     * @private
     */
    static degreesOf(angle: number): number {
        const rounded: number = Math.round(Math.toDegrees(angle));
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
     * @return {number}
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Returns whether roll and pitch angles can be edited.
     * @return {boolean}
     */
    public isRollAndPitchEditable(): boolean {
        return this.rollAndPitchEditable;
    }

    /**
     * Sets the edited roll angle in radians.
     * @param {number} roll
     */
    public setRoll(roll: number) {
        if (roll != null) {
            roll = Math.fround(roll); // a Java Float (defect 425)
        }
        if (!Object.is(roll, this.roll)){
            const oldRoll: number = this.roll;
            this.roll = roll;
            this.propertyChangeSupport.firePropertyChange(/* name */"ROLL", oldRoll, roll);
        }
    }

    /**
     * Returns the edited roll angle in radians.
     * @return {number}
     */
    public getRoll(): number {
        return this.roll;
    }

    /**
     * Sets the edited pitch in radians.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch != null) {
            pitch = Math.fround(pitch); // a Java Float (defect 425)
        }
        if (!Object.is(pitch, this.pitch)){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the edited pitch in radians.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the edited horizontal axis.
     * @param {HomeFurnitureController.FurnitureHorizontalAxis} horizontalAxis
     */
    public setHorizontalAxis(horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis) {
        if (horizontalAxis !== this.horizontalAxis){
            const oldAxis: HomeFurnitureController.FurnitureHorizontalAxis = this.horizontalAxis;
            this.horizontalAxis = horizontalAxis;
            this.propertyChangeSupport.firePropertyChange(/* name */"HORIZONTAL_AXIS", oldAxis, horizontalAxis);
        }
    }

    /**
     * Returns the edited horizontal axis.
     * @return {HomeFurnitureController.FurnitureHorizontalAxis}
     */
    public getHorizontalAxis(): HomeFurnitureController.FurnitureHorizontalAxis {
        return this.horizontalAxis;
    }

    /**
     * Returns <code>true</code> if base plan item is an enabled property.
     * @return {boolean}
     */
    public isBasePlanItemEnabled(): boolean {
        return this.basePlanItemEnabled;
    }

    /**
     * Returns <code>true</code> if base plan item is an enabled property.
     * @deprecated the method is wrongly named and should be replaced by <code>isBasePlanItemEnabled</code>.
     * @return {boolean}
     */
    public isBasePlanItemEditable(): boolean {
        return this.basePlanItemEnabled;
    }

    /**
     * Sets whether furniture is a base plan item or not.
     * @param {boolean} basePlanItem
     */
    public setBasePlanItem(basePlanItem: boolean) {
        if (basePlanItem !== this.basePlanItem){
            const oldMovable: boolean = this.basePlanItem;
            this.basePlanItem = basePlanItem;
            this.propertyChangeSupport.firePropertyChange(/* name */"BASE_PLAN_ITEM", oldMovable, basePlanItem);
        }
    }

    /**
     * Returns whether furniture is a base plan item or not.
     * @return {boolean}
     */
    public getBasePlanItem(): boolean {
        return this.basePlanItem;
    }

    public setWidth$java_lang_Float(width: number) {
        this.setWidth$java_lang_Float$boolean$boolean$boolean(width, false, this.isProportional() || !this.widthDepthDeformable, this.isProportional());
    }

    public setWidth$java_lang_Float$boolean$boolean$boolean(width: number, keepProportionalWidthUnchanged: boolean, updateDepth: boolean, updateHeight: boolean) {
        if (width != null) {
            width = Math.fround(width); // a Java Float (defect 425)
        }
        const adjustedWidth: number = width != null ? Math.max(width, Math.fround(0.001)) : null;
        if (adjustedWidth === width || adjustedWidth != null && Object.is(adjustedWidth, width) || !keepProportionalWidthUnchanged){
            this.proportionalWidth = width;
        }
        if (adjustedWidth == null && this.width != null || adjustedWidth != null && !Object.is(adjustedWidth, this.width)){
            const oldWidth: number = this.width;
            this.width = adjustedWidth;
            this.propertyChangeSupport.firePropertyChange(/* name */"WIDTH", oldWidth, adjustedWidth);
            if (oldWidth != null && adjustedWidth != null){
                const ratio: number = Math.fround(adjustedWidth / oldWidth); // a Java float (defect 426)
                if (updateDepth && this.proportionalDepth != null){
                    this.setDepth$java_lang_Float$boolean$boolean$boolean(Math.fround(this.proportionalDepth * ratio), true, false, false);
                }
                if (updateHeight && this.proportionalHeight != null){
                    this.setHeight$java_lang_Float$boolean$boolean(Math.fround(this.proportionalHeight * ratio), true, false);
                }
            } else {
                if (updateDepth){
                    this.setDepth$java_lang_Float$boolean$boolean$boolean(null, false, false, false);
                }
                if (updateHeight){
                    this.setHeight$java_lang_Float$boolean$boolean(null, false, false);
                }
            }
        }
    }

    public setWidth(width?: any, keepProportionalWidthUnchanged?: any, updateDepth?: any, updateHeight?: any) {
        if (((typeof width === 'number') || width === null) && ((typeof keepProportionalWidthUnchanged === 'boolean') || keepProportionalWidthUnchanged === null) && ((typeof updateDepth === 'boolean') || updateDepth === null) && ((typeof updateHeight === 'boolean') || updateHeight === null)) {
            return <any>this.setWidth$java_lang_Float$boolean$boolean$boolean(width, keepProportionalWidthUnchanged, updateDepth, updateHeight);
        } else if (((typeof width === 'number') || width === null) && keepProportionalWidthUnchanged === undefined && updateDepth === undefined && updateHeight === undefined) {
            return <any>this.setWidth$java_lang_Float(width);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the edited width.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    public setDepth$java_lang_Float(depth: number) {
        this.setDepth$java_lang_Float$boolean$boolean$boolean(depth, false, this.isProportional() || !this.widthDepthDeformable, this.isProportional());
    }

    public setDepth$java_lang_Float$boolean$boolean$boolean(depth: number, keepProportionalDepthUnchanged: boolean, updateWidth: boolean, updateHeight: boolean) {
        if (depth != null) {
            depth = Math.fround(depth); // a Java Float (defect 425)
        }
        const adjustedDepth: number = depth != null ? Math.max(depth, Math.fround(0.001)) : null;
        if (adjustedDepth === depth || adjustedDepth != null && Object.is(adjustedDepth, depth) || !keepProportionalDepthUnchanged){
            this.proportionalDepth = depth;
        }
        if (adjustedDepth == null && this.depth != null || adjustedDepth != null && !Object.is(adjustedDepth, this.depth)){
            const oldDepth: number = this.depth;
            this.depth = adjustedDepth;
            this.propertyChangeSupport.firePropertyChange(/* name */"DEPTH", oldDepth, adjustedDepth);
            if (oldDepth != null && adjustedDepth != null){
                const ratio: number = Math.fround(adjustedDepth / oldDepth); // a Java float (defect 426)
                if (updateWidth && this.proportionalWidth != null){
                    this.setWidth$java_lang_Float$boolean$boolean$boolean(Math.fround(this.proportionalWidth * ratio), true, false, false);
                }
                if (updateHeight && this.proportionalHeight != null){
                    this.setHeight$java_lang_Float$boolean$boolean(Math.fround(this.proportionalHeight * ratio), true, false);
                }
            } else {
                if (updateWidth){
                    this.setWidth$java_lang_Float$boolean$boolean$boolean(null, false, false, false);
                }
                if (updateHeight){
                    this.setHeight$java_lang_Float$boolean$boolean(null, false, false);
                }
            }
        }
    }

    public setDepth(depth?: any, keepProportionalDepthUnchanged?: any, updateWidth?: any, updateHeight?: any) {
        if (((typeof depth === 'number') || depth === null) && ((typeof keepProportionalDepthUnchanged === 'boolean') || keepProportionalDepthUnchanged === null) && ((typeof updateWidth === 'boolean') || updateWidth === null) && ((typeof updateHeight === 'boolean') || updateHeight === null)) {
            return <any>this.setDepth$java_lang_Float$boolean$boolean$boolean(depth, keepProportionalDepthUnchanged, updateWidth, updateHeight);
        } else if (((typeof depth === 'number') || depth === null) && keepProportionalDepthUnchanged === undefined && updateWidth === undefined && updateHeight === undefined) {
            return <any>this.setDepth$java_lang_Float(depth);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the edited depth.
     * @return {number}
     */
    public getDepth(): number {
        return this.depth;
    }

    public setHeight$java_lang_Float(height: number) {
        this.setHeight$java_lang_Float$boolean$boolean(height, false, this.isProportional());
    }

    public setHeight$java_lang_Float$boolean$boolean(height: number, keepProportionalHeightUnchanged: boolean, updateWidthAndDepth: boolean) {
        if (height != null) {
            height = Math.fround(height); // a Java Float (defect 425)
        }
        const adjustedHeight: number = height != null ? Math.max(height, Math.fround(0.001)) : null;
        if (adjustedHeight === height || adjustedHeight != null && Object.is(adjustedHeight, height) || !keepProportionalHeightUnchanged){
            this.proportionalHeight = height;
        }
        if (adjustedHeight == null && this.height != null || adjustedHeight != null && !Object.is(adjustedHeight, this.height)){
            const oldHeight: number = this.height;
            this.height = adjustedHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, adjustedHeight);
            if (updateWidthAndDepth){
                if (oldHeight != null && adjustedHeight != null){
                    const ratio: number = Math.fround(adjustedHeight / oldHeight); // a Java float (defect 426)
                    if (this.proportionalWidth != null){
                        this.setWidth$java_lang_Float$boolean$boolean$boolean(Math.fround(this.proportionalWidth * ratio), true, false, false);
                    }
                    if (this.proportionalDepth != null){
                        this.setDepth$java_lang_Float$boolean$boolean$boolean(Math.fround(this.proportionalDepth * ratio), true, false, false);
                    }
                } else {
                    this.setWidth$java_lang_Float$boolean$boolean$boolean(null, false, false, false);
                    this.setDepth$java_lang_Float$boolean$boolean$boolean(null, false, false, false);
                }
            }
        }
    }

    public setHeight(height?: any, keepProportionalHeightUnchanged?: any, updateWidthAndDepth?: any) {
        if (((typeof height === 'number') || height === null) && ((typeof keepProportionalHeightUnchanged === 'boolean') || keepProportionalHeightUnchanged === null) && ((typeof updateWidthAndDepth === 'boolean') || updateWidthAndDepth === null)) {
            return <any>this.setHeight$java_lang_Float$boolean$boolean(height, keepProportionalHeightUnchanged, updateWidthAndDepth);
        } else if (((typeof height === 'number') || height === null) && keepProportionalHeightUnchanged === undefined && updateWidthAndDepth === undefined) {
            return <any>this.setHeight$java_lang_Float(height);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the edited height.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets whether furniture proportions should be kept.
     * @param {boolean} proportional
     */
    public setProportional(proportional: boolean) {
        if (proportional !== this.proportional){
            const oldProportional: boolean = this.proportional;
            this.proportional = proportional;
            this.propertyChangeSupport.firePropertyChange(/* name */"PROPORTIONAL", oldProportional, proportional);
        }
    }

    /**
     * Returns whether furniture proportions should be kept or not.
     * @return {boolean}
     */
    public isProportional(): boolean {
        return this.proportional;
    }

    /**
     * Sets the edited color.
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
     * Returns the edited color.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets whether the piece is colored, textured, uses customized materials or unknown painted.
     * @param {HomeFurnitureController.FurniturePaint} paint
     */
    public setPaint(paint: HomeFurnitureController.FurniturePaint) {
        if (paint !== this.paint){
            const oldPaint: HomeFurnitureController.FurniturePaint = this.paint;
            this.paint = paint;
            this.propertyChangeSupport.firePropertyChange(/* name */"PAINT", oldPaint, paint);
        }
    }

    /**
     * Returns whether the piece is colored, textured, uses customized materials or unknown painted.
     * @return {HomeFurnitureController.FurniturePaint}
     */
    public getPaint(): HomeFurnitureController.FurniturePaint {
        return this.paint;
    }

    public setModelTransformations$com_eteks_sweethome3d_model_Transformation_A(modelTransformations: Transformation[]) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(modelTransformations, this.modelTransformations)){
            const oldModelTransformations: Transformation[] = this.modelTransformations;
            this.modelTransformations = modelTransformations;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL_TRANSFORMATIONS", oldModelTransformations, modelTransformations);
            this.setDeformable(modelTransformations == null || modelTransformations.length === 0);
            this.setProportional(modelTransformations != null && modelTransformations.length > 0);
        }
    }

    public setModelTransformations$com_eteks_sweethome3d_model_Transformation_A$float$float$float$float$float$float(transformations: Transformation[], x: number, y: number, elevation: number, width: number, depth: number, height: number) {
        // the float parameters and the float arithmetic of Java (defect 428)
        x = Math.fround(x);
        y = Math.fround(y);
        elevation = Math.fround(elevation);
        width = Math.fround(width);
        depth = Math.fround(depth);
        height = Math.fround(height);
        const f = Math.fround;
        if (this.doorOrWindow){
            const currentX: number = Float.unbox(this.getX(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getX()"');
            const currentY: number = Float.unbox(this.getY(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getY()"');
            const currentElevation: number = Float.unbox(this.getElevation(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getElevation()"');
            const currentWidth: number = Float.unbox(this.getWidth(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getWidth()"');
            const currentDepth: number = Float.unbox(this.getDepth(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getDepth()"');
            const currentHeight: number = Float.unbox(this.getHeight(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getHeight()"');
            const angle: number = -Float.unbox(this.getAngle(), 'the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getAngle()"');
            const currentXAlongWidth: number = f(currentX * Math.cos(angle) - currentY * Math.sin(angle));
            const updatedXAlongWidth: number = f(x * Math.cos(angle) - y * Math.sin(angle));
            const currentWallLeft: number = f(this.wallLeft * currentWidth);
            const wallWidth: number = f(this.wallWidth * currentWidth);
            let newWallLeft: number;
            const mirrored: boolean = this.getModelMirrored();
            if (mirrored == null) {
                throw new TypeError('Cannot invoke "java.lang.Boolean.booleanValue()" because the return value of "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.getModelMirrored()" is null');
            }
            if (mirrored){
                const xWallLeft: number = f(f(currentWallLeft - currentXAlongWidth) - f(currentWidth / 2));
                newWallLeft = f(f(xWallLeft + updatedXAlongWidth) + f(width / 2));
            } else {
                const xWallLeft: number = f(f(currentWallLeft + currentXAlongWidth) - f(currentWidth / 2));
                newWallLeft = f(f(xWallLeft - updatedXAlongWidth) + f(width / 2));
            }
            const currentYAlongDepth: number = f(currentX * Math.sin(angle) + currentY * Math.cos(angle));
            const updatedYAlongDepth: number = f(x * Math.sin(angle) + y * Math.cos(angle));
            const currentWallDistance: number = f(this.wallDistance * currentDepth);
            const wallThickness: number = f(this.wallThickness * currentDepth);
            const yWallBack: number = f(f(currentYAlongDepth - f(currentDepth / 2)) + currentWallDistance);
            const newWallDistance: number = f(f(yWallBack - updatedYAlongDepth) + f(depth / 2));
            const currentWallTop: number = f(this.wallTop * currentHeight);
            const wallHeight: number = f(this.wallHeight * currentHeight);
            const newWallTop: number = f(f(f(currentWallTop + elevation) + height) - f(currentElevation + currentHeight));
            const sashes: Sash[] = this.sashes;
            for(let i: number = 0; i < sashes.length; i++) {{
                const sash: Sash = sashes[i];
                let xAxis: number = f(sash.getXAxis() * currentWidth);
                xAxis = f(xAxis + f(newWallLeft - currentWallLeft));
                let yAxis: number = f(sash.getYAxis() * currentDepth);
                yAxis = f(yAxis + f(newWallDistance - currentWallDistance));
                sashes[i] = new Sash(f(xAxis / width), f(yAxis / depth), f(f(sash.getWidth() * currentWidth) / width), sash.getStartAngle(), sash.getEndAngle());
            };}
            this.wallThickness = f(wallThickness / depth);
            this.wallDistance = f(newWallDistance / depth);
            this.wallWidth = f(wallWidth / width);
            this.wallLeft = f(newWallLeft / width);
            this.wallHeight = f(wallHeight / height);
            this.wallTop = f(newWallTop / height);
            this.sashes = sashes;
        }
        this.setModelTransformations$com_eteks_sweethome3d_model_Transformation_A(transformations);
        this.setX(x);
        this.setY(y);
        this.setWidth$java_lang_Float$boolean$boolean$boolean(width, false, false, false);
        this.setDepth$java_lang_Float$boolean$boolean$boolean(depth, false, false, false);
        this.setHeight$java_lang_Float$boolean$boolean(height, false, false);
    }

    /**
     * Sets model transformations and updated dimensions of the edited piece.
     * @param {com.eteks.sweethome3d.model.Transformation[]} transformations
     * @param {number} x
     * @param {number} y
     * @param {number} elevation
     * @param {number} width
     * @param {number} depth
     * @param {number} height
     */
    public setModelTransformations(transformations?: any, x?: any, y?: any, elevation?: any, width?: any, depth?: any, height?: any) {
        if (((transformations != null && transformations instanceof <any>Array && (transformations.length == 0 || transformations[0] == null ||(transformations[0] != null && transformations[0] instanceof <any>Transformation))) || transformations === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null)) {
            return <any>this.setModelTransformations$com_eteks_sweethome3d_model_Transformation_A$float$float$float$float$float$float(transformations, x, y, elevation, width, depth, height);
        } else if (((transformations != null && transformations instanceof <any>Array && (transformations.length == 0 || transformations[0] == null ||(transformations[0] != null && transformations[0] instanceof <any>Transformation))) || transformations === null) && x === undefined && y === undefined && elevation === undefined && width === undefined && depth === undefined && height === undefined) {
            return <any>this.setModelTransformations$com_eteks_sweethome3d_model_Transformation_A(transformations);
        } else throw new Error('invalid overload');
    }

    /**
     * Returns model transformations.
     * @return {com.eteks.sweethome3d.model.Transformation[]}
     */
    public getModelTransformations(): Transformation[] {
        return this.modelTransformations;
    }

    /**
     * Returns the names of the available preset model transformations.
     * @return {string[]}
     */
    public getModelPresetTransformationsNames(): Array<string> {
        return /* unmodifiableList */this.modelPresetTransformationsNames.slice(0);
    }

    /**
     * Returns the preset model transformations at the given <code>index</code>.
     * @param {number} index
     * @return {com.eteks.sweethome3d.model.Transformation[]}
     */
    public getModelPresetTransformations(index: number): Transformation[] {
        // Collections.emptyList().get(index) of an empty selection (HFC:315-316) says "Index: <index>", an ArrayList's get its length (defect 434)
        if (this.modelPresetTransformations === HomeFurnitureController.EMPTY_PRESETS) {
            throw new IndexOutOfBoundsException("Index: " + index);
        }
        return this.modelPresetTransformations[Objects.checkIndex(index, this.modelPresetTransformations.length)];
    }

    /**
     * Sets whether the piece shininess is the default one, matt, shiny or unknown.
     * @param {HomeFurnitureController.FurnitureShininess} shininess
     */
    public setShininess(shininess: HomeFurnitureController.FurnitureShininess) {
        if (shininess !== this.shininess){
            const oldShininess: HomeFurnitureController.FurnitureShininess = this.shininess;
            this.shininess = shininess;
            this.propertyChangeSupport.firePropertyChange(/* name */"SHININESS", oldShininess, shininess);
        }
    }

    /**
     * Returns whether the piece is shininess is the default one, matt, shiny or unknown.
     * @return {HomeFurnitureController.FurnitureShininess}
     */
    public getShininess(): HomeFurnitureController.FurnitureShininess {
        return this.shininess;
    }

    /**
     * Sets whether furniture is visible or not.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        if (visible !== this.visible){
            const oldVisible: boolean = this.visible;
            this.visible = visible;
            this.propertyChangeSupport.firePropertyChange(/* name */"VISIBLE", oldVisible, visible);
        }
    }

    /**
     * Returns whether furniture is visible or not.
     * @return {boolean}
     */
    public getVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether furniture model is mirrored or not.
     * @param {boolean} modelMirrored
     */
    public setModelMirrored(modelMirrored: boolean) {
        if (modelMirrored !== this.modelMirrored){
            const oldModelMirrored: boolean = this.modelMirrored;
            this.modelMirrored = modelMirrored;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL_MIRRORED", oldModelMirrored, modelMirrored);
        }
    }

    /**
     * Returns whether furniture model is mirrored or not.
     * @return {boolean}
     */
    public getModelMirrored(): boolean {
        return this.modelMirrored;
    }

    /**
     * Returns <code>true</code> if light power is an editable property.
     * @return {boolean}
     */
    public isLightPowerEditable(): boolean {
        return this.lightPowerEditable;
    }

    /**
     * Returns the edited light power.
     * @return {number}
     */
    public getLightPower(): number {
        return this.lightPower;
    }

    /**
     * Sets the edited light power.
     * @param {number} lightPower
     */
    public setLightPower(lightPower: number) {
        if (lightPower != null) {
            lightPower = Math.fround(lightPower); // a Java Float (defect 425)
        }
        if (!Object.is(lightPower, this.lightPower)){
            const oldLightPower: number = this.lightPower;
            this.lightPower = lightPower;
            this.propertyChangeSupport.firePropertyChange(/* name */"LIGHT_POWER", oldLightPower, lightPower);
        }
    }

    /**
     * Sets whether furniture model can be resized or not.
     * @param {boolean} resizable
     * @private
     */
    setResizable(resizable: boolean) {
        if (resizable !== this.resizable){
            const oldResizable: boolean = this.resizable;
            this.resizable = resizable;
            this.propertyChangeSupport.firePropertyChange(/* name */"RESIZABLE", oldResizable, resizable);
        }
    }

    /**
     * Returns whether furniture model can be resized or not.
     * @return {boolean}
     */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Sets whether furniture model can be deformed or not.
     * @param {boolean} deformable
     * @private
     */
    setDeformable(deformable: boolean) {
        if (deformable !== this.deformable){
            const oldDeformable: boolean = this.deformable;
            this.deformable = deformable;
            this.propertyChangeSupport.firePropertyChange(/* name */"DEFORMABLE", oldDeformable, deformable);
        }
    }

    /**
     * Returns whether furniture model can be deformed or not.
     * @return {boolean}
     */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /**
     * Sets whether the color or the texture of the furniture model can be changed or not.
     * @param {boolean} texturable
     * @private
     */
    setTexturable(texturable: boolean) {
        if (texturable !== this.texturable){
            const oldTexturable: boolean = this.texturable;
            this.texturable = texturable;
            this.propertyChangeSupport.firePropertyChange(/* name */"TEXTURABLE", oldTexturable, texturable);
        }
    }

    /**
     * Returns whether the color or the texture of the furniture model can be changed or not.
     * @return {boolean}
     */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /**
     * Controls the modification of selected furniture in the edited home.
     */
    public modifyFurniture() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedFurniture: Array<HomePieceOfFurniture> = Home.getFurnitureSubList(oldSelection);
        if (!/* isEmpty */(selectedFurniture.length == 0)){
            const name: string = this.getName();
            const nameVisible: boolean = this.getNameVisible();
            const description: string = this.getDescription();
            const editedProperties: any = this.getAdditionalProperties();
            let additionalProperties: any;
            if (editedProperties == null){
                additionalProperties = null;
            } else {
                additionalProperties = new Map<string, string | Content | null>();
                editedProperties.forEach((value: string | Content | null, property: ObjectProperty) => {
                    additionalProperties.set(property.getName(), value);
                });
            }
            const price: Big = this.getPrice();
            const removePrice: boolean = /* size */(<number>selectedFurniture.length) === 1 && price == null;
            const valueAddedTaxPercentage: Big = this.getValueAddedTaxPercentage();
            const removeValueAddedTaxPercentage: boolean = /* size */(<number>selectedFurniture.length) === 1 && valueAddedTaxPercentage == null;
            const currency: string = this.preferences.getCurrency();
            const x: number = this.getX();
            const y: number = this.getY();
            const elevation: number = this.getElevation();
            const angle: number = this.getAngle();
            const roll: number = this.getRoll();
            const pitch: number = this.getPitch();
            const horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis = this.getHorizontalAxis();
            const basePlanItem: boolean = this.getBasePlanItem();
            const width: number = this.getWidth();
            const depth: number = this.getDepth();
            const height: number = this.getHeight();
            const proportional: boolean = this.isProportional() && (width == null || depth == null || height == null);
            const paint: HomeFurnitureController.FurniturePaint = this.getPaint();
            const color: number = paint === HomeFurnitureController.FurniturePaint.COLORED ? this.getColor() : null;
            const textureController: TextureChoiceController = this.getTextureController();
            let texture: HomeTexture;
            if (textureController != null && paint === HomeFurnitureController.FurniturePaint.TEXTURED){
                texture = textureController.getTexture();
            } else {
                texture = null;
            }
            const modelMaterialsController: ModelMaterialsController = this.getModelMaterialsController();
            let modelMaterials: HomeMaterial[];
            if (modelMaterialsController != null && paint === HomeFurnitureController.FurniturePaint.MODEL_MATERIALS){
                modelMaterials = modelMaterialsController.getMaterials();
            } else {
                modelMaterials = null;
            }
            const modelTransformations: Transformation[] = this.getModelTransformations();
            const defaultShininess: boolean = this.getShininess() === HomeFurnitureController.FurnitureShininess.DEFAULT;
            const shininess: number = this.getShininess() === HomeFurnitureController.FurnitureShininess.SHINY ? new Number(0.5).valueOf() : (this.getShininess() === HomeFurnitureController.FurnitureShininess.MATT ? new Number(0).valueOf() : null);
            const visible: boolean = this.getVisible();
            const modelMirrored: boolean = this.getModelMirrored();
            const lightPower: number = this.getLightPower();
            const modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedFurniture.length));
            for(let i: number = 0; i < modifiedFurniture.length; i++) {{
                const piece: HomePieceOfFurniture = /* get */selectedFurniture[i];
                if (piece != null && piece instanceof <any>HomeLight){
                    modifiedFurniture[i] = new HomeFurnitureController.ModifiedLight(<HomeLight>piece);
                } else if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                    modifiedFurniture[i] = new HomeFurnitureController.ModifiedDoorOrWindow(<HomeDoorOrWindow>piece);
                } else if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                    modifiedFurniture[i] = new HomeFurnitureController.ModifiedFurnitureGroup(<HomeFurnitureGroup>piece);
                } else {
                    modifiedFurniture[i] = new HomeFurnitureController.ModifiedPieceOfFurniture(piece);
                }
            };}
            HomeFurnitureController.doModifyFurniture(modifiedFurniture, name, nameVisible, description, additionalProperties, price, removePrice, valueAddedTaxPercentage, removeValueAddedTaxPercentage, currency, x, y, elevation, angle, roll, pitch, horizontalAxis, basePlanItem, width, depth, height, proportional, modelTransformations, this.wallThickness, this.wallDistance, this.wallWidth, this.wallLeft, this.wallHeight, this.wallTop, this.sashes, paint, color, texture, modelMaterials, defaultShininess, shininess, visible, modelMirrored, lightPower);
            if (this.undoSupport != null){
                const newSelection: Array<Selectable> = this.home.getSelectedItems();
                this.undoSupport.postEdit(new HomeFurnitureController.FurnitureModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), /* toArray */newSelection.slice(0), modifiedFurniture, name, nameVisible, description, additionalProperties, price, removePrice, valueAddedTaxPercentage, removeValueAddedTaxPercentage, currency, x, y, elevation, angle, roll, pitch, horizontalAxis, basePlanItem, width, depth, height, proportional, modelTransformations, this.wallThickness, this.wallDistance, this.wallWidth, this.wallLeft, this.wallHeight, this.wallTop, this.sashes, paint, color, texture, modelMaterials, defaultShininess, shininess, visible, modelMirrored, lightPower));
            }
            if (name != null){
                this.preferences.addAutoCompletionString("HomePieceOfFurnitureName", name);
            }
            if (description != null){
                this.preferences.addAutoCompletionString("HomePieceOfFurnitureDescription", description);
            }
            if (valueAddedTaxPercentage != null){
                this.preferences.setDefaultValueAddedTaxPercentage(valueAddedTaxPercentage);
            }
        }
    }

    /**
     * Modifies furniture properties with the values in parameter.
     * @param {com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedPieceOfFurniture[]} modifiedFurniture
     * @param {string} name
     * @param {boolean} nameVisible
     * @param {string} description
     * @param {Object} additionalProperties
     * @param {Big} price
     * @param {boolean} removePrice
     * @param {Big} valueAddedTaxPercentage
     * @param {boolean} removeValueAddedTaxPercenage
     * @param {string} currency
     * @param {number} x
     * @param {number} y
     * @param {number} elevation
     * @param {number} angle
     * @param {number} roll
     * @param {number} pitch
     * @param {HomeFurnitureController.FurnitureHorizontalAxis} horizontalAxis
     * @param {boolean} basePlanItem
     * @param {number} width
     * @param {number} depth
     * @param {number} height
     * @param {boolean} proportional
     * @param {com.eteks.sweethome3d.model.Transformation[]} modelTransformations
     * @param {number} wallThickness
     * @param {number} wallDistance
     * @param {number} wallWidth
     * @param {number} wallLeft
     * @param {number} wallHeight
     * @param {number} wallTop
     * @param {com.eteks.sweethome3d.model.Sash[]} sashes
     * @param {HomeFurnitureController.FurniturePaint} paint
     * @param {number} color
     * @param {HomeTexture} texture
     * @param {com.eteks.sweethome3d.model.HomeMaterial[]} modelMaterials
     * @param {boolean} defaultShininess
     * @param {number} shininess
     * @param {boolean} visible
     * @param {boolean} modelMirrored
     * @param {number} lightPower
     * @private
     */
    static doModifyFurniture(modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[], name: string, nameVisible: boolean, description: string, additionalProperties: any, price: Big, removePrice: boolean, valueAddedTaxPercentage: Big, removeValueAddedTaxPercenage: boolean, currency: string, x: number, y: number, elevation: number, angle: number, roll: number, pitch: number, horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis, basePlanItem: boolean, width: number, depth: number, height: number, proportional: boolean, modelTransformations: Transformation[], wallThickness: number, wallDistance: number, wallWidth: number, wallLeft: number, wallHeight: number, wallTop: number, sashes: Sash[], paint: HomeFurnitureController.FurniturePaint, color: number, texture: HomeTexture, modelMaterials: HomeMaterial[], defaultShininess: boolean, shininess: number, visible: boolean, modelMirrored: boolean, lightPower: number) {
        for(let index = 0; index < modifiedFurniture.length; index++) {
            let modifiedPiece = modifiedFurniture[index];
            {
                const piece: HomePieceOfFurniture = modifiedPiece.getPieceOfFurniture();
                if (name != null){
                    piece.setName(name);
                }
                if (nameVisible != null){
                    piece.setNameVisible(nameVisible);
                }
                if (additionalProperties != null){
                    for (const [name, value] of HomeFurnitureController.inJavaHashMapOrder(additionalProperties)) {
                        piece.setProperty(name, value);
                    }
                }
                if (modifiedFurniture.length === 1 || description != null){
                    piece.setDescription(description);
                }
                if (!(piece != null && piece instanceof <any>HomeFurnitureGroup)){
                    if (price != null || removePrice){
                        if (price !== piece.getPrice() && (price == null || !/* equals */((piece.getPrice()) != null ? price.eq(piece.getPrice()) : (price === (piece.getPrice()))))){
                            piece.setCurrency(price != null ? currency : null);
                        }
                        if (price != null){
                            try {
                                // price.setScale(Currency.getInstance(currency).getDefaultFractionDigits(), RoundingMode.HALF_UP): big.js's mode 1 (defect 429)
                                const fractionDigits: number = Currency.getInstance(currency).getDefaultFractionDigits();
                                // big.js rounds to a number of decimals that is not negative: a pseudo-currency (XAU, XXX: -1) has a scale that rounds to tens
                                price = fractionDigits >= 0 ? price.round(fractionDigits, 1)
                                    : price.times(new Big(10).pow(fractionDigits)).round(0, 1).times(new Big(10).pow(-fractionDigits));
                            } catch(ex) {
                                // Unknown currency: Java catches an IllegalArgumentException only, a null currency is its NullPointerException
                                if (!(ex instanceof IllegalArgumentException)) {
                                    throw ex;
                                }
                            }
                        }
                        piece.setPrice(price);
                    }
                    if (valueAddedTaxPercentage != null || removeValueAddedTaxPercenage){
                        piece.setValueAddedTaxPercentage(valueAddedTaxPercentage);
                    }
                }
                if (x != null){
                    piece.setX(x);
                }
                if (y != null){
                    piece.setY(y);
                }
                if (elevation != null){
                    piece.setElevation(elevation);
                }
                if (angle != null){
                    piece.setAngle(angle);
                }
                if (horizontalAxis != null){
                    switch((horizontalAxis)) {
                    case HomeFurnitureController.FurnitureHorizontalAxis.ROLL:
                        if (roll != null){
                            piece.setRoll(roll);
                            piece.setPitch(0);
                        }
                        break;
                    case HomeFurnitureController.FurnitureHorizontalAxis.PITCH:
                        if (pitch != null){
                            piece.setPitch(pitch);
                            piece.setRoll(0);
                        }
                        break;
                    }
                }
                if (basePlanItem != null && !piece.isDoorOrWindow()){
                    piece.setMovable(!basePlanItem);
                }
                if (piece.isResizable()){
                    const oldWidth: number = piece.getWidth();
                    const oldDepth: number = piece.getDepth();
                    const deformable: boolean = !proportional && piece.isDeformable();
                    if (deformable){
                        if (width != null){
                            piece.setWidth(width);
                        } else if (depth != null && !piece.isWidthDepthDeformable()){
                            piece.setWidth(Math.fround(Math.fround(piece.getWidth() * depth) / oldDepth)); // float arithmetic (defect 437)
                        }
                        if (depth != null){
                            piece.setDepth(depth);
                        } else if (width != null && !piece.isWidthDepthDeformable()){
                            piece.setDepth(Math.fround(Math.fround(piece.getDepth() * width) / oldWidth));
                        }
                        if (height != null){
                            piece.setHeight(height);
                        }
                    } else {
                        if (width != null){
                            piece.scale(width / piece.getWidth());
                        } else if (depth != null){
                            piece.scale(depth / piece.getDepth());
                        } else if (height != null){
                            piece.scale(height / piece.getHeight());
                        }
                    }
                    if (modelMirrored != null){
                        piece.setModelMirrored(modelMirrored);
                    }
                    if ((piece != null && piece instanceof <any>HomeDoorOrWindow) && modifiedFurniture.length === 1 && !/* deepEquals */(JSON.stringify(piece.getModelTransformations()) === JSON.stringify(modelTransformations != null && modelTransformations.length > 0 ? modelTransformations : null))){
                        const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                        doorOrWindow.setWallThickness(wallThickness);
                        doorOrWindow.setWallDistance(wallDistance);
                        doorOrWindow.setWallWidth(wallWidth);
                        doorOrWindow.setWallLeft(wallLeft);
                        doorOrWindow.setWallHeight(wallHeight);
                        doorOrWindow.setWallTop(wallTop);
                        doorOrWindow.setSashes(sashes);
                    }
                }
                if (piece.isTexturable()){
                    if (paint != null){
                        switch((paint)) {
                        case HomeFurnitureController.FurniturePaint.DEFAULT:
                            piece.setColor(null);
                            piece.setTexture(null);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.COLORED:
                            piece.setColor(color);
                            piece.setTexture(null);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.TEXTURED:
                            piece.setColor(null);
                            piece.setTexture(texture);
                            piece.setModelMaterials(null);
                            break;
                        case HomeFurnitureController.FurniturePaint.MODEL_MATERIALS:
                            piece.setColor(null);
                            piece.setTexture(null);
                            piece.setModelMaterials(modelMaterials);
                            break;
                        }
                    }
                    if (defaultShininess){
                        piece.setShininess(null);
                    } else if (shininess != null){
                        piece.setShininess(shininess);
                    }
                }
                if (modelTransformations != null){
                    piece.setModelTransformations(modelTransformations.length > 0 ? modelTransformations : null);
                }
                if (visible != null){
                    piece.setVisible(visible);
                }
                if (lightPower != null){
                    // (HomeLight)piece (HFC:2118): a piece that is not a light is a ClassCastException (defect 435)
                    if (!(piece instanceof HomeLight)) {
                        throw ClassCastException.cannotCast((<{ __class: string }><unknown>piece.constructor).__class, "com.eteks.sweethome3d.model.HomeLight");
                    }
                    piece.setPower(lightPower);
                }
            }
        }
    }

    /**
     * Restores furniture properties from the values stored in <code>modifiedFurniture</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedPieceOfFurniture[]} modifiedFurniture
     * @private
     */
    static undoModifyFurniture(modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[]) {
        for(let index = 0; index < modifiedFurniture.length; index++) {
            let modifiedPiece = modifiedFurniture[index];
            {
                modifiedPiece.reset();
            }
        }
    }
}
HomeFurnitureController["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController";
HomeFurnitureController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace HomeFurnitureController {

    /**
     * The possible values for {@linkplain #getPaint() paint type}.
     * @enum
     * @property {HomeFurnitureController.FurniturePaint} DEFAULT
     * @property {HomeFurnitureController.FurniturePaint} COLORED
     * @property {HomeFurnitureController.FurniturePaint} TEXTURED
     * @property {HomeFurnitureController.FurniturePaint} MODEL_MATERIALS
     * @class
     */
    export enum FurniturePaint {
        DEFAULT, COLORED, TEXTURED, MODEL_MATERIALS
    }

    /**
     * The possible values for {@linkplain #getShininess() shininess type}.
     * @enum
     * @property {HomeFurnitureController.FurnitureShininess} DEFAULT
     * @property {HomeFurnitureController.FurnitureShininess} MATT
     * @property {HomeFurnitureController.FurnitureShininess} SHINY
     * @class
     */
    export enum FurnitureShininess {
        DEFAULT, MATT, SHINY
    }

    /**
     * The possible values for {@linkplain #getHorizontalAxis() horizontal axis}.
     * @enum
     * @property {HomeFurnitureController.FurnitureHorizontalAxis} ROLL
     * @property {HomeFurnitureController.FurnitureHorizontalAxis} PITCH
     * @class
     */
    export enum FurnitureHorizontalAxis {
        ROLL, PITCH
    }

    /**
     * Undoable edit for furniture modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class FurnitureModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[];

        oldSelection: Selectable[];

        newSelection: Selectable[];

        name: string;

        nameVisible: boolean;

        description: string;

        additionalProperties: any;

        price: Big;

        removePrice: boolean;

        currency: string;

        valueAddedTaxPercentage: Big;

        removeValueAddedTaxPercentage: boolean;

        x: number;

        y: number;

        elevation: number;

        angle: number;

        roll: number;

        pitch: number;

        horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis;

        basePlanItem: boolean;

        width: number;

        depth: number;

        height: number;

        proportional: boolean;

        modelTransformations: Transformation[];

        paint: HomeFurnitureController.FurniturePaint;

        color: number;

        texture: HomeTexture;

        modelMaterials: HomeMaterial[];

        defaultShininess: boolean;

        shininess: number;

        visible: boolean;

        modelMirrored: boolean;

        lightPower: number;

        wallThickness: number;

        wallDistance: number;

        wallWidth: number;

        wallLeft: number;

        wallHeight: number;

        wallTop: number;

        sashes: Sash[];

        widthsInPlan: number[];

        depthsInPlan: number[];

        heightsInPlan: number[];

        constructor(home: Home, preferences: any, oldSelection: Selectable[], newSelection: Selectable[], modifiedFurniture: HomeFurnitureController.ModifiedPieceOfFurniture[], name: string, nameVisible: boolean, description: string, additionalProperties: any, price: Big, removePrice: boolean, valueAddedTaxPercentage: Big, removeValueAddedTaxPercenage: boolean, currency: string, x: number, y: number, elevation: number, angle: number, roll: number, pitch: number, horizontalAxis: HomeFurnitureController.FurnitureHorizontalAxis, basePlanItem: boolean, width: number, depth: number, height: number, proportional: boolean, modelTransformations: Transformation[], wallThickness: number, wallDistance: number, wallWidth: number, wallLeft: number, wallHeight: number, wallTop: number, sashes: Sash[], paint: HomeFurnitureController.FurniturePaint, color: number, texture: HomeTexture, modelMaterials: HomeMaterial[], defaultShininess: boolean, shininess: number, visible: boolean, modelMirrored: boolean, lightPower: number) {
            super(preferences, HomeFurnitureController, "undoModifyFurnitureName");
            if (this.home === undefined) { this.home = null; }
            if (this.modifiedFurniture === undefined) { this.modifiedFurniture = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.newSelection === undefined) { this.newSelection = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.nameVisible === undefined) { this.nameVisible = null; }
            if (this.description === undefined) { this.description = null; }
            if (this.additionalProperties === undefined) { this.additionalProperties = null; }
            if (this.price === undefined) { this.price = null; }
            if (this.removePrice === undefined) { this.removePrice = false; }
            if (this.currency === undefined) { this.currency = null; }
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; }
            if (this.removeValueAddedTaxPercentage === undefined) { this.removeValueAddedTaxPercentage = false; }
            if (this.x === undefined) { this.x = null; }
            if (this.y === undefined) { this.y = null; }
            if (this.elevation === undefined) { this.elevation = null; }
            if (this.angle === undefined) { this.angle = null; }
            if (this.roll === undefined) { this.roll = null; }
            if (this.pitch === undefined) { this.pitch = null; }
            if (this.horizontalAxis === undefined) { this.horizontalAxis = null; }
            if (this.basePlanItem === undefined) { this.basePlanItem = null; }
            if (this.width === undefined) { this.width = null; }
            if (this.depth === undefined) { this.depth = null; }
            if (this.height === undefined) { this.height = null; }
            if (this.proportional === undefined) { this.proportional = false; }
            if (this.modelTransformations === undefined) { this.modelTransformations = null; }
            if (this.paint === undefined) { this.paint = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.texture === undefined) { this.texture = null; }
            if (this.modelMaterials === undefined) { this.modelMaterials = null; }
            if (this.defaultShininess === undefined) { this.defaultShininess = false; }
            if (this.shininess === undefined) { this.shininess = null; }
            if (this.visible === undefined) { this.visible = null; }
            if (this.modelMirrored === undefined) { this.modelMirrored = null; }
            if (this.lightPower === undefined) { this.lightPower = null; }
            if (this.wallThickness === undefined) { this.wallThickness = 0; }
            if (this.wallDistance === undefined) { this.wallDistance = 0; }
            if (this.wallWidth === undefined) { this.wallWidth = 0; }
            if (this.wallLeft === undefined) { this.wallLeft = 0; }
            if (this.wallHeight === undefined) { this.wallHeight = 0; }
            if (this.wallTop === undefined) { this.wallTop = 0; }
            if (this.sashes === undefined) { this.sashes = null; }
            if (this.widthsInPlan === undefined) { this.widthsInPlan = null; }
            if (this.depthsInPlan === undefined) { this.depthsInPlan = null; }
            if (this.heightsInPlan === undefined) { this.heightsInPlan = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.newSelection = newSelection;
            this.modifiedFurniture = modifiedFurniture;
            this.name = name;
            this.nameVisible = nameVisible;
            this.description = description;
            this.additionalProperties = additionalProperties;
            this.price = price;
            this.removePrice = removePrice;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.removeValueAddedTaxPercentage = removeValueAddedTaxPercenage;
            this.currency = currency;
            this.x = x;
            this.y = y;
            this.elevation = elevation;
            this.angle = angle;
            this.roll = roll;
            this.pitch = pitch;
            this.horizontalAxis = horizontalAxis;
            this.basePlanItem = basePlanItem;
            this.width = width;
            this.depth = depth;
            this.height = height;
            this.proportional = proportional;
            this.modelTransformations = modelTransformations;
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallWidth = wallWidth;
            this.wallLeft = wallLeft;
            this.wallHeight = wallHeight;
            this.wallTop = wallTop;
            this.sashes = sashes;
            this.paint = paint;
            this.color = color;
            this.texture = texture;
            this.modelMaterials = modelMaterials;
            this.defaultShininess = defaultShininess;
            this.shininess = shininess;
            this.visible = visible;
            this.modelMirrored = modelMirrored;
            this.lightPower = lightPower;
            this.widthsInPlan = (s => { let a=[]; while(s-->0) a.push(0); return a; })(modifiedFurniture.length);
            this.depthsInPlan = (s => { let a=[]; while(s-->0) a.push(0); return a; })(modifiedFurniture.length);
            this.heightsInPlan = (s => { let a=[]; while(s-->0) a.push(0); return a; })(modifiedFurniture.length);
            for(let i: number = 0; i < modifiedFurniture.length; i++) {{
                const piece: HomePieceOfFurniture = modifiedFurniture[i].getPieceOfFurniture();
                this.widthsInPlan[i] = piece.getWidthInPlan();
                this.depthsInPlan[i] = piece.getDepthInPlan();
                this.heightsInPlan[i] = piece.getHeightInPlan();
            };}
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            HomeFurnitureController.undoModifyFurniture(this.modifiedFurniture);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            HomeFurnitureController.doModifyFurniture(this.modifiedFurniture, this.name, this.nameVisible, this.description, this.additionalProperties, this.price, this.removePrice, this.valueAddedTaxPercentage, this.removeValueAddedTaxPercentage, this.currency, this.x, this.y, this.elevation, this.angle, this.roll, this.pitch, this.horizontalAxis, this.basePlanItem, this.width, this.depth, this.height, this.proportional, this.modelTransformations, this.wallThickness, this.wallDistance, this.wallWidth, this.wallLeft, this.wallHeight, this.wallTop, this.sashes, this.paint, this.color, this.texture, this.modelMaterials, this.defaultShininess, this.shininess, this.visible, this.modelMirrored, this.lightPower);
            for(let i: number = 0; i < this.modifiedFurniture.length; i++) {{
                const piece: HomePieceOfFurniture = this.modifiedFurniture[i].getPieceOfFurniture();
                piece.setWidthInPlan(this.widthsInPlan[i]);
                piece.setDepthInPlan(this.depthsInPlan[i]);
                piece.setHeightInPlan(this.heightsInPlan[i]);
            };}
            this.home.setSelectedItems(/* asList */this.newSelection.slice(0));
        }
    }
    FurnitureModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.FurnitureModificationUndoableEdit";
    FurnitureModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified piece of furniture.
     * @param {HomePieceOfFurniture} piece
     * @class
     */
    export class ModifiedPieceOfFurniture {
        piece: HomePieceOfFurniture;

        name: string;

        nameVisible: boolean;

        description: string;

        properties: any;

        price: Big;

        valueAddedTaxPercentage: Big;

        currency: string;

        x: number;

        y: number;

        elevation: number;

        angle: number;

        roll: number;

        pitch: number;

        movable: boolean;

        width: number;

        depth: number;

        height: number;

        widthInPlan: number;

        depthInPlan: number;

        heightInPlan: number;

        modelTransformations: Transformation[];

        color: number;

        texture: HomeTexture;

        modelMaterials: HomeMaterial[];

        shininess: number;

        visible: boolean;

        modelMirrored: boolean;

        public constructor(piece: HomePieceOfFurniture) {
            if (this.piece === undefined) { this.piece = null; }
            if (this.name === undefined) { this.name = null; }
            if (this.nameVisible === undefined) { this.nameVisible = false; }
            if (this.description === undefined) { this.description = null; }
            if (this.properties === undefined) { this.properties = null; }
            if (this.price === undefined) { this.price = null; }
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; }
            if (this.currency === undefined) { this.currency = null; }
            if (this.x === undefined) { this.x = 0; }
            if (this.y === undefined) { this.y = 0; }
            if (this.elevation === undefined) { this.elevation = 0; }
            if (this.angle === undefined) { this.angle = 0; }
            if (this.roll === undefined) { this.roll = 0; }
            if (this.pitch === undefined) { this.pitch = 0; }
            if (this.movable === undefined) { this.movable = false; }
            if (this.width === undefined) { this.width = 0; }
            if (this.depth === undefined) { this.depth = 0; }
            if (this.height === undefined) { this.height = 0; }
            if (this.widthInPlan === undefined) { this.widthInPlan = 0; }
            if (this.depthInPlan === undefined) { this.depthInPlan = 0; }
            if (this.heightInPlan === undefined) { this.heightInPlan = 0; }
            if (this.modelTransformations === undefined) { this.modelTransformations = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.texture === undefined) { this.texture = null; }
            if (this.modelMaterials === undefined) { this.modelMaterials = null; }
            if (this.shininess === undefined) { this.shininess = null; }
            if (this.visible === undefined) { this.visible = false; }
            if (this.modelMirrored === undefined) { this.modelMirrored = false; }
            this.piece = piece;
            this.name = piece.getName();
            this.nameVisible = piece.isNameVisible();
            this.description = piece.getDescription();
            this.properties = new Map();
            for (const name of piece.getPropertyNames()) {
                this.properties.set(name, piece.isContentProperty(name) ? piece.getContentProperty(name) : piece.getProperty(name));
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

        public reset() {
            this.piece.setName(this.name);
            this.piece.setNameVisible(this.nameVisible);
            this.piece.setDescription(this.description);
            const propertyNames: Array<string> = this.piece.getPropertyNames();
            for (const name of propertyNames) {
                this.piece.setProperty(name, this.properties.get(name) ?? null);
            }
            // Reset removed properties
            for (const [name, value] of HomeFurnitureController.inJavaHashMapOrder(this.properties)) {
                if (propertyNames.indexOf(name) < 0) {
                    this.piece.setProperty(name, value);
                }
            }
            if (!(this.piece != null && this.piece instanceof <any>HomeFurnitureGroup)){
                this.piece.setPrice(this.price);
                this.piece.setValueAddedTaxPercentage(this.valueAddedTaxPercentage);
                this.piece.setCurrency(this.currency);
            }
            this.piece.setX(this.x);
            this.piece.setY(this.y);
            this.piece.setElevation(this.elevation);
            this.piece.setAngle(this.angle);
            if (this.piece.isHorizontallyRotatable()){
                this.piece.setRoll(this.roll);
                this.piece.setPitch(this.pitch);
            }
            this.piece.setMovable(this.movable);
            if (this.piece.isResizable()){
                this.piece.setWidth(this.width);
                this.piece.setDepth(this.depth);
                this.piece.setHeight(this.height);
                this.piece.setModelMirrored(this.modelMirrored);
            }
            this.piece.setWidthInPlan(this.widthInPlan);
            this.piece.setDepthInPlan(this.depthInPlan);
            this.piece.setHeightInPlan(this.heightInPlan);
            this.piece.setModelTransformations(this.modelTransformations);
            if (this.piece.isTexturable()){
                this.piece.setColor(this.color);
                this.piece.setTexture(this.texture);
                this.piece.setModelMaterials(this.modelMaterials);
                this.piece.setShininess(this.shininess);
            }
            this.piece.setVisible(this.visible);
        }
    }
    ModifiedPieceOfFurniture["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedPieceOfFurniture";


    /**
     * Stores the current properties values of a modified door or window.
     * @param {HomeDoorOrWindow} doorOrWindow
     * @class
     * @extends HomeFurnitureController.ModifiedPieceOfFurniture
     */
    export class ModifiedDoorOrWindow extends HomeFurnitureController.ModifiedPieceOfFurniture {
        boundToWall: boolean;

        wallThickness: number;

        wallDistance: number;

        wallWidth: number;

        wallLeft: number;

        wallHeight: number;

        wallTop: number;

        sashes: Sash[];

        public constructor(doorOrWindow: HomeDoorOrWindow) {
            super(doorOrWindow);
            if (this.boundToWall === undefined) { this.boundToWall = false; }
            if (this.wallThickness === undefined) { this.wallThickness = 0; }
            if (this.wallDistance === undefined) { this.wallDistance = 0; }
            if (this.wallWidth === undefined) { this.wallWidth = 0; }
            if (this.wallLeft === undefined) { this.wallLeft = 0; }
            if (this.wallHeight === undefined) { this.wallHeight = 0; }
            if (this.wallTop === undefined) { this.wallTop = 0; }
            if (this.sashes === undefined) { this.sashes = null; }
            this.boundToWall = doorOrWindow.isBoundToWall();
            this.wallThickness = doorOrWindow.getWallThickness();
            this.wallDistance = doorOrWindow.getWallDistance();
            this.wallWidth = doorOrWindow.getWallWidth();
            this.wallLeft = doorOrWindow.getWallLeft();
            this.wallHeight = doorOrWindow.getWallHeight();
            this.wallTop = doorOrWindow.getWallTop();
            this.sashes = doorOrWindow.getSashes();
        }

        public reset() {
            super.reset();
            const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>this.getPieceOfFurniture();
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
    ModifiedDoorOrWindow["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedDoorOrWindow";


    /**
     * Stores the current properties values of a modified light.
     * @param {HomeLight} light
     * @class
     * @extends HomeFurnitureController.ModifiedPieceOfFurniture
     */
    export class ModifiedLight extends HomeFurnitureController.ModifiedPieceOfFurniture {
        power: number;

        public constructor(light: HomeLight) {
            super(light);
            if (this.power === undefined) { this.power = 0; }
            this.power = light.getPower();
        }

        public reset() {
            super.reset();
            (<HomeLight>this.getPieceOfFurniture()).setPower(this.power);
        }
    }
    ModifiedLight["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedLight";


    /**
     * Stores the current properties values of a modified group.
     * @param {HomeFurnitureGroup} group
     * @class
     * @extends HomeFurnitureController.ModifiedPieceOfFurniture
     */
    export class ModifiedFurnitureGroup extends HomeFurnitureController.ModifiedPieceOfFurniture {
        groupFurnitureX: number[];

        groupFurnitureY: number[];

        groupFurnitureWidth: number[];

        groupFurnitureDepth: number[];

        groupFurnitureColor: number[];

        groupFurnitureTexture: HomeTexture[];

        groupFurnitureModelMaterials: HomeMaterial[][];

        groupFurnitureShininess: number[];

        public constructor(group: HomeFurnitureGroup) {
            super(group);
            if (this.groupFurnitureX === undefined) { this.groupFurnitureX = null; }
            if (this.groupFurnitureY === undefined) { this.groupFurnitureY = null; }
            if (this.groupFurnitureWidth === undefined) { this.groupFurnitureWidth = null; }
            if (this.groupFurnitureDepth === undefined) { this.groupFurnitureDepth = null; }
            if (this.groupFurnitureColor === undefined) { this.groupFurnitureColor = null; }
            if (this.groupFurnitureTexture === undefined) { this.groupFurnitureTexture = null; }
            if (this.groupFurnitureModelMaterials === undefined) { this.groupFurnitureModelMaterials = null; }
            if (this.groupFurnitureShininess === undefined) { this.groupFurnitureShininess = null; }
            const groupFurniture: Array<HomePieceOfFurniture> = this.getGroupFurniture(<HomeFurnitureGroup>group);
            this.groupFurnitureX = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureY = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureWidth = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureDepth = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureColor = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureTexture = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureShininess = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>groupFurniture.length));
            this.groupFurnitureModelMaterials = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>groupFurniture.length));
            for(let i: number = 0; i < /* size */(<number>groupFurniture.length); i++) {{
                const groupPiece: HomePieceOfFurniture = /* get */groupFurniture[i];
                this.groupFurnitureX[i] = groupPiece.getX();
                this.groupFurnitureY[i] = groupPiece.getY();
                this.groupFurnitureWidth[i] = groupPiece.getWidth();
                this.groupFurnitureDepth[i] = groupPiece.getDepth();
                this.groupFurnitureColor[i] = groupPiece.getColor();
                this.groupFurnitureTexture[i] = groupPiece.getTexture();
                this.groupFurnitureShininess[i] = groupPiece.getShininess();
                this.groupFurnitureModelMaterials[i] = groupPiece.getModelMaterials();
            };}
        }

        public reset() {
            super.reset();
            const group: HomeFurnitureGroup = <HomeFurnitureGroup>this.getPieceOfFurniture();
            const groupFurniture: Array<HomePieceOfFurniture> = this.getGroupFurniture(group);
            for(let i: number = 0; i < /* size */(<number>groupFurniture.length); i++) {{
                const groupPiece: HomePieceOfFurniture = /* get */groupFurniture[i];
                if (group.isResizable()){
                    groupPiece.setX(this.groupFurnitureX[i]);
                    groupPiece.setY(this.groupFurnitureY[i]);
                    groupPiece.setWidth(this.groupFurnitureWidth[i]);
                    groupPiece.setDepth(this.groupFurnitureDepth[i]);
                }
                if (group.isTexturable() && !(groupPiece != null && groupPiece instanceof <any>HomeFurnitureGroup)){
                    groupPiece.setColor(this.groupFurnitureColor[i]);
                    groupPiece.setTexture(this.groupFurnitureTexture[i]);
                    groupPiece.setModelMaterials(this.groupFurnitureModelMaterials[i]);
                    groupPiece.setShininess(this.groupFurnitureShininess[i]);
                }
            };}
        }

        /**
         * Returns all the children of the given <code>furnitureGroup</code>.
         * @param {HomeFurnitureGroup} furnitureGroup
         * @return {HomePieceOfFurniture[]}
         * @private
         */
        getGroupFurniture(furnitureGroup: HomeFurnitureGroup): Array<HomePieceOfFurniture> {
            const pieces: Array<HomePieceOfFurniture> = <any>([]);
            {
                let array = furnitureGroup.getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let piece = array[index];
                    {
                        /* add */(pieces.push(piece)>0);
                        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                            /* addAll */((l1, l2) => l1.push.apply(l1, l2))(pieces, this.getGroupFurniture(<HomeFurnitureGroup>piece));
                        }
                    }
                }
            }
            return pieces;
        }
    }
    ModifiedFurnitureGroup["__class"] = "com.eteks.sweethome3d.viewcontroller.HomeFurnitureController.ModifiedFurnitureGroup";


    export class HomeFurnitureController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setPaint(HomeFurnitureController.FurniturePaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeFurnitureController$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setPaint(HomeFurnitureController.FurniturePaint.MODEL_MATERIALS);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeFurnitureController$2 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (this.__parent.getWidth() != null && this.__parent.getDepth() != null && this.__parent.getHeight() != null){
                this.__parent.modelMaterialsController.setModelSize(this.__parent.getWidth(), this.__parent.getDepth(), this.__parent.getHeight());
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class HomeFurnitureController$3 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if (this.__parent.getModelTransformations() != null){
                this.__parent.modelMaterialsController.setModelTransformations(this.__parent.getModelTransformations());
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


