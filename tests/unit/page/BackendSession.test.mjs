// BackendSession (sh3djs/src/BackendSession.ts, written for this fork, no Java original): the edit lock of a design and the reading of the backend's answers.
// The values are the ones the plan promises (docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, "The backend contract as this plan builds it": a lock
// request is a POST with the CSRF header, 200 {expires, newerFile} or 409 {holder, since}; the release is a beacon with the form field _token; a save answers
// 409 {error, current, holder, since}, 413 or 422 {message}, 401 without a session and 419 with a wrong token) and Review Focus 1 and 4 (unsaved work is never
// lost, a hostile or broken answer ends in a reported error and is never parsed as markup).
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const JSON_TYPE = 'application/json';
const json = (status, body, contentType = JSON_TYPE) => ({ status, contentType, text: JSON.stringify(body) });
const load = () => loadCore({ stubs: ['blob'], prepare: (context) => { context.FormData = FormData; } });

/** The settings the session reads: only the fields it uses. */
function settings(overrides = {}) {
  return {
    csrfHeader: 'X-CSRF-TOKEN', csrfToken: 'tok', pingSeconds: 10, readOnly: null,
    urls: { lock: 'http://h/designs/1/lock', lockRelease: 'http://h/designs/1/lock/release' }, ...overrides
  };
}

/** A fake clock whose timers run when the test advances it, a transport that records its requests and answers when told, and a listener that records its calls. */
function rig(session_settings = settings(), startedFrom = undefined) {
  const page = load();
  const timers = new Map();
  let nextId = 1;
  let time = 0;
  const clock = {
    now: () => time,
    setTimeout(task, ms) { const id = nextId++; timers.set(id, { task, at: time + ms }); return id; },
    clearTimeout(id) { timers.delete(id); }
  };
  const sent = [];
  const beacons = [];
  const transport = {
    send(method, url, body, headers, done) { sent.push({ method, url, body, headers: { ...headers }, done }); },
    beacon(url, form) { beacons.push({ url, token: form.get('_token') }); return true; }
  };
  const calls = [];
  const listener = {
    lockLost: (holder, since) => calls.push(['lockLost', holder, since]),
    sessionEnded: () => calls.push(['sessionEnded']),
    newerFile: (id, version) => calls.push(version === null ? ['newerFile', id] : ['newerFile', id, version])
  };
  const session = new page.BackendSession(session_settings, transport, clock, listener, startedFrom);
  /** Runs the timers due within the next <seconds> seconds, one interval at a time (a timer set by a task runs when its time comes). */
  const advance = (seconds) => {
    const end = time + seconds * 1000;
    for (;;) {
      const due = [...timers.entries()].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (due === undefined) { break; }
      timers.delete(due[0]);
      time = due[1].at;
      due[1].task();
    }
    time = end;
  };
  return { page, session, sent, beacons, calls, advance, timers, transport, listener };
}

test('start takes the lock with one POST carrying the CSRF header and no body', () => {
  const { session, sent } = rig();
  session.start();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].method, 'POST');
  assert.equal(sent[0].url, 'http://h/designs/1/lock');
  assert.equal(sent[0].body, null);
  assert.deepEqual(sent[0].headers, { 'X-CSRF-TOKEN': 'tok' });
  session.start();
  assert.equal(sent.length, 1, 'a second start does nothing');
});

test('headers name the header of the settings', () => {
  const { session } = rig(settings({ csrfHeader: 'X-Xsrf', csrfToken: 'abc' }));
  assert.deepEqual({ ...session.headers() }, { 'X-Xsrf': 'abc' });
});

test('a read-only session takes no lock and sends no ping', () => {
  for (const reason of ['rights', 'frozen', 'lock']) {
    const { session, sent, beacons, advance } = rig(settings({ readOnly: { reason, holder: null, since: null } }));
    session.start();
    session.noteInput();
    advance(100);
    session.stop();
    assert.equal(sent.length, 0, reason);
    assert.equal(beacons.length, 0, reason);
  }
});

