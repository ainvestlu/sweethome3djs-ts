/*
 * Converted from Sweet Home 3D JS 7.5.2's Max3DSLoader.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Max3DSLoader.js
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
 * Creates an instance of an 3DS loader.
 * @author Emmanuel Puybaret
 */
class Max3DSLoader extends ModelLoader {
    private static readonly M3DMAGIC: number = 0x4D4D;   // 3DS file
    private static readonly MLIBMAGIC: number = 0x3DAA;  // MLI file
    private static readonly CMAGIC: number = 0xC23D;     // PRJ file
    private static readonly M3D_VERSION: number = 0x0002;

    private static readonly COLOR_FLOAT: number = 0x0010;
    private static readonly COLOR_24: number = 0x0011;
    private static readonly LINEAR_COLOR_24: number = 0x0012;
    private static readonly LINEAR_COLOR_FLOAT: number = 0x0013;
    private static readonly PERCENTAGE_INT: number = 0x0030;
    private static readonly PERCENTAGE_FLOAT: number = 0x0031;

    private static readonly EDITOR_DATA: number = 0x3D3D;
    private static readonly MESH_VERSION: number = 0x3D3E;
    private static readonly MASTER_SCALE: number = 0x0100;

    private static readonly MATERIAL_ENTRY: number = 0xAFFF;
    private static readonly MATERIAL_NAME: number = 0xA000;
    private static readonly MATERIAL_AMBIENT: number = 0xA010;
    private static readonly MATERIAL_DIFFUSE: number = 0xA020;
    private static readonly MATERIAL_SPECULAR: number = 0xA030;
    private static readonly MATERIAL_SHININESS: number = 0xA040;
    private static readonly MATERIAL_TRANSPARENCY: number = 0xA050;
    private static readonly MATERIAL_TWO_SIDED: number = 0xA081;
    private static readonly MATERIAL_TEXMAP: number = 0xA200;
    private static readonly MATERIAL_MAPNAME: number = 0xA300;

    private static readonly NAMED_OBJECT: number = 0x4000;
    private static readonly TRIANGLE_MESH_OBJECT: number = 0x4100;
    private static readonly POINT_ARRAY: number = 0x4110;
    private static readonly FACE_ARRAY: number = 0x4120;
    private static readonly MESH_MATERIAL_GROUP: number = 0x4130;
    private static readonly SMOOTHING_GROUP: number = 0x4150;
    private static readonly TEXTURE_COORDINATES: number = 0x4140;
    private static readonly MESH_MATRIX: number = 0x4160;
    private static readonly MESH_COLOR: number = 0x4165;

    private static readonly KEY_FRAMER_DATA: number = 0xB000;
    private static readonly OBJECT_NODE_TAG: number = 0xB002;
    private static readonly NODE_ID: number = 0xB030;
    private static readonly NODE_HIERARCHY: number = 0xB010;
    private static readonly PIVOT: number = 0xB013;
    private static readonly POSITION_TRACK_TAG: number = 0xB020;
    private static readonly ROTATION_TRACK_TAG: number = 0xB021;
    private static readonly SCALE_TRACK_TAG: number = 0xB022;

    private static readonly TRACK_KEY_USE_TENS: number = 0x01;
    private static readonly TRACK_KEY_USE_CONT: number = 0x02;
    private static readonly TRACK_KEY_USE_BIAS: number = 0x04;
    private static readonly TRACK_KEY_USE_EASE_TO: number = 0x08;
    private static readonly TRACK_KEY_USE_EASE_FROM: number = 0x10;

    public constructor() {
        super("3ds");
    }

    /**
     * Creates a new scene from the parsed data and calls onmodelcreated asynchronously or
     * returns the created scene if onmodelcreated is null.
     */
    private createScene(parsed: Max3DSLoader.ParsedScene, onprogression: ModelLoader.Progression): Group3D {
        const scene = new Max3DSLoader.SceneBuilder(parsed);
        onprogression(ModelLoader.BUILDING_MODEL, "", 0);
        for (let i = 0; i < parsed.meshes.length; i++) {
            scene.createShapes(parsed.meshes[i]);
        }
        onprogression(ModelLoader.BUILDING_MODEL, "", 1);
        return scene.sceneRoot;
    }

    /**
     * Creates asynchronously a new scene from the parsed data and calls onmodelcreated with it.
     * The scene is empty if its shapes can't be created.
     */
    private createSceneInSteps(parsed: Max3DSLoader.ParsedScene, onmodelcreated: (scene: Group3D) => void, onprogression: ModelLoader.Progression): void {
        const scene = new Max3DSLoader.SceneBuilder(parsed);
        const meshesCount = parsed.meshes.length;
        let builtGeometryCount = 0;
        const sceneBuilder = (): void => {
            let failed = false;
            try {
                onprogression(ModelLoader.BUILDING_MODEL, "", meshesCount !== 0 ? builtGeometryCount / meshesCount : 0);
                const start = Date.now();
                while (builtGeometryCount < meshesCount) {
                    scene.createShapes(parsed.meshes[builtGeometryCount++]);
                    if (builtGeometryCount < meshesCount
                            && Date.now() - start > 10) {
                        // Continue shapes creation later
                        setTimeout(sceneBuilder, 0);
                        return;
                    }
                }
            } catch (ex) {
                failed = true;
            }
            // All shapes are created
            setTimeout(() => {
                onprogression(ModelLoader.BUILDING_MODEL, "", 1);
                onmodelcreated(failed ? new Group3D() : scene.sceneRoot);
            }, 0);
        };
        sceneBuilder();
    }

