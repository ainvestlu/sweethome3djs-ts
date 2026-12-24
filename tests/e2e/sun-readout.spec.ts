// The sun readout and its helpers in the location panel of the bar (the shadow lines brief, part B), in Chromium: "Sun 59.2° · az 219.3°" is the apparent sun of the camera's time,
// within 0.1 degree of NOAA's calculator (Luxembourg, 21 June 15:00 CEST, and Cape Town, 21 December 14:00 SAST); the three buttons set the date and the time to the solar noon of
// the solstices and of the equinox (the summer one on 21 December south of the equator); "Location not set" shows at 0 / 0 and nowhere else; the time-zone hint is a hint,
// never applied, and the Etc/GMT zones are listed with their real sign; the shadow lines box and the detail of the selected window (elevation, azimuth, profile angle, and what
// the lines ignore). The guards see no Content-Security-Policy report and no console error.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { gotoEditor, setLightingSettings, setSkyClock, MEDIUM, type Place } from './support/scene-page';

const LUXEMBOURG: Place = { latitude: 49.6, longitude: 6.13, timeZone: 'Europe/Luxembourg', northDirection: 0 };
const CAPE_TOWN: Place = { latitude: -33.9, longitude: 18.4, timeZone: 'Africa/Johannesburg', northDirection: 0 };

// one editor page for the four tests (the load is most of their time), its location panel open
let page: Page;
let guards: Awaited<ReturnType<typeof attachGuards>>;

test.beforeAll(async ({ browser }) => {
  page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, MEDIUM);
  await gotoEditor(page);
  await page.locator('.lighting-bar-location').click();
  await expect(page.locator('.lighting-bar-location-panel')).toBeVisible();
});

/** Opens or closes the location panel, whatever it was. */
async function panel(open: boolean): Promise<void> {
  const shown = await page.locator('.lighting-bar-location-panel').isVisible();
  if (shown !== open) await page.locator('.lighting-bar-location').click();
  await expect(page.locator('.lighting-bar-location-panel')).toBeVisible({ visible: open });
}

test.afterAll(async () => {
  await guards.expectClean();
  await page.close();
});

/** The camera's time of the page's home as an ISO string of its UTC fields (the wall clock of the home's zone). */
const clock = (page: Page): Promise<string> => page.evaluate(() => new Date(Reflect.get(window, 'application').getHomes()[0].getTopCamera().getTime()).toISOString().slice(0, 19));

const readout = (page: Page): Promise<[number, number]> => page.locator('.lighting-bar-sun-readout').textContent().then((text) => {
  const match = /^Sun (-?\d+\.\d)° · az (\d+\.\d)°$/.exec(text ?? '');
  if (match === null) throw new Error(`the readout reads "${text}"`);
  return [Number(match[1]), Number(match[2])];
});

test('the readout is the sun of the camera\'s time within 0.1 degree of NOAA, north and south of the equator, and follows the time', async () => {
  // NOAA (the audit's calculator): Luxembourg 2026-06-21 13:00 UTC 59.23 / 219.28; Cape Town 2026-12-21 12:00 UTC 70.46 / 297.42
  await setSkyClock(page, '2026-06-21T15:00:00', LUXEMBOURG);
  const [north, northAzimuth] = await readout(page);
  expect(Math.abs(north - 59.23), `elevation ${north}`).toBeLessThanOrEqual(0.1);
  expect(Math.abs(northAzimuth - 219.28), `azimuth ${northAzimuth}`).toBeLessThanOrEqual(0.1);
  await expect(page.locator('.lighting-bar-sun-readout')).toHaveText(/^Sun 59\.\d° · az 219\.\d°$/);
  await setSkyClock(page, '2026-12-21T14:00:00', CAPE_TOWN);
  const [south, southAzimuth] = await readout(page);
  expect(Math.abs(south - 70.46), `elevation ${south}`).toBeLessThanOrEqual(0.1);
  expect(Math.abs(southAzimuth - 297.42), `azimuth ${southAzimuth}`).toBeLessThanOrEqual(0.1);
  // the time slider moves it
  await page.locator('.lighting-bar-time').fill('1140');
  const [evening] = await readout(page);
  expect(evening).toBeLessThan(south);
});

