/*
 * Converted from Sweet Home 3D JS 7.5.2's ModelPreviewComponent.js on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * ModelPreviewComponent.js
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
 * Creates a model preview component. What a pointer, a wheel or the animation does to the view, and the arithmetic of a dragged hinge, rail or ball, is
 * <code>ModelPreviewModel</code>'s. The citations MPC:&lt;line&gt; are of the base (<code>git show 78d70cf7:sh3djs/src/ModelPreviewComponent.js</code>).
 * @author Emmanuel Puybaret
 */
class ModelPreviewComponent {
    /** The 3D canvas where the model is viewed. */
    public readonly canvas3D: HTMLCanvas3D;
    /** The piece the model is shown as, once the model is read (<code>null</code> before, and for a preview of no model). */
    public previewedPiece: HomePieceOfFurniture | null = null;
    /** The model shown, <code>null</code> for none. */
    private model: URLContent | null = null;
    private pickedMaterial: HomeMaterial | null = null;
    /** The colour the previewed piece gets (<code>null</code>: the model's own), kept across the models this component shows. */
    private modelColor: number | null = null;
    /** What the previewed piece is made with, once the model is read: the setters change it, and the piece when it exists (the base had none before <code>setModel</code>, and the setters skipped it: nothing could read it before <code>setModel</code> replaced it). */
    private modelState: ModelPreviewComponent.ModelState = {flags: 0, rotation: null, width: -1, depth: -1, height: -1};
    private view: ModelPreviewModel.State = ModelPreviewModel.initial();
    private userActions: ModelPreviewComponent.UserActions | undefined;
    private roundsPerMinute: number = 5;
    private rotationAnimationStarted: boolean = false;
    private lastRotationAnimationTime: number | undefined;

    /**
     * @param canvasId  the ID of the 3D canvas where a model will be viewed
     * @param pitchAndScaleChangeSupported if <code>true</code> the component will handles events to let the user rotate the displayed model
     * @param transformationsChangeSupported if <code>true</code> the component will handles events to let the user transform the displayed model
     */
    public constructor(canvasId: string | HTMLCanvasElement, pitchAndScaleChangeSupported: boolean, transformationsChangeSupported: boolean = false) {
        this.canvas3D = new HTMLCanvas3D(canvasId);
        this.setDefaultTransform();

        if (pitchAndScaleChangeSupported) {
            this.userActions = new ModelPreviewComponent.UserActions(this, transformationsChangeSupported);
            this.userActions.install();
        }
    }

    /**
     * Returns the HTML element used to view this component at screen.
     */
    public getHTMLElement(): HTMLCanvasElement {
        return this.canvas3D.getHTMLElement();
    }

    private setDefaultTransform(): void {
        this.view = ModelPreviewModel.initial();
        this.updateViewPlatformTransform();
    }

    /**
     * Returns the <code>yaw</code> angle used by view platform transform.
     */
    public getViewYaw(): number {
        return this.view.yaw;
    }

    /**
     * Sets the <code>yaw</code> angle used by view platform transform.
     */
    public setViewYaw(viewYaw: number): void {
        this.view = {yaw: viewYaw, pitch: this.view.pitch, distanceFactor: this.view.distanceFactor};
        this.updateViewPlatformTransform();
    }

    /**
     * Returns the zoom factor used by view platform transform.
     */
    public getViewScale(): number {
        return this.view.distanceFactor;
    }

    /**
     * Sets the zoom factor used by view platform transform.
     */
    public setViewScale(viewScale: number): void {
        this.view = {yaw: this.view.yaw, pitch: this.view.pitch, distanceFactor: viewScale};
        this.updateViewPlatformTransform();
    }

    /**
     * Returns the <code>pitch</code> angle used by view platform transform.
     */
    public getViewPitch(): number {
        return this.view.pitch;
    }

    /**
     * Sets the <code>pitch</code> angle used by view platform transform.
     */
    public setViewPitch(viewPitch: number): void {
        this.view = {yaw: this.view.yaw, pitch: viewPitch, distanceFactor: this.view.distanceFactor};
        this.updateViewPlatformTransform();
    }

    /** Returns the point of view (the user actions read it to turn and zoom it). */
    public getViewState(): ModelPreviewModel.State {
        return this.view;
    }

    private updateViewPlatformTransform(): void {
        this.canvas3D.setViewPlatformTransform(ModelPreviewModel.viewPlatformTransform(this.view));
    }

