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
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} view3D
 * @param {Object} contentManager
 * @class
 * @ignore
 */
abstract class AbstractPhotoController implements Controller {
    /*private*/ home: Home;

    /*private*/ view3D: View;

    /*private*/ contentManager: ContentManager;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ aspectRatio: AspectRatio;

    /*private*/ width: number;

    /*private*/ height: number;

    /*private*/ quality: number;

    /*private*/ view3DAspectRatio: number;

    /*private*/ ceilingLightColor: number;

    public constructor(home: Home, preferences: any, view3D: View, contentManager: ContentManager) {
        if (this.home === undefined) { this.home = null; }
        if (this.view3D === undefined) { this.view3D = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.aspectRatio === undefined) { this.aspectRatio = null; }
        if (this.width === undefined) { this.width = 0; }
        if (this.height === undefined) { this.height = 0; }
        if (this.quality === undefined) { this.quality = 0; }
        if (this.view3DAspectRatio === undefined) { this.view3DAspectRatio = 0; }
        if (this.ceilingLightColor === undefined) { this.ceilingLightColor = 0; }
        this.home = home;
        this.view3D = view3D;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.view3DAspectRatio = 1;
        const listener: AbstractPhotoController.EnvironmentChangeListener = new AbstractPhotoController.EnvironmentChangeListener(this);
        home.getEnvironment().addPropertyChangeListener("PHOTO_WIDTH", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_HEIGHT", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_ASPECT_RATIO", listener);
        home.getEnvironment().addPropertyChangeListener("PHOTO_QUALITY", listener);
        home.getEnvironment().addPropertyChangeListener("CEILING_LIGHT_COLOR", listener);
        this.updateProperties();
    }

    /**
     * Returns the content manager of this controller.
     * @return {Object}
     */
    public getContentManager(): ContentManager {
        return this.contentManager;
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
     * Updates edited properties from the photo creation preferences.
     */
    updateProperties() {
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        this.setAspectRatio(homeEnvironment.getPhotoAspectRatio());
        this.setWidth(homeEnvironment.getPhotoWidth(), false);
        this.setHeight(homeEnvironment.getPhotoHeight(), false);
        this.setQuality(homeEnvironment.getPhotoQuality());
        this.setCeilingLightColor(homeEnvironment.getCeillingLightColor());
    }

    /**
     * Sets the aspect ratio of the photo.
     * @param {AspectRatio} aspectRatio
     */
    public setAspectRatio(aspectRatio: AspectRatio) {
        if (this.aspectRatio !== aspectRatio){
            const oldAspectRatio: AspectRatio = this.aspectRatio;
            this.aspectRatio = aspectRatio;
            this.propertyChangeSupport.firePropertyChange(/* name */"ASPECT_RATIO", oldAspectRatio, aspectRatio);
            this.home.getEnvironment().setPhotoAspectRatio(this.aspectRatio);
            if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO){
                if (this.view3DAspectRatio !== Infinity){
                    this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / this.view3DAspectRatio)), false);
                }
            } else if (this.getAspectRatioValue() != null){
                this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / Math.fround(this.getAspectRatioValue()))), false);
            }
        }
    }

    /**
     * Returns the value of the aspect ratio of the photo, null for one without a value: <code>this.aspectRatio.getValue()</code>.
     * @private
     */
    getAspectRatioValue(): number {
        if (this.aspectRatio == null){
            throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.model.AspectRatio.getValue()\" because \"this.aspectRatio\" is null");
        }
        return AspectRatio["_$wrappers"][this.aspectRatio].getValue();
    }

    /**
     * Returns the aspect ratio of the photo.
     * @return {AspectRatio}
     */
    public getAspectRatio(): AspectRatio {
        return this.aspectRatio;
    }

    public setWidth(width: number, updateHeight: boolean = true) {
        if (this.width !== width){
            const oldWidth: number = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange(/* name */"WIDTH", oldWidth, width);
            if (updateHeight){
                if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO){
                    if (this.view3DAspectRatio !== Infinity){
                        this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / this.view3DAspectRatio)), false);
                    }
                } else if (this.getAspectRatioValue() != null){
                    this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / Math.fround(this.getAspectRatioValue()))), false);
                }
            }
            this.home.getEnvironment().setPhotoWidth(this.width);
        }
    }

    /**
     * Returns the width of the photo.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    public setHeight(height: number, updateWidth: boolean = true) {
        if (this.height !== height){
            const oldHeight: number = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
            if (updateWidth){
                if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO){
                    if (this.view3DAspectRatio !== Infinity){
                        this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * this.view3DAspectRatio)), false);
                    }
                } else if (this.getAspectRatioValue() != null){
                    this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * Math.fround(this.getAspectRatioValue()))), false);
                }
            }
            this.home.getEnvironment().setPhotoHeight(this.height);
        }
    }

    /**
     * Returns the height of the photo.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the rendering quality of the photo.
     * @param {number} quality
     */
    public setQuality(quality: number) {
        if (this.quality !== quality){
            const oldQuality: number = this.quality;
            this.quality = Math.min(quality, this.getQualityLevelCount() - 1);
            this.propertyChangeSupport.firePropertyChange(/* name */"QUALITY", oldQuality, quality);
            this.home.getEnvironment().setPhotoQuality(this.quality);
        }
    }

    /**
     * Returns the rendering quality of the photo.
     * @return {number}
     */
    public getQuality(): number {
        return this.quality;
    }

    /**
     * Returns the maximum value for quality.
     * @return {number}
     */
    public getQualityLevelCount(): number {
        return 4;
    }

    /**
     * Sets the edited ceiling light color.
     * @param {number} ceilingLightColor
     */
    public setCeilingLightColor(ceilingLightColor: number) {
        if (this.ceilingLightColor !== ceilingLightColor){
            const oldCeilingLightColor: number = this.ceilingLightColor;
            this.ceilingLightColor = ceilingLightColor;
            this.propertyChangeSupport.firePropertyChange(/* name */"CEILING_LIGHT_COLOR", oldCeilingLightColor, ceilingLightColor);
            this.home.getEnvironment().setCeillingLightColor(ceilingLightColor);
        }
    }

    /**
     * Returns the edited ceiling light color.
     * @return {number}
     */
    public getCeilingLightColor(): number {
        return this.ceilingLightColor;
    }

    /**
     * Sets the aspect ratio of the 3D view.
     * @param {number} view3DAspectRatio
     */
    public set3DViewAspectRatio(view3DAspectRatio: number) {
        view3DAspectRatio = Math.fround(view3DAspectRatio);
        if (this.view3DAspectRatio !== view3DAspectRatio){
            const oldAspectRatio: number = this.view3DAspectRatio;
            this.view3DAspectRatio = view3DAspectRatio;
            this.propertyChangeSupport.firePropertyChange(/* name */"ASPECT_RATIO", oldAspectRatio, view3DAspectRatio);
            if (this.aspectRatio === AspectRatio.VIEW_3D_RATIO && this.view3DAspectRatio !== Infinity){
                this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / this.view3DAspectRatio)), false);
            }
        }
    }

    /**
     * Returns the aspect ratio of the 3D view.
     * @return {number}
     */
    public get3DViewAspectRatio(): number {
        return this.view3DAspectRatio;
    }

    /**
     * Returns the 3D view used to compute aspect ratio bound to it.
     * @return {Object}
     */
    public get3DView(): View {
        return this.view3D;
    }

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String)} to ensure the property can be easily saved and read.
     * @param {string} propertyName
     * @param {Object} propertyValue
     */
    public setVisualProperty(propertyName: string, propertyValue: any) {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /**
     * Controls the change of value of a property in home.
     * @param {string} propertyName
     * @param {string} propertyValue
     */
    public setHomeProperty(propertyName: string, propertyValue: string) {
        this.home.setProperty(propertyName, propertyValue);
    }

    public abstract getView(): any;}
