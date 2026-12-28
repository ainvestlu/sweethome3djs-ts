// The time and season bar over the 3D view and its light settings menu (the lighting plan, Task 4, steps 3 and 4), in Chromium, against the lighting design,
// docs/superpowers/specs/2026-12-21-lighting-design.md: section 3 (the sliders set both cameras; a new home is today at 12:00), section 8 (the settings kept in local
// storage) and section 9 (S9: the bar over the 3D view, bottom centre; the time slider steps 5 minutes and the date slider 1 day, from the keyboard too; dragging moves
// sun and sky live; Plain colour is the home's sky colour). The plan's Review Focus 3, the drag over the large home, is tests/e2e/lighting-drag.spec.ts. The guards
// see no Content-Security-Policy report and no console error.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { LOW, noVegetation, setCamera, setLightingSettings, setSkyClock } from './support/scene-page';

/** The picture of the 3D view, decoded in the page: its size and RGBA bytes. */
const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  return { width: bitmap.width, height: bitmap.height, data: Array.from(context.getImageData(0, 0, bitmap.width, bitmap.height).data) };
})`;
interface Picture { width: number; height: number; data: number[] }
const picture = async (page: Page): Promise<Picture> =>
  page.evaluate<Picture>(`${DECODE}(${JSON.stringify((await page.locator('#home-3D-view').screenshot()).toString('base64'))})`);
const rgb = (p: Picture, x: number, y: number): number[] => [0, 1, 2].map((k) => p.data[(y * p.width + x) * 4 + k]);

// In the page: resolves when the lighting's environment map waits for no throttle and two frames were drawn after it.
const SKY_SETTLED = `new Promise((resolve) => {
  const lighting = window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView().lighting;
  const frames = (count, then) => requestAnimationFrame(() => (count > 1 ? frames(count - 1, then) : then()));
  const wait = () => (lighting.isEnvironmentPending() ? requestAnimationFrame(wait) : frames(2, resolve));
  frames(2, wait);
})`;
const skySettled = (page: Page): Promise<unknown> => page.evaluate(SKY_SETTLED);

/** The cameras' times of the page's home: the top camera's, the observer camera's. */
const cameraTimes = (page: Page): Promise<number[]> =>
  page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; return [home.getTopCamera().getTime(), home.getObserverCamera().getTime()]; });
const utc = (iso: string): number => Date.parse(`${iso}Z`);

/** Opens the editor with the bar shown. */
async function open(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await expect(page.locator('.lighting-bar')).toBeVisible();
  await noVegetation(page);
}

/** The page position of the time slider's thumb at `value`: the thumb (16 px) travels from the track's start to its end. */
async function thumbAt(slider: Locator, value: number, max: number, min = 0): Promise<{ x: number; y: number }> {
  const box = await slider.boundingBox();
  if (box === null) throw new Error('the slider is not shown');
  return { x: box.x + 8 + (box.width - 16) * (value - min) / (max - min), y: box.y + box.height / 2 };
}

const timeSlider = (page: Page): Locator => page.locator('.lighting-bar-time');
const dateSlider = (page: Page): Locator => page.locator('.lighting-bar-date');
const timeLabel = (page: Page): Locator => page.locator('.lighting-bar-time-label');
const dateLabel = (page: Page): Locator => page.locator('.lighting-bar-date-label');

test('S9: the bar is shown over the 3D view, inside it at its bottom centre; a new home reads 12:00 and today\'s date (section 3)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  const bar = await page.locator('.lighting-bar').boundingBox();
  const view = await page.locator('#home-3D-view').boundingBox();
  if (bar === null || view === null) throw new Error('not shown');
  expect(bar.height).toBe(44);
  expect(bar.x).toBeGreaterThanOrEqual(view.x);
  expect(bar.x + bar.width).toBeLessThanOrEqual(view.x + view.width);
  expect(bar.y).toBeGreaterThanOrEqual(view.y);
  expect(Math.abs(view.y + view.height - (bar.y + bar.height) - 12), 'its bottom 12 px over the view\'s').toBeLessThanOrEqual(1.5);
  expect(Math.abs(bar.x + bar.width / 2 - (view.x + view.width / 2)), 'centred').toBeLessThanOrEqual(1.5);
  // over the view: the element at its centre is the bar's
  expect(await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e !== null && e.closest('.lighting-bar') !== null; },
    [bar.x + bar.width / 2, bar.y + bar.height / 2])).toBe(true);
  await expect(timeLabel(page)).toHaveText('12:00');
  const today = await page.evaluate(() => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date()));
  await expect(dateLabel(page)).toHaveText(today);
  await expect(page.locator('.lighting-bar-glyph')).toBeVisible();
  // a new home is at 0 / 0 / UTC (the owner's request T4-E), its place on the bar
  await expect(page.locator('.lighting-bar-place')).toHaveText('0.00° N 0.00° E');
  expect(await page.evaluate(() => { const c = Reflect.get(window, 'application').getHomes()[0].getCompass(); return [c.getLatitude(), c.getLongitude(), c.getTimeZone()]; })).toEqual([0, 0, 'UTC']);
  await expect(timeSlider(page)).toHaveAttribute('aria-label', 'Time of day');
  await expect(dateSlider(page)).toHaveAttribute('aria-label', 'Date');
  await guards.expectClean();
});

test('S9: dragging the time thumb with the mouse from 12:00 to 21:30 turns the horizon toward the sun warmer, live, and sets both cameras; the home is modified', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await open(page);
  await setSkyClock(page, '2026-06-21T12:00');
  // looking level toward where the sun sets at 21:30 (its azimuth then)
  const toSun = await page.evaluate(`Astronomy.sunDirection(window.application.getHomes()[0].getCompass(), ${utc('2026-06-21T21:30')})`) as number[];
  await setCamera(page, 'observer', 0, 0, 170, Math.atan2(-toSun[0], toSun[2]), 0);
  await expect(timeLabel(page)).toHaveText('12:00');
  const noon = await picture(page);
  const row = Math.floor(noon.height / 2) - 4;
  const horizonNoon = rgb(noon, 100, row);
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].setModified(false));
  const from = await thumbAt(timeSlider(page), 720, 1435);
  const to = await thumbAt(timeSlider(page), 1290, 1435);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(from.x + (to.x - from.x) * i / 20, from.y);
  }
  // live: before the release, the label and both cameras follow
  await expect(timeLabel(page)).toHaveText('21:30');
  await expect.poll(() => cameraTimes(page)).toEqual([utc('2026-06-21T21:30'), utc('2026-06-21T21:30')]);
  await page.mouse.up();
  // not undoable; the editor's controller marks the home modified at each change of a camera's time, as Java's (HomeController.addNotUndoableModificationListeners)
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(true);
  await skySettled(page);
  const evening = rgb(await picture(page), 100, row);
  expect(evening[0], `the horizon at 21:30 ${evening} is warm`).toBeGreaterThan(evening[2]);
  expect(evening[0] - evening[2], `warmer than at noon ${horizonNoon}`).toBeGreaterThan(horizonNoon[0] - horizonNoon[2] + 40);
  await expect(page.locator('.lighting-bar-glyph')).toHaveAttribute('class', 'lighting-bar-glyph sun');
  await guards.expectClean();
});

test('S9: the arrow keys on the focused sliders step 5 minutes and 1 day, on both cameras', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await open(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await timeSlider(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(timeLabel(page)).toHaveText('12:05');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(timeLabel(page)).toHaveText('11:55');
  expect(await cameraTimes(page)).toEqual([utc('2026-06-21T11:55'), utc('2026-06-21T11:55')]);
  await dateSlider(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(dateLabel(page)).toHaveText('22 Jun');
  expect(await cameraTimes(page)).toEqual([utc('2026-06-22T11:55'), utc('2026-06-22T11:55')]);
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(dateLabel(page)).toHaveText('20 Jun');
  expect(await cameraTimes(page)).toEqual([utc('2026-06-20T11:55'), utc('2026-06-20T11:55')]);
  await guards.expectClean();
});

test('S8 and S9: "Plain colour" chosen in the menu shows the home\'s sky colour at once and stays after a reload; so does quality High', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await open(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getEnvironment().setSkyColor(0x336699));
  await setCamera(page, 'observer', 0, 0, 170, Math.PI, 0);
  const skyPixel = async (): Promise<number[]> => rgb(await picture(page), 100, 20);
  expect(await skyPixel(), 'the realistic sky first').not.toEqual([0x33, 0x66, 0x99]);
  const menu = page.locator('.lighting-bar-menu:not(.lighting-bar-location-panel)');
  await expect(menu).toBeHidden();
  await page.locator('.lighting-bar-settings').click();
  await expect(menu).toBeVisible();
  await menu.getByText('Plain colour').click();
  await skySettled(page);
  expect(await skyPixel(), 'the plain sky').toEqual([0x33, 0x66, 0x99]);
  await menu.getByText('High').click();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomeController(Reflect.get(window, 'application').getHomes()[0])
    .getHomeController3D().getView().lighting.getQuality())).toBe('high');
  // Escape closes the menu
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await page.reload();
  await expect(page.locator('.lighting-bar')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await page.locator('.lighting-bar-settings').click();
  await expect(menu.getByLabel('Plain colour')).toBeChecked();
  await expect(menu.getByLabel('High')).toBeChecked();
  await expect(menu.getByLabel('Neutral')).toBeChecked();
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomeController(Reflect.get(window, 'application').getHomes()[0])
    .getHomeController3D().getView().lighting.getQuality())).toBe('high');
  await noVegetation(page);
  await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].getEnvironment().setSkyColor(0x336699));
  await setSkyClock(page, '2026-06-21T12:00');
  await setCamera(page, 'observer', 0, 0, 170, Math.PI, 0);
  expect(await skyPixel(), 'the plain sky after the reload').toEqual([0x33, 0x66, 0x99]);
  await guards.expectClean();
});

test('section 3: the time set by the bar is saved on both cameras: the home saved to the computer and opened again holds it', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await open(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await timeSlider(page).focus();
  await page.keyboard.press('ArrowRight');
  await dateSlider(page).focus();
  await page.keyboard.press('ArrowLeft');
  const set = [utc('2026-06-20T12:05'), utc('2026-06-20T12:05')];
  expect(await cameraTimes(page)).toEqual(set);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const file = test.info().outputPath('bar-time.sh3d');
  await download.saveAs(file);
  // the home opened is another one (the saved one marked unmodified: no question about it)
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; Reflect.set(window, 'savedHome', home); home.setModified(false); });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click()]);
  await chooser.setFiles(file);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] !== Reflect.get(window, 'savedHome'))).toBe(true);
  expect(await cameraTimes(page)).toEqual(set);
  await expect(timeLabel(page)).toHaveText('12:05');
  await expect(dateLabel(page)).toHaveText('20 Jun');
  await expect(page.locator('.lighting-bar'), 'the closed home\'s bar is gone').toHaveCount(1);
  await guards.expectClean();
});

/** The sun's elevation in degrees at the current camera's time, at the home's compass. */
const sunElevation = (page: Page): Promise<number> => page.evaluate(`(() => {
  const home = window.application.getHomes()[0];
  return Math.asin(Astronomy.sunDirection(home.getCompass(), home.getCamera().getTime())[1]) * 180 / Math.PI;
})()`);
test('the orientation typed on the bar turns the sun and the shadows, not the plan; it is the compass dialog\'s north and it undoes', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await open(page);
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; home.addWall(new Wall(0, 0, 400, 0, 10, 250)); home.getTopCamera().setTime(Date.UTC(2026, 5, 21, 9)); })()`);
  // the angle of the sun's light seen from above, in degrees, and the wall of the plan
  const sun = (): Promise<number> => page.evaluate(`(() => { const home = window.application.getHomes()[0]; const d = Astronomy.sunDirection(home.getCompass(), home.getTopCamera().getTime()); return Math.atan2(d[2], d[0]) * 180 / Math.PI; })()`);
  const wall = (): Promise<number[]> => page.evaluate(`(() => { const w = window.application.getHomes()[0].getWalls()[0]; return [w.getXStart(), w.getYStart(), w.getXEnd(), w.getYEnd()]; })()`);
  const before = await sun();
  await page.locator('.lighting-bar-location').click();
  const north = page.locator('.lighting-bar-north');
  await expect(north).toHaveValue('0');
  await north.fill('25');
  await north.press('Enter');
  await expect(north).toHaveValue('25');
  expect((await sun() - before + 360) % 360).toBeCloseTo(25, 1);
  expect(await wall()).toEqual([0, 0, 400, 0]);
  await page.evaluate(() => Reflect.get(window, 'application').getHomeController(Reflect.get(window, 'application').getHomes()[0]).getPlanController().modifyCompass());
  const dialog = page.locator('.dialog-container.visible:not(.closing)');
  await expect(dialog.locator('[data-name="north-direction-input"] input')).toHaveValue('25');
  await dialog.locator('.dialog-ok-button').click();
  await page.locator('#toolbar-button-UNDO').click();
  await page.locator('#toolbar-button-UNDO').click();
  await expect(north).toHaveValue('0');
  expect((await sun() - before + 360) % 360).toBeCloseTo(0, 1);
  await guards.expectClean();
});

