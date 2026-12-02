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

    /**
     * Creates a controller that edits a new catalog texture.
     * @java ImportedTextureWizardController(com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager);
    /**
     * Creates a controller that edits a new catalog texture with a given <code>textureName</code>.
     * @java ImportedTextureWizardController(java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(textureName: string, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager);
    /**
     * Creates a controller that edits <code>texture</code> values.
     * @java ImportedTextureWizardController(com.eteks.sweethome3d.model.CatalogTexture,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(texture: CatalogTexture, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager);
    public constructor(textureOrNameOrPreferences: CatalogTexture | string | UserPreferences, preferencesOrViewFactory: UserPreferences | ViewFactory,
                       viewFactoryOrContentManager: ViewFactory | ContentManager, contentManager?: ContentManager) {
        // super(...) in each branch (docs/AUDIT.md, form 2): each public constructor calls the private one with the other argument
        // null (ImportedTextureWizardController.java:65-90), which the fields set after the chain stand for
        if (arguments.length === 3) {
            super(textureOrNameOrPreferences as UserPreferences, preferencesOrViewFactory as ViewFactory);
            this.texture = null;
            this.textureName = null;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = textureOrNameOrPreferences;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = preferencesOrViewFactory as ViewFactory;
            this.contentManager = viewFactoryOrContentManager as ContentManager;
        } else if (textureOrNameOrPreferences instanceof CatalogTexture) {
            super(preferencesOrViewFactory as UserPreferences, viewFactoryOrContentManager as ViewFactory);
            this.texture = textureOrNameOrPreferences;
            this.textureName = null;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferencesOrViewFactory;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactoryOrContentManager as ViewFactory;
            this.contentManager = contentManager;
        } else {
            super(preferencesOrViewFactory as UserPreferences, viewFactoryOrContentManager as ViewFactory);
            this.texture = null;
            this.textureName = textureOrNameOrPreferences as string;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences = preferencesOrViewFactory;
            this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_viewFactory = viewFactoryOrContentManager as ViewFactory;
            this.contentManager = contentManager;
        }
        this.stepsView = null;
        this.step = null;
        this.image = null;
        this.name = null;
        this.category = null;
        this.creator = null;
        this.width = 0;
        this.height = 0;
        this.setTitle(this.__com_eteks_sweethome3d_viewcontroller_ImportedTextureWizardController_preferences.getLocalizedString(ImportedTextureWizardController, this.texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
        this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
        this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
        this.setStepState(this.textureImageStepState);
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
        if (this.category == null) {
            // Java hands the null category to TexturesCatalog.add, which throws where it first reads it: its binary search compares
            // it with a category of the catalogue (TexturesCategory.compareTo reads category.name), or, in a catalogue without any,
            // it reads its name to make a new one (TexturesCatalog.java:79-82; defect 313)
            throw new TypeError(catalog.getCategoriesCount() > 0 ? 'Cannot read field "name" because "category" is null'
                : 'Cannot invoke "com.eteks.sweethome3d.model.TexturesCategory.getName()" because "category" is null');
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
            __parent.addPropertyChangeListener("IMAGE", (evt: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getImage() != null);
            });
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


    /**
     * Texture image attributes step state (last step).
     * @class
     * @extends ImportedTextureWizardController.ImportedTextureWizardStepState
     */
    export class TextureAttributesStepState extends ImportedTextureWizardController.ImportedTextureWizardStepState {
        public __parent: any;
        widthChangeListener: (ev: PropertyChangeEvent) => void;

        heightChangeListener: (ev: PropertyChangeEvent) => void;

        nameAndCategoryChangeListener: (ev: PropertyChangeEvent) => void;

        public constructor(__parent: any) {
            super(__parent);
            this.__parent = __parent;
            this.widthChangeListener = (ev: PropertyChangeEvent) => {
                this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
                const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                this.__parent.setHeight(Math.fround(this.__parent.getHeight() * ratio));
                this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            };
            this.heightChangeListener = (ev: PropertyChangeEvent) => {
                this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
                const ratio: number = Math.fround(<number>ev.getNewValue() / <number>ev.getOldValue());
                this.__parent.setWidth(Math.fround(this.__parent.getWidth() * ratio));
                this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            };
            this.nameAndCategoryChangeListener = (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.isTextureNameValid());
            };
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


}


