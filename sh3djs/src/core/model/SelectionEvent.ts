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
 * Creates an event with an associated list of selected items.
 * @param {Object} source
 * @param {? extends java.lang.Object[]} oldSelectedItems
 * @param {? extends java.lang.Object[]} selectedItems
 * @class
 * @extends EventObject
 * @author Emmanuel Puybaret
 */
class SelectionEvent extends EventObject {
    /*private*/ oldSelectedItems: Array<any>;

    /*private*/ selectedItems: Array<any>;

    /**
     * Creates an event with an associated list of selected items.
     * @java SelectionEvent(java.lang.Object,java.util.List)
     */
    public constructor(source: any, selectedItems: Array<any>);
    /**
     * Creates an event with an associated list of selected items.
     * @java SelectionEvent(java.lang.Object,java.util.List,java.util.List)
     */
    public constructor(source: any, oldSelectedItems: Array<any>, selectedItems: Array<any>);
    public constructor(source: any, oldOrSelectedItems: Array<any>, selectedItems?: Array<any>) {
        if (arguments.length === 2) {
            super(source);
            this.oldSelectedItems = null;
            this.selectedItems = oldOrSelectedItems;
        } else {
            super(source);
            this.oldSelectedItems = oldOrSelectedItems;
            this.selectedItems = selectedItems;
        }
    }

    /**
     * Returns the previously selected items or <code>null</code> if not known.
     * @return {? extends java.lang.Object[]}
     */
    public getOldSelectedItems(): Array<any> {
        return this.oldSelectedItems;
    }

    /**
     * Returns the selected items.
     * @return {? extends java.lang.Object[]}
     */
    public getSelectedItems(): Array<any> {
        return this.selectedItems;
    }
}
SelectionEvent["__class"] = "com.eteks.sweethome3d.model.SelectionEvent";
SelectionEvent['__transients'] = ['source'];

