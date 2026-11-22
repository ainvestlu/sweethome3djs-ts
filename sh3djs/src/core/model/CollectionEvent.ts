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
 * Creates an event for an item with its index.
 * @param {Object} source the object to which an item was added or deleted
 * @param {Object} item   the added or deleted item
 * @param {number} index  the index at which the item was added or deleted, or -1 if unknown
 * @param {CollectionEvent.Type} type   <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
 * @class
 * @extends EventObject
 * @author Emmanuel Puybaret
 */
class CollectionEvent<T> extends EventObject {
    /*private*/ item: T;

    /*private*/ index: number;

    /*private*/ type: CollectionEvent.Type;

    public constructor(source?: any, item?: any, index?: any, type?: any) {
        if (((source != null) || source === null) && ((item != null) || item === null) && ((typeof index === 'number') || index === null) && ((typeof type === 'number') || type === null)) {
            let __args = arguments;
            super(source);
            if (this.item === undefined) { this.item = null; } 
            if (this.index === undefined) { this.index = 0; } 
            if (this.type === undefined) { this.type = null; } 
            this.item = item;
            this.index = index;
            this.type = type;
        } else if (((source != null) || source === null) && ((item != null) || item === null) && ((typeof index === 'number') || index === null) && type === undefined) {
            let __args = arguments;
            let type: any = __args[2];
            {
                let __args = arguments;
                let index: any = -1;
                super(source);
                if (this.item === undefined) { this.item = null; } 
                if (this.index === undefined) { this.index = 0; } 
                if (this.type === undefined) { this.type = null; } 
                this.item = item;
                this.index = index;
                this.type = type;
            }
            if (this.item === undefined) { this.item = null; } 
            if (this.index === undefined) { this.index = 0; } 
            if (this.type === undefined) { this.type = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the added or deleted item.
     * @return {Object}
     */
    public getItem(): T {
        return this.item;
    }

    /**
     * Returns the index of the item in collection or -1 if this index is unknown.
     * @return {number}
     */
    public getIndex(): number {
        return this.index;
    }

    /**
     * Returns the type of event.
     * @return {CollectionEvent.Type}
     */
    public getType(): CollectionEvent.Type {
        return this.type;
    }
}
CollectionEvent["__class"] = "com.eteks.sweethome3d.model.CollectionEvent";


namespace CollectionEvent {

    /**
     * The type of change in the collection.
     * @enum
     * @property {CollectionEvent.Type} ADD
     * @property {CollectionEvent.Type} DELETE
     * @class
     */
    export enum Type {
        ADD, DELETE
    }
}
CollectionEvent['__transients'] = ['source'];

