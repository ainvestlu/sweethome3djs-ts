// Guards shared by the e2e specs: a page must raise no page error, no browser dialog nobody expected, no 404 other than the
// ones upstream causes by design, and no console error other than the matching 404 line.
import { expect, type Page, type Worker } from '@playwright/test';

/** 404s upstream causes by design in the en-US editor: the locale variants it probes before falling back to the base file
 * (none of these variants is shipped), and the user preferences file before anything wrote it. */
export const EN_404_PATHS: readonly string[] = [
  '/lib/resources/localization_en.json',
  '/lib/resources/DefaultFurnitureCatalog_en.json',
  '/lib/resources/DefaultTexturesCatalog_en_US.json',
  '/lib/resources/DefaultTexturesCatalog_en.json',
  '/data/userPreferences.json',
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
  /** Collects what the workers saw, then fails on anything this guard recorded. */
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

/** Runs in a worker as soon as the test sees it: a worker's violations reach neither the document's listener nor the console. */
const WORKER_LISTENER = (): void => {
  const store: string[] = [];
  Reflect.set(self, '__cspViolations', store);
  self.addEventListener('securitypolicyviolation', (event) => {
    const violation = event as SecurityPolicyViolationEvent;
    store.push(`worker ${violation.effectiveDirective} blocked ${violation.blockedURI || '(inline)'} at ${violation.sourceFile}:${violation.lineNumber}`);
  });
};

const WORKER_READER = (): string[] => {
  const store: unknown = Reflect.get(self, '__cspViolations');
  return Array.isArray(store) ? store.splice(0).map(String) : [];
};

export async function attachGuards(page: Page, allowed404: readonly string[]): Promise<Guards> {
  const allowed = new Set(allowed404);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const notFound: string[] = [];
  const dialogs: string[] = [];
  const cspViolations: string[] = [];
  const workers: Worker[] = [];
  await page.exposeFunction(CSP_REPORTER, (text: string) => cspViolations.push(text));
  await page.addInitScript(CSP_LISTENER, CSP_REPORTER);
  page.on('worker', (worker) => {
    workers.push(worker);
    worker.evaluate(WORKER_LISTENER).catch((error: unknown) => pageErrors.push(`worker guard: ${String(error)}`));
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      consoleErrors.push(message.text());
    }
  });
  page.on('response', (response) => {
    if (response.status() === 404) {
      notFound.push(new URL(response.url()).pathname);
    }
  });
  return {
    pageErrors, consoleErrors, notFound, dialogs, cspViolations,
    async expectClean(): Promise<void> {
      for (const worker of workers) {
        try {
          cspViolations.push(...await worker.evaluate(WORKER_READER));
        } catch {
          // The worker ended (a terminated recorder worker): what it saw before is lost with it
        }
      }
      expect(cspViolations, 'Content-Security-Policy violations').toEqual([]);
      expect(pageErrors, 'page errors').toEqual([]);
      expect(dialogs, 'unexpected browser dialogs').toEqual([]);
      expect(notFound.filter((p) => !allowed.has(p)), 'unexpected 404 responses').toEqual([]);
      expect(consoleErrors.filter((text) => text !== EXPECTED_404_CONSOLE_TEXT), 'console errors').toEqual([]);
    },
  };
}
