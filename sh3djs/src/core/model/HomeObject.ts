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
 * An object with an ID and data where users can store their own properties.
 * @author Emmanuel Puybaret
 */
abstract class HomeObject {
    public static __class: string = "com.eteks.sweethome3d.model.HomeObject";

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static __transients: string[] = ['propertyChangeSupport'];

    private static readonly ID_DEFAULT_PREFIX: string = "object";

    private id: string;

    /**
     * The properties with a name, or <code>null</code> when there is none: a plain object (the incremental recorder marks the type
     * of a content only in an object whose constructor is <code>Object</code>), read by its own keys only and written with
     * <code>Object.defineProperty</code>, so that every name, <code>__proto__</code> and the names of Object.prototype's members
     * included, is a key of its own (docs/FORK.md, defect 32).
     */
    private properties: HomeObject.Properties | null = null;

    /**
     * The value of the property named <code>null</code>, which Java's map keeps apart from the one named "null", or
     * <code>undefined</code> when there is none (an undefined field is left out of the JSON of the incremental recorder).
     */
    private nullNamedProperty: string | Content | undefined = undefined;

    /**
     * The keys of the map Java keeps the properties in (a singleton map for one property, a HashMap for more, null for none), which tell the order and the
     * fail-fast key set of <code>getPropertyNames</code>; they hold no value. A side table, not a field: the incremental recorder neither records nor copies
     * them (docs/FORK.md, defect 438). Made on demand for an object whose properties were set without them.
     */
    private static readonly propertyKeys: WeakMap<HomeObject, HomeObject.PropertyKeys | null> = new WeakMap<HomeObject, HomeObject.PropertyKeys | null>();

    /** The support of the property listeners, made with the first listener and dropped with the last one. */
    private propertyChangeSupport: PropertyChangeSupport | null = null;

    /**
     * Returns a new ID prefixed by the given string.
     */
    public static createId(prefix: string): string {
        return prefix + "-" + UUID.randomUUID();
    }

