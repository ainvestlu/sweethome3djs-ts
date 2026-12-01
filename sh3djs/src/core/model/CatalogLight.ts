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
    public static readonly __class: string = "com.eteks.sweethome3d.model.CatalogLight";

    /** The Java interfaces, read by JSweet-style interface tests (set below the class, where the signature audit reads it). */
    public static __interfaces: string[];

    /** No light source (CL:31). */
    private static readonly EMPTY_LIGHT_SOURCES: LightSource[] = [];

    /** No material name (CL:32). */
    private static readonly EMPTY_LIGHT_SOURCE_MATERIAL_NAMES: string[] = [];

    // The fields, in the order the constructor sets them (the keys the page's recorder sends, tests/unit/core/recorder-keys.test.mjs)
    private readonly lightSources: LightSource[];

    private readonly lightSourceMaterialNames: Array<string | null>;

    /**
     * Creates an unmodifiable catalog light of the default catalog, with no property nor material name.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String)
     */
    public constructor(...args: CatalogLight.BackFaceArguments);
    /**
     * Creates an unmodifiable catalog light of the default catalog, with no material name.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String,float[][],boolean,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogLight.BackFacePropertiesArguments);
    /**
     * Creates an unmodifiable catalog light of the default catalog, with no license nor content.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String[],java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map)
     */
    public constructor(...args: CatalogLight.ModelFlagsPropertiesArguments);
    /**
     * Creates an unmodifiable catalog light of the default catalog.
     * @java CatalogLight(java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String,java.lang.String[],java.lang.Long,java.lang.Float,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,com.eteks.sweethome3d.model.Content,float,float,float,float,float,boolean,com.eteks.sweethome3d.model.LightSource[],java.lang.String[],java.lang.String,float[][],int,java.lang.Long,java.lang.String,boolean,boolean,boolean,boolean,java.math.BigDecimal,java.math.BigDecimal,java.lang.String,java.util.Map,java.util.Map)
     */
    public constructor(...args: CatalogLight.ContentsArguments);
    public constructor(...args: CatalogLight.Arguments) {
        // super(...) in each branch (docs/AUDIT.md, form 2): every Java chain ends in the 33-argument constructor (CL:522-545), which
        // calls the 31-argument CatalogPieceOfFurniture one (CPF:612). TypeScript narrows the union of the shapes by the number of
        // arguments (docs/AUDIT.md, "A rest parameter and its type guards"). The fields are set in the order of their declarations.
        if (args.length === 29) {
            // CL:355-367: no property (CL:363-366), no material name and backFaceShown ? SHOW_BACK_FACE : 0 (CL:417-421), no license
            // nor content (CL:473-477)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, lightSources, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator,
                resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0,
                modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null,
                null);
            this.lightSources = CatalogLight.copyOf(lightSources, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES;
        } else if (args.length === 30) {
            // CL:408-422: no material name and backFaceShown ? SHOW_BACK_FACE : 0 (CL:417-421), no license nor content (CL:473-477)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, lightSources, staircaseCutOutShape, modelRotation, backFaceShown, modelSize, creator,
                resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0,
                modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
                properties, null);
            this.lightSources = CatalogLight.copyOf(lightSources, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES;
        } else if (args.length === 31) {
            // CL:464-478: no license nor content (CL:473-477)
            const [id, name, description, information, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, lightSources, lightSourceMaterialNames, staircaseCutOutShape, modelRotation, modelFlags,
                modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency,
                properties] = args;
            super(id, name, description, information, null, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation,
                dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable,
                texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, null);
            this.lightSources = CatalogLight.copyOf(lightSources, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.copyOf(lightSourceMaterialNames, CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES);
        } else {
            // CL:522-545
            const [id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, movable, lightSources, lightSourceMaterialNames, staircaseCutOutShape, modelRotation,
                modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage,
                currency, properties, contents] = args;
            super(id, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height,
                elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable,
                deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, properties, contents);
            this.lightSources = CatalogLight.copyOf(lightSources, CatalogLight.EMPTY_LIGHT_SOURCES);
            this.lightSourceMaterialNames = CatalogLight.copyOf(lightSourceMaterialNames, CatalogLight.EMPTY_LIGHT_SOURCE_MATERIAL_NAMES);
        }
    }

    /** Returns a copy of the given array, or the shared empty one for a null or empty array (CL:538-543). */
    private static copyOf<T>(array: T[] | null, empty: T[]): T[] {
        return array != null && array.length > 0 ? array.slice(0) : empty;
    }

    /**
     * Returns a copy of the sources managed by this light. Each light source point is a percentage of the width, the depth and the
     * height of this light, with the abscissa origin at the left side of the piece, the ordinate origin at the front side of the
     * piece and the elevation origin at the bottom side of the piece.
     */
    public getLightSources(): LightSource[] {
        if (this.lightSources.length === 0) {
            return this.lightSources;
        } else {
            return this.lightSources.slice(0);
        }
    }

    /** Returns a copy of the material names of the light sources in the 3D model managed by this light. */
    public getLightSourceMaterialNames(): Array<string | null> {
        if (this.lightSourceMaterialNames.length === 0) {
            return this.lightSourceMaterialNames;
        } else {
            return this.lightSourceMaterialNames.slice(0);
        }
    }
}
CatalogLight["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Light"];

