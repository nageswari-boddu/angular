
import { test as base, expect } from '@playwright/test';
import { collectCoverage } from './coverage-collector';

console.log('[Coverage Fixture] LOADED');

export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    console.log(
      '[Coverage Fixture] Test started:',
      testInfo.title
    );

    try {
      await use(page);
    } finally {
      console.log(
        '[Coverage Fixture] Collecting coverage:',
        testInfo.title
      );

      try {
        await collectCoverage(page, testInfo);
      } catch (error) {
        console.error(
          '[Coverage Fixture] Collection failed:',
          testInfo.title,
          error
        );
      }
    }
  }
});

export { expect };
