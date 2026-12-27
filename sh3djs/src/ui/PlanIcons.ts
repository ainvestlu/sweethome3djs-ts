/*
 * Converted from Sweet Home 3D JS 7.5.2's PlanComponent.js on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * PlanComponent.js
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
 * A proxy for the furniture icon seen from top.
 */
class PlanTopViewIcon {
    private image: HTMLImageElement;

    public constructor(image: HTMLImageElement) {
        this.image = image;
    }

    public getIconWidth(): number {
        return this.image.naturalWidth;
    }

    public getIconHeight(): number {
        return this.image.naturalHeight;
    }

    public paintIcon(g: Graphics2D, x: number, y: number): void {
        g.drawImage(this.image, x, y);
    }

    public isWaitIcon(): boolean {
        return this.image === TextureManager.getInstance().getWaitImage();
    }

    public isErrorIcon(): boolean {
        return this.image === TextureManager.getInstance().getErrorImage();
    }

    protected setIcon(image: HTMLImageElement): void {
        this.image = image;
    }
}

/**
 * The icon of a piece of furniture whose picture in the plan is given with it.
 */
class PlanPictureIcon extends PlanTopViewIcon {
    /**
     * Creates a plan icon proxy for a piece of furniture.
     * @param planIcon  the content of the picture
     * @param pictureRead  called when the picture is read or can't be
     */
    public constructor(planIcon: URLContent, pictureRead: () => void) {
        super(TextureManager.getInstance().getWaitImage());
        TextureManager.getInstance().loadTexture(planIcon, false, {
            textureUpdated: (textureImage: TextureManager.TextureImage): void => {
                this.setIcon(textureImage);
                pictureRead();
            },
            textureError: (): void => {
                this.setIcon(TextureManager.getInstance().getErrorImage());
                pictureRead();
            }
        });
    }
}

/**
 * The icon of a piece of furniture drawn from its 3D model, seen from top.
 */
class PlanModelIcon extends PlanTopViewIcon {
    /** The canvases the icons are drawn in, by their size in pixels. */
    private static readonly canvases3D: { [iconSize: number]: HTMLCanvas3D } = {};
    private static readonly DEFAULT_SIZE: number = 128;
    /** How long an icon waits for the textures of its model. */
    private static readonly TEXTURES_TIMEOUT_MS: number = 5000;

    /**
     * Creates a top view icon proxy for a <code>piece</code> of furniture.
     * @param piece an object containing a 3D content
     * @param object3dFactory a factory with a <code>createObject3D(home, item, waitForLoading)</code> method
     * @param iconDrawn  called when the icon is drawn or can't be; if <code>null</code>, the model is read and drawn at once
     * @param iconSize the size in pixels of the generated icon
     */
    public constructor(piece: HomePieceOfFurniture, object3dFactory: Object3DBranchFactory, iconDrawn: (() => void) | null, iconSize: number) {
        super(TextureManager.getInstance().getWaitImage());
        ModelManager.getInstance().loadModel(PlanModelIcon.modelOf(piece), iconDrawn == null, {
            modelUpdated: (): void => {
                const normalizedPiece = piece.clone();
                if (normalizedPiece.isResizable()
                        && piece.getRoll() === 0) {
                    normalizedPiece.setModelMirrored(false);
                }
                const size: [number, number, number] =
                    [normalizedPiece.getWidthInPlan(), normalizedPiece.getHeightInPlan(), normalizedPiece.getDepthInPlan()];
                normalizedPiece.setX(0);
                normalizedPiece.setY(0);
                normalizedPiece.setElevation(-size[1] / 2);
                normalizedPiece.setLevel(null);
                normalizedPiece.setAngle(0);
                if (iconDrawn != null) {
                    setTimeout(() => {
                        object3dFactory.createObject3D(null, normalizedPiece, (pieceNode: Node3D) => {
                            PlanModelIcon.drawWhenLoaded(PlanModelIcon.createModel(pieceNode, size), iconSize, (icon) => {
                                this.setIcon(icon);
                                iconDrawn();
                            });
                        });
                    }, 0);
                } else {
                    this.setIcon(PlanModelIcon.drawNow(PlanModelIcon.createModel(object3dFactory.createObject3D(null, normalizedPiece, true), size), iconSize));
                }
            },
            modelError: (): void => {
                // In case of problem use a default red box
                this.setIcon(TextureManager.getInstance().getErrorImage());
                if (iconDrawn != null) {
                    iconDrawn();
                }
            }
        });
    }

