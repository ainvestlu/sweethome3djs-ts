// The fidelity of the unit-test stubs (page-code wave, plan 3b, ruling P3b-F): each case of tests/unit/support/stub-fidelity-cases.cjs runs in the started
// editor, where the browser answers, and must give what the case expects; the unit suite (tests/unit/support/stub-fidelity.test.mjs) runs the same function
// against the stub and compares with the same answers.
import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { DEV_PORT } from './support/constants';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';

interface FidelityCase {
  readonly name: string;
  readonly run: (origin: string) => unknown;
  readonly expected: unknown;
}
// eslint-disable-next-line @typescript-eslint/no-require-imports
const fidelity: { ORIGIN: string; CASES: FidelityCase[] } = require('../unit/support/stub-fidelity-cases.cjs');

const ORIGIN = `http://127.0.0.1:${DEV_PORT}`;
// the 404 the XMLHttpRequest case provokes on purpose
const NO_SUCH_FILE = '/lib/no-such-file.js';

let context: BrowserContext;
let page: Page;
let guards: Guards;
test.beforeAll(async ({ browser, locale, viewport }) => {
  context = await browser.newContext({ baseURL: ORIGIN, locale, viewport });
  page = await context.newPage();
  guards = await attachGuards(page, [...EN_404_PATHS, NO_SUCH_FILE]);
  page.on('dialog', async (dialog) => {
    guards.dialogs.push(`${dialog.type()}: ${dialog.message()}`);
    await dialog.dismiss();
  });
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
});
test.afterAll(async () => {
  await context.close();
});

test('the cases are written for the port of the e2e suite', () => {
  expect(fidelity.ORIGIN).toBe(ORIGIN);
});

for (const fidelityCase of fidelity.CASES) {
  test(`the stub of: ${fidelityCase.name}`, async () => {
    const answer: unknown = await page.evaluate(`(${fidelityCase.run.toString()})(${JSON.stringify(ORIGIN)})`);
    expect(answer).toEqual(fidelityCase.expected);
    await guards.expectClean();
  });
}
