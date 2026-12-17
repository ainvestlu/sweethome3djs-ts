/*
 * Converted from Sweet Home 3D JS 7.5.2's HomePieceOfFurniture3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * HomePieceOfFurniture3D.js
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
 * Root of piece of furniture branch.
 * @author Emmanuel Puybaret
 */
class HomePieceOfFurniture3D extends Object3DBranch {
    /** The user data of the box that stands for a model while it loads, or when it cannot be read. */
    public static readonly DEFAULT_BOX: object = new Object();

    public static readonly SELECTION_BOX_GEOMETRY: IndexedLineArray3D = new IndexedLineArray3D(
        [vec3.fromValues(-0.5, -0.5, -0.5),
         vec3.fromValues(0.5, -0.5, -0.5),
         vec3.fromValues(0.5, 0.5, -0.5),
         vec3.fromValues(-0.5, 0.5, -0.5),
         vec3.fromValues(-0.5, -0.5, 0.5),
         vec3.fromValues(0.5, -0.5, 0.5),
         vec3.fromValues(0.5, 0.5, 0.5),
         vec3.fromValues(-0.5, 0.5, 0.5)],
        [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7, 4, 6, 5, 7]);

    /** What is current for the model of this piece: the load that asked for it, and what it waits for. */
    private currentLoad: HomePieceOfFurniture3D.ModelLoad = {texturesCount: 0, wait: false, ended: false, abandoned: false};

    /**
     * Creates the 3D piece matching the given home <code>piece</code>.
     * @param waitModelAndTextureLoadingEnd <code>true</code> to load the model and the textures at once, a function
     *        called with this branch once the model and its textures are loaded, <code>false</code> to load them later.
     */
    public constructor(piece: HomePieceOfFurniture, home: Home | null, preferences: UserPreferences | null,
                       waitModelAndTextureLoadingEnd: HomePieceOfFurniture3D.Wait);
    public constructor(piece: HomePieceOfFurniture, home: Home | null, waitModelAndTextureLoadingEnd: HomePieceOfFurniture3D.Wait);
    public constructor(piece: HomePieceOfFurniture, home: Home | null,
                       preferencesOrWait: UserPreferences | null | HomePieceOfFurniture3D.Wait,
                       waitModelAndTextureLoadingEnd?: HomePieceOfFurniture3D.Wait) {
        super(piece, home, HomePieceOfFurniture3D.isWait(preferencesOrWait) ? null : preferencesOrWait);
        this.createPieceOfFurnitureNode(HomePieceOfFurniture3D.isWait(preferencesOrWait)
            ? preferencesOrWait
            : waitModelAndTextureLoadingEnd ?? false);
    }

    private static isWait(value: UserPreferences | null | HomePieceOfFurniture3D.Wait): value is HomePieceOfFurniture3D.Wait {
        return typeof value === "boolean" || typeof value === "function";
    }

    /**
     * Returns the piece this branch shows.
     */
    private getPiece(): HomePieceOfFurniture {
        return this.getUserData() as HomePieceOfFurniture;
    }

    /**
     * Creates the piece node with its transform group and add it to the piece branch.
     */
    private createPieceOfFurnitureNode(waitModelAndTextureLoadingEnd: HomePieceOfFurniture3D.Wait): void {
        const pieceTransformGroup = new TransformGroup3D();
        pieceTransformGroup.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
        pieceTransformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
        this.addChild(pieceTransformGroup);

        this.loadPieceOfFurnitureModel(waitModelAndTextureLoadingEnd);
    }

    /**
     * Shows a box while the model of the piece loads, then the model.
     * A model that arrives after the piece asked for another one, or was removed, is ignored.
     */
    private loadPieceOfFurnitureModel(waitModelAndTextureLoadingEnd: HomePieceOfFurniture3D.Wait): void {
        const load: HomePieceOfFurniture3D.ModelLoad = {texturesCount: 0, wait: waitModelAndTextureLoadingEnd, ended: false, abandoned: false};
        this.currentLoad = load;
        const piece = this.getPiece();

        // While loading model use a temporary node that displays a white box
        const waitBranch = new BranchGroup3D();
        const normalization = new TransformGroup3D();
        normalization.addChild(this.getModelBox(vec3.fromValues(1, 1, 1)));
        // The rotation the piece has now, so that an update while the model loads does not ask for the model again
        normalization.setUserData(piece.getModelRotation());
        waitBranch.addChild(normalization);

        const transformGroup = this.getChild(0) as TransformGroup3D;
        transformGroup.removeAllChildren();
        transformGroup.addChild(waitBranch);

        // Set piece model initial location, orientation and size
        this.updatePieceOfFurnitureTransform();

        // Store 3D model for possible future changes
        const model = piece.getModel();
        transformGroup.setUserData(model);
        if (model instanceof URLContent) {
            // Load piece real 3D model
            ModelManager.getInstance().loadModel(model,
                typeof waitModelAndTextureLoadingEnd === "function" ? false : waitModelAndTextureLoadingEnd,
                {
                    modelUpdated: (modelRoot: Node3D): void => {
                        if (this.isCurrentLoad(load)) {
                            this.updateModelTransformations(modelRoot);

                            const modelRotation = piece.getModelRotation();
                            // Add piece model scene to a normalized transform group
                            const modelTransformGroup = ModelManager.getInstance().getNormalizedTransformGroup(
                                modelRoot, modelRotation, 1, piece.isModelCenteredAtOrigin());
                            // Store model rotation for possible future changes
                            modelTransformGroup.setUserData(modelRotation);
                            this.updatePieceOfFurnitureModelNode(modelRoot, modelTransformGroup, load);
                        }
                    },
                    modelError: (): void => {
                        if (this.isCurrentLoad(load)) {
                            this.showModelError(load);
                        }
                    }
                });
        } else {
            // A piece with no model to read
            this.showModelError(load);
        }
    }

