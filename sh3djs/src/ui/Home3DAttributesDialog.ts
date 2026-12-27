/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createHome3DAttributesView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the 3D view: the ground, the sky, the light and how transparent the walls are.
 * @author Renaud Pawlak
 */
class Home3DAttributesDialog extends JSDialog implements DialogView {
    private static readonly PAINTS: readonly FormControls.Choice<Home3DAttributesController.EnvironmentPaint>[] = [
        { value: "COLORED", chosen: Home3DAttributesController.EnvironmentPaint.COLORED },
        { value: "TEXTURED", chosen: Home3DAttributesController.EnvironmentPaint.TEXTURED }];

    private readonly form: FormControls;
    private readonly controller: Home3DAttributesController;

    public constructor(preferences: UserPreferences, controller: Home3DAttributesController) {
        super(preferences, "@{Home3DAttributesPanel.home3DAttributes.title}", Templates.named("home-3Dattributes-dialog-template"), {
            size: "small",
            applier: (): void => controller.modify3DAttributes(),
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "Home3DAttributesPanel");
        this.initGroundPanel();
        this.initSkyPanel();
        this.initRenderingPanel();
    }

    private initGroundPanel(): void {
        const controller = this.controller;
        this.form.colorButton("ground-color-button", "groundColorDialog.title", { property: "GROUND_COLOR", get: (): number => controller.getGroundColor(), set: FormControls.filled((color): void => {
            controller.setGroundPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
            controller.setGroundColor(color);
        }) });
        this.form.child("ground-texture-component", controller.getGroundTextureController().getView(), TextureChoiceComponent);
        this.form.radioButtons("ground-color-and-texture-choice", Home3DAttributesDialog.PAINTS,
            { property: "GROUND_PAINT", get: (): Home3DAttributesController.EnvironmentPaint | null => controller.getGroundPaint(), set: (paint): void => controller.setGroundPaint(paint) });
        this.form.checkBox("background-image-visible-on-ground-3D-checkbox", { property: "BACKGROUND_IMAGE_VISIBLE_ON_GROUND_3D",
            get: (): boolean => controller.isBackgroundImageVisibleOnGround3D(), set: (visible): void => controller.setBackgroundImageVisibleOnGround3D(visible === true) });
    }

    private initSkyPanel(): void {
        const controller = this.controller;
        this.form.colorButton("sky-color-button", "skyColorDialog.title", { property: "SKY_COLOR", get: (): number => controller.getSkyColor(), set: FormControls.filled((color): void => {
            controller.setSkyPaint(Home3DAttributesController.EnvironmentPaint.COLORED);
            controller.setSkyColor(color);
        }) });
        this.form.child("sky-texture-component", controller.getSkyTextureController().getView(), TextureChoiceComponent);
        this.form.radioButtons("sky-color-and-texture-choice", Home3DAttributesDialog.PAINTS,
            { property: "SKY_PAINT", get: (): Home3DAttributesController.EnvironmentPaint | null => controller.getSkyPaint(), set: (paint): void => controller.setSkyPaint(paint) });
    }

    private initRenderingPanel(): void {
        const controller = this.controller;
        for (const list of [this.form.find("#home-3Dattributes-brightness-list"), this.form.find("#home-3Dattributes-walls-transparency-list")]) {
            for (let mark = 0; mark <= 255; mark += 17) {
                list.appendChild(JSComponent.createOptionElement(String(mark), ""));
            }
        }
        this.initSlider("brightness-slider", "LIGHT_COLOR", (): number => controller.getLightColor() & 0xFF,
            (brightness): void => controller.setLightColor((brightness << 16) | (brightness << 8) | brightness));
        this.initSlider("walls-transparency-slider", "WALLS_ALPHA", (): number => controller.getWallsAlpha() * 255, (alpha): void => controller.setWallsAlpha(alpha / 255));
    }

    private initSlider(name: string, property: string, get: () => number, set: (value: number) => void): void {
        const slider = this.form.input(name);
        const show = (): void => {
            slider.value = String(get());
        };
        show();
        this.registerEventListener(slider, "input", (): void => set(Number(slider.value)));
        this.form.onChange(property, show);
    }
}