test('the three buttons set the date and the time to the solar noon: 21 June 13:37, 20 March 12:43, 21 December 12:34 at Luxembourg, both cameras, the home modified; south of the equator the summer one is 21 December', async () => {
  await setSkyClock(page, '2026-01-01T09:00:00', LUXEMBOURG);
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setModified(false));
  const near = async (expected: string): Promise<void> => {
    const got = Date.parse(`${await clock(page)}Z`);
    expect(Math.abs(got - Date.parse(`${expected}Z`)), `the clock reads ${new Date(got).toISOString()}, NOAA's noon ${expected}`).toBeLessThanOrEqual(30000);
  };
  await page.getByRole('button', { name: 'Summer solstice noon' }).click();
  await near('2026-06-21T13:37:18');
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(true);
  await expect(page.locator('.lighting-bar-date-label')).toHaveText('21 Jun');
  await expect(page.locator('.lighting-bar-time-label')).toHaveText('13:37');
  expect(await page.evaluate(() => { const h = Reflect.get(window, 'application').getHomes()[0]; return h.getObserverCamera().getTime() === h.getTopCamera().getTime(); }), 'both cameras').toBe(true);
  const [summer] = await readout(page);
  expect(Math.abs(summer - 63.84)).toBeLessThanOrEqual(0.1);
  await page.getByRole('button', { name: 'Equinox noon' }).click();
  await near('2026-03-20T12:42:55');
  await page.getByRole('button', { name: 'Winter solstice noon' }).click();
  await near('2026-12-21T12:33:33');
  const [winter, winterAzimuth] = await readout(page);
  expect(Math.abs(winter - 16.96)).toBeLessThanOrEqual(0.1);
  expect(Math.abs(winterAzimuth - 180)).toBeLessThanOrEqual(0.1);
  await setSkyClock(page, '2026-01-01T09:00:00', CAPE_TOWN);
  await page.getByRole('button', { name: 'Summer solstice noon' }).click();
  expect((await clock(page)).slice(0, 10)).toBe('2026-12-21');
  await page.getByRole('button', { name: 'Winter solstice noon' }).click();
  expect((await clock(page)).slice(0, 10)).toBe('2026-06-21');
});

test('"Location not set" shows at latitude 0 and longitude 0 and nowhere else; the zone hint follows the longitude, is only a hint, and Etc/GMT zones are listed with their real sign', async () => {
  const warning = page.locator('.lighting-bar-warning');
  const hint = page.locator('.lighting-bar-hint');
  const zone = page.locator('.lighting-bar-time-zone');
  await panel(true);
  const zoneBefore = await zone.inputValue();
  const place = async (latitude: string, longitude: string): Promise<void> => {
    await page.locator('.lighting-bar-latitude').fill(latitude);
    await page.locator('.lighting-bar-latitude').press('Enter');
    await page.locator('.lighting-bar-longitude').fill(longitude);
    await page.locator('.lighting-bar-longitude').press('Enter');
  };
  // a new home is at 0 N, 0 E: no place yet
  await place('0', '0');
  await expect(warning).toBeVisible();
  await expect(warning).toHaveText('Location not set');
  await expect(hint).toBeHidden();
  await place('0', '3');
  await expect(warning).toBeHidden();
  await place('5', '0');
  await expect(warning).toBeHidden();
  await place('49.6', '15.5');
  await expect(hint).toHaveText('Suggested: UTC+1 (Etc/GMT-1)');
  expect(await zone.inputValue(), 'the hint changes nothing').toBe(zoneBefore);
  await place('-33.9', '-70.7');
  await expect(hint).toHaveText('Suggested: UTC-5 (Etc/GMT+5)');
  await expect(zone.locator('option[value="Etc/GMT-1"]')).toHaveText('Etc/GMT-1 (UTC+1)');
  await expect(zone.locator('option[value="Etc/GMT+5"]')).toHaveText('Etc/GMT+5 (UTC-5)');
  await place('49.6', '6.13');
  await expect(hint).toHaveText('Suggested: UTC');
});