    /**
     * In case of problem use a default red box.
     */
    private showModelError(load: HomePieceOfFurniture3D.ModelLoad): void {
        // The box keeps the rotation the piece has now, as the white box does: an update leaves it alone until the model or its rotation changes
        const normalization = new TransformGroup3D();
        normalization.setUserData(this.getPiece().getModelRotation());
        this.updatePieceOfFurnitureModelNode(this.getModelBox(vec3.fromValues(1, 0, 0)), normalization, load);
    }

    private isCurrentLoad(load: HomePieceOfFurniture3D.ModelLoad): boolean {
        return load === this.currentLoad && !load.abandoned;
    }

    /**
     * Tells the function waiting for the loading end that this branch is complete,
     * once, when the model and the textures of the current load are all there.
     */
    private reportLoadingEnd(load: HomePieceOfFurniture3D.ModelLoad): void {
        if (!load.ended && this.isCurrentLoad(load) && typeof load.wait === "function") {
            load.ended = true;
            load.wait(this);
        }
    }

    /**
     * Removes this branch from the scene: the model it still waits for is no longer wanted,
     * and what waits for its loading end is told it will not come.
     */
    public detach(): void {
        super.detach();
        const load = this.currentLoad;
        if (!load.abandoned) {
            const wait = load.wait;
            const pending = !load.ended && typeof wait === "function";
            load.abandoned = true;
            if (pending) {
                load.ended = true;
                wait(this);
            }
        }
    }

    /**
     * Updates this branch from the home piece it manages.
     */
    public update(): void {
        if (this.isVisible()) {
            const piece = this.getPiece();
            const transformGroup = this.getChild(0) as TransformGroup3D;
            const normalization = this.getModelNode();
            if (HomePieceOfFurniture3D.isSameModel(piece.getModel(), transformGroup.getUserData())
                && Object3DBranch.areModelRotationsEqual(piece.getModelRotation(), normalization.getUserData() as number[][] | null)) {
                this.updatePieceOfFurnitureModelTransformations();
                this.updatePieceOfFurnitureTransform();
                this.updatePieceOfFurnitureColorAndTexture(false);
            } else {
                // The model is asked for again: what still waits for the loading end of the one it replaces waits for this one
                const load = this.currentLoad;
                this.loadPieceOfFurnitureModel(!load.ended && typeof load.wait === "function" ? load.wait : false);
            }
        }
        this.updatePieceOfFurnitureVisibility();
    }

    private static isSameModel(model: Content | null, loadedModel: unknown): boolean {
        return model === loadedModel || (model instanceof URLContent && model.equals(loadedModel));
    }

    /**
     * Sets the transformation applied to piece model to match
     * its location, its angle and its size.
     */
    private updatePieceOfFurnitureTransform(): void {
        const pieceTransform = ModelManager.getInstance().getPieceOfFurnitureNormalizedModelTransformation(
            this.getPiece(), this.getModelNode());
        // Change model transformation
        (this.getChild(0) as TransformGroup3D).setTransform(pieceTransform);
    }

