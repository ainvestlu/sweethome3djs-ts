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
 * A compass used to locate where a home is located and how it's oriented towards North.
 * @author Emmanuel Puybaret
 */
class Compass extends HomeObject implements Selectable {
    public static readonly __class: string = "com.eteks.sweethome3d.model.Compass";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.model.Selectable"];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ["pointsCache", "propertyChangeSupport"];

    /**
     * The time zone of a new compass, always "UTC". Java takes the machine's zone, <code>TimeZone.getDefault()</code>
     * (<code>Compass.java:88</code>), which upstream's adapter writes as "UTC"; it stays so whatever the browser's zone, as a home
     * must not depend on the machine it is edited on (the user's answer U-2, <code>docs/REFACTOR.md</code>).
     */
    private static readonly DEFAULT_TIME_ZONE: string = "UTC";

    private x: number;

    private y: number;

    private diameter: number;

    private visible: boolean;

    private northDirection: number;

    private latitude: number;

    private longitude: number;

    /** The id of the zone Java's <code>TimeZone.getTimeZone</code> gives for the id set (defect 58). */
    private timeZone: string;

    private pointsCache: number[][] | null;

    /**
     * Creates a compass drawn at the given point. North direction is set to zero, time zone to default and the latitude and the
     * longitude of this new compass is equal to the geographic point matching the default time zone.
     * @java Compass(float,float,float)
     */
    public constructor(x: number, y: number, diameter: number);
    /**
     * Creates a compass drawn at the given point. North direction is set to zero, time zone to default and the latitude and the
     * longitude of this new compass is equal to the geographic point matching the default time zone.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java Compass(java.lang.String,float,float,float)
     */
    public constructor(id: string | null, x: number, y: number, diameter: number);
    public constructor(idOrX: string | number | null, xOrY: number, yOrDiameter: number, diameter?: number) {
        // super(...) in each branch (docs/AUDIT.md, form 2), so the fields set from no parameter are assigned after the chain:
        // TypeScript refuses field initializers there (TS2401)
        if (arguments.length === 3) {
            super(HomeObject.createId("compass"));
            this.x = idOrX as number;
            this.y = xOrY;
            this.diameter = yOrDiameter;
        } else {
            super(idOrX as string | null);
            this.x = xOrY;
            this.y = yOrDiameter;
            this.diameter = diameter as number;
        }
        // Java's float parameters of the constructors (Compass.java:71-88, defect 330)
        this.x = Math.fround(this.x);
        this.y = Math.fround(this.y);
        this.diameter = Math.fround(this.diameter);
        this.visible = true;
        this.northDirection = 0;
        this.timeZone = Compass.DEFAULT_TIME_ZONE;
        this.pointsCache = null;
        // The point of the default zone: Greenwich, the one entry of Java's table of 603 zone ids that the default zone "UTC" reads
        // (Compass.java:673, :1024, :1066; no other id is ever read, so the table is not kept: ruling AP-T5-6)
        const point = new Compass.GeographicPoint(51.466667, 0.0);
        this.latitude = Math.fround(Angles.toRadians(point.getLatitudeInDegrees())); // (float) as Compass.java:1070 casts (defect 337)
        this.longitude = Math.fround(Angles.toRadians(point.getLongitudeInDegrees())); // (float), Compass.java:1071 (defect 337)
    }

    /** Returns the abscissa of the center of this compass. */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of the center of this compass. Once this compass is updated, listeners added to this compass will receive a
     * change notification.
     */
    public setX(x: number): void {
        x = Math.fround(x); // Java's float parameter (defect 330)
        if (x !== this.x) {
            const oldX = this.x;
            this.x = x;
            this.pointsCache = null;
            this.firePropertyChange("X", oldX, x);
        }
    }

    /** Returns the ordinate of the center of this compass. */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of the center of this compass. Once this compass is updated, listeners added to this compass will receive a
     * change notification.
     */
    public setY(y: number): void {
        y = Math.fround(y); // Java's float parameter (defect 330)
        if (y !== this.y) {
            const oldY = this.y;
            this.y = y;
            this.pointsCache = null;
            this.firePropertyChange("Y", oldY, y);
        }
    }

    /** Returns the diameter of this compass. */
    public getDiameter(): number {
        return this.diameter;
    }

