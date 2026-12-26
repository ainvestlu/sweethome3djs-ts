// A furniture model that is one file of the home (an entry "0", as homes saved by older versions hold) is stored by a save as resources/<sha256>.obj, no archive: the design reopened must
// load it, as it did before the save, and not draw the red box of a model that can not be read (defect 870).
import { createHash } from 'node:crypto';
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { toolbarButton } from './support/ui';
import { makeZip } from './support/zip';

interface PageHome { setModified(modified: boolean): void }
declare const application: { getHomes(): PageHome[] };

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

const OBJ = Buffer.from('v 0 0 0\nv 1 0 0\nv 1 1 0\nv 0 1 0.5\nf 1 2 3 4\n');
const HOME = `<?xml version='1.0'?>
<home version='7400' name='Bare model' camera='topCamera' wallHeight='250.0'>
  <pieceOfFurniture id='pieceOfFurniture-1' name='Panel' model='0' x='100' y='100' width='80' depth='40' height='60'/>
</home>`;

/** What the page's model manager makes of the model of the home's piece: its address (below the origin) and "loaded", or the error. */
function modelOf(page: Page): Promise<{ url: string; outcome: string }> {
  return page.evaluate(() => new Promise<{ url: string; outcome: string }>((resolve) => {
    const content = Reflect.get(window, 'application').getHomes()[0].getFurniture()[0].getModel();
    const url = String(content.getURL()).replace(location.origin, '');
    Reflect.get(window, 'ModelManager').getInstance().loadModel(content, {
      modelUpdated: () => resolve({ url, outcome: 'loaded' }),
      modelError: (error: unknown) => resolve({ url, outcome: String(error) }),
    });
  }));
}

test('a model stored as a file of its own loads again when the design is reopened (defect 870)', async ({ page, request }) => {
  const id = await seedDesign(request, makeZip([{ name: 'Home.xml', data: Buffer.from(HOME) }, { name: '0', data: OBJ }]), 'Bare model');
  const stored = `/resources/${createHash('sha256').update(OBJ).digest('hex')}.obj`;
  // the save asks for the resource before it sends it
  const guards = await attachGuards(page, [...EN_404_PATHS, stored]);
  await page.goto(designAddress(id));
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application')?.getHomes().length)).toBe(1);
  expect((await modelOf(page)).outcome).toBe('loaded');
  await page.evaluate(() => application.getHomes()[0].setModified(true));
  const saved = page.waitForResponse((response) => response.request().method() === 'POST' && response.url().endsWith(`/designs/${id}/file`));
  await toolbarButton(page, 'Save home').click();
  expect((await saved).status()).toBe(200);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application')?.getHomes().length)).toBe(1);
  expect(await modelOf(page)).toEqual({ url: stored, outcome: 'loaded' });
  await guards.expectClean();
});
