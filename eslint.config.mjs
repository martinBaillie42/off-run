// ESLint config (flat). Run with `npm run lint:js`. The game has no build step: these
// files are served as they are, so ESLint only checks them and never transforms them.
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules/', '_site/', '.certs/', '.idea/'],
  },
  js.configs.recommended,
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
  // The game: ES modules loaded by index.html in the browser.
  {
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
  },
  // The service worker: a classic script, not a module.
  {
    files: ['sw.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: globals.serviceworker,
    },
  },
  // Dev tools run with Node. shots.js is CommonJS and also passes functions to
  // page.evaluate, which run in the browser, so it gets both sets of globals.
  {
    files: ['tools/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    files: ['tools/**/*.mjs', '*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node,
    },
  },
];
