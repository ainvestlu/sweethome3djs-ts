// The bridges of src/core.js and the ES2015 members the staged geom build (sh3djs/tsconfig.geom.json) uses: until the staged classes
// join the core's compile (libraries wave, plan 2, Task 6), where sweethome3djs.d.ts declares them, this file is the program's own.
declare function javaException(name: string, javaClass: string, superclasses: string[]): new (message?: string | null) => Error & { __classes: string[] };

declare class NoSuchElementException extends Error {
    public constructor(message?: string);
}

declare namespace System {
    function arraycopy(src: number[] | Float32Array, srcOff: number, dst: number[] | Float32Array, dstOff: number, size: number): void;
}

interface Math {
    fround(x: number): number;
}

interface ObjectConstructor {
    assign<T extends object, U>(target: T, source: U): T & U;
}

declare namespace java.awt.geom {
    /**
     * Task 3's class, of which Area.getPathIterator(at, flatness) calls the constructor: this declaration (and its test's stand-in) goes
     * when the real class joins the staged build.
     */
    class FlatteningPathIterator implements PathIterator {
        public constructor(src: PathIterator, flatness: number);
        public getWindingRule(): number;
        public isDone(): boolean;
        public next(): void;
        public currentSegment(coords: PathCoordinates): number;
    }
}
