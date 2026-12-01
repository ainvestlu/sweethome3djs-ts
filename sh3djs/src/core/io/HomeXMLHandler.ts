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
 * SAX handler for Sweet Home 3D XML stream. Read home should respect the following DTD:<pre>
 * &lt;!ELEMENT home (property*, furnitureVisibleProperty*, environment?, backgroundImage?, print?, compass?, (camera | observerCamera)*, level*,
 * (pieceOfFurniture | doorOrWindow | furnitureGroup | light)*, wall*, room*, polyline*, dimensionLine*, label*)>
 * &lt;!ATTLIST home
 * version CDATA #IMPLIED
 * name CDATA #IMPLIED
 * camera (observerCamera | topCamera) "topCamera"
 * selectedLevel CDATA #IMPLIED
 * wallHeight CDATA #IMPLIED
 * basePlanLocked (false | true) "false"
 * furnitureSortedProperty CDATA #IMPLIED
 * furnitureDescendingSorted (false | true) "false">
 * 
 * &lt;!ELEMENT property EMPTY>
 * &lt;!ATTLIST property
 * name CDATA #REQUIRED
 * value CDATA #REQUIRED
 * type (STRING|CONTENT) "STRING">
 * 
 * &lt;!ELEMENT furnitureVisibleProperty EMPTY>
 * &lt;!ATTLIST furnitureVisibleProperty name CDATA #REQUIRED>
 * 
 * &lt;!ELEMENT environment (property*, (camera | observerCamera)*, texture?, texture?) >
 * &lt;!ATTLIST environment
 * groundColor CDATA #IMPLIED
 * backgroundImageVisibleOnGround3D (false | true) "false"
 * skyColor CDATA #IMPLIED
 * lightColor CDATA #IMPLIED
 * wallsAlpha CDATA "0"
 * allLevelsVisible (false | true) "false"
 * observerCameraElevationAdjusted (false | true) "true"
 * ceillingLightColor CDATA #IMPLIED
 * drawingMode (FILL | OUTLINE | FILL_AND_OUTLINE) "FILL"
 * subpartSizeUnderLight CDATA "0"
 * photoWidth CDATA "400"
 * photoHeight CDATA "300"
 * photoAspectRatio (FREE_RATIO | VIEW_3D_RATIO | RATIO_4_3 | RATIO_3_2 | RATIO_16_9 | RATIO_2_1 | RATIO_24_10 | SQUARE_RATIO) "VIEW_3D_RATIO"
 * photoQuality CDATA "0"
 * videoWidth CDATA "320"
 * videoAspectRatio (RATIO_4_3 | RATIO_16_9 | RATIO_24_10) "RATIO_4_3"
 * videoQuality CDATA "0"
 * videoSpeed CDATA #IMPLIED
 * videoFrameRate CDATA "25">
 * 
 * &lt;!ELEMENT backgroundImage EMPTY>
 * &lt;!ATTLIST backgroundImage
 * image CDATA #REQUIRED
 * scaleDistance CDATA #REQUIRED
 * scaleDistanceXStart CDATA #REQUIRED
 * scaleDistanceYStart CDATA #REQUIRED
 * scaleDistanceXEnd CDATA #REQUIRED
 * scaleDistanceYEnd CDATA #REQUIRED
 * xOrigin CDATA "0"
 * yOrigin CDATA "0"
 * visible (false | true) "true">
 * 
 * &lt;!ELEMENT print (printedLevel*)>
 * &lt;!ATTLIST print
 * headerFormat CDATA #IMPLIED
 * footerFormat CDATA #IMPLIED
 * planScale CDATA #IMPLIED
 * furniturePrinted (false | true) "true"
 * planPrinted (false | true) "true"
 * view3DPrinted (false | true) "true"
 * paperWidth CDATA #REQUIRED
 * paperHeight CDATA #REQUIRED
 * paperTopMargin CDATA #REQUIRED
 * paperLeftMargin CDATA #REQUIRED
 * paperBottomMargin CDATA #REQUIRED
 * paperRightMargin CDATA #REQUIRED
 * paperOrientation (PORTRAIT | LANDSCAPE | REVERSE_LANDSCAPE) #REQUIRED>
 * 
 * &lt;!ELEMENT printedLevel EMPTY>
 * &lt;!ATTLIST printedLevel level ID #REQUIRED>
 * 
 * &lt;!ELEMENT compass (property*)>
 * &lt;!ATTLIST compass
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED
 * diameter CDATA #REQUIRED
 * northDirection CDATA "0"
 * longitude CDATA #IMPLIED
 * latitude CDATA #IMPLIED
 * timeZone CDATA #IMPLIED
 * visible (false | true) "true">
 * 
 * &lt;!ENTITY % cameraCommonAttributes
 * 'id ID #IMPLIED
 * name CDATA #IMPLIED
 * lens (PINHOLE | NORMAL | FISHEYE | SPHERICAL) "PINHOLE"
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED
 * z CDATA #REQUIRED
 * yaw CDATA #REQUIRED
 * pitch CDATA #REQUIRED
 * time CDATA #IMPLIED
 * fieldOfView CDATA #REQUIRED
 * renderer CADATA #IMPLIED'>
 * 
 * &lt;!ELEMENT camera (property*)>
 * &lt;!ATTLIST camera
 * %cameraCommonAttributes;
 * attribute (topCamera | storedCamera | cameraPath) #REQUIRED>
 * 
 * &lt;!ELEMENT observerCamera (property*)>
 * &lt;!ATTLIST observerCamera
 * %cameraCommonAttributes;
 * attribute (observerCamera | storedCamera | cameraPath) #REQUIRED
 * fixedSize (false | true) "false">
 * 
 * &lt;!ELEMENT level (property*, backgroundImage?)>
 * &lt;!ATTLIST level
 * id ID #REQUIRED
 * name CDATA #REQUIRED
 * elevation CDATA #REQUIRED
 * floorThickness CDATA #REQUIRED
 * height CDATA #REQUIRED
 * elevationIndex CDATA "-1"
 * visible (false | true) "true"
 * viewable (false | true) "true">
 * 
 * &lt;!ENTITY % furnitureCommonAttributes
 * 'id ID #IMPLIED
 * name CDATA #REQUIRED
 * angle CDATA "0"
 * visible (false | true) "true"
 * movable (false | true) "true"
 * description CDATA #IMPLIED
 * information CDATA #IMPLIED
 * license CDATA #IMPLIED
 * creator CDATA #IMPLIED
 * modelMirrored (false | true) "false"
 * nameVisible (false | true) "false"
 * nameAngle CDATA "0"
 * nameXOffset CDATA "0"
 * nameYOffset CDATA "0"
 * price CDATA #IMPLIED'>
 * 
 * &lt;!ELEMENT furnitureGroup ((pieceOfFurniture | doorOrWindow | furnitureGroup | light)*, property*, textStyle?)>
 * &lt;!ATTLIST furnitureGroup
 * %furnitureCommonAttributes;
 * level IDREF #IMPLIED
 * x CDATA #IMPLIED
 * y CDATA #IMPLIED
 * elevation CDATA #IMPLIED
 * width CDATA #IMPLIED
 * depth CDATA #IMPLIED
 * height CDATA #IMPLIED
 * dropOnTopElevation CDATA #IMPLIED>
 * 
 * &lt;!ENTITY % pieceOfFurnitureCommonAttributes
 * 'level IDREF #IMPLIED
 * catalogId CDATA #IMPLIED
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED
 * elevation CDATA "0"
 * width CDATA #REQUIRED
 * depth CDATA #REQUIRED
 * height CDATA #REQUIRED
 * dropOnTopElevation CDATA "1"
 * model CDATA #IMPLIED
 * icon CDATA #IMPLIED
 * planIcon CDATA #IMPLIED
 * modelRotation CDATA "1 0 0 0 1 0 0 0 1"
 * modelCenteredAtOrigin CDATA #IMPLIED
 * backFaceShown (false | true) "false"
 * modelFlags CDATA #IMPLIED
 * modelSize CDATA #IMPLIED
 * doorOrWindow (false | true) "false"
 * resizable (false | true) "true"
 * deformable (false | true) "true"
 * texturable (false | true) "true"
 * staircaseCutOutShape CDATA #IMPLIED
 * color CDATA #IMPLIED
 * shininess CDATA #IMPLIED
 * valueAddedTaxPercentage CDATA #IMPLIED
 * currency CDATA #IMPLIED'>
 * 
 * &lt;!ENTITY % pieceOfFurnitureHorizontalRotationAttributes
 * 'horizontallyRotatable (false | true) "true"
 * pitch CDATA "0"
 * roll CDATA "0"
 * widthInPlan CDATA #IMPLIED
 * depthInPlan CDATA #IMPLIED
 * heightInPlan CDATA #IMPLIED'>
 * 
 * &lt;!ELEMENT pieceOfFurniture (property*, textStyle?, texture?, material*, transformation*)>
 * &lt;!ATTLIST pieceOfFurniture
 * %furnitureCommonAttributes;
 * %pieceOfFurnitureCommonAttributes;
 * %pieceOfFurnitureHorizontalRotationAttributes;>
 * 
 * &lt;!ELEMENT doorOrWindow (sash*, property*, textStyle?, texture?, material*, transformation*)>
 * &lt;!ATTLIST doorOrWindow
 * %furnitureCommonAttributes;
 * %pieceOfFurnitureCommonAttributes;
 * wallThickness CDATA "1"
 * wallDistance CDATA "0"
 * wallWidth CDATA "1"
 * wallLeft CDATA "0"
 * wallHeight CDATA "1"
 * wallTop CDATA "0"
 * wallCutOutOnBothSides (false | true) "false"
 * widthDepthDeformable (false | true) "true"
 * cutOutShape CDATA #IMPLIED
 * boundToWall (false | true) "true">
 * 
 * &lt;!ELEMENT sash EMPTY>
 * &lt;!ATTLIST sash
 * xAxis CDATA #REQUIRED
 * yAxis CDATA #REQUIRED
 * width CDATA #REQUIRED
 * startAngle CDATA #REQUIRED
 * endAngle CDATA #REQUIRED>
 * 
 * &lt;!ELEMENT light (lightSource*, lightSourceMaterial*, property*, textStyle?, texture?, material*, transformation*)>
 * &lt;!ATTLIST light
 * %furnitureCommonAttributes;
 * %pieceOfFurnitureCommonAttributes;
 * %pieceOfFurnitureHorizontalRotationAttributes;
 * power CDATA "0.5">
 * 
 * &lt;!ELEMENT lightSource EMPTY>
 * &lt;!ATTLIST lightSource
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED
 * z CDATA #REQUIRED
 * color CDATA #REQUIRED
 * diameter CDATA #IMPLIED>
 * 
 * &lt;!ELEMENT lightSourceMaterial EMPTY>
 * &lt;!ATTLIST lightSourceMaterial
 * name #REQUIRED>
 * 
 * &lt;!ELEMENT shelfUnit (shelf*, property*, textStyle?, texture?, material*, transformation*)>
 * &lt;!ATTLIST shelfUnit
 * %furnitureCommonAttributes;
 * %pieceOfFurnitureCommonAttributes;
 * %pieceOfFurnitureHorizontalRotationAttributes;>
 * 
 * &lt;!ELEMENT shelf EMPTY>
 * &lt;!ATTLIST shelf
 * elevation CDATA #IMPLIED
 * xLower CDATA #IMPLIED
 * yLower CDATA #IMPLIED
 * zLower CDATA #IMPLIED
 * xUpper CDATA #IMPLIED
 * yUpper CDATA #IMPLIED
 * zUpper CDATA #IMPLIED>
 * 
 * &lt;!ELEMENT textStyle EMPTY>
 * &lt;!ATTLIST textStyle
 * attribute (nameStyle | areaStyle | lengthStyle) #IMPLIED
 * fontName CDATA #IMPLIED
 * fontSize CDATA #REQUIRED
 * bold (false | true) "false"
 * italic (false | true) "false"
 * alignment (LEFT | CENTER | RIGHT) "CENTER">
 * 
 * &lt;!ELEMENT texture EMPTY>
 * &lt;!ATTLIST texture
 * attribute (groundTexture | skyTexture | leftSideTexture | rightSideTexture | floorTexture | ceilingTexture) #IMPLIED
 * catalogId CDATA #IMPLIED
 * name CDATA #REQUIRED
 * width CDATA #REQUIRED
 * height CDATA #REQUIRED
 * xOffset CDATA "0"
 * yOffset CDATA "0"
 * angle CDATA "0"
 * scale CDATA "1"
 * creator CDATA #IMPLIED
 * fittingArea (false | true) "false"
 * leftToRightOriented (true | false) "true"
 * image CDATA #REQUIRED>
 * 
 * &lt;!ELEMENT material (texture?)>
 * &lt;!ATTLIST material
 * name CDATA #REQUIRED
 * key CDATA #IMPLIED
 * color CDATA #IMPLIED
 * shininess CDATA #IMPLIED>
 * 
 * &lt;!ELEMENT transformation EMPTY>
 * &lt;!ATTLIST transformation
 * name CDATA #REQUIRED
 * matrix CDATA #REQUIRED>
 * 
 * &lt;!ELEMENT wall (property*, texture?, texture?, baseboard?, baseboard?)>
 * &lt;!ATTLIST wall
 * id ID #REQUIRED
 * level IDREF #IMPLIED
 * wallAtStart IDREF #IMPLIED
 * wallAtEnd IDREF #IMPLIED
 * xStart CDATA #REQUIRED
 * yStart CDATA #REQUIRED
 * xEnd CDATA #REQUIRED
 * yEnd CDATA #REQUIRED
 * height CDATA #IMPLIED
 * heightAtEnd CDATA #IMPLIED
 * thickness CDATA #REQUIRED
 * arcExtent CDATA #IMPLIED
 * pattern CDATA #IMPLIED
 * topColor CDATA #IMPLIED
 * leftSideColor CDATA #IMPLIED
 * leftSideShininess CDATA "0"
 * rightSideColor CDATA #IMPLIED
 * rightSideShininess CDATA "0">
 * 
 * &lt;!ELEMENT baseboard (texture?)>
 * &lt;!ATTLIST baseboard
 * attribute (leftSideBaseboard | rightSideBaseboard) #REQUIRED
 * thickness CDATA #REQUIRED
 * height CDATA #REQUIRED
 * color CDATA #IMPLIED>
 * 
 * &lt;!ELEMENT room (property*, textStyle?, textStyle?, texture?, texture?, point+)>
 * &lt;!ATTLIST room
 * id ID #IMPLIED
 * level IDREF #IMPLIED
 * name CDATA #IMPLIED
 * nameAngle CDATA "0"
 * nameXOffset CDATA "0"
 * nameYOffset CDATA "-40"
 * areaVisible (false | true) "false"
 * areaAngle CDATA "0"
 * areaXOffset CDATA "0"
 * areaYOffset CDATA "0"
 * floorVisible (false | true) "true"
 * floorColor CDATA #IMPLIED
 * floorShininess CDATA "0"
 * ceilingVisible (false | true) "true"
 * ceilingColor CDATA #IMPLIED
 * ceilingShininess CDATA "0"
 * ceilingFlat (false | true) "false">
 * 
 * &lt;!ELEMENT point EMPTY>
 * &lt;!ATTLIST point
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED>
 * 
 * &lt;!ELEMENT polyline (property*, point+)>
 * &lt;!ATTLIST polyline
 * id ID #IMPLIED
 * level IDREF #IMPLIED
 * thickness CDATA "1"
 * capStyle (BUTT | SQUARE | ROUND) "BUTT"
 * joinStyle (BEVEL | MITER | ROUND | CURVED) "MITER"
 * dashStyle (SOLID | DOT | DASH | DASH_DOT | DASH_DOT_DOT | CUSTOMIZED) "SOLID"
 * dashPattern CDATA #IMPLIED
 * dashOffset CDATA "0"
 * startArrowStyle (NONE | DELTA | OPEN | DISC) "NONE"
 * endArrowStyle (NONE | DELTA | OPEN | DISC) "NONE"
 * elevation CDATA #IMPLIED
 * color CDATA #IMPLIED
 * closedPath (false | true) "false">
 * 
 * &lt;!ELEMENT dimensionLine (property*, textStyle?)>
 * &lt;!ATTLIST dimensionLine
 * id ID #IMPLIED
 * level IDREF #IMPLIED
 * xStart CDATA #REQUIRED
 * yStart CDATA #REQUIRED
 * elevationStart CDATA "0"
 * xEnd CDATA #REQUIRED
 * yEnd CDATA #REQUIRED
 * elevationEnd CDATA "0"
 * offset CDATA #REQUIRED
 * endMarkSize CDATA "10";
 * angle CDATA "0"
 * color CDATA #IMPLIED
 * visibleIn3D (false | true) "false">
 * 
 * &lt;!ELEMENT label (property*, textStyle?, text)>
 * &lt;!ATTLIST label
 * id ID #IMPLIED
 * level IDREF #IMPLIED
 * x CDATA #REQUIRED
 * y CDATA #REQUIRED
 * angle CDATA "0"
 * elevation CDATA "0"
 * pitch CDATA #IMPLIED
 * color CDATA #IMPLIED
 * outlineColor CDATA #IMPLIED>
 * 
 * &lt;!ELEMENT text (#PCDATA)>
 * </pre>
 * with <code>home</code> as root element.
 * Attributes named <code>attribute</code> indicate the names of the object fields
 * where some elements should be stored.
 * @author Emmanuel Puybaret
 * @param {UserPreferences} preferences
 * @class
 * @extends DefaultHandler
 */
class HomeXMLHandler extends DefaultHandler {
    public static readonly __class: string = "com.eteks.sweethome3d.io.HomeXMLHandler";

    public static __interfaces: string[];

    private static readonly UNIQUE_ATTRIBUTE: string = "@&unique&@";

    private readonly preferences: UserPreferences;

    private home: Home | null = null;

    /**
     * The URL of the home file whose <code>Home.xml</code> entry is read, set by HomeRecorder.js: parseContent reads the contents
     * it names inside it (the JS edition's replacement of Java's content context); unset until then.
     */
    homeUrl: string | undefined;

    private buffer: StringBuilder = new StringBuilder();

    private elements: string[] = [];

    private attributes: Array<Map<string, string>> = [];

    private groupsFurniture: Array<HomePieceOfFurniture[]> = [];

    private properties: Array<Map<string | null, string | Content | null>> = [];

    private textStyles: Array<Map<string, TextStyle>> = [];

    private levels: Map<string | null, Level> = new Map();

    private joinedWalls: Map<string | null, HomeXMLHandler.JoinedWall> = new Map();

    private homeElementName: string | null = null;

    private labelText: string | null = null;

    private leftSideBaseboard: Baseboard | null = null;

    private rightSideBaseboard: Baseboard | null = null;

    private homeBackgroundImage: BackgroundImage | null = null;

    private backgroundImage: BackgroundImage | null = null;

    private textures: Map<string, HomeTexture> = new Map();

    private materials: HomeMaterial[] = [];

    private transformations: Transformation[] = [];

    private materialTexture: HomeTexture | null = null;

    private sashes: Sash[] = [];

    private lightSources: LightSource[] = [];

    private lightSourceMaterialNames: Array<string | null> = [];

    private shelfBoxes: BoxBounds[] = [];

    private shelfElevations: number[] = [];

    private points: number[][] = [];

    private furnitureVisiblePropertyNames: string[] = [];

    private printedLevelIds: string[] = [];

    /**
     * Creates a handler that reads homes with the given preferences, or with new default preferences when they are null or not
     * given: the two Java constructors (HomeXMLHandler.java:505-511) telescope, <code>HomeXMLHandler()</code> being
     * <code>this(null)</code>.
     * @java HomeXMLHandler()
     * @java HomeXMLHandler(com.eteks.sweethome3d.model.UserPreferences)
     */
    public constructor(preferences: UserPreferences | null = null) {
        super();
        this.preferences = preferences != null ? preferences : new DefaultUserPreferences(false, null);
    }

    /**
     *
     */
    public startDocument() {
        this.home = null;
        this.elements.length = 0;
        this.attributes.length = 0;
        this.groupsFurniture.length = 0;
        this.levels.clear();
        this.joinedWalls.clear();
    }

    /**
     *
     * @param {string} uri
     * @param {string} localName
     * @param {string} name
     * @param {Attributes} attributes
     */
    public startElement(uri: string, localName: string, name: string, attributes: Attributes) {
        this.buffer.setLength(0);
        this.elements.push(name);
        const attributesMap: Map<string, string> = new Map();
        for (let i = 0; i < attributes.getLength(); i++) {
            // the adapter decodes the entities jsXmlSaxParser leaves in a value (SAXParserJSweetAdapter.java:63-68, defect 16)
            attributesMap.set(attributes.getQName(i), attributes.getValue(i).replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
        }
        this.attributes.push(attributesMap);
        if (!("property" === name) && !("furnitureVisibleProperty" === name) && !("textStyle" === name)) {
            this.properties.push(new Map());
            this.textStyles.push(new Map());
        }
        if ("home" === name) {
            this.setHome(this.createHome(name, attributesMap));
            this.furnitureVisiblePropertyNames.length = 0;
            this.homeBackgroundImage = null;
        } else if ("environment" === name) {
            this.textures.clear();
        } else if ("level" === name) {
            this.backgroundImage = null;
        } else if (("pieceOfFurniture" === name) || ("doorOrWindow" === name) || ("light" === name) || ("shelfUnit" === name) || ("furnitureGroup" === name)) {
            this.textures.clear();
            this.materials.length = 0;
            this.transformations.length = 0;
            this.sashes.length = 0;
            this.lightSources.length = 0;
            this.lightSourceMaterialNames.length = 0;
            this.shelfBoxes.length = 0;
            this.shelfElevations.length = 0;
            if ("furnitureGroup" === name) {
                this.groupsFurniture.push([]);
            }
        } else if ("room" === name) {
            this.textures.clear();
            this.points.length = 0;
        } else if ("polyline" === name) {
            this.points.length = 0;
        } else if ("label" === name) {
            this.labelText = null;
        } else if ("wall" === name) {
            this.textures.clear();
            this.leftSideBaseboard = null;
            this.rightSideBaseboard = null;
        } else if ("baseboard" === name) {
            this.textures.delete(HomeXMLHandler.UNIQUE_ATTRIBUTE);
        } else if ("material" === name) {
            this.materialTexture = null;
        }
    }

    /**
     *
     * @param {char[]} ch
     * @param {number} start
     * @param {number} length
     */
    public characters(ch: string[], start: number, length: number) {
        // StringBuilder.append(char[], int, int); the page's SAX parser (jsXmlSaxParser) gives the characters as a string, which
        // Array.prototype.slice reads as it reads a char[]
        this.buffer.append(Array.prototype.slice.call(ch, start, start + length).join(""));
    }

    /**
     *
     * @param {string} uri
     * @param {string} localName
     * @param {string} name
     */
    public endElement(uri: string, localName: string, name: string) {
        HomeXMLHandler.pop(this.elements);
        const parent: string | null = this.elements.length === 0 ? null : HomeXMLHandler.peek(this.elements);
        const attributesMap: Map<string, string> = HomeXMLHandler.pop(this.attributes);
        const get = (attribute: string): string | null => HomeXMLHandler.get(attributesMap, attribute);
        if (this.homeElementName != null && this.homeElementName === name) {
            this.setHomeAttributes(this.homeOf("setBackgroundImage(com.eteks.sweethome3d.model.BackgroundImage)"), name, attributesMap);
        } else if ("furnitureVisibleProperty" === name) {
            const propertyName = get("name");
            if (propertyName == null) {
                throw new SAXException("Missing name attribute");
            }
            this.furnitureVisiblePropertyNames.push(propertyName);
        } else if ("environment" === name) {
            this.setEnvironmentAttributes(this.homeOf("getEnvironment()").getEnvironment(), name, attributesMap);
        } else if ("compass" === name) {
            this.setCompassAttributes(this.homeOf("getCompass()").getCompass(), name, attributesMap);
        } else if ("print" === name) {
            // HXH:610: Java evaluates createPrint before it finds the home null (defect 288)
            const print = this.createPrint(attributesMap);
            this.homeOf("setPrint(com.eteks.sweethome3d.model.HomePrint)").setPrint(print);
        } else if (("printedLevel" === name) && ("print" === parent)) {
            const levelId = get("level");
            if (levelId == null) {
                throw new SAXException("Missing level attribute");
            }
            this.printedLevelIds.push(levelId);
        } else if ("level" === name) {
            const level: Level = this.createLevel(name, attributesMap);
            this.setLevelAttributes(level, name, attributesMap);
            this.levels.set(get("id"), level);
            this.homeOf("addLevel(com.eteks.sweethome3d.model.Level)").addLevel(level);
        } else if (("camera" === name) || ("observerCamera" === name)) {
            const camera: Camera = this.createCamera(name, attributesMap);
            this.setCameraAttributes(camera, name, attributesMap);
            const attribute: string | null = get("attribute");
            if ("cameraPath" === attribute) {
                const cameraPath: Camera[] = this.homeOf("getEnvironment()").getEnvironment().getVideoCameraPath().slice(0);
                cameraPath.push(camera);
                this.homeOf("getEnvironment()").getEnvironment().setVideoCameraPath(cameraPath);
            } else if ("topCamera" === attribute) {
                const topCamera: Camera = this.homeOf("getTopCamera()").getTopCamera();
                topCamera.setCamera(camera);
                topCamera.setTime(camera.getTime());
                topCamera.setLens(camera.getLens());
            } else if ("observerCamera" === attribute) {
                const observerCamera: ObserverCamera = this.homeOf("getObserverCamera()").getObserverCamera();
                observerCamera.setCamera(camera);
                observerCamera.setTime(camera.getTime());
                observerCamera.setLens(camera.getLens());
                if (!(camera instanceof ObserverCamera)) {
                    // camera.getClass().getName(): the Java name of a class of the core, else the name of the constructor (a class a
                    // resolveObject override made)
                    const type = camera.constructor as HomeObject.JavaClass;
                    throw ClassCastException.cannotCast(type.__class != null ? type.__class : type.name, "com.eteks.sweethome3d.model.ObserverCamera");
                }
                observerCamera.setFixedSize(camera.isFixedSize());
            } else if ("storedCamera" === attribute) {
                const storedCameras: Camera[] = this.homeOf("getStoredCameras()").getStoredCameras().slice(0);
                storedCameras.push(camera);
                this.homeOf("setStoredCameras(java.util.List)").setStoredCameras(storedCameras);
            }
        } else if (("pieceOfFurniture" === name) || ("doorOrWindow" === name) || ("light" === name) || ("shelfUnit" === name) || ("furnitureGroup" === name)) {
            const piece: HomePieceOfFurniture = "furnitureGroup" === name
                ? this.createFurnitureGroup(name, attributesMap, HomeXMLHandler.pop(this.groupsFurniture))
                : this.createPieceOfFurniture(name, attributesMap);
            this.setPieceOfFurnitureAttributes(piece, name, attributesMap);
            if (this.homeElementName != null && this.homeElementName === parent) {
                this.homeOf("addPieceOfFurniture(com.eteks.sweethome3d.model.HomePieceOfFurniture)").addPieceOfFurniture(piece);
                const levelId: string | null = get("level");
                if (levelId != null) {
                    piece.setLevel(HomeXMLHandler.get(this.levels, levelId));
                }
            } else if ("furnitureGroup" === parent) {
                HomeXMLHandler.peek(this.groupsFurniture).push(piece);
            }
        } else if ("wall" === name) {
            const wall: Wall = this.createWall(name, attributesMap);
            this.joinedWalls.set(get("id"), new HomeXMLHandler.JoinedWall(wall, get("wallAtStart"), get("wallAtEnd")));
            this.setWallAttributes(wall, name, attributesMap);
            this.homeOf("addWall(com.eteks.sweethome3d.model.Wall)").addWall(wall);
            const levelId: string | null = get("level");
            if (levelId != null) {
                wall.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("baseboard" === name) {
            const baseboard: Baseboard = this.createBaseboard(name, attributesMap);
            if ("leftSideBaseboard" === get("attribute")) {
                this.leftSideBaseboard = baseboard;
            } else {
                this.rightSideBaseboard = baseboard;
            }
        } else if ("room" === name) {
            const room: Room = this.createRoom(name, attributesMap, this.points.slice(0));
            this.setRoomAttributes(room, name, attributesMap);
            this.homeOf("addRoom(com.eteks.sweethome3d.model.Room)").addRoom(room);
            const levelId: string | null = get("level");
            if (levelId != null) {
                room.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("polyline" === name) {
            const polyline: Polyline = this.createPolyline(name, attributesMap, this.points.slice(0));
            this.setPolylineAttributes(polyline, name, attributesMap);
            this.homeOf("addPolyline(com.eteks.sweethome3d.model.Polyline)").addPolyline(polyline);
            const levelId: string | null = get("level");
            if (levelId != null) {
                polyline.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("dimensionLine" === name) {
            const dimensionLine: DimensionLine = this.createDimensionLine(name, attributesMap);
            this.setDimensionLineAttributes(dimensionLine, name, attributesMap);
            this.homeOf("addDimensionLine(com.eteks.sweethome3d.model.DimensionLine)").addDimensionLine(dimensionLine);
            const levelId: string | null = get("level");
            if (levelId != null) {
                dimensionLine.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("label" === name) {
            const label: Label = this.createLabel(name, attributesMap, this.labelText);
            this.setLabelAttributes(label, name, attributesMap);
            this.homeOf("addLabel(com.eteks.sweethome3d.model.Label)").addLabel(label);
            const levelId: string | null = get("level");
            if (levelId != null) {
                label.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("text" === name) {
            this.labelText = this.getCharacters();
        } else if ("textStyle" === name) {
            const attribute: string | null = get("attribute");
            HomeXMLHandler.peek(this.textStyles).set(attribute != null ? attribute : HomeXMLHandler.UNIQUE_ATTRIBUTE, this.createTextStyle(name, attributesMap));
        } else if ("texture" === name) {
            if ("material" === parent) {
                this.materialTexture = this.createTexture(name, attributesMap);
            } else {
                const attribute: string | null = get("attribute");
                this.textures.set(attribute != null ? attribute : HomeXMLHandler.UNIQUE_ATTRIBUTE, this.createTexture(name, attributesMap));
            }
        } else if ("material" === name) {
            this.materials.push(this.createMaterial(name, attributesMap));
        } else if ("transformation" === name) {
            const matrixAttribute: string | null = get("matrix");
            if (matrixAttribute == null) {
                throw new SAXException("Missing attribute matrix");
            } else {
                const values: string[] = JavaString.split(matrixAttribute, " ", 12);
                if (values.length < 12) {
                    throw new SAXException("Missing values for attribute matrix");
                }
                // the NumberFormatException of the block becomes a SAXException, Float.parseFloat's (defect 255) or resolveObject's
                // (defect 248)
                HomeXMLHandler.wrapNumberFormat("Invalid value for attribute matrix", () => {
                    const matrix: number[][] = [
                        [Float.parseFloat(values[0]), Float.parseFloat(values[1]), Float.parseFloat(values[2]), Float.parseFloat(values[3])],
                        [Float.parseFloat(values[4]), Float.parseFloat(values[5]), Float.parseFloat(values[6]), Float.parseFloat(values[7])],
                        [Float.parseFloat(values[8]), Float.parseFloat(values[9]), Float.parseFloat(values[10]), Float.parseFloat(values[11])]];
                    const transformation: Transformation = new Transformation(get("name"), matrix);
                    this.transformations.push(<Transformation>this.resolveObject(transformation, name, attributesMap));
                });
            }
        } else if ("point" === name) {
            this.points.push([this.parseFloat(attributesMap, "x"), this.parseFloat(attributesMap, "y")]);
        } else if ("sash" === name) {
            const sash: Sash = new Sash(this.parseFloat(attributesMap, "xAxis"), this.parseFloat(attributesMap, "yAxis"),
                this.parseFloat(attributesMap, "width"), this.parseFloat(attributesMap, "startAngle"), this.parseFloat(attributesMap, "endAngle"));
            this.sashes.push(<Sash>this.resolveObject(sash, name, attributesMap));
        } else if ("lightSource" === name) {
            const lightSource: LightSource = new LightSource(this.parseFloat(attributesMap, "x"), this.parseFloat(attributesMap, "y"),
                this.parseFloat(attributesMap, "z"), HomeXMLHandler.intValue(this.parseOptionalColor(attributesMap, "color")),
                this.parseOptionalFloat(attributesMap, "diameter"));
            this.lightSources.push(<LightSource>this.resolveObject(lightSource, name, attributesMap));
        } else if ("lightSourceMaterial" === name) {
            this.lightSourceMaterialNames.push(get("name"));
        } else if ("shelf" === name) {
            if (get("xLower") != null) {
                this.shelfBoxes.push(new BoxBounds(this.parseFloat(attributesMap, "xLower"), this.parseFloat(attributesMap, "yLower"),
                    this.parseFloat(attributesMap, "zLower"), this.parseFloat(attributesMap, "xUpper"), this.parseFloat(attributesMap, "yUpper"),
                    this.parseFloat(attributesMap, "zUpper")));
            } else {
                this.shelfElevations.push(this.parseFloat(attributesMap, "elevation"));
            }
        } else if ("backgroundImage" === name) {
            let backgroundImage: BackgroundImage = new BackgroundImage(this.parseContent(name, attributesMap, "image"),
                this.parseFloat(attributesMap, "scaleDistance"), this.parseFloat(attributesMap, "scaleDistanceXStart"),
                this.parseFloat(attributesMap, "scaleDistanceYStart"), this.parseFloat(attributesMap, "scaleDistanceXEnd"),
                this.parseFloat(attributesMap, "scaleDistanceYEnd"),
                get("xOrigin") != null ? this.parseFloat(attributesMap, "xOrigin") : 0,
                get("yOrigin") != null ? this.parseFloat(attributesMap, "yOrigin") : 0,
                !("false" === get("visible")));
            backgroundImage = <BackgroundImage>this.resolveObject(backgroundImage, name, attributesMap);
            if (this.homeElementName != null && this.homeElementName === parent) {
                this.homeBackgroundImage = backgroundImage;
            } else {
                this.backgroundImage = backgroundImage;
            }
        } else if ("property" === name) {
            if (this.homeElementName != null) {
                if (ObjectProperty.Type[ObjectProperty.Type.CONTENT] === get("type")) {
                    HomeXMLHandler.peek(this.properties).set(get("name"), this.parseContent(name, attributesMap, "value"));
                } else {
                    HomeXMLHandler.peek(this.properties).set(get("name"), get("value"));
                }
            }
        }
        if (!("property" === name) && !("furnitureVisibleProperty" === name) && !("textStyle" === name)) {
            // Clear properties and text styles that may be cited in child elements
            HomeXMLHandler.pop(this.properties);
            HomeXMLHandler.pop(this.textStyles);
        }
    }

    /**
     * Returns the trimmed string of last element value: the characters read, the entities jsXmlSaxParser leaves in a text decoded
     * (the adapter's replacement, SAXParserJSweetAdapter.java:41-44 at bb90e71).
     * @return {string}
     * @private
     */
    private getCharacters(): string {
        return this.buffer.toString().replace(/&quot;/g, '\"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    }

    /**
     *
     */
    public endDocument() {
        // Rebind printed levels
        const printedLevels: Level[] = [];
        for (const levelId of this.printedLevelIds) {
            for (const level of this.homeOf("getLevels()").getLevels()) {
                if (levelId === level.getId()) {
                    printedLevels.push(level);
                    break;
                }
            }
        }
        const print: HomePrint | null = this.homeOf("getPrint()").getPrint();
        if (print != null && printedLevels.length !== 0 && print.constructor === HomePrint) {
            this.homeOf("setPrint(com.eteks.sweethome3d.model.HomePrint)").setPrint(new HomePrint(print.getPaperOrientation(), print.getPaperWidth(), print.getPaperHeight(), print.getPaperTopMargin(),
                print.getPaperLeftMargin(), print.getPaperBottomMargin(), print.getPaperRightMargin(), print.isFurniturePrinted(),
                print.isPlanPrinted(), printedLevels, print.isView3DPrinted(), print.getPlanScale(), print.getHeaderFormat(), print.getFooterFormat()));
        }
        // Rebind wall starts and ends
        this.joinedWalls.forEach((joinedWall) => {
            const wall: Wall = joinedWall.getWall();
            // Check wall doesn't point to itself (bug in version 6.4)
            if (joinedWall.getWallAtStartId() != null && !(joinedWall.getWallAtStartId() === wall.getId())) {
                const joinedWallAtStart: HomeXMLHandler.JoinedWall | null = HomeXMLHandler.get(this.joinedWalls, joinedWall.getWallAtStartId());
                if (joinedWallAtStart != null) {
                    wall.setWallAtStart(joinedWallAtStart.getWall());
                }
            }
            if (joinedWall.getWallAtEndId() != null && !(joinedWall.getWallAtEndId() === wall.getId())) {
                const joinedWallAtEnd: HomeXMLHandler.JoinedWall | null = HomeXMLHandler.get(this.joinedWalls, joinedWall.getWallAtEndId());
                if (joinedWallAtEnd != null) {
                    wall.setWallAtEnd(joinedWallAtEnd.getWall());
                }
            }
        });
    }

    /**
     * Returns the object that will be stored in a home. This method is called for each home object created by this handler
     * after its instantiation and returns <code>elementObject</code>. It might be overridden to substitute an object
     * parsed from an XML element and its attributes for an other one of a different subclass if needed.
     * @param {Object} elementObject
     * @param {string} elementName
     * @param {Map} attributes
     * @return {Object}
     */
    protected resolveObject(elementObject: Object, elementName: string, attributes: Map<string, string>): Object {
        return elementObject;
    }

    /**
     * Returns a new {@link Home} instance initialized from the given <code>attributes</code>.
     * @return {Home} a home instance with its version set.
     * @param {string} elementName
     * @param {Map} attributes
     * @private
     */
    private createHome(elementName: string, attributes: Map<string, string>): Home {
        let home: Home;
        if (HomeXMLHandler.get(attributes, "wallHeight") != null) {
            home = new Home(this.parseFloat(attributes, "wallHeight"));
        } else {
            home = new Home();
        }
        const version: string | null = HomeXMLHandler.get(attributes, "version");
        if (version != null) {
            HomeXMLHandler.wrapNumberFormat("Invalid value for integer attribute version", () => {
                home.setVersion(Integer.parseInt(version));
            });
        }
        return <Home>this.resolveObject(home, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>home</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Home} home
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setHomeAttributes(home: Home, elementName: string, attributes: Map<string, string>) {
        HomeXMLHandler.peek(this.properties).forEach((value, name) => {
            if (typeof value === "string") {
                home.setProperty(name, value);
            }
        });
        if (this.furnitureVisiblePropertyNames.length > 0) {
            this.homeOf("setFurnitureVisiblePropertyNames(java.util.List)").setFurnitureVisiblePropertyNames(this.furnitureVisiblePropertyNames);
        }
        this.homeOf("setBackgroundImage(com.eteks.sweethome3d.model.BackgroundImage)").setBackgroundImage(this.homeBackgroundImage);
        home.setName(HomeXMLHandler.get(attributes, "name"));
        const selectedLevelId: string | null = HomeXMLHandler.get(attributes, "selectedLevel");
        if (selectedLevelId != null) {
            this.homeOf("setSelectedLevel(com.eteks.sweethome3d.model.Level)").setSelectedLevel(HomeXMLHandler.get(this.levels, selectedLevelId));
        }
        if ("observerCamera" === HomeXMLHandler.get(attributes, "camera")) {
            const observerCamera = this.homeOf("getObserverCamera()").getObserverCamera();
            this.homeOf("setCamera(com.eteks.sweethome3d.model.Camera)").setCamera(observerCamera);
        }
        home.setBasePlanLocked("true" === HomeXMLHandler.get(attributes, "basePlanLocked"));
        const furnitureSortedPropertyName: string | null = HomeXMLHandler.get(attributes, "furnitureSortedProperty");
        if (furnitureSortedPropertyName != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                home.setFurnitureSortedPropertyName(furnitureSortedPropertyName);
            });
        }
        home.setFurnitureDescendingSorted("true" === HomeXMLHandler.get(attributes, "furnitureDescendingSorted"));
        // the adapter's addition (SweetHome3DJSweetAdapter.java:295-301 at bb90e71): the home's 3D structure, if the file has one
        if (attributes.get("structure")) {
            (home as HomeXMLHandler.HomeWithStructure).structure = this.parseContent(this.homeElementName, attributes, "structure");
        }
    }

    /**
     * Sets the attributes of the given <code>environment</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {HomeEnvironment} environment
     * @param {string} elementName
     * @param {Map} attributes
     * @private
     */
    private setEnvironmentAttributes(environment: HomeEnvironment, elementName: string, attributes: Map<string, string>) {
        this.setProperties(environment, elementName, attributes);
        const groundColor: number | null = this.parseOptionalColor(attributes, "groundColor");
        if (groundColor != null) {
            environment.setGroundColor(groundColor);
        }
        environment.setGroundTexture(HomeXMLHandler.get(this.textures, "groundTexture"));
        environment.setBackgroundImageVisibleOnGround3D("true" === HomeXMLHandler.get(attributes, "backgroundImageVisibleOnGround3D"));
        const skyColor: number | null = this.parseOptionalColor(attributes, "skyColor");
        if (skyColor != null) {
            environment.setSkyColor(skyColor);
        }
        environment.setSkyTexture(HomeXMLHandler.get(this.textures, "skyTexture"));
        const lightColor: number | null = this.parseOptionalColor(attributes, "lightColor");
        if (lightColor != null) {
            environment.setLightColor(lightColor);
        }
        const wallsAlpha: number | null = this.parseOptionalFloat(attributes, "wallsAlpha");
        if (wallsAlpha != null) {
            environment.setWallsAlpha(wallsAlpha);
        }
        environment.setAllLevelsVisible("true" === HomeXMLHandler.get(attributes, "allLevelsVisible"));
        environment.setObserverCameraElevationAdjusted(!("false" === HomeXMLHandler.get(attributes, "observerCameraElevationAdjusted")));
        const ceillingLightColor: number | null = this.parseOptionalColor(attributes, "ceillingLightColor");
        if (ceillingLightColor != null) {
            environment.setCeillingLightColor(ceillingLightColor);
        }
        const drawingMode: string | null = HomeXMLHandler.get(attributes, "drawingMode");
        if (drawingMode != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setDrawingMode(Enum.valueOf(HomeEnvironment.DrawingMode, "com.eteks.sweethome3d.model.HomeEnvironment.DrawingMode", drawingMode));
            });
        }
        const subpartSizeUnderLight: number | null = this.parseOptionalFloat(attributes, "subpartSizeUnderLight");
        if (subpartSizeUnderLight != null) {
            environment.setSubpartSizeUnderLight(subpartSizeUnderLight);
        }
        const photoWidth: number | null = this.parseOptionalInteger(attributes, "photoWidth");
        if (photoWidth != null) {
            environment.setPhotoWidth(photoWidth);
        }
        const photoHeight: number | null = this.parseOptionalInteger(attributes, "photoHeight");
        if (photoHeight != null) {
            environment.setPhotoHeight(photoHeight);
        }
        const photoAspectRatio: string | null = HomeXMLHandler.get(attributes, "photoAspectRatio");
        if (photoAspectRatio != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setPhotoAspectRatio(Enum.valueOf(AspectRatio, "com.eteks.sweethome3d.model.AspectRatio", photoAspectRatio));
            });
        }
        const photoQuality: number | null = this.parseOptionalInteger(attributes, "photoQuality");
        if (photoQuality != null) {
            environment.setPhotoQuality(photoQuality);
        }
        const videoWidth: number | null = this.parseOptionalInteger(attributes, "videoWidth");
        if (videoWidth != null) {
            environment.setVideoWidth(videoWidth);
        }
        const videoAspectRatio: string | null = HomeXMLHandler.get(attributes, "videoAspectRatio");
        if (videoAspectRatio != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setVideoAspectRatio(Enum.valueOf(AspectRatio, "com.eteks.sweethome3d.model.AspectRatio", videoAspectRatio));
            });
        }
        const videoQuality: number | null = this.parseOptionalInteger(attributes, "videoQuality");
        if (videoQuality != null) {
            environment.setVideoQuality(videoQuality);
        }
        const videoSpeed: number | null = this.parseOptionalFloat(attributes, "videoSpeed");
        if (videoSpeed != null) {
            environment.setVideoSpeed(videoSpeed);
        }
        const videoFrameRate: number | null = this.parseOptionalInteger(attributes, "videoFrameRate");
        if (videoFrameRate != null) {
            environment.setVideoFrameRate(videoFrameRate);
        }
    }

    /**
     * Returns a new {@link HomePrint} instance initialized from the given <code>attributes</code>.
     * @param {Map} attributes
     * @return {HomePrint}
     */
    protected createPrint(attributes: Map<string, string>): HomePrint {
        let paperOrientation: HomePrint.PaperOrientation = HomePrint.PaperOrientation.PORTRAIT;
        HomeXMLHandler.ignoreIllegalArgument(() => {
            if (HomeXMLHandler.get(attributes, "paperOrientation") == null) {
                throw new SAXException("Missing paperOrientation attribute");
            }
            paperOrientation = Enum.valueOf(HomePrint.PaperOrientation, "com.eteks.sweethome3d.model.HomePrint.PaperOrientation", HomeXMLHandler.get(attributes, "paperOrientation"));
        });
        const homePrint: HomePrint = new HomePrint(paperOrientation, this.parseFloat(attributes, "paperWidth"), this.parseFloat(attributes, "paperHeight"),
            this.parseFloat(attributes, "paperTopMargin"), this.parseFloat(attributes, "paperLeftMargin"), this.parseFloat(attributes, "paperBottomMargin"),
            this.parseFloat(attributes, "paperRightMargin"), !("false" === HomeXMLHandler.get(attributes, "furniturePrinted")),
            !("false" === HomeXMLHandler.get(attributes, "planPrinted")), !("false" === HomeXMLHandler.get(attributes, "view3DPrinted")),
            this.parseOptionalFloat(attributes, "planScale"), HomeXMLHandler.get(attributes, "headerFormat"), HomeXMLHandler.get(attributes, "footerFormat"));
        return <HomePrint>this.resolveObject(homePrint, "print", attributes);
    }

    /**
     * Sets the attributes of the given <code>compass</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Compass} compass
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setCompassAttributes(compass: Compass, elementName: string, attributes: Map<string, string>) {
        this.setProperties(compass, elementName, attributes);
        compass.setX(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "x")));
        compass.setY(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "y")));
        compass.setDiameter(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "diameter")));
        const northDirection: number | null = this.parseOptionalFloat(attributes, "northDirection");
        if (northDirection != null) {
            compass.setNorthDirection(northDirection);
        }
        const longitude: number | null = this.parseOptionalFloat(attributes, "longitude");
        if (longitude != null) {
            compass.setLongitude(longitude);
        }
        const latitude: number | null = this.parseOptionalFloat(attributes, "latitude");
        if (latitude != null) {
            compass.setLatitude(latitude);
        }
        const timeZone: string | null = HomeXMLHandler.get(attributes, "timeZone");
        if (timeZone != null) {
            compass.setTimeZone(timeZone);
        }
        compass.setVisible(!("false" === HomeXMLHandler.get(attributes, "visible")));
    }

    /**
     * Returns a new {@link Camera} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {Camera}
     * @private
     */
    private createCamera(elementName: string, attributes: Map<string, string>): Camera {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const x: number = this.parseFloat(attributes, "x");
        const y: number = this.parseFloat(attributes, "y");
        const z: number = this.parseFloat(attributes, "z");
        const yaw: number = this.parseFloat(attributes, "yaw");
        const pitch: number = this.parseFloat(attributes, "pitch");
        const fieldOfView: number = this.parseFloat(attributes, "fieldOfView");
        let camera: Camera;
        if ("observerCamera" === elementName) {
            camera = id != null ? new ObserverCamera(id, x, y, z, yaw, pitch, fieldOfView) : new ObserverCamera(x, y, z, yaw, pitch, fieldOfView);
        } else {
            camera = id != null ? new Camera(id, x, y, z, yaw, pitch, fieldOfView) : new Camera(x, y, z, yaw, pitch, fieldOfView);
        }
        return <Camera>this.resolveObject(camera, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>camera</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Camera} camera
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setCameraAttributes(camera: Camera, elementName: string, attributes: Map<string, string>) {
        this.setProperties(camera, elementName, attributes);
        if (camera instanceof ObserverCamera) {
            camera.setFixedSize("true" === HomeXMLHandler.get(attributes, "fixedSize"));
        }
        const lens: string | null = HomeXMLHandler.get(attributes, "lens");
        if (lens != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                camera.setLens(Enum.valueOf(Camera.Lens, "com.eteks.sweethome3d.model.Camera.Lens", lens));
            });
        }
        const time: string | null = HomeXMLHandler.get(attributes, "time");
        if (time != null) {
            HomeXMLHandler.wrapNumberFormat("Invalid value for long attribute time", () => {
                camera.setTime(Long.parseLong(time));
            });
        }
        camera.setName(HomeXMLHandler.get(attributes, "name"));
        camera.setRenderer(HomeXMLHandler.get(attributes, "renderer"));
    }

    /**
     * Returns a new {@link Level} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {Level}
     * @private
     */
    private createLevel(elementName: string, attributes: Map<string, string>): Level {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const name: string | null = HomeXMLHandler.get(attributes, "name");
        const elevation: number = this.parseFloat(attributes, "elevation");
        const floorThickness: number = this.parseFloat(attributes, "floorThickness");
        const height: number = this.parseFloat(attributes, "height");
        const level: Level = id != null ? new Level(id, name, elevation, floorThickness, height) : new Level(name, elevation, floorThickness, height);
        return <Level>this.resolveObject(level, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>level</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Level} level
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setLevelAttributes(level: Level, elementName: string, attributes: Map<string, string>) {
        this.setProperties(level, elementName, attributes);
        level.setBackgroundImage(this.backgroundImage);
        const elevationIndex: number | null = this.parseOptionalInteger(attributes, "elevationIndex");
        if (elevationIndex != null) {
            level.setElevationIndex(elevationIndex);
        }
        level.setVisible(!("false" === HomeXMLHandler.get(attributes, "visible")));
        level.setViewable(!("false" === HomeXMLHandler.get(attributes, "viewable")));
    }

    /**
     * Returns a new {@link HomePieceOfFurniture} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {HomePieceOfFurniture}
     * @private
     */
    private createPieceOfFurniture(elementName: string, attributes: Map<string, string>): HomePieceOfFurniture {
        const get = (attribute: string): string | null => HomeXMLHandler.get(attributes, attribute);
        const id: string | null = get("id");
        const catalogId: string | null = get("catalogId");
        const tagsAttribute = get("tags");
        const tags: string[] | null = tagsAttribute != null ? JavaString.split(tagsAttribute, " ") : null;
        const elevation: number = get("elevation") != null ? this.parseFloat(attributes, "elevation") : 0;
        const dropOnTopElevation: number = get("dropOnTopElevation") != null ? this.parseFloat(attributes, "dropOnTopElevation") : 1;
        let modelRotation: number[][] | null = null;
        const modelRotationAttribute = get("modelRotation");
        if (modelRotationAttribute != null) {
            const values: string[] = JavaString.split(modelRotationAttribute, " ", 9);
            if (values.length < 9) {
                throw new SAXException("Missing values for attribute modelRotation");
            }
            // HXH:1214-1227: the NumberFormatException of the nine parses becomes a SAXException (defect 256)
            modelRotation = HomeXMLHandler.wrapNumberFormat("Invalid value for attribute modelRotation", () => [
                [Float.parseFloat(values[0]), Float.parseFloat(values[1]), Float.parseFloat(values[2])],
                [Float.parseFloat(values[3]), Float.parseFloat(values[4]), Float.parseFloat(values[5])],
                [Float.parseFloat(values[6]), Float.parseFloat(values[7]), Float.parseFloat(values[8])]]);
        }
        const name: string | null = get("name");
        const description: string | null = get("description");
        const information: string | null = get("information");
        const license: string | null = get("license");
        const creationDate: number | null = this.parseOptionalLong(attributes, "creationDate");
        const grade: number | null = this.parseOptionalFloat(attributes, "grade");
        const icon: Content | null = this.parseContent(elementName, attributes, "icon");
        const planIcon: Content | null = this.parseContent(elementName, attributes, "planIcon");
        const model: Content | null = this.parseContent(elementName, attributes, "model");
        const width: number = this.parseFloat(attributes, "width");
        const depth: number = this.parseFloat(attributes, "depth");
        const height: number = this.parseFloat(attributes, "height");
        const movable: boolean = !("false" === get("movable"));
        let modelFlags: number | null = this.parseOptionalInteger(attributes, "modelFlags");
        if (modelFlags == null) {
            modelFlags = "true" === get("backFaceShown") ? PieceOfFurniture.SHOW_BACK_FACE : 0;
        }
        const modelSize: number | null = this.parseOptionalLong(attributes, "modelSize");
        const creator: string | null = get("creator");
        const resizable: boolean = !("false" === get("resizable"));
        const deformable: boolean = !("false" === get("deformable"));
        const texturable: boolean = !("false" === get("texturable"));
        const price: Big | null = this.parseOptionalDecimal(attributes, "price");
        const valueAddedTaxPercentage: Big | null = this.parseOptionalDecimal(attributes, "valueAddedTaxPercentage");
        const currency: string | null = get("currency");
        let piece: HomePieceOfFurniture;
        // Replace old HomePieceOfFurniture instances with doorOrWindow attribute set to true by HomeDoorOrWindow instances
        if (("doorOrWindow" === elementName) || ("true" === get("doorOrWindow"))) {
            const wallThickness: number = get("wallThickness") != null ? this.parseFloat(attributes, "wallThickness") : 1;
            const wallDistance: number = get("wallDistance") != null ? this.parseFloat(attributes, "wallDistance") : 0;
            let cutOutShape: string | null = get("cutOutShape");
            if (cutOutShape == null && !("doorOrWindow" === elementName)) {
                // Set default cut out shape set on old HomePieceOfFurniture instances with doorOrWindow attribute set to true
                cutOutShape = PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE;
            }
            const wallCutOutOnBothSides: boolean = "true" === get("wallCutOutOnBothSides");
            const widthDepthDeformable: boolean = !("false" === get("widthDepthDeformable"));
            const catalogDoorOrWindow: CatalogDoorOrWindow = new CatalogDoorOrWindow(catalogId, name, description, information, license, tags,
                creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, cutOutShape, wallThickness,
                wallDistance, wallCutOutOnBothSides, widthDepthDeformable, this.sashes.slice(0), modelRotation, modelFlags, modelSize, creator,
                resizable, deformable, texturable, price, valueAddedTaxPercentage, currency, null, null);
            piece = id != null ? new HomeDoorOrWindow(id, catalogDoorOrWindow) : new HomeDoorOrWindow(catalogDoorOrWindow);
        } else {
            const staircaseCutOutShape: string | null = get("staircaseCutOutShape");
            const horizontallyRotatable: boolean = !("false" === get("horizontallyRotatable"));
            if ("light" === elementName) {
                const catalogLight: CatalogLight = new CatalogLight(catalogId, name, description, information, license, tags, creationDate, grade,
                    icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, this.lightSources.slice(0),
                    this.lightSourceMaterialNames.slice(0), staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable,
                    deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomeLight(id, catalogLight) : new HomeLight(catalogLight);
            } else if ("shelfUnit" === elementName) {
                const shelfElevations: number[] = this.shelfElevations.slice(0);
                const catalogShelfUnit: CatalogShelfUnit = new CatalogShelfUnit(catalogId, name, description, information, license, tags,
                    creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, shelfElevations,
                    this.shelfBoxes.slice(0), movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable,
                    texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomeShelfUnit(id, catalogShelfUnit) : new HomeShelfUnit(catalogShelfUnit);
            } else {
                const catalogPiece: CatalogPieceOfFurniture = new CatalogPieceOfFurniture(catalogId, name, description, information, license,
                    tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable,
                    staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable,
                    price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomePieceOfFurniture(id, catalogPiece) : new HomePieceOfFurniture(catalogPiece);
            }
        }
        return <HomePieceOfFurniture>this.resolveObject(piece, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeFurnitureGroup} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomeFurnitureGroup}
     * @private
     */
    private createFurnitureGroup(elementName: string, attributes: Map<string, string>, furniture: HomePieceOfFurniture[]): HomeFurnitureGroup {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const angle: number = HomeXMLHandler.get(attributes, "angle") != null ? this.parseFloat(attributes, "angle") : 0;
        const modelMirrored: boolean = "true" === HomeXMLHandler.get(attributes, "modelMirrored");
        const name: string | null = HomeXMLHandler.get(attributes, "name");
        const furnitureGroup: HomeFurnitureGroup = id != null
            ? new HomeFurnitureGroup(id, furniture, angle, modelMirrored, name)
            : new HomeFurnitureGroup(furniture, angle, modelMirrored, name);
        return <HomeFurnitureGroup>this.resolveObject(furnitureGroup, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>piece</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {HomePieceOfFurniture} piece
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setPieceOfFurnitureAttributes(piece: HomePieceOfFurniture, elementName: string, attributes: Map<string, string>) {
        this.setProperties(piece, elementName, attributes);
        piece.setNameStyle(HomeXMLHandler.get(HomeXMLHandler.peek(this.textStyles), "nameStyle"));
        piece.setNameVisible("true" === HomeXMLHandler.get(attributes, "nameVisible"));
        const nameAngle: number | null = this.parseOptionalFloat(attributes, "nameAngle");
        if (nameAngle != null) {
            piece.setNameAngle(nameAngle);
        }
        const nameXOffset: number | null = this.parseOptionalFloat(attributes, "nameXOffset");
        if (nameXOffset != null) {
            piece.setNameXOffset(nameXOffset);
        }
        const nameYOffset: number | null = this.parseOptionalFloat(attributes, "nameYOffset");
        if (nameYOffset != null) {
            piece.setNameYOffset(nameYOffset);
        }
        piece.setVisible(!("false" === HomeXMLHandler.get(attributes, "visible")));
        if (!(piece instanceof HomeFurnitureGroup)) {
            // Location is computed for HomeFurnitureGroup instances during their creation
            const x: number | null = this.parseOptionalFloat(attributes, "x");
            if (x != null) {
                piece.setX(x);
            }
            const y: number | null = this.parseOptionalFloat(attributes, "y");
            if (y != null) {
                piece.setY(y);
            }
            // Angle is already set for HomeFurnitureGroup instances during creation
            const angle: number | null = this.parseOptionalFloat(attributes, "angle");
            if (angle != null) {
                piece.setAngle(angle);
            }
            if (piece.isHorizontallyRotatable()) {
                const pitch: number | null = this.parseOptionalFloat(attributes, "pitch");
                if (pitch != null) {
                    piece.setPitch(pitch);
                }
                const roll: number | null = this.parseOptionalFloat(attributes, "roll");
                if (roll != null) {
                    piece.setRoll(roll);
                }
            }
            const widthInPlan: number | null = this.parseOptionalFloat(attributes, "widthInPlan");
            if (widthInPlan != null) {
                piece.setWidthInPlan(widthInPlan);
            }
            const depthInPlan: number | null = this.parseOptionalFloat(attributes, "depthInPlan");
            if (depthInPlan != null) {
                piece.setDepthInPlan(depthInPlan);
            }
            const heightInPlan: number | null = this.parseOptionalFloat(attributes, "heightInPlan");
            if (heightInPlan != null) {
                piece.setHeightInPlan(heightInPlan);
            }
            if (this.homeOf("getVersion()").getVersion() < 5500 || ("false" === HomeXMLHandler.get(attributes, "modelCenteredAtOrigin"))) {
                // Set value to false only if model rotation matrix is defined
                piece.setModelCenteredAtOrigin(HomeXMLHandler.get(attributes, "modelRotation") == null);
            }
            if (piece.isResizable()) {
                // Attribute already set for HomeFurnitureGroup instances during creation
                piece.setModelMirrored("true" === HomeXMLHandler.get(attributes, "modelMirrored"));
            }
            if (piece.isTexturable()) {
                // Attributes ignored in HomeFurnitureGroup instances
                if (this.materials.length > 0) {
                    piece.setModelMaterials(this.materials.slice(0));
                }
                const color: number | null = this.parseOptionalColor(attributes, "color");
                if (color != null) {
                    piece.setColor(color);
                }
                const texture: HomeTexture | null = HomeXMLHandler.get(this.textures, HomeXMLHandler.UNIQUE_ATTRIBUTE);
                if (texture != null) {
                    piece.setTexture(texture);
                }
                const shininess: number | null = this.parseOptionalFloat(attributes, "shininess");
                if (shininess != null) {
                    piece.setShininess(shininess);
                }
            }
            if (piece.isDeformable()) {
                if (this.transformations.length > 0) {
                    piece.setModelTransformations(this.transformations.slice(0));
                }
            }
            if (piece instanceof HomeLight && HomeXMLHandler.get(attributes, "power") != null) {
                piece.setPower(this.parseFloat(attributes, "power"));
            } else if (piece instanceof HomeDoorOrWindow && ("doorOrWindow" === elementName)) {
                const doorOrWindow: HomeDoorOrWindow = piece;
                doorOrWindow.setBoundToWall(!("false" === HomeXMLHandler.get(attributes, "boundToWall")));
                const wallWidth: number | null = this.parseOptionalFloat(attributes, "wallWidth");
                if (wallWidth != null) {
                    doorOrWindow.setWallWidth(wallWidth);
                }
                const wallLeft: number | null = this.parseOptionalFloat(attributes, "wallLeft");
                if (wallLeft != null) {
                    doorOrWindow.setWallLeft(wallLeft);
                }
                const wallHeight: number | null = this.parseOptionalFloat(attributes, "wallHeight");
                if (wallHeight != null) {
                    doorOrWindow.setWallHeight(wallHeight);
                }
                const wallTop: number | null = this.parseOptionalFloat(attributes, "wallTop");
                if (wallTop != null) {
                    doorOrWindow.setWallTop(wallTop);
                }
            }
        } else {
            // Set group attributes that may exist but can't be set at instantiation time
            piece.setCatalogId(HomeXMLHandler.get(attributes, "catalogId"));
            piece.setDescription(HomeXMLHandler.get(attributes, "description"));
            piece.setInformation(HomeXMLHandler.get(attributes, "information"));
            piece.setLicense(HomeXMLHandler.get(attributes, "license"));
            piece.setCreator(HomeXMLHandler.get(attributes, "creator"));
        }
    }

    /**
     * Returns a new {@link Wall} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {Wall}
     * @private
     */
    private createWall(elementName: string, attributes: Map<string, string>): Wall {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const xStart: number = this.parseFloat(attributes, "xStart");
        const yStart: number = this.parseFloat(attributes, "yStart");
        const xEnd: number = this.parseFloat(attributes, "xEnd");
        const yEnd: number = this.parseFloat(attributes, "yEnd");
        const thickness: number = this.parseFloat(attributes, "thickness");
        const wall: Wall = id != null ? new Wall(id, xStart, yStart, xEnd, yEnd, thickness, 0) : new Wall(xStart, yStart, xEnd, yEnd, thickness, 0);
        return <Wall>this.resolveObject(wall, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>wall</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Wall} wall
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setWallAttributes(wall: Wall, elementName: string, attributes: Map<string, string>) {
        this.setProperties(wall, elementName, attributes);
        wall.setLeftSideBaseboard(this.leftSideBaseboard);
        wall.setRightSideBaseboard(this.rightSideBaseboard);
        wall.setHeight(this.parseOptionalFloat(attributes, "height"));
        wall.setHeightAtEnd(this.parseOptionalFloat(attributes, "heightAtEnd"));
        wall.setArcExtent(this.parseOptionalFloat(attributes, "arcExtent"));
        wall.setTopColor(this.parseOptionalColor(attributes, "topColor"));
        wall.setLeftSideColor(this.parseOptionalColor(attributes, "leftSideColor"));
        wall.setLeftSideTexture(HomeXMLHandler.get(this.textures, "leftSideTexture"));
        const leftSideShininess: number | null = this.parseOptionalFloat(attributes, "leftSideShininess");
        if (leftSideShininess != null) {
            wall.setLeftSideShininess(leftSideShininess);
        }
        wall.setRightSideColor(this.parseOptionalColor(attributes, "rightSideColor"));
        wall.setRightSideTexture(HomeXMLHandler.get(this.textures, "rightSideTexture"));
        const rightSideShininess: number | null = this.parseOptionalFloat(attributes, "rightSideShininess");
        if (rightSideShininess != null) {
            wall.setRightSideShininess(rightSideShininess);
        }
        const pattern: string | null = HomeXMLHandler.get(attributes, "pattern");
        if (pattern != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                const patternsCatalog = this.preferences.getPatternsCatalog();
                if (patternsCatalog == null) {
                    // HXH:1509 on preferences without a catalog (UserPreferences.js leaves it null until one is set)
                    throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.PatternsCatalog.getPattern(String)" because the return value of "com.eteks.sweethome3d.model.UserPreferences.getPatternsCatalog()" is null');
                }
                wall.setPattern(patternsCatalog.getPattern(pattern));
            });
        }
    }

    /**
     * Returns a new {@link Room} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @param {float[][]} points
     * @return {Room}
     * @private
     */
    private createRoom(elementName: string, attributes: Map<string, string>, points: number[][]): Room {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const room: Room = id != null ? new Room(id, points) : new Room(points);
        return <Room>this.resolveObject(room, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>room</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Room} room
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setRoomAttributes(room: Room, elementName: string, attributes: Map<string, string>) {
        this.setProperties(room, elementName, attributes);
        room.setNameStyle(HomeXMLHandler.get(HomeXMLHandler.peek(this.textStyles), "nameStyle"));
        room.setAreaStyle(HomeXMLHandler.get(HomeXMLHandler.peek(this.textStyles), "areaStyle"));
        room.setName(HomeXMLHandler.get(attributes, "name"));
        const nameAngle: number | null = this.parseOptionalFloat(attributes, "nameAngle");
        if (nameAngle != null) {
            room.setNameAngle(nameAngle);
        }
        const nameXOffset: number | null = this.parseOptionalFloat(attributes, "nameXOffset");
        if (nameXOffset != null) {
            room.setNameXOffset(nameXOffset);
        }
        const nameYOffset: number | null = this.parseOptionalFloat(attributes, "nameYOffset");
        if (nameYOffset != null) {
            room.setNameYOffset(nameYOffset);
        }
        room.setAreaVisible("true" === HomeXMLHandler.get(attributes, "areaVisible"));
        const areaAngle: number | null = this.parseOptionalFloat(attributes, "areaAngle");
        if (areaAngle != null) {
            room.setAreaAngle(areaAngle);
        }
        const areaXOffset: number | null = this.parseOptionalFloat(attributes, "areaXOffset");
        if (areaXOffset != null) {
            room.setAreaXOffset(areaXOffset);
        }
        const areaYOffset: number | null = this.parseOptionalFloat(attributes, "areaYOffset");
        if (areaYOffset != null) {
            room.setAreaYOffset(areaYOffset);
        }
        room.setFloorVisible(!("false" === HomeXMLHandler.get(attributes, "floorVisible")));
        room.setFloorColor(this.parseOptionalColor(attributes, "floorColor"));
        room.setFloorTexture(HomeXMLHandler.get(this.textures, "floorTexture"));
        const floorShininess: number | null = this.parseOptionalFloat(attributes, "floorShininess");
        if (floorShininess != null) {
            room.setFloorShininess(floorShininess);
        }
        room.setCeilingVisible(!("false" === HomeXMLHandler.get(attributes, "ceilingVisible")));
        room.setCeilingColor(this.parseOptionalColor(attributes, "ceilingColor"));
        room.setCeilingTexture(HomeXMLHandler.get(this.textures, "ceilingTexture"));
        const ceilingShininess: number | null = this.parseOptionalFloat(attributes, "ceilingShininess");
        if (ceilingShininess != null) {
            room.setCeilingShininess(ceilingShininess);
        }
        room.setCeilingFlat("true" === HomeXMLHandler.get(attributes, "ceilingFlat"));
    }

    /**
     * Returns a new {@link Polyline} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @param {float[][]} points
     * @return {Polyline}
     * @private
     */
    private createPolyline(elementName: string, attributes: Map<string, string>, points: number[][]): Polyline {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const polyline: Polyline = id != null ? new Polyline(id, points) : new Polyline(points);
        return <Polyline>this.resolveObject(polyline, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>polyline</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Polyline} polyline
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setPolylineAttributes(polyline: Polyline, elementName: string, attributes: Map<string, string>) {
        this.setProperties(polyline, elementName, attributes);
        const thickness: number | null = this.parseOptionalFloat(attributes, "thickness");
        if (thickness != null) {
            polyline.setThickness(thickness);
        }
        const capStyle: string | null = HomeXMLHandler.get(attributes, "capStyle");
        if (capStyle != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setCapStyle(Enum.valueOf(Polyline.CapStyle, "com.eteks.sweethome3d.model.Polyline.CapStyle", capStyle));
            });
        }
        const joinStyle: string | null = HomeXMLHandler.get(attributes, "joinStyle");
        if (joinStyle != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setJoinStyle(Enum.valueOf(Polyline.JoinStyle, "com.eteks.sweethome3d.model.Polyline.JoinStyle", joinStyle));
            });
        }
        const dashStyle: string | null = HomeXMLHandler.get(attributes, "dashStyle");
        if (dashStyle != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setDashStyle(Enum.valueOf(Polyline.DashStyle, "com.eteks.sweethome3d.model.Polyline.DashStyle", dashStyle));
            });
        }
        const dashPattern: string | null = HomeXMLHandler.get(attributes, "dashPattern");
        if (dashPattern != null) {
            // the NumberFormatException of the block becomes a SAXException, Float.parseFloat's (defect 257) or setDashPattern's (a
            // listener's, defect 249)
            HomeXMLHandler.wrapNumberFormat("Invalid value for dash pattern", () => {
                const values: string[] = JavaString.split(dashPattern, " ");
                const pattern: number[] = [];
                for (let i = 0; i < values.length; i++) {
                    pattern.push(Float.parseFloat(values[i]));
                }
                polyline.setDashPattern(pattern);
            });
        }
        const dashOffset: number | null = this.parseOptionalFloat(attributes, "dashOffset");
        if (dashOffset != null) {
            polyline.setDashOffset(dashOffset);
        }
        const startArrowStyle: string | null = HomeXMLHandler.get(attributes, "startArrowStyle");
        if (startArrowStyle != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setStartArrowStyle(Enum.valueOf(Polyline.ArrowStyle, "com.eteks.sweethome3d.model.Polyline.ArrowStyle", startArrowStyle));
            });
        }
        const endArrowStyle: string | null = HomeXMLHandler.get(attributes, "endArrowStyle");
        if (endArrowStyle != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setEndArrowStyle(Enum.valueOf(Polyline.ArrowStyle, "com.eteks.sweethome3d.model.Polyline.ArrowStyle", endArrowStyle));
            });
        }
        const elevation: number | null = this.parseOptionalFloat(attributes, "elevation");
        if (elevation != null) {
            polyline.setVisibleIn3D(true);
            polyline.setElevation(elevation);
        }
        const color: number | null = this.parseOptionalColor(attributes, "color");
        if (color != null) {
            polyline.setColor(color);
        }
        polyline.setClosedPath("true" === HomeXMLHandler.get(attributes, "closedPath"));
    }

    /**
     * Returns a new {@link DimensionLine} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {DimensionLine}
     * @private
     */
    private createDimensionLine(elementName: string, attributes: Map<string, string>): DimensionLine {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const xStart: number = this.parseFloat(attributes, "xStart");
        const yStart: number = this.parseFloat(attributes, "yStart");
        let optionalValue: number | null = this.parseOptionalFloat(attributes, "elevationStart");
        const elevationStart: number = optionalValue != null ? optionalValue : 0;
        const xEnd: number = this.parseFloat(attributes, "xEnd");
        const yEnd: number = this.parseFloat(attributes, "yEnd");
        optionalValue = this.parseOptionalFloat(attributes, "elevationEnd");
        const elevationEnd: number = optionalValue != null ? optionalValue : 0;
        const offset: number = this.parseFloat(attributes, "offset");
        const dimensionLine: DimensionLine = id != null
            ? new DimensionLine(id, xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset)
            : new DimensionLine(xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset);
        optionalValue = this.parseOptionalFloat(attributes, "endMarkSize");
        if (optionalValue != null) {
            dimensionLine.setEndMarkSize(optionalValue);
        }
        optionalValue = this.parseOptionalFloat(attributes, "pitch");
        if (optionalValue != null) {
            dimensionLine.setPitch(optionalValue);
        }
        const color: number | null = this.parseOptionalColor(attributes, "color");
        if (color != null) {
            dimensionLine.setColor(color);
        }
        dimensionLine.setVisibleIn3D("true" === HomeXMLHandler.get(attributes, "visibleIn3D"));
        return <DimensionLine>this.resolveObject(dimensionLine, elementName, attributes);
    }

    /**
     * Sets the attributes of the given dimension line.
     * If needed, this method should be called from {@link #endElement}.
     * @param {DimensionLine} dimensionLine
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setDimensionLineAttributes(dimensionLine: DimensionLine, elementName: string, attributes: Map<string, string>) {
        this.setProperties(dimensionLine, elementName, attributes);
        dimensionLine.setLengthStyle(HomeXMLHandler.get(HomeXMLHandler.peek(this.textStyles), "lengthStyle"));
    }

    /**
     * Returns a new {@link Label} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @param {string} text
     * @return {Label}
     * @private
     */
    private createLabel(elementName: string, attributes: Map<string, string>, text: string | null): Label {
        const id: string | null = HomeXMLHandler.get(attributes, "id");
        const x: number = this.parseFloat(attributes, "x");
        const y: number = this.parseFloat(attributes, "y");
        const label: Label = id != null ? new Label(id, text, x, y) : new Label(text, x, y);
        return <Label>this.resolveObject(label, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>label</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Label} label
     * @param {string} elementName
     * @param {Map} attributes
     */
    protected setLabelAttributes(label: Label, elementName: string, attributes: Map<string, string>) {
        this.setProperties(label, elementName, attributes);
        label.setStyle(HomeXMLHandler.get(HomeXMLHandler.peek(this.textStyles), HomeXMLHandler.UNIQUE_ATTRIBUTE));
        const angle: number | null = this.parseOptionalFloat(attributes, "angle");
        if (angle != null) {
            label.setAngle(angle);
        }
        const elevation: number | null = this.parseOptionalFloat(attributes, "elevation");
        if (elevation != null) {
            label.setElevation(elevation);
        }
        const pitch: number | null = this.parseOptionalFloat(attributes, "pitch");
        if (pitch != null) {
            label.setPitch(pitch);
        }
        label.setColor(this.parseOptionalColor(attributes, "color"));
        label.setOutlineColor(this.parseOptionalColor(attributes, "outlineColor"));
    }

    /**
     * Returns a new {@link Baseboard} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {Baseboard}
     * @private
     */
    private createBaseboard(elementName: string, attributes: Map<string, string>): Baseboard {
        const baseboard: Baseboard = Baseboard.getInstance(this.parseFloat(attributes, "thickness"), this.parseFloat(attributes, "height"),
            this.parseOptionalColor(attributes, "color"), HomeXMLHandler.get(this.textures, HomeXMLHandler.UNIQUE_ATTRIBUTE));
        return <Baseboard>this.resolveObject(baseboard, elementName, attributes);
    }

    /**
     * Returns a new {@link TextStyle} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {TextStyle}
     * @private
     */
    private createTextStyle(elementName: string, attributes: Map<string, string>): TextStyle {
        let alignment: TextStyle.Alignment = TextStyle.Alignment.CENTER;
        const alignmentString: string | null = HomeXMLHandler.get(attributes, "alignment");
        if (alignmentString != null) {
            HomeXMLHandler.ignoreIllegalArgument(() => {
                alignment = Enum.valueOf(TextStyle.Alignment, "com.eteks.sweethome3d.model.TextStyle.Alignment", alignmentString);
            });
        }
        const textStyle: TextStyle = new TextStyle(HomeXMLHandler.get(attributes, "fontName"), this.parseFloat(attributes, "fontSize"),
            "true" === HomeXMLHandler.get(attributes, "bold"), "true" === HomeXMLHandler.get(attributes, "italic"), alignment);
        return <TextStyle>this.resolveObject(textStyle, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeTexture} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {HomeTexture}
     * @private
     */
    private createTexture(elementName: string, attributes: Map<string, string>): HomeTexture {
        const get = (attribute: string): string | null => HomeXMLHandler.get(attributes, attribute);
        const catalogId: string | null = get("catalogId");
        const texture: HomeTexture = new HomeTexture(new CatalogTexture(catalogId, get("name"), this.parseContent(elementName, attributes, "image"),
                this.parseFloat(attributes, "width"), this.parseFloat(attributes, "height"), get("creator")),
            get("xOffset") != null ? this.parseFloat(attributes, "xOffset") : 0,
            get("yOffset") != null ? this.parseFloat(attributes, "yOffset") : 0,
            get("angle") != null ? this.parseFloat(attributes, "angle") : 0,
            get("scale") != null ? this.parseFloat(attributes, "scale") : 1,
            "true" === get("fittingArea"), !("false" === get("leftToRightOriented")));
        return <HomeTexture>this.resolveObject(texture, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeMaterial} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @return {HomeMaterial}
     * @private
     */
    private createMaterial(elementName: string, attributes: Map<string, string>): HomeMaterial {
        const material: HomeMaterial = new HomeMaterial(HomeXMLHandler.get(attributes, "name"), HomeXMLHandler.get(attributes, "key"),
            this.parseOptionalColor(attributes, "color"), this.materialTexture, this.parseOptionalFloat(attributes, "shininess"));
        return <HomeMaterial>this.resolveObject(material, elementName, attributes);
    }

    /**
     * Sets the properties of the given <code>object</code>.
     * @param {HomeObject} object
     * @param {string} elementName
     * @param {Map} attributes
     * @private
     */
    private setProperties(object: HomeObject, elementName: string, attributes: Map<string, string>) {
        HomeXMLHandler.peek(this.properties).forEach((value, name) => {
            object.setProperty(name, value);
        });
    }

    /**
     * Returns the color integer from a hexadecimal string.
     * @param {Map} attributes
     * @param {string} name
     * @return {number}
     * @private
     */
    private parseOptionalColor(attributes: Map<string, string>, name: string): number | null {
        const color: string | null = HomeXMLHandler.get(attributes, name);
        if (color != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for color attribute " + name, () => {
                // Need to use parseLong in case parsed number is bigger than 2^31
                return Long.parseLongToInt(color, 16);
            });
        } else {
            return null;
        }
    }

    private parseOptionalInteger(attributes: Map<string, string>, name: string): number | null {
        const value: string | null = HomeXMLHandler.get(attributes, name);
        if (value != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for integer attribute " + name, () => {
                return Integer.parseInt(value);
            });
        } else {
            return null;
        }
    }

    private parseOptionalLong(attributes: Map<string, string>, name: string): number | null {
        const value: string | null = HomeXMLHandler.get(attributes, name);
        if (value != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for long attribute " + name, () => {
                return Long.parseLong(value);
            });
        } else {
            return null;
        }
    }

    private parseOptionalDecimal(attributes: Map<string, string>, name: string): Big | null {
        const value: string | null = HomeXMLHandler.get(attributes, name);
        if (value != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for decimal attribute " + name, () => {
                return BigDecimal.parse(value);
            });
        } else {
            return null;
        }
    }

    /**
     * Returns the float Java's <code>Float.parseFloat</code> reads from the attribute, or <code>null</code> without it; a value that is
     * not a float throws <code>SAXException("Invalid value for float attribute " + name)</code> (HXH:1900-1911, defect 254).
     */
    private parseOptionalFloat(attributes: Map<string, string>, name: string): number | null {
        const value: string | null = HomeXMLHandler.get(attributes, name);
        if (value != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for float attribute " + name, () => Float.parseFloat(value));
        } else {
            return null;
        }
    }

    /**
     * Returns the float Java's <code>Float.parseFloat</code> reads from the attribute; a value that is not a float throws
     * <code>SAXException("Invalid value for float attribute " + name)</code>, a missing one <code>SAXException("Missing float attribute
     * " + name)</code> (HXH:1913-1924, defect 253).
     */
    private parseFloat(attributes: Map<string, string>, name: string): number {
        const value: string | null = HomeXMLHandler.get(attributes, name);
        if (value != null) {
            return HomeXMLHandler.wrapNumberFormat("Invalid value for float attribute " + name, () => Float.parseFloat(value));
        } else {
            throw new SAXException("Missing float attribute " + name);
        }
    }

    /**
     * Returns the content object matching the attribute named <code>attributeName</code> in the given element: the JS edition's
     * replacement (SweetHome3DJSweetAdapter.java:284-294 at bb90e71), an absolute URL (holding <code>://</code>) as it is, any other
     * name an entry of the home file <code>homeUrl</code>.
     * @param {string} elementName
     * @param {Map} attributes
     * @param {string} attributeName
     * @return {Object}
     */
    protected parseContent(elementName: string | null, attributes: Map<string, string>, attributeName: string): Content | null {
        const contentFile = attributes.get(attributeName);
        if (contentFile === undefined) {
            return null;
        } else if (contentFile.indexOf("://") >= 0) {
            return URLContent.fromURL(contentFile);
        } else {
            return new HomeURLContent("jar:" + this.homeUrl + "!/" + contentFile);
        }
    }

    /**
     * Returns the value of <code>key</code> in <code>map</code>, or null, as Java's <code>HashMap.get</code> (a null key included).
     * @private
     */
    private static get<K, V>(map: Map<K, V>, key: K): V | null {
        const value = map.get(key);
        return value === undefined ? null : value;
    }

    /**
     * Returns the top of <code>stack</code>, or throws Java's EmptyStackException when it is empty, as <code>Stack.peek</code>.
     * @private
     */
    private static peek<T>(stack: T[]): T {
        if (stack.length === 0) {
            throw new EmptyStackException();
        }
        return stack[stack.length - 1];
    }

    /**
     * Removes and returns the top of <code>stack</code>, or throws Java's EmptyStackException when it is empty, as <code>Stack.pop</code>
     * (defect 289).
     */
    private static pop<T>(stack: T[]): T {
        if (stack.length === 0) {
            throw new EmptyStackException();
        }
        const top = stack[stack.length - 1];
        stack.length--;
        return top;
    }

    /**
     * Returns the home read, whose <code>method</code> the Java calls on <code>this.home</code>: a null home throws the
     * NullPointerException of OpenJDK 21's message for that call (a home element not read yet, or another root element).
     */
    private homeOf(method: string): Home {
        if (this.home == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.model.Home.' + method + '" because "this.home" is null');
        }
        return this.home;
    }

    /**
     * Runs <code>action</code> and ignores the IllegalArgumentException it may throw, as the <code>catch (IllegalArgumentException
     * ex)</code> blocks of the Java around an enum's <code>valueOf</code> and a setter, a NumberFormatException included (a subclass
     * in Java, defect 250; the core's bridge is not an instance of the IllegalArgumentException bridge): any other exception goes on.
     * @private
     */
    private static ignoreIllegalArgument(action: () => void): void {
        try {
            action();
        } catch (ex) {
            if (!(ex instanceof IllegalArgumentException) && !(ex instanceof NumberFormatException)) {
                throw ex;
            }
        }
    }

    /**
     * Returns what <code>action</code> returns; a NumberFormatException it throws becomes <code>new SAXException(message, ex)</code>, as
     * the <code>try { ... } catch (NumberFormatException ex)</code> blocks of the Java: any other exception goes on (defects 247-249).
     * @private
     */
    private static wrapNumberFormat<T>(message: string, action: () => T): T {
        try {
            return action();
        } catch (ex) {
            if (ex instanceof NumberFormatException) {
                throw new SAXException(message, ex);
            }
            throw ex;
        }
    }

    /**
     * Returns a <code>Float</code> read by parseOptionalFloat where the Java passes it to a <code>float</code> parameter: a null one
     * throws the NullPointerException of Java's unboxing.
     * @private
     */
    private static floatValue(value: number | null): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Float.floatValue()" because the return value of "com.eteks.sweethome3d.io.HomeXMLHandler.parseOptionalFloat(java.util.Map, String)" is null');
        }
        return value;
    }

    /**
     * Returns an <code>Integer</code> read by parseOptionalColor where the Java passes it to an <code>int</code> parameter: a null one
     * throws the NullPointerException of Java's unboxing.
     * @private
     */
    private static intValue(value: number | null): number {
        if (value == null) {
            throw new TypeError('Cannot invoke "java.lang.Integer.intValue()" because the return value of "com.eteks.sweethome3d.io.HomeXMLHandler.parseOptionalColor(java.util.Map, String)" is null');
        }
        return value;
    }

    /**
     * Sets the home that will be updated by this handler.
     * If a subclass of this handler uses a root element different from <code>home</code>,
     * it should call this method from {@link #startElement} to store the
     * {@link Home} subclass instance read from the XML stream.
     * @param {Home} home
     */
    protected setHome(home: Home) {
        this.home = home;
        this.homeElementName = HomeXMLHandler.peek(this.elements);
    }

    /**
     * Returns the home read by this handler.
     * @return {Home}
     */
    public getHome(): Home | null {
        return this.home;
    }
}
HomeXMLHandler["__interfaces"] = ["org.xml.sax.ErrorHandler","org.xml.sax.DTDHandler","org.xml.sax.ContentHandler","org.xml.sax.EntityResolver"];


namespace HomeXMLHandler {
    /** A home with the 3D structure the JS edition's adapter reads from the <code>structure</code> attribute of the home element. */
    export type HomeWithStructure = Home & { structure?: Content | null };

    /**
     * Class storing the ID of the walls connected to a given wall.
     * @param {Wall} wall
     * @param {string} wallAtStartId
     * @param {string} wallAtEndId
     * @class
     */
    export class JoinedWall {
        public static readonly __class: string = "com.eteks.sweethome3d.io.HomeXMLHandler.JoinedWall";

        private readonly wall: Wall;

        private readonly wallAtStartId: string | null;

        private readonly wallAtEndId: string | null;

        public constructor(wall: Wall, wallAtStartId: string | null, wallAtEndId: string | null) {
            this.wall = wall;
            this.wallAtStartId = wallAtStartId;
            this.wallAtEndId = wallAtEndId;
        }

        public getWall(): Wall {
            return this.wall;
        }

        public getWallAtStartId(): string | null {
            return this.wallAtStartId;
        }

        public getWallAtEndId(): string | null {
            return this.wallAtEndId;
        }
    }

}

