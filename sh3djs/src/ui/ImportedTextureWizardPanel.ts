/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createImportedTextureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The steps of the wizard that imports a texture in the catalogue: its image, then its name, its category, its creator and its size.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class ImportedTextureWizardPanel extends JSComponent implements View {
    private static readonly LARGE_IMAGE_PIXEL_COUNT_THRESHOLD = 640 * 640;
    private static readonly IMAGE_PREFERRED_MAX_SIZE = 512;
    /** The length of the wall or the floor the texture is shown on, in centimeters. */
    private static readonly PREVIEW_LENGTH = 250;

    private readonly controller: ImportedTextureWizardController;
    private readonly form: FormControls;
    private readonly choice: WizardImage;

    /** @param texture the texture to modify, or null for a new one */
    public constructor(texture: CatalogTexture | null, preferences: UserPreferences, controller: ImportedTextureWizardController) {
        super(preferences, Templates.named("imported-texture-wizard-steps-template"));
        this.controller = controller;
        this.form = new FormControls(this, controller, "ImportedTextureWizardStepsPanel");
        this.getHTMLElement().classList.add("imported-texture-wizard");
        this.choice = new WizardImage(this, {
            form: this.form,
            button: "button[changeImage]",
            label: "[imageStep] [description]",
            dropArea: "[imageStep] [preview]",
            reduction: ImportedTextureWizardPanel.reduction,
            chosen: (image): void => this.imageChosen(image),
            refused: (): void => controller.setImage(null),
        });
        this.choice.showTexts(texture != null);
        this.initImageSearch();
        this.initPreview();
        this.initAttributes();
        this.form.onChange("STEP", (): void => this.showStep());
        this.form.onChange("IMAGE", (): void => this.showImage());
        this.form.onChange(["WIDTH", "HEIGHT"], (): void => this.showSize());
        this.showImage();
        if (texture != null) {
            // once the controller, which is making this view, can be changed
            setTimeout((): void => this.modify(texture));
        }
    }

    public dispose(): void {
        this.choice.dispose();
        this.form.dispose();
        super.dispose();
    }

    /** Returns how much an image should be reduced: its largest side to the preferred size, or as many pixels for a long one. */
    private static reduction(width: number, height: number): number | null {
        const size = ImportedTextureWizardPanel.IMAGE_PREFERRED_MAX_SIZE;
        if (width * height < ImportedTextureWizardPanel.LARGE_IMAGE_PIXEL_COUNT_THRESHOLD) {
            return null;
        }
        const ratio = width / height;
        return ratio < 0.5 || ratio > 2 ? Math.sqrt(size * size / (width * height)) : size / Math.max(width, height);
    }

    /** Says that the image can't be shown when the browser can't load it: the address of a texture of the catalogue may lead to nothing. */
    private initPreview(): void {
        this.registerEventListener(this.form.find("[imageStep] [preview] img"), "error", (): void => {
            if (this.controller.getImage() != null) {
                this.choice.refuse();
            }
        });
    }

    private initImageSearch(): void {
        const button = this.form.find("button[findImage]");
        const address = this.form.text("findImagesButton.url");
        this.registerEventListener(button, "click", (): void => {
            window.open(address, "_blank", "noopener");
        });
    }

    private initAttributes(): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const limits = { minimum: unit.getMinimumLength(), maximum: unit.getMaximumLength() };
        Dom.swingLabel(this.form.find("[attributesStep] [description]"), WizardImage.inOneLine(this.form.text("attributesLabel.text")));
        this.form.trimmedTextField("name", { property: "NAME", get: (): string | null => controller.getName(), set: (name): void => controller.setName(name) });
        this.form.trimmedTextField("creator", { property: "CREATOR", get: (): string | null => controller.getCreator(), set: (creator): void => controller.setCreator(creator) });
        this.form.unitLabel("width-label", "widthLabel.text");
        this.form.length("width-input", limits, { property: "WIDTH", get: (): number => controller.getWidth(), set: FormControls.filled((width): void => controller.setWidth(width)) });
        this.form.unitLabel("height-label", "heightLabel.text");
        this.form.length("height-input", limits, { property: "HEIGHT", get: (): number => controller.getHeight(), set: FormControls.filled((height): void => controller.setHeight(height)) });

        const categories = this.categories();
        const select = this.form.select("category");
        const names = categories.map((category): string => {
            const name = category.getName();
            return name == null ? "" : name;
        });
        for (const name of names) {
            select.appendChild(JSComponent.createOptionElement(name, name));
        }
        this.registerEventListener(select, "change", (): void => controller.setCategory(categories[select.selectedIndex]));
        this.form.onChange("CATEGORY", (): void => {
            const chosen = controller.getCategory();
            const name = chosen == null ? null : chosen.getName();
            if (name != null) {
                select.selectedIndex = names.indexOf(name);
            }
        });
    }

    /** Returns the categories of the catalogue, with the one of the user's textures. */
    private categories(): TexturesCategory[] {
        const catalog = this.preferences.getTexturesCatalog();
        const categories = catalog == null ? [] : catalog.getCategories();
        const userCategory = this.userCategory();
        return categories.indexOf(userCategory) === -1 ? categories.concat([userCategory]) : categories;
    }

    /** Returns the category of the user's textures, the one of the catalogue if it has it. */
    private userCategory(): TexturesCategory {
        const userCategory = new TexturesCategory(this.form.text("userCategory"));
        const catalog = this.preferences.getTexturesCatalog();
        const known = catalog == null ? [] : catalog.getCategories().filter((category): boolean => category.equals(userCategory));
        return known.length === 0 ? userCategory : known[0];
    }

    private modify(texture: CatalogTexture): void {
        const controller = this.controller;
        controller.setImage(texture.getImage());
        controller.setName(texture.getName());
        controller.setCategory(texture.getCategory());
        controller.setCreator(texture.getCreator());
        controller.setWidth(texture.getWidth());
        controller.setHeight(texture.getHeight());
    }

    private imageChosen(image: WizardImage.Chosen): void {
        const controller = this.controller;
        const unit = this.preferences.getLengthUnit();
        const width = unit.isMetric() ? 20 : LengthUnit.inchToCentimeter(8);
        controller.setImage(image.content);
        controller.setName(ImportedTextureWizardPanel.presentationName(image.fileName));
        controller.setCategory(this.userCategory());
        controller.setCreator(null);
        controller.setWidth(width);
        controller.setHeight(width / image.width * image.height);
    }

    /** Returns the name of a file without its folder and its extension. */
    private static presentationName(fileName: string): string {
        const parts = fileName.split(/\/|\\|\./);
        return fileName.lastIndexOf(".") > 0 ? parts[parts.length - 2] : "Texture";
    }

    private showImage(): void {
        const preview = this.form.find("[imageStep] [preview] img");
        const slot = this.form.find("[attributesStep] [preview]");
        const sample = Dom.element("div", { className: "image" });
        preview.removeAttribute("src");
        Dom.clear(slot);
        slot.appendChild(sample);
        this.showSize();
        const image = this.controller.getImage();
        if (!(image instanceof URLContent)) {
            return;
        }
        const unreadable = (): void => {
            if (this.controller.getImage() === image) {
                this.choice.refuse();
            }
        };
        image.getStreamURL({
            urlReady: (url): void => {
                if (this.controller.getImage() === image) {
                    preview.setAttribute("src", url);
                    sample.style.backgroundImage = "url('" + url + "')";
                    sample.style.backgroundRepeat = "repeat";
                    this.showSize();
                }
            },
            urlError: unreadable,
        });
    }

    /** Shows the texture at its size. */
    private showSize(): void {
        const sample = this.form.find("[attributesStep] [preview] .image");
        const percentage = (length: number): string => "calc(100% * " + length / ImportedTextureWizardPanel.PREVIEW_LENGTH + ")";
        sample.style.backgroundSize = percentage(this.controller.getWidth()) + " " + percentage(this.controller.getHeight());
    }

    private showStep(): void {
        const step = this.controller.getStep();
        this.form.find("[imageStep]").style.display = step === ImportedTextureWizardController.Step.IMAGE ? "block" : "none";
        this.form.find("[attributesStep]").style.display = step === ImportedTextureWizardController.Step.ATTRIBUTES ? "block" : "none";
    }
}