    private static modelOf(piece: HomePieceOfFurniture): URLContent {
        const model = piece.getModel();
        if (!(model instanceof URLContent)) {
            throw new TypeError("A piece without a model has no icon seen from top");
        }
        return model;
    }

    /**
     * Returns the canvas an icon of the given size is drawn in, with its lights.
     */
    private static getCanvas3D(iconSize: number): HTMLCanvas3D {
        let canvas3D = PlanModelIcon.canvases3D[iconSize];
        if (canvas3D === undefined) {
            const canvas = document.createElement("canvas");
            canvas.width = iconSize;
            canvas.height = iconSize;
            canvas.style.backgroundColor = "rgba(0, 0, 0, 0)";
            canvas3D = new HTMLCanvas3D(canvas);
            const rotation = mat4.create();
            mat4.fromXRotation(rotation, -Math.PI / 2);
            canvas3D.setViewPlatformTransform(rotation);
            canvas3D.setProjectionPolicy(HTMLCanvas3D.PARALLEL_PROJECTION);
            canvas3D.setFrontClipDistance(-1.1);
            canvas3D.setBackClipDistance(1.1);
            const sceneRoot = new BranchGroup3D();
            sceneRoot.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);
            sceneRoot.addChild(new DirectionalLight3D(vec3.fromValues(0.6, 0.6, 0.6), vec3.fromValues(1.5, -0.8, -1)));
            sceneRoot.addChild(new DirectionalLight3D(vec3.fromValues(0.6, 0.6, 0.6), vec3.fromValues(-1.5, -0.8, -1)));
            sceneRoot.addChild(new DirectionalLight3D(vec3.fromValues(0.6, 0.6, 0.6), vec3.fromValues(0, -0.8, 1)));
            sceneRoot.addChild(new AmbientLight3D(vec3.fromValues(0.2, 0.2, 0.2)));
            canvas3D.setScene(sceneRoot);
            PlanModelIcon.canvases3D[iconSize] = canvas3D;
        }