    /**
     * Sets the color and the texture applied to piece model.
     */
    private updatePieceOfFurnitureColorAndTexture(waitTextureLoadingEnd: HomePieceOfFurniture3D.Wait): void {
        const piece = this.getPiece();
        const modelNode = this.getModelNode();
        const modelChild = modelNode.getChild(0);
        if (modelChild.getUserData() !== HomePieceOfFurniture3D.DEFAULT_BOX) {
            const color = piece.getColor();
            const texture = piece.getTexture();
            const materials = piece.getModelMaterials();
            if (color != null) {
                this.setColorAndTexture(modelNode, color, null, piece.getShininess(), null, piece.isModelMirrored(), piece.getModelFlags(), false,
                    null, null, []);
            } else if (texture != null) {
                this.setColorAndTexture(modelNode, null, texture, piece.getShininess(), null, piece.isModelMirrored(), piece.getModelFlags(), waitTextureLoadingEnd,
                    vec3.fromValues(piece.getWidth(), piece.getHeight(), piece.getDepth()), ModelManager.getInstance().getBounds(modelChild),
                    []);
            } else if (materials != null) {
                this.setColorAndTexture(modelNode, null, null, null, materials, piece.isModelMirrored(), piece.getModelFlags(), waitTextureLoadingEnd,
                    vec3.fromValues(piece.getWidth(), piece.getHeight(), piece.getDepth()), ModelManager.getInstance().getBounds(modelChild),
                    []);
            } else {
                // Set default material and texture of model
                this.setColorAndTexture(modelNode, null, null, piece.getShininess(), null, piece.isModelMirrored(), piece.getModelFlags(), false, null, null, []);
            }
        }
    }

    /**
     * Returns the node of the filled model.
     */
    private getModelNode(): TransformGroup3D {
        const transformGroup = this.getChild(0) as TransformGroup3D;
        const branchGroup = transformGroup.getChild(0) as BranchGroup3D;
        return branchGroup.getChild(0) as TransformGroup3D;
    }

    /**
     * Returns the selection node of the model.
     */
    private getSelectionNode(): Shape3D | null {
        const transformGroup = this.getChild(0) as TransformGroup3D;
        const branchGroup = transformGroup.getChild(0) as BranchGroup3D;
        if (branchGroup.getChildren().length > 1) {
            const selectionNode = branchGroup.getChild(1);
            if (selectionNode instanceof Shape3D) {
                return selectionNode;
            }
        }
        return null;
    }

    /**
     * Sets whether this piece model is visible or not.
     */
    private updatePieceOfFurnitureVisibility(): void {
        const piece = this.getPiece();
        // Update visibility of filled model shapes
        const visible = this.isVisible();
        const materials = piece.getColor() == null && piece.getTexture() == null
            ? piece.getModelMaterials()
            : null;
        this.setVisible(this.getModelNode(), visible, piece.getModelFlags(), materials);
        const selectionNode = this.getSelectionNode();
        if (selectionNode != null) {
            const home = this.getHome();
            const userPreferences = this.getUserPreferences();
            this.setVisible(selectionNode, userPreferences != null
                && userPreferences.isEditingIn3DViewEnabled()
                && visible && home != null
                && this.isSelected(home.getSelectedItems()), 0, null);
        }
    }

    /**
     * Sets the transformations applied to piece model parts.
     */
    private updatePieceOfFurnitureModelTransformations(): void {
        const piece = this.getPiece();
        const modelNode = this.getModelNode();
        if (modelNode.getChild(0).getUserData() !== HomePieceOfFurniture3D.DEFAULT_BOX
            && this.updateModelTransformations(this)) {
            // Update normalized transform group
            const modelTransform = ModelManager.getInstance().
                getNormalizedTransform(modelNode.getChild(0), piece.getModelRotation(), 1, piece.isModelCenteredAtOrigin());
            modelNode.setTransform(modelTransform);
        }
    }

    /**
     * Sets the transformations applied to <code>node</code> children
     * and returns <code>true</code> if a transformation was changed.
     */
    private updateModelTransformations(node: Node3D): boolean {
        let modifiedTransformations = false;
        const transformations = this.getPiece().getModelTransformations();
        let updatedTransformations: string[] | null = null;
        if (transformations != null) {
            for (let i = 0; i < transformations.length; i++) {
                const transformation = transformations[i];
                const transformName = transformation.getName() + ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX;
                if (updatedTransformations == null) {
                    updatedTransformations = [];
                }
                updatedTransformations.push(transformName);
                if (this.updateTransformation(node, transformName, transformation.getMatrix())) {
                    modifiedTransformations = true;
                }
            }
        }
        if (this.setNotUpdatedTranformationsToIdentity(node, updatedTransformations)) {
            modifiedTransformations = true;
        }
        return modifiedTransformations;
    }

