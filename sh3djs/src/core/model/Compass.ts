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

    public static __interfaces: string[];

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['pointsCache', 'propertyChangeSupport'];

    /**
     * The time zone of a new compass, always "UTC". Java takes the machine's zone, <code>TimeZone.getDefault()</code>
     * (<code>Compass.java:88</code>), which upstream's adapter writes as "UTC"; it stays so whatever the browser's zone, as a home
     * must not depend on the machine it is edited on (the user's answer U-2, <code>docs/REFACTOR.md</code>).
     */
    private static readonly DEFAULT_TIME_ZONE: string = "UTC";

    /**
     * The geographic point of each time zone id, built for the first compass and then kept: Java holds it in a
     * <code>WeakReference</code> because it only serves to make a new compass; nothing in the JS edition clears it (ruling PR-4,
     * <code>docs/REFACTOR.md</code>).
     */
    private static timeZoneGeographicPoints: { [timeZoneId: string]: Compass.GeographicPoint } | null = null;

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
        // The point of the default zone, which the table holds (Compass.java:1024): Java's fallback to "Etc/GMT"
        // (Compass.java:1066-1069), for a default zone missing from the table, cannot happen
        const point = Compass.getTimeZoneGeographicPoints()[Compass.DEFAULT_TIME_ZONE];
        this.latitude = Math.fround(Math.toRadians(point.getLatitudeInDegrees())); // (float) as Compass.java:1070 casts (defect 337)
        this.longitude = Math.fround(Math.toRadians(point.getLongitudeInDegrees())); // (float), Compass.java:1071 (defect 337)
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
                throw new IllegalArgumentException("Time zone ID can't be null");
            }
            const oldTimeZone = this.timeZone;
            this.timeZone = TimeZone.getTimeZone(timeZone).getID();
            this.firePropertyChange("TIME_ZONE", oldTimeZone, timeZone);
        }
    }

    /**
     * Returns the corner points of the square that contains compass disc: its float corner (defect 115), and the points Java's
     * <code>RectIterator.currentSegment(float[])</code> gives, the size added to the corner in floats before the rotation and each
     * rotated point a float (defect 172, the bridge Path2DFloat; geom.js's iterator adds in doubles).
     */
    public getPoints(): number[][] {
        if (this.pointsCache === null) {
            if (Math.fround(this.diameter) < 0) {
                // Java reads its RectIterator, done at once for a negative size: currentSegment throws (defect 174)
                throw new NoSuchElementException("rect iterator out of bounds");
            }
            const rotation = java.awt.geom.AffineTransform.getRotateInstance(this.northDirection, this.x, this.y);
            const square = Path2DFloat.rectangle(this.getXLeft(), this.getYTop(), this.diameter, this.diameter, rotation);
            const points = [[0, 0], [0, 0], [0, 0], [0, 0]];
            const it = square.getPathIterator(null);
            for (const point of points) {
                it.currentSegment(point);
                it.next();
            }
            this.pointsCache = points;
        }
        return this.pointsCache.map((point) => point.slice(0));
    }

    /**
     * Returns <code>true</code> if the disc of this compass intersects with the horizontal rectangle which opposite corners are at
     * points (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        // the rectangle Java stores in floats (defect 216)
        const rectangle = Path2DFloat.spanningRectangle(x0, y0, x1, y1);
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
    private getDisc(): java.awt.geom.Ellipse2D {
        return new java.awt.geom.Ellipse2D.Float(this.getXLeft(), this.getYTop(), this.diameter, this.diameter);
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

    /** Returns the geographic points of the time zone ids, built at the first call. */
    private static getTimeZoneGeographicPoints(): { [timeZoneId: string]: Compass.GeographicPoint } {
        if (Compass.timeZoneGeographicPoints === null) {
            Compass.timeZoneGeographicPoints = Compass.createTimeZoneGeographicPoints();
        }
        return Compass.timeZoneGeographicPoints;
    }

    /**
     * Returns the default geographic points of the Java 6 time zone ids, from free data provided by MaxMind WorldCities and Postal Code
     * Databases at http://www.maxmind.com/app/worldcities and from Wikipedia (<code>Compass.java:427-1060</code>, in the same order).
     */
    private static createTimeZoneGeographicPoints(): { [timeZoneId: string]: Compass.GeographicPoint } {
        const points: { [timeZoneId: string]: Compass.GeographicPoint } = {};
        const apia = new Compass.GeographicPoint(-13.833333, -171.73334);
        points["Etc/GMT+11"] = apia;
        points["Pacific/Apia"] = apia;
        points["Pacific/Midway"] = new Compass.GeographicPoint(28.2, -177.35);
        points["Pacific/Niue"] = new Compass.GeographicPoint(-19.055, -169.92);
        points["Pacific/Pago_Pago"] = new Compass.GeographicPoint(-14.278055, -170.7025);
        points["Pacific/Samoa"] = apia;
        points["US/Samoa"] = apia;
        points["America/Adak"] = new Compass.GeographicPoint(51.88, -176.65805);
        points["America/Atka"] = new Compass.GeographicPoint(52.19611, -174.20056);
        const honolulu = new Compass.GeographicPoint(21.306944, -157.85834);
        points["Etc/GMT+10"] = honolulu;
        points["Pacific/Fakaofo"] = new Compass.GeographicPoint(-9.3653, -171.215);
        points["Pacific/Honolulu"] = honolulu;
        points["Pacific/Johnston"] = new Compass.GeographicPoint(16.75, -169.517);
        points["Pacific/Rarotonga"] = new Compass.GeographicPoint(-21.233, -159.783);
        points["Pacific/Tahiti"] = new Compass.GeographicPoint(-17.533333, -149.56667);
        points["SystemV/HST10"] = honolulu;
        points["US/Aleutian"] = new Compass.GeographicPoint(54.817, 164.033);
        points["US/Hawaii"] = honolulu;
        points["Pacific/Marquesas"] = new Compass.GeographicPoint(-9.45, -139.38);
        const anchorage = new Compass.GeographicPoint(61.218056, -149.90028);
        points["America/Anchorage"] = anchorage;
        points["America/Juneau"] = new Compass.GeographicPoint(58.301945, -134.41972);
        points["America/Nome"] = new Compass.GeographicPoint(64.501114, -165.40639);
        points["America/Yakutat"] = new Compass.GeographicPoint(59.546944, -139.72722);
        points["Etc/GMT+9"] = anchorage;
        points["Pacific/Gambier"] = new Compass.GeographicPoint(-23.1178, -134.97);
        points["SystemV/YST9"] = anchorage;
        points["SystemV/YST9YDT"] = anchorage;
        points["US/Alaska"] = anchorage;
        points["America/Dawson"] = new Compass.GeographicPoint(64.066666, -139.41667);
        points["America/Ensenada"] = new Compass.GeographicPoint(31.866667, -116.61667);
        const losAngeles = new Compass.GeographicPoint(34.052223, -118.242775);
        points["America/Los_Angeles"] = losAngeles;
        points["America/Santa_Isabel"] = new Compass.GeographicPoint(28.383333, -113.35);
        points["America/Tijuana"] = new Compass.GeographicPoint(32.533333, -117.01667);
        points["America/Vancouver"] = new Compass.GeographicPoint(49.25, -123.13333);
        points["America/Whitehorse"] = new Compass.GeographicPoint(60.716667, -135.05);
        points["Canada/Pacific"] = new Compass.GeographicPoint(49.25, -123.13333);
        points["Canada/Yukon"] = new Compass.GeographicPoint(60.716667, -135.05);
        points["Etc/GMT+8"] = losAngeles;
        points["Mexico/BajaNorte"] = new Compass.GeographicPoint(32.533333, -117.01667);
        points["Pacific/Pitcairn"] = new Compass.GeographicPoint(-25.0667, -130.1);
        points["SystemV/PST8"] = losAngeles;
        points["SystemV/PST8PDT"] = losAngeles;
        points["US/Pacific"] = losAngeles;
        points["US/Pacific-New"] = losAngeles;
        points["America/Boise"] = new Compass.GeographicPoint(43.61361, -116.2025);
        points["America/Cambridge_Bay"] = new Compass.GeographicPoint(69.11667, -105.03333);
        points["America/Chihuahua"] = new Compass.GeographicPoint(28.633333, -106.083336);
        points["America/Dawson_Creek"] = new Compass.GeographicPoint(55.766666, -120.23333);
        const denver = new Compass.GeographicPoint(39.739166, -104.98417);
        points["America/Denver"] = denver;
        points["America/Edmonton"] = new Compass.GeographicPoint(53.55, -113.5);
        points["America/Hermosillo"] = new Compass.GeographicPoint(29.066668, -110.96667);
        points["America/Inuvik"] = new Compass.GeographicPoint(68.35, -133.7);
        points["America/Mazatlan"] = new Compass.GeographicPoint(23.216667, -106.416664);
        points["America/Ojinaga"] = new Compass.GeographicPoint(29.566668, -104.416664);
        points["America/Phoenix"] = new Compass.GeographicPoint(33.448334, -112.07333);
        points["America/Shiprock"] = new Compass.GeographicPoint(36.785557, -108.686386);
        points["America/Yellowknife"] = new Compass.GeographicPoint(62.45, -114.35);
        points["Canada/Mountain"] = new Compass.GeographicPoint(53.55, -113.5);
        points["Etc/GMT+7"] = denver;
        points["Mexico/BajaSur"] = new Compass.GeographicPoint(32.567, -116.633);
        points["SystemV/MST7"] = denver;
        points["SystemV/MST7MDT"] = denver;
        points["US/Arizona"] = new Compass.GeographicPoint(33.448334, -112.07333);
        points["US/Mountain"] = denver;
        points["America/Belize"] = new Compass.GeographicPoint(17.483334, -88.183334);
        points["America/Cancun"] = new Compass.GeographicPoint(21.166668, -86.833336);
        const chicago = new Compass.GeographicPoint(41.85, -87.65);
        points["America/Chicago"] = chicago;
        points["America/Costa_Rica"] = new Compass.GeographicPoint(9.933333, -84.083336);
        points["America/El_Salvador"] = new Compass.GeographicPoint(13.7086115, -89.20306);
        points["America/Guatemala"] = new Compass.GeographicPoint(14.621111, -90.52695);
        points["America/Knox_IN"] = new Compass.GeographicPoint(41.295834, -86.625);
        points["America/Managua"] = new Compass.GeographicPoint(12.150833, -86.26833);
        points["America/Matamoros"] = new Compass.GeographicPoint(25.883333, -97.5);
        points["America/Menominee"] = new Compass.GeographicPoint(45.107777, -87.61417);
        points["America/Merida"] = new Compass.GeographicPoint(20.966667, -89.61667);
        points["America/Mexico_City"] = new Compass.GeographicPoint(19.434168, -99.13861);
        points["America/Monterrey"] = new Compass.GeographicPoint(25.666668, -100.316666);
        points["America/Rainy_River"] = new Compass.GeographicPoint(48.716667, -94.566666);
        points["America/Rankin_Inlet"] = new Compass.GeographicPoint(62.816666, -92.083336);
        points["America/Regina"] = new Compass.GeographicPoint(50.45, -104.61667);
        points["America/Swift_Current"] = new Compass.GeographicPoint(50.283333, -107.76667);
        points["America/Tegucigalpa"] = new Compass.GeographicPoint(14.1, -87.21667);
        points["America/Winnipeg"] = new Compass.GeographicPoint(49.88333, -97.166664);
        points["Canada/Central"] = new Compass.GeographicPoint(50.45, -104.61667);
        points["Canada/East-Saskatchewan"] = new Compass.GeographicPoint(51.216667, -102.46667);
        points["Canada/Saskatchewan"] = new Compass.GeographicPoint(50.45, -104.61667);
        points["Chile/EasterIsland"] = new Compass.GeographicPoint(-27.15, -109.425);
        points["Etc/GMT+6"] = chicago;
        points["Mexico/General"] = new Compass.GeographicPoint(19.434168, -99.13861);
        points["Pacific/Easter"] = new Compass.GeographicPoint(-27.15, -109.425);
        points["Pacific/Galapagos"] = new Compass.GeographicPoint(-0.667, -90.55);
        points["SystemV/CST6"] = chicago;
        points["SystemV/CST6CDT"] = chicago;
        points["US/Central"] = chicago;
        points["US/Indiana-Starke"] = new Compass.GeographicPoint(41.295834, -86.625);
        points["America/Atikokan"] = new Compass.GeographicPoint(48.75, -91.61667);
        points["America/Bogota"] = new Compass.GeographicPoint(4.6, -74.083336);
        points["America/Cayman"] = new Compass.GeographicPoint(19.3, -81.38333);
        points["America/Coral_Harbour"] = new Compass.GeographicPoint(64.13333, -83.166664);
        points["America/Detroit"] = new Compass.GeographicPoint(42.33139, -83.04583);
        points["America/Fort_Wayne"] = new Compass.GeographicPoint(41.130554, -85.12889);
        points["America/Grand_Turk"] = new Compass.GeographicPoint(21.466667, -71.13333);
        points["America/Guayaquil"] = new Compass.GeographicPoint(-2.1666667, -79.9);
        points["America/Havana"] = new Compass.GeographicPoint(23.131945, -82.36417);
        points["America/Indianapolis"] = new Compass.GeographicPoint(39.768333, -86.15806);
        points["America/Iqaluit"] = new Compass.GeographicPoint(63.733334, -68.5);
        points["America/Jamaica"] = new Compass.GeographicPoint(18.0, -76.8);
        points["America/Lima"] = new Compass.GeographicPoint(-12.05, -77.05);
        points["America/Louisville"] = new Compass.GeographicPoint(38.254166, -85.759445);
        points["America/Montreal"] = new Compass.GeographicPoint(45.5, -73.583336);
        points["America/Nassau"] = new Compass.GeographicPoint(25.083334, -77.35);
        const newYork = new Compass.GeographicPoint(40.71417, -74.006386);
        points["America/New_York"] = newYork;
        points["America/Nipigon"] = new Compass.GeographicPoint(49.016666, -88.25);
        points["America/Panama"] = new Compass.GeographicPoint(8.966667, -79.53333);
        points["America/Pangnirtung"] = new Compass.GeographicPoint(66.13333, -65.75);
        points["America/Port-au-Prince"] = new Compass.GeographicPoint(18.539167, -72.335);
        points["America/Resolute"] = new Compass.GeographicPoint(74.683334, -94.9);
        points["America/Thunder_Bay"] = new Compass.GeographicPoint(48.4, -89.23333);
        points["America/Toronto"] = new Compass.GeographicPoint(43.666668, -79.416664);
        points["Canada/Eastern"] = new Compass.GeographicPoint(43.666668, -79.416664);
        points["Etc/GMT+5"] = newYork;
        points["SystemV/EST5"] = newYork;
        points["SystemV/EST5EDT"] = newYork;
        points["US/East-Indiana"] = new Compass.GeographicPoint(36.8381, -84.85);
        points["US/Eastern"] = newYork;
        points["US/Michigan"] = new Compass.GeographicPoint(42.33139, -83.04583);
        points["America/Caracas"] = new Compass.GeographicPoint(10.5, -66.916664);
        points["America/Anguilla"] = new Compass.GeographicPoint(18.216667, -63.05);
        points["America/Antigua"] = new Compass.GeographicPoint(17.116667, -61.85);
        points["America/Aruba"] = new Compass.GeographicPoint(10.541111, -72.9175);
        points["America/Asuncion"] = new Compass.GeographicPoint(-25.266666, -57.666668);
        points["America/Barbados"] = new Compass.GeographicPoint(13.1, -59.616665);
        points["America/Blanc-Sablon"] = new Compass.GeographicPoint(51.433334, -57.11667);
        points["America/Boa_Vista"] = new Compass.GeographicPoint(2.8166666, -60.666668);
        points["America/Campo_Grande"] = new Compass.GeographicPoint(-20.45, -54.616665);
        points["America/Cuiaba"] = new Compass.GeographicPoint(-15.583333, -56.083332);
        points["America/Curacao"] = new Compass.GeographicPoint(12.1167, -68.933);
        points["America/Dominica"] = new Compass.GeographicPoint(15.3, -61.4);
        points["America/Eirunepe"] = new Compass.GeographicPoint(-6.6666665, -69.86667);
        points["America/Glace_Bay"] = new Compass.GeographicPoint(46.2, -59.966667);
        points["America/Goose_Bay"] = new Compass.GeographicPoint(53.333332, -60.416668);
        points["America/Grenada"] = new Compass.GeographicPoint(12.05, -61.75);
        points["America/Guadeloupe"] = new Compass.GeographicPoint(16.233334, -61.516666);
        points["America/Guyana"] = new Compass.GeographicPoint(6.8, -58.166668);
        points["America/Halifax"] = new Compass.GeographicPoint(44.65, -63.6);
        points["America/La_Paz"] = new Compass.GeographicPoint(-16.5, -68.15);
        points["America/Manaus"] = new Compass.GeographicPoint(-3.1133332, -60.025276);
        points["America/Marigot"] = new Compass.GeographicPoint(18.073, 63.0844);
        points["America/Martinique"] = new Compass.GeographicPoint(14.6, -61.083332);
        points["America/Moncton"] = new Compass.GeographicPoint(46.083332, -64.76667);
        points["America/Montserrat"] = new Compass.GeographicPoint(16.7, -62.216667);
        points["America/Port_of_Spain"] = new Compass.GeographicPoint(10.65, -61.516666);
        points["America/Porto_Acre"] = new Compass.GeographicPoint(-9.587778, -67.53555);
        points["America/Porto_Velho"] = new Compass.GeographicPoint(-8.766666, -63.9);
        points["America/Puerto_Rico"] = new Compass.GeographicPoint(18.467, 66.117);
        points["America/Rio_Branco"] = new Compass.GeographicPoint(-9.966667, -67.8);
        const santiago = new Compass.GeographicPoint(-33.45, -70.666664);
        points["America/Santiago"] = santiago;
        points["America/Santo_Domingo"] = new Compass.GeographicPoint(18.466667, -69.9);
        points["America/St_Barthelemy"] = new Compass.GeographicPoint(17.8978, -62.851);
        points["America/St_Kitts"] = new Compass.GeographicPoint(17.3, -62.733);
        points["America/St_Lucia"] = new Compass.GeographicPoint(14.0167, -60.9833);
        points["America/St_Thomas"] = new Compass.GeographicPoint(18.3333, -64.9167);
        points["America/St_Vincent"] = new Compass.GeographicPoint(13.1667, -61.2333);
        points["America/Thule"] = new Compass.GeographicPoint(-54.27667, -36.511665);
        points["America/Tortola"] = new Compass.GeographicPoint(18.416666, -64.61667);
        points["America/Virgin"] = new Compass.GeographicPoint(18.34389, -64.931114);
        points["Antarctica/Palmer"] = new Compass.GeographicPoint(-64.25, -62.833);
        points["Atlantic/Bermuda"] = new Compass.GeographicPoint(32.294167, -64.78389);
        points["Atlantic/Stanley"] = new Compass.GeographicPoint(-51.7, -57.85);
        points["Brazil/Acre"] = new Compass.GeographicPoint(-10.883333, -45.083332);
        points["Brazil/West"] = new Compass.GeographicPoint(-10.883333, -45.083332);
        points["Canada/Atlantic"] = new Compass.GeographicPoint(44.65, -63.6);
        points["Chile/Continental"] = santiago;
        points["Etc/GMT+4"] = santiago;
        points["SystemV/AST4"] = new Compass.GeographicPoint(44.65, -63.6);
        points["SystemV/AST4ADT"] = new Compass.GeographicPoint(44.65, -63.6);
        points["America/St_Johns"] = new Compass.GeographicPoint(47.5675, -52.7072);
        points["Canada/Newfoundland"] = new Compass.GeographicPoint(47.5675, -52.7072);
        points["America/Araguaina"] = new Compass.GeographicPoint(-7.16, -48.0575);
        points["America/Bahia"] = new Compass.GeographicPoint(-12.983334, -38.516666);
        points["America/Belem"] = new Compass.GeographicPoint(-1.45, -48.483334);
        points["America/Buenos_Aires"] = new Compass.GeographicPoint(-34.5875, -58.6725);
        points["America/Catamarca"] = new Compass.GeographicPoint(-28.466667, -65.78333);
        points["America/Cayenne"] = new Compass.GeographicPoint(4.9333334, -52.333332);
        points["America/Cordoba"] = new Compass.GeographicPoint(-31.4, -64.183334);
        points["America/Fortaleza"] = new Compass.GeographicPoint(-3.7166667, -38.5);
        points["America/Godthab"] = new Compass.GeographicPoint(64.183334, -51.75);
        points["America/Jujuy"] = new Compass.GeographicPoint(-24.183332, -65.3);
        points["America/Maceio"] = new Compass.GeographicPoint(-9.666667, -35.716667);
        points["America/Mendoza"] = new Compass.GeographicPoint(-32.883335, -68.816666);
        points["America/Miquelon"] = new Compass.GeographicPoint(47.0975, -56.38139);
        points["America/Montevideo"] = new Compass.GeographicPoint(-34.858055, -56.170834);
        points["America/Paramaribo"] = new Compass.GeographicPoint(5.8333335, -55.166668);
        points["America/Recife"] = new Compass.GeographicPoint(-8.05, -34.9);
        points["America/Rosario"] = new Compass.GeographicPoint(-32.95111, -60.66639);
        points["America/Santarem"] = new Compass.GeographicPoint(-2.4333334, -54.7);
        const saoPaulo = new Compass.GeographicPoint(-23.533333, -46.616665);
        points["America/Sao_Paulo"] = saoPaulo;
        points["Antarctica/Rothera"] = new Compass.GeographicPoint(67.567, 68.133);
        points["Brazil/East"] = saoPaulo;
        points["Etc/GMT+3"] = saoPaulo;
        points["America/Noronha"] = new Compass.GeographicPoint(3.85, 25.417);
        const southGeorgia = new Compass.GeographicPoint(54.25, 36.75);
        points["Atlantic/South_Georgia"] = southGeorgia;
        points["Brazil/DeNoronha"] = new Compass.GeographicPoint(3.85, 25.417);
        points["Etc/GMT+2"] = southGeorgia;
        points["America/Scoresbysund"] = new Compass.GeographicPoint(70.48333, -21.966667);
        const azores = new Compass.GeographicPoint(37.483334, -2.5666666);
        points["Atlantic/Azores"] = azores;
        points["Atlantic/Cape_Verde"] = new Compass.GeographicPoint(14.916667, -23.516666);
        points["Etc/GMT+1"] = azores;
        points["Africa/Abidjan"] = new Compass.GeographicPoint(5.341111, -4.028056);
        points["Africa/Accra"] = new Compass.GeographicPoint(5.55, -0.2166667);
        points["Africa/Bamako"] = new Compass.GeographicPoint(12.65, -8.0);
        points["Africa/Banjul"] = new Compass.GeographicPoint(13.453055, -16.5775);
        points["Africa/Bissau"] = new Compass.GeographicPoint(11.85, -15.583333);
        points["Africa/Casablanca"] = new Compass.GeographicPoint(33.593056, -7.616389);
        points["Africa/Conakry"] = new Compass.GeographicPoint(9.509167, -13.712222);
        points["Africa/Dakar"] = new Compass.GeographicPoint(14.670834, -17.438055);
        points["Africa/El_Aaiun"] = new Compass.GeographicPoint(27.15361, -13.203333);
        points["Africa/Freetown"] = new Compass.GeographicPoint(8.49, -13.234167);
        points["Africa/Lome"] = new Compass.GeographicPoint(6.131944, 1.2227778);
        points["Africa/Monrovia"] = new Compass.GeographicPoint(6.3105555, -10.804722);
        points["Africa/Nouakchott"] = new Compass.GeographicPoint(18.08639, -15.975278);
        points["Africa/Ouagadougou"] = new Compass.GeographicPoint(12.370277, -1.5247222);
        points["Africa/Sao_Tome"] = new Compass.GeographicPoint(0.3333333, 6.733333);
        points["Africa/Timbuktu"] = new Compass.GeographicPoint(16.766666, -3.0166667);
        points["America/Danmarkshavn"] = new Compass.GeographicPoint(76.767, 18.667);
        points["Atlantic/Canary"] = new Compass.GeographicPoint(28.45, -16.233334);
        points["Atlantic/Faeroe"] = new Compass.GeographicPoint(62.016666, -6.766667);
        points["Atlantic/Faroe"] = new Compass.GeographicPoint(62.016666, -6.766667);
        points["Atlantic/Madeira"] = new Compass.GeographicPoint(32.633335, -16.9);
        points["Atlantic/Reykjavik"] = new Compass.GeographicPoint(64.15, -21.95);
        points["Atlantic/St_Helena"] = new Compass.GeographicPoint(-15.933333, -5.7166667);
        const greenwich = new Compass.GeographicPoint(51.466667, 0.0);
        points["Etc/GMT"] = greenwich;
        points["Etc/GMT+0"] = greenwich;
        points["Etc/GMT-0"] = greenwich;
        points["Etc/GMT0"] = greenwich;
        points["Etc/Greenwich"] = greenwich;
        points["Etc/UCT"] = greenwich;
        points["Etc/UTC"] = greenwich;
        points["Etc/Universal"] = greenwich;
        points["Etc/Zulu"] = greenwich;
        points["Europe/Belfast"] = new Compass.GeographicPoint(54.583332, -5.933333);
        points["Europe/Dublin"] = new Compass.GeographicPoint(53.333057, -6.248889);
        points["Europe/Guernsey"] = new Compass.GeographicPoint(49.45, -2.533);
        points["Europe/Isle_of_Man"] = new Compass.GeographicPoint(54.14521, -4.48172);
        points["Europe/Jersey"] = new Compass.GeographicPoint(49.2, -2.117);
        points["Europe/Lisbon"] = new Compass.GeographicPoint(38.716667, -9.133333);
        points["Europe/London"] = new Compass.GeographicPoint(51.5, -0.116667);
        points["Africa/Algiers"] = new Compass.GeographicPoint(36.763054, 3.0505557);
        points["Africa/Bangui"] = new Compass.GeographicPoint(4.366667, 18.583334);
        points["Africa/Brazzaville"] = new Compass.GeographicPoint(-4.2591667, 15.284722);
        points["Africa/Ceuta"] = new Compass.GeographicPoint(35.890278, -5.3075);
        points["Africa/Douala"] = new Compass.GeographicPoint(4.0502777, 9.7);
        points["Africa/Kinshasa"] = new Compass.GeographicPoint(-4.3, 15.3);
        points["Africa/Lagos"] = new Compass.GeographicPoint(6.4530554, 3.3958333);
        points["Africa/Libreville"] = new Compass.GeographicPoint(0.3833333, 9.45);
        points["Africa/Luanda"] = new Compass.GeographicPoint(-8.838333, 13.234445);
        points["Africa/Malabo"] = new Compass.GeographicPoint(3.75, 8.783333);
        points["Africa/Ndjamena"] = new Compass.GeographicPoint(12.113055, 15.049167);
        points["Africa/Niamey"] = new Compass.GeographicPoint(13.516666, 2.1166668);
        points["Africa/Porto-Novo"] = new Compass.GeographicPoint(6.483333, 2.6166668);
        points["Africa/Tunis"] = new Compass.GeographicPoint(36.802776, 10.179722);
        points["Africa/Windhoek"] = new Compass.GeographicPoint(-22.57, 17.08361);
        points["Arctic/Longyearbyen"] = new Compass.GeographicPoint(78.21667, 15.633333);
        points["Atlantic/Jan_Mayen"] = new Compass.GeographicPoint(71.0, -8.333);
        const paris = new Compass.GeographicPoint(48.86667, 2.333333);
        points["Etc/GMT-1"] = paris;
        points["Europe/Amsterdam"] = new Compass.GeographicPoint(52.35, 4.9166665);
        points["Europe/Andorra"] = new Compass.GeographicPoint(42.5, 1.5166667);
        points["Europe/Belgrade"] = new Compass.GeographicPoint(44.81861, 20.468056);
        points["Europe/Berlin"] = new Compass.GeographicPoint(52.516666, 13.4);
        points["Europe/Bratislava"] = new Compass.GeographicPoint(48.15, 17.116667);
        points["Europe/Brussels"] = new Compass.GeographicPoint(50.833332, 4.333333);
        points["Europe/Budapest"] = new Compass.GeographicPoint(47.5, 19.083334);
        points["Europe/Copenhagen"] = new Compass.GeographicPoint(55.666668, 12.583333);
        points["Europe/Gibraltar"] = new Compass.GeographicPoint(36.133335, -5.35);
        points["Europe/Ljubljana"] = new Compass.GeographicPoint(46.05528, 14.514444);
        points["Europe/Luxembourg"] = new Compass.GeographicPoint(49.611668, 6.13);
        points["Europe/Madrid"] = new Compass.GeographicPoint(40.4, -3.6833334);
        points["Europe/Malta"] = new Compass.GeographicPoint(35.899723, 14.514722);
        points["Europe/Monaco"] = new Compass.GeographicPoint(43.733334, 7.4166665);
        points["Europe/Oslo"] = new Compass.GeographicPoint(59.916668, 10.75);
        points["Europe/Paris"] = paris;
        points["Europe/Podgorica"] = new Compass.GeographicPoint(42.441113, 19.26361);
        points["Europe/Prague"] = new Compass.GeographicPoint(50.083332, 14.466667);
        points["Europe/Rome"] = new Compass.GeographicPoint(41.9, 12.483334);
        points["Europe/San_Marino"] = new Compass.GeographicPoint(43.933334, 12.45);
        points["Europe/Sarajevo"] = new Compass.GeographicPoint(43.85, 18.383333);
        points["Europe/Skopje"] = new Compass.GeographicPoint(42.0, 21.433332);
        points["Europe/Stockholm"] = new Compass.GeographicPoint(59.333332, 18.05);
        points["Europe/Tirane"] = new Compass.GeographicPoint(41.3275, 19.81889);
        points["Europe/Vaduz"] = new Compass.GeographicPoint(47.133335, 9.516666);
        points["Europe/Vatican"] = new Compass.GeographicPoint(41.9, 12.45);
        points["Europe/Vienna"] = new Compass.GeographicPoint(48.2, 16.366667);
        points["Europe/Warsaw"] = new Compass.GeographicPoint(52.25, 21.0);
        points["Europe/Zagreb"] = new Compass.GeographicPoint(45.8, 16.0);
        points["Europe/Zurich"] = new Compass.GeographicPoint(47.366665, 8.55);
        points["Africa/Blantyre"] = new Compass.GeographicPoint(-15.783333, 35.0);
        points["Africa/Bujumbura"] = new Compass.GeographicPoint(-3.376111, 29.36);
        points["Africa/Cairo"] = new Compass.GeographicPoint(30.05, 31.25);
        points["Africa/Gaborone"] = new Compass.GeographicPoint(-24.646389, 25.911945);
        points["Africa/Harare"] = new Compass.GeographicPoint(-17.817778, 31.044722);
        points["Africa/Johannesburg"] = new Compass.GeographicPoint(-26.2, 28.083334);
        points["Africa/Kigali"] = new Compass.GeographicPoint(-1.9536111, 30.060556);
        points["Africa/Lubumbashi"] = new Compass.GeographicPoint(-11.666667, 27.466667);
        points["Africa/Lusaka"] = new Compass.GeographicPoint(-15.416667, 28.283333);
        points["Africa/Maputo"] = new Compass.GeographicPoint(-25.965279, 32.58917);
        points["Africa/Maseru"] = new Compass.GeographicPoint(-29.316668, 27.483334);
        points["Africa/Mbabane"] = new Compass.GeographicPoint(-26.316668, 31.133333);
        points["Africa/Tripoli"] = new Compass.GeographicPoint(32.8925, 13.18);
        points["Asia/Amman"] = new Compass.GeographicPoint(31.95, 35.933334);
        points["Asia/Beirut"] = new Compass.GeographicPoint(33.871944, 35.509724);
        points["Asia/Damascus"] = new Compass.GeographicPoint(33.5, 36.3);
        points["Asia/Gaza"] = new Compass.GeographicPoint(31.5, 34.466667);
        points["Asia/Istanbul"] = new Compass.GeographicPoint(41.018612, 28.964722);
        points["Asia/Jerusalem"] = new Compass.GeographicPoint(31.78, 35.23);
        points["Asia/Nicosia"] = new Compass.GeographicPoint(35.166668, 33.366665);
        points["Asia/Tel_Aviv"] = new Compass.GeographicPoint(32.066666, 34.766666);
        const athens = new Compass.GeographicPoint(37.983334, 23.733334);
        points["Etc/GMT-2"] = athens;
        points["Europe/Athens"] = new Compass.GeographicPoint(37.983334, 23.733334);
        points["Europe/Bucharest"] = new Compass.GeographicPoint(44.433334, 26.1);
        points["Europe/Chisinau"] = new Compass.GeographicPoint(47.005554, 28.8575);
        points["Europe/Helsinki"] = new Compass.GeographicPoint(60.175556, 24.934166);
        points["Europe/Istanbul"] = new Compass.GeographicPoint(41.018612, 28.964722);
        points["Europe/Kaliningrad"] = new Compass.GeographicPoint(54.71, 20.5);
        points["Europe/Kiev"] = new Compass.GeographicPoint(50.433334, 30.516666);
        points["Europe/Mariehamn"] = new Compass.GeographicPoint(60.1, 19.95);
        points["Europe/Minsk"] = new Compass.GeographicPoint(53.9, 27.566668);
        points["Europe/Nicosia"] = new Compass.GeographicPoint(35.166668, 33.366665);
        points["Europe/Riga"] = new Compass.GeographicPoint(56.95, 24.1);
        points["Europe/Simferopol"] = new Compass.GeographicPoint(44.95, 34.1);
        points["Europe/Sofia"] = new Compass.GeographicPoint(42.683334, 23.316668);
        points["Europe/Tallinn"] = new Compass.GeographicPoint(59.433887, 24.728056);
        points["Europe/Tiraspol"] = new Compass.GeographicPoint(46.84028, 29.643333);
        points["Europe/Uzhgorod"] = new Compass.GeographicPoint(48.616665, 22.3);
        points["Europe/Vilnius"] = new Compass.GeographicPoint(54.683334, 25.316668);
        points["Europe/Zaporozhye"] = new Compass.GeographicPoint(47.833, 35.1667);
        points["Africa/Addis_Ababa"] = new Compass.GeographicPoint(9.033333, 38.7);
        points["Africa/Asmara"] = new Compass.GeographicPoint(15.333333, 38.933334);
        points["Africa/Asmera"] = new Compass.GeographicPoint(15.333333, 38.933334);
        points["Africa/Dar_es_Salaam"] = new Compass.GeographicPoint(-6.8, 39.283333);
        points["Africa/Djibouti"] = new Compass.GeographicPoint(11.595, 43.148056);
        points["Africa/Kampala"] = new Compass.GeographicPoint(0.3155556, 32.565556);
        points["Africa/Khartoum"] = new Compass.GeographicPoint(15.588056, 32.53417);
        points["Africa/Mogadishu"] = new Compass.GeographicPoint(2.0666666, 45.366665);
        points["Africa/Nairobi"] = new Compass.GeographicPoint(-1.2833333, 36.816666);
        points["Antarctica/Syowa"] = new Compass.GeographicPoint(-69.0, 39.5833);
        points["Asia/Aden"] = new Compass.GeographicPoint(12.779445, 45.036667);
        points["Asia/Baghdad"] = new Compass.GeographicPoint(33.33861, 44.39389);
        points["Asia/Bahrain"] = new Compass.GeographicPoint(26.23611, 50.583057);
        points["Asia/Kuwait"] = new Compass.GeographicPoint(29.369722, 47.978333);
        points["Asia/Qatar"] = new Compass.GeographicPoint(25.286667, 51.533333);
        points["Asia/Riyadh"] = new Compass.GeographicPoint(24.640833, 46.772778);
        const moscow = new Compass.GeographicPoint(55.752224, 37.615555);
        points["Etc/GMT-3"] = moscow;
        points["Europe/Moscow"] = moscow;
        points["Europe/Volgograd"] = new Compass.GeographicPoint(48.80472, 44.585835);
        points["Indian/Antananarivo"] = new Compass.GeographicPoint(-18.916666, 47.516666);
        points["Indian/Comoro"] = new Compass.GeographicPoint(-11.704166, 43.240276);
        points["Indian/Mayotte"] = new Compass.GeographicPoint(-12.779445, 45.227222);
        points["Asia/Riyadh87"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Asia/Riyadh88"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Asia/Riyadh89"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Mideast/Riyadh87"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Mideast/Riyadh88"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Mideast/Riyadh89"] = new Compass.GeographicPoint(24.640833, 46.772778);
        points["Asia/Tehran"] = new Compass.GeographicPoint(35.671944, 51.424446);
        points["Asia/Baku"] = new Compass.GeographicPoint(40.39528, 49.88222);
        const dubai = new Compass.GeographicPoint(25.252222, 55.28);
        points["Asia/Dubai"] = dubai;
        points["Asia/Muscat"] = new Compass.GeographicPoint(23.613333, 58.593334);
        points["Asia/Tbilisi"] = new Compass.GeographicPoint(41.725, 44.790833);
        points["Asia/Yerevan"] = new Compass.GeographicPoint(40.18111, 44.51361);
        points["Etc/GMT-4"] = dubai;
        points["Europe/Samara"] = new Compass.GeographicPoint(53.2, 50.15);
        points["Indian/Mahe"] = new Compass.GeographicPoint(-4.616667, 55.45);
        points["Indian/Mauritius"] = new Compass.GeographicPoint(-20.161945, 57.49889);
        points["Indian/Reunion"] = new Compass.GeographicPoint(-20.866667, 55.466667);
        points["Asia/Kabul"] = new Compass.GeographicPoint(34.516666, 69.183334);
        points["Antarctica/Davis"] = new Compass.GeographicPoint(-68.5764, 77.9689);
        points["Antarctica/Mawson"] = new Compass.GeographicPoint(-53.104, 73.514);
        points["Asia/Aqtau"] = new Compass.GeographicPoint(43.65, 51.2);
        points["Asia/Aqtobe"] = new Compass.GeographicPoint(50.298054, 57.18139);
        points["Asia/Ashgabat"] = new Compass.GeographicPoint(37.95, 58.383335);
        points["Asia/Ashkhabad"] = new Compass.GeographicPoint(37.95, 58.383335);
        points["Asia/Dushanbe"] = new Compass.GeographicPoint(38.56, 68.77389);
        points["Asia/Karachi"] = new Compass.GeographicPoint(24.866667, 67.05);
        points["Asia/Oral"] = new Compass.GeographicPoint(51.233334, 51.366665);
        points["Asia/Samarkand"] = new Compass.GeographicPoint(39.654167, 66.959724);
        points["Asia/Tashkent"] = new Compass.GeographicPoint(41.316666, 69.25);
        points["Asia/Yekaterinburg"] = new Compass.GeographicPoint(56.85, 60.6);
        const calcutta = new Compass.GeographicPoint(22.569721, 88.36972);
        points["Etc/GMT-5"] = calcutta;
        points["Indian/Kerguelen"] = new Compass.GeographicPoint(-49.25, 69.583);
        points["Indian/Maldives"] = new Compass.GeographicPoint(4.1666665, 73.5);
        points["Asia/Calcutta"] = calcutta;
        points["Asia/Colombo"] = new Compass.GeographicPoint(6.9319444, 79.84778);
        points["Asia/Kolkata"] = calcutta;
        points["Asia/Kathmandu"] = new Compass.GeographicPoint(27.716667, 85.316666);
        points["Asia/Katmandu"] = new Compass.GeographicPoint(27.716667, 85.316666);
        points["Antarctica/Vostok"] = new Compass.GeographicPoint(-78.4644, 106.8372);
        points["Asia/Almaty"] = new Compass.GeographicPoint(43.25, 76.95);
        points["Asia/Bishkek"] = new Compass.GeographicPoint(42.873055, 74.60028);
        const dacca = new Compass.GeographicPoint(23.723055, 90.40861);
        points["Asia/Dacca"] = dacca;
        points["Asia/Dhaka"] = dacca;
        points["Asia/Novokuznetsk"] = new Compass.GeographicPoint(53.75, 87.1);
        points["Asia/Novosibirsk"] = new Compass.GeographicPoint(55.04111, 82.93444);
        points["Asia/Omsk"] = new Compass.GeographicPoint(55.0, 73.4);
        points["Asia/Qyzylorda"] = new Compass.GeographicPoint(44.85278, 65.50916);
        points["Asia/Thimbu"] = new Compass.GeographicPoint(27.483334, 89.6);
        points["Asia/Thimphu"] = new Compass.GeographicPoint(27.483334, 89.6);
        points["Etc/GMT-6"] = dacca;
        points["Indian/Chagos"] = new Compass.GeographicPoint(-6.0, 71.5);
        points["Asia/Rangoon"] = new Compass.GeographicPoint(16.783333, 96.166664);
        points["Indian/Cocos"] = new Compass.GeographicPoint(-12.1167, 96.9);
        const bangkok = new Compass.GeographicPoint(13.75, 100.51667);
        points["Asia/Bangkok"] = bangkok;
        points["Asia/Ho_Chi_Minh"] = new Compass.GeographicPoint(10.75, 106.666664);
        points["Asia/Hovd"] = new Compass.GeographicPoint(48.016666, 91.63333);
        points["Asia/Jakarta"] = new Compass.GeographicPoint(-6.174444, 106.829445);
        points["Asia/Krasnoyarsk"] = new Compass.GeographicPoint(56.009724, 92.791664);
        points["Asia/Phnom_Penh"] = new Compass.GeographicPoint(11.55, 104.916664);
        points["Asia/Pontianak"] = new Compass.GeographicPoint(-0.0333333, 109.333336);
        points["Asia/Saigon"] = new Compass.GeographicPoint(10.75, 106.666664);
        points["Asia/Vientiane"] = new Compass.GeographicPoint(17.966667, 102.6);
        points["Etc/GMT-7"] = bangkok;
        points["Indian/Christmas"] = new Compass.GeographicPoint(-10.416667, 105.71667);
        points["Asia/Brunei"] = new Compass.GeographicPoint(4.883333, 114.933334);
        points["Asia/Choibalsan"] = new Compass.GeographicPoint(48.066666, 114.5);
        points["Asia/Chongqing"] = new Compass.GeographicPoint(29.562778, 106.55278);
        points["Asia/Chungking"] = new Compass.GeographicPoint(29.562778, 106.55278);
        points["Asia/Harbin"] = new Compass.GeographicPoint(45.75, 126.65);
        points["Asia/Hong_Kong"] = new Compass.GeographicPoint(22.283333, 114.15);
        points["Asia/Irkutsk"] = new Compass.GeographicPoint(52.266666, 104.333336);
        points["Asia/Kashgar"] = new Compass.GeographicPoint(39.391388, 76.04);
        points["Asia/Kuala_Lumpur"] = new Compass.GeographicPoint(3.1666667, 101.7);
        points["Asia/Kuching"] = new Compass.GeographicPoint(1.55, 110.333336);
        points["Asia/Macao"] = new Compass.GeographicPoint(22.2, 113.55);
        points["Asia/Macau"] = new Compass.GeographicPoint(22.2, 113.55);
        points["Asia/Makassar"] = new Compass.GeographicPoint(2.45, 99.78333);
        points["Asia/Manila"] = new Compass.GeographicPoint(14.604167, 120.98222);
        const shanghai = new Compass.GeographicPoint(31.005, 121.40861);
        points["Asia/Shanghai"] = shanghai;
        points["Asia/Singapore"] = new Compass.GeographicPoint(1.2930557, 103.855835);
        points["Asia/Taipei"] = new Compass.GeographicPoint(25.039167, 121.525);
        points["Asia/Ujung_Pandang"] = new Compass.GeographicPoint(-5.1305556, 119.406944);
        points["Asia/Ulaanbaatar"] = new Compass.GeographicPoint(47.916668, 106.916664);
        points["Asia/Ulan_Bator"] = new Compass.GeographicPoint(47.916668, 106.916664);
        points["Asia/Urumqi"] = new Compass.GeographicPoint(43.8, 87.583336);
        points["Australia/Perth"] = new Compass.GeographicPoint(-31.933332, 115.833336);
        points["Australia/West"] = new Compass.GeographicPoint(-31.933332, 115.833336);
        points["Etc/GMT-8"] = shanghai;
        points["Australia/Eucla"] = new Compass.GeographicPoint(-31.716667, 128.86667);
        points["Asia/Dili"] = new Compass.GeographicPoint(-8.55, 125.5833);
        points["Asia/Jayapura"] = new Compass.GeographicPoint(-2.5333333, 140.7);
        points["Asia/Pyongyang"] = new Compass.GeographicPoint(39.019444, 125.75472);
        points["Asia/Seoul"] = new Compass.GeographicPoint(37.566387, 126.999725);
        const tokyo = new Compass.GeographicPoint(35.685, 139.75139);
        points["Asia/Tokyo"] = tokyo;
        points["Asia/Yakutsk"] = new Compass.GeographicPoint(62.03389, 129.73306);
        points["Etc/GMT-9"] = tokyo;
        points["Pacific/Palau"] = new Compass.GeographicPoint(7.5, 134.6241);
        points["Australia/Adelaide"] = new Compass.GeographicPoint(-34.933334, 138.6);
        points["Australia/Broken_Hill"] = new Compass.GeographicPoint(-31.95, 141.43333);
        points["Australia/Darwin"] = new Compass.GeographicPoint(-12.466667, 130.83333);
        points["Australia/North"] = new Compass.GeographicPoint(-12.466667, 130.83333);
        points["Australia/South"] = new Compass.GeographicPoint(-34.933334, 138.6);
        points["Australia/Yancowinna"] = new Compass.GeographicPoint(-31.7581, 141.7178);
        points["Antarctica/DumontDUrville"] = new Compass.GeographicPoint(-66.66277, 140.0014);
        points["Asia/Sakhalin"] = new Compass.GeographicPoint(51.0, 143.0);
        points["Asia/Vladivostok"] = new Compass.GeographicPoint(43.133335, 131.9);
        points["Australia/ACT"] = new Compass.GeographicPoint(-35.283333, 149.21666);
        points["Australia/Brisbane"] = new Compass.GeographicPoint(-27.5, 153.01666);
        points["Australia/Canberra"] = new Compass.GeographicPoint(-35.283333, 149.21666);
        points["Australia/Currie"] = new Compass.GeographicPoint(-39.933334, 143.86667);
        points["Australia/Hobart"] = new Compass.GeographicPoint(-42.916668, 147.33333);
        points["Australia/Lindeman"] = new Compass.GeographicPoint(-20.45, 149.0333);
        points["Australia/Melbourne"] = new Compass.GeographicPoint(-37.816666, 144.96666);
        const sydney = new Compass.GeographicPoint(-33.88333, 151.21666);
        points["Australia/NSW"] = sydney;
        points["Australia/Queensland"] = new Compass.GeographicPoint(-27.5, 153.01666);
        points["Australia/Sydney"] = sydney;
        points["Australia/Tasmania"] = new Compass.GeographicPoint(-42.916668, 147.33333);
        points["Australia/Victoria"] = new Compass.GeographicPoint(-37.816666, 144.96666);
        points["Etc/GMT-10"] = sydney;
        points["Pacific/Guam"] = new Compass.GeographicPoint(13.467, 144.75);
        points["Pacific/Port_Moresby"] = new Compass.GeographicPoint(-9.464723, 147.1925);
        points["Pacific/Saipan"] = new Compass.GeographicPoint(15.1833, 145.75);
        points["Pacific/Truk"] = new Compass.GeographicPoint(7.4167, 151.7833);
        points["Pacific/Yap"] = new Compass.GeographicPoint(9.514444, 138.12917);
        points["Australia/LHI"] = new Compass.GeographicPoint(-31.55, 159.083);
        points["Australia/Lord_Howe"] = new Compass.GeographicPoint(-31.55, 159.083);
        points["Antarctica/Casey"] = new Compass.GeographicPoint(-66.2833, 110.5333);
        points["Asia/Magadan"] = new Compass.GeographicPoint(59.566666, 150.8);
        const noumea = new Compass.GeographicPoint(-22.266666, 166.45);
        points["Etc/GMT-11"] = noumea;
        points["Pacific/Efate"] = new Compass.GeographicPoint(-17.667, 168.417);
        points["Pacific/Guadalcanal"] = new Compass.GeographicPoint(-9.617, 160.183);
        points["Pacific/Kosrae"] = new Compass.GeographicPoint(5.317, 162.983);
        points["Pacific/Noumea"] = noumea;
        points["Pacific/Ponape"] = new Compass.GeographicPoint(6.963889, 158.20833);
        points["Pacific/Norfolk"] = new Compass.GeographicPoint(-29.05, 167.95);
        points["Antarctica/McMurdo"] = new Compass.GeographicPoint(-77.85, 166.667);
        points["Antarctica/South_Pole"] = new Compass.GeographicPoint(-90.0, 0.0);
        points["Asia/Anadyr"] = new Compass.GeographicPoint(64.75, 177.48334);
        points["Asia/Kamchatka"] = new Compass.GeographicPoint(57.0, 160.0);
        const auckland = new Compass.GeographicPoint(-36.86667, 174.76666);
        points["Etc/GMT-12"] = auckland;
        points["Pacific/Auckland"] = auckland;
        points["Pacific/Fiji"] = new Compass.GeographicPoint(-18.133333, 178.41667);
        points["Pacific/Funafuti"] = new Compass.GeographicPoint(-8.516666, 179.21666);
        points["Pacific/Kwajalein"] = new Compass.GeographicPoint(9.1939, 167.4597);
        points["Pacific/Majuro"] = new Compass.GeographicPoint(7.1, 171.38333);
        points["Pacific/Nauru"] = new Compass.GeographicPoint(-0.5322, 166.9328);
        points["Pacific/Tarawa"] = new Compass.GeographicPoint(1.4167, 173.0333);
        points["Pacific/Wake"] = new Compass.GeographicPoint(19.2833, 166.6);
        points["Pacific/Wallis"] = new Compass.GeographicPoint(-13.273, -176.205);
        points["Pacific/Chatham"] = new Compass.GeographicPoint(-43.883, -176.517);
        const enderbury = new Compass.GeographicPoint(-3.133, -171.0833);
        points["Etc/GMT-13"] = enderbury;
        points["Pacific/Enderbury"] = enderbury;
        points["Pacific/Tongatapu"] = new Compass.GeographicPoint(-21.2114, -175.153);
        const kiritimati = new Compass.GeographicPoint(1.883, -157.4);
        points["Etc/GMT-14"] = kiritimati;
        points["Pacific/Kiritimati"] = kiritimati;
        points["MIT"] = apia;
        points["HST"] = honolulu;
        points["PST"] = losAngeles;
        points["PST8PDT"] = losAngeles;
        points["MST"] = denver;
        points["MST7MDT"] = denver;
        points["Navajo"] = new Compass.GeographicPoint(35.6728, -109.0622);
        points["PNT"] = new Compass.GeographicPoint(33.448334, -112.07333);
        points["America/Indiana/Knox"] = new Compass.GeographicPoint(41.295834, -86.625);
        points["America/Indiana/Tell_City"] = new Compass.GeographicPoint(37.953, -86.7614);
        points["America/North_Dakota/Center"] = new Compass.GeographicPoint(47.115, -101.3003);
        points["America/North_Dakota/New_Salem"] = new Compass.GeographicPoint(46.843, 101.4119);
        points["CST"] = chicago;
        points["CST6CDT"] = chicago;
        points["America/Indiana/Indianapolis"] = new Compass.GeographicPoint(39.768333, -86.15806);
        points["America/Indiana/Marengo"] = new Compass.GeographicPoint(36.3706, -86.3433);
        points["America/Indiana/Petersburg"] = new Compass.GeographicPoint(38.4917, -87.2803);
        points["America/Indiana/Vevay"] = new Compass.GeographicPoint(38.7458, -85.0711);
        points["America/Indiana/Vincennes"] = new Compass.GeographicPoint(38.6783, -87.5164);
        points["America/Indiana/Winamac"] = new Compass.GeographicPoint(41.0525, -86.6044);
        points["America/Kentucky/Louisville"] = new Compass.GeographicPoint(38.2542, -85.7603);
        points["America/Kentucky/Monticello"] = new Compass.GeographicPoint(36.8381, -84.85);
        points["Cuba"] = new Compass.GeographicPoint(23.131945, -82.36417);
        points["EST"] = newYork;
        points["EST5EDT"] = newYork;
        points["IET"] = newYork;
        points["AST"] = new Compass.GeographicPoint(44.65, -63.6);
        points["Jamaica"] = new Compass.GeographicPoint(18.0, -76.8);
        points["America/Argentina/San_Luis"] = new Compass.GeographicPoint(-33.3, -66.333);
        points["PRT"] = new Compass.GeographicPoint(18.467, 66.117);
        points["CNT"] = new Compass.GeographicPoint(47.5675, -52.7072);
        points["AGT"] = new Compass.GeographicPoint(-34.5875, -58.6725);
        points["America/Argentina/Buenos_Aires"] = new Compass.GeographicPoint(-34.5875, -58.6725);
        points["America/Argentina/Catamarca"] = new Compass.GeographicPoint(-28.466667, -65.78333);
        points["America/Argentina/ComodRivadavia"] = new Compass.GeographicPoint(-42.7578, -65.0297);
        points["America/Argentina/Cordoba"] = new Compass.GeographicPoint(-31.4, -64.183334);
        points["America/Argentina/Jujuy"] = new Compass.GeographicPoint(-24.183332, -65.3);
        points["America/Argentina/La_Rioja"] = new Compass.GeographicPoint(-29.4144, -66.8552);
        points["America/Argentina/Mendoza"] = new Compass.GeographicPoint(-32.883335, -68.816666);
        points["America/Argentina/Rio_Gallegos"] = new Compass.GeographicPoint(-51.625, -69.2286);
        points["America/Argentina/Salta"] = new Compass.GeographicPoint(-24.783333, -65.416664);
        points["America/Argentina/San_Juan"] = new Compass.GeographicPoint(-31.5333, -68.5167);
        points["America/Argentina/Tucuman"] = new Compass.GeographicPoint(-26.8167, 65.2167);
        points["America/Argentina/Ushuaia"] = new Compass.GeographicPoint(-54.6, -68.3);
        points["BET"] = saoPaulo;
        points["Eire"] = new Compass.GeographicPoint(53.333057, -6.248889);
        points["GB"] = greenwich;
        points["GB-Eire"] = new Compass.GeographicPoint(53.333057, -6.248889);
        points["GMT"] = greenwich;
        points["GMT0"] = greenwich;
        points["Greenwich"] = greenwich;
        points["Iceland"] = new Compass.GeographicPoint(64.1333, -21.9333);
        points["Portugal"] = new Compass.GeographicPoint(38.716667, -9.133333);
        points["UCT"] = greenwich;
        points["UTC"] = greenwich;
        points["Universal"] = greenwich;
        points["WET"] = greenwich;
        points["Zulu"] = greenwich;
        points["CET"] = paris;
        points["ECT"] = paris;
        points["MET"] = new Compass.GeographicPoint(35.671944, 51.424446);
        points["Poland"] = new Compass.GeographicPoint(52.25, 21.0);
        points["ART"] = new Compass.GeographicPoint(-34.5875, -58.6725);
        points["CAT"] = new Compass.GeographicPoint(-1.9536111, 30.060556);
        points["EET"] = new Compass.GeographicPoint(37.983334, 23.733334);
        points["Egypt"] = new Compass.GeographicPoint(30.05, 31.25);
        points["Israel"] = new Compass.GeographicPoint(32.066666, 34.766666);
        points["Libya"] = new Compass.GeographicPoint(32.8925, 13.18);
        points["Turkey"] = new Compass.GeographicPoint(41.018612, 28.964722);
        points["EAT"] = new Compass.GeographicPoint(-1.2833333, 36.816666);
        points["W-SU"] = moscow;
        points["Iran"] = new Compass.GeographicPoint(35.671944, 51.424446);
        points["NET"] = new Compass.GeographicPoint(40.18111, 44.51361);
        points["PLT"] = new Compass.GeographicPoint(24.866667, 67.05);
        points["IST"] = calcutta;
        points["BST"] = dacca;
        points["VST"] = bangkok;
        points["CTT"] = shanghai;
        points["Hongkong"] = new Compass.GeographicPoint(22.283333, 114.15);
        points["PRC"] = shanghai;
        points["Singapore"] = new Compass.GeographicPoint(1.2930557, 103.855835);
        points["JST"] = tokyo;
        points["Japan"] = tokyo;
        points["ROK"] = new Compass.GeographicPoint(37.566387, 126.999725);
        points["ACT"] = new Compass.GeographicPoint(-35.283333, 149.21666);
        points["AET"] = sydney;
        points["SST"] = new Compass.GeographicPoint(-28.4667, 159.8167);
        points["Kwajalein"] = new Compass.GeographicPoint(9.1939, 167.4597);
        points["NST"] = auckland;
        points["NZ"] = auckland;
        points["NZ-CHAT"] = new Compass.GeographicPoint(-43.883, -176.517);
        return points;
    }
}
Compass["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable"];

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
