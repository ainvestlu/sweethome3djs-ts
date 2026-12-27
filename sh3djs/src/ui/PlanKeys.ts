/*
 * Converted from Sweet Home 3D JS 7.5.2's PlanComponent.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * PlanComponent.js
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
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
 * The keys the plan answers and what each does, by operating system. A key is named as <code>KeyStrokes.getKeyStrokeForEvent</code> writes it.
 */
namespace PlanKeys {
    export type Action = "DELETE_SELECTION" | "ESCAPE" | "MOVE_SELECTION_LEFT" | "MOVE_SELECTION_FAST_LEFT" | "MOVE_SELECTION_UP" | "MOVE_SELECTION_FAST_UP" |
        "MOVE_SELECTION_DOWN" | "MOVE_SELECTION_FAST_DOWN" | "MOVE_SELECTION_RIGHT" | "MOVE_SELECTION_FAST_RIGHT" |
        "TOGGLE_MAGNETISM_ON" |
        "TOGGLE_MAGNETISM_OFF" | "ACTIVATE_ALIGNMENT" | "DEACTIVATE_ALIGNMENT" |
        "ACTIVATE_DUPLICATION" | "DEACTIVATE_DUPLICATION" | "ACTIVATE_EDITIION" | "DEACTIVATE_EDITIION";
    export type InputMap = { [keyStroke: string]: Action | undefined };
    export type System = "windows" | "mac" | "other";

    const DEFAULT: InputMap = {
        "pressed DELETE": "DELETE_SELECTION",
        "pressed BACK_SPACE": "DELETE_SELECTION",
        "pressed ESCAPE": "ESCAPE",
        "shift pressed ESCAPE": "ESCAPE",
        "pressed LEFT": "MOVE_SELECTION_LEFT",
        "shift pressed LEFT": "MOVE_SELECTION_FAST_LEFT",
        "pressed UP": "MOVE_SELECTION_UP",
        "shift pressed UP": "MOVE_SELECTION_FAST_UP",
        "pressed DOWN": "MOVE_SELECTION_DOWN",
        "shift pressed DOWN": "MOVE_SELECTION_FAST_DOWN",
        "pressed RIGHT": "MOVE_SELECTION_RIGHT",
        "shift pressed RIGHT": "MOVE_SELECTION_FAST_RIGHT",
        "pressed ENTER": "ACTIVATE_EDITIION",
        "shift pressed ENTER": "ACTIVATE_EDITIION"
    };

    const MAC_DUPLICATION: InputMap = {
        "alt pressed ALT": "ACTIVATE_DUPLICATION",
        "released ALT": "DEACTIVATE_DUPLICATION",
        "shift alt pressed ALT": "ACTIVATE_DUPLICATION",
        "shift released ALT": "DEACTIVATE_DUPLICATION",
        "meta alt pressed ALT": "ACTIVATE_DUPLICATION",
        "meta released ALT": "DEACTIVATE_DUPLICATION",
        "shift meta alt pressed ALT": "ACTIVATE_DUPLICATION",
        "shift meta released ALT": "DEACTIVATE_DUPLICATION",
        "alt pressed ESCAPE": "ESCAPE",
        "alt pressed ENTER": "ACTIVATE_EDITIION"
    };

    const DUPLICATION: InputMap = {
        "control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "released CONTROL": "DEACTIVATE_DUPLICATION",
        "shift control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "shift released CONTROL": "DEACTIVATE_DUPLICATION",
        "meta control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "meta released CONTROL": "DEACTIVATE_DUPLICATION",
        "shift meta control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "shift meta released CONTROL": "DEACTIVATE_DUPLICATION",
        "control pressed ESCAPE": "ESCAPE",
        "control pressed ENTER": "ACTIVATE_EDITIION"
    };

    const WINDOWS_MAGNETISM: InputMap = {
        "alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "released ALT": "TOGGLE_MAGNETISM_OFF",
        "shift alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "control alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "control released ALT": "TOGGLE_MAGNETISM_OFF",
        "shift control alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "shift control released ALT": "TOGGLE_MAGNETISM_OFF",
        "alt pressed ESCAPE": "ESCAPE",
        "alt pressed ENTER": "ACTIVATE_EDITIION"
    };