    /**
     * Sets the transformation matrix of the children which user data is equal to <code>transformGroupName</code>.
     */
    private updateTransformation(node: Node3D, transformGroupName: string, matrix: number[][]): boolean {
        let modifiedTransformations = false;
        if (node instanceof Group3D) {
            if (node instanceof TransformGroup3D
                && transformGroupName === node.getName()) {
                const transformMatrix = mat4.create();
                node.getTransform(transformMatrix);
                if (matrix[0][0] !== transformMatrix[0]
                    || matrix[0][1] !== transformMatrix[4]
                    || matrix[0][2] !== transformMatrix[8]
                    || matrix[0][3] !== transformMatrix[12]
                    || matrix[1][0] !== transformMatrix[1]
                    || matrix[1][1] !== transformMatrix[5]
                    || matrix[1][2] !== transformMatrix[9]
                    || matrix[1][3] !== transformMatrix[13]
                    || matrix[2][0] !== transformMatrix[2]
                    || matrix[2][1] !== transformMatrix[6]
                    || matrix[2][2] !== transformMatrix[10]
                    || matrix[2][3] !== transformMatrix[14]) {
                    mat4.set(transformMatrix,
                        matrix[0][0], matrix[1][0], matrix[2][0], 0,
                        matrix[0][1], matrix[1][1], matrix[2][1], 0,
                        matrix[0][2], matrix[1][2], matrix[2][2], 0,
                        matrix[0][3], matrix[1][3], matrix[2][3], 1);
                    node.setTransform(transformMatrix);
                    modifiedTransformations = true;
                }
            } else {
                const children = node.getChildren();
                for (let i = 0; i < children.length; i++) {
                    if (this.updateTransformation(children[i], transformGroupName, matrix)) {
                        modifiedTransformations = true;
                    }
                }
            }
        }
        // No Link parsing

        return modifiedTransformations;
    }

    /**
     * Sets the transformation matrix of the children which user data is not in <code>updatedTransformations</code> to identity.
     */
    private setNotUpdatedTranformationsToIdentity(node: Node3D, updatedTransformations: string[] | null): boolean {
        let modifiedTransformations = false;
        if (node instanceof Group3D) {
            const name = node.getName();
            if (node instanceof TransformGroup3D
                && name != null
                && name.indexOf(ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX) >= 0
                && name.indexOf(ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX) === name.length - ModelManager.DEFORMABLE_TRANSFORM_GROUP_SUFFIX.length
                && (updatedTransformations == null
                    || updatedTransformations.indexOf(name) < 0)) {
                const transform = mat4.create();
                node.getTransform(transform);
                if (!TransformGroup3D.isIdentity(transform)) {
                    mat4.identity(transform);
                    node.setTransform(transform);
                    modifiedTransformations = true;
                }
            }
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                if (this.setNotUpdatedTranformationsToIdentity(children[i], updatedTransformations)) {
                    modifiedTransformations = true;
                }
            }
        }

