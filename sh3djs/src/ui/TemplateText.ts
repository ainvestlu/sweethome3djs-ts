/*
 * TemplateText.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the place holders of the page's templates, with no DOM (the page-code wave, plan 6, Task 2, ruling P6-C).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * The place holders of a template's text. A place holder is <code>@{Class.key}</code>, the one <code>JSComponent.substituteWithLocale</code> of the page's toolkit
 * replaces: the characters of the name are letters, digits, underscores and points, the resource class is what comes before its first point and the key
 * is the rest.
 */
namespace TemplateText {
    const PLACE_HOLDER = /@\{([a-zA-Z0-9_.]+)\}/g;

    /**
     * Returns <code>text</code> with every place holder replaced by the text <code>lookup</code> returns for its resource class and its key
     * (<code>@{C.d.e}</code> asks for <code>("C", "d.e")</code>). A <code>@{</code> that does not close, or that holds other characters, stays as written.
     */
    export function substitute(text: string, lookup: (resourceClass: string, key: string) => string): string {
        return text.replace(PLACE_HOLDER, (placeHolder: string, name: string): string => {
            const point = name.indexOf(".");
            return lookup(name.substring(0, point), name.substring(point + 1));
        });
    }

    /** A piece of a text with its place holders replaced: a text, or the value of a place holder that is a Swing <code>&lt;html&gt;</code> label. */
    export interface Part {
        text: string;
        label: boolean;
    }

    /**
     * Returns <code>text</code> with its place holders replaced, in pieces: the value of a place holder that is an HTML label (<code>SwingHtml.isHtml</code>) is a piece of its own,
     * marked as a label, which the page shows as Swing does; everything else (the text around it, the value of a place holder that is plain text) is joined in text pieces.
     * A text with no label is one piece, the one <code>substitute</code> returns. The pieces are never empty, except the one piece of an empty text.
     */
    export function split(text: string, lookup: (resourceClass: string, key: string) => string): Part[] {
        const parts: Part[] = [];
        let literal = "";
        let from = 0;
        text.replace(PLACE_HOLDER, (placeHolder: string, name: string, offset: number): string => {
            const point = name.indexOf(".");
            const value = lookup(name.substring(0, point), name.substring(point + 1));
            literal += text.substring(from, offset);
            from = offset + placeHolder.length;
            if (SwingHtml.isHtml(value)) {
                if (literal !== "") {
                    parts.push({ text: literal, label: false });
                    literal = "";
                }
                parts.push({ text: value, label: true });
            } else {
                literal += value;
            }
            return placeHolder;
        });
        literal += text.substring(from);
        if (literal !== "" || parts.length === 0) {
            parts.push({ text: literal, label: false });
        }
        return parts;
    }
}
