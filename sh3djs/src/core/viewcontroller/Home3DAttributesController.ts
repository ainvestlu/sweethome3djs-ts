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
 * Creates the controller of 3D view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class Home3DAttributesController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ groundTextureController: TextureChoiceController;

    /*private*/ skyTextureController: TextureChoiceController;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ home3DAttributesView: DialogView;

    /*private*/ groundColor: number;

    /*private*/ groundPaint: Home3DAttributesController.EnvironmentPaint;

    /*private*/ backgroundImageVisibleOnGround3D: boolean;

    /*private*/ skyColor: number;

    /*private*/ skyPaint: Home3DAttributesController.EnvironmentPaint;

    /*private*/ lightColor: number;

    /*private*/ wallsAlpha: number;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.groundTextureController === undefined) { this.groundTextureController = null; }
        if (this.skyTextureController === undefined) { this.skyTextureController = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.home3DAttributesView === undefined) { this.home3DAttributesView = null; }
        if (this.groundColor === undefined) { this.groundColor = 0; }
        if (this.groundPaint === undefined) { this.groundPaint = null; }
        if (this.backgroundImageVisibleOnGround3D === undefined) { this.backgroundImageVisibleOnGround3D = false; }
        if (this.skyColor === undefined) { this.skyColor = 0; }
        if (this.skyPaint === undefined) { this.skyPaint = null; }
        if (this.lightColor === undefined) { this.lightColor = 0; }
        if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the texture controller of the ground.
     * @return {TextureChoiceController}
     */
    public getGroundTextureController(): TextureChoiceController {
        if (this.groundTextureController == null){
            this.groundTextureController = new TextureChoiceController(this.preferences.getLocalizedString(Home3DAttributesController, "groundTextureTitle"), this.preferences, this.viewFactory, this.contentManager);
            this.groundTextureController.addPropertyChangeListener("TEXTURE", new Home3DAttributesController.Home3DAttributesController$0(this));
        }
        return this.groundTextureController;
    }

    /**
     * Returns the texture controller of the sky.
     * @return {TextureChoiceController}
     */
    public getSkyTextureController(): TextureChoiceController {
        if (this.skyTextureController == null){
            this.skyTextureController = new TextureChoiceController(this.preferences.getLocalizedString(Home3DAttributesController, "skyTextureTitle"), false, this.preferences, this.viewFactory, this.contentManager);
            this.skyTextureController.addPropertyChangeListener("TEXTURE", new Home3DAttributesController.Home3DAttributesController$1(this));
        }
        return this.skyTextureController;
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.home3DAttributesView == null){
            this.home3DAttributesView = this.viewFactory.createHome3DAttributesView(this.preferences, this);
        }
        return this.home3DAttributesView;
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController$Property.name()" because "property" is null'); // defect 354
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController$Property.name()" because "property" is null'); // defect 354
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from the 3D attributes of the home edited by this controller.
     */
    updateProperties() {
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        this.setGroundColor(homeEnvironment.getGroundColor());
        const groundTexture: HomeTexture = homeEnvironment.getGroundTexture();
        this.getGroundTextureController().setTexture(groundTexture);
        if (groundTexture != null){
            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        } else {
            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
        this.setBackgroundImageVisibleOnGround3D(homeEnvironment.isBackgroundImageVisibleOnGround3D());
        this.setSkyColor(homeEnvironment.getSkyColor());
        const skyTexture: HomeTexture = homeEnvironment.getSkyTexture();
        this.getSkyTextureController().setTexture(skyTexture);
        if (skyTexture != null){
            this.setSkyPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        } else {
            this.setSkyPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
        this.setLightColor(homeEnvironment.getLightColor());
        this.setWallsAlpha(homeEnvironment.getWallsAlpha());
    }

    /**
     * Sets the edited ground color.
     * @param {number} groundColor
     */
    public setGroundColor(groundColor: number) {
        if (groundColor !== this.groundColor){
            const oldGroundColor: number = this.groundColor;
            this.groundColor = groundColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"GROUND_COLOR", oldGroundColor, groundColor);
            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
    }

    /**
     * Returns the edited ground color.
     * @return {number}
     */
    public getGroundColor(): number {
        return this.groundColor;
    }

    /**
     * Sets whether the ground is colored or textured.
     * @param {Home3DAttributesController.EnvironmentPaint} groundPaint
     */
    public setGroundPaint(groundPaint: Home3DAttributesController.EnvironmentPaint) {
        if (groundPaint !== this.groundPaint){
            const oldGroundPaint: Home3DAttributesController.EnvironmentPaint = this.groundPaint;
            this.groundPaint = groundPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"GROUND_PAINT", oldGroundPaint, groundPaint);
        }
    }

    /**
     * Returns whether the ground is colored or textured.
     * @return {Home3DAttributesController.EnvironmentPaint}
     */
    public getGroundPaint(): Home3DAttributesController.EnvironmentPaint {
        return this.groundPaint;
    }

    /**
     * Returns <code>true</code> if the background image should be displayed on the ground in 3D.
     * @return {boolean}
     */
    public isBackgroundImageVisibleOnGround3D(): boolean {
        return this.backgroundImageVisibleOnGround3D;
    }

    /**
     * Sets whether the background image should be displayed on the ground in 3D.
     * @param {boolean} backgroundImageVisibleOnGround3D
     */
    public setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D: boolean) {
        if (this.backgroundImageVisibleOnGround3D !== backgroundImageVisibleOnGround3D){
            this.backgroundImageVisibleOnGround3D = backgroundImageVisibleOnGround3D;
            this.propertyChangeSupport.firePropertyChange(/* name */"BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D", !backgroundImageVisibleOnGround3D, backgroundImageVisibleOnGround3D);
        }
    }

    /**
     * Sets the edited sky color.
     * @param {number} skyColor
     */
    public setSkyColor(skyColor: number) {
        if (skyColor !== this.skyColor){
            const oldSkyColor: number = this.skyColor;
            this.skyColor = skyColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"SKY_COLOR", oldSkyColor, skyColor);
        }
    }

    /**
     * Returns the edited sky color.
     * @return {number}
     */
    public getSkyColor(): number {
        return this.skyColor;
    }

    /**
     * Sets whether the sky is colored or textured.
     * @param {Home3DAttributesController.EnvironmentPaint} skyPaint
     */
    public setSkyPaint(skyPaint: Home3DAttributesController.EnvironmentPaint) {
        if (skyPaint !== this.skyPaint){
            const oldSkyPaint: Home3DAttributesController.EnvironmentPaint = this.skyPaint;
            this.skyPaint = skyPaint;
            this.propertyChangeSupport.firePropertyChange(/* name */"SKY_PAINT", oldSkyPaint, skyPaint);
        }
    }

    /**
     * Returns whether the sky is colored or textured.
     * @return {Home3DAttributesController.EnvironmentPaint}
     */
    public getSkyPaint(): Home3DAttributesController.EnvironmentPaint {
        return this.skyPaint;
    }

    /**
     * Sets the edited light color.
     * @param {number} lightColor
     */
    public setLightColor(lightColor: number) {
        if (lightColor !== this.lightColor){
            const oldLightColor: number = this.lightColor;
            this.lightColor = lightColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"LIGHT_COLOR", oldLightColor, lightColor);
        }
    }

    /**
     * Returns the edited light color.
     * @return {number}
     */
    public getLightColor(): number {
        return this.lightColor;
    }

    /**
     * Sets the edited walls transparency alpha.
     * @param {number} wallsAlpha
     */
    public setWallsAlpha(wallsAlpha: number) {
        wallsAlpha = Math.fround(wallsAlpha); // a Java float parameter (defect 353)
        if (wallsAlpha !== this.wallsAlpha){
            const oldWallsAlpha: number = this.wallsAlpha;
            this.wallsAlpha = wallsAlpha;
            this.propertyChangeSupport.firePropertyChange(/* name */"WALLS_ALPHA", oldWallsAlpha, wallsAlpha);
        }
    }

    /**
     * Returns the edited walls transparency alpha.
     * @return {number}
     */
    public getWallsAlpha(): number {
        return this.wallsAlpha;
    }

    /**
     * Controls the modification of the 3D attributes of the edited home.
     */
    public modify3DAttributes() {
        const groundColor: number = this.getGroundColor();
        const groundTexture: HomeTexture = this.getGroundPaint() === Home3DAttributesController.EnvironmentPaint.TEXTURED ? this.getGroundTextureController().getTexture() : null;
        const backgroundImageVisibleOnGround3D: boolean = this.isBackgroundImageVisibleOnGround3D();
        const skyColor: number = this.getSkyColor();
        const skyTexture: HomeTexture = this.getSkyPaint() === Home3DAttributesController.EnvironmentPaint.TEXTURED ? this.getSkyTextureController().getTexture() : null;
        const lightColor: number = this.getLightColor();
        const wallsAlpha: number = this.getWallsAlpha();
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        const oldGroundColor: number = homeEnvironment.getGroundColor();
        const oldBackgroundImageVisibleOnGround3D: boolean = homeEnvironment.isBackgroundImageVisibleOnGround3D();
        const oldGroundTexture: HomeTexture = homeEnvironment.getGroundTexture();
        const oldSkyColor: number = homeEnvironment.getSkyColor();
        const oldSkyTexture: HomeTexture = homeEnvironment.getSkyTexture();
        const oldLightColor: number = homeEnvironment.getLightColor();
        const oldWallsAlpha: number = homeEnvironment.getWallsAlpha();
        Home3DAttributesController.doModify3DAttributes(this.home, groundColor, groundTexture, backgroundImageVisibleOnGround3D, skyColor, skyTexture, lightColor, wallsAlpha);
        if (this.undoSupport != null){
            this.undoSupport.postEdit(new Home3DAttributesController.Home3DAttributesModificationUndoableEdit(this.home, this.preferences, oldGroundColor, oldGroundTexture, oldBackgroundImageVisibleOnGround3D, oldSkyColor, oldSkyTexture, oldLightColor, oldWallsAlpha, groundColor, groundTexture, backgroundImageVisibleOnGround3D, skyColor, skyTexture, lightColor, wallsAlpha));
        }
    }

    /**
     * Modifies the 3D attributes of the given <code>home</code>.
     * @param {Home} home
     * @param {number} groundColor
     * @param {HomeTexture} groundTexture
     * @param {boolean} backgroundImageVisibleOnGround3D
     * @param {number} skyColor
     * @param {HomeTexture} skyTexture
     * @param {number} lightColor
     * @param {number} wallsAlpha
     * @private
     */
    static doModify3DAttributes(home: Home, groundColor: number, groundTexture: HomeTexture, backgroundImageVisibleOnGround3D: boolean, skyColor: number, skyTexture: HomeTexture, lightColor: number, wallsAlpha: number) {
        const homeEnvironment: HomeEnvironment = home.getEnvironment();
        homeEnvironment.setGroundColor(groundColor);
        homeEnvironment.setGroundTexture(groundTexture);
        homeEnvironment.setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D);
        homeEnvironment.setSkyColor(skyColor);
        homeEnvironment.setSkyTexture(skyTexture);
        homeEnvironment.setLightColor(lightColor);
        homeEnvironment.setWallsAlpha(wallsAlpha);
    }
}
Home3DAttributesController["__class"] = "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController";
Home3DAttributesController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace Home3DAttributesController {

    /**
     * The possible values for {@linkplain #getGroundPaint() ground paint type}.
     * @enum
     * @property {Home3DAttributesController.EnvironmentPaint} COLORED
     * @property {Home3DAttributesController.EnvironmentPaint} TEXTURED
     * @class
     */
    export enum EnvironmentPaint {
        COLORED, TEXTURED
    }

    /**
     * Undoable edit for 3D attributes modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class Home3DAttributesModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldGroundColor: number;

        oldGroundTexture: HomeTexture;

        oldBackgroundImageVisibleOnGround3D: boolean;

        oldSkyColor: number;

        oldSkyTexture: HomeTexture;

        oldLightColor: number;

        oldWallsAlpha: number;

        groundColor: number;

        groundTexture: HomeTexture;

        backgroundImageVisibleOnGround3D: boolean;

        skyColor: number;

        skyTexture: HomeTexture;

        lightColor: number;

        wallsAlpha: number;

        constructor(home: Home, preferences: any, oldGroundColor: number, oldGroundTexture: HomeTexture, oldBackgroundImageVisibleOnGround3D: boolean, oldSkyColor: number, oldSkyTexture: HomeTexture, oldLightColor: number, oldWallsAlpha: number, groundColor: number, groundTexture: HomeTexture, backgroundImageVisibleOnGround3D: boolean, skyColor: number, skyTexture: HomeTexture, lightColor: number, wallsAlpha: number) {
            super(preferences, Home3DAttributesController, "undoModify3DAttributesName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldGroundColor === undefined) { this.oldGroundColor = 0; }
            if (this.oldGroundTexture === undefined) { this.oldGroundTexture = null; }
            if (this.oldBackgroundImageVisibleOnGround3D === undefined) { this.oldBackgroundImageVisibleOnGround3D = false; }
            if (this.oldSkyColor === undefined) { this.oldSkyColor = 0; }
            if (this.oldSkyTexture === undefined) { this.oldSkyTexture = null; }
            if (this.oldLightColor === undefined) { this.oldLightColor = 0; }
            if (this.oldWallsAlpha === undefined) { this.oldWallsAlpha = 0; }
            if (this.groundColor === undefined) { this.groundColor = 0; }
            if (this.groundTexture === undefined) { this.groundTexture = null; }
            if (this.backgroundImageVisibleOnGround3D === undefined) { this.backgroundImageVisibleOnGround3D = false; }
            if (this.skyColor === undefined) { this.skyColor = 0; }
            if (this.skyTexture === undefined) { this.skyTexture = null; }
            if (this.lightColor === undefined) { this.lightColor = 0; }
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; }
            this.home = home;
            this.oldGroundColor = oldGroundColor;
            this.oldGroundTexture = oldGroundTexture;
            this.oldBackgroundImageVisibleOnGround3D = oldBackgroundImageVisibleOnGround3D;
            this.oldSkyColor = oldSkyColor;
            this.oldSkyTexture = oldSkyTexture;
            this.oldLightColor = oldLightColor;
            this.oldWallsAlpha = oldWallsAlpha;
            this.groundColor = groundColor;
            this.groundTexture = groundTexture;
            this.backgroundImageVisibleOnGround3D = backgroundImageVisibleOnGround3D;
            this.skyColor = skyColor;
            this.skyTexture = skyTexture;
            this.lightColor = lightColor;
            this.wallsAlpha = wallsAlpha;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            Home3DAttributesController.doModify3DAttributes(this.home, this.oldGroundColor, this.oldGroundTexture, this.oldBackgroundImageVisibleOnGround3D, this.oldSkyColor, this.oldSkyTexture, this.oldLightColor, this.oldWallsAlpha);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            Home3DAttributesController.doModify3DAttributes(this.home, this.groundColor, this.groundTexture, this.backgroundImageVisibleOnGround3D, this.skyColor, this.skyTexture, this.lightColor, this.wallsAlpha);
        }
    }
    Home3DAttributesModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController.Home3DAttributesModificationUndoableEdit";
    Home3DAttributesModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    export class Home3DAttributesController$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setGroundPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }


    export class Home3DAttributesController$1 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            this.__parent.setSkyPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}


