/*
 * SpinnerModel.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): what the page's spinner decides with no DOM (the page-code wave, plan 6, Task 10, ruling P6-B): how a typed text is read, whether
 * the value is within its limits, how a step changes the value and how a value is written. The decisions are those of the base toolkit.js
 * (`git show 78d70cf7:sh3djs/src/toolkit.js`, JSSpinner :1479-1905: the input and blur listeners in the constructor, parseValueFromInput :1740, the buttons :1801), and for the step those of Java's <code>javax.swing.SpinnerNumberModel</code> (see <code>step</code>).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The logic half of <code>JSSpinner</code>.
 */
namespace SpinnerModel {
    /** What a text typed in a spinner is: a value, none (an empty nullable spinner), or text that is not a complete value. */
    export type Parsed = number | null | "invalid";

    /**
     * Returns the value typed in <code>text</code>: the whole text must be read by <code>format</code> (the base's <code>input</code> listener turned the text red when the parse
     * position stopped short of its end). An empty text is none for a nullable spinner and not a value for the others; a text of spaces is not a value.
     */
    export function parse(text: string, format: Format, nullable: boolean): Parsed {
        if (text === "") {
            return nullable ? null : "invalid";
        }
        const position = new ParsePosition(0);
        const value = format.parse(text, position);
        return value == null || position.getIndex() !== text.length ? "invalid" : value;
    }

    /**
     * Returns what the base's <code>input</code> listener read from <code>text</code>: the spinner's <code>current</code> value for an empty text that a non nullable spinner
     * cannot take (it is neither an error nor a change), else <code>parse</code>.
     */
    export function read(text: string, format: Format, nullable: boolean, current: number | null | undefined): Parsed | undefined {
        return text === "" && !nullable ? current : parse(text, format, nullable);
    }

    /**
     * Returns the value a spinner takes when it loses the focus (the base's <code>blur</code> listener): what <code>format</code> reads at the start of <code>text</code>, even
     * when some text follows ("12abc" is 12), and <code>null</code> for a blank text or one that starts with no value.
     */
    export function parseLeading(text: string, format: Format): number | null {
        return text.trim() === "" ? null : format.parse(text, new ParsePosition(0));
    }

    /**
     * Returns <code>true</code> if what a spinner read (<code>parsed</code>) can become its value: a value within the limits, or none for a nullable spinner. The page showed
     * any other text in red and kept the value.
     */
    export function isValid(parsed: Parsed | undefined, nullable: boolean, minimum: number | null | undefined, maximum: number | null | undefined): parsed is number | null | undefined {
        if (parsed === "invalid" || (parsed == null && !nullable)) {
            return false;
        }
        return withinLimits(parsed === undefined ? null : parsed, minimum, maximum);
    }

    /**
     * Returns <code>true</code> if <code>value</code> is at least <code>minimum</code> and at most <code>maximum</code>, a limit that is <code>null</code> or <code>undefined</code>
     * being no limit. No value is compared as 0 (the base's <code>null < minimum</code>), so a nullable spinner whose minimum is above 0 shows an empty text as out of its limits.
     */
    export function withinLimits(value: number | null, minimum: number | null | undefined, maximum: number | null | undefined): boolean {
        const compared = value == null ? 0 : value;
        return !(minimum != null && compared < minimum) && !(maximum != null && compared > maximum);
    }

    /** Returns the limit a spinner is given: <code>limit</code> when it is a number, nothing for an absent one (the base ignored a limit <code>parseFloat</code> read as NaN). */
    export function limitOf(limit: number | null | undefined): number | undefined {
        return limit != null && !isNaN(limit) ? limit : undefined;
    }

    /** Returns the step a spinner is given: <code>stepSize</code> when it is a number, else 1. */
    export function stepSizeOf(stepSize: number | null | undefined): number {
        return stepSize != null && !isNaN(stepSize) ? stepSize : 1;
    }

    /**
     * Throws when <code>minimum</code> is above <code>maximum</code> (both given).
     */
    export function checkLimits(minimum: number | null | undefined, maximum: number | null | undefined): void {
        if (minimum != null && maximum != null && minimum > maximum) {
            throw new Error("JSSpinner: minimum is not below maximum - minimum = " + minimum + " maximum = " + maximum);
        }
    }

