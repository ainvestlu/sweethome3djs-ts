# sweethome3djs-ts

A browser home-design editor, free to change features, catalogues and workflows. It is forked once (no upstream tracking) from Sweet Home 3D JS 7.5.2 and
the Sweet Home 3D 7.5 core, which was converted once from Java to TypeScript (`sh3djs/src/core/`).

Status: Step 1 (fork and build) and, in progress, Step 1b (Java removed, the core builds with TypeScript 5.9.3; the `any` ratchet pending). Standalone, with no logins, and nothing is deployed. Design:
`docs/superpowers/specs/2026-11-20-render-fork-design.md`.

## Licence

GPL v2 or later, as upstream Sweet Home 3D (Copyright eTeks). Every upstream notice is kept (`COPYING.TXT`, `LICENSE.TXT`,
`THIRDPARTY-LICENSE-*`). Source URLs, versions and checksums of the imported archives: `docs/FORK.md`.

## Layout

    sh3djs/    forked Sweet Home 3D JS: src/ (hand-written JS, and core/: the editor core in TypeScript), lib/ (+ vendor/), resources/; dist/ is committed build output
    licenses/  the upstream licence files, copied into sh3djs/dist/licenses/
    dev/       localhost-only harness with upstream's PHP scripts: never deployed
    bin/       build, check-build, dev-serve
    tests/e2e/ Playwright smoke test
    docs/      FORK.md, INSTALL.md, TYPING.md, FEATURES.md, FEASIBILITY.md, superpowers/{specs,plans}

Steps 1 and 1b (fork, build, Java removal) are done or in progress; Steps 2 and 3 (security and backend, a custom interface) are pending (`CLAUDE.md`).

## Commands

    npm ci               # esbuild 0.25.12, typescript 5.9.3, @playwright/test 1.63.0 (exact pins)
    npm test             # node:test unit tests (the typing-debt counter)
    npm run build        # bin/build: tsc the core, then bundle and minify
    npm run check:build  # bin/check-build: committed output equals the build of the sources, and the typing debt did not grow
    npm run dev          # bin/dev-serve: php -S on 127.0.0.1 only
    npm run e2e          # Playwright smoke test (Chromium 1243)
