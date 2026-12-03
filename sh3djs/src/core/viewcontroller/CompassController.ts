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
 * A MVC controller for the compass view.
 * @author Emmanuel Puybaret
 */
class CompassController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.CompassController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private compassView: DialogView | null = null;

    private x: number = 0;

    private y: number = 0;

    private diameter: number = 0;

    private visible: boolean = false;

    private northDirectionInDegrees: number = 0;

    private latitudeInDegrees: number = 0;

    private longitudeInDegrees: number = 0;

    private timeZone: string | null = null;

    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.compassView == null) {
            this.compassView = this.viewFactory.createCompassView(this.preferences, this);
        }
        return this.compassView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: CompassController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.CompassController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: CompassController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.CompassController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates compass properties edited by this controller. */
    protected updateProperties(): void {
        const compass = this.home.getCompass();
        this.setX(compass.getX());
        this.setY(compass.getY());
        this.setDiameter(compass.getDiameter());
        this.setVisible(compass.isVisible());
        this.setNorthDirectionInDegrees(Math.toDegrees(compass.getNorthDirection()));
        this.setLatitudeInDegrees(Math.toDegrees(compass.getLatitude()));
        this.setLongitudeInDegrees(Math.toDegrees(compass.getLongitude()));
        this.setTimeZone(compass.getTimeZone());
    }

    /** Returns the edited abscissa of the center. */
    public getX(): number {
        return this.x;
    }

    /** Sets the edited abscissa of the center, a Java <code>float</code> parameter (defect 346). */
    public setX(x: number): void {
        x = Math.fround(x);
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the edited ordinate of the center. */
    public getY(): number {
        return this.y;
    }

    /** Sets the edited ordinate of the center, a Java <code>float</code> parameter (defect 346). */
    public setY(y: number): void {
        y = Math.fround(y);
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the edited diameter. */
    public getDiameter(): number {
        return this.diameter;
    }

    /** Sets the edited diameter, a Java <code>float</code> parameter (defect 346). */
    public setDiameter(diameter: number): void {
        diameter = Math.fround(diameter);
        if (diameter !== this.diameter) {
            const oldDiameter = this.diameter;
            this.diameter = diameter;
            this.propertyChangeSupport.firePropertyChange("DIAMETER", oldDiameter, diameter);
        }
    }

    /** Returns whether compass is visible or not. */
    public isVisible(): boolean {
        return this.visible;
    }

    /** Sets whether this compass is visible or not. */
    public setVisible(visible: boolean): void {
        if (visible !== this.visible) {
            this.visible = visible;
            this.propertyChangeSupport.firePropertyChange("VISIBLE", !visible, visible);
        }
    }

    /** Returns the edited North direction angle in degrees. */
    public getNorthDirectionInDegrees(): number {
        return this.northDirectionInDegrees;
    }

    /** Sets the edited North direction angle, a Java <code>float</code> parameter (defect 346). */
    public setNorthDirectionInDegrees(northDirectionInDegrees: number): void {
        northDirectionInDegrees = Math.fround(northDirectionInDegrees);
        if (northDirectionInDegrees !== this.northDirectionInDegrees) {
            const oldNorthDirectionInDegrees = this.northDirectionInDegrees;
            this.northDirectionInDegrees = northDirectionInDegrees;
            this.propertyChangeSupport.firePropertyChange("NORTH_DIRECTION_IN_DEGREES", oldNorthDirectionInDegrees, northDirectionInDegrees);
        }
    }

    /** Returns the edited latitude in degrees. */
    public getLatitudeInDegrees(): number {
        return this.latitudeInDegrees;
    }

    /** Sets the edited latitude in degrees, a Java <code>float</code> parameter (defect 346). */
    public setLatitudeInDegrees(latitudeInDegrees: number): void {
        latitudeInDegrees = Math.fround(latitudeInDegrees);
        if (latitudeInDegrees !== this.latitudeInDegrees) {
            const oldLatitudeInDegrees = this.latitudeInDegrees;
            this.latitudeInDegrees = latitudeInDegrees;
            this.propertyChangeSupport.firePropertyChange("LATITUDE_IN_DEGREES", oldLatitudeInDegrees, latitudeInDegrees);
        }
    }

    /** Returns the edited longitude in degrees. */
    public getLongitudeInDegrees(): number {
        return this.longitudeInDegrees;
    }

    /** Sets the edited longitude of the center, a Java <code>float</code> parameter (defect 346). */
    public setLongitudeInDegrees(longitudeInDegrees: number): void {
        longitudeInDegrees = Math.fround(longitudeInDegrees);
        if (longitudeInDegrees !== this.longitudeInDegrees) {
            const oldLongitudeInDegrees = this.longitudeInDegrees;
            this.longitudeInDegrees = longitudeInDegrees;
            this.propertyChangeSupport.firePropertyChange("LONGITUDE_IN_DEGREES", oldLongitudeInDegrees, longitudeInDegrees);
        }
    }

    /** Returns the edited time zone identifier. */
    public getTimeZone(): string | null {
        return this.timeZone;
    }

    /** Sets the edited time zone identifier. */
    public setTimeZone(timeZone: string): void {
        if (timeZone == null) {
            // Java's !timeZone.equals(this.timeZone) reads the null parameter (defect 347)
            throw new TypeError('Cannot invoke "String.equals(Object)" because "timeZone" is null');
        }
        if (timeZone !== this.timeZone) {
            const oldTimeZone = this.timeZone;
            this.timeZone = timeZone;
            this.propertyChangeSupport.firePropertyChange("TIME_ZONE", oldTimeZone, timeZone);
        }
    }

    /** Modifies home compass from the values stored in this controller. */
    public modifyCompass(): void {
        const x = this.getX();
        const y = this.getY();
        const diameter = this.getDiameter();
        const visible = this.isVisible();
        const northDirection = Math.fround(Math.toRadians(this.getNorthDirectionInDegrees()));
        const latitude = Math.fround(Math.toRadians(this.getLatitudeInDegrees()));
        const longitude = Math.fround(Math.toRadians(this.getLongitudeInDegrees()));
        const timeZone = this.getTimeZone();
        const undoableEdit = new CompassController.CompassUndoableEdit(this.home.getCompass(), this.preferences,
            x, y, diameter, visible, northDirection, latitude, longitude, timeZone);
        CompassController.doModifyCompass(this.home.getCompass(), x, y, diameter, visible, northDirection, latitude, longitude, timeZone);
        this.undoSupport.postEdit(undoableEdit);
    }

    /** Modifies <code>compass</code>; public (Java's private static) because the undoable edit calls it. */
    public static doModifyCompass(compass: Compass, x: number, y: number, diameter: number, visible: boolean,
                                  northDirection: number, latitude: number, longitude: number, timeZone: string | null): void {
        compass.setX(x);
        compass.setY(y);
        compass.setDiameter(diameter);
        compass.setVisible(visible);
        compass.setNorthDirection(northDirection);
        compass.setLatitude(latitude);
        compass.setLongitude(longitude);
        compass.setTimeZone(timeZone);
    }
}

namespace CompassController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "X" | "Y" | "DIAMETER" | "VISIBLE" | "NORTH_DIRECTION_IN_DEGREES" | "LATITUDE_IN_DEGREES" | "LONGITUDE_IN_DEGREES" | "TIME_ZONE";

    /**
     * Undoable edit for compass. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class CompassUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.CompassController.CompassUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly compass: Compass;

        private readonly oldX: number;

        private readonly oldY: number;

        private readonly oldDiameter: number;

        private readonly oldNorthDirection: number;

        private readonly oldLatitude: number;

        private readonly oldLongitude: number;

        private readonly oldTimeZone: string | null;

        private readonly oldVisible: boolean;

        public readonly newX: number;

        public readonly newY: number;

        public readonly newDiameter: number;

        /** The new North direction in radians, a float (read by the tests: the compass rounds what it is given again). */
        public readonly newNorthDirection: number;

        public readonly newLatitude: number;

        public readonly newLongitude: number;

        private readonly newTimeZone: string | null;

        private readonly newVisible: boolean;

        public constructor(compass: Compass, preferences: UserPreferences, newX: number, newY: number, newDiameter: number, newVisible: boolean,
                           newNorthDirection: number, newLatitude: number, newLongitude: number, newTimeZone: string | null) {
            super(preferences, CompassController, "undoModifyCompassName");
            this.compass = compass;
            this.oldX = compass.getX();
            this.oldY = compass.getY();
            this.oldDiameter = compass.getDiameter();
            this.oldVisible = compass.isVisible();
            this.oldNorthDirection = compass.getNorthDirection();
            this.oldLatitude = compass.getLatitude();
            this.oldLongitude = compass.getLongitude();
            this.oldTimeZone = compass.getTimeZone();
            this.newX = newX;
            this.newY = newY;
            this.newDiameter = newDiameter;
            this.newVisible = newVisible;
            this.newNorthDirection = newNorthDirection;
            this.newLatitude = newLatitude;
            this.newLongitude = newLongitude;
            this.newTimeZone = newTimeZone;
        }

        public undo(): void {
            super.undo();
            CompassController.doModifyCompass(this.compass, this.oldX, this.oldY, this.oldDiameter, this.oldVisible,
                this.oldNorthDirection, this.oldLatitude, this.oldLongitude, this.oldTimeZone);
        }

        public redo(): void {
            super.redo();
            CompassController.doModifyCompass(this.compass, this.newX, this.newY, this.newDiameter, this.newVisible,
                this.newNorthDirection, this.newLatitude, this.newLongitude, this.newTimeZone);
        }
    }
}
