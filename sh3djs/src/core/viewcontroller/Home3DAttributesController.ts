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
 * A MVC controller for home 3D attributes view.
 * @author Emmanuel Puybaret
 */
class Home3DAttributesController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private groundTextureController: TextureChoiceController | null = null;

    private skyTextureController: TextureChoiceController | null = null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private home3DAttributesView: DialogView | null = null;

    private groundColor: number = 0;

    private groundPaint: Home3DAttributesController.EnvironmentPaint | null = null;

    private backgroundImageVisibleOnGround3D: boolean = false;

    private skyColor: number = 0;

    private skyPaint: Home3DAttributesController.EnvironmentPaint | null = null;

    private lightColor: number = 0;

    private wallsAlpha: number = 0;

    /** Creates the controller of 3D view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the texture controller of the ground. */
    public getGroundTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.groundTextureController == null) {
            this.groundTextureController = new TextureChoiceController(this.preferences.getLocalizedString(Home3DAttributesController, "groundTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.groundTextureController.addPropertyChangeListener("TEXTURE", () => this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED));
        }
        return this.groundTextureController;
    }

    /** Returns the texture controller of the sky. */
    public getSkyTextureController(): TextureChoiceController {
        // Create sub controller lazily only once it's needed
        if (this.skyTextureController == null) {
            this.skyTextureController = new TextureChoiceController(this.preferences.getLocalizedString(Home3DAttributesController, "skyTextureTitle"),
                false, this.preferences, this.viewFactory, this.contentManager);
            this.skyTextureController.addPropertyChangeListener("TEXTURE", () => this.setSkyPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED));
        }
        return this.skyTextureController;
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.home3DAttributesView == null) {
            this.home3DAttributesView = this.viewFactory.createHome3DAttributesView(this.preferences, this);
        }
        return this.home3DAttributesView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: Home3DAttributesController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: Home3DAttributesController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates edited properties from the 3D attributes of the home edited by this controller. */
    protected updateProperties(): void {
        const homeEnvironment = this.home.getEnvironment();
        this.setGroundColor(homeEnvironment.getGroundColor());
        const groundTexture = homeEnvironment.getGroundTexture();
        this.getGroundTextureController().setTexture(groundTexture);
        if (groundTexture != null) {
            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        } else {
            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
        this.setBackgroundImageVisibleOnGround3D(homeEnvironment.isBackgroundImageVisibleOnGround3D());
        this.setSkyColor(homeEnvironment.getSkyColor());
        const skyTexture = homeEnvironment.getSkyTexture();
        this.getSkyTextureController().setTexture(skyTexture);
        if (skyTexture != null) {
            this.setSkyPaint(Home3DAttributesController.EnvironmentPaint.TEXTURED);
        } else {
            this.setSkyPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
        this.setLightColor(homeEnvironment.getLightColor());
        this.setWallsAlpha(homeEnvironment.getWallsAlpha());
    }

    /** Sets the edited ground color. */
    public setGroundColor(groundColor: number): void {
        if (groundColor !== this.groundColor) {
            const oldGroundColor = this.groundColor;
            this.groundColor = groundColor;
            this.propertyChangeSupport.firePropertyChange("GROUND_COLOR", oldGroundColor, groundColor);

            this.setGroundPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
        }
    }

    /** Returns the edited ground color. */
    public getGroundColor(): number {
        return this.groundColor;
    }

    /** Sets whether the ground is colored or textured. */
    public setGroundPaint(groundPaint: Home3DAttributesController.EnvironmentPaint | null): void {
        if (groundPaint !== this.groundPaint) {
            const oldGroundPaint = this.groundPaint;
            this.groundPaint = groundPaint;
            this.propertyChangeSupport.firePropertyChange("GROUND_PAINT", oldGroundPaint, groundPaint);
        }
    }

    /** Returns whether the ground is colored or textured. */
    public getGroundPaint(): Home3DAttributesController.EnvironmentPaint | null {
        return this.groundPaint;
    }

    /** Returns <code>true</code> if the background image should be displayed on the ground in 3D. */
    public isBackgroundImageVisibleOnGround3D(): boolean {
        return this.backgroundImageVisibleOnGround3D;
    }

    /** Sets whether the background image should be displayed on the ground in 3D. */
    public setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D: boolean): void {
        if (this.backgroundImageVisibleOnGround3D !== backgroundImageVisibleOnGround3D) {
            this.backgroundImageVisibleOnGround3D = backgroundImageVisibleOnGround3D;
            this.propertyChangeSupport.firePropertyChange("BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D", !backgroundImageVisibleOnGround3D, backgroundImageVisibleOnGround3D);
        }
    }

    /** Sets the edited sky color. */
    public setSkyColor(skyColor: number): void {
        if (skyColor !== this.skyColor) {
            const oldSkyColor = this.skyColor;
            this.skyColor = skyColor;
            this.propertyChangeSupport.firePropertyChange("SKY_COLOR", oldSkyColor, skyColor);
        }
    }

    /** Returns the edited sky color. */
    public getSkyColor(): number {
        return this.skyColor;
    }

    /** Sets whether the sky is colored or textured. */
    public setSkyPaint(skyPaint: Home3DAttributesController.EnvironmentPaint | null): void {
        if (skyPaint !== this.skyPaint) {
            const oldSkyPaint = this.skyPaint;
            this.skyPaint = skyPaint;
            this.propertyChangeSupport.firePropertyChange("SKY_PAINT", oldSkyPaint, skyPaint);
        }
    }

    /** Returns whether the sky is colored or textured. */
    public getSkyPaint(): Home3DAttributesController.EnvironmentPaint | null {
        return this.skyPaint;
    }

    /** Sets the edited light color. */
    public setLightColor(lightColor: number): void {
        if (lightColor !== this.lightColor) {
            const oldLightColor = this.lightColor;
            this.lightColor = lightColor;
            this.propertyChangeSupport.firePropertyChange("LIGHT_COLOR", oldLightColor, lightColor);
        }
    }

    /** Returns the edited light color. */
    public getLightColor(): number {
        return this.lightColor;
    }

    /** Sets the edited walls transparency alpha, a Java <code>float</code> parameter (defect 353). */
    public setWallsAlpha(wallsAlpha: number): void {
        wallsAlpha = Math.fround(wallsAlpha);
        if (wallsAlpha !== this.wallsAlpha) {
            const oldWallsAlpha = this.wallsAlpha;
            this.wallsAlpha = wallsAlpha;
            this.propertyChangeSupport.firePropertyChange("WALLS_ALPHA", oldWallsAlpha, wallsAlpha);
        }
    }

    /** Returns the edited walls transparency alpha. */
    public getWallsAlpha(): number {
        return this.wallsAlpha;
    }

    /** Controls the modification of the 3D attributes of the edited home. */
    public modify3DAttributes(): void {
        const groundColor = this.getGroundColor();
        const groundTexture = this.getGroundPaint() === Home3DAttributesController.EnvironmentPaint.TEXTURED
            ? this.getGroundTextureController().getTexture()
            : null;
        const backgroundImageVisibleOnGround3D = this.isBackgroundImageVisibleOnGround3D();
        const skyColor = this.getSkyColor();
        const skyTexture = this.getSkyPaint() === Home3DAttributesController.EnvironmentPaint.TEXTURED
            ? this.getSkyTextureController().getTexture()
            : null;
        const lightColor = this.getLightColor();
        const wallsAlpha = this.getWallsAlpha();

        const homeEnvironment = this.home.getEnvironment();
        const oldGroundColor = homeEnvironment.getGroundColor();
        const oldBackgroundImageVisibleOnGround3D = homeEnvironment.isBackgroundImageVisibleOnGround3D();
        const oldGroundTexture = homeEnvironment.getGroundTexture();
        const oldSkyColor = homeEnvironment.getSkyColor();
        const oldSkyTexture = homeEnvironment.getSkyTexture();
        const oldLightColor = homeEnvironment.getLightColor();
        const oldWallsAlpha = homeEnvironment.getWallsAlpha();

        // Apply modification
        Home3DAttributesController.doModify3DAttributes(this.home, groundColor, groundTexture, backgroundImageVisibleOnGround3D, skyColor,
            skyTexture, lightColor, wallsAlpha);
        if (this.undoSupport != null) {
            this.undoSupport.postEdit(new Home3DAttributesController.Home3DAttributesModificationUndoableEdit(
                this.home, this.preferences,
                oldGroundColor, oldGroundTexture,
                oldBackgroundImageVisibleOnGround3D, oldSkyColor,
                oldSkyTexture, oldLightColor, oldWallsAlpha,
                groundColor, groundTexture,
                backgroundImageVisibleOnGround3D, skyColor,
                skyTexture, lightColor, wallsAlpha));
        }
    }

    /** Modifies the 3D attributes of the given <code>home</code>; public (Java's private static) because the undoable edit calls it. */
    public static doModify3DAttributes(home: Home, groundColor: number, groundTexture: HomeTexture | null, backgroundImageVisibleOnGround3D: boolean,
                                       skyColor: number, skyTexture: HomeTexture | null, lightColor: number, wallsAlpha: number): void {
        const homeEnvironment = home.getEnvironment();
        homeEnvironment.setGroundColor(groundColor);
        homeEnvironment.setGroundTexture(groundTexture);
        homeEnvironment.setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D);
        homeEnvironment.setSkyColor(skyColor);
        homeEnvironment.setSkyTexture(skyTexture);
        homeEnvironment.setLightColor(lightColor);
        homeEnvironment.setWallsAlpha(wallsAlpha);
    }
}

