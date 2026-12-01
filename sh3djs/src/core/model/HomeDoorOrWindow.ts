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
 * @author Emmanuel Puybaret
 */
class HomeDoorOrWindow extends HomePieceOfFurniture implements DoorOrWindow {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeDoorOrWindow";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** The fields the page's recorder does not send (Java's transient ones and the cache). */
    public static readonly __transients: string[] = ['shapeCache', 'propertyChangeSupport'];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private wallThickness: number;

    private wallDistance: number;

    private wallWidth: number;

    private wallLeft: number;

    private wallHeight: number;

    private wallTop: number;

    private wallCutOutOnBothSides: boolean;

    private widthDepthDeformable: boolean;

    private sashes: Sash[];

    private cutOutShape: string | null;

    private boundToWall: boolean;

    /**
     * Creates a home door or window from an existing one. No additional properties will be copied.
     * @java HomeDoorOrWindow(com.eteks.sweethome3d.model.DoorOrWindow)
     */
    public constructor(...args: HomeDoorOrWindow.DoorOrWindowArguments);
    /**
     * Creates a home door or window from an existing one, with the additional properties named in <code>copiedProperties</code>, or
     * all of them if it is <code>null</code>.
     * @java HomeDoorOrWindow(com.eteks.sweethome3d.model.DoorOrWindow,java.lang.String[])
     */
    public constructor(...args: HomeDoorOrWindow.DoorOrWindowPropertiesArguments);
    /**
     * Creates a home door or window of the given <code>id</code> from an existing one. No additional properties will be copied.
     * @java HomeDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.DoorOrWindow)
     */
    public constructor(...args: HomeDoorOrWindow.IdArguments);
    /**
     * Creates a home door or window of the given <code>id</code> from an existing one, with the additional properties named in
     * <code>copiedProperties</code>, or all of them if it is <code>null</code>.
     * @java HomeDoorOrWindow(java.lang.String,com.eteks.sweethome3d.model.DoorOrWindow,java.lang.String[])
     */
    public constructor(...args: HomeDoorOrWindow.IdPropertiesArguments);
    public constructor(...args: HomeDoorOrWindow.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 3-argument constructor (HDW:92-104), which
        // calls HomePieceOfFurniture's (HPF:409). Each branch takes the door or window and the names to copy from its shape, with its
        // chain's defaults; TypeScript narrows the union of the shapes by the number of arguments and the type guard (docs/AUDIT.md,
        // "A rest parameter and its type guards").
        let doorOrWindow: DoorOrWindow;
        if (args.length === 1) {
            // (doorOrWindow), HDW:58-60: this(doorOrWindow, EMPTY_PROPERTY_ARRAY), then HDW:69-71: this(createId("doorOrWindow"), ...)
            doorOrWindow = args[0];
            super(HomeObject.createId("doorOrWindow"), doorOrWindow, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else if (args.length === 2 && HomeDoorOrWindow.isDoorOrWindowPropertiesArguments(args)) {
            // (doorOrWindow, copiedProperties), HDW:69-71: this(createId("doorOrWindow"), doorOrWindow, copiedProperties)
            doorOrWindow = args[0];
            super(HomeObject.createId("doorOrWindow"), doorOrWindow, args[1]);
        } else if (args.length === 2) {
            // (id, doorOrWindow), HDW:80-82: this(id, doorOrWindow, EMPTY_PROPERTY_ARRAY)
            doorOrWindow = args[1];
            super(args[0], doorOrWindow, HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY);
        } else {
            // (id, doorOrWindow, copiedProperties), HDW:92-104
            doorOrWindow = args[1];
            super(args[0], doorOrWindow, args[2]);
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
     * Returns <code>true</code> for the arguments of the (doorOrWindow, copiedProperties) shape: an array or null second, where the (id,
     * doorOrWindow) shape has a door or window (HDW:69-71, HDW:80-82).
     */
    private static isDoorOrWindowPropertiesArguments(args: HomeDoorOrWindow.DoorOrWindowPropertiesArguments | HomeDoorOrWindow.IdArguments):
            args is HomeDoorOrWindow.DoorOrWindowPropertiesArguments {
        return args[1] instanceof Array || args[1] === null;
    }

    /**
     * Returns the thickness of the wall in which this door or window should be placed.
     * @return a value in percentage of the depth of the door or the window.
     */
    public getWallThickness(): number {
        return this.wallThickness;
    }

    /**
     * Sets the thickness of the wall in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallThickness a value in percentage of the depth of the door or the window.
     */
    public setWallThickness(wallThickness: number): void {
        wallThickness = Math.fround(wallThickness); // Java's float parameter (defect 290)
        if (wallThickness !== this.wallThickness) {
            const oldWallThickness = this.wallThickness;
            this.wallThickness = wallThickness;
            this.firePropertyChange("WALL_THICKNESS", oldWallThickness, wallThickness);
        }
    }

    /**
     * Returns the distance between the back side of this door or window and the wall where it's located.
     * @return a distance in percentage of the depth of the door or the window.
     */
    public getWallDistance(): number {
        return this.wallDistance;
    }

    /**
     * Sets the distance between the back side of this door or window and the wall where it's located.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallDistance a distance in percentage of the depth of the door or the window.
     */
    public setWallDistance(wallDistance: number): void {
        wallDistance = Math.fround(wallDistance); // Java's float parameter (defect 290)
        if (wallDistance !== this.wallDistance) {
            const oldWallDistance = this.wallDistance;
            this.wallDistance = wallDistance;
            this.firePropertyChange("WALL_DISTANCE", oldWallDistance, wallDistance);
        }
    }

    /**
     * Returns the width of the wall part in which this door or window should be placed.
     * @return a value in percentage of the width of the door or the window.
     */
    public getWallWidth(): number {
        return this.wallWidth;
    }

    /**
     * Sets the width of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallWidth a value in percentage of the width of the door or the window.
     */
    public setWallWidth(wallWidth: number): void {
        wallWidth = Math.fround(wallWidth); // Java's float parameter (defect 290)
        if (wallWidth !== this.wallWidth) {
            const oldWallWidth = this.wallWidth;
            this.wallWidth = wallWidth;
            this.firePropertyChange("WALL_WIDTH", oldWallWidth, wallWidth);
        }
    }

    /**
     * Returns the distance between the left side of this door or window and the wall part where it should be placed.
     * @return a distance in percentage of the width of the door or the window.
     */
    public getWallLeft(): number {
        return this.wallLeft;
    }

    /**
     * Sets the distance between the left side of this door or window and the wall part where it should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallLeft a distance in percentage of the width of the door or the window.
     */
    public setWallLeft(wallLeft: number): void {
        wallLeft = Math.fround(wallLeft); // Java's float parameter (defect 290)
        if (wallLeft !== this.wallLeft) {
            const oldWallLeft = this.wallLeft;
            this.wallLeft = wallLeft;
            this.firePropertyChange("WALL_LEFT", oldWallLeft, wallLeft);
        }
    }

    /**
     * Returns the height of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @return a value in percentage of the height of the door or the window.
     */
    public getWallHeight(): number {
        return this.wallHeight;
    }

    /**
     * Sets the height of the wall part in which this door or window should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallHeight a value in percentage of the height of the door or the window.
     */
    public setWallHeight(wallHeight: number): void {
        wallHeight = Math.fround(wallHeight); // Java's float parameter (defect 290)
        if (wallHeight !== this.wallHeight) {
            const oldWallHeight = this.wallHeight;
            this.wallHeight = wallHeight;
            this.firePropertyChange("WALL_HEIGHT", oldWallHeight, wallHeight);
        }
    }

    /**
     * Returns the distance between the left side of this door or window and the wall part where it should be placed.
     * @return a distance in percentage of the height of the door or the window.
     */
    public getWallTop(): number {
        return this.wallTop;
    }

    /**
     * Sets the distance between the top side of this door or window and the wall part where it should be placed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param wallTop a distance in percentage of the height of the door or the window.
     */
    public setWallTop(wallTop: number): void {
        wallTop = Math.fround(wallTop); // Java's float parameter (defect 290)
        if (wallTop !== this.wallTop) {
            const oldWallTop = this.wallTop;
            this.wallTop = wallTop;
            this.firePropertyChange("WALL_TOP", oldWallTop, wallTop);
        }
    }

    /**
     * Returns a copy of the sashes attached to this door or window.
     * If no sash is defined an empty array is returned.
     */
    public getSashes(): Sash[] {
        if (this.sashes.length === 0) {
            return this.sashes;
        } else {
            return this.sashes.slice(0);
        }
    }

    /**
     * Sets the sashes attached to this door or window. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param sashes sashes of this window.
     */
    public setSashes(sashes: Sash[]): void {
        if (!Arrays.equals(sashes, this.sashes)) {
            const oldSashes = this.sashes.length === 0 ? this.sashes : this.sashes.slice(0);
            this.sashes = sashes.length === 0 ? sashes : sashes.slice(0);
            this.firePropertyChange("SASHES", oldSashes, sashes);
        }
    }

    /**
     * Returns the shape used to cut out walls that intersect this door or window.
     */
    public getCutOutShape(): string | null {
        return this.cutOutShape;
    }

    /**
     * Sets the shape used to cut out walls that intersect this door or window.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param cutOutShape a SVG path element.
     */
    public setCutOutShape(cutOutShape: string | null): void {
        if (cutOutShape !== this.cutOutShape && (cutOutShape == null || !(cutOutShape === this.cutOutShape))) {
            const oldCutOutShape = this.cutOutShape;
            this.cutOutShape = cutOutShape;
            this.firePropertyChange("CUT_OUT_SHAPE", oldCutOutShape, cutOutShape);
        }
    }

    /**
     * Returns <code>true</code> if this door or window should cut out the both sides
     * of the walls it intersects, even if its front or back side are within the wall thickness.
     */
    public isWallCutOutOnBothSides(): boolean {
        return this.wallCutOutOnBothSides;
    }

    /**
     * Sets whether the width and depth of the new door or window may
     * be changed independently from each other.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setWallCutOutOnBothSides(wallCutOutOnBothSides: boolean): void {
        if (wallCutOutOnBothSides !== this.wallCutOutOnBothSides) {
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.firePropertyChange("WALL_CUT_OUT_ON_BOTH_SIDES", !wallCutOutOnBothSides, wallCutOutOnBothSides);
        }
    }

    /**
     * Returns <code>false</code> if the width and depth of this door or window may
     * not be changed independently from each other. When <code>false</code>, this door or window
     * will also make a hole in the wall when it's placed whatever its depth if its
     * {@link #isBoundToWall() bouldToWall} flag is <code>true</code>.
     */
    public isWidthDepthDeformable(): boolean {
        return this.widthDepthDeformable;
    }

    /**
     * Sets whether the width and depth of the new door or window may
     * be changed independently from each other.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setWidthDepthDeformable(widthDepthDeformable: boolean): void {
        if (widthDepthDeformable !== this.widthDepthDeformable) {
            this.widthDepthDeformable = widthDepthDeformable;
            this.firePropertyChange("WIDTH_DEPTH_DEFORMABLE", !widthDepthDeformable, widthDepthDeformable);
        }
    }

    /**
     * Returns <code>true</code> if the location and the size of this door or window
     * were bound to a wall, last time they were updated.
     */
    public isBoundToWall(): boolean {
        return this.boundToWall;
    }

    /**
     * Sets whether the location and the size of this door or window
     * were bound to a wall, last time they were updated.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     */
    public setBoundToWall(boundToWall: boolean): void {
        if (boundToWall !== this.boundToWall) {
            this.boundToWall = boundToWall;
            this.firePropertyChange("BOUND_TO_WALL", !boundToWall, boundToWall);
        }
    }

    /**
     * Sets the abscissa of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the abscissa changed.
     */
    public setX(x: number): void {
        x = Math.fround(x); // Java's float parameter (defect 290)
        if (this.getX() !== x) {
            this.boundToWall = false;
        }
        super.setX(x);
    }

    /**
     * Sets the ordinate of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the ordinate changed.
     */
    public setY(y: number): void {
        y = Math.fround(y); // Java's float parameter (defect 290)
        if (this.getY() !== y) {
            this.boundToWall = false;
        }
        super.setY(y);
    }

    /**
     * Sets the angle of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the angle changed.
     */
    public setAngle(angle: number): void {
        angle = Math.fround(angle); // Java's float parameter (defect 290)
        if (this.getAngle() !== angle) {
            this.boundToWall = false;
        }
        super.setAngle(angle);
    }

    /**
     * Sets the depth of this door or window and
     * resets its {@link #isBoundToWall() boundToWall} flag if the depth changed.
     */
    public setDepth(depth: number): void {
        depth = Math.fround(depth); // Java's float parameter (defect 290)
        if (this.getDepth() !== depth) {
            this.boundToWall = false;
        }
        super.setDepth(depth);
    }

    /**
     * Returns always <code>true</code>.
     */
    public isDoorOrWindow(): boolean {
        return true;
    }

    /**
     * Returns a copy of this door or window.
     */
    public duplicate(): HomeObject {
        const copy = super.duplicate() as HomeDoorOrWindow;
        copy.boundToWall = false;
        return copy;
    }
}
HomeDoorOrWindow["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable", "com.eteks.sweethome3d.model.DoorOrWindow",
    "com.eteks.sweethome3d.model.PieceOfFurniture", "com.eteks.sweethome3d.model.Elevatable"];

namespace HomeDoorOrWindow {
    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number and the type guard

    /** HDW:58-60. */
    export type DoorOrWindowArguments = [doorOrWindow: DoorOrWindow];

    /** HDW:69-71. */
    export type DoorOrWindowPropertiesArguments = [doorOrWindow: DoorOrWindow, copiedProperties: string[] | null];

    /** HDW:80-82. */
    export type IdArguments = [id: string | null, doorOrWindow: DoorOrWindow];

    /** HDW:92-104, the shape every other one ends in. */
    export type IdPropertiesArguments = [id: string | null, doorOrWindow: DoorOrWindow, copiedProperties: string[] | null];

    /** The arguments of any of the constructors. */
    export type Arguments = DoorOrWindowArguments | DoorOrWindowPropertiesArguments | IdArguments | IdPropertiesArguments;
}

