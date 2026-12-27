/*
 * Converted from Sweet Home 3D JS 7.5.2's HomeComponent3D.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomeComponent3D.js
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
 * The keys the 3D view answers and what each does, by operating system. A key is named as <code>KeyStrokes.getKeyStrokeForEvent</code> writes it: control, alt, meta
 * then shift. The base listed 16 of them in another order, which no event ever matched (item 83 of the inventory).
 */
namespace View3DKeys {
    export type Action = "MOVE_CAMERA_FORWARD" | "MOVE_CAMERA_FAST_FORWARD" | "MOVE_CAMERA_BACKWARD" | "MOVE_CAMERA_FAST_BACKWARD" |
        "MOVE_CAMERA_LEFT" | "MOVE_CAMERA_FAST_LEFT" | "MOVE_CAMERA_RIGHT" | "MOVE_CAMERA_FAST_RIGHT" |
        "ELEVATE_CAMERA_DOWN" | "ELEVATE_CAMERA_FAST_DOWN" | "ELEVATE_CAMERA_UP" | "ELEVATE_CAMERA_FAST_UP" |
        "ROTATE_CAMERA_YAW_LEFT" | "ROTATE_CAMERA_YAW_FAST_LEFT" | "ROTATE_CAMERA_YAW_RIGHT" | "ROTATE_CAMERA_YAW_FAST_RIGHT" |
        "ROTATE_CAMERA_PITCH_UP" | "ROTATE_CAMERA_PITCH_FAST_UP" | "ROTATE_CAMERA_PITCH_DOWN" | "ROTATE_CAMERA_PITCH_FAST_DOWN" |
        "ESCAPE" | "ACTIVATE_ALIGNMENT" | "DEACTIVATE_ALIGNMENT" | "TOGGLE_MAGNETISM_ON" | "TOGGLE_MAGNETISM_OFF" |
        "ACTIVATE_DUPLICATION" | "DEACTIVATE_DUPLICATION";
    export type InputMap = { [keyStroke: string]: Action | undefined };
    export type ActionMap = { [action in Action]: () => void };

    // Tolerate alt modifier for forward and backward moves with UP and DOWN keys to avoid
    // the user to release the alt key when he wants to alternate forward/backward and sideways moves
    const DEFAULT: InputMap = {
        "shift pressed UP": "MOVE_CAMERA_FAST_FORWARD",
        "alt shift pressed UP": "MOVE_CAMERA_FAST_FORWARD",
        "shift pressed W": "MOVE_CAMERA_FAST_FORWARD",
        "pressed UP": "MOVE_CAMERA_FORWARD",
        "alt pressed UP": "MOVE_CAMERA_FORWARD",
        "pressed W": "MOVE_CAMERA_FORWARD",
        "shift pressed DOWN": "MOVE_CAMERA_FAST_BACKWARD",
        "alt shift pressed DOWN": "MOVE_CAMERA_FAST_BACKWARD",
        "shift pressed S": "MOVE_CAMERA_FAST_BACKWARD",
        "pressed DOWN": "MOVE_CAMERA_BACKWARD",
        "alt pressed DOWN": "MOVE_CAMERA_BACKWARD",
        "pressed S": "MOVE_CAMERA_BACKWARD",
        "alt shift pressed LEFT": "MOVE_CAMERA_FAST_LEFT",
        "alt pressed LEFT": "MOVE_CAMERA_LEFT",
        "alt shift pressed RIGHT": "MOVE_CAMERA_FAST_RIGHT",
        "alt pressed RIGHT": "MOVE_CAMERA_RIGHT",
        "shift pressed LEFT": "ROTATE_CAMERA_YAW_FAST_LEFT",
        "shift pressed A": "ROTATE_CAMERA_YAW_FAST_LEFT",
        "pressed LEFT": "ROTATE_CAMERA_YAW_LEFT",
        "pressed A": "ROTATE_CAMERA_YAW_LEFT",
        "shift pressed RIGHT": "ROTATE_CAMERA_YAW_FAST_RIGHT",
        "shift pressed D": "ROTATE_CAMERA_YAW_FAST_RIGHT",
        "pressed RIGHT": "ROTATE_CAMERA_YAW_RIGHT",
        "pressed D": "ROTATE_CAMERA_YAW_RIGHT",
        "shift pressed PAGE_UP": "ROTATE_CAMERA_PITCH_FAST_UP",
        "pressed PAGE_UP": "ROTATE_CAMERA_PITCH_UP",
        "shift pressed PAGE_DOWN": "ROTATE_CAMERA_PITCH_FAST_DOWN",
        "pressed PAGE_DOWN": "ROTATE_CAMERA_PITCH_DOWN",
        "shift pressed HOME": "ELEVATE_CAMERA_FAST_UP",
        "pressed HOME": "ELEVATE_CAMERA_UP",
        "shift pressed END": "ELEVATE_CAMERA_FAST_DOWN",
        "pressed END": "ELEVATE_CAMERA_DOWN",
        "pressed ESCAPE": "ESCAPE",
        "shift pressed ESCAPE": "ESCAPE"
    };

