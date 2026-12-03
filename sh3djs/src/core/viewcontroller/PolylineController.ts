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
 * Creates the controller of polyline view with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {Object} contentManager
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class PolylineController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ polylineView: DialogView;

    /*private*/ thickness: number;

    /*private*/ capStyleEditable: boolean;

    /*private*/ capStyle: Polyline.CapStyle;

    /*private*/ joinStyle: Polyline.JoinStyle;

    /*private*/ joinStyleEditable: boolean;

    /*private*/ dashStyle: Polyline.DashStyle;

    /*private*/ dashPattern: number[];

    /*private*/ dashOffset: number;

    /*private*/ arrowsStyleEditable: boolean;

    /*private*/ startArrowStyle: Polyline.ArrowStyle;

    /*private*/ endArrowStyle: Polyline.ArrowStyle;

    /*private*/ color: number;

    /*private*/ elevation: number;

    /*private*/ elevationEnabled: boolean;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, contentManager: ContentManager, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.polylineView === undefined) { this.polylineView = null; }
        if (this.thickness === undefined) { this.thickness = null; }
        if (this.capStyleEditable === undefined) { this.capStyleEditable = false; }
        if (this.capStyle === undefined) { this.capStyle = null; }
        if (this.joinStyle === undefined) { this.joinStyle = null; }
        if (this.joinStyleEditable === undefined) { this.joinStyleEditable = false; }
        if (this.dashStyle === undefined) { this.dashStyle = null; }
        if (this.dashPattern === undefined) { this.dashPattern = null; }
        if (this.dashOffset === undefined) { this.dashOffset = null; }
        if (this.arrowsStyleEditable === undefined) { this.arrowsStyleEditable = false; }
        if (this.startArrowStyle === undefined) { this.startArrowStyle = null; }
        if (this.endArrowStyle === undefined) { this.endArrowStyle = null; }
        if (this.color === undefined) { this.color = null; }
        if (this.elevation === undefined) { this.elevation = null; }
        if (this.elevationEnabled === undefined) { this.elevationEnabled = null; }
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
        if (this.polylineView == null){
            this.polylineView = this.viewFactory.createPolylineView(this.preferences, this);
        }
        return this.polylineView;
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PolylineController$Property.name()" because "property" is null'); // Java's property.name() (defect 366)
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PolylineController$Property.name()" because "property" is null'); // Java's property.name() (defect 366)
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from selected polylines in the home edited by this controller.
     */
    updateProperties() {
        const selectedPolylines: Array<Polyline> = Home.getPolylinesSubList(this.home.getSelectedItems());
        if (/* isEmpty */(selectedPolylines.length == 0)){
            this.setThickness(null);
            this.capStyleEditable = false;
            this.setCapStyle(null);
            this.joinStyleEditable = false;
            this.setJoinStyle(null);
            this.setDashStyle(null);
            this.dashPattern = null;
            this.setDashOffset(null);
            this.arrowsStyleEditable = false;
            this.setStartArrowStyle(null);
            this.setEndArrowStyle(null);
            this.setColor(null);
            this.elevationEnabled = false;
        } else {
            const firstPolyline: Polyline = /* get */selectedPolylines[0];
            let thickness: number = firstPolyline.getThickness();
            for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (thickness !== /* get */selectedPolylines[i].getThickness()){
                    thickness = null;
                    break;
                }
            };}
            this.setThickness(thickness);
            this.capStyleEditable = false;
            for(let i: number = 0; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (!/* get */selectedPolylines[i].isClosedPath()){
                    this.capStyleEditable = true;
                    break;
                }
            };}
            if (this.capStyleEditable){
                let capStyle: Polyline.CapStyle = firstPolyline.getCapStyle();
                if (capStyle != null){
                    for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                        if (capStyle !== /* get */selectedPolylines[i].getCapStyle()){
                            capStyle = null;
                            break;
                        }
                    };}
                }
                this.setCapStyle(capStyle);
            } else {
                this.setCapStyle(null);
            }
            this.joinStyleEditable = false;
            for(let i: number = 0; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (/* get */selectedPolylines[i].getPointCount() > 2){
                    this.joinStyleEditable = true;
                    break;
                }
            };}
            if (this.joinStyleEditable){
                let joinStyle: Polyline.JoinStyle = firstPolyline.getJoinStyle();
                if (joinStyle != null){
                    for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                        if (joinStyle !== /* get */selectedPolylines[i].getJoinStyle()){
                            joinStyle = null;
                            break;
                        }
                    };}
                }
                this.setJoinStyle(joinStyle);
            } else {
                this.setJoinStyle(null);
            }
            let dashPattern: number[] = firstPolyline.getDashPattern();
            if (dashPattern != null){
                for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                    if (!Arrays.equals(dashPattern, /* get */selectedPolylines[i].getDashPattern())){
                        dashPattern = null;
                        break;
                    }
                };}
            }
            this.setDashPattern(dashPattern);
            if (dashPattern != null){
                let dashStyle: Polyline.DashStyle = firstPolyline.getDashStyle();
                if (dashStyle != null){
                    for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                        if (dashStyle !== /* get */selectedPolylines[i].getDashStyle()){
                            dashStyle = null;
                            break;
                        }
                    };}
                }
                if (dashStyle === Polyline.DashStyle.CUSTOMIZED){
                }
                this.setDashStyle(dashStyle);
            } else {
                this.setDashStyle(null);
            }
            let dashOffset: number = firstPolyline.getDashOffset();
            for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (dashOffset !== /* get */selectedPolylines[i].getDashOffset()){
                    dashOffset = null;
                    break;
                }
            };}
            this.setDashOffset(dashOffset);
            this.arrowsStyleEditable = this.capStyleEditable;
            if (this.arrowsStyleEditable){
                let startArrowStyle: Polyline.ArrowStyle = firstPolyline.getStartArrowStyle();
                if (startArrowStyle != null){
                    for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                        if (startArrowStyle !== /* get */selectedPolylines[i].getStartArrowStyle()){
                            startArrowStyle = null;
                            break;
                        }
                    };}
                }
                this.setStartArrowStyle(startArrowStyle);
                let endArrowStyle: Polyline.ArrowStyle = firstPolyline.getEndArrowStyle();
                if (endArrowStyle != null){
                    for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                        if (endArrowStyle !== /* get */selectedPolylines[i].getEndArrowStyle()){
                            endArrowStyle = null;
                            break;
                        }
                    };}
                }
                this.setEndArrowStyle(endArrowStyle);
            } else {
                this.setStartArrowStyle(null);
                this.setEndArrowStyle(null);
            }
            let color: number = firstPolyline.getColor();
            if (color != null){
                for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                    if (color !== /* get */selectedPolylines[i].getColor()){
                        color = null;
                        break;
                    }
                };}
            }
            this.setColor(color);
            let elevation: number = firstPolyline.getElevation();
            for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (elevation !== /* get */selectedPolylines[i].getElevation()){
                    elevation = null;
                    break;
                }
            };}
            this.setElevation(elevation);
            let elevationEnabled: boolean = firstPolyline.isVisibleIn3D();
            for(let i: number = 1; i < /* size */(<number>selectedPolylines.length); i++) {{
                if (!(elevationEnabled === /* get */selectedPolylines[i].isVisibleIn3D())){
                    elevationEnabled = null;
                    break;
                }
            };}
            this.elevationEnabled = elevationEnabled;
        }
    }

    /**
     * Sets the edited thickness.
     * @param {number} thickness
     */
    public setThickness(thickness: number) {
        if (thickness != null) {
            thickness = Math.fround(thickness); // Java's Float holds a float (defect 364)
        }
        if (!Object.is(thickness, this.thickness)){
            const oldThickness: number = this.thickness;
            this.thickness = thickness;
            this.propertyChangeSupport.firePropertyChange(/* name */"THICKNESS", oldThickness, thickness);
        }
    }

    /**
     * Returns the edited thickness.
     * @return {number}
     */
    public getThickness(): number {
        return this.thickness;
    }

    /**
     * Sets the edited capStyle.
     * @param {Polyline.CapStyle} capStyle
     */
    public setCapStyle(capStyle: Polyline.CapStyle) {
        if (capStyle !== this.capStyle){
            const oldCapStyle: Polyline.CapStyle = this.capStyle;
            this.capStyle = capStyle;
            this.propertyChangeSupport.firePropertyChange(/* name */"CAP_STYLE", oldCapStyle, capStyle);
        }
    }

    /**
     * Returns the edited capStyle.
     * @return {Polyline.CapStyle}
     */
    public getCapStyle(): Polyline.CapStyle {
        return this.capStyle;
    }

    /**
     * Returns <code>true</code> if cap style is editable.
     * @return {boolean}
     */
    public isCapStyleEditable(): boolean {
        return this.capStyleEditable;
    }

    /**
     * Sets the edited joinStyle.
     * @param {Polyline.JoinStyle} joinStyle
     */
    public setJoinStyle(joinStyle: Polyline.JoinStyle) {
        if (joinStyle !== this.joinStyle){
            const oldJoinStyle: Polyline.JoinStyle = this.joinStyle;
            this.joinStyle = joinStyle;
            this.propertyChangeSupport.firePropertyChange(/* name */"JOIN_STYLE", oldJoinStyle, joinStyle);
        }
    }

    /**
     * Returns the edited joinStyle.
     * @return {Polyline.JoinStyle}
     */
    public getJoinStyle(): Polyline.JoinStyle {
        return this.joinStyle;
    }

    /**
     * Returns <code>true</code> if join style is editable.
     * @return {boolean}
     */
    public isJoinStyleEditable(): boolean {
        return this.joinStyleEditable;
    }

    /**
     * Sets the edited dash style.
     * @param {Polyline.DashStyle} dashStyle
     */
    public setDashStyle(dashStyle: Polyline.DashStyle) {
        if (dashStyle !== this.dashStyle){
            const oldDashStyle: Polyline.DashStyle = this.dashStyle;
            this.dashStyle = dashStyle;
            this.propertyChangeSupport.firePropertyChange(/* name */"DASH_STYLE", oldDashStyle, dashStyle);
        }
    }

    /**
     * Returns the edited dash style.
     * @return {Polyline.DashStyle}
     */
    public getDashStyle(): Polyline.DashStyle {
        return this.dashStyle;
    }

    /**
     * Sets the edited dash pattern.
     * @param {float[]} dashPattern
     */
    public setDashPattern(dashPattern: number[]) {
        if (dashPattern != null) {
            dashPattern = PolylineController.floatArray(dashPattern); // Java's float [] parameter (defect 365)
        }
        if (!Arrays.equals(dashPattern, this.dashPattern)){
            const oldDashPattern: number[] = this.dashPattern;
            this.dashPattern = dashPattern;
            this.propertyChangeSupport.firePropertyChange(/* name */"DASH_PATTERN", oldDashPattern, dashPattern);
        }
    }

    /**
     * Returns <code>values</code> as the floats Java's <code>float []</code> holds: the array itself when every element already is a float
     * (Java keeps the caller's reference), else a copy of the rounded elements (ruling V1-T7-1; the shape of <code>Polyline.floatArray</code>).
     */
    private static floatArray(values: number[]): number[] {
        const rounded = values.map((value) => Math.fround(value));
        return values.every((value, i) => Object.is(value, rounded[i])) ? values : rounded;
    }

    /**
     * Returns the edited dash pattern.
     * @return {float[]}
     */
    public getDashPattern(): number[] {
        return this.dashPattern;
    }

    /**
     * Sets the edited dash offset.
     * @param {number} dashOffset
     */
    public setDashOffset(dashOffset: number) {
        if (dashOffset != null) {
            dashOffset = Math.fround(dashOffset); // Java's Float holds a float (defect 364)
        }
        if (!Object.is(dashOffset, this.dashOffset)){
            const oldDashOffset: number = this.dashOffset;
            this.dashOffset = dashOffset;
            this.propertyChangeSupport.firePropertyChange(/* name */"DASH_OFFSET", oldDashOffset, dashOffset);
        }
    }

    /**
     * Returns the edited dash offset.
     * @return {number}
     */
    public getDashOffset(): number {
        return this.dashOffset;
    }

    /**
     * Sets the edited start arrow style.
     * @param {Polyline.ArrowStyle} startArrowStyle
     */
    public setStartArrowStyle(startArrowStyle: Polyline.ArrowStyle) {
        if (startArrowStyle !== this.startArrowStyle){
            const oldStartArrowStyle: Polyline.ArrowStyle = this.startArrowStyle;
            this.startArrowStyle = startArrowStyle;
            this.propertyChangeSupport.firePropertyChange(/* name */"START_ARROW_STYLE", oldStartArrowStyle, startArrowStyle);
        }
    }

    /**
     * Returns the edited start arrow style.
     * @return {Polyline.ArrowStyle}
     */
    public getStartArrowStyle(): Polyline.ArrowStyle {
        return this.startArrowStyle;
    }

    /**
     * Sets the edited end arrow style.
     * @param {Polyline.ArrowStyle} endArrowStyle
     */
    public setEndArrowStyle(endArrowStyle: Polyline.ArrowStyle) {
        if (endArrowStyle !== this.endArrowStyle){
            const oldEndArrowStyle: Polyline.ArrowStyle = this.endArrowStyle;
            this.endArrowStyle = endArrowStyle;
            this.propertyChangeSupport.firePropertyChange(/* name */"END_ARROW_STYLE", oldEndArrowStyle, endArrowStyle);
        }
    }

    /**
     * Returns the edited end arrow style.
     * @return {Polyline.ArrowStyle}
     */
    public getEndArrowStyle(): Polyline.ArrowStyle {
        return this.endArrowStyle;
    }

    /**
     * Returns <code>true</code> if arrows style is editable.
     * @return {boolean}
     */
    public isArrowsStyleEditable(): boolean {
        return this.arrowsStyleEditable;
    }

    /**
     * Sets the edited color.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the edited color.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the edited elevation.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation != null) {
            elevation = Math.fround(elevation); // Java's Float holds a float (defect 364)
        }
        if (!Object.is(elevation, this.elevation)){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
        this.elevationEnabled = elevation != null;
    }

    /**
     * Returns the edited elevation.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Returns <code>Boolean.TRUE</code> if all edited polylines are viewed in 3D,
     * or <code>Boolean.FALSE</code> if no polyline is viewed in 3D.
     * @return {boolean}
     */
    public isElevationEnabled(): boolean {
        return this.elevationEnabled;
    }

    /**
     * Controls the modification of selected polylines in edited home.
     */
    public modifyPolylines() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedPolylines: Array<Polyline> = Home.getPolylinesSubList(oldSelection);
        if (!/* isEmpty */(selectedPolylines.length == 0)){
            const thickness: number = this.getThickness();
            const capStyle: Polyline.CapStyle = this.getCapStyle();
            const joinStyle: Polyline.JoinStyle = this.getJoinStyle();
            const dashStyle: Polyline.DashStyle = this.getDashStyle();
            const dashPattern: number[] = this.getDashPattern();
            const dashOffset: number = this.getDashOffset();
            const startArrowStyle: Polyline.ArrowStyle = this.getStartArrowStyle();
            const endArrowStyle: Polyline.ArrowStyle = this.getEndArrowStyle();
            const color: number = this.getColor();
            const elevation: number = this.getElevation();
            const elevationEnabled: boolean = this.isElevationEnabled();
            const modifiedPolylines: PolylineController.ModifiedPolyline[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedPolylines.length));
            for(let i: number = 0; i < modifiedPolylines.length; i++) {{
                modifiedPolylines[i] = new PolylineController.ModifiedPolyline(/* get */selectedPolylines[i]);
            };}
            PolylineController.doModifyPolylines(modifiedPolylines, thickness, capStyle, joinStyle, dashStyle, dashPattern, dashOffset, startArrowStyle, endArrowStyle, color, elevation, elevationEnabled);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new PolylineController.PolylinesModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), modifiedPolylines, thickness, capStyle, joinStyle, dashStyle, dashPattern, dashOffset, startArrowStyle, endArrowStyle, color, elevation, elevationEnabled);
                this.undoSupport.postEdit(undoableEdit);
            }
        }
    }

    /**
     * Modifies polylines properties with the values in parameter.
     * @param {com.eteks.sweethome3d.viewcontroller.PolylineController.ModifiedPolyline[]} modifiedPolylines
     * @param {number} thickness
     * @param {Polyline.CapStyle} capStyle
     * @param {Polyline.JoinStyle} joinStyle
     * @param {Polyline.DashStyle} dashStyle
     * @param {float[]} dashPattern
     * @param {number} dashOffset
     * @param {Polyline.ArrowStyle} startArrowStyle
     * @param {Polyline.ArrowStyle} endArrowStyle
     * @param {number} color
     * @param {number} elevation
     * @param {boolean} elevationEnabled
     * @private
     */
    static doModifyPolylines(modifiedPolylines: PolylineController.ModifiedPolyline[], thickness: number, capStyle: Polyline.CapStyle, joinStyle: Polyline.JoinStyle, dashStyle: Polyline.DashStyle, dashPattern: number[], dashOffset: number, startArrowStyle: Polyline.ArrowStyle, endArrowStyle: Polyline.ArrowStyle, color: number, elevation: number, elevationEnabled: boolean) {
        for(let index = 0; index < modifiedPolylines.length; index++) {
            let modifiedPolyline = modifiedPolylines[index];
            {
                const polyline: Polyline = modifiedPolyline.getPolyline();
                if (thickness != null){
                    polyline.setThickness(thickness);
                }
                if (capStyle != null){
                    polyline.setCapStyle(capStyle);
                }
                if (joinStyle != null){
                    polyline.setJoinStyle(joinStyle);
                }
                if (dashStyle != null){
                    polyline.setDashStyle(dashStyle);
                }
                if (dashStyle === Polyline.DashStyle.CUSTOMIZED && dashPattern != null){
                    polyline.setDashPattern(dashPattern);
                }
                if (dashOffset != null){
                    polyline.setDashOffset(polyline.getDashStyle() !== Polyline.DashStyle.SOLID ? dashOffset : 0);
                }
                if (startArrowStyle != null){
                    polyline.setStartArrowStyle(startArrowStyle);
                }
                if (endArrowStyle != null){
                    polyline.setEndArrowStyle(endArrowStyle);
                }
                if (color != null){
                    polyline.setColor(color);
                }
                if (elevationEnabled != null){
                    if (false === elevationEnabled){
                        polyline.setVisibleIn3D(false);
                    } else if (elevation != null){
                        polyline.setVisibleIn3D(true);
                        polyline.setElevation(elevation);
                    }
                }
            }
        }
    }

    /**
     * Restores polyline properties from the values stored in <code>modifiedPolylines</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.PolylineController.ModifiedPolyline[]} modifiedPolylines
     * @private
     */
    static undoModifyPolylines(modifiedPolylines: PolylineController.ModifiedPolyline[]) {
        for(let index = 0; index < modifiedPolylines.length; index++) {
            let modifiedPolyline = modifiedPolylines[index];
            {
                modifiedPolyline.reset();
            }
        }
    }
}
PolylineController["__class"] = "com.eteks.sweethome3d.viewcontroller.PolylineController";
PolylineController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace PolylineController {

    /**
     * Undoable edit for polylines modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class PolylinesModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        modifiedPolylines: PolylineController.ModifiedPolyline[];

        thickness: number;

        capStyle: Polyline.CapStyle;

        joinStyle: Polyline.JoinStyle;

        dashStyle: Polyline.DashStyle;

        dashPattern: number[];

        dashOffset: number;

        startArrowStyle: Polyline.ArrowStyle;

        endArrowStyle: Polyline.ArrowStyle;

        color: number;

        elevation: number;

        elevationEnabled: boolean;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], modifiedPolylines: PolylineController.ModifiedPolyline[], thickness: number, capStyle: Polyline.CapStyle, joinStyle: Polyline.JoinStyle, dashStyle: Polyline.DashStyle, dashPattern: number[], dashOffset: number, startArrowStyle: Polyline.ArrowStyle, endArrowStyle: Polyline.ArrowStyle, color: number, elevation: number, elevationEnabled: boolean) {
            super(preferences, PolylineController, "undoModifyPolylinesName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.modifiedPolylines === undefined) { this.modifiedPolylines = null; }
            if (this.thickness === undefined) { this.thickness = null; }
            if (this.capStyle === undefined) { this.capStyle = null; }
            if (this.joinStyle === undefined) { this.joinStyle = null; }
            if (this.dashStyle === undefined) { this.dashStyle = null; }
            if (this.dashPattern === undefined) { this.dashPattern = null; }
            if (this.dashOffset === undefined) { this.dashOffset = null; }
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; }
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.elevation === undefined) { this.elevation = null; }
            if (this.elevationEnabled === undefined) { this.elevationEnabled = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.modifiedPolylines = modifiedPolylines;
            this.thickness = thickness;
            this.capStyle = capStyle;
            this.joinStyle = joinStyle;
            this.dashStyle = dashStyle;
            this.dashPattern = dashPattern;
            this.dashOffset = dashOffset;
            this.startArrowStyle = startArrowStyle;
            this.endArrowStyle = endArrowStyle;
            this.color = color;
            this.elevation = elevation;
            this.elevationEnabled = elevationEnabled;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            PolylineController.undoModifyPolylines(this.modifiedPolylines);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            PolylineController.doModifyPolylines(this.modifiedPolylines, this.thickness, this.capStyle, this.joinStyle, this.dashStyle, this.dashPattern, this.dashOffset, this.startArrowStyle, this.endArrowStyle, this.color, this.elevation, this.elevationEnabled);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }
    }
    PolylinesModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PolylineController.PolylinesModificationUndoableEdit";
    PolylinesModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified polyline.
     * @param {Polyline} polyline
     * @class
     */
    export class ModifiedPolyline {
        polyline: Polyline;

        thickness: number;

        capStyle: Polyline.CapStyle;

        joinStyle: Polyline.JoinStyle;

        dashPattern: number[];

        dashOffset: number;

        startArrowStyle: Polyline.ArrowStyle;

        endArrowStyle: Polyline.ArrowStyle;

        color: number;

        visibleIn3D: boolean;

        elevation: number;

        public constructor(polyline: Polyline) {
            if (this.polyline === undefined) { this.polyline = null; }
            if (this.thickness === undefined) { this.thickness = 0; }
            if (this.capStyle === undefined) { this.capStyle = null; }
            if (this.joinStyle === undefined) { this.joinStyle = null; }
            if (this.dashPattern === undefined) { this.dashPattern = null; }
            if (this.dashOffset === undefined) { this.dashOffset = null; }
            if (this.startArrowStyle === undefined) { this.startArrowStyle = null; }
            if (this.endArrowStyle === undefined) { this.endArrowStyle = null; }
            if (this.color === undefined) { this.color = 0; }
            if (this.visibleIn3D === undefined) { this.visibleIn3D = false; }
            if (this.elevation === undefined) { this.elevation = 0; }
            this.polyline = polyline;
            this.thickness = polyline.getThickness();
            this.capStyle = polyline.getCapStyle();
            this.joinStyle = polyline.getJoinStyle();
            this.dashPattern = polyline.getDashPattern();
            this.dashOffset = polyline.getDashOffset();
            this.startArrowStyle = polyline.getStartArrowStyle();
            this.endArrowStyle = polyline.getEndArrowStyle();
            this.color = polyline.getColor();
            this.visibleIn3D = polyline.isVisibleIn3D();
            this.elevation = polyline.getElevation();
        }

        public getPolyline(): Polyline {
            return this.polyline;
        }

        public reset() {
            this.polyline.setThickness(this.thickness);
            this.polyline.setCapStyle(this.capStyle);
            this.polyline.setJoinStyle(this.joinStyle);
            this.polyline.setDashPattern(this.dashPattern);
            this.polyline.setDashOffset(this.dashOffset);
            this.polyline.setStartArrowStyle(this.startArrowStyle);
            this.polyline.setEndArrowStyle(this.endArrowStyle);
            this.polyline.setColor(this.color);
            this.polyline.setVisibleIn3D(this.visibleIn3D);
            this.polyline.setElevation(this.elevation);
        }
    }
    ModifiedPolyline["__class"] = "com.eteks.sweethome3d.viewcontroller.PolylineController.ModifiedPolyline";

}


