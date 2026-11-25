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
 * @class
 * @author Emmanuel Puybaret
 */
abstract class HomeObject {
    static ID_DEFAULT_PREFIX: string = "object";

    /*private*/ id: string;

    /**
     * The properties with a name: a dictionary without prototype, so that every name is a key of its own (docs/FORK.md, defect 32),
     * or <code>null</code> when there is none.
     */
    /*private*/ properties: any = null;

    /**
     * The value of the property named <code>null</code>, which Java's map keeps apart from the one named "null", or
     * <code>undefined</code> when there is none (an undefined field is left out of the JSON of the incremental recorder).
     */
    /*private*/ nullNamedProperty: string | Content = undefined;

    /*private*/ propertyChangeSupport: PropertyChangeSupport = null;

    /**
     * Returns a new ID prefixed by the given string.
     * @param {string} prefix
     * @return {string}
     */
    static createId(prefix: string): string {
        return prefix + "-" + UUID.randomUUID();
    }

    /**
     * Creates a new object with the given <code>id</code>, or with a unique ID prefixed by <code>object-</code>.
     * @java HomeObject()
     * @java HomeObject(java.lang.String)
     */
    public constructor(id: string = HomeObject.createId(HomeObject.ID_DEFAULT_PREFIX)) {
        if (id == null){
            throw new IllegalArgumentException("ID must exist");
        }
        this.id = id;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this object, for every property or for one property name.
     * @java addPropertyChangeListener(java.beans.PropertyChangeListener)
     */
    public addPropertyChangeListener(listener: any): void;
    /** @java addPropertyChangeListener(java.lang.String,java.beans.PropertyChangeListener) */
    public addPropertyChangeListener(propertyName: string, listener: any): void;
    public addPropertyChangeListener(propertyNameOrListener: any, listener?: any): void {
        if (arguments.length === 1) {
            this.getPropertyChangeSupport().addPropertyChangeListener(propertyNameOrListener);
        } else {
            this.getPropertyChangeSupport().addPropertyChangeListener(propertyNameOrListener, listener);
        }
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this object.
     * @java removePropertyChangeListener(java.beans.PropertyChangeListener)
     */
    public removePropertyChangeListener(listener: any): void;
    /** @java removePropertyChangeListener(java.lang.String,java.beans.PropertyChangeListener) */
    public removePropertyChangeListener(propertyName: string, listener: any): void;
    public removePropertyChangeListener(propertyNameOrListener: any, listener?: any): void {
        if (arguments.length === 1) {
            this.changePropertyChangeSupport((support) => support.removePropertyChangeListener(propertyNameOrListener));
        } else {
            this.changePropertyChangeSupport((support) => support.removePropertyChangeListener(propertyNameOrListener, listener));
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
     * Applies <code>change</code> to the property change support of this object if it exists, then drops the support once
     * it has no listener left.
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
     * @param {string} propertyName
     * @param {Object} oldValue
     * @param {Object} newValue
     */
    firePropertyChange(propertyName: string, oldValue: any, newValue: any) {
        if (this.propertyChangeSupport != null){
            this.propertyChangeSupport.firePropertyChange(propertyName, oldValue, newValue);
        }
    }

    /**
     * Returns the ID of this object.
     * @return {string} a unique ID
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Returns the value of the property <code>name</code> (Java's <code>Map.get</code>), or <code>null</code>.
     */
    private getPropertyValue(name: string): any {
        if (name == null) {
            return this.nullNamedProperty === undefined ? null : this.nullNamedProperty;
        } else if (this.properties == null) {
            return null;
        }
        const value: any = this.properties[name];
        return value === undefined ? null : value;
    }

    /**
     * Returns <code>true</code> if <code>value</code> is a content.
     */
    private static isContent(value: any): boolean {
        return value.constructor != null && value.constructor["__interfaces"] != null && value.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0;
    }

    /**
     * Returns the value of the property <code>name</code> associated with this object.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist.
     * @param {string} name
     */
    public getProperty(name: string): string {
        const propertyValue: any = this.getPropertyValue(name);
        return typeof propertyValue === 'string' ? propertyValue : null;
    }

    /**
     * Returns the value of the content <code>name</code> associated to this object.
     * @return {Object} the value of the content or <code>null</code> if it doesn't exist or if it's not a content.
     * @param {string} name
     */
    public getContentProperty(name: string): Content {
        const propertyValue: any = this.getPropertyValue(name);
        return propertyValue != null && HomeObject.isContent(propertyValue) ? propertyValue : null;
    }

    /**
     * Returns <code>true</code> if the type of given property is a content.
     * @param {string} name
     * @return {boolean}
     */
    public isContentProperty(name: string): boolean {
        const propertyValue: any = this.getPropertyValue(name);
        return propertyValue != null && HomeObject.isContent(propertyValue);
    }

    /**
     * Sets the value of a property associated with this object. Once the property is updated,
     * listeners added to this object will receive a change event of {@link PropertyChangeEvent} class.<br>
     * To avoid any issue with existing or future properties of Sweet Home 3D classes,
     * do not use property names written with only upper case letters.
     * @param {string} name   the name of the property to set
     * @param {string} value  the new value of the property, a string or a content, or <code>null</code> to remove an existing property
     * @throws IllegalArgumentException if the <code>value</code> isn't a string or a content
     * @java setProperty(java.lang.String,java.lang.String)
     * @java setProperty(java.lang.String,java.lang.Object)
     */
    public setProperty(name: string, value: any) {
        if (value != null && !(typeof value === 'string' || HomeObject.isContent(value))) {
            throw new IllegalArgumentException("Property value can be only a string or a content, not an instance of class " + HomeObject.getClassName(value));
        }
        const oldValue: any = this.getPropertyValue(name);
        if (value == null){
            if (oldValue != null){
                if (name == null) {
                    this.nullNamedProperty = undefined;
                } else {
                    delete this.properties[name];
                    if (Object.keys(this.properties).length === 0){
                        this.properties = null;
                    }
                }
                this.firePropertyChange(name, oldValue, null);
            }
        } else {
            if (name == null) {
                this.nullNamedProperty = value;
            } else {
                if (this.properties == null || (Object.keys(this.properties).length === 1 && oldValue != null)){
                    // A new map for the first property or the replaced value of the only one (Java's singleton map)
                    this.properties = Object.create(null);
                } else if (Object.keys(this.properties).length === 1){
                    // Then a copy if the user needs more than a property (Java's HashMap)
                    this.properties = HomeObject.copyProperties(this.properties);
                }
                this.properties[name] = value;
            }
            // Event fired only if not null value changed
            this.firePropertyChange(name, oldValue, value);
        }
    }

    /**
     * Returns the name of the class of <code>value</code>: its Java name for a class of the core (<code>__class</code>), else
     * the name of its constructor, or <code>java.lang.Object</code> for an object without one.
     */
    private static getClassName(value: Object): string {
        const type = value.constructor as Function & { __class?: string, name?: string };
        if (type == null) {
            return "java.lang.Object";
        }
        return type.__class != null ? type.__class : type.name;
    }

    /**
     * Returns a copy of the given properties, a dictionary without prototype.
     */
    private static copyProperties(properties: any): any {
        const copy: any = Object.create(null);
        for (const name in properties) {
            copy[name] = properties[name];
        }
        return copy;
    }

    /**
     * Returns the property names.
     * @return {string[]} a collection of all the names of the properties set with {@link #setProperty(String, String) setProperty}
     */
    public getPropertyNames(): Array<string> {
        const names: Array<string> = this.properties != null ? Object.keys(this.properties) : [];
        // A HashMap lists its null key first
        return this.nullNamedProperty === undefined ? names : [null].concat(names);
    }

    /**
     * Returns a copy of this object with a new id: the letters at the start of this object's id, then a new unique part.
     * @return {HomeObject}
     */
    public duplicate(): HomeObject {
        const copy: HomeObject = this.clone();
        let index: number = 0;
        let c: number;
        while (index < this.id.length
            && (c = this.id.charAt(index).toLowerCase().charCodeAt(0)) >= 'a'.charCodeAt(0)
            && c <= 'z'.charCodeAt(0)) {
            index++;
        }
        copy.id = HomeObject.createId(this.id.substring(0, index));
        return copy;
    }

    /**
     * Returns a clone of this object.
     * The returned object has the same id as this object, its own copy of the properties and no listener.
     * As the conversion's <code>clone</code> made it, the clone's prototype is this object and it holds a copy of each of
     * this object's own fields.
     * @return {HomeObject}
     */
    public clone(): HomeObject {
        const clone: HomeObject = Object.create(this);
        for (const field of Object.keys(this)) {
            clone[field] = this[field];
        }
        if (this.properties != null) {
            clone.properties = HomeObject.copyProperties(this.properties);
        }
        clone.propertyChangeSupport = null;
        return clone;
    }
}
HomeObject["__class"] = "com.eteks.sweethome3d.model.HomeObject";
HomeObject['__transients'] = ['propertyChangeSupport'];

