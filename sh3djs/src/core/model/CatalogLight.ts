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
 * Creates a catalog light of the default catalog.
 * @param {string} id    the id of the new light, or <code>null</code>
 * @param {string} name  the name of the new light
 * @param {string} description the description of the new light
 * @param {string} information additional information associated to the new light
 * @param {string} license license of the new light
 * @param {java.lang.String[]} tags tags associated to the new light
 * @param {number} creationDate creation date of the new light in milliseconds since the epoch
 * @param {number} grade grade of the new light or <code>null</code>
 * @param {Object} icon content of the icon of the new light
 * @param {Object} planIcon content of the icon of the new piece displayed in plan
 * @param {Object} model content of the 3D model of the new light
 * @param {number} width  the width in centimeters of the new light
 * @param {number} depth  the depth in centimeters of the new light
 * @param {number} height  the height in centimeters of the new light
 * @param {number} dropOnTopElevation a percentage of the height at which should be placed
 * an object dropped on the new piece
 * @param {number} elevation  the elevation in centimeters of the new light
 * @param {boolean} movable if <code>true</code>, the new light is movable
 * @param {com.eteks.sweethome3d.model.LightSource[]} lightSources the light sources of the new light
 * @param {java.lang.String[]} lightSourceMaterialNames the material names of the light source in the 3D model of the new light
 * @param {string} staircaseCutOutShape the shape used to cut out upper levels when they intersect
 * with the piece like a staircase
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the light model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the new light
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the new light may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the new piece may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture
 * @param {boolean} horizontallyRotatable if <code>false</code> this piece
 * should not rotate around an horizontal axis
 * @param {Big} price the price of the new light, or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the new light or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @extends CatalogPieceOfFurniture
 * @author Emmanuel Puybaret
 */
class CatalogLight extends CatalogPieceOfFurniture implements Light {
    static EMPTY_LIGHT_SOURCES: LightSource[]; public static EMPTY_LIGHT_SOURCES_$LI$(): LightSource[] { if (CatalogLight.EMPTY_LIGHT_SOURCES == null) { CatalogLight.EMPTY_LIGHT_SOURCES = []; }  return CatalogLight.EMPTY_LIGHT_SOURCES; }

    static EMPTY_LIGHT_SOURCE_MATERIAL_NAMES: string[]; public static EMPTY_LIGHT_SOURCE_MATERIAL_NAMES_$LI$(): string[] { if (CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES == null) { CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES = []; }  return CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES; }

    /*private*/ lightSources: LightSource[];

    /*private*/ lightSourceMaterialNames: string[];

