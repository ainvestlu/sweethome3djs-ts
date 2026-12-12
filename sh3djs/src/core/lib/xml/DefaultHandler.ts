/*
 * Written for sweethome3djs-ts (docs/FORK.md, "The libraries wave"): the base class of the XML handlers, replacing the
 * DefaultHandler of jsXmlSaxParser (Apache License 2.0).
 */
/**
 * The base class of the handlers of <code>XmlReader.parse</code> (Java's <code>org.xml.sax.helpers.DefaultHandler</code>): every
 * event does nothing, a handler overrides the ones it needs.
 */
class DefaultHandler {
    /** Called once, before any other event. */
    public startDocument(): void {
    }

    /** Called once, after the last event of a well-formed document. */
    public endDocument(): void {
    }

    /** Called at each start tag; <code>uri</code> and <code>localName</code> are empty (no namespace processing). */
    public startElement(uri: string, localName: string, qName: string, attributes: Attributes): void {
    }

    /** Called at each end tag, and right after <code>startElement</code> for an empty-element tag. */
    public endElement(uri: string, localName: string, qName: string): void {
    }

    /**
     * Called for each run of text of an element: the reader gives <code>ch</code> as a string, <code>ch.substring(start, start + length)</code> is
     * the content, references expanded. Java's <code>char[]</code> is typed as an array too, as the handler of the core declares it.
     */
    public characters(ch: string | string[], start: number, length: number): void {
    }

    // Transitional, removed with jsXmlSaxParser (libraries wave, plan 1, phase C): the events that SAXParser of jsXmlSaxParser sends
    // to its content, lexical and error handlers, which a handler of this class (all of them) must answer while that parser is
    // still the one the page runs. XmlReader sends none of them.
    public setDocumentLocator(locator: unknown): void {
    }

    public ignorableWhitespace(ch: string | string[], start: number, length: number): void {
    }

    public startPrefixMapping(prefix: string, uri: string): void {
    }

    public endPrefixMapping(prefix: string): void {
    }

    public processingInstruction(target: string, data: string): void {
    }

    public skippedEntity(name: string): void {
    }

    public comment(ch: string | string[], start: number, length: number): void {
    }

    public startCDATA(): void {
    }

    public endCDATA(): void {
    }

    public startEntity(name: string): void {
    }

    public endEntity(name: string): void {
    }

    public startCharacterReference(): void {
    }

    public startDTD(name: string, publicId: string | null, systemId: string | null): void {
    }

    public endDTD(): void {
    }

    public warning(exception: unknown): void {
    }

    public error(exception: unknown): void {
    }

    public fatalError(exception: unknown): void {
    }
}
