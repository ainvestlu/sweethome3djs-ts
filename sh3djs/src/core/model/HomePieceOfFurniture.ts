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
 * Creates a home piece of furniture from an existing piece.
 * @param {string} id    the ID of the piece
 * @param {Object} piece the piece from which data are copied
 * @param {java.lang.String[]} copiedProperties the names of the additional properties which should be copied from the existing piece
 * or <code>null</code> if all properties should be copied.
 * @class
 * @extends HomeObject
 * @author Emmanuel Puybaret
 */
class HomePieceOfFurniture extends HomeObject implements PieceOfFurniture, Selectable, Elevatable {
    static __static_initialized: boolean = false;
    static __static_initialize() { if (!HomePieceOfFurniture.__static_initialized) { HomePieceOfFurniture.__static_initialized = true; HomePieceOfFurniture.__static_initializer_0(); } }

    static TWICE_PI: number; public static TWICE_PI_$LI$(): number { HomePieceOfFurniture.__static_initialize(); if (HomePieceOfFurniture.TWICE_PI == null) { HomePieceOfFurniture.TWICE_PI = 2 * Math.PI; }  return HomePieceOfFurniture.TWICE_PI; }

    static STRAIGHT_WALL_ANGLE_MARGIN: number; public static STRAIGHT_WALL_ANGLE_MARGIN_$LI$(): number { HomePieceOfFurniture.__static_initialize(); if (HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN == null) { HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN = /* toRadians */(x => x * Math.PI / 180)(1); }  return HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN; }

    static ROUND_WALL_ANGLE_MARGIN: number; public static ROUND_WALL_ANGLE_MARGIN_$LI$(): number { HomePieceOfFurniture.__static_initialize(); if (HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN == null) { HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN = /* toRadians */(x => x * Math.PI / 180)(10); }  return HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN; }

    static EMPTY_PROPERTY_ARRAY: string[]; public static EMPTY_PROPERTY_ARRAY_$LI$(): string[] { HomePieceOfFurniture.__static_initialize(); if (HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY == null) { HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY = []; }  return HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY; }

    static SORTABLE_PROPERTY_COMPARATORS: any; public static SORTABLE_PROPERTY_COMPARATORS_$LI$(): any { HomePieceOfFurniture.__static_initialize();  return HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS; }

