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
 */
class HomeXMLExporter extends ObjectXMLExporter<Home> {
    public static readonly __class: string = "com.eteks.sweethome3d.io.HomeXMLExporter";

    /** The names saved for the contents, keyed by their URL (the JS edition's map; Java's keys are the contents). */
    private savedContentNames: HomeXMLExporter.SavedContentNames | null = null;

    /** The ids of the levels written, by identity (Level has no equals). */
    private readonly levelIds: Map<Level, string> = new Map<Level, string>();

    /** The ids of the walls written, by identity (Wall has no equals). */
    private readonly wallIds: Map<Wall, string> = new Map<Wall, string>();

    /**
     * Sets the names that will be saved as XML attribute values for each content (package-private in Java: HomeRecorder.js sets
     * them, keyed by the URL of each content).
     */
    setSavedContentNames(savedContentNames: HomeXMLExporter.SavedContentNames | null): void {
        this.savedContentNames = savedContentNames;
    }

    /**
     * Returns the XML id of the given <code>object</code> that can be referenced by other elements (protected in Java; the exporters
     * of this file's namespace call it, as Java's inner classes do).
     * @throws IllegalArgumentException if the <code>object</code> has no associated id.
     */
    getId(object: Object | null): string | null {
        if (object == null) {
            return null;
        } else if (object instanceof Level) {
            // HashMap.get: null for a level not stored (identity keys: Level has no equals)
            const id = this.levelIds.get(object);
            return id !== undefined ? id : null;
        } else if (object instanceof Wall) {
            const id = this.wallIds.get(object);
            return id !== undefined ? id : null;
        } else {
            // object.getClass().getName(): the Java name of a class of the core, else the name of the constructor
            const type = object.constructor as HomeObject.JavaClass;
            throw new IllegalArgumentException("No Id provided for object of class " + (type.__class != null ? type.__class : type.name));
        }
    }

    /**
     * Writes in XML the <code>home</code> object and the objects that depends on it with the given <code>writer</code>.
     * @java writeElement(com.eteks.sweethome3d.io.XMLWriter,com.eteks.sweethome3d.model.Home)
     */
    public writeElement(writer: XMLWriter, home: Home): void {
        // Store level ids
        for (const level of home.getLevels()) {
            this.levelIds.set(level, level.getId());
        }
        // Store wall ids
        for (const wall of home.getWalls()) {
            this.wallIds.set(wall, wall.getId());
        }
        super.writeElement(writer, home);
    }

    /**
     * Writes as XML attributes some data of <code>home</code> object with the given <code>writer</code>.
     * @java writeAttributes(com.eteks.sweethome3d.io.XMLWriter,com.eteks.sweethome3d.model.Home)
     */
    protected writeAttributes(writer: XMLWriter, home: Home): void {
        home.setVersion(Home.CURRENT_VERSION);
        writer.writeAttribute("version", String(home.getVersion()));
        writer.writeAttribute("name", home.getName(), null);
        writer.writeAttribute("camera", home.getCamera() === home.getObserverCamera() ? "observerCamera" : "topCamera");
        writer.writeAttribute("selectedLevel", this.getId(home.getSelectedLevel()), null);
        writer.writeFloatAttribute("wallHeight", home.getWallHeight());
        writer.writeBooleanAttribute("basePlanLocked", home.isBasePlanLocked(), false);
        if (home.getFurnitureSortedPropertyName() != null) {
            writer.writeAttribute("furnitureSortedProperty", home.getFurnitureSortedPropertyName());
        }
        writer.writeBooleanAttribute("furnitureDescendingSorted", home.isFurnitureDescendingSorted(), false);
    }

    /**
     * Writes as XML elements some objects that depends on of <code>home</code> with the given <code>writer</code>.
     * @java writeChildren(com.eteks.sweethome3d.io.XMLWriter,com.eteks.sweethome3d.model.Home)
     */
    protected writeChildren(writer: XMLWriter, home: Home): void {
        // Write properties in the alphabetic order of their names
        const propertiesNames = home.getPropertyNames().toArray();
        HomeXMLExporter.sortPropertyNames(propertiesNames);
        for (const propertyName of propertiesNames) {
            this.writeProperty(writer, home, propertyName, home.getProperty(propertyName), false);
        }
        // Write furniture visible properties
        for (const property of home.getFurnitureVisiblePropertyNames()) {
            writer.writeStartElement("furnitureVisibleProperty");
            writer.writeAttribute("name", property);
            writer.writeEndElement();
        }
        // Write environment, compass and cameras
        this.writeEnvironment(writer, home.getEnvironment());
        this.writeBackgroundImage(writer, home.getBackgroundImage());
        this.writePrint(writer, home.getPrint());
        this.writeCompass(writer, home.getCompass());
        this.writeCamera(writer, home.getObserverCamera(), "observerCamera");
        this.writeCamera(writer, home.getTopCamera(), "topCamera");
        for (const camera of home.getStoredCameras()) {
            this.writeCamera(writer, camera, "storedCamera");
        }
        // Write Level elements
        for (const level of home.getLevels()) {
            this.writeLevel(writer, level);
        }
        // Write furniture and other home elements
        for (const piece of home.getFurniture()) {
            this.writePieceOfFurniture(writer, piece);
        }
        for (const wall of home.getWalls()) {
            this.writeWall(writer, wall);
        }
        for (const room of home.getRooms()) {
            this.writeRoom(writer, room);
        }
        for (const polyline of home.getPolylines()) {
            this.writePolyline(writer, polyline);
        }
        for (const dimensionLine of home.getDimensionLines()) {
            this.writeDimensionLine(writer, dimensionLine);
        }
        for (const label of home.getLabels()) {
            this.writeLabel(writer, label);
        }
    }

    /**
     * Writes in XML the <code>environment</code> object with the given <code>writer</code>.
     */
    protected writeEnvironment(writer: XMLWriter, environment: HomeEnvironment): void {
        new HomeXMLExporter.HomeXMLExporter$0(this).writeElement(writer, environment);
    }

    /**
     * Writes in XML the <code>background</code> object with the given <code>writer</code> (protected in Java; the level exporter
     * calls it).
     */
    writeBackgroundImage(writer: XMLWriter, backgroundImage: BackgroundImage | null): void {
        if (backgroundImage != null) {
            new HomeXMLExporter.HomeXMLExporter$1(this).writeElement(writer, backgroundImage);
        }
    }

    /**
     * Writes in XML the <code>print</code> object with the given <code>writer</code>.
     */
    protected writePrint(writer: XMLWriter, print: HomePrint | null): void {
        if (print != null) {
            new HomeXMLExporter.HomeXMLExporter$2(this).writeElement(writer, print);
        }
    }

    /**
     * Writes in XML the <code>compass</code> object with the given <code>writer</code>.
     */
    protected writeCompass(writer: XMLWriter, compass: Compass): void {
        new HomeXMLExporter.HomeXMLExporter$3(this).writeElement(writer, compass);
    }

