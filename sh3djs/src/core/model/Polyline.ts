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
 * A polyline or a polygon in a home plan.
 * @author Emmanuel Puybaret
 */
class Polyline extends HomeObject implements Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Polyline";

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>): the styles are saved by their names. */
    public static readonly __transients: string[] = ['capStyle', 'joinStyle', 'dashStyle', 'startArrowStyle', 'endArrowStyle',
        'polylinePathCache', 'shapeCache', 'propertyChangeSupport'];

    /** The color of a polyline made without one: opaque black, the Java int <code>0xFF000000</code>. */
    private static readonly DEFAULT_COLOR: number = 0xFF000000 | 0;

    /** The points, never the arrays given or returned: each array is copied in and out (Review Focus 3). */
    private points: number[][];

    private thickness: number;

    private capStyle: Polyline.CapStyle | null;

    /** The name of the cap style, what a saved home keeps, so that a style added later reads back. */
    private capStyleName: string | null;

    private joinStyle: Polyline.JoinStyle | null;

    /** The name of the join style, what a saved home keeps. */
    private joinStyleName: string | null;

    private dashStyle: Polyline.DashStyle | null;

    /** The name of the dash style, what a saved home keeps. */
    private dashStyleName: string | null;

    /** The pattern of the <code>CUSTOMIZED</code> dash style, or <code>null</code>. */
    private dashPattern: number[] | null;

    private dashOffset: number;

    private startArrowStyle: Polyline.ArrowStyle | null;

    /** The name of the start arrow style, what a saved home keeps. */
    private startArrowStyleName: string | null;

    private endArrowStyle: Polyline.ArrowStyle | null;

    /** The name of the end arrow style, what a saved home keeps. */
    private endArrowStyleName: string | null;

    private closedPath: boolean;

    private color: number;

    /** The elevation in 3D, or <code>null</code> when the polyline is not displayed in 3D. */
    private elevation: number | null;

    private level: Level | null;

    /**
     * The path of the points, built when first needed and dropped when the points or the join style change, as in Java (not when
     * the closed path, the thickness or the cap style change: Java keeps the path and shape built before).
     */
    private polylinePathCache: java.awt.Shape | null;

    /** The path stroked at the thickness, built when first needed and dropped with the path. */
    private shapeCache: java.awt.Shape | null;

    /**
     * Creates a polyline from the given coordinates: 1 cm thick, butt caps, mitered joins, solid, no arrows, open and black.
     * @java Polyline(float[][])
     */
    public constructor(points: number[][]);
    /**
     * Creates a polyline from the given coordinates, with the defaults of <code>Polyline(float[][])</code>.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Polyline(java.lang.String,float[][])
     */
    public constructor(id: string | null, points: number[][]);
    /**
     * Creates a polyline from the given coordinates, with no dash offset.
     * @java Polyline(float[][],float,com.eteks.sweethome3d.model.Polyline.CapStyle,com.eteks.sweethome3d.model.Polyline.JoinStyle,com.eteks.sweethome3d.model.Polyline.DashStyle,com.eteks.sweethome3d.model.Polyline.ArrowStyle,com.eteks.sweethome3d.model.Polyline.ArrowStyle,boolean,int)
     */
    public constructor(points: number[][], thickness: number, capStyle: Polyline.CapStyle | null, joinStyle: Polyline.JoinStyle | null,
                       dashStyle: Polyline.DashStyle | null, startArrowStyle: Polyline.ArrowStyle | null,
                       endArrowStyle: Polyline.ArrowStyle | null, closedPath: boolean, color: number);
    /**
     * Creates a polyline from the given coordinates.
     * @java Polyline(float[][],float,com.eteks.sweethome3d.model.Polyline.CapStyle,com.eteks.sweethome3d.model.Polyline.JoinStyle,com.eteks.sweethome3d.model.Polyline.DashStyle,float,com.eteks.sweethome3d.model.Polyline.ArrowStyle,com.eteks.sweethome3d.model.Polyline.ArrowStyle,boolean,int)
     */
    public constructor(points: number[][], thickness: number, capStyle: Polyline.CapStyle | null, joinStyle: Polyline.JoinStyle | null,
                       dashStyle: Polyline.DashStyle | null, dashOffset: number, startArrowStyle: Polyline.ArrowStyle | null,
                       endArrowStyle: Polyline.ArrowStyle | null, closedPath: boolean, color: number);
    /**
     * Creates a polyline from the given coordinates.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Polyline(java.lang.String,float[][],float,com.eteks.sweethome3d.model.Polyline.CapStyle,com.eteks.sweethome3d.model.Polyline.JoinStyle,com.eteks.sweethome3d.model.Polyline.DashStyle,float,com.eteks.sweethome3d.model.Polyline.ArrowStyle,com.eteks.sweethome3d.model.Polyline.ArrowStyle,boolean,int)
     */
    public constructor(id: string | null, points: number[][], thickness: number, capStyle: Polyline.CapStyle | null,
                       joinStyle: Polyline.JoinStyle | null, dashStyle: Polyline.DashStyle | null, dashOffset: number,
                       startArrowStyle: Polyline.ArrowStyle | null, endArrowStyle: Polyline.ArrowStyle | null, closedPath: boolean,
                       color: number);
    public constructor(idOrPoints: string | number[][] | null, pointsOrThickness?: number[][] | number,
                       thicknessOrCapStyle?: number | null, capStyleOrJoinStyle?: number | null, joinStyleOrDashStyle?: number | null,
                       dashStyleOrOffsetOrStartArrowStyle?: number | null, offsetOrArrowStyle?: number | null,
                       arrowStyleOrClosedPath?: number | boolean | null, arrowStyleOrClosedPathOrColor?: number | boolean | null,
                       closedPathOrColor?: boolean | number, color?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 1) {
            super(HomeObject.createId("polyline"));
            this.points = Polyline.deepCopy(idOrPoints as number[][]);
            this.thickness = 1;
            this.capStyle = Polyline.CapStyle.BUTT;
            this.joinStyle = Polyline.JoinStyle.MITER;
            this.dashStyle = Polyline.DashStyle.SOLID;
            this.dashOffset = 0;
            this.startArrowStyle = Polyline.ArrowStyle.NONE;
            this.endArrowStyle = Polyline.ArrowStyle.NONE;
            this.closedPath = false;
            this.color = Polyline.DEFAULT_COLOR;
        } else if (arguments.length === 2) {
            super(idOrPoints as string | null);
            this.points = Polyline.deepCopy(pointsOrThickness as number[][]);
            this.thickness = 1;
            this.capStyle = Polyline.CapStyle.BUTT;
            this.joinStyle = Polyline.JoinStyle.MITER;
            this.dashStyle = Polyline.DashStyle.SOLID;
            this.dashOffset = 0;
            this.startArrowStyle = Polyline.ArrowStyle.NONE;
            this.endArrowStyle = Polyline.ArrowStyle.NONE;
            this.closedPath = false;
            this.color = Polyline.DEFAULT_COLOR;
        } else if (arguments.length === 9) {
            super(HomeObject.createId("polyline"));
            this.points = Polyline.deepCopy(idOrPoints as number[][]);
            this.thickness = pointsOrThickness as number;
            this.capStyle = thicknessOrCapStyle as Polyline.CapStyle | null;
            this.joinStyle = capStyleOrJoinStyle as Polyline.JoinStyle | null;
            this.dashStyle = joinStyleOrDashStyle as Polyline.DashStyle | null;
            this.dashOffset = 0;
            this.startArrowStyle = dashStyleOrOffsetOrStartArrowStyle as Polyline.ArrowStyle | null;
            this.endArrowStyle = offsetOrArrowStyle as Polyline.ArrowStyle | null;
            this.closedPath = arrowStyleOrClosedPath as boolean;
            this.color = arrowStyleOrClosedPathOrColor as number;
        } else if (arguments.length === 10) {
            super(HomeObject.createId("polyline"));
            this.points = Polyline.deepCopy(idOrPoints as number[][]);
            this.thickness = pointsOrThickness as number;
            this.capStyle = thicknessOrCapStyle as Polyline.CapStyle | null;
            this.joinStyle = capStyleOrJoinStyle as Polyline.JoinStyle | null;
            this.dashStyle = joinStyleOrDashStyle as Polyline.DashStyle | null;
            this.dashOffset = dashStyleOrOffsetOrStartArrowStyle as number;
            this.startArrowStyle = offsetOrArrowStyle as Polyline.ArrowStyle | null;
            this.endArrowStyle = arrowStyleOrClosedPath as Polyline.ArrowStyle | null;
            this.closedPath = arrowStyleOrClosedPathOrColor as boolean;
            this.color = closedPathOrColor as number;
        } else {
            super(idOrPoints as string | null);
            this.points = Polyline.deepCopy(pointsOrThickness as number[][]);
            this.thickness = thicknessOrCapStyle as number;
            this.capStyle = capStyleOrJoinStyle as Polyline.CapStyle | null;
            this.joinStyle = joinStyleOrDashStyle as Polyline.JoinStyle | null;
            this.dashStyle = dashStyleOrOffsetOrStartArrowStyle as Polyline.DashStyle | null;
            this.dashOffset = offsetOrArrowStyle as number;
            this.startArrowStyle = arrowStyleOrClosedPath as Polyline.ArrowStyle | null;
            this.endArrowStyle = arrowStyleOrClosedPathOrColor as Polyline.ArrowStyle | null;
            this.closedPath = closedPathOrColor as boolean;
            this.color = color as number;
        }
        // Java's float parameters (Polyline.java:95-150, defect 328): the points are a copy, so they hold the floats
        this.points = Polyline.floatPoints(this.points);
        this.thickness = Math.fround(this.thickness);
        this.dashOffset = Math.fround(this.dashOffset);
        this.capStyleName = null;
        this.joinStyleName = null;
        this.dashStyleName = null;
        this.dashPattern = null;
        this.startArrowStyleName = null;
        this.endArrowStyleName = null;
        this.elevation = null;
        this.level = null;
        this.polylinePathCache = null;
        this.shapeCache = null;
    }

    /** Returns a copy of the points of the polygon matching this polyline: an array of the (x,y) coordinates of its points. */
    public getPoints(): number[][] {
        return Polyline.deepCopy(this.points);
    }

    /** Returns the number of points of the polygon matching this polyline. */
    public getPointCount(): number {
        return this.points.length;
    }

    /** Returns a copy of <code>points</code> and of each of its points, so that no caller shares an array with this polyline. */
    private static deepCopy(points: number[][]): number[][] {
        return points.map((point) => point.slice(0));
    }

    /**
     * Returns <code>points</code> as the floats Java's <code>float [][]</code> holds: the array itself when every coordinate already
     * is a float (Java keeps the caller's reference where it does not copy), else a copy of the rounded coordinates (ruling V1-T7-1).
     */
    private static floatPoints(points: number[][]): number[][] {
        const rounded = points.map((point) => point.map((coordinate) => Math.fround(coordinate)));
        return points.every((point, i) => point.every((coordinate, j) => Object.is(coordinate, rounded[i][j]))) ? points : rounded;
    }

    /** Returns <code>values</code> as the floats Java's <code>float []</code> holds, as <code>floatPoints</code> does (ruling V1-T7-1). */
    private static floatArray(values: number[]): number[] {
        const rounded = values.map((value) => Math.fround(value));
        return values.every((value, i) => Object.is(value, rounded[i])) ? values : rounded;
    }

    /**
     * Sets the points of the polygon matching this polyline, a copy of <code>points</code>, when they are not equal to the current
     * ones as <code>Arrays.deepEquals</code> says (defect 65). Once this polyline is updated, listeners added to this polyline will
     * receive a change notification.
     */
    public setPoints(points: number[][]): void {
        points = Polyline.floatPoints(points); // Java's float [][] parameter (Polyline.java:225, defect 328)
        if (!Arrays.deepEquals(this.points, points)) {
            this.updatePoints(points);
        }
    }

    /** Updates the points of the polygon matching this polyline with a copy of <code>points</code>, and fires the given array. */
    private updatePoints(points: number[][]): void {
        const oldPoints = this.points;
        this.points = Polyline.deepCopy(points);
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, points);
    }

    /**
     * Adds a point at the given <code>index</code>, at the end of the polyline points without one.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or > <code>getPointCount()</code>
     * @java addPoint(float,float)
     * @java addPoint(float,float,int)
     */
    public addPoint(x: number, y: number, index: number = this.points.length): void {
        x = Math.fround(x); // Java's float parameters (Polyline.java:253, defect 328)
        y = Math.fround(y);
        if (index < 0 || index > this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        }
        const oldPoints = this.points;
        // the points kept are the same arrays, never changed in place (setPoint changes a copy)
        this.points = oldPoints.slice(0, index).concat([[x, y]], oldPoints.slice(index));
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, Polyline.deepCopy(this.points));
    }

    /**
     * Sets the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @throws Error (Java's ArrayIndexOutOfBoundsException) if that point has fewer than two coordinates (defect 74)
     */
    public setPoint(x: number, y: number, index: number): void {
        x = Math.fround(x); // Java's float parameters (Polyline.java:274, defect 328)
        y = Math.fround(y);
        if (index < 0 || index >= this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        }
        const point = this.points[index];
        // a shorter point throws Java's ArrayIndexOutOfBoundsException, at the read of [1] only when [0] equals x (defect 74)
        if (Polyline.coordinate(point, 0) !== x || Polyline.coordinate(point, 1) !== y) {
            const oldPoints = this.points;
            this.points = Polyline.deepCopy(this.points);
            const newPoint = this.points[index];
            newPoint[0] = x;
            // as Java, a point of one coordinate throws here, the points already replaced by the copy holding x
            newPoint[Objects.checkArrayIndex(1, newPoint.length)] = y;
            this.clearCaches();
            this.firePropertyChange("POINTS", oldPoints, Polyline.deepCopy(this.points));
        }
    }

    /**
     * Removes the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     */
    public removePoint(index: number): void {
        if (index < 0 || index >= this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        }
        const oldPoints = this.points;
        this.points = oldPoints.slice(0, index).concat(oldPoints.slice(index + 1));
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, Polyline.deepCopy(this.points));
    }

    /** Returns the thickness of this polyline. */
    public getThickness(): number {
        return this.thickness;
    }

    /** Sets the thickness of this polyline. Once this polyline is updated, listeners added to this polyline will receive a change notification. */
    public setThickness(thickness: number): void {
        thickness = Math.fround(thickness); // Java's float parameter (defect 328)
        if (thickness !== this.thickness) {
            const oldThickness = this.thickness;
            this.thickness = thickness;
            this.firePropertyChange("THICKNESS", oldThickness, thickness);
        }
    }

    /** Returns the cap style of this polyline. */
    public getCapStyle(): Polyline.CapStyle | null {
        return this.capStyle;
    }

    /**
     * Sets the cap style of this polyline. Once this polyline is updated, listeners added to this polyline will receive a change
     * notification.
     * @throws TypeError (Java's NullPointerException) if <code>capStyle</code> is null and the style is not, after storing it
     */
    public setCapStyle(capStyle: Polyline.CapStyle | null): void {
        if (capStyle !== this.capStyle) {
            const oldStyle = this.capStyle;
            this.capStyle = capStyle;
            if (capStyle == null) {
                // Java's this.capStyle.name() (defect 67)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$CapStyle.name()" because "this.capStyle" is null');
            }
            this.capStyleName = Polyline.CapStyle[capStyle];
            this.firePropertyChange("CAP_STYLE", oldStyle, capStyle);
        }
    }

    /** Returns the join style of this polyline. */
    public getJoinStyle(): Polyline.JoinStyle | null {
        return this.joinStyle;
    }

    /**
     * Sets the join style of this polyline. Once this polyline is updated, listeners added to this polyline will receive a change
     * notification.
     * @throws TypeError (Java's NullPointerException) if <code>joinStyle</code> is null and the style is not, after storing it
     */
    public setJoinStyle(joinStyle: Polyline.JoinStyle | null): void {
        if (joinStyle !== this.joinStyle) {
            const oldJoinStyle = this.joinStyle;
            this.joinStyle = joinStyle;
            if (joinStyle == null) {
                // Java's this.joinStyle.name() (defect 68)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$JoinStyle.name()" because "this.joinStyle" is null');
            }
            this.joinStyleName = Polyline.JoinStyle[joinStyle];
            this.clearCaches();
            this.firePropertyChange("JOIN_STYLE", oldJoinStyle, joinStyle);
        }
    }

    /**
     * Returns the dash style of this polyline. If <code>DashStyle.CUSTOMIZED</code> is returned, the actual dash pattern will be
     * returned by {@link #getDashPattern()}.
     */
    public getDashStyle(): Polyline.DashStyle | null {
        return this.dashStyle;
    }

    /**
     * Sets the dash style of this polyline, and fires the change of the dash pattern then of the dash style.
     * @throws TypeError (Java's NullPointerException) if <code>dashStyle</code> is null and the style is not, after storing it
     */
    public setDashStyle(dashStyle: Polyline.DashStyle | null): void {
        if (dashStyle !== this.dashStyle) {
            const oldDashPattern = this.getDashPattern();
            const oldDashStyle = this.dashStyle;
            this.dashStyle = dashStyle;
            if (dashStyle == null) {
                // Java's this.dashStyle.name() (defect 69)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.name()" because "this.dashStyle" is null');
            }
            this.dashStyleName = Polyline.DashStyle[dashStyle];
            if (dashStyle !== Polyline.DashStyle.CUSTOMIZED) {
                this.dashPattern = null;
            }
            this.firePropertyChange("DASH_PATTERN", oldDashPattern, this.getDashPattern());
            this.firePropertyChange("DASH_STYLE", oldDashStyle, dashStyle);
        }
    }

    /**
     * Returns the dash pattern of this polyline in percentage of its thickness: a new array, the pattern of its dash style, or a
     * copy of the customized one (<code>null</code> if none was set).
     * @throws TypeError (Java's NullPointerException) if this polyline has no dash style
     */
    public getDashPattern(): number[] | null {
        if (this.dashStyle == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$DashStyle.getDashPattern()" because "this.dashStyle" is null');
        } else if (this.dashStyle !== Polyline.DashStyle.CUSTOMIZED) {
            return Polyline.DashStyle._$wrappers[this.dashStyle].getDashPattern();
        } else {
            return this.dashPattern != null ? this.dashPattern.slice(0) : null;
        }
    }

    /**
     * Sets the dash pattern of this polyline in percentage of its thickness, a copy of <code>dashPattern</code>: the dash style
     * whose pattern it is unless this polyline is customized already, else <code>DashStyle.CUSTOMIZED</code> with that pattern,
     * patterns compared as <code>Arrays.equals</code> does (defect 66). Once this polyline is updated, listeners added to this
     * polyline will receive a change notification.
     * @throws TypeError (Java's NullPointerException) if <code>dashPattern</code> is null and the customized pattern is not
     */
    public setDashPattern(dashPattern: number[] | null): void {
        dashPattern = dashPattern != null ? Polyline.floatArray(dashPattern) : null; // Java's float [] parameter (Polyline.java:416, defect 328)
        if (this.dashStyle !== Polyline.DashStyle.CUSTOMIZED) {
            // Java's DashStyle.values(), in their declaration order
            const dashStyles = [Polyline.DashStyle.SOLID, Polyline.DashStyle.DOT, Polyline.DashStyle.DASH, Polyline.DashStyle.DASH_DOT,
                                Polyline.DashStyle.DASH_DOT_DOT, Polyline.DashStyle.CUSTOMIZED];
            for (const dashStyle of dashStyles) {
                // If the given dash pattern matches a default dash style, simply set this dash style
                if (Arrays.equals(dashPattern, Polyline.DashStyle._$wrappers[dashStyle].getDashPattern())) {
                    this.setDashStyle(dashStyle);
                    return;
                }
            }
        }
        if (!Arrays.equals(dashPattern, this.dashPattern)) {
            const oldDashPattern = this.getDashPattern();
            if (dashPattern == null) {
                throw new TypeError('Cannot invoke "[F.clone()" because "dashPattern" is null');
            }
            this.dashPattern = dashPattern.slice(0);
            this.firePropertyChange("DASH_PATTERN", oldDashPattern, dashPattern);
            // Always emit a DASH_STYLE change to let existing listeners know that the pattern change
            const oldDashStyle = this.dashStyle;
            this.dashStyle = Polyline.DashStyle.CUSTOMIZED;
            this.dashStyleName = Polyline.DashStyle[Polyline.DashStyle.CUSTOMIZED];
            this.firePropertyChange("DASH_STYLE", oldDashStyle, Polyline.DashStyle.CUSTOMIZED);
        }
    }

    /**
     * Returns the offset from which the dash of this polyline should start.
     * @return the offset in percentage of the dash pattern
     */
    public getDashOffset(): number {
        return this.dashOffset;
    }

    /**
     * Sets the offset from which the dash of this polyline should start. Once this polyline is updated, listeners added to this
     * polyline will receive a change notification.
     * @param dashOffset the offset in percentage of the dash pattern
     */
    public setDashOffset(dashOffset: number): void {
        dashOffset = Math.fround(dashOffset); // Java's float parameter (defect 328)
        if (dashOffset !== this.dashOffset) {
            const oldDashOffset = this.dashOffset;
            this.dashOffset = dashOffset;
            this.firePropertyChange("DASH_OFFSET", oldDashOffset, dashOffset);
        }
    }

    /** Returns the arrow style at the start of this polyline. */
    public getStartArrowStyle(): Polyline.ArrowStyle | null {
        return this.startArrowStyle;
    }

    /**
     * Sets the arrow style at the start of this polyline. Once this polyline is updated, listeners added to this polyline will
     * receive a change notification.
     * @throws TypeError (Java's NullPointerException) if <code>startArrowStyle</code> is null and the style is not, after storing it
     */
    public setStartArrowStyle(startArrowStyle: Polyline.ArrowStyle | null): void {
        if (startArrowStyle !== this.startArrowStyle) {
            const oldStartArrowStyle = this.startArrowStyle;
            this.startArrowStyle = startArrowStyle;
            if (startArrowStyle == null) {
                // Java's this.startArrowStyle.name() (defect 70)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.startArrowStyle" is null');
            }
            this.startArrowStyleName = Polyline.ArrowStyle[startArrowStyle];
            this.firePropertyChange("START_ARROW_STYLE", oldStartArrowStyle, startArrowStyle);
        }
    }

    /** Returns the arrow style at the end of this polyline. */
    public getEndArrowStyle(): Polyline.ArrowStyle | null {
        return this.endArrowStyle;
    }

    /**
     * Sets the arrow style at the end of this polyline. Once this polyline is updated, listeners added to this polyline will
     * receive a change notification.
     * @throws TypeError (Java's NullPointerException) if <code>endArrowStyle</code> is null and the style is not, after storing it
     */
    public setEndArrowStyle(endArrowStyle: Polyline.ArrowStyle | null): void {
        if (endArrowStyle !== this.endArrowStyle) {
            const oldEndArrowStyle = this.endArrowStyle;
            this.endArrowStyle = endArrowStyle;
            if (endArrowStyle == null) {
                // Java's this.endArrowStyle.name() (defect 71)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Polyline$ArrowStyle.name()" because "this.endArrowStyle" is null');
            }
            this.endArrowStyleName = Polyline.ArrowStyle[endArrowStyle];
            this.firePropertyChange("END_ARROW_STYLE", oldEndArrowStyle, endArrowStyle);
        }
    }

    /** Returns <code>true</code> if the first and last points of this polyline should be joined to form a polygon. */
    public isClosedPath(): boolean {
        return this.closedPath;
    }

    /**
     * Sets whether the first and last points of this polyline should be joined. Once this polyline is updated, listeners added to
     * this polyline will receive a change notification. As in Java, the path built before is kept.
     */
    public setClosedPath(closedPath: boolean): void {
        if (closedPath !== this.closedPath) {
            this.closedPath = closedPath;
            this.firePropertyChange("CLOSED_PATH", !closedPath, closedPath);
        }
    }

    /** Returns the color of this polyline. */
    public getColor(): number {
        return this.color;
    }

    /** Sets the color of this polyline. Once this polyline is updated, listeners added to this polyline will receive a change notification. */
    public setColor(color: number): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the elevation of this polyline from the ground according to the elevation of its level. */
    public getGroundElevation(): number {
        const elevation = this.getElevation();
        // a float sum, as Java's (defect 219)
        return this.level != null ? Math.fround(elevation + this.level.getElevation()) : elevation;
    }

    /** Returns the elevation of this polyline in 3D, 0 when it is not displayed in 3D. */
    public getElevation(): number {
        return this.elevation != null ? this.elevation : 0;
    }

    /**
     * Sets the elevation of this polyline in 3D, if it is displayed in 3D. Once this polyline is updated, listeners added to this
     * polyline will receive a change notification.
     */
    public setElevation(elevation: number): void {
        elevation = Math.fround(elevation); // Java's float parameter (defect 328)
        if (this.elevation != null && elevation !== this.elevation) {
            const oldElevation = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange("ELEVATION", oldElevation, elevation);
        }
    }

    /** Returns <code>true</code> if this polyline should be displayed in 3D. */
    public isVisibleIn3D(): boolean {
        return this.elevation != null;
    }

    /** Sets whether this polyline should be displayed in 3D, at elevation 0, and fires a <code>PropertyChangeEvent</code>. */
    public setVisibleIn3D(visibleIn3D: boolean): void {
        if (visibleIn3D !== (this.elevation != null)) {
            this.elevation = visibleIn3D ? 0 : null;
            this.firePropertyChange("VISIBLE_IN_3D", !visibleIn3D, visibleIn3D);
        }
    }

    /** Returns the level which this polyline belongs to. */
    public getLevel(): Level | null {
        return this.level;
    }

    /** Sets the level of this polyline. Once this polyline is updated, listeners added to this polyline will receive a change notification. */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this polyline is at the given <code>level</code> or at a level with the same elevation and a
     * smaller elevation index.
     */
    public isAtLevel(level: Level | null): boolean {
        return this.level === level
            || this.level != null && level != null
               && this.level.getElevation() === level.getElevation()
               && this.level.getElevationIndex() < level.getElevationIndex();
    }

    /** Returns an approximate length of this polyline: the length of its path flattened to 0.1 cm. */
    public getLength(): number {
        const firstPoint = [0, 0];
        const previousPoint = [0, 0];
        const point = [0, 0];
        let length = 0;
        for (const it: java.awt.geom.PathIterator = this.getPolylinePath().getPathIterator(null, 0.1); !it.isDone(); it.next()) {
            const segmentType = it.currentSegment(point);
            // Java reads each point with currentSegment(float[]) and sums the length in a float (defect 138)
            point[0] = Math.fround(point[0]);
            point[1] = Math.fround(point[1]);
            switch (segmentType) {
                case java.awt.geom.PathIterator.SEG_CLOSE:
                    length = Math.fround(length + java.awt.geom.Point2D.distance(firstPoint[0], firstPoint[1], previousPoint[0], previousPoint[1]));
                    break;
                case java.awt.geom.PathIterator.SEG_MOVETO:
                    firstPoint[0] = previousPoint[0] = point[0];
                    firstPoint[1] = previousPoint[1] = point[1];
                    break;
                case java.awt.geom.PathIterator.SEG_LINETO:
                    length = Math.fround(length + java.awt.geom.Point2D.distance(previousPoint[0], previousPoint[1], point[0], point[1]));
                    previousPoint[0] = point[0];
                    previousPoint[1] = point[1];
                    break;
            }
        }
        return length;
    }

    /**
     * Returns <code>true</code> if this polyline intersects with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 213)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this polyline contains the point at (<code>x</code>, <code>y</code>), or intersects the square of
     * <code>margin</code> around it, computed in floats as Java's (defect 101).
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        const shape = this.getShape();
        if (margin === 0) {
            return shape.contains(x, y);
        } else {
            return shape.intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns the index of the point of this polyline equal to the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code>.
     * @return the index of the first found point or -1.
     * @throws Error (Java's ArrayIndexOutOfBoundsException) at a point read with fewer than two coordinates (defect 75)
     */
    public getPointIndexAt(x: number, y: number, margin: number): number {
        for (let i = 0; i < this.points.length; i++) {
            // a shorter point throws Java's ArrayIndexOutOfBoundsException (defect 75)
            if (Math.abs(Math.fround(x - Polyline.coordinate(this.points[i], 0))) <= margin
                && Math.abs(Math.fround(y - Polyline.coordinate(this.points[i], 1))) <= margin) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Returns <code>point[index]</code>: a point is a Java <code>float[]</code> that may be shorter than two coordinates, whose read
     * past its end throws Java's ArrayIndexOutOfBoundsException (ruling PR-7).
     */
    private static coordinate(point: number[], index: number): number {
        return point[Objects.checkArrayIndex(index, point.length)];
    }

    /** Drops the path and the shape built from the points and the join style. */
    private clearCaches(): void {
        this.polylinePathCache = null;
        this.shapeCache = null;
    }

    /**
     * Returns the path matching this polyline: the segments of its points, or with the join style <code>CURVED</code> cubic curves
     * through them, closed if it is a closed path.
     * @throws Error (Java's ArrayIndexOutOfBoundsException) for a polyline of straight segments without points (defect 72), or with
     *         a point of fewer than two coordinates (defect 76)
     */
    private getPolylinePath(): java.awt.Shape {
        if (this.polylinePathCache == null) {
            const points = this.points;
            const polylinePath = new java.awt.geom.GeneralPath();
            if (this.joinStyle === Polyline.JoinStyle.CURVED) {
                for (let i = 0, n = this.closedPath ? points.length : points.length - 1; i < n; i++) {
                    const curve2D = new java.awt.geom.CubicCurve2D.Float();
                    const previousPoint = points[i === 0 ? points.length - 1 : i - 1];
                    const point = points[i];
                    const nextPoint = points[i === points.length - 1 ? 0 : i + 1];
                    // the coordinates read in Java's order: a shorter point throws Java's ArrayIndexOutOfBoundsException (defect 76);
                    // the vectors and the control points are float operations, as Java's (defect 139)
                    const vectorToBisectorPoint = [Math.fround(Polyline.coordinate(nextPoint, 0) - Polyline.coordinate(previousPoint, 0)),
                                                   Math.fround(Polyline.coordinate(nextPoint, 1) - Polyline.coordinate(previousPoint, 1))];
                    const nextNextPoint = points[(i + 2) % points.length];
                    const vectorToBisectorNextPoint = [Math.fround(Polyline.coordinate(point, 0) - Polyline.coordinate(nextNextPoint, 0)),
                                                       Math.fround(Polyline.coordinate(point, 1) - Polyline.coordinate(nextNextPoint, 1))];
                    const curvedAtPoint = i !== 0 || this.closedPath;
                    const curvedAtNextPoint = i !== points.length - 2 || this.closedPath;
                    // point and nextPoint were read above, so their coordinates 0 and 1 exist
                    curve2D.setCurve(point[0], point[1],
                        Math.fround(point[0] + (curvedAtPoint ? Math.fround(vectorToBisectorPoint[0] / 3.625) : 0)),
                        Math.fround(point[1] + (curvedAtPoint ? Math.fround(vectorToBisectorPoint[1] / 3.625) : 0)),
                        Math.fround(nextPoint[0] + (curvedAtNextPoint ? Math.fround(vectorToBisectorNextPoint[0] / 3.625) : 0)),
                        Math.fround(nextPoint[1] + (curvedAtNextPoint ? Math.fround(vectorToBisectorNextPoint[1] / 3.625) : 0)),
                        nextPoint[0], nextPoint[1]);
                    polylinePath.append(curve2D, true);
                }
            } else {
                const firstPoint = points[Objects.checkArrayIndex(0, points.length)];
                polylinePath.moveTo(Polyline.coordinate(firstPoint, 0), Polyline.coordinate(firstPoint, 1));
                for (let i = 1; i < points.length; i++) {
                    polylinePath.lineTo(Polyline.coordinate(points[i], 0), Polyline.coordinate(points[i], 1));
                }
                if (this.closedPath) {
                    polylinePath.closePath();
                }
            }
            this.polylinePathCache = polylinePath;
        }
        return this.polylinePathCache;
    }

    /** Returns the shape matching this polyline: its path stroked at its thickness. */
    private getShape(): java.awt.Shape {
        if (this.shapeCache == null) {
            this.shapeCache = new java.awt.BasicStroke(this.thickness).createStrokedShape(this.getPolylinePath());
        }
        return this.shapeCache;
    }

    /**
     * Moves this polyline of (<code>dx</code>, <code>dy</code>) units, each coordinate the float sum Java's <code>+=</code> stores
     * (Polyline.java:750-751, defect 279).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) if a point has fewer than two coordinates, the polyline unchanged (defect 77)
     */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (Polyline.java:746, defect 328)
        dy = Math.fround(dy);
        if (dx !== 0 || dy !== 0) {
            const points = this.getPoints();
            for (const point of points) {
                // a shorter point throws Java's ArrayIndexOutOfBoundsException, before any change (defect 77)
                const x = Objects.checkArrayIndex(0, point.length);
                point[x] = Math.fround(point[x] + dx);
                const y = Objects.checkArrayIndex(1, point.length);
                point[y] = Math.fround(point[y] + dy);
            }
            this.updatePoints(points);
        }
    }

    /** Returns a clone of this polyline, at no level. */
    public clone(): Polyline {
        const clone = super.clone() as Polyline;
        clone.level = null;
        return clone;
    }
}
Polyline["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.Elevatable"];

