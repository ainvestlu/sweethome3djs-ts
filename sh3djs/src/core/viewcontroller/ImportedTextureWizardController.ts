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
 * Creates a controller that edits a new catalog texture with a given
 * <code>textureName</code>.
 * @param {string} textureName
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 * @extends WizardController
 * @author Emmanuel Puybaret
 */
class ImportedTextureWizardController extends WizardController implements Controller {
    /*private*/ texture: CatalogTexture;

    /*private*/ textureName: string;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences: any;

    /*private*/ __com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ textureImageStepState: ImportedTextureWizardController.ImportedTextureWizardStepState;

    /*private*/ textureAttributesStepState: ImportedTextureWizardController.ImportedTextureWizardStepState;

    /*private*/ stepsView: View;

    /*private*/ step: ImportedTextureWizardController.Step;

    /*private*/ image: Content;

    /*private*/ name: string;

    /*private*/ category: TexturesCategory;

    /*private*/ creator: string;

    /*private*/ width: number;

    /*private*/ height: number;

    public constructor(texture?: any, textureName?: any, preferences?: any, viewFactory?: any, contentManager?: any) {
        if (((texture != null && texture instanceof <any>CatalogTexture) || texture === null) && ((typeof textureName === 'string') || textureName === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((contentManager != null && (contentManager.constructor != null && contentManager.constructor["__interfaces"] != null && contentManager.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || contentManager === null)) {
            let __args = arguments;
            super(preferences, viewFactory);
            if (this.texture === undefined) { this.texture = null; } 
            if (this.textureName === undefined) { this.textureName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
            if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            this.texture = texture;
            this.textureName = textureName;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferences;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactory;
            this.contentManager = contentManager;
            /* Use propertyChangeSupport defined in super class */;
            this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getLocalizedString(ImportedTextureWizardController, texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
            this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
            this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
            this.setStepState(this.textureImageStepState);
        } else if (((typeof texture === 'string') || texture === null) && ((textureName != null && textureName instanceof <any>UserPreferences) || textureName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && contentManager === undefined) {
            let __args = arguments;
            let textureName: any = __args[0];
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let texture: any = null;
                super(preferences, viewFactory);
                if (this.texture === undefined) { this.texture = null; } 
                if (this.textureName === undefined) { this.textureName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
                if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                this.texture = texture;
                this.textureName = textureName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferences;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactory;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getLocalizedString(ImportedTextureWizardController, texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
                this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
                this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
                this.setStepState(this.textureImageStepState);
            }
            if (this.texture === undefined) { this.texture = null; } 
            if (this.textureName === undefined) { this.textureName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
            if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
        } else if (((texture != null && texture instanceof <any>CatalogTexture) || texture === null) && ((textureName != null && textureName instanceof <any>UserPreferences) || textureName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || viewFactory === null) && contentManager === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let contentManager: any = __args[3];
            {
                let __args = arguments;
                let textureName: any = null;
                super(preferences, viewFactory);
                if (this.texture === undefined) { this.texture = null; } 
                if (this.textureName === undefined) { this.textureName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
                if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                this.texture = texture;
                this.textureName = textureName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferences;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactory;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getLocalizedString(ImportedTextureWizardController, texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
                this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
                this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
                this.setStepState(this.textureImageStepState);
            }
            if (this.texture === undefined) { this.texture = null; } 
            if (this.textureName === undefined) { this.textureName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
            if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
        } else if (((texture != null && texture instanceof <any>UserPreferences) || texture === null) && ((textureName != null && (textureName.constructor != null && textureName.constructor["__interfaces"] != null && textureName.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || textureName === null) && ((preferences != null && (preferences.constructor != null && preferences.constructor["__interfaces"] != null && preferences.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ContentManager") >= 0)) || preferences === null) && viewFactory === undefined && contentManager === undefined) {
            let __args = arguments;
            let preferences: any = __args[0];
            let viewFactory: any = __args[1];
            let contentManager: any = __args[2];
            {
                let __args = arguments;
                let texture: any = null;
                let textureName: any = null;
                super(preferences, viewFactory);
                if (this.texture === undefined) { this.texture = null; } 
                if (this.textureName === undefined) { this.textureName = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
                if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
                if (this.contentManager === undefined) { this.contentManager = null; } 
                if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
                if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
                if (this.stepsView === undefined) { this.stepsView = null; } 
                if (this.step === undefined) { this.step = null; } 
                if (this.image === undefined) { this.image = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                this.texture = texture;
                this.textureName = textureName;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferences;
                this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactory;
                this.contentManager = contentManager;
                /* Use propertyChangeSupport defined in super class */;
                this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getLocalizedString(ImportedTextureWizardController, texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
                this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
                this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
                this.setStepState(this.textureImageStepState);
            }
            if (this.texture === undefined) { this.texture = null; } 
            if (this.textureName === undefined) { this.textureName = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = null; } 
            if (this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory === undefined) { this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = null; } 
            if (this.contentManager === undefined) { this.contentManager = null; } 
            if (this.textureImageStepState === undefined) { this.textureImageStepState = null; } 
            if (this.textureAttributesStepState === undefined) { this.textureAttributesStepState = null; } 
            if (this.stepsView === undefined) { this.stepsView = null; } 
            if (this.step === undefined) { this.step = null; } 
            if (this.image === undefined) { this.image = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.height === undefined) { this.height = 0; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Changes background image in model and posts an undoable operation.
     */
    public finish() {
        const newTexture: CatalogTexture = new CatalogTexture(null, this.getName(), this.getImage(), this.getWidth(), this.getHeight(), this.getCreator(), true);
        const catalog: TexturesCatalog = this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getTexturesCatalog();
        if (this.texture != null){
            catalog.delete(this.texture);
        }
        catalog.add(this.category, newTexture);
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
     * @return {ImportedTextureWizardController.ImportedTextureWizardStepState}
     */
    getStepState(): ImportedTextureWizardController.ImportedTextureWizardStepState {
        return <ImportedTextureWizardController.ImportedTextureWizardStepState>super.getStepState();
    }

    /**
     * Returns the texture image step state.
     * @return {ImportedTextureWizardController.ImportedTextureWizardStepState}
     */
    getTextureImageStepState(): ImportedTextureWizardController.ImportedTextureWizardStepState {
        return this.textureImageStepState;
    }

    /**
     * Returns the texture attributes step state.
     * @return {ImportedTextureWizardController.ImportedTextureWizardStepState}
     */
    getTextureAttributesStepState(): ImportedTextureWizardController.ImportedTextureWizardStepState {
        return this.textureAttributesStepState;
    }

    /**
     * Returns the unique wizard view used for all steps.
     * @return {Object}
     */
    getStepsView(): View {
        if (this.stepsView == null){
            this.stepsView = this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory.createImportedTextureWizardStepsView(this.texture, this.textureName, this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences, this);
        }
        return this.stepsView;
    }

    /**
     * Switch in the wizard view to the given <code>step</code>.
     * @param {ImportedTextureWizardController.Step} step
     */
    setStep(step: ImportedTextureWizardController.Step) {
        if (step !== this.step){
            const oldStep: ImportedTextureWizardController.Step = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange(/* name */"STEP", oldStep, step);
        }
    }

    /**
     * Returns the current step in wizard view.
     * @return {ImportedTextureWizardController.Step}
     */
    public getStep(): ImportedTextureWizardController.Step {
        return this.step;
    }

    /**
     * Sets the image content of the imported texture.
     * @param {Object} image
     */
    public setImage(image: Content) {
        if (image !== this.image){
            const oldImage: Content = this.image;
            this.image = image;
            this.propertyChangeSupport.firePropertyChange(/* name */"IMAGE", oldImage, image);
        }
    }

    /**
     * Returns the image content of the imported texture.
     * @return {Object}
     */
    public getImage(): Content {
        return this.image;
    }

    /**
     * Returns the name of the imported texture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of the imported texture.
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
     * Returns the category of the imported texture.
     * @return {TexturesCategory}
     */
    public getCategory(): TexturesCategory {
        return this.category;
    }

    /**
     * Sets the category of the imported texture.
     * @param {TexturesCategory} category
     */
    public setCategory(category: TexturesCategory) {
        if (category !== this.category){
            const oldCategory: TexturesCategory = this.category;
            this.category = category;
            this.propertyChangeSupport.firePropertyChange(/* name */"CATEGORY", oldCategory, category);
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

    /**
     * Sets the width of the imported texture.
     * @param {number} width
     */
    public setWidth(width: number) {
        width = Math.fround(width);
        if (width !== this.width){
            const oldWidth: number = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange(/* name */"WIDTH", oldWidth, width);
        }
    }

    /**
     * Returns the height.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the size of the imported texture.
     * @param {number} height
     */
    public setHeight(height: number) {
        height = Math.fround(height);
        if (height !== this.height){
            const oldHeight: number = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
        }
    }

    /**
     * Returns <code>true</code> if texture name is valid.
     * @return {boolean}
     */
    public isTextureNameValid(): boolean {
        return this.name != null && this.name.length > 0 && this.category != null;
    }
}
ImportedTextureWizardController["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController";
ImportedTextureWizardController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace ImportedTextureWizardController {

    export enum Step {
        IMAGE, ATTRIBUTES
    }

    /**
     * Step state superclass. All step state share the same step view,
     * that will display a different component depending on their class name.
     * @extends WizardController.WizardControllerStepState
     * @class
     */
    export abstract class ImportedTextureWizardStepState extends WizardController.WizardControllerStepState {
        public __parent: any;
        icon: string;

        public abstract getStep(): ImportedTextureWizardController.Step;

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
            this.icon = /* getResource */"resources/importedTextureWizard.png";
        }
    }
    ImportedTextureWizardStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.ImportedTextureWizardStepState";


    /**
     * Texture image choice step state (first step).
     * @class
     * @extends ImportedTextureWizardController.ImportedTextureWizardStepState
     */
    export class TextureImageStepState extends ImportedTextureWizardController.ImportedTextureWizardStepState {
        public __parent: any;
        public constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            __parent.addPropertyChangeListener("IMAGE", new TextureImageStepState.TextureImageStepState$0(this));
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getImage() != null);
        }

        /**
         * 
         * @return {ImportedTextureWizardController.Step}
         */
        public getStep(): ImportedTextureWizardController.Step {
            return ImportedTextureWizardController.Step.IMAGE;
        }

        /**
         * 
         */
        public goToNextStep() {
            this.__parent.setStepState(this.__parent.getTextureAttributesStepState());
        }
    }
    TextureImageStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.TextureImageStepState";


    export namespace TextureImageStepState {

        export class TextureImageStepState$0 {
            public __parent: any;
            public propertyChange(evt: PropertyChangeEvent) {
                this.__parent.setNextStepEnabled(this.__parent.__parent.getImage() != null);
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }

    }


    /**
     * Texture image attributes step state (last step).
     * @class
     * @extends ImportedTextureWizardController.ImportedTextureWizardStepState
     */
    export class TextureAttributesStepState extends ImportedTextureWizardController.ImportedTextureWizardStepState {
        public __parent: any;
        widthChangeListener: PropertyChangeListener;

        heightChangeListener: PropertyChangeListener;

        nameAndCategoryChangeListener: PropertyChangeListener;

        public constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            if (this.widthChangeListener === undefined) { this.widthChangeListener = null; }
            if (this.heightChangeListener === undefined) { this.heightChangeListener = null; }
            if (this.nameAndCategoryChangeListener === undefined) { this.nameAndCategoryChangeListener = null; }
            this.widthChangeListener = new TextureAttributesStepState.TextureAttributesStepState$0(this);
            this.heightChangeListener = new TextureAttributesStepState.TextureAttributesStepState$1(this);
            this.nameAndCategoryChangeListener = new TextureAttributesStepState.TextureAttributesStepState$2(this);
        }

        /**
         * 
         */
        public enter() {
            super.enter();
            this.setLastStep(true);
            this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.addPropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.addPropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
            this.setNextStepEnabled(this.__parent.isTextureNameValid());
        }

        /**
         * 
         * @return {ImportedTextureWizardController.Step}
         */
        public getStep(): ImportedTextureWizardController.Step {
            return ImportedTextureWizardController.Step.ATTRIBUTES;
        }

        /**
         * 
         */
        public goBackToPreviousStep() {
            this.__parent.setStepState(this.__parent.getTextureImageStepState());
        }

        /**
         * 
         */
        public exit() {
            this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.removePropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.removePropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
        }
    }
    TextureAttributesStepState["__class"] = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.TextureAttributesStepState";


    export namespace TextureAttributesStepState {

        export class TextureAttributesStepState$0 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.__parent.removePropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
                const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                this.__parent.__parent.setHeight(Math.fround(this.__parent.__parent.getHeight() * ratio));
                this.__parent.__parent.addPropertyChangeListener("HEIGHT", this.__parent.heightChangeListener);
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class TextureAttributesStepState$1 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.__parent.removePropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
                const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                this.__parent.__parent.setWidth(Math.fround(this.__parent.__parent.getWidth() * ratio));
                this.__parent.__parent.addPropertyChangeListener("WIDTH", this.__parent.widthChangeListener);
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }


        export class TextureAttributesStepState$2 {
            public __parent: any;
            public propertyChange(ev: PropertyChangeEvent) {
                this.__parent.setNextStepEnabled(this.__parent.__parent.isTextureNameValid());
            }

            constructor(__parent: any) {
                this.__parent = __parent;
            }
        }

    }

}


