/*
 * TextureChoiceModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's texture button and texture chooser decide with no DOM (the page-code wave, plan 6, Task 11, ruling P6-B): which
 * catalogue textures a search keeps, how an item is named, where the list scrolls, what the transform fields show and mean, and which catalogue texture an image is (the recent textures are the controller's rule: ruling P6-T11-2 of docs/REFACTOR.md). The decisions are those of the base TextureChoiceComponent.js (`git show 78d70cf7:sh3djs/src/TextureChoiceComponent.js`: `createTextureListItem` :128-145,
 * `selectTexture` :368-409, `updateTextureTransform` :411-420, `initCatalogTextureSearch` :454-480, `setSelectedTexture` :326-366, `getSelectedTexture` :305-324).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>TextureChoiceComponent</code> and <code>JSTextureDialog</code>.
 */
namespace TextureChoiceModel {
    /** What a search reads of a catalogue texture. */
    export interface Searchable {
        getName(): string | null;
        getCreator(): string | null;
        getCategory(): { getName(): string | null } | null;
    }

    /** What the dialog's four transform fields hold: the offsets in percent, the angle in degrees and the scale in percent. */
    export interface Fields {
        xOffset: number;
        yOffset: number;
        angle: number;
        scale: number;
    }

    /** What the dialog keeps of the texture being chosen (the base's <code>selectedTextureModel</code>): the offsets and the scale as fractions, the angle in radians. */
    export interface Selection {
        texture: TextureImage | null;
        xOffset: number;
        yOffset: number;
        angleInRadians: number;
        scale: number;
    }

    /** What the transform fields give: the selection's numbers, and the transform of the preview. */
    export interface Transform {
        xOffset: number;
        yOffset: number;
        angleInRadians: number;
        scale: number;
        /** The CSS <code>transform</code> of the preview: only the rotation (the base left the offset and the scale out). */
        rotation: string;
    }

    /**
     * Returns the image of <code>texture</code> as the URL content the page reads it from. The base called the image's own methods and threw a <code>TypeError</code> for a texture
     * without an image or whose image is not an URL content.
     */
    export function imageOf(texture: TextureImage): URLContent {
        const image = texture.getImage();
        if (!(image instanceof URLContent)) {
            throw new TypeError("The image of a texture is an URL content");
        }
        return image;
    }

    /**
     * Returns the text of a catalogue item: the texture's category and its name, separated by a hyphen (a name that is missing reads <code>null</code>, as the base wrote it). The
     * base threw a <code>TypeError</code> for a texture that is in no category.
     */
    export function itemLabel(texture: Searchable): string {
        return categoryNameOf(texture) + " - " + String(texture.getName());
    }

    function categoryNameOf(texture: Searchable): string {
        const category = texture.getCategory();
        if (category == null) {
            throw new TypeError("A catalogue texture is in a category");
        }
        return String(category.getName());
    }

    /**
     * Returns, for each of <code>textures</code>, whether the catalogue shows it for the text typed in the search field. The text is trimmed and read as a regular expression
     * that ignores the case and the accents, and matched against <code>name|category</code> and <code>|creator</code> when there is one. A text that is not a regular
     * expression ("(") throws the <code>SyntaxError</code> of <code>RegExp</code> as the base's listener did, as soon as there is a texture to test.
     */
    export function filterCatalogue(textures: Searchable[], search: string): boolean[] {
        const valueToSearch = CoreTools.removeAccents(search.trim());
        let pattern: RegExp | null = null;
        return textures.map((texture: Searchable): boolean => {
            let descriptor = String(texture.getName()) + "|" + categoryNameOf(texture);
            const creator = texture.getCreator();
            if (creator != null) {
                descriptor += "|" + creator;
            }
            if (pattern == null) {
                pattern = new RegExp(valueToSearch, "i");
            }
            return pattern.test(CoreTools.removeAccents(descriptor));
        });
    }

    /**
     * Returns the catalogue texture, in the first category that has one, whose image is <code>image</code> (<code>equals</code> of the contents), or <code>null</code>.
     */
    export function findInCatalogue(categories: { getTextures(): CatalogTexture[] }[], image: URLContent): CatalogTexture | null {
        for (const category of categories) {
            for (const texture of category.getTextures()) {
                if (image.equals(texture.getImage())) {
                    return texture;
                }
            }
        }
        return null;
    }

    /** Returns what the transform fields show for a texture's offsets and scale (fractions) and angle (radians): the offsets and scale in percent, the angle in degrees. */
    export function fieldsOf(xOffset: number, yOffset: number, angleInRadians: number, scale: number): Fields {
        return { xOffset: xOffset * 100, yOffset: yOffset * 100, angle: Angles.toDegrees(angleInRadians), scale: scale * 100 };
    }

    /**
     * Returns what the four transform fields mean: the offsets and the scale in percent become fractions, the angle in degrees becomes radians, and the preview turns by the angle.
     * A field that holds no number (none can: the spinners are not nullable) counts as 0.
     */
    export function transformOf(xOffset: number | null | undefined, yOffset: number | null | undefined, angle: number | null | undefined, scale: number | null | undefined): Transform {
        const degrees = numberOf(angle);
        return {
            xOffset: numberOf(xOffset) / 100,
            yOffset: numberOf(yOffset) / 100,
            angleInRadians: Angles.toRadians(degrees),
            scale: numberOf(scale) / 100,
            rotation: " rotate(" + degrees + "deg)"
        };
    }

    function numberOf(value: number | null | undefined): number {
        return value == null ? 0 : value;
    }

    /**
     * Returns the home texture the dialog hands to the controller: the selection's texture with its offsets, angle and scale, fitting the area as the controller's current texture
     * does, and left-to-right oriented; <code>null</code> when no texture is selected.
     */
    export function toHomeTexture(selection: Selection, current: HomeTexture | null): HomeTexture | null {
        if (selection.texture == null) {
            return null;
        }
        return new HomeTexture(selection.texture, selection.xOffset, selection.yOffset, selection.angleInRadians, selection.scale,
            current instanceof HomeTexture ? current.isFittingArea() : false, true);
    }

    /**
     * Returns where to scroll the catalogue list so that an item is seen, or <code>null</code> when it already is. The base's arithmetic: the item's top and bottom are taken
     * from the list's top (<code>offsetTop</code> of each), the item is seen when both are within the visible part (<code>scrollTop</code> to <code>scrollTop + listHeight</code>),
     * and the new position is the item's top less the list's offset once more.
     */
    export function scrollPosition(itemOffsetTop: number, itemHeight: number, listOffsetTop: number, scrollTop: number, listHeight: number): number | null {
        const top = itemOffsetTop - listOffsetTop;
        const bottom = top + itemHeight;
        return top < scrollTop || bottom > scrollTop + listHeight ? top - listOffsetTop : null;
    }
}