    /**
     * Loads and displays the given 3D model, with the flags, rotation and size it is shown with (<code>modelFlags</code> <code>true</code> displays opposite faces); or, with
     * the rotation and the two callbacks alone, the model at its own size, as the base's short form (MPC:529-541).
     * @param onerror       callback called in case of error while reading the model
     * @param onprogression callback to follow the reading of the model
     */
    public setModel(model: URLContent | null, modelFlags: boolean | number, modelRotation: number[][] | null, width: number, depth: number, height: number,
                    onerror?: ModelPreviewComponent.ErrorObserver, onprogression?: ModelPreviewComponent.ProgressionObserver): void;
    public setModel(model: URLContent | null, modelRotation?: number[][] | null, onerror?: ModelPreviewComponent.ErrorObserver,
                    onprogression?: ModelPreviewComponent.ProgressionObserver): void;
    public setModel(model: URLContent | null, modelFlagsOrRotation?: boolean | number | number[][] | null,
                    modelRotationOrOnerror?: number[][] | null | ModelPreviewComponent.ErrorObserver,
                    widthOrOnprogression?: number | ModelPreviewComponent.ProgressionObserver, depth?: number, height?: number,
                    onerror?: ModelPreviewComponent.ErrorObserver, onprogression?: ModelPreviewComponent.ProgressionObserver): void {
        let state: ModelPreviewComponent.ModelState;
        if (depth === undefined && height === undefined && onerror === undefined && onprogression === undefined) {
            // Only model, modelRotation, onerror, onprogression parameters: the arguments are one place before the names of the long form
            onprogression = widthOrOnprogression as ModelPreviewComponent.ProgressionObserver | undefined;
            onerror = modelRotationOrOnerror as ModelPreviewComponent.ErrorObserver | undefined;
            state = {flags: 0, rotation: modelFlagsOrRotation as number[][] | null, width: -1, depth: -1, height: -1};
        } else {
            state = {
                flags: modelFlagsOrRotation as boolean | number,
                rotation: modelRotationOrOnerror as number[][] | null,
                width: widthOrOnprogression as number,
                depth: depth as number,
                height: height as number
            };
        }
        this.model = model;
        this.modelState = state;
        this.canvas3D.clear();
        this.previewedPiece = null;
        if (model != null) {
            this.loadModel(model, onerror, onprogression);
        }
    }

    private loadModel(model: URLContent, onerror: ModelPreviewComponent.ErrorObserver | undefined,
                      onprogression: ModelPreviewComponent.ProgressionObserver | undefined): void {
        ModelManager.getInstance().loadModel(model, {
            modelUpdated: (modelRoot: Node3D): void => {
                if (model === this.model) {
                    this.showModel(model, modelRoot, onprogression);
                }
            },
            modelError: (err: unknown): void => {
                if (model === this.model && onerror !== undefined) {
                    onerror(err);
                }
            },
            progression: (part: string, info: string, percentage: number): void => {
                if (model === this.model && onprogression !== undefined) {
                    onprogression(part, info, percentage);
                }
            }
        });
    }

    /** Places the model at the origin in a box as wide as the canvas, with its lights, and gives the scene to the canvas. */
    private showModel(model: URLContent, modelRoot: Node3D, onprogression: ModelPreviewComponent.ProgressionObserver | undefined): void {
        const modelManager = ModelManager.getInstance();
        const state = this.modelState;
        const size = state.width < 0
            ? modelManager.getSize(modelRoot)
            : vec3.fromValues(state.width, state.height, state.depth);
        const scaleFactor = ModelPreviewModel.fitScale(size[0], size[1], size[2]);

        const flags = typeof state.flags === "boolean" ? (state.flags ? PieceOfFurniture.SHOW_BACK_FACE : 0) : state.flags;
        const piece = new HomePieceOfFurniture(
            new CatalogPieceOfFurniture(null, null, model,
                size[0], size[2], size[1], 0, false, null, this.modelColor,
                state.rotation, flags, null, null, 0, 0, 1, false));
        this.previewedPiece = piece;
        piece.setX(0);
        piece.setY(0);
        piece.setElevation(-piece.getHeight() / 2);

        const modelTransform = mat4.create();
        mat4.scale(modelTransform, modelTransform, vec3.fromValues(scaleFactor, scaleFactor, scaleFactor));
        const modelTransformGroup = new TransformGroup3D(modelTransform);
        modelTransformGroup.addChild(new HomePieceOfFurniture3D(piece, null, true));

        const scene = new BranchGroup3D();
        scene.addChild(modelTransformGroup);
        // Add lights
        scene.addChild(new DirectionalLight3D(vec3.fromValues(0.9, 0.9, 0.9), vec3.fromValues(1.732, -0.8, -1)));
        scene.addChild(new DirectionalLight3D(vec3.fromValues(0.9, 0.9, 0.9), vec3.fromValues(-1.732, -0.8, -1)));
        scene.addChild(new DirectionalLight3D(vec3.fromValues(0.9, 0.9, 0.9), vec3.fromValues(0, -0.8, 1)));
        scene.addChild(new DirectionalLight3D(vec3.fromValues(0.66, 0.66, 0.66), vec3.fromValues(0, 1, 0)));
        scene.addChild(new AmbientLight3D(vec3.fromValues(0.2, 0.2, 0.2)));

        this.setDefaultTransform();
        this.canvas3D.setScene(scene, onprogression);
        this.canvas3D.updateViewportSize();
    }

    /** Returns the piece shown (a read of what the base's <code>previewedPiece</code> gave: a call before the model is read threw a TypeError). */
    public requirePiece(): HomePieceOfFurniture {
        if (this.previewedPiece == null) {
            throw new TypeError("The preview shows no piece yet: the model is not read");
        }
        return this.previewedPiece;
    }

