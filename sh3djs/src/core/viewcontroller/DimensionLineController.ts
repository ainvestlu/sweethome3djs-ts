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
 * Creates the controller of dimension line view with undo support.
 * @param {Home} home
 * @param {number} x
 * @param {number} y
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 */
class DimensionLineController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ dimensionLineView: DialogView;

    /*private*/ dimensionLineModification: boolean;

    /*private*/ editableDistance: boolean;

    /*private*/ xStart: number;

    /*private*/ yStart: number;

    /*private*/ elevationStart: number;

    /*private*/ xEnd: number;

    /*private*/ yEnd: number;

    /*private*/ elevationEnd: number;

    /*private*/ distanceToEndPoint: number;

    /*private*/ orientation: DimensionLineController.DimensionLineOrientation;

    /*private*/ offset: number;

    /*private*/ lengthFontSize: number;

    /*private*/ color: number;

    /*private*/ visibleIn3D: boolean;

    /*private*/ pitch: number;

    public constructor(home?: any, x?: any, y?: any, preferences?: any, viewFactory?: any, undoSupport?: any) {
        if (((home != null && home instanceof <any>Home) || home === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null) && ((viewFactory != null && (viewFactory.constructor != null && viewFactory.constructor["__interfaces"] != null && viewFactory.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || viewFactory === null) && ((undoSupport != null && undoSupport instanceof <any>javax.swing.undo.UndoableEditSupport) || undoSupport === null)) {
            let __args = arguments;
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.dimensionLineView === undefined) { this.dimensionLineView = null; } 
            if (this.dimensionLineModification === undefined) { this.dimensionLineModification = false; } 
            if (this.editableDistance === undefined) { this.editableDistance = false; } 
            if (this.xStart === undefined) { this.xStart = null; } 
            if (this.yStart === undefined) { this.yStart = null; } 
            if (this.elevationStart === undefined) { this.elevationStart = null; } 
            if (this.xEnd === undefined) { this.xEnd = null; } 
            if (this.yEnd === undefined) { this.yEnd = null; } 
            if (this.elevationEnd === undefined) { this.elevationEnd = null; } 
            if (this.distanceToEndPoint === undefined) { this.distanceToEndPoint = null; } 
            if (this.orientation === undefined) { this.orientation = null; } 
            if (this.offset === undefined) { this.offset = null; } 
            if (this.lengthFontSize === undefined) { this.lengthFontSize = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.visibleIn3D === undefined) { this.visibleIn3D = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.dimensionLineModification = false;
            this.xStart = this.xEnd = Math.fround(x); // Java's float parameters (defect 373)
            this.yStart = this.yEnd = Math.fround(y);
            this.editableDistance = true;
            this.elevationStart = 0.0;
            this.elevationEnd = this.distanceToEndPoint = home.getWallHeight();
            this.offset = 20.0;
            this.orientation = DimensionLineController.DimensionLineOrientation.ELEVATION;
            this.lengthFontSize = preferences.getDefaultTextStyle(DimensionLine).getFontSize();
            this.visibleIn3D = true;
            this.pitch = Math.fround(-Math.PI / 2); // (float)(-Math.PI / 2) (defect 372)
        } else if (((home != null && home instanceof <any>Home) || home === null) && ((x != null && x instanceof <any>UserPreferences) || x === null) && ((y != null && (y.constructor != null && y.constructor["__interfaces"] != null && y.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.viewcontroller.ViewFactory") >= 0)) || y === null) && ((preferences != null && preferences instanceof <any>javax.swing.undo.UndoableEditSupport) || preferences === null) && viewFactory === undefined && undoSupport === undefined) {
            let __args = arguments;
            let preferences: any = __args[1];
            let viewFactory: any = __args[2];
            let undoSupport: any = __args[3];
            if (this.home === undefined) { this.home = null; } 
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.viewFactory === undefined) { this.viewFactory = null; } 
            if (this.undoSupport === undefined) { this.undoSupport = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.dimensionLineView === undefined) { this.dimensionLineView = null; } 
            if (this.dimensionLineModification === undefined) { this.dimensionLineModification = false; } 
            if (this.editableDistance === undefined) { this.editableDistance = false; } 
            if (this.xStart === undefined) { this.xStart = null; } 
            if (this.yStart === undefined) { this.yStart = null; } 
            if (this.elevationStart === undefined) { this.elevationStart = null; } 
            if (this.xEnd === undefined) { this.xEnd = null; } 
            if (this.yEnd === undefined) { this.yEnd = null; } 
            if (this.elevationEnd === undefined) { this.elevationEnd = null; } 
            if (this.distanceToEndPoint === undefined) { this.distanceToEndPoint = null; } 
            if (this.orientation === undefined) { this.orientation = null; } 
            if (this.offset === undefined) { this.offset = null; } 
            if (this.lengthFontSize === undefined) { this.lengthFontSize = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.visibleIn3D === undefined) { this.visibleIn3D = null; } 
            if (this.pitch === undefined) { this.pitch = null; } 
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.dimensionLineModification = true;
            this.updateProperties();
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.dimensionLineView == null){
            this.dimensionLineView = this.viewFactory.createDimensionLineView(this.dimensionLineModification, this.preferences, this);
        }
        return this.dimensionLineView;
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.DimensionLineController$Property.name()" because "property" is null'); // Java's property.name() (defect 376)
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
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.DimensionLineController$Property.name()" because "property" is null'); // Java's property.name() (defect 376)
        }
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Updates edited properties from selected dimension lines in the home edited by this controller.
     */
    updateProperties() {
        const selectedDimensionLines: Array<DimensionLine> = Home.getDimensionLinesSubList(this.home.getSelectedItems());
        if (/* isEmpty */(selectedDimensionLines.length == 0)){
            this.setXStart(null);
            this.setYStart(null);
            this.setElevationStart(null);
            this.setXEnd(null);
            this.setYEnd(null);
            this.setElevationEnd(null);
            this.setEditableDistance(false);
            this.setOrientation(null);
            this.setOffset(null);
            this.setLengthFontSize(null);
            this.setColor(null);
            this.setVisibleIn3D(null);
            this.setPitch(null);
        } else {
            const firstDimensionLine: DimensionLine = /* get */selectedDimensionLines[0];
            let xStart: number = firstDimensionLine.getXStart();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(xStart, /* get */selectedDimensionLines[i].getXStart())){ // Float.equals (defect 375)
                    xStart = null;
                    break;
                }
            };}
            this.setXStart(xStart);
            let yStart: number = firstDimensionLine.getYStart();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(yStart, /* get */selectedDimensionLines[i].getYStart())){ // Float.equals (defect 375)
                    yStart = null;
                    break;
                }
            };}
            this.setYStart(yStart);
            let elevationStart: number = firstDimensionLine.getElevationStart();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(elevationStart, /* get */selectedDimensionLines[i].getElevationStart())){ // Float.equals (defect 375)
                    elevationStart = null;
                    break;
                }
            };}
            this.setElevationStart(elevationStart);
            let xEnd: number = firstDimensionLine.getXEnd();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(xEnd, /* get */selectedDimensionLines[i].getXEnd())){ // Float.equals (defect 375)
                    xEnd = null;
                    break;
                }
            };}
            this.setXEnd(xEnd);
            let yEnd: number = firstDimensionLine.getYEnd();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(yEnd, /* get */selectedDimensionLines[i].getYEnd())){ // Float.equals (defect 375)
                    yEnd = null;
                    break;
                }
            };}
            this.setYEnd(yEnd);
            let elevationEnd: number = firstDimensionLine.getElevationEnd();
            const elevationDimensionLine: boolean = firstDimensionLine.isElevationDimensionLine();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(elevationEnd, /* get */selectedDimensionLines[i].getElevationEnd()) || elevationDimensionLine !== /* get */selectedDimensionLines[i].isElevationDimensionLine()){ // Float.equals (defect 375)
                    elevationEnd = null;
                    break;
                }
            };}
            this.setElevationEnd(elevationEnd);
            this.setEditableDistance(this.getXStart() != null && this.getYStart() != null && this.getElevationStart() != null && this.getXEnd() != null && this.getYEnd() != null && this.getElevationEnd() != null);
            let orientation: DimensionLineController.DimensionLineOrientation = null;
            if (firstDimensionLine.isElevationDimensionLine()){
                orientation = DimensionLineController.DimensionLineOrientation.ELEVATION;
            } else if (firstDimensionLine.getElevationStart() === firstDimensionLine.getElevationEnd()){
                orientation = DimensionLineController.DimensionLineOrientation.PLAN;
            }
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                const dimensionLine: DimensionLine = /* get */selectedDimensionLines[i];
                if (dimensionLine.isElevationDimensionLine() && orientation !== DimensionLineController.DimensionLineOrientation.ELEVATION || dimensionLine.getElevationStart() === dimensionLine.getElevationEnd() && orientation !== DimensionLineController.DimensionLineOrientation.PLAN){
                    orientation = null;
                    break;
                }
            };}
            this.setOrientation(orientation, false);
            let offset: number = firstDimensionLine.getOffset();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(offset, /* get */selectedDimensionLines[i].getOffset())){ // Float.equals (defect 375)
                    offset = null;
                    break;
                }
            };}
            this.setOffset(offset);
            const defaultFontSize: number = this.preferences.getDefaultTextStyle(DimensionLine).getFontSize();
            let fontSize: number = firstDimensionLine.getLengthStyle() != null ? firstDimensionLine.getLengthStyle().getFontSize() : defaultFontSize;
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                const dimensionLine: DimensionLine = /* get */selectedDimensionLines[i];
                if (!Object.is(fontSize, dimensionLine.getLengthStyle() != null ? dimensionLine.getLengthStyle().getFontSize() : defaultFontSize)){ // Float.equals (defect 375)
                    fontSize = null;
                    break;
                }
            };}
            this.setLengthFontSize(fontSize);
            let color: number = firstDimensionLine.getColor();
            if (color != null){
                for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                    if (!(color === /* get */selectedDimensionLines[i].getColor())){
                        color = null;
                        break;
                    }
                };}
            }
            this.setColor(color);
            let visibleIn3D: boolean = firstDimensionLine.isVisibleIn3D();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!(visibleIn3D === /* get */selectedDimensionLines[i].isVisibleIn3D())){
                    visibleIn3D = null;
                    break;
                }
            };}
            this.setVisibleIn3D(visibleIn3D);
            let pitch: number = firstDimensionLine.getPitch();
            for(let i: number = 1; i < /* size */(<number>selectedDimensionLines.length); i++) {{
                if (!Object.is(pitch, /* get */selectedDimensionLines[i].getPitch())){ // Float.equals (defect 375)
                    pitch = null;
                    break;
                }
            };}
            this.setPitch(pitch);
        }
    }

    public setXStart(xStart: number, updateXEnd: boolean = true) {
        if (xStart != null) {
            xStart = Math.fround(xStart); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(xStart, this.xStart)){
            const oldXStart: number = this.xStart;
            this.xStart = xStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"X_START", oldXStart, xStart);
            if (updateXEnd && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION){
                this.setXEnd(xStart, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited abscissa of the start point.
     * @return {number}
     */
    public getXStart(): number {
        return this.xStart;
    }

    public setYStart(yStart: number, updateYEnd: boolean = true) {
        if (yStart != null) {
            yStart = Math.fround(yStart); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(yStart, this.yStart)){
            const oldYStart: number = this.yStart;
            this.yStart = yStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y_START", oldYStart, yStart);
            if (updateYEnd && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION){
                this.setYEnd(yStart, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited ordinate of the start point.
     * @return {number}
     */
    public getYStart(): number {
        return this.yStart;
    }

    public setElevationStart(elevationStart: number, updateElevationEnd: boolean = true) {
        if (elevationStart != null) {
            elevationStart = Math.fround(elevationStart); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(elevationStart, this.elevationStart)){
            const oldElevationStart: number = this.elevationStart;
            this.elevationStart = elevationStart;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION_START", oldElevationStart, elevationStart);
            if (updateElevationEnd && this.orientation === DimensionLineController.DimensionLineOrientation.PLAN){
                this.setElevationEnd(elevationStart, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited elevation of the start point.
     * @return {number}
     */
    public getElevationStart(): number {
        return this.elevationStart;
    }

    public setXEnd(xEnd: number, updateXStart: boolean = true) {
        if (xEnd != null) {
            xEnd = Math.fround(xEnd); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(xEnd, this.xEnd)){
            const oldXEnd: number = this.xEnd;
            this.xEnd = xEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"X_END", oldXEnd, xEnd);
            if (updateXStart && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION){
                this.setXStart(xEnd, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited abscissa of the end point.
     * @return {number}
     */
    public getXEnd(): number {
        return this.xEnd;
    }

    public setYEnd(yEnd: number, updateYStart: boolean = true) {
        if (yEnd != null) {
            yEnd = Math.fround(yEnd); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(yEnd, this.yEnd)){
            const oldYEnd: number = this.yEnd;
            this.yEnd = yEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"Y_END", oldYEnd, yEnd);
            if (updateYStart && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION){
                this.setYStart(yEnd, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited ordinate of the end point.
     * @return {number}
     */
    public getYEnd(): number {
        return this.yEnd;
    }

    public setElevationEnd(elevationEnd: number, updateElevationStart: boolean = true) {
        if (elevationEnd != null) {
            elevationEnd = Math.fround(elevationEnd); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(elevationEnd, this.elevationEnd)){
            const oldElevationEnd: number = this.elevationEnd;
            this.elevationEnd = elevationEnd;
            this.propertyChangeSupport.firePropertyChange(/* name */"ELEVATION_END", oldElevationEnd, elevationEnd);
            if (updateElevationStart && this.orientation === DimensionLineController.DimensionLineOrientation.PLAN){
                this.setElevationStart(elevationEnd, false);
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /**
     * Returns the edited elevation of the end point.
     * @return {number}
     */
    public getElevationEnd(): number {
        return this.elevationEnd;
    }

    /**
     * Updates the edited distance to end point after its coordinates change.
     * @private
     */
    updateDistanceToEndPoint() {
        const xStart: number = this.getXStart();
        const yStart: number = this.getYStart();
        const elevationStart: number = this.getElevationStart();
        const xEnd: number = this.getXEnd();
        const yEnd: number = this.getYEnd();
        const elevationEnd: number = this.getElevationEnd();
        if (xStart != null && yStart != null && elevationStart != null && xEnd != null && yEnd != null && elevationEnd != null){
            const dimensionLine: DimensionLine = new DimensionLine(xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, 0);
            this.setDistanceToEndPoint(dimensionLine.getLength(), false);
        } else {
            this.setDistanceToEndPoint(null, false);
        }
    }

    public setDistanceToEndPoint(distanceToEndPoint: number, updateEndPoint: boolean = true) {
        if (distanceToEndPoint != null) {
            distanceToEndPoint = Math.fround(distanceToEndPoint); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(distanceToEndPoint, this.distanceToEndPoint)){
            const oldDistance: number = this.distanceToEndPoint;
            this.distanceToEndPoint = distanceToEndPoint;
            this.propertyChangeSupport.firePropertyChange(/* name */"DISTANCE_TO_END_POINT", oldDistance, distanceToEndPoint);
            if (updateEndPoint){
                const xStart: number = this.getXStart();
                const yStart: number = this.getYStart();
                const elevationStart: number = this.getElevationStart();
                const xEnd: number = this.getXEnd();
                const yEnd: number = this.getYEnd();
                const elevationEnd: number = this.getElevationEnd();
                if (xStart != null && yStart != null && elevationStart != null && xEnd != null && yEnd != null && elevationEnd != null && distanceToEndPoint != null){
                    const dimensionLinePlanAngle: number = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart)); // float subtractions (defect 377)
                    const dimensionLineVerticalAngle: number = Math.atan2(Math.fround(elevationEnd - elevationStart), Math.fround(xEnd - xStart)); // float subtractions (defect 377)
                    this.setXEnd(<number>(xStart + distanceToEndPoint * Math.cos(dimensionLinePlanAngle) * Math.cos(dimensionLineVerticalAngle)));
                    this.setYEnd(<number>(yStart - distanceToEndPoint * Math.sin(dimensionLinePlanAngle) * Math.cos(dimensionLineVerticalAngle)));
                    this.setElevationEnd(<number>(elevationStart + distanceToEndPoint * Math.sin(dimensionLineVerticalAngle)));
                } else {
                    this.setXEnd(null);
                    this.setYEnd(null);
                    this.setElevationEnd(null);
                }
            }
        }
    }

    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code>: a null one throws the <code>NullPointerException</code> OpenJDK 21 gives,
     * <code>because</code> being what its message names (the field, the local or the call).
     */
    static unboxed(value: number, because: string): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because ' + because + ' is null');
        }
        return value;
    }

    /** Returns <code>value</code>, the answer of <code>isVisibleIn3D</code>, as Java unboxes a <code>Boolean</code> (defect 378). */
    static unboxedBoolean(value: boolean): boolean {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Boolean.booleanValue()" because the return value of '
                + '"com.eteks.sweethome3d.viewcontroller.DimensionLineController.isVisibleIn3D()" is null');
        }
        return value;
    }

    /**
     * Returns the edited distance to end point.
     * @return {number}
     */
    public getDistanceToEndPoint(): number {
        return this.distanceToEndPoint;
    }

    public setOrientation(orientation: DimensionLineController.DimensionLineOrientation, updateEndPointAndPitch: boolean = true) {
        if (orientation !== this.orientation){
            const oldOrientation: DimensionLineController.DimensionLineOrientation = this.orientation;
            this.orientation = orientation;
            this.propertyChangeSupport.firePropertyChange(/* name */"ORIENTATION", oldOrientation, orientation);
            if (updateEndPointAndPitch){
                if (orientation === DimensionLineController.DimensionLineOrientation.PLAN && this.pitch == null){
                    throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because "this.pitch" is null'); // Java unboxes the field (defect 378)
                }
                if (orientation === DimensionLineController.DimensionLineOrientation.PLAN && this.pitch !== 0 && this.pitch !== Math.fround(Math.PI / 2)){
                    this.setPitch(0.0);
                }
                if (this.distanceToEndPoint != null){
                    const distanceToEndPoint: number = this.distanceToEndPoint;
                    const xStart: number = this.getXStart();
                    const yStart: number = this.getYStart();
                    const elevationStart: number = this.getElevationStart();
                    if (orientation === DimensionLineController.DimensionLineOrientation.PLAN){
                        this.setElevationEnd(elevationStart, false);
                        this.setYEnd(yStart, false);
                        this.setXEnd(DimensionLineController.unboxed(xStart, '"xStart"') + distanceToEndPoint, false);
                    } else if (orientation === DimensionLineController.DimensionLineOrientation.ELEVATION){
                        this.setXEnd(xStart, false);
                        this.setYEnd(yStart, false);
                        this.setElevationEnd(DimensionLineController.unboxed(elevationStart, '"elevationStart"') + distanceToEndPoint, false);
                    }
                }
            }
        }
    }

    /**
     * Returns the edited orientation.
     * @return {DimensionLineController.DimensionLineOrientation}
     */
    public getOrientation(): DimensionLineController.DimensionLineOrientation {
        return this.orientation;
    }

    /**
     * Sets whether the distance can be be edited or not.
     * @param {boolean} editableDistance
     */
    public setEditableDistance(editableDistance: boolean) {
        if (editableDistance !== this.editableDistance){
            this.editableDistance = editableDistance;
            this.propertyChangeSupport.firePropertyChange(/* name */"EDITABLE_DISTANCE", !editableDistance, editableDistance);
        }
    }

    /**
     * Returns whether the distance can be be edited or not.
     * @return {boolean}
     */
    public isEditableDistance(): boolean {
        return this.editableDistance;
    }

    /**
     * Sets the edited offset.
     * @param {number} offset
     */
    public setOffset(offset: number) {
        if (offset != null) {
            offset = Math.fround(offset); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(offset, this.offset)){
            const oldOffset: number = this.offset;
            this.offset = offset;
            this.propertyChangeSupport.firePropertyChange(/* name */"OFFSET", oldOffset, offset);
        }
    }

    /**
     * Returns the edited offset.
     * @return {number}
     */
    public getOffset(): number {
        return this.offset;
    }

    /**
     * Sets the edited font size.
     * @param {number} lengthFontSize
     */
    public setLengthFontSize(lengthFontSize: number) {
        if (lengthFontSize != null) {
            lengthFontSize = Math.fround(lengthFontSize); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(lengthFontSize, this.lengthFontSize)){
            const oldLengthFontSize: number = this.lengthFontSize;
            this.lengthFontSize = lengthFontSize;
            this.propertyChangeSupport.firePropertyChange(/* name */"LENGTH_FONT_SIZE", oldLengthFontSize, lengthFontSize);
        }
    }

    /**
     * Returns the edited font size.
     * @return {number}
     */
    public getLengthFontSize(): number {
        return this.lengthFontSize;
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
     * Sets whether all edited dimension lines are viewed in 3D.
     * @param {boolean} visibleIn3D
     */
    public setVisibleIn3D(visibleIn3D: boolean) {
        if (visibleIn3D !== this.visibleIn3D){
            const oldVisibleIn3D: boolean = this.visibleIn3D;
            this.visibleIn3D = visibleIn3D;
            this.propertyChangeSupport.firePropertyChange(/* name */"VISIBLE_IN_3D", oldVisibleIn3D, visibleIn3D);
        }
    }

    /**
     * Returns <code>Boolean.TRUE</code> if all edited dimension lines are viewed in 3D,
     * or <code>Boolean.FALSE</code> if no dimension line is viewed in 3D.
     * @return {boolean}
     */
    public isVisibleIn3D(): boolean {
        return this.visibleIn3D;
    }

    /**
     * Sets the edited pitch angle.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch != null) {
            pitch = Math.fround(pitch); // Java's Float holds a float (defect 374)
        }
        if (!Object.is(pitch, this.pitch)){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the edited pitch.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    public createDimensionLine$float$float$float$float$float$float$float(xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number, offset: number): DimensionLine {
        const dimensionLine: DimensionLine = new DimensionLine(DimensionLineController.unboxed(this.getXStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getXStart()"'), DimensionLineController.unboxed(this.getYStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getYStart()"'), DimensionLineController.unboxed(this.getElevationStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getElevationStart()"'), DimensionLineController.unboxed(this.getXEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getXEnd()"'), DimensionLineController.unboxed(this.getYEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getYEnd()"'), DimensionLineController.unboxed(this.getElevationEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getElevationEnd()"'), DimensionLineController.unboxed(this.getOffset(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getOffset()"')); // Java unboxes the values (defect 379)
        this.home.addDimensionLine(dimensionLine);
        return dimensionLine;
    }

    /**
     * Returns a new dimension line instance added to home.
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} elevationStart
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {number} elevationEnd
     * @param {number} offset
     * @return {DimensionLine}
     */
    public createDimensionLine(xStart?: any, yStart?: any, elevationStart?: any, xEnd?: any, yEnd?: any, elevationEnd?: any, offset?: any): any {
        if (((typeof xStart === 'number') || xStart === null) && ((typeof yStart === 'number') || yStart === null) && ((typeof elevationStart === 'number') || elevationStart === null) && ((typeof xEnd === 'number') || xEnd === null) && ((typeof yEnd === 'number') || yEnd === null) && ((typeof elevationEnd === 'number') || elevationEnd === null) && ((typeof offset === 'number') || offset === null)) {
            return <any>this.createDimensionLine$float$float$float$float$float$float$float(xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset);
        } else if (xStart === undefined && yStart === undefined && elevationStart === undefined && xEnd === undefined && yEnd === undefined && elevationEnd === undefined && offset === undefined) {
            return <any>this.createDimensionLine$();
        } else throw new Error('invalid overload');
    }

    public createDimensionLine$() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const basePlanLocked: boolean = this.home.isBasePlanLocked();
        const allLevelsSelection: boolean = this.home.isAllLevelsSelection();
        const dimensionLine: DimensionLine = this.createDimensionLine$float$float$float$float$float$float$float(DimensionLineController.unboxed(this.getXStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getXStart()"'), DimensionLineController.unboxed(this.getYStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getYStart()"'), DimensionLineController.unboxed(this.getElevationStart(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getElevationStart()"'), DimensionLineController.unboxed(this.getXEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getXEnd()"'), DimensionLineController.unboxed(this.getYEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getYEnd()"'), DimensionLineController.unboxed(this.getElevationEnd(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getElevationEnd()"'), DimensionLineController.unboxed(this.getOffset(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getOffset()"'));
        const fontSize: number = this.getLengthFontSize();
        if (fontSize != null){
            const style: TextStyle = this.preferences.getDefaultTextStyle(DimensionLine).deriveStyleWithFontSize(fontSize);
            dimensionLine.setLengthStyle(style);
        }
        dimensionLine.setColor(this.getColor());
        dimensionLine.setVisibleIn3D(DimensionLineController.unboxedBoolean(this.isVisibleIn3D())); // Java unboxes it (defect 378)
        dimensionLine.setPitch(DimensionLineController.unboxed(this.getPitch(), 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.getPitch()"')); // Java unboxes it (defect 378)
        DimensionLineController.doAddAndSelectDimensionLine(this.home, dimensionLine, false);
        if (this.undoSupport != null){
            const undoableEdit: javax.swing.undo.UndoableEdit = new DimensionLineController.DimensionLineCreationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), basePlanLocked, allLevelsSelection, dimensionLine);
            this.undoSupport.postEdit(undoableEdit);
        }
    }

    /**
     * Adds dimension line to home and selects it.
     * @param {Home} home
     * @param {DimensionLine} dimensionLine
     * @param {boolean} addToHome
     * @private
     */
    static doAddAndSelectDimensionLine(home: Home, dimensionLine: DimensionLine, addToHome: boolean) {
        if (addToHome){
            home.addDimensionLine(dimensionLine);
        }
        home.setBasePlanLocked(false);
        home.setSelectedItems(/* asList */[dimensionLine].slice(0));
        home.setAllLevelsSelection(false);
    }

    /**
     * Deletes dimensionLine from home.
     * @param {Home} home
     * @param {DimensionLine} dimensionLine
     * @param {boolean} basePlanLocked
     * @private
     */
    static doDeleteDimensionLine(home: Home, dimensionLine: DimensionLine, basePlanLocked: boolean) {
        home.deleteDimensionLine(dimensionLine);
        home.setBasePlanLocked(basePlanLocked);
    }

    /**
     * Controls the modification of selected dimension lines in edited home.
     */
    public modifyDimensionLines() {
        const oldSelection: Array<Selectable> = this.home.getSelectedItems();
        const selectedDimensionLines: Array<DimensionLine> = Home.getDimensionLinesSubList(oldSelection);
        if (!/* isEmpty */(selectedDimensionLines.length == 0)){
            const xStart: number = this.getXStart();
            const yStart: number = this.getYStart();
            const elevationStart: number = this.getElevationStart();
            const xEnd: number = this.getXEnd();
            const yEnd: number = this.getYEnd();
            const elevationEnd: number = this.getElevationEnd();
            const offset: number = this.getOffset();
            const lengthFontSize: number = this.getLengthFontSize();
            const color: number = this.getColor();
            const visibleIn3D: boolean = this.isVisibleIn3D();
            const pitch: number = this.getPitch();
            const modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(/* size */(<number>selectedDimensionLines.length));
            for(let i: number = 0; i < modifiedDimensionLines.length; i++) {{
                modifiedDimensionLines[i] = new DimensionLineController.ModifiedDimensionLine(/* get */selectedDimensionLines[i]);
            };}
            const defaultStyle: TextStyle = this.preferences.getDefaultTextStyle(DimensionLine);
            DimensionLineController.doModifyDimensionLines(modifiedDimensionLines, xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset, lengthFontSize, defaultStyle, color, visibleIn3D, pitch);
            if (this.undoSupport != null){
                const undoableEdit: javax.swing.undo.UndoableEdit = new DimensionLineController.DimensionLinesModificationUndoableEdit(this.home, this.preferences, /* toArray */oldSelection.slice(0), modifiedDimensionLines, xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset, lengthFontSize, defaultStyle, color, visibleIn3D, pitch);
                this.undoSupport.postEdit(undoableEdit);
            }
        }
    }

    /**
     * Modifies dimension lines properties with the values in parameter.
     * @param {com.eteks.sweethome3d.viewcontroller.DimensionLineController.ModifiedDimensionLine[]} modifiedDimensionLines
     * @param {number} xStart
     * @param {number} yStart
     * @param {number} elevationStart
     * @param {number} xEnd
     * @param {number} yEnd
     * @param {number} elevationEnd
     * @param {number} offset
     * @param {number} lengthFontSize
     * @param {TextStyle} defaultStyle
     * @param {number} color
     * @param {boolean} visibleIn3D
     * @param {number} pitch
     * @private
     */
    static doModifyDimensionLines(modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[], xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number, offset: number, lengthFontSize: number, defaultStyle: TextStyle, color: number, visibleIn3D: boolean, pitch: number) {
        for(let index = 0; index < modifiedDimensionLines.length; index++) {
            let modifiedDimensionLine = modifiedDimensionLines[index];
            {
                const dimensionLine: DimensionLine = modifiedDimensionLine.getDimensionLine();
                if (xStart != null){
                    dimensionLine.setXStart(xStart);
                }
                if (yStart != null){
                    dimensionLine.setYStart(yStart);
                }
                if (elevationStart != null){
                    if (elevationEnd == null){
                        if (dimensionLine.isElevationDimensionLine()){
                            dimensionLine.setElevationEnd(Math.fround(elevationStart + dimensionLine.getElevationEnd()) - dimensionLine.getElevationStart()); // two float operations (defect 377)
                        } else {
                            dimensionLine.setElevationEnd(elevationStart);
                        }
                    }
                    dimensionLine.setElevationStart(elevationStart);
                }
                if (xEnd != null){
                    dimensionLine.setXEnd(xEnd);
                }
                if (yEnd != null){
                    dimensionLine.setYEnd(yEnd);
                }
                if (elevationEnd != null){
                    dimensionLine.setElevationEnd(elevationEnd);
                }
                if (offset != null){
                    dimensionLine.setOffset(offset);
                }
                if (lengthFontSize != null){
                    dimensionLine.setLengthStyle(dimensionLine.getLengthStyle() != null ? dimensionLine.getLengthStyle().deriveStyleWithFontSize(lengthFontSize) : defaultStyle.deriveStyleWithFontSize(lengthFontSize));
                }
                if (color != null){
                    dimensionLine.setColor(color);
                }
                if (visibleIn3D != null){
                    dimensionLine.setVisibleIn3D(visibleIn3D);
                }
                if (pitch != null){
                    dimensionLine.setPitch(pitch);
                }
            }
        }
    }

    /**
     * Restores dimension line properties from the values stored in <code>modifiedDimensionLines</code>.
     * @param {com.eteks.sweethome3d.viewcontroller.DimensionLineController.ModifiedDimensionLine[]} modifiedDimensionLines
     * @private
     */
    static undoModifyDimensionLines(modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[]) {
        for(let index = 0; index < modifiedDimensionLines.length; index++) {
            let modifiedDimensionLine = modifiedDimensionLines[index];
            {
                modifiedDimensionLine.reset();
            }
        }
    }
}
DimensionLineController["__class"] = "com.eteks.sweethome3d.viewcontroller.DimensionLineController";
DimensionLineController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace DimensionLineController {

    /**
     * The possible values for {@linkplain #getOrientation() dimension line type}.
     * @enum
     * @property {DimensionLineController.DimensionLineOrientation} PLAN
     * @property {DimensionLineController.DimensionLineOrientation} ELEVATION
     * @property {DimensionLineController.DimensionLineOrientation} DIAGONAL
     * @class
     */
    export enum DimensionLineOrientation {
        PLAN, ELEVATION, DIAGONAL
    }

    /**
     * Undoable edit for dimension line creation. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class DimensionLineCreationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        oldBasePlanLocked: boolean;

        oldAllLevelsSelection: boolean;

        dimensionLine: DimensionLine;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], oldBasePlanLocked: boolean, oldAllLevelsSelection: boolean, dimensionLine: DimensionLine) {
            super(preferences, DimensionLineController, "undoCreateDimensionLineName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.oldBasePlanLocked === undefined) { this.oldBasePlanLocked = false; }
            if (this.oldAllLevelsSelection === undefined) { this.oldAllLevelsSelection = false; }
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.dimensionLine = dimensionLine;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            DimensionLineController.doDeleteDimensionLine(this.home, this.dimensionLine, this.oldBasePlanLocked);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            DimensionLineController.doAddAndSelectDimensionLine(this.home, this.dimensionLine, true);
        }
    }
    DimensionLineCreationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.DimensionLineCreationUndoableEdit";
    DimensionLineCreationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Undoable edit for dimension lines modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class DimensionLinesModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldSelection: Selectable[];

        modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[];

        xStart: number;

        yStart: number;

        elevationStart: number;

        xEnd: number;

        yEnd: number;

        elevationEnd: number;

        offset: number;

        lengthFontSize: number;

        defaultStyle: TextStyle;

        color: number;

        visibleIn3D: boolean;

        pitch: number;

        constructor(home: Home, preferences: any, oldSelection: Selectable[], modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[], xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number, offset: number, lengthFontSize: number, defaultStyle: TextStyle, color: number, visibleIn3D: boolean, pitch: number) {
            super(preferences, DimensionLineController, "undoModifyDimensionLinesName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldSelection === undefined) { this.oldSelection = null; }
            if (this.modifiedDimensionLines === undefined) { this.modifiedDimensionLines = null; }
            if (this.xStart === undefined) { this.xStart = null; }
            if (this.yStart === undefined) { this.yStart = null; }
            if (this.elevationStart === undefined) { this.elevationStart = null; }
            if (this.xEnd === undefined) { this.xEnd = null; }
            if (this.yEnd === undefined) { this.yEnd = null; }
            if (this.elevationEnd === undefined) { this.elevationEnd = null; }
            if (this.offset === undefined) { this.offset = null; }
            if (this.lengthFontSize === undefined) { this.lengthFontSize = null; }
            if (this.defaultStyle === undefined) { this.defaultStyle = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.visibleIn3D === undefined) { this.visibleIn3D = null; }
            if (this.pitch === undefined) { this.pitch = null; }
            this.home = home;
            this.oldSelection = oldSelection;
            this.modifiedDimensionLines = modifiedDimensionLines;
            this.xStart = xStart;
            this.yStart = yStart;
            this.elevationStart = elevationStart;
            this.xEnd = xEnd;
            this.yEnd = yEnd;
            this.elevationEnd = elevationEnd;
            this.offset = offset;
            this.lengthFontSize = lengthFontSize;
            this.defaultStyle = defaultStyle;
            this.color = color;
            this.visibleIn3D = visibleIn3D;
            this.pitch = pitch;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            DimensionLineController.undoModifyDimensionLines(this.modifiedDimensionLines);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            DimensionLineController.doModifyDimensionLines(this.modifiedDimensionLines, this.xStart, this.yStart, this.elevationStart, this.xEnd, this.yEnd, this.elevationEnd, this.offset, this.lengthFontSize, this.defaultStyle, this.color, this.visibleIn3D, this.pitch);
            this.home.setSelectedItems(/* asList */this.oldSelection.slice(0));
        }
    }
    DimensionLinesModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.DimensionLinesModificationUndoableEdit";
    DimensionLinesModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];



    /**
     * Stores the current properties values of a modified dimension line.
     * @param {DimensionLine} dimensionLine
     * @class
     */
    export class ModifiedDimensionLine {
        dimensionLine: DimensionLine;

        xStart: number;

        yStart: number;

        elevationStart: number;

        xEnd: number;

        yEnd: number;

        elevationEnd: number;

        offset: number;

        lengthStyle: TextStyle;

        color: number;

        visibleIn3D: boolean;

        pitch: number;

        public constructor(dimensionLine: DimensionLine) {
            if (this.dimensionLine === undefined) { this.dimensionLine = null; }
            if (this.xStart === undefined) { this.xStart = 0; }
            if (this.yStart === undefined) { this.yStart = 0; }
            if (this.elevationStart === undefined) { this.elevationStart = 0; }
            if (this.xEnd === undefined) { this.xEnd = 0; }
            if (this.yEnd === undefined) { this.yEnd = 0; }
            if (this.elevationEnd === undefined) { this.elevationEnd = 0; }
            if (this.offset === undefined) { this.offset = 0; }
            if (this.lengthStyle === undefined) { this.lengthStyle = null; }
            if (this.color === undefined) { this.color = null; }
            if (this.visibleIn3D === undefined) { this.visibleIn3D = false; }
            if (this.pitch === undefined) { this.pitch = 0; }
            this.dimensionLine = dimensionLine;
            this.xStart = dimensionLine.getXStart();
            this.yStart = dimensionLine.getYStart();
            this.elevationStart = dimensionLine.getElevationStart();
            this.xEnd = dimensionLine.getXEnd();
            this.yEnd = dimensionLine.getYEnd();
            this.elevationEnd = dimensionLine.getElevationEnd();
            this.offset = dimensionLine.getOffset();
            this.lengthStyle = dimensionLine.getLengthStyle();
            this.color = dimensionLine.getColor();
            this.visibleIn3D = dimensionLine.isVisibleIn3D();
            this.pitch = dimensionLine.getPitch();
        }

        public getDimensionLine(): DimensionLine {
            return this.dimensionLine;
        }

        public reset() {
            this.dimensionLine.setXStart(this.xStart);
            this.dimensionLine.setYStart(this.yStart);
            this.dimensionLine.setElevationStart(this.elevationStart);
            this.dimensionLine.setXEnd(this.xEnd);
            this.dimensionLine.setYEnd(this.yEnd);
            this.dimensionLine.setElevationEnd(this.elevationEnd);
            this.dimensionLine.setOffset(this.offset);
            this.dimensionLine.setLengthStyle(this.lengthStyle);
            this.dimensionLine.setColor(this.color);
            this.dimensionLine.setVisibleIn3D(this.visibleIn3D);
            this.dimensionLine.setPitch(this.pitch);
        }
    }
    ModifiedDimensionLine["__class"] = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.ModifiedDimensionLine";

}


