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
        const propertyName: string = ObjectProperty.trim(description.substring(0, colonIndex > 0 ? colonIndex : description.length));
        let type: ObjectProperty.Type = null;
        let displayable: boolean = true;
        let modifiable: boolean = true;
        let exportable: boolean = true;
        let displayedName: string = null;
        if (colonIndex > 0){
            const attributes: string[] = ObjectProperty.trim(description.substring(colonIndex + 1)).split(/ /);
            if (attributes.length > 0){
                // OP:130, Type.valueOf: only the name of a constant, else IllegalArgumentException (docs/FORK.md, defect 43)
                type = Enum.valueOf(ObjectProperty.Type, "com.eteks.sweethome3d.model.ObjectProperty.Type", attributes[0]);
                for(let i: number = 1; i < attributes.length; i++) {{
                    if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "displayable=")){
                        displayable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", ObjectProperty.substring(attributes[i], "displayable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "modifiable=")){
                        modifiable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", ObjectProperty.substring(attributes[i], "modifiable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "exportable=")){
                        exportable = /* equalsIgnoreCase */((o1, o2) => o1.toUpperCase() === (o2===null ? o2 : o2.toUpperCase()))("true", ObjectProperty.substring(attributes[i], "exportable=".length + 1));
                    } else if (/* startsWith */((str, searchString, position = 0) => str.substr(position, searchString.length) === searchString)(attributes[i], "displayedName=")){
                        displayedName = description.substring(description.indexOf("displayedName=") + "displayedName=".length);
                    }
                };}
            }
        }
        return new ObjectProperty(propertyName, displayedName, type, displayable, modifiable, exportable);
    }

    /**
     * Returns <code>s</code> without the characters up to U+0020 at both ends, as java.lang.String.trim does (docs/FORK.md,
     * defect 44): JavaScript's trim removes other white space too (U+00A0, U+2003, U+FEFF...) and keeps the control characters.
     * @param {string} s
     * @return {string}
     * @private
     */
    static trim(s: string): string {
        let start: number = 0;
        let end: number = s.length;
        while (start < end && s.charCodeAt(start) <= 0x20) {
            start++;
        }
        while (end > start && s.charCodeAt(end - 1) <= 0x20) {
            end--;
        }
        return s.substring(start, end);
    }

    /**
     * Returns the end of <code>s</code> from <code>beginIndex</code>, as java.lang.String.substring(int) does: past the end it
     * throws Java's StringIndexOutOfBoundsException (docs/FORK.md, defect 45), where JavaScript returns an empty string.
     * @param {string} s
     * @param {number} beginIndex
     * @return {string}
     * @private
     */
    static substring(s: string, beginIndex: number): string {
        if (beginIndex > s.length) {
            throw ObjectProperty.stringIndexOutOfBounds("Range [" + beginIndex + ", " + s.length + ") out of bounds for length " + s.length);
        }
        return s.substring(beginIndex);
    }

    /**
     * Returns the character of <code>s</code> at <code>index</code>, as java.lang.String.charAt does: out of range it throws Java's
     * StringIndexOutOfBoundsException (docs/FORK.md, defect 55), where JavaScript returns an empty string.
     * @private
     */
    static charAt(s: string, index: number): string {
        if (index < 0 || index >= s.length) {
            throw ObjectProperty.stringIndexOutOfBounds("Index " + index + " out of bounds for length " + s.length);
        }
        return s.charAt(index);
    }

    /**
     * Returns the error Java's StringIndexOutOfBoundsException is in the core (docs/TESTING.md, "Java exceptions in the core").
     * @private
     */
    static stringIndexOutOfBounds(message: string): Error {
        return Object.defineProperty(new Error(message), '__classes',
            { configurable: true, value: ['java.lang.Throwable','java.lang.StringIndexOutOfBoundsException','java.lang.IndexOutOfBoundsException','java.lang.Object','java.lang.RuntimeException','java.lang.Exception'] });
    }

    /**
     * Returns the upper case of the UTF-16 code unit <code>c</code>, as java.lang.Character.toUpperCase(char) does: its simple case
     * mapping, one character (UnicodeData.txt), where JavaScript's toUpperCase applies the full mapping (SpecialCasing.txt), which
     * gives several characters for some (docs/FORK.md, defect 54). Those keep their character as simple mapping, except the Greek
     * small letters with ypogegrammeni, whose simple mapping is their titlecase letter.
     * @private
     */
    static toUpperCase(c: string): string {
        const upperCase: string = c.toUpperCase();
        if (upperCase.length === 1) {
            return upperCase;
        }
        const code: number = c.charCodeAt(0);
        if (code >= 0x1f80 && code <= 0x1faf && (code & 0x8) === 0) {
            // U+1F80-1F87, U+1F90-1F97, U+1FA0-1FA7 -> U+1F88-1F8F, U+1F98-1F9F, U+1FA8-1FAF
            return String.fromCharCode(code + 8);
        } else if (code === 0x1fb3 || code === 0x1fc3 || code === 0x1ff3) {
            // U+1FB3, U+1FC3, U+1FF3 -> U+1FBC, U+1FCC, U+1FFC
            return String.fromCharCode(code + 9);
        }
        return c;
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
            // OP:190, Character.toUpperCase(displayedName.charAt(0)) (docs/FORK.md, defects 54, 55)
            return ObjectProperty.toUpperCase(ObjectProperty.charAt(displayedName, 0)) + (displayedName.length > 1 ? displayedName.substring(1) : "");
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
            // OP:205, this.name.equals(...): a null name throws Java's NullPointerException (docs/FORK.md, defect 56)
            if (this.name == null) {
                throw new TypeError('Cannot invoke "String.equals(Object)" because "this.name" is null');
            }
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