    /**
     * Parses the given 3DS content and calls onmodelloaded asynchronously or
     * returns the scene it describes if onmodelloaded is null.
     * A content that can't be parsed gives an empty scene.
     */
    protected parseEntryScene(max3dsContent: string, max3dsEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: null, onprogression: ModelLoader.Progression): Group3D;
    protected parseEntryScene(max3dsContent: string, max3dsEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: (scene: Node3D) => void, onprogression: ModelLoader.Progression): void;
    protected parseEntryScene(max3dsContent: string, max3dsEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: ((scene: Node3D) => void) | null, onprogression: ModelLoader.Progression): Group3D | undefined {
        if (onmodelloaded == null) {
            onprogression(ModelLoader.PARSING_MODEL, max3dsEntryName, 0);
            try {
                const parsed = this.parse3DSStream(new Max3DSLoader.ChunksInputStream(max3dsContent), max3dsEntryName, zip);
                onprogression(ModelLoader.PARSING_MODEL, max3dsEntryName, 1);
                return this.createScene(parsed, onprogression);
            } catch (ex) {
                onprogression(ModelLoader.PARSING_MODEL, max3dsEntryName, 1);
                return new Group3D();
            }
        } else {
            let parsed: Max3DSLoader.ParsedScene | null;
            try {
                parsed = this.parse3DSStream(new Max3DSLoader.ChunksInputStream(max3dsContent), max3dsEntryName, zip);
            } catch (ex) {
                parsed = null;
            }
            // Parsing is finished
            setTimeout(() => {
                onprogression(ModelLoader.PARSING_MODEL, max3dsEntryName, 1);
                if (parsed == null) {
                    onmodelloaded(new Group3D());
                } else {
                    this.createSceneInSteps(parsed, onmodelloaded, onprogression);
                }
            }, 0);
            return undefined;
        }
    }

    /**
     * Returns the data read from the given 3DS stream.
     */
    private parse3DSStream(input: Max3DSLoader.ChunksInputStream, max3dsEntryName: string, zip: ZipArchive): Max3DSLoader.ParsedScene {
        const parsed = new Max3DSLoader.ParsedScene();
        switch (input.readChunkHeader().id) {
            case Max3DSLoader.M3DMAGIC:
            case Max3DSLoader.MLIBMAGIC:
            case Max3DSLoader.CMAGIC:
                while (!input.isChunckEndReached()) {
                    switch (input.readChunkHeader().id) {
                        case Max3DSLoader.M3D_VERSION:
                            input.readLittleEndianUnsignedInt();
                            break;
                        case Max3DSLoader.EDITOR_DATA:
                            this.parseEditorData(input, max3dsEntryName, zip, parsed);
                            break;
                        case Max3DSLoader.KEY_FRAMER_DATA:
                            this.parseKeyFramerData(input, parsed);
                            break;
                        default:
                            input.readUntilChunkEnd();
                            break;
                    }
                    input.releaseChunk();
                }
                break;
            case Max3DSLoader.EDITOR_DATA:
                this.parseEditorData(input, max3dsEntryName, zip, parsed);
                break;
            default:
                throw new IncorrectFormat3DException("Bad magic number");
        }
        input.releaseChunk();
        return parsed;
    }

    /**
     * Parses 3DS data in the current chunk.
     */
    private parseEditorData(input: Max3DSLoader.ChunksInputStream, max3dsEntryName: string, zip: ZipArchive, parsed: Max3DSLoader.ParsedScene): void {
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.MESH_VERSION:
                    input.readLittleEndianInt();
                    break;
                case Max3DSLoader.MASTER_SCALE:
                    parsed.masterScale = input.readLittleEndianFloat();
                    break;
                case Max3DSLoader.NAMED_OBJECT:
                    this.parseNamedObject(input, parsed);
                    break;
                case Max3DSLoader.MATERIAL_ENTRY: {
                    const material = this.parseMaterial(input, max3dsEntryName, zip);
                    parsed.materials.set(material.name, material);
                    break;
                }
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
    }

    /**
     * Parses named objects like mesh in the current chunk.
     */
    private parseNamedObject(input: Max3DSLoader.ChunksInputStream, parsed: Max3DSLoader.ParsedScene): void {
        const name = input.readString();
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.TRIANGLE_MESH_OBJECT:
                    parsed.meshes.push(this.parseMeshData(input, name, parsed.materials));
                    break;
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
    }

    /**
     * Returns the mesh read from the current chunk.
     */
    private parseMeshData(input: Max3DSLoader.ChunksInputStream, name: string, materials: Map<string, Max3DSLoader.Material3DS>): Max3DSLoader.Mesh3DS {
        let vertices: Float32Array[] | null = null;
        let textureCoordinates: Float32Array[] | null = null;
        let transform: DoubleMatrix.Matrix | null = null;
        let faces: Max3DSLoader.Face3DS[] | null = null;
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.MESH_MATRIX:
                    // The inverse is null if the matrix is not invertible
                    transform = DoubleMatrix.invert(this.parseMatrix(input));
                    break;
                case Max3DSLoader.MESH_COLOR:
                    input.readUnsignedByte();
                    break;
                case Max3DSLoader.POINT_ARRAY: {
                    const pointCount = input.readLittleEndianUnsignedShort();
                    vertices = [];
                    for (let i = 0; i < pointCount; i++) {
                        vertices.push(this.parseVector(input));
                    }
                    break;
                }
                case Max3DSLoader.FACE_ARRAY: {
                    const meshFaces = this.parseFacesData(input);
                    faces = meshFaces;
                    while (!input.isChunckEndReached()) {
                        switch (input.readChunkHeader().id) {
                            case Max3DSLoader.MESH_MATERIAL_GROUP: {
                                const material = materials.get(input.readString());
                                for (let i = 0, n = input.readLittleEndianUnsignedShort(); i < n; i++) {
                                    const index = input.readLittleEndianUnsignedShort();
                                    if (index < meshFaces.length) {
                                        meshFaces[index].material = material === undefined ? null : material;
                                    }
                                }
                                break;
                            }
                            case Max3DSLoader.SMOOTHING_GROUP:
                                for (let i = 0; i < meshFaces.length; i++) {
                                    meshFaces[i].smoothingGroup = input.readLittleEndianUnsignedInt();
                                }
                                break;
                            default:
                                input.readUntilChunkEnd();
                                break;
                        }
                        input.releaseChunk();
                    }
                    break;
                }
                case Max3DSLoader.TEXTURE_COORDINATES: {
                    const coordinatesCount = input.readLittleEndianUnsignedShort();
                    textureCoordinates = [];
                    for (let i = 0; i < coordinatesCount; i++) {
                        const u = input.readLittleEndianFloat();
                        textureCoordinates.push(vec2.fromValues(u, input.readLittleEndianFloat()));
                    }
                    break;
                }
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
        return new Max3DSLoader.Mesh3DS(name, vertices, textureCoordinates, faces, transform);
    }

