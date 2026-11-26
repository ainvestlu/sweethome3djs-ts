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
 * Creates a room from its name and the given coordinates.
 * @param {string} id
 * @param {float[][]} points
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Room extends HomeObject implements Selectable, Elevatable {
    static TWICE_PI: number; public static TWICE_PI_$LI$(): number { if (Room.TWICE_PI == null) { Room.TWICE_PI = 2 * Math.PI; }  return Room.TWICE_PI; }

    /*private*/ name: string;

    /*private*/ nameXOffset: number;

    /*private*/ nameYOffset: number;

    /*private*/ nameStyle: TextStyle;

    /*private*/ nameAngle: number;

    /*private*/ points: number[][];

    /*private*/ areaVisible: boolean;

    /*private*/ areaXOffset: number;

    /*private*/ areaYOffset: number;

    /*private*/ areaStyle: TextStyle;

    /*private*/ areaAngle: number;

    /*private*/ floorVisible: boolean;

    /*private*/ floorColor: number;

    /*private*/ floorTexture: HomeTexture;

    /*private*/ floorShininess: number;

    /*private*/ ceilingVisible: boolean;

    /*private*/ ceilingColor: number;

    /*private*/ ceilingTexture: HomeTexture;

    /*private*/ ceilingShininess: number;

    /*private*/ ceilingFlat: boolean;

    /*private*/ level: Level;

    /*private*/ shapeCache: java.awt.Shape;

    /*private*/ boundsCache: java.awt.geom.Rectangle2D;

    /*private*/ areaCache: number;

    public constructor(id?: any, points?: any) {
        if (((typeof id === 'string') || id === null) && ((points != null && points instanceof <any>Array && (points.length == 0 || points[0] == null ||points[0] instanceof Array)) || points === null)) {
            let __args = arguments;
            super(id);
            if (this.name === undefined) { this.name = null; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.points === undefined) { this.points = null; } 
            if (this.areaVisible === undefined) { this.areaVisible = false; } 
            if (this.areaXOffset === undefined) { this.areaXOffset = 0; } 
            if (this.areaYOffset === undefined) { this.areaYOffset = 0; } 
            if (this.areaStyle === undefined) { this.areaStyle = null; } 
            if (this.areaAngle === undefined) { this.areaAngle = 0; } 
            if (this.floorVisible === undefined) { this.floorVisible = false; } 
            if (this.floorColor === undefined) { this.floorColor = null; } 
            if (this.floorTexture === undefined) { this.floorTexture = null; } 
            if (this.floorShininess === undefined) { this.floorShininess = 0; } 
            if (this.ceilingVisible === undefined) { this.ceilingVisible = false; } 
            if (this.ceilingColor === undefined) { this.ceilingColor = null; } 
            if (this.ceilingTexture === undefined) { this.ceilingTexture = null; } 
            if (this.ceilingShininess === undefined) { this.ceilingShininess = 0; } 
            if (this.ceilingFlat === undefined) { this.ceilingFlat = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.boundsCache === undefined) { this.boundsCache = null; } 
            if (this.areaCache === undefined) { this.areaCache = null; } 
            if (points.length <= 1){
                throw new IllegalStateException("Room points must containt at least two points");
            }
            this.points = this.deepCopy(points);
            this.areaVisible = true;
            this.nameYOffset = -40.0;
            this.floorVisible = true;
            this.ceilingVisible = true;
            this.ceilingFlat = true;
        } else if (((id != null && id instanceof <any>Array && (id.length == 0 || id[0] == null ||id[0] instanceof Array)) || id === null) && points === undefined) {
            let __args = arguments;
            let points: any = __args[0];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("room");
                super(id);
                if (this.name === undefined) { this.name = null; } 
                if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
                if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
                if (this.nameStyle === undefined) { this.nameStyle = null; } 
                if (this.nameAngle === undefined) { this.nameAngle = 0; } 
                if (this.points === undefined) { this.points = null; } 
                if (this.areaVisible === undefined) { this.areaVisible = false; } 
                if (this.areaXOffset === undefined) { this.areaXOffset = 0; } 
                if (this.areaYOffset === undefined) { this.areaYOffset = 0; } 
                if (this.areaStyle === undefined) { this.areaStyle = null; } 
                if (this.areaAngle === undefined) { this.areaAngle = 0; } 
                if (this.floorVisible === undefined) { this.floorVisible = false; } 
                if (this.floorColor === undefined) { this.floorColor = null; } 
                if (this.floorTexture === undefined) { this.floorTexture = null; } 
                if (this.floorShininess === undefined) { this.floorShininess = 0; } 
                if (this.ceilingVisible === undefined) { this.ceilingVisible = false; } 
                if (this.ceilingColor === undefined) { this.ceilingColor = null; } 
                if (this.ceilingTexture === undefined) { this.ceilingTexture = null; } 
                if (this.ceilingShininess === undefined) { this.ceilingShininess = 0; } 
                if (this.ceilingFlat === undefined) { this.ceilingFlat = false; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.boundsCache === undefined) { this.boundsCache = null; } 
                if (this.areaCache === undefined) { this.areaCache = null; } 
                if (points.length <= 1){
                    throw new IllegalStateException("Room points must containt at least two points");
                }
                this.points = this.deepCopy(points);
                this.areaVisible = true;
                this.nameYOffset = -40.0;
                this.floorVisible = true;
                this.ceilingVisible = true;
                this.ceilingFlat = true;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.points === undefined) { this.points = null; } 
            if (this.areaVisible === undefined) { this.areaVisible = false; } 
            if (this.areaXOffset === undefined) { this.areaXOffset = 0; } 
            if (this.areaYOffset === undefined) { this.areaYOffset = 0; } 
            if (this.areaStyle === undefined) { this.areaStyle = null; } 
            if (this.areaAngle === undefined) { this.areaAngle = 0; } 
            if (this.floorVisible === undefined) { this.floorVisible = false; } 
            if (this.floorColor === undefined) { this.floorColor = null; } 
            if (this.floorTexture === undefined) { this.floorTexture = null; } 
            if (this.floorShininess === undefined) { this.floorShininess = 0; } 
            if (this.ceilingVisible === undefined) { this.ceilingVisible = false; } 
            if (this.ceilingColor === undefined) { this.ceilingColor = null; } 
            if (this.ceilingTexture === undefined) { this.ceilingTexture = null; } 
            if (this.ceilingShininess === undefined) { this.ceilingShininess = 0; } 
            if (this.ceilingFlat === undefined) { this.ceilingFlat = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.boundsCache === undefined) { this.boundsCache = null; } 
            if (this.areaCache === undefined) { this.areaCache = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the name of this room.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name && (name == null || !(name === this.name))){
            const oldName: string = this.name;
            this.name = name;
            this.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns the distance along x axis applied to room center abscissa
     * to display room name.
     * @return {number}
     */
    public getNameXOffset(): number {
        return this.nameXOffset;
    }

    /**
     * Sets the distance along x axis applied to room center abscissa to display room name.
     * Once this room  is updated, listeners added to this room will receive a change notification.
     * @param {number} nameXOffset
     */
    public setNameXOffset(nameXOffset: number) {
        if (nameXOffset !== this.nameXOffset){
            const oldNameXOffset: number = this.nameXOffset;
            this.nameXOffset = nameXOffset;
            this.firePropertyChange(/* name */"NAME_X_OFFSET", oldNameXOffset, nameXOffset);
        }
    }

    /**
     * Returns the distance along y axis applied to room center ordinate
     * to display room name.
     * @return {number}
     */
    public getNameYOffset(): number {
        return this.nameYOffset;
    }

    /**
     * Sets the distance along y axis applied to room center ordinate to display room name.
     * Once this room is updated, listeners added to this room will receive a change notification.
     * @param {number} nameYOffset
     */
    public setNameYOffset(nameYOffset: number) {
        if (nameYOffset !== this.nameYOffset){
            const oldNameYOffset: number = this.nameYOffset;
            this.nameYOffset = nameYOffset;
            this.firePropertyChange(/* name */"NAME_Y_OFFSET", oldNameYOffset, nameYOffset);
        }
    }

    /**
     * Returns the text style used to display room name.
     * @return {TextStyle}
     */
    public getNameStyle(): TextStyle {
        return this.nameStyle;
    }

    /**
     * Sets the text style used to display room name.
     * Once this room is updated, listeners added to this room will receive a change notification.
     * @param {TextStyle} nameStyle
     */
    public setNameStyle(nameStyle: TextStyle) {
        if (nameStyle !== this.nameStyle){
            const oldNameStyle: TextStyle = this.nameStyle;
            this.nameStyle = nameStyle;
            this.firePropertyChange(/* name */"NAME_STYLE", oldNameStyle, nameStyle);
        }
    }

    /**
     * Returns the angle in radians used to display the room name.
     * @return {number}
     */
    public getNameAngle(): number {
        return this.nameAngle;
    }

    /**
     * Sets the angle in radians used to display the room name. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} nameAngle
     */
    public setNameAngle(nameAngle: number) {
        nameAngle = <number>((nameAngle % Room.TWICE_PI_$LI$() + Room.TWICE_PI_$LI$()) % Room.TWICE_PI_$LI$());
        if (nameAngle !== this.nameAngle){
            const oldNameAngle: number = this.nameAngle;
            this.nameAngle = nameAngle;
            this.firePropertyChange(/* name */"NAME_ANGLE", oldNameAngle, nameAngle);
        }
    }

    /**
     * Returns the points of the polygon matching this room.
     * @return {float[][]} an array of the (x,y) coordinates of the room points.
     */
    public getPoints(): number[][] {
        return this.deepCopy(this.points);
    }

    /**
     * Returns the number of points of the polygon matching this room.
     * @return {number}
     */
    public getPointCount(): number {
        return this.points.length;
    }

    deepCopy(points: number[][]): number[][] {
        const pointsCopy: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(points.length);
        for(let i: number = 0; i < points.length; i++) {{
            pointsCopy[i] = /* clone */points[i].slice(0);
        };}
        return pointsCopy;
    }

    /**
     * Sets the points of the polygon matching this room. Once this room
     * is updated, listeners added to this room will receive a change notification.
     * @param {float[][]} points
     */
    public setPoints(points: number[][]) {
        // Arrays.deepEquals compares the coordinates as Float.equals does: -0 is not 0, NaN is NaN (defect 78)
        if (!Arrays.deepEquals(this.points, points)){
            this.updatePoints(points);
        }
    }

    /**
     * Update the points of the polygon matching this room.
     * @param {float[][]} points
     * @private
     */
    updatePoints(points: number[][]) {
        const oldPoints: number[][] = this.points;
        this.points = this.deepCopy(points);
        this.shapeCache = null;
        this.boundsCache = null;
        this.areaCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, points);
    }

    public addPoint$float$float(x: number, y: number) {
        this.addPoint$float$float$int(x, y, this.points.length);
    }

    public addPoint$float$float$int(x: number, y: number, index: number) {
        if (index < 0 || index > this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        }
        const newPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(this.points.length + 1);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, 0, newPoints, 0, index);
        newPoints[index] = [x, y];
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, index, newPoints, index + 1, this.points.length - index);
        const oldPoints: number[][] = this.points;
        this.points = newPoints;
        this.shapeCache = null;
        this.boundsCache = null;
        this.areaCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
    }

    /**
     * Adds a point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or > <code>getPointCount()</code>
     * @param {number} x
     * @param {number} y
     * @param {number} index
     */
    public addPoint(x?: any, y?: any, index?: any) {
        if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof index === 'number') || index === null)) {
            return <any>this.addPoint$float$float$int(x, y, index);
        } else if (((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && index === undefined) {
            return <any>this.addPoint$float$float(x, y);
        } else throw new Error('invalid overload');
    }

    /**
     * Sets the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @param {number} x
     * @param {number} y
     * @param {number} index
     */
    public setPoint(x: number, y: number, index: number) {
        if (index < 0 || index >= this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        }
        // a shorter point throws Java's ArrayIndexOutOfBoundsException, at the read of [1] only when [0] equals x (defect 79)
        if (Room.coordinate(this.points[index], 0) !== x || Room.coordinate(this.points[index], 1) !== y){
            const oldPoints: number[][] = this.points;
            this.points = this.deepCopy(this.points);
            this.points[index][0] = x;
            // as Java, a point of one coordinate throws here, the points already replaced by the copy holding x
            this.points[index][Objects.checkArrayIndex(1, this.points[index].length)] = y;
            this.shapeCache = null;
            this.boundsCache = null;
            this.areaCache = null;
            this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
        }
    }

    /**
     * Removes the point at the given <code>index</code>.
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or >= <code>getPointCount()</code>
     * @param {number} index
     */
    public removePoint(index: number) {
        if (index < 0 || index >= this.points.length){
            throw Object.defineProperty(new Error("Invalid index " + index), '__classes', { configurable: true, value: ['java.lang.Throwable','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
        } else if (this.points.length <= 1){
            throw new IllegalStateException("Room points must containt at least one point");
        }
        const newPoints: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(this.points.length - 1);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, 0, newPoints, 0, index);
        /* arraycopy */((srcPts, srcOff, dstPts, dstOff, size) => { if(srcPts !== dstPts || dstOff >= srcOff + size) { while (--size >= 0) dstPts[dstOff++] = srcPts[srcOff++];} else { let tmp = srcPts.slice(srcOff, srcOff + size); for (let i = 0; i < size; i++) dstPts[dstOff++] = tmp[i]; }})(this.points, index + 1, newPoints, index, this.points.length - index - 1);
        const oldPoints: number[][] = this.points;
        this.points = newPoints;
        this.shapeCache = null;
        this.boundsCache = null;
        this.areaCache = null;
        this.firePropertyChange(/* name */"POINTS", oldPoints, this.deepCopy(this.points));
    }

    /**
     * Returns the minimum coordinates of the rectangle bounding this room.
     * @return {float[]}
     */
    public getBoundsMinimumCoordinates(): number[] {
        if (this.boundsCache == null){
            this.boundsCache = this.getShape().getBounds2D();
        }
        return [<number>this.boundsCache.getMinX(), <number>this.boundsCache.getMinY()];
    }

    /**
     * Returns the maximum coordinates of the rectangle bounding this room.
     * @return {float[]}
     */
    public getBoundsMaximumCoordinates(): number[] {
        if (this.boundsCache == null){
            this.boundsCache = this.getShape().getBounds2D();
        }
        return [<number>this.boundsCache.getMaxX(), <number>this.boundsCache.getMaxY()];
    }

    /**
     * Returns whether the area of this room is visible or not.
     * @return {boolean}
     */
    public isAreaVisible(): boolean {
        return this.areaVisible;
    }

    /**
     * Sets whether the area of this room is visible or not. Once this room
     * is updated, listeners added to this room will receive a change notification.
     * @param {boolean} areaVisible
     */
    public setAreaVisible(areaVisible: boolean) {
        if (areaVisible !== this.areaVisible){
            this.areaVisible = areaVisible;
            this.firePropertyChange(/* name */"AREA_VISIBLE", !areaVisible, areaVisible);
        }
    }

    /**
     * Returns the distance along x axis applied to room center abscissa
     * to display room area.
     * @return {number}
     */
    public getAreaXOffset(): number {
        return this.areaXOffset;
    }

    /**
     * Sets the distance along x axis applied to room center abscissa to display room area.
     * Once this room  is updated, listeners added to this room will receive a change notification.
     * @param {number} areaXOffset
     */
    public setAreaXOffset(areaXOffset: number) {
        if (areaXOffset !== this.areaXOffset){
            const oldAreaXOffset: number = this.areaXOffset;
            this.areaXOffset = areaXOffset;
            this.firePropertyChange(/* name */"AREA_X_OFFSET", oldAreaXOffset, areaXOffset);
        }
    }

    /**
     * Returns the distance along y axis applied to room center ordinate
     * to display room area.
     * @return {number}
     */
    public getAreaYOffset(): number {
        return this.areaYOffset;
    }

    /**
     * Sets the distance along y axis applied to room center ordinate to display room area.
     * Once this room is updated, listeners added to this room will receive a change notification.
     * @param {number} areaYOffset
     */
    public setAreaYOffset(areaYOffset: number) {
        if (areaYOffset !== this.areaYOffset){
            const oldAreaYOffset: number = this.areaYOffset;
            this.areaYOffset = areaYOffset;
            this.firePropertyChange(/* name */"AREA_Y_OFFSET", oldAreaYOffset, areaYOffset);
        }
    }

    /**
     * Returns the text style used to display room area.
     * @return {TextStyle}
     */
    public getAreaStyle(): TextStyle {
        return this.areaStyle;
    }

    /**
     * Sets the text style used to display room area.
     * Once this room is updated, listeners added to this room will receive a change notification.
     * @param {TextStyle} areaStyle
     */
    public setAreaStyle(areaStyle: TextStyle) {
        if (areaStyle !== this.areaStyle){
            const oldAreaStyle: TextStyle = this.areaStyle;
            this.areaStyle = areaStyle;
            this.firePropertyChange(/* name */"AREA_STYLE", oldAreaStyle, areaStyle);
        }
    }

    /**
     * Returns the angle in radians used to display the room area.
     * @return {number}
     */
    public getAreaAngle(): number {
        return this.areaAngle;
    }

    /**
     * Sets the angle in radians used to display the room area. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} areaAngle
     */
    public setAreaAngle(areaAngle: number) {
        areaAngle = <number>((areaAngle % Room.TWICE_PI_$LI$() + Room.TWICE_PI_$LI$()) % Room.TWICE_PI_$LI$());
        if (areaAngle !== this.areaAngle){
            const oldAreaAngle: number = this.areaAngle;
            this.areaAngle = areaAngle;
            this.firePropertyChange(/* name */"AREA_ANGLE", oldAreaAngle, areaAngle);
        }
    }

    /**
     * Returns the abscissa of the center point of this room.
     * @return {number}
     */
    public getXCenter(): number {
        // no points, or a point without coordinates, throws Java's ArrayIndexOutOfBoundsException (defect 80)
        let xMin: number = Room.coordinate(Room.firstPoint(this.points), 0);
        let xMax: number = xMin;
        for(let i: number = 1; i < this.points.length; i++) {{
            const x: number = Room.coordinate(this.points[i], 0);
            xMin = Math.min(xMin, x);
            xMax = Math.max(xMax, x);
        };}
        return (xMin + xMax) / 2;
    }

    /**
     * Returns the ordinate of the center point of this room.
     * @return {number}
     */
    public getYCenter(): number {
        // no points, or a point of fewer than two coordinates, throws Java's ArrayIndexOutOfBoundsException (defect 81)
        let yMin: number = Room.coordinate(Room.firstPoint(this.points), 1);
        let yMax: number = yMin;
        for(let i: number = 1; i < this.points.length; i++) {{
            const y: number = Room.coordinate(this.points[i], 1);
            yMin = Math.min(yMin, y);
            yMax = Math.max(yMax, y);
        };}
        return (yMin + yMax) / 2;
    }

    /**
     * Returns the floor color of this room.
     * @return {number}
     */
    public getFloorColor(): number {
        return this.floorColor;
    }

    /**
     * Sets the floor color of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {number} floorColor
     */
    public setFloorColor(floorColor: number) {
        if (floorColor !== this.floorColor && (floorColor == null || !(floorColor === this.floorColor))){
            const oldFloorColor: number = this.floorColor;
            this.floorColor = floorColor;
            this.firePropertyChange(/* name */"FLOOR_COLOR", oldFloorColor, floorColor);
        }
    }

    /**
     * Returns the floor texture of this room.
     * @return {HomeTexture}
     */
    public getFloorTexture(): HomeTexture {
        return this.floorTexture;
    }

    /**
     * Sets the floor texture of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {HomeTexture} floorTexture
     */
    public setFloorTexture(floorTexture: HomeTexture) {
        if (floorTexture !== this.floorTexture && (floorTexture == null || !floorTexture.equals(this.floorTexture))){
            const oldFloorTexture: HomeTexture = this.floorTexture;
            this.floorTexture = floorTexture;
            this.firePropertyChange(/* name */"FLOOR_TEXTURE", oldFloorTexture, floorTexture);
        }
    }

    /**
     * Returns whether the floor of this room is visible or not.
     * @return {boolean}
     */
    public isFloorVisible(): boolean {
        return this.floorVisible;
    }

    /**
     * Sets whether the floor of this room is visible or not. Once this room
     * is updated, listeners added to this room will receive a change notification.
     * @param {boolean} floorVisible
     */
    public setFloorVisible(floorVisible: boolean) {
        if (floorVisible !== this.floorVisible){
            this.floorVisible = floorVisible;
            this.firePropertyChange(/* name */"FLOOR_VISIBLE", !floorVisible, floorVisible);
        }
    }

    /**
     * Returns the floor shininess of this room.
     * @return {number} a value between 0 (matt) and 1 (very shiny)
     */
    public getFloorShininess(): number {
        return this.floorShininess;
    }

    /**
     * Sets the floor shininess of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {number} floorShininess
     */
    public setFloorShininess(floorShininess: number) {
        if (floorShininess !== this.floorShininess){
            const oldFloorShininess: number = this.floorShininess;
            this.floorShininess = floorShininess;
            this.firePropertyChange(/* name */"FLOOR_SHININESS", oldFloorShininess, floorShininess);
        }
    }

    /**
     * Returns the ceiling color color of this room.
     * @return {number}
     */
    public getCeilingColor(): number {
        return this.ceilingColor;
    }

    /**
     * Sets the ceiling color of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {number} ceilingColor
     */
    public setCeilingColor(ceilingColor: number) {
        if (ceilingColor !== this.ceilingColor && (ceilingColor == null || !(ceilingColor === this.ceilingColor))){
            const oldCeilingColor: number = this.ceilingColor;
            this.ceilingColor = ceilingColor;
            this.firePropertyChange(/* name */"CEILING_COLOR", oldCeilingColor, ceilingColor);
        }
    }

    /**
     * Returns the ceiling texture of this room.
     * @return {HomeTexture}
     */
    public getCeilingTexture(): HomeTexture {
        return this.ceilingTexture;
    }

    /**
     * Sets the ceiling texture of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {HomeTexture} ceilingTexture
     */
    public setCeilingTexture(ceilingTexture: HomeTexture) {
        if (ceilingTexture !== this.ceilingTexture && (ceilingTexture == null || !ceilingTexture.equals(this.ceilingTexture))){
            const oldCeilingTexture: HomeTexture = this.ceilingTexture;
            this.ceilingTexture = ceilingTexture;
            this.firePropertyChange(/* name */"CEILING_TEXTURE", oldCeilingTexture, ceilingTexture);
        }
    }

    /**
     * Returns whether the ceiling of this room is visible or not.
     * @return {boolean}
     */
    public isCeilingVisible(): boolean {
        return this.ceilingVisible;
    }

    /**
     * Sets whether the ceiling of this room is visible or not. Once this room
     * is updated, listeners added to this room will receive a change notification.
     * @param {boolean} ceilingVisible
     */
    public setCeilingVisible(ceilingVisible: boolean) {
        if (ceilingVisible !== this.ceilingVisible){
            this.ceilingVisible = ceilingVisible;
            this.firePropertyChange(/* name */"CEILING_VISIBLE", !ceilingVisible, ceilingVisible);
        }
    }

    /**
     * Returns the ceiling shininess of this room.
     * @return {number} a value between 0 (matt) and 1 (very shiny)
     */
    public getCeilingShininess(): number {
        return this.ceilingShininess;
    }

    /**
     * Sets the ceiling shininess of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {number} ceilingShininess
     */
    public setCeilingShininess(ceilingShininess: number) {
        if (ceilingShininess !== this.ceilingShininess){
            const oldCeilingShininess: number = this.ceilingShininess;
            this.ceilingShininess = ceilingShininess;
            this.firePropertyChange(/* name */"CEILING_SHININESS", oldCeilingShininess, ceilingShininess);
        }
    }

    /**
     * Returns <code>true</code> if the ceiling should remain flat whatever its environment.
     * @return {boolean}
     */
    public isCeilingFlat(): boolean {
        return this.ceilingFlat;
    }

    /**
     * Sets whether the floor texture should remain flat. Once this room is updated,
     * listeners added to this room will receive a change notification.
     * @param {boolean} ceilingFlat
     */
    public setCeilingFlat(ceilingFlat: boolean) {
        if (ceilingFlat !== this.ceilingFlat){
            this.ceilingFlat = ceilingFlat;
            this.firePropertyChange(/* name */"CEILING_FLAT", !ceilingFlat, ceilingFlat);
        }
    }

    /**
     * Returns the level which this room belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this room. Once this room is updated,
     * listeners added to this room will receive a change notification.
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
     * Returns <code>true</code> if this room is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        return this.level === level || this.level != null && level != null && this.level.getElevation() === level.getElevation() && this.level.getElevationIndex() < level.getElevationIndex();
    }

    /**
     * Returns the area of this room.
     * @return {number}
     */
    public getArea(): number {
        if (this.areaCache == null){
            const roomArea: java.awt.geom.Area = new java.awt.geom.Area(this.getShape());
            if (roomArea.isSingular()){
                this.areaCache = Math.abs(this.getSignedArea(this.getPoints()));
            } else {
                let area: number = 0;
                const currentPathPoints: Array<number[]> = <any>([]);
                for(const it: java.awt.geom.PathIterator = roomArea.getPathIterator(null); !it.isDone(); ) {{
                    const roomPoint: number[] = [0, 0];
                    switch((it.currentSegment(roomPoint))) {
                    case java.awt.geom.PathIterator.SEG_MOVETO:
                        /* add */(currentPathPoints.push(roomPoint)>0);
                        break;
                    case java.awt.geom.PathIterator.SEG_LINETO:
                        /* add */(currentPathPoints.push(roomPoint)>0);
                        break;
                    case java.awt.geom.PathIterator.SEG_CLOSE:
                        const pathPoints: number[][] = /* toArray */currentPathPoints.slice(0);
                        // Java sums the signed areas in a float (defect 86)
                        area = Math.fround(area + this.getSignedArea(pathPoints));
                        /* clear */(currentPathPoints.length = 0);
                        break;
                    }
                    it.next();
                };}
                this.areaCache = area;
            }
        }
        return this.areaCache;
    }

    getSignedArea(areaPoints: number[][]): number {
        let area: number = 0;
        for(let i: number = 1; i < areaPoints.length; i++) {{
            // the coordinates read in Java's order: a shorter point throws Java's ArrayIndexOutOfBoundsException (defect 82)
            area += Room.coordinate(areaPoints[i], 0) * Room.coordinate(areaPoints[i - 1], 1);
            area -= Room.coordinate(areaPoints[i], 1) * Room.coordinate(areaPoints[i - 1], 0);
        };}
        const firstPoint: number[] = Room.firstPoint(areaPoints);
        area += Room.coordinate(firstPoint, 0) * Room.coordinate(areaPoints[areaPoints.length - 1], 1);
        area -= Room.coordinate(firstPoint, 1) * Room.coordinate(areaPoints[areaPoints.length - 1], 0);
        // Java rounds the sum to a float, then halves it in floats (defect 86)
        return Math.fround(Math.fround(area) / 2);
    }

    /**
     * Returns <code>true</code> if the points of this room are in clockwise order.
     * @return {boolean}
     */
    public isClockwise(): boolean {
        return this.getSignedArea(this.getPoints()) < 0;
    }

    /**
     * Returns <code>true</code> if this room is comprised of only one polygon.
     * @return {boolean}
     */
    public isSingular(): boolean {
        return new java.awt.geom.Area(this.getShape()).isSingular();
    }

    /**
     * Returns <code>true</code> if this room intersects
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
     * Returns <code>true</code> if this room contains
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        return this.containsShapeAtWithMargin(this.getShape(), x, y, margin);
    }

    /**
     * Returns the index of the point of this room equal to
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @return {number} the index of the first found point or -1.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     */
    public getPointIndexAt(x: number, y: number, margin: number): number {
        for(let i: number = 0; i < this.points.length; i++) {{
            // a shorter point throws Java's ArrayIndexOutOfBoundsException (defect 83)
            if (Math.abs(x - Room.coordinate(this.points[i], 0)) <= margin && Math.abs(y - Room.coordinate(this.points[i], 1)) <= margin){
                return i;
            }
        };}
        return -1;
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the name
     * of this room is equal to the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isNameCenterPointAt(x: number, y: number, margin: number): boolean {
        return Math.abs(x - this.getXCenter() - this.getNameXOffset()) <= margin && Math.abs(y - this.getYCenter() - this.getNameYOffset()) <= margin;
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the area
     * of this room is equal to the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isAreaCenterPointAt(x: number, y: number, margin: number): boolean {
        return Math.abs(x - this.getXCenter() - this.getAreaXOffset()) <= margin && Math.abs(y - this.getYCenter() - this.getAreaYOffset()) <= margin;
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
     * Returns <code>points[0]</code>: the points are a Java <code>float[][]</code>, which <code>setPoints</code> may leave empty, whose
     * read past its end throws Java's ArrayIndexOutOfBoundsException (ruling PR-7).
     * @param {float[][]} points
     * @return {float[]}
     * @private
     */
    private static firstPoint(points: number[][]): number[] {
        return points[Objects.checkArrayIndex(0, points.length)];
    }

    /**
     * Returns <code>point[index]</code>: a point is a Java <code>float[]</code> that may be shorter than two coordinates, whose read past
     * its end throws Java's ArrayIndexOutOfBoundsException (ruling PR-7).
     * @param {float[]} point
     * @param {number} index
     * @return {number}
     * @private
     */
    private static coordinate(point: number[], index: number): number {
        return point[Objects.checkArrayIndex(index, point.length)];
    }

    /**
     * Returns the shape matching this room.
     * @return {Object}
     * @private
     */
    getShape(): java.awt.Shape {
        if (this.shapeCache == null){
            const roomShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            // no points, or a point of fewer than two coordinates, throws Java's ArrayIndexOutOfBoundsException (defect 84)
            const firstPoint: number[] = Room.firstPoint(this.points);
            roomShape.moveTo(Room.coordinate(firstPoint, 0), Room.coordinate(firstPoint, 1));
            for(let i: number = 1; i < this.points.length; i++) {{
                roomShape.lineTo(Room.coordinate(this.points[i], 0), Room.coordinate(this.points[i], 1));
            };}
            roomShape.closePath();
            this.shapeCache = roomShape;
        }
        return this.shapeCache;
    }

    /**
     * Moves this room of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        if (dx !== 0 || dy !== 0){
            const points: number[][] = this.getPoints();
            for(let i: number = 0; i < points.length; i++) {{
                // a shorter point throws Java's ArrayIndexOutOfBoundsException, before any change (defect 85)
                points[i][Objects.checkArrayIndex(0, points[i].length)] += dx;
                points[i][Objects.checkArrayIndex(1, points[i].length)] += dy;
            };}
            this.updatePoints(points);
        }
    }

    /**
     * Returns a clone of this room.
     * @return {Room}
     */
    public clone(): Room {
        const clone: Room = <Room>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.level = null;
        return clone;
    }
}
Room["__class"] = "com.eteks.sweethome3d.model.Room";
Room["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.Elevatable"];

Room['__transients'] = ['shapeCache', 'boundsCache', 'areaCache', 'propertyChangeSupport'];