namespace CatalogLight {
    // The arguments of each Java constructor, in the order of the overload signatures (each tuple is the parameter list of its
    // overload): the implementation takes their union, and TypeScript narrows it by their number

    /** CL:355. */
    export type BackFaceArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null, planIcon: Content | null,
        model: Content | null, width: number, depth: number, height: number, elevation: number, dropOnTopElevation: number,
        movable: boolean, lightSources: LightSource[] | null, staircaseCutOutShape: string | null, modelRotation: number[][] | null,
        backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean, deformable: boolean,
        texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null];

    /** CL:408. */
    export type BackFacePropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, lightSources: LightSource[] | null, staircaseCutOutShape: string | null,
        modelRotation: number[][] | null, backFaceShown: boolean, modelSize: number | null, creator: string | null, resizable: boolean,
        deformable: boolean, texturable: boolean, horizontallyRotatable: boolean, price: Big | null, valueAddedTaxPercentage: Big | null,
        currency: string | null, properties: { [name: string]: string } | null];

    /** CL:464. */
    export type ModelFlagsPropertiesArguments = [id: string | null, name: string | null, description: string | null,
        information: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, lightSources: LightSource[] | null, lightSourceMaterialNames: Array<string | null> | null,
        staircaseCutOutShape: string | null, modelRotation: number[][] | null, modelFlags: number, modelSize: number | null,
        creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean,
        price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null];

    /** CL:522, the constructor the page's catalogue reader and HomeXMLHandler call. */
    export type ContentsArguments = [id: string | null, name: string | null, description: string | null, information: string | null,
        license: string | null, tags: string[] | null, creationDate: number | null, grade: number | null, icon: Content | null,
        planIcon: Content | null, model: Content | null, width: number, depth: number, height: number, elevation: number,
        dropOnTopElevation: number, movable: boolean, lightSources: LightSource[] | null, lightSourceMaterialNames: Array<string | null> | null,
        staircaseCutOutShape: string | null, modelRotation: number[][] | null, modelFlags: number, modelSize: number | null,
        creator: string | null, resizable: boolean, deformable: boolean, texturable: boolean, horizontallyRotatable: boolean,
        price: Big | null, valueAddedTaxPercentage: Big | null, currency: string | null, properties: { [name: string]: string } | null,
        contents: { [name: string]: Content } | null];

    /** The arguments of any of the constructors. */
    export type Arguments = BackFaceArguments | BackFacePropertiesArguments | ModelFlagsPropertiesArguments | ContentsArguments;
}
