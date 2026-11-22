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
 * Creates a camera at given location and angle.
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} yaw
 * @param {number} pitch
 * @param {number} fieldOfView
 * @class
 * @extends Camera
 * @author Emmanuel Puybaret
 */
class ObserverCamera extends Camera implements Selectable {
    /*private*/ fixedSize: boolean;

    /*private*/ planScale: number;

    /*private*/ shapeCache: java.awt.Shape;

    /*private*/ rectangleShapeCache: java.awt.Shape;

    public constructor(id?: any, x?: any, y?: any, z?: any, yaw?: any, pitch?: any, fieldOfView?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && ((typeof fieldOfView === 'number') || fieldOfView === null)) {
            let __args = arguments;
            super(id, x, y, z, yaw, pitch, fieldOfView);
            if (this.fixedSize === undefined) { this.fixedSize = false; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.rectangleShapeCache === undefined) { this.rectangleShapeCache = null; } 
            this.planScale = 1;
        } else if (((typeof id === 'number') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && fieldOfView === undefined) {
            let __args = arguments;
            let x: any = __args[0];
            let y: any = __args[1];
            let z: any = __args[2];
            let yaw: any = __args[3];
            let pitch: any = __args[4];
            let fieldOfView: any = __args[5];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("observerCamera");
                super(id, x, y, z, yaw, pitch, fieldOfView);
                if (this.fixedSize === undefined) { this.fixedSize = false; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                if (this.rectangleShapeCache === undefined) { this.rectangleShapeCache = null; } 
                this.planScale = 1;
            }
            if (this.fixedSize === undefined) { this.fixedSize = false; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            if (this.rectangleShapeCache === undefined) { this.rectangleShapeCache = null; } 
            this.planScale = 1;
        } else throw new Error('invalid overload');
    }

    /**
     * Sets whether camera size should depends on its elevation and will notify listeners
     * bound to size properties of the size change.
     * @param {boolean} fixedSize
     */
    public setFixedSize(fixedSize: boolean) {
        if (this.fixedSize !== fixedSize){
            const oldWidth: number = this.getWidth();
            const oldDepth: number = this.getDepth();
            const oldHeight: number = this.getHeight();
            this.fixedSize = fixedSize;
            this.shapeCache = null;
            this.rectangleShapeCache = null;
            this.firePropertyChange(/* name */"WIDTH", oldWidth, this.getWidth());
            this.firePropertyChange(/* name */"DEPTH", oldDepth, this.getDepth());
            this.firePropertyChange(/* name */"HEIGHT", oldHeight, this.getHeight());
        }
    }

    /**
     * Returns <code>true</code> if the camera size doesn't change according to its elevation.
     * @return {boolean}
     */
    public isFixedSize(): boolean {
        return this.fixedSize;
    }

    /**
     * Sets the scale used to paint this camera and will notify listeners
     * bound to size properties of the size change.
     * @param {number} scale
     */
    public setPlanScale(scale: number) {
        if (this.planScale !== scale){
            const oldWidth: number = this.getWidth();
            const oldDepth: number = this.getDepth();
            const oldHeight: number = this.getHeight();
            this.planScale = scale;
            this.shapeCache = null;
            this.rectangleShapeCache = null;
            this.firePropertyChange(/* name */"WIDTH", oldWidth, this.getWidth());
            this.firePropertyChange(/* name */"DEPTH", oldDepth, this.getDepth());
            this.firePropertyChange(/* name */"HEIGHT", oldHeight, this.getHeight());
        }
    }

    /**
     * Returns the scale used to paint this camera in the plan.
     * @return {number}
     */
    public getPlanScale(): number {
        return this.planScale;
    }

    /**
     * Sets the yaw angle in radians of this camera.
     * @param {number} yaw
     */
    public setYaw(yaw: number) {
        super.setYaw(yaw);
        this.shapeCache = null;
        this.rectangleShapeCache = null;
    }

    /**
     * Sets the abscissa of this camera.
     * @param {number} x
     */
    public setX(x: number) {
        super.setX(x);
        this.shapeCache = null;
        this.rectangleShapeCache = null;
    }

    /**
     * Sets the ordinate of this camera.
     * @param {number} y
     */
    public setY(y: number) {
        super.setY(y);
        this.shapeCache = null;
        this.rectangleShapeCache = null;
    }

    /**
     * Sets the elevation of this camera.
     * @param {number} z
     */
    public setZ(z: number) {
        const oldWidth: number = this.getWidth();
        const oldDepth: number = this.getDepth();
        const oldHeight: number = this.getHeight();
        super.setZ(z);
        this.shapeCache = null;
        this.rectangleShapeCache = null;
        this.firePropertyChange(/* name */"WIDTH", oldWidth, this.getWidth());
        this.firePropertyChange(/* name */"DEPTH", oldDepth, this.getDepth());
        this.firePropertyChange(/* name */"HEIGHT", oldHeight, this.getHeight());
    }

    /**
     * Returns the width of this observer camera according to
     * human proportions with an eyes elevation at z.
     * @return {number}
     */
    public getWidth(): number {
        if (this.fixedSize || this.planScale > 1){
            return 46.6 * this.planScale;
        } else {
            const width: number = this.getZ() * 4 / 14;
            return Math.min(Math.max(width, 20), 62.5) * this.planScale;
        }
    }

    /**
     * Returns the depth of this observer camera according to
     * human proportions with an eyes elevation at z.
     * @return {number}
     */
    public getDepth(): number {
        if (this.fixedSize || this.planScale > 1){
            return 18.6 * this.planScale;
        } else {
            const depth: number = this.getZ() * 8 / 70;
            return Math.min(Math.max(depth, 8), 25) * this.planScale;
        }
    }

    /**
     * Returns the height of this observer camera according to
     * human proportions with an eyes elevation at z.
     * @return {number}
     */
    public getHeight(): number {
        if (this.fixedSize || this.planScale > 1){
            return 175.0 * this.planScale;
        } else {
            return this.getZ() * 15 / 14 * this.planScale;
        }
    }

    /**
     * Returns the points of each corner of the rectangle surrounding this camera.
     * @return {float[][]} an array of the 4 (x,y) coordinates of the camera corners.
     */
    public getPoints(): number[][] {
        const cameraPoints: number[][] = <any> (function(dims) { let allocate = function(dims) { if (dims.length === 0) { return 0; } else { let array = []; for(let i = 0; i < dims[0]; i++) { array.push(allocate(dims.slice(1))); } return array; }}; return allocate(dims);})([4, 2]);
        const it: java.awt.geom.PathIterator = this.getRectangleShape().getPathIterator(null);
        for(let i: number = 0; i < cameraPoints.length; i++) {{
            it.currentSegment(cameraPoints[i]);
            it.next();
        };}
        return cameraPoints;
    }

    /**
     * Returns <code>true</code> if this camera intersects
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
     * Returns <code>true</code> if this camera contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        if (margin === 0){
            return this.getShape().contains(x, y);
        } else {
            return this.getShape().intersects(x - margin, y - margin, 2 * margin, 2 * margin);
        }
    }

    /**
     * Returns the ellipse shape matching this camera.
     * @return {Object}
     * @private
     */
    getShape(): java.awt.Shape {
        if (this.shapeCache == null){
            if (this.planScale <= 1){
                const cameraEllipse: java.awt.geom.Ellipse2D = new java.awt.geom.Ellipse2D.Float(this.getX() - this.getWidth() / 2, this.getY() - this.getDepth() / 2, this.getWidth(), this.getDepth());
                const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(this.getYaw(), this.getX(), this.getY());
                const it: java.awt.geom.PathIterator = cameraEllipse.getPathIterator(rotation);
                const pieceShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
                pieceShape.append(it, false);
                this.shapeCache = pieceShape;
            } else {
                this.shapeCache = this.getRectangleShape();
            }
        }
        return this.shapeCache;
    }

    /**
     * Returns the rectangle shape matching this camera.
     * @return {Object}
     * @private
     */
    getRectangleShape(): java.awt.Shape {
        if (this.rectangleShapeCache == null){
            const cameraRectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(this.getX() - this.getWidth() / 2, this.getY() - this.getDepth() / 2, this.getWidth(), this.getDepth());
            const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(this.getYaw(), this.getX(), this.getY());
            const it: java.awt.geom.PathIterator = cameraRectangle.getPathIterator(rotation);
            const cameraRectangleShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            cameraRectangleShape.append(it, false);
            this.rectangleShapeCache = cameraRectangleShape;
        }
        return this.rectangleShapeCache;
    }

    /**
     * Moves this camera of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setX(this.getX() + dx);
        this.setY(this.getY() + dy);
    }

    /**
     * Returns a clone of this camera.
     * @return {ObserverCamera}
     */
    public clone(): ObserverCamera {
        return <ObserverCamera>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
    }
}
ObserverCamera["__class"] = "com.eteks.sweethome3d.model.ObserverCamera";
ObserverCamera["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable"];

ObserverCamera['__transients'] = ['planScale', 'shapeCache', 'rectangleShapeCache', 'lens', 'propertyChangeSupport'];

