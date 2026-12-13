// Proof that the e2e guard sees a Content-Security-Policy violation: the page is served under the dev router's policy, and a
// script of ours does what the policy forbids (an inline style, an inline script); the guard must report both.
import { expect, test } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';
import { takeCspReports } from './support/reports';

test('the guard reports an inline style and an inline script', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  await page.evaluate(() => {
    document.body.setAttribute('style', 'color: red');
    const script = document.createElement('script');
    script.textContent = 'window.inlineScriptRan = true';
    document.head.appendChild(script);
  });
  await expect.poll(() => guards.cspViolations.length).toBe(2);
  expect(guards.cspViolations[0]).toMatch(/^style-src-attr blocked inline at .*:\d+$/);
  expect(guards.cspViolations[1]).toMatch(/^script-src-elem blocked inline at .*:\d+$/);
  expect(await page.evaluate(() => Reflect.get(window, 'inlineScriptRan'))).toBeUndefined();
  // The browser also posts both violations to the collector: read them here, so they do not reach the next test
  const reports: string[] = [];
  await expect.poll(async () => {
    reports.push(...await takeCspReports());
    return reports.length;
  }).toBe(2);
  expect(reports.join('\n')).toMatch(/style-src-attr/);
  expect(reports.join('\n')).toMatch(/script-src-elem/);
  await expect(guards.expectClean()).rejects.toThrow(/Content-Security-Policy violations/);
});

test('the dev page is served under the exact policy', async ({ request }) => {
  const response = await request.get('/');
  expect(response.headers()['content-security-policy']).toBe(
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; worker-src 'self' blob:; connect-src 'self' blob:; "
    + "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-uri /__csp-report");
});

test('a path that is no file answers 404 from the router, never the editor page without its policy', async ({ request }) => {
  for (const path of ['/foo', '/zzz.js', '/a/b/c.json', '/INDEX.html', '/index.htm', '/index.html/x']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

/** Reads a blob: URL with a request, as the editor does for an imported texture and for a home opened from a file. */
const READ_BLOB_URL = `
  const url = URL.createObjectURL(new Blob(['abc']));
  const request = new XMLHttpRequest();
  request.open('GET', url, true);
  request.responseType = 'arraybuffer';
  request.addEventListener('load', () => postMessage(request.response.byteLength));
  request.addEventListener('error', () => postMessage('refused'));
  request.send();
`;

test('a request to a blob: URL is allowed, in the page and in a worker', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  const fromPage = await page.evaluate(() => new Promise<unknown>((resolve) => {
    const request = new XMLHttpRequest();
    request.open('GET', URL.createObjectURL(new Blob(['abc'])), true);
    request.responseType = 'arraybuffer';
    request.addEventListener('load', () => resolve(request.response instanceof ArrayBuffer ? request.response.byteLength : 'no data'));
    request.addEventListener('error', () => resolve('refused'));
    request.send();
  }));
  expect(fromPage).toBe(3);
  const fromWorker = await page.evaluate((code) => new Promise<unknown>((resolve) => {
    const worker = new Worker(URL.createObjectURL(new Blob([code])));
    worker.onmessage = (event: MessageEvent<unknown>): void => resolve(event.data);
  }), READ_BLOB_URL);
  expect(fromWorker).toBe(3);
  await guards.expectClean();
});

test('the guard reports a violation inside a worker that works as soon as it starts', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  // As the recorder does: the worker is created and messaged in the same task, so nothing of the test can be in it first
  await page.evaluate(() => {
    const code = "onmessage = () => { fetch('http://example.invalid/').catch(() => postMessage('refused')); };";
    const worker = new Worker(URL.createObjectURL(new Blob([code])));
    worker.onmessage = (): void => Reflect.set(window, 'testWorkerAnswered', true);
    worker.postMessage('go');
  });
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'testWorkerAnswered'))).toBe(true);
  // The report may come after the request's error event: poll until the guard has it
  await expect.poll(async () => {
    try {
      await guards.expectClean();
      return 'clean';
    } catch (error) {
      return String(error);
    }
  }).toMatch(/connect-src blocked http:\/\/example\.invalid\//);
});

test('the router refuses a control character in the path', async ({ request }) => {
  for (const path of ['/%00.html', '/%0a.html', '/index%00.html']) {
    expect((await request.get(path)).status(), path).toBe(400);
  }
});
