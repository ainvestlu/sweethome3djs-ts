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
 */
class PhotoController extends AbstractPhotoController {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PhotoController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    /**
     * The home of this class (Java's own private <code>home</code>, apart from the superclass's): not set while the superclass
     * constructor runs, which <code>updateProperties</code> tests.
     */
    private readonly ownHome: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    /** Read by the listener nested in this class, as Java's private field is. */
    public readonly cameraChangeListener: PhotoController.CameraChangeListener;

    private photoView: DialogView | null = null;

    private time = 0;

    private lens: Camera.Lens | null = null;

    private renderer: string | null = null;

    public constructor(home: Home, preferences: UserPreferences, view3D: View | null, viewFactory: ViewFactory,
                       contentManager: ContentManager | null) {
        super(home, preferences, view3D, contentManager);
        this.ownHome = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.cameraChangeListener = new PhotoController.CameraChangeListener(this);
        home.getCamera().addPropertyChangeListener(this.cameraChangeListener);
        home.addPropertyChangeListener("CAMERA", new PhotoController.HomeCameraChangeListener(this));
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.photoView == null) {
            this.photoView = this.viewFactory.createPhotoView(this.ownHome, this.preferences, this);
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
            this.setTime(this.ownHome.getCamera().getTime());
            this.setLens(this.ownHome.getCamera().getLens());
            let renderer = this.ownHome.getCamera().getRenderer();
            if (renderer == null) {
                renderer = this.preferences.getPhotoRenderer();
            }
            this.setRenderer(renderer, false);
        }
    }

    /** Sets the edited time in UTC time zone. */
    public setTime(time: number): void {
        if (this.time !== time) {
            const oldTime = this.time;
            this.time = time;
            this.propertyChangeSupport.firePropertyChange("TIME", oldTime, time);
            const homeCamera = this.ownHome.getCamera();
            homeCamera.removePropertyChangeListener(this.cameraChangeListener);
            homeCamera.setTime(time);
            homeCamera.addPropertyChangeListener(this.cameraChangeListener);
        }
    }

    /** Returns the edited time in UTC time zone. */
    public getTime(): number {
        return this.time;
    }

    /** Sets the edited camera lens. */
    public setLens(lens: Camera.Lens | null): void {
        if (this.lens !== lens) {
            const oldLens = this.lens;
            this.lens = lens;
            this.propertyChangeSupport.firePropertyChange("LENS", oldLens, lens);
            if (lens === Camera.Lens.SPHERICAL) {
                this.setAspectRatio(AspectRatio.RATIO_2_1);
            } else if (lens === Camera.Lens.FISHEYE) {
                this.setAspectRatio(AspectRatio.SQUARE_RATIO);
            }
            this.ownHome.getCamera().setLens(this.lens);
        }
    }

    /** Returns the edited camera lens. */
    public getLens(): Camera.Lens | null {
        return this.lens;
    }

    /**
     * Sets the edited camera rendering engine; <code>updatePreferences</code> is false for Java's private
     * <code>setRenderer(String, boolean)</code>, which <code>updateProperties</code> calls.
     */
    public setRenderer(renderer: string | null, updatePreferences = true): void {
        if (this.renderer !== renderer) {
            const oldRenderer = this.renderer;
            this.renderer = renderer;
            this.propertyChangeSupport.firePropertyChange("RENDERER", oldRenderer, renderer);
            this.ownHome.getTopCamera().setRenderer(this.renderer);
            this.ownHome.getObserverCamera().setRenderer(this.renderer);
            if (updatePreferences) {
                this.preferences.setPhotoRenderer(renderer);
            }
        }
    }

    /** Returns the edited camera rendering engine. */
    public getRenderer(): string | null {
        return this.renderer;
    }
}

namespace PhotoController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = Extract<AbstractPhotoController.AnyProperty, "TIME" | "LENS" | "RENDERER">;

    /**
     * Home camera listener that updates properties when home camera changes. Java binds it to the controller with a weak reference,
     * to avoid a strong link between home and this controller: the field is null once the controller is gone.
     */
    export class HomeCameraChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PhotoController.HomeCameraChangeListener";

        photoController: PhotoController | null;

        public constructor(photoController: PhotoController) {
            this.photoController = photoController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const controller = this.photoController;
            if (controller == null) {
                const home: Home = ev.getSource();
                home.removePropertyChangeListener("CAMERA", this);
            } else {
                const oldCamera: Camera | null = ev.getOldValue();
                if (oldCamera == null) {
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Camera.removePropertyChangeListener('
                        + 'java.beans.PropertyChangeListener)" because the return value of "java.beans.PropertyChangeEvent.getOldValue()" is null');
                }
                oldCamera.removePropertyChangeListener(controller.cameraChangeListener);
                controller.updateProperties();
                const newCamera: Camera | null = ev.getNewValue();
                if (newCamera == null) {
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Camera.addPropertyChangeListener('
                        + 'java.beans.PropertyChangeListener)" because the return value of "java.beans.PropertyChangeEvent.getNewValue()" is null');
                }
                newCamera.addPropertyChangeListener(controller.cameraChangeListener);
            }
        }
    }

    /**
     * Camera listener that updates properties when camera changes. Java binds it to the controller with a weak reference, to avoid a
     * strong link between home and this controller: the field is null once the controller is gone.
     */
    export class CameraChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PhotoController.CameraChangeListener";

        photoController: AbstractPhotoController | null;

        public constructor(photoController: AbstractPhotoController) {
            this.photoController = photoController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const controller = this.photoController;
            if (controller == null) {
                const camera: Camera = ev.getSource();
                camera.removePropertyChangeListener(this);
            } else {
                controller.updateProperties();
            }
        }
    }
}
