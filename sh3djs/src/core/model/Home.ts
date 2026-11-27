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
 * Creates a home with no furniture and no walls.
 * @param {number} wallHeight default height for home walls
 * @class
 * @author Emmanuel Puybaret
 */
class Home {
    /**
     * The current version of this home. Each time the field list is changed
     * in <code>Home</code> class or in one of the classes that it uses,
     * this number is increased.
     */
    public static CURRENT_VERSION: number = 7400;

    static HOME_TOP_CAMERA_ID: string = "camera-homeTopCamera";

    static HOME_OBSERVER_CAMERA_ID: string = "observerCamera-homeObserverCamera";

    static HOME_ENVIRONMENT_ID: string = "environment-homeEnvironment";

    static HOME_COMPASS_ID: string = "compass-homeCompass";

    static KEEP_BACKWARD_COMPATIBLITY: boolean = true;

    /**
     * The names of the constants of HomePieceOfFurniture.SortableProperty (HomePieceOfFurniture.java:66-68): strings in the JS edition,
     * whose adapter writes SortableProperty.valueOf(name) as the name itself, which never throws (docs/FORK.md, defects 192-194).
     */
    static SORTABLE_PROPERTIES: string[] = ["CATALOG_ID", "NAME", "DESCRIPTION", "CREATOR", "LICENSE", "WIDTH", "DEPTH", "HEIGHT", "MOVABLE",
        "DOOR_OR_WINDOW", "COLOR", "TEXTURE", "VISIBLE", "X", "Y", "ELEVATION", "ANGLE", "MODEL_SIZE", "PRICE", "VALUE_ADDED_TAX",
        "VALUE_ADDED_TAX_PERCENTAGE", "PRICE_VALUE_ADDED_TAX_INCLUDED", "LEVEL"];

    /**
     * Returns the sortable property named <code>name</code>, as Java's <code>SortableProperty.valueOf(name)</code>, or <code>null</code>
     * where it throws the IllegalArgumentException its callers catch; a null name throws its NullPointerException.
     */
    static sortablePropertyOf(name: string): string | null {
        if (name == null) {
            throw new TypeError("Name is null");
        }
        return Home.SORTABLE_PROPERTIES.indexOf(name) >= 0 ? name : null;
    }

    /** Returns <code>true</code> if <code>properties</code> holds a property equal to <code>property</code>: Java's List.contains. */
    static containsEqualProperty(properties: Array<ObjectProperty>, property: ObjectProperty): boolean {
        return properties.some((element) => property.equals(element));
    }

    /**
     * Stores <code>value</code> as the own property <code>name</code> of <code>map</code>, whatever the name (an assignment to
     * <code>__proto__</code> would set the object's prototype), as HomeObject's properties are (docs/FORK.md, defect 32).
     */
    static putEntry(map: object, name: string, value: unknown) {
        Object.defineProperty(map, name, { value: value, enumerable: true, writable: true, configurable: true });
    }

    /** Returns a copy of <code>map</code>, each own key put as <code>putEntry</code> puts it. */
    static copyMap<T>(map: { [name: string]: T }): { [name: string]: T } {
        const copy: { [name: string]: T } = {};
        for (const name of Object.keys(map)) {
            Home.putEntry(copy, name, map[name]);
        }
        return copy;
    }

    /** Returns the value of the own key <code>name</code> of <code>map</code>, or <code>undefined</code>: Java's HashMap.get. */
    static getEntry<T>(map: { [name: string]: T }, name: string): T | undefined {
        return Object.prototype.hasOwnProperty.call(map, name) ? map[name] : undefined;
    }

    /** The decimal digits of Unicode (category Nd), which Java's <code>Character.digit(char, 10)</code> reads. */
    static UNICODE_DECIMAL_DIGIT: RegExp = new RegExp("^\\p{Nd}$", "u");

    /**
     * Returns the value of the decimal digit <code>code</code> (a UTF-16 unit), or -1: Java's <code>Character.digit(char, 10)</code>,
     * which reads the ASCII digits and every other Unicode decimal digit (the digits of a script run from 0 to 9 in ten code points).
     */
    static decimalDigit(code: number): number {
        const isDigit = (unit: number): boolean => Home.UNICODE_DECIMAL_DIGIT.test(String.fromCharCode(unit));
        if (!isDigit(code)) {
            return -1;
        }
        let zero = code;
        while (code - zero < 9 && isDigit(zero - 1)) {
            zero--;
        }
        return code - zero;
    }

    /**
     * Returns the long <code>value</code> holds, or <code>null</code> where Java's <code>Long.parseLong</code> throws a
     * NumberFormatException: an optional sign then at least one decimal digit, the value within a long. The result is the double
     * nearest the long (a long beyond 2^53 loses its last digits: a limit of the language).
     */
    static parseLong(value: string): number | null {
        const negative = value.charAt(0) === "-";
        const start = negative || value.charAt(0) === "+" ? 1 : 0;
        if (value.length === start) {
            return null;
        }
        let digits = "";
        for (let i = start; i < value.length; i++) {
            const digit = Home.decimalDigit(value.charCodeAt(i));
            if (digit < 0) {
                return null;
            }
            digits += digit;
        }
        digits = digits.replace(/^0+(?=.)/, "");
        const limit = negative ? "9223372036854775808" : "9223372036854775807";
        if (digits.length > limit.length || digits.length === limit.length && digits > limit) {
            return null;
        }
        // 0 - n, not -n: Long.parseLong("-0") is 0
        return negative ? 0 - Number(digits) : Number(digits);
    }

