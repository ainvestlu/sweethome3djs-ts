// The Weatherglass look, part 2 (docs/superpowers/specs/2026-12-23-weatherglass-design.md): the wizards. The look specs read what the browser computes; the inventory specs
// (ui-wizards*.spec.ts) read what the controls say and do. `contrast` and `computed` live in support/look.ts.
import { test, expect, type Page } from '@playwright/test';
import type { Guards } from './support/guards';
import { BOX_OBJ, BROKEN_ZIP, file } from './support/import-fixtures';
import { computed, contrast } from './support/look';
import {
  buildSelectionHome, chooseFiles, chooseMenuItem, dialogByTitle, expectNothingOpen, fieldByLabel, openUi, plan, planEmptyPoint, popupMenu, rotationButtons, steppers, toolbarButton, wizardButtons, type Dialog,
} from './support/ui';
import { TEXTURE_PNG } from './support/wizards';

test.describe.configure({ mode: 'serial' });

let page: Page;
let guards: Guards;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
  await buildSelectionHome(page);
});

test.afterAll(async () => {
  await page.context().close();
});

test.afterEach(async ({}, testInfo) => {
  // a failed test leaves its wizard open (and the serial run skips the rest): close it so that expectNothingOpen adds no second error to the failure
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

/** What a translucent dialog surface is composited over. */
const CHROME = 'rgb(20, 26, 36)';

async function openFurnitureWizard(): Promise<Dialog> {
  await toolbarButton(page, 'Import furniture').click();
  const dialog = dialogByTitle(page, 'Furniture import wizard');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.dialog-content')).toHaveCSS('opacity', '1');
  return dialog;
}

async function cancel(dialog: Dialog): Promise<void> {
  await wizardButtons(dialog).cancel.click();
  await expect(dialog).toBeHidden();
}

/** Every visible text of the step shown, against the fill it sits on (a step's panel, a button's own) or else the surface: at least 4.5 (the disabled controls are dimmed by their opacity, which the other look tests pin). */
async function expectLegible(dialog: Dialog, step: string): Promise<void> {
  // the dialog fades in over 0.4 s: what is read is what the user sees once it is there
  await expect(dialog.locator('.dialog-content')).toHaveCSS('opacity', '1');
  const texts = await dialog.locator('.dialog-content *').evaluateAll((elements) => elements
    .filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true })
      && Array.from(element.childNodes).some((node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''))
    .map((element) => {
      // the colour the text is really on: the nearest opaque fill at or above it (a step's panel, a button), else the translucent dialog surface (the caller composites that over the chrome)
      let fill = '';
      for (let node: Element | null = element; node !== null && fill === ''; node = node.parentElement) {
        const colour = getComputedStyle(node).backgroundColor;
        if (colour !== 'rgba(0, 0, 0, 0)' && !node.classList.contains('dialog-content')) fill = colour;
      }
      return { text: (element.textContent ?? '').trim().slice(0, 30), color: getComputedStyle(element).color, fill };
    }));
  expect(texts.length, `${step}: texts found`).toBeGreaterThan(2);
  for (const { text, color, fill } of texts) expect(contrast(color, fill === '' ? CHROME : fill), `${step}: "${text}"`).toBeGreaterThanOrEqual(4.5);
}

test('wizard surface', async () => {
  const dialog = await openFurnitureWizard();
  const surface = dialog.locator('.dialog-content');
  expect(await computed(surface, 'background-color')).toBe('rgba(20, 26, 36, 0.94)');
  expect(await computed(surface, 'border-radius')).toBe('12px');
  expect(await computed(wizardButtons(dialog).next, 'background-color')).toBe('rgb(240, 192, 112)');
  expect(await computed(wizardButtons(dialog).cancel, 'background-color')).toBe('rgba(0, 0, 0, 0)');
  // the step's picture is a coloured illustration: its band rounded, never filtered
  const picture = dialog.locator('[stepIcon] img');
  expect(await computed(picture, 'filter')).toBe('none');
  expect(await computed(dialog.locator('[stepIcon]'), 'border-radius')).toBe('8px');
  await cancel(dialog);
});

test('furniture wizard text', async () => {
  const dialog = await openFurnitureWizard();
  const buttons = wizardButtons(dialog);
  await expectLegible(dialog, 'step 1');
  // an unreadable model: its error reads on the surface
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose model...', exact: true }), file('broken.zip', BROKEN_ZIP));
  const error = dialog.locator('[modelChoiceError]');
  await expect(error).toBeVisible();
  expect(contrast(await computed(error, 'color'), CHROME), 'the model error').toBeGreaterThanOrEqual(4.5);
  await expectLegible(dialog, 'step 1 with its error');
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose model...', exact: true }), file('box.obj', BOX_OBJ));
  await expect(buttons.next).toBeEnabled();
  for (const step of ['step 2', 'step 3', 'step 4']) {
    await buttons.next.click();
    await expectLegible(dialog, step);
  }
  await cancel(dialog);
});

test('texture and background wizard text', async () => {
  await toolbarButton(page, 'Import texture').click();
  let dialog = dialogByTitle(page, 'Texture import wizard');
  await expect(dialog).toBeVisible();
  await expectLegible(dialog, 'texture step 1');
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose image...', exact: true }), TEXTURE_PNG);
  await wizardButtons(dialog).next.click();
  await expect(fieldByLabel(dialog, 'Name:')).toBeVisible();
  await expectLegible(dialog, 'texture step 2');
  await cancel(dialog);

  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Import background image...');
  dialog = dialogByTitle(page, 'Background image wizard');
  await expect(dialog).toBeVisible();
  await expectLegible(dialog, 'background step 1');
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose image...', exact: true }), TEXTURE_PNG);
  await wizardButtons(dialog).next.click();
  const length = fieldByLabel(dialog, 'Length of drawn line (cm):');
  await length.fill('100');
  await expectLegible(dialog, 'background step 2');
  await wizardButtons(dialog).next.click();
  await expect(fieldByLabel(dialog, 'X (cm):')).toBeVisible();
  await expectLegible(dialog, 'background step 3');
  await cancel(dialog);
});

