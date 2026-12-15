/*
 * Converted from Sweet Home 3D JS 7.5.2's ModelManager.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ModelManager.js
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
 * Singleton managing 3D models cache.
 * @author Emmanuel Puybaret
 */
class ModelManager {
    /**
     * Special shapes prefix;
     */
    public static readonly SPECIAL_SHAPE_PREFIX: string = "sweethome3d_";
    /**
     * <code>Shape3D</code> name prefix for window pane shapes.
     */
    public static readonly WINDOW_PANE_SHAPE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "window_pane";
    /**
     * <code>Shape3D</code> name prefix for mirror shapes.
     */
    public static readonly MIRROR_SHAPE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "window_mirror";
    /**
     * <code>Shape3D</code> name prefix for lights.
     */
    public static readonly LIGHT_SHAPE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "light";
    /**
     * <code>Node</code> user data prefix for mannequin parts.
     */
    public static readonly MANNEQUIN_ABDOMEN_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_abdomen";
    public static readonly MANNEQUIN_CHEST_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_chest";
    public static readonly MANNEQUIN_PELVIS_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_pelvis";
    public static readonly MANNEQUIN_NECK_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_neck";
    public static readonly MANNEQUIN_HEAD_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_head";
    public static readonly MANNEQUIN_LEFT_SHOULDER_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_shoulder";
    public static readonly MANNEQUIN_LEFT_ARM_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_arm";
    public static readonly MANNEQUIN_LEFT_ELBOW_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_elbow";
    public static readonly MANNEQUIN_LEFT_FOREARM_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_forearm";
    public static readonly MANNEQUIN_LEFT_WRIST_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_wrist";
    public static readonly MANNEQUIN_LEFT_HAND_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_hand";
    public static readonly MANNEQUIN_LEFT_HIP_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_hip";
    public static readonly MANNEQUIN_LEFT_THIGH_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_thigh";
    public static readonly MANNEQUIN_LEFT_KNEE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_knee";
    public static readonly MANNEQUIN_LEFT_LEG_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_leg";
    public static readonly MANNEQUIN_LEFT_ANKLE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_ankle";
    public static readonly MANNEQUIN_LEFT_FOOT_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_left_foot";
    public static readonly MANNEQUIN_RIGHT_SHOULDER_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_shoulder";
    public static readonly MANNEQUIN_RIGHT_ARM_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_arm";
    public static readonly MANNEQUIN_RIGHT_ELBOW_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_elbow";
    public static readonly MANNEQUIN_RIGHT_FOREARM_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_forearm";
    public static readonly MANNEQUIN_RIGHT_WRIST_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_wrist";
    public static readonly MANNEQUIN_RIGHT_HAND_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_hand";
    public static readonly MANNEQUIN_RIGHT_HIP_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_hip";
    public static readonly MANNEQUIN_RIGHT_THIGH_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_thigh";
    public static readonly MANNEQUIN_RIGHT_KNEE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_knee";
    public static readonly MANNEQUIN_RIGHT_LEG_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_leg";
    public static readonly MANNEQUIN_RIGHT_ANKLE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_ankle";
    public static readonly MANNEQUIN_RIGHT_FOOT_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_right_foot";

    public static readonly MANNEQUIN_ABDOMEN_CHEST_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_abdomen_chest";
    public static readonly MANNEQUIN_ABDOMEN_PELVIS_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "mannequin_abdomen_pelvis";
    /**
     * <code>Node</code> user data prefix for ball / rotating  joints.
     */
    public static readonly BALL_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "ball_";
    public static readonly ARM_ON_BALL_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "arm_on_ball_";
    /**
     * <code>Node</code> user data prefix for hinge / rotating opening joints.
     */
    public static readonly HINGE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "hinge_";
    public static readonly OPENING_ON_HINGE_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "opening_on_hinge_";
    public static readonly WINDOW_PANE_ON_HINGE_PREFIX: string = ModelManager.WINDOW_PANE_SHAPE_PREFIX + "_on_hinge_";
    public static readonly MIRROR_ON_HINGE_PREFIX: string = ModelManager.MIRROR_SHAPE_PREFIX + "_on_hinge_";
    /**
     * <code>Node</code> user data prefix for rail / sliding opening joints.
     */
    public static readonly UNIQUE_RAIL_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "unique_rail";
    public static readonly RAIL_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "rail_";
    public static readonly OPENING_ON_RAIL_PREFIX: string = ModelManager.SPECIAL_SHAPE_PREFIX + "opening_on_rail_";
    public static readonly WINDOW_PANE_ON_RAIL_PREFIX: string = ModelManager.WINDOW_PANE_SHAPE_PREFIX + "_on_rail_";
    public static readonly MIRROR_ON_RAIL_PREFIX: string = ModelManager.MIRROR_SHAPE_PREFIX + "_on_rail_";
    /**
     * <code>Node</code> user data separator for sub transformations.
     */
    public static readonly SUB_TRANSFORMATION_SEPARATOR: string = "_and_";
    /**
     * Deformable group suffix.
     */
    public static readonly DEFORMABLE_TRANSFORM_GROUP_SUFFIX: string = "_transformation";

    public static readonly EDGE_COLOR_MATERIAL_PREFIX: string = "edge_color";

    /** The prefixes of the 29 parts a mannequin model holds. */
    private static readonly MANNEQUIN_PREFIXES: string[] = [
        ModelManager.MANNEQUIN_ABDOMEN_PREFIX,
        ModelManager.MANNEQUIN_CHEST_PREFIX,
        ModelManager.MANNEQUIN_PELVIS_PREFIX,
        ModelManager.MANNEQUIN_NECK_PREFIX,
        ModelManager.MANNEQUIN_HEAD_PREFIX,
        ModelManager.MANNEQUIN_LEFT_SHOULDER_PREFIX,
        ModelManager.MANNEQUIN_LEFT_ARM_PREFIX,
        ModelManager.MANNEQUIN_LEFT_ELBOW_PREFIX,
        ModelManager.MANNEQUIN_LEFT_FOREARM_PREFIX,
        ModelManager.MANNEQUIN_LEFT_WRIST_PREFIX,
        ModelManager.MANNEQUIN_LEFT_HAND_PREFIX,
        ModelManager.MANNEQUIN_LEFT_HIP_PREFIX,
        ModelManager.MANNEQUIN_LEFT_THIGH_PREFIX,
        ModelManager.MANNEQUIN_LEFT_KNEE_PREFIX,
        ModelManager.MANNEQUIN_LEFT_LEG_PREFIX,
        ModelManager.MANNEQUIN_LEFT_ANKLE_PREFIX,
        ModelManager.MANNEQUIN_LEFT_FOOT_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_SHOULDER_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_ARM_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_ELBOW_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_FOREARM_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_WRIST_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_HAND_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_HIP_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_THIGH_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_KNEE_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_LEG_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_ANKLE_PREFIX,
        ModelManager.MANNEQUIN_RIGHT_FOOT_PREFIX];

    /** The shininess of a Java 3D <code>Material</code> that was given none. */
    private static readonly DEFAULT_SHININESS: number = 64;

    /** Java's <code>MINIMUM_SIZE</code>, a float. */
    private static readonly MINIMUM_SIZE: number = Math.fround(0.001);

    // Singleton: a static field holding a value that changes is not allowed, so the holder is the constant
    private static readonly shared: { instance: ModelManager | null } = { instance: null };

    private loadedModelNodes: Map<string, Node3D> = new Map<string, Node3D>();
    private loadingModelObservers: Map<string, ModelManager.ModelObserver[]> = new Map<string, ModelManager.ModelObserver[]>();
    private modelLoaders: ModelLoader[] | undefined;

    private constructor() {
    }

    /**
     * Returns an instance of this singleton.
     */
    public static getInstance(): ModelManager {
        if (ModelManager.shared.instance == null) {
            ModelManager.shared.instance = new ModelManager();
        }
        return ModelManager.shared.instance;
    }

    /**
     * Clears loaded models cache.
     */
    public clear(): void {
        this.loadedModelNodes = new Map<string, Node3D>();
        this.loadingModelObservers = new Map<string, ModelManager.ModelObserver[]>();
        if (this.modelLoaders !== undefined) {
            for (let i = 0; i < this.modelLoaders.length; i++) {
                this.modelLoaders[i].clear();
            }
        }
    }

    /**
     * Returns the minimum size of a model.
     */
    public getMinimumSize(): number {
        return ModelManager.MINIMUM_SIZE;
    }

    /**
     * Returns the size of 3D shapes of node after an additional optional transformation.
     * @param node  the root of a model
     * @param transformation the optional transformation applied to the model
     */
    public getSize(node: Node3D, transformation?: ArrayLike<number>): Float32Array {
        const bounds = this.computeBoundsOf(node, transformation);
        return vec3.fromValues(
            Math.max(this.getMinimumSize(), Math.fround(bounds.upper[0] - bounds.lower[0])),
            Math.max(this.getMinimumSize(), Math.fround(bounds.upper[1] - bounds.lower[1])),
            Math.max(this.getMinimumSize(), Math.fround(bounds.upper[2] - bounds.lower[2])));
    }

    /**
     * Returns the center of the bounds of <code>node</code> 3D shapes.
     * @param node  the root of a model
     */
    public getCenter(node: Node3D): Float32Array {
        const bounds = this.computeBoundsOf(node);
        return vec3.fromValues(
            Math.fround(bounds.lower[0] + bounds.upper[0]) / 2,
            Math.fround(bounds.lower[1] + bounds.upper[1]) / 2,
            Math.fround(bounds.lower[2] + bounds.upper[2]) / 2);
    }

