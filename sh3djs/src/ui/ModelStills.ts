/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createImportedFurnitureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The front, side and top views of the model of the import furniture wizard, drawn one after the other by one preview.
 */
class ModelStills {
    private static readonly SIZE = 128;

    private readonly images: readonly HTMLImageElement[];
    private preview: ModelPreviewComponent | null = null;
    private model: URLContent | null = null;
    /** Counts the drawings asked for: the pictures of an old one are forgotten. */
    private drawings = 0;

    /** @param images the images that show the front, the side and the top of the model */
    public constructor(images: readonly HTMLImageElement[]) {
        this.images = images;
    }

    /** Draws the three views of <code>shape</code>. */
    public draw(shape: ModelStills.Shape): void {
        const preview = this.preview == null ? this.createPreview() : this.preview;
        this.preview = preview;
        if (this.model === shape.model) {
            preview.setModelFlags(shape.flags);
            preview.setModelRotationAndSize(shape.rotation, shape.width, shape.depth, shape.height);
        } else {
            preview.setModel(shape.model, shape.flags, shape.rotation, shape.width, shape.depth, shape.height);
            this.model = shape.model;
        }
        this.drawView(preview, 0, ++this.drawings);
    }

    /** Forgets the model it shows: the next drawing loads it again. */
    public forget(): void {
        this.model = null;
    }

    public dispose(): void {
        this.drawings++;
        if (this.preview != null) {
            ModelStills.release(this.preview);
        }
    }

    /** Disposes <code>preview</code> and gives its WebGL context back at once: a browser has few. */
    public static release(preview: ModelPreviewComponent): void {
        preview.dispose();
        const gl = preview.getHTMLElement().getContext("webgl2");
        const loseContext = gl == null || gl.isContextLost() ? null : gl.getExtension("WEBGL_lose_context");
        if (loseContext != null) {
            loseContext.loseContext();
        }
    }

    private createPreview(): ModelPreviewComponent {
        const canvas = document.createElement("canvas");
        canvas.width = ModelStills.SIZE;
        canvas.height = ModelStills.SIZE;
        canvas.style.backgroundColor = "rgb(229, 229, 229)";
        const preview = new ModelPreviewComponent(canvas, false, false);
        preview.setParallelProjection(true);
        return preview;
    }

    private drawView(preview: ModelPreviewComponent, index: number, drawing: number): void {
        // the side shown is the left one in the United States, the right one elsewhere
        const sideYaw = Locales.getDefault() === "en_US" ? -Math.PI / 2 : Math.PI / 2;
        preview.setViewYaw(index === 1 ? sideYaw : 0);
        preview.setViewPitch(index === 2 ? -Math.PI / 2 : 0);
        preview.getSnapshot((picture): void => {
            if (drawing === this.drawings) {
                this.images[index].src = picture;
                if (index + 1 < this.images.length) {
                    this.drawView(preview, index + 1, drawing);
                }
            }
        });
    }
}

namespace ModelStills {
    /** A model as it's shown. */
    export interface Shape {
        readonly model: URLContent;
        readonly flags: number;
        readonly rotation: number[][];
        readonly width: number;
        readonly depth: number;
        readonly height: number;
    }
}