    /**
     * Writes in XML the <code>camera</code> object with the given <code>writer</code> (protected in Java; the environment exporter
     * calls it).
     */
    writeCamera(writer: XMLWriter, camera: Camera | null, attributeName: string | null): void {
        if (camera != null) {
            new HomeXMLExporter.HomeXMLExporter$4(this, attributeName).writeElement(writer, camera);
        }
    }

    /**
     * Writes in XML the <code>level</code> object with the given <code>writer</code>.
     */
    protected writeLevel(writer: XMLWriter, level: Level): void {
        new HomeXMLExporter.HomeXMLExporter$5(this).writeElement(writer, level);
    }

    /**
     * Writes in XML the <code>piece</code> object with the given <code>writer</code> (protected in Java; the piece exporter calls it
     * for the pieces of a group).
     */
    writePieceOfFurniture(writer: XMLWriter, piece: HomePieceOfFurniture): void {
        new HomeXMLExporter.PieceOfFurnitureExporter(this).writeElement(writer, piece);
    }

    /**
     * Writes in XML the <code>material</code> object with the given <code>writer</code> (protected in Java; the piece exporter calls
     * it).
     */
    writeMaterial(writer: XMLWriter, material: HomeMaterial | null, model: Content | null): void {
        if (material != null) {
            new HomeXMLExporter.HomeXMLExporter$6(this).writeElement(writer, material);
        }
    }

    /**
     * Writes in XML the <code>wall</code> object with the given <code>writer</code>.
     */
    protected writeWall(writer: XMLWriter, wall: Wall): void {
        new HomeXMLExporter.HomeXMLExporter$7(this).writeElement(writer, wall);
    }

    /**
     * Writes in XML the <code>room</code> object with the given <code>writer</code>.
     */
    protected writeRoom(writer: XMLWriter, room: Room): void {
        new HomeXMLExporter.HomeXMLExporter$8(this).writeElement(writer, room);
    }

    /**
     * Writes in XML the <code>polyline</code> object with the given <code>writer</code>.
     */
    protected writePolyline(writer: XMLWriter, polyline: Polyline): void {
        new HomeXMLExporter.HomeXMLExporter$9(this).writeElement(writer, polyline);
    }

    /**
     * Writes in XML the <code>dimensionLine</code> object with the given <code>writer</code>.
     */
    protected writeDimensionLine(writer: XMLWriter, dimensionLine: DimensionLine): void {
        new HomeXMLExporter.HomeXMLExporter$10(this).writeElement(writer, dimensionLine);
    }

    /**
     * Writes in XML the <code>label</code> object with the given <code>writer</code>.
     */
    protected writeLabel(writer: XMLWriter, label: Label): void {
        new HomeXMLExporter.HomeXMLExporter$11(this).writeElement(writer, label);
    }

    /**
     * Writes in XML the <code>textStyle</code> object with the given <code>writer</code> (protected in Java; the piece, room,
     * dimension line and label exporters call it).
     */
    writeTextStyle(writer: XMLWriter, textStyle: TextStyle | null, attributeName: string | null): void {
        if (textStyle != null) {
            new HomeXMLExporter.HomeXMLExporter$12(this, attributeName).writeElement(writer, textStyle);
        }
    }

    /**
     * Writes in XML the <code>baseboard</code> object with the given <code>writer</code> (protected in Java; the wall exporter calls
     * it).
     */
    writeBaseboard(writer: XMLWriter, baseboard: Baseboard | null, attributeName: string | null): void {
        if (baseboard != null) {
            new HomeXMLExporter.HomeXMLExporter$13(this, attributeName).writeElement(writer, baseboard);
        }
    }

    /**
     * Writes in XML the <code>texture</code> object with the given <code>writer</code> (protected in Java; the exporters of this
     * file's namespace call it).
     */
    writeTexture(writer: XMLWriter, texture: HomeTexture | null, attributeName: string | null): void {
        if (texture != null) {
            new HomeXMLExporter.HomeXMLExporter$14(this, attributeName).writeElement(writer, texture);
        }
    }

    /**
     * Writes in XML the properties of the <code>HomeObject</code> instance with the given <code>writer</code> (private in Java; the
     * exporters of this file's namespace call it).
     */
    writeProperties(writer: XMLWriter, object: HomeObject): void {
        // Write properties in the alphabetic order of their names
        const propertiesNames = object.getPropertyNames().toArray();
        HomeXMLExporter.sortPropertyNames(propertiesNames);
        for (const propertyName of propertiesNames) {
            const propertyContent = object.isContentProperty(propertyName);
            this.writeProperty(writer, object, propertyName,
                propertyContent ? object.getContentProperty(propertyName) : object.getProperty(propertyName), propertyContent);
        }
    }

    /**
     * Writes in XML the given property.
     */
    private writeProperty(writer: XMLWriter, object: Object, propertyName: string | null, propertyValue: string | Content | null,
                          content: boolean): void {
        if (propertyValue != null) {
            writer.writeStartElement("property");
            writer.writeAttribute("name", propertyName);
            // (Content)propertyValue: a content property's value is a Content (HomeObject.getContentProperty), the other ones a String
            writer.writeAttribute("value", content
                ? this.getExportedContentName(object, propertyValue as Content)
                : propertyValue.toString());
            if (content) {
                writer.writeAttribute("type", ObjectProperty.Type[ObjectProperty.Type.CONTENT]);
            }
            writer.writeEndElement();
        }
    }

    /**
     * Sorts the property names in place in the natural order of Java's <code>Collections.sort(List)</code> (HXE:134, 861): a string's
     * <code>compareTo</code>, which compares UTF-16 code units as JavaScript's default sort does. A null name among two or more
     * throws Java's NullPointerException (defects 226 and 227): the core lists a null name first, as Java's HashMap does
     * (<code>HomeObject.getPropertyNames</code>, <code>Home.getPropertyNames</code>), and Java's sort first compares the second name
     * with the first (ComparableTimSort.countRunAndMakeAscending), <code>String.compareTo(null)</code>. One name is never compared.
     */
    private static sortPropertyNames(names: Array<string | null>): void {
        if (names.length > 1 && names.indexOf(null) >= 0) {
            throw new TypeError('Cannot read field "value" because "anotherString" is null');
        }
        names.sort();
    }

    /**
     * Returns the string value of the given float, except for -1.0, 1.0 or 0.0
     * where -1, 1 and 0 is returned. <code>f</code> is taken as the float nearest it, Java's <code>float</code> parameter, and
     * written as <code>String.valueOf(float)</code> writes it, <code>Float.toString</code> (defect 252). Private in Java; the
     * exporters of this file's namespace call it.
     */
    static floatToString(f: number): string {
        f = Math.fround(f);
        if (Math.abs(f) < 1.0E-6) {
            return "0";
        } else if (Math.abs(f - 1.0) < 1.0E-6) {
            return "1";
        } else if (Math.abs(f + 1.0) < 1.0E-6) {
            return "-1";
        } else {
            return Float.toString(f);
        }
    }

