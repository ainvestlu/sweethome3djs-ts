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
    /*private*/ preferences: any;

    /*private*/ home: Home;

    /*private*/ buffer: { str: string, toString: Function }

    /*private*/ elements: Array<string>;

    /*private*/ attributes: Array<any>;

    /*private*/ groupsFurniture: Array<Array<HomePieceOfFurniture>>;

    /*private*/ properties: Array<Map<string | null, string | Content | null>>;

    /*private*/ textStyles: Array<any>;

    /*private*/ levels: Map<string | null, Level>;

    /*private*/ joinedWalls: Map<string | null, HomeXMLHandler.JoinedWall>;

    /*private*/ homeElementName: string;

    /*private*/ labelText: string;

    /*private*/ leftSideBaseboard: Baseboard;

    /*private*/ rightSideBaseboard: Baseboard;

    /*private*/ homeBackgroundImage: BackgroundImage;

    /*private*/ backgroundImage: BackgroundImage;

    /*private*/ textures: any;

    /*private*/ materials: Array<HomeMaterial>;

    /*private*/ transformations: Array<Transformation>;

    /*private*/ materialTexture: HomeTexture;

    /*private*/ sashes: Array<Sash>;

    /*private*/ lightSources: Array<LightSource>;

    /*private*/ lightSourceMaterialNames: Array<string>;

    /*private*/ shelfBoxes: Array<BoxBounds>;

    /*private*/ shelfElevations: Array<number>;

    /*private*/ points: Array<number[]>;

    /*private*/ furnitureVisiblePropertyNames: Array<string>;

    /*private*/ printedLevelIds: Array<string>;

    static UNIQUE_ATTRIBUTE: string = "@&unique&@";

    public constructor(preferences?: any) {
        if (((preferences != null && preferences instanceof <any>UserPreferences) || preferences === null)) {
            let __args = arguments;
            super();
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.home === undefined) { this.home = null; } 
            if (this.homeElementName === undefined) { this.homeElementName = null; } 
            if (this.labelText === undefined) { this.labelText = null; } 
            if (this.leftSideBaseboard === undefined) { this.leftSideBaseboard = null; } 
            if (this.rightSideBaseboard === undefined) { this.rightSideBaseboard = null; } 
            if (this.homeBackgroundImage === undefined) { this.homeBackgroundImage = null; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.materialTexture === undefined) { this.materialTexture = null; } 
            this.buffer = { str: "", toString: function() { return this.str; } };
            this.elements = <any>([]);
            this.attributes = <any>([]);
            this.groupsFurniture = <any>([]);
            this.properties = <any>([]);
            this.textStyles = <any>([]);
            this.levels = new Map();
            this.joinedWalls = new Map();
            this.textures = <any>({});
            this.materials = <any>([]);
            this.transformations = <any>([]);
            this.sashes = <any>([]);
            this.lightSources = <any>([]);
            this.lightSourceMaterialNames = <any>([]);
            this.shelfBoxes = <any>([]);
            this.shelfElevations = <any>([]);
            this.points = <any>([]);
            this.furnitureVisiblePropertyNames = <any>([]);
            this.printedLevelIds = <any>([]);
            this.preferences = preferences != null ? preferences : new DefaultUserPreferences(false, null);
        } else if (preferences === undefined) {
            let __args = arguments;
            {
                let __args = arguments;
                let preferences: any = null;
                super();
                if (this.preferences === undefined) { this.preferences = null; } 
                if (this.home === undefined) { this.home = null; } 
                if (this.homeElementName === undefined) { this.homeElementName = null; } 
                if (this.labelText === undefined) { this.labelText = null; } 
                if (this.leftSideBaseboard === undefined) { this.leftSideBaseboard = null; } 
                if (this.rightSideBaseboard === undefined) { this.rightSideBaseboard = null; } 
                if (this.homeBackgroundImage === undefined) { this.homeBackgroundImage = null; } 
                if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
                if (this.materialTexture === undefined) { this.materialTexture = null; } 
                this.buffer = { str: "", toString: function() { return this.str; } };
                this.elements = <any>([]);
                this.attributes = <any>([]);
                this.groupsFurniture = <any>([]);
                this.properties = <any>([]);
                this.textStyles = <any>([]);
                this.levels = new Map();
                this.joinedWalls = new Map();
                this.textures = <any>({});
                this.materials = <any>([]);
                this.transformations = <any>([]);
                this.sashes = <any>([]);
                this.lightSources = <any>([]);
                this.lightSourceMaterialNames = <any>([]);
                this.shelfBoxes = <any>([]);
                this.shelfElevations = <any>([]);
                this.points = <any>([]);
                this.furnitureVisiblePropertyNames = <any>([]);
                this.printedLevelIds = <any>([]);
                this.preferences = preferences != null ? preferences : new DefaultUserPreferences(false, null);
            }
            if (this.preferences === undefined) { this.preferences = null; } 
            if (this.home === undefined) { this.home = null; } 
            if (this.homeElementName === undefined) { this.homeElementName = null; } 
            if (this.labelText === undefined) { this.labelText = null; } 
            if (this.leftSideBaseboard === undefined) { this.leftSideBaseboard = null; } 
            if (this.rightSideBaseboard === undefined) { this.rightSideBaseboard = null; } 
            if (this.homeBackgroundImage === undefined) { this.homeBackgroundImage = null; } 
            if (this.backgroundImage === undefined) { this.backgroundImage = null; } 
            if (this.materialTexture === undefined) { this.materialTexture = null; } 
            this.buffer = { str: "", toString: function() { return this.str; } };
            this.elements = <any>([]);
            this.attributes = <any>([]);
            this.groupsFurniture = <any>([]);
            this.properties = <any>([]);
            this.textStyles = <any>([]);
            this.levels = new Map();
            this.joinedWalls = new Map();
            this.textures = <any>({});
            this.materials = <any>([]);
            this.transformations = <any>([]);
            this.sashes = <any>([]);
            this.lightSources = <any>([]);
            this.lightSourceMaterialNames = <any>([]);
            this.shelfBoxes = <any>([]);
            this.shelfElevations = <any>([]);
            this.points = <any>([]);
            this.furnitureVisiblePropertyNames = <any>([]);
            this.printedLevelIds = <any>([]);
        } else throw new Error('invalid overload');
    }

    /**
     * 
     */
    public startDocument() {
        this.home = null;
        /* clear */(this.elements.length = 0);
        /* clear */(this.attributes.length = 0);
        /* clear */(this.groupsFurniture.length = 0);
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
        /* setLength */((sb, length) => sb.str = sb.str.substring(0, length))(this.buffer, 0);
        /* push */(this.elements.push(name)>0);
        const attributesMap: any = <any>({});
        for(let i: number = 0; i < attributes.getLength(); i++) {{
            /* put */(attributesMap[attributes.getQName(i)] = attributes.getValue(i).replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
        };}
        /* push */(this.attributes.push(attributesMap)>0);
        if (!("property" === name) && !("furnitureVisibleProperty" === name) && !("textStyle" === name)){
            /* push */(this.properties.push(new Map())>0);
            /* push */(this.textStyles.push({})>0);
        }
        if ("home" === name){
            this.setHome(this.createHome(name, attributesMap));
            /* clear */(this.furnitureVisiblePropertyNames.length = 0);
            this.homeBackgroundImage = null;
        } else if ("environment" === name){
            /* clear */(obj => { for (let member in obj) delete obj[member]; })(this.textures);
        } else if ("level" === name){
            this.backgroundImage = null;
        } else if (("pieceOfFurniture" === name) || ("doorOrWindow" === name) || ("light" === name) || ("shelfUnit" === name) || ("furnitureGroup" === name)){
            /* clear */(obj => { for (let member in obj) delete obj[member]; })(this.textures);
            /* clear */(this.materials.length = 0);
            /* clear */(this.transformations.length = 0);
            /* clear */(this.sashes.length = 0);
            /* clear */(this.lightSources.length = 0);
            /* clear */(this.lightSourceMaterialNames.length = 0);
            /* clear */(this.shelfBoxes.length = 0);
            /* clear */(this.shelfElevations.length = 0);
            if ("furnitureGroup" === name){
                /* push */(this.groupsFurniture.push([])>0);
            }
        } else if ("room" === name){
            /* clear */(obj => { for (let member in obj) delete obj[member]; })(this.textures);
            /* clear */(this.points.length = 0);
        } else if ("polyline" === name){
            /* clear */(this.points.length = 0);
        } else if ("label" === name){
            this.labelText = null;
        } else if ("wall" === name){
            /* clear */(obj => { for (let member in obj) delete obj[member]; })(this.textures);
            this.leftSideBaseboard = null;
            this.rightSideBaseboard = null;
        } else if ("baseboard" === name){
            /* remove */(map => { let deleted = this.textures[HomeXMLHandler.UNIQUE_ATTRIBUTE];delete this.textures[HomeXMLHandler.UNIQUE_ATTRIBUTE];return deleted;})(this.textures);
        } else if ("material" === name){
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
        /* append */(sb => { sb.str += (<any>ch).substr(start, length); return sb; })(this.buffer);
    }

    /**
     * 
     * @param {string} uri
     * @param {string} localName
     * @param {string} name
     */
    public endElement(uri: string, localName: string, name: string) {
        /* pop */this.elements.pop();
        const parent: string = /* isEmpty */(this.elements.length == 0) ? null : /* peek */(a => a.length==0 ? null : a[a.length-1])(this.elements);
        const attributesMap: any = /* pop */this.attributes.pop();
        if (this.homeElementName != null && (this.homeElementName === name)){
            this.setHomeAttributes(this.home, name, attributesMap);
        } else if ("furnitureVisibleProperty" === name){
            if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name") == null){
                throw new SAXException("Missing name attribute");
            }
            /* add */(this.furnitureVisiblePropertyNames.push(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name"))>0);
        } else if ("environment" === name){
            this.setEnvironmentAttributes(this.home.getEnvironment(), name, attributesMap);
        } else if ("compass" === name){
            this.setCompassAttributes(this.home.getCompass(), name, attributesMap);
        } else if ("print" === name){
            this.home.setPrint(this.createPrint(attributesMap));
        } else if (("printedLevel" === name) && ("print" === parent)){
            if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level") == null){
                throw new SAXException("Missing level attribute");
            }
            /* add */(this.printedLevelIds.push(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level"))>0);
        } else if ("level" === name){
            const level: Level = this.createLevel(name, attributesMap);
            this.setLevelAttributes(level, name, attributesMap);
            this.levels.set(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "id"), level);
            this.home.addLevel(level);
        } else if (("camera" === name) || ("observerCamera" === name)){
            const camera: Camera = this.createCamera(name, attributesMap);
            this.setCameraAttributes(camera, name, attributesMap);
            const attribute: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "attribute");
            if ("cameraPath" === attribute){
                const cameraPath: Array<Camera> = <any>(this.home.getEnvironment().getVideoCameraPath().slice(0));
                /* add */(cameraPath.push(camera)>0);
                this.home.getEnvironment().setVideoCameraPath(cameraPath);
            } else if ("topCamera" === attribute){
                const topCamera: Camera = this.home.getTopCamera();
                topCamera.setCamera(camera);
                topCamera.setTime(camera.getTime());
                topCamera.setLens(camera.getLens());
            } else if ("observerCamera" === attribute){
                const observerCamera: ObserverCamera = this.home.getObserverCamera();
                observerCamera.setCamera(camera);
                observerCamera.setTime(camera.getTime());
                observerCamera.setLens(camera.getLens());
                if (!(camera instanceof ObserverCamera)) {
                    throw ClassCastException.cannotCast((camera.constructor as HomeObject.JavaClass).__class, "com.eteks.sweethome3d.model.ObserverCamera");
                }
                observerCamera.setFixedSize(camera.isFixedSize());
            } else if ("storedCamera" === attribute){
                const storedCameras: Array<Camera> = <any>(this.home.getStoredCameras().slice(0));
                /* add */(storedCameras.push(camera)>0);
                this.home.setStoredCameras(storedCameras);
            }
        } else if (("pieceOfFurniture" === name) || ("doorOrWindow" === name) || ("light" === name) || ("shelfUnit" === name) || ("furnitureGroup" === name)){
            const piece: HomePieceOfFurniture = "furnitureGroup" === name ? this.createFurnitureGroup(name, attributesMap, /* pop */this.groupsFurniture.pop()) : this.createPieceOfFurniture(name, attributesMap);
            this.setPieceOfFurnitureAttributes(piece, name, attributesMap);
            if (this.homeElementName != null && (this.homeElementName === parent)){
                this.home.addPieceOfFurniture(piece);
                const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
                if (levelId != null){
                    piece.setLevel(HomeXMLHandler.get(this.levels, levelId));
                }
            } else if ("furnitureGroup" === parent){
                /* add */(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.groupsFurniture).push(piece)>0);
            }
        } else if ("wall" === name){
            const wall: Wall = this.createWall(name, attributesMap);
            this.joinedWalls.set(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "id"), new HomeXMLHandler.JoinedWall(wall, /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "wallAtStart"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "wallAtEnd")));
            this.setWallAttributes(wall, name, attributesMap);
            this.home.addWall(wall);
            const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
            if (levelId != null){
                wall.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("baseboard" === name){
            const baseboard: Baseboard = this.createBaseboard(name, attributesMap);
            if ("leftSideBaseboard" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "attribute")){
                this.leftSideBaseboard = baseboard;
            } else {
                this.rightSideBaseboard = baseboard;
            }
        } else if ("room" === name){
            const room: Room = this.createRoom(name, attributesMap, /* toArray */this.points.slice(0));
            this.setRoomAttributes(room, name, attributesMap);
            this.home.addRoom(room);
            const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
            if (levelId != null){
                room.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("polyline" === name){
            const polyline: Polyline = this.createPolyline(name, attributesMap, /* toArray */this.points.slice(0));
            this.setPolylineAttributes(polyline, name, attributesMap);
            this.home.addPolyline(polyline);
            const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
            if (levelId != null){
                polyline.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("dimensionLine" === name){
            const dimensionLine: DimensionLine = this.createDimensionLine(name, attributesMap);
            this.setDimensionLineAttributes(dimensionLine, name, attributesMap);
            this.home.addDimensionLine(dimensionLine);
            const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
            if (levelId != null){
                dimensionLine.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("label" === name){
            const label: Label = this.createLabel(name, attributesMap, this.labelText);
            this.setLabelAttributes(label, name, attributesMap);
            this.home.addLabel(label);
            const levelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "level");
            if (levelId != null){
                label.setLevel(HomeXMLHandler.get(this.levels, levelId));
            }
        } else if ("text" === name){
            this.labelText = this.getCharacters();
        } else if ("textStyle" === name){
            const attribute: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "attribute");
            /* put */(HomeXMLHandler.peek(this.textStyles)[attribute != null ? attribute : HomeXMLHandler.UNIQUE_ATTRIBUTE] = this.createTextStyle(name, attributesMap));
        } else if ("texture" === name){
            if ("material" === parent){
                this.materialTexture = this.createTexture(name, attributesMap);
            } else {
                const attribute: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "attribute");
                /* put */(this.textures[attribute != null ? attribute : HomeXMLHandler.UNIQUE_ATTRIBUTE] = this.createTexture(name, attributesMap));
            }
        } else if ("material" === name){
            /* add */(this.materials.push(this.createMaterial(name, attributesMap))>0);
        } else if ("transformation" === name){
            const matrixAttribute: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "matrix");
            if (matrixAttribute == null){
                throw new SAXException("Missing attribute matrix");
            } else {
                const values: string[] = JavaString.split(matrixAttribute, " ", 12);
                if (values.length < 12){
                    throw new SAXException("Missing values for attribute matrix");
                }
                try {
                    const matrix: number[][] = [[/* parseFloat */parseFloat(values[0]), /* parseFloat */parseFloat(values[1]), /* parseFloat */parseFloat(values[2]), /* parseFloat */parseFloat(values[3])], [/* parseFloat */parseFloat(values[4]), /* parseFloat */parseFloat(values[5]), /* parseFloat */parseFloat(values[6]), /* parseFloat */parseFloat(values[7])], [/* parseFloat */parseFloat(values[8]), /* parseFloat */parseFloat(values[9]), /* parseFloat */parseFloat(values[10]), /* parseFloat */parseFloat(values[11])]];
                    const transformation: Transformation = new Transformation(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name"), matrix);
                    /* add */(this.transformations.push(<Transformation>this.resolveObject(transformation, name, attributesMap))>0);
                } catch(ex) {
                    throw new SAXException("Invalid value for attribute matrix", ex);
                }
            }
        } else if ("point" === name){
            /* add */(this.points.push([this.parseFloat(attributesMap, "x"), this.parseFloat(attributesMap, "y")])>0);
        } else if ("sash" === name){
            const sash: Sash = new Sash(this.parseFloat(attributesMap, "xAxis"), this.parseFloat(attributesMap, "yAxis"), this.parseFloat(attributesMap, "width"), this.parseFloat(attributesMap, "startAngle"), this.parseFloat(attributesMap, "endAngle"));
            /* add */(this.sashes.push(<Sash>this.resolveObject(sash, name, attributesMap))>0);
        } else if ("lightSource" === name){
            const lightSource: LightSource = new LightSource(this.parseFloat(attributesMap, "x"), this.parseFloat(attributesMap, "y"), this.parseFloat(attributesMap, "z"), HomeXMLHandler.intValue(this.parseOptionalColor(attributesMap, "color")), this.parseOptionalFloat(attributesMap, "diameter"));
            /* add */(this.lightSources.push(<LightSource>this.resolveObject(lightSource, name, attributesMap))>0);
        } else if ("lightSourceMaterial" === name){
            /* add */(this.lightSourceMaterialNames.push(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name"))>0);
        } else if ("shelf" === name){
            if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "xLower") != null){
                /* add */(this.shelfBoxes.push(new BoxBounds(this.parseFloat(attributesMap, "xLower"), this.parseFloat(attributesMap, "yLower"), this.parseFloat(attributesMap, "zLower"), this.parseFloat(attributesMap, "xUpper"), this.parseFloat(attributesMap, "yUpper"), this.parseFloat(attributesMap, "zUpper")))>0);
            } else {
                /* add */(this.shelfElevations.push(this.parseFloat(attributesMap, "elevation"))>0);
            }
        } else if ("backgroundImage" === name){
            let backgroundImage: BackgroundImage = new BackgroundImage(this.parseContent(name, attributesMap, "image"), this.parseFloat(attributesMap, "scaleDistance"), this.parseFloat(attributesMap, "scaleDistanceXStart"), this.parseFloat(attributesMap, "scaleDistanceYStart"), this.parseFloat(attributesMap, "scaleDistanceXEnd"), this.parseFloat(attributesMap, "scaleDistanceYEnd"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "xOrigin") != null ? this.parseFloat(attributesMap, "xOrigin") : 0, /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "yOrigin") != null ? this.parseFloat(attributesMap, "yOrigin") : 0, !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "visible")));
            backgroundImage = <BackgroundImage>this.resolveObject(backgroundImage, name, attributesMap);
            if (this.homeElementName != null && (this.homeElementName === parent)){
                this.homeBackgroundImage = backgroundImage;
            } else {
                this.backgroundImage = backgroundImage;
            }
        } else if ("property" === name){
            if (this.homeElementName != null){
                if (/* Enum.name */ObjectProperty.Type[ObjectProperty.Type.CONTENT] === /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "type")){
                    HomeXMLHandler.peek(this.properties).set(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name"), this.parseContent(name, attributesMap, "value"));
                } else {
                    HomeXMLHandler.peek(this.properties).set(/* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "name"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributesMap, "value"));
                }
            }
        }
        if (!("property" === name) && !("furnitureVisibleProperty" === name) && !("textStyle" === name)){
            /* pop */this.properties.pop();
            /* pop */this.textStyles.pop();
        }
    }

    /**
     * Returns the trimmed string of last element value.
     * @return {string}
     * @private
     */
    getCharacters(): string {
        return this.buffer.str.replace(/&quot;/g, '\"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    }

    /**
     * 
     */
    public endDocument() {
        const printedLevels: Array<Level> = <any>([]);
        for(let index = 0; index < this.printedLevelIds.length; index++) {
            let levelId = this.printedLevelIds[index];
            {
                {
                    let array = this.home.getLevels();
                    for(let index1 = 0; index1 < array.length; index1++) {
                        let level = array[index1];
                        {
                            if (levelId === level.getId()){
                                /* add */(printedLevels.push(level)>0);
                                break;
                            }
                        }
                    }
                }
            }
        }
        const print: HomePrint = this.home.getPrint();
        if (print != null && !/* isEmpty */(printedLevels.length == 0) && (<any>print.constructor) === HomePrint){
            this.home.setPrint(new HomePrint(print.getPaperOrientation(), print.getPaperWidth(), print.getPaperHeight(), print.getPaperTopMargin(), print.getPaperLeftMargin(), print.getPaperBottomMargin(), print.getPaperRightMargin(), print.isFurniturePrinted(), print.isPlanPrinted(), printedLevels, print.isView3DPrinted(), print.getPlanScale(), print.getHeaderFormat(), print.getFooterFormat()));
        }
        {
            let array: Array<HomeXMLHandler.JoinedWall> = [];
            this.joinedWalls.forEach((joinedWall) => array.push(joinedWall));
            for(let index = 0; index < array.length; index++) {
                let joinedWall = array[index];
                {
                    const wall: Wall = joinedWall.getWall();
                    if (joinedWall.getWallAtStartId() != null && !(joinedWall.getWallAtStartId() === wall.getId())){
                        const joinedWallAtStart: HomeXMLHandler.JoinedWall = HomeXMLHandler.get(this.joinedWalls, joinedWall.getWallAtStartId());
                        if (joinedWallAtStart != null){
                            wall.setWallAtStart(joinedWallAtStart.getWall());
                        }
                    }
                    if (joinedWall.getWallAtEndId() != null && !(joinedWall.getWallAtEndId() === wall.getId())){
                        const joinedWallAtEnd: HomeXMLHandler.JoinedWall = HomeXMLHandler.get(this.joinedWalls, joinedWall.getWallAtEndId());
                        if (joinedWallAtEnd != null){
                            wall.setWallAtEnd(joinedWallAtEnd.getWall());
                        }
                    }
                }
            }
        }
    }

    /**
     * Returns the object that will be stored in a home. This method is called for each home object created by this handler
     * after its instantiation and returns <code>elementObject</code>. It might be overridden to substitute an object
     * parsed from an XML element and its attributes for an other one of a different subclass if needed.
     * @param {Object} elementObject
     * @param {string} elementName
     * @param {Object} attributes
     * @return {Object}
     */
    resolveObject(elementObject: any, elementName: string, attributes: any): any {
        return elementObject;
    }

    /**
     * Returns a new {@link Home} instance initialized from the given <code>attributes</code>.
     * @return {Home} a home instance with its version set.
     * @param {string} elementName
     * @param {Object} attributes
     * @private
     */
    createHome(elementName: string, attributes: any): Home {
        let home: Home;
        if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "wallHeight") != null){
            home = new Home(this.parseFloat(attributes, "wallHeight"));
        } else {
            home = new Home();
        }
        const version: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "version");
        if (version != null){
            try {
                home.setVersion(Integer.parseInt(version));
            } catch(ex) {
                throw new SAXException("Invalid value for integer attribute version", ex);
            }
        }
        return <Home>this.resolveObject(home, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>home</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Home} home
     * @param {string} elementName
     * @param {Object} attributes
     */
    setHomeAttributes(home: Home, elementName: string, attributes: any) {
                {
            /* peek */(a => a.length==0 ? null : a[a.length-1])(this.properties).forEach((value, name) => {
                if (typeof value === 'string'){
                    home.setProperty(name, value);
                }
            });
        }
        if (/* size */(<number>this.furnitureVisiblePropertyNames.length) > 0){
            this.home.setFurnitureVisiblePropertyNames(this.furnitureVisiblePropertyNames);
        }
        this.home.setBackgroundImage(this.homeBackgroundImage);
        home.setName(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name"));
        const selectedLevelId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "selectedLevel");
        if (selectedLevelId != null){
            this.home.setSelectedLevel(HomeXMLHandler.get(this.levels, selectedLevelId));
        }
        if ("observerCamera" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "camera")){
            this.home.setCamera(this.home.getObserverCamera());
        }
        home.setBasePlanLocked("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "basePlanLocked"));
        const furnitureSortedPropertyName: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "furnitureSortedProperty");
        if (furnitureSortedPropertyName != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                home.setFurnitureSortedPropertyName(furnitureSortedPropertyName);
            });
        }
        home.setFurnitureDescendingSorted("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "furnitureDescendingSorted"));
                if (attributes['structure']) {           home['structure'] = this.parseContent(this.homeElementName, attributes, 'structure');         }
    }

    /**
     * Sets the attributes of the given <code>environment</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {HomeEnvironment} environment
     * @param {string} elementName
     * @param {Object} attributes
     * @private
     */
    setEnvironmentAttributes(environment: HomeEnvironment, elementName: string, attributes: any) {
        this.setProperties(environment, elementName, attributes);
        const groundColor: number = this.parseOptionalColor(attributes, "groundColor");
        if (groundColor != null){
            environment.setGroundColor(groundColor);
        }
        environment.setGroundTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "groundTexture"));
        environment.setBackgroundImageVisibleOnGround3D("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "backgroundImageVisibleOnGround3D"));
        const skyColor: number = this.parseOptionalColor(attributes, "skyColor");
        if (skyColor != null){
            environment.setSkyColor(skyColor);
        }
        environment.setSkyTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "skyTexture"));
        const lightColor: number = this.parseOptionalColor(attributes, "lightColor");
        if (lightColor != null){
            environment.setLightColor(lightColor);
        }
        const wallsAlpha: number = this.parseOptionalFloat(attributes, "wallsAlpha");
        if (wallsAlpha != null){
            environment.setWallsAlpha(wallsAlpha);
        }
        environment.setAllLevelsVisible("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "allLevelsVisible"));
        environment.setObserverCameraElevationAdjusted(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "observerCameraElevationAdjusted")));
        const ceillingLightColor: number = this.parseOptionalColor(attributes, "ceillingLightColor");
        if (ceillingLightColor != null){
            environment.setCeillingLightColor(ceillingLightColor);
        }
        const drawingMode: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "drawingMode");
        if (drawingMode != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setDrawingMode(Enum.valueOf(HomeEnvironment.DrawingMode, "com.eteks.sweethome3d.model.HomeEnvironment.DrawingMode", drawingMode));
            });
        }
        const subpartSizeUnderLight: number = this.parseOptionalFloat(attributes, "subpartSizeUnderLight");
        if (subpartSizeUnderLight != null){
            environment.setSubpartSizeUnderLight(subpartSizeUnderLight);
        }
        const photoWidth: number = this.parseOptionalInteger(attributes, "photoWidth");
        if (photoWidth != null){
            environment.setPhotoWidth(photoWidth);
        }
        const photoHeight: number = this.parseOptionalInteger(attributes, "photoHeight");
        if (photoHeight != null){
            environment.setPhotoHeight(photoHeight);
        }
        const photoAspectRatio: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "photoAspectRatio");
        if (photoAspectRatio != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setPhotoAspectRatio(Enum.valueOf(AspectRatio, "com.eteks.sweethome3d.model.AspectRatio", photoAspectRatio));
            });
        }
        const photoQuality: number = this.parseOptionalInteger(attributes, "photoQuality");
        if (photoQuality != null){
            environment.setPhotoQuality(photoQuality);
        }
        const videoWidth: number = this.parseOptionalInteger(attributes, "videoWidth");
        if (videoWidth != null){
            environment.setVideoWidth(videoWidth);
        }
        const videoAspectRatio: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "videoAspectRatio");
        if (videoAspectRatio != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                environment.setVideoAspectRatio(Enum.valueOf(AspectRatio, "com.eteks.sweethome3d.model.AspectRatio", videoAspectRatio));
            });
        }
        const videoQuality: number = this.parseOptionalInteger(attributes, "videoQuality");
        if (videoQuality != null){
            environment.setVideoQuality(videoQuality);
        }
        const videoSpeed: number = this.parseOptionalFloat(attributes, "videoSpeed");
        if (videoSpeed != null){
            environment.setVideoSpeed(videoSpeed);
        }
        const videoFrameRate: number = this.parseOptionalInteger(attributes, "videoFrameRate");
        if (videoFrameRate != null){
            environment.setVideoFrameRate(videoFrameRate);
        }
    }

    /**
     * Returns a new {@link HomePrint} instance initialized from the given <code>attributes</code>.
     * @param {Object} attributes
     * @return {HomePrint}
     */
    createPrint(attributes: any): HomePrint {
        let paperOrientation: HomePrint.PaperOrientation = HomePrint.PaperOrientation.PORTRAIT;
        HomeXMLHandler.ignoreIllegalArgument(() => {
            if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "paperOrientation") == null){
                throw new SAXException("Missing paperOrientation attribute");
            }
            paperOrientation = Enum.valueOf(HomePrint.PaperOrientation, "com.eteks.sweethome3d.model.HomePrint.PaperOrientation", /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "paperOrientation"));
        });
        const homePrint: HomePrint = new HomePrint(paperOrientation, this.parseFloat(attributes, "paperWidth"), this.parseFloat(attributes, "paperHeight"), this.parseFloat(attributes, "paperTopMargin"), this.parseFloat(attributes, "paperLeftMargin"), this.parseFloat(attributes, "paperBottomMargin"), this.parseFloat(attributes, "paperRightMargin"), !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "furniturePrinted")), !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "planPrinted")), !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "view3DPrinted")), this.parseOptionalFloat(attributes, "planScale"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "headerFormat"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "footerFormat"));
        return <HomePrint>this.resolveObject(homePrint, "print", attributes);
    }

    /**
     * Sets the attributes of the given <code>compass</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Compass} compass
     * @param {string} elementName
     * @param {Object} attributes
     */
    setCompassAttributes(compass: Compass, elementName: string, attributes: any) {
        this.setProperties(compass, elementName, attributes);
        compass.setX(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "x")));
        compass.setY(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "y")));
        compass.setDiameter(HomeXMLHandler.floatValue(this.parseOptionalFloat(attributes, "diameter")));
        const northDirection: number = this.parseOptionalFloat(attributes, "northDirection");
        if (northDirection != null){
            compass.setNorthDirection(northDirection);
        }
        const longitude: number = this.parseOptionalFloat(attributes, "longitude");
        if (longitude != null){
            compass.setLongitude(longitude);
        }
        const latitude: number = this.parseOptionalFloat(attributes, "latitude");
        if (latitude != null){
            compass.setLatitude(latitude);
        }
        const timeZone: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "timeZone");
        if (timeZone != null){
            compass.setTimeZone(timeZone);
        }
        compass.setVisible(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "visible")));
    }

    /**
     * Returns a new {@link Camera} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {Camera}
     * @private
     */
    createCamera(elementName: string, attributes: any): Camera {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const x: number = this.parseFloat(attributes, "x");
        const y: number = this.parseFloat(attributes, "y");
        const z: number = this.parseFloat(attributes, "z");
        const yaw: number = this.parseFloat(attributes, "yaw");
        const pitch: number = this.parseFloat(attributes, "pitch");
        const fieldOfView: number = this.parseFloat(attributes, "fieldOfView");
        let camera: Camera;
        if ("observerCamera" === elementName){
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
     * @param {Object} attributes
     */
    setCameraAttributes(camera: Camera, elementName: string, attributes: any) {
        this.setProperties(camera, elementName, attributes);
        if (camera != null && camera instanceof <any>ObserverCamera){
            (<ObserverCamera>camera).setFixedSize("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "fixedSize"));
        }
        const lens: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "lens");
        if (lens != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                camera.setLens(Enum.valueOf(Camera.Lens, "com.eteks.sweethome3d.model.Camera.Lens", lens));
            });
        }
        const time: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "time");
        if (time != null){
            try {
                camera.setTime(Long.parseLong(time));
            } catch(ex) {
                throw new SAXException("Invalid value for long attribute time", ex);
            }
        }
        camera.setName(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name"));
        camera.setRenderer(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "renderer"));
    }

    /**
     * Returns a new {@link Level} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {Level}
     * @private
     */
    createLevel(elementName: string, attributes: any): Level {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const name: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name");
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
     * @param {Object} attributes
     */
    setLevelAttributes(level: Level, elementName: string, attributes: any) {
        this.setProperties(level, elementName, attributes);
        level.setBackgroundImage(this.backgroundImage);
        const elevationIndex: number = this.parseOptionalInteger(attributes, "elevationIndex");
        if (elevationIndex != null){
            level.setElevationIndex(elevationIndex);
        }
        level.setVisible(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "visible")));
        level.setViewable(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "viewable")));
    }

    /**
     * Returns a new {@link HomePieceOfFurniture} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {HomePieceOfFurniture}
     * @private
     */
    createPieceOfFurniture(elementName: string, attributes: any): HomePieceOfFurniture {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const catalogId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "catalogId");
        const tags: string[] = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "tags") != null ? JavaString.split(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "tags"), " ") : null;
        const elevation: number = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "elevation") != null ? this.parseFloat(attributes, "elevation") : 0;
        const dropOnTopElevation: number = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "dropOnTopElevation") != null ? this.parseFloat(attributes, "dropOnTopElevation") : 1;
        let modelRotation: number[][] = null;
        if (/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelRotation") != null){
            const values: string[] = JavaString.split(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelRotation"), " ", 9);
            if (values.length < 9){
                throw new SAXException("Missing values for attribute modelRotation");
            }
            try {
                modelRotation = [[/* parseFloat */parseFloat(values[0]), /* parseFloat */parseFloat(values[1]), /* parseFloat */parseFloat(values[2])], [/* parseFloat */parseFloat(values[3]), /* parseFloat */parseFloat(values[4]), /* parseFloat */parseFloat(values[5])], [/* parseFloat */parseFloat(values[6]), /* parseFloat */parseFloat(values[7]), /* parseFloat */parseFloat(values[8])]];
            } catch(ex) {
                throw new SAXException("Invalid value for attribute modelRotation", ex);
            }
        }
        const name: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name");
        const description: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "description");
        const information: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "information");
        const license: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "license");
        const creationDate: number = this.parseOptionalLong(attributes, "creationDate");
        const grade: number = this.parseOptionalFloat(attributes, "grade");
        const icon: Content = this.parseContent(elementName, attributes, "icon");
        const planIcon: Content = this.parseContent(elementName, attributes, "planIcon");
        const model: Content = this.parseContent(elementName, attributes, "model");
        const width: number = this.parseFloat(attributes, "width");
        const depth: number = this.parseFloat(attributes, "depth");
        const height: number = this.parseFloat(attributes, "height");
        const movable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "movable"));
        let modelFlags: number = this.parseOptionalInteger(attributes, "modelFlags");
        if (modelFlags == null){
            modelFlags = "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "backFaceShown") ? PieceOfFurniture.SHOW_BACK_FACE : 0;
        }
        const modelSize: number = this.parseOptionalLong(attributes, "modelSize");
        const creator: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "creator");
        const resizable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "resizable"));
        const deformable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "deformable"));
        const texturable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "texturable"));
        const price: Big = this.parseOptionalDecimal(attributes, "price");
        const valueAddedTaxPercentage: Big = this.parseOptionalDecimal(attributes, "valueAddedTaxPercentage");
        const currency: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "currency");
        let piece: HomePieceOfFurniture;
        if (("doorOrWindow" === elementName) || ("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "doorOrWindow"))){
            const wallThickness: number = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "wallThickness") != null ? this.parseFloat(attributes, "wallThickness") : 1;
            const wallDistance: number = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "wallDistance") != null ? this.parseFloat(attributes, "wallDistance") : 0;
            let cutOutShape: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "cutOutShape");
            if (cutOutShape == null && !("doorOrWindow" === elementName)){
                cutOutShape = PieceOfFurniture.DEFAULT_CUT_OUT_SHAPE;
            }
            const wallCutOutOnBothSides: boolean = "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "wallCutOutOnBothSides");
            const widthDepthDeformable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "widthDepthDeformable"));
            const catalogDoorOrWindow: CatalogDoorOrWindow = new CatalogDoorOrWindow(catalogId, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, cutOutShape, wallThickness, wallDistance, wallCutOutOnBothSides, widthDepthDeformable, /* toArray */this.sashes.slice(0), modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, price, valueAddedTaxPercentage, currency, null, null);
            piece = id != null ? new HomeDoorOrWindow(id, catalogDoorOrWindow) : new HomeDoorOrWindow(catalogDoorOrWindow);
        } else {
            const staircaseCutOutShape: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "staircaseCutOutShape");
            const horizontallyRotatable: boolean = !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "horizontallyRotatable"));
            if ("light" === elementName){
                const catalogLight: CatalogLight = new CatalogLight(catalogId, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, /* toArray */this.lightSources.slice(0), /* toArray */this.lightSourceMaterialNames.slice(0), staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomeLight(id, catalogLight) : new HomeLight(catalogLight);
            } else if ("shelfUnit" === elementName){
                const shelfElevations: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(/* size */(<number>this.shelfElevations.length));
                for(let i: number = 0; i < shelfElevations.length; i++) {{
                    shelfElevations[i] = /* floatValue *//* get */this.shelfElevations[i];
                };}
                const catalogShelfUnit: CatalogShelfUnit = new CatalogShelfUnit(catalogId, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, shelfElevations, /* toArray */this.shelfBoxes.slice(0), movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomeShelfUnit(id, catalogShelfUnit) : new HomeShelfUnit(catalogShelfUnit);
            } else {
                const catalogPiece: CatalogPieceOfFurniture = new CatalogPieceOfFurniture(catalogId, name, description, information, license, tags, creationDate, grade, icon, planIcon, model, width, depth, height, elevation, dropOnTopElevation, movable, staircaseCutOutShape, modelRotation, modelFlags, modelSize, creator, resizable, deformable, texturable, horizontallyRotatable, price, valueAddedTaxPercentage, currency, null, null);
                piece = id != null ? new HomePieceOfFurniture(id, catalogPiece) : new HomePieceOfFurniture(catalogPiece);
            }
        }
        return <HomePieceOfFurniture>this.resolveObject(piece, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeFurnitureGroup} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @param {HomePieceOfFurniture[]} furniture
     * @return {HomeFurnitureGroup}
     * @private
     */
    createFurnitureGroup(elementName: string, attributes: any, furniture: Array<HomePieceOfFurniture>): HomeFurnitureGroup {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const angle: number = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "angle") != null ? this.parseFloat(attributes, "angle") : 0;
        const modelMirrored: boolean = "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelMirrored");
        const name: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name");
        const furnitureGroup: HomeFurnitureGroup = id != null ? new HomeFurnitureGroup(id, furniture, angle, modelMirrored, name) : new HomeFurnitureGroup(furniture, angle, modelMirrored, name);
        return <HomeFurnitureGroup>this.resolveObject(furnitureGroup, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>piece</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {HomePieceOfFurniture} piece
     * @param {string} elementName
     * @param {Object} attributes
     */
    setPieceOfFurnitureAttributes(piece: HomePieceOfFurniture, elementName: string, attributes: any) {
        this.setProperties(piece, elementName, attributes);
        piece.setNameStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.textStyles), "nameStyle"));
        piece.setNameVisible("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "nameVisible"));
        const nameAngle: number = this.parseOptionalFloat(attributes, "nameAngle");
        if (nameAngle != null){
            piece.setNameAngle(nameAngle);
        }
        const nameXOffset: number = this.parseOptionalFloat(attributes, "nameXOffset");
        if (nameXOffset != null){
            piece.setNameXOffset(nameXOffset);
        }
        const nameYOffset: number = this.parseOptionalFloat(attributes, "nameYOffset");
        if (nameYOffset != null){
            piece.setNameYOffset(nameYOffset);
        }
        piece.setVisible(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "visible")));
        if (!(piece != null && piece instanceof <any>HomeFurnitureGroup)){
            const x: number = this.parseOptionalFloat(attributes, "x");
            if (x != null){
                piece.setX(x);
            }
            const y: number = this.parseOptionalFloat(attributes, "y");
            if (y != null){
                piece.setY(y);
            }
            const angle: number = this.parseOptionalFloat(attributes, "angle");
            if (angle != null){
                piece.setAngle(angle);
            }
            if (piece.isHorizontallyRotatable()){
                const pitch: number = this.parseOptionalFloat(attributes, "pitch");
                if (pitch != null){
                    piece.setPitch(pitch);
                }
                const roll: number = this.parseOptionalFloat(attributes, "roll");
                if (roll != null){
                    piece.setRoll(roll);
                }
            }
            const widthInPlan: number = this.parseOptionalFloat(attributes, "widthInPlan");
            if (widthInPlan != null){
                piece.setWidthInPlan(widthInPlan);
            }
            const depthInPlan: number = this.parseOptionalFloat(attributes, "depthInPlan");
            if (depthInPlan != null){
                piece.setDepthInPlan(depthInPlan);
            }
            const heightInPlan: number = this.parseOptionalFloat(attributes, "heightInPlan");
            if (heightInPlan != null){
                piece.setHeightInPlan(heightInPlan);
            }
            if (this.home.getVersion() < 5500 || ("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelCenteredAtOrigin"))){
                piece.setModelCenteredAtOrigin(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelRotation") == null);
            }
            if (piece.isResizable()){
                piece.setModelMirrored("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "modelMirrored"));
            }
            if (piece.isTexturable()){
                if (/* size */(<number>this.materials.length) > 0){
                    piece.setModelMaterials(/* toArray */this.materials.slice(0));
                }
                const color: number = this.parseOptionalColor(attributes, "color");
                if (color != null){
                    piece.setColor(color);
                }
                const texture: HomeTexture = /* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, HomeXMLHandler.UNIQUE_ATTRIBUTE);
                if (texture != null){
                    piece.setTexture(texture);
                }
                const shininess: number = this.parseOptionalFloat(attributes, "shininess");
                if (shininess != null){
                    piece.setShininess(shininess);
                }
            }
            if (piece.isDeformable()){
                if (/* size */(<number>this.transformations.length) > 0){
                    piece.setModelTransformations(/* toArray */this.transformations.slice(0));
                }
            }
            if ((piece != null && piece instanceof <any>HomeLight) && /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "power") != null){
                (<HomeLight>piece).setPower(this.parseFloat(attributes, "power"));
            } else if ((piece != null && piece instanceof <any>HomeDoorOrWindow) && ("doorOrWindow" === elementName)){
                const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                doorOrWindow.setBoundToWall(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "boundToWall")));
                const wallWidth: number = this.parseOptionalFloat(attributes, "wallWidth");
                if (wallWidth != null){
                    doorOrWindow.setWallWidth(wallWidth);
                }
                const wallLeft: number = this.parseOptionalFloat(attributes, "wallLeft");
                if (wallLeft != null){
                    doorOrWindow.setWallLeft(wallLeft);
                }
                const wallHeight: number = this.parseOptionalFloat(attributes, "wallHeight");
                if (wallHeight != null){
                    doorOrWindow.setWallHeight(wallHeight);
                }
                const wallTop: number = this.parseOptionalFloat(attributes, "wallTop");
                if (wallTop != null){
                    doorOrWindow.setWallTop(wallTop);
                }
            }
        } else {
            piece.setCatalogId(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "catalogId"));
            piece.setDescription(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "description"));
            piece.setInformation(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "information"));
            piece.setLicense(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "license"));
            piece.setCreator(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "creator"));
        }
    }

    /**
     * Returns a new {@link Wall} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {Wall}
     * @private
     */
    createWall(elementName: string, attributes: any): Wall {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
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
     * @param {Object} attributes
     */
    setWallAttributes(wall: Wall, elementName: string, attributes: any) {
        this.setProperties(wall, elementName, attributes);
        wall.setLeftSideBaseboard(this.leftSideBaseboard);
        wall.setRightSideBaseboard(this.rightSideBaseboard);
        wall.setHeight(this.parseOptionalFloat(attributes, "height"));
        wall.setHeightAtEnd(this.parseOptionalFloat(attributes, "heightAtEnd"));
        wall.setArcExtent(this.parseOptionalFloat(attributes, "arcExtent"));
        wall.setTopColor(this.parseOptionalColor(attributes, "topColor"));
        wall.setLeftSideColor(this.parseOptionalColor(attributes, "leftSideColor"));
        wall.setLeftSideTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "leftSideTexture"));
        const leftSideShininess: number = this.parseOptionalFloat(attributes, "leftSideShininess");
        if (leftSideShininess != null){
            wall.setLeftSideShininess(leftSideShininess);
        }
        wall.setRightSideColor(this.parseOptionalColor(attributes, "rightSideColor"));
        wall.setRightSideTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "rightSideTexture"));
        const rightSideShininess: number = this.parseOptionalFloat(attributes, "rightSideShininess");
        if (rightSideShininess != null){
            wall.setRightSideShininess(rightSideShininess);
        }
        const pattern: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "pattern");
        if (pattern != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                wall.setPattern(this.preferences.getPatternsCatalog().getPattern(pattern));
            });
        }
    }

    /**
     * Returns a new {@link Room} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @param {float[][]} points
     * @return {Room}
     * @private
     */
    createRoom(elementName: string, attributes: any, points: number[][]): Room {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const room: Room = id != null ? new Room(id, points) : new Room(points);
        return <Room>this.resolveObject(room, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>room</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Room} room
     * @param {string} elementName
     * @param {Object} attributes
     */
    setRoomAttributes(room: Room, elementName: string, attributes: any) {
        this.setProperties(room, elementName, attributes);
        room.setNameStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.textStyles), "nameStyle"));
        room.setAreaStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.textStyles), "areaStyle"));
        room.setName(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name"));
        const nameAngle: number = this.parseOptionalFloat(attributes, "nameAngle");
        if (nameAngle != null){
            room.setNameAngle(nameAngle);
        }
        const nameXOffset: number = this.parseOptionalFloat(attributes, "nameXOffset");
        if (nameXOffset != null){
            room.setNameXOffset(nameXOffset);
        }
        const nameYOffset: number = this.parseOptionalFloat(attributes, "nameYOffset");
        if (nameYOffset != null){
            room.setNameYOffset(nameYOffset);
        }
        room.setAreaVisible("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "areaVisible"));
        const areaAngle: number = this.parseOptionalFloat(attributes, "areaAngle");
        if (areaAngle != null){
            room.setAreaAngle(areaAngle);
        }
        const areaXOffset: number = this.parseOptionalFloat(attributes, "areaXOffset");
        if (areaXOffset != null){
            room.setAreaXOffset(areaXOffset);
        }
        const areaYOffset: number = this.parseOptionalFloat(attributes, "areaYOffset");
        if (areaYOffset != null){
            room.setAreaYOffset(areaYOffset);
        }
        room.setFloorVisible(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "floorVisible")));
        room.setFloorColor(this.parseOptionalColor(attributes, "floorColor"));
        room.setFloorTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "floorTexture"));
        const floorShininess: number = this.parseOptionalFloat(attributes, "floorShininess");
        if (floorShininess != null){
            room.setFloorShininess(floorShininess);
        }
        room.setCeilingVisible(!("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "ceilingVisible")));
        room.setCeilingColor(this.parseOptionalColor(attributes, "ceilingColor"));
        room.setCeilingTexture(/* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, "ceilingTexture"));
        const ceilingShininess: number = this.parseOptionalFloat(attributes, "ceilingShininess");
        if (ceilingShininess != null){
            room.setCeilingShininess(ceilingShininess);
        }
        room.setCeilingFlat("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "ceilingFlat"));
    }

    /**
     * Returns a new {@link Polyline} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @param {float[][]} points
     * @return {Polyline}
     * @private
     */
    createPolyline(elementName: string, attributes: any, points: number[][]): Polyline {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const polyline: Polyline = id != null ? new Polyline(id, points) : new Polyline(points);
        return <Polyline>this.resolveObject(polyline, elementName, attributes);
    }

    /**
     * Sets the attributes of the given <code>polyline</code>.
     * If needed, this method should be called from {@link #endElement}.
     * @param {Polyline} polyline
     * @param {string} elementName
     * @param {Object} attributes
     */
    setPolylineAttributes(polyline: Polyline, elementName: string, attributes: any) {
        this.setProperties(polyline, elementName, attributes);
        const thickness: number = this.parseOptionalFloat(attributes, "thickness");
        if (thickness != null){
            polyline.setThickness(thickness);
        }
        const capStyle: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "capStyle");
        if (capStyle != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setCapStyle(Enum.valueOf(Polyline.CapStyle, "com.eteks.sweethome3d.model.Polyline.CapStyle", capStyle));
            });
        }
        const joinStyle: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "joinStyle");
        if (joinStyle != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setJoinStyle(Enum.valueOf(Polyline.JoinStyle, "com.eteks.sweethome3d.model.Polyline.JoinStyle", joinStyle));
            });
        }
        const dashStyle: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "dashStyle");
        if (dashStyle != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setDashStyle(Enum.valueOf(Polyline.DashStyle, "com.eteks.sweethome3d.model.Polyline.DashStyle", dashStyle));
            });
        }
        const dashPattern: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "dashPattern");
        if (dashPattern != null){
            try {
                const values: string[] = JavaString.split(dashPattern, " ");
                const pattern: number[] = (s => { let a=[]; while(s-->0) a.push(0); return a; })(values.length);
                for(let i: number = 0; i < values.length; i++) {{
                    pattern[i] = /* parseFloat */parseFloat(values[i]);
                };}
                polyline.setDashPattern(pattern);
            } catch(ex) {
                throw new SAXException("Invalid value for dash pattern", ex);
            }
        }
        const dashOffset: number = this.parseOptionalFloat(attributes, "dashOffset");
        if (dashOffset != null){
            polyline.setDashOffset(dashOffset);
        }
        const startArrowStyle: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "startArrowStyle");
        if (startArrowStyle != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setStartArrowStyle(Enum.valueOf(Polyline.ArrowStyle, "com.eteks.sweethome3d.model.Polyline.ArrowStyle", startArrowStyle));
            });
        }
        const endArrowStyle: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "endArrowStyle");
        if (endArrowStyle != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                polyline.setEndArrowStyle(Enum.valueOf(Polyline.ArrowStyle, "com.eteks.sweethome3d.model.Polyline.ArrowStyle", endArrowStyle));
            });
        }
        const elevation: number = this.parseOptionalFloat(attributes, "elevation");
        if (elevation != null){
            polyline.setVisibleIn3D(true);
            polyline.setElevation(elevation);
        }
        const color: number = this.parseOptionalColor(attributes, "color");
        if (color != null){
            polyline.setColor(color);
        }
        polyline.setClosedPath("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "closedPath"));
    }

    /**
     * Returns a new {@link DimensionLine} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {DimensionLine}
     * @private
     */
    createDimensionLine(elementName: string, attributes: any): DimensionLine {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
        const xStart: number = this.parseFloat(attributes, "xStart");
        const yStart: number = this.parseFloat(attributes, "yStart");
        let optionalValue: number = this.parseOptionalFloat(attributes, "elevationStart");
        const elevationStart: number = optionalValue != null ? /* floatValue */optionalValue : 0;
        const xEnd: number = this.parseFloat(attributes, "xEnd");
        const yEnd: number = this.parseFloat(attributes, "yEnd");
        optionalValue = this.parseOptionalFloat(attributes, "elevationEnd");
        const elevationEnd: number = optionalValue != null ? /* floatValue */optionalValue : 0;
        const offset: number = this.parseFloat(attributes, "offset");
        const dimensionLine: DimensionLine = id != null ? new DimensionLine(id, xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset) : new DimensionLine(xStart, yStart, elevationStart, xEnd, yEnd, elevationEnd, offset);
        optionalValue = this.parseOptionalFloat(attributes, "endMarkSize");
        if (optionalValue != null){
            dimensionLine.setEndMarkSize(/* floatValue */optionalValue);
        }
        optionalValue = this.parseOptionalFloat(attributes, "pitch");
        if (optionalValue != null){
            dimensionLine.setPitch(/* floatValue */optionalValue);
        }
        const color: number = this.parseOptionalColor(attributes, "color");
        if (color != null){
            dimensionLine.setColor(color);
        }
        dimensionLine.setVisibleIn3D("true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "visibleIn3D"));
        return <DimensionLine>this.resolveObject(dimensionLine, elementName, attributes);
    }

    /**
     * Sets the attributes of the given dimension line.
     * If needed, this method should be called from {@link #endElement}.
     * @param {DimensionLine} dimensionLine
     * @param {string} elementName
     * @param {Object} attributes
     */
    setDimensionLineAttributes(dimensionLine: DimensionLine, elementName: string, attributes: any) {
        this.setProperties(dimensionLine, elementName, attributes);
        dimensionLine.setLengthStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.textStyles), "lengthStyle"));
    }

    /**
     * Returns a new {@link Label} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @param {string} text
     * @return {Label}
     * @private
     */
    createLabel(elementName: string, attributes: any, text: string): Label {
        const id: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "id");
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
     * @param {Object} attributes
     */
    setLabelAttributes(label: Label, elementName: string, attributes: any) {
        this.setProperties(label, elementName, attributes);
        label.setStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(/* peek */(a => a.length==0 ? null : a[a.length-1])(this.textStyles), HomeXMLHandler.UNIQUE_ATTRIBUTE));
        const angle: number = this.parseOptionalFloat(attributes, "angle");
        if (angle != null){
            label.setAngle(angle);
        }
        const elevation: number = this.parseOptionalFloat(attributes, "elevation");
        if (elevation != null){
            label.setElevation(elevation);
        }
        const pitch: number = this.parseOptionalFloat(attributes, "pitch");
        if (pitch != null){
            label.setPitch(pitch);
        }
        label.setColor(this.parseOptionalColor(attributes, "color"));
        label.setOutlineColor(this.parseOptionalColor(attributes, "outlineColor"));
    }

    /**
     * Returns a new {@link Baseboard} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {Baseboard}
     * @private
     */
    createBaseboard(elementName: string, attributes: any): Baseboard {
        const baseboard: Baseboard = Baseboard.getInstance(this.parseFloat(attributes, "thickness"), this.parseFloat(attributes, "height"), this.parseOptionalColor(attributes, "color"), /* get */((m,k) => m[k]===undefined?null:m[k])(this.textures, HomeXMLHandler.UNIQUE_ATTRIBUTE));
        return <Baseboard>this.resolveObject(baseboard, elementName, attributes);
    }

    /**
     * Returns a new {@link TextStyle} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {TextStyle}
     * @private
     */
    createTextStyle(elementName: string, attributes: any): TextStyle {
        let alignment: TextStyle.Alignment = TextStyle.Alignment.CENTER;
        const alignmentString: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "alignment");
        if (alignmentString != null){
            HomeXMLHandler.ignoreIllegalArgument(() => {
                alignment = Enum.valueOf(TextStyle.Alignment, "com.eteks.sweethome3d.model.TextStyle.Alignment", alignmentString);
            });
        }
        const textStyle: TextStyle = new TextStyle(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "fontName"), this.parseFloat(attributes, "fontSize"), "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "bold"), "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "italic"), alignment);
        return <TextStyle>this.resolveObject(textStyle, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeTexture} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {HomeTexture}
     * @private
     */
    createTexture(elementName: string, attributes: any): HomeTexture {
        const catalogId: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "catalogId");
        const texture: HomeTexture = new HomeTexture(new CatalogTexture(catalogId, /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name"), this.parseContent(elementName, attributes, "image"), this.parseFloat(attributes, "width"), this.parseFloat(attributes, "height"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "creator")), /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "xOffset") != null ? this.parseFloat(attributes, "xOffset") : 0, /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "yOffset") != null ? this.parseFloat(attributes, "yOffset") : 0, /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "angle") != null ? this.parseFloat(attributes, "angle") : 0, /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "scale") != null ? this.parseFloat(attributes, "scale") : 1, "true" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "fittingArea"), !("false" === /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "leftToRightOriented")));
        return <HomeTexture>this.resolveObject(texture, elementName, attributes);
    }

    /**
     * Returns a new {@link HomeMaterial} instance initialized from the given <code>attributes</code>.
     * @param {string} elementName
     * @param {Object} attributes
     * @return {HomeMaterial}
     * @private
     */
    createMaterial(elementName: string, attributes: any): HomeMaterial {
        const material: HomeMaterial = new HomeMaterial(/* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "name"), /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, "key"), this.parseOptionalColor(attributes, "color"), this.materialTexture, this.parseOptionalFloat(attributes, "shininess"));
        return <HomeMaterial>this.resolveObject(material, elementName, attributes);
    }

    /**
     * Sets the properties of the given <code>object</code>.
     * @param {HomeObject} object
     * @param {string} elementName
     * @param {Object} attributes
     * @private
     */
    setProperties(object: HomeObject, elementName: string, attributes: any) {
        {
            /* peek */(a => a.length==0 ? null : a[a.length-1])(this.properties).forEach((value, name) => {
                object.setProperty(name, value);
            });
        }
    }

    /**
     * Returns the color integer from a hexadecimal string.
     * @param {Object} attributes
     * @param {string} name
     * @return {number}
     * @private
     */
    parseOptionalColor(attributes: any, name: string): number {
        const color: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (color != null){
            try {
                return Long.parseLongToInt(color, 16);
            } catch(ex) {
                throw new SAXException("Invalid value for color attribute " + name, ex);
            }
        } else {
            return null;
        }
    }

    parseOptionalInteger(attributes: any, name: string): number {
        const value: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (value != null){
            try {
                return Integer.parseInt(value);
            } catch(ex) {
                throw new SAXException("Invalid value for integer attribute " + name, ex);
            }
        } else {
            return null;
        }
    }

    parseOptionalLong(attributes: any, name: string): number {
        const value: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (value != null){
            try {
                return Long.parseLong(value);
            } catch(ex) {
                throw new SAXException("Invalid value for long attribute " + name, ex);
            }
        } else {
            return null;
        }
    }

    parseOptionalDecimal(attributes: any, name: string): Big {
        const value: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (value != null){
            try {
                return BigDecimal.parse(value);
            } catch(ex) {
                throw new SAXException("Invalid value for decimal attribute " + name, ex);
            }
        } else {
            return null;
        }
    }

    parseOptionalFloat(attributes: any, name: string): number {
        const value: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (value != null){
            try {
                return /* parseFloat */parseFloat(value);
            } catch(ex) {
                throw new SAXException("Invalid value for float attribute " + name, ex);
            }
        } else {
            return null;
        }
    }

    parseFloat(attributes: any, name: string): number {
        const value: string = /* get */((m,k) => m[k]===undefined?null:m[k])(attributes, name);
        if (value != null){
            try {
                return /* parseFloat */parseFloat(value);
            } catch(ex) {
                throw new SAXException("Invalid value for float attribute " + name, ex);
            }
        } else {
            throw new SAXException("Missing float attribute " + name);
        }
    }

    /**
     * Returns the content object matching the attribute named <code>attributeName</code> in the given element.
     * @param {string} elementName
     * @param {Object} attributes
     * @param {string} attributeName
     * @return {Object}
     */
    parseContent(elementName: string, attributes: any, attributeName: string): Content {
        var contentFile = attributes[attributeName];        if (contentFile === undefined) {           return null;        } else if (contentFile.indexOf('://') >= 0) {          return URLContent.fromURL(contentFile);        } else {           return new HomeURLContent('jar:' + this['homeUrl'] + '!/' + contentFile);         }
    }

    /**
     * Returns the value of <code>key</code> in <code>map</code>, or null, as Java's <code>HashMap.get</code> (a null key included).
     * @private
     */
    static get<K, V>(map: Map<K, V>, key: K): V | null {
        const value = map.get(key);
        return value === undefined ? null : value;
    }

    /**
     * Returns the top of <code>stack</code>, or throws Java's EmptyStackException when it is empty, as <code>Stack.peek</code>.
     * @private
     */
    static peek<T>(stack: T[]): T {
        if (stack.length === 0) {
            throw new EmptyStackException();
        }
        return stack[stack.length - 1];
    }

    /**
     * Runs <code>action</code> and ignores the IllegalArgumentException it may throw, as the <code>catch (IllegalArgumentException
     * ex)</code> blocks of the Java around an enum's <code>valueOf</code> and a setter: any other exception goes on.
     * @private
     */
    static ignoreIllegalArgument(action: () => void): void {
        try {
            action();
        } catch(ex) {
            if (!(ex instanceof IllegalArgumentException)) {
                throw ex;
            }
        }
    }

    /**
     * Returns a <code>Float</code> read by parseOptionalFloat where the Java passes it to a <code>float</code> parameter: a null one
     * throws the NullPointerException of Java's unboxing.
     * @private
     */
    static floatValue(value: number | null): number {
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
    static intValue(value: number | null): number {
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
    setHome(home: Home) {
        this.home = home;
        this.homeElementName = /* peek */(a => a.length==0 ? null : a[a.length-1])(this.elements);
    }

    /**
     * Returns the home read by this handler.
     * @return {Home}
     */
    public getHome(): Home {
        return this.home;
    }
}
HomeXMLHandler["__class"] = "com.eteks.sweethome3d.io.HomeXMLHandler";
HomeXMLHandler["__interfaces"] = ["org.xml.sax.ErrorHandler","org.xml.sax.DTDHandler","org.xml.sax.ContentHandler","org.xml.sax.EntityResolver"];



namespace HomeXMLHandler {

    /**
     * Class storing the ID of the walls connected to a given wall.
     * @param {Wall} wall
     * @param {string} wallAtStartId
     * @param {string} wallAtEndId
     * @class
     */
    export class JoinedWall {
        wall: Wall;

        wallAtStartId: string;

        wallAtEndId: string;

        public constructor(wall: Wall, wallAtStartId: string, wallAtEndId: string) {
            if (this.wall === undefined) { this.wall = null; }
            if (this.wallAtStartId === undefined) { this.wallAtStartId = null; }
            if (this.wallAtEndId === undefined) { this.wallAtEndId = null; }
            this.wall = wall;
            this.wallAtStartId = wallAtStartId;
            this.wallAtEndId = wallAtEndId;
        }

        public getWall(): Wall {
            return this.wall;
        }

        public getWallAtStartId(): string {
            return this.wallAtStartId;
        }

        public getWallAtEndId(): string {
            return this.wallAtEndId;
        }
    }
    JoinedWall["__class"] = "com.eteks.sweethome3d.io.HomeXMLHandler.JoinedWall";

}


