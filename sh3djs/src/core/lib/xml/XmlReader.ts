/*
 * Written for sweethome3djs-ts (docs/FORK.md, "The libraries wave"): the XML reader of Home.xml and COLLADA files, replacing
 * jsXmlSaxParser (Apache License 2.0), which fetched a document's external entities.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 */
/**
 * A non-validating, namespace-unaware SAX-style reader of XML 1.0 documents. It reads what OpenJDK's SAX parser reads, with
 * two rules of its own (docs/REFACTOR.md, L1-D): a DOCTYPE is refused, so no entity is ever declared or fetched, and the only
 * entities are <code>&amp;amp; &amp;lt; &amp;gt; &amp;quot; &amp;apos;</code> and character references. The time is linear in the
 * length of the text and no recursion follows the depth of the document.
 */
class XmlReader {
    // The characters XML 1.0 refuses in a document: C0 controls other than tab and line feed (a carriage return is already
    // gone), U+FFFE and U+FFFF, a high surrogate not followed by a low one, a low surrogate not preceded by a high one
    private static readonly INVALID_CHARACTER: RegExp = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/;
    // NameStartChar and NameChar of XML 1.0 (fifth edition) as ranges of code units, the astral planes apart (handled as pairs)
    private static readonly NAME_START_RANGES: number[] = [0x3A, 0x3A, 0x41, 0x5A, 0x5F, 0x5F, 0x61, 0x7A, 0xC0, 0xD6, 0xD8, 0xF6, 0xF8, 0x2FF,
        0x370, 0x37D, 0x37F, 0x1FFF, 0x200C, 0x200D, 0x2070, 0x218F, 0x2C00, 0x2FEF, 0x3001, 0xD7FF, 0xF900, 0xFDCF, 0xFDF0, 0xFFFD];
    private static readonly NAME_RANGES: number[] = [0x2D, 0x2E, 0x30, 0x39, 0xB7, 0xB7, 0x300, 0x36F, 0x203F, 0x2040];
    // The text of an XML declaration after "<?xml": the version first, then the optional encoding and standalone declarations
    private static readonly DECLARATION: RegExp = /^[ \t\n]+version[ \t\n]*=[ \t\n]*(?:"1\.[0-9]+"|'1\.[0-9]+')(?:[ \t\n]+encoding[ \t\n]*=[ \t\n]*(?:"[A-Za-z][A-Za-z0-9._-]*"|'[A-Za-z][A-Za-z0-9._-]*'))?(?:[ \t\n]+standalone[ \t\n]*=[ \t\n]*(?:"(?:yes|no)"|'(?:yes|no)'))?[ \t\n]*$/;
    private static readonly DIGITS: RegExp = /^0*[0-9]{1,7}$/;
    private static readonly HEXADECIMAL_DIGITS: RegExp = /^0*[0-9A-Fa-f]{1,6}$/;

    private readonly text: string;
    private readonly handler: DefaultHandler;
    private position: number = 0;

    private constructor(text: string, handler: DefaultHandler) {
        // A byte order mark is not part of the document; line ends are normalised before anything is read (XML 1.0, 2.11)
        this.text = text.charCodeAt(0) === 0xFEFF ? text.substring(1).replace(/\r\n?/g, "\n") : text.replace(/\r\n?/g, "\n");
        this.handler = handler;
    }

    /**
     * Reads <code>text</code> and calls the handler's events in document order.
     * @throws SAXException when the document is not well formed, holds a DOCTYPE or an entity other than the five predefined ones
     */
    public static parse(text: string, handler: DefaultHandler): void {
        new XmlReader(text, handler).read();
    }

    private read(): void {
        const invalid = XmlReader.INVALID_CHARACTER.exec(this.text);
        if (invalid != null) {
            this.position = invalid.index;
            throw this.error("The document holds a character XML does not allow");
        }
        this.handler.startDocument();
        this.declaration();
        this.miscellaneous();
        if (this.position >= this.text.length) {
            throw this.error("The document is empty: the root element is missing");
        }
        if (this.text.charAt(this.position) !== "<") {
            throw this.error("Text is not allowed before the root element");
        }
        this.elements();
        this.miscellaneous();
        if (this.position < this.text.length) {
            throw this.error("Content is not allowed after the root element");
        }
        this.handler.endDocument();
    }

    /** Reads the XML declaration, which only the very start of the document may hold. */
    private declaration(): void {
        if (!this.at("<?xml") || !XmlReader.isSpace(this.text.charCodeAt(5))) {
            return;
        }
        const end = this.text.indexOf("?>", 5);
        if (end < 0) {
            throw this.error("The XML declaration is not closed");
        }
        if (!XmlReader.DECLARATION.test(this.text.substring(5, end))) {
            throw this.error("The XML declaration is malformed");
        }
        this.position = end + 2;
    }

