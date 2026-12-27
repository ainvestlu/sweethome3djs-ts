// BackendSettings (sh3djs/src/BackendSettings.ts, written for this fork, no Java original): the settings a host page gives the editor for a design of its
// backend. The values are the ones the plan promises (docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, "The backend contract as this plan builds
// it": the settings table and the answer of the mock for design 1), not read from the code's output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadCore } from '../support/core.mjs';

const PAGE = 'http://127.0.0.1:8320/';
const load = () => loadCore({ stubs: ['blob'] }).BackendSettings;

/** The settings of design 1 of the mock, with every optional field written. */
function mockJson() {
  return {
    designId: 1, designName: 'Design 1', csrfToken: 'a1B2-c3.D4_e5~f6+g7/h8=', csrfHeader: 'X-CSRF-TOKEN', currentFile: null, readOnly: null,
    canCreate: true, pingSeconds: 10, resourcePrefix: 'resources/',
    urls: {
      file: '/designs/1/file', lock: '/designs/1/lock', lockRelease: '/designs/1/lock/release', resources: '/resources', preferences: '/preferences',
      list: '/designs', login: '/login', promote: '/designs/1/promote'
    }
  };
}
const withField = (name, value) => ({ ...mockJson(), [name]: value });
const withUrl = (name, value) => ({ ...mockJson(), urls: { ...mockJson().urls, [name]: value } });

test('reads the mock\'s settings', () => {
  const BackendSettings = load();
  const settings = BackendSettings.read(mockJson(), PAGE);
  assert.equal(settings.designId, 1);
  assert.equal(settings.designName, 'Design 1');
  assert.equal(settings.csrfToken, 'a1B2-c3.D4_e5~f6+g7/h8=');
  assert.equal(settings.csrfHeader, 'X-CSRF-TOKEN');
  assert.equal(settings.currentFile, null);
  assert.equal(settings.readOnly, null);
  assert.equal(settings.canCreate, true);
  assert.equal(settings.pingSeconds, 10);
  assert.equal(settings.resourcePrefix, 'resources/');
  assert.deepEqual({ ...settings.urls }, {
    file: 'http://127.0.0.1:8320/designs/1/file', lock: 'http://127.0.0.1:8320/designs/1/lock',
    lockRelease: 'http://127.0.0.1:8320/designs/1/lock/release', resources: 'http://127.0.0.1:8320/resources',
    preferences: 'http://127.0.0.1:8320/preferences', list: 'http://127.0.0.1:8320/designs', login: 'http://127.0.0.1:8320/login',
    promote: 'http://127.0.0.1:8320/designs/1/promote', library: null, pull: null
  });
});

test('urls are resolved against the page, relative or absolute on its origin', () => {
  const BackendSettings = load();
  const json = withUrl('file', 'file?x=1');
  const settings = BackendSettings.read(json, 'https://example.test/app/editor/');
  assert.equal(settings.urls.file, 'https://example.test/app/editor/file?x=1');
  assert.equal(settings.urls.lock, 'https://example.test/designs/1/lock');
  assert.equal(BackendSettings.read(withUrl('list', 'https://example.test/designs'), 'https://example.test/x').urls.list, 'https://example.test/designs');
});

test('the way back to the host is optional: an address of the page\'s origin and a text of 1 to 60 characters', () => {
  const BackendSettings = load();
  assert.equal(BackendSettings.read(mockJson(), PAGE).exit, null);
  assert.equal(BackendSettings.read(withField('exit', null), PAGE).exit, null);
  assert.deepEqual({ ...BackendSettings.read(withField('exit', { url: '/quotes/7', label: 'Back <b>' }), PAGE).exit }, { url: 'http://127.0.0.1:8320/quotes/7', label: 'Back <b>' });
  for (const bad of ['/x', 1, []]) {
    assert.throws(() => BackendSettings.read(withField('exit', bad), PAGE), /exit must be null or/, String(bad));
  }
  for (const url of [undefined, '', 'https://elsewhere.test/', 'javascript:alert(1)']) {
    assert.throws(() => BackendSettings.read(withField('exit', { url, label: 'Back' }), PAGE), /exit\.url/, String(url));
  }
  for (const label of [undefined, '', 'x'.repeat(61), 5]) {
    assert.throws(() => BackendSettings.read(withField('exit', { url: '/', label }), PAGE), /exit\.label/, String(label));
  }
});

