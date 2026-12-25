/*
 * SkyModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the look of the home's 3D view as a function of the sun's elevation, the table of the lighting design
 * (docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.1), and the light of the moon.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The sky model: every value of the look (the sky's colours, the sun's colour and intensity, the exposure, the environment, the ground's brightness under the sky,
 * the night floor, the haze and the stars) for a sun elevation, linear between the keys of the design's table and clamped outside them, and the exposure keyed to the
 * light a horizontal surface takes, and the white balance. The colours of the table are sRGB; the model gives them linear (0 to 1), interpolated in linear RGB.
 */
namespace SkyModel {
    /** The look at a sun elevation. Colours are linear RGB, 0 to 1. */
    export interface State {
        /** The sky's colour at the zenith. */
        zenith: number[];
        /** The sky's colour at the horizon. */
        horizon: number[];
        /** The sun's colour. */
        sunColor: number[];
        /** The sun's intensity (Three.js's: a white surface facing a light of intensity PI shows white at exposure 1). */
        sunIntensity: number;
        /** The exposure of the tone mapping: {@link exposureAt}. */
        exposure: number;
        /** The white balance, a factor of each light's red, green and blue: {@link whiteBalanceAt}. */
        whiteBalance: number[];
        /** The intensity of the environment map (the light of the sky). */
        environmentIntensity: number;
        /** The brightness of the ground in the environment map (a factor of the home's ground colour). */
        groundBrightness: number;
        /** The night floor: the albedo part an ambient light gives (its intensity is PI times this). */
        ambientFill: number;
        /** The density of the haze, in 1 / cm (<code>FogExp2</code>). */
        hazeDensity: number;
        /** How much the stars show, from 0 (none) to 1. */
        stars: number;
    }

    /** The sun elevations of the table's columns, in degrees. */
    export const KEYS: number[] = [-18, -10, -4, 0, 4, 10, 25, 60];
    /** The zenith colours of the keys (sRGB). */
    export const ZENITH: number[] = [0x02040c, 0x0a1430, 0x1c2d5e, 0x34518f, 0x4a74b8, 0x3f78c8, 0x2f6fd0, 0x2a66cc];
    /** The horizon colours of the keys (sRGB). */
    export const HORIZON: number[] = [0x060a18, 0x1a2240, 0x6a4a5e, 0xe08a52, 0xf2b27a, 0xcfe0f2, 0xbcd6f2, 0xb4d0f0];
    /** The sun colours of the keys (sRGB). */
    export const SUN_COLOR: number[] = [0xff6a20, 0xff6a20, 0xff6a20, 0xff8a3c, 0xffb070, 0xffe0b8, 0xfff1dc, 0xfff6ea];
    export const SUN_INTENSITY: number[] = [0, 0, 0, 0.3, 1.2, 2.2, 2.9, 3.1];
    export const ENVIRONMENT_INTENSITY: number[] = [0.5, 0.45, 0.4, 0.35, 0.35, 0.35, 0.35, 0.35];
    export const GROUND_BRIGHTNESS: number[] = [0.02, 0.03, 0.06, 0.15, 0.3, 0.45, 0.55, 0.6];
    export const AMBIENT_FILL: number[] = [0.03, 0.03, 0.02, 0.01, 0, 0, 0, 0];
    export const HAZE_DENSITY: number[] = [1.5e-5, 1.5e-5, 2.5e-5, 3e-5, 3e-5, 2.5e-5, 2e-5, 2e-5];

    /** The sun elevations (degrees) at which the stars start to show (none) and show fully (section 4.3). */
    export const STARS_START = -6;
    export const STARS_FULL = -12;

    /** The apparent elevation (degrees) over which the sun's direct light rises from nothing, at the horizon, to the table's intensity (a smoothstep). */
    export const HORIZON_FADE = 2;

    /**
     * Returns the atmospheric refraction in degrees at the geometric (true) elevation <code>elevationDegrees</code> (Saemundsson's formula, Meeus 16.3, for 1010 hPa
     * and 10 C): 0.57 degrees where the sun's centre touches the horizon (at -0.57 degrees), 0.05 at 17 degrees. None under -1 degree, where the sun is below the
     * horizon whatever the refraction.
     */
    export function refraction(elevationDegrees: number): number {
        // evaluated at -1 degree at the lowest: the formula has a pole at -5.11 and the sun is under the horizon whatever the refraction, with no jump at -1
        const e = Math.max(elevationDegrees, -1);
        return 1.02 / Math.tan((e + 10.3 / (e + 5.11)) * TO_RADIANS) / 60;
    }

    /** Returns the apparent elevation (degrees) of the sun's centre at the geometric elevation <code>elevationDegrees</code>: the one the horizon is judged by. */
    export function apparentElevation(elevationDegrees: number): number {
        return elevationDegrees + refraction(elevationDegrees);
    }

