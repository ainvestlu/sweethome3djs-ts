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
 * Creates a writer in the given output stream encoded in UTF-8.
 * @param {StringWriter} out
 * @class
 * @extends java.io.FilterWriter
 * @author Emmanuel Puybaret
 */
class XMLWriter {
/*private*/ out : StringWriter;
    /*private*/ elements: Array<string> = [];

    /*private*/ emptyElement: boolean = false;

    /*private*/ elementWithText: boolean = false;

    public constructor(out: StringWriter) {
        this.out = out;        this.out.write("<?xml version='1.0'?>\n");
    }

    /**
     * Writes a start tag for the given element.
     * @param {string} element
     */
    public writeStartElement(element: string) {
        if (/* size */(<number>this.elements.length) > 0){
            if (this.emptyElement){
                this.out.write(">");
            }
            this.writeIndentation();
        }
        this.out.write("<" + element);
        /* push */(this.elements.push(element)>0);
        this.emptyElement = true;
        this.elementWithText = false;
    }

    /**
     * Writes an end tag for the given element.
     */
    public writeEndElement() {
        if (this.elements.length === 0) {
            // Stack.pop of an empty stack (docs/FORK.md, defect 220)
            throw new EmptyStackException();
        }
        const element: string = /* pop */this.elements.pop();
        if (this.emptyElement){
            this.out.write("/>");
        } else {
            if (!this.elementWithText){
                this.writeIndentation();
            }
            this.out.write("</" + element + ">");
        }
        this.emptyElement = false;
        this.elementWithText = false;
    }

    /**
     * Adds spaces according to the current depth of XML tree.
     * @private
     */
    /*private*/ writeIndentation() {
        this.out.write("\n");
        for(let i: number = 0; i < /* size */(<number>this.elements.length); i++) {{
            this.out.write("  ");
        };}
    }

