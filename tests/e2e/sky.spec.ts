// The sky of the 3D view (the lighting plan, Task 2, step 6), against the lighting design, docs/superpowers/specs/2026-12-21-lighting-design.md: section 5.1
// (the sky model: a blue zenith by day, a warm horizon under a low sun, a dark blue night; the two sky modes of ruling L-G: the realistic sky's gradient, the plain
// sky's colour exactly as before, a home's sky texture in both; the light comes from the model in both) and section 4.3 (the stars, the moon lit by the sun).
// Ruling P-F5: the ground under the horizon is the background's, lit like the scene's. The fix round of Task 2 (the controller's ruling on review Important 1 and
// Minor 2, section 5.1 amended): a sunlit ground #a8a8a8 shows the base's 164 in every season, and the sky shows the table's colours (Neutral's offset undone).
// Pixel probes on the empty home's view, in Madrid unless named, at Low.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { GREENWICH, LONDON, LOW, MADRID, openEditor, setCamera, setLightingSettings, setSkyClock, type Place } from './support/scene-page';

/** In the page: the pixels of a PNG (base64), as [r, g, b, a] bytes, and its size. */
const DECODE = `(async (b64) => {
  const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
  const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
  const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
  return { width: bitmap.width, height: bitmap.height, data: Array.from(context.getImageData(0, 0, bitmap.width, bitmap.height).data) };
})`;

interface Picture { width: number; height: number; data: number[] }

async function picture(page: Page): Promise<Picture> {
  const png = await page.locator('#home-3D-view').screenshot();
  return page.evaluate<Picture>(`${DECODE}(${JSON.stringify(png.toString('base64'))})`);
}

const rgb = (p: Picture, x: number, y: number): number[] => [0, 1, 2].map((k) => p.data[(y * p.width + x) * 4 + k]);
/** The luminance (Rec. 709) of a pixel, from 0 to 1. */
const luminance = (c: number[]): number => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const crop = (p: Picture, x0: number, y0: number, width: number, height: number): number[][] => {
  const out: number[][] = [];
  for (let y = y0; y < y0 + height; y++) for (let x = x0; x < x0 + width; x++) out.push(rgb(p, x, y));
  return out;
};

/** Looks from the observer's place (eye at 170 cm, at the origin) toward the azimuth of a scene direction, `pitch` up (negative) or down. */
const lookAlong = async (page: Page, direction: number[], pitch: number): Promise<void> => {
  // the observer at yaw looks along (-sin yaw, cos yaw) of the plan, whose x and y are the scene's x and z
  await setCamera(page, 'observer', 0, 0, 170, Math.atan2(-direction[0], direction[2]), pitch);
};

/** In the page: the direction toward the sun and toward the moon in the scene now, and the moon's elevation. */
const BODIES = `(() => {
  const home = window.application.getHomes()[0];
  const time = home.getCamera().getTime();
  const moon = Astronomy.moon(home.getCompass(), time);
  return { sun: Astronomy.sunDirection(home.getCompass(), time), moon: moon.direction, moonElevation: moon.elevation, illuminated: moon.illuminated };
})()`;

const applySettings = async (page: Page, sky: 'realistic' | 'plain'): Promise<void> => {
  await page.evaluate(`(() => {
    const view = window.application.getHomeController(window.application.getHomes()[0]).getHomeController3D().getView();
    view.lighting.applySettings({ quality: 'low', toneMapping: 'neutral', sky: '${sky}' });
  })()`);
  await setSkyClock(page, await page.evaluate<string>(`new Date(window.application.getHomes()[0].getCamera().getTime()).toISOString().slice(0, 16)`));
};

/** In the page: the sky model's zenith and horizon colours for the sun now, as sRGB levels (0 to 255). */
const TABLE_SKY = `(() => {
  const home = window.application.getHomes()[0];
  const state = SkyModel.at(Math.asin(Astronomy.sunDirection(home.getCompass(), home.getCamera().getTime())[1]) * 180 / Math.PI);
  const level = (l) => 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055);
  return { zenith: state.zenith.map(level), horizon: state.horizon.map(level) };
})()`;
const near = (actual: number[], expected: number[], levels: number, message: string): void => {
  for (let k = 0; k < 3; k++) expect(Math.abs(actual[k] - expected[k]), `${message}: ${actual} against ${expected.map(Math.round)}`).toBeLessThanOrEqual(levels);
};

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
  await setLightingSettings(page, LOW);
});