    /**
     * Returns <code>direction</code>, the direction toward the sun at its geometric elevation, raised to its apparent elevation (the same azimuth): the direction the
     * light and the shadows take, so that they agree with the horizon gate ({@link horizonFade}). A direction at the zenith or the nadir is returned as it is.
     */
    export function refractedDirection(direction: number[]): number[] {
        const horizontal = Math.sqrt(direction[0] * direction[0] + direction[2] * direction[2]);
        if (horizontal === 0) {
            return direction;
        }
        const elevation = Math.asin(Math.max(-1, Math.min(1, direction[1]))) / TO_RADIANS;
        const apparent = apparentElevation(elevation) * TO_RADIANS;
        const scale = Math.cos(apparent) / horizontal;
        return [direction[0] * scale, Math.sin(apparent), direction[2] * scale];
    }

    /**
     * Returns the part of the table's sun intensity the sun gives at the geometric elevation <code>elevationDegrees</code>: none while its apparent elevation is 0 or
     * below (the sun is under the horizon, where the ground would not even let it cast), then a smoothstep to 1 at {@link HORIZON_FADE} degrees (the sun's own light
     * fades in the air it crosses at the horizon).
     */
    export function horizonFade(elevationDegrees: number): number {
        const t = Math.max(0, Math.min(1, apparentElevation(elevationDegrees) / HORIZON_FADE));
        return t * t * (3 - 2 * t);
    }

    /** The part of the light of the sky that surfaces inside a room take (section 5.1, interior fill; ruling L-I). */
    export const INTERIOR_FILL = 0.75;

    /** The moon's light: its colour (sRGB), its intensity at full moon high in the sky, and the elevation (degrees) under which it dims (section 5.1). */
    export const MOON_COLOR = 0x9fb4e6;
    export const MOON_INTENSITY = 0.3;
    export const MOON_FULL_ELEVATION = 10;

    /** The colour of the night floor's ambient light (sRGB). */
    export const AMBIENT_COLOR = 0x8090b0;

    /** The exponent on the height of the sky's gradient, from the horizon's colour to the zenith's (section 5.1). */
    export const GRADIENT_EXPONENT = 0.6;

    /**
     * The exposure's key (section 5.1, the exposure; the fix round of Task 2): in daylight a horizontal surface shows its own colour as the base drew the default
     * ground: the base's 3D view showed the ground #a8a8a8 as #a4a4a4 at every hour, and Three.js's Neutral tone mapping takes NEUTRAL_OFFSET off the values it
     * leaves uncompressed. The light a horizontal surface takes, times the exposure, is this key.
     */
    export const KEY_GROUND = 0xA8;
    export const KEY_SHOWN = 0xA4;
    export const NEUTRAL_OFFSET = 0.04;
    /** The sun's elevation (degrees) under which the exposure stops rising and keeps its value: the table's first key of daylight (a blue horizon, the day's halo). */
    export const EXPOSURE_FROM = 10;

    const TO_RADIANS = Math.PI / 180;

    /** Returns the linear value of an sRGB part, 0 to 1 (the transfer function Three.js's <code>SRGBToLinear</code> uses). */
    export function linear(value: number): number {
        return value < 0.04045 ? value * 0.0773993808 : Math.pow(value * 0.9478672986 + 0.0521327014, 2.4);
    }

    /** Returns the linear red, green and blue (0 to 1) of an sRGB colour <code>0xRRGGBB</code>. */
    export function linearColor(color: number): number[] {
        return [linear(((color >>> 16) & 0xFF) / 255), linear(((color >>> 8) & 0xFF) / 255), linear((color & 0xFF) / 255)];
    }

    /** Returns the luminance (Rec. 709) of a linear colour. */
    export function luminance(color: number[]): number {
        return 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    }

    const LINEAR_ZENITH = ZENITH.map(linearColor);
    const LINEAR_HORIZON = HORIZON.map(linearColor);
    const LINEAR_SUN = SUN_COLOR.map(linearColor);

    /**
     * Returns the look at the sun elevation <code>sunElevationDegrees</code>: each value linear in the elevation between the two keys around it, the first
     * key's below the first and the last key's above the last; the stars linear from none at -6 degrees to all at -12, clamped.
     */
    export function at(sunElevationDegrees: number): State {
        const state = table(sunElevationDegrees);
        state.exposure = exposureAt(sunElevationDegrees);
        state.whiteBalance = whiteBalanceAt(sunElevationDegrees);
        return state;
    }

