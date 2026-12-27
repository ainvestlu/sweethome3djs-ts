// What the plan does in the page beside its picture (plan-pixels.spec.ts compares that): the objects a home file made elsewhere can hold, and the tool tip that follows the pointer.
import { expect, test, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { LOAD_ALL, nextFrames, openEditor } from './support/scene-page';

/** In the page: `view` (the plan), `controller` (the plan's) and `home` for a script, which is then run. */
const inPlan = (script: string): string => `
  (() => {
    const home = window.application.getHomes()[0];
    const controller = window.application.getHomeController(home).getPlanController();
    const view = controller.getView();
    ${script}
  })()`;

/** The plan's picture once its patterns and icons are loaded and it was drawn again. */
async function planPicture(page: Page): Promise<string> {
  await page.evaluate(LOAD_ALL);
  await page.evaluate(inPlan('view.repaint();'));
  await nextFrames(page);
  return page.evaluate<string>(inPlan('return view.canvas.toDataURL();'));
}

test('a polyline of one point or none, which only a file made elsewhere can hold, draws nothing and stops nothing (defect 871)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(inPlan('home.addWall(new Wall(0, 0, 300, 0, 10, 250)); home.setSelectedItems([]);'));
  const without = await planPicture(page);
  // a point inside the wall's own bounds, so that the plan's extent stays what it is
  await page.evaluate(inPlan('for (const points of [[], [[100, 0]]]) { const line = new Polyline(points); line.setStartArrowStyle(Polyline.ArrowStyle.DELTA); home.addPolyline(line); }'));
  expect(await planPicture(page)).toBe(without);
  await page.evaluate(inPlan('home.setSelectedItems(home.getPolylines().slice(1));'));
  await nextFrames(page);
  await guards.expectClean();
});

test('a text label added from the toolbar raises no violation of the page policy (item 116)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.locator('#toolbar-button-CREATE_LABELS').click();
  const canvas = page.locator('#home-plan');
  await canvas.click();
  const dialog = page.locator('.dialog-container');
  await dialog.locator('textarea[name="text"]').fill('Casa ñ');
  await dialog.getByRole('button', { name: 'OK', exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(inPlan('return home.getLabels().map((label) => label.getText());'))).toEqual(['Casa ñ']);
  await guards.expectClean();
});

test('the tool tip of a wall being drawn shows its lines as text, without an inline style (item 116)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.locator('#toolbar-button-CREATE_WALLS').click();
  const canvas = page.locator('#home-plan');
  await canvas.click({ position: { x: 200, y: 150 } });
  await canvas.hover({ position: { x: 300, y: 150 } });
  const [visibility, text, lines] = await page.evaluate<[string, string, number]>(
    inPlan("return [view.tooltip.style.visibility, view.tooltip.textContent, view.tooltip.querySelectorAll('br').length];"));
  expect(visibility).toBe('visible');
  expect(text).toMatch(/Length/);
  expect(text).not.toMatch(/[<>]/);
  expect(lines).toBeGreaterThan(0);
  await guards.expectClean();
});