AbstractPhotoController["__class"] = "com.eteks.sweethome3d.viewcontroller.AbstractPhotoController";
AbstractPhotoController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace AbstractPhotoController {

    /**
     * Home environment listener that updates ceiling light color. This listener is bound to this controller
     * with a weak reference to avoid strong link between home and this controller.
     * @param {AbstractPhotoController} photoController
     * @class
     */
    export class EnvironmentChangeListener {
        photoController: AbstractPhotoController;

        public constructor(photoController: AbstractPhotoController) {
            if (this.photoController === undefined) { this.photoController = null; }
            this.photoController = <any>(photoController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: AbstractPhotoController = /* get */this.photoController;
            if (controller == null){
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("PHOTO_WIDTH", this);
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("PHOTO_HEIGHT", this);
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("PHOTO_ASPECT_RATIO", this);
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("PHOTO_QUALITY", this);
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("CEILING_LIGHT_COLOR", this);
            } else if (/* name */"PHOTO_WIDTH" === ev.getPropertyName()){
                controller.setWidth(<number>ev.getNewValue(), false);
            } else if (/* name */"PHOTO_HEIGHT" === ev.getPropertyName()){
                controller.setHeight(<number>ev.getNewValue(), false);
            } else if (/* name */"PHOTO_ASPECT_RATIO" === ev.getPropertyName()){
                controller.setAspectRatio(<AspectRatio>ev.getNewValue());
            } else if (/* name */"PHOTO_QUALITY" === ev.getPropertyName()){
                controller.setQuality(<number>ev.getNewValue());
            } else if (/* name */"CEILING_LIGHT_COLOR" === ev.getPropertyName()){
                controller.setCeilingLightColor(<number>ev.getNewValue());
            }
        }
    }
    EnvironmentChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.AbstractPhotoController.EnvironmentChangeListener";

}