    const MAC_MAGNETISM: InputMap = {
        "meta pressed META": "TOGGLE_MAGNETISM_ON",
        "released META": "TOGGLE_MAGNETISM_OFF",
        "shift meta pressed META": "TOGGLE_MAGNETISM_ON",
        "shift released META": "TOGGLE_MAGNETISM_OFF",
        "alt meta pressed META": "TOGGLE_MAGNETISM_ON",
        "alt released META": "TOGGLE_MAGNETISM_OFF",
        "shift alt meta pressed META": "TOGGLE_MAGNETISM_ON",
        "shift alt released META": "TOGGLE_MAGNETISM_OFF",
        "meta pressed ESCAPE": "ESCAPE",
        "meta pressed ENTER": "ACTIVATE_EDITIION"
    };

    const MAGNETISM: InputMap = {
        "shift alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "alt shift pressed SHIFT": "TOGGLE_MAGNETISM_ON",
        "alt released SHIFT": "TOGGLE_MAGNETISM_OFF",
        "shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "control shift alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "control alt shift pressed SHIFT": "TOGGLE_MAGNETISM_ON",
        "control alt released SHIFT": "TOGGLE_MAGNETISM_OFF",
        "control shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "alt shift pressed ESCAPE": "ESCAPE",
        "alt shift  pressed ENTER": "ACTIVATE_EDITIION",
        "control alt shift pressed ESCAPE": "ESCAPE",
        "control alt shift pressed ENTER": "ACTIVATE_EDITIION"
    };

    const ALIGNMENT: InputMap = {
        "shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "released SHIFT": "DEACTIVATE_ALIGNMENT"
    };

    const WINDOWS_ALIGNMENT: InputMap = {
        "control shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "control released SHIFT": "DEACTIVATE_ALIGNMENT",
        "alt shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "alt released SHIFT": "DEACTIVATE_ALIGNMENT"
    };

    const MAC_ALIGNMENT: InputMap = {
        "alt shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "alt released SHIFT": "DEACTIVATE_ALIGNMENT",
        "meta shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "meta released SHIFT": "DEACTIVATE_ALIGNMENT"
    };

    const OTHER_ALIGNMENT: InputMap = {
        "control shift pressed SHIFT": "ACTIVATE_ALIGNMENT",
        "control released SHIFT": "DEACTIVATE_ALIGNMENT",
        "shift released ALT": "ACTIVATE_ALIGNMENT",
        "control shift released ALT": "ACTIVATE_ALIGNMENT"
    };

    const EDITION: InputMap = {
        "ESCAPE": "ESCAPE",
        "shift ESCAPE": "ESCAPE",
        "ENTER": "DEACTIVATE_EDITIION",
        "shift ENTER": "DEACTIVATE_EDITIION"
    };

    const MAC_EDITION: InputMap = {
        "alt ESCAPE": "ESCAPE",
        "alt ENTER": "DEACTIVATE_EDITIION",
        "alt shift ENTER": "DEACTIVATE_EDITIION",
        "alt pressed ALT": "ACTIVATE_DUPLICATION",
        "released ALT": "DEACTIVATE_DUPLICATION",
        "shift alt pressed ALT": "ACTIVATE_DUPLICATION",
        "shift released ALT": "DEACTIVATE_DUPLICATION"
    };

    const OTHER_EDITION: InputMap = {
        "control ESCAPE": "ESCAPE",
        "control ENTER": "DEACTIVATE_EDITIION",
        "control shift ENTER": "DEACTIVATE_EDITIION",
        "control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "released CONTROL": "DEACTIVATE_DUPLICATION",
        "shift control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "shift released CONTROL": "DEACTIVATE_DUPLICATION"
    };

    function merged(...maps: InputMap[]): InputMap {
        const all: InputMap = {};
        for (const map of maps) {
            for (const keyStroke of Object.keys(map)) {
                all[keyStroke] = map[keyStroke];
            }
        }
        return all;
    }

    /** The keys of the plan. Where two groups name one key, the later one counts. */
    export function defaultKeys(system: System): InputMap {
        if (system === "windows") {
            return merged(DEFAULT, DUPLICATION, WINDOWS_MAGNETISM, ALIGNMENT, WINDOWS_ALIGNMENT);
        } else if (system === "mac") {
            return merged(DEFAULT, MAC_DUPLICATION, MAC_MAGNETISM, ALIGNMENT, MAC_ALIGNMENT);
        } else {
            return merged(DEFAULT, DUPLICATION, MAGNETISM, ALIGNMENT, OTHER_ALIGNMENT);
        }
    }

    /** The keys of the plan while an object is edited in the tool tip. */
    export function editionKeys(system: System): InputMap {
        return merged(EDITION, system === "mac" ? MAC_EDITION : OTHER_EDITION);
    }
}
