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
 * Creates a catalog piece of furniture of the default catalog.
 * <br>Caution: The constructor of <code>CatalogPieceOfFurniture</code> was modified in version 5.5 with incompatible changes with previous versions and might require some changes in your program.
 * @param {string} id    the id of the new piece or <code>null</code>
 * @param {string} name  the name of the new piece
 * @param {string} description the description of the new piece
 * @param {string} information additional information associated to the new piece
 * @param {string} license license of the new piece
 * @param {java.lang.String[]} tags tags associated to the new piece
 * @param {number} creationDate creation date of the new piece in milliseconds since the epoch
 * @param {number} grade grade of the piece of furniture or <code>null</code>
 * @param {Object} icon content of the icon of the new piece
 * @param {Object} planIcon content of the icon of the new piece displayed in plan
 * @param {Object} model content of the 3D model of the new piece
 * @param {number} width  the width in centimeters of the new piece
 * @param {number} depth  the depth in centimeters of the new piece
 * @param {number} height  the height in centimeters of the new piece
 * @param {number} elevation  the elevation in centimeters of the new piece
 * @param {number} dropOnTopElevation  a percentage of the height at which should be placed
 * an object dropped on the new piece
 * @param {boolean} movable if <code>true</code>, the new piece is movable
 * @param {string} staircaseCutOutShape the shape used to cut out upper levels when they intersect
 * with the piece like a staircase
 * @param {float[][]} modelRotation the rotation 3 by 3 matrix applied to the piece model
 * @param {number} modelFlags flags which should be applied to piece model
 * @param {number} modelSize size of the 3D model of the new piece
 * @param {string} creator the creator of the model
 * @param {boolean} resizable if <code>true</code>, the size of the new piece may be edited
 * @param {boolean} deformable if <code>true</code>, the width, depth and height of the new piece may
 * change independently from each other
 * @param {boolean} texturable if <code>false</code> this piece should always keep the same color or texture
 * @param {boolean} horizontallyRotatable if <code>false</code> this piece
 * should not rotate around an horizontal axis
 * @param {Big} price the price of the new piece or <code>null</code>
 * @param {Big} valueAddedTaxPercentage the Value Added Tax percentage applied to the
 * price of the new piece or <code>null</code>
 * @param {string} currency the price currency, noted with ISO 4217 code, or <code>null</code>
 * @param {Object} properties additional properties associating a key to a value or <code>null</code>
 * @param {Object} contents   additional contents associating a key to a value or <code>null</code>
 * @class
 * @author Emmanuel Puybaret
 */
class CatalogPieceOfFurniture implements PieceOfFurniture, CatalogItem {
    static __static_initialized: boolean = false;
    static __static_initialize() { if (!CatalogPieceOfFurniture.__static_initialized) { CatalogPieceOfFurniture.__static_initialized = true; CatalogPieceOfFurniture.__static_initializer_0(); } }

    static EMPTY_CRITERIA: number[][]; public static EMPTY_CRITERIA_$LI$(): number[][] { CatalogPieceOfFurniture.__static_initialize(); if (CatalogPieceOfFurniture.EMPTY_CRITERIA == null) { CatalogPieceOfFurniture.EMPTY_CRITERIA = []; }  return CatalogPieceOfFurniture.EMPTY_CRITERIA; }

    /*private*/ id: string;

    /*private*/ name: string;

    /*private*/ description: string;

    /*private*/ information: string;

    /*private*/ license: string;

    /*private*/ tags: string[];

    /*private*/ creationDate: number;

    /*private*/ grade: number;

    /*private*/ icon: Content;

    /*private*/ planIcon: Content;

    /*private*/ model: Content;

    /*private*/ width: number;

    /*private*/ depth: number;

    /*private*/ height: number;

    /*private*/ proportional: boolean;

    /*private*/ elevation: number;

    /*private*/ dropOnTopElevation: number;

    /*private*/ movable: boolean;

    /*private*/ doorOrWindow: boolean;

    /*private*/ staircaseCutOutShape: string;

    /*private*/ modelRotation: number[][];

    /*private*/ modelFlags: number;

    /*private*/ modelSize: number;

    /*private*/ creator: string;

    /*private*/ color: number;

    /*private*/ iconYaw: number;

    /*private*/ iconPitch: number;

    /*private*/ iconScale: number;

    /*private*/ modifiable: boolean;

    /*private*/ resizable: boolean;

    /*private*/ deformable: boolean;

    /*private*/ texturable: boolean;

    /*private*/ horizontallyRotatable: boolean;

    /*private*/ price: Big;

    /*private*/ valueAddedTaxPercentage: Big;

    /*private*/ currency: string;

    /*private*/ properties: any;

    /*private*/ category: FurnitureCategory;

    /*private*/ filterCollationKey: number[];

    static COMPARATOR: any; public static COMPARATOR_$LI$(): any { CatalogPieceOfFurniture.__static_initialize();  return CatalogPieceOfFurniture.COMPARATOR; }

    static recentFilters: any; public static recentFilters_$LI$(): any { CatalogPieceOfFurniture.__static_initialize();  return CatalogPieceOfFurniture.recentFilters; }

