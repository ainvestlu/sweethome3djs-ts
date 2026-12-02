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
 */
class PhotosController extends AbstractPhotoController {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PhotosController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    /**
     * The home of this class (Java's own private <code>home</code>, apart from the superclass's): not set while the superclass
     * constructor runs, which <code>updateProperties</code> tests.
     */
    private readonly ownHome: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private photoView: DialogView | null = null;

    private cameras: Camera[];

    private selectedCameras: Camera[];

    private fileFormat: string | null = null;

    private fileCompressionQuality: number | null = null;

    public constructor(home: Home, preferences: UserPreferences, view3D: View | null, viewFactory: ViewFactory,
                       contentManager: ContentManager | null) {
        super(home, preferences, view3D, contentManager);
        this.ownHome = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.cameras = [];
        this.selectedCameras = [];
        home.addPropertyChangeListener("STORED_CAMERAS", new PhotosController.HomeStoredCamerasChangeListener(this));
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.photoView == null) {
            this.photoView = this.viewFactory.createPhotosView(this.ownHome, this.preferences, this);
        }
        return this.photoView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Updates edited properties from the photo creation preferences. */
    public updateProperties(): void {
        // Update properties only once this object is initialized: ownHome is not set while the superclass constructor runs
        if (this.ownHome != null) {
            super.updateProperties();
            this.setCameras(this.ownHome.getStoredCameras());
            this.setSelectedCameras(this.ownHome.getStoredCameras());
        }
    }

    /** Returns the cameras available to create photos. */
    public getCameras(): Camera[] {
        return this.cameras;
    }

    /** Sets the cameras available to create photos. */
    private setCameras(cameras: Camera[]): void {
        if (!Arrays.equals(cameras, this.cameras)) {
            const oldCameras = this.cameras;
            this.cameras = cameras.slice(0);
            this.propertyChangeSupport.firePropertyChange("CAMERAS", oldCameras.slice(0), cameras.slice(0));
        }
    }

    /** Returns the selected cameras to create photos. */
    public getSelectedCameras(): Camera[] {
        return this.selectedCameras;
    }

    /** Sets the selected cameras to create photos. */
    public setSelectedCameras(selectedCameras: Camera[]): void {
        if (selectedCameras == null) {
            throw new TypeError('Cannot invoke "java.util.List.equals(Object)" because "selectedCameras" is null');
        }
        if (!Arrays.equals(selectedCameras, this.selectedCameras)) {
            const oldSelectedCameras = this.selectedCameras;
            this.selectedCameras = selectedCameras.slice(0);
            this.propertyChangeSupport.firePropertyChange("SELECTED_CAMERAS", oldSelectedCameras.slice(0), selectedCameras.slice(0));
        }
    }

    /** Returns the format used to save image files. */
    public getFileFormat(): string | null {
        return this.fileFormat;
    }

    /** Sets the format used to save image files. */
    public setFileFormat(fileFormat: string | null): void {
        if (fileFormat !== this.fileFormat) {
            const oldFileFormat = this.fileFormat;
            this.fileFormat = fileFormat;
            this.propertyChangeSupport.firePropertyChange("FILE_FORMAT", oldFileFormat, fileFormat);
        }
    }

    /** Returns the compression quality used to save image files. */
    public getFileCompressionQuality(): number | null {
        return this.fileCompressionQuality;
    }

    /** Sets the compression quality used to save image files, a Java <code>Float</code> (defect 297). */
    public setFileCompressionQuality(fileCompressionQuality: number | null): void {
        if (fileCompressionQuality != null) {
            fileCompressionQuality = Math.fround(fileCompressionQuality);
        }
        // Java compares two Float objects by reference: Object.is tells 0 from -0 as Float.equals does (defect 311)
        if (!Object.is(fileCompressionQuality, this.fileCompressionQuality)) {
            const oldFileCompressionQuality = this.fileCompressionQuality;
            this.fileCompressionQuality = fileCompressionQuality;
            this.propertyChangeSupport.firePropertyChange("FILE_COMPRESSION_QUALITY", oldFileCompressionQuality, fileCompressionQuality);
        }
    }
}

namespace PhotosController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = Extract<AbstractPhotoController.AnyProperty, "CAMERAS" | "SELECTED_CAMERAS" | "FILE_FORMAT" | "FILE_COMPRESSION_QUALITY">;

    /**
     * Home cameras listener that updates properties when home cameras change. Java binds it to the controller with a weak reference,
     * to avoid a strong link between home and this controller: the field is null once the controller is gone.
     */
    export class HomeStoredCamerasChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PhotosController.HomeStoredCamerasChangeListener";

        photosController: PhotosController | null;

        public constructor(photoController: PhotosController) {
            this.photosController = photoController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const controller = this.photosController;
            if (controller == null) {
                const home: Home = ev.getSource();
                home.removePropertyChangeListener("STORED_CAMERAS", this);
            } else {
                controller.updateProperties();
            }
        }
    }
}
