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
 * Creates the controller of 3D view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @class
 * @author Emmanuel Puybaret
 */
class ObserverCameraController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ observerCameraView: DialogView;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ elevation: number;

    /*private*/ minimumElevation: number;

    /*private*/ yawInDegrees: number;

    /*private*/ yaw: number;

    /*private*/ pitchInDegrees: number;

    /*private*/ pitch: number;

    /*private*/ fieldOfViewInDegrees: number;

    /*private*/ fieldOfView: number;

    /*private*/ elevationAdjusted: boolean;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.observerCameraView === undefined) { this.observerCameraView = null; }
        if (this.x === undefined) { this.x = 0; }
        if (this.y === undefined) { this.y = 0; }
        if (this.elevation === undefined) { this.elevation = 0; }
        if (this.minimumElevation === undefined) { this.minimumElevation = 0; }
        if (this.yawInDegrees === undefined) { this.yawInDegrees = 0; }
        if (this.yaw === undefined) { this.yaw = 0; }
        if (this.pitchInDegrees === undefined) { this.pitchInDegrees = 0; }
        if (this.pitch === undefined) { this.pitch = 0; }
        if (this.fieldOfViewInDegrees === undefined) { this.fieldOfViewInDegrees = 0; }
        if (this.fieldOfView === undefined) { this.fieldOfView = 0; }
        if (this.elevationAdjusted === undefined) { this.elevationAdjusted = false; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.observerCameraView == null){
            this.observerCameraView = this.viewFactory.createObserverCameraView(this.preferences, this);
        }
        return this.observerCameraView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ObserverCameraController$Property.name()" because "property" is null'); // defect 352
        }
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ObserverCameraController$Property.name()" because "property" is null'); // defect 352
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from the 3D attributes of the home edited by this controller.
     */
    updateProperties() {
        const observerCamera: ObserverCamera = this.home.getObserverCamera();
        this.setX(observerCamera.getX());
        this.setY(observerCamera.getY());
        const levels: Array<Level> = this.home.getLevels();
        this.setMinimumElevation(/* size */(<number>levels.length) === 0 ? 10 : 10 + /* get */levels[0].getElevation());
        this.setElevation(observerCamera.getZ());
        this.setYaw(observerCamera.getYaw());
        this.setPitch(observerCamera.getPitch());
        this.setFieldOfView(observerCamera.getFieldOfView());
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        this.setElevationAdjusted(homeEnvironment.isObserverCameraElevationAdjusted());
    }

    /**
     * Sets the edited abscissa.
     * @param {number} x
     */
    public setX(x: number) {
        x = Math.fround(x); // a Java float parameter (defect 349)
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the edited abscissa.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the edited ordinate.
     * @param {number} y
     */
    public setY(y: number) {
        y = Math.fround(y); // a Java float parameter (defect 349)
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the edited ordinate.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the edited camera elevation.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        elevation = Math.fround(elevation); // a Java float parameter (defect 349)
        if (elevation !== this.elevation){
            const oldObserverCameraElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldObserverCameraElevation, elevation);
        }
    }

    /**
     * Returns the edited camera elevation.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Sets the minimum elevation.
     * @param {number} minimumElevation
     * @private
     */
    setMinimumElevation(minimumElevation: number) {
        minimumElevation = Math.fround(minimumElevation); // a Java float parameter (defect 349)
        if (minimumElevation !== this.minimumElevation){
            const oldMinimumElevation: number = this.minimumElevation;
            this.minimumElevation = minimumElevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"MINIMUM_ELEVATION", oldMinimumElevation, minimumElevation);
        }
    }

    /**
     * Returns the minimum elevation.
     * @return {number}
     */
    public getMinimumElevation(): number {
        return this.minimumElevation;
    }

    /**
     * Returns <code>true</code> if the observer elevation should be adjusted according
     * to the elevation of the selected level.
     * @return {boolean}
     */
    public isElevationAdjusted(): boolean {
        return this.elevationAdjusted;
    }

    /**
     * Sets whether the observer elevation should be adjusted according
     * to the elevation of the selected level.
     * @param {boolean} observerCameraElevationAdjusted
     */
    public setElevationAdjusted(observerCameraElevationAdjusted: boolean) {
        if (this.elevationAdjusted !== observerCameraElevationAdjusted){
            this.elevationAdjusted = observerCameraElevationAdjusted;
            this.propertyChangeSupport.firePropertyChange(/* name */"OBSERVER_CAMERA_ELEVATION_ADJUSTED", !observerCameraElevationAdjusted, observerCameraElevationAdjusted);
            const selectedLevel: Level = this.home.getSelectedLevel();
            if (selectedLevel != null){
                if (observerCameraElevationAdjusted){
                    this.setElevation(this.getElevation() - selectedLevel.getElevation());
                } else {
                    this.setElevation(this.getElevation() + selectedLevel.getElevation());
                }
            }
        }
    }

    /**
     * Returns <code>true</code> if the adjustment of the observer camera according to the current level is modifiable.
     * @return {boolean}
     */
    public isObserverCameraElevationAdjustedEditable(): boolean {
        return /* size */(<number>this.home.getLevels().length) > 1;
    }

    public setYawInDegrees(yawInDegrees: number, updateYaw: boolean = true) {
        if (yawInDegrees !== this.yawInDegrees){
            const oldYawInDegrees: number = this.yawInDegrees;
            this.yawInDegrees = yawInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"YAW_IN_DEGREES", oldYawInDegrees, yawInDegrees);
            if (updateYaw){
                this.setYaw(Math.toRadians(yawInDegrees), false);
            }
        }
    }

    /**
     * Returns the edited yaw in degrees.
     * @return {number}
     */
    public getYawInDegrees(): number {
        return this.yawInDegrees;
    }

    public setYaw(yaw: number, updateYawInDegrees: boolean = true) {
        yaw = Math.fround(yaw); // a Java float parameter (defect 349)
        if (yaw !== this.yaw){
            const oldYaw: number = this.yaw;
            this.yaw = yaw;
            this.propertyChangeSupport.firePropertyChange(/* name */"YAW", oldYaw, yaw);
            if (updateYawInDegrees){
                this.setYawInDegrees(ObserverCameraController.degreesOfRadians(yaw), false);
            }
        }
    }

    /**
     * Returns the edited yaw in radians.
     * @return {number}
     */
    /**
     * Java's <code>(int)Math.round(Math.toDegrees(radians))</code>: <code>Math.round(double)</code> gives a long, saturated at
     * <code>Long.MAX_VALUE</code> and <code>Long.MIN_VALUE</code> (0 for NaN), and the cast keeps its low 32 bits (defect 351).
     */
    static degreesOfRadians(radians: number): number {
        const rounded = Math.round(Math.toDegrees(radians));
        if (rounded !== rounded) {
            return 0;
        }
        if (rounded >= 9223372036854775807) {
            return -1;
        }
        if (rounded <= -9223372036854775808) {
            return 0;
        }
        return rounded | 0;
    }

    public getYaw(): number {
        return this.yaw;
    }

    public setPitchInDegrees(pitchInDegrees: number, updatePitch: boolean = true) {
        if (pitchInDegrees !== this.pitchInDegrees){
            const oldPitchInDegrees: number = this.pitchInDegrees;
            this.pitchInDegrees = pitchInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"PITCH_IN_DEGREES", oldPitchInDegrees, pitchInDegrees);
            if (updatePitch){
                this.setPitch(Math.toRadians(pitchInDegrees), false);
            }
        }
    }

    /**
     * Returns the edited pitch in degrees.
     * @return {number}
     */
    public getPitchInDegrees(): number {
        return this.pitchInDegrees;
    }

    public setPitch(pitch: number, updatePitchInDegrees: boolean = true) {
        pitch = Math.fround(pitch); // a Java float parameter (defect 349)
        if (pitch !== this.pitch){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
            if (updatePitchInDegrees){
                this.setPitchInDegrees(ObserverCameraController.degreesOfRadians(pitch), false);
            }
        }
    }

    /**
     * Returns the edited pitch in radians.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    public setFieldOfViewInDegrees(fieldOfViewInDegrees: number, updateFieldOfView: boolean = true) {
        if (fieldOfViewInDegrees !== this.fieldOfViewInDegrees){
            const oldFieldOfViewInDegrees: number = this.fieldOfViewInDegrees;
            this.fieldOfViewInDegrees = fieldOfViewInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"FIELD_OF_VIEW_IN_DEGREES", oldFieldOfViewInDegrees, fieldOfViewInDegrees);
            if (updateFieldOfView){
                this.setFieldOfView(Math.toRadians(fieldOfViewInDegrees), false);
            }
        }
    }

    /**
     * Returns the edited observer field of view in degrees.
     * @return {number}
     */
    public getFieldOfViewInDegrees(): number {
        return this.fieldOfViewInDegrees;
    }

    public setFieldOfView(fieldOfView: number, updateFieldOfViewInDegrees: boolean = true) {
        fieldOfView = Math.fround(fieldOfView); // a Java float parameter (defect 349)
        if (fieldOfView !== this.fieldOfView){
            const oldFieldOfView: number = this.fieldOfView;
            this.fieldOfView = fieldOfView;
            this.propertyChangeSupport.firePropertyChange(/* name */"FIELD_OF_VIEW", oldFieldOfView, fieldOfView);
            if (updateFieldOfViewInDegrees){
                this.setFieldOfViewInDegrees(ObserverCameraController.degreesOfRadians(fieldOfView), false);
            }
        }
    }

    /**
     * Returns the edited observer field of view in radians.
     * @return {number}
     */
    public getFieldOfView(): number {
        return this.fieldOfView;
    }

    /**
     * Controls the modification of the observer camera of the edited home.
     */
    public modifyObserverCamera() {
        const x: number = this.getX();
        const y: number = this.getY();
        let z: number = this.getElevation();
        const observerCameraElevationAdjusted: boolean = this.isElevationAdjusted();
        const selectedLevel: Level = this.home.getSelectedLevel();
        if (observerCameraElevationAdjusted && selectedLevel != null){
            z += selectedLevel.getElevation();
            const levels: Array<Level> = this.home.getLevels();
            z = Math.max(z, /* size */(<number>levels.length) === 0 ? 10 : 10 + /* get */levels[0].getElevation());
        }
        const yaw: number = this.getYaw();
        const pitch: number = this.getPitch();
        const fieldOfView: number = this.getFieldOfView();
        const observerCamera: ObserverCamera = this.home.getObserverCamera();
        observerCamera.setX(x);
        observerCamera.setY(y);
        observerCamera.setZ(z);
        observerCamera.setYaw(yaw);
        observerCamera.setPitch(pitch);
        observerCamera.setFieldOfView(fieldOfView);
        const homeEnvironment: HomeEnvironment = this.home.getEnvironment();
        homeEnvironment.setObserverCameraElevationAdjusted(observerCameraElevationAdjusted);
    }
}
ObserverCameraController["__class"] = "com.eteks.sweethome3d.viewcontroller.ObserverCameraController";
ObserverCameraController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