    /**
     * Returns the bounds of the 3D shapes of node with an additional optional transformation.
     * @param node  the root of a model
     * @param transformation the optional transformation applied to the model
     */
    public getBounds(node: Node3D, transformation?: ArrayLike<number>): BoundingBox3D {
        const bounds = this.computeBoundsOf(node, transformation);
        return new BoundingBox3D(bounds.lower, bounds.upper);
    }

    /**
     * Returns the bounds of the 3D shapes of node, in the doubles of Java's <code>BoundingBox</code>.
     */
    private computeBoundsOf(node: Node3D, transformation?: ArrayLike<number>): ModelManager.Bounds {
        const matrix = transformation === undefined ? DoubleMatrix.identity() : this.copyOf(transformation);
        return this.computeTransformedBounds(node, matrix);
    }

    private computeTransformedBounds(node: Node3D, transformation: DoubleMatrix.Matrix): ModelManager.Bounds {
        const bounds: ModelManager.Bounds = {lower: [Infinity, Infinity, Infinity], upper: [-Infinity, -Infinity, -Infinity]};
        this.computeBounds(node, bounds, transformation, !this.isOrthogonalRotation(transformation), this.isDeformed(node));
        return bounds;
    }

    /**
     * Returns true if the rotation matrix matches only rotations of
     * a multiple of 90° degrees around x, y or z axis, once its scale is factored out as Java 3D's <code>Transform3D.get(Matrix3f)</code> does.
     */
    private isOrthogonalRotation(transformation: DoubleMatrix.Matrix): boolean {
        for (let i = 0; i < 3; i++) {
            const length = Math.sqrt(transformation[i * 4] * transformation[i * 4]
                + transformation[i * 4 + 1] * transformation[i * 4 + 1]
                + transformation[i * 4 + 2] * transformation[i * 4 + 2]);
            for (let j = 0; j < 3; j++) {
                const element = length === 0 ? 0 : Math.fround(transformation[i * 4 + j] / length);
                // Return false if the matrix contains a value different from 0 1 or -1
                if (Math.abs(element) > 1E-6
                        && Math.abs(element - 1) > 1E-6
                        && Math.abs(element + 1) > 1E-6) {
                    return false;
                }
            }
        }
        return true;
    }

    private computeBounds(node: Node3D | null, bounds: ModelManager.Bounds, parentTransformation: DoubleMatrix.Matrix,
                          transformShapeGeometry: boolean, deformedGeometry: boolean): void {
        if (node instanceof Group3D) {
            if (node instanceof TransformGroup3D) {
                parentTransformation = DoubleMatrix.multiply(parentTransformation, this.getTransformMatrix(node));
            }
            // Compute the bounds of all the node children
            for (let i = 0; i < node.children.length; i++) {
                this.computeBounds(node.children[i], bounds, parentTransformation, transformShapeGeometry, deformedGeometry);
            }
        } else if (node instanceof Link3D) {
            this.computeBounds(node.getSharedGroup(), bounds, parentTransformation, transformShapeGeometry, deformedGeometry);
        } else if (node instanceof Shape3D) {
            if (transformShapeGeometry
                    || deformedGeometry
                       && !this.isOrthogonalRotation(parentTransformation)) {
                this.computeTransformedGeometryBounds(node, parentTransformation, bounds);
            } else {
                this.combineTransformedBox(node.getBounds(), parentTransformation, bounds);
            }
        }
    }

    /**
     * Returns the transformation of <code>group</code> as the doubles Java 3D's <code>Transform3D</code> holds.
     */
    private getTransformMatrix(group: TransformGroup3D): DoubleMatrix.Matrix {
        const transform = mat4.create();
        group.getTransform(transform);
        return this.copyOf(transform);
    }

    private copyOf(values: ArrayLike<number>): number[] {
        const copy: number[] = [];
        for (let i = 0; i < values.length; i++) {
            copy.push(values[i]);
        }
        return copy;
    }

    /**
     * Combines to <code>bounds</code> the box of a shape in its parent's transformation, as Java 3D's <code>BoundingBox.transform</code> does:
     * its 8 corners, transformed in doubles.
     */
    private combineTransformedBox(shapeBounds: BoundingBox3D, transformation: DoubleMatrix.Matrix, bounds: ModelManager.Bounds): void {
        if (!shapeBounds.isEmpty()) {
            const lower = vec3.create();
            shapeBounds.getLower(lower);
            const upper = vec3.create();
            shapeBounds.getUpper(upper);
            for (let corner = 0; corner < 8; corner++) {
                const point = DoubleMatrix.transformPoint(transformation,
                    (corner & 1) === 0 ? upper[0] : lower[0],
                    (corner & 2) === 0 ? upper[1] : lower[1],
                    (corner & 4) === 0 ? upper[2] : lower[2]);
                this.combinePoint(bounds, point[0], point[1], point[2]);
            }
        }
    }

    private computeTransformedGeometryBounds(shape: Shape3D, transformation: DoubleMatrix.Matrix, bounds: ModelManager.Bounds): void {
        for (let i = 0; i < shape.geometries.length; i++) {
            const geometry = shape.geometries[i];
            for (let index = 0; index < geometry.vertexIndices.length; index++) {
                const vertex = geometry.vertices[geometry.vertexIndices[index]];
                // A vertex is a Point3f, which Java 3D's Transform3D gives back in floats
                const point = DoubleMatrix.transformPoint(transformation, vertex[0], vertex[1], vertex[2]);
                this.combinePoint(bounds, Math.fround(point[0]), Math.fround(point[1]), Math.fround(point[2]));
            }
        }
    }

    private combinePoint(bounds: ModelManager.Bounds, x: number, y: number, z: number): void {
        const point = [x, y, z];
        for (let i = 0; i < 3; i++) {
            if (bounds.lower[i] > point[i]) {
                bounds.lower[i] = point[i];
            }
            if (bounds.upper[i] < point[i]) {
                bounds.upper[i] = point[i];
            }
        }
    }

    /**
     * Returns a transform group that will transform the model node
     * to let it fill a box of the given width centered on the origin.
     * @param node     the root of a model with any size and location
     * @param modelRotation the rotation applied to the model before normalization
     *                 or <code>null</code> if no transformation should be applied to node.
     * @param width    the width of the box
     * @param modelCenteredAtOrigin if <code>true</code> or missing, center will be moved
     *                 to match the origin after the model rotation is applied
     */
    public getNormalizedTransformGroup(node: Node3D, modelRotation: number[][] | null, width: number, modelCenteredAtOrigin?: boolean): TransformGroup3D {
        return new TransformGroup3D(this.getNormalizedTransform(node, modelRotation, width, modelCenteredAtOrigin));
    }

    /**
     * Returns a transformation matrix that will transform the model node
     * to let it fill a box of the given width centered on the origin.
     * @param node     the root of a model with any size and location
     * @param modelRotation the rotation applied to the model before normalization
     *                 or <code>null</code> if no transformation should be applied to node.
     * @param width    the width of the box
     * @param modelCenteredAtOrigin if <code>true</code> or missing, center will be moved to match the origin
     *                 after the model rotation is applied
     */
    public getNormalizedTransform(node: Node3D, modelRotation: number[][] | null, width: number, modelCenteredAtOrigin: boolean = true): Float32Array {
        // Get model bounding box size
        let bounds = this.computeBoundsOf(node);
        // Translate model to its center
        const translation = DoubleMatrix.translation(
            -bounds.lower[0] - (bounds.upper[0] - bounds.lower[0]) / 2,
            -bounds.lower[1] - (bounds.upper[1] - bounds.lower[1]) / 2,
            -bounds.lower[2] - (bounds.upper[2] - bounds.lower[2]) / 2);

        let modelTransform: DoubleMatrix.Matrix;
        if (modelRotation != null) {
            // Get model bounding box size with model rotation
            const rotationTransform = DoubleMatrix.multiply(this.getRotationMatrix(modelRotation), translation);
            bounds = this.computeTransformedBounds(node, rotationTransform);
            modelTransform = DoubleMatrix.identity();
            if (modelCenteredAtOrigin) {
                // Move model back to its new center
                modelTransform = DoubleMatrix.translation(
                    -bounds.lower[0] - (bounds.upper[0] - bounds.lower[0]) / 2,
                    -bounds.lower[1] - (bounds.upper[1] - bounds.lower[1]) / 2,
                    -bounds.lower[2] - (bounds.upper[2] - bounds.lower[2]) / 2);
            }
            modelTransform = DoubleMatrix.multiply(modelTransform, rotationTransform);
        } else {
            modelTransform = translation;
        }

        // Scale model to make it fill a 1 unit wide box
        // The width is a float in Java
        const floatWidth = Math.fround(width);
        const scaleOneTransform = DoubleMatrix.scaling(
            floatWidth / Math.max(this.getMinimumSize(), bounds.upper[0] - bounds.lower[0]),
            floatWidth / Math.max(this.getMinimumSize(), bounds.upper[1] - bounds.lower[1]),
            floatWidth / Math.max(this.getMinimumSize(), bounds.upper[2] - bounds.lower[2]));
        return Float32Array.from(DoubleMatrix.multiply(scaleOneTransform, modelTransform));
    }

    /**
     * Returns a transformation matching the given rotation.
     * @param modelRotation  the desired rotation.
     */
    public getRotationTransformation(modelRotation: number[][]): Float32Array {
        return Float32Array.from(this.getRotationMatrix(modelRotation));
    }

    /**
     * Returns the rotation as the matrix of doubles Java 3D's <code>setRotation(Matrix3f)</code> gives an identity transform.
     */
    private getRotationMatrix(modelRotation: number[][]): DoubleMatrix.Matrix {
        const matrix = DoubleMatrix.identity();
        for (let row = 0; row < 3; row++) {
            for (let column = 0; column < 3; column++) {
                matrix[4 * column + row] = Math.fround(modelRotation[row][column]);
            }
        }
        return matrix;
    }

