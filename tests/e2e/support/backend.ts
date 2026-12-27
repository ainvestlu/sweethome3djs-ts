// What the specs that open a design of the backend mock need (bin/lib/dev-backend.php): a design made through the test hook, its address, and the mock's state.
import type { APIRequestContext, Page } from '@playwright/test';
import type { Guards } from './guards';
import { fixtureBytes } from './home-fixture';
import path from 'node:path';

/** The home the bb90e71 build saved (tests/e2e/fixtures/home-bb90e71), its name in the file and the name its design gets. */
export const FIXTURE_FILE = path.join(__dirname, '..', 'fixtures', 'home-bb90e71', 'Casa Fixture ñ.sh3x');
export const FIXTURE_NAME = 'Casa Fixture ñ';

/** The address of the editor of design <id>. */
export function designAddress(id: number, query = ''): string {
  return `/?design=${id}${query}`;
}

/**
 * Waits for the editor of design <id> to be up again after a navigation the page makes itself (the login's return): the page is at the design's address and loaded, and its design is open
 * (the application holds its home). The recovery question is asked only after that boot, which a loaded machine stretches to seconds, so a wait for the question alone would count the boot
 * in its own 5 s. Both waits end on the page's own event (a navigation, the home added), as `goto` does, not on a number.
 */
export async function editorReopened(page: Page, id: number): Promise<void> {
  await page.waitForURL((url) => url.pathname + url.search === designAddress(id), { waitUntil: 'load' });
  await page.waitForFunction(() => Reflect.get(window, 'application')?.getHomes().length === 1);
}

/** Makes a design through the mock's test hook (with <zip> as its first file when given), and returns its id. */
export async function seedDesign(request: APIRequestContext, zip: Buffer | null = null, name?: string): Promise<number> {
  const response = await request.post(`/__mock/designs${name === undefined ? '' : `?name=${encodeURIComponent(name)}`}`, {
    data: zip ?? '', headers: { 'Content-Type': 'application/zip' },
  });
  if (response.status() !== 200) {
    throw new Error(`the mock refused to make a design: ${response.status()} ${await response.text()}`);
  }
  const answer = (await response.json()) as { design?: unknown };
  if (typeof answer.design !== 'number') {
    throw new Error(`the mock answered no design: ${JSON.stringify(answer)}`);
  }
  return answer.design;
}

/** Makes a copy of design <library> that follows it: from then on each save of <library> is a version it publishes (the mock's rule). */
export async function seedCopy(request: APIRequestContext, library: number, name: string): Promise<number> {
  const response = await request.post(`/__mock/designs?copy_of=${library}&name=${encodeURIComponent(name)}`);
  const answer: unknown = await response.json();
  const design: unknown = typeof answer === 'object' && answer !== null ? Reflect.get(answer, 'design') : undefined;
  if (typeof design !== 'number') {
    throw new Error(`the mock made no copy: ${response.status()} ${JSON.stringify(answer)}`);
  }
  return design;
}

/** Makes a design of the home a bb90e71 build saved (the fixture, its URLs given this run's port), named "Casa Fixture ñ". */
export function seedFixtureDesign(request: APIRequestContext): Promise<number> {
  return seedDesign(request, fixtureBytes(FIXTURE_FILE), FIXTURE_NAME);
}

/** What the mock says about itself: its designs with their files, for a spec that asks how many files a design holds. */
export async function mockState(request: APIRequestContext): Promise<unknown> {
  const response = await request.get('/__mock/state');
  return response.json();
}

/**
 * How many homes the auto-recovery store (IndexedDB, SweetHome3DJS / Recovery) holds: its `<name>.recovered` records (the other records are their contents). A home that was modified is
 * copied there while it is edited, and the copy is deleted a second after the home is saved: a reload before that offers the copy (a native confirm).
 */
export function recoveredCopies(page: Page): Promise<number> {
  return page.evaluate(() => new Promise<number>((resolve) => {
    const opening = indexedDB.open('SweetHome3DJS');
    opening.onerror = () => resolve(-1);
    opening.onsuccess = () => {
      const db = opening.result;
      if (!db.objectStoreNames.contains('Recovery')) {
        db.close();
        resolve(0);
        return;
      }
      const reading = db.transaction('Recovery').objectStore('Recovery').getAllKeys();
      reading.onerror = () => resolve(-1);
      reading.onsuccess = () => {
        db.close();
        resolve(reading.result.filter((key) => typeof key === 'string' && key.endsWith('.recovered')).length);
      };
    };
  }));
}

const NOT_FOUND_TEXT = 'Failed to load resource: the server responded with a status of 404 (Not Found)';

/** The console errors of the page other than the 404 line the contract's own answers cause (a design with no file yet, a resource asked before it is sent). */
export function consoleErrorsBesides404(guards: Guards): string[] {
  return guards.consoleErrors.filter((text) => text !== NOT_FOUND_TEXT);
}

/** The console line of a failed request answered with <status> (Chromium's own wording), for a spec that makes the backend answer an error on purpose. */
export function failedLoadLine(status: number): string {
  const reasons: Record<number, string> = { 401: 'Unauthorized', 409: 'Conflict', 500: 'Internal Server Error' };
  return `Failed to load resource: the server responded with a status of ${status} (${reasons[status]})`;
}

/** Takes the console errors a spec has just asserted out of the guard, so that `expectClean` judges only what is left. */
export function acceptConsoleErrors(guards: Guards): void {
  const left = guards.consoleErrors.filter((text) => text === NOT_FOUND_TEXT);
  guards.consoleErrors.splice(0, guards.consoleErrors.length, ...left);
}
