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
 * A door or a window in {@linkplain Home home}.
 * @class
 * @extends HomePieceOfFurniture
 * @author Emmanuel Puybaret
 */
class HomeDoorOrWindow extends HomePieceOfFurniture implements DoorOrWindow {
    /*private*/ wallThickness: number;

    /*private*/ wallDistance: number;

    /*private*/ wallWidth: number;

    /*private*/ wallLeft: number;

    /*private*/ wallHeight: number;

    /*private*/ wallTop: number;

    /*private*/ wallCutOutOnBothSides: boolean;

    /*private*/ widthDepthDeformable: boolean;

    /*private*/ sashes: Sash[];

    /*private*/ cutOutShape: string;

    /*private*/ boundToWall: boolean;

    /**
     * Creates a home door or window from an existing one. No additional properties will be copied.
     * @java HomeDoorOrWindow(com.eteks.sweethome3d.model.DoorOrWindow)
     */
    public constructor(doorOrWindow: DoorOrWindow);
    /**
     * Creates a home door or window from an existing one, with the additional properties named in <code>copiedProperties</code>, or
     * all of them if it is <code>null</code>.
     * @java HomeDoorOrWindow(com.eteks.sweethome3d.model.DoorOrWindow,java.lang.String[])
     */
    public constructor(doorOrWindow: DoorOrWindow, copiedProperties: string[] | null);
    /**
     * Creates a home door or window of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.DoorOrWindow)
     */
    public constructor(id: string | null, doorOrWindow: DoorOrWindow);
    /**
     * Creates a home door or window of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.DoorOrWindow,java.lang.String[])
     */
    public constructor(id: string | null, doorOrWindow: DoorOrWindow, copiedProperties: string[] | null);
    public constructor(id?: any, doorOrWindow?: any, copiedProperties?: any) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HDW:92-104). The
        // parameters are named after it; each other branch moves its arguments to their places, with its chain's defaults.
        if (arguments.length === 1) {
            // (doorOrWindow), HDW:58-60: this(doorOrWindow, EMPTY_PROPERTY_ARRAY), then HDW:69-71: this(createId("doorOrWindow"), ...)
            [doorOrWindow, copiedProperties] = [id, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY];
            super(HomeObject.createId("doorOrWindow"), doorOrWindow, copiedProperties);
        } else if (arguments.length === 2 && (doorOrWindow instanceof Array || doorOrWindow === null)) {
            // (doorOrWindow, copiedProperties), HDW:69-71: this(createId("doorOrWindow"), doorOrWindow, copiedProperties)
            [doorOrWindow, copiedProperties] = [id, doorOrWindow];
            super(HomeObject.createId("doorOrWindow"), doorOrWindow, copiedProperties);
        } else if (arguments.length === 2) {
            // (id, doorOrWindow), HDW:80-82: this(id, doorOrWindow, EMPTY_PROPERTY_ARRAY)
            copiedProperties = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY;
            super(id, doorOrWindow, copiedProperties);
        } else {
            // (id, doorOrWindow, copiedProperties), HDW:92-93
            super(id, doorOrWindow, copiedProperties);
        }
        this.wallThickness = doorOrWindow.getWallThickness();
        this.wallDistance = doorOrWindow.getWallDistance();
        this.wallWidth = 1;
        this.wallLeft = 0;
        this.wallHeight = 1;
        this.wallTop = 0;
        this.wallCutOutOnBothSides = doorOrWindow.isWallCutOutOnBothSides();
        this.widthDepthDeformable = doorOrWindow.isWidthDepthDeformable();
        this.sashes = doorOrWindow.getSashes();
        this.cutOutShape = doorOrWindow.getCutOutShape();
        // Java's default value of the one field the constructor does not set (HDW:51), last as it is declared last: the order of
        // the keys the page's recorder sends (tests/unit/core/recorder-keys.test.mjs)
        this.boundToWall = false;
    }

    /**
     * Returns the thickness of the wall in which this door or window should be placed.
     * @return {number} a value in percentage of the depth of the door or the window.
     */
    public getWallThickness(): number {
        return this.wallThickness;
    }

    /**
     * Sets the thickness of the wall in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallThickness a value in percentage of the depth of the door or the window.
     */
    public setWallThickness(wallThickness: number) {
        if (wallThickness !== this.wallThickness){
            const oldWallThickness: number = this.wallThickness;
            this.wallThickness = wallThickness;
            this.firePropertyChange(/* name */"WALL_THICKNESS", oldWallThickness, wallThickness);
        }
    }

    /**
     * Returns the distance between the back side of this door or window and the wall where it's located.
     * @return {number} a distance in percentage of the depth of the door or the window.
     */
    public getWallDistance(): number {
        return this.wallDistance;
    }

    /**
     * Sets the distance between the back side of this door or window and the wall where it's located.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallDistance a distance in percentage of the depth of the door or the window.
     */
    public setWallDistance(wallDistance: number) {
        if (wallDistance !== this.wallDistance){
            const oldWallDistance: number = this.wallDistance;
            this.wallDistance = wallDistance;
            this.firePropertyChange(/* name */"WALL_DISTANCE", oldWallDistance, wallDistance);
        }
    }

    /**
     * Returns the width of the wall part in which this door or window should be placed.
     * @return {number} a value in percentage of the width of the door or the window.
     */
    public getWallWidth(): number {
        return this.wallWidth;
    }

    /**
     * Sets the width of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallWidth a value in percentage of the width of the door or the window.
     */
    public setWallWidth(wallWidth: number) {
        if (wallWidth !== this.wallWidth){
            const oldWallWidth: number = this.wallWidth;
            this.wallWidth = wallWidth;
            this.firePropertyChange(/* name */"WALL_WIDTH", oldWallWidth, wallWidth);
        }
    }

    /**
     * Returns the distance between the left side of this door or window and the wall part where it should be placed.
     * @return {number} a distance in percentage of the width of the door or the window.
     */
    public getWallLeft(): number {
        return this.wallLeft;
    }

    /**
     * Sets the distance between the left side of this door or window and the wall part where it should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallLeft a distance in percentage of the width of the door or the window.
     */
    public setWallLeft(wallLeft: number) {
        if (wallLeft !== this.wallLeft){
            const oldWallLeft: number = this.wallLeft;
            this.wallLeft = wallLeft;
            this.firePropertyChange(/* name */"WALL_LEFT", oldWallLeft, wallLeft);
        }
    }

    /**
     * Returns the height of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @return {number} a value in percentage of the height of the door or the window.
     */
    public getWallHeight(): number {
        return this.wallHeight;
    }

    /**
     * Sets the height of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallHeight a value in percentage of the height of the door or the window.
     */
    public setWallHeight(wallHeight: number) {
        if (wallHeight !== this.wallHeight){
            const oldWallHeight: number = this.wallHeight;
            this.wallHeight = wallHeight;
            this.firePropertyChange(/* name */"WALL_HEIGHT", oldWallHeight, wallHeight);
        }
    }

    /**
     * Returns the distance between the left side of this door or window and the wall part where it should be placed.
     * @return {number} a distance in percentage of the height of the door or the window.
     */
    public getWallTop(): number {
        return this.wallTop;
    }

    /**
     * Sets the distance between the top side of this door or window and the wall part where it should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} wallTop a distance in percentage of the height of the door or the window.
     */
    public setWallTop(wallTop: number) {
        if (wallTop !== this.wallTop){
            const oldWallTop: number = this.wallTop;
            this.wallTop = wallTop;
            this.firePropertyChange(/* name */"WALL_TOP", oldWallTop, wallTop);
        }
    }

    /**
     * Returns a copy of the sashes attached to this door or window.
     * If no sash is defined an empty array is returned.
     * @return {com.eteks.sweethome3d.model.Sash[]}
     */
    public getSashes(): Sash[] {
        if (this.sashes.length === 0){
            return this.sashes;
        } else {
            return /* clone */this.sashes.slice(0);
        }
    }

    /**
     * Sets the sashes attached to this door or window. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {com.eteks.sweethome3d.model.Sash[]} sashes sashes of this window.
     */
    public setSashes(sashes: Sash[]) {
        if (!Arrays.equals(sashes, this.sashes)){
            const oldSashes: Sash[] = this.sashes.length === 0 ? this.sashes : /* clone */this.sashes.slice(0);
            this.sashes = sashes.length === 0 ? sashes : /* clone */sashes.slice(0);
            this.firePropertyChange(/* name */"SASHES", oldSashes, sashes);
        }
    }

    /**
     * Returns the shape used to cut out walls that intersect this door or window.
     * @return {string}
     */
    public getCutOutShape(): string {
        return this.cutOutShape;
    }

    /**
     * Sets the shape used to cut out walls that intersect this door or window.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {string} cutOutShape a SVG path element.
     */
    public setCutOutShape(cutOutShape: string) {
        if (cutOutShape !== this.cutOutShape && (cutOutShape == null || !(cutOutShape === this.cutOutShape))){
            const oldCutOutShape: string = this.cutOutShape;
            this.cutOutShape = cutOutShape;
            this.firePropertyChange(/* name */"CUT_OUT_SHAPE", oldCutOutShape, cutOutShape);
        }
    }

    /**
     * Returns <code>true</code> if this door or window should cut out the both sides
     * of the walls it intersects, even if its front or back side are within the wall thickness.
     * @return {boolean}
     */
    public isWallCutOutOnBothSides(): boolean {
        return this.wallCutOutOnBothSides;
    }

    /**
     * Sets whether the width and depth of the new door or window may
     * be changed independently from each other.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {boolean} wallCutOutOnBothSides
     */
    public setWallCutOutOnBothSides(wallCutOutOnBothSides: boolean) {
        if (wallCutOutOnBothSides !== this.wallCutOutOnBothSides){
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.firePropertyChange(/* name */"WALL_CUT_OUT_ON_BOTH_SIDES", !wallCutOutOnBothSides, wallCutOutOnBothSides);
        }
    }

    /**
     * Returns <code>false</code> if the width and depth of this door or window may
     * not be changed independently from each other. When <code>false</code>, this door or window
     * will also make a hole in the wall when it's placed whatever its depth if its
     * {@link #isBoundToWall() bouldToWall} flag is <code>true</code>.
     * @return {boolean}
     */
    public isWidthDepthDeformable(): boolean {
        return this.widthDepthDeformable;
    }

    /**
     * Sets whether the width and depth of the new door or window may
     * be changed independently from each other.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {boolean} widthDepthDeformable
     */
    public setWidthDepthDeformable(widthDepthDeformable: boolean) {
        if (widthDepthDeformable !== this.widthDepthDeformable){
            this.widthDepthDeformable = widthDepthDeformable;
            this.firePropertyChange(/* name */"WIDTH_DEPTH_DEFORMABLE", !widthDepthDeformable, widthDepthDeformable);
        }
    }

    /**
     * Returns <code>true</code> if the location and the size of this door or window
     * were bound to a wall, last time they were updated.
     * @return {boolean}
     */
    public isBoundToWall(): boolean {
        return this.boundToWall;
    }

    /**
     * Sets whether the location and the size of this door or window
     * were bound to a wall, last time they were updated.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {boolean} boundToWall
     */
    public setBoundToWall(boundToWall: boolean) {
        if (boundToWall !== this.boundToWall){
            this.boundToWall = boundToWall;
            this.firePropertyChange(/* name */"BOUND_TO_WALL", !boundToWall, boundToWall);
        }
    }

    /**
     * Sets the abscissa of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the abscissa changed.
     * @param {number} x
     */
    public setX(x: number) {
        if (this.getX() !== x){
            this.boundToWall = false;
        }
        super.setX(x);
    }

    /**
     * Sets the ordinate of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the ordinate changed.
     * @param {number} y
     */
    public setY(y: number) {
        if (this.getY() !== y){
            this.boundToWall = false;
        }
        super.setY(y);
    }

    /**
     * Sets the angle of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the angle changed.
     * @param {number} angle
     */
    public setAngle(angle: number) {
        if (this.getAngle() !== angle){
            this.boundToWall = false;
        }
        super.setAngle(angle);
    }

    /**
     * Sets the depth of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the depth changed.
     * @param {number} depth
     */
    public setDepth(depth: number) {
        if (this.getDepth() !== depth){
            this.boundToWall = false;
        }
        super.setDepth(depth);
    }

    /**
     * Returns always <code>true</code>.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return true;
    }

    /**
     * Returns a copy of this door or window.
     * @return {HomeObject}
     */
    public duplicate(): HomeObject {
        const copy: HomeDoorOrWindow = <HomeDoorOrWindow>super.duplicate();
        copy.boundToWall = false;
        return copy;
    }
}
HomeDoorOrWindow["__class"] = "com.eteks.sweethome3d.model.HomeDoorOrWindow";
HomeDoorOrWindow["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.DoorOrWindow","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Elevatable"];

HomeDoorOrWindow['__transients'] = ['shapeCache', 'propertyChangeSupport'];

