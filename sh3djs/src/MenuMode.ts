/*
 * MenuMode.ts
 *
 * Written for sweethome3djs-ts (2026-12-23, docs/superpowers/specs/2026-12-23-menu-bar-design.md): which menus the page shows, Modern (a menu
 * bar above the toolbar) or Legacy (the toolbar only), kept in the browser. Sweet Home 3D, Copyright (c) 2024 Space Mushrooms
 * <info@sweethome3d.com> (the code it extends).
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
 * The menu mode of the page: <code>"modern"</code> (the default) or <code>"legacy"</code>, kept in the browser's local storage under
 * <code>sweethome3djs-ts.menus</code> (not a property of the user preferences: it is a choice of this browser). Any other stored value, or no
 * storage at all, reads as Modern. Tested by tests/unit/page/MenuMode.test.mjs and, in the browser, by tests/e2e/ui-menubar.spec.ts.
 */
namespace MenuMode {
    /** The two menu modes. */
    export type Mode = "modern" | "legacy";

    /** The local storage key of the mode. */
    export const STORAGE_KEY: string = "sweethome3djs-ts.menus";

    const listeners: ((mode: Mode) => void)[] = [];

    /** Returns the mode kept in this browser: Legacy only when the stored value is exactly <code>legacy</code>. */
    export function getMenuMode(): Mode {
        let stored: string | null = null;
        try {
            stored = localStorage.getItem(STORAGE_KEY);
        } catch {
            stored = null;
        }
        return stored === "legacy" ? "legacy" : "modern";
    }

    /** Keeps <code>mode</code> and tells the listeners once when it is not the mode there was (storage that refuses the write leaves the mode as it was). */
    export function setMenuMode(mode: Mode): void {
        const before = getMenuMode();
        try {
            localStorage.setItem(STORAGE_KEY, mode);
        } catch {
            return;
        }
        const after = getMenuMode();
        if (after !== before) {
            for (const listener of listeners.slice()) {
                listener(after);
            }
        }
    }

    /** Calls <code>listener</code> with the new mode at each change made by <code>setMenuMode</code>; returns the function that stops it. */
    export function onMenuModeChange(listener: (mode: Mode) => void): () => void {
        listeners.push(listener);
        return (): void => {
            const index = listeners.indexOf(listener);
            if (index >= 0) {
                listeners.splice(index, 1);
            }
        };
    }
}