test('no input, no ping: three intervals without noteInput send nothing after the first request', () => {
  const { session, sent, advance } = rig();
  session.start();
  sent[0].done(json(200, { expires: '2026-12-24T10:00:00Z', newerFile: null }));
  advance(30);
  assert.equal(sent.length, 1);
});

test('input then an interval sends one renewal: the next interval with no input sends none', () => {
  const { session, sent, advance } = rig();
  session.start();
  sent[0].done(json(200, { newerFile: null }));
  session.noteInput();
  advance(9);
  assert.equal(sent.length, 1, 'before the interval');
  advance(1);
  assert.equal(sent.length, 2);
  assert.equal(sent[1].method, 'POST');
  assert.equal(sent[1].url, 'http://h/designs/1/lock');
  assert.deepEqual(sent[1].headers, { 'X-CSRF-TOKEN': 'tok' });
  sent[1].done(json(200, { newerFile: null }));
  advance(10);
  assert.equal(sent.length, 2);
  session.noteInput();
  session.noteInput();
  advance(10);
  assert.equal(sent.length, 3, 'two inputs make one renewal');
});

test('an interval keeps its input while the last request is unanswered', () => {
  const { session, sent, advance } = rig();
  session.start();
  session.noteInput();
  advance(10);
  assert.equal(sent.length, 1, 'the first request has no answer yet');
  sent[0].done(json(200, {}));
  advance(10);
  assert.equal(sent.length, 2, 'the input was not forgotten');
});

test('a renewal answered 409 tells lockLost(holder, since) and stops pinging', () => {
  const { session, sent, calls, advance, timers, beacons } = rig();
  session.start();
  sent[0].done(json(200, {}));
  session.noteInput();
  advance(10);
  sent[1].done(json(409, { holder: 'other', since: '2026-12-24T10:00:00Z' }));
  assert.deepEqual(calls, [['lockLost', 'other', '2026-12-24T10:00:00Z']]);
  assert.equal(timers.size, 0);
  session.noteInput();
  advance(100);
  assert.equal(sent.length, 2);
  session.stop();
  assert.equal(beacons.length, 0, 'a lock that is not ours is not released');
});

test('a 409 on the first request tells lockLost too, with a stale error or a bare answer', () => {
  const first = rig();
  first.session.start();
  first.sent[0].done(json(409, { error: 'lock', holder: 'a', since: 's' }));
  assert.deepEqual(first.calls, [['lockLost', 'a', 's']]);
  const second = rig();
  second.session.start();
  second.sent[0].done(json(409, {}));
  assert.deepEqual(second.calls, [['lockLost', null, null]]);
});

test('a 401 or a 419 tells sessionEnded once and stops pinging', () => {
  for (const status of [401, 419]) {
    const { session, sent, calls, advance, timers, beacons } = rig();
    session.start();
    sent[0].done(json(200, {}));
    session.noteInput();
    advance(10);
    sent[1].done({ status, contentType: 'text/html', text: '<html>login</html>' });
    assert.deepEqual(calls, [['sessionEnded']], String(status));
    assert.equal(timers.size, 0);
    session.noteInput();
    advance(100);
    assert.equal(sent.length, 2);
    session.stop();
    assert.equal(beacons.length, 0);
    assert.deepEqual(calls, [['sessionEnded']], 'told once');
  }
});

test('a renewal naming a newer file tells newerFile once per id', () => {
  const { session, sent, calls, advance } = rig();
  session.start();
  sent[0].done(json(200, { newerFile: 7 }));
  assert.deepEqual(calls, [['newerFile', 7]]);
  for (const newerFile of [7, 7, 9, null, 0, -1, 1.5, '8', undefined]) {
    session.noteInput();
    advance(10);
    sent[sent.length - 1].done(json(200, { newerFile }));
  }
  assert.deepEqual(calls, [['newerFile', 7], ['newerFile', 9]]);
});

