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
     * in the tag of the last started element.
     * @java writeAttribute(java.lang.String,java.lang.String)
     */
    public writeAttribute(name: string | null, value: string): void;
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
            if (value === null) {
                if (defaultValue !== null) {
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
     * in the tag of the last started element.
     * @java writeFloatAttribute(java.lang.String,float)
     */
    public writeFloatAttribute(name: string | null, value: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>defaultValue</code>.
     * @java writeFloatAttribute(java.lang.String,float,float)
     */
    public writeFloatAttribute(name: string | null, value: number, defaultValue: number): void;
    /**
     * Writes the name and the float value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. A JS number does not tell a float from a Float: both shapes write
     * the same text for a value that is not null.
     * @java writeFloatAttribute(java.lang.String,java.lang.Float)
     */
    public writeFloatAttribute(name: string | null, value: number | null): void;
    public writeFloatAttribute(name: string | null, value: number | null, defaultValue?: number): void {
        if (arguments.length === 3) {
            if (value !== defaultValue) {
                this.writeFloatAttribute(name, value as number);
            }
        } else {
            if (value != null) {
                this.writeAttribute(name, value.toString());
            }
        }
    }

    /**
     * Writes the name and the value of an attribute in the tag of the last started element,
     * except if <code>value</code> equals <code>null</code>. The value is written as Java's BigDecimal.toString writes it at
     * its smallest scale that is not negative, as Big.js keeps no scale: the digits, "E" and the exponent below 10^-6, else
     * plain digits (docs/FORK.md, defect 223).
     */
    public writeBigDecimalAttribute(name: string | null, value: Big | null): void {
        if (value != null) {
            this.writeAttribute(name, value.e < -6 ? value.toExponential().replace("e", "E") : value.toFixed());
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
     * Writes the given <code>text</code> as the content of the current element.
     */
    public writeText(text: string): void {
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
        if (s === null) {
            throw new TypeError('Cannot invoke "String.replace(java.lang.CharSequence, java.lang.CharSequence)" because "s" is null');
        }
        return s.split("&").join("&amp;").split("<").join("&lt;").split("'").join("&apos;").split("\"").join("&quot;").split("\n").join("&#10;");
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
            // str.substring(offset, offset + length), the end an int sum, checked first
            const begin = offset as number;
            const end = (begin + (length as number)) | 0;
            if (begin < 0 || begin > end || end > text.length) {
                throw XMLWriter.stringIndexOutOfBounds("Range [" + begin + ", " + end + ") out of bounds for length " + text.length);
            }
            this.writeText(text.substring(begin, end));
        } else {
            // new String(buffer, offset, length), the range checked first
            const begin = offset as number;
            const count = length as number;
            if ((text.length | begin | count) < 0 || count > text.length - begin) {
                throw XMLWriter.stringIndexOutOfBounds("Range [" + begin + ", " + begin + " + " + count + ") out of bounds for length " + text.length);
            }
            this.writeText(text.slice(begin, begin + count).join(""));
        }
    }

    /**
     * Returns Java's StringIndexOutOfBoundsException with the given message, as the core throws it: the IndexOutOfBoundsException
     * bridge with its subclass after Throwable (docs/TESTING.md, "Java exceptions in the core").
     */
    private static stringIndexOutOfBounds(message: string): Error {
        const exception = new IndexOutOfBoundsException(message);
        exception.__classes.splice(1, 0, "java.lang.StringIndexOutOfBoundsException");
        return exception;
    }
}
