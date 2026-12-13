// Proof that the e2e guard sees a Content-Security-Policy violation: the page is served under the dev router's policy, and a
// script of ours does what the policy forbids (an inline style, an inline script); the guard must report both.
import { expect, test } from '@playwright/test';
import { attachGuards, EN_404_PATHS } from './support/guards';

test('the guard reports an inline style and an inline script', async ({ page }) => {
  const guards = await attachGuards(page, []);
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
  await expect(guards.expectClean()).rejects.toThrow();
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

test('the guard reports a violation inside a worker', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  // The worker waits for a message, so the guard's listener is registered in it before it breaks the policy
  const workerStarted = page.waitForEvent('worker');
  await page.evaluate(() => {
    const code = "onmessage = () => { fetch('http://example.invalid/').catch(() => postMessage('refused')); };";
    const worker = new Worker(URL.createObjectURL(new Blob([code])));
    Reflect.set(window, 'testWorker', worker);
    worker.onmessage = (): void => Reflect.set(window, 'testWorkerAnswered', true);
  });
  const worker = await workerStarted;
  await worker.evaluate(() => undefined); // after the guard's own evaluate: its listener is in place
  await page.evaluate(() => {
    const testWorker: unknown = Reflect.get(window, 'testWorker');
    if (testWorker instanceof Worker) {
      testWorker.postMessage('go');
    }
  });
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'testWorkerAnswered'))).toBe(true);
  // The violation event may come after the request's error event: poll until the guard has it
  await expect.poll(async () => {
    try {
      await guards.expectClean();
      return 'clean';
    } catch (error) {
      return String(error);
    }
  }).toMatch(/worker connect-src blocked http:\/\/example\.invalid\//);
});