    /**
     * Returns a transformation able to place in the scene the normalized model
     * of the given <code>piece</code>.
     * @param piece  a piece of furniture
     * @param normalizedModelNode  the node matching the normalized model of the piece.
     *              This parameter is required only if the piece is rotated horizontally
     */
    public getPieceOfFurnitureNormalizedModelTransformation(piece: HomePieceOfFurniture, normalizedModelNode?: Node3D | null): Float32Array {
        // Set piece size
        let pieceWidth = piece.getWidth();
        // If piece model is mirrored, inverse its width
        if (piece.isModelMirrored()) {
            pieceWidth *= -1;
        }
        const scale = DoubleMatrix.scaling(pieceWidth, piece.getHeight(), piece.getDepth());

        let modelTransform: DoubleMatrix.Matrix;
        let height: number;
        if (piece.isHorizontallyRotated() && normalizedModelNode != null) {
            // Change its angles around horizontal axes
            let horizontalRotationAndScale = DoubleMatrix.identity();
            if (piece.getPitch() !== 0) {
                horizontalRotationAndScale = DoubleMatrix.rotationX(-piece.getPitch());
            }
            if (piece.getRoll() !== 0) {
                horizontalRotationAndScale = DoubleMatrix.multiply(DoubleMatrix.rotationZ(-piece.getRoll()), horizontalRotationAndScale);
            }
            horizontalRotationAndScale = DoubleMatrix.multiply(horizontalRotationAndScale, scale);

            // Compute center location when the piece is rotated around horizontal axes
            const rotatedModelBounds = this.computeTransformedBounds(normalizedModelNode, horizontalRotationAndScale);
            modelTransform = DoubleMatrix.multiply(DoubleMatrix.translation(
                -rotatedModelBounds.lower[0] - (rotatedModelBounds.upper[0] - rotatedModelBounds.lower[0]) / 2,
                -rotatedModelBounds.lower[1] - (rotatedModelBounds.upper[1] - rotatedModelBounds.lower[1]) / 2,
                -rotatedModelBounds.lower[2] - (rotatedModelBounds.upper[2] - rotatedModelBounds.lower[2]) / 2), horizontalRotationAndScale);
            height = Math.fround(Math.max(this.getMinimumSize(), rotatedModelBounds.upper[1] - rotatedModelBounds.lower[1]));
        } else {
            modelTransform = scale;
            height = piece.getHeight();
        }

        // Change its angle around y axis
        const verticalRotation = DoubleMatrix.multiply(DoubleMatrix.rotationY(-piece.getAngle()), modelTransform);

        // Translate it to its location
        const level = piece.getLevel();
        const levelElevation = level != null ? level.getElevation() : 0;
        const pieceTransform = DoubleMatrix.multiply(DoubleMatrix.translation(
            piece.getX(),
            Math.fround(Math.fround(piece.getElevation() + Math.fround(height / 2)) + levelElevation),
            piece.getY()), verticalRotation);
        return Float32Array.from(pieceTransform);
    }

    /**
     * Reads a 3D node from content with supported loaders
     * and notifies the loaded model to the given <code>modelObserver</code> once available
     * with its <code>modelUpdated</code> and <code>modelError</code> methods.
     * @param content an object containing a model
     * @param synchronous optional parameter equal to false by default
     * @param modelObserver
     *            the observer containing <code>modelUpdated(model)</code>, <code>modelError(error)</code>,
     *            <code>progression(part, info, percentage)</code> optional methods that will be
     *            notified once the model is available or if an error happens,
     *            with <code>model<code> being an instance of <code>Node3D</code>,
     *            <code>error</code>, <code>part</code>, <code>info</code> strings
     *            and <code>percentage</code> a number.
     */
    public loadModel(content: URLContent, modelObserver: ModelManager.ModelObserver): void;
    public loadModel(content: URLContent, synchronous: boolean | undefined, modelObserver: ModelManager.ModelObserver): void;
    public loadModel(content: URLContent, synchronousOrObserver: boolean | undefined | ModelManager.ModelObserver, observer?: ModelManager.ModelObserver): void {
        let synchronous: boolean;
        let modelObserver: ModelManager.ModelObserver;
        if (observer === undefined) {
            modelObserver = synchronousOrObserver as ModelManager.ModelObserver;
            synchronous = false;
        } else {
            modelObserver = observer;
            synchronous = synchronousOrObserver as boolean;
        }
        const contentUrl = content.getURL();
        const loadedModel = this.loadedModelNodes.get(contentUrl);
        if (loadedModel !== undefined) {
            // Notify cached model to observer with a clone of the model
            if (modelObserver.modelUpdated !== undefined) {
                modelObserver.modelUpdated(this.cloneNode(loadedModel));
            }
        } else if (synchronous) {
            let notified = false;
            this.load(content, synchronous, {
                    modelLoaded: (model: Node3D): void => {
                        this.loadedModelNodes.set(contentUrl, model);
                        notified = true;
                        if (modelObserver.modelUpdated !== undefined) {
                            modelObserver.modelUpdated(this.cloneNode(model));
                        }
                    },
                    modelError: (error: unknown): void => {
                        if (notified) {
                            // The observer's own failure, already given to the caller
                            throw error;
                        }
                        if (modelObserver.modelError !== undefined) {
                            modelObserver.modelError(error);
                        }
                    },
                    progression: (part: string, info: string, percentage: number): void => {
                        if (modelObserver.progression !== undefined) {
                            modelObserver.progression(part, info, percentage);
                        }
                    }
                });
        } else {
            const waitingObservers = this.loadingModelObservers.get(contentUrl);
            if (waitingObservers !== undefined) {
                // If observers list exists, content model is already being loaded
                // register observer for future notification
                waitingObservers.push(modelObserver);
            } else {
                // Create a list of observers that will be notified once content model is loaded
                this.loadingModelObservers.set(contentUrl, [modelObserver]);

                this.load(content, synchronous, {
                        modelLoaded: (model: Node3D): void => {
                            this.loadedModelNodes.set(contentUrl, model);
                            const observers = this.takeObservers(contentUrl);
                            this.notifyObservers(observers, (observer: ModelManager.ModelObserver): void => {
                                if (observer.modelUpdated !== undefined) {
                                    observer.modelUpdated(this.cloneNode(model));
                                }
                            });
                        },
                        modelError: (error: unknown): void => {
                            const observers = this.takeObservers(contentUrl);
                            this.notifyObservers(observers, (observer: ModelManager.ModelObserver): void => {
                                if (observer.modelError !== undefined) {
                                    observer.modelError(error);
                                }
                            });
                        },
                        progression: (part: string, info: string, percentage: number): void => {
                            const observers = this.loadingModelObservers.get(contentUrl);
                            this.notifyObservers(observers === undefined ? [] : observers, (observer: ModelManager.ModelObserver): void => {
                                if (observer.progression !== undefined) {
                                    observer.progression(part, info, percentage);
                                }
                            });
                        }
                    });
            }
        }
    }

    /**
     * Returns the observers waiting for the model of the content, and forgets them.
     */
    private takeObservers(contentUrl: string): ModelManager.ModelObserver[] {
        const observers = this.loadingModelObservers.get(contentUrl);
        this.loadingModelObservers.delete(contentUrl);
        return observers === undefined ? [] : observers;
    }

    /**
     * Tells each of the observers, even when one of them fails: the first failure is thrown once they are all told.
     */
    private notifyObservers(observers: ModelManager.ModelObserver[], notify: (observer: ModelManager.ModelObserver) => void): void {
        let failure: { error: unknown } | null = null;
        for (let i = 0; i < observers.length; i++) {
            try {
                notify(observers[i]);
            } catch (ex) {
                if (failure == null) {
                    failure = {error: ex};
                }
            }
        }
        if (failure != null) {
            throw failure.error;
        }
    }

    /**
     * Removes the model matching the given content from the manager.
     * @param content an object containing a model
     * @param disposeGeometries if <code>true</code> model geometries will be disposed too
     */
    public unloadModel(content: URLContent, disposeGeometries: boolean): void {
        const contentUrl = content.getURL();
        const modelRoot = this.loadedModelNodes.get(contentUrl);
        this.loadedModelNodes.delete(contentUrl);
        this.loadingModelObservers.delete(contentUrl);
        if (disposeGeometries) {
            this.disposeGeometries(modelRoot);
        }
    }

    /**
     * Frees geometry data of the given <code>node</code>.
     * @param node  the root of a model
     */
    public disposeGeometries(node: Node3D | null | undefined): void {
        if (node instanceof Group3D) {
            for (let i = 0; i < node.children.length; i++) {
                this.disposeGeometries(node.children[i]);
            }
        } else if (node instanceof Link3D) {
            // Not a problem to dispose more than once geometries of a shared group
            this.disposeGeometries(node.getSharedGroup());
        } else if (node instanceof Shape3D) {
            const geometries = node.getGeometries();
            for (let i = 0; i < geometries.length; i++) {
                geometries[i].disposeCoordinates();
            }
        }
    }

    /**
     * Returns a clone of the given <code>node</code>.
     * All the children and the attributes of the given node are duplicated except the geometries
     * and the texture images of shapes.
     * @param node  the root of a model
     */
    public cloneNode(node: Node3D): Node3D {
        return this.cloneNodeWithSharedGroups(node, new Map<SharedGroup3D, SharedGroup3D>());
    }