    /**
     * Sets the diameter of this compass. Once this compass is updated, listeners added to this compass will receive a change
     * notification.
     */
    public setDiameter(diameter: number): void {
        diameter = Math.fround(diameter); // Java's float parameter (defect 330)
        if (diameter !== this.diameter) {
            const oldDiameter = this.diameter;
            this.diameter = diameter;
            this.pointsCache = null;
            this.firePropertyChange("DIAMETER", oldDiameter, diameter);
        }
    }

    /** Returns <code>true</code> if this compass is visible. */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this compass is visible or not. Once this compass is updated, listeners added to this piece will receive a change
     * notification.
     */
    public setVisible(visible: boolean): void {
        if (visible !== this.visible) {
            this.visible = visible;
            this.firePropertyChange("VISIBLE", !visible, visible);
        }
    }

    /** Returns the North direction angle of this compass in radians. */
    public getNorthDirection(): number {
        return this.northDirection;
    }

    /**
     * Sets the North direction angle of this compass. Once this compass is updated, listeners added to this compass will receive a
     * change notification.
     */
    public setNorthDirection(northDirection: number): void {
        northDirection = Math.fround(northDirection); // Java's float parameter (defect 330)
        if (northDirection !== this.northDirection) {
            const oldNorthDirection = this.northDirection;
            this.northDirection = northDirection;
            this.pointsCache = null;
            this.firePropertyChange("NORTH_DIRECTION", oldNorthDirection, northDirection);
        }
    }

    /** Returns the latitude of this compass in radians. */
    public getLatitude(): number {
        return this.latitude;
    }

    /**
     * Sets the latitude of this compass. Once this compass is updated, listeners added to this compass will receive a change
     * notification.
     */
    public setLatitude(latitude: number): void {
        latitude = Math.fround(latitude); // Java's float parameter (defect 330)
        if (latitude !== this.latitude) {
            const oldLatitude = this.latitude;
            this.latitude = latitude;
            this.firePropertyChange("LATITUDE", oldLatitude, latitude);
        }
    }

    /** Returns the longitude of this compass in radians. */
    public getLongitude(): number {
        return this.longitude;
    }

    /**
     * Sets the longitude of the center of this compass. Once this compass is updated, listeners added to this compass will receive a
     * change notification.
     */
    public setLongitude(longitude: number): void {
        longitude = Math.fround(longitude); // Java's float parameter (defect 330)
        if (longitude !== this.longitude) {
            const oldLongitude = this.longitude;
            this.longitude = longitude;
            this.firePropertyChange("LONGITUDE", oldLongitude, longitude);
        }
    }

    /** Returns the time zone identifier of this compass (<code>java.util.TimeZone</code>). */
    public getTimeZone(): string {
        return this.timeZone;
    }

    /**
     * Sets the time zone identifier of this compass: the zone of <code>TimeZone.getTimeZone(timeZone)</code>, so an id Java does not
     * know is "GMT" and a custom one is normalised ("GMT+2" is "GMT+02:00"), while the listeners receive the id given.
     * @throws IllegalArgumentException if <code>timeZone</code> is <code>null</code>
     */
    public setTimeZone(timeZone: string | null): void {
        if (timeZone !== this.timeZone) {
            if (timeZone == null) {
                throw new IllegalArgumentError("Time zone ID can't be null");
            }
            const oldTimeZone = this.timeZone;
            this.timeZone = TimeZone.getTimeZone(timeZone).getID();
            this.firePropertyChange("TIME_ZONE", oldTimeZone, timeZone);
        }
    }

    /**
     * Returns the elevation angle of the Sun in the sky in radians at a given <code>date</code> in milliseconds since the Epoch, a float.
     * See <a href="http://en.wikipedia.org/wiki/Horizontal_coordinate_system">Sun azimuth and elevation angles</a> for more information.
     */
    public getSunElevation(date: number): number {
        return this.computeSunLocation(date)[0];
    }

    /**
     * Returns the azimuth angle of the Sun in the sky in radians at a given <code>date</code> in milliseconds since the Epoch, a float:
     * from north, clockwise, by <code>atan2</code>: a number at a pole and at the zenith too (Java's <code>acos</code> gave NaN there, defect 856).
     * See <a href="http://en.wikipedia.org/wiki/Horizontal_coordinate_system">Sun azimuth and elevation angles</a> for more information.
     */
    public getSunAzimuth(date: number): number {
        return this.computeSunLocation(date)[1];
    }

