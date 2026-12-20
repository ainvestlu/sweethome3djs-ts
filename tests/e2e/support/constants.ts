// The port bin/dev-serve listens on for the e2e run: the one copy, read by playwright.config.ts and the specs. `npm run e2e` (bin/lib/run-e2e.mjs) runs
// the suite in E2E_SHARDS processes, shard i on port E2E_FIRST_PORT + i with its own run directory, and tells each one its port in RENDER_E2E_PORT; a run started
// by hand with `playwright test` (no variable) uses the first port.
export const E2E_FIRST_PORT = 8320;
export const E2E_SHARDS = 4;
export const DEV_PORT = Number(process.env.RENDER_E2E_PORT ?? E2E_FIRST_PORT);
