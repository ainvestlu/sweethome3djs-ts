/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (what its dialogs repeat) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * The controls of a dialog or a panel, each bound to a property of its controller: the control shows the property, using it changes the property,
 * and a change of the property is shown.
 * @author Renaud Pawlak
 * @author Emmanuel Puybaret
 */
class FormControls {
    private readonly component: JSComponent;
    private readonly source: JSComponent.PropertyChangeSource;
    private readonly panel: string;
    private readonly children: JSComponent[] = [];

    /**
     * @param component the dialog or the panel that holds the controls
     * @param source the controller whose properties they show
     * @param panel the resource class of the texts
     */
    public constructor(component: JSComponent, source: JSComponent.PropertyChangeSource, panel: string) {
        this.component = component;
        this.source = source;
        this.panel = panel;
    }

    /** Returns the element of the given name. */
    public element(name: string): HTMLElement {
        return FormControls.present(this.component.getElement(name), name);
    }

    /** Returns the first element <code>query</code> selects. */
    public find(query: string): HTMLElement {
        return FormControls.present(this.component.findElement(query), query);
    }

    /** Returns the input of the given name. */
    public input(name: string): HTMLInputElement {
        return FormControls.asInput(this.element(name), name);
    }

    /** Returns the button of the given name. */
    public button(name: string): HTMLButtonElement {
        return FormControls.typed(this.element(name), HTMLButtonElement, name);
    }

    /** Returns the drop-down list of the given name. */
    public select(name: string): HTMLSelectElement {
        return FormControls.typed(this.element(name), HTMLSelectElement, name);
    }

    /** Returns the first element <code>query</code> selects, a canvas. */
    public canvas(query: string): HTMLCanvasElement {
        return FormControls.typed(this.find(query), HTMLCanvasElement, query);
    }

    /** Returns the first element <code>query</code> selects, an image. */
    public image(query: string): HTMLImageElement {
        return FormControls.typed(this.find(query), HTMLImageElement, query);
    }

    /** Returns the text <code>key</code> of the panel. */
    public text(key: string, parameters?: unknown[]): string {
        return this.component.getLocalizedLabelText(this.panel, key, parameters);
    }

    /** Runs <code>listener</code> when one of <code>properties</code> changes. */
    public onChange(properties: string | readonly string[], listener: () => void): void {
        for (const property of typeof properties === "string" ? [properties] : properties) {
            this.component.registerPropertyChangeListener(this.source, property, listener);
        }
    }

    /** Binds the text field <code>name</code>: a blank text is none. */
    public textField(name: string, field: FormControls.Field<string | null>): HTMLInputElement {
        return this.bindText(name, field, (typed): string => typed);
    }

    /** Binds the text field <code>name</code>, without the spaces around its text: a blank text is none. */
    public trimmedTextField(name: string, field: FormControls.Field<string | null>): HTMLInputElement {
        return this.bindText(name, field, (typed): string => typed.trim());
    }

    private bindText(name: string, field: FormControls.Field<string | null>, read: (typed: string) => string): HTMLInputElement {
        const input = this.input(name);
        const show = (): void => {
            const text = field.get();
            const shown = text != null ? text : "";
            // a space being typed at the end stays
            if (read(input.value) !== shown) {
                input.value = shown;
            }
        };
        show();
        this.component.registerEventListener(input, "input", (): void => field.set(input.value.trim().length === 0 ? null : read(input.value)));
        this.onChange(field.property, show);
        return input;
    }

    /** Makes the drop-down list of drawings of the element <code>name</code>. */
    public comboBox<V>(name: string, options: FormControls.Drawings<V>, field: FormControls.Field<V | null, V>): JSComboBox<V> {
        const value = field.get();
        const comboBox = new JSComboBox<V>(this.component.getUserPreferences(), this.element(name), {
            nullable: value == null,
            value,
            availableValues: options.values,
            renderCell: options.draw,
            selectionChanged: (chosen): void => field.set(chosen),
        });
        this.onChange(field.property, (): void => comboBox.setSelectedItem(field.get()));
        return comboBox;
    }

    /** Writes in the element <code>name</code> the label <code>key</code>, which names the length unit. */
    public unitLabel(name: string, key: string, panel: string = this.panel): void {
        this.element(name).textContent = this.component.getLocalizedLabelText(panel, key, [this.component.getUserPreferences().getLengthUnit().getName()]);
    }

    /** Makes the spinner of the element <code>name</code>. */
    public spinner(name: string, options: JSSpinner.Options, field: FormControls.Field<number | null>): JSSpinner {
        const value = field.get();
        const spinner = new JSSpinner(this.component.getUserPreferences(), this.element(name), {
            format: options.format, minimum: options.minimum, maximum: options.maximum, stepSize: options.stepSize, nullable: value == null, value,
        });
        // a field that was empty can be emptied again
        let nullable = value == null;
        this.onChange(field.property, (): void => {
            const changed = field.get();
            nullable = nullable || changed == null;
            spinner.setNullable(nullable);
            spinner.setValue(changed);
        });
        this.component.registerEventListener(spinner.getInputElement(), "input", (): void => {
            const typed = spinner.getValue();
            field.set(typed == null ? null : typed);
        });
        return spinner;
    }