test('the tabs of the catalogue are optional: two to six, each with a text, the start of its pieces\' ids, and exactly one for the rest', () => {
  const BackendSettings = load();
  const read = (catalogTabs) => BackendSettings.read(withField('catalogTabs', catalogTabs), PAGE).catalogTabs;
  assert.equal(BackendSettings.read(mockJson(), PAGE).catalogTabs, null);
  assert.equal(read(null), null);
  const tabs = [{ label: 'Elements <b>', prefix: 'element#' }, { label: 'Decoration', prefix: null }];
  assert.deepEqual(JSON.parse(JSON.stringify(read(tabs))), tabs);
  const rest = { label: 'Rest', prefix: null };
  for (const bad of ['x', {}, [], [rest], [tabs[0], tabs[0]], [rest, rest], [rest, 'x'], [...Array.from({ length: 6 }, (_, i) => ({ label: `${i}`, prefix: `${i}#` })), rest]]) {
    assert.throws(() => read(bad), /catalogTabs must be null or/, JSON.stringify(bad));
  }
  for (const label of [undefined, '', 'x'.repeat(41), 5]) {
    assert.throws(() => read([{ label, prefix: 'a' }, rest]), /catalogTabs\.label/, String(label));
  }
  for (const prefix of [undefined, '', 'x'.repeat(101), 5]) {
    assert.throws(() => read([{ label: 'A', prefix }, rest]), /catalogTabs\.prefix/, String(prefix));
  }
});

test('the optional fields have their defaults', () => {
  const BackendSettings = load();
  const json = mockJson();
  delete json.csrfHeader;
  delete json.pingSeconds;
  delete json.resourcePrefix;
  const settings = BackendSettings.read(json, PAGE);
  assert.equal(settings.csrfHeader, 'X-CSRF-TOKEN');
  assert.equal(settings.pingSeconds, 10);
  assert.equal(settings.resourcePrefix, 'resources/');
});

test('refuses what is not an object, or a bad page URL', () => {
  const BackendSettings = load();
  for (const bad of [null, undefined, 'x', 1, [], [mockJson()]]) {
    assert.throws(() => BackendSettings.read(bad, PAGE), /backend must be an object/, String(bad));
  }
  assert.throws(() => BackendSettings.read(mockJson(), 'not a url'), /pageUrl/);
});

test('refuses a design id that is not a positive safe integer', () => {
  const BackendSettings = load();
  for (const bad of [0, -1, 1.5, '1', 2 ** 53, null, undefined, NaN]) {
    assert.throws(() => BackendSettings.read(withField('designId', bad), PAGE), /designId/, String(bad));
  }
  assert.equal(BackendSettings.read(withField('designId', 2 ** 53 - 1), PAGE).designId, 2 ** 53 - 1);
});

test('the design name is 1 to 200 characters', () => {
  const BackendSettings = load();
  for (const bad of ['', 'x'.repeat(201), 5, null]) {
    assert.throws(() => BackendSettings.read(withField('designName', bad), PAGE), /designName/);
  }
  assert.equal(BackendSettings.read(withField('designName', 'x'.repeat(200)), PAGE).designName.length, 200);
  assert.equal(BackendSettings.read(withField('designName', '<img src=x onerror=alert(1)>'), PAGE).designName, '<img src=x onerror=alert(1)>');
});

test('the CSRF token is 1 to 200 characters of A-Z a-z 0-9 . _ ~ + / = -', () => {
  const BackendSettings = load();
  for (const bad of ['', 'x'.repeat(201), 'a b', 'a"b', 'a\nb', 'é', 5, null, undefined]) {
    assert.throws(() => BackendSettings.read(withField('csrfToken', bad), PAGE), /csrfToken/, JSON.stringify(bad));
  }
  assert.equal(BackendSettings.read(withField('csrfToken', 'x'.repeat(200)), PAGE).csrfToken.length, 200);
});

