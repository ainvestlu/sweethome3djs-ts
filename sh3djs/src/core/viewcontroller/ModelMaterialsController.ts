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
 * @param {string} title
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 */
class ModelMaterialsController implements Controller {
    /*private*/ title: string;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ materialsChoiceView: View;

    /*private*/ textureController: TextureChoiceController;

    /*private*/ model: Content;

    /*private*/ modelCreator: string;

    /*private*/ modelWidth: number;

    /*private*/ modelDepth: number;

    /*private*/ modelHeight: number;

    /*private*/ modelRotation: number[][];

    /*private*/ modelTransformations: Transformation[];

    /*private*/ modelFlags: number;

    /*private*/ materials: HomeMaterial[];

    public constructor(title: string, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager) {
        if (this.title === undefined) { this.title = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.materialsChoiceView === undefined) { this.materialsChoiceView = null; }
        if (this.textureController === undefined) { this.textureController = null; }
        if (this.model === undefined) { this.model = null; }
        if (this.modelCreator === undefined) { this.modelCreator = null; }
        if (this.modelWidth === undefined) { this.modelWidth = 0; }
        if (this.modelDepth === undefined) { this.modelDepth = 0; }
        if (this.modelHeight === undefined) { this.modelHeight = 0; }
        if (this.modelRotation === undefined) { this.modelRotation = null; }
        if (this.modelTransformations === undefined) { this.modelTransformations = null; }
        if (this.modelFlags === undefined) { this.modelFlags = 0; }
        if (this.materials === undefined) { this.materials = null; }
        this.title = title;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): View {
        if (this.materialsChoiceView == null){
            this.materialsChoiceView = this.viewFactory.createModelMaterialsView(this.preferences, this);
        }
        return this.materialsChoiceView;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Sets the 3D model which materials are displayed by the view
     * and fires a <code>PropertyChangeEvent</code>.
     * @param {Object} model
     */
    public setModel(model: Content) {
        if (this.model !== model){
            const oldModel: Content = this.model;
            this.model = model;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODEL", oldModel, model);
        }
    }

    /**
     * Returns the 3D model which materials are displayed by the view.
     * @return {Object}
     */
    public getModel(): Content {
        return this.model;
    }

    /**
     * Sets the creator of the 3D model displayed by the view.
     * @param {string} modelCreator
     */
    public setModelCreator(modelCreator: string) {
        this.modelCreator = modelCreator;
    }

    /**
     * Returns the creator of the 3D model displayed by the view.
     * @return {string}
     */
    public getModelCreator(): string {
        return this.modelCreator;
    }

    /**
     * Sets the rotation of the 3D model used to preview materials change.
     * @param {float[][]} modelRotation
     * @private
     */
    setModelRotation(modelRotation: number[][]) {
        this.modelRotation = modelRotation;
    }

    /**
     * Returns the rotation of the 3D model used to preview materials change.
     * @return {float[][]}
     */
    public getModelRotation(): number[][] {
        return this.modelRotation;
    }

    /**
     * Sets the transformations of the 3D model used to preview materials change.
     * @param {com.eteks.sweethome3d.model.Transformation[]} modelTransformations
     * @private
     */
    setModelTransformations(modelTransformations: Transformation[]) {
        this.modelTransformations = modelTransformations;
    }

    /**
     * Returns the transformations of the 3D model used to preview materials change.
     * @return {com.eteks.sweethome3d.model.Transformation[]}
     */
    public getModelTransformations(): Transformation[] {
        return this.modelTransformations;
    }

    /**
     * Sets the size of the 3D model used to preview materials change.
     * @param {number} width
     * @param {number} depth
     * @param {number} height
     * @private
     */
    setModelSize(width: number, depth: number, height: number) {
        this.modelWidth = Math.fround(width);
        this.modelDepth = Math.fround(depth);
        this.modelHeight = Math.fround(height);
    }

    /**
     * Returns the width of the 3D model used to preview materials change.
     * @return {number}
     */
    public getModelWidth(): number {
        return this.modelWidth;
    }

    /**
     * Returns the depth of the 3D model used to preview materials change.
     * @return {number}
     */
    public getModelDepth(): number {
        return this.modelDepth;
    }

    /**
     * Returns the height of the 3D model used to preview materials change.
     * @return {number}
     */
    public getModelHeight(): number {
        return this.modelHeight;
    }

    /**
     * Sets whether the 3D model used to preview materials change should show back face.
     * @deprecated Prefer use {@link #setModelFlags} with {@link PieceOfFurniture#SHOW_BACK_FACE} flag.
     * @param {boolean} backFaceShown
     * @private
     */
    setBackFaceShown(backFaceShown: boolean) {
        this.setModelFlags((this.getModelFlags() & ~PieceOfFurniture.SHOW_BACK_FACE) | (backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0));
    }

    /**
     * Returns <code>true</code> if the 3D model used to preview materials change should show back face.
     * @return {boolean}
     */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /**
     * Sets the flags applied to the 3D model used to preview materials change.
     * @param {number} modelFlags
     */
    public setModelFlags(modelFlags: number) {
        this.modelFlags = modelFlags;
    }

    /**
     * Returns the flags applied to the 3D model used to preview materials change.
     * @return {number}
     */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /**
     * Sets the materials displayed by view and fires a <code>PropertyChangeEvent</code>.
     * @param {com.eteks.sweethome3d.model.HomeMaterial[]} materials
     */
    public setMaterials(materials: HomeMaterial[]) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(this.materials, materials)){
            const oldMaterials: HomeMaterial[] = this.materials;
            this.materials = materials;
            this.propertyChangeSupport.firePropertyChange(/* name */"MATERIALS", oldMaterials, materials);
        }
    }

    /**
     * Returns the materials displayed by view.
     * @return {com.eteks.sweethome3d.model.HomeMaterial[]}
     */
    public getMaterials(): HomeMaterial[] {
        return this.materials;
    }

    /**
     * Returns the text that should be displayed as materials choice dialog title.
     * @return {string}
     */
    public getDialogTitle(): string {
        return this.title;
    }

    /**
     * Returns the texture controller of the model materials.
     * @return {TextureChoiceController}
     */
    public getTextureController(): TextureChoiceController {
        if (this.textureController == null){
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(ModelMaterialsController, "textureTitle"), this.preferences, this.viewFactory, this.contentManager);
        }
        return this.textureController;
    }
}
ModelMaterialsController["__class"] = "com.eteks.sweethome3d.viewcontroller.ModelMaterialsController";
ModelMaterialsController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



