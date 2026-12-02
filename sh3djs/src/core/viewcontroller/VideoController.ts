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
 * The controller of the video creation view.
 * @author Emmanuel Puybaret
 */
class VideoController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.VideoController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly contentManager: ContentManager | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private videoView: DialogView | null = null;

    private aspectRatio: AspectRatio | null = null;

    private frameRate = 0;

    private width = 0;

    private height = 0;

    private quality = 0;

    private speed = 0;

    private cameraPath: Camera[] | null = null;

    private time = 0;

    private renderer: string | null = null;

    private ceilingLightColor = 0;

    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
        home.getEnvironment().addPropertyChangeListener("CEILING_LIGHT_COLOR", new VideoController.HomeEnvironmentChangeListener(this));
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.videoView == null) {
            this.videoView = this.viewFactory.createVideoView(this.home, this.preferences, this);
        }
        return this.videoView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Returns the content manager of this controller. */
    public getContentManager(): ContentManager | null {
        return this.contentManager;
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: VideoController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.VideoController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: VideoController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.VideoController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /**
     * Updates edited properties from the video creation preferences. It is <code>protected</code> in Java, where the listener nested
     * in this class calls it.
     */
    public updateProperties(): void {
        const homeEnvironment = this.home.getEnvironment();
        this.setFrameRate(homeEnvironment.getVideoFrameRate());
        this.setWidth(homeEnvironment.getVideoWidth(), false);
        this.setHeight(homeEnvironment.getVideoHeight(), false);
        this.setAspectRatio(homeEnvironment.getVideoAspectRatio());
        this.setQuality(homeEnvironment.getVideoQuality());
        this.setSpeed(homeEnvironment.getVideoSpeed());
        const videoCameraPath = homeEnvironment.getVideoCameraPath();
        this.setCameraPath(videoCameraPath);
        this.setTime(videoCameraPath.length === 0 ? this.home.getCamera().getTime() : videoCameraPath[0].getTime());
        let renderer = this.home.getCamera().getRenderer();
        if (renderer == null) {
            renderer = this.preferences.getPhotoRenderer();
        }
        this.setRenderer(renderer, false);
        this.setCeilingLightColor(homeEnvironment.getCeillingLightColor());
    }

    /**
     * Returns the value of the aspect ratio of the video, which Java's float division unboxes: <code>this.aspectRatio.getValue()</code>
     * throws a NullPointerException for no ratio and for a ratio without a value (defect 301).
     */
    private getAspectRatioValue(): number {
        if (this.aspectRatio == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "this.aspectRatio" is null');
        }
        const value = AspectRatio._$wrappers[this.aspectRatio].getValue();
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of '
                + '"com.eteks.sweethome3d.model.AspectRatio.getValue()" is null');
        }
        return value;
    }

    /** Sets the aspect ratio of the video. */
    public setAspectRatio(aspectRatio: AspectRatio): void {
        if (this.aspectRatio !== aspectRatio) {
            const oldAspectRatio = this.aspectRatio;
            this.aspectRatio = aspectRatio;
            this.propertyChangeSupport.firePropertyChange("ASPECT_RATIO", oldAspectRatio, aspectRatio);
            this.home.getEnvironment().setVideoAspectRatio(this.aspectRatio);
            this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / Math.fround(this.getAspectRatioValue()))), false);
        }
    }

    /** Returns the aspect ratio of the video. */
    public getAspectRatio(): AspectRatio | null {
        return this.aspectRatio;
    }

    /** Sets the frame rate of the video. */
    public setFrameRate(frameRate: number): void {
        if (this.frameRate !== frameRate) {
            const oldFrameRate = this.frameRate;
            this.frameRate = frameRate;
            // Java fires QUALITY here (VideoController.java:189), not FRAME_RATE
            this.propertyChangeSupport.firePropertyChange("QUALITY", oldFrameRate, frameRate);
            this.home.getEnvironment().setVideoFrameRate(this.frameRate);
        }
    }

    /** Returns the frame rate of the video. */
    public getFrameRate(): number {
        return this.frameRate;
    }

    /**
     * Sets the width of the video; <code>updateHeight</code> is false for Java's private <code>setWidth(int, boolean)</code>, which
     * <code>updateProperties</code> calls.
     */
    public setWidth(width: number, updateHeight = true): void {
        if (this.width !== width) {
            const oldWidth = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange("WIDTH", oldWidth, width);
            if (updateHeight) {
                this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / Math.fround(this.getAspectRatioValue()))), false);
            }
            this.home.getEnvironment().setVideoWidth(this.width);
        }
    }

    /** Returns the width of the video. */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Sets the height of the video; <code>updateWidth</code> is false for Java's private <code>setHeight(int, boolean)</code>, which
     * <code>updateProperties</code> calls.
     */
    public setHeight(height: number, updateWidth = true): void {
        if (this.height !== height) {
            const oldHeight = this.height;
            this.height = height;
            this.propertyChangeSupport.firePropertyChange("HEIGHT", oldHeight, height);
            if (updateWidth) {
                this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * Math.fround(this.getAspectRatioValue()))), false);
            }
        }
    }

    /** Returns the height of the video. */
    public getHeight(): number {
        return this.height;
    }

    /** Sets the rendering quality of the video. */
    public setQuality(quality: number): void {
        if (this.quality !== quality) {
            const oldQuality = this.quality;
            this.quality = Math.min(quality, this.getQualityLevelCount() - 1);
            this.propertyChangeSupport.firePropertyChange("QUALITY", oldQuality, quality);
            this.home.getEnvironment().setVideoQuality(this.quality);
        }
    }

    /** Returns the rendering quality of the video. */
    public getQuality(): number {
        return this.quality;
    }

    /** Sets the preferred speed of movements in the video in m/s; a Java <code>float</code> (defect 295). */
    public setSpeed(speed: number): void {
        speed = Math.fround(speed);
        if (this.speed !== speed) {
            const oldSpeed = this.speed;
            this.speed = speed;
            this.propertyChangeSupport.firePropertyChange("SPEED", oldSpeed, speed);
            this.home.getEnvironment().setVideoSpeed(this.speed);
        }
    }

    /** Returns the preferred speed of movements in the video in m/s. */
    public getSpeed(): number {
        return this.speed;
    }

    /** Returns the maximum value for quality. */
    public getQualityLevelCount(): number {
        return 4;
    }

    /** Returns the camera path of the video. */
    public getCameraPath(): Camera[] | null {
        return this.cameraPath;
    }

    /**
     * Sets the camera locations of the video. <code>java.beans</code> fires nothing for a path equal to the held one, as
     * <code>List.equals</code> says (defect 296).
     */
    public setCameraPath(cameraPath: Camera[] | null): void {
        if (this.cameraPath !== cameraPath) {
            const oldCameraPath = this.cameraPath;
            this.cameraPath = cameraPath;
            if (oldCameraPath == null || cameraPath == null || !Arrays.equals(oldCameraPath, cameraPath)) {
                this.propertyChangeSupport.firePropertyChange("CAMERA_PATH", oldCameraPath, cameraPath);
            }
            this.home.getEnvironment().setVideoCameraPath(this.cameraPath);
        }
    }

    /** Sets the edited time in UTC time zone. */
    public setTime(time: number): void {
        if (this.time !== time) {
            const oldTime = this.time;
            this.time = time;
            this.propertyChangeSupport.firePropertyChange("TIME", oldTime, time);
            this.home.getCamera().setTime(time);
        }
    }

    /** Returns the edited time in UTC time zone. */
    public getTime(): number {
        return this.time;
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
            let cameraPath = this.home.getEnvironment().getVideoCameraPath();
            if (cameraPath.length !== 0) {
                cameraPath = cameraPath.slice(0);
                cameraPath[0].setRenderer(renderer);
                this.setCameraPath(cameraPath);
            }
            if (updatePreferences) {
                this.preferences.setPhotoRenderer(renderer);
            }
        }
    }

    /** Returns the edited camera rendering engine. */
    public getRenderer(): string | null {
        return this.renderer;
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

    /**
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String) setHomeProperty} to ensure the property can be easily saved and read.
     */
    public setVisualProperty(propertyName: string, propertyValue: unknown): void {
        this.home.setVisualProperty(propertyName, propertyValue);
    }

    /** Controls the change of value of a property in home. */
    public setHomeProperty(propertyName: string, propertyValue: string): void {
        this.home.setProperty(propertyName, propertyValue);
    }
}

namespace VideoController {
    /** The properties that may be edited by the view associated to this controller (Java's <code>Property</code> enum). */
    export type Property = "ASPECT_RATIO" | "FRAME_RATE" | "WIDTH" | "HEIGHT" | "QUALITY" | "SPEED" | "CAMERA_PATH" | "TIME" | "RENDERER"
        | "CEILING_LIGHT_COLOR";

    /**
     * Home environment listener that updates properties. Java binds it to the controller with a weak reference, to avoid a strong
     * link between home and this controller: the field is null once the controller is gone.
     */
    export class HomeEnvironmentChangeListener {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.VideoController.HomeEnvironmentChangeListener";

        videoController: VideoController | null;

        public constructor(videoController: VideoController) {
            this.videoController = videoController;
        }

        public propertyChange(ev: PropertyChangeEvent): void {
            const controller = this.videoController;
            if (controller == null) {
                const environment: HomeEnvironment = ev.getSource();
                environment.removePropertyChangeListener("CEILING_LIGHT_COLOR", this);
            } else {
                controller.updateProperties();
            }
        }
    }
}
