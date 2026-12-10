const Module = require('module');
const path = require('path');

const originalResolve = Module._resolveFilename;

const fixturePath = path.resolve(
  __dirname,
  'coverage.fixture.ts'
);

Module._resolveFilename = function (request, parent, ...rest) {
  const parentFile = parent?.filename;

  const isPlaywrightTest =
    parentFile &&
    /\.(spec|test)\.[cm]?[jt]sx?$/i.test(parentFile);

  if (
    request === '@playwright/test' &&
    isPlaywrightTest
  ) {
    return originalResolve.call(
      this,
      fixturePath,
      parent,
      ...rest
    );
  }

  return originalResolve.call(
    this,
    request,
    parent,
    ...rest
  );
};