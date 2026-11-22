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
 * A view able to transfer data.
 * @author Emmanuel Puybaret
 * @class
 */
interface TransferableView extends View {
    /**
     * Returns data at given types for transfer purpose.
     * Caution : this method can be called from a separate thread.
     * @param {TransferableView.DataType} dataType
     * @return {Object}
     */
    createTransferData(dataType: TransferableView.DataType): any;
}

namespace TransferableView {

    /**
     * Data types.
     * @class
     */
    export class DataType {
        public static PLAN_IMAGE: TransferableView.DataType; public static PLAN_IMAGE_$LI$(): TransferableView.DataType { if (DataType.PLAN_IMAGE == null) { DataType.PLAN_IMAGE = new TransferableView.DataType("PLAN_IMAGE"); }  return DataType.PLAN_IMAGE; }

        public static FURNITURE_LIST: TransferableView.DataType; public static FURNITURE_LIST_$LI$(): TransferableView.DataType { if (DataType.FURNITURE_LIST == null) { DataType.FURNITURE_LIST = new TransferableView.DataType("FURNITURE_LIST"); }  return DataType.FURNITURE_LIST; }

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
    DataType["__class"] = "com.eteks.sweethome3d.viewcontroller.TransferableView.DataType";


    /**
     * An observer to follow the data created for transfer.
     * @class
     */
    export interface TransferObserver {
        dataReady(data: any[]);
    }
}


