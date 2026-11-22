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

    public constructor(id?: any, x?: any, y?: any, z?: any, yaw?: any, pitch?: any, fieldOfView?: any, time?: any, lens?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && ((typeof fieldOfView === 'number') || fieldOfView === null) && ((typeof time === 'number') || time === null) && ((typeof lens === 'number') || lens === null)) {
            let __args = arguments;
            super(id);
            if (this.name === undefined) { this.name = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.yaw === undefined) { this.yaw = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
            if (this.time === undefined) { this.time = 0; } 
            if (this.lens === undefined) { this.lens = null; } 
            if (this.lensName === undefined) { this.lensName = null; } 
            if (this.renderer === undefined) { this.renderer = null; } 
            this.x = x;
            this.y = y;
            this.z = z;
            this.yaw = yaw;
            this.pitch = pitch;
            this.fieldOfView = fieldOfView;
            this.time = time;
            this.lens = lens;
        } else if (((typeof id === 'number') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && ((typeof fieldOfView === 'number') || fieldOfView === null) && ((typeof time === 'number') || time === null) && lens === undefined) {
            let __args = arguments;
            let x: any = __args[0];
            let y: any = __args[1];
            let z: any = __args[2];
            let yaw: any = __args[3];
            let pitch: any = __args[4];
            let fieldOfView: any = __args[5];
            let time: any = __args[6];
            let lens: any = __args[7];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("camera");
                super(id);
                if (this.name === undefined) { this.name = null; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.z === undefined) { this.z = 0; } 
                if (this.yaw === undefined) { this.yaw = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
                if (this.time === undefined) { this.time = 0; } 
                if (this.lens === undefined) { this.lens = null; } 
                if (this.lensName === undefined) { this.lensName = null; } 
                if (this.renderer === undefined) { this.renderer = null; } 
                this.x = x;
                this.y = y;
                this.z = z;
                this.yaw = yaw;
                this.pitch = pitch;
                this.fieldOfView = fieldOfView;
                this.time = time;
                this.lens = lens;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.yaw === undefined) { this.yaw = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
            if (this.time === undefined) { this.time = 0; } 
            if (this.lens === undefined) { this.lens = null; } 
            if (this.lensName === undefined) { this.lensName = null; } 
            if (this.renderer === undefined) { this.renderer = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && ((typeof fieldOfView === 'number') || fieldOfView === null) && time === undefined && lens === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let time: any = Camera.midday();
                let lens: any = Camera.Lens.PINHOLE;
                super(id);
                if (this.name === undefined) { this.name = null; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.z === undefined) { this.z = 0; } 
                if (this.yaw === undefined) { this.yaw = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
                if (this.time === undefined) { this.time = 0; } 
                if (this.lens === undefined) { this.lens = null; } 
                if (this.lensName === undefined) { this.lensName = null; } 
                if (this.renderer === undefined) { this.renderer = null; } 
                this.x = x;
                this.y = y;
                this.z = z;
                this.yaw = yaw;
                this.pitch = pitch;
                this.fieldOfView = fieldOfView;
                this.time = time;
                this.lens = lens;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.yaw === undefined) { this.yaw = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
            if (this.time === undefined) { this.time = 0; } 
            if (this.lens === undefined) { this.lens = null; } 
            if (this.lensName === undefined) { this.lensName = null; } 
            if (this.renderer === undefined) { this.renderer = null; } 
        } else if (((typeof id === 'number') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof z === 'number') || z === null) && ((typeof yaw === 'number') || yaw === null) && ((typeof pitch === 'number') || pitch === null) && fieldOfView === undefined && time === undefined && lens === undefined) {
            let __args = arguments;
            let x: any = __args[0];
            let y: any = __args[1];
            let z: any = __args[2];
            let yaw: any = __args[3];
            let pitch: any = __args[4];
            let fieldOfView: any = __args[5];
            {
                let __args = arguments;
                let time: any = Camera.midday();
                let lens: any = Camera.Lens.PINHOLE;
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("camera");
                    super(id);
                    if (this.name === undefined) { this.name = null; } 
                    if (this.x === undefined) { this.x = 0; } 
                    if (this.y === undefined) { this.y = 0; } 
                    if (this.z === undefined) { this.z = 0; } 
                    if (this.yaw === undefined) { this.yaw = 0; } 
                    if (this.pitch === undefined) { this.pitch = 0; } 
                    if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
                    if (this.time === undefined) { this.time = 0; } 
                    if (this.lens === undefined) { this.lens = null; } 
                    if (this.lensName === undefined) { this.lensName = null; } 
                    if (this.renderer === undefined) { this.renderer = null; } 
                    this.x = x;
                    this.y = y;
                    this.z = z;
                    this.yaw = yaw;
                    this.pitch = pitch;
                    this.fieldOfView = fieldOfView;
                    this.time = time;
                    this.lens = lens;
                }
                if (this.name === undefined) { this.name = null; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.z === undefined) { this.z = 0; } 
                if (this.yaw === undefined) { this.yaw = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
                if (this.time === undefined) { this.time = 0; } 
                if (this.lens === undefined) { this.lens = null; } 
                if (this.lensName === undefined) { this.lensName = null; } 
                if (this.renderer === undefined) { this.renderer = null; } 
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.z === undefined) { this.z = 0; } 
            if (this.yaw === undefined) { this.yaw = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.fieldOfView === undefined) { this.fieldOfView = 0; } 
            if (this.time === undefined) { this.time = 0; } 
            if (this.lens === undefined) { this.lens = null; } 
            if (this.lensName === undefined) { this.lensName = null; } 
            if (this.renderer === undefined) { this.renderer = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the time of midday today in milliseconds since the Epoch in UTC time zone.
     * @return {number}
     * @private
     */
    static midday(): number {
        const midday: Date = new Date();
        /* set */((d, p) => d["UTC"]?d.setUTCHours(p):d.setHours(p))(midday, 12);
        /* set */((d, p) => d["UTC"]?d.setUTCMinutes(p):d.setMinutes(p))(midday, 0);
        /* set */((d, p) => d["UTC"]?d.setUTCSeconds(p):d.setSeconds(p))(midday, 0);
        /* set */((d, p) => d["UTC"]?d.setUTCMilliseconds(p):d.setMilliseconds(p))(midday, 0);
        return /* getTimeInMillis */midday.getTime();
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
        /* setTimeInMillis */utcCalendar.setTime(utcTime);
        const convertedCalendar: Date = new Date();
        /* set */((d, p) => d["UTC"]?d.setUTCFullYear(p):d.setFullYear(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCFullYear():d.getFullYear())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCMonth(p):d.setMonth(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCMonth():d.getMonth())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCDate(p):d.setDate(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCDate():d.getDate())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCHours(p):d.setHours(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCHours():d.getHours())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCMinutes(p):d.setMinutes(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCMinutes():d.getMinutes())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCSeconds(p):d.setSeconds(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCSeconds():d.getSeconds())(utcCalendar));
        /* set */((d, p) => d["UTC"]?d.setUTCMilliseconds(p):d.setMilliseconds(p))(convertedCalendar, /* get */(d => d["UTC"]?d.getUTCMilliseconds():d.getMilliseconds())(utcCalendar));
        return /* getTimeInMillis */convertedCalendar.getTime();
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
        return <Camera>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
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

