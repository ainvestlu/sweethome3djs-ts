// The worker of the stub-fidelity case "a Worker made from a URL" (tests/unit/support/stub-fidelity-cases.cjs): a script the page's own origin serves, as
// the recorder's save worker is (worker-src 'self'). It answers the messages of the case. Dev harness only, never part of the editor.
(function () {
  onmessage = function (ev) {
    const data = ev.data;
    if (data.kind === 'throw') {
      throw new Error('boom');
    }
    if (data.kind === 'import') {
      let loaded;
      let missing;
      try {
        importScripts(data.url);
        loaded = 'loaded';
      } catch (ex) {
        loaded = ex.name;
      }
      try {
        importScripts(data.missing);
        missing = 'loaded';
      } catch (ex) {
        missing = ex.name;
      }
      postMessage({ kind: 'import', loaded: loaded, missing: missing });
    } else if (data.kind === 'echo') {
      postMessage({
        kind: 'echo',
        plain: Object.getPrototypeOf(data.value) === Object.prototype,
        keys: Object.keys(data.value),
        hello: typeof data.value.hello,
        constructorName: data.value.constructor.name,
        list: [Array.isArray(data.list), data.list.length, Array.isArray(data.list[1])],
        bytes: [data.bytes instanceof Uint8Array, Array.from(data.bytes)],
        buffer: [data.buffer instanceof ArrayBuffer, data.buffer.byteLength],
        blob: [data.blob instanceof Blob, data.blob.size],
        view: [data.view instanceof DataView, data.view.byteLength, data.view.byteOffset],
      });
    } else if (data.kind === 'back') {
      postMessage({ kind: 'back', bytes: new Uint8Array([4, 5]), buffer: new ArrayBuffer(3), blob: new Blob(['xy']), nested: { list: [1] } });
    } else {
      postMessage({ kind: data.kind, via: 'handler' });
    }
  };
  self.addEventListener('message', function (ev) {
    if (ev.data.kind === 'both') {
      postMessage({ kind: 'both', via: 'listener' });
    }
  });
  postMessage({ kind: 'ready', scope: [typeof self, typeof importScripts, typeof window, typeof document] });
})();
