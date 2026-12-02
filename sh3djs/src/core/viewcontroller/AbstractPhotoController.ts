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
 * The base class for controllers of photo creation views.
 * @author Emmanuel Puybaret
 */
abstract class AbstractPhotoController implements Controller {
    public static __class: string = "com.eteks.sweethome3d.viewcontroller.AbstractPhotoController";

    public static __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly view3D: View | null;

    private readonly contentManager: ContentManager | null;

    /** The support of the properties of this controller and of its subclasses (Java gives each class its own, with distinct names). */
    protected readonly propertyChangeSupport: PropertyChangeSupport;

    private aspectRatio: AspectRatio | null = null;

    private width = 0;

    private height = 0;

    private quality = 0;

    private view3DAspectRatio = 1;

    private ceilingLightColor = 0;

    public constructor(home: Home, preferences: UserPreferences, view3D: View | null, contentManager: ContentManager | null) {
        this.home = home;
        this.view3D = view3D;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        const listener = new AbstractPhotoController.EnvironmentChangeListener(this);
        home.getEnvironment().addPropertyChangeListener("PHOTO_WIDTH", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_HEIGHT", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_ASPECT_RATIO", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_QUALITY", listener);
        home.getEnvironment().addPropertyChangeListener("CEILING_LIGHT_COLOR", listener);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public abstract getView(): DialogView;

    /** Returns the content manager of this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller. In Java each class has its own
     * <code>Property</code> overload; the one support of the JS edition serves them all.
     */
    public addPropertyChangeListener(property: AbstractPhotoController.AnyProperty, listener: Home.Listener): void {
        this.requireProperty(property);
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller (see {@link #addPropertyChangeListener}). */
    public removePropertyChangeListener(property: AbstractPhotoController.AnyProperty, listener: Home.Listener): void {
        this.requireProperty(property);
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Java's <code>property.name()</code> of the add and remove methods: a null property throws a NullPointerException naming the
     * <code>Property</code> enum of this controller's own class (each Java class has its own overload, defect 322).
     */
    private requireProperty(property: AbstractPhotoController.AnyProperty | null): void {
        if (property == null) {
            const javaClass = (this.constructor as { __class?: string }).__class;
            throw new TypeError(`Cannot invoke "${javaClass}$Property.name()" because "property" is null`);
        }
    }

    /**
     * Updates edited properties from the photo creation preferences. It is <code>protected</code> in Java, where the listeners
     * nested in the subclasses call it.
     */
    public updateProperties(): void {
        const homeEnvironment = this.home.getEnvironment();
        this.setAspectRatio(homeEnvironment.getPhotoAspectRatio());
        this.setWidth(homeEnvironment.getPhotoWidth(), false);
        this.setHeight(homeEnvironment.getPhotoHeight(), false);
        this.setQuality(homeEnvironment.getPhotoQuality());
        this.setCeilingLightColor(homeEnvironment.getCeillingLightColor());
    }

    /**
     * Returns the value of the aspect ratio of the photo, null for one without a value: Java's
     * <code>this.aspectRatio.getValue()</code>, which throws a NullPointerException when no ratio is held (defect 299).
     */
    private getAspectRatioValue(): number | null {
        if (this.aspectRatio == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "this.aspectRatio" is null');
        }
        return AspectRatio._$wrappers[this.aspectRatio].getValue();
    }

    /** Sets the aspect ratio of the photo. */
    public setAspectRatio(aspectRatio: AspectRatio | null): void {
        if (this.aspectRatio !== aspectRatio) {
            const oldAspectRatio = this.aspectRatio;
            this.aspectRatio = aspectRatio;
            this.propertyChangeSupport.firePropertyChange("ASPECT_RATIO", oldAspectRatio, aspectRatio);
            this.home.getEnvironment().setPhotoAspectRatio(this.aspectRatio);
            if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO) {
                if (this.view3DAspectRatio !== Infinity) {
                    this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / this.view3DAspectRatio)), false);
                }
            } else {
                const ratio = this.getAspectRatioValue();
                if (ratio != null) {
                    this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / Math.fround(ratio))), false);
                }
            }
        }
    }

    /** Returns the aspect ratio of the photo. */
    public getAspectRatio(): AspectRatio | null {
        return this.aspectRatio;
    }

    /**
     * Sets the width of the photo; <code>updateHeight</code> is false for Java's private <code>setWidth(int, boolean)</code>, which
     * the environment listener and <code>updateProperties</code> call.
     */
    public setWidth(width: number, updateHeight = true): void {
        if (this.width !== width) {
            const oldWidth = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange("WIDTH", oldWidth, width);
            if (updateHeight) {
                if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO) {
                    if (this.view3DAspectRatio !== Infinity) {
                        this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / this.view3DAspectRatio)), false);
                    }
                } else {
                    const ratio = this.getAspectRatioValue();
                    if (ratio != null) {
                        this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / Math.fround(ratio))), false);
                    }
                }
            }
            this.home.getEnvironment().setPhotoWidth(this.width);
        }
    }

    /** Returns the width of the photo. */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Sets the height of the photo; <code>updateWidth</code> is false for Java's private <code>setHeight(int, boolean)</code>, which
     * the environment listener and <code>updateProperties</code> call.
     */
    public setHeight(height: number, updateWidth = true): void {
        if (this.height !== height) {
            const oldHeight = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, height);
            if (updateWidth) {
                if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO) {
                    if (this.view3DAspectRatio !== Infinity) {
                        this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * this.view3DAspectRatio)), false);
                    }
                } else {
                    const ratio = this.getAspectRatioValue();
                    if (ratio != null) {
                        this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * Math.fround(ratio))), false);
                    }
                }
            }
            this.home.getEnvironment().setPhotoHeight(this.height);
        }
    }

    /** Returns the height of the photo. */
    public getHeight(): number {
        return this.height;
    }

    /** Sets the rendering quality of the photo. */
    public setQuality(quality: number): void {
        if (this.quality !== quality) {
            const oldQuality = this.quality;
            this.quality = Math.min(quality, this.getQualityLevelCount() - 1);
            this.propertyChangeSupport.firePropertyChange("QUALITY", oldQuality, quality);
            this.home.getEnvironment().setPhotoQuality(this.quality);
        }
    }

    /** Returns the rendering quality of the photo. */
    public getQuality(): number {
        return this.quality;
    }

    /** Returns the maximum value for quality. */
    public getQualityLevelCount(): number {
        return 4;
    }

    /** Sets the edited ceiling light color. */
    public setCeilingLightColor(ceilingLightColor: number): void {
        if (this.ceilingLightColor !== ceilingLightColor) {
            const oldCeilingLightColor = this.ceilingLightColor;
            this.ceilingLightColor = ceilingLightColor;
            this.propertyChangeSupport.firePropertyChange("CEILING_LIGHT_COLOR", oldCeilingLightColor, ceilingLightColor);
            this.home.getEnvironment().setCeillingLightColor(ceilingLightColor);
        }
    }

    /** Returns the edited ceiling light color. */
    public getCeilingLightColor(): number {
        return this.ceilingLightColor;
    }

    /** Sets the aspect ratio of the 3D view; a Java <code>float</code> (defect 293). */
    public set3DViewAspectRatio(view3DAspectRatio: number): void {
        view3DAspectRatio = Math.fround(view3DAspectRatio);
        if (this.view3DAspectRatio !== view3DAspectRatio) {
            const oldAspectRatio = this.view3DAspectRatio;
            this.view3DAspectRatio = view3DAspectRatio;
            this.propertyChangeSupport.firePropertyChange("ASPECT_RATIO", oldAspectRatio, view3DAspectRatio);
            if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO && this.view3DAspectRatio !== Infinity) {
                this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / this.view3DAspectRatio)), false);
            }
        }
    }

    /** Returns the aspect ratio of the 3D view. */
    public get3DViewAspectRatio(): number {
        return this.view3DAspectRatio;
    }

    /** Returns the 3D view used to compute aspect ratio bound to it. */
    public get3DView(): View | null {
        return this.view3D;
    }

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String)} to ensure the property can be easily saved and read.
     */
    public setVisualProperty(propertyName: string, propertyValue: unknown): void {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /** Controls the change of value of a property in home. */
    public setHomeProperty(propertyName: string, propertyValue: string): void {
        this.home.setProperty(propertyName, propertyValue);
    }
}