    const MAC_DUPLICATION: InputMap = {
        "alt pressed ALT": "ACTIVATE_DUPLICATION",
        "released ALT": "DEACTIVATE_DUPLICATION",
        "alt shift pressed ALT": "ACTIVATE_DUPLICATION",
        "shift released ALT": "DEACTIVATE_DUPLICATION",
        "alt meta pressed ALT": "ACTIVATE_DUPLICATION",
        "meta released ALT": "DEACTIVATE_DUPLICATION",
        "alt meta shift pressed ALT": "ACTIVATE_DUPLICATION",
        "meta shift released ALT": "DEACTIVATE_DUPLICATION",
        "alt pressed ESCAPE": "ESCAPE"
    };

    const DUPLICATION: InputMap = {
        "control pressed CONTROL": "ACTIVATE_DUPLICATION",
        "released CONTROL": "DEACTIVATE_DUPLICATION",
        "control shift pressed CONTROL": "ACTIVATE_DUPLICATION",
        "shift released CONTROL": "DEACTIVATE_DUPLICATION",
        "control meta pressed CONTROL": "ACTIVATE_DUPLICATION",
        "meta released CONTROL": "DEACTIVATE_DUPLICATION",
        "control meta shift pressed CONTROL": "ACTIVATE_DUPLICATION",
        "meta shift released CONTROL": "DEACTIVATE_DUPLICATION",
        "control pressed ESCAPE": "ESCAPE"
    };

    /** Under Windows, magnetism toggled with Alt key. */
    const WINDOWS_MAGNETISM: InputMap = {
        "alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "released ALT": "TOGGLE_MAGNETISM_OFF",
        "alt shift pressed ALT": "TOGGLE_MAGNETISM_ON",
        "shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "control alt pressed ALT": "TOGGLE_MAGNETISM_ON",
        "control released ALT": "TOGGLE_MAGNETISM_OFF",
        "control alt shift pressed ALT": "TOGGLE_MAGNETISM_ON",
        "control shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "alt pressed ESCAPE": "ESCAPE"
    };

    /** Under Mac OS X, magnetism toggled with cmd key. */
    const MAC_MAGNETISM: InputMap = {
        "meta pressed META": "TOGGLE_MAGNETISM_ON",
        "released META": "TOGGLE_MAGNETISM_OFF",
        "meta shift pressed META": "TOGGLE_MAGNETISM_ON",
        "shift released META": "TOGGLE_MAGNETISM_OFF",
        "alt meta pressed META": "TOGGLE_MAGNETISM_ON",
        "alt released META": "TOGGLE_MAGNETISM_OFF",
        "alt meta shift pressed META": "TOGGLE_MAGNETISM_ON",
        "alt shift released META": "TOGGLE_MAGNETISM_OFF",
        "meta pressed ESCAPE": "ESCAPE"
    };

