/*
 * SwingHtml.ts
 *
 * Written for sweethome3djs-ts (docs/FORK.md): Swing's <html> labels as a tree of nodes, with no DOM (the page-code wave, plan 6, Task 2, ruling P6-C).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */

/**
 * Reads the labels of the localization files that hold Swing's <code>&lt;html&gt;</code> markup (a label is HTML for Swing when it starts with <code>&lt;html&gt;</code>
 * in any case, <code>javax.swing.plaf.basic.BasicHTML.isHTMLString</code>) and returns what they say as nodes, never as text to parse again: the page builds elements
 * from them (<code>Dom.swingLabel</code>), so a label never runs markup.
 *
 * The tags kept are the ones the 22 localization files use (the survey of the plan, <code>docs/REFACTOR.md</code>, P6-T1-4): the allowlist <code>Tag</code>.
 * <code>html</code> is the wrapper (dropped, its children kept) and <code>style</code> is dropped with its text (a CSS block is not for the person to read).
 * Any other tag loses its tag and keeps its text, <code>script</code> included, and a closing tag that closes nothing is ignored. Of the attributes only the ones
 * that are safe and that the labels use stay, checked one by one (<code>class</code>, <code>colspan</code>, <code>rowspan</code>, <code>valign</code>, <code>align</code>,
 * <code>href</code> of an <code>http:</code> or <code>https:</code> link, the <code>src</code> of an image, which its caller still checks, and the <code>size</code>
 * and <code>face</code> of a font); an <code>on*</code> attribute never stays. The five entities of HTML and the numeric ones are decoded to text.
 */
namespace SwingHtml {
    /** The tags that become elements. */
    export type Tag = "b" | "i" | "p" | "ul" | "ol" | "li" | "h1" | "h2" | "center" | "hr" | "table" | "tr" | "td" | "span" | "font" | "a" | "img";

    /** The attributes of an element that were kept, by name. */
    export interface Attributes {
        [name: string]: string;
    }

    /** A run of text, as the person reads it. */
    export interface TextNode {
        kind: "text";
        text: string;
    }

    /** A line break (<code>&lt;br&gt;</code>). */
    export interface BreakNode {
        kind: "break";
    }

    /** An element of the allowlist, with its children (none for <code>hr</code> and <code>img</code>) and, when it has any, its attributes. */
    export interface ElementNode {
        kind: Tag;
        children: Node[];
        attributes?: Attributes;
    }

    export type Node = TextNode | BreakNode | ElementNode;

    interface TextToken {
        type: "text";
        text: string;
    }

    interface TagToken {
        type: "open" | "close";
        name: string;
        /** The attributes as written, in order (names in lower case, values with their entities decoded). */
        attributes: [string, string][];
    }

    type Token = TextToken | TagToken;

    const ELEMENTS: Tag[] = ["b", "i", "p", "ul", "ol", "li", "h1", "h2", "center", "hr", "table", "tr", "td", "span", "font", "a", "img"];
    /** The tags with no content and no closing tag. */
    const VOID: string[] = ["hr", "img"];
    /**
     * The elements an opening tag closes when it finds one of the same tag open (<code>&lt;p&gt;a&lt;p&gt;b</code> is two paragraphs, as Swing's HTML 3.2 reads it),
     * and the elements that stop that search.
     */
    const IMPLIED_END: { [tag: string]: string[] } = {
        li: ["ul", "ol", "table"],
        p: ["li", "td", "ul", "ol", "table"],
        td: ["tr", "table"],
        tr: ["table"]
    };

