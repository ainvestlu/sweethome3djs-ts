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
 * A room or a polygon in a home plan.
 * @author Emmanuel Puybaret
 */
class Room extends HomeObject implements Selectable, Elevatable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Room";

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['shapeCache', 'boundsCache', 'areaCache', 'propertyChangeSupport'];

    private static readonly TWICE_PI: number = 2 * Math.PI;

    private name: string | null;

    private nameXOffset: number;

    private nameYOffset: number;

    private nameStyle: TextStyle | null;

    private nameAngle: number;

    /** The points, never the arrays given or returned: each array is copied in and out (Review Focus 3). */
    private points: number[][];

    private areaVisible: boolean;

    private areaXOffset: number;

    private areaYOffset: number;

    private areaStyle: TextStyle | null;

    private areaAngle: number;

    private floorVisible: boolean;

    private floorColor: number | null;

    private floorTexture: HomeTexture | null;

    private floorShininess: number;

    private ceilingVisible: boolean;

    private ceilingColor: number | null;

    private ceilingTexture: HomeTexture | null;

    private ceilingShininess: number;

    private ceilingFlat: boolean;

    private level: Level | null;

    /** The closed path of the points, built when first needed and dropped with each change of the points, as in Java. */
    private shapeCache: java.awt.Shape | null;

    /** The bounds of the shape, built when first needed and dropped with it. */
    private boundsCache: java.awt.geom.Rectangle2D | null;

    /** The area, computed when first needed and dropped with the shape. */
    private areaCache: number | null;

    /**
     * Creates a room from the given coordinates, with a new ID: its area, floor and ceiling visible, the ceiling flat, the name 40 cm
     * above the center.
     * @throws IllegalStateException if <code>points</code> holds fewer than two points
     * @java Room(float[][])
     */
    public constructor(points: number[][]);
    /**
     * Creates a room from its ID and the given coordinates, with the defaults of <code>Room(float[][])</code>.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @throws IllegalStateException if <code>points</code> holds fewer than two points
     * @java Room(java.lang.String,float[][])
     */
    public constructor(id: string | null, points: number[][]);
    public constructor(idOrPoints: string | number[][] | null, points?: number[][]) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 1) {
            super(HomeObject.createId("room"));
            this.points = Room.copyOfNewRoomPoints(idOrPoints as number[][]);
        } else {
            super(idOrPoints as string | null);
            this.points = Room.copyOfNewRoomPoints(points as number[][]);
        }
        this.name = null;
        this.nameXOffset = 0;
        this.nameYOffset = -40;
        this.nameStyle = null;
        this.nameAngle = 0;
        this.areaVisible = true;
        this.areaXOffset = 0;
        this.areaYOffset = 0;
        this.areaStyle = null;
        this.areaAngle = 0;
        this.floorVisible = true;
        this.floorColor = null;
        this.floorTexture = null;
        this.floorShininess = 0;
        this.ceilingVisible = true;
        this.ceilingColor = null;
        this.ceilingTexture = null;
        this.ceilingShininess = 0;
        this.ceilingFlat = true;
        this.level = null;
        this.shapeCache = null;
        this.boundsCache = null;
        this.areaCache = null;
    }

    /** Returns the name of this room. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the name of this room and fires a <code>NAME</code> change when it is another one. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            this.firePropertyChange("NAME", oldName, name);
        }
    }

    /** Returns the distance along x axis applied to room center abscissa to display room name. */
    public getNameXOffset(): number {
        return this.nameXOffset;
    }

    /** Sets the distance along x axis applied to room center abscissa to display room name, and fires a <code>NAME_X_OFFSET</code> change. */
    public setNameXOffset(nameXOffset: number): void {
        nameXOffset = Math.fround(nameXOffset); // Java's float parameter (defect 326)
        if (nameXOffset !== this.nameXOffset) {
            const oldNameXOffset = this.nameXOffset;
            this.nameXOffset = nameXOffset;
            this.firePropertyChange("NAME_X_OFFSET", oldNameXOffset, nameXOffset);
        }
    }

    /** Returns the distance along y axis applied to room center ordinate to display room name. */
    public getNameYOffset(): number {
        return this.nameYOffset;
    }

    /** Sets the distance along y axis applied to room center ordinate to display room name, and fires a <code>NAME_Y_OFFSET</code> change. */
    public setNameYOffset(nameYOffset: number): void {
        nameYOffset = Math.fround(nameYOffset); // Java's float parameter (defect 326)
        if (nameYOffset !== this.nameYOffset) {
            const oldNameYOffset = this.nameYOffset;
            this.nameYOffset = nameYOffset;
            this.firePropertyChange("NAME_Y_OFFSET", oldNameYOffset, nameYOffset);
        }
    }

    /** Returns the text style used to display room name. */
    public getNameStyle(): TextStyle | null {
        return this.nameStyle;
    }

    /** Sets the text style used to display room name, and fires a <code>NAME_STYLE</code> change when it is another one. */
    public setNameStyle(nameStyle: TextStyle | null): void {
        if (nameStyle !== this.nameStyle) {
            const oldNameStyle = this.nameStyle;
            this.nameStyle = nameStyle;
            this.firePropertyChange("NAME_STYLE", oldNameStyle, nameStyle);
        }
    }

    /** Returns the angle in radians used to display the room name. */
    public getNameAngle(): number {
        return this.nameAngle;
    }

    /**
     * Sets the angle in radians used to display the room name, kept between 0 and 2 PI as the float Java stores (Room.java:203,
     * defect 258), and fires a <code>NAME_ANGLE</code> change.
     */
    public setNameAngle(nameAngle: number): void {
        nameAngle = Room.toPositiveAngle(Math.fround(nameAngle)); // Java's float parameter (defect 326)
        if (nameAngle !== this.nameAngle) {
            const oldNameAngle = this.nameAngle;
            this.nameAngle = nameAngle;
            this.firePropertyChange("NAME_ANGLE", oldNameAngle, nameAngle);
        }
    }

    /** Returns a copy of the points of the polygon matching this room: an array of the (x,y) coordinates of its points. */
    public getPoints(): number[][] {
        return Room.deepCopy(this.points);
    }

    /** Returns the number of points of the polygon matching this room. */
    public getPointCount(): number {
        return this.points.length;
    }

    /** Returns a copy of <code>points</code> and of each of its points, so that no caller shares an array with this room. */
    private static deepCopy(points: number[][]): number[][] {
        return points.map((point) => point.slice(0));
    }

    /**
     * Returns a copy of the points of a new room.
     * @throws IllegalStateException if <code>points</code> holds fewer than two points
     */
    private static copyOfNewRoomPoints(points: number[][]): number[][] {
        if (points.length <= 1) {
            throw new IllegalStateException("Room points must containt at least two points");
        }
        return Room.deepCopy(Float.toFloatArray2D(points));
    }

    /**
     * Sets the points of the polygon matching this room, a copy of <code>points</code>, when they are not equal to the current ones
     * as <code>Arrays.deepEquals</code> says (defect 78). Once this room is updated, listeners added to this room will receive a
     * change notification.
     */
    public setPoints(points: number[][]): void {
        points = Float.toFloatArray2D(points); // Java's float [][] parameter (Room.java:239, defect 326)
        if (!Arrays.deepEquals(this.points, points)) {
            this.updatePoints(points);
        }
    }

    /** Updates the points of the polygon matching this room with a copy of <code>points</code>, and fires the given array. */
    private updatePoints(points: number[][]): void {
        const oldPoints = this.points;
        this.points = Room.deepCopy(points);
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, points);
    }

    /**
     * Adds a point at the given <code>index</code>, at the end of the room points without one.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or > <code>getPointCount()</code>
     * @java addPoint(float,float)
     * @java addPoint(float,float,int)
     */
    public addPoint(x: number, y: number, index: number = this.points.length): void {
        x = Math.fround(x); // Java's float parameters (Room.java:270, defect 326)
        y = Math.fround(y);
        if (index < 0 || index > this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        }
        const oldPoints = this.points;
        // the points kept are the same arrays, never changed in place (setPoint changes a copy); the event's old points share
        // these rows with the new points, as Java's System.arraycopy does: not copied, so a listener changing one of them changes
        // the room, in Java too
        this.points = oldPoints.slice(0, index).concat([[x, y]], oldPoints.slice(index));
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, Room.deepCopy(this.points));
    }

    /**
     * Sets the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @throws Error (Java's ArrayIndexOutOfBoundsException) if that point has fewer than two coordinates (defect 79)
     */
    public setPoint(x: number, y: number, index: number): void {
        x = Math.fround(x); // Java's float parameters (Room.java:293, defect 326)
        y = Math.fround(y);
        if (index < 0 || index >= this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        }
        const point = this.points[index];
        // a shorter point throws Java's ArrayIndexOutOfBoundsException, at the read of [1] only when [0] equals x (defect 79)
        if (Room.coordinate(point, 0) !== x || Room.coordinate(point, 1) !== y) {
            const oldPoints = this.points;
            this.points = Room.deepCopy(this.points);
            const newPoint = this.points[index];
            newPoint[0] = x;
            // as Java, a point of one coordinate throws here, the points already replaced by the copy holding x
            newPoint[Objects.checkArrayIndex(1, newPoint.length)] = y;
            this.clearCaches();
            this.firePropertyChange("POINTS", oldPoints, Room.deepCopy(this.points));
        }
    }

    /**
     * Removes the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @throws IllegalStateException if this room has only one point
     */
    public removePoint(index: number): void {
        if (index < 0 || index >= this.points.length) {
            throw new IndexOutOfBoundsException("Invalid index " + index);
        } else if (this.points.length <= 1) {
            throw new IllegalStateException("Room points must containt at least one point");
        }
        const oldPoints = this.points;
        // the event's old points share the kept rows with the new points, as in addPoint
        this.points = oldPoints.slice(0, index).concat(oldPoints.slice(index + 1));
        this.clearCaches();
        this.firePropertyChange("POINTS", oldPoints, Room.deepCopy(this.points));
    }

    /** Returns the minimum coordinates of the rectangle bounding this room. */
    public getBoundsMinimumCoordinates(): number[] {
        const bounds = this.getBounds();
        return [bounds.getMinX(), bounds.getMinY()];
    }

    /** Returns the maximum coordinates of the rectangle bounding this room. */
    public getBoundsMaximumCoordinates(): number[] {
        const bounds = this.getBounds();
        return [bounds.getMaxX(), bounds.getMaxY()];
    }

    /** Returns the bounds of the shape of this room, computed when first needed. */
    private getBounds(): java.awt.geom.Rectangle2D {
        if (this.boundsCache == null) {
            this.boundsCache = this.getShape().getBounds2D();
        }
        return this.boundsCache;
    }

    /** Returns whether the area of this room is visible or not. */
    public isAreaVisible(): boolean {
        return this.areaVisible;
    }

    /** Sets whether the area of this room is visible or not, and fires an <code>AREA_VISIBLE</code> change. */
    public setAreaVisible(areaVisible: boolean): void {
        if (areaVisible !== this.areaVisible) {
            this.areaVisible = areaVisible;
            this.firePropertyChange("AREA_VISIBLE", !areaVisible, areaVisible);
        }
    }

    /** Returns the distance along x axis applied to room center abscissa to display room area. */
    public getAreaXOffset(): number {
        return this.areaXOffset;
    }

    /** Sets the distance along x axis applied to room center abscissa to display room area, and fires an <code>AREA_X_OFFSET</code> change. */
    public setAreaXOffset(areaXOffset: number): void {
        areaXOffset = Math.fround(areaXOffset); // Java's float parameter (defect 326)
        if (areaXOffset !== this.areaXOffset) {
            const oldAreaXOffset = this.areaXOffset;
            this.areaXOffset = areaXOffset;
            this.firePropertyChange("AREA_X_OFFSET", oldAreaXOffset, areaXOffset);
        }
    }

    /** Returns the distance along y axis applied to room center ordinate to display room area. */
    public getAreaYOffset(): number {
        return this.areaYOffset;
    }

    /** Sets the distance along y axis applied to room center ordinate to display room area, and fires an <code>AREA_Y_OFFSET</code> change. */
    public setAreaYOffset(areaYOffset: number): void {
        areaYOffset = Math.fround(areaYOffset); // Java's float parameter (defect 326)
        if (areaYOffset !== this.areaYOffset) {
            const oldAreaYOffset = this.areaYOffset;
            this.areaYOffset = areaYOffset;
            this.firePropertyChange("AREA_Y_OFFSET", oldAreaYOffset, areaYOffset);
        }
    }

    /** Returns the text style used to display room area. */
    public getAreaStyle(): TextStyle | null {
        return this.areaStyle;
    }

    /** Sets the text style used to display room area, and fires an <code>AREA_STYLE</code> change when it is another one. */
    public setAreaStyle(areaStyle: TextStyle | null): void {
        if (areaStyle !== this.areaStyle) {
            const oldAreaStyle = this.areaStyle;
            this.areaStyle = areaStyle;
            this.firePropertyChange("AREA_STYLE", oldAreaStyle, areaStyle);
        }
    }

    /** Returns the angle in radians used to display the room area. */
    public getAreaAngle(): number {
        return this.areaAngle;
    }

    /**
     * Sets the angle in radians used to display the room area, kept between 0 and 2 PI as the float Java stores (Room.java:448,
     * defect 259), and fires an <code>AREA_ANGLE</code> change.
     */
    public setAreaAngle(areaAngle: number): void {
        areaAngle = Room.toPositiveAngle(Math.fround(areaAngle)); // Java's float parameter (defect 326)
        if (areaAngle !== this.areaAngle) {
            const oldAreaAngle = this.areaAngle;
            this.areaAngle = areaAngle;
            this.firePropertyChange("AREA_ANGLE", oldAreaAngle, areaAngle);
        }
    }

    /** Returns <code>angle</code> brought between 0 and 2 PI, <code>(float)</code> as Java casts it (Room.java:203, 448). */
    private static toPositiveAngle(angle: number): number {
        return Math.fround((angle % Room.TWICE_PI + Room.TWICE_PI) % Room.TWICE_PI);
    }

    /**
     * Returns the abscissa of the center point of this room, the float half of the float sum of its extremes as Java's (defect 116).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) without points, or with a point without coordinates (defect 80)
     */
    public getXCenter(): number {
        const firstX = Room.coordinate(Room.firstPoint(this.points), 0);
        let xMin = firstX;
        let xMax = firstX;
        for (let i = 1; i < this.points.length; i++) {
            const x = Room.coordinate(this.points[i], 0);
            xMin = Math.min(xMin, x);
            xMax = Math.max(xMax, x);
        }
        return Math.fround(Math.fround(xMin + xMax) / 2);
    }

    /**
     * Returns the ordinate of the center point of this room, the float half of the float sum of its extremes as Java's (defect 117).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) without points, or with a point of fewer than two coordinates (defect 81)
     */
    public getYCenter(): number {
        const firstY = Room.coordinate(Room.firstPoint(this.points), 1);
        let yMin = firstY;
        let yMax = firstY;
        for (let i = 1; i < this.points.length; i++) {
            const y = Room.coordinate(this.points[i], 1);
            yMin = Math.min(yMin, y);
            yMax = Math.max(yMax, y);
        }
        return Math.fround(Math.fround(yMin + yMax) / 2);
    }

    /** Returns the floor color of this room. */
    public getFloorColor(): number | null {
        return this.floorColor;
    }

    /** Sets the floor color of this room, and fires a <code>FLOOR_COLOR</code> change when it is another one. */
    public setFloorColor(floorColor: number | null): void {
        if (floorColor !== this.floorColor) {
            const oldFloorColor = this.floorColor;
            this.floorColor = floorColor;
            this.firePropertyChange("FLOOR_COLOR", oldFloorColor, floorColor);
        }
    }

    /** Returns the floor texture of this room. */
    public getFloorTexture(): HomeTexture | null {
        return this.floorTexture;
    }

    /** Sets the floor texture of this room, and fires a <code>FLOOR_TEXTURE</code> change when it is not equal to the current one. */
    public setFloorTexture(floorTexture: HomeTexture | null): void {
        if (floorTexture !== this.floorTexture && (floorTexture == null || !floorTexture.equals(this.floorTexture))) {
            const oldFloorTexture = this.floorTexture;
            this.floorTexture = floorTexture;
            this.firePropertyChange("FLOOR_TEXTURE", oldFloorTexture, floorTexture);
        }
    }

    /** Returns whether the floor of this room is visible or not. */
    public isFloorVisible(): boolean {
        return this.floorVisible;
    }

    /** Sets whether the floor of this room is visible or not, and fires a <code>FLOOR_VISIBLE</code> change. */
    public setFloorVisible(floorVisible: boolean): void {
        if (floorVisible !== this.floorVisible) {
            this.floorVisible = floorVisible;
            this.firePropertyChange("FLOOR_VISIBLE", !floorVisible, floorVisible);
        }
    }

    /** Returns the floor shininess of this room: a value between 0 (matt) and 1 (very shiny). */
    public getFloorShininess(): number {
        return this.floorShininess;
    }

    /** Sets the floor shininess of this room, and fires a <code>FLOOR_SHININESS</code> change. */
    public setFloorShininess(floorShininess: number): void {
        floorShininess = Math.fround(floorShininess); // Java's float parameter (defect 326)
        if (floorShininess !== this.floorShininess) {
            const oldFloorShininess = this.floorShininess;
            this.floorShininess = floorShininess;
            this.firePropertyChange("FLOOR_SHININESS", oldFloorShininess, floorShininess);
        }
    }

    /** Returns the ceiling color of this room. */
    public getCeilingColor(): number | null {
        return this.ceilingColor;
    }

    /** Sets the ceiling color of this room, and fires a <code>CEILING_COLOR</code> change when it is another one. */
    public setCeilingColor(ceilingColor: number | null): void {
        if (ceilingColor !== this.ceilingColor) {
            const oldCeilingColor = this.ceilingColor;
            this.ceilingColor = ceilingColor;
            this.firePropertyChange("CEILING_COLOR", oldCeilingColor, ceilingColor);
        }
    }

    /** Returns the ceiling texture of this room. */
    public getCeilingTexture(): HomeTexture | null {
        return this.ceilingTexture;
    }

    /** Sets the ceiling texture of this room, and fires a <code>CEILING_TEXTURE</code> change when it is not equal to the current one. */
    public setCeilingTexture(ceilingTexture: HomeTexture | null): void {
        if (ceilingTexture !== this.ceilingTexture && (ceilingTexture == null || !ceilingTexture.equals(this.ceilingTexture))) {
            const oldCeilingTexture = this.ceilingTexture;
            this.ceilingTexture = ceilingTexture;
            this.firePropertyChange("CEILING_TEXTURE", oldCeilingTexture, ceilingTexture);
        }
    }

    /** Returns whether the ceiling of this room is visible or not. */
    public isCeilingVisible(): boolean {
        return this.ceilingVisible;
    }

    /** Sets whether the ceiling of this room is visible or not, and fires a <code>CEILING_VISIBLE</code> change. */
    public setCeilingVisible(ceilingVisible: boolean): void {
        if (ceilingVisible !== this.ceilingVisible) {
            this.ceilingVisible = ceilingVisible;
            this.firePropertyChange("CEILING_VISIBLE", !ceilingVisible, ceilingVisible);
        }
    }

    /** Returns the ceiling shininess of this room: a value between 0 (matt) and 1 (very shiny). */
    public getCeilingShininess(): number {
        return this.ceilingShininess;
    }

    /** Sets the ceiling shininess of this room, and fires a <code>CEILING_SHININESS</code> change. */
    public setCeilingShininess(ceilingShininess: number): void {
        ceilingShininess = Math.fround(ceilingShininess); // Java's float parameter (defect 326)
        if (ceilingShininess !== this.ceilingShininess) {
            const oldCeilingShininess = this.ceilingShininess;
            this.ceilingShininess = ceilingShininess;
            this.firePropertyChange("CEILING_SHININESS", oldCeilingShininess, ceilingShininess);
        }
    }

    /** Returns <code>true</code> if the ceiling should remain flat whatever its environment. */
    public isCeilingFlat(): boolean {
        return this.ceilingFlat;
    }

    /** Sets whether the ceiling should remain flat, and fires a <code>CEILING_FLAT</code> change. */
    public setCeilingFlat(ceilingFlat: boolean): void {
        if (ceilingFlat !== this.ceilingFlat) {
            this.ceilingFlat = ceilingFlat;
            this.firePropertyChange("CEILING_FLAT", !ceilingFlat, ceilingFlat);
        }
    }

    /** Returns the level which this room belongs to. */
    public getLevel(): Level | null {
        return this.level;
    }

    /** Sets the level of this room, and fires a <code>LEVEL</code> change when it is another one. */
    public setLevel(level: Level | null): void {
        if (level !== this.level) {
            const oldLevel = this.level;
            this.level = level;
            this.firePropertyChange("LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this room is at the given <code>level</code> or at a level with the same elevation and a smaller
     * elevation index.
     */
    public isAtLevel(level: Level | null): boolean {
        return this.level === level
            || this.level != null && level != null
               && this.level.getElevation() === level.getElevation()
               && this.level.getElevationIndex() < level.getElevationIndex();
    }

    /**
     * Returns the area of this room, a float as Java computes it (defect 86): the area of its polygon, or the sum of the signed areas of
     * the outlines of a room that is not one polygon.
     */
    public getArea(): number {
        if (this.areaCache == null) {
            const roomArea = new java.awt.geom.Area(this.getShape());
            if (roomArea.isSingular()) {
                this.areaCache = Math.abs(Room.getSignedArea(this.getPoints()));
            } else {
                // the outlines of the area: Java sums their signed areas in a float (defect 86)
                let area = 0;
                let currentPathPoints: number[][] = [];
                for (const it = roomArea.getPathIterator(null); !it.isDone(); it.next()) {
                    const roomPoint = [0, 0];
                    switch (it.currentSegment(roomPoint)) {
                        case java.awt.geom.PathIterator.SEG_MOVETO:
                        case java.awt.geom.PathIterator.SEG_LINETO:
                            // Java reads each point with currentSegment(float[]), a float (defect 121)
                            currentPathPoints.push([Math.fround(roomPoint[0]), Math.fround(roomPoint[1])]);
                            break;
                        case java.awt.geom.PathIterator.SEG_CLOSE:
                            area = Math.fround(area + Room.getSignedArea(currentPathPoints));
                            currentPathPoints = [];
                            break;
                    }
                }
                this.areaCache = area;
            }
        }
        return this.areaCache;
    }

    /**
     * Returns the signed area of the polygon of <code>areaPoints</code>, summed in a double, then rounded to a float and halved as Java
     * does (defect 86).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) without points, or with a point of fewer than two coordinates, the coordinates
     *         read in Java's order (defect 82)
     */
    private static getSignedArea(areaPoints: number[][]): number {
        let area = 0;
        for (let i = 1; i < areaPoints.length; i++) {
            area += Room.coordinate(areaPoints[i], 0) * Room.coordinate(areaPoints[i - 1], 1);
            area -= Room.coordinate(areaPoints[i], 1) * Room.coordinate(areaPoints[i - 1], 0);
        }
        const firstPoint = Room.firstPoint(areaPoints);
        const lastPoint = areaPoints[areaPoints.length - 1];
        area += Room.coordinate(firstPoint, 0) * Room.coordinate(lastPoint, 1);
        area -= Room.coordinate(firstPoint, 1) * Room.coordinate(lastPoint, 0);
        return Math.fround(Math.fround(area) / 2);
    }

    /** Returns <code>true</code> if the points of this room are in clockwise order. */
    public isClockwise(): boolean {
        return Room.getSignedArea(this.getPoints()) < 0;
    }

    /** Returns <code>true</code> if this room is comprised of only one polygon. */
    public isSingular(): boolean {
        return new java.awt.geom.Area(this.getShape()).isSingular();
    }

    /**
     * Returns <code>true</code> if this room intersects with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 211)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this room contains the point at (<code>x</code>, <code>y</code>), or intersects the square of
     * <code>margin</code> around it, computed in floats as Java's (defect 100).
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Room.java:773, defect 484)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const shape = this.getShape();
        if (margin === 0) {
            return shape.contains(x, y);
        } else {
            return shape.intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns the index of the point of this room equal to the point at (<code>x</code>, <code>y</code>) with a given
     * <code>margin</code>: the index of the first found point or -1, each difference a float as Java's (defect 120).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) if a point read has fewer than two coordinates (defect 83)
     */
    public getPointIndexAt(x: number, y: number, margin: number): number {
        x = Math.fround(x); // Java's float parameters (Room.java:782, defect 484)
        y = Math.fround(y);
        margin = Math.fround(margin);
        for (let i = 0; i < this.points.length; i++) {
            // a shorter point throws Java's ArrayIndexOutOfBoundsException (defect 83)
            if (Math.abs(Math.fround(x - Room.coordinate(this.points[i], 0))) <= margin
                && Math.abs(Math.fround(y - Room.coordinate(this.points[i], 1))) <= margin) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the name of this room is equal to the point at
     * (<code>x</code>, <code>y</code>) with a given <code>margin</code>, each difference a float as Java's (defect 118).
     */
    public isNameCenterPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Room.java:796, defect 484)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return Math.abs(Math.fround(Math.fround(x - this.getXCenter()) - this.getNameXOffset())) <= margin
            && Math.abs(Math.fround(Math.fround(y - this.getYCenter()) - this.getNameYOffset())) <= margin;
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the area of this room is equal to the point at
     * (<code>x</code>, <code>y</code>) with a given <code>margin</code>, each difference a float as Java's (defect 119).
     */
    public isAreaCenterPointAt(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Room.java:806, defect 484)
        y = Math.fround(y);
        margin = Math.fround(margin);
        return Math.abs(Math.fround(Math.fround(x - this.getXCenter()) - this.getAreaXOffset())) <= margin
            && Math.abs(Math.fround(Math.fround(y - this.getYCenter()) - this.getAreaYOffset())) <= margin;
    }

    /**
     * Returns <code>points[0]</code>: the points are a Java <code>float[][]</code>, which <code>setPoints</code> may leave empty, whose
     * read past its end throws Java's ArrayIndexOutOfBoundsException (ruling PR-7).
     */
    private static firstPoint(points: number[][]): number[] {
        return points[Objects.checkArrayIndex(0, points.length)];
    }

    /**
     * Returns <code>point[index]</code>: a point is a Java <code>float[]</code> that may be shorter than two coordinates, whose read past
     * its end throws Java's ArrayIndexOutOfBoundsException (ruling PR-7).
     */
    private static coordinate(point: number[], index: number): number {
        return point[Objects.checkArrayIndex(index, point.length)];
    }

    /** Drops the shape, the bounds and the area computed from the points. */
    private clearCaches(): void {
        this.shapeCache = null;
        this.boundsCache = null;
        this.areaCache = null;
    }

    /**
     * Returns the shape matching this room: the closed path of its points.
     * @throws Error (Java's ArrayIndexOutOfBoundsException) without points, or with a point of fewer than two coordinates (defect 84)
     */
    private getShape(): java.awt.Shape {
        if (this.shapeCache == null) {
            const firstPoint = Room.firstPoint(this.points);
            const roomShape = new java.awt.geom.GeneralPath();
            roomShape.moveTo(Room.coordinate(firstPoint, 0), Room.coordinate(firstPoint, 1));
            for (let i = 1; i < this.points.length; i++) {
                roomShape.lineTo(Room.coordinate(this.points[i], 0), Room.coordinate(this.points[i], 1));
            }
            roomShape.closePath();
            this.shapeCache = roomShape;
        }
        return this.shapeCache;
    }

    /**
     * Moves this room of (<code>dx</code>, <code>dy</code>) units, each coordinate the float sum Java's <code>+=</code> stores
     * (Room.java:848-849, defect 282).
     * @throws Error (Java's ArrayIndexOutOfBoundsException) if a point has fewer than two coordinates, the room unchanged (defect 85)
     */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (Room.java:844, defect 326)
        dy = Math.fround(dy);
        if (dx !== 0 || dy !== 0) {
            const points = this.getPoints();
            for (const point of points) {
                // a shorter point throws Java's ArrayIndexOutOfBoundsException, before any change (defect 85)
                const x = Objects.checkArrayIndex(0, point.length);
                point[x] = Math.fround(point[x] + dx);
                const y = Objects.checkArrayIndex(1, point.length);
                point[y] = Math.fround(point[y] + dy);
            }
            this.updatePoints(points);
        }
    }

    /** Returns a clone of this room, at no level. */
    public clone(): Room {
        const clone = super.clone() as Room;
        clone.level = null;
        return clone;
    }
}
Room["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.Elevatable"];
