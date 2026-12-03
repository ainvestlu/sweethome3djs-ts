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
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 */
class CompassController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ compassView: DialogView;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ diameter: number;

    /*private*/ visible: boolean;

    /*private*/ northDirectionInDegrees: number;

    /*private*/ latitudeInDegrees: number;

    /*private*/ longitudeInDegrees: number;

    /*private*/ timeZone: string;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.compassView === undefined) { this.compassView = null; }
        if (this.x === undefined) { this.x = 0; }
        if (this.y === undefined) { this.y = 0; }
        if (this.diameter === undefined) { this.diameter = 0; }
        if (this.visible === undefined) { this.visible = false; }
        if (this.northDirectionInDegrees === undefined) { this.northDirectionInDegrees = 0; }
        if (this.latitudeInDegrees === undefined) { this.latitudeInDegrees = 0; }
        if (this.longitudeInDegrees === undefined) { this.longitudeInDegrees = 0; }
        if (this.timeZone === undefined) { this.timeZone = null; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.compassView == null){
            this.compassView = this.viewFactory.createCompassView(this.preferences, this);
        }
        return this.compassView;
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.CompassController$Property.name()" because "property" is null'); // defect 348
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.CompassController$Property.name()" because "property" is null'); // defect 348
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates compass properties edited by this controller.
     */
    updateProperties() {
        const compass: Compass = this.home.getCompass();
        this.setX(compass.getX());
        this.setY(compass.getY());
        this.setDiameter(compass.getDiameter());
        this.setVisible(compass.isVisible());
        this.setNorthDirectionInDegrees(<number>/* toDegrees */(x => x * 180 / Math.PI)(compass.getNorthDirection()));
        this.setLatitudeInDegrees(<number>/* toDegrees */(x => x * 180 / Math.PI)(compass.getLatitude()));
        this.setLongitudeInDegrees(<number>/* toDegrees */(x => x * 180 / Math.PI)(compass.getLongitude()));
        this.setTimeZone(compass.getTimeZone());
    }

    /**
     * Returns the edited abscissa of the center.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the edited abscissa of the center.
     * @param {number} x
     */
    public setX(x: number) {
        x = Math.fround(x); // a Java float parameter (defect 346)
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.propertyChangeSupport.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the edited ordinate of the center.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the edited ordinate of the center.
     * @param {number} y
     */
    public setY(y: number) {
        y = Math.fround(y); // a Java float parameter (defect 346)
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the edited diameter.
     * @return {number}
     */
    public getDiameter(): number {
        return this.diameter;
    }

    /**
     * Sets the edited diameter.
     * @param {number} diameter
     */
    public setDiameter(diameter: number) {
        diameter = Math.fround(diameter); // a Java float parameter (defect 346)
        if (diameter !== this.diameter){
            const oldDiameter: number = this.diameter;
            this.diameter = diameter;
            this.propertyChangeSupport.firePropertyChange(/* name */"DIAMETER", oldDiameter, diameter);
        }
    }

    /**
     * Returns whether compass is visible or not.
     * @return {boolean}
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this compass is visible or not.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        if (visible !== this.visible){
            this.visible = visible;
            this.propertyChangeSupport.firePropertyChange(/* name */"VISIBLE", !visible, visible);
        }
    }

    /**
     * Returns the edited North direction angle in degrees.
     * @return {number}
     */
    public getNorthDirectionInDegrees(): number {
        return this.northDirectionInDegrees;
    }

    /**
     * Sets the edited North direction angle.
     * @param {number} northDirectionInDegrees
     */
    public setNorthDirectionInDegrees(northDirectionInDegrees: number) {
        northDirectionInDegrees = Math.fround(northDirectionInDegrees); // a Java float parameter (defect 346)
        if (northDirectionInDegrees !== this.northDirectionInDegrees){
            const oldNorthDirectionInDegrees: number = this.northDirectionInDegrees;
            this.northDirectionInDegrees = northDirectionInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"NORTH_DIRECTION_IN_DEGREES", oldNorthDirectionInDegrees, northDirectionInDegrees);
        }
    }

    /**
     * Returns the edited latitude in degrees.
     * @return {number}
     */
    public getLatitudeInDegrees(): number {
        return this.latitudeInDegrees;
    }

    /**
     * Sets the edited latitude in degrees.
     * @param {number} latitudeInDegrees
     */
    public setLatitudeInDegrees(latitudeInDegrees: number) {
        latitudeInDegrees = Math.fround(latitudeInDegrees); // a Java float parameter (defect 346)
        if (latitudeInDegrees !== this.latitudeInDegrees){
            const oldLatitudeInDegrees: number = this.latitudeInDegrees;
            this.latitudeInDegrees = latitudeInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"LATITUDE_IN_DEGREES", oldLatitudeInDegrees, latitudeInDegrees);
        }
    }

    /**
     * Returns the edited longitude in degrees.
     * @return {number}
     */
    public getLongitudeInDegrees(): number {
        return this.longitudeInDegrees;
    }

    /**
     * Sets the edited longitude of the center.
     * @param {number} longitudeInDegrees
     */
    public setLongitudeInDegrees(longitudeInDegrees: number) {
        longitudeInDegrees = Math.fround(longitudeInDegrees); // a Java float parameter (defect 346)
        if (longitudeInDegrees !== this.longitudeInDegrees){
            const oldLongitudeInDegrees: number = this.longitudeInDegrees;
            this.longitudeInDegrees = longitudeInDegrees;
            this.propertyChangeSupport.firePropertyChange(/* name */"LONGITUDE_IN_DEGREES", oldLongitudeInDegrees, longitudeInDegrees);
        }
    }

    /**
     * Returns the edited time zone identifier.
     * @return {string}
     */
    public getTimeZone(): string {
        return this.timeZone;
    }

    /**
     * Sets the edited time zone identifier.
     * @param {string} timeZone
     */
    public setTimeZone(timeZone: string) {
        if (timeZone == null) {
            // Java's !timeZone.equals(this.timeZone) reads the null parameter (defect 347)
            throw new TypeError('Cannot invoke "String.equals(Object)" because "timeZone" is null');
        }
        if (!(timeZone === this.timeZone)){
            const oldTimeZone: string = this.timeZone;
            this.timeZone = timeZone;
            this.propertyChangeSupport.firePropertyChange(/* name */"TIME_ZONE", oldTimeZone, timeZone);
        }
    }

    /**
     * Modifies home compass from the values stored in this controller.
     */
    public modifyCompass() {
        const x: number = this.getX();
        const y: number = this.getY();
        const diameter: number = this.getDiameter();
        const visible: boolean = this.isVisible();
        const northDirection: number = Math.fround(<number>/* toRadians */(x => x * Math.PI / 180)(this.getNorthDirectionInDegrees())); // (float) cast of Java (defect 346)
        const latitude: number = Math.fround(<number>/* toRadians */(x => x * Math.PI / 180)(this.getLatitudeInDegrees())); // (float) cast of Java (defect 346)
        const longitude: number = Math.fround(<number>/* toRadians */(x => x * Math.PI / 180)(this.getLongitudeInDegrees())); // (float) cast of Java (defect 346)
        const timeZone: string = this.getTimeZone();
        const undoableEdit: javax.swing.undo.UndoableEdit = new CompassController.CompassUndoableEdit(this.home.getCompass(), this.preferences, x, y, diameter, visible, northDirection, latitude, longitude, timeZone);
        CompassController.doModifyCompass(this.home.getCompass(), x, y, diameter, visible, northDirection, latitude, longitude, timeZone);
        this.undoSupport.postEdit(undoableEdit);
    }

    static doModifyCompass(compass: Compass, x: number, y: number, diameter: number, visible: boolean, northDirection: number, latitude: number, longitude: number, timeZone: string) {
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
CompassController["__class"] = "com.eteks.sweethome3d.viewcontroller.CompassController";
CompassController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace CompassController {

    /**
     * Undoable edit for compass. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @param {Compass} compass
     * @param {UserPreferences} preferences
     * @param {number} newX
     * @param {number} newY
     * @param {number} newDiameter
     * @param {boolean} newVisible
     * @param {number} newNorthDirection
     * @param {number} newLatitude
     * @param {number} newLongitude
     * @param {string} newTimeZone
     * @class
     * @extends LocalizedUndoableEdit
     */
    export class CompassUndoableEdit extends LocalizedUndoableEdit {
        compass: Compass;

        oldX: number;

        oldY: number;

        oldDiameter: number;

        oldNorthDirection: number;

        oldLatitude: number;

        oldLongitude: number;

        oldTimeZone: string;

        oldVisible: boolean;

        newX: number;

        newY: number;

        newDiameter: number;

        newNorthDirection: number;

        newLatitude: number;

        newLongitude: number;

        newTimeZone: string;

        newVisible: boolean;

        public constructor(compass: Compass, preferences: any, newX: number, newY: number, newDiameter: number, newVisible: boolean, newNorthDirection: number, newLatitude: number, newLongitude: number, newTimeZone: string) {
            super(preferences, CompassController, "undoModifyCompassName");
            if (this.compass === undefined) { this.compass = null; }
            if (this.oldX === undefined) { this.oldX = 0; }
            if (this.oldY === undefined) { this.oldY = 0; }
            if (this.oldDiameter === undefined) { this.oldDiameter = 0; }
            if (this.oldNorthDirection === undefined) { this.oldNorthDirection = 0; }
            if (this.oldLatitude === undefined) { this.oldLatitude = 0; }
            if (this.oldLongitude === undefined) { this.oldLongitude = 0; }
            if (this.oldTimeZone === undefined) { this.oldTimeZone = null; }
            if (this.oldVisible === undefined) { this.oldVisible = false; }
            if (this.newX === undefined) { this.newX = 0; }
            if (this.newY === undefined) { this.newY = 0; }
            if (this.newDiameter === undefined) { this.newDiameter = 0; }
            if (this.newNorthDirection === undefined) { this.newNorthDirection = 0; }
            if (this.newLatitude === undefined) { this.newLatitude = 0; }
            if (this.newLongitude === undefined) { this.newLongitude = 0; }
            if (this.newTimeZone === undefined) { this.newTimeZone = null; }
            if (this.newVisible === undefined) { this.newVisible = false; }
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

        /**
         * 
         */
        public undo() {
            super.undo();
            CompassController.doModifyCompass(this.compass, this.oldX, this.oldY, this.oldDiameter, this.oldVisible, this.oldNorthDirection, this.oldLatitude, this.oldLongitude, this.oldTimeZone);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            CompassController.doModifyCompass(this.compass, this.newX, this.newY, this.newDiameter, this.newVisible, this.newNorthDirection, this.newLatitude, this.newLongitude, this.newTimeZone);
        }
    }
    CompassUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.CompassController.CompassUndoableEdit";
    CompassUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];


}