    const TAG = /<(\/?)([A-Za-z][A-Za-z0-9]*)((?:\s+[^\s"'<>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>]+))?)*)\s*\/?>/g;
    const ATTRIBUTE = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g;
    const ENTITY = /&(#?)([A-Za-z0-9]+);/g;
    const NAMED_ENTITIES: { [name: string]: string } = { lt: "<", gt: ">", amp: "&", quot: "\"", apos: "'", nbsp: "\u00a0" };

    /** The attributes kept, with the tags that may have each and what a value must look like. */
    const ATTRIBUTE_RULES: { [name: string]: { tags: Tag[] | null; valid: RegExp } } = {
        "class": { tags: null, valid: /^[A-Za-z0-9_-]+(?: [A-Za-z0-9_-]+)*$/ },
        align: { tags: ["p", "h1", "h2", "table", "tr", "td"], valid: /^(?:left|center|right|justify)$/ },
        valign: { tags: ["table", "tr", "td"], valid: /^(?:top|middle|bottom|baseline)$/ },
        colspan: { tags: ["td"], valid: /^[1-9][0-9]{0,2}$/ },
        rowspan: { tags: ["td"], valid: /^[1-9][0-9]{0,2}$/ },
        href: { tags: ["a"], valid: /^https?:\/\/\S+$/i },
        src: { tags: ["img"], valid: /^\S{1,2000}$/ },
        size: { tags: ["font"], valid: /^[+-]?[1-7]$/ },
        face: { tags: ["font"], valid: /^[A-Za-z][A-Za-z -]{0,39}$/ }
    };

    /** The class of a <code>font</code> element of a label, by its <code>size</code> (the browser's own sizes of <code>-2</code> and <code>-1</code>: x-small and small). */
    const FONT_SIZE_CLASSES: { [size: string]: string } = { "-2": "swing-font-minus-2", "-1": "swing-font-minus-1" };

    /**
     * Returns the class list of an element with the given kept <code>attributes</code>: its own <code>class</code>, then the class of its font <code>size</code>
     * (<code>-2</code> and <code>-1</code>) and of its face <code>sans-serif</code>, which the stylesheet defines (no <code>style</code> attribute), or null when it has none.
     */
    export function classNameOf(attributes: Attributes): string | null {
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
        return classes.length > 0 ? classes.join(" ") : null;
    }

    /** Tells whether <code>url</code>, read against <code>base</code> (the page's address), is on the origin of <code>base</code>; an address that cannot be read is not. */
    export function isOnOrigin(url: string, base: string): boolean {
        try {
            return new URL(url, base).origin === new URL(base).origin;
        } catch {
            return false;
        }
    }

    /** Tells whether <code>label</code> is Swing's HTML: it starts with <code>&lt;html&gt;</code>, in any case. */
    export function isHtml(label: string): boolean {
        return label.length >= 6 && label.charAt(0) === "<" && label.charAt(5) === ">" && label.substring(1, 5).toLowerCase() === "html";
    }

    /**
     * Returns <code>text</code> with <code>&amp;</code>, <code>&lt;</code> and <code>&gt;</code> written as entities, so that a label that holds it as a parameter shows it as
     * the text it is: <code>parse</code> decodes the entities back to text and the tags of a name never become elements.
     */
    export function escape(text: string): string {
        return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    /**
     * Returns the label that <code>formatter</code> makes of <code>parameters</code> (the localized string of a message, given the names of a home, a file or a camera)
     * ready for <code>parse</code>: when it is an HTML label the parameters are given escaped, so that a name that holds a tag stays text; a label that is not HTML shows
     * them as they are.
     */
    export function format(formatter: (parameters: string[]) => string, parameters: string[]): string {
        const label = formatter(parameters);
        return isHtml(label) ? formatter(parameters.map(escape)) : label;
    }

    /**
     * Returns the nodes of <code>label</code>: a label that is not HTML is one text node, as it is.
     */
    export function parse(label: string): Node[] {
        if (!isHtml(label)) {
            return [{ kind: "text", text: label }];
        }
        const nodes: Node[] = [];
        const open: ElementNode[] = [];
        let inStyle = false;
        for (const token of tokenize(label)) {
            if (inStyle) {
                inStyle = !(token.type === "close" && token.name === "style");
            } else if (token.type === "text") {
                add(nodes, open, { kind: "text", text: token.text });
            } else if (token.type === "open") {
                const tag = tagOf(token.name);
                inStyle = token.name === "style";
                if (token.name === "br") {
                    add(nodes, open, { kind: "break" });
                } else if (tag != null) {
                    openElement(nodes, open, tag, token.attributes);
                }
            } else if (VOID.indexOf(token.name) < 0) {
                // a closing tag ends the nearest open element of its tag, and the ones inside it; with none open (or no element of that tag) it is ignored
                for (let i = open.length - 1; i >= 0; i--) {
                    if (open[i].kind === token.name) {
                        open.length = i;
                        break;
                    }
                }
            }
        }
        return nodes;
    }

    /**
     * Returns the text of <code>label</code> as an alert shows it: what <code>HomePane.showError</code> made of an HTML message, <code>message.replace(/&lt;\/?\w+(\s+\w+=["'][^"']+["'])*&gt;/g, " ")</code>
     * and every run of white space as one space, but with the entities decoded and a <code>style</code> block left out. A label that is not HTML comes back as it is.
     */
    export function toPlainText(label: string): string {
        if (!isHtml(label)) {
            return label;
        }
        let text = "";
        let inStyle = false;
        for (const token of tokenize(label)) {
            if (token.type === "text") {
                text += inStyle ? "" : token.text;
            } else {
                text += " ";
                if (token.name === "style") {
                    inStyle = token.type === "open";
                }
            }
        }
        return text.replace(/\s+/g, " ");
    }

    /** The tag of the allowlist named <code>name</code>, or null. */
    function tagOf(name: string): Tag | null {
        for (const tag of ELEMENTS) {
            if (tag === name) {
                return tag;
            }
        }
        return null;
    }

    function add(nodes: Node[], open: ElementNode[], node: Node): void {
        (open.length === 0 ? nodes : open[open.length - 1].children).push(node);
    }

    function openElement(nodes: Node[], open: ElementNode[], tag: Tag, written: [string, string][]): void {
        const boundaries = IMPLIED_END[tag];
        if (boundaries !== undefined) {
            for (let i = open.length - 1; i >= 0 && boundaries.indexOf(open[i].kind) < 0; i--) {
                if (open[i].kind === tag) {
                    open.length = i;
                    break;
                }
            }
        }
        const element: ElementNode = { kind: tag, children: [] };
        const attributes = keptAttributes(tag, written);
        if (attributes != null) {
            element.attributes = attributes;
        }
        add(nodes, open, element);
        if (VOID.indexOf(tag) < 0) {
            open.push(element);
        }
    }

    /** The attributes of <code>tag</code> that stay, the first of each name counting, or null when none does. */
    function keptAttributes(tag: Tag, written: [string, string][]): Attributes | null {
        const kept: Attributes = {};
        const read: string[] = [];
        let any = false;
        for (const [name, value] of written) {
            // the first attribute of a name is the one that counts, whether or not it is kept
            if (Object.prototype.hasOwnProperty.call(ATTRIBUTE_RULES, name) && read.indexOf(name) < 0) {
                read.push(name);
                const rule = ATTRIBUTE_RULES[name];
                const text = name === "class" ? value.trim().replace(/\s+/g, " ") : value.trim();
                if ((rule.tags == null || rule.tags.indexOf(tag) >= 0) && rule.valid.test(text)) {
                    kept[name] = text;
                    any = true;
                }
            }
        }
        return any ? kept : null;
    }

    /** Cuts <code>label</code> into its text and its tags: a <code>&lt;</code> that does not start a tag is text. */
    function tokenize(label: string): Token[] {
        const tokens: Token[] = [];
        let from = 0;
        TAG.lastIndex = 0;
        for (let match = TAG.exec(label); match != null; match = TAG.exec(label)) {
            if (match.index > from) {
                tokens.push({ type: "text", text: decode(label.substring(from, match.index)) });
            }
            tokens.push({ type: match[1] === "/" ? "close" : "open", name: match[2].toLowerCase(), attributes: attributesOf(match[3]) });
            from = match.index + match[0].length;
        }
        if (from < label.length) {
            tokens.push({ type: "text", text: decode(label.substring(from)) });
        }
        return tokens;
    }

    function attributesOf(written: string): [string, string][] {
        const attributes: [string, string][] = [];
        ATTRIBUTE.lastIndex = 0;
        for (let match = ATTRIBUTE.exec(written); match != null; match = ATTRIBUTE.exec(written)) {
            const value = match[2] !== undefined ? match[2] : match[3] !== undefined ? match[3] : match[4];
            attributes.push([match[1].toLowerCase(), value !== undefined ? decode(value) : ""]);
        }
        return attributes;
    }

    /** Returns <code>text</code> with the entities of HTML that a label uses decoded (<code>&amp;lt;</code>, <code>&amp;#233;</code>, <code>&amp;#xE9;</code>); any other stays as written. */
    function decode(text: string): string {
        return text.replace(ENTITY, (entity: string, hash: string, body: string): string => {
            if (hash === "") {
                return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body) ? NAMED_ENTITIES[body] : entity;
            }
            let point = NaN;
            if (/^[0-9]{1,7}$/.test(body)) {
                point = parseInt(body, 10);
            } else if (/^[xX][0-9a-fA-F]{1,6}$/.test(body)) {
                point = parseInt(body.substring(1), 16);
            }
            if (!(point > 0 && point <= 0x10ffff) || (point >= 0xd800 && point <= 0xdfff)) {
                return entity;
            }
            return point < 0x10000
                ? String.fromCharCode(point)
                : String.fromCharCode(0xd800 + Math.floor((point - 0x10000) / 0x400), 0xdc00 + (point - 0x10000) % 0x400);
        });
    }
}