    /**
     * Sets the color of the previewed piece, <code>null</code> for the model's own colors.
     * The color is kept for the models this component shows next.
     * @param color  an RGB or ARGB color
     */
    public setModelColor(color: number | null): void {
        this.modelColor = color;
        if (this.previewedPiece != null) {
            this.previewedPiece.setColor(color);
            this.updateModelNode();
        }
    }

    /**
     * Sets the flags (<code>PieceOfFurniture.SHOW_BACK_FACE</code> and <code>HIDE_EDGE_COLOR_MATERIAL</code>) of the previewed piece.
     */
    public setModelFlags(modelFlags: number): void {
        this.modelState.flags = modelFlags;
        if (this.previewedPiece != null) {
            this.previewedPiece.setModelFlags(modelFlags);
            this.updateModelNode();
        }
    }

    /**
     * Sets the rotation of the previewed model, with the size the piece has once it is turned.
     * @param modelRotation  a 3x3 array describing how to transform the 3D model
     */
    public setModelRotationAndSize(modelRotation: number[][], width: number, depth: number, height: number): void {
        this.modelState.rotation = modelRotation;
        this.modelState.width = width;
        this.modelState.depth = depth;
        this.modelState.height = height;
        const piece = this.previewedPiece;
        if (piece != null) {
            piece.setModelRotation(modelRotation);
            piece.setWidth(width);
            piece.setDepth(depth);
            piece.setHeight(height);
            piece.setElevation(-piece.getHeight() / 2);
            // The piece stays in a box as wide as the canvas, as when it was set
            const scaleFactor = ModelPreviewModel.fitScale(piece.getWidth(), piece.getHeight(), piece.getDepth());
            const modelTransform = mat4.create();
            mat4.scale(modelTransform, modelTransform, vec3.fromValues(scaleFactor, scaleFactor, scaleFactor));
            const modelGroup = this.getModelGroup();
            if (!(modelGroup instanceof TransformGroup3D)) {
                throw new TypeError("The scene of the preview holds no transform group of the model");
            }
            modelGroup.setTransform(modelTransform);
            this.updateModelNode();
        }
    }

    /**
     * Chooses between a perspective view (the default) and a parallel projection.
     * @param parallel  <code>true</code> for a parallel projection
     */
    public setParallelProjection(parallel: boolean): void {
        this.canvas3D.setProjectionPolicy(parallel ? HTMLCanvas3D.PARALLEL_PROJECTION : HTMLCanvas3D.PERSPECTIVE_PROJECTION);
    }

    /**
     * Returns the picture of this component as a data URL, drawn at once.
     */
    public getSnapshotNow(): string {
        this.canvas3D.updateViewportSize();
        // A frame is asked for and drawn at once: the picture of a canvas not drawn in the same task is empty
        this.canvas3D.repaint();
        return this.canvas3D.getImage().src;
    }

    /**
     * Gives the picture of this component to <code>observer</code> once its textures are loaded, after 5 seconds at most
     * (as the plan's picture waits). A texture whose image can't be read ends its wait (defect 867: <code>ThreeTextures</code>).
     * @param observer  receives the picture as a data URL
     */
    public getSnapshot(observer: (picture: string) => void): void {
        const start = Date.now();
        const snapshotWhenReady = (): void => {
            if (ModelPreviewModel.snapshotReady(this.canvas3D.isLoadingCompleted(), Date.now() - start)) {
                observer(this.getSnapshotNow());
            } else {
                setTimeout(snapshotWhenReady, ModelPreviewModel.SNAPSHOT_POLL_MS);
            }
        };
        snapshotWhenReady();
    }

    /** Returns the group that holds the model, the first child of the scene (MPC:726-727). */
    private getModelGroup(): Group3D {
        return ModelPreviewComponent.asGroup(ModelPreviewComponent.asGroup(this.canvas3D.getScene()).getChild(0));
    }

    /**
     * Returns the 3D model node displayed by this component.
     */
    public getModelNode(): Node3D | null {
        const modelGroup = this.getModelGroup();
        if (modelGroup.getChildren().length > 0) {
            return modelGroup.getChild(0);
        } else {
            return null;
        }
    }

    /** Updates the 3D piece of the previewed piece (the base called <code>update()</code> on the model node, a TypeError when it had none). */
    private updateModelNode(): void {
        const node = this.getModelNode();
        if (!(node instanceof HomePieceOfFurniture3D)) {
            throw new TypeError("The preview has no 3D piece to update");
        }
        node.update();
    }

    /**
     * Sets the materials applied to 3D model.
     */
    public setModelMaterials(materials: HomeMaterial[] | null): void {
        if (this.previewedPiece != null) {
            this.previewedPiece.setModelMaterials(materials);
            this.updateModelNode();
        }
    }

    /**
     * Sets the transformations applied to 3D model
     */
    public setModelTransformations(transformations: Transformation[] | null): void {
        if (this.previewedPiece != null) {
            this.previewedPiece.setModelTransformations(transformations);
            this.updateModelNode();
        }
    }

