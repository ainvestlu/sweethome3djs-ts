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
 * Wizard controller to manage the import of textures in the catalog.
 * @author Emmanuel Puybaret
 */
class ImportedTextureWizardController extends WizardController<ImportedTextureWizardController.Property,
        ImportedTextureWizardController.ImportedTextureWizardStepState> {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly texture: CatalogTexture | null;

    private readonly textureName: string | null;

    private readonly contentManager: ContentManager | null;

    private readonly textureImageStepState: ImportedTextureWizardController.ImportedTextureWizardStepState;

    private readonly textureAttributesStepState: ImportedTextureWizardController.ImportedTextureWizardStepState;

    private stepsView: View | null;

    private step: ImportedTextureWizardController.Step | null;

    private image: Content | null;

    private name: string | null;

    private category: TexturesCategory | null;

    private creator: string | null;

    private width: number;

    private height: number;

    /**
     * Creates a controller that edits a new catalog texture.
     * @java ImportedTextureWizardController(com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedTextureWizardController.PreferencesArguments);
    /**
     * Creates a controller that edits a new catalog texture with a given <code>textureName</code>.
     * @java ImportedTextureWizardController(java.lang.String,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedTextureWizardController.TextureNameArguments);
    /**
     * Creates a controller that edits <code>texture</code> values.
     * @java ImportedTextureWizardController(com.eteks.sweethome3d.model.CatalogTexture,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,com.eteks.sweethome3d.viewcontroller.ContentManager)
     */
    public constructor(...args: ImportedTextureWizardController.TextureArguments);
    public constructor(...args: ImportedTextureWizardController.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): each public constructor calls the private one with the other argument
        // null (ImportedTextureWizardController.java:65-90, 92-112), which the fields set in the branches stand for; TypeScript narrows
        // the union of the shapes by the number of arguments and the guard. A null texture takes the name's branch, with the same
        // fields (ITWC:79, 89).
        if (args.length === 3) {
            const [preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.texture = null;
            this.textureName = null;
            this.contentManager = contentManager;
        } else if (ImportedTextureWizardController.isTextureArguments(args)) {
            const [texture, preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.texture = texture;
            this.textureName = null;
            this.contentManager = contentManager;
        } else {
            const [textureName, preferences, viewFactory, contentManager] = args;
            super(preferences, viewFactory);
            this.texture = null;
            this.textureName = textureName;
            this.contentManager = contentManager;
        }
        // Java's default values (TypeScript refuses initialisers beside a super(...) in branches, TS2401)
        this.stepsView = null;
        this.step = null;
        this.image = null;
        this.name = null;
        this.category = null;
        this.creator = null;
        this.width = 0;
        this.height = 0;
        this.setTitle(this.preferences.getLocalizedString(ImportedTextureWizardController,
            this.texture == null ? "importTextureWizard.title" : "modifyTextureWizard.title"));
        // Initialize states
        this.textureImageStepState = new ImportedTextureWizardController.TextureImageStepState(this);
        this.textureAttributesStepState = new ImportedTextureWizardController.TextureAttributesStepState(this);
        this.setStepState(this.textureImageStepState);
    }

    /** Returns <code>true</code> for the arguments of the texture's shape: a texture first, where the name's shape has a string. */
    private static isTextureArguments(args: ImportedTextureWizardController.TextureNameArguments | ImportedTextureWizardController.TextureArguments):
            args is ImportedTextureWizardController.TextureArguments {
        return args[0] instanceof CatalogTexture;
    }

    /** Changes background image in model and posts an undoable operation. */
    public finish(): void {
        const newTexture = new CatalogTexture(null, this.getName(), this.getImage(), this.getWidth(), this.getHeight(), this.getCreator(), true);
        // Remove the edited texture from catalog
        const catalog = this.preferences.getTexturesCatalog();
        if (this.texture != null) {
            catalog.delete(this.texture);
        }
        const category = this.category;
        if (category == null) {
            // Java hands the null category to TexturesCatalog.add, which throws where it first reads it: its binary search compares
            // it with a category of the catalogue (TexturesCategory.compareTo reads category.name), or, in a catalogue without any,
            // it reads its name to make a new one (TexturesCatalog.java:79-82; defect 313)
            throw new TypeError(catalog.getCategoriesCount() > 0 ? 'Cannot read field "name" because "category" is null'
                : 'Cannot invoke "com.eteks.sweethome3d.model.TexturesCategory.getName()" because "category" is null');
        }
        catalog.add(category, newTexture);
    }

    /** Returns the content manager of this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /** Returns the texture image step state (<code>protected</code> in Java, as the getter below). */
    public getTextureImageStepState(): ImportedTextureWizardController.ImportedTextureWizardStepState {
        return this.textureImageStepState;
    }

    /** Returns the texture attributes step state. */
    public getTextureAttributesStepState(): ImportedTextureWizardController.ImportedTextureWizardStepState {
        return this.textureAttributesStepState;
    }

    /** Returns the unique wizard view used for all steps (<code>protected</code> in Java: the step states call it). */
    public getStepsView(): View {
        // Create view lazily only once it's needed
        if (this.stepsView == null) {
            this.stepsView = this.viewFactory.createImportedTextureWizardStepsView(this.texture, this.textureName, this.preferences, this);
        }
        return this.stepsView;
    }

    /** Switch in the wizard view to the given <code>step</code> (<code>protected</code> in Java: the step states call it). */
    public setStep(step: ImportedTextureWizardController.Step): void {
        if (step !== this.step) {
            const oldStep = this.step;
            this.step = step;
            this.propertyChangeSupport.firePropertyChange("STEP", oldStep, step);
        }
    }

    /** Returns the current step in wizard view. */
    public getStep(): ImportedTextureWizardController.Step | null {
        return this.step;
    }

    /** Sets the image content of the imported texture. */
    public setImage(image: Content | null): void {
        if (image !== this.image) {
            const oldImage = this.image;
            this.image = image;
            this.propertyChangeSupport.firePropertyChange("IMAGE", oldImage, image);
        }
    }

    /** Returns the image content of the imported texture. */
    public getImage(): Content | null {
        return this.image;
    }

    /** Returns the name of the imported texture. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the name of the imported texture. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            // Java's own test (ITWC:233): the support is never null here
            if (this.propertyChangeSupport != null) {
                this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
            }
        }
    }

    /** Returns the category of the imported texture. */
    public getCategory(): TexturesCategory | null {
        return this.category;
    }

    /** Sets the category of the imported texture. */
    public setCategory(category: TexturesCategory | null): void {
        if (category !== this.category) {
            const oldCategory = this.category;
            this.category = category;
            this.propertyChangeSupport.firePropertyChange("CATEGORY", oldCategory, category);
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
            // Java's own test (ITWC:273): the support is never null here
            if (this.propertyChangeSupport != null) {
                this.propertyChangeSupport.firePropertyChange("CREATOR", oldCreator, creator);
            }
        }
    }

    /** Returns the width. */
    public getWidth(): number {
        return this.width;
    }

    /** Sets the width of the imported texture; a Java <code>float</code> (defect 306). */
    public setWidth(width: number): void {
        width = Math.fround(width);
        if (width !== this.width) {
            const oldWidth = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange("WIDTH", oldWidth, width);
        }
    }

    /** Returns the height. */
    public getHeight(): number {
        return this.height;
    }

    /** Sets the size of the imported texture; a Java <code>float</code> (defect 306). */
    public setHeight(height: number): void {
        height = Math.fround(height);
        if (height !== this.height) {
            const oldHeight = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, height);
        }
    }

    /** Returns <code>true</code> if texture name is valid. */
    public isTextureNameValid(): boolean {
        return this.name != null && this.name.length > 0 && this.category != null;
    }
}

