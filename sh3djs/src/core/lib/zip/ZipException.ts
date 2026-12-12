/**
 * Thrown by the zip reader and writer for an archive they refuse: malformed, over a limit, using a feature they do not support
 * (zip64, encryption, a compression method other than stored and deflate), or whose data does not match its declared size or CRC-32.
 */
// An ES5 `class extends Error` returns the Error that `super(...)` made, whose prototype is Error's: without the setPrototypeOf
// after super(...), instanceof ZipException is lost (docs/FORK.md, "Defects fixed after the conversion").
class ZipException extends Error {
    public constructor(message: string) {
        super(message);
        // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
        (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
    }
}
