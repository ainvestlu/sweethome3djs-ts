/*
 * Converted from Sweet Home 3D JS 7.5.2's DAELoader.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * DAELoader.js 2017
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
 * Creates a loader for DAE Collada 1.4.1 format as specified by
 * <a href="http://www.khronos.org/files/collada_spec_1_4.pdf">http://www.khronos.org/files/collada_spec_1_4.pdf</a>.
 * All texture coordinates are considered to belong to the same set (for example UVSET0).<br>
 * @author Emmanuel Puybaret
 */
class DAELoader extends ModelLoader {
    public constructor() {
        super("dae");
    }

    /**
     * Returns the text of a content read as a binary string (one character for each byte): decoded as UTF-8 unless its XML declaration
     * names another encoding (in any case): the binary string is then the text of an ISO-8859-1 or US-ASCII document.
     * Bytes that are not UTF-8 in a document that is read as UTF-8 are read as the binary string too, as the base reads them (Java refuses them).
     */
    private static documentText(binary: string): string {
        const declaration = /^\s*<\?xml[^>]*?\sencoding\s*=\s*["']([^"']+)["']/.exec(binary);
        if (declaration != null && declaration[1].toUpperCase() !== "UTF-8") {
            return binary;
        }
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < bytes.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        try {
            return Utf8.decode(bytes, true);
        } catch (ex) {
            return binary;
        }
    }

    /**
     * Parses the given DAE content and calls onmodelloaded asynchronously or
     * returns the scene it describes if onmodelloaded is null.
     * A content that can't be parsed, or that holds a DOCTYPE, gives an empty scene.
     */
    protected parseEntryScene(daeContent: string, daeEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: null, onprogression: ModelLoader.Progression): Group3D;
    protected parseEntryScene(daeContent: string, daeEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: (scene: Node3D) => void, onprogression: ModelLoader.Progression): void;
    protected parseEntryScene(daeContent: string, daeEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: ((scene: Node3D) => void) | null, onprogression: ModelLoader.Progression): Group3D | undefined {
        const sceneRoot = new Group3D();
        const handler = new DAELoader.DAEHandler(sceneRoot, daeEntryName);
        onprogression(ModelLoader.PARSING_MODEL, daeEntryName, 0);
        try {
            XmlReader.parse(DAELoader.documentText(daeContent), handler);
        } catch (ex) {
            sceneRoot.removeAllChildren();
        }
        if (onmodelloaded == null) {
            onprogression(ModelLoader.PARSING_MODEL, daeEntryName, 1);
            return sceneRoot;
        } else {
            setTimeout(() => {
                onprogression(ModelLoader.PARSING_MODEL, daeEntryName, 1);
                onmodelloaded(sceneRoot);
            }, 0);
            return undefined;
        }
    }
}

namespace DAELoader {
    /** The kinds of elements that hold the primitives of a geometry. */
    const PRIMITIVES: string[] = ["triangles", "trifans", "tristrips", "polylist", "polygons", "lines", "linestrips"];

    /** The profiles of the extra techniques that tell a material is double sided. */
    const DOUBLE_SIDED_PROFILES: string[] = ["GOOGLEEARTH", "MAX3D", "MAYA"];

    /**
     * SAX handler for DAE Collada stream.
     */
    export class DAEHandler extends DefaultHandler {
        private readonly sceneRoot: Group3D;
        private readonly daeEntryName: string;

        private readonly parentGroups: Group3D[] = [];
        private readonly parentElements: string[] = [];
        private buffer: string = "";
        private readonly postProcessingBinders: (() => void)[] = [];
        // The transformation of each group of the model in double precision, as Java 3D's TransformGroup keeps it
        private readonly transforms: Map<TransformGroup3D, DoubleMatrix.Matrix> = new Map<TransformGroup3D, DoubleMatrix.Matrix>();

        private readonly textures: Map<string | null, string> = new Map<string | null, string>();
        private readonly effectAppearances: Map<string | null, Appearance3D> = new Map<string | null, Appearance3D>();
        // The appearances that got a material or coloring attributes in the effect that is read
        private readonly coloredAppearances: Map<Appearance3D, boolean> = new Map<Appearance3D, boolean>();
        private readonly materialEffects: Map<string | null, string> = new Map<string | null, string>();
        private readonly materialNames: Map<string | null, string | null> = new Map<string | null, string | null>();
        private readonly surface2DIds: Map<string | null, string> = new Map<string | null, string>();
        private readonly sampler2DIds: Map<string | null, string> = new Map<string | null, string>();
        private readonly geometries: Map<string | null, IndexedGeometryArray3D[]> = new Map<string | null, IndexedGeometryArray3D[]>();
        // Whether the <instance_geometry> that is read pushed a group, which its end tag then pops
        private instanceGeometryPushed = false;
        private readonly sources: Map<string | null, number[]> = new Map<string | null, number[]>();
        private readonly positions: Map<string | null, number[]> = new Map<string | null, number[]>();
        private readonly normals: Map<string | null, number[]> = new Map<string | null, number[]>();
        private readonly textureCoordinates: Map<string | null, number[]> = new Map<string | null, number[]>();
        private readonly floatArrays: Map<string | null, number[]> = new Map<string | null, number[]>();
        private readonly sourceAccessorStrides: Map<number[], number> = new Map<number[], number>();
        private readonly geometryAppearances: Map<IndexedGeometryArray3D, string> = new Map<IndexedGeometryArray3D, string>();
        private facesAndLinesPrimitives: number[][] = [];
        private polygonsPrimitives: number[][] = [];
        private polygonsHoles: number[][][] = [];
        private readonly nodes: Map<string | null, TransformGroup3D> = new Map<string | null, TransformGroup3D>();
        private readonly controllersSkinMeshes: Map<string | null, string> = new Map<string | null, string>();
        // The shared groups that computeBounds is going through: a node that instantiates itself is refused, where the recursion would end at an overflow of the stack
        private readonly measuredSharedGroups: SharedGroup3D[] = [];
        private readonly instantiatedNodes: Map<string, SharedGroup3D> = new Map<string, SharedGroup3D>();
        private readonly visualScenes: Map<string | null, TransformGroup3D> = new Map<string | null, TransformGroup3D>();
        private visualScene: TransformGroup3D | undefined;
        private floats: number[] | null = null;
        private geometryVertices: number[] | null = null;
        private geometryNormals: number[] | null = null;
        private geometryTextureCoordinates: number[] | null = null;
        private vcount: number[] | null = null;
        private transparentColor: number[] | null = null;
        private transparency: number | null = null;

