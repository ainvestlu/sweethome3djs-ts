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
 * Content read from a URL with no dependency on other content when this URL is a JAR entry.
 * @author Emmanuel Puybaret
 */
class SimpleURLContent extends URLContent {
    public static readonly __class: string = "com.eteks.sweethome3d.tools.SimpleURLContent";
    public static readonly __interfaces: string[] = [
        "com.eteks.sweethome3d.model.Content"
    ];
}
