/*
 * ShadowLinesModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the logic of the shadow lines of the windows (beta), with no DOM and no Three.js: the setting, the sun at the solstice
 * noons, the profile angle, the search for a line's height along a column of the glass, the share of the glass in shade and the words (the design
 * docs/superpowers/specs/2026-12-23-shadow-lines-design.md). ShadowLines draws it.
 */

/**
 * The shadow lines' logic. A season is the June solstice or the December one, "summer" being the one of the home's hemisphere; the sun is the compass's, the one the
 * 3D view lights the home with (Astronomy.sunDirection raised to its apparent elevation, SkyModel.refractedDirection), at the solar noon of the day, which is searched
 * for (the instant the sun is highest, so on the local meridian), never assumed to be 12:00 on the clock.
 */
namespace ShadowLinesModel {
    /** The home's property that switches the lines on: "on", else absent (off, the default). A page setting kept with the home, as the vegetation's. */
    export const PROPERTY = "sweethome3djs-ts.shadow-lines";
    /** Returns whether the shadow lines are on for <code>home</code>. */
    export function isOn(home: Home): boolean {
        return home.getProperty(PROPERTY) === "on";
    }

    /** Switches the shadow lines of <code>home</code> on or off: a change of the home that the user can save, not undoable (as the vegetation's setting). */
    export function setOn(home: Home, on: boolean): void {
        home.setProperty(PROPERTY, on ? "on" : null);
        home.setModified(true);
    }

    /** The seasons the lines show. */
    export type Season = "summer" | "winter";
    /** The glass's columns: at least this many, the ends inset by {@link INSET} cm. */
    export const MIN_COLUMNS = 9;
    export const INSET = 1;
    /** The height of a line is found to this many cm (a binary search along the column). */
    export const TOLERANCE = 0.5;
    /** The samples along a column before the search: the transitions between lit and shaded among them are searched. */
    export const SAMPLES = 6;
    /** The sample's distance from the glass's top and bottom (cm): the sill and the head are not tested exactly on the frame's edge. */
    export const EDGE = 0.1;
    /** A line is a ribbon this high (cm); its dark outline is {@link OUTLINE} cm higher, so that it reads on a light wall and on a dark one. */
    export const RIBBON = 1.2;
    export const OUTLINE = 0.8;
    /** The lines' colours (sRGB): the bar's date track's July and January (LightingBarModel.SUMMER and WINTER, the Weatherglass amber and the cool blue of its track), and the dark outline (--wg-chrome). */
    export const SUMMER_COLOR = 0xf0c070;
    export const WINTER_COLOR = 0x6f8fb8;
    export const OUTLINE_COLOR = 0x141a24;
    /** The ribbons stand this far in front of the glass (cm; the design says 2 mm). */
    export const LIFT = 0.2;

    const HOUR = 3600000;
    const MINUTE = 60000;
    const TWO_PI = 2 * Math.PI;

    /** The sun at an instant: the unit direction toward it in the scene (apparent elevation, as the light takes it), the apparent elevation and the azimuth from north, clockwise, in radians. */
    export interface Sun {
        direction: number[];
        elevation: number;
        azimuth: number;
    }

    /** A season's instant: the real instant (UTC, ms), the camera's time of it (the wall clock of the home's zone) and the sun then. */
    export interface Instant {
        season: Season;
        utc: number;
        cameraTime: number;
        sun: Sun;
    }

    /** The sun at the camera's time <code>cameraTime</code>, the one the 3D view uses. A NaN azimuth (the zenith, a pole) is 0, as the drawing takes it. */
    export function sunAt(compass: Compass, cameraTime: number): Sun {
        const geometric = Astronomy.sunDirection(compass, cameraTime);
        const direction = SkyModel.refractedDirection(geometric);
        const utc = Camera.convertTimeToTimeZone(cameraTime, compass.getTimeZone());
        const azimuth = compass.getSunAzimuth(utc);
        return {direction: direction, elevation: Math.asin(Math.max(-1, Math.min(1, direction[1]))), azimuth: azimuth !== azimuth ? 0 : azimuth};
    }