        private inRootAsset: boolean = false;
        private reverseTransparency: boolean = false;
        private imageId: string | null = null;
        private materialId: string | null = null;
        private effectId: string | null = null;
        private newParamSid: string | null = null;
        private inSurface2D: boolean = false;
        private inPhongBlinnOrLambert: boolean = false;
        private techniqueProfile: string | null = null;
        private inConstant: boolean = false;
        private geometryId: string | null = null;
        private meshSourceId: string | null = null;
        private verticesId: string | null = null;
        private floatArrayId: string | null = null;
        private controllerId: string | null = null;
        private geometryAppearance: string | null = null;
        private geometryVertexOffset: number = 0;
        private geometryNormalOffset: number = 0;
        private geometryTextureCoordinatesOffset: number = 0;
        private axis: string | null = null;
        private meterScale: number = 1;
        private floatValue: number = 0;
        private opaque: string | null = null;
        private inputCount: number = 0;

        public constructor(sceneRoot: Group3D, daeEntryName: string) {
            super();
            this.sceneRoot = sceneRoot;
            this.daeEntryName = daeEntryName;
        }

        /**
         * Returns the value of the attribute <code>name</code>, which the element must have.
         */
        private static required(attributes: Attributes, name: string): string {
            const value = attributes.getValue(name);
            if (value == null) {
                throw new SAXException("Missing attribute " + name);
            }
            return value;
        }

        /**
         * Returns the integer in the attribute <code>name</code> of the element.
         */
        private static integer(attributes: Attributes, name: string): number {
            return parseInt(DAEHandler.required(attributes, name));
        }

        /**
         * Returns the element at <code>index</code> of <code>values</code>, which must be one of them.
         */
        private static at(values: number[], index: number): number {
            if (index >= values.length) {
                throw new SAXException("Missing value " + index);
            }
            return values[index];
        }

        /**
         * Returns the group at the top of the stack of the parent groups.
         */
        private topGroup(): Group3D {
            if (this.parentGroups.length === 0) {
                throw new SAXException("No parent group");
            }
            return this.parentGroups[this.parentGroups.length - 1];
        }

        /**
         * Returns the appearance of the effect that is read.
         */
        private effectAppearance(): Appearance3D {
            return this.effectAppearances.get(this.effectId) as Appearance3D;
        }

        public startElement(uri: string, localName: string, name: string, attributes: Attributes): void {
            this.buffer = "";
            const parent = this.parentElements.length === 0
                ? null
                : this.parentElements[this.parentElements.length - 1];

            if (parent == null && "COLLADA" !== name) {
                throw new SAXException("Expected COLLADA element");
            } else if ("COLLADA" === name) {
                const version = DAEHandler.required(attributes, "version");
                if (version.indexOf("1.4") !== 0) {
                    throw new SAXException("Version " + version + " not supported");
                }
            } else if ("COLLADA" === parent && "asset" === name) {
                this.inRootAsset = true;
            } else if ("asset" === parent && "unit" === name) {
                const value = attributes.getValue("meter");
                if (value != null) {
                    this.meterScale = parseFloat(value);
                }
            } else if ("image" === name) {
                this.imageId = attributes.getValue("id");
            } else if ("material" === name) {
                this.materialId = attributes.getValue("id");
                this.materialNames.set(this.materialId, attributes.getValue("name"));
            } else if ("material" === parent && "instance_effect" === name) {
                const effectInstanceUrl = DAEHandler.required(attributes, "url");
                if (effectInstanceUrl.indexOf("#") === 0) {
                    this.materialEffects.set(this.materialId, effectInstanceUrl.substring(1));
                }
            } else if ("effect" === name) {
                this.effectId = attributes.getValue("id");
                this.effectAppearances.set(this.effectId, new Appearance3D());
            } else if (this.effectId != null) {
                this.startEffectElement(name, parent, attributes);
            } else if ("geometry" === name) {
                this.geometryId = attributes.getValue("id");
                this.geometries.set(this.geometryId, []);
            } else if (this.geometryId != null) {
                this.startGeometryElement(name, parent, attributes);
            } else if ("controller" === name) {
                this.controllerId = attributes.getValue("id");
            } else if ("skin" === name) {
                const skinSource = DAEHandler.required(attributes, "source");
                if (skinSource.indexOf("#") === 0) {
                    this.controllersSkinMeshes.set(this.controllerId, skinSource.substring(1));
                }
            } else if ("visual_scene" === name) {
                const visualSceneGroup = new TransformGroup3D();
                this.parentGroups.push(visualSceneGroup);
                this.visualScenes.set(attributes.getValue("id"), visualSceneGroup);
            } else if ("node" === name) {
                const nodeGroup = new TransformGroup3D();
                if (this.parentGroups.length > 0) {
                    // Add node to parent node only for children nodes
                    this.topGroup().addChild(nodeGroup);
                }
                this.parentGroups.push(nodeGroup);
                this.nodes.set(attributes.getValue("id"), nodeGroup);
                const nodeName = attributes.getValue("name");
                if (nodeName != null) {
                    nodeGroup.setName(nodeName);
                }
            } else if ("node" === parent
                       && ("instance_geometry" === name
                           || "instance_controller" === name)) {
                this.startInstanceGeometry(name, attributes);
            } else if ("instance_node" === name) {
                const nodeInstanceUrl = DAEHandler.required(attributes, "url");
                if (nodeInstanceUrl.indexOf("#") === 0) {
                    const nodeInstanceAnchor = nodeInstanceUrl.substring(1);
                    const parentTransformGroup = this.topGroup();
                    this.postProcessingBinders.push((): void => {
                        // Resolve URL at the end of the document
                        let sharedGroup = this.instantiatedNodes.get(nodeInstanceAnchor);
                        if (sharedGroup === undefined) {
                            const node = this.nodes.get(nodeInstanceAnchor);
                            if (node === undefined) {
                                throw new SAXException("Unknown node " + nodeInstanceAnchor);
                            }
                            sharedGroup = new SharedGroup3D();
                            sharedGroup.addChild(node);
                            this.instantiatedNodes.set(nodeInstanceAnchor, sharedGroup);
                        }
                        parentTransformGroup.addChild(new Link3D(sharedGroup));
                    });
                }
            } else if ("instance_material" === name && this.parentGroups.length > 0) {
                this.startInstanceMaterial(attributes);
            } else if ("instance_visual_scene" === name) {
                const visualSceneInstanceUrl = DAEHandler.required(attributes, "url");
                if (visualSceneInstanceUrl.indexOf("#") === 0) {
                    const visualSceneInstanceAnchor = visualSceneInstanceUrl.substring(1);
                    this.postProcessingBinders.push((): void => {
                        // Resolve URL at the end of the document
                        this.visualScene = this.visualScenes.get(visualSceneInstanceAnchor);
                    });
                }
            }
            this.parentElements.push(name);
        }

