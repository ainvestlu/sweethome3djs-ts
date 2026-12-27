/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePane.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePane.js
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
 * The items cut or copied in the home's pane.
 */
class HomeClipboard {
    private items: Selectable[] | null = null;

    public isEmpty(): boolean {
        return this.items == null;
    }

    public getItems(): Selectable[] | null {
        return this.items;
    }

    public setItems(items: Selectable[]): void {
        this.items = Home.duplicate(items);
    }

    /** Returns new copies of the items, for one paste. */
    public copyItems(): Selectable[] {
        return this.items == null ? [] : Home.duplicate(this.items);
    }
}
