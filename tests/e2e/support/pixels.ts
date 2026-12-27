// Pictures compared byte for byte with the ones drawn at the base and committed (scene-pixels.spec.ts, plan-pixels.spec.ts).
import { test, expect, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/** In the page: the number of pixels that differ between two PNGs, and a PNG of the differences (differing pixels red on a dimmed copy of the base's image). */
const DIFF_PNGS = `(async (expectedBase64, actualBase64) => {
  const decode = async (base64) => {
    const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    return context.getImageData(0, 0, bitmap.width, bitmap.height);
  };
  const expected = await decode(expectedBase64);
  const actual = await decode(actualBase64);
  if (expected.width !== actual.width || expected.height !== actual.height) return { differing: -1, size: [expected.width, expected.height, actual.width, actual.height], png: null };
  const out = new ImageData(expected.width, expected.height);
  let differing = 0;
  for (let i = 0; i < expected.data.length; i += 4) {
    const same = expected.data[i] === actual.data[i] && expected.data[i + 1] === actual.data[i + 1] && expected.data[i + 2] === actual.data[i + 2] && expected.data[i + 3] === actual.data[i + 3];
    if (same) { out.data[i] = expected.data[i] >> 2; out.data[i + 1] = expected.data[i + 1] >> 2; out.data[i + 2] = expected.data[i + 2] >> 2; out.data[i + 3] = 255; }
    else { differing++; out.data[i] = 255; out.data[i + 1] = 0; out.data[i + 2] = 0; out.data[i + 3] = 255; }
  }
  const canvas = document.createElement('canvas');
  canvas.width = out.width; canvas.height = out.height;
  canvas.getContext('2d').putImageData(out, 0, 0);
  return { differing, size: [expected.width, expected.height, actual.width, actual.height], png: canvas.toDataURL('image/png').slice('data:image/png;base64,'.length) };
})`;

/** Compares a picture with `<dir>/<name>.png`; with the environment variable named by `update` set to 1 it rewrites that file instead. */
export async function expectPng(page: Page, png: Buffer, dir: string, name: string, update: string): Promise<void> {
  const file = path.join(dir, `${name}.png`);
  const info = test.info();
  if (process.env[update] === '1') {
    // an update never compares a file with itself: the image is rewritten and the comparison is skipped, said in the report
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, png);
    info.annotations.push({ type: 'pixels update', description: `${name}.png rewritten, not compared: commit it only with the numbered defect that changes it` });
    return;
  }
  expect(fs.existsSync(file), `${file} is missing: draw it at the base with ${update}=1`).toBe(true);
  const expected = fs.readFileSync(file);
  if (png.equals(expected)) {
    return;
  }
  // a mismatch leaves the actual image, the base's and a diff where a person can open them (the run's output folder), never over the committed one
  const actualPath = info.outputPath(`${name}-actual.png`);
  fs.mkdirSync(path.dirname(actualPath), { recursive: true });
  fs.writeFileSync(actualPath, png);
  await info.attach(`${name}-actual.png`, { body: png, contentType: 'image/png' });
  await info.attach(`${name}-base.png`, { body: expected, contentType: 'image/png' });
  const diff = await page.evaluate<{ differing: number; size: number[]; png: string | null }>(`${DIFF_PNGS}(${JSON.stringify(expected.toString('base64'))}, ${JSON.stringify(png.toString('base64'))})`);
  let diffPath = 'no diff image (sizes differ)';
  if (diff.png !== null) {
    const diffBytes = Buffer.from(diff.png, 'base64');
    diffPath = info.outputPath(`${name}-diff.png`);
    fs.writeFileSync(diffPath, diffBytes);
    await info.attach(`${name}-diff.png`, { body: diffBytes, contentType: 'image/png' });
  }
  throw new Error(`${name}.png differs from the base's image (${diff.differing} pixels, sizes ${diff.size.join(' ')}): actual ${actualPath}, diff ${diffPath}, base ${file}`);
}
