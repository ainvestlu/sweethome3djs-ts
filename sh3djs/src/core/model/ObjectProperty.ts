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
 */
class ObjectProperty {
    public static readonly __class: string = "com.eteks.sweethome3d.model.ObjectProperty";

    /** The fields the recorders leave out of a saved home (Java's <code>transient</code>). */
    public static readonly __transients: string[] = ['type'];

    /** The classes of Java's StringIndexOutOfBoundsException in the core (docs/TESTING.md, "Java exceptions in the core"). */
    private static readonly STRING_INDEX_OUT_OF_BOUNDS: string[] = ['java.lang.Throwable', 'java.lang.StringIndexOutOfBoundsException',
        'java.lang.IndexOutOfBoundsException', 'java.lang.Object', 'java.lang.RuntimeException', 'java.lang.Exception'];

    private readonly name: string | null;

    private readonly displayedName: string | null;

    private type: ObjectProperty.Type | null;

    private readonly typeName: string | null;

    private readonly displayable: boolean;

    private readonly modifiable: boolean;

    private readonly exportable: boolean;

    /**
     * Creates a displayable / modifiable property with the given name.
     * @java ObjectProperty(java.lang.String)
     */
    public constructor(name: string | null);
    /**
     * Creates a displayable, modifiable and exportable property with the given name and type.
     * @java ObjectProperty(java.lang.String,com.eteks.sweethome3d.model.ObjectProperty.Type)
     */
    public constructor(name: string | null, type: ObjectProperty.Type | null);
    /**
     * Creates a property with the given name and type, displayable, modifiable and exportable whatever the flags given (Java
     * ignores them, OP:69-75).
     * @java ObjectProperty(java.lang.String,com.eteks.sweethome3d.model.ObjectProperty.Type,boolean,boolean,boolean)
     */
    public constructor(name: string | null, type: ObjectProperty.Type | null, displayable: boolean, modifiable: boolean, exportable: boolean);
    /**
     * Creates a property with the given name, displayed name, type and flags.
     * @java ObjectProperty(java.lang.String,java.lang.String,com.eteks.sweethome3d.model.ObjectProperty.Type,boolean,boolean,boolean)
     */
    public constructor(name: string | null, displayedName: string | null, type: ObjectProperty.Type | null, displayable: boolean,
                       modifiable: boolean, exportable: boolean);
    public constructor(name: string | null, displayedNameOrType?: string | ObjectProperty.Type | null,
                       typeOrDisplayable?: ObjectProperty.Type | boolean | null, displayable?: boolean, modifiable?: boolean,
                       exportable?: boolean) {
        // The fields in the order of OP:83-89
        if (arguments.length === 6) {
            // OP:77-90: each value as given
            this.name = name;
            this.displayedName = displayedNameOrType as string | null;
            this.type = typeOrDisplayable as ObjectProperty.Type | null;
            this.typeName = ObjectProperty.nameOf(this.type);
            this.displayable = displayable as boolean;
            this.modifiable = modifiable as boolean;
            this.exportable = exportable as boolean;
        } else {
            // (name[, type[, displayable, modifiable, exportable]]), OP:61-75: this(name, null, type, true, true, true), no type
            // by default and the three flags ignored
            this.name = name;
            this.displayedName = null;
            this.type = displayedNameOrType === undefined ? null : displayedNameOrType as ObjectProperty.Type | null;
            this.typeName = ObjectProperty.nameOf(this.type);
            this.displayable = true;
            this.modifiable = true;
            this.exportable = true;
        }
    }

    /** Returns the name of <code>type</code> (<code>java.lang.Enum.name()</code>), null for null (OP:86). */
    private static nameOf(type: ObjectProperty.Type | null): string | null {
        return type != null ? ObjectProperty.Type[type] : null;
    }

