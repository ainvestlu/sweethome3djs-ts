// What a piece of furniture shows of the faces and of the appearance its model gives it, measured in the 3D view's own picture: the light on the back
// faces of a piece that shows them (defect 839) and the colour given to a shape that has no material (defect 843). Each case is compared with a piece
// that must look the same or not, in one view that does not move, so no reference image is needed. The models are COLLADA boxes written here.
import { test, expect, type Page } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { hideLightingBar, LOW, noVegetation, plainGround, setLightingSettings, setSkyClock } from './support/scene-page';

const OUTWARDS = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [3, 7, 6], [3, 6, 2], [0, 4, 7], [0, 7, 3], [1, 2, 6], [1, 6, 5]];

interface Model {
  readonly inwards?: boolean;
  readonly material?: 'one-sided' | 'double-sided';
}

const geometry = (id: string, triangles: string, material = ''): string => `<geometry id="${id}" name="${id}"><mesh>
  <source id="${id}-p"><float_array id="${id}-pa" count="24">0 0 0 100 0 0 100 100 0 0 100 0 0 0 100 100 0 100 100 100 100 0 100 100</float_array>
    <technique_common><accessor source="#${id}-pa" count="8" stride="3"><param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/></accessor></technique_common></source>
  <vertices id="${id}-v"><input semantic="POSITION" source="#${id}-p"/></vertices>
  <triangles count="${triangles.split(' ').length / 3}"${material}><input semantic="VERTEX" source="#${id}-v" offset="0"/><p>${triangles}</p></triangles></mesh></geometry>`;

/** A box of 1 m as a COLLADA document (after a geometry that nothing uses: the base gave the first one of a file no normals, defect 761, and so no light): with its faces turned outwards or inwards, and no material, or a grey one drawn on one face or on both. */
function boxDocument({ inwards = false, material }: Model): string {
  const faces = OUTWARDS.map(([a, b, c]) => (inwards ? [a, c, b] : [a, b, c]).join(' ')).join(' ');
  const effect = `<library_effects><effect id="e"><profile_COMMON><technique sid="t"><lambert><diffuse><color>0.6 0.6 0.6 1</color></diffuse></lambert></technique>
    <extra><technique profile="GOOGLEEARTH"><double_sided>${material === 'double-sided' ? 1 : 0}</double_sided></technique></extra></profile_COMMON></effect></library_effects>
    <library_materials><material id="grey" name="grey"><instance_effect url="#e"/></material></library_materials>`;
  return `<?xml version="1.0" encoding="utf-8"?><COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1">
    <asset><unit meter="0.01" name="centimeter"/><up_axis>Y_UP</up_axis></asset>${material === undefined ? '' : effect}
    <library_geometries>${geometry('unused', '0 1 2')}${geometry('g', faces, material === undefined ? '' : ' material="m"')}</library_geometries>
    <library_visual_scenes><visual_scene id="s"><node id="n" name="n"><instance_geometry url="#g">${material === undefined ? '' : '<bind_material><technique_common><instance_material symbol="m" target="#grey"/></technique_common></bind_material>'}</instance_geometry></node></visual_scene></library_visual_scenes>
    <scene><instance_visual_scene url="#s"/></scene></COLLADA>`;
}

/** In the page: lets the model load and the updates of the 3D objects run (they wait for a timer of 0 ms), then two frames. */
const settle = (page: Page): Promise<unknown> => page.evaluate(`(async () => {
  const content = window.boxTest.piece.getModel();
  await new Promise((resolve, reject) => ModelManager.getInstance().loadModel(content, false, { modelUpdated: resolve, modelError: reject }));
  await new Promise((resolve) => setTimeout(() => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(resolve)), 0), 0));
})()`);

/** Replaces the piece of the home by one whose model is the box, then runs `setup` on it: the picture of the 3D view. */
async function pictureOf(page: Page, model: Model, setup = ''): Promise<Buffer> {
  await page.evaluate(`(() => {
    const { home, piece: previous } = window.boxTest;
    if (previous !== undefined) {
      home.deletePieceOfFurniture(previous);
    }
    const zip = new ZipWriter();
    zip.add('model.dae', ${JSON.stringify(boxDocument(model))}, 0);
    const piece = new HomePieceOfFurniture(new CatalogPieceOfFurniture('Box', null, new BlobURLContent(zip.toBlob(new Date(0))), 100, 100, 100, 0, true,
      null, null, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], false, 100, null, 0, true));
    piece.setX(50);
    piece.setY(50);
    window.boxTest.piece = piece;
    home.addPieceOfFurniture(piece);
  })()`);
  return change(page, setup);
}

