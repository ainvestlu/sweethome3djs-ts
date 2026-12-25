/*
 * LightingSettings.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the settings of the lighting of the home's 3D view, kept in the browser's local storage (the lighting design,
 * docs/superpowers/specs/2026-12-21-lighting-design.md, section 8; ruling L-M), and the quality level Auto starts at.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The lighting settings: the quality (Auto, Low, Medium, High), the tone mapping (Neutral, ACES Filmic) and the sky (Realistic sky, Plain colour), kept as one
 * JSON object under the local storage key <code>sweethome3d.lighting</code>. A missing or wrong value is its default (auto, neutral, realistic). A namespace of
 * functions: nothing to make.
 */
namespace LightingSettings {
    /** The local storage key of the settings. */
    export const KEY = "sweethome3d.lighting";

    /**
     * Returns the settings kept in <code>storage</code>: each field that is missing or not one of its values is its default, and so is every field when the key is
     * missing, is not a JSON object, or the storage cannot be read (none, or refused by the browser).
     */
    export function read(storage: Storage | null): Values {
        let kept: unknown = null;
        if (storage != null) {
            try {
                const text = storage.getItem(KEY);
                kept = text != null ? JSON.parse(text) : null;
            } catch (ex) {
                // a storage the page may not read, or a value that is not JSON: the defaults
                kept = null;
            }
        }
        const field = (name: string): unknown => kept != null && typeof kept === "object" ? (kept as Record<string, unknown>)[name] : undefined;
        const quality = field("quality");
        const toneMapping = field("toneMapping");
        const sky = field("sky");
        return {
            quality: quality === "low" || quality === "medium" || quality === "high" ? quality : "auto",
            toneMapping: toneMapping === "aces" ? "aces" : "neutral",
            sky: sky === "plain" ? "plain" : "realistic"
        };
    }

    /**
     * Keeps <code>values</code> in <code>storage</code> under the key. A storage the browser refuses to write to (full, or not allowed) keeps nothing.
     */
    export function write(storage: Storage | null, values: Values): void {
        if (storage != null) {
            try {
                storage.setItem(KEY, JSON.stringify({quality: values.quality, toneMapping: values.toneMapping, sky: values.sky}));
            } catch (ex) {
                // nothing kept: the settings stay those of the page until it is reloaded
            }
        }
    }

    /**
     * Returns the level the quality Auto starts at (section 8): Medium for a software renderer (its name holds SwiftShader, llvmpipe, Software or Microsoft Basic Render,
     * in any case), High for 8 cores or more and a maximum texture size of 16384 or more, else Medium. Auto never goes below Medium (owner's decision 2026-12-23,
     * "Auto should use Medium"; the audit's defect D8): Low draws no shadows, which an overhang's design needs, and stays available by hand.
     */
    export function autoLevel(rendererName: string, cores: number, maxTextureSize: number): Level {
        const name = rendererName.toLowerCase();
        for (const software of SOFTWARE_RENDERERS) {
            if (name.indexOf(software.toLowerCase()) >= 0) {
                return "medium";
            }
        }
        return cores >= 8 && maxTextureSize >= 16384 ? "high" : "medium";
    }

    /** The prefix of the local storage key under which the level Auto measured for a renderer is kept, followed by the renderer's name (section 8). */
    export const AUTO_KEY = "sweethome3d.lighting.auto.";

    /** Returns the level Auto measured for the renderer named <code>rendererName</code> kept in <code>storage</code>, or <code>null</code> (none, or unreadable). */
    export function readAuto(storage: Storage | null, rendererName: string): Level | null {
        let kept: string | null = null;
        if (storage != null) {
            try {
                kept = storage.getItem(AUTO_KEY + rendererName);
            } catch (ex) {
                kept = null;
            }
        }
        // a Low an older page kept is read as Medium: Auto never goes below Medium
        return kept === "low" || kept === "medium" ? "medium" : kept === "high" ? "high" : null;
    }

    /** Keeps in <code>storage</code> the level Auto measured for the renderer named <code>rendererName</code>; a storage that refuses it keeps nothing. */
    export function writeAuto(storage: Storage | null, rendererName: string, level: Level): void {
        if (storage != null) {
            try {
                storage.setItem(AUTO_KEY + rendererName, level);
            } catch (ex) {
                // the measure is made again at the next page
            }
        }
    }

    /**
     * Removes from <code>storage</code> the level Auto measured for the renderer named <code>rendererName</code>, so that Auto measures it again (the controller's
     * ruling T4-A of the lighting plan); a storage that refuses it keeps it.
     */
    export function clearAuto(storage: Storage | null, rendererName: string): void {
        if (storage != null) {
            try {
                storage.removeItem(AUTO_KEY + rendererName);
            } catch (ex) {
                // the level kept stays, and a manual quality still wins over it
            }
        }
    }

    /** The parts of the names of the renderers that draw without a graphics card. */
    export const SOFTWARE_RENDERERS: readonly string[] = ["SwiftShader", "llvmpipe", "Software", "Microsoft Basic Render"];

    /** The quality chosen: a level, or Auto. */
    export type Quality = "auto" | "low" | "medium" | "high";
    /** A quality level. */
    export type Level = "low" | "medium" | "high";
    /** The tone mapping: Three.js's Neutral or ACES Filmic. */
    export type ToneMapping = "neutral" | "aces";
    /** The sky: the realistic sky (the shader, or the home's sky texture) or the plain colour (the home's sky colour or texture, as before the lighting). */
    export type Sky = "realistic" | "plain";

    /** The settings. */
    export interface Values {
        quality: Quality;
        toneMapping: ToneMapping;
        sky: Sky;
    }
}