test('other answers to a renewal change nothing and the intervals go on', () => {
  const { session, sent, calls, advance } = rig();
  session.start();
  sent[0].done({ status: 500, contentType: 'text/html', text: '<h1>oops</h1>' });
  session.noteInput();
  advance(10);
  sent[1].done({ status: 0, contentType: '', text: '' });
  session.noteInput();
  advance(10);
  sent[2].done(json(200, 'not an object'));
  session.noteInput();
  advance(10);
  sent[3].done({ status: 200, contentType: 'text/html', text: '{}' });
  assert.equal(sent.length, 4);
  assert.deepEqual(calls, []);
});

test('stop sends one beacon with _token and clears the timers: a second stop sends nothing', () => {
  const { session, sent, beacons, advance, timers } = rig();
  session.start();
  sent[0].done(json(200, {}));
  session.stop();
  assert.deepEqual(beacons, [{ url: 'http://h/designs/1/lock/release', token: 'tok' }]);
  assert.equal(timers.size, 0);
  session.stop();
  assert.equal(beacons.length, 1);
  session.noteInput();
  advance(100);
  assert.equal(sent.length, 1);
  session.start();
  assert.equal(sent.length, 1, 'a stopped session does not start again');
});

test('an answer that comes after stop is ignored', () => {
  const { session, sent, calls } = rig();
  session.start();
  session.stop();
  sent[0].done(json(409, { holder: 'x', since: 'y' }));
  assert.deepEqual(calls, []);
});

test('stop before start sends nothing', () => {
  const { session, beacons } = rig();
  session.stop();
  assert.equal(beacons.length, 0);
});

test('classify: a 200 JSON answer is ok; a 200 text/html answer is failed and never parsed', () => {
  const { page } = rig();
  const classify = (response) => page.BackendSession.classify(response);
  assert.deepEqual({ ...classify(json(200, { file: 3 })) }, { kind: 'ok', json: classify(json(200, { file: 3 })).json });
  assert.equal(classify(json(200, { file: 3 })).json.file, 3);
  assert.equal(classify({ status: 200, contentType: 'Application/JSON; charset=utf-8', text: '{"file": 4}' }).json.file, 4);
  assert.equal(classify({ status: 200, contentType: 'application/json', text: 'null' }).json, null);
  const html = { status: 200, contentType: 'text/html', text: '{"file": 3}' };
  assert.deepEqual({ ...classify(html) }, { kind: 'failed', status: 200 });
  assert.deepEqual({ ...classify({ status: 200, contentType: '', text: '{}' }) }, { kind: 'failed', status: 200 });
  assert.deepEqual({ ...classify({ status: 200, contentType: 'application/jsonp', text: '{}' }) }, { kind: 'failed', status: 200 });
  assert.deepEqual({ ...classify({ status: 200, contentType: JSON_TYPE, text: '{"file": ' }) }, { kind: 'failed', status: 200 });
  assert.deepEqual({ ...classify({ status: 204, contentType: JSON_TYPE, text: '{}' }) }, { kind: 'failed', status: 204 });
});

test('classify: 401 and 419 are session-ended', () => {
  const { page } = rig();
  for (const status of [401, 419]) {
    assert.deepEqual({ ...page.BackendSession.classify({ status, contentType: 'text/html', text: '<form>' }) }, { kind: 'session-ended' });
  }
});

