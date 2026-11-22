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
 * Creates an exception for the given damaged home with the invalid content it may contains.
 * @param {Home} damagedHome
 * @param {*[]} invalidContent
 * @param {string} message
 * @class
 * @extends RecorderException
 * @author Emmanuel Puybaret
 * @ignore
 */
class DamagedHomeRecorderException extends RecorderException {
    /*private*/ damagedHome: Home;

    /*private*/ invalidContent: Array<Content>;

    public constructor(damagedHome?: any, invalidContent?: any, message?: any) {
        if (((damagedHome != null && damagedHome instanceof <any>Home) || damagedHome === null) && ((invalidContent != null && (invalidContent instanceof Array)) || invalidContent === null) && ((typeof message === 'string') || message === null)) {
            let __args = arguments;
            super(message);
            (<{ setPrototypeOf(target: object, prototype: object): object }><unknown>Object).setPrototypeOf(this, DamagedHomeRecorderException.prototype);
            if (this.damagedHome === undefined) { this.damagedHome = null; } 
            if (this.invalidContent === undefined) { this.invalidContent = null; } 
            this.damagedHome = damagedHome;
            this.invalidContent = invalidContent;
        } else if (((damagedHome != null && damagedHome instanceof <any>Home) || damagedHome === null) && ((invalidContent != null && (invalidContent instanceof Array)) || invalidContent === null) && message === undefined) {
            let __args = arguments;
            super();
            (<{ setPrototypeOf(target: object, prototype: object): object }><unknown>Object).setPrototypeOf(this, DamagedHomeRecorderException.prototype);
            if (this.damagedHome === undefined) { this.damagedHome = null; } 
            if (this.invalidContent === undefined) { this.invalidContent = null; } 
            this.damagedHome = damagedHome;
            this.invalidContent = invalidContent;
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the damaged home containing some possible invalid content.
     * This home can be handled and saved correctly only once the invalid content will be removed.
     * @return {Home}
     */
    public getDamagedHome(): Home {
        return this.damagedHome;
    }

    /**
     * Returns the invalid content in the damaged home.
     * @return {*[]}
     */
    public getInvalidContent(): Array<Content> {
        return this.invalidContent;
    }
}
DamagedHomeRecorderException["__class"] = "com.eteks.sweethome3d.model.DamagedHomeRecorderException";


