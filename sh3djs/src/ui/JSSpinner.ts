/*
 * Converted from Sweet Home 3D JS 7.5.2's toolkit.js (JSSpinner) on 2026-12-25, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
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
 * A spinner component with -+ buttons able to decrease / increase edited value. What a typed text and a step mean is <code>SpinnerModel</code>'s. A text that is not a value
 * gets the class <code>invalid</code>, which the stylesheet draws in <code>--wg-error</code> (the base wrote a red inline style).
 * @author Louis Grignon
 * @author Emmanuel Puybaret
 */
class JSSpinner extends JSComponent {
    private value: number | null | undefined = undefined;
    private nullable: boolean;
    private format: Format;
    private minimum: number | undefined;
    private maximum: number | undefined;
    private stepSize: number;
    private noGroupingFormat: Format | null = null;
    private lastFormat: Format | null = null;
    private readonly textInput: HTMLInputElement;
    private readonly incrementButton: HTMLButtonElement;
    private readonly decrementButton: HTMLButtonElement;

    /**
     * @param preferences the current user preferences
     * @param spanElement span element on which the spinner is installed
     * @param options
     * - format: number format to be used for this input - default to DecimalFormat for current content
     * - nullable: false if null/undefined is not allowed - default false
     * - value: initial value,
     * - minimum: minimum number value,
     * - maximum: maximum number value,
     * - stepSize: step between values when increment / decrement using UI - default 1
     */
    public constructor(preferences: UserPreferences, spanElement: HTMLElement, options?: JSSpinner.Options) {
        super(preferences, spanElement, true);
        if (spanElement.tagName.toUpperCase() !== "SPAN") {
            throw new Error("JSSpinner: please provide a span for the spinner to work - " + String(spanElement) + " is not a span");
        }
        const settings = options !== undefined ? options : {};
        SpinnerModel.checkLimits(settings.minimum, settings.maximum);
        this.minimum = SpinnerModel.limitOf(settings.minimum);
        this.maximum = SpinnerModel.limitOf(settings.maximum);
        this.stepSize = SpinnerModel.stepSizeOf(settings.stepSize);
        this.nullable = settings.nullable === true;
        this.format = settings.format instanceof Format ? settings.format : new DecimalFormat();

        spanElement.classList.add("spinner");

        this.textInput = document.createElement("input");
        this.textInput.type = "text";
        spanElement.appendChild(this.textInput);

        this.registerEventListener(this.textInput, "focus", (): void => this.updateUI());
        this.registerEventListener(this.textInput, "focusout", (): void => this.updateUI());
        this.registerEventListener(this.textInput, "input", (): void => {
            if (this.isFocused()) {
                const parsed = SpinnerModel.read(this.textInput.value, this.format, this.nullable, this.value);
                if (SpinnerModel.isValid(parsed, this.nullable, this.minimum, this.maximum)) {
                    this.setInvalid(false);
                    this.value = parsed;
                } else {
                    this.setInvalid(true);
                }
            }
        });
        this.registerEventListener(this.textInput, "blur", (): void => {
            const typed = SpinnerModel.parseLeading(this.textInput.value, this.format);
            this.setInvalid(false);
            this.setValue(typed == null && !this.nullable ? SpinnerModel.valueOrDefault(this.value, this.minimum, this.maximum) : typed);
        });

        this.incrementButton = JSSpinner.createButton("increment", "+");
        this.decrementButton = JSSpinner.createButton("decrement", "-");
        spanElement.appendChild(this.incrementButton);
        spanElement.appendChild(this.decrementButton);
        this.initIncrementDecrementButtons();

        this.setValue(settings.value);
    }

    private static createButton(attributeName: string, text: string): HTMLButtonElement {
        const button = document.createElement("button");
        button.setAttribute(attributeName, "");
        button.textContent = text;
        button.tabIndex = -1;
        return button;
    }

    /** The width of this spinner's span. */
    public get width(): string {
        return this.getHTMLElement().style.width;
    }

    public set width(width: string) {
        this.getHTMLElement().style.width = width;
    }

    /** The parent of this spinner's span. */
    public get parentElement(): HTMLElement | null {
        return this.getHTMLElement().parentElement;
    }

    /** The element before this spinner's span. */
    public get previousElementSibling(): Element | null {
        return this.getHTMLElement().previousElementSibling;
    }

    /** The style of this spinner's span. */
    public get style(): CSSStyleDeclaration {
        return this.getHTMLElement().style;
    }

    /**
     * Returns the value of this spinner.
     */
    public getValue(): number | null | undefined {
        return this.value;
    }

    /**
     * Sets the value of this spinner, a number (a <code>BigDecimal</code> becomes its double), kept within the minimum and the maximum.
     * @param value the value of this spinner
     */
    public setValue(value: unknown): void {
        let newValue = SpinnerModel.toNumber(value);
        if (newValue == null && !this.nullable) {
            newValue = SpinnerModel.defaultValue(this.minimum, this.maximum);
        }
        if (newValue != null) {
            newValue = SpinnerModel.clamp(newValue, this.minimum, this.maximum);
        }
        if (newValue != this.value) {
            this.value = newValue;
            this.updateUI();
        }
    }

    /**
     * Returns <code>true</code> if this spinner may contain no value.
     */
    public isNullable(): boolean {
        return this.nullable;
    }

    /**
     * @param nullable <code>true</code> if this spinner may contain no value
     */
    public setNullable(nullable: boolean): void {
        const containsNullValue = this.nullable && this.value == null;
        this.nullable = nullable;
        if (!nullable && containsNullValue) {
            this.value = SpinnerModel.defaultValue(this.minimum, this.maximum);
        }
    }

