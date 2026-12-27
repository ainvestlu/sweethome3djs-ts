/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createUserPreferencesView) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The dialog of the preferences. The unit, the currency, the font and the pattern of new walls change their controller at once, the other ones when the
 * dialog is validated. A preference that can't be changed isn't shown.
 * @author Renaud Pawlak
 */
class UserPreferencesDialog extends JSDialog implements DialogView {
    private static readonly SYSTEM_FONT = "DEFAULT_SYSTEM_FONT_NAME";
    private static readonly ICON_SIZES = [128, 256, 512, 1024];
    private static readonly LARGEST_LENGTH = 100000;
    private static readonly UNITS: readonly (readonly [string, LengthUnit])[] = [
        ["millimeter", LengthUnit.MILLIMETER],
        ["centimeter", LengthUnit.CENTIMETER],
        ["meter", LengthUnit.METER],
        ["inch", LengthUnit.INCH],
        ["inchFraction", LengthUnit.INCH_FRACTION],
        ["inchDecimals", LengthUnit.INCH_DECIMALS],
        ["footDecimals", LengthUnit.FOOT_DECIMALS]];

    private readonly form: FormControls;
    private readonly controller: UserPreferencesController;
    /** What the validation of the dialog changes in the controller. */
    private readonly changes: (() => void)[] = [];

    public constructor(preferences: UserPreferences, controller: UserPreferencesController) {
        super(preferences, "@{UserPreferencesPanel.preferences.title}", Templates.named("user-preferences-dialog-template"), {
            applier: (): void => {
                for (const change of this.changes) {
                    change();
                }
                controller.modifyUserPreferences();
                MenuMode.setMenuMode(modernMenus.checked ? "modern" : "legacy");
            },
            disposer: (): void => this.form.dispose(),
        });
        this.controller = controller;
        this.form = new FormControls(this, controller, "UserPreferencesPanel");
        const modernMenus = this.initMenus();
        this.initLanguage();
        this.initUnit();
        this.initCurrency();
        // the page has one catalog view and no rulers
        this.hideRow(this.form.find("[name='furniture-catalog-view-radio'][value='tree']"));
        this.hideRow(this.form.input("rulers-checkbox"));
        this.initChecks();
        this.initFont();
        this.initFurnitureIcons();
        this.initRooms();
        this.initWallPattern();
        this.initSizes();
    }

    private initMenus(): HTMLInputElement {
        const mode = MenuMode.getMenuMode();
        const [modern, legacy] = ["modern", "legacy"].map((value): HTMLInputElement => this.radioButton("menus-radio", value));
        modern.checked = mode === "modern";
        legacy.checked = mode === "legacy";
        return modern;
    }

    private initLanguage(): void {
        const controller = this.controller;
        const select = this.form.select("language-select");
        this.row("LANGUAGE", select, (): void => {
            const languages = this.preferences.getSupportedLanguages();
            for (const language of languages) {
                select.appendChild(JSComponent.createOptionElement(language, PreferenceNames.language(language), language === controller.getLanguage()));
            }
            this.changes.push((): void => {
                if (select.selectedIndex >= 0) {
                    controller.setLanguage(languages[select.selectedIndex]);
                }
            });
        });
    }

    private initUnit(): void {
        const controller = this.controller;
        const select = this.form.select("unit-select");
        this.row("UNIT", select, (): void => {
            for (const [name, unit] of UserPreferencesDialog.UNITS) {
                select.appendChild(JSComponent.createOptionElement(unit.name(), this.form.text("unitComboBox." + name + ".text"), unit === controller.getUnit()));
            }
            this.registerEventListener(select, "change", (): void => controller.setUnit(UserPreferencesDialog.UNITS[select.selectedIndex][1]));
        });
    }

