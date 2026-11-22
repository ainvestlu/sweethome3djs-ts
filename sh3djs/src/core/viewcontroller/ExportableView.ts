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
 * A view able to export data in an output stream.
 * @author Emmanuel Puybaret
 * @class
 */
interface ExportableView extends View {
    /**
     * Returns <code>true</code> if this view is able to export at the given format.
     * @param {ExportableView.FormatType} formatType
     * @return {boolean}
     */
    isFormatTypeSupported(formatType: ExportableView.FormatType): boolean;
}

namespace ExportableView {

    /**
     * Data types.
     * @class
     */
    export class FormatType {
        public static SVG: ExportableView.FormatType; public static SVG_$LI$(): ExportableView.FormatType { if (FormatType.SVG == null) { FormatType.SVG = new ExportableView.FormatType("SVG"); }  return FormatType.SVG; }

        public static CSV: ExportableView.FormatType; public static CSV_$LI$(): ExportableView.FormatType { if (FormatType.CSV == null) { FormatType.CSV = new ExportableView.FormatType("CSV"); }  return FormatType.CSV; }

        __name: string;

        constructor(name: string) {
            if (this.__name === undefined) { this.__name = null; }
            this.__name = name;
        }

        public name(): string {
            return this.__name;
        }

        /**
         * 
         * @return {string}
         */
        public toString(): string {
            return this.__name;
        }
    }
    FormatType["__class"] = "com.eteks.sweethome3d.viewcontroller.ExportableView.FormatType";

}