    /** Skips the whitespace, comments and processing instructions that may stand outside the root element. */
    private miscellaneous(): void {
        for (;;) {
            this.skipSpace();
            if (this.at("<!--")) {
                this.skipComment();
            } else if (this.at("<?")) {
                this.skipProcessingInstruction();
            } else {
                return;
            }
        }
    }

    /** Reads the root element and everything it holds, up to its end tag. */
    private elements(): void {
        const open: string[] = [];
        let pending = "";
        if (this.at("<!")) {
            throw this.refusedDeclaration();
        }
        if (this.at("</")) {
            throw this.error("The root element is missing");
        }
        this.startTag(open);
        while (open.length > 0) {
            if (this.position >= this.text.length) {
                throw this.error("The element <" + open[open.length - 1] + "> is not closed");
            }
            if (this.text.charAt(this.position) !== "<") {
                pending += this.characterData();
            } else if (this.at("<!--")) {
                this.skipComment();
            } else if (this.at("<![CDATA[")) {
                const end = this.text.indexOf("]]>", this.position + 9);
                if (end < 0) {
                    throw this.error("The CDATA section is not closed");
                }
                pending += this.text.substring(this.position + 9, end);
                this.position = end + 3;
            } else if (this.at("<?")) {
                this.skipProcessingInstruction();
            } else if (this.at("<!")) {
                throw this.refusedDeclaration();
            } else {
                pending = this.flush(pending);
                if (this.at("</")) {
                    this.endTag(open);
                } else {
                    this.startTag(open);
                }
            }
        }
    }

    private refusedDeclaration(): SAXException {
        return this.error(this.at("<!DOCTYPE") ? "A DOCTYPE is not allowed" : "Markup declarations are not allowed");
    }

    private flush(pending: string): string {
        if (pending.length > 0) {
            this.handler.characters(pending, 0, pending.length);
        }
        return "";
    }

    /** Reads a start tag or an empty-element tag (the cursor is on its "<"), calls the handler and pushes the name unless the tag is empty. */
    private startTag(open: string[]): void {
        this.position++;
        const name = this.name();
        const attributes = new Attributes();
        let empty = false;
        for (;;) {
            const separated = this.skipSpace();
            const c = this.text.charAt(this.position);
            if (c === ">") {
                this.position++;
                break;
            }
            if (c === "/") {
                if (this.text.charAt(this.position + 1) !== ">") {
                    throw this.error("A / in the tag <" + name + "> is not followed by >");
                }
                this.position += 2;
                empty = true;
                break;
            }
            if (!separated) {
                throw this.error("The tag <" + name + "> is not closed, or an attribute is not separated from the one before");
            }
            const attributeName = this.name();
            this.skipSpace();
            this.expect("=", "The attribute " + attributeName + " has no = sign");
            this.skipSpace();
            if (attributes.has(attributeName)) {
                throw this.error("The attribute " + attributeName + " is given twice in <" + name + ">");
            }
            attributes.add(attributeName, this.attributeValue(attributeName));
        }
        this.handler.startElement("", "", name, attributes);
        if (empty) {
            this.handler.endElement("", "", name);
        } else {
            open.push(name);
        }
    }

    /** Reads an end tag (the cursor is on its "<") and checks that it closes the innermost open element. */
    private endTag(open: string[]): void {
        const start = this.position;
        this.position += 2;
        const name = this.name();
        this.skipSpace();
        this.expect(">", "The end tag </" + name + " is not closed");
        const expected = open.pop();
        if (name !== expected) {
            this.position = start;
            throw this.error("The end tag </" + name + "> does not match the start tag <" + expected + ">");
        }
        this.handler.endElement("", "", name);
    }

    /** Reads a quoted attribute value: references expanded, tabs and line feeds read as spaces (XML 1.0, 3.3.3). */
    private attributeValue(attributeName: string): string {
        const quote = this.text.charAt(this.position);
        if (quote !== "\"" && quote !== "'") {
            throw this.error("The value of the attribute " + attributeName + " is not quoted");
        }
        const end = this.text.indexOf(quote, this.position + 1);
        if (end < 0) {
            throw this.error("The value of the attribute " + attributeName + " is not closed");
        }
        const raw = this.text.substring(this.position + 1, end);
        if (raw.indexOf("<") >= 0) {
            throw this.error("The value of the attribute " + attributeName + " holds a <");
        }
        const value = this.expand(raw.replace(/[\t\n]/g, " "));
        this.position = end + 1;
        return value;
    }

    /** Reads the text up to the next "<" with its references expanded. */
    private characterData(): string {
        const found = this.text.indexOf("<", this.position);
        const end = found < 0 ? this.text.length : found;
        const raw = this.text.substring(this.position, end);
        if (raw.indexOf("]]>") >= 0) {
            throw this.error("The sequence ]]> is not allowed in text");
        }
        const value = this.expand(raw);
        this.position = end;
        return value;
    }