        if (iconSize !== PlanModelIcon.DEFAULT_SIZE) {
            // Keep only canvas for 128 (default) size and the requested icon size
            for (const key of Object.keys(PlanModelIcon.canvases3D)) {
                const size = Number(key);
                if (size !== PlanModelIcon.DEFAULT_SIZE && size !== iconSize) {
                    PlanModelIcon.canvases3D[size].clear();
                    delete PlanModelIcon.canvases3D[size];
                }
            }
        }
        return canvas3D;
    }

    /** Returns the branch that holds a piece scaled to fill the icon. */
    private static createModel(pieceNode: Node3D, size: [number, number, number]): BranchGroup3D {
        const scaleTransform = mat4.create();
        mat4.scale(scaleTransform, scaleTransform, vec3.fromValues(2 / size[0], 2 / size[1], 2 / size[2]));
        const modelTransformGroup = new TransformGroup3D();
        modelTransformGroup.setTransform(scaleTransform);
        const parent = pieceNode.getParent();
        if (parent instanceof Group3D) {
            parent.removeChild(pieceNode);
        }
        modelTransformGroup.addChild(pieceNode);
        const model = new BranchGroup3D();
        model.addChild(modelTransformGroup);
        return model;
    }

    private static sceneRootOf(canvas3D: HTMLCanvas3D): Group3D {
        const sceneRoot = canvas3D.getScene();
        if (!(sceneRoot instanceof Group3D)) {
            throw new TypeError("The canvas of the icons has no scene");
        }
        return sceneRoot;
    }

    /** Draws <code>model</code> and returns its icon. */
    private static drawNow(model: BranchGroup3D, iconSize: number): HTMLImageElement {
        const canvas3D = PlanModelIcon.getCanvas3D(iconSize);
        const sceneRoot = PlanModelIcon.sceneRootOf(canvas3D);
        sceneRoot.addChild(model);
        const icon = canvas3D.getImage();
        sceneRoot.removeChild(model);
        return icon;
    }

    /** Draws <code>model</code> once its textures are read, after 5 seconds at most, and gives its icon to <code>iconObserver</code>. */
    private static drawWhenLoaded(model: BranchGroup3D, iconSize: number, iconObserver: (icon: HTMLImageElement) => void): void {
        const sceneRoot = PlanModelIcon.sceneRootOf(PlanModelIcon.getCanvas3D(iconSize));
        const observingStart = Date.now();
        const iconGeneration = (): void => {
            sceneRoot.addChild(model);
            const canvas3D = PlanModelIcon.canvases3D[iconSize];
            const loadingCompleted = canvas3D.isLoadingCompleted();
            if (loadingCompleted || (Date.now() - observingStart) > PlanModelIcon.TEXTURES_TIMEOUT_MS) {
                canvas3D.getImage(iconObserver);
            }
            sceneRoot.removeChild(model);
            if (!loadingCompleted) {
                setTimeout(iconGeneration, 0);
            }
        };
        iconGeneration();
    }

    /**
     * Returns the width, the depth and the height in the plan of a piece turned around a horizontal axis.
     */
    public static computePieceOfFurnitureSizeInPlan(piece: HomePieceOfFurniture, object3dFactory: Object3DBranchFactory): number[] {
        const horizontalRotation = mat4.create();
        if (piece.getPitch() !== 0) {
            mat4.fromXRotation(horizontalRotation, -piece.getPitch());
        }
        if (piece.getRoll() !== 0) {
            const rollRotation = mat4.create();
            mat4.fromZRotation(rollRotation, -piece.getRoll());
            mat4.mul(horizontalRotation, horizontalRotation, rollRotation);
        }
        // Compute bounds of a piece centered at the origin and rotated around the target horizontal angle
        const centeredPiece = piece.clone();
        centeredPiece.setX(0);
        centeredPiece.setY(0);
        centeredPiece.setElevation(-centeredPiece.getHeight() / 2);
        centeredPiece.setLevel(null);
        centeredPiece.setAngle(0);
        centeredPiece.setRoll(0);
        centeredPiece.setPitch(0);
        centeredPiece.setWidthInPlan(centeredPiece.getWidth());
        centeredPiece.setDepthInPlan(centeredPiece.getDepth());
        centeredPiece.setHeightInPlan(centeredPiece.getHeight());
        const bounds = ModelManager.getInstance().getBounds(object3dFactory.createObject3D(null, centeredPiece, true), horizontalRotation);
        const lower = vec3.create();
        bounds.getLower(lower);
        const upper = vec3.create();
        bounds.getUpper(upper);
        return [Math.max(0.001, (upper[0] - lower[0])),
            Math.max(0.001, (upper[2] - lower[2])),
            Math.max(0.001, (upper[1] - lower[1]))];
    }
}

/**
 * A map key used to compare furniture with the same top view icon.
 */
class PlanTopViewIconKey {
    private readonly piece: HomePieceOfFurniture;

    /** @param piece  a copy of the piece, as it is when its icon is drawn */
    public constructor(piece: HomePieceOfFurniture) {
        this.piece = piece;
    }

    /**
     * Tells whether <code>obj</code> is the key of the same icon: it tests all furniture data that could make change the plan icon
     * (see <code>HomePieceOfFurniture3D</code> and <code>PlanComponent#addModelListeners</code> for changes conditions).
     */
    public equals(obj: unknown): boolean {
        if (!(obj instanceof PlanTopViewIconKey)) {
            return false;
        }
        const piece1 = this.piece;
        const piece2 = obj.piece;
        const planIcon = piece1.getPlanIcon();
        return PlanTopViewIconKey.sameContent(planIcon != null ? planIcon : piece1.getModel(), planIcon != null ? piece2.getPlanIcon() : piece2.getModel())
            && piece1.getColor() === piece2.getColor()
            && PlanTopViewIconKey.same(piece1.getTexture(), piece2.getTexture())
            && (!piece1.isHorizontallyRotated() && !piece2.isHorizontallyRotated() && piece1.getTexture() == null && piece2.getTexture() == null
                || piece1.getWidthInPlan() === piece2.getWidthInPlan()
                    && piece1.getDepthInPlan() === piece2.getDepthInPlan()
                    && piece1.getHeightInPlan() === piece2.getHeightInPlan())
            && (piece1.getRoll() === 0 && piece2.getRoll() === 0
                || piece1.isModelMirrored() === piece2.isModelMirrored())
            && (planIcon != null || PlanTopViewIconKey.sameModelAspect(piece1, piece2));
    }

