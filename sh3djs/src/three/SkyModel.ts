/*
 * SkyModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the look of the home's 3D view as a function of the sun's elevation, the table of the lighting design
 * (docs/superpowers/specs/2026-12-21-lighting-design.md, section 5.1), and the light of the moon.
 */

/**
 * The sky model: every value of the look (the sky's colours, the sun's colour and intensity, the exposure, the environment, the ground's brightness under the sky,
 * the night floor, the haze and the stars) for a sun elevation, linear between the keys of the design's table and clamped outside them. The colours of the table are
 * sRGB; the model gives them linear (0 to 1), interpolated in linear RGB.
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
        /** The exposure of the tone mapping. */
        exposure: number;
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
    export const EXPOSURE: number[] = [1.9, 1.8, 1.6, 1.35, 1.2, 1.1, 1.0, 1.0];
    export const ENVIRONMENT_INTENSITY: number[] = [0.5, 0.45, 0.4, 0.35, 0.35, 0.35, 0.35, 0.35];
    export const GROUND_BRIGHTNESS: number[] = [0.02, 0.03, 0.06, 0.15, 0.3, 0.45, 0.55, 0.6];
    export const AMBIENT_FILL: number[] = [0.03, 0.03, 0.02, 0.01, 0, 0, 0, 0];
    export const HAZE_DENSITY: number[] = [1.5e-5, 1.5e-5, 2.5e-5, 3e-5, 3e-5, 2.5e-5, 2e-5, 2e-5];

    /** The sun elevations (degrees) at which the stars start to show (none) and show fully (section 4.3). */
    export const STARS_START = -6;
    export const STARS_FULL = -12;

    /** The part of the light of the sky that surfaces inside a room take (section 5.1, interior fill; ruling L-I). */
    export const INTERIOR_FILL = 0.6;

    /** The moon's light: its colour (sRGB), its intensity at full moon high in the sky, and the elevation (degrees) under which it dims (section 5.1). */
    export const MOON_COLOR = 0x9fb4e6;
    export const MOON_INTENSITY = 0.3;
    export const MOON_FULL_ELEVATION = 10;

    /** The colour of the night floor's ambient light (sRGB). */
    export const AMBIENT_COLOR = 0x8090b0;

    const TO_RADIANS = Math.PI / 180;

    /** Returns the linear value of an sRGB part, 0 to 1 (the transfer function Three.js's <code>SRGBToLinear</code> uses). */
    export function linear(value: number): number {
        return value < 0.04045 ? value * 0.0773993808 : Math.pow(value * 0.9478672986 + 0.0521327014, 2.4);
    }

    /** Returns the linear red, green and blue (0 to 1) of an sRGB colour <code>0xRRGGBB</code>. */
    export function linearColor(color: number): number[] {
        return [linear(((color >>> 16) & 0xFF) / 255), linear(((color >>> 8) & 0xFF) / 255), linear((color & 0xFF) / 255)];
    }

    const LINEAR_ZENITH = ZENITH.map(linearColor);
    const LINEAR_HORIZON = HORIZON.map(linearColor);
    const LINEAR_SUN = SUN_COLOR.map(linearColor);

    /**
     * Returns the look at the sun elevation <code>sunElevationDegrees</code>: each value linear in the elevation between the two keys around it, the first
     * key's below the first and the last key's above the last; the stars linear from none at -6 degrees to all at -12, clamped.
     */
    export function at(sunElevationDegrees: number): State {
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
            sunIntensity: value(SUN_INTENSITY),
            exposure: value(EXPOSURE),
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