    static  __static_initializer_0() {
        const collator: any = /* getInstance */{ compare: (o1, o2) => o1.toString().localeCompare(o2.toString()), equals: (o1, o2) => o1.toString().localeCompare(o2.toString()) === 0 };
        HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS = <any>({});
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "CATALOG_ID", new HomePieceOfFurniture.HomePieceOfFurniture$0(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "NAME", new HomePieceOfFurniture.HomePieceOfFurniture$1(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "DESCRIPTION", new HomePieceOfFurniture.HomePieceOfFurniture$2(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "CREATOR", new HomePieceOfFurniture.HomePieceOfFurniture$3(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "LICENSE", new HomePieceOfFurniture.HomePieceOfFurniture$4(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "WIDTH", new HomePieceOfFurniture.HomePieceOfFurniture$5());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "HEIGHT", new HomePieceOfFurniture.HomePieceOfFurniture$6());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "DEPTH", new HomePieceOfFurniture.HomePieceOfFurniture$7());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "MOVABLE", new HomePieceOfFurniture.HomePieceOfFurniture$8());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "DOOR_OR_WINDOW", new HomePieceOfFurniture.HomePieceOfFurniture$9());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "COLOR", new HomePieceOfFurniture.HomePieceOfFurniture$10());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "TEXTURE", new HomePieceOfFurniture.HomePieceOfFurniture$11(collator));
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "VISIBLE", new HomePieceOfFurniture.HomePieceOfFurniture$12());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "X", new HomePieceOfFurniture.HomePieceOfFurniture$13());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "Y", new HomePieceOfFurniture.HomePieceOfFurniture$14());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "ELEVATION", new HomePieceOfFurniture.HomePieceOfFurniture$15());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "ANGLE", new HomePieceOfFurniture.HomePieceOfFurniture$16());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "MODEL_SIZE", new HomePieceOfFurniture.HomePieceOfFurniture$17());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "LEVEL", new HomePieceOfFurniture.HomePieceOfFurniture$18());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "PRICE", new HomePieceOfFurniture.HomePieceOfFurniture$19());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "VALUE_ADDED_TAX_PERCENTAGE", new HomePieceOfFurniture.HomePieceOfFurniture$20());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "VALUE_ADDED_TAX", new HomePieceOfFurniture.HomePieceOfFurniture$21());
        /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), "PRICE_VALUE_ADDED_TAX_INCLUDED", new HomePieceOfFurniture.HomePieceOfFurniture$22());
    }

    static compare$float$float(value1: number, value2: number): number {
        return Float.compare(value1, value2);
    }

    static compare$boolean$boolean(value1: boolean, value2: boolean): number {
        return value1 === value2 ? 0 : (value1 ? -1 : 1);
    }

    public static compare$java_math_BigDecimal$java_math_BigDecimal(value1: Big, value2: Big): number {
        if (value1 === value2){
            return 0;
        } else if (value1 == null){
            return -1;
        } else if (value2 == null){
            return 1;
        } else {
            return /* compareTo */value1.cmp(value2);
        }
    }

    public static compare(value1?: any, value2?: any): number {
        if (((value1 != null && value1 instanceof <any>Big) || value1 === null) && ((value2 != null && value2 instanceof <any>Big) || value2 === null)) {
            return <any>HomePieceOfFurniture.compare$java_math_BigDecimal$java_math_BigDecimal(value1, value2);
        } else if (((value1 != null && value1 instanceof <any>Level) || value1 === null) && ((value2 != null && value2 instanceof <any>Level) || value2 === null)) {
            return <any>HomePieceOfFurniture.compare$com_eteks_sweethome3d_model_Level$com_eteks_sweethome3d_model_Level(value1, value2);
        } else if (((typeof value1 === 'number') || value1 === null) && ((typeof value2 === 'number') || value2 === null)) {
            return <any>HomePieceOfFurniture.compare$float$float(value1, value2);
        } else if (((typeof value1 === 'boolean') || value1 === null) && ((typeof value2 === 'boolean') || value2 === null)) {
            return <any>HomePieceOfFurniture.compare$boolean$boolean(value1, value2);
        } else throw new Error('invalid overload');
    }

    static compare$com_eteks_sweethome3d_model_Level$com_eteks_sweethome3d_model_Level(level1: Level, level2: Level): number {
        if (level1 === level2){
            return 0;
        } else if (level1 == null){
            return -1;
        } else if (level2 == null){
            return 1;
        } else {
            const elevationComparison: number = Float.compare(level1.getElevation(), level2.getElevation());
            if (elevationComparison !== 0){
                return elevationComparison;
            } else {
                return level1.getElevationIndex() - level2.getElevationIndex();
            }
        }
    }

    static getComparableModelSize(piece: HomePieceOfFurniture): number {
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            let biggestModelSize: number = null;
            {
                let array = (<HomeFurnitureGroup>piece).getFurniture();
                for(let index = 0; index < array.length; index++) {
                    let childPiece = array[index];
                    {
                        const modelSize: number = HomePieceOfFurniture.getComparableModelSize(childPiece);
                        if (modelSize != null && (biggestModelSize == null || /* longValue */biggestModelSize < /* longValue */modelSize)){
                            biggestModelSize = modelSize;
                        }
                    }
                }
            }
            return biggestModelSize;
        } else {
            return piece.modelSize;
        }
    }

    /*private*/ catalogId: string;

    /*private*/ name: string;

    /*private*/ nameVisible: boolean;

    /*private*/ nameXOffset: number;

    /*private*/ nameYOffset: number;

    /*private*/ nameStyle: TextStyle;

    /*private*/ nameAngle: number;

    /*private*/ description: string;

    /*private*/ information: string;

    /*private*/ creator: string;

    /*private*/ license: string;

    /*private*/ icon: Content;

    /*private*/ planIcon: Content;

    /*private*/ model: Content;

    /*private*/ modelSize: number;

    /*private*/ width: number;

    /*private*/ widthInPlan: number;

    /*private*/ depth: number;

    /*private*/ depthInPlan: number;

    /*private*/ height: number;

    /*private*/ heightInPlan: number;

    /*private*/ elevation: number;

    /*private*/ dropOnTopElevation: number;

    /*private*/ movable: boolean;

    /*private*/ doorOrWindow: boolean;

    /*private*/ modelMaterials: HomeMaterial[];

    /*private*/ color: number;

    /*private*/ texture: HomeTexture;

    /*private*/ shininess: number;

    /*private*/ modelRotation: number[][];

    /*private*/ modelFlags: number;

    /*private*/ modelCenteredAtOrigin: boolean;

    /*private*/ modelTransformations: Transformation[];

    /*private*/ staircaseCutOutShape: string;

    /*private*/ backFaceShown: boolean;

    /*private*/ resizable: boolean;

    /*private*/ deformable: boolean;

    /*private*/ texturable: boolean;

    /*private*/ horizontallyRotatable: boolean;

    /*private*/ price: Big;

    /*private*/ valueAddedTaxPercentage: Big;

    /*private*/ currency: string;

    /*private*/ visible: boolean;

    /*private*/ x: number;

    /*private*/ y: number;

    /*private*/ angle: number;

    /*private*/ pitch: number;

    /*private*/ roll: number;

    /*private*/ modelMirrored: boolean;

    /*private*/ level: Level;

    /*private*/ shapeCache: java.awt.Shape;

    public constructor(id?: any, piece?: any, copiedProperties?: any) {
        if (((typeof id === 'string') || id === null) && ((piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.PieceOfFurniture") >= 0)) || piece === null) && ((copiedProperties != null && copiedProperties instanceof <any>Array && (copiedProperties.length == 0 || copiedProperties[0] == null ||(typeof copiedProperties[0] === 'string'))) || copiedProperties === null)) {
            let __args = arguments;
            super(id);
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = false; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.roll === undefined) { this.roll = 0; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
            this.name = piece.getName();
            this.description = piece.getDescription();
            this.information = piece.getInformation();
            this.creator = piece.getCreator();
            this.license = piece.getLicense();
            this.icon = piece.getIcon();
            this.planIcon = piece.getPlanIcon();
            this.model = piece.getModel();
            this.modelSize = piece.getModelSize();
            this.width = piece.getWidth();
            this.depth = piece.getDepth();
            this.height = piece.getHeight();
            this.elevation = piece.getElevation();
            this.dropOnTopElevation = piece.getDropOnTopElevation();
            this.movable = piece.isMovable();
            this.doorOrWindow = piece.isDoorOrWindow();
            this.color = piece.getColor();
            this.modelRotation = piece.getModelRotation();
            this.staircaseCutOutShape = piece.getStaircaseCutOutShape();
            this.modelFlags = piece.getModelFlags();
            this.resizable = piece.isResizable();
            this.deformable = piece.isDeformable();
            this.texturable = piece.isTexturable();
            this.horizontallyRotatable = piece.isHorizontallyRotatable();
            this.price = piece.getPrice();
            this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
            this.currency = piece.getCurrency();
            if (piece != null && piece instanceof <any>HomePieceOfFurniture){
                const homePiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>piece;
                this.catalogId = homePiece.getCatalogId();
                this.nameVisible = homePiece.isNameVisible();
                this.nameXOffset = homePiece.getNameXOffset();
                this.nameYOffset = homePiece.getNameYOffset();
                this.nameAngle = homePiece.getNameAngle();
                this.nameStyle = homePiece.getNameStyle();
                this.visible = homePiece.isVisible();
                this.widthInPlan = homePiece.getWidthInPlan();
                this.depthInPlan = homePiece.getDepthInPlan();
                this.heightInPlan = homePiece.getHeightInPlan();
                this.modelCenteredAtOrigin = homePiece.isModelCenteredAtOrigin();
                this.modelTransformations = homePiece.getModelTransformations();
                this.angle = homePiece.getAngle();
                this.pitch = homePiece.getPitch();
                this.roll = homePiece.getRoll();
                this.x = homePiece.getX();
                this.y = homePiece.getY();
                this.modelMirrored = homePiece.isModelMirrored();
                this.texture = homePiece.getTexture();
                this.shininess = homePiece.getShininess();
                this.modelMaterials = homePiece.getModelMaterials();
                {
                    let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : homePiece.getPropertyNames();
                    for(let index = 0; index < array.length; index++) {
                        let property = array[index];
                        {
                            const value: any = homePiece.isContentProperty(property) ? homePiece.getContentProperty(property) : homePiece.getProperty(property);
                            if (value != null){
                                this.setProperty(property, value);
                            }
                        }
                    }
                }
            } else {
                if (piece != null && piece instanceof <any>CatalogPieceOfFurniture){
                    const catalogPiece: CatalogPieceOfFurniture = <CatalogPieceOfFurniture><any>piece;
                    this.catalogId = catalogPiece.getId();
                    {
                        let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : catalogPiece.getPropertyNames();
                        for(let index = 0; index < array.length; index++) {
                            let property = array[index];
                            {
                                const value: any = catalogPiece.isContentProperty(property) ? catalogPiece.getContentProperty(property) : catalogPiece.getProperty(property);
                                if (value != null){
                                    this.setProperty(property, value);
                                }
                            }
                        }
                    }
                }
                this.visible = true;
                this.widthInPlan = this.width;
                this.depthInPlan = this.depth;
                this.heightInPlan = this.height;
                this.modelCenteredAtOrigin = true;
                this.x = this.width / 2;
                this.y = this.depth / 2;
            }
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.PieceOfFurniture") >= 0)) || id === null) && ((piece != null && piece instanceof <any>Array && (piece.length == 0 || piece[0] == null ||(typeof piece[0] === 'string'))) || piece === null) && copiedProperties === undefined) {
            let __args = arguments;
            let piece: any = __args[0];
            let copiedProperties: any = __args[1];
            {
                let __args = arguments;
                let id: any = HomeObject.createId("pieceOfFurniture");
                super(id);
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.nameVisible === undefined) { this.nameVisible = false; } 
                if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
                if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
                if (this.nameStyle === undefined) { this.nameStyle = null; } 
                if (this.nameAngle === undefined) { this.nameAngle = 0; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                if (this.shininess === undefined) { this.shininess = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
                if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.visible === undefined) { this.visible = false; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.roll === undefined) { this.roll = 0; } 
                if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                this.name = piece.getName();
                this.description = piece.getDescription();
                this.information = piece.getInformation();
                this.creator = piece.getCreator();
                this.license = piece.getLicense();
                this.icon = piece.getIcon();
                this.planIcon = piece.getPlanIcon();
                this.model = piece.getModel();
                this.modelSize = piece.getModelSize();
                this.width = piece.getWidth();
                this.depth = piece.getDepth();
                this.height = piece.getHeight();
                this.elevation = piece.getElevation();
                this.dropOnTopElevation = piece.getDropOnTopElevation();
                this.movable = piece.isMovable();
                this.doorOrWindow = piece.isDoorOrWindow();
                this.color = piece.getColor();
                this.modelRotation = piece.getModelRotation();
                this.staircaseCutOutShape = piece.getStaircaseCutOutShape();
                this.modelFlags = piece.getModelFlags();
                this.resizable = piece.isResizable();
                this.deformable = piece.isDeformable();
                this.texturable = piece.isTexturable();
                this.horizontallyRotatable = piece.isHorizontallyRotatable();
                this.price = piece.getPrice();
                this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
                this.currency = piece.getCurrency();
                if (piece != null && piece instanceof <any>HomePieceOfFurniture){
                    const homePiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>piece;
                    this.catalogId = homePiece.getCatalogId();
                    this.nameVisible = homePiece.isNameVisible();
                    this.nameXOffset = homePiece.getNameXOffset();
                    this.nameYOffset = homePiece.getNameYOffset();
                    this.nameAngle = homePiece.getNameAngle();
                    this.nameStyle = homePiece.getNameStyle();
                    this.visible = homePiece.isVisible();
                    this.widthInPlan = homePiece.getWidthInPlan();
                    this.depthInPlan = homePiece.getDepthInPlan();
                    this.heightInPlan = homePiece.getHeightInPlan();
                    this.modelCenteredAtOrigin = homePiece.isModelCenteredAtOrigin();
                    this.modelTransformations = homePiece.getModelTransformations();
                    this.angle = homePiece.getAngle();
                    this.pitch = homePiece.getPitch();
                    this.roll = homePiece.getRoll();
                    this.x = homePiece.getX();
                    this.y = homePiece.getY();
                    this.modelMirrored = homePiece.isModelMirrored();
                    this.texture = homePiece.getTexture();
                    this.shininess = homePiece.getShininess();
                    this.modelMaterials = homePiece.getModelMaterials();
                    {
                        let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : homePiece.getPropertyNames();
                        for(let index = 0; index < array.length; index++) {
                            let property = array[index];
                            {
                                const value: any = homePiece.isContentProperty(property) ? homePiece.getContentProperty(property) : homePiece.getProperty(property);
                                if (value != null){
                                    this.setProperty(property, value);
                                }
                            }
                        }
                    }
                } else {
                    if (piece != null && piece instanceof <any>CatalogPieceOfFurniture){
                        const catalogPiece: CatalogPieceOfFurniture = <CatalogPieceOfFurniture><any>piece;
                        this.catalogId = catalogPiece.getId();
                        {
                            let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : catalogPiece.getPropertyNames();
                            for(let index = 0; index < array.length; index++) {
                                let property = array[index];
                                {
                                    const value: any = catalogPiece.isContentProperty(property) ? catalogPiece.getContentProperty(property) : catalogPiece.getProperty(property);
                                    if (value != null){
                                        this.setProperty(property, value);
                                    }
                                }
                            }
                        }
                    }
                    this.visible = true;
                    this.widthInPlan = this.width;
                    this.depthInPlan = this.depth;
                    this.heightInPlan = this.height;
                    this.modelCenteredAtOrigin = true;
                    this.x = this.width / 2;
                    this.y = this.depth / 2;
                }
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = false; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.roll === undefined) { this.roll = 0; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else if (((typeof id === 'string') || id === null) && ((piece != null && (piece.constructor != null && piece.constructor["__interfaces"] != null && piece.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.PieceOfFurniture") >= 0)) || piece === null) && copiedProperties === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                super(id);
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.nameVisible === undefined) { this.nameVisible = false; } 
                if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
                if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
                if (this.nameStyle === undefined) { this.nameStyle = null; } 
                if (this.nameAngle === undefined) { this.nameAngle = 0; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                if (this.shininess === undefined) { this.shininess = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
                if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.visible === undefined) { this.visible = false; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.roll === undefined) { this.roll = 0; } 
                if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
                this.name = piece.getName();
                this.description = piece.getDescription();
                this.information = piece.getInformation();
                this.creator = piece.getCreator();
                this.license = piece.getLicense();
                this.icon = piece.getIcon();
                this.planIcon = piece.getPlanIcon();
                this.model = piece.getModel();
                this.modelSize = piece.getModelSize();
                this.width = piece.getWidth();
                this.depth = piece.getDepth();
                this.height = piece.getHeight();
                this.elevation = piece.getElevation();
                this.dropOnTopElevation = piece.getDropOnTopElevation();
                this.movable = piece.isMovable();
                this.doorOrWindow = piece.isDoorOrWindow();
                this.color = piece.getColor();
                this.modelRotation = piece.getModelRotation();
                this.staircaseCutOutShape = piece.getStaircaseCutOutShape();
                this.modelFlags = piece.getModelFlags();
                this.resizable = piece.isResizable();
                this.deformable = piece.isDeformable();
                this.texturable = piece.isTexturable();
                this.horizontallyRotatable = piece.isHorizontallyRotatable();
                this.price = piece.getPrice();
                this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
                this.currency = piece.getCurrency();
                if (piece != null && piece instanceof <any>HomePieceOfFurniture){
                    const homePiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>piece;
                    this.catalogId = homePiece.getCatalogId();
                    this.nameVisible = homePiece.isNameVisible();
                    this.nameXOffset = homePiece.getNameXOffset();
                    this.nameYOffset = homePiece.getNameYOffset();
                    this.nameAngle = homePiece.getNameAngle();
                    this.nameStyle = homePiece.getNameStyle();
                    this.visible = homePiece.isVisible();
                    this.widthInPlan = homePiece.getWidthInPlan();
                    this.depthInPlan = homePiece.getDepthInPlan();
                    this.heightInPlan = homePiece.getHeightInPlan();
                    this.modelCenteredAtOrigin = homePiece.isModelCenteredAtOrigin();
                    this.modelTransformations = homePiece.getModelTransformations();
                    this.angle = homePiece.getAngle();
                    this.pitch = homePiece.getPitch();
                    this.roll = homePiece.getRoll();
                    this.x = homePiece.getX();
                    this.y = homePiece.getY();
                    this.modelMirrored = homePiece.isModelMirrored();
                    this.texture = homePiece.getTexture();
                    this.shininess = homePiece.getShininess();
                    this.modelMaterials = homePiece.getModelMaterials();
                    {
                        let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : homePiece.getPropertyNames();
                        for(let index = 0; index < array.length; index++) {
                            let property = array[index];
                            {
                                const value: any = homePiece.isContentProperty(property) ? homePiece.getContentProperty(property) : homePiece.getProperty(property);
                                if (value != null){
                                    this.setProperty(property, value);
                                }
                            }
                        }
                    }
                } else {
                    if (piece != null && piece instanceof <any>CatalogPieceOfFurniture){
                        const catalogPiece: CatalogPieceOfFurniture = <CatalogPieceOfFurniture><any>piece;
                        this.catalogId = catalogPiece.getId();
                        {
                            let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : catalogPiece.getPropertyNames();
                            for(let index = 0; index < array.length; index++) {
                                let property = array[index];
                                {
                                    const value: any = catalogPiece.isContentProperty(property) ? catalogPiece.getContentProperty(property) : catalogPiece.getProperty(property);
                                    if (value != null){
                                        this.setProperty(property, value);
                                    }
                                }
                            }
                        }
                    }
                    this.visible = true;
                    this.widthInPlan = this.width;
                    this.depthInPlan = this.depth;
                    this.heightInPlan = this.height;
                    this.modelCenteredAtOrigin = true;
                    this.x = this.width / 2;
                    this.y = this.depth / 2;
                }
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = false; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.roll === undefined) { this.roll = 0; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else if (((id != null && (id.constructor != null && id.constructor["__interfaces"] != null && id.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.PieceOfFurniture") >= 0)) || id === null) && piece === undefined && copiedProperties === undefined) {
            let __args = arguments;
            let piece: any = __args[0];
            {
                let __args = arguments;
                let copiedProperties: any = HomePieceOfFurniture.EMPTY_PROPERTY_ARRAY_$LI$();
                {
                    let __args = arguments;
                    let id: any = HomeObject.createId("pieceOfFurniture");
                    super(id);
                    if (this.catalogId === undefined) { this.catalogId = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.nameVisible === undefined) { this.nameVisible = false; } 
                    if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
                    if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
                    if (this.nameStyle === undefined) { this.nameStyle = null; } 
                    if (this.nameAngle === undefined) { this.nameAngle = 0; } 
                    if (this.description === undefined) { this.description = null; } 
                    if (this.information === undefined) { this.information = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.license === undefined) { this.license = null; } 
                    if (this.icon === undefined) { this.icon = null; } 
                    if (this.planIcon === undefined) { this.planIcon = null; } 
                    if (this.model === undefined) { this.model = null; } 
                    if (this.modelSize === undefined) { this.modelSize = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
                    if (this.depth === undefined) { this.depth = 0; } 
                    if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
                    if (this.elevation === undefined) { this.elevation = 0; } 
                    if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                    if (this.movable === undefined) { this.movable = false; } 
                    if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                    if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
                    if (this.color === undefined) { this.color = null; } 
                    if (this.texture === undefined) { this.texture = null; } 
                    if (this.shininess === undefined) { this.shininess = null; } 
                    if (this.modelRotation === undefined) { this.modelRotation = null; } 
                    if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                    if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
                    if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
                    if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                    if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                    if (this.resizable === undefined) { this.resizable = false; } 
                    if (this.deformable === undefined) { this.deformable = false; } 
                    if (this.texturable === undefined) { this.texturable = false; } 
                    if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                    if (this.price === undefined) { this.price = null; } 
                    if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                    if (this.currency === undefined) { this.currency = null; } 
                    if (this.visible === undefined) { this.visible = false; } 
                    if (this.x === undefined) { this.x = 0; } 
                    if (this.y === undefined) { this.y = 0; } 
                    if (this.angle === undefined) { this.angle = 0; } 
                    if (this.pitch === undefined) { this.pitch = 0; } 
                    if (this.roll === undefined) { this.roll = 0; } 
                    if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
                    if (this.level === undefined) { this.level = null; } 
                    if (this.shapeCache === undefined) { this.shapeCache = null; } 
                    this.name = piece.getName();
                    this.description = piece.getDescription();
                    this.information = piece.getInformation();
                    this.creator = piece.getCreator();
                    this.license = piece.getLicense();
                    this.icon = piece.getIcon();
                    this.planIcon = piece.getPlanIcon();
                    this.model = piece.getModel();
                    this.modelSize = piece.getModelSize();
                    this.width = piece.getWidth();
                    this.depth = piece.getDepth();
                    this.height = piece.getHeight();
                    this.elevation = piece.getElevation();
                    this.dropOnTopElevation = piece.getDropOnTopElevation();
                    this.movable = piece.isMovable();
                    this.doorOrWindow = piece.isDoorOrWindow();
                    this.color = piece.getColor();
                    this.modelRotation = piece.getModelRotation();
                    this.staircaseCutOutShape = piece.getStaircaseCutOutShape();
                    this.modelFlags = piece.getModelFlags();
                    this.resizable = piece.isResizable();
                    this.deformable = piece.isDeformable();
                    this.texturable = piece.isTexturable();
                    this.horizontallyRotatable = piece.isHorizontallyRotatable();
                    this.price = piece.getPrice();
                    this.valueAddedTaxPercentage = piece.getValueAddedTaxPercentage();
                    this.currency = piece.getCurrency();
                    if (piece != null && piece instanceof <any>HomePieceOfFurniture){
                        const homePiece: HomePieceOfFurniture = <HomePieceOfFurniture><any>piece;
                        this.catalogId = homePiece.getCatalogId();
                        this.nameVisible = homePiece.isNameVisible();
                        this.nameXOffset = homePiece.getNameXOffset();
                        this.nameYOffset = homePiece.getNameYOffset();
                        this.nameAngle = homePiece.getNameAngle();
                        this.nameStyle = homePiece.getNameStyle();
                        this.visible = homePiece.isVisible();
                        this.widthInPlan = homePiece.getWidthInPlan();
                        this.depthInPlan = homePiece.getDepthInPlan();
                        this.heightInPlan = homePiece.getHeightInPlan();
                        this.modelCenteredAtOrigin = homePiece.isModelCenteredAtOrigin();
                        this.modelTransformations = homePiece.getModelTransformations();
                        this.angle = homePiece.getAngle();
                        this.pitch = homePiece.getPitch();
                        this.roll = homePiece.getRoll();
                        this.x = homePiece.getX();
                        this.y = homePiece.getY();
                        this.modelMirrored = homePiece.isModelMirrored();
                        this.texture = homePiece.getTexture();
                        this.shininess = homePiece.getShininess();
                        this.modelMaterials = homePiece.getModelMaterials();
                        {
                            let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : homePiece.getPropertyNames();
                            for(let index = 0; index < array.length; index++) {
                                let property = array[index];
                                {
                                    const value: any = homePiece.isContentProperty(property) ? homePiece.getContentProperty(property) : homePiece.getProperty(property);
                                    if (value != null){
                                        this.setProperty(property, value);
                                    }
                                }
                            }
                        }
                    } else {
                        if (piece != null && piece instanceof <any>CatalogPieceOfFurniture){
                            const catalogPiece: CatalogPieceOfFurniture = <CatalogPieceOfFurniture><any>piece;
                            this.catalogId = catalogPiece.getId();
                            {
                                let array = copiedProperties != null ? /* asList */copiedProperties.slice(0) : catalogPiece.getPropertyNames();
                                for(let index = 0; index < array.length; index++) {
                                    let property = array[index];
                                    {
                                        const value: any = catalogPiece.isContentProperty(property) ? catalogPiece.getContentProperty(property) : catalogPiece.getProperty(property);
                                        if (value != null){
                                            this.setProperty(property, value);
                                        }
                                    }
                                }
                            }
                        }
                        this.visible = true;
                        this.widthInPlan = this.width;
                        this.depthInPlan = this.depth;
                        this.heightInPlan = this.height;
                        this.modelCenteredAtOrigin = true;
                        this.x = this.width / 2;
                        this.y = this.depth / 2;
                    }
                }
                if (this.catalogId === undefined) { this.catalogId = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.nameVisible === undefined) { this.nameVisible = false; } 
                if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
                if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
                if (this.nameStyle === undefined) { this.nameStyle = null; } 
                if (this.nameAngle === undefined) { this.nameAngle = 0; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.texture === undefined) { this.texture = null; } 
                if (this.shininess === undefined) { this.shininess = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
                if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.visible === undefined) { this.visible = false; } 
                if (this.x === undefined) { this.x = 0; } 
                if (this.y === undefined) { this.y = 0; } 
                if (this.angle === undefined) { this.angle = 0; } 
                if (this.pitch === undefined) { this.pitch = 0; } 
                if (this.roll === undefined) { this.roll = 0; } 
                if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
                if (this.level === undefined) { this.level = null; } 
                if (this.shapeCache === undefined) { this.shapeCache = null; } 
            }
            if (this.catalogId === undefined) { this.catalogId = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.nameVisible === undefined) { this.nameVisible = false; } 
            if (this.nameXOffset === undefined) { this.nameXOffset = 0; } 
            if (this.nameYOffset === undefined) { this.nameYOffset = 0; } 
            if (this.nameStyle === undefined) { this.nameStyle = null; } 
            if (this.nameAngle === undefined) { this.nameAngle = 0; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.widthInPlan === undefined) { this.widthInPlan = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.depthInPlan === undefined) { this.depthInPlan = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.heightInPlan === undefined) { this.heightInPlan = 0; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.modelMaterials === undefined) { this.modelMaterials = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.texture === undefined) { this.texture = null; } 
            if (this.shininess === undefined) { this.shininess = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelCenteredAtOrigin === undefined) { this.modelCenteredAtOrigin = false; } 
            if (this.modelTransformations === undefined) { this.modelTransformations = null; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.backFaceShown === undefined) { this.backFaceShown = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.visible === undefined) { this.visible = false; } 
            if (this.x === undefined) { this.x = 0; } 
            if (this.y === undefined) { this.y = 0; } 
            if (this.angle === undefined) { this.angle = 0; } 
            if (this.pitch === undefined) { this.pitch = 0; } 
            if (this.roll === undefined) { this.roll = 0; } 
            if (this.modelMirrored === undefined) { this.modelMirrored = false; } 
            if (this.level === undefined) { this.level = null; } 
            if (this.shapeCache === undefined) { this.shapeCache = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the catalog ID of this piece of furniture or <code>null</code> if it doesn't exist.
     * @return {string}
     */
    public getCatalogId(): string {
        return this.catalogId;
    }

    /**
     * Sets the catalog ID of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} catalogId
     */
    public setCatalogId(catalogId: string) {
        if (catalogId !== this.catalogId && (catalogId == null || !(catalogId === this.catalogId))){
            const oldCatalogId: string = this.catalogId;
            this.catalogId = catalogId;
            this.firePropertyChange(/* name */"CATALOG_ID", oldCatalogId, catalogId);
        }
    }

    /**
     * Returns the name of this piece of furniture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} name
     */
    public setName(name: string) {
        if (name !== this.name && (name == null || !(name === this.name))){
            const oldName: string = this.name;
            this.name = name;
            this.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns whether the name of this piece should be drawn or not.
     * @return {boolean}
     */
    public isNameVisible(): boolean {
        return this.nameVisible;
    }

    /**
     * Sets whether the name of this piece is visible or not. Once this piece of furniture
     * is updated, listeners added to this piece will receive a change notification.
     * @param {boolean} nameVisible
     */
    public setNameVisible(nameVisible: boolean) {
        if (nameVisible !== this.nameVisible){
            this.nameVisible = nameVisible;
            this.firePropertyChange(/* name */"NAME_VISIBLE", !nameVisible, nameVisible);
        }
    }

    /**
     * Returns the distance along x axis applied to piece abscissa to display piece name.
     * @return {number}
     */
    public getNameXOffset(): number {
        return this.nameXOffset;
    }

    /**
     * Sets the distance along x axis applied to piece abscissa to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} nameXOffset
     */
    public setNameXOffset(nameXOffset: number) {
        if (nameXOffset !== this.nameXOffset){
            const oldNameXOffset: number = this.nameXOffset;
            this.nameXOffset = nameXOffset;
            this.firePropertyChange(/* name */"NAME_X_OFFSET", oldNameXOffset, nameXOffset);
        }
    }

    /**
     * Returns the distance along y axis applied to piece ordinate
     * to display piece name.
     * @return {number}
     */
    public getNameYOffset(): number {
        return this.nameYOffset;
    }

    /**
     * Sets the distance along y axis applied to piece ordinate to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} nameYOffset
     */
    public setNameYOffset(nameYOffset: number) {
        if (nameYOffset !== this.nameYOffset){
            const oldNameYOffset: number = this.nameYOffset;
            this.nameYOffset = nameYOffset;
            this.firePropertyChange(/* name */"NAME_Y_OFFSET", oldNameYOffset, nameYOffset);
        }
    }

    /**
     * Returns the text style used to display piece name.
     * @return {TextStyle}
     */
    public getNameStyle(): TextStyle {
        return this.nameStyle;
    }

    /**
     * Sets the text style used to display piece name.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {TextStyle} nameStyle
     */
    public setNameStyle(nameStyle: TextStyle) {
        if (nameStyle !== this.nameStyle){
            const oldNameStyle: TextStyle = this.nameStyle;
            this.nameStyle = nameStyle;
            this.firePropertyChange(/* name */"NAME_STYLE", oldNameStyle, nameStyle);
        }
    }

    /**
     * Returns the angle in radians used to display the piece name.
     * @return {number}
     */
    public getNameAngle(): number {
        return this.nameAngle;
    }

    /**
     * Sets the angle in radians used to display the piece name. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} nameAngle
     */
    public setNameAngle(nameAngle: number) {
        nameAngle = <number>((nameAngle % HomePieceOfFurniture.TWICE_PI_$LI$() + HomePieceOfFurniture.TWICE_PI_$LI$()) % HomePieceOfFurniture.TWICE_PI_$LI$());
        if (nameAngle !== this.nameAngle){
            const oldNameAngle: number = this.nameAngle;
            this.nameAngle = nameAngle;
            this.firePropertyChange(/* name */"NAME_ANGLE", oldNameAngle, nameAngle);
        }
    }

    /**
     * Returns the description of this piece of furniture.
     * The returned value may be <code>null</code>.
     * @return {string}
     */
    public getDescription(): string {
        return this.description;
    }

    /**
     * Sets the description of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} description
     */
    public setDescription(description: string) {
        if (description !== this.description && (description == null || !(description === this.description))){
            const oldDescription: string = this.description;
            this.description = description;
            this.firePropertyChange(/* name */"DESCRIPTION", oldDescription, description);
        }
    }

    /**
     * Returns the additional information associated to this piece, or <code>null</code>.
     * @return {string}
     */
    public getInformation(): string {
        return this.information;
    }

    /**
     * Sets the additional information associated to this piece . Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} information
     */
    public setInformation(information: string) {
        if (information !== this.information && (information == null || !(information === this.information))){
            const oldInformation: string = this.information;
            this.information = information;
            this.firePropertyChange(/* name */"INFORMATION", oldInformation, information);
        }
    }

    /**
     * Returns the creator of this piece.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
    }

    /**
     * Sets the creator of this piece. Once this piece is updated, listeners added to this piece
     * will receive a change notification.
     * @param {string} creator
     */
    public setCreator(creator: string) {
        if (creator !== this.creator && (creator == null || !(creator === this.creator))){
            const oldCreator: string = this.creator;
            this.creator = creator;
            this.firePropertyChange(/* name */"CREATOR", oldCreator, creator);
        }
    }

    /**
     * Returns the license of this piece, or <code>null</code>.
     * @return {string}
     */
    public getLicense(): string {
        return this.license;
    }

    /**
     * Sets the the license of this piece . Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} license
     */
    public setLicense(license: string) {
        if (license !== this.license && (license == null || !(license === this.license))){
            const oldLicense: string = this.license;
            this.license = license;
            this.firePropertyChange(/* name */"LICENSE", oldLicense, license);
        }
    }

    /**
     * Returns the depth of this piece of furniture.
     * @return {number}
     */
    public getDepth(): number {
        return this.depth;
    }

    /**
     * Sets the depth of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     * @param {number} depth
     */
    public setDepth(depth: number) {
        if (this.isResizable()){
            if (depth !== this.depth){
                const oldDepth: number = this.depth;
                this.depth = depth;
                this.shapeCache = null;
                this.firePropertyChange(/* name */"DEPTH", oldDepth, depth);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t resizable");
        }
    }

    /**
     * Returns the depth of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * @return {number}
     */
    public getDepthInPlan(): number {
        return this.depthInPlan;
    }

    /**
     * Sets the depth of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * listeners added to this piece will receive a change notification.
     * @param {number} depthInPlan
     */
    public setDepthInPlan(depthInPlan: number) {
        if (depthInPlan !== this.depthInPlan){
            const oldDepth: number = this.depthInPlan;
            this.depthInPlan = depthInPlan;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"DEPTH_IN_PLAN", oldDepth, depthInPlan);
        }
    }

    /**
     * Returns the height of this piece of furniture.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Sets the height of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     * @param {number} height
     */
    public setHeight(height: number) {
        if (this.isResizable()){
            if (height !== this.height){
                const oldHeight: number = this.height;
                this.height = height;
                this.firePropertyChange(/* name */"HEIGHT", oldHeight, height);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t resizable");
        }
    }

    /**
     * Returns the height of this piece of furniture from the horizontal plan (after pitch or roll is applied to it).
     * @return {number}
     */
    public getHeightInPlan(): number {
        return this.heightInPlan;
    }

    /**
     * Sets the height of this piece of furniture from the horizontal plan (after pitch or roll is applied to it).
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} heightInPlan
     */
    public setHeightInPlan(heightInPlan: number) {
        if (heightInPlan !== this.heightInPlan){
            const oldHeight: number = this.heightInPlan;
            this.heightInPlan = heightInPlan;
            this.firePropertyChange(/* name */"HEIGHT_IN_PLAN", oldHeight, heightInPlan);
        }
    }

    /**
     * Returns the width of this piece of furniture.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Sets the width of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     * @param {number} width
     */
    public setWidth(width: number) {
        if (this.isResizable()){
            if (width !== this.width){
                const oldWidth: number = this.width;
                this.width = width;
                this.shapeCache = null;
                this.firePropertyChange(/* name */"WIDTH", oldWidth, width);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t resizable");
        }
    }

    /**
     * Returns the width of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * @return {number}
     */
    public getWidthInPlan(): number {
        return this.widthInPlan;
    }

    /**
     * Sets the width of this piece of furniture in the horizontal plan (after pitch or roll is applied to it).
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} widthInPlan
     */
    public setWidthInPlan(widthInPlan: number) {
        if (widthInPlan !== this.widthInPlan){
            const oldWidth: number = this.widthInPlan;
            this.widthInPlan = widthInPlan;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"WIDTH_IN_PLAN", oldWidth, widthInPlan);
        }
    }

    /**
     * Scales this piece of furniture with the given <code>scale</code>.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} scale
     */
    public scale(scale: number) {
        this.setWidth(this.getWidth() * scale);
        this.setDepth(this.getDepth() * scale);
        this.setHeight(this.getHeight() * scale);
    }

    /**
     * Returns the elevation of the bottom of this piece of furniture on its level.
     * @return {number}
     */
    public getElevation(): number {
        return this.elevation;
    }

    /**
     * Returns the elevation at which should be placed an object dropped on this piece.
     * @return {number} a percentage of the height of this piece. A negative value means that the piece
     * should be ignored when an object is dropped on it.
     */
    public getDropOnTopElevation(): number {
        return this.dropOnTopElevation;
    }

    /**
     * Returns the elevation of the bottom of this piece of furniture
     * from the ground according to the elevation of its level.
     * @return {number}
     */
    public getGroundElevation(): number {
        if (this.level != null){
            // a float sum, as Java's (defect 166)
            return Math.fround(this.elevation + this.level.getElevation());
        } else {
            return this.elevation;
        }
    }

    /**
     * Sets the elevation of this piece of furniture on its level. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} elevation
     */
    public setElevation(elevation: number) {
        if (elevation !== this.elevation){
            const oldElevation: number = this.elevation;
            this.elevation = elevation;
            this.firePropertyChange(/* name */"ELEVATION", oldElevation, elevation);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is movable.
     * @return {boolean}
     */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Sets whether this piece is movable or not.
     * @param {boolean} movable
     */
    public setMovable(movable: boolean) {
        if (movable !== this.movable){
            this.movable = movable;
            this.firePropertyChange(/* name */"MOVABLE", !movable, movable);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window.
     * As this method existed before {@linkplain HomeDoorOrWindow HomeDoorOrWindow} class,
     * you shouldn't rely on the value returned by this method to guess if a piece
     * is an instance of <code>DoorOrWindow</code> class.
     * @return {boolean}
     */
    public isDoorOrWindow(): boolean {
        return this.doorOrWindow;
    }

    /**
     * Returns the icon of this piece of furniture.
     * @return {Object}
     */
    public getIcon(): Content {
        return this.icon;
    }

    /**
     * Sets the icon of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {Object} icon
     */
    public setIcon(icon: Content) {
        if (icon !== this.icon && (icon == null || !/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(icon,this.icon)))){
            const oldIcon: Content = this.icon;
            this.icon = icon;
            this.firePropertyChange(/* name */"ICON", oldIcon, icon);
        }
    }

    /**
     * Returns the icon of this piece of furniture displayed in plan or <code>null</code>.
     * @return {Object}
     */
    public getPlanIcon(): Content {
        return this.planIcon;
    }

    /**
     * Sets the plan icon of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {Object} planIcon
     */
    public setPlanIcon(planIcon: Content) {
        if (planIcon !== this.planIcon && (planIcon == null || !/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(planIcon,this.planIcon)))){
            const oldPlanIcon: Content = this.planIcon;
            this.planIcon = planIcon;
            this.firePropertyChange(/* name */"PLAN_ICON", oldPlanIcon, planIcon);
        }
    }

    /**
     * Returns the 3D model of this piece of furniture.
     * @return {Object}
     */
    public getModel(): Content {
        return this.model;
    }

    /**
     * Sets the 3D model of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {Object} model
     */
    public setModel(model: Content) {
        if (model !== this.model && (model == null || !/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(model,this.model)))){
            const oldModel: Content = this.model;
            this.model = model;
            this.firePropertyChange(/* name */"MODEL", oldModel, model);
        }
    }

    /**
     * Returns the size of the 3D model of this piece of furniture.
     * @return {number}
     */
    public getModelSize(): number {
        return this.modelSize;
    }

    /**
     * Sets the size of the 3D model of this piece of furniture.
     * This method should be called only to update a piece created with an older version.
     * @param {number} modelSize
     */
    public setModelSize(modelSize: number) {
        this.modelSize = modelSize;
    }

    /**
     * Returns the materials applied to the 3D model of this piece of furniture.
     * @return {com.eteks.sweethome3d.model.HomeMaterial[]} the materials of the 3D model or <code>null</code>
     * if the individual materials of the 3D model are not modified.
     */
    public getModelMaterials(): HomeMaterial[] {
        if (this.modelMaterials != null){
            return /* clone */this.modelMaterials.slice(0);
        } else {
            return null;
        }
    }

    /**
     * Sets the materials of the 3D model of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {com.eteks.sweethome3d.model.HomeMaterial[]} modelMaterials the materials of the 3D model or <code>null</code> if they shouldn't be changed
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setModelMaterials(modelMaterials: HomeMaterial[]) {
        if (this.isTexturable()){
            if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(modelMaterials, this.modelMaterials)){
                const oldModelMaterials: HomeMaterial[] = this.modelMaterials;
                this.modelMaterials = modelMaterials != null ? /* clone */modelMaterials.slice(0) : null;
                this.firePropertyChange(/* name */"MODEL_MATERIALS", oldModelMaterials, modelMaterials);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t texturable");
        }
    }

    /**
     * Returns the color of this piece of furniture.
     * @return {number} the color of the piece as RGB code or <code>null</code> if piece color is unchanged.
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Sets the color of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} color the color of this piece of furniture or <code>null</code> if piece color is the default one
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setColor(color: number) {
        if (this.isTexturable()){
            if (color !== this.color && (color == null || !(color === this.color))){
                const oldColor: number = this.color;
                this.color = color;
                this.firePropertyChange(/* name */"COLOR", oldColor, color);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t texturable");
        }
    }

    /**
     * Returns the texture of this piece of furniture.
     * @return {HomeTexture} the texture of the piece or <code>null</code> if piece texture is unchanged.
     */
    public getTexture(): HomeTexture {
        return this.texture;
    }

    /**
     * Sets the texture of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {HomeTexture} texture the texture of this piece of furniture or <code>null</code> if piece texture is the default one
     * @throws IllegalStateException if this piece of furniture isn't texturable
     */
    public setTexture(texture: HomeTexture) {
        if (this.isTexturable()){
            if (texture !== this.texture && (texture == null || !texture.equals(this.texture))){
                const oldTexture: HomeTexture = this.texture;
                this.texture = texture;
                this.firePropertyChange(/* name */"TEXTURE", oldTexture, texture);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t texturable");
        }
    }

    /**
     * Returns the shininess of this piece of furniture.
     * @return {number} a value between 0 (matt) and 1 (very shiny) or <code>null</code> if piece shininess is unchanged.
     */
    public getShininess(): number {
        return this.shininess;
    }

    /**
     * Sets the shininess of this piece of furniture or <code>null</code> if piece shininess is unchanged.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't texturable
     * @param {number} shininess
     */
    public setShininess(shininess: number) {
        if (this.isTexturable()){
            if (shininess !== this.shininess && (shininess == null || !(shininess === this.shininess))){
                const oldShininess: number = this.shininess;
                this.shininess = shininess;
                this.firePropertyChange(/* name */"SHININESS", oldShininess, shininess);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t texturable");
        }
    }

    /**
     * Returns <code>true</code> if this piece is resizable.
     * @return {boolean}
     */
    public isResizable(): boolean {
        return this.resizable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     * @return {boolean}
     */
    public isDeformable(): boolean {
        return this.deformable;
    }

    /**
     * Returns <code>true</code> if this piece is deformable.
     * @return {boolean}
     */
    public isWidthDepthDeformable(): boolean {
        return this.isDeformable();
    }

    /**
     * Returns <code>false</code> if this piece should always keep the same color or texture.
     * @return {boolean}
     */
    public isTexturable(): boolean {
        return this.texturable;
    }

    /**
     * Returns <code>false</code> if this piece should not rotate around an horizontal axis.
     * @return {boolean}
     */
    public isHorizontallyRotatable(): boolean {
        return this.horizontallyRotatable;
    }

    /**
     * Returns the price of this piece of furniture or <code>null</code>.
     * @return {Big}
     */
    public getPrice(): Big {
        return this.price;
    }

    /**
     * Sets the price of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {Big} price
     */
    public setPrice(price: Big) {
        if (price !== this.price && (price == null || !/* equals */((this.price) != null ? price.eq(this.price) : (price === (this.price))))){
            const oldPrice: Big = this.price;
            this.price = price;
            this.firePropertyChange(/* name */"PRICE", oldPrice, price);
        }
    }

    /**
     * Returns the Value Added Tax percentage applied to the price of this piece of furniture.
     * @return {Big}
     */
    public getValueAddedTaxPercentage(): Big {
        return this.valueAddedTaxPercentage;
    }

    /**
     * Sets the Value Added Tax percentage applied to prices.
     * @param {Big} valueAddedTaxPercentage
     */
    public setValueAddedTaxPercentage(valueAddedTaxPercentage: Big) {
        if (valueAddedTaxPercentage !== this.valueAddedTaxPercentage && (valueAddedTaxPercentage == null || !/* equals */((this.valueAddedTaxPercentage) != null ? valueAddedTaxPercentage.eq(this.valueAddedTaxPercentage) : (valueAddedTaxPercentage === (this.valueAddedTaxPercentage))))){
            const oldValueAddedTaxPercentage: Big = this.valueAddedTaxPercentage;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.firePropertyChange(/* name */"VALUE_ADDED_TAX_PERCENTAGE", oldValueAddedTaxPercentage, valueAddedTaxPercentage);
        }
    }

    /**
     * Returns the Value Added Tax applied to the price of this piece of furniture.
     * @return {Big}
     */
    public getValueAddedTax(): Big {
        if (this.price != null && this.valueAddedTaxPercentage != null){
            return /* setScale *//* multiply */this.price.times(this.valueAddedTaxPercentage).round(/* scale */2);
        } else {
            return null;
        }
    }

    /**
     * Returns the price of this piece of furniture, Value Added Tax included.
     * @return {Big}
     */
    public getPriceValueAddedTaxIncluded(): Big {
        if (this.price != null && this.valueAddedTaxPercentage != null){
            return /* add */this.price.plus(this.getValueAddedTax());
        } else {
            return this.price;
        }
    }

    /**
     * Returns the price currency, noted with ISO 4217 code, or <code>null</code>
     * if it has no price or default currency should be used.
     * @return {string}
     */
    public getCurrency(): string {
        return this.currency;
    }

    /**
     * Sets the price currency, noted with ISO 4217 code. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {string} currency
     */
    public setCurrency(currency: string) {
        if (currency !== this.currency && (currency == null || !(currency === this.currency))){
            const oldCurrency: string = this.currency;
            this.currency = currency;
            this.firePropertyChange(/* name */"CURRENCY", oldCurrency, currency);
        }
    }

    /**
     * Returns <code>true</code> if this piece of furniture is visible.
     * @return {boolean}
     */
    public isVisible(): boolean {
        return this.visible;
    }

    /**
     * Sets whether this piece of furniture is visible or not. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {boolean} visible
     */
    public setVisible(visible: boolean) {
        if (visible !== this.visible){
            this.visible = visible;
            this.firePropertyChange(/* name */"VISIBLE", !visible, visible);
        }
    }

    /**
     * Returns the abscissa of the center of this piece of furniture.
     * @return {number}
     */
    public getX(): number {
        return this.x;
    }

    /**
     * Sets the abscissa of the center of this piece. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} x
     */
    public setX(x: number) {
        if (x !== this.x){
            const oldX: number = this.x;
            this.x = x;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"X", oldX, x);
        }
    }

    /**
     * Returns the ordinate of the center of this piece of furniture.
     * @return {number}
     */
    public getY(): number {
        return this.y;
    }

    /**
     * Sets the ordinate of the center of this piece. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} y
     */
    public setY(y: number) {
        if (y !== this.y){
            const oldY: number = this.y;
            this.y = y;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"Y", oldY, y);
        }
    }

    /**
     * Returns the angle in radians of this piece around vertical axis.
     * @return {number}
     */
    public getAngle(): number {
        return this.angle;
    }

    /**
     * Sets the angle of this piece around vertical axis. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {number} angle
     */
    public setAngle(angle: number) {
        angle = <number>((angle % HomePieceOfFurniture.TWICE_PI_$LI$() + HomePieceOfFurniture.TWICE_PI_$LI$()) % HomePieceOfFurniture.TWICE_PI_$LI$());
        if (angle !== this.angle){
            const oldAngle: number = this.angle;
            this.angle = angle;
            this.shapeCache = null;
            this.firePropertyChange(/* name */"ANGLE", oldAngle, angle);
        }
    }

    /**
     * Returns the pitch angle in radians of this piece of furniture.
     * @return {number}
     */
    public getPitch(): number {
        return this.pitch;
    }

    /**
     * Sets the pitch angle in radians of this piece and notifies listeners of this change.
     * Pitch axis is horizontal lateral (or transverse) axis.
     * @param {number} pitch
     */
    public setPitch(pitch: number) {
        if (this.isHorizontallyRotatable()){
            pitch = <number>((pitch % HomePieceOfFurniture.TWICE_PI_$LI$() + HomePieceOfFurniture.TWICE_PI_$LI$()) % HomePieceOfFurniture.TWICE_PI_$LI$());
            if (pitch !== this.pitch){
                const oldPitch: number = this.pitch;
                this.pitch = pitch;
                this.shapeCache = null;
                this.firePropertyChange(/* name */"PITCH", oldPitch, pitch);
            }
        } else {
            throw new IllegalStateException("Piece can\'t be rotated around an horizontal axis");
        }
    }

    /**
     * Returns the roll angle in radians of this piece of furniture.
     * @return {number}
     */
    public getRoll(): number {
        return this.roll;
    }

    /**
     * Sets the roll angle in radians of this piece and notifies listeners of this change.
     * Roll axis is horizontal longitudinal axis.
     * @param {number} roll
     */
    public setRoll(roll: number) {
        if (this.isHorizontallyRotatable()){
            roll = <number>((roll % HomePieceOfFurniture.TWICE_PI_$LI$() + HomePieceOfFurniture.TWICE_PI_$LI$()) % HomePieceOfFurniture.TWICE_PI_$LI$());
            if (roll !== this.roll){
                const oldRoll: number = this.roll;
                this.roll = roll;
                this.shapeCache = null;
                this.firePropertyChange(/* name */"ROLL", oldRoll, roll);
            }
        } else {
            throw new IllegalStateException("Piece can\'t be rotated around an horizontal axis");
        }
    }

    /**
     * Returns <code>true</code> if the pitch or roll angle of this piece is different from 0.
     * @return {boolean}
     */
    public isHorizontallyRotated(): boolean {
        return this.roll !== 0 || this.pitch !== 0;
    }

    /**
     * Returns the rotation 3 by 3 matrix of this piece of furniture that ensures
     * its model is correctly oriented.
     * @return {float[][]}
     */
    public getModelRotation(): number[][] {
        return CatalogPieceOfFurniture.deepClone(this.modelRotation);
    }

    /**
     * Sets the rotation 3 by 3 matrix of this piece of furniture and notifies listeners of this change.
     * @param {float[][]} modelRotation
     */
    public setModelRotation(modelRotation: number[][]) {
        if (!Arrays.deepEquals(modelRotation, this.modelRotation)){
            const oldModelRotation: number[][] = CatalogPieceOfFurniture.deepClone(this.modelRotation);
            this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
            this.firePropertyChange(/* name */"MODEL_ROTATION", oldModelRotation, modelRotation);
        }
    }

    /**
     * Returns <code>true</code> if the model of this piece should be mirrored.
     * @return {boolean}
     */
    public isModelMirrored(): boolean {
        return this.modelMirrored;
    }

    /**
     * Sets whether the model of this piece of furniture is mirrored or not. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @throws IllegalStateException if this piece of furniture isn't resizable
     * @param {boolean} modelMirrored
     */
    public setModelMirrored(modelMirrored: boolean) {
        if (this.isResizable()){
            if (modelMirrored !== this.modelMirrored){
                this.modelMirrored = modelMirrored;
                this.firePropertyChange(/* name */"MODEL_MIRRORED", !modelMirrored, modelMirrored);
            }
        } else {
            throw new IllegalStateException("Piece isn\'t resizable");
        }
    }

    /**
     * Returns <code>true</code> if model center should be always centered at the origin
     * when model rotation isn't <code>null</code>.
     * @return {boolean} <code>false</code> by default if version < 5.5
     */
    public isModelCenteredAtOrigin(): boolean {
        return this.modelCenteredAtOrigin;
    }

    /**
     * Sets whether model center should be always centered at the origin
     * when model rotation isn't <code>null</code>.
     * This method should be called only to keep unchanged the (wrong) location
     * of a rotated model created with version < 5.5.
     * @param {boolean} modelCenteredAtOrigin
     */
    public setModelCenteredAtOrigin(modelCenteredAtOrigin: boolean) {
        this.modelCenteredAtOrigin = modelCenteredAtOrigin;
    }

    /**
     * Returns <code>true</code> if the back face of the piece of furniture
     * model should be displayed.
     * @return {boolean}
     */
    public isBackFaceShown(): boolean {
        return (this.modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
    }

    /**
     * Sets whether the back face of the piece of furniture model should be displayed.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @deprecated Prefer use {@link #setModelFlags} with {@link #SHOW_BACK_FACE} flag.
     * @param {boolean} backFaceShown
     */
    public setBackFaceShown(backFaceShown: boolean) {
        this.setModelFlags((this.getModelFlags() & ~PieceOfFurniture.SHOW_BACK_FACE) | (backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0));
    }

    /**
     * Returns the flags applied to the piece of furniture model.
     * @return {number}
     */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /**
     * Sets the flags applied to the piece of furniture model.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {number} modelFlags
     */
    public setModelFlags(modelFlags: number) {
        if (modelFlags !== this.modelFlags){
            const oldModelFlags: number = this.modelFlags;
            this.modelFlags = modelFlags;
            this.backFaceShown = (modelFlags & PieceOfFurniture.SHOW_BACK_FACE) === PieceOfFurniture.SHOW_BACK_FACE;
            this.firePropertyChange(/* name */"MODEL_FLAGS", oldModelFlags, modelFlags);
        }
    }

    /**
     * Returns the transformations applied to the 3D model of this piece of furniture.
     * @return {com.eteks.sweethome3d.model.Transformation[]} the transformations of the 3D model or <code>null</code>
     * if the 3D model is not transformed.
     */
    public getModelTransformations(): Transformation[] {
        if (this.modelTransformations != null){
            return /* clone */this.modelTransformations.slice(0);
        } else {
            return null;
        }
    }

    /**
     * Sets the transformations applied to some parts of the 3D model of this piece of furniture.
     * Once this piece is updated, listeners added to this piece will receive a change notification.
     * @param {com.eteks.sweethome3d.model.Transformation[]} modelTransformations the transformations of the 3D model or <code>null</code> if no transformation shouldn't be applied
     */
    public setModelTransformations(modelTransformations: Transformation[]) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(modelTransformations, this.modelTransformations)){
            const oldModelTransformations: Transformation[] = this.modelTransformations;
            this.modelTransformations = modelTransformations != null && modelTransformations.length > 0 ? /* clone */modelTransformations.slice(0) : null;
            this.firePropertyChange(/* name */"MODEL_MATERIALS", oldModelTransformations, modelTransformations);
        }
    }

    /**
     * Returns the shape used to cut out upper levels when they intersect with the piece
     * like a staircase.
     * @return {string}
     */
    public getStaircaseCutOutShape(): string {
        return this.staircaseCutOutShape;
    }

    /**
     * Sets the shape used to cut out upper levels when they intersect with the piece
     * like a staircase. Once this piece is updated, listeners added to this piece
     * will receive a change notification.
     * @param {string} staircaseCutOutShape
     */
    public setStaircaseCutOutShape(staircaseCutOutShape: string) {
        if (staircaseCutOutShape !== this.staircaseCutOutShape && (staircaseCutOutShape == null || !(staircaseCutOutShape === this.staircaseCutOutShape))){
            const oldCutOutShape: string = this.staircaseCutOutShape;
            this.staircaseCutOutShape = staircaseCutOutShape;
            this.firePropertyChange(/* name */"STAIRCASE_CUT_OUT_SHAPE", oldCutOutShape, staircaseCutOutShape);
        }
    }

    /**
     * Returns the level which this piece belongs to.
     * @return {Level}
     */
    public getLevel(): Level {
        return this.level;
    }

    /**
     * Sets the level of this piece of furniture. Once this piece is updated,
     * listeners added to this piece will receive a change notification.
     * @param {Level} level
     */
    public setLevel(level: Level) {
        if (level !== this.level){
            const oldLevel: Level = this.level;
            this.level = level;
            this.firePropertyChange(/* name */"LEVEL", oldLevel, level);
        }
    }

    /**
     * Returns <code>true</code> if this piece is at the given <code>level</code>
     * or at a level with the same elevation and a smaller elevation index
     * or if the elevation of its highest point is higher than <code>level</code> elevation.
     * @param {Level} level
     * @return {boolean}
     */
    public isAtLevel(level: Level): boolean {
        if (this.level === level){
            return true;
        } else if (this.level != null && level != null){
            const pieceLevelElevation: number = this.level.getElevation();
            const levelElevation: number = level.getElevation();
            return pieceLevelElevation === levelElevation && this.level.getElevationIndex() < level.getElevationIndex() || pieceLevelElevation < levelElevation && this.isTopAtLevel(level);
        } else {
            return false;
        }
    }

    /**
     * Returns <code>true</code> if the top of this piece is visible at the given level.
     * @param {Level} level
     * @return {boolean}
     * @private
     */
    isTopAtLevel(level: Level): boolean {
        // a float sum of three, as Java's (defect 164)
        const topElevation: number = Math.fround(Math.fround(this.level.getElevation() + this.elevation) + this.heightInPlan);
        if (this.staircaseCutOutShape != null){
            return topElevation >= level.getElevation();
        } else {
            return topElevation > level.getElevation();
        }
    }

    /**
     * Returns the points of each corner of a piece.
     * @return {float[][]} an array of the 4 (x,y) coordinates of the piece corners.
     */
    public getPoints(): number[][] {
        const piecePoints: number[][] = <any> (function(dims) { let allocate = function(dims) { if (dims.length === 0) { return 0; } else { let array = []; for(let i = 0; i < dims[0]; i++) { array.push(allocate(dims.slice(1))); } return array; }}; return allocate(dims);})([4, 2]);
        const it: java.awt.geom.PathIterator = this.getShape().getPathIterator(null);
        for(let i: number = 0; i < piecePoints.length; i++) {{
            it.currentSegment(piecePoints[i]);
            // read as floats, as Java's float [] (defect 156)
            piecePoints[i][0] = Math.fround(piecePoints[i][0]);
            piecePoints[i][1] = Math.fround(piecePoints[i][1]);
            it.next();
        };}
        return piecePoints;
    }

    /**
     * Returns <code>true</code> if this piece intersects
     * with the horizontal rectangle which opposite corners are at points
     * (<code>x0</code>, <code>y0</code>) and (<code>x1</code>, <code>y1</code>).
     * @param {number} x0
     * @param {number} y0
     * @param {number} x1
     * @param {number} y1
     * @return {boolean}
     */
    public intersectsRectangle(x0: number, y0: number, x1: number, y1: number): boolean {
        const rectangle: java.awt.geom.Rectangle2D = new java.awt.geom.Rectangle2D.Float(x0, y0, 0, 0);
        rectangle.add(x1, y1);
        return this.getShape().intersects(rectangle);
    }

    /**
     * Returns <code>true</code> if this piece contains
     * the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public containsPoint(x: number, y: number, margin: number): boolean {
        if (margin === 0){
            return this.getShape().contains(x, y);
        } else {
            // the square of the margin, float operations as Java's (defect 157)
            return this.getShape().intersects(Math.fround(x - margin), Math.fround(y - margin), Math.fround(2 * margin), Math.fround(2 * margin));
        }
    }

    /**
     * Returns <code>true</code> if one of the corner of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isPointAt(x: number, y: number, margin: number): boolean {
        {
            let array = this.getPoints();
            for(let index = 0; index < array.length; index++) {
                let point = array[index];
                {
                    // float differences, as Java's (defect 158)
                    if (Math.abs(Math.fround(x - point[0])) <= margin && Math.abs(Math.fround(y - point[1])) <= margin){
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if the top left point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top left point than to top right and bottom left points.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isTopLeftPointAt(x: number, y: number, margin: number): boolean {
        const points: number[][] = this.getPoints();
        const distanceSquareToTopLeftPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1]);
        // the float square of the margin, as Java's (defect 159)
        return distanceSquareToTopLeftPoint <= Math.fround(margin * margin) && distanceSquareToTopLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1]) && distanceSquareToTopLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
    }

    /**
     * Returns <code>true</code> if the top right point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top right point than to top left and bottom right points.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isTopRightPointAt(x: number, y: number, margin: number): boolean {
        const points: number[][] = this.getPoints();
        const distanceSquareToTopRightPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1]);
        // the float square of the margin, as Java's (defect 160)
        return distanceSquareToTopRightPoint <= Math.fround(margin * margin) && distanceSquareToTopRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1]) && distanceSquareToTopRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
    }

    /**
     * Returns <code>true</code> if the bottom left point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to bottom left point than to top left and bottom right points.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isBottomLeftPointAt(x: number, y: number, margin: number): boolean {
        const points: number[][] = this.getPoints();
        const distanceSquareToBottomLeftPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
        // the float square of the margin, as Java's (defect 162)
        return distanceSquareToBottomLeftPoint <= Math.fround(margin * margin) && distanceSquareToBottomLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[0][0], points[0][1]) && distanceSquareToBottomLeftPoint < java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
    }

    /**
     * Returns <code>true</code> if the bottom right point of this piece is
     * the point at (<code>x</code>, <code>y</code>) with a given <code>margin</code>,
     * and if that point is closer to top left point than to top right and bottom left points.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isBottomRightPointAt(x: number, y: number, margin: number): boolean {
        const points: number[][] = this.getPoints();
        const distanceSquareToBottomRightPoint: number = java.awt.geom.Point2D.distanceSq(x, y, points[2][0], points[2][1]);
        // the float square of the margin, as Java's (defect 161)
        return distanceSquareToBottomRightPoint <= Math.fround(margin * margin) && distanceSquareToBottomRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[1][0], points[1][1]) && distanceSquareToBottomRightPoint < java.awt.geom.Point2D.distanceSq(x, y, points[3][0], points[3][1]);
    }

    /**
     * Returns <code>true</code> if the center point at which is displayed the name
     * of this piece is equal to the point at (<code>x</code>, <code>y</code>)
     * with a given <code>margin</code>.
     * @param {number} x
     * @param {number} y
     * @param {number} margin
     * @return {boolean}
     */
    public isNameCenterPointAt(x: number, y: number, margin: number): boolean {
        // float differences, as Java's (defect 163)
        return Math.abs(Math.fround(Math.fround(x - this.getX()) - this.getNameXOffset())) <= margin && Math.abs(Math.fround(Math.fround(y - this.getY()) - this.getNameYOffset())) <= margin;
    }

    /**
     * Returns <code>true</code> if the front side of this piece is parallel to the given <code>wall</code>
     * with a margin.
     * @param {Wall} wall
     * @return {boolean}
     */
    public isParallelToWall(wall: Wall): boolean {
        if (wall.getArcExtent() == null){
            // float differences, as Java's (defect 165)
            const deltaY: number = Math.fround(wall.getYEnd() - wall.getYStart());
            const deltaX: number = Math.fround(wall.getXEnd() - wall.getXStart());
            if (deltaX === 0 && deltaY === 0){
                return false;
            } else {
                const wallAngle: number = Math.atan2(deltaY, deltaX);
                const pieceWallAngle: number = Math.abs(wallAngle - this.getAngle()) % Math.PI;
                return pieceWallAngle <= HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN_$LI$() || (Math.PI - pieceWallAngle) <= HomePieceOfFurniture.STRAIGHT_WALL_ANGLE_MARGIN_$LI$();
            }
        } else {
            // float differences, as Java's (defect 169)
            const tangentAngle: number = Math.PI / 2 + Math.atan2(Math.fround(wall.getYArcCircleCenter() - this.getY()), Math.fround(wall.getXArcCircleCenter() - this.getX()));
            const pieceWallAngle: number = Math.abs(tangentAngle - this.getAngle()) % Math.PI;
            return pieceWallAngle <= HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN_$LI$() || (Math.PI - pieceWallAngle) <= HomePieceOfFurniture.ROUND_WALL_ANGLE_MARGIN_$LI$();
        }
    }

    /**
     * Returns the shape matching this piece in the horizontal plan.
     * @return {Object}
     * @private
     */
    getShape(): java.awt.Shape {
        if (this.shapeCache == null){
            // the corner, float differences as Java's (defect 155)
            const xLeft: number = Math.fround(this.getX() - Math.fround(this.getWidthInPlan() / 2));
            const yTop: number = Math.fround(this.getY() - Math.fround(this.getDepthInPlan() / 2));
            // Java's Rectangle2D.Float(xLeft, yTop, widthInPlan, depthInPlan) appended to a GeneralPath through its turned path iterator:
            // RectIterator adds the size to the corner in floats, and the GeneralPath, a Path2D.Float, keeps each turned point as a
            // float (moveTo, four lineTo back to the start, close); geom.js's do both in doubles (defect 168)
            const xRight: number = Math.fround(xLeft + Math.fround(this.getWidthInPlan()));
            const yBottom: number = Math.fround(yTop + Math.fround(this.getDepthInPlan()));
            const points: number[] = [xLeft, yTop, xRight, yTop, xRight, yBottom, xLeft, yBottom, xLeft, yTop];
            const rotation: java.awt.geom.AffineTransform = java.awt.geom.AffineTransform.getRotateInstance(this.getAngle(), this.getX(), this.getY());
            rotation.transform$double_A$int$double_A$int$int(points, 0, points, 0, 5);
            const pieceShape: java.awt.geom.GeneralPath = new java.awt.geom.GeneralPath();
            pieceShape.moveTo(Math.fround(points[0]), Math.fround(points[1]));
            for(let i: number = 2; i < points.length; i += 2) {
                pieceShape.lineTo(Math.fround(points[i]), Math.fround(points[i + 1]));
            }
            pieceShape.closePath();
            this.shapeCache = pieceShape;
        }
        return this.shapeCache;
    }

    /**
     * Moves this piece of (<code>dx</code>, <code>dy</code>) units.
     * @param {number} dx
     * @param {number} dy
     */
    public move(dx: number, dy: number) {
        this.setX(this.getX() + dx);
        this.setY(this.getY() + dy);
    }

    /**
     * Returns a clone of this piece.
     * @return {HomePieceOfFurniture}
     */
    public clone(): HomePieceOfFurniture {
        const clone: HomePieceOfFurniture = <HomePieceOfFurniture>/* clone *//* clone */((o: any) => { if (super.clone != undefined) { return super.clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(this);
        clone.level = null;
        return clone;
    }

    /**
     * Returns a comparator which compares furniture on a given <code>property</code> in ascending order.
     * @param {string} property
     * @return {Object}
     */
    public static getFurnitureComparator(property: any): any {
        return <any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (arg0, arg1) =>  (funcInst['compare'] ? funcInst['compare'] : funcInst) .call(funcInst, arg0, arg1)})(/* get */((m,k) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { return m.entries[i].value; } return null; })(<any>HomePieceOfFurniture.SORTABLE_PROPERTY_COMPARATORS_$LI$(), property)));
    }
}
HomePieceOfFurniture["__class"] = "com.eteks.sweethome3d.model.HomePieceOfFurniture";
HomePieceOfFurniture["__interfaces"] = ["com.eteks.sweethome3d.model.Selectable","com.eteks.sweethome3d.model.PieceOfFurniture","com.eteks.sweethome3d.model.Elevatable"];



namespace HomePieceOfFurniture {

    export class HomePieceOfFurniture$0 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.catalogId === piece2.catalogId){
                return 0;
            } else if (piece1.catalogId == null){
                return -1;
            } else if (piece2.catalogId == null){
                return 1;
            } else {
                return this.collator.compare(piece1.catalogId, piece2.catalogId);
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$1 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.name === piece2.name){
                return 0;
            } else if (piece1.name == null){
                return -1;
            } else if (piece2.name == null){
                return 1;
            } else {
                return this.collator.compare(piece1.name, piece2.name);
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$2 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.description === piece2.description){
                return 0;
            } else if (piece1.description == null){
                return -1;
            } else if (piece2.description == null){
                return 1;
            } else {
                return this.collator.compare(piece1.description, piece2.description);
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$3 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.creator === piece2.creator){
                return 0;
            } else if (piece1.creator == null){
                return -1;
            } else if (piece2.creator == null){
                return 1;
            } else {
                return this.collator.compare(piece1.creator, piece2.creator);
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$4 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.license === piece2.license){
                return 0;
            } else if (piece1.license == null){
                return -1;
            } else if (piece2.license == null){
                return 1;
            } else {
                return this.collator.compare(piece1.license, piece2.license);
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$5 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.width, piece2.width);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$6 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.height, piece2.height);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$7 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.depth, piece2.depth);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$8 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$boolean$boolean(piece1.movable, piece2.movable);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$9 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$boolean$boolean(piece1.doorOrWindow, piece2.doorOrWindow);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$10 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.color === piece2.color){
                return 0;
            } else if (piece1.color == null){
                return -1;
            } else if (piece2.color == null){
                return 1;
            } else {
                // Java's int subtraction, which wraps (defect 152)
                return (piece1.color - piece2.color) | 0;
            }
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$11 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            if (piece1.texture === piece2.texture){
                return 0;
            } else if (piece1.texture == null){
                return -1;
            } else if (piece2.texture == null){
                return 1;
            } else {
                return this.collator.compare(piece1.texture.getName(), piece2.texture.getName());
            }
        }

        constructor(private collator: any) {
        }
    }


    export class HomePieceOfFurniture$12 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$boolean$boolean(piece1.visible, piece2.visible);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$13 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.x, piece2.x);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$14 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.y, piece2.y);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$15 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.elevation, piece2.elevation);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$16 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$float$float(piece1.angle, piece2.angle);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$17 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            const piece1ModelSize: number = HomePieceOfFurniture.getComparableModelSize(piece1);
            const piece2ModelSize: number = HomePieceOfFurniture.getComparableModelSize(piece2);
            if (piece1ModelSize === piece2ModelSize){
                return 0;
            } else if (piece1ModelSize == null){
                return -1;
            } else if (piece2ModelSize == null){
                return 1;
            } else {
                return piece1ModelSize < piece2ModelSize ? -1 : (/* longValue */piece1ModelSize === /* longValue */piece2ModelSize ? 0 : 1);
            }
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$18 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$com_eteks_sweethome3d_model_Level$com_eteks_sweethome3d_model_Level(piece1.getLevel(), piece2.getLevel());
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$19 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$java_math_BigDecimal$java_math_BigDecimal(piece1.price, piece2.price);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$20 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$java_math_BigDecimal$java_math_BigDecimal(piece1.valueAddedTaxPercentage, piece2.valueAddedTaxPercentage);
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$21 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$java_math_BigDecimal$java_math_BigDecimal(piece1.getValueAddedTax(), piece2.getValueAddedTax());
        }

        constructor() {
        }
    }


    export class HomePieceOfFurniture$22 {
        public compare(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): number {
            return HomePieceOfFurniture.compare$java_math_BigDecimal$java_math_BigDecimal(piece1.getPriceValueAddedTaxIncluded(), piece2.getPriceValueAddedTaxIncluded());
        }

        constructor() {
        }
    }

}
HomePieceOfFurniture['__transients'] = ['shapeCache', 'propertyChangeSupport'];

