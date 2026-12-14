/*
 * The ES2015+ built-ins the code reads that the ES5 library it is compiled with does not declare (ruling P3-H, docs/TYPING.md, "Known
 * limits of the declarations"): only the members the bridges and the core read (AP-T5-17), listed by the bridges project and by the
 * logic project, the one file two projects may list. A browser older than ES2020 lacks them: they are reached when the code runs,
 * never when the script loads (BigInt), except Map, which the model's static caches read at load.
 */

/**
 * The browser's ES2020 BigInt, which the ES5 library the core is compiled with does not declare: the exact Java longs of
 * <code>Math.roundToLong</code> (src/core.js) and their arithmetic.
 */
declare function BigInt(value: number | string): bigint;
declare namespace BigInt {
    /** Returns <code>value</code> wrapped to a signed integer of <code>bits</code> bits: Java's long overflow for 64. */
    function asIntN(bits: number, value: bigint): bigint;
}

/** The ES2015 Math method the ES5 library lacks. */
interface Math {
    /**
     * Returns the float nearest to <code>x</code>, as Java's <code>(float)</code> cast: the browser's own ES2015
     * <code>Math.fround</code>, which the ES5 library the core is compiled with does not declare (no bridge in src/core.js).
     */
    fround(x: number): number;
}

/**
 * The ES2015 Object methods the browser has that the ES5 library the core is compiled with lacks.
 */
interface ObjectConstructor {
    /**
     * Copies the own enumerable properties of <code>source</code> to <code>target</code>, in their order, and returns
     * <code>target</code>: the browser's own ES2015 <code>Object.assign</code> (no bridge in src/core.js). Java's
     * <code>Object.clone</code> copies the fields of an object into a new one of its class this way (ruling P4-D).
     */
    assign<T extends object, U>(target: T, source: U): T & U;
    /** Sets the prototype of <code>target</code> and returns it: the browser's own ES2015 <code>Object.setPrototypeOf</code>. */
    setPrototypeOf<T extends object>(target: T, prototype: object | null): T;
    /** Tells whether two values are the same value: <code>NaN</code> equals <code>NaN</code>, 0 and -0 differ: the browser's own ES2015 <code>Object.is</code>. */
    is(value1: unknown, value2: unknown): boolean;
}

/**
 * The ES2015 Map the browser has, which the ES5 library the core is compiled with lacks: the members the core uses (no bridge in
 * src/core.js). Keys compare as <code>Object.is</code> does, except that 0 and -0 are one key; any string is a key of its own,
 * the names of Object.prototype's members included.
 */
interface Map<K, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): this;
    has(key: K): boolean;
    delete(key: K): boolean;
    /** Removes every entry. */
    clear(): void;
    /** Calls <code>callback</code> with each value and key, in the order the keys were first set. */
    forEach(callback: (value: V, key: K, map: Map<K, V>) => void): void;
    readonly size: number;
}

/** The constructor of the ES2015 Map. */
interface MapConstructor {
    new <K, V>(): Map<K, V>;
}

declare var Map: MapConstructor;

/** The ES2015 WeakMap, as far as the core uses it: a side table of an object that is not a field of it (neither recorded nor copied). */
interface WeakMap<K extends object, V> {
    get(key: K): V | undefined;
    set(key: K, value: V): this;
}

/** The constructor of the ES2015 WeakMap. */
interface WeakMapConstructor {
    new <K extends object, V>(): WeakMap<K, V>;
}

declare var WeakMap: WeakMapConstructor;