    /** Replaces the references of <code>raw</code> (a piece of the document that starts at the cursor's line): the five entities and the character references. */
    private expand(raw: string): string {
        let ampersand = raw.indexOf("&");
        if (ampersand < 0) {
            return raw;
        }
        let result = "";
        let from = 0;
        while (ampersand >= 0) {
            const semicolon = raw.indexOf(";", ampersand);
            if (semicolon < 0) {
                throw this.error("A reference is not closed by a ;");
            }
            result += raw.substring(from, ampersand) + this.reference(raw.substring(ampersand + 1, semicolon));
            from = semicolon + 1;
            ampersand = raw.indexOf("&", from);
        }
        return result + raw.substring(from);
    }

    /** Returns the text of the reference <code>&amp;body;</code>. */
    private reference(body: string): string {
        switch (body) {
            case "amp":
                return "&";
            case "lt":
                return "<";
            case "gt":
                return ">";
            case "quot":
                return "\"";
            case "apos":
                return "'";
        }
        if (body.charAt(0) !== "#") {
            throw this.error("The entity &" + body + "; is not declared: only amp, lt, gt, quot and apos are known");
        }
        const hexadecimal = body.charAt(1) === "x";
        const digits = body.substring(hexadecimal ? 2 : 1);
        if (!(hexadecimal ? XmlReader.HEXADECIMAL_DIGITS : XmlReader.DIGITS).test(digits)) {
            throw this.error("The character reference &" + body + "; is malformed");
        }
        const code = parseInt(digits, hexadecimal ? 16 : 10);
        if (!(code === 0x9 || code === 0xA || code === 0xD || (code >= 0x20 && code <= 0xD7FF) || (code >= 0xE000 && code <= 0xFFFD) || (code >= 0x10000 && code <= 0x10FFFF))) {
            throw this.error("The character reference &" + body + "; is not a character XML allows");
        }
        if (code < 0x10000) {
            return String.fromCharCode(code);
        }
        return String.fromCharCode(0xD800 + ((code - 0x10000) >> 10), 0xDC00 + ((code - 0x10000) & 0x3FF));
    }

    /** Skips a comment (the cursor is on its "<!--"): "--" may only end it. */
    private skipComment(): void {
        const end = this.text.indexOf("--", this.position + 4);
        if (end < 0) {
            throw this.error("The comment is not closed");
        }
        if (this.text.charAt(end + 2) !== ">") {
            throw this.error("The string -- is not allowed in a comment");
        }
        this.position = end + 3;
    }

    /** Skips a processing instruction (the cursor is on its "<?"); its target may not be xml. */
    private skipProcessingInstruction(): void {
        this.position += 2;
        const target = this.name();
        if (target.toLowerCase() === "xml") {
            throw this.error("The processing instruction target xml is reserved: an XML declaration is only allowed at the start");
        }
        const end = this.text.indexOf("?>", this.position);
        if (end < 0) {
            throw this.error("The processing instruction is not closed");
        }
        if (end > this.position && !XmlReader.isSpace(this.text.charCodeAt(this.position))) {
            throw this.error("The processing instruction target " + target + " is not followed by a space");
        }
        this.position = end + 2;
    }

    /** Reads an XML name at the cursor. */
    private name(): string {
        const start = this.position;
        let length = XmlReader.nameLength(this.text, this.position, XmlReader.NAME_START_RANGES);
        while (length > 0) {
            this.position += length;
            length = XmlReader.nameLength(this.text, this.position, XmlReader.NAME_START_RANGES) || XmlReader.nameLength(this.text, this.position, XmlReader.NAME_RANGES);
        }
        if (this.position === start) {
            throw this.error("A name is expected");
        }
        return this.text.substring(start, this.position);
    }

    /** Returns how many code units of the name character at <code>index</code> (1, or 2 for an astral one), 0 when it is none. */
    private static nameLength(text: string, index: number, ranges: number[]): number {
        const unit = text.charCodeAt(index);
        if (unit >= 0xD800 && unit <= 0xDB7F) {
            // U+10000 to U+EFFFF are name characters; text holds no unpaired surrogate (checked at the start)
            return 2;
        }
        for (let i = 0; i < ranges.length; i += 2) {
            if (unit >= ranges[i] && unit <= ranges[i + 1]) {
                return 1;
            }
        }
        return 0;
    }

    private static isSpace(unit: number): boolean {
        return unit === 0x20 || unit === 0x9 || unit === 0xA;
    }

    /** Skips whitespace; returns whether there was some. */
    private skipSpace(): boolean {
        const start = this.position;
        while (XmlReader.isSpace(this.text.charCodeAt(this.position))) {
            this.position++;
        }
        return this.position > start;
    }

    private at(token: string): boolean {
        return this.text.substring(this.position, this.position + token.length) === token;
    }

    private expect(character: string, message: string): void {
        if (this.text.charAt(this.position) !== character) {
            throw this.error(message);
        }
        this.position++;
    }

    private error(message: string): SAXException {
        const before = this.text.substring(0, this.position);
        const line = before.split("\n").length;
        const column = this.position - before.lastIndexOf("\n");
        return new SAXException("Line " + line + ", column " + column + ": " + message);
    }
}
