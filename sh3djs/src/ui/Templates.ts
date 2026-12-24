/*
 * Templates.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the page's dialog skeletons, cloned and localized (the page-code wave, plan 6, Task 2, ruling P6-C).
 */

/**
 * The skeletons of the page's dialogs are <code>&lt;template&gt;</code> elements of <code>index.html</code>: they are cloned, never parsed from text. The place
 * holders <code>@{Class.key}</code> of a template are replaced by the localized text, in its text nodes and in its attributes <code>title</code>,
 * <code>placeholder</code>, <code>aria-label</code> and <code>value</code>, always as plain text: a localized string never becomes markup.
 */
namespace Templates {
    const LOCALIZED_ATTRIBUTES: string[] = ["title", "placeholder", "aria-label", "value"];
    const ELEMENT_NODE = 1;
    const TEXT_NODE = 3;

    /** Returns a copy of the content of <code>template</code> with its place holders replaced by the texts of <code>preferences</code>' language. */
    export function instantiate(template: HTMLTemplateElement, preferences: UserPreferences): DocumentFragment {
        const fragment = template.ownerDocument.importNode(template.content, true);
        localize(fragment, (resourceClass: string, key: string): string => ResourceAction.getLocalizedLabelText(preferences, resourceClass, key));
        return fragment;
    }

    function isElement(node: Node): node is Element {
        return node.nodeType === ELEMENT_NODE;
    }

    function localize(parent: Node, lookup: (resourceClass: string, key: string) => string): void {
        for (let child = parent.firstChild; child != null; child = child.nextSibling) {
            if (child.nodeType === TEXT_NODE && child.nodeValue != null) {
                child.nodeValue = TemplateText.substitute(child.nodeValue, lookup);
            } else if (isElement(child)) {
                for (const name of LOCALIZED_ATTRIBUTES) {
                    const value = child.getAttribute(name);
                    if (value != null) {
                        child.setAttribute(name, TemplateText.substitute(value, lookup));
                    }
                }
                localize(child, lookup);
            }
        }
    }
}
