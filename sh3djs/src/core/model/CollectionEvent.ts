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
 * Type of event notified when an item is added or deleted from a list.
 * <code>T</code> is the type of item stored in the collection.
 * @author Emmanuel Puybaret
 */
class CollectionEvent<T> extends EventObject {
    public static readonly __class: string = "com.eteks.sweethome3d.model.CollectionEvent";

    public static readonly __transients: string[] = ['source'];

    private readonly item: T;

    private readonly index: number;

    private readonly type: CollectionEvent.Type | null;

    /**
     * Creates an event for an item that has no index: its index is -1 (CollectionEvent.java:45-47,
     * `this(source, item, -1, type)`).
     * @param source the object to which an item was added or deleted
     * @param item   the added or deleted item
     * @param type   <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
     * @java CollectionEvent(java.lang.Object,java.lang.Object,com.eteks.sweethome3d.model.CollectionEvent.Type)
     */
    public constructor(source: unknown, item: T, type: CollectionEvent.Type | null);
    /**
     * Creates an event for an item with its index.
     * @param source the object to which an item was added or deleted
     * @param item   the added or deleted item
     * @param index  the index at which the item was added or deleted, or -1 if unknown
     * @param type   <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
     * @java CollectionEvent(java.lang.Object,java.lang.Object,int,com.eteks.sweethome3d.model.CollectionEvent.Type)
     */
    public constructor(source: unknown, item: T, index: number, type: CollectionEvent.Type | null);
    public constructor(source: unknown, item: T, indexOrType: number | null, type?: CollectionEvent.Type | null) {
        // an int and a Type are both numbers here: only the argument count tells the two shapes apart
        if (arguments.length === 3) {
            super(source);
            this.item = item;
            this.index = -1;
            this.type = indexOrType;
        } else {
            super(source);
            this.item = item;
            // four arguments: the index (a Java int, never null) and the type
            this.index = indexOrType as number;
            this.type = type as CollectionEvent.Type | null;
        }
    }

    /** Returns the added or deleted item. */
    public getItem(): T {
        return this.item;
    }

    /** Returns the index of the item in collection or -1 if this index is unknown. */
    public getIndex(): number {
        return this.index;
    }

    /** Returns the type of event. */
    public getType(): CollectionEvent.Type | null {
        return this.type;
    }
}

namespace CollectionEvent {
    /** The type of change in the collection. */
    export enum Type {
        ADD, DELETE
    }
}
