/*
 * ShadowLinesModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the logic of the shadow lines of the windows (beta), with no DOM and no Three.js: the setting, the sun at the solstice
 * noons, the profile angle, the search for a line's height along a column of the glass, the share of the glass in shade and the words (the design
 * docs/superpowers/specs/2026-12-23-shadow-lines-design.md). ShadowLines draws it.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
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

    /** The home property that holds the windows whose outside was chosen by hand: "id=front,id=back" with each id percent-encoded (an id may hold a comma, an equals sign or a space; saved with the home). */
    export const OUTSIDE = PROPERTY + ".outside";

    /** The entries of the property: [id, side] pairs, the garbled ones left out. */
    function outsideEntries(home: Home): string[][] {
        const text = home.getProperty(OUTSIDE);
        const entries: string[][] = [];
        for (const entry of text != null ? text.split(",") : []) {
            const parts = entry.split("=");
            if (parts.length === 2 && (parts[1] === "front" || parts[1] === "back")) {
                try {
                    const id = decodeURIComponent(parts[0]);
                    if (id !== "") {
                        entries.push([id, parts[1]]);
                    }
                } catch (error) {
                    // an id that is not percent-encoded text is no entry of ours
                }
            }
        }
        return entries;
    }

    /** Returns the side the owner chose as the outside of the window <code>id</code>, "front" or "back", or null for the automatic one. */
    export function outsideOf(home: Home, id: string): "front" | "back" | null {
        const found = outsideEntries(home).filter((entry: string[]): boolean => entry[0] === id)[0];
        return found !== undefined ? (found[1] === "front" ? "front" : "back") : null;
    }

    /** Chooses the outside of the window <code>id</code> ("front" or "back"), or the automatic one (null); the home is modified when it changed. */
    export function setOutside(home: Home, id: string, side: "front" | "back" | null): void {
        const entries = outsideEntries(home);
        const at = entries.map((entry: string[]): string => entry[0]).indexOf(id);
        const kept = entries.filter((entry: string[], i: number): boolean => i !== at || side != null);
        if (side != null) {
            kept.splice(at >= 0 ? at : kept.length, at >= 0 ? 1 : 0, [id, side]);
        }
        const text = home.getProperty(OUTSIDE);
        const value = kept.length > 0 ? kept.map((entry: string[]): string => encodeURIComponent(entry[0]) + "=" + entry[1]).join(",") : null;
        if (value !== text) {
            home.setProperty(OUTSIDE, value);
            home.setModified(true);
        }
    }

    /** The seasons the lines show. */
    export type Season = "summer" | "winter";
    /** The glass's columns: at least this many, the ends inset by {@link INSET} cm. */
    export const MIN_COLUMNS = 9;
    export const INSET = 1;
    /** The height of a line is found to this many cm (a binary search along the column). */
    export const TOLERANCE = 0.5;
    /** The distance (cm) between the samples along a column before the search: the transitions between lit and shaded among them are searched. A band narrower than this can be missed. */
    export const STEP = 2;
    /** Two neighbouring columns that differ by more than this (cm) in their line or their shaded length are a step of the shadow (a wall's edge), searched along the width. */
    export const JUMP = 3;
    /** A step of the shadow is found along the width to this many cm. */
    export const STEP_WIDTH = 0.5;
    /** The sample's distance from the glass's top and bottom (cm): the sill and the head are not tested exactly on the frame's edge. */
    export const EDGE = 0.1;
    /** A line is a ribbon this high (cm); its dark outline is {@link OUTLINE} cm higher, so that it reads on a light wall and on a dark one. */
    export const RIBBON = 1.2;
    export const OUTLINE = 0.8;
    /** The lines' colours (sRGB): the bar's date track's July and January (LightingBarModel.SUMMER and WINTER, the Weatherglass amber and the cool blue of its track), and the dark outline (--wg-chrome). */
    export const SUMMER_COLOR = 0xf0c070;
    export const WINTER_COLOR = 0x6f8fb8;
    export const OUTLINE_COLOR = 0x141a24;
    /** The labels' plate and ink (Weatherglass tokens --wg-chrome and --wg-text, kept equal to the CSS by ShadowLinesModel.test.mjs). */
    export const PLATE_COLOR = 0x141a24;
    export const TEXT_COLOR = 0xf2f4f8;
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
        // the one nearer the highest sun's, found by bisection within 2 minutes of it; with no crossing there (the sun at the zenith) the highest sun stays. The azimuth grows
        // through due south and falls through due north (the sun goes east, then the meridian, then west).
        const highest = Math.round((low + high) / 2);
        const azimuth = compass.getSunAzimuth(highest);
        const target = Math.abs(wrap(azimuth - Math.PI)) < Math.PI / 2 ? Math.PI : 0;
        const rising = target === Math.PI ? 1 : -1;
        const sign = (instant: number): number => rising * wrap(compass.getSunAzimuth(instant) - target);
        let before = highest - 2 * MINUTE;
        let after = highest + 2 * MINUTE;
        if (sign(before) >= 0 || sign(after) <= 0) {
            return highest;
        }
        while (after - before > 500) {
            const middle = (before + after) / 2;
            if (sign(middle) < 0) {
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

    /**
     * What a column's search gave: the line, the bottom of the highest shaded run (the shade from above, the edge L tan(omega) of an overhang; the glass's top when nothing is shaded from
     * above, its bottom when all is shaded), the top of the shade that rests on the glass's bottom when there is some (a parapet, a wall in front: shade from below), and how much of the
     * column is shaded, in cm.
     */
    export interface Column {
        /** The offset along the glass's width, from its left end (cm). */
        x: number;
        /** The line's height above the glass's bottom (cm). */
        height: number;
        /** The top of the shade from below, in cm above the glass's bottom; null without any. */
        below: number | null;
        /** The shade bands in the middle of the glass, neither at its head nor at its sill ([bottom, top] in cm above the glass's bottom), the highest first. */
        bands: number[][];
        /** The shaded length of the column (cm). */
        shaded: number;
    }

    /**
     * Searches the column of a glass <code>glassHeight</code> cm high. <code>blocked(h)</code> says whether the sun's ray from the height <code>h</code> above its bottom is stopped. The
     * column is sampled each {@link STEP} cm ({@link EDGE} inside its ends); each change between two samples is found by a binary search to {@link TOLERANCE}; the shaded runs are
     * kept. The line is the lower edge of the run that reaches the head (from above, as an overhang shades), else the head; a run that rests on the bottom gives the column's shade
     * from below, and the runs between are its bands.
     */
    export function searchColumn(blocked: (height: number) => boolean, glassHeight: number, x: number): Column {
        const low = Math.min(EDGE, glassHeight / 2);
        const high = glassHeight - low;
        const count = Math.max(2, Math.ceil((high - low) / STEP) + 1);
        const heights: number[] = [];
        const states: boolean[] = [];
        for (let i = 0; i < count; i++) {
            const h = low + (high - low) * i / (count - 1);
            heights.push(h);
            states.push(blocked(h));
        }
        // the shaded runs, from the bottom: [from, to]; the ends of the glass bound the first and the last
        const runs: number[][] = [];
        let from = states[0] ? 0 : -1;
        for (let i = 1; i < count; i++) {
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
                const edge = (lit + shaded) / 2;
                if (states[i]) {
                    from = edge;
                } else {
                    runs.push([from, edge]);
                }
            }
        }
        if (states[count - 1]) {
            runs.push([from, glassHeight]);
        }
        let length = 0;
        for (const run of runs) {
            length += run[1] - run[0];
        }
        const bands = runs.filter((run: number[]): boolean => run[0] > 0 && run[1] < glassHeight).reverse();
        if (runs.length === 0) {
            return {x: x, height: glassHeight, below: null, bands: bands, shaded: 0};
        }
        const top = runs[runs.length - 1];
        const bottom = runs[0];
        const touchesBottom = bottom[0] === 0;
        const touchesTop = top[1] === glassHeight;
        // the line is the edge of the shade that starts at the head (the overhang's); shade that rests on the sill is the second mark, a band in the middle a mark of its own
        return {x: x, height: touchesTop ? top[0] : glassHeight, below: touchesBottom && !(touchesTop && runs.length === 1) ? bottom[1] : null, bands: bands, shaded: length};
    }

    /**
     * Returns <code>columns</code> with the steps of the shadow found along the width: where two neighbours differ by more than {@link JUMP} cm in their line, their shade from below or
     * their shaded length, the glass is searched between them (<code>columnAt(x)</code> is a column's search) to {@link STEP_WIDTH}; when the two columns found there still differ, they
     * are put in, so that the line is a step and the share counts it as one; a slope (the columns found are close) is left to the trapezoid.
     */
    export function refineColumns(columns: Column[], columnAt: (x: number) => Column): Column[] {
        const differ = (a: Column, b: Column): boolean => Math.abs(a.height - b.height) > JUMP || Math.abs(a.shaded - b.shaded) > JUMP || a.bands.length !== b.bands.length || (a.below == null) !== (b.below == null)
            || (a.below != null && b.below != null && Math.abs(a.below - b.below) > JUMP) || (a.bands.length > 0 && b.bands.length > 0 && Math.abs(a.bands[0][0] - b.bands[0][0]) > JUMP);
        const refined: Column[] = [];
        for (let i = 0; i < columns.length; i++) {
            if (i > 0 && differ(columns[i - 1], columns[i])) {
                let left = columns[i - 1];
                let right = columns[i];
                while (right.x - left.x > STEP_WIDTH) {
                    const middle = columnAt((left.x + right.x) / 2);
                    if (differ(left, middle)) {
                        right = middle;
                    } else {
                        left = middle;
                    }
                }
                if (differ(left, right)) {
                    for (const found of [left, right]) {
                        if (found !== columns[i - 1] && found !== columns[i]) {
                            refined.push(found);
                        }
                    }
                }
            }
            refined.push(columns[i]);
        }
        return refined;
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
        /** The side of the window that is outside: "faces", "outside: front of the piece", "outside: back of the piece". */
        facing: string;
        outsideFront: string;
        outsideBack: string;
        /** The shade that rests on the sill, the second mark: "shade from below". */
        below: string;
        /** Why a window has no lines: it is tilted. */
        tilted: string;
        /** The detail's choice of the outside: its label, "auto", "front of the piece" and "back of the piece" as options, the mark of a hand-made choice, the label of a band of shade in mid-glass. */
        outsideLabel: string;
        auto: string;
        byHand: string;
        band: string;
        /** The options of the choice: the front of the piece, the back of the piece. */
        frontWord: string;
        backWord: string;
        /** "+3 more": the word after the count of the bands that are not marked. */
        more: string;
        /** The colon of a label, with the space its language puts before it (French: a no-break space). */
        colon: string;
        /** The question mark after a guessed window's label, with the space its language puts before it (French: a no-break space). */
        question: string;
        /** The detail's remark on a side taken without a clear reason: "(guessed: check it)". */
        guessed: string;
    }

    const TEXTS: Record<string, Texts> = {
        en: {switchLabel: "Shadow lines (beta)", summer: "Summer", winter: "Winter", shaded: "shaded", noSun: "no direct sun", sun: "sun", azimuth: "az", profile: "profile",
            note: "Noon of the solstice; the window piece itself casts no shade on its glass. Plants and cut-out (leafy) meshes are not seen by the lines. Where the plan cannot tell the outside (a narrow patio, no roof drawn, a lone window in a garden wall), choose it above.",
            facing: "faces", outsideFront: "outside: front of the piece", outsideBack: "outside: back of the piece", below: "shade from below",
            tilted: "no lines: the window is tilted (pitch or roll)",
            outsideLabel: "Outside is", auto: "auto", byHand: "(set by hand)", band: "shade band", frontWord: "front of the piece", backWord: "back of the piece", more: "more", colon: ":", question: " ?", guessed: "(guessed: check it)"},
        fr: {switchLabel: "Lignes d’ombre (b\u00eata)", summer: "\u00c9t\u00e9", winter: "Hiver", shaded: "\u00e0 l’ombre", noSun: "pas de soleil direct", sun: "soleil", azimuth: "az", profile: "profil",
            note: "Midi du solstice\u00a0; la fen\u00eatre elle-m\u00eame ne fait pas d’ombre sur sa vitre. Les plantes et les mailles d\u00e9coup\u00e9es (feuillages) ne sont pas vues. Quand le plan ne dit pas où est le dehors (patio étroit, pas de toit dessiné, fenêtre seule dans un mur de jardin), choisissez-le ci-dessus.",
            facing: "orient\u00e9e vers", outsideFront: "dehors\u00a0: l’avant de l’objet", outsideBack: "dehors\u00a0: l’arri\u00e8re de l’objet", below: "ombre venue d’en bas",
            tilted: "pas de lignes\u00a0: la fen\u00eatre est inclin\u00e9e",
            outsideLabel: "Dehors, c’est", auto: "auto", byHand: "(choisi \u00e0 la main)", band: "bande d’ombre", frontWord: "l’avant de l’objet", backWord: "l’arri\u00e8re de l’objet", more: "de plus", colon: "\u00a0:", question: "\u00a0?", guessed: "(devin\u00e9\u00a0: \u00e0 v\u00e9rifier)"},
        es: {switchLabel: "L\u00edneas de sombra (beta)", summer: "Verano", winter: "Invierno", shaded: "en sombra", noSun: "sin sol directo", sun: "sol", azimuth: "az", profile: "perfil",
            note: "Mediod\u00eda del solsticio; la propia ventana no da sombra a su cristal. Las plantas y las mallas recortadas (follaje) no se ven. Cuando el plano no distingue el exterior (un patio estrecho, sin tejado dibujado, una ventana sola en un muro de jardín), elíjalo arriba.",
            facing: "orientada a", outsideFront: "fuera: el frente del objeto", outsideBack: "fuera: la parte trasera del objeto", below: "sombra desde abajo",
            tilted: "sin l\u00edneas: la ventana est\u00e1 inclinada",
            outsideLabel: "El exterior es", auto: "auto", byHand: "(elegido a mano)", band: "banda de sombra", frontWord: "el frente del objeto", backWord: "la parte trasera del objeto", more: "más", colon: ":", question: " ?", guessed: "(supuesto: compruébalo)"},
        de: {switchLabel: "Schattenlinien (Beta)", summer: "Sommer", winter: "Winter", shaded: "verschattet", noSun: "keine direkte Sonne", sun: "Sonne", azimuth: "Az", profile: "Profil",
            note: "Mittag der Sonnenwende; das Fenster selbst wirft keinen Schatten auf sein Glas. Pflanzen und ausgeschnittene Netze (Laub) werden nicht gesehen. Wo der Plan das Außen nicht erkennen lässt (ein schmaler Patio, kein Dach gezeichnet, ein einzelnes Fenster in einer Gartenmauer), wählen Sie es oben.",
            facing: "zeigt nach", outsideFront: "au\u00dfen: Vorderseite des Objekts", outsideBack: "au\u00dfen: R\u00fcckseite des Objekts", below: "Schatten von unten",
            tilted: "keine Linien: das Fenster ist geneigt",
            outsideLabel: "Au\u00dfen ist", auto: "auto", byHand: "(von Hand gew\u00e4hlt)", band: "Schattenband", frontWord: "die Vorderseite", backWord: "die R\u00fcckseite", more: "weitere", colon: ":", question: " ?", guessed: "(geraten: bitte prüfen)"}
    };

    /** Returns the words in <code>language</code> (<code>UserPreferences.getLanguage()</code>: "es", "fr_FR", "de"...), English for a language it lacks. */
    export function textsOf(language: string): Texts {
        const texts = TEXTS[language.split(/[-_]/)[0].toLowerCase()];
        return texts !== undefined ? texts : TEXTS["en"];
    }

    /** Returns the label of a line: "Summer 100 % shaded", or "Summer: no direct sun" when <code>share</code> is null. */
    export function labelOf(texts: Texts, season: Season, share: number | null, guessed: boolean): string {
        const name = season === "summer" ? texts.summer : texts.winter;
        return (share == null ? name + texts.colon + " " + texts.noSun : name + " " + Math.round(share * 100) + " % " + texts.shaded) + (guessed ? texts.question : "");
    }

    /** Returns the detail line that says which way the window faces and which of its sides was taken as outside ("faces 180.0\u00b0 \u00b7 outside: back of the piece"). */
    export function facingOf(texts: Texts, normalAzimuth: number, front: boolean, byHand: boolean, guessed: boolean): string {
        const turned = (normalAzimuth % TWO_PI + TWO_PI) % TWO_PI;
        return texts.facing + " " + (turned * 180 / Math.PI).toFixed(1) + "\u00b0 \u00b7 " + (front ? texts.outsideFront : texts.outsideBack) + (byHand ? " " + texts.byHand : "") + (guessed ? " " + texts.guessed : "");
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
