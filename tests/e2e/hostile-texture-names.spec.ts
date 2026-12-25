// A texture name and a category name that hold markup are text in the texture picker (the page-code wave, plan 6, Task 11; defect 865; Review Focus 2). The picker listed the catalogue as
// "<category> - <name>" and built each item from HTML text, so the name `<img src=x onerror=window.__pwned=1>` was parsed there (the item got a second image, `src="x"`).
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir, storedPreferencesText } from './support/data-dir';
import type { Guards } from './support/guards';
import { closeDialog, dialogByTitle, expectNothingOpen, markUnmodified, open3DViewDialog, openUi, slotButton, textureChooser } from './support/ui';
import { TEXTURE_PNG } from './support/wizards';

const HOSTILE = '<img src=x onerror=window.__pwned=1>';

let page: Page;
let guards: Guards;
let restoreData: () => void;

test.beforeAll(async ({ browser, baseURL, locale, viewport }) => {
  restoreData = snapshotDataDir();
  const context = await browser.newContext({ baseURL, locale, viewport });
  page = await context.newPage();
  guards = await openUi(page);
});

test.afterAll(async () => {
  // adding a texture makes the page write its preferences to the dev server's data directory: wait for the last write, then put the directory back as found
  try {
    await expect.poll(storedPreferencesText, 'the last preferences write').not.toContain('src=x');
  } finally {
    await page.context().close();
    restoreData();
  }
});

test.afterEach(async ({}, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    for (let i = 0; i < 3; i++) await page.keyboard.press('Escape');
  }
  await expectNothingOpen(page);
  await guards.expectClean();
});

test('a hostile texture and category name is text in the texture picker (defect 865)', async () => {
  // a category and a texture of the catalogue, both named with markup, as an imported file or a catalogue of the host could name them
  await page.evaluate(({ name, bytes }) => {
    const read = (key: string): unknown => Reflect.get(window, key);
    const construct = (key: string, ...args: unknown[]): unknown => Reflect.construct(read(key) as new (...a: unknown[]) => unknown, args);
    const catalog = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
    const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
    catalog.add(construct('TexturesCategory', name), construct('CatalogTexture', 'hostile-texture-id', name, image, 20, 20, null, true));
  }, { name: HOSTILE, bytes: [...TEXTURE_PNG.buffer] });
  try {
    const outer = await open3DViewDialog(page);
    await slotButton(outer, 'ground-texture-component').click();
    const picker = dialogByTitle(page, 'Ground texture');
    await expect(picker).toBeVisible();
    const item = textureChooser(picker).items.filter({ hasText: HOSTILE });
    await expect(item).toHaveCount(1);
    // the item reads the two names as they are; its one image is the texture's own (a blob), none is the `src=x` the name spells
    await expect(item).toHaveText(`${HOSTILE} - ${HOSTILE}`);
    await expect(item.locator('img')).toHaveCount(1);
    await expect(item.locator('img')).toHaveAttribute('src', /^blob:/);
    expect(await page.evaluate(() => Reflect.get(window, '__pwned'))).toBeUndefined();
    await expect(page.locator('img[src="x"]')).toHaveCount(0);
    await closeDialog(picker, 'Cancel');
    await closeDialog(outer, 'Cancel');
  } finally {
    await page.evaluate((name) => {
      const catalog = Reflect.get(window, 'application').getUserPreferences().getTexturesCatalog();
      for (const category of catalog.getCategories()) {
        for (const texture of category.getTextures()) if (texture.getName() === name) catalog.delete(texture);
      }
    }, HOSTILE);
  }
  await markUnmodified(page);
});
