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
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; worker-src 'self'; connect-src 'self' blob:; "
    + "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-uri /__csp-report");
});

test('a path that is no file answers 404 from the router, never the editor page without its policy', async ({ request }) => {
  for (const path of ['/foo', '/zzz.js', '/a/b/c.json', '/INDEX.html', '/index.htm', '/index.html/x']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('a request to a blob: URL is allowed, in the page and in the save worker', async ({ page }) => {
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
  // the worker makes the blob: URL of a content it is sent and reads it, under the policy of its own response
  const fromWorker = await page.evaluate(() => new Promise<unknown>((resolve) => {
    const script = document.getElementById('recorder-worker');
    if (!(script instanceof HTMLScriptElement)) {
      throw new Error('no recorder-worker element');
    }
    const worker = new Worker(script.src);
    worker.onmessage = (event: MessageEvent<unknown>): void => {
      const reply = event.data;
      resolve(typeof reply === 'object' && reply !== null && Reflect.get(reply, 'data') instanceof Uint8Array ? 'zip' : JSON.stringify(reply));
    };
    worker.postMessage({
      homeXmlEntry: '<home/>',
      homeContents: [{ kind: 'blob', url: 'blob:content', blob: new Blob(['abc']) }],
      savedContentNames: { 'blob:content': '0' },
      dataType: 'uint8array',
      compressionLevel: 1,
    });
  }));
  expect(fromWorker).toBe('zip');
  await guards.expectClean();
});

test('a worker started from a blob: URL is refused: the policy allows the worker of the page only', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  const started = await page.evaluate(() => new Promise<unknown>((resolve) => {
    const worker = new Worker(URL.createObjectURL(new Blob(['postMessage("ran")'])));
    worker.onmessage = (): void => resolve('ran');
    worker.onerror = (): void => resolve('refused');
  }));
  expect(started).toBe('refused');
  await expect.poll(async () => {
    try {
      await guards.expectClean();
      return 'clean';
    } catch (error) {
      return String(error);
    }
  }).toMatch(/worker-src blocked blob at/);
});

test('the guard reports a violation inside the save worker that works as soon as it starts', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  await page.goto('/');
  // As the recorder does: the worker is created and messaged in the same task, so nothing of the test can be in it first. The content is on a host
  // the worker's policy refuses: the worker reports the failed request to the page and the browser reports the violation
  await page.evaluate(() => {
    const script = document.getElementById('recorder-worker');
    if (!(script instanceof HTMLScriptElement)) {
      throw new Error('no recorder-worker element');
    }
    const worker = new Worker(script.src);
    worker.onmessage = (): void => Reflect.set(window, 'testWorkerAnswered', true);
    worker.postMessage({
      homeXmlEntry: '<home/>',
      homeContents: [{ kind: 'url', url: 'http://example.invalid/content' }],
      savedContentNames: { 'http://example.invalid/content': '0' },
      dataType: 'uint8array',
      compressionLevel: 1,
    });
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

test('the router refuses an encoded slash or backslash in the path, in any case', async ({ request }) => {
  for (const path of ['/lib/resources/..%2f..%2fwriteData.php', '/lib/..%2Fmain.js', '/lib/..%5cmain.js', '/lib/..%5Cmain.js', '/lib/%2e%2e%2fmain.js']) {
    expect((await request.get(path)).status(), path).toBe(400);
  }
});

test('the save scripts answer only the request the page makes: writeData.php a POST, deleteHome.php a GET with the page\'s header', async ({ request }) => {
  // none of these reaches the script (a script that ran would write or delete a file)
  expect((await request.get('/writeData.php?path=router-probe.sh3x')).status()).toBe(405);
  expect((await request.put('/writeData.php?path=router-probe.sh3x', { data: 'x' })).status()).toBe(405);
  expect((await request.get('/deleteHome.php?home=router-probe')).status()).toBe(405);
  expect((await request.post('/deleteHome.php?home=router-probe', { headers: { 'X-Delete-Home': '1' } })).status()).toBe(405);
  expect((await request.get('/deleteHome.php?home=router-probe', { headers: { 'X-Delete-Home': '0' } })).status()).toBe(405);
});

test('the page\'s own requests still work: a POST saves through writeData.php and a GET with the header deletes through deleteHome.php', async ({ request }) => {
  const saved = await request.post('/writeData.php?path=router-probe-ok.sh3x', { data: 'x' });
  expect(saved.status()).toBe(200);
  expect((await request.get('/data/router-probe-ok.sh3x')).status()).toBe(200);
  expect((await request.get('/deleteHome.php?home=router-probe-ok', { headers: { 'X-Delete-Home': '1' } })).status()).toBe(200);
  expect((await request.get('/data/router-probe-ok.sh3x')).status()).toBe(404);
});
