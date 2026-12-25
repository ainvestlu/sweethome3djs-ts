// The texture picker's recent textures each show their own image (the page-code wave, plan 6, Task 11; defect 866). The picker made one `var` element in its loop, so the images
// that were not loaded yet (a texture the page had not shown before) all came to the last item's closure: the first recent textures stayed blank and the last took each image in turn.
import { test, expect, type Page } from '@playwright/test';
import { snapshotDataDir, storedPreferencesText } from './support/data-dir';
import type { Guards } from './support/guards';
import { closeDialog, dialogByTitle, expectNothingOpen, inlineStyle, markUnmodified, open3DViewDialog, openUi, slotButton, textureChooser } from './support/ui';
import { TEXTURE_PNG } from './support/wizards';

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
  // setting the recent textures makes the page write its preferences to the dev server's data directory: wait for the last write, then put the directory back as found
  try {
    await expect.poll(storedPreferencesText, 'the last preferences write').not.toContain('recent-texture-one');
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

test('each recent texture shows its own image, also when it was never loaded before (defect 866)', async () => {
  // three recent textures whose images the page has not loaded: each content is a new blob, so the texture manager has none of them
  await page.evaluate((bytes) => {
    const read = (key: string): unknown => Reflect.get(window, key);
    const construct = (key: string, ...args: unknown[]): unknown => Reflect.construct(read(key) as new (...a: unknown[]) => unknown, args);
    const preferences = Reflect.get(window, 'application').getUserPreferences();
    const made = ['recent-texture-one', 'recent-texture-two', 'recent-texture-three'].map((id) => {
      const image = construct('BlobURLContent', new Blob([new Uint8Array(bytes)], { type: 'image/png' }));
      return construct('HomeTexture', construct('CatalogTexture', id, id, image, 20, 20, null, false));
    });
    Reflect.set(window, '__recentsBefore', preferences.getRecentTextures());
    preferences.setRecentTextures(made);
  }, [...TEXTURE_PNG.buffer]);
  try {
    const outer = await open3DViewDialog(page);
    await slotButton(outer, 'ground-texture-component').click();
    const picker = dialogByTitle(page, 'Ground texture');
    await expect(picker).toBeVisible();
    const recents = textureChooser(picker).recentItems;
    await expect(recents).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect.poll(() => inlineStyle(recents.nth(i), 'backgroundImage'), `recent texture ${i + 1}`).toMatch(/^url\(/);
    }
    await closeDialog(picker, 'Cancel');
    await closeDialog(outer, 'Cancel');
  } finally {
    await page.evaluate(() => Reflect.get(window, 'application').getUserPreferences().setRecentTextures(Reflect.get(window, '__recentsBefore')));
  }
  await markUnmodified(page);
});
