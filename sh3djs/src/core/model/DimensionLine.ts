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
 * Creates a dimension line from (<code>xStart</code>, <code>yStart</code>, <code>elevationStart</code>)
 * to (<code>xEnd</code>, <code>yEnd</code>, <code>elevationEnd</code>), with a given offset.
 * @param {string} id
 * @param {number} xStart
 * @param {number} yStart
 * @param {number} elevationStart
 * @param {number} xEnd
 * @param {number} yEnd
 * @param {number} elevationEnd
 * @param {number} offset
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class DimensionLine extends HomeObject implements Selectable, Elevatable {
    /*private*/ xStart: number;

    /*private*/ yStart: number;

    /*private*/ elevationStart: number;

    /*private*/ xEnd: number;

    /*private*/ yEnd: number;

    /*private*/ elevationEnd: number;

    /*private*/ offset: number;

    /*private*/ endMarkSize: number;

    /*private*/ pitch: number;

    /*private*/ lengthStyle: TextStyle;

    /*private*/ color: number;

    /*private*/ visibleIn3D: boolean;

    /*private*/ level: Level;

    /*private*/ shapeCache: java.awt.Shape;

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
    public constructor(idOrXStart: string | number | null, xStartOrYStart: number, yStartOrElevationStartOrXEnd: number,
                       elevationStartOrXEndOrYEnd: number, xEndOrYEndOrOffset: number, yEndOrElevationEndOrOffset?: number,
                       elevationEndOrOffset?: number, offset?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 5) {
            super(HomeObject.createId("dimensionLine"));
            this.xStart = idOrXStart as number;
            this.yStart = xStartOrYStart;
            this.elevationStart = 0;
            this.xEnd = yStartOrElevationStartOrXEnd;
            this.yEnd = elevationStartOrXEndOrYEnd;
            this.elevationEnd = 0;
            this.offset = xEndOrYEndOrOffset;
        } else if (arguments.length === 7) {
            super(HomeObject.createId("dimensionLine"));
            this.xStart = idOrXStart as number;
            this.yStart = xStartOrYStart;
            this.elevationStart = yStartOrElevationStartOrXEnd;
            this.xEnd = elevationStartOrXEndOrYEnd;
            this.yEnd = xEndOrYEndOrOffset;
            this.elevationEnd = yEndOrElevationEndOrOffset as number;
            this.offset = elevationEndOrOffset as number;
        } else if (arguments.length === 6) {
            super(idOrXStart as string | null);
            this.xStart = xStartOrYStart;
            this.yStart = yStartOrElevationStartOrXEnd;
            this.elevationStart = 0;
            this.xEnd = elevationStartOrXEndOrYEnd;
            this.yEnd = xEndOrYEndOrOffset;
            this.elevationEnd = 0;
            this.offset = yEndOrElevationEndOrOffset as number;
        } else {
            super(idOrXStart as string | null);
            this.xStart = xStartOrYStart;
            this.yStart = yStartOrElevationStartOrXEnd;
            this.elevationStart = elevationStartOrXEndOrYEnd;
            this.xEnd = xEndOrYEndOrOffset;
            this.yEnd = yEndOrElevationEndOrOffset as number;
            this.elevationEnd = elevationEndOrOffset as number;
            this.offset = offset as number;
        }
        this.endMarkSize = 10;
        this.pitch = 0;
        this.lengthStyle = null;
        this.color = null;
        this.visibleIn3D = false;
        this.level = null;
        this.shapeCache = null;
    }

    /**
     * Returns the start point abscissa of this dimension line.
     * @return {number}
     */
    public getXStart(): number {
        return this.xStart;
    }

    /**
     * Sets the start point abscissa of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} xStart
     */
    public setXStart(xStart: number) {
        if (xStart !== this.xStart){
            const oldXStart: number = this.xStart;
            this.xStart = xStart;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"X_START", oldXStart, xStart);
        }
    }

    /**
     * Returns the start point ordinate of this dimension line.
     * @return {number}
     */
    public getYStart(): number {
        return this.yStart;
    }

    /**
     * Sets the start point ordinate of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} yStart
     */
    public setYStart(yStart: number) {
        if (yStart !== this.yStart){
            const oldYStart: number = this.yStart;
            this.yStart = yStart;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"Y_START", oldYStart, yStart);
        }
    }

    /**
     * Returns the start point elevation of this dimension line.
     * @return {number}
     */
    public getElevationStart(): number {
        return this.elevationStart;
    }

    /**
     * Sets the start point elevation of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} elevationStart
     */
    public setElevationStart(elevationStart: number) {
        if (elevationStart !== this.elevationStart){
            const oldElevationStart: number = this.elevationStart;
            this.elevationStart = elevationStart;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"ELEVATION_START", oldElevationStart, elevationStart);
        }
    }

    /**
     * Returns the end point abscissa of this dimension line.
     * @return {number}
     */
    public getXEnd(): number {
        return this.xEnd;
    }

    /**
     * Sets the end point abscissa of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} xEnd
     */
    public setXEnd(xEnd: number) {
        if (xEnd !== this.xEnd){
            const oldXEnd: number = this.xEnd;
            this.xEnd = xEnd;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"X_END", oldXEnd, xEnd);
        }
    }

    /**
     * Returns the end point ordinate of this dimension line.
     * @return {number}
     */
    public getYEnd(): number {
        return this.yEnd;
    }

    /**
     * Sets the end point ordinate of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} yEnd
     */
    public setYEnd(yEnd: number) {
        if (yEnd !== this.yEnd){
            const oldYEnd: number = this.yEnd;
            this.yEnd = yEnd;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"Y_END", oldYEnd, yEnd);
        }
    }

    /**
     * Returns the end point elevation of this dimension line.
     * @return {number}
     */
    public getElevationEnd(): number {
        return this.elevationEnd;
    }

    /**
     * Sets the end point elevation of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} elevationEnd
     */
    public setElevationEnd(elevationEnd: number) {
        if (elevationEnd !== this.elevationEnd){
            const oldElevationEnd: number = this.elevationEnd;
            this.elevationEnd = elevationEnd;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"ELEVATION_END", oldElevationEnd, elevationEnd);
        }
    }

    /**
     * Returns <code>true</code> if this dimension line is an elevation (vertical) dimension line.
     * @return {boolean}
     */
    public isElevationDimensionLine(): boolean {
        return this.xStart === this.xEnd && this.yStart === this.yEnd && this.elevationStart !== this.elevationEnd;
    }

    /**
     * Returns the offset of this dimension line.
     * @return {number}
     */
    public getOffset(): number {
        return this.offset;
    }

    /**
     * Sets the offset of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} offset
     */
    public setOffset(offset: number) {
        if (offset !== this.offset){
            const oldOffset: number = this.offset;
            this.offset = offset;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"OFFSET", oldOffset, offset);
        }
    }

    /**
     * Returns the pitch angle in radians of this dimension line around its axis.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the pitch angle of this dimension line. Once this dimension line
     * is updated, listeners added to this dimension line will receive a change notification.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch !== this.pitch){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the length of this dimension line.
     * @return {number}
     */
    public getLength(): number {
        const deltaX: number = this.xEnd - this.xStart;
        const deltaY: number = this.yEnd - this.yStart;
        const deltaElevation: number = this.elevationEnd - this.elevationStart;
        return <number>Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaElevation * deltaElevation);
    }

    /**
     * Returns the text style used to display dimension line length.
     * @return {TextStyle}
     */
    public getLengthStyle(): TextStyle {
        return this.lengthStyle;
    }

    /**
     * Sets the text style used to display dimension line length.
     * Once this dimension line is updated, listeners added to it will receive a change notification.
     * @param {TextStyle} lengthStyle
     */
    public setLengthStyle(lengthStyle: TextStyle) {
        if (lengthStyle !== this.lengthStyle){
            const oldLengthStyle: TextStyle = this.lengthStyle;
            this.lengthStyle = lengthStyle;
            this.firePropertyChange(/* name */"LENGTH_STYLE", oldLengthStyle, lengthStyle);
        }
    }

    /**
     * Returns the color used to display the text of this dimension line.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the color used to display the text of this dimension line.
     * Once this dimension line is updated, listeners added to this dimension line
     * will receive a change notification.
     * @param {number} color
     */
    public setColor(color: number) {
        if (color !== this.color){
            const oldColor: number = this.color;
            this.color = color;
            this.firePropertyChange(/* name */"COLOR", oldColor, color);
        }
    }

    /**
     * Returns the size of marks drawn at the end of the dimension line.
     * @return {number}
     */
    public getEndMarkSize(): number {
        return this.endMarkSize;
    }

    /**
     * Sets the size of marks drawn at the end of the dimension line.
     * @param {number} endMarkSize
     */
    public setEndMarkSize(endMarkSize: number) {
        if (endMarkSize !== this.endMarkSize){
            const oldEndMarkSize: number = this.endMarkSize;
            this.endMarkSize = endMarkSize;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"END_MARK_SIZE", oldEndMarkSize, endMarkSize);
        }
    }

    /**
     * Returns <code>true</code> if this dimension line should be displayed in 3D.
     * @return {boolean}
     */
    public isVisibleIn3D(): boolean {
        return this.visibleIn3D;
    }

    /**
     * Sets whether this dimension line should be displayed in 3D.
     * Once this dimension line is updated, listeners added to this dimension line
     * will receive a change notification.
     * @param {boolean} visibleIn3D
     */
    public setVisibleIn3D(visibleIn3D: boolean) {
        if (visibleIn3D !== this.visibleIn3D){
            this.visibleIn3D = visibleIn3D;
            this.firePropertyChange(/* name */"VISIBLE_IN_3D", !visibleIn3D, visibleIn3D);
        }
    }

    /**
     * Returns the level which this dimension line belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this dimension line. Once this dimension line is updated,
     * listeners added to this dimension line will receive a change notification.
     * @param {Level} level
     */
    public setLevel(level: Level) {
        if (level !== this.level){
            const oldLevel: Level = this.level;
            this.level = level;
            this.firePropertyChange(/* name */"LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this dimension line is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index
     * or if the elevation of its highest end is higher than <code>level</code> elevation.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        if (this.level === level){
            return true;
        } else if (this.level != null && level != null){
            const dimensionLineLevelElevation: number = this.level.getElevation();
            const levelElevation: number = level.getElevation();
            return dimensionLineLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex() || dimensionLineLevelElevation < levelElevation && dimensionLineLevelElevation + Math.max(this.elevationStart, this.elevationEnd) > levelElevation;
        } else {
            return false;
        }
    }

    /**
     * Returns the points of the rectangle surrounding
     * this dimension line and its extension lines.
     * @return {float[][]} an array of the 4 (x,y) coordinates of the rectangle.
     */
    public getPoints(): number[][] {
        const angle: number = this.isElevationDimensionLine() ? this.pitch : Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart);
        const dx: number = <number>-Math.sin(angle) * this.offset;
        const dy: number = <number>Math.cos(angle) * this.offset;
        return [[this.xStart, this.yStart], [this.xStart + dx, this.yStart + dy], [this.xEnd + dx, this.yEnd + dy], [this.xEnd, this.yEnd]];
    }

    /**
     * Returns <code>true</code> if this dimension line intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {boolean}
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        const rectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(x0, y0, 0, 0);
        rectangle.add(x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this dimension line contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        return this.containsShapeAtWithMargin(this.getShape(), x, y, margin);
    }

    /**
     * Returns <code>true</code> if the middle point of this dimension line
     * is the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isMiddlePointAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart === this.elevationEnd){
            const angle: number = Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart);
            const dx: number = <number>-Math.sin(angle) * this.offset;
            const dy: number = <number>Math.cos(angle) * this.offset;
            const xMiddle: number = (this.xStart + this.xEnd) / 2 + dx;
            const yMiddle: number = (this.yStart + this.yEnd) / 2 + dy;
            return Math.abs(x - xMiddle) <= margin && Math.abs(y - yMiddle) <= margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the extension line at the start of this dimension line
     * contains the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code> around the extension line.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsStartExtensionLinetAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart === this.elevationEnd){
            const angle: number = Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart);
            const startExtensionLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(this.xStart, this.yStart, this.xStart + <number>-Math.sin(angle) * this.offset, this.yStart + <number>Math.cos(angle) * this.offset);
            return this.containsShapeAtWithMargin(startExtensionLine, x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the extension line at the end of this dimension line
     * contains the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code> around the extension line.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsEndExtensionLineAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart === this.elevationEnd){
            const angle: number = Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart);
            const endExtensionLine: java.awt.geom.Line2D = new java.awt.geom.Line2D.Float(this.xEnd, this.yEnd, this.xEnd + <number>-Math.sin(angle) * this.offset, this.yEnd + <number>Math.cos(angle) * this.offset);
            return this.containsShapeAtWithMargin(endExtensionLine, x, y, margin);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the top point of this dimension line is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isTopPointAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart !== this.elevationEnd){
            const angle: number = this.yEnd !== this.yStart || this.xEnd !== this.xStart ? Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart) : this.pitch;
            const dx: number = <number>-Math.sin(angle) * (this.offset - this.endMarkSize / 2 * (Math.signum(this.offset) === 0 ? -1 : Math.signum(this.offset)));
            const dy: number = <number>Math.cos(angle) * (this.offset - this.endMarkSize / 2 * (Math.signum(this.offset) === 0 ? -1 : Math.signum(this.offset)));
            const distanceSquareToTopPoint: number = java.awt.geom.Point2D.distanceSq(x, y, this.xStart + dx, this.yStart + dy);
            return distanceSquareToTopPoint <= margin * margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the right point of this dimension line is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isRightPointAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart !== this.elevationEnd){
            const angle: number = this.yEnd !== this.yStart || this.xEnd !== this.xStart ? Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart) : this.pitch;
            const sin: number = <number>Math.sin(angle);
            const cos: number = <number>Math.cos(angle);
            const dx: number = -sin * this.offset + cos * this.endMarkSize / 2;
            const dy: number = cos * this.offset + sin * this.endMarkSize / 2;
            const distanceSquareToTopPoint: number = java.awt.geom.Point2D.distanceSq(x, y, this.xStart + dx, this.yStart + dy);
            return distanceSquareToTopPoint <= margin * margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the bottom left point of this dimension line is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isBottomPointAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart !== this.elevationEnd){
            const angle: number = this.yEnd !== this.yStart || this.xEnd !== this.xStart ? Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart) : this.pitch;
            const dx: number = <number>-Math.sin(angle) * (this.offset + this.endMarkSize / 2 * (Math.signum(this.offset) === 0 ? -1 : Math.signum(this.offset)));
            const dy: number = <number>Math.cos(angle) * (this.offset + this.endMarkSize / 2 * (Math.signum(this.offset) === 0 ? -1 : Math.signum(this.offset)));
            const distanceSquareToTopPoint: number = java.awt.geom.Point2D.distanceSq(x, y, this.xStart + dx, this.yStart + dy);
            return distanceSquareToTopPoint <= margin * margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the left point of this dimension line is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isLeftPointAt(x: number, y: number, margin: number): boolean {
        if (this.elevationStart !== this.elevationEnd){
            const angle: number = this.yEnd !== this.yStart || this.xEnd !== this.xStart ? Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart) : this.pitch;
            const sin: number = <number>Math.sin(angle);
            const cos: number = <number>Math.cos(angle);
            const dx: number = -sin * this.offset - cos * this.endMarkSize / 2;
            const dy: number = cos * this.offset - sin * this.endMarkSize / 2;
            const distanceSquareToTopPoint: number = java.awt.geom.Point2D.distanceSq(x, y, this.xStart + dx, this.yStart + dy);
            return distanceSquareToTopPoint <= margin * margin;
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if <code>shape</code> contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {Object} shape
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     * @private
     */
    containsShapeAtWithMargin(shape: java.awt.Shape, x: number, y: number, margin: number): boolean {
        if (margin === 0){
            return shape.contains(x, y);
        } else {
            return shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin);
        }
    }

    /**
     * Returns the shape matching this dimension line.
     * @return {Object}
     * @private
     */
    getShape(): java.awt.Shape {
        if (this.shapeCache == null){
            const angle: number = this.yEnd !== this.yStart || this.xEnd !== this.xStart ? Math.atan2(this.yEnd - this.yStart, this.xEnd - this.xStart) : this.pitch;
            const horizontalDimensionLine: boolean = this.elevationStart === this.elevationEnd;
            const dx: number = <number>-Math.sin(angle) * this.offset;
            const dy: number = <number>Math.cos(angle) * this.offset;
            const dimensionLineShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            if (horizontalDimensionLine){
                dimensionLineShape.append(new java.awt.geom.Line2D.Float(this.xStart + dx, this.yStart + dy, this.xEnd + dx, this.yEnd + dy), false);
                dimensionLineShape.append(new java.awt.geom.Line2D.Float(this.xEnd, this.yEnd, this.xEnd + dx, this.yEnd + dy), false);
            } else {
                dimensionLineShape.append(new java.awt.geom.Ellipse2D.Float(this.xStart + dx - this.endMarkSize / 2, this.yStart + dy - this.endMarkSize / 2, this.endMarkSize, this.endMarkSize), false);
            }
            dimensionLineShape.append(new java.awt.geom.Line2D.Float(this.xStart, this.yStart, this.xStart + dx, this.yStart + dy), false);
            this.shapeCache = dimensionLineShape;
        }
        return this.shapeCache;
    }

    /**
     * Moves this dimension line of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setXStart(this.getXStart() + dx);
        this.setYStart(this.getYStart() + dy);
        this.setXEnd(this.getXEnd() + dx);
        this.setYEnd(this.getYEnd() + dy);
    }

    /**
     * Returns a clone of this dimension line.
     * @return {DimensionLine}
     */
    public clone(): DimensionLine {
        const clone = super.clone() as DimensionLine;
        clone.level = null;
        return clone;
    }
}
DimensionLine["__class"] = "com.eteks.sweethome3d.model.DimensionLine";
DimensionLine["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.Elevatable"];

DimensionLine['__transients'] = ['shapeCache', 'propertyChangeSupport'];