test('classify: a 409 with {error: "stale", current: 7} is a conflict with current 7', () => {
  const { page } = rig();
  const classify = (body) => ({ ...page.BackendSession.classify(json(409, body)) });
  assert.deepEqual(classify({ error: 'stale', current: 7 }), { kind: 'conflict', error: 'stale', current: 7, holder: null, since: null });
  assert.deepEqual(classify({ error: 'lock', current: null, holder: 'ana', since: '2026-12-24T10:00:00Z' }),
    { kind: 'conflict', error: 'lock', current: null, holder: 'ana', since: '2026-12-24T10:00:00Z' });
  assert.deepEqual(classify({ holder: 'ana', since: 's' }), { kind: 'conflict', error: 'lock', current: null, holder: 'ana', since: 's' });
  for (const current of [0, -2, 1.5, '7', undefined]) {
    assert.equal(classify({ error: 'stale', current }).current, null, String(current));
  }
  assert.equal(classify({ error: 'lock', holder: 'x'.repeat(500), since: 5 }).holder.length, 200);
  assert.equal(classify({ error: 'lock', holder: 5, since: 5 }).since, null);
  for (const bad of [{ error: 'other' }, { error: 5 }, [], 'x', null]) {
    assert.deepEqual({ ...classify(bad) }, { kind: 'failed', status: 409 }, JSON.stringify(bad));
  }
  assert.deepEqual({ ...page.BackendSession.classify({ status: 409, contentType: 'text/html', text: '{"error":"stale"}' }) }, { kind: 'failed', status: 409 });
});

test('classify: 413 and 422 are refused, the message cut to 300 characters and taken as text', () => {
  const { page } = rig();
  const classify = (response) => ({ ...page.BackendSession.classify(response) });
  for (const status of [413, 422]) {
    assert.deepEqual(classify(json(status, { message: 'Too big' })), { kind: 'refused', status, message: 'Too big' });
    assert.equal(classify(json(status, { message: 'x'.repeat(400) })).message, 'x'.repeat(300));
    assert.equal(classify(json(status, { message: '<img src=x onerror=alert(1)>' })).message, '<img src=x onerror=alert(1)>');
    assert.equal(classify(json(status, { message: 5 })).message, '');
    assert.equal(classify(json(status, [])).message, '');
    assert.equal(classify({ status, contentType: 'text/plain; charset=utf-8', text: 'y'.repeat(400) }).message, 'y'.repeat(300));
    assert.equal(classify({ status, contentType: 'text/html', text: '<h1>Request Entity Too Large</h1>' }).message, '', 'an HTML page is not a message');
    assert.equal(classify({ status, contentType: JSON_TYPE, text: '{' }).message, '');
  }
});

test('classify: a 500 HTML page is failed 500; status 0 is failed 0', () => {
  const { page } = rig();
  const classify = (response) => ({ ...page.BackendSession.classify(response) });
  assert.deepEqual(classify({ status: 500, contentType: 'text/html', text: '<h1>Server Error</h1>' }), { kind: 'failed', status: 500 });
  assert.deepEqual(classify(json(500, { message: 'x' })), { kind: 'failed', status: 500 });
  assert.deepEqual(classify({ status: 0, contentType: '', text: '' }), { kind: 'failed', status: 0 });
  assert.deepEqual(classify({ status: 404, contentType: 'text/html', text: '' }), { kind: 'failed', status: 404 });
});

/** A fake XMLHttpRequest class that records what it is given and lets the test fire its events. */
function fakeXhr(context, made) {
  context.XMLHttpRequest = class {
    constructor() { this.headers = {}; this.listeners = {}; this.responseText = ''; this.status = 0; this.answerHeaders = {}; made.push(this); }
    open(method, url, async) { this.opened = { method, url, async }; }
    setRequestHeader(name, value) { this.headers[name] = value; }
    addEventListener(name, listener) { this.listeners[name] = listener; }
    getResponseHeader(name) { return name === 'Content-Type' && 'type' in this.answerHeaders ? this.answerHeaders.type : null; }
    send(body) { this.sent = body; }
  };
}

