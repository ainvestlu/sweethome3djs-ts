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
 * A MVC controller for polyline view.
 * @author Emmanuel Puybaret
 */
class PolylineController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PolylineController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport | null;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private polylineView: DialogView | null = null;

    private thickness: number | null = null;

    private capStyleEditable: boolean = false;

    private capStyle: Polyline.CapStyle | null = null;

    private joinStyle: Polyline.JoinStyle | null = null;

    private joinStyleEditable: boolean = false;

    private dashStyle: Polyline.DashStyle | null = null;

    private dashPattern: number[] | null = null;

    private dashOffset: number | null = null;

    private arrowsStyleEditable: boolean = false;

    private startArrowStyle: Polyline.ArrowStyle | null = null;

    private endArrowStyle: Polyline.ArrowStyle | null = null;

    private color: number | null = null;

    private elevation: number | null = null;

    private elevationEnabled: boolean | null = null;

    /** Creates the controller of polyline view with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, contentManager: ContentManager | null,
                       undoSupport: javax.swing.undo.UndoableEditSupport | null) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.updateProperties();
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        // Create view lazily only once it's needed
        if (this.polylineView == null) {
            this.polylineView = this.viewFactory.createPolylineView(this.preferences, this);
        }
        return this.polylineView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: PolylineController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PolylineController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: PolylineController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PolylineController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Updates edited properties from selected polylines in the home edited by this controller. */
    protected updateProperties(): void {
        const selectedPolylines = Home.getPolylinesSubList(this.home.getSelectedItems());
        if (selectedPolylines.length === 0) {
            this.setThickness(null); // Nothing to edit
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
            // Search the common properties among selected polylines
            const firstPolyline = selectedPolylines[0];

            // Search the common thickness among polylines
            let thickness: number | null = firstPolyline.getThickness();
            for (let i = 1; i < selectedPolylines.length; i++) {
                if (thickness !== selectedPolylines[i].getThickness()) {
                    thickness = null;
                    break;
                }
            }
            this.setThickness(thickness);

            this.capStyleEditable = false;
            for (let i = 0; i < selectedPolylines.length; i++) {
                if (!selectedPolylines[i].isClosedPath()) {
                    this.capStyleEditable = true;
                    break;
                }
            }

            if (this.capStyleEditable) {
                let capStyle: Polyline.CapStyle | null = firstPolyline.getCapStyle();
                if (capStyle != null) {
                    for (let i = 1; i < selectedPolylines.length; i++) {
                        if (capStyle !== selectedPolylines[i].getCapStyle()) {
                            capStyle = null;
                            break;
                        }
                    }
                }
                this.setCapStyle(capStyle);
            } else {
                this.setCapStyle(null);
            }

            this.joinStyleEditable = false;
            for (let i = 0; i < selectedPolylines.length; i++) {
                if (selectedPolylines[i].getPointCount() > 2) {
                    this.joinStyleEditable = true;
                    break;
                }
            }

            if (this.joinStyleEditable) {
                let joinStyle: Polyline.JoinStyle | null = firstPolyline.getJoinStyle();
                if (joinStyle != null) {
                    for (let i = 1; i < selectedPolylines.length; i++) {
                        if (joinStyle !== selectedPolylines[i].getJoinStyle()) {
                            joinStyle = null;
                            break;
                        }
                    }
                }
                this.setJoinStyle(joinStyle);
            } else {
                this.setJoinStyle(null);
            }

            let dashPattern = firstPolyline.getDashPattern();
            if (dashPattern != null) {
                for (let i = 1; i < selectedPolylines.length; i++) {
                    if (!Arrays.equals(dashPattern, selectedPolylines[i].getDashPattern())) {
                        dashPattern = null;
                        break;
                    }
                }
            }
            this.setDashPattern(dashPattern);

            if (dashPattern != null) {
                let dashStyle: Polyline.DashStyle | null = firstPolyline.getDashStyle();
                if (dashStyle != null) {
                    for (let i = 1; i < selectedPolylines.length; i++) {
                        if (dashStyle !== selectedPolylines[i].getDashStyle()) {
                            dashStyle = null;
                            break;
                        }
                    }
                }
                this.setDashStyle(dashStyle);
            } else {
                this.setDashStyle(null);
            }

            // Search the common dash offset among polylines
            let dashOffset: number | null = firstPolyline.getDashOffset();
            for (let i = 1; i < selectedPolylines.length; i++) {
                if (dashOffset !== selectedPolylines[i].getDashOffset()) {
                    dashOffset = null;
                    break;
                }
            }
            this.setDashOffset(dashOffset);

            this.arrowsStyleEditable = this.capStyleEditable;
            if (this.arrowsStyleEditable) {
                let startArrowStyle: Polyline.ArrowStyle | null = firstPolyline.getStartArrowStyle();
                if (startArrowStyle != null) {
                    for (let i = 1; i < selectedPolylines.length; i++) {
                        if (startArrowStyle !== selectedPolylines[i].getStartArrowStyle()) {
                            startArrowStyle = null;
                            break;
                        }
                    }
                }
                this.setStartArrowStyle(startArrowStyle);

                let endArrowStyle: Polyline.ArrowStyle | null = firstPolyline.getEndArrowStyle();
                if (endArrowStyle != null) {
                    for (let i = 1; i < selectedPolylines.length; i++) {
                        if (endArrowStyle !== selectedPolylines[i].getEndArrowStyle()) {
                            endArrowStyle = null;
                            break;
                        }
                    }
                }
                this.setEndArrowStyle(endArrowStyle);
            } else {
                this.setStartArrowStyle(null);
                this.setEndArrowStyle(null);
            }

            // Search the common color among polylines
            let color: number | null = firstPolyline.getColor();
            for (let i = 1; i < selectedPolylines.length; i++) {
                if (color !== selectedPolylines[i].getColor()) {
                    color = null;
                    break;
                }
            }
            this.setColor(color);

            let elevation: number | null = firstPolyline.getElevation();
            for (let i = 1; i < selectedPolylines.length; i++) {
                if (elevation !== selectedPolylines[i].getElevation()) {
                    elevation = null;
                    break;
                }
            }
            this.setElevation(elevation);

            let elevationEnabled: boolean | null = firstPolyline.isVisibleIn3D();
            for (let i = 1; i < selectedPolylines.length; i++) {
                if (elevationEnabled !== selectedPolylines[i].isVisibleIn3D()) {
                    elevationEnabled = null;
                    break;
                }
            }
            this.elevationEnabled = elevationEnabled;
        }
    }

    /** Sets the edited thickness, a Java <code>Float</code>: a float, compared as <code>Float.equals</code> does (defect 364, ruling V2-T5-1). */
    public setThickness(thickness: number | null): void {
        if (thickness != null) {
            thickness = Math.fround(thickness);
        }
        if (!Object.is(thickness, this.thickness)) {
            const oldThickness = this.thickness;
            this.thickness = thickness;
            this.propertyChangeSupport.firePropertyChange("THICKNESS", oldThickness, thickness);
        }
    }

    /** Returns the edited thickness. */
    public getThickness(): number | null {
        return this.thickness;
    }

    /** Sets the edited capStyle. */
    public setCapStyle(capStyle: Polyline.CapStyle | null): void {
        if (capStyle !== this.capStyle) {
            const oldCapStyle = this.capStyle;
            this.capStyle = capStyle;
            this.propertyChangeSupport.firePropertyChange("CAP_STYLE", oldCapStyle, capStyle);
        }
    }

    /** Returns the edited capStyle. */
    public getCapStyle(): Polyline.CapStyle | null {
        return this.capStyle;
    }

    /** Returns <code>true</code> if cap style is editable. */
    public isCapStyleEditable(): boolean {
        return this.capStyleEditable;
    }

    /** Sets the edited joinStyle. */
    public setJoinStyle(joinStyle: Polyline.JoinStyle | null): void {
        if (joinStyle !== this.joinStyle) {
            const oldJoinStyle = this.joinStyle;
            this.joinStyle = joinStyle;
            this.propertyChangeSupport.firePropertyChange("JOIN_STYLE", oldJoinStyle, joinStyle);
        }
    }

    /** Returns the edited joinStyle. */
    public getJoinStyle(): Polyline.JoinStyle | null {
        return this.joinStyle;
    }

    /** Returns <code>true</code> if join style is editable. */
    public isJoinStyleEditable(): boolean {
        return this.joinStyleEditable;
    }

    /** Sets the edited dash style. */
    public setDashStyle(dashStyle: Polyline.DashStyle | null): void {
        if (dashStyle !== this.dashStyle) {
            const oldDashStyle = this.dashStyle;
            this.dashStyle = dashStyle;
            this.propertyChangeSupport.firePropertyChange("DASH_STYLE", oldDashStyle, dashStyle);
        }
    }

    /** Returns the edited dash style. */
    public getDashStyle(): Polyline.DashStyle | null {
        return this.dashStyle;
    }

    /**
     * Sets the edited dash pattern, a Java <code>float []</code>: the caller's array when every element already is a float, else a copy of the
     * rounded elements (ruling V1-T7-1), compared as <code>Arrays.equals</code> does (defect 365).
     */
    public setDashPattern(dashPattern: number[] | null): void {
        if (dashPattern != null) {
            dashPattern = PolylineController.floatArray(dashPattern);
        }
        if (!Arrays.equals(dashPattern, this.dashPattern)) {
            const oldDashPattern = this.dashPattern;
            this.dashPattern = dashPattern;
            this.propertyChangeSupport.firePropertyChange("DASH_PATTERN", oldDashPattern, dashPattern);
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

    /** Returns the edited dash pattern. */
    public getDashPattern(): number[] | null {
        return this.dashPattern;
    }

    /** Sets the edited dash offset, a Java <code>Float</code> (defect 364). */
    public setDashOffset(dashOffset: number | null): void {
        if (dashOffset != null) {
            dashOffset = Math.fround(dashOffset);
        }
        if (!Object.is(dashOffset, this.dashOffset)) {
            const oldDashOffset = this.dashOffset;
            this.dashOffset = dashOffset;
            this.propertyChangeSupport.firePropertyChange("DASH_OFFSET", oldDashOffset, dashOffset);
        }
    }

    /** Returns the edited dash offset. */
    public getDashOffset(): number | null {
        return this.dashOffset;
    }

    /** Sets the edited start arrow style. */
    public setStartArrowStyle(startArrowStyle: Polyline.ArrowStyle | null): void {
        if (startArrowStyle !== this.startArrowStyle) {
            const oldStartArrowStyle = this.startArrowStyle;
            this.startArrowStyle = startArrowStyle;
            this.propertyChangeSupport.firePropertyChange("START_ARROW_STYLE", oldStartArrowStyle, startArrowStyle);
        }
    }

    /** Returns the edited start arrow style. */
    public getStartArrowStyle(): Polyline.ArrowStyle | null {
        return this.startArrowStyle;
    }

    /** Sets the edited end arrow style. */
    public setEndArrowStyle(endArrowStyle: Polyline.ArrowStyle | null): void {
        if (endArrowStyle !== this.endArrowStyle) {
            const oldEndArrowStyle = this.endArrowStyle;
            this.endArrowStyle = endArrowStyle;
            this.propertyChangeSupport.firePropertyChange("END_ARROW_STYLE", oldEndArrowStyle, endArrowStyle);
        }
    }

    /** Returns the edited end arrow style. */
    public getEndArrowStyle(): Polyline.ArrowStyle | null {
        return this.endArrowStyle;
    }

    /** Returns <code>true</code> if arrows style is editable. */
    public isArrowsStyleEditable(): boolean {
        return this.arrowsStyleEditable;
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

    /** Sets the edited elevation, a Java <code>Float</code> (defect 364). */
    public setElevation(elevation: number | null): void {
        if (elevation != null) {
            elevation = Math.fround(elevation);
        }
        if (!Object.is(elevation, this.elevation)) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.propertyChangeSupport.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
        this.elevationEnabled = elevation != null;
    }

    /** Returns the edited elevation. */
    public getElevation(): number | null {
        return this.elevation;
    }

    /**
     * Returns <code>true</code> if all edited polylines are viewed in 3D,
     * or <code>false</code> if no polyline is viewed in 3D, <code>null</code> if they differ.
     */
    public isElevationEnabled(): boolean | null {
        return this.elevationEnabled;
    }

    /** Controls the modification of selected polylines in edited home. */
    public modifyPolylines(): void {
        const oldSelection = this.home.getSelectedItems();
        const selectedPolylines = Home.getPolylinesSubList(oldSelection);
        if (selectedPolylines.length !== 0) {
            const thickness = this.getThickness();
            const capStyle = this.getCapStyle();
            const joinStyle = this.getJoinStyle();
            const dashStyle = this.getDashStyle();
            const dashPattern = this.getDashPattern();
            const dashOffset = this.getDashOffset();
            const startArrowStyle = this.getStartArrowStyle();
            const endArrowStyle = this.getEndArrowStyle();
            const color = this.getColor();
            const elevation = this.getElevation();
            const elevationEnabled = this.isElevationEnabled();

            // Create an array of modified polylines with their current properties values
            const modifiedPolylines = selectedPolylines.map((polyline) => new PolylineController.ModifiedPolyline(polyline));
            // Apply modification
            PolylineController.doModifyPolylines(modifiedPolylines, thickness,
                capStyle, joinStyle, dashStyle, dashPattern, dashOffset, startArrowStyle, endArrowStyle, color, elevation, elevationEnabled);
            if (this.undoSupport != null) {
                this.undoSupport.postEdit(new PolylineController.PolylinesModificationUndoableEdit(
                    this.home, this.preferences, oldSelection.slice(0),
                    modifiedPolylines, thickness, capStyle, joinStyle, dashStyle, dashPattern, dashOffset,
                    startArrowStyle, endArrowStyle, color, elevation, elevationEnabled));
            }
        }
    }

    /** Modifies polylines properties with the values in parameter; public (Java's private static) because the undoable edit calls it. */
    public static doModifyPolylines(modifiedPolylines: PolylineController.ModifiedPolyline[],
                                    thickness: number | null, capStyle: Polyline.CapStyle | null, joinStyle: Polyline.JoinStyle | null,
                                    dashStyle: Polyline.DashStyle | null, dashPattern: number[] | null, dashOffset: number | null,
                                    startArrowStyle: Polyline.ArrowStyle | null, endArrowStyle: Polyline.ArrowStyle | null,
                                    color: number | null, elevation: number | null, elevationEnabled: boolean | null): void {
        for (const modifiedPolyline of modifiedPolylines) {
            const polyline = modifiedPolyline.getPolyline();
            if (thickness != null) {
                polyline.setThickness(thickness);
            }
            if (capStyle != null) {
                polyline.setCapStyle(capStyle);
            }
            if (joinStyle != null) {
                polyline.setJoinStyle(joinStyle);
            }
            if (dashStyle != null) {
                polyline.setDashStyle(dashStyle);
            }
            if (dashStyle === Polyline.DashStyle.CUSTOMIZED && dashPattern != null) {
                polyline.setDashPattern(dashPattern);
            }
            if (dashOffset != null) {
                polyline.setDashOffset(polyline.getDashStyle() !== Polyline.DashStyle.SOLID ? dashOffset : 0);
            }
            if (startArrowStyle != null) {
                polyline.setStartArrowStyle(startArrowStyle);
            }
            if (endArrowStyle != null) {
                polyline.setEndArrowStyle(endArrowStyle);
            }
            if (color != null) {
                polyline.setColor(color);
            }
            if (elevationEnabled != null) {
                if (!elevationEnabled) {
                    polyline.setVisibleIn3D(false);
                } else if (elevation != null) {
                    polyline.setVisibleIn3D(true);
                    polyline.setElevation(elevation);
                }
            }
        }
    }

    /** Restores polyline properties from the values stored in <code>modifiedPolylines</code>; public (Java's private static) because the undoable edit calls it. */
    public static undoModifyPolylines(modifiedPolylines: PolylineController.ModifiedPolyline[]): void {
        for (const modifiedPolyline of modifiedPolylines) {
            modifiedPolyline.reset();
        }
    }
}

namespace PolylineController {
    /** The properties that may be edited by the view associated to this controller. */
    export type Property = "THICKNESS" | "CAP_STYLE" | "JOIN_STYLE" | "DASH_STYLE" | "DASH_PATTERN" | "DASH_OFFSET" | "START_ARROW_STYLE" | "END_ARROW_STYLE"
        | "COLOR" | "ELEVATION";

    /**
     * Undoable edit for polylines modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     */
    export class PolylinesModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PolylineController.PolylinesModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldSelection: Selectable[];

        private readonly modifiedPolylines: ModifiedPolyline[];

        private readonly thickness: number | null;

        private readonly capStyle: Polyline.CapStyle | null;

        private readonly joinStyle: Polyline.JoinStyle | null;

        private readonly dashStyle: Polyline.DashStyle | null;

        private readonly dashPattern: number[] | null;

        private readonly dashOffset: number | null;

        private readonly startArrowStyle: Polyline.ArrowStyle | null;

        private readonly endArrowStyle: Polyline.ArrowStyle | null;

        private readonly color: number | null;

        private readonly elevation: number | null;

        private readonly elevationEnabled: boolean | null;

        public constructor(home: Home, preferences: UserPreferences, oldSelection: Selectable[], modifiedPolylines: ModifiedPolyline[],
                           thickness: number | null, capStyle: Polyline.CapStyle | null, joinStyle: Polyline.JoinStyle | null,
                           dashStyle: Polyline.DashStyle | null, dashPattern: number[] | null, dashOffset: number | null,
                           startArrowStyle: Polyline.ArrowStyle | null, endArrowStyle: Polyline.ArrowStyle | null, color: number | null,
                           elevation: number | null, elevationEnabled: boolean | null) {
            super(preferences, PolylineController, "undoModifyPolylinesName");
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

        public undo(): void {
            super.undo();
            PolylineController.undoModifyPolylines(this.modifiedPolylines);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }

        public redo(): void {
            super.redo();
            PolylineController.doModifyPolylines(this.modifiedPolylines, this.thickness,
                this.capStyle, this.joinStyle, this.dashStyle, this.dashPattern, this.dashOffset,
                this.startArrowStyle, this.endArrowStyle, this.color,
                this.elevation, this.elevationEnabled);
            this.home.setSelectedItems(this.oldSelection.slice(0));
        }
    }

    /** Stores the current properties values of a modified polyline. */
    export class ModifiedPolyline {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PolylineController.ModifiedPolyline";

        private readonly polyline: Polyline;

        private readonly thickness: number;

        private readonly capStyle: Polyline.CapStyle | null;

        private readonly joinStyle: Polyline.JoinStyle | null;

        private readonly dashPattern: number[] | null;

        private readonly dashOffset: number;

        private readonly startArrowStyle: Polyline.ArrowStyle | null;

        private readonly endArrowStyle: Polyline.ArrowStyle | null;

        private readonly color: number;

        private readonly visibleIn3D: boolean;

        private readonly elevation: number;

        public constructor(polyline: Polyline) {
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

        public reset(): void {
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
}