    /** Returns the camera's time of the real instant <code>utc</code> in the home's zone: its UTC fields are the wall clock there. */
    export function cameraTimeOf(compass: Compass, utc: number): number {
        return utc + TimeZone.getTimeZone(compass.getTimeZone()).getOffset(utc);
    }

    /**
     * Returns the real instant (ms) of the solar noon of the day <code>year</code>, <code>month</code> (0 to 11), <code>day</code> at the compass's longitude: the instant
     * within 3 hours of the mean noon at which the sun crosses the meridian (a ternary search for the highest sun, then a bisection for the azimuth of due south or north).
     */
    export function solarNoon(compass: Compass, year: number, month: number, day: number): number {
        const mean = Date.UTC(year, month, day, 12) - Angles.toDegrees(compass.getLongitude()) / 15 * HOUR;
        let low = mean - 3 * HOUR;
        let high = mean + 3 * HOUR;
        while (high - low > 1000) {
            const first = low + (high - low) / 3;
            const second = high - (high - low) / 3;
            if (compass.getSunElevation(first) < compass.getSunElevation(second)) {
                low = first;
            } else {
                high = second;
            }
        }
        // the highest sun is not quite the meridian's crossing (the declination moves: up to 30 s at the equinox): the crossing is where the azimuth is due south or due north,
        // the one nearer the highest sun's, found by bisection within 2 minutes of it; with no crossing there (the sun at the zenith) the highest sun stays
        const highest = Math.round((low + high) / 2);
        const azimuth = compass.getSunAzimuth(highest);
        const target = Math.abs(wrap(azimuth - Math.PI)) < Math.PI / 2 ? Math.PI : 0;
        let before = highest - 2 * MINUTE;
        let after = highest + 2 * MINUTE;
        if (wrap(compass.getSunAzimuth(before) - target) >= 0 || wrap(compass.getSunAzimuth(after) - target) <= 0) {
            return highest;
        }
        while (after - before > 500) {
            const middle = (before + after) / 2;
            if (wrap(compass.getSunAzimuth(middle) - target) < 0) {
                before = middle;
            } else {
                after = middle;
            }
        }
        return Math.round((before + after) / 2);
    }

    /** Returns the month (0 to 11) and the day of the solstice of <code>season</code> in the compass's hemisphere: summer is June 21 north of the equator, December 21 at or south of it. */
    export function solsticeDay(compass: Compass, season: Season): number[] {
        const june = (compass.getLatitude() >= 0) === (season === "summer");
        return june ? [5, 21] : [11, 21];
    }

    /** Returns the season's instant of the year <code>year</code> (21 June or 21 December, within a day of the solstice: under 0.01 degree of the sun's declination): its solar noon. */
    export function seasonInstant(compass: Compass, season: Season, year: number): Instant {
        const day = solsticeDay(compass, season);
        return instantOf(compass, season, solarNoon(compass, year, day[0], day[1]));
    }

    /** Returns the instant of the March equinox's solar noon (20 March) of <code>year</code>, named "summer" for its type: only its sun and times are used. */
    export function equinoxInstant(compass: Compass, year: number): Instant {
        return instantOf(compass, "summer", solarNoon(compass, year, 2, 20));
    }

    /** Returns the instant of <code>season</code> at the real instant <code>utc</code>. */
    export function instantOf(compass: Compass, season: Season, utc: number): Instant {
        const cameraTime = cameraTimeOf(compass, utc);
        return {season: season, utc: utc, cameraTime: cameraTime, sun: sunAt(compass, cameraTime)};
    }

    /** Returns the angle <code>angle</code> brought into (-PI, PI]. */
    export function wrap(angle: number): number {
        const turned = angle % TWO_PI;
        return turned > Math.PI ? turned - TWO_PI : turned <= -Math.PI ? turned + TWO_PI : turned;
    }

    /**
     * Returns the azimuth from north, clockwise, in radians, of the direction (<code>x</code>, <code>y</code>) of the plan (x east, y south when north is up) in a home whose north direction is
     * <code>northDirection</code>: the inverse of the turn Astronomy.direction makes.
     */
    export function azimuthOf(x: number, y: number, northDirection: number): number {
        return Math.atan2(x, -y) - northDirection;
    }

