/*
 * Converted from Sweet Home 3D JS 7.5.2's core.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * core.js
 *
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
 *
 * Copyright (c) 1997, 2013, Oracle and/or its affiliates. All rights reserved.
 * DO NOT ALTER OR REMOVE COPYRIGHT NOTICES OR THIS FILE HEADER.
 *
 * This code is free software; you can redistribute it and/or modify it
 * under the terms of the GNU General Public License version 2 only, as
 * published by the Free Software Foundation.  Oracle designates this
 * particular file as subject to the "Classpath" exception as provided
 * by Oracle in the LICENSE file that accompanied OpenJDK 8 source code.
 *
 * This code is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or
 * FITNESS FOR A PARTICULAR PURPOSE.  See the GNU General Public License
 * version 2 for more details (a copy is included in the LICENSE file that
 * accompanied this code).
 *
 * You should have received a copy of the GNU General Public License version
 * 2 along with this work; if not, write to the Free Software Foundation,
 * Inc., 51 Franklin St, Fifth Floor, Boston, MA 02110-1301 USA.
 */
/**
 * The support of an object that fires property changes: the listeners added for every property or for one, and the events told to them.
 * Adapted from java.beans.PropertyChangeSupport
 */
class PropertyChangeSupport {
    private readonly source: unknown;
    /**
     * Java's ChangeListenerMap.map: null while no listener is added, else its HashMap from a property name (null for the listeners of every property) to the listeners
     * added for it, in the order added. Kept as the entries in the order they came and the keys of a {@link HashMapKeys}, from which
     * <code>getPropertyChangeListeners()</code> lists the names in the order of Java's HashMap.
     */
    private map: PropertyChangeSupport.ListenerMap | null = null;

    public constructor(source: unknown) {
        this.source = source;
    }

    /**
     * Adds the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, a null listener, or a null property name, adds nothing,
     * and a {@link PropertyChangeListenerProxy} (an element of <code>getPropertyChangeListeners()</code>) adds its listener for its property name.
     * @param propertyName the name of an optional property to listen
     * @param listener a callback that will be called with a {@link PropertyChangeEvent} instance
     */
    public addPropertyChangeListener(listener: PropertyChangeSupport.Listener | null): void;
    public addPropertyChangeListener(propertyName: string | null, listener: PropertyChangeSupport.Listener | null): void;
    public addPropertyChangeListener(propertyName: string | PropertyChangeSupport.Listener | null, listener?: PropertyChangeSupport.Listener | null): void {
        if (listener === undefined) {
            // One parameter
            const single = propertyName as PropertyChangeSupport.Listener | null;
            if (single instanceof PropertyChangeListenerProxy) {
                this.addPropertyChangeListener(single.getPropertyName(), single.getListener());
            } else if (single != null) {
                this.addListener(null, single);
            }
        } else if (propertyName != null && listener != null) {
            const extracted = PropertyChangeSupport.extract(listener);
            if (extracted != null) {
                this.addListener(propertyName as string, extracted);
            }
        }
    }

    /**
     * Removes the <code>listener</code> in parameter to the list of listeners that may be notified. As in Java, one registration of the listener for that property name
     * goes (a listener added twice is still notified once), a null listener or property name removes nothing, and a {@link PropertyChangeListenerProxy} removes its
     * listener for its property name.
     * @param listener the listener to remove. If it doesn't exist, it's simply ignored.
     */
    public removePropertyChangeListener(listener: PropertyChangeSupport.Listener | null): void;
    public removePropertyChangeListener(propertyName: string | null, listener: PropertyChangeSupport.Listener | null): void;
    public removePropertyChangeListener(propertyName: string | PropertyChangeSupport.Listener | null, listener?: PropertyChangeSupport.Listener | null): void {
        if (listener === undefined) {
            // One parameter
            const single = propertyName as PropertyChangeSupport.Listener | null;
            if (single instanceof PropertyChangeListenerProxy) {
                this.removePropertyChangeListener(single.getPropertyName(), single.getListener());
            } else if (single != null) {
                this.removeListener(null, single);
            }
        } else if (propertyName != null && listener != null) {
            const extracted = PropertyChangeSupport.extract(listener);
            if (extracted != null) {
                this.removeListener(propertyName as string, extracted);
            }
        }
    }

    /**
     * Returns the listeners added: without a property name, those added for every property, then, for each property name, a {@link PropertyChangeListenerProxy} of each
     * listener added for it, the names in the order of Java's HashMap and each name's listeners in the order added; with a property name, the listeners added for it, in
     * the order added (none for a null name). A new array at each call.
     * Adapted from java.beans.PropertyChangeSupport.getPropertyChangeListeners() and getPropertyChangeListeners(String)
     * @param propertyName the name of an optional listened property
     */
    public getPropertyChangeListeners(): PropertyChangeSupport.Listener[];
    public getPropertyChangeListeners(propertyName: string | null): PropertyChangeSupport.Listener[];
    public getPropertyChangeListeners(propertyName?: string | null): PropertyChangeSupport.Listener[] {
        if (arguments.length === 0) {
            const listeners = this.getListeners(null);
            const entries = this.getEntriesInHashMapOrder();
            for (let i = 0; i < entries.length; i++) {
                const name = entries[i].name;
                if (name != null) {
                    for (let j = 0; j < entries[i].listeners.length; j++) {
                        listeners.push(new PropertyChangeListenerProxy(name, entries[i].listeners[j]));
                    }
                }
            }
            return listeners;
        } else {
            return propertyName != null ? this.getListeners(propertyName) : [];
        }
    }

