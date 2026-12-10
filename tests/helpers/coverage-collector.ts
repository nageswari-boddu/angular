
import fs from 'fs/promises';
import path from 'path';
import type { Page, TestInfo } from '@playwright/test';

function sanitize(value: string) {
  return value.replace(/[^a-zA-Z0-9_-]+/g, '-');
}

export async function collectCoverage(
  page: Page,
  testInfo: TestInfo
) {
  if (page.isClosed()) {
    console.warn(
      `[Coverage] Page is closed for ${testInfo.title}`
    );
    return;
  }

  // Step 1: Debug browser coverage state
  const debug = await page.evaluate(() => {
    const data = (window as any).__coverage__;

    return {
      url: window.location.href,
      coverageExists: typeof data !== 'undefined',
      coverageFileCount: data ? Object.keys(data).length : 0,
      coverageFiles: data ? Object.keys(data) : []
    };
  }).catch(error => ({
    error: String(error)
  }));

  console.log(
    `[Coverage Debug] ${testInfo.title}:`,
    JSON.stringify(debug, null, 2)
  );

  // Step 2: Retrieve frontend coverage
  const coverage = await page.evaluate(() => {
    const data = (window as any).__coverage__;

    return data
      ? JSON.parse(JSON.stringify(data))
      : null;
  }).catch(error => {
    console.error(
      `[Coverage] Browser extraction failed for ${testInfo.title}:`,
      error
    );
    return null;
  });

  // Step 3: Handle missing coverage
  if (!coverage || Object.keys(coverage).length === 0) {
    console.warn(
      `[Coverage] No frontend coverage for ${testInfo.title}`
    );
    return;
  }

  // Step 4: Create a separate folder for each test
  const specName = path.basename(
    testInfo.file,
    path.extname(testInfo.file)
  );

  const folderName = sanitize(
    `${specName}_${testInfo.title}_${testInfo.testId}`
  );

  const outputDirectory = path.join(
    process.cwd(),
    'coverage',
    sanitize(testInfo.project.name),
    folderName
  );

  await fs.mkdir(outputDirectory, {
    recursive: true
  });

  // Step 5: Save frontend coverage JSON
  await fs.writeFile(
    path.join(outputDirectory, 'frontend.json'),
    JSON.stringify(coverage, null, 2),
    'utf8'
  );

  console.log(
    `[Coverage] Saved ${path.join(outputDirectory, 'frontend.json')}`
  );
}
