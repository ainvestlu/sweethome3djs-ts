// The fidelity of the unit-test stubs (page-code wave, plan 3b, ruling P3b-F): each case of tests/unit/support/stub-fidelity-cases.cjs runs in the started
// editor, where the browser answers, and must give what the case expects; the unit suite (tests/unit/support/stub-fidelity.test.mjs) runs the same function
// against the stub and compares with the same answers.
import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { DEV_PORT } from './support/constants';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { takeCspReports } from './support/reports';

interface FidelityCase {
  readonly name: string;
  readonly run: (origin: string) => unknown;
  readonly expected: unknown;
  readonly cspBlocked?: string;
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

// The cases are given the origin of the server they run on (`run(origin)`): the suite runs on several ports at once (tests/e2e/support/constants.ts), and the unit suites' own origin,
// `fidelity.ORIGIN`, must not be written into a case or into an answer it expects
test('the cases take the origin of the server they run on: none names the unit suites\' origin', () => {
  for (const fidelityCase of fidelity.CASES) {
    expect(`${fidelityCase.run.toString()}${JSON.stringify(fidelityCase.expected)}${fidelityCase.cspBlocked ?? ''}`, fidelityCase.name).not.toContain(fidelity.ORIGIN);
  }
});

for (const fidelityCase of fidelity.CASES) {
  test(`the stub of: ${fidelityCase.name}`, async () => {
    const answer: unknown = await page.evaluate(`(${fidelityCase.run.toString()})(${JSON.stringify(ORIGIN)})`);
    expect(answer).toEqual(fidelityCase.expected);
    const blocked = fidelityCase.cspBlocked;
    if (blocked !== undefined) {
      // the page's Content-Security-Policy refuses the request, which the browser answers as it answers an unreachable server (a network error): the
      // reports of that URL are the case's own, so they are taken out of the guard's list (and must be there). There are two: the page's listener sees the violation at
      // once, and the browser posts its report to the router's collector (report-uri) on its own time, which under load came after the check and failed the guard
      // (`report connect-src blocked ...`): both are waited for
      await expect.poll(async () => {
        guards.cspViolations.push(...await takeCspReports());
        const own = guards.cspViolations.filter((violation) => violation.includes(blocked));
        return [own.some((violation) => !violation.startsWith('report ')), own.some((violation) => violation.startsWith('report '))];
      }, 'the Content-Security-Policy refused the request: [seen by the page, reported to the collector]').toEqual([true, true]);
      guards.cspViolations.splice(0, guards.cspViolations.length, ...guards.cspViolations.filter((violation) => !violation.includes(blocked)));
      // and the console error the browser writes for it
      const consoleOwn = guards.consoleErrors.filter((text) => text.includes(blocked));
      expect(consoleOwn.length, 'the console says the request was blocked').toBeGreaterThan(0);
      guards.consoleErrors.splice(0, guards.consoleErrors.length, ...guards.consoleErrors.filter((text) => !text.includes(blocked)));
    }
    await guards.expectClean();
  });
}