    public setPresetModelTransformations(transformations: Transformation[] | null): void {
        if (this.previewedPiece != null) {
            const modelManager = ModelManager.getInstance();
            const modelNode = this.requireModelNode();
            const oldBounds = modelManager.getBounds(modelNode);
            const oldLower = vec3.create();
            oldBounds.getLower(oldLower);
            const oldUpper = vec3.create();
            oldBounds.getUpper(oldUpper);

            this.setNodeTransformations(modelNode, transformations);

            const newBounds = modelManager.getBounds(this.requireModelNode());
            const newLower = vec3.create();
            newBounds.getLower(newLower);
            const newUpper = vec3.create();
            newBounds.getUpper(newUpper);
            const change = ModelPreviewModel.boundsChange(oldLower, oldUpper, newLower, newUpper);
            this.previewedPiece.setX(this.previewedPiece.getX() + change.x);
            this.previewedPiece.setY(this.previewedPiece.getY() + change.y);
            this.previewedPiece.setElevation(this.previewedPiece.getElevation() + change.elevation);
            this.previewedPiece.setWidth(change.width);
            this.previewedPiece.setDepth(change.depth);
            this.previewedPiece.setHeight(change.height);
            this.previewedPiece.setModelTransformations(transformations);
        }
    }

    public resetModelTransformations(): void {
        this.setPresetModelTransformations(null);
    }

    /** Returns the model node of a piece being shown (the base read its bounds, a TypeError when there was none). */
    public requireModelNode(): Node3D {
        const node = this.getModelNode();
        if (node == null) {
            throw new TypeError("The preview has no model node");
        }
        return node;
    }

    private setNodeTransformations(node: Node3D, transformations: Transformation[] | null): void {
        if (node instanceof Group3D) {
            if (ModelManager.getInstance().isDeformableGroup(node)) {
                node.setTransform(mat4.create());
                if (transformations != null) {
                    const transformationName = ModelPreviewModel.transformationName(ModelPreviewComponent.nameOf(node));
                    for (let i = 0; i < transformations.length; i++) {
                        const transformation = transformations[i];
                        if (transformationName === transformation.getName()) {
                            node.setTransform(ModelPreviewModel.transformationMatrix(transformation.getMatrix()));
                        }
                    }
                }
            }
            const children = node.getChildren();
            for (let i = 0; i < children.length; i++) {
                this.setNodeTransformations(children[i], transformations);
            }
        }
    }

    /**
     * Returns the transformations applied to 3D model.
     */
    public getModelTransformations(): Transformation[] | null {
        if (this.previewedPiece != null) {
            return this.previewedPiece.getModelTransformations();
        } else {
            return null;
        }
    }

    /**
     * Returns the abscissa of the 3D model.
     */
    public getModelX(): number {
        return this.requirePiece().getX();
    }

    /**
     * Returns the ordinate of the 3D model.
     */
    public getModelY(): number {
        return this.requirePiece().getY();
    }

    /**
     * Returns the elevation of the 3D model.
     */
    public getModelElevation(): number {
        return this.requirePiece().getElevation();
    }

    /**
     * Returns the width of the 3D model.
     */
    public getModelWidth(): number {
        return this.requirePiece().getWidth();
    }

    /**
     * Returns the depth of the 3D model.
     */
    public getModelDepth(): number {
        return this.requirePiece().getDepth();
    }

    /**
     * Returns the height of the 3D model.
     */
    public getModelHeight(): number {
        return this.requirePiece().getHeight();
    }

    /**
     * Returns the material of the shape last picked by the user.
     */
    public getPickedMaterial(): HomeMaterial | null {
        return this.pickedMaterial;
    }

    /** Sets the material of the shape last picked (the user actions' step of a press). */
    public setPickedMaterial(material: HomeMaterial | null): void {
        this.pickedMaterial = material;
    }

    /**
     * Stops rotation animation and clears buffers used by its canvas.
     */
    public clear(): void {
        this.stopRotationAnimation();
        this.canvas3D.clear();
    }

    /**
     * Removes listeners bound to global objects and clears this component.
     * This method should be called to free resources in the browser when this component is not needed anymore.
     */
    public dispose(): void {
        // A component made without pitch and scale changes has no listener on the window
        if (this.userActions !== undefined) {
            this.userActions.uninstall();
        }
        this.clear();
    }

    /**
     * Starts rotation animation.
     * @param roundsPerMinute  the rotation speed in rounds per minute, 5rpm if missing
     */
    public startRotationAnimation(roundsPerMinute?: number): void {
        this.roundsPerMinute = roundsPerMinute !== undefined ? roundsPerMinute : 5;
        if (!this.rotationAnimationStarted) {
            this.rotationAnimationStarted = true;
            this.animate();
        }
    }

    private animate(): void {
        if (this.rotationAnimationStarted) {
            const now = Date.now();
            if (this.lastRotationAnimationTime !== undefined) {
                this.view = ModelPreviewModel.turn(this.view, now - this.lastRotationAnimationTime, this.roundsPerMinute);
                this.updateViewPlatformTransform();
            }
            this.lastRotationAnimationTime = now;
            requestAnimationFrame((): void => this.animate());
        }
    }

