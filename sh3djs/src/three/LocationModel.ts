/*
 * LocationModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the logic of the location panel of the time and season bar (sh3djs/src/three/LightingBar.ts), with no DOM: the
 * place's texts and their reading, the time zones offered and the panel's words (the lighting plan, Task 4, the owner's request T4-E).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic of the bar's location panel: the latitude and longitude of the home's compass, shown and read as the compass dialog of desktop Sweet Home 3D shows them
 * ("N ##0.000;S ##0.000", "E ##0.000;W ##0.000", CompassPanel.java:197-213 at bb90e71), the place on the bar's button ("49.61° N 6.13° E"), and the time zones that
 * dialog offers (CompassPanel.java:250-265).
 */
namespace LocationModel {
    /** The words of the panel in one language. */
    export interface Texts {
        location: string;
        latitude: string;
        longitude: string;
        timeZone: string;
        /** The house's orientation: the angle of the compass's north. */
        north: string;
        /** The sun readout's words ("Sun 63.8° · az 180.2°"). */
        sun: string;
        azimuth: string;
        /** The buttons that set the date and time to a solar noon. */
        summerNoon: string;
        equinoxNoon: string;
        winterNoon: string;
        /** The warning shown while the latitude and the longitude are both 0, the default of a home whose place was never set. */
        notSet: string;
        /** The time zone hint's first word ("Suggested: UTC+1"). */
        suggested: string;
    }

    const TEXTS: Record<string, Texts> = {
        en: {location: "Location", latitude: "Latitude", longitude: "Longitude", timeZone: "Time zone", north: "Orientation (north, °)", sun: "Sun", azimuth: "az", summerNoon: "Summer solstice noon",
            equinoxNoon: "Equinox noon", winterNoon: "Winter solstice noon", notSet: "Location not set", suggested: "Suggested"},
        es: {location: "Ubicación", latitude: "Latitud", longitude: "Longitud", timeZone: "Zona horaria", north: "Orientación (norte, °)", sun: "Sol", azimuth: "az", summerNoon: "Mediodía del solsticio de verano",
            equinoxNoon: "Mediodía del equinoccio", winterNoon: "Mediodía del solsticio de invierno", notSet: "Ubicación sin definir", suggested: "Sugerida"},
        fr: {location: "Emplacement", latitude: "Latitude", longitude: "Longitude", timeZone: "Fuseau horaire", north: "Orientation (nord, °)", sun: "Soleil", azimuth: "az", summerNoon: "Midi du solstice d'été",
            equinoxNoon: "Midi de l'équinoxe", winterNoon: "Midi du solstice d'hiver", notSet: "Emplacement non défini", suggested: "Suggéré"},
        de: {location: "Standort", latitude: "Breitengrad", longitude: "Längengrad", timeZone: "Zeitzone", north: "Ausrichtung (Norden, °)", sun: "Sonne", azimuth: "Az", summerNoon: "Mittag der Sommersonnenwende",
            equinoxNoon: "Mittag der Tagundnachtgleiche", winterNoon: "Mittag der Wintersonnenwende", notSet: "Standort nicht festgelegt", suggested: "Vorgeschlagen"}
    };

    /** The synonyms of GMT the compass dialog leaves out (CompassPanel.java:252-256). */
    const GMT_SYNONYMS: readonly string[] = ["GMT", "GMT0", "Etc/GMT0", "Etc/GMT-0", "Etc/GMT+0"];

    /** A typed angle: an optional hemisphere letter before or after, an optional sign, digits with a point or a comma, an optional degree sign. */
    const ANGLE = /^([A-Za-z])?\s*([+-])?(\d+(?:[.,]\d*)?|[.,]\d+)\s*°?\s*([A-Za-z])?$/;

    /** Returns the words of the panel in <code>language</code> (<code>UserPreferences.getLanguage()</code>: "es", "fr_FR"...), English for a language it lacks. */
    export function textsOf(language: string): Texts {
        const texts = TEXTS[language.split(/[-_]/)[0].toLowerCase()];
        return texts !== undefined ? texts : TEXTS["en"];
    }

    /** Returns <code>degrees</code> with <code>decimals</code> decimals and its hemisphere: <code>positive</code> from 0 up (0 included once rounded), else <code>negative</code>. */
    function hemisphere(degrees: number, decimals: number, positive: string, negative: string): {value: string; letter: string} {
        const value = Math.abs(degrees).toFixed(decimals);
        return {value: value, letter: degrees < 0 && Number(value) !== 0 ? negative : positive};
    }