test('noon: the zenith is blue; the ground under the horizon is the ground lit by the sun fading into the haze (ruling P-F5)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await setCamera(page, 'observer', 0, 0, 170, 0, -1.5);
  const up = await picture(page);
  const zenith = rgb(up, 200, 150);
  expect(zenith[2], `the zenith ${zenith} is blue`).toBeGreaterThan(zenith[0] + 60);
  // looking north (the sun behind), level: the row of the horizon is the middle one
  await setCamera(page, 'observer', 0, 0, 170, Math.PI, 0);
  const level = await picture(page);
  const ground = rgb(level, 200, 290);
  const haze = rgb(level, 200, 146);
  // the haze band of the sky (3 degrees over the horizon, far from the sun) is the table's horizon colour (review Minor 2: Neutral's offset undone)
  near(haze, (await page.evaluate<{ horizon: number[] }>(TABLE_SKY)).horizon, 4, 'the horizon');
  for (const row of [152, 154, 156, 158]) {
    const far = rgb(level, 200, row);
    expect(luminance(far), `the ground at row ${row} (${far}) is not black`).toBeGreaterThan(0.15);
    for (let k = 0; k < 3; k++) {
      expect(far[k], `row ${row}, channel ${k}: between the near ground ${ground} and the haze ${haze}`).toBeGreaterThanOrEqual(Math.min(ground[k], haze[k]) - 12);
      expect(far[k], `row ${row}, channel ${k}: between the near ground ${ground} and the haze ${haze}`).toBeLessThanOrEqual(Math.max(ground[k], haze[k]) + 12);
    }
  }
  await guards.expectClean();
});

test('21:30: the horizon under the setting sun is warm (red above blue)', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-21T21:30');
  const bodies = await page.evaluate<{ sun: number[] }>(BODIES);
  expect(Math.asin(bodies.sun[1]) * 180 / Math.PI, 'the sun is low').toBeLessThan(6);
  await lookAlong(page, bodies.sun, 0);
  const shot = await picture(page);
  for (const row of [144, 146, 148]) {
    const sky = rgb(shot, 200, row);
    expect(sky[0], `the horizon at row ${row} (${sky}) under the sun`).toBeGreaterThan(sky[2]);
  }
  await guards.expectClean();
});

test('2026-06-28 01:00: a dark blue night with stars, the moon the brightest of the sky', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await setSkyClock(page, '2026-06-28T01:00');
  const bodies = await page.evaluate<{ sun: number[]; moon: number[]; moonElevation: number; illuminated: number }>(BODIES);
  expect(Math.asin(bodies.sun[1]) * 180 / Math.PI, 'the sun is far down').toBeLessThan(-20);
  expect(bodies.moonElevation * 180 / Math.PI, 'the moon is up').toBeGreaterThan(18);
  expect(bodies.illuminated, 'the moon is almost full').toBeGreaterThan(0.9);
  // the zenith, far from the moon
  await setCamera(page, 'observer', 0, 0, 170, 0, -1.5);
  const up = await picture(page);
  const zenith = rgb(up, 200, 150);
  expect(luminance(zenith), `the zenith ${zenith} is dark`).toBeLessThan(0.08);
  expect(zenith[2], `the zenith ${zenith} is blue`).toBeGreaterThan(zenith[0]);
  // the sun far down: no halo; the zenith is the table's (review Minor 2: Neutral's offset undone)
  near(zenith, (await page.evaluate<{ zenith: number[] }>(TABLE_SKY)).zenith, 3, 'the night\'s zenith');
  const stars = crop(up, 100, 50, 200, 200).filter((c) => luminance(c) > 0.5).length;
  expect(stars, 'the pixels of stars in a 200 x 200 crop around the zenith').toBeGreaterThanOrEqual(20);
  // the moon at the middle of the picture
  await lookAlong(page, bodies.moon, -bodies.moonElevation);
  const shot = await picture(page);
  // the moon's disc (0.6 degrees of radius: about 4 pixels) and the rest of the sky (the rows above the horizon: the moon is about 22 degrees up, the horizon
  // near the bottom row), past the disc's edge
  let moon = 0;
  let brightest = 0;
  for (let y = 0; y < 250; y++) {
    for (let x = 0; x < 400; x++) {
      const distance = Math.hypot(x - 200, y - 150);
      const value = luminance(rgb(shot, x, y));
      if (distance <= 6) moon = Math.max(moon, value);
      else if (distance > 10) brightest = Math.max(brightest, value);
    }
  }
  expect(moon, 'the moon is the brightest of the sky').toBeGreaterThan(brightest);
  expect(moon).toBeGreaterThan(0.8);
  await guards.expectClean();
});

