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
 * The controller of multiple photos creation view.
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
class PhotosController extends AbstractPhotoController {
    /*private*/ __com_eteks_sweethome3d_viewcontroller_PhotosController_home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ photoView: DialogView;

    /*private*/ cameras: Array<Camera>;

    /*private*/ selectedCameras: Array<Camera>;

    /*private*/ fileFormat: string;

    /*private*/ fileCompressionQuality: number;

    public constructor(home: Home, preferences: any, view3D: View, viewFactory: ViewFactory, contentManager: ContentManager) {
        super(home, preferences, view3D, contentManager);
        if (this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home === undefined) { this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.photoView === undefined) { this.photoView = null; }
        if (this.cameras === undefined) { this.cameras = null; }
        if (this.selectedCameras === undefined) { this.selectedCameras = null; }
        if (this.fileFormat === undefined) { this.fileFormat = null; }
        if (this.fileCompressionQuality === undefined) { this.fileCompressionQuality = null; }
        this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        /* Use propertyChangeSupport defined in super class */;
        this.cameras = /* emptyList */[];
        this.selectedCameras = /* emptyList */[];
        home.addPropertyChangeListener("STORED_CAMERAS", new PhotosController.HomeStoredCamerasChangeListener(this));
        this.updateProperties();
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.photoView == null){
            this.photoView = this.viewFactory.createPhotosView(this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home, this.preferences, this);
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
        if (this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home != null){
            super.updateProperties();
            this.setCameras(this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home.getStoredCameras());
            this.setSelectedCameras(this.__com_eteks_sweethome3d_viewcontroller_PhotosController_home.getStoredCameras());
        }
    }

    /**
     * Returns the cameras available to create photos.
     * @return {Camera[]}
     */
    public getCameras(): Array<Camera> {
        return this.cameras;
    }

    /**
     * Sets the cameras available to create photos.
     * @param {Camera[]} cameras
     * @private
     */
    setCameras(cameras: Array<Camera>) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(cameras, this.cameras)){
            const oldCameras: Array<Camera> = this.cameras;
            this.cameras = <any>(cameras.slice(0));
            this.propertyChangeSupport.firePropertyChange(/* name */"CAMERAS", /* unmodifiableList */oldCameras.slice(0), /* unmodifiableList */cameras.slice(0));
        }
    }

    /**
     * Returns the selected cameras to create photos.
     * @return {Camera[]}
     */
    public getSelectedCameras(): Array<Camera> {
        return this.selectedCameras;
    }

    /**
     * Sets the selected cameras to create photos.
     * @param {Camera[]} selectedCameras
     */
    public setSelectedCameras(selectedCameras: Array<Camera>) {
        if (selectedCameras == null){
            throw new TypeError("Cannot invoke \"java.util.List.equals(Object)\" because \"selectedCameras\" is null");
        }
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(selectedCameras, this.selectedCameras)){
            const oldSelectedCameras: Array<Camera> = this.selectedCameras;
            this.selectedCameras = <any>(selectedCameras.slice(0));
            this.propertyChangeSupport.firePropertyChange(/* name */"SELECTED_CAMERAS", /* unmodifiableList */oldSelectedCameras.slice(0), /* unmodifiableList */selectedCameras.slice(0));
        }
    }

    /**
     * Returns the format used to save image files.
     * @return {string}
     */
    public getFileFormat(): string {
        return this.fileFormat;
    }

    /**
     * Sets the format used to save image files.
     * @param {string} fileFormat
     */
    public setFileFormat(fileFormat: string) {
        if (fileFormat !== this.fileFormat){
            const oldFileFormat: string = this.fileFormat;
            this.fileFormat = fileFormat;
            this.propertyChangeSupport.firePropertyChange(/* name */"FILE_FORMAT", oldFileFormat, fileFormat);
        }
    }

    /**
     * Returns the compression quality used to save image files.
     * @return {number}
     */
    public getFileCompressionQuality(): number {
        return this.fileCompressionQuality;
    }

    /**
     * Sets the compression quality used to save image files.
     * @param {number} fileCompressionQuality
     */
    public setFileCompressionQuality(fileCompressionQuality: number) {
        if (fileCompressionQuality != null){
            fileCompressionQuality = Math.fround(fileCompressionQuality);
        }
        if (fileCompressionQuality !== this.fileCompressionQuality){
            const oldFileCompressionQuality: number = this.fileCompressionQuality;
            this.fileCompressionQuality = fileCompressionQuality;
            this.propertyChangeSupport.firePropertyChange(/* name */"FILE_COMPRESSION_QUALITY", oldFileCompressionQuality, fileCompressionQuality);
        }
    }
}
PhotosController["__class"] = "com.eteks.sweethome3d.viewcontroller.PhotosController";
PhotosController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace PhotosController {

    /**
     * Home cameras listener that updates properties when home cameras change. This listener is bound to this controller
     * with a weak reference to avoid strong link between home and this controller.
     * @param {PhotosController} photoController
     * @class
     */
    export class HomeStoredCamerasChangeListener {
        photosController: PhotosController;

        public constructor(photoController: PhotosController) {
            if (this.photosController === undefined) { this.photosController = null; }
            this.photosController = <any>(photoController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: AbstractPhotoController = /* get */this.photosController;
            if (controller == null){
                (<Home>ev.getSource()).removePropertyChangeListener("STORED_CAMERAS", this);
            } else {
                controller.updateProperties();
            }
        }
    }
    HomeStoredCamerasChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.PhotosController.HomeStoredCamerasChangeListener";

}


