/*
 * TemplateText.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the place holders of the page's templates, with no DOM (the page-code wave, plan 6, Task 2, ruling P6-C).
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
}
