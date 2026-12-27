/*
 * LightingBarModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the logic of the time and season bar over the home's 3D view, with no DOM (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, sections 3 and 9; the controller's ruling P-F16 of the lighting plan). LightingBar draws it.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The time and season bar's logic: the camera's time read and changed by its minutes and its day of the year (a camera's time is a UTC instant whose UTC fields are
 * the wall-clock time at the plot, section 3), the labels in the page language, the colours of the two tracks, the glyph of the light of the moment, the settings
 * of the menu, the time set on both cameras and the writer that sets it once per animation frame. A namespace of functions and one class.
 */
namespace LightingBarModel {
    /** The time slider: minutes of the day, 0 to 1435, step 5 (section 9). */
    export const TIME_MIN = 0;
    export const TIME_MAX = 1435;
    export const TIME_STEP = 5;
    /** The date slider: the day of the year from 1, step 1; its last day is the camera's year's ({@link daysInYear}). */
    export const DAY_MIN = 1;
    export const DAY_STEP = 1;
    /** The colours of the date track (sRGB): January, July (section 9). */
    export const WINTER = "#6f8fb8";
    export const SUMMER = "#f0c070";

    const MINUTE = 60000;
    const DAY = 86400000;

    /** Returns the UTC hours and minutes of the camera's time <code>cameraTime</code> as minutes of the day, 0 to 1439. */
    export function minutesOf(cameraTime: number): number {
        return Math.floor(timeOfDay(cameraTime) / MINUTE);
    }

    /** Returns the UTC day of the year of <code>cameraTime</code>, 1 to 366. */
    export function dayOf(cameraTime: number): number {
        const date = new Date(cameraTime);
        return Math.round((startOfDay(cameraTime) - Date.UTC(date.getUTCFullYear(), 0, 1)) / DAY) + 1;
    }