    /**
     * Stops the running rotation animation.
     */
    public stopRotationAnimation(): void {
        this.lastRotationAnimationTime = undefined;
        this.rotationAnimationStarted = false;
    }
}

namespace ModelPreviewComponent {
    /** Returns <code>node</code> as a group: a node that is none (the scene of a canvas that has none, <code>null</code>) threw a TypeError in the base (a read of its children), as this does. */
    export function asGroup(node: Node3D | null): Group3D {
        if (!(node instanceof Group3D)) {
            throw new TypeError("The preview has no scene group yet: the model is not shown");
        }
        return node;
    }

    /** Returns the name of a node that has one (a group the model manager made deformable has; the base read the name's length, a TypeError when it was missing). */
    export function nameOf(node: Node3D): string {
        const name = node.getName();
        if (name == null) {
            throw new TypeError("The node has no name");
        }
        return name;
    }

    /** Called with the error when the model can't be read. */
    export type ErrorObserver = (error: unknown) => void;
    /** Called while the model is read, as <code>ModelManager</code>'s observer is. */
    export type ProgressionObserver = (part: string, info: string, percentage: number) => void;

    /** What the previewed piece is made with: flags (a boolean for the older callers), rotation and size (a width below 0: the model's own size). */
    export interface ModelState {
        flags: boolean | number;
        rotation: number[][] | null;
        width: number;
        depth: number;
        height: number;
    }

    /**
     * What a drag of a hinge, a rail or a ball needs: the transform group picked, the pixel it is turned around, the transformations to and from the origin of its pivot
     * and the model's bounds before the step (MPC:49-54, :196-268).
     */
    export interface Pivot {
        group: TransformGroup3D;
        pixel: ModelPreviewModel.Point;
        fromOrigin: Float32Array;
        toOrigin: Float32Array;
        bounds: BoundingBox3D;
    }

    /** A finger or a pointer on the canvas: where it touches. */
    export interface Touch {
        clientX: number;
        clientY: number;
    }

    /** The wheel event of the browsers that still send <code>mousewheel</code> (<code>wheelDelta</code>). */
    interface LegacyWheelEvent extends WheelEvent {
        wheelDelta: number;
    }

    /**
     * What the user does to a preview with a mouse, a finger, a pointer or a wheel (MPC:42-396, the base's <code>userActionsListener</code> object): turn it, zoom it, pick a
     * material, and, when transformations are supported, drag a hinge, a rail or a ball of the model. The listeners are fields, so that <code>uninstall</code> removes those it added.
     */
    export class UserActions {
        private readonly preview: ModelPreviewComponent;
        private readonly transformationsChangeSupported: boolean;
        private pointerTouches: { [pointerId: number]: Touch } = {};
        private boundedPitch: boolean = false;
        /** The transform group a drag moves, with what that needs, <code>null</code> when the drag turns the view. */
        private pivot: ModelPreviewComponent.Pivot | null = null;
        private mousePressedInCanvas: boolean = false;
        // The base had no value before the first press, so that the arithmetic of a move before one (two fingers landing together, then one lifted) gave NaN: kept
        private xLastMove: number = NaN;
        private yLastMove: number = NaN;
        private distanceLastPinch: number = NaN;

        public constructor(preview: ModelPreviewComponent, transformationsChangeSupported: boolean) {
            this.preview = preview;
            this.transformationsChangeSupported = transformationsChangeSupported;
        }

        /** The browser of the page may be Internet Explorer or the legacy Edge, which send pointer events and no touch events (MPC:399-413). */
        private static pointerEvents(): boolean {
            return OperatingSystem.isInternetExplorerOrLegacyEdge() && window.PointerEvent !== undefined;
        }

        /** Adds the listeners to the canvas, the window and the document (MPC:399-420). */
        public install(): void {
            const canvas = this.preview.canvas3D.getHTMLElement();
            if (UserActions.pointerEvents()) {
                // Multi touch support for IE and Edge
                canvas.addEventListener("pointerdown", this.pointerPressed);
                canvas.addEventListener("mousedown", this.pointerMousePressed);
                // Add pointermove and pointerup event listeners to window to capture pointer events out of the canvas
                window.addEventListener("pointermove", this.windowPointerMoved);
                window.addEventListener("pointerup", this.windowPointerReleased);
            } else {
                canvas.addEventListener("touchstart", this.touchStartedByTouches);
                canvas.addEventListener("touchmove", this.touchMovedByTouches);
                canvas.addEventListener("touchend", this.touchEnded);
                canvas.addEventListener("mousedown", this.mousePressed);
                // Add mousemove and mouseup event listeners to window to capture mouse events out of the canvas
                window.addEventListener("mousemove", this.windowMouseMoved);
                window.addEventListener("mouseup", this.windowMouseReleased);
            }
            canvas.addEventListener("DOMMouseScroll", this.mouseScrolled);
            canvas.addEventListener("mousewheel", this.mouseWheelMoved);
            document.addEventListener("visibilitychange", this.visibilityChanged);
        }

