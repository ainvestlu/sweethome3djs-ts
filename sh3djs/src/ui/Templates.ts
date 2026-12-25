/*
 * Templates.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the page's dialog skeletons, cloned and localized (the page-code wave, plan 6, Task 2, ruling P6-C).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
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

    /** Returns the <code>&lt;template&gt;</code> of the page whose id is <code>id</code>. */
    export function named(id: string): HTMLTemplateElement {
        const template = document.getElementById(id);
        if (!(template instanceof HTMLTemplateElement)) {
            throw new IllegalStateError("The page has no template " + id);
        }
        return template;
    }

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
                child = replaceText(parent, child, TemplateText.split(child.nodeValue, lookup));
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

    /**
     * Puts the pieces of a localized text in <code>parent</code>, where <code>node</code> is: a text node for each text, the nodes of <code>Dom.swingLabel</code> for each
     * Swing label (a label is built, never parsed). Returns the node the walk goes on from, <code>node</code> or the last one put.
     */
    function replaceText(parent: Node, node: ChildNode, parts: TemplateText.Part[]): ChildNode {
        if (parts.length === 1 && !parts[0].label) {
            node.nodeValue = parts[0].text;
            return node;
        }
        // the node and what follows it leave the parent, the pieces go in, then what followed comes back
        const following: ChildNode[] = [];
        for (let next = node.nextSibling; next != null; next = next.nextSibling) {
            following.push(next);
        }
        for (const moved of following) {
            parent.removeChild(moved);
        }
        parent.removeChild(node);
        let last: ChildNode | null = null;
        for (const part of parts) {
            if (part.label) {
                const holder = Dom.element("div");
                Dom.swingLabel(holder, part.text);
                while (holder.firstChild != null) {
                    last = holder.firstChild;
                    parent.appendChild(last);
                }
            } else {
                last = parent.appendChild(document.createTextNode(part.text));
            }
        }
        if (last == null) {
            // a label with nothing in it: an empty text node keeps the walk's place
            last = parent.appendChild(document.createTextNode(""));
        }
        for (const moved of following) {
            parent.appendChild(moved);
        }
        return last;
    }
}