/** The home's compass: latitude and longitude in degrees, 2 decimals, and the zone. */
const place = (page: Page): Promise<[number, number, string]> => page.evaluate(() => {
  const compass = Reflect.get(window, 'application').getHomes()[0].getCompass();
  return [Math.round(compass.getLatitude() * 18000 / Math.PI) / 100, Math.round(compass.getLongitude() * 18000 / Math.PI) / 100, compass.getTimeZone()];
});

test('T4-E: the place on the bar opens with one click the latitude, longitude and time zone, which move the sun, are the compass dialog\'s, undo and are saved', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await setLightingSettings(page, LOW);
  await open(page);
  const pin = page.locator('.lighting-bar-location');
  const panel = page.locator('.lighting-bar-location-panel');
  const placeText = page.locator('.lighting-bar-place');
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; home.getTopCamera().setTime(Date.UTC(2026, 11, 21, 12)); home.setModified(false); });
  await expect(placeText).toHaveText('0.00° N 0.00° E');
  const equator = await sunElevation(page);
  await expect(panel).toBeHidden();
  await pin.click();
  await expect(panel).toBeVisible();
  await expect(page.locator('.lighting-bar-latitude')).toHaveValue('N 0.000');
  await expect(page.locator('.lighting-bar-time-zone')).toHaveValue('UTC');
  // fix round 1: with a wall selected in the plan, Delete and Backspace typed in the latitude field edit the field, never the home (the editor's
  // shortcuts listen on the document); the same for a focused slider. The wall is added without an undoable edit, so the undo count below is unchanged.
  const wallsAndSelection = (): Promise<number[]> => page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; return [home.getWalls().length, home.getSelectedItems().length]; });
  const plan = await page.locator('#home-plan').boundingBox();
  if (plan === null) {
    throw new Error('#home-plan has no box');
  }
  await page.mouse.click(plan.x + plan.width / 2, plan.y + plan.height / 2);
  await page.evaluate(`(() => { const home = window.application.getHomes()[0]; const wall = new Wall(0, 0, 400, 0, 10, 250); home.addWall(wall); home.setSelectedItems([wall]); })()`);
  await pin.click();
  await page.locator('.lighting-bar-latitude').click();
  for (const key of ['End', 'Backspace', 'Home', 'Delete']) {
    await page.keyboard.press(key);
  }
  await expect(page.locator('.lighting-bar-latitude')).toHaveValue(' 0.00');
  expect(await wallsAndSelection()).toEqual([1, 1]);
  await page.locator('.lighting-bar-latitude').fill('49.61 N');
  await page.locator('.lighting-bar-latitude').press('Enter');
  await page.locator('.lighting-bar-longitude').fill('6.13 E');
  await page.locator('.lighting-bar-longitude').press('Enter');
  await page.locator('.lighting-bar-time-zone').selectOption('Europe/Luxembourg');
  await expect(placeText).toHaveText('49.61° N 6.13° E');
  expect(await place(page)).toEqual([49.61, 6.13, 'Europe/Luxembourg']);
  expect(await page.evaluate(() => Reflect.get(window, 'application').getHomes()[0].isModified())).toBe(true);
  // 21 December at noon: the sun at the equator is about 66.6° up, in Luxembourg about 17° (the bioclimatic difference the owner needs)
  const luxembourg = await sunElevation(page);
  expect(equator).toBeGreaterThan(60);
  expect(luxembourg).toBeGreaterThan(10);
  expect(luxembourg).toBeLessThan(20);
  // final review B, 1: a latitude half typed, then Escape: the panel closes and the compass keeps its place (the field, put back, commits nothing as it
  // loses the focus; the undo steps below count the edits)
  await page.locator('.lighting-bar-latitude').fill('12');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(placeText).toHaveText('49.61° N 6.13° E');
  expect(await place(page)).toEqual([49.61, 6.13, 'Europe/Luxembourg']);
  await page.locator('.lighting-bar-time').focus();
  for (const key of ['Delete', 'Backspace', 'ArrowLeft']) {
    await page.keyboard.press(key);
  }
  expect(await wallsAndSelection()).toEqual([1, 1]);
  // the compass dialog shows the same place and zone, and its own zone select changes the zone
  await page.evaluate(() => Reflect.get(window, 'application').getHomeController(Reflect.get(window, 'application').getHomes()[0]).getPlanController().modifyCompass());
  const dialog = page.locator('.dialog-container.visible:not(.closing)');
  await expect(dialog.locator('[data-name="latitude-input"] input')).toHaveValue('N 49.610');
  await expect(dialog.locator('[data-name="longitude-input"] input')).toHaveValue('E 6.130');
  await expect(dialog.locator('[name="time-zone-select"]')).toHaveValue('Europe/Luxembourg');
  await dialog.locator('[name="time-zone-select"]').selectOption('Asia/Tokyo');
  await dialog.locator('.dialog-ok-button').click();
  await expect(page.locator('.lighting-bar-time-zone')).toHaveValue('Asia/Tokyo');
  // undo: the dialog's zone, the bar's zone, longitude and latitude, one edit each
  const undo = page.locator('#toolbar-button-UNDO');
  await undo.click();
  await expect(page.locator('.lighting-bar-time-zone')).toHaveValue('Europe/Luxembourg');
  await undo.click();
  await undo.click();
  await expect(placeText).toHaveText('49.61° N 0.00° E');
  await undo.click();
  await expect(placeText).toHaveText('0.00° N 0.00° E');
  expect(await place(page)).toEqual([0, 0, 'UTC']);
  await page.locator('#toolbar-button-REDO').click();
  await page.locator('#toolbar-button-REDO').click();
  await page.locator('#toolbar-button-REDO').click();
  await expect(placeText).toHaveText('49.61° N 6.13° E');
  // saved and opened again: the place is the file's, shown on the reopened home's bar
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-SAVE_TO_COMPUTER').click()]);
  const file = test.info().outputPath('bar-place.sh3d');
  await download.saveAs(file);
  await page.evaluate(() => { const home = Reflect.get(window, 'application').getHomes()[0]; Reflect.set(window, 'savedHome', home); home.setModified(false); });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#toolbar-button-OPEN_FROM_COMPUTER').click()]);
  await chooser.setFiles(file);
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes()[0] !== Reflect.get(window, 'savedHome'))).toBe(true);
  expect(await place(page)).toEqual([49.61, 6.13, 'Europe/Luxembourg']);
  await expect(placeText).toHaveText('49.61° N 6.13° E');
  await expect(pin).toBeVisible();
  await guards.expectClean();
});