    /**
     * Returns the name of the enum value <code>value</code>, Java's <code>value.name()</code> of a value the model may hold null: a
     * null one throws Java's NullPointerException, whose message names the Java enum class <code>enumClass</code> and the getter
     * <code>getter</code> the value came from (printed by OpenJDK 21). Not Java's: the exporters of this file's namespace call it.
     */
    static enumName(names: { readonly [ordinal: number]: string }, value: number | null, enumClass: string, getter: string): string {
        if (value == null) {
            throw new TypeError('Cannot invoke "' + enumClass + '.name()" because the return value of "' + getter + '()" is null');
        }
        return names[value];
    }

    /**
     * Returns the saved name of the given <code>content</code> owned by an object: the JS edition's replacement
     * (SweetHome3DJSweetAdapter.java:315-325 at bb90e71), null for no content, else the name saved for the content's URL, else that
     * URL (protected in Java; the exporters of this file's namespace call it).
     */
    getExportedContentName(owner: Object | null, content: Content | null): string | null {
        if (content == null) {
            return null;
        }
        // the contents of the JS edition are URL contents (URLContent, HomeURLContent)
        const url = (content as URLContent).getURL();
        if (this.savedContentNames != null) {
            const contentName = this.savedContentNames[url];
            if (contentName != null) {
                return contentName;
            }
        }
        return url;
    }
}

namespace HomeXMLExporter {
    /** The names saved for the contents of a home, keyed by the URL of each content (HomeRecorder.js builds it). */
    export type SavedContentNames = { [url: string]: string };

    /**
     * Default exporter class used to write a piece of furniture in XML.
     */
    export class PieceOfFurnitureExporter extends ObjectXMLExporter<HomePieceOfFurniture> {
        public static readonly __class: string = "com.eteks.sweethome3d.io.HomeXMLExporter.PieceOfFurnitureExporter";

        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the attributes of the piece: those of every piece, then those of its kind.
         * @java writeAttributes(com.eteks.sweethome3d.io.XMLWriter,com.eteks.sweethome3d.model.HomePieceOfFurniture)
         */
        protected writeAttributes(writer: XMLWriter, piece: HomePieceOfFurniture): void {
            writer.writeAttribute("id", piece.getId());
            if (piece.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(piece.getLevel()));
            }
            writer.writeAttribute("catalogId", piece.getCatalogId(), null);
            writer.writeAttribute("name", piece.getName());
            writer.writeAttribute("creator", piece.getCreator(), null);
            writer.writeAttribute("model", this.__parent.getExportedContentName(piece, piece.getModel()), null);
            writer.writeAttribute("icon", this.__parent.getExportedContentName(piece, piece.getIcon()), null);
            writer.writeAttribute("planIcon", this.__parent.getExportedContentName(piece, piece.getPlanIcon()), null);
            writer.writeFloatAttribute("x", piece.getX());
            writer.writeFloatAttribute("y", piece.getY());
            writer.writeFloatAttribute("elevation", piece.getElevation(), 0);
            writer.writeFloatAttribute("angle", piece.getAngle(), 0);
            writer.writeFloatAttribute("pitch", piece.getPitch(), 0);
            writer.writeFloatAttribute("roll", piece.getRoll(), 0);
            writer.writeFloatAttribute("width", piece.getWidth());
            writer.writeFloatAttribute("widthInPlan", piece.getWidthInPlan(), piece.getWidth());
            writer.writeFloatAttribute("depth", piece.getDepth());
            writer.writeFloatAttribute("depthInPlan", piece.getDepthInPlan(), piece.getDepth());
            writer.writeFloatAttribute("height", piece.getHeight());
            writer.writeFloatAttribute("heightInPlan", piece.getHeightInPlan(), piece.getHeight());
            writer.writeIntegerAttribute("modelFlags", piece.getModelFlags(), 0);
            writer.writeBooleanAttribute("modelMirrored", piece.isModelMirrored(), false);
            writer.writeBooleanAttribute("visible", piece.isVisible(), true);
            writer.writeColorAttribute("color", piece.getColor());
            if (piece.getShininess() != null) {
                writer.writeFloatAttribute("shininess", piece.getShininess());
            }
            const modelRotation = piece.getModelRotation();
            const modelRotationString =
                HomeXMLExporter.floatToString(modelRotation[0][0]) + " " + HomeXMLExporter.floatToString(modelRotation[0][1]) + " " + HomeXMLExporter.floatToString(modelRotation[0][2]) + " "
                + HomeXMLExporter.floatToString(modelRotation[1][0]) + " " + HomeXMLExporter.floatToString(modelRotation[1][1]) + " " + HomeXMLExporter.floatToString(modelRotation[1][2]) + " "
                + HomeXMLExporter.floatToString(modelRotation[2][0]) + " " + HomeXMLExporter.floatToString(modelRotation[2][1]) + " " + HomeXMLExporter.floatToString(modelRotation[2][2]);
            writer.writeAttribute("modelRotation", modelRotationString, "1 0 0 0 1 0 0 0 1");
            writer.writeBooleanAttribute("modelCenteredAtOrigin", piece.isModelCenteredAtOrigin(), true);
            writer.writeLongAttribute("modelSize", piece.getModelSize());
            writer.writeAttribute("description", piece.getDescription(), null);
            writer.writeAttribute("information", piece.getInformation(), null);
            writer.writeAttribute("license", piece.getLicense(), null);
            writer.writeBooleanAttribute("movable", piece.isMovable(), true);
            if (!(piece instanceof HomeFurnitureGroup)) {
                if (!(piece instanceof HomeDoorOrWindow)) {
                    writer.writeBooleanAttribute("doorOrWindow", piece.isDoorOrWindow(), false);
                    writer.writeBooleanAttribute("horizontallyRotatable", piece.isHorizontallyRotatable(), true);
                }
                writer.writeBooleanAttribute("resizable", piece.isResizable(), true);
                writer.writeBooleanAttribute("deformable", piece.isDeformable(), true);
                writer.writeBooleanAttribute("texturable", piece.isTexturable(), true);
            }
            if (piece instanceof HomeFurnitureGroup) {
                let price = piece.getPrice();
                // Ignore price of group if one of its children has a price
                for (const groupPiece of piece.getFurniture()) {
                    if (groupPiece.getPrice() != null) {
                        price = null;
                        break;
                    }
                }
                writer.writeBigDecimalAttribute("price", price);
            } else {
                writer.writeBigDecimalAttribute("price", piece.getPrice());
                writer.writeBigDecimalAttribute("valueAddedTaxPercentage", piece.getValueAddedTaxPercentage());
                writer.writeAttribute("currency", piece.getCurrency(), null);
            }
            writer.writeAttribute("staircaseCutOutShape", piece.getStaircaseCutOutShape(), null);
            writer.writeFloatAttribute("dropOnTopElevation", piece.getDropOnTopElevation(), 1);
            writer.writeBooleanAttribute("nameVisible", piece.isNameVisible(), false);
            writer.writeFloatAttribute("nameAngle", piece.getNameAngle(), 0);
            writer.writeFloatAttribute("nameXOffset", piece.getNameXOffset(), 0);
            writer.writeFloatAttribute("nameYOffset", piece.getNameYOffset(), 0);
            if (piece instanceof HomeDoorOrWindow) {
                const doorOrWindow = piece;
                writer.writeFloatAttribute("wallThickness", doorOrWindow.getWallThickness(), 1);
                writer.writeFloatAttribute("wallDistance", doorOrWindow.getWallDistance(), 0);
                writer.writeFloatAttribute("wallWidth", doorOrWindow.getWallWidth(), 1);
                writer.writeFloatAttribute("wallLeft", doorOrWindow.getWallLeft(), 0);
                writer.writeFloatAttribute("wallHeight", doorOrWindow.getWallHeight(), 1);
                writer.writeFloatAttribute("wallTop", doorOrWindow.getWallTop(), 0);
                writer.writeAttribute("cutOutShape", doorOrWindow.getCutOutShape(), null);
                writer.writeBooleanAttribute("wallCutOutOnBothSides", doorOrWindow.isWallCutOutOnBothSides(), false);
                writer.writeBooleanAttribute("widthDepthDeformable", doorOrWindow.isWidthDepthDeformable(), true);
                writer.writeBooleanAttribute("boundToWall", doorOrWindow.isBoundToWall(), true);
            } else if (piece instanceof HomeLight) {
                writer.writeFloatAttribute("power", piece.getPower());
            }
        }

