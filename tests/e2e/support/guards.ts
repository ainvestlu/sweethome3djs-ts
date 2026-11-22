// Guards shared by the e2e specs: a page must raise no page error, no browser dialog nobody expected, no 404 other than the
// ones upstream causes by design, and no console error other than the matching 404 line.
import { expect, type Page } from '@playwright/test';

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
  expectClean(): void;
}

export function attachGuards(page: Page, allowed404: readonly string[]): Guards {
  const allowed = new Set(allowed404);
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const notFound: string[] = [];
  const dialogs: string[] = [];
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
    pageErrors, consoleErrors, notFound, dialogs,
    expectClean(): void {
      expect(pageErrors, 'page errors').toEqual([]);
      expect(dialogs, 'unexpected browser dialogs').toEqual([]);
      expect(notFound.filter((p) => !allowed.has(p)), 'unexpected 404 responses').toEqual([]);
      expect(consoleErrors.filter((text) => text !== EXPECTED_404_CONSOLE_TEXT), 'console errors').toEqual([]);
    },
  };
}
