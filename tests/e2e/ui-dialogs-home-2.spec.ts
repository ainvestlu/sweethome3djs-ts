// The interface inventory, the dialogs about the home and the program, part 2 of 6 (docs/UI-INVENTORY.md, "Dialogs: home and program"; spec docs/superpowers/specs/2026-12-22-ui-inventory-design.md):
// the virtual visitor's dialog (title, fields, steppers, the level box that stays hidden without a level, a Cancel test and an OK test on the visitor's X) and About (text, logo, links,
// its Close button and the close "x"). The tests share one page and run in order. Preferences and "Modify 3D view" are in ui-dialogs-home.spec.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { takeCspReports } from './support/reports';
import {
  cancelButton, chooseMenuItem, closeButton, closeDialog, closeWithX, dialogByTitle, dialogImage, expectFields, expectNothingOpen, expectShown, expectSteppers, expectTexts, fieldByLabel, homeModified, labelOf, markUnmodified, okButton, openUi,
  plan, planPoint, popupMenu, toolbarButton, toolbarButtonStarting, view3D, type Dialog,
} from './support/ui';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
});

test.afterAll(async () => {
  await page.context().close();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its dialog open (and the serial run skips the rest): close it so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) await page.keyboard.press('Escape');
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** Opens the virtual visitor's dialog: the virtual visit on (toolbar), then the 3D view's menu "Modify virtual visitor...". */
async function openVisitor(): Promise<Dialog> {
  await toolbarButton(page, 'View from a human observer point of view').click();
  await popupMenu(page, view3D.canvas(page));
  await chooseMenuItem(page, 'Modify virtual visitor...');
  const dialog = dialogByTitle(page, 'Modify virtual visitor');
  await expect(dialog).toBeVisible();
  return dialog;
}

const visitorX = (): Promise<number> => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getObserverCamera().getX());

/**
 * Defect D1 (docs/UI-INVENTORY.md, "Defects found"), fixed in Weatherglass task 2: the About text used to carry an inline style attribute that the page's own policy blocks. Opening it now adds
 * no browser event, no console error and no policy report, and its title ("sweethome3djs-ts", the fork's name since the credits of 2026-12-24) is bold through the stylesheet.
 */
async function expectAboutWithoutViolations(dialog: Dialog, before: { events: number; errors: number }): Promise<void> {
  await expect(dialog.getByText('sweethome3djs-ts', { exact: true }), 'the About title is bold').toHaveCSS('font-weight', '700');
  expect(guards.cspViolations, 'a policy event of the About text').toHaveLength(before.events);
  expect(guards.consoleErrors, 'a console error of the About text').toHaveLength(before.errors);
  expect(await takeCspReports(), 'a policy report of the About text').toEqual([]);
}

/** What the guards hold now, before About is opened (the en-US page's allowed 404s are among the console errors). */
async function aboutBaseline(): Promise<{ events: number; errors: number }> {
  expect(await takeCspReports(), 'a policy report before About opens').toEqual([]);
  return { events: guards.cspViolations.length, errors: guards.consoleErrors.length };
}

test('virtual visitor fields', async () => {
  const dialog = await openVisitor();
  await expectTexts(dialog, ['Location', 'Angles']);
  await expectFields(dialog, [
    ['X (cm):', 0, '50', 'on'], ['Y (cm):', 0, '50', 'on'], ['Eyes elevation (cm):', 0, '170', 'on'],
    ['Body angle (\u00b0):', 0, '315', 'on'], ['Head angle (\u00b0):', 0, '11.3', 'on'], ['Field of view (\u00b0):', 0, '63', 'on'],
  ]);
  for (const label of ['X (cm):', 'Y (cm):', 'Eyes elevation (cm):', 'Body angle (\u00b0):', 'Head angle (\u00b0):', 'Field of view (\u00b0):']) await expectSteppers(fieldByLabel(dialog, label));
  // without a level the page hides the box that adjusts the eyes to the selected level
  await expect(labelOf(dialog, 'Adjust eyes elevation according to selected level'), 'the level box stays hidden without a level').toBeHidden();
  await closeDialog(dialog, 'Cancel');
});

