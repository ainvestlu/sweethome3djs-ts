/*
 * LampBudget.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the lamps of the home's 3D view and the light slots of a frame (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 6; ruling L-J).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The lamps of a home as point lights, and the lamps a frame lights with: a fixed number of slots per quality, so that no shader is compiled again when the camera
 * moves. A namespace of functions: nothing to make.
 */
namespace LampBudget {
    /** What a graphics card lets one shader read (Three.js's <code>WebGLCapabilities</code>). */
    export interface Capabilities {
        maxTextures: number;
        maxVaryings: number;
    }

    /** A lamp: its light, its position in the scene, its linear colour, its intensity (Three.js's candela, decay 2) and its room tag (section 7). */
    export interface Lamp {
        light: HomeLight;
        position: number[];
        color: number[];
        intensity: number;
        tag: number;
    }

    /** The light slots of each quality (section 8). */
    export const SLOTS: Readonly<Record<LightingSettings.Level, number>> = {low: 0, medium: 4, high: 8};
    /** The textures of a card a lamp's shadow never takes: a material's colour, normals and roughness, the environment and its table, the sun's shadow, and two spare. */
    export const TEXTURES_KEPT = 8;
    /** The varyings a lamp's shadow never takes: the view position, the normal, the texture places, the colour, the haze and the sun's shadow. */
    export const VARYINGS_KEPT = 7;
    /** The intensity of a lamp of power 1 with one source (section 6; scene units are centimetres). */
    export const LAMP_INTENSITY = 120000;
    /** The radius (cm) of the sphere around a lamp that must meet the camera's frustum for the lamp to take a slot. */
    export const REACH = 600;
    /** The exposure the night had when section 6's intensities were sized: a white wall 1.5 m from a lamp of power 0.5 showed about 186. */
    export const SIZED_EXPOSURE = 1.9;
    /**
     * The factor of section 6's intensities (the controller's ruling after Task 2's review, section 6 amended): the night's exposure is now the sky model's at
     * {@link SkyModel.EXPOSURE_FROM} degrees, so that a lamp draws at night as section 6 intended; by day it keeps that power under the day's exposure.
     */
    export const POWER_SCALE = SIZED_EXPOSURE / SkyModel.exposureAt(SkyModel.EXPOSURE_FROM);
    /** The channel value of the home's light colour that leaves a lamp's colour as it is (Java's default 0xD0D0D0, ruling L-N). */
    export const LIGHT_COLOR_UNIT = 0xD0;

    /**
     * Returns the lamps of <code>home</code> (section 6): each visible <code>HomeLight</code> of power above 0 on no level or on a viewable and visible one, a group's
     * included, at the mean of its sources (transformed as <code>PhotoRenderer.java:1420-1449</code> does), or at the centre of its bounds when it has no source but
     * names light-source materials (one white source); its colour the mean of its sources' (linear) times <code>lightColor</code> / 0xD0 per channel; its intensity
     * {@link LAMP_INTENSITY} × power² × sources × {@link POWER_SCALE}; its tag the room under it (<code>tagger</code>; outdoors without one).
     */
    export function lampsOf(home: Home, lightColor: number, tagger?: RoomTags.Tagger): Lamp[] {
        const lamps: Lamp[] = [];
        const scale = [((lightColor >> 16) & 0xFF) / LIGHT_COLOR_UNIT, ((lightColor >> 8) & 0xFF) / LIGHT_COLOR_UNIT, (lightColor & 0xFF) / LIGHT_COLOR_UNIT];
        const lights: HomeLight[] = [];
        addLights(home.getFurniture(), lights);
        for (const light of lights) {
            const level = light.getLevel();
            const power = light.getPower();
            if (power <= 0 || !light.isVisible() || (level != null && !level.isViewableAndVisible())) {
                continue;
            }
            const sources = light.getLightSources();
            const position = [0, 0, 0];
            const color = [0, 0, 0];
            let count = sources.length;
            if (count > 0) {
                const points = sourcePoints(light);
                sources.forEach((source: LightSource, index: number): void => {
                    const linear = SkyModel.linearColor(source.getColor());
                    for (let i = 0; i < 3; i++) {
                        position[i] += points[index][i] / count;
                        color[i] += linear[i] / count;
                    }
                });
            } else if (light.getLightSourceMaterialNames().some((name: string | null): boolean => name != null)) {
                count = 1;
                position[0] = light.getX();
                position[1] = light.getGroundElevation() + light.getHeightInPlan() / 2;
                position[2] = light.getY();
                color[0] = color[1] = color[2] = 1;
            } else {
                continue;
            }
            lamps.push({
                light: light,
                position: position,
                color: [color[0] * scale[0], color[1] * scale[1], color[2] * scale[2]],
                intensity: LAMP_INTENSITY * power * power * count * POWER_SCALE,
                tag: tagger !== undefined ? tagger.tagOfItem(light, -1) : RoomTags.OUTDOORS
            });
        }
        return lamps;
    }

