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
 * Exporter for home instances. Homes will be written using the DTD given in {@link HomeXMLHandler} class.
 * @author Emmanuel Puybaret
 * @class
 * @extends ObjectXMLExporter
 */
class HomeXMLExporter extends ObjectXMLExporter<Home> {
    /*private*/ savedContentNames: any;

    /*private*/ levelIds: any;

    /*private*/ wallIds: any;

    /**
     * Sets the names that will be saved as XML attribute values for each content.
     * @param {Object} savedContentNames
     * @private
     */
    setSavedContentNames(savedContentNames: any) {
        this.savedContentNames = savedContentNames;
    }

    /**
     * Returns the XML id of the given <code>object</code> that can be referenced by other elements.
     * @throws IllegalArgumentException if the <code>object</code> has no associated id.
     * @param {Object} object
     * @return {string}
     */
    getId(object: any): string {
        if (object == null){
            return null;
        } else if (object != null && object instanceof <any>Level){
            return /* get */((m,k) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { return m.entries[i].value; } return null; })(<any>this.levelIds, object);
        } else if (object != null && object instanceof <any>Wall){
            return /* get */((m,k) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { return m.entries[i].value; } return null; })(<any>this.wallIds, object);
        } else {
            throw new IllegalArgumentException("No Id provided for object of class " + /* getName */(c => typeof c === 'string' ? c : c["__class"] ? c["__class"] : c["name"])((<any>object.constructor)));
        }
    }

    public writeElement$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer: XMLWriter, home: Home) {
        {
            let array = home.getLevels();
            for(let index = 0; index < array.length; index++) {
                let level = array[index];
                {
                    /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>this.levelIds, level, level.getId());
                }
            }
        }
        {
            let array = home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    /* put */((m,k,v) => { if(m.entries==null) m.entries=[]; for(let i=0;i<m.entries.length;i++) if(m.entries[i].key==null && k==null || m.entries[i].key.equals!=null && m.entries[i].key.equals(k) || m.entries[i].key===k) { m.entries[i].value=v; return; } m.entries.push({key:k,value:v,getKey: function() { return this.key }, getValue: function() { return this.value }}); })(<any>this.wallIds, wall, wall.getId());
                }
            }
        }
        super.writeElement(writer, home);
    }

    /**
     * Writes in XML the <code>home</code> object and the objects that depends on it with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Home} home
     */
    public writeElement(writer?: any, home?: any) {
        if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null && home instanceof <any>Home) || home === null)) {
            return <any>this.writeElement$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer, home);
        } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null) || home === null)) {
            super.writeElement(writer, home);
        } else throw new Error('invalid overload');
    }

    public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer: XMLWriter, home: Home) {
        home.setVersion(Home.CURRENT_VERSION);
        writer.writeAttribute$java_lang_String$java_lang_String("version", /* valueOf */String(home.getVersion()).toString());
        writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("name", home.getName(), null);
        writer.writeAttribute$java_lang_String$java_lang_String("camera", home.getCamera() === home.getObserverCamera() ? "observerCamera" : "topCamera");
        writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("selectedLevel", this.getId(home.getSelectedLevel()), null);
        writer.writeFloatAttribute$java_lang_String$float("wallHeight", home.getWallHeight());
        writer.writeBooleanAttribute("basePlanLocked", home.isBasePlanLocked(), false);
        if (home.getFurnitureSortedPropertyName() != null){
            writer.writeAttribute$java_lang_String$java_lang_String("furnitureSortedProperty", home.getFurnitureSortedPropertyName());
        }
        writer.writeBooleanAttribute("furnitureDescendingSorted", home.isFurnitureDescendingSorted(), false);
    }

    /**
     * Writes as XML attributes some data of <code>home</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Home} home
     */
    public writeAttributes(writer?: any, home?: any) {
        if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null && home instanceof <any>Home) || home === null)) {
            return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer, home);
        } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null) || home === null)) {
            super.writeAttributes(writer, home);
        } else throw new Error('invalid overload');
    }

    public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer: XMLWriter, home: Home) {
        const propertiesNames: Array<string> = <any>(home.getPropertyNames().slice(0));
        /* sort */propertiesNames.sort();
        for(let index = 0; index < propertiesNames.length; index++) {
            let propertyName = propertiesNames[index];
            {
                this.writeProperty(writer, home, propertyName, home.getProperty(propertyName), false);
            }
        }
        {
            let array = home.getFurnitureVisiblePropertyNames();
            for(let index = 0; index < array.length; index++) {
                let property = array[index];
                {
                    writer.writeStartElement("furnitureVisibleProperty");
                    writer.writeAttribute$java_lang_String$java_lang_String("name", property);
                    writer.writeEndElement();
                }
            }
        }
        this.writeEnvironment(writer, home.getEnvironment());
        this.writeBackgroundImage(writer, home.getBackgroundImage());
        this.writePrint(writer, home.getPrint());
        this.writeCompass(writer, home.getCompass());
        this.writeCamera(writer, home.getObserverCamera(), "observerCamera");
        this.writeCamera(writer, home.getTopCamera(), "topCamera");
        {
            let array = home.getStoredCameras();
            for(let index = 0; index < array.length; index++) {
                let camera = array[index];
                {
                    this.writeCamera(writer, camera, "storedCamera");
                }
            }
        }
        {
            let array = home.getLevels();
            for(let index = 0; index < array.length; index++) {
                let level = array[index];
                {
                    this.writeLevel(writer, level);
                }
            }
        }
        {
            let array = home.getFurniture();
            for(let index = 0; index < array.length; index++) {
                let piece = array[index];
                {
                    this.writePieceOfFurniture(writer, piece);
                }
            }
        }
        {
            let array = home.getWalls();
            for(let index = 0; index < array.length; index++) {
                let wall = array[index];
                {
                    this.writeWall(writer, wall);
                }
            }
        }
        {
            let array = home.getRooms();
            for(let index = 0; index < array.length; index++) {
                let room = array[index];
                {
                    this.writeRoom(writer, room);
                }
            }
        }
        {
            let array = home.getPolylines();
            for(let index = 0; index < array.length; index++) {
                let polyline = array[index];
                {
                    this.writePolyline(writer, polyline);
                }
            }
        }
        {
            let array = home.getDimensionLines();
            for(let index = 0; index < array.length; index++) {
                let dimensionLine = array[index];
                {
                    this.writeDimensionLine(writer, dimensionLine);
                }
            }
        }
        {
            let array = home.getLabels();
            for(let index = 0; index < array.length; index++) {
                let label = array[index];
                {
                    this.writeLabel(writer, label);
                }
            }
        }
    }

    /**
     * Writes as XML elements some objects that depends on of <code>home</code> with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Home} home
     */
    public writeChildren(writer?: any, home?: any) {
        if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null && home instanceof <any>Home) || home === null)) {
            return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Home(writer, home);
        } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((home != null) || home === null)) {
            super.writeChildren(writer, home);
        } else throw new Error('invalid overload');
    }

    /**
     * Writes in XML the <code>environment</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomeEnvironment} environment
     */
    writeEnvironment(writer: XMLWriter, environment: HomeEnvironment) {
        new HomeXMLExporter.HomeXMLExporter$0(this).writeElement(writer, environment);
    }

    /**
     * Writes in XML the <code>background</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {BackgroundImage} backgroundImage
     */
    writeBackgroundImage(writer: XMLWriter, backgroundImage: BackgroundImage) {
        if (backgroundImage != null){
            new HomeXMLExporter.HomeXMLExporter$1(this).writeElement(writer, backgroundImage);
        }
    }

    /**
     * Writes in XML the <code>print</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomePrint} print
     */
    writePrint(writer: XMLWriter, print: HomePrint) {
        if (print != null){
            new HomeXMLExporter.HomeXMLExporter$2(this).writeElement(writer, print);
        }
    }

    /**
     * Writes in XML the <code>compass</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Compass} compass
     */
    writeCompass(writer: XMLWriter, compass: Compass) {
        new HomeXMLExporter.HomeXMLExporter$3(this).writeElement(writer, compass);
    }

    /**
     * Writes in XML the <code>camera</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Camera} camera
     * @param {string} attributeName
     */
    writeCamera(writer: XMLWriter, camera: Camera, attributeName: string) {
        if (camera != null){
            new HomeXMLExporter.HomeXMLExporter$4(this, attributeName).writeElement(writer, camera);
        }
    }

    /**
     * Writes in XML the <code>level</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Level} level
     */
    writeLevel(writer: XMLWriter, level: Level) {
        new HomeXMLExporter.HomeXMLExporter$5(this).writeElement(writer, level);
    }

    /**
     * Writes in XML the <code>piece</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomePieceOfFurniture} piece
     */
    writePieceOfFurniture(writer: XMLWriter, piece: HomePieceOfFurniture) {
        new HomeXMLExporter.PieceOfFurnitureExporter(this).writeElement(writer, piece);
    }

    /**
     * Writes in XML the <code>material</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomeMaterial} material
     * @param {Object} model
     */
    writeMaterial(writer: XMLWriter, material: HomeMaterial, model: Content) {
        if (material != null){
            new HomeXMLExporter.HomeXMLExporter$6(this).writeElement(writer, material);
        }
    }

    /**
     * Writes in XML the <code>wall</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Wall} wall
     */
    writeWall(writer: XMLWriter, wall: Wall) {
        new HomeXMLExporter.HomeXMLExporter$7(this).writeElement(writer, wall);
    }

    /**
     * Writes in XML the <code>room</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Room} room
     */
    writeRoom(writer: XMLWriter, room: Room) {
        new HomeXMLExporter.HomeXMLExporter$8(this).writeElement(writer, room);
    }

    /**
     * Writes in XML the <code>polyline</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Polyline} polyline
     */
    writePolyline(writer: XMLWriter, polyline: Polyline) {
        new HomeXMLExporter.HomeXMLExporter$9(this).writeElement(writer, polyline);
    }

    /**
     * Writes in XML the <code>dimensionLine</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {DimensionLine} dimensionLine
     */
    writeDimensionLine(writer: XMLWriter, dimensionLine: DimensionLine) {
        new HomeXMLExporter.HomeXMLExporter$10(this).writeElement(writer, dimensionLine);
    }

    /**
     * Writes in XML the <code>label</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Label} label
     */
    writeLabel(writer: XMLWriter, label: Label) {
        new HomeXMLExporter.HomeXMLExporter$11(this).writeElement(writer, label);
    }

    /**
     * Writes in XML the <code>textStyle</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {TextStyle} textStyle
     * @param {string} attributeName
     */
    writeTextStyle(writer: XMLWriter, textStyle: TextStyle, attributeName: string) {
        if (textStyle != null){
            new HomeXMLExporter.HomeXMLExporter$12(this, attributeName).writeElement(writer, textStyle);
        }
    }

    /**
     * Writes in XML the <code>baseboard</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {Baseboard} baseboard
     * @param {string} attributeName
     */
    writeBaseboard(writer: XMLWriter, baseboard: Baseboard, attributeName: string) {
        if (baseboard != null){
            new HomeXMLExporter.HomeXMLExporter$13(this, attributeName).writeElement(writer, baseboard);
        }
    }

    /**
     * Writes in XML the <code>texture</code> object with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomeTexture} texture
     * @param {string} attributeName
     */
    writeTexture(writer: XMLWriter, texture: HomeTexture, attributeName: string) {
        if (texture != null){
            new HomeXMLExporter.HomeXMLExporter$14(this, attributeName).writeElement(writer, texture);
        }
    }

    /**
     * Writes in XML the properties of the <code>HomeObject</code> instance with the given <code>writer</code>.
     * @param {XMLWriter} writer
     * @param {HomeObject} object
     * @private
     */
    writeProperties(writer: XMLWriter, object: HomeObject) {
        const propertiesNames: Array<string> = <any>(object.getPropertyNames().slice(0));
        /* sort */propertiesNames.sort();
        for(let index = 0; index < propertiesNames.length; index++) {
            let propertyName = propertiesNames[index];
            {
                const propertyContent: boolean = object.isContentProperty(propertyName);
                this.writeProperty(writer, object, propertyName, propertyContent ? object.getContentProperty(propertyName) : object.getProperty(propertyName), propertyContent);
            }
        }
    }

    /**
     * Writes in XML the given property.
     * @param {XMLWriter} writer
     * @param {Object} object
     * @param {string} propertyName
     * @param {Object} propertyValue
     * @param {boolean} content
     * @private
     */
    writeProperty(writer: XMLWriter, object: any, propertyName: string, propertyValue: any, content: boolean) {
        if (propertyValue != null){
            writer.writeStartElement("property");
            writer.writeAttribute$java_lang_String$java_lang_String("name", propertyName);
            writer.writeAttribute$java_lang_String$java_lang_String("value", content ? this.getExportedContentName(object, <Content><any>propertyValue) : propertyValue.toString());
            if (content){
                writer.writeAttribute$java_lang_String$java_lang_String("type", /* Enum.name */ObjectProperty.Type[ObjectProperty.Type.CONTENT]);
            }
            writer.writeEndElement();
        }
    }

    /**
     * Returns the string value of the given float, except for -1.0, 1.0 or 0.0
     * where -1, 1 and 0 is returned.
     * @param {number} f
     * @return {string}
     * @private
     */
    static floatToString(f: number): string {
        if (Math.abs(f) < 1.0E-6){
            return "0";
        } else if (Math.abs(f - 1.0) < 1.0E-6){
            return "1";
        } else if (Math.abs(f + 1.0) < 1.0E-6){
            return "-1";
        } else {
            return /* valueOf */String(f).toString();
        }
    }

    /**
     * Returns the saved name of the given <code>content</code> owned by an object.
     * @param {Object} owner
     * @param {Object} content
     * @return {string}
     */
    getExportedContentName(owner: any, content: Content): string {
        if (content == null) {          return null;        } else if (this.savedContentNames != null) {          var contentName = this.savedContentNames[(content as URLContent).getURL()];          if (contentName != null) {            return contentName;          }        }        return (content as URLContent).getURL();
    }

    constructor() {
        super();
        if (this.savedContentNames === undefined) { this.savedContentNames = null; }
        this.levelIds = <any>({});
        this.wallIds = <any>({});
    }
}
HomeXMLExporter["__class"] = "com.eteks.sweethome3d.io.HomeXMLExporter";


