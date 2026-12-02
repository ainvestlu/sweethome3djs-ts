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
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @class
 * @ignore
 */
class VideoController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ contentManager: ContentManager;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ videoView: DialogView;

    /*private*/ aspectRatio: AspectRatio;

    /*private*/ frameRate: number;

    /*private*/ width: number;

    /*private*/ height: number;

    /*private*/ quality: number;

    /*private*/ speed: number;

    /*private*/ cameraPath: Array<Camera>;

    /*private*/ time: number;

    /*private*/ renderer: string;

    /*private*/ ceilingLightColor: number;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.contentManager === undefined) { this.contentManager = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.videoView === undefined) { this.videoView = null; }
        if (this.aspectRatio === undefined) { this.aspectRatio = null; }
        if (this.frameRate === undefined) { this.frameRate = 0; }
        if (this.width === undefined) { this.width = 0; }
        if (this.height === undefined) { this.height = 0; }
        if (this.quality === undefined) { this.quality = 0; }
        if (this.speed === undefined) { this.speed = 0; }
        if (this.cameraPath === undefined) { this.cameraPath = null; }
        if (this.time === undefined) { this.time = 0; }
        if (this.renderer === undefined) { this.renderer = null; }
        if (this.ceilingLightColor === undefined) { this.ceilingLightColor = 0; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.contentManager = contentManager;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
        home.getEnvironment().addPropertyChangeListener("CEILING_LIGHT_COLOR", new VideoController.HomeEnvironmentChangeListener(this));
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.videoView == null){
            this.videoView = this.viewFactory.createVideoView(this.home, this.preferences, this);
        }
        return this.videoView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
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
     * Updates edited properties from the video creation preferences.
     */
    updateProperties() {
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        this.setFrameRate(homeEnvironment.getVideoFrameRate());
        this.setWidth(homeEnvironment.getVideoWidth(), false);
        this.setHeight(homeEnvironment.getVideoHeight(), false);
        this.setAspectRatio(homeEnvironment.getVideoAspectRatio());
        this.setQuality(homeEnvironment.getVideoQuality());
        this.setSpeed(homeEnvironment.getVideoSpeed());
        const videoCameraPath: Array<Camera> = homeEnvironment.getVideoCameraPath();
        this.setCameraPath(videoCameraPath);
        this.setTime(/* isEmpty */(videoCameraPath.length == 0) ? this.home.getCamera().getTime() : /* get */videoCameraPath[0].getTime());
        let renderer: string = this.home.getCamera().getRenderer();
        if (renderer == null){
            renderer = this.preferences.getPhotoRenderer();
        }
        this.setRenderer(renderer, false);
        this.setCeilingLightColor(homeEnvironment.getCeillingLightColor());
    }

    /**
     * Sets the aspect ratio of the video.
     * @param {AspectRatio} aspectRatio
     */
    public setAspectRatio(aspectRatio: AspectRatio) {
        if (this.aspectRatio !== aspectRatio){
            const oldAspectRatio: AspectRatio = this.aspectRatio;
            this.aspectRatio = aspectRatio;
            this.propertyChangeSupport.firePropertyChange(/* name */"ASPECT_RATIO", oldAspectRatio, aspectRatio);
            this.home.getEnvironment().setVideoAspectRatio(this.aspectRatio);
            this.setHeight(Math.roundToInt(Math.fround(Math.fround(this.width) / Math.fround(this.getAspectRatioValue()))), false);
        }
    }

    /**
     * Returns the value of the aspect ratio of the video, which a Java <code>float</code> division unboxes:
     * <code>this.aspectRatio.getValue()</code>.
     * @private
     */
    getAspectRatioValue(): number {
        if (this.aspectRatio == null){
            throw new TypeError("Cannot invoke \"com.eteks.sweethome3d.model.AspectRatio.getValue()\" because \"this.aspectRatio\" is null");
        }
        const value: number = AspectRatio["_$wrappers"][this.aspectRatio].getValue();
        if (value == null){
            throw new TypeError("Cannot invoke \"java.lang.Float.floatValue()\" because the return value of \"com.eteks.sweethome3d.model.AspectRatio.getValue()\" is null");
        }
        return value;
    }

    /**
     * Returns the aspect ratio of the video.
     * @return {AspectRatio}
     */
    public getAspectRatio(): AspectRatio {
        return this.aspectRatio;
    }

    /**
     * Sets the frame rate of the video.
     * @param {number} frameRate
     */
    public setFrameRate(frameRate: number) {
        if (this.frameRate !== frameRate){
            const oldFrameRate: number = this.frameRate;
            this.frameRate = frameRate;
            this.propertyChangeSupport.firePropertyChange(/* name */"QUALITY", oldFrameRate, frameRate);
            this.home.getEnvironment().setVideoFrameRate(this.frameRate);
        }
    }

    /**
     * Returns the frame rate of the video.
     * @return {number}
     */
    public getFrameRate(): number {
        return this.frameRate;
    }

    public setWidth(width: number, updateHeight: boolean = true) {
        if (this.width !== width){
            const oldWidth: number = this.width;
            this.width = width;
            this.propertyChangeSupport.firePropertyChange(/* name */"WIDTH", oldWidth, width);
            if (updateHeight){
                this.setHeight(Math.roundToInt(Math.fround(Math.fround(width) / Math.fround(this.getAspectRatioValue()))), false);
            }
            this.home.getEnvironment().setVideoWidth(this.width);
        }
    }

    /**
     * Returns the width of the video.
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
                this.setWidth(Math.roundToInt(Math.fround(Math.fround(height) * Math.fround(this.getAspectRatioValue()))), false);
            }
        }
    }

    /**
     * Returns the height of the video.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the rendering quality of the video.
     * @param {number} quality
     */
    public setQuality(quality: number) {
        if (this.quality !== quality){
            const oldQuality: number = this.quality;
            this.quality = Math.min(quality, this.getQualityLevelCount() - 1);
            this.propertyChangeSupport.firePropertyChange(/* name */"QUALITY", oldQuality, quality);
            this.home.getEnvironment().setVideoQuality(this.quality);
        }
    }

    /**
     * Returns the rendering quality of the video.
     * @return {number}
     */
    public getQuality(): number {
        return this.quality;
    }

    /**
     * Sets the preferred speed of movements in the video in m/s.
     * @param {number} speed
     */
    public setSpeed(speed: number) {
        speed = Math.fround(speed);
        if (this.speed !== speed){
            const oldSpeed: number = this.speed;
            this.speed = speed;
            this.propertyChangeSupport.firePropertyChange(/* name */"SPEED", oldSpeed, speed);
            this.home.getEnvironment().setVideoSpeed(this.speed);
        }
    }

    /**
     * Returns the preferred speed of movements in the video in m/s.
     * @return {number}
     */
    public getSpeed(): number {
        return this.speed;
    }

    /**
     * Returns the maximum value for quality.
     * @return {number}
     */
    public getQualityLevelCount(): number {
        return 4;
    }

    /**
     * Returns the camera path of the video.
     * @return {Camera[]}
     */
    public getCameraPath(): Array<Camera> {
        return this.cameraPath;
    }

    /**
     * Sets the camera locations of the video.
     * @param {Camera[]} cameraPath
     */
    public setCameraPath(cameraPath: Array<Camera>) {
        if (this.cameraPath !== cameraPath){
            const oldCameraPath: Array<Camera> = this.cameraPath;
            this.cameraPath = cameraPath;
            if (oldCameraPath == null || cameraPath == null || !Arrays.equals(oldCameraPath, cameraPath)){
                this.propertyChangeSupport.firePropertyChange(/* name */"CAMERA_PATH", oldCameraPath, cameraPath);
            }
            this.home.getEnvironment().setVideoCameraPath(this.cameraPath);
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
            this.home.getCamera().setTime(time);
        }
    }

    /**
     * Returns the edited time in UTC time zone.
     * @return {number}
     */
    public getTime(): number {
        return this.time;
    }

    public setRenderer(renderer: string, updatePreferences: boolean = true) {
        if (this.renderer !== renderer){
            const oldRenderer: string = this.renderer;
            this.renderer = renderer;
            this.propertyChangeSupport.firePropertyChange(/* name */"RENDERER", oldRenderer, renderer);
            let cameraPath: Array<Camera> = this.home.getEnvironment().getVideoCameraPath();
            if (!/* isEmpty */(cameraPath.length == 0)){
                cameraPath = <any>(cameraPath.slice(0));
                /* get */cameraPath[0].setRenderer(renderer);
                this.setCameraPath(cameraPath);
            }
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
     * Controls the change of value of a visual property in home.
     * @deprecated {@link #setVisualProperty(String, Object) setVisualProperty} should be replaced by a call to
     * {@link #setHomeProperty(String, String) setHomeProperty} to ensure the property can be easily saved and read.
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
}
VideoController["__class"] = "com.eteks.sweethome3d.viewcontroller.VideoController";
VideoController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace VideoController {

    /**
     * Home environment listener that updates properties. This listener is bound to this controller
     * with a weak reference to avoid strong link between home and this controller.
     * @param {VideoController} videoController
     * @class
     */
    export class HomeEnvironmentChangeListener {
        videoController: VideoController;

        public constructor(videoController: VideoController) {
            if (this.videoController === undefined) { this.videoController = null; }
            this.videoController = <any>(videoController);
        }

        public propertyChange(ev: PropertyChangeEvent) {
            const controller: VideoController = /* get */this.videoController;
            if (controller == null){
                (<HomeEnvironment>ev.getSource()).removePropertyChangeListener("CEILING_LIGHT_COLOR", this);
            } else {
                controller.updateProperties();
            }
        }
    }
    HomeEnvironmentChangeListener["__class"] = "com.eteks.sweethome3d.viewcontroller.VideoController.HomeEnvironmentChangeListener";

}


