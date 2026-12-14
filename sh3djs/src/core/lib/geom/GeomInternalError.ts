// java.lang.InternalError: the exception sun.awt.geom throws when its curve arithmetic goes wrong (libraries wave, plan 2; made by errorClass of src/bridges/Errors.ts, as the other exceptions of the core).
/**
 * Thrown when the VM, or here the curve arithmetic of sun.awt.geom, finds itself in a state that cannot be: a height range that steps
 * backwards. Java's is a <code>VirtualMachineError</code>, not a <code>RuntimeException</code>.
 */
interface GeomInternalError extends Error {
    /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
    __classes: string[];
}

const GeomInternalError: new (message?: string | null) => GeomInternalError =
    errorClass("InternalError", "java.lang.InternalError", ["java.lang.Object", "java.lang.VirtualMachineError", "java.lang.Error"]);