namespace AbstractPhotoController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "ASPECT_RATIO" | "WIDTH" | "HEIGHT" | "QUALITY" | "VIEW_3D_ASPECT_RATIO" | "CEILING_LIGHT_COLOR";

    /** The names of the properties of a photo controller: those of this class and of its two subclasses. */
    export type AnyProperty = Property | "TIME" | "LENS" | "RENDERER" | "CAMERAS" | "SELECTED_CAMERAS" | "FILE_FORMAT" | "FILE_COMPRESSION_QUALITY";

    /**
     * Home environment listener that updates ceiling light color. Java binds it to the controller with a weak reference, to avoid a
     * strong link between home and this controller: the field is null once the controller is gone.
     */
    export class EnvironmentChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.AbstractPhotoController.EnvironmentChangeListener";

        photoController: AbstractPhotoController | null;

        public constructor(photoController: AbstractPhotoController) {
            this.photoController = photoController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const controller = this.photoController;
            if (controller == null) {
                const environment: HomeEnvironment = ev.getSource();
                environment.removePropertyChangeListener("PHOTO_WIDTH", this);
                environment.removePropertyChangeListener("PHOTO_HEIGHT", this);
                environment.removePropertyChangeListener("PHOTO_ASPECT_RATIO", this);
                environment.removePropertyChangeListener("PHOTO_QUALITY", this);
                environment.removePropertyChangeListener("CEILING_LIGHT_COLOR", this);
            } else if ("PHOTO_WIDTH" === ev.getPropertyName()) {
                controller.setWidth(ev.getNewValue(), false);
            } else if ("PHOTO_HEIGHT" === ev.getPropertyName()) {
                controller.setHeight(ev.getNewValue(), false);
            } else if ("PHOTO_ASPECT_RATIO" === ev.getPropertyName()) {
                controller.setAspectRatio(ev.getNewValue());
            } else if ("PHOTO_QUALITY" === ev.getPropertyName()) {
                controller.setQuality(ev.getNewValue());
            } else if ("CEILING_LIGHT_COLOR" === ev.getPropertyName()) {
                controller.setCeilingLightColor(ev.getNewValue());
            }
        }
    }
}
