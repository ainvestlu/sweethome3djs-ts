/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSComboBox) on 2026-12-24, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * toolkit.js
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
 * A combo box component which allows any type of content (e.g. images). Which value a request selects and when two values are the same is <code>ComboBoxModel</code>'s.
 * @author Louis Grignon
 */
class JSComboBox extends JSComponent {
    /** The combo box whose selection panel is open, if any. */
    private static readonly opened: { comboBox: JSComboBox | null } = { comboBox: null };

    private readonly nullable: boolean;
    private readonly availableValues: unknown[];
    private readonly renderCell: (value: unknown, element: HTMLElement) => void;
    private readonly selectionChanged: ((newValue: unknown) => void) | undefined;
    private readonly button: HTMLButtonElement;
    private readonly preview: HTMLElement;
    private readonly selectionPanel: HTMLElement;
    private selectedItem: unknown = undefined;
    private closeSelectionPanelListener: (() => void) | null = null;

    /**
     * @param preferences the current user preferences
     * @param selectElement HTML element on which install this component
     * @param options
     * - nullable: false if null/undefined is not allowed - default false
     * - value: initial value - default undefined if nullable or first available value,
     * - availableValues: available values in this combo,
     * - renderCell: a function which builds displayed element for a given value - defaults to setting textContent to the value's text
     * - selectionChanged: called with new value when selected by user
     */
    public constructor(preferences: UserPreferences, selectElement: HTMLElement, options: JSComboBox.Options) {
        super(preferences, selectElement, true);

        if (options.availableValues.length <= 0) {
            throw new IllegalArgumentError("JSComboBox: No available values provided");
        }
        this.nullable = options.nullable === true;
        this.availableValues = options.availableValues;
        this.renderCell = options.renderCell !== undefined ? options.renderCell : (value: unknown, element: HTMLElement): void => {
            element.textContent = value == null ? "" : String(value);
        };
        this.selectionChanged = options.selectionChanged;

        selectElement.classList.add("combo-box");

        this.button = document.createElement("button");
        selectElement.appendChild(this.button);

        this.preview = document.createElement("div");
        this.preview.classList.add("preview");
        this.button.appendChild(this.preview);

        this.selectionPanel = this.initSelectionPanel();
        this.registerEventListener(this.button, "click", (ev: Event): void => {
            ev.stopImmediatePropagation();
            if (ev instanceof MouseEvent) {
                this.openSelectionPanel(ev.pageX, ev.pageY);
            }
        });

        this.setSelectedItem(options.value);
    }

    private initSelectionPanel(): HTMLElement {
        const selectionPanel = document.createElement("div");
        selectionPanel.classList.add("selection-panel");

        for (const value of this.availableValues) {
            const itemElement = document.createElement("div");
            this.renderCell(value, itemElement);
            this.registerEventListener(itemElement, "click", (): void => {
                this.selectedItem = value;
                this.updateUI();
                if (this.selectionChanged !== undefined) {
                    this.selectionChanged(this.selectedItem);
                }
            });
            selectionPanel.appendChild(itemElement);
        }

        this.getHTMLElement().appendChild(selectionPanel);
        this.registerEventListener(selectionPanel, "focusout", (): void => this.closeSelectionPanel());
        return selectionPanel;
    }

    /**
     * Returns the value selected in this combo box.
     */
    public getSelectedItem(): unknown {
        return this.selectedItem;
    }

    /**
     * Selects <code>selectedItem</code> in this combo box: the available value equal to it, else none (the first value when this combo box is not nullable).
     */
    public setSelectedItem(selectedItem: unknown): void {
        const selected = ComboBoxModel.select(this.availableValues, this.nullable, selectedItem);
        if (!ComboBoxModel.areEqual(selected, this.selectedItem)) {
            this.selectedItem = selected;
            this.updateUI();
        }
    }

    /**
     * Enables or disables this combo box.
     */
    public setEnabled(enabled: boolean): void {
        this.button.disabled = !enabled;
    }

    /**
     * Opens the combo box's selection panel.
     */
    private openSelectionPanel(pageX: number, pageY: number): void {
        if (JSComboBox.opened.comboBox != null) {
            JSComboBox.opened.comboBox.closeSelectionPanel();
        }

        const closeSelectionPanelListener = (): void => this.closeSelectionPanel();
        this.closeSelectionPanelListener = closeSelectionPanelListener;

        this.selectionPanel.style.display = "block";
        this.selectionPanel.style.opacity = "1";
        // (the base compared with `window.width`, which a window does not have: the panel is put where the click was, and that is kept)
        this.selectionPanel.style.left = pageX + "px";
        this.selectionPanel.style.top = (pageY + this.selectionPanel.clientHeight > window.innerHeight ? window.innerHeight - this.selectionPanel.clientHeight : pageY) + "px";
        window.addEventListener("click", closeSelectionPanelListener);
        JSComboBox.opened.comboBox = this;
    }

    /**
     * Closes the combo box's selection panel.
     */
    private closeSelectionPanel(): void {
        if (this.closeSelectionPanelListener != null) {
            window.removeEventListener("click", this.closeSelectionPanelListener);
        }
        this.selectionPanel.style.opacity = "0";
        this.selectionPanel.style.display = "none";
        this.closeSelectionPanelListener = null;
        JSComboBox.opened.comboBox = null;
    }

    /**
     * Closes currently displayed selection panel if any.
     * @return <code>true</code> if a panel was open
     */
    public static closeOpenedSelectionPanel(): boolean {
        if (JSComboBox.opened.comboBox != null) {
            JSComboBox.opened.comboBox.closeSelectionPanel();
            return true;
        }
        return false;
    }

    /**
     * Refreshes UI, i.e. preview of selected value.
     */
    public updateUI(): void {
        Dom.clear(this.preview);
        this.renderCell(this.getSelectedItem(), this.preview);
    }
}

namespace JSComboBox {
    /** What a combo box is made of: see the constructor. */
    export interface Options {
        nullable?: boolean;
        value?: unknown;
        availableValues: unknown[];
        renderCell?: (value: unknown, element: HTMLElement) => void;
        selectionChanged?: (newValue: unknown) => void;
    }
}
