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
 * A dimension line in plan.
 * @author Emmanuel Puybaret
 */
class DimensionLine extends HomeObject implements Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.DimensionLine";

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['shapeCache', 'propertyChangeSupport'];

    private xStart: number;

    private yStart: number;

    private elevationStart: number;

    private xEnd: number;

    private yEnd: number;

    private elevationEnd: number;

    private offset: number;

    private endMarkSize: number;

    private pitch: number;

    private lengthStyle: TextStyle | null;

    private color: number | null;

    private visibleIn3D: boolean;

    private level: Level | null;

    private shapeCache: java.awt.Shape | null;

    /**
     * Creates a dimension line from (<code>xStart</code>, <code>yStart</code>) to (<code>xEnd</code>, <code>yEnd</code>), with a
     * given offset.
     * @java DimensionLine(float,float,float,float,float)
     */
    public constructor(xStart: number, yStart: number, xEnd: number, yEnd: number, offset: number);
    /**
     * Creates a dimension line from (<code>xStart</code>, <code>yStart</code>, <code>elevationStart</code>) to (<code>xEnd</code>,
     * <code>yEnd</code>, <code>elevationEnd</code>), with a given offset.
     * @java DimensionLine(float,float,float,float,float,float,float)
     */
    public constructor(xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number, elevationEnd: number,
                       offset: number);
    /**
     * Creates a dimension line from (<code>xStart</code>, <code>yStart</code>) to (<code>xEnd</code>, <code>yEnd</code>), with a
     * given offset.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java DimensionLine(java.lang.String,float,float,float,float,float)
     */
    public constructor(id: string | null, xStart: number, yStart: number, xEnd: number, yEnd: number, offset: number);
    /**
     * Creates a dimension line from (<code>xStart</code>, <code>yStart</code>, <code>elevationStart</code>) to (<code>xEnd</code>,
     * <code>yEnd</code>, <code>elevationEnd</code>), with a given offset.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java DimensionLine(java.lang.String,float,float,float,float,float,float,float)
     */
    public constructor(id: string | null, xStart: number, yStart: number, elevationStart: number, xEnd: number, yEnd: number,
                       elevationEnd: number, offset: number);
    public constructor(arg0: string | number | null, arg1: number, arg2: number, arg3: number, arg4: number, arg5?: number,
                       arg6?: number, arg7?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401). The parameters are named by their position: each branch is one of
        // the shapes above, which names them.
        if (arguments.length === 5) {
            // (xStart, yStart, xEnd, yEnd, offset)
            super(HomeObject.createId("dimensionLine"));
            this.xStart = arg0 as number;
            this.yStart = arg1;
            this.elevationStart = 0;
            this.xEnd = arg2;
            this.yEnd = arg3;
            this.elevationEnd = 0;
            this.offset = arg4;
        } else if (arguments.length === 7) {
            // (xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset)
            super(HomeObject.createId("dimensionLine"));
            this.xStart = arg0 as number;
            this.yStart = arg1;
            this.elevationStart = arg2;
            this.xEnd = arg3;
            this.yEnd = arg4;
            this.elevationEnd = arg5 as number;
            this.offset = arg6 as number;
        } else if (arguments.length === 6) {
            // (id, xStart, yStart, xEnd, yEnd, offset)
            super(arg0 as string | null);
            this.xStart = arg1;
            this.yStart = arg2;
            this.elevationStart = 0;
            this.xEnd = arg3;
            this.yEnd = arg4;
            this.elevationEnd = 0;
            this.offset = arg5 as number;
        } else {
            // (id, xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset)
            super(arg0 as string | null);
            this.xStart = arg1;
            this.yStart = arg2;
            this.elevationStart = arg3;
            this.xEnd = arg4;
            this.yEnd = arg5 as number;
            this.elevationEnd = arg6 as number;
            this.offset = arg7 as number;
        }
        // Java's float parameters of the constructors (DimensionLine.java:65-103, defect 329)
        this.xStart = Math.fround(this.xStart);
        this.yStart = Math.fround(this.yStart);
        this.elevationStart = Math.fround(this.elevationStart);
        this.xEnd = Math.fround(this.xEnd);
        this.yEnd = Math.fround(this.yEnd);
        this.elevationEnd = Math.fround(this.elevationEnd);
        this.offset = Math.fround(this.offset);
        this.endMarkSize = 10;
        this.pitch = 0;
        this.lengthStyle = null;
        this.color = null;
        this.visibleIn3D = false;
        this.level = null;
        this.shapeCache = null;
    }

    /** Returns the start point abscissa of this dimension line. */
    public getXStart(): number {
        return this.xStart;
    }

    /** Sets the start point abscissa of this dimension line and fires an <code>X_START</code> change when it is another one. */
    public setXStart(xStart: number): void {
        xStart = Math.fround(xStart); // Java's float parameter (defect 329)
        if (xStart !== this.xStart) {
            const oldXStart = this.xStart;
            this.xStart = xStart;
            this.shapeCache = null;
            this.firePropertyChange("X_START", oldXStart, xStart);
        }
    }

    /** Returns the start point ordinate of this dimension line. */
    public getYStart(): number {
        return this.yStart;
    }

    /** Sets the start point ordinate of this dimension line and fires a <code>Y_START</code> change when it is another one. */
    public setYStart(yStart: number): void {
        yStart = Math.fround(yStart); // Java's float parameter (defect 329)
        if (yStart !== this.yStart) {
            const oldYStart = this.yStart;
            this.yStart = yStart;
            this.shapeCache = null;
            this.firePropertyChange("Y_START", oldYStart, yStart);
        }
    }

    /** Returns the start point elevation of this dimension line. */
    public getElevationStart(): number {
        return this.elevationStart;
    }

    /**
     * Sets the start point elevation of this dimension line and fires an <code>ELEVATION_START</code> change when it is another
     * one.
     */
    public setElevationStart(elevationStart: number): void {
        elevationStart = Math.fround(elevationStart); // Java's float parameter (defect 329)
        if (elevationStart !== this.elevationStart) {
            const oldElevationStart = this.elevationStart;
            this.elevationStart = elevationStart;
            this.shapeCache = null;
            this.firePropertyChange("ELEVATION_START", oldElevationStart, elevationStart);
        }
    }

    /** Returns the end point abscissa of this dimension line. */
    public getXEnd(): number {
        return this.xEnd;
    }

    /** Sets the end point abscissa of this dimension line and fires an <code>X_END</code> change when it is another one. */
    public setXEnd(xEnd: number): void {
        xEnd = Math.fround(xEnd); // Java's float parameter (defect 329)
        if (xEnd !== this.xEnd) {
            const oldXEnd = this.xEnd;
            this.xEnd = xEnd;
            this.shapeCache = null;
            this.firePropertyChange("X_END", oldXEnd, xEnd);
        }
    }

    /** Returns the end point ordinate of this dimension line. */
    public getYEnd(): number {
        return this.yEnd;
    }

    /** Sets the end point ordinate of this dimension line and fires a <code>Y_END</code> change when it is another one. */
    public setYEnd(yEnd: number): void {
        yEnd = Math.fround(yEnd); // Java's float parameter (defect 329)
        if (yEnd !== this.yEnd) {
            const oldYEnd = this.yEnd;
            this.yEnd = yEnd;
            this.shapeCache = null;
            this.firePropertyChange("Y_END", oldYEnd, yEnd);
        }
    }

    /** Returns the end point elevation of this dimension line. */
    public getElevationEnd(): number {
        return this.elevationEnd;
    }

    /** Sets the end point elevation of this dimension line and fires an <code>ELEVATION_END</code> change when it is another one. */
    public setElevationEnd(elevationEnd: number): void {
        elevationEnd = Math.fround(elevationEnd); // Java's float parameter (defect 329)
        if (elevationEnd !== this.elevationEnd) {
            const oldElevationEnd = this.elevationEnd;
            this.elevationEnd = elevationEnd;
            this.shapeCache = null;
            this.firePropertyChange("ELEVATION_END", oldElevationEnd, elevationEnd);
        }
    }

    /**
     * Returns <code>true</code> if this dimension line is an elevation (vertical) dimension line: its ends are one point in plan,
     * at two elevations.
     */
    public isElevationDimensionLine(): boolean {
        return this.xStart === this.xEnd && this.yStart === this.yEnd && this.elevationStart !== this.elevationEnd;
    }

    /** Returns the offset of this dimension line. */
    public getOffset(): number {
        return this.offset;
    }

    /** Sets the offset of this dimension line and fires an <code>OFFSET</code> change when it is another one. */
    public setOffset(offset: number): void {
        offset = Math.fround(offset); // Java's float parameter (defect 329)
        if (offset !== this.offset) {
            const oldOffset = this.offset;
            this.offset = offset;
            this.shapeCache = null;
            this.firePropertyChange("OFFSET", oldOffset, offset);
        }
    }

    /** Returns the pitch angle in radians of this dimension line around its axis. */
    public getPitch(): number {
        return this.pitch;
    }

    /** Sets the pitch angle of this dimension line and fires a <code>PITCH</code> change when it is another one. */
    public setPitch(pitch: number): void {
        pitch = Math.fround(pitch); // Java's float parameter (defect 329)
        if (pitch !== this.pitch) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.shapeCache = null;
            this.firePropertyChange("PITCH", oldPitch, pitch);
        }
    }

    /** Returns the length of this dimension line, between its ends in 3D, computed in floats as Java's (defect 123). */
    public getLength(): number {
        const deltaX = Math.fround(this.xEnd - this.xStart);
        const deltaY = Math.fround(this.yEnd - this.yStart);
        const deltaElevation = Math.fround(this.elevationEnd - this.elevationStart);
        return Math.fround(Math.sqrt(Math.fround(Math.fround(Math.fround(deltaX * deltaX) + Math.fround(deltaY * deltaY))
            + Math.fround(deltaElevation * deltaElevation))));
    }

    /** Returns the text style used to display the length of this dimension line. */
    public getLengthStyle(): TextStyle | null {
        return this.lengthStyle;
    }

    /**
     * Sets the text style used to display the length of this dimension line and fires a <code>LENGTH_STYLE</code> change when it
     * is another one.
     */
    public setLengthStyle(lengthStyle: TextStyle | null): void {
        if (lengthStyle !== this.lengthStyle) {
            const oldLengthStyle = this.lengthStyle;
            this.lengthStyle = lengthStyle;
            this.firePropertyChange("LENGTH_STYLE", oldLengthStyle, lengthStyle);
        }
    }

    /** Returns the color used to display the text of this dimension line. */
    public getColor(): number | null {
        return this.color;
    }

    /** Sets the color used to display the text of this dimension line and fires a <code>COLOR</code> change when it is another one. */
    public setColor(color: number | null): void {
        if (color !== this.color) {
            const oldColor = this.color;
            this.color = color;
            this.firePropertyChange("COLOR", oldColor, color);
        }
    }

    /** Returns the size of the marks drawn at the ends of this dimension line. */
    public getEndMarkSize(): number {
        return this.endMarkSize;
    }

    /**
     * Sets the size of the marks drawn at the ends of this dimension line and fires an <code>END_MARK_SIZE</code> change when it
     * is another one.
     */
    public setEndMarkSize(endMarkSize: number): void {
        endMarkSize = Math.fround(endMarkSize); // Java's float parameter (defect 329)
        if (endMarkSize !== this.endMarkSize) {
            const oldEndMarkSize = this.endMarkSize;
            this.endMarkSize = endMarkSize;
            this.shapeCache = null;
            this.firePropertyChange("END_MARK_SIZE", oldEndMarkSize, endMarkSize);
        }
    }

    /** Returns <code>true</code> if this dimension line should be displayed in 3D. */
    public isVisibleIn3D(): boolean {
        return this.visibleIn3D;
    }

    /** Sets whether this dimension line should be displayed in 3D and fires a <code>VISIBLE_IN_3D</code> change when it changes. */
    public setVisibleIn3D(visibleIn3D: boolean): void {
        if (visibleIn3D !== this.visibleIn3D) {
            this.visibleIn3D = visibleIn3D;
            this.firePropertyChange("VISIBLE_IN_3D", !visibleIn3D, visibleIn3D);
        }
    }

    /** Returns the level which this dimension line belongs to. */
    public getLevel(): Level | null {
        return this.level;
    }

    /** Sets the level of this dimension line and fires a <code>LEVEL</code> change when it is another one. */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this dimension line is at the given <code>level</code> or at a level with the same elevation
     * and a smaller elevation index, or if the elevation of its highest end is higher than <code>level</code> elevation (a float sum,
     * defect 99).
     */
    public isAtLevel(level: Level | null): boolean {
        if (this.level === level) {
            return true;
        } else if (this.level != null && level != null) {
            const dimensionLineLevelElevation = this.level.getElevation();
            const levelElevation = level.getElevation();
            return dimensionLineLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex()
                || dimensionLineLevelElevation < levelElevation
                    && Math.fround(dimensionLineLevelElevation + Math.max(this.elevationStart, this.elevationEnd)) > levelElevation;
        } else {
            return false;
        }
    }

    /**
     * Returns the points of the rectangle surrounding this dimension line and its extension lines: a new array of the 4 (x,y)
     * coordinates of the rectangle, turned by the pitch for an elevation dimension line, computed in floats as Java's (defect 124).
     */
    public getPoints(): number[][] {
        const angle = this.isElevationDimensionLine() ? this.pitch : this.getAngleInPlan();
        const dx = DimensionLine.offsetX(angle, this.offset);
        const dy = DimensionLine.offsetY(angle, this.offset);
        return [[this.xStart, this.yStart], [Math.fround(this.xStart + dx), Math.fround(this.yStart + dy)],
                [Math.fround(this.xEnd + dx), Math.fround(this.yEnd + dy)], [this.xEnd, this.yEnd]];
    }

    /**
     * Returns <code>true</code> if this dimension line intersects with the horizontal rectangle which opposite corners are at
     * points (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 215)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this dimension line contains the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code>.
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:460, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return DimensionLine.containsShapeAtWithMargin(this.getShape(), x, y, margin);
    }

    /**
     * Returns <code>true</code> if the middle point of this dimension line is the point at (<code>x</code>, <code>y</code>) with a
     * given <code>margin</code>; always <code>false</code> for a line between two elevations. Computed in floats as Java's (defect 125).
     */
    public isMiddlePointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:469, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (this.elevationStart === this.elevationEnd) {
            const angle = this.getAngleInPlan();
            const xMiddle = Math.fround(Math.fround(Math.fround(this.xStart + this.xEnd) / 2) + DimensionLine.offsetX(angle, this.offset));
            const yMiddle = Math.fround(Math.fround(Math.fround(this.yStart + this.yEnd) / 2) + DimensionLine.offsetY(angle, this.offset));
            return Math.abs(Math.fround(x - xMiddle)) <= margin && Math.abs(Math.fround(y - yMiddle)) <= margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the extension line at the start of this dimension line contains the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code> around the extension line; always <code>false</code> for a line between two
     * elevations. (The Java name, with its typo.) The extension line ends at a float sum as Java's (defect 126).
     */
    public containsStartExtensionLinetAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:487, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return this.containsExtensionLineAt(this.xStart, this.yStart, x, y, margin);
    }

    /**
     * Returns <code>true</code> if the extension line at the end of this dimension line contains the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code> around the extension line; always <code>false</code> for a line between two
     * elevations. The extension line ends at a float sum as Java's (defect 127).
     */
    public containsEndExtensionLineAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:504, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return this.containsExtensionLineAt(this.xEnd, this.yEnd, x, y, margin);
    }

    /**
     * Returns <code>true</code> if the extension line from the end at (<code>xEnd</code>, <code>yEnd</code>) contains the point at
     * (<code>x</code>, <code>y</code>) with a given <code>margin</code>, for a line at one elevation.
     */
    private containsExtensionLineAt(xEnd: number, yEnd: number, x: number, y: number, margin: number): boolean {
        if (this.elevationStart === this.elevationEnd) {
            const angle = this.getAngleInPlan();
            const extensionLine = new java.awt.geom.Line2D.Float(xEnd, yEnd,
                Math.fround(xEnd + DimensionLine.offsetX(angle, this.offset)), Math.fround(yEnd + DimensionLine.offsetY(angle, this.offset)));
            return DimensionLine.containsShapeAtWithMargin(extensionLine, x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the top point of the end mark of this dimension line is the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code>; always <code>false</code> for a line at one elevation. Computed in floats as
     * Java's (defect 128).
     */
    public isTopPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:521, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (this.elevationStart !== this.elevationEnd) {
            const angle = this.getAngleInPlanOrPitch();
            const distance = Math.fround(this.offset - Math.fround(Math.fround(this.endMarkSize / 2) * this.getOffsetSide()));
            return this.isStartMovedByAt(DimensionLine.offsetX(angle, distance), DimensionLine.offsetY(angle, distance), x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the right point of the end mark of this dimension line is the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code>; always <code>false</code> for a line at one elevation. Computed in floats as
     * Java's (defect 129).
     */
    public isRightPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:540, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (this.elevationStart !== this.elevationEnd) {
            const angle = this.getAngleInPlanOrPitch();
            const sin = Math.fround(Math.sin(angle));
            const cos = Math.fround(Math.cos(angle));
            return this.isStartMovedByAt(Math.fround(Math.fround(-sin * this.offset) + Math.fround(Math.fround(cos * this.endMarkSize) / 2)),
                Math.fround(Math.fround(cos * this.offset) + Math.fround(Math.fround(sin * this.endMarkSize) / 2)), x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the bottom left point of the end mark of this dimension line is the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code>; always <code>false</code> for a line at one elevation. Computed in floats as
     * Java's (defect 130).
     */
    public isBottomPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:561, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (this.elevationStart !== this.elevationEnd) {
            const angle = this.getAngleInPlanOrPitch();
            const distance = Math.fround(this.offset + Math.fround(Math.fround(this.endMarkSize / 2) * this.getOffsetSide()));
            return this.isStartMovedByAt(DimensionLine.offsetX(angle, distance), DimensionLine.offsetY(angle, distance), x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the left point of the end mark of this dimension line is the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code>; always <code>false</code> for a line at one elevation. Computed in floats as
     * Java's (defect 131).
     */
    public isLeftPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (DimensionLine.java:580, defect 488)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (this.elevationStart !== this.elevationEnd) {
            const angle = this.getAngleInPlanOrPitch();
            const sin = Math.fround(Math.sin(angle));
            const cos = Math.fround(Math.cos(angle));
            return this.isStartMovedByAt(Math.fround(Math.fround(-sin * this.offset) - Math.fround(Math.fround(cos * this.endMarkSize) / 2)),
                Math.fround(Math.fround(cos * this.offset) - Math.fround(Math.fround(sin * this.endMarkSize) / 2)), x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the start of this dimension line moved by (<code>dx</code>, <code>dy</code>) is the point at
     * (<code>x</code>, <code>y</code>) with a given <code>margin</code>: the moved start and the square of the margin are floats, as
     * Java's.
     */
    private isStartMovedByAt(dx: number, dy: number, x: number, y: number, margin: number): boolean {
        return java.awt.geom.Point2D.distanceSq(x, y, Math.fround(this.xStart + dx), Math.fround(this.yStart + dy))
            <= Math.fround(margin * margin);
    }

    /** Returns the abscissa of the offset vector of <code>length</code> at <code>angle</code>: <code>(float)-Math.sin(angle) * length</code>. */
    private static offsetX(angle: number, length: number): number {
        return Math.fround(Math.fround(-Math.sin(angle)) * length);
    }

    /** Returns the ordinate of the offset vector of <code>length</code> at <code>angle</code>: <code>(float)Math.cos(angle) * length</code>. */
    private static offsetY(angle: number, length: number): number {
        return Math.fround(Math.fround(Math.cos(angle)) * length);
    }

    /** Returns the side of the offset: 1 or -1 as its sign, -1 for an offset 0. */
    private getOffsetSide(): number {
        const sign = Math.signum(this.offset);
        return sign === 0 ? -1 : sign;
    }

    /**
     * Returns the angle in plan of this dimension line, from its start to its end: Math.atan2 of their differences, which are floats in
     * Java (defect 122).
     */
    private getAngleInPlan(): number {
        return Math.atan2(Math.fround(this.yEnd - this.yStart), Math.fround(this.xEnd - this.xStart));
    }

    /** Returns the angle in plan of this dimension line, or its pitch when its ends are one point in plan. */
    private getAngleInPlanOrPitch(): number {
        return this.yEnd !== this.yStart || this.xEnd !== this.xStart ? this.getAngleInPlan() : this.pitch;
    }

    /**
     * Returns <code>true</code> if <code>shape</code> contains the point at (<code>x</code>, <code>y</code>), or intersects the square
     * of <code>margin</code> around it, computed in floats as Java's (defect 98).
     */
    private static containsShapeAtWithMargin(shape: java.awt.Shape, x: number, y: number, margin: number): boolean {
        if (margin === 0) {
            return shape.contains(x, y);
        } else {
            return shape.intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns the shape of this dimension line, built once until a change: the line and its end extension line, or the circle of
     * its end mark for a line between two elevations, then its start extension line.
     */
    private getShape(): java.awt.Shape {
        if (this.shapeCache == null) {
            const angle = this.getAngleInPlanOrPitch();
            const dx = DimensionLine.offsetX(angle, this.offset);
            const dy = DimensionLine.offsetY(angle, this.offset);
            // the ends moved by the offset, float sums as Java's (defect 132)
            const xStartMoved = Math.fround(this.xStart + dx);
            const yStartMoved = Math.fround(this.yStart + dy);
            const xEndMoved = Math.fround(this.xEnd + dx);
            const yEndMoved = Math.fround(this.yEnd + dy);
            const dimensionLineShape = new java.awt.geom.GeneralPath();
            if (this.elevationStart === this.elevationEnd) {
                dimensionLineShape.append(new java.awt.geom.Line2D.Float(xStartMoved, yStartMoved, xEndMoved, yEndMoved), false);
                dimensionLineShape.append(new java.awt.geom.Line2D.Float(this.xEnd, this.yEnd, xEndMoved, yEndMoved), false);
            } else {
                const halfEndMarkSize = Math.fround(this.endMarkSize / 2);
                // Java's Ellipse2D.Float appended through its path iterator: the float points of EllipseIterator and of a Path2D.Float,
                // which geom.js computes in doubles (defect 173)
                dimensionLineShape.append(Path2DFloat.ellipse(Math.fround(xStartMoved - halfEndMarkSize),
                    Math.fround(yStartMoved - halfEndMarkSize), this.endMarkSize, this.endMarkSize, null), false);
            }
            dimensionLineShape.append(new java.awt.geom.Line2D.Float(this.xStart, this.yStart, xStartMoved, yStartMoved), false);
            this.shapeCache = dimensionLineShape;
        }
        return this.shapeCache;
    }

    /** Moves this dimension line of (<code>dx</code>, <code>dy</code>) units, its ends the float sums Java stores (DimensionLine.java:642-647, defect 281). */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (DimensionLine.java:642, defect 329)
        dy = Math.fround(dy);
        this.setXStart(Math.fround(this.getXStart() + dx));
        this.setYStart(Math.fround(this.getYStart() + dy));
        this.setXEnd(Math.fround(this.getXEnd() + dx));
        this.setYEnd(Math.fround(this.getYEnd() + dy));
    }

    /** Returns a clone of this dimension line, which belongs to no level. */
    public clone(): DimensionLine {
        const clone = super.clone() as DimensionLine;
        clone.level = null;
        return clone;
    }
}
DimensionLine["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.Elevatable"];
