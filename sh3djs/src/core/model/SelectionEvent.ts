/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * Type of event notified when selection changes in home or furniture catalog.
 * @author Emmanuel Puybaret
 */
class SelectionEvent extends EventObject {
    public static readonly __class: string = "com.eteks.sweethome3d.model.SelectionEvent";

    public static readonly __transients: string[] = ['source'];

    private readonly oldSelectedItems: Array<unknown> | null;

    private readonly selectedItems: Array<unknown> | null;

    /**
     * Creates an event with an associated list of selected items and no old selection
     * (SelectionEvent.java:36-38, `this(source, null, selectedItems)`).
     * @java SelectionEvent(java.lang.Object,java.util.List)
     */
    public constructor(source: unknown, selectedItems: Array<unknown> | null);
    /**
     * Creates an event with the previous and the new list of selected items.
     * @java SelectionEvent(java.lang.Object,java.util.List,java.util.List)
     */
    public constructor(source: unknown, oldSelectedItems: Array<unknown> | null, selectedItems: Array<unknown> | null);
    public constructor(source: unknown, oldOrSelectedItems: Array<unknown> | null, selectedItems?: Array<unknown> | null) {
        if (arguments.length === 2) {
            super(source);
            this.oldSelectedItems = null;
            this.selectedItems = oldOrSelectedItems;
        } else {
            super(source);
            this.oldSelectedItems = oldOrSelectedItems;
            this.selectedItems = selectedItems as Array<unknown> | null; // given: three arguments
        }
    }

    /** Returns the previously selected items or <code>null</code> if not known. */
    public getOldSelectedItems(): Array<unknown> | null {
        return this.oldSelectedItems;
    }

    /** Returns the selected items. */
    public getSelectedItems(): Array<unknown> | null {
        return this.selectedItems;
    }
}
