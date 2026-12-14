/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * core.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License version
 * 2 along with this work; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin St, Fifth Floor, Boston, MA 02110-1301 USA.
 */
/**
 * The text of a keyboard event as the key strokes of <code>javax.swing.KeyStroke</code> are written in a resource file (the syntax of
 * <code>KeyStroke.getKeyStroke(String)</code>).
 */
namespace KeyStrokes {
    /** The name of each key code the page reads, as <code>java.awt.event.KeyEvent</code> names its virtual key. */
    const KEY_CODE_TEXTS: { [keyCode: number]: string } = {
        8: "BACK_SPACE",
        9: "TAB",
        13: "ENTER",
        16: "SHIFT",
        17: "CONTROL",
        18: "ALT",
        19: "PAUSE",
        20: "CAPS_LOCK",
        27: "ESCAPE",
        33: "PAGE_UP",
        34: "PAGE_DOWN",
        35: "END",
        36: "HOME",
        37: "LEFT",
        38: "UP",
        39: "RIGHT",
        40: "DOWN",
        45: "INSERT",
        46: "DELETE",
        48: "0",
        49: "1",
        50: "2",
        51: "3",
        52: "4",
        53: "5",
        54: "6",
        55: "7",
        56: "8",
        57: "9",
        65: "A",
        66: "B",
        67: "C",
        68: "D",
        69: "E",
        70: "F",
        71: "G",
        72: "H",
        73: "I",
        74: "J",
        75: "K",
        76: "L",
        77: "M",
        78: "N",
        79: "O",
        80: "P",
        81: "Q",
        82: "R",
        83: "S",
        84: "T",
        85: "U",
        86: "V",
        87: "W",
        88: "X",
        89: "Y",
        90: "Z",
        91: "META",
        92: "META",
        96: "NUMPAD0",
        97: "NUMPAD1",
        98: "NUMPAD2",
        99: "NUMPAD3",
        100: "NUMPAD4",
        101: "NUMPAD5",
        102: "NUMPAD6",
        103: "NUMPAD7",
        104: "NUMPAD8",
        105: "NUMPAD9",
        106: "MULTIPLY",
        107: "ADD",
        109: "VK_SUBTRACT",
        110: "VK_DECIMAL",
        111: "VK_DIVIDE",
        112: "F1",
        113: "F2",
        114: "F3",
        115: "F4",
        116: "F5",
        117: "F6",
        118: "F7",
        119: "F8",
        120: "F9",
        121: "F10",
        122: "F11",
        123: "F12",
        144: "VK_NUM_LOCK",
        145: "VK_SCROLL_LOCK",
        186: "VK_SEMICOLON",
        187: "VK_EQUALS",
        188: "VK_COMMA",
        190: "VK_PERIOD",
        191: "VK_SLASH",
        219: "VK_OPEN_BRACKET",
        220: "VK_BACK_SLASH",
        221: "VK_CLOSE_BRACKET",
        222: "VK_QUOTE"
    };

    /**
     * Returns a string describing the key event in parameter.
     * @param keyEventType "keyup", "keydown" or "keypress"
     * @return a string describing the key stroke event, empty for a key without a name
     */
    export function getKeyStrokeForEvent(ev: KeyboardEvent, keyEventType?: string): string {
        let keyStroke = "";
        const keyName = KEY_CODE_TEXTS[ev.keyCode];
        if (keyName != null) {
            if (ev.ctrlKey) {
                keyStroke += "control ";
            }
            if (ev.altKey) {
                keyStroke += "alt ";
            }
            if (ev.metaKey) {
                keyStroke += "meta ";
            }
            if (ev.shiftKey) {
                keyStroke += "shift ";
            }
            const nameWithoutVK = keyName.indexOf("VK_") === 0
                ? keyName.substring(3)
                : keyName;
            if (keyEventType !== undefined) {
                keyStroke += (keyEventType === "keyup" ? "released " : "pressed ");
            }
            keyStroke += nameWithoutVK;
        }
        return keyStroke;
    }
}