test('XHR_TRANSPORT sends the request with its headers and reports status, content type and text', () => {
  const made = [];
  const page = loadCore({ stubs: ['blob'], prepare: (context) => fakeXhr(context, made) });
  const done = [];
  const body = new page.Blob(['zip']);
  page.BackendSession.XHR_TRANSPORT.send('POST', 'http://h/designs/1/file', body, { 'X-CSRF-TOKEN': 't', 'X-Started-From': 'none' }, (r) => done.push({ ...r }));
  const request = made[0];
  assert.deepEqual({ ...request.opened }, { method: 'POST', url: 'http://h/designs/1/file', async: true });
  assert.deepEqual({ ...request.headers }, { 'X-CSRF-TOKEN': 't', 'X-Started-From': 'none' });
  assert.equal(request.sent, body);
  assert.equal(request.timeout, 120000);
  request.status = 200;
  request.responseText = '{"file":3}';
  request.answerHeaders.type = 'application/json';
  request.listeners.load();
  assert.deepEqual(done, [{ status: 200, contentType: 'application/json', text: '{"file":3}' }]);
  page.BackendSession.XHR_TRANSPORT.send('GET', 'http://h/x', null, {}, (r) => done.push({ ...r }));
  assert.equal(made[1].sent, null);
  made[1].status = 204;
  made[1].listeners.load();
  assert.deepEqual(done[1], { status: 204, contentType: '', text: '' });
});

test('XHR_TRANSPORT reports status 0 for an error, a timeout and an abort', () => {
  const made = [];
  const page = loadCore({ stubs: ['blob'], prepare: (context) => fakeXhr(context, made) });
  for (const event of ['error', 'timeout', 'abort']) {
    const done = [];
    page.BackendSession.XHR_TRANSPORT.send('HEAD', 'http://h/r', null, {}, (r) => done.push({ ...r }));
    made[made.length - 1].listeners[event]();
    assert.deepEqual(done, [{ status: 0, contentType: '', text: '' }], event);
  }
});

test('XHR_TRANSPORT.beacon is navigator.sendBeacon', () => {
  const calls = [];
  const page = loadCore({
    stubs: ['blob'],
    prepare: (context) => {
      context.FormData = class { constructor() { this.fields = {}; } append(name, value) { this.fields[name] = value; } };
      context.navigator = { sendBeacon: (url, form) => { calls.push([url, form]); return url.endsWith('ok'); } };
    }
  });
  const form = new page.FormData();
  assert.equal(page.BackendSession.XHR_TRANSPORT.beacon('http://h/ok', form), true);
  assert.equal(page.BackendSession.XHR_TRANSPORT.beacon('http://h/no', form), false);
  assert.deepEqual(calls, [['http://h/ok', form], ['http://h/no', form]]);
});

/** A session whose transport answers at once, from the answers given in order. */
function syncRig(answers, onCall = () => {}) {
  const r = rig();
  let n = 0;
  r.transport_sent = 0;
  r.transport.send = (method, url, body, headers, done) => { r.transport_sent++; done(answers[Math.min(n++, answers.length - 1)]); onCall(); };
  return r;
}

test('with a transport that answers at once, a lost lock arms no timer and sends no more', () => {
  for (const lost of [json(409, { holder: 'o', since: 's' }), { status: 401, contentType: 'text/html', text: '' }]) {
    const r = syncRig([json(200, {}), lost]);
    r.session.start();
    assert.equal(r.timers.size, 1);
    r.session.noteInput();
    r.advance(10);
    assert.equal(r.transport_sent, 2);
    assert.equal(r.timers.size, 0, 'no timer is armed after the loss');
    r.session.noteInput();
    r.advance(100);
    assert.equal(r.transport_sent, 2);
  }
});

test('stop called from a listener at once leaves no timer armed', () => {
  const r = syncRig([json(200, {}), json(409, {})]);
  r.listener.lockLost = () => r.session.stop();
  r.session.start();
  r.session.noteInput();
  r.advance(10);
  r.session.stop();
  assert.equal(r.timers.size, 0);
  r.session.noteInput();
  r.advance(100);
  assert.equal(r.transport_sent, 2);
});

