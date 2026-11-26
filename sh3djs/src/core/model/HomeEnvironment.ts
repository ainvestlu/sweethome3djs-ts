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
 * Creates home environment from parameters.
 * @param {string} id
 * @param {number} groundColor
 * @param {HomeTexture} groundTexture
 * @param {number} skyColor
 * @param {HomeTexture} skyTexture
 * @param {number} lightColor
 * @param {number} wallsAlpha
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class HomeEnvironment extends HomeObject {
    /*private*/ observerCameraElevationAdjusted: boolean;

    /*private*/ groundColor: number;

    /*private*/ groundTexture: HomeTexture;

    /*private*/ backgroundImageVisibleOnGround3D: boolean;

    /*private*/ skyColor: number;

    /*private*/ skyTexture: HomeTexture;

    /*private*/ lightColor: number;

    /*private*/ ceilingLightColor: number;

    /*private*/ wallsAlpha: number;

    /*private*/ drawingMode: HomeEnvironment.DrawingMode;

    /*private*/ subpartSizeUnderLight: number;

    /*private*/ allLevelsVisible: boolean;

    /*private*/ photoWidth: number;

    /*private*/ photoHeight: number;

    /*private*/ photoAspectRatio: AspectRatio;

    /*private*/ photoAspectRatioName: string;

    /*private*/ photoQuality: number;

    /*private*/ videoWidth: number;

    /*private*/ videoAspectRatio: AspectRatio;

    /*private*/ videoAspectRatioName: string;

    /*private*/ videoQuality: number;

    /*private*/ videoSpeed: number;

    /*private*/ videoFrameRate: number;

    /*private*/ cameraPath: Array<Camera>;

    /**
     * Creates default environment.
     * @java HomeEnvironment()
     */
    public constructor();
    /**
     * Creates default environment.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java HomeEnvironment(java.lang.String)
     */
    public constructor(id: string | null);
    /**
     * Creates home environment from parameters.
     * @java HomeEnvironment(int,com.eteks.sweethome3d.model.HomeTexture,int,int,float)
     */
    public constructor(groundColor: number, groundTexture: HomeTexture | null, skyColor: number, lightColor: number, wallsAlpha: number);
    /**
     * Creates home environment from parameters.
     * @java HomeEnvironment(int,com.eteks.sweethome3d.model.HomeTexture,int,com.eteks.sweethome3d.model.HomeTexture,int,float)
     */
    public constructor(groundColor: number, groundTexture: HomeTexture | null, skyColor: number, skyTexture: HomeTexture | null,
                       lightColor: number, wallsAlpha: number);
    /**
     * Creates home environment from parameters.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java HomeEnvironment(java.lang.String,int,com.eteks.sweethome3d.model.HomeTexture,int,com.eteks.sweethome3d.model.HomeTexture,int,float)
     */
    public constructor(id: string | null, groundColor: number, groundTexture: HomeTexture | null, skyColor: number,
                       skyTexture: HomeTexture | null, lightColor: number, wallsAlpha: number);
    public constructor(idOrGroundColor?: string | number | null, groundTextureOrGroundColor?: HomeTexture | number | null,
                       skyColorOrGroundTexture?: number | HomeTexture | null, lightColorOrSkyTextureOrSkyColor?: number | HomeTexture | null,
                       wallsAlphaOrLightColorOrSkyTexture?: number | HomeTexture | null, wallsAlphaOrLightColor?: number, wallsAlpha?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401). The defaults of HE:94-100
        if (arguments.length === 0) {
            super(HomeObject.createId("environment"));
            this.groundColor = 0xA8A8A8;
            this.groundTexture = null;
            this.skyColor = 0xCCE4FC;
            this.skyTexture = null;
            this.lightColor = 0xD0D0D0;
            this.wallsAlpha = 0;
        } else if (arguments.length === 1) {
            super(idOrGroundColor as string | null);
            this.groundColor = 0xA8A8A8;
            this.groundTexture = null;
            this.skyColor = 0xCCE4FC;
            this.skyTexture = null;
            this.lightColor = 0xD0D0D0;
            this.wallsAlpha = 0;
        } else if (arguments.length === 5) {
            super(HomeObject.createId("environment"));
            this.groundColor = idOrGroundColor as number;
            this.groundTexture = groundTextureOrGroundColor as HomeTexture | null;
            this.skyColor = skyColorOrGroundTexture as number;
            this.skyTexture = null;
            this.lightColor = lightColorOrSkyTextureOrSkyColor as number;
            this.wallsAlpha = wallsAlphaOrLightColorOrSkyTexture as number;
        } else if (arguments.length === 6) {
            super(HomeObject.createId("environment"));
            this.groundColor = idOrGroundColor as number;
            this.groundTexture = groundTextureOrGroundColor as HomeTexture | null;
            this.skyColor = skyColorOrGroundTexture as number;
            this.skyTexture = lightColorOrSkyTextureOrSkyColor as HomeTexture | null;
            this.lightColor = wallsAlphaOrLightColorOrSkyTexture as number;
            this.wallsAlpha = wallsAlphaOrLightColor as number;
        } else {
            super(idOrGroundColor as string | null);
            this.groundColor = groundTextureOrGroundColor as number;
            this.groundTexture = skyColorOrGroundTexture as HomeTexture | null;
            this.skyColor = lightColorOrSkyTextureOrSkyColor as number;
            this.skyTexture = wallsAlphaOrLightColorOrSkyTexture as HomeTexture | null;
            this.lightColor = wallsAlphaOrLightColor as number;
            this.wallsAlpha = wallsAlpha as number;
        }
        this.observerCameraElevationAdjusted = true;
        this.backgroundImageVisibleOnGround3D = false;
        this.ceilingLightColor = 0xD0D0D0;
        this.drawingMode = HomeEnvironment.DrawingMode.FILL;
        this.subpartSizeUnderLight = 0;
        this.allLevelsVisible = false;
        this.photoWidth = 400;
        this.photoHeight = 300;
        this.photoAspectRatio = AspectRatio.VIEW_3D_RATIO;
        this.photoAspectRatioName = null;
        this.photoQuality = 0;
        this.videoWidth = 320;
        this.videoAspectRatio = AspectRatio.RATIO_4_3;
        this.videoAspectRatioName = null;
        this.videoQuality = 0;
        this.videoSpeed = 2400.0 / 3600;
        this.videoFrameRate = 25;
        this.cameraPath = [];
    }

    /**
     * Returns <code>true</code> if the observer elevation should be adjusted according
     * to the elevation of the selected level.
     * @return {boolean}
     */
    public isObserverCameraElevationAdjusted(): boolean {
        return this.observerCameraElevationAdjusted;
    }

    /**
     * Sets whether the observer elevation should be adjusted according
     * to the elevation of the selected level and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} observerCameraElevationAdjusted
     */
    public setObserverCameraElevationAdjusted(observerCameraElevationAdjusted: boolean) {
        if (this.observerCameraElevationAdjusted !== observerCameraElevationAdjusted){
            this.observerCameraElevationAdjusted = observerCameraElevationAdjusted;
            this.firePropertyChange(/* name */"OBSERVER_CAMERA_ELEVATION_ADJUSTED", !observerCameraElevationAdjusted, observerCameraElevationAdjusted);
        }
    }

    /**
     * Returns the ground color of this environment.
     * @return {number}
     */
    public getGroundColor(): number {
        return this.groundColor;
    }

    /**
     * Sets the ground color of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {number} groundColor
     */
    public setGroundColor(groundColor: number) {
        if (groundColor !== this.groundColor){
            const oldGroundColor: number = this.groundColor;
            this.groundColor = groundColor;
            this.firePropertyChange(/* name */"GROUND_COLOR", oldGroundColor, groundColor);
        }
    }

    /**
     * Returns the ground texture of this environment.
     * @return {HomeTexture}
     */
    public getGroundTexture(): HomeTexture {
        return this.groundTexture;
    }

    /**
     * Sets the ground texture of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {HomeTexture} groundTexture
     */
    public setGroundTexture(groundTexture: HomeTexture) {
        if (groundTexture !== this.groundTexture){
            const oldGroundTexture: HomeTexture = this.groundTexture;
            this.groundTexture = groundTexture;
            this.firePropertyChange(/* name */"GROUND_TEXTURE", oldGroundTexture, groundTexture);
        }
    }

    /**
     * Returns <code>true</code> if the background image should be displayed on the ground in 3D.
     * @return {boolean}
     */
    public isBackgroundImageVisibleOnGround3D(): boolean {
        return this.backgroundImageVisibleOnGround3D;
    }

    /**
     * Sets whether the background image should be displayed on the ground in 3D and
     * fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} backgroundImageVisibleOnGround3D
     */
    public setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D: boolean) {
        if (this.backgroundImageVisibleOnGround3D !== backgroundImageVisibleOnGround3D){
            this.backgroundImageVisibleOnGround3D = backgroundImageVisibleOnGround3D;
            this.firePropertyChange(/* name */"BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D", !backgroundImageVisibleOnGround3D, backgroundImageVisibleOnGround3D);
        }
    }

    /**
     * Returns the sky color of this environment.
     * @return {number}
     */
    public getSkyColor(): number {
        return this.skyColor;
    }

    /**
     * Sets the sky color of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {number} skyColor
     */
    public setSkyColor(skyColor: number) {
        if (skyColor !== this.skyColor){
            const oldSkyColor: number = this.skyColor;
            this.skyColor = skyColor;
            this.firePropertyChange(/* name */"SKY_COLOR", oldSkyColor, skyColor);
        }
    }

    /**
     * Returns the sky texture of this environment.
     * @return {HomeTexture}
     */
    public getSkyTexture(): HomeTexture {
        return this.skyTexture;
    }

    /**
     * Sets the sky texture of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {HomeTexture} skyTexture
     */
    public setSkyTexture(skyTexture: HomeTexture) {
        if (skyTexture !== this.skyTexture){
            const oldSkyTexture: HomeTexture = this.skyTexture;
            this.skyTexture = skyTexture;
            this.firePropertyChange(/* name */"SKY_TEXTURE", oldSkyTexture, skyTexture);
        }
    }

    /**
     * Returns the light color of this environment.
     * @return {number}
     */
    public getLightColor(): number {
        return this.lightColor;
    }

    /**
     * Sets the color that lights this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {number} lightColor
     */
    public setLightColor(lightColor: number) {
        if (lightColor !== this.lightColor){
            const oldLightColor: number = this.lightColor;
            this.lightColor = lightColor;
            this.firePropertyChange(/* name */"LIGHT_COLOR", oldLightColor, lightColor);
        }
    }

    /**
     * Returns the color of ceiling lights.
     * @return {number}
     */
    public getCeillingLightColor(): number {
        return this.ceilingLightColor;
    }

    /**
     * Sets the color of ceiling lights and fires a <code>PropertyChangeEvent</code>.
     * @param {number} ceilingLightColor
     */
    public setCeillingLightColor(ceilingLightColor: number) {
        if (ceilingLightColor !== this.ceilingLightColor){
            const oldCeilingLightColor: number = this.ceilingLightColor;
            this.ceilingLightColor = ceilingLightColor;
            this.firePropertyChange(/* name */"CEILING_LIGHT_COLOR", oldCeilingLightColor, ceilingLightColor);
        }
    }

    /**
     * Returns the walls transparency alpha factor of this environment.
     * @return {number}
     */
    public getWallsAlpha(): number {
        return this.wallsAlpha;
    }

    /**
     * Sets the walls transparency alpha of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {number} wallsAlpha a value between 0 and 1, 0 meaning opaque and 1 invisible.
     */
    public setWallsAlpha(wallsAlpha: number) {
        if (wallsAlpha !== this.wallsAlpha){
            const oldWallsAlpha: number = this.wallsAlpha;
            this.wallsAlpha = wallsAlpha;
            this.firePropertyChange(/* name */"WALLS_ALPHA", oldWallsAlpha, wallsAlpha);
        }
    }

    /**
     * Returns the drawing mode of this environment.
     * @return {HomeEnvironment.DrawingMode}
     */
    public getDrawingMode(): HomeEnvironment.DrawingMode {
        return this.drawingMode;
    }

    /**
     * Sets the drawing mode of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {HomeEnvironment.DrawingMode} drawingMode
     */
    public setDrawingMode(drawingMode: HomeEnvironment.DrawingMode) {
        if (drawingMode !== this.drawingMode){
            const oldDrawingMode: HomeEnvironment.DrawingMode = this.drawingMode;
            this.drawingMode = drawingMode;
            this.firePropertyChange(/* name */"DRAWING_MODE", oldDrawingMode, drawingMode);
        }
    }

    /**
     * Returns the size of subparts under home lights in this environment.
     * @return {number} a size in centimeters or 0 if home lights don't illuminate home.
     */
    public getSubpartSizeUnderLight(): number {
        return this.subpartSizeUnderLight;
    }

    /**
     * Sets the size of subparts under home lights of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param {number} subpartSizeUnderLight
     */
    public setSubpartSizeUnderLight(subpartSizeUnderLight: number) {
        if (subpartSizeUnderLight !== this.subpartSizeUnderLight){
            const oldSubpartWidthUnderLight: number = this.subpartSizeUnderLight;
            this.subpartSizeUnderLight = subpartSizeUnderLight;
            this.firePropertyChange(/* name */"SUBPART_SIZE_UNDER_LIGHT", oldSubpartWidthUnderLight, subpartSizeUnderLight);
        }
    }

    /**
     * Returns whether all levels should be visible or not.
     * @return {boolean}
     */
    public isAllLevelsVisible(): boolean {
        return this.allLevelsVisible;
    }

    /**
     * Sets whether all levels should be visible or not and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} allLevelsVisible
     */
    public setAllLevelsVisible(allLevelsVisible: boolean) {
        if (allLevelsVisible !== this.allLevelsVisible){
            this.allLevelsVisible = allLevelsVisible;
            this.firePropertyChange(/* name */"ALL_LEVELS_VISIBLE", !allLevelsVisible, allLevelsVisible);
        }
    }

    /**
     * Returns the preferred photo width.
     * @return {number}
     */
    public getPhotoWidth(): number {
        return this.photoWidth;
    }

    /**
     * Sets the preferred photo width, and notifies
     * listeners of this change.
     * @param {number} photoWidth
     */
    public setPhotoWidth(photoWidth: number) {
        if (this.photoWidth !== photoWidth){
            const oldPhotoWidth: number = this.photoWidth;
            this.photoWidth = photoWidth;
            this.firePropertyChange(/* name */"PHOTO_WIDTH", oldPhotoWidth, photoWidth);
        }
    }

    /**
     * Returns the preferred photo height.
     * @return {number}
     */
    public getPhotoHeight(): number {
        return this.photoHeight;
    }

    /**
     * Sets the preferred photo height, and notifies
     * listeners of this change.
     * @param {number} photoHeight
     */
    public setPhotoHeight(photoHeight: number) {
        if (this.photoHeight !== photoHeight){
            const oldPhotoHeight: number = this.photoHeight;
            this.photoHeight = photoHeight;
            this.firePropertyChange(/* name */"PHOTO_HEIGHT", oldPhotoHeight, photoHeight);
        }
    }

    /**
     * Returns the preferred photo aspect ratio.
     * @return {AspectRatio}
     */
    public getPhotoAspectRatio(): AspectRatio {
        return this.photoAspectRatio;
    }

    /**
     * Sets the preferred photo aspect ratio, and notifies
     * listeners of this change.
     * @param {AspectRatio} photoAspectRatio
     */
    public setPhotoAspectRatio(photoAspectRatio: AspectRatio) {
        if (this.photoAspectRatio !== photoAspectRatio){
            const oldPhotoAspectRatio: AspectRatio = this.photoAspectRatio;
            this.photoAspectRatio = photoAspectRatio;
            if (photoAspectRatio == null) {
                // Java's this.photoAspectRatio.name() (defect 61)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.name()" because "this.photoAspectRatio" is null');
            }
            this.photoAspectRatioName = /* Enum.name */AspectRatio[this.photoAspectRatio];
            this.firePropertyChange(/* name */"PHOTO_ASPECT_RATIO", oldPhotoAspectRatio, photoAspectRatio);
        }
    }

    /**
     * Returns the preferred photo quality.
     * @return {number}
     */
    public getPhotoQuality(): number {
        return this.photoQuality;
    }

    /**
     * Sets preferred photo quality, and notifies
     * listeners of this change.
     * @param {number} photoQuality
     */
    public setPhotoQuality(photoQuality: number) {
        if (this.photoQuality !== photoQuality){
            const oldPhotoQuality: number = this.photoQuality;
            this.photoQuality = photoQuality;
            this.firePropertyChange(/* name */"PHOTO_QUALITY", oldPhotoQuality, photoQuality);
        }
    }

    /**
     * Returns the preferred video width.
     * @return {number}
     */
    public getVideoWidth(): number {
        return this.videoWidth;
    }

    /**
     * Sets the preferred video width, and notifies
     * listeners of this change.
     * @param {number} videoWidth
     */
    public setVideoWidth(videoWidth: number) {
        if (this.videoWidth !== videoWidth){
            const oldVideoWidth: number = this.videoWidth;
            this.videoWidth = videoWidth;
            this.firePropertyChange(/* name */"VIDEO_WIDTH", oldVideoWidth, videoWidth);
        }
    }

    /**
     * Returns the preferred video height.
     * @return {number}
     */
    public getVideoHeight(): number {
        // An int divided by a Float: a float division in Java (defect 63)
        return Math.round(Math.fround(Math.fround(this.getVideoWidth()) / Math.fround(AspectRatio["_$wrappers"][this.getVideoAspectRatio()].getValue())));
    }

    /**
     * Returns the preferred video aspect ratio.
     * @return {AspectRatio}
     */
    public getVideoAspectRatio(): AspectRatio {
        return this.videoAspectRatio;
    }

    /**
     * Sets the preferred video aspect ratio, and notifies
     * listeners of this change.
     * @param {AspectRatio} videoAspectRatio
     */
    public setVideoAspectRatio(videoAspectRatio: AspectRatio) {
        if (this.videoAspectRatio !== videoAspectRatio){
            if (AspectRatio["_$wrappers"][videoAspectRatio].getValue() == null){
                // Java's message names the constant (defect 62)
                throw new IllegalArgumentException("Unsupported aspect ratio " + AspectRatio[videoAspectRatio]);
            }
            const oldVideoAspectRatio: AspectRatio = this.videoAspectRatio;
            this.videoAspectRatio = videoAspectRatio;
            this.videoAspectRatioName = /* Enum.name */AspectRatio[this.videoAspectRatio];
            this.firePropertyChange(/* name */"VIDEO_ASPECT_RATIO", oldVideoAspectRatio, videoAspectRatio);
        }
    }

    /**
     * Returns preferred video quality.
     * @return {number}
     */
    public getVideoQuality(): number {
        return this.videoQuality;
    }

    /**
     * Sets the preferred video quality, and notifies
     * listeners of this change.
     * @param {number} videoQuality
     */
    public setVideoQuality(videoQuality: number) {
        if (this.videoQuality !== videoQuality){
            const oldVideoQuality: number = this.videoQuality;
            this.videoQuality = videoQuality;
            this.firePropertyChange(/* name */"VIDEO_QUALITY", oldVideoQuality, videoQuality);
        }
    }

    /**
     * Returns the preferred speed of movements in videos in m/s.
     * @return {number}
     */
    public getVideoSpeed(): number {
        return this.videoSpeed;
    }

    /**
     * Sets the preferred speed of movements in videos in m/s.
     * @param {number} videoSpeed
     */
    public setVideoSpeed(videoSpeed: number) {
        if (this.videoSpeed !== videoSpeed){
            const oldVideoSpeed: number = this.videoSpeed;
            this.videoSpeed = videoSpeed;
            this.firePropertyChange(/* name */"VIDEO_SPEED", oldVideoSpeed, videoSpeed);
        }
    }

    /**
     * Returns the preferred video frame rate.
     * @return {number}
     */
    public getVideoFrameRate(): number {
        return this.videoFrameRate;
    }

    /**
     * Sets the preferred video frame rate, and notifies
     * listeners of this change.
     * @param {number} videoFrameRate
     */
    public setVideoFrameRate(videoFrameRate: number) {
        if (this.videoFrameRate !== videoFrameRate){
            const oldVideoFrameRate: number = this.videoFrameRate;
            this.videoFrameRate = videoFrameRate;
            this.firePropertyChange(/* name */"VIDEO_FRAME_RATE", oldVideoFrameRate, videoFrameRate);
        }
    }

    /**
     * Returns the preferred video camera path.
     * @return {Camera[]}
     */
    public getVideoCameraPath(): Array<Camera> {
        return /* unmodifiableList */this.cameraPath.slice(0);
    }

    /**
     * Sets the preferred video camera path, and notifies
     * listeners of this change.
     * @param {Camera[]} cameraPath
     */
    public setVideoCameraPath(cameraPath: Array<Camera>) {
        if (this.cameraPath !== cameraPath){
            const oldCameraPath: Array<Camera> = this.cameraPath;
            if (cameraPath != null){
                this.cameraPath = <any>(cameraPath.slice(0));
            } else {
                this.cameraPath = /* emptyList */[];
            }
            // java.beans fires unless both lists are equal as java.util.List.equals says (defect 64)
            if (cameraPath == null || !HomeEnvironment.equalCameraPaths(oldCameraPath, cameraPath)) {
                this.firePropertyChange(/* name */"VIDEO_CAMERA_PATH", oldCameraPath, cameraPath);
            }
        }
    }

    /**
     * Returns <code>true</code> if <code>path1.equals(path2)</code> would in Java: <code>java.util.List.equals</code>, the same size and
     * the same camera at each index (<code>Camera</code> does not override <code>equals</code>).
     */
    private static equalCameraPaths(path1: Array<Camera>, path2: Array<Camera>): boolean {
        if (path1.length !== path2.length) {
            return false;
        }
        for (let i = 0; i < path1.length; i++) {
            if (path1[i] !== path2[i]) {
                return false;
            }
        }
        return true;
    }

    /**
     * Returns a clone of this environment.
     * @return {HomeEnvironment}
     */
    public clone(): HomeEnvironment {
        const clone = super.clone() as HomeEnvironment;
        clone.cameraPath = [];
        for (const camera of this.cameraPath) {
            clone.cameraPath.push(camera.clone());
        }
        return clone;
    }
}
HomeEnvironment["__class"] = "com.eteks.sweethome3d.model.HomeEnvironment";


namespace HomeEnvironment {

    /**
     * The various modes used to draw home in 3D.
     * @enum
     * @property {HomeEnvironment.DrawingMode} FILL
     * @property {HomeEnvironment.DrawingMode} OUTLINE
     * @property {HomeEnvironment.DrawingMode} FILL_AND_OUTLINE
     * @class
     */
    export enum DrawingMode {
        FILL, OUTLINE, FILL_AND_OUTLINE
    }
}
HomeEnvironment['__transients'] = ['photoAspectRatio', 'videoAspectRatio', 'propertyChangeSupport'];

