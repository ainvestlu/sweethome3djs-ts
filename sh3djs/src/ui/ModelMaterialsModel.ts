/*
 * ModelMaterialsModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's furniture materials dialog decides with no DOM (the page-code wave, plan 6, Task 13, ruling P6-B): the materials the
 * list shows, in which order and with which icon; what a material's radio buttons, colour and texture show; the material each choice makes; the colour the selected material blinks
 * with; and what a click on the list, on the preview or on the shininess slider means. The decisions are those of the base ModelMaterialsComponent.js
 * (`git show 78d70cf7:sh3djs/src/ModelMaterialsComponent.js`, cited MMC:<line>).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSModelMaterialsSelectorDialog</code>.
 */
namespace ModelMaterialsModel {
    /** The materials the user changed: one slot per material of the model, a slot is <code>null</code> when that material keeps the model's own look (Java's array holds nulls). */
    export type Slots = (HomeMaterial | null)[];

    /** What a material is set to, as the dialog's four radio buttons name it. */
    export type Choice = "DEFAULT" | "INVISIBLE" | "COLOR" | "TEXTURE";

    /** What the colour button or the texture button of the dialog is set to show: the colour (<code>null</code> for none) or the texture (<code>null</code> for none). */
    export type Step = { kind: "color"; color: number | null } | { kind: "texture"; texture: HomeTexture | null };

    /** What the dialog shows when a material is selected: the radio button that is on, the buttons' settings in the order they are made, and the slider's value (0 to 128). */
    export interface Display {
        choice: Choice;
        steps: Step[];
        shininess: number;
    }

    /** What the icon of a list item shows: the image of a texture, a visible colour, or nothing. */
    export type Icon = { kind: "texture"; texture: HomeTexture } | { kind: "color"; color: number } | { kind: "empty" };

    /** What a click or a pick does to the selection (see <code>selectionChange</code>). */
    export type SelectionChange = "add" | "remove" | "replace";

    /** One line of the list. */
    export interface Entry {
        name: string | null;
        icon: Icon;
    }

    /** The colour of the selected material while it blinks: blue, for a material that has a texture (MMC:167). */
    export const BLINK_TEXTURE_COLOR = 0xFF2244FF;
    /** The delay of the first blink after the dialog opens, in milliseconds (MMC:146). */
    export const BLINK_FIRST_DELAY = 500;
    /** The delay of the first blink after the selection changed, in milliseconds (MMC:211). */
    export const BLINK_RESTART_DELAY = 101;
    /** The slider's range, from matt (0) to shiny (128), and what its value divides into the shininess of a material (MMC:583, :789). */
    export const SHININESS_SCALE = 128;
    /** The ticks of the shininess slider: every 16 from 0 to 128 (MMC:777). */
    export const SHININESS_TICKS: number[] = [0, 16, 32, 48, 64, 80, 96, 112, 128];

    /** The delay that shows the blink colour, and the one that shows the real look again, in milliseconds (MMC:154, :195). */
    const BLINK_ON_DELAY = 100;
    const BLINK_OFF_DELAY = 1000;

    /** Returns <code>size</code> slots, all <code>null</code> (MMC:231-237). */
    export function emptySlots(size: number): Slots {
        const slots: Slots = [];
        for (let i = 0; i < size; i++) {
            slots.push(null);
        }
        return slots;
    }

    /**
     * Returns the model of the dialog as the URL content it is loaded from; the base called the content's own method and threw a <code>TypeError</code> for a model that is
     * missing or not an URL content (MMC:252).
     */
    export function contentOf(model: Content | null): URLContent {
        if (!(model instanceof URLContent)) {
            throw new TypeError("The model of a piece is an URL content");
        }
        return model;
    }

    /**
     * Returns the slots as the array the controller and the preview take (Java's array of materials, whose elements may be <code>null</code>).
     */
    export function toMaterials(slots: Slots | null): HomeMaterial[] | null {
        return slots as HomeMaterial[] | null;
    }