namespace ImportedTextureWizardController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "STEP" | "IMAGE" | "NAME" | "CATEGORY" | "CREATOR" | "WIDTH" | "HEIGHT";

    export enum Step {
        IMAGE, ATTRIBUTES
    }

    /** ITWC:65. */
    export type PreferencesArguments = [preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null];

    /** ITWC:75. */
    export type TextureNameArguments = [textureName: string | null, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** ITWC:85. */
    export type TextureArguments = [texture: CatalogTexture, preferences: UserPreferences, viewFactory: ViewFactory,
        contentManager: ContentManager | null];

    /** The arguments of any of the constructors. */
    export type Arguments = PreferencesArguments | TextureNameArguments | TextureArguments;

    /**
     * Step state superclass. All step state share the same step view, that will display a different component depending on their
     * class name. <code>__parent</code> is the enclosing controller, Java's <code>ImportedTextureWizardController.this</code>.
     */
    export abstract class ImportedTextureWizardStepState extends WizardController.WizardControllerStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.ImportedTextureWizardStepState";

        protected readonly __parent: ImportedTextureWizardController;

        private readonly icon: string = "resources/importedTextureWizard.png";

        public constructor(__parent: ImportedTextureWizardController) {
            super();
            this.__parent = __parent;
        }

        public abstract getStep(): ImportedTextureWizardController.Step;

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

    /** Texture image choice step state (first step). */
    export class TextureImageStepState extends ImportedTextureWizardController.ImportedTextureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.TextureImageStepState";

        public constructor(__parent: ImportedTextureWizardController) {
            super(__parent);
            __parent.addPropertyChangeListener("IMAGE", (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.getImage() != null);
            });
        }

        public enter(): void {
            super.enter();
            this.setFirstStep(true);
            this.setNextStepEnabled(this.__parent.getImage() != null);
        }

        public getStep(): ImportedTextureWizardController.Step {
            return ImportedTextureWizardController.Step.IMAGE;
        }

        public goToNextStep(): void {
            this.__parent.setStepState(this.__parent.getTextureAttributesStepState());
        }
    }

    /** Texture image attributes step state (last step). */
    export class TextureAttributesStepState extends ImportedTextureWizardController.ImportedTextureWizardStepState {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ImportedTextureWizardController.TextureAttributesStepState";

        private readonly widthChangeListener: (ev: PropertyChangeEvent) => void;

        private readonly heightChangeListener: (ev: PropertyChangeEvent) => void;

        private readonly nameAndCategoryChangeListener: (ev: PropertyChangeEvent) => void;

        public constructor(__parent: ImportedTextureWizardController) {
            super(__parent);
            // The ratio of the new size to the old one, a float quotient of two Floats, and the product a float (defect 307)
            this.widthChangeListener = (ev: PropertyChangeEvent) => {
                this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
                const newWidth: number = ev.getNewValue();
                const oldWidth: number = ev.getOldValue();
                const ratio = Math.fround(newWidth / oldWidth);
                this.__parent.setHeight(Math.fround(this.__parent.getHeight() * ratio));
                this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            };
            this.heightChangeListener = (ev: PropertyChangeEvent) => {
                this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
                const newHeight: number = ev.getNewValue();
                const oldHeight: number = ev.getOldValue();
                const ratio = Math.fround(newHeight / oldHeight);
                this.__parent.setWidth(Math.fround(this.__parent.getWidth() * ratio));
                this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            };
            this.nameAndCategoryChangeListener = (ev: PropertyChangeEvent) => {
                this.setNextStepEnabled(this.__parent.isTextureNameValid());
            };
        }

        public enter(): void {
            super.enter();
            this.setLastStep(true);
            this.__parent.addPropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.addPropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.addPropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.addPropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
            // Last step is always valid by default
            this.setNextStepEnabled(this.__parent.isTextureNameValid());
        }

        public getStep(): ImportedTextureWizardController.Step {
            return ImportedTextureWizardController.Step.ATTRIBUTES;
        }

        public goBackToPreviousStep(): void {
            this.__parent.setStepState(this.__parent.getTextureImageStepState());
        }

        public exit(): void {
            this.__parent.removePropertyChangeListener("WIDTH", this.widthChangeListener);
            this.__parent.removePropertyChangeListener("HEIGHT", this.heightChangeListener);
            this.__parent.removePropertyChangeListener("NAME", this.nameAndCategoryChangeListener);
            this.__parent.removePropertyChangeListener("CATEGORY", this.nameAndCategoryChangeListener);
        }
    }
}
