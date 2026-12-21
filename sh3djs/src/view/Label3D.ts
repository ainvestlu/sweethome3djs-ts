/*
 * Converted from Sweet Home 3D JS 7.5.2's Label3D.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * Label3D.js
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
 * Root of a label branch.
 * @author Emmanuel Puybaret
 */
class Label3D extends Object3DBranch {
    private static readonly dummy: { context: CanvasRenderingContext2D | null } = { context: null };

    private text: string | null = null;

    private style: TextStyle | null = null;

    private color: number | null = null;

    private baseLineTransform: DoubleMatrix.Matrix | null = null;

    private texture: (HTMLCanvasElement & { transparent?: boolean }) | null = null;

    /**
     * Creates the 3D object matching the given <code>label</code>.
     */
    public constructor(label: Label, home: Home | null, preferences: UserPreferences | null, waitForLoading: boolean) {
        super(label, home, preferences);

        this.setCapability(Group3D.ALLOW_CHILDREN_EXTEND);

        this.update();
    }

    /**
     * The 2D context that measures the text, created when a first label needs it.
     */
    private static getDummyContext(): CanvasRenderingContext2D {
        if (Label3D.dummy.context == null) {
            const context = document.createElement("canvas").getContext("2d");
            if (context == null) {
                throw new Error("The browser gives no 2D canvas context");
            }
            Label3D.dummy.context = context;
        }
        return Label3D.dummy.context;
    }

    /**
     * Returns <code>false</code>: the colour of a polyline or a label is shown as the user chose it (Task 6 of the plan "The 3D drawing on Three.js").
     */
    public override isToneMapped(): boolean {
        return false;
    }

