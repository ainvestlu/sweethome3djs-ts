// java.lang.InternalError: the exception sun.awt.geom throws when its curve arithmetic goes wrong (libraries wave, plan 2; made by javaException of src/core.js, as the other exceptions of the core).
/**
 * Thrown when the VM, or here the curve arithmetic of sun.awt.geom, finds itself in a state that cannot be: a height range that steps
 * backwards. Java's is a <code>VirtualMachineError</code>, not a <code>RuntimeException</code>.
 */
namespace java.lang {
    export interface InternalError extends Error {
        /** The Java class, then its superclasses, as JSweet lists them: java.lang.Throwable first. */
        __classes: string[];
    }

    export const InternalError: new (message?: string | null) => InternalError =
        javaException("InternalError", "java.lang.InternalError", ["java.lang.Object", "java.lang.VirtualMachineError", "java.lang.Error"]);
}
