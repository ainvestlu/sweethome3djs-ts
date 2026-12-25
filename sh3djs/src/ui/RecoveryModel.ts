/*
 * RecoveryModel.ts
 *
 * Written for sweethome3djs-ts (2026-12-25, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, Task 8, ruling P6-B, no Java original): what the recovery of unsaved work decides
 * with no DOM and no storage: the key a design's work is kept under, the file it started from and the time it was kept, what the offer to the person says, and how the names of
 * homes are compared when no backend names them. The decisions are those of the base page's AutoRecoveryManager (SweetHome3DJSApplication.js, <code>homeNamesEqual</code>) and the
 * spec's section 5 (docs/superpowers/specs/2026-12-12-editor-conversion-design.md: a save names the file it started from, a 401 or 419 keeps the unsaved work).
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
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
 * The logic half of <code>AutoRecoveryManager</code>. Tested by tests/unit/page/RecoveryModel.test.mjs.
 */
namespace RecoveryModel {
    /** The home property that keeps the id of the stored file a recovered home started from (<code>none</code> for a design with no file). */
    export const STARTED_FROM: string = "sweethome3djs-ts.backend.startedFrom";
    /** The home property that keeps the time (milliseconds since 1970) its work was kept in this browser. */
    export const SAVED_AT: string = "sweethome3djs-ts.backend.savedAt";

    const KEY_PREFIX: string = "design-";
    const NO_FILE: string = "none";
    const FILE_ID = /^[1-9][0-9]{0,8}$/;
    const TIME = /^[1-9][0-9]{0,14}$/;

    /**
     * How a recovery record is named for a home: <code>keyOf</code> is the key of the record of a home called <code>name</code> (null when it has none), <code>same</code>
     * whether two keys are the record of one home.
     */
    export interface Keys {
        keyOf(name: string | null): string | null;
        same(key1: string, key2: string): boolean;
    }

    /** What the person is told about the work found: the time it was kept (empty when unknown) and whether it started from an older file than the stored one. */
    export interface Offer {
        time: string;
        older: boolean;
    }

    /** Returns the key the work of design <code>designId</code> is kept under: <code>design-&lt;id&gt;</code>, whatever the design is called. */
    export function keyOf(designId: number): string {
        return KEY_PREFIX + designId;
    }

    /**
     * The keys of a backend's design: every home of the page is that design, whatever its name, and a key is the one of another design as soon as it differs
     * (<code>design-3</code> is not <code>design-30</code>).
     */
    export function designKeys(designId: number): Keys {
        const key = keyOf(designId);
        return {
            keyOf: (): string => key,
            same: (key1: string, key2: string): boolean => key1 === key2
        };
    }

    /**
     * The keys of homes with no backend: a home's name, two names being the same home when they are equal or differ only by the home extension (<code>extension1</code>,
     * <code>extension2</code>, those of the localization), as the base page compared them.
     */
    export function nameKeys(extension1: string, extension2: string): Keys {
        return {
            keyOf: (name: string | null): string | null => name,
            same: (name1: string, name2: string): boolean => {
                const base1 = withoutExtension(name1, extension1, extension2);
                const base2 = withoutExtension(name2, extension1, extension2);
                return base1 != null && base2 != null ? base1 === base2 : name1 === name2;
            }
        };
    }

    /** Returns <code>name</code> without the home extension it ends with (after at least one character), null when it ends with neither. */
    function withoutExtension(name: string, extension1: string, extension2: string): string | null {
        const index1 = name.indexOf(extension1, name.length - extension1.length);
        if (index1 > 0) {
            return name.substring(0, index1);
        }
        const index2 = name.indexOf(extension2, name.length - extension2.length);
        return index2 > 0 ? name.substring(0, index2) : null;
    }

    /** Returns the text of the property <code>STARTED_FROM</code> for the file a save starts from. */
    export function startedFromValue(file: number | null): string {
        return file == null ? NO_FILE : String(file);
    }

    /**
     * Returns the file a recovered home started from, read from its property. A value that names no file (<code>none</code>, a text that is not a file id, a home
     * recovered before the property existed) is "no file": the first save then finds the stored file newer and asks what to do, which never overwrites it.
     */
    export function startedFromOf(value: string | null): number | null {
        return value != null && FILE_ID.test(value) ? Number(value) : null;
    }

    /** Returns the text of the property <code>SAVED_AT</code> for a time. */
    export function savedAtValue(time: number): string {
        return String(time);
    }

    /** Returns the time a recovered home's work was kept, read from its property; null when the home has none. */
    export function savedAtOf(value: string | null): number | null {
        return value != null && TIME.test(value) ? Number(value) : null;
    }

    /**
     * Returns what the person is told about the work found: the time it was kept and whether it is older than the stored file, that is when the design
     * has a file and the work started from none or from an earlier one (a save of it will be refused as stale, and the person chooses then).
     */
    export function offer(startedFrom: number | null, currentFile: number | null, savedAt: number | null): Offer {
        return {
            time: savedAt == null ? "" : BackendTexts.formatTime(savedAt),
            older: currentFile != null && (startedFrom == null || startedFrom < currentFile)
        };
    }

    /** Returns the first of <code>names</code> (the keys of the records) that is the record of the home called <code>homeName</code>, null when it has none. */
    export function find(names: string[], keys: Keys, homeName: string | null): string | null {
        const key = keys.keyOf(homeName);
        if (key == null) {
            return null;
        }
        for (const name of names) {
            if (keys.same(key, name)) {
                return name;
            }
        }
        return null;
    }

    /**
     * Returns whether the work of <code>homes</code> is kept in recovery now, when the page's visibility becomes <code>state</code> (page-code wave, plan 6, defect 869): when the
     * page is hidden (which a closing tab does before <code>pagehide</code>, with time for an IndexedDB write that is under way to end) and at least one home has unsaved changes.
     * A saved home writes nothing.
     */
    export function keepWhenHidden(state: string, homes: (Home | null)[]): boolean {
        return state === "hidden" && homes.some((home: Home | null): boolean => home != null && home.isModified());
    }
}