/** Runs `script` on the piece, once its model is loaded: the picture of the 3D view. */
async function change(page: Page, script: string): Promise<Buffer> {
  await settle(page);
  await page.evaluate(`(() => { const { piece } = window.boxTest; ${script} })()`);
  await settle(page);
  return page.locator('#home-3D-view').screenshot();
}

/** What two pictures of the view differ by: the pixels that differ at all, and those that differ by more than 10 levels on a channel (the most of any channel too). */
interface Difference { readonly any: number; readonly over10: number; readonly max: number; readonly pixels: number }

async function differences(page: Page, a: Buffer, b: Buffer): Promise<Difference> {
  return page.evaluate<Difference>(`(async (first, second) => {
    const decode = async (b64) => {
      const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
      const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
      const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    };
    const x = await decode(first); const y = await decode(second);
    let any = 0; let over10 = 0; let max = 0;
    for (let i = 0; i < x.length; i += 4) {
      const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2]));
      if (d > 0) any++;
      if (d > 10) over10++;
      if (d > max) max = d;
    }
    return { any, over10, max, pixels: x.length / 4 };
  })(${JSON.stringify(a.toString('base64'))}, ${JSON.stringify(b.toString('base64'))})`);
}

/**
 * The same picture: no channel differs by more than 1 level, on at most 20 pixels. A back face is lit with the flipped normal, which rounds one level away from the front
 * face on a pixel or two of the 442 000 (a tie, whatever the clock: 12:00 and 16:00 both have one); a face lit wrongly, or not at all, changes thousands by tens of levels.
 */
const SAME_PIXELS = 20;
async function expectSame(page: Page, actual: Buffer, expected: Buffer, message: string): Promise<void> {
  const d = await differences(page, actual, expected);
  expect(d.max <= 1 && d.any <= SAME_PIXELS, `${message}: ${d.any} pixels differ, by up to ${d.max} levels`).toBe(true);
}

/** Different pictures: more than 500 pixels differ by more than 10 levels on a channel (the boxes and the colour change thousands). */
const DIFFERENT_PIXELS = 500;
async function expectDifferent(page: Page, actual: Buffer, expected: Buffer, message: string): Promise<void> {
  const d = await differences(page, actual, expected);
  expect(d.over10 > DIFFERENT_PIXELS, `${message}: ${d.over10} pixels differ by more than 10 levels`).toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 632 });
  await setLightingSettings(page, LOW);
  await hideLightingBar(page);
  await page.goto('/');
  await expect(page.locator('#toolbar-button-CREATE_WALLS')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'application').getHomes().length)).toBe(1);
  await plainGround(page);
  await noVegetation(page);
  await setSkyClock(page, '2026-06-21T12:00');
  await page.evaluate(`(() => {
    const home = window.application.getHomes()[0];
    // The controller's own state, not the preference: a preference is saved on the server for the specs that follow, the language with it
    window.application.getHomeController(home).getHomeController3D().topCameraState.setAerialViewCenteredOnSelectionEnabled(false);
    window.boxTest = { home };
    const camera = home.getTopCamera();
    camera.setX(170); camera.setY(230); camera.setZ(230); camera.setYaw(Math.PI * 0.8); camera.setPitch(0.75);
    home.setCamera(camera);
  })()`);
});

const SHOW_BACK_FACES = 'piece.setBackFaceShown(true);';

test('a piece that shows its back faces is lit on the faces it shows, a double-sided one as before, and the light is back when they are hidden again', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const outwards = await pictureOf(page, { material: 'one-sided' });
  const inwards = await pictureOf(page, { inwards: true, material: 'one-sided' });
  await expectDifferent(page, inwards, outwards, 'a box turned inwards shows the inside of its far faces');
  await expectSame(page, await change(page, SHOW_BACK_FACES), outwards, 'with its back faces shown it is the box turned outwards');
  await expectSame(page, await change(page, 'piece.setBackFaceShown(false);'), inwards, 'with its back faces hidden again it is as it was');
  await expectSame(page, await pictureOf(page, { inwards: true, material: 'one-sided' }, SHOW_BACK_FACES), outwards, 'the same on a new piece');

  const doubleSided = await pictureOf(page, { material: 'double-sided' });
  await expectSame(page, await change(page, SHOW_BACK_FACES), doubleSided, 'its front faces keep their light with the back faces shown');
  await expectSame(page, await change(page, 'piece.setBackFaceShown(false);'), doubleSided, 'and hidden again');
  await guards.expectClean();
});

test('a colour given to a piece whose model has no material is drawn, and goes away when it is removed', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const plain = await pictureOf(page, {});
  await expectDifferent(page, await change(page, 'piece.setColor(0xFF0000);'), plain, 'the colour is drawn');
  await expectSame(page, await change(page, 'piece.setColor(null);'), plain, 'and goes away');
  await guards.expectClean();
});
