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
 * Creates the controller of room view with undo support.
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 * @author Emmanuel Puybaret
 */
class BaseboardChoiceController implements Controller {
    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ textureController: TextureChoiceController;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ view: View;

    /*private*/ visible: boolean;

    /*private*/ thickness: number;

    /*private*/ height: number;

    /*private*/ maxHeight: number;

    /*private*/ color: number;

    /*private*/ paint: BaseboardChoiceController.BaseboardPaint;

    public constructor(preferences: any, viewFactory: ViewFactory, contentManager: ContentManager) {
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.textureController === undefined) { this.textureController = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.view === undefined) { this.view = null; }
        if (this.visible === undefined) { this.visible = null; }
        if (this.thickness === undefined) { this.thickness = null; }
        if (this.height === undefined) { this.height = null; }
        if (this.maxHeight === undefined) { this.maxHeight = null; }
        if (this.color === undefined) { this.color = null; }
        if (this.paint === undefined) { this.paint = null; }
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /**
     * Returns the texture controller of the baseboard.
     * @return {TextureChoiceController}
     */
    public getTextureController(): TextureChoiceController {
        if (this.textureController == null){
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(BaseboardChoiceController, "baseboardTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.textureController.addPropertyChangeListener("TEXTURE", new BaseboardChoiceController.BaseboardChoiceController$0(this));
        }
        return this.textureController;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): View {
        if (this.view == null){
            this.view = this.viewFactory.createBaseboardChoiceView(this.preferences, this);
        }
        return this.view;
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
     * Returns <code>true</code> if the baseboard should be visible.
     * @return {boolean}
     */
    public getVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether the baseboard should be visible.
     * @param {boolean} baseboardVisible
     */
    public setVisible(baseboardVisible: boolean) {
        if (baseboardVisible !== this.visible){
            const oldVisible: boolean = this.visible;
            this.visible = baseboardVisible;
            this.propertyChangeSupport.firePropertyChange(/* name */"VISIBLE", oldVisible, baseboardVisible);
        }
    }

    /**
     * Sets the edited thickness of the baseboard.
     * @param {number} baseboardThickness
     */
    public setThickness(baseboardThickness: number) {
        // a Java Float: its float, compared by reference (a new Float always replaces the held one, java.beans then fires unless Float.equals holds: defect 316)
        if (baseboardThickness != null) {
            baseboardThickness = Math.fround(baseboardThickness);
        }
        if (!Object.is(baseboardThickness, this.thickness)){
            const oldThickness: number = this.thickness;
            this.thickness = baseboardThickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"THICKNESS", oldThickness, baseboardThickness);
        }
    }

    /**
     * Returns the edited thickness of the baseboard.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Sets the edited height of the baseboard.
     * @param {number} baseboardHeight
     */
    public setHeight(baseboardHeight: number) {
        // a Java Float: its float, compared by reference (a new Float always replaces the held one, java.beans then fires unless Float.equals holds: defect 316)
        if (baseboardHeight != null) {
            baseboardHeight = Math.fround(baseboardHeight);
        }
        if (!Object.is(baseboardHeight, this.height)){
            const oldHeight: number = this.height;
            this.height = baseboardHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, baseboardHeight);
        }
    }

    /**
     * Returns the edited height of the baseboard.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the maximum height allowed for the edited baseboard.
     * @param {number} maxHeight
     */
    public setMaxHeight(maxHeight: number) {
        if (maxHeight != null) {
            maxHeight = Math.fround(maxHeight);
        }
        if (this.maxHeight == null || !Object.is(maxHeight, this.maxHeight)){
            const oldMaxHeight: number = this.maxHeight;
            this.maxHeight = maxHeight;
            this.propertyChangeSupport.firePropertyChange(/* name */"MAX_HEIGHT", oldMaxHeight, maxHeight);
        }
    }

    /**
     * Returns the maximum height allowed for the edited baseboard.
     * @return {number}
     */
    public getMaxHeight(): number {
        return this.maxHeight;
    }

    /**
     * Sets the edited color of the baseboard.
     * @param {number} baseboardColor
     */
    public setColor(baseboardColor: number) {
        if (baseboardColor !== this.color){
            const oldColor: number = this.color;
            this.color = baseboardColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"COLOR", oldColor, baseboardColor);
            this.setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
        }
    }

    /**
     * Returns the edited color of the baseboard.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets whether the baseboard is as its wall, colored, textured or unknown painted.
     * @param {BaseboardChoiceController.BaseboardPaint} baseboardPaint
     */
    public setPaint(baseboardPaint: BaseboardChoiceController.BaseboardPaint) {
        if (baseboardPaint !== this.paint){
            const oldPaint: BaseboardChoiceController.BaseboardPaint = this.paint;
            this.paint = baseboardPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"PAINT", oldPaint, baseboardPaint);
        }
    }

    /**
     * Returns whether the baseboard side is colored, textured or unknown painted.
     * @return {BaseboardChoiceController.BaseboardPaint} {@link BaseboardPaint#DEFAULT}, {@link BaseboardPaint#COLORED}, {@link BaseboardPaint#TEXTURED} or <code>null</code>
     */
    public getPaint(): BaseboardChoiceController.BaseboardPaint {
        return this.paint;
    }

    /**
     * Set controller properties from the given <code>baseboard</code>.
     * @param {Baseboard} baseboard
     */
    public setBaseboard(baseboard: Baseboard) {
        if (baseboard == null){
            this.setVisible(false);
            this.setThickness(null);
            this.setHeight(null);
            this.setColor(null);
            this.getTextureController().setTexture(null);
            this.setPaint(null);
        } else {
            this.setVisible(true);
            this.setThickness(baseboard.getThickness());
            this.setHeight(baseboard.getHeight());
            if (baseboard.getTexture() != null){
                this.setColor(null);
                this.getTextureController().setTexture(baseboard.getTexture());
                this.setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (baseboard.getColor() != null){
                this.getTextureController().setTexture(null);
                this.setColor(baseboard.getColor());
            } else {
                this.setColor(null);
                this.getTextureController().setTexture(null);
                this.setPaint(BaseboardChoiceController.BaseboardPaint.DEFAULT);
            }
        }
    }
}
BaseboardChoiceController["__class"] = "com.eteks.sweethome3d.viewcontroller.BaseboardChoiceController";
BaseboardChoiceController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace BaseboardChoiceController {

    /**
     * The possible values for {@linkplain #getPaint() paint type}.
     * @enum
     * @property {BaseboardChoiceController.BaseboardPaint} DEFAULT
     * @property {BaseboardChoiceController.BaseboardPaint} COLORED
     * @property {BaseboardChoiceController.BaseboardPaint} TEXTURED
     * @class
     */
    export enum BaseboardPaint {
        DEFAULT, COLORED, TEXTURED
    }

    export class BaseboardChoiceController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


