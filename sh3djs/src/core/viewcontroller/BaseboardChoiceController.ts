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
 * A MVC controller for baseboard choice view.
 * @author Emmanuel Puybaret
 * @since 5.0
 */
class BaseboardChoiceController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.BaseboardChoiceController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private textureController: TextureChoiceController | null = null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private view: View | null = null;

    private visible: boolean | null = null;

    private thickness: number | null = null;

    private height: number | null = null;

    private maxHeight: number | null = null;

    private color: number | null = null;

    private paint: BaseboardChoiceController.BaseboardPaint | null = null;

    /** Creates the controller of room view with undo support. */
    public constructor(preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null) {
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
    }

    /** Returns the texture controller of the baseboard. */
    public getTextureController(): TextureChoiceController {
        if (this.textureController == null) {
            this.textureController = new TextureChoiceController(this.preferences.getLocalizedString(BaseboardChoiceController, "baseboardTextureTitle"),
                this.preferences, this.viewFactory, this.contentManager);
            this.textureController.addPropertyChangeListener("TEXTURE", () => this.setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED));
        }
        return this.textureController;
    }

    /** Returns the view associated with this controller. */
    public getView(): View {
        if (this.view == null) {
            this.view = this.viewFactory.createBaseboardChoiceView(this.preferences, this);
        }
        return this.view;
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: BaseboardChoiceController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.BaseboardChoiceController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: BaseboardChoiceController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.BaseboardChoiceController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Returns <code>true</code> if the baseboard should be visible. */
    public getVisible(): boolean | null {
        return this.visible;
    }

    /** Sets whether the baseboard should be visible. */
    public setVisible(baseboardVisible: boolean | null): void {
        if (baseboardVisible !== this.visible) {
            const oldVisible = this.visible;
            this.visible = baseboardVisible;
            this.propertyChangeSupport.firePropertyChange("VISIBLE", oldVisible, baseboardVisible);
        }
    }

    /** Sets the edited thickness of the baseboard, a Java <code>Float</code> (defect 316). */
    public setThickness(baseboardThickness: number | null): void {
        if (baseboardThickness != null) {
            baseboardThickness = Math.fround(baseboardThickness);
        }
        // Java compares two Float objects by reference: a new one replaces the held one and java.beans fires unless Float.equals holds
        if (!Float.equals(baseboardThickness, this.thickness)) {
            const oldThickness = this.thickness;
            this.thickness = baseboardThickness;
            this.propertyChangeSupport.firePropertyChange("THICKNESS", oldThickness, baseboardThickness);
        }
    }

    /** Returns the edited thickness of the baseboard. */
    public getThickness(): number | null {
        return this.thickness;
    }

    /** Sets the edited height of the baseboard, a Java <code>Float</code> (defect 316). */
    public setHeight(baseboardHeight: number | null): void {
        if (baseboardHeight != null) {
            baseboardHeight = Math.fround(baseboardHeight);
        }
        if (!Float.equals(baseboardHeight, this.height)) {
            const oldHeight = this.height;
            this.height = baseboardHeight;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, baseboardHeight);
        }
    }

    /** Returns the edited height of the baseboard. */
    public getHeight(): number | null {
        return this.height;
    }

    /** Sets the maximum height allowed for the edited baseboard, a Java <code>Float</code> (defect 316). */
    public setMaxHeight(maxHeight: number | null): void {
        if (maxHeight != null) {
            maxHeight = Math.fround(maxHeight);
        }
        if (this.maxHeight == null || !Float.equals(maxHeight, this.maxHeight)) {
            const oldMaxHeight = this.maxHeight;
            this.maxHeight = maxHeight;
            this.propertyChangeSupport.firePropertyChange("MAX_HEIGHT", oldMaxHeight, maxHeight);
        }
    }

    /** Returns the maximum height allowed for the edited baseboard. */
    public getMaxHeight(): number | null {
        return this.maxHeight;
    }

    /** Sets the edited color of the baseboard. */
    public setColor(baseboardColor: number | null): void {
        if (baseboardColor !== this.color) {
            const oldColor = this.color;
            this.color = baseboardColor;
            this.propertyChangeSupport.firePropertyChange("COLOR", oldColor, baseboardColor);
            this.setPaint(BaseboardChoiceController.BaseboardPaint.COLORED);
        }
    }

    /** Returns the edited color of the baseboard. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets whether the baseboard is as its wall, colored, textured or unknown painted. */
    public setPaint(baseboardPaint: BaseboardChoiceController.BaseboardPaint | null): void {
        if (baseboardPaint !== this.paint) {
            const oldPaint = this.paint;
            this.paint = baseboardPaint;
            this.propertyChangeSupport.firePropertyChange("PAINT", oldPaint, baseboardPaint);
        }
    }

    /**
     * Returns whether the baseboard side is colored, textured or unknown painted.
     * @return {@link BaseboardPaint#DEFAULT}, {@link BaseboardPaint#COLORED}, {@link BaseboardPaint#TEXTURED} or <code>null</code>
     */
    public getPaint(): BaseboardChoiceController.BaseboardPaint | null {
        return this.paint;
    }

    /** Set controller properties from the given <code>baseboard</code>. */
    public setBaseboard(baseboard: Baseboard | null): void {
        if (baseboard == null) {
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
            if (baseboard.getTexture() != null) {
                this.setColor(null);
                this.getTextureController().setTexture(baseboard.getTexture());
                this.setPaint(BaseboardChoiceController.BaseboardPaint.TEXTURED);
            } else if (baseboard.getColor() != null) {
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

namespace BaseboardChoiceController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "VISIBLE" | "COLOR" | "PAINT" | "HEIGHT" | "MAX_HEIGHT" | "THICKNESS";

    /** The possible values for {@linkplain #getPaint() paint type}. */
    export enum BaseboardPaint {
        DEFAULT, COLORED, TEXTURED
    }
}
