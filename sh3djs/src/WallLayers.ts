/*
 * WallLayers.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the layers of a wall, that the 3D view shows where the wall is cut. Sweet Home 3D,
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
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
 * What a wall is made of, from its left side to its right side: its two outer layers, that wear the colour or the texture of the sides, and the ones between them,
 * each in a colour of its own. Kept in the wall's property {@link WallLayers.PROPERTY} as `10 60:#e3b84f 20:#b98a55 10`: the share of each layer in the thickness.
 */
class WallLayers {
    public static readonly PROPERTY: string = "sweethome3djs-ts.layers";
    private static readonly MAX_LAYERS: number = 8;

    /** Where each layer ends, from 0 (the left side) to 1 (the right side): one place less than there are layers. */
    public readonly bounds: readonly number[];
    /** The colours of the layers between the two outer ones. */
    public readonly colors: readonly number[];

    private constructor(bounds: readonly number[], colors: readonly number[]) {
        this.bounds = bounds;
        this.colors = colors;
    }

    /** The layers of <code>wall</code>, or null when it says none that can be read. */
    public static of(wall: Wall): WallLayers | null {
        const text = wall.getProperty(WallLayers.PROPERTY);
        return text == null ? null : WallLayers.parse(text);
    }

    public static parse(text: string): WallLayers | null {
        const parts = text.split(" ");
        if (parts.length < 2 || parts.length > WallLayers.MAX_LAYERS) {
            return null;
        }
        const shares: number[] = [];
        const colors: number[] = [];
        for (let i = 0; i < parts.length; i++) {
            const outer = i === 0 || i === parts.length - 1;
            const layer = (outer ? /^(\d+(?:\.\d+)?)$/ : /^(\d+(?:\.\d+)?):#([0-9a-f]{6})$/i).exec(parts[i]);
            if (layer == null || Number(layer[1]) === 0) {
                return null;
            }
            shares.push(Number(layer[1]));
            if (!outer) {
                colors.push(parseInt(layer[2], 16));
            }
        }
        const total = shares.reduce((sum: number, share: number): number => sum + share, 0);
        let end = 0;
        return new WallLayers(shares.slice(0, -1).map((share: number): number => {
            end += share;
            return end / total;
        }), colors);
    }

    /** Turns the layers of <code>wall</code> as its sides, when its direction is reversed. */
    public static reverse(wall: Wall): void {
        const text = wall.getProperty(WallLayers.PROPERTY);
        if (text != null) {
            wall.setProperty(WallLayers.PROPERTY, text.split(" ").reverse().join(" "));
        }
    }
}
