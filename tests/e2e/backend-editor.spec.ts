// The editor on the backend contract (docs/FORK.md, the backend page code; bin/lib/dev-backend.php is the backend): the design a page opens is saved to the backend, a reload opens it again,
// "Save as" makes a new design and opens its editor, and "Open" goes to the backend's list page whose link opens the design (a save the backend refuses: backend-save-error.spec.ts). Each test seeds a design of its own through the mock's test hook (`/__mock/designs`) and opens `/?design=<id>`: the bare address is design 1, shared by the other specs.
import { test, expect, type Page } from '@playwright/test';
import { designAddress, seedDesign } from './support/backend';
import { snapshotDataDir } from './support/data-dir';
import { attachGuards, EN_404_PATHS, type Guards } from './support/guards';
import { toolbarButton } from './support/ui';

interface PageHome { getName(): string | null; getWalls(): unknown[]; getRooms(): unknown[]; isModified(): boolean; setModified(modified: boolean): void }
declare const application: { getHomes(): PageHome[] };
interface MockDesign { readonly name: string; readonly current: number | null; readonly files: number }
interface MockState { readonly designs: Record<string, MockDesign>; readonly resources: string[] }

let restoreData: () => void;
test.beforeAll(() => {
  restoreData = snapshotDataDir();
});
test.afterAll(() => {
  restoreData();
});

let guards: Guards;
async function openDesign(page: Page, id: number): Promise<void> {
  guards = await attachGuards(page, EN_404_PATHS);
  await page.goto(designAddress(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
}

/** Adds a wall and a room to the page's home (the home is modified). */
async function build(page: Page): Promise<void> {
  await page.evaluate(() => {
    const home = Reflect.get(window, 'application').getHomes()[0];
    const Wall = Reflect.get(window, 'Wall');
    const Room = Reflect.get(window, 'Room');
    home.addWall(new Wall(0, 0, 400, 0, 7.5, home.getWallHeight()));
    home.addRoom(new Room([[0, 0], [400, 0], [400, 300], [0, 300]]));
    home.setModified(true);
  });
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(true);
}

async function mockState(page: Page): Promise<MockState> {
  return (await (await page.request.get('/__mock/state')).json()) as MockState;
}

const counts = (page: Page): Promise<{ walls: number; rooms: number }> => page.evaluate(() => ({ walls: application.getHomes()[0].getWalls().length, rooms: application.getHomes()[0].getRooms().length }));

test('save, reload, open: the design reopens from the backend, which holds one file of it', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Save reload open');
  await openDesign(page, id);
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe('Save reload open');
  await build(page);
  await toolbarButton(page, 'Save home').click();
  await expect.poll(async () => (await mockState(page)).designs[String(id)]?.files).toBe(1);
  expect(await page.evaluate(() => application.getHomes()[0].isModified())).toBe(false);
  await page.reload();
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await expect.poll(() => counts(page)).toEqual({ walls: 1, rooms: 1 });
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe('Save reload open');
  expect((await mockState(page)).designs[String(id)]).toMatchObject({ name: 'Save reload open', files: 1 });
  await guards.expectClean();
});

test('save as makes a new design and opens it', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Save as origin');
  await openDesign(page, id);
  await build(page);
  await toolbarButton(page, 'Save home').click();
  await expect.poll(async () => (await mockState(page)).designs[String(id)]?.files).toBe(1);
  const before = Object.keys((await mockState(page)).designs);
  await toolbarButton(page, 'Save home in a different file').click();
  // the page navigates: wait for the new address first, then for the new editor (the old page's toolbar is still there until it leaves)
  await expect.poll(() => new URL(page.url()).searchParams.get('design')).not.toBe(String(id));
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await page.waitForFunction(() => Reflect.get(window, 'application') !== undefined);
  const copy = new URL(page.url()).searchParams.get('design');
  expect(copy).not.toBeNull();
  expect(before).not.toContain(copy);
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  await expect.poll(() => counts(page)).toEqual({ walls: 1, rooms: 1 });
  const state = await mockState(page);
  expect(Object.keys(state.designs).length).toBe(before.length + 1);
  expect(state.designs[String(id)]?.files).toBe(1);
  await guards.expectClean();
});

test('open goes to the list page, whose link opens the design', async ({ page, request }) => {
  const id = await seedDesign(request, null, 'Open from the list');
  await openDesign(page, id);
  await toolbarButton(page, 'Open a home').click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/designs');
  const link = page.getByRole('link', { name: 'Open from the list', exact: true });
  await expect(link).toHaveAttribute('href', designAddress(id));
  await link.click();
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  expect(new URL(page.url()).searchParams.get('design')).toBe(String(id));
  await expect.poll(() => page.evaluate(() => application.getHomes().length)).toBe(1);
  expect(await page.evaluate(() => application.getHomes()[0].getName())).toBe('Open from the list');
});
