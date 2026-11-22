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
 * Creates a home descriptor.
 * @param {string} name name of the home
 * @param {Object} content content that allows to read home data
 * @param {Object} icon icon of the home
 * @class
 * @author Emmanuel Puybaret
 */
class HomeDescriptor {
    /*private*/ name: string;

    /*private*/ content: Content;

    /*private*/ icon: Content;

    public constructor(name: string, content: Content, icon: Content) {
        if (this.name === undefined) { this.name = null; }
        if (this.content === undefined) { this.content = null; }
        if (this.icon === undefined) { this.icon = null; }
        this.name = name;
        this.content = content;
        this.icon = icon;
    }

    /**
     * Returns the name of this home.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Returns the content to read this home.
     * @return {Object}
     */
    public getContent(): Content {
        return this.content;
    }

    /**
     * Returns the icon of this home.
     * @return {Object}
     */
    public getIcon(): Content {
        return this.icon;
    }
}
HomeDescriptor["__class"] = "com.eteks.sweethome3d.model.HomeDescriptor";