        /** Removes the listeners bound to the window and the document (the canvas goes with the component, as the base's did: MPC:908-924). */
        public uninstall(): void {
            if (UserActions.pointerEvents()) {
                window.removeEventListener("pointermove", this.windowPointerMoved);
                window.removeEventListener("pointerup", this.windowPointerReleased);
            } else {
                window.removeEventListener("mousemove", this.windowMouseMoved);
                window.removeEventListener("mouseup", this.windowMouseReleased);
            }
            document.removeEventListener("visibilitychange", this.visibilityChanged);
        }

        private offset(clientX: number, clientY: number): ModelPreviewModel.Point {
            const rect = this.preview.getHTMLElement().getBoundingClientRect();
            return {x: clientX - rect.left, y: clientY - rect.top};
        }

        private readonly mousePressed = (ev: MouseEvent): void => {
            this.mousePressedInCanvas = true;
            this.preview.stopRotationAnimation();
            const point = this.offset(ev.clientX, ev.clientY);
            this.updatePickedMaterial(point.x, point.y);
            ev.stopPropagation();
        };

        private readonly windowMouseMoved = (ev: MouseEvent): void => {
            if (this.mousePressedInCanvas) {
                const point = this.offset(ev.clientX, ev.clientY);
                this.mouseDragged(point.x, point.y, ev.altKey);
            }
        };

        private readonly windowMouseReleased = (): void => {
            this.mousePressedInCanvas = false;
        };

        private readonly pointerPressed = (ev: PointerEvent): void => {
            if (ev.pointerType === "mouse") {
                this.mousePressed(ev);
            } else {
                // Multi touch support for IE and Edge
                this.touchStarted(ev, this.copyPointerToTargetTouches(ev));
            }
        };

        private readonly pointerMousePressed = (ev: MouseEvent): void => {
            ev.stopPropagation();
        };

        private readonly windowPointerMoved = (ev: PointerEvent): void => {
            if (ev.pointerType === "mouse") {
                this.windowMouseMoved(ev);
            } else {
                // Multi touch support for IE and Edge
                this.touchMoved(ev, this.copyPointerToTargetTouches(ev));
            }
        };

        private readonly windowPointerReleased = (ev: PointerEvent): void => {
            if (ev.pointerType === "mouse") {
                this.windowMouseReleased();
            } else {
                delete this.pointerTouches[ev.pointerId];
                this.touchEnded();
            }
        };

        private readonly touchStartedByTouches = (ev: TouchEvent): void => {
            this.touchStarted(ev, ev.targetTouches);
        };

        private readonly touchMovedByTouches = (ev: TouchEvent): void => {
            this.touchMoved(ev, ev.targetTouches);
        };

        private touchStarted(ev: Event, touches: ArrayLike<Touch>): void {
            ev.preventDefault();
            if (touches.length === 1) {
                this.mousePressedInCanvas = true;
                const point = this.offset(touches[0].clientX, touches[0].clientY);
                this.updatePickedMaterial(point.x, point.y);
            } else if (touches.length === 2) {
                this.distanceLastPinch = ModelPreviewModel.distance(touches[0].clientX, touches[0].clientY, touches[1].clientX, touches[1].clientY);
            }
            this.preview.stopRotationAnimation();
        }

        private touchMoved(ev: Event, touches: ArrayLike<Touch>): void {
            ev.preventDefault();
            if (touches.length === 1) {
                const point = this.offset(touches[0].clientX, touches[0].clientY);
                this.mouseDragged(point.x, point.y, false);
            } else if (touches.length === 2) {
                const newDistance = ModelPreviewModel.distance(touches[0].clientX, touches[0].clientY, touches[1].clientX, touches[1].clientY);
                this.preview.setViewScale(ModelPreviewModel.pinch(this.preview.getViewState(), this.distanceLastPinch, newDistance).distanceFactor);
                this.distanceLastPinch = newDistance;
            }
        }

        private readonly touchEnded = (): void => {
            this.mousePressedInCanvas = false;
        };

        /** Copies the IE and Edge pointer location into the list of the touches, and returns the list (MPC:130-139). */
        private copyPointerToTargetTouches(ev: PointerEvent): Touch[] {
            this.pointerTouches[ev.pointerId] = {clientX: ev.clientX, clientY: ev.clientY};
            const touches: Touch[] = [];
            for (const attribute of Object.keys(this.pointerTouches)) {
                touches.push(this.pointerTouches[Number(attribute)]);
            }
            return touches;
        }

        private readonly mouseScrolled = (ev: Event): void => {
            ev.preventDefault();
            this.zoomUpdater((ev as UIEvent).detail);
        };

        private readonly mouseWheelMoved = (ev: Event): void => {
            ev.preventDefault();
            const wheel = ev as LegacyWheelEvent;
            this.zoomUpdater(ModelPreviewModel.wheelAmount(wheel.deltaY, wheel.wheelDelta));
        };

        private readonly visibilityChanged = (): void => {
            if (document.visibilityState === "hidden") {
                this.preview.stopRotationAnimation();
            }
        };

