/*
 * javax.swing.undo.CannotRedoException for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * Thrown when an edit cannot be redone: it is dead, or already redone. Java's is a <code>RuntimeException</code> with no message.
 */
// An ES5 `class extends Error` returns the Error that `super()` made, whose prototype is Error's: without the setPrototypeOf after it,
// `instanceof` this class is lost, as it is in RecorderException.
namespace javax.swing.undo {
    export class CannotRedoException extends Error {
        public static readonly __class: string = "javax.swing.undo.CannotRedoException";

        public constructor() {
            super();
            // Object.setPrototypeOf is ES2015: the ES5 library the core compiles against does not declare it
            (Object as unknown as { setPrototypeOf(target: object, prototype: object): object }).setPrototypeOf(this, new.target.prototype);
            // Java's getMessage() is null
            (this as { message: string | null }).message = null;
            Object.defineProperty(this, "__classes", { configurable: true,
                value: ["java.lang.Throwable", "javax.swing.undo.CannotRedoException", "java.lang.Object", "java.lang.RuntimeException", "java.lang.Exception"] });
        }
    }
}
