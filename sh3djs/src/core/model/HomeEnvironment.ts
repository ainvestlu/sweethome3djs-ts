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
 * The environment attributes of a home.
 * @author Emmanuel Puybaret
 */
class HomeEnvironment extends HomeObject {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeEnvironment";

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>): the ratios are saved by their names. */
    public static readonly __transients: string[] = ['photoAspectRatio', 'videoAspectRatio', 'propertyChangeSupport'];

    /** The ground color of a default environment (<code>HomeEnvironment.java:95</code>). */
    private static readonly DEFAULT_GROUND_COLOR: number = 0xA8A8A8;

    /** The sky color of a default environment (<code>HomeEnvironment.java:97</code>). */
    private static readonly DEFAULT_SKY_COLOR: number = 0xCCE4FC;

    /**
     * The light color of a default environment, and the ceiling light color of every new one (<code>HomeEnvironment.java:99</code>,
     * <code>:139</code>).
     */
    private static readonly DEFAULT_LIGHT_COLOR: number = 0xD0D0D0;

    private observerCameraElevationAdjusted: boolean;

    private groundColor: number;

    private groundTexture: HomeTexture | null;

    private backgroundImageVisibleOnGround3D: boolean;

    private skyColor: number;

    private skyTexture: HomeTexture | null;

    private lightColor: number;

    private ceilingLightColor: number;

    private wallsAlpha: number;

    private drawingMode: HomeEnvironment.DrawingMode | null;

    private subpartSizeUnderLight: number;

    private allLevelsVisible: boolean;

    private photoWidth: number;

    private photoHeight: number;

    private photoAspectRatio: AspectRatio | null;

    /** The name of the photo aspect ratio, what a saved home keeps, so that a ratio added later reads back. */
    private photoAspectRatioName: string | null;

    private photoQuality: number;

    private videoWidth: number;

    /** The video aspect ratio, always one with a value (<code>setVideoAspectRatio</code> refuses the others). */
    private videoAspectRatio: AspectRatio;

    /** The name of the video aspect ratio, what a saved home keeps, so that a ratio added later reads back. */
    private videoAspectRatioName: string | null;

    private videoQuality: number;

    private videoSpeed: number;

    private videoFrameRate: number;

    private cameraPath: Camera[];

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
                       skyColorOrGroundTexture?: number | HomeTexture | null,
                       lightColorOrSkyTextureOrSkyColor?: number | HomeTexture | null,
                       wallsAlphaOrLightColorOrSkyTexture?: number | HomeTexture | null, wallsAlphaOrLightColor?: number,
                       wallsAlpha?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 0) {
            super(HomeObject.createId("environment"));
            this.groundColor = HomeEnvironment.DEFAULT_GROUND_COLOR;
            this.groundTexture = null;
            this.skyColor = HomeEnvironment.DEFAULT_SKY_COLOR;
            this.skyTexture = null;
            this.lightColor = HomeEnvironment.DEFAULT_LIGHT_COLOR;
            this.wallsAlpha = 0;
        } else if (arguments.length === 1) {
            super(idOrGroundColor as string | null);
            this.groundColor = HomeEnvironment.DEFAULT_GROUND_COLOR;
            this.groundTexture = null;
            this.skyColor = HomeEnvironment.DEFAULT_SKY_COLOR;
            this.skyTexture = null;
            this.lightColor = HomeEnvironment.DEFAULT_LIGHT_COLOR;
            this.wallsAlpha = 0;
        } else if (arguments.length === 5) {
            super(HomeObject.createId("environment"));
            this.groundColor = idOrGroundColor as number;
            this.groundTexture = groundTextureOrGroundColor as HomeTexture | null;
            this.skyColor = skyColorOrGroundTexture as number;
            this.skyTexture = null;
            this.lightColor = lightColorOrSkyTextureOrSkyColor as number;
            this.wallsAlpha = Math.fround(wallsAlphaOrLightColorOrSkyTexture as number);
        } else if (arguments.length === 6) {
            super(HomeObject.createId("environment"));
            this.groundColor = idOrGroundColor as number;
            this.groundTexture = groundTextureOrGroundColor as HomeTexture | null;
            this.skyColor = skyColorOrGroundTexture as number;
            this.skyTexture = lightColorOrSkyTextureOrSkyColor as HomeTexture | null;
            this.lightColor = wallsAlphaOrLightColorOrSkyTexture as number;
            this.wallsAlpha = Math.fround(wallsAlphaOrLightColor as number);
        } else {
            super(idOrGroundColor as string | null);
            this.groundColor = groundTextureOrGroundColor as number;
            this.groundTexture = skyColorOrGroundTexture as HomeTexture | null;
            this.skyColor = lightColorOrSkyTextureOrSkyColor as number;
            this.skyTexture = wallsAlphaOrLightColorOrSkyTexture as HomeTexture | null;
            this.lightColor = wallsAlphaOrLightColor as number;
            this.wallsAlpha = Math.fround(wallsAlpha as number);
        }
        this.observerCameraElevationAdjusted = true;
        this.backgroundImageVisibleOnGround3D = false;
        this.ceilingLightColor = HomeEnvironment.DEFAULT_LIGHT_COLOR;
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
        this.videoSpeed = Math.fround(2400 / 3600); // 2.4 km/h, in m/s: the float 2400f / 3600 (HomeEnvironment.java:147, defect 262)
        this.videoFrameRate = 25;
        this.cameraPath = [];
    }

    /** Returns <code>true</code> if the observer elevation should be adjusted according to the elevation of the selected level. */
    public isObserverCameraElevationAdjusted(): boolean {
        return this.observerCameraElevationAdjusted;
    }

    /**
     * Sets whether the observer elevation should be adjusted according to the elevation of the selected level and fires a
     * <code>PropertyChangeEvent</code>.
     */
    public setObserverCameraElevationAdjusted(observerCameraElevationAdjusted: boolean): void {
        if (observerCameraElevationAdjusted !== this.observerCameraElevationAdjusted) {
            this.observerCameraElevationAdjusted = observerCameraElevationAdjusted;
            this.firePropertyChange("OBSERVER_CAMERA_ELEVATION_ADJUSTED", !observerCameraElevationAdjusted,
                observerCameraElevationAdjusted);
        }
    }

    /** Returns the ground color of this environment. */
    public getGroundColor(): number {
        return this.groundColor;
    }

    /** Sets the ground color of this environment and fires a <code>PropertyChangeEvent</code>. */
    public setGroundColor(groundColor: number): void {
        if (groundColor !== this.groundColor) {
            const oldGroundColor = this.groundColor;
            this.groundColor = groundColor;
            this.firePropertyChange("GROUND_COLOR", oldGroundColor, groundColor);
        }
    }

    /** Returns the ground texture of this environment. */
    public getGroundTexture(): HomeTexture | null {
        return this.groundTexture;
    }

    /**
     * Sets the ground texture of this environment and fires a <code>PropertyChangeEvent</code>, unless the old texture equals the new
     * one (<code>java.beans</code>).
     */
    public setGroundTexture(groundTexture: HomeTexture | null): void {
        if (groundTexture !== this.groundTexture) {
            const oldGroundTexture = this.groundTexture;
            this.groundTexture = groundTexture;
            this.firePropertyChange("GROUND_TEXTURE", oldGroundTexture, groundTexture);
        }
    }

    /** Returns <code>true</code> if the background image should be displayed on the ground in 3D. */
    public isBackgroundImageVisibleOnGround3D(): boolean {
        return this.backgroundImageVisibleOnGround3D;
    }

    /** Sets whether the background image should be displayed on the ground in 3D and fires a <code>PropertyChangeEvent</code>. */
    public setBackgroundImageVisibleOnGround3D(backgroundImageVisibleOnGround3D: boolean): void {
        if (backgroundImageVisibleOnGround3D !== this.backgroundImageVisibleOnGround3D) {
            this.backgroundImageVisibleOnGround3D = backgroundImageVisibleOnGround3D;
            this.firePropertyChange("BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D", !backgroundImageVisibleOnGround3D,
                backgroundImageVisibleOnGround3D);
        }
    }

    /** Returns the sky color of this environment. */
    public getSkyColor(): number {
        return this.skyColor;
    }

    /** Sets the sky color of this environment and fires a <code>PropertyChangeEvent</code>. */
    public setSkyColor(skyColor: number): void {
        if (skyColor !== this.skyColor) {
            const oldSkyColor = this.skyColor;
            this.skyColor = skyColor;
            this.firePropertyChange("SKY_COLOR", oldSkyColor, skyColor);
        }
    }

    /** Returns the sky texture of this environment. */
    public getSkyTexture(): HomeTexture | null {
        return this.skyTexture;
    }

    /**
     * Sets the sky texture of this environment and fires a <code>PropertyChangeEvent</code>, unless the old texture equals the new one
     * (<code>java.beans</code>).
     */
    public setSkyTexture(skyTexture: HomeTexture | null): void {
        if (skyTexture !== this.skyTexture) {
            const oldSkyTexture = this.skyTexture;
            this.skyTexture = skyTexture;
            this.firePropertyChange("SKY_TEXTURE", oldSkyTexture, skyTexture);
        }
    }

    /** Returns the light color of this environment. */
    public getLightColor(): number {
        return this.lightColor;
    }

    /** Sets the color that lights this environment and fires a <code>PropertyChangeEvent</code>. */
    public setLightColor(lightColor: number): void {
        if (lightColor !== this.lightColor) {
            const oldLightColor = this.lightColor;
            this.lightColor = lightColor;
            this.firePropertyChange("LIGHT_COLOR", oldLightColor, lightColor);
        }
    }

    /** Returns the color of ceiling lights (Java's spelling, as the saved attribute <code>ceillingLightColor</code>). */
    public getCeillingLightColor(): number {
        return this.ceilingLightColor;
    }

    /** Sets the color of ceiling lights and fires a <code>PropertyChangeEvent</code>. */
    public setCeillingLightColor(ceilingLightColor: number): void {
        if (ceilingLightColor !== this.ceilingLightColor) {
            const oldCeilingLightColor = this.ceilingLightColor;
            this.ceilingLightColor = ceilingLightColor;
            this.firePropertyChange("CEILING_LIGHT_COLOR", oldCeilingLightColor, ceilingLightColor);
        }
    }

    /** Returns the walls transparency alpha factor of this environment. */
    public getWallsAlpha(): number {
        return this.wallsAlpha;
    }

    /**
     * Sets the walls transparency alpha of this environment and fires a <code>PropertyChangeEvent</code>.
     * @param wallsAlpha a value between 0 and 1, 0 meaning opaque and 1 invisible.
     */
    public setWallsAlpha(wallsAlpha: number): void {
        wallsAlpha = Math.fround(wallsAlpha);
        if (wallsAlpha !== this.wallsAlpha) {
            const oldWallsAlpha = this.wallsAlpha;
            this.wallsAlpha = wallsAlpha;
            this.firePropertyChange("WALLS_ALPHA", oldWallsAlpha, wallsAlpha);
        }
    }

    /** Returns the drawing mode of this environment. */
    public getDrawingMode(): HomeEnvironment.DrawingMode | null {
        return this.drawingMode;
    }

    /** Sets the drawing mode of this environment and fires a <code>PropertyChangeEvent</code>. */
    public setDrawingMode(drawingMode: HomeEnvironment.DrawingMode | null): void {
        if (drawingMode !== this.drawingMode) {
            const oldDrawingMode = this.drawingMode;
            this.drawingMode = drawingMode;
            this.firePropertyChange("DRAWING_MODE", oldDrawingMode, drawingMode);
        }
    }

    /**
     * Returns the size of subparts under home lights in this environment.
     * @return a size in centimeters or 0 if home lights don't illuminate home.
     */
    public getSubpartSizeUnderLight(): number {
        return this.subpartSizeUnderLight;
    }

    /** Sets the size of subparts under home lights of this environment and fires a <code>PropertyChangeEvent</code>. */
    public setSubpartSizeUnderLight(subpartSizeUnderLight: number): void {
        subpartSizeUnderLight = Math.fround(subpartSizeUnderLight);
        if (subpartSizeUnderLight !== this.subpartSizeUnderLight) {
            const oldSubpartSizeUnderLight = this.subpartSizeUnderLight;
            this.subpartSizeUnderLight = subpartSizeUnderLight;
            this.firePropertyChange("SUBPART_SIZE_UNDER_LIGHT", oldSubpartSizeUnderLight, subpartSizeUnderLight);
        }
    }

    /** Returns whether all levels should be visible or not. */
    public isAllLevelsVisible(): boolean {
        return this.allLevelsVisible;
    }

    /** Sets whether all levels should be visible or not and fires a <code>PropertyChangeEvent</code>. */
    public setAllLevelsVisible(allLevelsVisible: boolean): void {
        if (allLevelsVisible !== this.allLevelsVisible) {
            this.allLevelsVisible = allLevelsVisible;
            this.firePropertyChange("ALL_LEVELS_VISIBLE", !allLevelsVisible, allLevelsVisible);
        }
    }

    /** Returns the preferred photo width. */
    public getPhotoWidth(): number {
        return this.photoWidth;
    }

    /** Sets the preferred photo width, and notifies listeners of this change. */
    public setPhotoWidth(photoWidth: number): void {
        if (photoWidth !== this.photoWidth) {
            const oldPhotoWidth = this.photoWidth;
            this.photoWidth = photoWidth;
            this.firePropertyChange("PHOTO_WIDTH", oldPhotoWidth, photoWidth);
        }
    }

    /** Returns the preferred photo height. */
    public getPhotoHeight(): number {
        return this.photoHeight;
    }

    /** Sets the preferred photo height, and notifies listeners of this change. */
    public setPhotoHeight(photoHeight: number): void {
        if (photoHeight !== this.photoHeight) {
            const oldPhotoHeight = this.photoHeight;
            this.photoHeight = photoHeight;
            this.firePropertyChange("PHOTO_HEIGHT", oldPhotoHeight, photoHeight);
        }
    }

    /** Returns the preferred photo aspect ratio. */
    public getPhotoAspectRatio(): AspectRatio | null {
        return this.photoAspectRatio;
    }

    /**
     * Sets the preferred photo aspect ratio, and notifies listeners of this change.
     * @throws TypeError (Java's NullPointerException) if <code>photoAspectRatio</code> is null and the ratio is not, after storing it
     */
    public setPhotoAspectRatio(photoAspectRatio: AspectRatio | null): void {
        if (photoAspectRatio !== this.photoAspectRatio) {
            const oldPhotoAspectRatio = this.photoAspectRatio;
            this.photoAspectRatio = photoAspectRatio;
            if (photoAspectRatio == null) {
                // Java's this.photoAspectRatio.name() (defect 61)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.name()" because "this.photoAspectRatio" is null');
            }
            this.photoAspectRatioName = AspectRatio[photoAspectRatio];
            this.firePropertyChange("PHOTO_ASPECT_RATIO", oldPhotoAspectRatio, photoAspectRatio);
        }
    }

    /** Returns the preferred photo quality. */
    public getPhotoQuality(): number {
        return this.photoQuality;
    }

    /** Sets preferred photo quality, and notifies listeners of this change. */
    public setPhotoQuality(photoQuality: number): void {
        if (photoQuality !== this.photoQuality) {
            const oldPhotoQuality = this.photoQuality;
            this.photoQuality = photoQuality;
            this.firePropertyChange("PHOTO_QUALITY", oldPhotoQuality, photoQuality);
        }
    }

    /** Returns the preferred video width. */
    public getVideoWidth(): number {
        return this.videoWidth;
    }

    /** Sets the preferred video width, and notifies listeners of this change. */
    public setVideoWidth(videoWidth: number): void {
        if (videoWidth !== this.videoWidth) {
            const oldVideoWidth = this.videoWidth;
            this.videoWidth = videoWidth;
            this.firePropertyChange("VIDEO_WIDTH", oldVideoWidth, videoWidth);
        }
    }

    /**
     * Returns the preferred video height: the width divided by the value of the video aspect ratio, in floats as Java divides an
     * <code>int</code> by a <code>Float</code>, rounded (defect 63).
     */
    public getVideoHeight(): number {
        // The video aspect ratio always has a value: setVideoAspectRatio refuses the others
        const ratio = AspectRatio._$wrappers[this.getVideoAspectRatio()].getValue();
        if (ratio == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of '
                + '"com.eteks.sweethome3d.model.AspectRatio.getValue()" is null');
        }
        return Math.roundToInt(Math.fround(Math.fround(this.getVideoWidth()) / Math.fround(ratio)));
    }

    /** Returns the preferred video aspect ratio. */
    public getVideoAspectRatio(): AspectRatio {
        return this.videoAspectRatio;
    }

    /**
     * Sets the preferred video aspect ratio, and notifies listeners of this change.
     * @throws IllegalArgumentException if <code>videoAspectRatio</code> has no value (<code>FREE_RATIO</code>,
     *         <code>VIEW_3D_RATIO</code>)
     */
    public setVideoAspectRatio(videoAspectRatio: AspectRatio): void {
        if (videoAspectRatio !== this.videoAspectRatio) {
            if (videoAspectRatio == null) {
                // Java's videoAspectRatio.getValue() (defect 345)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.AspectRatio.getValue()" because "videoAspectRatio" is null');
            }
            if (AspectRatio._$wrappers[videoAspectRatio].getValue() == null) {
                // Java's message names the constant (defect 62)
                throw new IllegalArgumentException("Unsupported aspect ratio " + AspectRatio[videoAspectRatio]);
            }
            const oldVideoAspectRatio = this.videoAspectRatio;
            this.videoAspectRatio = videoAspectRatio;
            this.videoAspectRatioName = AspectRatio[videoAspectRatio];
            this.firePropertyChange("VIDEO_ASPECT_RATIO", oldVideoAspectRatio, videoAspectRatio);
        }
    }

    /** Returns preferred video quality. */
    public getVideoQuality(): number {
        return this.videoQuality;
    }

    /** Sets the preferred video quality, and notifies listeners of this change. */
    public setVideoQuality(videoQuality: number): void {
        if (videoQuality !== this.videoQuality) {
            const oldVideoQuality = this.videoQuality;
            this.videoQuality = videoQuality;
            this.firePropertyChange("VIDEO_QUALITY", oldVideoQuality, videoQuality);
        }
    }

    /** Returns the preferred speed of movements in videos in m/s. */
    public getVideoSpeed(): number {
        return this.videoSpeed;
    }

    /** Sets the preferred speed of movements in videos in m/s. */
    public setVideoSpeed(videoSpeed: number): void {
        videoSpeed = Math.fround(videoSpeed);
        if (videoSpeed !== this.videoSpeed) {
            const oldVideoSpeed = this.videoSpeed;
            this.videoSpeed = videoSpeed;
            this.firePropertyChange("VIDEO_SPEED", oldVideoSpeed, videoSpeed);
        }
    }

    /** Returns the preferred video frame rate. */
    public getVideoFrameRate(): number {
        return this.videoFrameRate;
    }

    /** Sets the preferred video frame rate, and notifies listeners of this change. */
    public setVideoFrameRate(videoFrameRate: number): void {
        if (videoFrameRate !== this.videoFrameRate) {
            const oldVideoFrameRate = this.videoFrameRate;
            this.videoFrameRate = videoFrameRate;
            this.firePropertyChange("VIDEO_FRAME_RATE", oldVideoFrameRate, videoFrameRate);
        }
    }

    /**
     * Returns the preferred video camera path: a copy, where Java returns a read-only view of the path (the path held is replaced,
     * never changed, so the two read the same).
     */
    public getVideoCameraPath(): Camera[] {
        return this.cameraPath.slice(0);
    }

    /**
     * Sets the preferred video camera path (a copy of <code>cameraPath</code>, empty for null), and notifies listeners of this change,
     * unless the new path equals the old one (<code>java.beans</code> and <code>java.util.List.equals</code>, defect 64).
     */
    public setVideoCameraPath(cameraPath: Camera[] | null): void {
        if (cameraPath !== this.cameraPath) {
            const oldCameraPath = this.cameraPath;
            this.cameraPath = cameraPath != null ? cameraPath.slice(0) : [];
            if (cameraPath == null || !Arrays.equals(oldCameraPath, cameraPath)) {
                this.firePropertyChange("VIDEO_CAMERA_PATH", oldCameraPath, cameraPath);
            }
        }
    }

    /** Returns a clone of this environment: the same textures, a clone of each camera of the path. */
    public clone(): HomeEnvironment {
        const clone = super.clone() as HomeEnvironment;
        clone.cameraPath = this.cameraPath.map((camera) => camera.clone());
        return clone;
    }
}

namespace HomeEnvironment {
    /** The various modes used to draw home in 3D. */
    export enum DrawingMode {
        FILL, OUTLINE, FILL_AND_OUTLINE
    }
}