        /**
         * Handles the start tag of the elements inside an "effect".
         */
        private startEffectElement(name: string, parent: string | null, attributes: Attributes): void {
            if ("profile_COMMON" === parent && "newparam" === name) {
                this.newParamSid = attributes.getValue("sid");
            } else if ("newparam" === parent && "surface" === name
                       && "2D" === attributes.getValue("type")) {
                this.inSurface2D = true;
            } else if ("extra" === parent && "technique" === name) {
                this.techniqueProfile = attributes.getValue("profile");
            } else if ("phong" === name || "blinn" === name) {
                this.inPhongBlinnOrLambert = true;
            } else if ("lambert" === name) {
                this.inPhongBlinnOrLambert = true;
                const appearance = this.coloredEffectAppearance();
                appearance.setSpecularColor(vec3.fromValues(0, 0, 0));
                appearance.setShininess(1);
            } else if ("constant" === name) {
                this.inConstant = true;
            } else if (this.inConstant || this.inPhongBlinnOrLambert
                       && ("transparent" === name)) {
                this.opaque = attributes.getValue("opaque");
                if (this.opaque == null) {
                    this.opaque = "A_ONE";
                }
            } else if ("texture" === name && "diffuse" === parent) {
                const surfaceId = this.sampler2DIds.get(attributes.getValue("texture"));
                const textureId = surfaceId === undefined ? undefined : this.surface2DIds.get(surfaceId);
                const appearance = this.effectAppearance();
                this.postProcessingBinders.push((): void => {
                    // Resolve texture at the end of the document
                    appearance.imageEntryName = this.textures.get(textureId === undefined ? null : textureId);
                });
            }
        }

        /**
         * Returns the appearance of the effect that is read, once it got a material.
         */
        private coloredEffectAppearance(): Appearance3D {
            const appearance = this.effectAppearance();
            this.coloredAppearances.set(appearance, true);
            return appearance;
        }

        /**
         * Handles the start tag of the elements inside a "geometry".
         */
        private startGeometryElement(name: string, parent: string | null, attributes: Attributes): void {
            if ("mesh" === parent && "source" === name) {
                this.meshSourceId = attributes.getValue("id");
            } else if ("mesh" === parent && "vertices" === name) {
                this.verticesId = attributes.getValue("id");
            } else if (this.meshSourceId != null) {
                if ("float_array" === name) {
                    this.floatArrayId = attributes.getValue("id");
                } else if ("technique_common" === parent && "accessor" === name) {
                    const floatArrayAnchor = DAEHandler.required(attributes, "source").substring(1);
                    const stride = attributes.getValue("stride");
                    const floatArray = this.floatArrays.get(floatArrayAnchor);
                    if (floatArray !== undefined) {
                        this.sourceAccessorStrides.set(floatArray, stride != null ? parseInt(stride) : 1);
                    }
                }
            } else if (this.verticesId != null && "input" === name) {
                const source = this.sources.get(DAEHandler.required(attributes, "source").substring(1));
                if (source !== undefined) {
                    const semantic = attributes.getValue("semantic");
                    if ("POSITION" === semantic) {
                        this.positions.set(this.verticesId, source);
                    } else if ("NORMAL" === semantic) {
                        this.normals.set(this.verticesId, source);
                    } else if ("TEXCOORD" === semantic) {
                        this.textureCoordinates.set(this.verticesId, source);
                    }
                }
            } else if (this.verticesId == null && "input" === name) {
                this.startInput(attributes);
            } else if (PRIMITIVES.indexOf(name) >= 0) {
                this.geometryAppearance = attributes.getValue("material");
                this.inputCount = 0;
                this.facesAndLinesPrimitives = [];
                this.polygonsPrimitives = [];
                this.polygonsHoles = [];
                this.vcount = null;
            }
        }

        /**
         * Handles the start tag of an input of a primitive element.
         */
        private startInput(attributes: Attributes): void {
            const sourceAnchor = DAEHandler.required(attributes, "source").substring(1);
            const offset = DAEHandler.integer(attributes, "offset");
            if (this.inputCount < offset + 1) {
                this.inputCount = offset + 1;
            }
            const semantic = attributes.getValue("semantic");
            if ("VERTEX" === semantic) {
                this.geometryVertices = this.positions.get(sourceAnchor) ?? null;
                this.geometryVertexOffset = offset;
                if (this.geometryNormals == null) {
                    this.geometryNormals = this.normals.get(sourceAnchor) ?? null;
                    this.geometryNormalOffset = offset;
                }
                if (this.geometryTextureCoordinates == null) {
                    this.geometryTextureCoordinates = this.textureCoordinates.get(sourceAnchor) ?? null;
                    this.geometryTextureCoordinatesOffset = offset;
                }
            } else if ("NORMAL" === semantic) {
                const source = this.sources.get(sourceAnchor);
                if (source !== undefined) {
                    this.geometryNormals = source;
                    this.geometryNormalOffset = offset;
                }
            } else if ("TEXCOORD" === semantic) {
                const source = this.sources.get(sourceAnchor);
                if (source !== undefined) {
                    this.geometryTextureCoordinates = source;
                    this.geometryTextureCoordinatesOffset = offset;
                }
            }
        }

        /**
         * Handles the start tag of an "instance_geometry" or "instance_controller" of a node.
         */
        private startInstanceGeometry(name: string, attributes: Attributes): void {
            const instanceUrl = DAEHandler.required(attributes, "url");
            // An instance of another document is skipped: it pushes no group, so its end tag pops none (P5-T5b-3)
            this.instanceGeometryPushed = instanceUrl.indexOf("#") === 0;
            if (this.instanceGeometryPushed) {
                const inInstanceController = "instance_controller" === name;
                const instanceAnchor = instanceUrl.substring(1);
                const nodeName = attributes.getValue("name");
                const parentGroup = new Group3D();
                this.topGroup().addChild(parentGroup);
                this.parentGroups.push(parentGroup);
                this.postProcessingBinders.push((): void => {
                    let nameSuffix = 0;
                    // Resolve URL at the end of the document
                    const geometriesAnchor = inInstanceController ? this.controllersSkinMeshes.get(instanceAnchor) : instanceAnchor;
                    const geometries = geometriesAnchor === undefined ? undefined : this.geometries.get(geometriesAnchor);
                    if (geometries === undefined) {
                        throw new SAXException("Unknown geometry " + instanceAnchor);
                    }
                    for (let i = 0; i < geometries.length; i++) {
                        const shape = new Shape3D(geometries[i]);
                        parentGroup.addChild(shape);
                        // Give a name to shape
                        if (nodeName != null) {
                            shape.setName(nameSuffix === 0 ? nodeName : nodeName + "_" + nameSuffix);
                            nameSuffix++;
                        }
                    }
                });
            }
        }

