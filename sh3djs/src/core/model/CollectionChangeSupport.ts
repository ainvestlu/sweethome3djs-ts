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
 * Creates a collection change support.
 * @param {Object} source  the collection to which data will be added.
 * @class
 * @author Emmanuel Puybaret
 */
class CollectionChangeSupport<T> {
    /*private*/ source: any;

    /*private*/ collectionListeners: Array<CollectionListener<T>>;

    public constructor(source: any) {
        if (this.source === undefined) { this.source = null; }
        if (this.collectionListeners === undefined) { this.collectionListeners = null; }
        this.source = source;
        this.collectionListeners = <any>([]);
    }

    /**
     * Adds the <code>listener</code> in parameter to the list of listeners that may be notified.
     * @param {Object} listener  the listener to add
     */
    public addCollectionListener(listener: CollectionListener<T>) {
        /* add */(this.collectionListeners.push(listener)>0);
    }

    /**
     * Removes the <code>listener</code> in parameter to the list of listeners that may be notified.
     * @param {Object} listener  the listener to remove. If it doesn't exist, it's simply ignored.
     */
    public removeCollectionListener(listener: CollectionListener<T>) {
        /* remove */(a => { let index = a.indexOf(listener); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.collectionListeners);
    }

    public fireCollectionChanged$java_lang_Object$com_eteks_sweethome3d_model_CollectionEvent_Type(item: T, eventType: CollectionEvent.Type) {
        this.fireCollectionChanged(item, -1, eventType);
    }

    public fireCollectionChanged$java_lang_Object$int$com_eteks_sweethome3d_model_CollectionEvent_Type(item: T, index: number, eventType: CollectionEvent.Type) {
        if (!/* isEmpty */(this.collectionListeners.length == 0)){
            const event: CollectionEvent<T> = <any>(new CollectionEvent<T>(this.source, item, index, eventType));
            const listeners: CollectionListener<T>[] = /* toArray */this.collectionListeners.slice(0);
            for(let index1 = 0; index1 < listeners.length; index1++) {
                let listener = listeners[index1];
                {
                    listener(event);
                }
            }
        }
    }

    /**
     * Fires a collection event about <code>item</code> at a given <code>index</code>.
     * @param {Object} item     the added ore deleted item
     * @param {number} index    the optional index at which the item was added or deleted
     * @param {CollectionEvent.Type} eventType <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
     */
    public fireCollectionChanged(item?: any, index?: any, eventType?: any) {
        if (((item != null) || item === null) && ((typeof index === 'number') || index === null) && ((typeof eventType === 'number') || eventType === null)) {
            return <any>this.fireCollectionChanged$java_lang_Object$int$com_eteks_sweethome3d_model_CollectionEvent_Type(item, index, eventType);
        } else if (((item != null) || item === null) && ((typeof index === 'number') || index === null) && eventType === undefined) {
            return <any>this.fireCollectionChanged$java_lang_Object$com_eteks_sweethome3d_model_CollectionEvent_Type(item, index);
        } else throw new Error('invalid overload');
    }
}
CollectionChangeSupport["__class"] = "com.eteks.sweethome3d.model.CollectionChangeSupport";


