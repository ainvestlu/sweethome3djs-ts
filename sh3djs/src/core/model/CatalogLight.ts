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
    /** No light source (CL:31). */
    static EMPTY_LIGHT_SOURCES: LightSource[] = [];

    /** No material name (CL:32). */
    static EMPTY_LIGHT_SOURCE_MATERIAL_NAMES: string[] = [];

    /*private*/ lightSources: LightSource[];

    /*private*/ lightSourceMaterialNames: string[];

    /**
     * Creates an unmodifiable catalog light of the default catalog, with no property nor material name.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null, tags: string[] | null,
                       creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null, model: Content | null,
                       width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number, movable: boolean,
                       lightSources: LightSource[] | null, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
                       backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
                       texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
                       currency: string | null);
    /**
     * Creates an unmodifiable catalog light of the default catalog, with no material name.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null, tags: string[] | null,
                       creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null, model: Content | null,
                       width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number, movable: boolean,
                       lightSources: LightSource[] | null, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
                       backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
                       texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
                       currency: string | null, properties: { [name: string]: string } | null);
    /**
     * Creates an unmodifiable catalog light of the default catalog, with no license nor content.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String[],java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null, tags: string[] | null,
                       creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null, model: Content | null,
                       width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number, movable: boolean,
                       lightSources: LightSource[] | null, lightSourceMaterialNames: string[] | null, staircaseCutOutShape: string | null,
                       modelRotation: number[][] | null, modelFlags: number, modelSize: number | null, creator: string | null,
                       resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null,
                       valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null);
    /**
     * Creates an unmodifiable catalog light of the default catalog.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String[],java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map)
     */
    public constructor(id: string | null, name: string | null, description: string | null, information: string | null, license: string | null,
                       tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null,
                       model: Content | null, width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number,
                       movable: boolean, lightSources: LightSource[] | null, lightSourceMaterialNames: string[] | null,
                       staircaseCutOutShape: string | null, modelRotation: number[][] | null, modelFlags: number, modelSize: number | null,
                       creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean,
                       price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null,
                       properties: { [name: string]: string } | null, contents: { [name: string]: Content } | null);
    public constructor(arg0?: any, arg1?: any, arg2?: any, arg3?: any, arg4?: any, arg5?: any, arg6?: any, arg7?: any, arg8?: any,
                       arg9?: any, arg10?: any, arg11?: any, arg12?: any, arg13?: any, arg14?: any, arg15?: any, arg16?: any, arg17?: any,
                       arg18?: any, arg19?: any, arg20?: any, arg21?: any, arg22?: any, arg23?: any, arg24?: any, arg25?: any, arg26?: any,
                       arg27?: any, arg28?: any, arg29?: any, arg30?: any, arg31?: any, arg32?: any) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 33-argument constructor (CL:522-545), which
        // calls the 31-argument CatalogPieceOfFurniture one (CPF:612). The parameters are named by their position: each branch is one
        // of the shapes above, which names them.
        if (arguments.length === 29) {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, lightSources, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator,
            // resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency), CL:355-367: no
            // property (CL:363-366), no material name and backFaceShown ? SHOW_BACK_FACE : 0 (CL:417-421), no license nor content
            // (CL:473-477)
            super(arg0, arg1, arg2, arg3, null, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg17, arg18,
                arg19 ? PieceOfFurniture.SHOW_BACK_FACE : 0, arg20, arg21, arg22, arg23, arg24, arg25, arg26, arg27, arg28, null, null);
            this.lightSources = CatalogLight.copyOf(arg16, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES;
        } else if (arguments.length === 30) {
            // (the 29 arguments above, properties), CL:408-422: no material name and backFaceShown ? SHOW_BACK_FACE : 0 (CL:417-421), no
            // license nor content (CL:473-477)
            super(arg0, arg1, arg2, arg3, null, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg17, arg18,
                arg19 ? PieceOfFurniture.SHOW_BACK_FACE : 0, arg20, arg21, arg22, arg23, arg24, arg25, arg26, arg27, arg28, arg29, null);
            this.lightSources = CatalogLight.copyOf(arg16, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES;
        } else if (arguments.length === 31) {
            // (id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
            // dropOnTopElevation, movable, lightSources, lightSourceMaterialNames, staircaseCutOutShape, modelRotation, modelFlags,
            // modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
            // properties), CL:464-478: no license nor content (CL:473-477)
            super(arg0, arg1, arg2, arg3, null, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg18, arg19,
                arg20, arg21, arg22, arg23, arg24, arg25, arg26, arg27, arg28, arg29, arg30, null);
            this.lightSources = CatalogLight.copyOf(arg16, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.copyOf(arg17, CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES);
        } else {
            // (id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
            // elevation, dropOnTopElevation, movable, lightSources, lightSourceMaterialNames, staircaseCutOutShape, modelRotation,
            // modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
            // currency, properties, contents), CL:522-545
            super(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg16, arg19, arg20,
                arg21, arg22, arg23, arg24, arg25, arg26, arg27, arg28, arg29, arg30, arg31, arg32);
            this.lightSources = CatalogLight.copyOf(arg17, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.copyOf(arg18, CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES);
        }
    }

    /** Returns a copy of the given array, or the shared empty one for a null or empty array (CL:538-543). */
    private static copyOf<T>(array: T[] | null, empty: T[]): T[] {
        return array != null && array.length > 0 ? array.slice(0) : empty;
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
            return this.lightSources.slice(0);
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
            return this.lightSourceMaterialNames.slice(0);
        }
    }
}
CatalogLight["__class"] = "com.eteks.sweethome3d.model.CatalogLight";
CatalogLight["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Light"];