    private cloneNodeWithSharedGroups(node: Node3D, clonedSharedGroups: Map<SharedGroup3D, SharedGroup3D>): Node3D {
        if (node instanceof Shape3D) {
            const clonedShape = node.clone();
            const appearance = node.getAppearance();
            if (appearance != null) {
                clonedShape.setAppearance(appearance.clone());
            }
            return clonedShape;
        } else if (node instanceof Link3D) {
            const clonedLink = node.clone();
            // Force duplication of shared groups too if not duplicated yet
            const sharedGroup = node.getSharedGroup();
            if (sharedGroup != null) {
                let clonedSharedGroup = clonedSharedGroups.get(sharedGroup);
                if (clonedSharedGroup === undefined) {
                    clonedSharedGroup = sharedGroup.clone();
                    clonedSharedGroups.set(sharedGroup, clonedSharedGroup);
                    this.cloneChildren(sharedGroup, clonedSharedGroup, clonedSharedGroups);
                }
                clonedLink.setSharedGroup(clonedSharedGroup);
            }
            return clonedLink;
        } else if (node instanceof Group3D) {
            const clonedGroup = node.clone();
            this.cloneChildren(node, clonedGroup, clonedSharedGroups);
            return clonedGroup;
        } else {
            return node.clone();
        }
    }

    private cloneChildren(group: Group3D, clonedGroup: Group3D, clonedSharedGroups: Map<SharedGroup3D, SharedGroup3D>): void {
        const children = group.getChildren();
        for (let i = 0; i < children.length; i++) {
            clonedGroup.addChild(this.cloneNodeWithSharedGroups(children[i], clonedSharedGroups));
        }
    }

    /**
     * Loads the node from <code>content</code> with supported loaders.
     * @param content an object containing a model
     * @param synchronous
     * @param modelObserver  the observer that will be notified once the model is available
     *           or if an error happens
     */
    private load(content: URLContent, synchronous: boolean, modelObserver: ModelManager.LoadObserver): void {
        const contentUrl = content.getURL();
        if (this.modelLoaders === undefined) {
            // As model loaders are reentrant, use the same loaders for multiple loading
            this.modelLoaders = [new OBJLoader(), new DAELoader(), new Max3DSLoader()];
        }
        const modelLoaders = this.modelLoaders;
        let modelLoaderIndex = 0;
        const modelLoadingObserver: ModelLoader.LoadingObserver = {
            modelLoaded: (model: Node3D): void => {
                const bounds = this.computeTransformedBounds(model, DoubleMatrix.identity());
                if (bounds.lower[0] !== Infinity || bounds.lower[1] !== Infinity || bounds.lower[2] !== Infinity
                        || bounds.upper[0] !== -Infinity || bounds.upper[1] !== -Infinity || bounds.upper[2] !== -Infinity) {
                    try {
                        this.updateWindowPanesTransparency(model);
                        if (model instanceof Group3D) {
                            this.updateDeformableModelHierarchy(model);
                            this.replaceMultipleSharedShapes(model);
                        }
                        model.setUserData(content);
                    } catch (ex) {
                        // A model that can't be turned into a scene is an error, not a loading that never ends
                        modelObserver.modelError(ex);
                        return;
                    }
                    modelObserver.modelLoaded(model);
                } else if (++modelLoaderIndex < modelLoaders.length) {
                    modelLoaders[modelLoaderIndex].load(contentUrl, synchronous, modelLoadingObserver);
                } else {
                    modelObserver.modelError("Unsupported 3D format");
                }
            },
            modelError: (error: unknown): void => {
                modelObserver.modelError(error);
            },
            progression: (part: string, info: string, percentage: number): void => {
                modelObserver.progression(part, info, percentage);
            }
        };
        modelLoaders[0].load(contentUrl, synchronous, modelLoadingObserver);
    }

    /**
     * Updates the transparency of window panes shapes.
     */
    private updateWindowPanesTransparency(node: Node3D | null): void {
        if (node instanceof Group3D) {
            for (let i = 0; i < node.children.length; i++) {
                this.updateWindowPanesTransparency(node.children[i]);
            }
        } else if (node instanceof Link3D) {
            this.updateWindowPanesTransparency(node.getSharedGroup());
        } else if (node instanceof Shape3D) {
            const name = node.getName();
            if (name != null
                    && name.indexOf(ModelManager.WINDOW_PANE_SHAPE_PREFIX) === 0) {
                let appearance = node.getAppearance();
                if (appearance == null) {
                    appearance = new Appearance3D();
                    node.setAppearance(appearance);
                }
                if (appearance.getTransparency() === undefined) {
                    appearance.setTransparency(0.5);
                }
            }
        }
    }