        /**
         * Handles the start tag of an "instance_material" of a node.
         */
        private startInstanceMaterial(attributes: Attributes): void {
            const materialInstanceTarget = DAEHandler.required(attributes, "target");
            if (materialInstanceTarget.indexOf("#") === 0) {
                const materialInstanceAnchor = materialInstanceTarget.substring(1);
                const materialInstanceSymbol = attributes.getValue("symbol");
                const group = this.topGroup();
                this.postProcessingBinders.push((): void => {
                    const effectId = this.materialEffects.get(materialInstanceAnchor);
                    const appearance = effectId === undefined ? undefined : this.effectAppearances.get(effectId);
                    if (appearance === undefined) {
                        throw new SAXException("Unknown material " + materialInstanceAnchor);
                    }
                    if (!this.updateShapeAppearance(group, appearance, materialInstanceSymbol, false)) {
                        this.updateShapeAppearance(group, appearance, materialInstanceSymbol, true);
                    }
                    appearance.setName(this.materialNames.get(materialInstanceAnchor) ?? null);
                });
            }
        }

        /**
         * Sets the appearance of the shapes under <code>node</code> that have the geometries of the symbol (or of every shape if <code>forceUpdate</code> is true),
         * and returns true if one shape was changed.
         */
        private updateShapeAppearance(node: Node3D, appearance: Appearance3D, symbol: string | null, forceUpdate: boolean): boolean {
            if (node instanceof Group3D) {
                let updated = false;
                const children = node.getChildren();
                for (let i = 0; i < children.length; i++) {
                    updated = this.updateShapeAppearance(children[i], appearance, symbol, forceUpdate) || updated;
                }
                return updated;
            } else if (node instanceof Link3D) {
                return this.updateShapeAppearance(node.getSharedGroup() as SharedGroup3D, appearance, symbol, forceUpdate);
            } else if (node instanceof Shape3D) {
                if (forceUpdate
                        || symbol === this.geometryAppearances.get(node.getGeometries()[0])) {
                    node.setAppearance(appearance);
                    return true;
                }
            }
            return false;
        }

        public characters(ch: string, start: number, length: number): void {
            this.buffer += ch.substring(start, start + length);
        }

        public endElement(uri: string, localName: string, name: string): void {
            this.parentElements.pop();
            const parent = this.parentElements.length === 0
                ? null
                : this.parentElements[this.parentElements.length - 1];

            if ("color" === name
                    || "float_array" === name
                    || "matrix" === name
                    || "rotate" === name
                    || "scale" === name
                    || "translate" === name) {
                const floatValues = this.getCharacters().split(/\s/);
                const floats: number[] = [];
                for (let i = 0; i < floatValues.length; i++) {
                    if (floatValues[i].length > 0) {
                        floats.push(DAEHandler.parseFloatOrZero(floatValues[i]));
                    }
                }
                this.floats = floats;
                if (this.floatArrayId != null) {
                    this.floatArrays.set(this.floatArrayId, floats);
                    this.floatArrayId = null;
                }
            } else if ("float" === name) {
                this.floatValue = parseFloat(this.getCharacters());
            }

            if (this.inRootAsset) {
                this.handleRootAssetElementsEnd(name);
            } else if ("image" === name) {
                this.imageId = null;
            } else if (this.imageId != null) {
                this.handleImageElementsEnd(name);
            } else if ("material" === name) {
                this.materialId = null;
            } else if ("effect" === name) {
                this.effectId = null;
            } else if (this.effectId != null) {
                this.handleEffectElementsEnd(name, parent);
            } else if ("geometry" === name) {
                this.geometryId = null;
            } else if (this.geometryId != null) {
                this.handleGeometryElementsEnd(name, parent);
            } else if ("controller" === name) {
                this.controllerId = null;
            } else if ("visual_scene" === name
                       || "node" === name
                       || "node" === parent && "instance_geometry" === name && this.instanceGeometryPushed) {
                this.parentGroups.pop();
            } else if ("matrix" === name) {
                const values = this.floatValues(16);
                this.mulTransformGroup(DoubleMatrix.fromRows(values));
            } else if ("node" === parent && "rotate" === name) {
                const values = this.floatValues(4);
                this.mulTransformGroup(DoubleMatrix.rotation(values[0], values[1], values[2], Math.fround(values[3] * Math.PI / 180)));
            } else if ("scale" === name) {
                const values = this.floatValues(3);
                this.mulTransformGroup(DoubleMatrix.scaling(values[0], values[1], values[2]));
            } else if ("node" === parent && "translate" === name) {
                const values = this.floatValues(3);
                this.mulTransformGroup(DoubleMatrix.translation(values[0], values[1], values[2]));
            }
        }

        /**
         * Returns the number read as Java's <code>Float.parseFloat</code> does, or 0 if the text is not a number (it may happen with some bad DAE files).
         */
        private static parseFloatOrZero(text: string): number {
            try {
                return Floats.parseFloat(text);
            } catch (ex) {
                return 0;
            }
        }

        /**
         * Returns the last numbers read, which must be at least <code>count</code>.
         */
        private floatValues(count: number): number[] {
            const floats = this.floats as number[];
            DAEHandler.at(floats, count - 1);
            return floats;
        }

        /**
         * Returns the trimmed string of last element value.
         */
        private getCharacters(): string {
            return this.buffer.trim();
        }

        /**
         * Handles the end tag of elements children of root "asset".
         */
        private handleRootAssetElementsEnd(name: string): void {
            if ("asset" === name) {
                this.inRootAsset = false;
            } else if ("up_axis" === name) {
                this.axis = this.getCharacters();
            } else if ("authoring_tool" === name) {
                const tool = this.getCharacters();
                // Try to detect if DAE file was created by Google SketchUp version < 7.1
                if (tool.indexOf("Google SketchUp") === 0) {
                    const sketchUpVersion = tool.substring("Google SketchUp".length).trim();
                    if (sketchUpVersion.length > 0) {
                        const dotIndex = sketchUpVersion.indexOf(".");
                        const majorVersionString = dotIndex === -1
                            ? sketchUpVersion : sketchUpVersion.substring(0, dotIndex);
                        const majorVersion = parseInt(majorVersionString);
                        if (majorVersion < 7
                                || (majorVersion === 7
                                    && (dotIndex >= sketchUpVersion.length - 1 // No subversion
                                        || sketchUpVersion.charAt(dotIndex + 1) < "1"))) {
                            // From http://www.collada.org/public_forum/viewtopic.php?f=12&t=1667
                            // let's reverse transparency
                            this.reverseTransparency = true;
                        }
                    }
                }
            }
        }

