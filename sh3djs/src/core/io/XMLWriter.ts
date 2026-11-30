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
    /*private*/ elements: Array<string>;

    /*private*/ emptyElement: boolean;

    /*private*/ elementWithText: boolean;

    public constructor(out: StringWriter) {
        this.elements = <any>([]);
        if (this.emptyElement === undefined) { this.emptyElement = false; }
        if (this.elementWithText === undefined) { this.elementWithText = false; }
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

    public writeAttribute$java_lang_String$java_lang_String(name: string, value: string) {
        this.out.write(" " + name + "=\'" + XMLWriter.replaceByEntities(value) + "\'");
    }

    public writeAttribute$java_lang_String$java_lang_String$java_lang_String(name: string, value: string, defaultValue: string) {
        if ((value != null || value !== defaultValue) && !(value === defaultValue)){
            this.writeAttribute$java_lang_String$java_lang_String(name, value);
        }
    }

    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @param {string} name
     * @param {string} value
     * @param {string} defaultValue
     */
    public writeAttribute(name?: any, value?: any, defaultValue?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof value === 'string') || value === null) && ((typeof defaultValue === 'string') || defaultValue === null)) {
            return <any>this.writeAttribute$java_lang_String$java_lang_String$java_lang_String(name, value, defaultValue);
        } else if (((typeof name === 'string') || name === null) && ((typeof value === 'string') || value === null) && defaultValue === undefined) {
            return <any>this.writeAttribute$java_lang_String$java_lang_String(name, value);
        } else throw new Error('invalid overload');
    }

    public writeIntegerAttribute$java_lang_String$int(name: string, value: number) {
        this.writeAttribute$java_lang_String$java_lang_String(name, /* valueOf */String(value).toString());
    }

    public writeIntegerAttribute$java_lang_String$int$int(name: string, value: number, defaultValue: number) {
        if (value !== defaultValue){
            this.writeAttribute$java_lang_String$java_lang_String(name, /* valueOf */String(value).toString());
        }
    }

    /**
     * Writes the name and the integer value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @param {string} name
     * @param {number} value
     * @param {number} defaultValue
     */
    public writeIntegerAttribute(name?: any, value?: any, defaultValue?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null) && ((typeof defaultValue === 'number') || defaultValue === null)) {
            return <any>this.writeIntegerAttribute$java_lang_String$int$int(name, value, defaultValue);
        } else if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null) && defaultValue === undefined) {
            return <any>this.writeIntegerAttribute$java_lang_String$int(name, value);
        } else throw new Error('invalid overload');
    }

    public writeLongAttribute$java_lang_String$long(name: string, value: number) {
        this.writeAttribute$java_lang_String$java_lang_String(name, /* valueOf */String(value).toString());
    }

    public writeLongAttribute$java_lang_String$java_lang_Long(name: string, value: number) {
        if (value != null){
            this.writeAttribute$java_lang_String$java_lang_String(name, value.toString());
        }
    }

    /**
     * Writes the name and the long value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>.
     * @param {string} name
     * @param {number} value
     */
    public writeLongAttribute(name?: any, value?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null)) {
            return <any>this.writeLongAttribute$java_lang_String$java_lang_Long(name, value);
        } else if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null)) {
            return <any>this.writeLongAttribute$java_lang_String$long(name, value);
        } else throw new Error('invalid overload');
    }

    public writeFloatAttribute$java_lang_String$float(name: string, value: number) {
        this.writeAttribute$java_lang_String$java_lang_String(name, /* valueOf */String(value).toString());
    }

    public writeFloatAttribute$java_lang_String$float$float(name: string, value: number, defaultValue: number) {
        if (value !== defaultValue){
            this.writeFloatAttribute$java_lang_String$float(name, value);
        }
    }

    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @param {string} name
     * @param {number} value
     * @param {number} defaultValue
     */
    public writeFloatAttribute(name?: any, value?: any, defaultValue?: any) {
        if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null) && ((typeof defaultValue === 'number') || defaultValue === null)) {
            return <any>this.writeFloatAttribute$java_lang_String$float$float(name, value, defaultValue);
        } else if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null) && defaultValue === undefined) {
            return <any>this.writeFloatAttribute$java_lang_String$java_lang_Float(name, value);
        } else if (((typeof name === 'string') || name === null) && ((typeof value === 'number') || value === null) && defaultValue === undefined) {
            return <any>this.writeFloatAttribute$java_lang_String$float(name, value);
        } else throw new Error('invalid overload');
    }

    public writeFloatAttribute$java_lang_String$java_lang_Float(name: string, value: number) {
        if (value != null){
            this.writeAttribute$java_lang_String$java_lang_String(name, value.toString());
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
            this.writeAttribute$java_lang_String$java_lang_String(name, value.e < -6 ? value.toExponential().replace("e", "E") : value.toFixed());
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
            this.writeAttribute$java_lang_String$java_lang_String(name, /* valueOf */String(value).toString());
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
            this.writeAttribute$java_lang_String$java_lang_String(name, CoreTools.format("%08X", color));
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

    public write$int(c: number) {
        this.writeText(/* valueOf */String(String.fromCharCode(c)).toString());
    }

    public write$char_A$int$int(buffer: string[], offset: number, length: number) {
        if ((buffer.length | offset | length) < 0 || length > buffer.length - offset) {
            // new String(char[], int, int) checks the range first (docs/FORK.md, defect 221)
            throw XMLWriter.stringIndexOutOfBounds("Range [" + offset + ", " + offset + " + " + length + ") out of bounds for length " + buffer.length);
        }
        this.writeText(buffer.join('').substr(offset, length));
    }

    /**
     * Writes the given characters array as the content of the current element.
     * @param {char[]} buffer
     * @param {number} offset
     * @param {number} length
     */
    public write(buffer?: any, offset?: any, length?: any) {
        if (((buffer != null && buffer instanceof <any>Array && (buffer.length == 0 || buffer[0] == null ||(typeof buffer[0] === 'string'))) || buffer === null) && ((typeof offset === 'number') || offset === null) && ((typeof length === 'number') || length === null)) {
            return <any>this.write$char_A$int$int(buffer, offset, length);
        } else if (((typeof buffer === 'string') || buffer === null) && ((typeof offset === 'number') || offset === null) && ((typeof length === 'number') || length === null)) {
            return <any>this.write$java_lang_String$int$int(buffer, offset, length);
        } else if (((typeof buffer === 'number') || buffer === null) && offset === undefined && length === undefined) {
            return <any>this.write$int(buffer);
        } else throw new Error('invalid overload');
    }

    public write$java_lang_String$int$int(str: string, offset: number, length: number) {
        const end = (offset + length) | 0; // an int sum
        if (offset < 0 || offset > end || end > str.length) {
            // String.substring checks the range first (docs/FORK.md, defect 222)
            throw XMLWriter.stringIndexOutOfBounds("Range [" + offset + ", " + end + ") out of bounds for length " + str.length);
        }
        this.writeText(str.substring(offset, end));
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