    /**
     * Returns the format used to format the value of this spinner.
     */
    public getFormat(): Format {
        return this.format;
    }

    /**
     * @param format format used to format the value of this spinner
     */
    public setFormat(format: Format): void {
        this.format = format;
        this.updateUI();
    }

    /**
     * Returns the minimum of this spinner.
     */
    public getMinimum(): number | undefined {
        return this.minimum;
    }

    /**
     * @param minimum minimum value of this spinner
     */
    public setMinimum(minimum: number | undefined): void {
        SpinnerModel.checkLimits(minimum, this.maximum);
        this.minimum = minimum;
    }

    /**
     * Returns the maximum of this spinner.
     */
    public getMaximum(): number | undefined {
        return this.maximum;
    }

    /**
     * @param maximum maximum value of this spinner
     */
    public setMaximum(maximum: number | undefined): void {
        SpinnerModel.checkLimits(this.minimum, maximum);
        this.maximum = maximum;
    }

    /**
     * Returns the step size of this spinner.
     */
    public getStepSize(): number {
        return this.stepSize;
    }

    /**
     * @param stepSize step size of this spinner
     */
    public setStepSize(stepSize: number): void {
        this.stepSize = stepSize;
    }

    /**
     * Returns the underlying input element.
     */
    public getInputElement(): HTMLInputElement {
        return this.textInput;
    }

    public addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void {
        this.textInput.addEventListener(type, listener, options);
    }

    public removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void {
        this.textInput.removeEventListener(type, listener, options);
    }

    /**
     * Refreshes UI for current state / options. For instance, if format has changed, displayed text is updated.
     */
    private updateUI(): void {
        this.textInput.value = SpinnerModel.format(this.value, this.isFocused() ? this.getEditingFormat() : this.format);
    }

    /**
     * Returns the format of this spinner without grouping, the one used while its text is edited; made again when the format changed.
     */
    private getEditingFormat(): Format {
        if (this.noGroupingFormat == null || this.lastFormat !== this.format) {
            this.lastFormat = this.format;
            this.noGroupingFormat = SpinnerModel.withoutGrouping(this.format);
        }
        return this.noGroupingFormat;
    }

    private isFocused(): boolean {
        return this.textInput === document.activeElement;
    }

    private setInvalid(invalid: boolean): void {
        if (invalid) {
            this.textInput.classList.add("invalid");
        } else {
            this.textInput.classList.remove("invalid");
        }
    }

    /**
     * Initializes the increment and decrement buttons and the related keystrokes.
     */
    private initIncrementDecrementButtons(): void {
        const stepValue = (delta: number): void => {
            this.setValue(SpinnerModel.step(this.value, delta, this.minimum, this.maximum, this.stepSize));
            this.fireInputEvent();
        };
        const incrementValue = (): void => stepValue(1);
        const decrementValue = (): void => stepValue(-1);

        // Repeat incrementValue / decrementValue every 80 ms with an initial delay of 400 ms
        // while mouse button kept pressed, and ensure at least one change is triggered for a short click
        const repeatAction = (ev: Event, button: HTMLButtonElement, action: () => void): void => {
            if (this.isFocused()) {
                ev.preventDefault(); // Prevent input from losing focus
            }
            let taskId = 0;
            const stopRepeatedTask = (): void => {
                clearTimeout(taskId);
                button.removeEventListener("mouseleave", stopRepeatedTask);
                button.removeEventListener("mouseup", stopRepeatedTask);
            };
            const clickAction = (): void => {
                clearTimeout(taskId);
                button.removeEventListener("click", clickAction);
                action();
            };
            button.addEventListener("click", clickAction);
            const repeatedTask = (): void => {
                action();
                taskId = setTimeout(repeatedTask, 80);
            };
            taskId = setTimeout((): void => {
                button.removeEventListener("click", clickAction);
                button.addEventListener("mouseleave", stopRepeatedTask);
                button.addEventListener("mouseup", stopRepeatedTask);
                repeatedTask();
            }, 400);
        };
        this.registerEventListener(this.incrementButton, "mousedown", (ev: Event): void => repeatAction(ev, this.incrementButton, incrementValue));
        this.registerEventListener(this.decrementButton, "mousedown", (ev: Event): void => repeatAction(ev, this.decrementButton, decrementValue));

        this.registerEventListener(this.textInput, "keydown", (ev: Event): void => {
            if (ev instanceof KeyboardEvent) {
                const keyStroke = KeyStrokes.getKeyStrokeForEvent(ev, "keydown");
                if (keyStroke.lastIndexOf(" UP") > 0) {
                    ev.stopImmediatePropagation();
                    incrementValue();
                } else if (keyStroke.lastIndexOf(" DOWN") > 0) {
                    ev.stopImmediatePropagation();
                    decrementValue();
                }
            }
        });
    }

    /**
     * Fires an "input" event on behalf of underlying text input.
     */
    private fireInputEvent(): void {
        this.textInput.dispatchEvent(new Event("input", { bubbles: true, cancelable: true }));
    }

    /**
     * Enables or disables this component.
     */
    public setEnabled(enabled: boolean): void {
        this.textInput.disabled = !enabled;
        this.incrementButton.disabled = !enabled;
        this.decrementButton.disabled = !enabled;
    }
}

namespace JSSpinner {
    /** What a spinner is made of: see the constructor. */
    export interface Options {
        format?: Format;
        nullable?: boolean;
        value?: number | BigDecimal | null;
        minimum?: number;
        maximum?: number;
        stepSize?: number;
    }
}