    /**
     * Returns the Sun's elevation and azimuth in the sky at a given <code>date</code>, as floats: Java's <code>updateSunLocation</code> (Compass.java:346-392, without
     * its cache: the same date always gives the same values) with its hour angle replaced by the one of Meeus's Greenwich sidereal angle (defect 856: Java's is up to 1.47 degrees off NOAA's
     * calculator, this one 0.026), Java's right ascension and declination kept. The fields of the date are read in the zone of this compass, with the proleptic Gregorian
     * calendar (Java's <code>GregorianCalendar</code> switches to the Julian calendar before 1582-10-15, a date no camera has). Java reads the zone's current raw
     * offset for every date and its offsets as <code>int</code> hours (<code>getRawOffset() / 3600000</code> and <code>DST_OFFSET / 3600000</code>, Compass.java:358-359),
     * which put the Sun of a zone with a fractional offset (India +5:30, Nepal +5:45, Newfoundland -3:30, Adelaide +9:30) 15 to 45 minutes off, 3.75 to 11.25 degrees of
     * hour angle, and that of a date under another standard offset an hour off. The port takes the offset the zone had at the date, in fractional hours
     * (<code>getRawOffset</code> plus <code>getDSTSavings</code>, which add up to it; defect 849). For a zone with whole hours, in its current rule, both give the same values.
     */
    private computeSunLocation(date: number): number[] {
        const zone = TimeZone.getTimeZone(this.timeZone);
        const wall = new Date(date + zone.getOffset(date));
        const year = wall.getUTCFullYear();
        const month = wall.getUTCMonth() + 1; // Based on 1 for January
        const day = wall.getUTCDate();
        const hour = wall.getUTCHours();
        const minute = wall.getUTCMinutes();
        const second = wall.getUTCSeconds();
        const timeZone = zone.getRawOffset(date) / 3600000;
        const savingTime = zone.getDSTSavings(date) / 3600000;

        const julianDay = Compass.computeJulianDay(year, month, day, hour, minute, second, timeZone, savingTime);
        // The Greenwich mean sidereal angle at the instant, in degrees (Meeus, Astronomical Algorithms, formula 12.4): the hour angle
        // is exact, where Java's (Compass.java:346-392) is up to 1.47 degrees off (sun accuracy, the audit's defect D3)
        const days = date / 86400000 + 2440587.5 - 2451545;
        const centuries = days / 36525;
        const siderealAngle = 280.46061837 + 360.98564736629 * days + 0.000387933 * centuries * centuries - centuries * centuries * centuries / 38710000;

        // Compute equatorial coordinates
        const g = 357.529 + 0.98560028 * julianDay;
        const q = 280.459 + 0.98564736 * julianDay;
        const l = q + 1.915 * Math.sin(Angles.toRadians(g)) + 0.020 * Math.sin(Angles.toRadians(2 * g));
        const e = 23.439 - 0.00000036 * julianDay;
        let rightAscension = Angles.toDegrees(Math.atan(Math.cos(Angles.toRadians(e)) * Math.sin(Angles.toRadians(l)) / Math.cos(Angles.toRadians(l)))) / 15;
        if (Math.cos(Angles.toRadians(l)) < 0) {
            rightAscension += 12;
        }
        if ((Math.cos(Angles.toRadians(l)) > 0) && (Math.sin(Angles.toRadians(l)) < 0)) {
            rightAscension += 24;
        }
        const declination = Math.asin(Math.sin(Angles.toRadians(e)) * Math.sin(Angles.toRadians(l)));

        const hourAngle = Angles.toRadians(siderealAngle - rightAscension * 15 + Angles.toDegrees(this.longitude));
        const elevation = Math.asin(Math.sin(declination) * Math.sin(this.latitude) + Math.cos(declination) * Math.cos(this.latitude) * Math.cos(hourAngle));
        // From north, clockwise, by atan2: no NaN at a pole or at the zenith (Java's acos gives one)
        const north = Math.sin(declination) * Math.cos(this.latitude) - Math.cos(declination) * Math.sin(this.latitude) * Math.cos(hourAngle);
        const east = -Math.cos(declination) * Math.sin(hourAngle);
        let azimuth = Math.atan2(east, north);
        if (azimuth < 0) {
            azimuth += Math.PI * 2;
        }
        return [Math.fround(elevation), Math.fround(azimuth)];
    }

    /** Returns <code>value</code> truncated toward zero, as Java's <code>(int)</code> cast of a double in range. */
    private static truncate(value: number): number {
        return value < 0 ? Math.ceil(value) : Math.floor(value);
    }