    /** Returns gamma, the angle between the sun's azimuth and the wall's normal azimuth, in (-PI, PI]. */
    export function gammaOf(sunAzimuth: number, normalAzimuth: number): number {
        return wrap(sunAzimuth - normalAzimuth);
    }

    /**
     * Returns the profile angle of the sun for a wall: tan(omega) = tan(elevation) / cos(gamma), in radians; null when the sun is behind the wall (|gamma| of 90 degrees or more)
     * or not above the horizon: the wall has no direct sun.
     */
    export function profileAngle(elevation: number, gamma: number): number | null {
        const across = Math.cos(gamma);
        return elevation > 0 && across > 1e-9 ? Math.atan(Math.tan(elevation) / across) : null;
    }

    /** What a column's search gave: where the lowest edge between the lit and the shaded is (the glass's top when nothing is shaded, its bottom when all is) and how much of the column is shaded, in cm. */
    export interface Column {
        /** The offset along the glass's width, from its left end (cm). */
        x: number;
        /** The line's height above the glass's bottom (cm). */
        height: number;
        /** The shaded length of the column (cm). */
        shaded: number;
    }

    /**
     * Searches the column of a glass <code>glassHeight</code> cm high. <code>blocked(h)</code> says whether the sun's ray from the height <code>h</code> above its bottom is stopped. The
     * column is sampled at {@link SAMPLES} heights ({@link EDGE} inside its ends); each change between two samples is found by a binary search to {@link TOLERANCE}; the shaded
     * length adds up the shaded runs. The line is the lowest edge, else the bottom (all shaded) or the top (nothing shaded).
     */
    export function searchColumn(blocked: (height: number) => boolean, glassHeight: number, x: number): Column {
        const low = Math.min(EDGE, glassHeight / 2);
        const high = glassHeight - low;
        const heights: number[] = [];
        const states: boolean[] = [];
        for (let i = 0; i < SAMPLES; i++) {
            const h = low + (high - low) * i / (SAMPLES - 1);
            heights.push(h);
            states.push(blocked(h));
        }
        // the edges, from the bottom: where the state changes, the height of the change; the ends of the glass bound the first and the last run
        const edges: number[] = [];
        for (let i = 1; i < SAMPLES; i++) {
            if (states[i] !== states[i - 1]) {
                let lit = states[i] ? heights[i - 1] : heights[i];
                let shaded = states[i] ? heights[i] : heights[i - 1];
                while (Math.abs(shaded - lit) > TOLERANCE) {
                    const middle = (lit + shaded) / 2;
                    if (blocked(middle)) {
                        shaded = middle;
                    } else {
                        lit = middle;
                    }
                }
                edges.push((lit + shaded) / 2);
            }
        }
        // the shaded runs: from the bottom, the state of the first sample, flipping at each edge
        let length = 0;
        let from = 0;
        let state = states[0];
        for (const edge of edges.concat([glassHeight])) {
            if (state) {
                length += edge - from;
            }
            from = edge;
            state = !state;
        }
        const height = edges.length > 0 ? edges[0] : states[0] ? 0 : glassHeight;
        return {x: x, height: height, shaded: length};
    }

    /**
     * Returns the share of the glass in shade, 0 to 1, of the columns of a glass <code>glassHeight</code> cm high: the mean of the columns' shaded lengths by the trapezoid rule over their
     * offsets (the ends are inset: the first and last column stand for the glass's ends).
     */
    export function shadedShare(columns: Column[], glassHeight: number): number {
        if (columns.length === 1) {
            return columns[0].shaded / glassHeight;
        }
        const span = columns[columns.length - 1].x - columns[0].x;
        let area = 0;
        for (let i = 1; i < columns.length; i++) {
            area += (columns[i].x - columns[i - 1].x) * (columns[i].shaded + columns[i - 1].shaded) / 2;
        }
        return area / span / glassHeight;
    }

