/*
 * Astronomy.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the places of the sun and the moon in the sky for the lighting of the 3D drawing (the design
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 4). The sun is the compass's (Compass.getSunElevation and getSunAzimuth: Java's right ascension and declination with Meeus's hour angle since 2026-12-24, NOAA within 0.05 degrees; defect 856), turned into a direction as
 * AbstractPhotoRenderer.getSunDirection does (AbstractPhotoRenderer.java:278-285 at bb90e71); the moon is the Astronomical Almanac's low-precision formulas
 * (valid 1900-2100: 0.3 degrees in longitude, 0.2 in latitude), pinned to the published examples of Meeus's Astronomical Algorithms (47.a, 48.a, 13.b) and
 * to the phase instants of the U.S. Naval Observatory.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The sun and the moon as seen from a home's compass. Every angle is in radians; a time is the camera's time (<code>Camera.getTime()</code>, a UTC instant whose UTC
 * fields are the wall-clock time at the compass), which each function reads through <code>Camera.convertTimeToTimeZone</code> as the photo renderer does
 * (PhotoRenderer.java:523 at bb90e71); only <code>horizontal</code> takes a real instant.
 */
namespace Astronomy {
    /** The place and the phase of the moon at an instant. */
    export interface Moon {
        /** Elevation above the horizon, parallax included. */
        elevation: number;
        /** Azimuth from north, clockwise. */
        azimuth: number;
        /** The direction toward the moon in the scene, from the same formula as the sun's. */
        direction: number[];
        /** Illuminated fraction of the disc, from 0 (new) to 1 (full). */
        illuminated: number;
        /** True while the moon waxes (from new to full). */
        waxing: boolean;
        /** Angle between the sun and the moon in the sky, from 0 to PI: the illuminated fraction is (1 - cos) / 2. */
        elongation: number;
        /** Difference of the moon's and the sun's ecliptic longitudes, from 0 (new) through PI / 2 (first quarter) and PI (full) to 3 PI / 2 (last quarter), under 2 PI. */
        phaseAngle: number;
        /** Ecliptic longitude. */
        longitude: number;
        /** Ecliptic latitude. */
        latitude: number;
        /** Right ascension, from 0 to 2 PI. */
        rightAscension: number;
        /** Declination. */
        declination: number;
        /** Horizontal parallax. */
        parallax: number;
    }

    const TO_RADIANS = Math.PI / 180;
    const TWO_PI = 2 * Math.PI;
    /** The Julian day of 1970-01-01T00:00:00Z. */
    const UNIX_EPOCH_JULIAN_DAY = 2440587.5;

    /** Returns <code>angle</code> in radians brought into [0, 2 PI). */
    function normalize(angle: number): number {
        const turned = angle % TWO_PI;
        return turned < 0 ? turned + TWO_PI : turned;
    }

    /** Returns the sine of an angle in degrees. */
    function sinDegrees(degrees: number): number {
        return Math.sin(degrees * TO_RADIANS);
    }

    /** Returns the cosine of an angle in degrees. */
    function cosDegrees(degrees: number): number {
        return Math.cos(degrees * TO_RADIANS);
    }

    /** Returns the Julian day of an instant in milliseconds since the Epoch. */
    function julianDay(utc: number): number {
        return utc / 86400000 + UNIX_EPOCH_JULIAN_DAY;
    }

    /** Returns the instant of the camera's time <code>cameraTime</code> in the time zone of <code>compass</code>. */
    function instant(compass: Compass, cameraTime: number): number {
        return Camera.convertTimeToTimeZone(cameraTime, compass.getTimeZone());
    }

    /**
     * Returns the Greenwich mean sidereal angle in radians, from 0 to 2 PI, at the instant <code>utc</code> (Meeus, Astronomical Algorithms, formula 12.4).
     */
    function greenwichSiderealAngle(utc: number): number {
        const days = julianDay(utc) - 2451545;
        const centuries = days / 36525;
        const degrees = 280.46061837 + 360.98564736629 * days + 0.000387933 * centuries * centuries - centuries * centuries * centuries / 38710000;
        return normalize(degrees * TO_RADIANS);
    }

    /**
     * Returns the direction toward a body of the given elevation and azimuth (from north, clockwise) in the scene of a home whose north is
     * <code>northDirection</code>: Java's AbstractPhotoRenderer.getSunDirection (AbstractPhotoRenderer.java:278-285 at bb90e71), the azimuth turned by the north direction
     * and a quarter turn, then <code>(cos az cos el, sin el, sin az cos el)</code>, as floats.
     */
    export function direction(elevation: number, azimuth: number, northDirection: number): number[] {
        const turned = Math.fround(azimuth + (northDirection - Math.PI / 2));
        return [Math.fround(Math.cos(turned) * Math.cos(elevation)),
            Math.fround(Math.sin(elevation)),
            Math.fround(Math.sin(turned) * Math.cos(elevation))];
    }

    /**
     * Returns the direction toward the sun at the camera's time <code>cameraTime</code>, <code>[x, y, z]</code>, as Java's photo renderer computes it. Java's azimuth
     * is NaN where <code>acos</code> leaves its domain (a pole, the sun at the zenith): the drawing then uses an azimuth of 0.
     */
    export function sunDirection(compass: Compass, cameraTime: number): number[] {
        const utc = instant(compass, cameraTime);
        const azimuth = compass.getSunAzimuth(utc);
        return direction(compass.getSunElevation(utc), azimuth !== azimuth ? 0 : azimuth, compass.getNorthDirection());
    }

