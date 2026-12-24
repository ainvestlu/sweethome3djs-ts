// Sun accuracy (the audit of 2026-12-23, section 7): a 90 cm overhang at 250 cm over a south wall at Luxembourg (49.6 N, 6.13 E), Medium. The shadow line the 3D view
// draws on the wall at the solar noons is the analytic 250 - 90 tan(elevation), within 2 cm: 66.79 cm (summer, under the sill), 173.53 (equinox) and 222.55 (winter,
// above the window's head). Before the sun fixes it read 3 to 4 cm high in summer (the normal bias of 1.5 cm) and the sun itself was up to 1.5 degrees off.
import { test, expect, type Page } from '@playwright/test';
import { setSkyClock } from './support/scene-page';
import { LUX, NOON, ANALYTIC, OVERHANG_HOME, build, reset, hideUpper, shadowLine, openShared, type Shared } from './support/floor-shadow';

let shared: Shared;
let page: Page;

test.beforeAll(async ({ browser }) => {
  shared = await openShared(browser);
  page = shared.page;
});

test.afterAll(async () => {
  await shared.guards.expectClean();
  await page.close();
});

test('the shadow line of a 90 cm overhang on the south wall is the analytic one at the three solar noons, with every level shown and with the upper level hidden', async () => {
  await reset(page);
  await setSkyClock(page, NOON.summer, LUX);
  await build(page, OVERHANG_HOME);
  const lines: Record<string, number[]> = {};
  for (const hidden of [false, true]) {
    if (hidden) await hideUpper(page);
    for (const season of ['summer', 'equinox', 'winter'] as const) {
      await setSkyClock(page, NOON[season], LUX);
      const measured = await shadowLine(page, 100, ANALYTIC[season]);
      (lines[season] ??= []).push(measured);
      expect(Math.abs(measured - ANALYTIC[season]), `${season}, upper level ${hidden ? 'hidden' : 'shown'}: the line is at ${measured} cm, the analytic ${ANALYTIC[season]}`).toBeLessThanOrEqual(2);
    }
  }
  for (const season of ['summer', 'equinox', 'winter']) {
    expect(Math.abs(lines[season][0] - lines[season][1]), `${season}: the same line with the upper level shown or hidden`).toBeLessThanOrEqual(0.5);
  }
});
