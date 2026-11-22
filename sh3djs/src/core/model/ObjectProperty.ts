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
 * Information about additional property.
 * @author Emmanuel Puybaret
 * @param {string} name
 * @param {string} displayedName
 * @param {ObjectProperty.Type} type
 * @param {boolean} displayable
 * @param {boolean} modifiable
 * @param {boolean} exportable
 * @class
 */
class ObjectProperty {
    /*private*/ name: string;

    /*private*/ displayedName: string;

    /*private*/ type: ObjectProperty.Type;

    /*private*/ typeName: string;

    /*private*/ displayable: boolean;

    /*private*/ modifiable: boolean;

    /*private*/ exportable: boolean;

    public constructor(name?: any, displayedName?: any, type?: any, displayable?: any, modifiable?: any, exportable?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof displayedName === 'string') || displayedName === null) && ((typeof type === 'number') || type === null) && ((typeof displayable === 'boolean') || displayable === null) && ((typeof modifiable === 'boolean') || modifiable === null) && ((typeof exportable === 'boolean') || exportable === null)) {
            let __args = arguments;
            if (this.name === undefined) { this.name = null; } 
            if (this.displayedName === undefined) { this.displayedName = null; } 
            if (this.type === undefined) { this.type = null; } 
            if (this.typeName === undefined) { this.typeName = null; } 
            if (this.displayable === undefined) { this.displayable = false; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.exportable === undefined) { this.exportable = false; } 
            this.name = name;
            this.displayedName = displayedName;
            this.type = type;
            this.typeName = type != null ? /* Enum.name */ObjectProperty.Type[type] : null;
            this.displayable = displayable;
            this.modifiable = modifiable;
            this.exportable = exportable;
        } else if (((typeof name === 'string') || name === null) && ((typeof displayedName === 'number') || displayedName === null) && ((typeof type === 'boolean') || type === null) && ((typeof displayable === 'boolean') || displayable === null) && ((typeof modifiable === 'boolean') || modifiable === null) && exportable === undefined) {
            let __args = arguments;
            let type: any = __args[1];
            let displayable: any = __args[2];
            let modifiable: any = __args[3];
            let exportable: any = __args[4];
            {
                let __args = arguments;
                let displayedName: any = null;
                let displayable: any = true;
                let modifiable: any = true;
                let exportable: any = true;
                if (this.name === undefined) { this.name = null; } 
                if (this.displayedName === undefined) { this.displayedName = null; } 
                if (this.type === undefined) { this.type = null; } 
                if (this.typeName === undefined) { this.typeName = null; } 
                if (this.displayable === undefined) { this.displayable = false; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.exportable === undefined) { this.exportable = false; } 
                this.name = name;
                this.displayedName = displayedName;
                this.type = type;
                this.typeName = type != null ? /* Enum.name */ObjectProperty.Type[type] : null;
                this.displayable = displayable;
                this.modifiable = modifiable;
                this.exportable = exportable;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.displayedName === undefined) { this.displayedName = null; } 
            if (this.type === undefined) { this.type = null; } 
            if (this.typeName === undefined) { this.typeName = null; } 
            if (this.displayable === undefined) { this.displayable = false; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.exportable === undefined) { this.exportable = false; } 
        } else if (((typeof name === 'string') || name === null) && ((typeof displayedName === 'number') || displayedName === null) && type === undefined && displayable === undefined && modifiable === undefined && exportable === undefined) {
            let __args = arguments;
            let type: any = __args[1];
            {
                let __args = arguments;
                let displayedName: any = null;
                let displayable: any = true;
                let modifiable: any = true;
                let exportable: any = true;
                if (this.name === undefined) { this.name = null; } 
                if (this.displayedName === undefined) { this.displayedName = null; } 
                if (this.type === undefined) { this.type = null; } 
                if (this.typeName === undefined) { this.typeName = null; } 
                if (this.displayable === undefined) { this.displayable = false; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.exportable === undefined) { this.exportable = false; } 
                this.name = name;
                this.displayedName = displayedName;
                this.type = type;
                this.typeName = type != null ? /* Enum.name */ObjectProperty.Type[type] : null;
                this.displayable = displayable;
                this.modifiable = modifiable;
                this.exportable = exportable;
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.displayedName === undefined) { this.displayedName = null; } 
            if (this.type === undefined) { this.type = null; } 
            if (this.typeName === undefined) { this.typeName = null; } 
            if (this.displayable === undefined) { this.displayable = false; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.exportable === undefined) { this.exportable = false; } 
        } else if (((typeof name === 'string') || name === null) && displayedName === undefined && type === undefined && displayable === undefined && modifiable === undefined && exportable === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let type: any = null;
                {
                    let __args = arguments;
                    let displayedName: any = null;
                    let displayable: any = true;
                    let modifiable: any = true;
                    let exportable: any = true;
                    if (this.name === undefined) { this.name = null; } 
                    if (this.displayedName === undefined) { this.displayedName = null; } 
                    if (this.type === undefined) { this.type = null; } 
                    if (this.typeName === undefined) { this.typeName = null; } 
                    if (this.displayable === undefined) { this.displayable = false; } 
                    if (this.modifiable === undefined) { this.modifiable = false; } 
                    if (this.exportable === undefined) { this.exportable = false; } 
                    this.name = name;
                    this.displayedName = displayedName;
                    this.type = type;
                    this.typeName = type != null ? /* Enum.name */ObjectProperty.Type[type] : null;
                    this.displayable = displayable;
                    this.modifiable = modifiable;
                    this.exportable = exportable;
                }
                if (this.name === undefined) { this.name = null; } 
                if (this.displayedName === undefined) { this.displayedName = null; } 
                if (this.type === undefined) { this.type = null; } 
                if (this.typeName === undefined) { this.typeName = null; } 
                if (this.displayable === undefined) { this.displayable = false; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.exportable === undefined) { this.exportable = false; } 
            }
            if (this.name === undefined) { this.name = null; } 
            if (this.displayedName === undefined) { this.displayedName = null; } 
            if (this.type === undefined) { this.type = null; } 
            if (this.typeName === undefined) { this.typeName = null; } 
            if (this.displayable === undefined) { this.displayable = false; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.exportable === undefined) { this.exportable = false; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns an <code>ObjectProperty</code> instance built from the given <code>description</code>.
     * @param {string} description a string containing property name possibly followed by a
     * colon, the property type and displayable modifiable exportable displayedName attributes
     * name:(ANY|STRING|DATE|BOOLEAN|INTEGER|NUMBER|PRICE|LENGTH|PERCENTAGE|CONTENT) displayable=(true|false) modifiable=(true|false) exportable=(true|false) displayedName=text
     * @return {ObjectProperty}
     */
    public static fromDescription(description: string): ObjectProperty {
        if (description.length === 0){
            throw new IllegalArgumentException("Description empty");
        }
        const colonIndex: number = description.indexOf(':');
        const propertyName: string = description.substring(0, colonIndex > 0 ? colonIndex : description.length).trim();
        let type: ObjectProperty.Type = null;
        let displayable: boolean = true;
        let modifiable: boolean = true;
        let exportable: boolean = true;
        let displayedName: string = null;
        if (colonIndex > 0){
            const attributes: string[] = description.substring(colonIndex + 1).trim().split(/ /);
            if (attributes.length > 0){
                type = /* Enum.valueOf */<any>ObjectProperty.Type[attributes[0]];
                for(let i: number = 1; i < attributes.length; i++) {{
                    if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "displayable=")){
                        displayable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", attributes[i].substring("displayable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "modifiable=")){
                        modifiable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", attributes[i].substring("modifiable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "exportable=")){
                        exportable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", attributes[i].substring("exportable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "displayedName=")){
                        displayedName = description.substring(description.indexOf("displayedName=") + "displayedName=".length);
                    }
                };}
            }
        }
        return new ObjectProperty(propertyName, displayedName, type, displayable, modifiable, exportable);
    }

    /**
     * Returns the name of this property.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the type of this property.
     * @return {ObjectProperty.Type}
     */
    public getType(): ObjectProperty.Type {
        return this.type;
    }

    /**
     * Returns whether the value of this property is displayable.
     * @return {boolean}
     */
    public isDisplayable(): boolean {
        return this.displayable;
    }

    /**
     * Returns whether the value of this property is modifiable.
     * @return {boolean}
     */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /**
     * Returns whether the value of this property is exportable.
     * @return {boolean}
     */
    public isExportable(): boolean {
        return this.exportable;
    }

    /**
     * Returns a text used for label and header.
     * @return {string}
     */
    public getDisplayedName(): string {
        if (this.displayedName != null){
            return this.displayedName;
        } else {
            const displayedName: string = /* replace */this.name.split('_').join(' ').toLowerCase();
            return /* toUpperCase */displayedName.charAt(0).toUpperCase() + (displayedName.length > 1 ? displayedName.substring(1) : "");
        }
    }

    /**
     * 
     * @return {number}
     */
    public hashCode(): number {
        return this.name == null ? 0 : /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this.name));
    }

    /**
     * 
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        if (this === obj){
            return true;
        } else if (obj != null && obj instanceof <any>ObjectProperty){
            return this.name === (<ObjectProperty>obj).name;
        }
        return false;
    }
}
ObjectProperty["__class"] = "com.eteks.sweethome3d.model.ObjectProperty";


namespace ObjectProperty {

    /**
     * Property type.
     * @enum
     * @property {ObjectProperty.Type} ANY
     * @property {ObjectProperty.Type} STRING
     * @property {ObjectProperty.Type} BOOLEAN
     * @property {ObjectProperty.Type} INTEGER
     * @property {ObjectProperty.Type} NUMBER
     * @property {ObjectProperty.Type} PRICE
     * @property {ObjectProperty.Type} LENGTH
     * @property {ObjectProperty.Type} PERCENTAGE
     * @property {ObjectProperty.Type} DATE
     * @property {ObjectProperty.Type} CONTENT
     * @class
     */
    export enum Type {
        ANY, STRING, BOOLEAN, INTEGER, NUMBER, PRICE, LENGTH, PERCENTAGE, DATE, CONTENT
    }
}
ObjectProperty['__transients'] = ['type'];

