/*
 * Converted from Sweet Home 3D JS 7.5.2's URLContent.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * URLContent.js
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
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA02111-1307USA
 */

/**
 * Internet Explorer's document: <code>documentMode</code> is its own member, which no other browser has.
 */
interface InternetExplorerDocument extends Document {
    documentMode?: number;
}

/**
 * Utilities about the system environment.
 * @author Emmanuel Puybaret
 */
namespace OperatingSystem {
    /**
     * Returns <code>true</code> if the operating system is Linux.
     */
    function isLinux(): boolean {
        return navigator.platform.indexOf("Linux") !== -1;
    }

    /**
     * Returns <code>true</code> if the operating system is Windows.
     */
    export function isWindows(): boolean {
        return navigator.platform.indexOf("Win") !== -1;
    }

    /**
     * Returns <code>true</code> if the operating system is Mac OS X.
     */
    export function isMacOSX(): boolean {
        return navigator.platform.indexOf("Mac") !== -1;
    }

    /**
     * Returns the operating system name used to filter some information.
     */
    export function getName(): string {
        if (isMacOSX()) {
            return "Mac OS X";
        } else if (isLinux()) {
            return "Linux";
        } else if (isWindows()) {
            return "Windows";
        } else {
            return "Other";
        }
    }

    /**
     * Returns <code>true</code> if the current browser is Internet Explorer or Edge (note based on Chromium).
     */
    export function isInternetExplorerOrLegacyEdge(): boolean {
        // IE and Edge test from https://stackoverflow.com/questions/31757852/how-can-i-detect-internet-explorer-ie-and-microsoft-edge-using-javascript
        return isInternetExplorer() || /Edge/.test(navigator.userAgent);
    }

    /**
     * Returns <code>true</code> if the current browser is Internet Explorer.
     */
    export function isInternetExplorer(): boolean {
        // IE test from https://stackoverflow.com/questions/31757852/how-can-i-detect-internet-explorer-ie-and-microsoft-edge-using-javascript
        return (document as InternetExplorerDocument).documentMode !== undefined;
    }
}