    /**
     * Creates a new object with the given <code>id</code>, or with a unique ID prefixed by <code>object-</code>.
     * @throws IllegalArgumentException if <code>id</code> is null
     * @java HomeObject()
     * @java HomeObject(java.lang.String)
     */
    public constructor(id: string | null = HomeObject.createId(HomeObject.ID_DEFAULT_PREFIX)) {
        if (id == null) {
            throw new IllegalArgumentException("ID must exist");
        }
        this.id = id;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this object. Properties set with <code>setProperty</code>
     * are notified with an event of {@link PropertyChangeEvent} class.
     * @java addPropertyChangeListener(java.beans.PropertyChangeListener)
     */
    public addPropertyChangeListener(listener: HomeObject.Listener | null): void;
    /**
     * Adds the property change <code>listener</code> in parameter to this object for a specific property name.
     * @java addPropertyChangeListener(java.lang.String,java.beans.PropertyChangeListener)
     */
    public addPropertyChangeListener(propertyName: string | null, listener: HomeObject.Listener | null): void;
    public addPropertyChangeListener(propertyNameOrListener: string | HomeObject.Listener | null,
                                     listener?: HomeObject.Listener | null): void {
        if (arguments.length === 1) {
            this.getPropertyChangeSupport().addPropertyChangeListener(propertyNameOrListener as HomeObject.Listener | null);
        } else {
            this.getPropertyChangeSupport().addPropertyChangeListener(propertyNameOrListener as string | null,
                listener as HomeObject.Listener | null);
        }
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this object.
     * @java removePropertyChangeListener(java.beans.PropertyChangeListener)
     */
    public removePropertyChangeListener(listener: HomeObject.Listener | null): void;
    /**
     * Removes the property change <code>listener</code> added to this object for a specific property name.
     * @java removePropertyChangeListener(java.lang.String,java.beans.PropertyChangeListener)
     */
    public removePropertyChangeListener(propertyName: string | null, listener: HomeObject.Listener | null): void;
    public removePropertyChangeListener(propertyNameOrListener: string | HomeObject.Listener | null,
                                        listener?: HomeObject.Listener | null): void {
        if (arguments.length === 1) {
            this.changePropertyChangeSupport((support) =>
                support.removePropertyChangeListener(propertyNameOrListener as HomeObject.Listener | null));
        } else {
            this.changePropertyChangeSupport((support) =>
                support.removePropertyChangeListener(propertyNameOrListener as string | null, listener as HomeObject.Listener | null));
        }
    }

    /**
     * Returns the property change support of this object, made on the fly.
     */
    private getPropertyChangeSupport(): PropertyChangeSupport {
        if (this.propertyChangeSupport == null) {
            this.propertyChangeSupport = new PropertyChangeSupport(this);
        }
        return this.propertyChangeSupport;
    }

    /**
     * Applies <code>change</code> to the property change support of this object if it exists, then drops the support once it
     * has no listener left.
     */
    private changePropertyChangeSupport(change: (support: PropertyChangeSupport) => void): void {
        if (this.propertyChangeSupport != null) {
            change(this.propertyChangeSupport);
            if (this.propertyChangeSupport.getPropertyChangeListeners().length === 0) {
                this.propertyChangeSupport = null;
            }
        }
    }

    /**
     * Fires a property change of {@link PropertyChangeEvent} class to listeners.
     */
    protected firePropertyChange(propertyName: string | null, oldValue: unknown, newValue: unknown): void {
        if (this.propertyChangeSupport != null) {
            this.propertyChangeSupport.firePropertyChange(propertyName, oldValue, newValue);
        }
    }

    /**
     * Returns the unique ID of this object.
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Returns the value of the property <code>name</code> (Java's <code>Map.get</code>), or <code>null</code>.
     */
    private getPropertyValue(name: string | null): string | Content | null {
        if (name == null) {
            return this.nullNamedProperty === undefined ? null : this.nullNamedProperty;
        } else if (this.properties == null) {
            return null;
        }
        return Object.prototype.hasOwnProperty.call(this.properties, name) ? this.properties[name] : null;
    }

    /**
     * Returns <code>true</code> if <code>value</code> is a content (its class lists the Content interface).
     */
    private static isContent(value: Object): value is Content {
        const type = value.constructor as HomeObject.JavaClass | undefined;
        return type != null && type.__interfaces != null && type.__interfaces.indexOf("com.eteks.sweethome3d.model.Content") >= 0;
    }

    /**
     * Returns the value of the property <code>name</code>, or <code>null</code> if it doesn't exist or isn't a string.
     */
    public getProperty(name: string | null): string | null {
        const propertyValue = this.getPropertyValue(name);
        return typeof propertyValue === 'string' ? propertyValue : null;
    }

    /**
     * Returns the value of the content <code>name</code>, or <code>null</code> if it doesn't exist or isn't a content.
     */
    public getContentProperty(name: string | null): Content | null {
        const propertyValue = this.getPropertyValue(name);
        return propertyValue != null && HomeObject.isContent(propertyValue) ? propertyValue : null;
    }

    /**
     * Returns <code>true</code> if the type of given property is a content.
     */
    public isContentProperty(name: string | null): boolean {
        const propertyValue = this.getPropertyValue(name);
        return propertyValue != null && HomeObject.isContent(propertyValue);
    }

    /**
     * Sets the value of a property associated with this object, a string or a content, or <code>null</code> to remove it.
     * Once the property is updated, listeners added to this object will receive a change event of {@link PropertyChangeEvent}
     * class. To avoid any issue with existing or future properties of Sweet Home 3D classes, do not use property names written
     * with only upper case letters.
     * @throws IllegalArgumentException if the <code>value</code> isn't a string or a content
     * @java setProperty(java.lang.String,java.lang.String)
     * @java setProperty(java.lang.String,java.lang.Object)
     */
    public setProperty(name: string | null, value: Object | null): void {
        if (value != null && typeof value !== 'string' && !HomeObject.isContent(value)) {
            throw new IllegalArgumentException("Property value can be only a string or a content, not an instance of class "
                + HomeObject.getClassName(value));
        }
        const oldValue = this.getPropertyValue(name);
        if (value == null) {
            if (oldValue != null) {
                this.removePropertyKey(name);
            }
            if (name == null) {
                this.nullNamedProperty = undefined;
            } else if (this.properties != null) {
                delete this.properties[name];
                if (Object.keys(this.properties).length === 0) {
                    this.properties = null;
                }
            }
            if (oldValue != null) {
                this.firePropertyChange(name, oldValue, null);
            }
        } else {
            this.putPropertyKey(name, oldValue != null);
            if (name == null) {
                this.nullNamedProperty = value;
            } else {
                if (this.properties == null) {
                    this.properties = {};
                }
                HomeObject.putProperty(this.properties, name, value);
            }
            // Event fired only if not null value changed
            this.firePropertyChange(name, oldValue, value);
        }
    }

    /**
     * Returns the name of the class of <code>value</code>: its Java name for a class of the core (<code>__class</code>), else the
     * name of its constructor, or <code>java.lang.Object</code> for an object without one.
     */
    private static getClassName(value: Object): string {
        const type = value.constructor as HomeObject.JavaClass | undefined;
        if (type == null) {
            return "java.lang.Object";
        }
        return type.__class != null ? type.__class : type.name;
    }

    /**
     * Stores <code>value</code> as the own property <code>name</code> of <code>properties</code>, whatever the name
     * (an assignment to <code>__proto__</code> would set the object's prototype).
     */
    private static putProperty(properties: HomeObject.Properties, name: string, value: string | Content): void {
        Object.defineProperty(properties, name, { value: value, enumerable: true, writable: true, configurable: true });
    }

    /** Returns the number of properties, the one named <code>null</code> included. */
    private getPropertyCount(): number {
        return (this.properties != null ? Object.keys(this.properties).length : 0) + (this.nullNamedProperty !== undefined ? 1 : 0);
    }

    /** Returns the names of the properties, the one named <code>null</code> first, as they are in the object (not Java's order). */
    private getStoredPropertyNames(): Array<string | null> {
        const names: Array<string | null> = this.properties != null ? Object.keys(this.properties) : [];
        if (this.nullNamedProperty !== undefined) {
            names.unshift(null);
        }
        return names;
    }

    /**
     * Returns the keys of the map of the properties: made from the properties when this object has none yet (an object read from a file: a map of one property is
     * a singleton, a map of several is a HashMap made as a copy would be), null while it has no property.
     */
    private getPropertyKeys(): HomeObject.PropertyKeys | null {
        if (!HomeObject.propertyKeys.has(this)) {
            const names = this.getStoredPropertyNames();
            HomeObject.propertyKeys.set(this, names.length === 0 ? null : names.length === 1 ? { singleton: names[0] } : { hash: new JavaHashMapKeys(names) });
        }
        return HomeObject.propertyKeys.get(this) as HomeObject.PropertyKeys | null;
    }

    /**
     * Puts the name in the map as <code>setProperty</code> does (HomeObject.java:249-262): a singleton map when there is no property or when the only one is this name
     * (a new singleton), else a HashMap, made as a copy of the singleton, or of a map of one property, when it needs a second one.
     */
    private putPropertyKey(name: string | null, existing: boolean): void {
        const keys = this.getPropertyKeys();
        if (keys == null || (this.getPropertyCount() === 1 && existing)) {
            HomeObject.propertyKeys.set(this, { singleton: name });
        } else {
            let hash: JavaHashMapKeys;
            if (this.getPropertyCount() === 1) {
                hash = new JavaHashMapKeys([keys.singleton !== undefined ? keys.singleton : (keys.hash as JavaHashMapKeys).order()[0]]);
                HomeObject.propertyKeys.set(this, { hash });
            } else {
                hash = keys.hash as JavaHashMapKeys;
            }
            hash.put(name);
        }
    }

    /**
     * Removes the name from the map as <code>setProperty(name, null)</code> does (HomeObject.java:237-248): a singleton map refuses and the map is dropped, a HashMap
     * removes the key (a structural change) and is dropped when it is empty.
     */
    private removePropertyKey(name: string | null): void {
        const keys = this.getPropertyKeys();
        if (keys != null) {
            if (keys.hash === undefined) {
                HomeObject.propertyKeys.set(this, null);
            } else {
                keys.hash.remove(name);
                if (keys.hash.size() === 0) {
                    HomeObject.propertyKeys.set(this, null);
                }
            }
        }
    }

    /**
     * Returns the property names: the key set of the map of the properties, a live and fail-fast view in the order of Java's HashMap (a modification of the properties
     * while it is read throws a ConcurrentModificationException, as HashMap's iterator does), <code>contains</code> asking the map as it is.
     * @return a collection of all the names of the properties set with {@link #setProperty(String, String) setProperty}
     */
    public getPropertyNames(): HomeObject.PropertyNames {
        const keys = this.getPropertyKeys();
        if (keys == null) {
            return HomeObject.staticNames([]);
        } else if (keys.hash === undefined) {
            return HomeObject.staticNames([keys.singleton as string | null]);
        }
        return keys.hash.keySet();
    }

    /** A key set that cannot change: the empty set, or the one of a singleton map. */
    private static staticNames(names: Array<string | null>): HomeObject.PropertyNames {
        const view = names.slice(0) as HomeObject.PropertyNames;
        Object.defineProperty(view, "contains", { value: (name: string | null): boolean => names.indexOf(name) >= 0 });
        return view;
    }

    /**
     * Returns a copy of this object with a new id: the letters a to z (in any case) at the start of this object's id, then a new
     * unique part.
     */
    public duplicate(): HomeObject {
        const copy = this.clone();
        let index = 0;
        while (index < this.id.length && HomeObject.isLetter(this.id.charAt(index))) {
            index++;
        }
        copy.id = HomeObject.createId(this.id.substring(0, index));
        return copy;
    }

    /**
     * Returns <code>true</code> if the lower case of <code>c</code> is a letter from a to z (Java's
     * <code>Character.toLowerCase</code>; JavaScript's only longer lower case, of U+0130, starts with "i" too).
     */
    private static isLetter(c: string): boolean {
        const code = c.toLowerCase().charCodeAt(0);
        return code >= 0x61 && code <= 0x7A;
    }

    /**
     * Returns a clone of this object: the same id, its own copy of the properties and no listener. As Java's
     * <code>Object.clone</code>, the clone is an object of this object's class holding a copy of each of its fields, and shares
     * nothing with it afterwards: a field this object gets later is not read by the clone (docs/FORK.md, defect 105).
     */
    public clone(): HomeObject {
        const clone: HomeObject = Object.create(Object.getPrototypeOf(this));
        Object.assign(clone, this);
        if (this.properties != null) {
            const properties: HomeObject.Properties = {};
            for (const name of Object.keys(this.properties)) {
                HomeObject.putProperty(properties, name, this.properties[name]);
            }
            clone.properties = properties;
        }
        // clone.properties.size() == 1 ? Collections.singletonMap(...) : new HashMap(this.properties) (HomeObject.java:316-319)
        const keys = this.getPropertyKeys();
        HomeObject.propertyKeys.set(clone, keys == null ? null : this.getPropertyCount() === 1 ? { singleton: this.getStoredPropertyNames()[0] }
            : { hash: new JavaHashMapKeys(this.getPropertyNames().slice(0)) });
        clone.propertyChangeSupport = null;
        return clone;
    }
}

namespace HomeObject {
    /** A property change listener: a function, or an object with a <code>propertyChange</code> method (page code). */
    export type Listener = PropertyChangeListener | ((event: PropertyChangeEvent) => void);

    /** The keys of the map of the properties: the name of a singleton map, or the keys of a HashMap. */
    export type PropertyKeys = { singleton: string | null; hash?: undefined } | { hash: JavaHashMapKeys; singleton?: undefined };

    /** The key set <code>getPropertyNames</code> returns: the names in an array whose elements are read through the fail-fast check, and a live <code>contains</code>. */
    export type PropertyNames = Array<string | null> & { contains(name: string | null): boolean };

    /** The properties with a name and their value. */
    export type Properties = { [name: string]: string | Content };

    /** The constructor of a value, with the markers JSweet gives the classes of the core. */
    export type JavaClass = Function & { __class?: string; __interfaces?: string[]; name: string };
}