test('the sky modes (ruling L-G): the plain sky is the sky colour exactly while the ground is lit by the sun; the realistic sky is the gradient; a sky texture shows in both', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(`window.application.getHomes()[0].getEnvironment().setSkyColor(0x336699)`);
  await setSkyClock(page, '2026-06-21T12:00');
  await applySettings(page, 'plain');
  await setCamera(page, 'observer', 0, 0, 170, Math.PI, 0);
  const plain = await picture(page);
  const skyCrop = (p: Picture): number[][] => crop(p, 100, 10, 200, 100);
  const notTheColour = skyCrop(plain).filter((c) => c[0] !== 0x33 || c[1] !== 0x66 || c[2] !== 0x99);
  expect(notTheColour.length, 'every pixel of the plain sky is (0x33, 0x66, 0x99)').toBe(0);
  const groundNoon = rgb(plain, 200, 290);
  await setSkyClock(page, '2026-06-21T20:00');
  const evening = await picture(page);
  expect(rgb(evening, 200, 290), 'the ground is lit by the sun of the hour').not.toEqual(groundNoon);
  expect(skyCrop(evening).filter((c) => c[0] !== 0x33 || c[1] !== 0x66 || c[2] !== 0x99).length, 'and the plain sky stays its colour').toBe(0);
  // the realistic sky at noon: the gradient, lighter at the horizon than above
  await setSkyClock(page, '2026-06-21T12:00');
  await applySettings(page, 'realistic');
  const realistic = await picture(page);
  expect(skyCrop(realistic).filter((c) => c[0] === 0x33 && c[1] === 0x66 && c[2] === 0x99).length, 'no pixel of the sky colour').toBe(0);
  expect(luminance(rgb(realistic, 200, 140)), 'lighter at the horizon').toBeGreaterThan(luminance(rgb(realistic, 200, 10)));
  // a sky texture of one colour, #40a040 (a PNG made in the page, from a blob: URL): the texture's own colour in both modes (review Minor 4), the same picture of the sky
  await page.evaluate(`(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    context.fillStyle = '#40a040';
    context.fillRect(0, 0, 64, 64);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const texture = new CatalogTexture('one colour', new URLContent(URL.createObjectURL(png)), 100, 100);
    await new Promise((resolve) => TextureManager.getInstance().loadTexture(texture.getImage(), false, { textureUpdated: resolve, textureError: resolve }));
    window.application.getHomes()[0].getEnvironment().setSkyTexture(new HomeTexture(texture));
  })()`);
  await setSkyClock(page, '2026-06-21T12:00');
  const texturedRealistic = skyCrop(await picture(page));
  await applySettings(page, 'plain');
  const texturedPlain = skyCrop(await picture(page));
  const offColour = texturedRealistic.filter((c) => Math.abs(c[0] - 0x40) > 2 || Math.abs(c[1] - 0xa0) > 2 || Math.abs(c[2] - 0x40) > 2);
  expect(offColour.length, `every pixel of the sky is the texture's #40a040 (${offColour.slice(0, 3)})`).toBe(0);
  expect(texturedRealistic, 'the realistic crop with a sky texture is the plain one').toEqual(texturedPlain);
  await guards.expectClean();
});

test('a sunlit ground #a8a8a8 shows the base\'s 164, within 10 levels, at noon in every season (the ruling on review Important 1): the default new home and three more', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  // a new home is at 0 N 0 E in UTC (the owner's request T4-E of the lighting plan; it was Greenwich's 51.466667 N, the core Compass's default, before)
  expect(await page.evaluate<number[]>(`(() => { const c = window.application.getHomes()[0].getCompass(); return [c.getLatitude(), c.getLongitude()]; })()`)).toEqual([0, 0]);
  const cases: [string, Place][] = [['2026-12-21T12:00', GREENWICH], ['2026-12-21T12:00', MADRID], ['2026-06-21T12:00', MADRID], ['2026-06-21T13:00', LONDON]];
  for (const [iso, place] of cases) {
    await setSkyClock(page, iso, place);
    // the new home's own view (the aerial view over the empty home): its middle is ground
    const shot = await picture(page);
    near(rgb(shot, 200, 150), [164, 164, 164], 10, `the ground, ${place.timeZone} ${iso}`);
  }
  await guards.expectClean();
});