test('final review A, M5: at a 1024 × 700 window the compass dialog\'s time zone select stays inside its card and the dialog, the longest zone name included', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.setViewportSize({ width: 1024, height: 700 });
  await open(page);
  await page.evaluate(() => Reflect.get(window, 'application').getHomeController(Reflect.get(window, 'application').getHomes()[0]).getPlanController().modifyCompass());
  const dialog = page.locator('.dialog-container.visible:not(.closing)');
  const select = dialog.locator('[name="time-zone-select"]');
  await expect(select).toBeVisible();
  // the longest zone chosen: its name is the one that widened the select
  const longest = await select.evaluate((element) => [...(element as HTMLSelectElement).options].map((option) => option.value).reduce((a, b) => (b.length > a.length ? b : a)));
  await select.selectOption(longest);
  for (const [name, outer] of [['its card', select.locator('xpath=ancestor::div[contains(@class, "card")][1]')], ['the dialog', dialog.locator('.dialog-content').first()]] as const) {
    const inner = await select.boundingBox();
    const box = await outer.boundingBox();
    if (inner === null || box === null) throw new Error(`${name} is not shown`);
    expect(inner.x, `the select starts inside ${name}`).toBeGreaterThanOrEqual(box.x);
    expect(inner.x + inner.width, `the select ends inside ${name}`).toBeLessThanOrEqual(box.x + box.width);
  }
  await dialog.locator('.dialog-cancel-button').click();
  await guards.expectClean();
});

test('no shade: the switch in the bar lights the view evenly and back, and every button stays inside the bar of a narrow view', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.setViewportSize({ width: 1236, height: 720 });
  await page.goto('/');
  const button = page.locator('.lighting-bar-no-shade');
  await expect(button).toHaveText('No shade');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  const even = (): Promise<boolean> => page.evaluate(() => {
    const application = Reflect.get(window, 'application');
    return application.getHomeController(application.getHomes()[0]).getHomeController3D().getView().canvas3D.renderer.shadowMap.enabled;
  });
  await expect.poll(even).toBe(true);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(even).toBe(false);
  await button.click();
  await expect.poll(even).toBe(true);
  for (const width of [900, 800]) {
    await page.setViewportSize({ width, height: 720 });
    await expect.poll(() => page.evaluate(() => {
      const right = (selector: string): number => document.querySelector(selector)?.getBoundingClientRect().right ?? NaN;
      return right('.lighting-bar-settings') <= right('.lighting-bar') && right('.lighting-bar') <= innerWidth;
    }), `${width} px`).toBe(true);
  }
  await guards.expectClean();
});
