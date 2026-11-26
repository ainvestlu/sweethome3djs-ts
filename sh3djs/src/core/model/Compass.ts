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
 * Creates a compass drawn at the given point.
 * North direction is set to zero, time zone to default
 * and the latitude and the longitude of this new compass is equal
 * to the geographic point matching the default time zone.
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} diameter
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class Compass extends HomeObject implements Selectable {
    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ diameter: number;

    /*private*/ visible: boolean;

    /*private*/ northDirection: number;

    /*private*/ latitude: number;

    /*private*/ longitude: number;

    /*private*/ timeZone: string;

    /*private*/ pointsCache: number[][];

    /*private*/ dateCache: Date;

    /*private*/ sunElevationCache: number;

    /*private*/ sunAzimuthCache: number;

    static timeZoneGeographicPointsReference: any = null;

    public constructor(id?: any, x?: any, y?: any, diameter?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && ((typeof diameter === 'number') || diameter === null)) {
            let __args = arguments;
            super(id);
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.diameter === undefined) { this.diameter = 0; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.northDirection === undefined) { this.northDirection = 0; } 
            if (this.latitude === undefined) { this.latitude = 0; } 
            if (this.longitude === undefined) { this.longitude = 0; } 
            if (this.timeZone === undefined) { this.timeZone = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.dateCache === undefined) { this.dateCache = null; } 
            if (this.sunElevationCache === undefined) { this.sunElevationCache = 0; } 
            if (this.sunAzimuthCache === undefined) { this.sunAzimuthCache = 0; } 
            this.x = x;
            this.y = y;
            this.diameter = diameter;
            this.visible = true;
            this.timeZone = /* getDefault */"UTC";
            this.initGeographicPoint();
        } else if (((typeof id === 'number') || id === null) && ((typeof x === 'number') || x === null) && ((typeof y === 'number') || y === null) && diameter === undefined) {
            let __args = arguments;
            let x: any = __args[0];
            let y: any = __args[1];
            let diameter: any = __args[2];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("compass");
                super(id);
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.diameter === undefined) { this.diameter = 0; } 
                if (this.visible === undefined) { this.visible = false; } 
                if (this.northDirection === undefined) { this.northDirection = 0; } 
                if (this.latitude === undefined) { this.latitude = 0; } 
                if (this.longitude === undefined) { this.longitude = 0; } 
                if (this.timeZone === undefined) { this.timeZone = null; } 
                if (this.pointsCache === undefined) { this.pointsCache = null; } 
                if (this.dateCache === undefined) { this.dateCache = null; } 
                if (this.sunElevationCache === undefined) { this.sunElevationCache = 0; } 
                if (this.sunAzimuthCache === undefined) { this.sunAzimuthCache = 0; } 
                this.x = x;
                this.y = y;
                this.diameter = diameter;
                this.visible = true;
                this.timeZone = /* getDefault */"UTC";
                this.initGeographicPoint();
            }
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.diameter === undefined) { this.diameter = 0; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.northDirection === undefined) { this.northDirection = 0; } 
            if (this.latitude === undefined) { this.latitude = 0; } 
            if (this.longitude === undefined) { this.longitude = 0; } 
            if (this.timeZone === undefined) { this.timeZone = null; } 
            if (this.pointsCache === undefined) { this.pointsCache = null; } 
            if (this.dateCache === undefined) { this.dateCache = null; } 
            if (this.sunElevationCache === undefined) { this.sunElevationCache = 0; } 
            if (this.sunAzimuthCache === undefined) { this.sunAzimuthCache = 0; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the abscissa of the center of this compass.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of the center of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} x
     */
    public setX(x: number) {
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.pointsCache = null;
            this.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the ordinate of the center of this compass.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of the center of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} y
     */
    public setY(y: number) {
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.pointsCache = null;
            this.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the diameter of this compass.
     * @return {number}
     */
    public getDiameter(): number {
        return this.diameter;
    }

    /**
     * Sets the diameter of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} diameter
     */
    public setDiameter(diameter: number) {
        if (diameter !== this.diameter){
            const oldDiameter: number = this.diameter;
            this.diameter = diameter;
            this.pointsCache = null;
            this.firePropertyChange(/* name */"DIAMETER", oldDiameter, diameter);
        }
    }

    /**
     * Returns <code>true</code> if this compass is visible.
     * @return {boolean}
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this compass is visible or not. Once this compass is updated,
     * listeners added to this piece will receive a change notification.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        if (visible !== this.visible){
            this.visible = visible;
            this.firePropertyChange(/* name */"VISIBLE", !visible, visible);
        }
    }

    /**
     * Returns the North direction angle of this compass in radians.
     * @return {number}
     */
    public getNorthDirection(): number {
        return this.northDirection;
    }

    /**
     * Sets the North direction angle of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} northDirection
     */
    public setNorthDirection(northDirection: number) {
        if (northDirection !== this.northDirection){
            const oldNorthDirection: number = this.northDirection;
            this.northDirection = northDirection;
            this.pointsCache = null;
            this.firePropertyChange(/* name */"NORTH_DIRECTION", oldNorthDirection, northDirection);
        }
    }

    /**
     * Returns the latitude of this compass in radians.
     * @return {number}
     */
    public getLatitude(): number {
        return this.latitude;
    }

    /**
     * Sets the latitude of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} latitude
     */
    public setLatitude(latitude: number) {
        if (latitude !== this.latitude){
            const oldLatitude: number = this.latitude;
            this.latitude = latitude;
            this.dateCache = null;
            this.firePropertyChange(/* name */"LATITUDE", oldLatitude, latitude);
        }
    }

    /**
     * Returns the longitude of this compass in radians.
     * @return {number}
     */
    public getLongitude(): number {
        return this.longitude;
    }

    /**
     * Sets the longitude of the center of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @param {number} longitude
     */
    public setLongitude(longitude: number) {
        if (longitude !== this.longitude){
            const oldLongitude: number = this.longitude;
            this.longitude = longitude;
            this.dateCache = null;
            this.firePropertyChange(/* name */"LONGITUDE", oldLongitude, longitude);
        }
    }

    /**
     * Returns the time zone identifier of this compass.
     * @see java.util.TimeZone
     * @return {string}
     */
    public getTimeZone(): string {
        return /* getID */this.timeZone;
    }

    /**
     * Sets the time zone identifier of this compass. Once this compass is updated,
     * listeners added to this compass will receive a change notification.
     * @throws IllegalArgumentException if <code>timeZone</code> is <code>null</code> or contains an unknown identifier.
     * @see java.util.TimeZone
     * @param {string} timeZone
     */
    public setTimeZone(timeZone: string) {
        if (!(/* getID */this.timeZone === timeZone)){
            if (timeZone == null){
                throw new IllegalArgumentException("Time zone ID can\'t be null");
            }
            const oldTimeZone: string = /* getID */this.timeZone;
            this.timeZone = TimeZone.getTimeZone(timeZone).getID();
            this.dateCache = null;
            this.firePropertyChange(/* name */"TIME_ZONE", oldTimeZone, timeZone);
        }
    }

    /**
     * Returns the corner points of the square that contains compass disc.
     * @return {float[][]}
     */
    public getPoints(): number[][] {
        if (this.pointsCache == null){
            const pieceRectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(this.getX() - this.getDiameter() / 2, this.getY() - this.getDiameter() / 2, this.getDiameter(), this.getDiameter());
            const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(this.getNorthDirection(), this.getX(), this.getY());
            this.pointsCache = <any> (function(dims) { let allocate = function(dims) { if (dims.length === 0) { return 0; } else { let array = []; for(let i = 0; i < dims[0]; i++) { array.push(allocate(dims.slice(1))); } return array; }}; return allocate(dims);})([4, 2]);
            const it: java.awt.geom.PathIterator = pieceRectangle.getPathIterator(rotation);
            for(let i: number = 0; i < this.pointsCache.length; i++) {{
                it.currentSegment(this.pointsCache[i]);
                it.next();
            };}
        }
        return [/* clone */this.pointsCache[0].slice(0), /* clone */this.pointsCache[1].slice(0), /* clone */this.pointsCache[2].slice(0), /* clone */this.pointsCache[3].slice(0)];
    }

    /**
     * Returns <code>true</code> if the disc of this compass intersects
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
        return new java.awt.geom.Ellipse2D.Float(this.getX() - this.getDiameter() / 2, this.getY() - this.getDiameter() / 2, this.getDiameter(), this.getDiameter()).intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if the disc of this compass contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        const shape: java.awt.geom.Ellipse2D = new java.awt.geom.Ellipse2D.Float(this.getX() - this.getDiameter() / 2, this.getY() - this.getDiameter() / 2, this.getDiameter(), this.getDiameter());
        if (margin === 0){
            return shape.contains(x, y);
        } else {
            return shape.intersects(x - margin, y - margin, 2 * margin, 2 * margin);
        }
    }

    /**
     * Moves this compass of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setX(this.getX() + dx);
        this.setY(this.getY() + dy);
    }

    /**
     * Returns a clone of this compass.
     * @return {Compass}
     */
    public clone(): Compass {
        return <Compass>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
    }

    computeJulianDay(year: number, month: number, day: number, hour: number, minute: number, second: number, timeZone: number, savingTime: number): number {
        const dayPart: number = day + hour / 24.0 + minute / 1440.0 + second / 86400.0;
        if (month === 1 || month === 2){
            year -= 1;
            month += 12;
        }
        const a: number = (year / 100|0);
        const b: number = 2 - a + (a / 4|0);
        let julianDay: number = (<number>(365.25 * (year + 4716.0))|0) + (<number>((30.6001 * (month + 1)))|0) + dayPart + b - 1524.5;
        julianDay -= (timeZone + savingTime) / 24.0;
        julianDay -= 2451545.0;
        return julianDay;
    }

    toSiderealTime(julianDay: number): number {
        const centuries: number = julianDay / 36525.0;
        const siderealTime: number = (24110.54841 + (8640184.812866 * centuries) + (0.093104 * Math.pow(centuries, 2.0)) - (6.2E-6 * Math.pow(centuries, 3.0))) / 3600.0;
        return ((siderealTime / 24.0) - (<number>(siderealTime / 24.0)|0)) * 24.0;
    }

    /**
     * Inits the latitudeInDegrees and longitudeInDegrees where this compass is located from the id of the default time zone.
     * @private
     */
    initGeographicPoint() {
        let timeZoneGeographicPoints: any;
        if (Compass.timeZoneGeographicPointsReference != null){
            timeZoneGeographicPoints = /* get */Compass.timeZoneGeographicPointsReference;
        } else {
            timeZoneGeographicPoints = null;
        }
        if (timeZoneGeographicPoints == null){
            timeZoneGeographicPoints = <any>({});
            const apia: Compass.GeographicPoint = new Compass.GeographicPoint(-13.833333, -171.73334);
            /* put */(timeZoneGeographicPoints["Etc/GMT+11"] = apia);
            /* put */(timeZoneGeographicPoints["Pacific/Apia"] = apia);
            /* put */(timeZoneGeographicPoints["Pacific/Midway"] = new Compass.GeographicPoint(28.2, -177.35));
            /* put */(timeZoneGeographicPoints["Pacific/Niue"] = new Compass.GeographicPoint(-19.055, -169.92));
            /* put */(timeZoneGeographicPoints["Pacific/Pago_Pago"] = new Compass.GeographicPoint(-14.278055, -170.7025));
            /* put */(timeZoneGeographicPoints["Pacific/Samoa"] = apia);
            /* put */(timeZoneGeographicPoints["US/Samoa"] = apia);
            /* put */(timeZoneGeographicPoints["America/Adak"] = new Compass.GeographicPoint(51.88, -176.65805));
            /* put */(timeZoneGeographicPoints["America/Atka"] = new Compass.GeographicPoint(52.19611, -174.20056));
            const honolulu: Compass.GeographicPoint = new Compass.GeographicPoint(21.306944, -157.85834);
            /* put */(timeZoneGeographicPoints["Etc/GMT+10"] = honolulu);
            /* put */(timeZoneGeographicPoints["Pacific/Fakaofo"] = new Compass.GeographicPoint(-9.3653, -171.215));
            /* put */(timeZoneGeographicPoints["Pacific/Honolulu"] = honolulu);
            /* put */(timeZoneGeographicPoints["Pacific/Johnston"] = new Compass.GeographicPoint(16.75, -169.517));
            /* put */(timeZoneGeographicPoints["Pacific/Rarotonga"] = new Compass.GeographicPoint(-21.233, -159.783));
            /* put */(timeZoneGeographicPoints["Pacific/Tahiti"] = new Compass.GeographicPoint(-17.533333, -149.56667));
            /* put */(timeZoneGeographicPoints["SystemV/HST10"] = honolulu);
            /* put */(timeZoneGeographicPoints["US/Aleutian"] = new Compass.GeographicPoint(54.817, 164.033));
            /* put */(timeZoneGeographicPoints["US/Hawaii"] = honolulu);
            /* put */(timeZoneGeographicPoints["Pacific/Marquesas"] = new Compass.GeographicPoint(-9.45, -139.38));
            const anchorage: Compass.GeographicPoint = new Compass.GeographicPoint(61.218056, -149.90028);
            /* put */(timeZoneGeographicPoints["America/Anchorage"] = anchorage);
            /* put */(timeZoneGeographicPoints["America/Juneau"] = new Compass.GeographicPoint(58.301945, -134.41972));
            /* put */(timeZoneGeographicPoints["America/Nome"] = new Compass.GeographicPoint(64.501114, -165.40639));
            /* put */(timeZoneGeographicPoints["America/Yakutat"] = new Compass.GeographicPoint(59.546944, -139.72722));
            /* put */(timeZoneGeographicPoints["Etc/GMT+9"] = anchorage);
            /* put */(timeZoneGeographicPoints["Pacific/Gambier"] = new Compass.GeographicPoint(-23.1178, -134.97));
            /* put */(timeZoneGeographicPoints["SystemV/YST9"] = anchorage);
            /* put */(timeZoneGeographicPoints["SystemV/YST9YDT"] = anchorage);
            /* put */(timeZoneGeographicPoints["US/Alaska"] = anchorage);
            /* put */(timeZoneGeographicPoints["America/Dawson"] = new Compass.GeographicPoint(64.066666, -139.41667));
            /* put */(timeZoneGeographicPoints["America/Ensenada"] = new Compass.GeographicPoint(31.866667, -116.61667));
            const losAngeles: Compass.GeographicPoint = new Compass.GeographicPoint(34.052223, -118.242775);
            /* put */(timeZoneGeographicPoints["America/Los_Angeles"] = losAngeles);
            /* put */(timeZoneGeographicPoints["America/Santa_Isabel"] = new Compass.GeographicPoint(28.383333, -113.35));
            /* put */(timeZoneGeographicPoints["America/Tijuana"] = new Compass.GeographicPoint(32.533333, -117.01667));
            /* put */(timeZoneGeographicPoints["America/Vancouver"] = new Compass.GeographicPoint(49.25, -123.13333));
            /* put */(timeZoneGeographicPoints["America/Whitehorse"] = new Compass.GeographicPoint(60.716667, -135.05));
            /* put */(timeZoneGeographicPoints["Canada/Pacific"] = new Compass.GeographicPoint(49.25, -123.13333));
            /* put */(timeZoneGeographicPoints["Canada/Yukon"] = new Compass.GeographicPoint(60.716667, -135.05));
            /* put */(timeZoneGeographicPoints["Etc/GMT+8"] = losAngeles);
            /* put */(timeZoneGeographicPoints["Mexico/BajaNorte"] = new Compass.GeographicPoint(32.533333, -117.01667));
            /* put */(timeZoneGeographicPoints["Pacific/Pitcairn"] = new Compass.GeographicPoint(-25.0667, -130.1));
            /* put */(timeZoneGeographicPoints["SystemV/PST8"] = losAngeles);
            /* put */(timeZoneGeographicPoints["SystemV/PST8PDT"] = losAngeles);
            /* put */(timeZoneGeographicPoints["US/Pacific"] = losAngeles);
            /* put */(timeZoneGeographicPoints["US/Pacific-New"] = losAngeles);
            /* put */(timeZoneGeographicPoints["America/Boise"] = new Compass.GeographicPoint(43.61361, -116.2025));
            /* put */(timeZoneGeographicPoints["America/Cambridge_Bay"] = new Compass.GeographicPoint(69.11667, -105.03333));
            /* put */(timeZoneGeographicPoints["America/Chihuahua"] = new Compass.GeographicPoint(28.633333, -106.083336));
            /* put */(timeZoneGeographicPoints["America/Dawson_Creek"] = new Compass.GeographicPoint(55.766666, -120.23333));
            const denver: Compass.GeographicPoint = new Compass.GeographicPoint(39.739166, -104.98417);
            /* put */(timeZoneGeographicPoints["America/Denver"] = denver);
            /* put */(timeZoneGeographicPoints["America/Edmonton"] = new Compass.GeographicPoint(53.55, -113.5));
            /* put */(timeZoneGeographicPoints["America/Hermosillo"] = new Compass.GeographicPoint(29.066668, -110.96667));
            /* put */(timeZoneGeographicPoints["America/Inuvik"] = new Compass.GeographicPoint(68.35, -133.7));
            /* put */(timeZoneGeographicPoints["America/Mazatlan"] = new Compass.GeographicPoint(23.216667, -106.416664));
            /* put */(timeZoneGeographicPoints["America/Ojinaga"] = new Compass.GeographicPoint(29.566668, -104.416664));
            /* put */(timeZoneGeographicPoints["America/Phoenix"] = new Compass.GeographicPoint(33.448334, -112.07333));
            /* put */(timeZoneGeographicPoints["America/Shiprock"] = new Compass.GeographicPoint(36.785557, -108.686386));
            /* put */(timeZoneGeographicPoints["America/Yellowknife"] = new Compass.GeographicPoint(62.45, -114.35));
            /* put */(timeZoneGeographicPoints["Canada/Mountain"] = new Compass.GeographicPoint(53.55, -113.5));
            /* put */(timeZoneGeographicPoints["Etc/GMT+7"] = denver);
            /* put */(timeZoneGeographicPoints["Mexico/BajaSur"] = new Compass.GeographicPoint(32.567, -116.633));
            /* put */(timeZoneGeographicPoints["SystemV/MST7"] = denver);
            /* put */(timeZoneGeographicPoints["SystemV/MST7MDT"] = denver);
            /* put */(timeZoneGeographicPoints["US/Arizona"] = new Compass.GeographicPoint(33.448334, -112.07333));
            /* put */(timeZoneGeographicPoints["US/Mountain"] = denver);
            /* put */(timeZoneGeographicPoints["America/Belize"] = new Compass.GeographicPoint(17.483334, -88.183334));
            /* put */(timeZoneGeographicPoints["America/Cancun"] = new Compass.GeographicPoint(21.166668, -86.833336));
            const chicago: Compass.GeographicPoint = new Compass.GeographicPoint(41.85, -87.65);
            /* put */(timeZoneGeographicPoints["America/Chicago"] = chicago);
            /* put */(timeZoneGeographicPoints["America/Costa_Rica"] = new Compass.GeographicPoint(9.933333, -84.083336));
            /* put */(timeZoneGeographicPoints["America/El_Salvador"] = new Compass.GeographicPoint(13.7086115, -89.20306));
            /* put */(timeZoneGeographicPoints["America/Guatemala"] = new Compass.GeographicPoint(14.621111, -90.52695));
            /* put */(timeZoneGeographicPoints["America/Knox_IN"] = new Compass.GeographicPoint(41.295834, -86.625));
            /* put */(timeZoneGeographicPoints["America/Managua"] = new Compass.GeographicPoint(12.150833, -86.26833));
            /* put */(timeZoneGeographicPoints["America/Matamoros"] = new Compass.GeographicPoint(25.883333, -97.5));
            /* put */(timeZoneGeographicPoints["America/Menominee"] = new Compass.GeographicPoint(45.107777, -87.61417));
            /* put */(timeZoneGeographicPoints["America/Merida"] = new Compass.GeographicPoint(20.966667, -89.61667));
            /* put */(timeZoneGeographicPoints["America/Mexico_City"] = new Compass.GeographicPoint(19.434168, -99.13861));
            /* put */(timeZoneGeographicPoints["America/Monterrey"] = new Compass.GeographicPoint(25.666668, -100.316666));
            /* put */(timeZoneGeographicPoints["America/Rainy_River"] = new Compass.GeographicPoint(48.716667, -94.566666));
            /* put */(timeZoneGeographicPoints["America/Rankin_Inlet"] = new Compass.GeographicPoint(62.816666, -92.083336));
            /* put */(timeZoneGeographicPoints["America/Regina"] = new Compass.GeographicPoint(50.45, -104.61667));
            /* put */(timeZoneGeographicPoints["America/Swift_Current"] = new Compass.GeographicPoint(50.283333, -107.76667));
            /* put */(timeZoneGeographicPoints["America/Tegucigalpa"] = new Compass.GeographicPoint(14.1, -87.21667));
            /* put */(timeZoneGeographicPoints["America/Winnipeg"] = new Compass.GeographicPoint(49.88333, -97.166664));
            /* put */(timeZoneGeographicPoints["Canada/Central"] = new Compass.GeographicPoint(50.45, -104.61667));
            /* put */(timeZoneGeographicPoints["Canada/East-Saskatchewan"] = new Compass.GeographicPoint(51.216667, -102.46667));
            /* put */(timeZoneGeographicPoints["Canada/Saskatchewan"] = new Compass.GeographicPoint(50.45, -104.61667));
            /* put */(timeZoneGeographicPoints["Chile/EasterIsland"] = new Compass.GeographicPoint(-27.15, -109.425));
            /* put */(timeZoneGeographicPoints["Etc/GMT+6"] = chicago);
            /* put */(timeZoneGeographicPoints["Mexico/General"] = new Compass.GeographicPoint(19.434168, -99.13861));
            /* put */(timeZoneGeographicPoints["Pacific/Easter"] = new Compass.GeographicPoint(-27.15, -109.425));
            /* put */(timeZoneGeographicPoints["Pacific/Galapagos"] = new Compass.GeographicPoint(-0.667, -90.55));
            /* put */(timeZoneGeographicPoints["SystemV/CST6"] = chicago);
            /* put */(timeZoneGeographicPoints["SystemV/CST6CDT"] = chicago);
            /* put */(timeZoneGeographicPoints["US/Central"] = chicago);
            /* put */(timeZoneGeographicPoints["US/Indiana-Starke"] = new Compass.GeographicPoint(41.295834, -86.625));
            /* put */(timeZoneGeographicPoints["America/Atikokan"] = new Compass.GeographicPoint(48.75, -91.61667));
            /* put */(timeZoneGeographicPoints["America/Bogota"] = new Compass.GeographicPoint(4.6, -74.083336));
            /* put */(timeZoneGeographicPoints["America/Cayman"] = new Compass.GeographicPoint(19.3, -81.38333));
            /* put */(timeZoneGeographicPoints["America/Coral_Harbour"] = new Compass.GeographicPoint(64.13333, -83.166664));
            /* put */(timeZoneGeographicPoints["America/Detroit"] = new Compass.GeographicPoint(42.33139, -83.04583));
            /* put */(timeZoneGeographicPoints["America/Fort_Wayne"] = new Compass.GeographicPoint(41.130554, -85.12889));
            /* put */(timeZoneGeographicPoints["America/Grand_Turk"] = new Compass.GeographicPoint(21.466667, -71.13333));
            /* put */(timeZoneGeographicPoints["America/Guayaquil"] = new Compass.GeographicPoint(-2.1666667, -79.9));
            /* put */(timeZoneGeographicPoints["America/Havana"] = new Compass.GeographicPoint(23.131945, -82.36417));
            /* put */(timeZoneGeographicPoints["America/Indianapolis"] = new Compass.GeographicPoint(39.768333, -86.15806));
            /* put */(timeZoneGeographicPoints["America/Iqaluit"] = new Compass.GeographicPoint(63.733334, -68.5));
            /* put */(timeZoneGeographicPoints["America/Jamaica"] = new Compass.GeographicPoint(18.0, -76.8));
            /* put */(timeZoneGeographicPoints["America/Lima"] = new Compass.GeographicPoint(-12.05, -77.05));
            /* put */(timeZoneGeographicPoints["America/Louisville"] = new Compass.GeographicPoint(38.254166, -85.759445));
            /* put */(timeZoneGeographicPoints["America/Montreal"] = new Compass.GeographicPoint(45.5, -73.583336));
            /* put */(timeZoneGeographicPoints["America/Nassau"] = new Compass.GeographicPoint(25.083334, -77.35));
            const newYork: Compass.GeographicPoint = new Compass.GeographicPoint(40.71417, -74.006386);
            /* put */(timeZoneGeographicPoints["America/New_York"] = newYork);
            /* put */(timeZoneGeographicPoints["America/Nipigon"] = new Compass.GeographicPoint(49.016666, -88.25));
            /* put */(timeZoneGeographicPoints["America/Panama"] = new Compass.GeographicPoint(8.966667, -79.53333));
            /* put */(timeZoneGeographicPoints["America/Pangnirtung"] = new Compass.GeographicPoint(66.13333, -65.75));
            /* put */(timeZoneGeographicPoints["America/Port-au-Prince"] = new Compass.GeographicPoint(18.539167, -72.335));
            /* put */(timeZoneGeographicPoints["America/Resolute"] = new Compass.GeographicPoint(74.683334, -94.9));
            /* put */(timeZoneGeographicPoints["America/Thunder_Bay"] = new Compass.GeographicPoint(48.4, -89.23333));
            /* put */(timeZoneGeographicPoints["America/Toronto"] = new Compass.GeographicPoint(43.666668, -79.416664));
            /* put */(timeZoneGeographicPoints["Canada/Eastern"] = new Compass.GeographicPoint(43.666668, -79.416664));
            /* put */(timeZoneGeographicPoints["Etc/GMT+5"] = newYork);
            /* put */(timeZoneGeographicPoints["SystemV/EST5"] = newYork);
            /* put */(timeZoneGeographicPoints["SystemV/EST5EDT"] = newYork);
            /* put */(timeZoneGeographicPoints["US/East-Indiana"] = new Compass.GeographicPoint(36.8381, -84.85));
            /* put */(timeZoneGeographicPoints["US/Eastern"] = newYork);
            /* put */(timeZoneGeographicPoints["US/Michigan"] = new Compass.GeographicPoint(42.33139, -83.04583));
            /* put */(timeZoneGeographicPoints["America/Caracas"] = new Compass.GeographicPoint(10.5, -66.916664));
            /* put */(timeZoneGeographicPoints["America/Anguilla"] = new Compass.GeographicPoint(18.216667, -63.05));
            /* put */(timeZoneGeographicPoints["America/Antigua"] = new Compass.GeographicPoint(17.116667, -61.85));
            /* put */(timeZoneGeographicPoints["America/Aruba"] = new Compass.GeographicPoint(10.541111, -72.9175));
            /* put */(timeZoneGeographicPoints["America/Asuncion"] = new Compass.GeographicPoint(-25.266666, -57.666668));
            /* put */(timeZoneGeographicPoints["America/Barbados"] = new Compass.GeographicPoint(13.1, -59.616665));
            /* put */(timeZoneGeographicPoints["America/Blanc-Sablon"] = new Compass.GeographicPoint(51.433334, -57.11667));
            /* put */(timeZoneGeographicPoints["America/Boa_Vista"] = new Compass.GeographicPoint(2.8166666, -60.666668));
            /* put */(timeZoneGeographicPoints["America/Campo_Grande"] = new Compass.GeographicPoint(-20.45, -54.616665));
            /* put */(timeZoneGeographicPoints["America/Cuiaba"] = new Compass.GeographicPoint(-15.583333, -56.083332));
            /* put */(timeZoneGeographicPoints["America/Curacao"] = new Compass.GeographicPoint(12.1167, -68.933));
            /* put */(timeZoneGeographicPoints["America/Dominica"] = new Compass.GeographicPoint(15.3, -61.4));
            /* put */(timeZoneGeographicPoints["America/Eirunepe"] = new Compass.GeographicPoint(-6.6666665, -69.86667));
            /* put */(timeZoneGeographicPoints["America/Glace_Bay"] = new Compass.GeographicPoint(46.2, -59.966667));
            /* put */(timeZoneGeographicPoints["America/Goose_Bay"] = new Compass.GeographicPoint(53.333332, -60.416668));
            /* put */(timeZoneGeographicPoints["America/Grenada"] = new Compass.GeographicPoint(12.05, -61.75));
            /* put */(timeZoneGeographicPoints["America/Guadeloupe"] = new Compass.GeographicPoint(16.233334, -61.516666));
            /* put */(timeZoneGeographicPoints["America/Guyana"] = new Compass.GeographicPoint(6.8, -58.166668));
            /* put */(timeZoneGeographicPoints["America/Halifax"] = new Compass.GeographicPoint(44.65, -63.6));
            /* put */(timeZoneGeographicPoints["America/La_Paz"] = new Compass.GeographicPoint(-16.5, -68.15));
            /* put */(timeZoneGeographicPoints["America/Manaus"] = new Compass.GeographicPoint(-3.1133332, -60.025276));
            /* put */(timeZoneGeographicPoints["America/Marigot"] = new Compass.GeographicPoint(18.073, 63.0844));
            /* put */(timeZoneGeographicPoints["America/Martinique"] = new Compass.GeographicPoint(14.6, -61.083332));
            /* put */(timeZoneGeographicPoints["America/Moncton"] = new Compass.GeographicPoint(46.083332, -64.76667));
            /* put */(timeZoneGeographicPoints["America/Montserrat"] = new Compass.GeographicPoint(16.7, -62.216667));
            /* put */(timeZoneGeographicPoints["America/Port_of_Spain"] = new Compass.GeographicPoint(10.65, -61.516666));
            /* put */(timeZoneGeographicPoints["America/Porto_Acre"] = new Compass.GeographicPoint(-9.587778, -67.53555));
            /* put */(timeZoneGeographicPoints["America/Porto_Velho"] = new Compass.GeographicPoint(-8.766666, -63.9));
            /* put */(timeZoneGeographicPoints["America/Puerto_Rico"] = new Compass.GeographicPoint(18.467, 66.117));
            /* put */(timeZoneGeographicPoints["America/Rio_Branco"] = new Compass.GeographicPoint(-9.966667, -67.8));
            const santiago: Compass.GeographicPoint = new Compass.GeographicPoint(-33.45, -70.666664);
            /* put */(timeZoneGeographicPoints["America/Santiago"] = santiago);
            /* put */(timeZoneGeographicPoints["America/Santo_Domingo"] = new Compass.GeographicPoint(18.466667, -69.9));
            /* put */(timeZoneGeographicPoints["America/St_Barthelemy"] = new Compass.GeographicPoint(17.8978, -62.851));
            /* put */(timeZoneGeographicPoints["America/St_Kitts"] = new Compass.GeographicPoint(17.3, -62.733));
            /* put */(timeZoneGeographicPoints["America/St_Lucia"] = new Compass.GeographicPoint(14.0167, -60.9833));
            /* put */(timeZoneGeographicPoints["America/St_Thomas"] = new Compass.GeographicPoint(18.3333, -64.9167));
            /* put */(timeZoneGeographicPoints["America/St_Vincent"] = new Compass.GeographicPoint(13.1667, -61.2333));
            /* put */(timeZoneGeographicPoints["America/Thule"] = new Compass.GeographicPoint(-54.27667, -36.511665));
            /* put */(timeZoneGeographicPoints["America/Tortola"] = new Compass.GeographicPoint(18.416666, -64.61667));
            /* put */(timeZoneGeographicPoints["America/Virgin"] = new Compass.GeographicPoint(18.34389, -64.931114));
            /* put */(timeZoneGeographicPoints["Antarctica/Palmer"] = new Compass.GeographicPoint(-64.25, -62.833));
            /* put */(timeZoneGeographicPoints["Atlantic/Bermuda"] = new Compass.GeographicPoint(32.294167, -64.78389));
            /* put */(timeZoneGeographicPoints["Atlantic/Stanley"] = new Compass.GeographicPoint(-51.7, -57.85));
            /* put */(timeZoneGeographicPoints["Brazil/Acre"] = new Compass.GeographicPoint(-10.883333, -45.083332));
            /* put */(timeZoneGeographicPoints["Brazil/West"] = new Compass.GeographicPoint(-10.883333, -45.083332));
            /* put */(timeZoneGeographicPoints["Canada/Atlantic"] = new Compass.GeographicPoint(44.65, -63.6));
            /* put */(timeZoneGeographicPoints["Chile/Continental"] = santiago);
            /* put */(timeZoneGeographicPoints["Etc/GMT+4"] = santiago);
            /* put */(timeZoneGeographicPoints["SystemV/AST4"] = new Compass.GeographicPoint(44.65, -63.6));
            /* put */(timeZoneGeographicPoints["SystemV/AST4ADT"] = new Compass.GeographicPoint(44.65, -63.6));
            /* put */(timeZoneGeographicPoints["America/St_Johns"] = new Compass.GeographicPoint(47.5675, -52.7072));
            /* put */(timeZoneGeographicPoints["Canada/Newfoundland"] = new Compass.GeographicPoint(47.5675, -52.7072));
            /* put */(timeZoneGeographicPoints["America/Araguaina"] = new Compass.GeographicPoint(-7.16, -48.0575));
            /* put */(timeZoneGeographicPoints["America/Bahia"] = new Compass.GeographicPoint(-12.983334, -38.516666));
            /* put */(timeZoneGeographicPoints["America/Belem"] = new Compass.GeographicPoint(-1.45, -48.483334));
            /* put */(timeZoneGeographicPoints["America/Buenos_Aires"] = new Compass.GeographicPoint(-34.5875, -58.6725));
            /* put */(timeZoneGeographicPoints["America/Catamarca"] = new Compass.GeographicPoint(-28.466667, -65.78333));
            /* put */(timeZoneGeographicPoints["America/Cayenne"] = new Compass.GeographicPoint(4.9333334, -52.333332));
            /* put */(timeZoneGeographicPoints["America/Cordoba"] = new Compass.GeographicPoint(-31.4, -64.183334));
            /* put */(timeZoneGeographicPoints["America/Fortaleza"] = new Compass.GeographicPoint(-3.7166667, -38.5));
            /* put */(timeZoneGeographicPoints["America/Godthab"] = new Compass.GeographicPoint(64.183334, -51.75));
            /* put */(timeZoneGeographicPoints["America/Jujuy"] = new Compass.GeographicPoint(-24.183332, -65.3));
            /* put */(timeZoneGeographicPoints["America/Maceio"] = new Compass.GeographicPoint(-9.666667, -35.716667));
            /* put */(timeZoneGeographicPoints["America/Mendoza"] = new Compass.GeographicPoint(-32.883335, -68.816666));
            /* put */(timeZoneGeographicPoints["America/Miquelon"] = new Compass.GeographicPoint(47.0975, -56.38139));
            /* put */(timeZoneGeographicPoints["America/Montevideo"] = new Compass.GeographicPoint(-34.858055, -56.170834));
            /* put */(timeZoneGeographicPoints["America/Paramaribo"] = new Compass.GeographicPoint(5.8333335, -55.166668));
            /* put */(timeZoneGeographicPoints["America/Recife"] = new Compass.GeographicPoint(-8.05, -34.9));
            /* put */(timeZoneGeographicPoints["America/Rosario"] = new Compass.GeographicPoint(-32.95111, -60.66639));
            /* put */(timeZoneGeographicPoints["America/Santarem"] = new Compass.GeographicPoint(-2.4333334, -54.7));
            const saoPaulo: Compass.GeographicPoint = new Compass.GeographicPoint(-23.533333, -46.616665);
            /* put */(timeZoneGeographicPoints["America/Sao_Paulo"] = saoPaulo);
            /* put */(timeZoneGeographicPoints["Antarctica/Rothera"] = new Compass.GeographicPoint(67.567, 68.133));
            /* put */(timeZoneGeographicPoints["Brazil/East"] = saoPaulo);
            /* put */(timeZoneGeographicPoints["Etc/GMT+3"] = saoPaulo);
            /* put */(timeZoneGeographicPoints["America/Noronha"] = new Compass.GeographicPoint(3.85, 25.417));
            const southGeorgia: Compass.GeographicPoint = new Compass.GeographicPoint(54.25, 36.75);
            /* put */(timeZoneGeographicPoints["Atlantic/South_Georgia"] = southGeorgia);
            /* put */(timeZoneGeographicPoints["Brazil/DeNoronha"] = new Compass.GeographicPoint(3.85, 25.417));
            /* put */(timeZoneGeographicPoints["Etc/GMT+2"] = southGeorgia);
            /* put */(timeZoneGeographicPoints["America/Scoresbysund"] = new Compass.GeographicPoint(70.48333, -21.966667));
            const azores: Compass.GeographicPoint = new Compass.GeographicPoint(37.483334, -2.5666666);
            /* put */(timeZoneGeographicPoints["Atlantic/Azores"] = azores);
            /* put */(timeZoneGeographicPoints["Atlantic/Cape_Verde"] = new Compass.GeographicPoint(14.916667, -23.516666));
            /* put */(timeZoneGeographicPoints["Etc/GMT+1"] = azores);
            /* put */(timeZoneGeographicPoints["Africa/Abidjan"] = new Compass.GeographicPoint(5.341111, -4.028056));
            /* put */(timeZoneGeographicPoints["Africa/Accra"] = new Compass.GeographicPoint(5.55, -0.2166667));
            /* put */(timeZoneGeographicPoints["Africa/Bamako"] = new Compass.GeographicPoint(12.65, -8.0));
            /* put */(timeZoneGeographicPoints["Africa/Banjul"] = new Compass.GeographicPoint(13.453055, -16.5775));
            /* put */(timeZoneGeographicPoints["Africa/Bissau"] = new Compass.GeographicPoint(11.85, -15.583333));
            /* put */(timeZoneGeographicPoints["Africa/Casablanca"] = new Compass.GeographicPoint(33.593056, -7.616389));
            /* put */(timeZoneGeographicPoints["Africa/Conakry"] = new Compass.GeographicPoint(9.509167, -13.712222));
            /* put */(timeZoneGeographicPoints["Africa/Dakar"] = new Compass.GeographicPoint(14.670834, -17.438055));
            /* put */(timeZoneGeographicPoints["Africa/El_Aaiun"] = new Compass.GeographicPoint(27.15361, -13.203333));
            /* put */(timeZoneGeographicPoints["Africa/Freetown"] = new Compass.GeographicPoint(8.49, -13.234167));
            /* put */(timeZoneGeographicPoints["Africa/Lome"] = new Compass.GeographicPoint(6.131944, 1.2227778));
            /* put */(timeZoneGeographicPoints["Africa/Monrovia"] = new Compass.GeographicPoint(6.3105555, -10.804722));
            /* put */(timeZoneGeographicPoints["Africa/Nouakchott"] = new Compass.GeographicPoint(18.08639, -15.975278));
            /* put */(timeZoneGeographicPoints["Africa/Ouagadougou"] = new Compass.GeographicPoint(12.370277, -1.5247222));
            /* put */(timeZoneGeographicPoints["Africa/Sao_Tome"] = new Compass.GeographicPoint(0.3333333, 6.733333));
            /* put */(timeZoneGeographicPoints["Africa/Timbuktu"] = new Compass.GeographicPoint(16.766666, -3.0166667));
            /* put */(timeZoneGeographicPoints["America/Danmarkshavn"] = new Compass.GeographicPoint(76.767, 18.667));
            /* put */(timeZoneGeographicPoints["Atlantic/Canary"] = new Compass.GeographicPoint(28.45, -16.233334));
            /* put */(timeZoneGeographicPoints["Atlantic/Faeroe"] = new Compass.GeographicPoint(62.016666, -6.766667));
            /* put */(timeZoneGeographicPoints["Atlantic/Faroe"] = new Compass.GeographicPoint(62.016666, -6.766667));
            /* put */(timeZoneGeographicPoints["Atlantic/Madeira"] = new Compass.GeographicPoint(32.633335, -16.9));
            /* put */(timeZoneGeographicPoints["Atlantic/Reykjavik"] = new Compass.GeographicPoint(64.15, -21.95));
            /* put */(timeZoneGeographicPoints["Atlantic/St_Helena"] = new Compass.GeographicPoint(-15.933333, -5.7166667));
            const greenwich: Compass.GeographicPoint = new Compass.GeographicPoint(51.466667, 0.0);
            /* put */(timeZoneGeographicPoints["Etc/GMT"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/GMT+0"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/GMT-0"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/GMT0"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/Greenwich"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/UCT"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/UTC"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/Universal"] = greenwich);
            /* put */(timeZoneGeographicPoints["Etc/Zulu"] = greenwich);
            /* put */(timeZoneGeographicPoints["Europe/Belfast"] = new Compass.GeographicPoint(54.583332, -5.933333));
            /* put */(timeZoneGeographicPoints["Europe/Dublin"] = new Compass.GeographicPoint(53.333057, -6.248889));
            /* put */(timeZoneGeographicPoints["Europe/Guernsey"] = new Compass.GeographicPoint(49.45, -2.533));
            /* put */(timeZoneGeographicPoints["Europe/Isle_of_Man"] = new Compass.GeographicPoint(54.14521, -4.48172));
            /* put */(timeZoneGeographicPoints["Europe/Jersey"] = new Compass.GeographicPoint(49.2, -2.117));
            /* put */(timeZoneGeographicPoints["Europe/Lisbon"] = new Compass.GeographicPoint(38.716667, -9.133333));
            /* put */(timeZoneGeographicPoints["Europe/London"] = new Compass.GeographicPoint(51.5, -0.116667));
            /* put */(timeZoneGeographicPoints["Africa/Algiers"] = new Compass.GeographicPoint(36.763054, 3.0505557));
            /* put */(timeZoneGeographicPoints["Africa/Bangui"] = new Compass.GeographicPoint(4.366667, 18.583334));
            /* put */(timeZoneGeographicPoints["Africa/Brazzaville"] = new Compass.GeographicPoint(-4.2591667, 15.284722));
            /* put */(timeZoneGeographicPoints["Africa/Ceuta"] = new Compass.GeographicPoint(35.890278, -5.3075));
            /* put */(timeZoneGeographicPoints["Africa/Douala"] = new Compass.GeographicPoint(4.0502777, 9.7));
            /* put */(timeZoneGeographicPoints["Africa/Kinshasa"] = new Compass.GeographicPoint(-4.3, 15.3));
            /* put */(timeZoneGeographicPoints["Africa/Lagos"] = new Compass.GeographicPoint(6.4530554, 3.3958333));
            /* put */(timeZoneGeographicPoints["Africa/Libreville"] = new Compass.GeographicPoint(0.3833333, 9.45));
            /* put */(timeZoneGeographicPoints["Africa/Luanda"] = new Compass.GeographicPoint(-8.838333, 13.234445));
            /* put */(timeZoneGeographicPoints["Africa/Malabo"] = new Compass.GeographicPoint(3.75, 8.783333));
            /* put */(timeZoneGeographicPoints["Africa/Ndjamena"] = new Compass.GeographicPoint(12.113055, 15.049167));
            /* put */(timeZoneGeographicPoints["Africa/Niamey"] = new Compass.GeographicPoint(13.516666, 2.1166668));
            /* put */(timeZoneGeographicPoints["Africa/Porto-Novo"] = new Compass.GeographicPoint(6.483333, 2.6166668));
            /* put */(timeZoneGeographicPoints["Africa/Tunis"] = new Compass.GeographicPoint(36.802776, 10.179722));
            /* put */(timeZoneGeographicPoints["Africa/Windhoek"] = new Compass.GeographicPoint(-22.57, 17.08361));
            /* put */(timeZoneGeographicPoints["Arctic/Longyearbyen"] = new Compass.GeographicPoint(78.21667, 15.633333));
            /* put */(timeZoneGeographicPoints["Atlantic/Jan_Mayen"] = new Compass.GeographicPoint(71.0, -8.333));
            const paris: Compass.GeographicPoint = new Compass.GeographicPoint(48.86667, 2.333333);
            /* put */(timeZoneGeographicPoints["Etc/GMT-1"] = paris);
            /* put */(timeZoneGeographicPoints["Europe/Amsterdam"] = new Compass.GeographicPoint(52.35, 4.9166665));
            /* put */(timeZoneGeographicPoints["Europe/Andorra"] = new Compass.GeographicPoint(42.5, 1.5166667));
            /* put */(timeZoneGeographicPoints["Europe/Belgrade"] = new Compass.GeographicPoint(44.81861, 20.468056));
            /* put */(timeZoneGeographicPoints["Europe/Berlin"] = new Compass.GeographicPoint(52.516666, 13.4));
            /* put */(timeZoneGeographicPoints["Europe/Bratislava"] = new Compass.GeographicPoint(48.15, 17.116667));
            /* put */(timeZoneGeographicPoints["Europe/Brussels"] = new Compass.GeographicPoint(50.833332, 4.333333));
            /* put */(timeZoneGeographicPoints["Europe/Budapest"] = new Compass.GeographicPoint(47.5, 19.083334));
            /* put */(timeZoneGeographicPoints["Europe/Copenhagen"] = new Compass.GeographicPoint(55.666668, 12.583333));
            /* put */(timeZoneGeographicPoints["Europe/Gibraltar"] = new Compass.GeographicPoint(36.133335, -5.35));
            /* put */(timeZoneGeographicPoints["Europe/Ljubljana"] = new Compass.GeographicPoint(46.05528, 14.514444));
            /* put */(timeZoneGeographicPoints["Europe/Luxembourg"] = new Compass.GeographicPoint(49.611668, 6.13));
            /* put */(timeZoneGeographicPoints["Europe/Madrid"] = new Compass.GeographicPoint(40.4, -3.6833334));
            /* put */(timeZoneGeographicPoints["Europe/Malta"] = new Compass.GeographicPoint(35.899723, 14.514722));
            /* put */(timeZoneGeographicPoints["Europe/Monaco"] = new Compass.GeographicPoint(43.733334, 7.4166665));
            /* put */(timeZoneGeographicPoints["Europe/Oslo"] = new Compass.GeographicPoint(59.916668, 10.75));
            /* put */(timeZoneGeographicPoints["Europe/Paris"] = paris);
            /* put */(timeZoneGeographicPoints["Europe/Podgorica"] = new Compass.GeographicPoint(42.441113, 19.26361));
            /* put */(timeZoneGeographicPoints["Europe/Prague"] = new Compass.GeographicPoint(50.083332, 14.466667));
            /* put */(timeZoneGeographicPoints["Europe/Rome"] = new Compass.GeographicPoint(41.9, 12.483334));
            /* put */(timeZoneGeographicPoints["Europe/San_Marino"] = new Compass.GeographicPoint(43.933334, 12.45));
            /* put */(timeZoneGeographicPoints["Europe/Sarajevo"] = new Compass.GeographicPoint(43.85, 18.383333));
            /* put */(timeZoneGeographicPoints["Europe/Skopje"] = new Compass.GeographicPoint(42.0, 21.433332));
            /* put */(timeZoneGeographicPoints["Europe/Stockholm"] = new Compass.GeographicPoint(59.333332, 18.05));
            /* put */(timeZoneGeographicPoints["Europe/Tirane"] = new Compass.GeographicPoint(41.3275, 19.81889));
            /* put */(timeZoneGeographicPoints["Europe/Vaduz"] = new Compass.GeographicPoint(47.133335, 9.516666));
            /* put */(timeZoneGeographicPoints["Europe/Vatican"] = new Compass.GeographicPoint(41.9, 12.45));
            /* put */(timeZoneGeographicPoints["Europe/Vienna"] = new Compass.GeographicPoint(48.2, 16.366667));
            /* put */(timeZoneGeographicPoints["Europe/Warsaw"] = new Compass.GeographicPoint(52.25, 21.0));
            /* put */(timeZoneGeographicPoints["Europe/Zagreb"] = new Compass.GeographicPoint(45.8, 16.0));
            /* put */(timeZoneGeographicPoints["Europe/Zurich"] = new Compass.GeographicPoint(47.366665, 8.55));
            /* put */(timeZoneGeographicPoints["Africa/Blantyre"] = new Compass.GeographicPoint(-15.783333, 35.0));
            /* put */(timeZoneGeographicPoints["Africa/Bujumbura"] = new Compass.GeographicPoint(-3.376111, 29.36));
            /* put */(timeZoneGeographicPoints["Africa/Cairo"] = new Compass.GeographicPoint(30.05, 31.25));
            /* put */(timeZoneGeographicPoints["Africa/Gaborone"] = new Compass.GeographicPoint(-24.646389, 25.911945));
            /* put */(timeZoneGeographicPoints["Africa/Harare"] = new Compass.GeographicPoint(-17.817778, 31.044722));
            /* put */(timeZoneGeographicPoints["Africa/Johannesburg"] = new Compass.GeographicPoint(-26.2, 28.083334));
            /* put */(timeZoneGeographicPoints["Africa/Kigali"] = new Compass.GeographicPoint(-1.9536111, 30.060556));
            /* put */(timeZoneGeographicPoints["Africa/Lubumbashi"] = new Compass.GeographicPoint(-11.666667, 27.466667));
            /* put */(timeZoneGeographicPoints["Africa/Lusaka"] = new Compass.GeographicPoint(-15.416667, 28.283333));
            /* put */(timeZoneGeographicPoints["Africa/Maputo"] = new Compass.GeographicPoint(-25.965279, 32.58917));
            /* put */(timeZoneGeographicPoints["Africa/Maseru"] = new Compass.GeographicPoint(-29.316668, 27.483334));
            /* put */(timeZoneGeographicPoints["Africa/Mbabane"] = new Compass.GeographicPoint(-26.316668, 31.133333));
            /* put */(timeZoneGeographicPoints["Africa/Tripoli"] = new Compass.GeographicPoint(32.8925, 13.18));
            /* put */(timeZoneGeographicPoints["Asia/Amman"] = new Compass.GeographicPoint(31.95, 35.933334));
            /* put */(timeZoneGeographicPoints["Asia/Beirut"] = new Compass.GeographicPoint(33.871944, 35.509724));
            /* put */(timeZoneGeographicPoints["Asia/Damascus"] = new Compass.GeographicPoint(33.5, 36.3));
            /* put */(timeZoneGeographicPoints["Asia/Gaza"] = new Compass.GeographicPoint(31.5, 34.466667));
            /* put */(timeZoneGeographicPoints["Asia/Istanbul"] = new Compass.GeographicPoint(41.018612, 28.964722));
            /* put */(timeZoneGeographicPoints["Asia/Jerusalem"] = new Compass.GeographicPoint(31.78, 35.23));
            /* put */(timeZoneGeographicPoints["Asia/Nicosia"] = new Compass.GeographicPoint(35.166668, 33.366665));
            /* put */(timeZoneGeographicPoints["Asia/Tel_Aviv"] = new Compass.GeographicPoint(32.066666, 34.766666));
            const athens: Compass.GeographicPoint = new Compass.GeographicPoint(37.983334, 23.733334);
            /* put */(timeZoneGeographicPoints["Etc/GMT-2"] = athens);
            /* put */(timeZoneGeographicPoints["Europe/Athens"] = new Compass.GeographicPoint(37.983334, 23.733334));
            /* put */(timeZoneGeographicPoints["Europe/Bucharest"] = new Compass.GeographicPoint(44.433334, 26.1));
            /* put */(timeZoneGeographicPoints["Europe/Chisinau"] = new Compass.GeographicPoint(47.005554, 28.8575));
            /* put */(timeZoneGeographicPoints["Europe/Helsinki"] = new Compass.GeographicPoint(60.175556, 24.934166));
            /* put */(timeZoneGeographicPoints["Europe/Istanbul"] = new Compass.GeographicPoint(41.018612, 28.964722));
            /* put */(timeZoneGeographicPoints["Europe/Kaliningrad"] = new Compass.GeographicPoint(54.71, 20.5));
            /* put */(timeZoneGeographicPoints["Europe/Kiev"] = new Compass.GeographicPoint(50.433334, 30.516666));
            /* put */(timeZoneGeographicPoints["Europe/Mariehamn"] = new Compass.GeographicPoint(60.1, 19.95));
            /* put */(timeZoneGeographicPoints["Europe/Minsk"] = new Compass.GeographicPoint(53.9, 27.566668));
            /* put */(timeZoneGeographicPoints["Europe/Nicosia"] = new Compass.GeographicPoint(35.166668, 33.366665));
            /* put */(timeZoneGeographicPoints["Europe/Riga"] = new Compass.GeographicPoint(56.95, 24.1));
            /* put */(timeZoneGeographicPoints["Europe/Simferopol"] = new Compass.GeographicPoint(44.95, 34.1));
            /* put */(timeZoneGeographicPoints["Europe/Sofia"] = new Compass.GeographicPoint(42.683334, 23.316668));
            /* put */(timeZoneGeographicPoints["Europe/Tallinn"] = new Compass.GeographicPoint(59.433887, 24.728056));
            /* put */(timeZoneGeographicPoints["Europe/Tiraspol"] = new Compass.GeographicPoint(46.84028, 29.643333));
            /* put */(timeZoneGeographicPoints["Europe/Uzhgorod"] = new Compass.GeographicPoint(48.616665, 22.3));
            /* put */(timeZoneGeographicPoints["Europe/Vilnius"] = new Compass.GeographicPoint(54.683334, 25.316668));
            /* put */(timeZoneGeographicPoints["Europe/Zaporozhye"] = new Compass.GeographicPoint(47.833, 35.1667));
            /* put */(timeZoneGeographicPoints["Africa/Addis_Ababa"] = new Compass.GeographicPoint(9.033333, 38.7));
            /* put */(timeZoneGeographicPoints["Africa/Asmara"] = new Compass.GeographicPoint(15.333333, 38.933334));
            /* put */(timeZoneGeographicPoints["Africa/Asmera"] = new Compass.GeographicPoint(15.333333, 38.933334));
            /* put */(timeZoneGeographicPoints["Africa/Dar_es_Salaam"] = new Compass.GeographicPoint(-6.8, 39.283333));
            /* put */(timeZoneGeographicPoints["Africa/Djibouti"] = new Compass.GeographicPoint(11.595, 43.148056));
            /* put */(timeZoneGeographicPoints["Africa/Kampala"] = new Compass.GeographicPoint(0.3155556, 32.565556));
            /* put */(timeZoneGeographicPoints["Africa/Khartoum"] = new Compass.GeographicPoint(15.588056, 32.53417));
            /* put */(timeZoneGeographicPoints["Africa/Mogadishu"] = new Compass.GeographicPoint(2.0666666, 45.366665));
            /* put */(timeZoneGeographicPoints["Africa/Nairobi"] = new Compass.GeographicPoint(-1.2833333, 36.816666));
            /* put */(timeZoneGeographicPoints["Antarctica/Syowa"] = new Compass.GeographicPoint(-69.0, 39.5833));
            /* put */(timeZoneGeographicPoints["Asia/Aden"] = new Compass.GeographicPoint(12.779445, 45.036667));
            /* put */(timeZoneGeographicPoints["Asia/Baghdad"] = new Compass.GeographicPoint(33.33861, 44.39389));
            /* put */(timeZoneGeographicPoints["Asia/Bahrain"] = new Compass.GeographicPoint(26.23611, 50.583057));
            /* put */(timeZoneGeographicPoints["Asia/Kuwait"] = new Compass.GeographicPoint(29.369722, 47.978333));
            /* put */(timeZoneGeographicPoints["Asia/Qatar"] = new Compass.GeographicPoint(25.286667, 51.533333));
            /* put */(timeZoneGeographicPoints["Asia/Riyadh"] = new Compass.GeographicPoint(24.640833, 46.772778));
            const moscow: Compass.GeographicPoint = new Compass.GeographicPoint(55.752224, 37.615555);
            /* put */(timeZoneGeographicPoints["Etc/GMT-3"] = moscow);
            /* put */(timeZoneGeographicPoints["Europe/Moscow"] = moscow);
            /* put */(timeZoneGeographicPoints["Europe/Volgograd"] = new Compass.GeographicPoint(48.80472, 44.585835));
            /* put */(timeZoneGeographicPoints["Indian/Antananarivo"] = new Compass.GeographicPoint(-18.916666, 47.516666));
            /* put */(timeZoneGeographicPoints["Indian/Comoro"] = new Compass.GeographicPoint(-11.704166, 43.240276));
            /* put */(timeZoneGeographicPoints["Indian/Mayotte"] = new Compass.GeographicPoint(-12.779445, 45.227222));
            /* put */(timeZoneGeographicPoints["Asia/Riyadh87"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Asia/Riyadh88"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Asia/Riyadh89"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Mideast/Riyadh87"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Mideast/Riyadh88"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Mideast/Riyadh89"] = new Compass.GeographicPoint(24.640833, 46.772778));
            /* put */(timeZoneGeographicPoints["Asia/Tehran"] = new Compass.GeographicPoint(35.671944, 51.424446));
            /* put */(timeZoneGeographicPoints["Asia/Baku"] = new Compass.GeographicPoint(40.39528, 49.88222));
            const dubai: Compass.GeographicPoint = new Compass.GeographicPoint(25.252222, 55.28);
            /* put */(timeZoneGeographicPoints["Asia/Dubai"] = dubai);
            /* put */(timeZoneGeographicPoints["Asia/Muscat"] = new Compass.GeographicPoint(23.613333, 58.593334));
            /* put */(timeZoneGeographicPoints["Asia/Tbilisi"] = new Compass.GeographicPoint(41.725, 44.790833));
            /* put */(timeZoneGeographicPoints["Asia/Yerevan"] = new Compass.GeographicPoint(40.18111, 44.51361));
            /* put */(timeZoneGeographicPoints["Etc/GMT-4"] = dubai);
            /* put */(timeZoneGeographicPoints["Europe/Samara"] = new Compass.GeographicPoint(53.2, 50.15));
            /* put */(timeZoneGeographicPoints["Indian/Mahe"] = new Compass.GeographicPoint(-4.616667, 55.45));
            /* put */(timeZoneGeographicPoints["Indian/Mauritius"] = new Compass.GeographicPoint(-20.161945, 57.49889));
            /* put */(timeZoneGeographicPoints["Indian/Reunion"] = new Compass.GeographicPoint(-20.866667, 55.466667));
            /* put */(timeZoneGeographicPoints["Asia/Kabul"] = new Compass.GeographicPoint(34.516666, 69.183334));
            /* put */(timeZoneGeographicPoints["Antarctica/Davis"] = new Compass.GeographicPoint(-68.5764, 77.9689));
            /* put */(timeZoneGeographicPoints["Antarctica/Mawson"] = new Compass.GeographicPoint(-53.104, 73.514));
            /* put */(timeZoneGeographicPoints["Asia/Aqtau"] = new Compass.GeographicPoint(43.65, 51.2));
            /* put */(timeZoneGeographicPoints["Asia/Aqtobe"] = new Compass.GeographicPoint(50.298054, 57.18139));
            /* put */(timeZoneGeographicPoints["Asia/Ashgabat"] = new Compass.GeographicPoint(37.95, 58.383335));
            /* put */(timeZoneGeographicPoints["Asia/Ashkhabad"] = new Compass.GeographicPoint(37.95, 58.383335));
            /* put */(timeZoneGeographicPoints["Asia/Dushanbe"] = new Compass.GeographicPoint(38.56, 68.77389));
            /* put */(timeZoneGeographicPoints["Asia/Karachi"] = new Compass.GeographicPoint(24.866667, 67.05));
            /* put */(timeZoneGeographicPoints["Asia/Oral"] = new Compass.GeographicPoint(51.233334, 51.366665));
            /* put */(timeZoneGeographicPoints["Asia/Samarkand"] = new Compass.GeographicPoint(39.654167, 66.959724));
            /* put */(timeZoneGeographicPoints["Asia/Tashkent"] = new Compass.GeographicPoint(41.316666, 69.25));
            /* put */(timeZoneGeographicPoints["Asia/Yekaterinburg"] = new Compass.GeographicPoint(56.85, 60.6));
            const calcutta: Compass.GeographicPoint = new Compass.GeographicPoint(22.569721, 88.36972);
            /* put */(timeZoneGeographicPoints["Etc/GMT-5"] = calcutta);
            /* put */(timeZoneGeographicPoints["Indian/Kerguelen"] = new Compass.GeographicPoint(-49.25, 69.583));
            /* put */(timeZoneGeographicPoints["Indian/Maldives"] = new Compass.GeographicPoint(4.1666665, 73.5));
            /* put */(timeZoneGeographicPoints["Asia/Calcutta"] = calcutta);
            /* put */(timeZoneGeographicPoints["Asia/Colombo"] = new Compass.GeographicPoint(6.9319444, 79.84778));
            /* put */(timeZoneGeographicPoints["Asia/Kolkata"] = calcutta);
            /* put */(timeZoneGeographicPoints["Asia/Kathmandu"] = new Compass.GeographicPoint(27.716667, 85.316666));
            /* put */(timeZoneGeographicPoints["Asia/Katmandu"] = new Compass.GeographicPoint(27.716667, 85.316666));
            /* put */(timeZoneGeographicPoints["Antarctica/Vostok"] = new Compass.GeographicPoint(-78.4644, 106.8372));
            /* put */(timeZoneGeographicPoints["Asia/Almaty"] = new Compass.GeographicPoint(43.25, 76.95));
            /* put */(timeZoneGeographicPoints["Asia/Bishkek"] = new Compass.GeographicPoint(42.873055, 74.60028));
            const dacca: Compass.GeographicPoint = new Compass.GeographicPoint(23.723055, 90.40861);
            /* put */(timeZoneGeographicPoints["Asia/Dacca"] = dacca);
            /* put */(timeZoneGeographicPoints["Asia/Dhaka"] = dacca);
            /* put */(timeZoneGeographicPoints["Asia/Novokuznetsk"] = new Compass.GeographicPoint(53.75, 87.1));
            /* put */(timeZoneGeographicPoints["Asia/Novosibirsk"] = new Compass.GeographicPoint(55.04111, 82.93444));
            /* put */(timeZoneGeographicPoints["Asia/Omsk"] = new Compass.GeographicPoint(55.0, 73.4));
            /* put */(timeZoneGeographicPoints["Asia/Qyzylorda"] = new Compass.GeographicPoint(44.85278, 65.50916));
            /* put */(timeZoneGeographicPoints["Asia/Thimbu"] = new Compass.GeographicPoint(27.483334, 89.6));
            /* put */(timeZoneGeographicPoints["Asia/Thimphu"] = new Compass.GeographicPoint(27.483334, 89.6));
            /* put */(timeZoneGeographicPoints["Etc/GMT-6"] = dacca);
            /* put */(timeZoneGeographicPoints["Indian/Chagos"] = new Compass.GeographicPoint(-6.0, 71.5));
            /* put */(timeZoneGeographicPoints["Asia/Rangoon"] = new Compass.GeographicPoint(16.783333, 96.166664));
            /* put */(timeZoneGeographicPoints["Indian/Cocos"] = new Compass.GeographicPoint(-12.1167, 96.9));
            const bangkok: Compass.GeographicPoint = new Compass.GeographicPoint(13.75, 100.51667);
            /* put */(timeZoneGeographicPoints["Asia/Bangkok"] = bangkok);
            /* put */(timeZoneGeographicPoints["Asia/Ho_Chi_Minh"] = new Compass.GeographicPoint(10.75, 106.666664));
            /* put */(timeZoneGeographicPoints["Asia/Hovd"] = new Compass.GeographicPoint(48.016666, 91.63333));
            /* put */(timeZoneGeographicPoints["Asia/Jakarta"] = new Compass.GeographicPoint(-6.174444, 106.829445));
            /* put */(timeZoneGeographicPoints["Asia/Krasnoyarsk"] = new Compass.GeographicPoint(56.009724, 92.791664));
            /* put */(timeZoneGeographicPoints["Asia/Phnom_Penh"] = new Compass.GeographicPoint(11.55, 104.916664));
            /* put */(timeZoneGeographicPoints["Asia/Pontianak"] = new Compass.GeographicPoint(-0.0333333, 109.333336));
            /* put */(timeZoneGeographicPoints["Asia/Saigon"] = new Compass.GeographicPoint(10.75, 106.666664));
            /* put */(timeZoneGeographicPoints["Asia/Vientiane"] = new Compass.GeographicPoint(17.966667, 102.6));
            /* put */(timeZoneGeographicPoints["Etc/GMT-7"] = bangkok);
            /* put */(timeZoneGeographicPoints["Indian/Christmas"] = new Compass.GeographicPoint(-10.416667, 105.71667));
            /* put */(timeZoneGeographicPoints["Asia/Brunei"] = new Compass.GeographicPoint(4.883333, 114.933334));
            /* put */(timeZoneGeographicPoints["Asia/Choibalsan"] = new Compass.GeographicPoint(48.066666, 114.5));
            /* put */(timeZoneGeographicPoints["Asia/Chongqing"] = new Compass.GeographicPoint(29.562778, 106.55278));
            /* put */(timeZoneGeographicPoints["Asia/Chungking"] = new Compass.GeographicPoint(29.562778, 106.55278));
            /* put */(timeZoneGeographicPoints["Asia/Harbin"] = new Compass.GeographicPoint(45.75, 126.65));
            /* put */(timeZoneGeographicPoints["Asia/Hong_Kong"] = new Compass.GeographicPoint(22.283333, 114.15));
            /* put */(timeZoneGeographicPoints["Asia/Irkutsk"] = new Compass.GeographicPoint(52.266666, 104.333336));
            /* put */(timeZoneGeographicPoints["Asia/Kashgar"] = new Compass.GeographicPoint(39.391388, 76.04));
            /* put */(timeZoneGeographicPoints["Asia/Kuala_Lumpur"] = new Compass.GeographicPoint(3.1666667, 101.7));
            /* put */(timeZoneGeographicPoints["Asia/Kuching"] = new Compass.GeographicPoint(1.55, 110.333336));
            /* put */(timeZoneGeographicPoints["Asia/Macao"] = new Compass.GeographicPoint(22.2, 113.55));
            /* put */(timeZoneGeographicPoints["Asia/Macau"] = new Compass.GeographicPoint(22.2, 113.55));
            /* put */(timeZoneGeographicPoints["Asia/Makassar"] = new Compass.GeographicPoint(2.45, 99.78333));
            /* put */(timeZoneGeographicPoints["Asia/Manila"] = new Compass.GeographicPoint(14.604167, 120.98222));
            const shanghai: Compass.GeographicPoint = new Compass.GeographicPoint(31.005, 121.40861);
            /* put */(timeZoneGeographicPoints["Asia/Shanghai"] = shanghai);
            /* put */(timeZoneGeographicPoints["Asia/Singapore"] = new Compass.GeographicPoint(1.2930557, 103.855835));
            /* put */(timeZoneGeographicPoints["Asia/Taipei"] = new Compass.GeographicPoint(25.039167, 121.525));
            /* put */(timeZoneGeographicPoints["Asia/Ujung_Pandang"] = new Compass.GeographicPoint(-5.1305556, 119.406944));
            /* put */(timeZoneGeographicPoints["Asia/Ulaanbaatar"] = new Compass.GeographicPoint(47.916668, 106.916664));
            /* put */(timeZoneGeographicPoints["Asia/Ulan_Bator"] = new Compass.GeographicPoint(47.916668, 106.916664));
            /* put */(timeZoneGeographicPoints["Asia/Urumqi"] = new Compass.GeographicPoint(43.8, 87.583336));
            /* put */(timeZoneGeographicPoints["Australia/Perth"] = new Compass.GeographicPoint(-31.933332, 115.833336));
            /* put */(timeZoneGeographicPoints["Australia/West"] = new Compass.GeographicPoint(-31.933332, 115.833336));
            /* put */(timeZoneGeographicPoints["Etc/GMT-8"] = shanghai);
            /* put */(timeZoneGeographicPoints["Australia/Eucla"] = new Compass.GeographicPoint(-31.716667, 128.86667));
            /* put */(timeZoneGeographicPoints["Asia/Dili"] = new Compass.GeographicPoint(-8.55, 125.5833));
            /* put */(timeZoneGeographicPoints["Asia/Jayapura"] = new Compass.GeographicPoint(-2.5333333, 140.7));
            /* put */(timeZoneGeographicPoints["Asia/Pyongyang"] = new Compass.GeographicPoint(39.019444, 125.75472));
            /* put */(timeZoneGeographicPoints["Asia/Seoul"] = new Compass.GeographicPoint(37.566387, 126.999725));
            const tokyo: Compass.GeographicPoint = new Compass.GeographicPoint(35.685, 139.75139);
            /* put */(timeZoneGeographicPoints["Asia/Tokyo"] = tokyo);
            /* put */(timeZoneGeographicPoints["Asia/Yakutsk"] = new Compass.GeographicPoint(62.03389, 129.73306));
            /* put */(timeZoneGeographicPoints["Etc/GMT-9"] = tokyo);
            /* put */(timeZoneGeographicPoints["Pacific/Palau"] = new Compass.GeographicPoint(7.5, 134.6241));
            /* put */(timeZoneGeographicPoints["Australia/Adelaide"] = new Compass.GeographicPoint(-34.933334, 138.6));
            /* put */(timeZoneGeographicPoints["Australia/Broken_Hill"] = new Compass.GeographicPoint(-31.95, 141.43333));
            /* put */(timeZoneGeographicPoints["Australia/Darwin"] = new Compass.GeographicPoint(-12.466667, 130.83333));
            /* put */(timeZoneGeographicPoints["Australia/North"] = new Compass.GeographicPoint(-12.466667, 130.83333));
            /* put */(timeZoneGeographicPoints["Australia/South"] = new Compass.GeographicPoint(-34.933334, 138.6));
            /* put */(timeZoneGeographicPoints["Australia/Yancowinna"] = new Compass.GeographicPoint(-31.7581, 141.7178));
            /* put */(timeZoneGeographicPoints["Antarctica/DumontDUrville"] = new Compass.GeographicPoint(-66.66277, 140.0014));
            /* put */(timeZoneGeographicPoints["Asia/Sakhalin"] = new Compass.GeographicPoint(51.0, 143.0));
            /* put */(timeZoneGeographicPoints["Asia/Vladivostok"] = new Compass.GeographicPoint(43.133335, 131.9));
            /* put */(timeZoneGeographicPoints["Australia/ACT"] = new Compass.GeographicPoint(-35.283333, 149.21666));
            /* put */(timeZoneGeographicPoints["Australia/Brisbane"] = new Compass.GeographicPoint(-27.5, 153.01666));
            /* put */(timeZoneGeographicPoints["Australia/Canberra"] = new Compass.GeographicPoint(-35.283333, 149.21666));
            /* put */(timeZoneGeographicPoints["Australia/Currie"] = new Compass.GeographicPoint(-39.933334, 143.86667));
            /* put */(timeZoneGeographicPoints["Australia/Hobart"] = new Compass.GeographicPoint(-42.916668, 147.33333));
            /* put */(timeZoneGeographicPoints["Australia/Lindeman"] = new Compass.GeographicPoint(-20.45, 149.0333));
            /* put */(timeZoneGeographicPoints["Australia/Melbourne"] = new Compass.GeographicPoint(-37.816666, 144.96666));
            const sydney: Compass.GeographicPoint = new Compass.GeographicPoint(-33.88333, 151.21666);
            /* put */(timeZoneGeographicPoints["Australia/NSW"] = sydney);
            /* put */(timeZoneGeographicPoints["Australia/Queensland"] = new Compass.GeographicPoint(-27.5, 153.01666));
            /* put */(timeZoneGeographicPoints["Australia/Sydney"] = sydney);
            /* put */(timeZoneGeographicPoints["Australia/Tasmania"] = new Compass.GeographicPoint(-42.916668, 147.33333));
            /* put */(timeZoneGeographicPoints["Australia/Victoria"] = new Compass.GeographicPoint(-37.816666, 144.96666));
            /* put */(timeZoneGeographicPoints["Etc/GMT-10"] = sydney);
            /* put */(timeZoneGeographicPoints["Pacific/Guam"] = new Compass.GeographicPoint(13.467, 144.75));
            /* put */(timeZoneGeographicPoints["Pacific/Port_Moresby"] = new Compass.GeographicPoint(-9.464723, 147.1925));
            /* put */(timeZoneGeographicPoints["Pacific/Saipan"] = new Compass.GeographicPoint(15.1833, 145.75));
            /* put */(timeZoneGeographicPoints["Pacific/Truk"] = new Compass.GeographicPoint(7.4167, 151.7833));
            /* put */(timeZoneGeographicPoints["Pacific/Yap"] = new Compass.GeographicPoint(9.514444, 138.12917));
            /* put */(timeZoneGeographicPoints["Australia/LHI"] = new Compass.GeographicPoint(-31.55, 159.083));
            /* put */(timeZoneGeographicPoints["Australia/Lord_Howe"] = new Compass.GeographicPoint(-31.55, 159.083));
            /* put */(timeZoneGeographicPoints["Antarctica/Casey"] = new Compass.GeographicPoint(-66.2833, 110.5333));
            /* put */(timeZoneGeographicPoints["Asia/Magadan"] = new Compass.GeographicPoint(59.566666, 150.8));
            const noumea: Compass.GeographicPoint = new Compass.GeographicPoint(-22.266666, 166.45);
            /* put */(timeZoneGeographicPoints["Etc/GMT-11"] = noumea);
            /* put */(timeZoneGeographicPoints["Pacific/Efate"] = new Compass.GeographicPoint(-17.667, 168.417));
            /* put */(timeZoneGeographicPoints["Pacific/Guadalcanal"] = new Compass.GeographicPoint(-9.617, 160.183));
            /* put */(timeZoneGeographicPoints["Pacific/Kosrae"] = new Compass.GeographicPoint(5.317, 162.983));
            /* put */(timeZoneGeographicPoints["Pacific/Noumea"] = noumea);
            /* put */(timeZoneGeographicPoints["Pacific/Ponape"] = new Compass.GeographicPoint(6.963889, 158.20833));
            /* put */(timeZoneGeographicPoints["Pacific/Norfolk"] = new Compass.GeographicPoint(-29.05, 167.95));
            /* put */(timeZoneGeographicPoints["Antarctica/McMurdo"] = new Compass.GeographicPoint(-77.85, 166.667));
            /* put */(timeZoneGeographicPoints["Antarctica/South_Pole"] = new Compass.GeographicPoint(-90.0, 0.0));
            /* put */(timeZoneGeographicPoints["Asia/Anadyr"] = new Compass.GeographicPoint(64.75, 177.48334));
            /* put */(timeZoneGeographicPoints["Asia/Kamchatka"] = new Compass.GeographicPoint(57.0, 160.0));
            const auckland: Compass.GeographicPoint = new Compass.GeographicPoint(-36.86667, 174.76666);
            /* put */(timeZoneGeographicPoints["Etc/GMT-12"] = auckland);
            /* put */(timeZoneGeographicPoints["Pacific/Auckland"] = auckland);
            /* put */(timeZoneGeographicPoints["Pacific/Fiji"] = new Compass.GeographicPoint(-18.133333, 178.41667));
            /* put */(timeZoneGeographicPoints["Pacific/Funafuti"] = new Compass.GeographicPoint(-8.516666, 179.21666));
            /* put */(timeZoneGeographicPoints["Pacific/Kwajalein"] = new Compass.GeographicPoint(9.1939, 167.4597));
            /* put */(timeZoneGeographicPoints["Pacific/Majuro"] = new Compass.GeographicPoint(7.1, 171.38333));
            /* put */(timeZoneGeographicPoints["Pacific/Nauru"] = new Compass.GeographicPoint(-0.5322, 166.9328));
            /* put */(timeZoneGeographicPoints["Pacific/Tarawa"] = new Compass.GeographicPoint(1.4167, 173.0333));
            /* put */(timeZoneGeographicPoints["Pacific/Wake"] = new Compass.GeographicPoint(19.2833, 166.6));
            /* put */(timeZoneGeographicPoints["Pacific/Wallis"] = new Compass.GeographicPoint(-13.273, -176.205));
            /* put */(timeZoneGeographicPoints["Pacific/Chatham"] = new Compass.GeographicPoint(-43.883, -176.517));
            const enderbury: Compass.GeographicPoint = new Compass.GeographicPoint(-3.133, -171.0833);
            /* put */(timeZoneGeographicPoints["Etc/GMT-13"] = enderbury);
            /* put */(timeZoneGeographicPoints["Pacific/Enderbury"] = enderbury);
            /* put */(timeZoneGeographicPoints["Pacific/Tongatapu"] = new Compass.GeographicPoint(-21.2114, -175.153));
            const kiritimati: Compass.GeographicPoint = new Compass.GeographicPoint(1.883, -157.4);
            /* put */(timeZoneGeographicPoints["Etc/GMT-14"] = kiritimati);
            /* put */(timeZoneGeographicPoints["Pacific/Kiritimati"] = kiritimati);
            /* put */(timeZoneGeographicPoints["MIT"] = apia);
            /* put */(timeZoneGeographicPoints["HST"] = honolulu);
            /* put */(timeZoneGeographicPoints["PST"] = losAngeles);
            /* put */(timeZoneGeographicPoints["PST8PDT"] = losAngeles);
            /* put */(timeZoneGeographicPoints["MST"] = denver);
            /* put */(timeZoneGeographicPoints["MST7MDT"] = denver);
            /* put */(timeZoneGeographicPoints["Navajo"] = new Compass.GeographicPoint(35.6728, -109.0622));
            /* put */(timeZoneGeographicPoints["PNT"] = new Compass.GeographicPoint(33.448334, -112.07333));
            /* put */(timeZoneGeographicPoints["America/Indiana/Knox"] = new Compass.GeographicPoint(41.295834, -86.625));
            /* put */(timeZoneGeographicPoints["America/Indiana/Tell_City"] = new Compass.GeographicPoint(37.953, -86.7614));
            /* put */(timeZoneGeographicPoints["America/North_Dakota/Center"] = new Compass.GeographicPoint(47.115, -101.3003));
            /* put */(timeZoneGeographicPoints["America/North_Dakota/New_Salem"] = new Compass.GeographicPoint(46.843, 101.4119));
            /* put */(timeZoneGeographicPoints["CST"] = chicago);
            /* put */(timeZoneGeographicPoints["CST6CDT"] = chicago);
            /* put */(timeZoneGeographicPoints["America/Indiana/Indianapolis"] = new Compass.GeographicPoint(39.768333, -86.15806));
            /* put */(timeZoneGeographicPoints["America/Indiana/Marengo"] = new Compass.GeographicPoint(36.3706, -86.3433));
            /* put */(timeZoneGeographicPoints["America/Indiana/Petersburg"] = new Compass.GeographicPoint(38.4917, -87.2803));
            /* put */(timeZoneGeographicPoints["America/Indiana/Vevay"] = new Compass.GeographicPoint(38.7458, -85.0711));
            /* put */(timeZoneGeographicPoints["America/Indiana/Vincennes"] = new Compass.GeographicPoint(38.6783, -87.5164));
            /* put */(timeZoneGeographicPoints["America/Indiana/Winamac"] = new Compass.GeographicPoint(41.0525, -86.6044));
            /* put */(timeZoneGeographicPoints["America/Kentucky/Louisville"] = new Compass.GeographicPoint(38.2542, -85.7603));
            /* put */(timeZoneGeographicPoints["America/Kentucky/Monticello"] = new Compass.GeographicPoint(36.8381, -84.85));
            /* put */(timeZoneGeographicPoints["Cuba"] = new Compass.GeographicPoint(23.131945, -82.36417));
            /* put */(timeZoneGeographicPoints["EST"] = newYork);
            /* put */(timeZoneGeographicPoints["EST5EDT"] = newYork);
            /* put */(timeZoneGeographicPoints["IET"] = newYork);
            /* put */(timeZoneGeographicPoints["AST"] = new Compass.GeographicPoint(44.65, -63.6));
            /* put */(timeZoneGeographicPoints["Jamaica"] = new Compass.GeographicPoint(18.0, -76.8));
            /* put */(timeZoneGeographicPoints["America/Argentina/San_Luis"] = new Compass.GeographicPoint(-33.3, -66.333));
            /* put */(timeZoneGeographicPoints["PRT"] = new Compass.GeographicPoint(18.467, 66.117));
            /* put */(timeZoneGeographicPoints["CNT"] = new Compass.GeographicPoint(47.5675, -52.7072));
            /* put */(timeZoneGeographicPoints["AGT"] = new Compass.GeographicPoint(-34.5875, -58.6725));
            /* put */(timeZoneGeographicPoints["America/Argentina/Buenos_Aires"] = new Compass.GeographicPoint(-34.5875, -58.6725));
            /* put */(timeZoneGeographicPoints["America/Argentina/Catamarca"] = new Compass.GeographicPoint(-28.466667, -65.78333));
            /* put */(timeZoneGeographicPoints["America/Argentina/ComodRivadavia"] = new Compass.GeographicPoint(-42.7578, -65.0297));
            /* put */(timeZoneGeographicPoints["America/Argentina/Cordoba"] = new Compass.GeographicPoint(-31.4, -64.183334));
            /* put */(timeZoneGeographicPoints["America/Argentina/Jujuy"] = new Compass.GeographicPoint(-24.183332, -65.3));
            /* put */(timeZoneGeographicPoints["America/Argentina/La_Rioja"] = new Compass.GeographicPoint(-29.4144, -66.8552));
            /* put */(timeZoneGeographicPoints["America/Argentina/Mendoza"] = new Compass.GeographicPoint(-32.883335, -68.816666));
            /* put */(timeZoneGeographicPoints["America/Argentina/Rio_Gallegos"] = new Compass.GeographicPoint(-51.625, -69.2286));
            /* put */(timeZoneGeographicPoints["America/Argentina/Salta"] = new Compass.GeographicPoint(-24.783333, -65.416664));
            /* put */(timeZoneGeographicPoints["America/Argentina/San_Juan"] = new Compass.GeographicPoint(-31.5333, -68.5167));
            /* put */(timeZoneGeographicPoints["America/Argentina/Tucuman"] = new Compass.GeographicPoint(-26.8167, 65.2167));
            /* put */(timeZoneGeographicPoints["America/Argentina/Ushuaia"] = new Compass.GeographicPoint(-54.6, -68.3));
            /* put */(timeZoneGeographicPoints["BET"] = saoPaulo);
            /* put */(timeZoneGeographicPoints["Eire"] = new Compass.GeographicPoint(53.333057, -6.248889));
            /* put */(timeZoneGeographicPoints["GB"] = greenwich);
            /* put */(timeZoneGeographicPoints["GB-Eire"] = new Compass.GeographicPoint(53.333057, -6.248889));
            /* put */(timeZoneGeographicPoints["GMT"] = greenwich);
            /* put */(timeZoneGeographicPoints["GMT0"] = greenwich);
            /* put */(timeZoneGeographicPoints["Greenwich"] = greenwich);
            /* put */(timeZoneGeographicPoints["Iceland"] = new Compass.GeographicPoint(64.1333, -21.9333));
            /* put */(timeZoneGeographicPoints["Portugal"] = new Compass.GeographicPoint(38.716667, -9.133333));
            /* put */(timeZoneGeographicPoints["UCT"] = greenwich);
            /* put */(timeZoneGeographicPoints["UTC"] = greenwich);
            /* put */(timeZoneGeographicPoints["Universal"] = greenwich);
            /* put */(timeZoneGeographicPoints["WET"] = greenwich);
            /* put */(timeZoneGeographicPoints["Zulu"] = greenwich);
            /* put */(timeZoneGeographicPoints["CET"] = paris);
            /* put */(timeZoneGeographicPoints["ECT"] = paris);
            /* put */(timeZoneGeographicPoints["MET"] = new Compass.GeographicPoint(35.671944, 51.424446));
            /* put */(timeZoneGeographicPoints["Poland"] = new Compass.GeographicPoint(52.25, 21.0));
            /* put */(timeZoneGeographicPoints["ART"] = new Compass.GeographicPoint(-34.5875, -58.6725));
            /* put */(timeZoneGeographicPoints["CAT"] = new Compass.GeographicPoint(-1.9536111, 30.060556));
            /* put */(timeZoneGeographicPoints["EET"] = new Compass.GeographicPoint(37.983334, 23.733334));
            /* put */(timeZoneGeographicPoints["Egypt"] = new Compass.GeographicPoint(30.05, 31.25));
            /* put */(timeZoneGeographicPoints["Israel"] = new Compass.GeographicPoint(32.066666, 34.766666));
            /* put */(timeZoneGeographicPoints["Libya"] = new Compass.GeographicPoint(32.8925, 13.18));
            /* put */(timeZoneGeographicPoints["Turkey"] = new Compass.GeographicPoint(41.018612, 28.964722));
            /* put */(timeZoneGeographicPoints["EAT"] = new Compass.GeographicPoint(-1.2833333, 36.816666));
            /* put */(timeZoneGeographicPoints["W-SU"] = moscow);
            /* put */(timeZoneGeographicPoints["Iran"] = new Compass.GeographicPoint(35.671944, 51.424446));
            /* put */(timeZoneGeographicPoints["NET"] = new Compass.GeographicPoint(40.18111, 44.51361));
            /* put */(timeZoneGeographicPoints["PLT"] = new Compass.GeographicPoint(24.866667, 67.05));
            /* put */(timeZoneGeographicPoints["IST"] = calcutta);
            /* put */(timeZoneGeographicPoints["BST"] = dacca);
            /* put */(timeZoneGeographicPoints["VST"] = bangkok);
            /* put */(timeZoneGeographicPoints["CTT"] = shanghai);
            /* put */(timeZoneGeographicPoints["Hongkong"] = new Compass.GeographicPoint(22.283333, 114.15));
            /* put */(timeZoneGeographicPoints["PRC"] = shanghai);
            /* put */(timeZoneGeographicPoints["Singapore"] = new Compass.GeographicPoint(1.2930557, 103.855835));
            /* put */(timeZoneGeographicPoints["JST"] = tokyo);
            /* put */(timeZoneGeographicPoints["Japan"] = tokyo);
            /* put */(timeZoneGeographicPoints["ROK"] = new Compass.GeographicPoint(37.566387, 126.999725));
            /* put */(timeZoneGeographicPoints["ACT"] = new Compass.GeographicPoint(-35.283333, 149.21666));
            /* put */(timeZoneGeographicPoints["AET"] = sydney);
            /* put */(timeZoneGeographicPoints["SST"] = new Compass.GeographicPoint(-28.4667, 159.8167));
            /* put */(timeZoneGeographicPoints["Kwajalein"] = new Compass.GeographicPoint(9.1939, 167.4597));
            /* put */(timeZoneGeographicPoints["NST"] = auckland);
            /* put */(timeZoneGeographicPoints["NZ"] = auckland);
            /* put */(timeZoneGeographicPoints["NZ-CHAT"] = new Compass.GeographicPoint(-43.883, -176.517));
            Compass.timeZoneGeographicPointsReference = <any>(timeZoneGeographicPoints);
        }
        let point: Compass.GeographicPoint = /* get */((m,k) => m[k]===undefined?null:m[k])(timeZoneGeographicPoints, /* getID *//* getDefault */"UTC");
        if (point == null){
            point = /* get */((m,k) => m[k]===undefined?null:m[k])(timeZoneGeographicPoints, "Etc/GMT");
        }
        this.latitude = <number>/* toRadians */(x => x * Math.PI / 180)(point.getLatitudeInDegrees());
        this.longitude = <number>/* toRadians */(x => x * Math.PI / 180)(point.getLongitudeInDegrees());
    }
}
Compass["__class"] = "com.eteks.sweethome3d.model.Compass";
Compass["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable"];



namespace Compass {

    /**
     * A geographic point used to store known points.
     * @param {number} latitudeInDegrees
     * @param {number} longitudeInDegrees
     * @class
     */
    export class GeographicPoint {
        latitudeInDegrees: number;

        longitudeInDegrees: number;

        public constructor(latitudeInDegrees: number, longitudeInDegrees: number) {
            if (this.latitudeInDegrees === undefined) { this.latitudeInDegrees = 0; }
            if (this.longitudeInDegrees === undefined) { this.longitudeInDegrees = 0; }
            this.latitudeInDegrees = latitudeInDegrees;
            this.longitudeInDegrees = longitudeInDegrees;
        }

        public getLatitudeInDegrees(): number {
            return this.latitudeInDegrees;
        }

        public getLongitudeInDegrees(): number {
            return this.longitudeInDegrees;
        }
    }
    GeographicPoint["__class"] = "com.eteks.sweethome3d.model.Compass.GeographicPoint";

}
Compass['__transients'] = ['pointsCache', 'dateCache', 'sunElevationCache', 'sunAzimuthCache', 'propertyChangeSupport'];