    /**
     * Returns the double <code>value</code> holds, or <code>null</code> where Java's <code>Double.parseDouble</code> throws a
     * NumberFormatException: the text without the characters up to U+0020 at its ends (String.trim), an optional sign, then NaN,
     * Infinity, a decimal number with an optional exponent or a hexadecimal one with a binary exponent, and an optional f, F, d or
     * D; the nearest double (FloatingDecimal.readJavaFormatString).
     */
    static parseDouble(value: string): number | null {
        const text = value.replace(/^[\u0000- ]+|[\u0000- ]+$/g, "");
        const special = /^([+-]?)(NaN|Infinity)$/.exec(text);
        if (special != null) {
            return special[2] === "NaN" ? NaN : special[1] === "-" ? -Infinity : Infinity;
        }
        const decimal = /^([+-]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)(?:[eE][+-]?[0-9]+)?)[fFdD]?$/.exec(text);
        if (decimal != null) {
            return Number(decimal[1]);
        }
        const hexadecimal = /^([+-]?)0[xX]([0-9a-fA-F]*)\.?([0-9a-fA-F]*)[pP]([+-]?[0-9]+)[fFdD]?$/.exec(text);
        if (hexadecimal != null && hexadecimal[2].length + hexadecimal[3].length > 0) {
            const magnitude = Home.hexadecimalValue(hexadecimal[2] + hexadecimal[3], hexadecimal[4], hexadecimal[3].length);
            return hexadecimal[1] === "-" ? -magnitude : magnitude;
        }
        return null;
    }

    /**
     * Returns the double nearest the hexadecimal <code>digits</code> times 2 to the power <code>exponent</code> (decimal digits)
     * less 4 per fraction digit, rounded half to even as Java's FloatingDecimal.parseHexString rounds it, subnormals included.
     */
    static hexadecimalValue(digits: string, exponent: string, fractionDigits: number): number {
        let bits = "";
        for (let i = 0; i < digits.length; i++) {
            bits += ("000" + parseInt(digits.charAt(i), 16).toString(2)).slice(-4);
        }
        const first = bits.indexOf("1");
        if (first < 0) {
            return 0;
        }
        bits = bits.substring(first);
        // the exponent of the leading 1; an exponent of more than 9 digits is beyond every double either way
        const binaryExponent = (exponent.replace(/^[+-]?0*/, "").length > 9 ? (exponent.charAt(0) === "-" ? -1E9 : 1E9) : parseInt(exponent, 10))
            - 4 * fractionDigits + bits.length - 1;
        if (binaryExponent > 1023) {
            return Infinity;
        }
        // 53 significant bits for a normal double, fewer below 2^-1022 (a subnormal ends at 2^-1074)
        const kept = binaryExponent >= -1022 ? 53 : 53 - (-1022 - binaryExponent);
        if (kept < 0) {
            return 0;
        }
        let mantissa = kept > 0 ? parseInt(bits.substring(0, Math.min(kept, bits.length)), 2) * Math.pow(2, Math.max(0, kept - bits.length)) : 0;
        const rest = bits.substring(Math.min(kept, bits.length));
        if (rest.charAt(0) === "1" && (rest.indexOf("1", 1) > 0 || mantissa % 2 === 1)) {
            mantissa++;
        }
        // the scale of the last kept bit; mantissa * 2^scale is a double (2^53 after a carry stays exact)
        const scale = binaryExponent - kept + 1;
        const half = Math.floor(scale / 2);
        const result = mantissa * Math.pow(2, half) * Math.pow(2, scale - half);
        return result;
    }


    static LEVEL_ELEVATION_COMPARATOR: any; public static LEVEL_ELEVATION_COMPARATOR_$LI$(): any { if (Home.LEVEL_ELEVATION_COMPARATOR == null) { Home.LEVEL_ELEVATION_COMPARATOR = (level1: Level, level2: Level) => {
        const elevationComparison: number = Float.compare(level1.getElevation(), level2.getElevation());
        if (elevationComparison !== 0){
            return elevationComparison;
        } else {
            return level1.getElevationIndex() - level2.getElevationIndex();
        }
    }; }  return Home.LEVEL_ELEVATION_COMPARATOR; }

    /*private*/ furniture: Array<HomePieceOfFurniture>;

    /*private*/ furnitureChangeSupport: CollectionChangeSupport<HomePieceOfFurniture>;

    /*private*/ selectedItems: Array<Selectable>;

    /*private*/ selectionListeners: Array<SelectionListener>;

    /*private*/ allLevelsSelection: boolean;

    /*private*/ levels: Array<Level>;

    /*private*/ selectedLevel: Level;

    /*private*/ levelsChangeSupport: CollectionChangeSupport<Level>;

    /*private*/ walls: Array<Wall>;

    /*private*/ wallsChangeSupport: CollectionChangeSupport<Wall>;

    /*private*/ rooms: Array<Room>;

    /*private*/ roomsChangeSupport: CollectionChangeSupport<Room>;

    /*private*/ polylines: Array<Polyline>;

    /*private*/ polylinesChangeSupport: CollectionChangeSupport<Polyline>;

    /*private*/ dimensionLines: Array<DimensionLine>;

    /*private*/ dimensionLinesChangeSupport: CollectionChangeSupport<DimensionLine>;

    /*private*/ labels: Array<Label>;

    /*private*/ labelsChangeSupport: CollectionChangeSupport<Label>;

    /*private*/ camera: Camera;

    /*private*/ name: string;

    /*private*/ wallHeight: number;

    /*private*/ modified: boolean;

    /*private*/ recovered: boolean;

    /*private*/ repaired: boolean;

    /*private*/ backgroundImage: BackgroundImage;

    /*private*/ observerCamera: ObserverCamera;

    /*private*/ topCamera: Camera;

    /*private*/ storedCameras: Array<Camera>;

    /*private*/ environment: HomeEnvironment;

    /*private*/ print: HomePrint;

    /*private*/ furnitureSortedPropertyName: string;

    /*private*/ furnitureVisiblePropertyNames: Array<string>;

    /*private*/ furnitureDescendingSorted: boolean;

    /*private*/ visualProperties: any;

    /*private*/ properties: any;

    /**
     * The value of the property named null, which Java's map keeps apart from the one named "null", or <code>undefined</code> when
     * there is none: set only then, so that the recorders see no new key in other homes (docs/FORK.md, defect 198).
     */
    /*private*/ nullNamedProperty: string | undefined;

    /** The value of the visual property named null, or <code>undefined</code> when none was set (docs/FORK.md, defect 203). */
    /*private*/ nullNamedVisualProperty: any;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ version: number;

    /*private*/ basePlanLocked: boolean;

    /*private*/ compass: Compass;

    /*private*/ furnitureAdditionalProperties: Array<ObjectProperty>;

    /*private*/ skyColor: number;

    /*private*/ groundColor: number;

    /*private*/ groundTexture: HomeTexture;

    /*private*/ lightColor: number;

    /*private*/ wallsAlpha: number;

    /*private*/ furnitureSortedProperty: any;

    /*private*/ furnitureVisibleProperties: Array<any>;

    /*private*/ furnitureWithDoorsAndWindows: Array<HomePieceOfFurniture>;

    /*private*/ furnitureWithGroups: Array<HomePieceOfFurniture>;

    public constructor(furniture?: any, wallHeight?: any) {
        if (((furniture != null && (furniture instanceof Array)) || furniture === null) && ((typeof wallHeight === 'number') || wallHeight === null)) {
            let __args = arguments;
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
            if (this.levels === undefined) { this.levels = null; } 
            if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
            if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
            if (this.walls === undefined) { this.walls = null; } 
            if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
            if (this.rooms === undefined) { this.rooms = null; } 
            if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
            if (this.polylines === undefined) { this.polylines = null; } 
            if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
            if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
            if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
            if (this.labels === undefined) { this.labels = null; } 
            if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
            if (this.camera === undefined) { this.camera = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.modified === undefined) { this.modified = false; } 
            if (this.recovered === undefined) { this.recovered = false; } 
            if (this.repaired === undefined) { this.repaired = false; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.observerCamera === undefined) { this.observerCamera = null; } 
            if (this.topCamera === undefined) { this.topCamera = null; } 
            if (this.storedCameras === undefined) { this.storedCameras = null; } 
            if (this.environment === undefined) { this.environment = null; } 
            if (this.print === undefined) { this.print = null; } 
            if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
            if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
            if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
            if (this.visualProperties === undefined) { this.visualProperties = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.version === undefined) { this.version = 0; } 
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
            if (this.compass === undefined) { this.compass = null; } 
            if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
            if (this.skyColor === undefined) { this.skyColor = 0; } 
            if (this.groundColor === undefined) { this.groundColor = 0; } 
            if (this.groundTexture === undefined) { this.groundTexture = null; } 
            if (this.lightColor === undefined) { this.lightColor = 0; } 
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
            if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
            if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
            if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
            if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
            this.furniture = <any>(furniture.slice(0));
            this.walls = <any>([]);
            this.wallHeight = wallHeight;
            this.furnitureVisibleProperties = /* asList */["NAME", "WIDTH", "DEPTH", "HEIGHT", "VISIBLE"].slice(0);
            this.furnitureVisiblePropertyNames = <any>([]);
            for(let index = 0; index < this.furnitureVisibleProperties.length; index++) {
                let property = this.furnitureVisibleProperties[index];
                {
                    /* add */(this.furnitureVisiblePropertyNames.push(/* name */property)>0);
                }
            }
            this.init(true);
            this.addModelListeners();
        } else if (((furniture != null && (furniture instanceof Array)) || furniture === null) && wallHeight === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let wallHeight: any = 250;
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
                if (this.selectedItems === undefined) { this.selectedItems = null; } 
                if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
                if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
                if (this.levels === undefined) { this.levels = null; } 
                if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
                if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
                if (this.walls === undefined) { this.walls = null; } 
                if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
                if (this.rooms === undefined) { this.rooms = null; } 
                if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
                if (this.polylines === undefined) { this.polylines = null; } 
                if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
                if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
                if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
                if (this.labels === undefined) { this.labels = null; } 
                if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
                if (this.camera === undefined) { this.camera = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.wallHeight === undefined) { this.wallHeight = 0; } 
                if (this.modified === undefined) { this.modified = false; } 
                if (this.recovered === undefined) { this.recovered = false; } 
                if (this.repaired === undefined) { this.repaired = false; } 
                if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
                if (this.observerCamera === undefined) { this.observerCamera = null; } 
                if (this.topCamera === undefined) { this.topCamera = null; } 
                if (this.storedCameras === undefined) { this.storedCameras = null; } 
                if (this.environment === undefined) { this.environment = null; } 
                if (this.print === undefined) { this.print = null; } 
                if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
                if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
                if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
                if (this.visualProperties === undefined) { this.visualProperties = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.version === undefined) { this.version = 0; } 
                if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
                if (this.compass === undefined) { this.compass = null; } 
                if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
                if (this.skyColor === undefined) { this.skyColor = 0; } 
                if (this.groundColor === undefined) { this.groundColor = 0; } 
                if (this.groundTexture === undefined) { this.groundTexture = null; } 
                if (this.lightColor === undefined) { this.lightColor = 0; } 
                if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
                if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
                if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
                if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
                if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
                this.furniture = <any>(furniture.slice(0));
                this.walls = <any>([]);
                this.wallHeight = wallHeight;
                this.furnitureVisibleProperties = /* asList */["NAME", "WIDTH", "DEPTH", "HEIGHT", "VISIBLE"].slice(0);
                this.furnitureVisiblePropertyNames = <any>([]);
                for(let index = 0; index < this.furnitureVisibleProperties.length; index++) {
                    let property = this.furnitureVisibleProperties[index];
                    {
                        /* add */(this.furnitureVisiblePropertyNames.push(/* name */property)>0);
                    }
                }
                this.init(true);
                this.addModelListeners();
            }
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
            if (this.levels === undefined) { this.levels = null; } 
            if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
            if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
            if (this.walls === undefined) { this.walls = null; } 
            if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
            if (this.rooms === undefined) { this.rooms = null; } 
            if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
            if (this.polylines === undefined) { this.polylines = null; } 
            if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
            if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
            if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
            if (this.labels === undefined) { this.labels = null; } 
            if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
            if (this.camera === undefined) { this.camera = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.modified === undefined) { this.modified = false; } 
            if (this.recovered === undefined) { this.recovered = false; } 
            if (this.repaired === undefined) { this.repaired = false; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.observerCamera === undefined) { this.observerCamera = null; } 
            if (this.topCamera === undefined) { this.topCamera = null; } 
            if (this.storedCameras === undefined) { this.storedCameras = null; } 
            if (this.environment === undefined) { this.environment = null; } 
            if (this.print === undefined) { this.print = null; } 
            if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
            if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
            if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
            if (this.visualProperties === undefined) { this.visualProperties = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.version === undefined) { this.version = 0; } 
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
            if (this.compass === undefined) { this.compass = null; } 
            if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
            if (this.skyColor === undefined) { this.skyColor = 0; } 
            if (this.groundColor === undefined) { this.groundColor = 0; } 
            if (this.groundTexture === undefined) { this.groundTexture = null; } 
            if (this.lightColor === undefined) { this.lightColor = 0; } 
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
            if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
            if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
            if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
            if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
        } else if (((furniture != null && furniture instanceof <any>Home) || furniture === null) && wallHeight === undefined) {
            let __args = arguments;
            let home: any = __args[0];
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
            if (this.levels === undefined) { this.levels = null; } 
            if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
            if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
            if (this.walls === undefined) { this.walls = null; } 
            if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
            if (this.rooms === undefined) { this.rooms = null; } 
            if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
            if (this.polylines === undefined) { this.polylines = null; } 
            if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
            if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
            if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
            if (this.labels === undefined) { this.labels = null; } 
            if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
            if (this.camera === undefined) { this.camera = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.modified === undefined) { this.modified = false; } 
            if (this.recovered === undefined) { this.recovered = false; } 
            if (this.repaired === undefined) { this.repaired = false; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.observerCamera === undefined) { this.observerCamera = null; } 
            if (this.topCamera === undefined) { this.topCamera = null; } 
            if (this.storedCameras === undefined) { this.storedCameras = null; } 
            if (this.environment === undefined) { this.environment = null; } 
            if (this.print === undefined) { this.print = null; } 
            if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
            if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
            if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
            if (this.visualProperties === undefined) { this.visualProperties = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.version === undefined) { this.version = 0; } 
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
            if (this.compass === undefined) { this.compass = null; } 
            if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
            if (this.skyColor === undefined) { this.skyColor = 0; } 
            if (this.groundColor === undefined) { this.groundColor = 0; } 
            if (this.groundTexture === undefined) { this.groundTexture = null; } 
            if (this.lightColor === undefined) { this.lightColor = 0; } 
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
            if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
            if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
            if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
            if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
            this.wallHeight = home.getWallHeight();
            Home.copyHomeData(home, this);
            Home.initListenersSupport(this);
            this.addModelListeners();
        } else if (((typeof furniture === 'number') || furniture === null) && wallHeight === undefined) {
            let __args = arguments;
            let wallHeight: any = __args[0];
            {
                let __args = arguments;
                let furniture: any = [];
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
                if (this.selectedItems === undefined) { this.selectedItems = null; } 
                if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
                if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
                if (this.levels === undefined) { this.levels = null; } 
                if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
                if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
                if (this.walls === undefined) { this.walls = null; } 
                if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
                if (this.rooms === undefined) { this.rooms = null; } 
                if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
                if (this.polylines === undefined) { this.polylines = null; } 
                if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
                if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
                if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
                if (this.labels === undefined) { this.labels = null; } 
                if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
                if (this.camera === undefined) { this.camera = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.wallHeight === undefined) { this.wallHeight = 0; } 
                if (this.modified === undefined) { this.modified = false; } 
                if (this.recovered === undefined) { this.recovered = false; } 
                if (this.repaired === undefined) { this.repaired = false; } 
                if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
                if (this.observerCamera === undefined) { this.observerCamera = null; } 
                if (this.topCamera === undefined) { this.topCamera = null; } 
                if (this.storedCameras === undefined) { this.storedCameras = null; } 
                if (this.environment === undefined) { this.environment = null; } 
                if (this.print === undefined) { this.print = null; } 
                if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
                if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
                if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
                if (this.visualProperties === undefined) { this.visualProperties = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.version === undefined) { this.version = 0; } 
                if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
                if (this.compass === undefined) { this.compass = null; } 
                if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
                if (this.skyColor === undefined) { this.skyColor = 0; } 
                if (this.groundColor === undefined) { this.groundColor = 0; } 
                if (this.groundTexture === undefined) { this.groundTexture = null; } 
                if (this.lightColor === undefined) { this.lightColor = 0; } 
                if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
                if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
                if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
                if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
                if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
                this.furniture = <any>(furniture.slice(0));
                this.walls = <any>([]);
                this.wallHeight = wallHeight;
                this.furnitureVisibleProperties = /* asList */["NAME", "WIDTH", "DEPTH", "HEIGHT", "VISIBLE"].slice(0);
                this.furnitureVisiblePropertyNames = <any>([]);
                for(let index = 0; index < this.furnitureVisibleProperties.length; index++) {
                    let property = this.furnitureVisibleProperties[index];
                    {
                        /* add */(this.furnitureVisiblePropertyNames.push(/* name */property)>0);
                    }
                }
                this.init(true);
                this.addModelListeners();
            }
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
            if (this.levels === undefined) { this.levels = null; } 
            if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
            if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
            if (this.walls === undefined) { this.walls = null; } 
            if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
            if (this.rooms === undefined) { this.rooms = null; } 
            if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
            if (this.polylines === undefined) { this.polylines = null; } 
            if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
            if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
            if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
            if (this.labels === undefined) { this.labels = null; } 
            if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
            if (this.camera === undefined) { this.camera = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.modified === undefined) { this.modified = false; } 
            if (this.recovered === undefined) { this.recovered = false; } 
            if (this.repaired === undefined) { this.repaired = false; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.observerCamera === undefined) { this.observerCamera = null; } 
            if (this.topCamera === undefined) { this.topCamera = null; } 
            if (this.storedCameras === undefined) { this.storedCameras = null; } 
            if (this.environment === undefined) { this.environment = null; } 
            if (this.print === undefined) { this.print = null; } 
            if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
            if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
            if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
            if (this.visualProperties === undefined) { this.visualProperties = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.version === undefined) { this.version = 0; } 
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
            if (this.compass === undefined) { this.compass = null; } 
            if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
            if (this.skyColor === undefined) { this.skyColor = 0; } 
            if (this.groundColor === undefined) { this.groundColor = 0; } 
            if (this.groundTexture === undefined) { this.groundTexture = null; } 
            if (this.lightColor === undefined) { this.lightColor = 0; } 
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
            if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
            if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
            if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
            if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
        } else if (furniture === undefined && wallHeight === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let wallHeight: any = 250;
                {
                    let __args = arguments;
                    let furniture: any = [];
                    if (this.furniture === undefined) { this.furniture = null; } 
                    if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
                    if (this.selectedItems === undefined) { this.selectedItems = null; } 
                    if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
                    if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
                    if (this.levels === undefined) { this.levels = null; } 
                    if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
                    if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
                    if (this.walls === undefined) { this.walls = null; } 
                    if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
                    if (this.rooms === undefined) { this.rooms = null; } 
                    if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
                    if (this.polylines === undefined) { this.polylines = null; } 
                    if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
                    if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
                    if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
                    if (this.labels === undefined) { this.labels = null; } 
                    if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
                    if (this.camera === undefined) { this.camera = null; } 
                    if (this.name === undefined) { this.name = null; } 
                    if (this.wallHeight === undefined) { this.wallHeight = 0; } 
                    if (this.modified === undefined) { this.modified = false; } 
                    if (this.recovered === undefined) { this.recovered = false; } 
                    if (this.repaired === undefined) { this.repaired = false; } 
                    if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
                    if (this.observerCamera === undefined) { this.observerCamera = null; } 
                    if (this.topCamera === undefined) { this.topCamera = null; } 
                    if (this.storedCameras === undefined) { this.storedCameras = null; } 
                    if (this.environment === undefined) { this.environment = null; } 
                    if (this.print === undefined) { this.print = null; } 
                    if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
                    if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
                    if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
                    if (this.visualProperties === undefined) { this.visualProperties = null; } 
                    if (this.properties === undefined) { this.properties = null; } 
                    if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                    if (this.version === undefined) { this.version = 0; } 
                    if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
                    if (this.compass === undefined) { this.compass = null; } 
                    if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
                    if (this.skyColor === undefined) { this.skyColor = 0; } 
                    if (this.groundColor === undefined) { this.groundColor = 0; } 
                    if (this.groundTexture === undefined) { this.groundTexture = null; } 
                    if (this.lightColor === undefined) { this.lightColor = 0; } 
                    if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
                    if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
                    if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
                    if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
                    if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
                    this.furniture = <any>(furniture.slice(0));
                    this.walls = <any>([]);
                    this.wallHeight = wallHeight;
                    this.furnitureVisibleProperties = /* asList */["NAME", "WIDTH", "DEPTH", "HEIGHT", "VISIBLE"].slice(0);
                    this.furnitureVisiblePropertyNames = <any>([]);
                    for(let index = 0; index < this.furnitureVisibleProperties.length; index++) {
                        let property = this.furnitureVisibleProperties[index];
                        {
                            /* add */(this.furnitureVisiblePropertyNames.push(/* name */property)>0);
                        }
                    }
                    this.init(true);
                    this.addModelListeners();
                }
                if (this.furniture === undefined) { this.furniture = null; } 
                if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
                if (this.selectedItems === undefined) { this.selectedItems = null; } 
                if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
                if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
                if (this.levels === undefined) { this.levels = null; } 
                if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
                if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
                if (this.walls === undefined) { this.walls = null; } 
                if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
                if (this.rooms === undefined) { this.rooms = null; } 
                if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
                if (this.polylines === undefined) { this.polylines = null; } 
                if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
                if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
                if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
                if (this.labels === undefined) { this.labels = null; } 
                if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
                if (this.camera === undefined) { this.camera = null; } 
                if (this.name === undefined) { this.name = null; } 
                if (this.wallHeight === undefined) { this.wallHeight = 0; } 
                if (this.modified === undefined) { this.modified = false; } 
                if (this.recovered === undefined) { this.recovered = false; } 
                if (this.repaired === undefined) { this.repaired = false; } 
                if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
                if (this.observerCamera === undefined) { this.observerCamera = null; } 
                if (this.topCamera === undefined) { this.topCamera = null; } 
                if (this.storedCameras === undefined) { this.storedCameras = null; } 
                if (this.environment === undefined) { this.environment = null; } 
                if (this.print === undefined) { this.print = null; } 
                if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
                if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
                if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
                if (this.visualProperties === undefined) { this.visualProperties = null; } 
                if (this.properties === undefined) { this.properties = null; } 
                if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
                if (this.version === undefined) { this.version = 0; } 
                if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
                if (this.compass === undefined) { this.compass = null; } 
                if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
                if (this.skyColor === undefined) { this.skyColor = 0; } 
                if (this.groundColor === undefined) { this.groundColor = 0; } 
                if (this.groundTexture === undefined) { this.groundTexture = null; } 
                if (this.lightColor === undefined) { this.lightColor = 0; } 
                if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
                if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
                if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
                if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
                if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
            }
            if (this.furniture === undefined) { this.furniture = null; } 
            if (this.furnitureChangeSupport === undefined) { this.furnitureChangeSupport = null; } 
            if (this.selectedItems === undefined) { this.selectedItems = null; } 
            if (this.selectionListeners === undefined) { this.selectionListeners = null; } 
            if (this.allLevelsSelection === undefined) { this.allLevelsSelection = false; } 
            if (this.levels === undefined) { this.levels = null; } 
            if (this.selectedLevel === undefined) { this.selectedLevel = null; } 
            if (this.levelsChangeSupport === undefined) { this.levelsChangeSupport = null; } 
            if (this.walls === undefined) { this.walls = null; } 
            if (this.wallsChangeSupport === undefined) { this.wallsChangeSupport = null; } 
            if (this.rooms === undefined) { this.rooms = null; } 
            if (this.roomsChangeSupport === undefined) { this.roomsChangeSupport = null; } 
            if (this.polylines === undefined) { this.polylines = null; } 
            if (this.polylinesChangeSupport === undefined) { this.polylinesChangeSupport = null; } 
            if (this.dimensionLines === undefined) { this.dimensionLines = null; } 
            if (this.dimensionLinesChangeSupport === undefined) { this.dimensionLinesChangeSupport = null; } 
            if (this.labels === undefined) { this.labels = null; } 
            if (this.labelsChangeSupport === undefined) { this.labelsChangeSupport = null; } 
            if (this.camera === undefined) { this.camera = null; } 
            if (this.name === undefined) { this.name = null; } 
            if (this.wallHeight === undefined) { this.wallHeight = 0; } 
            if (this.modified === undefined) { this.modified = false; } 
            if (this.recovered === undefined) { this.recovered = false; } 
            if (this.repaired === undefined) { this.repaired = false; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.observerCamera === undefined) { this.observerCamera = null; } 
            if (this.topCamera === undefined) { this.topCamera = null; } 
            if (this.storedCameras === undefined) { this.storedCameras = null; } 
            if (this.environment === undefined) { this.environment = null; } 
            if (this.print === undefined) { this.print = null; } 
            if (this.furnitureSortedPropertyName === undefined) { this.furnitureSortedPropertyName = null; } 
            if (this.furnitureVisiblePropertyNames === undefined) { this.furnitureVisiblePropertyNames = null; } 
            if (this.furnitureDescendingSorted === undefined) { this.furnitureDescendingSorted = false; } 
            if (this.visualProperties === undefined) { this.visualProperties = null; } 
            if (this.properties === undefined) { this.properties = null; } 
            if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; } 
            if (this.version === undefined) { this.version = 0; } 
            if (this.basePlanLocked === undefined) { this.basePlanLocked = false; } 
            if (this.compass === undefined) { this.compass = null; } 
            if (this.furnitureAdditionalProperties === undefined) { this.furnitureAdditionalProperties = null; } 
            if (this.skyColor === undefined) { this.skyColor = 0; } 
            if (this.groundColor === undefined) { this.groundColor = 0; } 
            if (this.groundTexture === undefined) { this.groundTexture = null; } 
            if (this.lightColor === undefined) { this.lightColor = 0; } 
            if (this.wallsAlpha === undefined) { this.wallsAlpha = 0; } 
            if (this.furnitureSortedProperty === undefined) { this.furnitureSortedProperty = null; } 
            if (this.furnitureVisibleProperties === undefined) { this.furnitureVisibleProperties = null; } 
            if (this.furnitureWithDoorsAndWindows === undefined) { this.furnitureWithDoorsAndWindows = null; } 
            if (this.furnitureWithGroups === undefined) { this.furnitureWithGroups = null; } 
        } else throw new Error('invalid overload');
    }

    moveVisualProperty(visualPropertyName: string) {
        if (/* containsKey */this.visualProperties.hasOwnProperty(visualPropertyName)){
            const value: any = /* get */((m,k) => m[k]===undefined?null:m[k])(this.visualProperties, visualPropertyName);
            /* put */(this.properties[visualPropertyName] = value != null ? /* valueOf */String(value).toString() : null);
            /* remove */(map => { let deleted = this.visualProperties[visualPropertyName];delete this.visualProperties[visualPropertyName];return deleted;})(this.visualProperties);
        }
    }

    init(newHome: boolean) {
        this.selectedItems = <any>([]);
        Home.initListenersSupport(this);
        if (this.furnitureVisibleProperties == null){
            this.furnitureVisibleProperties = /* asList */["NAME", "WIDTH", "DEPTH", "HEIGHT", "COLOR", "MOVABLE", "DOOR_OR_WINDOW", "VISIBLE"].slice(0);
        }
        this.topCamera = new Camera(Home.HOME_TOP_CAMERA_ID, 50, 1050, 1010, <number>Math.PI, <number>Math.PI / 4, <number>Math.PI * 63 / 180);
        this.observerCamera = new ObserverCamera(Home.HOME_OBSERVER_CAMERA_ID, 50, 50, 170, 7 * <number>Math.PI / 4, <number>Math.PI / 16, <number>Math.PI * 63 / 180);
        this.storedCameras = /* emptyList */[];
        this.environment = new HomeEnvironment(Home.HOME_ENVIRONMENT_ID);
        this.rooms = <any>([]);
        this.polylines = <any>([]);
        this.dimensionLines = <any>([]);
        this.labels = <any>([]);
        this.compass = new Compass(Home.HOME_COMPASS_ID, -100, 50, 100);
        this.levels = <any>([]);
        this.compass.setVisible(newHome);
        this.visualProperties = <any>({});
        this.properties = <any>({});
        this.furnitureAdditionalProperties = <any>([]);
        this.version = Home.CURRENT_VERSION;
    }

    static initListenersSupport(home: Home) {
        home.furnitureChangeSupport = <any>(new CollectionChangeSupport<HomePieceOfFurniture>(home));
        home.selectionListeners = <any>([]);
        home.levelsChangeSupport = <any>(new CollectionChangeSupport<Level>(home));
        home.wallsChangeSupport = <any>(new CollectionChangeSupport<Wall>(home));
        home.roomsChangeSupport = <any>(new CollectionChangeSupport<Room>(home));
        home.polylinesChangeSupport = <any>(new CollectionChangeSupport<Polyline>(home));
        home.dimensionLinesChangeSupport = <any>(new CollectionChangeSupport<DimensionLine>(home));
        home.labelsChangeSupport = <any>(new CollectionChangeSupport<Label>(home));
        home.propertyChangeSupport = new PropertyChangeSupport(home);
    }

    /**
     * Adds listeners to model.
     * @private
     */
    addModelListeners() {
        const levelElevationChangeListener: PropertyChangeListener = new Home.Home$0(this);
        for(let index = 0; index < this.levels.length; index++) {
            let level = this.levels[index];
            {
                level.addPropertyChangeListener(levelElevationChangeListener);
            }
        }
        this.addLevelsListener((ev: CollectionEvent<Level>) => {
            switch((ev.getType())) {
            case CollectionEvent.Type.ADD:
                ev.getItem().addPropertyChangeListener(levelElevationChangeListener);
                break;
            case CollectionEvent.Type.DELETE:
                ev.getItem().removePropertyChangeListener(levelElevationChangeListener);
                break;
            }
        });
    }

    /**
     * Returns <code>true</code> if the given <code>property</code> is compatible
     * with the first set of sortable properties that existed in <code>HomePieceOfFurniture</code> class.
     * @param {string} property
     * @return {boolean}
     * @private
     */
    isFurnitureSortedPropertyBackwardCompatible(property: any): boolean {
        if (property != null){
            switch((property)) {
            case "NAME":
            case "WIDTH":
            case "DEPTH":
            case "HEIGHT":
            case "MOVABLE":
            case "DOOR_OR_WINDOW":
            case "COLOR":
            case "VISIBLE":
            case "X":
            case "Y":
            case "ELEVATION":
            case "ANGLE":
                return true;
            default:
                return false;
            }
        } else {
            return false;
        }
    }

    /**
     * Returns all the pieces of the given <code>furnitureGroup</code>.
     * @param {HomeFurnitureGroup} furnitureGroup
     * @return {HomePieceOfFurniture[]}
     * @private
     */
    getGroupFurniture(furnitureGroup: HomeFurnitureGroup): Array<HomePieceOfFurniture> {
        const groupFurniture: Array<HomePieceOfFurniture> = <any>([]);
        {
            let array = furnitureGroup.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(groupFurniture, this.getGroupFurniture(<HomeFurnitureGroup>piece));
                    } else {
                        /* add */(groupFurniture.push(piece)>0);
                    }
                }
            }
        }
        return groupFurniture;
    }

    /**
     * Adds the level <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addLevelsListener(listener: CollectionListener<Level>) {
        this.levelsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the level <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeLevelsListener(listener: CollectionListener<Level>) {
        this.levelsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the levels of this home.
     * @return {Level[]}
     */
    public getLevels(): Array<Level> {
        return /* unmodifiableList */this.levels.slice(0);
    }

    /**
     * Adds the given <code>level</code> to the list of levels of this home.
     * Once the <code>level</code> is added, level listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Level} level  the level to add
     */
    public addLevel(level: Level) {
        if (level.getElevationIndex() < 0){
            let elevationIndex: number = 0;
            for(let index = 0; index < this.levels.length; index++) {
                let homeLevel = this.levels[index];
                {
                    if (homeLevel.getElevation() === level.getElevation()){
                        elevationIndex = homeLevel.getElevationIndex() + 1;
                    } else if (homeLevel.getElevation() > level.getElevation()){
                        break;
                    }
                }
            }
            level.setElevationIndex(elevationIndex);
        }
        this.levels = <any>(this.levels.slice(0));
        const index: number = Collections.binarySearch(this.levels, level, Home.LEVEL_ELEVATION_COMPARATOR_$LI$());
        let levelIndex: number;
        if (index >= 0){
            levelIndex = index;
        } else {
            levelIndex = -(index + 1);
        }
        /* add */this.levels.splice(levelIndex, 0, level);
        this.levelsChangeSupport.fireCollectionChanged(level, levelIndex, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given <code>level</code> from the set of levels of this home
     * and all the furniture, walls, rooms, dimension lines and labels that belong to this level.
     * Once the <code>level</code> is removed, level listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {Level} level  the level to remove
     */
    public deleteLevel(level: Level) {
        const index: number = this.levels.indexOf(level);
        if (index !== -1){
            const furnitureOfLevel = this.furniture; // Java's for-each iterates the list read here; each deletion replaces this.furniture
            for(let index1 = 0; index1 < furnitureOfLevel.length; index1++) {
                let piece = furnitureOfLevel[index1];
                {
                    if (piece.getLevel() === level){
                        this.deletePieceOfFurniture(piece);
                    }
                }
            }
            const roomsOfLevel = this.rooms; // Java's for-each iterates the list read here; each deletion replaces this.rooms
            for(let index1 = 0; index1 < roomsOfLevel.length; index1++) {
                let room = roomsOfLevel[index1];
                {
                    if (room.getLevel() === level){
                        this.deleteRoom(room);
                    }
                }
            }
            const wallsOfLevel = this.walls; // Java's for-each iterates the list read here; each deletion replaces this.walls
            for(let index1 = 0; index1 < wallsOfLevel.length; index1++) {
                let wall = wallsOfLevel[index1];
                {
                    if (wall.getLevel() === level){
                        this.deleteWall(wall);
                    }
                }
            }
            const polylinesOfLevel = this.polylines; // Java's for-each iterates the list read here; each deletion replaces this.polylines
            for(let index1 = 0; index1 < polylinesOfLevel.length; index1++) {
                let polyline = polylinesOfLevel[index1];
                {
                    if (polyline.getLevel() === level){
                        this.deletePolyline(polyline);
                    }
                }
            }
            const dimensionLinesOfLevel = this.dimensionLines; // Java's for-each iterates the list read here; each deletion replaces this.dimensionLines
            for(let index1 = 0; index1 < dimensionLinesOfLevel.length; index1++) {
                let dimensionLine = dimensionLinesOfLevel[index1];
                {
                    if (dimensionLine.getLevel() === level){
                        this.deleteDimensionLine(dimensionLine);
                    }
                }
            }
            const labelsOfLevel = this.labels; // Java's for-each iterates the list read here; each deletion replaces this.labels
            for(let index1 = 0; index1 < labelsOfLevel.length; index1++) {
                let label = labelsOfLevel[index1];
                {
                    if (label.getLevel() === level){
                        this.deleteLabel(label);
                    }
                }
            }
            if (this.selectedLevel === level){
                if (/* size */(<number>this.levels.length) === 1){
                    this.setSelectedLevel(null);
                    this.setAllLevelsSelection(false);
                } else {
                    this.setSelectedLevel(/* get */this.levels[index >= 1 ? index - 1 : index + 1]);
                }
            }
            if (this.print != null && this.print.getPrintedLevels() != null){
                const printedLevels: Array<Level> = <any>(this.print.getPrintedLevels().slice(0));
                if (/* remove */(a => { let index = a.indexOf(level); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(printedLevels)){
                    this.print = new HomePrint(this.print.getPaperOrientation(), this.print.getPaperWidth(), this.print.getPaperHeight(), this.print.getPaperTopMargin(), this.print.getPaperLeftMargin(), this.print.getPaperBottomMargin(), this.print.getPaperRightMargin(), this.print.isFurniturePrinted(), this.print.isPlanPrinted(), printedLevels, this.print.isView3DPrinted(), this.print.getPlanScale(), this.print.getHeaderFormat(), this.print.getFooterFormat());
                }
            }
            this.levels = <any>(this.levels.slice(0));
            /* remove */this.levels.splice(index, 1)[0];
            this.levelsChangeSupport.fireCollectionChanged(level, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns the selected level in home or <code>null</code> if home has no level.
     * @return {Level}
     */
    public getSelectedLevel(): Level {
        return this.selectedLevel;
    }

    /**
     * Sets the selected level in home and notifies listeners of the change.
     * @param {Level} selectedLevel  the level to select
     */
    public setSelectedLevel(selectedLevel: Level) {
        if (selectedLevel !== this.selectedLevel){
            const oldSelectedLevel: Level = this.selectedLevel;
            this.selectedLevel = selectedLevel;
            this.propertyChangeSupport.firePropertyChange(/* name */"SELECTED_LEVEL", oldSelectedLevel, selectedLevel);
        }
    }

    /**
     * Returns <code>true</code> if the selected items in this home are from all levels.
     * @return {boolean}
     */
    public isAllLevelsSelection(): boolean {
        return this.allLevelsSelection;
    }

    /**
     * Sets whether the selected items in this home are from all levels, and notifies listeners of the change.
     * @param {boolean} selectionAtAllLevels
     */
    public setAllLevelsSelection(selectionAtAllLevels: boolean) {
        if (selectionAtAllLevels !== this.allLevelsSelection){
            this.allLevelsSelection = selectionAtAllLevels;
            this.propertyChangeSupport.firePropertyChange(/* name */"ALL_LEVELS_SELECTION", !selectionAtAllLevels, selectionAtAllLevels);
        }
    }

    /**
     * Adds the furniture <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addFurnitureListener(listener: CollectionListener<HomePieceOfFurniture>) {
        this.furnitureChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the furniture <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeFurnitureListener(listener: CollectionListener<HomePieceOfFurniture>) {
        this.furnitureChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a list of the furniture managed by this home.
     * This furniture in this list is always sorted in the index order they were added to home.
     * @return {HomePieceOfFurniture[]}
     */
    public getFurniture(): Array<HomePieceOfFurniture> {
        return /* unmodifiableList */this.furniture.slice(0);
    }

    public addPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece: HomePieceOfFurniture) {
        this.addPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$int(piece, /* size */(<number>this.furniture.length));
    }

    public addPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$int(piece: HomePieceOfFurniture, index: number) {
        this.furniture = <any>(this.furniture.slice(0));
        piece.setLevel(this.selectedLevel);
        if (index < 0 || index > this.furniture.length) {
            // ArrayList.add(int, E) (rangeCheckForAdd)
            throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + this.furniture.length);
        }
        /* add */this.furniture.splice(index, 0, piece);
        this.furnitureChangeSupport.fireCollectionChanged(piece, index, CollectionEvent.Type.ADD);
    }

    /**
     * Adds the <code>piece</code> in parameter at a given <code>index</code>.
     * Once the <code>piece</code> is added, furniture listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification.
     * @param {HomePieceOfFurniture} piece  the piece to add
     * @param {number} index  the index at which the piece will be added
     */
    public addPieceOfFurniture(piece?: any, index?: any) {
        if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && ((typeof index === 'number') || index === null)) {
            return <any>this.addPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture$int(piece, index);
        } else if (((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null) && index === undefined) {
            return <any>this.addPieceOfFurniture$com_eteks_sweethome3d_model_HomePieceOfFurniture(piece);
        } else throw new Error('invalid overload');
    }

    /**
     * Adds the <code>piece</code> in parameter at the <code>index</code> in the given <code>group</code>.
     * Once the <code>piece</code> is added, furniture listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification with an event {@link CollectionEvent#getIndex() index} equal to -1.
     * @param {HomePieceOfFurniture} piece  the piece to add
     * @param {HomeFurnitureGroup} group  the group to which the piece will be added
     * @param {number} index  the index at which the piece will be added
     */
    public addPieceOfFurnitureToGroup(piece: HomePieceOfFurniture, group: HomeFurnitureGroup, index: number) {
        piece.setLevel(this.selectedLevel);
        group.addPieceOfFurniture(piece, index);
        this.furnitureChangeSupport.fireCollectionChanged(piece, CollectionEvent.Type.ADD);
    }

    /**
     * Deletes the <code>piece</code> in parameter from this home.
     * Once the <code>piece</code> is deleted, furniture listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification. If the removed <code>piece</code> belongs to a group, the
     * {@link CollectionEvent#getIndex() index} of the event will be -1.
     * @param {HomePieceOfFurniture} piece  the piece to remove
     */
    public deletePieceOfFurniture(piece: HomePieceOfFurniture) {
        this.deselectItem(piece);
        if (piece != null && piece instanceof <any>HomeFurnitureGroup){
            {
                let array = (<HomeFurnitureGroup>piece).getAllFurniture();
                for(let index = 0; index < array.length; index++) {
                    let groupPiece = array[index];
                    {
                        this.deselectItem(groupPiece);
                    }
                }
            }
        }
        const index: number = this.furniture.indexOf(piece);
        const group: HomeFurnitureGroup = index === -1 ? this.getPieceOfFurnitureGroup(piece, null, this.furniture) : null;
        if (index !== -1 || group != null){
            piece.setLevel(null);
            this.furniture = <any>(this.furniture.slice(0));
            if (group != null){
                group.deletePieceOfFurniture(piece);
                this.furnitureChangeSupport.fireCollectionChanged(piece, CollectionEvent.Type.DELETE);
            } else {
                /* remove */this.furniture.splice(index, 1)[0];
                this.furnitureChangeSupport.fireCollectionChanged(piece, index, CollectionEvent.Type.DELETE);
            }
        }
    }

    /**
     * Returns the furniture group that contains the given <code>piece</code> or <code>null</code>
     * if it can't be found.
     * @param {HomePieceOfFurniture} piece
     * @param {HomeFurnitureGroup} furnitureGroup
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomeFurnitureGroup}
     * @private
     */
    getPieceOfFurnitureGroup(piece: HomePieceOfFurniture, furnitureGroup: HomeFurnitureGroup, furniture: Array<HomePieceOfFurniture>): HomeFurnitureGroup {
        for(let index = 0; index < furniture.length; index++) {
            let homePiece = furniture[index];
            {
                if (/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(homePiece,piece))){
                    return furnitureGroup;
                } else if (homePiece != null && homePiece instanceof <any>HomeFurnitureGroup){
                    const group: HomeFurnitureGroup = this.getPieceOfFurnitureGroup(piece, <HomeFurnitureGroup>homePiece, (<HomeFurnitureGroup>homePiece).getFurniture());
                    if (group != null){
                        return group;
                    }
                }
            }
        }
        return null;
    }

    /**
     * Adds the selection <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addSelectionListener(listener: SelectionListener) {
        /* add */(this.selectionListeners.push(listener)>0);
    }

    /**
     * Removes the selection <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeSelectionListener(listener: SelectionListener) {
        /* remove */(a => { let index = a.indexOf(listener); if(index>=0) { a.splice(index, 1); return true; } else { return false; }})(this.selectionListeners);
    }

    /**
     * Returns a list of the selected items in home.
     * @return {*[]}
     */
    public getSelectedItems(): Array<Selectable> {
        return /* unmodifiableList */this.selectedItems.slice(0);
    }

    /**
     * Returns <code>true</code> if the given <code>item</code> is selected in this home
     * @param {Object} item a selectable item.
     * @return {boolean}
     */
    public isItemSelected(item: Selectable): boolean {
        return /* contains */(this.selectedItems.indexOf(<any>(item)) >= 0);
    }

    /**
     * Sets the selected items in home and notifies listeners selection change.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} selectedItems the list of selected items
     */
    public setSelectedItems(selectedItems: Array<any>) {
        const oldSelectedItems: Array<Selectable> = /* unmodifiableList */this.selectedItems.slice(0);
        this.selectedItems = <any>(selectedItems.slice(0));
        if (!/* isEmpty */(this.selectionListeners.length == 0)){
            const selectionEvent: SelectionEvent = new SelectionEvent(this, oldSelectedItems, this.getSelectedItems());
            const listeners: SelectionListener[] = /* toArray */this.selectionListeners.slice(0);
            for(let index = 0; index < listeners.length; index++) {
                let listener = listeners[index];
                {
                    listener.selectionChanged(selectionEvent);
                }
            }
        }
    }

    /**
     * Deselects <code>item</code> if it's selected and notifies listeners selection change.
     * @param {Object} item  the item to remove from selected items
     */
    public deselectItem(item: Selectable) {
        const pieceSelectionIndex: number = this.selectedItems.indexOf(item);
        if (pieceSelectionIndex !== -1){
            const selectedItems: Array<Selectable> = <any>(this.getSelectedItems().slice(0));
            /* remove */selectedItems.splice(pieceSelectionIndex, 1)[0];
            this.setSelectedItems(selectedItems);
        }
    }

    /**
     * Adds the room <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addRoomsListener(listener: CollectionListener<Room>) {
        this.roomsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the room <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeRoomsListener(listener: CollectionListener<Room>) {
        this.roomsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the rooms of this home.
     * @return {Room[]}
     */
    public getRooms(): Array<Room> {
        return /* unmodifiableList */this.rooms.slice(0);
    }

    public addRoom$com_eteks_sweethome3d_model_Room(room: Room) {
        this.addRoom$com_eteks_sweethome3d_model_Room$int(room, /* size */(<number>this.rooms.length));
    }

    public addRoom$com_eteks_sweethome3d_model_Room$int(room: Room, index: number) {
        this.rooms = <any>(this.rooms.slice(0));
        if (index < 0 || index > this.rooms.length) {
            // ArrayList.add(int, E) (rangeCheckForAdd)
            throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + this.rooms.length);
        }
        /* add */this.rooms.splice(index, 0, room);
        room.setLevel(this.selectedLevel);
        this.roomsChangeSupport.fireCollectionChanged(room, index, CollectionEvent.Type.ADD);
    }

    /**
     * Adds the <code>room</code> in parameter at a given <code>index</code>.
     * Once the <code>room</code> is added, room listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Room} room   the room to add
     * @param {number} index  the index at which the room will be added
     */
    public addRoom(room?: any, index?: any) {
        if (((room != null && room instanceof <any>Room) || room === null) && ((typeof index === 'number') || index === null)) {
            return <any>this.addRoom$com_eteks_sweethome3d_model_Room$int(room, index);
        } else if (((room != null && room instanceof <any>Room) || room === null) && index === undefined) {
            return <any>this.addRoom$com_eteks_sweethome3d_model_Room(room);
        } else throw new Error('invalid overload');
    }

    /**
     * Removes the given <code>room</code> from the set of rooms of this home.
     * Once the <code>room</code> is removed, room listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {Room} room  the room to remove
     */
    public deleteRoom(room: Room) {
        this.deselectItem(room);
        const index: number = this.rooms.indexOf(room);
        if (index !== -1){
            room.setLevel(null);
            this.rooms = <any>(this.rooms.slice(0));
            /* remove */this.rooms.splice(index, 1)[0];
            this.roomsChangeSupport.fireCollectionChanged(room, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the wall <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addWallsListener(listener: CollectionListener<Wall>) {
        this.wallsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the wall <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeWallsListener(listener: CollectionListener<Wall>) {
        this.wallsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the walls of this home.
     * @return {Wall[]}
     */
    public getWalls(): Array<Wall> {
        return /* unmodifiableCollection */this.walls.slice(0);
    }

    /**
     * Adds the given <code>wall</code> to the set of walls of this home.
     * Once the <code>wall</code> is added, wall listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Wall} wall  the wall to add
     */
    public addWall(wall: Wall) {
        this.walls = <any>(this.walls.slice(0));
        /* add */(this.walls.push(wall)>0);
        wall.setLevel(this.selectedLevel);
        this.wallsChangeSupport.fireCollectionChanged(wall, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given <code>wall</code> from the set of walls of this home.
     * Once the <code>wall</code> is removed, wall listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * If any wall is attached to <code>wall</code> they will be detached from it.
     * @param {Wall} wall  the wall to remove
     */
    public deleteWall(wall: Wall) {
        this.deselectItem(wall);
        {
            let array = this.getWalls();
            for(let index = 0; index < array.length; index++) {
                let otherWall = array[index];
                {
                    if (wall == null) {
                        // wall.equals(...) (Home.java:1089)
                        throw new TypeError('Cannot invoke "Object.equals(Object)" because "wall" is null');
                    }
                    if (/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(wall,otherWall.getWallAtStart()))){
                        otherWall.setWallAtStart(null);
                    } else if (/* equals */(<any>((o1: any, o2: any) => { if (o1 && o1.equals) { return o1.equals(o2); } else { return o1 === o2; } })(wall,otherWall.getWallAtEnd()))){
                        otherWall.setWallAtEnd(null);
                    }
                }
            }
        }
        const index: number = this.walls.indexOf(wall);
        if (index !== -1){
            wall.setLevel(null);
            this.walls = <any>(this.walls.slice(0));
            /* remove */this.walls.splice(index, 1)[0];
            this.wallsChangeSupport.fireCollectionChanged(wall, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the polyline <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addPolylinesListener(listener: CollectionListener<Polyline>) {
        this.polylinesChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the polyline <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removePolylinesListener(listener: CollectionListener<Polyline>) {
        this.polylinesChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the polylines of this home.
     * @return {Polyline[]}
     */
    public getPolylines(): Array<Polyline> {
        return /* unmodifiableList */this.polylines.slice(0);
    }

    public addPolyline$com_eteks_sweethome3d_model_Polyline(polyline: Polyline) {
        this.addPolyline$com_eteks_sweethome3d_model_Polyline$int(polyline, /* size */(<number>this.polylines.length));
    }

    public addPolyline$com_eteks_sweethome3d_model_Polyline$int(polyline: Polyline, index: number) {
        this.polylines = <any>(this.polylines.slice(0));
        if (index < 0 || index > this.polylines.length) {
            // ArrayList.add(int, E) (rangeCheckForAdd)
            throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + this.polylines.length);
        }
        /* add */this.polylines.splice(index, 0, polyline);
        polyline.setLevel(this.selectedLevel);
        this.polylinesChangeSupport.fireCollectionChanged(polyline, CollectionEvent.Type.ADD);
    }

    /**
     * Adds a <code>polyline</code> at a given <code>index</code> of the set of polylines of this home.
     * Once the <code>polyline</code> is added, polyline listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Polyline} polyline  the polyline to add
     * @param {number} index  the index at which the polyline will be added
     */
    public addPolyline(polyline?: any, index?: any) {
        if (((polyline != null && polyline instanceof <any>Polyline) || polyline === null) && ((typeof index === 'number') || index === null)) {
            return <any>this.addPolyline$com_eteks_sweethome3d_model_Polyline$int(polyline, index);
        } else if (((polyline != null && polyline instanceof <any>Polyline) || polyline === null) && index === undefined) {
            return <any>this.addPolyline$com_eteks_sweethome3d_model_Polyline(polyline);
        } else throw new Error('invalid overload');
    }

    /**
     * Removes a given <code>polyline</code> from the set of polylines of this home.
     * Once the <code>polyline</code> is removed, polyline listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {Polyline} polyline  the polyline to remove
     */
    public deletePolyline(polyline: Polyline) {
        this.deselectItem(polyline);
        const index: number = this.polylines.indexOf(polyline);
        if (index !== -1){
            polyline.setLevel(null);
            this.polylines = <any>(this.polylines.slice(0));
            /* remove */this.polylines.splice(index, 1)[0];
            this.polylinesChangeSupport.fireCollectionChanged(polyline, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the dimension line <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addDimensionLinesListener(listener: CollectionListener<DimensionLine>) {
        this.dimensionLinesChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the dimension line <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeDimensionLinesListener(listener: CollectionListener<DimensionLine>) {
        this.dimensionLinesChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the dimension lines of this home.
     * @return {DimensionLine[]}
     */
    public getDimensionLines(): Array<DimensionLine> {
        return /* unmodifiableCollection */this.dimensionLines.slice(0);
    }

    /**
     * Adds the given dimension line to the set of dimension lines of this home.
     * Once <code>dimensionLine</code> is added, dimension line listeners added
     * to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {DimensionLine} dimensionLine  the dimension line to add
     */
    public addDimensionLine(dimensionLine: DimensionLine) {
        this.dimensionLines = <any>(this.dimensionLines.slice(0));
        /* add */(this.dimensionLines.push(dimensionLine)>0);
        dimensionLine.setLevel(this.selectedLevel);
        this.dimensionLinesChangeSupport.fireCollectionChanged(dimensionLine, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given dimension line from the set of dimension lines of this home.
     * Once <code>dimensionLine</code> is removed, dimension line listeners added
     * to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {DimensionLine} dimensionLine  the dimension line to remove
     */
    public deleteDimensionLine(dimensionLine: DimensionLine) {
        this.deselectItem(dimensionLine);
        const index: number = this.dimensionLines.indexOf(dimensionLine);
        if (index !== -1){
            dimensionLine.setLevel(null);
            this.dimensionLines = <any>(this.dimensionLines.slice(0));
            /* remove */this.dimensionLines.splice(index, 1)[0];
            this.dimensionLinesChangeSupport.fireCollectionChanged(dimensionLine, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the label <code>listener</code> in parameter to this home.
     * @param {Object} listener the listener to add
     */
    public addLabelsListener(listener: CollectionListener<Label>) {
        this.labelsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the label <code>listener</code> in parameter from this home.
     * @param {Object} listener the listener to remove
     */
    public removeLabelsListener(listener: CollectionListener<Label>) {
        this.labelsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the labels of this home.
     * @return {Label[]}
     */
    public getLabels(): Array<Label> {
        return /* unmodifiableCollection */this.labels.slice(0);
    }

    /**
     * Adds the given label to the set of labels of this home.
     * Once <code>label</code> is added, label listeners added
     * to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Label} label  the label to add
     */
    public addLabel(label: Label) {
        this.labels = <any>(this.labels.slice(0));
        /* add */(this.labels.push(label)>0);
        label.setLevel(this.selectedLevel);
        this.labelsChangeSupport.fireCollectionChanged(label, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given label from the set of labels of this home.
     * Once <code>label</code> is removed, label listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {Label} label  the label to remove
     */
    public deleteLabel(label: Label) {
        this.deselectItem(label);
        const index: number = this.labels.indexOf(label);
        if (index !== -1){
            label.setLevel(null);
            this.labels = <any>(this.labels.slice(0));
            /* remove */this.labels.splice(index, 1)[0];
            this.labelsChangeSupport.fireCollectionChanged(label, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns all the selectable and viewable items in this home, except the observer camera.
     * @return {*[]} a list containing viewable walls, rooms, furniture, dimension lines, polylines, labels and compass.
     */
    public getSelectableViewableItems(): Array<Selectable> {
        const items: Array<Selectable> = <any>([]);
        this.addViewableItems<any>(this.walls, items);
        this.addViewableItems<any>(this.rooms, items);
        this.addViewableItems<any>(this.dimensionLines, items);
        this.addViewableItems<any>(this.polylines, items);
        this.addViewableItems<any>(this.labels, items);
        {
            let array = this.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    if (piece.isVisible() && (piece.getLevel() == null || piece.getLevel().isViewable())){
                        /* add */(items.push(piece)>0);
                    }
                }
            }
        }
        if (this.compass.isVisible()){
            /* add */(items.push(this.compass)>0);
        }
        return items;
    }

    /**
     * Adds the viewable items to the set of selectable viewable items.
     * @param {*[]} items
     * @param {*[]} selectableViewableItems
     * @private
     */
    addViewableItems<T extends Selectable>(items: Array<T>, selectableViewableItems: Array<Selectable>) {
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (item != null && (item.constructor != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf("com.eteks.sweethome3d.model.Elevatable") >= 0)){
                    const elevatableItem: Elevatable = <any>item;
                    if (elevatableItem.getLevel() == null || elevatableItem.getLevel().isViewable()){
                        /* add */(selectableViewableItems.push(item)>0);
                    }
                }
            }
        }
    }

    /**
     * Returns all the mutable objects handled by this home.
     * @return {HomeObject[]} a list containing environment, compass, levels, walls, rooms, furniture and their possible children,
     * polylines, dimension lines, labels and cameras.
     */
    public getHomeObjects(): Array<HomeObject> {
        const homeItems: Array<HomeObject> = <any>([]);
        /* add */(homeItems.push(this.environment)>0);
        /* add */(homeItems.push(this.compass)>0);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.levels);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.walls);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.rooms);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.dimensionLines);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.polylines);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.labels);
        {
            let array = this.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    /* add */(homeItems.push(piece)>0);
                    if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, (<HomeFurnitureGroup>piece).getAllFurniture());
                    }
                }
            }
        }
        /* add */(homeItems.push(this.topCamera)>0);
        /* add */(homeItems.push(this.observerCamera)>0);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.storedCameras);
        /* addAll */((l1, l2) => l1.push.apply(l1, l2))(homeItems, this.environment.getVideoCameraPath());
        return homeItems;
    }

    /**
     * Returns <code>true</code> if this home doesn't contain any item i.e.
     * no piece of furniture, no wall, no room, no dimension line and no label.
     * @return {boolean}
     */
    public isEmpty(): boolean {
        return /* isEmpty */(this.furniture.length == 0) && /* isEmpty */(this.walls.length == 0) && /* isEmpty */(this.rooms.length == 0) && /* isEmpty */(this.dimensionLines.length == 0) && /* isEmpty */(this.polylines.length == 0) && /* isEmpty */(this.labels.length == 0);
    }

    /**
     * Returns the wall height of this home.
     * @return {number}
     */
    public getWallHeight(): number {
        return this.wallHeight;
    }

    /**
     * Returns the name of this home.
     * @return {string}
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this home and fires a <code>PropertyChangeEvent</code>.
     * @param {string} name  the new name of this home
     */
    public setName(name: string) {
        if (name !== this.name && (name == null || !(name === this.name))){
            const oldName: string = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange(/* name */"NAME", oldName, name);
        }
    }

    /**
     * Returns whether the state of this home is modified or not.
     * @return {boolean}
     */
    public isModified(): boolean {
        return this.modified;
    }

    /**
     * Sets the modified state of this home and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} modified
     */
    public setModified(modified: boolean) {
        if (modified !== this.modified){
            this.modified = modified;
            this.propertyChangeSupport.firePropertyChange(/* name */"MODIFIED", !modified, modified);
        }
    }

    /**
     * Returns whether this home was recovered or not.
     * @return {boolean}
     */
    public isRecovered(): boolean {
        return this.recovered;
    }

    /**
     * Sets whether this home was recovered or not and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} recovered
     */
    public setRecovered(recovered: boolean) {
        if (recovered !== this.recovered){
            this.recovered = recovered;
            this.propertyChangeSupport.firePropertyChange(/* name */"RECOVERED", !recovered, recovered);
        }
    }

    /**
     * Returns whether this home was repaired or not.
     * @return {boolean}
     */
    public isRepaired(): boolean {
        return this.repaired;
    }

    /**
     * Sets whether this home is repaired or not and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} repaired
     */
    public setRepaired(repaired: boolean) {
        if (repaired !== this.repaired){
            this.repaired = repaired;
            this.propertyChangeSupport.firePropertyChange(/* name */"REPAIRED", !repaired, repaired);
        }
    }

    /**
     * Returns the furniture property name on which home is sorted or <code>null</code> if
     * home furniture isn't sorted.
     * @return {string}
     */
    public getFurnitureSortedPropertyName(): string {
        return this.furnitureSortedPropertyName;
    }

    /**
     * Sets the furniture property name on which this home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     * @param {string} furnitureSortedPropertyName the name of the property
     */
    public setFurnitureSortedPropertyName(furnitureSortedPropertyName: string) {
        if (furnitureSortedPropertyName !== this.furnitureSortedPropertyName && (furnitureSortedPropertyName == null || !(furnitureSortedPropertyName === this.furnitureSortedPropertyName))){
            const oldFurnitureSortedPropertyName: string = this.furnitureSortedPropertyName;
            this.furnitureSortedPropertyName = furnitureSortedPropertyName;
            this.furnitureSortedProperty = furnitureSortedPropertyName != null ? Home.sortablePropertyOf(furnitureSortedPropertyName) : null;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_SORTED_PROPERTY", oldFurnitureSortedPropertyName, furnitureSortedPropertyName);
        }
    }

    /**
     * Returns the furniture property on which home is sorted or <code>null</code> if
     * home furniture isn't sorted.
     * @deprecated {@link #getFurnitureSortedProperty()} and {@link #setFurnitureSortedProperty(HomePieceOfFurniture.SortableProperty)}
     * should be replaced by calls to {@link #getFurnitureSortedPropertyName()} and {@link #setFurnitureSortedPropertyName(String)}
     * to allow sorting on additional properties.
     * @return {string}
     */
    public getFurnitureSortedProperty(): any {
        return this.furnitureSortedProperty;
    }

    /**
     * Sets the furniture property on which this home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     * @param {string} furnitureSortedProperty the new property
     * @deprecated {@link #getFurnitureSortedProperty()} and {@link #setFurnitureSortedProperty(HomePieceOfFurniture.SortableProperty)}
     * should be replaced by calls to {@link #getFurnitureSortedPropertyName()} and {@link #setFurnitureSortedPropertyName(String)}
     * to allow sorting on additional properties.
     */
    public setFurnitureSortedProperty(furnitureSortedProperty: any) {
        if (furnitureSortedProperty !== this.furnitureSortedProperty && (furnitureSortedProperty == null || !/* equals */(furnitureSortedProperty == this.furnitureSortedProperty))){
            const oldFurnitureSortedProperty: any = this.furnitureSortedProperty;
            this.furnitureSortedProperty = furnitureSortedProperty;
            this.furnitureSortedPropertyName = furnitureSortedProperty != null ? /* name */furnitureSortedProperty : null;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_SORTED_PROPERTY", oldFurnitureSortedProperty, furnitureSortedProperty);
        }
    }

    /**
     * Returns whether furniture is sorted in ascending or descending order.
     * @return {boolean}
     */
    public isFurnitureDescendingSorted(): boolean {
        return this.furnitureDescendingSorted;
    }

    /**
     * Sets the furniture sort order on which home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} furnitureDescendingSorted
     */
    public setFurnitureDescendingSorted(furnitureDescendingSorted: boolean) {
        if (furnitureDescendingSorted !== this.furnitureDescendingSorted){
            this.furnitureDescendingSorted = furnitureDescendingSorted;
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_DESCENDING_SORTED", !furnitureDescendingSorted, furnitureDescendingSorted);
        }
    }

    /**
     * Returns a list of the furniture property names that are visible.
     * @return {string[]}
     */
    public getFurnitureVisiblePropertyNames(): Array<string> {
        if (this.furnitureVisiblePropertyNames == null){
            return /* emptyList */[];
        } else {
            return /* unmodifiableList */this.furnitureVisiblePropertyNames.slice(0);
        }
    }

    /**
     * Sets the furniture property names that are visible and the order in which they are visible,
     * then fires a <code>PropertyChangeEvent</code>.
     * @param {string[]} furnitureVisiblePropertyNames  the property names to display
     */
    public setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames: Array<string>) {
        if (furnitureVisiblePropertyNames !== this.furnitureVisiblePropertyNames && (furnitureVisiblePropertyNames == null || !/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(furnitureVisiblePropertyNames, this.furnitureVisiblePropertyNames))){
            const oldFurnitureVisiblePropertyNames: Array<string> = this.furnitureVisiblePropertyNames;
            this.furnitureVisiblePropertyNames = <any>(furnitureVisiblePropertyNames.slice(0));
            this.furnitureVisibleProperties = <any>([]);
            for(let index = 0; index < furnitureVisiblePropertyNames.length; index++) {
                let propertyName = furnitureVisiblePropertyNames[index];
                {
                    const property = Home.sortablePropertyOf(propertyName);
                    if (property != null) {
                        this.furnitureVisibleProperties.push(property);
                    }
                }
            }
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_VISIBLE_PROPERTIES", /* unmodifiableList */oldFurnitureVisiblePropertyNames.slice(0), /* unmodifiableList */furnitureVisiblePropertyNames.slice(0));
        }
    }

    /**
     * Returns a list of the furniture properties that are visible.
     * @deprecated {@link #getFurnitureVisibleProperties()} and {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     * should be replaced by calls to {@link #getFurnitureVisiblePropertyNames()} and {@link #setFurnitureSortedPropertyName(List<String>)}
     * to allow displaying additional properties.
     * @return {string[]}
     */
    public getFurnitureVisibleProperties(): Array<any> {
        if (this.furnitureVisibleProperties == null){
            return /* emptyList */[];
        } else {
            return /* unmodifiableList */this.furnitureVisibleProperties.slice(0);
        }
    }

    /**
     * Sets the furniture properties that are visible and the order in which they are visible,
     * then fires a <code>PropertyChangeEvent</code>.
     * @param {string[]} furnitureVisibleProperties  the properties to display
     * @deprecated {@link #getFurnitureVisibleProperties()} and {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     * should be replaced by calls to {@link #getFurnitureVisiblePropertyNames()} and {@link #setFurnitureSortedPropertyName(List<String>)}
     * to allow displaying additional properties.
     */
    public setFurnitureVisibleProperties(furnitureVisibleProperties: Array<any>) {
        if (furnitureVisibleProperties !== this.furnitureVisibleProperties && (furnitureVisibleProperties == null || !/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(furnitureVisibleProperties, this.furnitureVisibleProperties))){
            const oldFurnitureVisibleProperties: Array<any> = this.furnitureVisibleProperties;
            this.furnitureVisibleProperties = <any>(furnitureVisibleProperties.slice(0));
            this.furnitureVisiblePropertyNames = <any>([]);
            for(let index = 0; index < furnitureVisibleProperties.length; index++) {
                let property = furnitureVisibleProperties[index];
                {
                    if (property == null) {
                        // property.name() (Home.java:1647)
                        throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "<local4>" is null');
                    }
                    /* add */(this.furnitureVisiblePropertyNames.push(/* name */property)>0);
                }
            }
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_VISIBLE_PROPERTIES", /* unmodifiableList */oldFurnitureVisibleProperties.slice(0), /* unmodifiableList */furnitureVisibleProperties.slice(0));
        }
    }

    /**
     * Returns the list of furniture additional properties which should be handled in the user interface.
     * @return {ObjectProperty[]}
     */
    public getFurnitureAdditionalProperties(): Array<ObjectProperty> {
        return /* unmodifiableList */this.furnitureAdditionalProperties.slice(0);
    }

    /**
     * Sets the list of furniture additional properties which should be handled in the user interface.
     * @param {ObjectProperty[]} furnitureAdditionalProperties
     */
    public setFurnitureAdditionalProperties(furnitureAdditionalProperties: Array<ObjectProperty>) {
        if (furnitureAdditionalProperties !== this.furnitureAdditionalProperties && (furnitureAdditionalProperties == null || !/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(!(a1[i] == a2[i] || (a1[i] != null && a1[i].equals(a2[i])))) return false; } return true; })(furnitureAdditionalProperties, this.furnitureAdditionalProperties))){
            const oldFurnitureAdditionalProperties: Array<ObjectProperty> = this.furnitureAdditionalProperties;
            this.furnitureAdditionalProperties = <any>(furnitureAdditionalProperties.slice(0));
            const furnitureVisiblePropertyNames: Array<string> = <any>(this.getFurnitureVisiblePropertyNames().slice(0));
            for(let i: number = /* size */(<number>furnitureVisiblePropertyNames.length) - 1; i >= 0; i--) {{
                if (Home.sortablePropertyOf(furnitureVisiblePropertyNames[i]) == null
                    && !Home.containsEqualProperty(furnitureAdditionalProperties, new ObjectProperty(furnitureVisiblePropertyNames[i]))) {
                    furnitureVisiblePropertyNames.splice(i, 1);
                }
            };}
            this.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
            if (this.getFurnitureSortedPropertyName() != null
                && !Home.containsEqualProperty(furnitureAdditionalProperties, new ObjectProperty(this.getFurnitureSortedPropertyName()))) {
                this.setFurnitureSortedPropertyName(null);
            }
            this.propertyChangeSupport.firePropertyChange(/* name */"FURNITURE_ADDITIONAL_PROPERTIES", /* unmodifiableList */oldFurnitureAdditionalProperties.slice(0), /* unmodifiableList */furnitureAdditionalProperties.slice(0));
        }
    }

    /**
     * Returns the plan background image of this home.
     * @return {BackgroundImage}
     */
    public getBackgroundImage(): BackgroundImage {
        return this.backgroundImage;
    }

    /**
     * Sets the plan background image of this home and fires a <code>PropertyChangeEvent</code>.
     * @param {BackgroundImage} backgroundImage  the new background image
     */
    public setBackgroundImage(backgroundImage: BackgroundImage) {
        if (backgroundImage !== this.backgroundImage){
            const oldBackgroundImage: BackgroundImage = this.backgroundImage;
            this.backgroundImage = backgroundImage;
            this.propertyChangeSupport.firePropertyChange(/* name */"BACKGROUND_IMAGE", oldBackgroundImage, backgroundImage);
        }
    }

    /**
     * Returns the camera used to display this home from a top point of view.
     * @return {Camera}
     */
    public getTopCamera(): Camera {
        return this.topCamera;
    }

    /**
     * Returns the camera used to display this home from an observer point of view.
     * @return {ObserverCamera}
     */
    public getObserverCamera(): ObserverCamera {
        return this.observerCamera;
    }

    /**
     * Sets the camera used to display this home and fires a <code>PropertyChangeEvent</code>.
     * @param {Camera} camera  the camera to use
     */
    public setCamera(camera: Camera) {
        if (camera !== this.camera){
            const oldCamera: Camera = this.camera;
            this.camera = camera;
            this.propertyChangeSupport.firePropertyChange(/* name */"CAMERA", oldCamera, camera);
        }
    }

    /**
     * Returns the camera used to display this home.
     * @return {Camera}
     */
    public getCamera(): Camera {
        if (this.camera == null){
            this.camera = this.getTopCamera();
        }
        return this.camera;
    }

    /**
     * Sets the cameras stored by this home and fires a <code>PropertyChangeEvent</code>.
     * The list given as parameter is cloned but not the camera instances it contains.
     * @param {Camera[]} storedCameras  the new list of cameras
     */
    public setStoredCameras(storedCameras: Array<Camera>) {
        if (!/* equals */((a1, a2) => { if(a1==null && a2==null) return true; if(a1==null || a2==null) return false; if(a1.length != a2.length) return false; for(let i = 0; i < a1.length; i++) { if(<any>a1[i] != <any>a2[i]) return false; } return true; })(this.storedCameras, storedCameras)){
            const oldStoredCameras: Array<Camera> = this.storedCameras;
            if (storedCameras == null){
                this.storedCameras = /* emptyList */[];
            } else {
                this.storedCameras = <any>(storedCameras.slice(0));
            }
            this.propertyChangeSupport.firePropertyChange(/* name */"STORED_CAMERAS", /* unmodifiableList */oldStoredCameras.slice(0), /* unmodifiableList */storedCameras.slice(0));
        }
    }

    /**
     * Returns a list of the cameras stored by this home.
     * @return {Camera[]}
     */
    public getStoredCameras(): Array<Camera> {
        return /* unmodifiableList */this.storedCameras.slice(0);
    }

    /**
     * Returns the environment attributes of this home.
     * @return {HomeEnvironment}
     */
    public getEnvironment(): HomeEnvironment {
        return this.environment;
    }

    /**
     * Returns the compass associated to this home.
     * @return {Compass}
     */
    public getCompass(): Compass {
        return this.compass;
    }

    /**
     * Returns the print attributes of this home.
     * @return {HomePrint}
     */
    public getPrint(): HomePrint {
        return this.print;
    }

    /**
     * Sets the print attributes of this home and fires a <code>PropertyChangeEvent</code>.
     * @param {HomePrint} print  the new print attributes
     */
    public setPrint(print: HomePrint) {
        if (print !== this.print){
            const oldPrint: HomePrint = this.print;
            this.print = print;
            this.propertyChangeSupport.firePropertyChange(/* name */"PRINT", oldPrint, print);
        }
        this.print = print;
    }

    /**
     * Returns the value of the visual property <code>name</code> associated with this home.
     * @deprecated {@link #getVisualProperty(String)} and {@link #setVisualProperty(String, Object)}
     * should be replaced by calls to {@link #getProperty(String)} and {@link #setProperty(String, String)}
     * to ensure they can be easily saved and read. Future file format might not save visual properties anymore.
     * @param {string} name
     * @return {Object}
     */
    public getVisualProperty(name: string): any {
        const value = name == null ? this.nullNamedVisualProperty : Home.getEntry(this.visualProperties, name);
        return value === undefined ? null : value;
    }

    /**
     * Sets a visual property associated with this home.
     * @deprecated {@link #getVisualProperty(String)} and {@link #setVisualProperty(String, Object)}
     * should be replaced by calls to {@link #getProperty(String)} and {@link #setProperty(String, String)}
     * to ensure they can be easily saved and read. Future file format might not save visual properties anymore.
     * @param {string} name
     * @param {Object} value
     */
    public setVisualProperty(name: string, value: any) {
        if (name == null) {
            this.nullNamedVisualProperty = value;
        } else {
            Home.putEntry(this.visualProperties, name, value);
        }
    }

    /**
     * Returns the value of the property <code>name</code> associated with this home.
     * @return {string} the value of the property or <code>null</code> if it doesn't exist.
     * @param {string} name
     */
    public getProperty(name: string): string {
        const value = name == null ? this.nullNamedProperty : Home.getEntry<string>(this.properties, name);
        return value === undefined ? null : value;
    }

    /**
     * Returns the numeric value of the property <code>name</code> associated with this home.
     * @return {number} an instance of {@link Long}, {@link Double} or <code>null</code> if the property
     * doesn't exist or can't be parsed.
     * @param {string} name
     */
    public getNumericProperty(name: string): number {
        const value: string = this.getProperty(name);
        if (value != null){
            const longValue = Home.parseLong(value);
            return longValue != null ? longValue : Home.parseDouble(value);
        }
        return null;
    }

    /**
     * Sets a property associated with this home. Once the property is updated,
     * listeners added to this home will receive a change event of
     * {@link PropertyChangeEvent} class.<br>
     * To avoid any issue with existing or future properties of Sweet Home 3D classes,
     * do not use property names written with only upper case letters.
     * @param {string} name   the name of the property to set
     * @param {string} value  the new value of the property
     */
    public setProperty(name: string, value: string) {
        const oldValue: string = this.getProperty(name);
        if (value == null){
            if (oldValue != null){
                if (name == null) {
                    this.nullNamedProperty = undefined;
                } else {
                    delete this.properties[name];
                }
                this.propertyChangeSupport.firePropertyChange(name, oldValue, null);
            }
        } else {
            if (name == null) {
                this.nullNamedProperty = value;
            } else {
                Home.putEntry(this.properties, name, value);
            }
            this.propertyChangeSupport.firePropertyChange(name, oldValue, value);
        }
    }

    /**
     * Returns the property names.
     * @return {string[]} a collection of all the names of the properties set with {@link #setProperty(String, String) setProperty}
     */
    public getPropertyNames(): Array<string> {
        const names: Array<string> = Object.keys(this.properties);
        if (this.nullNamedProperty !== undefined) {
            // A HashMap lists its null key first
            names.unshift(null);
        }
        return names;
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this home for a specific property name.
     * Properties set with {@link #setProperty(String, String) setProperty} will be notified with
     * an event of {@link PropertyChangeEvent} class which property name will be equal to the property,
     * whereas changes on properties of {@link Property} enum will be notified with an event where
     * the property name will be equal to the value returned by {@link Property#name()} call.
     * @param {string} propertyName
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(propertyName: string, listener: PropertyChangeListener) {
        this.propertyChangeSupport.addPropertyChangeListener(propertyName, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this object.
     * @param {string} propertyName
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(propertyName: string, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(propertyName, listener);
    }

    /**
     * Returns <code>true</code> if the home objects belonging to the base plan
     * (generally walls, rooms, dimension lines and texts) are locked.
     * @return {boolean}
     */
    public isBasePlanLocked(): boolean {
        return this.basePlanLocked;
    }

    /**
     * Sets whether home objects belonging to the base plan (generally walls, rooms,
     * dimension lines and texts) are locked and fires a <code>PropertyChangeEvent</code>.
     * @param {boolean} basePlanLocked
     */
    public setBasePlanLocked(basePlanLocked: boolean) {
        if (basePlanLocked !== this.basePlanLocked){
            this.basePlanLocked = basePlanLocked;
            this.propertyChangeSupport.firePropertyChange(/* name */"BASE_PLAN_LOCKED", !basePlanLocked, basePlanLocked);
        }
    }

    /**
     * Returns the version of this home, the last time it was serialized or
     * or {@link #CURRENT_VERSION} if it is not serialized yet or
     * was serialized with Sweet Home 3D 0.x.
     * Version is useful to know with which Sweet Home 3D version this home was saved
     * and warn user that he may lose information if he saves with
     * current application a home created by a more recent version.
     * @return {number}
     */
    public getVersion(): number {
        return this.version;
    }

    /**
     * Sets the version of this home.
     * @return {void} version  the new version
     * @param {number} version
     */
    public setVersion(version: number) {
        this.version = version;
    }

    /**
     * Returns a clone of this home and the objects it contains.
     * Listeners bound to this home aren't added to the returned home.
     * @return {Home}
     */
    public clone(): Home {
        // Java catches only CloneNotSupportedException, which a Cloneable Home never throws: any other exception of the copy goes
        // through (docs/FORK.md, defect 206)
        // Java's Object.clone: a copy of the fields, the class's prototype (not the original, which the clone would read through: ruling P4-D)
        const clone: Home = <Home>((o: any) => { let clone = Object.create(Object.getPrototypeOf(o)); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; })(this);
        Home.copyHomeData(this, clone);
        Home.initListenersSupport(clone);
        clone.addModelListeners();
        return clone;
    }

    /**
     * Returns the copy of the level <code>level</code> of <code>source</code> among the levels of <code>destination</code>, as Java's
     * <code>destination.levels.get(source.levels.indexOf(level))</code>: an IndexOutOfBoundsException for a level that is not one of
     * the source's (docs/FORK.md, defect 205).
     */
    static copiedLevel(source: Home, destination: Home, level: Level): Level {
        const index = source.levels.indexOf(level);
        return destination.levels[Objects.checkIndex(index, destination.levels.length)];
    }

    /**
     * Copies all data of a <code>source</code> home to a <code>destination</code> home.
     * @param {Home} source
     * @param {Home} destination
     * @private
     */
    static copyHomeData(source: Home, destination: Home) {
        destination.allLevelsSelection = source.allLevelsSelection;
        destination.name = source.name;
        destination.modified = source.modified;
        destination.recovered = source.recovered;
        destination.repaired = source.repaired;
        destination.backgroundImage = source.backgroundImage;
        destination.furnitureDescendingSorted = source.furnitureDescendingSorted;
        destination.version = source.version;
        destination.basePlanLocked = source.basePlanLocked;
        destination.skyColor = source.skyColor;
        destination.groundColor = source.groundColor;
        destination.lightColor = source.lightColor;
        destination.wallsAlpha = source.wallsAlpha;
        destination.furnitureSortedProperty = source.furnitureSortedProperty;
        destination.selectedItems = <any>([]);
        destination.furniture = Home.cloneSelectableItems<any>(source.furniture, source.selectedItems, destination.selectedItems);
        destination.rooms = Home.cloneSelectableItems<any>(source.rooms, source.selectedItems, destination.selectedItems);
        destination.dimensionLines = Home.cloneSelectableItems<any>(source.dimensionLines, source.selectedItems, destination.selectedItems);
        destination.polylines = Home.cloneSelectableItems<any>(source.polylines, source.selectedItems, destination.selectedItems);
        destination.labels = Home.cloneSelectableItems<any>(source.labels, source.selectedItems, destination.selectedItems);
        destination.walls = /* clone */Wall.clone(source.walls);
        for(let i: number = 0; i < /* size */(<number>source.walls.length); i++) {{
            const wall: Wall = /* get */source.walls[i];
            if (/* contains */(source.selectedItems.indexOf(<any>(wall)) >= 0)){
                /* add */(destination.selectedItems.push(/* get */destination.walls[i])>0);
            }
        };}
        destination.levels = <any>([]);
        if (/* size */(<number>source.levels.length) > 0){
            for(let index = 0; index < source.levels.length; index++) {
                let level = source.levels[index];
                {
                    /* add */(destination.levels.push(/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(level))>0);
                }
            }
            for(let i: number = 0; i < /* size */(<number>source.furniture.length); i++) {{
                const pieceLevel: Level = /* get */source.furniture[i].getLevel();
                if (pieceLevel != null){
                    /* get */destination.furniture[i].setLevel(Home.copiedLevel(source, destination, pieceLevel));
                }
            };}
            for(let i: number = 0; i < /* size */(<number>source.rooms.length); i++) {{
                const roomLevel: Level = /* get */source.rooms[i].getLevel();
                if (roomLevel != null){
                    /* get */destination.rooms[i].setLevel(Home.copiedLevel(source, destination, roomLevel));
                }
            };}
            for(let i: number = 0; i < /* size */(<number>source.dimensionLines.length); i++) {{
                const dimensionLineLevel: Level = /* get */source.dimensionLines[i].getLevel();
                if (dimensionLineLevel != null){
                    /* get */destination.dimensionLines[i].setLevel(Home.copiedLevel(source, destination, dimensionLineLevel));
                }
            };}
            for(let i: number = 0; i < /* size */(<number>source.polylines.length); i++) {{
                const polylineLevel: Level = /* get */source.polylines[i].getLevel();
                if (polylineLevel != null){
                    /* get */destination.polylines[i].setLevel(Home.copiedLevel(source, destination, polylineLevel));
                }
            };}
            for(let i: number = 0; i < /* size */(<number>source.labels.length); i++) {{
                const labelLevel: Level = /* get */source.labels[i].getLevel();
                if (labelLevel != null){
                    /* get */destination.labels[i].setLevel(Home.copiedLevel(source, destination, labelLevel));
                }
            };}
            for(let i: number = 0; i < /* size */(<number>source.walls.length); i++) {{
                const wallLevel: Level = /* get */source.walls[i].getLevel();
                if (wallLevel != null){
                    /* get */destination.walls[i].setLevel(Home.copiedLevel(source, destination, wallLevel));
                }
            };}
            if (source.selectedLevel != null){
                destination.selectedLevel = Home.copiedLevel(source, destination, source.selectedLevel);
            }
        }
        if (source.print != null && source.print.getPrintedLevels() != null){
            const printedLevels: Array<Level> = <any>(source.print.getPrintedLevels().slice(0));
            for(let i: number = 0; i < /* size */(<number>printedLevels.length); i++) {{
                /* set */(printedLevels[i] = Home.copiedLevel(source, destination, /* get */printedLevels[i]));
            };}
            destination.print = new HomePrint(source.print.getPaperOrientation(), source.print.getPaperWidth(), source.print.getPaperHeight(), source.print.getPaperTopMargin(), source.print.getPaperLeftMargin(), source.print.getPaperBottomMargin(), source.print.getPaperRightMargin(), source.print.isFurniturePrinted(), source.print.isPlanPrinted(), printedLevels, source.print.isView3DPrinted(), source.print.getPlanScale(), source.print.getHeaderFormat(), source.print.getFooterFormat());
        } else {
            destination.print = source.print;
        }
        destination.observerCamera = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(source.observerCamera);
        destination.topCamera = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(source.topCamera);
        if (source.camera === source.observerCamera){
            destination.camera = destination.observerCamera;
            if (/* contains */(source.selectedItems.indexOf(<any>(source.observerCamera)) >= 0)){
                /* add */(destination.selectedItems.push(destination.observerCamera)>0);
            }
        } else {
            destination.camera = destination.topCamera;
        }
        destination.storedCameras = <any>([]);
        for(let index = 0; index < source.storedCameras.length; index++) {
            let camera = source.storedCameras[index];
            {
                /* add */(destination.storedCameras.push(/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(camera))>0);
            }
        }
        destination.environment = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(source.environment);
        destination.compass = /* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(source.compass);
        destination.furnitureVisibleProperties = <any>(source.furnitureVisibleProperties.slice(0));
        destination.furnitureVisiblePropertyNames = <any>(source.furnitureVisiblePropertyNames.slice(0));
        destination.visualProperties = Home.copyMap(source.visualProperties);
        destination.properties = Home.copyMap(source.properties);
        if (source.nullNamedVisualProperty !== undefined) {
            destination.nullNamedVisualProperty = source.nullNamedVisualProperty;
        }
        if (source.nullNamedProperty !== undefined) {
            destination.nullNamedProperty = source.nullNamedProperty;
        }
    }

    /**
     * Returns the list of cloned items in <code>source</code>.
     * If a cloned item is selected its clone will be selected too (ie added to
     * <code>destinationSelectedItems</code>).
     * @param {*[]} source
     * @param {*[]} sourceSelectedItems
     * @param {*[]} destinationSelectedItems
     * @return {*[]}
     * @private
     */
    static cloneSelectableItems<T extends Selectable>(source: Array<T>, sourceSelectedItems: Array<Selectable>, destinationSelectedItems: Array<Selectable>): Array<T> {
        const destination: Array<T> = <any>([]);
        for(let index = 0; index < source.length; index++) {
            let item = source[index];
            {
                const clone: T = <T><any>/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(item);
                /* add */(destination.push(clone)>0);
                if (/* contains */(sourceSelectedItems.indexOf(<any>(item)) >= 0)){
                    /* add */(destinationSelectedItems.push(clone)>0);
                } else if (item != null && item instanceof <any>HomeFurnitureGroup){
                    const sourceFurnitureGroup: Array<HomePieceOfFurniture> = (<any>item).getAllFurniture();
                    let destinationFurnitureGroup: Array<HomePieceOfFurniture> = null;
                    for(let i: number = 0, n: number = /* size */(<number>sourceFurnitureGroup.length); i < n; i++) {{
                        const piece: HomePieceOfFurniture = /* get */sourceFurnitureGroup[i];
                        if (/* contains */(sourceSelectedItems.indexOf(<any>(piece)) >= 0)){
                            if (destinationFurnitureGroup == null){
                                destinationFurnitureGroup = (<any>clone).getAllFurniture();
                            }
                            /* add */(destinationSelectedItems.push(/* get */destinationFurnitureGroup[i])>0);
                        }
                    };}
                }
            }
        }
        return destination;
    }

    /**
     * Returns a deep copy of home selectable <code>items</code>.
     * Duplicated items are at the same index as their original and use different ids.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items to duplicate
     * @return {*[]}
     */
    public static duplicate(items: Array<any>): Array<Selectable> {
        const list: Array<Selectable> = <any>([]);
        const duplicatedWalls: Array<Wall> = Wall.duplicate(Home.getWallsSubList(items));
        let wallIndex: number = 0;
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (item != null && item instanceof <any>Wall){
                    /* add */(list.push(/* get */duplicatedWalls[wallIndex++])>0);
                } else if (item != null && item instanceof <any>HomeObject){
                    /* add */(list.push(<Selectable><any>(<HomeObject><any>item).duplicate())>0);
                } else {
                    /* add */(list.push(/* clone *//* clone */((o: any) => { if (o.clone != undefined) { return (<any>o).clone(); } else { let clone = Object.create(o); for(let p in o) { if (o.hasOwnProperty(p)) clone[p] = o[p]; } return clone; } })(item))>0);
                }
            }
        }
        return list;
    }

    /**
     * Returns a sub list of <code>items</code> that contains only home furniture.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {HomePieceOfFurniture[]}
     */
    public static getFurnitureSubList(items: Array<any>): Array<HomePieceOfFurniture> {
        return Home.getSubList<any>(items, HomePieceOfFurniture);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only walls.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {Wall[]}
     */
    public static getWallsSubList(items: Array<any>): Array<Wall> {
        return Home.getSubList<any>(items, Wall);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only rooms.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {Room[]}
     */
    public static getRoomsSubList(items: Array<any>): Array<Room> {
        return Home.getSubList<any>(items, Room);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only labels.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {Polyline[]}
     */
    public static getPolylinesSubList(items: Array<any>): Array<Polyline> {
        return Home.getSubList<any>(items, Polyline);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only dimension lines.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {DimensionLine[]}
     */
    public static getDimensionLinesSubList(items: Array<any>): Array<DimensionLine> {
        return Home.getSubList<any>(items, DimensionLine);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only labels.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items  the items among which the search is done
     * @return {Label[]}
     */
    public static getLabelsSubList(items: Array<any>): Array<Label> {
        return Home.getSubList<any>(items, Label);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only instances of <code>subListClass</code>.
     * @param {? extends com.eteks.sweethome3d.model.Selectable[]} items         the items among which the search is done
     * @param {Object} subListClass  the class of the searched items
     * @return {*[]}
     */
    public static getSubList<T>(items: Array<any>, subListClass: any): Array<T> {
        const subList: Array<T> = <any>([]);
        for(let index = 0; index < items.length; index++) {
            let item = items[index];
            {
                if (/* isInstance */((c:any,o:any) => { if(typeof c === 'string') return (o.constructor && o.constructor["__interfaces"] && o.constructor["__interfaces"].indexOf(c) >= 0) || (o["__interfaces"] && o["__interfaces"].indexOf(c) >= 0); else if(typeof c === 'function') return (o instanceof c) || (o.constructor && o.constructor === c); })(subListClass, item)){
                    /* add */(subList.push(<T><any>item)>0);
                }
            }
        }
        return subList;
    }
}
Home["__class"] = "com.eteks.sweethome3d.model.Home";


namespace Home {

    export class Home$0 {
        public __parent: any;
        public propertyChange(ev: PropertyChangeEvent) {
            if ((/* name */"ELEVATION" === ev.getPropertyName()) || (/* name */"ELEVATION_INDEX" === ev.getPropertyName())){
                this.__parent.levels = <any>(this.__parent.levels.slice(0));
                /* sort */((l,c) => { if((<any>c).compare) l.sort((e1,e2)=>(<any>c).compare(e1,e2)); else l.sort(<any>c); })(this.__parent.levels,Home.LEVEL_ELEVATION_COMPARATOR_$LI$());
            }
        }

        constructor(__parent: any) {
            this.__parent = __parent;
        }
    }

}
Home['__transients'] = ['furnitureChangeSupport', 'selectedItems', 'selectionListeners', 'allLevelsSelection', 'levelsChangeSupport', 'wallsChangeSupport', 'roomsChangeSupport', 'polylinesChangeSupport', 'dimensionLinesChangeSupport', 'labelsChangeSupport', 'modified', 'recovered', 'repaired', 'propertyChangeSupport', 'furnitureAdditionalProperties'];