namespace Home3DAttributesController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "GROUND_COLOR" | "GROUND_PAINT" | "BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D" | "SKY_COLOR" | "SKY_PAINT" | "LIGHT_COLOR"
        | "WALLS_ALPHA" | "WALLS_TOP_COLOR";

    /** The possible values for {@linkplain #getGroundPaint() ground paint type}. */
    export enum EnvironmentPaint {
        COLORED, TEXTURED
    }

    /**
     * Undoable edit for 3D attributes modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class Home3DAttributesModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.Home3DAttributesController.Home3DAttributesModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldGroundColor: number;

        private readonly oldGroundTexture: HomeTexture | null;

        private readonly oldBackgroundImageVisibleOnGround3D: boolean;

        private readonly oldSkyColor: number;

        private readonly oldSkyTexture: HomeTexture | null;

        private readonly oldLightColor: number;

        private readonly oldWallsAlpha: number;

        private readonly groundColor: number;

        private readonly groundTexture: HomeTexture | null;

        private readonly backgroundImageVisibleOnGround3D: boolean;

        private readonly skyColor: number;

        private readonly skyTexture: HomeTexture | null;

        private readonly lightColor: number;

        private readonly wallsAlpha: number;

        public constructor(home: Home, preferences: UserPreferences, oldGroundColor: number, oldGroundTexture: HomeTexture | null,
                           oldBackgroundImageVisibleOnGround3D: boolean, oldSkyColor: number, oldSkyTexture: HomeTexture | null, oldLightColor: number,
                           oldWallsAlpha: number, groundColor: number, groundTexture: HomeTexture | null, backgroundImageVisibleOnGround3D: boolean,
                           skyColor: number, skyTexture: HomeTexture | null, lightColor: number, wallsAlpha: number) {
            super(preferences, Home3DAttributesController, "undoModify3DAttributesName");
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

        public undo(): void {
            super.undo();
            Home3DAttributesController.doModify3DAttributes(this.home, this.oldGroundColor, this.oldGroundTexture, this.oldBackgroundImageVisibleOnGround3D,
                this.oldSkyColor, this.oldSkyTexture, this.oldLightColor, this.oldWallsAlpha);
        }

        public redo(): void {
            super.redo();
            Home3DAttributesController.doModify3DAttributes(this.home, this.groundColor, this.groundTexture, this.backgroundImageVisibleOnGround3D,
                this.skyColor, this.skyTexture, this.lightColor, this.wallsAlpha);
        }
    }
}