    /** Returns the number of days of the UTC year of <code>cameraTime</code>: 365, or 366 in a leap year. */
    export function daysInYear(cameraTime: number): number {
        const year = new Date(cameraTime).getUTCFullYear();
        return Math.round((Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / DAY);
    }

    /** Returns the time of the UTC day of <code>cameraTime</code> at <code>minutes</code> (clamped to 0-1439): its hours and minutes, no seconds. */
    export function withMinutes(cameraTime: number, minutes: number): number {
        return startOfDay(cameraTime) + Math.max(0, Math.min(1439, Math.round(minutes))) * MINUTE;
    }

    /** Returns the time on the day <code>day</code> of the UTC year of <code>cameraTime</code>, clamped to the year's days, with the time of the day kept. */
    export function withDay(cameraTime: number, day: number): number {
        const year = new Date(cameraTime).getUTCFullYear();
        const kept = Math.max(DAY_MIN, Math.min(daysInYear(cameraTime), Math.round(day)));
        return Date.UTC(year, 0, kept) + timeOfDay(cameraTime);
    }

    /** Returns the label of the time slider, "14:30". */
    export function timeLabel(minutes: number): string {
        return twoDigits(Math.floor(minutes / 60)) + ":" + twoDigits(minutes % 60);
    }

    /** Returns the label of the date slider, the day and the short month of the UTC fields of <code>cameraTime</code> in the page language: "21 Jun". */
    export function dateLabel(cameraTime: number, language: string): string {
        return dateFormat(language).format(new Date(cameraTime));
    }

    /** Returns the format of {@link dateLabel} in <code>language</code> (made once by the bar: a format is slow to make). */
    export function dateFormat(language: string): Intl.DateTimeFormat {
        return new Intl.DateTimeFormat(localeOf(language), {day: "numeric", month: "short", timeZone: "UTC"});
    }

    /** Returns the locale of the date label for the page language: Spanish and French as they are, else British English, whose day comes first as theirs (ruling P-F15). */
    export function localeOf(language: string): string {
        const code = languageOf(language);
        return code === "es" || code === "fr" ? code : "en-GB";
    }

    /** Returns the texts of the bar in the page language: English, Spanish or French, else English. */
    export function textsOf(language: string): Texts {
        const code = languageOf(language);
        return code === "es" ? SPANISH : code === "fr" ? FRENCH : ENGLISH;
    }

    /** Returns the three radio groups of the settings menu, in order, with their options, labelled in the page language. */
    export function menuOf(language: string): Group[] {
        const texts = textsOf(language);
        return [
            {name: "quality", label: texts.quality, options: [
                {value: "auto", label: texts.auto}, {value: "low", label: texts.low}, {value: "medium", label: texts.medium}, {value: "high", label: texts.high}]},
            {name: "toneMapping", label: texts.toneMapping, options: [{value: "neutral", label: texts.neutral}, {value: "aces", label: texts.aces}]},
            {name: "sky", label: texts.sky, options: [{value: "realistic", label: texts.realistic}, {value: "plain", label: texts.plain}]}
        ];
    }

    /**
     * Returns the vegetation group of the settings menu (the vegetation design, section 2): its label, the four densities (None, Sparse, Normal, Dense), the label
     * of the button that gives the home a new layout and the label of the Trees and bushes box (ruling GW-1), in the page language. It sets the home's vegetation property, not the lighting's settings.
     */
    export function vegetationMenuOf(language: string): VegetationMenu {
        const code = languageOf(language);
        const texts = code === "es" ? SPANISH_VEGETATION : code === "fr" ? FRENCH_VEGETATION : ENGLISH_VEGETATION;
        return {label: texts[0], options: [{value: "off", label: texts[1]}, {value: "sparse", label: texts[2]}, {value: "normal", label: texts[3]}, {value: "dense", label: texts[4]}],
            newLayout: texts[5], woody: texts[6]};
    }

    /** Returns the settings <code>values</code> with the option <code>value</code> of the group <code>group</code> chosen; any other group or value keeps them. */
    export function choose(values: LightingSettings.Values, group: string, value: string): LightingSettings.Values {
        const chosen = {quality: values.quality, toneMapping: values.toneMapping, sky: values.sky};
        if (group === "quality" && (value === "auto" || value === "low" || value === "medium" || value === "high")) {
            chosen.quality = value;
        } else if (group === "toneMapping" && (value === "neutral" || value === "aces")) {
            chosen.toneMapping = value;
        } else if (group === "sky" && (value === "realistic" || value === "plain")) {
            chosen.sky = value;
        }
        return chosen;
    }

    /**
     * Returns the 25 colours of the time track (sRGB, "#rrggbb"), one each hour from 00:00 to 24:00 of the day of <code>cameraTime</code>: the sky model's horizon at
     * the sun's elevation at that hour at the place of <code>compass</code> (section 9).
     */
    export function timeStops(compass: Compass, cameraTime: number): string[] {
        const day = startOfDay(cameraTime);
        const stops: string[] = [];
        for (let hour = 0; hour <= 24; hour++) {
            stops.push(hexOf(SkyModel.at(sunElevation(compass, day + hour * 60 * MINUTE)).horizon));
        }
        return stops;
    }

    /** Returns the CSS background of the time track: a linear gradient of {@link timeStops}, each hour at its place on the track. */
    export function timeGradient(compass: Compass, cameraTime: number): string {
        return "linear-gradient(to right, " + timeStops(compass, cameraTime).map((color: string, hour: number): string => color + " " + (hour * 100 / 24).toFixed(2) + "%")
            .join(", ") + ")";
    }

    /** Returns the CSS background of the date track: winter to summer and back, its seasons mirrored south of the equator (<code>latitude</code> in radians). */
    export function dateGradient(latitude: number): string {
        const january = latitude < 0 ? SUMMER : WINTER;
        const july = latitude < 0 ? WINTER : SUMMER;
        return "linear-gradient(to right, " + january + " 0%, " + july + " 50%, " + january + " 100%)";
    }

    /** Returns the glyph of the light of the moment: the sun while it gives the light (from <code>HomeLighting.SUN_LIGHT_FROM</code> degrees of apparent elevation), else the moon. */
    export function glyphOf(compass: Compass, cameraTime: number): Glyph {
        return SkyModel.apparentElevation(sunElevation(compass, cameraTime)) >= HomeLighting.SUN_LIGHT_FROM ? "sun" : "moon";
    }

    /** Sets the time of both cameras of <code>home</code> to <code>time</code>, so that switching views never moves the sun (section 3, ruling L-L). */
    export function setTime(home: Home, time: number): void {
        home.getTopCamera().setTime(time);
        home.getObserverCamera().setTime(time);
    }

    /**
     * Writes the last value it was given once per animation frame (section 9: one update per frame while a slider is dragged), or at once when flushed.
     */
    export class FrameWriter {
        private readonly write: (value: number) => void;
        private readonly request: (callback: () => void) => number;
        private readonly cancel: (handle: number) => void;
        private pending: number | null = null;
        private frame: number | null = null;

        /** Makes a writer calling <code>write</code> in the frames <code>request</code> asks (it returns a handle <code>cancel</code> takes). */
        public constructor(write: (value: number) => void, request: (callback: () => void) => number, cancel: (handle: number) => void) {
            this.write = write;
            this.request = request;
            this.cancel = cancel;
        }

        /** Keeps <code>value</code> to write at the next frame, asked if none is. */
        public set(value: number): void {
            this.pending = value;
            if (this.frame == null) {
                this.frame = this.request((): void => {
                    this.frame = null;
                    this.flush();
                });
            }
        }

        /** Returns the value kept for the next frame, else <code>written</code> (the value written last: the other slider's move starts from the one still to write). */
        public valueOr(written: number): number {
            return this.pending != null ? this.pending : written;
        }

        /** Writes the value kept, if any, now, and cancels the frame asked. */
        public flush(): void {
            const value = this.pending;
            this.dispose();
            if (value != null) {
                this.write(value);
            }
        }

        /** Cancels the frame asked and drops the value kept. */
        public dispose(): void {
            if (this.frame != null) {
                this.cancel(this.frame);
                this.frame = null;
            }
            this.pending = null;
        }
    }

    /** The glyph of the light of the moment. */
    export type Glyph = "sun" | "moon";

    /** A radio group of the settings menu: the settings field it chooses, its label, its options. */
    export interface Group {
        name: "quality" | "toneMapping" | "sky";
        label: string;
        options: Option[];
    }

    /** The vegetation group of the settings menu: its label, its densities, the label of the new layout button and that of the Trees and bushes box. */
    export interface VegetationMenu {
        label: string;
        options: {value: VegetationLayout.Density; label: string}[];
        newLayout: string;
        woody: string;
    }

    /** An option of a radio group: its value in the settings and its label. */
    export interface Option {
        value: string;
        label: string;
    }

    /** The texts of the bar. */
    export interface Texts {
        time: string;
        date: string;
        settings: string;
        noShade: string;
        noShadeTitle: string;
        quality: string;
        auto: string;
        low: string;
        medium: string;
        high: string;
        toneMapping: string;
        neutral: string;
        aces: string;
        sky: string;
        realistic: string;
        plain: string;
    }

    const ENGLISH: Texts = {time: "Time of day", date: "Date", settings: "Light settings", noShade: "No shade",
        noShadeTitle: "No shade: even white light, without sun or lamps, to see the colours as they are", quality: "Quality", auto: "Auto", low: "Low", medium: "Medium", high: "High",
        toneMapping: "Tone mapping", neutral: "Neutral", aces: "ACES", sky: "Sky", realistic: "Realistic sky", plain: "Plain colour"};
    const SPANISH: Texts = {time: "Hora del día", date: "Fecha", settings: "Ajustes de la luz", noShade: "Sin sombras",
        noShadeTitle: "Sin sombras: luz blanca uniforme, sin sol ni lámparas, para ver los colores reales", quality: "Calidad", auto: "Auto", low: "Baja", medium: "Media",
        high: "Alta", toneMapping: "Mapeo de tonos", neutral: "Neutro", aces: "ACES", sky: "Cielo", realistic: "Cielo realista", plain: "Color liso"};
    const FRENCH: Texts = {time: "Heure du jour", date: "Date", settings: "Réglages de la lumière", noShade: "Sans ombres",
        noShadeTitle: "Sans ombres : lumière blanche uniforme, sans soleil ni lampes, pour voir les vraies couleurs", quality: "Qualité", auto: "Auto", low: "Basse", medium: "Moyenne",
        high: "Haute", toneMapping: "Mappage des tons", neutral: "Neutre", aces: "ACES", sky: "Ciel", realistic: "Ciel réaliste", plain: "Couleur unie"};

    /** The vegetation group's texts: its label, None, Sparse, Normal, Dense, New layout, Trees and bushes. */
    const ENGLISH_VEGETATION = ["Vegetation", "None", "Sparse", "Normal", "Dense", "New layout", "Trees and bushes"];
    const SPANISH_VEGETATION = ["Vegetación", "Ninguna", "Escasa", "Normal", "Densa", "Otra disposición", "Árboles y arbustos"];
    const FRENCH_VEGETATION = ["Végétation", "Aucune", "Clairsemée", "Normale", "Dense", "Autre disposition", "Arbres et arbustes"];

    /** Returns the language code of the page language ("es" for "es_ES" or "es-ES"), in lower case. */
    function languageOf(language: string): string {
        return language.split(/[_-]/)[0].toLowerCase();
    }

    /** Returns the milliseconds of <code>cameraTime</code> since the start of its UTC day (a time before 1970 too). */
    function timeOfDay(cameraTime: number): number {
        return ((cameraTime % DAY) + DAY) % DAY;
    }

    function startOfDay(cameraTime: number): number {
        return cameraTime - timeOfDay(cameraTime);
    }

    function twoDigits(value: number): string {
        return (value < 10 ? "0" : "") + value;
    }

    /** Returns the sun's elevation (degrees) at the place of <code>compass</code> at <code>cameraTime</code>, as the lighting reads it. */
    function sunElevation(compass: Compass, cameraTime: number): number {
        return Math.asin(Math.max(-1, Math.min(1, Astronomy.sunDirection(compass, cameraTime)[1]))) * 180 / Math.PI;
    }

    /** Returns the sRGB "#rrggbb" of a linear colour (the sRGB transfer function, IEC 61966-2-1). */
    function hexOf(linear: number[]): string {
        return "#" + linear.map((value: number): string => {
            const encoded = value < 0.0031308 ? value * 12.92 : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
            const level = Math.round(255 * Math.max(0, Math.min(1, encoded)));
            return (level < 16 ? "0" : "") + level.toString(16);
        }).join("");
    }
}