        /**
         * Handles the end tag of elements children of "image".
         */
        private handleImageElementsEnd(name: string): void {
            if ("init_from" === name) {
                let imageName = this.getCharacters();
                if (imageName.indexOf("./") === 0) {
                    // Remove leading dot
                    imageName = imageName.substring(2);
                }
                if (this.daeEntryName.lastIndexOf("/") >= 0) {
                    // Build imageName path simplifying .. relative paths if necessary
                    const daeEntryNameParts = this.daeEntryName.split("/");
                    const imageNameParts = imageName.split("/");
                    daeEntryNameParts.splice(daeEntryNameParts.length - 1, 1);
                    while (imageNameParts[0] === ".." || imageNameParts[0] === ".") {
                        if (imageNameParts[0] === "..") {
                            daeEntryNameParts.splice(daeEntryNameParts.length - 1, 1);
                        }
                        imageNameParts.splice(0, 1);
                    }
                    imageName = daeEntryNameParts.concat(imageNameParts).join("/");
                }
                this.textures.set(this.imageId, imageName);
            } else if ("data" === name) {
                throw new SAXException("<data> not supported");
            }
        }

        /**
         * Handles the end tag of elements children of "effect".
         */
        private handleEffectElementsEnd(name: string, parent: string | null): void {
            if ("profile_COMMON" === parent && "newparam" === name) {
                this.newParamSid = null;
            } else if ("newparam" === parent && "surface" === name) {
                this.inSurface2D = false;
            } else if (this.newParamSid != null) {
                if (this.inSurface2D && "init_from" === name) {
                    this.surface2DIds.set(this.newParamSid, this.getCharacters());
                } else if ("sampler2D" === parent && "source" === name) {
                    this.sampler2DIds.set(this.newParamSid, this.getCharacters());
                }
            } else if ("extra" === parent && "technique" === name) {
                this.techniqueProfile = null;
            } else if ("phong" === name || "blinn" === name
                       || "lambert" === name || "constant" === name) {
                this.handleShadingEnd(name);
            } else if (this.inConstant || this.inPhongBlinnOrLambert) {
                this.handleColorOrFloatEnd(name, parent);
            } else if ("double_sided" === name
                       && "1" === this.getCharacters()
                       && this.techniqueProfile != null
                       && DOUBLE_SIDED_PROFILES.indexOf(this.techniqueProfile) >= 0) {
                this.effectAppearance().setCullFace(Appearance3D.CULL_NONE);
            }
        }

        /**
         * Handles the end tag of the shading model of an effect: its transparency and the default colors.
         */
        private handleShadingEnd(name: string): void {
            const f = Math.fround;
            const transparentColor = this.transparentColor;
            let transparencyValue: number;
            if (transparentColor != null) {
                if ("RGB_ZERO" === this.opaque) {
                    transparencyValue = f(f(f(DAEHandler.at(transparentColor, 0) * f(0.212671)) + f(DAEHandler.at(transparentColor, 1) * f(0.715160)))
                        + f(DAEHandler.at(transparentColor, 2) * f(0.072169)));
                    if (this.transparency != null) {
                        transparencyValue = f(transparencyValue * this.transparency);
                    }
                } else { // A_ONE
                    if (this.transparency != null) {
                        transparencyValue = f(1 - f(DAEHandler.at(transparentColor, 3) * this.transparency));
                    } else {
                        transparencyValue = f(1 - DAEHandler.at(transparentColor, 3));
                    }
                    if (this.reverseTransparency) {
                        transparencyValue = f(1 - transparencyValue);
                    }
                }
            } else {
                transparencyValue = 0;
            }
            const appearance = this.effectAppearance();
            if (transparencyValue > 0) {
                appearance.setTransparency(transparencyValue); // 0 means opaque
            }
            // Set default color if it doesn't exist yet
            if (!this.coloredAppearances.has(appearance)) {
                const defaultColor = transparentColor != null
                    ? vec3.fromValues(DAEHandler.at(transparentColor, 0), DAEHandler.at(transparentColor, 1), DAEHandler.at(transparentColor, 2))
                    : vec3.fromValues(0, 0, 0);
                appearance.setAmbientColor(defaultColor);
                appearance.setDiffuseColor(defaultColor);
                appearance.setSpecularColor(defaultColor);
                appearance.setShininess(1);
                if ("constant" === name) {
                    // Set illumination to 0 for coloring attributes effect
                    appearance.setIllumination(0);
                }
            }
            this.transparentColor = null;
            this.transparency = null;

            this.inPhongBlinnOrLambert = false;
            this.inConstant = false;
        }

        /**
         * Handles the end tag of a color or a float inside the shading model of an effect.
         */
        private handleColorOrFloatEnd(name: string, parent: string | null): void {
            const floats = this.floats as number[];
            if ("color" === name) {
                if ("emission" === parent) {
                    const color = vec3.fromValues(DAEHandler.at(floats, 0), DAEHandler.at(floats, 1), DAEHandler.at(floats, 2));
                    const appearance = this.coloredEffectAppearance();
                    if (this.inPhongBlinnOrLambert) {
                        appearance.setEmissiveColor(color);
                    } else { // inConstant
                        appearance.setDiffuseColor(color);
                        // Set illumination to 0 for coloring attributes effect
                        appearance.setIllumination(0);
                    }
                } else if ("ambient" === parent) {
                    this.coloredEffectAppearance().setAmbientColor(vec3.fromValues(DAEHandler.at(floats, 0), DAEHandler.at(floats, 1), DAEHandler.at(floats, 2)));
                } else if ("diffuse" === parent) {
                    this.coloredEffectAppearance().setDiffuseColor(vec3.fromValues(DAEHandler.at(floats, 0), DAEHandler.at(floats, 1), DAEHandler.at(floats, 2)));
                } else if ("specular" === parent) {
                    this.coloredEffectAppearance().setSpecularColor(vec3.fromValues(DAEHandler.at(floats, 0), DAEHandler.at(floats, 1), DAEHandler.at(floats, 2)));
                } else if ("transparent" === parent) {
                    this.transparentColor = floats;
                }
            } else if ("float" === name) {
                if ("shininess" === parent) {
                    this.coloredEffectAppearance().setShininess(this.floatValue);
                } else if ("transparency" === parent) {
                    this.transparency = this.floatValue;
                }
            }
        }