    /**
     * Returns an <code>ObjectProperty</code> instance built from the given <code>description</code>, a property name possibly
     * followed by a colon, the property type and displayable modifiable exportable displayedName attributes:
     * <code>name:(ANY|STRING|DATE|BOOLEAN|INTEGER|NUMBER|PRICE|LENGTH|PERCENTAGE|CONTENT) displayable=(true|false)
     * modifiable=(true|false) exportable=(true|false) displayedName=text</code>.
     * @throws IllegalArgumentException if <code>description</code> is empty or its type is no constant of
     * <code>ObjectProperty.Type</code>
     */
    public static fromDescription(description: string): ObjectProperty {
        if (description.length === 0) {
            throw new IllegalArgumentException("Description empty");
        }
        const colonIndex = description.indexOf(':');
        const propertyName = ObjectProperty.trim(description.substring(0, colonIndex > 0 ? colonIndex : description.length));
        let type: ObjectProperty.Type | null = null;
        let displayable = true;
        let modifiable = true;
        let exportable = true;
        let displayedName: string | null = null;
        if (colonIndex > 0) {
            // Java's split(" ") drops the trailing empty strings: after trim, there are none (OP:128)
            const attributes = ObjectProperty.trim(description.substring(colonIndex + 1)).split(" ");
            if (attributes.length > 0) {
                // OP:130, Type.valueOf (docs/FORK.md, defect 43)
                type = Enum.valueOf(ObjectProperty.Type, "com.eteks.sweethome3d.model.ObjectProperty.Type", attributes[0]);
                for (let i = 1; i < attributes.length; i++) {
                    // each value is read one character after its '=' (OP:133, 135, 137, upstream's own offset, kept)
                    if (ObjectProperty.startsWith(attributes[i], "displayable=")) {
                        displayable = ObjectProperty.isTrue(ObjectProperty.substring(attributes[i], "displayable=".length + 1));
                    } else if (ObjectProperty.startsWith(attributes[i], "modifiable=")) {
                        modifiable = ObjectProperty.isTrue(ObjectProperty.substring(attributes[i], "modifiable=".length + 1));
                    } else if (ObjectProperty.startsWith(attributes[i], "exportable=")) {
                        exportable = ObjectProperty.isTrue(ObjectProperty.substring(attributes[i], "exportable=".length + 1));
                    } else if (ObjectProperty.startsWith(attributes[i], "displayedName=")) {
                        displayedName = description.substring(description.indexOf("displayedName=") + "displayedName=".length);
                    }
                }
            }
        }
        return new ObjectProperty(propertyName, displayedName, type, displayable, modifiable, exportable);
    }

    /**
     * Returns <code>s</code> without the characters up to U+0020 at both ends, as <code>java.lang.String.trim</code> does
     * (docs/FORK.md, defect 44): JavaScript's trim removes other white space too and keeps the control characters.
     */
    private static trim(s: string): string {
        let start = 0;
        let end = s.length;
        while (start < end && s.charCodeAt(start) <= 0x20) {
            start++;
        }
        while (end > start && s.charCodeAt(end - 1) <= 0x20) {
            end--;
        }
        return s.substring(start, end);
    }

    /** Returns whether <code>s</code> starts with <code>prefix</code> (<code>java.lang.String.startsWith</code>). */
    private static startsWith(s: string, prefix: string): boolean {
        return s.lastIndexOf(prefix, 0) === 0;
    }

    /**
     * Returns whether <code>value</code> is "true" in any case, as <code>"true".equalsIgnoreCase(value)</code> does (JavaScript's
     * case-insensitive match of these four ASCII letters takes the same characters as Java's).
     */
    private static isTrue(value: string): boolean {
        return /^true$/i.test(value);
    }

    /**
     * Returns the end of <code>s</code> from <code>beginIndex</code>, as <code>java.lang.String.substring(int)</code> does: past
     * the end it throws Java's StringIndexOutOfBoundsException (docs/FORK.md, defect 45), where JavaScript returns "".
     */
    private static substring(s: string, beginIndex: number): string {
        if (beginIndex > s.length) {
            throw ObjectProperty.stringIndexOutOfBounds("Range [" + beginIndex + ", " + s.length + ") out of bounds for length " + s.length);
        }
        return s.substring(beginIndex);
    }

    /**
     * Returns the character of <code>s</code> at <code>index</code>, as <code>java.lang.String.charAt</code> does: out of range
     * it throws Java's StringIndexOutOfBoundsException (docs/FORK.md, defect 55), where JavaScript returns "".
     */
    private static charAt(s: string, index: number): string {
        if (index < 0 || index >= s.length) {
            throw ObjectProperty.stringIndexOutOfBounds("Index " + index + " out of bounds for length " + s.length);
        }
        return s.charAt(index);
    }

