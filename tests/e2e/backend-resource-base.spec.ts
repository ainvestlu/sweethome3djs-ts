// A saved design stands alone (page-code wave, plan 6, Task 15, final review Focus 3): the saved file names its resources by relative name (`resources/<sha256>.png`) and holds no address, so a design
// saved when the resources were served at one address opens when they are served at another. The spec saves a design with a texture made in the page, then opens it again from a page whose
// settings give another resource base (`/other-base/resources`: the editor's page is rewritten in transit and that base is answered from the mock's own resources), and finds the texture
// read from the new base, with no request to the old one.
import { test, expect } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { toolbarButton } from './support/ui';

interface PageTexture { getImage(): { getURL(): string } | null }
interface PageWall { getLeftSideTexture(): PageTexture | null }
interface PageHome { getWalls(): PageWall[] }
declare const application: { getHomes(): PageHome[] };
interface MockState { readonly designs: Record<string, { readonly files: number }>; readonly resources: string[] }

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

test('a design saved with a texture reopens when the page\'s resources are served from another base', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Another base');
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  const before = ((await (await request.get('/__mock/state')).json()) as MockState).resources;
  // a wall with a texture of one colour (a PNG made in the page)
  await page.evaluate(`(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const context = canvas.getContext('2d');
    context.fillStyle = '#40a040';
    context.fillRect(0, 0, 16, 16);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const texture = new CatalogTexture('one colour', new URLContent(URL.createObjectURL(png)), 100, 100);
    const home = window.application.getHomes()[0];
    const wall = new Wall(0, 0, 400, 0, 7.5, home.getWallHeight());
    wall.setLeftSideTexture(new HomeTexture(texture));
    home.addWall(wall);
    home.setModified(true);
  })()`);
  await toolbarButton(page, 'Save home').click();
  await expect.poll(async () => ((await (await request.get('/__mock/state')).json()) as MockState).designs[String(id)]?.files).toBe(1);
  const stored = ((await (await request.get('/__mock/state')).json()) as MockState).resources.filter((name) => name.endsWith('.png') && !before.includes(name));
  expect(stored.length, 'the texture is stored once').toBe(1);

  // another page: the editor's settings name another base for the resources, which the spec answers from the mock's own
  const other = await page.context().newPage();
  const asked: string[] = [];
  await other.route((url) => url.pathname === '/' && url.searchParams.get('design') === String(id), async (route) => {
    const answer = await route.fetch();
    const body = (await answer.text()).replace('"resources":"/resources"', '"resources":"/other-base/resources"');
    await route.fulfill({ response: answer, body });
  });
  await other.route('**/other-base/resources/**', (route) => {
    const url = new URL(route.request().url());
    asked.push(`${route.request().method()} ${url.pathname}`);
    return route.continue({ url: `${url.origin}${url.pathname.replace('/other-base', '')}` });
  });
  const oldBase: string[] = [];
  other.on('request', (call) => {
    if (new URL(call.url()).pathname.startsWith('/resources/')) oldBase.push(call.url());
  });
  const otherGuards = await attachGuards(other, EN_404_PATHS);
  await other.goto(designAddress(id));
  await expect(other.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => other.evaluate(() => application.getHomes().length)).toBe(1);
  await expect.poll(() => other.evaluate(() => application.getHomes()[0].getWalls().length)).toBe(1);
  const textureUrl = await other.evaluate(() => application.getHomes()[0].getWalls()[0].getLeftSideTexture()?.getImage()?.getURL() ?? null);
  expect(textureUrl).toContain('/other-base/resources/');
  expect(textureUrl).toContain(stored[0]);
  expect(asked.some((call) => call.startsWith('HEAD '))).toBe(true);
  expect(oldBase, 'nothing is asked of the old base').toEqual([]);
  await otherGuards.expectClean();
  await guards.expectClean();
});
