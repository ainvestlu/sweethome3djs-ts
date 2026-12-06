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
 * A wall of a home plan.
 * @author Emmanuel Puybaret
 */
class Wall extends HomeObject implements Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Wall";

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['shapeCache', 'arcCircleCenterCache', 'pointsCache', 'pointsIncludingBaseboardsCache',
        'propertyChangeSupport'];

    private xStart: number;

    private yStart: number;

    private xEnd: number;

    private yEnd: number;

    private arcExtent: number | null;

    private wallAtStart: Wall | null;

    private wallAtEnd: Wall | null;

    private thickness: number;

    private height: number | null;

    private heightAtEnd: number | null;

    private leftSideColor: number | null;

    private leftSideTexture: HomeTexture | null;

    private leftSideShininess: number;

    private leftSideBaseboard: Baseboard | null;

    private rightSideColor: number | null;

    private rightSideTexture: HomeTexture | null;

    private rightSideShininess: number;

    private rightSideBaseboard: Baseboard | null;

    private pattern: TextureImage | null;

    private topColor: number | null;

    private level: Level | null;

    /** The closed path of the points, built when first needed for either outline and dropped with the points, as in Java. */
    private shapeCache: java.awt.Shape | null;

    /** The center of the arc of a round wall, computed when first needed and dropped with each change of an end or of the arc. */
    private arcCircleCenterCache: number[] | null;

    /** The corners without the baseboards, computed when first needed and dropped by this wall and the walls joined to it. */
    private pointsCache: number[][] | null;

    /** The corners with the baseboards, as <code>pointsCache</code>. */
    private pointsIncludingBaseboardsCache: number[][] | null;

    /**
     * Creates a wall from (<code>xStart</code>, <code>yStart</code>) to (<code>xEnd</code>, <code>yEnd</code>), with the given
     * thickness, a height of 0 and no pattern.
     * @java Wall(float,float,float,float,float)
     */
    public constructor(xStart: number, yStart: number, xEnd: number, yEnd: number, thickness: number);
    /**
     * Creates a wall from (<code>xStart</code>, <code>yStart</code>) to (<code>xEnd</code>, <code>yEnd</code>), with the given
     * thickness and height and no pattern.
     * @java Wall(float,float,float,float,float,float)
     */
    public constructor(xStart: number, yStart: number, xEnd: number, yEnd: number, thickness: number, height: number);
    /**
     * Creates a wall of the given ID, with the given ends, thickness and height and no pattern.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Wall(java.lang.String,float,float,float,float,float,float)
     */
    public constructor(id: string | null, xStart: number, yStart: number, xEnd: number, yEnd: number, thickness: number, height: number);
    /**
     * Creates a wall from (<code>xStart</code>, <code>yStart</code>) to (<code>xEnd</code>, <code>yEnd</code>), with the given
     * thickness, height and pattern.
     * @java Wall(float,float,float,float,float,float,com.eteks.sweethome3d.model.TextureImage)
     */
    public constructor(xStart: number, yStart: number, xEnd: number, yEnd: number, thickness: number, height: number, pattern: TextureImage | null);
    /**
     * Creates a wall of the given ID, with the given ends, thickness, height and pattern.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Wall(java.lang.String,float,float,float,float,float,float,com.eteks.sweethome3d.model.TextureImage)
     */
    public constructor(id: string | null, xStart: number, yStart: number, xEnd: number, yEnd: number, thickness: number, height: number,
                       pattern: TextureImage | null);
    public constructor(id: string | number | null, xStart: number, yStart: number, xEnd: number, yEnd: number, thickness?: number,
                       height?: number | TextureImage | null, pattern?: TextureImage | null) {
        // The parameters are those of the 8-argument shape; a shape without ID has its arguments moved one place on, with the
        // defaults its this(...) call gives (Wall.java:82-114). super(...) in each branch (docs/AUDIT.md, form 2), so the fields are
        // assigned after the chain: TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 5) {
            // (xStart, yStart, xEnd, yEnd, thickness), Wall.java:82-84: a height of 0, no pattern
            super(HomeObject.createId("wall"));
            pattern = null;
            height = 0;
            thickness = yEnd;
            yEnd = xEnd;
            xEnd = yStart;
            yStart = xStart;
            xStart = id as number;
        } else if (arguments.length === 6) {
            // (xStart, yStart, xEnd, yEnd, thickness, height), Wall.java:91-93: no pattern
            super(HomeObject.createId("wall"));
            pattern = null;
            height = thickness;
            thickness = yEnd;
            yEnd = xEnd;
            xEnd = yStart;
            yStart = xStart;
            xStart = id as number;
        } else if (typeof id === 'number') {
            // (xStart, yStart, xEnd, yEnd, thickness, height, pattern), Wall.java:112-114
            super(HomeObject.createId("wall"));
            pattern = height as TextureImage | null;
            height = thickness;
            thickness = yEnd;
            yEnd = xEnd;
            xEnd = yStart;
            yStart = xStart;
            xStart = id;
        } else if (arguments.length === 7) {
            // (id, xStart, yStart, xEnd, yEnd, thickness, height), Wall.java:101-103: no pattern
            super(id);
            pattern = null;
        } else {
            // (id, xStart, yStart, xEnd, yEnd, thickness, height, pattern), Wall.java:123-132
            super(id);
        }
        // Java's float parameters (Wall.java:123, defect 325)
        this.xStart = Math.fround(xStart);
        this.yStart = Math.fround(yStart);
        this.xEnd = Math.fround(xEnd);
        this.yEnd = Math.fround(yEnd);
        this.arcExtent = null;
        this.wallAtStart = null;
        this.wallAtEnd = null;
        this.thickness = Math.fround(thickness as number);
        this.height = Math.fround(height as number);
        this.heightAtEnd = null;
        this.leftSideColor = null;
        this.leftSideTexture = null;
        this.leftSideShininess = 0;
        this.leftSideBaseboard = null;
        this.rightSideColor = null;
        this.rightSideTexture = null;
        this.rightSideShininess = 0;
        this.rightSideBaseboard = null;
        this.pattern = pattern as TextureImage | null;
        this.topColor = null;
        this.level = null;
        this.shapeCache = null;
        this.arcCircleCenterCache = null;
        this.pointsCache = null;
        this.pointsIncludingBaseboardsCache = null;
    }

    /**
     * Returns <code>true</code> if both values are null, or neither is and they are equal as <code>Float.equals</code> says: NaN equals
     * NaN, 0 and -0 differ (defects 87-90).
     */
    private static floatEquals(value1: number | null, value2: number | null): boolean {
        return value1 == null ? value2 == null : value2 != null && Object.is(value1, value2);
    }

    /** Returns the start point abscissa of this wall. */
    public getXStart(): number {
        return this.xStart;
    }

    /** Sets the start point abscissa of this wall, and fires an <code>X_START</code> change. */
    public setXStart(xStart: number): void {
        xStart = Math.fround(xStart); // Java's float parameter (defect 325)
        if (xStart !== this.xStart) {
            const oldXStart = this.xStart;
            this.xStart = xStart;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange("X_START", oldXStart, xStart);
        }
    }

    /** Returns the start point ordinate of this wall. */
    public getYStart(): number {
        return this.yStart;
    }

    /** Sets the start point ordinate of this wall, and fires a <code>Y_START</code> change. */
    public setYStart(yStart: number): void {
        yStart = Math.fround(yStart); // Java's float parameter (defect 325)
        if (yStart !== this.yStart) {
            const oldYStart = this.yStart;
            this.yStart = yStart;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange("Y_START", oldYStart, yStart);
        }
    }

    /** Returns the end point abscissa of this wall. */
    public getXEnd(): number {
        return this.xEnd;
    }

    /** Sets the end point abscissa of this wall, and fires an <code>X_END</code> change. */
    public setXEnd(xEnd: number): void {
        xEnd = Math.fround(xEnd); // Java's float parameter (defect 325)
        if (xEnd !== this.xEnd) {
            const oldXEnd = this.xEnd;
            this.xEnd = xEnd;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange("X_END", oldXEnd, xEnd);
        }
    }

    /** Returns the end point ordinate of this wall. */
    public getYEnd(): number {
        return this.yEnd;
    }

    /** Sets the end point ordinate of this wall, and fires a <code>Y_END</code> change. */
    public setYEnd(yEnd: number): void {
        yEnd = Math.fround(yEnd); // Java's float parameter (defect 325)
        if (yEnd !== this.yEnd) {
            const oldYEnd = this.yEnd;
            this.yEnd = yEnd;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange("Y_END", oldYEnd, yEnd);
        }
    }

    /** Returns the length of this wall: the length of its arc for a round wall, a float as Java's (defect 133). */
    public getLength(): number {
        const arcExtent = this.arcExtent;
        if (arcExtent == null || arcExtent === 0) {
            return Math.fround(java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd));
        } else {
            const arcCircleCenter = this.getArcCircleCenter(arcExtent);
            const arcCircleRadius = Math.fround(java.awt.geom.Point2D.distance(this.xStart, this.yStart, arcCircleCenter[0], arcCircleCenter[1]));
            return Math.fround(Math.abs(arcExtent) * arcCircleRadius);
        }
    }

    /** Returns the distance from the start point of this wall to its end point, a float as Java's (defect 134). */
    public getStartPointToEndPointDistance(): number {
        return Math.fround(java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd));
    }

    /** Sets the arc extent of a round wall, and fires an <code>ARC_EXTENT</code> change when it differs as a Float (defect 87). */
    public setArcExtent(arcExtent: number | null): void {
        arcExtent = arcExtent != null ? Math.fround(arcExtent) : null; // Java's Float parameter (defect 325)
        if (!Wall.floatEquals(arcExtent, this.arcExtent)) {
            const oldArcExtent = this.arcExtent;
            this.arcExtent = arcExtent;
            this.clearPointsCache();
            this.arcCircleCenterCache = null;
            this.firePropertyChange("ARC_EXTENT", oldArcExtent, arcExtent);
        }
    }

    /** Returns the arc extent of a round wall, or <code>null</code> if this wall isn't round. */
    public getArcExtent(): number | null {
        return this.arcExtent;
    }

    /** Returns the abscissa of the arc circle center of this wall, the middle of the wall (a float, defect 135) if it isn't round. */
    public getXArcCircleCenter(): number {
        const arcExtent = this.arcExtent;
        return arcExtent == null
            ? Wall.floatHalfSum(this.xStart, this.xEnd)
            : this.getArcCircleCenter(arcExtent)[0];
    }

    /** Returns the ordinate of the arc circle center of this wall, the middle of the wall (a float, defect 136) if it isn't round. */
    public getYArcCircleCenter(): number {
        const arcExtent = this.arcExtent;
        return arcExtent == null
            ? Wall.floatHalfSum(this.yStart, this.yEnd)
            : this.getArcCircleCenter(arcExtent)[1];
    }

    /**
     * Returns the coordinates of the arc circle center of this wall, whose arc extent is <code>arcExtent</code>, computed in floats
     * where Java does (defect 92).
     */
    private getArcCircleCenter(arcExtent: number): number[] {
        if (this.arcCircleCenterCache == null) {
            const startToEndPointsDistance = java.awt.geom.Point2D.distance(this.xStart, this.yStart, this.xEnd, this.yEnd);
            const wallToStartPointArcCircleCenterAngle = Math.abs(arcExtent) > Math.PI
                ? -(Math.PI + arcExtent) / 2
                : (Math.PI - arcExtent) / 2;
            const arcCircleCenterToWallDistance = -Math.fround(Math.tan(wallToStartPointArcCircleCenterAngle) * startToEndPointsDistance / 2);
            const xMiddlePoint = Math.fround(Math.fround(this.xStart + this.xEnd) / 2);
            const yMiddlePoint = Math.fround(Math.fround(this.yStart + this.yEnd) / 2);
            const angle = Math.atan2(Math.fround(this.xStart - this.xEnd), Math.fround(this.yEnd - this.yStart));
            this.arcCircleCenterCache = [
                Math.fround(xMiddlePoint + arcCircleCenterToWallDistance * Math.cos(angle)),
                Math.fround(yMiddlePoint + arcCircleCenterToWallDistance * Math.sin(angle))];
        }
        return this.arcCircleCenterCache;
    }

    /** Returns the wall joined to this wall at its start point. */
    public getWallAtStart(): Wall | null {
        return this.wallAtStart;
    }

    /**
     * Sets the wall joined to this wall at its start point, and fires a <code>WALL_AT_START</code> change. The wall joined before
     * is detached from this wall, and fires its own change.
     */
    public setWallAtStart(wallAtStart: Wall | null): void {
        this.updateWallAtStart(wallAtStart, true);
    }

    /** Sets the wall joined to this wall at its start point, and detaches the wall joined before when asked. */
    private updateWallAtStart(wallAtStart: Wall | null, detachJoinedWallAtStart: boolean): void {
        if (wallAtStart !== this.wallAtStart) {
            const oldWallAtStart = this.wallAtStart;
            this.wallAtStart = wallAtStart;
            this.clearPointsCache();
            this.firePropertyChange("WALL_AT_START", oldWallAtStart, wallAtStart);
            if (detachJoinedWallAtStart) {
                this.detachJoinedWall(oldWallAtStart);
            }
        }
    }

    /** Returns the wall joined to this wall at its end point. */
    public getWallAtEnd(): Wall | null {
        return this.wallAtEnd;
    }

    /**
     * Sets the wall joined to this wall at its end point, and fires a <code>WALL_AT_END</code> change. The wall joined before is
     * detached from this wall, and fires its own change.
     */
    public setWallAtEnd(wallAtEnd: Wall | null): void {
        this.updateWallAtEnd(wallAtEnd, true);
    }

    /** Sets the wall joined to this wall at its end point, and detaches the wall joined before when asked. */
    private updateWallAtEnd(wallAtEnd: Wall | null, detachJoinedWallAtEnd: boolean): void {
        if (wallAtEnd !== this.wallAtEnd) {
            const oldWallAtEnd = this.wallAtEnd;
            this.wallAtEnd = wallAtEnd;
            this.clearPointsCache();
            this.firePropertyChange("WALL_AT_END", oldWallAtEnd, wallAtEnd);
            if (detachJoinedWallAtEnd) {
                this.detachJoinedWall(oldWallAtEnd);
            }
        }
    }

    /** Detaches <code>joinedWall</code> from this wall: its start if it is joined there, else its end. */
    private detachJoinedWall(joinedWall: Wall | null): void {
        if (joinedWall != null) {
            if (joinedWall.getWallAtStart() === this) {
                joinedWall.updateWallAtStart(null, false);
            } else if (joinedWall.getWallAtEnd() === this) {
                joinedWall.updateWallAtEnd(null, false);
            }
        }
    }

    /** Returns the thickness of this wall. */
    public getThickness(): number {
        return this.thickness;
    }

    /** Sets the thickness of this wall, and fires a <code>THICKNESS</code> change. */
    public setThickness(thickness: number): void {
        thickness = Math.fround(thickness); // Java's float parameter (defect 325)
        if (thickness !== this.thickness) {
            const oldThickness = this.thickness;
            this.thickness = thickness;
            this.clearPointsCache();
            this.firePropertyChange("THICKNESS", oldThickness, thickness);
        }
    }

    /** Returns the height of this wall, its height at its start point if <code>getHeightAtEnd</code> is not null. */
    public getHeight(): number | null {
        return this.height;
    }

    /** Sets the height of this wall, and fires a <code>HEIGHT</code> change when it differs as a Float (defect 88). */
    public setHeight(height: number | null): void {
        height = height != null ? Math.fround(height) : null; // Java's Float parameter (defect 325)
        if (!Wall.floatEquals(height, this.height)) {
            const oldHeight = this.height;
            this.height = height;
            this.firePropertyChange("HEIGHT", oldHeight, height);
        }
    }

    /** Returns the height of this wall at its end point. */
    public getHeightAtEnd(): number | null {
        return this.heightAtEnd;
    }

    /** Sets the height of this wall at its end point, and fires a <code>HEIGHT_AT_END</code> change when it differs as a Float (defect 89). */
    public setHeightAtEnd(heightAtEnd: number | null): void {
        heightAtEnd = heightAtEnd != null ? Math.fround(heightAtEnd) : null; // Java's Float parameter (defect 325)
        if (!Wall.floatEquals(heightAtEnd, this.heightAtEnd)) {
            const oldHeightAtEnd = this.heightAtEnd;
            this.heightAtEnd = heightAtEnd;
            this.firePropertyChange("HEIGHT_AT_END", oldHeightAtEnd, heightAtEnd);
        }
    }

    /** Returns <code>true</code> if the height of this wall differs at its start and end points, as Floats (defect 90). */
    public isTrapezoidal(): boolean {
        return this.height != null && this.heightAtEnd != null && !Object.is(this.height, this.heightAtEnd);
    }

    /** Returns the left side color of this wall: its color on the left going from its start point to its end point. */
    public getLeftSideColor(): number | null {
        return this.leftSideColor;
    }

    /** Sets the left side color of this wall, and fires a <code>LEFT_SIDE_COLOR</code> change. */
    public setLeftSideColor(leftSideColor: number | null): void {
        if (leftSideColor !== this.leftSideColor) {
            const oldLeftSideColor = this.leftSideColor;
            this.leftSideColor = leftSideColor;
            this.firePropertyChange("LEFT_SIDE_COLOR", oldLeftSideColor, leftSideColor);
        }
    }

    /** Returns the right side color of this wall: its color on the right going from its start point to its end point. */
    public getRightSideColor(): number | null {
        return this.rightSideColor;
    }

    /** Sets the right side color of this wall, and fires a <code>RIGHT_SIDE_COLOR</code> change. */
    public setRightSideColor(rightSideColor: number | null): void {
        if (rightSideColor !== this.rightSideColor) {
            const oldRightSideColor = this.rightSideColor;
            this.rightSideColor = rightSideColor;
            this.firePropertyChange("RIGHT_SIDE_COLOR", oldRightSideColor, rightSideColor);
        }
    }

    /** Returns the left side texture of this wall. */
    public getLeftSideTexture(): HomeTexture | null {
        return this.leftSideTexture;
    }

    /** Sets the left side texture of this wall, and fires a <code>LEFT_SIDE_TEXTURE</code> change when it is not an equal one. */
    public setLeftSideTexture(leftSideTexture: HomeTexture | null): void {
        if (leftSideTexture !== this.leftSideTexture && (leftSideTexture == null || !leftSideTexture.equals(this.leftSideTexture))) {
            const oldLeftSideTexture = this.leftSideTexture;
            this.leftSideTexture = leftSideTexture;
            this.firePropertyChange("LEFT_SIDE_TEXTURE", oldLeftSideTexture, leftSideTexture);
        }
    }

    /** Returns the right side texture of this wall. */
    public getRightSideTexture(): HomeTexture | null {
        return this.rightSideTexture;
    }

    /** Sets the right side texture of this wall, and fires a <code>RIGHT_SIDE_TEXTURE</code> change when it is not an equal one. */
    public setRightSideTexture(rightSideTexture: HomeTexture | null): void {
        if (rightSideTexture !== this.rightSideTexture && (rightSideTexture == null || !rightSideTexture.equals(this.rightSideTexture))) {
            const oldRightSideTexture = this.rightSideTexture;
            this.rightSideTexture = rightSideTexture;
            this.firePropertyChange("RIGHT_SIDE_TEXTURE", oldRightSideTexture, rightSideTexture);
        }
    }

    /** Returns the left side shininess of this wall, between 0 (matt) and 1 (very shiny). */
    public getLeftSideShininess(): number {
        return this.leftSideShininess;
    }

    /** Sets the left side shininess of this wall, and fires a <code>LEFT_SIDE_SHININESS</code> change. */
    public setLeftSideShininess(leftSideShininess: number): void {
        leftSideShininess = Math.fround(leftSideShininess); // Java's float parameter (defect 325)
        if (leftSideShininess !== this.leftSideShininess) {
            const oldLeftSideShininess = this.leftSideShininess;
            this.leftSideShininess = leftSideShininess;
            this.firePropertyChange("LEFT_SIDE_SHININESS", oldLeftSideShininess, leftSideShininess);
        }
    }

    /** Returns the right side shininess of this wall, between 0 (matt) and 1 (very shiny). */
    public getRightSideShininess(): number {
        return this.rightSideShininess;
    }

    /** Sets the right side shininess of this wall, and fires a <code>RIGHT_SIDE_SHININESS</code> change. */
    public setRightSideShininess(rightSideShininess: number): void {
        rightSideShininess = Math.fround(rightSideShininess); // Java's float parameter (defect 325)
        if (rightSideShininess !== this.rightSideShininess) {
            const oldRightSideShininess = this.rightSideShininess;
            this.rightSideShininess = rightSideShininess;
            this.firePropertyChange("RIGHT_SIDE_SHININESS", oldRightSideShininess, rightSideShininess);
        }
    }

    /** Returns the left side baseboard of this wall. */
    public getLeftSideBaseboard(): Baseboard | null {
        return this.leftSideBaseboard;
    }

    /** Sets the left side baseboard of this wall, and fires a <code>LEFT_SIDE_BASEBOARD</code> change when it is not an equal one. */
    public setLeftSideBaseboard(leftSideBaseboard: Baseboard | null): void {
        if (leftSideBaseboard !== this.leftSideBaseboard && (leftSideBaseboard == null || !leftSideBaseboard.equals(this.leftSideBaseboard))) {
            const oldLeftSideBaseboard = this.leftSideBaseboard;
            this.leftSideBaseboard = leftSideBaseboard;
            this.clearPointsCache();
            this.firePropertyChange("LEFT_SIDE_BASEBOARD", oldLeftSideBaseboard, leftSideBaseboard);
        }
    }

    /** Returns the right side baseboard of this wall. */
    public getRightSideBaseboard(): Baseboard | null {
        return this.rightSideBaseboard;
    }

    /** Sets the right side baseboard of this wall, and fires a <code>RIGHT_SIDE_BASEBOARD</code> change when it is not an equal one. */
    public setRightSideBaseboard(rightSideBaseboard: Baseboard | null): void {
        if (rightSideBaseboard !== this.rightSideBaseboard && (rightSideBaseboard == null || !rightSideBaseboard.equals(this.rightSideBaseboard))) {
            const oldRightSideBaseboard = this.rightSideBaseboard;
            this.rightSideBaseboard = rightSideBaseboard;
            this.clearPointsCache();
            this.firePropertyChange("RIGHT_SIDE_BASEBOARD", oldRightSideBaseboard, rightSideBaseboard);
        }
    }

    /** Returns the pattern of this wall in the plan. */
    public getPattern(): TextureImage | null {
        return this.pattern;
    }

    /** Sets the pattern of this wall in the plan, and fires a <code>PATTERN</code> change when it is another object. */
    public setPattern(pattern: TextureImage | null): void {
        if (this.pattern !== pattern) {
            const oldPattern = this.pattern;
            this.pattern = pattern;
            this.firePropertyChange("PATTERN", oldPattern, pattern);
        }
    }

    /** Returns the color of the top of this wall in the 3D view. */
    public getTopColor(): number | null {
        return this.topColor;
    }

    /** Sets the color of the top of this wall in the 3D view, and fires a <code>TOP_COLOR</code> change. */
    public setTopColor(topColor: number | null): void {
        if (this.topColor !== topColor) {
            const oldTopColor = this.topColor;
            this.topColor = topColor;
            this.firePropertyChange("TOP_COLOR", oldTopColor, topColor);
        }
    }

    /** Returns the level which this wall belongs to. */
    public getLevel(): Level | null {
        return this.level;
    }

    /** Sets the level of this wall, and fires a <code>LEVEL</code> change. */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this wall is at the given <code>level</code>, or at a level with the same elevation and a smaller
     * elevation index, or if its highest point is above the elevation of <code>level</code> (a float sum, defect 91).
     */
    public isAtLevel(level: Level | null): boolean {
        if (this.level === level) {
            return true;
        } else if (this.level != null && level != null) {
            const wallLevelElevation = this.level.getElevation();
            const levelElevation = level.getElevation();
            return wallLevelElevation === levelElevation
                    && this.level.getElevationIndex() < level.getElevationIndex()
                || wallLevelElevation < levelElevation
                    && Math.fround(wallLevelElevation + this.getWallMaximumHeight()) > levelElevation;
        } else {
            return false;
        }
    }

    /** Returns the maximum height of this wall: 0 without a height (which shouldn't happen). */
    private getWallMaximumHeight(): number {
        const height = this.height;
        const heightAtEnd = this.heightAtEnd;
        if (height == null) {
            return 0;
        } else if (heightAtEnd != null && !Object.is(height, heightAtEnd)) {
            // isTrapezoidal()
            return Math.max(height, heightAtEnd);
        } else {
            return height;
        }
    }

    /** Drops the shape and the corners of this wall, and the corners of the walls joined to it (not their shapes, as Java). */
    private clearPointsCache(): void {
        this.shapeCache = null;
        this.pointsCache = null;
        this.pointsIncludingBaseboardsCache = null;
        if (this.wallAtStart != null) {
            this.wallAtStart.pointsCache = null;
            this.wallAtStart.pointsIncludingBaseboardsCache = null;
        }
        if (this.wallAtEnd != null) {
            this.wallAtEnd.pointsCache = null;
            this.wallAtEnd.pointsIncludingBaseboardsCache = null;
        }
    }

    /**
     * Returns a copy of the points of each corner of this wall, possibly including its baseboards: for a straight wall, the points at
     * index 0 and 3 are at its start, those at index 1 and 2 at its end. The corners are Java's floats (defects 92-95).
     * @java getPoints()
     * @java getPoints(boolean)
     */
    public getPoints(includeBaseboards: boolean = false): number[][] {
        if (includeBaseboards && (this.leftSideBaseboard != null || this.rightSideBaseboard != null)) {
            if (this.pointsIncludingBaseboardsCache == null) {
                this.pointsIncludingBaseboardsCache = this.getShapePoints(true);
            }
            return Wall.deepCopy(this.pointsIncludingBaseboardsCache);
        } else {
            if (this.pointsCache == null) {
                this.pointsCache = this.getShapePoints(false);
            }
            return Wall.deepCopy(this.pointsCache);
        }
    }

    /**
     * Returns a copy of <code>points</code> and of each of its points: joined walls share rows of their caches (Review Focus 3), which
     * no caller may get.
     */
    private static deepCopy(points: number[][]): number[][] {
        return points.map((point) => point.slice(0));
    }

    /** Returns the corners of this wall, possibly including the thickness of its baseboards, cut where its sides meet the joined walls'. */
    private getShapePoints(includeBaseboards: boolean): number[][] {
        // Wall.java:805: the float 0.01f (docs/FORK.md, defect 96)
        const epsilon = Math.fround(0.01);
        const wallPoints = this.getUnjoinedShapePoints(includeBaseboards);
        const leftSideStartPointIndex = 0;
        const rightSideStartPointIndex = wallPoints.length - 1;
        const leftSideEndPointIndex = Math.floor(wallPoints.length / 2) - 1;
        const rightSideEndPointIndex = Math.floor(wallPoints.length / 2);
        // A wall joined at its start: the intersection of their outlines
        const wallAtStart = this.wallAtStart;
        if (wallAtStart != null) {
            const wallAtStartPoints = wallAtStart.getUnjoinedShapePoints(includeBaseboards);
            const wallAtStartLeftSideStartPointIndex = 0;
            const wallAtStartRightSideStartPointIndex = wallAtStartPoints.length - 1;
            const wallAtStartLeftSideEndPointIndex = Math.floor(wallAtStartPoints.length / 2) - 1;
            const wallAtStartRightSideEndPointIndex = Math.floor(wallAtStartPoints.length / 2);
            // the coordinates decide when the walls are joined to each other at both ends
            const wallAtStartJoinedAtEnd = wallAtStart.getWallAtEnd() === this
                && (wallAtStart.getWallAtStart() !== this
                    || (wallAtStart.xEnd === this.xStart && wallAtStart.yEnd === this.yStart));
            const wallAtStartJoinedAtStart = wallAtStart.getWallAtStart() === this
                && (wallAtStart.getWallAtEnd() !== this
                    || (wallAtStart.xStart === this.xStart && wallAtStart.yStart === this.yStart));
            const wallAtStartPointsCache = includeBaseboards
                ? wallAtStart.pointsIncludingBaseboardsCache
                : wallAtStart.pointsCache;
            const limit = 2 * Math.max(this.thickness, wallAtStart.getThickness());
            if (wallAtStartJoinedAtEnd) {
                Wall.computeIntersection(Wall.at(wallPoints, leftSideStartPointIndex), Wall.at(wallPoints, leftSideStartPointIndex + 1),
                    Wall.at(wallAtStartPoints, wallAtStartLeftSideEndPointIndex), Wall.at(wallAtStartPoints, wallAtStartLeftSideEndPointIndex - 1), limit);
                Wall.computeIntersection(Wall.at(wallPoints, rightSideStartPointIndex), Wall.at(wallPoints, rightSideStartPointIndex - 1),
                    Wall.at(wallAtStartPoints, wallAtStartRightSideEndPointIndex), Wall.at(wallAtStartPoints, wallAtStartRightSideEndPointIndex + 1), limit);
                // Points equal within epsilon to the joined wall's computed ones share them, to avoid computing errors on areas
                if (wallAtStartPointsCache != null) {
                    Wall.sharePointIfClose(wallPoints, leftSideStartPointIndex, wallAtStartPointsCache[wallAtStartLeftSideEndPointIndex], epsilon);
                    Wall.sharePointIfClose(wallPoints, rightSideStartPointIndex, wallAtStartPointsCache[wallAtStartRightSideEndPointIndex], epsilon);
                }
            } else if (wallAtStartJoinedAtStart) {
                Wall.computeIntersection(Wall.at(wallPoints, leftSideStartPointIndex), Wall.at(wallPoints, leftSideStartPointIndex + 1),
                    Wall.at(wallAtStartPoints, wallAtStartRightSideStartPointIndex), Wall.at(wallAtStartPoints, wallAtStartRightSideStartPointIndex - 1), limit);
                Wall.computeIntersection(Wall.at(wallPoints, rightSideStartPointIndex), Wall.at(wallPoints, rightSideStartPointIndex - 1),
                    Wall.at(wallAtStartPoints, wallAtStartLeftSideStartPointIndex), Wall.at(wallAtStartPoints, wallAtStartLeftSideStartPointIndex + 1), limit);
                if (wallAtStartPointsCache != null) {
                    Wall.sharePointIfClose(wallPoints, leftSideStartPointIndex, wallAtStartPointsCache[wallAtStartRightSideStartPointIndex], epsilon);
                    Wall.sharePointIfClose(wallPoints, rightSideStartPointIndex, wallAtStartPointsCache[wallAtStartLeftSideStartPointIndex], epsilon);
                }
            }
        }

        // A wall joined at its end: the intersection of their outlines
        const wallAtEnd = this.wallAtEnd;
        if (wallAtEnd != null) {
            const wallAtEndPoints = wallAtEnd.getUnjoinedShapePoints(includeBaseboards);
            const wallAtEndLeftSideStartPointIndex = 0;
            const wallAtEndRightSideStartPointIndex = wallAtEndPoints.length - 1;
            const wallAtEndLeftSideEndPointIndex = Math.floor(wallAtEndPoints.length / 2) - 1;
            const wallAtEndRightSideEndPointIndex = Math.floor(wallAtEndPoints.length / 2);
            const wallAtEndJoinedAtStart = wallAtEnd.getWallAtStart() === this
                && (wallAtEnd.getWallAtEnd() !== this
                    || (wallAtEnd.xStart === this.xEnd && wallAtEnd.yStart === this.yEnd));
            const wallAtEndJoinedAtEnd = wallAtEnd.getWallAtEnd() === this
                && (wallAtEnd.getWallAtStart() !== this
                    || (wallAtEnd.xEnd === this.xEnd && wallAtEnd.yEnd === this.yEnd));
            const wallAtEndPointsCache = includeBaseboards
                ? wallAtEnd.pointsIncludingBaseboardsCache
                : wallAtEnd.pointsCache;
            const limit = 2 * Math.max(this.thickness, wallAtEnd.getThickness());
            if (wallAtEndJoinedAtStart) {
                Wall.computeIntersection(Wall.at(wallPoints, leftSideEndPointIndex), Wall.at(wallPoints, leftSideEndPointIndex - 1),
                    Wall.at(wallAtEndPoints, wallAtEndLeftSideStartPointIndex), Wall.at(wallAtEndPoints, wallAtEndLeftSideStartPointIndex + 1), limit);
                Wall.computeIntersection(Wall.at(wallPoints, rightSideEndPointIndex), Wall.at(wallPoints, rightSideEndPointIndex + 1),
                    Wall.at(wallAtEndPoints, wallAtEndRightSideStartPointIndex), Wall.at(wallAtEndPoints, wallAtEndRightSideStartPointIndex - 1), limit);
                if (wallAtEndPointsCache != null) {
                    Wall.sharePointIfClose(wallPoints, leftSideEndPointIndex, wallAtEndPointsCache[wallAtEndLeftSideStartPointIndex], epsilon);
                    Wall.sharePointIfClose(wallPoints, rightSideEndPointIndex, wallAtEndPointsCache[wallAtEndRightSideStartPointIndex], epsilon);
                }
            } else if (wallAtEndJoinedAtEnd) {
                Wall.computeIntersection(Wall.at(wallPoints, leftSideEndPointIndex), Wall.at(wallPoints, leftSideEndPointIndex - 1),
                    Wall.at(wallAtEndPoints, wallAtEndRightSideEndPointIndex), Wall.at(wallAtEndPoints, wallAtEndRightSideEndPointIndex + 1), limit);
                Wall.computeIntersection(Wall.at(wallPoints, rightSideEndPointIndex), Wall.at(wallPoints, rightSideEndPointIndex + 1),
                    Wall.at(wallAtEndPoints, wallAtEndLeftSideEndPointIndex), Wall.at(wallAtEndPoints, wallAtEndLeftSideEndPointIndex - 1), limit);
                if (wallAtEndPointsCache != null) {
                    Wall.sharePointIfClose(wallPoints, leftSideEndPointIndex, wallAtEndPointsCache[wallAtEndRightSideEndPointIndex], epsilon);
                    Wall.sharePointIfClose(wallPoints, rightSideEndPointIndex, wallAtEndPointsCache[wallAtEndLeftSideEndPointIndex], epsilon);
                }
            }
        }
        return wallPoints;
    }

    /** Java's <code>points [index]</code> on an array of points: an index out of the array throws an ArrayIndexOutOfBoundsException, as for the empty shape of a wall (defect 520). */
    private static at(points: number[][], index: number): number[] {
        return points[Objects.checkArrayIndex(index, points.length)];
    }

    /**
     * Puts <code>joinedPoint</code>, a corner of a joined wall's cache, in place of <code>wallPoints[index]</code> when both of their
     * coordinates differ by less than <code>epsilon</code>, float differences as Java's (defect 96): joined walls then share the row.
     */
    private static sharePointIfClose(wallPoints: number[][], index: number, joinedPoint: number[], epsilon: number): void {
        if (Math.abs(Math.fround(wallPoints[index][0] - joinedPoint[0])) < epsilon
            && Math.abs(Math.fround(wallPoints[index][1] - joinedPoint[1])) < epsilon) {
            wallPoints[index] = joinedPoint;
        }
    }

    /**
     * Computes the rectangle or the circle arc of this wall from its thickness, possibly widened by its baseboards, in floats where
     * Java computes floats (defect 93).
     */
    private getUnjoinedShapePoints(includeBaseboards: boolean): number[][] {
        const arcExtent = this.arcExtent;
        if (arcExtent != null
            && arcExtent !== 0
            && java.awt.geom.Point2D.distanceSq(this.xStart, this.yStart, this.xEnd, this.yEnd) > 1E-10) {
            const arcCircleCenter = this.getArcCircleCenter(arcExtent);
            let startAngle = Math.fround(Math.atan2(Math.fround(arcCircleCenter[1] - this.yStart), Math.fround(arcCircleCenter[0] - this.xStart)));
            startAngle = Math.fround(startAngle
                + Math.fround(2 * Math.fround(Math.atan2(Math.fround(this.yStart - this.yEnd), Math.fround(this.xEnd - this.xStart)))));
            const arcCircleRadius = Math.fround(java.awt.geom.Point2D.distance(arcCircleCenter[0], arcCircleCenter[1], this.xStart, this.yStart));
            let exteriorArcRadius = Math.fround(arcCircleRadius + Math.fround(this.thickness / 2));
            let interiorArcRadius = Math.max(0, Math.fround(arcCircleRadius - Math.fround(this.thickness / 2)));
            const exteriorArcLength = Math.fround(exteriorArcRadius * Math.abs(arcExtent));
            let angleDelta = Math.fround(arcExtent / Math.fround(Math.sqrt(exteriorArcLength)));
            let angleStepCount = Wall.toInt(Math.fround(arcExtent / angleDelta));
            if (includeBaseboards) {
                if (angleDelta > 0) {
                    if (this.leftSideBaseboard != null) {
                        exteriorArcRadius = Math.fround(exteriorArcRadius + this.leftSideBaseboard.getThickness());
                    }
                    if (this.rightSideBaseboard != null) {
                        interiorArcRadius = Math.fround(interiorArcRadius - this.rightSideBaseboard.getThickness());
                    }
                } else {
                    if (this.leftSideBaseboard != null) {
                        interiorArcRadius = Math.fround(interiorArcRadius - this.leftSideBaseboard.getThickness());
                    }
                    if (this.rightSideBaseboard != null) {
                        exteriorArcRadius = Math.fround(exteriorArcRadius + this.rightSideBaseboard.getThickness());
                    }
                }
            }
            // Java's new ArrayList<float[]>((angleStepCount + 2) * 2): the int product wraps, and a negative capacity throws at once (defect 520)
            const initialCapacity = (((angleStepCount + 2) | 0) * 2) | 0;
            if (initialCapacity < 0) {
                throw new IllegalArgumentException("Illegal Capacity: " + initialCapacity);
            }
            const wallPoints: number[][] = [];
            // Wall.java:971-978, the symmetric arc of every wall built. Java's other branch (Wall.java:979-989), for a wall of version
            // 3.0 read by Java's serialization, which the JS edition never does, is left out with its field (ruling PR-9)
            if (Math.abs(Math.fround(arcExtent - Math.fround(angleStepCount * angleDelta))) > 1E-6) {
                angleStepCount = (angleStepCount + 1) | 0; // Java's int increment wraps (defect 520)
                angleDelta = Math.fround(arcExtent / angleStepCount);
            }
            for (let i = 0; i <= angleStepCount; i++) {
                Wall.computeRoundWallShapePoint(wallPoints, Math.fround(Math.fround(startAngle + arcExtent) - Math.fround(i * angleDelta)), i,
                    angleDelta, arcCircleCenter, exteriorArcRadius, interiorArcRadius);
            }
            return wallPoints;
        } else {
            const angle = Math.atan2(Math.fround(this.yEnd - this.yStart), Math.fround(this.xEnd - this.xStart));
            const sin = Math.fround(Math.sin(angle));
            const cos = Math.fround(Math.cos(angle));
            let leftSideTickness = Math.fround(this.thickness / 2);
            if (includeBaseboards && this.leftSideBaseboard != null) {
                leftSideTickness = Math.fround(leftSideTickness + this.leftSideBaseboard.getThickness());
            }
            const leftSideDx = Math.fround(sin * leftSideTickness);
            const leftSideDy = Math.fround(cos * leftSideTickness);
            let rightSideTickness = Math.fround(this.thickness / 2);
            if (includeBaseboards && this.rightSideBaseboard != null) {
                rightSideTickness = Math.fround(rightSideTickness + this.rightSideBaseboard.getThickness());
            }
            const rightSideDx = Math.fround(sin * rightSideTickness);
            const rightSideDy = Math.fround(cos * rightSideTickness);
            return [
                [Math.fround(this.xStart + leftSideDx), Math.fround(this.yStart - leftSideDy)],
                [Math.fround(this.xEnd + leftSideDx), Math.fround(this.yEnd - leftSideDy)],
                [Math.fround(this.xEnd - rightSideDx), Math.fround(this.yEnd + rightSideDy)],
                [Math.fround(this.xStart - rightSideDx), Math.fround(this.yStart + rightSideDy)]];
        }
    }

    /** Returns Java's <code>(int)</code> of a float within the int range: its integer part (NaN gives 0). */
    private static toInt(value: number): number {
        // Java's (int) of the quotient arcExtent / angleDelta, never negative: NaN gives 0 and beyond the int range it saturates (defect 520)
        return value !== value ? 0 : Math.min(2147483647, Math.floor(value));
    }

    /**
     * Inserts the exterior and interior arc points of a round wall at the given <code>index</code>, each coordinate rounded to a float
     * as Java's (defect 94).
     */
    private static computeRoundWallShapePoint(wallPoints: number[][], angle: number, index: number, angleDelta: number,
                                              arcCircleCenter: number[], exteriorArcRadius: number, interiorArcRadius: number): void {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const interiorArcPoint = [Math.fround(arcCircleCenter[0] + interiorArcRadius * cos), Math.fround(arcCircleCenter[1] - interiorArcRadius * sin)];
        const exteriorArcPoint = [Math.fround(arcCircleCenter[0] + exteriorArcRadius * cos), Math.fround(arcCircleCenter[1] - exteriorArcRadius * sin)];
        if (angleDelta > 0) {
            wallPoints.splice(index, 0, interiorArcPoint);
            wallPoints.splice(wallPoints.length - 1 - index, 0, exteriorArcPoint);
        } else {
            wallPoints.splice(index, 0, exteriorArcPoint);
            wallPoints.splice(wallPoints.length - 1 - index, 0, interiorArcPoint);
        }
    }

    /**
     * Computes the intersection of the line through <code>point1</code> and <code>point2</code> with the line through
     * <code>point3</code> and <code>point4</code>, and stores it in <code>point1</code> when it lies within <code>limit</code> of it,
     * in floats as Java (defect 95).
     */
    private static computeIntersection(point1: number[], point2: number[], point3: number[], point4: number[], limit: number): void {
        const alpha1 = Math.fround(Math.fround(point2[1] - point1[1]) / Math.fround(point2[0] - point1[0]));
        const alpha2 = Math.fround(Math.fround(point4[1] - point3[1]) / Math.fround(point4[0] - point3[0]));
        // If the two lines are not parallel
        if (alpha1 !== alpha2) {
            let x = point1[0];
            let y = point1[1];
            if (Math.abs(alpha1) > 4000) {
                // The first line is vertical
                if (Math.abs(alpha2) < 4000) {
                    x = point1[0];
                    const beta2 = Math.fround(point4[1] - Math.fround(alpha2 * point4[0]));
                    y = Math.fround(Math.fround(alpha2 * x) + beta2);
                }
            } else if (Math.abs(alpha2) > 4000) {
                // The second line is vertical
                if (Math.abs(alpha1) < 4000) {
                    x = point3[0];
                    const beta1 = Math.fround(point2[1] - Math.fround(alpha1 * point2[0]));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            } else {
                const sameSignum = Math.signum(alpha1) === Math.signum(alpha2);
                if (Math.abs(Math.fround(alpha1 - alpha2)) > 1E-5
                    && (!sameSignum || (Math.abs(alpha1) > Math.abs(alpha2) ? Math.fround(alpha1 / alpha2) : Math.fround(alpha2 / alpha1)) > 1.004)) {
                    const beta1 = Math.fround(point2[1] - Math.fround(alpha1 * point2[0]));
                    const beta2 = Math.fround(point4[1] - Math.fround(alpha2 * point4[0]));
                    x = Math.fround(Math.fround(beta2 - beta1) / Math.fround(alpha1 - alpha2));
                    y = Math.fround(Math.fround(alpha1 * x) + beta1);
                }
            }
            if (java.awt.geom.Point2D.distanceSq(x, y, point1[0], point1[1]) < Math.fround(limit * limit)) {
                point1[0] = x;
                point1[1] = y;
            }
        }
    }

    /**
     * Returns <code>true</code> if this wall intersects the horizontal rectangle whose opposite corners are at (<code>x0</code>,
     * <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 212)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape(false).intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this wall, its baseboards left out, contains the point at (<code>x</code>, <code>y</code>) with a
     * given <code>margin</code>.
     * @java containsPoint(float,float,float)
     */
    public containsPoint(x: number, y: number, margin: number): boolean;
    /**
     * Returns <code>true</code> if this wall, possibly including its baseboards, contains the point at (<code>x</code>,
     * <code>y</code>) with a given <code>margin</code>.
     * @java containsPoint(float,float,boolean,float)
     */
    public containsPoint(x: number, y: number, includeBaseboards: boolean, margin: number): boolean;
    public containsPoint(x: number, y: number, includeBaseboardsOrMargin: boolean | number, margin?: number): boolean {
        // Java's float parameters (Wall.java:1097, :1106, defect 489), rounded in each branch of the chain (docs/AUDIT.md, form 2)
        if (arguments.length === 3) {
            return Wall.containsShapeAtWithMargin(this.getShape(false), Math.fround(x), Math.fround(y), Math.fround(includeBaseboardsOrMargin as number));
        } else {
            return Wall.containsShapeAtWithMargin(this.getShape(includeBaseboardsOrMargin as boolean), Math.fround(x), Math.fround(y), Math.fround(margin as number));
        }
    }

    /**
     * Returns <code>true</code> if the middle point of this wall is the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code>; the ends of the middle line are float halves of float sums, as Java's (defect 137).
     */
    public isMiddlePointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Wall.java:1114, defect 489)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const wallPoints = this.getPoints();
        const leftSideMiddlePointIndex = Math.floor(wallPoints.length / 4);
        const rightSideMiddlePointIndex = wallPoints.length - 1 - leftSideMiddlePointIndex;
        const middleLine = wallPoints.length % 4 === 0
            ? new java.awt.geom.Line2D.Float(
                Wall.floatHalfSum(Wall.at(wallPoints, leftSideMiddlePointIndex - 1)[0], Wall.at(wallPoints, leftSideMiddlePointIndex)[0]),
                Wall.floatHalfSum(Wall.at(wallPoints, leftSideMiddlePointIndex - 1)[1], Wall.at(wallPoints, leftSideMiddlePointIndex)[1]),
                Wall.floatHalfSum(Wall.at(wallPoints, rightSideMiddlePointIndex)[0], Wall.at(wallPoints, rightSideMiddlePointIndex + 1)[0]),
                Wall.floatHalfSum(Wall.at(wallPoints, rightSideMiddlePointIndex)[1], Wall.at(wallPoints, rightSideMiddlePointIndex + 1)[1]))
            : new java.awt.geom.Line2D.Float(Wall.at(wallPoints, leftSideMiddlePointIndex)[0], Wall.at(wallPoints, leftSideMiddlePointIndex)[1],
                Wall.at(wallPoints, rightSideMiddlePointIndex)[0], Wall.at(wallPoints, rightSideMiddlePointIndex)[1]);
        return Wall.containsShapeAtWithMargin(middleLine, x, y, margin);
    }

    /** Returns <code>(a + b) / 2</code> computed in floats, a float sum halved in floats, as Java's (defects 135-137). */
    private static floatHalfSum(a: number, b: number): number {
        return Math.fround(Math.fround(a + b) / 2);
    }

    /**
     * Returns <code>true</code> if the start line of this wall contains the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code> around it.
     */
    public containsWallStartAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Wall.java:1133, defect 489)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const wallPoints = this.getPoints();
        const startLine = new java.awt.geom.Line2D.Float(wallPoints[Objects.checkArrayIndex(0, wallPoints.length)][0], wallPoints[0][1],
            wallPoints[wallPoints.length - 1][0], wallPoints[wallPoints.length - 1][1]);
        return Wall.containsShapeAtWithMargin(startLine, x, y, margin);
    }

    /**
     * Returns <code>true</code> if the end line of this wall contains the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code> around it.
     */
    public containsWallEndAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Wall.java:1145, defect 489)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const wallPoints = this.getPoints();
        const endPointIndex = Math.floor(wallPoints.length / 2);
        const endLine = new java.awt.geom.Line2D.Float(wallPoints[Objects.checkArrayIndex(endPointIndex - 1, wallPoints.length)][0], wallPoints[endPointIndex - 1][1],
            wallPoints[endPointIndex][0], wallPoints[endPointIndex][1]);
        return Wall.containsShapeAtWithMargin(endLine, x, y, margin);
    }

    /**
     * Returns <code>true</code> if <code>shape</code> contains the point at (<code>x</code>, <code>y</code>), or intersects the square
     * of <code>margin</code> around it, computed in floats as Java's (defect 97).
     */
    private static containsShapeAtWithMargin(shape: java.awt.Shape, x: number, y: number, margin: number): boolean {
        if (margin === 0) {
            return shape.contains(x, y);
        } else {
            // Wall.java:1161 passes float differences and products (docs/FORK.md, defect 97)
            return shape.intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns the shape of this wall: the closed path of its corners. One shape is kept whichever outline is asked first, as in Java
     * (an upstream behaviour, docs/FORK.md, "Findings left unfixed").
     */
    private getShape(includeBaseboards: boolean): java.awt.Shape {
        if (this.shapeCache == null) {
            const wallPoints = this.getPoints(includeBaseboards);
            const wallPath = new java.awt.geom.GeneralPath();
            wallPath.moveTo(wallPoints[Objects.checkArrayIndex(0, wallPoints.length)][0], wallPoints[0][1]);
            for (let i = 1; i < wallPoints.length; i++) {
                wallPath.lineTo(wallPoints[i][0], wallPoints[i][1]);
            }
            wallPath.closePath();
            this.shapeCache = wallPath;
        }
        return this.shapeCache;
    }

    /** Moves this wall of (<code>dx</code>, <code>dy</code>) units, its ends the float sums Java stores (Wall.java:1185-1190, defect 283). */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (Wall.java:1185, defect 325)
        dy = Math.fround(dy);
        this.setXStart(Math.fround(this.getXStart() + dx));
        this.setYStart(Math.fround(this.getYStart() + dy));
        this.setXEnd(Math.fround(this.getXEnd() + dx));
        this.setYEnd(Math.fround(this.getYEnd() + dy));
    }

    /**
     * Returns a duplicate of the <code>walls</code> list, each wall duplicated with a new ID, and joined at its start and end to the
     * duplicates of the walls its original is joined to, when they are in the list.
     */
    public static duplicate(walls: Wall[]): Wall[] {
        const wallsCopy = walls.map((wall) => wall.duplicate() as Wall);
        Wall.updateBoundWalls(wallsCopy, walls);
        return wallsCopy;
    }

    /**
     * Returns a clone of the <code>walls</code> list, each wall cloned, and joined at its start and end to the clones of the walls its
     * original is joined to, when they are in the list.
     */
    public static clone(walls: Wall[]): Wall[] {
        const wallsCopy = walls.map((wall) => wall.clone());
        Wall.updateBoundWalls(wallsCopy, walls);
        return wallsCopy;
    }

    /** Joins each wall of <code>wallsCopy</code> as its original in <code>walls</code> is joined, to the copies only (identity). */
    private static updateBoundWalls(wallsCopy: Wall[], walls: Wall[]): void {
        for (let i = 0; i < walls.length; i++) {
            const wall = walls[i];
            // List.indexOf(null) is -1 here: a null element would have thrown in the copy above
            const wallAtStart = wall.getWallAtStart();
            const wallAtStartIndex = wallAtStart == null ? -1 : walls.indexOf(wallAtStart);
            if (wallAtStartIndex !== -1) {
                wallsCopy[i].setWallAtStart(wallsCopy[wallAtStartIndex]);
            }
            const wallAtEnd = wall.getWallAtEnd();
            const wallAtEndIndex = wallAtEnd == null ? -1 : walls.indexOf(wallAtEnd);
            if (wallAtEndIndex !== -1) {
                wallsCopy[i].setWallAtEnd(wallsCopy[wallAtEndIndex]);
            }
        }
    }

    /** Returns a clone of this wall, joined to no wall, at no level. */
    public clone(): Wall {
        const clone = super.clone() as Wall;
        clone.wallAtStart = null;
        clone.wallAtEnd = null;
        clone.level = null;
        clone.shapeCache = null;
        clone.pointsCache = null;
        clone.pointsIncludingBaseboardsCache = null;
        return clone;
    }
}
Wall["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.Elevatable"];