test('every lock request names the file the page starts from: X-Started-From is its id, or none (the first request and each renewal), and a lock answer naming a newer file tells newerFile', () => {
  let file = null;
  const { session, sent, calls, advance } = rig(settings(), () => file);
  session.start();
  assert.deepEqual(sent[0].headers, { 'X-CSRF-TOKEN': 'tok', 'X-Started-From': 'none' });
  sent[0].done(json(200, { expires: 1, newerFile: 9 }));
  file = 7;
  session.noteInput();
  advance(10);
  assert.deepEqual(sent[1].headers, { 'X-CSRF-TOKEN': 'tok', 'X-Started-From': '7' });
  assert.deepEqual(calls, [['newerFile', 9]]);
  assert.deepEqual({ ...session.headers() }, { 'X-CSRF-TOKEN': 'tok' }, 'the headers of a write carry no started-from: a save names its own');
});

test('a renewal with no usable answer is told (status 0, 500, 413) and asked again at the next interval with no new input, until the backend answers', () => {
  const { session, sent, calls, advance, listener } = rig();
  listener.renewalFailed = (status) => calls.push(['renewalFailed', status]);
  session.start();
  sent[0].done({ status: 0, contentType: '', text: '' });
  advance(10);
  assert.equal(sent.length, 2, 'no input, and yet the lock is asked for again');
  sent[1].done({ status: 500, contentType: 'text/html', text: '<h1>oops</h1>' });
  advance(10);
  assert.equal(sent.length, 3);
  sent[2].done(json(413, { message: 'big' }));
  advance(10);
  assert.equal(sent.length, 4);
  sent[3].done(json(200, { expires: 1 }));
  advance(30);
  assert.equal(sent.length, 4, 'an answered renewal is back to asking only after input');
  assert.deepEqual(calls, [['renewalFailed', 0], ['renewalFailed', 500], ['renewalFailed', 413]]);
});

test('a failed renewal of a session whose listener has no renewalFailed is asked again all the same', () => {
  const { session, sent, advance } = rig();
  session.start();
  sent[0].done({ status: 0, contentType: '', text: '' });
  advance(10);
  assert.equal(sent.length, 2);
});

test('the transport waits as long as the archive reader does: BackendSession.TIMEOUT is ZIPTools.REQUEST_TIMEOUT, 120 s', () => {
  const { page } = rig();
  assert.equal(page.BackendSession.TIMEOUT, 120000);
  assert.equal(page.ZIPTools.REQUEST_TIMEOUT, 120000);
});

test('Task 8: an answered renewal is told (renewed), also a 200 whose JSON is no object, so that a banner of a failed renewal can come down (the listener\'s renewed is optional)', () => {
  const { session, sent, calls, advance, listener } = rig();
  listener.renewalFailed = (status) => calls.push(['renewalFailed', status]);
  listener.renewed = () => calls.push(['renewed']);
  session.start();
  sent[0].done({ status: 0, contentType: '', text: '' });
  advance(10);
  sent[1].done(json(200, { expires: 1 }));
  session.noteInput();
  advance(10);
  sent[2].done(json(200, [1, 2]));
  assert.deepEqual(calls, [['renewalFailed', 0], ['renewed'], ['renewed']]);
  // a 409 and a login that ended are not "renewed"
  session.noteInput();
  advance(10);
  sent[3].done(json(409, { holder: 'x', since: 'y' }));
  assert.deepEqual(calls.at(-1), ['lockLost', 'x', 'y']);
});

test('a newer file that is a version the library published is told with its number; anything but a positive integer is none', () => {
  for (const [newerVersion, told] of [[3, ['newerFile', 7, 3]], [null, ['newerFile', 7]], [undefined, ['newerFile', 7]], [0, ['newerFile', 7]], [1.5, ['newerFile', 7]], ['3', ['newerFile', 7]]]) {
    const { session, sent, calls } = rig();
    session.start();
    sent[0].done(json(200, { newerFile: 7, newerVersion }));
    assert.deepEqual(calls, [told], String(newerVersion));
  }
});
