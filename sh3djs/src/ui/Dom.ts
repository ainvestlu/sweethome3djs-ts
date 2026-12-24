/*
 * Dom.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): the helpers that build the page's elements with no HTML text (the page-code wave, plan 6, Task 2, ruling P6-C).
 */

/**
 * Builds elements from <code>createElement</code> and text nodes, never from HTML text, and Swing's <code>&lt;html&gt;</code> labels from the nodes
 * of <code>SwingHtml</code>. A name that comes from a home, a texture or a level is always given as a string child, which becomes a text node.
 */
namespace Dom {
    /**
     * The properties <code>element</code> sets. <code>name</code>, <code>type</code>, <code>value</code>, <code>htmlFor</code> (the <code>for</code>
     * attribute), <code>disabled</code> and <code>checked</code> are written as content attributes, which is what they are on an element that is just
     * made (the <code>value</code> of an <code>input</code>, <code>button</code> or <code>option</code>; a <code>select</code> or a <code>textarea</code>
     * takes its value from its options or its text).
     */
    export interface Props {
        className?: string;
        name?: string;
        /** The <code>data-name</code> attribute, by which the code of a page finds an element of a template. */
        dataName?: string;
        type?: string;
        title?: string;
        value?: string;
        id?: string;
        htmlFor?: string;
        role?: string;
        /** The <code>aria-label</code> attribute. */
        ariaLabel?: string;
        disabled?: boolean;
        checked?: boolean;
        tabIndex?: number;
    }

    /** The class of a <code>font</code> element of a label, by its <code>size</code> (the browser's own sizes of <code>-2</code> and <code>-1</code>: x-small and small). */
    const FONT_SIZE_CLASSES: { [size: string]: string } = { "-2": "swing-font-minus-2", "-1": "swing-font-minus-1" };

    /** The attributes of a label's element that are written as they are (the others are checked: <code>href</code>, <code>src</code>, <code>size</code>, <code>face</code>, <code>class</code>). */
    const PLAIN_ATTRIBUTES: string[] = ["colspan", "rowspan", "valign", "align"];

    /**
     * Makes an element of <code>tag</code> with the given properties and children: a string child is a text node, a node is appended as it is.
     */
    export function element<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Props, children?: (Node | string)[]): HTMLElementTagNameMap[K] {
        const created = document.createElement(tag);
        if (props !== undefined) {
            assign(created, props);
        }
        if (children !== undefined) {
            append(created, children);
        }
        return created;
    }

    /** Removes every child of <code>element</code>. */
    export function clear(element: Element): void {
        element.textContent = "";
    }

    /**
     * Appends to <code>parent</code> what Swing shows of <code>label</code>: its text, its line breaks and the elements of <code>SwingHtml</code>'s allowlist
     * (a link opens in a new tab and carries <code>rel="noopener noreferrer"</code>; an image keeps its <code>src</code> only on the page's own origin; a font's
     * size and face become classes of the stylesheet). A label that is not HTML is one text node. Nothing in a label is ever read as markup.
     */
    export function swingLabel(parent: Element, label: string): void {
        for (const node of SwingHtml.parse(label)) {
            parent.appendChild(build(parent.ownerDocument, node));
        }
    }

    function assign(created: HTMLElement, props: Props): void {
        if (props.className !== undefined) {
            created.className = props.className;
        }
        if (props.id !== undefined) {
            created.id = props.id;
        }
        if (props.title !== undefined) {
            created.title = props.title;
        }
        if (props.tabIndex !== undefined) {
            created.tabIndex = props.tabIndex;
        }
        const attributes: [string, string | undefined][] = [["name", props.name], ["data-name", props.dataName], ["type", props.type], ["value", props.value],
            ["for", props.htmlFor], ["role", props.role], ["aria-label", props.ariaLabel]];
        for (const [name, value] of attributes) {
            if (value !== undefined) {
                created.setAttribute(name, value);
            }
        }
        const flags: [string, boolean | undefined][] = [["disabled", props.disabled], ["checked", props.checked]];
        for (const [name, on] of flags) {
            if (on === true) {
                created.setAttribute(name, "");
            }
        }
    }

    function append(parent: Element, children: (Node | string)[]): void {
        for (const child of children) {
            parent.appendChild(typeof child === "string" ? parent.ownerDocument.createTextNode(child) : child);
        }
    }

    function build(document: Document, node: SwingHtml.Node): Node {
        if (node.kind === "text") {
            return document.createTextNode(node.text);
        }
        if (node.kind === "break") {
            return document.createElement("br");
        }
        const built = document.createElement(node.kind);
        const attributes = node.attributes;
        if (attributes !== undefined) {
            attribute(document, built, node.kind, attributes);
        }
        append(built, node.children.map((child: SwingHtml.Node): Node => build(document, child)));
        return built;
    }

    function attribute(document: Document, built: HTMLElement, tag: SwingHtml.Tag, attributes: SwingHtml.Attributes): void {
        const classes: string[] = [];
        if (attributes["class"] !== undefined) {
            classes.push(attributes["class"]);
        }
        if (attributes["size"] !== undefined && Object.prototype.hasOwnProperty.call(FONT_SIZE_CLASSES, attributes["size"])) {
            classes.push(FONT_SIZE_CLASSES[attributes["size"]]);
        }
        if (attributes["face"] === "sans-serif") {
            classes.push("swing-font-sans-serif");
        }
        if (classes.length > 0) {
            built.className = classes.join(" ");
        }
        for (const name of PLAIN_ATTRIBUTES) {
            if (attributes[name] !== undefined) {
                built.setAttribute(name, attributes[name]);
            }
        }
        if (tag === "a" && attributes["href"] !== undefined) {
            built.setAttribute("href", attributes["href"]);
            built.setAttribute("target", "_blank");
            built.setAttribute("rel", "noopener noreferrer");
        }
        if (tag === "img" && attributes["src"] !== undefined && isOnOwnOrigin(document, attributes["src"])) {
            built.setAttribute("src", attributes["src"]);
        }
    }

    /** Tells whether <code>url</code>, read against the page, is on the page's own origin. */
    function isOnOwnOrigin(document: Document, url: string): boolean {
        try {
            return new URL(url, document.baseURI).origin === new URL(document.baseURI).origin;
        } catch {
            return false;
        }
    }
}
