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
 * Creates a catalog door or window of the default catalog.
 * @param {string} id    the id of the new door or window, or <code>null</code>
 * @param {string} name  the name of the new door or window
 * @param {string} description the description of the new door or window
 * @param {string} information additional information associated to the new door or window
 * @param {string} license license of the new door or window
 * @param {java.lang.String[]} tags tags associated to the new door or window
 * @param {number} creationDate creation date of the new door or window in milliseconds since the epoch
 * @param {number} grade grade of the new door or window or <code>null</code>
 * @param {Object} icon content of the icon of the new door or window
 * @param {Object} planIcon content of the icon of the new piece displayed in plan
 * @param {Object} model content of the 3D model of the new door or window
 * @param {number} width  the width in centimeters of the new door or window
 * @param {number} depth  the depth in centimeters of the new door or window
 * @param {number} height  the height in centimeters of the new door or window
 * @param {number} elevation  the elevation in centimeters of the new door or window
 * @param {number} dropOnTopElevation a percentage of the height at which should be placed
 * an object dropped on the new piece
 * @param {boolean} movable if <code>true</code>, the new door or window is movable
 * @param {string} cutOutShape the shape used to cut out walls that intersect the new door or window
 * @param {number} wallThickness a value in percentage of the depth of the new door or window
 * @param {number} wallDistance a distance in percentage of the depth of the new door or window
 * @param {boolean} wallCutOutOnBothSides  if <code>true</code> the new door or window should cut out
 * the both sides of the walls it intersects
 * @param {boolean} widthDepthDeformable if <code>false</code>, the width and depth of the new door or window may
 * not be changed independently from each other
 * @param {com.eteks.sweethome3d.model.Sash[]} sashes the sashes attached to the new door or window
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the door or window model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the new light
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the new door or window may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the new piece may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture.
 * @param {Big} price the price of the new door or window, or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the new door or window or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @extends CatalogPieceOfFurniture
 * @author Emmanuel Puybaret
 */
class CatalogDoorOrWindow extends CatalogPieceOfFurniture implements DoorOrWindow {
    /*private*/ wallThickness: number;

    /*private*/ wallDistance: number;

    /*private*/ wallCutOutOnBothSides: boolean;

    /*private*/ widthDepthDeformable: boolean;

    /*private*/ sashes: Sash[];

    /*private*/ cutOutShape: string;

