/*
 * Written for sweethome3djs-ts (docs/FORK.md, "The libraries wave"): the exception of the XML reader, replacing the one of
 * jsXmlSaxParser (Apache License 2.0). Sweet Home 3D's handlers throw it as Java's org.xml.sax.SAXException.
 */
/**
 * The exception thrown for a malformed document and by the handlers (Java's <code>org.xml.sax.SAXException</code>).
 */
// An ES5 `class extends Error` returns the Error that `super(...)` made, whose prototype is Error's: without the setPrototypeOf
// after super(...), instanceof SAXException is lost (see RecorderException).
class SAXException extends Error {
    /** The exception that caused this one (Java's <code>getException()</code>, the property the vendored SAXException has), when one was given. */
    public readonly exception?: Error;

    /**
     * Creates a <code>SAXException</code> with its message and, optionally, the exception that caused it.
     */
    public constructor(message: string, cause?: Error) {
        super(message);
        // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
        if (cause !== undefined) {
            this.exception = cause;
        }
    }
}
