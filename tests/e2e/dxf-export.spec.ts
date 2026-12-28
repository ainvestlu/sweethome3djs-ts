// The plan as a DXF file (sh3djs/src/DxfPlan.ts), in Chromium: its button downloads it, named after the home, with what the plan shows on its layers.
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { openEditor } from './support/scene-page';

test('Export to AutoCAD downloads the plan, one layer for each kind of thing', async ({ page }, testInfo) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await openEditor(page);
  await page.evaluate(`(() => {
    const home = application.getHomes()[0];
    const pieces = application.getUserPreferences().getFurnitureCatalog().getCategories().flatMap((category) => category.getFurniture());
    const corners = [[0, 0], [600, 0], [600, 300], [0, 300]];
    const walls = corners.map((p, i) => new Wall(...p, ...corners[(i + 1) % 4], 15, 250));
    walls.forEach((wall, i) => { home.addWall(wall); wall.setProperty(WallLayers.PROPERTY, '25 50:#e3b84f 15:#b98a55 10'); });
    walls.forEach((wall, i) => { wall.setWallAtEnd(walls[(i + 1) % 4]); walls[(i + 1) % 4].setWallAtStart(wall); });
    const room = new Room([[7, 7], [593, 7], [593, 293], [7, 293]]);
    room.setName('Salón');
    home.addRoom(room);
    const place = (name, x, y, make, opening = false) => { const piece = make(pieces.find((p) => name.test(p.getName()) && p.isDoorOrWindow() === opening)); piece.setX(x); piece.setY(y); home.addPieceOfFurniture(piece); };
    place(/door/i, 200, 300, (p) => new HomeDoorOrWindow(p), true);
    place(/window/i, 450, 300, (p) => new HomeDoorOrWindow(p), true);
    place(/toilet/i, 560, 50, (p) => new HomePieceOfFurniture(p));
    place(/^(shower|bath ?tub)/i, 480, 60, (p) => new HomePieceOfFurniture(p));
    home.setName('homes/House 1.sh3d');
  })()`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#toolbar-button-EXPORT_TO_DXF').click()]);
  expect(download.suggestedFilename()).toBe('House 1.dxf');
  const file = testInfo.outputPath('plan.dxf');
  await download.saveAs(file);
  const text = await readFile(file, 'latin1');
  expect(text.startsWith('0\r\nSECTION\r\n')).toBe(true);
  expect(text.endsWith('0\r\nEOF\r\n')).toBe(true);
  for (const layer of ['STEEL', 'INSULATION', 'BOARD', 'INNER_FINISH', 'DOORS', 'WINDOWS', 'ROOMS', 'AREAS', 'BATHROOM', 'ELEC_POWER', 'ELEC_LIGHTING', 'WATER_COLD', 'WATER_HOT', 'DRAINAGE']) {
    expect(text, layer).toMatch(new RegExp(`0\\r\\n(POLYLINE|TEXT|CIRCLE)\\r\\n8\\r\\n${layer}\\r\\n`));
  }
  expect(text).toContain('Sal\u00f3n');
  await guards.expectClean();
});
