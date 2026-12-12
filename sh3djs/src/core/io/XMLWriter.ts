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
 * A simple XML writer able to write XML elements, their attributes and texts, indenting child elements.
 * Java's extends java.io.FilterWriter over a UTF-8 OutputStreamWriter; upstream's JS edition writes to the page's StringWriter
 * instead (the adapter's own <code>out</code> field and constructor), which the page encodes when it saves the text.
 * @author Emmanuel Puybaret
 */
class XMLWriter {
    public static readonly __class: string = "com.eteks.sweethome3d.io.XMLWriter";

    private readonly out: StringWriter;
    /** The open elements, the last one on top (Java's Stack); a null element is Java's too. */
    private readonly elements: (string | null)[] = [];
    private emptyElement = false;
    private elementWithText = false;

    /**
     * Creates a writer to the given output, and writes the XML declaration to it.
     */
    public constructor(out: StringWriter) {
        this.out = out;
        this.out.write("<?xml version='1.0'?>\n");
    }

    /**
     * Writes a start tag for the given element.
     */
    public writeStartElement(element: string | null): void {
        if (this.elements.length > 0) {
            if (this.emptyElement) {
                this.out.write(">");
            }
            this.writeIndentation();
        }
        this.out.write("<" + element);
        this.elements.push(element);
        this.emptyElement = true;
        this.elementWithText = false;
    }

    /**
     * Writes an end tag for the given element. With no element open, throws Java's EmptyStackException (docs/FORK.md, defect 220).
     */
    public writeEndElement(): void {
        if (this.elements.length === 0) {
            throw new EmptyStackException();
        }
        const element = this.elements.pop();
        if (this.emptyElement) {
            this.out.write("/>");
        } else {
            if (!this.elementWithText) {
                this.writeIndentation();
            }
            this.out.write("</" + element + ">");
        }
        this.emptyElement = false;
        this.elementWithText = false;
    }

    /**
     * Adds spaces according to the current depth of XML tree.
     */
    private writeIndentation(): void {
        this.out.write("\n");
        for (let i = 0; i < this.elements.length; i++) {
            this.out.write("  ");
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its <code>value</code>
     * in the tag of the last started element. A null value throws Java's NullPointerException (replaceByEntities), nothing
     * written: its callers pass a String the model may hold null, as Java's do.
     * @java writeAttribute(java.lang.String,java.lang.String)
     */
    public writeAttribute(name: string | null, value: string | null): void;
    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeAttribute(java.lang.String,java.lang.String,java.lang.String)
     */
    public writeAttribute(name: string | null, value: string | null, defaultValue: string | null): void;
    public writeAttribute(name: string | null, value: string | null, defaultValue?: string | null): void {
        if (arguments.length === 2) {
            this.out.write(" " + name + "='" + XMLWriter.replaceByEntities(value) + "'");
        } else {
            // (value != null || value != defaultValue) && !value.equals(defaultValue): two nulls write nothing, a null value
            // against another default throws
            if (value == null) {
                if (defaultValue != null) {
                    throw new TypeError('Cannot invoke "String.equals(Object)" because "value" is null');
                }
            } else if (value !== defaultValue) {
                this.writeAttribute(name, value);
            }
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its integer <code>value</code>
     * in the tag of the last started element.
     * @java writeIntegerAttribute(java.lang.String,int)
     */
    public writeIntegerAttribute(name: string | null, value: number): void;
    /**
     * Writes the name and the integer value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeIntegerAttribute(java.lang.String,int,int)
     */
    public writeIntegerAttribute(name: string | null, value: number, defaultValue: number): void;
    public writeIntegerAttribute(name: string | null, value: number, defaultValue?: number): void {
        if (arguments.length === 2) {
            this.writeAttribute(name, String(value));
        } else {
            if (value !== defaultValue) {
                this.writeAttribute(name, String(value));
            }
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its long <code>value</code>
     * in the tag of the last started element.
     * @java writeLongAttribute(java.lang.String,long)
     */
    public writeLongAttribute(name: string | null, value: number): void;
    /**
     * Writes the name and the long value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. A JS number does not tell a long from a Long: both shapes write
     * the same text for a value that is not null.
     * @java writeLongAttribute(java.lang.String,java.lang.Long)
     */
    public writeLongAttribute(name: string | null, value: number | null): void;
    public writeLongAttribute(name: string | null, value: number | null): void {
        if (value != null) {
            this.writeAttribute(name, value.toString());
        } else {
            // a null Long: nothing written
        }
    }

    /**
     * Writes the attribute of the given <code>name</code> with its float <code>value</code>
     * in the tag of the last started element, as Java's <code>String.valueOf(float)</code> writes the float nearest the value
     * (<code>Float.toString</code>: <code>5.0</code>, <code>3.1415927</code>, <code>1.0E-5</code>; defect 251).
     * @java writeFloatAttribute(java.lang.String,float)
     */
    public writeFloatAttribute(name: string | null, value: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>, both compared as the floats nearest them, as Java's float
     * parameters hold them (defect 251).
     * @java writeFloatAttribute(java.lang.String,float,float)
     */
    public writeFloatAttribute(name: string | null, value: number, defaultValue: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. A JS number does not tell a float from a Float: both shapes write
     * the same text for a value that is not null, <code>Float.toString</code> of the float nearest it (defect 251).
     * @java writeFloatAttribute(java.lang.String,java.lang.Float)
     */
    public writeFloatAttribute(name: string | null, value: number | null): void;
    public writeFloatAttribute(name: string | null, value: number | null, defaultValue?: number): void {
        if (arguments.length === 3) {
            // XW:157, value != defaultValue on Java's float parameters (defect 251). The cast is safe: the three-argument
            // shapes are the float one (a number, never null: its Java parameter is a primitive), and the boxed one has no default
            if (Math.fround(value as number) !== Math.fround(defaultValue as number)) {
                this.writeFloatAttribute(name, value as number);
            }
        } else {
            if (value != null) {
                // XW:149 String.valueOf(value), XW:168 value.toString(): Float.toString of the float (defect 251)
                this.writeAttribute(name, Float.toString(value));
            }
        }
    }

    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. The value is written as Java's <code>BigDecimal.toString</code> writes it, at
     * its own scale: <code>10.50</code> stays <code>10.50</code>, a negative scale or an exponent below -6 uses the "E" form (XW:178,
     * docs/FORK.md, defect 580).
     */
    public writeBigDecimalAttribute(name: string | null, value: java.math.BigDecimal | null): void {
        if (value != null) {
            this.writeAttribute(name, value.toString());
        }
    }

    /**
     * Writes the name and the boolean value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     */
    public writeBooleanAttribute(name: string | null, value: boolean, defaultValue: boolean): void {
        if (value !== defaultValue) {
            this.writeAttribute(name, String(value));
        }
    }

    /**
     * Writes the name and the color value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. The color is written in hexadecimal.
     */
    public writeColorAttribute(name: string | null, color: number | null): void {
        if (color != null) {
            this.writeAttribute(name, CoreTools.format("%08X", color));
        }
    }

    /**
     * Writes the given <code>text</code> as the content of the current element. A null text throws Java's NullPointerException
     * (replaceByEntities), after the start tag is closed.
     */
    public writeText(text: string | null): void {
        if (this.emptyElement) {
            this.out.write(">");
            this.emptyElement = false;
            this.elementWithText = true;
        }
        this.out.write(XMLWriter.replaceByEntities(text));
    }

    /**
     * Returns the string in parameter with &amp;, &lt;, &apos;, &quot; and feed line characters replaced by their matching entities.
     * A null string throws Java's NullPointerException.
     */
    private static replaceByEntities(s: string | null): string {
        if (s == null) {
            throw new TypeError('Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null');
        }
        return XMLWriter.replaceXml10Refused(s).split("&").join("&amp;").split("<").join("&lt;").split("'").join("&apos;").split('"').join("&quot;").split("\n").join("&#10;");
    }

    /**
     * Returns the string with each character XML 1.0 refuses (U+0000-U+0008, U+000B, U+000C, U+000E-U+001F, U+FFFE, U+FFFF and a
     * surrogate with no partner) replaced by U+FFFD. Java writes them raw and the reader then refuses the whole home (docs/FORK.md,
     * defect 587); tab, carriage return and line feed keep Java's bytes.
     */
    private static replaceXml10Refused(s: string): string {
        let result = "";
        for (let i = 0; i < s.length; i++) {
            const c = s.charCodeAt(i);
            const high = c >= 0xd800 && c <= 0xdbff;
            const low = c >= 0xdc00 && c <= 0xdfff;
            if (high && i + 1 < s.length && s.charCodeAt(i + 1) >= 0xdc00 && s.charCodeAt(i + 1) <= 0xdfff) {
                result += s.charAt(i) + s.charAt(i + 1);
                i++;
            } else if (c <= 8 || c === 0xb || c === 0xc || (c >= 0xe && c <= 0x1f) || high || low || c === 0xfffe || c === 0xffff) {
                result += "\uFFFD";
            } else {
                result += s.charAt(i);
            }
        }
        return result;
    }

    /**
     * Writes the given character as the content of the current element.
     * @java write(int)
     */
    public write(c: number): void;
    /**
     * Writes the given characters array as the content of the current element. A range outside the array throws Java's
     * StringIndexOutOfBoundsException (docs/FORK.md, defect 221).
     * @java write(char[],int,int)
     */
    public write(buffer: string[], offset: number, length: number): void;
    /**
     * Writes the given string as the content of the current element. A range outside the string throws Java's
     * StringIndexOutOfBoundsException (docs/FORK.md, defect 222).
     * @java write(java.lang.String,int,int)
     */
    public write(str: string, offset: number, length: number): void;
    public write(text: number | string[] | string, offset?: number, length?: number): void {
        if (typeof text === "number") {
            // (char)c: the int's low 16 bits
            this.writeText(String.fromCharCode(text));
        } else if (typeof text === "string") {
            // str.substring(offset, offset + length), the end an int sum
            const begin = offset as number;
            this.writeText(JavaString.substring(text, begin, (begin + (length as number)) | 0));
        } else {
            // new String(buffer, offset, length)
            this.writeText(JavaString.valueOf(text, offset as number, length as number));
        }
    }
}
