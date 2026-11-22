// tests/unit/support/browser-stubs.mjs: the browser APIs the unit-test harness (core.mjs) puts in the page's global object
// before it runs the page's scripts, because Node's vm context does not have them.
//
// Measured 2026-11-22: every script the page loads before sweethome3d.min.js, and the compiled core, run in a bare vm
// context (only JavaScript's own built-ins, with window and self pointing at the context), so no stub is needed yet.
// The list stays minimal: a stub is added only when a test needs it, with a comment naming that test and what the browser
// does that the stub imitates. A stub never stands in for code of the page itself.

/**
 * Adds the browser API stubs to a vm context's global object.
 * @param {object} context the contextified global object
 */
export function installBrowserStubs(context) {
  // The page's scripts read the global object as `window` (and `self`, as in a worker); in a browser both are the global
  context.window = context;
  context.self = context;
}