    /**
     * Updates the hierarchy of nodes with intermediate pickable nodes to help deforming models.
     */
    private updateDeformableModelHierarchy(group: Group3D): void {
        // Try to reorganize node hierarchy of mannequin model
        if (ModelManager.MANNEQUIN_PREFIXES.every((prefix: string): boolean => this.containsNode(group, prefix))) {
            // Head
            const head = this.extractNodes(group, ModelManager.MANNEQUIN_HEAD_PREFIX, null);
            const headGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_NECK_PREFIX, [head]);

            // Left arm
            const leftHand = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_HAND_PREFIX, null);
            const leftHandGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_WRIST_PREFIX, [leftHand]);
            const leftForearm = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_FOREARM_PREFIX, null);
            const leftWrist = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_WRIST_PREFIX, null);
            const leftForearmGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_ELBOW_PREFIX, [leftForearm, leftWrist, leftHandGroup]);
            const leftArm = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_ARM_PREFIX, null);
            const leftElbow = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_ELBOW_PREFIX, null);
            const leftArmGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_SHOULDER_PREFIX, [leftArm, leftElbow, leftForearmGroup]);

            // Right arm
            const rightHand = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_HAND_PREFIX, null);
            const rightHandGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_WRIST_PREFIX, [rightHand]);
            const rightForearm = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_FOREARM_PREFIX, null);
            const rightWrist = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_WRIST_PREFIX, null);
            const rightForearmGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_ELBOW_PREFIX, [rightForearm, rightWrist, rightHandGroup]);
            const rightArm = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_ARM_PREFIX, null);
            const rightElbow = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_ELBOW_PREFIX, null);
            const rightArmGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_SHOULDER_PREFIX, [rightArm, rightElbow, rightForearmGroup]);

            // Chest
            const chest = this.extractNodes(group, ModelManager.MANNEQUIN_CHEST_PREFIX, null);
            const leftShoulder = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_SHOULDER_PREFIX, null);
            const rightShoulder = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_SHOULDER_PREFIX, null);
            const neck = this.extractNodes(group, ModelManager.MANNEQUIN_NECK_PREFIX, null);
            const chestGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_ABDOMEN_CHEST_PREFIX,
                [chest, leftShoulder, leftArmGroup, rightShoulder, rightArmGroup, neck, headGroup]);

            // Left leg
            const leftFoot = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_FOOT_PREFIX, null);
            const leftFootGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_ANKLE_PREFIX, [leftFoot]);
            const leftLeg = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_LEG_PREFIX, null);
            const leftAnkle = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_ANKLE_PREFIX, null);
            const leftLegGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_KNEE_PREFIX, [leftLeg, leftAnkle, leftFootGroup]);
            const leftThigh = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_THIGH_PREFIX, null);
            const leftKnee = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_KNEE_PREFIX, null);
            const leftThighGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_LEFT_HIP_PREFIX, [leftThigh, leftKnee, leftLegGroup]);

            // Right leg
            const rightFoot = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_FOOT_PREFIX, null);
            const rightFootGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_ANKLE_PREFIX, [rightFoot]);
            const rightLeg = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_LEG_PREFIX, null);
            const rightAnkle = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_ANKLE_PREFIX, null);
            const rightLegGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_KNEE_PREFIX, [rightLeg, rightAnkle, rightFootGroup]);
            const rightThigh = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_THIGH_PREFIX, null);
            const rightKnee = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_KNEE_PREFIX, null);
            const rightThighGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_RIGHT_HIP_PREFIX, [rightThigh, rightKnee, rightLegGroup]);

            // Pelvis
            const pelvis = this.extractNodes(group, ModelManager.MANNEQUIN_PELVIS_PREFIX, null);
            const leftHip = this.extractNodes(group, ModelManager.MANNEQUIN_LEFT_HIP_PREFIX, null);
            const rightHip = this.extractNodes(group, ModelManager.MANNEQUIN_RIGHT_HIP_PREFIX, null);
            const pelvisGroup = this.createPickableTransformGroup(ModelManager.MANNEQUIN_ABDOMEN_PELVIS_PREFIX,
                [pelvis, leftHip, leftThighGroup, rightHip, rightThighGroup]);

            const abdomen = this.extractNodes(group, ModelManager.MANNEQUIN_ABDOMEN_PREFIX, null);
            group.addChild(abdomen!);
            group.addChild(chestGroup);
            group.addChild(pelvisGroup);
        } else {
            // Reorganize rotating openings
            this.updateSimpleDeformableModelHierarchy(group, null, ModelManager.HINGE_PREFIX,
                [ModelManager.OPENING_ON_HINGE_PREFIX, ModelManager.WINDOW_PANE_ON_HINGE_PREFIX, ModelManager.MIRROR_ON_HINGE_PREFIX]);
            this.updateSimpleDeformableModelHierarchy(group, null, ModelManager.BALL_PREFIX, [ModelManager.ARM_ON_BALL_PREFIX]);
            // Reorganize sliding openings
            this.updateSimpleDeformableModelHierarchy(group, ModelManager.UNIQUE_RAIL_PREFIX, ModelManager.RAIL_PREFIX,
                [ModelManager.OPENING_ON_RAIL_PREFIX, ModelManager.WINDOW_PANE_ON_RAIL_PREFIX, ModelManager.MIRROR_ON_RAIL_PREFIX]);
            // Reorganize sub hierarchies
            const movedNodes: Node3D[] = [];
            while (this.updateDeformableModelSubTransformedHierarchy(group, group,
                    [ModelManager.HINGE_PREFIX, ModelManager.BALL_PREFIX, ModelManager.RAIL_PREFIX],
                    [ModelManager.OPENING_ON_HINGE_PREFIX, ModelManager.ARM_ON_BALL_PREFIX, ModelManager.OPENING_ON_RAIL_PREFIX], movedNodes)) {
            }
        }
    }

    /**
     * Reorganizes the openings named after <code>openingPrefixes</code> and a number into a group that turns around, or slides along,
     * the reference node named after <code>referenceNodePrefix</code> and the same number.
     * @param uniqueReferenceNodePrefix  the prefix of a reference node common to all the openings, or <code>null</code>
     * @param openingPrefixes  the prefixes of the opening, of its window pane and of its mirror, the last two may be missing
     */
    private updateSimpleDeformableModelHierarchy(group: Group3D, uniqueReferenceNodePrefix: string | null, referenceNodePrefix: string,
                                                 openingPrefixes: string[]): void {
        const containsOpening = (i: number): boolean => openingPrefixes.some((prefix: string): boolean => this.containsNode(group, prefix + i));
        if (containsOpening(1)) {
            if (this.containsNode(group, referenceNodePrefix + 1)) {
                // Reorganize openings with multiple reference nodes
                let i = 1;
                do {
                    const referenceNode = this.extractNodes(group, referenceNodePrefix + i, null);
                    const openingGroup = this.createPickableTransformGroup(referenceNodePrefix + i,
                        openingPrefixes.map((prefix: string): Group3D | null => this.extractNodes(group, prefix + i, null)));
                    group.addChild(referenceNode!);
                    group.addChild(openingGroup);
                    i++;
                } while (this.containsNode(group, referenceNodePrefix + i) && containsOpening(i));
            } else if (uniqueReferenceNodePrefix != null
                       && this.containsNode(group, uniqueReferenceNodePrefix)) {
                // Reorganize openings with a unique reference node
                const referenceNode = this.extractNodes(group, uniqueReferenceNodePrefix, null);
                group.addChild(referenceNode!);
                let i = 1;
                do {
                    group.addChild(this.createPickableTransformGroup(referenceNodePrefix + i,
                        openingPrefixes.map((prefix: string): Group3D | null => this.extractNodes(group, prefix + i, null))));
                    i++;
                } while (containsOpening(i));
            }
        }
    }

    /**
     * Returns <code>true</code> if the given <code>node</code> or a node in its hierarchy
     * contains a node which name, stored in user data, starts with <code>prefix</code>.
     * @param node   a node
     * @param prefix a string
     */
    public containsNode(node: Node3D, prefix: string): boolean {
        const name = node.getName();
        if (name != null
                && name.indexOf(prefix) === 0) {
            return true;
        }
        if (node instanceof Group3D) {
            for (let i = node.getChildren().length - 1; i >= 0; i--) {
                if (this.containsNode(node.getChild(i), prefix)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Searches among the given <code>node</code> and its children the nodes which name, stored in user data, starts with <code>name</code>,
     * then returns a group containing the found nodes.
     */
    private extractNodes(node: Node3D, name: string, destinationGroup: Group3D | null): Group3D | null {
        const nodeName = node.getName();
        if (nodeName != null
                && nodeName.indexOf(name) === 0) {
            this.removeFromParent(node);
            if (destinationGroup == null) {
                destinationGroup = new Group3D();
            }
            destinationGroup.addChild(node);
        }
        if (node instanceof Group3D) {
            // Enumerate children
            for (let i = node.getChildren().length - 1; i >= 0; i--) {
                destinationGroup = this.extractNodes(node.getChild(i), name, destinationGroup);
            }
        }
        return destinationGroup;
    }

    /**
     * Removes the node from the group that holds it.
     */
    private removeFromParent(node: Node3D): void {
        const parent = node.getParent();
        if (!(parent instanceof Group3D)) {
            throw new IllegalArgumentError("The node " + node.getName() + " has no parent group");
        }
        parent.removeChild(node);
    }

    /**
     * Returns a pickable group with its <code>children</code> and the given reference node as user data.
     */
    private createPickableTransformGroup(deformableGroupPrefix: string, children: (Node3D | null)[]): TransformGroup3D {
        const transformGroup = new TransformGroup3D();
        transformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
        transformGroup.setName(deformableGroupPrefix + ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX);
        // Store the node around which objects should turn
        for (let i = 0; i < children.length; i++) {
            const child = children[i];
            if (child != null) {
                transformGroup.addChild(child);
            }
        }
        return transformGroup;
    }

    /**
     * Updates the first node found in the given <code>group</code> which specifies a transformation
     * which should depend on another transformed node.
     * @return <code>true</code> if such a node was found and attached to another transformation
     */
    private updateDeformableModelSubTransformedHierarchy(group: Group3D, node: Node3D, referenceNodePrefixes: string[],
                                                         subTransformationOpeningPrefixes: string[], movedNodes: Node3D[]): boolean {
        if (group !== node
                && movedNodes.indexOf(node) < 0) {
            const name = node.getName();
            if (name != null) {
                for (let i = 0; i < referenceNodePrefixes.length; i++) {
                    const prefix = referenceNodePrefixes[i];
                    if (name.indexOf(prefix) === 0) {
                        const index = name.indexOf(ModelManager.SUB_TRANSFORMATION_SEPARATOR);
                        if (index > 0) {
                            for (let j = 0; j < subTransformationOpeningPrefixes.length; j++) {
                                const subTransformationIndex = name.indexOf(subTransformationOpeningPrefixes[j], index + ModelManager.SUB_TRANSFORMATION_SEPARATOR.length);
                                if (subTransformationIndex >= 0) {
                                    movedNodes.push(node);
                                    const referenceNode = node.getParent() as Group3D;
                                    const parent = referenceNode.getParent();
                                    if (parent instanceof Group3D) {
                                        let nodeIndex = parent.getChildren().indexOf(referenceNode);
                                        let pickableGroup: Node3D | undefined = parent.getChild(++nodeIndex);
                                        while (!(pickableGroup instanceof TransformGroup3D)) {
                                            if (nodeIndex >= parent.getChildren().length) {
                                                throw new IllegalArgumentError("No transformation follows the reference node " + referenceNode.getName());
                                            }
                                            pickableGroup = parent.getChild(++nodeIndex);
                                        }
                                        let lastDigitIndex = subTransformationIndex + subTransformationOpeningPrefixes[j].length;
                                        while (lastDigitIndex < name.length && name.charAt(lastDigitIndex) >= "0" && name.charAt(lastDigitIndex) <= "9") {
                                            lastDigitIndex++;
                                        }
                                        // Remove node and its sibling group and attach it to parent transformation
                                        if (this.attachNodesToPickableTransformGroup(group,
                                                referenceNodePrefixes[j] + name.substring(subTransformationIndex + subTransformationOpeningPrefixes[j].length, lastDigitIndex),
                                                [referenceNode, pickableGroup])) {
                                            return true;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = children.length - 1; i >= 0; i--) {
                if (this.updateDeformableModelSubTransformedHierarchy(group, children[i], referenceNodePrefixes, subTransformationOpeningPrefixes, movedNodes)) {
                    return true;
                }
            }
        }
        return false;
    }

    private attachNodesToPickableTransformGroup(node: Node3D, groupPrefix: string, movedNodes: Node3D[]): boolean {
        if (node instanceof TransformGroup3D
                && (groupPrefix + ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX) === node.getName()) {
            for (let i = 0; i < movedNodes.length; i++) {
                const movedNode = movedNodes[i];
                this.removeFromParent(movedNode);
                node.addChild(movedNode);
            }
            return true;
        } else if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                if (this.attachNodesToPickableTransformGroup(children[i], groupPrefix, movedNodes)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if the given <code>node</code> or its children contains at least a deformable group.
     * @param node  the root of a model
     */
    public containsDeformableNode(node: Node3D): boolean {
        if (this.isDeformableGroup(node)) {
            return true;
        } else if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                if (this.containsDeformableNode(children[i])) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns <code>true</code> if the given <code>node</code> is a transform group with a deformable name.
     */
    private isDeformableGroup(node: Node3D): node is TransformGroup3D {
        if (node instanceof TransformGroup3D) {
            const name = node.getName();
            return name != null && name.length >= ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX.length
                && name.lastIndexOf(ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX) === name.length - ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX.length;
        }
        return false;
    }

    /**
     * Returns <code>true</code> if the given <code>node</code> or its children contains is a deformed transformed group.
     */
    private isDeformed(node: Node3D): boolean {
        if (this.isDeformableGroup(node)) {
            return !TransformGroup3D.isIdentity(this.getTransformMatrix(node));
        } else if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                if (this.isDeformed(children[i])) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Returns the materials used by the children shapes of the given <code>node</code>,
     * attributing their <code>creator</code> to them.
     * @param node
     * @param ignoreEdgeColorMaterial
     * @param creator
     */
    public getMaterials(node: Node3D): HomeMaterial[];
    public getMaterials(node: Node3D, creator: string | null): HomeMaterial[];
    public getMaterials(node: Node3D, ignoreEdgeColorMaterial: boolean, creator: string | null): HomeMaterial[];
    public getMaterials(node: Node3D, ignoreEdgeColorMaterialOrCreator?: boolean | string | null, creatorParameter?: string | null): HomeMaterial[] {
        let ignoreEdgeColorMaterial = false;
        let creator: string | null = null;
        if (creatorParameter !== undefined) {
            ignoreEdgeColorMaterial = ignoreEdgeColorMaterialOrCreator as boolean;
            creator = creatorParameter;
        } else if (ignoreEdgeColorMaterialOrCreator !== undefined) {
            creator = ignoreEdgeColorMaterialOrCreator as string | null;
        }

        const appearances: Appearance3D[] = [];
        this.searchAppearances(node, ignoreEdgeColorMaterial, appearances);
        const materials: HomeMaterial[] = [];
        for (let i = 0; i < appearances.length; i++) {
            const appearance = appearances[i];
            let color: number | null = null;
            let shininess: number | null = null;
            const diffuseColor = appearance.getDiffuseColor();
            if (diffuseColor != null) {
                color = 0xFF000000
                    | (this.getColorComponent(diffuseColor[0]) << 16)
                    | (this.getColorComponent(diffuseColor[1]) << 8)
                    | this.getColorComponent(diffuseColor[2]);
                // A Java 3D material that sets no shininess has the default 64
                const appearanceShininess = appearance.getShininess();
                shininess = Math.fround((appearanceShininess != null ? appearanceShininess : ModelManager.DEFAULT_SHININESS) / 128);
            }
            const appearanceTexture = appearance.getTextureImage();
            let texture: HomeTexture | null = null;
            if (appearanceTexture != null) {
                const textureImageUrl = "url" in appearanceTexture ? appearanceTexture.url : undefined;
                if (textureImageUrl != null) {
                    const textureImage = new SimpleURLContent(textureImageUrl);
                    let textureImageName = textureImageUrl.substring(textureImageUrl.lastIndexOf("/") + 1);
                    const lastPoint = textureImageName.lastIndexOf(".");
                    if (lastPoint !== -1) {
                        textureImageName = textureImageName.substring(0, lastPoint);
                    }
                    texture = new HomeTexture(
                        new CatalogTexture(null, textureImageName, textureImage, -1, -1, creator));
                }
            }
            const materialName = appearance.getName();
            const homeMaterial = new HomeMaterial(materialName === undefined ? null : materialName, color, texture, shininess);
            // Don't add twice materials with the same name
            if (!materials.some((material: HomeMaterial): boolean => material.getName() === homeMaterial.getName())) {
                materials.push(homeMaterial);
            }
        }
        // The names are all different, and at most one is missing: Java's comparison, which puts the missing name first
        materials.sort((m1: HomeMaterial, m2: HomeMaterial): number => {
            const name1 = m1.getName();
            const name2 = m2.getName();
            if (name1 == null) {
                return -1;
            } else if (name2 == null) {
                return 1;
            } else {
                return name1 < name2 ? -1 : 1;
            }
        });
        return materials;
    }

    /**
     * Returns the 0 to 255 integer Java gives a color component: its float times 255, truncated.
     */
    private getColorComponent(component: number): number {
        return Math.fround(Math.fround(component) * 255) | 0;
    }

    private searchAppearances(node: Node3D | null, ignoreEdgeColorMaterial: boolean, appearances: Appearance3D[]): void {
        if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.searchAppearances(children[i], ignoreEdgeColorMaterial, appearances);
            }
        } else if (node instanceof Link3D) {
            this.searchAppearances(node.getSharedGroup(), ignoreEdgeColorMaterial, appearances);
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if (appearance != null
                    && (!ignoreEdgeColorMaterial
                        || !this.isEdgeColorMaterial(appearance))
                    && appearances.indexOf(appearance) === -1) {
                appearances.push(appearance);
            }
        }
    }

    private isEdgeColorMaterial(appearance: Appearance3D): boolean {
        const name = appearance.getName();
        return name !== undefined && name.indexOf(ModelManager.EDGE_COLOR_MATERIAL_PREFIX) === 0;
    }

    /**
     * Replaces multiple shared shapes of the given <code>node</code> with one shape with transformed geometries.
     */
    private replaceMultipleSharedShapes(modelRoot: Group3D): void {
        const sharedShapes: ModelManager.SharedShape[] = [];
        this.searchSharedShapes(modelRoot, sharedShapes, false);
        for (let i = 0; i < sharedShapes.length; i++) {
            if (sharedShapes[i].count > 1) {
                const transformations: DoubleMatrix.Matrix[] = [];
                const shape = sharedShapes[i].shape;
                this.searchShapeTransformations(modelRoot, shape, transformations, DoubleMatrix.identity());
                // Replace shared shape by a unique shape with transformed geometries
                const newShape = shape.clone();
                const geometries = newShape.getGeometries();
                for (let j = 0; j < geometries.length; j++) {
                    const newGeometry = this.getTransformedGeometry(geometries[j], transformations);
                    if (newGeometry == null) {
                        return;
                    }
                    newShape.setGeometry(newGeometry, j);
                }
                this.removeSharedShape(modelRoot, shape);
                modelRoot.addChild(newShape);
            }
        }
    }

    /**
     * Searches all the shapes which are shared among the children of the given <code>node</code>.
     */
    private searchSharedShapes(node: Node3D | null, sharedShapes: ModelManager.SharedShape[], childOfSharedGroup: boolean): void {
        if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.searchSharedShapes(children[i], sharedShapes, childOfSharedGroup);
            }
        } else if (node instanceof Link3D) {
            this.searchSharedShapes(node.getSharedGroup(), sharedShapes, true);
        } else if (node instanceof Shape3D) {
            if (childOfSharedGroup) {
                for (let i = 0; i < sharedShapes.length; i++) {
                    if (sharedShapes[i].shape === node) {
                        sharedShapes[i].count++;
                        return;
                    }
                }
                sharedShapes.push({shape: node, count: 1});
            }
        }
    }

    /**
     * Searches all the transformations applied to a shared <code>shape</code> child of the given <b>node</b>.
     */
    private searchShapeTransformations(node: Node3D | null, shape: Shape3D, transformations: DoubleMatrix.Matrix[], parentTransformations: DoubleMatrix.Matrix): void {
        if (node instanceof Group3D) {
            if (!(node instanceof TransformGroup3D)
                    || !this.isDeformed(node)) {
                if (node instanceof TransformGroup3D) {
                    parentTransformations = DoubleMatrix.multiply(parentTransformations, this.getTransformMatrix(node));
                }
                const children = node.getChildren();
                for (let i = 0; i < children.length; i++) {
                    this.searchShapeTransformations(children[i], shape, transformations, parentTransformations);
                }
            }
        } else if (node instanceof Link3D) {
            this.searchShapeTransformations(node.getSharedGroup(), shape, transformations, parentTransformations);
        } else if (node === shape) {
            transformations.push(parentTransformations);
        }
    }

    /**
     * Returns a new geometry where coordinates are transformed with the given transformations.
     */
    private getTransformedGeometry(geometry: IndexedGeometryArray3D, transformations: DoubleMatrix.Matrix[]): IndexedGeometryArray3D | null {
        if (!(geometry instanceof IndexedLineArray3D) && !(geometry instanceof IndexedTriangleArray3D)) {
            return null;
        }
        const newVertexIndices: number[] = [];
        const newVertices: Float32Array[] = [];
        let offsetVertex = 0;
        for (let i = 0; i < transformations.length; i++) {
            for (let j = 0; j < geometry.vertexIndices.length; j++) {
                newVertexIndices.push(offsetVertex + geometry.vertexIndices[j]);
            }
            for (let j = 0; j < geometry.vertices.length; j++) {
                const vertex = DoubleMatrix.transformPoint(transformations[i], geometry.vertices[j][0], geometry.vertices[j][1], geometry.vertices[j][2]);
                newVertices.push(Float32Array.from(vertex));
            }
            offsetVertex += geometry.vertices.length;
        }

        let newTextureCoordinateIndices: number[] | undefined;
        if (geometry.textureCoordinateIndices !== undefined) {
            newTextureCoordinateIndices = [];
            for (let i = 0; i < transformations.length; i++) {
                for (let j = 0; j < geometry.textureCoordinateIndices.length; j++) {
                    newTextureCoordinateIndices.push(geometry.textureCoordinateIndices[j]);
                }
            }
        }

        if (geometry instanceof IndexedLineArray3D) {
            return new IndexedLineArray3D(newVertices, newVertexIndices, geometry.textureCoordinates, newTextureCoordinateIndices);
        }
        let newNormalIndices: number[] | undefined;
        let newNormals: Float32Array[] | undefined;
        if (geometry.normals !== undefined && geometry.normalIndices !== undefined) {
            newNormalIndices = [];
            newNormals = [];
            let offsetNormal = 0;
            for (let i = 0; i < transformations.length; i++) {
                for (let j = 0; j < geometry.normalIndices.length; j++) {
                    newNormalIndices.push(offsetNormal + geometry.normalIndices[j]);
                }
                for (let j = 0; j < geometry.normals.length; j++) {
                    newNormals.push(this.transformNormal(transformations[i], geometry.normals[j]));
                }
                offsetNormal += geometry.normals.length;
            }
        }
        return new IndexedTriangleArray3D(newVertices, newVertexIndices, geometry.textureCoordinates, newTextureCoordinateIndices, newNormals, newNormalIndices);
    }

    /**
     * Returns the normal transformed as a vector, without the translation, then normalized.
     */
    private transformNormal(transformation: DoubleMatrix.Matrix, normal: ArrayLike<number>): Float32Array {
        const x = Math.fround(normal[0]);
        const y = Math.fround(normal[1]);
        const z = Math.fround(normal[2]);
        const transformed = Float32Array.of(
            transformation[0] * x + transformation[4] * y + transformation[8] * z,
            transformation[1] * x + transformation[5] * y + transformation[9] * z,
            transformation[2] * x + transformation[6] * y + transformation[10] * z);
        vec3.normalize(transformed, transformed);
        return transformed;
    }

    /**
     * Removes the shared shape from the children of the given <code>node</code>.
     */
    private removeSharedShape(node: Node3D | null, shape: Shape3D): void {
        if (node instanceof Group3D) {
            if (!(node instanceof TransformGroup3D)
                    || !this.isDeformed(node)) {
                const children = node.getChildren();
                for (let i = children.length - 1; i >= 0; i--) {
                    this.removeSharedShape(children[i], shape);
                }
                const parent = node.getParent();
                if (children.length === 0
                        && parent instanceof Group3D) {
                    parent.removeChild(node);
                }
            }
        } else if (node instanceof Link3D) {
            const sharedGroup = node.getSharedGroup()!;
            this.removeSharedShape(sharedGroup, shape);
            if (sharedGroup.children.length === 0) {
                (node.getParent() as Group3D).removeChild(node);
            }
        } else if (node === shape) {
            (node.getParent() as Group3D).removeChild(node);
        }
    }

    /**
     * Returns the shape matching the given cut out shape if not <code>null</code>
     * or the 2D area of the 3D shapes children of the <code>node</code>
     * projected on its front side. The returned area is normalized in a 1 unit square
     * centered at the origin.
     */
    public getFrontArea(cutOutShape: string | null, node: Node3D): Area {
        let frontArea: Area;
        if (cutOutShape != null) {
            frontArea = new Area(this.getShape(cutOutShape));
            frontArea.transform(AffineTransform.getScaleInstance(1, -1));
            frontArea.transform(AffineTransform.getTranslateInstance(-0.5, 0.5));
        } else {
            const vertexCount = this.getVertexCount(node);
            if (vertexCount < 1000000) {
                const frontAreaWithHoles = new Area();
                this.computeBottomOrFrontArea(node, frontAreaWithHoles, DoubleMatrix.identity(), false, false);
                // Remove holes and duplicated points
                frontArea = new Area();
                const currentPathPoints: Float32Array[] = [];
                let previousRoomPoint: Float32Array | null = null;
                for (const it = frontAreaWithHoles.getPathIterator(null, 1); !it.isDone(); it.next()) {
                    const areaPoint = new Float32Array(2);
                    switch (it.currentSegment(areaPoint)) {
                        case PathIterator.SEG_MOVETO:
                        case PathIterator.SEG_LINETO:
                            if (previousRoomPoint == null
                                    || areaPoint[0] !== previousRoomPoint[0]
                                    || areaPoint[1] !== previousRoomPoint[1]) {
                                currentPathPoints.push(areaPoint);
                            }
                            previousRoomPoint = areaPoint;
                            break;
                        case PathIterator.SEG_CLOSE:
                            if (currentPathPoints[0][0] === previousRoomPoint![0]
                                    && currentPathPoints[0][1] === previousRoomPoint![1]) {
                                currentPathPoints.splice(currentPathPoints.length - 1, 1);
                            }
                            if (currentPathPoints.length > 2) {
                                const pathPoints = currentPathPoints.map((point: Float32Array): number[] => [point[0], point[1]]);
                                const subRoom = new Room(pathPoints);
                                if (subRoom.getArea() > 0) {
                                    if (!subRoom.isClockwise()) {
                                        // Ignore clockwise points that match holes
                                        const currentPath = new GeneralPath();
                                        currentPath.moveTo(pathPoints[0][0], pathPoints[0][1]);
                                        for (let i = 1; i < pathPoints.length; i++) {
                                            currentPath.lineTo(pathPoints[i][0], pathPoints[i][1]);
                                        }
                                        currentPath.closePath();
                                        frontArea.add(new Area(currentPath));
                                    }
                                }
                            }
                            currentPathPoints.length = 0;
                            previousRoomPoint = null;
                            break;
                    }
                }
                const bounds = frontAreaWithHoles.getBounds2D();
                frontArea.transform(AffineTransform.getTranslateInstance(-bounds.getCenterX(), -bounds.getCenterY()));
                frontArea.transform(AffineTransform.getScaleInstance(1 / bounds.getWidth(), 1 / bounds.getHeight()));
            } else {
                frontArea = new Area(new Rectangle2D.Float(-0.5, -0.5, 1, 1));
            }
        }
        return frontArea;
    }

    /**
     * Returns the 2D area of the 3D shapes children of the given scene 3D <code>node</code>
     * projected on the floor (plan y = 0), or of the given staircase if <code>node</code> is an
     * instance of <code>HomePieceOfFurniture</code>.
     */
    public getAreaOnFloor(node: Node3D | HomePieceOfFurniture): Area {
        if (node instanceof Node3D) {
            let modelAreaOnFloor: Area;
            const vertexCount = this.getVertexCount(node);
            if (vertexCount < 10000) {
                modelAreaOnFloor = new Area();
                this.computeBottomOrFrontArea(node, modelAreaOnFloor, DoubleMatrix.identity(), true, true);
            } else {
                const vertices: Float32Array[] = [];
                this.computeVerticesOnFloor(node, vertices, DoubleMatrix.identity());
                if (vertices.length > 0) {
                    const surroundingPolygon = this.getSurroundingPolygon(vertices.slice(0));
                    const generalPath = new GeneralPath(GeomPath2D.WIND_NON_ZERO, surroundingPolygon.length);
                    generalPath.moveTo(surroundingPolygon[0][0], surroundingPolygon[0][1]);
                    for (let i = 0; i < surroundingPolygon.length; i++) {
                        generalPath.lineTo(surroundingPolygon[i][0], surroundingPolygon[i][1]);
                    }
                    generalPath.closePath();
                    modelAreaOnFloor = new Area(generalPath);
                } else {
                    modelAreaOnFloor = new Area();
                }
            }
            return modelAreaOnFloor;
        } else {
            const staircase = node;
            const cutOutShape = staircase.getStaircaseCutOutShape();
            if (cutOutShape == null) {
                throw new IllegalArgumentError("No cut out shape associated to piece");
            }
            let staircaseArea = new Area(this.getShape(cutOutShape));
            if (staircase.isModelMirrored()) {
                staircaseArea = this.getMirroredArea(staircaseArea);
            }
            // The piece's size and location are floats
            const halfWidth = Math.fround(staircase.getWidth() / 2);
            const halfDepth = Math.fround(staircase.getDepth() / 2);
            const staircaseTransform = AffineTransform.getTranslateInstance(
                Math.fround(staircase.getX() - halfWidth),
                Math.fround(staircase.getY() - halfDepth));
            staircaseTransform.concatenate(AffineTransform.getRotateInstance(staircase.getAngle(), halfWidth, halfDepth));
            staircaseTransform.concatenate(AffineTransform.getScaleInstance(staircase.getWidth(), staircase.getDepth()));
            staircaseArea.transform(staircaseTransform);
            return staircaseArea;
        }
    }

    /**
     * Returns the total count of vertices in all geometries.
     */
    private getVertexCount(node: Node3D | null): number {
        let count = 0;
        if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                count += this.getVertexCount(children[i]);
            }
        } else if (node instanceof Link3D) {
            count = this.getVertexCount(node.getSharedGroup());
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if (appearance == null || appearance.isVisible()) {
                const geometries = node.getGeometries();
                for (let i = 0; i < geometries.length; i++) {
                    // Java's geometries list each corner of a triangle: the vertices array of the page also holds the vertices shared or never used
                    count += geometries[i].vertexIndices.length;
                }
            }
        }
        return count;
    }

    /**
     * Computes the 2D area on floor or on front side of the 3D shapes children of <code>node</code>.
     */
    private computeBottomOrFrontArea(node: Node3D | null, nodeArea: Area, parentTransformations: DoubleMatrix.Matrix,
                                     ignoreTransparentShapes: boolean, bottom: boolean): void {
        if (node instanceof Group3D) {
            if (node instanceof TransformGroup3D) {
                parentTransformations = DoubleMatrix.multiply(parentTransformations, this.getTransformMatrix(node));
            }
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.computeBottomOrFrontArea(children[i], nodeArea, parentTransformations, ignoreTransparentShapes, bottom);
            }
        } else if (node instanceof Link3D) {
            this.computeBottomOrFrontArea(node.getSharedGroup(), nodeArea, parentTransformations, ignoreTransparentShapes, bottom);
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if ((appearance == null || appearance.isVisible())
                    && (!ignoreTransparentShapes
                        || this.isNotTransparent(appearance))) {
                const geometries = node.getGeometries();
                for (let i = 0; i < geometries.length; i++) {
                    this.computeBottomOrFrontGeometryArea(geometries[i], nodeArea, parentTransformations, bottom);
                }
            }
        }
    }

    /**
     * Returns <code>false</code> if the appearance is completely transparent.
     */
    private isNotTransparent(appearance: Appearance3D | null): boolean {
        if (appearance == null) {
            return true;
        }
        const transparency = appearance.getTransparency();
        return transparency === undefined || transparency < 1;
    }

    /**
     * Computes the bottom area of a 3D geometry if <code>bottom</code> is <code>true</code>,
     * and the front area if not.
     */
    private computeBottomOrFrontGeometryArea(geometryArray: IndexedGeometryArray3D, nodeArea: Area, parentTransformations: DoubleMatrix.Matrix, bottom: boolean): void {
        if (geometryArray instanceof IndexedTriangleArray3D) {
            // Java keeps the coordinates in floats
            const vertices = new Float32Array(geometryArray.vertices.length * 2);
            for (let index = 0, i = 0; index < vertices.length; i++) {
                const vertex = geometryArray.vertices[i];
                const point = DoubleMatrix.transformPoint(parentTransformations, vertex[0], vertex[1], vertex[2]);
                vertices[index++] = point[0];
                vertices[index++] = bottom ? point[2] : point[1];
            }

            const geometryPath = new GeneralPath(GeomPath2D.WIND_NON_ZERO, 1000);
            for (let i = 0, triangleIndex = 0, n = geometryArray.vertexIndices.length; i < n; i += 3) {
                this.addTriangleToPath(geometryArray.vertexIndices[i], geometryArray.vertexIndices[i + 1], geometryArray.vertexIndices[i + 2], vertices,
                    geometryPath, triangleIndex++, nodeArea);
            }
            nodeArea.add(new Area(geometryPath));
        }
    }

    /**
     * Adds to <code>geometryPath</code> the triangle joining vertices at
     * vertexIndex1, vertexIndex2, vertexIndex3 indices,
     * only if the triangle has a positive orientation.
     */
    private addTriangleToPath(vertexIndex1: number, vertexIndex2: number, vertexIndex3: number, vertices: Float32Array,
                              geometryPath: GeneralPath, triangleIndex: number, nodeArea: Area): void {
        const xVertex1 = vertices[2 * vertexIndex1];
        const yVertex1 = vertices[2 * vertexIndex1 + 1];
        const xVertex2 = vertices[2 * vertexIndex2];
        const yVertex2 = vertices[2 * vertexIndex2 + 1];
        const xVertex3 = vertices[2 * vertexIndex3];
        const yVertex3 = vertices[2 * vertexIndex3 + 1];
        // The orientation is computed in floats
        const orientation = Math.fround(
            Math.fround(Math.fround(xVertex2 - xVertex1) * Math.fround(yVertex3 - yVertex2))
            - Math.fround(Math.fround(yVertex2 - yVertex1) * Math.fround(xVertex3 - xVertex2)));
        if (orientation > 0) {
            if (triangleIndex > 0 && triangleIndex % 1000 === 0) {
                // Add now current path to area otherwise area gets too slow
                nodeArea.add(new Area(geometryPath));
                geometryPath.reset();
            }
            geometryPath.moveTo(xVertex1, yVertex1);
            geometryPath.lineTo(xVertex2, yVertex2);
            geometryPath.lineTo(xVertex3, yVertex3);
            geometryPath.closePath();
        }
    }

    /**
     * Computes the vertices coordinates projected on floor of the 3D shapes children of <code>node</code>.
     */
    private computeVerticesOnFloor(node: Node3D | null, vertices: Float32Array[], parentTransformations: DoubleMatrix.Matrix): void {
        if (node instanceof Group3D) {
            if (node instanceof TransformGroup3D) {
                parentTransformations = DoubleMatrix.multiply(parentTransformations, this.getTransformMatrix(node));
            }
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.computeVerticesOnFloor(children[i], vertices, parentTransformations);
            }
        } else if (node instanceof Link3D) {
            this.computeVerticesOnFloor(node.getSharedGroup(), vertices, parentTransformations);
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if ((appearance == null || appearance.isVisible())
                    && this.isNotTransparent(appearance)) {
                const geometries = node.getGeometries();
                for (let i = 0; i < geometries.length; i++) {
                    const geometry = geometries[i];
                    for (let j = 0; j < geometry.vertexIndices.length; j++) {
                        const vertex = geometry.vertices[geometry.vertexIndices[j]];
                        const point = DoubleMatrix.transformPoint(parentTransformations, vertex[0], vertex[1], vertex[2]);
                        vertices.push(Float32Array.of(point[0], point[2]));
                    }
                }
            }
        }
    }

    /**
     * Returns the convex polygon that surrounds the given <code>vertices</code>.
     * From Andrew's monotone chain 2D convex hull algorithm described at
     * http://softsurfer.com/Archive/algorithm%5F0109/algorithm%5F0109.htm
     */
    private getSurroundingPolygon(vertices: Float32Array[]): Float32Array[] {
        vertices.sort((vertex1: Float32Array, vertex2: Float32Array): number => {
            const testedValue = vertex1[0] === vertex2[0] ? vertex2[1] - vertex1[1] : vertex2[0] - vertex1[0];
            return testedValue > 0 ? 1 : (testedValue < 0 ? -1 : 0);
        });
        const polygon = new Array<Float32Array>(vertices.length);
        // The output array polygon will be used as the stack
        let bottom = 0;
        let top = -1; // indices for bottom and top of the stack
        let i: number; // array scan index

        // Get the indices of points with min x-coord and min|max y-coord
        const minMin = 0;
        const xmin = vertices[0][0];
        for (i = 1; i < vertices.length; i++) {
            if (vertices[i][0] !== xmin) {
                break;
            }
        }
        const minMax = i - 1;
        if (minMax === vertices.length - 1) {
            // Degenerate case: all x-coords == xmin
            polygon[++top] = vertices[minMin];
            if (vertices[minMax][1] !== vertices[minMin][1]) {
                // A nontrivial segment
                polygon[++top] = vertices[minMax];
            }
            polygon[++top] = vertices[minMin]; // add polygon endpoint
            return polygon.slice(0, top + 1);
        }

        // Get the indices of points with max x-coord and min|max y-coord
        const maxMax = vertices.length - 1;
        const xMax = vertices[vertices.length - 1][0];
        for (i = vertices.length - 2; i >= 0; i--) {
            if (vertices[i][0] !== xMax) {
                break;
            }
        }
        const maxMin = i + 1;

        // Compute the lower hull on the stack polygon
        polygon[++top] = vertices[minMin]; // push minMin point onto stack
        i = minMax;
        while (++i <= maxMin) {
            // The lower line joins vertices[minMin] with vertices[maxMin]
            if (this.isLeft(vertices[minMin], vertices[maxMin], vertices[i]) >= 0 && i < maxMin) {
                continue; // ignore vertices[i] above or on the lower line
            }
            while (top > 0) { // there are at least 2 points on the stack
                // Test if vertices[i] is left of the line at the stack top
                if (this.isLeft(polygon[top - 1], polygon[top], vertices[i]) > 0) {
                    break; // vertices[i] is a new hull vertex
                } else {
                    top--; // pop top point off stack
                }
            }
            polygon[++top] = vertices[i]; // push vertices[i] onto stack
        }

        // Next, compute the upper hull on the stack polygon above the bottom hull
        if (maxMax !== maxMin) { // if distinct xmax points
            polygon[++top] = vertices[maxMax]; // push maxMax point onto stack
        }
        bottom = top; // the bottom point of the upper hull stack
        i = maxMin;
        while (--i >= minMax) {
            // The upper line joins vertices[maxMax] with vertices[minMax]
            if (this.isLeft(vertices[maxMax], vertices[minMax], vertices[i]) >= 0 && i > minMax) {
                continue; // ignore vertices[i] below or on the upper line
            }
            while (top > bottom) { // at least 2 points on the upper stack
                // Test if vertices[i] is left of the line at the stack top
                if (this.isLeft(polygon[top - 1], polygon[top], vertices[i]) > 0) {
                    break; // vertices[i] is a new hull vertex
                } else {
                    top--; // pop top point off stack
                }
            }
            polygon[++top] = vertices[i]; // push vertices[i] onto stack
        }
        if (minMax !== minMin) {
            polygon[++top] = vertices[minMin]; // push joining endpoint onto stack
        }
        return polygon.slice(0, top + 1);
    }

    /**
     * Returns a float that is positive when vertex2 is left of the line from vertex0 to vertex1, computed in floats.
     */
    private isLeft(vertex0: Float32Array, vertex1: Float32Array, vertex2: Float32Array): number {
        return Math.fround(
            Math.fround(Math.fround(vertex1[0] - vertex0[0]) * Math.fround(vertex2[1] - vertex0[1]))
            - Math.fround(Math.fround(vertex2[0] - vertex0[0]) * Math.fround(vertex1[1] - vertex0[1])));
    }

    /**
     * Returns the mirror area of the given <code>area</code>.
     */
    private getMirroredArea(area: Area): Area {
        // As applying a -1 scale transform reverses the holes / non holes interpretation of the points,
        // we have to create a mirrored shape by parsing points
        const mirrorPath = new GeneralPath();
        const point = new Float32Array(6);
        for (const it = area.getPathIterator(null); !it.isDone(); it.next()) {
            switch (it.currentSegment(point)) {
                case PathIterator.SEG_MOVETO:
                    mirrorPath.moveTo(1 - point[0], point[1]);
                    break;
                case PathIterator.SEG_LINETO:
                    mirrorPath.lineTo(1 - point[0], point[1]);
                    break;
                case PathIterator.SEG_QUADTO:
                    mirrorPath.quadTo(1 - point[0], point[1], 1 - point[2], point[3]);
                    break;
                case PathIterator.SEG_CUBICTO:
                    mirrorPath.curveTo(1 - point[0], point[1], 1 - point[2], point[3], 1 - point[4], point[5]);
                    break;
                case PathIterator.SEG_CLOSE:
                    mirrorPath.closePath();
                    break;
            }
        }
        return new Area(mirrorPath);
    }

    /**
     * Returns the shape matching the given <a href="http://www.w3.org/TR/SVG/paths.html">SVG path shape</a>.
     */
    public getShape(svgPathShape: string): Shape {
        return ShapeTools.getShape(svgPathShape);
    }
}

namespace ModelManager {
    /** The bounds of 3D shapes, in the doubles of Java 3D's <code>BoundingBox</code>. */
    export interface Bounds {
        lower: number[];
        upper: number[];
    }

    /** A shape met several times through the links to shared groups. */
    export interface SharedShape {
        shape: Shape3D;
        count: number;
    }

    /** What the loading of a model tells to <code>ModelManager</code>. */
    export interface LoadObserver extends ModelLoader.LoadingObserver {
        modelError(error: unknown): void;
    }

    /** What is told about the loading of a model: every method may be missing. */
    export interface ModelObserver {
        modelUpdated?(modelRoot: Node3D): void;
        modelError?(error: unknown): void;
        progression?(part: string, info: string, percentage: number): void;
    }
}