    /**
     * Parses key framer data.
     */
    private parseKeyFramerData(input: Max3DSLoader.ChunksInputStream, parsed: Max3DSLoader.ParsedScene): void {
        const transformGroups = new Map<number, TransformGroup3D>();
        let currentTransformGroup: TransformGroup3D | null = null;
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.OBJECT_NODE_TAG: {
                    let meshGroup = true;
                    let pivot: Float32Array | null = null;
                    let position: Float32Array | null = null;
                    let rotationAngle = 0;
                    let rotationAxis: Float32Array | null = null;
                    let scale: Float32Array | null = null;
                    let nodeId = -1;
                    while (!input.isChunckEndReached()) {
                        switch (input.readChunkHeader().id) {
                            case Max3DSLoader.NODE_ID:
                                nodeId = input.readLittleEndianShort();
                                break;
                            case Max3DSLoader.NODE_HIERARCHY: {
                                const meshName = input.readString();
                                meshGroup = "$$$DUMMY" !== meshName;
                                input.readLittleEndianUnsignedShort();
                                input.readLittleEndianUnsignedShort();
                                const parentId = input.readLittleEndianShort();
                                const transformGroup = new TransformGroup3D();
                                if (parentId === -1) {
                                    parsed.root.addChild(transformGroup);
                                } else {
                                    const parentGroup = transformGroups.get(parentId);
                                    if (parentGroup === undefined) {
                                        throw new IncorrectFormat3DException("Inconsistent nodes hierarchy");
                                    }
                                    parentGroup.addChild(transformGroup);
                                }
                                transformGroups.set(nodeId, transformGroup);
                                if (meshGroup) {
                                    // Store group parent of mesh
                                    const meshGroups = parsed.meshesGroups.get(meshName);
                                    if (meshGroups === undefined) {
                                        parsed.meshesGroups.set(meshName, [transformGroup]);
                                    } else {
                                        meshGroups.push(transformGroup);
                                    }
                                }
                                currentTransformGroup = transformGroup;
                                break;
                            }
                            case Max3DSLoader.PIVOT:
                                pivot = this.parseVector(input);
                                break;
                            case Max3DSLoader.POSITION_TRACK_TAG:
                                this.parseKeyFramerTrackStart(input);
                                position = this.parseVector(input);
                                // Ignore next frames
                                input.readUntilChunkEnd();
                                break;
                            case Max3DSLoader.ROTATION_TRACK_TAG:
                                this.parseKeyFramerTrackStart(input);
                                rotationAngle = input.readLittleEndianFloat();
                                rotationAxis = this.parseVector(input);
                                // Ignore next frames
                                input.readUntilChunkEnd();
                                break;
                            case Max3DSLoader.SCALE_TRACK_TAG:
                                this.parseKeyFramerTrackStart(input);
                                scale = this.parseVector(input);
                                // Ignore next frames
                                input.readUntilChunkEnd();
                                break;
                            default:
                                input.readUntilChunkEnd();
                                break;
                        }
                        input.releaseChunk();
                    }

                    if (currentTransformGroup == null) {
                        throw new IncorrectFormat3DException("Node without hierarchy");
                    }
                    // Prepare transformations
                    let transform = DoubleMatrix.identity();
                    if (position != null) {
                        transform = DoubleMatrix.multiply(transform, DoubleMatrix.translation(position[0], position[1], position[2]));
                    }
                    if (rotationAxis != null
                            && rotationAngle !== 0) {
                        const length = Max3DSLoader.vectorLength(rotationAxis);
                        if (length > 0) {
                            const halfAngle = Math.fround(-rotationAngle / 2);
                            const sin = Math.sin(halfAngle) / length;
                            const cos = Math.cos(halfAngle);
                            transform = DoubleMatrix.multiply(transform,
                                DoubleMatrix.fromQuaternion(rotationAxis[0] * sin, rotationAxis[1] * sin, rotationAxis[2] * sin, cos));
                        }
                    }
                    if (scale != null) {
                        transform = DoubleMatrix.multiply(transform, DoubleMatrix.scaling(scale[0], scale[1], scale[2]));
                    }
                    if (pivot != null
                            && meshGroup) {
                        transform = DoubleMatrix.multiply(transform, DoubleMatrix.translation(-pivot[0], -pivot[1], -pivot[2]));
                    }
                    currentTransformGroup.setTransform(transform);
                    break;
                }
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
    }