    /**
     * Returns the changed materials the model's own materials keep (MMC:257-278): one slot per default material, holding the first changed material of the same name (a name
     * that is <code>null</code> matches a <code>null</code> name), or <code>null</code> when the loader's materials share no name with the changed ones (it may read a file differently,
     * or the materials come from a pasted style).
     * @param defaults the materials the model has
     * @param materials the changed materials the piece holds
     */
    export function keepKnown(defaults: HomeMaterial[], materials: Slots): Slots | null {
        const updated = emptySlots(defaults.length);
        let found = false;
        for (let i = 0; i < defaults.length; i++) {
            const name = defaults[i].getName();
            for (let j = 0; j < materials.length; j++) {
                const material = materials[j];
                if (material != null && material.getName() === name) {
                    updated[i] = material;
                    found = true;
                    break;
                }
            }
        }
        return found ? updated : null;
    }

    /**
     * Returns the material the list shows at <code>index</code> (MMC:316-327): the changed material when it has a name and it is the default material's, otherwise a material
     * of the default material's name with nothing changed.
     */
    export function materialAt(slots: Slots | null, defaults: HomeMaterial[], index: number): HomeMaterial {
        if (slots != null) {
            const material = slots[index];
            if (material != null && material.getName() != null && material.getName() === defaults[index].getName()) {
                return material;
            }
        }
        return new HomeMaterial(defaults[index].getName(), null, null, null);
    }

    /**
     * Returns the slots once the material at <code>index</code> is <code>material</code> (MMC:332-355), in the array it was in: a material with no colour, texture or
     * shininess empties its slot, and no slot left makes <code>null</code> (nothing is changed); any other is put in its slot, in a new array when there is none or when its
     * length is not the number of materials.
     */
    export function withMaterialAt(slots: Slots | null, defaults: HomeMaterial[], material: HomeMaterial, index: number): Slots | null {
        if (material.getColor() == null && material.getTexture() == null && material.getShininess() == null) {
            if (slots == null) {
                return null;
            }
            slots[index] = null;
            return slots.every((slot: HomeMaterial | null): boolean => slot == null) ? null : slots;
        }
        const kept = slots == null || slots.length !== defaults.length ? emptySlots(defaults.length) : slots;
        kept[index] = material;
        return kept;
    }

    /**
     * Returns what the icon of a list item shows (MMC:370-398): the material's texture, or its colour, or, when it has neither, the default material's texture or else its colour;
     * a texture with an image, or a colour that is not fully transparent, is drawn.
     */
    export function iconOf(material: HomeMaterial, defaultMaterial: HomeMaterial): Icon {
        let texture = material.getTexture();
        let color = material.getColor();
        if (texture == null && color == null) {
            texture = defaultMaterial.getTexture();
            if (texture == null) {
                color = defaultMaterial.getColor();
            }
        }
        if (texture != null && texture.getImage() != null) {
            return { kind: "texture", texture };
        }
        if (color != null && (color & 0xFF000000) !== 0) {
            return { kind: "color", color };
        }
        return { kind: "empty" };
    }

    /** Returns the lines of the list, in the order of the model's materials: each one's name and icon (MMC:409-423). */
    export function entries(slots: Slots | null, defaults: HomeMaterial[]): Entry[] {
        return defaults.map((defaultMaterial: HomeMaterial, index: number): Entry => {
            const material = materialAt(slots, defaults, index);
            return { name: material.getName(), icon: iconOf(material, defaultMaterial) };
        });
    }

