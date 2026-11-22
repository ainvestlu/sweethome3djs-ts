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
 * Creates a new object with a unique ID prefixed by <code>object-</code>.
 * @class
 * @author Emmanuel Puybaret
 */
abstract class HomeObject {
    static ID_DEFAULT_PREFIX: string = "object";

    /*private*/ id: string;

    /*private*/ properties: any;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /**
     * Returns a new ID prefixed by the given string.
     * @param {string} prefix
     * @return {string}
     */
    static createId(prefix: string): string {
        return prefix + "-" + UUID.randomUUID();
    }

    public constructor(id?: any) {
        if (((typeof id === 'string') || id === null)) {
            let __args = arguments;
            if (this.id === undefined) { this.id = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (id == null){
                throw new IllegalArgumentException("ID must exist");
            }
            this.id = id;
        } else if (id === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let id: any = HomeObject.createId(HomeObject.ID_DEFAULT_PREFIX);
                if (this.id === undefined) { this.id = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (id == null){
                    throw new IllegalArgumentException("ID must exist");
                }
                this.id = id;
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
        } else throw new Error('invalid overload');
    }

    public addPropertyChangeListener(propertyName: any, listener?: any) {  if (this.propertyChangeSupport == null) {    this.propertyChangeSupport = new PropertyChangeSupport(this);  }  if (listener === undefined) {    this.propertyChangeSupport.addPropertyChangeListener(propertyName);  } else {    this.propertyChangeSupport.addPropertyChangeListener(propertyName, listener);  }}

    public removePropertyChangeListener(propertyName: any, listener?: any) {  if (this.propertyChangeSupport != null) {    if (listener === undefined) {      this.propertyChangeSupport.removePropertyChangeListener(<any>propertyName);    } else {      this.propertyChangeSupport.removePropertyChangeListener(propertyName, listener);    }    if (this.propertyChangeSupport.getPropertyChangeListeners().length === 0) {      this.propertyChangeSupport = null;    }  }}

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
     * Returns the value of the property <code>name</code> associated with this object.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist.
     * @param {string} name
     */
    public getProperty(name: string): string {
        if (this.properties != null){
            const propertyValue: any = /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name);
            if (typeof propertyValue === 'string'){
                return <string>propertyValue;
            }
        }
        return null;
    }

    /**
     * Returns the value of the content <code>name</code> associated to this object.
     * @return {Object} the value of the content or <code>null</code> if it doesn't exist or if it's not a content.
     * @param {string} name
     */
    public getContentProperty(name: string): Content {
        if (this.properties != null){
            const propertyValue: any = /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name);
            if (propertyValue != null && (propertyValue.constructor != null && propertyValue.constructor["__interfaces"] != null && propertyValue.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)){
                return <Content><any>propertyValue;
            }
        }
        return null;
    }

    /**
     * Returns <code>true</code> if the type of given property is a content.
     * @param {string} name
     * @return {boolean}
     */
    public isContentProperty(name: string): boolean {
        return this.properties != null && (/* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name) != null && (/* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor != null && /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor["__interfaces"] != null && /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0));
    }

    public setProperty$java_lang_String$java_lang_String(name: string, value: string) {
        this.setProperty$java_lang_String$java_lang_Object(name, <any>value);
    }

    /**
     * Sets the value of a property associated with this object. Once the property is updated,
     * listeners added to this object will receive a change event of {@link PropertyChangeEvent} class.<br>
     * To avoid any issue with existing or future properties of Sweet Home 3D classes,
     * do not use property names written with only upper case letters.
     * @param {string} name   the name of the property to set
     * @param {string} value  the new value of the property or <code>null</code> to remove an existing property
     */
    public setProperty(name?: any, value?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof value === 'string') || value === null)) {
            return <any>this.setProperty$java_lang_String$java_lang_String(name, value);
        } else if (((typeof name === 'string') || name === null) && ((value != null) || value === null)) {
            return <any>this.setProperty$java_lang_String$java_lang_Object(name, value);
        } else throw new Error('invalid overload');
    }

    public setProperty$java_lang_String$java_lang_Object(name: string, value: any) {
        if (value != null && !((typeof value === 'string') || (value != null && (value.constructor != null && value.constructor["__interfaces"] != null && value.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)))){
            throw new IllegalArgumentException("Property value can be only a string or a content, not an instance of " + (<any>value.constructor));
        }
        const oldValue: any = this.properties != null ? /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name) : null;
        if (value == null){
            if (this.properties != null && oldValue != null){
                try {
                    /* remove */(map => { let deleted = this.properties[name];delete this.properties[name];return deleted;})(this.properties);
                    if (/* size */Object.keys(this.properties).length === 0){
                        this.properties = null;
                    }
                } catch(ex) {
                    this.properties = null;
                }
                this.firePropertyChange(name, oldValue, null);
            }
        } else {
            if (this.properties == null || (/* size */Object.keys(this.properties).length === 1 && oldValue != null)){
                this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>value; return o; })(name);
            } else {
                if (/* size */Object.keys(this.properties).length === 1){
                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(this.properties));
                }
                /* put */(this.properties[name] = value);
            }
            this.firePropertyChange(name, oldValue, value);
        }
    }

    /**
     * Returns the property names.
     * @return {string[]} a collection of all the names of the properties set with {@link #setProperty(String, String) setProperty}
     */
    public getPropertyNames(): Array<string> {
        if (this.properties != null){
            return /* keySet */Object.keys(this.properties);
        } else {
            return /* emptySet */[];
        }
    }

    /**
     * Returns a copy of this object with a new id.
     * @return {HomeObject}
     */
    public duplicate(): HomeObject {
        const copy: HomeObject = /* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        let index: number = 0;
        let c: string;
        while((index < this.id.length && (c => c.charCodeAt==null?<any>c:c.charCodeAt(0))((c = /* toLowerCase */this.id.charAt(index).toLowerCase())) >= 'a'.charCodeAt(0) && (c => c.charCodeAt==null?<any>c:c.charCodeAt(0))(c) <= 'z'.charCodeAt(0))) {{
            index++;
        }};
        const prefix: string = index >= 0 ? this.id.substring(0, index) : HomeObject.ID_DEFAULT_PREFIX;
        copy.id = HomeObject.createId(prefix);
        return copy;
    }

    /**
     * Returns a clone of this object.
     * The returned object has the same id as this object.
     * @return {HomeObject}
     */
    public clone(): HomeObject {
        try {
            const clone: HomeObject = <HomeObject>/* clone *//* clone */((o: any) => { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; })(this);
            if (this.properties != null){
                clone.properties = /* size */Object.keys(clone.properties).length === 1 ? /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(this.properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(this.properties)).next()) : <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(this.properties));
            }
            clone.propertyChangeSupport = null;
            return clone;
        } catch(ex) {
            throw new IllegalStateException("Super class isn\'t cloneable");
        }
    }
}
HomeObject["__class"] = "com.eteks.sweethome3d.model.HomeObject";
HomeObject['__transients'] = ['propertyChangeSupport'];