test('turn and zoom icons', async () => {
  // an icon drawn for a light background is inverted on its own ::before: the button keeps its fill, border and focus ring (a filter on it would invert them all)
  const icon = (locator: ReturnType<Page['locator']>) => locator.evaluate((element) => {
    const before = getComputedStyle(element, '::before');
    return { filter: before.filter, image: before.backgroundImage, size: getComputedStyle(element).backgroundSize, own: getComputedStyle(element).filter };
  });
  const furniture = await openFurnitureWizard();
  await chooseFiles(page, furniture.getByRole('button', { name: 'Choose model...', exact: true }), file('box.obj', BOX_OBJ));
  await wizardButtons(furniture).next.click();
  const turn = rotationButtons(furniture);
  for (const [name, button] of [['left', turn.left], ['right', turn.right], ['up', turn.up], ['down', turn.down]] as const) {
    const { filter, image, size, own } = await icon(button);
    expect(filter, `turn ${name} icon`).toContain('invert(1) hue-rotate(180deg)');
    expect(image, `turn ${name} icon image`).toContain('.svg');
    expect(size, `turn ${name} own background size`).toBe('0px 0px');
    expect(own, `turn ${name} button filter`).toBe('none');
    expect(Number(await computed(button, 'opacity')), `turn ${name} opacity`).toBeGreaterThanOrEqual(0.4);
    // the button has an edge and a fill apart from the surface
    expect(await computed(button, 'background-color'), `turn ${name} fill`).toBe('rgb(34, 42, 56)');
    expect(await computed(button, 'border-top-color'), `turn ${name} edge`).not.toBe('rgba(0, 0, 0, 0)');
  }
  // the model's preview is not filtered
  expect(await computed(furniture.locator('[rotationStep] canvas').first(), 'filter')).toBe('none');
  await cancel(furniture);

  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Import background image...');
  const background = dialogByTitle(page, 'Background image wizard');
  await chooseFiles(page, background.getByRole('button', { name: 'Choose image...', exact: true }), TEXTURE_PNG);
  await wizardButtons(background).next.click();
  for (const name of ['Zoom in', 'Zoom out']) {
    const button = background.getByRole('button', { name, exact: true });
    const { filter, image, size, own } = await icon(button);
    expect(filter, `${name} icon`).toContain('invert(1) hue-rotate(180deg)');
    expect(image, `${name} icon image`).toContain('plan-zoom');
    expect(size, `${name} own background size`).toBe('0px 0px');
    expect(own, `${name} button filter`).toBe('none');
    const box = await button.boundingBox();
    expect(box?.width ?? 0, `${name} width`).toBeGreaterThanOrEqual(24);
    expect(box?.height ?? 0, `${name} height`).toBeGreaterThanOrEqual(24);
  }
  // the picture being scaled is not filtered
  expect(await computed(background.locator('[scaleStep] canvas'), 'filter')).toBe('none');
  await cancel(background);
});

test('wizard spinner buttons', async () => {
  await popupMenu(page, plan.canvas(page), await planEmptyPoint(page));
  await chooseMenuItem(page, 'Import background image...');
  const dialog = dialogByTitle(page, 'Background image wizard');
  await chooseFiles(page, dialog.getByRole('button', { name: 'Choose image...', exact: true }), TEXTURE_PNG);
  await wizardButtons(dialog).next.click();
  const arrows = steppers(fieldByLabel(dialog, 'Length of drawn line (cm):'));
  await expect(arrows).toHaveCount(2);
  for (const i of [0, 1]) {
    const arrow = arrows.nth(i);
    expect((await arrow.boundingBox())?.height ?? 0, `arrow ${i} height`).toBeGreaterThanOrEqual(12);
    // an edge that stands out of the surface, and a glyph that reads on the button's fill
    expect(contrast(await computed(arrow, 'border-top-color'), CHROME), `arrow ${i} edge`).toBeGreaterThanOrEqual(3);
    expect(contrast(await computed(arrow, 'color'), await computed(arrow, 'background-color')), `arrow ${i} glyph`).toBeGreaterThanOrEqual(4.5);
  }
  await cancel(dialog);
});

test('catalogue search field', async () => {
  const field = page.locator('#furniture-search-field');
  await expect(field).toBeVisible();
  // a dark field like the dialogs' (its magnifier is drawn on #furniture-filter::after, inverted alone)
  expect(await computed(field, 'background-color')).toBe('rgb(34, 42, 56)');
  expect(contrast(await computed(field, 'color'), await computed(field, 'background-color')), 'typed text').toBeGreaterThanOrEqual(4.5);
  const placeholder = await field.evaluate((element) => getComputedStyle(element, '::placeholder').color);
  expect(contrast(placeholder, await computed(field, 'background-color')), 'placeholder').toBeGreaterThanOrEqual(4.5);
  const magnifier = await page.locator('#furniture-filter').evaluate((element) => ({ filter: getComputedStyle(element, '::after').filter, image: getComputedStyle(element, '::after').backgroundImage }));
  expect(magnifier.filter).toBe('invert(1)');
  expect(magnifier.image).toContain('search.gif');
  expect(await computed(field, 'filter')).toBe('none');
});