        return modifiedTransformations;
    }

    /**
     * Updates transform group children with <code>modelMode</code>.
     */
    private updatePieceOfFurnitureModelNode(modelNode: Node3D, normalization: TransformGroup3D, load: HomePieceOfFurniture3D.ModelLoad): void {
        normalization.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
        normalization.addChild(modelNode);
        // Add model node to branch group
        const modelBranch = new BranchGroup3D();
        modelBranch.addChild(normalization);

        if (this.getHome() != null) {
            // Add selection box node
            const selectionBox = new Shape3D(HomePieceOfFurniture3D.SELECTION_BOX_GEOMETRY, this.getSelectionAppearance());
            selectionBox.setPickable(false);
            modelBranch.addChild(selectionBox);
        }

        const piece = this.getPiece();
        if (piece.isDoorOrWindow()) {
            this.setTransparentShapeNotPickable(modelNode);
        }

        const transformGroup = this.getChild(0) as TransformGroup3D;
        // Remove previous nodes
        transformGroup.removeAllChildren();
        // Add model branch to live scene
        transformGroup.addChild(modelBranch);
        if (piece.isHorizontallyRotated()) {
            // Update piece transformation to ensure its center is correctly placed
            this.updatePieceOfFurnitureTransform();
        }

        // Flip normals if back faces of model are shown
        if (piece.isBackFaceShown()) {
            this.setBackFaceNormalFlip(this.getModelNode(), true);
        }
        // Update piece color, visibility and model mirror
        // (the count starts at 1: the end is not reported before every shape has asked for its texture)
        load.texturesCount = 1;
        this.updatePieceOfFurnitureColorAndTexture(load.wait);
        this.updatePieceOfFurnitureVisibility();
        // If no texture is customized, report loading end to waitTextureLoadingEnd
        if (--load.texturesCount === 0) {
            this.reportLoadingEnd(load);
        }
    }

    /**
     * Returns a box that may replace model.
     */
    private getModelBox(color: ArrayLike<number>): Box3D {
        const boxAppearance = new Appearance3D();
        boxAppearance.setDiffuseColor(color);
        boxAppearance.setAmbientColor(vec3.scale(vec3.create(), color, 0.7));
        const box = new Box3D(0.5, 0.5, 0.5, boxAppearance);
        box.setUserData(HomePieceOfFurniture3D.DEFAULT_BOX);
        return box;
    }

    /**
     * Sets the material and texture attribute of all <code>Shape3D</code> children nodes of <code>node</code>
     * from the given <code>color</code> and <code>texture</code>.
     */
    private setColorAndTexture(node: Node3D, color: number | null, texture: HomeTexture | null, shininess: number | null,
                               materials: HomeMaterial[] | null, mirrored: boolean, modelFlags: number,
                               waitTextureLoadingEnd: HomePieceOfFurniture3D.Wait,
                               pieceSize: ArrayLike<number> | null, modelBounds: BoundingBox3D | null,
                               modifiedAppearances: Appearance3D[]): void {
        if (node instanceof Group3D) {
            // Set material and texture of all children
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.setColorAndTexture(children[i], color,
                    texture, shininess, materials, mirrored, modelFlags, waitTextureLoadingEnd,
                    pieceSize, modelBounds, modifiedAppearances);
            }
        } else if (node instanceof Link3D) {
            const sharedGroup = node.getSharedGroup();
            if (sharedGroup != null) {
                this.setColorAndTexture(sharedGroup, color,
                    texture, shininess, materials, mirrored, modelFlags, waitTextureLoadingEnd,
                    pieceSize, modelBounds, modifiedAppearances);
            }
        } else if (node instanceof Shape3D) {
            const shape = node;
            const shapeName = shape.getName();
            const appearance = HomePieceOfFurniture3D.appearanceOf(shape);

            // Check appearance wasn't already changed
            if (modifiedAppearances.indexOf(appearance) === -1) {
                // The texture this shape waited for, if any, is not wanted any more: the pass below says which one it gets
                Object3DBranch.cancelTextureRequest(appearance);
                // The cull face goes back to the model's, except when a texture is asked for (the image decides then): it is set once, below
                let cullFaceRestored = true;
                let defaultAppearance: Appearance3D | undefined;
                const colorModified = color != null;
                const textureModified = !colorModified
                    && texture != null;
                const materialModified = !colorModified
                    && !textureModified
                    && materials != null && materials.length > 0;
                const appearanceModified = colorModified
                    || textureModified
                    || materialModified
                    || shininess != null
                    || mirrored
                    || modelFlags !== 0;
                const windowPane = shapeName != null
                    && shapeName.indexOf(ModelManager.WINDOW_PANE_SHAPE_PREFIX) === 0;
                if (!windowPane && appearanceModified
                    || windowPane && materialModified) {
                    // Store shape default appearance
                    // (global color or texture change doesn't have effect on window panes)
                    if (appearance.defaultAppearance === undefined) {
                        appearance.defaultAppearance = appearance.clone();
                    }
                    defaultAppearance = appearance.defaultAppearance;
                }
                let materialShininess = 0;
                if (appearanceModified) {
                    // The shininess of the shape before the piece changed it
                    const originalAppearance = HomePieceOfFurniture3D.originalOf(appearance);
                    const originalShininess = originalAppearance.getShininess();
                    materialShininess = shininess != null
                        ? shininess
                        : (originalAppearance.getSpecularColor() !== undefined && originalShininess !== undefined
                            ? originalShininess / 128
                            : 0);
                }
                if (color != null) {
                    // Change color only of shapes that are not window panes
                    if (windowPane || defaultAppearance === undefined) {
                        this.restoreDefaultAppearance(appearance, null);
                    } else {
                        // Change material if no default texture is displayed on the shape
                        // (textures always keep the colors of their image file)
                        this.updateAppearanceMaterial(appearance, color, color, materialShininess);
                        HomePieceOfFurniture3D.restoreTransparency(appearance, defaultAppearance);
                        appearance.setTextureCoordinatesGeneration(defaultAppearance.getTextureCoordinatesGeneration());
                        appearance.setTextureTransform(defaultAppearance.getTextureTransform());
                        appearance.setTextureImage(null);
                    }
                } else if (texture != null && pieceSize != null && modelBounds != null) {
                    // Change texture only of shapes that are not window panes
                    if (windowPane) {
                        this.restoreDefaultAppearance(appearance, null);
                    } else {
                        cullFaceRestored = false;
                        appearance.setTextureCoordinatesGeneration(this.getTextureCoordinates(texture, pieceSize, modelBounds));
                        this.updateTextureTransform(appearance, texture, true);
                        this.updateAppearanceMaterial(appearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, materialShininess);
                        this.loadTexture(appearance, texture, waitTextureLoadingEnd, mirrored, modelFlags);
                    }
                } else if (materials != null && materialModified && defaultAppearance !== undefined && pieceSize != null && modelBounds != null) {
                    let materialFound = false;
                    // Apply color, texture and shininess of the material named as appearance name
                    for (let i = 0; i < materials.length; i++) {
                        const material = materials[i];
                        // (an unnamed material matches an unnamed shape, as the base's loose equality did)
                        const appearanceName = appearance.getName() ?? null;
                        if (material != null
                            && (material.getKey() != null
                                    && material.getKey() === appearanceName
                                || material.getKey() == null
                                    && material.getName() === appearanceName)) {
                            const materialColor = material.getColor();
                            const materialTexture = material.getTexture();
                            const specificShininess = material.getShininess();
                            if (specificShininess != null) {
                                materialShininess = specificShininess;
                            }
                            if (materialColor != null
                                && (materialColor & 0xFF000000) !== 0) {
                                this.updateAppearanceMaterial(appearance, materialColor, materialColor, materialShininess);
                                HomePieceOfFurniture3D.restoreTransparency(appearance, defaultAppearance);
                                appearance.setTextureImage(null);
                            } else if (materialColor == null && materialTexture != null) {
                                cullFaceRestored = false;
                                if (this.isTexturesCoordinatesDefined(shape)) {
                                    this.restoreDefaultTextureCoordinatesGeneration(appearance);
                                    this.updateTextureTransform(appearance, materialTexture);
                                } else {
                                    appearance.setTextureCoordinatesGeneration(this.getTextureCoordinates(materialTexture, pieceSize, modelBounds));
                                    this.updateTextureTransform(appearance, materialTexture, true);
                                }
                                this.updateAppearanceMaterial(appearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, materialShininess);
                                this.loadTexture(appearance, materialTexture, waitTextureLoadingEnd, mirrored, modelFlags);
                            } else {
                                this.restoreDefaultAppearance(appearance, specificShininess);
                            }
                            materialFound = true;
                            break;
                        }
                    }
                    if (!materialFound) {
                        this.restoreDefaultAppearance(appearance, null);
                    }
                } else {
                    this.restoreDefaultAppearance(appearance, shininess);
                }

                this.updateCullFace(appearance, mirrored, (modelFlags & PieceOfFurniture.SHOW_BACK_FACE) !== 0,
                    cullFaceRestored ? HomePieceOfFurniture3D.originalOf(appearance).getCullFace() : appearance.getCullFace());

                // Store modified appearances to avoid changing their values more than once
                modifiedAppearances.push(appearance);
            }
        }
    }

    /**
     * Returns the appearance <code>appearance</code> had before the piece changed it: its default one, or itself when it was never changed.
     */
    private static originalOf(appearance: Appearance3D): Appearance3D {
        return appearance.defaultAppearance ?? appearance;
    }

    /**
     * Returns the appearance of <code>shape</code>, which gets a new one when it has none.
     */
    private static appearanceOf(shape: Shape3D): Appearance3D {
        let appearance = shape.getAppearance();
        if (appearance == null) {
            appearance = new Appearance3D();
            shape.setAppearance(appearance);
        }
        return appearance;
    }

    /**
     * Gives back to <code>appearance</code> the transparency it had by default.
     */
    private static restoreTransparency(appearance: Appearance3D, defaultAppearance: Appearance3D): void {
        const transparency = defaultAppearance.getTransparency();
        if (transparency !== undefined && appearance.getTransparency() !== transparency) {
            appearance.setTransparency(transparency);
        }
    }

    /**
     * Asks for the image of <code>texture</code> and gives it to <code>appearance</code> once it is loaded.
     */
    private loadTexture(appearance: Appearance3D, texture: HomeTexture, waitTextureLoadingEnd: HomePieceOfFurniture3D.Wait,
                        mirrored: boolean, modelFlags: number): void {
        const load = this.currentLoad;
        load.texturesCount++;
        const request = Object3DBranch.startTextureRequest(appearance);
        const textureUpdated = (textureImage: TextureManager.TextureImage): void => {
            // A texture that arrives after the appearance was given a colour, no texture or another texture is ignored (but counted)
            if (Object3DBranch.isTextureRequest(appearance, request)) {
                appearance.setTextureImage(textureImage);
                // A transparent texture is drawn on both faces, an other one with the cull face the shape had, from which the mirror and the back faces decide
                this.updateCullFace(appearance, mirrored, (modelFlags & PieceOfFurniture.SHOW_BACK_FACE) !== 0,
                    TextureManager.getInstance().isTextureTransparent(textureImage)
                        ? Appearance3D.CULL_NONE
                        : HomePieceOfFurniture3D.originalOf(appearance).getCullFace());
            }

            // If all customized textures are loaded, report loading end to waitTextureLoadingEnd
            if (--load.texturesCount === 0) {
                this.reportLoadingEnd(load);
            }
        };
        const image = texture.getImage();
        if (image instanceof URLContent) {
            TextureManager.getInstance().loadTexture(image, 0,
                typeof waitTextureLoadingEnd === "function" ? false : waitTextureLoadingEnd,
                {
                    textureUpdated: textureUpdated,
                    textureError: (): void => textureUpdated(TextureManager.getInstance().getErrorImage())
                });
        } else {
            // An image that is not given by an URL cannot be loaded
            textureUpdated(TextureManager.getInstance().getErrorImage());
        }
    }

    /**
     * Returns a texture coordinates generator that wraps the given texture on front face.
     */
    private getTextureCoordinates(texture: HomeTexture, pieceSize: ArrayLike<number>, modelBounds: BoundingBox3D): Appearance3D.TextureCoordinatesGeneration {
        const lower = vec3.create();
        modelBounds.getLower(lower);
        const upper = vec3.create();
        modelBounds.getUpper(upper);
        const minimumSize = ModelManager.getInstance().getMinimumSize();
        const sx = pieceSize[0] / Math.max(upper[0] - lower[0], minimumSize);
        const sw = texture.isLeftToRightOriented()
            ? -lower[0] * sx
            : 0;
        const ty = pieceSize[1] / Math.max(upper[1] - lower[1], minimumSize);
        const tz = pieceSize[2] / Math.max(upper[2] - lower[2], minimumSize);
        const tw = texture.isLeftToRightOriented()
            ? -lower[1] * ty + upper[2] * tz
            : 0;
        return {planeS: vec4.fromValues(sx, 0, 0, sw),
                planeT: vec4.fromValues(0, ty, -tz, tw)};
    }

    /**
     * Returns <code>true</code> if all the geometries of the given <code>shape</code> define some texture coordinates.
     */
    private isTexturesCoordinatesDefined(shape: Shape3D): boolean {
        const geometries = shape.getGeometries();
        for (let i = 0, n = geometries.length; i < n; i++) {
            if (!geometries[i].hasTextureCoordinates()) {
                return false;
            }
        }
        return true;
    }

    /**
     * Gives <code>appearance</code> the cull face it gets from <code>cullFace</code>, which it has or is about to have: a shape drawn on both faces stays so,
     * the others are drawn on the face that the mirror, the back faces and the cull face they had by default decide. An event is fired only for a change.
     */
    private updateCullFace(appearance: Appearance3D, mirrored: boolean, backFaceShown: boolean, cullFace: number | undefined): void {
        let newCullFace = cullFace;
        if (cullFace !== Appearance3D.CULL_NONE) {
            let defaultCullFace = appearance.defaultCullFace;
            if (defaultCullFace === undefined) {
                appearance.defaultCullFace = (defaultCullFace = cullFace !== undefined ? cullFace : Appearance3D.CULL_BACK);
            }
            newCullFace = (mirrored !== backFaceShown) !== (defaultCullFace === Appearance3D.CULL_FRONT)
                ? Appearance3D.CULL_FRONT
                : Appearance3D.CULL_BACK;
        }
        if (appearance.getCullFace() !== newCullFace) {
            appearance.setCullFace(newCullFace);
        }
    }

    /**
     * Restores default material and texture of the given <code>appearance</code>.
     */
    private restoreDefaultAppearance(appearance: Appearance3D, shininess: number | null): void {
        const defaultAppearance = appearance.defaultAppearance;
        if (defaultAppearance !== undefined) {
            // Each value goes back to what the model had, one that the model leaves unset included: the shape is drawn as when it was loaded
            if (!TransformGroup3D.areTransformationsEqual(appearance.getAmbientColor(), defaultAppearance.getAmbientColor())) {
                appearance.setAmbientColor(defaultAppearance.getAmbientColor());
            }
            if (!TransformGroup3D.areTransformationsEqual(appearance.getDiffuseColor(), defaultAppearance.getDiffuseColor())) {
                appearance.setDiffuseColor(defaultAppearance.getDiffuseColor());
            }
            if (shininess != null) {
                const specularColor = vec3.fromValues(shininess, shininess, shininess);
                if (!TransformGroup3D.areTransformationsEqual(appearance.getSpecularColor(), specularColor)) {
                    appearance.setSpecularColor(specularColor);
                }
                if (appearance.getShininess() !== shininess * 128) {
                    appearance.setShininess(shininess * 128);
                }
            } else {
                if (!TransformGroup3D.areTransformationsEqual(appearance.getSpecularColor(), defaultAppearance.getSpecularColor())) {
                    appearance.setSpecularColor(defaultAppearance.getSpecularColor());
                }
                if (appearance.getShininess() !== defaultAppearance.getShininess()) {
                    appearance.setShininess(defaultAppearance.getShininess());
                }
            }
            HomePieceOfFurniture3D.restoreTransparency(appearance, defaultAppearance);
            appearance.setTextureCoordinatesGeneration(defaultAppearance.getTextureCoordinatesGeneration());
            appearance.setTextureTransform(defaultAppearance.getTextureTransform());
            if (appearance.getTextureImage() !== undefined) {
                appearance.setTextureImage(defaultAppearance.getTextureImage());
            }
        }
    }

    /**
     * Restores default texture coordinates generation of the given <code>appearance</code>.
     */
    private restoreDefaultTextureCoordinatesGeneration(appearance: Appearance3D): void {
        const defaultAppearance = appearance.defaultAppearance;
        if (defaultAppearance !== undefined) {
            appearance.setTextureCoordinatesGeneration(defaultAppearance.getTextureCoordinatesGeneration());
        }
    }

    /**
     * Sets the visible attribute of the <code>Shape3D</code> children nodes of <code>node</code>.
     */
    private setVisible(node: Node3D, visible: boolean, modelFlags: number, materials: HomeMaterial[] | null): void {
        if (node instanceof Group3D) {
            // Set visibility of all children
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.setVisible(children[i], visible, modelFlags, materials);
            }
        } else if (node instanceof Link3D) {
            const sharedGroup = node.getSharedGroup();
            if (sharedGroup != null) {
                this.setVisible(sharedGroup, visible, modelFlags, materials);
            }
        } else if (node instanceof Shape3D) {
            const shape = node;
            const appearance = HomePieceOfFurniture3D.appearanceOf(shape);
            const shapeName = shape.getName();
            const home = this.getHome();
            if (visible
                && shapeName != null
                && shapeName.indexOf(ModelManager.LIGHT_SHAPE_PREFIX) === 0
                && home != null
                && !this.isSelected(home.getSelectedItems())
                && this.getPiece() instanceof HomeLight) {
                // Don't display light sources shapes of unselected lights
                visible = false;
            }

            if (visible) {
                const appearanceName = appearance.getName();
                if (appearanceName != null) {
                    if ((modelFlags & PieceOfFurniture.HIDE_EDGE_COLOR_MATERIAL) !== 0
                        && appearanceName.indexOf(ModelManager.EDGE_COLOR_MATERIAL_PREFIX) === 0) {
                        visible = false;
                    } else if (materials != null) {
                        // Check whether the material color used by this shape isn't invisible
                        for (let i = 0; i < materials.length; i++) {
                            const material = materials[i];
                            if (material != null
                                && material.getName() === appearanceName) {
                                const color = material.getColor();
                                visible = color == null
                                    || (color & 0xFF000000) !== 0;
                                break;
                            }
                        }
                    }
                }
            }

            // Change visibility
            if (appearance.isVisible() !== visible) {
                appearance.setVisible(visible);
            }
        }
    }

    /**
     * Returns <code>true</code> if this 3D piece is visible.
     */
    private isVisible(): boolean {
        const piece = this.getPiece();
        const level = piece.getLevel();
        return piece.isVisible()
            && (level == null
                || level.isViewableAndVisible());
    }

    /**
     * Returns <code>true</code> if this piece of furniture belongs to <code>selectedItems</code>.
     */
    private isSelected(selectedItems: Selectable[]): boolean {
        for (let i = 0; i < selectedItems.length; i++) {
            const item = selectedItems[i];
            if (item === this.getPiece()
                || (item instanceof HomeFurnitureGroup
                    && this.isSelected(item.getFurniture()))) {
                return true;
            }
        }
        return false;
    }

    /**
     * Sets whether all <code>Shape3D</code> children nodes of <code>node</code> should have
     * their normal flipped or not.
     * Caution !!! Should be executed only once per instance
     * @param backFaceNormalFlip <code>true</code> if normals should be flipped.
     */
    private setBackFaceNormalFlip(node: Node3D, backFaceNormalFlip: boolean): void {
        if (node instanceof Group3D) {
            // Set back face normal flip of all children
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.setBackFaceNormalFlip(children[i], backFaceNormalFlip);
            }
        } else if (node instanceof Link3D) {
            const sharedGroup = node.getSharedGroup();
            if (sharedGroup != null) {
                this.setBackFaceNormalFlip(sharedGroup, backFaceNormalFlip);
            }
        } else if (node instanceof Shape3D) {
            const appearance = HomePieceOfFurniture3D.appearanceOf(node);
            // Change back face normal flip
            appearance.setBackFaceNormalFlip(
                backFaceNormalFlip !== (appearance.getCullFace() === Appearance3D.CULL_FRONT));
        }
    }

    /**
     * Cancels the pickability of the <code>Shape3D</code> children nodes of <code>node</code>
     * when it uses a transparent appearance.
     */
    private setTransparentShapeNotPickable(node: Node3D): void {
        if (node instanceof Group3D) {
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.setTransparentShapeNotPickable(children[i]);
            }
        } else if (node instanceof Link3D) {
            const sharedGroup = node.getSharedGroup();
            if (sharedGroup != null) {
                this.setTransparentShapeNotPickable(sharedGroup);
            }
        } else if (node instanceof Shape3D) {
            const appearance = node.getAppearance();
            if (appearance != null) {
                const transparency = appearance.getTransparency();
                if (transparency !== undefined && transparency > 0) {
                    node.setPickable(false);
                }
            }
        }
    }
}

namespace HomePieceOfFurniture3D {
    /** What a piece waits for: <code>true</code> to load at once, a function called with the branch once it is complete, <code>false</code> to load later. */
    export type Wait = boolean | ((piece3D: HomePieceOfFurniture3D) => void);

    /** What a request of the piece's model gives: what the request waits for, how many textures it still waits for, and whether it was reported or dropped. */
    export interface ModelLoad {
        texturesCount: number;
        wait: Wait;
        ended: boolean;
        abandoned: boolean;
    }
}
