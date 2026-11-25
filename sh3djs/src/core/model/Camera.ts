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
 * Creates a camera at given location and angles.
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {number} yaw
 * @param {number} pitch
 * @param {number} fieldOfView
 * @param {number} time
 * @param {Camera.Lens} lens
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Camera extends HomeObject {
    /*private*/ name: string;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ z: number;

    /*private*/ yaw: number;

    /*private*/ pitch: number;

    /*private*/ fieldOfView: number;

    /*private*/ time: number;

    /*private*/ lens: Camera.Lens;

    /*private*/ lensName: string;

    /*private*/ renderer: string;

    /**
     * Creates a camera at given location and angles at midday and using a pinhole lens.
     * @java Camera(float,float,float,float,float,float)
     */
    public constructor(x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number);
    /**
     * Creates a camera at given location and angles at midday and using a pinhole lens.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Camera(java.lang.String,float,float,float,float,float,float)
     */
    public constructor(id: string | null, x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number);
    /**
     * Creates a camera at given location and angles.
     * @java Camera(float,float,float,float,float,float,long,com.eteks.sweethome3d.model.Camera.Lens)
     */
    public constructor(x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number, time: number,
                       lens: Camera.Lens | null);
    /**
     * Creates a camera at given location and angles.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Camera(java.lang.String,float,float,float,float,float,float,long,com.eteks.sweethome3d.model.Camera.Lens)
     */
    public constructor(id: string | null, x: number, y: number, z: number, yaw: number, pitch: number, fieldOfView: number,
                       time: number, lens: Camera.Lens | null);
    public constructor(idOrX: string | number | null, xOrY: number, yOrZ: number, zOrYaw: number, yawOrPitch: number,
                       pitchOrFieldOfView: number, fieldOfViewOrTime?: number, timeOrLens?: number | null, lens?: Camera.Lens | null) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 6) {
            super(HomeObject.createId("camera"));
            this.name = null;
            this.x = idOrX as number;
            this.y = xOrY;
            this.z = yOrZ;
            this.yaw = zOrYaw;
            this.pitch = yawOrPitch;
            this.fieldOfView = pitchOrFieldOfView;
            this.time = Camera.midday();
            this.lens = Camera.Lens.PINHOLE;
        } else if (arguments.length === 7) {
            super(idOrX as string | null);
            this.name = null;
            this.x = xOrY;
            this.y = yOrZ;
            this.z = zOrYaw;
            this.yaw = yawOrPitch;
            this.pitch = pitchOrFieldOfView;
            this.fieldOfView = fieldOfViewOrTime as number;
            this.time = Camera.midday();
            this.lens = Camera.Lens.PINHOLE;
        } else if (arguments.length === 8) {
            super(HomeObject.createId("camera"));
            this.name = null;
            this.x = idOrX as number;
            this.y = xOrY;
            this.z = yOrZ;
            this.yaw = zOrYaw;
            this.pitch = yawOrPitch;
            this.fieldOfView = pitchOrFieldOfView;
            this.time = fieldOfViewOrTime as number;
            this.lens = timeOrLens as Camera.Lens | null;
        } else {
            super(idOrX as string | null);
            this.name = null;
            this.x = xOrY;
            this.y = yOrZ;
            this.z = zOrYaw;
            this.yaw = yawOrPitch;
            this.pitch = pitchOrFieldOfView;
            this.fieldOfView = fieldOfViewOrTime as number;
            this.time = timeOrLens as number;
            this.lens = lens as Camera.Lens | null;
        }
        this.lensName = null;
        this.renderer = null;
    }

    /**
     * Returns the time of midday today in milliseconds since the Epoch in UTC time zone.
     * @return {number}
     * @private
     */
    static midday(): number {
        const midday: Date = new Date();
        midday.setHours(12);
        midday.setMinutes(0);
        midday.setSeconds(0);
        midday.setMilliseconds(0);
        return midday.getTime();
    }

    /**
     * Returns the name of this camera.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this camera and notifies listeners of this change.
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
     * Returns the yaw angle in radians of this camera.
     * @return {number}
     */
    public getYaw(): number {
        return this.yaw;
    }

    /**
     * Sets the yaw angle in radians of this camera and notifies listeners of this change.
     * Yaw axis is vertical axis.
     * @param {number} yaw
     */
    public setYaw(yaw: number) {
        if (yaw !== this.yaw){
            const oldYaw: number = this.yaw;
            this.yaw = yaw;
            this.firePropertyChange(/* name */"YAW", oldYaw, yaw);
        }
    }

    /**
     * Returns the pitch angle in radians of this camera.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the pitch angle in radians of this camera and notifies listeners of this change.
     * Pitch axis is horizontal transverse axis.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (pitch !== this.pitch){
            const oldPitch: number = this.pitch;
            this.pitch = pitch;
            this.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
        }
    }

    /**
     * Returns the field of view in radians of this camera.
     * @return {number}
     */
    public getFieldOfView(): number {
        return this.fieldOfView;
    }

    /**
     * Sets the field of view in radians of this camera and notifies listeners of this change.
     * @param {number} fieldOfView
     */
    public setFieldOfView(fieldOfView: number) {
        if (fieldOfView !== this.fieldOfView){
            const oldFieldOfView: number = this.fieldOfView;
            this.fieldOfView = fieldOfView;
            this.firePropertyChange(/* name */"FIELD_OF_VIEW", oldFieldOfView, fieldOfView);
        }
    }

    /**
     * Returns the abscissa of this camera.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of this camera and notifies listeners of this change.
     * @param {number} x
     */
    public setX(x: number) {
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the ordinate of this camera.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of this camera and notifies listeners of this change.
     * @param {number} y
     */
    public setY(y: number) {
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the elevation of this camera.
     * @return {number}
     */
    public getZ(): number {
        return this.z;
    }

    /**
     * Sets the elevation of this camera and notifies listeners of this change.
     * @param {number} z
     */
    public setZ(z: number) {
        if (z !== this.z){
            const oldZ: number = this.z;
            this.z = z;
            this.firePropertyChange(/* name */"Z", oldZ, z);
        }
    }

    /**
     * Returns the time in milliseconds when this camera is used.
     * @return {number} a time in milliseconds since the Epoch in UTC time zone
     */
    public getTime(): number {
        return this.time;
    }

    /**
     * Sets the use time in milliseconds since the Epoch in UTC time zone,
     * and notifies listeners of this change.
     * @param {number} time
     */
    public setTime(time: number) {
        if (this.time !== time){
            const oldTime: number = this.time;
            this.time = time;
            this.firePropertyChange(/* name */"TIME", oldTime, time);
        }
    }

    /**
     * Returns a time expressed in UTC time zone converted to the given time zone.
     * @param {number} utcTime
     * @param {string} timeZone
     * @return {number}
     */
    public static convertTimeToTimeZone(utcTime: number, timeZone: string): number {
        const utcCalendar: Date = new Date();
        utcCalendar.setTime(utcTime);
        const convertedCalendar: Date = new Date();
        // Calendar.set only records a field and the time comes from all of them: set together, today's day cannot move the month
        // (defect 39)
        convertedCalendar.setFullYear(utcCalendar.getFullYear(), utcCalendar.getMonth(), utcCalendar.getDate());
        convertedCalendar.setHours(utcCalendar.getHours(), utcCalendar.getMinutes(), utcCalendar.getSeconds(),
            utcCalendar.getMilliseconds());
        return convertedCalendar.getTime();
    }

    /**
     * Returns the lens of this camera.
     * @return {Camera.Lens}
     */
    public getLens(): Camera.Lens {
        return this.lens;
    }

    /**
     * Sets the lens of this camera and notifies listeners of this change.
     * @param {Camera.Lens} lens
     */
    public setLens(lens: Camera.Lens) {
        if (lens !== this.lens){
            const oldLens: Camera.Lens = this.lens;
            this.lens = lens;
            if (lens == null) {
                // Java's this.lens.name() (defect 38)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Camera$Lens.name()" because "this.lens" is null');
            }
            this.lensName = /* Enum.name */Camera.Lens[this.lens];
            this.firePropertyChange(/* name */"LENS", oldLens, lens);
        }
    }

    /**
     * Sets the rendering engine used to create photos.
     * @param {string} renderer
     */
    public setRenderer(renderer: string) {
        if (renderer !== this.renderer && (renderer == null || !(renderer === this.renderer))){
            const oldRenderer: string = this.renderer;
            this.renderer = renderer;
            this.firePropertyChange(/* name */"RENDERER", oldRenderer, renderer);
        }
    }

    /**
     * Returns the rendering engine used to create photos.
     * @return {string}
     */
    public getRenderer(): string {
        return this.renderer;
    }

    /**
     * Sets the location and angles of this camera from the <code>camera</code> in parameter.
     * @param {Camera} camera
     */
    public setCamera(camera: Camera) {
        this.setX(camera.getX());
        this.setY(camera.getY());
        this.setZ(camera.getZ());
        this.setYaw(camera.getYaw());
        this.setPitch(camera.getPitch());
        this.setFieldOfView(camera.getFieldOfView());
    }

    /**
     * Returns a clone of this camera.
     * @return {Camera}
     */
    public clone(): Camera {
        return super.clone() as Camera;
    }
}
Camera["__class"] = "com.eteks.sweethome3d.model.Camera";


namespace Camera {

    /**
     * The kind of lens that can be used with a camera.
     * @author Emmanuel Puybaret
     * @enum
     * @property {Camera.Lens} PINHOLE
     * @property {Camera.Lens} NORMAL
     * @property {Camera.Lens} FISHEYE
     * @property {Camera.Lens} SPHERICAL
     * @class
     */
    export enum Lens {
        PINHOLE, NORMAL, FISHEYE, SPHERICAL
    }
}
Camera['__transients'] = ['lens', 'propertyChangeSupport'];

