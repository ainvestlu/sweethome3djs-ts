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
 * A MVC controller for dimension line view.
 * @author Emmanuel Puybaret
 */
class DimensionLineController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.DimensionLineController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private dimensionLineView: DialogView | null = null;

    private readonly dimensionLineModification: boolean;

    private editableDistance: boolean = false;

    private xStart: number | null = null;

    private yStart: number | null = null;

    private elevationStart: number | null = null;

    private xEnd: number | null = null;

    private yEnd: number | null = null;

    private elevationEnd: number | null = null;

    private distanceToEndPoint: number | null = null;

    private orientation: DimensionLineController.DimensionLineOrientation | null = null;

    private offset: number | null = null;

    private lengthFontSize: number | null = null;

    private color: number | null = null;

    private visibleIn3D: boolean | null = null;

    private pitch: number | null = null;

    /** @java DimensionLineController(com.eteks.sweethome3d.model.Home,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,javax.swing.undo.UndoableEditSupport) */
    public constructor(...args: DimensionLineController.ModificationArguments);
    /** @java DimensionLineController(com.eteks.sweethome3d.model.Home,float,float,com.eteks.sweethome3d.model.UserPreferences,com.eteks.sweethome3d.viewcontroller.ViewFactory,javax.swing.undo.UndoableEditSupport) */
    public constructor(...args: DimensionLineController.CreationArguments);
    public constructor(...args: DimensionLineController.Arguments) {
        // form 2 (docs/AUDIT.md): the shape of 4 arguments edits the selected dimension lines, the one of 6 creates a line at a point
        if (args.length === 4) {
            // Creates the controller of dimension line view with undo support (DLC:80-92)
            const [home, preferences, viewFactory, undoSupport] = args;
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.dimensionLineModification = true;
            this.updateProperties();
        } else {
            // Creates the controller of dimension line creation with undo support (DLC:97-121)
            const [home, x, y, preferences, viewFactory, undoSupport] = args;
            this.home = home;
            this.preferences = preferences;
            this.viewFactory = viewFactory;
            this.undoSupport = undoSupport;
            this.propertyChangeSupport = new PropertyChangeSupport(this);
            this.dimensionLineModification = false;

            this.xStart = this.xEnd = Math.fround(x); // Java's float parameters (ruling T6-4, defect 373)
            this.yStart = this.yEnd = Math.fround(y);
            this.editableDistance = true;
            this.elevationStart = 0;
            this.elevationEnd = this.distanceToEndPoint = home.getWallHeight();
            this.offset = 20;
            this.orientation = DimensionLineController.DimensionLineOrientation.ELEVATION;
            this.lengthFontSize = preferences.getDefaultTextStyle(DimensionLine).getFontSize();
            this.visibleIn3D = true;
            this.pitch = Math.fround(-Math.PI / 2); // (float)(-Math.PI / 2) (defect 372)
        }
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.dimensionLineView == null) {
            this.dimensionLineView = this.viewFactory.createDimensionLineView(this.dimensionLineModification, this.preferences, this);
        }
        return this.dimensionLineView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: DimensionLineController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.DimensionLineController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: DimensionLineController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.DimensionLineController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates edited properties from selected dimension lines in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedDimensionLines = Home.getDimensionLinesSubList(this.home.getSelectedItems());
        if (selectedDimensionLines.length === 0) {
            this.setXStart(null); // Nothing to edit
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
            // Search the common xStart value among dimension lines
            const firstDimensionLine = selectedDimensionLines[0];
            let xStart: number | null = firstDimensionLine.getXStart();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(xStart, selectedDimensionLines[i].getXStart())) { // Float.equals (defect 375)
                    xStart = null;
                    break;
                }
            }
            this.setXStart(xStart);

            // Search the common yStart value among dimension lines
            let yStart: number | null = firstDimensionLine.getYStart();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(yStart, selectedDimensionLines[i].getYStart())) {
                    yStart = null;
                    break;
                }
            }
            this.setYStart(yStart);

            // Search the common elevationStart value among dimension lines
            let elevationStart: number | null = firstDimensionLine.getElevationStart();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(elevationStart, selectedDimensionLines[i].getElevationStart())) {
                    elevationStart = null;
                    break;
                }
            }
            this.setElevationStart(elevationStart);

            // Search the common xEnd value among dimension lines
            let xEnd: number | null = firstDimensionLine.getXEnd();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(xEnd, selectedDimensionLines[i].getXEnd())) {
                    xEnd = null;
                    break;
                }
            }
            this.setXEnd(xEnd);

            // Search the common yEnd value among dimension lines
            let yEnd: number | null = firstDimensionLine.getYEnd();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(yEnd, selectedDimensionLines[i].getYEnd())) {
                    yEnd = null;
                    break;
                }
            }
            this.setYEnd(yEnd);

            // Search the common elevationEnd value among dimension lines
            let elevationEnd: number | null = firstDimensionLine.getElevationEnd();
            const elevationDimensionLine = firstDimensionLine.isElevationDimensionLine();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(elevationEnd, selectedDimensionLines[i].getElevationEnd())
                    || elevationDimensionLine !== selectedDimensionLines[i].isElevationDimensionLine()) {
                    elevationEnd = null;
                    break;
                }
            }
            this.setElevationEnd(elevationEnd);

            this.setEditableDistance(this.getXStart() != null
                && this.getYStart() != null
                && this.getElevationStart() != null
                && this.getXEnd() != null
                && this.getYEnd() != null
                && this.getElevationEnd() != null);

            // Search the common orientation among dimension lines
            let orientation: DimensionLineController.DimensionLineOrientation | null = null;
            if (firstDimensionLine.isElevationDimensionLine()) {
                orientation = DimensionLineController.DimensionLineOrientation.ELEVATION;
            } else if (firstDimensionLine.getElevationStart() === firstDimensionLine.getElevationEnd()) {
                orientation = DimensionLineController.DimensionLineOrientation.PLAN;
            }
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                const dimensionLine = selectedDimensionLines[i];
                if (dimensionLine.isElevationDimensionLine() && orientation !== DimensionLineController.DimensionLineOrientation.ELEVATION
                    || dimensionLine.getElevationStart() === dimensionLine.getElevationEnd()
                        && orientation !== DimensionLineController.DimensionLineOrientation.PLAN) {
                    orientation = null;
                    break;
                }
            }
            this.setOrientation(orientation, false);

            // Search the common offset value among dimension lines
            let offset: number | null = firstDimensionLine.getOffset();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(offset, selectedDimensionLines[i].getOffset())) {
                    offset = null;
                    break;
                }
            }
            this.setOffset(offset);

            // Search the common dont size value among dimension lines
            const defaultFontSize = this.preferences.getDefaultTextStyle(DimensionLine).getFontSize();
            const firstLengthStyle = firstDimensionLine.getLengthStyle();
            let fontSize: number | null = firstLengthStyle != null ? firstLengthStyle.getFontSize() : defaultFontSize;
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                const lengthStyle = selectedDimensionLines[i].getLengthStyle();
                if (!Object.is(fontSize, lengthStyle != null ? lengthStyle.getFontSize() : defaultFontSize)) {
                    fontSize = null;
                    break;
                }
            }
            this.setLengthFontSize(fontSize);

            // Search the common color among dimension lines
            let color = firstDimensionLine.getColor();
            if (color != null) {
                for (let i = 1; i < selectedDimensionLines.length; i++) {
                    if (color !== selectedDimensionLines[i].getColor()) {
                        color = null;
                        break;
                    }
                }
            }
            this.setColor(color);

            let visibleIn3D: boolean | null = firstDimensionLine.isVisibleIn3D();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (visibleIn3D !== selectedDimensionLines[i].isVisibleIn3D()) {
                    visibleIn3D = null;
                    break;
                }
            }
            this.setVisibleIn3D(visibleIn3D);

            // Search the common pitch value among dimension lines
            let pitch: number | null = firstDimensionLine.getPitch();
            for (let i = 1; i < selectedDimensionLines.length; i++) {
                if (!Object.is(pitch, selectedDimensionLines[i].getPitch())) {
                    pitch = null;
                    break;
                }
            }
            this.setPitch(pitch);
        }
    }

    /** Sets the edited abscissa of the start point, a Java <code>Float</code> (defect 374, ruling V2-T5-1); the end point follows an ELEVATION line. */
    public setXStart(xStart: number | null, updateXEnd: boolean = true, fresh: boolean = false): void {
        if (xStart != null) {
            xStart = Math.fround(xStart);
        }
        if ((fresh && xStart != null) || !Object.is(xStart, this.xStart)) {
            const oldXStart = this.xStart;
            this.xStart = xStart;
            this.propertyChangeSupport.firePropertyChange("X_START", oldXStart, xStart);
            if (updateXEnd
                && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                this.setXEnd(xStart, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited abscissa of the start point. */
    public getXStart(): number | null {
        return this.xStart;
    }

    /** Sets the edited ordinate of the start point (defect 374). */
    public setYStart(yStart: number | null, updateYEnd: boolean = true, fresh: boolean = false): void {
        if (yStart != null) {
            yStart = Math.fround(yStart);
        }
        if ((fresh && yStart != null) || !Object.is(yStart, this.yStart)) {
            const oldYStart = this.yStart;
            this.yStart = yStart;
            this.propertyChangeSupport.firePropertyChange("Y_START", oldYStart, yStart);
            if (updateYEnd
                && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                this.setYEnd(yStart, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited ordinate of the start point. */
    public getYStart(): number | null {
        return this.yStart;
    }

    /** Sets the edited elevation of the start point (defect 374). */
    public setElevationStart(elevationStart: number | null, updateElevationEnd: boolean = true, fresh: boolean = false): void {
        if (elevationStart != null) {
            elevationStart = Math.fround(elevationStart);
        }
        if ((fresh && elevationStart != null) || !Object.is(elevationStart, this.elevationStart)) {
            const oldElevationStart = this.elevationStart;
            this.elevationStart = elevationStart;
            this.propertyChangeSupport.firePropertyChange("ELEVATION_START", oldElevationStart, elevationStart);
            if (updateElevationEnd
                && this.orientation === DimensionLineController.DimensionLineOrientation.PLAN) {
                this.setElevationEnd(elevationStart, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited elevation of the start point. */
    public getElevationStart(): number | null {
        return this.elevationStart;
    }

    /** Sets the edited abscissa of the end point (defect 374). */
    public setXEnd(xEnd: number | null, updateXStart: boolean = true, fresh: boolean = false): void {
        if (xEnd != null) {
            xEnd = Math.fround(xEnd);
        }
        if ((fresh && xEnd != null) || !Object.is(xEnd, this.xEnd)) {
            const oldXEnd = this.xEnd;
            this.xEnd = xEnd;
            this.propertyChangeSupport.firePropertyChange("X_END", oldXEnd, xEnd);
            if (updateXStart
                && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                this.setXStart(xEnd, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited abscissa of the end point. */
    public getXEnd(): number | null {
        return this.xEnd;
    }

    /** Sets the edited ordinate of the end point (defect 374). */
    public setYEnd(yEnd: number | null, updateYStart: boolean = true, fresh: boolean = false): void {
        if (yEnd != null) {
            yEnd = Math.fround(yEnd);
        }
        if ((fresh && yEnd != null) || !Object.is(yEnd, this.yEnd)) {
            const oldYEnd = this.yEnd;
            this.yEnd = yEnd;
            this.propertyChangeSupport.firePropertyChange("Y_END", oldYEnd, yEnd);
            if (updateYStart
                && this.orientation === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                this.setYStart(yEnd, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited ordinate of the end point. */
    public getYEnd(): number | null {
        return this.yEnd;
    }

    /** Sets the edited elevation of the end point (defect 374). */
    public setElevationEnd(elevationEnd: number | null, updateElevationStart: boolean = true, fresh: boolean = false): void {
        if (elevationEnd != null) {
            elevationEnd = Math.fround(elevationEnd);
        }
        if ((fresh && elevationEnd != null) || !Object.is(elevationEnd, this.elevationEnd)) {
            const oldElevationEnd = this.elevationEnd;
            this.elevationEnd = elevationEnd;
            this.propertyChangeSupport.firePropertyChange("ELEVATION_END", oldElevationEnd, elevationEnd);
            if (updateElevationStart
                && this.orientation === DimensionLineController.DimensionLineOrientation.PLAN) {
                this.setElevationStart(elevationEnd, false, true);  // Java passes the box just set, which is not the held one (defect 380)
            } else {
                this.updateDistanceToEndPoint();
            }
        }
    }

    /** Returns the edited elevation of the end point. */
    public getElevationEnd(): number | null {
        return this.elevationEnd;
    }

    /** Updates the edited distance to end point after its coordinates change. */
    private updateDistanceToEndPoint(): void {
        const xStart = this.getXStart();
        const yStart = this.getYStart();
        const elevationStart = this.getElevationStart();
        const xEnd = this.getXEnd();
        const yEnd = this.getYEnd();
        const elevationEnd = this.getElevationEnd();
        if (xStart != null && yStart != null && elevationStart != null
            && xEnd != null && yEnd != null && elevationEnd != null) {
            const dimensionLine = new DimensionLine(xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, 0);
            this.setDistanceToEndPoint(dimensionLine.getLength(), false);
        } else {
            this.setDistanceToEndPoint(null, false);
        }
    }

    /**
     * Sets the edited distance to end point, a Java <code>Float</code> (defect 374), and updates the coordinates of the end point if
     * <code>updateEndPoint</code> is <code>true</code>.
     */
    public setDistanceToEndPoint(distanceToEndPoint: number | null, updateEndPoint: boolean = true): void {
        if (distanceToEndPoint != null) {
            distanceToEndPoint = Math.fround(distanceToEndPoint);
        }
        if (!Object.is(distanceToEndPoint, this.distanceToEndPoint)) {
            const oldDistance = this.distanceToEndPoint;
            this.distanceToEndPoint = distanceToEndPoint;
            this.propertyChangeSupport.firePropertyChange("DISTANCE_TO_END_POINT", oldDistance, distanceToEndPoint);

            if (updateEndPoint) {
                const xStart = this.getXStart();
                const yStart = this.getYStart();
                const elevationStart = this.getElevationStart();
                const xEnd = this.getXEnd();
                const yEnd = this.getYEnd();
                const elevationEnd = this.getElevationEnd();
                if (xStart != null && yStart != null && elevationStart != null
                    && xEnd != null && yEnd != null && elevationEnd != null && distanceToEndPoint != null) {
                    // the differences are float operations (defect 377)
                    const dimensionLinePlanAngle = Math.atan2(Math.fround(yStart - yEnd), Math.fround(xEnd - xStart));
                    const dimensionLineVerticalAngle = Math.atan2(Math.fround(elevationEnd - elevationStart), Math.fround(xEnd - xStart));
                    this.setXEnd(xStart + distanceToEndPoint * Math.cos(dimensionLinePlanAngle) * Math.cos(dimensionLineVerticalAngle), true, true);
                    this.setYEnd(yStart - distanceToEndPoint * Math.sin(dimensionLinePlanAngle) * Math.cos(dimensionLineVerticalAngle), true, true);
                    this.setElevationEnd(elevationStart + distanceToEndPoint * Math.sin(dimensionLineVerticalAngle), true, true);
                } else {
                    this.setXEnd(null);
                    this.setYEnd(null);
                    this.setElevationEnd(null);
                }
            }
        }
    }

    /** Returns the edited distance to end point. */
    public getDistanceToEndPoint(): number | null {
        return this.distanceToEndPoint;
    }

    /**
     * Returns <code>value</code> as Java unboxes a <code>Float</code>: a null one throws the <code>NullPointerException</code> OpenJDK 21 gives,
     * <code>because</code> being what its message names (the field, the local or the call).
     */
    private static unboxed(value: number | null, because: string): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because ' + because + ' is null');
        }
        return value;
    }

    /** Sets the edited orientation, and the end point and the pitch of the line when <code>updateEndPointAndPitch</code> is <code>true</code>. */
    public setOrientation(orientation: DimensionLineController.DimensionLineOrientation | null, updateEndPointAndPitch: boolean = true): void {
        if (orientation !== this.orientation) {
            const oldOrientation = this.orientation;
            this.orientation = orientation;
            this.propertyChangeSupport.firePropertyChange("ORIENTATION", oldOrientation, orientation);

            if (updateEndPointAndPitch) {
                if (orientation === DimensionLineController.DimensionLineOrientation.PLAN) {
                    // Java unboxes the pitch (defect 378) and compares floats (defect 372)
                    const pitch = DimensionLineController.unboxed(this.pitch, '"this.pitch"');
                    if (pitch !== 0 && pitch !== Math.fround(Math.PI / 2)) {
                        this.setPitch(0);
                    }
                }
                if (this.distanceToEndPoint != null) {
                    const distanceToEndPoint = this.distanceToEndPoint;
                    const xStart = this.getXStart();
                    const yStart = this.getYStart();
                    const elevationStart = this.getElevationStart();
                    if (orientation === DimensionLineController.DimensionLineOrientation.PLAN) {
                        this.setElevationEnd(elevationStart, false);
                        this.setYEnd(yStart, false);
                        this.setXEnd(DimensionLineController.unboxed(xStart, '"xStart"') + distanceToEndPoint, false, true);
                    } else if (orientation === DimensionLineController.DimensionLineOrientation.ELEVATION) {
                        this.setXEnd(xStart, false);
                        this.setYEnd(yStart, false);
                        this.setElevationEnd(DimensionLineController.unboxed(elevationStart, '"elevationStart"') + distanceToEndPoint, false, true);
                    }
                }
            }
        }
    }

    /** Returns the edited orientation. */
    public getOrientation(): DimensionLineController.DimensionLineOrientation | null {
        return this.orientation;
    }

    /** Sets whether the distance can be be edited or not. */
    public setEditableDistance(editableDistance: boolean): void {
        if (editableDistance !== this.editableDistance) {
            this.editableDistance = editableDistance;
            this.propertyChangeSupport.firePropertyChange("EDITABLE_DISTANCE", !editableDistance, editableDistance);
        }
    }

    /** Returns whether the distance can be be edited or not. */
    public isEditableDistance(): boolean {
        return this.editableDistance;
    }

    /** Sets the edited offset, a Java <code>Float</code> (defect 374). */
    public setOffset(offset: number | null): void {
        if (offset != null) {
            offset = Math.fround(offset);
        }
        if (!Object.is(offset, this.offset)) {
            const oldOffset = this.offset;
            this.offset = offset;
            this.propertyChangeSupport.firePropertyChange("OFFSET", oldOffset, offset);
        }
    }

    /** Returns the edited offset. */
    public getOffset(): number | null {
        return this.offset;
    }

    /** Sets the edited font size, a Java <code>Float</code> (defect 374). */
    public setLengthFontSize(lengthFontSize: number | null): void {
        if (lengthFontSize != null) {
            lengthFontSize = Math.fround(lengthFontSize);
        }
        if (!Object.is(lengthFontSize, this.lengthFontSize)) {
            const oldLengthFontSize = this.lengthFontSize;
            this.lengthFontSize = lengthFontSize;
            this.propertyChangeSupport.firePropertyChange("LENGTH_FONT_SIZE", oldLengthFontSize, lengthFontSize);
        }
    }

    /** Returns the edited font size. */
    public getLengthFontSize(): number | null {
        return this.lengthFontSize;
    }

    /** Sets the edited color. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.propertyChangeSupport.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the edited color. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets whether all edited dimension lines are viewed in 3D. */
    public setVisibleIn3D(visibleIn3D: boolean | null): void {
        if (visibleIn3D !== this.visibleIn3D) {
            const oldVisibleIn3D = this.visibleIn3D;
            this.visibleIn3D = visibleIn3D;
            this.propertyChangeSupport.firePropertyChange("VISIBLE_IN_3D", oldVisibleIn3D, visibleIn3D);
        }
    }

    /**
     * Returns <code>true</code> if all edited dimension lines are viewed in 3D,
     * or <code>false</code> if no dimension line is viewed in 3D, <code>null</code> if they differ.
     */
    public isVisibleIn3D(): boolean | null {
        return this.visibleIn3D;
    }

    /** Sets the edited pitch angle, a Java <code>Float</code> (defect 374). */
    public setPitch(pitch: number | null): void {
        if (pitch != null) {
            pitch = Math.fround(pitch);
        }
        if (!Object.is(pitch, this.pitch)) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.propertyChangeSupport.firePropertyChange("PITCH", oldPitch, pitch);
        }
    }

    /** Returns the edited pitch. */
    public getPitch(): number | null {
        return this.pitch;
    }

    /**
     * Returns a new dimension line instance added to home (Java's protected <code>createDimensionLine(float, float, float, float, float,
     * float, float)</code>, public here: both shapes are one overloaded method, ruling V2-T5-3), or controls the creation of a dimension line from
     * the edited values with no argument (DLC:715-748).
     * @java createDimensionLine(float,float,float,float,float,float,float)
     */
    public createDimensionLine(xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number,
                               offset: number): DimensionLine;
    /** @java createDimensionLine() */
    public createDimensionLine(): void;
    public createDimensionLine(...args: [xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number,
        offset: number] | []): DimensionLine | void {
        if (args.length === 7) {
            // the line is made of the edited values whatever the arguments, as Java does (DLC:717-718)
            const dimensionLine = new DimensionLine(DimensionLineController.unboxedGetter(this.getXStart(), "getXStart"),
                DimensionLineController.unboxedGetter(this.getYStart(), "getYStart"),
                DimensionLineController.unboxedGetter(this.getElevationStart(), "getElevationStart"),
                DimensionLineController.unboxedGetter(this.getXEnd(), "getXEnd"),
                DimensionLineController.unboxedGetter(this.getYEnd(), "getYEnd"),
                DimensionLineController.unboxedGetter(this.getElevationEnd(), "getElevationEnd"),
                DimensionLineController.unboxedGetter(this.getOffset(), "getOffset"));
            this.home.addDimensionLine(dimensionLine);
            return dimensionLine;
        } else {
            // Apply modification
            const oldSelection = this.home.getSelectedItems();
            const basePlanLocked = this.home.isBasePlanLocked();
            const allLevelsSelection = this.home.isAllLevelsSelection();
            // Java unboxes the seven Floats, in this order, to call the method of floats (defect 378)
            const dimensionLine = this.createDimensionLine(DimensionLineController.unboxedGetter(this.getXStart(), "getXStart"),
                DimensionLineController.unboxedGetter(this.getYStart(), "getYStart"),
                DimensionLineController.unboxedGetter(this.getElevationStart(), "getElevationStart"),
                DimensionLineController.unboxedGetter(this.getXEnd(), "getXEnd"),
                DimensionLineController.unboxedGetter(this.getYEnd(), "getYEnd"),
                DimensionLineController.unboxedGetter(this.getElevationEnd(), "getElevationEnd"),
                DimensionLineController.unboxedGetter(this.getOffset(), "getOffset"));
            const fontSize = this.getLengthFontSize();
            if (fontSize != null) {
                const style = this.preferences.getDefaultTextStyle(DimensionLine).deriveStyleWithFontSize(fontSize);
                dimensionLine.setLengthStyle(style);
            }
            dimensionLine.setColor(this.getColor());
            const visibleIn3D = this.isVisibleIn3D();
            if (visibleIn3D == null) {
                throw new TypeError('Cannot invoke "java.lang.Boolean.booleanValue()" because the return value of '
                    + '"com.eteks.sweethome3d.viewcontroller.DimensionLineController.isVisibleIn3D()" is null'); // Java unboxes the Boolean (defect 378)
            }
            dimensionLine.setVisibleIn3D(visibleIn3D);
            dimensionLine.setPitch(DimensionLineController.unboxedGetter(this.getPitch(), "getPitch"));
            DimensionLineController.doAddAndSelectDimensionLine(this.home, dimensionLine, false);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new DimensionLineController.DimensionLineCreationUndoableEdit(
                    this.home, this.preferences, oldSelection.slice(0),
                    basePlanLocked, allLevelsSelection, dimensionLine));
            }
        }
    }

    /** Returns <code>value</code>, the answer of the getter <code>getter</code> of this class, as Java unboxes it (defect 378). */
    private static unboxedGetter(value: number | null, getter: string): number {
        return DimensionLineController.unboxed(value, 'the return value of "com.eteks.sweethome3d.viewcontroller.DimensionLineController.' + getter + '()"');
    }

    /** Adds dimension line to home and selects it; public (Java's private static) because the undoable edit calls it. */
    public static doAddAndSelectDimensionLine(home: Home, dimensionLine: DimensionLine, addToHome: boolean): void {
        if (addToHome) {
            home.addDimensionLine(dimensionLine);
        }
        home.setBasePlanLocked(false);
        home.setSelectedItems([dimensionLine]);
        home.setAllLevelsSelection(false);
    }

    /** Deletes dimensionLine from home; public (Java's private static) because the undoable edit calls it. */
    public static doDeleteDimensionLine(home: Home, dimensionLine: DimensionLine, basePlanLocked: boolean): void {
        home.deleteDimensionLine(dimensionLine);
        home.setBasePlanLocked(basePlanLocked);
    }

    /** Controls the modification of selected dimension lines in edited home. */
    public modifyDimensionLines(): void {
        const oldSelection = this.home.getSelectedItems();
        const selectedDimensionLines = Home.getDimensionLinesSubList(oldSelection);
        if (selectedDimensionLines.length !== 0) {
            const xStart = this.getXStart();
            const yStart = this.getYStart();
            const elevationStart = this.getElevationStart();
            const xEnd = this.getXEnd();
            const yEnd = this.getYEnd();
            const elevationEnd = this.getElevationEnd();
            const offset = this.getOffset();
            const lengthFontSize = this.getLengthFontSize();
            const color = this.getColor();
            const visibleIn3D = this.isVisibleIn3D();
            const pitch = this.getPitch();

            // Create an array of modified dimension lines with their current properties values
            const modifiedDimensionLines = selectedDimensionLines.map((dimensionLine) => new DimensionLineController.ModifiedDimensionLine(dimensionLine));
            // Apply modification
            const defaultStyle = this.preferences.getDefaultTextStyle(DimensionLine);
            DimensionLineController.doModifyDimensionLines(modifiedDimensionLines,
                xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset,
                lengthFontSize, defaultStyle, color, visibleIn3D, pitch);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new DimensionLineController.DimensionLinesModificationUndoableEdit(this.home,
                    this.preferences, oldSelection.slice(0), modifiedDimensionLines,
                    xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset,
                    lengthFontSize, defaultStyle, color, visibleIn3D, pitch));
            }
        }
    }

    /** Modifies dimension lines properties with the values in parameter; public (Java's private static) because the undoable edit calls it. */
    public static doModifyDimensionLines(modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[],
                                         xStart: number | null, yStart: number | null, elevationStart: number | null,
                                         xEnd: number | null, yEnd: number | null, elevationEnd: number | null, offset: number | null,
                                         lengthFontSize: number | null, defaultStyle: TextStyle,
                                         color: number | null, visibleIn3D: boolean | null, pitch: number | null): void {
        for (const modifiedDimensionLine of modifiedDimensionLines) {
            const dimensionLine = modifiedDimensionLine.getDimensionLine();
            if (xStart != null) {
                dimensionLine.setXStart(xStart);
            }
            if (yStart != null) {
                dimensionLine.setYStart(yStart);
            }
            if (elevationStart != null) {
                if (elevationEnd == null) {
                    if (dimensionLine.isElevationDimensionLine()) {
                        // two float operations (defect 377)
                        dimensionLine.setElevationEnd(Math.fround(elevationStart + dimensionLine.getElevationEnd()) - dimensionLine.getElevationStart());
                    } else {
                        dimensionLine.setElevationEnd(elevationStart);
                    }
                }
                dimensionLine.setElevationStart(elevationStart);
            }
            if (xEnd != null) {
                dimensionLine.setXEnd(xEnd);
            }
            if (yEnd != null) {
                dimensionLine.setYEnd(yEnd);
            }
            if (elevationEnd != null) {
                dimensionLine.setElevationEnd(elevationEnd);
            }
            if (offset != null) {
                dimensionLine.setOffset(offset);
            }
            if (lengthFontSize != null) {
                const lengthStyle = dimensionLine.getLengthStyle();
                dimensionLine.setLengthStyle(lengthStyle != null
                    ? lengthStyle.deriveStyleWithFontSize(lengthFontSize)
                    : defaultStyle.deriveStyleWithFontSize(lengthFontSize));
            }
            if (color != null) {
                dimensionLine.setColor(color);
            }
            if (visibleIn3D != null) {
                dimensionLine.setVisibleIn3D(visibleIn3D);
            }
            if (pitch != null) {
                dimensionLine.setPitch(pitch);
            }
        }
    }

    /** Restores dimension line properties from the values stored in <code>modifiedDimensionLines</code>; public (Java's private static) because the undoable edit calls it. */
    public static undoModifyDimensionLines(modifiedDimensionLines: DimensionLineController.ModifiedDimensionLine[]): void {
        for (const modifiedDimensionLine of modifiedDimensionLines) {
            modifiedDimensionLine.reset();
        }
    }
}

namespace DimensionLineController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "X_START" | "Y_START" | "ELEVATION_START" | "X_END" | "Y_END" | "ELEVATION_END" | "DISTANCE_TO_END_POINT" | "ORIENTATION"
        | "EDITABLE_DISTANCE" | "OFFSET" | "LENGTH_FONT_SIZE" | "COLOR" | "VISIBLE_IN_3D" | "PITCH";

    /** The possible values for {@linkplain DimensionLineController#getOrientation() dimension line type}. */
    export enum DimensionLineOrientation {
        PLAN, ELEVATION, DIAGONAL
    }

    /** DLC:80. */
    export type ModificationArguments = [home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** DLC:97. */
    export type CreationArguments = [home: Home, x: number, y: number, preferences: UserPreferences, viewFactory: ViewFactory,
        undoSupport: javax.swing.undo.UndoableEditSupport | null];

    /** The arguments of any of the constructors. */
    export type Arguments = ModificationArguments | CreationArguments;

    /**
     * Undoable edit for dimension line creation. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class DimensionLineCreationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.DimensionLineCreationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly oldBasePlanLocked: boolean;

        private readonly oldAllLevelsSelection: boolean;

        private readonly dimensionLine: DimensionLine;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], oldBasePlanLocked: boolean,
                           oldAllLevelsSelection: boolean, dimensionLine: DimensionLine) {
            super(preferences, DimensionLineController, "undoCreateDimensionLineName");
            this.home = home;
            this.oldSelection = oldSelection;
            this.oldBasePlanLocked = oldBasePlanLocked;
            this.oldAllLevelsSelection = oldAllLevelsSelection;
            this.dimensionLine = dimensionLine;
        }

        public undo(): void {
            super.undo();
            DimensionLineController.doDeleteDimensionLine(this.home, this.dimensionLine, this.oldBasePlanLocked);
            this.home.setSelectedItems(this.oldSelection.slice(0));
            this.home.setAllLevelsSelection(this.oldAllLevelsSelection);
        }

        public redo(): void {
            super.redo();
            DimensionLineController.doAddAndSelectDimensionLine(this.home, this.dimensionLine, true);
        }
    }

    /**
     * Undoable edit for dimension lines modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class DimensionLinesModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.DimensionLinesModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly modifiedDimensionLines: ModifiedDimensionLine[];

        private readonly xStart: number | null;

        private readonly yStart: number | null;

        private readonly elevationStart: number | null;

        private readonly xEnd: number | null;

        private readonly yEnd: number | null;

        private readonly elevationEnd: number | null;

        private readonly offset: number | null;

        private readonly lengthFontSize: number | null;

        private readonly defaultStyle: TextStyle;

        private readonly color: number | null;

        private readonly visibleIn3D: boolean | null;

        private readonly pitch: number | null;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], modifiedDimensionLines: ModifiedDimensionLine[],
                           xStart: number | null, yStart: number | null, elevationStart: number | null,
                           xEnd: number | null, yEnd: number | null, elevationEnd: number | null, offset: number | null,
                           lengthFontSize: number | null, defaultStyle: TextStyle,
                           color: number | null, visibleIn3D: boolean | null, pitch: number | null) {
            super(preferences, DimensionLineController, "undoModifyDimensionLinesName");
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

        public undo(): void {
            super.undo();
            DimensionLineController.undoModifyDimensionLines(this.modifiedDimensionLines);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            DimensionLineController.doModifyDimensionLines(this.modifiedDimensionLines, this.xStart, this.yStart, this.elevationStart,
                this.xEnd, this.yEnd, this.elevationEnd, this.offset,
                this.lengthFontSize, this.defaultStyle, this.color, this.visibleIn3D, this.pitch);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified dimension line. */
    export class ModifiedDimensionLine {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.DimensionLineController.ModifiedDimensionLine";

        private readonly dimensionLine: DimensionLine;

        private readonly xStart: number;

        private readonly yStart: number;

        private readonly elevationStart: number;

        private readonly xEnd: number;

        private readonly yEnd: number;

        private readonly elevationEnd: number;

        private readonly offset: number;

        private readonly lengthStyle: TextStyle | null;

        private readonly color: number | null;

        private readonly visibleIn3D: boolean;

        private readonly pitch: number;

        public constructor(dimensionLine: DimensionLine) {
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

        public reset(): void {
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
}
