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
 * The controller of the photo creation view.
 * @author Emmanuel Puybaret
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} view3D
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 * @extends AbstractPhotoController
 * @ignore
 */
class PhotoController extends AbstractPhotoController {
    /*private*/ __com_eteks_sweethome3d_viewcontroller_PhotoController_home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ cameraChangeListener: PhotoController.CameraChangeListener;

    /*private*/ photoView: DialogView;

    /*private*/ time: number;

    /*private*/ lens: Camera.Lens;

    /*private*/ renderer: string;

    public constructor(home: Home, preferences: any, view3D: View, viewFactory: ViewFactory, contentManager: ContentManager) {
        super(home, preferences, view3D, contentManager);
        if (this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.cameraChangeListener === undefined) { this.cameraChangeListener = null; }
        if (this.photoView === undefined) { this.photoView = null; }
        if (this.time === undefined) { this.time = 0; }
        if (this.lens === undefined) { this.lens = null; }
        if (this.renderer === undefined) { this.renderer = null; }
        this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        /* Use propertyChangeSupport defined in super class */;
        this.cameraChangeListener = new PhotoController.CameraChangeListener(this);
        home.getCamera().addPropertyChangeListener(this.cameraChangeListener);
        home.addPropertyChangeListener("CAMERA", new PhotoController.HomeCameraChangeListener(this));
        this.updateProperties();
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.photoView == null){
            this.photoView = this.viewFactory.createPhotoView(this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home, this.preferences, this);
        }
        return this.photoView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Updates edited properties from the photo creation preferences.
     */
    updateProperties() {
        if (this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home != null){
            super.updateProperties();
            this.setTime(this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getCamera().getTime());
            this.setLens(this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getCamera().getLens());
            let renderer: string = this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getCamera().getRenderer();
            if (renderer == null){
                renderer = this.preferences.getPhotoRenderer();
            }
            this.setRenderer(renderer, false);
        }
    }

    /**
     * Sets the edited time in UTC time zone.
     * @param {number} time
     */
    public setTime(time: number) {
        if (this.time !== time){
            const oldTime: number = this.time;
            this.time = time;
            this.propertyChangeSupport.firePropertyChange(/* name */"TIME", oldTime, time);
            const homeCamera: Camera = this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getCamera();
            homeCamera.removePropertyChangeListener(this.cameraChangeListener);
            homeCamera.setTime(time);
            homeCamera.addPropertyChangeListener(this.cameraChangeListener);
        }
    }

    /**
     * Returns the edited time in UTC time zone.
     * @return {number}
     */
    public getTime(): number {
        return this.time;
    }

    /**
     * Sets the edited camera lens.
     * @param {Camera.Lens} lens
     */
    public setLens(lens: Camera.Lens) {
        if (this.lens !== lens){
            const oldLens: Camera.Lens = this.lens;
            this.lens = lens;
            this.propertyChangeSupport.firePropertyChange(/* name */"LENS", oldLens, lens);
            if (lens === Camera.Lens.SPHERICAL){
                this.setAspectRatio(AspectRatio.RATIO_2_1);
            } else if (lens === Camera.Lens.FISHEYE){
                this.setAspectRatio(AspectRatio.SQUARE_RATIO);
            }
            this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getCamera().setLens(this.lens);
        }
    }

    /**
     * Returns the edited camera lens.
     * @return {Camera.Lens}
     */
    public getLens(): Camera.Lens {
        return this.lens;
    }

    public setRenderer(renderer: string, updatePreferences: boolean = true) {
        if (this.renderer !== renderer){
            const oldRenderer: string = this.renderer;
            this.renderer = renderer;
            this.propertyChangeSupport.firePropertyChange(/* name */"RENDERER", oldRenderer, renderer);
            this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getTopCamera().setRenderer(this.renderer);
            this.__com_eteks_sweethome3d_viewcontroller_PhotoController_home.getObserverCamera().setRenderer(this.renderer);
            if (updatePreferences){
                this.preferences.setPhotoRenderer(renderer);
            }
        }
    }

    /**
     * Returns the edited camera rendering engine.
     * @return {string}
     */
    public getRenderer(): string {
        return this.renderer;
    }
}
PhotoController["__class"] = "com.eteks.sweethome3d.viewcontroller.PhotoController";
PhotoController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace PhotoController {

    /**
     * Home camera listener that updates properties when home camera changes. This listener is bound to this controller
     * with a weak reference to avoid strong link between home and this controller.
     * @param {PhotoController} photoController
     * @class
     */
    export class HomeCameraChangeListener {
        photoController: PhotoController;

        public constructor(photoController: PhotoController) {
            if (this.photoController === undefined) { this.photoController = null; }
            this.photoController = <any>(photoController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: PhotoController = /* get */this.photoController;
            if (controller == null){
                (<Home>ev.getSource()).removePropertyChangeListener("CAMERA", this);
            } else {
                const oldCamera: Camera = ev.getOldValue();
                if (oldCamera == null){
                    throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.model.Camera.removePropertyChangeListener(java.beans.PropertyChangeListener)\" because the return value of \"java.beans.PropertyChangeEvent.getOldValue()\" is null");
                }
                oldCamera.removePropertyChangeListener(controller.cameraChangeListener);
                controller.updateProperties();
                const newCamera: Camera = ev.getNewValue();
                if (newCamera == null){
                    throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.model.Camera.addPropertyChangeListener(java.beans.PropertyChangeListener)\" because the return value of \"java.beans.PropertyChangeEvent.getNewValue()\" is null");
                }
                newCamera.addPropertyChangeListener(controller.cameraChangeListener);
            }
        }
    }
    HomeCameraChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.PhotoController.HomeCameraChangeListener";


    /**
     * Camera listener that updates properties when camera changes. This listener is bound to this controller
     * with a weak reference to avoid strong link between home and this controller.
     * @param {AbstractPhotoController} photoController
     * @class
     */
    export class CameraChangeListener {
        photoController: AbstractPhotoController;

        public constructor(photoController: AbstractPhotoController) {
            if (this.photoController === undefined) { this.photoController = null; }
            this.photoController = <any>(photoController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: AbstractPhotoController = /* get */this.photoController;
            if (controller == null){
                (<Camera>ev.getSource()).removePropertyChangeListener(this);
            } else {
                controller.updateProperties();
            }
        }
    }
    CameraChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.PhotoController.CameraChangeListener";

}


