// Guards shared by the e2e specs: a page must raise no page error, no browser dialog nobody expected, no 404 other than the
// ones upstream causes by design, and no console error other than the matching 404 line.
import { expect, test, type Page } from '@playwright/test';
import { takeCspReports } from './reports';

/** 404s upstream causes by design in the en-US editor: the locale variants it probes before falling back to the base file
 * (none of these variants is shipped). */
export const EN_404_PATHS: readonly string[] = [
  '/lib/resources/localization_en.json',
  '/lib/resources/DefaultFurnitureCatalog_en.json',
  '/lib/resources/DefaultTexturesCatalog_en_US.json',
  '/lib/resources/DefaultTexturesCatalog_en.json',
  // the garden catalogue, the natural ground textures (the lighting plan, Task 5) and the realistic materials have no English variant either
  '/lib/resources/GardenCatalog_en_US.json',
  '/lib/resources/GardenCatalog_en.json',
  '/lib/resources/NaturalTexturesCatalog_en_US.json',
  '/lib/resources/NaturalTexturesCatalog_en.json',
  '/lib/resources/MaterialTexturesCatalog_en_US.json',
  '/lib/resources/MaterialTexturesCatalog_en.json',
];
const EXPECTED_404_CONSOLE_TEXT = 'Failed to load resource: the server responded with a status of 404 (Not Found)';

export interface Guards {
  readonly pageErrors: string[];
  readonly consoleErrors: string[];
  readonly notFound: string[];
  /** Filled by the caller's dialog handler with every dialog nobody expected. */
  readonly dialogs: string[];
  /** Every Content-Security-Policy violation the page reported: directive, blocked URI and source file:line. */
  readonly cspViolations: string[];
  /** Collects the browser's violation reports, then fails on anything this guard recorded. */
  expectClean(): Promise<void>;
}

const CSP_REPORTER = '__reportCspViolation';

/** Runs in every page before its own scripts: hands each `securitypolicyviolation` to the test (it survives reloads). */
const CSP_LISTENER = (reporter: string): void => {
  document.addEventListener('securitypolicyviolation', (event) => {
    const report: unknown = Reflect.get(window, reporter);
    if (typeof report === 'function') {
      report(`${event.effectiveDirective} blocked ${event.blockedURI || '(inline)'} at ${event.sourceFile}:${event.lineNumber}`);
    }
  });
};

/** The title of the test whose guard read last, to name the test a leftover report came from. */
let previousTitle = 'the start of the run';

/** The key of the menu mode in the page's local storage (sh3djs/src/MenuMode.ts). */
const MENUS_KEY = 'sweethome3djs-ts.menus';

/**
 * Runs in every page before its own scripts: keeps the menu mode in local storage unless a value is there already. The suite runs in Legacy (the page's menus as they were
 * before the menu bar, so no recorded picture and no inventory row changes); `tests/e2e/ui-menubar.spec.ts` asks for Modern.
 */
const PIN_MENUS = ([key, mode]: readonly [string, string]): void => {
  try {
    if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, mode);
  } catch {
    // a frame with an opaque origin has no local storage: nothing to pin there
  }
};

/** What `attachGuards` can be asked: the menu mode the page starts in (Legacy by default). */
export interface GuardOptions {
  readonly menus?: 'legacy' | 'modern';
}

export async function attachGuards(page: Page, allowed404: readonly string[], options: GuardOptions = {}): Promise<Guards> {
  const allowed = new Set(allowed404);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const notFound: string[] = [];
  const dialogs: string[] = [];
  const cspViolations: string[] = [];
  await page.exposeFunction(CSP_REPORTER, (text: string) => cspViolations.push(text));
  await page.addInitScript(CSP_LISTENER, CSP_REPORTER);
  await page.addInitScript(PIN_MENUS, [MENUS_KEY, options.menus ?? 'legacy'] as const);
  // A report left by an earlier test (it came after that test's last read) is a violation of that test: it fails this one, named
  for (const leftover of await takeCspReports()) {
    cspViolations.push(`from ${previousTitle}: ${leftover}`);
  }
  previousTitle = test.info().title;
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('response', (response) => {
    const request = response.request();
    const pathname = new URL(response.url()).pathname;
    // The backend contract's two answers that are not faults: the 404 of HEAD /resources/<name> (the editor asks whether the content is stored before it sends it), and the 404 of
    // a design's file when it has none yet (the editor opens it as a new home)
    const byContract = (request.method() === 'HEAD' && pathname.startsWith('/resources/')) || (request.method() === 'GET' && /^\/designs\/\d+\/file$/.test(pathname));
    if (response.status() === 404 && !byContract) {
      notFound.push(new URL(response.url()).pathname);
    }
  });
  return {
    pageErrors, consoleErrors, notFound, dialogs, cspViolations,
    async expectClean(): Promise<void> {
      cspViolations.push(...await takeCspReports());
      expect(cspViolations, 'Content-Security-Policy violations').toEqual([]);
      expect(pageErrors, 'page errors').toEqual([]);
      expect(dialogs, 'unexpected browser dialogs').toEqual([]);
      expect(notFound.filter((p) => !allowed.has(p)), 'unexpected 404 responses').toEqual([]);
      expect(consoleErrors.filter((text) => text !== EXPECTED_404_CONSOLE_TEXT), 'console errors').toEqual([]);
    },
  };
}
