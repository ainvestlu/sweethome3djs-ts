// Playwright suite of the editor on the localhost harness (bin/dev-serve). Chromium only, one worker per process, no retries. `npm run e2e` (bin/lib/run-e2e.mjs)
// starts E2E_SHARDS of these processes at once, each given its share of the spec files by name (a list of files, not `--shard`) on its own dev server (RENDER_E2E_PORT) and run directory
// (RENDER_E2E_SHARD); a bare `playwright test` is one process on the first port.
// Playwright 1.63.0 finds the installed Chromium 1243 in ~/.cache/ms-playwright: never run `npx playwright install`.
import { defineConfig } from '@playwright/test';
import os from 'node:os';
import path from 'node:path';
import { DEV_PORT } from './tests/e2e/support/constants';

const PORT = DEV_PORT;
// the shard's number, when the run is one of several processes: its own run, result and report directories, so that they never meet
const SHARD = process.env.RENDER_E2E_SHARD;
const SUFFIX = SHARD === undefined || SHARD === '' ? '' : `-${SHARD}`;
// The harness's run dir, wiped by bin/dev-serve at start (so every run begins with an empty data/); its name must start with
// "render-dev". Its own name, so a developer's RENDER_DEV_DIR is never touched. The spec reads it to check data/.
const RUN_DIR = path.join(os.tmpdir(), `render-dev-e2e${SUFFIX}`);
process.env.RENDER_E2E_RUN_DIR = RUN_DIR;

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: `tests/e2e/.artifacts/results${SUFFIX}`,
  reporter: [['list'], ['html', { outputFolder: `tests/e2e/.artifacts/report${SUFFIX}`, open: 'never' }]],
  globalTeardown: './tests/e2e/global-teardown.ts',
  retries: 0,
  workers: 1,
  fullyParallel: false,
  forbidOnly: true,
  timeout: 60_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'en-US',
    viewport: { width: 1280, height: 800 },
    acceptDownloads: true,
  },
  projects: [{
    name: 'chromium',
    use: {
      browserName: 'chromium',
      // Chromium needs a UTF-8 locale for non-ASCII file names (downloads named "Casa Árbol ñ.sh3x", file chooser
      // paths): under the C locale of a bare shell it renames such a download "download" and drops such a file
      launchOptions: { env: { ...process.env, LC_ALL: 'C.UTF-8' } },
    },
  }],
  webServer: {
    command: `bin/dev-serve --port ${PORT} --no-polyhaven`,
    cwd: __dirname,
    env: { RENDER_DEV_DIR: RUN_DIR },
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