    /**
     * Returns what the dialog shows for <code>material</code>, the list's material at the selected index (MMC:536-595).
     * <ul>
     * <li>A material with neither colour nor texture is "Unchanged", and the buttons show the default material's texture (the colour button cleared) or else its colour (the texture
     * cleared), or stay as they were when it has neither.</li>
     * <li>A material with a texture is "Texture": the colour button cleared, the texture shown.</li>
     * <li>A material whose colour has no alpha is "Invisible", and the buttons show the default material's look as for "Unchanged".</li>
     * <li>Any other is "Color": the texture cleared, the colour shown.</li>
     * </ul>
     * The slider shows the material's shininess, else the default material's, else 0.
     */
    export function display(material: HomeMaterial, defaultMaterial: HomeMaterial): Display {
        const texture = material.getTexture();
        const color = material.getColor();
        const shininess = material.getShininess();
        let sliderValue = 0;
        if (shininess != null) {
            sliderValue = shininess * SHININESS_SCALE;
        } else {
            const defaultShininess = defaultMaterial.getShininess();
            if (defaultShininess != null) {
                sliderValue = defaultShininess * SHININESS_SCALE;
            }
        }
        if (texture != null) {
            return { choice: "TEXTURE", steps: [{ kind: "color", color: null }, { kind: "texture", texture }], shininess: sliderValue };
        }
        if (color == null) {
            return { choice: "DEFAULT", steps: defaultLook(defaultMaterial), shininess: sliderValue };
        }
        if ((color & 0xFF000000) === 0) {
            return { choice: "INVISIBLE", steps: defaultLook(defaultMaterial), shininess: sliderValue };
        }
        return { choice: "COLOR", steps: [{ kind: "texture", texture: null }, { kind: "color", color }], shininess: sliderValue };
    }

    function defaultLook(defaultMaterial: HomeMaterial): Step[] {
        const texture = defaultMaterial.getTexture();
        if (texture != null) {
            return [{ kind: "color", color: null }, { kind: "texture", texture }];
        }
        const color = defaultMaterial.getColor();
        if (color != null) {
            return [{ kind: "texture", texture: null }, { kind: "color", color }];
        }
        return [];
    }

    /** Returns <code>material</code> as "Unchanged" makes it: no colour, no texture, the shininess it has (MMC:692-694). */
    export function unchanged(material: HomeMaterial): HomeMaterial {
        return new HomeMaterial(material.getName(), null, null, material.getShininess());
    }

    /** Returns <code>material</code> as "Invisible" makes it: the colour 0 (no alpha), no texture, the shininess it has (MMC:700-702). */
    export function invisible(material: HomeMaterial): HomeMaterial {
        return new HomeMaterial(material.getName(), 0, null, material.getShininess());
    }

    /**
     * Returns <code>material</code> as "Color" makes it (MMC:708-714): the colour of the button, or no colour when it is the default material's own and that has no texture (the
     * material then keeps the model's look).
     */
    export function colored(material: HomeMaterial, defaultMaterial: HomeMaterial, buttonColor: number | null): HomeMaterial {
        const color = defaultMaterial.getColor() !== buttonColor || defaultMaterial.getTexture() != null ? buttonColor : null;
        return new HomeMaterial(material.getName(), color, null, material.getShininess());
    }

    /**
     * Returns <code>material</code> as "Texture" makes it (MMC:737-744): the chosen texture, or no texture when it is the default material's own.
     */
    export function textured(material: HomeMaterial, defaultMaterial: HomeMaterial, chosen: HomeTexture | null): HomeMaterial {
        const texture = defaultMaterial.getTexture() !== chosen ? chosen : null;
        return new HomeMaterial(material.getName(), null, texture, material.getShininess());
    }

    /** Returns <code>material</code> with the shininess of the slider's <code>value</code>, the text of the range input, divided by 128 (MMC:789-790). */
    export function shiny(material: HomeMaterial, value: string): HomeMaterial {
        return new HomeMaterial(material.getName(), material.getColor(), material.getTexture(), Number(value) / SHININESS_SCALE);
    }