    /** Makes the spinner of a length, in the unit of the preferences. */
    public length(name: string, limits: FormControls.Limits, field: FormControls.Field<number | null>): JSSpinner {
        const unit = this.component.getUserPreferences().getLengthUnit();
        return this.spinner(name, { format: unit.getFormat(), stepSize: unit.getStepSize(), minimum: limits.minimum, maximum: limits.maximum }, field);
    }

    /** Binds the check box <code>name</code>. */
    public checkBox(name: string, field: FormControls.Field<boolean | null>): HTMLInputElement {
        const checkBox = this.input(name);
        const show = (): void => {
            checkBox.checked = field.get() === true;
        };
        show();
        this.component.registerEventListener(checkBox, "change", (): void => field.set(checkBox.checked));
        this.onChange(field.property, show);
        return checkBox;
    }

    /**
     * Binds the radio buttons <code>group</code>: <code>choices</code> gives what the button of each value chooses. A property that is
     * <code>undefined</code> leaves the buttons as they are.
     */
    public radioButtons<V>(group: string, choices: readonly FormControls.Choice<V>[], field: FormControls.Field<V | null | undefined, V>): HTMLInputElement[] {
        const buttons = choices.map((choice): HTMLInputElement => {
            const query = "[name='" + group + "'][value='" + choice.value + "']";
            const button = FormControls.asInput(this.find(query), query);
            this.component.registerEventListener(button, "change", (): void => {
                if (button.checked) {
                    field.set(choice.chosen);
                }
            });
            return button;
        });
        const show = (): void => {
            const chosen = field.get();
            if (chosen !== undefined) {
                buttons.forEach((button, index): void => {
                    button.checked = choices[index].chosen === chosen;
                });
            }
        };
        show();
        this.onChange(field.property, show);
        return buttons;
    }

    /** Puts a colour button in the element <code>name</code>; <code>title</code> is the key of its dialog's title. */
    public colorButton(name: string, title: string, field: FormControls.Field<number | null>): ColorButton {
        const button = new ColorButton(this.component.getUserPreferences(), { colorChanged: (color): void => field.set(color) });
        button.setColorDialogTitle(this.text(title));
        button.setColor(field.get());
        this.onChange(field.property, (): void => button.setColor(field.get()));
        this.component.attachChildComponent(name, button);
        this.children.push(button);
        return button;
    }

    /** Puts the view of a controller's texture, or of its baseboard, in the element <code>name</code>. */
    public child<C extends JSComponent>(name: string, view: View, type: abstract new (...args: never[]) => C): C {
        if (!(view instanceof type)) {
            throw new IllegalArgumentError("The view of " + name + " isn't one of this page");
        }
        this.component.attachChildComponent(name, view);
        this.children.push(view);
        return view;
    }

    /** Lets go what the controls opened and listen to. */
    public dispose(): void {
        for (const child of this.children) {
            child.dispose();
        }
    }

    /** Shows <code>elements</code>, or hides them. */
    public static show(shown: boolean, elements: readonly (HTMLElement | null)[]): void {
        for (const element of elements) {
            if (element != null) {
                element.style.display = shown ? "initial" : "none";
            }
        }
    }

    /** Returns the element before <code>element</code>, its label. */
    public static before(element: HTMLElement): HTMLElement {
        const label = element.previousElementSibling;
        if (!(label instanceof HTMLElement)) {
            throw new IllegalArgumentError("No label before this element");
        }
        return label;
    }

    /** Returns <code>element</code> as the input it is. */
    public static asInput(element: HTMLElement, name: string): HTMLInputElement {
        return FormControls.typed(element, HTMLInputElement, name);
    }

    /** Returns <code>element</code> as the kind of element the template makes it. */
    public static typed<E extends HTMLElement>(element: HTMLElement, type: abstract new () => E, name: string): E {
        if (!(element instanceof type)) {
            throw new IllegalArgumentError(name + " isn't the kind of element this form expects");
        }
        return element;
    }

    private static present(element: HTMLElement | null, name: string): HTMLElement {
        if (element == null) {
            throw new IllegalArgumentError("No element " + name + " in this form");
        }
        return element;
    }
}

namespace FormControls {
    /** A property of the controller: its name in the changes it tells (several when others change what is shown), what it is and how it's changed. */
    export interface Field<V, S = V> {
        readonly property: string | readonly string[];
        readonly get: () => V;
        readonly set: (value: S) => void;
    }

    /** The values of a list of drawings and how each is drawn (null for none). */
    export interface Drawings<V> {
        readonly values: V[];
        readonly draw: (value: V | null, element: HTMLElement) => void;
    }

    /** The limits of a length. */
    export interface Limits {
        readonly minimum: number;
        readonly maximum: number;
    }

    /** A radio button: its value in the page and what it chooses. */
    export interface Choice<V> {
        readonly value: string;
        readonly chosen: V;
    }

    /** Returns a setter that leaves an emptied field as it is, for a property that is never empty. */
    export function filled(set: (value: number) => void): (value: number | null) => void {
        return (value): void => {
            if (value != null) {
                set(value);
            }
        };
    }
}