namespace Polyline {
    /** The styles of the ends of a polyline (Java enum). */
    export enum CapStyle {
        BUTT, SQUARE, ROUND
    }

    /** The styles of the joins between the segments of a polyline (Java enum). */
    export enum JoinStyle {
        BEVEL, MITER, ROUND, CURVED
    }

    /** The styles of the arrows at the ends of a polyline (Java enum). */
    export enum ArrowStyle {
        NONE, DELTA, OPEN, DISC
    }

    /**
     * The dash styles of a polyline. A Java enum with a method: each constant is a number here (its ordinal), and
     * <code>Polyline.DashStyle._$wrappers[constant]</code> holds its dash pattern and the methods of <code>java.lang.Enum</code>.
     */
    export enum DashStyle {
        SOLID, DOT, DASH, DASH_DOT, DASH_DOT_DOT, CUSTOMIZED
    }

    /** The object of one <code>DashStyle</code> constant: its dash pattern, name and ordinal. */
    export class DashStyle_$WRAPPER {
        protected _$ordinal: number;

        protected _$name: string;

        public constructor(_$ordinal: number, _$name: string) {
            this._$ordinal = _$ordinal;
            this._$name = _$name;
        }

        /**
         * Returns a new array describing the length of dashes and spaces between them for a 1 cm thick polyline, <code>null</code>
         * for <code>CUSTOMIZED</code>.
         */
        public getDashPattern(): number[] | null {
            switch (this._$ordinal) {
                case DashStyle.SOLID:
                    return [1, 0];
                case DashStyle.DOT:
                    return [1, 1];
                case DashStyle.DASH:
                    return [4, 2];
                case DashStyle.DASH_DOT:
                    return [8, 2, 2, 2];
                case DashStyle.DASH_DOT_DOT:
                    return [8, 2, 2, 2, 2, 2];
                default:
                    return null;
            }
        }

