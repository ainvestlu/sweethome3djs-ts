/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createBackgroundImageWizardStepsView, createImportedTextureWizardStepsView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The image a wizard asks for: chosen among the computer's files or dropped in the wizard, read, and reduced when it's large and the user agrees.
 * A file that can't be read leaves the image the wizard holds; a file that isn't an image takes it away, as in Java.
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class WizardImage {
    private readonly component: JSComponent;
    private readonly options: WizardImage.Options;
    private readonly button: HTMLElement;
    private readonly label: HTMLElement;
    /** Counts the files chosen: a file read after another one was chosen is forgotten. */
    private choices = 0;

    /** @param component the view of the wizard's steps */
    public constructor(component: JSComponent, options: WizardImage.Options) {
        this.component = component;
        this.options = options;
        this.button = options.form.find(options.button);
        this.label = options.form.find(options.label);
        const chooser = FormControls.asInput(options.form.find("input[type='file']"), "The file");
        component.registerEventListener(this.button, "click", (): void => chooser.click());
        component.registerEventListener(chooser, "input", (): void => {
            this.readFirst(chooser.files);
            // the same file can be chosen again
            chooser.value = "";
        });
        const dropArea = options.form.find(options.dropArea);
        component.registerEventListener(dropArea, "dragover", (ev): void => ev.preventDefault());
        component.registerEventListener(dropArea, "drop", (ev): void => {
            ev.preventDefault();
            if (ev instanceof DragEvent && ev.dataTransfer != null) {
                this.readFirst(ev.dataTransfer.files);
            }
        });
    }

    /** Shows the texts of a wizard that has an image, or that asks for one. */
    public showTexts(chosen: boolean): void {
        const key = chosen ? "imageChange" : "imageChoice";
        Dom.clear(this.label);
        Dom.swingLabel(this.label, WizardImage.inOneLine(this.options.form.text(key + "Label.text")));
        this.button.textContent = this.options.form.text(key + "Button.text");
    }

    /** Takes away an image the wizard was opened with and that can't be shown. */
    public refuse(): void {
        this.options.refused();
        this.showTexts(false);
        this.showError(this.options.form.text("imageChoiceErrorLabel.text"));
    }

    /** Forgets the file being read. */
    public dispose(): void {
        this.choices++;
    }

    /** Returns <code>label</code> without the line breaks made for a window of Swing. */
    public static inOneLine(label: string): string {
        return label.replace(/<br>/g, " ");
    }

    private readFirst(files: FileList | null): void {
        if (files == null || files.length === 0) {
            return;
        }
        const file = files[0];
        const choice = ++this.choices;
        const reader = new FileReader();
        reader.onload = (): void => {
            const image = new Image();
            image.addEventListener("load", (): void => this.whenCurrent(choice, (): void => this.reduce(image, file, choice)));
            image.addEventListener("error", (): void => this.whenCurrent(choice, (): void => {
                this.options.refused();
                this.showTexts(false);
                this.showError(this.options.form.text("imageChoiceFormatError"));
            }));
            image.src = String(reader.result);
        };
        reader.onerror = (): void => this.whenCurrent(choice, (): void => this.showError(this.options.form.text("imageChoiceError", [file.name])));
        reader.readAsDataURL(file);
    }

    private whenCurrent(choice: number, task: () => void): void {
        if (choice === this.choices) {
            task();
        }
    }

    private showError(message: string): void {
        const preferences = this.component.getUserPreferences();
        const dialog = new JSDialog(preferences, "@{HomePane.error.title}", null, { size: "small" });
        dialog.setMessage(message);
        dialog.displayView();
    }

    /** Gives <code>image</code> to the wizard, reduced if it's too large and the user agrees. */
    private reduce(image: HTMLImageElement, file: File, choice: number): void {
        const type = ImageTools.isImageWithAlpha(image) ? "image/png" : "image/jpeg";
        const ready = (checkedImage: HTMLImageElement): void => {
            const give = (content: BlobURLContent): void => this.whenCurrent(choice, (): void => {
                this.showTexts(true);
                this.options.chosen({ content, width: checkedImage.width, height: checkedImage.height, fileName: file.name });
            });
            if (image === checkedImage && (file.type === "image/jpeg" || file.type === "image/png")) {
                give(BlobURLContent.fromBlob(file));
            } else {
                BlobURLContent.fromImage(checkedImage, type, give);
            }
        };
        const factor = this.options.reduction(image.width, image.height);
        if (factor == null) {
            ready(image);
            return;
        }
        const width = Math.round(image.width * factor);
        const height = Math.round(image.height * factor);
        const resize = (): void => ImageTools.resize(image, width, height, ready, type);
        const preferences = this.component.getUserPreferences();
        if (preferences.isImportedImageResizedWithoutPrompting()) {
            resize();
        } else {
            const form = this.options.form;
            new JSImageResizingDialog(preferences, form.text("reduceImageSize.title"), form.text("reduceImageSize.message", [image.width, image.height, width, height]),
                form.text("reduceImageSize.cancel"), form.text("reduceImageSize.keepUnchanged"), form.text("reduceImageSize.reduceSize"), resize, (): void => ready(image)).displayView();
        }
    }
}

namespace WizardImage {
    /** An image chosen by the user. */
    export interface Chosen {
        readonly content: URLContent;
        readonly width: number;
        readonly height: number;
        readonly fileName: string;
    }

    /** Where the image is asked for and what is done with it. */
    export interface Options {
        /** The form of the wizard, whose panel gives the texts. */
        readonly form: FormControls;
        /** The queries of the button that chooses a file, of the text above it and of the place where files are dropped. */
        readonly button: string;
        readonly label: string;
        readonly dropArea: string;
        /** Returns how much an image of the given size should be reduced, or null when it's small enough. */
        readonly reduction: (width: number, height: number) => number | null;
        readonly chosen: (image: Chosen) => void;
        /** Called when the wizard has no image any more. */
        readonly refused: () => void;
    }
}
