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
 * A MVC controller for observer camera attributes view.
 * @author Emmanuel Puybaret
 */
class ObserverCameraController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.ObserverCameraController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private observerCameraView: DialogView | null = null;

    private x: number = 0;

    private y: number = 0;

    private elevation: number = 0;

    private minimumElevation: number = 0;

    private yawInDegrees: number = 0;

    private yaw: number = 0;

    private pitchInDegrees: number = 0;

    private pitch: number = 0;

    private fieldOfViewInDegrees: number = 0;

    private fieldOfView: number = 0;

    private elevationAdjusted: boolean = false;

    /** Creates the controller of 3D view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.observerCameraView == null) {
            this.observerCameraView = this.viewFactory.createObserverCameraView(this.preferences, this);
        }
        return this.observerCameraView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: ObserverCameraController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ObserverCameraController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: ObserverCameraController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.ObserverCameraController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates edited properties from the 3D attributes of the home edited by this controller. */
    protected updateProperties(): void {
        const observerCamera = this.home.getObserverCamera();
        this.setX(observerCamera.getX());
        this.setY(observerCamera.getY());
        const levels = this.home.getLevels();
        this.setMinimumElevation(levels.length === 0 ? 10 : 10 + levels[0].getElevation());
        this.setElevation(observerCamera.getZ());
        this.setYaw(observerCamera.getYaw());
        this.setPitch(observerCamera.getPitch());
        this.setFieldOfView(observerCamera.getFieldOfView());
        const homeEnvironment = this.home.getEnvironment();
        this.setElevationAdjusted(homeEnvironment.isObserverCameraElevationAdjusted());
    }

    /** Sets the edited abscissa, a Java <code>float</code> parameter (defect 349). */
    public setX(x: number): void {
        x = Math.fround(x);
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the edited abscissa. */
    public getX(): number {
        return this.x;
    }

    /** Sets the edited ordinate, a Java <code>float</code> parameter (defect 349). */
    public setY(y: number): void {
        y = Math.fround(y);
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the edited ordinate. */
    public getY(): number {
        return this.y;
    }

    /** Sets the edited camera elevation, a Java <code>float</code> parameter (defect 349). */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation);
        if (elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns the edited camera elevation. */
    public getElevation(): number {
        return this.elevation;
    }

    /** Sets the minimum elevation (private, as in Java: ObserverCameraController.java:184), a Java <code>float</code> parameter (defect 349). */
    private setMinimumElevation(minimumElevation: number): void {
        minimumElevation = Math.fround(minimumElevation);
        if (minimumElevation !== this.minimumElevation) {
            const oldMinimumElevation = this.minimumElevation;
            this.minimumElevation = minimumElevation;
            this.propertyChangeSupport.firePropertyChange("MINIMUM_ELEVATION", oldMinimumElevation, minimumElevation);
        }
    }

    /** Returns the minimum elevation. */
    public getMinimumElevation(): number {
        return this.minimumElevation;
    }

    /** Returns <code>true</code> if the observer elevation should be adjusted according to the elevation of the selected level. */
    public isElevationAdjusted(): boolean {
        return this.elevationAdjusted;
    }

    /** Sets whether the observer elevation should be adjusted according to the elevation of the selected level. */
    public setElevationAdjusted(observerCameraElevationAdjusted: boolean): void {
        if (this.elevationAdjusted !== observerCameraElevationAdjusted) {
            this.elevationAdjusted = observerCameraElevationAdjusted;
            this.propertyChangeSupport.firePropertyChange("OBSERVER_CAMERA_ELEVATION_ADJUSTED", !observerCameraElevationAdjusted, observerCameraElevationAdjusted);
            const selectedLevel = this.home.getSelectedLevel();
            if (selectedLevel != null) {
                if (observerCameraElevationAdjusted) {
                    this.setElevation(this.getElevation() - selectedLevel.getElevation());
                } else {
                    this.setElevation(this.getElevation() + selectedLevel.getElevation());
                }
            }
        }
    }

    /** Returns <code>true</code> if the adjustment of the observer camera according to the current level is modifiable. */
    public isObserverCameraElevationAdjustedEditable(): boolean {
        return this.home.getLevels().length > 1;
    }

    /** Sets the edited yaw in degrees; <code>updateYaw</code> (a private two-argument setter in Java, true from the public one) sets the radians too. */
    public setYawInDegrees(yawInDegrees: number, updateYaw: boolean = true): void {
        if (yawInDegrees !== this.yawInDegrees) {
            const oldYawInDegrees = this.yawInDegrees;
            this.yawInDegrees = yawInDegrees;
            this.propertyChangeSupport.firePropertyChange("YAW_IN_DEGREES", oldYawInDegrees, yawInDegrees);
            if (updateYaw) {
                this.setYaw(Math.toRadians(yawInDegrees), false);
            }
        }
    }

    /** Returns the edited yaw in degrees. */
    public getYawInDegrees(): number {
        return this.yawInDegrees;
    }

    /** Sets the edited yaw in radians, a Java <code>float</code> parameter (defect 349); <code>updateYawInDegrees</code> sets the degrees too. */
    public setYaw(yaw: number, updateYawInDegrees: boolean = true): void {
        yaw = Math.fround(yaw);
        if (yaw !== this.yaw) {
            const oldYaw = this.yaw;
            this.yaw = yaw;
            this.propertyChangeSupport.firePropertyChange("YAW", oldYaw, yaw);
            if (updateYawInDegrees) {
                this.setYawInDegrees(ObserverCameraController.degreesOfRadians(yaw), false);
            }
        }
    }

    /** Returns the edited yaw in radians. */
    public getYaw(): number {
        return this.yaw;
    }

    /** Sets the edited pitch in degrees; <code>updatePitch</code> (a private two-argument setter in Java, true from the public one) sets the radians too. */
    public setPitchInDegrees(pitchInDegrees: number, updatePitch: boolean = true): void {
        if (pitchInDegrees !== this.pitchInDegrees) {
            const oldPitchInDegrees = this.pitchInDegrees;
            this.pitchInDegrees = pitchInDegrees;
            this.propertyChangeSupport.firePropertyChange("PITCH_IN_DEGREES", oldPitchInDegrees, pitchInDegrees);
            if (updatePitch) {
                this.setPitch(Math.toRadians(pitchInDegrees), false);
            }
        }
    }

    /** Returns the edited pitch in degrees. */
    public getPitchInDegrees(): number {
        return this.pitchInDegrees;
    }

    /** Sets the edited pitch in radians, a Java <code>float</code> parameter (defect 349); <code>updatePitchInDegrees</code> sets the degrees too. */
    public setPitch(pitch: number, updatePitchInDegrees: boolean = true): void {
        pitch = Math.fround(pitch);
        if (pitch !== this.pitch) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange("PITCH", oldPitch, pitch);
            if (updatePitchInDegrees) {
                this.setPitchInDegrees(ObserverCameraController.degreesOfRadians(pitch), false);
            }
        }
    }

    /** Returns the edited pitch in radians. */
    public getPitch(): number {
        return this.pitch;
    }

    /** Sets the edited observer field of view in degrees; <code>updateFieldOfView</code> (a private two-argument setter in Java, true from the public one) sets the radians too. */
    public setFieldOfViewInDegrees(fieldOfViewInDegrees: number, updateFieldOfView: boolean = true): void {
        if (fieldOfViewInDegrees !== this.fieldOfViewInDegrees) {
            const oldFieldOfViewInDegrees = this.fieldOfViewInDegrees;
            this.fieldOfViewInDegrees = fieldOfViewInDegrees;
            this.propertyChangeSupport.firePropertyChange("FIELD_OF_VIEW_IN_DEGREES", oldFieldOfViewInDegrees, fieldOfViewInDegrees);
            if (updateFieldOfView) {
                this.setFieldOfView(Math.toRadians(fieldOfViewInDegrees), false);
            }
        }
    }

    /** Returns the edited observer field of view in degrees. */
    public getFieldOfViewInDegrees(): number {
        return this.fieldOfViewInDegrees;
    }

    /** Sets the edited observer field of view in radians, a Java <code>float</code> parameter (defect 349); <code>updateFieldOfViewInDegrees</code> sets the degrees too. */
    public setFieldOfView(fieldOfView: number, updateFieldOfViewInDegrees: boolean = true): void {
        fieldOfView = Math.fround(fieldOfView);
        if (fieldOfView !== this.fieldOfView) {
            const oldFieldOfView = this.fieldOfView;
            this.fieldOfView = fieldOfView;
            this.propertyChangeSupport.firePropertyChange("FIELD_OF_VIEW", oldFieldOfView, fieldOfView);
            if (updateFieldOfViewInDegrees) {
                this.setFieldOfViewInDegrees(ObserverCameraController.degreesOfRadians(fieldOfView), false);
            }
        }
    }

    /** Returns the edited observer field of view in radians. */
    public getFieldOfView(): number {
        return this.fieldOfView;
    }

    /**
     * Java's <code>(int)Math.round(Math.toDegrees(radians))</code>: <code>Math.round(double)</code> gives a long, saturated at
     * <code>Long.MAX_VALUE</code> and <code>Long.MIN_VALUE</code> (0 for NaN), and the cast keeps its low 32 bits (defect 351).
     */
    private static degreesOfRadians(radians: number): number {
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

    /** Controls the modification of the observer camera of the edited home. */
    public modifyObserverCamera(): void {
        const x = this.getX();
        const y = this.getY();
        let z = this.getElevation();
        const observerCameraElevationAdjusted = this.isElevationAdjusted();
        const selectedLevel = this.home.getSelectedLevel();
        if (observerCameraElevationAdjusted && selectedLevel != null) {
            z += selectedLevel.getElevation();
            const levels = this.home.getLevels();
            z = Math.max(z, levels.length === 0 ? 10 : 10 + levels[0].getElevation());
        }
        const yaw = this.getYaw();
        const pitch = this.getPitch();
        const fieldOfView = this.getFieldOfView();

        // Apply modification with no undo
        const observerCamera = this.home.getObserverCamera();
        observerCamera.setX(x);
        observerCamera.setY(y);
        observerCamera.setZ(z);
        observerCamera.setYaw(yaw);
        observerCamera.setPitch(pitch);
        observerCamera.setFieldOfView(fieldOfView);
        const homeEnvironment = this.home.getEnvironment();
        homeEnvironment.setObserverCameraElevationAdjusted(observerCameraElevationAdjusted);
    }
}

namespace ObserverCameraController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "X" | "Y" | "ELEVATION" | "MINIMUM_ELEVATION" | "YAW_IN_DEGREES" | "YAW" | "PITCH_IN_DEGREES" | "PITCH"
        | "FIELD_OF_VIEW_IN_DEGREES" | "FIELD_OF_VIEW" | "OBSERVER_CAMERA_ELEVATION_ADJUSTED";
}