    private initCurrency(): void {
        const controller = this.controller;
        const select = this.form.select("currency-select");
        this.row("CURRENCY", select, (): void => {
            const codes = [""];
            select.appendChild(JSComponent.createOptionElement("", this.form.text("currencyComboBox.noCurrency.text")));
            for (const [code, name] of PreferenceNames.CURRENCIES) {
                codes.push(code);
                select.appendChild(JSComponent.createOptionElement(code, name));
            }
            const taxed = this.form.checkBox("value-added-tax-checkbox", { property: "VALUE_ADDED_TAX_ENABLED",
                get: (): boolean => controller.isValueAddedTaxEnabled(), set: (enabled): void => controller.setValueAddedTaxEnabled(enabled === true) });
            FormControls.show(controller.isPropertyEditable("VALUE_ADDED_TAX_ENABLED"), [Dom.parentOf(taxed)]);
            const show = (): void => {
                const currency = controller.getCurrency();
                // a currency that isn't listed shows none
                select.selectedIndex = codes.indexOf(currency == null ? "" : currency);
                taxed.disabled = currency == null;
            };
            show();
            this.registerEventListener(select, "change", (): void => controller.setCurrency(select.value.length === 0 ? null : select.value));
            this.form.onChange("CURRENCY", show);
        });
    }

    private initChecks(): void {
        const controller = this.controller;
        this.check("navigation-panel-checkbox", "NAVIGATION_PANEL_VISIBLE", controller.isNavigationPanelVisible(), (visible): void => controller.setNavigationPanelVisible(visible));
        this.check("editing-in-3D-view-checkbox", "EDITING_IN_3D_VIEW_ENABLED", controller.isEditingIn3DViewEnabled(), (enabled): void => controller.setEditingIn3DViewEnabled(enabled));
        this.check("aerial-view-centered-on-selection-checkbox", "AERIAL_VIEW_CENTERED_ON_SELECTION_ENABLED", controller.isAerialViewCenteredOnSelectionEnabled(),
            (enabled): void => controller.setAerialViewCenteredOnSelectionEnabled(enabled));
        this.check("observer-camera-selected-at-change-checkbox", "OBSERVER_CAMERA_SELECTED_AT_CHANGE", controller.isObserverCameraSelectedAtChange(),
            (selected): void => controller.setObserverCameraSelectedAtChange(selected));
        this.check("magnetism-checkbox", "MAGNETISM_ENABLED", controller.isMagnetismEnabled(), (enabled): void => controller.setMagnetismEnabled(enabled));
        this.check("grid-checkbox", "GRID_VISIBLE", controller.isGridVisible(), (visible): void => controller.setGridVisible(visible));
    }

    private initFont(): void {
        const controller = this.controller;
        const select = this.form.select("default-font-name-select");
        this.row("DEFAULT_FONT_NAME", select, (): void => {
            let names: string[] = [];
            const show = (): void => {
                const name = controller.getDefaultFontName();
                select.selectedIndex = names.indexOf(name == null ? UserPreferencesDialog.SYSTEM_FONT : name);
            };
            CoreTools.loadAvailableFontNames((fonts): void => {
                names = [UserPreferencesDialog.SYSTEM_FONT].concat(fonts);
                for (const name of names) {
                    const label = name === UserPreferencesDialog.SYSTEM_FONT ? this.getLocalizedLabelText("FontNameComboBox", "systemFontName") : name;
                    select.appendChild(JSComponent.createOptionElement(name, label));
                }
                show();
            });
            this.form.onChange("DEFAULT_FONT_NAME", show);
            this.registerEventListener(select, "change", (): void => controller.setDefaultFontName(select.value === UserPreferencesDialog.SYSTEM_FONT ? null : select.value));
        });
    }

    private initFurnitureIcons(): void {
        const controller = this.controller;
        const catalog = this.radioButton("furniture-icon-radio", "catalog");
        const topView = this.radioButton("furniture-icon-radio", "topView");
        const sizes = this.form.select("icon-size-select");
        this.row("FURNITURE_VIEWED_FROM_TOP", topView, (): void => {
            topView.checked = controller.isFurnitureViewedFromTop();
            catalog.checked = !topView.checked;
            for (const size of UserPreferencesDialog.ICON_SIZES) {
                sizes.appendChild(JSComponent.createOptionElement(String(size), size + "\u00d7" + size, controller.getFurnitureModelIconSize() === size));
            }
            const enable = (): void => {
                sizes.disabled = !topView.checked;
            };
            enable();
            this.registerEventListener([catalog, topView], "change", enable);
            this.changes.push((): void => {
                controller.setFurnitureViewedFromTop(topView.checked);
                if (topView.checked) {
                    controller.setFurnitureModelIconSize(Number(sizes.value));
                }
            });
        });
    }

