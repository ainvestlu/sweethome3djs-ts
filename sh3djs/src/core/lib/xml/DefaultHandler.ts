/*
 * Written for sweethome3djs-ts (docs/FORK.md, "The libraries wave"): the base class of the XML handlers, replacing the
 * DefaultHandler of jsXmlSaxParser (Apache License 2.0).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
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
     * Called for each run of text of an element: the reader gives <code>ch</code> as a string (Java's <code>char[]</code>),
     * <code>ch.substring(start, start + length)</code> is the content, references expanded.
     */
    public characters(ch: string, start: number, length: number): void {
    }
}