    /**
     * Returns the local mean sidereal angle in radians, from 0 to 2 PI, at the camera's time <code>cameraTime</code>: the angle by which the stars have turned
     * around the celestial pole (Greenwich mean sidereal time, Meeus 12.4, plus the compass's longitude, east positive).
     */
    export function siderealAngle(compass: Compass, cameraTime: number): number {
        return normalize(greenwichSiderealAngle(instant(compass, cameraTime)) + compass.getLongitude());
    }

    /**
     * Returns the elevation and the azimuth (from north, clockwise) of a body of right ascension <code>rightAscension</code> and declination <code>declination</code>
     * seen from the latitude <code>latitude</code> and the longitude <code>longitude</code> (east positive) at the instant <code>utc</code> in milliseconds
     * since the Epoch. All angles in radians; the hour angle is Greenwich mean sidereal time plus the longitude less the right ascension.
     */
    export function horizontal(rightAscension: number, declination: number, latitude: number, longitude: number, utc: number): { elevation: number; azimuth: number } {
        const hourAngle = greenwichSiderealAngle(utc) + longitude - rightAscension;
        const elevation = Math.asin(Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle));
        const north = Math.sin(declination) * Math.cos(latitude) - Math.cos(declination) * Math.sin(latitude) * Math.cos(hourAngle);
        const east = -Math.cos(declination) * Math.sin(hourAngle);
        return {elevation: elevation, azimuth: normalize(Math.atan2(east, north))};
    }

    /**
     * Returns the place and the phase of the moon at the camera's time <code>cameraTime</code>: the Astronomical Almanac's low-precision series, the elevation
     * corrected by the parallax (elevation less PI times the cosine of the elevation), the phase from the sun's ecliptic longitude
     * (L = 280.460 + 0.9856474 n, g = 357.528 + 0.9856003 n, sun = L + 1.915 sin g + 0.020 sin 2g, n = JD - 2451545).
     */
    export function moon(compass: Compass, cameraTime: number): Moon {
        const utc = instant(compass, cameraTime);
        const days = julianDay(utc) - 2451545;
        const t = days / 36525;
        const longitude = 218.32 + 481267.881 * t + 6.29 * sinDegrees(135.0 + 477198.87 * t) - 1.27 * sinDegrees(259.3 - 413335.36 * t)
            + 0.66 * sinDegrees(235.7 + 890534.22 * t) + 0.21 * sinDegrees(269.9 + 954397.74 * t) - 0.19 * sinDegrees(357.5 + 35999.05 * t)
            - 0.11 * sinDegrees(186.5 + 966404.03 * t);
        const latitude = 5.13 * sinDegrees(93.3 + 483202.02 * t) + 0.28 * sinDegrees(228.2 + 960400.89 * t) - 0.28 * sinDegrees(318.3 + 6003.15 * t)
            - 0.17 * sinDegrees(217.6 - 407332.21 * t);
        const parallax = 0.9508 + 0.0518 * cosDegrees(134.9 + 477198.85 * t) + 0.0095 * cosDegrees(259.2 - 413335.38 * t)
            + 0.0078 * cosDegrees(235.7 + 890534.23 * t) + 0.0028 * cosDegrees(269.9 + 954397.70 * t);
        const l = cosDegrees(latitude) * cosDegrees(longitude);
        const m = 0.9175 * cosDegrees(latitude) * sinDegrees(longitude) - 0.3978 * sinDegrees(latitude);
        const n = 0.3978 * cosDegrees(latitude) * sinDegrees(longitude) + 0.9175 * sinDegrees(latitude);
        const rightAscension = normalize(Math.atan2(m, l));
        const declination = Math.asin(n);

        const sunMeanLongitude = 280.460 + 0.9856474 * days;
        const sunAnomaly = 357.528 + 0.9856003 * days;
        const sunLongitude = sunMeanLongitude + 1.915 * sinDegrees(sunAnomaly) + 0.020 * sinDegrees(2 * sunAnomaly);
        const phaseAngle = normalize((longitude - sunLongitude) * TO_RADIANS);
        // The product may leave [-1, 1] by a rounding error
        const elongation = Math.acos(Math.max(-1, Math.min(1, Math.cos(latitude * TO_RADIANS) * Math.cos(phaseAngle))));

        const place = horizontal(rightAscension, declination, compass.getLatitude(), compass.getLongitude(), utc);
        const parallaxRadians = parallax * TO_RADIANS;
        const elevation = place.elevation - parallaxRadians * Math.cos(place.elevation);
        return {
            elevation: elevation,
            azimuth: place.azimuth,
            direction: direction(elevation, place.azimuth, compass.getNorthDirection()),
            illuminated: (1 - Math.cos(elongation)) / 2,
            waxing: phaseAngle < Math.PI,
            elongation: elongation,
            phaseAngle: phaseAngle,
            longitude: normalize(longitude * TO_RADIANS),
            latitude: latitude * TO_RADIANS,
            rightAscension: rightAscension,
            declination: declination,
            parallax: parallaxRadians
        };
    }
}