        private zoomUpdater(delta: number): void {
            this.preview.setViewScale(ModelPreviewModel.zoom(this.preview.getViewState(), delta).distanceFactor);
            this.preview.stopRotationAnimation();
        }

        private updatePickedMaterial(x: number, y: number): void {
            this.xLastMove = x;
            this.yLastMove = y;
            this.pivot = null;
            this.boundedPitch = true;
            this.preview.setPickedMaterial(null);
            const modelNode = this.preview.getModelNode();
            if (modelNode != null) {
                const modelManager = ModelManager.getInstance();
                if (this.transformationsChangeSupported) {
                    this.boundedPitch = !modelManager.containsDeformableNode(modelNode);
                }
                const rect = this.preview.getHTMLElement().getBoundingClientRect();
                const shape = this.preview.canvas3D.getClosestShapeAt(x + rect.left, y + rect.top);
                if (shape != null) {
                    const materials = modelManager.getMaterials(shape);
                    if (materials.length > 0) {
                        this.preview.setPickedMaterial(materials[0]);
                    }
                    let pickedTransformGroup: TransformGroup3D | null = null;
                    for (let node: Node3D | null = shape.getParent(); node != null; node = node.getParent()) {
                        if (node instanceof TransformGroup3D) {
                            pickedTransformGroup = node;
                            break;
                        }
                    }
                    if (this.transformationsChangeSupported && pickedTransformGroup != null) {
                        this.pivot = this.preparePivot(pickedTransformGroup, modelNode, rect);
                    }
                }
            }
        }

        /**
         * Prepares the drag of the picked transform group around its pivot: the pivot's pixel, the transformations to and from the origin and the model's bounds (MPC:156-268);
         * <code>null</code> when the group has no pivot node before it.
         */
        private preparePivot(pickedTransformGroup: TransformGroup3D, modelNode: Node3D, rect: DOMRect): ModelPreviewComponent.Pivot | null {
            const modelManager = ModelManager.getInstance();
            // The pivot node is the first sibling node which is not a transform group
            const group = ModelPreviewComponent.asGroup(pickedTransformGroup.getParent());
            let i = group.getChildren().indexOf(pickedTransformGroup) - 1;
            while (i >= 0 && (group.getChild(i) instanceof TransformGroup3D)) {
                i--;
            }
            if (i < 0) {
                return null;
            }
            const referenceNode = group.getChild(i);
            const nodeCenter = modelManager.getCenter(referenceNode);
            const nodeCenterAtScreen = vec3.clone(nodeCenter);
            // The reference node is a child of the group, which is the one of the picked transform group
            const pivotTransform = UserActions.getTransformBetweenNodes(group, this.preview.canvas3D.getScene(), false);
            vec3.transformMat4(nodeCenterAtScreen, nodeCenterAtScreen, pivotTransform);
            const transformToCanvas = this.preview.canvas3D.getVirtualWorldToImageTransform(mat4.create());
            const viewPlatformTransform = this.preview.canvas3D.getViewPlatformTransform(mat4.create());
            mat4.invert(viewPlatformTransform, viewPlatformTransform);
            mat4.mul(transformToCanvas, transformToCanvas, viewPlatformTransform);
            vec3.transformMat4(nodeCenterAtScreen, nodeCenterAtScreen, transformToCanvas);
            const pixel = ModelPreviewModel.pivotPixel(nodeCenterAtScreen[0], nodeCenterAtScreen[1], rect.width, rect.height);

            const transformationName = ModelPreviewComponent.nameOf(pickedTransformGroup);
            const fromOrigin = mat4.create();
            fromOrigin[12] = nodeCenter[0];
            fromOrigin[13] = nodeCenter[1];
            fromOrigin[14] = nodeCenter[2];

            const view = this.preview.getViewState();
            const pitchRotation = mat4.create();
            mat4.fromXRotation(pitchRotation, view.pitch);
            const yawRotation = mat4.create();
            mat4.fromYRotation(yawRotation, view.yaw);

            const rail = transformationName.indexOf(ModelManager.RAIL_PREFIX) === 0;
            if (transformationName.indexOf(ModelManager.HINGE_PREFIX) === 0 || rail) {
                const nodeSize = modelManager.getSize(referenceNode);
                const modelRoot = UserActions.getModelRoot(referenceNode);
                if (modelRoot == null) {
                    throw new TypeError("The pivot node has no model root");
                }
                const transformBetweenRootAndModelNode = UserActions.getTransformBetweenNodes(modelRoot, modelNode, true);
                vec3.transformMat4(nodeSize, nodeSize, transformBetweenRootAndModelNode);

                const modelRotationAtScreen = mat4.clone(yawRotation);
                mat4.mul(modelRotationAtScreen, modelRotationAtScreen, pitchRotation);
                mat4.invert(modelRotationAtScreen, modelRotationAtScreen);

                // Set rotation around (or translation along) hinge largest dimension
                // taking into account the direction of the axis at screen
                const rotation = ModelPreviewModel.pivotRotation(rail, nodeSize, modelRotationAtScreen);

                mat4.invert(transformBetweenRootAndModelNode, transformBetweenRootAndModelNode);
                mat4.mul(fromOrigin, fromOrigin, transformBetweenRootAndModelNode);
                mat4.mul(fromOrigin, fromOrigin, rotation);
            } else {
                // Set rotation in the screen plan for mannequin or ball handling
                mat4.mul(fromOrigin, fromOrigin, ModelPreviewModel.inverse(UserActions.getTransformBetweenNodes(group, modelNode, true)));
                mat4.mul(fromOrigin, fromOrigin, yawRotation);
                mat4.mul(fromOrigin, fromOrigin, pitchRotation);
            }

            return {group: pickedTransformGroup, pixel: pixel, fromOrigin: fromOrigin, toOrigin: ModelPreviewModel.inverse(fromOrigin), bounds: modelManager.getBounds(modelNode)};
        }