    /** Returns the sun readout, "Sun 63.8° · az 180.2°": the apparent elevation and the azimuth from north, clockwise, in degrees with one decimal. */
    export function sunReadout(texts: Texts, elevation: number, azimuth: number): string {
        const turns = ((azimuth % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        return texts.sun + " " + (elevation * 180 / Math.PI).toFixed(1) + "° · " + texts.azimuth + " " + (turns * 180 / Math.PI).toFixed(1) + "°";
    }

    /** Returns whether the place was never set: the latitude and the longitude are both 0 (radians), the compass's default of a home. */
    export function isUnset(latitude: number, longitude: number): boolean {
        return latitude === 0 && longitude === 0;
    }

    /** Returns the whole-hour offset the longitude <code>longitudeDegrees</code> suggests, round(longitude / 15), from -12 to 12. */
    export function suggestedOffset(longitudeDegrees: number): number {
        return Math.round(longitudeDegrees / 15);
    }

    /** Returns "UTC+1", "UTC-3", "UTC" for the whole-hour offset <code>hours</code>. */
    export function utcLabel(hours: number): string {
        return hours === 0 ? "UTC" : "UTC" + (hours > 0 ? "+" : "-") + Math.abs(hours);
    }

    /** Returns the hint of the time zone suggested by the longitude: "Suggested: UTC+1 (Etc/GMT-1)" (never applied by itself); "Suggested: UTC" at 0. */
    export function suggestion(texts: Texts, longitudeDegrees: number): string {
        const hours = suggestedOffset(longitudeDegrees);
        return texts.suggested + ": " + utcLabel(hours) + (hours === 0 ? "" : " (Etc/GMT" + (hours > 0 ? "-" : "+") + Math.abs(hours) + ")");
    }

    /** Returns the text of a time zone's option: its id, and for "Etc/GMT-1" and the like its real offset ("Etc/GMT-1 (UTC+1)": the id's sign is the POSIX inverse of the offset's). */
    export function zoneLabel(id: string): string {
        const match = /^Etc\/GMT([+-])(\d+)$/.exec(id);
        return match == null ? id : id + " (" + utcLabel((match[1] === "+" ? -1 : 1) * Number(match[2])) + ")";
    }

    /** Returns the place on the bar's button: "49.61° N 6.13° E", 2 decimals, "0.00° N 0.00° E" at the origin. */
    export function placeLabel(latitude: number, longitude: number): string {
        const north = hemisphere(latitude, 2, "N", "S");
        const east = hemisphere(longitude, 2, "E", "W");
        return north.value + "° " + north.letter + " " + east.value + "° " + east.letter;
    }

    /** Returns the latitude field's text, as the compass dialog's "N ##0.000;S ##0.000": "N 49.610". */
    export function latitudeText(latitude: number): string {
        const north = hemisphere(latitude, 3, "N", "S");
        return north.letter + " " + north.value;
    }

    /** Returns the longitude field's text, as the compass dialog's "E ##0.000;W ##0.000": "E 6.130". */
    export function longitudeText(longitude: number): string {
        const east = hemisphere(longitude, 3, "E", "W");
        return east.letter + " " + east.value;
    }

    /**
     * Returns the angle typed in <code>text</code>, between -<code>limit</code> and <code>limit</code>, its hemisphere letter <code>positive</code> or
     * <code>negative</code> (either case) before or after it, or a sign; null when the text is no such angle.
     */
    function parse(text: string, positive: string, negative: string, limit: number): number | null {
        const match = ANGLE.exec(text.trim());
        if (match == null || match[1] !== undefined && match[4] !== undefined) {
            return null;
        }
        const letterText = match[1] !== undefined ? match[1] : match[4];
        const letter = letterText !== undefined ? letterText.toUpperCase() : "";
        if (letter !== "" && letter !== positive && letter !== negative || letter !== "" && match[2] !== undefined) {
            return null;
        }
        const magnitude = Number(match[3].replace(",", "."));
        const value = letter === negative || match[2] === "-" ? -magnitude : magnitude;
        return Math.abs(value) <= limit ? value : null;
    }

    /** Returns the latitude typed in <code>text</code> ("49.61", "49.61 N", "S 33,5", "-33.5"), -90 to 90, or null. */
    export function parseLatitude(text: string): number | null {
        return parse(text, "N", "S", 90);
    }

    /** Returns the longitude typed in <code>text</code> ("6.13", "6.13 E", "W 70,5", "-70.5"), -180 to 180, or null. */
    export function parseLongitude(text: string): number | null {
        return parse(text, "E", "W", 180);
    }

    /** Returns <code>degrees</code> brought into one turn, from 0 up to 360, with one decimal at most. */
    function turn(degrees: number): number {
        return Math.round((degrees % 360 + 360) % 360 * 10) / 10 % 360;
    }

    /** Returns the orientation field's text: the angle of the compass's north in degrees, clockwise from the top of the plan ("25", "335" for -25). */
    export function northText(north: number): string {
        return String(turn(north));
    }

    /** Returns the orientation typed in <code>text</code> ("25", "12,5", "-25" for 335), from 0 up to 360, or null when it is no number. */
    export function parseNorth(text: string): number | null {
        const degrees = Number(text.replace(",", "."));
        return text.trim() === "" || !isFinite(degrees) ? null : turn(degrees);
    }

    /**
     * Returns the time zones offered for a home whose zone is <code>current</code>: the ids Java knows less its synonyms of GMT, sorted (CompassPanel.java:250-265),
     * and <code>current</code> in its sorted place when it is not among them (a home saved with "GMT" or a custom offset); a null <code>current</code> adds none. The compass dialog of desktop Sweet Home
     * 3D also shows the ids "Etc/GMT-1"... by their English names ("GMT+01:00"); the bridge has no zone names, so they are offered by their ids.
     */
    export function timeZoneIds(current: string | null): string[] {
        const ids = TimeZone.getAvailableIDs().filter((id: string): boolean => GMT_SYNONYMS.indexOf(id) < 0);
        if (current != null && ids.indexOf(current) < 0) {
            ids.push(current);
            ids.sort();
        }
        return ids;
    }
}
