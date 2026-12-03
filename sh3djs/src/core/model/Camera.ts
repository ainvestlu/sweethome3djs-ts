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
 * Camera characteristics in home.
 * @author Emmanuel Puybaret
 */
class Camera extends HomeObject {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Camera";

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['lens', 'propertyChangeSupport'];

    private name: string | null;

    private x: number;

    private y: number;

    private z: number;

    private yaw: number;

    private pitch: number;

    private fieldOfView: number;

    private time: number;

    private lens: Camera.Lens | null;

    /** The name of the lens, what a saved home keeps, so that a lens added later reads back. */
    private lensName: string | null;

    private renderer: string | null;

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
        // Java's float parameters of the constructors (Camera.java:65-103, defect 331)
        this.x = Math.fround(this.x);
        this.y = Math.fround(this.y);
        this.z = Math.fround(this.z);
        this.yaw = Math.fround(this.yaw);
        this.pitch = Math.fround(this.pitch);
        this.fieldOfView = Math.fround(this.fieldOfView);
        this.lensName = null;
        this.renderer = null;
    }

    /**
     * Returns the time of midday today in milliseconds since the Epoch in UTC time zone (noon UTC of the current UTC date). The
     * bridge's UTC zone is a fixed offset: it never asks the browser's zone data (Intl).
     */
    private static midday(): number {
        const now = new Date();
        return TimeZone.getTimeZone("UTC").computeTime(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12, 0, 0, 0);
    }

    /** Returns the name of this camera. */
    public getName(): string | null {
        return this.name;
    }

    /** Sets the name of this camera and fires a <code>NAME</code> change when it is another one. */
    public setName(name: string | null): void {
        if (name !== this.name) {
            const oldName = this.name;
            this.name = name;
            this.firePropertyChange("NAME", oldName, name);
        }
    }

    /** Returns the yaw angle in radians of this camera. */
    public getYaw(): number {
        return this.yaw;
    }

    /** Sets the yaw angle in radians of this camera (around the vertical axis) and fires a <code>YAW</code> change. */
    public setYaw(yaw: number): void {
        yaw = Math.fround(yaw); // Java's float parameter (defect 331)
        if (yaw !== this.yaw) {
            const oldYaw = this.yaw;
            this.yaw = yaw;
            this.firePropertyChange("YAW", oldYaw, yaw);
        }
    }

    /** Returns the pitch angle in radians of this camera. */
    public getPitch(): number {
        return this.pitch;
    }

    /** Sets the pitch angle in radians of this camera (around the horizontal transverse axis) and fires a <code>PITCH</code> change. */
    public setPitch(pitch: number): void {
        pitch = Math.fround(pitch); // Java's float parameter (defect 331)
        if (pitch !== this.pitch) {
            const oldPitch = this.pitch;
            this.pitch = pitch;
            this.firePropertyChange("PITCH", oldPitch, pitch);
        }
    }

    /** Returns the field of view in radians of this camera. */
    public getFieldOfView(): number {
        return this.fieldOfView;
    }

    /** Sets the field of view in radians of this camera and fires a <code>FIELD_OF_VIEW</code> change. */
    public setFieldOfView(fieldOfView: number): void {
        fieldOfView = Math.fround(fieldOfView); // Java's float parameter (defect 331)
        if (fieldOfView !== this.fieldOfView) {
            const oldFieldOfView = this.fieldOfView;
            this.fieldOfView = fieldOfView;
            this.firePropertyChange("FIELD_OF_VIEW", oldFieldOfView, fieldOfView);
        }
    }

    /** Returns the abscissa of this camera. */
    public getX(): number {
        return this.x;
    }

    /** Sets the abscissa of this camera and fires an <code>X</code> change. */
    public setX(x: number): void {
        x = Math.fround(x); // Java's float parameter (defect 331)
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the ordinate of this camera. */
    public getY(): number {
        return this.y;
    }

    /** Sets the ordinate of this camera and fires a <code>Y</code> change. */
    public setY(y: number): void {
        y = Math.fround(y); // Java's float parameter (defect 331)
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the elevation of this camera. */
    public getZ(): number {
        return this.z;
    }

    /** Sets the elevation of this camera and fires a <code>Z</code> change. */
    public setZ(z: number): void {
        z = Math.fround(z); // Java's float parameter (defect 331)
        if (z !== this.z) {
            const oldZ = this.z;
            this.z = z;
            this.firePropertyChange("Z", oldZ, z);
        }
    }

    /** Returns the time in milliseconds since the Epoch when this camera is used. */
    public getTime(): number {
        return this.time;
    }

    /** Sets the time in milliseconds since the Epoch when this camera is used and fires a <code>TIME</code> change. */
    public setTime(time: number): void {
        if (time !== this.time) {
            const oldTime = this.time;
            this.time = time;
            this.firePropertyChange("TIME", oldTime, time);
        }
    }

    /**
     * Returns a time expressed in UTC time zone converted to the given time zone: the year, month, day, hour, minute, second and
     * millisecond of <code>utcTime</code> in the UTC zone, read as a wall time of the zone <code>timeZone</code> (an unknown id is
     * GMT; a time a daylight saving change skips moves forward by the gap, one it repeats is the later instant).
     */
    public static convertTimeToTimeZone(utcTime: number, timeZone: string): number {
        const utcCalendar = new Date(utcTime);
        // Calendar.set only records a field and the time comes from all of them, set together (defect 39)
        return TimeZone.getTimeZone(timeZone).computeTime(utcCalendar.getUTCFullYear(), utcCalendar.getUTCMonth(),
            utcCalendar.getUTCDate(), utcCalendar.getUTCHours(), utcCalendar.getUTCMinutes(), utcCalendar.getUTCSeconds(),
            utcCalendar.getUTCMilliseconds());
    }

    /** Returns the lens of this camera. */
    public getLens(): Camera.Lens | null {
        return this.lens;
    }

    /**
     * Sets the lens of this camera and fires a <code>LENS</code> change when it is another one.
     * @throws TypeError (Java's NullPointerException) if <code>lens</code> is null and the lens is not, after storing it
     */
    public setLens(lens: Camera.Lens | null): void {
        if (lens !== this.lens) {
            const oldLens = this.lens;
            this.lens = lens;
            if (lens == null) {
                // Java's this.lens.name() (defect 38)
                throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Camera$Lens.name()" because "this.lens" is null');
            }
            this.lensName = Camera.Lens[lens];
            this.firePropertyChange("LENS", oldLens, lens);
        }
    }

    /** Sets the rendering engine used to create photos and fires a <code>RENDERER</code> change when it is another one. */
    public setRenderer(renderer: string | null): void {
        if (renderer !== this.renderer) {
            const oldRenderer = this.renderer;
            this.renderer = renderer;
            this.firePropertyChange("RENDERER", oldRenderer, renderer);
        }
    }

    /** Returns the rendering engine used to create photos. */
    public getRenderer(): string | null {
        return this.renderer;
    }

    /** Sets the location and angles of this camera from the <code>camera</code> in parameter. */
    public setCamera(camera: Camera): void {
        this.setX(camera.getX());
        this.setY(camera.getY());
        this.setZ(camera.getZ());
        this.setYaw(camera.getYaw());
        this.setPitch(camera.getPitch());
        this.setFieldOfView(camera.getFieldOfView());
    }

    /** Returns a clone of this camera. */
    public clone(): Camera {
        return super.clone() as Camera;
    }
}

namespace Camera {
    /**
     * The kind of lens that can be used with a camera.
     * @author Emmanuel Puybaret
     */
    export enum Lens {
        PINHOLE, NORMAL, FISHEYE, SPHERICAL
    }
}