test('the CSRF header is an HTTP token', () => {
  const BackendSettings = load();
  for (const bad of ['', 'X CSRF', 'X:CSRF', 'X\r\nY', 'é', 5, null]) {
    assert.throws(() => BackendSettings.read(withField('csrfHeader', bad), PAGE), /csrfHeader/, JSON.stringify(bad));
  }
  assert.equal(BackendSettings.read(withField('csrfHeader', 'X-Xsrf_Token'), PAGE).csrfHeader, 'X-Xsrf_Token');
});

test('the current file is a positive safe integer or null', () => {
  const BackendSettings = load();
  for (const bad of [0, -3, 1.5, '4', 2 ** 53, false]) {
    assert.throws(() => BackendSettings.read(withField('currentFile', bad), PAGE), /currentFile/, String(bad));
  }
  assert.equal(BackendSettings.read(withField('currentFile', 7), PAGE).currentFile, 7);
  assert.equal(BackendSettings.read(withField('currentFile', undefined), PAGE).currentFile, null, 'absent means no file');
});

test('canCreate is a boolean, and promote follows it', () => {
  const BackendSettings = load();
  for (const bad of [1, 'true', null, undefined]) {
    assert.throws(() => BackendSettings.read(withField('canCreate', bad), PAGE), /canCreate/, String(bad));
  }
  const json = { ...mockJson(), canCreate: false, urls: { ...mockJson().urls, promote: null } };
  assert.equal(BackendSettings.read(json, PAGE).urls.promote, null);
  delete json.urls.promote;
  assert.equal(BackendSettings.read(json, PAGE).urls.promote, null);
  json.urls.promote = '/designs/1/promote';
  assert.throws(() => BackendSettings.read(json, PAGE), /urls\.promote/);
  assert.throws(() => BackendSettings.read(withUrl('promote', null), PAGE), /urls\.promote/);
});

test('refuses a URL of another origin', () => {
  const BackendSettings = load();
  for (const name of ['file', 'lock', 'lockRelease', 'resources', 'preferences', 'list', 'login', 'promote']) {
    for (const bad of ['https://example.org/x', '//example.org/x', 'javascript:x', 'data:,x', 'http://127.0.0.1:8321/x', 'https://127.0.0.1:8320/x', 'file:///etc/passwd', '', 5, null, undefined, 'http://[::1']) {
      assert.throws(() => BackendSettings.read(withUrl(name, bad), PAGE), new RegExp('urls\\.' + name), name + ' ' + String(bad));
    }
  }
  assert.throws(() => BackendSettings.read(withUrl('file', 'x'), 'data:text/html,x'), /urls\.file/);
  assert.throws(() => BackendSettings.read({ ...mockJson(), urls: null }, PAGE), /urls must be an object/);
  assert.throws(() => BackendSettings.read({ ...mockJson(), urls: [] }, PAGE), /urls must be an object/);
});

test('refuses a resource prefix that is not one segment and a slash', () => {
  const BackendSettings = load();
  for (const bad of ['', '/', '../', 'a/b/', 'res', '/res/', 'Res/', 'a b/', '.', 5, null]) {
    assert.throws(() => BackendSettings.read(withField('resourcePrefix', bad), PAGE), /resourcePrefix/, JSON.stringify(bad));
  }
  assert.equal(BackendSettings.read(withField('resourcePrefix', 'files_2-b/'), PAGE).resourcePrefix, 'files_2-b/');
});

test('pingSeconds defaults to 10 and stays within 1 to 600', () => {
  const BackendSettings = load();
  for (const bad of [0, 601, -1, 1.5, '10', null, NaN]) {
    assert.throws(() => BackendSettings.read(withField('pingSeconds', bad), PAGE), /pingSeconds/, String(bad));
  }
  assert.equal(BackendSettings.read(withField('pingSeconds', 1), PAGE).pingSeconds, 1);
  assert.equal(BackendSettings.read(withField('pingSeconds', 600), PAGE).pingSeconds, 600);
});