    /**
     * Fires a property change event.
     * @param propertyName the name of the modified property
     * @param oldValue old value
     * @param newValue new value
     */
    public firePropertyChange(propertyName: string | null, oldValue: unknown, newValue: unknown): void {
        // As in Java, fires unless both values are non-null and oldValue.equals(newValue)
        if (oldValue == null || newValue == null || !Objects.equals(oldValue, newValue)) {
            const ev = new PropertyChangeEvent(this.source, propertyName, oldValue, newValue);
            // As in Java, the listeners added with no property name, then those added for this name, both lists read before any listener is told
            const listeners = this.getListeners(null).concat(propertyName != null ? this.getListeners(propertyName) : []);
            for (let j = 0; j < listeners.length; j++) {
                const listener = listeners[j];
                if (typeof listener === "function") {
                    listener(ev);
                } else {
                    listener.propertyChange(ev);
                }
            }
        }
    }

    /** Returns a copy of the listeners added for <code>name</code> (null: for every property), in the order added. */
    private getListeners(name: string | null): PropertyChangeSupport.Listener[] {
        const entry = this.getEntry(name);
        return entry != null ? entry.listeners.slice(0) : [];
    }

    /** Returns the entry of <code>name</code> in the map, or null. */
    private getEntry(name: string | null): PropertyChangeSupport.Entry | null {
        if (this.map != null) {
            for (let i = 0; i < this.map.entries.length; i++) {
                if (this.map.entries[i].name === name) {
                    return this.map.entries[i];
                }
            }
        }
        return null;
    }

    /**
     * Adds <code>listener</code> after the listeners of <code>name</code>, as Java's ChangeListenerMap.add puts the name in its HashMap: <code>HashMapKeys.put</code>
     * places the name (the end of its bucket, the doubling of the table, the trees of a long bucket).
     */
    private addListener(name: string | null, listener: PropertyChangeSupport.Listener): void {
        if (this.map == null) {
            this.map = { keys: new HashMapKeys(), entries: [] };
        }
        const entry = this.getEntry(name);
        if (entry != null) {
            entry.listeners.push(listener);
        } else {
            this.map.keys.put(name);
            this.map.entries.push({ name: name, listeners: [listener] });
        }
    }

    /** Removes the first registration of <code>listener</code> for <code>name</code>, then the name once it has no listener, then the map once it has no name, as Java's ChangeListenerMap.remove does. */
    private removeListener(name: string | null, listener: PropertyChangeSupport.Listener): void {
        const map = this.map;
        const entry = this.getEntry(name);
        if (map != null && entry != null) {
            const index = entry.listeners.indexOf(listener);
            if (index >= 0) {
                entry.listeners.splice(index, 1);
                if (entry.listeners.length === 0) {
                    map.keys.remove(name);
                    map.entries.splice(map.entries.indexOf(entry), 1);
                    if (map.entries.length === 0) {
                        this.map = null;
                    }
                }
            }
        }
    }

    /**
     * Returns the entries of the map in the order Java's HashMap iterates its keys, which is <code>HashMapKeys.order()</code>: by bucket, and in a bucket in the
     * order the keys came, the trees Java makes of a long bucket included.
     */
    private getEntriesInHashMapOrder(): PropertyChangeSupport.Entry[] {
        const map = this.map;
        if (map == null) {
            return [];
        }
        const names = map.entries.map((entry: PropertyChangeSupport.Entry): string | null => entry.name);
        return map.keys.order().map((name: string | null): PropertyChangeSupport.Entry => map.entries[names.indexOf(name)]);
    }

    /** Returns the listener of <code>listener</code>, unwrapped from its proxies, as Java's ChangeListenerMap.extract. */
    private static extract(listener: PropertyChangeSupport.Listener): PropertyChangeSupport.Listener | null {
        let current: PropertyChangeSupport.Listener | null = listener;
        while (current instanceof PropertyChangeListenerProxy) {
            current = current.getListener();
        }
        return current;
    }
}

namespace PropertyChangeSupport {
    /** A listener: an object with a <code>propertyChange</code> method, or a function (a listener of the page). */
    export type Listener = PropertyChangeListener | ((event: PropertyChangeEvent) => void);

    /** The listeners added for a property name (null: for every property), in the order added. */
    export interface Entry {
        name: string | null;
        listeners: Listener[];
    }

    /** The listeners of a support: its entries in the order they came, and their names as a {@link HashMapKeys}. */
    export interface ListenerMap {
        keys: HashMapKeys;
        entries: Entry[];
    }
}