    /**
     * Returns the light a horizontal surface facing the sky takes at the sun elevation <code>sunElevationDegrees</code>, as the red, green and blue parts of its
     * albedo it shows before the exposure and the white balance, in the units of Three.js's materials: the sun's (its colour times its intensity times the sine of its
     * elevation over PI), the sky's through the environment map (its intensity times the gradient's radiance weighted by the cosine over the upper half: the zenith's
     * part is 2 / (2 + GRADIENT_EXPONENT)) and the night floor's.
     */
    export function horizontalColor(sunElevationDegrees: number): number[] {
        const state = table(sunElevationDegrees);
        const zenithPart = 2 / (2 + GRADIENT_EXPONENT);
        const direct = state.sunIntensity * Math.max(0, Math.sin(sunElevationDegrees * TO_RADIANS)) / Math.PI;
        const ambient = linearColor(AMBIENT_COLOR);
        return [0, 1, 2].map((c: number): number => direct * state.sunColor[c]
            + state.environmentIntensity * (zenithPart * state.zenith[c] + (1 - zenithPart) * state.horizon[c]) + state.ambientFill * ambient[c]);
    }

    /** Returns the luminance of {@link horizontalColor}: the light a horizontal surface takes. */
    export function horizontalLight(sunElevationDegrees: number): number {
        return luminance(horizontalColor(sunElevationDegrees));
    }

    /**
     * Returns the white balance at the sun elevation <code>sunElevationDegrees</code>: for each of red, green and blue, the luminance of the light a horizontal surface
     * takes over that part of it, so that, every light multiplied by it, a sunlit grey ground shows grey (the sky's blue and the low sun's orange balanced as a camera
     * does); under {@link EXPOSURE_FROM} degrees it keeps its value there, so that the evening's colours show.
     */
    export function whiteBalanceAt(sunElevationDegrees: number): number[] {
        const light = horizontalColor(Math.max(EXPOSURE_FROM, sunElevationDegrees));
        const y = luminance(light);
        return light.map((part: number): number => y / part);
    }

    /**
     * Returns the exposure at the sun elevation <code>sunElevationDegrees</code>: the key over the light a horizontal surface takes ({@link horizontalLight}), so that
     * a sunlit ground shows its own colour in every season; under {@link EXPOSURE_FROM} degrees the exposure keeps its value there, so dusk and night darken.
     */
    export function exposureAt(sunElevationDegrees: number): number {
        const key = (linear(KEY_SHOWN / 255) + NEUTRAL_OFFSET) / linear(KEY_GROUND / 255);
        return key / horizontalLight(Math.max(EXPOSURE_FROM, sunElevationDegrees));
    }

    /**
     * Returns the exposure of the virtual visitor's eye inside a room whose ceiling shows, while the sun casts shadows (the pre-review fix (b) of the lighting plan's
     * Task 3): the exposure of {@link EXPOSURE_FROM} degrees at every hour, the highest {@link exposureAt} gives, so that the lamps keep their night sizing. The light
     * a room takes from the sky at the interior fill is under the light outdoors at that elevation at every hour of the table, so the eye opens to it and no further.
     */
    export function indoorExposure(): number {
        return exposureAt(EXPOSURE_FROM);
    }

    /** The values of the table at a sun elevation, the exposure (0) and the white balance (none) aside. */
    function table(sunElevationDegrees: number): State {
        const e = Math.max(KEYS[0], Math.min(KEYS[KEYS.length - 1], sunElevationDegrees));
        let i = 0;
        while (i < KEYS.length - 2 && e > KEYS[i + 1]) {
            i++;
        }
        const f = (e - KEYS[i]) / (KEYS[i + 1] - KEYS[i]);
        const value = (row: number[]): number => row[i] + (row[i + 1] - row[i]) * f;
        const color = (rows: number[][]): number[] => [0, 1, 2].map((c: number): number => rows[i][c] + (rows[i + 1][c] - rows[i][c]) * f);
        return {
            zenith: color(LINEAR_ZENITH),
            horizon: color(LINEAR_HORIZON),
            sunColor: color(LINEAR_SUN),
            sunIntensity: value(SUN_INTENSITY) * horizonFade(sunElevationDegrees),
            exposure: 0,
            whiteBalance: [1, 1, 1],
            environmentIntensity: value(ENVIRONMENT_INTENSITY),
            groundBrightness: value(GROUND_BRIGHTNESS),
            ambientFill: value(AMBIENT_FILL),
            hazeDensity: value(HAZE_DENSITY),
            stars: Math.max(0, Math.min(1, (sunElevationDegrees - STARS_START) / (STARS_FULL - STARS_START)))
        };
    }

    /**
     * Returns the intensity of the moon's light: 0.3 times its illuminated fraction <code>illuminated</code>, times the sine of its elevation
     * <code>moonElevation</code> (in radians, as <code>Astronomy.moon</code> gives it) over the sine of 10 degrees, clamped to [0, 1]: none below the horizon.
     */
    export function moonLight(moonElevation: number, illuminated: number): number {
        return MOON_INTENSITY * illuminated * Math.max(0, Math.min(1, Math.sin(moonElevation) / Math.sin(MOON_FULL_ELEVATION * TO_RADIANS)));
    }
}