    /** Under other Unix systems, magnetism toggled with Alt + Shift key. */
    const MAGNETISM: InputMap = {
        "alt shift pressed ALT": "TOGGLE_MAGNETISM_ON",
        "alt shift pressed SHIFT": "TOGGLE_MAGNETISM_ON",
        "alt released SHIFT": "TOGGLE_MAGNETISM_OFF",
        "shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "control alt shift pressed ALT": "TOGGLE_MAGNETISM_ON",
        "control alt shift pressed SHIFT": "TOGGLE_MAGNETISM_ON",
        "control alt released SHIFT": "TOGGLE_MAGNETISM_OFF",
        "control shift released ALT": "TOGGLE_MAGNETISM_OFF",
        "alt shift pressed ESCAPE": "ESCAPE",
        "control alt shift pressed ESCAPE": "ESCAPE"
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

    function merged(...maps: InputMap[]): InputMap {
        const all: InputMap = {};
        for (const map of maps) {
            for (const keyStroke of Object.keys(map)) {
                all[keyStroke] = map[keyStroke];
            }
        }
        return all;
    }

    /** The keys of the 3D view. Where two groups name one key, the later one counts. */
    export function keys(system: PlanKeys.System): InputMap {
        if (system === "windows") {
            return merged(DEFAULT, DUPLICATION, WINDOWS_MAGNETISM, ALIGNMENT, WINDOWS_ALIGNMENT);
        } else if (system === "mac") {
            return merged(DEFAULT, MAC_DUPLICATION, MAC_MAGNETISM, ALIGNMENT, MAC_ALIGNMENT);
        } else {
            return merged(DEFAULT, DUPLICATION, MAGNETISM, ALIGNMENT, OTHER_ALIGNMENT);
        }
    }

    /** What each action asks the controller. */
    export function actions(controller: HomeController3D): ActionMap {
        return {
            "MOVE_CAMERA_FORWARD": () => controller.moveCamera(6.5),
            "MOVE_CAMERA_FAST_FORWARD": () => controller.moveCamera(32.5),
            "MOVE_CAMERA_BACKWARD": () => controller.moveCamera(-6.5),
            "MOVE_CAMERA_FAST_BACKWARD": () => controller.moveCamera(-32.5),
            "MOVE_CAMERA_LEFT": () => controller.moveCameraSideways(-2.5),
            "MOVE_CAMERA_FAST_LEFT": () => controller.moveCameraSideways(-10),
            "MOVE_CAMERA_RIGHT": () => controller.moveCameraSideways(2.5),
            "MOVE_CAMERA_FAST_RIGHT": () => controller.moveCameraSideways(10),
            "ELEVATE_CAMERA_DOWN": () => controller.elevateCamera(-2.5),
            "ELEVATE_CAMERA_FAST_DOWN": () => controller.elevateCamera(-10),
            "ELEVATE_CAMERA_UP": () => controller.elevateCamera(2.5),
            "ELEVATE_CAMERA_FAST_UP": () => controller.elevateCamera(10),
            "ROTATE_CAMERA_YAW_LEFT": () => controller.rotateCameraYaw(-Math.PI / 60),
            "ROTATE_CAMERA_YAW_FAST_LEFT": () => controller.rotateCameraYaw(-Math.PI / 12),
            "ROTATE_CAMERA_YAW_RIGHT": () => controller.rotateCameraYaw(Math.PI / 60),
            "ROTATE_CAMERA_YAW_FAST_RIGHT": () => controller.rotateCameraYaw(Math.PI / 12),
            "ROTATE_CAMERA_PITCH_UP": () => controller.rotateCameraPitch(-Math.PI / 120),
            "ROTATE_CAMERA_PITCH_FAST_UP": () => controller.rotateCameraPitch(-Math.PI / 24),
            "ROTATE_CAMERA_PITCH_DOWN": () => controller.rotateCameraPitch(Math.PI / 120),
            "ROTATE_CAMERA_PITCH_FAST_DOWN": () => controller.rotateCameraPitch(Math.PI / 24),
            "ESCAPE": () => controller.escape(),
            "ACTIVATE_ALIGNMENT": () => controller.setAlignmentActivated(true),
            "DEACTIVATE_ALIGNMENT": () => controller.setAlignmentActivated(false),
            "TOGGLE_MAGNETISM_ON": () => controller.toggleMagnetism(true),
            "TOGGLE_MAGNETISM_OFF": () => controller.toggleMagnetism(false),
            "ACTIVATE_DUPLICATION": () => controller.setDuplicationActivated(true),
            "DEACTIVATE_DUPLICATION": () => controller.setDuplicationActivated(false)
        };
    }
}