    /** Returns the Julian day of the given date and time less 2451545 (Compass.java:394-408 at bb90e71), the zone's offset (<code>timeZone + savingTime</code>, in hours) taken off. */
    private static computeJulianDay(year: number, month: number, day: number, hour: number, minute: number, second: number, timeZone: number, savingTime: number): number {
        const dayPart = day + hour / 24 + minute / 1440 + second / 86400;
        if (month === 1 || month === 2) {
            year -= 1;
            month += 12;
        }
        const a = Compass.truncate(year / 100);
        const b = 2 - a + Compass.truncate(a / 4);

        let julianDay = Compass.truncate(365.25 * (year + 4716)) + Compass.truncate(30.6001 * (month + 1)) + dayPart + b - 1524.5;
        julianDay -= (timeZone + savingTime) / 24;
        julianDay -= 2451545;
        return julianDay;
    }

    /**
     * Returns the corner points of the square that contains compass disc: its float corner (defect 115), and the points Java's
     * <code>RectIterator.currentSegment(float[])</code> gives, the size added to the corner in floats before the rotation and each
     * rotated point a float (defect 172, FloatPaths; the geom.js of the time added in doubles).
     */
    public getPoints(): number[][] {
        if (this.pointsCache == null) {
            if (this.diameter < 0) {
                // Java reads its RectIterator, done at once for a negative size: currentSegment throws (defect 174)
                throw new NoSuchElementError("rect iterator out of bounds");
            }
            const rotation = AffineTransform.getRotateInstance(this.northDirection, this.x, this.y);
            const square = FloatPaths.rectangle(this.getXLeft(), this.getYTop(), this.diameter, this.diameter, rotation);
            const points = [[0, 0], [0, 0], [0, 0], [0, 0]];
            const it = square.getPathIterator(null);
            for (const point of points) {
                it.currentSegment(point);
                it.next();
            }
            this.pointsCache = points;
        }
        return Arrays.deepCopy(this.pointsCache);
    }

    /**
     * Returns <code>true</code> if the disc of this compass intersects with the horizontal rectangle which opposite corners are at
     * points (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 216)
        const rectangle = FloatPaths.spanningRectangle(x0, y0, x1, y1);
        return this.getDisc().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if the disc of this compass contains the point at (<code>x</code>, <code>y</code>), or intersects the
     * square of <code>margin</code> around it, computed in floats as Java's (defect 102).
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        x = Math.fround(x); // Java's float parameters (Compass.java:296, defect 490)
        y = Math.fround(y);
        margin = Math.fround(margin);
        const disc = this.getDisc();
        if (margin === 0) {
            return disc.contains(x, y);
        } else {
            return disc.intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /** Returns the disc of this compass, from its float corner (defect 114). */
    private getDisc(): Ellipse2D {
        return new Ellipse2D.Float(this.getXLeft(), this.getYTop(), this.diameter, this.diameter);
    }

    /** Returns the abscissa of the left side of the disc, a float difference as Java's. */
    private getXLeft(): number {
        return Math.fround(this.x - Math.fround(this.diameter / 2));
    }

    /** Returns the ordinate of the top side of the disc, a float difference as Java's. */
    private getYTop(): number {
        return Math.fround(this.y - Math.fround(this.diameter / 2));
    }

    /** Moves this compass of (<code>dx</code>, <code>dy</code>) units, its center the float sums Java stores (Compass.java:308-311, defect 285). */
    public move(dx: number, dy: number): void {
        dx = Math.fround(dx); // Java's float parameters (Compass.java:308, defect 330)
        dy = Math.fround(dy);
        this.setX(Math.fround(this.x + dx));
        this.setY(Math.fround(this.y + dy));
    }

    /** Returns a clone of this compass. */
    public clone(): Compass {
        return super.clone() as Compass;
    }
}

namespace Compass {
    /** A geographic point used to store known points (a private class of <code>Compass</code> in Java). */
    export class GeographicPoint {
        public static readonly __class: string = "com.eteks.sweethome3d.model.Compass.GeographicPoint";

        private readonly latitudeInDegrees: number;

        private readonly longitudeInDegrees: number;

        public constructor(latitudeInDegrees: number, longitudeInDegrees: number) {
            // Java's float parameters (Compass.java:1081, docs/FORK.md, defect 559): a double that is not a float is its float
            this.latitudeInDegrees = Math.fround(latitudeInDegrees);
            this.longitudeInDegrees = Math.fround(longitudeInDegrees);
        }

        public getLatitudeInDegrees(): number {
            return this.latitudeInDegrees;
        }

        public getLongitudeInDegrees(): number {
            return this.longitudeInDegrees;
        }
    }
}
