# The typing debt of the core

The core (`sh3djs/src/core/`, TypeScript, converted once from Java) is loosely typed. The debt is recorded, and it can only go down.

## The numbers

Recorded in `sh3djs/typing-debt.json` (outside `sh3djs/src/core/`, so nothing that reads the core sees it), measured on 2026-11-22:

| What | Recorded | Rule |
|---|---|---|
| `any` type keywords in `sh3djs/src/core/**/*.ts`, `types/` excluded | 3971 | ratcheted: must equal the record (never above; lowered in the commit that removes some) |
| `@ts-expect-error` comments (the 12 of `model/CatalogDoorOrWindow.ts`, `docs/FORK.md` "TypeScript 5.9.3", went with the fix of its constructors, "Defects fixed after the conversion") | 0 | ratcheted: must equal the record (never above; lowered in the commit that removes some) |
| `@ts-ignore` and `@ts-nocheck` comments | 0 | forbidden: any one fails the check |
| `tsc --strict --noEmit -p sh3djs/tsconfig.core.json` errors (2026-11-23, measured at the end of the core unit tests, step 1c; it includes the `super(null)` of `IllegalHomonymException`: the bridge declares `message: string`) | 9152 | recorded, not ratcheted (the core is compiled non-strict) |

An `any` is every `any` type keyword the TypeScript parser sees: `: any`, `<any>x`, `x as any`, `any[]`, `Array<any>`,
`Map<string, any>`. Comments, strings and identifiers such as `company` or `anyway` are not counted. Directives are counted
only when they are written in a comment.

## Measuring

    node bin/lib/count-any.mjs            # {"any":3971,"tsExpectError":0,"tsIgnore":0,"tsNoCheck":0}
    node bin/lib/count-any.mjs --check    # the same against sh3djs/typing-debt.json; exit 1 when the ratchet is broken
    npx tsc --strict --noEmit -p sh3djs/tsconfig.core.json | grep -c 'error TS'     # the strict count

`bin/check-build` runs `--check` on its copy of the tracked files (what you are about to commit) and fails naming the found and
the allowed numbers. The counter's own tests: `npm test` (`tests/unit/count-any.test.mjs`).

## Lowering a number

Remove `any`s (or directives), run `node bin/lib/count-any.mjs`, and write the new numbers in `sh3djs/typing-debt.json` **in the
same commit**. The check is exact: `check-build` fails when a count is below the record as well as above it (the message says
which number to write), so a removed `any` can never be silently replaced by a new one. A number is never raised: a change that needs a new `any` or `@ts-expect-error` is a change to rethink. Never write `@ts-ignore` or
`@ts-nocheck`. When the strict error count changes, update the table above with the date.

## Known limits of the declarations

- **`IllegalArgumentException` is declared an `Error`, and is not one.** `sh3djs/src/core/types/sweethome3djs.d.ts:29` declares
  `class IllegalArgumentException extends Error`, but the bridge the core throws is the plain function of `sh3djs/src/core.js`
  (`function IllegalArgumentException(message) { this.message = message; }`): its prototype is `Object.prototype`, so an instance
  has no `stack`, `instanceof Error` is false and `String(e)` is `[object Object]` (checked in the unit-test harness, 2026-11-22).
  Its subclasses inherit that (`IllegalHomonymException`, which extends it since the audit's fix). Code that catches one must read
  `e.message`, never rely on `e.stack` or the string conversion. The declaration is left as it is: it types the `message` the core
  reads, and making the bridge a real `Error` is a change to `core.js` for its own task.