test('readOnly: holder and since are set exactly for a lock', () => {
  const BackendSettings = load();
  const read = (readOnly) => BackendSettings.read(withField('readOnly', readOnly), PAGE).readOnly;
  assert.deepEqual({ ...read({ reason: 'lock', holder: 'other', since: '2026-12-24T10:15:00Z' }) }, { reason: 'lock', holder: 'other', since: '2026-12-24T10:15:00Z' });
  assert.equal(read({ reason: 'lock', holder: 'o', since: '2026-12-24T10:15:00.250+01:00' }).since, '2026-12-24T10:15:00.250+01:00');
  for (const reason of ['rights', 'frozen']) {
    assert.deepEqual({ ...read({ reason, holder: null, since: null }) }, { reason, holder: null, since: null });
    assert.throws(() => read({ reason, holder: 'x', since: null }), /readOnly/);
    assert.throws(() => read({ reason, holder: null, since: '2026-12-24T10:15:00Z' }), /readOnly/);
    assert.deepEqual({ ...read({ reason }) }, { reason, holder: null, since: null }, 'absent means null');
  }
  for (const bad of [{ holder: 'x', since: '2026-12-24T10:15:00Z' }, { reason: 'other', holder: null, since: null }, 'lock', [], undefined, 5]) {
    assert.throws(() => read(bad), /readOnly/, JSON.stringify(bad));
  }
  assert.throws(() => read({ reason: 'lock', holder: '', since: '2026-12-24T10:15:00Z' }), /readOnly\.holder/);
  assert.throws(() => read({ reason: 'lock', holder: 'x'.repeat(201), since: '2026-12-24T10:15:00Z' }), /readOnly\.holder/);
  assert.throws(() => read({ reason: 'lock', holder: null, since: '2026-12-24T10:15:00Z' }), /readOnly\.holder/);
  for (const bad of [null, '', 'yesterday', '2026-12-24', '2026-12-24 10:15:00', '2026-13-24T10:15:00Z', '2026-12-24T10:15:00', 5]) {
    assert.throws(() => read({ reason: 'lock', holder: 'x', since: bad }), /readOnly\.since/, String(bad));
  }
});

test('copy says how a copy of a library design stands towards it; a design that is none has null, also when the host does not say', () => {
  const BackendSettings = load();
  assert.equal(BackendSettings.read(mockJson(), PAGE).copy, null);
  assert.equal(BackendSettings.read(withField('copy', null), PAGE).copy, null);
  assert.deepEqual({ ...BackendSettings.read(withField('copy', { following: true, base: 2, latest: 2, more: 1 }), PAGE).copy }, { following: true, base: 2, latest: 2 });
  assert.deepEqual({ ...BackendSettings.read(withField('copy', { following: false, base: 1, latest: 3 }), PAGE).copy }, { following: false, base: 1, latest: 3 });
});

test('refuses a copy that is not {following, base, latest}, its versions from 1 and the base not after the latest', () => {
  const BackendSettings = load();
  for (const bad of ['x', 1, [], {}, { following: 1, base: 1, latest: 1 }, { following: true, base: 0, latest: 1 }, { following: true, base: 1 }, { following: true, base: 1.5, latest: 2 }, { following: true, base: 3, latest: 2 }]) {
    assert.throws(() => BackendSettings.read(withField('copy', bad), PAGE), /BackendSettings: copy must be null or/, JSON.stringify(bad));
  }
});

test('the library and pull endpoints of a copy are resolved like the others; without them, or null, they are null', () => {
  const page = { BackendSettings: load() };
  const read = (urls) => {
    const json = { designId: 1, designName: 'D', csrfToken: 'tok', currentFile: null, readOnly: null, canCreate: false,
      urls: { file: '/f', lock: '/l', lockRelease: '/r', resources: '/s', preferences: '/p', list: '/d', login: '/in', ...urls } };
    return page.BackendSettings.read(json, 'https://editor.test/x').urls;
  };
  assert.deepEqual([read({}).library, read({}).pull], [null, null]);
  assert.deepEqual([read({ library: null, pull: null }).library, read({ library: null, pull: null }).pull], [null, null]);
  assert.deepEqual([read({ library: '/lib', pull: '/pull' }).library, read({ library: '/lib', pull: '/pull' }).pull], ['https://editor.test/lib', 'https://editor.test/pull']);
  assert.throws(() => read({ library: 'https://other.test/lib' }), /urls\.library/);
  assert.throws(() => read({ pull: 5 }), /urls\.pull/);
});