    /** Returns the value of a spinner that has none: 0, kept within its limits. */
    export function defaultValue(minimum: number | null | undefined, maximum: number | null | undefined): number {
        let value = 0;
        if (minimum != null && minimum > value) {
            value = minimum;
        }
        if (maximum != null && maximum < value) {
            value = maximum;
        }
        return value;
    }

    /** Returns <code>value</code>, or the default value of a spinner when it has none. */
    export function valueOrDefault(value: number | null | undefined, minimum: number | null | undefined, maximum: number | null | undefined): number {
        return value == null ? defaultValue(minimum, maximum) : value;
    }

    /**
     * Returns the number a spinner is given: a <code>BigDecimal</code> becomes its double. Throws for anything but a number, <code>null</code> or <code>undefined</code>.
     */
    export function toNumber(value: unknown): number | null | undefined {
        const converted = value instanceof BigDecimal ? value.doubleValue() : value;
        if (converted == null) {
            return converted;
        }
        if (typeof converted !== "number") {
            throw new Error("JSSpinner: Expected values of type number");
        }
        return converted;
    }

    /**
     * Returns the value a spinner takes when it is given <code>value</code>: the number it converts to, the default value for none when the spinner is not nullable, and the
     * result kept within the limits (a nullable spinner keeps <code>null</code> and <code>undefined</code> as they are).
     */
    export function resolve(value: unknown, nullable: boolean, minimum: number | null | undefined, maximum: number | null | undefined): number | null | undefined {
        let resolved = toNumber(value);
        if (resolved == null && !nullable) {
            resolved = defaultValue(minimum, maximum);
        }
        if (resolved != null) {
            resolved = clamp(resolved, minimum, maximum);
        }
        return resolved;
    }

    /**
     * Returns what a spinner is given when it loses the focus: the number read at the start of its text, or, when the text holds none and the spinner is not nullable, its value
     * (its default value if it has none).
     */
    export function onBlur(typed: number | null, nullable: boolean, current: number | null | undefined, minimum: number | null | undefined, maximum: number | null | undefined): number | null {
        return typed == null && !nullable ? valueOrDefault(current, minimum, maximum) : typed;
    }

    /**
     * Returns a copy of <code>format</code> that writes no grouping separator, the format of a spinner being edited (a grouped number cannot be read back by the parse).
     */
    export function withoutGrouping(format: Format): Format {
        const copy = format.clone();
        if (copy instanceof NumberFormat) {
            copy.setGroupingUsed(false);
        }
        return copy;
    }

    /** Returns <code>value</code> brought to <code>minimum</code> or <code>maximum</code> when it is beyond one of them. */
    export function clamp(value: number, minimum: number | null | undefined, maximum: number | null | undefined): number {
        let clamped = value;
        if (minimum != null && clamped < minimum) {
            clamped = minimum;
        }
        if (maximum != null && clamped > maximum) {
            clamped = maximum;
        }
        return clamped;
    }

    /**
     * Returns the value <code>delta</code> steps of <code>stepSize</code> from <code>value</code> (+1 is the increment button, -1 the decrement one), kept within
     * <code>minimum</code> and <code>maximum</code>. A spinner with no value (or NaN) starts from its default value. The sum is a double as in Java's
     * <code>SpinnerNumberModel.incrValue</code>, which adds <code>stepSize.doubleValue() * (double)dir</code> to the value of a Double model (0.1 + 0.2 is 0.30000000000000004),
     * where Java answers <code>null</code> beyond a limit and the page keeps the limit.
     */
    export function step(value: number | null | undefined, delta: number, minimum: number | null | undefined, maximum: number | null | undefined, stepSize: number): number {
        const start = value == null || isNaN(value) ? defaultValue(minimum, maximum) : value;
        return clamp(start + stepSize * delta, minimum, maximum);
    }

    /**
     * Returns the text of <code>value</code> in <code>numberFormat</code>: nothing for no value.
     */
    export function format(value: number | null | undefined, numberFormat: Format): string {
        return value == null ? "" : numberFormat.format(value);
    }
}