test('virtual visitor Cancel and OK', async () => {
  // the visitor's changes are applied with no undo and do not mark the home modified (ObserverCameraController.java:409, "Apply modification with no undo"): the OK test puts X back by itself
  await markUnmodified(page);
  expect(await visitorX()).toBe(50);
  const cancelled = await openVisitor();
  await fieldByLabel(cancelled, 'X (cm):').fill('120');
  await closeDialog(cancelled, 'Cancel');
  expect(await visitorX()).toBe(50);
  const confirmed = await openVisitor();
  await fieldByLabel(confirmed, 'X (cm):').fill('120');
  await closeDialog(confirmed, 'OK');
  await expect.poll(visitorX).toBe(120);
  const restored = await openVisitor();
  await fieldByLabel(restored, 'X (cm):').fill('50');
  await closeDialog(restored, 'OK');
  await expect.poll(visitorX).toBe(50);
  expect(await homeModified(page)).toBe(false);
});

test('virtual visitor with a level', async () => {
  // a level makes the box that adjusts the eyes elevation to the selected level appear
  await popupMenu(page, plan.canvas(page), await planPoint(page, 700, 700));
  await chooseMenuItem(page, 'Add level');
  const dialog = await openVisitor();
  await expectFields(dialog, [['Adjust eyes elevation according to selected level', 0, 'checked', 'on']]);
  await closeDialog(dialog, 'Cancel');
  await toolbarButtonStarting(page, 'Undo').click();
  await markUnmodified(page);
});

test('About fields', async () => {
  await toolbarButton(page, 'View from a top point of view').click();
  const before = await aboutBaseline();
  await toolbarButton(page, 'Display information about Sweet Home 3D').click();
  const dialog = dialogByTitle(page, 'About sweethome3djs-ts');
  await expect(dialog).toBeVisible();
  const close = closeButton(dialog);
  await expectShown(close, 'the close button');
  await expect(close).toHaveText('\u00d7');
  // the fork says it is one, who made what it is built on, and that upstream does not support it (the credits, 2026-12-24)
  await expectTexts(dialog, ['sweethome3djs-ts']);
  await expectAboutWithoutViolations(dialog, before);
  await expectShown(dialog.getByText('An unofficial fork of Sweet Home 3D 7.5.2 JS'), 'the fork line with the version');
  await expectShown(dialog.getByText(/Emmanuel Puybaret/), 'the upstream author');
  await expectShown(dialog.getByText(/registered trademark of its owner/), 'the trademark notice');
  await expectShown(dialog.getByText(/not made, endorsed or supported by the Sweet Home 3D team/), 'the support notice');
  await expectShown(dialog.getByText('Distributed under'), 'the licence line');
  // the logo
  const logo = dialogImage(dialog);
  await expectShown(logo, 'the logo');
  expect(await logo.evaluate((image) => image instanceof HTMLImageElement && image.naturalWidth > 0), 'the logo loaded').toBe(true);
  // every link, each with its address
  const links: readonly (readonly [text: string, address: RegExp])[] = [
    ['Sweet Home 3D', /sweethome3d\.com/], ['Three.js', /threejs\.org/], ['Poly Haven', /polyhaven\.com/], ["NOAA's solar calculator", /noaa\.gov/],
    ['JSweet', /jsweet/], ['JSZip', /jszip/], ['glMatrix', /glmatrix/i], ['big.js', /big/], ['jsXmlSaxParser', /./], ['Batik', /batik/], ['OpenJDK', /openjdk/],
    ['github.com/ainvestlu/sweethome3djs-ts', /^https:\/\/github\.com\/ainvestlu\/sweethome3djs-ts$/], ['GNU General Public License', /gnu\.org|gpl/i],
  ];
  await expect(dialog.getByRole('link')).toHaveCount(links.length);
  for (const [text, address] of links) {
    const link = dialog.getByRole('link', { name: text, exact: true });
    await expectShown(link, `the link "${text}"`);
    expect(await link.getAttribute('href'), `the address of "${text}"`).toMatch(address);
  }
  // its only button reads "Close"
  const button = cancelButton(dialog);
  await expectShown(button, 'the Close button');
  await expect(button).toHaveText('Close');
  await expect(okButton(dialog)).toHaveCount(0);
  await button.click();
  await expect(dialog).toBeHidden();
  // the close "x" closes it as well
  const beforeAgain = await aboutBaseline();
  await toolbarButton(page, 'Display information about Sweet Home 3D').click();
  const again = dialogByTitle(page, 'About sweethome3djs-ts');
  await expect(again).toBeVisible();
  await expectAboutWithoutViolations(again, beforeAgain);
  await closeWithX(again);
});