    private initRooms(): void {
        const controller = this.controller;
        const colored = this.radioButton("room-rendering-radio", "floorColorOrTexture");
        this.row("ROOM_FLOOR_COLORED_OR_TEXTURED", colored, (): void => {
            colored.checked = controller.isRoomFloorColoredOrTextured();
            this.radioButton("room-rendering-radio", "monochrome").checked = !colored.checked;
            this.changes.push((): void => controller.setRoomFloorColoredOrTextured(colored.checked));
        });
    }

    private initWallPattern(): void {
        const controller = this.controller;
        const element = this.form.element("new-wall-pattern-select");
        this.row("NEW_WALL_PATTERN", element, (): void => {
            const patterns = new PatternDrawings(this.preferences);
            element.classList.add("wall-pattern-combo-box");
            this.form.comboBox("new-wall-pattern-select", patterns, { property: "NEW_WALL_PATTERN",
                get: (): string | null => {
                    const newWallPattern = controller.getNewWallPattern();
                    const pattern = newWallPattern == null ? controller.getWallPattern() : newWallPattern;
                    return pattern == null ? null : PatternDrawings.address(pattern);
                },
                set: (address): void => controller.setNewWallPattern(patterns.pattern(address)) });
        });
    }

    private initSizes(): void {
        const controller = this.controller;
        this.size("new-wall-thickness-input", "NEW_WALL_THICKNESS", 1, 1, controller.getNewWallThickness(), (thickness): void => controller.setNewWallThickness(thickness));
        this.size("new-wall-height-input", "NEW_WALL_HEIGHT", 20, 16, controller.getNewWallHeight(), (height): void => controller.setNewWallHeight(height));
        this.size("new-floor-thickness-input", "NEW_FLOOR_THICKNESS", 1, 1, controller.getNewFloorThickness(), (thickness): void => controller.setNewFloorThickness(thickness));
    }

    /** Makes the spinner of a length in the chosen unit, that steps by <code>metricSteps</code> of centimeters or <code>inchSteps</code> of inches. */
    private size(name: string, property: UserPreferencesController.Property, metricSteps: number, inchSteps: number, value: number, set: (value: number) => void): void {
        const element = this.form.element(name);
        this.row(property, element, (): void => {
            const spinner = new JSSpinner(this.preferences, element, { value, minimum: 0, maximum: UserPreferencesDialog.LARGEST_LENGTH });
            const showUnit = (): void => {
                const chosen = this.controller.getUnit();
                const unit = chosen == null ? this.preferences.getLengthUnit() : chosen;
                spinner.setStepSize(unit.isMetric() ? LengthUnit.CENTIMETER.getStepSize() * metricSteps : LengthUnit.INCH.getStepSize() * inchSteps);
                spinner.setMinimum(unit.getMinimumLength());
                if (Number(spinner.getValue()) < unit.getMinimumLength()) {
                    spinner.setValue(unit.getMinimumLength());
                }
                spinner.setFormat(unit.getFormat());
            };
            showUnit();
            this.form.onChange("UNIT", showUnit);
            this.changes.push((): void => set(Number(spinner.getValue())));
        });
    }

    private check(name: string, property: UserPreferencesController.Property, checked: boolean, set: (checked: boolean) => void): void {
        const checkBox = this.form.input(name);
        this.row(property, checkBox, (): void => {
            checkBox.checked = checked;
            this.changes.push((): void => set(checkBox.checked));
        });
    }

    private radioButton(group: string, value: string): HTMLInputElement {
        const query = "[name='" + group + "'][value='" + value + "']";
        return FormControls.asInput(this.form.find(query), query);
    }

    /** Fills the row of <code>control</code> if its preference can be changed, or hides it. */
    private row(property: UserPreferencesController.Property, control: HTMLElement, fill: () => void): void {
        if (this.controller.isPropertyEditable(property)) {
            fill();
        } else {
            this.hideRow(control);
        }
    }

    /** Hides the cell of <code>control</code> and its label. */
    private hideRow(control: HTMLElement): void {
        let cell = control;
        while (!Dom.parentOf(cell).classList.contains("user-preferences-dialog")) {
            cell = Dom.parentOf(cell);
        }
        FormControls.show(false, [cell, FormControls.before(cell)]);
    }
}