    /**
     * Returns the colour the selected material blinks with (MMC:167-190): blue for a material with a texture; for the others a darker colour when the material's own colour (else
     * the default material's, else black) is bright (a channel above 0x77), a brighter one when it is dark (its mean above 0x0F), and blue again when it is nearly black.
     * The channels are halved or doubled as the base computed them (a half is cut when the colour is shifted into place).
     */
    export function blinkColor(selected: HomeMaterial, defaultMaterial: HomeMaterial): number {
        let blink = BLINK_TEXTURE_COLOR;
        if (selected.getTexture() == null) {
            let color = selected.getColor();
            if (color == null) {
                color = defaultMaterial.getColor();
                if (color == null) {
                    color = 0xFF000000;
                }
            }
            color &= 0x00FFFFFF;
            const red = (color >> 16) & 0xFF;
            const green = (color >> 8) & 0xFF;
            const blue = color & 0xFF;
            if (Math.max(red, Math.max(green, blue)) > 0x77) {
                blink = 0xFF000000 | ((red / 2) << 16) | ((green / 2) << 8) | (blue / 2);
            } else if ((red + green + blue) / 3 > 0x0F) {
                blink = 0xFF000000 | (Math.min(red * 2, 0xFF) << 16) | (Math.min(green * 2, 0xFF) << 8) | Math.min(blue * 2, 0xFF);
            }
        }
        return blink;
    }

    /**
     * Returns the materials the preview shows while the selection blinks (MMC:155-193): a copy of the changed ones (or no change at all), where each selected material is
     * replaced by one of its blink colour, with the name and shininess it has. A selected slot that holds no material stands for the default material.
     */
    export function blinking(slots: Slots | null, defaults: HomeMaterial[], selectedIndices: number[]): Slots {
        const shown = slots == null ? emptySlots(defaults.length) : slots.slice(0);
        for (const index of selectedIndices) {
            const defaultMaterial = defaults[index];
            const slot = shown[index];
            const selected = slot != null ? slot : defaultMaterial;
            shown[index] = new HomeMaterial(selected.getName(), blinkColor(selected, defaultMaterial), null, selected.getShininess());
        }
        return shown;
    }

    /**
     * Returns the delay to the next blink step and whether that step shows the blink colour (MMC:153-157, :194-195): after any delay but 100 ms the colour shows and the next
     * step comes in 100 ms; after 100 ms the real look shows again and the next step comes in a second.
     */
    export function blinkStep(delay: number): { delay: number; shown: boolean } {
        return delay !== BLINK_ON_DELAY ? { delay: BLINK_ON_DELAY, shown: true } : { delay: BLINK_OFF_DELAY, shown: false };
    }

    /** Returns whether a click or a pick extends the selection: the Command key on a Mac, else the Control key (MMC:428, :634). */
    export function isMultiSelection(macOSX: boolean, metaKey: boolean, ctrlKey: boolean): boolean {
        return macOSX ? metaKey : ctrlKey;
    }

    /**
     * Returns what a click on a list item, or a click on the preview where that material is, does (MMC:429-444, :634-648): with the multi-selection key an item that is
     * selected is removed from the selection and any other added; without it the selection becomes that item alone.
     */
    export function selectionChange(multiSelection: boolean, selected: boolean): SelectionChange {
        if (multiSelection) {
            return selected ? "remove" : "add";
        }
        return "replace";
    }

    /** Returns the indices of the materials named <code>pickedName</code> (every material of that name, MMC:630-633: the base's loop did not stop at the first). */
    export function pickedIndices(defaults: HomeMaterial[], pickedName: string | null): number[] {
        const indices: number[] = [];
        for (let i = 0; i < defaults.length; i++) {
            const name = defaults[i].getName();
            if (name != null && name === pickedName) {
                indices.push(i);
            }
        }
        return indices;
    }

    /**
     * Returns which button a double click on an item opens (MMC:450-455): the colour button when it shows a colour, else the texture button when the texture controller has a
     * texture, else none.
     */
    export function doubleClickTarget(buttonColor: number | null, chosenTexture: HomeTexture | null): "color" | "texture" | null {
        if (buttonColor != null) {
            return "color";
        }
        return chosenTexture != null ? "texture" : null;
    }
}