    static  __static_initializer_0() {
        CatalogPieceOfFurniture.COMPARATOR = /* getInstance */{ compare: (o1, o2) => o1.toString().localeCompare(o2.toString()), equals: (o1, o2) => o1.toString().localeCompare(o2.toString()) === 0,
            // Collator PRIMARY strength key (Java: setStrength(Collator.PRIMARY)): letters without accents or case; 2 bytes per UTF-16 unit, then 4 bytes isSubCollationKey ignores (docs/FORK.md, "Defects fixed after the conversion")
            getCollationKey: (text: string) => ({ toByteArray: (): number[] => { const primary = (<{ normalize(form: string): string }><unknown>text).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); const bytes: number[] = []; for (let i = 0; i < primary.length; i++) { bytes.push(primary.charCodeAt(i) >> 8, primary.charCodeAt(i) & 255); } bytes.push(0, 0, 0, 0); return bytes; } }) };
        /* setStrength */CatalogPieceOfFurniture.COMPARATOR_$LI$();
        CatalogPieceOfFurniture.recentFilters = {};
    }

    public constructor(id?: any, name?: any, description?: any, information?: any, license?: any, tags?: any, creationDate?: any, grade?: any, icon?: any, planIcon?: any, model?: any, width?: any, depth?: any, height?: any, elevation?: any, dropOnTopElevation?: any, movable?: any, doorOrWindow?: any, staircaseCutOutShape?: any, color?: any, modelRotation?: any, modelFlags?: any, modelSize?: any, creator?: any, resizable?: any, deformable?: any, texturable?: any, horizontallyRotatable?: any, price?: any, valueAddedTaxPercentage?: any, currency?: any, properties?: any, contents?: any, iconYaw?: any, iconPitch?: any, iconScale?: any, proportional?: any, modifiable?: any) {
        if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((typeof license === 'string') || license === null) && ((tags != null && tags instanceof <any>Array && (tags.length == 0 || tags[0] == null ||(typeof tags[0] === 'string'))) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((model != null && (model.constructor != null && model.constructor["__interfaces"] != null && model.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'number') || dropOnTopElevation === null) && ((typeof movable === 'boolean') || movable === null) && ((typeof doorOrWindow === 'boolean') || doorOrWindow === null) && ((typeof staircaseCutOutShape === 'string') || staircaseCutOutShape === null) && ((typeof color === 'number') || color === null) && ((modelRotation != null && modelRotation instanceof <any>Array && (modelRotation.length == 0 || modelRotation[0] == null ||modelRotation[0] instanceof Array)) || modelRotation === null) && ((typeof modelFlags === 'number') || modelFlags === null) && ((typeof modelSize === 'number') || modelSize === null) && ((typeof creator === 'string') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((typeof texturable === 'boolean') || texturable === null) && ((typeof horizontallyRotatable === 'boolean') || horizontallyRotatable === null) && ((price != null && price instanceof <any>Big) || price === null) && ((valueAddedTaxPercentage != null && valueAddedTaxPercentage instanceof <any>Big) || valueAddedTaxPercentage === null) && ((typeof currency === 'string') || currency === null) && ((properties != null && (properties instanceof Object)) || properties === null) && ((contents != null && (contents instanceof Object)) || contents === null) && ((typeof iconYaw === 'number') || iconYaw === null) && ((typeof iconPitch === 'number') || iconPitch === null) && ((typeof iconScale === 'number') || iconScale === null) && ((typeof proportional === 'boolean') || proportional === null) && ((typeof modifiable === 'boolean') || modifiable === null)) {
            let __args = arguments;
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            this.id = id;
            this.name = name;
            this.description = description;
            this.information = information;
            this.license = license;
            this.tags = tags;
            this.creationDate = creationDate;
            this.grade = grade;
            this.icon = icon;
            this.planIcon = planIcon;
            this.model = model;
            this.width = width;
            this.depth = depth;
            this.height = height;
            this.elevation = elevation;
            this.dropOnTopElevation = dropOnTopElevation;
            this.movable = movable;
            this.doorOrWindow = doorOrWindow;
            this.color = color;
            this.staircaseCutOutShape = staircaseCutOutShape;
            this.creator = creator;
            this.horizontallyRotatable = horizontallyRotatable;
            this.price = price;
            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
            this.currency = currency;
            if (properties == null || /* size */Object.keys(properties).length === 0){
                if (contents == null || /* size */Object.keys(contents).length === 0){
                    this.properties = /* emptyMap */{};
                } else if (/* size */Object.keys(contents).length === 1){
                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                } else {
                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                }
            } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
            } else {
                this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                if (contents != null){
                    /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                }
            }
            if (modelRotation == null){
                this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
            } else {
                this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
            }
            this.modelFlags = modelFlags;
            this.modelSize = modelSize;
            this.resizable = resizable;
            this.deformable = deformable;
            this.texturable = texturable;
            this.iconYaw = iconYaw;
            this.iconPitch = iconPitch;
            this.iconScale = iconScale;
            this.proportional = proportional;
            this.modifiable = modifiable;
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((typeof license === 'string') || license === null) && ((tags != null && tags instanceof <any>Array && (tags.length == 0 || tags[0] == null ||(typeof tags[0] === 'string'))) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((model != null && (model.constructor != null && model.constructor["__interfaces"] != null && model.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'number') || dropOnTopElevation === null) && ((typeof movable === 'boolean') || movable === null) && ((typeof doorOrWindow === 'string') || doorOrWindow === null) && ((staircaseCutOutShape != null && staircaseCutOutShape instanceof <any>Array && (staircaseCutOutShape.length == 0 || staircaseCutOutShape[0] == null ||staircaseCutOutShape[0] instanceof Array)) || staircaseCutOutShape === null) && ((typeof color === 'number') || color === null) && ((typeof modelRotation === 'number') || modelRotation === null) && ((typeof modelFlags === 'string') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((typeof deformable === 'boolean') || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((horizontallyRotatable != null && horizontallyRotatable instanceof <any>Big) || horizontallyRotatable === null) && ((typeof price === 'string') || price === null) && ((valueAddedTaxPercentage != null && (valueAddedTaxPercentage instanceof Object)) || valueAddedTaxPercentage === null) && ((currency != null && (currency instanceof Object)) || currency === null) && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let staircaseCutOutShape: any = __args[17];
            let modelRotation: any = __args[18];
            let modelFlags: any = __args[19];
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
            let contents: any = __args[30];
            {
                let __args = arguments;
                let doorOrWindow: any = false;
                let color: any = null;
                let iconYaw: any = <number>Math.PI / 8;
                let iconPitch: any = 0;
                let iconScale: any = 1;
                let proportional: any = true;
                let modifiable: any = false;
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                this.id = id;
                this.name = name;
                this.description = description;
                this.information = information;
                this.license = license;
                this.tags = tags;
                this.creationDate = creationDate;
                this.grade = grade;
                this.icon = icon;
                this.planIcon = planIcon;
                this.model = model;
                this.width = width;
                this.depth = depth;
                this.height = height;
                this.elevation = elevation;
                this.dropOnTopElevation = dropOnTopElevation;
                this.movable = movable;
                this.doorOrWindow = doorOrWindow;
                this.color = color;
                this.staircaseCutOutShape = staircaseCutOutShape;
                this.creator = creator;
                this.horizontallyRotatable = horizontallyRotatable;
                this.price = price;
                this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                this.currency = currency;
                if (properties == null || /* size */Object.keys(properties).length === 0){
                    if (contents == null || /* size */Object.keys(contents).length === 0){
                        this.properties = /* emptyMap */{};
                    } else if (/* size */Object.keys(contents).length === 1){
                        this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                    } else {
                        this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                    }
                } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                } else {
                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                    if (contents != null){
                        /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                    }
                }
                if (modelRotation == null){
                    this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                } else {
                    this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                }
                this.modelFlags = modelFlags;
                this.modelSize = modelSize;
                this.resizable = resizable;
                this.deformable = deformable;
                this.texturable = texturable;
                this.iconYaw = iconYaw;
                this.iconPitch = iconPitch;
                this.iconScale = iconScale;
                this.proportional = proportional;
                this.modifiable = modifiable;
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((doorOrWindow != null && doorOrWindow instanceof <any>Array && (doorOrWindow.length == 0 || doorOrWindow[0] == null ||doorOrWindow[0] instanceof Array)) || doorOrWindow === null) && ((typeof staircaseCutOutShape === 'boolean') || staircaseCutOutShape === null) && ((typeof color === 'number') || color === null) && ((typeof modelRotation === 'string') || modelRotation === null) && ((typeof modelFlags === 'boolean') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((deformable != null && deformable instanceof <any>Big) || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((typeof horizontallyRotatable === 'string') || horizontallyRotatable === null) && ((price != null && (price instanceof Object)) || price === null) && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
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
            let staircaseCutOutShape: any = __args[16];
            let modelRotation: any = __args[17];
            let backFaceShown: any = __args[18];
            let modelSize: any = __args[19];
            let creator: any = __args[20];
            let resizable: any = __args[21];
            let deformable: any = __args[22];
            let texturable: any = __args[23];
            let horizontallyRotatable: any = __args[24];
            let price: any = __args[25];
            let valueAddedTaxPercentage: any = __args[26];
            let currency: any = __args[27];
            let properties: any = __args[28];
            {
                let __args = arguments;
                let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                {
                    let __args = arguments;
                    let license: any = null;
                    let contents: any = null;
                    {
                        let __args = arguments;
                        let doorOrWindow: any = false;
                        let color: any = null;
                        let iconYaw: any = <number>Math.PI / 8;
                        let iconPitch: any = 0;
                        let iconScale: any = 1;
                        let proportional: any = true;
                        let modifiable: any = false;
                        if (this.id === undefined) { this.id = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.description === undefined) { this.description = null; } 
                        if (this.information === undefined) { this.information = null; } 
                        if (this.license === undefined) { this.license = null; } 
                        if (this.tags === undefined) { this.tags = null; } 
                        if (this.creationDate === undefined) { this.creationDate = null; } 
                        if (this.grade === undefined) { this.grade = null; } 
                        if (this.icon === undefined) { this.icon = null; } 
                        if (this.planIcon === undefined) { this.planIcon = null; } 
                        if (this.model === undefined) { this.model = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.depth === undefined) { this.depth = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.proportional === undefined) { this.proportional = false; } 
                        if (this.elevation === undefined) { this.elevation = 0; } 
                        if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                        if (this.movable === undefined) { this.movable = false; } 
                        if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                        if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                        if (this.modelRotation === undefined) { this.modelRotation = null; } 
                        if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                        if (this.modelSize === undefined) { this.modelSize = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.color === undefined) { this.color = null; } 
                        if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                        if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                        if (this.iconScale === undefined) { this.iconScale = 0; } 
                        if (this.modifiable === undefined) { this.modifiable = false; } 
                        if (this.resizable === undefined) { this.resizable = false; } 
                        if (this.deformable === undefined) { this.deformable = false; } 
                        if (this.texturable === undefined) { this.texturable = false; } 
                        if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                        if (this.price === undefined) { this.price = null; } 
                        if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                        if (this.currency === undefined) { this.currency = null; } 
                        if (this.properties === undefined) { this.properties = null; } 
                        if (this.category === undefined) { this.category = null; } 
                        if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                        this.id = id;
                        this.name = name;
                        this.description = description;
                        this.information = information;
                        this.license = license;
                        this.tags = tags;
                        this.creationDate = creationDate;
                        this.grade = grade;
                        this.icon = icon;
                        this.planIcon = planIcon;
                        this.model = model;
                        this.width = width;
                        this.depth = depth;
                        this.height = height;
                        this.elevation = elevation;
                        this.dropOnTopElevation = dropOnTopElevation;
                        this.movable = movable;
                        this.doorOrWindow = doorOrWindow;
                        this.color = color;
                        this.staircaseCutOutShape = staircaseCutOutShape;
                        this.creator = creator;
                        this.horizontallyRotatable = horizontallyRotatable;
                        this.price = price;
                        this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                        this.currency = currency;
                        if (properties == null || /* size */Object.keys(properties).length === 0){
                            if (contents == null || /* size */Object.keys(contents).length === 0){
                                this.properties = /* emptyMap */{};
                            } else if (/* size */Object.keys(contents).length === 1){
                                this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                            } else {
                                this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                            }
                        } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                            this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                        } else {
                            this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                            if (contents != null){
                                /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                            }
                        }
                        if (modelRotation == null){
                            this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                        } else {
                            this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                        }
                        this.modelFlags = modelFlags;
                        this.modelSize = modelSize;
                        this.resizable = resizable;
                        this.deformable = deformable;
                        this.texturable = texturable;
                        this.iconYaw = iconYaw;
                        this.iconPitch = iconPitch;
                        this.iconScale = iconScale;
                        this.proportional = proportional;
                        this.modifiable = modifiable;
                    }
                    if (this.id === undefined) { this.id = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.description === undefined) { this.description = null; } 
                    if (this.information === undefined) { this.information = null; } 
                    if (this.license === undefined) { this.license = null; } 
                    if (this.tags === undefined) { this.tags = null; } 
                    if (this.creationDate === undefined) { this.creationDate = null; } 
                    if (this.grade === undefined) { this.grade = null; } 
                    if (this.icon === undefined) { this.icon = null; } 
                    if (this.planIcon === undefined) { this.planIcon = null; } 
                    if (this.model === undefined) { this.model = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.depth === undefined) { this.depth = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.proportional === undefined) { this.proportional = false; } 
                    if (this.elevation === undefined) { this.elevation = 0; } 
                    if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                    if (this.movable === undefined) { this.movable = false; } 
                    if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                    if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                    if (this.modelRotation === undefined) { this.modelRotation = null; } 
                    if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                    if (this.modelSize === undefined) { this.modelSize = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.color === undefined) { this.color = null; } 
                    if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                    if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                    if (this.iconScale === undefined) { this.iconScale = 0; } 
                    if (this.modifiable === undefined) { this.modifiable = false; } 
                    if (this.resizable === undefined) { this.resizable = false; } 
                    if (this.deformable === undefined) { this.deformable = false; } 
                    if (this.texturable === undefined) { this.texturable = false; } 
                    if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                    if (this.price === undefined) { this.price = null; } 
                    if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                    if (this.currency === undefined) { this.currency = null; } 
                    if (this.properties === undefined) { this.properties = null; } 
                    if (this.category === undefined) { this.category = null; } 
                    if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                }
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((doorOrWindow != null && doorOrWindow instanceof <any>Array && (doorOrWindow.length == 0 || doorOrWindow[0] == null ||doorOrWindow[0] instanceof Array)) || doorOrWindow === null) && ((typeof staircaseCutOutShape === 'number') || staircaseCutOutShape === null) && ((typeof color === 'number') || color === null) && ((typeof modelRotation === 'string') || modelRotation === null) && ((typeof modelFlags === 'boolean') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((deformable != null && deformable instanceof <any>Big) || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((typeof horizontallyRotatable === 'string') || horizontallyRotatable === null) && ((price != null && (price instanceof Object)) || price === null) && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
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
            let staircaseCutOutShape: any = __args[16];
            let modelRotation: any = __args[17];
            let modelFlags: any = __args[18];
            let modelSize: any = __args[19];
            let creator: any = __args[20];
            let resizable: any = __args[21];
            let deformable: any = __args[22];
            let texturable: any = __args[23];
            let horizontallyRotatable: any = __args[24];
            let price: any = __args[25];
            let valueAddedTaxPercentage: any = __args[26];
            let currency: any = __args[27];
            let properties: any = __args[28];
            {
                let __args = arguments;
                let license: any = null;
                let contents: any = null;
                {
                    let __args = arguments;
                    let doorOrWindow: any = false;
                    let color: any = null;
                    let iconYaw: any = <number>Math.PI / 8;
                    let iconPitch: any = 0;
                    let iconScale: any = 1;
                    let proportional: any = true;
                    let modifiable: any = false;
                    if (this.id === undefined) { this.id = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.description === undefined) { this.description = null; } 
                    if (this.information === undefined) { this.information = null; } 
                    if (this.license === undefined) { this.license = null; } 
                    if (this.tags === undefined) { this.tags = null; } 
                    if (this.creationDate === undefined) { this.creationDate = null; } 
                    if (this.grade === undefined) { this.grade = null; } 
                    if (this.icon === undefined) { this.icon = null; } 
                    if (this.planIcon === undefined) { this.planIcon = null; } 
                    if (this.model === undefined) { this.model = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.depth === undefined) { this.depth = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.proportional === undefined) { this.proportional = false; } 
                    if (this.elevation === undefined) { this.elevation = 0; } 
                    if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                    if (this.movable === undefined) { this.movable = false; } 
                    if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                    if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                    if (this.modelRotation === undefined) { this.modelRotation = null; } 
                    if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                    if (this.modelSize === undefined) { this.modelSize = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.color === undefined) { this.color = null; } 
                    if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                    if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                    if (this.iconScale === undefined) { this.iconScale = 0; } 
                    if (this.modifiable === undefined) { this.modifiable = false; } 
                    if (this.resizable === undefined) { this.resizable = false; } 
                    if (this.deformable === undefined) { this.deformable = false; } 
                    if (this.texturable === undefined) { this.texturable = false; } 
                    if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                    if (this.price === undefined) { this.price = null; } 
                    if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                    if (this.currency === undefined) { this.currency = null; } 
                    if (this.properties === undefined) { this.properties = null; } 
                    if (this.category === undefined) { this.category = null; } 
                    if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                    this.id = id;
                    this.name = name;
                    this.description = description;
                    this.information = information;
                    this.license = license;
                    this.tags = tags;
                    this.creationDate = creationDate;
                    this.grade = grade;
                    this.icon = icon;
                    this.planIcon = planIcon;
                    this.model = model;
                    this.width = width;
                    this.depth = depth;
                    this.height = height;
                    this.elevation = elevation;
                    this.dropOnTopElevation = dropOnTopElevation;
                    this.movable = movable;
                    this.doorOrWindow = doorOrWindow;
                    this.color = color;
                    this.staircaseCutOutShape = staircaseCutOutShape;
                    this.creator = creator;
                    this.horizontallyRotatable = horizontallyRotatable;
                    this.price = price;
                    this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                    this.currency = currency;
                    if (properties == null || /* size */Object.keys(properties).length === 0){
                        if (contents == null || /* size */Object.keys(contents).length === 0){
                            this.properties = /* emptyMap */{};
                        } else if (/* size */Object.keys(contents).length === 1){
                            this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                        } else {
                            this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                        }
                    } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                        this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                    } else {
                        this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                        if (contents != null){
                            /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                        }
                    }
                    if (modelRotation == null){
                        this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                    } else {
                        this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                    }
                    this.modelFlags = modelFlags;
                    this.modelSize = modelSize;
                    this.resizable = resizable;
                    this.deformable = deformable;
                    this.texturable = texturable;
                    this.iconYaw = iconYaw;
                    this.iconPitch = iconPitch;
                    this.iconScale = iconScale;
                    this.proportional = proportional;
                    this.modifiable = modifiable;
                }
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((doorOrWindow != null && doorOrWindow instanceof <any>Array && (doorOrWindow.length == 0 || doorOrWindow[0] == null ||doorOrWindow[0] instanceof Array)) || doorOrWindow === null) && ((typeof staircaseCutOutShape === 'boolean') || staircaseCutOutShape === null) && ((typeof color === 'number') || color === null) && ((typeof modelRotation === 'string') || modelRotation === null) && ((typeof modelFlags === 'boolean') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((typeof creator === 'boolean') || creator === null) && ((typeof resizable === 'boolean') || resizable === null) && ((deformable != null && deformable instanceof <any>Big) || deformable === null) && ((texturable != null && texturable instanceof <any>Big) || texturable === null) && ((typeof horizontallyRotatable === 'string') || horizontallyRotatable === null) && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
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
            let staircaseCutOutShape: any = __args[16];
            let modelRotation: any = __args[17];
            let backFaceShown: any = __args[18];
            let modelSize: any = __args[19];
            let creator: any = __args[20];
            let resizable: any = __args[21];
            let deformable: any = __args[22];
            let texturable: any = __args[23];
            let horizontallyRotatable: any = __args[24];
            let price: any = __args[25];
            let valueAddedTaxPercentage: any = __args[26];
            let currency: any = __args[27];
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
                        {
                            let __args = arguments;
                            let doorOrWindow: any = false;
                            let color: any = null;
                            let iconYaw: any = <number>Math.PI / 8;
                            let iconPitch: any = 0;
                            let iconScale: any = 1;
                            let proportional: any = true;
                            let modifiable: any = false;
                            if (this.id === undefined) { this.id = null; } 
                            if (this.name === undefined) { this.name = null; } 
                            if (this.description === undefined) { this.description = null; } 
                            if (this.information === undefined) { this.information = null; } 
                            if (this.license === undefined) { this.license = null; } 
                            if (this.tags === undefined) { this.tags = null; } 
                            if (this.creationDate === undefined) { this.creationDate = null; } 
                            if (this.grade === undefined) { this.grade = null; } 
                            if (this.icon === undefined) { this.icon = null; } 
                            if (this.planIcon === undefined) { this.planIcon = null; } 
                            if (this.model === undefined) { this.model = null; } 
                            if (this.width === undefined) { this.width = 0; } 
                            if (this.depth === undefined) { this.depth = 0; } 
                            if (this.height === undefined) { this.height = 0; } 
                            if (this.proportional === undefined) { this.proportional = false; } 
                            if (this.elevation === undefined) { this.elevation = 0; } 
                            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                            if (this.movable === undefined) { this.movable = false; } 
                            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                            if (this.modelRotation === undefined) { this.modelRotation = null; } 
                            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                            if (this.modelSize === undefined) { this.modelSize = null; } 
                            if (this.creator === undefined) { this.creator = null; } 
                            if (this.color === undefined) { this.color = null; } 
                            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                            if (this.iconScale === undefined) { this.iconScale = 0; } 
                            if (this.modifiable === undefined) { this.modifiable = false; } 
                            if (this.resizable === undefined) { this.resizable = false; } 
                            if (this.deformable === undefined) { this.deformable = false; } 
                            if (this.texturable === undefined) { this.texturable = false; } 
                            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                            if (this.price === undefined) { this.price = null; } 
                            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                            if (this.currency === undefined) { this.currency = null; } 
                            if (this.properties === undefined) { this.properties = null; } 
                            if (this.category === undefined) { this.category = null; } 
                            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                            this.id = id;
                            this.name = name;
                            this.description = description;
                            this.information = information;
                            this.license = license;
                            this.tags = tags;
                            this.creationDate = creationDate;
                            this.grade = grade;
                            this.icon = icon;
                            this.planIcon = planIcon;
                            this.model = model;
                            this.width = width;
                            this.depth = depth;
                            this.height = height;
                            this.elevation = elevation;
                            this.dropOnTopElevation = dropOnTopElevation;
                            this.movable = movable;
                            this.doorOrWindow = doorOrWindow;
                            this.color = color;
                            this.staircaseCutOutShape = staircaseCutOutShape;
                            this.creator = creator;
                            this.horizontallyRotatable = horizontallyRotatable;
                            this.price = price;
                            this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                            this.currency = currency;
                            if (properties == null || /* size */Object.keys(properties).length === 0){
                                if (contents == null || /* size */Object.keys(contents).length === 0){
                                    this.properties = /* emptyMap */{};
                                } else if (/* size */Object.keys(contents).length === 1){
                                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                                } else {
                                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                                }
                            } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                                this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                            } else {
                                this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                                if (contents != null){
                                    /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                                }
                            }
                            if (modelRotation == null){
                                this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                            } else {
                                this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                            }
                            this.modelFlags = modelFlags;
                            this.modelSize = modelSize;
                            this.resizable = resizable;
                            this.deformable = deformable;
                            this.texturable = texturable;
                            this.iconYaw = iconYaw;
                            this.iconPitch = iconPitch;
                            this.iconScale = iconScale;
                            this.proportional = proportional;
                            this.modifiable = modifiable;
                        }
                        if (this.id === undefined) { this.id = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.description === undefined) { this.description = null; } 
                        if (this.information === undefined) { this.information = null; } 
                        if (this.license === undefined) { this.license = null; } 
                        if (this.tags === undefined) { this.tags = null; } 
                        if (this.creationDate === undefined) { this.creationDate = null; } 
                        if (this.grade === undefined) { this.grade = null; } 
                        if (this.icon === undefined) { this.icon = null; } 
                        if (this.planIcon === undefined) { this.planIcon = null; } 
                        if (this.model === undefined) { this.model = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.depth === undefined) { this.depth = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.proportional === undefined) { this.proportional = false; } 
                        if (this.elevation === undefined) { this.elevation = 0; } 
                        if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                        if (this.movable === undefined) { this.movable = false; } 
                        if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                        if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                        if (this.modelRotation === undefined) { this.modelRotation = null; } 
                        if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                        if (this.modelSize === undefined) { this.modelSize = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.color === undefined) { this.color = null; } 
                        if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                        if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                        if (this.iconScale === undefined) { this.iconScale = 0; } 
                        if (this.modifiable === undefined) { this.modifiable = false; } 
                        if (this.resizable === undefined) { this.resizable = false; } 
                        if (this.deformable === undefined) { this.deformable = false; } 
                        if (this.texturable === undefined) { this.texturable = false; } 
                        if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                        if (this.price === undefined) { this.price = null; } 
                        if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                        if (this.currency === undefined) { this.currency = null; } 
                        if (this.properties === undefined) { this.properties = null; } 
                        if (this.category === undefined) { this.category = null; } 
                        if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                    }
                    if (this.id === undefined) { this.id = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.description === undefined) { this.description = null; } 
                    if (this.information === undefined) { this.information = null; } 
                    if (this.license === undefined) { this.license = null; } 
                    if (this.tags === undefined) { this.tags = null; } 
                    if (this.creationDate === undefined) { this.creationDate = null; } 
                    if (this.grade === undefined) { this.grade = null; } 
                    if (this.icon === undefined) { this.icon = null; } 
                    if (this.planIcon === undefined) { this.planIcon = null; } 
                    if (this.model === undefined) { this.model = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.depth === undefined) { this.depth = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.proportional === undefined) { this.proportional = false; } 
                    if (this.elevation === undefined) { this.elevation = 0; } 
                    if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                    if (this.movable === undefined) { this.movable = false; } 
                    if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                    if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                    if (this.modelRotation === undefined) { this.modelRotation = null; } 
                    if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                    if (this.modelSize === undefined) { this.modelSize = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.color === undefined) { this.color = null; } 
                    if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                    if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                    if (this.iconScale === undefined) { this.iconScale = 0; } 
                    if (this.modifiable === undefined) { this.modifiable = false; } 
                    if (this.resizable === undefined) { this.resizable = false; } 
                    if (this.deformable === undefined) { this.deformable = false; } 
                    if (this.texturable === undefined) { this.texturable = false; } 
                    if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                    if (this.price === undefined) { this.price = null; } 
                    if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                    if (this.currency === undefined) { this.currency = null; } 
                    if (this.properties === undefined) { this.properties = null; } 
                    if (this.category === undefined) { this.category = null; } 
                    if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                }
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((typeof information === 'string') || information === null) && ((license != null && license instanceof <any>Array && (license.length == 0 || license[0] == null ||(typeof license[0] === 'string'))) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((grade != null && (grade.constructor != null && grade.constructor["__interfaces"] != null && grade.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || grade === null) && ((icon != null && (icon.constructor != null && icon.constructor["__interfaces"] != null && icon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || icon === null) && ((planIcon != null && (planIcon.constructor != null && planIcon.constructor["__interfaces"] != null && planIcon.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || planIcon === null) && ((typeof model === 'number') || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'number') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((typeof movable === 'string') || movable === null) && ((doorOrWindow != null && doorOrWindow instanceof <any>Array && (doorOrWindow.length == 0 || doorOrWindow[0] == null ||doorOrWindow[0] instanceof Array)) || doorOrWindow === null) && ((typeof staircaseCutOutShape === 'boolean') || staircaseCutOutShape === null) && ((typeof color === 'string') || color === null) && ((typeof modelRotation === 'boolean') || modelRotation === null) && ((typeof modelFlags === 'boolean') || modelFlags === null) && ((typeof modelSize === 'boolean') || modelSize === null) && ((creator != null && creator instanceof <any>Big) || creator === null) && ((resizable != null && resizable instanceof <any>Big) || resizable === null) && ((typeof deformable === 'string') || deformable === null) && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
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
            let staircaseCutOutShape: any = __args[16];
            let modelRotation: any = __args[17];
            let backFaceShown: any = __args[18];
            let creator: any = __args[19];
            let resizable: any = __args[20];
            let deformable: any = __args[21];
            let texturable: any = __args[22];
            let price: any = __args[23];
            let valueAddedTaxPercentage: any = __args[24];
            let currency: any = __args[25];
            {
                let __args = arguments;
                let modelSize: any = null;
                let horizontallyRotatable: any = true;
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
                            {
                                let __args = arguments;
                                let doorOrWindow: any = false;
                                let color: any = null;
                                let iconYaw: any = <number>Math.PI / 8;
                                let iconPitch: any = 0;
                                let iconScale: any = 1;
                                let proportional: any = true;
                                let modifiable: any = false;
                                if (this.id === undefined) { this.id = null; } 
                                if (this.name === undefined) { this.name = null; } 
                                if (this.description === undefined) { this.description = null; } 
                                if (this.information === undefined) { this.information = null; } 
                                if (this.license === undefined) { this.license = null; } 
                                if (this.tags === undefined) { this.tags = null; } 
                                if (this.creationDate === undefined) { this.creationDate = null; } 
                                if (this.grade === undefined) { this.grade = null; } 
                                if (this.icon === undefined) { this.icon = null; } 
                                if (this.planIcon === undefined) { this.planIcon = null; } 
                                if (this.model === undefined) { this.model = null; } 
                                if (this.width === undefined) { this.width = 0; } 
                                if (this.depth === undefined) { this.depth = 0; } 
                                if (this.height === undefined) { this.height = 0; } 
                                if (this.proportional === undefined) { this.proportional = false; } 
                                if (this.elevation === undefined) { this.elevation = 0; } 
                                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                                if (this.movable === undefined) { this.movable = false; } 
                                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                                if (this.modelSize === undefined) { this.modelSize = null; } 
                                if (this.creator === undefined) { this.creator = null; } 
                                if (this.color === undefined) { this.color = null; } 
                                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                                if (this.iconScale === undefined) { this.iconScale = 0; } 
                                if (this.modifiable === undefined) { this.modifiable = false; } 
                                if (this.resizable === undefined) { this.resizable = false; } 
                                if (this.deformable === undefined) { this.deformable = false; } 
                                if (this.texturable === undefined) { this.texturable = false; } 
                                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                                if (this.price === undefined) { this.price = null; } 
                                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                                if (this.currency === undefined) { this.currency = null; } 
                                if (this.properties === undefined) { this.properties = null; } 
                                if (this.category === undefined) { this.category = null; } 
                                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                                this.id = id;
                                this.name = name;
                                this.description = description;
                                this.information = information;
                                this.license = license;
                                this.tags = tags;
                                this.creationDate = creationDate;
                                this.grade = grade;
                                this.icon = icon;
                                this.planIcon = planIcon;
                                this.model = model;
                                this.width = width;
                                this.depth = depth;
                                this.height = height;
                                this.elevation = elevation;
                                this.dropOnTopElevation = dropOnTopElevation;
                                this.movable = movable;
                                this.doorOrWindow = doorOrWindow;
                                this.color = color;
                                this.staircaseCutOutShape = staircaseCutOutShape;
                                this.creator = creator;
                                this.horizontallyRotatable = horizontallyRotatable;
                                this.price = price;
                                this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                                this.currency = currency;
                                if (properties == null || /* size */Object.keys(properties).length === 0){
                                    if (contents == null || /* size */Object.keys(contents).length === 0){
                                        this.properties = /* emptyMap */{};
                                    } else if (/* size */Object.keys(contents).length === 1){
                                        this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                                    } else {
                                        this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                                    }
                                } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                                } else {
                                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                                    if (contents != null){
                                        /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                                    }
                                }
                                if (modelRotation == null){
                                    this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                                } else {
                                    this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                                }
                                this.modelFlags = modelFlags;
                                this.modelSize = modelSize;
                                this.resizable = resizable;
                                this.deformable = deformable;
                                this.texturable = texturable;
                                this.iconYaw = iconYaw;
                                this.iconPitch = iconPitch;
                                this.iconScale = iconScale;
                                this.proportional = proportional;
                                this.modifiable = modifiable;
                            }
                            if (this.id === undefined) { this.id = null; } 
                            if (this.name === undefined) { this.name = null; } 
                            if (this.description === undefined) { this.description = null; } 
                            if (this.information === undefined) { this.information = null; } 
                            if (this.license === undefined) { this.license = null; } 
                            if (this.tags === undefined) { this.tags = null; } 
                            if (this.creationDate === undefined) { this.creationDate = null; } 
                            if (this.grade === undefined) { this.grade = null; } 
                            if (this.icon === undefined) { this.icon = null; } 
                            if (this.planIcon === undefined) { this.planIcon = null; } 
                            if (this.model === undefined) { this.model = null; } 
                            if (this.width === undefined) { this.width = 0; } 
                            if (this.depth === undefined) { this.depth = 0; } 
                            if (this.height === undefined) { this.height = 0; } 
                            if (this.proportional === undefined) { this.proportional = false; } 
                            if (this.elevation === undefined) { this.elevation = 0; } 
                            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                            if (this.movable === undefined) { this.movable = false; } 
                            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                            if (this.modelRotation === undefined) { this.modelRotation = null; } 
                            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                            if (this.modelSize === undefined) { this.modelSize = null; } 
                            if (this.creator === undefined) { this.creator = null; } 
                            if (this.color === undefined) { this.color = null; } 
                            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                            if (this.iconScale === undefined) { this.iconScale = 0; } 
                            if (this.modifiable === undefined) { this.modifiable = false; } 
                            if (this.resizable === undefined) { this.resizable = false; } 
                            if (this.deformable === undefined) { this.deformable = false; } 
                            if (this.texturable === undefined) { this.texturable = false; } 
                            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                            if (this.price === undefined) { this.price = null; } 
                            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                            if (this.currency === undefined) { this.currency = null; } 
                            if (this.properties === undefined) { this.properties = null; } 
                            if (this.category === undefined) { this.category = null; } 
                            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                        }
                        if (this.id === undefined) { this.id = null; } 
                        if (this.name === undefined) { this.name = null; } 
                        if (this.description === undefined) { this.description = null; } 
                        if (this.information === undefined) { this.information = null; } 
                        if (this.license === undefined) { this.license = null; } 
                        if (this.tags === undefined) { this.tags = null; } 
                        if (this.creationDate === undefined) { this.creationDate = null; } 
                        if (this.grade === undefined) { this.grade = null; } 
                        if (this.icon === undefined) { this.icon = null; } 
                        if (this.planIcon === undefined) { this.planIcon = null; } 
                        if (this.model === undefined) { this.model = null; } 
                        if (this.width === undefined) { this.width = 0; } 
                        if (this.depth === undefined) { this.depth = 0; } 
                        if (this.height === undefined) { this.height = 0; } 
                        if (this.proportional === undefined) { this.proportional = false; } 
                        if (this.elevation === undefined) { this.elevation = 0; } 
                        if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                        if (this.movable === undefined) { this.movable = false; } 
                        if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                        if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                        if (this.modelRotation === undefined) { this.modelRotation = null; } 
                        if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                        if (this.modelSize === undefined) { this.modelSize = null; } 
                        if (this.creator === undefined) { this.creator = null; } 
                        if (this.color === undefined) { this.color = null; } 
                        if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                        if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                        if (this.iconScale === undefined) { this.iconScale = 0; } 
                        if (this.modifiable === undefined) { this.modifiable = false; } 
                        if (this.resizable === undefined) { this.resizable = false; } 
                        if (this.deformable === undefined) { this.deformable = false; } 
                        if (this.texturable === undefined) { this.texturable = false; } 
                        if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                        if (this.price === undefined) { this.price = null; } 
                        if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                        if (this.currency === undefined) { this.currency = null; } 
                        if (this.properties === undefined) { this.properties = null; } 
                        if (this.category === undefined) { this.category = null; } 
                        if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                    }
                    if (this.id === undefined) { this.id = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.description === undefined) { this.description = null; } 
                    if (this.information === undefined) { this.information = null; } 
                    if (this.license === undefined) { this.license = null; } 
                    if (this.tags === undefined) { this.tags = null; } 
                    if (this.creationDate === undefined) { this.creationDate = null; } 
                    if (this.grade === undefined) { this.grade = null; } 
                    if (this.icon === undefined) { this.icon = null; } 
                    if (this.planIcon === undefined) { this.planIcon = null; } 
                    if (this.model === undefined) { this.model = null; } 
                    if (this.width === undefined) { this.width = 0; } 
                    if (this.depth === undefined) { this.depth = 0; } 
                    if (this.height === undefined) { this.height = 0; } 
                    if (this.proportional === undefined) { this.proportional = false; } 
                    if (this.elevation === undefined) { this.elevation = 0; } 
                    if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                    if (this.movable === undefined) { this.movable = false; } 
                    if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                    if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                    if (this.modelRotation === undefined) { this.modelRotation = null; } 
                    if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                    if (this.modelSize === undefined) { this.modelSize = null; } 
                    if (this.creator === undefined) { this.creator = null; } 
                    if (this.color === undefined) { this.color = null; } 
                    if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                    if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                    if (this.iconScale === undefined) { this.iconScale = 0; } 
                    if (this.modifiable === undefined) { this.modifiable = false; } 
                    if (this.resizable === undefined) { this.resizable = false; } 
                    if (this.deformable === undefined) { this.deformable = false; } 
                    if (this.texturable === undefined) { this.texturable = false; } 
                    if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                    if (this.price === undefined) { this.price = null; } 
                    if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                    if (this.currency === undefined) { this.currency = null; } 
                    if (this.properties === undefined) { this.properties = null; } 
                    if (this.category === undefined) { this.category = null; } 
                    if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                }
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((name != null && (name.constructor != null && name.constructor["__interfaces"] != null && name.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || name === null) && ((description != null && (description.constructor != null && description.constructor["__interfaces"] != null && description.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || description === null) && ((typeof information === 'number') || information === null) && ((typeof license === 'number') || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'boolean') || grade === null) && ((typeof icon === 'string') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((model != null && model instanceof <any>Array && (model.length == 0 || model[0] == null ||model[0] instanceof Array)) || model === null) && ((typeof width === 'number') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'string') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'number') || dropOnTopElevation === null) && ((typeof movable === 'number') || movable === null) && ((typeof doorOrWindow === 'boolean') || doorOrWindow === null) && staircaseCutOutShape === undefined && color === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let name: any = __args[0];
            let icon: any = __args[1];
            let model: any = __args[2];
            let width: any = __args[3];
            let depth: any = __args[4];
            let height: any = __args[5];
            let elevation: any = __args[6];
            let movable: any = __args[7];
            let staircaseCutOutShape: any = __args[8];
            let color: any = __args[9];
            let modelRotation: any = __args[10];
            let modelFlags: any = __args[11];
            let modelSize: any = __args[12];
            let creator: any = __args[13];
            let iconYaw: any = __args[14];
            let iconPitch: any = __args[15];
            let iconScale: any = __args[16];
            let proportional: any = __args[17];
            {
                let __args = arguments;
                let id: any = null;
                let description: any = null;
                let information: any = null;
                let license: any = null;
                let tags: any = [];
                let creationDate: any = /* currentTimeMillis */Date.now();
                let grade: any = null;
                let planIcon: any = null;
                let dropOnTopElevation: any = 1.0;
                let doorOrWindow: any = false;
                let resizable: any = true;
                let deformable: any = true;
                let texturable: any = true;
                let horizontallyRotatable: any = true;
                let price: any = null;
                let valueAddedTaxPercentage: any = null;
                let currency: any = null;
                let properties: any = null;
                let contents: any = null;
                let modifiable: any = true;
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                this.id = id;
                this.name = name;
                this.description = description;
                this.information = information;
                this.license = license;
                this.tags = tags;
                this.creationDate = creationDate;
                this.grade = grade;
                this.icon = icon;
                this.planIcon = planIcon;
                this.model = model;
                this.width = width;
                this.depth = depth;
                this.height = height;
                this.elevation = elevation;
                this.dropOnTopElevation = dropOnTopElevation;
                this.movable = movable;
                this.doorOrWindow = doorOrWindow;
                this.color = color;
                this.staircaseCutOutShape = staircaseCutOutShape;
                this.creator = creator;
                this.horizontallyRotatable = horizontallyRotatable;
                this.price = price;
                this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                this.currency = currency;
                if (properties == null || /* size */Object.keys(properties).length === 0){
                    if (contents == null || /* size */Object.keys(contents).length === 0){
                        this.properties = /* emptyMap */{};
                    } else if (/* size */Object.keys(contents).length === 1){
                        this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                    } else {
                        this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                    }
                } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                } else {
                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                    if (contents != null){
                        /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                    }
                }
                if (modelRotation == null){
                    this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                } else {
                    this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                }
                this.modelFlags = modelFlags;
                this.modelSize = modelSize;
                this.resizable = resizable;
                this.deformable = deformable;
                this.texturable = texturable;
                this.iconYaw = iconYaw;
                this.iconPitch = iconPitch;
                this.iconScale = iconScale;
                this.proportional = proportional;
                this.modifiable = modifiable;
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((information != null && (information.constructor != null && information.constructor["__interfaces"] != null && information.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || information === null) && ((license != null && (license.constructor != null && license.constructor["__interfaces"] != null && license.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || license === null) && ((tags != null && (tags.constructor != null && tags.constructor["__interfaces"] != null && tags.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((typeof model === 'boolean') || model === null) && ((width != null && width instanceof <any>Array && (width.length == 0 || width[0] == null ||width[0] instanceof Array)) || width === null) && ((typeof depth === 'string') || depth === null) && ((typeof height === 'boolean') || height === null) && ((typeof elevation === 'boolean') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && ((movable != null && movable instanceof <any>Big) || movable === null) && ((doorOrWindow != null && doorOrWindow instanceof <any>Big) || doorOrWindow === null) && staircaseCutOutShape === undefined && color === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let icon: any = __args[3];
            let planIcon: any = __args[4];
            let model: any = __args[5];
            let width: any = __args[6];
            let depth: any = __args[7];
            let height: any = __args[8];
            let elevation: any = __args[9];
            let movable: any = __args[10];
            let modelRotation: any = __args[11];
            let creator: any = __args[12];
            let resizable: any = __args[13];
            let deformable: any = __args[14];
            let texturable: any = __args[15];
            let price: any = __args[16];
            let valueAddedTaxPercentage: any = __args[17];
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((name != null && (name.constructor != null && name.constructor["__interfaces"] != null && name.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || name === null) && ((description != null && (description.constructor != null && description.constructor["__interfaces"] != null && description.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || description === null) && ((typeof information === 'number') || information === null) && ((typeof license === 'number') || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'boolean') || grade === null) && ((typeof icon === 'string') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((model != null && model instanceof <any>Array && (model.length == 0 || model[0] == null ||model[0] instanceof Array)) || model === null) && ((typeof width === 'boolean') || width === null) && ((typeof depth === 'number') || depth === null) && ((typeof height === 'string') || height === null) && ((typeof elevation === 'number') || elevation === null) && ((typeof dropOnTopElevation === 'boolean') || dropOnTopElevation === null) && movable === undefined && doorOrWindow === undefined && staircaseCutOutShape === undefined && color === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let name: any = __args[0];
            let icon: any = __args[1];
            let model: any = __args[2];
            let width: any = __args[3];
            let depth: any = __args[4];
            let height: any = __args[5];
            let elevation: any = __args[6];
            let movable: any = __args[7];
            let staircaseCutOutShape: any = __args[8];
            let color: any = __args[9];
            let modelRotation: any = __args[10];
            let backFaceShown: any = __args[11];
            let modelSize: any = __args[12];
            let creator: any = __args[13];
            let iconYaw: any = __args[14];
            let proportional: any = __args[15];
            {
                let __args = arguments;
                let id: any = null;
                let description: any = null;
                let information: any = null;
                let license: any = null;
                let tags: any = [];
                let creationDate: any = /* currentTimeMillis */Date.now();
                let grade: any = null;
                let planIcon: any = null;
                let dropOnTopElevation: any = 1.0;
                let doorOrWindow: any = false;
                let modelFlags: any = backFaceShown ? PieceOfFurniture.SHOW_BACK_FACE : 0;
                let resizable: any = true;
                let deformable: any = true;
                let texturable: any = true;
                let horizontallyRotatable: any = true;
                let price: any = null;
                let valueAddedTaxPercentage: any = null;
                let currency: any = null;
                let properties: any = null;
                let contents: any = null;
                let iconPitch: any = <number>(-Math.PI / 16);
                let iconScale: any = 1;
                let modifiable: any = true;
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
                this.id = id;
                this.name = name;
                this.description = description;
                this.information = information;
                this.license = license;
                this.tags = tags;
                this.creationDate = creationDate;
                this.grade = grade;
                this.icon = icon;
                this.planIcon = planIcon;
                this.model = model;
                this.width = width;
                this.depth = depth;
                this.height = height;
                this.elevation = elevation;
                this.dropOnTopElevation = dropOnTopElevation;
                this.movable = movable;
                this.doorOrWindow = doorOrWindow;
                this.color = color;
                this.staircaseCutOutShape = staircaseCutOutShape;
                this.creator = creator;
                this.horizontallyRotatable = horizontallyRotatable;
                this.price = price;
                this.valueAddedTaxPercentage = valueAddedTaxPercentage;
                this.currency = currency;
                if (properties == null || /* size */Object.keys(properties).length === 0){
                    if (contents == null || /* size */Object.keys(contents).length === 0){
                        this.properties = /* emptyMap */{};
                    } else if (/* size */Object.keys(contents).length === 1){
                        this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any><any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(contents)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(contents)).next());
                    } else {
                        this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(contents));
                    }
                } else if (/* size */Object.keys(properties).length === 1 && (contents == null || /* size */Object.keys(contents).length === 0)){
                    this.properties = /* singletonMap */(k => { let o = {}; o[k] = <any>/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* values */(obj => Object.keys(obj).map(key => obj[key]))(properties)).next(); return o; })(/* iterator */((a) => { var i = 0; return { next: function() { return i<a.length?a[i++]:null; }, hasNext: function() { return i<a.length; }}})(/* keySet */Object.keys(properties)).next());
                } else {
                    this.properties = <any>(((o) => { let r = {}; for(let p in o) r[p]=o[p]; return r; })(properties));
                    if (contents != null){
                        /* putAll */(function (m, n) {for (var i in n)  m [i] = n [i];})(this.properties,contents);
                    }
                }
                if (modelRotation == null){
                    this.modelRotation = PieceOfFurniture.IDENTITY_ROTATION_$LI$();
                } else {
                    this.modelRotation = CatalogPieceOfFurniture.deepClone(modelRotation);
                }
                this.modelFlags = modelFlags;
                this.modelSize = modelSize;
                this.resizable = resizable;
                this.deformable = deformable;
                this.texturable = texturable;
                this.iconYaw = iconYaw;
                this.iconPitch = iconPitch;
                this.iconScale = iconScale;
                this.proportional = proportional;
                this.modifiable = modifiable;
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((information != null && (information.constructor != null && information.constructor["__interfaces"] != null && information.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || information === null) && ((license != null && (license.constructor != null && license.constructor["__interfaces"] != null && license.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || license === null) && ((tags != null && (tags.constructor != null && tags.constructor["__interfaces"] != null && tags.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'number') || planIcon === null) && ((typeof model === 'boolean') || model === null) && ((width != null && width instanceof <any>Array && (width.length == 0 || width[0] == null ||width[0] instanceof Array)) || width === null) && ((typeof depth === 'string') || depth === null) && ((typeof height === 'boolean') || height === null) && ((elevation != null && elevation instanceof <any>Big) || elevation === null) && ((dropOnTopElevation != null && dropOnTopElevation instanceof <any>Big) || dropOnTopElevation === null) && movable === undefined && doorOrWindow === undefined && staircaseCutOutShape === undefined && color === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let icon: any = __args[3];
            let planIcon: any = __args[4];
            let model: any = __args[5];
            let width: any = __args[6];
            let depth: any = __args[7];
            let height: any = __args[8];
            let elevation: any = __args[9];
            let movable: any = __args[10];
            let modelRotation: any = __args[11];
            let creator: any = __args[12];
            let resizable: any = __args[13];
            let price: any = __args[14];
            let valueAddedTaxPercentage: any = __args[15];
            {
                let __args = arguments;
                let deformable: any = true;
                let texturable: any = true;
                if (this.id === undefined) { this.id = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.description === undefined) { this.description = null; } 
                if (this.information === undefined) { this.information = null; } 
                if (this.license === undefined) { this.license = null; } 
                if (this.tags === undefined) { this.tags = null; } 
                if (this.creationDate === undefined) { this.creationDate = null; } 
                if (this.grade === undefined) { this.grade = null; } 
                if (this.icon === undefined) { this.icon = null; } 
                if (this.planIcon === undefined) { this.planIcon = null; } 
                if (this.model === undefined) { this.model = null; } 
                if (this.width === undefined) { this.width = 0; } 
                if (this.depth === undefined) { this.depth = 0; } 
                if (this.height === undefined) { this.height = 0; } 
                if (this.proportional === undefined) { this.proportional = false; } 
                if (this.elevation === undefined) { this.elevation = 0; } 
                if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
                if (this.movable === undefined) { this.movable = false; } 
                if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
                if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
                if (this.modelRotation === undefined) { this.modelRotation = null; } 
                if (this.modelFlags === undefined) { this.modelFlags = 0; } 
                if (this.modelSize === undefined) { this.modelSize = null; } 
                if (this.creator === undefined) { this.creator = null; } 
                if (this.color === undefined) { this.color = null; } 
                if (this.iconYaw === undefined) { this.iconYaw = 0; } 
                if (this.iconPitch === undefined) { this.iconPitch = 0; } 
                if (this.iconScale === undefined) { this.iconScale = 0; } 
                if (this.modifiable === undefined) { this.modifiable = false; } 
                if (this.resizable === undefined) { this.resizable = false; } 
                if (this.deformable === undefined) { this.deformable = false; } 
                if (this.texturable === undefined) { this.texturable = false; } 
                if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
                if (this.price === undefined) { this.price = null; } 
                if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
                if (this.currency === undefined) { this.currency = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.category === undefined) { this.category = null; } 
                if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
            }
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else if (((typeof id === 'string') || id === null) && ((typeof name === 'string') || name === null) && ((typeof description === 'string') || description === null) && ((information != null && (information.constructor != null && information.constructor["__interfaces"] != null && information.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || information === null) && ((license != null && (license.constructor != null && license.constructor["__interfaces"] != null && license.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)) || license === null) && ((typeof tags === 'number') || tags === null) && ((typeof creationDate === 'number') || creationDate === null) && ((typeof grade === 'number') || grade === null) && ((typeof icon === 'number') || icon === null) && ((typeof planIcon === 'boolean') || planIcon === null) && ((typeof model === 'boolean') || model === null) && ((width != null && width instanceof <any>Array && (width.length == 0 || width[0] == null ||width[0] instanceof Array)) || width === null) && ((typeof depth === 'string') || depth === null) && ((typeof height === 'boolean') || height === null) && ((elevation != null && elevation instanceof <any>Big) || elevation === null) && ((dropOnTopElevation != null && dropOnTopElevation instanceof <any>Big) || dropOnTopElevation === null) && movable === undefined && doorOrWindow === undefined && staircaseCutOutShape === undefined && color === undefined && modelRotation === undefined && modelFlags === undefined && modelSize === undefined && creator === undefined && resizable === undefined && deformable === undefined && texturable === undefined && horizontallyRotatable === undefined && price === undefined && valueAddedTaxPercentage === undefined && currency === undefined && properties === undefined && contents === undefined && iconYaw === undefined && iconPitch === undefined && iconScale === undefined && proportional === undefined && modifiable === undefined) {
            let __args = arguments;
            let icon: any = __args[3];
            let model: any = __args[4];
            let width: any = __args[5];
            let depth: any = __args[6];
            let height: any = __args[7];
            let elevation: any = __args[8];
            let movable: any = __args[9];
            let doorOrWindow: any = __args[10];
            let modelRotation: any = __args[11];
            let creator: any = __args[12];
            let resizable: any = __args[13];
            let price: any = __args[14];
            let valueAddedTaxPercentage: any = __args[15];
            if (this.id === undefined) { this.id = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.description === undefined) { this.description = null; } 
            if (this.information === undefined) { this.information = null; } 
            if (this.license === undefined) { this.license = null; } 
            if (this.tags === undefined) { this.tags = null; } 
            if (this.creationDate === undefined) { this.creationDate = null; } 
            if (this.grade === undefined) { this.grade = null; } 
            if (this.icon === undefined) { this.icon = null; } 
            if (this.planIcon === undefined) { this.planIcon = null; } 
            if (this.model === undefined) { this.model = null; } 
            if (this.width === undefined) { this.width = 0; } 
            if (this.depth === undefined) { this.depth = 0; } 
            if (this.height === undefined) { this.height = 0; } 
            if (this.proportional === undefined) { this.proportional = false; } 
            if (this.elevation === undefined) { this.elevation = 0; } 
            if (this.dropOnTopElevation === undefined) { this.dropOnTopElevation = 0; } 
            if (this.movable === undefined) { this.movable = false; } 
            if (this.doorOrWindow === undefined) { this.doorOrWindow = false; } 
            if (this.staircaseCutOutShape === undefined) { this.staircaseCutOutShape = null; } 
            if (this.modelRotation === undefined) { this.modelRotation = null; } 
            if (this.modelFlags === undefined) { this.modelFlags = 0; } 
            if (this.modelSize === undefined) { this.modelSize = null; } 
            if (this.creator === undefined) { this.creator = null; } 
            if (this.color === undefined) { this.color = null; } 
            if (this.iconYaw === undefined) { this.iconYaw = 0; } 
            if (this.iconPitch === undefined) { this.iconPitch = 0; } 
            if (this.iconScale === undefined) { this.iconScale = 0; } 
            if (this.modifiable === undefined) { this.modifiable = false; } 
            if (this.resizable === undefined) { this.resizable = false; } 
            if (this.deformable === undefined) { this.deformable = false; } 
            if (this.texturable === undefined) { this.texturable = false; } 
            if (this.horizontallyRotatable === undefined) { this.horizontallyRotatable = false; } 
            if (this.price === undefined) { this.price = null; } 
            if (this.valueAddedTaxPercentage === undefined) { this.valueAddedTaxPercentage = null; } 
            if (this.currency === undefined) { this.currency = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.category === undefined) { this.category = null; } 
            if (this.filterCollationKey === undefined) { this.filterCollationKey = null; } 
        } else throw new Error('invalid overload');
    }

    /**
     * Returns the ID of this piece of furniture or <code>null</code>.
     * @return {string}
     */
    public getId(): string {
        return this.id;
    }

    /**
     * Returns the name of this piece of furniture.
     * @return {string}
     */
    public getName(): string {
        return this.name;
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
     * Returns the additional information associated to this piece, or <code>null</code>.
     * @return {string}
     */
    public getInformation(): string {
        return this.information;
    }

    /**
     * Returns the license associated to this piece, or <code>null</code>.
     * @return {string}
     */
    public getLicense(): string {
        return this.license;
    }

    /**
     * Returns the tags associated to this piece.
     * @return {java.lang.String[]}
     */
    public getTags(): string[] {
        return this.tags;
    }

    /**
     * Returns the creation date of this piece in milliseconds since the epoch,
     * or <code>null</code> if no date is given to this piece.
     * @return {number}
     */
    public getCreationDate(): number {
        return this.creationDate;
    }

    /**
     * Returns the grade of this piece, or <code>null</code> if no grade is given to this piece.
     * @return {number}
     */
    public getGrade(): number {
        return this.grade;
    }

    /**
     * Returns the depth of this piece of furniture.
     * @return {number}
     */
    public getDepth(): number {
        return this.depth;
    }

    /**
     * Returns the height of this piece of furniture.
     * @return {number}
     */
    public getHeight(): number {
        return this.height;
    }

    /**
     * Returns the width of this piece of furniture.
     * @return {number}
     */
    public getWidth(): number {
        return this.width;
    }

    /**
     * Returns the elevation of this piece of furniture.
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
     * Returns <code>true</code> if this piece of furniture is movable.
     * @return {boolean}
     */
    public isMovable(): boolean {
        return this.movable;
    }

    /**
     * Returns <code>true</code> if this piece of furniture is a door or a window.
     * As this method existed before {@linkplain CatalogDoorOrWindow CatalogDoorOrWindow} class,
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
     * Returns the icon of this piece of furniture displayed in plan or <code>null</code>.
     * @return {Object}
     */
    public getPlanIcon(): Content {
        return this.planIcon;
    }

    /**
     * Returns the 3D model of this piece of furniture.
     * @return {Object}
     */
    public getModel(): Content {
        return this.model;
    }

    /**
     * Returns the flags which should be applied to the 3D model of this piece of furniture.
     * @return {number}
     */
    public getModelFlags(): number {
        return this.modelFlags;
    }

    /**
     * Returns the size of the 3D model of this piece of furniture.
     * @return {number}
     */
    public getModelSize(): number {
        return this.modelSize;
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
     * Returns a deep copy of the given array.
     * @param {float[][]} array
     * @return {float[][]}
     * @private
     */
    static deepClone(array: number[][]): number[][] {
        const clone: number[][] = (s => { let a=[]; while(s-->0) a.push(null); return a; })(array.length);
        for(let i: number = 0; i < array.length; i++) {{
            clone[i] = /* clone */array[i].slice(0);
        };}
        return clone;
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
     * Returns the creator of this piece.
     * @return {string}
     */
    public getCreator(): string {
        return this.creator;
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
     * Returns the color of this piece of furniture.
     * @return {number}
     */
    public getColor(): number {
        return this.color;
    }

    /**
     * Returns the yaw angle used to create the piece icon.
     * @return {number}
     */
    public getIconYaw(): number {
        return this.iconYaw;
    }

    /**
     * Returns the pitch angle used to create the piece icon.
     * @return {number}
     */
    public getIconPitch(): number {
        return this.iconPitch;
    }

    /**
     * Returns the scale used to create the piece icon.
     * @return {number}
     */
    public getIconScale(): number {
        return this.iconScale;
    }

    /**
     * Returns <code>true</code> if size proportions should be kept.
     * @return {boolean}
     */
    public isProportional(): boolean {
        return this.proportional;
    }

    /**
     * Returns <code>true</code> if this piece is modifiable (not read from resources).
     * @return {boolean}
     */
    public isModifiable(): boolean {
        return this.modifiable;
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
     * Returns the Value Added Tax percentage applied to the price of this piece of furniture.
     * @return {Big}
     */
    public getValueAddedTaxPercentage(): Big {
        return this.valueAddedTaxPercentage;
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
     * Returns the value of an additional property <code>name</code> of this piece.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist or if it's not a string.
     * @param {string} name
     */
    public getProperty(name: string): string {
        const propertyValue: any = /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name);
        if (typeof propertyValue === 'string'){
            return <string>propertyValue;
        } else {
            return null;
        }
    }

    /**
     * Returns the names of the additional properties of this piece.
     * @return {string[]} a collection of all the names of the properties
     */
    public getPropertyNames(): Array<string> {
        return /* keySet */Object.keys(this.properties);
    }

    /**
     * Returns the value of an additional content <code>name</code> associated to this piece.
     * @return {Object} the value of the content or <code>null</code> if it doesn't exist or if it's not a content.
     * @param {string} name
     */
    public getContentProperty(name: string): Content {
        const propertyValue: any = /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name);
        if (propertyValue != null && (propertyValue.constructor != null && propertyValue.constructor["__interfaces"] != null && propertyValue.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0)){
            return <Content><any>propertyValue;
        } else {
            return null;
        }
    }

    /**
     * Returns <code>true</code> if the type of given additional property is a content.
     * @param {string} name
     * @return {boolean}
     */
    public isContentProperty(name: string): boolean {
        return (/* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name) != null && (/* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor != null && /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor["__interfaces"] != null && /* get */((m,k) => m[k]===undefined?null:m[k])(this.properties, name).constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Content") >= 0));
    }

    /**
     * Returns the category of this piece of furniture.
     * @return {FurnitureCategory}
     */
    public getCategory(): FurnitureCategory {
        return this.category;
    }

    /**
     * Sets the category of this piece of furniture.
     * @param {FurnitureCategory} category
     * @private
     */
    setCategory(category: FurnitureCategory) {
        this.category = category;
    }

    /**
     * Returns <code>true</code> if this piece and the one in parameter are the same objects.
     * Note that, from version 3.6, two pieces of furniture can have the same name.
     * @param {Object} obj
     * @return {boolean}
     */
    public equals(obj: any): boolean {
        return /* equals */(<any>((o1: any, o2: any) => o1 && o1.equals ? o1.equals(o2) : o1 === o2)(this,obj));
    }

    /**
     * Returns default hash code.
     * @return {number}
     */
    public hashCode(): number {
        return /* hashCode */(<any>((o: any) => { if (o.hashCode) { return o.hashCode(); } else { return o.toString().split('').reduce((prevHash, currVal) => (((prevHash << 5) - prevHash) + currVal.charCodeAt(0))|0, 0); }})(this));
    }

    /**
     * Compares the names of this piece and the one in parameter.
     * @param {CatalogPieceOfFurniture} piece
     * @return {number}
     */
    public compareTo(piece: CatalogPieceOfFurniture): number {
        const nameComparison: number = CatalogPieceOfFurniture.COMPARATOR_$LI$().compare(this.name, piece.name);
        if (nameComparison !== 0){
            return nameComparison;
        } else {
            return this.modifiable === piece.modifiable ? 0 : (this.modifiable ? 1 : -1);
        }
    }

    /**
     * Returns <code>true</code> if this piece matches the given <code>filter</code> text.
     * Each substring of the <code>filter</code> is considered as a search criterion that can match
     * the name, the category name, the creator, the license, the description or the tags of this piece.
     * @param {string} filter
     * @return {boolean}
     */
    public matchesFilter(filter: string): boolean {
        const filterCriteriaCollationKeys: number[][] = this.getFilterCollationKeys(filter);
        let checkedCriteria: number = 0;
        if (filterCriteriaCollationKeys.length > 0){
            const furnitureCollationKey: number[] = this.getPieceOfFurnitureCollationKey();
            for(let i: number = 0; i < filterCriteriaCollationKeys.length; i++) {{
                if (this.isSubCollationKey(furnitureCollationKey, filterCriteriaCollationKeys[i], 0)){
                    checkedCriteria++;
                } else {
                    break;
                }
            };}
        }
        return checkedCriteria === filterCriteriaCollationKeys.length;
    }

    /**
     * Returns the collation key bytes of each criterion in the given <code>filter</code>.
     * @param {string} filter
     * @return {byte[][]}
     * @private
     */
    /*private*/ getFilterCollationKeys(filter: string): number[][] {
        if (filter.length === 0){
            return CatalogPieceOfFurniture.EMPTY_CRITERIA_$LI$();
        }
        let filterCollationKeys: number[][] = /* get */((m,k) => m[k]===undefined?null:m[k])(CatalogPieceOfFurniture.recentFilters_$LI$(), filter);
        if (filterCollationKeys == null){
            // Java: filter.split("\\s|\\p{Punct}|\\|"): [ \t\n\x0B\f\r] or one of the 32 ASCII punctuation characters (docs/FORK.md, "Defects fixed after the conversion")
            const filterCriteria: string[] = filter.split(/[ \t\n\v\f\r!-\/:-@\[-`{-~]/);
            const filterCriteriaCollationKeys: Array<number[]> = <any>([]);
            for(let index = 0; index < filterCriteria.length; index++) {
                let criterion = filterCriteria[index];
                {
                    if (criterion.length > 0){
                        /* add */(filterCriteriaCollationKeys.push(CatalogPieceOfFurniture.COMPARATOR_$LI$().getCollationKey(criterion).toByteArray())>0);
                    }
                }
            }
            if (/* size */(<number>filterCriteriaCollationKeys.length) === 0){
                filterCollationKeys = CatalogPieceOfFurniture.EMPTY_CRITERIA_$LI$();
            } else {
                filterCollationKeys = /* toArray */filterCriteriaCollationKeys.slice(0);
            }
            /* put */(CatalogPieceOfFurniture.recentFilters_$LI$()[filter] = filterCollationKeys);
        }
        return filterCollationKeys;
    }

    /**
     * Returns the collation key bytes used to compare the given <code>piece</code> with filter.
     * @return {byte[]}
     * @private
     */
    /*private*/ getPieceOfFurnitureCollationKey(): number[] {
        if (this.filterCollationKey == null){
            const search: { str: string, toString: Function } = { str: "", toString: function() { return this.str; } };
            {
                let array = this.getFilterCriteria();
                for(let index = 0; index < array.length; index++) {
                    let criterion = array[index];
                    {
                        if (/* length */search.str.length !== 0){
                            /* append */(sb => { sb.str += <any>'|'; return sb; })(search);
                        }
                        /* append */(sb => { sb.str += <any>criterion; return sb; })(search);
                    }
                }
            }
            this.filterCollationKey = CatalogPieceOfFurniture.COMPARATOR_$LI$().getCollationKey(/* toString */search.str).toByteArray();
        }
        return this.filterCollationKey;
    }

    /**
     * Returns the strings used as criteria for filtering (name, category, creator, license, description and tags).
     * @see CatalogPieceOfFurniture#matchesFilter(String)
     * @return {java.lang.String[]}
     */
    getFilterCriteria(): string[] {
        const criteria: Array<string> = <any>([]);
        /* add */(criteria.push(this.getName())>0);
        if (this.getCategory() != null){
            /* add */(criteria.push(this.getCategory().getName())>0);
        }
        if (this.getCreator() != null){
            /* add */(criteria.push(this.getCreator())>0);
        }
        if (this.getDescription() != null){
            /* add */(criteria.push(this.getDescription())>0);
        }
        if (this.getLicense() != null){
            /* add */(criteria.push(this.getLicense())>0);
        }
        {
            let array = this.getTags();
            for(let index = 0; index < array.length; index++) {
                let tag = array[index];
                {
                    /* add */(criteria.push(tag)>0);
                }
            }
        }
        return /* toArray */criteria.slice(0);
    }

    /**
     * Returns <code>true</code> if the given filter collation key is a sub part of the first array collator key.
     * @param {byte[]} collationKey
     * @param {byte[]} filterCollationKey
     * @param {number} start
     * @return {boolean}
     * @private
     */
    /*private*/ isSubCollationKey(collationKey: number[], filterCollationKey: number[], start: number): boolean {
        for(let i: number = start, n: number = collationKey.length - 4, m: number = filterCollationKey.length - 4; i < n && i < n - m + 1; i++) {{
            if (collationKey[i] === filterCollationKey[0]){
                for(let j: number = 1; j < m; j++) {{
                    if (collationKey[i + j] !== filterCollationKey[j]){
                        return this.isSubCollationKey(collationKey, filterCollationKey, i + 1);
                    }
                };}
                return true;
            }
        };}
        return false;
    }

    /**
     * Returns a clone of this piece.
     * @return {CatalogPieceOfFurniture}
     */
    public clone(): CatalogPieceOfFurniture {
        try {
            const clone: CatalogPieceOfFurniture = <CatalogPieceOfFurniture>/* clone *//* clone */((o: any) => { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; })(this);
            clone.category = null;
            return clone;
        } catch(ex) {
            throw new IllegalStateException("Super class isn\'t cloneable");
        }
    }
}
CatalogPieceOfFurniture["__class"] = "com.eteks.sweethome3d.model.CatalogPieceOfFurniture";
CatalogPieceOfFurniture["__interfaces"] = ["com.eteks.sweethome3d.model.CatalogItem","com.eteks.sweethome3d.model.PieceOfFurniture"];