    public constructor(id?: any, name?: any, description?: any, information?: any, license?: any, tags?: any, creationDate?: any, grade?: any, icon?: any, planIcon?: any, model?: any, width?: any, depth?: any, height?: any, elevation?: any, dropOnTopElevation?: any, movable?: any, lightSources?: any, lightSourceMaterialNames?: any, staircaseCutOutShape?: any, modelRotation?: any, modelFlags?: any, modelSize?: any, creator?: any, resizable?: any, deformable?: any, texturable?: any, horizontallyRotatable?: any, price?: any, valueAddedTaxPercentage?: any, currency?: any, properties?: any, contents?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((typeof license === 'string') || license === null) && ((tags != null && tags instanceof <any>Array && (tags.length == 0 || tags[0] == null ||(typeof tags[0] === 'string'))) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((model != null && (model.constructor != null && model.constructor["__interfaces"] != null && model.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'number') || dropOnTopElevation === null) && ((typeof movable === 'boolean') || movable === null) && ((lightSources != null && lightSources instanceof <any>Array && (lightSources.length == 0 || lightSources[0] == null ||(lightSources[0] != null && lightSources[0] instanceof <any>LightSource))) || lightSources === null) && ((lightSourceMaterialNames != null && lightSourceMaterialNames instanceof <any>Array && (lightSourceMaterialNames.length == 0 || lightSourceMaterialNames[0] == null ||(typeof lightSourceMaterialNames[0] === 'string'))) || lightSourceMaterialNames === null) && ((typeof staircaseCutOutShape === 'string') || staircaseCutOutShape === null) && ((modelRotation != null && modelRotation instanceof <any>Array && (modelRotation.length == 0 || modelRotation[0] == null ||modelRotation[0] instanceof Array)) || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'number') || modelSize === null) && ((typeof creator === 'string') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((typeof texturable === 'boolean') || texturable === null) && ((typeof horizontallyRotatable === 'boolean') || horizontallyRotatable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((valueAddedTaxPercentage != null && valueAddedTaxPercentage instanceof <any>Big) || valueAddedTaxPercentage === null) && ((typeof currency === 'string') || currency === null) && ((properties != null && (properties instanceof Object)) || properties === null) && ((contents != null && (contents instanceof Object)) || contents === null)) {
            let __args = arguments;
            super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            this.lightSources = lightSources != null && lightSources.length > 0 ? /* clone */lightSources.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCES_$LI$();
            this.lightSourceMaterialNames = lightSourceMaterialNames != null && lightSourceMaterialNames.length > 0 ? /* clone */lightSourceMaterialNames.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES_$LI$();
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((movable != null && movable instanceof <any>Array && (movable.length == 0 || movable[0] == null ||(movable[0] != null && movable[0] instanceof <any>LightSource))) || movable === null) && ((lightSources != null && lightSources instanceof <any>Array && (lightSources.length == 0 || lightSources[0] == null ||(typeof lightSources[0] === 'string'))) || lightSources === null) && ((typeof lightSourceMaterialNames === 'string') || lightSourceMaterialNames === null) && ((staircaseCutOutShape != null && staircaseCutOutShape instanceof <any>Array && (staircaseCutOutShape.length == 0 || staircaseCutOutShape[0] == null ||staircaseCutOutShape[0] instanceof Array)) || staircaseCutOutShape === null) && ((typeof modelRotation === 'number') || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'string') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((typeof texturable === 'boolean') || texturable === null) && ((horizontallyRotatable != null && horizontallyRotatable instanceof <any>Big) || horizontallyRotatable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((typeof valueAddedTaxPercentage === 'string') || valueAddedTaxPercentage === null) && ((currency != null && (currency instanceof Object)) || currency === null) && properties === undefined && contents === undefined) {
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
            let lightSources: any = __args[16];
            let lightSourceMaterialNames: any = __args[17];
            let staircaseCutOutShape: any = __args[18];
            let modelRotation: any = __args[19];
            let modelFlags: any = __args[20];
            let modelSize: any = __args[21];
            let creator: any = __args[22];
            let resizable: any = __args[23];
            let deformable: any = __args[24];
            let texturable: any = __args[25];
            let horizontallyRotatable: any = __args[26];
            let price: any = __args[27];
            let valueAddedTaxPercentage: any = __args[28];
            let currency: any = __args[29];
            let properties: any = __args[30];
            {
                let __args = arguments;
                let license: any = null;
                let contents: any = null;
                super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                this.lightSources = lightSources != null && lightSources.length > 0 ? /* clone */lightSources.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCES_$LI$();
                this.lightSourceMaterialNames = lightSourceMaterialNames != null && lightSourceMaterialNames.length > 0 ? /* clone */lightSourceMaterialNames.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES_$LI$();
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((movable != null && movable instanceof <any>Array && (movable.length == 0 || movable[0] == null ||(movable[0] != null && movable[0] instanceof <any>LightSource))) || movable === null) && ((typeof lightSources === 'string') || lightSources === null) && ((lightSourceMaterialNames != null && lightSourceMaterialNames instanceof <any>Array && (lightSourceMaterialNames.length == 0 || lightSourceMaterialNames[0] == null ||lightSourceMaterialNames[0] instanceof Array)) || lightSourceMaterialNames === null) && ((typeof staircaseCutOutShape === 'boolean') || staircaseCutOutShape === null) && ((typeof modelRotation === 'number') || modelRotation === null) && ((typeof modelFlags === 'string') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((horizontallyRotatable != null && horizontallyRotatable instanceof <any>Big) || horizontallyRotatable === null) && ((typeof price === 'string') || price === null) && ((valueAddedTaxPercentage != null && (valueAddedTaxPercentage instanceof Object)) || valueAddedTaxPercentage === null) && currency === undefined && properties === undefined && contents === undefined) {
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
            let lightSources: any = __args[16];
            let staircaseCutOutShape: any = __args[17];
            let modelRotation: any = __args[18];
            let backFaceShown: any = __args[19];
            let modelSize: any = __args[20];
            let creator: any = __args[21];
            let resizable: any = __args[22];
            let deformable: any = __args[23];
            let texturable: any = __args[24];
            let horizontallyRotatable: any = __args[25];
            let price: any = __args[26];
            let valueAddedTaxPercentage: any = __args[27];
            let currency: any = __args[28];
            let properties: any = __args[29];
            {
                let __args = arguments;
                let lightSourceMaterialNames: any = null;
                let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                {
                    let __args = arguments;
                    let license: any = null;
                    let contents: any = null;
                    super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
                    if (this.lightSources === undefined) { this.lightSources = null; } 
                    if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                    this.lightSources = lightSources != null && lightSources.length > 0 ? /* clone */lightSources.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCES_$LI$();
                    this.lightSourceMaterialNames = lightSourceMaterialNames != null && lightSourceMaterialNames.length > 0 ? /* clone */lightSourceMaterialNames.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES_$LI$();
                }
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((movable != null && movable instanceof <any>Array && (movable.length == 0 || movable[0] == null ||(movable[0] != null && movable[0] instanceof <any>LightSource))) || movable === null) && ((typeof lightSources === 'string') || lightSources === null) && ((lightSourceMaterialNames != null && lightSourceMaterialNames instanceof <any>Array && (lightSourceMaterialNames.length == 0 || lightSourceMaterialNames[0] == null ||lightSourceMaterialNames[0] instanceof Array)) || lightSourceMaterialNames === null) && ((typeof staircaseCutOutShape === 'boolean') || staircaseCutOutShape === null) && ((typeof modelRotation === 'number') || modelRotation === null) && ((typeof modelFlags === 'string') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((horizontallyRotatable != null && horizontallyRotatable instanceof <any>Big) || horizontallyRotatable === null) && ((typeof price === 'string') || price === null) && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined) {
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
            let lightSources: any = __args[16];
            let staircaseCutOutShape: any = __args[17];
            let modelRotation: any = __args[18];
            let backFaceShown: any = __args[19];
            let modelSize: any = __args[20];
            let creator: any = __args[21];
            let resizable: any = __args[22];
            let deformable: any = __args[23];
            let texturable: any = __args[24];
            let horizontallyRotatable: any = __args[25];
            let price: any = __args[26];
            let valueAddedTaxPercentage: any = __args[27];
            let currency: any = __args[28];
            {
                let __args = arguments;
                let properties: any = null;
                {
                    let __args = arguments;
                    let lightSourceMaterialNames: any = null;
                    let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                    {
                        let __args = arguments;
                        let license: any = null;
                        let contents: any = null;
                        super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
                        if (this.lightSources === undefined) { this.lightSources = null; } 
                        if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                        this.lightSources = lightSources != null && lightSources.length > 0 ? /* clone */lightSources.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCES_$LI$();
                        this.lightSourceMaterialNames = lightSourceMaterialNames != null && lightSourceMaterialNames.length > 0 ? /* clone */lightSourceMaterialNames.slice(0) : CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES_$LI$();
                    }
                    if (this.lightSources === undefined) { this.lightSources = null; } 
                    if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
                }
                if (this.lightSources === undefined) { this.lightSources = null; } 
                if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
            }
            if (this.lightSources === undefined) { this.lightSources = null; } 
            if (this.lightSourceMaterialNames === undefined) { this.lightSourceMaterialNames = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the sources managed by this light. Each light source point
     * is a percentage of the width, the depth and the height of this light,
     * with the abscissa origin at the left side of the piece,
     * the ordinate origin at the front side of the piece
     * and the elevation origin at the bottom side of the piece.
     * @return {com.eteks.sweethome3d.model.LightSource[]} a copy of light sources array.
     */
    public getLightSources(): LightSource[] {
        if (this.lightSources.length === 0){
            return this.lightSources;
        } else {
            return /* clone */this.lightSources.slice(0);
        }
    }

    /**
     * Returns the material names of the light sources in the 3D model managed by this light.
     * @return {java.lang.String[]} a copy of light source material names array.
     */
    public getLightSourceMaterialNames(): string[] {
        if (this.lightSourceMaterialNames.length === 0){
            return this.lightSourceMaterialNames;
        } else {
            return /* clone */this.lightSourceMaterialNames.slice(0);
        }
    }
}
CatalogLight["__class"] = "com.eteks.sweethome3d.model.CatalogLight";
CatalogLight["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Light"];



