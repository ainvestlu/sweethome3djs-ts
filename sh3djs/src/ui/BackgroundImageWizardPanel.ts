/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createBackgroundImageWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The steps of the wizard of the plan's background image: the image, its scale and its origin.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class BackgroundImageWizardPanel extends JSComponent implements View {
    private static readonly LARGE_IMAGE_PIXEL_COUNT_THRESHOLD = 10000000;
    private static readonly LARGE_IMAGE_MAX_PIXEL_COUNT = 8000000;
    private static readonly TOUCHABLE_AREA_RADIUS = 10;

    private readonly controller: BackgroundImageWizardController;
    private readonly form: FormControls;
    private readonly choice: WizardImage;
    private readonly scaleCanvas: WizardCanvas;
    private readonly originCanvas: WizardCanvas;

    /** @param backgroundImage the image to modify, or null for a new one */
    public constructor(backgroundImage: BackgroundImage | null, preferences: UserPreferences, controller: BackgroundImageWizardController) {
        super(preferences, Templates.named("background-image-wizard-steps-template"));
        this.controller = controller;
        this.form = new FormControls(this, controller, "BackgroundImageWizardStepsPanel");
        const lineBreaks = this.findElements("[data-one-line] br");
        for (let i = 0; i < lineBreaks.length; i++) {
            Dom.parentOf(lineBreaks[i]).replaceChild(document.createTextNode(" "), lineBreaks[i]);
        }
        this.getHTMLElement().classList.add("background-image-wizard");
        this.choice = new WizardImage(this, {
            form: this.form,
            button: "[choiceStep] [selectImage]",
            label: "[choiceStep] [description]",
            dropArea: "[choiceStep] [preview]",
            reduction: (width, height): number | null => width * height < BackgroundImageWizardPanel.LARGE_IMAGE_PIXEL_COUNT_THRESHOLD
                ? null : Math.sqrt(BackgroundImageWizardPanel.LARGE_IMAGE_MAX_PIXEL_COUNT / (width * height)),
            chosen: (image): void => this.imageChosen(image),
            refused: (): void => controller.setImage(null),
        });
        this.scaleCanvas = new WizardCanvas(this, this.form, "[scaleStep]", (graphics, scale): void => this.drawScale(graphics, scale));
        this.originCanvas = new WizardCanvas(this, this.form, "[originStep]", (graphics, scale): void => this.drawOrigin(graphics, scale));
        this.initScaleStep();
        this.initOriginStep();
        this.form.onChange("STEP", (): void => this.showStep());
        this.form.onChange("IMAGE", (): void => this.showImage());
        this.choice.showTexts(backgroundImage != null);
        this.showImage();
        if (backgroundImage != null) {
            // once the controller, which is making this view, can be changed
            setTimeout((): void => {
                controller.setImage(backgroundImage.getImage());
                this.locate(backgroundImage);
            });
        }
    }

    public dispose(): void {
        this.choice.dispose();
        this.form.dispose();
        super.dispose();
    }

    private initScaleStep(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        this.form.unitLabel("scale-distance-label", "scaleDistanceLabel.text");
        this.form.length("scale-distance-input", { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() },
            { property: "SCALE_DISTANCE", get: (): number | null => controller.getScaleDistance(), set: (distance): void => controller.setScaleDistance(distance) });
        this.form.onChange("SCALE_DISTANCE_POINTS", (): void => this.scaleCanvas.repaint());

        /** The end of the line under the pointer (0 or 1), and whether it's being moved. */
        let end: number | null = null;
        let moving = false;
        const moved = (at: WizardCanvas.Position): void => {
            if (moving && end != null) {
                this.moveEnd(end, at);
            } else {
                end = this.endAt(at);
                this.scaleCanvas.setCursor(end == null ? "default" : "crosshair");
            }
        };
        this.scaleCanvas.listen(this, {
            pressed: (at): void => {
                moved(at);
                moving = end != null;
            },
            moved,
            released: (): void => {
                moving = false;
            },
        });
    }

    /** Returns which end of the line that gives the scale is at the given place, or null. */
    private endAt(at: WizardCanvas.Position): number | null {
        const near = (point: number[]): boolean => Math.abs(point[0] * at.scale - at.x) <= BackgroundImageWizardPanel.TOUCHABLE_AREA_RADIUS
            && Math.abs(point[1] * at.scale - at.y) <= BackgroundImageWizardPanel.TOUCHABLE_AREA_RADIUS;
        const points = this.controller.getScaleDistancePoints();
        if (near(points[0])) {
            return 0;
        }
        return near(points[1]) ? 1 : null;
    }

    private moveEnd(end: number, at: WizardCanvas.Position): void {
        const points = this.controller.getScaleDistancePoints();
        const fixed = points[1 - end];
        let x = at.x / at.scale;
        let y = at.y / at.scale;
        // the ends stay apart
        if (Point2D.distanceSq(fixed[0] * at.scale, fixed[1] * at.scale, at.x, at.y) < 4) {
            return;
        }
        if (at.straight) {
            const angle = Math.abs(Math.atan2(fixed[1] - y, x - fixed[0]));
            if (angle > Math.PI / 4 && angle <= 3 * Math.PI / 4) {
                x = fixed[0];
            } else {
                y = fixed[1];
            }
        }
        points[end] = [x, y];
        this.controller.setScaleDistancePoints(points[0][0], points[0][1], points[1][0], points[1][1]);
    }

    private drawScale(graphics: Graphics2D, scale: number): void {
        const [start, end] = this.controller.getScaleDistancePoints();
        graphics.scale(scale, scale);
        graphics.setStroke(new BasicStroke(5 / scale, BasicStroke.CAP_BUTT, BasicStroke.JOIN_BEVEL));
        graphics.draw(new Line2D.Float(start[0], start[1], end[0], end[1]));
        graphics.setStroke(new BasicStroke(1 / scale, BasicStroke.CAP_BUTT, BasicStroke.JOIN_BEVEL));
        const angle = Math.atan2(end[1] - start[1], end[0] - start[0]);
        const transform = graphics.getTransform();
        for (const point of [start, end]) {
            graphics.translate(point[0], point[1]);
            graphics.rotate(angle);
            graphics.draw(new Line2D.Double(0, 5 / scale, 0, -5 / scale));
            graphics.setTransform(transform);
        }
    }

    private initOriginStep(): void {
        const controller = this.controller;
        const maximum = this.preferences.getLengthUnit().getMaximumLength();
        this.form.unitLabel("x-origin-label", "xOriginLabel.text");
        this.form.unitLabel("y-origin-label", "yOriginLabel.text");
        this.form.length("x-origin-input", { minimum: -maximum, maximum },
            { property: "X_ORIGIN", get: (): number => controller.getXOrigin(), set: FormControls.filled((x): void => controller.setOrigin(x, controller.getYOrigin())) });
        this.form.length("y-origin-input", { minimum: -maximum, maximum },
            { property: "Y_ORIGIN", get: (): number => controller.getYOrigin(), set: FormControls.filled((y): void => controller.setOrigin(controller.getXOrigin(), y)) });
        this.form.onChange(["X_ORIGIN", "Y_ORIGIN"], (): void => this.originCanvas.repaint());

        let moving = false;
        const moved = (at: WizardCanvas.Position): void => {
            const imageScale = this.imageScale();
            if (moving && imageScale != null) {
                const scale = at.scale / imageScale;
                controller.setOrigin(Math.round(at.x / scale * 10) / 10, Math.round(at.y / scale * 10) / 10);
            }
        };
        this.originCanvas.listen(this, {
            pressed: (at): void => {
                moving = true;
                this.originCanvas.setCursor("crosshair");
                moved(at);
            },
            moved,
            released: (): void => {
                moving = false;
                this.originCanvas.setCursor("default");
            },
        });
    }

    /** Returns the size of a pixel of the image, or null when the length of the line isn't known yet. */
    private imageScale(): number | null {
        const distance = this.controller.getScaleDistance();
        const [start, end] = this.controller.getScaleDistancePoints();
        return distance == null ? null : BackgroundImage.getScale(distance, start[0], start[1], end[0], end[1]);
    }

    private drawOrigin(graphics: Graphics2D, canvasScale: number): void {
        const imageScale = this.imageScale();
        if (imageScale == null) {
            return;
        }
        const scale = canvasScale / imageScale;
        graphics.scale(scale, scale);
        graphics.translate(this.controller.getXOrigin(), this.controller.getYOrigin());
        const radius = 4 / scale;
        graphics.fill(new Ellipse2D.Float(-radius, -radius, radius * 2, radius * 2));
        graphics.setStroke(new BasicStroke(1 / scale, BasicStroke.CAP_BUTT, BasicStroke.JOIN_BEVEL));
        graphics.draw(new Line2D.Double(8 / scale, 0, -8 / scale, 0));
        graphics.draw(new Line2D.Double(0, 8 / scale, 0, -8 / scale));
    }

    /** Gives the wizard the image the user chose, with the scale and the origin of the image of another level when they suit it. */
    private imageChosen(image: WizardImage.Chosen): void {
        const controller = this.controller;
        controller.setImage(image.content);
        const reference = controller.getReferenceBackgroundImage();
        if (reference != null && reference.getScaleDistanceXStart() < image.width && reference.getScaleDistanceXEnd() < image.width
            && reference.getScaleDistanceYStart() < image.height && reference.getScaleDistanceYEnd() < image.height) {
            this.locate(reference);
        } else {
            controller.setScaleDistance(null);
            controller.setScaleDistancePoints(image.width * 0.1, image.height / 2, image.width * 0.9, image.height / 2);
            controller.setOrigin(0, 0);
        }
    }

    private locate(backgroundImage: BackgroundImage): void {
        this.controller.setScaleDistance(backgroundImage.getScaleDistance());
        this.controller.setScaleDistancePoints(backgroundImage.getScaleDistanceXStart(), backgroundImage.getScaleDistanceYStart(),
            backgroundImage.getScaleDistanceXEnd(), backgroundImage.getScaleDistanceYEnd());
        this.controller.setOrigin(backgroundImage.getXOrigin(), backgroundImage.getYOrigin());
    }

    private showImage(): void {
        const preview = this.form.image("[choiceStep] [preview] img");
        preview.removeAttribute("src");
        preview.width = 0;
        const image = this.controller.getImage();
        if (image instanceof URLContent) {
            TextureManager.getInstance().loadTexture(image, {
                textureUpdated: (loaded): void => {
                    if (this.controller.getImage() === image) {
                        preview.src = loaded.src;
                        preview.width = loaded.width;
                        this.scaleCanvas.setImage(loaded);
                        this.originCanvas.setImage(loaded);
                    }
                },
                textureError: (): void => {
                    if (this.controller.getImage() === image) {
                        this.choice.refuse();
                    }
                },
            });
        }
    }

    private showStep(): void {
        const step = this.controller.getStep();
        const panels: [string, BackgroundImageWizardController.Step][] = [["[choiceStep]", BackgroundImageWizardController.Step.CHOICE],
            ["[scaleStep]", BackgroundImageWizardController.Step.SCALE], ["[originStep]", BackgroundImageWizardController.Step.ORIGIN]];
        for (const [panel, shown] of panels) {
            this.form.find(panel).style.display = shown === step ? "flex" : "none";
        }
        this.originCanvas.repaint();
    }
}
