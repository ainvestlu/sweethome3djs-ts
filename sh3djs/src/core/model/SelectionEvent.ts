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

    public constructor(source?: any, oldSelectedItems?: any, selectedItems?: any) {
        if (((source != null) || source === null) && ((oldSelectedItems != null && (oldSelectedItems instanceof Array)) || oldSelectedItems === null) && ((selectedItems != null && (selectedItems instanceof Array)) || selectedItems === null)) {
            let __args = arguments;
            super(source);
            if (this.oldSelectedItems === undefined) { this.oldSelectedItems = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            this.oldSelectedItems = oldSelectedItems;
            this.selectedItems = selectedItems;
        } else if (((source != null) || source === null) && ((oldSelectedItems != null && (oldSelectedItems instanceof Array)) || oldSelectedItems === null) && selectedItems === undefined) {
            let __args = arguments;
            let selectedItems: any = __args[1];
            {
                let __args = arguments;
                let oldSelectedItems: any = null;
                super(source);
                if (this.oldSelectedItems === undefined) { this.oldSelectedItems = null; } 
                if (this.selectedItems === undefined) { this.selectedItems = null; } 
                this.oldSelectedItems = oldSelectedItems;
                this.selectedItems = selectedItems;
            }
            if (this.oldSelectedItems === undefined) { this.oldSelectedItems = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
        } else throw new Error('invalid overload');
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