    /** Returns the number of columns for a glass <code>width</code> cm wide: about one each 20 cm, at least {@link MIN_COLUMNS}, at most 25. */
    export function columnsFor(width: number): number {
        return Math.max(MIN_COLUMNS, Math.min(25, Math.ceil(width / 20) + 1));
    }

    /** The words of the lines in one language. */
    export interface Texts {
        /** The switch's label, "Shadow lines (beta)". */
        switchLabel: string;
        summer: string;
        winter: string;
        shaded: string;
        noSun: string;
        /** The detail's words: the sun, its azimuth, the profile angle. */
        sun: string;
        azimuth: string;
        profile: string;
        /** The note on what the lines ignore. */
        note: string;
    }

    const TEXTS: Record<string, Texts> = {
        en: {switchLabel: "Shadow lines (beta)", summer: "Summer", winter: "Winter", shaded: "shaded", noSun: "no direct sun", sun: "sun", azimuth: "az", profile: "profile",
            note: "Noon of the solstice; the window piece itself casts no shade on its glass."},
        fr: {switchLabel: "Lignes d'ombre (b\u00eata)", summer: "\u00c9t\u00e9", winter: "Hiver", shaded: "\u00e0 l'ombre", noSun: "pas de soleil direct", sun: "soleil", azimuth: "az", profile: "profil",
            note: "Midi du solstice\u00a0; la fen\u00eatre elle-m\u00eame ne fait pas d'ombre sur sa vitre."},
        es: {switchLabel: "L\u00edneas de sombra (beta)", summer: "Verano", winter: "Invierno", shaded: "en sombra", noSun: "sin sol directo", sun: "sol", azimuth: "az", profile: "perfil",
            note: "Mediod\u00eda del solsticio; la propia ventana no da sombra a su cristal."},
        de: {switchLabel: "Schattenlinien (Beta)", summer: "Sommer", winter: "Winter", shaded: "verschattet", noSun: "keine direkte Sonne", sun: "Sonne", azimuth: "Az", profile: "Profil",
            note: "Mittag der Sonnenwende; das Fenster selbst wirft keinen Schatten auf sein Glas."}
    };

    /** Returns the words in <code>language</code> (<code>UserPreferences.getLanguage()</code>: "es", "fr_FR", "de"...), English for a language it lacks. */
    export function textsOf(language: string): Texts {
        const texts = TEXTS[language.split(/[-_]/)[0].toLowerCase()];
        return texts !== undefined ? texts : TEXTS["en"];
    }

    /** Returns the label of a line: "Summer 100 % shaded", or "Summer: no direct sun" when <code>share</code> is null. */
    export function labelOf(texts: Texts, season: Season, share: number | null): string {
        const name = season === "summer" ? texts.summer : texts.winter;
        return share == null ? name + ": " + texts.noSun : name + " " + Math.round(share * 100) + " % " + texts.shaded;
    }

    /** Returns the detail line of a season: "Summer 13:37 \u00b7 sun 63.8\u00b0 \u00b7 az 180.2\u00b0 \u00b7 profile 63.8\u00b0 \u00b7 100 % shaded". */
    export function detailOf(texts: Texts, season: Season, instant: Instant, profile: number | null, share: number | null): string {
        const clock = new Date(instant.cameraTime);
        const minutes = clock.getUTCHours() * 60 + clock.getUTCMinutes();
        const time = ("0" + Math.floor(minutes / 60)).slice(-2) + ":" + ("0" + minutes % 60).slice(-2);
        const degrees = (angle: number): string => (angle * 180 / Math.PI).toFixed(1) + "\u00b0";
        const parts = [(season === "summer" ? texts.summer : texts.winter) + " " + time, texts.sun + " " + degrees(instant.sun.elevation),
            texts.azimuth + " " + degrees(instant.sun.azimuth < 0 ? instant.sun.azimuth + TWO_PI : instant.sun.azimuth)];
        if (profile != null) {
            parts.push(texts.profile + " " + degrees(profile));
        }
        parts.push(share == null ? texts.noSun : Math.round(share * 100) + " % " + texts.shaded);
        return parts.join(" \u00b7 ");
    }
}
