// The language a host names (editor-config "language"): the editor starts in it whatever the browser's language, here Catalan, which the editor has no texts for (it would start in English). The mock
// names none, so the page's configuration is completed on its way to the browser. A person's own choice in the preferences comes first.
import { test, expect } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards } from './support/guards';

test.use({ locale: 'ca-ES' });

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

test('a host in Spanish gets the editor in Spanish in a Catalan browser', async ({ page, request }) => {
  const guards = await attachGuards(page, ['/lib/resources/GardenCatalog_es.json', '/lib/resources/NaturalTexturesCatalog_es.json']); // those two have no Spanish names yet
  const address = designAddress(await seedDesign(request, null, 'Idioma'));
  await page.route((url) => url.pathname + url.search === address, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('"mode":"backend"', '"mode":"backend","language":"es"') });
  });
  await page.goto(address);
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toHaveAttribute('title', 'Crear Paredes');
  await guards.expectClean();
});
