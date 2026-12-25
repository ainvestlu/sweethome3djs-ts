// Proof that the e2e guard sees a Content-Security-Policy violation: the page is served under the dev router's policy, and a
// script of ours does what the policy forbids (an inline style, an inline script); the guard must report both.
import http from 'node:http';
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

test('no spelling of the save scripts\' paths gets past the router\'s rules: the victim file is never touched', async ({ request }, testInfo) => {
  const base = new URL(String(testInfo.project.use.baseURL));
  // a raw request: the path goes out exactly as written (a URL parser would read "//x" as a host and tidy "/./")
  const raw = (method: string, path: string, headers: Record<string, string> = {}): Promise<number> => new Promise((resolve, reject) => {
    const outgoing = http.request({ host: base.hostname, port: base.port, method, path, headers, setHost: true }, (answer) => {
      answer.resume();
      answer.on('end', () => resolve(answer.statusCode ?? 0));
    });
    outgoing.on('error', reject);
    outgoing.end(method === 'GET' ? undefined : 'x');
  });
  const victim = 'router-victim.sh3x';
  expect((await request.post(`/writeData.php?path=${victim}`, { data: 'keep me' })).status()).toBe(200);
  const intact = async (): Promise<void> => {
    const answer = await request.get(`/data/${victim}`);
    expect(answer.status()).toBe(200);
    expect(await answer.text()).toBe('keep me');
  };
  const spellings = [
    '/%77riteData.php', '/%57riteData.php', '/writeData%2ephp', '/writeData%2Ephp', '//writeData.php', '//..%2fwriteData.php', '/./writeData.php',
    '/writeData.php/x', '/writeData.php/', '/WriteData.php', '/WRITEDATA.PHP', '/lib/../writeData.php', '/lib/%2e%2e/writeData.php', '/writeData.php%00', '/writeData.php%2500',
    '/%2577riteData.php', '/lib/resources/..%2fwriteData.php',
  ];
  for (const spelling of spellings) {
    const refused = [400, 404, 405];
    expect(refused, spelling).toContain(await raw('GET', `${spelling}?path=${victim}`));
    expect(refused, `PUT ${spelling}`).toContain(await raw('PUT', `${spelling}?path=${victim}`));
    await intact();
  }
  for (const spelling of spellings.map((spelling) => spelling.replace(/writeData/gi, 'deleteHome').replace(/%77riteData/g, '%64eleteHome').replace(/%57riteData/g, '%44eleteHome'))) {
    const refused = [400, 404, 405];
    expect(refused, spelling).toContain(await raw('GET', `${spelling}?home=router-victim`));
    expect(refused, `POST ${spelling}`).toContain(await raw('POST', `${spelling}?home=router-victim`, { 'X-Delete-Home': '1' }));
    await intact();
  }
  // the page's own requests, by their plain spellings: a POST saves, the header-GET deletes, the list answers
  expect((await request.post(`/writeData.php?path=${victim}`, { data: 'keep me' })).status()).toBe(200);
  expect((await request.get('/listHomes.php')).status()).toBe(200);
  expect((await request.get('/deleteHome.php?home=router-victim', { headers: { 'X-Delete-Home': '1' } })).status()).toBe(200);
  expect((await request.get(`/data/${victim}`)).status()).toBe(404);
});

test('the list page runs under the policy, with no violation', async ({ page }) => {
  const guards = await attachGuards(page, EN_404_PATHS);
  const response = await page.goto('/designs');
  expect(response?.headers()['content-security-policy']).toContain("default-src 'self'");
  await expect(page.getByRole('heading', { name: 'Designs' })).toBeVisible();
  // its stylesheet is the page's own file, and no style or script is inline
  expect(await page.evaluate(() => document.querySelectorAll('script, [style], style').length)).toBe(0);
  expect(await page.locator('body').evaluate((body) => getComputedStyle(body).maxWidth)).not.toBe('none');
  expect(await page.locator('a[href^="/?design="]').first().getAttribute('href')).toBe('/?design=1');
  // the form posts its hidden token, and the page that answers is the list again with one more design
  const before = await page.locator('ul.designs li').count();
  await page.getByPlaceholder('Design name').fill('A design from the form');
  await page.getByRole('button', { name: 'New design' }).click();
  await expect(page.locator('ul.designs li')).toHaveCount(before + 1);
  await expect(page.getByRole('link', { name: 'A design from the form' })).toBeVisible();
  await guards.expectClean();
});