    /**
     * Parses the start of a key framer track.
     */
    private parseKeyFramerTrackStart(input: Max3DSLoader.ChunksInputStream): void {
        input.readLittleEndianUnsignedShort(); // Flags
        input.readLittleEndianUnsignedInt();
        input.readLittleEndianUnsignedInt();
        input.readLittleEndianInt();           // Key frames count
        input.readLittleEndianInt();           // Key frame index
        const flags = input.readLittleEndianUnsignedShort();
        const optionalValues = [Max3DSLoader.TRACK_KEY_USE_TENS, Max3DSLoader.TRACK_KEY_USE_CONT, Max3DSLoader.TRACK_KEY_USE_BIAS,
            Max3DSLoader.TRACK_KEY_USE_EASE_TO, Max3DSLoader.TRACK_KEY_USE_EASE_FROM];
        for (let i = 0; i < optionalValues.length; i++) {
            if ((flags & optionalValues[i]) !== 0) {
                input.readLittleEndianFloat();
            }
        }
    }

    /**
     * Returns the mesh faces read from the current chunk.
     */
    private parseFacesData(input: Max3DSLoader.ChunksInputStream): Max3DSLoader.Face3DS[] {
        const faceCount = input.readLittleEndianUnsignedShort();
        const faces: Max3DSLoader.Face3DS[] = [];
        for (let i = 0; i < faceCount; i++) {
            const vertexAIndex = input.readLittleEndianUnsignedShort();
            const vertexBIndex = input.readLittleEndianUnsignedShort();
            const vertexCIndex = input.readLittleEndianUnsignedShort();
            input.readLittleEndianUnsignedShort(); // Flags
            faces.push(new Max3DSLoader.Face3DS(i, vertexAIndex, vertexBIndex, vertexCIndex));
        }
        return faces;
    }

    /**
     * Returns the 3DS material read from the current chunk.
     */
    private parseMaterial(input: Max3DSLoader.ChunksInputStream, max3dsEntryName: string, zip: ZipArchive): Max3DSLoader.Material3DS {
        const material = new Max3DSLoader.Material3DS();
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.MATERIAL_NAME:
                    material.name = input.readString();
                    break;
                case Max3DSLoader.MATERIAL_AMBIENT:
                    material.ambientColor = this.parseColor(input);
                    break;
                case Max3DSLoader.MATERIAL_DIFFUSE:
                    material.diffuseColor = this.parseColor(input);
                    break;
                case Max3DSLoader.MATERIAL_SPECULAR:
                    material.specularColor = this.parseColor(input);
                    break;
                case Max3DSLoader.MATERIAL_SHININESS:
                    material.shininess = this.parsePercentage(input);
                    break;
                case Max3DSLoader.MATERIAL_TRANSPARENCY:
                    // 0 = fully opaque to 1 = fully transparent
                    material.transparency = this.parsePercentage(input);
                    break;
                case Max3DSLoader.MATERIAL_TWO_SIDED:
                    material.twoSided = true;
                    break;
                case Max3DSLoader.MATERIAL_TEXMAP:
                    material.texture = this.parseTextureMap(input, max3dsEntryName, zip);
                    break;
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
        return material;
    }

    /**
     * Returns the color read from the current chunk.
     */
    private parseColor(input: Max3DSLoader.ChunksInputStream): Float32Array {
        let linearColor = false;
        let color: Float32Array | null = null;
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.LINEAR_COLOR_24:
                    linearColor = true;
                    color = this.parseColor24(input);
                    break;
                case Max3DSLoader.COLOR_24: {
                    const readColor = this.parseColor24(input);
                    if (!linearColor) {
                        color = readColor;
                    }
                    break;
                }
                case Max3DSLoader.LINEAR_COLOR_FLOAT:
                    linearColor = true;
                    color = this.parseVector(input);
                    break;
                case Max3DSLoader.COLOR_FLOAT: {
                    const readColor = this.parseVector(input);
                    if (!linearColor) {
                        color = readColor;
                    }
                    break;
                }
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
        if (color != null) {
            return color;
        } else {
            throw new IncorrectFormat3DException("Expected color value");
        }
    }

    /**
     * Returns the color of three bytes read from the current chunk.
     */
    private parseColor24(input: Max3DSLoader.ChunksInputStream): Float32Array {
        const red = input.readUnsignedByte();
        const green = input.readUnsignedByte();
        return vec3.fromValues(red / 255, green / 255, input.readUnsignedByte() / 255);
    }

    /**
     * Returns the percentage read from the current chunk, rounded to a float.
     */
    private parsePercentage(input: Max3DSLoader.ChunksInputStream): number {
        let percentage: number | null = null;
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.PERCENTAGE_INT:
                    percentage = Math.fround(input.readLittleEndianShort() / 100);
                    break;
                case Max3DSLoader.PERCENTAGE_FLOAT:
                    percentage = input.readLittleEndianFloat();
                    break;
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }
        if (percentage != null) {
            return percentage;
        } else {
            throw new IncorrectFormat3DException("Expected percentage value");
        }
    }

    /**
     * Returns the texture entry name read from the current chunk.
     */
    private parseTextureMap(input: Max3DSLoader.ChunksInputStream, max3dsEntryName: string, zip: ZipArchive): string | null {
        let mapName: string | null = null;
        while (!input.isChunckEndReached()) {
            switch (input.readChunkHeader().id) {
                case Max3DSLoader.MATERIAL_MAPNAME:
                    mapName = input.readString();
                    break;
                default:
                    input.readUntilChunkEnd();
                    break;
            }
            input.releaseChunk();
        }

        if (mapName != null) {
            const lastSlash = max3dsEntryName.lastIndexOf("/");
            if (lastSlash >= 0) {
                mapName = max3dsEntryName.substring(0, lastSlash + 1) + mapName;
            }
            if (zip.entry(mapName) != null) {
                return mapName;
            } else {
                // Test also if the texture file doesn't exist ignoring case
                return this.getEntryNameIgnoreCase(zip, mapName);
            }
        }
        return null;
    }

    /**
     * Returns the entry in a zip file equal to the given name ignoring case.
     */
    private getEntryNameIgnoreCase(zip: ZipArchive, searchedEntryName: string): string | null {
        const upperCaseName = searchedEntryName.toUpperCase();
        const entries = zip.entries(/.*/);
        for (let i = 0; i < entries.length; i++) {
            if (entries[i].name.toUpperCase() === upperCaseName) {
                return entries[i].name;
            }
        }
        return null;
    }

    /**
     * Returns the matrix read from the current chunk: its three columns, then its translation.
     */
    private parseMatrix(input: Max3DSLoader.ChunksInputStream): DoubleMatrix.Matrix {
        const matrix = DoubleMatrix.identity();
        for (let column = 0; column < 4; column++) {
            for (let row = 0; row < 3; row++) {
                matrix[4 * column + row] = input.readLittleEndianFloat();
            }
        }
        return matrix;
    }

    /**
     * Returns the vector read from the current chunk.
     */
    private parseVector(input: Max3DSLoader.ChunksInputStream): Float32Array {
        const x = input.readLittleEndianFloat();
        const y = input.readLittleEndianFloat();
        return vec3.fromValues(x, y, input.readLittleEndianFloat());
    }
}

