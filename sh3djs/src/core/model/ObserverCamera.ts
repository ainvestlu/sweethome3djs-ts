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
 * Observer camera characteristics in home.
 * @author Emmanuel Puybaret
 */
class ObserverCamera extends Camera implements Selectable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.ObserverCamera";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.Selectable"];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ["planScale", "shapeCache", "rectangleShapeCache", "lens", "propertyChangeSupport"];

    private fixedSize: boolean;

    private planScale: number;

    private shapeCache: java.awt.Shape | null;

    private rectangleShapeCache: java.awt.Shape | null;

    /**
     * Creates a camera at given location and angle.
     * @java ObserverCamera(float,float,float,float,float,float)
     */
    public constructor(x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number);
    /**
     * Creates a camera at given location and angle.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java ObserverCamera(java.lang.String,float,float,float,float,float,float)
     */
    public constructor(id: string | null, x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number);
    public constructor(idOrX: string | number | null, xOrY: number, yOrZ: number, zOrYaw: number, yawOrPitch: number,
                       pitchOrFieldOfView: number, fieldOfView?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 6) {
            super(HomeObject.createId("observerCamera"), idOrX as number, xOrY, yOrZ, zOrYaw, yawOrPitch, pitchOrFieldOfView);
        } else {
            super(idOrX as string | null, xOrY, yOrZ, zOrYaw, yawOrPitch, pitchOrFieldOfView, fieldOfView as number);
        }
        this.fixedSize = false;
        this.shapeCache = null;
        this.rectangleShapeCache = null;
        this.planScale = 1;
    }

    /**
     * Sets whether the size of this camera stays the same whatever its elevation, and fires the <code>WIDTH</code>,
     * <code>DEPTH</code> and <code>HEIGHT</code> changes.
     */
    public setFixedSize(fixedSize: boolean): void {
        if (fixedSize !== this.fixedSize) {
            const oldWidth = this.getWidth();
            const oldDepth = this.getDepth();
            const oldHeight = this.getHeight();
            this.fixedSize = fixedSize;
            this.clearShapeCaches();
            this.fireSizeChanges(oldWidth, oldDepth, oldHeight);
        }
    }

    /** Returns <code>true</code> if the size of this camera doesn't change with its elevation. */
    public isFixedSize(): boolean {
        return this.fixedSize;
    }

    /**
     * Sets the scale used to paint this camera in the plan, and fires the <code>WIDTH</code>, <code>DEPTH</code> and
     * <code>HEIGHT</code> changes.
     */
    public setPlanScale(scale: number): void {
        scale = Math.fround(scale); // Java's float parameter (ObserverCamera.java:107, defect 332)
        if (scale !== this.planScale) {
            const oldWidth = this.getWidth();
            const oldDepth = this.getDepth();
            const oldHeight = this.getHeight();
            this.planScale = scale;
            this.clearShapeCaches();
            this.fireSizeChanges(oldWidth, oldDepth, oldHeight);
        }
    }

    /** Returns the scale used to paint this camera in the plan. */
    public getPlanScale(): number {
        return this.planScale;
    }

    /** Sets the yaw angle in radians of this camera. */
    public setYaw(yaw: number): void {
        super.setYaw(yaw);
        this.clearShapeCaches();
    }

    /** Sets the abscissa of this camera. */
    public setX(x: number): void {
        super.setX(x);
        this.clearShapeCaches();
    }

    /** Sets the ordinate of this camera. */
    public setY(y: number): void {
        super.setY(y);
        this.clearShapeCaches();
    }

    /** Sets the elevation of this camera, and fires the <code>WIDTH</code>, <code>DEPTH</code> and <code>HEIGHT</code> changes. */
    public setZ(z: number): void {
        const oldWidth = this.getWidth();
        const oldDepth = this.getDepth();
        const oldHeight = this.getHeight();
        super.setZ(z);
        this.clearShapeCaches();
        this.fireSizeChanges(oldWidth, oldDepth, oldHeight);
    }

    /** Forgets the shapes built for the location, angle and size this camera had. */
    private clearShapeCaches(): void {
        this.shapeCache = null;
        this.rectangleShapeCache = null;
    }

    /** Fires the <code>WIDTH</code>, <code>DEPTH</code> and <code>HEIGHT</code> changes from the given sizes to the current ones. */
    private fireSizeChanges(oldWidth: number, oldDepth: number, oldHeight: number): void {
        this.firePropertyChange("WIDTH", oldWidth, this.getWidth());
        this.firePropertyChange("DEPTH", oldDepth, this.getDepth());
        this.firePropertyChange("HEIGHT", oldHeight, this.getHeight());
    }

    /** Returns the width of this observer camera according to human proportions with an eyes elevation at z. */
    public getWidth(): number {
        if (this.fixedSize || this.planScale > 1) {
            return Math.fround(Math.fround(46.6) * this.planScale);
        } else {
            // Adult width is 4 times the distance between head and eyes location
            const width = Math.fround(Math.fround(this.getZ() * 4) / 14);
            return Math.fround(Math.min(Math.max(width, 20), 62.5) * this.planScale);
        }
    }

    /** Returns the depth of this observer camera according to human proportions with an eyes elevation at z. */
    public getDepth(): number {
        if (this.fixedSize || this.planScale > 1) {
            return Math.fround(Math.fround(18.6) * this.planScale);
        } else {
            // Adult depth is equal to the 2 / 5 of its width
            const depth = Math.fround(Math.fround(this.getZ() * 8) / 70);
            return Math.fround(Math.min(Math.max(depth, 8), 25) * this.planScale);
        }
    }

    /** Returns the height of this observer camera according to human proportions with an eyes elevation at z. */
    public getHeight(): number {
        if (this.fixedSize || this.planScale > 1) {
            return Math.fround(175 * this.planScale);
        } else {
            // Eyes are 14 / 15 of an adult height
            return Math.fround(Math.fround(Math.fround(this.getZ() * 15) / 14) * this.planScale);
        }
    }

    /** Returns the points of each corner of the rectangle surrounding this camera: an array of the 4 (x,y) coordinates. */
    public getPoints(): number[][] {
        const cameraPoints = [[0, 0], [0, 0], [0, 0], [0, 0]];
        const it = this.getRectangleShape().getPathIterator(null);
        for (const point of cameraPoints) {
            it.currentSegment(point);
            it.next();
        }
        return cameraPoints;
    }

    /**
     * Returns <code>true</code> if this camera intersects with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 217)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this camera contains the point at (<code>x</code>, <code>y</code>), or intersects the square of
     * <code>margin</code> around it, computed in floats as Java's (defect 103).
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (ObserverCamera.java:243, defect 491)
        y = Math.fround(y);
        margin = Math.fround(margin);
        if (margin === 0) {
            return this.getShape().contains(x, y);
        } else {
            return this.getShape().intersects(Math.fround(x - margin), Math.fround(y - margin),
                Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /** Returns the shape of this camera: the ellipse in its rectangle, or the rectangle itself above a plan scale of 1. */
    private getShape(): java.awt.Shape {
        if (this.shapeCache == null) {
            if (this.planScale <= 1) {
                // Java's Ellipse2D.Float appended to a GeneralPath through its rotated iterator (ObserverCamera.java:258-265): the float
                // points of EllipseIterator and of a Path2D.Float, which geom.js computed in doubles before the switch (defect 171)
                this.shapeCache = Path2DFloat.ellipse(this.getXLeft(), this.getYTop(), this.getWidth(), this.getDepth(), this.getRotation());
            } else {
                this.shapeCache = this.getRectangleShape();
            }
        }
        return this.shapeCache;
    }

    /** Returns the rectangle of this camera's width and depth, rotated by its yaw. */
    private getRectangleShape(): java.awt.Shape {
        if (this.rectangleShapeCache == null) {
            // Java's Rectangle2D.Float appended to a GeneralPath through its rotated iterator (ObserverCamera.java:281-288): the float sums
            // of RectIterator and the float points of a Path2D.Float, which geom.js computed in doubles before the switch (defect 170)
            this.rectangleShapeCache = Path2DFloat.rectangle(this.getXLeft(), this.getYTop(), this.getWidth(), this.getDepth(),
                this.getRotation());
        }
        return this.rectangleShapeCache;
    }

    /** Returns the abscissa of the left side of this camera before its rotation, a float difference as Java's (defect 113). */
    private getXLeft(): number {
        return Math.fround(this.getX() - Math.fround(this.getWidth() / 2));
    }

    /** Returns the ordinate of the top side of this camera before its rotation, a float difference as Java's (defect 113). */
    private getYTop(): number {
        return Math.fround(this.getY() - Math.fround(this.getDepth() / 2));
    }

    /** Returns the rotation by the yaw of this camera around its location. */
    private getRotation(): java.awt.geom.AffineTransform {
        return java.awt.geom.AffineTransform.getRotateInstance(this.getYaw(), this.getX(), this.getY());
    }

    /** Moves this camera of (<code>dx</code>, <code>dy</code>) units, its location the float sums Java stores (ObserverCamera.java:298-301, defect 286). */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (ObserverCamera.java:298, defect 332)
        dy = Math.fround(dy);
        this.setX(Math.fround(this.getX() + dx));
        this.setY(Math.fround(this.getY() + dy));
    }

    /** Returns a clone of this camera. */
    public clone(): ObserverCamera {
        return super.clone() as ObserverCamera;
    }
}