test('the shadow lines box switches the home\'s lines (saved with the home), and the selected window\'s detail gives the sun, the profile angle and what the lines ignore', async () => {
  await setSkyClock(page, '2026-06-21T12:00:00', LUXEMBOURG);
  await panel(true);
  const box = page.locator('.lighting-bar-lines');
  const detail = page.locator('.lighting-bar-shadow-detail');
  await expect(box).not.toBeChecked();
  await page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    const pieces = [];
    for (const category of window.application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
    win.setX(300); win.setY(400); win.setAngle(Math.PI); win.setWidth(150); win.setElevation(0); win.setHeight(236.7);
    home.addPieceOfFurniture(win);
    home.setSelectedItems([win]);
    home.setModified(false);
  })()`);
  await expect(detail).toBeHidden();
  await box.check();
  expect(await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; return [home.getProperty('sweethome3djs-ts.shadow-lines'), home.isModified()]; })).toEqual(['on', true]);
  // the panel is open, which hides the detail: close it
  await panel(false);
  await expect(detail).toBeVisible();
  const rows = detail.locator('.lighting-bar-shadow-line');
  await expect(rows).toHaveCount(5);
  await expect(rows.nth(0)).toHaveText(/^faces \d+\.\d° · outside: (front|back) of the piece( \(guessed: check it\))?$/);
  await expect(rows.nth(1)).toHaveText(/^Summer 13:3\d · sun 63\.8° · az 18[01]\.\d° · profile 63\.8° · 0 % shaded$/);
  await expect(rows.nth(2)).toHaveText(/^Winter 12:3\d · sun 17\.0° · az 18[01]\.\d° · profile 17\.0° · 0 % shaded$/);
  await expect(rows.nth(3)).toContainText('Outside is');
  await expect(detail.locator('select')).toHaveValue('auto');
  await expect(rows.nth(4)).toContainText('window piece itself');
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; home.setSelectedItems([]); });
  await expect(detail).toBeHidden();
  await panel(true);
  await box.uncheck();
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getProperty('sweethome3djs-ts.shadow-lines'))).toBeNull();
});

test('the readout is no live region (a slider would be announced many times a second), and on a short 3D pane (800 x 600) the location panel scrolls instead of being clipped', async () => {
  await panel(true);
  const readoutElement = page.locator('.lighting-bar-sun-readout');
  await expect(readoutElement).toHaveAttribute('aria-live', 'off');
  await page.setViewportSize({ width: 800, height: 600 });
  const box = await page.locator('.lighting-bar-location-panel').boundingBox();
  const view = await page.locator('#home-3D-view').boundingBox();
  if (box === null || view === null) throw new Error('no box');
  expect(box.y, 'the top of the panel is inside the page').toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, 'and its bottom does not pass the bar').toBeLessThanOrEqual(600);
  const overflow = await page.locator('.lighting-bar-location-panel').evaluate((element) => getComputedStyle(element).overflowY);
  expect(overflow).toBe('auto');
  expect(box.x, 'the panel starts inside the 3D pane').toBeGreaterThanOrEqual(view.x);
  expect(box.y, 'under its top').toBeGreaterThanOrEqual(view.y);
  expect(box.x + box.width, 'inside its right edge').toBeLessThanOrEqual(view.x + view.width);
  expect(box.y + box.height, 'and above its bottom').toBeLessThanOrEqual(view.y + view.height);
  await page.setViewportSize({ width: 1280, height: 800 });
});

test('the outside of a window chosen in the detail ("Outside is") turns its lines round at once, is kept when the home is saved and opened again, and the detail says it was set by hand', async () => {
  await setSkyClock(page, '2026-06-21T12:00:00', LUXEMBOURG);
  await panel(false);
  await page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    const pieces = [];
    for (const category of window.application.getUserPreferences().getFurnitureCatalog().getCategories()) pieces.push(...category.getFurniture());
    for (const piece of [...home.getFurniture()]) home.deletePieceOfFurniture(piece);
    const win = new HomeDoorOrWindow(pieces.find((p) => p.getName() === 'Window'));
    win.setX(300); win.setY(400); win.setAngle(Math.PI); win.setWidth(150); win.setElevation(0); win.setHeight(236.7);
    home.addPieceOfFurniture(win);
    ShadowLinesModel.setOn(home, true);
    home.setSelectedItems([win]);
  })()`);
  const detail = page.locator('.lighting-bar-shadow-detail');
  const select = detail.locator('select');
  await expect(select).toHaveValue('auto');
  await expect(detail).toContainText('outside: back of the piece');
  await expect(detail).toContainText('(guessed: check it)');
  await expect(detail).not.toContainText('set by hand');
  await select.focus();
  await select.selectOption('front');
  // the front of this window looks north, away from the summer sun: no direct sun
  await expect(detail).toContainText('outside: front of the piece (set by hand)');
  await expect(detail, 'chosen by hand: no longer a guess').not.toContainText('guessed');
  await expect(detail).toContainText('no direct sun');
  await expect(detail.locator('select'), 'the focus stays on the select when the detail is built again').toBeFocused();
  const id = await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getFurniture()[0].getId());
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const file = test.info().outputPath('outside.sh3d');
  await download.saveAs(file);
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; Reflect.set(window, 'savedHome', home); home.setModified(false); });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click()]);
  await chooser.setFiles(file);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] !== Reflect.get(window, 'savedHome'))).toBe(true);
  expect(await page.evaluate(`ShadowLinesModel.outsideOf(window.application.getHomes()[0], ${JSON.stringify(id)})`)).toBe('front');
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; home.setSelectedItems([home.getFurniture()[0]]); });
  await expect(page.locator('.lighting-bar-shadow-detail')).toContainText('outside: front of the piece (set by hand)');
  await expect(page.locator('.lighting-bar-shadow-detail select')).toHaveValue('front');
  await page.locator('.lighting-bar-shadow-detail select').selectOption('auto');
  await expect(page.locator('.lighting-bar-shadow-detail')).toContainText('outside: back of the piece');
});