    private static sameModelAspect(piece1: HomePieceOfFurniture, piece2: HomePieceOfFurniture): boolean {
        return PlanTopViewIconKey.sameRotation(piece1.getModelRotation(), piece2.getModelRotation())
            && piece1.isModelCenteredAtOrigin() === piece2.isModelCenteredAtOrigin()
            && piece1.isBackFaceShown() === piece2.isBackFaceShown()
            && piece1.getPitch() === piece2.getPitch()
            && piece1.getRoll() === piece2.getRoll()
            && PlanTopViewIconKey.sameItems(piece1.getModelTransformations(), piece2.getModelTransformations())
            && PlanTopViewIconKey.sameItems(piece1.getModelMaterials(), piece2.getModelMaterials())
            && piece1.getShininess() === piece2.getShininess();
    }

    private static sameRotation(matrix1: number[][], matrix2: number[][]): boolean {
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (matrix1[i][j] !== matrix2[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    private static sameContent(content1: Content | null, content2: Content | null): boolean {
        return content1 === content2
            || content1 instanceof URLContent && content1.equals(content2);
    }

    private static same(object1: PlanTopViewIconKey.Comparable | null, object2: PlanTopViewIconKey.Comparable | null): boolean {
        return object1 === object2
            || object1 != null && object1.equals(object2);
    }

    private static sameItems(array1: (PlanTopViewIconKey.Comparable | null)[] | null, array2: (PlanTopViewIconKey.Comparable | null)[] | null): boolean {
        return array1 === array2
            || array1 != null && array2 != null
                && array1.length === array2.length
                && array1.every((item, index) => PlanTopViewIconKey.same(item, array2[index]));
    }
}

namespace PlanTopViewIconKey {
    export interface Comparable {
        equals(object: unknown): boolean;
    }
}

/**
 * The top view icons already drawn, shared by the pieces that look the same from top.
 */
class PlanTopViewIcons {
    private readonly keys: Map<HomePieceOfFurniture, PlanTopViewIconKey> = new Map<HomePieceOfFurniture, PlanTopViewIconKey>();
    private readonly icons: { key: PlanTopViewIconKey; icon: PlanTopViewIcon }[] = [];

    /**
     * Returns the icon of a piece.
     * @param waitIconAccepted  whether the icon may still be being drawn, when an equal piece asked for it first
     * @param createIcon  makes the icon when there's none
     */
    public getIcon(piece: HomePieceOfFurniture, waitIconAccepted: boolean, createIcon: () => PlanTopViewIcon): PlanTopViewIcon {
        const knownKey = this.keys.get(piece);
        const key = knownKey !== undefined ? knownKey : new PlanTopViewIconKey(piece.clone());
        const entry = this.icons.filter((candidate) => candidate.key.equals(key))[0];
        if (entry === undefined) {
            const icon = createIcon();
            this.icons.push({key: key, icon: icon});
            this.keys.set(piece, key);
            return icon;
        }
        if (knownKey === undefined) {
            if (entry.icon.isWaitIcon() && !waitIconAccepted) {
                entry.icon = createIcon();
            }
            this.keys.set(piece, entry.key);
        }
        return entry.icon;
    }

    /** Forgets a piece, and its icon when no other piece has it. */
    public remove(piece: HomePieceOfFurniture): void {
        const key = this.keys.get(piece);
        if (key === undefined) {
            return;
        }
        this.keys.delete(piece);
        let used = false;
        this.keys.forEach((otherKey) => {
            used = used || otherKey.equals(key);
        });
        if (!used) {
            for (let i = this.icons.length - 1; i >= 0; i--) {
                if (this.icons[i].key.equals(key)) {
                    this.icons.splice(i, 1);
                }
            }
        }
    }
}