        /**
         * Handles the end tag of elements children of "geometry".
         */
        private handleGeometryElementsEnd(name: string, parent: string | null): void {
            if ("mesh" === parent && "source" === name) {
                if (this.floats != null) {
                    this.sources.set(this.meshSourceId, this.floats);
                    this.floats = null;
                }
                this.meshSourceId = null;
            } else if ("mesh" === parent && "vertices" === name) {
                this.verticesId = null;
            } else if ("p" === name
                       || "h" === name
                       || "vcount" === name) {
                // Get integers
                const intValues = this.getCharacters().split(/\s/);
                const integers: number[] = [];
                for (let i = 0; i < intValues.length; i++) {
                    if (intValues[i].length > 0) {
                        integers.push(parseInt(intValues[i]));
                    }
                }

                if ("ph" !== parent && "p" === name) {
                    this.facesAndLinesPrimitives.push(integers);
                } else if ("vcount" === name) {
                    this.vcount = integers;
                } else if ("ph" === parent) {
                    if ("p" === name) {
                        this.polygonsPrimitives.push(integers);
                    } else if ("h" === name) {
                        if (this.polygonsPrimitives.length > this.polygonsHoles.length) {
                            this.polygonsHoles.push([]);
                        }
                        this.polygonsHoles[this.polygonsPrimitives.length - 1].push(integers);
                    }
                }
            } else if (PRIMITIVES.indexOf(name) >= 0
                       // Ignore geometries with missing vertices
                       && this.geometryVertices != null) {
                const geometry = "lines" === name || "linestrips" === name
                    ? this.getLinesGeometry(name, this.geometryVertices)
                    : this.getFacesGeometry(name, this.geometryVertices);
                if (geometry != null) {
                    (this.geometries.get(this.geometryId) as IndexedGeometryArray3D[]).push(geometry);
                    if (this.geometryAppearance != null) {
                        this.geometryAppearances.set(geometry, this.geometryAppearance);
                    }
                }
                this.geometryAppearance = null;
                this.geometryVertices = null;
                this.geometryNormals = null;
                this.geometryTextureCoordinates = null;
                this.facesAndLinesPrimitives = [];
                this.polygonsPrimitives = [];
                this.polygonsHoles = [];
                this.vcount = null;
            }
        }

        /**
         * Returns the vectors of <code>size</code> floats of <code>values</code>, in the order of their definition.
         */
        private static vectors(values: number[], size: number, stride: number = size): Float32Array[] {
            const vectors: Float32Array[] = [];
            for (let i = 0; i + size <= values.length; i += stride) {
                vectors.push(size === 3
                    ? vec3.fromValues(values[i], values[i + 1], values[i + 2])
                    : vec2.fromValues(values[i], values[i + 1]));
            }
            return vectors;
        }

        /**
         * Returns which entries of the lists of <code>indices</code> (read together: the n-th entry of each is one corner) lie outside the range of their
         * list (<code>counts</code>), or <code>null</code> when every one is in range. The lists are scanned once and nothing is allocated for good indices.
         * A list with no entry is not checked; an entry a list lacks is bad.
         */
        private static badEntries(counts: number[], indices: number[][]): boolean[] | null {
            let bad: boolean[] | null = null;
            const length = indices[0].length;
            for (let l = 0; l < indices.length; l++) {
                const list = indices[l];
                if (list.length > 0) {
                    for (let k = 0; k < length; k++) {
                        if (!(list[k] >= 0 && list[k] < counts[l])) {
                            if (bad == null) {
                                bad = [];
                            }
                            bad[k] = true;
                        }
                    }
                }
            }
            return bad;
        }

        /**
         * Appends to each list of <code>out</code> the entries from <code>start</code> to <code>end</code> excluded of the same list of <code>indices</code>.
         */
        private static appendRange(out: number[][], indices: number[][], start: number, end: number): void {
            for (let l = 0; l < indices.length; l++) {
                for (let k = start; k < end && indices[l].length > 0; k++) {
                    out[l].push(indices[l][k]);
                }
            }
        }

        /**
         * Returns <code>indices</code> without the units (faces or segments, one after the other: <code>sizes</code> entries each, or <code>unitSize</code>
         * when <code>sizes</code> is null) that hold a bad entry, with the sizes of the units kept, or <code>null</code> when nothing is bad (P5-T5b-10).
         */
        private static keepValidUnits(sizes: number[] | null, unitSize: number, counts: number[], indices: number[][]): { sizes: number[]; indices: number[][] } | null {
            const bad = DAEHandler.badEntries(counts, indices);
            if (bad == null) {
                return null;
            }
            const kept = { sizes: [] as number[], indices: indices.map((): number[] => []) };
            const length = indices[0].length;
            let start = 0;
            for (let u = 0; sizes != null ? u < sizes.length : start + unitSize <= length; u++) {
                const size = sizes != null ? sizes[u] : unitSize;
                let valid = true;
                for (let k = start; k < start + size && valid; k++) {
                    valid = bad[k] !== true;
                }
                if (valid) {
                    kept.sizes.push(size);
                    DAEHandler.appendRange(kept.indices, indices, start, start + size);
                }
                start += size;
            }
            return kept;
        }

        /**
         * Returns the triangles of the strips (or fans, when <code>fan</code> is true) of <code>stripCounts</code> entries that use no bad entry, written out as
         * a list of triangles in the order the page draws them (the odd triangles of a strip have their last two corners swapped), so that a kept triangle keeps its winding
         * wherever it stands in its strip; <code>null</code> when nothing is bad (P5-T5b-10).
         */
        private static keepValidTriangles(fan: boolean, stripCounts: number[], counts: number[], indices: number[][]): number[][] | null {
            const bad = DAEHandler.badEntries(counts, indices);
            if (bad == null) {
                return null;
            }
            const kept = indices.map((): number[] => []);
            let start = 0;
            for (const stripCount of stripCounts) {
                for (let k = 0; k < stripCount - 2; k++) {
                    const first = fan ? start : start + k;
                    const second = fan ? start + k + 1 : start + k + (k % 2 === 0 ? 1 : 2);
                    const third = fan ? start + k + 2 : start + k + (k % 2 === 0 ? 2 : 1);
                    if (bad[first] !== true && bad[second] !== true && bad[third] !== true) {
                        DAEHandler.appendRange(kept, indices, first, first + 1);
                        DAEHandler.appendRange(kept, indices, second, second + 1);
                        DAEHandler.appendRange(kept, indices, third, third + 1);
                    }
                }
                start += stripCount;
            }
            return kept;
        }