namespace Max3DSLoader {
    /**
     * Returns the dot product of the vectors, computed in floats as Java 3D's vectors do.
     */
    export function dotProduct(vector1: Float32Array, vector2: Float32Array): number {
        const f = Math.fround;
        return f(f(f(vector1[0] * vector2[0]) + f(vector1[1] * vector2[1])) + f(vector1[2] * vector2[2]));
    }

    /**
     * Returns the length of the vector as Java 3D's <code>Vector3f.length</code> computes it.
     */
    export function vectorLength(vector: Float32Array): number {
        return Math.fround(Math.sqrt(dotProduct(vector, vector)));
    }

    /**
     * The data read from a 3DS file.
     */
    export class ParsedScene {
        public readonly meshes: Mesh3DS[] = [];
        public readonly meshesGroups: Map<string, TransformGroup3D[]> = new Map<string, TransformGroup3D[]>();
        public readonly materials: Map<string, Material3DS> = new Map<string, Material3DS>();
        public readonly root: TransformGroup3D = new TransformGroup3D();
        public masterScale: number = 1;
    }

    /**
     * Builds the scene graph of the data read from a 3DS file.
     */
    export class SceneBuilder {
        public readonly sceneRoot: Group3D = new Group3D();
        private readonly parsed: ParsedScene;
        private readonly appearances: Map<string, Appearance3D> = new Map<string, Appearance3D>();
        private readonly mainGroup: Group3D;
        private static readonly defaultAppearances: { appearance: Appearance3D | null } = {appearance: null};

        public constructor(parsed: ParsedScene) {
            this.parsed = parsed;
            // The model is rotated to have its Y axis up, and scaled
            const scale = parsed.masterScale;
            const transform = DoubleMatrix.multiply(DoubleMatrix.rotationX(-Math.PI / 2), DoubleMatrix.scaling(scale, scale, scale));
            const mainGroup = new TransformGroup3D(transform);
            this.sceneRoot.addChild(mainGroup);
            // If key framer data contained a hierarchy, add it to main group
            if (parsed.root.getChildren().length > 0) {
                mainGroup.addChild(parsed.root);
                this.mainGroup = parsed.root;
            } else {
                this.mainGroup = mainGroup;
            }
            // Create appearances from 3DS materials
            parsed.materials.forEach((material: Material3DS): void => {
                this.appearances.set(material.name, SceneBuilder.createAppearance(material));
            });
        }

        /**
         * Returns the appearance of the faces that have no material.
         */
        private static getDefaultAppearance(): Appearance3D {
            let appearance = SceneBuilder.defaultAppearances.appearance;
            if (appearance == null) {
                appearance = new Appearance3D("Default");
                appearance.setAmbientColor(vec3.fromValues(0.4, 0.4, 0.4));
                appearance.setDiffuseColor(vec3.fromValues(0.7102, 0.702, 0.6531));
                appearance.setSpecularColor(vec3.fromValues(0.3, 0.3, 0.3));
                appearance.setShininess(128);
                SceneBuilder.defaultAppearances.appearance = appearance;
            }
            return appearance;
        }

        /**
         * Returns the appearance of a 3DS material.
         */
        private static createAppearance(material: Material3DS): Appearance3D {
            const f = Math.fround;
            const appearance = new Appearance3D(material.name);
            if (material.ambientColor != null) {
                appearance.setAmbientColor(material.ambientColor);
            }
            if (material.diffuseColor != null) {
                appearance.setDiffuseColor(material.diffuseColor);
            }
            const shininess = material.shininess;
            if (shininess != null) {
                appearance.setShininess(f(f(shininess * 128) * f(0.6)));
            }
            const specularColor = material.specularColor;
            if (specularColor != null) {
                if (shininess != null) {
                    // Reduce specular color shininess effect
                    appearance.setSpecularColor(vec3.fromValues(f(specularColor[0] * shininess), f(specularColor[1] * shininess), f(specularColor[2] * shininess)));
                } else {
                    appearance.setSpecularColor(specularColor);
                }
            }
            if (material.transparency != null && material.transparency > 0) {
                appearance.setTransparency(Math.min(1, material.transparency));
            }
            if (material.texture != null) {
                appearance.imageEntryName = material.texture;
            }
            return appearance;
        }

        /**
         * Returns <code>true</code> if the three indices of <code>face</code> are below <code>count</code>.
         */
        private static hasIndicesBelow(face: Face3DS, count: number): boolean {
            return face.vertexIndices.every((index: number): boolean => index < count);
        }