    /**
     * Updates this branch from the label.
     */
    public update(): void {
        const label = this.getUserData() as Label;
        const pitch = label.getPitch();
        const style = label.getStyle();
        const level = label.getLevel();
        if (pitch != null && style != null && (level == null || level.isViewableAndVisible())) {
            const text = label.getText() ?? "";
            const color = label.getColor();
            const outlineColor = label.getOutlineColor();
            if (text !== this.text
                || !style.equals(this.style)
                || color !== this.color) {
                // If text, style and color changed, recompute label texture
                let fontStyle = "";
                if (style.isBold()) {
                    fontStyle = "bold ";
                }
                if (style.isItalic()) {
                    fontStyle += "italic ";
                }
                const fontName = style.getFontName() ?? "sans-serif";

                const fontSize = 50; // Size to get a similar outline as in Java
                let fontHeight = fontSize;
                if (["Times", "Serif", "Helvetica"].indexOf(fontName) === -1) {
                    fontHeight *= 1.18;
                }
                const fontScale = fontSize / style.getFontSize();
                const descent = 0.23 * fontHeight;
                const font = fontStyle + " " + fontSize + "px " + fontName;
                const dummyContext = Label3D.getDummyContext();
                dummyContext.font = font;

                const lines = text.replace(/\n*$/, "").split("\n");
                const lineWidths: number[] = new Array(lines.length);
                let textWidth = -Infinity;
                const baseLineShift = -descent + fontHeight * lines.length;
                for (let i = 0; i < lines.length; i++) {
                    lineWidths[i] = dummyContext.measureText(lines[i]).width;
                    if (style.isItalic()) {
                        lineWidths[i] += fontHeight * 0.154;
                    }
                    textWidth = Math.max(lineWidths[i], textWidth);
                }

                const textHeight = fontHeight * lines.length;
                const textRatio = Math.sqrt(textWidth / textHeight);
                let width: number;
                let height: number;
                let scale: number;
                // Ensure that text image size is between 256x256 and 512x512 pixels
                if (textRatio > 1) {
                    width = Math.ceil(Math.max(255 * textRatio, Math.min(textWidth, 511 * textRatio)));
                    scale = width / textWidth;
                    height = Math.ceil(scale * textHeight);
                } else {
                    height = Math.ceil(Math.max(255 * textRatio, Math.min(textHeight, 511 / textRatio)));
                    scale = height / textHeight;
                    width = Math.ceil(scale * textWidth);
                }
                if (width > 0 && height > 0) {
                    // Draw text in an image
                    const textureImage: HTMLCanvasElement & { transparent?: boolean } = document.createElement("canvas");
                    textureImage.width = Appearance3D.getNextHighestPowerOfTwo(width) / 2;
                    textureImage.height = Appearance3D.getNextHighestPowerOfTwo(height) / 2;
                    textureImage.transparent = true;
                    const context = textureImage.getContext("2d");
                    if (context == null) {
                        throw new Error("The browser gives no 2D canvas context");
                    }

                    context.scale(scale / width * textureImage.width, scale / height * textureImage.height);
                    context.translate(0, baseLineShift);
                    context.font = font;
                    if (color != null) {
                        context.fillStyle = "rgb(" + ((color >>> 16) & 0xFF) + "," + ((color >>> 8) & 0xFF) + "," + (color & 0xFF) + ")";
                    }
                    if (outlineColor != null) {
                        context.strokeStyle = "rgb(" + ((outlineColor >>> 16) & 0xFF) + "," + ((outlineColor >>> 8) & 0xFF) + "," + (outlineColor & 0xFF) + ")";
                    }
                    for (let i = lines.length - 1; i >= 0; i--) {
                        let translationX: number;
                        if (style.getAlignment() === TextStyle.Alignment.LEFT) {
                            translationX = 0;
                        } else if (style.getAlignment() === TextStyle.Alignment.RIGHT) {
                            translationX = textWidth - lineWidths[i];
                        } else { // CENTER
                            translationX = (textWidth - lineWidths[i]) / 2;
                        }
                        context.translate(translationX, 0);
                        context.fillText(lines[i], 0, 0);
                        if (outlineColor != null) {
                            // Fill then stroke to be able to view outline drawn in each character
                            context.strokeText(lines[i], 0, 0);
                        }
                        context.translate(-translationX, -fontHeight);
                    }

                    const scaleTransform = DoubleMatrix.scaling(textWidth / fontScale, 1, textHeight / fontScale);
                    // Move to the middle of base line
                    let baseLineTranslationX: number;
                    if (style.getAlignment() === TextStyle.Alignment.LEFT) {
                        baseLineTranslationX = textWidth / 2;
                    } else if (style.getAlignment() === TextStyle.Alignment.RIGHT) {
                        baseLineTranslationX = -textWidth / 2;
                    } else { // CENTER
                        baseLineTranslationX = 0;
                    }
                    this.baseLineTransform = DoubleMatrix.multiply(
                        DoubleMatrix.translation(baseLineTranslationX / fontScale, 0, (textHeight / 2 - baseLineShift) / fontScale), scaleTransform);
                    this.texture = textureImage;
                    this.text = text;
                    this.style = style;
                    this.color = color;
                } else {
                    this.clear();
                }
            }

            if (this.texture != null && this.baseLineTransform != null) {
                let transformGroup: TransformGroup3D;
                let selectionAppearance: Appearance3D;
                if (this.getChildren().length === 0) {
                    const group = new BranchGroup3D();
                    transformGroup = new TransformGroup3D();
                    // Allow the change of the transformation that sets label size, position and orientation
                    transformGroup.setCapability(TransformGroup3D.ALLOW_TRANSFORM_WRITE);
                    group.addChild(transformGroup);

                    const appearance = new Appearance3D();
                    this.updateAppearanceMaterial(appearance, Object3DBranch.DEFAULT_COLOR, Object3DBranch.DEFAULT_AMBIENT_COLOR, 0);
                    appearance.setCullFace(Appearance3D.CULL_NONE);
                    const shape = new Shape3D(
                        new IndexedTriangleArray3D(
                            [vec3.fromValues(-0.5, 0, -0.5),
                             vec3.fromValues(-0.5, 0, 0.5),
                             vec3.fromValues(0.5, 0, 0.5),
                             vec3.fromValues(0.5, 0, -0.5)],
                            [0, 1, 2, 0, 2, 3],
                            [vec2.fromValues(0, 0),
                             vec2.fromValues(1, 0),
                             vec2.fromValues(1, 1),
                             vec2.fromValues(0, 1)],
                            [3, 0, 1, 3, 1, 2],
                            [vec3.fromValues(0, 1, 0)],
                            [0, 0, 0, 0, 0, 0]), appearance);
                    transformGroup.addChild(shape);

                    const selectionCoordinates = [vec3.fromValues(-0.5, 0, -0.5), vec3.fromValues(0.5, 0, -0.5),
                                                  vec3.fromValues(0.5, 0, 0.5), vec3.fromValues(-0.5, 0, 0.5)];
                    const selectionGeometry = new IndexedLineArray3D(selectionCoordinates, [0, 1, 1, 2, 2, 3, 3, 0]);

                    selectionAppearance = this.getSelectionAppearance();
                    const selectionLinesShape = new Shape3D(selectionGeometry, selectionAppearance);
                    selectionLinesShape.setPickable(false);
                    transformGroup.addChild(selectionLinesShape);

                    this.addChild(group);
                } else {
                    transformGroup = (this.getChild(0) as Group3D).getChild(0) as TransformGroup3D;
                    selectionAppearance = (transformGroup.getChild(1) as Shape3D).getAppearance() as Appearance3D;
                }

                // Apply pitch rotation
                const pitchRotation = DoubleMatrix.multiply(DoubleMatrix.rotationX(pitch), this.baseLineTransform);
                // Apply rotation around vertical axis
                const rotationY = DoubleMatrix.multiply(DoubleMatrix.rotationY(-label.getAngle()), pitchRotation);
                const transform = DoubleMatrix.multiply(DoubleMatrix.translation(label.getX(),
                    Math.fround(label.getGroundElevation() + (pitch === 0 && label.getElevation() < Math.fround(0.1) ? Math.fround(0.1) : 0)), label.getY()), rotationY);
                transformGroup.setTransform(transform);
                ((transformGroup.getChild(0) as Shape3D).getAppearance() as Appearance3D).setTextureImage(this.texture);

                const userPreferences = this.getUserPreferences();
                const home = this.getHome();
                selectionAppearance.setVisible(userPreferences != null
                    && userPreferences.isEditingIn3DViewEnabled()
                    && home != null
                    && home.isItemSelected(label));
            }
        } else {
            this.clear();
        }
    }

    /**
     * Removes children and clear fields.
     */
    private clear(): void {
        this.removeAllChildren();
        this.text = null;
        this.style = null;
        this.color = null;
        this.texture = null;
        this.baseLineTransform = null;
    }
}
