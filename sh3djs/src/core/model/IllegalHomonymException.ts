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
 * Creates a <code>IllegalHomonymException</code> with its message.
 * @param {string} s
 * @class
 * @extends IllegalArgumentException
 * @author Emmanuel Puybaret
 * @ignore
 */
// IllegalHomonymException.java:26 at bb90e71 extends IllegalArgumentException (the bridge of src/core.js that the core throws for
// it); JSweet emitted no superclass and no super(s), so the message was lost (docs/FORK.md, "Defects fixed after the conversion")
class IllegalHomonymException extends IllegalArgumentException {
    public constructor(s?: any) {
        if (((typeof s === 'string') || s === null)) {
            let __args = arguments;
            // IllegalHomonymException.java:38-40
            super(s);
        } else if (s === undefined) {
            let __args = arguments;
            // IllegalHomonymException.java:32-33: the implicit super(), Throwable's message null
            super(null);
        } else throw new Error('invalid overload');
    }
}
IllegalHomonymException["__class"] = "com.eteks.sweethome3d.model.IllegalHomonymException";


