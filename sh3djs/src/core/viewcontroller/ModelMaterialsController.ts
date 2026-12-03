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
 * A MVC controller for model materials choice.
 * @author Emmanuel Puybaret
 */
class ModelMaterialsController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ModelMaterialsController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly title: string;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private materialsChoiceView: View | null = null;

    private textureController: TextureChoiceController | null = null;

    private model: Content | null = null;

    private modelCreator: string | null = null;

    private modelWidth = 0;

    private modelDepth = 0;

    private modelHeight = 0;

    private modelRotation: number[][] | null = null;

    private modelTransformations: Transformation[] | null = null;

    private modelFlags = 0;

    private materials: HomeMaterial[] | null = null;

    public constructor(title: string, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null) {
        this.title = title;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /** Returns the view associated with this controller. */
    public getView(): View {
        if (this.materialsChoiceView == null) {
            this.materialsChoiceView = this.viewFactory.createModelMaterialsView(this.preferences, this);
        }
        return this.materialsChoiceView;
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: ModelMaterialsController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ModelMaterialsController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: ModelMaterialsController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ModelMaterialsController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Sets the 3D model which materials are displayed by the view
     * and fires a <code>PropertyChangeEvent</code>.
     */
    public setModel(model: Content | null): void {
        if (this.model !== model) {
            const oldModel = this.model;
            this.model = model;
            this.propertyChangeSupport.firePropertyChange("MODEL", oldModel, model);
        }
    }

    /** Returns the 3D model which materials are displayed by the view. */
    public getModel(): Content | null {
        return this.model;
    }

    /** Sets the creator of the 3D model displayed by the view. */
    public setModelCreator(modelCreator: string | null): void {
        this.modelCreator = modelCreator;
    }

    /** Returns the creator of the 3D model displayed by the view. */
    public getModelCreator(): string | null {
        return this.modelCreator;
    }

    /**
     * Sets the rotation of the 3D model used to preview materials change (package-private in Java), as the floats Java's
     * <code>float [][]</code> holds (defect 338).
     */
    public setModelRotation(modelRotation: number[][] | null): void {
        this.modelRotation = ModelMaterialsController.floatRotation(modelRotation);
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

    /** Returns the rotation of the 3D model used to preview materials change. */
    public getModelRotation(): number[][] | null {
        return this.modelRotation;
    }

    /** Sets the transformations of the 3D model used to preview materials change (package-private in Java). */
    public setModelTransformations(modelTransformations: Transformation[] | null): void {
        this.modelTransformations = modelTransformations;
    }

    /** Returns the transformations of the 3D model used to preview materials change. */
    public getModelTransformations(): Transformation[] | null {
        return this.modelTransformations;
    }

    /** Sets the size of the 3D model used to preview materials change, three Java floats (defect 315; package-private in Java). */
    public setModelSize(width: number, depth: number, height: number): void {
        this.modelWidth = Math.fround(width);
        this.modelDepth = Math.fround(depth);
        this.modelHeight = Math.fround(height);
    }

    /** Returns the width of the 3D model used to preview materials change. */
    public getModelWidth(): number {
        return this.modelWidth;
    }

    /** Returns the depth of the 3D model used to preview materials change. */
    public getModelDepth(): number {
        return this.modelDepth;
    }

    /** Returns the height of the 3D model used to preview materials change. */
    public getModelHeight(): number {
        return this.modelHeight;
    }

    /**
     * Sets whether the 3D model used to preview materials change should show back face (package-private in Java).
     * @deprecated Prefer use {@link #setModelFlags} with {@link PieceOfFurniture#SHOW_BACK_FACE} flag.
     */
    public setBackFaceShown(backFaceShown: boolean): void {
        this.setModelFlags((this.getModelFlags() & ~PieceOfFurniture.SHOW_BACK_FACE) | (backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0));
    }

    /** Returns <code>true</code> if the 3D model used to preview materials change should show back face. */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /** Sets the flags applied to the 3D model used to preview materials change. */
    public setModelFlags(modelFlags: number): void {
        this.modelFlags = modelFlags;
    }

    /** Returns the flags applied to the 3D model used to preview materials change. */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /** Sets the materials displayed by view and fires a <code>PropertyChangeEvent</code>. */
    public setMaterials(materials: HomeMaterial[] | null): void {
        if (!Arrays.equals(this.materials, materials)) {
            const oldMaterials = this.materials;
            this.materials = materials;
            this.propertyChangeSupport.firePropertyChange("MATERIALS", oldMaterials, materials);
        }
    }

    /** Returns the materials displayed by view. */
    public getMaterials(): HomeMaterial[] | null {
        return this.materials;
    }

    /** Returns the text that should be displayed as materials choice dialog title. */
    public getDialogTitle(): string {
        return this.title;
    }

    /** Returns the texture controller of the model materials. */
    public getTextureController(): TextureChoiceController {
        if (this.textureController == null) {
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(ModelMaterialsController, "textureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
        }
        return this.textureController;
    }
}

namespace ModelMaterialsController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "MODEL" | "MATERIALS";
}