        /**
         * Returns the triangles or polygons geometry matching the read values,
         * or null for a primitive with no index (P5-T5b-2: it is left out and the rest of the file loads).
         */
        private getFacesGeometry(name: string, geometryVertices: number[]): IndexedGeometryArray3D | null {
            let primitiveType: number;
            if ("triangles" === name) {
                primitiveType = GeometryInfo3D.TRIANGLE_ARRAY;
            } else if ("trifans" === name) {
                primitiveType = GeometryInfo3D.TRIANGLE_FAN_ARRAY;
            } else if ("tristrips" === name) {
                primitiveType = GeometryInfo3D.TRIANGLE_STRIP_ARRAY;
            } else {
                primitiveType = GeometryInfo3D.POLYGON_ARRAY;
            }

            const coordinateIndices = this.getIndices(this.geometryVertexOffset);
            if (coordinateIndices.length === 0) {
                return null;
            }
            const coordinates = DAEHandler.vectors(geometryVertices, 3);
            const normals = this.geometryNormals != null ? DAEHandler.vectors(this.geometryNormals, 3) : null;
            const textureCoordinates = this.geometryTextureCoordinates != null ? this.getTextureCoordinates(this.geometryTextureCoordinates) : null;
            const normalIndices = normals != null ? this.getIndices(this.geometryNormalOffset) : [];
            const textureCoordinateIndices = textureCoordinates != null ? this.getIndices(this.geometryTextureCoordinatesOffset) : [];

            let stripCounts: number[] | null = null;
            if ("tristrips" === name
                    || "trifans" === name) {
                stripCounts = [];
                for (let i = 0; i < this.facesAndLinesPrimitives.length; i++) {
                    stripCounts.push(Math.floor(this.facesAndLinesPrimitives[i].length / this.inputCount));
                }
            } else if ("polylist" === name) {
                stripCounts = this.vcount;
            } else if ("polygons" === name) {
                // The polygons' holes are counted as polygons: they are not cut out of them
                stripCounts = [];
                for (let i = 0; i < this.facesAndLinesPrimitives.length; i++) {
                    stripCounts.push(Math.floor(this.facesAndLinesPrimitives[i].length / this.inputCount));
                }
                for (let i = 0; i < this.polygonsPrimitives.length; i++) {
                    stripCounts.push(Math.floor(this.polygonsPrimitives[i].length / this.inputCount));
                    const polygonHoles = this.polygonsHoles[i];
                    for (let j = 0; j < polygonHoles.length; j++) {
                        stripCounts.push(Math.floor(polygonHoles[j].length / this.inputCount));
                    }
                }
            }
            if (stripCounts != null) {
                let count = 0;
                for (let i = 0; i < stripCounts.length; i++) {
                    count += stripCounts[i];
                }
                if (count !== coordinateIndices.length) {
                    throw new IncorrectFormat3DException("stripCounts sum inconsistent with number of vertices.");
                }
            }

            // A face with an index past its vertices, normals or texture coordinates is left out, with the others of its primitive kept (P5-T5b-10)
            let indices = [coordinateIndices, normalIndices, textureCoordinateIndices];
            const counts = [coordinates.length, normals != null ? normals.length : 0, textureCoordinates != null ? textureCoordinates.length : 0];
            if ("tristrips" === name || "trifans" === name) {
                const triangles = DAEHandler.keepValidTriangles("trifans" === name, stripCounts as number[], counts, indices);
                if (triangles != null) {
                    // what is left of the strips is a list of triangles
                    primitiveType = GeometryInfo3D.TRIANGLE_ARRAY;
                    stripCounts = null;
                    indices = triangles;
                }
            } else if (stripCounts != null || "triangles" === name) {
                const kept = DAEHandler.keepValidUnits(stripCounts, 3, counts, indices);
                if (kept != null) {
                    stripCounts = stripCounts != null ? kept.sizes : null;
                    indices = kept.indices;
                }
            }
            if (indices[0].length === 0) {
                return null;
            }
            const geometryInfo = new GeometryInfo3D(primitiveType);
            geometryInfo.setCoordinates(coordinates);
            geometryInfo.setCoordinateIndices(indices[0]);
            if (normals != null) {
                geometryInfo.setNormals(normals);
                geometryInfo.setNormalIndices(indices[1]);
            }
            if (textureCoordinates != null) {
                geometryInfo.setTextureCoordinates(textureCoordinates);
                geometryInfo.setTextureCoordinateIndices(indices[2]);
            }
            if (stripCounts != null) {
                geometryInfo.setStripCounts(stripCounts);
            }

            if (this.geometryNormals == null) {
                geometryInfo.setCreaseAngle(Math.PI / 2);
                geometryInfo.setGeneratedNormals(true);
            }
            return geometryInfo.getIndexedGeometryArray();
        }

        /**
         * Returns the texture coordinates of a primitive, of which only the first two (UV) of each vector of the source count.
         */
        private getTextureCoordinates(source: number[]): Float32Array[] {
            const stride = this.sourceAccessorStrides.get(source);
            if (stride !== undefined && stride > 2) {
                return DAEHandler.vectors(source, 2, stride);
            }
            return DAEHandler.vectors(source, 2);
        }

        /**
         * Returns the lines geometry matching the read values.
         */
        private getLinesGeometry(name: string, geometryVertices: number[]): IndexedGeometryArray3D | null {
            let coordinatesIndices = this.getIndices(this.geometryVertexOffset);
            if (coordinatesIndices.length !== 0) {
                let textureCoordinatesIndices = this.geometryTextureCoordinates != null
                    ? this.getIndices(this.geometryTextureCoordinatesOffset)
                    : [];
                if ("linestrips" === name) {
                    const noStripCoordinatesIndices: number[] = [];
                    const noStripTextureCoordinatesIndices: number[] = [];
                    for (let i = 0, index = 0; i < this.facesAndLinesPrimitives.length; i++) {
                        const stripCount = Math.floor(this.facesAndLinesPrimitives[i].length / this.inputCount);
                        for (let k = 0; k < stripCount - 1; k++) {
                            noStripCoordinatesIndices.push(coordinatesIndices[index + k]);
                            noStripCoordinatesIndices.push(coordinatesIndices[index + k + 1]);
                            if (textureCoordinatesIndices.length > 0) {
                                noStripTextureCoordinatesIndices.push(textureCoordinatesIndices[index + k]);
                                noStripTextureCoordinatesIndices.push(textureCoordinatesIndices[index + k + 1]);
                            }
                        }
                        index += stripCount;
                    }
                    coordinatesIndices = noStripCoordinatesIndices;
                    textureCoordinatesIndices = noStripTextureCoordinatesIndices;
                }
                const coordinates = DAEHandler.vectors(geometryVertices, 3);
                const textureCoordinates = this.geometryTextureCoordinates != null ? this.getTextureCoordinates(this.geometryTextureCoordinates) : undefined;
                // A segment with an index past its vertices or texture coordinates is left out (P5-T5b-10)
                const kept = DAEHandler.keepValidUnits(null, 2, [coordinates.length, textureCoordinates !== undefined ? textureCoordinates.length : 0],
                    [coordinatesIndices, textureCoordinatesIndices]);
                if (kept != null) {
                    coordinatesIndices = kept.indices[0];
                    textureCoordinatesIndices = kept.indices[1];
                    if (coordinatesIndices.length === 0) {
                        return null;
                    }
                }
                return new IndexedLineArray3D(coordinates, coordinatesIndices, textureCoordinates, textureCoordinatesIndices);
            } else {
                // Ignore lines with an empty index set
                return null;
            }
        }

