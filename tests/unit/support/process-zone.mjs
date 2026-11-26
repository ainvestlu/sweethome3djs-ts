// tests/unit/support/process-zone.mjs: runs a unit test once per process time zone, for the code that must not depend on the
// browser's zone (docs/REFACTOR.md, ruling U-2: camera time). `npm test` runs with TZ=UTC (package.json, test:suites), where the
// browser's zone and UTC agree; each test declared here runs again with the zone set to Pacific/Kiritimati (UTC+14, where the
// date differs from UTC's from 10:00Z on). Node applies process.env.TZ when it is assigned, to every realm of the process (the
// page's of loadCore included); the test checks that the page sees the zone, then restores the previous value.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

/** The process zones each test runs in. */
export const PROCESS_ZONES = ['UTC', 'Pacific/Kiritimati'];

/**
 * Declares the test `name` once per zone of PROCESS_ZONES, its title followed by ` (TZ=<zone>)`, `body` run with
 * process.env.TZ set to that zone and restored after, whatever the body does.
 * @param {string} name
 * @param {object} page a page of loadCore() (tests/unit/support/core.mjs), checked to see the zone
 * @param {() => void} body
 */
export function testInZones(name, page, body) {
  for (const zone of PROCESS_ZONES) {
    test(`${name} (TZ=${zone})`, () => {
      const saved = process.env.TZ;
      process.env.TZ = zone;
      try {
        // 2026-07-15T11:00Z is the 15th in UTC and the 16th at UTC+14
        assert.equal(vm.runInContext('new Date(Date.UTC(2026, 6, 15, 11)).getDate()', page), zone === 'UTC' ? 15 : 16);
        body();
      } finally {
        if (saved === undefined) {
          delete process.env.TZ;
        } else {
          process.env.TZ = saved;
        }
      }
    });
  }
}
