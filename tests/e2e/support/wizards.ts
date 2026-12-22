// What the wizard specs (ui-wizards.spec.ts, ui-wizards-2.spec.ts) share: the image they choose and the reading of what a cancelled wizard must leave as it was. No selector here:
// the page is read through its model (`application`), as the setups are.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { furnitureCount, homeModified } from './ui';

/** A 64 x 64 PNG, the image the image wizards are given. */
export const TEXTURE_PNG = { name: 'texture.png', mimeType: 'image/png', buffer: fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'texture.png')) };

/** What a cancelled wizard must leave as it was: the id and name of every texture of the textures catalogue and the names of the pieces of the furniture catalogue. */
export interface Catalogues { readonly textures: string[]; readonly pieces: string[] }

/** The scale and the origin of a home's background image. */
export interface Background { readonly scale: number; readonly x: number; readonly y: number }

export async function catalogues(page: Page): Promise<Catalogues> {
  return page.evaluate(() => {
    const preferences = Reflect.get(window, 'application').getUserPreferences();
    const textures: string[] = preferences.getTexturesCatalog().getCategories().flatMap((category: { getTextures(): { getId(): string | null; getName(): string | null }[] }) => category.getTextures().map((texture) => `${texture.getId()} ${texture.getName()}`));
    const pieces: string[] = preferences.getFurnitureCatalog().getCategories().flatMap((category: { getFurniture(): { getName(): string }[] }) => category.getFurniture().map((piece) => piece.getName()));
    return { textures, pieces };
  });
}

/** The scale and the origin of the home's background image, or null when it has none. */
export function backgroundImage(page: Page): Promise<Background | null> {
  return page.evaluate(() => {
    const image = Reflect.get(window, 'application').getHomes()[0].getBackgroundImage();
    return image === null ? null : { scale: image.getScaleDistance(), x: image.getXOrigin(), y: image.getYOrigin() };
  });
}

/** Asserts the home (its furniture, its background image, `isModified`) and both catalogues are as they were. */
export async function expectUntouched(page: Page, before: Catalogues, image: Background | null = null): Promise<void> {
  expect(await catalogues(page), 'the catalogues').toEqual(before);
  expect(await backgroundImage(page), 'the background image').toEqual(image);
  expect(await furnitureCount(page), 'the home furniture').toBe(1);
  expect(await homeModified(page), 'the home is modified').toBe(false);
}