        /**
         * Creates the 3D shapes matching the parsed mesh data, and adds them to the scene.
         */
        public createShapes(mesh: Mesh3DS): void {
            const vertices = mesh.vertices;
            if (vertices == null || mesh.faces == null) {
                return;
            }
            // A face with an index past the vertices is left out, and so is a mesh left with no face (P5-T5b-7)
            const faces = mesh.faces.filter((face: Face3DS): boolean => SceneBuilder.hasIndicesBelow(face, vertices.length));
            if (faces.length === 0) {
                return;
            }
            const normals = SceneBuilder.computeNormals(vertices, faces);
            // A face with an index past the texture coordinates, read with the indices of the vertices, goes without them (P5-T5b-10)
            const textureCoordinates = mesh.textureCoordinates ?? [];
            const isMapped = (face: Face3DS): boolean => SceneBuilder.hasIndicesBelow(face, textureCoordinates.length);

            // Sort faces to ensure they are cited material group by material group,
            // the groups in the order of the first face of their material (faces with no material first), the faces with texture coordinates first in each
            const materialRanks = new Map<Material3DS, number>();
            for (let i = 0; i < faces.length; i++) {
                const material = faces[i].material;
                if (material != null && !materialRanks.has(material)) {
                    materialRanks.set(material, materialRanks.size);
                }
            }
            const rankOf = (face: Face3DS): number => face.material == null ? -1 : materialRanks.get(face.material) as number;
            faces.sort((face1: Face3DS, face2: Face3DS): number => rankOf(face1) - rankOf(face2)
                || Number(isMapped(face2)) - Number(isMapped(face1)) || face1.index - face2.index);

            // Seek the parent of this mesh
            let parentGroup: Group3D;
            const meshGroups = this.parsed.meshesGroups.get(mesh.name);
            if (meshGroups === undefined) {
                parentGroup = this.mainGroup;
            } else if (meshGroups.length === 1) {
                parentGroup = meshGroups[0];
            } else {
                const sharedGroup = new SharedGroup3D();
                for (let i = 0; i < meshGroups.length; i++) {
                    meshGroups[i].addChild(new Link3D(sharedGroup));
                }
                parentGroup = sharedGroup;
            }

            // Apply mesh transform
            const transform = mesh.transform;
            if (transform != null) {
                const identity = DoubleMatrix.identity();
                if (transform.some((value: number, index: number): boolean => value !== identity[index])) {
                    const transformGroup = new TransformGroup3D(transform);
                    parentGroup.addChild(transformGroup);
                    parentGroup = transformGroup;
                }
            }

            let i = 0;
            while (i < faces.length) {
                const firstMaterial = faces[i].material;
                const mapped = isMapped(faces[i]);

                // Search how many faces share the same characteristics
                let max = i;
                while (++max < faces.length) {
                    if (firstMaterial !== faces[max].material
                            || mapped !== isMapped(faces[max])) {
                        break;
                    }
                }

                // Create indices arrays for the faces with an index between i and max
                const coordinateIndices: number[] = [];
                const normalIndices: number[] = [];
                for (let j = i; j < max; j++) {
                    const face = faces[j];
                    for (let l = 0; l < 3; l++) {
                        coordinateIndices.push(face.vertexIndices[l]);
                        normalIndices.push((face.normalIndices as number[])[l]);
                    }
                }

                // Generate geometry
                const geometryInfo = new GeometryInfo3D(GeometryInfo3D.TRIANGLE_ARRAY);
                geometryInfo.setCoordinates(vertices);
                geometryInfo.setCoordinateIndices(coordinateIndices);
                geometryInfo.setNormals(normals);
                geometryInfo.setNormalIndices(normalIndices);
                if (mapped) {
                    geometryInfo.setTextureCoordinates(textureCoordinates);
                    geometryInfo.setTextureCoordinateIndices(coordinateIndices);
                }
                const geometryArray = geometryInfo.getIndexedGeometryArray();

                let appearance = SceneBuilder.getDefaultAppearance();
                const materialAppearance = firstMaterial == null ? undefined : this.appearances.get(firstMaterial.name);
                if (materialAppearance !== undefined) {
                    appearance = materialAppearance;
                }
                appearance = appearance.clone();
                if (firstMaterial != null && firstMaterial.twoSided) {
                    appearance.setCullFace(Appearance3D.CULL_NONE);
                }
                const shape = new Shape3D(geometryArray, appearance);
                parentGroup.addChild(shape);
                shape.setName(mesh.name + (i === 0 ? "" : "_" + i));
                i = max;
            }
        }

