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
 * A helper class for {@link CollectionListener CollectionListener} management.
 * <code>T</code> is the type of item stored in the collection.
 * @author Emmanuel Puybaret
 */
class CollectionChangeSupport<T> {
    public static readonly __class: string = "com.eteks.sweethome3d.model.CollectionChangeSupport";

    private readonly source: unknown;

    /**
     * The listeners in the order added; a null one is kept, as Java's list keeps it, and throws at the next event. A listener object
     * is held as the function of its entry in <code>listenerObjects</code>.
     */
    private readonly collectionListeners: Array<CollectionListener<T> | null> = [];

    /**
     * The listener objects added (Java's CollectionListener, which page code may pass as an object), each with the one function
     * this support holds for it while it is added, and the count of its additions (docs/FORK.md, defect 28).
     */
    private readonly listenerObjects: CollectionListenerEntry<T>[] = [];

    /**
     * Creates a collection change support.
     * @param source  the collection to which data will be added.
     */
    public constructor(source: unknown) {
        this.source = source;
    }

    /**
     * Adds the <code>listener</code> in parameter to the list of listeners that may be notified (null too, as in Java). A listener
     * object is notified through its <code>collectionChanged</code> method.
     */
    public addCollectionListener(listener: CollectionListener<T> | CollectionListenerObject<T> | null): void {
        let listenerFunction: CollectionListener<T> | null;
        if (listener == null) {
            listenerFunction = null;
        } else if (typeof listener === 'function') {
            listenerFunction = listener;
        } else {
            let entry = this.findListenerObject(listener);
            if (entry == null) {
                const listenerObject = listener;
                entry = { listener: listenerObject, wrapper: (ev) => listenerObject.collectionChanged(ev), count: 0 };
                this.listenerObjects.push(entry);
            }
            entry.count++;
            listenerFunction = entry.wrapper;
        }
        this.collectionListeners.push(listenerFunction);
    }

    /**
     * Removes the <code>listener</code> in parameter to the list of listeners that may be notified.
     * If it doesn't exist, it's simply ignored; if it was added several times, its first occurrence goes. A listener object takes out
     * the function it was added as, and an object never added is ignored.
     */
    public removeCollectionListener(listener: CollectionListener<T> | CollectionListenerObject<T> | null): void {
        let listenerFunction: CollectionListener<T> | null;
        if (listener == null) {
            listenerFunction = null;
        } else if (typeof listener === 'function') {
            listenerFunction = listener;
        } else {
            const entry = this.findListenerObject(listener);
            if (entry == null) {
                return;
            }
            entry.count--;
            if (entry.count === 0) {
                this.listenerObjects.splice(this.listenerObjects.indexOf(entry), 1);
            }
            listenerFunction = entry.wrapper;
        }
        const index = this.collectionListeners.indexOf(listenerFunction);
        if (index >= 0) {
            this.collectionListeners.splice(index, 1);
        }
    }

    /** Returns the entry of a listener object while it is added, else null. */
    private findListenerObject(listener: CollectionListenerObject<T>): CollectionListenerEntry<T> | null {
        for (const entry of this.listenerObjects) {
            if (entry.listener === listener) {
                return entry;
            }
        }
        return null;
    }

    /**
     * Fires a collection event about <code>item</code>, with the index -1.
     * @param item      the added or deleted item
     * @param eventType <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
     * @java fireCollectionChanged(java.lang.Object,com.eteks.sweethome3d.model.CollectionEvent.Type)
     */
    public fireCollectionChanged(item: T, eventType: CollectionEvent.Type | null): void;
    /**
     * Fires a collection event about <code>item</code> at a given <code>index</code>.
     * @param item      the added or deleted item
     * @param index     the optional index at which the item was added or deleted
     * @param eventType <code>CollectionEvent.Type.ADD</code> or <code>CollectionEvent.Type.DELETE</code>
     * @java fireCollectionChanged(java.lang.Object,int,com.eteks.sweethome3d.model.CollectionEvent.Type)
     */
    public fireCollectionChanged(item: T, index: number, eventType: CollectionEvent.Type | null): void;
    public fireCollectionChanged(item: T, indexOrEventType: number | null, eventType?: CollectionEvent.Type | null): void {
        // an int and a Type are both numbers here: only the argument count tells the two shapes apart
        if (arguments.length === 2) {
            this.fireCollectionChanged(item, -1, indexOrEventType as CollectionEvent.Type | null);
        } else {
            if (this.collectionListeners.length > 0) {
                // three arguments: the index (a Java int, never null) and the type
                const event = new CollectionEvent<T>(this.source, item, indexOrEventType as number, eventType as CollectionEvent.Type | null);
                // a copy, so that a listener may change the listeners safely
                for (const listener of this.collectionListeners.slice(0)) {
                    if (listener == null) {
                        throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.CollectionListener.collectionChanged('
                            + 'com.eteks.sweethome3d.model.CollectionEvent)" because "listener" is null');
                    }
                    listener(event);
                }
            }
        }
    }
}

/** A listener object added to a CollectionChangeSupport, the one function the support holds for it, and the count of its additions. */
interface CollectionListenerEntry<T> {
    listener: CollectionListenerObject<T>;
    wrapper: CollectionListener<T>;
    count: number;
}