    /** Returns Java's StringIndexOutOfBoundsException with the given message, as the core throws it. */
    private static stringIndexOutOfBounds(message: string): Error {
        return Object.defineProperty(new Error(message), '__classes',
            { configurable: true, value: ObjectProperty.STRING_INDEX_OUT_OF_BOUNDS.slice(0) });
    }

    /**
     * Returns the upper case of the UTF-16 code unit <code>c</code>, as <code>java.lang.Character.toUpperCase(char)</code> does:
     * its simple case mapping, one character (UnicodeData.txt), where JavaScript's toUpperCase applies the full mapping
     * (SpecialCasing.txt), several characters for some (docs/FORK.md, defect 54). Those keep their character, except the Greek
     * small letters with ypogegrammeni, whose simple mapping is their titlecase letter.
     */
    private static toUpperCase(c: string): string {
        const upperCase = c.toUpperCase();
        if (upperCase.length === 1) {
            return upperCase;
        }
        const code = c.charCodeAt(0);
        if (code >= 0x1f80 && code <= 0x1faf && (code & 0x8) === 0) {
            // U+1F80-1F87, U+1F90-1F97, U+1FA0-1FA7 -> U+1F88-1F8F, U+1F98-1F9F, U+1FA8-1FAF
            return String.fromCharCode(code + 8);
        } else if (code === 0x1fb3 || code === 0x1fc3 || code === 0x1ff3) {
            // U+1FB3, U+1FC3, U+1FF3 -> U+1FBC, U+1FCC, U+1FFC
            return String.fromCharCode(code + 9);
        }
        return c;
    }

    /** Returns the name of this property. */
    public getName(): string | null {
        return this.name;
    }

    /** Returns the type of this property. */
    public getType(): ObjectProperty.Type | null {
        return this.type;
    }

    /** Returns whether the value of this property is displayable. */
    public isDisplayable(): boolean {
        return this.displayable;
    }

    /** Returns whether the value of this property is modifiable. */
    public isModifiable(): boolean {
        return this.modifiable;
    }

    /** Returns whether the value of this property is exportable. */
    public isExportable(): boolean {
        return this.exportable;
    }

    /**
     * Returns a text used for label and header: the displayed name, else the name with its underscores as spaces, in lower case
     * but for its first character, upper case (a null name throws, as Java's NullPointerException; an empty one Java's
     * StringIndexOutOfBoundsException).
     */
    public getDisplayedName(): string {
        if (this.displayedName != null) {
            return this.displayedName;
        }
        if (this.name == null) {
            throw new TypeError('Cannot invoke "String.replace(char, char)" because "this.name" is null');
        }
        const displayedName = this.name.split('_').join(' ').toLowerCase();
        // OP:190, Character.toUpperCase(displayedName.charAt(0)) (docs/FORK.md, defects 54, 55)
        return ObjectProperty.toUpperCase(ObjectProperty.charAt(displayedName, 0))
            + (displayedName.length > 1 ? displayedName.substring(1) : "");
    }

    /** Returns the hash code of the name, 0 without a name. */
    public hashCode(): number {
        return this.name == null ? 0 : JavaString.hashCode(this.name);
    }

    /**
     * Returns <code>true</code> if <code>obj</code> is a property with the same name; a property without name compared with
     * another one throws, as Java's NullPointerException (docs/FORK.md, defect 56).
     */
    public equals(obj: unknown): boolean {
        if (this === obj) {
            return true;
        } else if (obj instanceof ObjectProperty) {
            if (this.name == null) {
                throw new TypeError('Cannot invoke "String.equals(Object)" because "this.name" is null');
            }
            return this.name === obj.name;
        }
        return false;
    }
}

namespace ObjectProperty {
    /** Property type. */
    export enum Type {
        ANY, STRING, BOOLEAN, INTEGER, NUMBER, PRICE, LENGTH, PERCENTAGE, DATE, CONTENT
    }
}