        /**
         * Returns the normals of the corners of the faces, three for each face, computed in floats as Java 3D's vectors do, and stores their indices in the faces.
         * The normals of the vertices shared by faces of no smoothing group, or of the same smoothing group, are averaged.
         */
        private static computeNormals(vertices: Float32Array[], faces: Face3DS[]): Float32Array[] {
            const f = Math.fround;
            // Compute default normals
            const sharedVertices: (SharedVertex | undefined)[] = [];
            const defaultNormals: Float32Array[] = [];
            for (let i = 0; i < faces.length; i++) {
                const vertexIndices = faces[i].vertexIndices;
                for (let j = 0; j < 3; j++) {
                    const vertex = vertices[vertexIndices[j]];
                    const next = vertices[vertexIndices[j < 2 ? j + 1 : 0]];
                    const previous = vertices[vertexIndices[j > 0 ? j - 1 : 2]];
                    const vector1 = vec3.fromValues(f(next[0] - vertex[0]), f(next[1] - vertex[1]), f(next[2] - vertex[2]));
                    const vector2 = vec3.fromValues(f(previous[0] - vertex[0]), f(previous[1] - vertex[1]), f(previous[2] - vertex[2]));
                    const normal = vec3.fromValues(
                        f(f(vector1[1] * vector2[2]) - f(vector1[2] * vector2[1])),
                        f(f(vector2[0] * vector1[2]) - f(vector2[2] * vector1[0])),
                        f(f(vector1[0] * vector2[1]) - f(vector1[1] * vector2[0])));
                    const length = vectorLength(normal);
                    if (length > 0) {
                        const weight = f(Math.atan2(length, dotProduct(vector1, vector2)));
                        const factor = f(weight / length);
                        normal[0] = f(normal[0] * factor);
                        normal[1] = f(normal[1] * factor);
                        normal[2] = f(normal[2] * factor);
                    }

                    // Add vertex index to the list of shared vertices
                    sharedVertices[vertexIndices[j]] = {faceIndex: i, normal: normal, nextVertex: sharedVertices[vertexIndices[j]]};
                    defaultNormals.push(normal);
                }
            }

            // Adjust the normals of shared vertices belonging to no smoothing group
            // or to the same smoothing group
            const normals: Float32Array[] = [];
            for (let i = 0, k = 0; i < faces.length; i++) {
                const face = faces[i];
                const normalIndices: number[] = [];
                for (let j = 0; j < 3; j++, k++) {
                    const normal = vec3.create();
                    if (face.smoothingGroup == null) {
                        for (let sharedVertex = sharedVertices[face.vertexIndices[j]]; sharedVertex !== undefined; sharedVertex = sharedVertex.nextVertex) {
                            // Take into account only normals of shared vertex with a crease angle
                            // smaller than PI / 2 (i.e. dot product > 0)
                            if (faces[sharedVertex.faceIndex].smoothingGroup == null
                                    && (sharedVertex.normal === defaultNormals[k]
                                        || dotProduct(sharedVertex.normal, defaultNormals[k]) > 0)) {
                                SceneBuilder.add(normal, sharedVertex.normal);
                            }
                        }
                    } else {
                        let smoothingGroup = face.smoothingGroup;
                        for (let sharedVertex = sharedVertices[face.vertexIndices[j]]; sharedVertex !== undefined; sharedVertex = sharedVertex.nextVertex) {
                            const sharedFaceGroup = faces[sharedVertex.faceIndex].smoothingGroup;
                            if (sharedFaceGroup != null
                                    && (face.smoothingGroup & sharedFaceGroup) !== 0) {
                                smoothingGroup |= sharedFaceGroup;
                            }
                        }
                        for (let sharedVertex = sharedVertices[face.vertexIndices[j]]; sharedVertex !== undefined; sharedVertex = sharedVertex.nextVertex) {
                            const sharedFaceGroup = faces[sharedVertex.faceIndex].smoothingGroup;
                            if (sharedFaceGroup != null
                                    && (smoothingGroup & sharedFaceGroup) !== 0) {
                                SceneBuilder.add(normal, sharedVertex.normal);
                            }
                        }
                    }

                    if (dotProduct(normal, normal) !== 0) {
                        SceneBuilder.normalize(normal);
                    } else {
                        // If smoothing leads to a null normal, use default normal
                        normal.set(defaultNormals[k]);
                        if (dotProduct(normal, normal) !== 0) {
                            SceneBuilder.normalize(normal);
                        }
                    }
                    normals.push(normal);
                    normalIndices.push(k);
                }
                face.normalIndices = normalIndices;
            }
            return normals;
        }

        private static add(vector: Float32Array, other: Float32Array): void {
            vector[0] = Math.fround(vector[0] + other[0]);
            vector[1] = Math.fround(vector[1] + other[1]);
            vector[2] = Math.fround(vector[2] + other[2]);
        }

        /**
         * Scales the vector to a length of one as Java 3D's <code>Vector3f.normalize</code> does.
         */
        private static normalize(vector: Float32Array): void {
            const norm = Math.fround(1 / Math.sqrt(dotProduct(vector, vector)));
            vector[0] = Math.fround(vector[0] * norm);
            vector[1] = Math.fround(vector[1] * norm);
            vector[2] = Math.fround(vector[2] * norm);
        }
    }

    /**
     * A vertex shared between faces in a mesh.
     */
    interface SharedVertex {
        faceIndex: number;
        normal: Float32Array;
        nextVertex: SharedVertex | undefined;
    }

    /**
     * A chunk of a 3DS file with its ID and length.
     */
    export class Chunk3DS {
        public readonly id: number;
        public readonly length: number;
        public readLength: number;

        public constructor(id: number, length: number) {
            if (length < 6) {
                throw new IncorrectFormat3DException("Invalid chunk " + id + " length " + length);
            }
            this.id = id;
            this.length = length;
            this.readLength = 6;
        }
    }

    /**
     * An input stream storing chunks hierarchy and other data required during parsing.
     */
    export class ChunksInputStream {
        private readonly input: string;
        private index: number = 0;
        private readonly stack: Chunk3DS[] = [];

        /**
         * @param input the bytes of the file, as a binary string
         */
        public constructor(input: string) {
            this.input = input;
        }

        /**
         * Returns the next value in input stream or -1 if end is reached.
         */
        private read(): number {
            if (this.index >= this.input.length) {
                return -1;
            } else {
                return this.input.charCodeAt(this.index++) & 0xFF;
            }
        }

        /**
         * Returns the chunk at the top of the stack.
         */
        private top(): Chunk3DS {
            return this.stack[this.stack.length - 1];
        }

        /**
         * Reads the next chunk id and length, pushes it in the stack and returns it.
         */
        public readChunkHeader(): Chunk3DS {
            const chunkId = this.readLittleEndianUnsignedShort(false);
            const chunk = new Chunk3DS(chunkId, this.readLittleEndianUnsignedInt(false));
            this.stack.push(chunk);
            return chunk;
        }