    /**
     * Writes the attribute of the given <code>name</code> with its <code>value</code>
     * in the tag of the last started element.
     * @java writeAttribute(java.lang.String,java.lang.String)
     */
    public writeAttribute(name: string, value: string): void;
    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeAttribute(java.lang.String,java.lang.String,java.lang.String)
     */
    public writeAttribute(name: string, value: string, defaultValue: string): void;
    public writeAttribute(name: string, value: string, defaultValue?: string): void {
        if (arguments.length === 2) {
            this.out.write(" " + name + "=\'" + XMLWriter.replaceByEntities(value) + "\'");
        } else {
            if ((value != null || value !== defaultValue) && !(value === defaultValue)){
                this.writeAttribute(name, value);
            }
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its integer <code>value</code>
     * in the tag of the last started element.
     * @java writeIntegerAttribute(java.lang.String,int)
     */
    public writeIntegerAttribute(name: string, value: number): void;
    /**
     * Writes the name and the integer value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeIntegerAttribute(java.lang.String,int,int)
     */
    public writeIntegerAttribute(name: string, value: number, defaultValue: number): void;
    public writeIntegerAttribute(name: string, value: number, defaultValue?: number): void {
        if (arguments.length === 2) {
            this.writeAttribute(name, /* valueOf */String(value).toString());
        } else {
            if (value !== defaultValue){
                this.writeAttribute(name, /* valueOf */String(value).toString());
            }
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its long <code>value</code>
     * in the tag of the last started element.
     * @java writeLongAttribute(java.lang.String,long)
     */
    public writeLongAttribute(name: string, value: number): void;
    /**
     * Writes the name and the long value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>.
     * A JS number does not tell a long from a Long: both shapes write the same text for a value that is not null.
     * @java writeLongAttribute(java.lang.String,java.lang.Long)
     */
    public writeLongAttribute(name: string, value: number | null): void;
    public writeLongAttribute(name: string, value: number | null): void {
        if (value != null) {
            this.writeAttribute(name, value.toString());
        } else {
            // a null Long: nothing written
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its float <code>value</code>
     * in the tag of the last started element.
     * @java writeFloatAttribute(java.lang.String,float)
     */
    public writeFloatAttribute(name: string, value: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeFloatAttribute(java.lang.String,float,float)
     */
    public writeFloatAttribute(name: string, value: number, defaultValue: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>.
     * A JS number does not tell a float from a Float: both shapes write the same text for a value that is not null.
     * @java writeFloatAttribute(java.lang.String,java.lang.Float)
     */
    public writeFloatAttribute(name: string, value: number | null): void;
    public writeFloatAttribute(name: string, value: number | null, defaultValue?: number): void {
        if (arguments.length === 3) {
            if (value !== defaultValue){
                this.writeFloatAttribute(name, value);
            }
        } else {
            if (value != null){
                this.writeAttribute(name, value.toString());
            }
        }
    }

    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>.
     * @param {string} name
     * @param {Big} value
     */
    public writeBigDecimalAttribute(name: string, value: Big) {
        if (value != null){
            // BigDecimal.toString of the value at its smallest scale that is not negative, as Big.js keeps no scale: the digits,
            // "E" and the exponent below 10^-6, else plain digits (docs/FORK.md, defect 223)
            this.writeAttribute(name, value.e < -6 ? value.toExponential().replace("e", "E") : value.toFixed());
        }
    }

    /**
     * Writes the name and the boolean value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @param {string} name
     * @param {boolean} value
     * @param {boolean} defaultValue
     */
    public writeBooleanAttribute(name: string, value: boolean, defaultValue: boolean) {
        if (value !== defaultValue){
            this.writeAttribute(name, /* valueOf */String(value).toString());
        }
    }

    /**
     * Writes the name and the color value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. The color is written in hexadecimal.
     * @param {string} name
     * @param {number} color
     */
    public writeColorAttribute(name: string, color: number) {
        if (color != null){
            this.writeAttribute(name, CoreTools.format("%08X", color));
        }
    }

    /**
     * Writes the given <code>text</code> as the content of the current element.
     * @param {string} text
     */
    public writeText(text: string) {
        if (this.emptyElement){
            this.out.write(">");
            this.emptyElement = false;
            this.elementWithText = true;
        }
        this.out.write(XMLWriter.replaceByEntities(text));
    }

    /**
     * Returns the string in parameter with &amp;, &lt;, &apos;, &quot; and feed line characters replaced by their matching entities.
     * @param {string} s
     * @return {string}
     * @private
     */
    /*private*/ static replaceByEntities(s: string): string {
        return /* replace *//* replace *//* replace *//* replace *//* replace */s.split("&").join("&amp;").split("<").join("&lt;").split("\'").join("&apos;").split("\"").join("&quot;").split("\n").join("&#10;");
    }

    /**
     * Writes the given character as the content of the current element.
     * @java write(int)
     */
    public write(c: number): void;
    /**
     * Writes the given characters array as the content of the current element.
     * @java write(char[],int,int)
     */
    public write(buffer: string[], offset: number, length: number): void;
    /**
     * Writes the given string as the content of the current element.
     * @java write(java.lang.String,int,int)
     */
    public write(str: string, offset: number, length: number): void;
    public write(text: number | string[] | string, offset?: number, length?: number): void {
        if (typeof text === 'number') {
            this.writeText(/* valueOf */String(String.fromCharCode(text)).toString());
        } else if (typeof text === 'string') {
            const end = (<number>offset + <number>length) | 0; // an int sum
            if (<number>offset < 0 || <number>offset > end || end > text.length) {
                // String.substring checks the range first (docs/FORK.md, defect 222)
                throw XMLWriter.stringIndexOutOfBounds("Range [" + offset + ", " + end + ") out of bounds for length " + text.length);
            }
            this.writeText(text.substring(<number>offset, end));
        } else {
            if ((text.length | <number>offset | <number>length) < 0 || <number>length > text.length - <number>offset) {
                // new String(char[], int, int) checks the range first (docs/FORK.md, defect 221)
                throw XMLWriter.stringIndexOutOfBounds("Range [" + offset + ", " + offset + " + " + length + ") out of bounds for length " + text.length);
            }
            this.writeText(text.join('').substr(<number>offset, <number>length));
        }
    }

    /**
     * Returns Java's StringIndexOutOfBoundsException with the given message, as the core throws it: the IndexOutOfBoundsException
     * bridge with its subclass after Throwable (docs/TESTING.md, "Java exceptions in the core").
     * @private
     */
    /*private*/ static stringIndexOutOfBounds(message: string): Error {
        const exception = new IndexOutOfBoundsException(message);
        exception.__classes.splice(1, 0, 'java.lang.StringIndexOutOfBoundsException');
        return exception;
    }
}
XMLWriter["__class"] = "com.eteks.sweethome3d.io.XMLWriter";