        /**
         * Writes the child elements of the piece: those of its kind, then its properties, name style, texture, materials and
         * transformations.
         * @java writeChildren(com.eteks.sweethome3d.io.XMLWriter,com.eteks.sweethome3d.model.HomePieceOfFurniture)
         */
        protected writeChildren(writer: XMLWriter, piece: HomePieceOfFurniture): void {
            // Write subclass child elements
            if (piece instanceof HomeFurnitureGroup) {
                for (const groupPiece of piece.getFurniture()) {
                    this.__parent.writePieceOfFurniture(writer, groupPiece);
                }
            } else if (piece instanceof HomeLight) {
                for (const lightSource of piece.getLightSources()) {
                    writer.writeStartElement("lightSource");
                    writer.writeFloatAttribute("x", lightSource.getX());
                    writer.writeFloatAttribute("y", lightSource.getY());
                    writer.writeFloatAttribute("z", lightSource.getZ());
                    writer.writeColorAttribute("color", lightSource.getColor());
                    writer.writeFloatAttribute("diameter", lightSource.getDiameter());
                    writer.writeEndElement();
                }
                for (const lightSourceMaterialName of piece.getLightSourceMaterialNames()) {
                    writer.writeStartElement("lightSourceMaterial");
                    writer.writeAttribute("name", lightSourceMaterialName);
                    writer.writeEndElement();
                }
            } else if (piece instanceof HomeDoorOrWindow) {
                for (const sash of piece.getSashes()) {
                    writer.writeStartElement("sash");
                    writer.writeFloatAttribute("xAxis", sash.getXAxis());
                    writer.writeFloatAttribute("yAxis", sash.getYAxis());
                    writer.writeFloatAttribute("width", sash.getWidth());
                    writer.writeFloatAttribute("startAngle", sash.getStartAngle());
                    writer.writeFloatAttribute("endAngle", sash.getEndAngle());
                    writer.writeEndElement();
                }
            } else if (piece instanceof HomeShelfUnit) {
                const shelf = piece;
                const shelfElevations = shelf.getShelfElevations();
                if (shelfElevations != null) {
                    for (let i = 0; i < shelfElevations.length; i++) {
                        writer.writeStartElement("shelf");
                        writer.writeFloatAttribute("elevation", shelfElevations[i]);
                        writer.writeEndElement();
                    }
                }
                const shelfBoxes = shelf.getShelfBoxes();
                if (shelfBoxes != null) {
                    for (let i = 0; i < shelfBoxes.length; i++) {
                        writer.writeStartElement("shelf");
                        writer.writeFloatAttribute("xLower", shelfBoxes[i].getXLower());
                        writer.writeFloatAttribute("yLower", shelfBoxes[i].getYLower());
                        writer.writeFloatAttribute("zLower", shelfBoxes[i].getZLower());
                        writer.writeFloatAttribute("xUpper", shelfBoxes[i].getXUpper());
                        writer.writeFloatAttribute("yUpper", shelfBoxes[i].getYUpper());
                        writer.writeFloatAttribute("zUpper", shelfBoxes[i].getZUpper());
                        writer.writeEndElement();
                    }
                }
            }
            // Write properties, name style, texture, materials and transformations
            this.__parent.writeProperties(writer, piece);
            this.__parent.writeTextStyle(writer, piece.getNameStyle(), "nameStyle");
            this.__parent.writeTexture(writer, piece.getTexture(), null);
            // piece.getModelMaterials() read once (Java reads it twice: a copy of the same array)
            const modelMaterials = piece.getModelMaterials();
            if (modelMaterials != null) {
                for (const material of modelMaterials) {
                    this.__parent.writeMaterial(writer, material, piece.getModel());
                }
            }
            // piece.getModelTransformations() read once (Java reads it twice: a copy of the same array)
            const modelTransformations = piece.getModelTransformations();
            if (modelTransformations != null) {
                for (const transformation of modelTransformations) {
                    writer.writeStartElement("transformation");
                    writer.writeAttribute("name", transformation.getName(), null);
                    const matrix = transformation.getMatrix();
                    const matrixString =
                        HomeXMLExporter.floatToString(matrix[0][0]) + " " + HomeXMLExporter.floatToString(matrix[0][1]) + " " + HomeXMLExporter.floatToString(matrix[0][2]) + " " + HomeXMLExporter.floatToString(matrix[0][3]) + " "
                        + HomeXMLExporter.floatToString(matrix[1][0]) + " " + HomeXMLExporter.floatToString(matrix[1][1]) + " " + HomeXMLExporter.floatToString(matrix[1][2]) + " " + HomeXMLExporter.floatToString(matrix[1][3]) + " "
                        + HomeXMLExporter.floatToString(matrix[2][0]) + " " + HomeXMLExporter.floatToString(matrix[2][1]) + " " + HomeXMLExporter.floatToString(matrix[2][2]) + " " + HomeXMLExporter.floatToString(matrix[2][3]);
                    writer.writeAttribute("matrix", matrixString);
                    writer.writeEndElement();
                }
            }
        }
    }

    /** The exporter of the home's environment (Java's anonymous class of <code>writeEnvironment</code>). */
    export class HomeXMLExporter$0 extends ObjectXMLExporter<HomeEnvironment> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the colors, the transparency of walls, the drawing mode and the photo and video settings of the environment.
         */
        protected writeAttributes(writer: XMLWriter, environment: HomeEnvironment): void {
            writer.writeColorAttribute("groundColor", environment.getGroundColor());
            writer.writeBooleanAttribute("backgroundImageVisibleOnGround3D", environment.isBackgroundImageVisibleOnGround3D(), false);
            writer.writeColorAttribute("skyColor", environment.getSkyColor());
            writer.writeColorAttribute("lightColor", environment.getLightColor());
            writer.writeFloatAttribute("wallsAlpha", environment.getWallsAlpha(), 0);
            writer.writeBooleanAttribute("allLevelsVisible", environment.isAllLevelsVisible(), false);
            writer.writeBooleanAttribute("observerCameraElevationAdjusted", environment.isObserverCameraElevationAdjusted(), true);
            writer.writeColorAttribute("ceillingLightColor", environment.getCeillingLightColor());
            writer.writeAttribute("drawingMode", HomeXMLExporter.enumName(HomeEnvironment.DrawingMode, environment.getDrawingMode(),
                "com.eteks.sweethome3d.model.HomeEnvironment$DrawingMode", "com.eteks.sweethome3d.model.HomeEnvironment.getDrawingMode"), HomeEnvironment.DrawingMode[HomeEnvironment.DrawingMode.FILL]);
            writer.writeFloatAttribute("subpartSizeUnderLight", environment.getSubpartSizeUnderLight(), 0);
            writer.writeIntegerAttribute("photoWidth", environment.getPhotoWidth());
            writer.writeIntegerAttribute("photoHeight", environment.getPhotoHeight());
            writer.writeAttribute("photoAspectRatio", HomeXMLExporter.enumName(AspectRatio, environment.getPhotoAspectRatio(),
                "com.eteks.sweethome3d.model.AspectRatio", "com.eteks.sweethome3d.model.HomeEnvironment.getPhotoAspectRatio"));
            writer.writeIntegerAttribute("photoQuality", environment.getPhotoQuality());
            writer.writeIntegerAttribute("videoWidth", environment.getVideoWidth());
            writer.writeAttribute("videoAspectRatio", AspectRatio[environment.getVideoAspectRatio()]);
            writer.writeIntegerAttribute("videoQuality", environment.getVideoQuality());
            writer.writeFloatAttribute("videoSpeed", environment.getVideoSpeed(), Math.fround(2400 / 3600)); // HXE:203, 2400f / 3600
            writer.writeIntegerAttribute("videoFrameRate", environment.getVideoFrameRate());
        }

        /**
         * Writes the properties of the environment, the cameras of its video path, then its ground and sky textures.
         */
        protected writeChildren(writer: XMLWriter, environment: HomeEnvironment): void {
            this.__parent.writeProperties(writer, environment);
            if (environment.getVideoCameraPath().length !== 0) {
                for (const camera of environment.getVideoCameraPath()) {
                    this.__parent.writeCamera(writer, camera, "cameraPath");
                }
            }
            this.__parent.writeTexture(writer, environment.getGroundTexture(), "groundTexture");
            this.__parent.writeTexture(writer, environment.getSkyTexture(), "skyTexture");
        }
    }

    /** The exporter of a background image (Java's anonymous class of <code>writeBackgroundImage</code>). */
    export class HomeXMLExporter$1 extends ObjectXMLExporter<BackgroundImage> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the image of the background, its scale distance and its ends, its origin and its visibility.
         */
        protected writeAttributes(writer: XMLWriter, backgroundImage: BackgroundImage): void {
            writer.writeAttribute("image", this.__parent.getExportedContentName(backgroundImage, backgroundImage.getImage()), null);
            writer.writeFloatAttribute("scaleDistance", backgroundImage.getScaleDistance());
            writer.writeFloatAttribute("scaleDistanceXStart", backgroundImage.getScaleDistanceXStart());
            writer.writeFloatAttribute("scaleDistanceYStart", backgroundImage.getScaleDistanceYStart());
            writer.writeFloatAttribute("scaleDistanceXEnd", backgroundImage.getScaleDistanceXEnd());
            writer.writeFloatAttribute("scaleDistanceYEnd", backgroundImage.getScaleDistanceYEnd());
            writer.writeFloatAttribute("xOrigin", backgroundImage.getXOrigin(), 0);
            writer.writeFloatAttribute("yOrigin", backgroundImage.getYOrigin(), 0);
            writer.writeBooleanAttribute("visible", backgroundImage.isVisible(), true);
        }
    }

    /** The exporter of the home's print settings (Java's anonymous class of <code>writePrint</code>). */
    export class HomeXMLExporter$2 extends ObjectXMLExporter<HomePrint> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the header and footer formats, what is printed, the plan scale and the paper size, margins and orientation.
         */
        protected writeAttributes(writer: XMLWriter, print: HomePrint): void {
            writer.writeAttribute("headerFormat", print.getHeaderFormat(), null);
            writer.writeAttribute("footerFormat", print.getFooterFormat(), null);
            writer.writeBooleanAttribute("furniturePrinted", print.isFurniturePrinted(), true);
            writer.writeBooleanAttribute("planPrinted", print.isPlanPrinted(), true);
            writer.writeBooleanAttribute("view3DPrinted", print.isView3DPrinted(), true);
            writer.writeFloatAttribute("planScale", print.getPlanScale());
            writer.writeFloatAttribute("paperWidth", print.getPaperWidth());
            writer.writeFloatAttribute("paperHeight", print.getPaperHeight());
            writer.writeFloatAttribute("paperTopMargin", print.getPaperTopMargin());
            writer.writeFloatAttribute("paperLeftMargin", print.getPaperLeftMargin());
            writer.writeFloatAttribute("paperBottomMargin", print.getPaperBottomMargin());
            writer.writeFloatAttribute("paperRightMargin", print.getPaperRightMargin());
            writer.writeAttribute("paperOrientation", HomeXMLExporter.enumName(HomePrint.PaperOrientation, print.getPaperOrientation(),
                "com.eteks.sweethome3d.model.HomePrint$PaperOrientation", "com.eteks.sweethome3d.model.HomePrint.getPaperOrientation"));
        }

        /**
         * Writes a <code>printedLevel</code> element for each printed level, naming its id.
         */
        protected writeChildren(writer: XMLWriter, print: HomePrint): void {
            const printedLevels = print.getPrintedLevels();
            if (printedLevels != null) {
                for (const level of printedLevels) {
                    writer.writeStartElement("printedLevel");
                    writer.writeAttribute("level", this.__parent.getId(level));
                    writer.writeEndElement();
                }
            }
        }
    }

    /** The exporter of the home's compass (Java's anonymous class of <code>writeCompass</code>). */
    export class HomeXMLExporter$3 extends ObjectXMLExporter<Compass> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the location, diameter, north direction, geographic location, time zone and visibility of the compass.
         */
        protected writeAttributes(writer: XMLWriter, compass: Compass): void {
            writer.writeFloatAttribute("x", compass.getX());
            writer.writeFloatAttribute("y", compass.getY());
            writer.writeFloatAttribute("diameter", compass.getDiameter());
            writer.writeFloatAttribute("northDirection", compass.getNorthDirection());
            writer.writeFloatAttribute("longitude", compass.getLongitude());
            writer.writeFloatAttribute("latitude", compass.getLatitude());
            writer.writeAttribute("timeZone", compass.getTimeZone());
            writer.writeBooleanAttribute("visible", compass.isVisible(), true);
        }

        /**
         * Writes the properties of the compass.
         */
        protected writeChildren(writer: XMLWriter, compass: Compass): void {
            this.__parent.writeProperties(writer, compass);
        }
    }

    /** The exporter of a camera (Java's anonymous class of <code>writeCamera</code>, with its <code>attributeName</code>). */
    export class HomeXMLExporter$4 extends ObjectXMLExporter<Camera> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        /** The role of the camera in the home (Java's captured <code>attributeName</code>). */
        private readonly attributeName: string | null;

        public constructor(__parent: HomeXMLExporter, attributeName: string | null) {
            super();
            this.__parent = __parent;
            this.attributeName = attributeName;
        }

        /**
         * Writes the role of the camera, its id unless it is the observer or the top camera, its name, lens, location, angles, field
         * of view, time, whether an observer camera has a fixed size, and its renderer.
         */
        protected writeAttributes(writer: XMLWriter, camera: Camera): void {
            writer.writeAttribute("attribute", this.attributeName, null);
            if (!("observerCamera" === this.attributeName)
                && !("topCamera" === this.attributeName)) {
                writer.writeAttribute("id", camera.getId());
            }
            writer.writeAttribute("name", camera.getName(), null);
            writer.writeAttribute("lens", HomeXMLExporter.enumName(Camera.Lens, camera.getLens(), "com.eteks.sweethome3d.model.Camera$Lens",
                "com.eteks.sweethome3d.model.Camera.getLens"));
            writer.writeFloatAttribute("x", camera.getX());
            writer.writeFloatAttribute("y", camera.getY());
            writer.writeFloatAttribute("z", camera.getZ());
            writer.writeFloatAttribute("yaw", camera.getYaw());
            writer.writeFloatAttribute("pitch", camera.getPitch());
            writer.writeFloatAttribute("fieldOfView", camera.getFieldOfView());
            writer.writeLongAttribute("time", camera.getTime());
            if (camera instanceof ObserverCamera) {
                writer.writeBooleanAttribute("fixedSize", camera.isFixedSize(), false);
            }
            writer.writeAttribute("renderer", camera.getRenderer(), null);
        }

        /**
         * Writes the properties of the camera.
         */
        protected writeChildren(writer: XMLWriter, camera: Camera): void {
            this.__parent.writeProperties(writer, camera);
        }
    }

    /** The exporter of a level (Java's anonymous class of <code>writeLevel</code>). */
    export class HomeXMLExporter$5 extends ObjectXMLExporter<Level> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id, name, elevation, floor thickness, height, elevation index, visibility and viewability of the level.
         */
        protected writeAttributes(writer: XMLWriter, level: Level): void {
            writer.writeAttribute("id", level.getId());
            writer.writeAttribute("name", level.getName());
            writer.writeFloatAttribute("elevation", level.getElevation());
            writer.writeFloatAttribute("floorThickness", level.getFloorThickness());
            writer.writeFloatAttribute("height", level.getHeight());
            writer.writeIntegerAttribute("elevationIndex", level.getElevationIndex());
            writer.writeBooleanAttribute("visible", level.isVisible(), true);
            writer.writeBooleanAttribute("viewable", level.isViewable(), true);
        }

        /**
         * Writes the properties of the level, then its background image.
         */
        protected writeChildren(writer: XMLWriter, level: Level): void {
            this.__parent.writeProperties(writer, level);
            this.__parent.writeBackgroundImage(writer, level.getBackgroundImage());
        }
    }

    /** The exporter of a material of a piece (Java's anonymous class of <code>writeMaterial</code>). */
    export class HomeXMLExporter$6 extends ObjectXMLExporter<HomeMaterial> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the name, key, color and shininess of the material.
         */
        protected writeAttributes(writer: XMLWriter, material: HomeMaterial): void {
            writer.writeAttribute("name", material.getName());
            writer.writeAttribute("key", material.getKey(), null);
            writer.writeColorAttribute("color", material.getColor());
            if (material.getShininess() != null) {
                writer.writeFloatAttribute("shininess", material.getShininess());
            }
        }

        /**
         * Writes the texture of the material.
         */
        protected writeChildren(writer: XMLWriter, material: HomeMaterial): void {
            this.__parent.writeTexture(writer, material.getTexture(), null);
        }
    }

    /** The exporter of a wall (Java's anonymous class of <code>writeWall</code>). */
    export class HomeXMLExporter$7 extends ObjectXMLExporter<Wall> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id and level of the wall, the ids of the walls joined at its start and end, its ends, heights, thickness, arc
         * extent, pattern, and the colors and shininess of its top and sides.
         */
        protected writeAttributes(writer: XMLWriter, wall: Wall): void {
            writer.writeAttribute("id", wall.getId());
            if (wall.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(wall.getLevel()));
            }
            if (wall.getWallAtStart() != null) {
                const id = this.__parent.getId(wall.getWallAtStart());
                // Write wallAtStart attribute only if it's saved in home
                if (id != null) {
                    writer.writeAttribute("wallAtStart", id);
                }
            }
            if (wall.getWallAtEnd() != null) {
                const id = this.__parent.getId(wall.getWallAtEnd());
                // Write wallAtEnd attribute only if it's saved in home
                if (id != null) {
                    writer.writeAttribute("wallAtEnd", id);
                }
            }
            writer.writeFloatAttribute("xStart", wall.getXStart());
            writer.writeFloatAttribute("yStart", wall.getYStart());
            writer.writeFloatAttribute("xEnd", wall.getXEnd());
            writer.writeFloatAttribute("yEnd", wall.getYEnd());
            writer.writeFloatAttribute("height", wall.getHeight());
            writer.writeFloatAttribute("heightAtEnd", wall.getHeightAtEnd());
            writer.writeFloatAttribute("thickness", wall.getThickness());
            writer.writeFloatAttribute("arcExtent", wall.getArcExtent());
            // wall.getPattern() read once (Java reads it twice)
            const pattern = wall.getPattern();
            if (pattern != null) {
                writer.writeAttribute("pattern", pattern.getName());
            }
            writer.writeColorAttribute("topColor", wall.getTopColor());
            writer.writeColorAttribute("leftSideColor", wall.getLeftSideColor());
            writer.writeFloatAttribute("leftSideShininess", wall.getLeftSideShininess(), 0);
            writer.writeColorAttribute("rightSideColor", wall.getRightSideColor());
            writer.writeFloatAttribute("rightSideShininess", wall.getRightSideShininess(), 0);
        }

        /**
         * Writes the properties of the wall, then the textures and baseboards of its sides.
         */
        protected writeChildren(writer: XMLWriter, wall: Wall): void {
            this.__parent.writeProperties(writer, wall);
            this.__parent.writeTexture(writer, wall.getLeftSideTexture(), "leftSideTexture");
            this.__parent.writeTexture(writer, wall.getRightSideTexture(), "rightSideTexture");
            this.__parent.writeBaseboard(writer, wall.getLeftSideBaseboard(), "leftSideBaseboard");
            this.__parent.writeBaseboard(writer, wall.getRightSideBaseboard(), "rightSideBaseboard");
        }
    }

    /** The exporter of a room (Java's anonymous class of <code>writeRoom</code>). */
    export class HomeXMLExporter$8 extends ObjectXMLExporter<Room> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id, level and name of the room, the angles and offsets of its name and area, and the visibility, color and
         * shininess of its floor and ceiling.
         */
        protected writeAttributes(writer: XMLWriter, room: Room): void {
            writer.writeAttribute("id", room.getId());
            if (room.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(room.getLevel()));
            }
            writer.writeAttribute("name", room.getName(), null);
            writer.writeFloatAttribute("nameAngle", room.getNameAngle(), 0);
            writer.writeFloatAttribute("nameXOffset", room.getNameXOffset(), 0);
            writer.writeFloatAttribute("nameYOffset", room.getNameYOffset(), -40);
            writer.writeBooleanAttribute("areaVisible", room.isAreaVisible(), false);
            writer.writeFloatAttribute("areaAngle", room.getAreaAngle(), 0);
            writer.writeFloatAttribute("areaXOffset", room.getAreaXOffset(), 0);
            writer.writeFloatAttribute("areaYOffset", room.getAreaYOffset(), 0);
            writer.writeBooleanAttribute("floorVisible", room.isFloorVisible(), true);
            writer.writeColorAttribute("floorColor", room.getFloorColor());
            writer.writeFloatAttribute("floorShininess", room.getFloorShininess(), 0);
            writer.writeBooleanAttribute("ceilingVisible", room.isCeilingVisible(), true);
            writer.writeColorAttribute("ceilingColor", room.getCeilingColor());
            writer.writeFloatAttribute("ceilingShininess", room.getCeilingShininess(), 0);
            writer.writeBooleanAttribute("ceilingFlat", room.isCeilingFlat(), false);
        }

        /**
         * Writes the properties of the room, its name and area styles, its floor and ceiling textures, then its points.
         */
        protected writeChildren(writer: XMLWriter, room: Room): void {
            this.__parent.writeProperties(writer, room);
            this.__parent.writeTextStyle(writer, room.getNameStyle(), "nameStyle");
            this.__parent.writeTextStyle(writer, room.getAreaStyle(), "areaStyle");
            this.__parent.writeTexture(writer, room.getFloorTexture(), "floorTexture");
            this.__parent.writeTexture(writer, room.getCeilingTexture(), "ceilingTexture");
            for (const point of room.getPoints()) {
                writer.writeStartElement("point");
                writer.writeFloatAttribute("x", point[Objects.checkArrayIndex(0, point.length)]);
                writer.writeFloatAttribute("y", point[Objects.checkArrayIndex(1, point.length)]);
                writer.writeEndElement();
            }
        }
    }

    /** The exporter of a polyline (Java's anonymous class of <code>writePolyline</code>). */
    export class HomeXMLExporter$9 extends ObjectXMLExporter<Polyline> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id, level, thickness, cap, join and dash styles of the polyline, its dash pattern when customized, its dash
         * offset, arrow styles, its elevation when it is visible in 3D, its color and whether its path is closed.
         */
        protected writeAttributes(writer: XMLWriter, polyline: Polyline): void {
            writer.writeAttribute("id", polyline.getId());
            if (polyline.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(polyline.getLevel()));
            }
            writer.writeFloatAttribute("thickness", polyline.getThickness(), 1);
            writer.writeAttribute("capStyle", HomeXMLExporter.enumName(Polyline.CapStyle, polyline.getCapStyle(), "com.eteks.sweethome3d.model.Polyline$CapStyle",
                "com.eteks.sweethome3d.model.Polyline.getCapStyle"), Polyline.CapStyle[Polyline.CapStyle.BUTT]);
            writer.writeAttribute("joinStyle", HomeXMLExporter.enumName(Polyline.JoinStyle, polyline.getJoinStyle(), "com.eteks.sweethome3d.model.Polyline$JoinStyle",
                "com.eteks.sweethome3d.model.Polyline.getJoinStyle"), Polyline.JoinStyle[Polyline.JoinStyle.MITER]);
            writer.writeAttribute("dashStyle", HomeXMLExporter.enumName(Polyline.DashStyle, polyline.getDashStyle(), "com.eteks.sweethome3d.model.Polyline$DashStyle",
                "com.eteks.sweethome3d.model.Polyline.getDashStyle"), Polyline.DashStyle[Polyline.DashStyle.SOLID]);
            if (polyline.getDashStyle() === Polyline.DashStyle.CUSTOMIZED) {
                const dashPattern = new StringBuilder();
                const dashParts = polyline.getDashPattern();
                if (dashParts == null) {
                    // the for-each of HXE:692 reads the length of the array, held in a local javac does not name
                    throw new TypeError('Cannot read the array length because "<local4>" is null');
                }
                for (const dashPart of dashParts) {
                    dashPattern.append(HomeXMLExporter.floatToString(dashPart));
                    dashPattern.append(" ");
                }
                dashPattern.setLength(dashPattern.length() - 1);
                writer.writeAttribute("dashPattern", dashPattern.toString());
            }
            writer.writeFloatAttribute("dashOffset", polyline.getDashOffset(), 0);
            writer.writeAttribute("startArrowStyle", HomeXMLExporter.enumName(Polyline.ArrowStyle, polyline.getStartArrowStyle(),
                "com.eteks.sweethome3d.model.Polyline$ArrowStyle", "com.eteks.sweethome3d.model.Polyline.getStartArrowStyle"), Polyline.ArrowStyle[Polyline.ArrowStyle.NONE]);
            writer.writeAttribute("endArrowStyle", HomeXMLExporter.enumName(Polyline.ArrowStyle, polyline.getEndArrowStyle(),
                "com.eteks.sweethome3d.model.Polyline$ArrowStyle", "com.eteks.sweethome3d.model.Polyline.getEndArrowStyle"), Polyline.ArrowStyle[Polyline.ArrowStyle.NONE]);
            if (polyline.isVisibleIn3D()) {
                writer.writeFloatAttribute("elevation", polyline.getElevation());
            }
            writer.writeColorAttribute("color", polyline.getColor());
            writer.writeBooleanAttribute("closedPath", polyline.isClosedPath(), false);
        }

        /**
         * Writes the properties of the polyline, then its points.
         */
        protected writeChildren(writer: XMLWriter, polyline: Polyline): void {
            this.__parent.writeProperties(writer, polyline);
            for (const point of polyline.getPoints()) {
                writer.writeStartElement("point");
                writer.writeFloatAttribute("x", point[Objects.checkArrayIndex(0, point.length)]);
                writer.writeFloatAttribute("y", point[Objects.checkArrayIndex(1, point.length)]);
                writer.writeEndElement();
            }
        }
    }

    /** The exporter of a dimension line (Java's anonymous class of <code>writeDimensionLine</code>). */
    export class HomeXMLExporter$10 extends ObjectXMLExporter<DimensionLine> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id, level, ends and their elevations, offset, end mark size, pitch, color and 3D visibility of the dimension
         * line.
         */
        protected writeAttributes(writer: XMLWriter, dimensionLine: DimensionLine): void {
            writer.writeAttribute("id", dimensionLine.getId());
            if (dimensionLine.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(dimensionLine.getLevel()));
            }
            writer.writeFloatAttribute("xStart", dimensionLine.getXStart());
            writer.writeFloatAttribute("yStart", dimensionLine.getYStart());
            writer.writeFloatAttribute("elevationStart", dimensionLine.getElevationStart(), 0);
            writer.writeFloatAttribute("xEnd", dimensionLine.getXEnd());
            writer.writeFloatAttribute("yEnd", dimensionLine.getYEnd());
            writer.writeFloatAttribute("elevationEnd", dimensionLine.getElevationEnd(), 0);
            writer.writeFloatAttribute("offset", dimensionLine.getOffset());
            writer.writeFloatAttribute("endMarkSize", dimensionLine.getEndMarkSize(), 10);
            writer.writeFloatAttribute("pitch", dimensionLine.getPitch(), 0);
            writer.writeColorAttribute("color", dimensionLine.getColor());
            writer.writeBooleanAttribute("visibleIn3D", dimensionLine.isVisibleIn3D(), false);
        }

        /**
         * Writes the properties of the dimension line, then its length style.
         */
        protected writeChildren(writer: XMLWriter, dimensionLine: DimensionLine): void {
            this.__parent.writeProperties(writer, dimensionLine);
            this.__parent.writeTextStyle(writer, dimensionLine.getLengthStyle(), "lengthStyle");
        }
    }

    /** The exporter of a label (Java's anonymous class of <code>writeLabel</code>). */
    export class HomeXMLExporter$11 extends ObjectXMLExporter<Label> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        public constructor(__parent: HomeXMLExporter) {
            super();
            this.__parent = __parent;
        }

        /**
         * Writes the id, level, location, angle, elevation, pitch, color and outline color of the label.
         */
        protected writeAttributes(writer: XMLWriter, label: Label): void {
            writer.writeAttribute("id", label.getId());
            if (label.getLevel() != null) {
                writer.writeAttribute("level", this.__parent.getId(label.getLevel()));
            }
            writer.writeFloatAttribute("x", label.getX());
            writer.writeFloatAttribute("y", label.getY());
            writer.writeFloatAttribute("angle", label.getAngle(), 0);
            writer.writeFloatAttribute("elevation", label.getElevation(), 0);
            writer.writeFloatAttribute("pitch", label.getPitch());
            writer.writeColorAttribute("color", label.getColor());
            writer.writeColorAttribute("outlineColor", label.getOutlineColor());
        }

        /**
         * Writes the properties of the label, its style, then its text in a child element.
         */
        protected writeChildren(writer: XMLWriter, label: Label): void {
            this.__parent.writeProperties(writer, label);
            this.__parent.writeTextStyle(writer, label.getStyle(), null);
            // Write text in a child element
            writer.writeStartElement("text");
            writer.writeText(label.getText());
            writer.writeEndElement();
        }
    }

    /** The exporter of a text style (Java's anonymous class of <code>writeTextStyle</code>, with its <code>attributeName</code>). */
    export class HomeXMLExporter$12 extends ObjectXMLExporter<TextStyle> {
        /** The role of the style in the object it belongs to (Java's captured <code>attributeName</code>). */
        private readonly attributeName: string | null;

        public constructor(__parent: HomeXMLExporter, attributeName: string | null) {
            super();
            this.attributeName = attributeName;
        }

        /**
         * Writes the role of the style, its font name and size, whether it is bold or italic, and its alignment.
         */
        protected writeAttributes(writer: XMLWriter, textStyle: TextStyle): void {
            writer.writeAttribute("attribute", this.attributeName, null);
            writer.writeAttribute("fontName", textStyle.getFontName(), null);
            writer.writeFloatAttribute("fontSize", textStyle.getFontSize());
            writer.writeBooleanAttribute("bold", textStyle.isBold(), false);
            writer.writeBooleanAttribute("italic", textStyle.isItalic(), false);
            writer.writeAttribute("alignment", HomeXMLExporter.enumName(TextStyle.Alignment, textStyle.getAlignment(),
                "com.eteks.sweethome3d.model.TextStyle$Alignment", "com.eteks.sweethome3d.model.TextStyle.getAlignment"), TextStyle.Alignment[TextStyle.Alignment.CENTER]);
        }
    }

    /** The exporter of a baseboard (Java's anonymous class of <code>writeBaseboard</code>, with its <code>attributeName</code>). */
    export class HomeXMLExporter$13 extends ObjectXMLExporter<Baseboard> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        /** The side of the wall the baseboard is on (Java's captured <code>attributeName</code>). */
        private readonly attributeName: string | null;

        public constructor(__parent: HomeXMLExporter, attributeName: string | null) {
            super();
            this.__parent = __parent;
            this.attributeName = attributeName;
        }

        /**
         * Writes the side of the baseboard, its thickness, height and color.
         */
        protected writeAttributes(writer: XMLWriter, baseboard: Baseboard): void {
            writer.writeAttribute("attribute", this.attributeName, null);
            writer.writeFloatAttribute("thickness", baseboard.getThickness());
            writer.writeFloatAttribute("height", baseboard.getHeight());
            writer.writeColorAttribute("color", baseboard.getColor());
        }

        /**
         * Writes the texture of the baseboard.
         */
        protected writeChildren(writer: XMLWriter, baseboard: Baseboard): void {
            this.__parent.writeTexture(writer, baseboard.getTexture(), null);
        }
    }

    /** The exporter of a texture (Java's anonymous class of <code>writeTexture</code>, with its <code>attributeName</code>). */
    export class HomeXMLExporter$14 extends ObjectXMLExporter<HomeTexture> {
        /** The home exporter this one belongs to (Java's enclosing instance). */
        private readonly __parent: HomeXMLExporter;

        /** The role of the texture in the object it belongs to (Java's captured <code>attributeName</code>). */
        private readonly attributeName: string | null;

        public constructor(__parent: HomeXMLExporter, attributeName: string | null) {
            super();
            this.__parent = __parent;
            this.attributeName = attributeName;
        }

        /**
         * Writes the role of the texture, its name, creator, catalog id, size, offsets, angle, scale, whether it fits the area and
         * is oriented from left to right, and its image.
         */
        protected writeAttributes(writer: XMLWriter, texture: HomeTexture): void {
            writer.writeAttribute("attribute", this.attributeName, null);
            writer.writeAttribute("name", texture.getName(), null);
            writer.writeAttribute("creator", texture.getCreator(), null);
            writer.writeAttribute("catalogId", texture.getCatalogId(), null);
            writer.writeFloatAttribute("width", texture.getWidth());
            writer.writeFloatAttribute("height", texture.getHeight());
            writer.writeFloatAttribute("xOffset", texture.getXOffset(), 0);
            writer.writeFloatAttribute("yOffset", texture.getYOffset(), 0);
            writer.writeFloatAttribute("angle", texture.getAngle(), 0);
            writer.writeFloatAttribute("scale", texture.getScale(), 1);
            writer.writeBooleanAttribute("fittingArea", texture.isFittingArea(), false);
            writer.writeBooleanAttribute("leftToRightOriented", texture.isLeftToRightOriented(), true);
            writer.writeAttribute("image", this.__parent.getExportedContentName(texture, texture.getImage()), null);
        }
    }
}