    /**
     * Returns the points of the sources of <code>light</code> in the scene: (x - 0.5, z - 0.5, 0.5 - y) of each source in the normalized model, transformed by
     * <code>ModelManager.getPieceOfFurnitureNormalizedModelTransformation(light, null)</code> (PhotoRenderer.java:1420-1449; a deformed lamp has the undeformed transform).
     */
    export function sourcePoints(light: HomeLight): number[][] {
        const transform = ModelManager.getInstance().getPieceOfFurnitureNormalizedModelTransformation(light, null);
        return light.getLightSources().map((source: LightSource): number[] => {
            const x = source.getX() - 0.5;
            const y = source.getZ() - 0.5;
            const z = 0.5 - source.getY();
            return [0, 1, 2].map((i: number): number => transform[i] * x + transform[4 + i] * y + transform[8 + i] * z + transform[12 + i]);
        });
    }

    /** Adds to <code>lights</code> the lights among <code>furniture</code> and in its groups. */
    function addLights(furniture: HomePieceOfFurniture[], lights: HomeLight[]): void {
        for (const piece of furniture) {
            if (piece instanceof HomeFurnitureGroup) {
                addLights(piece.getFurniture(), lights);
            } else if (piece instanceof HomeLight) {
                lights.push(piece);
            }
        }
    }

    /**
     * Returns how many slots cast shadows at High for a home of <code>lamps</code> lamps: 2, 4 or 8, the fewest that hold them all, since a slot's shadow costs time in each
     * pixel; no more than the graphics card has room for beside the 6 textures and the varyings a material may use, and 2 at least.
     */
    export function castingSlots(lamps: number, capabilities: Capabilities): number {
        const room = Math.min(SLOTS.high, capabilities.maxTextures - TEXTURES_KEPT, capabilities.maxVaryings - VARYINGS_KEPT);
        let casting = 2;
        while (casting < lamps && casting * 2 <= room) {
            casting *= 2;
        }
        return casting;
    }

    /**
     * Returns the lamps of the <code>slots</code> of a frame seen by <code>camera</code>: all of <code>lamps</code> in their order when they fit, so that what they light
     * together, through the windows too, never depends on the view; else (section 6) the lamps whose sphere of {@link REACH} cm meets the camera's frustum, the nearest first (the earlier of <code>lamps</code> first at the same distance), then <code>null</code> for each slot left.
     */
    export function choose(lamps: Lamp[], slots: number, camera: ThreeTypes.PerspectiveCamera): (Lamp | null)[] {
        const taken = lamps.length <= slots ? lamps : nearest(lamps, camera);
        const chosen: (Lamp | null)[] = [];
        for (let i = 0; i < slots; i++) {
            chosen.push(i < taken.length ? taken[i] : null);
        }
        return chosen;
    }

    /** Returns the lamps in view of <code>camera</code>, the nearest first. */
    function nearest(lamps: Lamp[], camera: ThreeTypes.PerspectiveCamera): Lamp[] {
        const frustum = new Three.Frustum().setFromProjectionMatrix(new Three.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
        const eye = new Three.Vector3().setFromMatrixPosition(camera.matrixWorld);
        const sphere = new Three.Sphere(new Three.Vector3(), REACH);
        const seen: {lamp: Lamp; index: number; distance: number}[] = [];
        lamps.forEach((lamp: Lamp, index: number): void => {
            sphere.center.set(lamp.position[0], lamp.position[1], lamp.position[2]);
            if (frustum.intersectsSphere(sphere)) {
                seen.push({lamp: lamp, index: index, distance: sphere.center.distanceTo(eye)});
            }
        });
        seen.sort((a: {distance: number; index: number}, b: {distance: number; index: number}): number => a.distance - b.distance || a.index - b.index);
        return seen.map((one: {lamp: Lamp}): Lamp => one.lamp);
    }
}
