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
 * Base class used to write objects to XML.
 * @author Emmanuel Puybaret
 * @class
 */
abstract class ObjectXMLExporter<T> {
    /**
     * Writes in XML the given <code>object</code> in the element returned by the
     * {@link #getTag(Object) getTag}, then writes its attributes and children
     * calling {@link #writeAttributes(XMLWriter, Object) writeAttributes}
     * and {@link #writeChildren(XMLWriter, Object) writeChildren} methods.
     * @param {XMLWriter} writer
     * @param {Object} object
     */
    public writeElement(writer: XMLWriter, object: T) {
        writer.writeStartElement(this.getTag(object));
        this.writeAttributes(writer, object);
        this.writeChildren(writer, object);
        writer.writeEndElement();
    }

    /**
     * Returns the element tag matching the object in parameter.
     * @return {string} the simple class name of the exported object with its first letter at lower case,
     * without <code>Home</code> prefix if it's the case.
     * @param {Object} object
     */
    getTag(object: T): string {
        // object.getClass().getSimpleName(): the Java name of a class of the core, else the name of the constructor, after its last dot
        const type = object.constructor as HomeObject.JavaClass;
        const className: string = type.__class != null ? type.__class : type.name;
        let tagName: string = className.substring(className.lastIndexOf('.') + 1);
        if (tagName.indexOf("Home") === 0 && tagName !== "Home") {
            // Remove "Home" prefix
            tagName = tagName.substring(4);
        }
        return tagName.charAt(0).toLowerCase() + tagName.substring(1);
    }

    /**
     * Writes the attributes of the object in parameter.
     * @param {XMLWriter} writer
     * @param {Object} object
     */
    writeAttributes(writer: XMLWriter, object: T) {
    }

    /**
     * Writes the children of the object in parameter.
     * @param {XMLWriter} writer
     * @param {Object} object
     */
    writeChildren(writer: XMLWriter, object: T) {
    }
}
ObjectXMLExporter["__class"] = "com.eteks.sweethome3d.io.ObjectXMLExporter";


