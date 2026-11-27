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
 * The home managed by the application with its furniture and walls.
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

    /** The order of the levels (Home.java:58-67): their elevations by Float.compare, then their elevation indices. */
    static LEVEL_ELEVATION_COMPARATOR: (level1: Level, level2: Level) => number = (level1: Level, level2: Level): number => {
        const elevationComparison: number = Float.compare(level1.getElevation(), level2.getElevation());
        if (elevationComparison !== 0) {
            return elevationComparison;
        } else {
            return level1.getElevationIndex() - level2.getElevationIndex();
        }
    };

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
        const text = value.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g, "");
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

    furniture: Array<HomePieceOfFurniture>;

    furnitureChangeSupport: CollectionChangeSupport<HomePieceOfFurniture>;

    selectedItems: Array<Selectable>;

    selectionListeners: Array<SelectionListener>;

    allLevelsSelection: boolean;

    levels: Array<Level>;

    selectedLevel: Level;

    levelsChangeSupport: CollectionChangeSupport<Level>;

    walls: Array<Wall>;

    wallsChangeSupport: CollectionChangeSupport<Wall>;

    rooms: Array<Room>;

    roomsChangeSupport: CollectionChangeSupport<Room>;

    polylines: Array<Polyline>;

    polylinesChangeSupport: CollectionChangeSupport<Polyline>;

    dimensionLines: Array<DimensionLine>;

    dimensionLinesChangeSupport: CollectionChangeSupport<DimensionLine>;

    labels: Array<Label>;

    labelsChangeSupport: CollectionChangeSupport<Label>;

    camera: Camera;

    name: string;

    wallHeight: number;

    modified: boolean;

    recovered: boolean;

    repaired: boolean;

    backgroundImage: BackgroundImage;

    observerCamera: ObserverCamera;

    topCamera: Camera;

    storedCameras: Array<Camera>;

    environment: HomeEnvironment;

    print: HomePrint;

    furnitureSortedPropertyName: string;

    furnitureVisiblePropertyNames: Array<string>;

    furnitureDescendingSorted: boolean;

    visualProperties: any;

    properties: any;

    propertyChangeSupport: PropertyChangeSupport;

    version: number;

    basePlanLocked: boolean;

    compass: Compass;

    furnitureAdditionalProperties: Array<ObjectProperty>;

    // The 5 following environment fields are still declared for compatibility reasons (Home.java:118-123): copied by
    // copyHomeData, written and read only by Java's serialization, which the JS edition never runs (ruling PR-9)
    skyColor: number;

    groundColor: number;

    groundTexture: HomeTexture;

    lightColor: number;

    wallsAlpha: number;

    // The two following fields aren't transient for backward compatibility reasons (Home.java:124-126)
    furnitureSortedProperty: any;

    furnitureVisibleProperties: Array<any>;

    // The two following fields hold copies of the furniture only while Java's serialization writes a home (Home.java:127-132),
    // which the JS edition never does (ruling PR-9): always null, kept for the recorders' keys (docs/REFACTOR.md, carry item 12)
    furnitureWithDoorsAndWindows: Array<HomePieceOfFurniture>;

    furnitureWithGroups: Array<HomePieceOfFurniture>;

    /**
     * The value of the property named null, which Java's map keeps apart from the one named "null", or <code>undefined</code> when
     * there is none: set only then, so that the recorders see no new key in other homes (docs/FORK.md, defect 198).
     */
    nullNamedProperty: string | undefined;

    /** The value of the visual property named null, or <code>undefined</code> when none was set (docs/FORK.md, defect 203). */
    nullNamedVisualProperty: any;

    /**
     * Creates a home with no furniture, no walls, and a height equal to 250 cm.
     * @java Home()
     */
    public constructor();
    /**
     * Creates a home with no furniture and no walls.
     * @param wallHeight default height for home walls
     * @java Home(float)
     */
    public constructor(wallHeight: number);
    /**
     * Creates a home with the given <code>furniture</code>, no walls and a height equal to 250 cm.
     * @java Home(java.util.List)
     */
    public constructor(furniture: Array<HomePieceOfFurniture>);
    /**
     * Creates a home from an other one. All mutable data of the source <code>home</code> is cloned to this home and listeners
     * support is reset. Protected in Java: TypeScript gives all the overload signatures of a constructor one visibility.
     * @java Home(com.eteks.sweethome3d.model.Home)
     */
    public constructor(home: Home);
    public constructor(furnitureOrWallHeightOrHome?: Array<HomePieceOfFurniture> | number | Home, wallHeight?: number) {
        // The shape called (docs/AUDIT.md, form 2): the home Home(Home) copies, or the furniture and wall height of the private
        // Home(List, float) (Home.java:159-177) the other ones call through this(...)
        let source: Home;
        let furniture: Array<HomePieceOfFurniture>;
        let height: number;
        if (furnitureOrWallHeightOrHome === undefined) {
            // Home(), Home.java:139-141: this(250), then this(new ArrayList<HomePieceOfFurniture>(), 250)
            [source, furniture, height] = [null, [], 250];
        } else if (furnitureOrWallHeightOrHome instanceof Home) {
            // Home(Home), Home.java:184-189
            [source, furniture, height] = [furnitureOrWallHeightOrHome, null, furnitureOrWallHeightOrHome.getWallHeight()];
        } else if (typeof furnitureOrWallHeightOrHome === 'number') {
            // Home(float), Home.java:147-149: this(new ArrayList<HomePieceOfFurniture>(), wallHeight)
            [source, furniture, height] = [null, [], furnitureOrWallHeightOrHome];
        } else {
            // Home(List), Home.java:155-157: this(furniture, 250); with a wall height, the private Home(List, float)
            [source, furniture, height] = [null, furnitureOrWallHeightOrHome, wallHeight === undefined ? 250 : wallHeight];
        }
        // Java's default values of the fields (Home.java:78-132), in the order of their declarations: the recorders send the
        // fields in this order (tests/unit/core/recorder-keys.test.mjs)
        this.furniture = null;
        this.furnitureChangeSupport = null;
        this.selectedItems = null;
        this.selectionListeners = null;
        this.allLevelsSelection = false;
        this.levels = null;
        this.selectedLevel = null;
        this.levelsChangeSupport = null;
        this.walls = null;
        this.wallsChangeSupport = null;
        this.rooms = null;
        this.roomsChangeSupport = null;
        this.polylines = null;
        this.polylinesChangeSupport = null;
        this.dimensionLines = null;
        this.dimensionLinesChangeSupport = null;
        this.labels = null;
        this.labelsChangeSupport = null;
        this.camera = null;
        this.name = null;
        this.wallHeight = 0;
        this.modified = false;
        this.recovered = false;
        this.repaired = false;
        this.backgroundImage = null;
        this.observerCamera = null;
        this.topCamera = null;
        this.storedCameras = null;
        this.environment = null;
        this.print = null;
        this.furnitureSortedPropertyName = null;
        this.furnitureVisiblePropertyNames = null;
        this.furnitureDescendingSorted = false;
        this.visualProperties = null;
        this.properties = null;
        this.propertyChangeSupport = null;
        this.version = 0;
        this.basePlanLocked = false;
        this.compass = null;
        this.furnitureAdditionalProperties = null;
        this.skyColor = 0;
        this.groundColor = 0;
        this.groundTexture = null;
        this.lightColor = 0;
        this.wallsAlpha = 0;
        this.furnitureSortedProperty = null;
        this.furnitureVisibleProperties = null;
        this.furnitureWithDoorsAndWindows = null;
        this.furnitureWithGroups = null;
        if (source != null) {
            // Home(Home), Home.java:185-188
            this.wallHeight = height;
            Home.copyHomeData(source, this);
            Home.initListenersSupport(this);
            this.addModelListeners();
        } else {
            // Home(List, float), Home.java:160-176
            this.furniture = furniture.slice(0);
            this.walls = [];
            this.wallHeight = height;
            this.furnitureVisibleProperties = ["NAME", "WIDTH", "DEPTH", "HEIGHT", "VISIBLE"];
            this.furnitureVisiblePropertyNames = [];
            for (const property of this.furnitureVisibleProperties) {
                this.furnitureVisiblePropertyNames.push(property);
            }
            // Init transient lists and other fields
            this.init(true);
            this.addModelListeners();
        }
    }

    /**
     * Initializes new and transient home fields to their default values, Home.java:394-433. Java's readObject calls it with
     * <code>false</code> before the fields are read, which the JS edition never does (ruling PR-9): its branch for
     * <code>furnitureVisibleProperties</code> still null (Home.java:399-410) is left out.
     */
    init(newHome: boolean) {
        // Initialize transient lists
        this.selectedItems = [];
        Home.initListenersSupport(this);
        // Create a default top camera that matches default point of view (Java's floats are kept as doubles: docs/FORK.md,
        // "Findings left unfixed", a stored value that waits for the exporter)
        this.topCamera = new Camera(Home.HOME_TOP_CAMERA_ID, 50, 1050, 1010, Math.PI, Math.PI / 4, Math.PI * 63 / 180);
        // Create a default observer camera (use a 63° field of view equivalent to a 35mm lens for a 24x36 film)
        this.observerCamera = new ObserverCamera(Home.HOME_OBSERVER_CAMERA_ID, 50, 50, 170, 7 * Math.PI / 4, Math.PI / 16, Math.PI * 63 / 180);
        this.storedCameras = [];
        // Initialize new fields
        this.environment = new HomeEnvironment(Home.HOME_ENVIRONMENT_ID);
        this.rooms = [];
        this.polylines = [];
        this.dimensionLines = [];
        this.labels = [];
        this.compass = new Compass(Home.HOME_COMPASS_ID, -100, 50, 100);
        this.levels = [];
        // Let compass be visible only on new homes
        this.compass.setVisible(newHome);
        this.visualProperties = {};
        this.properties = {};
        this.furnitureAdditionalProperties = [];
        this.version = Home.CURRENT_VERSION;
    }

    static initListenersSupport(home: Home) {
        home.furnitureChangeSupport = new CollectionChangeSupport<HomePieceOfFurniture>(home);
        home.selectionListeners = [];
        home.levelsChangeSupport = new CollectionChangeSupport<Level>(home);
        home.wallsChangeSupport = new CollectionChangeSupport<Wall>(home);
        home.roomsChangeSupport = new CollectionChangeSupport<Room>(home);
        home.polylinesChangeSupport = new CollectionChangeSupport<Polyline>(home);
        home.dimensionLinesChangeSupport = new CollectionChangeSupport<DimensionLine>(home);
        home.labelsChangeSupport = new CollectionChangeSupport<Label>(home);
        home.propertyChangeSupport = new PropertyChangeSupport(home);
    }

    /**
     * Adds listeners to model.
     */
    addModelListeners() {
        // Add listeners to levels to maintain its elevation order
        const levelElevationChangeListener = (ev: PropertyChangeEvent): void => {
            if ("ELEVATION" === ev.getPropertyName() || "ELEVATION_INDEX" === ev.getPropertyName()) {
                this.levels = this.levels.slice(0);
                this.levels.sort(Home.LEVEL_ELEVATION_COMPARATOR);
            }
        };
        for (const level of this.levels) {
            level.addPropertyChangeListener(levelElevationChangeListener);
        }
        this.addLevelsListener((ev: CollectionEvent<Level>) => {
            switch (ev.getType()) {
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
     * Adds the level <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addLevelsListener(listener: CollectionListener<Level> | CollectionListenerObject<Level>) {
        this.levelsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the level <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeLevelsListener(listener: CollectionListener<Level> | CollectionListenerObject<Level>) {
        this.levelsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the levels of this home.
     */
    public getLevels(): Array<Level> {
        return this.levels.slice(0);
    }

    /**
     * Adds the given <code>level</code> to the list of levels of this home.
     * Once the <code>level</code> is added, level listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param level  the level to add
     */
    public addLevel(level: Level) {
        if (level.getElevationIndex() < 0) {
            // Search elevation index of the added level
            let elevationIndex: number = 0;
            for (const homeLevel of this.levels) {
                if (homeLevel.getElevation() === level.getElevation()) {
                    elevationIndex = homeLevel.getElevationIndex() + 1;
                } else if (homeLevel.getElevation() > level.getElevation()) {
                    break;
                }
            }
            level.setElevationIndex(elevationIndex);
        }
        // Make a copy of the list to avoid conflicts in the list returned by getLevels
        this.levels = this.levels.slice(0);
        // Search at which index should be inserted the new level
        const index: number = Collections.binarySearch(this.levels, level, Home.LEVEL_ELEVATION_COMPARATOR);
        let levelIndex: number;
        if (index >= 0) {
            levelIndex = index;
        } else {
            levelIndex = -(index + 1);
        }
        this.levels.splice(levelIndex, 0, level);
        this.levelsChangeSupport.fireCollectionChanged(level, levelIndex, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given <code>level</code> from the set of levels of this home
     * and all the furniture, walls, rooms, dimension lines and labels that belong to this level.
     * Once the <code>level</code> is removed, level listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param level  the level to remove
     */
    public deleteLevel(level: Level) {
        const index: number = this.levels.indexOf(level);
        if (index !== -1) {
            // Each loop iterates the list the home holds when it starts, as Java's for-each: each deletion replaces the home's list
            // by a copy (docs/FORK.md, defect 179)
            for (const piece of this.furniture) {
                if (piece.getLevel() === level) {
                    this.deletePieceOfFurniture(piece);
                }
            }
            for (const room of this.rooms) {
                if (room.getLevel() === level) {
                    this.deleteRoom(room);
                }
            }
            for (const wall of this.walls) {
                if (wall.getLevel() === level) {
                    this.deleteWall(wall);
                }
            }
            for (const polyline of this.polylines) {
                if (polyline.getLevel() === level) {
                    this.deletePolyline(polyline);
                }
            }
            for (const dimensionLine of this.dimensionLines) {
                if (dimensionLine.getLevel() === level) {
                    this.deleteDimensionLine(dimensionLine);
                }
            }
            for (const label of this.labels) {
                if (label.getLevel() === level) {
                    this.deleteLabel(label);
                }
            }
            if (this.selectedLevel === level) {
                if (this.levels.length === 1) {
                    this.setSelectedLevel(null);
                    this.setAllLevelsSelection(false);
                } else {
                    this.setSelectedLevel(this.levels[index >= 1 ? index - 1 : index + 1]);
                }
            }
            if (this.print != null && this.print.getPrintedLevels() != null) {
                const printedLevels: Array<Level> = this.print.getPrintedLevels().slice(0);
                const printedLevelIndex = printedLevels.indexOf(level);
                if (printedLevelIndex >= 0) {
                    printedLevels.splice(printedLevelIndex, 1);
                    this.print = new HomePrint(this.print.getPaperOrientation(), this.print.getPaperWidth(), this.print.getPaperHeight(),
                        this.print.getPaperTopMargin(), this.print.getPaperLeftMargin(), this.print.getPaperBottomMargin(),
                        this.print.getPaperRightMargin(), this.print.isFurniturePrinted(), this.print.isPlanPrinted(), printedLevels,
                        this.print.isView3DPrinted(), this.print.getPlanScale(), this.print.getHeaderFormat(), this.print.getFooterFormat());
                }
            }
            // Make a copy of the list to avoid conflicts in the list returned by getLevels
            this.levels = this.levels.slice(0);
            this.levels.splice(index, 1);
            this.levelsChangeSupport.fireCollectionChanged(level, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns the selected level in home or <code>null</code> if home has no level.
     */
    public getSelectedLevel(): Level {
        return this.selectedLevel;
    }

    /**
     * Sets the selected level in home and notifies listeners of the change.
     * @param selectedLevel  the level to select
     */
    public setSelectedLevel(selectedLevel: Level) {
        if (selectedLevel !== this.selectedLevel) {
            const oldSelectedLevel: Level = this.selectedLevel;
            this.selectedLevel = selectedLevel;
            this.propertyChangeSupport.firePropertyChange("SELECTED_LEVEL", oldSelectedLevel, selectedLevel);
        }
    }

    /**
     * Returns <code>true</code> if the selected items in this home are from all levels.
     */
    public isAllLevelsSelection(): boolean {
        return this.allLevelsSelection;
    }

    /**
     * Sets whether the selected items in this home are from all levels, and notifies listeners of the change.
     */
    public setAllLevelsSelection(selectionAtAllLevels: boolean) {
        if (selectionAtAllLevels !== this.allLevelsSelection) {
            this.allLevelsSelection = selectionAtAllLevels;
            this.propertyChangeSupport.firePropertyChange("ALL_LEVELS_SELECTION", !selectionAtAllLevels, selectionAtAllLevels);
        }
    }

    /**
     * Adds the furniture <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addFurnitureListener(listener: CollectionListener<HomePieceOfFurniture> | CollectionListenerObject<HomePieceOfFurniture>) {
        this.furnitureChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the furniture <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeFurnitureListener(listener: CollectionListener<HomePieceOfFurniture> | CollectionListenerObject<HomePieceOfFurniture>) {
        this.furnitureChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a list of the furniture managed by this home.
     * This furniture in this list is always sorted in the index order they were added to home.
     */
    public getFurniture(): Array<HomePieceOfFurniture> {
        return this.furniture.slice(0);
    }

    /**
     * Adds the <code>piece</code> in parameter at a given <code>index</code>, at the end of the furniture list without one.
     * Once the <code>piece</code> is added, furniture listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification.
     * @param piece  the piece to add
     * @param index  the index at which the piece will be added
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or greater than the count of pieces
     * @java addPieceOfFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture)
     * @java addPieceOfFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture,int)
     */
    public addPieceOfFurniture(piece: HomePieceOfFurniture, index: number = this.furniture.length) {
        // Make a copy of the list to avoid conflicts in the list returned by getFurniture
        this.furniture = this.furniture.slice(0);
        piece.setLevel(this.selectedLevel);
        Home.checkIndexForAdd(index, this.furniture.length);
        this.furniture.splice(index, 0, piece);
        this.furnitureChangeSupport.fireCollectionChanged(piece, index, CollectionEvent.Type.ADD);
    }

    /**
     * Throws Java's IndexOutOfBoundsException of <code>ArrayList.add(int, E)</code> (rangeCheckForAdd) when <code>index</code> is
     * outside [0, <code>size</code>] (docs/FORK.md, defects 181-183).
     */
    static checkIndexForAdd(index: number, size: number) {
        if (index < 0 || index > size) {
            throw new IndexOutOfBoundsException("Index: " + index + ", Size: " + size);
        }
    }

    /**
     * Adds the <code>piece</code> in parameter at the <code>index</code> in the given <code>group</code>.
     * Once the <code>piece</code> is added, furniture listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification with an event {@link CollectionEvent#getIndex() index} equal to -1.
     * @param piece  the piece to add
     * @param group  the group to which the piece will be added
     * @param index  the index at which the piece will be added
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
     * @param piece  the piece to remove
     */
    public deletePieceOfFurniture(piece: HomePieceOfFurniture) {
        // Ensure selectedItems don't keep a reference to piece or to a child piece
        this.deselectItem(piece);
        if (piece instanceof HomeFurnitureGroup) {
            for (const groupPiece of piece.getAllFurniture()) {
                this.deselectItem(groupPiece);
            }
        }
        const index: number = this.furniture.indexOf(piece);
        const group: HomeFurnitureGroup = index === -1 ? this.getPieceOfFurnitureGroup(piece, null, this.furniture) : null;
        if (index !== -1 || group != null) {
            piece.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getFurniture
            this.furniture = this.furniture.slice(0);
            if (group != null) {
                group.deletePieceOfFurniture(piece);
                this.furnitureChangeSupport.fireCollectionChanged(piece, CollectionEvent.Type.DELETE);
            } else {
                this.furniture.splice(index, 1);
                this.furnitureChangeSupport.fireCollectionChanged(piece, index, CollectionEvent.Type.DELETE);
            }
        }
    }

    /**
     * Returns the furniture group that contains the given <code>piece</code> or <code>null</code> if it can't be found: each piece
     * compared by identity, Java's <code>Object.equals</code>, which no piece of the core overrides.
     */
    getPieceOfFurnitureGroup(piece: HomePieceOfFurniture, furnitureGroup: HomeFurnitureGroup, furniture: Array<HomePieceOfFurniture>): HomeFurnitureGroup {
        for (const homePiece of furniture) {
            if (homePiece === piece) {
                return furnitureGroup;
            } else if (homePiece instanceof HomeFurnitureGroup) {
                const group: HomeFurnitureGroup = this.getPieceOfFurnitureGroup(piece, homePiece, homePiece.getFurniture());
                if (group != null) {
                    return group;
                }
            }
        }
        return null;
    }

    /**
     * Adds the selection <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addSelectionListener(listener: SelectionListener) {
        this.selectionListeners.push(listener);
    }

    /**
     * Removes the selection <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeSelectionListener(listener: SelectionListener) {
        const index = this.selectionListeners.indexOf(listener);
        if (index >= 0) {
            this.selectionListeners.splice(index, 1);
        }
    }

    /**
     * Returns a list of the selected items in home.
     */
    public getSelectedItems(): Array<Selectable> {
        return this.selectedItems.slice(0);
    }

    /**
     * Returns <code>true</code> if the given <code>item</code> is selected in this home
     * @param item a selectable item.
     */
    public isItemSelected(item: Selectable): boolean {
        return this.selectedItems.indexOf(item) >= 0;
    }

    /**
     * Sets the selected items in home and notifies listeners selection change.
     * @param selectedItems the list of selected items
     */
    public setSelectedItems(selectedItems: Array<any>) {
        const oldSelectedItems: Array<Selectable> = this.selectedItems.slice(0);
        // Make a copy of the list to avoid conflicts in the list returned by getSelectedItems
        this.selectedItems = selectedItems.slice(0);
        if (this.selectionListeners.length !== 0) {
            const selectionEvent: SelectionEvent = new SelectionEvent(this, oldSelectedItems, this.getSelectedItems());
            // Work on a copy of selectionListeners to ensure a listener can modify safely listeners list
            const listeners: SelectionListener[] = this.selectionListeners.slice(0);
            for (const listener of listeners) {
                listener.selectionChanged(selectionEvent);
            }
        }
    }

    /**
     * Deselects <code>item</code> if it's selected and notifies listeners selection change.
     * @param item  the item to remove from selected items
     */
    public deselectItem(item: Selectable) {
        const pieceSelectionIndex: number = this.selectedItems.indexOf(item);
        if (pieceSelectionIndex !== -1) {
            const selectedItems: Array<Selectable> = this.getSelectedItems();
            selectedItems.splice(pieceSelectionIndex, 1);
            this.setSelectedItems(selectedItems);
        }
    }

    /**
     * Adds the room <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addRoomsListener(listener: CollectionListener<Room> | CollectionListenerObject<Room>) {
        this.roomsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the room <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeRoomsListener(listener: CollectionListener<Room> | CollectionListenerObject<Room>) {
        this.roomsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the rooms of this home.
     */
    public getRooms(): Array<Room> {
        return this.rooms.slice(0);
    }

    /**
     * Adds the <code>room</code> in parameter at a given <code>index</code>, at the end of the rooms list without one.
     * Once the <code>room</code> is added, room listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param room   the room to add
     * @param index  the index at which the room will be added
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or greater than the count of rooms
     * @java addRoom(com.eteks.sweethome3d.model.Room)
     * @java addRoom(com.eteks.sweethome3d.model.Room,int)
     */
    public addRoom(room: Room, index: number = this.rooms.length) {
        // Make a copy of the list to avoid conflicts in the list returned by getRooms
        this.rooms = this.rooms.slice(0);
        Home.checkIndexForAdd(index, this.rooms.length);
        this.rooms.splice(index, 0, room);
        room.setLevel(this.selectedLevel);
        this.roomsChangeSupport.fireCollectionChanged(room, index, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given <code>room</code> from the set of rooms of this home.
     * Once the <code>room</code> is removed, room listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param room  the room to remove
     */
    public deleteRoom(room: Room) {
        //  Ensure selectedItems don't keep a reference to room
        this.deselectItem(room);
        const index: number = this.rooms.indexOf(room);
        if (index !== -1) {
            room.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getRooms
            this.rooms = this.rooms.slice(0);
            this.rooms.splice(index, 1);
            this.roomsChangeSupport.fireCollectionChanged(room, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the wall <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addWallsListener(listener: CollectionListener<Wall> | CollectionListenerObject<Wall>) {
        this.wallsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the wall <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeWallsListener(listener: CollectionListener<Wall> | CollectionListenerObject<Wall>) {
        this.wallsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the walls of this home.
     */
    public getWalls(): Array<Wall> {
        return this.walls.slice(0);
    }

    /**
     * Adds the given <code>wall</code> to the set of walls of this home.
     * Once the <code>wall</code> is added, wall listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param wall  the wall to add
     */
    public addWall(wall: Wall) {
        // Make a copy of the list to avoid conflicts in the list returned by getWalls
        this.walls = this.walls.slice(0);
        this.walls.push(wall);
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
     * @param wall  the wall to remove
     */
    public deleteWall(wall: Wall) {
        //  Ensure selectedItems don't keep a reference to wall
        this.deselectItem(wall);
        // Detach any other wall attached to wall (Java's wall.equals: the identity, which Wall does not override)
        for (const otherWall of this.getWalls()) {
            if (wall == null) {
                // wall.equals(...), Home.java:1089 (docs/FORK.md, defect 184)
                throw new TypeError('Cannot invoke "Object.equals(Object)" because "wall" is null');
            }
            if (wall === otherWall.getWallAtStart()) {
                otherWall.setWallAtStart(null);
            } else if (wall === otherWall.getWallAtEnd()) {
                otherWall.setWallAtEnd(null);
            }
        }
        const index: number = this.walls.indexOf(wall);
        if (index !== -1) {
            wall.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getWalls
            this.walls = this.walls.slice(0);
            this.walls.splice(index, 1);
            this.wallsChangeSupport.fireCollectionChanged(wall, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the polyline <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addPolylinesListener(listener: CollectionListener<Polyline> | CollectionListenerObject<Polyline>) {
        this.polylinesChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the polyline <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removePolylinesListener(listener: CollectionListener<Polyline> | CollectionListenerObject<Polyline>) {
        this.polylinesChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the polylines of this home.
     */
    public getPolylines(): Array<Polyline> {
        return this.polylines.slice(0);
    }

    /**
     * Adds a <code>polyline</code> at a given <code>index</code> of the set of polylines of this home, at its end without one.
     * Once the <code>polyline</code> is added, polyline listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD} (and the index -1, as Java's).
     * @param polyline  the polyline to add
     * @param index  the index at which the polyline will be added
     * @throws IndexOutOfBoundsException if <code>index</code> is negative or greater than the count of polylines
     * @java addPolyline(com.eteks.sweethome3d.model.Polyline)
     * @java addPolyline(com.eteks.sweethome3d.model.Polyline,int)
     */
    public addPolyline(polyline: Polyline, index: number = this.polylines.length) {
        // Make a copy of the list to avoid conflicts in the list returned by getPolylines
        this.polylines = this.polylines.slice(0);
        Home.checkIndexForAdd(index, this.polylines.length);
        this.polylines.splice(index, 0, polyline);
        polyline.setLevel(this.selectedLevel);
        this.polylinesChangeSupport.fireCollectionChanged(polyline, CollectionEvent.Type.ADD);
    }

    /**
     * Removes a given <code>polyline</code> from the set of polylines of this home.
     * Once the <code>polyline</code> is removed, polyline listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param polyline  the polyline to remove
     */
    public deletePolyline(polyline: Polyline) {
        //  Ensure selectedItems don't keep a reference to polyline
        this.deselectItem(polyline);
        const index: number = this.polylines.indexOf(polyline);
        if (index !== -1) {
            polyline.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getPolylines
            this.polylines = this.polylines.slice(0);
            this.polylines.splice(index, 1);
            this.polylinesChangeSupport.fireCollectionChanged(polyline, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the dimension line <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addDimensionLinesListener(listener: CollectionListener<DimensionLine> | CollectionListenerObject<DimensionLine>) {
        this.dimensionLinesChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the dimension line <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeDimensionLinesListener(listener: CollectionListener<DimensionLine> | CollectionListenerObject<DimensionLine>) {
        this.dimensionLinesChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the dimension lines of this home.
     */
    public getDimensionLines(): Array<DimensionLine> {
        return this.dimensionLines.slice(0);
    }

    /**
     * Adds the given dimension line to the set of dimension lines of this home.
     * Once <code>dimensionLine</code> is added, dimension line listeners added
     * to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param dimensionLine  the dimension line to add
     */
    public addDimensionLine(dimensionLine: DimensionLine) {
        // Make a copy of the list to avoid conflicts in the list returned by getDimensionLines
        this.dimensionLines = this.dimensionLines.slice(0);
        this.dimensionLines.push(dimensionLine);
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
     * @param dimensionLine  the dimension line to remove
     */
    public deleteDimensionLine(dimensionLine: DimensionLine) {
        //  Ensure selectedItems don't keep a reference to dimension line
        this.deselectItem(dimensionLine);
        const index: number = this.dimensionLines.indexOf(dimensionLine);
        if (index !== -1) {
            dimensionLine.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getDimensionLines
            this.dimensionLines = this.dimensionLines.slice(0);
            this.dimensionLines.splice(index, 1);
            this.dimensionLinesChangeSupport.fireCollectionChanged(dimensionLine, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Adds the label <code>listener</code> in parameter to this home.
     * @param listener the listener to add
     */
    public addLabelsListener(listener: CollectionListener<Label> | CollectionListenerObject<Label>) {
        this.labelsChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the label <code>listener</code> in parameter from this home.
     * @param listener the listener to remove
     */
    public removeLabelsListener(listener: CollectionListener<Label> | CollectionListenerObject<Label>) {
        this.labelsChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a collection of the labels of this home.
     */
    public getLabels(): Array<Label> {
        return this.labels.slice(0);
    }

    /**
     * Adds the given label to the set of labels of this home.
     * Once <code>label</code> is added, label listeners added
     * to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param label  the label to add
     */
    public addLabel(label: Label) {
        // Make a copy of the list to avoid conflicts in the list returned by getLabels
        this.labels = this.labels.slice(0);
        this.labels.push(label);
        label.setLevel(this.selectedLevel);
        this.labelsChangeSupport.fireCollectionChanged(label, CollectionEvent.Type.ADD);
    }

    /**
     * Removes the given label from the set of labels of this home.
     * Once <code>label</code> is removed, label listeners added to this home will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param label  the label to remove
     */
    public deleteLabel(label: Label) {
        //  Ensure selectedItems don't keep a reference to label
        this.deselectItem(label);
        const index: number = this.labels.indexOf(label);
        if (index !== -1) {
            label.setLevel(null);
            // Make a copy of the list to avoid conflicts in the list returned by getLabels
            this.labels = this.labels.slice(0);
            this.labels.splice(index, 1);
            this.labelsChangeSupport.fireCollectionChanged(label, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns all the selectable and viewable items in this home, except the observer camera.
     * @return a list containing viewable walls, rooms, furniture, dimension lines, polylines, labels and compass.
     */
    public getSelectableViewableItems(): Array<Selectable> {
        const items: Array<Selectable> = [];
        this.addViewableItems(this.walls, items);
        this.addViewableItems(this.rooms, items);
        this.addViewableItems(this.dimensionLines, items);
        this.addViewableItems(this.polylines, items);
        this.addViewableItems(this.labels, items);
        for (const piece of this.getFurniture()) {
            if (piece.isVisible() && (piece.getLevel() == null || piece.getLevel().isViewable())) {
                items.push(piece);
            }
        }
        if (this.compass.isVisible()) {
            items.push(this.compass);
        }
        return items;
    }

    /**
     * Adds the viewable items to the set of selectable viewable items. Java tests <code>item instanceof Elevatable</code>, true for
     * every item of these lists but a null one, which a failed add leaves (Home.java:1335-1346).
     */
    addViewableItems(items: Array<Selectable & Elevatable>, selectableViewableItems: Array<Selectable>) {
        for (const item of items) {
            if (item != null) {
                if (item.getLevel() == null || item.getLevel().isViewable()) {
                    selectableViewableItems.push(item);
                }
            }
        }
    }

    /**
     * Returns all the mutable objects handled by this home.
     * @return a list containing environment, compass, levels, walls, rooms, furniture and their possible children,
     * polylines, dimension lines, labels and cameras.
     */
    public getHomeObjects(): Array<HomeObject> {
        let homeItems: Array<HomeObject> = [];
        homeItems.push(this.environment);
        homeItems.push(this.compass);
        homeItems = homeItems.concat(this.levels, this.walls, this.rooms, this.dimensionLines, this.polylines, this.labels);
        for (const piece of this.getFurniture()) {
            homeItems.push(piece);
            if (piece instanceof HomeFurnitureGroup) {
                homeItems = homeItems.concat(piece.getAllFurniture());
            }
        }
        homeItems.push(this.topCamera);
        homeItems.push(this.observerCamera);
        return homeItems.concat(this.storedCameras, this.environment.getVideoCameraPath());
    }

    /**
     * Returns <code>true</code> if this home doesn't contain any item i.e.
     * no piece of furniture, no wall, no room, no dimension line and no label.
     */
    public isEmpty(): boolean {
        return this.furniture.length === 0 && this.walls.length === 0 && this.rooms.length === 0
            && this.dimensionLines.length === 0 && this.polylines.length === 0 && this.labels.length === 0;
    }

    /**
     * Returns the wall height of this home.
     */
    public getWallHeight(): number {
        return this.wallHeight;
    }

    /**
     * Returns the name of this home.
     */
    public getName(): string {
        return this.name;
    }

    /**
     * Sets the name of this home and fires a <code>PropertyChangeEvent</code>.
     * @param name  the new name of this home
     */
    public setName(name: string) {
        if (name !== this.name) {
            const oldName: string = this.name;
            this.name = name;
            this.propertyChangeSupport.firePropertyChange("NAME", oldName, name);
        }
    }

    /**
     * Returns whether the state of this home is modified or not.
     */
    public isModified(): boolean {
        return this.modified;
    }

    /**
     * Sets the modified state of this home and fires a <code>PropertyChangeEvent</code>.
     */
    public setModified(modified: boolean) {
        if (modified !== this.modified) {
            this.modified = modified;
            this.propertyChangeSupport.firePropertyChange("MODIFIED", !modified, modified);
        }
    }

    /**
     * Returns whether this home was recovered or not.
     */
    public isRecovered(): boolean {
        return this.recovered;
    }

    /**
     * Sets whether this home was recovered or not and fires a <code>PropertyChangeEvent</code>.
     */
    public setRecovered(recovered: boolean) {
        if (recovered !== this.recovered) {
            this.recovered = recovered;
            this.propertyChangeSupport.firePropertyChange("RECOVERED", !recovered, recovered);
        }
    }

    /**
     * Returns whether this home was repaired or not.
     */
    public isRepaired(): boolean {
        return this.repaired;
    }

    /**
     * Sets whether this home is repaired or not and fires a <code>PropertyChangeEvent</code>.
     */
    public setRepaired(repaired: boolean) {
        if (repaired !== this.repaired) {
            this.repaired = repaired;
            this.propertyChangeSupport.firePropertyChange("REPAIRED", !repaired, repaired);
        }
    }

    /**
     * Returns the furniture property name on which home is sorted or <code>null</code> if
     * home furniture isn't sorted.
     */
    public getFurnitureSortedPropertyName(): string {
        return this.furnitureSortedPropertyName;
    }

    /**
     * Sets the furniture property name on which this home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     * @param furnitureSortedPropertyName the name of the property
     */
    public setFurnitureSortedPropertyName(furnitureSortedPropertyName: string) {
        if (furnitureSortedPropertyName !== this.furnitureSortedPropertyName) {
            const oldFurnitureSortedPropertyName: string = this.furnitureSortedPropertyName;
            this.furnitureSortedPropertyName = furnitureSortedPropertyName;
            this.furnitureSortedProperty = furnitureSortedPropertyName != null ? Home.sortablePropertyOf(furnitureSortedPropertyName) : null;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_SORTED_PROPERTY", oldFurnitureSortedPropertyName, furnitureSortedPropertyName);
        }
    }

    /**
     * Returns the furniture property on which home is sorted or <code>null</code> if
     * home furniture isn't sorted.
     * @deprecated {@link #getFurnitureSortedProperty()} and {@link #setFurnitureSortedProperty(HomePieceOfFurniture.SortableProperty)}
     * should be replaced by calls to {@link #getFurnitureSortedPropertyName()} and {@link #setFurnitureSortedPropertyName(String)}
     * to allow sorting on additional properties.
     */
    public getFurnitureSortedProperty(): any {
        return this.furnitureSortedProperty;
    }

    /**
     * Sets the furniture property on which this home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     * @param furnitureSortedProperty the new property
     * @deprecated {@link #getFurnitureSortedProperty()} and {@link #setFurnitureSortedProperty(HomePieceOfFurniture.SortableProperty)}
     * should be replaced by calls to {@link #getFurnitureSortedPropertyName()} and {@link #setFurnitureSortedPropertyName(String)}
     * to allow sorting on additional properties.
     */
    public setFurnitureSortedProperty(furnitureSortedProperty: any) {
        if (furnitureSortedProperty !== this.furnitureSortedProperty) {
            const oldFurnitureSortedProperty: any = this.furnitureSortedProperty;
            this.furnitureSortedProperty = furnitureSortedProperty;
            this.furnitureSortedPropertyName = furnitureSortedProperty;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_SORTED_PROPERTY", oldFurnitureSortedProperty, furnitureSortedProperty);
        }
    }

    /**
     * Returns whether furniture is sorted in ascending or descending order.
     */
    public isFurnitureDescendingSorted(): boolean {
        return this.furnitureDescendingSorted;
    }

    /**
     * Sets the furniture sort order on which home should be sorted
     * and fires a <code>PropertyChangeEvent</code>.
     */
    public setFurnitureDescendingSorted(furnitureDescendingSorted: boolean) {
        if (furnitureDescendingSorted !== this.furnitureDescendingSorted) {
            this.furnitureDescendingSorted = furnitureDescendingSorted;
            this.propertyChangeSupport.firePropertyChange("FURNITURE_DESCENDING_SORTED", !furnitureDescendingSorted, furnitureDescendingSorted);
        }
    }

    /**
     * Returns a list of the furniture property names that are visible. Java's branch for a null list (Home.java:1585-1586) is left
     * out: only Java's readObject leaves the field null (ruling PR-9).
     */
    public getFurnitureVisiblePropertyNames(): Array<string> {
        return this.furnitureVisiblePropertyNames.slice(0);
    }

    /**
     * Sets the furniture property names that are visible and the order in which they are visible,
     * then fires a <code>PropertyChangeEvent</code>.
     * @param furnitureVisiblePropertyNames  the property names to display
     */
    public setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames: Array<string>) {
        if (furnitureVisiblePropertyNames !== this.furnitureVisiblePropertyNames
            && (furnitureVisiblePropertyNames == null || !Arrays.equals(furnitureVisiblePropertyNames, this.furnitureVisiblePropertyNames))) {
            const oldFurnitureVisiblePropertyNames: Array<string> = this.furnitureVisiblePropertyNames;
            this.furnitureVisiblePropertyNames = furnitureVisiblePropertyNames.slice(0);
            this.furnitureVisibleProperties = [];
            for (const propertyName of furnitureVisiblePropertyNames) {
                const property = Home.sortablePropertyOf(propertyName);
                if (property != null) {
                    this.furnitureVisibleProperties.push(property);
                }
            }
            this.propertyChangeSupport.firePropertyChange("FURNITURE_VISIBLE_PROPERTIES", oldFurnitureVisiblePropertyNames.slice(0),
                furnitureVisiblePropertyNames.slice(0));
        }
    }

    /**
     * Returns a list of the furniture properties that are visible. Java's branch for a null list (Home.java:1625-1626) is left out:
     * only Java's readObject leaves the field null (ruling PR-9).
     * @deprecated {@link #getFurnitureVisibleProperties()} and {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     * should be replaced by calls to {@link #getFurnitureVisiblePropertyNames()} and {@link #setFurnitureSortedPropertyName(List<String>)}
     * to allow displaying additional properties.
     */
    public getFurnitureVisibleProperties(): Array<any> {
        return this.furnitureVisibleProperties.slice(0);
    }

    /**
     * Sets the furniture properties that are visible and the order in which they are visible,
     * then fires a <code>PropertyChangeEvent</code>.
     * @param furnitureVisibleProperties  the properties to display
     * @deprecated {@link #getFurnitureVisibleProperties()} and {@link #setFurnitureVisibleProperties(List<HomePieceOfFurniture.SortableProperty>)}
     * should be replaced by calls to {@link #getFurnitureVisiblePropertyNames()} and {@link #setFurnitureSortedPropertyName(List<String>)}
     * to allow displaying additional properties.
     */
    public setFurnitureVisibleProperties(furnitureVisibleProperties: Array<any>) {
        if (furnitureVisibleProperties !== this.furnitureVisibleProperties
            && (furnitureVisibleProperties == null || !Arrays.equals(furnitureVisibleProperties, this.furnitureVisibleProperties))) {
            const oldFurnitureVisibleProperties: Array<any> = this.furnitureVisibleProperties;
            this.furnitureVisibleProperties = furnitureVisibleProperties.slice(0);
            this.furnitureVisiblePropertyNames = [];
            for (const property of furnitureVisibleProperties) {
                if (property == null) {
                    // property.name(), Home.java:1647 (docs/FORK.md, defect 196)
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.HomePieceOfFurniture$SortableProperty.name()" because "<local4>" is null');
                }
                this.furnitureVisiblePropertyNames.push(property);
            }
            this.propertyChangeSupport.firePropertyChange("FURNITURE_VISIBLE_PROPERTIES", oldFurnitureVisibleProperties.slice(0),
                furnitureVisibleProperties.slice(0));
        }
    }

    /**
     * Returns the list of furniture additional properties which should be handled in the user interface.
     */
    public getFurnitureAdditionalProperties(): Array<ObjectProperty> {
        return this.furnitureAdditionalProperties.slice(0);
    }

    /**
     * Sets the list of furniture additional properties which should be handled in the user interface.
     */
    public setFurnitureAdditionalProperties(furnitureAdditionalProperties: Array<ObjectProperty>) {
        if (furnitureAdditionalProperties !== this.furnitureAdditionalProperties
            && (furnitureAdditionalProperties == null || !Arrays.equals(furnitureAdditionalProperties, this.furnitureAdditionalProperties))) {
            const oldFurnitureAdditionalProperties: Array<ObjectProperty> = this.furnitureAdditionalProperties;
            this.furnitureAdditionalProperties = furnitureAdditionalProperties.slice(0);
            // Remove visible properties not in additional properties
            const furnitureVisiblePropertyNames: Array<string> = this.getFurnitureVisiblePropertyNames();
            for (let i: number = furnitureVisiblePropertyNames.length - 1; i >= 0; i--) {
                // Additional properties are ObjectProperty instances
                if (Home.sortablePropertyOf(furnitureVisiblePropertyNames[i]) == null
                    && !Home.containsEqualProperty(furnitureAdditionalProperties, new ObjectProperty(furnitureVisiblePropertyNames[i]))) {
                    furnitureVisiblePropertyNames.splice(i, 1);
                }
            }
            this.setFurnitureVisiblePropertyNames(furnitureVisiblePropertyNames);
            // Reset sorted property if not in additional properties
            if (this.getFurnitureSortedPropertyName() != null
                && !Home.containsEqualProperty(furnitureAdditionalProperties, new ObjectProperty(this.getFurnitureSortedPropertyName()))) {
                this.setFurnitureSortedPropertyName(null);
            }
            this.propertyChangeSupport.firePropertyChange("FURNITURE_ADDITIONAL_PROPERTIES", oldFurnitureAdditionalProperties.slice(0),
                furnitureAdditionalProperties.slice(0));
        }
    }

    /**
     * Returns the plan background image of this home.
     */
    public getBackgroundImage(): BackgroundImage {
        return this.backgroundImage;
    }

    /**
     * Sets the plan background image of this home and fires a <code>PropertyChangeEvent</code>.
     * @param backgroundImage  the new background image
     */
    public setBackgroundImage(backgroundImage: BackgroundImage) {
        if (backgroundImage !== this.backgroundImage) {
            const oldBackgroundImage: BackgroundImage = this.backgroundImage;
            this.backgroundImage = backgroundImage;
            this.propertyChangeSupport.firePropertyChange("BACKGROUND_IMAGE", oldBackgroundImage, backgroundImage);
        }
    }

    /**
     * Returns the camera used to display this home from a top point of view.
     */
    public getTopCamera(): Camera {
        return this.topCamera;
    }

    /**
     * Returns the camera used to display this home from an observer point of view.
     */
    public getObserverCamera(): ObserverCamera {
        return this.observerCamera;
    }

    /**
     * Sets the camera used to display this home and fires a <code>PropertyChangeEvent</code>.
     * @param camera  the camera to use
     */
    public setCamera(camera: Camera) {
        if (camera !== this.camera) {
            const oldCamera: Camera = this.camera;
            this.camera = camera;
            this.propertyChangeSupport.firePropertyChange("CAMERA", oldCamera, camera);
        }
    }

    /**
     * Returns the camera used to display this home.
     */
    public getCamera(): Camera {
        if (this.camera == null) {
            // Use by default top camera
            this.camera = this.getTopCamera();
        }
        return this.camera;
    }

    /**
     * Sets the cameras stored by this home and fires a <code>PropertyChangeEvent</code>.
     * The list given as parameter is cloned but not the camera instances it contains.
     * @param storedCameras  the new list of cameras
     */
    public setStoredCameras(storedCameras: Array<Camera>) {
        if (!Arrays.equals(this.storedCameras, storedCameras)) {
            const oldStoredCameras: Array<Camera> = this.storedCameras;
            if (storedCameras == null) {
                this.storedCameras = [];
            } else {
                this.storedCameras = storedCameras.slice(0);
            }
            this.propertyChangeSupport.firePropertyChange("STORED_CAMERAS", oldStoredCameras.slice(0), storedCameras.slice(0));
        }
    }

    /**
     * Returns a list of the cameras stored by this home.
     */
    public getStoredCameras(): Array<Camera> {
        return this.storedCameras.slice(0);
    }

    /**
     * Returns the environment attributes of this home.
     */
    public getEnvironment(): HomeEnvironment {
        return this.environment;
    }

    /**
     * Returns the compass associated to this home.
     */
    public getCompass(): Compass {
        return this.compass;
    }

    /**
     * Returns the print attributes of this home.
     */
    public getPrint(): HomePrint {
        return this.print;
    }

    /**
     * Sets the print attributes of this home and fires a <code>PropertyChangeEvent</code>.
     * @param print  the new print attributes
     */
    public setPrint(print: HomePrint) {
        if (print !== this.print) {
            const oldPrint: HomePrint = this.print;
            this.print = print;
            this.propertyChangeSupport.firePropertyChange("PRINT", oldPrint, print);
        }
        this.print = print;
    }

    /**
     * Returns the value of the visual property <code>name</code> associated with this home.
     * @deprecated {@link #getVisualProperty(String)} and {@link #setVisualProperty(String, Object)}
     * should be replaced by calls to {@link #getProperty(String)} and {@link #setProperty(String, String)}
     * to ensure they can be easily saved and read. Future file format might not save visual properties anymore.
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
     * @return the value of the property or <code>null</code> if it doesn't exist.
     */
    public getProperty(name: string): string {
        const value = name == null ? this.nullNamedProperty : Home.getEntry<string>(this.properties, name);
        return value === undefined ? null : value;
    }

    /**
     * Returns the numeric value of the property <code>name</code> associated with this home.
     * @return an instance of {@link Long}, {@link Double} or <code>null</code> if the property
     * doesn't exist or can't be parsed.
     */
    public getNumericProperty(name: string): number {
        const value: string = this.getProperty(name);
        if (value != null) {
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
     * @param name   the name of the property to set
     * @param value  the new value of the property
     */
    public setProperty(name: string, value: string) {
        const oldValue: string = this.getProperty(name);
        if (value == null) {
            if (oldValue != null) {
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
            // Event fired only if not null value changed
            this.propertyChangeSupport.firePropertyChange(name, oldValue, value);
        }
    }

    /**
     * Returns the property names, the name null first when it is one (a HashMap's order).
     * @return a collection of all the names of the properties set with {@link #setProperty(String, String) setProperty}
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
     */
    public addPropertyChangeListener(propertyName: string, listener: PropertyChangeListener) {
        this.propertyChangeSupport.addPropertyChangeListener(propertyName, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this object.
     */
    public removePropertyChangeListener(propertyName: string, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(propertyName, listener);
    }

    /**
     * Returns <code>true</code> if the home objects belonging to the base plan
     * (generally walls, rooms, dimension lines and texts) are locked.
     */
    public isBasePlanLocked(): boolean {
        return this.basePlanLocked;
    }

    /**
     * Sets whether home objects belonging to the base plan (generally walls, rooms,
     * dimension lines and texts) are locked and fires a <code>PropertyChangeEvent</code>.
     */
    public setBasePlanLocked(basePlanLocked: boolean) {
        if (basePlanLocked !== this.basePlanLocked) {
            this.basePlanLocked = basePlanLocked;
            this.propertyChangeSupport.firePropertyChange("BASE_PLAN_LOCKED", !basePlanLocked, basePlanLocked);
        }
    }

    /**
     * Returns the version of this home, the last time it was serialized or
     * or {@link #CURRENT_VERSION} if it is not serialized yet or
     * was serialized with Sweet Home 3D 0.x.
     * Version is useful to know with which Sweet Home 3D version this home was saved
     * and warn user that he may lose information if he saves with
     * current application a home created by a more recent version.
     */
    public getVersion(): number {
        return this.version;
    }

    /**
     * Sets the version of this home.
     * @param version  the new version
     */
    public setVersion(version: number) {
        this.version = version;
    }

    /**
     * Returns a clone of this home and the objects it contains.
     * Listeners bound to this home aren't added to the returned home.
     */
    public clone(): Home {
        // Java's Object.clone: a copy of the fields with the class's prototype (not the original's: ruling P4-D)
        const clone: Home = Object.create(Object.getPrototypeOf(this));
        for (const name of Object.keys(this)) {
            clone[name] = this[name];
        }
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
     */
    static copyHomeData(source: Home, destination: Home) {
        // Copy non mutable data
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

        // Deep copy selectable items
        destination.selectedItems = [];
        destination.furniture = Home.cloneSelectableItems(source.furniture, source.selectedItems, destination.selectedItems);
        destination.rooms = Home.cloneSelectableItems(source.rooms, source.selectedItems, destination.selectedItems);
        destination.dimensionLines = Home.cloneSelectableItems(source.dimensionLines, source.selectedItems, destination.selectedItems);
        destination.polylines = Home.cloneSelectableItems(source.polylines, source.selectedItems, destination.selectedItems);
        destination.labels = Home.cloneSelectableItems(source.labels, source.selectedItems, destination.selectedItems);
        // Deep copy walls
        destination.walls = Wall.clone(source.walls);
        for (let i: number = 0; i < source.walls.length; i++) {
            const wall: Wall = source.walls[i];
            if (source.selectedItems.indexOf(wall) >= 0) {
                destination.selectedItems.push(destination.walls[i]);
            }
        }
        // Clone levels and set the level of cloned objects
        destination.levels = [];
        if (source.levels.length > 0) {
            for (const level of source.levels) {
                destination.levels.push(level.clone());
            }
            for (let i: number = 0; i < source.furniture.length; i++) {
                const pieceLevel: Level = source.furniture[i].getLevel();
                if (pieceLevel != null) {
                    // As soon as there's more than one level, every object is supposed to have its level set
                    // but as level can still be null for a undetermined reason, prefer to keep level
                    // to null in the cloned object and having errors further than throwing exception here
                    destination.furniture[i].setLevel(Home.copiedLevel(source, destination, pieceLevel));
                }
            }
            for (let i: number = 0; i < source.rooms.length; i++) {
                const roomLevel: Level = source.rooms[i].getLevel();
                if (roomLevel != null) {
                    destination.rooms[i].setLevel(Home.copiedLevel(source, destination, roomLevel));
                }
            }
            for (let i: number = 0; i < source.dimensionLines.length; i++) {
                const dimensionLineLevel: Level = source.dimensionLines[i].getLevel();
                if (dimensionLineLevel != null) {
                    destination.dimensionLines[i].setLevel(Home.copiedLevel(source, destination, dimensionLineLevel));
                }
            }
            for (let i: number = 0; i < source.polylines.length; i++) {
                const polylineLevel: Level = source.polylines[i].getLevel();
                if (polylineLevel != null) {
                    destination.polylines[i].setLevel(Home.copiedLevel(source, destination, polylineLevel));
                }
            }
            for (let i: number = 0; i < source.labels.length; i++) {
                const labelLevel: Level = source.labels[i].getLevel();
                if (labelLevel != null) {
                    destination.labels[i].setLevel(Home.copiedLevel(source, destination, labelLevel));
                }
            }
            for (let i: number = 0; i < source.walls.length; i++) {
                const wallLevel: Level = source.walls[i].getLevel();
                if (wallLevel != null) {
                    destination.walls[i].setLevel(Home.copiedLevel(source, destination, wallLevel));
                }
            }
            if (source.selectedLevel != null) {
                destination.selectedLevel = Home.copiedLevel(source, destination, source.selectedLevel);
            }
        }
        if (source.print != null && source.print.getPrintedLevels() != null) {
            // Copy printedLevels with updated levels
            const printedLevels: Array<Level> = source.print.getPrintedLevels().slice(0);
            for (let i: number = 0; i < printedLevels.length; i++) {
                printedLevels[i] = Home.copiedLevel(source, destination, printedLevels[i]);
            }
            destination.print = new HomePrint(source.print.getPaperOrientation(), source.print.getPaperWidth(), source.print.getPaperHeight(),
                source.print.getPaperTopMargin(), source.print.getPaperLeftMargin(), source.print.getPaperBottomMargin(),
                source.print.getPaperRightMargin(), source.print.isFurniturePrinted(), source.print.isPlanPrinted(), printedLevels,
                source.print.isView3DPrinted(), source.print.getPlanScale(), source.print.getHeaderFormat(), source.print.getFooterFormat());
        } else {
            destination.print = source.print;
        }
        // Copy cameras
        destination.observerCamera = source.observerCamera.clone();
        destination.topCamera = source.topCamera.clone();
        if (source.camera === source.observerCamera) {
            destination.camera = destination.observerCamera;
            if (source.selectedItems.indexOf(source.observerCamera) >= 0) {
                destination.selectedItems.push(destination.observerCamera);
            }
        } else {
            destination.camera = destination.topCamera;
        }
        destination.storedCameras = [];
        for (const camera of source.storedCameras) {
            destination.storedCameras.push(camera.clone());
        }
        // Copy other mutable objects
        destination.environment = source.environment.clone();
        destination.compass = source.compass.clone();
        destination.furnitureVisibleProperties = source.furnitureVisibleProperties.slice(0);
        destination.furnitureVisiblePropertyNames = source.furnitureVisiblePropertyNames.slice(0);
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
     */
    static cloneSelectableItems<T extends Selectable>(source: Array<T>, sourceSelectedItems: Array<Selectable>, destinationSelectedItems: Array<Selectable>): Array<T> {
        const destination: Array<T> = [];
        for (const item of source) {
            const clone: T = <T>item.clone();
            destination.push(clone);
            if (sourceSelectedItems.indexOf(item) >= 0) {
                destinationSelectedItems.push(clone);
            } else if (item instanceof HomeFurnitureGroup) {
                // Check if furniture in group is selected
                const sourceFurnitureGroup: Array<HomePieceOfFurniture> = item.getAllFurniture();
                let destinationFurnitureGroup: Array<HomePieceOfFurniture> = null;
                for (let i: number = 0, n: number = sourceFurnitureGroup.length; i < n; i++) {
                    const piece: HomePieceOfFurniture = sourceFurnitureGroup[i];
                    if (sourceSelectedItems.indexOf(piece) >= 0) {
                        if (destinationFurnitureGroup == null) {
                            destinationFurnitureGroup = (<HomeFurnitureGroup><any>clone).getAllFurniture();
                        }
                        destinationSelectedItems.push(destinationFurnitureGroup[i]);
                    }
                }
            }
        }
        return destination;
    }

    /**
     * Returns a deep copy of home selectable <code>items</code>.
     * Duplicated items are at the same index as their original and use different ids.
     * @param items  the items to duplicate
     */
    public static duplicate(items: Array<any>): Array<Selectable> {
        const list: Array<Selectable> = [];
        // Clone first walls list with their walls at start and end point set
        const duplicatedWalls: Array<Wall> = Wall.duplicate(Home.getWallsSubList(items));
        let wallIndex: number = 0;
        for (const item of items) {
            if (item instanceof Wall) {
                list.push(duplicatedWalls[wallIndex++]);
            } else if (item instanceof HomeObject) {
                list.push(<Selectable><any>item.duplicate());
            } else {
                list.push(item.clone());
            }
        }
        return list;
    }

    /**
     * Returns a sub list of <code>items</code> that contains only home furniture.
     * @param items  the items among which the search is done
     */
    public static getFurnitureSubList(items: Array<any>): Array<HomePieceOfFurniture> {
        return Home.getSubList<HomePieceOfFurniture>(items, HomePieceOfFurniture);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only walls.
     * @param items  the items among which the search is done
     */
    public static getWallsSubList(items: Array<any>): Array<Wall> {
        return Home.getSubList<Wall>(items, Wall);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only rooms.
     * @param items  the items among which the search is done
     */
    public static getRoomsSubList(items: Array<any>): Array<Room> {
        return Home.getSubList<Room>(items, Room);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only labels.
     * @param items  the items among which the search is done
     */
    public static getPolylinesSubList(items: Array<any>): Array<Polyline> {
        return Home.getSubList<Polyline>(items, Polyline);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only dimension lines.
     * @param items  the items among which the search is done
     */
    public static getDimensionLinesSubList(items: Array<any>): Array<DimensionLine> {
        return Home.getSubList<DimensionLine>(items, DimensionLine);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only labels.
     * @param items  the items among which the search is done
     */
    public static getLabelsSubList(items: Array<any>): Array<Label> {
        return Home.getSubList<Label>(items, Label);
    }

    /**
     * Returns a sub list of <code>items</code> that contains only instances of <code>subListClass</code>: Java's
     * <code>Class.isInstance</code>, a class's <code>instanceof</code>, or for an interface named as Java names it (the JS edition
     * has no interface objects), an item whose class lists it.
     * @param items         the items among which the search is done
     * @param subListClass  the class of the searched items
     */
    public static getSubList<T>(items: Array<any>, subListClass: any): Array<T> {
        const subList: Array<T> = [];
        for (const item of items) {
            if (typeof subListClass === 'string'
                ? item != null && item.constructor["__interfaces"] != null && item.constructor["__interfaces"].indexOf(subListClass) >= 0
                : item instanceof subListClass) {
                subList.push(item);
            }
        }
        return subList;
    }
}
Home["__class"] = "com.eteks.sweethome3d.model.Home";

Home['__transients'] = ['furnitureChangeSupport', 'selectedItems', 'selectionListeners', 'allLevelsSelection', 'levelsChangeSupport', 'wallsChangeSupport', 'roomsChangeSupport', 'polylinesChangeSupport', 'dimensionLinesChangeSupport', 'labelsChangeSupport', 'modified', 'recovered', 'repaired', 'propertyChangeSupport', 'furnitureAdditionalProperties'];