        /**
         * Returns the indices at the given <code>indexOffset</code>.
         */
        private getIndices(indexOffset: number): number[] {
            if (this.facesAndLinesPrimitives.length === 1 && this.polygonsPrimitives.length === 1 && this.inputCount === 1) {
                return this.facesAndLinesPrimitives[0];
            } else {
                const indices: number[] = [];
                for (let j = 0; j < this.facesAndLinesPrimitives.length; j++) {
                    this.appendIndices(indices, this.facesAndLinesPrimitives[j], indexOffset);
                }
                for (let j = 0; j < this.polygonsPrimitives.length; j++) {
                    this.appendIndices(indices, this.polygonsPrimitives[j], indexOffset);
                    const polygonHoles = this.polygonsHoles[j];
                    for (let k = 0; k < polygonHoles.length; k++) {
                        this.appendIndices(indices, polygonHoles[k], indexOffset);
                    }
                }
                return indices;
            }
        }

        /**
         * Appends to <code>indices</code> the values of <code>primitives</code> at the offset, one for each input.
         */
        private appendIndices(indices: number[], primitives: number[], indexOffset: number): void {
            for (let k = indexOffset; k < primitives.length; k += this.inputCount) {
                indices.push(primitives[k]);
            }
        }

        /**
         * Multiplies the transform at top of the transform groups stack by the
         * given <code>transformMultiplier</code>.
         */
        private mulTransformGroup(transformMultiplier: DoubleMatrix.Matrix): void {
            const transformGroup = this.topGroup() as TransformGroup3D;
            const transform = DoubleMatrix.multiply(this.transformOf(transformGroup), transformMultiplier);
            this.transforms.set(transformGroup, transform);
            transformGroup.setTransform(transform);
        }

        /**
         * Returns the transformation of a group of the model.
         */
        private transformOf(group: Group3D): DoubleMatrix.Matrix {
            const transform = this.transforms.get(group as TransformGroup3D);
            return transform === undefined ? DoubleMatrix.identity() : transform;
        }

        public endDocument(): void {
            for (let i = 0; i < this.postProcessingBinders.length; i++) {
                this.postProcessingBinders[i]();
            }

            const visualScene = this.visualScene;
            if (visualScene !== undefined) {
                let rootTransform = this.transformOf(visualScene);

                const bounds = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
                this.computeBounds(visualScene, bounds, DoubleMatrix.identity());

                // Translate model to its center
                if (bounds[0] !== Infinity) {
                    rootTransform = DoubleMatrix.multiply(DoubleMatrix.translation(
                        -bounds[0] - (bounds[3] - bounds[0]) / 2,
                        -bounds[1] - (bounds[4] - bounds[1]) / 2,
                        -bounds[2] - (bounds[5] - bounds[2]) / 2), rootTransform);
                }

                // Scale model to cm
                const scale = Math.fround(this.meterScale * 100);
                const scaleTransform = DoubleMatrix.multiply(DoubleMatrix.scaling(scale, scale, scale), rootTransform);

                // Set orientation to Y_UP
                let axisTransform = DoubleMatrix.identity();
                if ("Z_UP" === this.axis) {
                    axisTransform = DoubleMatrix.rotationX(-Math.PI / 2);
                } else if ("X_UP" === this.axis) {
                    axisTransform = DoubleMatrix.rotationZ(Math.PI / 2);
                }
                visualScene.setTransform(DoubleMatrix.multiply(axisTransform, scaleTransform));

                this.sceneRoot.addChild(visualScene);
            }
        }

        /**
         * Combines the given <code>bounds</code> (the lower then the upper corner) with the bounds of the given <code>node</code>
         * and its children.
         */
        private computeBounds(node: Node3D, bounds: number[], parentTransformations: DoubleMatrix.Matrix): void {
            if (node instanceof Group3D) {
                if (node instanceof TransformGroup3D) {
                    parentTransformations = DoubleMatrix.multiply(parentTransformations, this.transformOf(node));
                }
                // Compute the bounds of all the node children
                const children = node.getChildren();
                for (let i = 0; i < children.length; i++) {
                    this.computeBounds(children[i], bounds, parentTransformations);
                }
            } else if (node instanceof Link3D) {
                const sharedGroup = node.getSharedGroup() as SharedGroup3D;
                if (this.measuredSharedGroups.indexOf(sharedGroup) !== -1) {
                    throw new SAXException("Node instances that contain themselves");
                }
                this.measuredSharedGroups.push(sharedGroup);
                this.computeBounds(sharedGroup, bounds, parentTransformations);
                this.measuredSharedGroups.pop();
            } else if (node instanceof Shape3D) {
                const shapeBounds = node.getBounds();
                if (!shapeBounds.isEmpty()) {
                    const lower = new Float32Array(3);
                    const upper = new Float32Array(3);
                    shapeBounds.getLower(lower);
                    shapeBounds.getUpper(upper);
                    for (let corner = 0; corner < 8; corner++) {
                        const point = DoubleMatrix.transformPoint(parentTransformations,
                            (corner & 1) === 0 ? lower[0] : upper[0], (corner & 2) === 0 ? lower[1] : upper[1], (corner & 4) === 0 ? lower[2] : upper[2]);
                        for (let i = 0; i < 3; i++) {
                            bounds[i] = Math.min(bounds[i], point[i]);
                            bounds[3 + i] = Math.max(bounds[3 + i], point[i]);
                        }
                    }
                }
            }
        }
    }
}