        /** Returns the name of this constant, as declared (<code>java.lang.Enum.name()</code>). */
        public name(): string {
            return this._$name;
        }

        /** Returns the position of this constant in the declaration, from 0 (<code>java.lang.Enum.ordinal()</code>). */
        public ordinal(): number {
            return this._$ordinal;
        }

        /**
         * Returns the difference of the ordinals of this constant and <code>other</code>, a constant or its wrapper
         * (<code>java.lang.Enum.compareTo</code>); a null <code>other</code> throws, as in Java (docs/FORK.md, defect 73).
         */
        public compareTo(other: DashStyle_$WRAPPER | DashStyle): number {
            return this._$ordinal - (typeof other === 'number' ? other : other._$ordinal);
        }
    }

    /**
     * The members JSweet's enums carry on the <code>DashStyle</code> object: declared, then assigned below, rather than written as a
     * namespace merged with the enum, whose nested ES5 output (<code>DashStyle = Polyline.DashStyle || (Polyline.DashStyle =
     * {})</code>) leaves a branch no call takes, mapped to the namespace's opening brace, which the coverage checker counts as real.
     */
    export declare namespace DashStyle {
        let __class: string;
        /** The wrapper of each constant, by ordinal. */
        let _$wrappers: { [ordinal: number]: DashStyle_$WRAPPER };
    }

    DashStyle.__class = "com.eteks.sweethome3d.model.Polyline.DashStyle";
    DashStyle._$wrappers = {
        0: new DashStyle_$WRAPPER(0, "SOLID"),
        1: new DashStyle_$WRAPPER(1, "DOT"),
        2: new DashStyle_$WRAPPER(2, "DASH"),
        3: new DashStyle_$WRAPPER(3, "DASH_DOT"),
        4: new DashStyle_$WRAPPER(4, "DASH_DOT_DOT"),
        5: new DashStyle_$WRAPPER(5, "CUSTOMIZED")
    };
}