namespace HomeXMLExporter {

    /**
     * Default exporter class used to write a piece of furniture in XML.
     * @class
     * @extends ObjectXMLExporter
     */
    export class PieceOfFurnitureExporter extends ObjectXMLExporter<HomePieceOfFurniture> {
        public __parent: any;
        public constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }

        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePieceOfFurniture(writer: XMLWriter, piece: HomePieceOfFurniture) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", piece.getId());
            if (piece.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(piece.getLevel()));
            }
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("catalogId", piece.getCatalogId(), null);
            writer.writeAttribute$java_lang_String$java_lang_String("name", piece.getName());
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("creator", piece.getCreator(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("model", this.__parent.getExportedContentName(piece, piece.getModel()), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("icon", this.__parent.getExportedContentName(piece, piece.getIcon()), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("planIcon", this.__parent.getExportedContentName(piece, piece.getPlanIcon()), null);
            writer.writeFloatAttribute$java_lang_String$float("x", piece.getX());
            writer.writeFloatAttribute$java_lang_String$float("y", piece.getY());
            writer.writeFloatAttribute$java_lang_String$float$float("elevation", piece.getElevation(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("angle", piece.getAngle(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("pitch", piece.getPitch(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("roll", piece.getRoll(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float("width", piece.getWidth());
            writer.writeFloatAttribute$java_lang_String$float$float("widthInPlan", piece.getWidthInPlan(), piece.getWidth());
            writer.writeFloatAttribute$java_lang_String$float("depth", piece.getDepth());
            writer.writeFloatAttribute$java_lang_String$float$float("depthInPlan", piece.getDepthInPlan(), piece.getDepth());
            writer.writeFloatAttribute$java_lang_String$float("height", piece.getHeight());
            writer.writeFloatAttribute$java_lang_String$float$float("heightInPlan", piece.getHeightInPlan(), piece.getHeight());
            writer.writeIntegerAttribute$java_lang_String$int$int("modelFlags", piece.getModelFlags(), 0);
            writer.writeBooleanAttribute("modelMirrored", piece.isModelMirrored(), false);
            writer.writeBooleanAttribute("visible", piece.isVisible(), true);
            writer.writeColorAttribute("color", piece.getColor());
            if (piece.getShininess() != null){
                writer.writeFloatAttribute$java_lang_String$java_lang_Float("shininess", piece.getShininess());
            }
            const modelRotation: number[][] = piece.getModelRotation();
            const modelRotationString: string = HomeXMLExporter.floatToString(modelRotation[0][0]) + " " + HomeXMLExporter.floatToString(modelRotation[0][1]) + " " + HomeXMLExporter.floatToString(modelRotation[0][2]) + " " + HomeXMLExporter.floatToString(modelRotation[1][0]) + " " + HomeXMLExporter.floatToString(modelRotation[1][1]) + " " + HomeXMLExporter.floatToString(modelRotation[1][2]) + " " + HomeXMLExporter.floatToString(modelRotation[2][0]) + " " + HomeXMLExporter.floatToString(modelRotation[2][1]) + " " + HomeXMLExporter.floatToString(modelRotation[2][2]);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("modelRotation", modelRotationString, "1 0 0 0 1 0 0 0 1");
            writer.writeBooleanAttribute("modelCenteredAtOrigin", piece.isModelCenteredAtOrigin(), true);
            writer.writeLongAttribute$java_lang_String$java_lang_Long("modelSize", piece.getModelSize());
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("description", piece.getDescription(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("information", piece.getInformation(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("license", piece.getLicense(), null);
            writer.writeBooleanAttribute("movable", piece.isMovable(), true);
            if (!(piece != null && piece instanceof <any>HomeFurnitureGroup)){
                if (!(piece != null && piece instanceof <any>HomeDoorOrWindow)){
                    writer.writeBooleanAttribute("doorOrWindow", piece.isDoorOrWindow(), false);
                    writer.writeBooleanAttribute("horizontallyRotatable", piece.isHorizontallyRotatable(), true);
                }
                writer.writeBooleanAttribute("resizable", piece.isResizable(), true);
                writer.writeBooleanAttribute("deformable", piece.isDeformable(), true);
                writer.writeBooleanAttribute("texturable", piece.isTexturable(), true);
            }
            if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                let price: Big = piece.getPrice();
                {
                    let array = (<HomeFurnitureGroup>piece).getFurniture();
                    for(let index = 0; index < array.length; index++) {
                        let groupPiece = array[index];
                        {
                            if (groupPiece.getPrice() != null){
                                price = null;
                                break;
                            }
                        }
                    }
                }
                writer.writeBigDecimalAttribute("price", price);
            } else {
                writer.writeBigDecimalAttribute("price", piece.getPrice());
                writer.writeBigDecimalAttribute("valueAddedTaxPercentage", piece.getValueAddedTaxPercentage());
                writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("currency", piece.getCurrency(), null);
            }
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("staircaseCutOutShape", piece.getStaircaseCutOutShape(), null);
            writer.writeFloatAttribute$java_lang_String$float$float("dropOnTopElevation", piece.getDropOnTopElevation(), 1.0);
            writer.writeBooleanAttribute("nameVisible", piece.isNameVisible(), false);
            writer.writeFloatAttribute$java_lang_String$float$float("nameAngle", piece.getNameAngle(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("nameXOffset", piece.getNameXOffset(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("nameYOffset", piece.getNameYOffset(), 0.0);
            if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                const doorOrWindow: HomeDoorOrWindow = <HomeDoorOrWindow>piece;
                writer.writeFloatAttribute$java_lang_String$float$float("wallThickness", doorOrWindow.getWallThickness(), 1.0);
                writer.writeFloatAttribute$java_lang_String$float$float("wallDistance", doorOrWindow.getWallDistance(), 0.0);
                writer.writeFloatAttribute$java_lang_String$float$float("wallWidth", doorOrWindow.getWallWidth(), 1.0);
                writer.writeFloatAttribute$java_lang_String$float$float("wallLeft", doorOrWindow.getWallLeft(), 0.0);
                writer.writeFloatAttribute$java_lang_String$float$float("wallHeight", doorOrWindow.getWallHeight(), 1.0);
                writer.writeFloatAttribute$java_lang_String$float$float("wallTop", doorOrWindow.getWallTop(), 0.0);
                writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("cutOutShape", doorOrWindow.getCutOutShape(), null);
                writer.writeBooleanAttribute("wallCutOutOnBothSides", doorOrWindow.isWallCutOutOnBothSides(), false);
                writer.writeBooleanAttribute("widthDepthDeformable", doorOrWindow.isWidthDepthDeformable(), true);
                writer.writeBooleanAttribute("boundToWall", doorOrWindow.isBoundToWall(), true);
            } else if (piece != null && piece instanceof <any>HomeLight){
                writer.writeFloatAttribute$java_lang_String$float("power", (<HomeLight>piece).getPower());
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomePieceOfFurniture} piece
         */
        public writeAttributes(writer?: any, piece?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePieceOfFurniture(writer, piece);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((piece != null) || piece === null)) {
                super.writeAttributes(writer, piece);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePieceOfFurniture(writer: XMLWriter, piece: HomePieceOfFurniture) {
            if (piece != null && piece instanceof <any>HomeFurnitureGroup){
                {
                    let array = (<HomeFurnitureGroup>piece).getFurniture();
                    for(let index = 0; index < array.length; index++) {
                        let groupPiece = array[index];
                        {
                            this.__parent.writePieceOfFurniture(writer, groupPiece);
                        }
                    }
                }
            } else if (piece != null && piece instanceof <any>HomeLight){
                {
                    let array = (<HomeLight>piece).getLightSources();
                    for(let index = 0; index < array.length; index++) {
                        let lightSource = array[index];
                        {
                            writer.writeStartElement("lightSource");
                            writer.writeFloatAttribute$java_lang_String$float("x", lightSource.getX());
                            writer.writeFloatAttribute$java_lang_String$float("y", lightSource.getY());
                            writer.writeFloatAttribute$java_lang_String$float("z", lightSource.getZ());
                            writer.writeColorAttribute("color", lightSource.getColor());
                            writer.writeFloatAttribute$java_lang_String$java_lang_Float("diameter", lightSource.getDiameter());
                            writer.writeEndElement();
                        }
                    }
                }
                {
                    let array = (<HomeLight>piece).getLightSourceMaterialNames();
                    for(let index = 0; index < array.length; index++) {
                        let lightSourceMaterialName = array[index];
                        {
                            writer.writeStartElement("lightSourceMaterial");
                            writer.writeAttribute$java_lang_String$java_lang_String("name", lightSourceMaterialName);
                            writer.writeEndElement();
                        }
                    }
                }
            } else if (piece != null && piece instanceof <any>HomeDoorOrWindow){
                {
                    let array = (<HomeDoorOrWindow>piece).getSashes();
                    for(let index = 0; index < array.length; index++) {
                        let sash = array[index];
                        {
                            writer.writeStartElement("sash");
                            writer.writeFloatAttribute$java_lang_String$float("xAxis", sash.getXAxis());
                            writer.writeFloatAttribute$java_lang_String$float("yAxis", sash.getYAxis());
                            writer.writeFloatAttribute$java_lang_String$float("width", sash.getWidth());
                            writer.writeFloatAttribute$java_lang_String$float("startAngle", sash.getStartAngle());
                            writer.writeFloatAttribute$java_lang_String$float("endAngle", sash.getEndAngle());
                            writer.writeEndElement();
                        }
                    }
                }
            } else if (piece != null && piece instanceof <any>HomeShelfUnit){
                const shelf: HomeShelfUnit = <HomeShelfUnit>piece;
                const shelfElevations: number[] = shelf.getShelfElevations();
                if (shelfElevations != null){
                    for(let i: number = 0; i < shelfElevations.length; i++) {{
                        writer.writeStartElement("shelf");
                        writer.writeFloatAttribute$java_lang_String$float("elevation", shelfElevations[i]);
                        writer.writeEndElement();
                    };}
                }
                const shelfBoxes: BoxBounds[] = shelf.getShelfBoxes();
                if (shelfBoxes != null){
                    for(let i: number = 0; i < shelfBoxes.length; i++) {{
                        writer.writeStartElement("shelf");
                        writer.writeFloatAttribute$java_lang_String$float("xLower", shelfBoxes[i].getXLower());
                        writer.writeFloatAttribute$java_lang_String$float("yLower", shelfBoxes[i].getYLower());
                        writer.writeFloatAttribute$java_lang_String$float("zLower", shelfBoxes[i].getZLower());
                        writer.writeFloatAttribute$java_lang_String$float("xUpper", shelfBoxes[i].getXUpper());
                        writer.writeFloatAttribute$java_lang_String$float("yUpper", shelfBoxes[i].getYUpper());
                        writer.writeFloatAttribute$java_lang_String$float("zUpper", shelfBoxes[i].getZUpper());
                        writer.writeEndElement();
                    };}
                }
            }
            this.__parent.writeProperties(writer, piece);
            this.__parent.writeTextStyle(writer, piece.getNameStyle(), "nameStyle");
            this.__parent.writeTexture(writer, piece.getTexture(), null);
            if (piece.getModelMaterials() != null){
                {
                    let array = piece.getModelMaterials();
                    for(let index = 0; index < array.length; index++) {
                        let material = array[index];
                        {
                            this.__parent.writeMaterial(writer, material, piece.getModel());
                        }
                    }
                }
            }
            if (piece.getModelTransformations() != null){
                {
                    let array = piece.getModelTransformations();
                    for(let index = 0; index < array.length; index++) {
                        let transformation = array[index];
                        {
                            writer.writeStartElement("transformation");
                            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("name", transformation.getName(), null);
                            const matrix: number[][] = transformation.getMatrix();
                            const matrixString: string = HomeXMLExporter.floatToString(matrix[0][0]) + " " + HomeXMLExporter.floatToString(matrix[0][1]) + " " + HomeXMLExporter.floatToString(matrix[0][2]) + " " + HomeXMLExporter.floatToString(matrix[0][3]) + " " + HomeXMLExporter.floatToString(matrix[1][0]) + " " + HomeXMLExporter.floatToString(matrix[1][1]) + " " + HomeXMLExporter.floatToString(matrix[1][2]) + " " + HomeXMLExporter.floatToString(matrix[1][3]) + " " + HomeXMLExporter.floatToString(matrix[2][0]) + " " + HomeXMLExporter.floatToString(matrix[2][1]) + " " + HomeXMLExporter.floatToString(matrix[2][2]) + " " + HomeXMLExporter.floatToString(matrix[2][3]);
                            writer.writeAttribute$java_lang_String$java_lang_String("matrix", matrixString);
                            writer.writeEndElement();
                        }
                    }
                }
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomePieceOfFurniture} piece
         */
        public writeChildren(writer?: any, piece?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((piece != null && piece instanceof <any>HomePieceOfFurniture) || piece === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePieceOfFurniture(writer, piece);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((piece != null) || piece === null)) {
                super.writeChildren(writer, piece);
            } else throw new Error('invalid overload');
        }
    }
    PieceOfFurnitureExporter["__class"] = "com.eteks.sweethome3d.io.HomeXMLExporter.PieceOfFurnitureExporter";


    export class HomeXMLExporter$0 extends ObjectXMLExporter<HomeEnvironment> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeEnvironment(writer: XMLWriter, environment: HomeEnvironment) {
            writer.writeColorAttribute("groundColor", environment.getGroundColor());
            writer.writeBooleanAttribute("backgroundImageVisibleOnGround3D", environment.isBackgroundImageVisibleOnGround3D(), false);
            writer.writeColorAttribute("skyColor", environment.getSkyColor());
            writer.writeColorAttribute("lightColor", environment.getLightColor());
            writer.writeFloatAttribute$java_lang_String$float$float("wallsAlpha", environment.getWallsAlpha(), 0);
            writer.writeBooleanAttribute("allLevelsVisible", environment.isAllLevelsVisible(), false);
            writer.writeBooleanAttribute("observerCameraElevationAdjusted", environment.isObserverCameraElevationAdjusted(), true);
            writer.writeColorAttribute("ceillingLightColor", environment.getCeillingLightColor());
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("drawingMode", /* Enum.name */HomeEnvironment.DrawingMode[environment.getDrawingMode()], /* Enum.name */HomeEnvironment.DrawingMode[HomeEnvironment.DrawingMode.FILL]);
            writer.writeFloatAttribute$java_lang_String$float$float("subpartSizeUnderLight", environment.getSubpartSizeUnderLight(), 0);
            writer.writeIntegerAttribute$java_lang_String$int("photoWidth", environment.getPhotoWidth());
            writer.writeIntegerAttribute$java_lang_String$int("photoHeight", environment.getPhotoHeight());
            writer.writeAttribute$java_lang_String$java_lang_String("photoAspectRatio", /* Enum.name */AspectRatio[environment.getPhotoAspectRatio()]);
            writer.writeIntegerAttribute$java_lang_String$int("photoQuality", environment.getPhotoQuality());
            writer.writeIntegerAttribute$java_lang_String$int("videoWidth", environment.getVideoWidth());
            writer.writeAttribute$java_lang_String$java_lang_String("videoAspectRatio", /* Enum.name */AspectRatio[environment.getVideoAspectRatio()]);
            writer.writeIntegerAttribute$java_lang_String$int("videoQuality", environment.getVideoQuality());
            writer.writeFloatAttribute$java_lang_String$float$float("videoSpeed", environment.getVideoSpeed(), 2400.0 / 3600);
            writer.writeIntegerAttribute$java_lang_String$int("videoFrameRate", environment.getVideoFrameRate());
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomeEnvironment} environment
         */
        public writeAttributes(writer?: any, environment?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((environment != null && environment instanceof <any>HomeEnvironment) || environment === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeEnvironment(writer, environment);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((environment != null) || environment === null)) {
                super.writeAttributes(writer, environment);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeEnvironment(writer: XMLWriter, environment: HomeEnvironment) {
            this.__parent.writeProperties(writer, environment);
            if (!/* isEmpty */(environment.getVideoCameraPath().length == 0)){
                {
                    let array = environment.getVideoCameraPath();
                    for(let index = 0; index < array.length; index++) {
                        let camera = array[index];
                        {
                            this.__parent.writeCamera(writer, camera, "cameraPath");
                        }
                    }
                }
            }
            this.__parent.writeTexture(writer, environment.getGroundTexture(), "groundTexture");
            this.__parent.writeTexture(writer, environment.getSkyTexture(), "skyTexture");
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomeEnvironment} environment
         */
        public writeChildren(writer?: any, environment?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((environment != null && environment instanceof <any>HomeEnvironment) || environment === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeEnvironment(writer, environment);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((environment != null) || environment === null)) {
                super.writeChildren(writer, environment);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$1 extends ObjectXMLExporter<BackgroundImage> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_BackgroundImage(writer: XMLWriter, backgroundImage: BackgroundImage) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("image", this.__parent.getExportedContentName(backgroundImage, backgroundImage.getImage()), null);
            writer.writeFloatAttribute$java_lang_String$float("scaleDistance", backgroundImage.getScaleDistance());
            writer.writeFloatAttribute$java_lang_String$float("scaleDistanceXStart", backgroundImage.getScaleDistanceXStart());
            writer.writeFloatAttribute$java_lang_String$float("scaleDistanceYStart", backgroundImage.getScaleDistanceYStart());
            writer.writeFloatAttribute$java_lang_String$float("scaleDistanceXEnd", backgroundImage.getScaleDistanceXEnd());
            writer.writeFloatAttribute$java_lang_String$float("scaleDistanceYEnd", backgroundImage.getScaleDistanceYEnd());
            writer.writeFloatAttribute$java_lang_String$float$float("xOrigin", backgroundImage.getXOrigin(), 0);
            writer.writeFloatAttribute$java_lang_String$float$float("yOrigin", backgroundImage.getYOrigin(), 0);
            writer.writeBooleanAttribute("visible", backgroundImage.isVisible(), true);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {BackgroundImage} backgroundImage
         */
        public writeAttributes(writer?: any, backgroundImage?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((backgroundImage != null && backgroundImage instanceof <any>BackgroundImage) || backgroundImage === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_BackgroundImage(writer, backgroundImage);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((backgroundImage != null) || backgroundImage === null)) {
                super.writeAttributes(writer, backgroundImage);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$2 extends ObjectXMLExporter<HomePrint> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePrint(writer: XMLWriter, print: HomePrint) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("headerFormat", print.getHeaderFormat(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("footerFormat", print.getFooterFormat(), null);
            writer.writeBooleanAttribute("furniturePrinted", print.isFurniturePrinted(), true);
            writer.writeBooleanAttribute("planPrinted", print.isPlanPrinted(), true);
            writer.writeBooleanAttribute("view3DPrinted", print.isView3DPrinted(), true);
            writer.writeFloatAttribute$java_lang_String$java_lang_Float("planScale", print.getPlanScale());
            writer.writeFloatAttribute$java_lang_String$float("paperWidth", print.getPaperWidth());
            writer.writeFloatAttribute$java_lang_String$float("paperHeight", print.getPaperHeight());
            writer.writeFloatAttribute$java_lang_String$float("paperTopMargin", print.getPaperTopMargin());
            writer.writeFloatAttribute$java_lang_String$float("paperLeftMargin", print.getPaperLeftMargin());
            writer.writeFloatAttribute$java_lang_String$float("paperBottomMargin", print.getPaperBottomMargin());
            writer.writeFloatAttribute$java_lang_String$float("paperRightMargin", print.getPaperRightMargin());
            writer.writeAttribute$java_lang_String$java_lang_String("paperOrientation", /* Enum.name */HomePrint.PaperOrientation[print.getPaperOrientation()]);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomePrint} print
         */
        public writeAttributes(writer?: any, print?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((print != null && print instanceof <any>HomePrint) || print === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePrint(writer, print);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((print != null) || print === null)) {
                super.writeAttributes(writer, print);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePrint(writer: XMLWriter, print: HomePrint) {
            const printedLevels: Array<Level> = print.getPrintedLevels();
            if (printedLevels != null){
                for(let index = 0; index < printedLevels.length; index++) {
                    let level = printedLevels[index];
                    {
                        writer.writeStartElement("printedLevel");
                        writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(level));
                        writer.writeEndElement();
                    }
                }
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomePrint} print
         */
        public writeChildren(writer?: any, print?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((print != null && print instanceof <any>HomePrint) || print === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomePrint(writer, print);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((print != null) || print === null)) {
                super.writeChildren(writer, print);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$3 extends ObjectXMLExporter<Compass> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Compass(writer: XMLWriter, compass: Compass) {
            writer.writeFloatAttribute$java_lang_String$float("x", compass.getX());
            writer.writeFloatAttribute$java_lang_String$float("y", compass.getY());
            writer.writeFloatAttribute$java_lang_String$float("diameter", compass.getDiameter());
            writer.writeFloatAttribute$java_lang_String$float("northDirection", compass.getNorthDirection());
            writer.writeFloatAttribute$java_lang_String$float("longitude", compass.getLongitude());
            writer.writeFloatAttribute$java_lang_String$float("latitude", compass.getLatitude());
            writer.writeAttribute$java_lang_String$java_lang_String("timeZone", compass.getTimeZone());
            writer.writeBooleanAttribute("visible", compass.isVisible(), true);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Compass} compass
         */
        public writeAttributes(writer?: any, compass?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((compass != null && compass instanceof <any>Compass) || compass === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Compass(writer, compass);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((compass != null) || compass === null)) {
                super.writeAttributes(writer, compass);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Compass(writer: XMLWriter, compass: Compass) {
            this.__parent.writeProperties(writer, compass);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Compass} compass
         */
        public writeChildren(writer?: any, compass?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((compass != null && compass instanceof <any>Compass) || compass === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Compass(writer, compass);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((compass != null) || compass === null)) {
                super.writeChildren(writer, compass);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$4 extends ObjectXMLExporter<Camera> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Camera(writer: XMLWriter, camera: Camera) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("attribute", this.attributeName, null);
            if (!("observerCamera" === this.attributeName) && !("topCamera" === this.attributeName)){
                writer.writeAttribute$java_lang_String$java_lang_String("id", camera.getId());
            }
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("name", camera.getName(), null);
            writer.writeAttribute$java_lang_String$java_lang_String("lens", /* Enum.name */Camera.Lens[camera.getLens()]);
            writer.writeFloatAttribute$java_lang_String$float("x", camera.getX());
            writer.writeFloatAttribute$java_lang_String$float("y", camera.getY());
            writer.writeFloatAttribute$java_lang_String$float("z", camera.getZ());
            writer.writeFloatAttribute$java_lang_String$float("yaw", camera.getYaw());
            writer.writeFloatAttribute$java_lang_String$float("pitch", camera.getPitch());
            writer.writeFloatAttribute$java_lang_String$float("fieldOfView", camera.getFieldOfView());
            writer.writeLongAttribute$java_lang_String$long("time", camera.getTime());
            if (camera != null && camera instanceof <any>ObserverCamera){
                writer.writeBooleanAttribute("fixedSize", (<ObserverCamera>camera).isFixedSize(), false);
            }
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("renderer", camera.getRenderer(), null);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Camera} camera
         */
        public writeAttributes(writer?: any, camera?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((camera != null && camera instanceof <any>Camera) || camera === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Camera(writer, camera);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((camera != null) || camera === null)) {
                super.writeAttributes(writer, camera);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Camera(writer: XMLWriter, camera: Camera) {
            this.__parent.writeProperties(writer, camera);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Camera} camera
         */
        public writeChildren(writer?: any, camera?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((camera != null && camera instanceof <any>Camera) || camera === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Camera(writer, camera);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((camera != null) || camera === null)) {
                super.writeChildren(writer, camera);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any, private attributeName: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$5 extends ObjectXMLExporter<Level> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Level(writer: XMLWriter, level: Level) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", level.getId());
            writer.writeAttribute$java_lang_String$java_lang_String("name", level.getName());
            writer.writeFloatAttribute$java_lang_String$float("elevation", level.getElevation());
            writer.writeFloatAttribute$java_lang_String$float("floorThickness", level.getFloorThickness());
            writer.writeFloatAttribute$java_lang_String$float("height", level.getHeight());
            writer.writeIntegerAttribute$java_lang_String$int("elevationIndex", level.getElevationIndex());
            writer.writeBooleanAttribute("visible", level.isVisible(), true);
            writer.writeBooleanAttribute("viewable", level.isViewable(), true);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Level} level
         */
        public writeAttributes(writer?: any, level?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((level != null && level instanceof <any>Level) || level === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Level(writer, level);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((level != null) || level === null)) {
                super.writeAttributes(writer, level);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Level(writer: XMLWriter, level: Level) {
            this.__parent.writeProperties(writer, level);
            this.__parent.writeBackgroundImage(writer, level.getBackgroundImage());
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Level} level
         */
        public writeChildren(writer?: any, level?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((level != null && level instanceof <any>Level) || level === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Level(writer, level);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((level != null) || level === null)) {
                super.writeChildren(writer, level);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$6 extends ObjectXMLExporter<HomeMaterial> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeMaterial(writer: XMLWriter, material: HomeMaterial) {
            writer.writeAttribute$java_lang_String$java_lang_String("name", material.getName());
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("key", material.getKey(), null);
            writer.writeColorAttribute("color", material.getColor());
            if (material.getShininess() != null){
                writer.writeFloatAttribute$java_lang_String$java_lang_Float("shininess", material.getShininess());
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomeMaterial} material
         */
        public writeAttributes(writer?: any, material?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((material != null && material instanceof <any>HomeMaterial) || material === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeMaterial(writer, material);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((material != null) || material === null)) {
                super.writeAttributes(writer, material);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeMaterial(writer: XMLWriter, material: HomeMaterial) {
            this.__parent.writeTexture(writer, material.getTexture(), null);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomeMaterial} material
         */
        public writeChildren(writer?: any, material?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((material != null && material instanceof <any>HomeMaterial) || material === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeMaterial(writer, material);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((material != null) || material === null)) {
                super.writeChildren(writer, material);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$7 extends ObjectXMLExporter<Wall> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Wall(writer: XMLWriter, wall: Wall) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", wall.getId());
            if (wall.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(wall.getLevel()));
            }
            if (wall.getWallAtStart() != null){
                const id: string = this.__parent.getId(wall.getWallAtStart());
                if (id != null){
                    writer.writeAttribute$java_lang_String$java_lang_String("wallAtStart", id);
                }
            }
            if (wall.getWallAtEnd() != null){
                const id: string = this.__parent.getId(wall.getWallAtEnd());
                if (id != null){
                    writer.writeAttribute$java_lang_String$java_lang_String("wallAtEnd", id);
                }
            }
            writer.writeFloatAttribute$java_lang_String$float("xStart", wall.getXStart());
            writer.writeFloatAttribute$java_lang_String$float("yStart", wall.getYStart());
            writer.writeFloatAttribute$java_lang_String$float("xEnd", wall.getXEnd());
            writer.writeFloatAttribute$java_lang_String$float("yEnd", wall.getYEnd());
            writer.writeFloatAttribute$java_lang_String$java_lang_Float("height", wall.getHeight());
            writer.writeFloatAttribute$java_lang_String$java_lang_Float("heightAtEnd", wall.getHeightAtEnd());
            writer.writeFloatAttribute$java_lang_String$float("thickness", wall.getThickness());
            writer.writeFloatAttribute$java_lang_String$java_lang_Float("arcExtent", wall.getArcExtent());
            if (wall.getPattern() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("pattern", wall.getPattern().getName());
            }
            writer.writeColorAttribute("topColor", wall.getTopColor());
            writer.writeColorAttribute("leftSideColor", wall.getLeftSideColor());
            writer.writeFloatAttribute$java_lang_String$float$float("leftSideShininess", wall.getLeftSideShininess(), 0);
            writer.writeColorAttribute("rightSideColor", wall.getRightSideColor());
            writer.writeFloatAttribute$java_lang_String$float$float("rightSideShininess", wall.getRightSideShininess(), 0);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Wall} wall
         */
        public writeAttributes(writer?: any, wall?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((wall != null && wall instanceof <any>Wall) || wall === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Wall(writer, wall);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((wall != null) || wall === null)) {
                super.writeAttributes(writer, wall);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Wall(writer: XMLWriter, wall: Wall) {
            this.__parent.writeProperties(writer, wall);
            this.__parent.writeTexture(writer, wall.getLeftSideTexture(), "leftSideTexture");
            this.__parent.writeTexture(writer, wall.getRightSideTexture(), "rightSideTexture");
            this.__parent.writeBaseboard(writer, wall.getLeftSideBaseboard(), "leftSideBaseboard");
            this.__parent.writeBaseboard(writer, wall.getRightSideBaseboard(), "rightSideBaseboard");
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Wall} wall
         */
        public writeChildren(writer?: any, wall?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((wall != null && wall instanceof <any>Wall) || wall === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Wall(writer, wall);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((wall != null) || wall === null)) {
                super.writeChildren(writer, wall);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$8 extends ObjectXMLExporter<Room> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Room(writer: XMLWriter, room: Room) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", room.getId());
            if (room.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(room.getLevel()));
            }
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("name", room.getName(), null);
            writer.writeFloatAttribute$java_lang_String$float$float("nameAngle", room.getNameAngle(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("nameXOffset", room.getNameXOffset(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("nameYOffset", room.getNameYOffset(), -40.0);
            writer.writeBooleanAttribute("areaVisible", room.isAreaVisible(), false);
            writer.writeFloatAttribute$java_lang_String$float$float("areaAngle", room.getAreaAngle(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("areaXOffset", room.getAreaXOffset(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("areaYOffset", room.getAreaYOffset(), 0.0);
            writer.writeBooleanAttribute("floorVisible", room.isFloorVisible(), true);
            writer.writeColorAttribute("floorColor", room.getFloorColor());
            writer.writeFloatAttribute$java_lang_String$float$float("floorShininess", room.getFloorShininess(), 0);
            writer.writeBooleanAttribute("ceilingVisible", room.isCeilingVisible(), true);
            writer.writeColorAttribute("ceilingColor", room.getCeilingColor());
            writer.writeFloatAttribute$java_lang_String$float$float("ceilingShininess", room.getCeilingShininess(), 0);
            writer.writeBooleanAttribute("ceilingFlat", room.isCeilingFlat(), false);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Room} room
         */
        public writeAttributes(writer?: any, room?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((room != null && room instanceof <any>Room) || room === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Room(writer, room);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((room != null) || room === null)) {
                super.writeAttributes(writer, room);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Room(writer: XMLWriter, room: Room) {
            this.__parent.writeProperties(writer, room);
            this.__parent.writeTextStyle(writer, room.getNameStyle(), "nameStyle");
            this.__parent.writeTextStyle(writer, room.getAreaStyle(), "areaStyle");
            this.__parent.writeTexture(writer, room.getFloorTexture(), "floorTexture");
            this.__parent.writeTexture(writer, room.getCeilingTexture(), "ceilingTexture");
            {
                let array = room.getPoints();
                for(let index = 0; index < array.length; index++) {
                    let point = array[index];
                    {
                        writer.writeStartElement("point");
                        writer.writeFloatAttribute$java_lang_String$float("x", point[0]);
                        writer.writeFloatAttribute$java_lang_String$float("y", point[1]);
                        writer.writeEndElement();
                    }
                }
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Room} room
         */
        public writeChildren(writer?: any, room?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((room != null && room instanceof <any>Room) || room === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Room(writer, room);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((room != null) || room === null)) {
                super.writeChildren(writer, room);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$9 extends ObjectXMLExporter<Polyline> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Polyline(writer: XMLWriter, polyline: Polyline) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", polyline.getId());
            if (polyline.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(polyline.getLevel()));
            }
            writer.writeFloatAttribute$java_lang_String$float$float("thickness", polyline.getThickness(), 1.0);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("capStyle", /* Enum.name */Polyline.CapStyle[polyline.getCapStyle()], /* Enum.name */Polyline.CapStyle[Polyline.CapStyle.BUTT]);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("joinStyle", /* Enum.name */Polyline.JoinStyle[polyline.getJoinStyle()], /* Enum.name */Polyline.JoinStyle[Polyline.JoinStyle.MITER]);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("dashStyle", /* Enum.name */Polyline.DashStyle[polyline.getDashStyle()], /* Enum.name */Polyline.DashStyle[Polyline.DashStyle.SOLID]);
            if (polyline.getDashStyle() === Polyline.DashStyle.CUSTOMIZED){
                const dashPattern: { str: string, toString: Function } = { str: "", toString: function() { return this.str; } };
                {
                    let array = polyline.getDashPattern();
                    for(let index = 0; index < array.length; index++) {
                        let dashPart = array[index];
                        {
                            /* append */(sb => { sb.str += <any>HomeXMLExporter.floatToString(dashPart); return sb; })(dashPattern);
                            /* append */(sb => { sb.str += <any>" "; return sb; })(dashPattern);
                        }
                    }
                }
                /* setLength */((sb, length) => sb.str = sb.str.substring(0, length))(dashPattern, /* length */dashPattern.str.length - 1);
                writer.writeAttribute$java_lang_String$java_lang_String("dashPattern", /* toString */dashPattern.str);
            }
            writer.writeFloatAttribute$java_lang_String$float$float("dashOffset", polyline.getDashOffset(), 0.0);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("startArrowStyle", /* Enum.name */Polyline.ArrowStyle[polyline.getStartArrowStyle()], /* Enum.name */Polyline.ArrowStyle[Polyline.ArrowStyle.NONE]);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("endArrowStyle", /* Enum.name */Polyline.ArrowStyle[polyline.getEndArrowStyle()], /* Enum.name */Polyline.ArrowStyle[Polyline.ArrowStyle.NONE]);
            if (polyline.isVisibleIn3D()){
                writer.writeFloatAttribute$java_lang_String$float("elevation", polyline.getElevation());
            }
            writer.writeColorAttribute("color", polyline.getColor());
            writer.writeBooleanAttribute("closedPath", polyline.isClosedPath(), false);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Polyline} polyline
         */
        public writeAttributes(writer?: any, polyline?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((polyline != null && polyline instanceof <any>Polyline) || polyline === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Polyline(writer, polyline);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((polyline != null) || polyline === null)) {
                super.writeAttributes(writer, polyline);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Polyline(writer: XMLWriter, polyline: Polyline) {
            this.__parent.writeProperties(writer, polyline);
            {
                let array = polyline.getPoints();
                for(let index = 0; index < array.length; index++) {
                    let point = array[index];
                    {
                        writer.writeStartElement("point");
                        writer.writeFloatAttribute$java_lang_String$float("x", point[0]);
                        writer.writeFloatAttribute$java_lang_String$float("y", point[1]);
                        writer.writeEndElement();
                    }
                }
            }
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Polyline} polyline
         */
        public writeChildren(writer?: any, polyline?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((polyline != null && polyline instanceof <any>Polyline) || polyline === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Polyline(writer, polyline);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((polyline != null) || polyline === null)) {
                super.writeChildren(writer, polyline);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$10 extends ObjectXMLExporter<DimensionLine> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_DimensionLine(writer: XMLWriter, dimensionLine: DimensionLine) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", dimensionLine.getId());
            if (dimensionLine.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(dimensionLine.getLevel()));
            }
            writer.writeFloatAttribute$java_lang_String$float("xStart", dimensionLine.getXStart());
            writer.writeFloatAttribute$java_lang_String$float("yStart", dimensionLine.getYStart());
            writer.writeFloatAttribute$java_lang_String$float$float("elevationStart", dimensionLine.getElevationStart(), 0);
            writer.writeFloatAttribute$java_lang_String$float("xEnd", dimensionLine.getXEnd());
            writer.writeFloatAttribute$java_lang_String$float("yEnd", dimensionLine.getYEnd());
            writer.writeFloatAttribute$java_lang_String$float$float("elevationEnd", dimensionLine.getElevationEnd(), 0);
            writer.writeFloatAttribute$java_lang_String$float("offset", dimensionLine.getOffset());
            writer.writeFloatAttribute$java_lang_String$float$float("endMarkSize", dimensionLine.getEndMarkSize(), 10);
            writer.writeFloatAttribute$java_lang_String$float$float("pitch", dimensionLine.getPitch(), 0);
            writer.writeColorAttribute("color", dimensionLine.getColor());
            writer.writeBooleanAttribute("visibleIn3D", dimensionLine.isVisibleIn3D(), false);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {DimensionLine} dimensionLine
         */
        public writeAttributes(writer?: any, dimensionLine?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((dimensionLine != null && dimensionLine instanceof <any>DimensionLine) || dimensionLine === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_DimensionLine(writer, dimensionLine);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((dimensionLine != null) || dimensionLine === null)) {
                super.writeAttributes(writer, dimensionLine);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_DimensionLine(writer: XMLWriter, dimensionLine: DimensionLine) {
            this.__parent.writeProperties(writer, dimensionLine);
            this.__parent.writeTextStyle(writer, dimensionLine.getLengthStyle(), "lengthStyle");
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {DimensionLine} dimensionLine
         */
        public writeChildren(writer?: any, dimensionLine?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((dimensionLine != null && dimensionLine instanceof <any>DimensionLine) || dimensionLine === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_DimensionLine(writer, dimensionLine);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((dimensionLine != null) || dimensionLine === null)) {
                super.writeChildren(writer, dimensionLine);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$11 extends ObjectXMLExporter<Label> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Label(writer: XMLWriter, label: Label) {
            writer.writeAttribute$java_lang_String$java_lang_String("id", label.getId());
            if (label.getLevel() != null){
                writer.writeAttribute$java_lang_String$java_lang_String("level", this.__parent.getId(label.getLevel()));
            }
            writer.writeFloatAttribute$java_lang_String$float("x", label.getX());
            writer.writeFloatAttribute$java_lang_String$float("y", label.getY());
            writer.writeFloatAttribute$java_lang_String$float$float("angle", label.getAngle(), 0);
            writer.writeFloatAttribute$java_lang_String$float$float("elevation", label.getElevation(), 0);
            writer.writeFloatAttribute$java_lang_String$java_lang_Float("pitch", label.getPitch());
            writer.writeColorAttribute("color", label.getColor());
            writer.writeColorAttribute("outlineColor", label.getOutlineColor());
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Label} label
         */
        public writeAttributes(writer?: any, label?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((label != null && label instanceof <any>Label) || label === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Label(writer, label);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((label != null) || label === null)) {
                super.writeAttributes(writer, label);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Label(writer: XMLWriter, label: Label) {
            this.__parent.writeProperties(writer, label);
            this.__parent.writeTextStyle(writer, label.getStyle(), null);
            writer.writeStartElement("text");
            writer.writeText(label.getText());
            writer.writeEndElement();
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Label} label
         */
        public writeChildren(writer?: any, label?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((label != null && label instanceof <any>Label) || label === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Label(writer, label);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((label != null) || label === null)) {
                super.writeChildren(writer, label);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$12 extends ObjectXMLExporter<TextStyle> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_TextStyle(writer: XMLWriter, textStyle: TextStyle) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("attribute", this.attributeName, null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("fontName", textStyle.getFontName(), null);
            writer.writeFloatAttribute$java_lang_String$float("fontSize", textStyle.getFontSize());
            writer.writeBooleanAttribute("bold", textStyle.isBold(), false);
            writer.writeBooleanAttribute("italic", textStyle.isItalic(), false);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("alignment", /* Enum.name */TextStyle.Alignment[textStyle.getAlignment()], /* Enum.name */TextStyle.Alignment[TextStyle.Alignment.CENTER]);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {TextStyle} textStyle
         */
        public writeAttributes(writer?: any, textStyle?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((textStyle != null && textStyle instanceof <any>TextStyle) || textStyle === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_TextStyle(writer, textStyle);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((textStyle != null) || textStyle === null)) {
                super.writeAttributes(writer, textStyle);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any, private attributeName: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$13 extends ObjectXMLExporter<Baseboard> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Baseboard(writer: XMLWriter, baseboard: Baseboard) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("attribute", this.attributeName, null);
            writer.writeFloatAttribute$java_lang_String$float("thickness", baseboard.getThickness());
            writer.writeFloatAttribute$java_lang_String$float("height", baseboard.getHeight());
            writer.writeColorAttribute("color", baseboard.getColor());
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Baseboard} baseboard
         */
        public writeAttributes(writer?: any, baseboard?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((baseboard != null && baseboard instanceof <any>Baseboard) || baseboard === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Baseboard(writer, baseboard);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((baseboard != null) || baseboard === null)) {
                super.writeAttributes(writer, baseboard);
            } else throw new Error('invalid overload');
        }

        public writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Baseboard(writer: XMLWriter, baseboard: Baseboard) {
            this.__parent.writeTexture(writer, baseboard.getTexture(), null);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {Baseboard} baseboard
         */
        public writeChildren(writer?: any, baseboard?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((baseboard != null && baseboard instanceof <any>Baseboard) || baseboard === null)) {
                return <any>this.writeChildren$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_Baseboard(writer, baseboard);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((baseboard != null) || baseboard === null)) {
                super.writeChildren(writer, baseboard);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any, private attributeName: any) {
            super();
            this.__parent = __parent;
        }
    }


    export class HomeXMLExporter$14 extends ObjectXMLExporter<HomeTexture> {
        public __parent: any;
        public writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeTexture(writer: XMLWriter, texture: HomeTexture) {
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("attribute", this.attributeName, null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("name", texture.getName(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("creator", texture.getCreator(), null);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("catalogId", texture.getCatalogId(), null);
            writer.writeFloatAttribute$java_lang_String$float("width", texture.getWidth());
            writer.writeFloatAttribute$java_lang_String$float("height", texture.getHeight());
            writer.writeFloatAttribute$java_lang_String$float$float("xOffset", texture.getXOffset(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("yOffset", texture.getYOffset(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("angle", texture.getAngle(), 0.0);
            writer.writeFloatAttribute$java_lang_String$float$float("scale", texture.getScale(), 1.0);
            writer.writeBooleanAttribute("fittingArea", texture.isFittingArea(), false);
            writer.writeBooleanAttribute("leftToRightOriented", texture.isLeftToRightOriented(), true);
            writer.writeAttribute$java_lang_String$java_lang_String$java_lang_String("image", this.__parent.getExportedContentName(texture, texture.getImage()), null);
        }

        /**
         * 
         * @param {XMLWriter} writer
         * @param {HomeTexture} texture
         */
        public writeAttributes(writer?: any, texture?: any) {
            if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((texture != null && texture instanceof <any>HomeTexture) || texture === null)) {
                return <any>this.writeAttributes$com_eteks_sweethome3d_io_XMLWriter$com_eteks_sweethome3d_model_HomeTexture(writer, texture);
            } else if (((writer != null && writer instanceof <any>XMLWriter) || writer === null) && ((texture != null) || texture === null)) {
                super.writeAttributes(writer, texture);
            } else throw new Error('invalid overload');
        }

        constructor(__parent: any, private attributeName: any) {
            super();
            this.__parent = __parent;
        }
    }

}