    public constructor(id?: any, name?: any, description?: any, information?: any, license?: any, tags?: any, creationDate?: any, grade?: any, icon?: any, planIcon?: any, model?: any, width?: any, depth?: any, height?: any, elevation?: any, dropOnTopElevation?: any, movable?: any, cutOutShape?: any, wallThickness?: any, wallDistance?: any, wallCutOutOnBothSides?: any, widthDepthDeformable?: any, sashes?: any, modelRotation?: any, modelFlags?: any, modelSize?: any, creator?: any, resizable?: any, deformable?: any, texturable?: any, price?: any, valueAddedTaxPercentage?: any, currency?: any, properties?: any, contents?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((typeof license === 'string') || license === null) && ((tags != null && tags instanceof <any>Array && (tags.length == 0 || tags[0] == null ||(typeof tags[0] === 'string'))) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((model != null && (model.constructor != null && model.constructor["__interfaces"] != null && model.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'number') || dropOnTopElevation === null) && ((typeof movable === 'boolean') || movable === null) && ((typeof cutOutShape === 'string') || cutOutShape === null) && ((typeof wallThickness === 'number') || wallThickness === null) && ((typeof wallDistance === 'number') || wallDistance === null) && ((typeof wallCutOutOnBothSides === 'boolean') || wallCutOutOnBothSides === null) && ((typeof widthDepthDeformable === 'boolean') || widthDepthDeformable === null) && ((sashes != null && sashes instanceof <any>Array && (sashes.length == 0 || sashes[0] == null ||(sashes[0] != null && sashes[0] instanceof <any>Sash))) || sashes === null) && ((modelRotation != null && modelRotation instanceof <any>Array && (modelRotation.length == 0 || modelRotation[0] == null ||modelRotation[0] instanceof Array)) || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'number') || modelSize === null) && ((typeof creator === 'string') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((typeof texturable === 'boolean') || texturable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((valueAddedTaxPercentage != null && valueAddedTaxPercentage instanceof <any>Big) || valueAddedTaxPercentage === null) && ((typeof currency === 'string') || currency === null) && ((properties != null && (properties instanceof Object)) || properties === null) && ((contents != null && (contents instanceof Object)) || contents === null)) {
            let __args = arguments;
            super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, properties, contents);
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.sashes === undefined) { this.sashes = null; } 
            if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
            this.cutOutShape = cutOutShape;
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = wallCutOutOnBothSides;
            this.widthDepthDeformable = widthDepthDeformable;
            this.sashes = sashes;
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((typeof cutOutShape === 'number') || cutOutShape === null) && ((typeof wallThickness === 'number') || wallThickness === null) && ((typeof wallDistance === 'boolean') || wallDistance === null) && ((typeof wallCutOutOnBothSides === 'boolean') || wallCutOutOnBothSides === null) && ((widthDepthDeformable != null && widthDepthDeformable instanceof <any>Array && (widthDepthDeformable.length == 0 || widthDepthDeformable[0] == null ||(widthDepthDeformable[0] != null && widthDepthDeformable[0] instanceof <any>Sash))) || widthDepthDeformable === null) && ((sashes != null && sashes instanceof <any>Array && (sashes.length == 0 || sashes[0] == null ||sashes[0] instanceof Array)) || sashes === null) && ((typeof modelRotation === 'boolean') || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'string') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((typeof valueAddedTaxPercentage === 'string') || valueAddedTaxPercentage === null) && ((currency != null && (currency instanceof Object)) || currency === null) && properties === undefined && contents === undefined) {
            let __args = arguments;
            let tags: any = __args[4];
            let creationDate: any = __args[5];
            let grade: any = __args[6];
            let icon: any = __args[7];
            let planIcon: any = __args[8];
            let model: any = __args[9];
            let width: any = __args[10];
            let depth: any = __args[11];
            let height: any = __args[12];
            let elevation: any = __args[13];
            let dropOnTopElevation: any = __args[14];
            let movable: any = __args[15];
            let cutOutShape: any = __args[16];
            let wallThickness: any = __args[17];
            let wallDistance: any = __args[18];
            let wallCutOutOnBothSides: any = __args[19];
            let widthDepthDeformable: any = __args[20];
            let sashes: any = __args[21];
            let modelRotation: any = __args[22];
            let backFaceShown: any = __args[23];
            let modelSize: any = __args[24];
            let creator: any = __args[25];
            let resizable: any = __args[26];
            let deformable: any = __args[27];
            let texturable: any = __args[28];
            let price: any = __args[29];
            let valueAddedTaxPercentage: any = __args[30];
            let currency: any = __args[31];
            let properties: any = __args[32];
            {
                let __args = arguments;
                let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                {
                    let __args = arguments;
                    let license: any = null;
                    let contents: any = null;
                    super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, properties, contents);
                    if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                    if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                    if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                    if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                    if (this.sashes === undefined) { this.sashes = null; } 
                    if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
                    this.cutOutShape = cutOutShape;
                    this.wallThickness = wallThickness;
                    this.wallDistance = wallDistance;
                    this.wallCutOutOnBothSides = wallCutOutOnBothSides;
                    this.widthDepthDeformable = widthDepthDeformable;
                    this.sashes = sashes;
                }
                if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                if (this.sashes === undefined) { this.sashes = null; } 
                if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
            }
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.sashes === undefined) { this.sashes = null; } 
            if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((typeof cutOutShape === 'number') || cutOutShape === null) && ((typeof wallThickness === 'number') || wallThickness === null) && ((typeof wallDistance === 'boolean') || wallDistance === null) && ((typeof wallCutOutOnBothSides === 'boolean') || wallCutOutOnBothSides === null) && ((widthDepthDeformable != null && widthDepthDeformable instanceof <any>Array && (widthDepthDeformable.length == 0 || widthDepthDeformable[0] == null ||(widthDepthDeformable[0] != null && widthDepthDeformable[0] instanceof <any>Sash))) || widthDepthDeformable === null) && ((sashes != null && sashes instanceof <any>Array && (sashes.length == 0 || sashes[0] == null ||sashes[0] instanceof Array)) || sashes === null) && ((typeof modelRotation === 'number') || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'string') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((typeof valueAddedTaxPercentage === 'string') || valueAddedTaxPercentage === null) && ((currency != null && (currency instanceof Object)) || currency === null) && properties === undefined && contents === undefined) {
            let __args = arguments;
            let tags: any = __args[4];
            let creationDate: any = __args[5];
            let grade: any = __args[6];
            let icon: any = __args[7];
            let planIcon: any = __args[8];
            let model: any = __args[9];
            let width: any = __args[10];
            let depth: any = __args[11];
            let height: any = __args[12];
            let elevation: any = __args[13];
            let dropOnTopElevation: any = __args[14];
            let movable: any = __args[15];
            let cutOutShape: any = __args[16];
            let wallThickness: any = __args[17];
            let wallDistance: any = __args[18];
            let wallCutOutOnBothSides: any = __args[19];
            let widthDepthDeformable: any = __args[20];
            let sashes: any = __args[21];
            let modelRotation: any = __args[22];
            let modelFlags: any = __args[23];
            let modelSize: any = __args[24];
            let creator: any = __args[25];
            let resizable: any = __args[26];
            let deformable: any = __args[27];
            let texturable: any = __args[28];
            let price: any = __args[29];
            let valueAddedTaxPercentage: any = __args[30];
            let currency: any = __args[31];
            let properties: any = __args[32];
            {
                let __args = arguments;
                let license: any = null;
                let contents: any = null;
                super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, properties, contents);
                if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                if (this.sashes === undefined) { this.sashes = null; } 
                if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
                this.cutOutShape = cutOutShape;
                this.wallThickness = wallThickness;
                this.wallDistance = wallDistance;
                this.wallCutOutOnBothSides = wallCutOutOnBothSides;
                this.widthDepthDeformable = widthDepthDeformable;
                this.sashes = sashes;
            }
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.sashes === undefined) { this.sashes = null; } 
            if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((typeof cutOutShape === 'number') || cutOutShape === null) && ((typeof wallThickness === 'number') || wallThickness === null) && ((typeof wallDistance === 'boolean') || wallDistance === null) && ((typeof wallCutOutOnBothSides === 'boolean') || wallCutOutOnBothSides === null) && ((widthDepthDeformable != null && widthDepthDeformable instanceof <any>Array && (widthDepthDeformable.length == 0 || widthDepthDeformable[0] == null ||(widthDepthDeformable[0] != null && widthDepthDeformable[0] instanceof <any>Sash))) || widthDepthDeformable === null) && ((sashes != null && sashes instanceof <any>Array && (sashes.length == 0 || sashes[0] == null ||sashes[0] instanceof Array)) || sashes === null) && ((typeof modelRotation === 'boolean') || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'string') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((typeof valueAddedTaxPercentage === 'string') || valueAddedTaxPercentage === null) && currency === undefined && properties === undefined && contents === undefined) {
            let __args = arguments;
            let tags: any = __args[4];
            let creationDate: any = __args[5];
            let grade: any = __args[6];
            let icon: any = __args[7];
            let planIcon: any = __args[8];
            let model: any = __args[9];
            let width: any = __args[10];
            let depth: any = __args[11];
            let height: any = __args[12];
            let elevation: any = __args[13];
            let dropOnTopElevation: any = __args[14];
            let movable: any = __args[15];
            let cutOutShape: any = __args[16];
            let wallThickness: any = __args[17];
            let wallDistance: any = __args[18];
            let wallCutOutOnBothSides: any = __args[19];
            let widthDepthDeformable: any = __args[20];
            let sashes: any = __args[21];
            let modelRotation: any = __args[22];
            let backFaceShown: any = __args[23];
            let modelSize: any = __args[24];
            let creator: any = __args[25];
            let resizable: any = __args[26];
            let deformable: any = __args[27];
            let texturable: any = __args[28];
            let price: any = __args[29];
            let valueAddedTaxPercentage: any = __args[30];
            let currency: any = __args[31];
            {
                let __args = arguments;
                let properties: any = null;
                {
                    let __args = arguments;
                    let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                    {
                        let __args = arguments;
                        let license: any = null;
                        let contents: any = null;
                        super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, null, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, false, price, valueAddedTaxPercentage, currency, properties, contents);
                        if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                        if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                        if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                        if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                        if (this.sashes === undefined) { this.sashes = null; } 
                        if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
                        this.cutOutShape = cutOutShape;
                        this.wallThickness = wallThickness;
                        this.wallDistance = wallDistance;
                        this.wallCutOutOnBothSides = wallCutOutOnBothSides;
                        this.widthDepthDeformable = widthDepthDeformable;
                        this.sashes = sashes;
                    }
                    if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                    if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                    if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                    if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                    if (this.sashes === undefined) { this.sashes = null; } 
                    if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
                }
                if (this.wallThickness === undefined) { this.wallThickness = 0; } 
                if (this.wallDistance === undefined) { this.wallDistance = 0; } 
                if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
                if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
                if (this.sashes === undefined) { this.sashes = null; } 
                if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
            }
            if (this.wallThickness === undefined) { this.wallThickness = 0; } 
            if (this.wallDistance === undefined) { this.wallDistance = 0; } 
            if (this.wallCutOutOnBothSides === undefined) { this.wallCutOutOnBothSides = false; } 
            if (this.widthDepthDeformable === undefined) { this.widthDepthDeformable = false; } 
            if (this.sashes === undefined) { this.sashes = null; } 
            if (this.cutOutShape === undefined) { this.cutOutShape = null; } 
        } else if (((typeof id === 'string') || id === null) && ((name != null && (name.constructor != null && name.constructor["__interfaces"] != null && name.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || name === null) && ((description != null && (description.constructor != null && description.constructor["__interfaces"] != null && description.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || description === null) && ((typeof information === 'number') || information === null) && ((typeof license === 'number') || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'boolean') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((model != null && model instanceof <any>Array && (model.length == 0 || model[0] == null ||(model[0] != null && model[0] instanceof <any>Sash))) || model === null) && ((typeof width === 'number') || width === null) && ((depth != null && depth instanceof <any>Array && (depth.length == 0 || depth[0] == null ||depth[0] instanceof Array)) || depth === null) && ((typeof height === 'boolean') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'string') || dropOnTopElevation === null) && ((typeof movable === 'number') || movable === null) && ((typeof cutOutShape === 'boolean') || cutOutShape === null) && wallThickness === undefined && wallDistance === undefined && wallCutOutOnBothSides === undefined && widthDepthDeformable === undefined && sashes === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined) {
            // CatalogDoorOrWindow.java:670-679 at bb90e71 delegates to the 20-argument constructor, which upstream's adapter erased: JSweet
            // emitted no body, and the piece had no values at all (docs/FORK.md, "Defects fixed after the conversion")
            const __args = arguments;
            const name: string = __args[0];
            const icon: Content = __args[1];
            const model: Content = __args[2];
            const width: number = __args[3];
            const depth: number = __args[4];
            const height: number = __args[5];
            const elevation: number = __args[6];
            const movable: boolean = __args[7];
            const wallThickness: number = __args[8];
            const wallDistance: number = __args[9];
            const sashes: Sash[] = __args[10];
            const color: number = __args[11];
            const modelRotation: number[][] = __args[12];
            const backFaceShown: boolean = __args[13];
            const modelSize: number = __args[14];
            const creator: string = __args[15];
            const iconYaw: number = __args[16];
            const proportional: boolean = __args[17];
            // The 20-argument constructor (CatalogDoorOrWindow.java:712-721) with modelFlags, iconPitch 0 and iconScale 1 (java:676-678)
            super(name, icon, model, width, depth, height, elevation, movable, null, color, modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0, modelSize, creator, iconYaw, 0, 1, proportional);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = sashes.length > 0 ? /* clone */sashes.slice(0) : sashes;
            this.cutOutShape = null;
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((information != null && (information.constructor != null && information.constructor["__interfaces"] != null && information.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || information === null) && ((license != null && (license.constructor != null && license.constructor["__interfaces"] != null && license.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'boolean') || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((depth != null && depth instanceof <any>Array && (depth.length == 0 || depth[0] == null ||(depth[0] != null && depth[0] instanceof <any>Sash))) || depth === null) && ((height != null && height instanceof <any>Array && (height.length == 0 || height[0] == null ||height[0] instanceof Array)) || height === null) && ((typeof elevation === 'string') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((movable != null && movable instanceof <any>Big) || movable === null) && ((cutOutShape != null && cutOutShape instanceof <any>Big) || cutOutShape === null) && wallThickness === undefined && wallDistance === undefined && wallCutOutOnBothSides === undefined && widthDepthDeformable === undefined && sashes === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined) {
            // CatalogDoorOrWindow.java:60-67 at bb90e71 delegates through constructors upstream's adapter erased down to the 35-argument
            // one: JSweet emitted no body, and the piece had no values at all (docs/FORK.md, "Defects fixed after the conversion")
            const __args = arguments;
            const icon: Content = __args[3];
            const model: Content = __args[4];
            const width: number = __args[5];
            const depth: number = __args[6];
            const height: number = __args[7];
            const elevation: number = __args[8];
            const movable: boolean = __args[9];
            const wallThickness: number = __args[10];
            const wallDistance: number = __args[11];
            const sashes: Sash[] = __args[12];
            const modelRotation: number[][] = __args[13];
            const creator: string = __args[14];
            const resizable: boolean = __args[15];
            const price: Big = __args[16];
            const valueAddedTaxPercentage: Big = __args[17];
            // The defaults of the chain (java:65 planIcon null; 99-101 deformable, texturable true; 138-140 currency null; 178 information,
            // tags, creationDate, grade null; 223-226 cutOutShape null; 270-272 dropOnTopElevation 1; 319-321 backFaceShown false;
            // 369-371 wallCutOutOnBothSides, widthDepthDeformable true, modelSize null; 429 properties null; 484-487 modelFlags 0;
            // 543-547 license, contents null), then the 35-argument constructor's body (java:605-614)
            super(id, name, description, null, null, null, null, null, icon, null, model, width, depth, height, elevation, 1, movable, null, modelRotation, 0, null, creator, resizable, true, true, false, price, valueAddedTaxPercentage, null, null, null);
            this.cutOutShape = null;
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = sashes;
        } else if (((typeof id === 'string') || id === null) && ((name != null && (name.constructor != null && name.constructor["__interfaces"] != null && name.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || name === null) && ((description != null && (description.constructor != null && description.constructor["__interfaces"] != null && description.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || description === null) && ((typeof information === 'number') || information === null) && ((typeof license === 'number') || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'boolean') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((model != null && model instanceof Array && (model.length == 0 || model[0] == null || model[0] instanceof Sash)) || model === null) && ((typeof width === 'number') || width === null) && ((depth != null && depth instanceof Array && (depth.length == 0 || depth[0] == null || depth[0] instanceof Array)) || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'string') || dropOnTopElevation === null) && ((typeof movable === 'number') || movable === null) && ((typeof cutOutShape === 'number') || cutOutShape === null) && ((typeof wallThickness === 'number') || wallThickness === null) && ((typeof wallDistance === 'boolean') || wallDistance === null) && wallCutOutOnBothSides === undefined && widthDepthDeformable === undefined && sashes === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined) {
            // The 20-argument constructor that ImportedFurnitureWizardController.finish() calls for a door or window,
            // CatalogDoorOrWindow.java:706-722 at bb90e71: upstream's adapter erased it (it kept only the 18-, 32-, 33- and
            // 35-argument constructors), so the call threw 'invalid overload' (docs/FORK.md, "Defects fixed after the conversion")
            const __args = arguments;
            const name: string = __args[0];
            const icon: Content = __args[1];
            const model: Content = __args[2];
            const width: number = __args[3];
            const depth: number = __args[4];
            const height: number = __args[5];
            const elevation: number = __args[6];
            const movable: boolean = __args[7];
            const wallThickness: number = __args[8];
            const wallDistance: number = __args[9];
            const sashes: Sash[] = __args[10];
            const color: number = __args[11];
            const modelRotation: number[][] = __args[12];
            const modelFlags: number = __args[13];
            const modelSize: number = __args[14];
            const creator: string = __args[15];
            const iconYaw: number = __args[16];
            const iconPitch: number = __args[17];
            const iconScale: number = __args[18];
            const proportional: boolean = __args[19];
            super(name, icon, model, width, depth, height, elevation, movable, null, color, modelRotation, modelFlags, modelSize, creator, iconYaw, iconPitch, iconScale, proportional);
            this.wallThickness = wallThickness;
            this.wallDistance = wallDistance;
            this.wallCutOutOnBothSides = true;
            this.widthDepthDeformable = true;
            this.sashes = sashes.length > 0 ? /* clone */sashes.slice(0) : sashes;
            this.cutOutShape = null;
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the default thickness of the wall in which this door or window should be placed.
     * @return {number} a value in percentage of the depth of the door or the window.
     */
    public getWallThickness(): number {
        return this.wallThickness;
    }

    /**
     * Returns the default distance that should lie at the back side of this door or window.
     * @return {number} a distance in percentage of the depth of the door or the window.
     */
    public getWallDistance(): number {
        return this.wallDistance;
    }

    /**
     * Returns <code>true</code> if this door or window should cut out the both sides
     * of the walls it intersects, even if its front or back side are within the wall thickness.
     * @return {boolean}
     */
    public isWallCutOutOnBothSides(): boolean {
        return this.wallCutOutOnBothSides;
    }

    /**
     * Returns <code>false</code> if the width and depth of the new door or window may
     * not be changed independently from each other.
     * @return {boolean}
     */
    public isWidthDepthDeformable(): boolean {
        return this.widthDepthDeformable;
    }

    /**
     * Returns a copy of the sashes attached to this door or window.
     * If no sash is defined an empty array is returned.
     * @return {com.eteks.sweethome3d.model.Sash[]}
     */
    public getSashes(): Sash[] {
        if (this.sashes.length === 0){
            return this.sashes;
        } else {
            return /* clone */this.sashes.slice(0);
        }
    }

    /**
     * Returns the shape used to cut out walls that intersect this new door or window.
     * @return {string}
     */
    public getCutOutShape(): string {
        return this.cutOutShape;
    }

    /**
     * Returns always <code>true</code>.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return true;
    }

    /**
     * Returns always <code>false</code>.
     * @return {boolean}
     */
    public isHorizontallyRotatable(): boolean {
        return false;
    }
}
CatalogDoorOrWindow["__class"] = "com.eteks.sweethome3d.model.CatalogDoorOrWindow";
CatalogDoorOrWindow["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.DoorOrWindow","com.eteks.sweethome3d.model.PieceOfFurniture"];