        /**
         * Pops the chunk at the top of stack and checks it was entirely read.
         */
        public releaseChunk(): void {
            const chunk = this.stack.pop() as Chunk3DS;
            if (chunk.length !== chunk.readLength) {
                throw new IncorrectFormat3DException("Chunk " + chunk.id + " invalid length. "
                    + "Expected to read " + chunk.length + " bytes, but actually read " + chunk.readLength + " bytes");
            }
            if (this.stack.length !== 0) {
                this.top().readLength += chunk.length;
            }
        }

        /**
         * Returns <code>true</code> if the current chunk end was reached.
         */
        public isChunckEndReached(): boolean {
            const chunk = this.top();
            return chunk.length === chunk.readLength;
        }

        /**
         * Reads the stream until the end of the current chunk.
         */
        public readUntilChunkEnd(): void {
            const chunk = this.top();
            const remainingLength = chunk.length - chunk.readLength;
            for (let length = remainingLength; length > 0; length--) {
                if (this.read() < 0) {
                    throw new IncorrectFormat3DException("Chunk " + chunk.id + " too short");
                }
            }
            chunk.readLength += remainingLength;
        }

        /**
         * Returns the unsigned byte read from this stream.
         */
        public readUnsignedByte(): number {
            const b = this.read();
            if (b === -1) {
                throw new IncorrectFormat3DException("Unexpected EOF");
            }
            this.top().readLength++;
            return b;
        }

        /**
         * Returns the unsigned short read from this stream.
         */
        public readLittleEndianUnsignedShort(incrementReadLength: boolean = true): number {
            const b1 = this.read();
            if (b1 === -1) {
                throw new IncorrectFormat3DException("Unexpected EOF");
            }
            const b2 = this.read();
            if (b2 === -1) {
                throw new IncorrectFormat3DException("Can't read short");
            }
            if (incrementReadLength) {
                this.top().readLength += 2;
            }
            return (b2 << 8) | b1;
        }

        /**
         * Returns the short read from this stream.
         */
        public readLittleEndianShort(): number {
            return (this.readLittleEndianUnsignedShort() << 16) >> 16;
        }

        /**
         * Returns the float read from this stream.
         */
        public readLittleEndianFloat(): number {
            ChunksInputStream.int32Converter[0] = this.readLittleEndianInt();
            return ChunksInputStream.float32Converter[0];
        }

        /**
         * Returns the unsigned integer read from this stream.
         */
        public readLittleEndianUnsignedInt(incrementReadLength: boolean = true): number {
            return this.readInt(incrementReadLength) >>> 0;
        }

        /**
         * Returns the integer read from this stream.
         */
        public readLittleEndianInt(): number {
            return this.readInt(true);
        }

        private readInt(incrementReadLength: boolean): number {
            const b1 = this.read();
            if (b1 === -1) {
                throw new IncorrectFormat3DException("Unexpected EOF");
            }
            const b2 = this.read();
            const b3 = this.read();
            const b4 = this.read();
            if (b2 === -1 || b3 === -1 || b4 === -1) {
                throw new IncorrectFormat3DException("Can't read int");
            }
            if (incrementReadLength) {
                this.top().readLength += 4;
            }
            return (b4 << 24) | (b3 << 16) | (b2 << 8) | b1;
        }

        /**
         * Returns the string read from this stream.
         */
        public readString(): string {
            let string = "";
            let b: number;
            // Read characters until terminal 0
            while ((b = this.read()) !== -1 && b !== 0) {
                string += String.fromCharCode(b);
            }
            if (b === -1) {
                throw new IncorrectFormat3DException("Unexpected end of file");
            }
            this.top().readLength += string.length + 1;
            return string;
        }

        // Buffers to convert 4 bytes to a float
        private static readonly converter: Int8Array = new Int8Array(4);
        private static readonly int32Converter: Int32Array = new Int32Array(ChunksInputStream.converter.buffer, 0, 1);
        private static readonly float32Converter: Float32Array = new Float32Array(ChunksInputStream.converter.buffer, 0, 1);
    }

    /**
     * A 3DS mesh.
     */
    export class Mesh3DS {
        public readonly name: string;
        public readonly vertices: Float32Array[] | null;
        public readonly textureCoordinates: Float32Array[] | null;
        public readonly faces: Face3DS[] | null;
        public readonly transform: DoubleMatrix.Matrix | null;

        public constructor(name: string, vertices: Float32Array[] | null, textureCoordinates: Float32Array[] | null, faces: Face3DS[] | null,
                           transform: DoubleMatrix.Matrix | null) {
            this.name = name;
            this.vertices = vertices;
            this.textureCoordinates = textureCoordinates;
            this.faces = faces;
            this.transform = transform;
        }
    }

    /**
     * A 3DS face.
     */
    export class Face3DS {
        public readonly index: number;
        public readonly vertexIndices: number[];
        public normalIndices: number[] | null = null;
        public material: Material3DS | null = null;
        public smoothingGroup: number | null = null;

        public constructor(index: number, vertexAIndex: number, vertexBIndex: number, vertexCIndex: number) {
            this.index = index;
            this.vertexIndices = [vertexAIndex, vertexBIndex, vertexCIndex];
        }
    }

    /**
     * A 3DS material.
     */
    export class Material3DS {
        public name: string = "";
        public ambientColor: Float32Array | null = null;
        public diffuseColor: Float32Array | null = null;
        public specularColor: Float32Array | null = null;
        public shininess: number | null = null;
        public transparency: number | null = null;
        public texture: string | null = null;
        public twoSided: boolean = false;
    }
}