        /** Returns the transformation that takes the coordinates of <code>node</code> to those of its ancestor <code>parent</code> (MPC:280-298). */
        private static getTransformBetweenNodes(node: Node3D, parent: Node3D | null, ignoreTranslation: boolean): Float32Array {
            const transform = mat4.create();
            if (node instanceof TransformGroup3D) {
                node.getTransform(transform);
                if (ignoreTranslation) {
                    transform[12] = 0;
                    transform[13] = 0;
                    transform[14] = 0;
                }
            }
            if (node !== parent) {
                const nodeParent = node.getParent();
                if (nodeParent instanceof Group3D) {
                    mat4.mul(transform, UserActions.getTransformBetweenNodes(nodeParent, parent, ignoreTranslation), transform);
                } else {
                    throw new IllegalStateError("Can't retrieve node transform");
                }
            }
            return transform;
        }

        /** Returns the group parent which stores the model content (may be a group and not a branch group), <code>null</code> when no ancestor has one (MPC:300-309). */
        private static getModelRoot(node: Node3D): Node3D | null {
            if (node instanceof Group3D && node.getUserData() instanceof URLContent) {
                return node;
            } else {
                const parent = node.getParent();
                return parent != null ? UserActions.getModelRoot(parent) : null;
            }
        }

        private mouseDragged(x: number, y: number, altKeyPressed: boolean): void {
            if (this.preview.getModelNode() != null) {
                if (this.pivot != null) {
                    this.dragPickedTransformGroup(this.pivot, x, y);
                } else if (altKeyPressed) {
                    // A drag with the alt key zooms (MPC:373-391)
                    this.zoomUpdater(y - this.yLastMove);
                } else {
                    const turned = ModelPreviewModel.rotate(this.preview.getViewState(), x - this.xLastMove, y - this.yLastMove, this.boundedPitch);
                    this.preview.setViewYaw(turned.yaw);
                    this.preview.setViewPitch(turned.pitch);
                }
            }
            this.xLastMove = x;
            this.yLastMove = y;
        }

        /** Moves the picked transform group by the drag from the last position to (<code>x</code>, <code>y</code>) and follows the piece to the model's new bounds (MPC:313-370). */
        private dragPickedTransformGroup(pivot: ModelPreviewComponent.Pivot, x: number, y: number): void {
            const groupName = ModelPreviewComponent.nameOf(pivot.group);
            const additionalTransform = ModelPreviewModel.dragTransform(groupName.indexOf(ModelManager.RAIL_PREFIX) === 0, pivot.pixel,
                {x: this.xLastMove, y: this.yLastMove}, {x: x, y: y});

            mat4.mul(additionalTransform, additionalTransform, pivot.toOrigin);
            mat4.mul(additionalTransform, pivot.fromOrigin, additionalTransform);

            const newTransform = mat4.create();
            pivot.group.getTransform(newTransform);
            mat4.mul(newTransform, additionalTransform, newTransform);
            pivot.group.setTransform(newTransform);

            // Update size with model normalization and main transformation
            const modelLower = vec3.create();
            pivot.bounds.getLower(modelLower);
            const modelUpper = vec3.create();
            pivot.bounds.getUpper(modelUpper);
            const newBounds = ModelManager.getInstance().getBounds(this.preview.requireModelNode());
            const newLower = vec3.create();
            newBounds.getLower(newLower);
            const newUpper = vec3.create();
            newBounds.getUpper(newUpper);
            const change = ModelPreviewModel.boundsChange(modelLower, modelUpper, newLower, newUpper);
            const previewedPiece = this.preview.requirePiece();
            previewedPiece.setX(previewedPiece.getX() + change.x);
            previewedPiece.setY(previewedPiece.getY() + change.y);
            previewedPiece.setElevation(previewedPiece.getElevation() + change.elevation);
            previewedPiece.setWidth(change.width);
            previewedPiece.setDepth(change.depth);
            previewedPiece.setHeight(change.height);
            pivot.bounds = newBounds;

            // Update matching piece of furniture transformations array
            previewedPiece.setModelTransformations(
                ModelPreviewModel.replaceTransformation(previewedPiece.getModelTransformations(), ModelPreviewModel.transformationName(groupName), newTransform));
        }
    }
}
