/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createLabelView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of labels: their text, how it's written and how it stands in the 3D view.
 * @author Renaud Pawlak
 */
class LabelDialog extends JSDialog implements DialogView {
    private static readonly FONT_SIZES: FormControls.Limits = { minimum: 5, maximum: 999 };
    /** The choice of the system's font, which has no name of its own. */
    private static readonly SYSTEM_FONT = "DEFAULT_SYSTEM_FONT_NAME";
    private static readonly ALIGNMENTS: readonly FormControls.Choice<TextStyle.Alignment>[] = [{ value: "LEFT", chosen: TextStyle.Alignment.LEFT },
        { value: "CENTER", chosen: TextStyle.Alignment.CENTER }, { value: "RIGHT", chosen: TextStyle.Alignment.RIGHT }];
    /** The pitch of an upright label, the float its controller keeps. */
    private static readonly UPRIGHT = Math.fround(Math.PI / 2);
    private static readonly PITCHES: readonly FormControls.Choice<number>[] = [{ value: "0", chosen: 0 }, { value: "90", chosen: LabelDialog.UPRIGHT }];

    private readonly controller: LabelController;
    private readonly form: FormControls;

    /** @param modification whether existing labels are modified, or a new one made */
    public constructor(modification: boolean, preferences: UserPreferences, controller: LabelController) {
        super(preferences, modification ? "@{LabelPanel.labelModification.title}" : "@{LabelPanel.labelCreation.title}", Templates.named("label-dialog-template"), {
            size: "small",
            applier: (): void => modification ? controller.modifyLabels() : controller.createLabel(),
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "LabelPanel");
        this.initText();
        this.initFont();
        this.init3DView();
    }

    private initText(): void {
        const controller = this.controller;
        const text = FormControls.typed(this.form.element("text"), HTMLTextAreaElement, "text");
        const show = (): void => {
            const shown = controller.getText();
            text.value = shown != null ? shown : "";
        };
        show();
        this.registerEventListener(text, "input", (): void => controller.setText(text.value));
        this.form.onChange("TEXT", show);
        this.form.radioButtons("label-alignment-radio", LabelDialog.ALIGNMENTS,
            { property: "ALIGNMENT", get: (): TextStyle.Alignment | null => controller.getAlignment(), set: (alignment): void => controller.setAlignment(alignment) });
        this.form.colorButton("color-button", "colorDialog.title", { property: "COLOR", get: (): number | null => controller.getColor(), set: (color): void => controller.setColor(color) });
    }

    private initFont(): void {
        const controller = this.controller;
        const fontSelect = this.form.select("font-select");
        let names: string[] = [];
        const show = (): void => {
            const name = controller.getFontName();
            // labels of several fonts show none; the controller tells the font chosen for them before it says that they have one
            fontSelect.selectedIndex = controller.isFontNameSet() || name != null ? names.indexOf(name == null ? LabelDialog.SYSTEM_FONT : name) : -1;
        };
        this.registerEventListener(fontSelect, "change", (): void => controller.setFontName(fontSelect.value === LabelDialog.SYSTEM_FONT ? null : fontSelect.value));
        this.form.onChange("FONT_NAME", show);
        CoreTools.loadAvailableFontNames((fonts): void => {
            names = [LabelDialog.SYSTEM_FONT].concat(fonts);
            for (const name of names) {
                fontSelect.appendChild(JSComponent.createOptionElement(name, name === LabelDialog.SYSTEM_FONT ? this.getLocalizedLabelText("FontNameComboBox", "systemFontName") : name));
            }
            show();
        });
        this.form.unitLabel("font-size-label", "fontSizeLabel.text");
        this.form.length("font-size-input", LabelDialog.FONT_SIZES, { property: "FONT_SIZE", get: (): number | null => controller.getFontSize(), set: (size): void => controller.setFontSize(size) });
    }

    private init3DView(): void {
        const controller = this.controller;
        // the controller tells the change of a pitch before it says whether the labels have one
        let visibleIn3D = controller.isPitchEnabled() === true;
        this.form.onChange("PITCH", (): void => {
            visibleIn3D = controller.getPitch() != null;
        });
        const pitches = this.form.radioButtons("label-pitch-radio", LabelDialog.PITCHES, {
            property: "PITCH",
            // the buttons keep the last choice of a label taken out of the 3D view
            get: (): number | undefined => {
                const pitch = controller.getPitch();
                return pitch == null ? undefined : pitch;
            },
            set: (pitch): void => controller.setPitch(pitch),
        });
        this.form.checkBox("visible-in-3D-checkbox", {
            property: "PITCH",
            get: (): boolean => visibleIn3D,
            set: (visible): void => {
                const upright = pitches[1].checked ? LabelDialog.UPRIGHT : 0;
                controller.setPitch(visible === true ? upright : null);
                // labels of several pitches have none to change
                visibleIn3D = visible === true;
                enable();
            },
        });
        this.form.unitLabel("elevation-label", "elevationLabel.text");
        const elevation = this.form.length("elevation-input", { minimum: 0, maximum: this.preferences.getLengthUnit().getMaximumElevation() },
            { property: "ELEVATION", get: (): number | null => controller.getElevation(), set: (height): void => controller.setElevation(height) });
        const enable = (): void => {
            for (const button of pitches) {
                button.disabled = !visibleIn3D;
            }
            elevation.setEnabled(visibleIn3D);
        };
        enable();
        this.form.onChange("PITCH", enable);
    }
}
