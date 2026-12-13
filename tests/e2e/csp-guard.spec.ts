// Proof that the e2e guard sees a Content-Security-Policy violation: the page is served under the dev router's policy, and a
// script of ours does what the policy forbids (an inline style, an inline script); the guard must report both.
import { expect, test } from '@playwright/test';
import { attachGuards } from './support/guards';

test('the guard reports an inline style and an inline script', async ({ page }) => {
  const guards = attachGuards(page, []);
  await page.goto('/');
  await page.evaluate(() => {
    document.body.setAttribute('style', 'color: red');
    const script = document.createElement('script');
    script.textContent = 'window.inlineScriptRan = true';
    document.head.appendChild(script);
  });
  await expect.poll(() => guards.cspViolations.length).toBe(2);
  expect(guards.cspViolations[0]).toMatch(/^style-src-attr blocked inline at .*:\d+$/);
  expect(guards.cspViolations[1]).toMatch(/^script-src-elem blocked inline at .*:\d+$/);
  expect(await page.evaluate(() => Reflect.get(window, 'inlineScriptRan'))).toBeUndefined();
  expect(() => guards.expectClean()).toThrow();
});
